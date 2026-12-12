import { expect, test, type Page } from '@playwright/test';
import { EXPLAINER } from '../src/content/explainer.ts';

const dialogOf = (page: Page) => page.getByRole('dialog', { name: EXPLAINER.title });

/** Simuliert einen wiederkehrenden Besuch: Flag vor dem Laden setzen. */
async function asReturningVisitor(page: Page) {
  await page.addInitScript(() => localStorage.setItem('daf:explainer-seen:v1', '1'));
}

test.describe('Erstbesuch', () => {
  test('öffnet den Dialog automatisch mit Fokus auf „Verstanden“', async ({ page }) => {
    await page.goto('/');
    const dialog = dialogOf(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(EXPLAINER.summary[0]!)).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Verstanden' })).toBeFocused();
  });

  test('öffnet nach dem Schließen beim nächsten Laden nicht erneut', async ({ page }) => {
    await page.goto('/');
    await dialogOf(page).getByRole('button', { name: 'Verstanden' }).click();
    await expect(dialogOf(page)).toBeHidden();

    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Delayed Auditory Feedback', exact: true })).toBeVisible();
    await expect(dialogOf(page)).toBeHidden();
  });

  test('öffnet auch dann nur einmal, wenn sofort neu geladen wird', async ({ page }) => {
    await page.goto('/');
    await expect(dialogOf(page)).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Delayed Auditory Feedback', exact: true })).toBeVisible();
    await expect(dialogOf(page)).toBeHidden();
  });
});

test.describe('Bedienung', () => {
  test.beforeEach(async ({ page }) => {
    await asReturningVisitor(page);
    await page.goto('/');
    await expect(dialogOf(page)).toBeHidden();
  });

  // Per Tastatur geöffnet: Safari fokussiert Buttons beim Mausklick nicht,
  // dann gäbe es kein Element, zu dem der Fokus zurückkehren könnte.
  test('Button öffnet den Dialog, Esc schließt ihn und der Fokus kehrt zurück', async ({ page }) => {
    const opener = page.getByRole('button', { name: 'Was ist DAF?' });
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(dialogOf(page)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialogOf(page)).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('×-Button schließt den Dialog', async ({ page }) => {
    await page.getByRole('button', { name: 'Was ist DAF?' }).click();
    await dialogOf(page).getByRole('button', { name: 'Schließen' }).click();
    await expect(dialogOf(page)).toBeHidden();
  });

  test('Klick auf den Hintergrund schließt den Dialog (Light-Dismiss)', async ({ page }) => {
    await page.getByRole('button', { name: 'Was ist DAF?' }).click();
    await expect(dialogOf(page)).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(dialogOf(page)).toBeHidden();
  });

  test('Klick in den Dialog schließt ihn nicht', async ({ page }) => {
    await page.getByRole('button', { name: 'Was ist DAF?' }).click();
    await dialogOf(page).getByText(EXPLAINER.summary[1]!).click();
    await expect(dialogOf(page)).toBeVisible();
  });

  test('Textauswahl, die auf dem Hintergrund endet, schließt nicht', async ({ page }) => {
    await page.getByRole('button', { name: 'Was ist DAF?' }).click();
    const box = await dialogOf(page).getByText(EXPLAINER.summary[0]!).boundingBox();
    if (!box) throw new Error('Absatz nicht gefunden');
    await page.mouse.move(box.x + 10, box.y + 5);
    await page.mouse.down();
    await page.mouse.move(5, 5, { steps: 5 });
    await page.mouse.up();
    await expect(dialogOf(page)).toBeVisible();
  });
});

test.describe('Inhalt', () => {
  test.beforeEach(async ({ page }) => {
    await asReturningVisitor(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Was ist DAF?' }).click();
  });

  test('zeigt alle Abschnitte eingeklappt', async ({ page }) => {
    const dialog = dialogOf(page);
    for (const section of EXPLAINER.sections) {
      const details = dialog.locator(`details[data-section="${section.id}"]`);
      await expect(details.locator('summary')).toHaveText(section.title);
      await expect(details).not.toHaveAttribute('open');
    }
  });

  // JAWS und TalkBack verwerfen Überschriften innerhalb von <summary>
  test('enthält keine Überschriften im summary', async ({ page }) => {
    await expect(dialogOf(page).locator('summary :is(h1, h2, h3, h4, h5, h6)')).toHaveCount(0);
  });

  test('Pfeil dreht sich beim Aufklappen', async ({ page }) => {
    const details = dialogOf(page).locator('details[data-section="mechanism"]');
    const chevron = details.locator('summary svg');
    await expect(chevron).toHaveCSS('rotate', '-90deg');
    await details.locator('summary').click();
    await expect(chevron).toHaveCSS('rotate', '0deg');
  });

  test('jeder Abschnitt mit Quellen verlinkt diese', async ({ page }) => {
    const dialog = dialogOf(page);
    for (const section of EXPLAINER.sections) {
      const details = dialog.locator(`details[data-section="${section.id}"]`);
      await details.locator('summary').click();
      await expect(details).toHaveAttribute('open');

      const hasCites = section.paragraphs.some((p) => p.cites?.length);
      const list = details.getByRole('list', { name: 'Quellen' });
      if (!hasCites) {
        await expect(list).toHaveCount(0);
        continue;
      }
      const links = list.getByRole('link');
      // Aufklappen ist animiert: erst warten, bis der Inhalt sichtbar ist
      await expect(links.first()).toBeVisible();
      for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
        expect(href).toMatch(/^https:\/\//);
      }
    }
  });

  test('Preset-Werte im Text entsprechen den Preset-Buttons', async ({ page }) => {
    await dialogOf(page).locator('details[data-section="settings"] summary').click();
    await expect(dialogOf(page).getByText('„Flüssigkeit“ (60 ms)', { exact: false })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Flüssigkeit (60 ms)' })).toBeVisible();
  });
});
