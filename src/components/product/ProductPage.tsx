'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { BellRing, Cake, Laptop, MessageSquareQuote, Moon, Palette, Users, type LucideIcon } from 'lucide-react';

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
  type ProductScreenshot,
} from '@/lib/productContent';
import { FeatureExplorer } from './FeatureExplorer';
import { PhoneFrame } from './PhoneFrame';

const TEXT_LINK = 'text-accent underline underline-offset-4 hover:text-on-cloth';

export type ProductPageConfig = {
  name: string;
  theme: ProductPageTheme;
  eyebrow: string;
  availability: string;
  tagline: string;
  /** Who made the app and for whom, in one short line under the tagline. */
  builtBy: string;
  lead: string;
  /** What the latest release added, shown after the features. */
  highlights: ProductNote[];
  /** Shown beside the highlights. */
  highlightScreenshot: ProductScreenshot;
  features: ProductFeature[];
  extras: ProductExtra[];
  keyPoints: ProductKeyPoint[];
  comingSoon: ProductNote;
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
    builtBy,
    lead,
    highlights,
    highlightScreenshot,
    features,
    extras,
    keyPoints,
    comingSoon,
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

  // The timeline, flanked by the yearbook and the height chart.
  const heroFront = features[0];
  const heroBackLeft = features[3];
  const heroBackRight = features[8];
  const ComingSoonIcon = NOTE_ICONS[comingSoon.iconKey];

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
              <p className="mt-3 text-lg font-medium">{builtBy}</p>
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

        <FeatureExplorer
          features={features}
          extras={extras}
          onOpenLightbox={openLightbox}
        />

        {/* New in this release, beside the height chart */}
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 md:pt-28 lg:px-8">
          <div className="grid items-center gap-12 md:grid-cols-[minmax(0,260px)_1fr] md:gap-16">
            <PhoneFrame
              src={getAssetPath(highlightScreenshot.image)}
              alt={highlightScreenshot.alt}
              sizes="260px"
              className="order-last mx-auto w-full max-w-[240px] md:order-none md:max-w-none"
            />
            <div>
              <h2 className="font-display text-4xl md:text-5xl">New in {PRODUCT_VERSION}</h2>
              <p className="mt-2 text-on-cloth-muted">A big one for families with more than one kid.</p>
              <NoteList notes={highlights} className="mt-8 grid gap-x-12 gap-y-7 lg:grid-cols-2" />
            </div>
          </div>
        </section>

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

        {/* Coming soon */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 md:pb-28 lg:px-8" aria-labelledby="coming-soon">
          <div className="grid gap-x-12 gap-y-6 border-t border-on-cloth/20 pt-8 md:grid-cols-[1fr_2fr]">
            <h2 id="coming-soon" className="font-display text-4xl md:text-5xl">
              Coming soon
            </h2>
            <div>
              <h3 className="flex items-start gap-3 font-display text-3xl leading-tight">
                <ComingSoonIcon className="mt-1.5 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
                {comingSoon.title}
              </h3>
              <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-on-cloth-muted">{comingSoon.description}</p>
            </div>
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
                <dd className="mt-3 max-w-[60ch] leading-relaxed text-on-cloth-muted">
                  <FaqAnswer item={item} />
                </dd>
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
                <Link href={feedbackHref} className={TEXT_LINK}>
                  {feedbackLinkLabel}
                </Link>
                .
              </p>
              <p className="mt-2 text-on-cloth-muted">
                {sisterApp.prompt}{' '}
                <Link href={sisterApp.href} className={TEXT_LINK}>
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
      />
    </div>
  );
}

const NOTE_ICONS: Record<ProductNoteIconKey, LucideIcon> = {
  palette: Palette,
  siblings: Users,
  bell: BellRing,
  quote: MessageSquareQuote,
  cake: Cake,
  moon: Moon,
  laptop: Laptop,
};

/** The answer as written, with its link phrase, if it has one, made a link in place. */
function FaqAnswer({ item: { answer, link } }: { item: ProductFaqItem }) {
  const start = link ? answer.indexOf(link.phrase) : -1;
  if (!link || start === -1) return answer;

  return (
    <>
      {answer.slice(0, start)}
      <Link href={link.href} className={TEXT_LINK}>
        {link.phrase}
      </Link>
      {answer.slice(start + link.phrase.length)}
    </>
  );
}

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
