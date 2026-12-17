// Rechnungen und Tabellenwerte zum Kapitel «Umformen und Schneiden» (Paket P47, 12.12.2026).
// Quellen: Fachkunde Metall (FK) S. 111–130; Tabellenbuch Metall (TB) S. 379–391; Rechenbuch Metall (RB) S. 239–251; Normen-Auszug (NA) S. 199–204.
// Nur Zahlenwerte, kein Buchtext. Einheiten wie im Buch: Längen in mm, Kräfte in N, Arbeit in N · m, Festigkeit in N/mm².
// Die gestreckte Länge (Zuschnitt beim Biegen) steht im Kapitel Physik › Biegen und wird hier nicht wiederholt.

// ---------- Biegen ----------

/** Mindestbiegeradius als Vielfaches der Blechdicke bzw. des Rohr-⌀ (FK S. 113, Tabelle 2). */
export const MIN_BIEGE_FK: { name: string; blech: number; rohr: number }[] = [
  { name: 'Stahl', blech: 1, rohr: 1.5 },
  { name: 'Kupfer', blech: 1.5, rohr: 1.5 },
  { name: 'Aluminium', blech: 2, rohr: 2.5 },
  { name: 'Cu-Zn-Legierung', blech: 2.5, rohr: 2 },
];

/** Kleinster zulässiger Biegehalbmesser für Kaltbiegen von Stahl (TB S. 386, DIN 6935-1). Dicke s bis … mm. */
export const DICKE_BIS = [1, 1.5, 2.5, 3, 4, 5, 6, 7, 8, 10];
export const MIN_BIEGE_STAHL: Record<string, { quer: number[]; laengs: number[] }> = {
  S235JR: { quer: [1, 1.6, 2.5, 3, 5, 6, 8, 10, 12, 16], laengs: [1, 1.6, 2.5, 3, 6, 8, 10, 12, 16, 20] },
  S275JR: { quer: [1.2, 2, 3, 4, 5, 8, 10, 12, 16, 20], laengs: [1.2, 2, 3, 4, 6, 10, 12, 16, 20, 25] },
  S355JR: { quer: [1.6, 2.5, 4, 5, 6, 8, 10, 12, 16, 20], laengs: [1.6, 2.5, 4, 5, 8, 10, 12, 16, 20, 25] },
};
/** Spalte der Dicke s (s bis 1 → 0, über 1 bis 1,5 → 1, …). */
export const dickeSpalte = (s: number) => DICKE_BIS.findIndex((b) => s <= b + 1e-9);
/** Mindestbiegeradius nach TB S. 386. Über 120° Biegewinkel gilt der nächsthöhere Tabellenwert (Fussnote). */
export function minBiegeStahl(w: string, s: number, laengs: boolean, alpha = 90): number {
  const reihe = laengs ? MIN_BIEGE_STAHL[w].laengs : MIN_BIEGE_STAHL[w].quer;
  const i = dickeSpalte(s);
  return reihe[Math.min(alpha > 120 ? i + 1 : i, reihe.length - 1)];
}

/** Rückfederungsfaktor k_R (TB S. 387; RB S. 245 hat dieselben Werte für DC04, DC01, X12CrNi18-8, CuZn33-R290, AlCuMg1). */
export const KR_VERH = [1, 1.6, 2.5, 4, 6.3, 10, 16, 25, 40, 63, 100];
export const KR: Record<string, (number | null)[]> = {
  DC04: [0.99, 0.99, 0.99, 0.98, 0.97, 0.97, 0.96, 0.94, 0.91, 0.87, 0.83],
  DC01: [0.99, 0.99, 0.99, 0.97, 0.96, 0.96, 0.93, 0.9, 0.85, 0.77, 0.66],
  'X12CrNi18-8': [0.99, 0.98, 0.97, 0.95, 0.93, 0.89, 0.84, 0.76, 0.63, null, null],
  'E-Cu-R200': [0.98, 0.97, 0.97, 0.96, 0.95, 0.93, 0.9, 0.85, 0.79, 0.72, 0.6],
  'CuZn33-R290': [0.97, 0.97, 0.96, 0.95, 0.94, 0.93, 0.89, 0.86, 0.83, 0.77, 0.73],
  'Al99,0': [0.99, 0.99, 0.99, 0.99, 0.98, 0.98, 0.97, 0.97, 0.96, 0.95, 0.93],
  AlCuMg1: [0.92, 0.9, 0.87, 0.84, 0.77, 0.67, 0.54, null, null, null, null],
  AlSiMgMn: [0.98, 0.98, 0.97, 0.96, 0.95, 0.93, 0.9, 0.86, 0.82, 0.76, 0.72],
};
/** k_R für ein Verhältnis r_2 : s, das genau in der Tabelle steht (sonst null). */
export const kr = (w: string, verh: number) => {
  const i = KR_VERH.findIndex((x) => Math.abs(x - verh) < 1e-9);
  return i < 0 ? null : KR[w][i];
};
/** Winkel am Werkzeug: α_1 = α_2 : k_R (FK S. 113, TB S. 387). */
export const winkelWerkzeug = (a2: number, kR: number) => a2 / kR;
/** Radius am Werkzeug: r_1 = k_R · (r_2 + 0,5 · s) − 0,5 · s. */
export const radiusWerkzeug = (r2: number, s: number, kR: number) => kR * (r2 + 0.5 * s) - 0.5 * s;
/** Rückfederungswinkel ε = α_1 − α_2 (RB S. 245). */
export const rueckWinkel = (a2: number, kR: number) => winkelWerkzeug(a2, kR) - a2;

