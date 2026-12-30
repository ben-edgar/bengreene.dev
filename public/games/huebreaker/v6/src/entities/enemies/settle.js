// The ONE place an enemy settles into 'formation' (v6-M1). Every settle
// path — fly-in, rebuild, pre-dive, fly-home return and resize re-layout —
// goes through here so none of them can overwrite 'down': a BINARY orb
// downed mid fly-in must keep its rebuild clock (behavior.js ticks it
// only in 'down'); the tween may carry it to its slot, but settling must
// never resurrect it as a hp-0 formation enemy. Callers that also arm
// clocks on settling (sniper / weaver / miner) check the return value:
// on a 'down' guard they must skip their arming too, and the rebuild
// path (which legitimately transitions down -> formation) passes
// { force: true }.

/**
 * Settle an enemy into its formation slot.
 * @param {object} enemy the sprite (active, with state / settleTimeMs / swayT)
 * @param {number} now scene time in ms
 * @param {{force?: boolean}} [opts] force=true only for the rebuild
 *        transition out of 'down'; every other settle leaves 'down' alone
 * @returns {boolean} true when settled, false when the guard refused
 */
export function settleToFormation(enemy, now, opts = {}) {
  if (!enemy || !enemy.active) return false;
  if (enemy.state === 'down' && !opts.force) return false;
  enemy.state = 'formation';
  enemy.settleTimeMs = now;
  enemy.swayT = 0;
  return true;
}
