# Overnight run 6: HUEBREAKER v6

You are running UNATTENDED overnight. Nobody can answer questions or approve
anything until morning. Make sensible decisions yourself, write the important
ones down in `PROGRESS.md`, and keep going. Follow `AGENTS.md` at all times:
it has the tech rules, the test tools, the definition of done, how to use
subagents, and the save rules ("Saves are sacred").

HUEBREAKER v5 is built, merged, and live. Friends are playing it: they like the
new levels and enemies, and they hit one bug that ends runs. You are the only
one who writes the game's code tonight (see "Who writes the code" in
`README.md`). In this order, most important first:

1. Fix the enemy that can't be killed and blocks the wave (M1). It has been
   reported twice and it ruins the run it happens in.
2. Act on the playtest: lift your finger to flip hue on phones (M2), smoother
   ship movement and fair gaps in bullet walls (M3), and an ability and shards
   that matter during the wave, with shards that pay what they show (M4).
3. Stop older versions on the website from wiping newer progress (M5).
4. Fix six bugs found in review (M6, M7).

Don't tone down the new levels or enemies: no lower enemy counts, HP, speeds
or fire rates. The only thing that gets easier is the width of the gaps M3
names.

Read the top of `PROGRESS.md`, `README.md` and `DESIGN.md` to learn what
exists, and build on what is there instead of redoing it. Hue matching stays
the core rule.

`OVERNIGHT-v7.md` is the next run. Don't start anything in it tonight, even if
you finish early.

## Rules for every milestone tonight

- **Order matters.** v5 took about 30 hours, and tonight's model writes more
  slowly, so the run may end before the list does. Finish, commit and push each
  milestone before starting the next, and never skip ahead to an easier one.
  The stuck rule in `AGENTS.md` (3 failed attempts, then write it up and move
  on) is the only reason to leave a milestone unfinished.
- **Every fix needs a test that fails before it and passes after.** The worker
  writes the test first, runs it on the unfixed code, and puts the failing
  result line in its report, then the passing one. A test that already passes
  before the fix proves nothing: rewrite it. Update any existing check that
  asserted the old behavior on purpose; never weaken one to make it pass.
- **Saves are sacred.** Follow `AGENTS.md` "Saves are sacred". M5 adds a
  second storage key on purpose; that is the one exception to "no new save
  key" tonight, and `SAVE_KEY` itself never changes. `tests/saveCompat.test.js`
  must load both `save-v4.json` and `save-v5.json` with nothing lost at every
  commit.
- **Test scope** (`AGENTS.md` definition of done, item 3): each milestone
  runs all unit tests plus the related e2e specs, generously chosen. Tonight's
  checkpoints (the orchestrator runs the full suite) are after M3 and M5, and in
  Final QA; they replace "after every third milestone". Always give a
  full-suite bash call `"timeout": 3600`.
- **`FULL SUITE RECOMMENDED` will come up** for M2, M3, M4, M5 and M7, because
  they touch files many specs depend on. Workers and reviewers run the specs it
  lists and stop there. You, the orchestrator, run the full suite once, when
  the milestone is reviewed and ready to commit. At a checkpoint that is the
  same single run, not a second one, and M7 uses Final QA's run instead of its
  own. Don't run other subagents during a full suite: the timing specs flake
  under load.
- **Big files:** `Boss.js`, `bosses.js`, `behavior.js`, `Game.js`,
  `upgrades.js`, `save.js` and others were over 500 lines before tonight. Don't
  split existing files; that's a risk with no gain for players. Put new rules
  in small new modules under `src/logic/` and keep the edits in big files small.
- **Line numbers in this file are from the v5 code** and drift as you edit.
  Find the code by the function names.
- **Phones count as much as desktop.** Check every change at 390×844 as well
  as desktop and phone-landscape (844×390).
- **Every new sound** respects the MUSIC and SFX sliders and mute, and every
  new flash respects Reduced Flashing.