// ---------- Tiefziehen ----------

/** Maximale Ziehverhältnisse ohne Zwischenglühen und R_m max (TB S. 391). */
export const ZIEH: { name: string; b1: number; b2: number; rm: number; art: 'stahl' | 'cu' | 'al' }[] = [
  { name: 'DC01', b1: 1.8, b2: 1.2, rm: 410, art: 'stahl' },
  { name: 'DC03', b1: 1.9, b2: 1.3, rm: 370, art: 'stahl' },
  { name: 'DC04', b1: 2.0, b2: 1.3, rm: 350, art: 'stahl' },
  { name: 'X10CrNi18-8', b1: 1.8, b2: 1.2, rm: 750, art: 'stahl' },
  { name: 'CuZn30-R280', b1: 2.1, b2: 1.3, rm: 270, art: 'cu' },
  { name: 'CuZn37-R290', b1: 2.1, b2: 1.4, rm: 300, art: 'cu' },
  { name: 'CuZn37-R460', b1: 1.9, b2: 1.2, rm: 410, art: 'cu' },
  { name: 'CuSn6-R340', b1: 1.5, b2: 1.2, rm: 350, art: 'cu' },
  { name: 'Al99,5 H111', b1: 2.1, b2: 1.6, rm: 95, art: 'al' },
  { name: 'AlMg1 H111', b1: 1.9, b2: 1.3, rm: 145, art: 'al' },
  { name: 'AlCu4Mg1 T4', b1: 2.0, b2: 1.5, rm: 425, art: 'al' },
  { name: 'AlSi1MgMn T6', b1: 2.1, b2: 1.4, rm: 310, art: 'al' },
];
export const ziehWerkstoff = (n: string) => ZIEH.find((z) => z.name === n)!;

/** Zuschnittdurchmesser Zylinder ohne Rand: D = √(d² + 4 · d · h) (TB S. 390, RB S. 247). */
export const zuschnitt = (d: number, h: number) => Math.sqrt(d * d + 4 * d * h);
/** Zylinder mit Rand: D = √(d_2² + 4 · d_1 · h), d_2 = Randdurchmesser (TB S. 390). */
export const zuschnittRand = (d1: number, h: number, d2: number) => Math.sqrt(d2 * d2 + 4 * d1 * h);
/** Halbkugel ohne Rand: D = √2 · d (TB S. 390). */
export const zuschnittKugel = (d: number) => Math.SQRT2 * d;
/** Halbkugel mit Rand: D = √(d_1² + d_2²) (TB S. 390). */
export const zuschnittKugelRand = (d1: number, d2: number) => Math.hypot(d1, d2);
/** Gestufter Zylinder ohne Rand: D = √(d_2² + 4 · (d_1 · h_1 + d_2 · h_2)) (TB S. 390). */
export const zuschnittStufe = (d1: number, h1: number, d2: number, h2: number) => Math.sqrt(d2 * d2 + 4 * (d1 * h1 + d2 * h2));
/** Kegeleinsatz: Boden d_1, Kegel bis d_3 (Höhe hk), Zylinder d_3 · h_2, Rand d_4 (RB S. 249 Nr. 9; Formeln TB S. 390 zusammengesetzt). */
export function zuschnittKegel(d1: number, d3: number, hk: number, h2: number, d4: number) {
  const l = Math.hypot(hk, (d3 - d1) / 2), dm = (d1 + d3) / 2;
  return { l, dm, D: Math.sqrt(d1 * d1 + 4 * dm * l + 4 * d3 * h2 + (d4 * d4 - d3 * d3)) };
}
/** Halbkreisbogen: Länge und Abstand des Linienschwerpunkts von der Sehne (TB S. 28): l = π · r, y = 2 · r : π. */
export const halbbogen = (r: number) => ({ l: Math.PI * r, y: (2 * r) / Math.PI });
/** Kräftemittelpunkt (Lage des Einspannzapfens): x = Σ(U · a) : ΣU (TB S. 383). */
export const kraefteMitte = (t: [number, number][]) => t.reduce((s, [u, a]) => s + u * a, 0) / t.reduce((s, [u]) => s + u, 0);
/** Grösste Höhe aus D und d: h = (D² − d²) : (4 · d). */
export const hoeheAus = (D: number, d: number) => (D * D - d * d) / (4 * d);

