/**
 * All copy and step data for /print-your-yearbook. When Lulu changes its site, update the
 * steps here and bump PRINT_GUIDE_LAST_CHECKED.
 */
export type GuideIllustration =
  | { kind: 'menu'; label: string; items: string[]; selected: string; button?: string }
  | { kind: 'choices'; heading: string; options: string[]; selected: string }
  | { kind: 'form'; fields: { label: string; value: string }[] }
  | { kind: 'upload'; heading: string; fileName: string; note?: string }
  | { kind: 'specs'; rows: { label: string; options: string[]; selected: string }[] }
  | { kind: 'preview' }
  | { kind: 'project'; title: string; button: string }
  | { kind: 'button'; label: string; button: string };

export type GuideStep = {
  id: string;
  title: string;
  body: string[];
  choose?: string;
  avoid?: string;
  link?: { href: string; label: string };
  illustration: GuideIllustration;
};

export const PRINT_GUIDE_LAST_CHECKED = 'December 2026';

export const PRINT_GUIDE_LEAD =
  'Your DadTrack or MomTrack yearbook comes as two PDF files. Lulu, a print-on-demand company, turns them into a hardcover book and mails it to you. Here’s each screen and what to pick.';

export const PRINT_GUIDE_SPECS: { label: string; value: string }[] = [
  { label: 'Product type', value: 'Print Book' },
  { label: 'Goal', value: 'Print Your Book' },
  { label: 'Book size', value: 'US Letter (8.5 x 11 in), portrait' },
  { label: 'Interior color', value: 'Premium Color' },
  { label: 'Paper type', value: '80# White — Coated' },
  { label: 'Binding', value: 'Hardcover Case Wrap' },
  { label: 'Cover finish', value: 'Glossy' },
  { label: 'Cover', value: 'Upload Your Cover' },
];

