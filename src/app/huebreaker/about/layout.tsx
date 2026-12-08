import type { Metadata } from 'next';
import { SITE_CANONICAL_URL } from '@/lib/constants';

const TITLE = 'About HUEBREAKER – a game a local AI model built overnight';
const DESCRIPTION =
  'Play HUEBREAKER, a neon arcade space shooter that Qwen built unattended on a laptop in three unattended runs. Every version, the prompts behind them and the setup.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL(SITE_CANONICAL_URL),
  alternates: {
    canonical: '/huebreaker/about',
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: '/huebreaker/about',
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

export default function HuebreakerAboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
