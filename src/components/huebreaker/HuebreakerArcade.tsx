'use client';

import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { ExternalLink, Keyboard, Play, Smartphone } from 'lucide-react';
import {
  findHuebreakerVersion,
  HUEBREAKER_VERSIONS,
  huebreakerGamePath,
  LATEST_HUEBREAKER,
  type HuebreakerVersion,
} from '@/lib/huebreaker';
import { PlayGame } from './PlayGame';

/** ?v=v1 opens the page on that version, so a link can point at an older one. */
function versionFromUrl(): HuebreakerVersion | undefined {
  return findHuebreakerVersion(new URLSearchParams(window.location.search).get('v'));
}

/**
 * The game screen at the top of /huebreaker/about: pick a version, then play it full
 * screen. Defaults to the newest version.
 */
export function HuebreakerArcade() {
  const [selected, setSelected] = useState<HuebreakerVersion>(LATEST_HUEBREAKER);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const fromUrl = versionFromUrl();
    // Read once after hydration: the static HTML is built without a query string.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromUrl) setSelected(fromUrl);
  }, []);

  const choose = (version: HuebreakerVersion) => {
    setSelected(version);
    const url = new URL(window.location.href);
    if (version.id === LATEST_HUEBREAKER.id) url.searchParams.delete('v');
    else url.searchParams.set('v', version.id);
    window.history.replaceState(window.history.state, '', url);
  };

  // A radio group moves with the arrow keys and is one tab stop.
  const onOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;

    event.preventDefault();
    const next = (index + step + HUEBREAKER_VERSIONS.length) % HUEBREAKER_VERSIONS.length;
    choose(HUEBREAKER_VERSIONS[next]);
    optionRefs.current[next]?.focus();
  };

  return (
    <div className="arcade-screen overflow-hidden rounded-2xl shadow-[0_34px_60px_-28px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
      <div className="flex flex-col gap-7 p-6 sm:p-9">
        <div
          role="radiogroup"
          aria-label="Version"
          className="flex flex-wrap gap-2 self-start rounded-xl bg-white/5 p-1 ring-1 ring-white/10"
        >
          {HUEBREAKER_VERSIONS.map((version, index) => {
            const isSelected = version.id === selected.id;

            return (
              <button
                key={version.id}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => choose(version)}
                onKeyDown={(event) => onOptionKeyDown(event, index)}
                className={`flex min-h-11 items-baseline gap-2 rounded-lg px-4 py-2 text-left transition-colors duration-200 ${
                  isSelected ? 'bg-white text-[var(--arcade-ink)]' : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="text-base font-semibold">{version.id}</span>
                <span className={`text-xs ${isSelected ? 'text-[var(--arcade-ink)]/70' : 'text-white/55'}`}>
                  {version === LATEST_HUEBREAKER ? 'Latest' : version.builtOn}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-center">
          <p className="font-mono text-[clamp(2.25rem,9vw,4.75rem)] font-bold leading-none" aria-hidden="true">
            <span className="neon-magenta">HUE</span>
            <span className="neon-cyan">BREAKER</span>
          </p>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-white/80" aria-live="polite">
            <span className="font-semibold text-white">{selected.id}</span>
            <span className="text-white/55"> · built {selected.builtOn}.</span> {selected.summary}
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <PlayGame
            version={selected.id}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-8 py-3 text-lg font-semibold text-[var(--arcade-ink)] shadow-[0_0_28px_rgba(34,230,255,0.35)] transition-[background-color,box-shadow] duration-200 hover:bg-[#e8fdff] hover:shadow-[0_0_36px_rgba(255,43,214,0.45)] sm:w-auto"
          >
            <Play className="h-5 w-5 fill-current" />
            Play {selected.id}
          </PlayGame>

          <p className="flex items-center gap-2 text-sm text-white/65">
            {selected.touch ? (
              <>
                <Smartphone className="h-4 w-4 shrink-0" />
                Keyboard or touch. Fills the screen; Close game or Back returns here.
              </>
            ) : (
              <>
                <Keyboard className="h-4 w-4 shrink-0" />
                Needs a keyboard: {selected.id} has no touch controls.
              </>
            )}
          </p>

          <a
            href={huebreakerGamePath(selected.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-white/55 underline-offset-4 hover:text-white hover:underline"
          >
            Open {selected.id} in its own tab
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
