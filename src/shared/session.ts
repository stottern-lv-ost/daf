/** Sitzungsmodell, geteilt zwischen Browser und Node.js-API. */

export interface SessionRecord {
  startedAt: string; // ISO-8601
  durationS: number;
  /** eingestellte Zielverzögerung */
  targetDelayMs: number;
  /** geschätzte wahrgenommene Verzögerung inkl. Systemlatenz */
  effectiveDelayMs: number;
  presetId: string | null;
  compensated: boolean;
  note?: string;
}

const MAX_NOTE = 500;

/** Validiert unbekannte Eingaben (z. B. Request-Body) und gibt einen sauberen Datensatz zurück. */
export function parseSession(input: unknown): SessionRecord {
  if (typeof input !== 'object' || input === null) throw new TypeError('Objekt erwartet');
  const o = input as Record<string, unknown>;

  const startedAt = o.startedAt;
  if (typeof startedAt !== 'string' || Number.isNaN(Date.parse(startedAt))) {
    throw new TypeError('startedAt muss ein ISO-Datum sein');
  }
  const num = (key: string, max: number): number => {
    const v = o[key];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > max) {
      throw new TypeError(`${key} muss eine Zahl zwischen 0 und ${max} sein`);
    }
    return v;
  };
  const presetId = o.presetId;
  if (presetId !== null && typeof presetId !== 'string') throw new TypeError('presetId ungültig');
  if (typeof o.compensated !== 'boolean') throw new TypeError('compensated muss boolean sein');
  if (o.note !== undefined && (typeof o.note !== 'string' || o.note.length > MAX_NOTE)) {
    throw new TypeError(`note darf höchstens ${MAX_NOTE} Zeichen haben`);
  }

  const record: SessionRecord = {
    startedAt: new Date(startedAt).toISOString(),
    durationS: num('durationS', 24 * 3600),
    targetDelayMs: num('targetDelayMs', 1000),
    effectiveDelayMs: num('effectiveDelayMs', 2000),
    presetId,
    compensated: o.compensated,
  };
  if (typeof o.note === 'string') record.note = o.note;
  return record;
}