- **Original only**: our own names, looks, sounds and patterns (see `AGENTS.md`).
- Big milestones (M2, M3, M4, M5) get split into several worker tasks; each task
  still goes worker → reviewer → worker.

## Step 0: Branch and baseline

- Check `git branch --show-current` says `overnight-v6`. If not,
  `git switch overnight-v6` (it already exists on origin).
- `git push -u origin overnight-v6`, then `git push` after every milestone
  commit. Never push to `main`.
- Run the full suite once as a baseline (`node --test tests/` and the full
  e2e suite, `"timeout": 3600`) and write the result in `PROGRESS.md`, so you
  know about any failure that was there before tonight.

## Step 1: Design (do this yourself)

Add a "v6" section to `DESIGN.md` with:

- the lift-to-flip rules (M2);
- the ship's speed cap and ramp times, and the gap rule with its numbers for
  each attack (M3);
- the ability recharge and shard rules, what each shard pays, and the exact How
  to Play, Magnet and Magnetism text (M4);
- the save backup format and merge rules (M5).

Numbers and text go in data tables in `src/logic/`. Keep it to about a page:
the milestones below already hold the decisions. Commit and push: "v6 design".

## Step 2: Milestones, in order

Each one uses worker → reviewer → worker, adds unit tests and `tests/e2e/`
specs, and its tests must pass (at the scope above) before the commit.

### M1. An enemy that can't be killed and blocks the wave

Players reported it twice, on waves 7 and 8: one faded orb stays on screen,
shots go through it, and the wave never ends. It has been reproduced and the
cause is known.

**Cause.** A BINARY orb hit while it is still flying in goes to state `'down'`
with hp 0 and alpha 0.35 (`damageEnemy` in `src/scenes/game/combat.js`). Its
fly-in tween keeps running. When the tween ends, its `onComplete` in
`src/entities/enemies/behavior.js` (around line 214) sets
`state = 'formation'` without looking. The 1.5 s rebuild clock only runs in
`'down'`, and hits on hp 0 are ignored, so the orb can never rebuild or die.

- Fix the cause: the tween may still carry the orb to its slot, but settling
  must never overwrite `'down'`. The rebuild must then end as it does today for
  a settled orb: in its slot, hp 1, alpha 1, state `'formation'`, and swaying.
- Check every other place that sets `'formation'` for the same mistake: the
  fly-in, the rebuild and the pre-dive code in `behavior.js`, `beginReturn` in
  `maneuvers.js` (around line 320), and both places in `relayoutMgr.js`. As the
  code stands, BINARY orbs never dive, and `relayoutMgr.js` only settles orbs
  that are entering or returning, so no other path causes the bug today. Put
  the check in one small shared helper anyway, so a new enemy can't bring it
  back.
- A resize while an orb is down leaves the old tween running and doesn't move
  the orb to its new slot. After the fix it must rebuild in the new slot.
- **Safety net.** An enemy at 0 hp must never block a wave clear. If an active
  enemy has hp 0 or less and isn't inside its normal rebuild window for more
  than about 2 s of game time, remove it through the normal kill path, so score
  and pair links stay right. The normal 1.5 s rebuild must be untouched, and
  time spent paused must not count. Count each rescue in `scene.stuckRescues`.

Tests (e2e; `tests/e2e/m7-enemies.json` shows the seams):

- **Hit the orb while it is moving.** Each enemy waits above the screen, then
  flies in for 900 ms. An orb hit during the wait often rebuilds before its
  tween ends, so a test that hits too early passes without the fix. Load
  `?scene=Game&wave=7&seed=3&god=1&tutorial=0`, wait until a binary has
  `state === 'entering'` and `y` between `baseY - 110` and `baseY - 4`, and hit
  that one with `scene.debugHitType('binary', 9, e => e === orb)`.
