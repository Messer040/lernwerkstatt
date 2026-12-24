// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { GRUND } from './erklaerung-grund';
import { PROBE } from './erklaerung-klausur';
import { WAELZ } from './erklaerung-waelz';

export const SCHRITTE: SchrittMap = { ...GRUND, ...WAELZ, ...PROBE };
