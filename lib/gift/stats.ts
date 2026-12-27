/**
 * Bot statistics: records what people do in the gift bot (gift_bot_events) and
 * builds the /stats message of the owner's bot (app/api/gift/owner).
 * The counting is in SQL: gift_stats() in 20261228_gift_bot_stats.sql.
 */

import { escapeHtml, giftDb, type InlineKeyboard } from '@/lib/gift/server';

export type BotEvent =
  | 'start' | 'occupation' | 'work_setup' | 'country' | 'registered'
  | 'guide' | 'about' | 'contact' | 'stop' | 'resume'
  /** Opened the trial form / sent it. */
  | 'try' | 'trial';

/** Never throws: statistics must not break the bot. */
export async function logBotEvent(chatId: number, event: BotEvent, ad: string | null = null) {
  try {
    const { error } = await giftDb().from('gift_bot_events').insert({ chat_id: chatId, event, ad });
    if (error) console.error('Gift event error:', error.message);
  } catch (err) {
    console.error('Gift event error:', err);
  }
}

export const STATS_PERIODS = { today: 'Сьогодні', '7d': '7 днів', all: 'Увесь час' } as const;
export type StatsPeriod = keyof typeof STATS_PERIODS;
export const isStatsPeriod = (s: string): s is StatsPeriod => Object.hasOwn(STATS_PERIODS, s);

interface Stats {
  clicks: number;
  suspect: number;
  events: Partial<Record<BotEvent, { n: number; people: number }>>;
  site_leads: number;
  ads: { ad: string | null; clicks: number; started: number; registered: number }[];
  wanted: { first_name: string; telegram_username: string | null; phone: string | null }[];
}

export const statsKeyboard = (current: StatsPeriod): InlineKeyboard => [
  (Object.keys(STATS_PERIODS) as StatsPeriod[]).map((p) => ({
    text: p === current ? `• ${STATS_PERIODS[p]} •` : STATS_PERIODS[p],
    callback_data: `s:${p}`,
  })),
];

const cut = (s: string, max = 60) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

export async function statsText(period: StatsPeriod): Promise<string> {
  const { data, error } = await giftDb().rpc('gift_stats', { p_period: period });
  if (error || !data) throw new Error(`Gift stats: ${error?.message ?? 'empty'}`);
  const s = data as Stats;
  const n = (e: BotEvent) => s.events[e]?.n ?? 0;
  const started = n('start');
  const share = (value: number, of: number) => (of ? ` · ${Math.round((value / of) * 100)}%` : '');
  const taps = (e: BotEvent) => {
    const x = s.events[e];
    return x ? `${x.n}${x.people && x.people !== x.n ? ` (людей: ${x.people})` : ''}` : '0';
  };
  const time = new Date().toLocaleTimeString('uk-UA', { timeZone: 'Europe/Prague', timeStyle: 'short' });

  const lines = [
    `📊 <b>Бот гайду · ${STATS_PERIODS[period]}</b> (станом на ${time})`,
    '',
    `👆 Перейшли за посиланням: <b>${s.clicks}</b>`,
    `▶️ Натиснули Start: <b>${started}</b>`,
    `1️⃣ Сфера: ${n('occupation')}${share(n('occupation'), started)}`,
    `2️⃣ Формат роботи: ${n('work_setup')}${share(n('work_setup'), started)}`,
    `3️⃣ Країна: ${n('country')}${share(n('country'), started)}`,
    `🎁 Телефон і гайд: <b>${n('registered')}</b>${share(n('registered'), started)}`,
    '<i>Відсотки — від тих, хто натиснув Start</i>',
  ];
  if (s.ads.length) {
    lines.push('', '<b>Оголошення</b> (перейшли → Start → гайд)');
    for (const a of s.ads) lines.push(`• ${escapeHtml(cut(a.ad ?? 'без мітки'))}: ${a.clicks} → ${a.started} → <b>${a.registered}</b>`);
  }
  lines.push('', '<b>Після гайда</b>', `📘 «Мій гайд»: ${taps('guide')}`, `✨ «Про Hirnix»: ${taps('about')}`, `🚀 Відкрили форму тестового періоду: ${taps('try')}`,
    `✅ Надіслали заявку на тест: <b>${taps('trial')}</b>`, `💬 «Зв’язатися»: ${taps('contact')}`, `🔕 Вимкнули повідомлення: ${taps('stop')}`);
  if (s.wanted.length) {
    lines.push('', '<b>Хотіли зв’язатися</b>');
    for (const w of s.wanted) {
      const how = [w.telegram_username && `@${w.telegram_username}`, w.phone].filter(Boolean).join(' · ');
      lines.push(`• ${escapeHtml(cut(w.first_name))}${how ? ` · ${escapeHtml(how)}` : ''}`);
    }
  }
  lines.push('', `🌐 Заявки через форму на сайті: ${s.site_leads}`);
  if (s.suspect) lines.push(`🤖 Не враховано автоматичних переходів: ${s.suspect}`);
  return lines.join('\n');
}
