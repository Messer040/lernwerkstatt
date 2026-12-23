# Auftrag für die Agenten ab 23.12. (Kontrolle und Fertigbauen)
Zuerst lesen: `AUFTRAG.md` (dieser Ordner). Es gelten die Fach-, Text- und Bildregeln dort. Abweichend davon gilt ab heute:

## Arbeitsordner
- Nur im Worktree aus deinem Auftrag arbeiten (`W`, eigener Zweig, `node_modules` ist da). Privates Repo `/home/user/lernwerkstatt-unterlagen` nur lesen.
- Ändern nur in deinem Paket: `abwechslung*.ts`, `bilder-abwechslung.ts`, `abw-hilfe.ts`, Einbindung in `index.ts`, Buchtest deines Pakets. **Nie** `erklaerung*.ts` und `faecher/schritte.ts` (anderer Chat), `core/`, gemeinsame Dateien, `docs/`, `neu/`. Fehler dort nur melden.
- Commit nach jedem fertigen Kapitel, deutsche Nachricht, Schlusszeilen `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>` und `Claude-Session: https://claude.ai/code/session_01JnffE1WqWrPK54ivh3BZJ2`. Kein Push, kein Build, keine weiteren Agenten, keine Meldung an andere.
- 8 Agenten teilen 4 Kerne: höchstens 1 schwerer Prozess (vitest, tsc, bildcheck) gleichzeitig. Scheitert ein Test nur an der Zeit: einzeln wiederholen. Nur eigene Prozesse beenden.
- Hilfsskripte und Screenshots nur unter dem Scratchpad-Pfad aus deinem Auftrag.

## Kontrolle: jede neue Aufgabe wie ein kritischer Berufsschullehrer prüfen
1. Selbst lösen, nur aus dem Aufgabentext, unabhängig (Python), mit `asks` vergleichen. Text eindeutig und vollständig, auch bei extremen Zufallswerten? Verrät Text, Titel oder Bild die Lösung?
2. Jeden Tabellenbuch-Wert im Seitenbild nachschlagen, Normen und Begriffe im Normen-Auszug.
3. Fachlich richtig und realistisch? Fehlermeldungen, Tipps, Lösungsweg richtig? Auswahlfragen: genau eine Antwort richtig, gleich lang, richtige Stelle wechselt?
4. Jedes neue Bild und Lösungsbild bei 390 px als Screenshot ansehen (Norm, Kanten, Schraffur, Überlappung, abgeschnitten). HTML-Tabellen: am Handy nicht abgeschnitten?
5. Doppelt mit anderen Aufgaben des Kapitels, auch mit den seit gestern neuen (z. B. `lehrgang.ts`, `klausur.ts`)? Dann Situation oder Fragestellung ändern.
Echte Fehler direkt beheben. Keine Geschmacksänderungen, keine zusätzlichen Aufgaben.

## Tests am Schluss (alle grün, sonst melden mit Ausgabe)
In `W/app`: `npx tsc --noEmit`; `npx vitest run tests/aufgaben.test.ts -t "<Kapiteltitel>"` je Kapitel, einmal mit `LAEUFE=500`; der Buchtest des Pakets; `npx vitest run tests/formeln.test.ts tests/erst.test.ts tests/exakt.test.ts tests/zeichennorm.test.ts`; `npm run bildcheck -- --kapitel <ids>` und dasselbe mit `--zufall --seeds 1,2,3,4,5,6,7`.

## Schlussbericht (höchstens 25 Zeilen)
Behobene Fehler mit ID, Unsicheres und nicht Prüfbares ehrlich, Funde in fremden Dateien, Teststand, Commit-Hash.
