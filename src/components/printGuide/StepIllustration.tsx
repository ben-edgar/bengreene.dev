import { Check, FileText } from 'lucide-react';

import type { GuideIllustration } from '@/lib/printGuide';

function describe(i: GuideIllustration): string {
  switch (i.kind) {
    case 'menu':
      return `Drawing of the ${i.label} menu with ${i.selected} selected${i.button ? `, and a ${i.button} button` : ''}`;
    case 'choices':
      return `Drawing of the choices under "${i.heading}" with ${i.selected} selected`;
    case 'form':
      return `Drawing of a form with ${i.fields.map((f) => `${f.label} set to ${f.value}`).join(', ')}`;
    case 'upload':
      return `Drawing of the ${i.heading} upload area holding ${i.fileName}${i.note ? `. ${i.note}` : ''}`;
    case 'specs':
      return `Drawing of the print options: ${i.rows.map((r) => `${r.label} set to ${r.selected}`).join(', ')}`;
    case 'preview':
      return 'Drawing of the book preview, an open book with dashed trim lines inset from the page edges';
    case 'button':
      return `Drawing of ${i.label} with the ${i.button} button`;
    case 'project':
      return `Drawing of the project ${i.title} with the ${i.button} button`;
  }
}

function Option({ label, selected }: { label: string; selected: boolean }) {
  return (
    <span
      className={
        selected
          ? 'inline-flex items-center gap-1.5 rounded-md border-2 border-ink-accent px-2.5 py-1.5 font-medium text-ink-accent'
          : 'inline-flex items-center rounded-md border border-ink/15 px-2.5 py-1.5 text-ink-muted'
      }
    >
      {selected && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
      {label}
    </span>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full bg-ink-accent px-3 py-1.5 text-xs font-medium text-paper-raised">
      {children}
    </span>
  );
}

function Body({ i }: { i: GuideIllustration }) {
  switch (i.kind) {
    case 'menu':
      return (
        <div>
          <p className="border-b border-ink/10 pb-2 font-medium">{i.label}</p>
          <ul className="mt-2 space-y-1">
            {i.items.map((item) => (
              <li key={item}>
                <span
                  className={
                    item === i.selected
                      ? 'flex items-center gap-1.5 rounded bg-ink-accent/10 px-2 py-1 font-medium text-ink-accent'
                      : 'block px-2 py-1 text-ink-muted'
                  }
                >
                  {item === i.selected && <Check aria-hidden="true" className="size-3.5" />}
                  {item}
                </span>
              </li>
            ))}
          </ul>
          {i.button && (
            <div className="mt-3">
              <Pill>{i.button}</Pill>
            </div>
          )}
        </div>
      );
    case 'choices':
      return (
        <div>
          <p className="mb-2 font-medium">{i.heading}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {i.options.map((o) => (
              <Option key={o} label={o} selected={o === i.selected} />
            ))}
          </div>
        </div>
      );
    case 'form':
      return (
        <div className="space-y-2">
          {i.fields.map((f) => (
            <div key={f.label}>
              <p className="text-xs text-ink-muted">{f.label}</p>
              <p className="mt-0.5 rounded-md border border-ink/20 px-2.5 py-1.5">{f.value}</p>
            </div>
          ))}
        </div>
      );
    case 'upload':
      return (
        <div>
          <p className="mb-2 font-medium">{i.heading}</p>
          <div className="flex justify-center rounded-md border-2 border-dashed border-ink/20 px-3 py-5">
            <span className="inline-flex items-center gap-2 rounded-md border border-ink/15 bg-paper-raised px-3 py-1.5">
              <FileText aria-hidden="true" className="size-4 text-ink-accent" />
              {i.fileName}
            </span>
          </div>
          {i.note && <p className="mt-2 text-xs text-ink-muted">{i.note}</p>}
        </div>
      );
    case 'specs':
      return (
        <div className="space-y-2.5">
          {i.rows.map((r) => (
            <div key={r.label}>
              <p className="mb-1 text-xs text-ink-muted">{r.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {r.options.map((o) => (
                  <Option key={o} label={o} selected={o === r.selected} />
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    case 'preview':
      return (
        <div>
          <div className="mx-auto flex h-32 max-w-xs gap-0.5">
            {[0, 1].map((n) => (
              <div
                key={n}
                className="relative flex-1 rounded-sm border border-ink/15 bg-white shadow-sm"
              >
                <div className="absolute inset-2 border border-dashed border-ink/25" />
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-xs text-ink-muted">‹ ›</p>
        </div>
      );
    case 'button':
      return (
        <div>
          <p className="mb-2 text-xs text-ink-muted">{i.label}</p>
          <Pill>{i.button}</Pill>
        </div>
      );
    case 'project':
      return (
        <div className="flex items-center justify-between gap-3 rounded-md border border-ink/15 px-3 py-3">
          <span className="font-medium">{i.title}</span>
          <Pill>{i.button}</Pill>
        </div>
      );
  }
}

export function StepIllustration({ illustration }: { illustration: GuideIllustration }) {
  return (
    <div
      role="img"
      aria-label={describe(illustration)}
      className="overflow-hidden rounded-lg border border-ink/10 bg-paper-raised text-sm text-ink"
    >
      <div aria-hidden="true">
        <div className="flex gap-1.5 border-b border-ink/10 px-3 py-2">
          <span className="size-2 rounded-full bg-ink/20" />
          <span className="size-2 rounded-full bg-ink/20" />
          <span className="size-2 rounded-full bg-ink/20" />
        </div>
        <div className="p-3 sm:p-4">
          <Body i={illustration} />
        </div>
      </div>
    </div>
  );
}
