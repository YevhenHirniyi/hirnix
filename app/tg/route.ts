import { botUrl, giftDb, newClickToken } from '@/lib/gift/server';

/**
 * GET /tg — the link for ads: an instant redirect to the gift bot, no page.
 * utm_* and fbclid are saved under a short token that goes to the bot as the
 * start parameter, so the lead keeps its source (lib/gift/register.ts).
 * Whatever fails here, the visitor still gets to the bot.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 10;

const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;
/** Link previews and ad review: redirect, but do not count as a click. */
const BOT_UA = /bot|crawler|spider|facebookexternalhit|facebookcatalog|meta-external|preview/i;

function redirectTo(url: string) {
  return new Response(null, {
    status: 302,
    headers: { Location: url, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}

export async function GET(request: Request) {
  const plain = botUrl();
  if (!plain) return redirectTo(new URL('/gift', request.url).toString());

  const userAgent = request.headers.get('user-agent')?.slice(0, 400) ?? null;
  if (userAgent && BOT_UA.test(userAgent)) return redirectTo(plain);

  const params = new URL(request.url).searchParams;
  const attribution: Record<string, string> = {};
  for (const key of PARAMS) {
    const v = params.get(key)?.trim().slice(0, key === 'fbclid' ? 500 : 200);
    if (v) attribution[key] = v;
  }

  const token = newClickToken();
  try {
    const { error } = await giftDb().from('gift_clicks').insert({
      token,
      attribution,
      // Same format as the _fbc cookie the Pixel would set.
      fbc: attribution.fbclid ? `fb.1.${Date.now()}.${attribution.fbclid}` : null,
      user_agent: userAgent,
    }).abortSignal(AbortSignal.timeout(3000));
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error('Gift click error:', err);
    return redirectTo(`${plain}?start=ad`);
  }
  return redirectTo(botUrl(token)!);
}

/** Link checkers: no database row. */
export function HEAD() {
  return redirectTo(botUrl() ?? '/gift');
}
