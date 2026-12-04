# 003 Buchwerte-Helfer `buch` in den Kern verschieben
Status: offen

**Ziel:** Die Funktion `buch(...)` gibt es mehrfach. Sie soll nur noch einmal existieren, in `app/src/core/zahl.ts`.

**Dateien:** `app/src/core/zahl.ts` und alle Dateien, die `function buch` enthalten. Finden mit:
`grep -rln "function buch" app/src`
(heute u. a. `elektro/reihenschaltung/aufgaben.ts`, `elektro/parallelschaltung/aufgaben.ts`, `physik/einfache-maschinen/aufgaben.ts`, `maschinen/zahnrad/aufgaben.ts`, `werkstoff/daten.ts`).

**Regel:**
1. Die Versionen vergleichen. Nur zusammenlegen, wenn sie gleich arbeiten. Sonst im Pull Request melden und nichts ändern.
2. `export function buch` in `core/zahl.ts` einfügen.
3. In den anderen Dateien die eigene Funktion löschen und `import { buch } from '…/core/zahl'` ergänzen.
4. Verhalten darf sich nicht ändern.

**Fertig, wenn:** `cd app && npm test && npm run build` ist grün. `grep -rn "function buch" app/src` findet nur noch `core/zahl.ts`.
