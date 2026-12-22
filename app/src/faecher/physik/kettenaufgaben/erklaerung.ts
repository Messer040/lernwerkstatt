// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { S_GRENZEN } from './erklaerung-grenzen';
import { S_KETTE } from './erklaerung-kette';

export const SCHRITTE: SchrittMap = { ...S_KETTE, ...S_GRENZEN };