- Cover: hit while flying in, partner left alive (the orb rebuilds, can be
  killed, the wave clears); hit while flying in, partner then killed (both die,
  the wave clears); a resize while it's down.
- All three also check `scene.stuckRescues === 0`, or the net could hide a
  broken fix. A separate test forces the bad state (hp 0, `'formation'`) and
  checks that the net clears it, that the wave ends and the count is 1.

### M2. Lift to flip on phones

On touch, lifting the finger that steers the ship flips the hue. The flip
button stays, so you can also flip without lifting.

- The steering code is `onDown`, `onMove` and `onUp` in
  `src/ui/touchControls.js`. The lift calls the same `onFlip` handler as the
  button (`src/scenes/game/input.js`), so every upgrade that reacts to flips
  works. A quick tap in the drag zone counts too. One lift is exactly one flip.
- **No flip when:** the lift is from a button or from a second finger; the
  system cancelled the touch; the game is paused, on the upgrade card screen,
  in the short gap between the last kill and the cards, or showing the WAVE
  intro (the world is frozen then); the player is dead; or the run is over.
  `onFlip` checks paused, cards and dead today. For lifts only, also check the
  gap (`scene.respawnSince !== null`), the WAVE intro
  (`scene.waveCardStart !== null`) and game over (`scene.stoppingAt !== null`).
  Leave the flip button as it is.
- **Cancelled touches look like normal lifts.** Phaser sends a cancelled touch
  as a plain `pointerup` with `pointer.wasCanceled === true`. Check that flag.
  The ship still stops steering and firing.
- **Taps that close a screen.** Cards and the pause menu act on `pointerdown`
  and are already gone when the scene's own `pointerdown` handler runs, so
  tapping a card or RESUME can start a steering touch, and its lift would flip.
  The scene handler's second argument (`currentlyOver`) lists what was under the
  finger before anything closed: use it instead of testing again.
- A finger held down when the wave ends, the game pauses or the ship dies, and
  lifted during that, doesn't flip, and the next touch steers normally. A
  finger that goes down during the WAVE intro and lifts in play flips once.
- `pointerupoutside` (lifting off the canvas) counts as a lift.
- Text: in `src/logic/howto.js` the touch line becomes
  `LIFT FINGER / TAP ◆  FLIP HUE` (two spaces, so it lines up with the other
  lines). The tutorial's third hint is one text for every device
  (`src/logic/tutorial.js`, "MATCH THE HUE! X / TAP THE HUE CHIP"): give touch
  its own, for example "MATCH THE HUE! LIFT TO FLIP" (40 characters at most). A
  player's first drag already completes hints 1 and 2, so that same lift
  completes hint 3: make sure hint 3 has been on screen for about a second
  before a flip completes it, so it can be read.

Tests: e2e with real touches at 390×844 and 844×390, one check for each rule
above, counting flips. `play.mjs` has one-finger `tap` and `drag`; for a second
finger and for a cancelled touch, use an `eval` step that dispatches
`TouchEvent`s (`touchstart`, `touchend`, `touchcancel`) on the canvas. Existing
specs that tap or drag in the Game now flip on the lift, so some hue checks may
need updating: look at `touch`, `tutorial-ability`, `m11-tutorial`,
`playthrough`, `fullwidth`, `mobile`, `coords`, `m13-recap`, `m14-codex` and
`ships`.

### M3. Smoother movement and fair gaps

A friend's words: movement feels jerky and abrupt, and "I'd move myself into a
bullet that I thought would already be past me". They also said the Warden's
gap is so narrow that one key press overshoots it.

**a. Ramp the keyboard movement.** `Player.update` (`src/entities/Player.js`)
sets full speed on the first frame.

- Speed up to full over about 90 ms and stop over about 60 ms. Reversing must
  feel responsive: drop the old direction's speed at once, then ramp up the new
  way.
