// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -darstellen, -grundlagen, -schrauben, -freistich, -bemassen. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { DARSTELLEN } from './erklaerung-darstellen';
import { GRUNDLAGEN } from './erklaerung-grundlagen';

/** Punkt nach einer Rechnung, wenn danach ein neuer Satz beginnt. */
const punkt = (map: SchrittMap): SchrittMap => Object.fromEntries(Object.entries(map).map(([id, e]) => [id, (p) => {
  const r = e(p);
  return { ...r, schritte: r.schritte.map((s) => ({ ...s, cap: s.cap.replace(/<\/(b|span)><\/span> (?=[A-ZÄÖÜ]|[a-e]\) )/g, '</$1></span>. ') })) };
}]));

export const SCHRITTE: SchrittMap = punkt({ ...DARSTELLEN, ...GRUNDLAGEN });
