import { getAssetPath } from '@/lib/basePath';

/**
 * HUEBREAKER is a static copy in public/huebreaker. The file name is spelled out
 * because `next dev` does not serve a directory index from public/.
 */
export const GAME_PATH = getAssetPath('/huebreaker/index.html');

/**
 * Best effort: iPhone Safari has no element fullscreen and any browser may
 * refuse, in which case the game still fills the window.
 */
export function enterFullscreen(doc: Document): void {
  doc.documentElement.requestFullscreen?.().catch(() => {});
}

export function exitFullscreen(doc: Document): void {
  if (doc.fullscreenElement) doc.exitFullscreen().catch(() => {});
}
