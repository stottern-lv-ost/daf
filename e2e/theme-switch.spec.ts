import { expect, test, type Page } from '@playwright/test';

// Werte aus DESIGN.md: Seitenhintergrund hell (sand-50) und dunkel (night-950)
const LIGHT_BG = 'rgb(251, 248, 241)';
const DARK_BG = 'rgb(12, 26, 39)';

const schemeMeta = (page: Page) => page.locator('meta[name="color-scheme"]');
const radio = (page: Page, name: 'Hell' | 'Dunkel' | 'System') => page.getByRole('radio', { name });
const stored = (page: Page) => page.evaluate(() => localStorage.getItem('daf:color-scheme'));

test.beforeEach(async ({ page }) => {
  // Erklär-Dialog unterdrücken
  await page.addInitScript(() => localStorage.setItem('daf:explainer-seen:v1', '1'));
});

test.describe('Farbschema-Umschalter', () => {
  test.use({ colorScheme: 'light' });

  test('folgt ohne Wahl dem System', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('group', { name: 'Farbschema' })).toBeVisible();
    await expect(radio(page, 'System')).toBeChecked();
    await expect(schemeMeta(page)).toHaveAttribute('content', 'light dark');
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_BG);
  });

  test('„Dunkel“ gilt sofort und nach dem Neuladen', async ({ page }) => {
    await page.goto('/');
    await page.getByTitle('Dunkel').click();
    await expect(schemeMeta(page)).toHaveAttribute('content', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BG);
    await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', '#0c1a27');
    expect(await stored(page)).toBe('dark');

    await page.reload();
    await expect(radio(page, 'Dunkel')).toBeChecked();
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BG);
  });

  test('„System“ entfernt die gespeicherte Wahl', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('daf:color-scheme', 'dark'));
    await page.goto('/');
    await page.getByTitle('System').click();
    await expect(schemeMeta(page)).toHaveAttribute('content', 'light dark');
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_BG);
    expect(await stored(page)).toBeNull();
  });

  test('lässt sich mit den Pfeiltasten bedienen', async ({ page }) => {
    await page.goto('/');
    await radio(page, 'System').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(radio(page, 'Dunkel')).toBeChecked();
    await expect(schemeMeta(page)).toHaveAttribute('content', 'dark');
  });
});

test.describe('bei dunklem System', () => {
  test.use({ colorScheme: 'dark' });

  test('„Hell“ überstimmt das System', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_BG);
    await page.getByTitle('Hell').click();
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_BG);
    await expect(page.locator('meta[name="theme-color"]').last()).toHaveAttribute('content', '#085394');
  });
});
