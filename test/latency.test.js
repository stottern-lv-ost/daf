import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compensateDelay, detectImpulseLatencyMs } from '../src/core/latency.js';

test('zieht die Systemlatenz vom Ziel ab', () => {
  assert.deepEqual(compensateDelay(60, 20), { appDelayMs: 40, effectiveMs: 60, clamped: false });
});

test('meldet, wenn das Ziel unter der Systemlatenz liegt', () => {
  assert.deepEqual(compensateDelay(50, 70), { appDelayMs: 0, effectiveMs: 70, clamped: true });
});

test('unbekannte Latenz wird als 0 behandelt', () => {
  assert.equal(compensateDelay(60, NaN).appDelayMs, 60);
});

test('erkennt den Impuls in einer Loopback-Aufnahme', () => {
  const rec = new Float32Array(48_000);
  rec[960] = 0.8; // 20 ms bei 48 kHz
  assert.equal(detectImpulseLatencyMs(rec, 48_000), 20);
  assert.equal(detectImpulseLatencyMs(new Float32Array(10), 48_000), null);
});
