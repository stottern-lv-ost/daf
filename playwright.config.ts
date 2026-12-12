import { defineConfig, devices } from '@playwright/test';

const PORT = 5180;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    // Chromium unterstützt closedby nativ, WebKit (≈ Safari) nutzt den Fallback.
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Simuliertes Mikrofon (Sinuston) für die Audio-Tests, ohne Berechtigungsdialog
        permissions: ['microphone'],
        launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
      },
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    // --bypass-lock: Vite erlaubt sonst nur einen Dev-Prozess pro Projekt, und die
    // Tests sollen auch laufen, während „npm run dev“ offen ist (eigener Port).
    command: `npx vite --port ${PORT} --strictPort --bypass-lock`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !isCI,
  },
});
