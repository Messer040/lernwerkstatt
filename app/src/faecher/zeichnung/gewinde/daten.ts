// Gewindedaten aus den Büchern (nur Werte, die im Buchtext stehen). Abgleich P20, 11.12.2026.
// NA = Normen-Auszug 2018, TB = Tabellenbuch Metall 48. Aufl.

/** Metrisches ISO-Regelgewinde (TB S. 214): Steigung P, Bohrer-⌀ für Gewindekernloch, Schlüsselweite SW. */
export const REGEL_TB: Record<number, { P: number; bohrer: number; sw: number }> = {
  6: { P: 1, bohrer: 5, sw: 10 },
  8: { P: 1.25, bohrer: 6.8, sw: 13 },
  10: { P: 1.5, bohrer: 8.5, sw: 16 },
  12: { P: 1.75, bohrer: 10.2, sw: 18 },
  16: { P: 2, bohrer: 14, sw: 24 },
  20: { P: 2.5, bohrer: 17.5, sw: 30 },
  24: { P: 3, bohrer: 21, sw: 36 },
  30: { P: 3.5, bohrer: 26.5, sw: 46 },
};

/** Metrisches ISO-Feingewinde (NA Tab. 234/1): [d, P, Kernloch-Bohrer D_B]. Fussnote: D_B = d − P. */
export const FEIN_NA: [number, number, number][] = [
  [8, 1, 7], [10, 1.25, 8.75], [12, 1.5, 10.5], [16, 1.5, 14.5], [20, 1.5, 18.5], [24, 2, 22], [30, 2, 28],
];

/**
 * Gewindefreistiche DIN 76-1 (TB S. 90), Regelfall Form A (aussen) und Form C (innen).
 * r Radius, xa: d_g = d − xa (h13), gA: g₁ min Form A, gC: g₁ min Form C; innen d_g = D + 0,5 (H13).
 */
export const FREISTICH_TB: Record<number, { P: number; r: number; xa: number; gA: number; gC: number }> = {
  8: { P: 1.25, r: 0.6, xa: 2, gA: 2.7, gC: 5 },
  10: { P: 1.5, r: 0.8, xa: 2.3, gA: 3.2, gC: 6 },
  12: { P: 1.75, r: 1, xa: 2.6, gA: 3.9, gC: 7 },
  16: { P: 2, r: 1, xa: 3, gA: 4.5, gC: 8 },
  20: { P: 2.5, r: 1.2, xa: 3.6, gA: 5.6, gC: 10 },
  24: { P: 3, r: 1.6, xa: 4.4, gA: 6.7, gC: 12 },
};

/** Gewindeauslauf e₁ im Grundloch, Regelfall (TB S. 90, DIN 76-1). Kurz e₂ ≈ 0,625 · e₁, lang e₃ ≈ 1,6 · e₁. */
export const AUSLAUF_TB: Record<number, number> = { 6: 5.1, 8: 6.2, 10: 7.3, 12: 8.3, 16: 9.3, 20: 11.2, 24: 13.1 };
export const AUSLAUF_ART = ['Regel (e₁)', 'kurz, wenig Platz (e₂)', 'lang (e₃)'];
/** Einschraubtiefe nach Werkstoff (NA S. 239, w: 0 hochfest, 1 normal, 2 Leichtmetall mit gewähltem Faktor 1,6), Schraubenlänge und Auslauf. */
export function einschraub(p: { w: number; d: number; s: number; a: number }) {
  const f = [0.8, 1, 1.6][p.w], min = f * p.d;
  const l = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60].find((x) => x - p.s >= min - 1e-9)!;
  const e = Math.round(AUSLAUF_TB[p.d] * [1, 0.625, 1.6][p.a] * 10) / 10;
  return { f, min, l, e };
}

const r2 = (x: number) => Math.round(x * 100) / 100;

/** Freistich am Aussengewinde, Form A: d_g, Breite g₁, Radius r. */
export function freistichAussen(d: number) {
  const f = FREISTICH_TB[d];
  return { dg: r2(d - f.xa), g: f.gA, r: f.r };
}
/** Freistich am Innengewinde, Form C: d_g = D + 0,5. */
export function freistichInnen(d: number) {
  const f = FREISTICH_TB[d];
  return { dg: r2(d + 0.5), g: f.gC, r: f.r };
}

/**
 * Abstand der breiten und schmalen Gewindelinie in der Zeichnung (NA S. 82, 2.6.1.1.3):
 * empfohlen ca. d/10, mindestens der grössere Wert von 2 × Breite der breiten Linie und 0,7 mm.
 */
