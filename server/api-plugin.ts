import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';
import { SessionStore } from './session-store.ts';

const MAX_BODY_BYTES = 16 * 1024;

/**
 * Vite-Plugin, das eine kleine Node.js-API in den Dev- und Preview-Server hängt:
 *
 *   GET  /api/sessions  → Liste der gespeicherten Sitzungen
 *   POST /api/sessions  → Sitzung speichern
 *
 * Die Daten liegen lokal als JSON-Dateien in `dataDir`.
 */
export function dafApi({ dataDir }: { dataDir: string }): Plugin {
  const store = new SessionStore(dataDir);
  const middleware = createMiddleware(store);
  return {
    name: 'daf-api',
    configureServer(server) {
      server.middlewares.use('/api/sessions', middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/sessions', middleware);
    },
  };
}

export function createMiddleware(store: SessionStore): Connect.NextHandleFunction {
  return (req, res, next) => {
    handle(store, req, res).catch(next);
  };
}

async function handle(store: SessionStore, req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    return json(res, 200, await store.list());
  }
  if (req.method === 'POST') {
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return json(res, 415, { error: 'Content-Type application/json erwartet' });
    }
    let body: unknown;
    try {
      body = JSON.parse(await readBody(req));
    } catch (err) {
      return json(res, 400, { error: err instanceof Error ? err.message : 'Ungültiger Body' });
    }
    try {
      return json(res, 201, await store.save(body));
    } catch (err) {
      if (err instanceof TypeError) return json(res, 422, { error: err.message });
      throw err;
    }
  }
  res.setHeader('Allow', 'GET, POST');
  json(res, 405, { error: 'Methode nicht erlaubt' });
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Body zu groß'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function json(res: ServerResponse, status: number, data: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}
