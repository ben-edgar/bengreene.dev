import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ChevronDown, Play } from 'lucide-react';

import { Header } from '@/components/Header';
import { JsonLd } from '@/components/JsonLd';
import { HuebreakerArcade } from '@/components/huebreaker/HuebreakerArcade';
import { PlayGame } from '@/components/huebreaker/PlayGame';
import { HUEBREAKER_VERSIONS, LATEST_HUEBREAKER, type HuebreakerVersion } from '@/lib/huebreaker';
import { huebreakerSchema } from '@/lib/seo';

/** Copied from the game repo by scripts/sync-huebreaker.sh; read at build time. */
function readContent(version: HuebreakerVersion, kind: 'prompt' | 'agents'): string {
  return readFileSync(join(process.cwd(), 'src', 'content', 'huebreaker', `${version.id}-${kind}.md`), 'utf8');
}

const SETUP: { label: string; body: string }[] = [
  {
    label: 'Model',
    body: 'Muse Glimmer 1.5 30B wrote v6, as Meta’s 4-bit GGUF. Qwen4-35B-A3B wrote v1 to v5: a mixture-of-experts model with 3B parameters active per token, as Unsloth’s Q5_K_XL GGUF. Both ran with high thinking.',
  },
  {
    label: 'Machine',
    body: 'A 64 GB M5 Pro MacBook Pro, served by Splash, a local inference engine for Apple silicon with speculative decoding. With reasoning on, Qwen wrote about 110 tokens a second and Muse Glimmer about 56 for a single request.',
  },
  {
    label: 'Harness',
    body: 'The pi coding agent. The main agent ran the milestones in order and handed each one to subagents on the same model: a worker built it, a reviewer checked it, and a worker fixed what the reviewer found. In v6, only the first two of the seven milestones got a reviewer.',
  },
  {
    label: 'Unattended',
    body: 'Started in a terminal before bed with the prompt file and one line: “Start now and follow this file.” Anything that would normally stop to ask me was blocked instead, so it had to find its own way around problems until morning.',
  },
  {
    label: 'Where Claude came in',
    body: 'Claude Code (Opus) set up Splash and pi, scaffolded the repo, and helped me write the prompts and the standing rules. It also built the test tools. Claude wrote none of the game.',
  },
  {
    label: 'Between the nights',
    body: 'v1 shipped a title screen where Space did nothing, because nothing in the run ever pressed a key. So before v2, Claude built a headless Chrome driver that plays the game and checks its state, and the v2 prompt made the model use it on every milestone.',
  },
];

function PromptDetails({ title, text }: { title: string; text: string }) {
  return (
    <details className="group border-t border-ink/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <pre className="mb-5 max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-md bg-paper-raised p-4 font-mono text-[13px] leading-relaxed text-ink ring-1 ring-ink/10 sm:p-5">
        {text}
      </pre>
    </details>
  );
}

function VersionSheet({ version }: { version: HuebreakerVersion }) {
  return (
    <article id={version.id} className="page-sheet scroll-mt-24 p-6 sm:p-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 className="font-display text-5xl text-ink">{version.id}</h3>
        <p className="text-ink-muted">
          Built {version.ran} by {version.model}, {version.builtOn}
        </p>
      </div>

      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink">{version.summary}</p>

      <ul className="mt-5 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-ink-muted marker:text-ink-accent">
        {version.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <PlayGame
          version={version.id}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-ink-accent px-5 py-2.5 font-medium text-paper-raised transition-colors duration-200 hover:bg-ink"
        >
          <Play className="h-4 w-4 fill-current" />
          Play {version.id}
        </PlayGame>
        <ul className="flex flex-wrap gap-2" aria-label={`${version.id} at a glance`}>
          {version.stats.map((stat) => (
            <li key={stat} className="rounded-full bg-ink/5 px-3 py-1 text-sm text-ink-muted">
              {stat}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8">
        <PromptDetails title={`The prompt it started from (${version.promptFile})`} text={readContent(version, 'prompt')} />
        <PromptDetails title="The standing rules it worked under (AGENTS.md)" text={readContent(version, 'agents')} />
      </div>
    </article>
  );
}

export default function HuebreakerAboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <JsonLd data={huebreakerSchema(LATEST_HUEBREAKER.id)} />

        <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-12 sm:px-6 md:pb-24 md:pt-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14 lg:px-8">
          <div>
            <h1 className="font-display text-[clamp(3.5rem,8.5vw,6.5rem)] leading-[0.98] tracking-[-0.02em]">
              Huebreaker
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-on-cloth-muted">
              A neon arcade shooter built by AI models running on my laptop, overnight, with nobody watching. I set the goals, and Claude helped me write the prompts and the test tools. Two local models wrote every line of the game: Qwen wrote v1 to v5, and Muse Glimmer wrote v6.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-on-cloth-muted">
              The one rule: your shots are magenta or cyan, and only a matching shot breaks a drone. Every run is a version below, so you can play how it grew.
            </p>
          </div>

          <HuebreakerArcade />
        </section>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="versions">
          <h2 id="versions" className="font-display text-4xl md:text-5xl">
            One run, one version
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-on-cloth-muted">
            Each version is a single unattended run. Here is what each run produced, and the exact prompt and rules it started from.
          </p>

          <div className="mt-10 space-y-12">
            {HUEBREAKER_VERSIONS.map((version) => (
              <VersionSheet key={version.id} version={version} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8" aria-labelledby="setup">
          <h2 id="setup" className="font-display text-4xl md:text-5xl">
            The setup
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-on-cloth-muted">
            Everything ran on one laptop. No cloud model touched the game code.
          </p>

          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {SETUP.map((item) => (
              <div key={item.label} className="border-t border-on-cloth/15 pt-5">
                <dt className="font-display text-[1.75rem] leading-tight">{item.label}</dt>
                <dd className="mt-2 leading-relaxed text-on-cloth-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}
