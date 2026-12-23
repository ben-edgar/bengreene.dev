import { describe, expect, it } from 'vitest';

import {
  DADTRACK_FEATURES,
  DADTRACK_KEY_POINTS,
  DADTRACK_PAGE_THEME,
  MOMTRACK_FEATURES,
  MOMTRACK_KEY_POINTS,
  MOMTRACK_PAGE_THEME,
  DADTRACK_HIGHLIGHTS,
  MOMTRACK_HIGHLIGHTS,
  PRODUCT_UP_NEXT,
  PRODUCT_EXTRAS,
} from './productContent';
import * as constants from './constants';
import * as productContent from './productContent';

const featureTitles = (parent: string) => [
  'A scrapbook family timeline',
  'Yearbooks',
  'A composer built for busy hands',
  'Stickers & margin notes',
  'Milestone Tracker',
  'Scrapbook entry pages',
  'Monthly recaps',
  `${parent} Stats`,
  'Yearbooks, made together',
  'Streaks, freezes & celebrations',
];

const SCREENSHOT_FILES = [
  '01-home-feed',
  '02-yearbook-book',
  '03-journal-composer',
  '04-partner-entry',
  '05-milestone-tracker',
  '06-journal-entry-detail-magazine',
  '07-monthly-recap',
  '08-year-stats-photos',
  '09-yearbooks-list',
  '10-streak',
];

// The 1.4.2 names, whose numbering this release replaced.
const RETIRED_SCREENSHOT_FILES = [
  '01-yearbook-book',
  '02-year-stats-photos',
  '03-yearbooks-list',
  '04-home-feed',
  '07-journal-composer',
  '08-monthly-recap',
  '09-partner-entry',
];

