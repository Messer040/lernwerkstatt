// Rechnungen zum Kapitel «Messgeräte und Genauigkeit». Nachgerechnet in tests/messgeraete-buch.test.ts.

/** Fehlergrenze Zeigergerät: Prozent vom Endwert des Messbereichs. */
export const gZeiger = (klasse: number, endwert: number) => (klasse / 100) * endwert;
/** Fehlergrenze Digitalgerät: Prozent vom Messwert plus n Digit. digit = Wert der letzten Stelle. */
export const gDigital = (prozent: number, messwert: number, n: number, digit: number) => (prozent / 100) * messwert + n * digit;
/** Wert der letzten Stelle bei d Nachkommastellen. */
export const digit = (d: number) => 10 ** -d;
/** Parallaxe: Ablesefehler auf der Skala bei Zeigerabstand h und Blickwinkel w (Grad zur Senkrechten). */
export const parallaxe = (h: number, w: number) => h * Math.tan((w * Math.PI) / 180);
/** Zange: Summe der Ströme mit Vorzeichen. */
export const summe = (a: { i: number; rein: boolean }[]) => Math.abs(a.reduce((s, x) => s + (x.rein ? x.i : -x.i), 0));
/** Strom bei n Windungen durch die Zange. */
export const jeWindung = (anzeige: number, n: number) => anzeige / n;
/** Gepulste Gleichspannung mit Anteil d (Einschaltzeit : Periode). */
export const pwmMittel = (U: number, d: number) => U * d;
export const pwmEff = (U: number, d: number) => U * Math.sqrt(d);
/** Faktor, mit dem einfache Geräte vom Mittelwert auf den Effektivwert umrechnen (nur für Sinus richtig). */
export const FORMFAKTOR = Math.PI / (2 * Math.SQRT2);

/**
 * Leitet die Schaltung zwischen zwei Punkten? kanten: [von, nach, einWeg?]. Bei einWeg (Diode) fliesst der Prüfstrom nur von → nach.
 * plus = Punkt der roten Prüfspitze.
 */
export function leitet(kanten: [string, string, boolean?][], plus: string, minus: string): boolean {
  const da = new Set([plus]), offen = [plus];
  while (offen.length) {
    const p = offen.pop()!;
    for (const [a, b, eins] of kanten) {
      const z = a === p ? b : b === p && !eins ? a : undefined;
      if (z && !da.has(z)) { da.add(z); offen.push(z); }
    }
  }
  return da.has(minus);
}
/** Schaltung aus mi3 als Kanten: zu = geschlossene Kontakte, last = –PF1 und –MB1 eingesetzt. */
export const plan3 = (zu: string[], last = true): [string, string, boolean?][] => [
  ...(zu.includes('–SF1') ? [['A', 'C'] as [string, string]] : []),
  ...(zu.includes('–BG1') ? [['A', 'D'] as [string, string]] : []),
  ...(zu.includes('–SF0') ? [['+', 'A'] as [string, string]] : []),
  ...(!zu.includes('–KF1') ? [['A', 'P'] as [string, string]] : []),
  ...(last ? [['P', '0'], ['D', '0']] as [string, string][] : []),
  ['C', 'D', true], ['C', '0'],
];
