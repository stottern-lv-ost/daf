import { describe, expect, it } from 'vitest';
import { DelayLine } from '../src/core/delay-line.ts';

const SR = 1000; // 1 Sample = 1 ms, macht die Tests lesbar

const impulse = (n: number) => {
  const a = new Float32Array(n);
  a[0] = 1;
  return a;
};

describe('DelayLine', () => {
  it('verzögert einen Impuls um exakt delayMs', () => {
    const line = new DelayLine({ sampleRate: SR, delayMs: 50, maxDelayMs: 100 });
    expect(line.process(impulse(100)).indexOf(1)).toBe(50);
  });

  it('leitet bei delayMs = 0 unverändert durch', () => {
    const line = new DelayLine({ sampleRate: SR, delayMs: 0 });
    expect(line.process(Float32Array.of(0.25, 0.5))).toEqual(Float32Array.of(0.25, 0.5));
  });

  it('erreicht die maximale Verzögerung', () => {
    const line = new DelayLine({ sampleRate: SR, delayMs: 100, maxDelayMs: 100 });
    expect(line.process(impulse(200)).indexOf(1)).toBe(100);
  });

  it('hält die Verzögerung über mehrere Blöcke', () => {
    const line = new DelayLine({ sampleRate: SR, delayMs: 30, maxDelayMs: 100 });
    line.process(impulse(20));
    expect(line.process(new Float32Array(20)).indexOf(1)).toBe(10);
  });

  it('lehnt ungültige Werte ab', () => {
    const line = new DelayLine({ sampleRate: SR, maxDelayMs: 100 });
    expect(() => line.setDelayMs(101)).toThrow(RangeError);
    expect(() => line.setDelayMs(-1)).toThrow(RangeError);
    expect(() => line.setDelayMs(Number.NaN)).toThrow(RangeError);
  });

  it('blendet bei einem Delay-Wechsel ohne Sprung über', () => {
    const line = new DelayLine({ sampleRate: SR, delayMs: 10, maxDelayMs: 100, fadeMs: 10 });
    line.process(new Float32Array(50).fill(1));
    line.setDelayMs(20);
    for (const s of line.process(new Float32Array(10).fill(1))) expect(s).toBeCloseTo(1, 6);
    expect(line.delayMs).toBe(20);
  });

  it('verarbeitet in-place', () => {
    const line = new DelayLine({ sampleRate: SR, delayMs: 2, maxDelayMs: 10 });
    const buf = Float32Array.of(1, 2, 3, 4);
    line.process(buf, buf);
    expect(buf).toEqual(Float32Array.of(0, 0, 1, 2));
  });
});
