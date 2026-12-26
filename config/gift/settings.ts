/**
 * Christmas guide campaign (/gift) — settings shared by the page, the API,
 * the Telegram bot and the home-page banner. Copy lives in ./uk.ts
 * (add cs.ts / pl.ts with the same shape for other languages).
 */

export const GIFT_PATH = '/gift';
export const GIFT_THANKS_PATH = '/gift/thanks';
/** Link for ads: redirects to the bot and keeps utm_* / fbclid (app/tg/route.ts). */
export const GIFT_BOT_LINK_PATH = '/tg';

/** The guide PDF in public/ (GIFT_GUIDE_URL overrides it). The bot sends it as a file. */
export const GIFT_GUIDE_FILE = '/guides/hirnix-christmas-gift.pdf';

/** Last day the home-page banner is shown (inclusive, Prague time). TODO: confirm the end date. */
export const GIFT_PROMO_ENDS = '2027-01-31';

/** Studio's working Telegram ("Зв'язатися" in the bot). */
export const GIFT_STUDIO_TELEGRAM = 'https://t.me/hirnix_studio';

/**
 * Bot surveys (lib/gift/survey.ts): CSAT and NPS go out together, as two
 * messages, this long after the guide was sent. Nothing goes out in quiet
 * hours (Prague time); it waits for the morning.
 */
export const GIFT_SURVEY = {
  /** Master switch. While false nothing is sent, except to testLeadIds. */
  enabled: true,
  /** While off, only these leads (gift_leads.id) get the questions: owner's tests. */
  testLeadIds: [] as readonly string[],
  afterH: 2,
  /** Only leads who connected Telegram within this many days get the questions. */
  windowDays: 7,
  quietFromHour: 21,
  quietToHour: 9,
  /** Low scores get "what to improve?"; the next text within this window is the answer. */
  csatLowMax: 3,
  npsLowMax: 6,
  npsPromoterMin: 9,
  feedbackWindowH: 24,
} as const;

/** The Telegram start token works once and expires after this many days. */
export const GIFT_TOKEN_DAYS = 7;

/** The home-page banner stays hidden this long after it was closed. */
export const GIFT_BANNER_SNOOZE_DAYS = 7;
export const GIFT_BANNER_DELAY_MS = 4000;

/** Value of the hidden landing_variant field (for A/B tests of the page). */
export const GIFT_LANDING_VARIANT = 'v1';

/** localStorage keys (browser). */
export const GIFT_STORAGE = {
  /** Set after a successful form submit: no banner for people who already have the guide. */
  done: 'hx-gift-done',
  /** Timestamp (ms) until which the banner stays closed. */
  bannerSnoozed: 'hx-gift-banner-until',
} as const;

export const COUNTRIES = ['cz', 'pl'] as const;
export const OCCUPATIONS = ['nails', 'brows', 'hair', 'cosmetology', 'permanent', 'massage', 'other'] as const;
export const WORK_SETUPS = ['solo', 'studio', 'owner'] as const;
export const CLIENT_COUNTS = ['lt15', '15to50', 'gt50'] as const;
export const TRACKING_METHODS = ['notes', 'messengers', 'sheet', 'app', 'none'] as const;

export type GiftCountry = typeof COUNTRIES[number];
export type GiftOccupation = typeof OCCUPATIONS[number];
export type GiftWorkSetup = typeof WORK_SETUPS[number];
export type GiftClientCount = typeof CLIENT_COUNTS[number];
export type GiftTrackingMethod = typeof TRACKING_METHODS[number];

/** Banner is live until the end of GIFT_PROMO_ENDS in Prague (UTC+1 in winter). */
export function giftPromoActive(now = Date.now()): boolean {
  return now < Date.parse(`${GIFT_PROMO_ENDS}T23:59:59+01:00`);
}
