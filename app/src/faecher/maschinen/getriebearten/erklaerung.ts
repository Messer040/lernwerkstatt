// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -arten, -schalten, -planeten, -stufenlos, -bewegung, -klausur. Eigene Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ARTEN_SCHRITTE } from './erklaerung-arten';
import { PLANETEN_SCHRITTE } from './erklaerung-planeten';
import { SCHALT_SCHRITTE } from './erklaerung-schalten';
import { STUFENLOS_SCHRITTE } from './erklaerung-stufenlos';

export const SCHRITTE: SchrittMap = { ...ARTEN_SCHRITTE, ...SCHALT_SCHRITTE, ...PLANETEN_SCHRITTE, ...STUFENLOS_SCHRITTE };
