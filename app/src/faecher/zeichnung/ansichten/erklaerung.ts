// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -projektion, -lesen, -besondere, -schnitt, -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { BESONDERE } from './erklaerung-besondere';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';
import { LESEN } from './erklaerung-lesen';
import { PROJEKTION } from './erklaerung-projektion';
import { SCHNITT } from './erklaerung-schnitt';

export const SCHRITTE: SchrittMap = { ...PROJEKTION, ...LESEN, ...BESONDERE, ...SCHNITT, ...KLAUSUR_SCHRITTE, ...ABWECHSLUNG_S };
