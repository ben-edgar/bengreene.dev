import { MOMTRACK_APP_STORE_URL } from './constants';

export type ProductFeature = {
  title: string;
  description: string;
  image: string;
  alt: string;
  iconKey: ProductFeatureIconKey;
  /** Shipped in the latest release; shown with a "New" tag. */
  isNew?: boolean;
};

export type ProductFeatureIconKey =
  | 'yearbook'
  | 'stats'
  | 'timeline'
  | 'milestone'
  | 'entry'
  | 'composer'
  | 'recap'
  | 'stickers'
  | 'ruler'
  | 'cloud';

export type ProductExtraIconKey =
  | 'mic'
  | 'images'
  | 'users'
  | 'widgets'
  | 'sparkles'
  | 'smile'
  | 'baby'
  | 'bell'
  | 'tablet'
  | 'flame'
  | 'search'
  | 'fileArchive';

export type ProductExtra = {
  label: string;
  detail: string;
  iconKey: ProductExtraIconKey;
  /** Shipped in the latest release; shown with a "New" tag. */
  isNew?: boolean;
};

export type ProductKeyPoint = {
  title: string;
  description: string;
};

export type ProductNoteIconKey = 'palette' | 'siblings' | 'bell' | 'quote' | 'cake' | 'moon' | 'laptop';

/** An icon, a title and a few words: a highlight of this release, or what's coming. */
export type ProductNote = {
  title: string;
  description: string;
  iconKey: ProductNoteIconKey;
};

export type ProductScreenshot = {
  image: string;
  alt: string;
};

export type ProductPageTheme = {
  /** Which cloth and accents the page wears. See globals.css. */
  brand: 'dadtrack' | 'momtrack';
};

type FeatureBlueprint = {
  title: string | ((parent: string) => string);
  description: (app: string) => string;
  file: string;
  alt: (app: string, parent: string) => string;
  iconKey: ProductFeatureIconKey;
  isNew?: boolean;
};

/** The public version the features, highlights and screenshots describe. */
export const PRODUCT_VERSION = '1.5.1';

/** The App Store's ten screenshots, in the App Store's order. */
const FEATURE_BLUEPRINTS: FeatureBlueprint[] = [
  {
    title: 'A scrapbook family timeline',
    description: () =>
      'Your days, gathered into monthly scrapbook chapters, with a color for each kid and birthdays marked along the way. Link with your partner to share one family timeline.',
    file: '01-home-feed',
    alt: (app) => `${app} Journal tab with taped polaroids of two children and a December entry with a photo of string lights`,
    iconKey: 'timeline',
    isNew: true,
  },
  {
    title: 'Scrapbook entry pages',
    description: () =>
      'Every memory gets its own page, with taped-up photos and your words on ruled paper. Scroll down to see what you wrote a month or a year ago.',
    file: '02-journal-entry-detail-magazine',
    alt: (app) => `${app} journal entry shown as a taped polaroid above a ruled note card`,
    iconKey: 'entry',
  },
  {
    title: 'Monthly & yearly recaps',
    description: () =>
      'Your month, told back to you as a story, with your photos and a card to share. Every January, you get the whole year. Just turn on AI features.',
    file: '03-monthly-recap',
    alt: (app) => `${app} monthly recap with a taped photo collage, the month’s theme, and stat stamps`,
    iconKey: 'recap',
  },
  {
    title: 'Yearbooks',
    description: () =>
      'Turn a child’s year, or the whole family’s, into a hardcover book. Pick a style, swap photos, edit the words, and work on it with your partner. It’s free to make, and you can order a printed copy from Lulu.',
    file: '04-yearbook-book',
    alt: (app) => `${app} yearbook preview, with a taped cover photo of a baby in a bear suit titled Leo’s 2025`,
    iconKey: 'yearbook',
  },
  {
    title: 'Stickers & margin notes',
    description: () =>
      'React to your partner’s entries with a sticker, or leave a handwritten note in the margin.',
    file: '05-partner-entry',
    alt: (app) => `${app} partner’s entry with sticker reactions on the photo and a handwritten margin note`,
    iconKey: 'stickers',
  },
  {
    title: 'Milestone Tracker',
    description: () =>
      'First steps, first snow, whatever matters to your family. It’s a keepsake, not a checklist, so nothing is ever overdue.',
    file: '06-milestone-tracker',
    alt: (app) => `${app} Milestone Tracker showing kept moments as captioned polaroids`,
    iconKey: 'milestone',
  },
  {
    title: (parent) => `${parent} Stats`,
    description: () =>
      'Your year in numbers, every December and January: your longest streak, your top mood, your crew, and more. Share any card you like.',
    file: '07-year-stats-streak',
    alt: (app, parent) => `${app} ${parent} Stats card for a longest streak of 112 days in a row, with a flame above a winding trail of dots`,
    iconKey: 'stats',
  },
  {
    title: 'Built for busy hands',
    description: () =>
      'Jot a few lines, or tap the mic and talk while you hold your kid. Save the funny things they say, word for word. If you get pulled away, your draft waits for you.',
    file: '08-journal-composer',
    alt: (app) => `${app} entry composer with lined paper, a microphone button, an “Add something they said” link, and a bar for photos, mood, people, and milestones`,
    iconKey: 'composer',
  },
  {
    title: 'A door-frame height chart',
    description: () =>
      'Mark every kid’s height on a door frame that moves with you, each in their own color. See how they compare at the same age.',
    file: '09-height-chart',
    alt: (app) => `${app} height chart with pencil marks for two children climbing one door frame, each child in their own color`,
    iconKey: 'ruler',
    isNew: true,
  },
  {
    title: 'Safe, private, and yours',
    description: () =>
      'Your journal lives on your phone. Turn on cloud backup to keep it safe, photos and all, and bring it back on a new phone.',
    file: '10-cloud-all-synced',
    alt: (app) => `${app} Me tab with cloud backup showing everything is backed up, above a card for sharing with a partner`,
    iconKey: 'cloud',
  },
];

