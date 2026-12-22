'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  Baby,
  Cake,
  CalendarHeart,
  Dices,
  FilePen,
  Library,
  PanelBottom,
  PartyPopper,
  Quote,
  Ruler,
  Share,
  type LucideIcon,
} from 'lucide-react';

import { Header } from '@/components/Header';
import { ImageLightbox } from '@/components/ImageLightbox';
import { JsonLd } from '@/components/JsonLd';
import { getAssetPath } from '@/lib/basePath';
import {
  PRODUCT_VERSION,
  type ProductExtra,
  type ProductFaqItem,
  type ProductFeature,
  type ProductKeyPoint,
  type ProductNote,
  type ProductNoteIconKey,
  type ProductPageTheme,
  type ProductUpNextGroup,
} from '@/lib/productContent';
import { FeatureExplorer } from './FeatureExplorer';
import { PhoneFrame } from './PhoneFrame';

export type ProductPageConfig = {
  name: string;
  theme: ProductPageTheme;
  eyebrow: string;
  availability: string;
  tagline: string;
  lead: string;
  /** What the latest release added, shown under the hero. */
  highlights: ProductNote[];
  features: ProductFeature[];
  extras: ProductExtra[];
  keyPoints: ProductKeyPoint[];
  upNext: ProductUpNextGroup[];
  faq: ProductFaqItem[];
  /** The other app, linked from the download section. */
  sisterApp: { prompt: string; name: string; href: string };
  feedbackHref: string;
  feedbackPrefix?: string;
  feedbackLinkLabel: string;
  downloadHeading: string;
  downloadLine: string;
  renderStoreCtas: (keyPrefix: string) => ReactNode;
  /** JSON-LD objects for the page, each rendered as its own script. */
  schema: Record<string, unknown>[];
};

