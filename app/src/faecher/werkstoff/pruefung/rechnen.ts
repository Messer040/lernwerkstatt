// Werkstoffprüfung: Formeln, Tabellenwerte und Kurven (Buchpaket P56, 12.12.2026).
// Quellen: FK S. 397–408, TB S. 203–209, RB S. 114–119, NA S. 328–331. Eigene Worte, nur Zahlenwerte aus den Tabellen.
// Formelzeichen (Regel A5): TB und RB R und e als Hauptzeichen; FK schreibt die bisherigen Zeichen σ_z und ε.

/** Erdbeschleunigung für kgf → N (TB S. 207: 9,80665). */
export const KGF = 9.80665;

// ---------------------------------------------------------------- Zugversuch
/** Anfangsquerschnitt S_0 = π · d_0² : 4 in mm². */
export const s0 = (d0: number) => (Math.PI * d0 * d0) / 4;
/** Spannung R = σ_z = F : S_0 in N/mm². */
export const spannung = (F: number, S0: number) => F / S0;
/** Bruchdehnung A = (L_u − L_0) : L_0 · 100 % */
export const bruchdehnung = (L0: number, Lu: number) => ((Lu - L0) / L0) * 100;
/** Dehnung e (FK: ε) = ΔL : L_0 · 100 % */
export const dehnungProzent = (dL: number, L0: number) => (dL / L0) * 100;
/** Brucheinschnürung Z = (S_0 − S_u) : S_0 · 100 % */
export const einschnuerung = (S0: number, Su: number) => ((S0 - Su) / S0) * 100;
/** Streckgrenzenverhältnis V_s = R_e : R_m (TB S. 205) */
export const vs = (Re: number, Rm: number) => Re / Rm;
/** TB S. 205: normalgeglüht 0,5 … 0,7, vergütet 0,7 … 0,95 */
export const VS_BEREICH = { normal: [0.5, 0.7] as const, verguetet: [0.7, 0.95] as const };
/** Proportionalstab L_0 = 5 · d_0 (FK S. 398, TB S. 205) */
export const l0Prop = (d0: number) => 5 * d0;
/** Dehngrenzen-Längenänderung ΔL_p0,2 = 0,2 % · L_0 : 100 % (RB S. 115) */
export const dLp02 = (L0: number) => (0.2 * L0) / 100;

/** TB S. 205: runde Zugproben Form A und B (DIN 50125): d_0 → L_0 und L_c (Mindestmass). */
export const ZUGPROBEN: { d0: number; L0: number; Lc: number }[] = [
  { d0: 4, L0: 20, Lc: 24 }, { d0: 5, L0: 25, Lc: 30 }, { d0: 6, L0: 30, Lc: 36 }, { d0: 8, L0: 40, Lc: 48 },
  { d0: 10, L0: 50, Lc: 60 }, { d0: 12, L0: 60, Lc: 72 }, { d0: 14, L0: 70, Lc: 84 },
];

// ---------------------------------------------------------------- Hooke, E-Modul
/** RB S. 117, Tabelle 1: Elastizitätsmodul E (Mittelwerte) in N/mm². */
export const E_MODUL: { w: string; E: number }[] = [
  { w: 'Stahl, Stahlguss', E: 210000 },
  { w: 'EN-GJL-150', E: 85000 },
  { w: 'EN-GJL-300', E: 125000 },
  { w: 'EN-GJMW-350', E: 170000 },
  { w: 'Titanlegierung', E: 120000 },
  { w: 'Aluminium', E: 72000 },
  { w: 'Al-Legierung', E: 70000 },
  { w: 'Kupfer', E: 125000 },
  { w: 'Cu-Legierung', E: 90000 },
  { w: 'Glas', E: 56000 },
];
export const eVon = (w: string) => E_MODUL.find((x) => x.w === w)!.E;
/** Hooke: R = E · e (e als Zahl ohne Einheit; FK σ_z = E · ε) */
export const hookeSigma = (E: number, eps: number) => E * eps;
/** Elastische Verlängerung ΔL = F · L_0 : (S_0 · E) (RB S. 117) */
export const dLelast = (F: number, L0: number, S0: number, E: number) => (F * L0) / (S0 * E);

