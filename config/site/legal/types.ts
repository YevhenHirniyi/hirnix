/**
 * Legal pages (privacy, cookies) and the cookie-consent banner, per locale.
 *
 * Inline markup inside strings, rendered by components/site/legal/LegalPage:
 *   **bold**            — strong text
 *   [label](href)       — link; hrefs starting with "/" get the locale prefix
 *   {email} / {phone}   — contact e-mail link / phone number
 * A string with "\n" renders its lines separated by <br />.
 */

export type LegalBlock =
  | string
  | { h4: string }
  | { ul: string[] }
  /** The cookies table (only on the cookies page). */
  | { table: true };

export interface LegalDoc {
  meta: { title: string; description: string };
  h1: string;
  /** "Effective from … · Version …" line under the title. */
  effective: string;
  sections: { h: string; blocks: LegalBlock[] }[];
}

export interface CookieTable {
  /** Category, name, service, duration, purpose. */
  headers: [string, string, string, string, string];
  rows: [string, string, string, string, string][];
}

export interface ConsentCopy {
  title: string;
  text: string;
  /** Link label to the cookies page inside the banner. */
  policyLink: string;
  accept: string;
  reject: string;
  /** Footer link that reopens the banner. */
  settings: string;
}

/** GDPR summary for visitors and terms of use — config/site/legal/docs/<locale>.ts. */
export interface LegalDocs {
  gdpr: LegalDoc;
  terms: LegalDoc;
}

export interface LegalCopy {
  privacy: LegalDoc;
  cookies: LegalDoc & { table: CookieTable };
  consent: ConsentCopy;
}
