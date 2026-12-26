/**
 * Registration inside the gift bot: ads lead to /tg → bot, without the site.
 *
 *   occupation (buttons; "Інше" → one text) → country (buttons) →
 *   phone ("share contact" button) → lead in gift_leads + the guide
 *
 * Name, username and chat id come from Telegram. The unfinished form lives in
 * gift_bot_sessions; every step is a conditional update on `step`, so a double
 * tap or a repeated webhook cannot register twice.
 */

import { SITE } from '@/config/seo';
import { giftUk } from '@/config/gift/uk';
import {
  COUNTRIES, GIFT_BOT_LINK_PATH, OCCUPATIONS, type GiftCountry, type GiftOccupation,
} from '@/config/gift/settings';
import { isBlockedPhone } from '@/lib/blocked-contacts';
import {
  escapeHtml, giftDb, isClickToken, notifyOwner, pragueTime, sendBotMessage, sendMetaEvent, SHEET_STATUS, syncSheet, tg,
  type GiftLead, type InlineKeyboard, type ReplyKeyboard,
} from '@/lib/gift/server';

export type RegisterStep = 'occupation' | 'occupation_other' | 'country' | 'phone' | 'done' | 'blocked';

interface Session {
  chat_id: number;
  step: RegisterStep;
  occupation: GiftOccupation | null;
  occupation_other: string | null;
  country: GiftCountry | null;
  click_token: string | null;
  start_label: string | null;
}

export interface TgFrom { id: number; first_name?: string; username?: string }
export interface TgContact { phone_number: string; user_id?: number }

const t = giftUk.bot.register;
const form = giftUk.form;

const occupationKeyboard = (): InlineKeyboard => {
  const buttons = OCCUPATIONS.map((o) => ({ text: form.occupations[o], callback_data: `ro:${o}` }));
  const rows: InlineKeyboard = [];
  for (let i = 0; i < buttons.length; i += 2) rows.push(buttons.slice(i, i + 2));
  return rows;
};
const countryKeyboard = (): InlineKeyboard =>
  [COUNTRIES.map((c) => ({ text: t.countryButtons[c], callback_data: `rk:${c}` }))];
const phoneKeyboard: ReplyKeyboard = {
  keyboard: [[{ text: t.shareContact, request_contact: true }]],
  resize_keyboard: true,
  is_persistent: true,
  input_field_placeholder: t.phonePlaceholder,
};

async function getSession(chatId: number): Promise<Session | null> {
  const { data, error } = await giftDb().from('gift_bot_sessions').select('*').eq('chat_id', chatId).maybeSingle<Session>();
  if (error) throw new Error(`Gift session read: ${error.message}`);
  return data;
}

/** Moves the session from one step to the next; null when it is not at `from` (any more). */
async function advance(chatId: number, from: RegisterStep, patch: Partial<Session>): Promise<Session | null> {
  const { data, error } = await giftDb().from('gift_bot_sessions')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('chat_id', chatId).eq('step', from)
    .select('*').maybeSingle<Session>();
  if (error) throw new Error(`Gift session write: ${error.message}`);
  return data;
}

function ask(chatId: number, step: RegisterStep) {
  switch (step) {
    case 'occupation': return sendBotMessage(chatId, t.askOccupation, occupationKeyboard());
    case 'occupation_other': return sendBotMessage(chatId, t.askOccupationOther);
    case 'country': return sendBotMessage(chatId, t.askCountry, countryKeyboard());
    case 'phone': return sendBotMessage(chatId, t.askPhone, phoneKeyboard);
    default: return Promise.resolve(null);
  }
}

/**
 * Starts the registration, or repeats the current question when it is already
 * under way. Call only for chats that are not linked to a lead.
 */
export async function startRegistration(chatId: number, payload = '') {
  const source: Partial<Session> = isClickToken(payload)
    ? { click_token: payload, start_label: null }
    // Short label of a direct link. Longer values are old site-form tokens.
    : /^[\w-]{1,31}$/.test(payload) ? { start_label: payload } : {};

  const session = await getSession(chatId);
  if (session?.step === 'blocked') return;
  if (session && session.step !== 'done') {
    if (Object.keys(source).length) await advance(chatId, session.step, source); // the latest ad click wins
    await ask(chatId, session.step);
    return;
  }

  const now = new Date().toISOString();
  const { error } = await giftDb().from('gift_bot_sessions').upsert({
    chat_id: chatId, step: 'occupation', occupation: null, occupation_other: null, country: null,
    click_token: null, start_label: null, ...source, created_at: now, updated_at: now,
  });
  if (error) throw new Error(`Gift session create: ${error.message}`);
  await sendBotMessage(chatId, t.intro(`${SITE.url}/privacy`));
  await ask(chatId, 'occupation');
}

/** A tap on an occupation / country button. False: the button is out of date. */
export async function onRegisterButton(chatId: number, messageId: number, data: string): Promise<boolean> {
  const value = data.slice(3);
  let next: Session | null = null;
  let answered = '';
  if (data.startsWith('ro:') && (OCCUPATIONS as readonly string[]).includes(value)) {
    const occupation = value as GiftOccupation;
    next = await advance(chatId, 'occupation', { occupation, step: occupation === 'other' ? 'occupation_other' : 'country' });
    answered = `${form.occupation}: <b>${form.occupations[occupation]}</b>`;
  } else if (data.startsWith('rk:') && (COUNTRIES as readonly string[]).includes(value)) {
    const country = value as GiftCountry;
    next = await advance(chatId, 'country', { country, step: 'phone' });
    answered = `${form.country}: <b>${form.countries[country]}</b>`;
  }
  if (!next) return false;
  await tg('editMessageText', {
    chat_id: chatId, message_id: messageId, text: answered, parse_mode: 'HTML', reply_markup: { inline_keyboard: [] },
  });
  await ask(chatId, next.step);
  return true;
}