// ---------------------------------------------------------------- Kraft-Verlängerung mit Dehngrenze
/**
 * Kurve ohne ausgeprägte Streckgrenze (Ramberg-Osgood): ε = σ/E + 0,002 · (σ/R_p0,2)^n.
 * Damit liegt die plastische Dehnung bei σ = R_p0,2 genau bei 0,2 %. ΔL in mm, F in N.
 */
export function dLvonF(F: number, o: { S0: number; L0: number; E: number; Rp: number; n: number }) {
  const sig = F / o.S0;
  return (sig / o.E + 0.002 * Math.pow(sig / o.Rp, o.n)) * o.L0;
}

/** Schnitt der Parallelen (Abstand ΔL_p0,2) mit einem Messpunkt-Polygon. Punkte [ΔL in mm, F in kN]. Gibt F in kN. */
export function fp02AusPunkten(pkt: [number, number][], L0: number) {
  const k = pkt[0][1] / pkt[0][0]; // Steigung der Geraden 0P1
  const off = dLp02(L0);
  let a: [number, number] = [0, 0];
  for (const b of pkt) {
    const g = (p: [number, number]) => p[1] - k * (p[0] - off); // > 0: Kurve über der Parallelen
    if (g(a) > 0 && g(b) <= 0) {
      const t = g(a) / (g(a) - g(b));
      return a[1] + t * (b[1] - a[1]);
    }
    a = b;
  }
  return NaN;
}

// ---------------------------------------------------------------- Spannungs-Dehnungs-Kurve mit Streckgrenze
export interface Kurve { Re?: number; Rp?: number; Rm: number; A: number; eM: number; E: number }
/** Kurvenpunkte [ε in %, σ in N/mm²] für das Diagramm. Elastischer Teil mit echtem E. */
export function sigmaEpsKurve(k: Kurve): [number, number][] {
  const p: [number, number][] = [[0, 0]];
  const eBruch = k.A + 0.6 * k.Rm / k.E * 100; // Bruchpunkt (plastisch A + elastischer Anteil, etwas verbreitert, damit sichtbar)
  if (k.Re !== undefined) {
    const eE = (k.Re / k.E) * 100;
    p.push([eE, k.Re]);
    const eL = Math.min(2.5, k.eM * 0.12) + eE; // Lüdersbereich (Streckbereich)
    p.push([eL, k.Re]);
    // Verfestigung bis R_m bei eM, Parabel
    for (let i = 1; i <= 20; i++) {
      const t = i / 20, e = eL + t * (k.eM - eL);
      p.push([e, k.Re + (k.Rm - k.Re) * (1 - (1 - t) * (1 - t))]);
    }
  } else {
    const Rp = k.Rp!;
    // Ramberg-Osgood bis R_m, dann
    const n = 12;
    for (let i = 1; i <= 40; i++) {
      const s = (i / 40) * Rp * 1.0;
      p.push([(s / k.E + 0.002 * Math.pow(s / Rp, n)) * 100, s]);
    }
    const e0 = p[p.length - 1][0];
    for (let i = 1; i <= 20; i++) {
      const t = i / 20, e = e0 + t * (k.eM - e0);
      p.push([e, Rp + (k.Rm - Rp) * (1 - (1 - t) * (1 - t))]);
    }
  }
  // Einschnürung: Abfall bis zum Bruch
  const sB = k.Rm * 0.82;
  for (let i = 1; i <= 12; i++) {
    const t = i / 12, e = k.eM + t * (eBruch - k.eM);
    p.push([e, k.Rm - (k.Rm - sB) * t * t]);
  }
  return p;
}
/** Bruchpunkt der Kurve und Fusspunkt der Parallelen (= A). */
export const bruchPunkt = (k: Kurve) => { const p = sigmaEpsKurve(k); return p[p.length - 1]; };

