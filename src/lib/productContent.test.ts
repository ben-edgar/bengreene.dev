import { describe, expect, it } from 'vitest';

import {
  DADTRACK_FEATURES,
  DADTRACK_KEY_POINTS,
  DADTRACK_PAGE_THEME,
  MOMTRACK_FEATURES,
  MOMTRACK_KEY_POINTS,
  MOMTRACK_PAGE_THEME,
  DADTRACK_UP_NEXT,
  MOMTRACK_UP_NEXT,
  PRODUCT_EXTRAS,
} from './productContent';
import * as constants from './constants';
import * as productContent from './productContent';

const featureTitles = (parent: string) => [
  'Yearbooks',
  `${parent} Stats`,
  'Yearbooks, made together',
  'A scrapbook family timeline',
  'Milestone Tracker',
  'Scrapbook entry pages',
  'A composer built for busy hands',
  'Monthly recaps',
  'Stickers & margin notes',
  'Streaks, freezes & celebrations',
];

const SCREENSHOT_FILES = [
  '01-yearbook-book',
  '02-year-stats-photos',
  '03-yearbooks-list',
  '04-home-feed',
  '05-milestone-tracker',
  '06-journal-entry-detail-magazine',
  '07-journal-composer',
  '08-monthly-recap',
  '09-partner-entry',
  '10-streak',
];

// The 1.4 set, whose numbering this release replaced.
const RETIRED_SCREENSHOT_FILES = [
  '01-home-feed',
  '02-milestone-tracker',
  '03-journal-entry-detail-magazine',
  '04-journal-composer',
  '05-monthly-recap',
  '06-partner-entry',
  '07-streak',
  '08-search',
];

