import { giftUk } from '@/config/gift/uk';
import { GIFT_DRIP } from '@/config/gift/drip';
import { giftDb, sendBotMessage, sendReminderEmail, syncSheet, type GiftLead } from '@/lib/gift/server';

/**
 * GET /api/gift/cron — daily (vercel.json, 09:00 UTC).
 *  1. One reminder email to leads who have not opened the bot 24 h after the
 *     form (while their token is still valid). Never a second one.
 *  2. The next nurture message (config/gift/drip.ts) to connected leads —
 *     at most one a day; /stop, unsubscribe or a blocked bot end it.
 *  3. Cleanup: ad clicks and bot registrations left unfinished for 30 days.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const BATCH = 200;
/** A drip message is due when the previous one is at least this old (cron runs daily). */
const DRIP_GAP_H = 20;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = giftDb();
  const now = Date.now();
  const result = { reminders: 0, drip: 0, stopped: 0 };

  // 1. Reminder email
  const { data: waiting, error: waitError } = await db.from('gift_leads')
    .select('*')
    .eq('status', 'new')
    .is('telegram_chat_id', null)
    .not('email', 'is', null)
    .is('token_used_at', null)
    .is('reminder_sent_at', null)
    .lte('created_at', new Date(now - 24 * 3_600_000).toISOString())
    .gt('token_expires_at', new Date(now).toISOString())
    .limit(BATCH)
    .returns<GiftLead[]>();
  if (waitError) console.error('Gift cron reminders error:', waitError.message);
  for (const lead of waiting ?? []) {
    // Mark first: a crash after sending must never cause a second reminder.
    const { data: claimed } = await db.from('gift_leads')
      .update({ reminder_sent_at: new Date().toISOString() })
      .eq('id', lead.id).is('reminder_sent_at', null).select('id');
    if (!claimed?.length) continue;
    if (await sendReminderEmail({ ...lead, email: lead.email! }, giftUk.email)) {
      result.reminders++;
      await syncSheet(lead.id, { 'Розсилка': 'Нагадування на email надіслано' });
    }
  }

  // 2. Nurture sequence in the bot
  if (GIFT_DRIP.length) {
    const { data: connected, error: dripError } = await db.from('gift_leads')
      .select('*')
      .eq('status', 'telegram_connected')
      .not('telegram_chat_id', 'is', null)
      .is('drip_stopped_at', null)
      .lt('drip_step', GIFT_DRIP.length)
      .limit(BATCH)
      .returns<GiftLead[]>();
    if (dripError) console.error('Gift cron drip error:', dripError.message);
    for (const lead of connected ?? []) {
      const last = lead.drip_last_sent_at ?? lead.telegram_connected_at;
      if (last && now - Date.parse(last) < DRIP_GAP_H * 3_600_000) continue;
      const msg = GIFT_DRIP[lead.drip_step];
      const sent = await sendBotMessage(
        lead.telegram_chat_id!,
        msg.text,
        msg.button ? [[{ text: msg.button.label, url: msg.button.url }]] : undefined,
      );
      const stamp = new Date().toISOString();
      if (sent.ok) {
        await db.from('gift_leads').update({ drip_step: lead.drip_step + 1, drip_last_sent_at: stamp }).eq('id', lead.id);
        await syncSheet(lead.id, { 'Розсилка': `День ${lead.drip_step + 1} з ${GIFT_DRIP.length}` });
        result.drip++;
      } else if (sent.error_code === 403) {
        // The person blocked the bot.
        await db.from('gift_leads').update({ drip_stopped_at: stamp }).eq('id', lead.id);
        await syncSheet(lead.id, { 'Розсилка': 'Бот заблоковано' });
        result.stopped++;
      }
    }
  }

  // 3. Cleanup
  const old = new Date(now - 30 * 24 * 3_600_000).toISOString();
  for (const { error } of await Promise.all([
    db.from('gift_clicks').delete().lt('created_at', old),
    db.from('gift_bot_sessions').delete().lt('updated_at', old).neq('step', 'blocked'),
  ])) if (error) console.error('Gift cron cleanup error:', error.message);

  return Response.json({ ok: true, ...result });
}
