import { describe, expect, it } from 'vitest';
import { LIMITS, PRESETS } from '../src/config.ts';
import { EXPLAINER, sectionSources } from '../src/content/explainer.ts';
import { SOURCES, formatCitation, sourceUrl, type SourceId } from '../src/content/sources.ts';

const allCited = new Set(EXPLAINER.sections.flatMap(sectionSources));

describe('Quellenverzeichnis', () => {
  it.each(Object.entries(SOURCES))('%s hat einen https-Link', (_id, source) => {
    expect(sourceUrl(source)).toMatch(/^https:\/\//);
  });

  it('enthält keine ungenutzten Quellen', () => {
    const unused = Object.keys(SOURCES).filter((id) => !allCited.has(id as SourceId));
    expect(unused).toEqual([]);
  });

  it('formatiert Kurzbelege', () => {
    expect(formatCitation(['kalinowski1996', 'antipova2008'])).toBe('Kalinowski & Stuart 1996; Antipova et al. 2008');
  });
});

describe('Erklär-Inhalt', () => {
  it('hat die vier vereinbarten Abschnitte in fester Reihenfolge', () => {
    expect(EXPLAINER.sections.map((s) => s.id)).toEqual(['mechanism', 'settings', 'research', 'safety']);
  });

  it('belegt die drei Fach-Abschnitte vollständig mit Quellen', () => {
    for (const s of EXPLAINER.sections.filter((x) => x.id !== 'safety')) {
      for (const p of s.paragraphs) expect(p.cites?.length, `${s.id}: ${p.text}`).toBeGreaterThan(0);
    }
  });

  it('nennt jedes Preset mit dem Wert aus config.ts', () => {
    const settings = EXPLAINER.sections.find((s) => s.id === 'settings')!;
    const text = settings.paragraphs.map((p) => p.text).join(' ');
    for (const p of PRESETS) expect(text).toContain(`„${p.label}“ (${p.delayMs} ms)`);
  });

  it('nennt die Lautstärkegrenze aus config.ts', () => {
    const safety = EXPLAINER.sections.find((s) => s.id === 'safety')!;
    expect(safety.paragraphs.map((p) => p.text).join(' ')).toContain(`${LIMITS.maxGain * 100} %`);
  });

  it('listet Abschnittsquellen ohne Duplikate', () => {
    const settings = EXPLAINER.sections.find((s) => s.id === 'settings')!;
    const ids = sectionSources(settings);
    expect(ids).toEqual([...new Set(ids)]);
    expect(ids[0]).toBe('kalinowski1996');
  });
});
