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

export type ProductNoteIconKey = 'tabs' | 'shelf' | 'ruler' | 'cake' | 'dice' | 'draft' | 'laptop';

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
export const PRODUCT_VERSION = '1.5';

/** The App Store's ten screenshots, in the App Store's order. */
const FEATURE_BLUEPRINTS: FeatureBlueprint[] = [
  {
    title: 'A scrapbook family timeline',
    description: () =>
      'Your days, gathered into monthly scrapbook chapters, with birthdays marked along the way. Link with your partner to share one family timeline.',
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
    isNew: true,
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
    isNew: true,
  },
  {
    title: 'A door-frame height chart',
    description: () =>
      'Mark each kid’s height on a door frame that moves with you, and see how they compare at the same age.',
    file: '09-height-chart',
    alt: (app) => `${app} height chart with pencil marks climbing a door frame, from newborn to 3 years old`,
    iconKey: 'ruler',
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
    title: 'Four tabs',
    description: 'Journal, Growing, Books, and Me are each one tap away.',
    iconKey: 'tabs',
  },
  {
    title: 'Books on a shelf',
    description:
      'Your yearbooks stand on a wooden shelf, with your recaps right below. Tap a cover and it swings open.',
    iconKey: 'shelf',
  },
  {
    title: 'Growing',
    description:
      'The height chart and milestones live together, for one kid or all of them.',
    iconKey: 'ruler',
  },
  {
    title: 'Big days',
    description:
      'Birthdays get bunting, a party hat, and a ribbon on your timeline. New babies get a welcome, too.',
    iconKey: 'cake',
  },
  {
    title: 'Surprise me',
    description: 'Tap the die and an older memory drops onto the page.',
    iconKey: 'dice',
  },
  {
    title: 'Drafts that wait for you',
    description:
      'Get pulled away mid-entry? Your words and photos will be waiting.',
    iconKey: 'draft',
  },
];

/** The book shelf, shown beside the highlights. It is not one of the ten feature screenshots. */
function buildHighlightScreenshot(app: string, directory: string): ProductScreenshot {
  return {
    image: `/images/${directory}/books-shelf.webp`,
    alt: `${app} Books tab with three yearbooks standing on a shelf above a year of monthly recaps`,
  };
}

export const DADTRACK_HIGHLIGHT_SCREENSHOT = buildHighlightScreenshot('DadTrack', 'dadtrack');

export const MOMTRACK_HIGHLIGHT_SCREENSHOT = buildHighlightScreenshot('MomTrack', 'momtrack');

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
    detail: 'A timeline and streak for each, and one for the family.',
    iconKey: 'baby',
  },
  {
    label: 'Smart reminders',
    detail: 'Photo prompts for when you’re with your kids.',
    iconKey: 'bell',
  },
  {
    label: 'Tablets & foldables',
    detail: 'Roomy two-column layouts that use the whole screen.',
    iconKey: 'tablet',
    isNew: true,
  },
  {
    label: 'Streaks & freezes',
    detail: 'Keep your streak going, with freezes for the days you miss.',
    iconKey: 'flame',
  },
  {
    label: 'Find a memory',
    detail: 'Search by word, child, mood, person, or date.',
    iconKey: 'search',
  },
  {
    label: 'Export anytime',
    detail: 'Save your whole journal to a file you keep.',
    iconKey: 'fileArchive',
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
        'Yes. Each child gets their own timeline, and a yearbook can cover one child or the whole family.',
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
