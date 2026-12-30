// v6-M4b: shards picked up directly during a wave shave time off the
// ability cooldown. Pure math — no Phaser — so the clamp / no-op rules can
// be unit-tested in Node. The scene (src/scenes/game/ability.js) applies
// the result to scene.abilityReadyAt and owns the ring/label feedback.
//
// Rules (DESIGN v6-M4):
// - each direct pickup takes SHARD_RECHARGE_MS off the remaining cooldown,
//   whatever the shard's "+N" value says;
// - never past ready (the new readyAt never goes before `now`);
// - already charged => no-op (appliedMs 0, readyAt unchanged).
// Swept shards and HALO Hue Nova shards carry `sweeping: true` on their
// record and never count; see countsAsShardRecharge.

/** Milliseconds of cooldown removed by one direct shard pickup. */
export const SHARD_RECHARGE_MS = 500;

/**
 * Does this shard record count toward ability recharge? Only a pickup the
 * ship collected itself: records swept at wave end and Hue Nova flings
 * both carry `sweeping: true` and are excluded. Hostile records never count.
 * @param {{sweeping?: boolean}|null|undefined} rec a ShardPickups record
 * @returns {boolean}
 */
export function countsAsShardRecharge(rec) {
  return Boolean(rec) && rec.sweeping !== true;
}

/**
 * Apply one shard's recharge to a ready timestamp.
 * @param {number} readyAt current abilityReadyAt (ms, pause-shifted clock)
 * @param {number} now current time on the same clock
 * @param {number} [amountMs=SHARD_RECHARGE_MS] ms to take off
 * @returns {{readyAt: number, appliedMs: number, wasReady: boolean,
 *            finished: boolean}} the new readyAt, how much time was
 *            really taken off (0 when already ready), whether it was
 *            ready before, and whether this pickup finishes the recharge.
 *            Hostile inputs echo readyAt back with appliedMs 0.
 */
export function shardRechargeResult(readyAt, now, amountMs = SHARD_RECHARGE_MS) {
  if (!Number.isFinite(readyAt) || !Number.isFinite(now)) {
    return { readyAt, appliedMs: 0, wasReady: true, finished: false };
  }
  const amount = Number.isFinite(amountMs) && amountMs > 0
    ? amountMs : SHARD_RECHARGE_MS;
  if (now >= readyAt) {
    return { readyAt, appliedMs: 0, wasReady: true, finished: false };
  }
  const next = Math.max(now, readyAt - amount);
  return {
    readyAt: next,
    appliedMs: readyAt - next,
    wasReady: false,
    finished: next <= now,
  };
}

/**
 * Convenience wrapper: just the new readyAt after one shard pickup.
 * @param {number} readyAt current abilityReadyAt
 * @param {number} now current time
 * @param {number} [amountMs=SHARD_RECHARGE_MS] ms to take off
 * @returns {number} the new readyAt (unchanged when already ready)
 */
export function shardRecharge(readyAt, now, amountMs = SHARD_RECHARGE_MS) {
  return shardRechargeResult(readyAt, now, amountMs).readyAt;
}
