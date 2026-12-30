import type { Metadata } from 'next';

import {
  DADTRACK_APP_STORE_URL,
  DADTRACK_GOOGLE_PLAY_URL,
  MOMTRACK_APP_STORE_URL,
  MOMTRACK_SHARE_IMAGE,
  SITE_CANONICAL_URL,
} from './constants';
import type { ProductFaqItem, ProductFeature, ProductNote } from './productContent';

/**
 * Structured data (JSON-LD) shared across the site. Search engines and AI assistants read
 * these to tell which Ben Greene this is and what DadTrack, MomTrack and Huebreaker are.
 *
 * Keep every value here something the site itself says. No ratings, review counts or
 * download numbers: Google penalizes markup that the page can't back up.
 */

export const LINKEDIN_URL = 'https://www.linkedin.com/in/ben-greene-dev/';
export const GITHUB_URL = 'https://github.com/ben-edgar';

/**
 * Search and AI crawlers named on purpose, so the site can be cited in ChatGPT, Claude,
 * Perplexity, Gemini and Copilot answers as well as found in search. Everything is allowed;
 * the redirect and invite pages keep themselves out of indexes with noindex instead, which a
 * crawler can only see if it is allowed to fetch them.
 */
export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
];

/**
 * Every page worth indexing. /get, /invite and /waitlist are left out: they are
 * redirects or app hand-offs and carry noindex.
 */
export const SITEMAP_PATHS = [
  '/',
  '/dadtrack',
  '/momtrack',
  '/huebreaker',
  '/huebreaker/about',
  '/about',
  '/feedback',
  '/privacy',
];

export const PERSON_ID = `${SITE_CANONICAL_URL}/#person`;
export const WEBSITE_ID = `${SITE_CANONICAL_URL}/#website`;

export function absoluteUrl(path: string): string {
  return `${SITE_CANONICAL_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Ben, once, so every other entity can point at him by @id. */
export const PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Ben Greene',
  url: `${SITE_CANONICAL_URL}/`,
  jobTitle: 'Senior Engineering Manager',
  worksFor: { '@type': 'Organization', name: 'Arcadia' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Virginia' },
  description:
    'Engineering leader and dad who builds DadTrack and MomTrack, journaling apps for parents, and Huebreaker, a browser game built by local AI models.',
  knowsAbout: [
    'Engineering leadership',
    'Mentoring engineers',
    'AI-driven software development',
    'Local LLMs',
    'Mobile app development',
    'Flutter',
    'React',
    'Next.js',
  ],
  sameAs: [LINKEDIN_URL, GITHUB_URL],
};

/** Site-wide graph, rendered by the root layout on every page. */
export const SITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: `${SITE_CANONICAL_URL}/`,
      name: 'Ben Greene',
      description:
        'Ben Greene’s site: DadTrack and MomTrack, parenting journal apps, and Huebreaker, a game local AI models built overnight.',
      inLanguage: 'en-US',
      publisher: { '@id': PERSON_ID },
    },
    PERSON_SCHEMA,
  ],
};

export const ABOUT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: absoluteUrl('/about'),
  name: 'About Ben Greene',
  isPartOf: { '@id': WEBSITE_ID },
  mainEntity: { '@id': PERSON_ID },
};

type AppSchemaInput = {
  name: string;
  storeName: string;
  path: string;
  description: string;
  operatingSystem: string;
  image: string;
  storeUrls: string[];
  features: ProductFeature[];
  highlights: ProductNote[];
};

function appSchema({
  name,
  storeName,
  path,
  description,
  operatingSystem,
  image,
  storeUrls,
  features,
  highlights,
}: AppSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    '@id': `${absoluteUrl(path)}#app`,
    name,
    alternateName: storeName,
    description,
    url: absoluteUrl(path),
    image: absoluteUrl(image),
    screenshot: features.slice(0, 5).map((feature) => absoluteUrl(feature.image)),
    applicationCategory: 'LifestyleApplication',
    applicationSubCategory: 'Parenting journal',
    operatingSystem,
    featureList: [...features, ...highlights].map((entry) => entry.title),
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    downloadUrl: storeUrls,
    sameAs: storeUrls,
  };
}

