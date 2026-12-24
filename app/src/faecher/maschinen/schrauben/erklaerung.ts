// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { BEGRIFFE } from './erklaerung-begriffe';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';
import { REIBSCHLUSS } from './erklaerung-reibschluss';
import { RECHNEN } from './erklaerung-rechnen';
import { SICHERUNG } from './erklaerung-sicherung';

/** Sätze, die mit einer Rechnung enden, bekommen den Schlusspunkt (Schritt «Gegeben/Gesucht» nicht). */
const punkt = (m: SchrittMap): SchrittMap => Object.fromEntries(Object.entries(m).map(([id, fn]) => [id, (p: unknown) => {
  const e = fn(p);
  return { ...e, schritte: e.schritte.map((s, i) => (i === 0 || /[.!?»]$/.test(s.cap.replace(/<[^>]+>/g, '').trim()) ? s : { ...s, cap: `${s.cap}.` })) };
}]));

export const SCHRITTE: SchrittMap = punkt({ ...BEGRIFFE, ...RECHNEN, ...REIBSCHLUSS, ...SICHERUNG, ...KLAUSUR_SCHRITTE, ...ABWECHSLUNG_S });