// ---------------------------------------------------------------- Härteprüfung
/** Eindruckdurchmesser bzw. Diagonale als Mittelwert d = (d_1 + d_2) : 2 */
export const mittel = (d1: number, d2: number) => (d1 + d2) / 2;
/** Seilkraft an einer Umlenkrolle (90°), deren Stange in der Winkelhalbierenden steht: F = 2 · F_s · cos 45° (RB S. 119 Nr. 6). */
export const seilkraft90 = (F: number) => F / (2 * Math.cos(Math.PI / 4));
/** Offener Flachriemen über zwei gleiche Scheiben: Länge innen L_0 = 2 · a + π · d (RB S. 119 Nr. 7). */
export const riemenLaenge = (a: number, d: number) => 2 * a + Math.PI * d;
/** Riemen spannen: Achsabstand + x → Verlängerung 2 · x, Dehnung e, Spannung R = E · e, Kraft F = R · S. */
export function riemenSpannen(p: { a: number; d: number; x: number; b: number; s: number; E: number }) {
  const dL = 2 * p.x, L0 = riemenLaenge(p.a, p.d), e = dL / L0, R = p.E * e;
  return { dL, L0, e, R, F: R * p.b * p.s };
}
/** Brinellhärte HBW = 0,204 · F : (π · D · (D − √(D² − d²))) (TB S. 207; = 0,102 · 2F : …) */
export const hbw = (F: number, D: number, d: number) => (0.204 * F) / (Math.PI * D * (D - Math.sqrt(D * D - d * d)));
/** Eindrucktiefe der Kugel h = (D − √(D² − d²)) : 2 */
export const hKugel = (D: number, d: number) => (D - Math.sqrt(D * D - d * d)) / 2;
/** TB S. 207: Prüfbereich 0,24 · D ≤ d ≤ 0,6 · D */
export const brinellGueltig = (D: number, d: number) => d >= 0.24 * D - 1e-9 && d <= 0.6 * D + 1e-9;
/** Beanspruchungsgrad 0,102 · F : D² (FK S. 403, TB S. 207) */
export const grad = (F: number, D: number) => (0.102 * F) / (D * D);
/** Prüfkraft aus dem Beanspruchungsgrad: F = Grad · D² · 9,80665 (gibt die Tabellenwerte TB S. 207). */
export const fAusGrad = (g: number, D: number) => g * D * D * KGF;
/** Vickershärte HV = 0,1891 · F : d² (TB S. 208); FK S. 401 rechnet mit 0,189. */
export const hv = (F: number, d: number) => (0.1891 * F) / (d * d);
export const hvFK = (F: number, d: number) => (0.189 * F) / (d * d);
/** Rockwell HRA, HRC = 100 − h : 0,002 mm (TB S. 208) */
export const hrc = (h: number) => 100 - h / 0.002;
/** Rockwell HRBW, HRFW = 130 − h : 0,002 mm */
export const hrbw = (h: number) => 130 - h / 0.002;
/** Bleibende Eindringtiefe aus dem HRC-Wert */
export const hAusHrc = (H: number) => (100 - H) * 0.002;
/** Martenshärte HM = F : (26,43 · h²) (TB S. 209, FK S. 403) */
export const hm = (F: number, h: number) => F / (26.43 * h * h);
/** FK S. 403: unlegierter Stahl R_m ≈ 3,5 · HBW */
export const rmAusHb = (HB: number) => 3.5 * HB;
/** Mindestdicke s ≥ 8 · h (Brinell) */
export const sMin = (h: number) => 8 * h;

/** TB S. 208: Vickers-Prüfbedingungen und Prüfkräfte in N. */
export const HV_KRAFT: { k: string; F: number }[] = [
  { k: 'HV100', F: 980.7 }, { k: 'HV50', F: 490.3 }, { k: 'HV30', F: 294.2 }, { k: 'HV20', F: 196.1 }, { k: 'HV10', F: 98.07 }, { k: 'HV5', F: 49.03 },
  { k: 'HV3', F: 29.42 }, { k: 'HV2', F: 19.61 }, { k: 'HV1', F: 9.807 }, { k: 'HV0,5', F: 4.903 }, { k: 'HV0,3', F: 2.942 }, { k: 'HV0,2', F: 1.961 },
];
/** Kraftzahl aus «HV30» usw. */
export const hvZahl = (k: string) => Number(k.slice(2).replace(',', '.'));

