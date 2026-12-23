// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Teil 1: p1–p23, Teil 2: p24–p48, Teil 3: p49–p56 und Probetest pt1–pt10. Zusätze zum Bild: erklaerung-bausteine.ts
import type { SchrittMap } from '../../../core/erklaerung';
import { TEIL1 } from './erklaerung-1';
import { TEIL2 } from './erklaerung-2';
import { TEIL3 } from './erklaerung-3';
import { LEHRGANG } from './erklaerung-lehrgang';

export const SCHRITTE: SchrittMap = { ...TEIL1, ...TEIL2, ...TEIL3, ...LEHRGANG };
