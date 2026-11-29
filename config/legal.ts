/**
 * Legal identity of the Hirnix service provider (registered 2026-11).
 * Shown in the site footer and the Organization structured data; FAQ answers
 * in config/site/<locale> repeat the name and IČO in prose — update them too.
 */
export const LEGAL = {
  /** Sole trader (OSVČ) who provides the service. */
  name: 'Yevhen Hirnyi',
  form: 'OSVČ',
  ico: '30312345',
  street: 'Pod Kavalírkou 489/36',
  postalCode: '150 00',
  city: 'Praha 5 – Košíře',
  countryCode: 'CZ',
  /** Czech Trade Register. */
  register: 'Živnostenský rejstřík',
} as const;
