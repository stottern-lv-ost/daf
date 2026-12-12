import { sectionSources, type ExplainerContent, type Section } from '../content/explainer.ts';
import { SOURCES, formatCitation, sourceUrl } from '../content/sources.ts';
import { explainer as cls, text } from './classes.ts';
import { markSeen, shouldAutoOpen, type KeyValueStore } from './first-visit.ts';

interface Options {
  dialog: HTMLDialogElement;
  openButton: HTMLButtonElement;
  content: ExplainerContent;
  store: KeyValueStore | null;
}

/**
 * Füllt den <dialog> aus dem Inhaltsmodul, verdrahtet Button, Light-Dismiss
 * und das Erstbesuch-Flag. Fokus-Rückgabe und Esc übernimmt der Browser.
 */
export function setupExplainerDialog({ dialog, openButton, content, store }: Options): void {
  const title = dialog.querySelector<HTMLHeadingElement>('#explainer-title');
  const body = dialog.querySelector<HTMLElement>('.explainer-body');
  if (!title || !body) throw new Error('Dialog-Markup unvollständig');

  title.textContent = content.title;
  body.replaceChildren(...renderContent(content));

  openButton.addEventListener('click', () => dialog.showModal());
  addLightDismissFallback(dialog);

  if (shouldAutoOpen(store)) {
    dialog.showModal();
    // Beim Anzeigen merken, nicht erst beim Schließen: das close-Event feuert
    // asynchron und ginge bei sofortigem Neuladen oder Verlassen verloren.
    markSeen(store);
  }
}

function renderContent(content: ExplainerContent): HTMLElement[] {
  const summary = el('div', { className: cls.summary });
  summary.append(...content.summary.map((t) => el('p', { textContent: t })));
  return [summary, ...content.sections.map(renderSection)];
}

function renderSection(section: Section): HTMLDetailsElement {
  const details = el('details', { className: cls.section });
  details.dataset.section = section.id;

  // Keine Überschrift im <summary>: JAWS und TalkBack geben summary als Button aus
  // und verwerfen darin enthaltene Überschriften.
  const summary = el('summary', { className: cls.sectionSummary });
  summary.append(icon('chevron-down', cls.chevron), el('span', { textContent: section.title }));
  details.append(summary);

  for (const p of section.paragraphs) {
    const para = el('p', { className: cls.paragraph, textContent: p.text });
    if (p.cites?.length) {
      para.append(' ', el('span', { className: cls.cite, textContent: `(${formatCitation(p.cites)})` }));
    }
    details.append(para);
  }

  const ids = sectionSources(section);
  if (ids.length) {
    const headingId = `sources-${section.id}`;
    details.append(el('p', { id: headingId, className: cls.sourcesTitle, textContent: 'Quellen' }));
    const list = el('ul', { className: cls.sources });
    list.setAttribute('aria-labelledby', headingId);
    for (const id of ids) {
      const s = SOURCES[id];
      const li = el('li');
      const link = el('a', { className: text.link, href: sourceUrl(s), textContent: s.title, target: '_blank', rel: 'noopener' });
      li.append(`${s.authors} (${s.year}). `, link, `. ${s.container}.`);
      list.append(li);
    }
    details.append(list);
  }
  return details;
}

/**
 * Safari unterstützt `closedby` noch nicht. Fallback nach modern-web-guidance:
 * Zeigerposition prüfen und Drücken *und* Loslassen außerhalb verlangen,
 * damit eine Textauswahl, die auf dem Hintergrund endet, nicht schließt.
 */
function addLightDismissFallback(dialog: HTMLDialogElement): void {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) dialog.close();
  });
}

/** Verweist auf ein Symbol aus dem Icon-Sprite in index.html. */
function icon(name: string, className: string): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
): HTMLElementTagNameMap[K] {
  return Object.assign(document.createElement(tag), props);
}
