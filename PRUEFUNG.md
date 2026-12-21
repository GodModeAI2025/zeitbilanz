# Prüfprotokoll Zeitbilanz 1.0

Stand 21. Dezember 2026. Zuordnung zum Programmstand über [SHA256SUMS.txt](SHA256SUMS.txt) im Repository und in der ZIP. Die Ausgabe enthält index.html, sw.js, README.md und die Prüfsummen. Testdaten, Downloads, Profile und Screenshots bleiben lokal.

## Aufbau und Reproduktion

Node 24.19.0, Playwright 1.66.0, Chromium 160.0.8195.19 und WebKit 27.2 im Headless-Modus, Zeitzone Europe/Berlin. Die Tests laufen nacheinander. [tests/check.cjs](tests/check.cjs) verwendet eigene temporäre Browserprofile unter .work, einen dynamisch zugeteilten Port auf 127.0.0.1 und einen Server, der nur die beiden Programmdateien ausliefert. Die Anwendung benötigt diese Werkzeuge nicht.

Mit vorhandenen Playwright-Browsern und lokal auflösbarem Playwright-Modul im Projektordner ausführen.

```sh
mkdir -p .work
TMPDIR="$PWD/.work" node tests/check.cjs
```

Für ein entpacktes Archiv die Umgebungsvariable APP auf dessen absolutes Verzeichnis setzen. Optional als Argument einen Teil der Kombination angeben, etwa webkit-file. Das Skript meldet den lokalen Ausgabeordner. Es setzt einen Testzeitpunkt nach Oktober 2026 voraus. Bei neuen Browserständen sind insbesondere die experimentellen WebMCP-Schnittstellen erneut zu prüfen.

## Nachweise

| Ziel | Probe und beobachtete Wirkung |
| --- | --- |
| Direktbeginn und Beispiele | Leeres Profil mit „Ich“, getrennte Beispielprojekte, Rücksetzen und Rückkehr in den leeren Bereich. Start per Schaltfläche und Eingabetaste. Dialog per Esc schließen. |
| Zeiterfassung | Start in A, Pause in B, Fortsetzen in A, tatsächlicher Backup-Download in B. Tab schließen, Browserprozess beenden, offline im selben Profil neu starten. Gespeicherter Startwert bleibt identisch, Zeit läuft weiter, Stopp ergibt zwei Abschnitte. Chromium zusätzlich mit absichtlichem Rendererabsturz über Page.crash und neu geöffnetem Tab. |
| Schreibkonflikt | Tab B behält Dialog und Tätigkeitsentwurf während der Projektanlage in A. Veraltetes Speichern wird abgewehrt. B exportiert das neue Projekt ohne Neuladen. Neue Person aus B erscheint im Export von A. Nach Reload konkurrieren zwei Starts. Beide Exporte enthalten dieselbe einzelne Uhr, ohne zusätzlichen Zeiteintrag. |
| Stammdaten und Änderungen | Kunden, Projekte und Personen anlegen, ändern und ohne Referenzen entfernen. Preiswechsel im Projekt, Archivierung mit Buchungen und gesperrte Löschung. Archiv bleibt auswertbar. Korrektur, Verwerfen, Wechsel und erneuter Start. |
| Zeiten und Teilbeträge | Manuelle Buchungen über Mitternacht und die Berliner Zeitumstellungen. Überlappung derselben Person abgewiesen, gleichzeitige Buchung für andere Person möglich. Reine Hilfsfunktionsprüfungen für Frühlingslücke, doppelte Herbstzeit und halben Cent. |
| Berichte | Alle vier Gruppierungen und Filter ausgewählt, Zeiträume und Zurücksetzen bedient. Personenauswahl ohne erste Festpreisbuchung liefert dafür null Umsatz. Nullsatz mit 12,55 € internen Kosten führt zu −12,55 € Ergebnis und undefinierter Marge. |
| CSV und Druck | Tatsächlich gespeicherte CSV nachgelesen. Beträge, Feldtrennung, Anführungszeichen und Schutz für mit Gleichheitszeichen beginnende Texte geprüft. Chromium-Drucklayout als PDF erzeugt und Text einschließlich Detailbuchungen kontrolliert. |
| Sicherungen | Gelöschte Buchung fehlt im neuen Download. Letzter automatischer Stand holt sie zurück. Leeres zweites Profil stellt den Stand nach Löschung und einen weiteren mit laufender Uhr jeweils vollständig wieder her. Falsches Dateiformat und USD abgewiesen. |
| Aufgaben | Fremde JSON-Testdatei mit optionalen Feldern und HTML-Text eingelesen. Keine Bildausführung. Doppelte IDs, falsches Datum, Überspringen und ausdrückliches Ersetzen geprüft. Zeit vom Aufgabentitel gestartet, abgeschlossen und Status samt stabiler ID in anderer Testinstanz erneut eingelesen. Unbekannte Zuordnung öffnet die Korrektur. |
| Gestaltung | Layoutprüfungen mit 1320 × 940, 320 × 660, 390 × 844 und 740 × 340 CSS-Pixeln. Screenshots von Start, Tagesbuch, Bericht, schmaler und dunkler Ansicht kontrolliert. Umbruch der Abrechenbar-Option und Navigation bei 320 Pixeln korrigiert und erneut geprüft. |

