// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -ringsum, -indikator, -bereich. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { BEREICH } from './erklaerung-bereich';
import { INDIKATOR } from './erklaerung-indikator';
import { RING } from './erklaerung-ringsum';

export const SCHRITTE: SchrittMap = { ...RING, ...INDIKATOR, ...BEREICH };
