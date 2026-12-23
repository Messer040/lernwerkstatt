// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Teile: -richtung (ro1–ro5), -profil-lauf (ro6–ro10). Zonenbilder: geometrische-tolerierung/erklaerung-bilder.ts
import type { SchrittMap } from '../../../core/erklaerung';
import { punkt } from '../geometrische-tolerierung/erklaerung-bilder';
import { PROFIL_LAUF } from './erklaerung-profil-lauf';
import { RICHTUNG } from './erklaerung-richtung';

export const SCHRITTE: SchrittMap = punkt({ ...RICHTUNG, ...PROFIL_LAUF });
