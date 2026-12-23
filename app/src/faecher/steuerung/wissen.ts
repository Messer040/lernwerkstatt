// Wissensspeicher Steuerungstechnik («Nachschlagen»). Eigene Worte, nie Buchtext wörtlich (Paket P51, 11.12.2026; P52 Pneumatik 12.12.2026).
// Pro Kapitel eine Datei <kapitel>/extra.ts mit WISSEN; hier zusammengefasst. Spätere Kapitel (Grafcet) hier anhängen.
import type { Wissen } from '../../core/types';
import { WISSEN as W_LOGIK } from './logik/extra';
import { WISSEN as W_PNEU } from './pneumatik/extra';
import { WISSEN as W_GRAF } from './grafcet/extra';
import { WISSEN as W_PB } from './pneumatik-baukasten/extra';
import { WISSEN as W_EP } from './elektropneumatik/extra';
import { WISSEN as W_NV } from './niveausteuerung/extra';
import { WISSEN as W_SB } from './stoerungssuche/extra';
import { WISSEN as W_RS } from './relaissteuerung/extra';

export const WISSEN: Wissen[] = [...W_LOGIK, ...W_PNEU, ...W_GRAF, ...W_PB, ...W_EP, ...W_RS, ...W_NV, ...W_SB];
