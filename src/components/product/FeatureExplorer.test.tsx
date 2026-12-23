import React, { forwardRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/image', () => ({
  default: ({ fill: _fill, priority: _priority, ...props }: React.ComponentProps<'img'> & { fill?: boolean; priority?: boolean }) => (
    <img {...props} />
  ),
}));

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...props
  }: React.ComponentProps<'a'> & { href: string }) => (
    <a data-next-link="true" href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('framer-motion', () => {
  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        const MotionComponent = forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
          ({ children, ...props }, ref) => React.createElement(tag, { ...props, ref }, children),
        );
        MotionComponent.displayName = `MockMotion.${tag}`;

        return MotionComponent;
      },
    },
  );

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion,
  };
});

vi.mock('@/components/Header', () => ({
  Header: () => <div>Header</div>,
}));

import { FeatureExplorer } from './FeatureExplorer';
import { DADTRACK_FEATURES, PRODUCT_EXTRAS } from '@/lib/productContent';

function render() {
  return renderToStaticMarkup(
    <FeatureExplorer
      features={DADTRACK_FEATURES}
      extras={PRODUCT_EXTRAS}
      onOpenLightbox={() => {}}
    />,
  );
}

describe('FeatureExplorer', () => {
  it('renders the desktop list and the mobile rail so both layouts ship in the static markup', () => {
    const markup = render();

    expect(markup).toContain('hidden lg:grid');
    expect(markup).toContain('lg:hidden');

    // 1 desktop phone + 10 rail phones open the lightbox; 10 dots go to a slide.
    expect(markup.match(/aria-label="Open [^"]+ screenshot"/g)).toHaveLength(11);
    expect(markup.match(/aria-label="Go to [^"]+"/g)).toHaveLength(10);
    expect(markup).toContain('aria-label="Previous screen"');
    expect(markup).toContain('aria-label="Next screen"');
  });

  it('renders every screenshot once per layout', () => {
    const markup = render();

    expect(markup.match(/<img/g)).toHaveLength(20);

    // Once in the desktop stack, once in the mobile rail. (React also hoists a
    // deduplicated <link rel="preload"> per image, which is why we match on src.)
    for (const feature of DADTRACK_FEATURES) {
      expect(markup.split(`src="${feature.image}"`)).toHaveLength(3);
    }
  });

  it('renders the paper sheet chrome, the enlarge hint and the extras', () => {
    const markup = render();

    expect(markup).toContain('page-sheet');
    expect(markup).toContain('What’s included');
    expect(markup).toContain('Tap to enlarge');
    expect(markup).toContain('Also in the box');
    expect(markup).toContain('Voice-to-text');
    expect(markup).toContain('Export anytime');
  });

  it('draws feature icons as lucide glyphs, once per layout', () => {
    expect(render().match(/lucide-flame/g)).toHaveLength(2);
  });

  it('shows the "New" tag exactly for the isNew features and extras', () => {
    const markup = render();
    const newFeatures = DADTRACK_FEATURES.filter((feature) => feature.isNew);
    const newExtras = PRODUCT_EXTRAS.filter((extra) => extra.isNew);

    expect(newFeatures).toHaveLength(2);
    expect(newExtras).toHaveLength(1);

    // Each new feature is tagged in the desktop list and the mobile rail; each new extra once.
    expect(markup.match(/>New</g)).toHaveLength(newFeatures.length * 2 + newExtras.length);
    expect(markup.match(/>A composer built for busy hands<span[^>]*>New</g)).toHaveLength(2);
    expect(markup).toMatch(/Tablets &amp; foldables<span[^>]*>New</);
    expect(markup).not.toMatch(/>Yearbooks<span[^>]*>New</);
    expect(markup).not.toMatch(/Home screen widgets<span[^>]*>New</);
    expect(markup).not.toMatch(/Milestone Tracker<span[^>]*>New</);

    // Features and extras that are not new never carry the tag.
    expect(markup).not.toMatch(/Find a memory<span[^>]*>New</);
    expect(markup).not.toMatch(/Monthly recaps<span[^>]*>New</);
    expect(markup).not.toMatch(/Voice-to-text<span[^>]*>New</);
    expect(markup).toContain('Ten screens from version 1.4.3, as they look on an iPhone today.');
  });
});
