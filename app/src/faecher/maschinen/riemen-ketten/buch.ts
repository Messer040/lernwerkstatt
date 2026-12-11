// Werte und Formeln zum Abgleich mit Fachkunde Metall (FK S. 472–475) und Tabellenbuch Metall (TB S. 263–265, 269).
// Nur Zahlen und Kurzbegriffe aus den Tabellen, kein Buchtext.

export type SP = 'SPZ' | 'SPA' | 'SPB' | 'SPC';
export const SP_LISTE: SP[] = ['SPZ', 'SPA', 'SPB', 'SPC'];

/** Schmalkeilriemen und Scheiben, TB S. 264 (Masse in mm). grenz34 = grösster Wirk-⌀ mit Rillenwinkel 34°, darüber 38°. */
export const SCHMAL: Record<SP, { bo: number; bw: number; h: number; dwMin: number; c: number; t: number; e: number; f: number; grenz34: number }> = {
  SPZ: { bo: 9.7, bw: 8.5, h: 8, dwMin: 63, c: 2, t: 11, e: 12, f: 8, grenz34: 80 },
  SPA: { bo: 12.7, bw: 11, h: 10, dwMin: 90, c: 2.8, t: 13.8, e: 15, f: 10, grenz34: 118 },
  SPB: { bo: 16.3, bw: 14, h: 13, dwMin: 140, c: 3.5, t: 17.5, e: 19, f: 12.5, grenz34: 190 },
  SPC: { bo: 22, bw: 19, h: 18, dwMin: 224, c: 4.8, t: 23.8, e: 25.5, f: 17, grenz34: 315 },
};

/** Wirkdurchmesser aus dem Aussendurchmesser der Scheibe: d_w = d_a − 2 · c (TB S. 264). */
export const dWirk = (da: number, p: SP) => da - 2 * SCHMAL[p].c;
/** Rillenwinkel α der Scheibe: 34° bis zum Grenzwert, darüber 38° (TB S. 264). */
export const rillenwinkel = (dw: number, p: SP) => (dw <= SCHMAL[p].grenz34 ? 34 : 38);

/** Winkelfaktor c_W über dem Umschlingungswinkel (im TB β), TB S. 264. */
export const CW: [number, number][] = [[180, 1], [170, 1.02], [160, 1.05], [150, 1.08], [140, 1.12], [130, 1.16], [120, 1.22], [110, 1.28], [100, 1.37], [90, 1.47]];
export const cW = (beta: number) => CW.find(([b]) => b === beta)![1];

/** Betriebsfaktor c_B, TB S. 264: Zeile = Arbeitsmaschine, Spalte = tägliche Betriebsdauer (bis 10 h, über 10 bis 16 h, über 16 h). */
export const CB: { masch: string; c: [number, number, number] }[] = [
  { masch: 'Kreiselpumpe, Ventilator, Band für leichtes Gut', c: [1.0, 1.1, 1.2] },
  { masch: 'Werkzeugmaschine, Presse, Blechschere', c: [1.1, 1.2, 1.3] },
  { masch: 'Mahlwerk, Kolbenpumpe, Textilmaschine', c: [1.2, 1.3, 1.4] },
  { masch: 'Steinbrecher, Mischer, Winde, Kran', c: [1.3, 1.4, 1.5] },
];
export const DAUER = ['bis 10 h', 'über 10 bis 16 h', 'über 16 h'];

/** Nennleistung P_N in kW je Schmalkeilriemen, TB S. 264. Spalten je Profil: drei Wirkdurchmesser d_wk der kleinen Scheibe. */
export const PN_DW: Record<SP, [number, number, number]> = { SPZ: [63, 100, 180], SPA: [90, 160, 250], SPB: [140, 250, 400], SPC: [224, 400, 630] };
export const PN: Record<number, Record<SP, [number, number, number]>> = {
  400: { SPZ: [0.35, 0.79, 1.71], SPA: [0.75, 2.04, 3.62], SPB: [1.92, 4.86, 8.64], SPC: [5.19, 12.56, 21.42] },
  700: { SPZ: [0.54, 1.28, 2.81], SPA: [1.17, 3.3, 5.88], SPB: [3.02, 7.84, 13.82], SPC: [8.13, 19.79, 32.37] },
  950: { SPZ: [0.68, 1.66, 3.65], SPA: [1.48, 4.27, 7.6], SPB: [3.83, 10.04, 17.39], SPC: [10.19, 24.52, 37.37] },
  1450: { SPZ: [0.93, 2.36, 5.19], SPA: [2.02, 6.01, 10.53], SPB: [5.19, 13.66, 22.02], SPC: [13.22, 29.46, 31.74] },
};

/** Anzahl der Riemen (TB S. 264): z = P · c_B · c_W : P_N, danach auf die nächste ganze Zahl aufrunden. */
export const zRiemen = (P: number, cB: number, cw: number, PN: number) => (P * cB * cw) / PN;
export const zGewaehlt = (z: number) => Math.ceil(z - 1e-9);

/** Synchronriemen, TB S. 265: Teilung p in mm und mögliche Breiten b in mm. */
export type T = 'T2,5' | 'T5' | 'T10';
export const SYNCHRON: Record<T, { p: number; b: number[]; L: number[] }> = {
  'T2,5': { p: 2.5, b: [4, 6, 10], L: [120, 160, 200, 245, 285, 330, 420, 480, 500] },
  T5: { p: 5, b: [6, 10, 16, 25], L: [150, 200, 245, 270, 330, 390, 420, 455, 480, 500, 560, 610, 630, 720, 780, 840, 900] },
  T10: { p: 10, b: [16, 25, 32, 50], L: [530, 560, 610, 630, 660, 700, 720, 780, 840, 880, 920, 960, 1010] },
};
/** Zähnezahl des Riemens = Wirklänge : Teilung. */
export const zaehneRiemen = (L: number, p: number) => L / p;

/** Riemenlänge eines offenen Riementriebs (Geometrie, nicht im FK/TB): Hilfswinkel β mit sin β = (d_2 − d_1) : (2 · a). */
export function riemenlaenge(d1: number, d2: number, a: number): number {
  const b = Math.asin((d2 - d1) / (2 * a));
  return 2 * a * Math.cos(b) + (Math.PI * (d1 + d2)) / 2 + b * (d2 - d1);
}
/** Näherung: L ≈ 2 · a + π · (d_1 + d_2) : 2 + (d_2 − d_1)² : (4 · a). */
export const riemenlaengeNah = (d1: number, d2: number, a: number) => 2 * a + (Math.PI * (d1 + d2)) / 2 + (d2 - d1) ** 2 / (4 * a);
/** Achsabstand zu einer gegebenen Riemenlänge (Bisektion). */
export function achsabstand(d1: number, d2: number, L: number): number {
  let lo = (d2 - d1) / 2 + 1e-6, hi = L;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (riemenlaenge(d1, d2, m) < L) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/** Durchhang des Leertrums einer waagrechten Kette: 1 % bis 2 % des Achsabstands (FK S. 475). */
export const durchhang = (a: number): [number, number] => [0.01 * a, 0.02 * a];
