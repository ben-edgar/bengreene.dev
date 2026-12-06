import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { enterFullscreen, exitFullscreen, GAME_PATH, inertSiblings } from '@/lib/game';
import { GameOverlay, PlayGame } from './PlayGame';

// On disk, which a deployment base path in GAME_PATH has no part in.
const GAME_DIR = join(process.cwd(), 'public', 'huebreaker');

describe('PlayGame', () => {
  it('is a real link to the game, so it works before hydration and in a new tab', () => {
    const markup = renderToStaticMarkup(<PlayGame />);

    expect(markup).toContain(`href="${GAME_PATH}"`);
    expect(markup).toContain('Play Huebreaker');
    expect(markup).not.toContain('<iframe');
  });

  it('points at a game file that ships with the site', () => {
    expect(GAME_PATH.endsWith('/huebreaker/index.html')).toBe(true);
    expect(existsSync(join(GAME_DIR, 'index.html'))).toBe(true);
  });

  it('has a title and preview image for people who are sent the link', () => {
    const page = readFileSync(join(GAME_DIR, 'index.html'), 'utf8');

    expect(page).toContain('<title>HUEBREAKER</title>');
    expect(page).toContain('content="https://bengreene.dev/huebreaker/preview.png"');
    expect(existsSync(join(GAME_DIR, 'preview.png'))).toBe(true);
  });

  it('frames the game with a way back to the site', () => {
    const markup = renderToStaticMarkup(<GameOverlay onClose={() => {}} />);

    expect(markup).toContain(`src="${GAME_PATH}"`);
    expect(markup).toContain('allow="fullscreen"');
    expect(markup).toContain('Close game');
    // A <dialog> would sit under the fullscreen page when the grant lands late.
    expect(markup).not.toContain('<dialog');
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
