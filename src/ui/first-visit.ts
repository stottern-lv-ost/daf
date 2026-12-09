/**
 * Merkt sich, ob der Erklär-Dialog schon einmal geschlossen wurde.
 * Die Version im Schlüssel erlaubt, den Dialog nach größeren Inhaltsänderungen
 * erneut automatisch zu zeigen.
 */

export const SEEN_KEY = 'daf:explainer-seen:v1';

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

/** Ohne nutzbaren Speicher (z. B. blockiert) lieber zeigen als verschweigen. */
export function shouldAutoOpen(store: KeyValueStore | null | undefined): boolean {
  try {
    return store?.getItem(SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

export function markSeen(store: KeyValueStore | null | undefined): void {
  try {
    store?.setItem(SEEN_KEY, '1');
  } catch {
    // Speicher nicht verfügbar: Dialog erscheint beim nächsten Besuch erneut.
  }
}

/** localStorage kann schon beim Zugriff werfen (z. B. bei blockierten Cookies). */
export function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
