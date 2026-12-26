import { after } from 'next/server';
import { isBlockedEmail, isBlockedPhone } from '@/lib/blocked-contacts';
import { normalizeInstagram } from '@/lib/trial-rules';
import { SITE } from '@/config/seo';
import { giftUk } from '@/config/gift/uk';
import {
  CLIENT_COUNTS, COUNTRIES, GIFT_PATH, GIFT_TOKEN_DAYS, OCCUPATIONS, WORK_SETUPS,
  type GiftClientCount, type GiftCountry, type GiftOccupation, type GiftWorkSetup,
} from '@/config/gift/settings';
import {
  botUrl, clientIp, escapeHtml, giftDb, guideUrl, hashIp, newStartToken, notifyOwner, pragueTime,
  sendGuideEmail, sendMetaEvent, SHEET_STATUS, syncSheet, type GiftLead,
} from '@/lib/gift/server';

/**
 * POST /api/gift — the /gift form. Saves the lead (one row per email),
 * issues a one-time Telegram start token, then — after the response — sends
 * the guide email, the Meta Lead server event (with the browser's event_id,
 * so Meta deduplicates it) and a note to the owner.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const ATTRIBUTION_KEYS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'fbclid', 'landing_variant', 'client_time', 'browser_lang',
] as const;

/** Max form submits per IP in RATE_WINDOW_MIN minutes. */
const RATE_LIMIT = 5;
const RATE_WINDOW_MIN = 10;
/** A repeated submit within this many minutes does not send the email again. */
const EMAIL_RESEND_MIN = 2;

const isPhone = (v: string) => /^\+?\d{9,15}$/.test(v.replace(/[\s()\-.]/g, ''));
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** "Інше: <what they wrote>" for the free-text answer. */
function occupationLabel(lead: Pick<GiftLead, 'occupation' | 'occupation_other'>): string {
  const label = giftUk.form.occupations[lead.occupation as GiftOccupation] ?? lead.occupation;
  return lead.occupation === 'other' && lead.occupation_other ? `${label}: ${lead.occupation_other}` : label;
}

function str(value: unknown, max = 200): string | null {
  if (typeof value !== 'string') return null;
  const s = value.trim().slice(0, max);
  return s || null;
}