export function linienAbstand(d: number, breit: number) {
  const empf = r2(d / 10);
  const min = r2(Math.max(2 * breit, 0.7));
  return { empf, min, zeichnen: Math.max(empf, min) };
}

/** Text des Freistichs wie auf der Zeichnung, z. B. «⌀13 h13×4,5×R1». */
export const fz = (x: number) => String(x).replace('.', ',');
export function freistichText(d: number, art: 'aussen' | 'innen') {
  const f = art === 'aussen' ? freistichAussen(d) : freistichInnen(d);
  return `⌀${fz(f.dg)} ${art === 'aussen' ? 'h13' : 'H13'}×${fz(f.g)}×R${fz(f.r)}`;
}

// ---------------------------------------------------------------- Machine World 2.1 (P57, 12.12.2026)
/**
 * Metrisches ISO-Regelgewinde, Nennmasse (TB S. 214): Steigung P, Flanken-⌀ d₂ = D₂, Kern-⌀ d₃ (aussen), D₁ (innen),
 * Gewindetiefe h₃ (aussen), H₁ (innen).
 */
export const REGEL_MASSE: Record<number, { P: number; d2: number; d3: number; D1: number; h3: number; H1: number }> = {
  6: { P: 1, d2: 5.35, d3: 4.77, D1: 4.92, h3: 0.61, H1: 0.54 },
  8: { P: 1.25, d2: 7.19, d3: 6.47, D1: 6.65, h3: 0.77, H1: 0.68 },
  10: { P: 1.5, d2: 9.03, d3: 8.16, D1: 8.38, h3: 0.92, H1: 0.81 },
  12: { P: 1.75, d2: 10.86, d3: 9.85, D1: 10.11, h3: 1.07, H1: 0.95 },
  16: { P: 2, d2: 14.7, d3: 13.55, D1: 13.84, h3: 1.23, H1: 1.08 },
  20: { P: 2.5, d2: 18.38, d3: 16.93, D1: 17.29, h3: 1.53, H1: 1.35 },
  24: { P: 3, d2: 22.05, d3: 20.32, D1: 20.75, h3: 1.84, H1: 1.62 },
  30: { P: 3.5, d2: 27.73, d3: 25.71, D1: 26.21, h3: 2.15, H1: 1.89 },
};
/** Formeln TB S. 214 (Nennprofil): gelten für Regel- und Feingewinde. */
export const gewindeMasse = (d: number, P: number) => ({
  d2: d - 0.6495 * P, d3: d - 1.2269 * P, D1: d - 1.0825 * P, h3: 0.6134 * P, H1: 0.5413 * P,
});
/** Feingewinde (NA Tab. 234/1): d, P, d₂, d₃. */
export const FEIN_MASSE: [number, number, number, number][] = [
  [8, 1, 7.35, 6.773], [10, 1.25, 9.188, 8.466], [12, 1.5, 11.026, 10.16], [16, 1.5, 15.026, 14.16], [20, 1.5, 19.026, 18.16], [24, 2, 22.701, 21.546],
];
/** Steigungswinkel in Grad: tan α = P_h : (π · d₂) (MW S. 11, FK S. 428; TB S. 231 schreibt φ). */
export const steigungsWinkel = (Ph: number, d2: number) => (Math.atan(Ph / (Math.PI * d2)) * 180) / Math.PI;
/** Gangzahl n = P_h : P (TB S. 212 und 215). */
export const gangzahl = (Ph: number, P: number) => Ph / P;
/** Rundgewinde und Whitworth-Gewinde: Steigung aus Gängen pro Zoll, 1 inch = 25,4 mm. */
export const steigungAusZoll = (gaengeProZoll: number) => 25.4 / gaengeProZoll;
/** Zylindrisches Rohrgewinde G (TB S. 216): Aussen-⌀ d, Steigung P, Gänge je inch Z. */
export const ROHR_G: Record<string, { d: number; P: number; Z: number }> = {
  '1/8': { d: 9.728, P: 0.907, Z: 28 }, '1/4': { d: 13.157, P: 1.337, Z: 19 }, '3/8': { d: 16.662, P: 1.337, Z: 19 },
  '1/2': { d: 20.955, P: 1.814, Z: 14 }, '3/4': { d: 26.442, P: 1.814, Z: 14 }, '1': { d: 33.249, P: 2.309, Z: 11 },
};
