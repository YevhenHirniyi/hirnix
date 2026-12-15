/**
 * Spam filter for the lead forms: Russian phone numbers (+7) and Russian
 * email domains (.ru / .рф — mail.ru, bk.ru, yandex.ru, …). The studio works
 * with clients in Czechia and Ukraine, so these are bots, not leads.
 * The API answers such submits with a fake success and delivers nothing,
 * so the sender gets no hint that it was filtered.
 */

/** +7 / 7 followed by 10 digits (Russia, Kazakhstan). */
export function isBlockedPhone(phone: string | null | undefined): boolean {
  if (!phone) return false;
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  return digits.length === 11 && digits.startsWith('7');
}

const BLOCKED_EMAIL_TLDS = ['ru', 'рф', 'xn--p1ai', 'su'];

export function isBlockedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const domain = email.trim().toLowerCase().split('@').pop() ?? '';
  const tld = domain.replace(/\.+$/, '').split('.').pop() ?? '';
  return BLOCKED_EMAIL_TLDS.includes(tld);
}
