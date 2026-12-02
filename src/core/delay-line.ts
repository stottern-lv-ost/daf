export interface DelayLineOptions {
  sampleRate: number;
  maxDelayMs?: number;
  delayMs?: number;
  fadeMs?: number;
}

interface Fade {
  from: number;
  to: number;
  pos: number;
}

/**
 * Ringpuffer-Verzögerungsleitung für Mono-Float-Samples.
 *
 * output[n] = input[n - delaySamples]
 *
 * Bei einer Änderung der Verzögerung wird kurz zwischen alter und neuer
 * Leseposition überblendet, damit keine hörbaren Klicks entstehen.
 * Ohne DOM- oder Node-Abhängigkeiten, läuft also im AudioWorklet und in Tests.
 */
export class DelayLine {
  readonly sampleRate: number;
  readonly maxDelayMs: number;
  readonly #buf: Float32Array;
  readonly #size: number;
  readonly #fadeLen: number;
  #write = 0;
  #delay: number;
  #fade: Fade | null = null;

  constructor({ sampleRate, maxDelayMs = 1000, delayMs = 0, fadeMs = 10 }: DelayLineOptions) {
    if (!(sampleRate > 0)) throw new RangeError('sampleRate muss > 0 sein');
    this.sampleRate = sampleRate;
    this.maxDelayMs = maxDelayMs;
    this.#size = Math.ceil((sampleRate * maxDelayMs) / 1000) + 1;
    this.#buf = new Float32Array(this.#size);
    this.#delay = this.#toSamples(delayMs);
    this.#fadeLen = Math.max(1, Math.round((sampleRate * fadeMs) / 1000));
  }

  #toSamples(ms: number): number {
    if (!Number.isFinite(ms) || ms < 0 || ms > this.maxDelayMs) {
      throw new RangeError(`delayMs muss zwischen 0 und ${this.maxDelayMs} liegen (erhalten: ${ms})`);
    }
    return Math.round((ms * this.sampleRate) / 1000);
  }

  get delayMs(): number {
    return (this.#delay * 1000) / this.sampleRate;
  }

  get delaySamples(): number {
    return this.#delay;
  }

  setDelayMs(ms: number): void {
    const next = this.#toSamples(ms);
    if (next === this.#delay) return;
    this.#fade = { from: this.#delay, to: next, pos: 0 };
    this.#delay = next;
  }

  /** Puffer leeren, z. B. beim Neustart einer Sitzung. */
  reset(): void {
    this.#buf.fill(0);
    this.#write = 0;
    this.#fade = null;
  }

  #read(d: number): number {
    return this.#buf[(this.#write - d + this.#size) % this.#size]!;
  }

  /** `output` darf identisch mit `input` sein (in-place). */
  process(input: Float32Array, output: Float32Array = new Float32Array(input.length)): Float32Array {
    for (let i = 0; i < input.length; i++) {
      this.#buf[this.#write] = input[i]!;
      let y: number;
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
