'use client';

import { type MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Gamepad2, X } from 'lucide-react';
import { enterFullscreen, exitFullscreen, GAME_PATH } from '@/lib/game';

/** The game over the whole window, with a bar that leads back to the site. */
export function GameDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      document.body.style.overflow = previousOverflow;
      // Covers the Close button and leaving the page with the game still open.
      exitFullscreen(document);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="HUEBREAKER"
      onClose={onClose}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-black p-0 open:flex"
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
        allow="fullscreen"
        // The game reads the keyboard from its own window.
        onLoad={() => frameRef.current?.contentWindow?.focus()}
        className="w-full flex-1 border-0"
      />
    </dialog>
  );
}

/** Header button that launches HUEBREAKER full screen. */
export function PlayGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const close = useCallback(() => setIsPlaying(false), []);

  const play = (event: MouseEvent<HTMLAnchorElement>) => {
    // Modified clicks keep their usual meaning, such as opening a new tab.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    // Has to run inside the click, or the browser refuses it.
    enterFullscreen(document);
    setIsPlaying(true);
  };

  return (
    <>
      <a
        href={GAME_PATH}
        onClick={play}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-on-cloth/40 px-2 py-1.5 text-xs sm:px-3 sm:text-sm font-medium text-on-cloth transition-colors duration-200 hover:border-on-cloth hover:bg-on-cloth/10"
      >
        <Gamepad2 className="hidden h-4 w-4 sm:block" />
        Play Huebreaker
      </a>
      {isPlaying && <GameDialog onClose={close} />}
    </>
  );
}
