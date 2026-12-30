import type { Metadata } from 'next';
import { HUEBREAKER_SHARE_IMAGE, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'How Huebreaker Was Built: A Game Local AI Models Wrote Overnight',
  description:
    'Play HUEBREAKER, a neon arcade space shooter that local AI models built on a laptop, one unattended run per version. Every version, its prompt and the setup.',
  path: '/huebreaker/about',
  image: HUEBREAKER_SHARE_IMAGE,
});

export default function HuebreakerAboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