function buildFeatures(app: string, parent: string, directory: string): ProductFeature[] {
  return FEATURE_BLUEPRINTS.map((blueprint) => ({
    title: typeof blueprint.title === 'function' ? blueprint.title(parent) : blueprint.title,
    description: blueprint.description(app),
    image: `/images/${directory}/${blueprint.file}.webp`,
    alt: blueprint.alt(app, parent),
    iconKey: blueprint.iconKey,
    ...(blueprint.isNew ? { isNew: true } : {}),
  }));
}

export const DADTRACK_FEATURES: ProductFeature[] = buildFeatures('DadTrack', 'Dad', 'dadtrack');

export const MOMTRACK_FEATURES: ProductFeature[] = buildFeatures('MomTrack', 'Mom', 'momtrack');

/** What the latest release added, for the section after the features. The same in both apps. */
export const PRODUCT_HIGHLIGHTS: ProductNote[] = [
  {
    title: 'A color for each child',
    description: 'Pick a color for each kid. You’ll see it on your timeline, your entries, and the height chart.',
    iconKey: 'palette',
  },
  {
    title: 'Siblings at the same age',
    description: 'See what an older brother or sister was up to when they were this little, right on your timeline.',
    iconKey: 'siblings',
  },
  {
    title: 'Nobody left out',
    description: 'The bedtime streak reminder says which kid you haven’t written about yet today.',
    iconKey: 'bell',
  },
  {
    title: 'Find what they said',
    description: 'Search now finds the funny things they said, the people who were there, and their milestones.',
    iconKey: 'quote',
  },
  {
    title: 'Birthday heads-up',
    description: 'The day before each birthday, a nudge asks what you want to remember about this year.',
    iconKey: 'cake',
  },
  {
    title: 'Late-night entries',
    description: 'Still up past midnight? A new entry starts on last night if you missed it.',
    iconKey: 'moon',
  },
];

/** The height chart, shown beside the highlights: both kids on one door frame, each in their own color. */
function findHighlightScreenshot(features: ProductFeature[]): ProductScreenshot {
  const { image, alt } = features.find((feature) => feature.iconKey === 'ruler')!;

  return { image, alt };
}

export const DADTRACK_HIGHLIGHT_SCREENSHOT = findHighlightScreenshot(DADTRACK_FEATURES);

export const MOMTRACK_HIGHLIGHT_SCREENSHOT = findHighlightScreenshot(MOMTRACK_FEATURES);

export const PRODUCT_EXTRAS: ProductExtra[] = [
  {
    label: 'Voice-to-text',
    detail: 'Journal hands-free while holding your kid.',
    iconKey: 'mic',
  },
  {
    label: 'Up to 5 photos an entry',
    detail: 'Share them straight in from your camera roll.',
    iconKey: 'images',
  },
  {
    label: 'People & groups',
    detail: 'Tag who was there, one by one or all at once.',
    iconKey: 'users',
  },
  {
    label: 'Home screen widgets',
    detail: 'Your streak, and a photo from this day in an earlier year.',
    iconKey: 'widgets',
  },
  {
    label: 'Daily tips',
    detail: 'AI parenting ideas based on what you write, if you want them.',
    iconKey: 'sparkles',
  },
  {
    label: 'Custom moods',
    detail: 'Track how you’re feeling, in your own words.',
    iconKey: 'smile',
  },
  {
    label: 'Multiple kids',
    detail: 'A color, timeline, and streak for each, plus one family timeline.',
    iconKey: 'baby',
    isNew: true,
  },
  {
    label: 'Smart reminders',
    detail: 'Photo prompts when you’re with your kids, and a nudge before birthdays.',
    iconKey: 'bell',
    isNew: true,
  },
  {
    label: 'Tablets & foldables',
    detail: 'Roomy two-column layouts that use the whole screen.',
    iconKey: 'tablet',
  },
  {
    label: 'Streaks & freezes',
    detail: 'Keep your streak going, with freezes for the days you miss.',
    iconKey: 'flame',
  },
  {
    label: 'Find a memory',
    detail: 'Search by quote, person, mood, or date, or tap Surprise me.',
    iconKey: 'search',
    isNew: true,
  },
  {
    label: 'Export anytime',
    detail: 'Save your whole journal, or just some days, to a file.',
    iconKey: 'fileArchive',
    isNew: true,
  },
];

