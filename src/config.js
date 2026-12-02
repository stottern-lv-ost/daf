/**
 * Zentrale Konfiguration und Presets.
 * Die Werte stammen aus RECHERCHE.md, Abschnitt 7.
 */

export const AUDIO = Object.freeze({
  sampleRate: 48_000,
  channelCount: 1,          // Mono reicht für Sprache
  bitDepth: 16,             // Int16 PCM, little-endian
  framesPerBuffer: 128,     // klein = geringe Latenz
});

export const LIMITS = Object.freeze({
  minDelayMs: 0,
  maxDelayMs: 500,          // deckt auch die Kinder-Werte (400–500 ms) der Forschung ab
  maxGain: 2.0,             // Gehörschutz: Ausgangsverstärkung begrenzt
  fadeMs: 10,               // Crossfade bei Delay-Änderung (gegen Klicks)
});

/** @typedef {{ id: string, label: string, delayMs: number, note: string }} Preset */

/** @type {readonly Preset[]} */
export const PRESETS = Object.freeze([
  { id: 'fluency', label: 'Flüssigkeit',     delayMs: 60,  note: '50–75 ms, kaum Tempoverlust (Kalinowski & Stuart 1996; Antipova et al. 2008)' },
  { id: 'rate',    label: 'Tempo-Kontrolle', delayMs: 150, note: 'verlangsamt das Sprechen (Brendel et al. 2004)' },
  { id: 'demo',    label: 'Lee-Effekt-Demo', delayMs: 200, note: 'maximale Störung bei Flüssigsprechenden (Stuart et al. 2002)' },
]);

export const SERVER = Object.freeze({
  host: '127.0.0.1',        // nur lokal erreichbar
  port: 5173,
});
