#!/usr/bin/env node
/**
 * Gift bot helper (Christmas guide campaign). Reads .env.local:
 *
 *   npm run gift-bot setup              name check, commands, descriptions shown before "Start"
 *   npm run gift-bot poll [local-url]   local testing: removes the webhook and forwards updates
 *                                       to the local webhook (default http://localhost:3000/api/gift/telegram)
 *   npm run gift-bot webhook [site-url] production: registers the webhook (default https://www.hirnix.studio)
 *   npm run gift-bot info               current webhook state
 *   npm run gift-bot notify             tracking bot (GIFT_NOTIFY_BOT_TOKEN): finds your chat id
 *                                       (send /start to that bot first) and sends a test message
 *
 *   npm run gift-bot owner [site-url]   tracking bot: registers the webhook and the /stats command
 *
 * poll and webhook exclude each other: Telegram delivers updates either by
 * webhook or by getUpdates. After local testing, run `webhook` again.
 */

const [cmd, arg] = process.argv.slice(2);
const tokenVar = ['notify', 'owner'].includes(cmd) ? 'GIFT_NOTIFY_BOT_TOKEN' : 'GIFT_BOT_TOKEN';
const token = process.env[tokenVar];
const secret = process.env.GIFT_BOT_WEBHOOK_SECRET;
if (!token) {
  console.error(`${tokenVar} is missing in .env.local`);
  process.exit(1);
}

async function api(method, payload = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json();
  if (!body.ok) throw new Error(`${method}: ${body.description}`);
  return body.result;
}

const ALLOWED = ['message', 'callback_query'];

async function setup() {
  const me = await api('getMe');
  console.log(`Bot: @${me.username} (${me.first_name})`);
  await api('setMyCommands', {
    commands: [
      // Same list as giftUk.bot.commands (the server also sets it on /api/gift/tick).
      { command: 'start', description: 'Головне меню' },
      { command: 'guide', description: 'Отримати гайд ще раз' },
      { command: 'about', description: 'Про Hirnix' },
      { command: 'try', description: 'Спробувати безкоштовно' },
      { command: 'contact', description: 'Зв’язатися з нами' },
      { command: 'stop', description: 'Вимкнути повідомлення' },
    ],
  });
  await api('setMyDescription', {
    description:
      // At most 512 characters.
      '🎄 Безкоштовний «Різдвяний набір майстра» — покроковий план, як зробити, щоб клієнти поверталися у 2027.\n\n' +
      'Для б’юті-майстрів і студій у Чехії та Польщі. Усередині: аудит, правило нагадувань, 5 готових повідомлень UA/CZ/PL і план на рік.\n\n' +
      'Натисніть «Почати», дайте 4 короткі відповіді — і гайд одразу прийде сюди.\n\n' +
      'Бот від команди Hirnix — CRM для майстрів і б’юті-студій: записи, клієнти, розклад і звіти в одній системі. Перші 2 тижні безкоштовно.\n\n' +
      '🌐 hirnix.studio',
  });
  await api('setMyShortDescription', {
    // At most 120 characters.
    short_description: 'Безкоштовний гайд для б’юті-майстрів від Hirnix — CRM для записів і клієнтів. 2 тижні безкоштовно: hirnix.studio',
  });
  console.log('Commands and descriptions set.');
  if (process.env.GIFT_BOT_USERNAME?.replace(/^@/, '') !== me.username) {
    console.warn(`! Set GIFT_BOT_USERNAME=${me.username} in .env.local and Vercel.`);
  }
}

async function webhook(site = 'https://www.hirnix.studio') {
  if (!secret) throw new Error('GIFT_BOT_WEBHOOK_SECRET is missing');
  const url = `${site.replace(/\/$/, '')}/api/gift/telegram`;
  await api('setWebhook', { url, secret_token: secret, allowed_updates: ALLOWED, drop_pending_updates: false });
  console.log(`Webhook set: ${url}`);
}

async function info() {
  const i = await api('getWebhookInfo');
  console.log(i.url ? `Webhook: ${i.url}` : 'No webhook (polling mode or not set)');
  if (i.pending_update_count) console.log(`Pending updates: ${i.pending_update_count}`);
  if (i.last_error_message) console.log(`Last error: ${i.last_error_message} (${new Date(i.last_error_date * 1000).toISOString()})`);
}

async function poll(local = 'http://localhost:3000/api/gift/telegram') {
  if (!secret) throw new Error('GIFT_BOT_WEBHOOK_SECRET is missing');
  await api('deleteWebhook');
  const me = await api('getMe');
  console.log(`Polling @${me.username} → ${local}  (Ctrl+C to stop; run "webhook" afterwards for production)`);
  let offset = 0;
  for (;;) {
    let updates = [];
    try {
      updates = await api('getUpdates', { offset, timeout: 30, allowed_updates: ALLOWED });
    } catch (err) {
      console.error(err.message);
      await new Promise((r) => setTimeout(r, 3000));
      continue;
    }
    for (const u of updates) {
      offset = u.update_id + 1;
      const what = u.message?.text ?? (u.callback_query ? `[button] ${u.callback_query.data}` : '[other]');
      try {
        const res = await fetch(local, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': secret },
          body: JSON.stringify(u),
        });
        console.log(`${new Date().toLocaleTimeString()}  ${what}  → ${res.status}`);
      } catch (err) {
        console.error(`${what}  → local server unreachable: ${err.message}`);
      }
    }
  }
}

async function notify() {
  const me = await api('getMe');
  let chatId = process.env.GIFT_NOTIFY_CHAT_ID;
  if (!chatId) {
    const updates = await api('getUpdates', { allowed_updates: ['message'] });
    const chats = [...new Map(updates.filter((u) => u.message?.chat.type === 'private')
      .map((u) => [u.message.chat.id, u.message.chat])).values()];
    if (!chats.length) {
      console.log(`Send /start to @${me.username} in Telegram, then run this again.`);
      return;
    }
    for (const c of chats) console.log(`Chat: ${c.id}  ${[c.first_name, c.last_name].filter(Boolean).join(' ')}${c.username ? ` @${c.username}` : ''}`);
    chatId = String(chats[chats.length - 1].id);
    console.log(`Set GIFT_NOTIFY_CHAT_ID=${chatId} in .env.local and Vercel.`);
  }
  await api('sendMessage', {
    chat_id: chatId,
    text: '✅ Бот відстеження «Різдвяного гайду» підключено. Сюди приходитимуть нові ліди, підключення Telegram, відповіді, /stop і відписки.',
  });
  console.log(`Test message sent via @${me.username}.`);
}

async function owner(site = 'https://www.hirnix.studio') {
  if (!secret) throw new Error('GIFT_BOT_WEBHOOK_SECRET is missing');
  const url = `${site.replace(/\/$/, '')}/api/gift/owner`;
  await api('setMyCommands', { commands: [{ command: 'stats', description: 'Статистика бота гайду' }] });
  await api('setWebhook', { url, secret_token: secret, allowed_updates: ALLOWED });
  console.log(`Webhook set: ${url}`);
}

const commands = { setup, webhook, info, poll, notify, owner };
if (!commands[cmd]) {
  console.log('Usage: npm run gift-bot <setup|poll|webhook|info|notify|owner> [url]');
  process.exit(1);
}
commands[cmd](arg).catch((err) => {
  console.error(err.message);
  process.exit(1);
});
