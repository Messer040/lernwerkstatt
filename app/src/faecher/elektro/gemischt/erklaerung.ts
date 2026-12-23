// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Aufgeteilt: -ersatz, -zweig, -schalter (mit Spannungsteiler), -probe (Probetest). Helfer: -hilfe.
import type { SchrittMap } from '../../../core/erklaerung';
import { ERSATZ } from './erklaerung-ersatz';
import { PROBE } from './erklaerung-probe';
import { SCHALTER } from './erklaerung-schalter';
import { ZWEIG } from './erklaerung-zweig';
import { LEHRGANG } from './erklaerung-lehrgang';

export const SCHRITTE: SchrittMap = { ...ERSATZ, ...ZWEIG, ...SCHALTER, ...PROBE, ...LEHRGANG };
