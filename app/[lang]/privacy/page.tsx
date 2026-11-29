import type { Metadata } from 'next';
import { LegalPage, legalMetadata } from '@/components/site/legal/LegalPage';
import { toLocale, type LangParams } from '@/app/[lang]/params';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return legalMetadata(toLocale((await params).lang), 'privacy');
}

export default async function Page({ params }: LangParams) {
  return <LegalPage locale={toLocale((await params).lang)} kind="privacy" />;
}
