import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DafProcessor } from '../src/core/daf-processor.js';
import { float32ToInt16, int16ToFloat32 } from '../src/core/pcm.js';

const run = (proc, chunks) => new Promise((resolve, reject) => {
  const out = [];
  proc.on('data', (c) => out.push(c)).on('end', () => resolve(Buffer.concat(out))).on('error', reject);
  for (const c of chunks) proc.write(c);
  proc.end();
});

test('verzögert PCM und verträgt ungerade Chunk-Grenzen', async () => {
  const proc = new DafProcessor({ sampleRate: 1000, delayMs: 3, maxDelayMs: 10 });
  const pcm = float32ToInt16(Float32Array.of(0.5, 0, 0, 0, 0, 0));
  const out = int16ToFloat32(await run(proc, [pcm.subarray(0, 3), pcm.subarray(3)]));
  assert.equal(out.length, 6);
  assert.ok(Math.abs(out[3] - 0.5) < 1e-3);
});

test('begrenzt die Verstärkung auf maxGain', () => {
  const proc = new DafProcessor({ sampleRate: 1000, delayMs: 0, maxDelayMs: 10, gain: 10, maxGain: 2 });
  assert.equal(proc.gain, 2);
});
