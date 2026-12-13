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

export type ProductUpNextIconKey = 'quote' | 'ruler' | 'share' | 'composer' | 'tour';

export type ProductUpNextItem = {
  title: string;
  description: string;
  iconKey: ProductUpNextIconKey;
};

export type ProductUpNextGroup = {
  heading: string;
  note: string;
  items: ProductUpNextItem[];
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

const FEATURE_BLUEPRINTS: FeatureBlueprint[] = [
  {
    title: 'Yearbooks',
    description: (app) =>
      `Turn a child’s year, or the whole family’s, into a hardcover book. Choose Storybook to tell the year in your own words, or Picture book for mostly photos, in a Scrapbook or Classic look. Flip through it, swap photos, edit the text, and add pages until it feels right. Making the book is free: ${app} gives you print-ready files and step-by-step instructions to order a copy from Lulu. Yearbooks need an account, cloud backup, and AI features turned on.`,
    file: '01-yearbook-book',
    alt: (app) => `${app} yearbook preview, with a taped cover photo of a baby in a bear suit titled Leo’s 2025`,
    iconKey: 'yearbook',
    isNew: true,
  },
  {
    title: (parent) => `${parent} Stats`,
    description: () =>
      'Your year in numbers, every December and January once you’ve journaled on 14 days that year: the days you showed up, your longest streak, the words you wrote, your top mood, your photos, your firsts, and your crew. Share any card as an image.',
    file: '02-year-stats-photos',
    alt: (app, parent) => `${app} ${parent} Stats card counting 486 photos saved this year, shown as a pile of taped polaroids`,
    iconKey: 'stats',
    isNew: true,
  },
  {
    title: 'Yearbooks, made together',
    description: () =>
      'Share a book with your partner so they can view it or edit it with you, and change your mind any time. Books your partner shares with you sit on your shelf, too.',
    file: '03-yearbooks-list',
    alt: (app) => `${app} yearbooks shelf with a book shared with a partner who can edit it, and one shared by the partner`,
    iconKey: 'together',
    isNew: true,
  },
  {
    title: 'A scrapbook family timeline',
    description: () =>
      'Your days, gathered into monthly chapters on a paper scrapbook, with taped polaroids of your kids up top. Link with your partner to share one family timeline, keep any entry private, and pick Compact, Standard, or Large cards.',
    file: '04-home-feed',
    alt: (app) => `${app} home timeline with taped polaroids of two children, a yearly recap cover, and the December chapter`,
    iconKey: 'timeline',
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
    title: 'A composer built for busy hands',
    description: () =>
      'Write on lined paper, or tap the mic and dictate while you hold your kid. Add up to five taped photos, pick a mood, and choose who it’s for. Anyone you name gets tagged for you when you finish.',
    file: '07-journal-composer',
    alt: (app) => `${app} entry composer with lined paper, a microphone button, a child picker, and a taped photo`,
    iconKey: 'composer',
  },
  {
    title: 'Monthly recaps',
    description: (app) =>
      `Each month, ${app} writes a scrapbook recap of your journaling: a taped photo collage, stat stamps, the month’s moods, and the story told in order, plus a card you can share.`,
    file: '08-monthly-recap',
    alt: (app) => `${app} monthly recap with a taped photo collage, the month’s theme, and stat stamps`,
    iconKey: 'recap',
  },
  {
    title: 'Stickers & margin notes',
    description: () =>
      'React to your partner’s entries with illustrated stickers, or leave a note in the margin in one of four handwriting fonts.',
    file: '09-partner-entry',
    alt: (app) => `${app} partner’s entry with sticker reactions on the photo and a handwritten margin note`,
    iconKey: 'stickers',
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

export const PRODUCT_EXTRAS: ProductExtra[] = [
  {
    label: 'Voice-to-text',
    detail: 'Journal hands-free while holding your kid.',
    iconKey: 'mic',
  },
  {
    label: 'Up to 5 photos an entry',
    detail: 'Drag to reorder, high quality by default, and save any of them full size to your camera roll.',
    iconKey: 'images',
  },
  {
    label: 'People & groups',
    detail: 'Tag who was there. Anyone you name gets tagged automatically.',
    iconKey: 'users',
  },
  {
    label: 'Home screen widgets',
    detail: 'A photo from this day in an earlier year and your streak, now on paper with handwritten dates.',
    iconKey: 'widgets',
    isNew: true,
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
    label: 'Made for iPad, too',
    detail: 'Roomier two-column layouts on iPad and tablets.',
    iconKey: 'tablet',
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

function buildUpNext(app: string): ProductUpNextGroup[] {
  return [
    {
      heading: 'Coming in the next update',
      note: 'Built, reviewed, and in testing now.',
      items: [
        {
          title: 'Things they said',
          description:
            'Save the funny and sweet things your kids say, word for word. Each quote sits on its own slip with who said it and how old they were, and the best ones find their way into your monthly recaps and yearbooks.',
          iconKey: 'quote',
        },
        {
          title: 'A door-frame height chart',
          description:
            'Log a height or weight when you measure, and watch each kid’s pencil marks climb a door frame. Line siblings up at the same age and see the marks your partner adds. It’s a keepsake, not a growth chart.',
          iconKey: 'ruler',
        },
        {
          title: `Share photos into ${app}`,
          description: `Pick photos in your camera roll or another app, tap Share, and choose ${app}. They land in that day’s entry, or a new one, ready for a few words.`,
          iconKey: 'share',
        },
      ],
    },
    {
      heading: 'On the workbench',
      note: 'Being built right now.',
      items: [
        {
          title: 'A quicker composer',
          description:
            'The composer’s fold-out cards become one toolbar along the bottom, with your usual moods a tap away and roomy sheets for people, photos, and milestones.',
          iconKey: 'composer',
        },
        {
          title: 'A first look around Home',
          description:
            'A short tour on your first day points out your kids’ photos, search, filters, milestones, and where to write your first entry.',
          iconKey: 'tour',
        },
      ],
    },
  ];
}

export const DADTRACK_UP_NEXT: ProductUpNextGroup[] = buildUpNext('DadTrack');

export const MOMTRACK_UP_NEXT: ProductUpNextGroup[] = buildUpNext('MomTrack');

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
