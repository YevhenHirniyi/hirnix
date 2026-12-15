'use client';

import { track } from '@vercel/analytics';
import { GIFT_STORAGE } from '@/config/gift/settings';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Funnel events: page view (Vercel + Pixel PageView), gift_form_start,
 * gift_form_submit, gift_telegram_click, gift_banner_*; bot connection is
 * recorded server-side. The Pixel only exists after cookie consent.
 */
export function trackGift(event: string, props?: Record<string, string>) {
  try { track(event, props); } catch { /* analytics must never break the page */ }
  window.fbq?.('trackCustom', event, props ?? {});
}

/** Data the thanks page needs. Kept in memory (client navigation) and sessionStorage (reload). */
export interface GiftHandoff { name: string; guideUrl: string; botUrl: string | null }

const HANDOFF_KEY = 'hx-gift-handoff';
let handoff: GiftHandoff | null = null;

export function setHandoff(h: GiftHandoff) {
  handoff = h;
  try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(h)); } catch { /* in-app browsers may block storage */ }
}

export function getHandoff(): GiftHandoff | null {
  if (handoff) return handoff;
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    return raw ? (JSON.parse(raw) as GiftHandoff) : null;
  } catch {
    return null;
  }
}

export function markGiftDone() {
  try { localStorage.setItem(GIFT_STORAGE.done, '1'); } catch { /* ignore */ }
}

export function readCookie(name: string): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function newId(): string {
  const c = globalThis.crypto;
  if (typeof c.randomUUID === 'function') return c.randomUUID();
  // Old in-app browsers: RFC 4122 v4 from getRandomValues.
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
