import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { HUEBREAKER_VERSIONS, LATEST_HUEBREAKER, huebreakerGamePath } from '@/lib/huebreaker';
import HuebreakerAboutPage from './page';

describe('Huebreaker about page', () => {
  const markup = renderToStaticMarkup(<HuebreakerAboutPage />);

  it('opens on the newest version, ready to play', () => {
    expect(LATEST_HUEBREAKER).toBe(HUEBREAKER_VERSIONS[0]);
    expect(markup).toContain('role="radiogroup"');
    expect(markup).toContain(`Play ${LATEST_HUEBREAKER.id}`);
  });

  it.each(HUEBREAKER_VERSIONS.map((version) => [version.id, version] as const))(
    'offers %s to play, with its prompt and rules in full',
    (id, version) => {
      expect(markup).toContain(`role="radio" aria-checked="${version === LATEST_HUEBREAKER}"`);
      expect(markup).toContain(`id="${id}"`);
      expect(markup).toContain(`href="${huebreakerGamePath(id)}"`);
      expect(markup).toContain(`The prompt it started from (${version.promptFile})`);
      expect(existsSync(join(process.cwd(), 'src', 'content', 'huebreaker', `${id}-prompt.md`))).toBe(true);
      expect(existsSync(join(process.cwd(), 'src', 'content', 'huebreaker', `${id}-agents.md`))).toBe(true);
    },
  );

  it('shows the prompts themselves, not a summary', () => {
    expect(markup).toContain('You are running UNATTENDED overnight.');
    expect(markup).toContain('Overnight run 2: HUEBREAKER v2');
    expect(markup).toContain('Overnight run 3: HUEBREAKER v3');
    expect(markup).toContain('Overnight run 4: HUEBREAKER v4');
    expect(markup).toContain('Overnight run 5: HUEBREAKER v5');
    expect(markup).toContain('Overnight run 6: HUEBREAKER v6');
  });

  it('says which model built each version, and when', () => {
    expect(markup).toContain('Built in the daytime by Muse Glimmer 1.5 30B, Dec 29, 2026');
    expect(markup.match(/Built overnight by Qwen4-35B-A3B, Dec /g)).toHaveLength(5);
  });

  it('describes the local setup', () => {
    expect(markup).toContain('Muse Glimmer 1.5 30B wrote v6');
    expect(markup).toContain('Qwen4-35B-A3B wrote v1 to v5');
    expect(markup).toContain('Splash');
    expect(markup).toContain('The pi coding agent');
    expect(markup).toContain('Claude wrote none of the game.');
  });

  it('lists the versions newest first with unique ids', () => {
    const ids = HUEBREAKER_VERSIONS.map((version) => version.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)))).toEqual(ids);
  });
});
