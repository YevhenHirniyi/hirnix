/**
 * Server-side helpers of the Christmas guide campaign: database, tokens,
 * email (Resend), the gift Telegram bot and Meta Conversions API.
 * Every secret is read from the environment here — never import this file
 * from a Client Component.
 */

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SITE } from '@/config/seo';
import { META_PIXEL_ID as PIXEL_ID } from '@/config/meta';
import { GIFT_GUIDE_FILE } from '@/config/gift/settings';
import type { GiftCopy } from '@/config/gift/uk';

// ---------- Database ----------

let admin: SupabaseClient | null = null;

/** Supabase client with the secret (service-role) key: gift_leads has no public policies. */
export function giftDb(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('SUPABASE_SECRET_KEY is not set');
  admin ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

export interface GiftLead {
  id: string;
  created_at: string;
  updated_at: string;
  /** Null for leads who registered in the bot (lib/gift/register.ts). */
  email: string | null;
  first_name: string;
  country: string;
  occupation: string;
  occupation_other: string | null;
  work_setup: string | null;
  clients_per_month: string | null;
  locale: string;
  status: 'new' | 'telegram_connected' | 'unsubscribed';
  start_token: string | null;
  token_expires_at: string | null;
  token_used_at: string | null;
  telegram_chat_id: number | null;
  telegram_username: string | null;
  telegram_connected_at: string | null;
  tracking_method: string | null;
  drip_step: number;
  drip_last_sent_at: string | null;
  drip_stopped_at: string | null;
  email_sent_at: string | null;
  reminder_sent_at: string | null;
  /** utm_*, fbclid…, plus phone, instagram and the bot survey (lib/gift/survey.ts). */
  attribution: Record<string, unknown> | null;
  event_id: string | null;
  ad_consent: boolean;
  fbp: string | null;
  fbc: string | null;
  user_agent: string | null;
}

// ---------- Tokens and signatures ----------

/** Unpredictable one-time token for t.me/<bot>?start=… (allowed chars: A-Z a-z 0-9 _ -). */
export const newStartToken = () => randomBytes(24).toString('base64url');

/** Token of an ad click (gift_clicks); the prefix and length tell it from a form token. */
export const newClickToken = () => `c_${randomBytes(16).toString('base64url')}`;
export const isClickToken = (s: string) => /^c_[\w-]{22}$/.test(s);

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

function secret(): string {
  const s = process.env.GIFT_SECRET;
  if (!s) throw new Error('GIFT_SECRET is not set');
  return s;
}

/** Salted hash of the client IP: lets us rate-limit without storing the address. */
export const hashIp = (ip: string) => createHmac('sha256', secret()).update(`ip:${ip}`).digest('hex');

const unsubscribeSig = (id: string) => createHmac('sha256', secret()).update(`unsub:${id}`).digest('base64url');

export function verifyUnsubscribe(id: string, sig: string): boolean {
  const a = Buffer.from(unsubscribeSig(id));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Signed lead id for links that open something personal; `purpose` keeps them from being mixed up. */
export const leadSignature = (purpose: string, id: string) =>
  createHmac('sha256', secret()).update(`${purpose}:${id}`).digest('base64url');

export function verifyLeadSignature(purpose: string, id: string, sig: string): boolean {
  const a = Buffer.from(leadSignature(purpose, id));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const unsubscribeUrl = (id: string) =>
  `${SITE.url}/api/gift/unsubscribe?id=${encodeURIComponent(id)}&sig=${unsubscribeSig(id)}`;

// ---------- Links ----------

export const guideUrl = () => process.env.GIFT_GUIDE_URL || `${SITE.url}${GIFT_GUIDE_FILE}`;

export function botUrl(token?: string | null): string | null {
  const name = process.env.GIFT_BOT_USERNAME?.replace(/^@/, '');
  if (!name) return null;
  return token ? `https://t.me/${name}?start=${token}` : `https://t.me/${name}`;
}

// ---------- Email (Resend REST API) ----------

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function sendEmail(to: string, subject: string, html: string, text: string, unsubscribe: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.GIFT_EMAIL_FROM;
  if (!key || !from) {
    console.error('Gift email: RESEND_API_KEY or GIFT_EMAIL_FROM is not set');
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        text,
        reply_to: process.env.GIFT_EMAIL_REPLY_TO || undefined,
        headers: {
          'List-Unsubscribe': `<${unsubscribe}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
    });
    if (!res.ok) console.error('Gift email error:', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('Gift email error:', err);
    return false;
  }
}

function button(href: string, label: string, primary: boolean): string {
  const bg = primary ? '#17694C' : '#FFFFFF';
  const color = primary ? '#FFFFFF' : '#17694C';
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="border-radius:12px;background:${bg};border:2px solid #17694C">
<a href="${esc(href)}" style="display:inline-block;padding:14px 24px;font:700 16px/1.2 Arial,sans-serif;color:${color};text-decoration:none;border-radius:12px">${esc(label)}</a></td></tr></table>`;
}

function layout(preheader: string, inner: string, t: GiftCopy['email'], unsubscribe: string): string {
  return `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAFAF7">
<div style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAFAF7"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border-radius:20px;border:1px solid #DEDED8">
<tr><td style="background:#123D2F;border-radius:20px 20px 0 0;padding:20px 28px;font:800 22px/1 Arial,sans-serif;letter-spacing:-0.04em;color:#FAFAF7">hirnix<span style="color:#E3B341">.</span></td></tr>
<tr><td style="padding:28px;font:16px/1.6 Arial,sans-serif;color:#1F2420">${inner}
<p style="margin:24px 0 0;color:#5F665F">${esc(t.signature)}</p></td></tr></table>
<p style="max-width:520px;margin:16px auto 0;font:13px/1.5 Arial,sans-serif;color:#6E756E">${esc(t.footer)}<br>
<a href="${esc(unsubscribe)}" style="color:#6E756E">${esc(t.unsubscribe)}</a> · <a href="${SITE.url}" style="color:#6E756E">hirnix.studio</a></p>
</td></tr></table></body></html>`;
}

/** Email with the guide and the "same in Telegram" button. */
export function sendGuideEmail(lead: Pick<GiftLead, 'id' | 'first_name' | 'start_token'> & { email: string }, t: GiftCopy['email']) {
  const unsub = unsubscribeUrl(lead.id);
  const guide = guideUrl();
  const bot = botUrl(lead.start_token);
  const inner = `<p style="margin:0 0 12px;font-weight:700;font-size:18px">${esc(t.greeting(lead.first_name))}</p>
<p style="margin:0 0 20px">${esc(t.body)}</p>
${button(guide, t.openGuide, true)}
${bot ? `<p style="margin:20px 0 12px">${esc(t.telegramLead)}</p>${button(bot, t.openTelegram, false)}` : ''}`;
  const text = [t.greeting(lead.first_name), '', t.body, '', `${t.openGuide}: ${guide}`,
    ...(bot ? ['', t.telegramLead, `${t.openTelegram}: ${bot}`] : []), '', t.signature, '', `${t.unsubscribe}: ${unsub}`].join('\n');
  return sendEmail(lead.email, t.subject, layout(t.preheader, inner, t, unsub), text, unsub);
}

/** The single reminder for leads who did not open the bot within 24 hours. */
export function sendReminderEmail(lead: Pick<GiftLead, 'id' | 'first_name' | 'start_token'> & { email: string }, t: GiftCopy['email']) {
  const unsub = unsubscribeUrl(lead.id);
  const bot = botUrl(lead.start_token);
  if (!bot) return Promise.resolve(false);
  const inner = `<p style="margin:0 0 12px;font-weight:700;font-size:18px">${esc(t.greeting(lead.first_name))}</p>
<p style="margin:0 0 20px">${esc(t.reminderBody)}</p>
${button(bot, t.reminderCta, true)}
<p style="margin:12px 0 0;font-size:14px"><a href="${esc(guideUrl())}" style="color:#17694C">${esc(t.openGuide)}</a></p>`;
  const text = [t.greeting(lead.first_name), '', t.reminderBody, '', `${t.reminderCta}: ${bot}`, '', t.signature, '', `${t.unsubscribe}: ${unsub}`].join('\n');
  return sendEmail(lead.email, t.reminderSubject, layout(t.reminderBody, inner, t, unsub), text, unsub);
}

// ---------- Telegram (the gift bot, GIFT_BOT_TOKEN) ----------

export type InlineKeyboard = { text: string; url?: string; callback_data?: string; copy_text?: { text: string }; web_app?: { url: string } }[][];

/** The menu under the input field (stays until replaced). */
export interface ReplyKeyboard {
  keyboard: { text: string; request_contact?: boolean; web_app?: { url: string } }[][];
  resize_keyboard?: boolean;
  is_persistent?: boolean;
  input_field_placeholder?: string;
}

export interface TgResult {
  ok: boolean;
  error_code?: number;
  description?: string;
  result?: { message_id?: number };
}

/** Calls the gift bot's Bot API. Returns the parsed body (ok=false on failure). */
export const tg = (method: string, payload: Record<string, unknown>) => callBot('GIFT_BOT_TOKEN', method, payload);

/** The same for the owner's notification bot (/stats). */
export const ownerTg = (method: string, payload: Record<string, unknown>) => callBot('GIFT_NOTIFY_BOT_TOKEN', method, payload);

async function callBot(tokenVar: 'GIFT_BOT_TOKEN' | 'GIFT_NOTIFY_BOT_TOKEN', method: string, payload: Record<string, unknown>): Promise<TgResult> {
  const token = process.env[tokenVar];
  if (!token) {
    console.error(`${tokenVar} is not set`);
    return { ok: false };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => ({ ok: false }));
    if (!body.ok) console.error(`Gift bot ${method} error:`, res.status, body.description);
    return body;
  } catch (err) {
    console.error(`Gift bot ${method} error:`, err);
    return { ok: false };
  }
}

/** Text message; buttons either inline (under the message) or the reply-keyboard menu. */
export const sendBotMessage = (chatId: number, text: string, keyboard?: InlineKeyboard | ReplyKeyboard) =>
  tg('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    link_preview_options: { is_disabled: true },
    ...(keyboard ? { reply_markup: Array.isArray(keyboard) ? { inline_keyboard: keyboard } : keyboard } : {}),
  });

/**
 * The guide PDF as a Telegram file with the text as its caption (max 1024
 * characters). Telegram downloads the file from guideUrl() (up to 20 MB).
 * If that fails, the text goes out as a message with an "open guide" button.
 */
export async function sendGuideDocument(chatId: number, caption: string, openGuideLabel: string, menu?: ReplyKeyboard) {
  const res = await tg('sendDocument', { chat_id: chatId, document: guideUrl(), caption, parse_mode: 'HTML', ...(menu ? { reply_markup: menu } : {}) });
  if (!res.ok) await sendBotMessage(chatId, caption, [[{ text: openGuideLabel, url: guideUrl() }]]);
}

/**
 * Note to the owner about the campaign. Uses the separate tracking bot
 * (GIFT_NOTIFY_BOT_TOKEN / GIFT_NOTIFY_CHAT_ID) when both are set, otherwise
 * the site's notification bot. A "Таблиця" button opens the leads sheet.
 */
export async function notifyOwner(text: string) {
  const own = process.env.GIFT_NOTIFY_BOT_TOKEN && process.env.GIFT_NOTIFY_CHAT_ID;
  const token = own ? process.env.GIFT_NOTIFY_BOT_TOKEN : process.env.TELEGRAM_BOT_TOKEN;
  const chatId = own ? process.env.GIFT_NOTIFY_CHAT_ID : process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  const sheet = process.env.GIFT_SHEET_URL;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        link_preview_options: { is_disabled: true },
        ...(sheet ? { reply_markup: { inline_keyboard: [[{ text: 'Таблиця', url: sheet }]] } } : {}),
      }),
    });
    if (!res.ok) console.error('Owner notification error:', res.status, await res.text());
  } catch (err) {
    console.error('Owner notification error:', err);
  }
}

