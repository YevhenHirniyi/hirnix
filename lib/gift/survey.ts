/**
 * Bot surveys of the Christmas guide campaign: CSAT ("how useful was the
 * guide", 1–5) about 2 h after the guide was sent in Telegram, then NPS ("how
 * likely to recommend it", 0–10) about 2 h after that.
 *
 * gift_leads has no columns for this, so the state lives in the jsonb
 * `attribution.survey` (the form keeps it on a repeated submit). Every write
 * is conditional on `updated_at` (optimistic lock): when two runs race, one
 * wins and the other re-reads, so a question never goes out twice.
 *
 * Who runs it: GET /api/gift/tick every 15 minutes (GitHub Actions,
 * .github/workflows/gift-tick.yml) and, as a backup, every bot webhook call.
 */

import { GIFT_SURVEY } from '@/config/gift/settings';
import { giftUk } from '@/config/gift/uk';
import {
  escapeHtml, giftDb, notifyOwner, sendBotMessage, syncSheet, tg, type GiftLead, type InlineKeyboard,
} from '@/lib/gift/server';

export type SurveyKind = 'csat' | 'nps';

export interface GiftSurvey {
  csat_sent_at?: string | null;
  csat?: number | null;
  csat_at?: string | null;
  nps_sent_at?: string | null;
  nps?: number | null;
  nps_at?: string | null;
  /** A low score asked "what to improve?": the next text from the lead is the answer. */
  awaiting?: SurveyKind | null;
  awaiting_at?: string | null;
  feedback_csat?: string | null;
  feedback_nps?: string | null;
}

const H = 3_600_000;
const t = giftUk.bot;

export function readSurvey(lead: Pick<GiftLead, 'attribution'>): GiftSurvey {
  const s = lead.attribution?.survey;
  return s && typeof s === 'object' ? (s as GiftSurvey) : {};
}

/**
 * Applies `change` to the lead's survey and saves it, only if the row did not
 * change in between; otherwise re-reads and tries again. `change` returns
 * null when nothing should be written (e.g. already sent or answered).
 * Returns the saved lead and the survey before the change, or null.
 */
export async function updateSurvey(
  id: string,
  change: (s: GiftSurvey, lead: GiftLead) => Partial<GiftSurvey> | null,
  extra: Partial<GiftLead> = {},
): Promise<{ lead: GiftLead; before: GiftSurvey } | null> {
  const db = giftDb();
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: lead } = await db.from('gift_leads').select('*').eq('id', id).maybeSingle<GiftLead>();
    if (!lead) return null;
    const before = readSurvey(lead);
    const patch = change(before, lead);
    if (!patch) return null;
    const { data: saved, error } = await db.from('gift_leads')
      .update({
        attribution: { ...(lead.attribution ?? {}), survey: { ...before, ...patch } },
        updated_at: new Date().toISOString(),
        ...extra,
      })
      .eq('id', id).eq('updated_at', lead.updated_at)
      .select('*').maybeSingle<GiftLead>();
    if (error) {
      console.error('Gift survey write error:', error.message);
      return null;
    }
    if (saved) return { lead: saved, before };
  }
  return null;
}

/** Hour of day in Prague (0–23). */
export function pragueHour(now: number): number {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Prague', hour: 'numeric', hourCycle: 'h23' }).format(now));
}

export function isQuietHours(now: number): boolean {
  const h = pragueHour(now);
  return h >= GIFT_SURVEY.quietFromHour || h < GIFT_SURVEY.quietToHour;
}

/** Which question is due for this lead now, if any. Pure: no I/O. */
export function dueSurvey(
  lead: Pick<GiftLead, 'telegram_connected_at' | 'attribution'>,
  now: number,
): SurveyKind | null {
  if (!lead.telegram_connected_at || isQuietHours(now)) return null;
  const s = readSurvey(lead);
  if (!s.csat_sent_at) {
    return now - Date.parse(lead.telegram_connected_at) >= GIFT_SURVEY.csatAfterH * H ? 'csat' : null;
  }
  if (!s.nps_sent_at) {
    return now - Date.parse(s.csat_sent_at) >= GIFT_SURVEY.npsAfterH * H ? 'nps' : null;
  }
  return null;
}

