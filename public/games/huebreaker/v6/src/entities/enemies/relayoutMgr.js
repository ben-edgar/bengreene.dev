// Viewport-resize re-projection for the Enemies manager (extracted from
// src/entities/Enemies.js unchanged — M2 split).
import { shapeSlots, slotSpanX, NARROW_PILLAR_WIDTH } from '../../logic/formation.js';
import { playfieldOf, playfieldDisplayWidth } from '../../ui/viewport.js';
import {
  reactionGapMinY, reactionGapSlotMaxY, projectX, clampIntoField,
} from '../../logic/playfield.js';
import {
  SNIPER_FIRST_SHOT_MS, MINER_HOVER_RATIO, MINER_FIRST_DROP_MS,
} from '../../logic/roster.js';
import {
  ENEMY_W, SPACING_Y, TOP_Y, SWAY_AMPLITUDE, DIVE_MARGIN,
} from './constants.js';
import { reprojectDive } from './relayout.js';
import { settleToFormation } from './settle.js';

/**
 * Re-project a pre-diving enemy's waiting target onto the new field
 * (v6-M7(f)): the same projectX + dive-margin clamp relayout applies
 * to mid-dive control points, so a resize during the 350 ms tell does
 * not leave the dive aiming at the old field's coordinates. The
 * tell's own clock and pattern are untouched — this only moves the
 * captured target (and the diver, onto its new slot), never re-aims
 * at the player. Without an old field there is nothing to project
 * from, but the diver still waits in its (recomputed) slot.
 * @param {object} enemy a 'pre-diving' enemy (baseX/baseY already updated)
 * @param {{x: number, width: number}|null} oldField previous playfield rect
 * @param {{x: number, width: number, y: number, height: number}} field current playfield rect
 */
function reprojectPreDive(enemy, oldField, field) {
  if (enemy.preDive && oldField) {
    enemy.preDive.targetX = clampIntoField(
      projectX(enemy.preDive.targetX, oldField, field), field, DIVE_MARGIN);
  }
  enemy.setPosition(enemy.baseX, enemy.baseY);
}

/**
 * Re-place the formation against the CURRENT playfield rect after a
 * viewport resize (v3 M1a, full-width): baseX/baseY (and the sway room)
 * are recomputed from the grid at the NEW width, so settled enemies (and
 * parked kamikazes) glide onto their new slots on the next update.
 * Enemies still flying in or returning snap to their (new) slot — their
 * tweens target the old coordinates, which would otherwise drag them
 * off-field.
 *
 * When the PREVIOUS rect is given, in-flight geometry is re-projected by
 * the rect change (this is what fixes v2's accepted quirks): dive bezier
 * control points, kamikaze linear origins and the enemies' current
 * positions all follow the field so a mid-dive enemy is never stranded
 * off screen.
 * @param {import('../Enemies.js').default} mgr the Enemies manager
 * @param {{x: number, width: number}|null} [oldField] previous playfield
 *        rect (null = first layout, nothing to re-project)
 * @param {{x: number, width: number, y: number, height: number}} [newField]
 *        current playfield rect (defaults to the scene's current field)
 */
