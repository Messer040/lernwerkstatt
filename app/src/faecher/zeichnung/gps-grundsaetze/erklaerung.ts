// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -grund (Grundsätze I und II), -masse, -system, -huelle. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { GRUND } from './erklaerung-grund';
import { HUELLE } from './erklaerung-huelle';
import { MASSE } from './erklaerung-masse';
import { SYSTEM } from './erklaerung-system';

export const SCHRITTE: SchrittMap = { ...GRUND, ...MASSE, ...SYSTEM, ...HUELLE };
