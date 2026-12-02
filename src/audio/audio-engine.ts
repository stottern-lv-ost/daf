import workletUrl from './daf-worklet.ts?worker&url';
import { LIMITS } from '../config.ts';
import { PROCESSOR_NAME, type DafProcessorOptions, type FromWorklet, type ToWorklet } from './messages.ts';

export interface EngineEvents {
  onLevel?: (dbfs: number) => void;
  onError?: (message: string) => void;
}

export interface LatencyInfo {
  /** AudioContext.baseLatency in ms */
  baseMs: number;
  /** AudioContext.outputLatency in ms (0, falls nicht unterstützt) */
  outputMs: number;
  /** Eingangslatenz laut MediaTrackSettings (nur einige Browser) */
  inputMs: number;
  /** Summe = geschätzter Round-Trip */
  totalMs: number;
}

/**
 * Kapselt Web Audio: Mikrofon → AudioWorklet (DelayLine) → Gain → Kopfhörer.
 */
export class AudioEngine {
  #ctx: AudioContext | null = null;
  #stream: MediaStream | null = null;
  #node: AudioWorkletNode | null = null;
  #gain: GainNode | null = null;
  readonly #events: EngineEvents;

  constructor(events: EngineEvents = {}) {
    this.#events = events;
  }

  get running(): boolean {
    return this.#ctx?.state === 'running';
  }

  async start(delayMs: number, gain: number): Promise<void> {
    if (this.#ctx) return;

    // Signalverarbeitung des Browsers aus: spart Latenz und verfälscht die Stimme nicht.
    this.#stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    });

    const ctx = new AudioContext({ latencyHint: 'interactive' });
    this.#ctx = ctx;
    await ctx.audioWorklet.addModule(workletUrl);

    const processorOptions: DafProcessorOptions = {
      delayMs,
      maxDelayMs: LIMITS.maxDelayMs,
      fadeMs: LIMITS.fadeMs,
    };
    const node = new AudioWorkletNode(ctx, PROCESSOR_NAME, {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      outputChannelCount: [1], // Mono, wird für Stereo-Kopfhörer auf beide Ohren verteilt
      processorOptions,
    });
    node.port.onmessage = (e: MessageEvent<FromWorklet>) => {
      if (e.data.type === 'level') this.#events.onLevel?.(e.data.dbfs);
      else this.#events.onError?.(e.data.message);
    };

    this.#gain = new GainNode(ctx, { gain: clampGain(gain) });
    ctx.createMediaStreamSource(this.#stream).connect(node).connect(this.#gain).connect(ctx.destination);
    this.#node = node;

    if (ctx.state !== 'running') await ctx.resume();
  }

  setDelayMs(delayMs: number): void {
    this.#send({ type: 'set-delay', delayMs });
  }

  setGain(gain: number): void {
    if (this.#gain && this.#ctx) {
      this.#gain.gain.setTargetAtTime(clampGain(gain), this.#ctx.currentTime, 0.01);
    }
  }

  latency(): LatencyInfo | null {
    const ctx = this.#ctx;
    if (!ctx) return null;
    const baseMs = ctx.baseLatency * 1000;
    const outputMs = ('outputLatency' in ctx ? ctx.outputLatency : 0) * 1000;
    const settings = this.#stream?.getAudioTracks()[0]?.getSettings() as MediaTrackSettings & { latency?: number };
    const inputMs = (settings?.latency ?? 0) * 1000;
    return { baseMs, outputMs, inputMs, totalMs: baseMs + outputMs + inputMs };
  }

  async stop(): Promise<void> {
    this.#node?.port.close();
    this.#stream?.getTracks().forEach((t) => t.stop());
    await this.#ctx?.close();
    this.#ctx = null;
    this.#stream = null;
    this.#node = null;
    this.#gain = null;
  }

  #send(msg: ToWorklet): void {
    this.#node?.port.postMessage(msg);
  }
}

function clampGain(g: number): number {
  return Math.min(Math.max(0, g), LIMITS.maxGain);
}
