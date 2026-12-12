# DAF-App – Delayed Auditory Feedback

Eine einfache App, die die eigene Stimme mit einstellbarer Verzögerung auf die Kopfhörer zurückgibt. Gebaut mit **Vite**, **TypeScript**, **Tailwind CSS v4**, der **Web Audio API** (AudioWorklet) und einer kleinen **Node.js-API**.

Die fachlichen Grundlagen samt geprüfter Quellen stehen in [RECHERCHE.md](./RECHERCHE.md), Farben, Schriften und Komponenten in [DESIGN.md](./DESIGN.md).

> ⚠️ Kein Medizinprodukt und kein Ersatz für logopädische Therapie. Bitte kabelgebundene Kopfhörer verwenden.

## Schnellstart

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

| Skript | Zweck |
|---|---|
| `npm run dev` | Dev-Server mit HMR und Sitzungs-API |
| `npm run build` | Typecheck und Produktions-Build nach `dist/` |
| `npm run preview` | Produktions-Build lokal ausliefern (inkl. Sitzungs-API) |
| `npm test` | Unit- und API-Tests (Vitest) |
| `npm run test:e2e` | E2E-Tests in Chromium und WebKit (Playwright) |
| `npm run test:e2e:install` | Einmalig: Playwright-Browser installieren |
| `npm run typecheck` | `tsc --noEmit` |

Bei Pushes auf `main` und bei Pull Requests laufen Typecheck, Unit-Tests, Build und E2E-Tests über GitHub Actions (`.github/workflows/ci.yml`).

Voraussetzung: Node.js ≥ 20.19 und ein aktueller Browser. `getUserMedia` braucht einen sicheren Kontext, `localhost` bzw. `127.0.0.1` zählt dazu.

## Architektur

```
Mikrofon ──getUserMedia──▶ MediaStreamSource
                               │
                               ▼
               AudioWorkletNode "daf-processor"   ◀── set-delay / reset (MessagePort)
               └─ DelayLine (Ringpuffer, Crossfade) ──▶ level (dBFS)
                               │
                               ▼
                    GainNode (max. 200 %) ──▶ Kopfhörer

Browser-UI ──fetch──▶ /api/sessions ──▶ Vite-Plugin (Node.js) ──▶ data/sessions/*.json
```

### Verzeichnisstruktur

```
├── index.html                 Einstieg (Vite)
├── vite.config.ts             Server-Konfiguration und Einbindung der Node.js-API
├── RECHERCHE.md               Recherche und Quellenprüfung
├── DESIGN.md                  Farbpalette, Typografie, Hell-/Dunkelmodus
├── src/
│   ├── main.ts                UI-Logik: Presets, Slider, Start/Stopp, Historie
│   ├── config.ts              Grenzwerte und Presets (aus der Recherche abgeleitet)
│   ├── core/                  plattformunabhängig, voll getestet
│   │   ├── delay-line.ts      Ringpuffer-Verzögerung mit klickfreiem Überblenden
│   │   └── latency.ts         Latenzkompensation, Impuls-Erkennung, RMS-Pegel
│   ├── audio/
│   │   ├── audio-engine.ts    Web-Audio-Graph, Mikrofon-Constraints, Latenz-Infos
│   │   ├── daf-worklet.ts     AudioWorkletProcessor (Audio-Thread)
│   │   ├── messages.ts        typisierte Nachrichten Haupt-Thread ↔ Worklet
│   │   └── worklet-env.d.ts   Typen für den AudioWorkletGlobalScope
│   ├── content/
│   │   ├── explainer.ts       Texte des Erklär-Dialogs (Kurzfassung und 4 Abschnitte)
│   │   └── sources.ts         Quellenverzeichnis mit DOI-/PMC-Links
│   ├── shared/
│   │   └── session.ts         Sitzungsmodell und Validierung (Browser und Node)
│   └── ui/
│       ├── classes.ts         Tailwind-Klassen für per TS erzeugte Elemente
│       ├── explainer-dialog.ts  <dialog>-Rendering, Light-Dismiss-Fallback
│       ├── first-visit.ts     Erstbesuch-Flag (localStorage, fehlertolerant)
│       ├── level.ts           Pegelbereiche, Anzeige-Glättung, Beschriftung
│       ├── session-client.ts  fetch-Client für die API
│       ├── styles.css         Tailwind-Import, @theme (Farben, Schriften), dark-Variante, Pegelanzeige
│       └── theme.ts           Farbschema-Umschalter
├── server/                    Node.js
│   ├── api-plugin.ts          Vite-Plugin: GET/POST /api/sessions
│   └── session-store.ts       JSON-Dateiablage (node:fs)
├── test/                      Vitest
├── e2e/                       Playwright
└── data/sessions/             lokale Sitzungsdaten (gitignored)
```