// ---------- Google Sheet (scripts/gift-sheet.gs) ----------

/** Status labels in the sheet's "Статус" column. */
export const SHEET_STATUS = { new: 'Новий', telegram_connected: 'Telegram ✓', unsubscribed: 'Відписався' } as const;

export const pragueTime = (d: Date | string = new Date()) =>
  new Date(d).toLocaleString('uk-UA', { timeZone: 'Europe/Prague', dateStyle: 'short', timeStyle: 'short' });

/**
 * Creates or updates the lead's row (by lead id) in the campaign sheet.
 * Keys are the sheet's column headers. submit=true counts a form submit.
 * Best-effort: the database stays the source of truth.
 */
export async function syncSheet(id: string, fields: Record<string, string | number>, submit = false) {
  const url = process.env.GIFT_SHEETS_WEBHOOK_URL;
  const secret = process.env.GIFT_SHEETS_SECRET;
  if (!url || !secret) return;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, id, fields, submit }),
      redirect: 'follow',
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.ok) console.error('Gift sheet error:', res.status, body?.error);
  } catch (err) {
    console.error('Gift sheet error:', err);
  }
}

/** Email of a form lead, phone of a bot lead: identifies the lead in owner notes. */
export const leadContact = (lead: Pick<GiftLead, 'email' | 'attribution'>) =>
  lead.email ?? (typeof lead.attribution?.phone === 'string' ? lead.attribution.phone : '—');

