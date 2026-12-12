// Rechnen an Welle-Nabe-Verbindungen und Stiften (Buchpaket P36, 11.12.2026).
// Alle Resultate der Aufgaben kommen von hier (geprüft in tests/welle-nabe-buch.test.ts).
// Formelzeichen wie Rechenbuch Metall S. 181 und Tabellenbuch S. 233:
//   M_t Drehmoment, F_u Umfangskraft am Fugendurchmesser, d_1 Wellendurchmesser = Fugendurchmesser,
//   b, h Breite und Höhe der Passfeder, t_1 Wellennuttiefe, t_2 Nabennuttiefe, l Länge, l_tr tragende Länge,
//   h_tr tragende Höhe (Nabe h − t_1, Welle t_1), p_vorh vorhandene, p_zul zulässige Flächenpressung, v Sicherheitszahl.
// Stifte wie Fachkunde Metall S. 438–439 und Tabellenbuch S. 44: τ_a = F : S, S Stiftquerschnitt, n Anzahl Querschnitte.

/** Eine Zeile der Passfedertabelle (Tabellenbuch S. 253, DIN 6885-1, hohe Form). Wellendurchmesser über `von` bis `bis`. */
export interface Feder { von: number; bis: number; b: number; h: number; t1: number; t2: number; lMin: number; lMax: number }

export const PASSFEDERN: Feder[] = [
  { von: 6, bis: 8, b: 2, h: 2, t1: 1.2, t2: 1, lMin: 6, lMax: 20 },
  { von: 8, bis: 10, b: 3, h: 3, t1: 1.8, t2: 1.4, lMin: 6, lMax: 36 },
  { von: 10, bis: 12, b: 4, h: 4, t1: 2.5, t2: 1.8, lMin: 8, lMax: 45 },
  { von: 12, bis: 17, b: 5, h: 5, t1: 3, t2: 2.3, lMin: 10, lMax: 56 },
  { von: 17, bis: 22, b: 6, h: 6, t1: 3.5, t2: 2.8, lMin: 14, lMax: 70 },
  { von: 22, bis: 30, b: 8, h: 7, t1: 4, t2: 3.3, lMin: 18, lMax: 90 },
  { von: 30, bis: 38, b: 10, h: 8, t1: 5, t2: 3.3, lMin: 22, lMax: 110 },
  { von: 38, bis: 44, b: 12, h: 8, t1: 5, t2: 3.3, lMin: 28, lMax: 140 },
  { von: 44, bis: 50, b: 14, h: 9, t1: 5.5, t2: 3.8, lMin: 36, lMax: 160 },
  { von: 50, bis: 58, b: 16, h: 10, t1: 6, t2: 4.3, lMin: 45, lMax: 180 },
  { von: 58, bis: 65, b: 18, h: 11, t1: 7, t2: 4.4, lMin: 50, lMax: 200 },
  { von: 65, bis: 75, b: 20, h: 12, t1: 7.5, t2: 4.9, lMin: 56, lMax: 220 },
  { von: 75, bis: 85, b: 22, h: 14, t1: 9, t2: 5.4, lMin: 63, lMax: 250 },
  { von: 85, bis: 95, b: 25, h: 14, t1: 9, t2: 5.4, lMin: 70, lMax: 280 },
  { von: 95, bis: 110, b: 28, h: 16, t1: 10, t2: 6.4, lMin: 80, lMax: 320 },
  { von: 110, bis: 130, b: 32, h: 18, t1: 11, t2: 7.4, lMin: 90, lMax: 360 },
];

/** Nennlängen der Passfedern (Tabellenbuch S. 253). */
export const NENNLAENGEN = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200, 220, 250, 280, 320];

/** Passfeder zum Wellendurchmesser d_1 (über … bis). */
export function feder(d1: number): Feder {
  const f = PASSFEDERN.find((z) => d1 > z.von && d1 <= z.bis);
  if (!f) throw new Error(`keine Passfeder für d1 = ${d1}`);
  return f;
}
/** Passfeder nach Breite b (für Bezeichnungen wie 12 × 8). */
export const federB = (b: number) => PASSFEDERN.find((z) => z.b === b)!;

