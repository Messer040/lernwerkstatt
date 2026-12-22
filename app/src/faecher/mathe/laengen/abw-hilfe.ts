// Kleine Helfer für «Abwechslung Runde 2» in den Geometrie-Kapiteln (22.12.2026).
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { alsHtml } from '../formelsatz';

export const PI = Math.PI, RAD = PI / 180;
/** Wert mit Einheit. */
export const u = (v: number, einheit: string, d = 2) => `${fmt(v, d)} ${einheit}`;
export const mm = (v: number, d = 2) => u(v, 'mm', d);
/** Rechenzeile: Bruch-Schreibweise links, Resultat fett. */
export const Z = (vor: string, gl: string, erg: string) => `${vor ? vor + ' ' : ''}${eq(alsHtml(gl))} = <b>${erg}</b>`;
/** Erste Zeile jedes Lösungswegs. */
export const OHNE = (...fs: string[]) => `Formel ohne Zahlen: ${fs.map((x) => eq(alsHtml(x))).join(' und ')}`;
export const SKIZZE = '<b>Mach zuerst eine Skizze.</b>';
export const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
/** Zufall so lange, bis die Bedingung stimmt. */
export function bis<P>(g: () => P, ok: (p: P) => boolean): P {
  for (let i = 0; i < 5000; i++) { const p = g(); if (ok(p)) return p; }
  throw new Error('keine passenden Werte');
}
