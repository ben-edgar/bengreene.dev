// Stuck-enemy safety net (v6-M1): an active enemy at hp <= 0 that is NOT
// inside its normal rebuild window (BINARY 'down', 1.5 s) must never block
// a wave clear. After STUCK_RESCUE_MS of unpaused game time the scene
// rescues it through the normal kill path (combat.rescueStuckEnemy).
// Pure timing rules only — the Game loop feeds the clamped, unpaused frame
// delta (Game.update early-returns while paused), so paused time never
// counts. Unit-tested in tests/stuck.test.js.

/** How long a hp<=0 enemy may sit outside its rebuild window before rescue. */
export const STUCK_RESCUE_MS = 2000;

/**
 * Should this enemy's stuck clock run? Only an active enemy at hp <= 0
 * outside the normal rebuild window ('down' orbs rebuild on their own
 * clock and are never tracked).
 * @param {object} enemy
 * @returns {boolean}
 */
export function tracksStuck(enemy) {
  return Boolean(enemy && enemy.active && enemy.hp <= 0
    && enemy.state !== 'down');
}

/**
 * Advance an enemy's stuck clock by one unpaused frame delta (ms), clamped
 * to >= 0. Resets to 0 whenever the enemy is not trackable (alive again,
 * back in a rebuild window, or gone). Returns the new accumulated value.
 * @param {object} enemy
 * @param {number} dtMs frame delta in ms (already clamped by the caller)
 * @returns {number}
 */
export function advanceStuckT(enemy, dtMs) {
  if (!tracksStuck(enemy)) {
    enemy.stuckT = 0;
    return 0;
  }
  enemy.stuckT = (Number.isFinite(enemy.stuckT) ? enemy.stuckT : 0)
    + Math.max(0, Number.isFinite(dtMs) ? dtMs : 0);
  return enemy.stuckT;
}

/**
 * Is the stuck clock past the rescue threshold?
 * @param {number} stuckT accumulated unpaused ms
 * @param {number} [thresholdMs]
 * @returns {boolean}
 */
export function stuckRescueDue(stuckT, thresholdMs = STUCK_RESCUE_MS) {
  return Number.isFinite(stuckT) && stuckT > thresholdMs;
}

/**
 * One-frame stuck check: advance the clock, and report whether the enemy
 * should be rescued this frame. Non-trackable enemies reset and report false.
 * @param {object} enemy
 * @param {number} dtMs
 * @param {number} [thresholdMs]
 * @returns {boolean}
 */
export function stuckStep(enemy, dtMs, thresholdMs = STUCK_RESCUE_MS) {
  return stuckRescueDue(advanceStuckT(enemy, dtMs), thresholdMs);
}
