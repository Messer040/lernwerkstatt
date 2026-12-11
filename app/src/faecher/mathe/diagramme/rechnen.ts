// Rechnen zum Kapitel «Diagramme und Funktionen» (Paket P25). Quellen: Rechenbuch Metall S. 61–63, Tabellenbuch Metall S. 58–59.

/** Steigung einer Geraden durch zwei Punkte: m = Δy : Δx */
export const steigung = (x1: number, y1: number, x2: number, y2: number) => (y2 - y1) / (x2 - x1);
/** Lineare Funktion y = m · x + b */
export const gerade = (m: number, b: number) => (x: number) => m * x + b;
/** x-Wert zu einem y-Wert: x = (y − b) : m */
export const xZu = (m: number, b: number, y: number) => (y - b) / m;
/** Schnittpunkt zweier Geraden y = m1 · x + b1 und y = m2 · x + b2 */
export function schnitt(m1: number, b1: number, m2: number, b2: number): [number, number] {
  const x = (b2 - b1) / (m1 - m2);
  return [x, m1 * x + b1];
}
/** Kreisfläche (Parabel, RB S. 62): A = π : 4 · d² */
export const kreisflaeche = (d: number) => (Math.PI / 4) * d * d;
/** Durchmesser zur Kreisfläche: d = √(4 · A : π) */
export const durchmesser = (A: number) => Math.sqrt((4 * A) / Math.PI);
/** Mittelpunktswinkel im Kreisdiagramm (TB S. 59): α = 360° · x : 100 % */
export const mittelpunktswinkel = (x: number) => (360 * x) / 100;
/** Anteil in % zu einem Mittelpunktswinkel */
export const anteil = (alpha: number) => (alpha / 360) * 100;
/** Steigung in Prozent */
export const prozentSteigung = (dh: number, dl: number) => (dh / dl) * 100;
/** Drehzahl n in 1/min aus v_c in m/min und d in mm */
export const drehzahl = (vc: number, d: number) => (vc * 1000) / (Math.PI * d);
/** Drehzahlreihe einer Bohrmaschine (RB S. 64, Bild 1) */
export const STUFEN = [31.5, 45, 63, 90, 125, 180, 250, 355, 500, 710, 1000, 1400];
/** Nächst kleinere Stufe (v_c wird nicht überschritten). */
export const stufeUnter = (n: number) => [...STUFEN].reverse().find((s) => s <= n + 1e-9) ?? STUFEN[0];

/** Tellerfeder, Kennwerte Tabellenbuch S. 58: s in mm, F in N */
export const TELLER: [number, number][] = [[0, 0], [0.3, 600], [0.6, 1000], [1.0, 1300], [1.3, 1400]];

/** Glatte, monotone Kennlinie durch Messpunkte (Fritsch-Carlson). Gibt f(x) zurück. */
export function kennlinie(pts: [number, number][]): (x: number) => number {
  const n = pts.length, h: number[] = [], d: number[] = [], m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h[i] = pts[i + 1][0] - pts[i][0]; d[i] = (pts[i + 1][1] - pts[i][1]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > pts[i + 1][0]) i++;
    const t = (x - pts[i][0]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

/** Kleinste «runde» Teilung (1-2-5-Reihe) pro 10 mm, die für alle Werte reicht. */
export function teilung(ymax: number, L: number): number {
  const noetig = ymax / (L / 10);
  for (let e = -2; e < 8; e++) for (const k of [1, 2, 5]) { const t = k * 10 ** e; if (t >= noetig - 1e-9) return +t.toFixed(6); }
  return noetig;
}
