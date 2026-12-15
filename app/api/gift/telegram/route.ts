import { SITE } from '@/config/seo';
import { giftUk } from '@/config/gift/uk';
import { GIFT_DRIP } from '@/config/gift/drip';
import { GIFT_PATH, TRACKING_METHODS, type GiftTrackingMethod } from '@/config/gift/settings';
import {
  escapeHtml, giftDb, notifyOwner, pragueTime, sendBotMessage, sendGuideDocument, sendMetaEvent, SHEET_STATUS, syncSheet, tg,
  type GiftLead,
} from '@/lib/gift/server';

/**
 * POST /api/gift/telegram — webhook of the gift bot (GIFT_BOT_TOKEN).
 * Register it once with secret_token = GIFT_BOT_WEBHOOK_SECRET (docs/gift-setup.md).
 *
 *   /start <token>  link the chat to the lead (token: one-time, GIFT_TOKEN_DAYS), send the guide (PDF + greeting)
 *   /start          already linked: guide again (and resume after /stop); otherwise: back to the form
 *   /stop           stop the nurture sequence at once
 *   button m:<key>  answer to "how do you track clients" (question off for now) → gift_leads.tracking_method
 */
export const dynamic = 'force-dynamic';

const t = giftUk.bot;
const formUrl = `${SITE.url}${GIFT_PATH}?utm_source=telegram&utm_medium=bot`;

interface TgChat { id: number; type: string }
interface TgUpdate {
  message?: { chat: TgChat; text?: string; from?: { username?: string } };
  callback_query?: { id: string; data?: string; from: { id: number }; message?: { chat: TgChat; message_id: number } };
}

const sendGuide = (chatId: number, text: string) => sendGuideDocument(chatId, escapeHtml(text), t.openGuide);

async function leadByChat(chatId: number): Promise<GiftLead | null> {
  const { data } = await giftDb().from('gift_leads').select('*').eq('telegram_chat_id', chatId).maybeSingle<GiftLead>();
  return data;
}

async function onStart(chatId: number, payload: string, username: string | null) {
  const db = giftDb();
  const linked = await leadByChat(chatId);

  if (!payload) {
    if (linked) {
      if (linked.drip_stopped_at) {
        await db.from('gift_leads').update({ drip_stopped_at: null, updated_at: new Date().toISOString() }).eq('id', linked.id);
        await sendBotMessage(chatId, escapeHtml(t.resumed));
        await syncSheet(linked.id, { 'Розсилка': 'Активна' });
      }
      await sendGuide(chatId, t.alreadyConnected(linked.first_name));
      return;
    }
    await sendBotMessage(chatId, escapeHtml(t.noToken), [[{ text: t.openForm, url: formUrl }]]);
    return;
  }

  const { data: lead } = await db.from('gift_leads').select('*').eq('start_token', payload).maybeSingle<GiftLead>();
  const expired = !lead?.token_expires_at || Date.parse(lead.token_expires_at) < Date.now();
  if (!lead || lead.token_used_at || expired) {
    // Same person tapping the link again: not an error for them.
    if (lead && lead.telegram_chat_id === chatId) {
      await sendGuide(chatId, t.alreadyConnected(lead.first_name));
    } else {
      await sendBotMessage(chatId, escapeHtml(t.tokenInvalid), [[{ text: t.openForm, url: formUrl }]]);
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
    if (error) console.error('Gift bot connect error:', error.message);
    await sendBotMessage(chatId, escapeHtml(t.tokenInvalid), [[{ text: t.openForm, url: formUrl }]]);
    return;
  }

  await sendGuide(chatId, t.welcome(lead.first_name));

  await Promise.allSettled([
    // Server-only event: the visitor is in Telegram, not on the site.
    lead.ad_consent
      ? sendMetaEvent({
          name: 'TelegramConnected', eventId: `tg-${lead.id}`, email: lead.email, country: lead.country,
          sourceUrl: `${SITE.url}${GIFT_PATH}`, userAgent: lead.user_agent, fbp: lead.fbp, fbc: lead.fbc,
        })
      : Promise.resolve(),
    notifyOwner(`🤖 Гайд · підключив Telegram: ${escapeHtml(lead.first_name)} · ${escapeHtml(lead.email)}${username ? ` · @${escapeHtml(username)}` : ''}`),
    syncSheet(lead.id, {
      'Статус': SHEET_STATUS.telegram_connected,
      'Telegram': username ? `@${username}` : String(chatId),
      'Підключено': pragueTime(now),
      'Розсилка': 'Активна',
    }),
  ]);
}

async function onStop(chatId: number) {
  const now = new Date().toISOString();
  const { data } = await giftDb().from('gift_leads').update({ drip_stopped_at: now, updated_at: now })
    .eq('telegram_chat_id', chatId).select('id, first_name, email');
  await sendBotMessage(chatId, escapeHtml(t.stopped));
  const lead = data?.[0];
  if (lead) {
    await Promise.allSettled([
      syncSheet(lead.id, { 'Розсилка': 'Зупинено (/stop)' }),
      notifyOwner(`⏸ Гайд · /stop: ${escapeHtml(lead.first_name)} · ${escapeHtml(lead.email)}`),
    ]);
  }
}

async function onAnswer(q: NonNullable<TgUpdate['callback_query']>) {
  const method = q.data?.slice(2) as GiftTrackingMethod;
  const chatId = q.message?.chat.id;
  // Remove the buttons so the question is answered once (also stale or unknown ones).
  const clearButtons = () => q.message
    ? tg('editMessageReplyMarkup', { chat_id: chatId, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } })
    : null;
  if (!chatId || !q.data?.startsWith('m:') || !TRACKING_METHODS.includes(method)) {
    // Every tap must be answered, or Telegram keeps the button spinning.
    await tg('answerCallbackQuery', { callback_query_id: q.id, text: t.staleButton });
    await clearButtons();
    return;
  }
  const now = new Date().toISOString();
  const { data } = await giftDb().from('gift_leads').update({ tracking_method: method, updated_at: now })
    .eq('telegram_chat_id', chatId).select('id, first_name');
  await tg('answerCallbackQuery', { callback_query_id: q.id });
  const lead = data?.[0];
  await clearButtons();
  if (!lead) {
    // The chat is not linked to a lead (e.g. an old message): back to the form.
    await sendBotMessage(chatId, escapeHtml(t.noToken), [[{ text: t.openForm, url: formUrl }]]);
    return;
  }
  await Promise.allSettled([
    syncSheet(lead.id, { 'Облік клієнтів': t.methods[method] }),
    notifyOwner(`📝 Гайд · ${escapeHtml(lead.first_name)} веде облік: ${escapeHtml(t.methods[method].toLowerCase())}`),
  ]);
  await sendBotMessage(chatId, escapeHtml(t.answered(t.methods[method], GIFT_DRIP.length > 0)));
}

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
    if (msg?.chat.type === 'private' && msg.text) {
      const [command, ...rest] = msg.text.trim().split(/\s+/);
      const cmd = command.toLowerCase().replace(/@.*$/, '');
      if (cmd === '/start') await onStart(msg.chat.id, (rest[0] ?? '').slice(0, 64), msg.from?.username ?? null);
      else if (cmd === '/stop') await onStop(msg.chat.id);
      else await sendBotMessage(msg.chat.id, escapeHtml(t.unknown));
    } else if (update.callback_query) {
      await onAnswer(update.callback_query);
    }
  } catch (err) {
    console.error('Gift bot error:', err);
  }
  return Response.json({ ok: true });
}
