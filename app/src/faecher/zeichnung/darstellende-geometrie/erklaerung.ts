// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { RAUM } from './erklaerung-raum';
import { ZYLINDER } from './erklaerung-zylinder';

export const SCHRITTE: SchrittMap = { ...ZYLINDER, ...RAUM };
