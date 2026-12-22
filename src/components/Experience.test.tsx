import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import Experience from './Experience';

describe('Experience', () => {
  it('renders three roles with narrative achievement bullets', () => {
    const markup = renderToStaticMarkup(<Experience />);

    expect(markup).toContain('Engineering leadership, product judgment, and AI-native building');
    expect(markup).toContain('Arcadia');
    expect(markup).toContain('Shift');
    expect(markup).toContain('Appian');
    expect(markup).toContain('Senior Engineering Manager, Group Lead');
    // The Arcadia dates start in 2022, so the group role carries its own.
    expect(markup).toContain('Engineering Group Lead since May 2026');
    expect(markup).toContain('six engineering teams across the US, India, and Chile');
    expect(markup).toContain('manage the four engineering managers');
    expect(markup).toContain('Worked closely with product, design, and leadership to scope and ship meaningful consumer experiences');
    expect(markup).toContain('Managed engineering interns from project definition through execution, providing both technical guidance and career mentorship');
  });
});
