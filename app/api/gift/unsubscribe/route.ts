import { giftUk } from '@/config/gift/uk';
import { giftDb, notifyOwner, SHEET_STATUS, syncSheet, verifyUnsubscribe } from '@/lib/gift/server';

/**
 * /api/gift/unsubscribe?id=…&sig=… — the link in every gift email.
 * GET: a person clicked it. POST: one-click unsubscribe from the mail client
 * (List-Unsubscribe-Post). Both stop emails and bot messages.
 */
export const dynamic = 'force-dynamic';

async function unsubscribe(request: Request): Promise<boolean> {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') ?? '';
  const sig = url.searchParams.get('sig') ?? '';
  if (!id || !sig || !verifyUnsubscribe(id, sig)) return false;
  const now = new Date().toISOString();
  const { error } = await giftDb().from('gift_leads')
    .update({ status: 'unsubscribed', unsubscribed_at: now, drip_stopped_at: now, updated_at: now })
    .eq('id', id);
  if (error) {
    console.error('Gift unsubscribe error:', error.message);
    return false;
  }
  await Promise.allSettled([
    syncSheet(id, { 'Статус': SHEET_STATUS.unsubscribed, 'Розсилка': 'Відписка' }),
    notifyOwner('🚫 Гайд · хтось відписався від листів (див. таблицю)'),
  ]);
  return true;
}

function page(text: string, status: number) {
  const html = `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Hirnix</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#FAFAF7;font:17px/1.6 system-ui,sans-serif;color:#1F2420">
<main style="max-width:420px;padding:32px 24px"><p style="font-weight:800;font-size:22px;letter-spacing:-0.04em;margin:0 0 16px">hirnix<span style="color:#2F8F6B">.</span></p>
<p style="margin:0 0 24px">${text}</p><a href="https://www.hirnix.studio" style="color:#17694C">hirnix.studio</a></main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

export async function GET(request: Request) {
  const ok = await unsubscribe(request).catch(() => false);
  return ok ? page(giftUk.unsubscribe.done, 200) : page(giftUk.unsubscribe.invalid, 400);
}

export async function POST(request: Request) {
  const ok = await unsubscribe(request).catch(() => false);
  return new Response(null, { status: ok ? 200 : 400 });
}
