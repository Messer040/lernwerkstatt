// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Teilen: -masse (z1–z19), -arten (z20–z34). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ARTEN_SCHRITTE } from './erklaerung-arten';
import { MASSE } from './erklaerung-masse';

export const SCHRITTE: SchrittMap = { ...MASSE, ...ARTEN_SCHRITTE };
