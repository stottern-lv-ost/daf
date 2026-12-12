/**
 * Latenzkompensation.
 *
 * Wahrgenommene Verzögerung = App-Delay + System-Round-Trip (Eingang + Ausgang).
 * Ohne Kompensation wird aus 60 ms schnell über 100 ms (siehe RECHERCHE.md, Abschnitt 8).
 */

export interface Compensation {
  /** Verzögerung, die die DelayLine einstellen soll */
  appDelayMs: number;
  /** Tatsächlich wahrgenommene Verzögerung (Schätzung) */
  effectiveMs: number;
  /** true, wenn das Ziel unter der Systemlatenz liegt und nicht erreichbar ist */
  clamped: boolean;
}

export function compensateDelay(targetMs: number, systemLatencyMs: number): Compensation {
  if (!Number.isFinite(targetMs) || targetMs < 0) throw new RangeError('targetMs ungültig');
  const sys = Number.isFinite(systemLatencyMs) && systemLatencyMs > 0 ? systemLatencyMs : 0;
  const appDelayMs = Math.max(0, targetMs - sys);
  return { appDelayMs, effectiveMs: appDelayMs + sys, clamped: targetMs < sys };
}

/**
 * Round-Trip aus einer Loopback-Messung schätzen: Position des ersten Samples,
 * das den Schwellwert überschreitet, relativ zum Start des Testimpulses.
 * Grundlage für eine spätere Kalibrierfunktion.
 *
 * @returns Millisekunden oder null, wenn kein Impuls erkannt wurde
 */
export function detectImpulseLatencyMs(
  recorded: Float32Array,
  sampleRate: number,
  threshold = 0.3,
): number | null {
  for (let i = 0; i < recorded.length; i++) {
    if (Math.abs(recorded[i]!) >= threshold) return (i * 1000) / sampleRate;
  }
  return null;
}

/** RMS-Pegel in dBFS (für die Pegelanzeige). */
export function rmsDbfs(samples: Float32Array): number {
  if (samples.length === 0) return -Infinity;
  let sum = 0;
  for (const s of samples) sum += s * s;
  return 20 * Math.log10(Math.sqrt(sum / samples.length) || 1e-10);
}

/**
 * Sammelt Samples über mehrere Audio-Blöcke und liefert den RMS-Pegel des
 * gesamten Intervalls. So entgehen der Anzeige auch kurze Laute zwischen zwei Meldungen.
 */
export class RmsAccumulator {
  #sum = 0;
  #count = 0;

  add(samples: Float32Array): void {
    for (const s of samples) this.#sum += s * s;
    this.#count += samples.length;
  }

  /** Pegel seit dem letzten Aufruf in dBFS; setzt den Zähler zurück. */
  take(): number {
    if (this.#count === 0) return -Infinity;
    const db = 20 * Math.log10(Math.sqrt(this.#sum / this.#count) || 1e-10);
    this.#sum = 0;
    this.#count = 0;
    return db;
  }
}
