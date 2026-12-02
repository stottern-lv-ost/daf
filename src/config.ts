/**
 * Zentrale Konfiguration und Presets.
 * Die Werte stammen aus RECHERCHE.md, Abschnitt 7.
 */

export const LIMITS = {
  minDelayMs: 0,
  maxDelayMs: 500, // deckt auch die Kinder-Werte (400–500 ms) der Forschung ab
  maxGain: 2, // Gehörschutz: Ausgangsverstärkung begrenzt
  fadeMs: 10, // Crossfade bei Delay-Änderung (gegen Klicks)
} as const;

export interface Preset {
  readonly id: 'fluency' | 'rate' | 'demo';
  readonly label: string;
  readonly delayMs: number;
  readonly note: string;
}

export const PRESETS: readonly Preset[] = [
  {
    id: 'fluency',
    label: 'Flüssigkeit',
    delayMs: 60,
    note: '50–75 ms, kaum Tempoverlust (Kalinowski & Stuart 1996; Antipova et al. 2008)',
  },
  {
    id: 'rate',
    label: 'Tempo-Kontrolle',
    delayMs: 150,
    note: 'Verlangsamt das Sprechen (Brendel et al. 2004)',
  },
  {
    id: 'demo',
    label: 'Lee-Effekt-Demo',
    delayMs: 200,
    note: 'Maximale Störung bei Flüssigsprechenden (Stuart et al. 2002)',
  },
];
