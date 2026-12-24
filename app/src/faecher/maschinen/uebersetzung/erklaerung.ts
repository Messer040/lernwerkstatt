// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_SCHRITTE } from './erklaerung-abwechslung';
import { ANDERE } from './erklaerung-andere';
import { DREHSINN, EINSTUFIG } from './erklaerung-einstufig';
import { MEHRSTUFIG } from './erklaerung-mehrstufig';
import { MOMENT } from './erklaerung-moment';

export const SCHRITTE: SchrittMap = { ...EINSTUFIG, ...DREHSINN, ...MEHRSTUFIG, ...MOMENT, ...ANDERE, ...ABWECHSLUNG_SCHRITTE };
