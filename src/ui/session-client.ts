import type { SessionRecord } from '../shared/session.ts';

export interface StoredSession extends SessionRecord {
  id: string;
}

const ENDPOINT = '/api/sessions';

export async function saveSession(record: SessionRecord): Promise<StoredSession> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(record),
  });
  if (!res.ok) throw new Error(`Speichern fehlgeschlagen (${res.status})`);
  return (await res.json()) as StoredSession;
}

export async function listSessions(): Promise<StoredSession[]> {
  const res = await fetch(ENDPOINT);
  if (!res.ok) throw new Error(`Laden fehlgeschlagen (${res.status})`);
  return (await res.json()) as StoredSession[];
}
