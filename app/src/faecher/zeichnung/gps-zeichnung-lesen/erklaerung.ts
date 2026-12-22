// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';
import { LESEN } from './erklaerung-lesen';

export const SCHRITTE: SchrittMap = { ...LESEN, ...KLAUSUR_SCHRITTE };
