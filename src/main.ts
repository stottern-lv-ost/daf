// Schriften lokal statt über Google Fonts (DESIGN.md, Abschnitt 4)
import '@fontsource/open-sans/latin-400.css';
import '@fontsource/open-sans/latin-600.css';
import '@fontsource/open-sans/latin-700.css';
import '@fontsource/pt-sans/latin-400.css';
import '@fontsource/pt-sans/latin-700.css';
import { AudioEngine } from './audio/audio-engine.ts';
import { LIMITS, PRESETS, type Preset } from './config.ts';
import { compensateDelay, type Compensation } from './core/latency.ts';
import { EXPLAINER } from './content/explainer.ts';
import { button, text } from './ui/classes.ts';
import { setupExplainerDialog } from './ui/explainer-dialog.ts';
import { safeLocalStorage } from './ui/first-visit.ts';
import { LEVEL, formatLevel, levelZone, smoothLevel } from './ui/level.ts';
import { listSessions, saveSession, type StoredSession } from './ui/session-client.ts';
import { setupThemeSwitch } from './ui/theme.ts';

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} fehlt im HTML`);
  return el as T;
}

const ui = {
  presets: $<HTMLDivElement>('presets'),
  delay: $<HTMLInputElement>('delay'),
  delayOut: $<HTMLOutputElement>('delay-out'),
  gain: $<HTMLInputElement>('gain'),
  gainOut: $<HTMLOutputElement>('gain-out'),
  compensate: $<HTMLInputElement>('compensate'),
  toggle: $<HTMLButtonElement>('toggle'),
  toggleLabel: $<HTMLSpanElement>('toggle-label'),
  level: $<HTMLMeterElement>('level'),
  levelOut: $<HTMLSpanElement>('level-out'),
  latency: $<HTMLElement>('latency'),
  effective: $<HTMLElement>('effective'),
  message: $<HTMLParagraphElement>('message'),
  history: $<HTMLUListElement>('history'),
};

ui.delay.max = String(LIMITS.maxDelayMs);
ui.gain.max = String(LIMITS.maxGain);
ui.level.min = LEVEL.minDb;
ui.level.low = LEVEL.lowDb;
ui.level.high = LEVEL.highDb;

const state = {
  presetId: 'fluency' as Preset['id'] | null,
  startedAt: null as Date | null,
};

const engine = new AudioEngine({
  onLevel: showLevel,
  onError: (msg) => (ui.message.textContent = `Audiofehler: ${msg}`),
});

const meter = { db: -Infinity, at: 0 };

/** Pegel anzeigen; `-Infinity` setzt die Anzeige sofort auf „stumm“ zurück. */
function showLevel(dbfs: number): void {
  const now = performance.now();
  meter.db = dbfs === -Infinity ? dbfs : smoothLevel(meter.db, dbfs, (now - meter.at) / 1000);
  meter.at = now;
  ui.level.value = Math.max(LEVEL.minDb, meter.db);
  ui.level.dataset.zone = levelZone(meter.db);
  ui.levelOut.textContent = formatLevel(meter.db);
}

const targetMs = () => Number(ui.delay.value);
const gain = () => Number(ui.gain.value);

/** Ziel → App-Delay unter Berücksichtigung der Systemlatenz. */
function currentCompensation(): Compensation {
  const sys = engine.latency()?.totalMs ?? 0;
  if (ui.compensate.checked) return compensateDelay(targetMs(), sys);
  // Ohne Kompensation addiert sich die Systemlatenz zur eingestellten Verzögerung.
  return { appDelayMs: targetMs(), effectiveMs: targetMs() + sys, clamped: false };
}

function render(): void {
  const ms = targetMs();
  ui.delayOut.textContent = `${ms} ms`;
  ui.delay.setAttribute('aria-valuetext', `${ms} Millisekunden`);
  const pct = Math.round(gain() * 100);
  ui.gainOut.textContent = `${pct} %`;
  ui.gain.setAttribute('aria-valuetext', `${pct} Prozent`);

  for (const btn of ui.presets.querySelectorAll<HTMLButtonElement>('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.preset === state.presetId));
  }

  const lat = engine.latency();
  ui.latency.textContent = lat ? `${lat.totalMs.toFixed(1)} ms (ohne Hardware-Eingang)` : '–';
  if (lat) {
    const c = currentCompensation();
    ui.effective.textContent = `${c.effectiveMs.toFixed(0)} ms${c.clamped ? ' – Ziel unter Systemlatenz!' : ''}`;
  } else {
    ui.effective.textContent = '–';
  }
  ui.toggleLabel.textContent = engine.running ? 'Stopp' : 'Start';
  ui.toggle.toggleAttribute('data-running', engine.running);
}

function applyDelay(): void {
  if (engine.running) engine.setDelayMs(currentCompensation().appDelayMs);
  render();
}

function renderPresets(): void {
  const note = document.createElement('p');
  note.className = `mt-3 text-sm ${text.muted}`;
  for (const p of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `${button.secondary} ${button.pressed}`;
    btn.dataset.preset = p.id;
    btn.textContent = `${p.label} (${p.delayMs} ms)`;
    btn.addEventListener('click', () => {
      state.presetId = p.id;
      ui.delay.value = String(p.delayMs);
      note.textContent = p.note;
      applyDelay();
    });
    ui.presets.append(btn);
  }
  note.textContent = PRESETS[0]?.note ?? '';
  ui.presets.after(note);
}

function renderHistory(sessions: StoredSession[]): void {
  ui.history.replaceChildren(
    ...sessions.slice(0, 10).map((s) => {
      const li = document.createElement('li');
      const date = new Date(s.startedAt).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
      li.textContent = `${date} · ${Math.round(s.durationS / 60)} min · ${s.targetDelayMs} ms (≈ ${Math.round(s.effectiveDelayMs)} ms)`;
      return li;
    }),
  );
  if (sessions.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Noch keine Sitzungen.';
    ui.history.append(li);
  }
}

async function refreshHistory(): Promise<void> {
  try {
    renderHistory(await listSessions());
  } catch {
    ui.history.textContent = 'Sitzungs-API nicht erreichbar (nur mit „npm run dev“ oder „npm run preview“).';
  }
}

async function start(): Promise<void> {
  ui.toggle.disabled = true;
  try {
    // Erst ohne Kompensation starten: die Latenz ist erst nach dem Start bekannt.
    await engine.start(targetMs(), gain());
    state.startedAt = new Date();
    applyDelay();
    ui.message.textContent = 'Läuft. Sprich ins Mikrofon.';
  } catch (err) {
    await engine.stop();
    ui.message.textContent =
      err instanceof DOMException && err.name === 'NotAllowedError'
        ? 'Mikrofonzugriff wurde verweigert.'
        : `Start fehlgeschlagen: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    ui.toggle.disabled = false;
    render();
  }
}

