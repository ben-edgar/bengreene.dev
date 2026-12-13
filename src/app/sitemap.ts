import type { MetadataRoute } from 'next';

import { absoluteUrl, SITEMAP_PATHS } from '@/lib/seo';

// Static export writes this to out/sitemap.xml at build time.
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({ url: absoluteUrl(path) }));
}
