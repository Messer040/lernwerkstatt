# 006 Lernkarten: Feld «hilfreich» anzeigen
Status: offen

**Ziel:** Lernkarten haben ein Feld `hilfreich: ['id', …]` (z. B. `werkstoff/korrosion/index.ts`). Es wird nicht angezeigt. Unter dem Ziel der Lernkarte soll stehen: «Hilfreich vorher: <Titel der Karte>» als Link.

**Dateien:** die Seite, die Lernkarten mit `ziel` anzeigt. Finden mit `grep -rn "\.ziel" app/src/core`.

**Regel:**
- Titel der verlinkten Karte aus derselben Liste holen (gleiche `id`).
- Link auf dieselbe Route wie beim Antippen dieser Karte.
- Fehlt eine id: nichts anzeigen, kein Fehler.
- Schrift und Farbe wie vorhandene Nebentexte. Am Handy (390 px) darf nichts überlappen.

**Fertig, wenn:** `npm test && npm run build` grün. Screenshot Werkstoff → Korrosion bei 390 px.
