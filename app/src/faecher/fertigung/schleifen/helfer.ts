// Kleine Helfer für die Aufgaben zum Kapitel «Schleifen»: Zahlenfragen, Fehlwerte filtern, Tabellen im Text.
import type { Ask, Fehler, NumAsk } from '../../../core/types';
import { tolVon } from '../../../core/pruefen';
import { fmt } from '../../../core/zahl';

export const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
export const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
export const FK = (s: string) => `Fachkunde Metall S. ${s}`;

/** Zahlenantwort. Kleine Werte unter 1 zeigen mindestens 3 Stellen. */
export const num = (k: string, unit: string, val: number, d?: number, tol?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d: Math.abs(val) < 1 && d < 3 ? 3 : d } : {}), ...(tol ? { tol } : {}) });
export const fz = (x: number, d = 2) => fmt(x, Math.abs(x) < 1 && d < 3 ? 3 : d);
export const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
export const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
export const n0 = (x: number) => fmt(Math.round(x));
/** mm als Meter geschrieben. */
export const m = (dmm: number) => fmt(dmm / 1000, 5);

/** Fehlwerte ohne solche, die zu nahe am richtigen Wert liegen oder doppelt sind. */
export function ohneGleiche(asks: Ask[], liste: Fehler[]): Fehler[] {
  const raus: Fehler[] = [];
  for (const fe of liste) {
    const a = asks[fe.ask] as NumAsk;
    if (!a || !Number.isFinite(fe.v) || fe.v <= 1e-6) continue;
    if (Math.abs(fe.v - a.v) <= Math.abs(a.v) * tolVon(a) * 1.5 + 1e-9) continue;
    if (raus.some((x) => x.ask === fe.ask && Math.abs(x.v - fe.v) <= Math.abs(fe.v) * 0.03)) continue;
    raus.push(fe);
  }
  return raus;
}
export const tab = (kopf: string[], zeilen: (string | number)[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
