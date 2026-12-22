// Rechnungen und Tabellenwerte zum Kapitel «Schleifen» (22.12.2026).
// Quellen: Rechenbuch Metall (RB) S. 225–228, 286; Tabellenbuch Metall (TB) S. 351–356; Fachkunde Metall (FK) S. 200–219.
// Nur Zahlenwerte, kein Buchtext. ACHTUNG Einheiten: v_c in m/s (Scheibe), v_w in m/min (Werkstück). Längen in mm, n in 1/min, t_h in min.
import { drehzahl, hauptzeit } from '../drehen/rechnen';

export { hauptzeit };

const RAD = Math.PI / 180;

// ---------- Tabellen ----------

/** Richtwerte v_c (m/s), v_w (m/min), q nach TB S. 351. */
export interface Richt { vc: number; vw: [number, number]; q: number }
export const RICHTWERTE: { stoff: string; plan: Richt; seite: Richt; aussen: Richt; innen: Richt }[] = [
  { stoff: 'Stahl', plan: { vc: 30, vw: [10, 35], q: 80 }, seite: { vc: 25, vw: [20, 25], q: 65 }, aussen: { vc: 35, vw: [12, 20], q: 130 }, innen: { vc: 25, vw: [16, 22], q: 80 } },
  { stoff: 'Gusseisen', plan: { vc: 25, vw: [10, 35], q: 70 }, seite: { vc: 25, vw: [20, 30], q: 60 }, aussen: { vc: 25, vw: [10, 18], q: 110 }, innen: { vc: 25, vw: [20, 25], q: 65 } },
  { stoff: 'Al-Legierungen', plan: { vc: 20, vw: [15, 40], q: 45 }, seite: { vc: 20, vw: [25, 45], q: 35 }, aussen: { vc: 20, vw: [20, 35], q: 45 }, innen: { vc: 18, vw: [30, 40], q: 30 } },
  { stoff: 'Cu-Legierungen', plan: { vc: 25, vw: [15, 40], q: 55 }, seite: { vc: 20, vw: [20, 40], q: 40 }, aussen: { vc: 30, vw: [15, 25], q: 90 }, innen: { vc: 25, vw: [25, 35], q: 50 } },
];

/** Schleifdaten für Stahl und Gusseisen, TB S. 351. */
export const STUFEN_SCHLEIFEN = [
  { name: 'Vorschleifen', aufmass: '0,5 … 0,2', koernung: '14 … 36', a: '0,1 … 0,02', rz: '25 … 6,3', rzVon: 6.3, rzBis: 25 },
  { name: 'Fertigschleifen', aufmass: '0,2 … 0,02', koernung: '46 … 60', a: '0,02 … 0,005', rz: '6,3 … 2,5', rzVon: 2.5, rzBis: 6.3 },
  { name: 'Feinschleifen', aufmass: '0,02 … 0,01', koernung: '80 … 220', a: '0,005 … 0,003', rz: '2,5 … 1', rzVon: 1, rzBis: 2.5 },
  { name: 'Feinstschleifen', aufmass: '0,01 … 0,005', koernung: '800 … 1200', a: '0,003 … 0,001', rz: '1 … 0,4', rzVon: 0.4, rzBis: 1 },
];

/** Farbstreifen, TB S. 351 (Einzelfarben): höchste zulässige Umfangsgeschwindigkeit in m/s. */
export const STREIFEN = [
  { farbe: 'blau', hex: '#1f5fbf', v: 50 }, { farbe: 'gelb', hex: '#f2c40f', v: 63 }, { farbe: 'rot', hex: '#cf2a2a', v: 80 }, { farbe: 'grün', hex: '#2b8a3e', v: 100 },
];
/** Schwächster Farbstreifen, der für v (m/s) noch reicht. */
export const streifenFuer = (v: number) => STREIFEN.findIndex((x) => x.v >= v);

/** Scheibenwahl Längsrundschleifen, TB S. 353: [Körnung, Härte] für Schruppen, Schlichten (Scheibe bis 500 / über 500 mm). */
export const WAHL_RUND: { stoff: string; mittel: string; schruppen: [number, string]; bis500: [number, string]; ueber500: [number, string] }[] = [
  { stoff: 'Stahl, ungehärtet', mittel: 'A', schruppen: [54, 'M…N'], bis500: [80, 'M…N'], ueber500: [60, 'L…M'] },
  { stoff: 'Stahl, gehärtet, legiert', mittel: 'A', schruppen: [46, 'L…M'], bis500: [80, 'K…L'], ueber500: [60, 'J…K'] },
  { stoff: 'Hartmetall, Keramik', mittel: 'C', schruppen: [60, 'K'], bis500: [80, 'K'], ueber500: [60, 'K'] },
  { stoff: 'Gusseisen', mittel: 'A, C', schruppen: [60, 'L'], bis500: [80, 'L'], ueber500: [60, 'L'] },
  { stoff: 'NE-Metalle (Al, Cu, CuZn)', mittel: 'C', schruppen: [46, 'K'], bis500: [60, 'K'], ueber500: [60, 'K'] },
];

