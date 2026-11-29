/**
 * Cookie consent state for Plerdy and Meta Pixel, kept in localStorage.
 * 'granted' | 'denied' | '' (not decided yet). Components read it through
 * useSyncExternalStore with subscribeConsent / readConsent.
 */

export type Consent = 'granted' | 'denied' | '';

const KEY = 'hx-consent';
const CHANGE = 'hx-consent-change';
/** Fired by the footer "Cookie settings" link to reopen the banner. */
export const OPEN_EVENT = 'hx-consent-open';

export function readConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : '';
  } catch {
    return '';
  }
}

export function writeConsent(value: Exclude<Consent, ''>) {
  const before = readConsent();
  try { localStorage.setItem(KEY, value); } catch { /* blocked storage: applies to this page view only */ }
  window.dispatchEvent(new Event(CHANGE));
  // Scripts that already ran can't be unloaded: drop Meta's first-party
  // cookie and reload so Plerdy and the Pixel are gone.
  if (before === 'granted' && value === 'denied') {
    document.cookie = '_fbp=; Max-Age=0; path=/';
    document.cookie = `_fbp=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, '')}`;
    location.reload();
  }
}

export function subscribeConsent(cb: () => void) {
  window.addEventListener(CHANGE, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener('storage', cb);
  };
}

export const serverConsent = (): Consent => '';
