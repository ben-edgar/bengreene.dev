'use client';

import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gamepad2, X } from 'lucide-react';
import { enterFullscreen, exitFullscreen, GAME_PATH, inertSiblings } from '@/lib/game';

/**
 * The game over the whole window, with a bar that leads back to the site.
 *
 * Deliberately not a <dialog>: showModal() uses the browser's top layer, where a
 * fullscreen grant that lands afterwards covers the dialog with the page.
 */
export function GameOverlay({ onClose }: { onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const restoreSiblings = overlayRef.current ? inertSiblings(overlayRef.current) : undefined;

    document.body.style.overflow = 'hidden';
    // Keeps the keyboard in here while the game loads. The container, not the
    // Close button, so a repeated Enter or Space cannot close what just opened.
    overlayRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      restoreSiblings?.();
      // Covers closing the game and leaving the page with it still open.
      exitFullscreen(document);
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="HUEBREAKER"
      tabIndex={-1}
      // Only reaches here from the bar: inside the game, Escape is a game control.
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
      className="fixed inset-x-0 top-0 z-[100] flex h-dvh flex-col bg-black outline-none"
    >
      <div className="flex shrink-0 items-center justify-between px-3 py-1 text-white">
        <span className="font-display text-xl leading-none">HUEBREAKER</span>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-white/80 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
          Close game
        </button>
      </div>
      <iframe
        ref={frameRef}
        src={GAME_PATH}
        title="HUEBREAKER game"
        // Lets the game's own F key and button fill the screen with just the game.
        allow="fullscreen"
        // The game reads the keyboard from its own window.
        onLoad={() => frameRef.current?.contentWindow?.focus()}
        className="w-full flex-1 border-0"
      />
    </div>
  );
}

/** Header button that launches HUEBREAKER full screen. */
export function PlayGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const wantsGame = useRef(false);

  // The game has its own history entry, so Back closes it and stays on the page.
  useEffect(() => {
    if (!isPlaying) return;

    const link = linkRef.current;
    const onPopState = () => {
      wantsGame.current = false;
      setIsPlaying(false);
    };

    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      wantsGame.current = false;
      link?.focus();
    };
  }, [isPlaying]);

  const play = (event: MouseEvent<HTMLAnchorElement>) => {
    // Modified clicks keep their usual meaning, such as opening a new tab.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    wantsGame.current = true;
    // Has to run inside the click, or the browser refuses it.
    enterFullscreen(document, () => wantsGame.current);
    window.history.pushState(null, '');
    setIsPlaying(true);
  };

  const close = () => {
    // A second press before popstate arrives must not leave the page.
    if (!wantsGame.current) return;

    wantsGame.current = false;
    window.history.back();
  };

  return (
    <>
      <a
        ref={linkRef}
        href={GAME_PATH}
        onClick={play}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-on-cloth/40 px-2 py-1.5 text-xs font-medium text-on-cloth transition-colors duration-200 hover:border-on-cloth hover:bg-on-cloth/10 sm:px-3 sm:text-sm"
      >
        <Gamepad2 className="hidden h-4 w-4 sm:block" />
        Play Huebreaker
      </a>
      {isPlaying && createPortal(<GameOverlay onClose={close} />, document.body)}
    </>
  );
}