/** Körnungsbereich nach TB S. 352. */
export const koernungsbereich = (F: number) => (F <= 24 ? 'grob' : F <= 60 ? 'mittel' : F <= 220 ? 'fein' : 'sehr fein');
/** Härtegrad-Bereich nach TB S. 352. */
export const haertebereich = (b: string) => ('ABCD'.includes(b) ? 'äusserst weich' : 'EFG'.includes(b) ? 'sehr weich' : 'HIJK'.includes(b) ? 'weich' : 'LMNO'.includes(b) ? 'mittel' : 'PQRS'.includes(b) ? 'hart' : 'TUVW'.includes(b) ? 'sehr hart' : 'äusserst hart');

/** Toleranzfeld h6: Mindestmass = Nennmass − T (mm), TB S. 110. */
export const h6 = (d: number) => (d <= 30 ? 0.013 : d <= 50 ? 0.016 : d <= 80 ? 0.019 : 0.022);
/** P6 für Bohrungen/Nuten über 18 bis 50 mm: oberes und unteres Abmass (mm), TB S. 110. */
export const p6 = (d: number): [number, number] => (d <= 30 ? [-0.018, -0.031] : [-0.021, -0.037]);

// ---------- Schnittdaten ----------

/** Schnittgeschwindigkeit der Scheibe in m/s: v_c = π · d_s · n_s. */
export const vcScheibe = (ds: number, ns: number) => (Math.PI * ds * ns) / 1000 / 60;
/** Drehzahl der Scheibe in 1/min aus v_c in m/s. */
export const nScheibe = (vc: number, ds: number) => (vc * 60 * 1000) / (Math.PI * ds);
/** Drehzahl des Werkstücks in 1/min aus v_w in m/min. */
export const nWerk = (vw: number, d1: number) => drehzahl(vw, d1);
/** Geschwindigkeitsverhältnis q = v_c : v_w (v_c in m/s, v_w in m/min). */
export const qVon = (vc: number, vw: number) => (vc * 60) / vw;
/** Werkstückgeschwindigkeit in m/min aus v_c (m/s) und q. */
export const vwAus = (vc: number, q: number) => (vc * 60) / q;

// ---------- Hauptnutzungszeit ----------

/** Teilung auf ganze Schnitte aufrunden (kleine Rechenfehler abfangen). */
export const auf = (x: number) => Math.ceil(x - 1e-6);
/** Anzahl Schnitte Rundschleifen: i = (d_1 − d) : (2 · a_p) + Ausfeuern. */
export const iRund = (d1: number, d: number, ap: number, ausfeuern = 2) => auf((d1 - d) / (2 * ap)) + ausfeuern;
/** Anzahl Schnitte Planschleifen: i = t : a_p + Ausfeuern. */
export const iPlan = (t: number, ap: number, ausfeuern = 2) => auf(t / ap) + ausfeuern;
/** Vorschubweg Längs-Rundschleifen und Schleifbreite B beim Planschleifen: gleiche Regel, l bzw. b minus 1/3 oder 2/3 der Scheibenbreite. */
export const wegScheibe = (l: number, bs: number, ansatz: boolean) => l - ((ansatz ? 2 : 1) / 3) * bs;
/** Vorschubweg Planschleifen: L = l + 2 · l_a. */
export const wegPlan = (l: number, la: number) => l + 2 * la;
/** Hubzahl n_H = v_w : L in 1/min (v_w in m/min, L in mm). */
export const hubzahl = (vw: number, L: number) => (vw * 1000) / L;
/** Hauptnutzungszeit Umfangs-Planschleifen: t_h = i : n_H · (B : f + 1). */
export const zeitPlan = (i: number, nH: number, B: number, f: number) => (i / nH) * (B / f + 1);

// ---------- Honen (TB S. 356) ----------
export const vcHonen = (vu: number, va: number) => Math.hypot(vu, va);
/** Überschneidungswinkel α in Grad: tan (α : 2) = v_a : v_u. */
export const alphaHonen = (vu: number, va: number) => (2 * Math.atan(va / vu)) / RAD;
/** Anlagefläche der Honsteine in cm² (b, l in mm). */
export const flaecheHonen = (n: number, b: number, l: number) => (n * b * l) / 100;
