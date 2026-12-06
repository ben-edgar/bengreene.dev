import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { enterFullscreen, exitFullscreen, GAME_PATH } from '@/lib/game';
import { GameDialog, PlayGame } from './PlayGame';

describe('PlayGame', () => {
  it('is a real link to the game, so it works before hydration and in a new tab', () => {
    const markup = renderToStaticMarkup(<PlayGame />);

    expect(markup).toContain(`href="${GAME_PATH}"`);
    expect(markup).toContain('Play Huebreaker');
    expect(markup).not.toContain('<iframe');
  });

  it('points at a game file that ships with the site', () => {
    expect(existsSync(join(process.cwd(), 'public', GAME_PATH))).toBe(true);
  });

  it('has a title and preview image for people who are sent the link', () => {
    const page = readFileSync(join(process.cwd(), 'public', GAME_PATH), 'utf8');

    expect(page).toContain('<title>HUEBREAKER</title>');
    expect(page).toContain('content="https://bengreene.dev/huebreaker/preview.png"');
    expect(existsSync(join(process.cwd(), 'public/huebreaker/preview.png'))).toBe(true);
  });

  it('frames the game with a way back to the site', () => {
    const markup = renderToStaticMarkup(<GameDialog onClose={() => {}} />);

    expect(markup).toContain(`src="${GAME_PATH}"`);
    expect(markup).toContain('allow="fullscreen"');
    expect(markup).toContain('Close game');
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
    const handled = vi.spyOn(refused, 'catch');

    enterFullscreen({ documentElement: { requestFullscreen: () => refused } } as unknown as Document);

    expect(handled).toHaveBeenCalled();
  });

  it('leaves fullscreen only when the page is in it', () => {
    const exit = vi.fn(() => Promise.resolve());

    exitFullscreen({ fullscreenElement: null, exitFullscreen: exit } as unknown as Document);
    expect(exit).not.toHaveBeenCalled();

    exitFullscreen({ fullscreenElement: {}, exitFullscreen: exit } as unknown as Document);
    expect(exit).toHaveBeenCalledOnce();
  });
});
