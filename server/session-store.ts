import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { parseSession, type SessionRecord } from '../src/shared/session.ts';

export interface StoredSession extends SessionRecord {
  id: string;
}

/** Speichert Sitzungen als einzelne JSON-Dateien (eine pro Sitzung). */
export class SessionStore {
  constructor(private readonly dir: string) {}

  async save(input: unknown): Promise<StoredSession> {
    const record = parseSession(input);
    const stored: StoredSession = { id: randomUUID(), ...record };
    await mkdir(this.dir, { recursive: true });
    await writeFile(join(this.dir, `${stored.id}.json`), JSON.stringify(stored, null, 2), 'utf8');
    return stored;
  }

  /** Neueste zuerst. Beschädigte Dateien werden übersprungen. */
  async list(limit = 50): Promise<StoredSession[]> {
    let files: string[];
    try {
      files = (await readdir(this.dir)).filter((f) => f.endsWith('.json'));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw err;
    }
    const sessions = await Promise.all(
      files.map(async (f) => {
        try {
          return JSON.parse(await readFile(join(this.dir, f), 'utf8')) as StoredSession;
        } catch {
          return null;
        }
      }),
    );
    return sessions
      .filter((s): s is StoredSession => s !== null)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, limit);
  }
}
