// Rechenwege zur Parallelschaltung. Geprüft mit den Beispielen und Aufgaben aus dem Elektro-Rechenbuch 3.7.3 (tests/elektro-parallel-buch.test.ts).

/** Ersatzwiderstand beliebig vieler paralleler Widerstände. */
export const parallelR = (...r: number[]) => 1 / r.reduce((s, x) => s + 1 / x, 0);
/** Fehlender Widerstand: Ersatzwiderstand R und alle anderen Zweige sind bekannt. */
export const fehltR = (R: number, ...andere: number[]) => 1 / (1 / R - andere.reduce((s, x) => s + 1 / x, 0));
/** Einzelwiderstand, wenn R beim Zurückschalten von n auf k gleiche Zweige um dR wächst. */
export const einzelR = (dR: number, n: number, k: number) => (dR * n * k) / (n - k);
/** Ersatzwiderstand vor dem Zuschalten: R sinkt um dR, der Strom steigt an U um dI (A). */
export const vorherR = (U: number, dR: number, dI: number) => dR / 2 + Math.sqrt((dR * dR) / 4 + (U * dR) / dI);
/** Nachkommastellen für drei zählende Ziffern. */
export const st = (x: number) => Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x) * 1.0000001)));
