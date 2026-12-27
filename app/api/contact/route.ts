import { after } from 'next/server';
import { supabase } from '@/lib/supabase';
import { ROUTES } from '@/config/site/routes';
import { common } from '@/config/site/uk/common';
import { isBlockedEmail, isBlockedPhone } from '@/lib/blocked-contacts';
import { logBotEvent } from '@/lib/gift/stats';
import { leadFromCookie } from '@/lib/gift/trial';
import { isDuration, isPersonName, isTitle, normalizeInstagram, parsePrice } from '@/lib/trial-rules';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

/** Trims a value to a bounded string, or null when it is empty or not a string. */
function str(value: unknown, max = 500): string | null {
  if (typeof value !== 'string') return null;
  const s = value.trim().slice(0, max);
  return s || null;
}

const isPhone = (v: string) => /^\+?\d{9,15}$/.test(v.replace(/[\s()\-.]/g, ''));
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

interface Lead {
  name: string;
  email: string | null;
  phone: string | null;
  business: string | null;
  businessLink: string | null;
  workFormat: string | null;
  comment: string | null;
  intent: string | null;
  source: string | null;
  context: Record<string, string>;
  requestId: string | null;
  /** Trial application only: data for creating the business profile. */
  profile: TrialProfile | null;
}

interface TrialService { name: string; price: string; duration: number }
type DayKey = typeof DAY_KEYS[number];
interface TrialProfile {
  firstName: string;
  lastName: string;
  services: TrialService[];
  schedule: Record<DayKey, { from: string; to: string } | null>;
}

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const DAY_LABELS: Record<DayKey, string> = { mon: 'Пн', tue: 'Вт', wed: 'Ср', thu: 'Чт', fri: 'Пт', sat: 'Сб', sun: 'Нд' };
const isTime = (v: unknown): v is string => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Validates the trial-application payload: at least one complete service and one working day. */
function parseTrial(body: Record<string, unknown>): TrialProfile | { error: string } {
  const firstName = str(body.firstName, 80);
  const lastName = str(body.lastName, 80);
  if (!firstName || !lastName) return { error: 'Missing name' };
  if (!isPersonName(firstName) || !isPersonName(lastName)) return { error: 'Invalid name' };

  const rawServices = Array.isArray(body.services) ? body.services.slice(0, 100) : [];
  const services: TrialService[] = [];
  for (const item of rawServices) {
    const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const name = str(r.name, 150);
    const price = str(r.price, 40);
    const duration = Number(r.duration);
    if (!name || !price || !isTitle(name, 150) || parsePrice(price) === null || !isDuration(duration)) {
      return { error: 'Invalid service' };
    }
    services.push({ name, price, duration });
  }
  if (!services.length) return { error: 'Missing services' };

  const rawSchedule = (body.schedule && typeof body.schedule === 'object' ? body.schedule : {}) as Record<string, unknown>;
  const schedule = {} as TrialProfile['schedule'];
  for (const day of DAY_KEYS) {
    const d = rawSchedule[day] as Record<string, unknown> | null | undefined;
    if (d && isTime(d.from) && isTime(d.to) && d.from < d.to) schedule[day] = { from: d.from, to: d.to };
    else schedule[day] = null;
  }
  if (!DAY_KEYS.some((d) => schedule[d])) return { error: 'Missing schedule' };

  return { firstName, lastName, services, schedule };
}

/** Plain-text summary of the profile data, for the comment column, the sheet and Telegram. */
function trialSummary(p: TrialProfile): string {
  const services = p.services.map((s) => `• ${s.name} — ${s.price}, ${s.duration} хв`).join('\n');
  const schedule = DAY_KEYS.map((d) => `${DAY_LABELS[d]}: ${p.schedule[d] ? `${p.schedule[d]!.from}–${p.schedule[d]!.to}` : 'вихідний'}`).join('\n');
  return `Послуги:\n${services}\n\nГрафік:\n${schedule}`;
}

/**
 * Accepts the multi-page site's form ({ name, phone, email, …, context }) and
 * the legacy landing-page form ({ name, email, phone, source }) that /en still
 * posts. Name, a valid phone and a valid email are all required.
 */
