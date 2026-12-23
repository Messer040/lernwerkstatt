// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { GRUND } from './erklaerung-grund';
import { SINNBILD } from './erklaerung-sinnbild';
import { MW } from './erklaerung-mw';
import { ABGLEICH } from './erklaerung-abgleich';
import { TRAINING } from './erklaerung-training';
import { KLAUSURTEIL } from './erklaerung-klausur';

export const SCHRITTE: SchrittMap = { ...GRUND, ...SINNBILD, ...MW, ...ABGLEICH, ...TRAINING, ...KLAUSURTEIL };
