# 004 Weisser Schriftrand (Halo) als Baustein
Status: offen

**Ziel:** In `app/src/faecher/physik/kraefte-zerlegen/bilder.ts` steht lokal `const HALO = {...}` (weisser Rand um Schrift auf Schraffur). Das soll ein gemeinsamer Baustein werden.

**Dateien:** `app/src/core/draw/svg.ts`, `app/src/faecher/physik/kraefte-zerlegen/bilder.ts`.

**Regel:**
1. In `svg.ts` `export const HALO = { stroke: '#fff', 'stroke-width': 3.5, 'paint-order': 'stroke' };` ergänzen (Werte genau übernehmen).
2. In `kraefte-zerlegen/bilder.ts` die lokale Konstante löschen und `HALO` aus `svg.ts` importieren.
3. Sonst nichts ändern. Bilder müssen gleich aussehen.

**Fertig, wenn:** `npm test && npm run build` grün. Kapitel Physik → Kräfte zerlegen sieht gleich aus wie vorher (Screenshot vorher/nachher).
