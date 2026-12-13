/**
 * Validation rules for the trial application, shared by the form (instant
 * feedback) and the API (the source of truth — the client can be bypassed).
 */

/** A person's name: letters (any script), spaces, hyphens, apostrophes; at least 2 letters. */
export function isPersonName(v: string): boolean {
  const s = v.trim();
  return s.length <= 60 && /^[\p{L}][\p{L}\p{M}'ʼ’ -]*$/u.test(s) && (s.match(/\p{L}/gu) ?? []).length >= 2;
}

/** A salon or service name: at least 2 letters, no markup characters. */
export function isTitle(v: string, max = 100): boolean {
  const s = v.trim();
  return s.length <= max && !/[<>{}\\]/.test(s) && (s.match(/\p{L}/gu) ?? []).length >= 2;
}

/**
 * Instagram profile from a link (instagram.com/name, with or without https/www)
 * or a handle (@name / name). Returns the canonical URL, or null when invalid.
 */
export function normalizeInstagram(v: string): string | null {
  const s = v.trim();
  const fromUrl = s.match(/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/i);
  const fromHandle = s.match(/^@?([A-Za-z0-9._]{1,30})$/);
  const handle = (fromUrl ?? fromHandle)?.[1];
  if (!handle || /^\.|\.$|\.\./.test(handle) || !/[A-Za-z0-9]/.test(handle)) return null;
  return `https://instagram.com/${handle}`;
}

/** Price: a positive number, optionally with decimals (comma or dot) and spaces as thousand separators. */
export function parsePrice(v: string): number | null {
  const s = v.trim().replace(/\s/g, '').replace(',', '.');
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n > 0 ? n : null;
}

export const DURATION_MIN = 5;
export const DURATION_MAX = 600;

/** Duration in minutes: whole minutes from 5 to 600, in steps of 5. */
export function isDuration(n: number): boolean {
  return Number.isInteger(n) && n >= DURATION_MIN && n <= DURATION_MAX && n % 5 === 0;
}

export type ServiceProblem = 'incomplete' | 'name' | 'price' | 'duration';

/** First problem of a service row, or null when it is valid. */
export function serviceProblem(s: { name: string; price: string; duration: string }): ServiceProblem | null {
  if (!s.name.trim() || !s.price.trim() || !s.duration.trim()) return 'incomplete';
  if (!isTitle(s.name, 150)) return 'name';
  if (parsePrice(s.price) === null) return 'price';
  if (!isDuration(Number(s.duration))) return 'duration';
  return null;
}
