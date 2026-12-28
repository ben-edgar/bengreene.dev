'use client';

import { ProductPage, type ProductPageConfig } from '@/components/product/ProductPage';
import { StoreButton } from '@/components/StoreButton';
import {
  MOMTRACK_ANDROID_REQUEST,
  MOMTRACK_FEATURES,
  MOMTRACK_HIGHLIGHT_SCREENSHOT,
  MOMTRACK_KEY_POINTS,
  MOMTRACK_PAGE_THEME,
  MOMTRACK_STORE_CTA,
  MOMTRACK_FAQ,
  PRODUCT_COMING_SOON,
  PRODUCT_EXTRAS,
  PRODUCT_HIGHLIGHTS,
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
    availability: 'Free, private, no ads. On iPhone and iPad.',
    tagline: 'Their childhood, one day at a time.',
    builtBy: 'Built by a dad for his wife.',
    lead:
      'A few lines and a photo are enough to keep a day you don’t want to forget. At the end of the year, turn it all into a hardcover yearbook you can hold.',
    highlights: PRODUCT_HIGHLIGHTS,
    highlightScreenshot: MOMTRACK_HIGHLIGHT_SCREENSHOT,
    features: MOMTRACK_FEATURES,
    extras: PRODUCT_EXTRAS,
    keyPoints: MOMTRACK_KEY_POINTS,
    comingSoon: PRODUCT_COMING_SOON,
    faq: MOMTRACK_FAQ,
    sisterApp: { prompt: 'For dads, there’s', name: 'DadTrack', href: '/dadtrack' },
    feedbackHref: MOMTRACK_ANDROID_REQUEST.href,
    feedbackPrefix: 'Want MomTrack on Android?',
    feedbackLinkLabel: 'Let me know',
    downloadHeading: 'Get MomTrack today',
    downloadLine: 'Free on the App Store.',
    renderStoreCtas,
    schema: [momTrackSchema(MOMTRACK_FEATURES, PRODUCT_HIGHLIGHTS), faqSchema('/momtrack', MOMTRACK_FAQ)],
  };

  return <ProductPage config={config} />;
}
