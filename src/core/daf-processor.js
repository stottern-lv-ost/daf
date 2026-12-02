import { Transform } from 'node:stream';
import { DelayLine } from './delay-line.js';
import { int16ToFloat32, float32ToInt16, rmsDbfs } from './pcm.js';

/**
 * Transform-Stream: Int16-LE-Mono-PCM rein, verzögertes PCM raus.
 * Gibt Pegel-Events ('level', dBFS) für die Anzeige aus.
 */
export class DafProcessor extends Transform {
  #line;
  #gain;
  #maxGain;
  #carry = null; // übrig gebliebenes Byte bei ungerader Chunk-Länge

  /**
   * @param {object} opts
   * @param {number} opts.sampleRate
   * @param {number} opts.delayMs
   * @param {number} opts.maxDelayMs
   * @param {number} [opts.gain=1]
   * @param {number} [opts.maxGain=2]
   * @param {number} [opts.fadeMs=10]
   */
  constructor({ sampleRate, delayMs, maxDelayMs, gain = 1, maxGain = 2, fadeMs = 10 }) {
    super();
    this.#line = new DelayLine({ sampleRate, delayMs, maxDelayMs, fadeMs });
    this.#maxGain = maxGain;
    this.setGain(gain);
  }

  get delayMs() { return this.#line.delayMs; }
  get gain() { return this.#gain; }

  setDelayMs(ms) { this.#line.setDelayMs(ms); }

  setGain(g) {
    if (!Number.isFinite(g) || g < 0) throw new RangeError('gain ungültig');
    this.#gain = Math.min(g, this.#maxGain);
  }

  _transform(chunk, _enc, cb) {
    if (this.#carry) {
      chunk = Buffer.concat([this.#carry, chunk]);
      this.#carry = null;
    }
    if (chunk.length % 2) {
      this.#carry = chunk.subarray(chunk.length - 1);
      chunk = chunk.subarray(0, chunk.length - 1);
    }
    const samples = int16ToFloat32(chunk);
    this.emit('level', rmsDbfs(samples));
    this.#line.process(samples, samples);
    if (this.#gain !== 1) for (let i = 0; i < samples.length; i++) samples[i] *= this.#gain;
    cb(null, float32ToInt16(samples)); // float32ToInt16 begrenzt hart auf [-1, 1]
  }
}
