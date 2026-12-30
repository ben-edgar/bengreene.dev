import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { HUEBREAKER_VERSIONS, LATEST_HUEBREAKER, huebreakerGamePath } from '@/lib/huebreaker';
import HuebreakerAboutPage from './page';

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" };
const unescapeHtml = (html: string) => html.replace(/&(?:amp|lt|gt|quot|#x27);/g, (entity) => ENTITIES[entity]);
const content = (file: string) => readFileSync(join(process.cwd(), 'src', 'content', 'huebreaker', file), 'utf8');

describe('Huebreaker about page', () => {
  const markup = renderToStaticMarkup(<HuebreakerAboutPage />);
  const arcade = markup.match(/class="arcade-screen.*?<\/section>/)?.[0] ?? '';
  const picker = markup.match(/role="radiogroup".*?<\/div>/)?.[0] ?? '';
  const sheet = (id: string) => markup.match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? '';

  it('opens on the newest version, ready to play', () => {
    expect(LATEST_HUEBREAKER).toBe(HUEBREAKER_VERSIONS[0]);
    expect(arcade).toMatch(
      new RegExp(`<a href="${huebreakerGamePath(LATEST_HUEBREAKER.id)}"[^>]*>(?:(?!</a>).)*Play ${LATEST_HUEBREAKER.id}</a>`),
    );
  });

  it('lists every version in the picker, with the newest one picked', () => {
    const options = [...picker.matchAll(/role="radio" aria-checked="(true|false)".*?<span[^>]*>(v\d+)<\/span>/g)];

    expect(options.map(([, checked, id]) => [id, checked])).toEqual(
      HUEBREAKER_VERSIONS.map((version) => [version.id, String(version === LATEST_HUEBREAKER)]),
    );
  });

  it.each(HUEBREAKER_VERSIONS.map((version) => [version.id, version] as const))(
    'offers %s to play, with its prompt and rules in full',
    (id, version) => {
      expect(sheet(id)).toContain(`href="${huebreakerGamePath(id)}"`);
      expect(sheet(id)).toContain(`The prompt it started from (${version.promptFile})`);

      const shown = [...sheet(id).matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)].map(([, text]) => unescapeHtml(text));
      expect(shown).toEqual([content(`${id}-prompt.md`), content(`${id}-agents.md`)]);
    },
  );

  it('shows the opening lines of each run’s prompt', () => {
    expect(markup).toContain('You are running UNATTENDED overnight.');
    expect(markup).toContain('Overnight run 2: HUEBREAKER v2');
    expect(markup).toContain('Overnight run 3: HUEBREAKER v3');
    expect(markup).toContain('Overnight run 4: HUEBREAKER v4');
    expect(markup).toContain('Overnight run 5: HUEBREAKER v5');
    expect(markup).toContain('Overnight run 6: HUEBREAKER v6');
  });

  it.each([
    ['v6', 'Built in the daytime by Muse Glimmer 1.5 30B, Dec 29, 2026'],
    ['v5', 'Built overnight by Qwen4-35B-A3B, Dec 9–11, 2026'],
    ['v4', 'Built overnight by Qwen4-35B-A3B, Dec 8–9, 2026'],
    ['v3', 'Built overnight by Qwen4-35B-A3B, Dec 6–8, 2026'],
    ['v2', 'Built overnight by Qwen4-35B-A3B, Dec 5–6, 2026'],
    ['v1', 'Built overnight by Qwen4-35B-A3B, Dec 4–5, 2026'],
  ])('says which model built %s, and when', (id, built) => {
    expect(sheet(id)).toContain(built);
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
