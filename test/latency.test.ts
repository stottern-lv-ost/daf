import { describe, expect, it } from 'vitest';
import { RmsAccumulator, compensateDelay, detectImpulseLatencyMs, rmsDbfs } from '../src/core/latency.ts';

describe('compensateDelay', () => {
  it('zieht die Systemlatenz vom Ziel ab', () => {
    expect(compensateDelay(60, 20)).toEqual({ appDelayMs: 40, effectiveMs: 60, clamped: false });
  });

  it('meldet, wenn das Ziel unter der Systemlatenz liegt', () => {
    expect(compensateDelay(50, 70)).toEqual({ appDelayMs: 0, effectiveMs: 70, clamped: true });
  });

  it('behandelt unbekannte Latenz als 0', () => {
    expect(compensateDelay(60, Number.NaN).appDelayMs).toBe(60);
  });
});

describe('detectImpulseLatencyMs', () => {
  it('erkennt den Impuls in einer Loopback-Aufnahme', () => {
    const rec = new Float32Array(48_000);
    rec[960] = 0.8; // 20 ms bei 48 kHz
    expect(detectImpulseLatencyMs(rec, 48_000)).toBe(20);
    expect(detectImpulseLatencyMs(new Float32Array(10), 48_000)).toBeNull();
  });
});

describe('rmsDbfs', () => {
  it('liefert 0 dBFS für Vollaussteuerung und -Infinity für leere Blöcke', () => {
    expect(rmsDbfs(new Float32Array(8).fill(1))).toBeCloseTo(0, 6);
    expect(rmsDbfs(new Float32Array(0))).toBe(-Infinity);
  });
});

describe('RmsAccumulator', () => {
  it('misst über alle Blöcke des Intervalls, nicht nur den letzten', () => {
    const acc = new RmsAccumulator();
    acc.add(new Float32Array(128).fill(1)); // kurzer Laut
    acc.add(new Float32Array(128)); // danach Stille
    expect(acc.take()).toBeCloseTo(rmsDbfs(Float32Array.from([...new Array(128).fill(1), ...new Array(128).fill(0)])), 6);
  });

  it('setzt nach take() zurück und meldet ohne Samples -Infinity', () => {
    const acc = new RmsAccumulator();
    acc.add(new Float32Array(8).fill(0.5));
    acc.take();
    expect(acc.take()).toBe(-Infinity);
  });
});