export const DADTRACK_KEY_POINTS: ProductKeyPoint[] = [
  {
    title: 'Dad-focused',
    description: 'Built by a dad, for dads who don’t want to forget the little things.',
  },
  {
    title: 'A few lines is plenty',
    description: 'Snap a photo, say a few words, and you’re done. Years from now, you’ll be glad you wrote it.',
  },
  {
    title: 'Private by default',
    description:
      'No ads. Your journal stays on your phone until you choose to back it up, share it, or use AI features.',
  },
];

export const MOMTRACK_KEY_POINTS: ProductKeyPoint[] = [
  {
    title: 'Mom-focused',
    description:
      'Built by a dad for his wife, and for every mom who doesn’t want to forget the little things.',
  },
  {
    title: 'A few lines is plenty',
    description: 'Snap a photo, say a few words, and you’re done. Years from now, you’ll be glad you wrote it.',
  },
  {
    title: 'Private by default',
    description:
      'No ads. Your journal stays on your phone until you choose to back it up, share it, or use AI features.',
  },
];

/** The one thing in the works, the same for both apps. */
export const PRODUCT_COMING_SOON: ProductNote = {
  title: 'Your journal, on the web',
  description:
    'A web version of your journal is on the way, so you can add entries and edit your yearbooks from anywhere.',
  iconKey: 'laptop',
};

export const DADTRACK_PAGE_THEME: ProductPageTheme = {
  brand: 'dadtrack',
};

export const MOMTRACK_PAGE_THEME: ProductPageTheme = {
  brand: 'momtrack',
};

export const MOMTRACK_STORE_CTA = {
  key: 'ios',
  href: MOMTRACK_APP_STORE_URL,
  // Leads with the visible text, so voice control users can say what they see.
  buttonLabel: 'Download on the App Store: MomTrack',
  badgeLead: 'Download on the',
  badgeName: 'App Store',
} as const;

export type ProductLink = {
  label: string;
  href: string;
};

export type ProductFaqItem = {
  question: string;
  answer: string;
  /** A phrase in the answer to show as a link. It must appear in the answer once. */
  link?: { phrase: string; href: string };
};

/** MomTrack has no Android app. Requests go through the feedback form, to gauge demand. */
export const MOMTRACK_ANDROID_REQUEST: ProductLink = {
  label: 'Want MomTrack on Android? Let me know',
  href: '/feedback?app=momtrack',
};

/**
 * Plain questions people search for and ask AI assistants, answered on the page and in
 * FAQPage structured data. Every answer restates what the feature copy above already says.
 */
function buildFaq(app: string, sister: ProductFaqItem): ProductFaqItem[] {
  return [
    {
      question: `Is ${app} free?`,
      answer: `Yes. ${app} is free, with no ads. Yearbooks are free to make, too. You only pay if you order a printed copy.`,
    },
    {
      question: 'Can my partner and I share one journal?',
      answer:
        'Yes. Link with your partner to share one family timeline and make yearbooks together. You can still keep any entry just for you.',
    },
    {
      question: `Is my ${app} journal private?`,
      answer: 'Yes. Your journal stays on your phone until you choose to back it up, share it, or use AI features. There are no ads, and we don’t sell your data.',
    },
    {
      question: 'How do I print a yearbook?',
      answer: `Make your book in ${app}, then follow the steps to order a hardcover copy from Lulu, a book printing site. You’ll need cloud backup and AI features turned on.`,
    },
    {
      question: 'Does it work with more than one kid?',
      answer:
        'Yes. Each child gets their own timeline and color, and a yearbook can cover one child or the whole family.',
    },
    sister,
  ];
}

export const DADTRACK_FAQ: ProductFaqItem[] = buildFaq('DadTrack', {
  question: 'Is there a version for moms?',
  answer:
    'Yes. MomTrack has the same features, made for moms. It’s on the App Store for iPhone and iPad. Want it on Android? Let me know.',
  link: { phrase: 'Let me know', href: MOMTRACK_ANDROID_REQUEST.href },
});

export const MOMTRACK_FAQ: ProductFaqItem[] = buildFaq('MomTrack', {
  question: 'Is MomTrack on Android?',
  answer:
    'Not yet. It’s on iPhone and iPad today. If you’d like it on Android, tell me. If enough moms ask, I’ll build it.',
  link: { phrase: 'tell me', href: MOMTRACK_ANDROID_REQUEST.href },
});
