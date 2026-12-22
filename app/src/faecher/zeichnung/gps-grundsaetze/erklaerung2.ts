// Bild-Erklärung «GPS vertieft» (gps2), Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -rang, -mod, -winkel (mit Abständen), -rest (Material, Allgemeines). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { MODI } from './erklaerung2-mod';
import { RANG } from './erklaerung2-rang';
import { REST } from './erklaerung2-rest';
import { WINKEL } from './erklaerung2-winkel';

/** Punkt nach einer Formelzeile, wenn danach ein neuer Satz beginnt. */
const punkt = (map: SchrittMap): SchrittMap => Object.fromEntries(Object.entries(map).map(([id, e]) => [id, (p) => {
  const r = e(p);
  return { ...r, schritte: r.schritte.map((s) => ({ ...s, cap: s.cap.replace(/<\/span><\/span> (?=[A-ZÄÖÜ]|[a-e]\) )/g, '</span></span>. ') })) };
}]));

export const SCHRITTE: SchrittMap = punkt({ ...RANG, ...MODI, ...WINKEL, ...REST });
