// v6-M3c/M3d: the ONE fair bullet-wall gap rule. The Warden's sweep wall
// and the Conductor's curtain used to work out their gap in three places
// each with a fixed exclusion half-width (34 / 38 px), which shrank to
// half a zone at the field edges and left ANVIL (60 px hitbox) physically
// unable to fit through some walls. Now every wall is built here:
//
// - opening: at least GAP_MIN_PX x shipSpeedScale(width) px between
//   bullet CENTRES (170 on a phone in portrait, 238 on a wide screen),
//   measured on the bullets really fired;
// - exclusion: no bullet fires within half that width of the gap centre;
// - clamp: the centre stays at least half that width inside both wall
//   ends, so edge walls are just as wide as middle ones;
// - reachability: the slowest ship must walk from one opening to the
//   next in at most GAP_REACH_FRACTION of the wall interval:
//   (step - (opening - hitbox - bulletWidth)) / speed.
//
// Pure (no Phaser) so it is Node-testable. The wall geometry itself is
// the existing sweepGapCenter / sweepWallXs / sweepGapSpan in bosses.js —
// this module only feeds them the fair half-width and the clamped
// centre, so the lane drawing and the firing can never disagree.
import { shipSpeedScale } from './shipMotion.js';
import { sweepGapCenter, sweepWallXs, sweepGapSpan } from './bosses.js';

/** Minimum opening between bullet centres at the 540 px reference width. */
export const GAP_MIN_PX = 170;
/** Enemy bullet width (px) — the ship's hitbox must clear it too. */
export const GAP_BULLET_WIDTH_PX = 14;
/** Reachability budget: travel may use at most this share of the interval. */
export const GAP_REACH_FRACTION = 0.85;

/**
 * The minimum opening between bullet centres for a playfield of `width`
 * px: 170 x shipSpeedScale(width) (170 at phone width, 238 at 1.4x).
 * @param {number} width playfield width in px
 * @returns {number} opening in px
 */
export function gapOpeningWidth(width) {
  return GAP_MIN_PX * shipSpeedScale(width);
}

/**
 * Half the minimum opening — the exclusion half-width and the centre's
 * keep-out from both wall ends.
 * @param {number} width playfield width in px
 * @returns {number} half-opening in px
 */
export function gapHalfWidthFor(width) {
  return gapOpeningWidth(width) / 2;
}

/**
 * Clamp a gap centre at least half the opening inside both wall ends, so
 * an edge wall keeps a full-width opening instead of hanging half the
 * exclusion zone off the field. A wall narrower than one opening falls
 * back to its midpoint.
 * @param {number} center desired gap centre x
 * @param {number} x0 wall start x
 * @param {number} x1 wall end x
 * @param {number} width playfield width in px
 * @returns {number} the clamped centre in [x0, x1]
 */
export function clampGapCenter(center, x0, x1, width) {
  const lo = Math.min(x0, x1);
  const hi = Math.max(x0, x1);
  const half = gapHalfWidthFor(width);
  if (!(hi - lo >= 2 * half)) return (lo + hi) / 2;
  if (!Number.isFinite(center)) return (lo + hi) / 2;
  return Math.min(Math.max(center, lo + half), hi - half);
}

/**
 * The bullet x positions of one fair wall: the `sweepWallXs` grid with
 * the fair exclusion around the CLAMPED gap centre, so the real opening
 * (nearest bullet each side) is always at least `gapOpeningWidth(width)`.
 * @param {number} x0 wall start x
 * @param {number} x1 wall end x
 * @param {number} spacing px between bullets
 * @param {number} gapCenter desired gap centre (clamped here)
 * @param {number} width playfield width in px
 * @returns {number[]} bullet x positions, ascending
 */
export function gapWallXs(x0, x1, spacing, gapCenter, width) {
  const center = clampGapCenter(gapCenter, x0, x1, width);
  return sweepWallXs(x0, x1, spacing, center, gapHalfWidthFor(width));
}

/**
 * The ACTUAL open span of a fair wall (the interval between the nearest
 * bullet left of and right of the clamped centre) — the width the
 * telegraph lane must draw.
 * @returns {{left: number, right: number, width: number}}
 */
export function gapWallSpan(x0, x1, spacing, gapCenter, width) {
  const center = clampGapCenter(gapCenter, x0, x1, width);
  return sweepGapSpan(x0, x1, spacing, center, gapHalfWidthFor(width));
}

/**
 * Build one wall of a ping-pong sweep: the gap centre for
 * `volleyIndex` (sweepGapCenter's triangle walk over
 * `volleysPerSweep` walls there and back), clamped, plus the bullets
 * really fired and their actual open span. This is the single function
 * every Warden / Conductor site uses — firing, telegraph lane and tell
 * all call it with the same arguments, so they can never disagree.
 * @param {{volleyIndex: number, x0: number, x1: number, spacing: number,
 *   volleysPerSweep: number, width: number}} o
 * @returns {{center: number, xs: number[],
 *   span: {left: number, right: number, width: number}}}
 */
export function gapWallForVolley({ volleyIndex, x0, x1, spacing,
  volleysPerSweep, width }) {
  const raw = sweepGapCenter(volleyIndex, x0, x1, volleysPerSweep);
  const center = clampGapCenter(raw, x0, x1, width);
  const half = gapHalfWidthFor(width);
  const xs = sweepWallXs(x0, x1, spacing, center, half);
  const span = sweepGapSpan(x0, x1, spacing, center, half);
  return { center, xs, span };
}

/**
 * Ms for a ship to walk from one opening to the next: the centre step
 * minus the slack the opening already gives (opening - hitbox -
 * bulletWidth), at `speed` px/s. Zero when the next opening already
 * covers the ship — the ship need not move at all.
 * @param {{step: number, opening: number, hitbox: number, speed: number}} o
 * @returns {number} travel time in ms (>= 0)
 */
export function gapTravelTimeMs({ step, opening, hitbox, speed }) {
  const needed = Math.max(0, (step ?? 0) - ((opening ?? 0) - (hitbox ?? 0)
    - GAP_BULLET_WIDTH_PX));
  const s = Number.isFinite(speed) && speed > 0 ? speed : 0;
  return s > 0 ? (needed / s) * 1000 : Infinity;
}

/**
 * Whether the ship can cross from one opening to the next in at most
 * `fraction` of the wall interval (the v6-M3 rule, default 85%).
 * @param {{step: number, opening: number, hitbox: number, speed: number,
 *   intervalMs: number, fraction?: number}} o
 * @returns {boolean}
 */
export function gapReachable({ step, opening, hitbox, speed, intervalMs,
  fraction = GAP_REACH_FRACTION }) {
  const budget = fraction * (Number.isFinite(intervalMs) ? intervalMs : 0);
  return gapTravelTimeMs({ step, opening, hitbox, speed }) <= budget;
}
