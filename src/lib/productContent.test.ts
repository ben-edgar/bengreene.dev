import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  DADTRACK_FEATURES,
  DADTRACK_KEY_POINTS,
  DADTRACK_PAGE_THEME,
  MOMTRACK_FEATURES,
  MOMTRACK_KEY_POINTS,
  MOMTRACK_PAGE_THEME,
  DADTRACK_HIGHLIGHT_SCREENSHOT,
  MOMTRACK_HIGHLIGHT_SCREENSHOT,
  DADTRACK_FAQ,
  MOMTRACK_FAQ,
  MOMTRACK_ANDROID_REQUEST,
  PRODUCT_COMING_SOON,
  PRODUCT_EXTRAS,
  PRODUCT_HIGHLIGHTS,
} from './productContent';
import * as constants from './constants';
import * as productContent from './productContent';

const featureTitles = (parent: string) => [
  'A scrapbook family timeline',
  'Scrapbook entry pages',
  'Monthly & yearly recaps',
  'Yearbooks',
  'Stickers & margin notes',
  'Milestone Tracker',
  `${parent} Stats`,
  'Built for busy hands',
  'A door-frame height chart',
  'Safe, private, and yours',
];

// The App Store's order for 1.5.1, the same as for 1.5.
const SCREENSHOT_FILES = [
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
];

// Names from earlier releases: the 1.4.3 numbering, and the book shelf that led 1.5.
const RETIRED_SCREENSHOT_FILES = [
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
];

