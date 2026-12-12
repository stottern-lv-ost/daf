/**
 * Tailwind-Klassen für Elemente, die per TypeScript erzeugt werden.
 * Die Muster entsprechen DESIGN.md, Abschnitt 5. Im HTML stehen dieselben
 * Klassen direkt am Element.
 */

export const button = {
  secondary:
    'inline-flex min-h-11 cursor-pointer items-center rounded-sm border-2 border-brand-700 px-4 py-2 font-bold text-brand-700 hover:bg-brand-700 hover:text-sand-50 motion-safe:transition-colors dark:border-brand-300 dark:text-brand-300 dark:hover:bg-brand-300 dark:hover:text-night-950',
  /** Zusätzlich für Umschalter mit aria-pressed (Presets). */
  pressed:
    'aria-pressed:bg-brand-700 aria-pressed:text-sand-50 dark:aria-pressed:bg-brand-300 dark:aria-pressed:text-night-950',
} as const;

export const text = {
  muted: 'text-ink-600 dark:text-ink-300',
  link: 'text-brand-700 underline underline-offset-3 hover:decoration-2 dark:text-brand-300',
} as const;

export const explainer = {
  summary: 'space-y-3 text-lg',
  section:
    'group rounded-sm border border-sand-200 bg-sand-50 dark:border-night-700 dark:bg-night-900 open:pb-2',
  /* list-none und der webkit-Marker entfernen das Browser-Dreieck (Safari braucht beides) */
  sectionSummary:
    'flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-heading text-lg font-bold text-brand-700 hover:bg-sand-100 [&::-webkit-details-marker]:hidden dark:text-brand-300 dark:hover:bg-night-800',
  /* Ein Pfeil für beide Zustände: zu nach rechts gedreht, offen nach unten */
  chevron: 'size-4 shrink-0 -rotate-90 group-open:rotate-0 motion-safe:transition-transform',
  paragraph: 'px-4 pb-3',
  cite: `whitespace-nowrap text-sm ${text.muted}`,
  sourcesTitle: `px-4 pt-1 pb-1 text-sm font-bold ${text.muted}`,
  sources: `ms-9 me-4 mb-2 list-disc space-y-1 text-sm ${text.muted}`,
} as const;
