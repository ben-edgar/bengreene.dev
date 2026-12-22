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
  | 'together'
  | 'timeline'
  | 'milestone'
  | 'entry'
  | 'composer'
  | 'recap'
  | 'stickers'
  | 'streak'
  | 'search';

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
  | 'cloud'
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

export type ProductNoteIconKey =
  | 'quote'
  | 'ruler'
  | 'share'
  | 'recap'
  | 'tabs'
  | 'shelf'
  | 'cake'
  | 'draft'
  | 'party'
  | 'dice'
  | 'baby';

/** An icon, a title and a few words: a highlight of this release, or something up next. */
export type ProductNote = {
  title: string;
  description: string;
  iconKey: ProductNoteIconKey;
};

export type ProductUpNextGroup = {
  heading: string;
  note: string;
  items: ProductNote[];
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
export const PRODUCT_VERSION = '1.4.3';

const FEATURE_BLUEPRINTS: FeatureBlueprint[] = [
  {
    title: 'A scrapbook family timeline',
    description: () =>
      'Your days, gathered into monthly chapters on a paper scrapbook, with taped polaroids of your kids up top. Link with your partner to share one family timeline, keep any entry private, and pick Compact, Standard, or Large cards.',
    file: '01-home-feed',
    alt: (app) => `${app} home timeline with taped polaroids of two children and a December entry with a photo of string lights`,
    iconKey: 'timeline',
  },
  {
    title: 'Yearbooks',
    description: (app) =>
      `Turn a child’s year, or the whole family’s, into a hardcover book. Choose Storybook to tell the year in your own words, or Picture book for mostly photos, in a Scrapbook or Classic look. Flip through it, swap photos, edit the text, and add pages until it feels right. Making the book is free: ${app} gives you print-ready files and step-by-step instructions to order a copy from Lulu. Yearbooks need an account, cloud backup, and AI features turned on.`,
    file: '02-yearbook-book',
    alt: (app) => `${app} yearbook preview, with a taped cover photo of a baby in a bear suit titled Leo’s 2025`,
    iconKey: 'yearbook',
  },
  {
    title: 'A composer built for busy hands',
    description: () =>
      'Write on lined paper, or tap the mic and dictate while you hold your kid. Photos, mood, people, and milestones now sit in one bar right above the keyboard, and “Add something they said” keeps a quote word for word.',
    file: '03-journal-composer',
    alt: (app) => `${app} entry composer with lined paper, a microphone button, an “Add something they said” link, and a bar for photos, mood, people, and milestones`,
    iconKey: 'composer',
    isNew: true,
  },
  {
    title: 'Stickers & margin notes',
    description: () =>
      'Get a notification when your partner shares a new entry, then react with any of 24 illustrated stickers, or leave a note in the margin in one of four handwriting fonts.',
    file: '04-partner-entry',
    alt: (app) => `${app} partner’s entry with sticker reactions on the photo and a handwritten margin note`,
    iconKey: 'stickers',
    isNew: true,
  },
  {
    title: 'Milestone Tracker',
    description: () =>
      'Keep first steps, first snow, and whatever else matters to your family on a shelf of polaroids. It’s a keepsake, not a checklist: nothing expires or goes overdue. Add your own, or let AI find milestones you already wrote about.',
    file: '05-milestone-tracker',
    alt: (app) => `${app} Milestone Tracker showing a shelf of kept moments as captioned polaroids`,
    iconKey: 'milestone',
  },
  {
    title: 'Scrapbook entry pages',
    description: () =>
      'Every memory opens on its own page, with photos taped up as polaroids and your words on ruled paper. Then scroll down to look back at what you wrote a month, three months, or a year ago.',
    file: '06-journal-entry-detail-magazine',
    alt: (app) => `${app} journal entry shown as a taped polaroid above a ruled note card`,
    iconKey: 'entry',
  },
  {
    title: 'Monthly recaps',
    description: (app) =>
      `Each month, ${app} writes a scrapbook recap of your journaling: a taped photo collage, stat stamps, the month’s moods, and the story told in order, plus a card you can share. It needs AI features turned on and at least five entries that month.`,
    file: '07-monthly-recap',
    alt: (app) => `${app} monthly recap with a taped photo collage, the month’s theme, and stat stamps`,
    iconKey: 'recap',
  },
  {
    title: (parent) => `${parent} Stats`,
    description: () =>
      'Your year in numbers, every December and January once you’ve journaled on 14 days that year: the days you showed up, your longest streak, the words you wrote, your top mood, your photos, your firsts, and your crew. Share any card as an image.',
    file: '08-year-stats-photos',
    alt: (app, parent) => `${app} ${parent} Stats card counting 486 photos saved this year, shown as a pile of taped polaroids`,
    iconKey: 'stats',
  },
  {
    title: 'Yearbooks, made together',
    description: () =>
      'Share a book with your partner so they can view it or edit it with you, and change your mind any time. Books your partner shares with you show up in your list, too.',
    file: '09-yearbooks-list',
    alt: (app) => `${app} yearbooks list with a book shared with a partner who can edit it, and one shared by the partner`,
    iconKey: 'together',
  },
  {
    title: 'Streaks, freezes & celebrations',
    description: () =>
      'Every seven days you journal earns a streak freeze, so one missed day doesn’t undo your streak. Reach 7, 30, or 100 days and a taped keepsake card celebrates with paper confetti.',
    file: '10-streak',
    alt: (app) => `${app} streak celebration card for 30 days in a row, with paper confetti`,
    iconKey: 'streak',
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

function buildHighlights(app: string): ProductNote[] {
  return [
    {
      title: 'A door-frame height chart',
      description:
        'Add a height, a weight, or both, and watch each kid’s pencil marks climb a door frame. Put everyone on one frame to compare them at the same age. Link with your partner and you see each other’s marks, too. It’s a keepsake, not a growth chart.',
      iconKey: 'ruler',
    },
    {
      title: 'Things they said',
      description:
        'Save the funny and sweet things your kids say, word for word. Each quote sits on the entry as a handwritten slip, and your recaps and yearbooks can use them, too.',
      iconKey: 'quote',
    },
    {
      title: `Share photos into ${app}`,
      description: `Pick photos in your camera roll or another app, tap Share, and choose ${app}. An entry opens on the day they were taken, ready for a few words.`,
      iconKey: 'share',
    },
    {
      title: 'Your year, told back to you',
      description: `Every January, ${app} writes a recap of the year you just had and pins it to the top of your timeline. It needs AI features turned on and at least 20 entries across four months.`,
      iconKey: 'recap',
    },
  ];
}

/** What the latest release added, for the section under the hero. */
export const DADTRACK_HIGHLIGHTS: ProductNote[] = buildHighlights('DadTrack');

export const MOMTRACK_HIGHLIGHTS: ProductNote[] = buildHighlights('MomTrack');

export const PRODUCT_EXTRAS: ProductExtra[] = [
  {
    label: 'Voice-to-text',
    detail: 'Journal hands-free while holding your kid.',
    iconKey: 'mic',
  },
  {
    label: 'Up to 5 photos an entry',
    detail: 'Tap one to see it full screen, hold and drag to reorder, and save any of them full size to your camera roll.',
    iconKey: 'images',
  },
  {
    label: 'People & groups',
    detail: 'Tag who was there. Anyone you name gets tagged automatically.',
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
    detail: 'Roomier two-column layouts on iPad, tablets, and unfolded foldables.',
    iconKey: 'tablet',
    isNew: true,
  },
  {
    label: 'Cloud backup & sync',
    detail: 'Optional, and restores everything on a new phone.',
    iconKey: 'cloud',
  },
  {
    label: 'Find a memory',
    detail: 'Search your words, then narrow by child, mood, person, or date.',
    iconKey: 'search',
  },
  {
    label: 'Export anytime',
    detail: 'Complete backups to portable .dtb files.',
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
      'Local-first with no ads and no tracking. AI stays off until you turn it on. It reads your text, and sees your photos only to make a yearbook, and only if you say yes. Cloud sync and partner sharing are there when you want them.',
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
      'Local-first with no ads and no tracking. AI stays off until you turn it on. It reads your text, and sees your photos only to make a yearbook, and only if you say yes. Cloud sync and partner sharing are there when you want them.',
  },
];

/** Unreleased work, the same in both apps. */
export const PRODUCT_UP_NEXT: ProductUpNextGroup[] = [
  {
    heading: 'Coming in 1.5',
    note: 'Built and in testing now.',
    items: [
      {
        title: 'Tabs along the bottom',
        description:
          'Journal, Growing, Books, and Me each get a tab, with New entry in the middle wherever you are. The height chart and milestones move in together under Growing.',
        iconKey: 'tabs',
      },
      {
        title: 'A shelf for your books',
        description: 'Your yearbooks stand on a wooden shelf, with your recaps right underneath.',
        iconKey: 'shelf',
      },
      {
        title: 'Big days on the timeline',
        description:
          'Birthdays stretch across the page as a stitched ribbon. Smaller pennants mark ages, your 100th entry, and each year of journaling.',
        iconKey: 'cake',
      },
      {
        title: 'Drafts that save themselves',
        description:
          'If you get pulled away from a new entry, your words and photos are waiting the next time you tap New entry.',
        iconKey: 'draft',
      },
    ],
  },
  {
    heading: 'On the workbench',
    note: 'Just built, and getting a last polish.',
    items: [
      {
        title: 'Birthday mornings',
        description:
          'On your child’s birthday, Journal hangs bunting, puts a party hat on their photo, and brings back an entry from around their last birthday, if you wrote one.',
        iconKey: 'party',
      },
      {
        title: 'Surprise me',
        description: 'Once your journal has some history, roll the die and an older memory drops onto the page.',
        iconKey: 'dice',
      },
      {
        title: 'A welcome for a new baby',
        description:
          'Add a newborn and get quick ways to write the first entry, note their weight and length, and mark who just became a big brother or sister.',
        iconKey: 'baby',
      },
    ],
  },
];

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
      answer: `Yes, by default. ${app} is local-first, with no ads and no tracking. AI stays off until you turn it on, and cloud backup and partner sharing are there only when you want them.`,
    },
    {
      question: 'How do I print a yearbook?',
      answer: `${app} turns a child’s year, or the whole family’s, into a hardcover book you can flip through and edit. It gives you print-ready files and step-by-step instructions to order a copy from Lulu. Yearbooks need an account, cloud backup, and AI features turned on.`,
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
