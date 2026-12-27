import { after } from 'next/server';
import { SITE } from '@/config/seo';
import contacts from '@/config/contacts';
import { giftUk } from '@/config/gift/uk';
import { GIFT_DRIP } from '@/config/gift/drip';
import {
  GIFT_BOT_LINK_PATH, GIFT_PATH, GIFT_STUDIO_TELEGRAM, GIFT_SURVEY, TRACKING_METHODS, type GiftTrackingMethod,
} from '@/config/gift/settings';
import {
  escapeHtml, giftDb, leadContact, notifyOwner, pragueTime, sendBotMessage, sendGuideDocument, sendMetaEvent, SHEET_STATUS, syncSheet, tg,
  type GiftLead, type ReplyKeyboard,
} from '@/lib/gift/server';
import {
  ensureBotSetup, feedbackCell, notifyScore, readSurvey, runSurveyTick, updateSurvey, type SurveyKind,
} from '@/lib/gift/survey';
import {
  onRegisterButton, onRegisterContact, onRegisterText, startRegistration,
  type RegisterResult, type TgContact, type TgFrom,
} from '@/lib/gift/register';
import { HERO_VIDEOS } from '@/config/site/assets';
import { tryUrl } from '@/lib/gift/trial';
import { logBotEvent } from '@/lib/gift/stats';

/**
 * POST /api/gift/telegram — webhook of the gift bot (GIFT_BOT_TOKEN).
 * Register it once with secret_token = GIFT_BOT_WEBHOOK_SECRET (docs/gift-setup.md).
 *
 *   /start <token>  link the chat to the lead (token: one-time, GIFT_TOKEN_DAYS), send the guide + the menu
 *   /start [c_…]    main menu; unlinked chats register right here (lib/gift/register.ts),
 *                   c_… is the ad click saved by /tg
 *   contact, ro:…, rw:…, rk:…  answers of that registration
 *   /guide          the guide again               (menu button "📘 Мій гайд")
 *   /about          video + what Hirnix is        (menu button "✨ Про Hirnix")
 *   /try            the trial form /try inside Telegram (menu button "🚀 …" opens it at once)
 *   /contact        Telegram + phone of the studio (menu button "💬 Зв'язатися")
 *   /stop, /resume  bot messages off / on (commands only; no menu button)
 *   button c:<1-5>  CSAT answer, n:<0-10> NPS answer, f:skip skips "what to improve?" (lib/gift/survey.ts)
 *   button m:<key>  answer to "how do you track clients" (question off for now) → gift_leads.tracking_method
 *   any other text  the answer to "what to improve?" when one is awaited, otherwise a hint to use the menu
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const t = giftUk.bot;
const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(
  `${SITE.url}${GIFT_BOT_LINK_PATH}?utm_source=telegram&utm_medium=referral&utm_campaign=gift_share`,
)}&text=${encodeURIComponent(t.share.message)}`;
const H = 3_600_000;

interface TgChat { id: number; type: string }
interface TgUpdate {
  message?: { chat: TgChat; text?: string; contact?: TgContact; from?: TgFrom };
  callback_query?: { id: string; data?: string; from: TgFrom; message?: { chat: TgChat; message_id: number } };
}
type Callback = NonNullable<TgUpdate['callback_query']>;

/** "Try" opens the trial form inside Telegram at once, filled in for this lead (lib/gift/trial.ts). */
const menu = (leadId?: string): ReplyKeyboard => ({
  keyboard: [
    [{ text: t.menu.guide }, { text: t.menu.about }],
    [{ text: t.menu.try, web_app: { url: tryUrl(leadId) } }],
    [{ text: t.menu.contact }],
  ],
  resize_keyboard: true,
  is_persistent: true,
  input_field_placeholder: t.menu.placeholder,
});
const menuFor = (lead: GiftLead | null) => (lead ? menu(lead.id) : undefined);

const sendGuide = (chatId: number, text: string, keyboard?: ReplyKeyboard) =>
  sendGuideDocument(chatId, escapeHtml(text), t.openGuide, keyboard);

async function leadByChat(chatId: number): Promise<GiftLead | null> {
  const { data } = await giftDb().from('gift_leads').select('*').eq('telegram_chat_id', chatId).maybeSingle<GiftLead>();
  return data;
}

