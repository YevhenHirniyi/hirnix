/**
 * "Спробувати безкоштовно" in the gift bot: opens /try inside Telegram, with
 * the trial form filled in from what the lead already told us.
 *
 * bot button → /api/gift/try?t=<signed lead id> → cookie + redirect → /try.
 * The signed id moves to an httpOnly cookie so it does not stay in the address
 * (analytics record page URLs).
 */

import { cookies } from 'next/headers';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { SITE } from '@/config/seo';
import { giftDb, leadSignature, verifyLeadSignature, type GiftLead } from '@/lib/gift/server';
import { isPersonName } from '@/lib/trial-rules';

export const TRY_COOKIE = 'hx-try';
export const TRY_COOKIE_MAX_AGE = 60 * 60 * 24;
export const TRY_PATH = '/try';

/** What the trial form can start with. */
export interface TrialPrefill {
  firstName?: string;
  phone?: string;
  email?: string;
  instagram?: string;
  type?: 'solo' | 'team';
}

export const tryUrl = (leadId?: string) =>
  `${SITE.url}/api/gift/try${leadId ? `?t=${leadId}.${leadSignature('try', leadId)}` : ''}`;

/** The lead behind a token, or null when it is missing, forged or deleted. */
export async function leadByTryToken(token: string | null | undefined): Promise<GiftLead | null> {
  const [id, sig] = (token ?? '').split('.');
  if (!id || !sig || !verifyLeadSignature('try', id, sig)) return null;
  const { data } = await giftDb().from('gift_leads').select('*').eq('id', id).maybeSingle<GiftLead>();
  return data;
}

/** Never throws: without a lead the form simply starts empty. */
export async function leadFromCookie(): Promise<GiftLead | null> {
  try {
    return await leadByTryToken((await cookies()).get(TRY_COOKIE)?.value);
  } catch (err) {
    console.error('Gift try cookie error:', err);
    return null;
  }
}

export function trialPrefill(lead: GiftLead): TrialPrefill {
  const text = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
  const phone = parsePhoneNumberFromString(text(lead.attribution?.phone) ?? '');
  return {
    firstName: isPersonName(lead.first_name) ? lead.first_name : undefined,
    phone: phone?.isValid() ? phone.number : undefined,
    email: lead.email ?? undefined,
    instagram: text(lead.attribution?.instagram),
    // "Працюю в студії" fits neither type: the person chooses.
    type: lead.work_setup === 'solo' ? 'solo' : lead.work_setup === 'owner' ? 'team' : undefined,
  };
}