function parseLead(body: Record<string, unknown>): Lead | { error: string } {
  const isTrial = body.intent === 'trial';
  let profile: TrialProfile | null = null;
  if (isTrial) {
    const parsed = parseTrial(body);
    if ('error' in parsed) return parsed;
    profile = parsed;
  }

  const name = profile ? `${profile.firstName} ${profile.lastName}` : str(body.name, 120);
  if (!name) return { error: 'Missing name' };

  const email = str(body.email, 200);
  const phone = str(body.phone, 40);
  if (isTrial) {
    if (!email || !phone) return { error: 'Missing contact' };
    if (!isEmail(email) || !isPhone(phone)) return { error: 'Invalid contact' };
    if (!isTitle(str(body.business, 200) ?? '')) return { error: 'Invalid business' };
    if (!normalizeInstagram(str(body.link, 300) ?? '')) return { error: 'Invalid instagram' };
    if (body.format !== 'solo' && body.format !== 'team') return { error: 'Invalid format' };
  } else {
    if (!email || !phone) return { error: 'Missing contact' };
    if (!isEmail(email) || !isPhone(phone)) return { error: 'Invalid contact' };
  }

  const rawContext = (body.context && typeof body.context === 'object' ? body.context : {}) as Record<string, unknown>;
  const context: Record<string, string> = {};
  for (const key of ['page', 'cta', 'locale', ...UTM_KEYS]) {
    const v = str(rawContext[key], 200);
    if (v) context[key] = v;
  }

  return {
    name,
    email,
    phone,
    business: str(body.business ?? body.biz, 200),
    businessLink: isTrial ? normalizeInstagram(str(body.link, 300) ?? '') : str(body.link, 300),
    workFormat: str(body.format, 40),
    comment: profile ? trialSummary(profile) : str(body.comment, 2000),
    intent: str(body.intent, 40),
    source: context.page ?? str(body.source, 60),
    context,
    requestId: str(body.requestId, 64),
    profile,
  };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const lead = parseLead(body);
  if ('error' in lead) {
    return Response.json({ error: lead.error }, { status: 400 });
  }

  // Russian number or email domain: spam. Pretend success, deliver nothing.
  if (isBlockedPhone(lead.phone) || isBlockedEmail(lead.email)) {
    return Response.json({ ok: true });
  }

  // A lead is delivered through three independent channels (Supabase, Google
  // Sheets, Telegram). Each one is best-effort: the request only fails when
  // none of them received the lead, so one service being down (e.g. a paused
  // Supabase project) never shows the visitor an error.
  let savedToDb = false;
  let sentToSheets = false;
  let sentToTelegram = false;

  // 1. Save to Supabase
  const legacyRow = {
    name: lead.name,
    biz_type: lead.business,
    email: lead.email,
    phone: lead.phone,
    scope: lead.workFormat,
    source: lead.source,
  };
  const fullRow = {
    ...legacyRow,
    work_format: lead.workFormat,
    business_link: lead.businessLink,
    comment: lead.comment,
    intent: lead.intent,
    context: Object.keys(lead.context).length ? lead.context : null,
    request_id: lead.requestId,
    ...(lead.profile ? { profile: lead.profile } : {}),
  };

  try {
    let { error: dbError } = await supabase.from('leads').insert(fullRow);

    // Same request_id already stored: a double-click or a retry after a lost
    // response. The lead was delivered the first time — don't notify twice.
    if (dbError?.code === '23505') {
      return Response.json({ ok: true, duplicate: true });
    }

    // The trial-profile migration may not be applied yet — retry without the
    // profile column (the comment still carries services and schedule).
    if (dbError && lead.profile && /column|schema cache/i.test(dbError.message ?? '')) {
      const withoutProfile: Record<string, unknown> = { ...fullRow };
      delete withoutProfile.profile;
      ({ error: dbError } = await supabase.from('leads').insert(withoutProfile));
      if (dbError?.code === '23505') return Response.json({ ok: true, duplicate: true });
    }

    // The contact-model migration may not be applied yet — fall back to the
    // original columns rather than losing the lead.
    if (dbError && /column|schema cache/i.test(dbError.message ?? '')) {
      ({ error: dbError } = await supabase.from('leads').insert(legacyRow));
    }

    if (dbError) console.error('Supabase error:', dbError.message);
    else savedToDb = true;
  } catch (err) {
    console.error('Supabase error:', err);
  }

  // 2. Send to Google Sheet
  const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const sheetsSecret = process.env.GOOGLE_SHEETS_SECRET;

  if (sheetsUrl && sheetsSecret) {
    try {
      const res = await fetch(sheetsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secret: sheetsSecret,
          createdAt: new Date().toISOString(),
          name: lead.name,
          biz: lead.business ?? '',
          email: lead.email ?? '',
          phone: lead.phone ?? '',
          format: lead.workFormat ?? '',
          link: lead.businessLink ?? '',
          comment: lead.comment ?? '',
          intent: lead.intent ?? '',
          source: lead.source ?? '',
          cta: lead.context.cta ?? '',
          requestId: lead.requestId ?? '',
        }),
      });
      if (res.ok) sentToSheets = true;
      else console.error('Google Sheets webhook error:', res.status, await res.text());
    } catch (err) {
      console.error('Google Sheets webhook error:', err);
    }
  }

  // 3. Send Telegram notification
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (token && chatId) {
    const formatLabel: Record<string, string> = { solo: 'Працює самостійно', team: 'Студія з командою', other: 'Інший формат' };
    const intentLabel: Record<string, string> = { connect: 'Показати на моїх послугах', quote: 'Запит пропозиції', trial: 'Заявка на тестовий період' };
    const sourceLabel: Record<string, string> = {
      'saas-uk': 'Лендинг CRM · UA',
      'saas-en': 'Лендинг CRM · EN',
      'gift-bot': 'Telegram-бот гайду',
    };
    // Page ids from the route map ('P11') → readable page name.
    for (const [key, route] of Object.entries(ROUTES)) {
      sourceLabel[route.id] = common.routes[key as keyof typeof common.routes].label;
    }
    const pageLabel = [sourceLabel[lead.source ?? ''] ?? lead.source, lead.context.locale?.toUpperCase()]
      .filter(Boolean).join(' · ');
    const utm = UTM_KEYS.map((k) => lead.context[k]).filter(Boolean).join(' / ');

    // HTML parse mode with escaped values: with Markdown, a name or email
    // containing `_` or `*` made Telegram reject the whole message.
    const v = (s: unknown) => escapeHtml(String(s ?? '—'));
    const line = (label: string, value: string | null | undefined) => (value ? [`${label} ${v(value)}`] : []);
    const text = [
      `🆕 <b>${v(intentLabel[lead.intent ?? ''] ?? 'Нова заявка')}</b> · hirnix.studio`,
      '',
      `👤 <b>Ім'я:</b> ${v(lead.name)}`,
      `📞 <b>Телефон:</b> ${v(lead.phone ?? '—')}`,
      `📧 <b>Email:</b> ${v(lead.email ?? '—')}`,
      ...line('🧩 <b>Формат:</b>', lead.workFormat ? formatLabel[lead.workFormat] ?? lead.workFormat : null),
      ...line('💼 <b>Бізнес:</b>', lead.business),
      ...line(lead.profile ? '📸 <b>Instagram:</b>' : '🔗 <b>Посилання:</b>', lead.businessLink),
      ...(lead.profile ? ['', v(lead.comment)] : line('📝 <b>Коментар:</b>', lead.comment)),
      '',
      `🏷 <b>Сторінка:</b> ${v(pageLabel || '—')}`,
      ...line('🎯 <b>Кнопка:</b>', lead.context.cta),
      ...line('📣 <b>UTM:</b>', utm),
      `🕐 ${new Date().toLocaleString('uk-UA', { timeZone: 'Europe/Prague' })}`,
      ...(savedToDb ? [] : ['', '⚠️ <b>Не збережено в базу (Supabase недоступний)</b>']),
    ].join('\n');

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
      });
      if (res.ok) sentToTelegram = true;
      else console.error('Telegram notification error:', res.status, await res.text());
    } catch (err) {
      console.error('Telegram notification error:', err);
    }
  }

  if (!savedToDb && !sentToSheets && !sentToTelegram) {
    return Response.json({ error: 'Lead not delivered' }, { status: 500 });
  }

  // Trial form opened from the gift bot: count it in the bot's /stats.
  if (lead.intent === 'trial' && lead.source === 'gift-bot') {
    const botLead = await leadFromCookie();
    if (botLead?.telegram_chat_id) after(() => logBotEvent(botLead.telegram_chat_id!, 'trial'));
  }

  return Response.json({ ok: true });
}
