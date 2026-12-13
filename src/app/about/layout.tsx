import type { Metadata } from 'next';

import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'About Ben Greene – Engineering Leader, Builder, Dad',
  description:
    'Ben Greene is a senior engineering manager who mentors engineers and builds with AI. Outside work he makes DadTrack and MomTrack, journaling apps for parents.',
  shareDescription: 'Engineering leader blending mentorship, product thinking, and AI-driven software development.',
  path: '/about',
});

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
