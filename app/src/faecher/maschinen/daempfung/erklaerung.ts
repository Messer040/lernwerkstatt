// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte: -grund (Dämpfungsarten, Gummi, Luft und Öl), -stoss (Stossdämpfer, Rechnen), -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { GRUND } from './erklaerung-grund';
import { STOSS } from './erklaerung-stoss';
import { KLAUSUR_S } from './erklaerung-klausur';

export const SCHRITTE: SchrittMap = { ...GRUND, ...STOSS, ...KLAUSUR_S, ...ABWECHSLUNG_S };
