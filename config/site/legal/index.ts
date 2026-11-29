import type { Locale } from '../i18n';
import type { LegalCopy } from './types';
import { ukLegal } from './uk';
import { enLegal } from './en';
import { csLegal } from './cs';
import { plLegal } from './pl';
import { deLegal } from './de';

const LEGAL_COPY: Record<Locale, LegalCopy> = { uk: ukLegal, en: enLegal, cs: csLegal, pl: plLegal, de: deLegal };

export function getLegal(locale: Locale): LegalCopy {
  return LEGAL_COPY[locale];
}
