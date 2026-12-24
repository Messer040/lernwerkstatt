// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Themen geteilt: -riemen, -rechnen, -kette, -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_SCHRITTE } from './erklaerung-abwechslung';
import { KETTE } from './erklaerung-kette';
import { KLAUSUR } from './erklaerung-klausur';
import { RECHNEN } from './erklaerung-rechnen';
import { RIEMEN } from './erklaerung-riemen';

export const SCHRITTE: SchrittMap = { ...RIEMEN, ...RECHNEN, ...KETTE, ...KLAUSUR, ...ABWECHSLUNG_SCHRITTE };
