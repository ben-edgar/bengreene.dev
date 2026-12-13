import type { MetadataRoute } from 'next';

import { SITE_CANONICAL_URL } from '@/lib/constants';
import { AI_CRAWLERS } from '@/lib/seo';

// Static export writes this to out/robots.txt at build time.
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: AI_CRAWLERS, allow: '/' },
    ],
    sitemap: `${SITE_CANONICAL_URL}/sitemap.xml`,
  };
}
