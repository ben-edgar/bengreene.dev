import type { Metadata } from 'next';

import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'DadTrack: Parenting Journal App for Dads (iOS & Android)',
  description:
    'DadTrack is a free parenting journal for dads. Capture photos, voice notes, moods and milestones, share a family timeline, and make a hardcover yearbook.',
  shareDescription:
    'A free parenting journal for dads, on iOS and Android. Capture everyday moments and turn the year into a hardcover yearbook.',
  path: '/dadtrack',
});

export default function DadTrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
