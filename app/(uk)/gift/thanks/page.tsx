import type { Metadata } from 'next';
import { GiftThanksPage } from '@/components/gift/GiftLanding';
import { giftUk } from '@/config/gift/uk';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: giftUk.meta.thanksTitle,
  robots: { index: false, follow: false },
};

export default function GiftThanks() {
  return <GiftThanksPage t={giftUk} />;
}