// ---------- Commands and menu buttons ----------

async function onStart(chatId: number, payload: string, username: string | null) {
  const db = giftDb();
  const linked = await leadByChat(chatId);

  if (!payload) {
    if (linked) await sendBotMessage(chatId, escapeHtml(t.mainMenu(linked.first_name)), menuFor(linked));
    else await startRegistration(chatId, username);
    return;
  }

  const { data: lead } = await db.from('gift_leads').select('*').eq('start_token', payload).maybeSingle<GiftLead>();
  const expired = !lead?.token_expires_at || Date.parse(lead.token_expires_at) < Date.now();
  if (!lead || lead.token_used_at || expired) {
    // An ad click, a used or an expired link. Who already has the guide gets it again, others register here.
    if (linked) {
      await sendGuide(chatId, t.guideAgain(linked.first_name));
      await sendBotMessage(chatId, t.menuHint, menuFor(linked));
    } else {
      await startRegistration(chatId, username, payload);
    }
    return;
  }

  // One Telegram chat belongs to one lead: release it from an older row (another email).
  if (linked && linked.id !== lead.id) {
    await db.from('gift_leads').update({ telegram_chat_id: null }).eq('id', linked.id);
  }

  const now = new Date().toISOString();
  // The `token_used_at is null` condition makes the token single-use even under concurrent taps.
  const { data: updated, error } = await db.from('gift_leads')
    .update({
      telegram_chat_id: chatId,
      telegram_username: username,
      telegram_connected_at: now,
      token_used_at: now,
      status: 'telegram_connected',
      unsubscribed_at: null,
      drip_stopped_at: null,
      updated_at: now,
    })
    .eq('id', lead.id).is('token_used_at', null)
    .select('id');
  if (error || !updated?.length) {
    // No rows: a parallel tap has just connected this lead and sent the guide.
    if (error) {
      console.error('Gift bot connect error:', error.message);
      await sendBotMessage(chatId, escapeHtml(t.register.failed));
    }
    return;
  }

  await sendGuide(chatId, t.welcome(lead.first_name));
  await sendBotMessage(chatId, t.menuHint, menu(lead.id));

  await Promise.allSettled([
    // Server-only event: the visitor is in Telegram, not on the site.
    lead.ad_consent
      ? sendMetaEvent({
          name: 'TelegramConnected', eventId: `tg-${lead.id}`, email: lead.email, country: lead.country,
          sourceUrl: `${SITE.url}${GIFT_PATH}`, userAgent: lead.user_agent, fbp: lead.fbp, fbc: lead.fbc,
        })
      : Promise.resolve(),
    notifyOwner(`🤖 Гайд · підключив Telegram: ${escapeHtml(lead.first_name)} · ${escapeHtml(leadContact(lead))}${username ? ` · @${escapeHtml(username)}` : ''}`),
    syncSheet(lead.id, {
      'Статус': SHEET_STATUS.telegram_connected,
      'Telegram': username ? `@${username}` : String(chatId),
      'Підключено': pragueTime(now),
      'Розсилка': 'Активна',
    }),
  ]);
}

/** The shared phone number; registration done → the guide at once. */
async function onContactShared(chatId: number, from: TgFrom, contact: TgContact) {
  const linked = await leadByChat(chatId);
  if (linked) {
    await sendBotMessage(chatId, escapeHtml(t.mainMenu(linked.first_name)), menuFor(linked));
    return;
  }
  await onRegistered(chatId, await onRegisterContact(chatId, from, contact));
}

async function onRegistered(chatId: number, res: RegisterResult) {
  if (res.kind === 'none') return;
  await sendGuide(chatId, t.welcome(res.kind === 'registered' ? res.lead.first_name : res.name));
  await sendBotMessage(chatId, t.menuHint, menu(res.kind === 'registered' ? res.lead.id : undefined));
  if (res.kind === 'registered') await res.notify();
}

async function onGuide(chatId: number, username?: string) {
  const lead = await leadByChat(chatId);
  if (!lead) return startRegistration(chatId, username);
  // The menu goes along: Telegram keeps showing an old one until a message brings the new one.
  await sendGuide(chatId, t.guideAgain(lead.first_name), menuFor(lead));
  await logBotEvent(chatId, 'guide');
}