- Put the math in a pure function in a new `src/logic/shipMotion.js`, with the
  frame time as an argument, so it behaves the same at 60 and 120 frames per
  second. `Player.update(time, bullets)` gets no frame time today: pass it in,
  and cap it so a slow frame can't jump the ship. Death and respawn reset the
  speed to 0.
- Touch steering stays direct (the ship follows the finger), and the demo
  autopilot gets the new cap from (b) but no ramp.

**b. Cap the speed boost on wide screens.** `moveSpeed()` multiplies by
`speedScale(width)`, up to 2×, so the starter ship does about 440 px/s in a
laptop window. Add `shipSpeedScale(width)`, the same curve capped at 1.4, in
`shipMotion.js`, and use it for the ship. Leave `speedScale` alone: the
formation spacing (`columnSpacing`) uses it and must not change. Check anything
else that calls `moveSpeed()` (the banking uses it as its maximum).

**c. The Warden's wall** (`src/logic/bosses.js`: `spacing: 52`,
`gapHalfWidth: 34`). Most openings are 104 px between bullet centers, which
leaves 58 px of slack for a 32 px ship, and they shrink to 34–85 px at the
field edges. The widest hitbox is ANVIL's at 60 px (then BULWARK's at 53 px),
and ANVIL physically doesn't fit through some of the walls. Bullets are 14 px
wide.

- **The gap rule.** Every opening is at least `170 × shipSpeedScale(width)` px
  between bullet centers (170 on a phone in portrait, 238 on a wide screen),
  measured on the bullets that are really fired, at every wall and field width.
- To get it: leave out bullets closer than half that width to the gap center,
  and keep the center at least half that width inside both ends of the wall, so
  the edge walls are just as wide.
- **It must stay reachable.** The gap moves between walls. For the slowest ship
  (ANVIL, 170 px/s before the boost), check that it can cross from one opening
  to the next in at most 85% of the time between walls:
  `(step − (opening − hitbox − 14)) / speed`. If it can't, use more walls per
  crossing so the gap moves less each time (`volleysPerSweep` counts there and
  back; 8 works for both bosses at every width up to 3440 px, today's 6 for the
  Warden up to about 3300 px). Don't raise the speed cap for this.
- The gold lane must match the real opening. The gap is worked out in three
  places in `src/entities/Boss.js` (`runWardenAttacks`, `openSweepLane`,
  `drawSweepLanes`): make all three use one shared function.

**d. The same problem elsewhere.** These have been checked and need the fix:

- **THE CONDUCTOR's curtain** (`fireConductorCurtain` in
  `src/entities/bossConductor.js`; spacing 54, `gapHalfWidth: 38`) has the same
  edge problem, down to 38 px, and its marked lane is always 76 px wide instead
  of the real opening. Give it the same gap rule, the same shared function, a
  lane that matches, and the same reachability check. Its walls-per-crossing
  number is a bare `4` in two places (the tell and the curtain): make it one
  named value. The gap moves half the field per wall and walls come about 3.6 s
  apart, so with the lower speed cap ANVIL can't make it from about 2075 px
  wide, which a phone in landscape reaches, unless the gap moves less each
  time.
- **WEAVER's curtain** (`src/logic/v5enemies.js`): `WEAVER_MIN_GAP_PX` (64)
  sets both how many bullets it has and the gap, and ANVIL doesn't fit through
  some curtains up to about 960 px wide, phones in portrait included. Add a
  separate gap constant of about 130 px, scaled by `shipSpeedScale(width)`, and
  leave the bullet count and spacing as they are, so the enemy stays as
  dangerous. Correct the comment that calls the Bulwark the widest ship.
- The Warden's falling columns and the Eclipse, Mirror and Loom rings leave
  enough room; leave them alone.

