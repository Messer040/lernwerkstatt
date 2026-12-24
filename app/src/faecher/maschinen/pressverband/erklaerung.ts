// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -rechnen (Länge, Übermass, Fügetemperatur), -nieten (Herstellen, Nieten), -klausur. Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ABWECHSLUNG_S } from './erklaerung-abwechslung';
import { KLAUSUR_S } from './erklaerung-klausur';
import { NIETEN } from './erklaerung-nieten';
import { RECHNEN } from './erklaerung-rechnen';

export const SCHRITTE: SchrittMap = { ...RECHNEN, ...NIETEN, ...KLAUSUR_S, ...ABWECHSLUNG_S };
