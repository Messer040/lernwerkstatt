// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -lesen, -eintragen (mit Zone), -fehler. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { EINTRAGEN } from './erklaerung-eintragen';
import { FEHLER } from './erklaerung-fehler';
import { LESEN } from './erklaerung-lesen';

export const SCHRITTE: SchrittMap = { ...LESEN, ...EINTRAGEN, ...FEHLER };