Tests: unit tests for the ramp (a 100 ms tap at full boost moves the starter
ship at most about 35 px; today it is 44 px in a laptop window and 52 px at the
full 2× boost), its frame-rate independence, and the cap. For the Warden and
CONDUCTOR, loop over field widths from 540 to 3440 px, every wall of a full
crossing and every ship's real hitbox and speed: check the opening and the
reachability. For WEAVER, check the opening over the same widths. e2e: a short
key press moves the ship a little and it stops, a reversal works, and the drawn
lane equals the real opening in a Warden fight. Update the existing tests that
pin the old numbers. Screenshot a Warden wall and a CONDUCTOR curtain at all
three sizes, with the gap at the edge and in the middle.

Checkpoint after this milestone: full suite.

### M4. The ability is ready every wave, and shards matter during the wave

**a. The ability recharges at every wave.** Every ship's ability (Z, or ✦ on
touch) is fully charged when a wave starts. `startWave` in
`src/scenes/game/wave.js` already refills Aegis there; set
`scene.abilityReadyAt` to now in the same place.

- The ready chime plays once per use. If the ability was already charged, the
  new wave must not chime again; if it was still charging, it chimes once
  (`abilityChargeArmed` in `src/scenes/game/ability.js` already works like this;
  test it).
- The tutorial's ability hint waits until the ability is ready, during wave 1.
  Check that it still shows, still completes when the ability is used, and that
  nothing is left hanging if wave 2 starts first.

**b. Shards picked up during the wave charge the ability.** A friend said: "I am
not sure if it matters if I pick up shards or not, or why the shard radius
increasing is good? If I get them all at the end of the round anyway." Keep the
sweep at the end of the wave: swept shards still pay in full.

- New: each shard the ship picks up itself during the wave takes 0.5 s off the
  ability's remaining cooldown. That is per shard on screen, whatever its "+N"
  says. It never goes past ready, and does nothing when already charged.
- Swept shards don't count, and neither do the shards HALO's Hue Nova throws at
  the ship (its own ability would recharge itself). Both already have
  `sweeping: true` in `src/entities/ShardPickups.js`, so only a pickup without
  it counts.
- Show it on the ability ring: the arc jumps forward with a small gold tick or
  "−0.5s" beside it, on the HUD readout and on the ✦ button. Keep it small, cap
  how many show at once, no flash, and only when time was really taken off.
- If a shard finishes the recharge, the normal ready chime plays, once.

**c. A shard pays what it shows.** Today a shard that pops up "+4" pays 1:
`collect` in `src/entities/ShardPickups.js` adds 1 to `this.collected` whatever
`rec.value` is, and the HUD, the card-screen balance and the bank all read that
number. So Wealth, Midas Touch, elites, tanks and the Shard Rush and Iron Rain
waves pay nothing extra.

- Add the shard's value instead of 1. Check everything that reads it: the HUD
  counter, rerolls and locks, Quit to Hangar, Game Over, the saved total and the
  "collect shards" mission.
- **Singularity** has the same problem from the other side. It promises that
  every enemy drops a shard, but its branch (`eff.dropAll` in
  `src/scenes/game/combat.js`, once for a normal kill and once for a BINARY
  partner) also sets every drop to 1, so after this fix it would pay less than
  not having it. With Singularity every enemy drops, at its normal value: type,
  elite bonus and Wealth included. Use one shared function for both places.
- Boss payouts, Greed and Hue Nova shards are worth 1 each and don't change.
- Without upgrades, killing everything through wave 10 goes from about 85 shards
  to about 138, inside DESIGN's target of 90 to 140. The design always counted
  the values, so don't change drop chances, shard values or prices to make up
  for it.

**d. Explain it.**

- How to Play (`src/logic/howto.js`) has no room for more lines: on desktop the
  page already ends right above the TUTORIAL button. Replace the two lines that
  list the v5 ships' abilities ("NEW: LANCET…", "ECHO REWINDS…"; Ship Select
  already shows them) with two lines of at most 55 characters each, for example
  "GRAB SHARDS MID-WAVE: EACH ONE CUTS 0.5S OFF YOUR" / "ABILITY'S RECHARGE. IT
  ALSO REFILLS EVERY WAVE."
