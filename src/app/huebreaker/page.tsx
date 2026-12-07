import type { Metadata } from 'next';

import { HuebreakerPlayer } from '@/components/huebreaker/HuebreakerPlayer';
import { SITE_CANONICAL_URL } from '@/lib/constants';
import { LATEST_HUEBREAKER } from '@/lib/huebreaker';

const TITLE = `Play HUEBREAKER ${LATEST_HUEBREAKER.id}`;
const DESCRIPTION =
  'A neon arcade space shooter that Qwen built unattended on a laptop overnight. Play the latest version in your browser.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL(SITE_CANONICAL_URL),
  alternates: {
    canonical: '/huebreaker',
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: '/huebreaker',
    images: [
      {
        url: '/games/huebreaker/preview.png',
        width: 1200,
        height: 630,
        alt: 'HUEBREAKER in neon magenta and cyan over a starfield',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/games/huebreaker/preview.png'],
  },
};

/** Always the newest version in HUEBREAKER_VERSIONS; the rest live on /huebreaker/about. */
export default function HuebreakerPage() {
  return <HuebreakerPlayer version={LATEST_HUEBREAKER.id} />;
}