/**
 * Stempeldurchmesser der Züge (RB S. 248, TB S. 391): d_1 = D : β_1, dann d_n = d_(n−1) : β_2 (Weiterzug).
 * Liefert die Durchmesser bis zum ersten Zug, der d erreicht oder unterschreitet.
 */
export function zuege(D: number, d: number, b1: number, b2: number, max = 8): number[] {
  const out: number[] = [];
  let x = D / b1;
  out.push(x);
  while (x > d + 1e-9 && out.length < max) { x /= b2; out.push(x); }
  return out;
}
/** Ziehverhältnis β = D : d bzw. d_(n−1) : d_n. */
export const beta = (vor: number, nach: number) => vor / nach;

/** Werkstofffaktor k für den Ziehspalt (TB S. 390). */
export const K_SPALT = { stahl: 0.07, al: 0.02, ne: 0.04 } as const;
/** Ziehspalt w = s + k · √(10 · s) in mm. */
export const ziehspalt = (s: number, k: number) => s + k * Math.sqrt(10 * s);
/** Radius am Ziehring r_r = 0,035 · [50 + (D − d_st)] · √s in mm. */
export const ziehringRadius = (D: number, dst: number, s: number) => 0.035 * (50 + (D - dst)) * Math.sqrt(s);
/** Ziehringdurchmesser d_r = 2 · w + d_st. */
export const ziehringD = (w: number, dst: number) => 2 * w + dst;
/** Tiefziehkraft F_Z = π · (d_1 + s) · s · R_m · 1,2 · (β − 1) : (β_max − 1) in N (TB S. 391). */
export const tiefziehkraft = (d1: number, s: number, rm: number, b: number, bmax: number) => Math.PI * (d1 + s) * s * rm * 1.2 * ((b - 1) / (bmax - 1));
/** Auflagedurchmesser des Niederhalters d_N = d_1 + 2 · (r_r + w). */
export const niederhalterD = (d1: number, rr: number, w: number) => d1 + 2 * (rr + w);
/** Niederhalterkraft F_N = π/4 · (D² − d_N²) · p in N. */
export const niederhalterkraft = (D: number, dN: number, p: number) => (Math.PI / 4) * (D * D - dN * dN) * p;
/** Niederhalterdruck p in N/mm² (TB S. 391): Stahl 2,5; Cu-Legierungen 2,0 … 2,4; Al-Legierungen 1,2 … 1,5. */
export const P_NIEDER = { stahl: [2.5, 2.5], cu: [2.0, 2.4], al: [1.2, 1.5] } as const;

// ---------- Scherschneiden ----------

/** Maximale Scherfestigkeit τ_aB max ≈ 0,8 · R_m max (FK S. 123, TB S. 379). */
export const scherfest = (rmMax: number) => 0.8 * rmMax;
/** Scherfläche S = Schnittlänge · Blechdicke in mm². */
export const scherflaeche = (l: number, s: number) => l * s;
/** Schneidkraft F = S · τ_aB max in N. */
export const schneidkraft = (S: number, tau: number) => S * tau;
/** Schneidarbeit W = 2/3 · F · s in N · m (F in N, s in mm). */
export const schneidarbeit = (F: number, s: number) => ((2 / 3) * F * s) / 1000;
/** Arbeitsvermögen im Dauerhub W_D = F_n · H : 15 in N · m (F_n in kN, H in mm). */
export const arbeitDauer = (FnKN: number, H: number) => (FnKN * H) / 15;
/** Arbeitsvermögen im Einzelhub W_E = 2 · W_D. */
export const arbeitEinzel = (FnKN: number, H: number) => 2 * arbeitDauer(FnKN, H);
/** Zulässige Presskraft bei einstellbarem Hub F_zul = F_n · H : (4 · √(H_e · h − h²)) (TB S. 379). */
export const fZul = (Fn: number, H: number, He: number, h: number) => (Fn * H) / (4 * Math.sqrt(He * h - h * h));

