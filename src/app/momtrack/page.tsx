'use client';

import { ProductPage, type ProductPageConfig } from '@/components/product/ProductPage';
import { StoreButton } from '@/components/StoreButton';
import {
  MOMTRACK_FEATURES,
  MOMTRACK_HIGHLIGHTS,
  MOMTRACK_KEY_POINTS,
  MOMTRACK_PAGE_THEME,
  MOMTRACK_STORE_CTA,
  MOMTRACK_FAQ,
  PRODUCT_UP_NEXT,
  PRODUCT_EXTRAS,
} from '@/lib/productContent';
import { momTrackSchema, faqSchema } from '@/lib/seo';

export default function MomTrack() {
  const renderStoreCtas = (keyPrefix = '') => (
    <StoreButton key={`${keyPrefix}app-store`} cta={MOMTRACK_STORE_CTA} tone="momtrack" />
  );

  const config: ProductPageConfig = {
    name: 'MomTrack',
    theme: MOMTRACK_PAGE_THEME,
    eyebrow: 'The mom journaling app',
    availability: 'Available now on the App Store.',
    tagline: 'A journal that remembers the moments, the moods, and who you spent them with.',
    lead:
      'MomTrack helps moms capture everyday moments with photos, voice-to-text, moods, and the funny things your kids say, then turns them into scrapbook recaps you’ll actually reread. At the end of the year, it turns them into a hardcover yearbook you can hold. Keep a shelf of milestones, mark heights on a door frame, share a family timeline with your partner, and keep every memory private by default.',
    highlights: MOMTRACK_HIGHLIGHTS,
    features: MOMTRACK_FEATURES,
    extras: PRODUCT_EXTRAS,
    keyPoints: MOMTRACK_KEY_POINTS,
    upNext: PRODUCT_UP_NEXT,
    faq: MOMTRACK_FAQ,
    sisterApp: { prompt: 'For dads, and on Android, there’s', name: 'DadTrack', href: '/dadtrack' },
    feedbackHref: '/feedback?app=momtrack',
    feedbackLinkLabel: 'Have feedback?',
    downloadHeading: 'Get MomTrack today',
    downloadLine: 'Free on the App Store.',
    renderStoreCtas,
    schema: [momTrackSchema(MOMTRACK_FEATURES, MOMTRACK_HIGHLIGHTS), faqSchema('/momtrack', MOMTRACK_FAQ)],
  };

  return <ProductPage config={config} />;
}
