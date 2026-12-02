import { createServer, type Server } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMiddleware } from '../server/api-plugin.ts';
import { SessionStore } from '../server/session-store.ts';
import { parseSession } from '../src/shared/session.ts';

const valid = {
  startedAt: '2026-12-02T10:00:00.000Z',
  durationS: 120,
  targetDelayMs: 60,
  effectiveDelayMs: 62,
  presetId: 'fluency',
  compensated: true,
};

describe('parseSession', () => {
  it('akzeptiert einen gültigen Datensatz', () => {
    expect(parseSession(valid)).toEqual(valid);
  });

  it.each([
    [{ ...valid, startedAt: 'gestern' }],
    [{ ...valid, durationS: -1 }],
    [{ ...valid, targetDelayMs: '60' }],
    [{ ...valid, compensated: 'ja' }],
    [{ ...valid, note: 'x'.repeat(501) }],
    [null],
  ])('lehnt ungültige Eingaben ab (%#)', (input) => {
    expect(() => parseSession(input)).toThrow(TypeError);
  });
});

describe('/api/sessions', () => {
  let dir: string;
  let server: Server;
  let url: string;

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'daf-sessions-'));
    const mw = createMiddleware(new SessionStore(dir));
    server = createServer((req, res) =>
      mw(req, res, (err?: unknown) => {
        res.statusCode = 500;
        res.end(String(err));
      }),
    );
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('keine Adresse');
    url = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise((r) => server.close(r));
    await rm(dir, { recursive: true, force: true });
  });

  it('speichert und listet Sitzungen', async () => {
    const post = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(valid),
    });
    expect(post.status).toBe(201);
    const saved = (await post.json()) as { id: string };
    expect(saved.id).toMatch(/^[0-9a-f-]{36}$/);

    const list = (await (await fetch(url)).json()) as unknown[];
    expect(list).toEqual([{ id: saved.id, ...valid }]);
  });

  it('antwortet mit 422 bei ungültigen Daten und 415 ohne JSON', async () => {
    const bad = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...valid, durationS: 'lang' }),
    });
    expect(bad.status).toBe(422);
    const noJson = await fetch(url, { method: 'POST', body: 'x' });
    expect(noJson.status).toBe(415);
  });

  it('antwortet mit 405 auf andere Methoden', async () => {
    expect((await fetch(url, { method: 'DELETE' })).status).toBe(405);
  });
});
