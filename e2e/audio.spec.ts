import { expect, test } from '@playwright/test';

// Nur Chromium hat ein simuliertes Mikrofon (playwright.config.ts).
test.skip(({ browserName }) => browserName !== 'chromium', 'braucht ein simuliertes Mikrofon');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('daf:explainer-seen:v1', '1'));
  // Keine Sitzungsdateien schreiben
  await page.route('**/api/sessions', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status: 201, json: { id: 'test' } })
      : route.fulfill({ json: [] }),
  );
  await page.goto('/');
});

test('Start/Stopp wechselt Beschriftung, Icon und Zustand; der Pegel reagiert', async ({ page }) => {
  const toggle = page.locator('#toggle');
  await expect(toggle).toHaveAccessibleName('Start');
  await expect(page.locator('#level-out')).toHaveText('stumm');

  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Stopp');
  await expect(toggle).toHaveAttribute('data-running');
  await expect(toggle.locator('svg use[href="#i-square"]').locator('..')).toBeVisible();
  await expect(toggle.locator('svg use[href="#i-play"]').locator('..')).toBeHidden();
  await expect(page.locator('#level-out')).toHaveText(/dB · (zu leise|gut|zu laut)/);
  await expect(page.locator('#level')).toHaveAttribute('data-zone', /quiet|good|loud/);

  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Start');
  await expect(toggle).not.toHaveAttribute('data-running');
  await expect(page.locator('#level-out')).toHaveText('stumm');
});