export const surveyKeyboard = (kind: SurveyKind): InlineKeyboard => kind === 'csat'
  ? [t.csat.buttons.map((text, i) => ({ text, callback_data: `c:${i + 1}` }))]
  : [
      [0, 1, 2, 3, 4, 5].map((n) => ({ text: String(n), callback_data: `n:${n}` })),
      [6, 7, 8, 9, 10].map((n) => ({ text: String(n), callback_data: `n:${n}` })),
    ];

const surveyText = (kind: SurveyKind, lead: GiftLead) =>
  kind === 'csat' ? t.csat.question(escapeHtml(lead.first_name)) : t.nps.question;

/** The "Відгук" column: both free-text answers, if any. */
export function feedbackCell(s: GiftSurvey): string {
  return [s.feedback_csat && `CSAT: ${s.feedback_csat}`, s.feedback_nps && `NPS: ${s.feedback_nps}`]
    .filter(Boolean).join('\n');
}

/** Sends every question that is due. Safe to call any number of times. */
export async function runSurveyTick(now = Date.now()) {
  const result = { csat: 0, nps: 0, blocked: 0, failed: 0 };
  if (isQuietHours(now)) return result;

  const db = giftDb();
  const { data: leads, error } = await db.from('gift_leads')
    .select('*')
    .eq('status', 'telegram_connected')
    .not('telegram_chat_id', 'is', null)
    .is('drip_stopped_at', null)
    .gte('telegram_connected_at', new Date(now - GIFT_SURVEY.windowDays * 24 * H).toISOString())
    .limit(500)
    .returns<GiftLead[]>();
  if (error) {
    console.error('Gift survey tick error:', error.message);
    return result;
  }

  for (const lead of leads ?? []) {
    const kind = dueSurvey(lead, now);
    if (!kind) continue;
    const sentKey = kind === 'csat' ? 'csat_sent_at' : 'nps_sent_at';
    // Claim first: only the run that marks the question as sent sends it.
    const claimed = await updateSurvey(lead.id, (_s, fresh) =>
      dueSurvey(fresh, now) === kind ? { [sentKey]: new Date(now).toISOString() } : null);
    if (!claimed) continue;

    const sent = await sendBotMessage(claimed.lead.telegram_chat_id!, surveyText(kind, claimed.lead), surveyKeyboard(kind));
    if (sent.ok) {
      result[kind]++;
    } else if (sent.error_code === 403) {
      // The person blocked the bot: no more messages.
      await db.from('gift_leads').update({ drip_stopped_at: new Date().toISOString() }).eq('id', lead.id);
      await syncSheet(lead.id, { 'Розсилка': 'Бот заблоковано' });
      result.blocked++;
    } else {
      // Temporary failure: un-claim, the next run tries again.
      await updateSurvey(lead.id, () => ({ [sentKey]: null }));
      result.failed++;
    }
  }
  return result;
}

// ---------- Bot setup ----------

let setupDone = false;

/** Command menu of the bot (the "Menu" button in Telegram). Once per server instance. */
export async function ensureBotSetup() {
  if (setupDone) return;
  const res = await tg('setMyCommands', { commands: t.commands });
  if (res.ok) setupDone = true;
}

// ---------- Owner side ----------

export function notifyScore(lead: GiftLead, kind: SurveyKind, score: number) {
  const label = kind === 'csat' ? `⭐ CSAT ${score}/5` : `📣 NPS ${score}/10`;
  return notifyOwner(`${label} · ${escapeHtml(lead.first_name)} · ${escapeHtml(lead.email)}`);
}
