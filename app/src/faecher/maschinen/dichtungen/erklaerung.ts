// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Geteilt: -ruhend (di1–7), -bewegt (di8–17), -los (di18–21), -norm (di22–27), -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { BEWEGT_S } from './erklaerung-bewegt';
import { KLAUSUR_S } from './erklaerung-klausur';
import { OHNE } from './erklaerung-los';
import { NORM } from './erklaerung-norm';
import { RUHEND } from './erklaerung-ruhend';

export const SCHRITTE: SchrittMap = { ...RUHEND, ...BEWEGT_S, ...OHNE, ...NORM, ...KLAUSUR_S, ...ABWECHSLUNG_S };
