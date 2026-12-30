import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import About from './page';

describe('About page', () => {
  it('highlights how Ben leads and builds with mentorship and AI-driven delivery', () => {
    const markup = renderToStaticMarkup(<About />);

    expect(markup).toContain('How I lead and build');
    expect(markup).toContain('I lead a group of six engineering teams across the US, India, and Chile.');
    expect(markup).toContain('The work I enjoy most sits at the intersection of people, product, and engineering.');
    expect(markup).toContain('I care a lot about mentorship and team health.');
    expect(markup).toContain('AI tools well');
  });

  it('ends with a CTA that points visitors to DadTrack or LinkedIn', () => {
    const markup = renderToStaticMarkup(<About />);

    expect(markup).toContain('Check out DadTrack');
    expect(markup).toContain('Reach out on LinkedIn');
    expect(markup).toContain('w-full sm:w-auto');
  });

  it('links to each project and marks the page as Ben’s profile', () => {
    const markup = renderToStaticMarkup(<About />);

    expect(markup).toMatch(/href="\/dadtrack"[^>]*>DadTrack<\/a>/);
    expect(markup).toMatch(/href="\/momtrack"[^>]*>MomTrack<\/a>/);
    expect(markup).toMatch(/href="\/huebreaker\/about"[^>]*>Huebreaker<\/a>/);
    expect(markup).toContain('"@type":"ProfilePage"');
  });
});
