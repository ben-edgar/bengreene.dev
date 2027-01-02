import React, { forwardRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const mockPlatform = vi.hoisted(() => ({
  current: 'ios' as 'ios' | 'android' | 'other' | null,
}));

vi.mock('next/image', () => ({
  default: ({ fill: _fill, priority: _priority, ...props }: React.ComponentProps<'img'> & { fill?: boolean; priority?: boolean }) => (
    <img {...props} />
  ),
}));

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...props
  }: React.ComponentProps<'a'> & { href: string }) => (
    <a data-next-link="true" href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('framer-motion', () => {
  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        const MotionComponent = forwardRef<
          HTMLElement,
          React.HTMLAttributes<HTMLElement> & {
            animate?: unknown;
            exit?: unknown;
            initial?: unknown;
            layoutId?: string;
            style?: React.CSSProperties;
            transition?: unknown;
            variants?: unknown;
          }
        >(({ animate: _animate, exit: _exit, initial: _initial, layoutId: _layoutId, transition: _transition, variants: _variants, children, ...props }, ref) =>
          React.createElement(tag, { ...props, ref }, children),
        );
        MotionComponent.displayName = `MockMotion.${tag}`;

        return MotionComponent;
      },
    },
  );

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion,
    useMotionValue: () => ({ set: vi.fn() }),
    useScroll: () => ({ scrollYProgress: 0 }),
    useSpring: (value: unknown) => value,
    useTransform: () => 0,
  };
});

vi.mock('@/components/Header', () => ({
  Header: () => <div>Header</div>,
}));

vi.mock('@/lib/storeLinks', async () => {
  const actual = await vi.importActual<typeof import('@/lib/storeLinks')>(
    '@/lib/storeLinks',
  );

  return {
    ...actual,
    useDetectedStorePlatform: () => mockPlatform.current,
  };
});

import DadTrack from './page';
import { DADTRACK_FAQ } from '@/lib/productContent';