describe('product content', () => {
  it('defines the MomTrack App Store URL', () => {
    expect(constants.MOMTRACK_APP_STORE_URL).toBe(
      'https://apps.apple.com/us/app/momtrack-parenting-journal/id6758920295',
    );
  });

  it('uses ten DadTrack features with the 1.4.3 webp screenshots', () => {
    expect(DADTRACK_FEATURES.map((feature) => feature.title)).toEqual(featureTitles('Dad'));
    expect(DADTRACK_FEATURES.map((feature) => feature.image)).toEqual(
      SCREENSHOT_FILES.map((file) => `/images/dadtrack/${file}.webp`),
    );
    expect(DADTRACK_FEATURES[6].description).toContain('DadTrack writes a scrapbook recap');
    expect(DADTRACK_FEATURES[1].description).toContain('DadTrack gives you print-ready files');
  });

  it('only claims what every user of the public 1.4.3 build can see', () => {
    for (const features of [DADTRACK_FEATURES, MOMTRACK_FEATURES]) {
      const recap = features.find((feature) => feature.image.endsWith('07-monthly-recap.webp'));
      const stickers = features.find((feature) => feature.image.endsWith('04-partner-entry.webp'));
      const yearbook = features.find((feature) => feature.image.endsWith('02-yearbook-book.webp'));
      const stats = features.find((feature) => feature.image.endsWith('08-year-stats-photos.webp'));
      expect(`${recap?.title} ${recap?.description}`).not.toMatch(/yearly/i);
      // Partner notifications for new entries arrived in 1.4.3.
      expect(stickers?.description).toContain('Get a notification when your partner shares a new entry');
      // The app makes print files and points to Lulu; it does not sell or ship a book.
      expect(yearbook?.description).toContain('order a copy from Lulu');
      expect(yearbook?.description).not.toMatch(/order (it )?in the app|we ship/i);
      // Stats are only in the app in December and January.
      expect(stats?.description).toContain('every December and January');
      expect(stats?.description).toContain('14 days');
    }
  });

  it('flags the features 1.4.3 changed as new', () => {
    const newTitles = (features: typeof DADTRACK_FEATURES) =>
      features.filter((feature) => feature.isNew).map((feature) => feature.title);

    expect(newTitles(DADTRACK_FEATURES)).toEqual(['A composer built for busy hands', 'Stickers & margin notes']);
    expect(newTitles(MOMTRACK_FEATURES)).toEqual(['A composer built for busy hands', 'Stickers & margin notes']);
    // Non-new features omit the key entirely.
    expect('isNew' in DADTRACK_FEATURES[9]).toBe(false);
  });

  it('gives every feature descriptive alt text', () => {
    for (const feature of DADTRACK_FEATURES) {
      expect(feature.alt).toContain('DadTrack');
      expect(feature.alt.length).toBeGreaterThan(20);
    }
    for (const feature of MOMTRACK_FEATURES) {
      expect(feature.alt).toContain('MomTrack');
    }
  });

  it('uses ten MomTrack features with MomTrack asset paths', () => {
    expect(MOMTRACK_FEATURES).toHaveLength(10);
    expect(MOMTRACK_FEATURES.map((feature) => feature.image)).toEqual(
      SCREENSHOT_FILES.map((file) => `/images/momtrack/${file}.webp`),
    );
    expect(MOMTRACK_FEATURES.map((feature) => feature.title)).toEqual(featureTitles('Mom'));
    expect(MOMTRACK_FEATURES[6].description).toContain('MomTrack writes a scrapbook recap');
    expect(MOMTRACK_FEATURES[7].alt).toContain('MomTrack Mom Stats');
    expect(MOMTRACK_FEATURES.some((feature) => /DadTrack|Dad Stats/.test(`${feature.title} ${feature.description} ${feature.alt}`))).toBe(false);
  });

  it('no longer references the retired PNG screenshots', () => {
    const allImages = [...DADTRACK_FEATURES, ...MOMTRACK_FEATURES].map((feature) => feature.image);

    expect(allImages.some((image) => image.endsWith('.png'))).toBe(false);
    expect(allImages.some((image) => image.includes('cloud-pending'))).toBe(false);
  });

  it('does not reference the retired 1.4.2 screenshot files', () => {
    const allImages = [
      ...DADTRACK_FEATURES,
      ...MOMTRACK_FEATURES,
    ].map((entry) => entry.image);

    for (const file of RETIRED_SCREENSHOT_FILES) {
      expect(allImages.some((image) => image.endsWith(`/${file}.webp`))).toBe(false);
    }
  });

  it('lists twelve extras, flagging only the tablet and foldable layouts as new', () => {
    expect(PRODUCT_EXTRAS).toHaveLength(12);
    expect(PRODUCT_EXTRAS.map((extra) => extra.label)).toEqual([
      'Voice-to-text',
      'Up to 5 photos an entry',
      'People & groups',
      'Home screen widgets',
      'Daily tips',
      'Custom moods',
      'Multiple kids',
      'Smart reminders',
      'Tablets & foldables',
      'Cloud backup & sync',
      'Find a memory',
      'Export anytime',
    ]);
    expect(PRODUCT_EXTRAS.every((extra) => extra.detail.length > 0)).toBe(true);
    expect(new Set(PRODUCT_EXTRAS.map((extra) => extra.iconKey)).size).toBe(12);
    expect(PRODUCT_EXTRAS.filter((extra) => extra.isNew).map((extra) => extra.iconKey)).toEqual(['tablet']);
  });

  it('highlights what 1.4.3 added, in each app’s own name', () => {
    for (const [highlights, app, other] of [
      [DADTRACK_HIGHLIGHTS, 'DadTrack', 'MomTrack'],
      [MOMTRACK_HIGHLIGHTS, 'MomTrack', 'DadTrack'],
    ] as const) {
      expect(highlights.map((note) => note.title)).toEqual([
        'A door-frame height chart',
        'Things they said',
        `Share photos into ${app}`,
        'Your year, told back to you',
      ]);
      expect(JSON.stringify(highlights)).not.toContain(other);
      // The height chart is a keepsake, never medical advice.
      expect(highlights[0].description).not.toMatch(/percentile|healthy|growth curve/i);
      // The yearly recap only appears in January, and only with AI on and enough entries.
      expect(highlights[3].description).toContain('Every January');
      expect(highlights[3].description).toContain('AI features turned on and at least 20 entries');
    }
  });

  it('lists only unreleased work as up next', () => {
    expect(PRODUCT_UP_NEXT.map((group) => group.heading)).toEqual(['Coming in 1.5', 'On the workbench']);

    const items = PRODUCT_UP_NEXT.flatMap((group) => group.items);
    expect(new Set(items.map((item) => item.iconKey)).size).toBe(items.length);

    const shipped = [...DADTRACK_HIGHLIGHTS, ...DADTRACK_FEATURES].map((entry) => entry.title);
    expect(items.filter((item) => shipped.includes(item.title))).toEqual([]);
    // One list serves both pages, so it names neither app.
    expect(JSON.stringify(items)).not.toMatch(/DadTrack|MomTrack/);
  });

  it('defines DadTrack key points with the private-by-default copy', () => {
    expect(DADTRACK_KEY_POINTS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Private by default',
          description: expect.stringContaining('Local-first with no ads and no tracking'),
        }),
      ]),
    );
  });

  it('defines MomTrack key points with mom-focused and private-by-default positioning', () => {
    expect(MOMTRACK_KEY_POINTS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Mom-focused',
        }),
        expect.objectContaining({
          title: 'Private by default',
          description: expect.stringContaining('sees your photos only to make a yearbook, and only if you say yes'),
        }),
      ]),
    );
  });

  it('gives each brand its own cloth', () => {
    expect(DADTRACK_PAGE_THEME.brand).toBe('dadtrack');
    expect(MOMTRACK_PAGE_THEME.brand).toBe('momtrack');
  });

  it('no longer claims AI never sees photos, now that yearbooks can send them', () => {
    for (const point of [...DADTRACK_KEY_POINTS, ...MOMTRACK_KEY_POINTS]) {
      expect(point.description).not.toContain('never your photos');
    }
  });

  it('no longer exports the retired odd-grid helper', () => {
    expect('getOddFinalGridItemClass' in productContent).toBe(false);
  });

  it('defines the MomTrack store CTA using the App Store URL', () => {
    expect(productContent.MOMTRACK_STORE_CTA).toMatchObject({
      key: 'ios',
      buttonLabel: 'Download on the App Store: MomTrack',
      href: constants.MOMTRACK_APP_STORE_URL,
    });
  });

  it('gives every feature its own icon', () => {
    for (const features of [DADTRACK_FEATURES, MOMTRACK_FEATURES]) {
      expect(new Set(features.map((feature) => feature.iconKey)).size).toBe(features.length);
    }
  });

});
