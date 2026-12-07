'use client';

import { useEffect } from 'react';
import { basePath } from '@/lib/basePath';

/**
 * The game used to live at /huebreaker/, and that link has been shared. Each version
 * now lives under /games/huebreaker/, which leaves the old address to the 404
 * page. This sends it on to the /huebreaker page, which has a Play button.
 */
export function legacyGameRedirectTarget(pathname: string): string | null {
  const path = basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
  return /^\/huebreaker\/(index\.html)?$/.test(path) ? `${basePath}/huebreaker` : null;
}

export function LegacyGameRedirect() {
  useEffect(() => {
    const target = legacyGameRedirectTarget(window.location.pathname);
    if (target) window.location.replace(target);
  }, []);

  return null;
}
