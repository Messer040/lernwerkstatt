// Kapitel «Volumen und Masse» (Paket P8, 10.12.2026).
// Quellen: Rechenbuch Metall S. 54–60, Tabellenbuch Metall S. 21 und 25–27, Prüfung QN Flächen, Volumen, Masse, Gewichtskraft.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';
import { ABGLEICH_AP } from './abgleich-ap';
import * as B from './bilder';

const fo = (s: string) => eq(alsHtml(s));
const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const volumen: Kapitel = {
  id: 'volumen',
  title: 'Volumen und Masse',
  kurz: 'Prisma, Zylinder, Kegel, Stumpf, Kugel, zusammengesetzte Teile, Dichte, Masse, Gewichtskraft, Rohlänge beim Umformen',
  formeln: [
    { name: 'Prisma und Zylinder', f: fo('V = A · h'), g: 'Zylinder: A = π · d² : 4. Längen in mm ergeben mm³' },
    { name: 'Hohlzylinder', f: fo('V = [π · h|4] · (D² − d²)'), g: 'D aussen, d innen. Zuerst quadrieren, dann abziehen' },
    { name: 'Mantelfläche Zylinder', f: fo('A_M = π · d · h'), g: 'Umfang mal Höhe. Oberfläche = Mantel + 2 · Kreis' },
    { name: 'Oberfläche Quader', f: fo('A_O = 2 · (l · b + l · h + b · h)'), g: 'Würfel: A_O = 6 · l²' },
    { name: 'Pyramide und Kegel', f: fo('V = [A · h|3]'), g: 'Ein Drittel des gleichdicken Körpers' },
    { name: 'Mantel des Kegels', f: `${fo('A_M = [π · d · h_s|2]')} &nbsp; ${fo('h_s = √[h² + ([d|2])²]')}`, g: 'h_s = Mantelhöhe (schräg gemessen)' },
    { name: 'Kegelstumpf', f: fo('V = [π · h|12] · (D² + d² + D · d)'), g: 'D unten, d oben. Drei Summanden in der Klammer' },
    { name: 'Pyramidenstumpf', f: fo('V = [h|3] · (A_1 + A_2 + √[A_1 · A_2])'), g: 'A_1 Grundfläche, A_2 Deckfläche' },
    { name: 'Kugel', f: `${fo('V = [π · d³|6]')} &nbsp; ${fo('A_O = π · d²')}`, g: 'd = Kugeldurchmesser' },
    { name: 'Kugelabschnitt', f: `${fo('V = π · h² · ([d|2] − [h|3])')} &nbsp; ${fo('A_M = π · d · h')}`, g: 'd = Durchmesser der ganzen Kugel, h = Höhe der Kappe' },
    { name: 'Masse', f: fo('m = V · ρ'), g: 'kg = dm³ · kg/dm³ oder g = cm³ · g/cm³. Stahl: ρ = 7,85 kg/dm³' },
    { name: 'Gewichtskraft', f: fo('F_G = m · g'), g: 'F_G in N, m in kg, g = 9,81 m/s² = 9,81 N/kg' },
    { name: 'Masse mit Tabelle', f: `${fo('m = m′ · l')} &nbsp; ${fo('m = m″ · A')}`, g: 'm′ in kg/m (Draht: kg/1000 m), m″ in kg/m². Ohne Tabelle: m″ = ρ · s' },
    { name: 'Umformen', f: fo('V_a = V_e · (1 + q)'), g: 'V_a Anfangsvolumen, V_e Endvolumen, q Zuschlagsfaktor für Grat und Abbrand' },
    { name: 'Rohlänge', f: fo('l_1 = [A_2 · l_2 · (1 + q)|A_1]'), g: '1 = Rohteil, 2 = geschmiedetes Teil' },
    { name: 'Volumeneinheiten', f: eq('1 dm³ = 1 l = 1000 cm³ = 1 000 000 mm³'), g: 'Pro Stufe 3 Stellen' },
  ],
  karten: [
    { id: 'gleichdick', title: 'Prisma, Zylinder, Hohlzylinder', ziel: 'Du rechnest Volumen, Mantel und Oberfläche gleichdicker Körper und wechselst sicher zwischen mm³, cm³, dm³ und Liter.' },
    { id: 'spitz', title: 'Kegel, Pyramide, Stumpf, Kugel', ziel: 'Du erkennst den Körper, wählst die richtige Formel und denkst an das Drittel.', hilfreich: ['gleichdick'] },
    { id: 'zusammen', title: 'Zusammengesetzte Körper', ziel: 'Du zerlegst ein Werkstück wie an der Prüfung in Teilkörper und zählst sie zusammen oder ziehst sie ab.', hilfreich: ['gleichdick', 'spitz'] },
    { id: 'masse', title: 'Dichte, Masse, Gewichtskraft', ziel: 'Du rechnest aus dem Volumen die Masse und die Gewichtskraft und bestimmst einen Werkstoff über die Dichte.', hilfreich: ['gleichdick'] },
    { id: 'tabelle', title: 'Masse mit Tabellenwerten', ziel: 'Du rechnest mit der längenbezogenen und der flächenbezogenen Masse.', hilfreich: ['masse'] },
    { id: 'umformen', title: 'Volumen beim Umformen', ziel: 'Du rechnest Anfangsvolumen und Rohlänge mit Zuschlag für Grat und Abbrand.', hilfreich: ['zusammen'] },
  ],
  erkl: {
    lesen: [
      '<span class="cL">Blau</span> sind die Abmessungen. ⌀ heisst Durchmesser, □ heisst quadratisch, SW heisst Schlüsselweite. Alles ohne Einheit ist in mm.',
      'Schräg schraffiert ist geschnittener Werkstoff. Weiss ist Luft.',
      'Die Strichpunktlinie ist die Mittellinie. Das schmale Kreuz auf einer Fläche heisst: Diese Fläche ist eben (Vierkant).',
      'Orange ist das Rohteil, das im fertigen Teil steckt. Gesucht ist meist seine Länge l_1.',
    ],
    alltag: 'Knetmasse: Du kannst aus einer Kugel eine lange Wurst rollen. Länge und Dicke ändern sich, das Volumen bleibt gleich. Bleibt etwas an den Händen kleben, ist das der Verlust. Davon brauchst du am Anfang mehr.',
    falle: 'd statt r quadrieren, das Drittel beim Kegel vergessen, bei Volumen durch 100 statt durch 1000 teilen, cm³ mit kg/dm³ mischen oder den Zuschlag abziehen statt dazuzählen.',
    test: 'geg / ges / lös. Teilkörper nummerieren, jedes Volumen einzeln, dann zusammenzählen. In dm³ umrechnen, m = V · ρ, F_G = m · g. Resultat mit Einheit doppelt unterstreichen.',
  },
  begriffe: [
    q('Wie heissen Körper, deren Querschnitt über die ganze Höhe gleich bleibt?', 'Gleichdicke Körper', 'Würfel, Prisma und Zylinder. Volumen = Grundfläche mal Höhe.', { merk: 'V = A · h', bsp: 'Rundstahl, Flachstahl, jedes Strangpressprofil.', bild: () => B.koerper('zylinder') }),
    q('Welcher Körper entsteht, wenn man die Spitze eines Kegels parallel zur Grundfläche abschneidet?', 'Kegelstumpf', 'Er hat zwei verschieden grosse Kreise: D und d. In der Formel stehen D², d² und D · d.', { falle: 'Mit dem mittleren Durchmesser rechnen. Das ist nur ungefähr richtig.', bild: () => B.koerper('kegelstumpf') }),
    q('Wie heisst die Kappe, die ein ebener Schnitt von einer Kugel abtrennt?', 'Kugelabschnitt', 'V = π · h² · (d : 2 − h : 3). d ist der Durchmesser der ganzen Kugel, h die Höhe der Kappe.', { falle: 'Den Schnittkreis messen und als d einsetzen.', bild: () => B.kugelabschnitt({ d: 50, h: 18 }, true) }),
    q('Wie heisst die Fläche rundherum, ohne Boden und Deckel?', 'Mantelfläche', 'Beim Zylinder wird sie abgerollt ein Rechteck: Umfang π · d mal Höhe h.', { merk: 'Formelzeichen A_M. Mit Boden und Deckel: Oberfläche A_O.' }),
    q('Wie heisst beim Kegel die Strecke vom Rand der Grundfläche schräg bis zur Spitze?', 'Mantelhöhe', 'Formelzeichen h_s. Sie ist die Hypotenuse im rechtwinkligen Dreieck aus h und d : 2.', { falle: 'h einsetzen, wo h_s stehen muss.', bild: () => B.kegel({ d: 60, h: 70 }, true) }),
    q('Welche Grösse sagt, wie viel Masse in 1 dm³ eines Stoffes steckt?', 'Dichte', 'Formelzeichen ρ (rho). ρ = m : V. Stahl 7,85 kg/dm³, Aluminium 2,7 kg/dm³.', { merk: 'kg/dm³, g/cm³ und t/m³ haben dieselbe Zahl.', falle: 'kg/dm³ mit cm³ mischen.', bild: () => B.wuerfel('7,85 kg', '7,85 g') }),
    q('Welche Grösse in kg ist auf der Erde und auf dem Mond gleich?', 'Masse', 'm = V · ρ. Sie hängt nur vom Volumen und vom Stoff ab, nicht vom Ort.', { falle: 'Mit der Gewichtskraft verwechseln. Diese hat die Einheit N.' }),
    q('Mit welcher Kraft zieht die Erde einen Körper an?', 'Gewichtskraft', 'F_G = m · g mit g = 9,81 m/s² = 9,81 N/kg. Einheit Newton.', { bsp: '1 kg drückt mit rund 10 N auf den Tisch.' }),
    q('Wie heisst der Tabellenwert m′ in kg/m für Stäbe, Rohre und Profile?', 'Längenbezogene Masse', 'm = m′ · l. Bei Drähten steht m′ oft in kg/1000 m.', { bsp: 'Rundstahl ⌀22: 2,98 kg/m. 6,3 m davon haben 18,8 kg.', falle: 'Bei Draht die 1000 m übersehen.' }),
    q('Wie heisst der Tabellenwert m″ in kg/m² für Bleche?', 'Flächenbezogene Masse', 'm = m″ · A. Ohne Tabelle: m″ = ρ · s. 1 m² mit 1 mm Dicke sind 1 dm³.', { bsp: 'Stahlblech 1,5 mm: 11,8 kg/m².', bild: () => B.tafel('s') }),
    q('Wie heisst der Werkstoffverlust durch Zunder beim Erwärmen zum Schmieden?', 'Abbrand', 'Er geht verloren. Das Rohteil braucht darum mehr Volumen als das Fertigteil.', { merk: 'Verlust kommt dazu: V_a = V_e · (1 + q).', falle: 'Den Verlust abziehen.' }),
    q('Wie heisst der dünne Rand, der beim Gesenkschmieden seitlich aus der Form quillt?', 'Grat', 'Er wird danach abgetrennt. Sein Volumen muss im Rohteil schon enthalten sein.', { bild: () => B.nockenwelle({ d: 45, l: 540 }) }),
    q('Wie heisst die Zahl q, mit der man Grat und Abbrand einrechnet?', 'Zuschlagsfaktor', 'q = Verlust geteilt durch Endvolumen V_e. 6 % heisst q = 0,06, also mal 1,06.', { falle: 'Mit 1,6 statt 1,06 rechnen.', bild: () => B.zugabe() }),
  ],
  aufgaben: [...AUFGABEN, ...ABGLEICH_AP, ...ABWECHSLUNG],
};
