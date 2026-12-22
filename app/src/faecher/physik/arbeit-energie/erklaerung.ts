// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { SCHRITTE_ARBEIT } from './erklaerung-arbeit';
import { SCHRITTE_FEDER } from './erklaerung-feder';
import { SCHRITTE_ENERGIE } from './erklaerung-energie';
import { SCHRITTE_ERHALTUNG } from './erklaerung-erhaltung';
import { SCHRITTE_ERHALTUNG2 } from './erklaerung-erhaltung2';

export const SCHRITTE: SchrittMap = { ...SCHRITTE_ARBEIT, ...SCHRITTE_FEDER, ...SCHRITTE_ENERGIE, ...SCHRITTE_ERHALTUNG, ...SCHRITTE_ERHALTUNG2 };
