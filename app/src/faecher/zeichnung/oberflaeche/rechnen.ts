// Rechnen zu Oberflächenangaben (Paket G1). Quelle: Normen-Auszug S. 89, Tabellenbuch S. 100.

/** Anzahl Messwerte über dem Grenzwert. Gleich gross zählt nicht. */
export const anzahlUeber = (werte: number[], grenz: number) => werte.filter((v) => v > grenz + 1e-9).length;
/** 16%-Regel: gut, wenn nicht mehr als 16 % der Werte über dem Grenzwert liegen. */
export const gut16 = (ueber: number, n: number) => ueber / n <= 0.16 + 1e-9;
/** So viele von n Werten dürfen nach der 16%-Regel höchstens darüber liegen. */
export const erlaubteUeber = (n: number) => Math.floor(0.16 * n + 1e-9);
/** Grösster Einzelwert der letzten Strecke, damit der Mittelwert gleich soll ist. */
export const letztesRz = (soll: number, bekannt: number[]) => (bekannt.length + 1) * soll - bekannt.reduce((a, b) => a + b, 0);
