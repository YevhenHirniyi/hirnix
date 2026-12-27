import { after } from 'next/server';
import { logBotEvent } from '@/lib/gift/stats';
import { leadByTryToken, TRY_COOKIE, TRY_COOKIE_MAX_AGE, TRY_PATH } from '@/lib/gift/trial';

/** GET /api/gift/try?t=… — the bot's "try for free" button (lib/gift/trial.ts). */
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('t');
  const lead = await leadByTryToken(token).catch(() => null);
  if (lead?.telegram_chat_id) after(() => logBotEvent(lead.telegram_chat_id!, 'try'));
  return new Response(null, {
    status: 302,
    headers: {
      Location: TRY_PATH,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      // Telegram Web shows the page in a frame of another site: SameSite=None, own partition.
      // An unknown visitor also clears the cookie of a previous one.
      'Set-Cookie': `${TRY_COOKIE}=${lead ? token : ''}; Path=/; Max-Age=${lead ? TRY_COOKIE_MAX_AGE : 0}; HttpOnly; Secure; SameSite=None; Partitioned`,
    },
  });
}
