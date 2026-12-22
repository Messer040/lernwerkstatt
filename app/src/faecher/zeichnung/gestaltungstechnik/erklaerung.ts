// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt (-guss, -umform, …). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { GUSS } from './erklaerung-guss';
import { UMFORM } from './erklaerung-umform';
import { SPANEND } from './erklaerung-spanend';

export const SCHRITTE: SchrittMap = { ...GUSS, ...UMFORM, ...SPANEND };