describe('DadTrack page', () => {
  it('renders the refreshed product story and every screenshot', () => {
    const markup = renderToStaticMarkup(<DadTrack />);

    expect(markup).toContain('The dad journaling app');
    expect(markup).toContain('Their childhood, one day at a time.');
    expect(markup).toContain('>Built by a dad, for dads.<');
    expect(markup).toContain('A few lines and a photo are enough to keep a day you don’t want to forget.');
    expect(markup).not.toContain(
      'Voice journaling, daily tips, monthly recaps, cloud backup, and streak celebrations',
    );

    for (const file of [
      '01-home-feed',
      '02-journal-entry-detail-magazine',
      '03-monthly-recap',
      '04-yearbook-book',
      '05-partner-entry',
      '06-milestone-tracker',
      '07-year-stats-streak',
      '08-journal-composer',
      '09-height-chart',
      '10-cloud-all-synced',
    ]) {
      expect(markup).toContain(`/images/dadtrack/${file}.webp`);
    }
    expect(markup).not.toContain('/images/dadtrack/07-cloud-pending.png');
    for (const file of [
      '02-yearbook-book',
      '03-journal-composer',
      '04-partner-entry',
      '05-milestone-tracker',
      '06-journal-entry-detail-magazine',
      '07-monthly-recap',
      '08-year-stats-photos',
      '09-yearbooks-list',
      '10-streak',
      'books-shelf',
    ]) {
      expect(markup).not.toContain(`/images/dadtrack/${file}.webp`);
    }
    expect(markup).not.toContain('/images/dadtrack/05-search.png');

    expect(markup).toContain('A scrapbook family timeline');
    expect(markup).toContain('Milestone Tracker');
    expect(markup).toContain('Find a memory');
    expect(markup).toContain('Dad Stats');
    expect(markup).toContain('A door-frame height chart');
    expect(markup).toContain('a hardcover yearbook you can hold');
    expect(markup).toContain('Your journal stays on your phone until you choose');
    expect(markup).not.toContain('no tracking');
    expect(markup).toContain('data-next-link="true"');
    expect(markup).toContain('href="/feedback"');
    expect(markup).toContain('Share your thoughts');
  });

  it('renders the paper sheet with an accessible screenshot lightbox trigger', () => {
    const markup = renderToStaticMarkup(<DadTrack />);

    expect(markup).toContain('page-sheet');
    expect(markup).toContain('What’s included');
    expect(markup).toContain('A look inside version 1.5.1.');
    expect(markup).toContain('type="button"');
    expect(markup).toContain('aria-label="Open Yearbooks screenshot"');
    expect(markup).toContain('Tap to enlarge');

    expect(markup).not.toContain('polaroid-even');
    expect(markup).not.toContain('min-w-0 truncate');
    expect(markup).not.toContain('md:col-span-2 md:mx-auto md:w-[calc(50%-0.75rem)]');
  });

  it('renders the extras, the differentiators, what is coming soon and the download CTA', () => {
    const markup = renderToStaticMarkup(<DadTrack />);

    expect(markup).toContain('Also in the box');
    expect(markup).toContain('Find a memory');
    expect(markup).not.toContain('Save photos to your library');
    expect(markup).toContain('Export anytime');

    expect(markup).toContain('Why DadTrack is different');
    expect(markup).toContain('Coming soon');
    expect(markup).toContain('Your journal, on the web');
    expect(markup).not.toContain('Up next');
    expect(markup).not.toContain('Coming in 1.5');
    expect(markup).not.toContain('On the workbench');
    expect(markup).not.toContain('Turn a year of your journal into a printed hardcover book.');
    expect(markup).not.toContain('/images/shared/yearbook-cover-photo.webp');
    expect(markup).not.toContain('Smarter recaps');
    expect(markup).not.toContain('A refreshed look');
    expect(markup).not.toContain('In beta now, rolling out to everyone next.');
    expect(markup).toContain('Home screen widgets');
    expect(markup).toContain('Tablets &amp; foldables');
    expect(markup).not.toContain('Child Information Hub');

    expect(markup).toContain('id="download"');
    expect(markup).toContain('Get DadTrack today');
    expect(markup).toContain('Free on iOS and Android.');
    expect(markup).toContain('"@type":"MobileApplication"');
    expect(markup).toContain('"@type":"FAQPage"');
  });

  it('shows what is included first, then what 1.5.1 added', () => {
    const markup = renderToStaticMarkup(<DadTrack />);
    const highlights = markup.slice(markup.lastIndexOf('<section', markup.indexOf('New in 1.5.1')), markup.indexOf('Why DadTrack is different'));

    // New visitors learn what the app does before what changed in it.
    expect(markup.indexOf('What’s included')).toBeLessThan(markup.indexOf('New in 1.5.1'));

    expect(highlights).toContain('/images/dadtrack/09-height-chart.webp');
    expect(highlights).toContain('A color for each child');
    expect(highlights).toContain('Siblings at the same age');
    expect(highlights).toContain('Find what they said');
    expect(highlights).toContain('Birthday heads-up');
  });

  it('answers common questions and links to MomTrack', () => {
    const markup = renderToStaticMarkup(<DadTrack />);

    expect(markup).toContain('Common questions');
    expect(markup).toContain('Is DadTrack free?');
    expect(markup).toContain('Is there a version for moms?');
    expect(markup).toMatch(/<a [^>]*href="\/feedback\?app=momtrack"[^>]*>Let me know<\/a>/);
    expect(markup).toContain('Free, private, no ads. On iOS and Android.');
    expect(markup).toMatch(/<a [^>]*href="\/momtrack"[^>]*>MomTrack<\/a>/);
  });

  it('shows every FAQ answer in full, matching the structured data', () => {
    const markup = renderToStaticMarkup(<DadTrack />);
    const questions = markup.slice(markup.indexOf('Common questions'));
    const visible = [...questions.matchAll(/<dd[^>]*>(.*?)<\/dd>/g)].map((match) => match[1].replace(/<[^>]+>/g, ''));

    expect(visible).toEqual(DADTRACK_FAQ.map((item) => item.answer));
  });
});
