import { getAssetPath } from '@/lib/basePath';

/**
 * HUEBREAKER is a static copy in public/huebreaker. The file name is spelled out
 * because `next dev` does not serve a directory index from public/.
 */
export const GAME_PATH = getAssetPath('/huebreaker/index.html');

/**
 * Best effort: iPhone Safari has no element fullscreen and any browser may
 * refuse, in which case the game still fills the window. The grant arrives
 * later, so it is given back if the player has closed the game by then.
 */
export function enterFullscreen(doc: Document, isStillWanted: () => boolean = () => true): void {
  doc.documentElement
    .requestFullscreen?.()
    .then(() => {
      if (!isStillWanted()) exitFullscreen(doc);
    })
    .catch(() => {});
}

export function exitFullscreen(doc: Document): void {
  if (doc.fullscreenElement) doc.exitFullscreen().catch(() => {});
}

/** Makes everything beside `keep` unclickable and unfocusable until undone. */
export function inertSiblings(keep: Element): () => void {
  const siblings = Array.from(keep.parentElement?.children ?? []).filter(
    (element): element is HTMLElement => element !== keep && !(element as HTMLElement).inert,
  );

  siblings.forEach((element) => {
    element.inert = true;
  });

  return () => {
    siblings.forEach((element) => {
      element.inert = false;
    });
  };
}
