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

/**
 * Keeps a full-window stage the height of what is actually on screen. Firefox for
 * Android can make 100dvh and full-height fixed boxes taller than the screen, which
 * pushes the bottom of the game out of view; the visual viewport is what is seen.
 */
export function fitToVisualViewport(stage: HTMLElement): () => void {
  const viewport = window.visualViewport;
  if (!viewport) return () => {};

  const fit = () => {
    stage.style.height = `${viewport.height}px`;
    stage.style.top = `${viewport.offsetTop}px`;
  };
  fit();
  viewport.addEventListener('resize', fit);
  viewport.addEventListener('scroll', fit);

  return () => {
    viewport.removeEventListener('resize', fit);
    viewport.removeEventListener('scroll', fit);
    stage.style.height = '';
    stage.style.top = '';
  };
}
