import type { Metadata } from 'next';

import { HuebreakerPlayer } from '@/components/huebreaker/HuebreakerPlayer';
import { JsonLd } from '@/components/JsonLd';
import { LATEST_HUEBREAKER } from '@/lib/huebreaker';
import { HUEBREAKER_SHARE_IMAGE, huebreakerSchema, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: `Play HUEBREAKER ${LATEST_HUEBREAKER.id}: A Browser Space Shooter Built by a Local AI`,
  description:
    'A free neon arcade space shooter that Qwen, a local AI model, built unattended on a laptop overnight. Play the latest version in your browser.',
  path: '/huebreaker',
  image: HUEBREAKER_SHARE_IMAGE,
});

/** Always the newest version in HUEBREAKER_VERSIONS; the rest live on /huebreaker/about. */
export default function HuebreakerPage() {
  return (
    <>
      <JsonLd data={huebreakerSchema(LATEST_HUEBREAKER.id)} />
      <HuebreakerPlayer version={LATEST_HUEBREAKER.id} />
    </>
  );
}
