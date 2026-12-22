// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte: -pflicht (mx1–mx5, Ⓜ), -zusatz (mx6–mx9). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { PFLICHT } from './erklaerung-pflicht';
import { ZUSATZ } from './erklaerung-zusatz';

export const SCHRITTE: SchrittMap = { ...PFLICHT, ...ZUSATZ };