export function ProductPage({ config }: { config: ProductPageConfig }) {
  const {
    name,
    theme,
    eyebrow,
    availability,
    tagline,
    lead,
    highlights,
    features,
    extras,
    keyPoints,
    upNext,
    faq,
    sisterApp,
    feedbackHref,
    feedbackPrefix,
    feedbackLinkLabel,
    downloadHeading,
    downloadLine,
    renderStoreCtas,
    schema,
  } = config;

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) => (prev + 1) % features.length);
  };

  const goToPrevious = () => {
    setCurrentImageIndex((prev) => (prev - 1 + features.length) % features.length);
  };

  const [heroFront, heroBackLeft, , , heroBackRight] = features;

  return (
    <div data-brand={theme.brand} className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {schema.map((data, index) => (
          <JsonLd key={index} data={data} />
        ))}

        {/* Hero */}
        <section className="overflow-hidden pb-16 pt-8 md:pb-24 md:pt-14">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div>
              <p className="font-medium text-accent">{eyebrow}</p>
              <h1 className="mt-3 font-display text-[clamp(4rem,9vw,7.5rem)] leading-[0.95] tracking-[-0.02em]">
                {name}
              </h1>
              <p className="mt-5 max-w-[32rem] font-display text-[1.75rem] italic leading-tight md:text-[2rem]">
                {tagline}
              </p>
              <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-on-cloth-muted">{lead}</p>
              <div className="mt-8 flex flex-wrap gap-3">{renderStoreCtas('hero-')}</div>
              <p className="mt-4 text-sm text-on-cloth-faint">{availability}</p>
            </div>

            <div className="relative mx-auto h-[430px] w-full max-w-[380px] sm:h-[500px] sm:max-w-[440px] lg:h-[620px] lg:max-w-[540px]">
              <div className="absolute left-0 top-1/2 w-[41%] -translate-y-1/2 rotate-[-8deg] brightness-[0.72]">
                <PhoneFrame
                  src={getAssetPath(heroBackLeft.image)}
                  alt={heroBackLeft.alt}
                  sizes="(min-width: 1024px) 220px, 40vw"
                />
              </div>
              <div className="absolute right-0 top-1/2 w-[41%] -translate-y-1/2 rotate-[8deg] brightness-[0.72]">
                <PhoneFrame
                  src={getAssetPath(heroBackRight.image)}
                  alt={heroBackRight.alt}
                  sizes="(min-width: 1024px) 220px, 40vw"
                />
              </div>
              <div className="absolute left-1/2 top-1/2 z-10 w-[48%] -translate-x-1/2 -translate-y-1/2">
                <PhoneFrame
                  src={getAssetPath(heroFront.image)}
                  alt={heroFront.alt}
                  priority
                  sizes="(min-width: 1024px) 260px, 48vw"
                />
              </div>
            </div>
          </div>
        </section>

        {/* New in this release, led by the height chart's door frame */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 md:pb-28 lg:px-8">
          <div className="grid items-center gap-12 md:grid-cols-[minmax(0,220px)_1fr] md:gap-16">
            <DoorFrame />
            <div>
              <h2 className="font-display text-4xl md:text-5xl">New in {PRODUCT_VERSION}</h2>
              <p className="mt-2 text-on-cloth-muted">For the little things you’ll want back later.</p>
              <NoteList notes={highlights} className="mt-8 grid gap-x-12 gap-y-7 lg:grid-cols-2" />
            </div>
          </div>
        </section>

        <FeatureExplorer
          features={features}
          extras={extras}
          onOpenLightbox={openLightbox}
        />

        {/* Why it's different */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
          <h2 className="font-display text-4xl md:text-5xl">Why {name} is different</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
            {keyPoints.map((point) => (
              <div key={point.title} className="border-t border-on-cloth/20 pt-5">
                <h3 className="font-display text-[1.75rem] leading-tight">{point.title}</h3>
                <p className="mt-3 leading-relaxed text-on-cloth-muted">{point.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Up next */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 md:pb-28 lg:px-8">
          <h2 className="font-display text-4xl md:text-5xl">Up next</h2>
          <p className="mt-2 text-on-cloth-muted">What I’m building for {name} right now.</p>
          <div className="mt-10 grid gap-12 md:grid-cols-2">
            {upNext.map((group) => (
              <div key={group.heading} className="border-t border-on-cloth/20 pt-5">
                <h3 className="font-display text-3xl">{group.heading}</h3>
                <p className="mt-1 text-sm text-on-cloth-faint">{group.note}</p>
                <NoteList notes={group.items} className="mt-5 space-y-5" />
              </div>
            ))}
          </div>
        </section>

        {/* Questions people search for, answered in plain words */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 md:pb-28 lg:px-8" aria-labelledby="faq">
          <h2 id="faq" className="font-display text-4xl md:text-5xl">
            Common questions
          </h2>
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {faq.map((item) => (
              <div key={item.question} className="border-t border-on-cloth/20 pt-5">
                <dt className="font-display text-[1.75rem] leading-tight">{item.question}</dt>
                <dd className="mt-3 max-w-[60ch] leading-relaxed text-on-cloth-muted">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Download CTA */}
        <section id="download" className="bg-cloth-raised py-16 md:py-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
            <div>
              <h2 className="font-display text-4xl md:text-5xl">{downloadHeading}</h2>
              <p className="mt-3 text-lg text-on-cloth-muted">{downloadLine}</p>
              <p className="mt-3 text-on-cloth-muted">
                {feedbackPrefix ? `${feedbackPrefix} ` : null}
                <Link href={feedbackHref} className="text-accent underline underline-offset-4 hover:text-on-cloth">
                  {feedbackLinkLabel}
                </Link>
              </p>
              <p className="mt-2 text-on-cloth-muted">
                {sisterApp.prompt}{' '}
                <Link href={sisterApp.href} className="text-accent underline underline-offset-4 hover:text-on-cloth">
                  {sisterApp.name}
                </Link>
                .
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{renderStoreCtas('download-')}</div>
          </div>
        </section>
      </main>

      <ImageLightbox
        images={features.map((feature) => ({
          src: getAssetPath(feature.image),
          alt: feature.alt,
          title: feature.title,
          description: feature.description,
        }))}
        currentIndex={currentImageIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNext={goToNext}
        onPrevious={goToPrevious}
        imageAspect="1080 / 2347"
      />
    </div>
  );
}

const NOTE_ICONS: Record<ProductNoteIconKey, LucideIcon> = {
  quote: Quote,
  ruler: Ruler,
  share: Share,
  recap: CalendarHeart,
  tabs: PanelBottom,
  shelf: Library,
  cake: Cake,
  draft: FilePen,
  party: PartyPopper,
  dice: Dices,
  baby: Baby,
};

function NoteList({ notes, className }: { notes: ProductNote[]; className: string }) {
  return (
    <ul className={className}>
      {notes.map((note) => {
        const Icon = NOTE_ICONS[note.iconKey];

        return (
          <li key={note.title} className="flex items-start gap-3">
            <Icon className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="font-semibold text-on-cloth">{note.title}</p>
              <p className="mt-1 max-w-[60ch] leading-relaxed text-on-cloth-muted">{note.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const PENCIL_MARKS = [
  { top: '24%', label: 'Mia, 3' },
  { top: '37%', label: 'Mia, 2' },
  { top: '58%', label: 'Leo, 1' },
  { top: '70%', label: 'Leo, 6 mo' },
];

/**
 * A door frame drawn in CSS, with pencil marks climbing the trim, to stand in
 * for the height chart.
 */
function DoorFrame() {
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-[200px] md:max-w-none">
      <div className="relative aspect-[3/5] rotate-[-2deg] overflow-hidden rounded-sm bg-paper shadow-[0_30px_50px_-20px_rgba(0,0,0,0.8)]">
        {/* Painted wall */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.018)_0px,rgba(0,0,0,0.018)_1px,transparent_1px,transparent_4px)]" />

        {/* Door trim, with grain and a shadow where it meets the wall */}
        <div className="absolute inset-y-0 left-[10%] w-[24%] bg-[linear-gradient(90deg,#b8956a_0%,#dcc197_30%,#e6cfa6_55%,#cfb184_85%,#a98559_100%)] shadow-[4px_0_8px_-4px_rgba(0,0,0,0.35)]">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(120,80,40,0.08)_0px,rgba(120,80,40,0.08)_1px,transparent_1px,transparent_5px)]" />
        </div>

        {/* Baseboard */}
        <div className="absolute inset-x-0 bottom-0 h-[6%] bg-[linear-gradient(180deg,#e6cfa6,#c4a577)] shadow-[0_-2px_6px_-3px_rgba(0,0,0,0.35)]" />

        {PENCIL_MARKS.map((mark, index) => (
          <div key={mark.label} className="absolute left-[8%] right-[6%] flex items-center" style={{ top: mark.top }}>
            <span className={`h-[2px] rounded-full bg-[#3d3a36]/75 ${index % 2 === 0 ? 'w-[34%]' : 'w-[31%]'}`} />
            <span
              className={`ml-[6%] whitespace-nowrap font-hand text-[clamp(1.1rem,2.2vw,1.5rem)] leading-none text-ink ${
                index % 2 === 0 ? 'rotate-[-3deg]' : 'rotate-[2deg]'
              }`}
            >
              {mark.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
