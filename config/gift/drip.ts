/**
 * Nurture sequence sent by the gift bot after a lead connects Telegram.
 * Message N goes out on day N after connecting, at most one a day (daily
 * cron, see app/api/gift/cron). Each message starts with something useful —
 * a template, a rule or a step from the guide — and only at the end gently
 * mentions Hirnix.
 *
 * TODO: the texts for the 7 days are written separately. Until this list is
 * filled the bot sends nothing after the welcome and the question.
 * Telegram HTML is allowed: <b>, <i>, <a href="…">.
 *
 * Example:
 *   { text: '<b>День 1. Аудит за 10 хвилин</b>\n\n…', button: { label: 'Спробувати Hirnix', url: 'https://hirnix.studio/demo?utm_source=telegram&utm_medium=bot&utm_campaign=gift&utm_content=day1' } },
 */

export interface DripMessage {
  text: string;
  button?: { label: string; url: string };
}

export const GIFT_DRIP: DripMessage[] = [];
