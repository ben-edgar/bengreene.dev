'use client';

import { ProductPage, type ProductPageConfig } from '@/components/product/ProductPage';
import { StoreButton } from '@/components/StoreButton';
import {
  DADTRACK_FAQ,
  DADTRACK_FEATURES,
  DADTRACK_HIGHLIGHTS,
  DADTRACK_KEY_POINTS,
  DADTRACK_PAGE_THEME,
  PRODUCT_UP_NEXT,
  PRODUCT_EXTRAS,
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
    tagline: 'A journal that remembers the moments, the moods, and who you spent them with.',
    lead:
      'DadTrack helps dads capture everyday moments with photos, voice-to-text, moods, and the funny things your kids say, then turns them into scrapbook recaps you’ll actually reread. At the end of the year, it turns them into a hardcover yearbook you can hold. Keep a shelf of milestones, mark heights on a door frame, share a family timeline with your partner, and keep every memory private by default.',
    highlights: DADTRACK_HIGHLIGHTS,
    features: DADTRACK_FEATURES,
    extras: PRODUCT_EXTRAS,
    keyPoints: DADTRACK_KEY_POINTS,
    upNext: PRODUCT_UP_NEXT,
    faq: DADTRACK_FAQ,
    sisterApp: { prompt: 'For moms, there’s', name: 'MomTrack', href: '/momtrack' },
    feedbackHref: '/feedback',
    feedbackPrefix: 'Have feedback or ideas?',
    feedbackLinkLabel: 'Share your thoughts',
    downloadHeading: 'Get DadTrack today',
    downloadLine: 'Free on iOS and Android.',
    renderStoreCtas,
    schema: [dadTrackSchema(DADTRACK_FEATURES, DADTRACK_HIGHLIGHTS), faqSchema('/dadtrack', DADTRACK_FAQ)],
  };

  return <ProductPage config={config} />;
}
