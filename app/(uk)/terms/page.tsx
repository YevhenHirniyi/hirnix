import type { Metadata } from 'next';
import { LegalPage, legalMetadata } from '@/components/site/legal/LegalPage';

// Text lives in config/site/legal/docs/<locale>.ts.
export const metadata: Metadata = legalMetadata('uk', 'terms');

export default function Page() {
  return <LegalPage locale="uk" kind="terms" />;
}
