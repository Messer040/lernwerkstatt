// Rechenkerne der Fall-Aufgaben (A13, 21.12.2026). Alle Resultate der Aufgaben kommen von hier.
// Tabellenwerte aus den Einzelkapiteln übernommen (gleiche Quelle, gleiche Werte):
//   Passfeder DIN 6885-1: welle-nabe/rechnen.ts (Tabellenbuch S. 253)
//   Drehmoment und Übersetzung: M = 9550 · P : n (P in kW, n in 1/min), M_2 = M_1 · i · η (Kapitel «Übersetzung»)
import { feder, nennlaenge, type Feder } from '../welle-nabe/rechnen';
import { fmt } from '../../../core/zahl';
import { fvErf, gewindeFuerFV, TAB, type TabGewinde } from '../schrauben/rechnen';

export const G9 = 9.81;

/** Drehmoment M in N·m aus P in kW und n in 1/min. */
export const moment = (P: number, n: number) => (9550 * P) / n;
/** Umfangskraft F_u = 2 · M : d (M in N·m, d in mm, Ergebnis in N). */
export const umfangskraft = (M: number, d: number) => (2 * M * 1000) / d;
/** Rillenkugellager Reihe 62 zur Bohrung d (ab 20 mm: Kennzahl = d : 5). */
export const lager62 = (d: number) => `62${String(d / 5).padStart(2, '0')}`;

// ---------- Fall 1: Antriebswelle mit Kettenrad ----------
export interface Antrieb { P: number; n: number; d: number; Re: number; v: number }

export function antriebK(p: Antrieb) {
  const f: Feder = feder(p.d);
  const M = moment(p.P, p.n);
  const Fu = umfangskraft(M, p.d);
  const pz = p.Re / p.v;
  const htr = f.h - f.t1;
  const ltr = Fu / (pz * htr);
  const lMin = ltr + f.b; // Form A: l = l_tr + b
  const l = nennlaenge(lMin, f);
  return { f, M, Fu, pz, htr, ltr, lMin, l, lager: lager62(p.d) };
}

/** «=», wenn die Rechnung mit den gezeigten gerundeten Zahlen genau das Resultat gibt, sonst «≈». `zahl` und `d` wie bei fmt(). */
export const gl = (gerundet: number, wert: number, d?: number) => (fmt(gerundet, d) === fmt(wert, d) ? '=' : '≈');
/** Auf d Stellen runden, wie angezeigt. */
export const rd = (x: number, d = 0) => Number(x.toFixed(d));

// ---------- Fall 2: Seilwinde ----------
export interface Winde { m: number; dT: number; v: number; z1: number; z2: number; eta: number }
/** Normleistungen von Drehstrommotoren in kW (Auswahl). */
export const MOTOREN = [0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11];

export function windeK(p: Winde) {
  const FG = p.m * G9; // N
  const MT = (FG * p.dT) / 2000; // N·m, d_T in mm
  const i = p.z2 / p.z1;
  const MM = MT / (i * p.eta);
  const nT = p.v / (Math.PI * (p.dT / 1000)); // v in m/min → 1/min
  const nM = nT * i;
  const PM = (MM * 2 * Math.PI * nM) / 60 / 1000; // kW
  const P2 = (FG * p.v) / 60 / 1000; // Hubleistung in kW
  const motor = MOTOREN.find((x) => x >= PM - 1e-9)!;
  const z = { MM: gl(rd(MT, 1) / (rd(i, 2) * p.eta), MM, 1), nM: gl(rd(nT, 1) * rd(i, 2), nM, 0) };
  return { FG, MT, i, MM, nT, nM, PM, P2, motor, z };
}

// ---------- Fall 3: Getriebewelle mit Stirnrad zwischen zwei Lagern ----------
// Zahnnormalkraft F_n = F_u : cos 20° wie im Kapitel «Kettenaufgaben» (Eingriffswinkel 20°).
// Lagerkräfte mit ΣM↻ = ΣM↺ (Schreibweise des Lehrers, Kapitel «Lagerkräfte»).
export interface Getriebe { P: number; n: number; mod: number; z: number; l: number; a: number }

export function getriebeK(p: Getriebe) {
  const M = moment(p.P, p.n);
  const d = p.mod * p.z;
  const Fu = umfangskraft(M, d);
  const Fn = Fu / Math.cos((20 * Math.PI) / 180);
  const FB = (Fn * p.a) / p.l;
  const FA = Fn - FB;
  const Mb = (FA * p.a) / 1000; // N·m
  // Zeichen «=» oder «≈» für die Rechnung mit den angezeigten Zahlen
  const re = p.l - p.a, z = {
    Fn: gl(rd(Fu) / Math.cos((20 * Math.PI) / 180), Fn, 0), FB: gl((rd(Fn) * p.a) / p.l, FB, 0), FA: gl(rd(Fn) - rd(FB), FA, 0),
    Mb: gl((rd(FA) * p.a) / 1000, Mb, 1), MbB: gl((rd(FB) * re) / 1000, Mb, 1),
  };
  return { M, d, Fu, Fn, FB, FA, Mb, z };
}

// ---------- Fall 4: Scheibenkupplung mit Schrauben (Reibschluss) ----------
// Wie Kapitel «Schrauben» (schrauben/rechnen.ts): F_V erf = ν · F_Q : μ (TB S. 230), F_V und M_A aus TB S. 232 (μ_G = 0,12).
export interface Kupplung { P: number; n: number; DL: number; zS: number; mu: number; nu: number }

export function kupplungK(p: Kupplung) {
  const M = moment(p.P, p.n);
  const FQ = umfangskraft(M, p.DL); // Querkraft am Lochkreis, alle Schrauben zusammen
  const FVges = fvErf(FQ, p.nu, p.mu);
  const FVje = FVges / p.zS;
  const g = gewindeFuerFV(FVje, '8.8') as TabGewinde | null;
  const t = g ? TAB[g]['8.8'] : null;
  const z = { FVges: gl((p.nu * rd(FQ)) / p.mu, FVges, 0), FVje: gl(rd(FVges) / p.zS, FVje, 0) };
  return { M, FQ, FVges, FVje, z, g, FV: t?.FV ?? 0, MA: t?.MA ?? 0 };
}