export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- Meta Conversions API ----------

interface MetaEvent {
  name: string;
  eventId: string;
  sourceUrl: string;
  email?: string | null;
  phone?: string | null;
  externalId?: string;
  country?: string;
  ip?: string | null;
  userAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
}

/**
 * Sends one server event. Only for leads with ad_consent:
 * the email and phone go as SHA-256 hashes, never in plain text.
 */
export async function sendMetaEvent(e: MetaEvent): Promise<void> {
  const token = process.env.META_CAPI_TOKEN;
  if (!token) return;
  const userData: Record<string, unknown> = {};
  if (e.email) userData.em = [sha256(e.email.trim().toLowerCase())];
  if (e.phone) userData.ph = [sha256(e.phone.replace(/\D/g, ''))];
  if (e.externalId) userData.external_id = [sha256(e.externalId)];
  if (e.country) userData.country = [sha256(e.country.toLowerCase())];
  if (e.ip) userData.client_ip_address = e.ip;
  if (e.userAgent) userData.client_user_agent = e.userAgent;
  if (e.fbp) userData.fbp = e.fbp;
  if (e.fbc) userData.fbc = e.fbc;
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: [{
          event_name: e.name,
          event_time: Math.floor(Date.now() / 1000),
          event_id: e.eventId,
          // 'website' requires a user agent; a chat opened without /tg has none.
          ...(e.userAgent ? { action_source: 'website', event_source_url: e.sourceUrl } : { action_source: 'chat' }),
          user_data: userData,
        }],
        ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
      }),
    });
    if (!res.ok) console.error('Meta CAPI error:', res.status, await res.text());
  } catch (err) {
    console.error('Meta CAPI error:', err);
  }
}

/** First IP from the proxy headers (Vercel sets x-forwarded-for). */
export function clientIp(request: Request): string | null {
  const fwd = request.headers.get('x-forwarded-for');
  return fwd?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || null;
}
