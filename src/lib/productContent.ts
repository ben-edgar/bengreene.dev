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
      'Your days, gathered into monthly chapters on a paper scrapbook, with birthdays, ages, and your 100th entry marked along the way. Link with your partner to share one family timeline, keep any entry private, and pick Compact, Standard, or Large cards.',
    file: '01-home-feed',
    alt: (app) => `${app} Journal tab with taped polaroids of two children and a December entry with a photo of string lights`,
    iconKey: 'timeline',
    isNew: true,
  },
  {
    title: 'Scrapbook entry pages',
    description: () =>
      'Every memory gets its own page, with photos taped up as polaroids and your words on ruled paper. Then scroll down to look back at what you wrote a month, three months, or a year ago.',
    file: '02-journal-entry-detail-magazine',
    alt: (app) => `${app} journal entry shown as a taped polaroid above a ruled note card`,
    iconKey: 'entry',
  },
  {
    title: 'Monthly & yearly recaps',
    description: (app) =>
      `Each month, ${app} tells your month back to you as one story, hard days included, with a taped photo collage and a card you can share. Every January, it does the same for the whole year. Recaps need AI features turned on, plus at least five entries for a month, or 20 across four months for a year.`,
    file: '03-monthly-recap',
    alt: (app) => `${app} monthly recap with a taped photo collage, the month’s theme, and stat stamps`,
    iconKey: 'recap',
    isNew: true,
  },
  {
    title: 'Yearbooks',
    description: (app) =>
      `Turn a child’s year, or the whole family’s, into a hardcover book you can print. Choose Storybook or Picture book, in a Scrapbook or Classic look, then flip through it, swap photos, edit the text, and add pages. Share it with your partner to view or edit together. Making the book is free: ${app} gives you print-ready files and step-by-step instructions to order a copy from Lulu, a book printing site. Yearbooks need an account, cloud backup, AI features turned on, and a year with entries in at least three months and 20 photos.`,
    file: '04-yearbook-book',
    alt: (app) => `${app} yearbook preview, with a taped cover photo of a baby in a bear suit titled Leo’s 2025`,
    iconKey: 'yearbook',
  },
  {
    title: 'Stickers & margin notes',
    description: () =>
      'Get a notification when your partner shares a new entry, then react with any of 24 illustrated stickers, or leave a note in the margin in one of four handwriting fonts.',
    file: '05-partner-entry',
    alt: (app) => `${app} partner’s entry with sticker reactions on the photo and a handwritten margin note`,
    iconKey: 'stickers',
  },
  {
    title: 'Milestone Tracker',
    description: () =>
      'Keep first steps, first snow, and whatever else matters to your family as a wall of polaroids. It’s a keepsake, not a checklist: nothing expires or goes overdue. Add your own, or let AI find milestones you already wrote about.',
    file: '06-milestone-tracker',
    alt: (app) => `${app} Milestone Tracker showing kept moments as captioned polaroids`,
    iconKey: 'milestone',
  },
  {
    title: (parent) => `${parent} Stats`,
    description: () =>
      'Your year in numbers, every December and January once you’ve journaled on 14 days that year: the days you showed up, your longest streak, the words you wrote, your top mood, your photos, your firsts, and your crew. Share any card as an image.',
    file: '07-year-stats-streak',
    alt: (app, parent) => `${app} ${parent} Stats card for a longest streak of 112 days in a row, with a flame above a winding trail of dots`,
    iconKey: 'stats',
  },
  {
    title: 'A composer built for busy hands',
    description: () =>
      'Write on lined paper, or tap the mic and dictate while you hold your kid. “Add something they said” keeps a quote word for word, and you can add a new person or mood without leaving the page. Get pulled away, and your draft waits for you.',
    file: '08-journal-composer',
    alt: (app) => `${app} entry composer with lined paper, a microphone button, an “Add something they said” link, and a bar for photos, mood, people, and milestones`,
    iconKey: 'composer',
    isNew: true,
  },
  {
    title: 'A door-frame height chart',
    description: () =>
      'Add a height, a weight, or both, and watch each kid’s pencil marks climb a door frame that moves with you. Put everyone on one frame to compare them at the same age. Link with your partner and you see each other’s marks, too. It’s a keepsake, not a growth chart.',
    file: '09-height-chart',
    alt: (app) => `${app} height chart with pencil marks climbing a door frame, from newborn to 3 years old`,
    iconKey: 'ruler',
  },
  {
    title: 'Safe, private, and yours',
    description: () =>
      'Your journal lives on your phone. Turn on cloud backup to keep a copy, photos and all, and bring your entries and photos back on a new phone. Or skip the cloud and export a full backup file whenever you want.',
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

/** What the latest release added, for the section under the hero. The same in both apps. */
export const PRODUCT_HIGHLIGHTS: ProductNote[] = [
  {
    title: 'Four tabs',
    description: 'Journal, Growing, Books, and Me are each one tap away, with New entry in the middle.',
    iconKey: 'tabs',
  },
  {
    title: 'Books on a shelf',
    description:
      'Your yearbooks stand on a wooden shelf. Tap a cover and it swings open. Your recaps are right below, a year to a page.',
    iconKey: 'shelf',
  },
  {
    title: 'Growing',
    description:
      'The height chart and milestones share one tab. With more than one kid, tap Everyone to see them all together.',
    iconKey: 'ruler',
  },
  {
    title: 'Big days',
    description:
      'Birthdays and ages are marked on your timeline. On a birthday morning, there’s bunting at the top of the page and a party hat on their photo. Add a newborn, and a welcome helps you write their first entry.',
    iconKey: 'cake',
  },
  {
    title: 'Surprise me',
    description: 'Once you have ten entries, tap the die and an older memory drops onto the page.',
    iconKey: 'dice',
  },
  {
    title: 'Drafts that wait for you',
    description:
      'If you get pulled away from a new entry, your words and photos are still on your phone the next time you tap New entry.',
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
    detail: 'Share them in from your camera roll or another app, drag to reorder, and save any of them full size.',
    iconKey: 'images',
  },
  {
    label: 'People & groups',
    detail: 'Tag who was there. People you’ve added get tagged when you name them.',
    iconKey: 'users',
  },
  {
    label: 'Home screen widgets',
    detail: 'A photo from this day in an earlier year and your streak, on paper with handwritten dates.',
    iconKey: 'widgets',
  },
  {
    label: 'Daily tips',
    detail: 'Personalized to your own entries, with history and favorites.',
    iconKey: 'sparkles',
  },
  {
    label: 'Custom moods',
    detail: 'Track how you’re feeling with tags you define.',
    iconKey: 'smile',
  },
  {
    label: 'Multiple kids',
    detail: 'Per-child and family streaks and timelines.',
    iconKey: 'baby',
  },
  {
    label: 'Smart reminders',
    detail: 'Photo prompts during your together-time windows.',
    iconKey: 'bell',
  },
  {
    label: 'Tablets & foldables',
    detail: 'Two-column layouts on iPad, tablets, and unfolded foldables, now for New entry, too.',
    iconKey: 'tablet',
    isNew: true,
  },
  {
    label: 'Streaks & freezes',
    detail: 'Every seven days you journal earns a freeze, up to three, so one missed day doesn’t end your streak.',
    iconKey: 'flame',
  },
  {
    label: 'Find a memory',
    detail: 'Search your words, then narrow by child, mood, person, or date.',
    iconKey: 'search',
  },
  {
    label: 'Export anytime',
    detail: 'Save your whole journal to a portable .dtb file.',
    iconKey: 'fileArchive',
  },
];

export const DADTRACK_KEY_POINTS: ProductKeyPoint[] = [
  {
    title: 'Dad-focused',
    description: 'Built for dads, by a dad. Speaks in your voice and emphasizes bonding and memory-keeping.',
  },
  {
    title: 'Low effort, high impact',
    description: 'Snap a photo, dictate with voice, jot a feeling. Over time, build a rich memory archive effortlessly.',
  },
  {
    title: 'Private by default',
    description:
      'Local-first with no ads. AI stays off until you turn it on. It reads your text, and sees photos only for yearbooks, and only when the person making the book says yes. If your partner uses AI, it can read the entries you share with them. Usage counts never include what you write, and you can turn them off.',
  },
];

export const MOMTRACK_KEY_POINTS: ProductKeyPoint[] = [
  {
    title: 'Mom-focused',
    description:
      'Built by a dad for his wife, and for moms everywhere. Speaks in your voice and emphasizes bonding and memory-keeping.',
  },
  {
    title: 'Low effort, high impact',
    description: 'Snap a photo, dictate with voice, jot a feeling. Over time, build a rich memory archive effortlessly.',
  },
  {
    title: 'Private by default',
    description:
      'Local-first with no ads. AI stays off until you turn it on. It reads your text, and sees photos only for yearbooks, and only when the person making the book says yes. If your partner uses AI, it can read the entries you share with them. Usage counts never include what you write, and you can turn them off.',
  },
];

/** The one thing in the works, the same for both apps. */
export const PRODUCT_COMING_SOON: ProductNote = {
  title: 'Your journal, on the web',
  description:
    'I’m building a web version of the journal, so you can add entries and edit your yearbooks from anywhere.',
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

export type ProductFaqItem = {
  question: string;
  answer: string;
};

/**
 * Plain questions people search for and ask AI assistants, answered on the page and in
 * FAQPage structured data. Every answer restates what the feature copy above already says.
 */
function buildFaq(app: string, sister: { question: string; answer: string }): ProductFaqItem[] {
  return [
    {
      question: `Is ${app} free?`,
      answer: `Yes. ${app} is free to download, with no ads. Making a yearbook is free too. You only pay Lulu if you order a printed copy.`,
    },
    {
      question: 'Can my partner and I share one journal?',
      answer:
        'Yes. Link with your partner to share one family timeline, react to each other’s entries with stickers and margin notes, and keep any entry private. You can make a yearbook together, too.',
    },
    {
      question: `Is my ${app} journal private?`,
      answer: `Yes, by default. ${app} is local-first, with no ads. AI stays off until you turn it on, and cloud backup and partner sharing are there only when you want them. If your partner uses AI, it can read the entries you share with them, and see their photos if your partner allows that for a yearbook. The app can count which features get used, never what you write, and you can turn that off in Settings.`,
    },
    {
      question: 'How do I print a yearbook?',
      answer: `${app} turns a child’s year, or the whole family’s, into a hardcover book you can flip through and edit. It gives you print-ready files and step-by-step instructions to order a copy from Lulu. Yearbooks need an account, cloud backup, AI features turned on, and a year with entries in at least three months and 20 photos.`,
    },
    {
      question: 'Does it work with more than one kid?',
      answer:
        'Yes. Each child gets their own timeline and streak alongside the family’s, and a yearbook can cover one child or the whole family.',
    },
    sister,
  ];
}

export const DADTRACK_FAQ: ProductFaqItem[] = buildFaq('DadTrack', {
  question: 'Is there a version for moms?',
  answer: 'Yes. MomTrack has the same features, written for moms, and it’s on the App Store.',
});

export const MOMTRACK_FAQ: ProductFaqItem[] = buildFaq('MomTrack', {
  question: 'Is MomTrack on Android?',
  answer: 'MomTrack is on the App Store for iPhone and iPad. Its sister app, DadTrack, is on both iOS and Android.',
});
