import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { enterFullscreen, exitFullscreen, inertSiblings } from '@/lib/game';
import { HUEBREAKER_VERSIONS, huebreakerGamePath } from '@/lib/huebreaker';
import { GameOverlay, PlayGame } from './PlayGame';
import { legacyGameRedirectTarget } from './LegacyGameRedirect';

// On disk, which a deployment base path in the game path has no part in.
const GAMES_DIR = join(process.cwd(), 'public', 'games', 'huebreaker');

describe('PlayGame', () => {
  it('is a real link to that version, so it works before hydration and in a new tab', () => {
    const markup = renderToStaticMarkup(<PlayGame version="v1">Play v1</PlayGame>);

    expect(markup).toContain(`href="${huebreakerGamePath('v1')}"`);
    expect(markup).toContain('Play v1');
    expect(markup).not.toContain('<iframe');
  });

  it('frames the chosen version with a way back to the site', () => {
    const markup = renderToStaticMarkup(<GameOverlay version="v2" onClose={() => {}} />);

    expect(markup).toContain(`src="${huebreakerGamePath('v2')}"`);
    expect(markup).toContain('HUEBREAKER v2');
    expect(markup).toContain('allow="fullscreen"');
    expect(markup).toContain('Close game');
    // A <dialog> would sit under the fullscreen page when the grant lands late.
    expect(markup).not.toContain('<dialog');
  });
});

describe.each(HUEBREAKER_VERSIONS.map((version) => version.id))('the %s build', (id) => {
  const dir = join(GAMES_DIR, id);

  it('ships with the site where the page points', () => {
    expect(huebreakerGamePath(id).endsWith(`/games/huebreaker/${id}/index.html`)).toBe(true);
    expect(existsSync(join(dir, 'index.html'))).toBe(true);
    expect(existsSync(join(dir, 'src', 'main.js'))).toBe(true);
  });

  it('loads only files that are in its folder', () => {
    const page = readFileSync(join(dir, 'index.html'), 'utf8');
    const scripts = [...page.matchAll(/<script[^>]* src="([^"]+)"/g)].map((match) => match[1]);

    expect(scripts).toContain('src/main.js');
    for (const script of scripts) {
      expect(script.startsWith('/') || script.includes('//')).toBe(false);
      expect(existsSync(join(dir, script))).toBe(true);
    }
  });

  it('has a title and preview image for people who are sent the link', () => {
    const page = readFileSync(join(dir, 'index.html'), 'utf8');

    expect(page).toContain(`<title>HUEBREAKER ${id}</title>`);
    expect(page).toContain('content="https://bengreene.dev/games/huebreaker/preview.png"');
    expect(existsSync(join(GAMES_DIR, 'preview.png'))).toBe(true);
  });
});

describe('the old game address', () => {
  it.each(['/huebreaker/', '/huebreaker/index.html'])('sends %s on to the game at /huebreaker', (path) => {
    expect(legacyGameRedirectTarget(path)).toBe('/huebreaker');
  });

  it.each(['/huebreaker', '/nope', '/games/huebreaker/v1/x'])('leaves %s alone', (path) => {
    expect(legacyGameRedirectTarget(path)).toBeNull();
  });
});

describe('game fullscreen', () => {
  it('asks the browser for fullscreen', () => {
    const requestFullscreen = vi.fn(() => Promise.resolve());

    enterFullscreen({ documentElement: { requestFullscreen } } as unknown as Document);

    expect(requestFullscreen).toHaveBeenCalledOnce();
  });

  it('does nothing where the browser has no element fullscreen (iPhone Safari)', () => {
    expect(() => enterFullscreen({ documentElement: {} } as unknown as Document)).not.toThrow();
  });

  it('swallows a refused request', async () => {
    const refused = Promise.reject(new Error('denied'));

    enterFullscreen({ documentElement: { requestFullscreen: () => refused } } as unknown as Document);

    // Vitest fails the run on an unhandled rejection.
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it.each([
    [false, 1],
    [true, 0],
  ])('when the grant lands and the game is still wanted: %s, exits %i times', async (wanted, exits) => {
    const exit = vi.fn(() => Promise.resolve());
    const doc = {
      documentElement: { requestFullscreen: () => Promise.resolve() },
      fullscreenElement: {},
      exitFullscreen: exit,
    } as unknown as Document;

    enterFullscreen(doc, () => wanted);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(exit).toHaveBeenCalledTimes(exits);
  });

  it('leaves fullscreen only when the page is in it', () => {
    const exit = vi.fn(() => Promise.resolve());

    exitFullscreen({ fullscreenElement: null, exitFullscreen: exit } as unknown as Document);
    expect(exit).not.toHaveBeenCalled();

    exitFullscreen({ fullscreenElement: {}, exitFullscreen: exit } as unknown as Document);
    expect(exit).toHaveBeenCalledOnce();
  });
});

describe('the page behind the game', () => {
  it('is inert while the game is open, and only what the game made inert is restored', () => {
    const game = { inert: false } as unknown as Element;
    const page = { inert: false };
    const alreadyInert = { inert: true };
    Object.assign(game, { parentElement: { children: [page, alreadyInert, game] } });

    const restore = inertSiblings(game);
    expect([page.inert, alreadyInert.inert, (game as HTMLElement).inert]).toEqual([true, true, false]);

    restore();
    expect([page.inert, alreadyInert.inert]).toEqual([false, true]);
  });
});
