// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Grundrechnen (P21, 11.12.2026).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

/** Leer: Jeder Lösungsweg zeigt seine Formel ohne Zahlen schon selbst. */
export const FORMELN: Record<string, string[]> = {};

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `gr-${id}`, thema: 'Grundrechnen', art, titel, text, kapitel: 'grundrechnen', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;

export const WISSEN: Wissen[] = [
  w('reihenfolge', 'merksatz', 'Reihenfolge beim Rechnen', '1. Klammern, 2. Punktrechnungen (mal, geteilt), 3. Strichrechnungen (plus, minus). Innerhalb derselben Stufe von links nach rechts. Der Bruchstrich wirkt wie eine Klammer um Zähler und Nenner.', RB('12–13'), { bild: 'gr-reihenfolge' }),
  w('klammer', 'formel', 'Klammern auflösen', 'Plus vor der Klammer: Klammer weglassen, nichts ändern. Minus vor der Klammer: Klammer weglassen und jedes Vorzeichen darin umdrehen. Faktor vor der Klammer: jedes Glied multiplizieren.', RB('11–12'), { formel: 'a − (b − c) = a − b + c · a · (b + c) = ab + ac' }),
  w('runden', 'merksatz', 'Kaufmännisch runden', 'Nur die erste wegfallende Ziffer entscheidet: 0 bis 4 abrunden, 5 bis 9 aufrunden. Nie stufenweise runden: 2,3457 auf 1 Stelle ist 2,3, nicht 2,4.', RB('11')),
  w('bruch', 'begriff', 'Zähler, Nenner, Brucharten', 'Der <b>Nenner</b> sagt, in wie viele gleiche Teile das Ganze geteilt ist. Der <b>Zähler</b> zählt die Teile. Echter Bruch: Zähler kleiner als Nenner (Wert unter 1). Unechter Bruch: Zähler grösser (über 1). Gemischte Zahl: 1 1/4.', RB('14'), { bild: 'gr-bruch' }),
  w('erweitern', 'formel', 'Erweitern, kürzen, addieren', 'Erweitern und kürzen: Zähler und Nenner mit derselben Zahl multiplizieren oder teilen. Der Wert bleibt. Aus Summen darf man nicht kürzen. Addieren: zuerst gleicher Nenner (Hauptnenner), dann nur die Zähler addieren.', RB('14'), { formel: 'a : b = (a · c) : (b · c)' }),
  w('dezimal', 'formel', 'Bruch und Dezimalzahl', 'Bruch → Dezimalzahl: Zähler durch Nenner (3/8 = 0,375). Dezimalzahl → Bruch: Ziffern nach dem Komma in den Zähler, im Nenner 1 mit so vielen Nullen, wie es Stellen hat, dann kürzen (0,48 = 48/100 = 12/25). Zoll: mal 25,4 mm.', RB('14')),
  w('potenz', 'formel', 'Potenzen und Potenzregeln', 'Der Exponent zählt, wie oft die Basis als Faktor vorkommt: 5³ = 5 · 5 · 5 = 125. Gleiche Basis: beim Multiplizieren Exponenten addieren, beim Dividieren subtrahieren. Gleicher Exponent: Basen multiplizieren. a⁻ⁿ = 1 : aⁿ, a⁰ = 1.', RB('15–16'), { bild: 'gr-potenz', formel: 'xᵐ · xⁿ = xᵐ⁺ⁿ' }),
  w('zehner', 'formel', 'Zehnerpotenzen und Vorsätze', 'Grosse und kleine Zahlen schreibt man als m · 10ⁿ mit m zwischen 1 und 10. Der Exponent zählt die Stellen, um die das Komma wandert. Vorsätze: Mikro µ = 10⁻⁶, Milli m = 10⁻³, Kilo k = 10³, Mega M = 10⁶. Toleranzen: 1 µm = 10⁻³ mm.', RB('15'), { bild: 'gr-zehner', formel: '4\'200\'000 = 4,2 · 10⁶' }),
  w('rechner', 'merksatz', 'Taschenrechner-Fallen', 'Brüche: Zähler und Nenner je in Klammern. ×10ˣ (EXP, EE) heisst schon «mal 10 hoch», also nie «× 10» davor. Der Rechner rechnet −3² = −9, erst (−3)² gibt 9.', 'Lernwerkstatt'),
  w('wurzel', 'formel', 'Wurzeln', 'Wurzelziehen ist die Umkehrung des Potenzierens. √16 = 4, denn 4 · 4 = 16. ∛27 = 3. Produkt und Bruch darf man aufteilen: √(9 · 16) = 3 · 4. Summe und Differenz nicht: √(9 + 16) = 5, nicht 7.', RB('17'), { bild: 'gr-wurzel', formel: '√(a · b) = √a · √b' }),
  w('zahlensysteme', 'formel', 'Dual- und Hexadezimalzahlen', 'Dual (Basis 2): Ziffern 0 und 1, Stellenwerte 1, 2, 4, 8, 16 … Hexadezimal (Basis 16): 0 bis 9 und A (10) bis F (15), Stellenwerte 1, 16, 256 … In Dezimal: Ziffer mal Stellenwert, alles addieren. Zurück: Restverfahren, Reste von unten nach oben. 4 Dualstellen = 1 Hex-Ziffer.', RB('9–10'), { bild: 'gr-stellen', formel: 'z₁₀ = Σ Ziffer · Stellenwert' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'gr-reihenfolge': () => B.reihenfolge([{ t: '8 · ' }, { t: '(3 − 2)', s: 1 }, { t: ' + 4 · ' }, { t: '(16 − 5)', s: 1 }], { zeilen: ['= 8 · 1 + 4 · 11', '= 8 + 44'], erg: '= 52' }),
  'gr-bruch': () => B.stab({ n: 8, z: 3, n2: 24, z2: 9, titel: 'Bruch' }),
  'gr-potenz': () => B.teile('potenz', { a: '5', b: '3', w: '125', namen: ['Basis', 'Exponent', 'Potenzwert'] }),
  'gr-zehner': () => B.zahlenstrahl({ von: -6, bis: 6, teil: 1, jeder: 3, text: (v) => `10${B.hoch(v)}`, text2: (v) => ({ '-6': 'µ', '-3': 'm', 0: '–', 3: 'k', 6: 'M' } as Record<string, string>)[String(v)] ?? '', titel: 'Zehnerpotenzen' }),
  'gr-wurzel': () => B.teile('wurzel', { a: '3', b: '27', w: '3', namen: ['Wurzelexponent', 'Radikand', 'Wert der Wurzel'] }),
  'gr-stellen': () => B.stellen({ basis: 16, ziffern: 'A2F', summe: 'z_10 = 256 · 10 + 16 · 2 + 1 · 15 = {2607}' }),
};
