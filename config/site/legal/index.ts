import type { Locale } from '../i18n';
import type { LegalCopy, LegalDocs } from './types';
import { ukLegal } from './uk';
import { enLegal } from './en';
import { csLegal } from './cs';
import { plLegal } from './pl';
import { deLegal } from './de';
import { ukDocs } from './docs/uk';
import { enDocs } from './docs/en';
import { csDocs } from './docs/cs';
import { plDocs } from './docs/pl';
import { deDocs } from './docs/de';

const LEGAL_COPY: Record<Locale, LegalCopy & LegalDocs> = {
  uk: { ...ukLegal, ...ukDocs },
  en: { ...enLegal, ...enDocs },
  cs: { ...csLegal, ...csDocs },
  pl: { ...plLegal, ...plDocs },
  de: { ...deLegal, ...deDocs },
};

export function getLegal(locale: Locale): LegalCopy & LegalDocs {
  return LEGAL_COPY[locale];
}
