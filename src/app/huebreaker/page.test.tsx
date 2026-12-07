import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { LATEST_HUEBREAKER, huebreakerGamePath } from '@/lib/huebreaker';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const { default: HuebreakerPage } = await import('./page');

describe('/huebreaker', () => {
  const markup = renderToStaticMarkup(<HuebreakerPage />);

  it('plays the newest version straight away', () => {
    expect(markup).toContain(`<iframe src="${huebreakerGamePath(LATEST_HUEBREAKER.id)}"`);
    expect(markup).toContain(`HUEBREAKER ${LATEST_HUEBREAKER.id}`);
  });

  it('links to the about page and back to the site', () => {
    expect(markup).toContain('href="/huebreaker/about"');
    expect(markup).toContain('href="/"');
  });
});
