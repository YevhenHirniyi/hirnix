import { ownerTg } from '@/lib/gift/server';
import { isStatsPeriod, statsKeyboard, statsText, type StatsPeriod } from '@/lib/gift/stats';

/**
 * POST /api/gift/owner — webhook of the owner's notification bot
 * (GIFT_NOTIFY_BOT_TOKEN), registered by `npm run gift-bot owner`.
 * Answers only the chat GIFT_NOTIFY_CHAT_ID; everybody else gets silence.
 *
 *   /stats, /start   funnel of the gift bot for the last 7 days
 *   button s:<period> the same message for another period
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

interface OwnerUpdate {
  message?: { chat: { id: number }; text?: string };
  callback_query?: { id: string; data?: string; message?: { chat: { id: number }; message_id: number } };
}

const FAILED = 'Не вдалося порахувати статистику. Спробуйте ще раз за хвилину.';

async function render(period: StatsPeriod) {
  try {
    return await statsText(period);
  } catch (err) {
    console.error(err);
    return FAILED;
  }
}

export async function POST(request: Request) {
  const secret = process.env.GIFT_BOT_WEBHOOK_SECRET;
  if (!secret || request.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const update = (await request.json().catch(() => ({}))) as OwnerUpdate;
  const { message, callback_query: q } = update;
  const chatId = message?.chat.id ?? q?.message?.chat.id;
  // Always 200: Telegram would repeat a failed update.
  if (!chatId || String(chatId) !== process.env.GIFT_NOTIFY_CHAT_ID) return Response.json({ ok: true });

  if (q?.message) {
    const period = q.data?.replace(/^s:/, '') ?? '';
    await ownerTg('answerCallbackQuery', { callback_query_id: q.id });
    if (isStatsPeriod(period)) {
      await ownerTg('editMessageText', {
        chat_id: chatId, message_id: q.message.message_id, text: await render(period), parse_mode: 'HTML',
        link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: statsKeyboard(period) },
      });
    }
  } else if (message?.text) {
    const isStats = /^\/(stats|start)(@\w+)?(\s|$)/i.test(message.text.trim());
    await ownerTg('sendMessage', {
      chat_id: chatId, text: isStats ? await render('7d') : 'Статистика бота: /stats', parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      ...(isStats ? { reply_markup: { inline_keyboard: statsKeyboard('7d') } } : {}),
    });
  }
  return Response.json({ ok: true });
}
