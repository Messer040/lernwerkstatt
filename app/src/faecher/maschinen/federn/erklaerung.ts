// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { ARTEN } from './erklaerung-arten';
import { KLAUSUR } from './erklaerung-klausur';
import { PROBETEST } from './erklaerung-probetest';
import { RECHNEN } from './erklaerung-rechnen';

export const SCHRITTE: SchrittMap = { ...ARTEN, ...RECHNEN, ...PROBETEST, ...KLAUSUR, ...ABWECHSLUNG_S };