- The Magnet card (`src/logic/upgrades.js`: `desc` and every `levelDescs` entry)
  and the Magnetism upgrade in the Hangar (`src/logic/shop.js`) say why reach
  helps: more shards during the wave means the ability is back sooner. The
  Hangar line is one short line of small text, so check that it fits at 390×844.

Tests: unit tests for the recharge math and for the drop value with and without
Singularity, Wealth and an elite. e2e: use the ability, clear the wave, it's
ready when the next one starts, for the starter ship and for ANVIL (the longest
cooldown, 20 s), with exactly one chime; a direct pickup takes off 0.5 s; a
swept shard and a Hue Nova shard don't; a pickup while charged changes nothing;
a shard worth 4 (`scene.shardPickups.spawn(x, y, 4)`) adds 4 to the HUD, picked
up or swept, still takes off only 0.5 s, and the 4 reach the save after Game
Over. Look at How to Play, the card and the Hangar at all three sizes.

### M5. Older versions must not wipe newer progress

The website plays every version (v1 to v5, soon v6) on one origin, and they
all share `huebreaker.save.v2`. v5 added fields without bumping
`SAVE_VERSION`, so v4 (and v3) read a v5 save as their own: their `sanitize()`
keeps only the fields they know, and their next save writes that back. A
review proved it with v4's code: play v5, then finish a run, change a setting
or buy something in v4, then open v5 again, and these are gone:

- `unlockedShips` loses LANCET, MOTH, ANVIL, ECHO and HALO (5,300 shards of
  ships; the shards stay spent), and `equippedShip` resets to Whisper.
- `metEnemies` loses binary, bastion, lancer and weaver; `metBosses`,
  `metModifiers`, `bossBestTimes` and every `kills` count reset to empty.
- `stats.bosses` for the five new bosses and `stats.ships` for the five new
  ships go to zero.

Older versions can't be changed, so the newest version has to protect itself:

- **A backup key.** Every time the game saves, also write the full save to a
  second key that older versions never touch, e.g. `huebreaker.save.backup`
  (same JSON). `SAVE_KEY` stays exactly as it is, and the main key is still
  written exactly as today, so older versions keep working.
- **Merge on load.** When loading, read both keys and merge them, so anything
  an older version dropped comes back:
  - union of `unlockedShips`, `ownedCosmetics`, `metEnemies`, `metBosses`,
    `metModifiers`, missions done, and any other "owned" or "met" list;
  - per-id maximum for kill counts, stats counters and perm tiers;
  - per-id minimum for `bossBestTimes`;
  - `equippedShip`: if the main key shows the starter ship but the backup's
    ship is still unlocked after the merge, restore the backup's choice;
  - shards, high score and settings come from the main key, because an
    older version may have legitimately spent shards or changed a setting
    since the backup was written. A setting the main key doesn't have at all
    (an older version dropped it) comes from the backup. Note these rules in
    DESIGN.
  - A missing, empty or corrupt backup is simply ignored; a missing or corrupt
    main key with a good backup loads the backup.
- **Keep what this version doesn't know.** v6 will be the older version one
  day: v7 adds a ghost trace and key bindings to the same save. v6's `sanitize`
  drops unknown fields, so if v6 wrote its own sanitized save over the backup,
  it would wipe v7's progress from both keys. When writing the backup, start
  from the raw JSON already in it and carry over untouched everything v6
  doesn't know: top-level fields, settings keys, ids in lists, and ids inside
  `perm`, `kills`, `bossBestTimes`, `stats.bosses` and `stats.ships`. Unit
  test: a backup with an extra top-level field, an extra settings key, an
  unknown ship id and an unknown `perm` track still has all four after v6 loads
  and saves. `saveGame`'s refusal to write over a higher version applies to the
  backup key too.
