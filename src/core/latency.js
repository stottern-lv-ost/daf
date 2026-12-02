/**
 * Latenzkompensation.
 *
 * Wahrgenommene Verzögerung = App-Delay + System-Round-Trip (Eingang + Ausgang).
 * Ohne Kompensation wird aus 60 ms leicht über 100 ms (siehe RECHERCHE.md, Abschnitt 8).
 */

/**
 * @param {number} targetMs          gewünschte wahrgenommene Verzögerung
 * @param {number} systemLatencyMs   gemessener oder gemeldeter Round-Trip
 * @returns {{ appDelayMs: number, effectiveMs: number, clamped: boolean }}
 */
export function compensateDelay(targetMs, systemLatencyMs) {
  if (!Number.isFinite(targetMs) || targetMs < 0) throw new RangeError('targetMs ungültig');
  const sys = Number.isFinite(systemLatencyMs) && systemLatencyMs > 0 ? systemLatencyMs : 0;
  const appDelayMs = Math.max(0, targetMs - sys);
  return {
    appDelayMs,
    effectiveMs: appDelayMs + sys,
    clamped: targetMs < sys, // Ziel ist mit dieser Hardware nicht erreichbar
  };
}

/**
 * Round-Trip aus einer Loopback-Messung schätzen: Index des ersten Samples,
 * das den Schwellwert überschreitet, relativ zum Start des Testimpulses.
 *
 * @param {Float32Array} recorded
 * @param {number} sampleRate
 * @param {number} [threshold=0.3]
 * @returns {number|null}  Millisekunden oder null, wenn kein Impuls erkannt wurde
 */
export function detectImpulseLatencyMs(recorded, sampleRate, threshold = 0.3) {
  for (let i = 0; i < recorded.length; i++) {
    if (Math.abs(recorded[i]) >= threshold) return (i * 1000) / sampleRate;
  }
  return null;
}
