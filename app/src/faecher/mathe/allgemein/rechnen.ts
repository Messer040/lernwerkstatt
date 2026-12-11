// Rechnen zum Kapitel «Allgemeine Berechnungen» (Paket P9). Quellen: Rechenbuch Metall S. 19–23, QN Koordinaten, Zeit- und Winkelberechnungen (BBZ BL).
// Alle Zeiten intern in Sekunden, alle Winkel in Grad (dezimal).
import { fmt } from '../../../core/zahl';

// ---------- Schlussrechnung ----------
/** Direkt proportional: E_w = A_w : A_m · E_m */
export const direkt = (Am: number, Aw: number, Em: number) => (Aw / Am) * Em;
/** Indirekt proportional: E_w = A_m · A_w : E_m */
export const indirekt = (Am: number, Aw: number, Em: number) => (Am * Aw) / Em;

// ---------- Prozentrechnung ----------
/** P_w = G_w : 100 % · P_s */
export const prozentwert = (Gw: number, Ps: number) => (Gw / 100) * Ps;
/** P_s = 100 % : G_w · P_w */
export const prozentsatz = (Gw: number, Pw: number) => (100 / Gw) * Pw;
/** G_w = 100 % : P_s · P_w */
export const grundwert = (Ps: number, Pw: number) => (100 / Ps) * Pw;

// ---------- Zeit ----------
export interface HMS { h: number; m: number; s: number }
/** Sekunden aus h, min, s. */
export const sek = (h: number, m = 0, s = 0) => h * 3600 + m * 60 + s;
/** Sekunden in h, min, s (ganze Sekunden, gerundet). */
export function hms(sekunden: number): HMS {
  const t = Math.round(sekunden);
  return { h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}
/** Dauer in Stunden (dezimal). */
export const stunden = (sekunden: number) => sekunden / 3600;
/** Dauer in Minuten (dezimal). */
export const minuten = (sekunden: number) => sekunden / 60;
/** Uhrzeit auf den Tag zurückführen (0 bis 24 h). */
export const tag = (sekunden: number) => ((sekunden % 86400) + 86400) % 86400;
/** «3 h 12 min 45 s», Teile mit 0 fallen weg (ausser alles 0). */
export function dauerText(sekunden: number): string {
  const { h, m, s } = hms(sekunden);
  const t = [h ? `${h} h` : '', m ? `${m} min` : '', s ? `${s} s` : ''].filter(Boolean).join(' ');
  return t || '0 s';
}
/** Uhrzeit wie in der QN: «12 Uhr 8 min 5 s». Ohne Sekunden: «7.15 Uhr». */
export function uhrText(sekunden: number, mitSek = true): string {
  const { h, m, s } = hms(tag(sekunden));
  return mitSek ? `${h} Uhr ${m} min ${s} s` : `${h}.${String(m).padStart(2, '0')} Uhr`;
}
/** Kurz für Bilder: «12:08:05» oder «7:15». */
export function uhrKurz(sekunden: number, mitSek = true): string {
  const { h, m, s } = hms(tag(sekunden));
  const z = (n: number) => String(n).padStart(2, '0');
  return mitSek ? `${h}:${z(m)}:${z(s)}` : `${h}:${z(m)}`;
}

// ---------- Winkel ----------
export interface GMS { g: number; m: number; s: number }
/** Dezimalgrad aus Grad, Minuten, Sekunden. */
export const grad = (g: number, m = 0, s = 0) => g + m / 60 + s / 3600;
/** Grad, Minuten, Sekunden (Sekunden gerundet auf st Stellen, mit Übertrag). */
export function gms(w: number, st = 0): GMS {
  const f = 10 ** st, t = Math.round(w * 3600 * f) / f;
  const g = Math.floor(t / 3600 + 1e-12), r = t - g * 3600, m = Math.floor(r / 60 + 1e-12);
  return { g, m, s: Math.round((r - m * 60) * f) / f };
}
/** «15° 42′ 36″», Minuten und Sekunden immer zweistellig. */
export function gmsText(w: number, st = 0): string {
  const { g, m, s } = gms(w, st);
  const z = (n: number) => String(n).padStart(2, '0');
  return `${g}° ${z(m)}′ ${s < 10 ? '0' : ''}${fmt(s, st)}″`;
}
/** Dritter Winkel im Dreieck. */
export const dritter = (a: number, b: number) => 180 - a - b;
/** Mittelpunktswinkel im regelmässigen n-Eck. */
export const mittelpunkt = (n: number) => 360 / n;
/** Eckenwinkel im regelmässigen n-Eck. */
export const ecke = (n: number) => 180 - 360 / n;
/** Winkel zwischen den Uhrzeigern (0 bis 180°). */
export function zeiger(h: number, m: number): number {
  const d = Math.abs((30 * (h % 12) + 0.5 * m) - 6 * m) % 360;
  return d > 180 ? 360 - d : d;
}
