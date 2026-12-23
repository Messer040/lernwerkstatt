// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { TEIL_A } from './erklaerung-a';
import { TEIL_B } from './erklaerung-b';
import { TEIL_C } from './erklaerung-c';
import { LEHRGANG } from './erklaerung-lehrgang';

export const SCHRITTE: SchrittMap = { ...TEIL_A, ...TEIL_B, ...TEIL_C, ...LEHRGANG };
