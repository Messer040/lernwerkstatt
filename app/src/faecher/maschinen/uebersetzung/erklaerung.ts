// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { DREHSINN, EINSTUFIG } from './erklaerung-einstufig';
import { MEHRSTUFIG } from './erklaerung-mehrstufig';

export const SCHRITTE: SchrittMap = { ...EINSTUFIG, ...DREHSINN, ...MEHRSTUFIG };
