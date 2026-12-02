import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DelayLine } from '../src/core/delay-line.js';

const SR = 1000; // 1 Sample = 1 ms, macht die Tests lesbar

const impulse = (n) => { const a = new Float32Array(n); a[0] = 1; return a; };

test('verzögert einen Impuls um exakt delayMs', () => {
  const line = new DelayLine({ sampleRate: SR, delayMs: 50, maxDelayMs: 100 });
  const out = line.process(impulse(100));
  assert.equal(out.indexOf(1), 50);
});

test('delayMs = 0 ist Durchleitung', () => {
  const line = new DelayLine({ sampleRate: SR, delayMs: 0 });
  assert.deepEqual(line.process(Float32Array.of(0.1, 0.2)), Float32Array.of(0.1, 0.2));
});

test('maximale Verzögerung ist erreichbar', () => {
  const line = new DelayLine({ sampleRate: SR, delayMs: 100, maxDelayMs: 100 });
  assert.equal(line.process(impulse(200)).indexOf(1), 100);
});

test('Verzögerung bleibt über mehrere Chunks erhalten', () => {
  const line = new DelayLine({ sampleRate: SR, delayMs: 30, maxDelayMs: 100 });
  line.process(impulse(20));
  assert.equal(line.process(new Float32Array(20)).indexOf(1), 10);
});

test('ungültige Werte werden abgelehnt', () => {
  const line = new DelayLine({ sampleRate: SR, maxDelayMs: 100 });
  assert.throws(() => line.setDelayMs(101), RangeError);
  assert.throws(() => line.setDelayMs(-1), RangeError);
  assert.throws(() => line.setDelayMs(NaN), RangeError);
});

test('Delay-Wechsel blendet ohne Sprung über', () => {
  const line = new DelayLine({ sampleRate: SR, delayMs: 10, maxDelayMs: 100, fadeMs: 10 });
  line.process(new Float32Array(50).fill(1)); // Puffer mit konstantem Signal füllen
  line.setDelayMs(20);
  const out = line.process(new Float32Array(10).fill(1));
  for (const s of out) assert.ok(Math.abs(s - 1) < 1e-6);
  assert.equal(line.delayMs, 20);
});

test('in-place-Verarbeitung funktioniert', () => {
  const line = new DelayLine({ sampleRate: SR, delayMs: 2, maxDelayMs: 10 });
  const buf = Float32Array.of(1, 2, 3, 4);
  line.process(buf, buf);
  assert.deepEqual(buf, Float32Array.of(0, 0, 1, 2));
});
