// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -darstellen, -grundlagen, -schrauben, -freistich, -bemassen, -baugruppe. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { BEMASSEN } from './erklaerung-bemassen';
import { BAUGRUPPE } from './erklaerung-baugruppe';
import { DARSTELLEN } from './erklaerung-darstellen';
import { FREISTICH } from './erklaerung-freistich';
import { GRUNDLAGEN } from './erklaerung-grundlagen';
import { SCHRAUBEN } from './erklaerung-schrauben';

/** Punkt nach einer Rechnung, wenn danach ein neuer Satz beginnt. */
const punkt = (map: SchrittMap): SchrittMap => Object.fromEntries(Object.entries(map).map(([id, e]) => [id, (p) => {
  const r = e(p);
  return { ...r, schritte: r.schritte.map((s) => ({ ...s, cap: s.cap.replace(/(<span class="eq">(?:[^<]|<(?!\/?span)[^>]*>|<span[^>]*>(?:[^<]|<(?!\/?span)[^>]*>)*<\/span>)*<\/span>) (?=[A-ZÄÖÜ]|[a-e]\) )/g, '$1. ') })) };
}]));

export const SCHRITTE: SchrittMap = punkt({ ...DARSTELLEN, ...GRUNDLAGEN, ...BEMASSEN, ...SCHRAUBEN, ...FREISTICH, ...BAUGRUPPE });
