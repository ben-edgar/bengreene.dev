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
  | { kind: 'project'; title: string; button: string };

export type GuideStep = {
  id: string;
  title: string;
  body: string[];
  choose?: string;
  avoid?: string;
  illustration: GuideIllustration;
};

export const PRINT_GUIDE_LAST_CHECKED = 'December 2026';

export const PRINT_GUIDE_LEAD =
  'Your DadTrack or MomTrack yearbook comes as two PDF files. Lulu, a print-on-demand company, turns them into a hardcover book and mails it to you. Here’s each screen and what to pick.';

export const PRINT_GUIDE_SPECS: { label: string; value: string }[] = [
  { label: 'Product type', value: 'Print Book' },
  { label: 'Goal', value: 'Print Copies for Your Own Use' },
  { label: 'Book size', value: 'US Letter (8.5 x 11 in), portrait' },
  { label: 'Interior color', value: 'Premium Color' },
  { label: 'Paper type', value: '80# Coated White' },
  { label: 'Binding', value: 'Case Wrap (hardcover)' },
  { label: 'Cover finish', value: 'Glossy' },
  { label: 'Cover', value: 'Upload Your Cover' },
];

export const PRINT_GUIDE_STEPS: GuideStep[] = [
  {
    id: 'start',
    title: 'Start a print book',
    body: [
      'Sign in at lulu.com. Open the Create menu, choose Print Books, then click Start Your Print Book.',
    ],
    choose: 'Create, then Print Books',
    illustration: {
      kind: 'menu',
      label: 'Create',
      items: ['Print Books', 'Ebooks', 'Wall Calendars'],
      selected: 'Print Books',
      button: 'Start Your Print Book',
    },
  },
  {
    id: 'product-type',
    title: 'Pick Print Book',
    body: [
      'Lulu lists several kinds of book. Your files are made for Print Book.',
      'Lulu’s Yearbook option is for schools, and Photo Book is set up differently. Neither fits your files.',
    ],
    choose: 'Print Book',
    avoid: 'Photo Book and Yearbook',
    illustration: {
      kind: 'choices',
      heading: 'Choose a product type',
      options: ['Print Book', 'Photo Book', 'Comic Book', 'Magazine', 'Yearbook', 'Ebook'],
      selected: 'Print Book',
    },
  },
  {
    id: 'goal',
    title: 'Print it for yourself',
    body: [
      'Lulu asks what you want to do with the book. Printing for yourself skips the ISBN, pricing and tax forms that selling needs.',
    ],
    choose: 'Print Copies for Your Own Use',
    avoid: 'Publish Your Book',
    illustration: {
      kind: 'choices',
      heading: 'What are your publishing goals?',
      options: ['Print Copies for Your Own Use', 'Publish Your Book'],
      selected: 'Print Copies for Your Own Use',
    },
  },
  {
    id: 'details',
    title: 'Name the project',
    body: [
      'Type a project title. Only you see it. Then pick a language and any category that fits; neither changes the printed book.',
      'If Lulu asks for a book title and author later, use your yearbook’s title and your name.',
    ],
    illustration: {
      kind: 'form',
      fields: [
        { label: 'Project Title', value: 'Our family yearbook' },
        { label: 'Language', value: 'English' },
        { label: 'Category', value: 'Family' },
      ],
    },
  },
  {
    id: 'interior',
    title: 'Upload the interior',
    body: [
      'On the Design step, upload Interior PDF first. Lulu reads the page size and counts the pages from it.',
      'Check that the book size shows US Letter (8.5 x 11 in), not US Letter Landscape.',
    ],
    choose: 'Interior PDF',
    illustration: {
      kind: 'upload',
      heading: 'Interior',
      fileName: 'yearbook-interior.pdf',
      note: 'Book size: US Letter (8.5 x 11 in)',
    },
  },
  {
    id: 'specs',
    title: 'Set the print options',
    body: [
      'Pick the options below. They match how your files were made.',
      'If Case Wrap isn’t offered, Lulu may have the wrong file. Use Replace your PDF and upload the interior again. Don’t pick another binding; your cover only fits Case Wrap.',
    ],
    illustration: {
      kind: 'specs',
      rows: [
        {
          label: 'Interior Color',
          options: ['Premium B&W', 'Standard B&W', 'Premium Color', 'Standard Color'],
          selected: 'Premium Color',
        },
        {
          label: 'Paper Type',
          options: ['60# Uncoated Cream', '60# Uncoated White', '80# Coated White'],
          selected: '80# Coated White',
        },
        {
          label: 'Book Binding',
          options: ['Perfect Bound', 'Coil Bound', 'Case Wrap', 'Linen Wrap'],
          selected: 'Case Wrap',
        },
        { label: 'Cover Finish', options: ['Glossy', 'Matte'], selected: 'Glossy' },
      ],
    },
  },
  {
    id: 'cover',
    title: 'Upload the cover',
    body: [
      'Under the book cover section, choose Upload Your Cover and upload Cover PDF.',
      'Skip Lulu’s cover tool. Your cover is already designed, with the spine sized for your page count.',
    ],
    choose: 'Upload Your Cover',
    avoid: 'The cover creation tool',
    illustration: {
      kind: 'choices',
      heading: 'Book Cover',
      options: ['Upload Your Cover', 'Cover Creation Tool'],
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
      'Click through to the last step and confirm. Then open My Projects and click Add to Cart next to your book.',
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
      'The interior may not have uploaded right. Use Replace your PDF and upload Interior PDF again.',
  },
];
