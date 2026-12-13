import type { Metadata, Viewport } from 'next';
import { MOMTRACK_SHARE_IMAGE } from '@/lib/constants';
import { pageMetadata } from '@/lib/seo';

export const viewport: Viewport = {
  themeColor: '#4a1c28',
};

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'MomTrack: Parenting Journal App for Moms (iOS)',
    description:
      'MomTrack is a free parenting journal for moms. Capture photos, voice notes, moods and milestones, share a family timeline, and make a hardcover yearbook.',
    shareDescription:
      'A free parenting journal for moms, on the App Store. Capture everyday moments and turn the year into a hardcover yearbook.',
    path: '/momtrack',
    image: {
      url: MOMTRACK_SHARE_IMAGE,
      width: 1024,
      height: 1024,
      alt: 'MomTrack app icon',
    },
  }),
  // Replaces the root layout's DadTrack icons outright. This only works because the site
  // favicon lives in public/: Next would prepend an app/favicon.ico to this list.
  icons: {
    icon: [
      { url: '/images/momtrack/icons/favicon.ico', sizes: 'any' },
      { url: '/images/momtrack/icons/icon.png', type: 'image/png' },
    ],
    apple: [{ url: '/images/momtrack/icons/apple-icon.png', type: 'image/png' }],
    shortcut: ['/images/momtrack/icons/favicon.ico'],
  },
};

export default function MomTrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