/** TB S. 208: Rockwell-Verfahren. */
export const HR_VERFAHREN: { k: string; koerper: string; F0: number; F1: number; von: number; bis: number; anw: string }[] = [
  { k: 'HRA', koerper: 'Diamantkegel 120°', F0: 98, F1: 490.3, von: 20, bis: 95, anw: 'gehärteter Stahl, hochfeste Metalle' },
  { k: 'HRC', koerper: 'Diamantkegel 120°', F0: 98, F1: 1373, von: 20, bis: 70, anw: 'gehärteter Stahl, hochfeste Metalle' },
  { k: 'HRBW', koerper: 'Hartmetallkugel ⌀1,5875 mm', F0: 98, F1: 882.6, von: 10, bis: 100, anw: 'weicher Stahl, NE-Metalle' },
  { k: 'HRFW', koerper: 'Hartmetallkugel ⌀1,5875 mm', F0: 98, F1: 490.3, von: 60, bis: 100, anw: 'weicher Stahl, NE-Metalle' },
];

/** TB S. 207: Beanspruchungsgrad je Werkstoffgruppe (Auswahl). */
export const GRAD: { w: string; bereich: string; g: number }[] = [
  { w: 'Stahl', bereich: 'alle', g: 30 },
  { w: 'Gusseisen', bereich: 'unter 140 HBW', g: 10 },
  { w: 'Gusseisen', bereich: 'ab 140 HBW', g: 30 },
  { w: 'Kupfer und Cu-Legierungen', bereich: 'unter 35 HBW', g: 5 },
  { w: 'Kupfer und Cu-Legierungen', bereich: '35 … 200 HBW', g: 10 },
  { w: 'Kupfer und Cu-Legierungen', bereich: 'über 200 HBW', g: 30 },
  { w: 'Leichtmetalle', bereich: 'unter 35 HBW', g: 2.5 },
  { w: 'Blei, Zinn', bereich: 'alle', g: 1 },
];

/** Brinell-Bezeichnung lesen: «350 HBW 10/3000», «600 HBW 1/30/20», «229 HBW 2,5/187,5/30». */
export function liesHbw(t: string) {
  const m = /^(\d+(?:,\d+)?)\s*HBW\s*(\d+(?:,\d+)?)\s*\/\s*(\d+(?:,\d+)?)(?:\s*\/\s*(\d+))?$/.exec(t.trim());
  if (!m) throw new Error(`Brinell-Angabe unbekannt: ${t}`);
  const n = (s: string) => Number(s.replace(',', '.'));
  const kgf = n(m[3]);
  return { wert: n(m[1]), D: n(m[2]), kgf, F: kgf * KGF, zeit: m[4] ? Number(m[4]) : undefined };
}
/** Vickers-Bezeichnung lesen: «540 HV 1/20», «650 HV5», «210 HV50/30». */
export function liesHv(t: string) {
  const m = /^(\d+)\s*HV\s*(\d+(?:,\d+)?)(?:\s*\/\s*(\d+))?$/.exec(t.trim());
  if (!m) throw new Error(`Vickers-Angabe unbekannt: ${t}`);
  const kgf = Number(m[2].replace(',', '.'));
  return { wert: Number(m[1]), kgf, F: kgf * KGF, zeit: m[3] ? Number(m[3]) : undefined };
}

