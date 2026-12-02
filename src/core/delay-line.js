/**
 * Ringpuffer-Verzögerungsleitung für Mono-Float-Samples.
 *
 * output[n] = input[n - delaySamples]
 *
 * Bei einer Änderung der Verzögerung wird kurz zwischen alter und neuer
 * Leseposition überblendet, damit keine hörbaren Klicks entstehen.
 */
export class DelayLine {
  #buf;
  #size;
  #write = 0;
  #delay;
  #fade = null; // { from, to, pos }
  #fadeLen;

  /**
   * @param {object} opts
   * @param {number} opts.sampleRate
   * @param {number} [opts.maxDelayMs=1000]
   * @param {number} [opts.delayMs=0]
   * @param {number} [opts.fadeMs=10]
   */
  constructor({ sampleRate, maxDelayMs = 1000, delayMs = 0, fadeMs = 10 }) {
    if (!(sampleRate > 0)) throw new RangeError('sampleRate muss > 0 sein');
    this.sampleRate = sampleRate;
    this.maxDelayMs = maxDelayMs;
    this.#size = Math.ceil((sampleRate * maxDelayMs) / 1000) + 1;
    this.#buf = new Float32Array(this.#size);
    this.#delay = this.#toSamples(delayMs);
    this.#fadeLen = Math.max(1, Math.round((sampleRate * fadeMs) / 1000));
  }

  #toSamples(ms) {
    if (!Number.isFinite(ms) || ms < 0 || ms > this.maxDelayMs) {
      throw new RangeError(`delayMs muss zwischen 0 und ${this.maxDelayMs} liegen (erhalten: ${ms})`);
    }
    return Math.round((ms * this.sampleRate) / 1000);
  }

  get delayMs() {
    return (this.#delay * 1000) / this.sampleRate;
  }

  get delaySamples() {
    return this.#delay;
  }

  /** @param {number} ms */
  setDelayMs(ms) {
    const next = this.#toSamples(ms);
    if (next === this.#delay) return;
    this.#fade = { from: this.#delay, to: next, pos: 0 };
    this.#delay = next;
  }

  /** Puffer leeren, z. B. beim Neustart einer Sitzung. */
  reset() {
    this.#buf.fill(0);
    this.#write = 0;
    this.#fade = null;
  }

  #read(d) {
    return this.#buf[(this.#write - d + this.#size) % this.#size];
  }

  /**
   * @param {Float32Array} input
   * @param {Float32Array} [output] darf identisch mit input sein (in-place)
   * @returns {Float32Array}
   */
  process(input, output = new Float32Array(input.length)) {
    for (let i = 0; i < input.length; i++) {
      this.#buf[this.#write] = input[i];
      let y;
      if (this.#fade) {
        const t = this.#fade.pos / this.#fadeLen;
        y = this.#read(this.#fade.from) * (1 - t) + this.#read(this.#fade.to) * t;
        if (++this.#fade.pos >= this.#fadeLen) this.#fade = null;
      } else {
        y = this.#read(this.#delay);
      }
      output[i] = y;
      this.#write = (this.#write + 1) % this.#size;
    }
    return output;
  }
}
