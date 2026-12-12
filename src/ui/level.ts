/**
 * Bereiche der Pegelanzeige in dBFS. Unter `lowDb` ist es zu leise für eine
 * sinnvolle Rückmeldung, über `highDb` droht Übersteuerung.
 */
export const LEVEL = { minDb: -60, lowDb: -30, highDb: -6 } as const;

/** Abfall der Anzeige in dB pro Sekunde (Anstieg sofort), ähnlich einem VU-Meter. */
export const RELEASE_DB_PER_S = 30;

/**
 * Glättet die Anzeige: Lautere Werte übernimmt sie sofort, leisere fallen nur
 * mit RELEASE_DB_PER_S ab. So bleibt sie lesbar, ohne Spitzen zu verschlucken.
 */
export function smoothLevel(previousDb: number, nextDb: number, elapsedS: number): number {
  const floor = Math.max(nextDb, LEVEL.minDb);
  if (!Number.isFinite(previousDb) || floor >= previousDb) return floor;
  return Math.max(floor, previousDb - RELEASE_DB_PER_S * Math.max(0, elapsedS));
}

export type LevelZone = 'quiet' | 'good' | 'loud';

const ZONE_LABEL: Record<LevelZone, string> = {
  quiet: 'zu leise',
  good: 'gut',
  loud: 'zu laut',
};

export function levelZone(dbfs: number): LevelZone {
  if (!(dbfs >= LEVEL.lowDb)) return 'quiet'; // fängt auch NaN und -Infinity ab
  return dbfs > LEVEL.highDb ? 'loud' : 'good';
}

/** z. B. „−24 dB · gut“, mit echtem Minuszeichen. Unter dem Messbereich „stumm“. */
export function formatLevel(dbfs: number): string {
  if (!(dbfs > LEVEL.minDb)) return 'stumm';
  const db = Math.round(dbfs);
  const num = db < 0 ? `−${-db}` : String(db);
  return `${num} dB · ${ZONE_LABEL[levelZone(dbfs)]}`;
}
