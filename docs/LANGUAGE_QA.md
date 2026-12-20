# TABi – Sprachqualität (Language QA)

Stand: Dezember 2026 · Version 1.0

## Wie die Inhalte entstanden sind

- Alle japanischen Phrasen, Dialoge und Erklärungen wurden redaktionell erstellt und nach der Checkliste unten geprüft.
- **Keine Phrase wurde von Muttersprachlern verifiziert.** Die App behauptet das an keiner Stelle.
- Während der Erstellung war der Webzugriff eingeschränkt: Die Startseite von IRODORI (Japan Foundation) ließ sich laden, zeigte aber nur Kursstruktur und Lektionsnummern, keine Phrasen. NHK Easy Japanese war blockiert. **Kein Eintrag wurde daher als „gegen Referenz geprüft“ markiert.** Der Status `reference` ist im Datenmodell vorhanden und verlangt laut automatischem Test eine konkrete Quell-URL.

## Statuswerte (Feld `ver` in `src/data/phrases.ts` und `scenarios.ts`)

| Status | Bedeutung | Anzahl |
|---|---|---|
| `reference` | gegen eine benannte Referenz geprüft (mit URL) | 0 |
| `common` | etablierter, weit verbreiteter Alltagsgebrauch; redaktionell geprüft, nicht extern abgeglichen | alle übrigen |
| `review` | plausibel, Nuance/Formulierung sollte muttersprachlich geprüft werden | 4 Phrasen, 1 Dialog |

## Qualitäts-Checkliste (auf jede Phrase und jeden Dialog angewendet)

1. **Grammatik** – Partikel, Verbformen, Satzende
2. **Natürlichkeit** – Würde das in Japan in dieser Situation wirklich so gesagt? Gibt es eine kürzere, üblichere Form?
3. **Höflichkeit** – Reisende sprechen です/ます; Service-Keigo wird nur zum Verstehen gelehrt
4. **Situation** – passt der Satz zum Ort (Konbini, Izakaya, Ryokan …)?
5. **Übersetzung** – sinngemäß statt wörtlich
6. **Aussprache/Romaji** – modifiziertes Hepburn mit Makron, Partikel wa/o/e, ん vor Vokal als n'
7. **Konsistenz** – Lektionsdialoge verweisen per ID auf Phrasen, damit Text identisch bleibt

## Automatische Prüfungen (`src/test/content.test.ts`)

- Eindeutige IDs, keine doppelten japanischen Ausdrücke
- Romaji nur mit erlaubten Zeichen; keine „ou“/„uu“-Schreibung langer Vokale; を nie als „wo“
- Satzzeichen konsistent (Frage in Japanisch ↔ Frage in Romaji); keine halbbreiten `?` im Japanischen
- Höfliche Phrasen enden in einer höflichen Form (です/ます/ください …)
- Alle Lektions-, Dialog-, Muster- und Kulturverweise existieren; Dialog-Graphen sind vollständig und haben ein erreichbares Ende
- `reference` nur mit Quell-URL

## Bitte muttersprachlich prüfen lassen

| ID | Ausdruck | Warum |
|---|---|---|
| `s12` | 免税できますか？ | Formulierung ist üblich, aber das Tax-Free-Verfahren wurde 2026 auf ein Erstattungssystem umgestellt – Ablauf und typische Rückfragen können sich geändert haben. |
| `r19` | 麺の硬さはどうしますか？ | Personal sagt je nach Laden eher どうされますか？ oder nur 麺の硬さは？ – Variante prüfen. |
| `d04` | 今、この地図のどこですか？ | Verständlich, aber evtl. gibt es eine idiomatischere Standardfrage (z. B. 今どこにいるか教えてもらえますか？). |
| `h15` | 浴衣の着方を教えてもらえますか？ (Antwort: こうやって左を上にします) | Antwortsatz des Personals ist konstruiert. |
| Dialog `misunderstanding` | すみません、これは頼んでいないと思います。 | Höflichkeit und Ton bei Reklamationen sollte muttersprachlich bestätigt werden. |

## Weitere Hinweise für eine muttersprachliche Durchsicht

- **Service-Sätze variieren stark** (z. B. 袋はご利用ですか？ / レジ袋お付けしますか？). TABi zeigt jeweils eine verbreitete Variante und nennt Alternativen in der Notiz. Eine Durchsicht durch jemanden mit aktueller Konbini-/Gastronomie-Erfahrung wäre wertvoll.
- **Beispielpreise und -zeiten** in Dialogen (z. B. Shinkansen Tokio–Kyoto) sind Übungswerte, keine aktuellen Tarife.
- **Kulturhinweise** sind als verbreitete Praxis formuliert, nicht als feste Regeln (Tattoos, Trinkgeld, Kinder im Onsen).
- **Audio** ist synthetisch (Web Speech API). Die Aussprache hängt von der Gerätestimme ab und kann Kanji vereinzelt falsch lesen. Das Datenmodell (`recording`) ist vorbereitet, um geprüfte Aufnahmen zu ergänzen.

## Empfohlene Referenzen

- Japan Foundation – IRODORI: https://www.irodori.jpf.go.jp/
- Japan Foundation – Minato: https://minato-jf.jp/
- NHK Easy Japanese: https://www.nhk.or.jp/lesson/
- Japan Foundation: https://www.jpf.go.jp/

Wer einen Eintrag gegen eine dieser Quellen prüft, setzt `ver: 'reference'` und `source: '<URL + Lektion>'`.
