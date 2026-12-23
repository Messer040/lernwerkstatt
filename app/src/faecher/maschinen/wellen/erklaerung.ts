// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { GRUND } from './erklaerung-grund';
import { ARTEN } from './erklaerung-arten';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';

export const SCHRITTE: SchrittMap = { ...GRUND, ...ARTEN, ...KLAUSUR_SCHRITTE };
