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