### Erklär-Dialog „Was ist DAF?“

Beim ersten Besuch öffnet sich automatisch ein Dialog, danach ist er jederzeit über den Button im Header erreichbar. Er besteht aus einer Kurzfassung für Laien und vier aufklappbaren Abschnitten (Wie wirkt das? · Welche Einstellung passt? · Was sagt die Forschung? · Grenzen & Sicherheit), jeweils mit Kurzbelegen und Quellenliste.

- **Inhalte pflegen:** Texte stehen in `src/content/explainer.ts`, Quellen in `src/content/sources.ts`. Preset-Werte und die Lautstärkegrenze werden aus `config.ts` eingesetzt. Tests stellen sicher, dass jede Quelle einen Link hat, zitiert wird und die Preset-Werte stimmen.
- **Erneut automatisch zeigen** (z. B. nach großen Inhaltsänderungen): die Version in `SEEN_KEY` (`src/ui/first-visit.ts`) erhöhen.

### Gestaltung

Das Design übernimmt das Farbschema der Landingpage *Stottern · Schule · Inklusion*: Blau, Lindgrün und Sand, Überschriften in PT Sans, Fließtext in Open Sans. Details stehen in [DESIGN.md](./DESIGN.md).

- **Tailwind CSS v4** über `@tailwindcss/vite`. Eigene Theme-Werte gibt es nur für Farben (`brand`, `leaf`, `sand`, `ink`, `night`) und Schriften (`font-sans`, `font-heading`) in `src/ui/styles.css`. Alles andere nutzt die Standardklassen.
- **Dunkelmodus** folgt standardmäßig dem System. Ein Umschalter im Header (Hell · Dunkel · System, nach dem Muster von teilkraft.digital) legt das Schema fest; Details in DESIGN.md, Abschnitt 7.
- **Icons** stammen aus [Lucide](https://lucide.dev) (ISC-Lizenz) und liegen als Inline-Sprite in `index.html`.
- **Schriften** werden lokal über `@fontsource` ausgeliefert, nicht über Google Fonts.

### Designentscheidungen aus der Recherche

| Erkenntnis (RECHERCHE.md) | Umsetzung |
|---|---|
| 50–75 ms wirken bei Stottern ohne Tempoverlust | Preset **Flüssigkeit = 60 ms** |
| 150 ms senkt das Sprechtempo (Parkinson) | Preset **Tempo-Kontrolle = 150 ms** |
| ~200 ms stört Flüssigsprechende maximal (Lee-Effekt) | Preset **Demo = 200 ms** |
| Kinder werden erst bei 400–500 ms maximal gestört | Slider bis **500 ms** |
| Wahrgenommene Verzögerung = App-Delay + Systemlatenz | Latenz anzeigen und optional abziehen |
| Browser-Signalverarbeitung erhöht die Latenz | `echoCancellation`, `noiseSuppression`, `autoGainControl` = `false` |
| Individuelle Einstellung ist entscheidend | freier Slider plus Sitzungsprotokoll |

### Bekannte Grenzen und nächste Schritte

- **Latenzschätzung:** `baseLatency + outputLatency (+ MediaTrackSettings.latency)` enthält nicht die gesamte Hardware-Eingangslatenz. Als nächster Schritt bietet sich eine **Loopback-Kalibrierung** an: Klick abspielen, über das Mikro aufnehmen, mit `detectImpulseLatencyMs()` aus `core/latency.ts` auswerten.
- **Frequency-Altered Feedback** (½ Oktave), laut Antipova et al. 2008 in Kombination teils wirksamer, wäre als zweiter Worklet-Prozessor ergänzbar.
- Die Sitzungs-API läuft nur mit `dev` oder `preview`. Für ein Deployment müsste `server/` in einen eigenständigen Node-Server (z. B. `node:http` und `dist/`) überführt werden.
