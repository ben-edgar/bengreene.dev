import React, { forwardRef } from 'react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/image', () => ({
  default: ({ fill: _fill, priority: _priority, ...props }: React.ComponentProps<'img'> & { fill?: boolean; priority?: boolean }) => (
    <img {...props} />
  ),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.ComponentProps<'a'> & { href: string | { toString(): string } }) => (
    <a
      data-next-link="true"
      href={typeof href === 'string' ? href : String(href)}
      {...props}
    >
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

import MomTrackLayout, { metadata } from './layout';
import MomTrack from './page';
import { MOMTRACK_FAQ } from '@/lib/productContent';
import {
  MOMTRACK_APP_STORE_URL,
  MOMTRACK_SHARE_IMAGE,
  SITE_CANONICAL_URL,
} from '@/lib/constants';

const metadataTitle = 'MomTrack: Parenting Journal App for Moms (iOS)';
const metadataDescription =
  'MomTrack is a free parenting journal for moms. Capture photos, moods and milestones, share a family timeline, and make a hardcover yearbook.';
const shareDescription =
  'A free parenting journal for moms, on the App Store. Capture everyday moments and turn the year into a hardcover yearbook.';

describe('MomTrack product route', () => {
  it('defines MomTrack metadata and renders layout children', () => {
    expect(metadata.title).toBe(metadataTitle);
    expect(metadata.description).toBe(metadataDescription);
    expect(metadata.metadataBase?.toString()).toBe('https://bengreene.dev/');
    expect(metadata.alternates?.canonical).toBe('/momtrack');
    expect(metadata.openGraph?.title).toBe(metadataTitle);
    expect(metadata.openGraph?.description).toBe(shareDescription);
    expect((metadata.openGraph as { type?: string } | null | undefined)?.type).toBe('website');
    expect(metadata.openGraph?.url).toBe('/momtrack');
    expect(metadata.openGraph?.images).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          url: MOMTRACK_SHARE_IMAGE,
        }),
      ]),
    );
    expect((metadata.twitter as { card?: string } | null | undefined)?.card).toBe('summary');
    expect(metadata.twitter?.title).toBe(metadataTitle);
    expect(metadata.twitter?.description).toBe(shareDescription);
    expect(metadata.twitter?.images).toEqual(
      expect.arrayContaining([MOMTRACK_SHARE_IMAGE]),
    );

    expect(
      renderToStaticMarkup(
        <MomTrackLayout>
          <div>MomTrack child content</div>
        </MomTrackLayout>,
      ),
    ).toContain('MomTrack child content');
  });

  it('uses MomTrack art for every icon and link preview, never the DadTrack defaults', () => {
    const icons = metadata.icons as {
      apple: Array<{ url: string }>;
      icon: Array<{ url: string }>;
      shortcut: string[];
    };
    const urls = [
      ...icons.icon.map((icon) => icon.url),
      ...icons.apple.map((icon) => icon.url),
      ...icons.shortcut,
    ];

    expect(icons.icon.length).toBeGreaterThan(0);
    expect(icons.apple.length).toBeGreaterThan(0);
    expect(icons.shortcut.length).toBeGreaterThan(0);

    for (const url of urls) {
      expect(url).toMatch(/^\/images\/momtrack\/icons\//);
      expect(existsSync(join(process.cwd(), 'public', url))).toBe(true);
    }

    expect(existsSync(join(process.cwd(), 'public', MOMTRACK_SHARE_IMAGE))).toBe(true);
    expect(renderToStaticMarkup(<MomTrack />)).toContain(
      `${SITE_CANONICAL_URL}${MOMTRACK_SHARE_IMAGE}`,
    );
  });

  it('keeps the site favicon out of the app directory', () => {
    // Next prepends app/favicon.ico to every route's icons, even when a route sets its
    // own, so leaving it there would put the DadTrack icon ahead of MomTrack's.
    expect(existsSync(join(process.cwd(), 'src/app/favicon.ico'))).toBe(false);
    expect(existsSync(join(process.cwd(), 'public/favicon.ico'))).toBe(true);
  });

  it('renders the MomTrack live product story and screenshots', () => {
    const markup = renderToStaticMarkup(<MomTrack />);

    expect(markup).toContain('The mom journaling app');
    expect(markup).toContain('Free, private, no ads. On iPhone and iPad.');
    expect(markup).toContain('aria-label="Download on the App Store: MomTrack"');
    expect(markup).toContain('data-brand="momtrack"');
    expect(markup).toContain('data-tone="momtrack"');
    expect(markup).toContain(MOMTRACK_APP_STORE_URL);
    expect(markup).not.toContain('TestFlight');
    expect(markup).not.toContain('beta testing');
    expect(markup).not.toContain('Get it on Google Play');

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
      expect(markup).toContain(`/images/momtrack/${file}.webp`);
    }
    expect(markup).not.toContain('/images/momtrack/07-cloud-pending.png');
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
      expect(markup).not.toContain(`/images/momtrack/${file}.webp`);
    }

    expect(markup).toContain('Their childhood, one day at a time.');
    expect(markup).toContain('>Built by a dad for his wife.<');
    expect(markup).toContain('A few lines and a photo are enough to keep a day you don’t want to forget.');
    // New visitors learn what the app does before what changed in it.
    expect(markup.indexOf('What’s included')).toBeLessThan(markup.indexOf('New in 1.5.1'));
    expect(markup).toContain('type="button"');
    expect(markup).toContain('aria-label="Open A scrapbook family timeline screenshot"');
    expect(markup).toContain('Why MomTrack is different');
    expect(markup).toContain('Mom-focused');
    expect(markup).toContain('/feedback?app=momtrack');
    expect(markup).toMatch(/Want MomTrack on Android\? <a [^>]*href="\/feedback\?app=momtrack"[^>]*>Let me know<\/a>/);
    expect(markup).toMatch(/<a [^>]*href="\/feedback\?app=momtrack"[^>]*>tell me<\/a>/);
    expect(markup).not.toContain('and on Android, there’s');
    expect(markup).toContain('data-next-link="true"');
    expect(markup).not.toContain('md:col-span-2 md:mx-auto md:w-[calc(50%-0.75rem)]');
    expect(markup).toContain('"@type":"MobileApplication"');
    expect(markup).toContain('"@type":"FAQPage"');
    expect(markup).toContain('Is MomTrack on Android?');
    expect(markup).toMatch(/<a [^>]*href="\/dadtrack"[^>]*>DadTrack<\/a>/);
    expect(markup).toContain('MomTrack');
    expect(markup).toContain('iOS');
    expect(markup).toSatisfy((renderedMarkup: string) =>
      renderedMarkup.includes(`${SITE_CANONICAL_URL}/momtrack`) ||
      renderedMarkup.includes(`${SITE_CANONICAL_URL}\\/momtrack`),
    );
  });

  it('renders the paper sheet, the extras and what is coming soon', () => {
    const markup = renderToStaticMarkup(<MomTrack />);

    expect(markup).toContain('page-sheet');
    expect(markup).toContain('What’s included');
    expect(markup).toContain('Tap to enlarge');
    expect(markup).toContain('Also in the box');
    expect(markup).toContain('Find a memory');
    expect(markup).toContain('Mom Stats');
    expect(markup).not.toContain('Dad Stats');
    const highlights = markup.slice(markup.lastIndexOf('<section', markup.indexOf('New in 1.5.1')), markup.indexOf('Why MomTrack is different'));
    expect(highlights).toContain('New in 1.5.1');
    expect(highlights).toContain('/images/momtrack/09-height-chart.webp');
    expect(markup).toContain('Coming soon');
    expect(markup).toContain('Your journal, on the web');
    expect(markup).not.toContain('Up next');
    expect(markup).not.toContain('/images/dadtrack/');
    expect(markup).not.toContain('/images/shared/yearbook-cover-photo.webp');
    expect(markup).not.toContain('Smarter recaps');
    expect(markup).not.toContain('A refreshed look');
    expect(markup).not.toContain('In beta now, rolling out to everyone next.');
    expect(markup).toContain('Get MomTrack today');
    expect(markup).toContain('Free on the App Store.');

    expect(markup).not.toContain('polaroid-even');
    expect(markup).not.toContain('min-w-0 truncate');
  });

  it('shows every FAQ answer in full, matching the structured data', () => {
    const markup = renderToStaticMarkup(<MomTrack />);
    const questions = markup.slice(markup.indexOf('Common questions'));
    const visible = [...questions.matchAll(/<dd[^>]*>(.*?)<\/dd>/g)].map((match) => match[1].replace(/<[^>]+>/g, ''));

    expect(visible).toEqual(MOMTRACK_FAQ.map((item) => item.answer));
  });
});
