// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -begriffe (Abmasse, Istmass, ISO), -passung, -ketten, -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { BEGRIFFE } from './erklaerung-begriffe';
import { KETTEN } from './erklaerung-ketten';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';
import { PASSUNG } from './erklaerung-passung';

/** Punkt nach einer Rechnung, wenn danach ein neuer Satz beginnt. */
const punkt = (map: SchrittMap): SchrittMap => Object.fromEntries(Object.entries(map).map(([id, e]) => [id, (p) => {
  const r = e(p);
  return { ...r, schritte: r.schritte.map((s) => ({ ...s, cap: s.cap.replace(/<\/span><\/span> (?=[A-ZÄÖÜ]|[a-e]\) )/g, '</span></span>. ') })) };
}]));

export const SCHRITTE: SchrittMap = punkt({ ...BEGRIFFE, ...PASSUNG, ...KETTEN, ...KLAUSUR_SCHRITTE });