- Keep the merge pure (`src/logic/`) with unit tests for each rule above, and
  build a test that reproduces the review: load `save-v5.json`, load and save
  it with a copy of v4's code (`src/logic/save.js` and everything it imports,
  taken with `git show acb0d6e:<path>` into `tests/fixtures/v4/`; it must not
  import the live modules, which know the v5 ids and would hide the bug), then
  check the merge with the backup restores every field listed above.
- e2e: seed both keys as a v4 session would leave them (main key stripped,
  backup full) and check Hangar, Ship Select and the Codex show the five new
  ships, the equipped ship, the met lists and the kill counts.
- This also protects any field v6 or a later version adds from v5, which drops
  unknown fields the same way. Data a v4 session already wiped before tonight
  can't come back; say so in the morning summary.

Checkpoint after this milestone: full suite.

### M6. Four pause and menu bugs (fix all four before moving on)

**a. Pausing in a new boss fight fires a burst of shots on resume.** In
`src/scenes/game/pause.js` (around line 421), the pause bookkeeping shifts
only the v3/v4 boss timers. The v5 bosses' attack clocks are never shifted:
COIL SERPENT `nextFanAt`/`nextSpitAt` (`bossCoil.js`), MIRROR SENTINEL
`nextFanAt` (`bossMirror.js`), ECLIPSE `nextDuelAt`/`nextBurstAt`/
`nextPulseAt` (`bossEclipse.js`), THE LOOM `nextPulseAt`/`nextShuttleAt` plus
each thread's `regrowAt`/`reweaveAt` (`bossLoom.js`), and check THE CONDUCTOR
and any other v5 timer the same way. Each attack catches up one interval per
frame, so after a 30 s pause COIL SERPENT fired 24 aimed shots in about 0.2 s.
Auto-pause on hide makes this common on phones. Shift every one of them, and
add a test that walks every boss kind's state for timestamp keys so a new
boss can't miss this again.

**b. Opening the Codex from How To Play kills the Title's attract backdrop.**
`src/scenes/Codex.js` (around line 260) stops `Game` whenever it's running.
From Title → How To Play → Codex, that `Game` is the Title's attract demo, so
closing back to the Title leaves it with no backdrop. Only stop `Game` when
the Codex isn't opened over How To Play from the Title (or relaunch the attract
when the Title resumes). e2e: Title → How To Play → Codex → back → back, the
attract is running.

**c. Boss best times count time spent paused.** `scene.bossFightStartMs`
(`src/scenes/game/boss.js`, read in `src/scenes/game/codex.js`) isn't in the
pause bookkeeping, so a pause during a boss inflates the recorded best time,
and best times only improve, so it sticks. Shift it with the other timestamps.

**d. Quit to Hangar can bank a run and then keep playing it.** In
`pause.js` `quitToHangar` (around line 299), the run is marked banked,
resumed and saved before `changeScene`. If the transition lock is held (about
160 ms after an overlay opened, e.g. Settings just closed), `changeScene`
returns false and the run carries on unpaused; its eventual Game Over banks
the shards and score a second time. Only bank once the scene change is
accepted (or retry the change once the lock frees), and never bank twice.

### M7. Two placement bugs

