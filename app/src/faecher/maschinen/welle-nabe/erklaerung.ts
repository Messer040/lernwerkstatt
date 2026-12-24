// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { ARTEN } from './erklaerung-arten';
import { KLAUSUREN } from './erklaerung-klausur';
import { PASSFEDER } from './erklaerung-passfeder';
import { STIFTE } from './erklaerung-stifte';

export const SCHRITTE: SchrittMap = { ...ARTEN, ...PASSFEDER, ...STIFTE, ...KLAUSUREN, ...ABWECHSLUNG_S };
