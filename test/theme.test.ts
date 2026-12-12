import { describe, expect, it } from 'vitest';
import {
  THEME_KEY,
  colorSchemeContent,
  parseThemeChoice,
  readThemeChoice,
  storeThemeChoice,
  type ThemeStore,
} from '../src/ui/theme.ts';

function memoryStore(): ThemeStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const throwingStore: ThemeStore = {
  getItem: () => {
    throw new DOMException('blockiert', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('blockiert', 'SecurityError');
  },
  removeItem: () => {
    throw new DOMException('blockiert', 'SecurityError');
  },
};

describe('parseThemeChoice', () => {
  it('akzeptiert nur light und dark, sonst System', () => {
    expect(parseThemeChoice('light')).toBe('light');
    expect(parseThemeChoice('dark')).toBe('dark');
    for (const v of ['system', 'Dark', '', null, undefined, 1]) expect(parseThemeChoice(v)).toBe('system');
  });
});

describe('colorSchemeContent', () => {
  it('bildet System auf „light dark“ ab', () => {
    expect(colorSchemeContent('system')).toBe('light dark');
    expect(colorSchemeContent('dark')).toBe('dark');
    expect(colorSchemeContent('light')).toBe('light');
  });
});

describe('Speichern und Lesen', () => {
  it('speichert eine feste Wahl wörtlich', () => {
    const store = memoryStore();
    storeThemeChoice(store, 'dark');
    expect(store.data.get(THEME_KEY)).toBe('dark');
    expect(readThemeChoice(store)).toBe('dark');
  });

  it('entfernt den Eintrag bei System statt ihn zu speichern', () => {
    const store = memoryStore();
    storeThemeChoice(store, 'light');
    storeThemeChoice(store, 'system');
    expect(store.data.has(THEME_KEY)).toBe(false);
    expect(readThemeChoice(store)).toBe('system');
  });

  it('fällt bei blockiertem oder fehlendem Speicher auf System zurück', () => {
    expect(readThemeChoice(throwingStore)).toBe('system');
    expect(readThemeChoice(null)).toBe('system');
    expect(() => storeThemeChoice(throwingStore, 'dark')).not.toThrow();
  });
});