**e. A pinch-zoomed website page puts the game one header too low.** v5's
`src/logic/viewport.js` (around line 97) uses the parent page's visual
viewport offsets when the parent is zoomed, assuming the frame fills the whole
parent page. On the website the frame sits below a header bar, so with the
page pinch-zoomed the game sits about one header-height too low and its
bottom is cut off. Measure where the frame sits in the parent (the frame
element's rect in the parent, when same-origin and readable) and subtract it,
still treating hostile or unreadable values as absent and a cross-origin
parent as unframed. Unit tests: zoomed + panned parent with the frame at
top 0 and at top 56.

**f. A diver's target can go stale.** If the screen is resized or rotated
while a diver is in its 350 ms pre-dive tell (state `'pre-diving'`), nothing
moves `enemy.preDive.targetX` to the new field, so the dive aims at where the
player used to be (noted in v5's known issues). `relayoutMgr.js` already
re-projects enemies that are mid-dive: re-project the waiting target the same
way (`projectX` in `src/logic/playfield.js`), and check that the diver itself
waits in its new slot. Don't re-aim normal dives at launch: the tell gives
players that head start on purpose, and MOTH's Flare sets the target too. Test
with a resize during the tell.

## Final QA (before the summary)

- Run the full suite (`"timeout": 3600`) and fix what fails. v5's timing
  specs flaked under load; if one fails, rerun it alone, and if it is a real
  timing assumption in the spec (not the game), make the wait robust.
- Play the whole loop with specs on desktop, phone and phone-landscape: the
  tutorial with keys and with touch, waves 7 and 8 with BINARY orbs shot while
  they fly in, a late wave, lift-to-flip through a wave clear, a card pick, a
  pause and a resume, a Warden, a CONDUCTOR and a WEAVER fight flown with ANVIL
  and with the starter ship, the ability ready at each new wave and sped up by
  shards, a run with Wealth whose shards all reach the bank, a pause and resume
  in each v5 boss fight, and the codex. Screenshot every screen at all three
  sizes, look at each one, and fix what's wrong.
- Saves: v4 and v5 saves load with nothing lost; M5's v4-wipe test passes.
  Generate a populated `tests/fixtures/save-v6.json` from tonight's code and
  extend the compat test to load it too.
- Update `README.md` (touch controls, the ability recharge, what shards do
  during a wave, any new URL options).

## Pacing a long run

- Hand reading, coding and screenshot-checking to subagents. They run the same
  model as you. Ask every subagent for a report under 250 words: what changed,
  the checks run and their result lines, anything left. Don't paste logs into
  your own context: read `tail` and `grep` of the log files.
- Give each subagent one narrow task with the file and function names it needs,
  copied from this file, so it doesn't spend its time searching.
- Two or three subagents working at once get much more done than one at a time.
  When two tasks touch different files (for example a review of one part and the
  work on another), run them together, within the limits in `AGENTS.md`.
- `PROGRESS.md` is your memory. If your context gets compacted, reread this
  file, `AGENTS.md` and `PROGRESS.md` first. Keep a short "where I am" line at
  the top of `PROGRESS.md` updated after every milestone.
- Report test results as they are. "All passing" means you just ran the whole
  suite and it passed; say which scope you ran (related specs or full suite).
- Never stop early. If something is blocked, follow the stuck rule and move on.

## When you're done

You're done when M1 to M7 are each finished or written up as blocked, and Final
QA has run. Put a "Morning summary (overnight-v6)" at the top of `PROGRESS.md`:
what got built, what to try first (shoot a BINARY orb while it flies in, lift
to flip on a phone, a Warden fight with ANVIL, grab shards to get the ability
back, an older version then v6 to see the save come back), what's still rough,
anything blocked, and 3 next ideas. Under the heading "Unfinished milestones",
list by number every milestone that isn't fully done and what's missing, or
write "None": the next run starts from that list. Commit and push. Then open ONE
pull request, and stop:

1. Write the PR description to `shots/pr-body.md`: a short summary, the
   milestones with one line each, how it was tested (the real suite counts you
   just ran), and what's still rough.
2. `gh pr create --base main --head overnight-v6 --title "HUEBREAKER v6: <a few
   words>" --body-file shots/pr-body.md`
3. Write the PR's URL at the end of the morning summary, commit and push.

Never merge the PR or do anything else on GitHub. If `gh pr create` fails or
is blocked, note it in the summary and stop; don't retry it another way. Don't
start new features after the summary, and leave `OVERNIGHT-v7.md` for the next
run.
