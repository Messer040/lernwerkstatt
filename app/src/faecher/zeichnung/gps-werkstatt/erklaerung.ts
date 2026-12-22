// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { RAHMEN } from './erklaerung-rahmen';
import { ZEICHEN } from './erklaerung-setzen';

export const SCHRITTE: SchrittMap = { ...RAHMEN, ...ZEICHEN };
