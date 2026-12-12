# Future Log

Offene Punkte, die bewusst noch nicht umgesetzt sind. Erledigtes wird gestrichen oder entfernt.

## Rechtliches und Absender

- [ ] **Fußzeile mit Absender und Umsetzung:** „Ein Projekt des Stottern & Selbsthilfe Landesverband Ost e.V. · Umsetzung: teil:kraft digital“. Noch offen: die genaue Schreibweise und die URL für den Link.
- [ ] **Copyright aufteilen:** Inhalte, Name und CI © Stottern & Selbsthilfe Landesverband Ost e.V., Quellcode © teil:kraft digital.
- [ ] **Lizenz festlegen:** `LICENSE` anlegen und `license` in `package.json` eintragen. Empfehlung: MIT oder EUPL. Bis dahin gilt „alle Rechte vorbehalten“, obwohl das Repo öffentlich ist.
- [ ] **Nutzungsrechte schriftlich klären:** kurze Vereinbarung mit dem Vorstand des LV Ost, wer was darf. Eine E-Mail mit Bestätigung genügt.
- [ ] **Impressum und Datenschutz verlinken:** vor einer öffentlichen Veröffentlichung nötig (§ 5 DDG, Mikrofonzugriff). Am einfachsten verlinkt man die Seiten des Verbands.

## Technik

- [ ] **Loopback-Kalibrierung der Latenz:** Klick abspielen, über das Mikrofon aufnehmen und mit `detectImpulseLatencyMs()` auswerten.
- [ ] **Frequency-Altered Feedback (½ Oktave):** als zweiter Worklet-Prozessor.
- [ ] **Eigenständiger Node-Server:** für ein Deployment, mit `node:http` und `dist/`. Die Sitzungs-API läuft bisher nur mit `dev` und `preview`.
- [ ] **Test mit echtem Mikrofon und Kopfhörern:** Audio wurde bisher nur über Unit-Tests geprüft.

## Design

- [ ] **„System“ im Farbschema-Umschalter** zeigt nicht an, welches Schema das System gerade nutzt (z. B. „System (aktuell hell)“). Die Web-Guidance empfiehlt das.
- [ ] **Latenzanzeige** bricht in der großen Kennzahl um („15.3 ms (ohne Hardware-Eingang)“). Den Zusatz kleiner setzen, deutsches Dezimalkomma verwenden.
