# 005 Antworten in fz1–fz14 gleich lang machen
Status: offen

**Ziel:** In den Aufgaben fz1–fz14 (Form und Lage, Zeichnungen) ist die richtige Antwort oft die längste. Das verrät die Lösung.

**Datei finden:** `grep -rn "fz1" app/src` (Aufgabendatei im Fach Zeichnung).

**Regel (aus CLAUDE.md, «Regel für Antworten»):**
- Alle Antworten einer Frage etwa gleich lang und gleich genau (höchstens etwa ±20 % Zeichen).
- Lieber die falschen Antworten genauer machen als die richtige kürzen.
- Falsche Antworten bleiben **falsch**, aber nahe verwandt (gleiche Familie).
- Keine Normnummern nur bei einer Antwort.
- Inhalt der richtigen Antwort nicht ändern. Keine neuen Fachaussagen erfinden. Im Zweifel die Frage auslassen und im Pull Request nennen.
- Schweizer Schreibweise: ss statt ß.

**Fertig, wenn:** `npm test` grün. Im Pull Request eine Tabelle: Aufgabe, alte Antworten, neue Antworten. Claude prüft jede Zeile fachlich.
