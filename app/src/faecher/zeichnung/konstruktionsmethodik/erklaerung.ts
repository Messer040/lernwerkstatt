// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -planen (Prozess, Planen), -suchen (intuitiv, systematisch), -bewerten (bewerten, ausarbeiten), -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { PLANEN } from './erklaerung-planen';
import { SUCHEN } from './erklaerung-suchen';
import { BEWERTEN } from './erklaerung-bewerten';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';

export const SCHRITTE: SchrittMap = { ...PLANEN, ...SUCHEN, ...BEWERTEN, ...KLAUSUR_SCHRITTE };