/** Schneidspalt u in mm (TB S. 382; RB S. 239 gleich bis 3 mm). Zeilen = Blechdicke, Spalten = τ_aB bis 250 / 251…400 / 401…600 / über 600. */
export const SPALT_S: [number, number][] = [[0.4, 0.6], [0.7, 0.8], [0.9, 1], [1.5, 2], [2.5, 3], [3.5, 4]];
export const SPALT_TAU = ['bis 250', '251 … 400', '401 … 600', 'über 600'];
export const SPALT_MIT: number[][] = [
  [0.01, 0.015, 0.02, 0.025], [0.015, 0.02, 0.03, 0.04], [0.02, 0.03, 0.04, 0.05],
  [0.03, 0.05, 0.06, 0.08], [0.04, 0.07, 0.1, 0.12], [0.06, 0.09, 0.12, 0.16],
];
export const SPALT_OHNE: number[][] = [
  [0.015, 0.02, 0.025, 0.03], [0.025, 0.03, 0.04, 0.05], [0.03, 0.04, 0.05, 0.05],
  [0.05, 0.07, 0.09, 0.11], [0.08, 0.11, 0.14, 0.17], [0.11, 0.15, 0.19, 0.23],
];
export const tauSpalte = (tau: number) => (tau <= 250 ? 0 : tau <= 400 ? 1 : tau <= 600 ? 2 : 3);
export const dickeZeile = (s: number) => SPALT_S.findIndex(([a, b]) => s >= a - 1e-9 && s <= b + 1e-9);
/** Schneidspalt aus der Tabelle (−1, wenn die Dicke zwischen zwei Zeilen liegt). */
export function schneidspalt(s: number, tau: number, freiwinkel: boolean): number {
  const z = dickeZeile(s);
  if (z < 0) return -1;
  return (freiwinkel ? SPALT_MIT : SPALT_OHNE)[z][tauSpalte(tau)];
}
/** Lochen: Stempel = Sollmass, Schneidplatte D = d + 2 · u. Ausschneiden: Schneidplatte = Sollmass, Stempel d = D − 2 · u. */
export const plattenMass = (d: number, u: number) => d + 2 * u;
export const stempelMass = (D: number, u: number) => D - 2 * u;

// ---------- Streifen ----------

/** Steg- und Randbreite in mm für Streifenbreite bis 100 mm (TB S. 382, RB S. 241). Runde Werkstücke: Zeile «bis 10». */
export const STREIFEN_S = [0.1, 0.3, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0];
export const STREIFEN: { laenge: string; e: number[]; a: number[] }[] = [
  { laenge: 'bis 10 und runde', e: [0.8, 0.8, 0.8, 0.9, 1.0, 1.2, 1.3, 1.5, 1.6, 1.9, 2.1], a: [1.0, 0.9, 0.9, 0.9, 1.0, 1.2, 1.3, 1.5, 1.6, 1.9, 2.1] },
  { laenge: '11 … 50', e: [1.6, 1.2, 0.9, 1.0, 1.1, 1.4, 1.4, 1.6, 1.7, 2.0, 2.3], a: [1.9, 1.5, 1.0, 1.0, 1.1, 1.4, 1.4, 1.6, 1.7, 2.0, 2.3] },
  { laenge: '51 … 100', e: [1.8, 1.4, 1.0, 1.2, 1.3, 1.6, 1.6, 1.8, 1.9, 2.2, 2.5], a: [2.2, 1.7, 1.2, 1.2, 1.3, 1.6, 1.6, 1.8, 1.9, 2.2, 2.5] },
];
/** Streifenbreite B = b + 2 · a (TB) bzw. b + a_1 + a_2 (RB). */
export const streifenbreite = (b: number, a1: number, a2 = a1) => b + a1 + a2;
/** Streifenvorschub V = ℓ + e. */
export const vorschub = (l: number, e: number) => l + e;
/** Ausnutzungsgrad η = R · A : (V · B). */
export const ausnutzung = (R: number, A: number, V: number, B: number) => (R * A) / (V * B);
/** Reihenabstand zweireihig versetzt (gleichseitiges Dreieck, RB S. 243 Nr. 4): a_R = (d + e) · √3 : 2. */
export const reihenAbstand = (d: number, e: number) => ((d + e) * Math.sqrt(3)) / 2;

// ---------- Strahlschneiden ----------

