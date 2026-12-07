import { getAssetPath } from '@/lib/basePath';

/**
 * Every playable HUEBREAKER build on the site, newest first.
 *
 * To add a version: copy it in with
 *   scripts/sync-huebreaker.sh v3 origin/overnight-v3 OVERNIGHT-v3.md
 * then add an entry at the top. /huebreaker plays the first entry, and the
 * /huebreaker/about picker, notes and prompts all come from this list.
 */
export type HuebreakerVersion = {
  /** Folder under public/games/huebreaker and file prefix in src/content/huebreaker. */
  id: `v${number}`;
  /** When the overnight run happened, as shown on the page. */
  builtOn: string;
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

export const HUEBREAKER_VERSIONS: HuebreakerVersion[] = [
  {
    id: 'v2',
    builtOn: 'Dec 5–6, 2026',
    summary:
      'The second night turned it into a game you come back to: any screen size, touch controls, a Hangar shop and an upgrade draft after every wave.',
    highlights: [
      'Plays on phones with touch: drag to move, hold to fire, a thumb button to flip hue.',
      'Five enemy types, four ships and shards you keep between runs.',
      'Three upgrade cards to pick from after every wave, some of them built on hue.',
      'A Hangar for ships, permanent upgrades and cosmetics, plus pause, settings and a how-to screen.',
    ],
    stats: ['7 hr 45 min', '11 milestones', '257 unit tests'],
    promptFile: 'OVERNIGHT-v2.md',
    touch: true,
  },
  {
    id: 'v1',
    builtOn: 'Dec 4–5, 2026',
    summary:
      'The first night: the model invented the hue-matching twist, named the game and built a complete arcade loop.',
    highlights: [
      'Enemies fly in, settle into a swaying formation and dive along curved paths.',
      'Only a shot that matches a drone’s hue damages it, so you flip between magenta and cyan.',
      'Waves that get bigger and faster, particles, screen shake and generated sound effects.',
      'One bug made it through: Space did nothing on the title screen. Fixed the next evening, still by the local model.',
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
