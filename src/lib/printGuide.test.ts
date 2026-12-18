import { describe, expect, it } from 'vitest';

import { PRINT_GUIDE_STEPS } from './printGuide';

describe('print guide data', () => {
  it('every selected value appears in its options', () => {
    for (const step of PRINT_GUIDE_STEPS) {
      const i = step.illustration;
      if (i.kind === 'choices') expect(i.options, step.id).toContain(i.selected);
      if (i.kind === 'menu') expect(i.items, step.id).toContain(i.selected);
      if (i.kind === 'specs') {
        for (const row of i.rows)
          expect(row.options, `${step.id} ${row.label}`).toContain(row.selected);
      }
    }
  });
});