describe('product content', () => {
  it('defines the MomTrack App Store URL', () => {
    expect(constants.MOMTRACK_APP_STORE_URL).toBe(
      'https://apps.apple.com/us/app/momtrack-parenting-journal/id6758920295',
    );
  });

  it('uses ten DadTrack features with the App Store’s webp screenshots', () => {
    expect(DADTRACK_FEATURES.map((feature) => feature.title)).toEqual(featureTitles('Dad'));
    expect(DADTRACK_FEATURES.map((feature) => feature.image)).toEqual(
      SCREENSHOT_FILES.map((file) => `/images/dadtrack/${file}.webp`),
    );
    expect(DADTRACK_FEATURES[2].description).toContain('Your month, told back to you');
    expect(DADTRACK_FAQ[3].answer).toContain('Make your book in DadTrack');
  });

  it('keeps the short copy honest about what turns a feature on', () => {
    for (const [features, faq] of [
      [DADTRACK_FEATURES, DADTRACK_FAQ],
      [MOMTRACK_FEATURES, MOMTRACK_FAQ],
    ] as const) {
      const byFile = (file: string) => features.find((feature) => feature.image.endsWith(`${file}.webp`));
      const recap = byFile('03-monthly-recap');
      const yearbook = byFile('04-yearbook-book');
      const stats = byFile('07-year-stats-streak');
      const heights = byFile('09-height-chart');
      const printing = faq.find((item) => item.question === 'How do I print a yearbook?');
      // Recaps need AI on, and the yearly one only appears in January.
      expect(recap?.description).toContain('turn on AI features');
      expect(recap?.description).toContain('Every January');
      // The app makes print files and points to Lulu; it does not sell or ship a book.
      expect(yearbook?.description).toContain('order a printed copy from Lulu');
      expect(yearbook?.description).not.toMatch(/order (it )?in the app|we ship/i);
      expect(printing?.answer).toContain('cloud backup and AI features turned on');
      // Stats are only in the app in December and January.
      expect(stats?.description).toContain('every December and January');
      // The height chart is a keepsake, never medical advice.
      expect(heights?.description).not.toMatch(/percentile|healthy|growth curve/i);
    }
  });

  it('stays short enough to skim', () => {
    const words = (text: string) => text.split(/\s+/).length;
    const tooLong = (texts: string[], limit: number) => texts.filter((text) => words(text) > limit);

    for (const features of [DADTRACK_FEATURES, MOMTRACK_FEATURES]) {
      expect(tooLong(features.map((feature) => feature.description), 40)).toEqual([]);
    }
    expect(tooLong([...PRODUCT_HIGHLIGHTS, PRODUCT_COMING_SOON].map((note) => note.description), 22)).toEqual([]);
    expect(tooLong(PRODUCT_EXTRAS.map((extra) => extra.detail), 12)).toEqual([]);
    expect(tooLong([...DADTRACK_KEY_POINTS, ...MOMTRACK_KEY_POINTS].map((point) => point.description), 22)).toEqual([]);
    expect(tooLong([...DADTRACK_FAQ, ...MOMTRACK_FAQ].map((item) => item.answer), 32)).toEqual([]);
  });

  it('flags the features 1.5.1 changed as new', () => {
    const newTitles = (features: typeof DADTRACK_FEATURES) =>
      features.filter((feature) => feature.isNew).map((feature) => feature.title);
    const expected = ['A scrapbook family timeline', 'A door-frame height chart'];

    expect(newTitles(DADTRACK_FEATURES)).toEqual(expected);
    expect(newTitles(MOMTRACK_FEATURES)).toEqual(expected);
    // Non-new features omit the key entirely.
    expect('isNew' in DADTRACK_FEATURES[9]).toBe(false);
  });

  it('ships a file for every screenshot', () => {
    const images = [
      ...DADTRACK_FEATURES,
      ...MOMTRACK_FEATURES,
      DADTRACK_HIGHLIGHT_SCREENSHOT,
      MOMTRACK_HIGHLIGHT_SCREENSHOT,
    ].map((entry) => entry.image);

    expect(images.filter((image) => !existsSync(join(process.cwd(), 'public', image)))).toEqual([]);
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
    expect(MOMTRACK_FEATURES[2].description).toContain('Your month, told back to you');
    expect(MOMTRACK_FEATURES[6].alt).toContain('MomTrack Mom Stats');
    expect(MOMTRACK_FEATURES.some((feature) => /DadTrack|Dad Stats/.test(`${feature.title} ${feature.description} ${feature.alt}`))).toBe(false);
  });

  it('no longer references the retired PNG screenshots', () => {
    const allImages = [...DADTRACK_FEATURES, ...MOMTRACK_FEATURES].map((feature) => feature.image);

    expect(allImages.some((image) => image.endsWith('.png'))).toBe(false);
    expect(allImages.some((image) => image.includes('cloud-pending'))).toBe(false);
  });

  it('does not reference retired screenshot files', () => {
    const allImages = [
      ...DADTRACK_FEATURES,
      ...MOMTRACK_FEATURES,
      DADTRACK_HIGHLIGHT_SCREENSHOT,
      MOMTRACK_HIGHLIGHT_SCREENSHOT,
    ].map((entry) => entry.image);

    for (const file of RETIRED_SCREENSHOT_FILES) {
      expect(allImages.some((image) => image.endsWith(`/${file}.webp`))).toBe(false);
    }
  });

  it('lists twelve extras, flagging the ones 1.5.1 changed as new', () => {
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
      'Streaks & freezes',
      'Find a memory',
      'Export anytime',
    ]);
    expect(PRODUCT_EXTRAS.every((extra) => extra.detail.length > 0)).toBe(true);
    expect(new Set(PRODUCT_EXTRAS.map((extra) => extra.iconKey)).size).toBe(12);
    expect(PRODUCT_EXTRAS.filter((extra) => extra.isNew).map((extra) => extra.iconKey)).toEqual([
      'baby',
      'bell',
      'search',
      'fileArchive',
    ]);
  });

  it('highlights what 1.5.1 added, beside each app’s own height chart', () => {
    expect(PRODUCT_HIGHLIGHTS.map((note) => note.title)).toEqual([
      'A color for each child',
      'Siblings at the same age',
      'Nobody left out',
      'Find what they said',
      'Birthday heads-up',
      'Late-night entries',
    ]);
    // One list serves both pages, so it names neither app.
    expect(JSON.stringify(PRODUCT_HIGHLIGHTS)).not.toMatch(/DadTrack|MomTrack/);
    expect(DADTRACK_HIGHLIGHT_SCREENSHOT).toMatchObject({
      image: '/images/dadtrack/09-height-chart.webp',
      alt: expect.stringContaining('DadTrack height chart'),
    });
    expect(MOMTRACK_HIGHLIGHT_SCREENSHOT).toMatchObject({
      image: '/images/momtrack/09-height-chart.webp',
      alt: expect.stringContaining('MomTrack height chart'),
    });
  });

  it('teases the web version as the one thing coming soon, without an address', () => {
    expect(PRODUCT_COMING_SOON.description).toMatch(/web version of your journal/);
    expect(PRODUCT_COMING_SOON.description).toContain('add entries and edit your yearbooks from anywhere');
    expect(JSON.stringify(PRODUCT_COMING_SOON)).not.toMatch(/https?:|\.dev|\.com|DadTrack|MomTrack/);

    const shipped = [...PRODUCT_HIGHLIGHTS, ...DADTRACK_FEATURES].map((entry) => entry.title);
    expect(shipped).not.toContain(PRODUCT_COMING_SOON.title);
  });

  it('no longer promises no tracking, now that 1.5 counts which features get used', () => {
    expect(
      JSON.stringify([DADTRACK_KEY_POINTS, MOMTRACK_KEY_POINTS, DADTRACK_FAQ, MOMTRACK_FAQ]),
    ).not.toMatch(/no tracking/i);
  });

  it('defines DadTrack key points with the private-by-default copy', () => {
    expect(DADTRACK_KEY_POINTS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Private by default',
          description: expect.stringContaining('Your journal stays on your phone until you choose'),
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
          description: expect.stringContaining('back it up, share it, or use AI features'),
        }),
      ]),
    );
  });

  it('gives each brand its own cloth', () => {
    expect(DADTRACK_PAGE_THEME.brand).toBe('dadtrack');
    expect(MOMTRACK_PAGE_THEME.brand).toBe('momtrack');
  });

  it('never promises AI sees your photos only with your say, since a partner’s yearbook can include them', () => {
    for (const point of [...DADTRACK_KEY_POINTS, ...MOMTRACK_KEY_POINTS]) {
      expect(point.description).not.toMatch(/never your photos|only if you say yes/);
    }
  });

  it('no longer exports the retired odd-grid helper', () => {
    expect('getOddFinalGridItemClass' in productContent).toBe(false);
  });

  it('invites requests for MomTrack on Android instead of sending moms to DadTrack', () => {
    const android = MOMTRACK_FAQ.find((item) => item.question === 'Is MomTrack on Android?');
    const forMoms = DADTRACK_FAQ.find((item) => item.question === 'Is there a version for moms?');

    expect(MOMTRACK_ANDROID_REQUEST.href).toBe('/feedback?app=momtrack');
    expect(android?.answer).toMatch(/^Not yet\./);
    expect(android?.answer).toContain('If enough moms ask, I’ll build it.');
    expect(android?.answer).not.toContain('DadTrack');
    expect(android?.link?.href).toBe(MOMTRACK_ANDROID_REQUEST.href);
    expect(forMoms?.link?.href).toBe(MOMTRACK_ANDROID_REQUEST.href);
  });

  it('links a phrase that appears once in its answer', () => {
    const linked = [...DADTRACK_FAQ, ...MOMTRACK_FAQ].filter((item) => item.link);

    expect(linked).toHaveLength(2);
    for (const item of linked) {
      expect(item.answer.split(item.link!.phrase)).toHaveLength(2);
    }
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
