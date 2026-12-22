// Eigene Bild-Erklärungen im Prüfungsstil, eine pro Aufgabe. Anleitung und Muster: docs/BILD_ERKLAERUNG.md
// g1 bis g21 haben ihre Schritte direkt in aufgaben.ts.
import type { SchrittMap } from '../../../core/erklaerung';
import { TB_TEIL } from './erklaerung-tb';
import { RB_TEIL } from './erklaerung-rb';
import { ABW_TEIL } from './erklaerung-abwechslung';
import { LEITUNG_TEIL } from './erklaerung-leitung';

export const SCHRITTE: SchrittMap = { ...TB_TEIL, ...RB_TEIL, ...ABW_TEIL, ...LEITUNG_TEIL };
