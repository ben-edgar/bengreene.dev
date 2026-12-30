import { getAssetPath } from '@/lib/basePath';

/**
 * Every playable HUEBREAKER build on the site, newest first.
 *
 * To add a version: copy it in with
 *   scripts/sync-huebreaker.sh v4 origin/main OVERNIGHT-v4.md
 * then add an entry at the top. /huebreaker plays the first entry, and the
 * /huebreaker/about picker, notes and prompts all come from this list.
 */
export type HuebreakerVersion = {
  /** Folder under public/games/huebreaker and file prefix in src/content/huebreaker. */
  id: `v${number}`;
  /** The date of the run, as shown on the page. */
  builtOn: string;
  /** The time of day it ran, as the page says it: "Built overnight by …". */
  ran: 'overnight' | 'in the daytime';
  /** The local model that wrote it. */
  model: string;
  /** One sentence on what this version is. */
  summary: string;
  /** What the run produced, a few short lines. */
  highlights: string[];
  /** Small facts shown as chips, such as run length and test count. */
  stats: string[];
  /** The prompt file's name in the game repo, as the agent was given it. */
  promptFile: string;
  /** Whether it has touch controls. Without them it needs a keyboard. */
  touch: boolean;
};

const QWEN = 'Qwen4-35B-A3B';
const MUSE_GLIMMER = 'Muse Glimmer 1.5 30B';

export const HUEBREAKER_VERSIONS: HuebreakerVersion[] = [
  {
    id: 'v6',
    builtOn: 'Dec 29, 2026',
    ran: 'in the daytime',
    model: MUSE_GLIMMER,
    summary:
      'The sixth run fixed what playing v5 turned up, made moving, flipping and abilities feel better, then made your save safer.',
    highlights: [
      'Fixed a bug where a BINARY enemy shot while flying in could get stuck and stall the run.',
      'On touch, lifting your finger flips your hue.',
      'Smoother keyboard movement, and fairer gaps in the bosses’ bullet walls.',
      'Your ability is ready at the start of every wave, and picking up shards recharges it faster.',
      'A backup copy of your save, so playing an older version can’t wipe newer progress.',
    ],
    stats: ['4 hr 45 min', '7 milestones', '873 unit tests', '351 browser tests'],
    promptFile: 'OVERNIGHT-v6.md',
    touch: true,
  },
  {
    id: 'v5',
    builtOn: 'Dec 9–11, 2026',
    ran: 'overnight',
    model: QWEN,
    summary:
      'The fifth run fixed what v4 turned up, then made the game harder and deeper: a real difficulty curve, five new bosses, five new ships and a codex.',
    highlights: [
      'Nine bugs found in review, fixed first.',
      'Difficulty that keeps climbing, upgrades that reward flipping hue and fairer layouts on phones.',
      'Four new enemy types and five new bosses, each with a phase bar and its own theme.',
      'Five new ships with their own abilities, plus more feel to every shot and every move.',
      'A codex of everything you’ve met, a recap after every run and menus that feel finished.',
    ],
    stats: ['30 hr 40 min', '15 milestones', '809 unit tests', '314 browser tests'],
    promptFile: 'OVERNIGHT-v5.md',
    touch: true,
  },
  {
    id: 'v4',
    builtOn: 'Dec 8–9, 2026',
    ran: 'overnight',
    model: QWEN,
    summary:
      'The fourth run fixed what v3 turned up, made the game easier to learn and gave every sector and boss its own music.',
    highlights: [
      'Fits what is actually on screen, which fixes a Firefox for Android layout bug, plus four bugs found in review.',
      'The tutorial teaches your ship’s ability, and the readout says when it’s ready.',
      'Bosses are named on their warning card, and new enemies are introduced the first time you meet them.',
      'Pauses when you leave, vibrates on phones and shares your run with friends.',
      'A new soundtrack: a theme for each sector and each boss, with stings and background motifs.',
    ],
    stats: ['17 hr 40 min', '12 milestones', '569 unit tests', '204 browser tests'],
    promptFile: 'OVERNIGHT-v4.md',
    touch: true,
  },
  {
    id: 'v3',
    builtOn: 'Dec 6–8, 2026',
    ran: 'overnight',
    model: QWEN,
    summary:
      'The third run fixed what playing v2 turned up, then went deep: bosses, a real upgrade build, ship abilities and music.',
    highlights: [
      'Uses the whole screen width, and no enemy can fire a shot you can’t dodge.',
      'A boss every fifth wave, three new enemy types and elites from wave 10.',
      'Upgrades that level up and evolve in pairs, plus an active ability for each ship.',
      'A hue chain that multiplies your score, synthesized music, missions and a daily run.',
      'A first-run tutorial and a colorblind mode that marks each hue with a shape.',
    ],
    stats: ['32 hr 10 min', '12 milestones', '460 unit tests', '170 browser tests'],
    promptFile: 'OVERNIGHT-v3.md',
    touch: true,
  },
  {
    id: 'v2',
    builtOn: 'Dec 5–6, 2026',
    ran: 'overnight',
    model: QWEN,
    summary:
      'The second night turned it into a game you come back to: any screen size, touch controls, a Hangar shop and an upgrade draft after every wave.',
    highlights: [
      'Plays on phones with touch: drag to move, hold to fire, a thumb button to flip hue.',
      'Five enemy types, four ships and shards you keep between runs.',
      'Three upgrade cards to pick from after every wave, some of them built on hue.',
      'A Hangar for ships, permanent upgrades and cosmetics.',
    ],
    stats: ['7 hr 45 min', '11 milestones', '257 unit tests'],
    promptFile: 'OVERNIGHT-v2.md',
    touch: true,
  },
  {
    id: 'v1',
    builtOn: 'Dec 4–5, 2026',
    ran: 'overnight',
    model: QWEN,
    summary:
      'The first night: the model invented the hue-matching twist, named the game and built a complete arcade loop.',
    highlights: [
      'Enemies fly in, settle into a swaying formation and dive along curved paths.',
      'Only a shot that matches a drone’s hue damages it, so you flip between magenta and cyan.',
      'Waves that get bigger and faster, particles, screen shake and generated sound effects.',
      'One bug made it through: Space did nothing on the title screen. Fixed the next evening.',
    ],
    stats: ['1 hr 37 min', '7 milestones', '107 unit tests'],
    promptFile: 'OVERNIGHT.md',
    touch: false,
  },
];

export const LATEST_HUEBREAKER = HUEBREAKER_VERSIONS[0];

export function findHuebreakerVersion(id: string | null | undefined): HuebreakerVersion | undefined {
  return HUEBREAKER_VERSIONS.find((version) => version.id === id);
}

/**
 * The game's own page. The file name is spelled out because `next dev` does not
 * serve a directory index from public/.
 */
export function huebreakerGamePath(id: HuebreakerVersion['id']): string {
  return getAssetPath(`/games/huebreaker/${id}/index.html`);
}
