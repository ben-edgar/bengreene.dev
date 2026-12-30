// v6-M2 lift-to-flip decision: pure, no Phaser. Lifting the finger that
// steers the ship flips hue through the same onFlip handler as the ◆
// button (one lift = exactly one flip). The three state checks that are
// lift-only — respawn gap, WAVE intro, run over — live here (and, as a
// second gate, in the lift branch of src/scenes/game/input.js); the flip
// button itself keeps ignoring them.

/**
 * Should lifting this pointer flip hue?
 * @param {{isSteeringPointer?: boolean, wasCanceled?: boolean,
 *          gamePaused?: boolean, upgradeScreen?: unknown,
 *          playerDead?: boolean,
 *          respawnSince?: number|null, waveCardStart?: number|null,
 *          stoppingAt?: number|null}|null|undefined} ctx
 * @returns {boolean}
 */
export function shouldFlipOnLift(ctx) {
  if (!ctx) return false;
  if (ctx.isSteeringPointer !== true) return false; // second finger / button
  if (ctx.wasCanceled === true) return false; // touchcancel: stop, don't flip
  if (ctx.gamePaused) return false;
  if (ctx.upgradeScreen) return false;
  if (ctx.playerDead) return false;
  if (ctx.respawnSince !== null && ctx.respawnSince !== undefined) return false;
  if (ctx.waveCardStart !== null && ctx.waveCardStart !== undefined) return false;
  if (ctx.stoppingAt !== null && ctx.stoppingAt !== undefined) return false;
  return true;
}
