import { describe, expect, it } from 'vitest';

import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { DADTRACK_FAQ, DADTRACK_FEATURES, DADTRACK_HIGHLIGHTS, MOMTRACK_FAQ } from '@/lib/productContent';
import {
  AI_CRAWLERS,
  dadTrackSchema,
  faqSchema,
  pageMetadata,
  PERSON_ID,
  SITE_SCHEMA,
  toJsonLd,
} from '@/lib/seo';

describe('robots.txt', () => {
  it('allows every crawler, AI crawlers included, and points at the sitemap', () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

    expect(rules.every((rule) => rule.allow === '/' && !rule.disallow)).toBe(true);
    expect(rules.flatMap((rule) => rule.userAgent)).toEqual(
      expect.arrayContaining(['*', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']),
    );
    expect(AI_CRAWLERS).toContain('OAI-SearchBot');
    expect(result.sitemap).toBe('https://bengreene.dev/sitemap.xml');
  });
});

describe('sitemap.xml', () => {
  it('lists the indexable pages and leaves out the noindex redirects', () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).toEqual(
      expect.arrayContaining([
        'https://bengreene.dev/',
        'https://bengreene.dev/dadtrack',
        'https://bengreene.dev/momtrack',
        'https://bengreene.dev/huebreaker',
        'https://bengreene.dev/huebreaker/about',
        'https://bengreene.dev/about',
      ]),
    );
    expect(urls.some((url) => /\/(get|invite|waitlist)$/.test(url))).toBe(false);
  });
});

describe('structured data', () => {
  it('describes Ben once and points the apps at him by id', () => {
    const person = SITE_SCHEMA['@graph'].find((node) => node['@type'] === 'Person');

    expect(person).toMatchObject({ '@id': PERSON_ID, name: 'Ben Greene' });
    expect(dadTrackSchema(DADTRACK_FEATURES, DADTRACK_HIGHLIGHTS)).toMatchObject({
      '@type': 'MobileApplication',
      name: 'DadTrack',
      author: { '@id': PERSON_ID },
      offers: { price: '0' },
    });
  });

  it('claims no ratings or download counts the site cannot back up', () => {
    const json = toJsonLd(dadTrackSchema(DADTRACK_FEATURES, DADTRACK_HIGHLIGHTS));

    expect(json).not.toMatch(/aggregateRating|ratingValue|reviewCount|interactionCount/);
  });

  it('turns each question into an FAQ entry', () => {
    const faq = faqSchema('/momtrack', MOMTRACK_FAQ);

    expect(faq.mainEntity).toHaveLength(MOMTRACK_FAQ.length);
    expect(faq.mainEntity[0]).toMatchObject({
      '@type': 'Question',
      name: MOMTRACK_FAQ[0].question,
      acceptedAnswer: { text: MOMTRACK_FAQ[0].answer },
    });
    expect(DADTRACK_FAQ.map((item) => item.question)).toContain('Is DadTrack free?');
  });

  it('escapes < so a string cannot close the script tag', () => {
    expect(toJsonLd({ text: '</script><script>alert(1)</script>' })).not.toContain('</script>');
  });
});

describe('pageMetadata', () => {
  it('gives every page its own preview card instead of inheriting the home page', () => {
    const metadata = pageMetadata({ title: 'Get DadTrack', description: 'd', path: '/get', noindex: true });

    expect(metadata.openGraph).toMatchObject({ title: 'Get DadTrack', url: '/get' });
    expect(metadata.twitter).toMatchObject({ title: 'Get DadTrack', card: 'summary' });
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe('/get');
  });

  it('uses the large card for wide images', () => {
    const metadata = pageMetadata({
      title: 't',
      description: 'd',
      path: '/huebreaker',
      image: { url: '/x.png', width: 1200, height: 630, alt: 'x' },
    });

    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });
});
