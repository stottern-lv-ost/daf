/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { dafApi } from './server/api-plugin.ts';

export default defineConfig({
  plugins: [tailwindcss(), dafApi({ dataDir: fileURLToPath(new URL('./data/sessions', import.meta.url)) })],
  server: {
    host: '127.0.0.1', // nur lokal; getUserMedia braucht einen sicheren Kontext (localhost zählt)
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    target: 'es2022',
  },
  test: {
    include: ['test/**/*.test.ts'], // e2e/ läuft über Playwright
  },
});
