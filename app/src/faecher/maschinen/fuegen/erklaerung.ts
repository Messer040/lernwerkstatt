// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -verfahren, -schweissen, -naht, -gas, -loeten, -kleben, -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { GAS } from './erklaerung-gas';
import { KLEBEN } from './erklaerung-kleben';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';
import { LOETEN } from './erklaerung-loeten';
import { NAHT_SCHRITTE } from './erklaerung-naht';
import { SCHWEISSEN } from './erklaerung-schweissen';
import { VERFAHREN } from './erklaerung-verfahren';

export const SCHRITTE: SchrittMap = { ...VERFAHREN, ...SCHWEISSEN, ...NAHT_SCHRITTE, ...GAS, ...LOETEN, ...KLEBEN, ...KLAUSUR_SCHRITTE, ...ABWECHSLUNG_S };