/** Schneidzeit t = Schnittlänge : Schneidgeschwindigkeit in min (L in mm, v in mm/min). */
export const schneidzeit = (L: number, v: number) => L / v;

// ---------- Schnittqualität (ISO 9013, SN 214001), 17.12.2026 ----------
// NA S. 199–204 (Normen-Auszug), TB S. 405 (Tabellenbuch). Gerechnet wird nach TB, wo sich die Bücher widersprechen.

/** Rechtwinkligkeits- oder Neigungstoleranz u = c_0 + c_1 · a in mm, Bereiche 1–5 (NA Tab. 202/1). TB S. 405 hat nur 4 Bereiche: 1–3 gleich, TB-Bereich 4 = NA-Bereich 5. */
export const U_BEREICH: [number, number][] = [[0.05, 0.003], [0.15, 0.007], [0.4, 0.01], [0.8, 0.02], [1.2, 0.035]];
/** Gemittelte Rautiefe Rz5 = c_0 + c_1 · a in µm (a in mm), Bereiche 1–4 nach TB S. 405 (gerechnet wird damit). */
export const RZ_TB: [number, number][] = [[10, 0.6], [40, 0.8], [70, 1.2], [110, 1.8]];
/** Dieselbe Tabelle im Normen-Auszug (NA Tab. 202/2): Bereich 3 gleich, 1, 2 und 4 anders gedruckt. */
export const RZ_NA: [number, number][] = [[10, 0.06], [40, 0.08], [70, 1.2], [100, 1.8]];
/** u in mm für Bereich b (1–5) und Schnittdicke a in mm. */
export const uToleranz = (b: number, a: number) => U_BEREICH[b - 1][0] + U_BEREICH[b - 1][1] * a;
/** Rz5 in µm für Bereich b (1–4) und Schnittdicke a in mm (TB). */
export const rz5 = (b: number, a: number) => RZ_TB[b - 1][0] + RZ_TB[b - 1][1] * a;
/** Bester (kleinster) Bereich 1–5, den ein gemessenes u bei der Dicke a einhält; 6 = keiner. */
export const uBereich = (u: number, a: number) => { for (let b = 1; b <= 5; b++) if (u <= uToleranz(b, a) + 1e-9) return b; return 6; };

/** Grenzabmasse ± in mm für Nennmasse, Toleranzklasse 1 (NA Tab. 202/4; TB S. 405 gleich, dort nur 35 … 1000 mm). null = kein Wert. */
export const TK1_DICKE = [1, 3.15, 6.3, 10, 50, 100];
export const TK1_NENN = [3, 10, 35, 125, 315, 1000, 2000, 4000];
export const TK1: (number | null)[][] = [
  [0.04, 0.1, 0.1, 0.2, 0.2, 0.3, 0.3, 0.3],
  [0.1, 0.2, 0.2, 0.3, 0.3, 0.4, 0.4, 0.4],
  [0.3, 0.3, 0.4, 0.4, 0.5, 0.5, 0.5, 0.6],
  [null, 0.5, 0.6, 0.6, 0.7, 0.7, 0.7, 0.8],
  [null, 0.6, 0.7, 0.7, 0.8, 1.0, 1.6, 2.5],
  [null, null, 1.3, 1.3, 1.4, 1.7, 2.2, 3.1],
];
/** Spaltenindex (Nennmass) bzw. Zeilenindex (Dicke): erstes «bis»-Mass, das ≥ x ist. */
const bisIndex = (grenzen: number[], x: number) => grenzen.findIndex((g) => x <= g);
/** Grenzabmass ± für Dicke s und Nennmass L (Toleranzklasse 1). */
export const grenzTK1 = (s: number, L: number) => TK1[bisIndex(TK1_DICKE, s)][bisIndex(TK1_NENN, L)];

/** Qualitätsstufen beim Wasserstrahlschneiden (NA Tab. 201/1, SN 214001): Q → Ra (oberer Grenzwert, µm), Winkelfehler u, Eckfehler j, An-/Endschnitt t (mm). Q1: Werte «grösser als». */
export const Q_WASSER: Record<number, { ra: number; u: number; j: number; t: number }> = {
  5: { ra: 3.2, u: 0.05, j: 0.25, t: 0.1 },
  4: { ra: 6.3, u: 0.1, j: 0.7, t: 0.25 },
  3: { ra: 12.5, u: 0.2, j: 1.5, t: 0.5 },
  2: { ra: 25, u: 0.3, j: 3.0, t: 1.0 },
  1: { ra: 50, u: 0.3, j: 3.0, t: 1.0 },
};
