import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { navLinks } from '@/lib/navigation';
import { PRINT_GUIDE_SPECS, PRINT_GUIDE_STEPS } from '@/lib/printGuide';
import { SITEMAP_PATHS } from '@/lib/seo';

vi.mock('@/components/Header', () => ({
  Header: () => <div>Header</div>,
}));

import PrintYourYearbook, { metadata } from './page';

const markup = renderToStaticMarkup(<PrintYourYearbook />);

describe('Print your yearbook page', () => {
  it('exports noindex metadata with the canonical path', () => {
    expect(metadata.title).toBe('Print your yearbook at Lulu');
    expect(metadata.alternates?.canonical).toBe('/print-your-yearbook');
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it('is not in the sitemap or the navigation', () => {
    expect(SITEMAP_PATHS).not.toContain('/print-your-yearbook');
    expect(navLinks.map((l) => l.href)).not.toContain('/print-your-yearbook');
  });

  it('renders every step title in order inside an ordered list of 9 steps', () => {
    const expectedTitles = [
      'Start a print book',
      'Pick Print Book',
      'Print it for yourself',
      'Name the project',
      'Upload the interior',
      'Set the print options',
      'Upload the cover',
      'Check the preview',
      'Finish and order',
    ];
    expect(PRINT_GUIDE_STEPS.map((s) => s.title)).toEqual(expectedTitles);
    let last = -1;
    for (const title of expectedTitles) {
      const at = markup.indexOf(`>${title}</h2>`);
      expect(at, title).toBeGreaterThan(last);
      last = at;
    }
    const ol = markup.slice(markup.indexOf('<ol'), markup.indexOf('</ol>'));
    expect(ol.match(/<li /g)).toHaveLength(9);
    for (const step of PRINT_GUIDE_STEPS) expect(ol).toContain(`id="${step.id}"`);
  });

  it('renders every spec value', () => {
    for (const spec of PRINT_GUIDE_SPECS) expect(markup).toContain(spec.value);
    for (const v of [
      'Print Book',
      'US Letter (8.5 x 11 in)',
      'Premium Color',
      '80# Coated White',
      'Case Wrap (hardcover)',
      'Glossy',
    ]) {
      expect(markup).toContain(v);
    }
  });

  it('links to feedback and Lulu', () => {
    expect(markup).toContain('href="/feedback"');
    expect(markup).toContain('href="https://www.lulu.com/"');
  });

  it('renders one labeled image role per illustration', () => {
    expect(markup.match(/role="img"/g)).toHaveLength(9);
    const labels = [...markup.matchAll(/role="img" aria-label="([^"]*)"/g)];
    expect(labels).toHaveLength(9);
    for (const m of labels) expect(m[1].length).toBeGreaterThan(0);
  });

  it('says Lulu shows the price at checkout and never shows a dollar sign', () => {
    expect(markup).toContain('Lulu shows the final price, with shipping, before you pay');
    expect(markup).not.toContain('$');
  });
});
