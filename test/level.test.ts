import { describe, expect, it } from 'vitest';
import { LEVEL, RELEASE_DB_PER_S, formatLevel, levelZone, smoothLevel } from '../src/ui/level.ts';

describe('levelZone', () => {
  it('teilt an den Grenzen −30 und −6 dB', () => {
    expect(levelZone(LEVEL.lowDb - 0.1)).toBe('quiet');
    expect(levelZone(LEVEL.lowDb)).toBe('good');
    expect(levelZone(LEVEL.highDb)).toBe('good');
    expect(levelZone(LEVEL.highDb + 0.1)).toBe('loud');
  });

  it('wertet Stille und ungültige Werte als zu leise', () => {
    expect(levelZone(-Infinity)).toBe('quiet');
    expect(levelZone(Number.NaN)).toBe('quiet');
  });
});

describe('formatLevel', () => {
  it('rundet und nutzt ein echtes Minuszeichen', () => {
    expect(formatLevel(-24.4)).toBe('−24 dB · gut');
    expect(formatLevel(-3)).toBe('−3 dB · zu laut');
    expect(formatLevel(-45)).toBe('−45 dB · zu leise');
    expect(formatLevel(0)).toBe('0 dB · zu laut');
  });

  it('zeigt „stumm“ unterhalb des Messbereichs', () => {
    expect(formatLevel(LEVEL.minDb)).toBe('stumm');
    expect(formatLevel(-Infinity)).toBe('stumm');
  });
});

describe('smoothLevel', () => {
  it('übernimmt lautere Werte sofort', () => {
    expect(smoothLevel(-40, -10, 0.05)).toBe(-10);
  });

  it('fällt bei leiseren Werten nur mit der Abfallrate', () => {
    expect(smoothLevel(-10, -50, 0.1)).toBeCloseTo(-10 - RELEASE_DB_PER_S * 0.1);
    expect(smoothLevel(-10, -12, 1)).toBe(-12); // nicht unter den neuen Wert
  });

  it('startet ohne Vorwert beim neuen Wert und bleibt im Messbereich', () => {
    expect(smoothLevel(-Infinity, -20, 0.05)).toBe(-20);
    expect(smoothLevel(-Infinity, -200, 0.05)).toBe(LEVEL.minDb);
  });
});
