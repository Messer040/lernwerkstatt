// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { RECHNEN } from './erklaerung-rechnen';
import { WERKZEUG } from './erklaerung-werkzeug';
import { WINKEL } from './erklaerung-winkel';

export const SCHRITTE: SchrittMap = { ...RECHNEN, ...WINKEL, ...WERKZEUG, ...ABWECHSLUNG_S };