describe('product content', () => {
  it('defines the MomTrack App Store URL', () => {
    expect(constants.MOMTRACK_APP_STORE_URL).toBe(
      'https://apps.apple.com/us/app/momtrack-parenting-journal/id6758920295',
    );
  });

  it('uses ten DadTrack features with the 1.4.2 webp screenshots', () => {
    expect(DADTRACK_FEATURES.map((feature) => feature.title)).toEqual(featureTitles('Dad'));
    expect(DADTRACK_FEATURES.map((feature) => feature.image)).toEqual(
      SCREENSHOT_FILES.map((file) => `/images/dadtrack/${file}.webp`),
    );
    expect(DADTRACK_FEATURES[7].description).toContain('DadTrack writes a scrapbook recap');
    expect(DADTRACK_FEATURES[0].description).toContain('DadTrack gives you print-ready files');
  });

  it('only claims what every user of the public 1.4.2 build can see', () => {
    for (const features of [DADTRACK_FEATURES, MOMTRACK_FEATURES]) {
      const recap = features.find((feature) => feature.image.endsWith('08-monthly-recap.webp'));
      const stickers = features.find((feature) => feature.image.endsWith('09-partner-entry.webp'));
      const yearbook = features.find((feature) => feature.image.endsWith('01-yearbook-book.webp'));
      const stats = features.find((feature) => feature.image.endsWith('02-year-stats-photos.webp'));
      // The yearly recap ships dormant: none exists until January, so no copy sells it.
      // (The Home screenshot's alt text still names the card it shows.)
      for (const feature of features) {
        expect(`${feature.title} ${feature.description}`).not.toMatch(/yearly recap/i);
      }
      expect(`${recap?.title} ${recap?.description}`).not.toMatch(/yearly/i);
      // Partner notifications are not yet delivered on iOS.
      expect(stickers?.description).not.toMatch(/notif/i);
      // The app makes print files and points to Lulu; it does not sell or ship a book.
      expect(yearbook?.description).toContain('order a copy from Lulu');
      expect(yearbook?.description).not.toMatch(/order (it )?in the app|we ship/i);
      // Stats are only in the app in December and January.
      expect(stats?.description).toContain('every December and January');
      expect(stats?.description).toContain('14 days');
    }
  });

  it('flags the headline 1.4.2 features as new', () => {
    const newTitles = (features: typeof DADTRACK_FEATURES) =>
      features.filter((feature) => feature.isNew).map((feature) => feature.title);

    expect(newTitles(DADTRACK_FEATURES)).toEqual(['Yearbooks', 'Dad Stats', 'Yearbooks, made together']);
    expect(newTitles(MOMTRACK_FEATURES)).toEqual(['Yearbooks', 'Mom Stats', 'Yearbooks, made together']);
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
    expect(MOMTRACK_FEATURES[7].description).toContain('MomTrack writes a scrapbook recap');
    expect(MOMTRACK_FEATURES[1].alt).toContain('MomTrack Mom Stats');
    expect(MOMTRACK_FEATURES.some((feature) => /DadTrack|Dad Stats/.test(`${feature.title} ${feature.description} ${feature.alt}`))).toBe(false);
  });

  it('no longer references the retired PNG screenshots', () => {
    const allImages = [...DADTRACK_FEATURES, ...MOMTRACK_FEATURES].map((feature) => feature.image);

    expect(allImages.some((image) => image.endsWith('.png'))).toBe(false);
    expect(allImages.some((image) => image.includes('cloud-pending'))).toBe(false);
  });

  it('does not reference the retired 1.4 screenshot files', () => {
    const allImages = [
      ...DADTRACK_FEATURES,
      ...MOMTRACK_FEATURES,
    ].map((entry) => entry.image);

    for (const file of RETIRED_SCREENSHOT_FILES) {
      expect(allImages.some((image) => image.endsWith(`/${file}.webp`))).toBe(false);
    }
  });

  it('lists twelve extras, flagging only the redesigned widgets as new', () => {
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
      'Made for iPad, too',
      'Cloud backup & sync',
      'Find a memory',
      'Export anytime',
    ]);
    expect(PRODUCT_EXTRAS.every((extra) => extra.detail.length > 0)).toBe(true);
    expect(new Set(PRODUCT_EXTRAS.map((extra) => extra.iconKey)).size).toBe(12);
    expect(PRODUCT_EXTRAS.filter((extra) => extra.isNew).map((extra) => extra.iconKey)).toEqual(['widgets']);
  });

  it('replaces the shipped Yearbooks coming-soon entry with an up-next list', () => {
    expect('PRODUCT_ROADMAP' in productContent).toBe(false);
    expect('PRODUCT_COMING_SOON' in productContent).toBe(false);

    for (const [upNext, app] of [
      [DADTRACK_UP_NEXT, 'DadTrack'],
      [MOMTRACK_UP_NEXT, 'MomTrack'],
    ] as const) {
      expect(upNext.map((group) => group.heading)).toEqual(['Coming in the next update', 'On the workbench']);
      expect(upNext[0].items.map((item) => item.title)).toEqual([
        'Things they said',
        'A door-frame height chart',
        `Share photos into ${app}`,
      ]);
      expect(upNext[1].items.map((item) => item.title)).toEqual(['A quicker composer', 'A first look around Home']);

      const items = upNext.flatMap((group) => group.items);
      expect(items.every((item) => item.description.length > 0)).toBe(true);
      expect(new Set(items.map((item) => item.iconKey)).size).toBe(items.length);
      // Shipped in 1.4.2, so no longer upcoming.
      expect(items.map((item) => item.title).join(' ')).not.toMatch(/Yearbook|Stats/);
    }
    // The height chart is a keepsake, never medical advice.
    expect(DADTRACK_UP_NEXT[0].items[1].description).not.toMatch(/percentile|healthy|growth curve/i);
    expect(MOMTRACK_UP_NEXT[0].items[2].description).not.toContain('DadTrack');
    // A shared photo joins that day's entry when there is one, so never promise a new entry.
    expect(DADTRACK_UP_NEXT[0].items[2].description).toContain('that day’s entry');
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
