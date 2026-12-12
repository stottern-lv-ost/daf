/// <reference path="./worklet-env.d.ts" />
/**
 * AudioWorkletProcessor: Mikrofon → DelayLine → Ausgang.
 * Läuft im Audio-Thread, Blöcke à 128 Frames.
 * Wird über `?worker&url` von Vite inklusive Imports gebündelt.
 */
import { DelayLine } from '../core/delay-line.ts';
import { RmsAccumulator } from '../core/latency.ts';
import { PROCESSOR_NAME, type DafProcessorOptions, type FromWorklet, type ToWorklet } from './messages.ts';

const LEVEL_INTERVAL_S = 0.05; // Pegel ca. 20× pro Sekunde melden

class DafProcessor extends AudioWorkletProcessor {
  readonly #line: DelayLine;
  readonly #level = new RmsAccumulator();
  #lastLevelAt = 0;

  constructor(options: AudioWorkletNodeOptions) {
    super(options);
    const { delayMs, maxDelayMs, fadeMs } = options.processorOptions as DafProcessorOptions;
    this.#line = new DelayLine({ sampleRate, delayMs, maxDelayMs, fadeMs });
    this.port.onmessage = (e: MessageEvent<ToWorklet>) => this.#onMessage(e.data);
  }

  #onMessage(msg: ToWorklet): void {
    try {
      if (msg.type === 'set-delay') this.#line.setDelayMs(msg.delayMs);
      else if (msg.type === 'reset') this.#line.reset();
    } catch (err) {
      this.#post({ type: 'error', message: err instanceof Error ? err.message : String(err) });
    }
  }

  #post(msg: FromWorklet): void {
    this.port.postMessage(msg);
  }

  process(inputs: Float32Array[][], outputs: Float32Array[][]): boolean {
    const input = inputs[0]?.[0];
    const output = outputs[0]?.[0];
    if (!output) return true;
    // Ohne Eingang (z. B. Mikro kurz weg) Stille einspeisen, damit die Leitung weiterläuft.
    this.#line.process(input ?? new Float32Array(output.length), output);

    if (input) this.#level.add(input);
    if (currentTime - this.#lastLevelAt >= LEVEL_INTERVAL_S) {
      this.#lastLevelAt = currentTime;
      this.#post({ type: 'level', dbfs: this.#level.take() });
    }
    return true; // Prozessor aktiv halten
  }
}

registerProcessor(PROCESSOR_NAME, DafProcessor);