export type Form = 'A' | 'B' | 'C';
/** Tragende Länge: Form A und C mit runden Stirnflächen l_tr = l − b, Form B gerade l_tr = l (RB S. 181, Bild 1). */
export const ltr = (form: Form, l: number, b: number) => (form === 'B' ? l : l - b);
/** Tragende Höhe in der Nabe: h_tr = h − t_1. */
export const htrNabe = (h: number, t1: number) => h - t1;
/** Umfangskraft am Fugendurchmesser: F_u = M_t · 2 : d_1 (M_t in N·m, d_1 in mm, Ergebnis in N). */
export const fu = (Mt: number, d1: number) => (2 * Mt * 1000) / d1;
/** Vorhandene Flächenpressung p_vorh = F_u : (h_tr · l_tr) in N/mm². */
export const pvorh = (Fu: number, htr: number, l: number) => Fu / (htr * l);
/** Zulässige Flächenpressung p_zul = R_e : v. */
export const pzul = (Re: number, v: number) => Re / v;
/** Kleinste Nennlänge ≥ l (und im Bereich der Feder). */
export const nennlaenge = (l: number, f?: Feder) =>
  NENNLAENGEN.find((x) => x >= l - 1e-9 && (!f || x >= f.lMin))!;

/** Streckgrenze R_e in N/mm² (Tabellenbuch S. 139–140; Vergütungsstähle +QT, Spalte bis 16 mm wie im Buchbeispiel). */
export const RE: Record<string, number> = {
  S235JR: 235, E295: 295, E335: 335, S355J2: 355, 'C45E (vergütet)': 430, 'C55E (vergütet)': 490, '28Mn6 (vergütet)': 490,
};

// ---------- Stifte ----------
/** Querschnitt eines Stifts S = π · d² : 4. */
export const kreis = (d: number) => (Math.PI * d * d) / 4;
/** Kraft am Stift in der Welle: F = 2 · M : d_W (M in N·m, d_W in mm, Ergebnis in N). Fachkunde S. 439. */
export const stiftKraft = (M: number, dW: number) => (2 * M * 1000) / dW;
/** Scherspannung τ_a = F : (n · S). */
export const tau = (F: number, d: number, n: number) => F / (n * kreis(d));
/** Mindestdurchmesser: S_erf = F : (τ_a zul · n), d = √(4 · S : π). */
export const dErf = (F: number, tz: number, n: number) => Math.sqrt((4 * (F / (tz * n))) / Math.PI);
/** Zulässige Scherspannung für ungehärtete Stifte nach Belastungsfall (Fachkunde S. 439). */
export const TAU_ZUL = { I: 80, II: 60, III: 40 } as const;
export const FALL_TEXT = { I: 'ruhend', II: 'schwellend', III: 'wechselnd' } as const;
export type Fall = keyof typeof TAU_ZUL;
/** Zulässige Flächenpressung in der Stiftbohrung bei schwellender Belastung (Fachkunde S. 439, Tabelle 1). */
export const P_ZUL_BOHRUNG: Record<string, number> = { S235: 70, E295: 75, 'EN-GJL-150': 50, 'EN AC-AlSi': 30, 'EN AW-AlCu4Mg1': 45 };
/** Nenndurchmesser für Zylinderstifte ISO 2338 (Tabellenbuch S. 249). */
export const STIFT_D = [0.6, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50];
export const stiftWahl = (d: number) => STIFT_D.find((x) => x >= d - 1e-9)!;

/** Kegelstift: Verjüngung 1 : 50. Nenndurchmesser = kleiner Durchmesser. Grosser Durchmesser d + l : 50. */
export const kegelstiftGross = (d: number, l: number) => d + l / 50;
/** Keil: Neigung 1 : 100 am Rücken. Höhenunterschied über die Länge l. */
export const keilAnzug = (l: number) => l / 100;

