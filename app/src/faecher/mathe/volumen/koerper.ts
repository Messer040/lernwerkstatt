// Formeln für Volumen, Flächen und Dichte, wie im Rechenbuch Metall S. 54–60 und Tabellenbuch Metall S. 25–27.
// Anzeige und Bild rechnen mit denselben Funktionen. Längen in mm ergeben mm² und mm³.
const PI = Math.PI;

export const kreis = (d: number) => (PI * d * d) / 4;
export const vZyl = (d: number, h: number) => kreis(d) * h;
export const vHohl = (D: number, d: number, h: number) => (PI * h * (D * D - d * d)) / 4;
export const vKegel = (d: number, h: number) => (kreis(d) * h) / 3;
export const mantelhoehe = (d: number, h: number) => Math.hypot(h, d / 2);
export const aMantelKegel = (d: number, h: number) => (PI * d * mantelhoehe(d, h)) / 2;
export const vKegelstumpf = (D: number, d: number, h: number) => ((PI * h) / 12) * (D * D + d * d + D * d);
export const vPyrStumpf = (A1: number, A2: number, h: number) => (h / 3) * (A1 + A2 + Math.sqrt(A1 * A2));
export const vKugel = (d: number) => (PI * d ** 3) / 6;
export const aKugel = (d: number) => PI * d * d;
export const vKugelabschnitt = (d: number, h: number) => PI * h * h * (d / 2 - h / 3);
export const aMantelAbschnitt = (d: number, h: number) => PI * d * h;
/** Regelmässiges Sechseck aus der Schlüsselweite. */
export const sechseck = (SW: number) => 0.866 * SW * SW;

/** Fallbeschleunigung in m/s² (= N/kg). */
export const g = 9.81;

/** Dichte in kg/dm³ (= g/cm³), Rechenbuch Metall S. 55, Tabelle 1. */
export const RHO = { Aluminium: 2.7, Titan: 4.5, Gusseisen: 7.3, Stahl: 7.85, Kupfer: 8.9, Blei: 11.3, Gold: 19.3, Wasser: 1 } as const;
export type Stoff = keyof typeof RHO;
