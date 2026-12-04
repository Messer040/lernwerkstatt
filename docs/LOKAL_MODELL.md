# Arbeit mit einem lokalen Modell (Plan, 04.12.2026)

Ziel: Ein Kollege von Elias erledigt einfache Aufgaben mit seinem lokalen Sprachmodell (eigene GPU).
Claude plant, schreibt die Aufträge und kontrolliert. Elias entscheidet und führt zusammen.

## Rollen
| Wer | Macht was |
|---|---|
| **Elias** | Gibt Aufträge frei, testet am Handy, klickt «Merge». |
| **Claude** | Schreibt Aufträge als GitHub-Issues, prüft jeden Pull Request, plant. |
| **Kollege + lokales Modell** | Holt ein Issue, arbeitet auf einem eigenen Branch, öffnet einen Pull Request. |

## Regeln (wichtig)
1. Der Kollege bekommt **nur** Zugriff auf `Messer040/lernwerkstatt` (öffentlich).
   **Warnung:** Nie Zugriff auf `lernwerkstatt-unterlagen` geben. Dort liegen Noten und Buchseiten. Sonst sieht er private Daten und Buchinhalte.
2. Niemand pusht direkt auf `main`. Jede Änderung kommt als Pull Request.
3. Ein Pull Request = ein Issue. Klein halten (unter etwa 200 geänderten Zeilen).
4. `cd app && npm test && npm run build` muss grün sein. GitHub prüft das automatisch (siehe Schritt 3).
5. Der Ordner `neu/` (Build) wird im Pull Request **nicht** mitgeschickt. Den Build macht Claude nach dem Merge. So gibt es keine Konflikte.
6. Nur Issues mit dem Label **`lokal`** sind für das lokale Modell gedacht.

## Was das lokale Modell machen darf
- Mechanische Änderungen mit klarer Regel (Schrift grösser, Texte kürzen, Antworten gleich lang).
- Neue Varianten nach einer fertigen Vorlage (gleiche Rechnung, andere Werte).
- Tests ergänzen.

## Was es nicht machen darf
- Neue Kapitel, neue Zeichnungen, neue Physik-Lösungswege.
- Themen der «Heiligen Bibliothek» (siehe CLAUDE.md): Schweissen, Gewinde, Zahnräder, Lager usw.
- Tabellenwerte aus Büchern eintragen (die Buchseiten sind privat).

## Einrichten (einmalig)

### Schritt 1: Zugriff (Elias)
1. GitHub → Repo `lernwerkstatt` → Settings → Collaborators → «Add people» → Benutzername des Kollegen.
2. Der Kollege nimmt die Einladung per E-Mail an.

### Schritt 2: `main` schützen (Elias)
1. Settings → Branches → «Add branch protection rule» (oder «Rulesets»).
2. Branch: `main`. Häkchen bei «Require a pull request before merging» und «Require status checks to pass».

### Schritt 3: Automatische Prüfung (schon vorhanden)
`.github/workflows/pruefen.yml` läuft bei jedem Pull Request (Typen, Tests, Build).
Grün = darf geprüft werden. Rot = zurück an den Kollegen.

### Schritt 4: Werkzeug beim Kollegen
1. **Ollama** installieren (startet lokale Modelle).
2. Ein aktuelles **Code-Modell** laden, das in seinen GPU-Speicher passt. Faustregel: 12 GB → Modell um 7–8 Mrd. Parameter; 16–24 GB → 14–32 Mrd. Grösser = weniger Fehler.
3. **Aider** installieren (arbeitet im Terminal direkt mit Git, ändert Dateien, kann Tests starten).
4. Node.js installieren, Repo klonen, einmal `cd app && npm install`.

## Ablauf pro Auftrag
1. Claude schreibt ein Issue mit Label `lokal`: Ziel, Dateien, genaue Regel, «fertig, wenn …».
2. Kollege: `git checkout -b lokal/<issue-nummer>`.
3. Kollege startet Aider mit genau den Dateien aus dem Issue und gibt den Issue-Text als Auftrag.
4. Kollege lässt `npm test` laufen und schaut das Resultat im Browser an (`npm run dev`).
5. Pull Request öffnen, im Text «Closes #<nummer>».
6. Claude prüft den Diff. Elias schaut am Handy und klickt «Merge».

## Vorlage für ein Issue
```
Titel: [lokal] <kurz>
Ziel: <ein Satz>
Dateien: <genaue Pfade>
Regel: <was genau ändern, mit Beispiel vorher → nachher>
Nicht ändern: <was tabu ist>
Fertig, wenn: npm test grün; <prüfbare Bedingung>
```

## Aufträge
GitHub-Issues gehen aus dieser Sitzung nicht (keine API). Darum liegen die Aufträge als Dateien in `docs/auftraege/` (Liste im README dort). Später können sie zu Issues werden.

## Weitere Kandidaten
- Antworten in fz1–fz14 gleich lang machen (Regel aus CLAUDE.md «Regel für Antworten»).
- Weitere S-Punkte aus `docs/VERBESSERUNGEN.md`, die nur Text oder Grössen ändern.