export function relayoutFormation(mgr, oldField = null, newField = null) {
  const active = mgr.group.getChildren().filter((e) => e.active);
  if (active.length === 0) return;
  const field = newField ?? playfieldOf(mgr.scene);
  const { rows, cols } = mgr.waveCfg;
  const spacingX = mgr.spacingFor(field.width, cols);
  // v3-M8: same shape-aware slot math as spawnFormation, so a resize keeps
  // wedge/pillar/stagger enemies on their (re-scaled) slots. v5-M5: same
  // reaction-gap clamp and portrait-pillar options as spawnFormation.
  const displayW = playfieldDisplayWidth(mgr.scene);
  const slots = shapeSlots(mgr.waveCfg.shape, rows, cols, spacingX, SPACING_Y, {
    narrow: displayW < NARROW_PILLAR_WIDTH,
    fieldWidth: field.width,
    maxBandY: reactionGapSlotMaxY(field.height, TOP_Y),
  });
  const centerX = field.cx;
  // v5-M5: sway room from the ACTUAL slot span (edge-hugging pillars).
  const formW = slotSpanX(slots) + ENEMY_W;
  const swayRoom = Math.max(0, Math.min(
    SWAY_AMPLITUDE, (field.width - 24 - formW) / 2));
  for (const enemy of active) {
    const slot = slots[enemy.slotIndex];
    if (!slot && enemy.squad) {
      // v5-M3 squad member: its slot lives in the row BELOW the grid (the
      // base slots array does not reach it) — re-project the squad row the
      // same way spawnSquad placed it.
      const squadSpacing = mgr.spacingFor(field.width, enemy.squadCols);
      const squadFormW = (enemy.squadCols - 1) * squadSpacing + ENEMY_W;
      enemy.baseX = centerX + (enemy.slotCol
        - Math.floor((cols - enemy.squadCols) / 2)
        - (enemy.squadCols - 1) / 2) * squadSpacing;
      // v5-M5: the squad row respects the reaction gap, same as spawnSquad.
      enemy.baseY = field.y + Math.min(
        TOP_Y + rows * SPACING_Y, reactionGapMinY(field.height));
      enemy.swayAmplitude = Math.max(0, Math.min(
        SWAY_AMPLITUDE, (field.width - 24 - squadFormW) / 2));
      if (enemy.state === 'entering' || enemy.state === 'returning') {
        // Same snap rule as the grid: the tween targets the OLD slot.
        mgr.scene.tweens.killTweensOf(enemy);
        enemy.flyInTween = null;
        enemy.setPosition(enemy.baseX, enemy.baseY);
        // v6-M1: through the shared guard (never settle over 'down').
        if (settleToFormation(enemy, mgr.scene.time.now)
          && enemy.behavior === 'sniper') {
          enemy.nextShotAt = enemy.settleTimeMs + SNIPER_FIRST_SHOT_MS;
        }
      } else if (enemy.state === 'pre-diving') {
        // v6-M7(f): same as the grid branch below — re-project the
        // waiting target and wait in the new slot.
        reprojectPreDive(enemy, oldField, field);
      } else if (enemy.state === 'down') {
        // v6-M1: a downed orb keeps its rebuild clock, but its fly-in
        // tween must not drag it to the OLD slot — stop it and snap to
        // the new one so the rebuild lands there.
        mgr.scene.tweens.killTweensOf(enemy);
        enemy.flyInTween = null;
        enemy.setPosition(enemy.baseX, enemy.baseY);
      }
      continue;
    }
    if (slot) {
      enemy.baseX = centerX + slot.x;
      enemy.baseY = field.y + TOP_Y + slot.y;
      enemy.swayAmplitude = swayRoom;
      // Miners (v3 M5) hover ABOVE the grid: their baseY is the hover line,
      // not the slot row, once they've left for it.
      if (enemy.behavior === 'miner'
        && (enemy.state === 'hovering' || enemy.state === 'flying-to-hover')) {
        enemy.baseY = field.y + field.height * MINER_HOVER_RATIO;
        enemy.hoverY = enemy.baseY;
      }
    }
    if (slot && enemy.state === 'down') {
      // v6-M1: keep the rebuild clock, but stop the fly-in tween from
      // dragging the orb to the OLD slot — snap onto the new one so the
      // rebuild lands there (the state stays 'down' until it rebuilds).
      mgr.scene.tweens.killTweensOf(enemy);
      enemy.flyInTween = null;
      enemy.setPosition(enemy.baseX, enemy.baseY);
    } else if (slot && enemy.state === 'pre-diving') {
      // v6-M7(f): the 350 ms tell hangs the diver in place, so a resize
      // during it left both the diver and preDive.targetX in the OLD
      // field. Re-project the waiting target (no re-aim: the launch
      // still uses this captured target, just on the new field) and
      // snap the diver onto its new slot.
      reprojectPreDive(enemy, oldField, field);
    } else if (enemy.state === 'diving' && enemy.dive && oldField) {
      // v3 M1a resize safety (fixes v2's mid-dive quirk): re-project the
      // bezier control points / kamikaze origin by the rect change, then
      // snap the enemy onto the re-projected curve at its current progress
      // so it never sits off the new field. Checked BEFORE the slot lookup
      // so splitlings (slotIndex -1, no slot) are re-projected too.
      reprojectDive(mgr, enemy, oldField, field);
    } else if (slot
      && (enemy.state === 'entering' || enemy.state === 'returning')) {
      // The in-flight tween targets the OLD slot: stop it and snap to the
      // new one (settleTimeMs restarts the sway ramp so it glides in).
      mgr.scene.tweens.killTweensOf(enemy);
      enemy.flyInTween = null;
      enemy.setPosition(enemy.baseX, enemy.baseY);
      // v6-M1: through the shared guard (never settle over 'down').
      if (settleToFormation(enemy, mgr.scene.time.now)
        && enemy.behavior === 'sniper') {
        // Snipers re-arm their shot clock when snapped onto a new slot.
        enemy.nextShotAt = enemy.settleTimeMs + SNIPER_FIRST_SHOT_MS;
      }
    } else if (slot && enemy.state === 'formation'
      && enemy.behavior === 'kamikaze') {
      // Parked kamikazes skip the sway in update(), so nothing else would
      // rewrite their x: snap them onto the new baseX here, or they would
      // keep a stale x and launch their dive from the old field position.
      enemy.x = enemy.baseX;
      enemy.y = enemy.baseY;
    } else if (slot && enemy.state === 'hovering'
      && enemy.behavior === 'miner') {
      // Hovering miners rewrite their x from baseX + sway every frame, but
      // their y is a fixed hover line: snap onto the new one.
      enemy.y = enemy.baseY;
    } else if (slot && enemy.state === 'flying-to-hover'
      && enemy.behavior === 'miner') {
      // The fly-to-hover tween targets the OLD hover line (baseY was
      // re-projected above): kill it and snap onto the new line, then land
      // in exactly the state the tween's onComplete would have produced
      // (hovering, sway clock reset, drop clock re-armed) — otherwise the
      // dead tween would strand the miner mid-transit forever.
      mgr.scene.tweens.killTweensOf(enemy);
      enemy.y = enemy.baseY;
      enemy.state = 'hovering';
      enemy.hoverT = 0;
      enemy.nextDropAt = mgr.scene.time.now + MINER_FIRST_DROP_MS;
    }
    // Other 'formation' enemies (divers, snipers, tanks, splitters) are
    // repositioned from baseX + sway on the next update.
  }
}
