// Rechenregeln des Kapitels, einmal für Aufgaben, Erklärungen und Tests.
/** Mittelwert der Gleichspannung ohne Diodenverluste. U_S = Effektivwert der Wechselspannung. */
export const F_E1 = Math.SQRT2 / Math.PI; // 0,450
export const F_B2 = (2 * Math.SQRT2) / Math.PI; // 0,900
/** Im Buch gerundet: 0,45 und 0,9. Damit wird gerechnet. */
export const mittelE1 = (us: number) => 0.45 * us;
export const mittelB2 = (us: number) => 0.9 * us;
/** Durchlassspannung einer Si-Diode in V (Annahme der Aufgaben). */
export const UF = 0.7;
/** Höchste Spannung am Kondensator hinter der Brücke B2. */
export const spitze = (us: number) => Math.SQRT2 * us - 2 * UF;
/** Welligkeit ΔU in V: Laststrom in mA, Entladezeit in ms, C in µF. */
export const welle = (imA: number, tms: number, cuF: number) => (imA * tms) / cuF;
/** Nennspannungen von Elkos in V. */
export const NENN = [10, 16, 25, 35, 50, 63];
export const elko = (u: number) => NENN.find((n) => n >= 1.2 * u)!;
/** Strom in mA aus V und Ω. */
export const mA = (u: number, r: number) => (u / r) * 1000;
