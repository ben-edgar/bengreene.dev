'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import { fitToVisualViewport, inertSiblings } from '@/lib/game';
import { type HuebreakerVersion, huebreakerGamePath } from '@/lib/huebreaker';

/**
 * One version of HUEBREAKER filling the window, as a page of its own, with a slim
 * bar that leads to the about page and back to the site. The iframe is in the
 * static HTML, so the game starts loading before hydration.
 */
export function HuebreakerPlayer({ version }: { version: HuebreakerVersion['id'] }) {
  const stageRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const label = `HUEBREAKER ${version}`;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    // The stage covers the site footer; keep it out of reach of Tab and the page from scrolling.
    const restoreSiblings = stageRef.current ? inertSiblings(stageRef.current) : undefined;
    const unfit = stageRef.current ? fitToVisualViewport(stageRef.current) : undefined;
    document.body.style.overflow = 'hidden';

    // The game reads the keyboard from its own window. Covers a game that loaded
    // before hydration, when onLoad below had no handler yet.
    frameRef.current?.contentWindow?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      restoreSiblings?.();
      unfit?.();
    };
  }, []);

  return (
    <main ref={stageRef} aria-label={label} className="fixed inset-x-0 top-0 z-[100] flex h-dvh flex-col bg-black">
      <nav
        aria-label="Huebreaker"
        className="flex shrink-0 items-center justify-between gap-2 px-2 py-1 text-sm text-white/80"
      >
        <Link
          href="/"
          className="flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">bengreene.dev</span>
          <span className="sm:hidden">Home</span>
        </Link>
        <h1 className="font-display text-xl leading-none text-white">{label}</h1>
        <Link
          href="/huebreaker/about"
          className="flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 hover:bg-white/10 hover:text-white"
        >
          <Info className="h-4 w-4" />
          <span className="hidden sm:inline">About &amp; other versions</span>
          <span className="sm:hidden">About</span>
        </Link>
      </nav>
      <iframe
        ref={frameRef}
        src={huebreakerGamePath(version)}
        title={`${label} game`}
        // Lets the game's own F key and button fill the screen with just the game.
        allow="fullscreen"
        onLoad={() => frameRef.current?.contentWindow?.focus()}
        className="w-full flex-1 border-0"
      />
    </main>
  );
}
