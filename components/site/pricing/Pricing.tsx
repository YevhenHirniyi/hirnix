'use client';

import { useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import type { SiteCopy } from '@/config/site/copy';
import type { Locale } from '@/config/site/i18n';
import {
  COUNTRY_COOKIE, PERIOD_IDS, PERIODS, PLAN_IDS, currencyForCountry, defaultCurrency, formatPrice, priceInfo,
  type Currency, type PeriodId, type PlanId,
} from '@/config/site/pricing';

const subscribeNever = () => () => {};

function readCountry(): string {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COUNTRY_COOKIE}=([A-Z]{2})`));
  return m ? m[1] : '';
}

/**
 * Currency for this visitor. The static HTML uses the page language's default;
 * after hydration the country cookie decides. `ready` is false until then, so
 * prices can stay hidden instead of visibly switching currency.
 */
function useCurrency(locale: Locale): { currency: Currency; ready: boolean } {
  const country = useSyncExternalStore(subscribeNever, readCountry, () => null as string | null);
  if (country === null) return { currency: defaultCurrency(locale), ready: false };
  return { currency: country ? currencyForCountry(country) : defaultCurrency(locale), ready: true };
}

const fill = (template: string, price: string) => template.replace('{price}', price);

type PricingCopy = SiteCopy['conditions']['pricing'];

/** Plan cards with a billing-period switch — the pricing page. */
export function PricingTable({ locale, t }: { locale: Locale; t: PricingCopy }) {
  const { currency, ready } = useCurrency(locale);
  const [period, setPeriod] = useState<PeriodId>('month');

  return (
    <div className={`pr${ready ? ' is-ready' : ''}`}>
      <div className="pr-periods" role="radiogroup" aria-label={t.periodLabel}>
        {PERIOD_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={period === id}
            className={`pr-period${period === id ? ' is-active' : ''}`}
            onClick={() => setPeriod(id)}
          >
            {t.periods[id]}
            {PERIODS[id].discount > 0 && <span className="pr-period-badge">−{PERIODS[id].discount}%</span>}
          </button>
        ))}
      </div>

      <div className="pr-plans">
        {PLAN_IDS.map((plan) => <PlanCard key={plan} plan={plan} period={period} currency={currency} t={t} />)}
      </div>

      <ul className="pr-notes">
        {t.notes.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </div>
  );
}

function PlanCard({ plan, period, currency, t }: { plan: PlanId; period: PeriodId; currency: Currency; t: PricingCopy }) {
  const p = t.plans[plan];
  const { total, perMonth, savings } = priceInfo(plan, currency, period);
  const monthly = period === 'month';
  return (
    <article className={`pr-card pr-card--${plan}`} aria-labelledby={`pr-${plan}`}>
      <h3 id={`pr-${plan}`} className="pr-name">{p.name}</h3>
      <p className="pr-for">{p.for}</p>

      <div className="pr-price" aria-live="polite">
        <span className="pr-amount">{formatPrice(total, currency)}</span>
        <span className="pr-unit">{monthly ? t.perMonth : t.periodTotal[period]}</span>
      </div>
      <p className="pr-sub">
        {monthly ? t.periodTotal.month : (
          <>
            {fill(t.approx, formatPrice(perMonth, currency, true))}
            {savings > 0 && <span className="pr-save">{fill(t.savings, formatPrice(savings, currency))}</span>}
          </>
        )}
      </p>

      <a href="#contact" className={`btn ${plan === 'studio' ? 'btn-primary' : 'btn-dark'} btn-md pr-cta`} data-cta={`pricing-${plan}`}>
        {p.cta}<ArrowUpRight size={16} strokeWidth={2.2} aria-hidden />
      </a>

      <ul className="pr-features">
        {p.features.map((f) => <li key={f}><Check size={15} strokeWidth={2.6} aria-hidden />{f}</li>)}
      </ul>
    </article>
  );
}

/** Compact monthly prices of both plans — the home-page teaser. */
export function PlanPrices({ locale, names, perMonth }: { locale: Locale; names: Record<PlanId, string>; perMonth: string }) {
  const { currency, ready } = useCurrency(locale);
  return (
    <ul className={`pr-mini${ready ? ' is-ready' : ''}`}>
      {PLAN_IDS.map((plan) => (
        <li key={plan}>
          <span className="pr-mini-name">{names[plan]}</span>
          <span className="pr-mini-price">
            <strong>{formatPrice(priceInfo(plan, currency, 'month').total, currency)}</strong> {perMonth}
          </span>
        </li>
      ))}
    </ul>
  );
}
