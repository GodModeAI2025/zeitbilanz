# Zeitbilanz 1.0

Öffne **index.html** nach dem Entpacken in einem aktuellen Browser. Für die App brauchst du weder Build noch Konto, Installation oder Internetzugang. Eigene Daten sind anfangs leer. Die Standardperson „Ich“ ist bereits angelegt.

## Die erste Stunde buchen

1. **Starten** beginnt sofort. Gib die Tätigkeit vorher ein oder ergänze sie über **Bearbeiten**. Im Textfeld startet auch die Eingabetaste. Mit dem Regler wählst du Person und Tags.
2. Unter **Projekte** legst du Kundschaft, Projekte, Personen, Teams und Sätze an. Mit **+** direkt an der Uhr kannst du ein Projekt und einen Kunden gleichzeitig anlegen. Trage unter „Ich“ deine internen Kosten und die Sollstunden je Werktag ein.
3. **Pause** speichert den Abschnitt. **Fortsetzen** startet einen neuen. **Wechseln** bucht den bisherigen Abschnitt und startet die nächste Tätigkeit. **Stopp** schließt den Timer. Die Uhr läuft auch bei geschlossenem Tab weiter. Eine Sekunde ist die kleinste Einheit.
4. Über **Nachtragen** erfasst du vergangene Zeiten. Wähle den Tag im Tagesbuch und korrigiere eine Buchung mit dem Stift. An der Zeitumstellung im Herbst wählst du bei Bedarf die spätere der zwei gleich benannten Ortszeiten. Gleichzeitige Arbeit mehrerer Personen ist möglich, Überschneidungen derselben Person sind gesperrt.
5. Unter **Bericht** filterst du nach Zeitraum, Kunde, Projekt, Team und Person. Wähle die Gruppierung unabhängig von den Filtern. **CSV-Details** lädt die gefilterten Daten als UTF-8 mit Semikolon und Dezimalkomma. **Drucken** öffnet die Browserfunktion, je nach System auch für PDF. CSV und Druck sind Auswertungen. Verwende für den Umzug eine JSON-Sicherung.

Im leeren Tagesbuch öffnet **Beispiele ansehen** einen eigenen Bereich mit fiktiven Projekten. Er lässt sich zurücksetzen. Über das Datenbanksymbol oben kommst du jederzeit zu den Beispielen oder zu deinen eigenen Daten. Ein Wechsel des Bereichs stoppt keine Uhr. Nach dem Neustart öffnet sich der eigene Bereich.

## So liest du die Zahlen

- Alle Beträge gelten in EUR. Jede abgeschlossene Buchung speichert ihren Stunden- und Kostensatz. Eine Änderung der Stammsätze betrifft neue Abschnitte einschließlich Fortsetzungen. Beim Nachtragen gilt der aktuelle Satz als änderbarer Vorschlag. Bei bestehenden Buchungen sind Änderungen über den Stift möglich.
- Intern anfallende Kosten zählen auch ohne abrechenbare Zeit. Bei Abrechnung nach Stunden ist der Umsatz die abrechenbare Zeit mal Stundensatz. Die Rechnung nutzt Sekunden und ganzzahlige Cent. Pro Buchung wird ab einem halben Cent aufgerundet. Teilzeiträume erhalten die Differenz der gerundeten Beträge bis zu ihren Grenzen.
- Ein Festpreis gilt für das gesamte Projekt. Er zählt am Beginn der ersten abrechenbaren Buchung bei deren Person genau einmal. Bei gleicher Startsekunde entscheidet die kleinere Buchungs-ID. Eine frühere Nachbuchung, Korrektur oder Löschung kann die Zuordnung verschieben. Ohne solche Buchung bleibt der Umsatz null. Das ist eine betriebliche Zuordnung für diese Auswertung.
- Ergebnis = Umsatz abzüglich interner Kosten. Marge = Ergebnis geteilt durch Umsatz. Bei null Umsatz steht „–“. Das Kostenbudget bezieht sich auf alle internen Projektkosten. 0 bedeutet unbegrenzt. Der Projektbericht vergleicht die Kosten der Auswahl mit dem gesamten Budget. Unter **Projekte** steht der Verbrauch über die volle Laufzeit.
- Auslastung = alle gebuchten Stunden der Auswahl geteilt durch Sollstunden der ausgewählten Personen von Montag bis Freitag. Feiertage und Urlaube werden nicht abgezogen. Team, Personenname und Sollzeit gelten bei Änderung für alle Zeiträume. Die Balken im Wochenband orientieren sich an acht Stunden.
- Ein Projekt mit Buchungen kannst du archivieren. Löschen, Wechsel des Kunden oder des Abrechnungsmodells und Änderung des Festpreises sind dann gesperrt. Zum Archivieren zuerst den zugehörigen Timer stoppen. Entferne den Haken im Archiv, um es wieder zu aktivieren.

## Daten schützen und übertragen

