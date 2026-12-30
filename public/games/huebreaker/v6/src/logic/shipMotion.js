// v6-M3: pure keyboard-ramp + wide-screen speed cap for the ship. No
// Phaser, so it is Node-testable. The frame time is an argument, so the
// ramp behaves the same at 60 and 120 fps; Player.update caps the dt it
// passes in so one slow frame cannot jump the ship.

import { REFERENCE_W } from './playfield.js';

/** Ms to accelerate from rest to full speed. */
export const RAMP_UP_MS = 90;
/** Ms to decelerate from full speed to rest. */
export const RAMP_DOWN_MS = 60;
/** Largest frame dt the ramp ever sees (slow-frame guard). */
export const MAX_FRAME_MS = 50;
/** Ship speed-scale cap (speedScale itself caps at 2 for formations). */
export const SHIP_SPEED_CAP = 1.4;

/**
 * Ship speed multiplier for a playfield width: the `speedScale` curve
 * (`min(cap, sqrt(width / 540))`) but capped at 1.4, so a laptop window
 * no longer gives the starter ~440 px/s. Identical to `speedScale` below
 * the cap (phone widths unchanged). `speedScale` itself is untouched:
 * formation `columnSpacing` still uses its 2x cap.
 * @param {number} width playfield (canvas) width in px
 * @returns {number} multiplier, 1 at 540 px and at most 1.4
 */
export function shipSpeedScale(width) {
  if (!(width > 0)) return 1;
  return Math.min(SHIP_SPEED_CAP, Math.sqrt(width / REFERENCE_W));
}

/**
 * Cap a frame delta (ms) at MAX_FRAME_MS so a hitch cannot move the ship
 * further than a normal fast frame would. Non-finite input reads as the
 * cap; a zero/negative dt passes through unchanged (rampVelocity holds).
 * @param {number} dtMs raw frame delta in ms
 * @param {number} [max=MAX_FRAME_MS]
 * @returns {number} capped dt in ms
 */
export function clampFrameMs(dtMs, max = MAX_FRAME_MS) {
  if (!Number.isFinite(dtMs)) return max;
  return Math.min(dtMs, max);
}

/**
 * One frame of the keyboard ramp: signed horizontal velocity after `dtMs`
 * given the current velocity, the desired direction (`-1`, `0` or `1`)
 * and the ship's full (scaled) speed. Linear ramps: up over RAMP_UP_MS,
 * down over RAMP_DOWN_MS. Reversing drops the old direction's speed at
 * once, then ramps the new way, so turns stay responsive. Never
 * overshoots `maxSpeed`. Hostile input degrades safely (dt <= 0 holds).
 * @param {number} current current signed velocity px/s
 * @param {number} dir desired direction: -1, 0 or 1
 * @param {number} maxSpeed full speed px/s (> 0)
 * @param {number} dtMs elapsed ms since the last frame
 * @returns {number} new signed velocity px/s
 */
export function rampVelocity(current, dir, maxSpeed, dtMs) {
  const max = Number.isFinite(maxSpeed) && maxSpeed > 0 ? maxSpeed : 0;
  const cur = Number.isFinite(current) ? current : 0;
  const dt = Number.isFinite(dtMs) ? dtMs : 0;
  if (max === 0 || dt <= 0) return dt <= 0 ? cur : 0;
  const d = Math.sign(dir);
  if (d === 0) {
    // Stop: shrink toward 0 by max * dt / RAMP_DOWN_MS, never past it.
    const step = (max * dt) / RAMP_DOWN_MS;
    if (cur > 0) return Math.max(0, cur - step);
    if (cur < 0) return Math.min(0, cur + step);
    return 0;
  }
  const target = d * max;
  if (Math.sign(cur) !== 0 && Math.sign(cur) !== d) {
    // Reversal: old direction vanishes at once, then ramp the new way.
    return d * Math.min(max, (max * dt) / RAMP_UP_MS);
  }
  if (Math.abs(cur) >= max) {
    // At (or past) full speed: settle onto max without overshooting.
    const step = (max * dt) / RAMP_DOWN_MS;
    return Math.abs(cur) > max
      ? target + Math.sign(cur - target) * Math.max(0, Math.abs(cur) - max - step)
      : target;
  }
  // Same way (or from rest): ramp up at max / RAMP_UP_MS per ms.
  const step = (max * dt) / RAMP_UP_MS;
  return Math.sign(cur) === d
    ? Math.min(max, cur + d * step)
    : d * Math.min(max, step);
}
