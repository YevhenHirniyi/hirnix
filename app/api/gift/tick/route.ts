import { ensureBotSetup, runSurveyTick } from '@/lib/gift/survey';

/**
 * GET /api/gift/tick — sends the bot survey questions that are due (CSAT ~2 h
 * after the guide, NPS ~2 h later; lib/gift/survey.ts). Called every 15
 * minutes by .github/workflows/gift-tick.yml.
 *
 * No secret on purpose: a call only sends questions whose time has come, each
 * once, so extra calls change nothing.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET() {
  try {
    await ensureBotSetup();
    const result = await runSurveyTick();
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error('Gift tick error:', err);
    return Response.json({ ok: false }, { status: 500 });
  }
}
