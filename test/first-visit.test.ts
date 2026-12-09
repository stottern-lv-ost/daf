import { describe, expect, it } from 'vitest';
import { SEEN_KEY, markSeen, shouldAutoOpen, type KeyValueStore } from '../src/ui/first-visit.ts';

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

const throwingStore: KeyValueStore = {
  getItem: () => {
    throw new DOMException('blockiert', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('voll', 'QuotaExceededError');
  },
};

describe('Erstbesuch', () => {
  it('öffnet beim ersten Besuch automatisch', () => {
    expect(shouldAutoOpen(memoryStore())).toBe(true);
  });

  it('öffnet nach dem Schließen nicht mehr automatisch', () => {
    const store = memoryStore();
    markSeen(store);
    expect(store.data.get(SEEN_KEY)).toBe('1');
    expect(shouldAutoOpen(store)).toBe(false);
  });

  it('zeigt den Dialog, wenn kein Speicher verfügbar ist', () => {
    expect(shouldAutoOpen(null)).toBe(true);
    expect(shouldAutoOpen(throwingStore)).toBe(true);
    expect(() => markSeen(throwingStore)).not.toThrow();
  });
});