async function stop(): Promise<void> {
  const c = currentCompensation();
  const startedAt = state.startedAt;
  await engine.stop();
  state.startedAt = null;
  showLevel(-Infinity);
  render();
  if (!startedAt) return;
  try {
    await saveSession({
      startedAt: startedAt.toISOString(),
      durationS: Math.round((Date.now() - startedAt.getTime()) / 1000),
      targetDelayMs: targetMs(),
      effectiveDelayMs: c.effectiveMs,
      presetId: state.presetId,
      compensated: ui.compensate.checked,
    });
    ui.message.textContent = 'Sitzung gespeichert.';
    await refreshHistory();
  } catch (err) {
    ui.message.textContent = err instanceof Error ? err.message : String(err);
  }
}

ui.delay.addEventListener('input', () => {
  state.presetId = PRESETS.find((p) => p.delayMs === targetMs())?.id ?? null;
  applyDelay();
});
ui.gain.addEventListener('input', () => {
  engine.setGain(gain());
  render();
});
ui.compensate.addEventListener('change', applyDelay);
setupThemeSwitch({ fieldset: $<HTMLFieldSetElement>('theme-switch'), store: safeLocalStorage() });

ui.toggle.addEventListener('click', () => void (engine.running ? stop() : start()));

renderPresets();
render();
void refreshHistory();

setupExplainerDialog({
  dialog: $<HTMLDialogElement>('explainer'),
  openButton: $<HTMLButtonElement>('explainer-open'),
  content: EXPLAINER,
  store: safeLocalStorage(),
});
