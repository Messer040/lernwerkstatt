// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt: -arten, -pruefen, -verfahren, -eingeschlossen. Zonen und Diagramme: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { ARTEN_SCHRITTE } from './erklaerung-arten';
import { punkt } from './erklaerung-bilder';
import { EINGESCHLOSSENE } from './erklaerung-eingeschlossen';
import { PRUEFEN } from './erklaerung-pruefen';
import { VERFAHREN } from './erklaerung-verfahren';

export const SCHRITTE: SchrittMap = punkt({ ...ARTEN_SCHRITTE, ...PRUEFEN, ...VERFAHREN, ...EINGESCHLOSSENE });
