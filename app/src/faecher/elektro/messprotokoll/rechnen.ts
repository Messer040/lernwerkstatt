// Rechnungen zum Kapitel «Messprotokoll und Kennlinien». Werte in V, A, Ω, W (sonst steht die Einheit im Namen).
// Buchwerte: Automatiker-Lehrgang S. 29–53, geprüft in tests/messprotokoll-buch.test.ts.
export type P2 = [number, number];

/** Höchster Strom, den ein Widerstand mit der Leistung P aushält. */
export const iMax = (P: number, R: number) => Math.sqrt(P / R);
/** Höchste Spannung an einem Widerstand mit der Leistung P. */
export const uMax = (P: number, R: number) => Math.sqrt(P * R);
/** Letzte Messstufe unter U_max. */
export const letzteStufe = (Umax: number, schritt: number) => Math.floor(Umax / schritt) * schritt;
/** Abweichung in % vom Sollwert (mit Vorzeichen). */
export const abw = (ist: number, soll: number) => ((ist - soll) / soll) * 100;
export const parallel = (a: number, b: number) => (a * b) / (a + b);
/** Glühlampe: I = I_N · (U : U_N)^n. Mit n = 0,5 gibt ein Viertel der Spannung genau den halben Strom. */
export const lampe = (U: number, UN: number, IN: number, n = 0.5) => IN * (U / UN) ** n;
/** Erwärmung: Endwert minus Rest, der mit der Zeit kleiner wird (t und T in Minuten). */
export const waerme = (t: number, t0: number, d: number, T: number) => t0 + d * (1 - Math.exp(-t / T));
/** Diode: vereinfachte Durchlasskennlinie in mA. */
export const diode = (U: number) => 20 * Math.exp((U - 0.7) / 0.075);
/** Scheinleistung bei Drehstrom. */
export const s3 = (U: number, I: number) => Math.sqrt(3) * U * I;

/** Wertetabelle der 24-V-Lampe (Lehrgang S. 40): Strom in mA bei 1, 2, … 24 V. */
export const LAMPE_BUCH = [16.7, 25.4, 33.3, 39.1, 45.2, 50, 55.2, 59.9, 64.3, 68.5, 72.7, 76.5, 80.5, 84.1, 87.6, 91, 94.2, 97.5, 100.9, 103.7, 106.8, 109.8, 112.8, 115.5];
