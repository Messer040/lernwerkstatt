// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { KENNGROESSEN } from './erklaerung-kenngroessen';
import { REGELN } from './erklaerung-regeln';
import { SYMBOLE } from './erklaerung-symbole';

export const SCHRITTE: SchrittMap = { ...SYMBOLE, ...KENNGROESSEN, ...REGELN };
