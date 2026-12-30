// Pure visible-viewport math (v4-M1): how much of the page is ACTUALLY
// visible, which is not always what the layout viewport claims. In some
// Firefox states (e.g. a saved zoom level) the layout viewport is taller
// than the visible area, so a canvas sized to the body hangs off the
// bottom. The sizing then follows window.visualViewport when it exists.
// No DOM and no Phaser here, so it is testable in Node.

/**
 * A usable positive number, or null when the value is absent/hostile
 * (NaN, non-finite, zero, negative, non-number). Hostile sizes are
 * TREATED AS ABSENT: callers fall back to the window's own numbers.
 * @param {unknown} v
 * @returns {number | null}
 */
function positive(v) {
  return (typeof v === 'number' && Number.isFinite(v) && v > 0) ? v : null;
}

/**
 * A usable offset (offsetTop/offsetLeft may legitimately be 0); anything
 * non-finite or non-numeric is treated as 0.
 * @param {unknown} v
 * @returns {number}
 */
function offsetOf(v) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0;
  // Negative offsets (overscroll on some engines) would park the shell
  // ABOVE the visible area — clamp to 0 so the HUD stays on screen.
  return Math.max(0, v);
}

/**
 * Read one frame-offset component safely: a throwing getter (hostile /
 * unreadable frame rect) or a non-finite / negative value is treated as
 * absent (0), exactly like a hostile parent offset.
 * @param {unknown} frameRect frame rect in PARENT DOCUMENT coordinates
 * @param {'top' | 'left'} key
 * @returns {number}
 */
function frameOffsetOf(frameRect, key) {
  try {
    return offsetOf(frameRect?.[key]);
  } catch (_e) {
    return 0;
  }
}

/**
 * The VISIBLE viewport of a window: where the game should lay itself out.
 *
 * Rules (DESIGN v4-M1):
 * - Use the visual viewport's width/height when they exist, but never
 *   larger than the window's own inner size (a hostile or buggy
 *   visualViewport can never enlarge the game past the window).
 * - When framed (same-origin `parent` passed in), the parent's visible
 *   intersection wins only if it is strictly smaller in BOTH axes (the
 *   frame covers the whole parent document, so the parent's visible rect
 *   is the visible part of the frame). Cross-origin access throws — every
 *   parent read is guarded and falls back quietly.
 * - Every input is clamped: hostile/NaN/zero values are treated as
 *   absent; the result is never below 1x1 px. `top`/`left` come from the
 *   visual viewport's offsets (0 when absent).
 *
 * @param {{innerWidth?: number, innerHeight?: number} | null | undefined} win
 *        the window (or window-like) whose inner size bounds the result
 * @param {{width?: number, height?: number, offsetTop?: number,
 *          offsetLeft?: number} | null | undefined} vv
 *        window.visualViewport (or null when the browser has none)
 * @param {unknown} [parent] the parent window when framed
 *        (window.parent); null/undefined when not framed
 * @param {{top?: number, left?: number} | null | undefined} [frameRect]
 *        the frame element's top/left in PARENT DOCUMENT coordinates
 *        (the caller converts the viewport-relative
 *        getBoundingClientRect() by the parent's scroll offsets; the
 *        read is guarded there, so unreadable/cross-origin gives null).
 *        Only used when the parent's intersection wins: the parent's
 *        offsets are document coordinates, so the frame's own document
 *        offset must be subtracted — a frame below a header bar
 *        otherwise parks the game one header too low. Hostile values
 *        are treated as absent (0).
 * @returns {{width: number, height: number, top: number, left: number}}
 */
export function visibleViewport(win, vv, parent, frameRect) {
  const winW = positive(win && win.innerWidth);
  const winH = positive(win && win.innerHeight);

  // Start from the window's own inner size, then let the visual viewport
  // shrink it (never grow it past the window).
  let width = winW;
  let height = winH;
  const vvW = positive(vv && vv.width);
  const vvH = positive(vv && vv.height);
  if (vvW !== null) width = (width === null) ? vvW : Math.min(width, vvW);
  if (vvH !== null) height = (height === null) ? vvH : Math.min(height, vvH);

  // Framed same-origin: the parent's visible intersection wins, but only
  // when it is strictly smaller in BOTH axes (otherwise our own numbers
  // already fit inside what the parent shows). Cross-origin property reads
  // throw a SecurityError — swallowed here, falling back to the numbers
  // above.
  // v5-M2i: when the parent's visible area DOES win, its offsets win with
  // it — a pinch-zoomed and panned parent shows a slice of the document
  // that is not at (0, 0), and keeping the frame's own (0, 0) offsets
  // parked the shell outside what is visible. Hostile values are still
  // treated as absent (offsetOf clamps to 0).
  let parentOffsets = null;
  if (parent) {
    try {
      const pvv = parent.visualViewport;
      const pW = positive(parent.innerWidth);
      const pH = positive(parent.innerHeight);
      const pvW = positive(pvv && pvv.width);
      const pvH = positive(pvv && pvv.height);
      let interW = (pW === null) ? null : ((pvW === null) ? pW : Math.min(pW, pvW));
      let interH = (pH === null) ? null : ((pvH === null) ? pH : Math.min(pH, pvH));
      // The parent's visible rect is directly comparable with our own
      // numbers (no coordinate maths beyond the frame-offset subtraction
      // below, which only shifts the origin).
      if (interW !== null && interH !== null
        && width !== null && height !== null
        && interW < width && interH < height) {
        width = interW;
        height = interH;
        // v6-M7(e): subtract where the frame itself sits in the parent
        // document. The frame does not necessarily fill the parent page
        // (the website puts it below a header), so the parent's visible
        // offset counts the header's pixels too.
        parentOffsets = {
          top: Math.max(0, offsetOf(pvv && pvv.offsetTop) - frameOffsetOf(frameRect, 'top')),
          left: Math.max(0, offsetOf(pvv && pvv.offsetLeft) - frameOffsetOf(frameRect, 'left')),
        };
      }
    } catch (_e) {
      // Cross-origin parent: fall back quietly to win/vv numbers.
    }
  }

  return {
    width: (width === null) ? 1 : Math.max(1, width),
    height: (height === null) ? 1 : Math.max(1, height),
    top: parentOffsets ? parentOffsets.top : offsetOf(vv && vv.offsetTop),
    left: parentOffsets ? parentOffsets.left : offsetOf(vv && vv.offsetLeft),
  };
}