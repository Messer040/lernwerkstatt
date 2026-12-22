// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -begriffe, -arten (Rahmen, Reihenfolge), -freiheit (Freiheitsgrade, Bezugsstellen). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ARTEN } from './erklaerung-arten';
import { BEGRIFFE } from './erklaerung-begriffe';
import { FREIHEIT } from './erklaerung-freiheit';

export const SCHRITTE: SchrittMap = { ...BEGRIFFE, ...ARTEN, ...FREIHEIT };
