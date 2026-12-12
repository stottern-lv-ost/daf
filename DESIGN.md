# DESIGN.md – Gestaltung der DAF-App

Abgeleitet von der Landingpage **Stottern · Schule · Inklusion**
(<https://stottern-schule-inklusion.stottern-in-berlin.de/>, Stylesheet `styles.css`, Stand 12.12.2026).
Deren CI lehnt sich laut Kommentar im Stylesheet an `stottern-lv-ost.de` an: **Blau #085394 · Lindgrün #bbcd4a · PT Sans / Open Sans**.

Umsetzung mit **Tailwind CSS v4**. Eigene Theme-Werte gibt es nur für **Farben** und **Schriften** (`src/ui/styles.css`, Block `@theme`). Alles andere (Abstände, Radien, Schatten, Breakpoints) nutzt die Tailwind-Standardskala.

## 1. Charakter

- **Ruhig und vertrauenswürdig:** Ein warmer Sand-Hintergrund statt reinem Weiß, Blau für Überschriften und Links.
- **Lindgrün als einziger Akzent:** für primäre Aktionen, Markierungen und Kartenkanten. Lindgrün wird sparsam eingesetzt, damit es auffällt.
- **Klare Flächen:** weiße Karten mit 1-px-Rahmen und 4 px Radius, oben oft eine 5 px breite lindgrüne Kante. Schatten gibt es kaum.
- **Dunkelmodus:** Er folgt standardmäßig dem System (`prefers-color-scheme`) und lässt sich über einen Umschalter (Hell · Dunkel · System) festlegen. Dann ist der Grund nachtblau, Überschriften werden hellblau, der Fokusring wechselt auf Lindgrün.

## 2. Farbpalette

Die Werte aus dem Stylesheet der Seite sind **fett** gesetzt. Die übrigen Stufen sind interpoliert, damit sich vollständige Skalen ergeben.

### `brand`: Blau

| Stufe | Hex | Herkunft / Einsatz |
|---|---|---|
| 50 | `#eef6fd` | Hover-Tönung |
| 100 | `#d8eafa` | |
| 200 | `#b6d7f4` | |
| 300 | **`#8fc1ec`** | `--blue-300`: Überschriften und Links im Dunkelmodus |
| 400 | `#5a9fdc` | |
| 500 | `#2f7fc4` | |
| 600 | `#1468ad` | |
| 700 | **`#085394`** | `--blue-700`: Überschriften, Links, Fokus, `theme-color` (hell) |
| 800 | **`#0a3a66`** | `--band-bg` im Dunkelmodus |
| 900 | **`#042a4a`** | `--blue-900`: Text auf Lindgrün, Footer |
| 950 | `#031c33` | |

### `leaf`: Lindgrün

| Stufe | Hex | Herkunft / Einsatz |
|---|---|---|
| 50 | `#f8fae8` | |
| 100 | `#eef3c9` | |
| 200 | `#dfe89e` | |
| 300 | `#cddb72` | |
| 400 | **`#bbcd4a`** | `--green-400`: Akzent, Primär-Button, Kartenkante, Fokus (dunkel) |
| 500 | **`#a8b951`** | `--green-500`: Hover des Primär-Buttons, Häkchen |
| 600 | `#87963a` | |
| 700 | `#66712c` | |
| 800 | `#4c5424` | |
| 900 | `#3a4020` | |
| 950 | `#1f230f` | |

### `sand`: Hintergründe (hell)

| Stufe | Hex | Herkunft / Einsatz |
|---|---|---|
| 50 | **`#fbf8f1`** | `--sand-50`: Seitenhintergrund |
| 100 | **`#f3eee2`** | `--sand-100`: getönte Sektionen |
| 200 | **`#e2dccd`** | `--border`: Rahmen und Trennlinien |

### `ink`: Text

| Stufe | Hex | Herkunft / Einsatz |
|---|---|---|
| 50 | **`#e6edf3`** | Fließtext im Dunkelmodus |
| 300 | **`#b3c0cc`** | Sekundärtext im Dunkelmodus |
| 600 | **`#4a5662`** | Sekundärtext (hell) |
| 900 | **`#1c2630`** | `--ink`: Fließtext (hell) |

### `night`: Flächen im Dunkelmodus

| Stufe | Hex | Herkunft / Einsatz |
|---|---|---|
| 700 | **`#24405a`** | Rahmen |
| 800 | **`#12263a`** | Karten (`--surface`) |
| 900 | **`#0f2132`** | getönte Sektionen |
| 950 | **`#0c1a27`** | Seitenhintergrund |

Weiß (`white`) und Rot (`red-400`, nur für den Bereich „zu laut“ der Pegelanzeige) kommen aus der Tailwind-Standardpalette. Der Hintergrund hinter dem Dialog ist `brand-950` mit 60 % Deckkraft.

## 3. Semantische Zuordnung (hell → dunkel)

Die Seite arbeitet mit Tokens, die im Dunkelmodus umgeschaltet werden. In Tailwind entspricht das einem Klassenpaar aus Grundklasse und `dark:`-Variante:

| Rolle | Hell | Dunkel | Tailwind-Klassen |
|---|---|---|---|
| Seitenhintergrund | sand-50 | night-950 | `bg-sand-50 dark:bg-night-950` |
| Karte / Fläche | white | night-800 | `bg-white dark:bg-night-800` |
| getönte Fläche | sand-100 | night-900 | `bg-sand-100 dark:bg-night-900` |
| Fließtext | ink-900 | ink-50 | `text-ink-900 dark:text-ink-50` |
| Sekundärtext | ink-600 | ink-300 | `text-ink-600 dark:text-ink-300` |
| Überschrift / Link | brand-700 | brand-300 | `text-brand-700 dark:text-brand-300` |
| Rahmen | sand-200 | night-700 | `border-sand-200 dark:border-night-700` |
| Akzent | leaf-400 | leaf-400 | `bg-leaf-400` |
| Text auf Akzent | brand-900 | brand-900 | `text-brand-900` |
| Fokusring | brand-700 | leaf-400 | `outline-brand-700 dark:outline-leaf-400` |
| Band / Footer | brand-900 | brand-900 | `bg-brand-900 text-ink-50` |

### Kontrast (WCAG 2.2, nachgerechnet)

| Paar | Verhältnis |
|---|---|
| Fließtext auf Seitenhintergrund (hell) | 14,5 : 1 |
| Sekundärtext auf Seitenhintergrund (hell) | 7,1 : 1 |
| Überschrift auf Seitenhintergrund (hell) | 7,4 : 1 |
| Primär-Button (brand-900 auf leaf-400) | 8,3 : 1 |
| Primär-Button hover (auf leaf-500) | 6,8 : 1 |
| Fließtext auf Seitenhintergrund (dunkel) | 14,9 : 1 |
| Sekundärtext auf Karte (dunkel) | 8,3 : 1 |
| Überschrift auf Karte (dunkel) | 8,1 : 1 |
| Footer-Text auf brand-900 | 12,4 : 1 |

Alle Paare erreichen AAA (≥ 7 : 1), bis auf den Hover-Zustand des Primär-Buttons, der mit 6,8 : 1 AA erreicht.

## 4. Typografie

| Rolle | Schrift | Tailwind |
|---|---|---|
| Fließtext, Bedienelemente | **Open Sans** 400/600/700, Fallback `"Segoe UI", system-ui, sans-serif` | `font-sans` (Standard, im Theme überschrieben) |
| Überschriften, Kennzahlen | **PT Sans** 400/700, Fallback `"Trebuchet MS", system-ui, sans-serif` | `font-heading` |

- Die Seite lädt die Schriften von Google Fonts. Die App bindet sie dagegen **lokal** über `@fontsource/*` ein, damit keine Anfrage an Dritte geht (DSGVO) und die App auch offline funktioniert.
- Fließtext ist etwas größer als üblich (Seite: 1,0625 rem bei Zeilenhöhe 1,6). Die App nutzt `text-base/relaxed` bzw. `text-lg` für Einleitungen.
- Überschriften: `font-heading font-bold text-brand-700 dark:text-brand-300 text-balance`, mit Zeilenhöhe `leading-tight`.
- Zahlen in Ausgaben: `tabular-nums`.

## 5. Formen und Komponenten

| Element | Seite | Tailwind in der App |
|---|---|---|
| Radius | 4 px | `rounded-sm` (Chips und Kreise: `rounded-full`) |
| Karte | weiß, 1 px Rahmen, 5 px Akzentkante oben | `rounded-sm border border-sand-200 border-t-5 border-t-leaf-400 bg-white p-6 dark:border-night-700 dark:border-t-leaf-400 dark:bg-night-800` |
| Markenzeichen | lindgrüner Balken 0,6 × 2,4 rem neben dem Titel | `h-10 w-2.5 rounded-sm bg-leaf-400` |
| Header | sticky, Hintergrund 92 % deckend mit Blur, Linie unten | `sticky top-0 bg-sand-50/90 backdrop-blur-sm border-b border-sand-200` |
| Primär-Button | lindgrün, Text brand-900, fett, min. 3 rem hoch | `min-h-12 rounded-sm bg-leaf-400 px-5 py-3 font-bold text-brand-900 hover:bg-leaf-500` |
| Sekundär-Button | 2 px Rahmen in Überschriftenfarbe, Hover invertiert | `border-2 border-brand-700 text-brand-700 hover:bg-brand-700 hover:text-sand-50` (dunkel: brand-300 / night-950) |
| Hinweis („Eyebrow“) | Fläche, linke Akzentkante 4 px | `border-l-4 border-leaf-400 bg-white px-4 py-3 dark:bg-night-800` |
| Akkordeon | `<details>`, Fläche mit Rahmen, Chevron in Überschriftenfarbe, weiches Aufklappen | `<details>` mit Rahmen, Lucide-Chevron vor dem Label (`-rotate-90 group-open:rotate-0`), Aufklappen über `::details-content` |
| Farbschema-Umschalter | (nicht auf der Vorlage, Muster von teilkraft.digital) | `fieldset` mit drei Radio-Buttons und Icons, gewählte Option `has-checked:bg-brand-700 has-checked:text-sand-50` |
| Start/Stopp | (nicht auf der Vorlage) | Start: Primär-Button mit Play-Icon; läuft: blau (`data-running:bg-brand-700`) mit Stopp-Icon und pulsierendem Live-Punkt |
| Pegelanzeige | (nicht auf der Vorlage) | natives `<meter>` als LED-Leiste in dunkler Rinne (brand-900 bzw. night-950), Markierungen bei −30 und −6 dB; Füllung brand-300 (zu leise), leaf-400 (gut), red-400 (zu laut) |
| Band / Footer | brand-900, heller Text, Links weiß | `bg-brand-900 text-ink-50` |
| Fokus | 3 px Kontur, 3 px Abstand | `outline-3 outline-offset-3` (global für `:focus-visible`) |

## 6. Barrierefreiheit

- Native Bedienelemente (`range`, `checkbox`, `meter`) bleiben erhalten und werden nur über `accent-color` eingefärbt (`accent-brand-700 dark:accent-brand-300`).
- `color-scheme: light dark`, damit Scrollbalken und Formularelemente zum Modus passen.
- Bewegung nur mit `motion-safe:` (z. B. Farbübergänge an Buttons).
- Bei `forced-colors` erzwingt der Browser die Systemfarben. Rahmen bleiben sichtbar, weil Buttons immer einen (ggf. transparenten) Rahmen haben.
- Die `theme-color` folgt dem Modus: brand-700 hell, night-950 dunkel. Bei fester Wahl im Umschalter gilt die Farbe des gewählten Schemas.
- Die Pegelanzeige vermittelt den Bereich nicht nur über die Farbe, sondern zusätzlich als Text („−24 dB · gut“).
- Icons sind dekorativ (`aria-hidden`); Bedienelemente haben eigene Namen. Im Akkordeon stehen keine Überschriften im `<summary>`, weil JAWS und TalkBack sie dort verwerfen.

## 7. Farbschema-Umschalter

Umsetzung nach dem Muster von teilkraft.digital, angepasst an die Palette:

- **Quelle der Wahrheit** ist `<meta name="color-scheme">`: `light dark` folgt dem System, `light` oder `dark` legen das Schema fest. Eine eigene `dark`-Variante in `styles.css` und `color-scheme` am Root richten sich nach dem Meta-Tag. Ohne JavaScript folgt die Seite dem System.
- **Gespeichert** wird nur eine feste Wahl (`localStorage`, Schlüssel `daf:color-scheme`). „System“ entfernt den Eintrag.
- **Kein Aufblitzen:** Ein Inline-Skript im `<head>` setzt das gespeicherte Schema vor dem ersten Rendern.
- **Bedienung:** Radio-Gruppe mit Legende „Farbschema“ (auf schmalen Bildschirmen nur für Screenreader), Pfeiltasten wechseln die Option.