export function dadTrackSchema(features: ProductFeature[], highlights: ProductNote[]) {
  return appSchema({
    name: 'DadTrack',
    storeName: 'DadTrack: Parenting Journal',
    path: '/dadtrack',
    description:
      'A free parenting journal for dads. Capture photos, voice-to-text entries, moods, milestones and heights, share a family timeline with your partner, and turn the year into a hardcover yearbook.',
    operatingSystem: 'iOS, Android',
    image: '/opengraph-image.png',
    storeUrls: [DADTRACK_APP_STORE_URL, DADTRACK_GOOGLE_PLAY_URL],
    features,
    highlights,
  });
}

export function momTrackSchema(features: ProductFeature[], highlights: ProductNote[]) {
  return appSchema({
    name: 'MomTrack',
    storeName: 'MomTrack: Parenting Journal',
    path: '/momtrack',
    description:
      'A free parenting journal for moms. Capture photos, voice-to-text entries, moods, milestones and heights, share a family timeline with your partner, and turn the year into a hardcover yearbook.',
    operatingSystem: 'iOS',
    image: MOMTRACK_SHARE_IMAGE,
    storeUrls: [MOMTRACK_APP_STORE_URL],
    features,
    highlights,
  });
}

export function faqSchema(path: string, items: ProductFaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: absoluteUrl(path),
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function huebreakerSchema(latestVersion: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    '@id': `${absoluteUrl('/huebreaker')}#game`,
    name: 'HUEBREAKER',
    alternateName: 'Huebreaker',
    description:
      'A free neon arcade space shooter you play in the browser. Your shots are magenta or cyan, and only a matching shot breaks a drone. Every line of the game was written by local AI models, Qwen (v1 to v5) and Muse Glimmer (v6), in unattended overnight runs on a laptop.',
    url: absoluteUrl('/huebreaker'),
    image: absoluteUrl('/games/huebreaker/preview.png'),
    genre: ['Arcade', 'Shoot ’em up'],
    gamePlatform: 'Web browser',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any (web browser)',
    playMode: 'SinglePlayer',
    softwareVersion: latestVersion,
    inLanguage: 'en',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    creator: { '@id': PERSON_ID },
    subjectOf: {
      '@type': 'WebPage',
      url: absoluteUrl('/huebreaker/about'),
      name: 'How Huebreaker was built',
    },
  };
}

/**
 * JSON for a <script type="application/ld+json">. Escapes "<" so no string in the data
 * can close the script tag early.
 */
export function toJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

type ShareImage = { url: string; width: number; height: number; alt: string };

export const DEFAULT_SHARE_IMAGE: ShareImage = {
  url: '/opengraph-image.png',
  width: 1024,
  height: 1024,
  alt: 'DadTrack app icon',
};

export const HUEBREAKER_SHARE_IMAGE: ShareImage = {
  url: '/games/huebreaker/preview.png',
  width: 1200,
  height: 630,
  alt: 'HUEBREAKER in neon magenta and cyan over a starfield',
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  /** Shorter copy for link previews, where the card shows less. Defaults to description. */
  shareDescription?: string;
  image?: ShareImage;
  noindex?: boolean;
};

/**
 * Title, description, canonical and link-preview tags for one page. Next replaces a
 * parent's openGraph and twitter objects wholesale rather than merging them, so a page that
 * sets only a title would otherwise show the home page's card when shared.
 */
export function pageMetadata({
  title,
  description,
  path,
  shareDescription = description,
  image = DEFAULT_SHARE_IMAGE,
  noindex = false,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    metadataBase: new URL(SITE_CANONICAL_URL),
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description: shareDescription,
      siteName: 'Ben Greene',
      locale: 'en_US',
      type: 'website',
      url: path,
      images: [image],
    },
    twitter: {
      card: image.width > image.height ? 'summary_large_image' : 'summary',
      title,
      description: shareDescription,
      images: [image.url],
    },
  };
}
