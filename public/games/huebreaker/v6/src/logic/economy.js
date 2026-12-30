// Shard economy rules (v2): drops, values, run totals. Pure and rng-injected
// so tests are deterministic. Drop chance and base value come from
// enemyTypes.js; run upgrades (Scavenger, Wealth) and permanent upgrades
// (Scavenger track) modify them here so the math lives in one place.

import { statsFor, effectiveStats } from './enemyTypes.js';

/**
 * The shard VALUE of a drop when `type` drops one: base shardValue plus
 * the elite bonus (+2) and Wealth's valueBonus. Pure, no rng draw — the
 * one place a drop's value is decided, so a guaranteed drop (Singularity)
 * pays exactly what a rolled drop would have paid.
 * @param {string} type enemy type id
 * @param {object} [mods]
 * @param {number} [mods.valueBonus=0] extra shards per drop (Wealth, additive)
 * @param {boolean} [mods.elite=false] the enemy was an ELITE (v3 M5)
 * @returns {number} shards this drop is worth (>= 1)
 */
export function dropValueFor(type, mods = {}) {
  const safe = mods ?? {};
  const stats = safe.elite === true ? effectiveStats(type, true) : statsFor(type);
  return Math.max(1, stats.shardValue + (safe.valueBonus ?? 0));
}

/**
 * Shards dropped when an enemy of `type` dies.
 * @param {string} type enemy type id
 * @param {() => number} rng uniform [0,1)
 * @param {object} [mods]
 * @param {number} [mods.dropBonus=0] extra drop chance (Scavenger, additive, e.g. 0.1)
 * @param {number} [mods.valueBonus=0] extra shards per drop (Wealth, additive)
 * @param {boolean} [mods.elite=false] the enemy was an ELITE (v3 M5):
 *        dropChance ×1.5 (cap 1) and shardValue +2 on top of the mods
 * @returns {number} shards dropped (0 when nothing drops)
 */
export function rollDrop(type, rng = Math.random, mods = {}) {
  const safe = mods ?? {};
  const elite = safe.elite === true;
  const stats = elite ? effectiveStats(type, true) : statsFor(type);
  const chance = Math.min(1, stats.dropChance + (safe.dropBonus ?? 0));
  if (rng() >= chance) return 0;
  return dropValueFor(type, safe);
}

/**
 * The shared drop resolution for every normal-kill drop: Singularity
 * (`dropAll`) guarantees a drop but at its NORMAL value (type, elite
 * bonus, Wealth included — via dropValueFor), and draws no rng; every
 * other kill rolls once through rollDrop. Callers apply their own
 * post-drop multipliers (Midas shardMul, wave-modifier dropMul) on top.
 * @param {string} type enemy type id
 * @param {() => number} rng uniform [0,1)
 * @param {object} [mods] same mods as rollDrop
 * @param {object} [options]
 * @param {boolean} [options.dropAll=false] Singularity: always drop
 * @returns {number} shards dropped (0 when nothing drops)
 */
export function dropAmount(type, rng = Math.random, mods = {}, options = {}) {
  if (options?.dropAll === true) return dropValueFor(type, mods);
  return rollDrop(type, rng, mods);
}

/**
 * Add a run's earned shards to a balance.
 * @param {number} total
 * @param {number} earned non-negative integer
 * @returns {number} new total
 */
export function addShards(total, earned) {
  const t = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  const e = Number.isFinite(earned) && earned > 0 ? Math.floor(earned) : 0;
  return t + e;
}

/**
 * Can the player afford something?
 * @param {number} balance
 * @param {number} price
 * @returns {boolean}
 */
export function canAfford(balance, price) {
  return Number.isFinite(balance) && balance >= price;
}

/**
 * Spend if affordable: returns null when the balance can't cover the price,
 * otherwise the new balance (the price is never subtracted twice — callers
 * record the purchase themselves).
 * @param {number} balance
 * @param {number} price
 * @returns {number|null} new balance, or null when unaffordable
 */
export function trySpend(balance, price) {
  if (!canAfford(balance, price)) return null;
  return balance - price;
}
