// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Texte nach Karten geteilt (-guss, -umform, …). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { GUSS } from './erklaerung-guss';
import { UMFORM } from './erklaerung-umform';
import { SPANEND } from './erklaerung-spanend';
import { KERB } from './erklaerung-kerb';
import { ELEMENTE } from './erklaerung-elemente';
import { FUEGEN } from './erklaerung-fuegen';
import { MONTAGE } from './erklaerung-montage';
import { REGELN } from './erklaerung-regeln';
import { KLAUSUR } from './erklaerung-klausur';

export const SCHRITTE: SchrittMap = { ...GUSS, ...UMFORM, ...SPANEND, ...KERB, ...ELEMENTE, ...FUEGEN, ...MONTAGE, ...REGELN, ...KLAUSUR };
