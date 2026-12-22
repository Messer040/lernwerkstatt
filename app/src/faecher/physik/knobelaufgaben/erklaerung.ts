// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { S_BAHN } from './erklaerung-bahn';
import { S_HEBEL } from './erklaerung-hebel';

export const SCHRITTE: SchrittMap = { ...S_HEBEL, ...S_BAHN };