const tryButton = (lead: GiftLead | null) => [{ text: t.menu.try, web_app: { url: tryUrl(lead?.id) } }];

/** The home-page video with a short description. */
async function onAbout(chatId: number) {
  const lead = await leadByChat(chatId);
  const video = HERO_VIDEOS.uk!;
  const buttons = [tryButton(lead), [{ text: t.about.site, url: `${SITE.url}/?utm_source=telegram&utm_medium=bot&utm_campaign=gift` }]];
  const sent = await tg('sendVideo', {
    chat_id: chatId, video: `${SITE.url}${video.src}`, width: video.width, height: video.height, supports_streaming: true,
    caption: t.about.text, parse_mode: 'HTML', reply_markup: { inline_keyboard: buttons },
  });
  if (!sent.ok) await sendBotMessage(chatId, t.about.text, buttons);
  await logBotEvent(chatId, 'about');
}

/** /try typed as a command: a command cannot open a page by itself, so one button does. */
async function onTry(chatId: number) {
  await sendBotMessage(chatId, t.tryText, [tryButton(await leadByChat(chatId))]);
}

async function onContact(chatId: number) {
  await sendBotMessage(chatId, t.contact.text(escapeHtml(contacts.phoneDisplay), escapeHtml(contacts.emailDisplay)), [
    [{ text: t.contact.telegram, url: GIFT_STUDIO_TELEGRAM }],
    [{ text: t.contact.copyPhone, copy_text: { text: contacts.phoneDisplay } }],
  ]);
  // Contact card: one tap to call or save the number.
  await tg('sendContact', {
    chat_id: chatId,
    phone_number: contacts.phoneDisplay.replace(/\s/g, ''),
    first_name: t.contact.contactName,
    reply_markup: menuFor(await leadByChat(chatId)),
  });
  await logBotEvent(chatId, 'contact');
}

async function onStop(chatId: number) {
  const now = new Date().toISOString();
  const { data } = await giftDb().from('gift_leads').update({ drip_stopped_at: now, updated_at: now })
    .eq('telegram_chat_id', chatId).select('id, first_name, email, attribution');
  const lead = data?.[0];
  await sendBotMessage(chatId, escapeHtml(t.stopped), lead ? menu(lead.id) : undefined);
  if (lead) {
    await Promise.allSettled([
      logBotEvent(chatId, 'stop'),
      syncSheet(lead.id, { 'Розсилка': 'Зупинено (/stop)' }),
      notifyOwner(`⏸ Гайд · /stop: ${escapeHtml(lead.first_name)} · ${escapeHtml(leadContact(lead))}`),
    ]);
  }
}

async function onResume(chatId: number, username?: string) {
  const now = new Date().toISOString();
  const { data } = await giftDb().from('gift_leads').update({ drip_stopped_at: null, updated_at: now })
    .eq('telegram_chat_id', chatId).select('id, first_name, email, attribution');
  const lead = data?.[0];
  if (!lead) return startRegistration(chatId, username);
  await sendBotMessage(chatId, escapeHtml(t.resumed), menu(lead.id));
  await Promise.allSettled([
    logBotEvent(chatId, 'resume'),
    syncSheet(lead.id, { 'Розсилка': 'Активна' }),
    notifyOwner(`▶️ Гайд · знову увімкнув повідомлення: ${escapeHtml(lead.first_name)} · ${escapeHtml(leadContact(lead))}`),
  ]);
}

