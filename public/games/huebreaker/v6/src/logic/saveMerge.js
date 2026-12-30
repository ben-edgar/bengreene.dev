// Save backup + merge (v6-M5, DESIGN "v6"). Older versions on the website
// share SAVE_KEY and their sanitize() keeps only the fields they know, so a
// v4/v3 session that loads and re-saves a v5 save strips the v5 fields
// (new ships, codex, new boss/ship stats). This module is the newest
// version's self-defence, pure and Node-testable:
//
// - saveGame ALSO writes the full save to BACKUP_KEY (save.js), a key no
//   older version touches, preserving ids/fields this build does not know
//   (see mergeUnknownIntoBackup).
// - loadSave reads both keys and merges them (mergeSaves) BEFORE
//   sanitising, so anything an older version dropped comes back. The merged
//   result is then sanitised as before: sanitize drops unknown ids from the
//   RETURNED save (that is fine — the unknowns stay safe on disk, because
//   saveGame overlays onto the raw backup instead of writing its sanitised
//   copy over it). Do not "fix" load by skipping sanitize: the backup on
//   disk is the unknown-preserving copy, load is the known-fields view.
//
// Merge rules (raw objects, no validation beyond hostile-shape guards —
// sanitize runs after):
// - unions: unlockedShips, ownedCosmetics, metEnemies, metBosses,
//   metModifiers, missions.completed (and missions.active), plus any
//   backup-only top-level field;
// - per-id MAXIMUM: kills, perm tiers, stats.bosses / stats.ships, every
//   other numeric stats counter, missions.progress, dailyBests, bestChain;
// - per-id MINIMUM: bossBestTimes (lower = faster = better);
// - shards, highScore and settings come from MAIN (an older version may
//   legitimately have spent shards or changed a setting); a settings key
//   main lacks entirely comes from the backup;
// - equippedShip: main's, unless main shows the starter and the backup's
//   ship is still unlocked after the union, in which case the backup's.
// - a missing/corrupt (null / non-object) backup is ignored; a good
//   backup rescues a missing/corrupt main; both unusable → null.

import { SHIPS, STARTER_SHIP_ID } from './ships.js';
import { PERM_TRACKS, COSMETICS } from './shop.js';
import { KNOWN_MET_IDS } from './callouts.js';
const KNOWN_MET_ID_SET = new Set(KNOWN_MET_IDS);
import { KNOWN_BOSS_CODEX_IDS, KNOWN_KILL_IDS, KNOWN_MODIFIER_IDS } from './codex.js';
import { MISSION_IDS } from './missions.js';
import { BOSS_ROTATION } from './bosses.js';

/** Top-level fields save.js sanitize knows (overlay order for backups). */
export const KNOWN_SAVE_FIELDS = [
  'version', 'shards', 'highScore', 'equippedShip', 'unlockedShips', 'perm',
  'ownedCosmetics', 'equippedCosmetics', 'settings', 'tutorialDone',
  'bestChain', 'metEnemies', 'metBosses', 'metModifiers', 'kills',
  'bossBestTimes', 'stats', 'missions', 'dailyBests',
];
const KNOWN_SAVE_FIELD_SET = new Set(KNOWN_SAVE_FIELDS);

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

/** JSON-ish deep clone of plain objects/arrays; other values pass through. */
function cloneValue(value) {
  if (Array.isArray(value)) return value.map(cloneValue);
  if (isPlainObject(value)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = cloneValue(v);
    return out;
  }
  return value;
}

function asObject(value) {
  return isPlainObject(value) ? value : {};
}

function asList(value) {
  return Array.isArray(value) ? value : [];
}

