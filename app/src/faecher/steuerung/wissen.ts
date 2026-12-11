// Wissensspeicher Steuerungstechnik («Nachschlagen»). Eigene Worte, nie Buchtext wörtlich (Paket P51, 11.12.2026).
// Pro Kapitel eine Datei <kapitel>/extra.ts mit WISSEN; hier zusammengefasst. Spätere Kapitel (Pneumatik, Grafcet) hier anhängen.
import type { Wissen } from '../../core/types';
import { WISSEN as W_LOGIK } from './logik/extra';

export const WISSEN: Wissen[] = [...W_LOGIK];
