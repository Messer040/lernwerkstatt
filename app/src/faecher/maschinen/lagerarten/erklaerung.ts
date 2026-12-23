// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { GRUND } from './erklaerung-grund';
import { SINNBILD } from './erklaerung-sinnbild';

export const SCHRITTE: SchrittMap = { ...GRUND, ...SINNBILD };
