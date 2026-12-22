// Kapitel «Formeln umstellen, Grössen, Einheiten» (Paket P1, 05.12.2026).
// Quellen: Rechenbuch Metall S. 24–34, Prüfung QN Gleichungen (BBZ BL). Buchaufgaben: privat in aufgabenbank/rechenbuch-metall/.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { ABWECHSLUNG } from './abwechslung';
import { EINHEITEN } from './einheiten';
import { GLEICHUNGEN } from './gleichungen';
import { RECHNEN } from './rechnen';
import { UMSTELLEN } from './umstellen';

const fo = (s: string) => eq(alsHtml(s));

export const formeln: Kapitel = {
  id: 'formeln',
  title: 'Formeln umstellen, Grössen, Einheiten',
  kurz: 'Gleichungen lösen, Formeln umstellen, Vorsätze, Einheiten umrechnen',
  formeln: [
    { name: 'Gleichung lösen', f: `${fo('34 + x = 69')} &nbsp;| − 34 &nbsp; ${fo('x = 35')}`, g: 'Auf beiden Seiten dasselbe rechnen. Gegenrechnung: Plus ↔ Minus, Mal ↔ geteilt, Quadrat ↔ Wurzel' },
    { name: 'Produkt umstellen', f: `${fo('F_1 · l_1 = F_2 · l_2')} → ${fo('l_2 = [F_1 · l_1|F_2]')}`, g: 'Faktor bei der gesuchten Grösse: auf beiden Seiten durch ihn teilen' },
    { name: 'Bruch umstellen', f: `${fo('P = [F · s|t]')} → ${fo('t = [F · s|P]')}`, g: 'Nenner zuerst wegschaffen: beide Seiten mal t' },
    { name: 'Quadrat umstellen', f: `${fo('A = [π · d²|4]')} → ${fo('d = √[[4 · A|π]]')}`, g: 'Am Schluss die Wurzel über die ganze Seite ziehen' },
    { name: 'Grösse', f: eq('12 kN = 12 · 10³ N = 12 000 N'), g: 'Grösse = Zahlenwert · Einheit. Vorsatz = Zehnerpotenz (Z = x · K)' },
    { name: 'Vorsätze', f: eq('µ = 10⁻⁶ · m = 10⁻³ · k = 10³ · M = 10⁶'), g: 'Von Vorsatz zu Vorsatz meist Faktor 1000 (3 Stellen)' },
    { name: 'Stellen pro Stufe', f: eq('1 cm = 10 mm · 1 cm² = 100 mm² · 1 cm³ = 1000 mm³'), g: 'Länge 1, Fläche 2, Volumen 3 Stellen. 1 l = 1 dm³, 1 ml = 1 cm³' },
    { name: 'inch', f: eq('1 inch = 25,4 mm'), g: 'mm → inch: durch 25,4' },
    { name: 'Zahlenwertgleichung', f: fo('M = [9550 · P|n]'), g: 'M in N · m, P in kW, n in 1/min. Nur mit diesen Einheiten' },
  ],
  karten: [
    { id: 'gleichung', title: 'Gleichungen lösen', ziel: 'Du löst Gleichungen mit Klammern, Brüchen und x im Nenner Schritt für Schritt (| …) wie an der Prüfung.' },
    { id: 'umstellen', title: 'Formeln umstellen', ziel: 'Du stellst Formeln nach jeder Grösse um, auch mit Bruch, Klammer und Wurzel, und rechnest mit Einheiten.', hilfreich: ['gleichung'] },
    { id: 'einheiten', title: 'Grössen und Einheiten', ziel: 'Du rechnest Vorsätze, Flächen, Volumen, Liter und inch sicher um.' },
    { id: 'rechnen', title: 'Rechnen mit Grössen', ziel: 'Du rechnest Formeln mit gemischten Einheiten, Zahlenwertgleichungen und dem Taschenrechner richtig aus.', hilfreich: ['umstellen', 'einheiten'] },
  ],
  erkl: {
    lesen: [
      'Waage: Links und rechts vom Gleichheitszeichen ist gleich viel. Was du auf einer Seite rechnest, rechnest du auch auf der anderen.',
      'Rechts neben jeder Zeile steht der Schritt für beide Seiten, z. B. «| − 34» oder «| · t». «| T» heisst: nur den Term umformen.',
      'Violett: die gesuchte Grösse und das Resultat (doppelt unterstrichen). Blau: Längen und Masse. Magenta: Kräfte.',
    ],
    alltag: 'Eine Balkenwaage mit zwei Schalen: Nimmst du links 1 kg weg, musst du rechts auch 1 kg wegnehmen, sonst kippt sie.',
    falle: 'Nur eine Seite verändern, Minus vor der Klammer übersehen, den Kehrwert erwischen oder die Wurzel nur über einen Teil ziehen.',
    test: 'Gegenrechnung auf beiden Seiten. Vor dem Einsetzen alle Grössen in passende Einheiten umrechnen. Am Schluss Probe machen.',
  },
  aufgaben: [...GLEICHUNGEN, ...UMSTELLEN, ...EINHEITEN, ...RECHNEN, ...ABWECHSLUNG],
};
