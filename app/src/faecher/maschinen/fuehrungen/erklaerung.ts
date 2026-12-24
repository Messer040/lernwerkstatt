// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_SCHRITTE } from './erklaerung-abwechslung';
import { GRUND } from './erklaerung-grund';
import { PROBE } from './erklaerung-klausur';
import { WAELZ } from './erklaerung-waelz';

export const SCHRITTE: SchrittMap = { ...GRUND, ...WAELZ, ...PROBE, ...ABWECHSLUNG_SCHRITTE };
