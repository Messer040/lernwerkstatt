// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Teilen: -masse (z1–z19), -arten (z20–z34), -schraeg (z35–z46), -kegel (z47–z52). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ARTEN_SCHRITTE } from './erklaerung-arten';
import { KEGEL_SCHRITTE } from './erklaerung-kegel';
import { MASSE } from './erklaerung-masse';
import { SCHRAEG } from './erklaerung-schraeg';

export const SCHRITTE: SchrittMap = { ...MASSE, ...ARTEN_SCHRITTE, ...SCHRAEG, ...KEGEL_SCHRITTE };