## Nachrechnung in EUR

| Buchung | Dauer | Rechnung | Ergebnis |
| --- | --- | --- | --- |
| 28. März 23:30 bis 29. März 03:30 | 3 h | 3 × 90,25 abzüglich 3 × 33,33 | 170,76 |
| 25. Oktober 01:30 bis 03:30 | 3 h | 3 × 120,00 abzüglich 3 × 33,33 | 260,01 |
| Zwei Buchungen für ein Pauschalprojekt | 3,5 h | 840,00 einmalig abzüglich 66,66 | 773,34 |
| Auswahl insgesamt | 9,5 h | 1.470,75 abzüglich 266,64 | 1.204,11 und 81,9 % Marge |

Aufteilung der Märzbuchung um Mitternacht mit 45,13 € und 225,62 € Umsatz sowie 16,67 € und 83,32 € Kosten. Der Stundensatz der früheren Buchung blieb nach der Preisanpassung unverändert. Die Prozentanzeige rundet auf eine Nachkommastelle, beispielsweise 199,98 € von 200,00 € auf 100 %.

## Grenzen

Die Profile nutzen IndexedDB. Der Fallback mit Web Locks und der reine Arbeitsspeicher sind keine nachgewiesenen Neustartpfade. Browser-Offline-Modus simuliert die Netzunterbrechung. Die Neustarts, Datenbanktransaktionen und Downloads sind echt. Es gab keinen Stromausfall, keinen Dauertest, keinen Test mit sehr großen Datenbeständen und keine Abnahme auf physischen Mobilgeräten, durch Hilfstechnologien oder am Drucker. Getestet wurden zentrale Bedienpfade und ausgewählte Fehlerzustände, keine vollständige Kombination sämtlicher Zustände. Das Aufgabenformat wurde mit synthetischen Testdateien geprüft, ohne fremde Anwendungsdaten zu öffnen. Quellen und Lizenzhinweise stehen in der [Anleitung](README.md).

## Prüfung der ZIP-Ausgabe

Die lokale Datei Zeitbilanz-1.0.zip hat SHA-256 `3ab5d514cb27b477fc28d88019d5188fd79a15185f762f8aede93f2113683849`. CRC-Prüfung aller vier Mitglieder und Abgleich sämtlicher entpackter Programmdateien mit SHA256SUMS.txt bestanden. Prüfskript mit SHA-256 `59a1eb217db4d7ec7353b30ee6e1f5895405ed1131bf1d8f3517d98fdcd7b224`. Der Druckknopf löste im Chromium-Test das Ereignis beforeprint aus. In WebKit ohne Fenster war das Ereignis beim Prüfen nicht nachweisbar. Der Systemdruck bleibt dort offen.

In Chromium mit aktivierten experimentellen Webplattformfunktionen wurde nach ausdrücklicher Freigabe in der Hilfe das echte Werkzeug `zeitbilanz_timerstatus` über `document.modelContext.getTools()` gefunden und per `executeTool(tool, {})` ausgeführt. Die Textantwort lautete bei leerer Uhr „bereit“, nach einer Pause „pausiert“. Nach Widerruf war das Werkzeug aus der Liste entfernt. Kein Testdouble und kein KI-Agent. WebKit bot die Schnittstelle in der Testumgebung nicht an.

Die vollständige Testfolge wurde gegen die entpackte index.html und sw.js wiederholt. Alle vier Läufe chromium-file, chromium-http, webkit-file und webkit-http bestanden die Assertions. Das Druckereignis wird getrennt protokolliert. Eine fehlende Meldung in WebKit löst keine Erfolgsaussage zum Druck aus.
