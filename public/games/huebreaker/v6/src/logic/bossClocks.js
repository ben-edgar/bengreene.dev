// Boss pause clocks — pure (no Phaser), so the pause shift can be
// unit-tested against every boss kind's state.
//
// Every boss keeps its attack deadlines as raw loop-clock timestamps on
// the boss object (nextFanAt, nextDuelAt, ...), exactly like the scene's
// own stamps. The loop clock keeps running while paused, so on resume
// every one of them must shift forward by the paused duration — otherwise
// a long pause makes every deadline stale and the attacks catch up one
// interval per frame as a burst (v6-M6a). The v3/v4 bosses were listed
// by hand in timeBookkeeping and the v5 bosses were missed.
//
// BOSS_PAUSE_KEYS is the single list of scalar boss stamps; the nested
// clocks (queued volleys, telegraphed events, sweep lanes, loom threads)
// ride the same shift through bossPauseTargets. tests/bossClocks.test.js
// walks every boss kind's state AND scans src/entities/boss*.js +
// Boss.js for *At/*Time/*Until stamps, so a new boss that arms a new
// stamp fails the test until it is listed here.

/**
 * Every scalar loop-clock timestamp kept on a Boss instance. Keys a
 * given boss kind never sets are skipped by shiftTimestamps (non-numeric
 * fields are left untouched), so one list serves all kinds. Includes
 * the derived stamps (flipAt, phaseBeatUntilAt, hueStepAt) and the
 * dt anchors (lastCoilTime, lastLoomTime) — shifting them keeps the
 * swap cross-ramp, phase-beat hold and path advance seamless.
 * @type {readonly string[]}
 */
export const BOSS_PAUSE_KEYS = Object.freeze([
  'enterStartAt', 'fightStartAt',
  'nextVolleyLeftAt', 'nextVolleyRightAt', 'nextRadialAt',
  'nextSweepAt', 'nextColumnsAt', 'shieldCycleAt', 'exposureEndsAt',
  'nextSplitAt', 'nextSpreadAt', 'nextSwapAt',
  'nextFanAt', 'nextSpitAt',
  'nextDuelAt', 'nextBurstAt', 'nextPulseAt', 'nextShuttleAt',
  'phaseBeatUntilAt', 'phaseGlowAt',
  'flipAt', 'hueStepAt', 'lastCoilTime', 'lastLoomTime',
]);

/**
 * The {obj, keys} targets shiftTimestamps shifts for one live boss:
 * the boss object itself plus every nested clock carrier. Missing or
 * empty nested state degrades to the scalar list alone.
 * @param {?object} boss a live Boss instance (null-safe)
 * @returns {Array<{obj: object, keys: string[]}>}
 */
export function bossPauseTargets(boss) {
  if (!boss) return [];
  const targets = [{ obj: boss, keys: [...BOSS_PAUSE_KEYS] }];
  for (const v of boss.volleyQueue ?? []) {
    targets.push({ obj: v, keys: ['nextAt'] });
  }
  if (boss.columnEvent) targets.push({ obj: boss.columnEvent, keys: ['at'] });
  if (boss.shuttleEvent) targets.push({ obj: boss.shuttleEvent, keys: ['at'] });
  for (const lane of boss.sweepLanes ?? []) {
    targets.push({ obj: lane, keys: ['at', 'clearAt'] });
  }
  for (const th of boss.threads ?? []) {
    targets.push({ obj: th, keys: ['regrowAt', 'reweaveAt'] });
  }
  return targets;
}
