import type { Metadata } from 'next';
import { GiftLanding } from '@/components/gift/GiftLanding';
import { giftUk } from '@/config/gift/uk';
import { GIFT_PATH } from '@/config/gift/settings';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: { absolute: giftUk.meta.title },
  description: giftUk.meta.description,
  alternates: { canonical: GIFT_PATH },
  openGraph: { title: giftUk.meta.title, description: giftUk.meta.description, url: GIFT_PATH, locale: 'uk_UA' },
};

export default function GiftPage() {
  return <GiftLanding t={giftUk} />;
}
