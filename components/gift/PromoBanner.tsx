'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, X } from 'lucide-react';
import { readConsent, serverConsent, subscribeConsent } from '@/components/site/legal/consent';
import type { GiftCopy } from '@/config/gift/uk';
import {
  GIFT_BANNER_DELAY_MS, GIFT_BANNER_SNOOZE_DAYS, GIFT_PATH, GIFT_STORAGE, giftPromoActive,
} from '@/config/gift/settings';
import { GiftBox } from './Art';
import { trackGift } from './client';

/** Pages where the banner would get in the way (forms, booking-like flows). */
const HIDDEN_ON = [GIFT_PATH, '/demo', '/contact', '/admin', '/onboarding'];

function storageGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

/** Whether the banner may appear for this visitor at all. */
function eligible(pathname: string): boolean {
  if (!giftPromoActive()) return false;
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return false;
  if (storageGet(GIFT_STORAGE.done)) return false;
  const until = Number(storageGet(GIFT_STORAGE.bannerSnoozed) ?? 0);
  return !(until && Date.now() < until);
}

/**
 * Home-page promo for the Christmas guide: slides up from the bottom 4 s after
 * load, never together with the cookie banner, hidden for a week after closing
 * and for people who already filled the /gift form; ends on GIFT_PROMO_ENDS.
 */
export function PromoBanner({ t }: { t: GiftCopy['banner'] }) {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, readConsent, serverConsent);
  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!eligible(pathname)) return;
    const timer = setTimeout(() => setReady(true), GIFT_BANNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Wait for the cookie decision: the two banners share the bottom of the screen.
  const show = ready && !closed && consent !== '';

  useEffect(() => {
    if (show) trackGift('gift_banner_view');
  }, [show]);

  if (!ready || closed) return null;

  const close = () => {
    setClosed(true);
    try {
      localStorage.setItem(GIFT_STORAGE.bannerSnoozed, String(Date.now() + GIFT_BANNER_SNOOZE_DAYS * 86_400_000));
    } catch { /* storage blocked: closed for this page view only */ }
    trackGift('gift_banner_close');
  };

  return (
    <aside className={`gp${show ? ' is-visible' : ''}`} aria-label={t.label} aria-hidden={!show}>
      <GiftBox className="gp-art" />
      <div className="gp-body">
        <p className="gp-text">{t.text}</p>
        <a
          className="gp-cta" href={`${GIFT_PATH}?utm_source=site&utm_medium=banner`}
          tabIndex={show ? 0 : -1} onClick={() => trackGift('gift_banner_click')}
        >
          {t.cta}<ArrowRight size={18} strokeWidth={2.4} aria-hidden />
        </a>
      </div>
      <button type="button" className="gp-close" onClick={close} aria-label={t.close} tabIndex={show ? 0 : -1}>
        <X size={20} strokeWidth={2.2} aria-hidden />
      </button>
    </aside>
  );
}
