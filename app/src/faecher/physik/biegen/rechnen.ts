// Gestreckte Länge: kleine Radien mit Ausgleichswert v, grosse Radien mit der neutralen Faser in der Mitte.
// Quellen: Fachkunde Metall S. 112–113, Tabellenbuch Metall S. 386–387.

/** Ausgleichswerte v je Biegestelle bei Biegewinkel 90° (TB S. 387), Biegeradius r → [Blechdicke s, v] in mm. */
export const V90: Record<string, [number, number][]> = {
  1: [[0.4, 1.0], [0.6, 1.3], [0.8, 1.6], [1, 1.9]],
  1.6: [[0.4, 1.2], [0.6, 1.5], [0.8, 1.8], [1, 2.1], [1.5, 2.9]],
  2.5: [[0.4, 1.5], [0.6, 1.8], [0.8, 2.1], [1, 2.4], [1.5, 3.2], [2, 4.0], [2.5, 4.8]],
  4: [[0.6, 2.4], [0.8, 2.7], [1, 3.0], [1.5, 3.7], [2, 4.5], [2.5, 5.2], [3, 6.0], [3.5, 6.9]],
  6: [[0.8, 3.5], [1, 3.8], [1.5, 4.5], [2, 5.2], [2.5, 5.9], [3, 6.7], [3.5, 7.5], [4, 8.3], [4.5, 9.1], [5, 9.9]],
  10: [[1, 5.5], [1.5, 6.1], [2, 6.7], [2.5, 7.4], [3, 8.1], [3.5, 8.9], [4, 9.6], [4.5, 10.4], [5, 11.2], [6, 12.7]],
  16: [[1, 8.1], [1.5, 8.7], [2, 9.3], [2.5, 9.9], [3, 10.5], [3.5, 11.2], [4, 11.9], [4.5, 12.6], [5, 13.3], [6, 14.8], [8, 17.8], [10, 21.0]],
  20: [[1, 9.8], [1.5, 10.4], [2, 11.0], [2.5, 11.6], [3, 12.2], [3.5, 12.8], [4, 13.4], [4.5, 14.1], [5, 14.9], [6, 16.3], [8, 19.3], [10, 22.3]],
  25: [[1, 11.9], [1.5, 12.6], [2, 13.2], [2.5, 13.8], [3, 14.4], [3.5, 15.0], [4, 15.6], [4.5, 16.2], [5, 16.8], [6, 18.2], [8, 21.1], [10, 24.1]],
};
export const v90 = (r: number, s: number) => V90[r].find(([x]) => x === s)![1];
/** Bogenlänge der neutralen Faser in der Blechmitte: l = π · d_m · α : 360°, d_m = 2 · r + s. */
export const bogen = (r: number, s: number, al: number) => (Math.PI * (2 * r + s) * al) / 360;
/** Auf ganze mm aufrunden (TB S. 386, Fussnote). 1e-9: Rechenrauschen ausgleichen. */
export const auf = (x: number) => Math.ceil(x - 1e-9);