/** Text that is not a command: the answer to "what to improve?", or a hint. */
async function onText(chatId: number, from: TgFrom, text: string) {
  const lead = await leadByChat(chatId);
  if (!lead) return onRegistered(chatId, await onRegisterText(chatId, from, text));
  const s = readSurvey(lead);
  const waiting = s.awaiting && s.awaiting_at
    && Date.now() - Date.parse(s.awaiting_at) < GIFT_SURVEY.feedbackWindowH * H;
  if (!waiting) {
    await sendBotMessage(chatId, escapeHtml(t.unknown), menuFor(lead));
    return;
  }
  const answer = text.slice(0, 1000);
  const saved = await updateSurvey(lead.id, (cur) => {
    if (!cur.awaiting) return null;
    return { [`feedback_${cur.awaiting}`]: answer, awaiting: null, awaiting_at: null };
  });
  if (!saved) {
    await sendBotMessage(chatId, escapeHtml(t.unknown), menuFor(lead));
    return;
  }
  // Both scores, if given: the text may be about either.
  const fresh = readSurvey(saved.lead);
  const score = [fresh.csat != null && `CSAT ${fresh.csat}/5`, fresh.nps != null && `NPS ${fresh.nps}/10`]
    .filter(Boolean).join(' · ');
  await sendBotMessage(chatId, escapeHtml(t.feedbackThanks), menuFor(saved.lead));
  await Promise.allSettled([
    syncSheet(lead.id, { 'Відгук': feedbackCell(readSurvey(saved.lead)) }),
    notifyOwner(`💬 Відгук (${score}) · ${escapeHtml(lead.first_name)} · ${escapeHtml(leadContact(lead))}\n\n${escapeHtml(answer)}`),
  ]);
}

// ---------- Inline buttons ----------

const clearButtons = (q: Callback) => q.message
  ? tg('editMessageReplyMarkup', { chat_id: q.message.chat.id, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } })
  : null;

async function onScore(q: Callback, kind: SurveyKind, score: number) {
  const chatId = q.message?.chat.id;
  const max = kind === 'csat' ? 5 : 10;
  const lead = chatId ? await leadByChat(chatId) : null;
  if (!chatId || !lead || !Number.isInteger(score) || score < (kind === 'csat' ? 1 : 0) || score > max) {
    await tg('answerCallbackQuery', { callback_query_id: q.id, text: t.staleButton });
    await clearButtons(q);
    return;
  }

  const low = score <= (kind === 'csat' ? GIFT_SURVEY.csatLowMax : GIFT_SURVEY.npsLowMax);
  const now = new Date().toISOString();
  // "What to improve?" is asked once per lead: a second low score (both
  // questions come together) or one after "skip" does not ask again.
  let ask = false;
  const saved = await updateSurvey(lead.id, (s) => {
    if (s[kind] != null) return null; // answered already
    ask = low && !s.feedback_asked_at && !s.awaiting;
    return {
      [kind]: score,
      [`${kind}_at`]: now,
      ...(ask ? { awaiting: kind, awaiting_at: now, feedback_asked_at: now } : {}),
    };
  });

  if (!saved) {
    await tg('answerCallbackQuery', { callback_query_id: q.id, text: t.alreadyAnswered });
    await clearButtons(q);
    return;
  }

  await tg('answerCallbackQuery', { callback_query_id: q.id });
  // The question turns into "your score: N" and loses its buttons.
  await tg('editMessageText', {
    chat_id: chatId,
    message_id: q.message!.message_id,
    text: kind === 'csat' ? t.csat.answered(score) : t.nps.answered(score),
    parse_mode: 'HTML',
    reply_markup: { inline_keyboard: [] },
  });

  if (ask) {
    await sendBotMessage(chatId, t.askFeedback, [[{ text: t.skipFeedback, callback_data: 'f:skip' }]]);
  } else if (kind === 'nps' && score >= GIFT_SURVEY.npsPromoterMin) {
    await sendBotMessage(chatId, escapeHtml(t.share.text), [[{ text: t.share.button, url: shareUrl }]]);
  }

  await Promise.allSettled([
    syncSheet(lead.id, { [kind === 'csat' ? 'CSAT' : 'NPS']: score }),
    notifyScore(lead, kind, score),
  ]);
}

async function onSkipFeedback(q: Callback) {
  const chatId = q.message?.chat.id;
  const lead = chatId ? await leadByChat(chatId) : null;
  if (lead) await updateSurvey(lead.id, (s) => (s.awaiting ? { awaiting: null, awaiting_at: null } : null));
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: t.feedbackSkipped });
  await clearButtons(q);
}