/** TB S. 209 (DIN EN ISO 18265), unlegierte und niedriglegierte Stähle: [R_m, HV10, HBW, HRC] (0 = kein Wert). */
export const UMWERTUNG: [number, number, number, number][] = [
  [255, 80, 76, 0], [285, 90, 85.5, 0], [305, 95, 90.2, 0], [320, 100, 95, 0], [350, 110, 105, 0], [385, 120, 114, 0],
  [415, 130, 124, 0], [450, 140, 133, 0], [480, 150, 143, 0], [510, 160, 152, 0], [545, 170, 162, 0], [575, 180, 171, 0],
  [610, 190, 181, 0], [640, 200, 190, 0], [675, 210, 199, 0], [705, 220, 209, 0], [740, 230, 219, 0], [770, 240, 228, 20.3],
  [800, 250, 238, 22.2], [835, 260, 247, 24.0], [865, 270, 257, 25.6], [900, 280, 266, 27.1], [930, 290, 276, 28.5], [965, 300, 285, 29.8],
  [1030, 320, 304, 32.2], [1095, 340, 323, 34.4], [1155, 360, 342, 36.6], [1220, 380, 361, 38.8], [1290, 400, 380, 40.8], [1350, 420, 399, 42.7],
  [1420, 440, 418, 44.5], [1485, 460, 437, 46.1], [1555, 480, 456, 47.7], [1630, 500, 475, 49.1], [1700, 520, 494, 50.5], [1775, 540, 513, 51.7],
  [1845, 560, 532, 53.0], [1920, 580, 551, 54.1], [1995, 600, 570, 55.2], [2070, 620, 589, 56.3], [2145, 640, 606, 57.3], [2180, 650, 618, 57.8],
  [0, 660, 0, 58.3], [0, 670, 0, 58.8], [0, 680, 0, 59.2], [0, 700, 0, 60.1], [0, 720, 0, 61.0], [0, 740, 0, 61.8], [0, 760, 0, 62.5],
  [0, 780, 0, 63.3], [0, 800, 0, 64.0], [0, 820, 0, 64.7], [0, 840, 0, 65.3], [0, 860, 0, 65.9], [0, 880, 0, 66.4], [0, 900, 0, 67.0],
  [0, 920, 0, 67.5], [0, 940, 0, 68.0],
];
export const zeileHv = (HV: number) => UMWERTUNG.find((z) => z[1] === HV);

// ---------------------------------------------------------------- Kerbschlag, Dauerfestigkeit
/** Verbrauchte Schlagarbeit aus dem Höhenunterschied des Pendels: W = m · g · (h_1 − h_2) in J (m in kg, h in m). */
export const schlagarbeit = (m: number, h1: number, h2: number) => m * 9.81 * (h1 - h2);
/** TB S. 206: Kerbschlagproben 55 × 10 × 10 mm, U-Kerb 5 mm tief, V-Kerb 2 mm tief (h_k = 5 bzw. 8). */
export const KERBPROBE = { l: 55, h: 10, b: 10, hkU: 5, hkV: 8 };
/** Umlaufbiegeversuch: W = π · d³ : 32, F = L_a · W : l (TB S. 206) */
export const wBiege = (d: number) => (Math.PI * d ** 3) / 32;
export const fUmlauf = (La: number, d: number, l: number) => (La * wBiege(d)) / l;

/** Wöhlerkurve: σ_A über log N. Von R_e bei N = 10³ fallend bis σ_D bei N_D, dann waagrecht. */
export interface Woehler { Re: number; sD: number; ND: number }
export const woehlerSigma = (w: Woehler, N: number) => {
  if (N >= w.ND) return w.sD;
  const t = (Math.log10(N) - 3) / (Math.log10(w.ND) - 3);
  return w.Re + (w.sD - w.Re) * t;
};
/** Bruch-Schwingspielzahl N für einen Spannungsausschlag σ_A > σ_D */
export const woehlerN = (w: Woehler, s: number) => 10 ** (3 + ((s - w.Re) / (w.sD - w.Re)) * (Math.log10(w.ND) - 3));

// ---------------------------------------------------------------- Zerstörungsfrei
/** Ultraschall: Fehlertiefe aus der Lage des Fehlerechos auf dem Bildschirm (Rückwandecho = Wanddicke). */
export const fehlerTiefe = (dicke: number, xFehler: number, xRueck: number) => (dicke * xFehler) / xRueck;
/** FK S. 407: Röntgen durchdringt Stahl bis 80 mm, Aluminium bis 400 mm; Gamma Stahl bis 200 mm. */
export const STRAHL = { roentgenStahl: 80, roentgenAl: 400, gammaStahl: 200 };
