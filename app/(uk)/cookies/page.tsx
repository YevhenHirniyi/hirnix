import type { Metadata } from 'next';
import { LegalPage, legalMetadata } from '@/components/site/legal/LegalPage';

// Text lives in config/site/legal/<locale>.ts.
export const metadata: Metadata = legalMetadata('uk', 'cookies');

export default function Page() {
  return <LegalPage locale="uk" kind="cookies" />;
}
