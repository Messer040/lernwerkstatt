// Rechnen im Qualitätsmanagement (Paket P24, 11.12.2026).
// Formeln nach Fachkunde Metall 58. Aufl. S. 72–92 und Tabellenbuch Metall 48. Aufl. S. 288–294.
// Buchbeispiele als Test in tests/qualitaet-buch.test.ts.

/** Arithmetischer Mittelwert x̄ = (x_1 + … + x_n) : n */
export const mittel = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** Medianwert x̃: mittlerer Wert der geordneten Werte (gerade Anzahl: Mittel der beiden mittleren). */
export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
/** Spannweite R = x_max − x_min */
export const spannweite = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
/** Standardabweichung s einer Stichprobe (Nenner n − 1, Taschenrechner σ_n−1). */
export function stdAbw(xs: number[]): number {
  const x = mittel(xs);
  return Math.sqrt(xs.reduce((a, v) => a + (v - x) ** 2, 0) / (xs.length - 1));
}
/** Modalwert D: am häufigsten auftretender Wert (bei Gleichstand der kleinste). */
export function modalwert(xs: number[]): number {
  const h = new Map<number, number>();
  for (const x of xs) h.set(x, (h.get(x) ?? 0) + 1);
  return [...h.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
}

/** Kleinster Abstand zwischen Mittelwert und Toleranzgrenze. */
export const dkrit = (x: number, ugw: number, ogw: number) => Math.min(x - ugw, ogw - x);
/** Maschinenfähigkeitsindex C_m = T : (6 · s) */
export const cm = (T: number, s: number) => T / (6 * s);
/** Maschinenfähigkeitskennwert C_mk = Δkrit : (3 · s) */
export const cmk = (x: number, s: number, ugw: number, ogw: number) => dkrit(x, ugw, ogw) / (3 * s);
/** Prozessfähigkeit: gleiche Formeln mit der geschätzten Prozessstandardabweichung σ̂. */
export const cp = cm;
export const cpk = cmk;
/** Forderungen (Tabellenbuch S. 291, Beispielwerte; der Kunde kann mehr verlangen). */
export const MIN_CM = 1.67;
export const MIN_CP = 1.33;

/** Anteil der Werte innerhalb ± k · s bei Normalverteilung, in % (Tabellenbuch S. 290). */
export const NORMAL: Record<number, number> = { 1: 68.27, 2: 95.45, 3: 99.73 };

/** Wahrscheinlichkeit P = g : m · 100 % */
export const wahrscheinlichkeit = (g: number, m: number) => (g / m) * 100;
/** Fehleranteil der Fehlersammelkarte: Σ Fehler : (n · m) · 100 % */
export const fehlerProzent = (summe: number, n: number, m: number) => (summe / (n * m)) * 100;
/** Anteil an allen Fehlern in % (Pareto). */
export const anteil = (teil: number, gesamt: number) => (teil / gesamt) * 100;
/** Null-Fehler-Strategie: Anteil fehlerfreier Teile nach n Schritten mit je Erfolg q (0…1), in %. */
export const fehlerfrei = (q: number, n: number) => q ** n * 100;
/** Zehnerregel: Fehlerkosten steigen pro Stufe etwa um den Faktor 10. */
export const zehner = (k0: number, stufen: number) => k0 * 10 ** stufen;
/** Anzahl Klassen k ≈ √n (gerundet). */
export const klassen = (n: number) => Math.round(Math.sqrt(n));
/** Klassenweite w = R : k */
export const klassenweite = (R: number, k: number) => R / k;
/** Von der Stichprobe auf das Los hochrechnen: erwartete fehlerhafte Teile im Los. */
export const hochrechnen = (fehler: number, n: number, N: number) => (fehler / n) * N;

/** Faktoren zur Berechnung der Regelgrenzen nach DGQ (Tabellenbuch S. 293, Auszug), Index = Stichprobenumfang n. */
export interface Faktoren { AE: number; AW: number; DOEG: number; DUEG: number; dn: number; BOEG: number; BUEG: number; an: number }
export const FAKTOREN: Record<number, Faktoren> = {
  2: { AE: 1.821, AW: 1.386, DOEG: 3.970, DUEG: 0.009, dn: 1.128, BOEG: 2.807, BUEG: 0.006, an: 0.798 },
  3: { AE: 1.487, AW: 1.132, DOEG: 4.424, DUEG: 0.135, dn: 1.693, BOEG: 2.302, BUEG: 0.071, an: 0.886 },
  4: { AE: 1.288, AW: 0.980, DOEG: 4.694, DUEG: 0.343, dn: 2.059, BOEG: 2.069, BUEG: 0.155, an: 0.921 },
  5: { AE: 1.152, AW: 0.877, DOEG: 4.886, DUEG: 0.555, dn: 2.326, BOEG: 1.927, BUEG: 0.227, an: 0.940 },
  6: { AE: 1.052, AW: 0.800, DOEG: 5.033, DUEG: 0.749, dn: 2.534, BOEG: 1.830, BUEG: 0.287, an: 0.952 },
  7: { AE: 0.974, AW: 0.741, DOEG: 5.154, DUEG: 0.922, dn: 2.704, BOEG: 1.758, BUEG: 0.336, an: 0.959 },
  8: { AE: 0.911, AW: 0.693, DOEG: 5.255, DUEG: 1.075, dn: 2.847, BOEG: 1.702, BUEG: 0.376, an: 0.965 },
  9: { AE: 0.859, AW: 0.653, DOEG: 5.341, DUEG: 1.212, dn: 2.970, BOEG: 1.657, BUEG: 0.410, an: 0.969 },
  10: { AE: 0.815, AW: 0.620, DOEG: 5.418, DUEG: 1.335, dn: 3.078, BOEG: 1.619, BUEG: 0.439, an: 0.973 },
};
/** Geschätzte Prozessstandardabweichung aus dem Mittel der Standardabweichungen: σ̂ = s̄ : a_n */
export const sigmaAusS = (sq: number, n: number) => sq / FAKTOREN[n].an;
/** Geschätzte Prozessstandardabweichung aus dem Mittel der Spannweiten: σ̂ = R̄ : d_n */
export const sigmaAusR = (Rq: number, n: number) => Rq / FAKTOREN[n].dn;
/** Regelgrenzen der x̄-Spur: µ̂ ± A_E · σ̂ (Eingriff), µ̂ ± A_W · σ̂ (Warn). */
export const xGrenzen = (mu: number, sig: number, n: number) => {
  const f = FAKTOREN[n];
  return { OEG: mu + f.AE * sig, UEG: mu - f.AE * sig, OWG: mu + f.AW * sig, UWG: mu - f.AW * sig };
};
/** Regelgrenzen der s-Spur: M = a_n · σ̂, OEG = B_OEG · σ̂, UEG = B_UEG · σ̂. */
export const sGrenzen = (sig: number, n: number) => {
  const f = FAKTOREN[n];
  return { M: f.an * sig, OEG: f.BOEG * sig, UEG: f.BUEG * sig };
};

// ---------- Annahmestichprobenprüfung (Tabellenbuch S. 294, Leittabelle, Auszug) ----------
export const AQL = [0.04, 0.065, 0.1, 0.15, 0.25, 0.4, 0.65, 1.0, 1.5, 2.5] as const;
export const LOSE: [number, number][] = [[2, 8], [9, 15], [16, 25], [26, 50], [51, 90], [91, 150], [151, 280], [281, 500], [501, 1200]];
/** Plan [n, Ac] oder null (Pfeil: erste Anweisung darunter in derselben Spalte). */
type Plan = [number, number] | null;
const _ = null;
export const LEITTABELLE: Plan[][] = [
  [_, _, _, _, _, _, _, _, _, _],
  [_, _, _, _, _, _, _, _, [8, 0], [5, 0]],
  [_, _, _, _, _, _, _, [13, 0], [8, 0], [5, 0]],
  [_, _, _, _, _, _, [20, 0], [13, 0], [8, 0], [5, 0]],
  [_, _, _, _, [50, 0], [32, 0], [20, 0], [13, 0], [8, 0], [20, 1]],
  [_, _, _, [80, 0], [50, 0], [32, 0], [20, 0], [13, 0], [32, 1], [20, 1]],
  [_, _, [125, 0], [80, 0], [50, 0], [32, 0], [20, 0], [50, 1], [32, 1], [32, 2]],
  [_, [200, 0], [125, 0], [80, 0], [50, 0], [32, 0], [80, 1], [50, 1], [50, 2], [50, 3]],
  [[315, 0], [200, 0], [125, 0], [80, 0], [50, 0], [125, 1], [80, 1], [80, 2], [80, 3], [80, 5]],
];
export const losZeile = (N: number) => LOSE.findIndex(([a, b]) => N >= a && N <= b);
/** Stichprobenanweisung aus der Leittabelle. voll = true: Stichprobe ≥ Los, also 100-%-Prüfung. */
export function stichprobenplan(N: number, aql: number): { n: number; ac: number; voll: boolean } {
  const sp = AQL.indexOf(aql as (typeof AQL)[number]);
  let z = losZeile(N);
  if (sp < 0 || z < 0) throw new Error(`kein Plan für N = ${N}, AQL = ${aql}`);
  while (!LEITTABELLE[z][sp]) z++;
  const [n, ac] = LEITTABELLE[z][sp]!;
  return { n, ac, voll: n >= N };
}
/** Los annehmen, wenn höchstens Ac fehlerhafte Einheiten in der Stichprobe sind. */
export const annehmen = (fehlerhaft: number, ac: number) => fehlerhaft <= ac;

// ---------- Prozessverläufe in der Regelkarte (Tabellenbuch S. 293) ----------
// Werte in Vielfachen der Standardabweichung, Mittellinie bei 0.
export type Verlauf = 'natuerlich' | 'ueber' | 'run' | 'trend' | 'middle' | 'perioden';
/** Grenzen in Vielfachen von s: Warngrenzen 95 %, Eingriffsgrenzen 99 %. */
export const WG = 1.96;
export const EG = 2.576;
const folge = (xs: number[], ok: (i: number) => boolean) => {
  let best = 0, cur = 0;
  for (let i = 0; i < xs.length; i++) { cur = ok(i) ? cur + 1 : 0; best = Math.max(best, cur); }
  return best;
};
export const hatUeber = (xs: number[]) => xs.some((x) => Math.abs(x) > EG);
/** RUN: 7 oder mehr Werte in Folge auf einer Seite der Mittellinie. */
export const hatRun = (xs: number[]) => Math.max(folge(xs, (i) => xs[i] > 0), folge(xs, (i) => xs[i] < 0)) >= 7;
/** Trend: 7 oder mehr Werte in Folge steigend oder fallend. */
export const hatTrend = (xs: number[]) =>
  Math.max(folge(xs, (i) => i === 0 || xs[i] > xs[i - 1]), folge(xs, (i) => i === 0 || xs[i] < xs[i - 1])) >= 7;
/** Middle Third: mindestens 15 Werte in Folge innerhalb ± s. */
export const hatMiddle = (xs: number[]) => folge(xs, (i) => Math.abs(xs[i]) < 1) >= 15;
/** Perioden: Vorzeichen wechselt regelmässig (hier: immer nach 2 Werten), über mindestens 12 Werte. */
export const hatPerioden = (xs: number[]) => [0, 1].some((ph) => {
  let n = 1;
  for (let i = 1; i < xs.length; i++) {
    const gleich = Math.sign(xs[i]) === Math.sign(xs[i - 1]);
    if (gleich === ((i + ph) % 2 === 1) && Math.abs(xs[i]) > 0.6 && Math.abs(xs[i - 1]) > 0.6) n++; else n = 1;
    if (n >= 12) return true;
  }
  return false;
});
export function erkenne(xs: number[]): Verlauf[] {
  const r: Verlauf[] = [];
  if (hatUeber(xs)) r.push('ueber');
  if (hatRun(xs)) r.push('run');
  if (hatTrend(xs)) r.push('trend');
  if (hatMiddle(xs)) r.push('middle');
  if (hatPerioden(xs)) r.push('perioden');
  return r.length ? r : ['natuerlich'];
}
const norm = () => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Zufälliger Verlauf mit 20 Werten, der genau dieses eine Muster zeigt. */
export function verlauf(art: Verlauf, n = 20): number[] {
  for (let t = 0; t < 2000; t++) {
    const xs = Array.from({ length: n }, () => Math.max(-1.9, Math.min(1.9, norm() * 0.9)));
    const st = Math.floor(Math.random() * (n - 16));
    if (art === 'ueber') xs[n - 1 - Math.floor(Math.random() * 4)] = (Math.random() < 0.5 ? -1 : 1) * (2.75 + Math.random() * 0.35);
    if (art === 'run') { const sg = Math.random() < 0.5 ? -1 : 1, a = n - 8 - Math.floor(Math.random() * 4); for (let i = 0; i < 8; i++) xs[a + i] = sg * (0.3 + Math.random() * 1.4); }
    if (art === 'trend') { const sg = Math.random() < 0.5 ? -1 : 1, a = n - 8 - Math.floor(Math.random() * 3); for (let i = 0; i < 8; i++) xs[a + i] = sg * (-1.7 + i * 0.48 + Math.random() * 0.12); }
    if (art === 'middle') for (let i = 0; i < 16; i++) xs[st + i] = (Math.random() - 0.5) * 1.5;
    if (art === 'perioden') { const a = Math.random() < 0.5 ? 0 : 1; for (let i = 0; i < n; i++) xs[i] = (Math.floor((i + a) / 2) % 2 ? -1 : 1) * (0.9 + Math.random() * 0.8); }
    const r = xs.map(r2);
    const e = erkenne(r);
    if (e.length === 1 && e[0] === art) return r;
  }
  throw new Error(`Verlauf ${art} nicht gefunden`);
}
