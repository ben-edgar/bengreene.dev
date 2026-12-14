import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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
      'Start your book at Lulu',
      'Pick Print Book',
      'Pick Print Your Book',
      'Add a title and category',
      'Upload the interior',
      'Set the print options',
      'Upload the cover',
      'Check the preview',
      'Finish and order',
    ];
    expect(PRINT_GUIDE_STEPS.map((s) => s.title)).toEqual(expectedTitles);
    let last = -1;
    for (const title of expectedTitles) {
      const at = markup.indexOf(`${title}</h3>`);
      expect(at, title).toBeGreaterThan(last);
      last = at;
    }
    const ol = markup.slice(markup.indexOf('<ol'), markup.indexOf('</ol>'));
    expect(ol.match(/<li id=/g)).toHaveLength(9);
    for (const step of PRINT_GUIDE_STEPS) expect(ol).toContain(`id="${step.id}"`);
  });

  it('renders every spec value', () => {
    const aside = markup.slice(markup.indexOf('<aside'), markup.indexOf('</aside>'));
    for (const v of [
      'Print Book',
      'Print Your Book',
      'US Letter (8.5 x 11 in), portrait',
      'Premium Color',
      '80# White — Coated',
      'Hardcover Case Wrap',
      'Glossy',
      'Upload Your Cover',
    ]) {
      expect(aside, v).toContain(v);
    }
    expect(PRINT_GUIDE_SPECS).toHaveLength(8);
  });

  it('troubleshooting section has the expiry facts and a feedback link', () => {
    const start = markup.indexOf('If something looks wrong');
    expect(start).toBeGreaterThan(-1);
    const section = markup.slice(start);
    for (const v of ['7 days', '30 days', 'Rebuild files', 'href="/feedback"']) {
      expect(section, v).toContain(v);
    }
  });

  it('is not mentioned in llms.txt', () => {
    const llms = readFileSync(join(process.cwd(), 'public/llms.txt'), 'utf8');
    expect(llms).not.toContain('print-your-yearbook');
  });

  it('mentions DadTrack or MomTrack once in the page body', () => {
    expect(markup.split('DadTrack or MomTrack')).toHaveLength(2);
  });

  it('links to the pre-configured Lulu start page in a new tab', () => {
    const href =
      'https://www.lulu.com/account/wizard/draft/start/print-book?pcPodPackageId=0850X1100.FC.PRE.CW.080CW444.GXX';
    expect(markup).toMatch(new RegExp(`<a[^>]*href="${href.replace(/[.?]/g, '\\$&')}"[^>]*>`));
    const tag = markup.match(
      new RegExp(`<a[^>]*href="${href.replace(/[.?]/g, '\\$&')}"[^>]*>`),
    )![0];
    expect(tag).toContain('target="_blank"');
  });

  it('warns about the Hardcover Linen Wrap near-miss', () => {
    expect(markup).toContain('Hardcover Linen Wrap');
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