const oneOf = <T extends string>(list: readonly T[], v: unknown): T | null =>
  typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : null;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'invalid' }, { status: 400 });
  }

  // Honeypot: a hidden field people never fill. Pretend success, store nothing.
  if (str(body.website)) return Response.json({ ok: true, guideUrl: guideUrl(), botUrl: null });

  const name = str(body.name, 80);
  const email = str(body.email, 200)?.toLowerCase() ?? null;
  const phone = str(body.phone, 40);
  const instagramRaw = str(body.instagram, 200);
  const instagram = instagramRaw ? normalizeInstagram(instagramRaw) : null;
  const country = oneOf<GiftCountry>(COUNTRIES, body.country);
  const occupation = oneOf<GiftOccupation>(OCCUPATIONS, body.occupation);
  const occupationOther = occupation === 'other' ? str(body.occupationOther, 80) : null;
  const workSetup = oneOf<GiftWorkSetup>(WORK_SETUPS, body.workSetup);
  const clients = oneOf<GiftClientCount>(CLIENT_COUNTS, body.clients);
  const fields: string[] = [];
  if (!name) fields.push('name');
  if (!email || !isEmail(email)) fields.push('email');
  if (!phone || !isPhone(phone)) fields.push('phone');
  if (!instagram) fields.push('instagram');
  if (!country) fields.push('country');
  if (!occupation) fields.push('occupation');
  else if (occupation === 'other' && !occupationOther) fields.push('occupationOther');
  if (!workSetup) fields.push('workSetup');
  if (!clients) fields.push('clients');
  if (body.consent !== true) fields.push('consent');
  if (fields.length) return Response.json({ error: 'invalid', fields }, { status: 400 });

  // Russian phone or email domain: spam. Same fake success as the honeypot.
  if (isBlockedPhone(phone) || isBlockedEmail(email)) return Response.json({ ok: true, guideUrl: guideUrl(), botUrl: null });

  const rawAttr = (body.attribution && typeof body.attribution === 'object' ? body.attribution : {}) as Record<string, unknown>;
  const attribution: Record<string, string> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const v = str(rawAttr[key], key === 'fbclid' ? 500 : 200);
    if (v) attribution[key] = v;
  }

  const ip = clientIp(request);
  const userAgent = str(request.headers.get('user-agent'), 400);
  const eventId = str(body.eventId, 64);
  const adConsent = body.adConsent === true;
  const fbp = str(body.fbp, 200);
  const fbc = str(body.fbc, 600)
    ?? (attribution.fbclid ? `fb.1.${Date.now()}.${attribution.fbclid}` : null);

  let db;
  let ipHash: string | null = null;
  try {
    db = giftDb();
    ipHash = ip ? hashIp(ip) : null;
  } catch (err) {
    console.error('Gift API config error:', err);
    return Response.json({ error: 'server' }, { status: 500 });
  }

  // Server-side rate limit per (hashed) IP.
  if (ipHash) {
    const since = new Date(Date.now() - RATE_WINDOW_MIN * 60_000).toISOString();
    const { count } = await db.from('gift_leads')
      .select('id', { head: true, count: 'exact' })
      .eq('ip_hash', ipHash).gte('updated_at', since);
    if ((count ?? 0) >= RATE_LIMIT) return Response.json({ error: 'rate' }, { status: 429 });
  }

  const { data: existing, error: readError } = await db.from('gift_leads')
    .select('*').eq('email', email).maybeSingle<GiftLead>();
  if (readError) {
    console.error('Gift API read error:', readError.message);
    return Response.json({ error: 'server' }, { status: 500 });
  }

  const now = new Date();
  // Already in the bot: no new token, the bot simply sends the guide again.
  const connected = Boolean(existing?.telegram_chat_id);
  const token = connected ? null : newStartToken();
  const row = {
    first_name: name!,
    country: country!,
    occupation: occupation!,
    occupation_other: occupationOther,
    work_setup: workSetup,
    clients_per_month: clients,
    locale: 'uk',
    consent_at: now.toISOString(),
    consent_text: giftUk.form.consent,
    status: connected ? 'telegram_connected' : 'new',
    unsubscribed_at: null,
    ...(token ? {
      start_token: token,
      token_expires_at: new Date(now.getTime() + GIFT_TOKEN_DAYS * 86_400_000).toISOString(),
      token_used_at: null,
    } : {}),
    // Phone and Instagram live in this jsonb too: gift_leads has no columns for them.
    attribution: {
      ...attribution, phone: phone!, instagram: instagram!,
      // The bot survey (lib/gift/survey.ts) must survive a repeated submit.
      ...(existing?.attribution?.survey ? { survey: existing.attribution.survey } : {}),
    },
    event_id: eventId,
    ad_consent: adConsent,
    fbp,
    fbc,
    user_agent: userAgent,
    ip_hash: ipHash,
    updated_at: now.toISOString(),
  };

  let lead: GiftLead | null = null;
  if (existing) {
    const { data, error } = await db.from('gift_leads').update(row).eq('id', existing.id).select('*').single<GiftLead>();
    if (error) console.error('Gift API update error:', error.message);
    lead = data;
  } else {
    const leadId = str(body.leadId, 64);
    const { data, error } = await db.from('gift_leads')
      .insert({ ...row, email, ...(leadId && isUuid(leadId) ? { id: leadId } : {}) })
      .select('*').single<GiftLead>();
    if (error) console.error('Gift API insert error:', error.message);
    lead = data;
  }
  if (!lead) return Response.json({ error: 'server' }, { status: 500 });

  const emailRecentlySent = existing?.email_sent_at
    && now.getTime() - Date.parse(existing.email_sent_at) < EMAIL_RESEND_MIN * 60_000;
  const isRepeat = Boolean(existing);
  // Connected leads get the plain bot link (their token was already used).
  const saved = { ...lead, start_token: token };

  after(async () => {
    const tasks: Promise<unknown>[] = [];
    if (!emailRecentlySent) {
      tasks.push(sendGuideEmail({ ...saved, email: email! }, giftUk.email).then((ok) => ok
        ? db.from('gift_leads').update({ email_sent_at: new Date().toISOString() }).eq('id', saved.id)
        : null));
    }
    if (adConsent && eventId) {
      tasks.push(sendMetaEvent({
        name: 'Lead', eventId, email: saved.email, country: saved.country,
        sourceUrl: str(body.sourceUrl, 500) ?? `${SITE.url}${GIFT_PATH}`,
        ip, userAgent, fbp, fbc,
      }));
    }
    tasks.push(syncSheet(saved.id, {
      'Дата': pragueTime(saved.created_at),
      "Ім'я": saved.first_name,
      'Email': email!,
      // Leading apostrophe: the sheet keeps "+420…" as text, not a number.
      'Телефон': `'${phone}`,
      'Instagram': instagram!,
      'Країна': giftUk.form.countries[saved.country as GiftCountry],
      'Сфера': occupationLabel(saved),
      'Формат роботи': saved.work_setup ? giftUk.form.workSetups[saved.work_setup as GiftWorkSetup] : '',
      'Клієнтів/міс': saved.clients_per_month ? giftUk.form.clientCounts[saved.clients_per_month as GiftClientCount] : '',
      'Статус': SHEET_STATUS[saved.status],
      'utm_source': attribution.utm_source ?? '',
      'utm_medium': attribution.utm_medium ?? '',
      'utm_campaign': attribution.utm_campaign ?? '',
      'utm_content': attribution.utm_content ?? '',
      'utm_term': attribution.utm_term ?? '',
    }, true));
    const v = (s: string | null | undefined) => escapeHtml(s ?? '—');
    tasks.push(notifyOwner([
      `${giftUk.notify.title}${isRepeat ? ' (повторно)' : ''}`,
      '',
      `👤 ${v(saved.first_name)} · ${v(saved.email)}`,
      `📞 ${v(phone)} · ${v(instagram)}`,
      `📍 ${v(giftUk.form.countries[saved.country as GiftCountry])} · ${v(occupationLabel(saved))}`,
      `💼 ${v(saved.work_setup ? giftUk.form.workSetups[saved.work_setup as GiftWorkSetup] : null)}`,
      `👥 Клієнтів/міс: ${v(saved.clients_per_month ? giftUk.form.clientCounts[saved.clients_per_month as GiftClientCount] : null)}`,
      `📣 ${v([attribution.utm_source, attribution.utm_medium, attribution.utm_campaign, attribution.utm_content].filter(Boolean).join(' / ') || null)}`,
    ].join('\n')));
    await Promise.allSettled(tasks);
  });

  return Response.json({ ok: true, guideUrl: guideUrl(), botUrl: botUrl(token) });
}
