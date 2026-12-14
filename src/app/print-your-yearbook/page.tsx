import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { Fragment } from 'react';
import Link from 'next/link';

import { Header } from '@/components/Header';
import { StepIllustration } from '@/components/printGuide/StepIllustration';
import {
  PRINT_GUIDE_AFTER,
  PRINT_GUIDE_LAST_CHECKED,
  PRINT_GUIDE_LEAD,
  PRINT_GUIDE_NEED,
  PRINT_GUIDE_SPECS,
  PRINT_GUIDE_STEPS,
  PRINT_GUIDE_TROUBLE,
} from '@/lib/printGuide';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Print your yearbook at Lulu',
  description:
    'How to turn your DadTrack or MomTrack yearbook PDFs into a printed hardcover at Lulu, one screen at a time.',
  path: '/print-your-yearbook',
  noindex: true,
});

const linkClass = 'text-accent underline underline-offset-4 hover:text-on-cloth';

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className={linkClass} href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

function needItem(text: string) {
  const [before, after] = text.split('lulu.com');
  if (after === undefined) return text;
  return (
    <>
      {before}
      <External href="https://www.lulu.com/">lulu.com</External>
      {after}
    </>
  );
}

export default function PrintYourYearbook() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <h1 className="font-display text-6xl tracking-[-0.02em] md:text-7xl">
            Print your yearbook
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-on-cloth-muted">{PRINT_GUIDE_LEAD}</p>

          <div className="mt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-12">
            <section className="lg:col-start-1 lg:row-start-1">
              <h2 className="font-display text-4xl text-on-cloth">What you need</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-on-cloth-muted">
                {PRINT_GUIDE_NEED.map((item) => (
                  <li key={item}>{needItem(item)}</li>
                ))}
              </ul>
            </section>

            <aside className="mt-10 self-start lg:sticky lg:top-24 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0">
              <div className="page-sheet p-6">
                <h2 className="font-display text-3xl text-ink">Choose these</h2>
                <dl className="mt-4 space-y-3">
                  {PRINT_GUIDE_SPECS.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-sm text-ink-muted">{spec.label}</dt>
                      <dd className="font-medium text-ink">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-5 text-sm text-ink-muted">
                  Your files are made for exactly these options.
                </p>
              </div>
            </aside>

            <section className="mt-14 lg:col-start-1 lg:row-start-2">
              <h2 className="sr-only">Steps</h2>
              <ol role="list" className="space-y-14">
                {PRINT_GUIDE_STEPS.map((step, index) => (
                  <li key={step.id} id={step.id} className="flex gap-4 sm:gap-5">
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-on-cloth/30 font-display text-2xl text-on-cloth"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-3xl text-on-cloth">
                        <span className="sr-only">Step {index + 1}: </span>
                        {step.title}
                      </h3>
                      <div className="mt-3 space-y-3 leading-relaxed text-on-cloth-muted">
                        {step.body.map((p, i) => (
                          <Fragment key={p}>
                            <p>{p}</p>
                            {/* A step's link follows its first paragraph, before any fallback. */}
                            {i === 0 && step.link && (
                              <p>
                                <External href={step.link.href}>
                                  {step.link.label}
                                  <ArrowUpRight
                                    aria-hidden="true"
                                    className="ml-0.5 inline size-4 align-text-bottom"
                                  />
                                </External>
                              </p>
                            )}
                          </Fragment>
                        ))}
                        {step.choose && (
                          <p>
                            <span className="font-medium text-accent">Choose:</span>{' '}
                            <span className="text-on-cloth">{step.choose}</span>
                          </p>
                        )}
                        {step.avoid && (
                          <p>
                            <span className="font-medium text-on-cloth-faint">Skip:</span>{' '}
                            <span className="text-on-cloth-faint">{step.avoid}</span>
                          </p>
                        )}
                      </div>
                      <div className="mt-5 max-w-xl">
                        <StepIllustration illustration={step.illustration} />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="mt-14 lg:col-start-1 lg:row-start-3">
              <h2 className="font-display text-4xl text-on-cloth">After you order</h2>
              <div className="mt-4 space-y-3 leading-relaxed text-on-cloth-muted">
                {PRINT_GUIDE_AFTER.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>

            <section className="mt-14 lg:col-start-1 lg:row-start-4">
              <h2 className="font-display text-4xl text-on-cloth">If something looks wrong</h2>
              <dl className="mt-4 space-y-5 leading-relaxed">
                {PRINT_GUIDE_TROUBLE.map((qa) => (
                  <div key={qa.question}>
                    <dt className="font-medium text-on-cloth">{qa.question}</dt>
                    <dd className="mt-1 text-on-cloth-muted">{qa.answer}</dd>
                  </div>
                ))}
                <div>
                  <dt className="font-medium text-on-cloth">Something else</dt>
                  <dd className="mt-1 text-on-cloth-muted">
                    Tell me on the{' '}
                    <Link className={linkClass} href="/feedback">
                      feedback page
                    </Link>{' '}
                    and I’ll help. For an order you’ve already placed, contact{' '}
                    <External href="https://help.lulu.com/">Lulu support</External>.
                  </dd>
                </div>
              </dl>
              <p className="mt-10 text-sm text-on-cloth-faint">
                Lulu updates its site now and then, so its screens may look a little different from
                these drawings. Last checked {PRINT_GUIDE_LAST_CHECKED}. Lulu is a separate company.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
