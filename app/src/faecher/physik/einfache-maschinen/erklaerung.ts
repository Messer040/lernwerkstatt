// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { SCHRITTE_EBENE } from './erklaerung-ebene';
import { SCHRITTE_KEIL_ROLLEN } from './erklaerung-keil-rollen';

export const SCHRITTE: SchrittMap = { ...SCHRITTE_EBENE, ...SCHRITTE_KEIL_ROLLEN };