async function onTrackingAnswer(q: Callback) {
  const method = q.data?.slice(2) as GiftTrackingMethod;
  const chatId = q.message?.chat.id;
  if (!chatId || !TRACKING_METHODS.includes(method)) {
    // Every tap must be answered, or Telegram keeps the button spinning.
    await tg('answerCallbackQuery', { callback_query_id: q.id, text: t.staleButton });
    await clearButtons(q);
    return;
  }
  const now = new Date().toISOString();
  const { data } = await giftDb().from('gift_leads').update({ tracking_method: method, updated_at: now })
    .eq('telegram_chat_id', chatId).select('id, first_name');
  await tg('answerCallbackQuery', { callback_query_id: q.id });
  const lead = data?.[0];
  await clearButtons(q);
  if (!lead) {
    // The chat is not linked to a lead (e.g. an old message): register.
    await startRegistration(chatId, q.from.username);
    return;
  }
  await Promise.allSettled([
    syncSheet(lead.id, { 'Облік клієнтів': t.methods[method] }),
    notifyOwner(`📝 Гайд · ${escapeHtml(lead.first_name)} веде облік: ${escapeHtml(t.methods[method].toLowerCase())}`),
  ]);
  await sendBotMessage(chatId, escapeHtml(t.answered(t.methods[method], GIFT_DRIP.length > 0)));
}

async function onCallback(q: Callback) {
  const data = q.data ?? '';
  if (data.startsWith('c:')) return onScore(q, 'csat', Number(data.slice(2)));
  if (data.startsWith('n:')) return onScore(q, 'nps', Number(data.slice(2)));
  if (data === 'f:skip') return onSkipFeedback(q);
  if (data.startsWith('m:')) return onTrackingAnswer(q);
  if (/^r[owk]:/.test(data) && q.message && await onRegisterButton(q.message.chat.id, q.from.username, q.message.message_id, data)) {
    await tg('answerCallbackQuery', { callback_query_id: q.id });
    return;
  }
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: t.staleButton });
  await clearButtons(q);
}

// ---------- Webhook ----------

/** Menu buttons send their label as text. stop / resume: keyboards sent before these buttons were removed. */
const MENU_ACTIONS: Record<string, string> = {
  [t.menu.guide]: '/guide',
  [t.menu.about]: '/about',
  // Only from clients too old to open pages inside Telegram.
  [t.menu.try]: '/try',
  [t.menu.contact]: '/contact',
  [t.menu.stop]: '/stop',
  [t.menu.resume]: '/resume',
};

export async function POST(request: Request) {
  const secret = process.env.GIFT_BOT_WEBHOOK_SECRET;
  if (!secret || request.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let update: TgUpdate;
  try {
    update = await request.json();
  } catch {
    return Response.json({ ok: true });
  }

  // Always answer 200: Telegram retries failed updates, which would repeat messages.
  try {
    const msg = update.message;
    if (msg?.chat.type === 'private' && msg.contact && msg.from) {
      await onContactShared(msg.chat.id, msg.from, msg.contact);
    } else if (msg?.chat.type === 'private' && msg.text) {
      const text = msg.text.trim();
      const [command, ...rest] = (MENU_ACTIONS[text] ?? text).split(/\s+/);
      const cmd = command.toLowerCase().replace(/@.*$/, '');
      const chatId = msg.chat.id;
      if (cmd === '/start') await onStart(chatId, (rest[0] ?? '').slice(0, 64), msg.from?.username ?? null);
      else if (cmd === '/guide') await onGuide(chatId, msg.from?.username);
      else if (cmd === '/about') await onAbout(chatId);
      else if (cmd === '/try') await onTry(chatId);
      else if (cmd === '/contact') await onContact(chatId);
      else if (cmd === '/stop') await onStop(chatId);
      else if (cmd === '/resume') await onResume(chatId, msg.from?.username);
      else if (text.startsWith('/')) await sendBotMessage(chatId, escapeHtml(t.unknown), menuFor(await leadByChat(chatId)));
      else await onText(chatId, msg.from ?? { id: chatId }, text);
    } else if (update.callback_query) {
      await onCallback(update.callback_query);
    }
  } catch (err) {
    console.error('Gift bot error:', err);
  }

  // Backup for the 15-minute tick: due survey questions go out on any bot activity too.
  after(async () => {
    try {
      await ensureBotSetup();
      await runSurveyTick();
    } catch (err) {
      console.error('Gift survey tick error:', err);
    }
  });
  return Response.json({ ok: true });
}
