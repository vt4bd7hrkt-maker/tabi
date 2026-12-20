# TABi – Japanese for the Road

Ein Japanisch-Crashkurs als installierbare Web-App (PWA) für deutschsprachige Anfänger:innen, die in sechs Wochen nach Japan reisen. 15–20 Minuten am Tag, lokal, ohne Konto, offline nutzbar.

## Inhalt

- **42-Tage-Lehrplan** in sechs Wochen (Überleben, Konbini & Einkaufen, Restaurant & Izakaya, Unterwegs, Unterkunft/Onsen/Familie, Simulationen & Abschlusstest). Jede Lektion: Ziele, 5–10 Ausdrücke, Erklärungen, Hörübung, aktives Erinnern, Mini-Dialog, Wiederholungsquiz.
- **Phrasenbuch** mit 223 Reisephrasen in 13 Kategorien plus 18 Zahlen/Grundwörter. Alles in lateinischer Umschrift (Hepburn mit Makron), japanische Schrift nur zusätzlich und abschaltbar. Jede Phrase: Umschrift, Deutsch, Japanisch, Situation, Höflichkeitsstufe, Kontext, Alternative, typische Antwort, Verifikationsstatus.
- **17 verzweigte Dialog-Simulationen** (Ramen-Laden, Izakaya, Konbini, Fahrkarten, Ryokan, Onsen, Taxi, mit Kindern im Restaurant, Missverständnis …) mit Feedback zu jeder Antwort.
- **Übungsmodi**: Wiederholen (Leitner-System), aktives Erinnern, Hörtraining in 3 Stufen, Sprechen (Mikrofon optional, Selbstbewertung), Abschlusstest. Kein Schrift-Lernen.
- **Nachschlagen**: Satzmuster, Aussprache, Kultur-Notizen.
- **Fortschritt**: Kurstag, Lektionen, gelernte/gefestigte/fällige Phrasen, schwache Kategorien, Lernzeit.
- **Einstellungen**: Romaji an/aus, japanische Stimme, Geschwindigkeit, Autoplay, Tagesziel, Schriftgröße, Kursbeginn, Export/Import (JSON), Zurücksetzen mit Bestätigung.

Sprachqualität und offene Prüfpunkte: siehe [`docs/LANGUAGE_QA.md`](docs/LANGUAGE_QA.md).

## Technik

React 19 · TypeScript · Vite · Tailwind CSS 4 · IndexedDB (`idb`, plus synchrone localStorage-Kopie) · `vite-plugin-pwa` (Workbox) · Vitest · Playwright (E2E, nutzt lokales Chrome). Kein Backend, keine API-Schlüssel.

```
src/
  data/        Inhalte: phrases.ts, lessons.ts, scenarios.ts, guides.ts, types.ts
  lib/         srs.ts (Wiederholung), state.ts, persistence.ts, store.tsx, speech.ts (TTS),
               recognition.ts (Spracherkennung), search.ts, exercises.ts, router.ts, hooks.ts
  components/  ui.tsx, phrase.tsx, exercise.tsx, scenario.tsx
  screens/     Today, Learn, Lesson, Practice, Phrasebook, Progress, Settings, Guides, Onboarding
  test/        content.test.ts (Inhalts-QA), logic.test.ts
scripts/       e2e.mjs (Browser-Test), gen-icons.mjs
```

Inhalte erweitern: neue Phrase in `src/data/phrases.ts` ergänzen, per ID in einer Lektion (`lessons.ts`) verwenden, `npm test` prüft Konsistenz automatisch.

## Entwicklung

Voraussetzung: Node.js 20+.

```bash
npm install
npm run dev          # http://localhost:5173
```

## Prüfen

```bash
npm run typecheck    # TypeScript
npm run lint         # oxlint
npm test             # Unit- und Inhaltstests (Vitest)
npm run build        # Produktions-Build nach dist/
npm run check        # alles oben nacheinander

# Browser-Ende-zu-Ende (Klickpfade, Persistenz, Offline, Responsive):
npm run build && npx vite preview --port 4173 &
CHROME_PATH=/pfad/zu/chrome npm run test:e2e     # optional SHOTS=/tmp/shots für Screenshots
```

## Deployment

`dist/` ist eine rein statische Seite mit relativen Pfaden und Hash-Routing – sie läuft auf jedem statischen Host, auch in Unterverzeichnissen. **HTTPS ist Pflicht** (Service Worker).

- **Netlify / Cloudflare Pages / Vercel**: Build-Befehl `npm run build`, Ausgabeordner `dist`. Oder `dist/` per Drag & Drop bei Netlify hochladen.
- **GitHub Pages (aktuelle Einrichtung)**: Live unter https://vt4bd7hrkt-maker.github.io/tabi/. Der Workflow `.github/workflows/deploy.yml` prüft jeden Push auf `main` (Typecheck, Lint, Tests), baut die App und schreibt `dist/` in den Branch `gh-pages`. Pages-Einstellung: *Deploy from a branch* → `gh-pages` / `(root)`.
- Eigener Server: Inhalt von `dist/` ausliefern; `sw.js` sollte mit `Cache-Control: no-cache` ausgeliefert werden, damit Updates ankommen.

## Auf dem iPhone installieren

1. Die veröffentlichte Adresse in **Safari** öffnen.
2. Teilen-Symbol → **Zum Home-Bildschirm**.
3. TABi einmal mit Internet vom Home-Bildschirm starten – danach sind alle Lerninhalte offline verfügbar.
4. Für Audio: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Japanisch → Stimme laden.

## Offline

| Offline verfügbar | Geräteabhängig / online |
|---|---|
| App, alle Lektionen, Phrasenbuch, Suche, Dialoge, Simulationen, Quiz, Fortschritt, Export/Import, Schriften | Spracherkennung (Chrome: serverbasiert), Spracherkennung (Chrome: serverbasiert), Installation/Updates |

## Audio

Die Sprachausgabe nutzt die Web Speech API und **ausschließlich japanische Stimmen**. Ist keine vorhanden, zeigt TABi einen Hinweis statt eine deutsche/englische Stimme zu verwenden. Alle Audios sind synthetisch und in der App so gekennzeichnet. Für echte Aufnahmen kann an jeder Phrase `recording: '/audio/<id>.mp3'` gesetzt werden; `speech.ts` spielt dann die Datei statt TTS (Dateien unter `public/audio/` werden automatisch offline gecacht, wenn `mp3` in `workbox.globPatterns` ergänzt wird).

## Daten & Datenschutz

Alles bleibt im Browser (IndexedDB + localStorage). Kein Tracking, keine Konten. Über *Einstellungen → Exportieren* lässt sich der Stand als JSON sichern und auf einem anderen Gerät importieren.

## Aufnahmen

Alle japanischen Sätze liegen als Audiodateien in `public/audio/` (erzeugt mit
Open JTalk, offline im Service-Worker-Cache). Die App spielt sie über ein
`<audio>`-Element ab und nutzt die Sprachausgabe des Geräts nur noch, wenn es
für einen Satz keine Datei gibt. Nach Textänderungen neu erzeugen:

```bash
pip install pyopenjtalk pykakasi numpy   # plus ffmpeg
npx tsx scripts/audio/lines.ts > /tmp/lines.json
python scripts/audio/make_audio.py /tmp/lines.json
```

Liest Open JTalk einen Satz anders als die Umschrift in der App (z. B. 入れます),
wird aus der Umschrift gesprochen.