/** ISO-Abmasse in µm (Tabellenbuch, ISO 286): [unten, oben] für Nennmass über 3 bis 6, über 6 bis 10, über 10 bis 18. */
export type Bereich = '3-6' | '6-10' | '10-18';
export const bereich = (d: number): Bereich => (d <= 6 ? '3-6' : d <= 10 ? '6-10' : '10-18');
export const H7: Record<Bereich, [number, number]> = { '3-6': [0, 12], '6-10': [0, 15], '10-18': [0, 18] };
export const M6: Record<Bereich, [number, number]> = { '3-6': [4, 12], '6-10': [6, 15], '10-18': [7, 18] };
export const H8W: Record<Bereich, [number, number]> = { '3-6': [-18, 0], '6-10': [-22, 0], '10-18': [-27, 0] };

/**
 * Stift in geriebener Bohrung H7: Höchstspiel P_SH = G_oB − G_uW, Höchstübermass P_ÜH = G_uB − G_oW (negativ).
 * Ergebnisse in mm. Fachkunde S. 438.
 */
export function stiftPassung(d: number, welle: 'm6' | 'h8') {
  const B = H7[bereich(d)], W = (welle === 'm6' ? M6 : H8W)[bereich(d)];
  const GoB = d + B[1] / 1000, GuB = d + B[0] / 1000, GoW = d + W[1] / 1000, GuW = d + W[0] / 1000;
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return { GoB: r(GoB), GuB: r(GuB), GoW: r(GoW), GuW: r(GuW), PSH: r(GoB - GuW), PUH: r(GuB - GoW), PSM: r(GuB - GoW) };
}

// ---------- Machine World Kap. 2.3 (Buchpaket P58, 12.12.2026) ----------

/**
 * Bolzen ohne Kopf ISO 2340 und mit Kopf ISO 2341 (Tabellenbuch S. 250, DIN EN 22340/22341).
 * d h11 Nenn-Ø, d1 H13 Splintloch-Ø (= Nenngrösse des Splints), dk h14 Kopf-Ø, k js14 Kopfhöhe,
 * le Abstand Splintloch-Mitte bis Bolzenende, lVon/lBis Längenbereich.
 */
export interface BolzenZeile { d: number; d1: number; dk: number; k: number; le: number; lVon: number; lBis: number }
export const BOLZEN: BolzenZeile[] = [
  [3, 0.8, 5, 1, 1.6, 6, 30], [4, 1, 6, 1, 2.2, 8, 40], [5, 1.2, 8, 1.6, 2.9, 10, 50], [6, 1.6, 10, 2, 3.2, 12, 60],
  [8, 2, 14, 3, 3.5, 16, 80], [10, 3.2, 18, 4, 4.5, 20, 100], [12, 3.2, 20, 4, 5.5, 24, 120], [14, 4, 22, 4, 6, 28, 140],
  [16, 4, 25, 4.5, 6, 30, 160], [18, 5, 28, 5, 7, 35, 180], [20, 5, 30, 5, 8, 40, 200], [22, 5, 33, 5.5, 8, 45, 200],
  [24, 6.3, 36, 6, 9, 50, 200],
].map(([d, d1, dk, k, le, lVon, lBis]) => ({ d, d1, dk, k, le, lVon, lBis }));
export const bolzen = (d: number) => BOLZEN.find((z) => z.d === d)!;

/** Wanddicke s der Spannstifte (Tabellenbuch S. 249): schwere Ausführung ISO 8752, leichte ISO 13337. */
export const SPANN_S: Record<number, { schwer: number; leicht: number }> = {
  2: { schwer: 0.4, leicht: 0.2 }, 2.5: { schwer: 0.5, leicht: 0.25 }, 3: { schwer: 0.6, leicht: 0.3 }, 4: { schwer: 0.8, leicht: 0.5 },
  5: { schwer: 1, leicht: 0.5 }, 6: { schwer: 1.2, leicht: 0.75 }, 8: { schwer: 1.5, leicht: 0.75 }, 10: { schwer: 2, leicht: 1 },
  12: { schwer: 2.5, leicht: 1 }, 16: { schwer: 3, leicht: 1.5 }, 20: { schwer: 4, leicht: 2 },
};

/** Wirksame Querschnittsfläche S = n · π · d² : 4 (n = 1 einschnittig, 2 zweischnittig; Machine World S. 36). */
export const scherflaeche = (d: number, n: number) => n * kreis(d);
