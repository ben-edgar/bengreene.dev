'use client';

import { ProductPage, type ProductPageConfig } from '@/components/product/ProductPage';
import { StoreButton } from '@/components/StoreButton';
import {
  DADTRACK_FAQ,
  DADTRACK_FEATURES,
  DADTRACK_HIGHLIGHT_SCREENSHOT,
  DADTRACK_KEY_POINTS,
  DADTRACK_PAGE_THEME,
  PRODUCT_COMING_SOON,
  PRODUCT_EXTRAS,
  PRODUCT_HIGHLIGHTS,
} from '@/lib/productContent';
import { dadTrackSchema, faqSchema } from '@/lib/seo';
import { getTrackedStoreCtas, useDetectedStorePlatform } from '@/lib/storeLinks';

export default function DadTrack() {
  const platform = useDetectedStorePlatform();
  const storeCtas = platform === null ? null : getTrackedStoreCtas(platform);

  const renderStoreCtas = (keyPrefix = '') => {
    if (!storeCtas) {
      return (
        <>
          <div
            key={`${keyPrefix}loading-primary`}
            className="h-[3.25rem] w-40 animate-pulse rounded-lg bg-on-cloth/10"
            aria-hidden="true"
          />
          <div
            key={`${keyPrefix}loading-secondary`}
            className="h-[3.25rem] w-40 animate-pulse rounded-lg bg-on-cloth/10"
            aria-hidden="true"
          />
        </>
      );
    }

    return storeCtas.map((cta, index) => (
      <StoreButton
        key={`${keyPrefix}${cta.key}`}
        cta={cta}
        variant={index === 0 ? 'primary' : 'secondary'}
      />
    ));
  };

  const config: ProductPageConfig = {
    name: 'DadTrack',
    theme: DADTRACK_PAGE_THEME,
    eyebrow: 'The dad journaling app',
    availability: 'Available now on iOS and Android.',
    tagline: 'Their childhood, one day at a time.',
    lead:
      'DadTrack is the dad journal for the days you don’t want to forget. Jot down a few lines, add a photo, and keep who was there, what they said, and the firsts. Share one family timeline with your partner, keep any entry just for you, and at the end of the year, turn it all into a hardcover yearbook you can hold.',
    highlights: PRODUCT_HIGHLIGHTS,
    highlightScreenshot: DADTRACK_HIGHLIGHT_SCREENSHOT,
    features: DADTRACK_FEATURES,
    extras: PRODUCT_EXTRAS,
    keyPoints: DADTRACK_KEY_POINTS,
    comingSoon: PRODUCT_COMING_SOON,
    faq: DADTRACK_FAQ,
    sisterApp: { prompt: 'For moms, there’s', name: 'MomTrack', href: '/momtrack' },
    feedbackHref: '/feedback',
    feedbackPrefix: 'Have feedback or ideas?',
    feedbackLinkLabel: 'Share your thoughts',
    downloadHeading: 'Get DadTrack today',
    downloadLine: 'Free on iOS and Android.',
    renderStoreCtas,
    schema: [dadTrackSchema(DADTRACK_FEATURES, PRODUCT_HIGHLIGHTS), faqSchema('/dadtrack', DADTRACK_FAQ)],
  };

  return <ProductPage config={config} />;
}
