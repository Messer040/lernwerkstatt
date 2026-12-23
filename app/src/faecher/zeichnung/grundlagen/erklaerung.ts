// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -normung, -formate, -massstab, -linien, -schrift, -normzahlen. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { FORMATE_S } from './erklaerung-formate';
import { MASSSTAB_S } from './erklaerung-massstab';
import { NORMUNG } from './erklaerung-normung';

export const SCHRITTE: SchrittMap = { ...NORMUNG, ...FORMATE_S, ...MASSSTAB_S };
