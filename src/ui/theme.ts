/**
 * Farbschema-Umschalter (Hell · Dunkel · System), angelehnt an teilkraft.digital.
 *
 * Quelle der Wahrheit ist <meta name="color-scheme">: „light dark“ folgt dem
 * System, „light“ oder „dark“ legen das Schema fest. CSS bildet das Meta-Tag auf
 * `color-scheme` und die `dark:`-Variante ab (styles.css). Ohne JavaScript bleibt
 * es bei „light dark“, die Seite folgt also dem System.
 *
 * Ein Inline-Skript im <head> setzt das gespeicherte Schema vor dem ersten
 * Rendern (index.html). Hält es Schlüssel und Werte synchron mit diesem Modul.
 */

import type { KeyValueStore } from './first-visit.ts';

export type ThemeChoice = 'light' | 'dark' | 'system';

export const THEME_KEY = 'daf:color-scheme';

export type ThemeStore = KeyValueStore & Pick<Storage, 'removeItem'>;

export function parseThemeChoice(value: unknown): ThemeChoice {
  return value === 'light' || value === 'dark' ? value : 'system';
}

/** Inhalt für <meta name="color-scheme">. */
export function colorSchemeContent(choice: ThemeChoice): string {
  return choice === 'system' ? 'light dark' : choice;
}

export function readThemeChoice(store: ThemeStore | null): ThemeChoice {
  try {
    return parseThemeChoice(store?.getItem(THEME_KEY));
  } catch {
    return 'system';
  }
}

/** „System“ wird nicht gespeichert, sondern der Eintrag entfernt. */
export function storeThemeChoice(store: ThemeStore | null, choice: ThemeChoice): void {
  try {
    if (choice === 'system') store?.removeItem(THEME_KEY);
    else store?.setItem(THEME_KEY, choice);
  } catch {
    // Speicher blockiert: Das Schema gilt trotzdem bis zum Neuladen.
  }
}

/**
 * Setzt das Meta-Tag und gleicht die theme-color der Browserleiste an.
 * Die theme-color-Tags tragen ein media-Attribut für hell und dunkel. Bei einer
 * festen Wahl bekommen beide die Farbe des gewählten Schemas.
 */
export function applyTheme(doc: Document, choice: ThemeChoice): void {
  const scheme = doc.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (scheme) scheme.content = colorSchemeContent(choice);

  const metas = [...doc.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
  for (const meta of metas) meta.dataset.color ??= meta.content;
  const chosen = choice === 'system' ? undefined : metas.find((m) => m.media.includes(choice));
  for (const meta of metas) meta.content = chosen?.dataset.color ?? meta.dataset.color ?? meta.content;
}

interface SwitchOptions {
  fieldset: HTMLFieldSetElement;
  store: ThemeStore | null;
  win?: Window;
}

export function setupThemeSwitch({ fieldset, store, win = window }: SwitchOptions): void {
  const doc = fieldset.ownerDocument;
  const radios = [...fieldset.querySelectorAll<HTMLInputElement>('input[type="radio"]')];

  const show = (choice: ThemeChoice) => {
    for (const radio of radios) radio.checked = radio.value === choice;
    applyTheme(doc, choice);
  };

  show(readThemeChoice(store));

  fieldset.addEventListener('change', (event) => {
    const choice = parseThemeChoice((event.target as HTMLInputElement).value);
    applyTheme(doc, choice);
    storeThemeChoice(store, choice);
  });

  // Wahl aus einem anderen Tab übernehmen
  win.addEventListener('storage', (event) => {
    if (event.key === THEME_KEY || event.key === null) show(parseThemeChoice(event.newValue));
  });
}
