// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Aufgeteilt nach Karten: erklaerung-leistung, -kreis, -eta (Wirkungsgrad, Kette, Kosten), -wahl (Auswahl, Prüfstand).
import type { SchrittMap } from '../../../core/erklaerung';
import { LEISTUNG } from './erklaerung-leistung';
import { KREIS } from './erklaerung-kreis';
import { ETA } from './erklaerung-eta';
import { KETTE } from './erklaerung-kette';
import { WAHL } from './erklaerung-wahl';

export const SCHRITTE: SchrittMap = { ...LEISTUNG, ...KREIS, ...ETA, ...KETTE, ...WAHL };
