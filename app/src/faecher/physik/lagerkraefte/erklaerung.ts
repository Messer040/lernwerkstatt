// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Bausteine (Ersatzbild, Krafteck): erklaerung-bild.ts, Texte je Lernkarte in erklaerung-<karte>.ts.
import type { SchrittMap } from '../../../core/erklaerung';
import { S_EINE } from './erklaerung-eine';
import { S_KRAGARM } from './erklaerung-kragarm';
import { S_KRAN } from './erklaerung-kran';
import { S_REST } from './erklaerung-rest';
import { S_ZWEI } from './erklaerung-zwei';

export const SCHRITTE: SchrittMap = { ...S_ZWEI, ...S_KRAGARM, ...S_EINE, ...S_KRAN, ...S_REST };