/** Free text from a chat without a lead: the "Інше" answer, or the current question again. */
export async function onRegisterText(chatId: number, text: string) {
  const session = await getSession(chatId);
  if (session?.step === 'occupation_other') {
    const next = await advance(chatId, 'occupation_other', { occupation_other: text.slice(0, 80), step: 'country' });
    if (next) await ask(chatId, next.step);
    return;
  }
  await startRegistration(chatId);
}

export type RegisterResult =
  | { kind: 'registered'; lead: GiftLead; notify: () => Promise<unknown> }
  /** Russian number: gets the guide like everybody else, but nothing is stored (as on the site). */
  | { kind: 'blocked'; name: string }
  | { kind: 'none' };

/** The shared contact: the last step. Creates the lead; the caller sends the guide. */
export async function onRegisterContact(chatId: number, from: TgFrom, contact: TgContact): Promise<RegisterResult> {
  const session = await getSession(chatId);
  if (session?.step !== 'phone') {
    await startRegistration(chatId);
    return { kind: 'none' };
  }
  // A contact forwarded from the address book is somebody else's number.
  if (contact.user_id !== from.id) {
    await sendBotMessage(chatId, t.notOwnContact, phoneKeyboard);
    return { kind: 'none' };
  }

  const phone = `+${contact.phone_number.replace(/\D/g, '')}`;
  const name = from.first_name?.trim().slice(0, 80) || t.fallbackName;
  if (isBlockedPhone(phone)) {
    const blocked = await advance(chatId, 'phone', { step: 'blocked' });
    return blocked ? { kind: 'blocked', name } : { kind: 'none' };
  }

  const claimed = await advance(chatId, 'phone', { step: 'done' });
  if (!claimed) return { kind: 'none' }; // second delivery of the same contact

  const db = giftDb();
  const { data: click } = claimed.click_token
    ? await db.from('gift_clicks').select('attribution, fbc, user_agent').eq('token', claimed.click_token)
        .maybeSingle<{ attribution: Record<string, string> | null; fbc: string | null; user_agent: string | null }>()
    : { data: null };
  const source = click?.attribution ?? {};
  const now = new Date().toISOString();
  const { data: lead, error } = await db.from('gift_leads').insert({
    email: null,
    first_name: name,
    country: claimed.country,
    occupation: claimed.occupation,
    occupation_other: claimed.occupation_other,
    locale: 'uk',
    consent_at: now,
    consent_text: t.consent,
    status: 'telegram_connected',
    telegram_chat_id: chatId,
    telegram_username: from.username ?? null,
    telegram_connected_at: now,
    attribution: { ...source, phone, channel: 'bot', ...(claimed.start_label ? { start: claimed.start_label } : {}) },
    ad_consent: true, // named in t.consent
    fbc: click?.fbc ?? null,
    user_agent: click?.user_agent ?? null,
    updated_at: now,
  }).select('*').single<GiftLead>();
  if (error || !lead) {
    console.error('Gift bot lead insert error:', error?.message);
    await advance(chatId, 'done', { step: 'phone' });
    await sendBotMessage(chatId, t.failed, phoneKeyboard);
    return { kind: 'none' };
  }

  const occupation = form.occupations[claimed.occupation!]
    + (claimed.occupation_other ? `: ${claimed.occupation_other}` : '');
  const country = form.countries[claimed.country!];
  const telegram = from.username ? `@${from.username}` : String(chatId);
  const ad = [source.utm_source, source.utm_medium, source.utm_campaign, source.utm_content].filter(Boolean).join(' / ')
    || claimed.start_label || '—';

  // Runs after the guide is on its way: a slow sheet must not delay it.
  const notify = () => Promise.allSettled([
    sendMetaEvent({
      name: 'Lead', eventId: `lead-${lead.id}`, phone, country: lead.country, externalId: lead.id,
      sourceUrl: `${SITE.url}${GIFT_BOT_LINK_PATH}`, userAgent: lead.user_agent, fbc: lead.fbc,
    }),
    syncSheet(lead.id, {
      'Дата': pragueTime(now),
      "Ім'я": name,
      // Leading apostrophe: the sheet keeps "+420…" as text, not a number.
      'Телефон': `'${phone}`,
      'Країна': country,
      'Сфера': occupation,
      'Статус': SHEET_STATUS.telegram_connected,
      'Telegram': telegram,
      'Підключено': pragueTime(now),
      'Розсилка': 'Активна',
      'utm_source': source.utm_source ?? claimed.start_label ?? 'bot',
      'utm_medium': source.utm_medium ?? '',
      'utm_campaign': source.utm_campaign ?? '',
      'utm_content': source.utm_content ?? '',
      'utm_term': source.utm_term ?? '',
    }, true),
    notifyOwner([
      `${giftUk.notify.title} · бот`,
      '',
      `👤 ${escapeHtml(name)} · ${escapeHtml(telegram)}`,
      `📞 ${escapeHtml(phone)}`,
      `📍 ${escapeHtml(country)} · ${escapeHtml(occupation)}`,
      `📣 ${escapeHtml(ad)}`,
    ].join('\n')),
  ]);
  return { kind: 'registered', lead, notify };
}
