/**
 * Konvertierung zwischen Int16-LE-PCM (Buffer) und Float32 [-1, 1].
 */

/** @param {Buffer} buf  Länge muss gerade sein */
export function int16ToFloat32(buf) {
  const n = buf.length >> 1;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(i * 2) / 32768;
  return out;
}

/** @param {Float32Array} samples */
export function float32ToInt16(samples) {
  const out = Buffer.allocUnsafe(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    out.writeInt16LE(Math.round(s < 0 ? s * 32768 : s * 32767), i * 2);
  }
  return out;
}

/** RMS-Pegel in dBFS (für Pegelanzeige). */
export function rmsDbfs(samples) {
  if (samples.length === 0) return -Infinity;
  let sum = 0;
  for (const s of samples) sum += s * s;
  return 20 * Math.log10(Math.sqrt(sum / samples.length) || 1e-10);
}
