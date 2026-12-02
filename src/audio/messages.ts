/** Nachrichten zwischen Haupt-Thread und AudioWorklet (über MessagePort). */

export const PROCESSOR_NAME = 'daf-processor';

export interface DafProcessorOptions {
  delayMs: number;
  maxDelayMs: number;
  fadeMs: number;
}

/** Haupt-Thread → Worklet */
export type ToWorklet = { type: 'set-delay'; delayMs: number } | { type: 'reset' };

/** Worklet → Haupt-Thread */
export type FromWorklet =
  | { type: 'level'; dbfs: number }
  | { type: 'error'; message: string };
