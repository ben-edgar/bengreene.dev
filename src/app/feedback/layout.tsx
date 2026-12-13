import type { Metadata } from 'next';

import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Send Feedback on DadTrack and MomTrack',
  description:
    'Share a feature idea, a bug report, or a note about DadTrack or MomTrack. Your thoughts shape what gets built next in both apps.',
  shareDescription: 'Share your thoughts and help shape DadTrack and MomTrack.',
  path: '/feedback',
});

export default function FeedbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