/** Union of string ids: main order first, then backup-only ids. */
function unionIds(mainRaw, backupRaw) {
  const out = [];
  const seen = new Set();
  for (const list of [mainRaw, backupRaw]) {
    for (const id of asList(list)) {
      if (typeof id === 'string' && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

/** Per-id maximum over finite numbers only; hostile entries are ignored. */
function maxMap(mainRaw, backupRaw) {
  const out = {};
  const keys = new Set([...Object.keys(asObject(mainRaw)), ...Object.keys(asObject(backupRaw))]);
  for (const key of keys) {
    const values = [asObject(mainRaw)[key], asObject(backupRaw)[key]]
      .filter(isFiniteNumber);
    if (values.length > 0) out[key] = Math.max(...values);
  }
  return out;
}

/** Per-id minimum over finite numbers only; hostile entries are ignored. */
function minMap(mainRaw, backupRaw) {
  const out = {};
  const keys = new Set([...Object.keys(asObject(mainRaw)), ...Object.keys(asObject(backupRaw))]);
  for (const key of keys) {
    const values = [asObject(mainRaw)[key], asObject(backupRaw)[key]]
      .filter(isFiniteNumber);
    if (values.length > 0) out[key] = Math.min(...values);
  }
  return out;
}

/** Merge a stats block: numeric scalars max, nested plain objects per-id max. */
function mergeStats(mainRaw, backupRaw) {
  const main = asObject(mainRaw);
  const backup = asObject(backupRaw);
  const out = {};
  const keys = new Set([...Object.keys(main), ...Object.keys(backup)]);
  for (const key of keys) {
    if (isPlainObject(main[key]) || isPlainObject(backup[key])) {
      out[key] = maxMap(main[key], backup[key]);
    } else if (isFiniteNumber(main[key]) && isFiniteNumber(backup[key])) {
      out[key] = Math.max(main[key], backup[key]);
    } else if (isFiniteNumber(main[key])) {
      out[key] = main[key];
    } else if (isFiniteNumber(backup[key])) {
      out[key] = backup[key];
    } else {
      out[key] = cloneValue(main[key] !== undefined ? main[key] : backup[key]);
    }
  }
  return out;
}

/** Merge missions: union active/completed, progress per-id maximum. */
function mergeMissions(mainRaw, backupRaw) {
  const main = asObject(mainRaw);
  const backup = asObject(backupRaw);
  return {
    active: unionIds(main.active, backup.active),
    progress: maxMap(main.progress, backup.progress),
    completed: unionIds(main.completed, backup.completed),
  };
}

/**
 * Merge two raw parsed saves (either may be null / hostile). Returns a new
 * raw-shaped object, or null when neither input is a plain object.
 * @param {*} mainRaw parsed SAVE_KEY JSON (or null)
 * @param {*} backupRaw parsed BACKUP_KEY JSON (or null)
 * @returns {?object} merged raw save (sanitise before trusting it)
 */
export function mergeSaves(mainRaw, backupRaw) {
  const main = isPlainObject(mainRaw) ? mainRaw : null;
  const backup = isPlainObject(backupRaw) ? backupRaw : null;
  if (main === null && backup === null) return null;

  const merged = {};
  // Backup-only top-level fields ride through untouched (future fields a
  // newer version wrote that main's writer dropped).
  if (backup !== null) {
    for (const [key, value] of Object.entries(backup)) {
      if (!KNOWN_SAVE_FIELD_SET.has(key)) merged[key] = cloneValue(value);
    }
  }
  const src = main ?? backup;

  merged.version = isFiniteNumber(main?.version) ? main.version
    : isFiniteNumber(backup?.version) ? backup.version
    : cloneValue(src.version);
  merged.shards = isFiniteNumber(main?.shards) ? main.shards
    : isFiniteNumber(backup?.shards) ? backup.shards
    : cloneValue(src.shards);
  merged.highScore = isFiniteNumber(main?.highScore) ? main.highScore
    : isFiniteNumber(backup?.highScore) ? backup.highScore
    : cloneValue(src.highScore);

  const unlockedShips = main !== null || backup !== null
    ? unionIds(main?.unlockedShips, backup?.unlockedShips) : [];
  merged.unlockedShips = unlockedShips;
  if (main !== null && typeof main.equippedShip === 'string'
    && main.equippedShip !== STARTER_SHIP_ID) {
    merged.equippedShip = main.equippedShip;
  } else if (typeof backup?.equippedShip === 'string'
    && unlockedShips.includes(backup.equippedShip)) {
    merged.equippedShip = backup.equippedShip;
  } else if (typeof main?.equippedShip === 'string') {
    merged.equippedShip = main.equippedShip;
  } else if (typeof backup?.equippedShip === 'string') {
    merged.equippedShip = backup.equippedShip;
  } else {
    merged.equippedShip = STARTER_SHIP_ID;
  }

  merged.perm = maxMap(main?.perm, backup?.perm);
  merged.ownedCosmetics = unionIds(main?.ownedCosmetics, backup?.ownedCosmetics);

  // equippedCosmetics: per category, main's string wins, else backup's.
  const equipped = {};
  const categories = new Set([
    ...Object.keys(asObject(main?.equippedCosmetics)),
    ...Object.keys(asObject(backup?.equippedCosmetics)),
  ]);
  for (const category of categories) {
    const value = asObject(main?.equippedCosmetics)[category]
      ?? asObject(backup?.equippedCosmetics)[category];
    equipped[category] = cloneValue(value);
  }
  merged.equippedCosmetics = equipped;

  // Settings: main wins per key; a key main lacks entirely comes from backup.
  merged.settings = {
    ...cloneValue(asObject(backup?.settings)),
    ...cloneValue(asObject(main?.settings)),
  };
  merged.tutorialDone = typeof main?.tutorialDone === 'boolean' ? main.tutorialDone
    : typeof backup?.tutorialDone === 'boolean' ? backup.tutorialDone
    : cloneValue(src.tutorialDone);
  merged.bestChain = isFiniteNumber(main?.bestChain) && isFiniteNumber(backup?.bestChain)
    ? Math.max(main.bestChain, backup.bestChain)
    : isFiniteNumber(main?.bestChain) ? main.bestChain
    : isFiniteNumber(backup?.bestChain) ? backup.bestChain
    : cloneValue(src.bestChain);

  merged.metEnemies = unionIds(main?.metEnemies, backup?.metEnemies);
  merged.metBosses = unionIds(main?.metBosses, backup?.metBosses);
  merged.metModifiers = unionIds(main?.metModifiers, backup?.metModifiers);
  merged.kills = maxMap(main?.kills, backup?.kills);
  merged.bossBestTimes = minMap(main?.bossBestTimes, backup?.bossBestTimes);
  merged.stats = mergeStats(main?.stats, backup?.stats);
  merged.missions = mergeMissions(main?.missions, backup?.missions);
  merged.dailyBests = maxMap(main?.dailyBests, backup?.dailyBests);
  // Omit scalar fields neither side carried (a bare `{}` merge is fine
  // for sanitize; an explicit `undefined` key is not).
  for (const key of ['version', 'shards', 'highScore', 'tutorialDone', 'bestChain']) {
    if (merged[key] === undefined) delete merged[key];
  }
  return merged;
}

// --- backup preservation (mergeUnknownIntoBackup) ------------------------------

/**
 * Is `id` unknown to this build for its container? Prefers the exported
 * known-id lists; when no list is available, an id absent from the current
 * save's own map/list counts as unknown and is preserved.
 */
function isUnknownId(id, knownSet, currentCollection) {
  if (knownSet) return !knownSet.has(id);
  return !asList(currentCollection).includes(id)
    && !(isPlainObject(currentCollection) && id in currentCollection);
}

/** Overlay current's map onto a clone of existing's, keeping unknown ids. */
function overlayMap(currentRaw, existingRaw, knownSet) {
  const current = asObject(currentRaw);
  const existing = asObject(existingRaw);
  const out = {};
  for (const [key, value] of Object.entries(existing)) {
    if (!(key in current) && isUnknownId(key, knownSet, current)) {
      out[key] = cloneValue(value);
    }
  }
  for (const [key, value] of Object.entries(current)) out[key] = cloneValue(value);
  return out;
}

/** Union current's list with unknown ids from existing's list. */
function overlayList(currentRaw, existingRaw, knownSet) {
  const current = asList(currentRaw).filter((id) => typeof id === 'string');
  const out = [...current];
  for (const id of asList(existingRaw)) {
    if (typeof id === 'string' && !out.includes(id)
      && isUnknownId(id, knownSet, current)) {
      out.push(id);
    }
  }
  return out;
}

const KNOWN_SHIP_IDS = new Set(SHIPS.map((s) => s.id));
const KNOWN_COSMETIC_IDS = new Set(COSMETICS.map((c) => c.id));
const KNOWN_PERM_IDS = new Set(PERM_TRACKS.map((t) => t.id));
const KNOWN_KILL_ID_SET = new Set(KNOWN_KILL_IDS);
const KNOWN_BOSS_ID_SET = new Set(BOSS_ROTATION);
const KNOWN_MISSION_ID_SET = new Set(MISSION_IDS);

/**
 * Build the next BACKUP_KEY payload from the current (sanitised) save and
 * the raw JSON already in the backup: overlay every known field from
 * `currentSave` onto a copy of `existingBackupRaw`, carrying over untouched
 * everything this build does not know — unknown top-level fields, settings
 * keys, ids in lists, and ids inside perm / kills / bossBestTimes /
 * stats.bosses / stats.ships. A missing/corrupt existing backup yields a
 * plain stamped copy of the current save.
 * @param {object} currentSave the save being written
 * @param {*} existingBackupRaw parsed backup JSON (or null / a JSON string)
 * @returns {object} the backup payload to write
 */
export function mergeUnknownIntoBackup(currentSave, existingBackupRaw) {
  let existing = existingBackupRaw;
  if (typeof existing === 'string') {
    try {
      existing = JSON.parse(existing);
    } catch {
      existing = null;
    }
  }
  const current = isPlainObject(currentSave) ? currentSave : {};
  if (!isPlainObject(existing)) {
    return { ...cloneValue(current), version: current.version ?? 3 };
  }

  const out = cloneValue(existing);

  out.version = current.version ?? existing.version;
  out.shards = cloneValue(current.shards);
  out.highScore = cloneValue(current.highScore);
  out.equippedShip = cloneValue(current.equippedShip);
  out.unlockedShips = overlayList(current.unlockedShips, existing.unlockedShips, KNOWN_SHIP_IDS);
  out.perm = overlayMap(current.perm, existing.perm, KNOWN_PERM_IDS);
  out.ownedCosmetics = overlayList(current.ownedCosmetics, existing.ownedCosmetics, KNOWN_COSMETIC_IDS);

  const equipped = { ...cloneValue(asObject(existing.equippedCosmetics)) };
  for (const [category, value] of Object.entries(asObject(current.equippedCosmetics))) {
    equipped[category] = cloneValue(value);
  }
  out.equippedCosmetics = equipped;

  out.settings = {
    ...cloneValue(asObject(existing.settings)),
    ...cloneValue(asObject(current.settings)),
  };
  out.tutorialDone = cloneValue(current.tutorialDone);
  out.bestChain = cloneValue(current.bestChain);
  out.metEnemies = overlayList(current.metEnemies, existing.metEnemies, KNOWN_MET_ID_SET);
  out.metBosses = overlayList(current.metBosses, existing.metBosses, KNOWN_BOSS_CODEX_IDS);
  out.metModifiers = overlayList(current.metModifiers, existing.metModifiers, KNOWN_MODIFIER_IDS);
  out.kills = overlayMap(current.kills, existing.kills, KNOWN_KILL_ID_SET);
  out.bossBestTimes = overlayMap(current.bossBestTimes, existing.bossBestTimes, KNOWN_BOSS_ID_SET);

  const stats = { ...cloneValue(asObject(existing.stats)) };
  for (const [key, value] of Object.entries(asObject(current.stats))) {
    if (key === 'bosses') {
      stats[key] = overlayMap(value, asObject(existing.stats)[key], KNOWN_BOSS_ID_SET);
    } else if (key === 'ships') {
      stats[key] = overlayMap(value, asObject(existing.stats)[key], KNOWN_SHIP_IDS);
    } else {
      stats[key] = cloneValue(value);
    }
  }
  out.stats = stats;

  const missions = { ...cloneValue(asObject(existing.missions)) };
  missions.active = overlayList(current.missions?.active, existing.missions?.active, KNOWN_MISSION_ID_SET);
  missions.progress = overlayMap(current.missions?.progress, existing.missions?.progress, KNOWN_MISSION_ID_SET);
  missions.completed = overlayList(current.missions?.completed, existing.missions?.completed, KNOWN_MISSION_ID_SET);
  out.missions = missions;

  out.dailyBests = overlayMap(current.dailyBests, existing.dailyBests, null);
  return out;
}
