// Einträge für «Nachschlagen» und deren Bilder. Quellen: Rechenbuch Metall S. 54–60, Tabellenbuch Metall S. 21, 25–27.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

/** Die Aufgaben schreiben «Formel ohne Zahlen» selbst in die erste Zeile (mit Bruchstrich), wie im Kapitel «Formeln umstellen». */
export const FORMELN: Record<string, string[]> = Object.fromEntries([...Array(30)].map((_, i) => [`vo${i + 1}`, []]));

const RB = 'Rechenbuch Metall', TB = 'Tabellenbuch Metall';
const w = (id: string, quelle: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `vo-${id}`, thema: 'Volumen und Masse', art, titel, text, kapitel: 'volumen', quelle: `${quelle}, 10.12.2026`, datum: '2026-12-10', ...o,
});

export const WISSEN: Wissen[] = [
  w('arten', `${RB} S. 54`, 'bild', 'Grundkörper', '<b>Gleichdick:</b> Würfel, Prisma, Zylinder. <b>Spitz:</b> Pyramide, Kegel. <b>Abgestumpft:</b> Pyramidenstumpf, Kegelstumpf. Dazu Kugel und Kugelabschnitt. Alle anderen Teile setzt man daraus zusammen.', { bild: 'mathe-vo-koerper' }),
  w('gleichdick', `${RB} S. 54, ${TB} S. 25`, 'formel', 'Gleichdicke Körper', 'Grundfläche mal Höhe. Zylinder: A = π · d² : 4. Hohlzylinder: V = π · h : 4 · (D² − d²). Mantelfläche des Zylinders: A_M = π · d · h. Oberfläche des Quaders: A_O = 2 · (l · b + l · h + b · h).', { formel: 'V = A · h', bild: 'mathe-vo-hohl' }),
  w('spitz', `${RB} S. 54, ${TB} S. 25–26`, 'formel', 'Pyramide und Kegel', 'Ein spitzer Körper hat ein Drittel vom gleichdicken Körper mit gleicher Grundfläche und Höhe. Mantelhöhe des Kegels: h_s = √(h² + (d : 2)²). Mantelfläche des Kegels: A_M = π · d · h_s : 2.', { formel: 'V = A · h : 3', bild: 'mathe-vo-kegel' }),
  w('stumpf', `${RB} S. 54, ${TB} S. 26`, 'formel', 'Kegelstumpf und Pyramidenstumpf', 'Kegelstumpf: V = π · h : 12 · (D² + d² + D · d). Pyramidenstumpf: V = h : 3 · (A_1 + A_2 + √(A_1 · A_2)). In der Klammer stehen immer drei Summanden. A_1 ist die Grundfläche, A_2 die Deckfläche.', { formel: 'V = π · h : 12 · (D² + d² + D · d)', bild: 'mathe-vo-stumpf' }),
  w('kugel', `${RB} S. 54, ${TB} S. 26`, 'formel', 'Kugel und Kugelabschnitt', 'Kugel: V = π · d³ : 6, Oberfläche A_O = π · d². Kugelabschnitt: V = π · h² · (d : 2 − h : 3), Mantelfläche A_M = π · d · h, Oberfläche A_O = π · h · (2 · d − h). d ist immer der Durchmesser der ganzen Kugel.', { formel: 'V = π · d³ : 6', bild: 'mathe-vo-abschnitt' }),
  w('zusammen', `${TB} S. 27, QN Flächen, Volumen, Masse`, 'merksatz', 'Zusammengesetzte Körper', 'Teil in Grundkörper zerlegen und nummerieren. Werkstoff zählt plus, Bohrungen und Nuten zählen minus. Fehlende Längen aus den Kettenmassen holen. Sind alle Teile gleich dick: zuerst die ganze Fläche, dann einmal mal die Dicke.', { formel: 'V = V_1 + V_2 − V_3', bild: 'mathe-vo-plan' }),
  w('dichte', `${RB} S. 55`, 'formel', 'Masse und Dichte', 'Dichte in kg/dm³: Aluminium 2,7 · Titan 4,5 · Gusseisen 7,3 · Stahl 7,85 · Kupfer 8,9 · Blei 11,3 · Gold 19,3 · Wasser 1,0. Gase in kg/m³ (0 °C, 1,013 bar): Luft 1,293 · Sauerstoff 1,43 · Wasserstoff 0,09.', { formel: 'm = V · ρ' }),
  w('einheit', `${RB} S. 27 und 55`, 'merksatz', 'Dichte: gleiche Zahl, andere Einheit', '1 kg/dm³ = 1 g/cm³ = 1 t/m³ = 1000 kg/m³. Rechne mit passenden Paaren: V in dm³ und kg/dm³ ergibt kg. V in cm³ und g/cm³ ergibt g. Volumen: 3 Stellen pro Stufe, also 1 dm³ = 1 000 000 mm³.', { bild: 'mathe-vo-wuerfel' }),
  w('gewicht', `${RB} S. 55`, 'formel', 'Gewichtskraft', 'Die Masse m (kg) ist überall gleich. Die Gewichtskraft F_G (N) hängt von der Fallbeschleunigung g ab. Normwert 9,80665 m/s², gerechnet wird mit 9,81 m/s² = 9,81 N/kg. Zwischen Pol und Äquator schwankt g leicht.', { formel: 'F_G = m · g' }),
  w('tabelle', `${RB} S. 57, ${TB} S. 27`, 'formel', 'Längen- und flächenbezogene Masse', 'm′ ist die Masse pro Meter (Stäbe, Rohre, Profile) in kg/m. Bei Drähten steht sie in kg/1000 m. m″ ist die Masse pro m² Blech in kg/m². Ohne Tabelle: m″ = ρ · s, denn 1 m² mit 1 mm Dicke sind genau 1 dm³. Stahlblech 1,5 mm: 11,8 kg/m².', { formel: 'm = m′ · l und m = m″ · A', bild: 'mathe-vo-tafel' }),
  w('umformen', `${RB} S. 60`, 'formel', 'Volumen beim Umformen', 'Beim Schmieden, Pressen und Stauchen bleibt das Volumen gleich. Geht etwas als Grat oder Abbrand verloren, braucht das Rohteil mehr: V_a = V_e · (1 + q). V_a = Anfangsvolumen, V_e = Endvolumen, q = Zuschlagsfaktor (6 % = 0,06).', { formel: 'V_a = V_e · (1 + q)', bild: 'mathe-vo-zugabe' }),
  w('rohlaenge', `${RB} S. 60, ${TB} S. 21`, 'formel', 'Rohlänge beim Schmieden', 'A_1 = Querschnitt des Rohteils, l_1 = Ausgangslänge der Zugabe, A_2 = Querschnitt des geschmiedeten Teils, l_2 = seine Länge. Nach l_1 umstellen: l_1 = A_2 · l_2 · (1 + q) : A_1.', { formel: 'A_1 · l_1 = A_2 · l_2 · (1 + q)', bild: 'mathe-vo-zapfen' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'mathe-vo-koerper': () => B.uebersicht(),
  'mathe-vo-hohl': () => B.hohl({ D: 50, d: 34, h: 70 }, true),
  'mathe-vo-kegel': () => B.kegel({ d: 60, h: 70 }, true),
  'mathe-vo-stumpf': () => B.pyramidenstumpf({ l1: 120, b1: 80, l2: 72, b2: 48, h: 70 }, true),
  'mathe-vo-abschnitt': () => B.kugelabschnitt({ d: 50, h: 18 }, true),
  'mathe-vo-plan': () => B.plan({ zapfen: 'zylinder', nr: [1, 2, 3] }),
  'mathe-vo-wuerfel': () => B.wuerfel('7,85 kg', '7,85 g'),
  'mathe-vo-tafel': () => B.tafel('s'),
  'mathe-vo-zugabe': () => B.zugabe(),
  'mathe-vo-zapfen': () => B.zapfen({ b: 60, h: 30, d: 28, l2: 90, l1: 35 }, true),
};
