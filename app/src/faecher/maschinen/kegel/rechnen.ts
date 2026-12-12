// Rechnen am Kegel. Alle Resultate der Aufgaben kommen von hier (geprüft in tests/kegel.test.ts).
// Bezeichnungen wie Rechenbuch Metall S. 212: D grosser, d kleiner Kegeldurchmesser, L Kegellänge,
// C Kegelverjüngung, C/2 Kegelneigung, α Kegelwinkel, α/2 Einstellwinkel (Kegelerzeugungswinkel).

export const GRAD = 180 / Math.PI;

/** Kegelverjüngung C = (D − d) : L als Zahl (0,2 bei 1 : 5). */
export const verjuengung = (D: number, d: number, L: number) => (D - d) / L;

/** Einstellwinkel α/2 in Grad: tan(α/2) = C : 2. */
export const einstellwinkel = (C: number) => Math.atan(C / 2) * GRAD;

/** Kegelwinkel α in Grad: α = 2 · α/2. */
export const kegelwinkel = (C: number) => 2 * einstellwinkel(C);

/** Kegelverjüngung aus dem Einstellwinkel (Grad): C = 2 · tan(α/2). */
export const cAusWinkel = (halb: number) => 2 * Math.tan(halb / GRAD);

/** Grad, Minuten, Sekunden. Sekunden mit Kommastellen (nicht gerundet), wie der Taschenrechner sie zeigt. */
export function gms(grad: number): { g: number; m: number; s: number } {
  const g = Math.floor(grad + 1e-12);
  const mr = (grad - g) * 60;
  const m = Math.floor(mr + 1e-9);
  const s = Math.max(0, (mr - m) * 60);
  return { g, m, s };
}

/** Dezimalgrad aus Grad, Minuten, Sekunden. */
export const dezimal = (g: number, m: number, s: number) => g + m / 60 + s / 3600;

const zwei = (n: number) => (n < 10 ? `0${n}` : String(n));

/** Grad, Minuten, Sekunden mit gerundeten Sekunden (st Stellen) und Übertrag bei 60. */
export function gmsRund(grad: number, st = 0): { g: number; m: number; s: number } {
  let { g, m, s } = gms(grad);
  const f = 10 ** st;
  s = Math.round(s * f) / f;
  if (s >= 60) { s -= 60; m += 1; }
  if (m >= 60) { m -= 60; g += 1; }
  return { g, m, s };
}

/** Text «16° 35′ 39″» (Sekunden gerundet auf st Stellen). */
export function gmsText(grad: number, st = 0): string {
  const { g, m, s } = gmsRund(grad, st);
  const sTxt = s.toFixed(st).replace('.', ',');
  return `${g}° ${zwei(m)}′ ${s < 10 ? '0' : ''}${sTxt}″`;
}

/** Zahl x in der Schreibweise 1 : x (höchstens 3 Stellen, ohne Nullen am Schluss). */
export const einsZu = (x: number) => `1 : ${x.toFixed(3).replace('.', ',').replace(/,?0+$/, '')}`;

/**
 * Morsekegel 0 bis 6: Kegelverjüngung C = 1 : x (x als Text, 3 Stellen wie im Tabellenbuch).
 * Quelle: Klausur 1 Maschinentechnik «Kegel» (aus dem Tabellenbuch abgeschrieben, vom Lehrer als richtig bewertet),
 * Morsekegel 4 mit 1 : 19,254 auch im Rechenbuch Metall S. 213, Morsekegel 5 mit 1 : 19,002 auch in der Klausur, Abb. 4.
 */
export const MORSE = ['19,212', '20,047', '20,020', '19,922', '19,254', '19,002', '19,180'] as const;
export const morseX = (n: number) => Number(MORSE[n].replace(',', '.'));

/** Morsekegel 0 bis 6: Prüfmass d_1 in mm und Einstellwinkel α/2 in Grad (Tabellenbuch S. 254, DIN 228-1). */
export const MORSE_D1 = [9.045, 12.065, 17.78, 23.825, 31.267, 44.399, 63.348] as const;
export const MORSE_HALB_TB = ['1,491', '1,429', '1,431', '1,438', '1,488', '1,507', '1,493'] as const;

/** Steilkegel: C = 7 : 24 (Klausur Nr. 1, Rechenbuch S. 213 Nr. 5). */
export const STEIL_C = 7 / 24;

/** Steilkegel A40 am Fräsdorn: D = 44,45 mm, Kegellänge 65,4 mm (Rechenbuch S. 213, Bild 4). */
export const A40 = { D: 44.45, L: 65.4 } as const;

/** Normalkraft am Kegel ohne Reibung (kN, wenn F_a in kN): F_N = F_a : sin(α/2) (Machine World S. 55, Aufgabe 2.5.3). */
export const normalkraft = (Fa: number, C: number) => Fa / Math.sin(Math.atan(C / 2));

/** Radialer Weg h (Radiusänderung), wenn die Nabe den axialen Weg s auf den Kegel geschoben wird: h = s · C : 2. */
export const radialWeg = (s: number, C: number) => (s * C) / 2;