Zeitbilanz arbeitet pro Browserprofil und Speicherbereich. Nutze dieselbe Datei am selben Ort. Der Browser bestimmt, welche lokalen Dateien Speicher teilen. Bei Nutzung über localhost bleibe bei derselben Adresse inklusive Port. Datei und Server haben getrennte Daten. Auf einem eigenen lokalen Ursprung speichert sw.js die App nach dem ersten Aufruf für den Offline-Betrieb. Die Datei selbst braucht diesen Dienst nicht.

Im normalen Betrieb prüft eine IndexedDB-Transaktion vor jeder Änderung die Version. Weitere sichtbare Tabs fragen Änderungen regelmäßig und beim Fokuswechsel ab. Bei einem Konflikt bleibt der Dialog offen. Sichere deinen Entwurf und öffne ihn neu. Es gibt eine laufende Uhr pro Bereich. Verschiedene Profile, Browser oder Geräte koordinieren sich nicht.

Wenn IndexedDB ausfällt, versucht die App lokalen Speicher mit Web Locks. Ohne beides zeigt sie einen Warnhinweis. Im reinen Arbeitsspeicher sind Tabs getrennt und Daten gehen beim Schließen verloren. Browserdaten können auch durch Speicherbereinigung, Privatmodus oder Platzmangel verschwinden. Sichere regelmäßig und vor jedem Umzug.

Unter **Daten und Sicherungen** lädt **Sicherung laden** den gesamten aktiven Bereich als JSON im Format `zeitbilanz/1` herunter. **Wiederherstellen** prüft die Sicherung vor der Bestätigung und ersetzt den Bereich inklusive Timer. Die letzten fünf vorherigen Stände bleiben im lokalen Verlauf, der selbst nicht exportiert wird. Eine wiederhergestellte laufende Uhr zählt ab dem ursprünglichen Start. Sicherungen und CSV-Dateien enthalten interne Daten im Klartext. Verwahre sie geschützt. Maximal 16 MB pro JSON-Datei, Kalenderjahre 1900 bis 2099. Uhr und Tagesgrenzen richten sich nach Systemzeit und aktueller Browserzeitzone.

### Aufgabenlotse

Unter **Aufgaben** importierst du eine Datei mit Vorschau. Bekannte IDs werden standardmäßig übersprungen. Du kannst sie ausdrücklich ersetzen. Doppelte IDs innerhalb einer Datei sind ungültig. Eine Aufgabe startet über **Start** die zugehörige Uhr. Projekt und Person werden über übereinstimmende Namen zugeordnet. Prüfe fehlende Zuordnungen vor dem Start. Nach der Arbeit wählst du **Abschließen**, dann **Exportieren** und lädst die JSON-Datei wieder in die andere Anwendung. Die Übergabe erfolgt ausschließlich per Datei.

```json
{"format":"arbeitsschritte/1","tasks":[{"id":"stabile-ID","title":"Probe","notes":"","due":"2027-01-19","priority":2,"durationMinutes":30,"assignee":"","project":"","done":false}]}
```

Nur id und title sind Pflicht. Das Datum ist lokal oder leer. Priorität 1 ist am höchsten, 4 am niedrigsten. Textfelder haben bis zu 240 Zeichen, Tags 500 und Notizen 50.000. Die Aufgabenübergabe enthält keine Zeiteinträge und Kostensätze.

### Optionale Browserfunktion

Über **Hilfe → Timerstatus freigeben** kann ein kompatibler Browser `zeitbilanz_timerstatus` mit dem leeren Objekt `{}` aufrufen. Das Werkzeug gibt ausschließlich bereit, läuft oder pausiert zurück. Die Freigabe endet bei Widerruf, Neuladen oder Bereichswechsel. Ohne Browserunterstützung bleibt die normale Uhr nutzbar. Es gibt keine automatische Verbindung zu einem KI-Dienst.

## Herkunft und Nutzungsrechte

Der Funktionsumfang orientiert sich an [Wispr Flow, Eintrag 10](https://wisprflow.ai/notetaker/best-productivity-apps-for-entrepreneurs). Fachlicher Abgleich mit der Toggl-Dokumentation zu [Zeiteinträgen](https://support.toggl.com/en-us/article/creating-a-time-entry-wg8nug/), [Sätzen](https://support.toggl.com/en-us/article/billable-rates-6jv44s/), [Festpreisen](https://support.toggl.com/en-us/article/fixed-fee-projects-kjn6me/) und [Rentabilität](https://support.toggl.com/en-us/article/profitability-report-hv3ikv/). Die oben beschriebene Festpreiszuordnung ist eine eigene Entscheidung. Technische Orientierung an [Chrome WebMCP](https://developer.chrome.com/docs/ai/webmcp/updates) und [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/).

Eigener HTML-, CSS-, SVG- und JavaScript-Code. Keine mitgelieferten Fremdbibliotheken, Schriften oder Bilddateien. Es wird keine öffentliche Lizenz erteilt. Die Testumgebung nutzt separat Playwright unter [Apache 2.0](https://github.com/microsoft/playwright/blob/main/LICENSE). Browser und Testwerkzeuge sind nicht Teil der App. Der GitHub-Link öffnet das private [Projekt](https://github.com/GodModeAI2025/zeitbilanz) nur auf Klick.