export const PRINT_GUIDE_STEPS: GuideStep[] = [
  {
    id: 'start',
    title: 'Start your book at Lulu',
    body: [
      'Open Lulu’s start page for this book. Sign in or create a free Lulu account if asked.',
      'Or go to lulu.com and click Start A New Project.',
    ],
    link: {
      href: 'https://www.lulu.com/account/wizard/draft/start/print-book?pcPodPackageId=0850X1100.FC.PRE.CW.080CW444.GXX',
      label: 'Start your book at Lulu',
    },
    illustration: { kind: 'button', label: 'lulu.com', button: 'Start A New Project' },
  },
  {
    id: 'product-type',
    title: 'Pick Print Book',
    body: [
      'Lulu’s Start Your Project page has three parts. Steps 2 to 4 are all on this one page. If you used the link above, Print Book and Print Your Book are already picked.',
      'Under Select a Product Type, pick Print Book. Lulu’s Yearbook is for schools, and Photo Book is set up differently. Neither fits your files.',
    ],
    choose: 'Print Book',
    avoid: 'Photo Book and Yearbook',
    illustration: {
      kind: 'choices',
      heading: 'Select a Product Type',
      options: [
        'Print Book',
        'Photo Book',
        'Comic Book',
        'Magazine',
        'Yearbook',
        'Calendar',
        'Ebook',
      ],
      selected: 'Print Book',
    },
  },
  {
    id: 'goal',
    title: 'Pick Print Your Book',
    body: [
      'Under Select a Goal, pick Print Your Book. It puts the files in your account so you can buy copies. Publish Your Book is for selling.',
    ],
    choose: 'Print Your Book',
    avoid: 'Publish Your Book',
    illustration: {
      kind: 'choices',
      heading: 'Select a Goal',
      options: ['Publish Your Book', 'Print Your Book'],
      selected: 'Print Your Book',
    },
  },
  {
    id: 'details',
    title: 'Add a title and category',
    body: [
      'Under Book Details, type a Project Title. Only you see it. Pick any Book category that fits, like Family & Relationships. Neither changes the printed book.',
      'Then click Design Your Project.',
    ],
    choose: 'Design Your Project',
    illustration: {
      kind: 'form',
      fields: [
        { label: 'Project Title', value: 'Our family yearbook' },
        { label: 'Book language (Optional)', value: 'English' },
        { label: 'Book category', value: 'Family & Relationships' },
      ],
    },
  },
  {
    id: 'interior',
    title: 'Upload the interior',
    body: [
      'On the Design page, the first section is Interior File Upload. Upload the interior PDF there.',
      'Until it uploads, everything below is greyed out and says Option not available. That’s normal.',
      'Lulu reads the size and page count from the file, so there’s no size to pick. Check that Book Size and Page Count shows US Letter (8.5 x 11 in), not US Letter Landscape.',
    ],
    choose: 'Interior PDF',
    illustration: {
      kind: 'upload',
      heading: 'Interior File Upload',
      fileName: 'yearbook-interior.pdf',
      note: 'Book Size and Page Count: US Letter (8.5 x 11 in)',
    },
  },
  {
    id: 'specs',
    title: 'Set the print options',
    body: [
      'Under Book Specifications, pick the options below. They match how your files were made. If any are already set, check each one.',
      'For Binding Type, pick Hardcover Case Wrap, not Hardcover Linen Wrap.',
      'If Hardcover Case Wrap isn’t offered, Lulu may have the wrong file. Upload the interior again. Don’t pick another binding; your cover only fits Hardcover Case Wrap.',
    ],
    illustration: {
      kind: 'specs',
      rows: [
        {
          label: 'Interior Color',
          options: [
            'Premium Black & White',
            'Standard Black & White',
            'Premium Color',
            'Standard Color',
          ],
          selected: 'Premium Color',
        },
        {
          label: 'Paper Type',
          options: ['60# Cream — Uncoated', '60# White — Uncoated', '80# White — Coated'],
          selected: '80# White — Coated',
        },
        {
          label: 'Binding Type',
          options: [
            'Paperback Coil Bound',
            'Hardcover Case Wrap',
            'Paperback Perfect Bound',
            'Paperback Saddle Stitch',
            'Hardcover Linen Wrap',
          ],
          selected: 'Hardcover Case Wrap',
        },
        { label: 'Cover Finish', options: ['Glossy', 'Matte'], selected: 'Glossy' },
      ],
    },
  },
  {
    id: 'cover',
    title: 'Upload the cover',
    body: [
      'Under Book Cover Design, Upload Your Cover is usually already picked. Upload the cover PDF there.',
      'Skip Download Template and Create Your Cover. Your cover is already designed, with the spine sized for your page count.',
    ],
    choose: 'Upload Your Cover',
    avoid: 'Create Your Cover',
    illustration: {
      kind: 'choices',
      heading: 'Book Cover Design',
      options: ['Upload Your Cover', 'Create Your Cover'],
      selected: 'Upload Your Cover',
    },
  },
  {
    id: 'preview',
    title: 'Check the preview',
    body: [
      'Lulu shows the book with its trim lines and folds. Page through it. Check that nothing important is cut off and the spine text sits on the spine.',
      'Lulu may flag a warning while it checks the files. See the help below if it does.',
    ],
    illustration: { kind: 'preview' },
  },
  {
    id: 'order',
    title: 'Finish and order',
    body: [
      'Go to Review Book and confirm. It says Some Steps Are Incomplete until every step is done. Then open My Projects and click Add to Cart next to your book.',
      'Enter your shipping address and pay at checkout. The app showed you an estimate; Lulu shows the final price, with shipping, before you pay.',
    ],
    choose: 'Add to Cart',
    illustration: { kind: 'project', title: 'Our family yearbook', button: 'Add to Cart' },
  },
];

export const PRINT_GUIDE_NEED: string[] = [
  'The two links the app sent you, Interior PDF and Cover PDF. Open both on the computer you’ll use for Lulu and save the files. One has “interior” in its name, the other “cover”.',
  'A free account at lulu.com.',
  'About 10 minutes.',
];

export const PRINT_GUIDE_AFTER: string[] = [
  'Lulu emails you an order confirmation, then a tracking link when the book ships. How long it takes depends on the shipping you pick at checkout.',
  'The project stays in My Projects, so you can order more copies later without uploading again.',
];

export const PRINT_GUIDE_TROUBLE: { question: string; answer: string }[] = [
  {
    question: 'The links don’t open anymore',
    answer:
      'Download links work for up to 7 days. For new ones, open the yearbook in the app, tap Order from Lulu, then Send to my computer. The app keeps the print files for 30 days. After that, the yearbook preview shows Rebuild files. Rebuilding is free.',
  },
  {
    question: 'Lulu shows a warning',
    answer:
      'Lulu checks every upload and sometimes flags things like images near the page edge. Your files include the bleed Lulu asks for. Look at the preview; if the pages look right, carry on.',
  },
  {
    question: 'The print options don’t match',
    answer:
      'The interior may not have uploaded right. Upload the interior PDF again in Interior File Upload.',
  },
];
