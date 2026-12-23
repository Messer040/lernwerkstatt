// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -projektion, -lesen, -besondere, -schnitt, -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { LESEN } from './erklaerung-lesen';
import { PROJEKTION } from './erklaerung-projektion';

export const SCHRITTE: SchrittMap = { ...PROJEKTION, ...LESEN };
