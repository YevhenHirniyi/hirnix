/**
 * Hirnix price list (owner, 2026-11-30). Totals are the owner's figures, not
 * computed: half-year = 6 months −10 %, year = 12 months −25 %.
 *
 * Currency follows the visitor's country (Vercel IP geolocation → cookie
 * `hx-cc`, set in middleware.ts): Czechia → CZK, Poland → PLN, everyone
 * else → EUR. There is no manual switch (owner decision).
 */

import type { Locale } from './i18n';

export type Currency = 'CZK' | 'PLN' | 'EUR';
export type PlanId = 'master' | 'studio';
export type PeriodId = 'month' | 'half' | 'year';

export const PERIODS: Record<PeriodId, { months: number; discount: number }> = {
  month: { months: 1, discount: 0 },
  half: { months: 6, discount: 10 },
  year: { months: 12, discount: 25 },
};

export const PERIOD_IDS: PeriodId[] = ['month', 'half', 'year'];
export const PLAN_IDS: PlanId[] = ['master', 'studio'];

/** Amount charged for the whole period. */
export const PRICES: Record<PlanId, Record<Currency, Record<PeriodId, number>>> = {
  master: {
    CZK: { month: 449, half: 2425, year: 4041 },
    PLN: { month: 79, half: 426.6, year: 711 },
    EUR: { month: 20, half: 108, year: 180 },
  },
  studio: {
    CZK: { month: 699, half: 3775, year: 6291 },
    PLN: { month: 129, half: 696.6, year: 1161 },
    EUR: { month: 32, half: 172.8, year: 288 },
  },
};

/** Cookie with the visitor's ISO country code, written by middleware.ts. */
export const COUNTRY_COOKIE = 'hx-cc';

export function currencyForCountry(country: string): Currency {
  if (country === 'CZ') return 'CZK';
  if (country === 'PL') return 'PLN';
  return 'EUR';
}

/** Used for the static HTML and when the country is unknown. */
export function defaultCurrency(locale: Locale): Currency {
  if (locale === 'cs') return 'CZK';
  if (locale === 'pl') return 'PLN';
  return 'EUR';
}

const FORMAT_LOCALE: Record<Currency, string> = { CZK: 'cs-CZ', PLN: 'pl-PL', EUR: 'de-DE' };

/** "449 Kč", "426,60 zł", "172,80 €" — written the way each currency is used locally. */
export function formatPrice(amount: number, currency: Currency, wholeOnly = false): string {
  const value = wholeOnly ? Math.round(amount) : amount;
  const fraction = Number.isInteger(value) ? 0 : 2;
  return new Intl.NumberFormat(FORMAT_LOCALE[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  }).format(value);
}

export function priceInfo(plan: PlanId, currency: Currency, period: PeriodId) {
  const total = PRICES[plan][currency][period];
  const { months } = PERIODS[period];
  const fullPrice = PRICES[plan][currency].month * months;
  return {
    total,
    perMonth: total / months,
    savings: Math.round((fullPrice - total) * 100) / 100,
  };
}
