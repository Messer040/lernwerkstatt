// Wissensspeicher Fertigungstechnik («Nachschlagen»). Eigene Worte, nie Buchtext wörtlich (Paket P42, 11.12.2026).
// Pro Kapitel eine Datei <kapitel>/extra.ts mit WISSEN; hier zusammengefasst. Spätere Kapitel hier anhängen.
import type { Wissen } from '../../core/types';
import { WISSEN as W_DREHEN } from './drehen/extra';
import { WISSEN as W_BOHREN } from './bohren/extra';
import { WISSEN as W_FRAESEN } from './fraesen/extra';
import { WISSEN as W_URFORMEN } from './urformen/extra';
import { WISSEN as W_UMFORMEN } from './umformen/extra';
import { WISSEN as W_CNC } from './cnc/extra';
import { WISSEN as W_SCHLEIFEN } from './schleifen/extra';

export const WISSEN: Wissen[] = [...W_DREHEN, ...W_BOHREN, ...W_FRAESEN, ...W_URFORMEN, ...W_UMFORMEN, ...W_CNC, ...W_SCHLEIFEN];
