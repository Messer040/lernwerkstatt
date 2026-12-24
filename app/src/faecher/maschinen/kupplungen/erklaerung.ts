// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Geteilt: -471 (Aufgabe 4.7.1 und Fachwörter), -grund, -schalt, -selbst, -rechnen, -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { S471 } from './erklaerung-471';
import { ABWECHSLUNG_SCHRITTE } from './erklaerung-abwechslung';
import { GRUND_SCHRITTE } from './erklaerung-grund';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';
import { RECHNEN } from './erklaerung-rechnen';
import { SCHALT } from './erklaerung-schalt';
import { SELBST } from './erklaerung-selbst';

/** Punkt nach einer Rechnung, wenn danach ein neuer Satz beginnt. */
const punkt = (map: SchrittMap): SchrittMap => Object.fromEntries(Object.entries(map).map(([id, e]) => [id, (p) => {
  const r = e(p);
  return { ...r, schritte: r.schritte.map((s) => ({ ...s, cap: s.cap.replace(/<\/span>(<\/span>)? (?=[A-ZÄÖÜ][a-zäöü]+ )/g, (x) => x.trimEnd() + '. ') })) };
}]));

export const SCHRITTE: SchrittMap = { ...S471, ...GRUND_SCHRITTE, ...SCHALT, ...SELBST, ...punkt(RECHNEN), ...KLAUSUR_SCHRITTE, ...ABWECHSLUNG_SCHRITTE };
