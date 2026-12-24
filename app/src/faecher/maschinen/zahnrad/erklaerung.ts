// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Teilen: -masse (z1–z19), -arten (z20–z34), -schraeg (z35–z46), -kegel (z47–z52), -klausur (zk1–zk10). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_SCHRITTE } from './erklaerung-abwechslung';
import { ARTEN_SCHRITTE } from './erklaerung-arten';
import { KEGEL_SCHRITTE } from './erklaerung-kegel';
import { KLAUSUR_SCHRITTE } from './erklaerung-klausur';
import { MASSE } from './erklaerung-masse';
import { SCHRAEG } from './erklaerung-schraeg';

export const SCHRITTE: SchrittMap = { ...MASSE, ...ARTEN_SCHRITTE, ...SCHRAEG, ...KEGEL_SCHRITTE, ...KLAUSUR_SCHRITTE, ...ABWECHSLUNG_SCHRITTE };
