// Kapitel «Nichteisenmetalle und Sinterwerkstoffe» (Buchpaket P48, 11.12.2026).
// Quellen: FK S. 362–368; TB S. 124–125, 177–191; NA S. 346–364. Eigene Worte, kein Buchtext.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

const BEGRIFFE: Begriff[] = [
  q('Wie heissen alle Metalle und Legierungen, bei denen Eisen nicht den grössten Anteil hat?', 'Nichteisenmetalle (NE-Metalle)', 'Eingeteilt nach der Dichte in Leichtmetalle und Schwermetalle, nach der Herstellung in Knet- und Gusslegierungen.',
    { bild: () => B.dichteBalken() }),
  q('Wie heissen NE-Metalle mit einer Dichte unter 5 kg/dm³?', 'Leichtmetalle', 'Aluminium (2,7), Magnesium (1,7) und Titan (4,5 kg/dm³). Wichtig im Fahrzeug- und Flugzeugbau.',
    { falle: 'Titan ist mit 4,5 kg/dm³ noch ein Leichtmetall.' }),
  q('Wie heissen NE-Metalle mit einer Dichte über 5 kg/dm³?', 'Schwermetalle', 'Zum Beispiel Kupfer, Zink, Zinn, Nickel, Blei. Das TB nennt als Grenze auch 4,5 kg/dm³.'),
  q('Wie heissen Legierungen, die durch Walzen, Strangpressen, Ziehen oder Schmieden zu Halbzeug geformt werden?', 'Knetlegierungen', 'Bei Aluminium mit «EN AW» bezeichnet (W = wrought), bei Kupfer mit «CW».', { bsp: 'EN AW-5754, CuZn37 (CW508L)' }),
  q('Wie heisst die Wärmebehandlung aus Lösungsglühen (≈ 500 °C), Abschrecken und Auslagern bei Al-Legierungen?', 'Aushärten', 'Für die Serien 2000 (AlCu), 6000 (AlMgSi) und 7000 (AlZn). Die Endfestigkeit kommt nach Stunden (warm) oder einigen Tagen (kalt).',
    { bild: () => B.aushaerten(), merk: 'T4 = kalt ausgelagert, T6 = warm ausgelagert.' }),
  q('Was bedeutet die erste Ziffer in EN AW-5754?', 'Legierungsgruppe (Serie)', '1 Rein-Al, 2 AlCu, 3 AlMn, 4 AlSi, 5 AlMg, 6 AlMgSi, 7 AlZn, 8 sonstige. Die übrigen Ziffern sind die Sorten-Nummer.',
    { bild: () => B.alKnet({ nr: '5754', k: 'Al Mg3' }) }),
  q('Wie heisst der Werkstoffzustand -H14 bei einem Al-Blech?', 'kaltverfestigt, 1/2-hart', 'H12 1/4-hart, H14 1/2-hart, H16 3/4-hart, H18 4/4-hart. O = weichgeglüht, T = wärmebehandelt.'),
  q('Welche Buchstaben stehen bei einem Aluminium-Gussstück vor der Nummer?', 'EN AC', 'C = cast (Guss). Dann fünf Ziffern: die ersten zwei sind die Legierungsgruppe, z. B. 42 = Al Si7Mg.',
    { bild: () => B.alGuss({ nr: '42000', v: 'K', z: 'T6' }), falle: 'Giessverfahren bei Al: S, K, D, L. Bei Kupfer: GS, GM, GZ, GC, GP.' }),
  q('Welcher Metallwerkstoff hat die kleinste Dichte (rund 1/4 von Stahl) und brennt als Span?', 'Magnesium', 'Meist als Druckguss für leichte Gehäuse. Brände nur mit Löschern der Brandklasse D löschen, nie mit Wasser.'),
  q('Wie heisst die Kupfer-Zink-Legierung mit goldgelber Farbe?', 'Messing (CuZn)', '5 bis 40 % Zink. Gut umformbar, giessbar und spanbar. Mit Blei (CuZn36Pb3) für Automatendrehteile.',
    { bild: () => B.cuName('CuZn36Pb3') }),
  q('Wie heisst die Kupfer-Zinn-Legierung mit guten Gleiteigenschaften?', 'Zinnbronze (CuSn)', '2 bis 15 % Zinn, goldbraun. Für Gleitlager, Schneckenräder, Spindelmuttern, Federn. Beispiel CuSn8P.'),
  q('Wie ist die Werkstoffnummer CW508L aufgebaut?', 'Werkstoffnummer für Kupfer', 'C = Kupfer, W = Knetwerkstoff (C = Guss), 508 = Zählnummer, L = Gruppe (Kupfer-Zink, Zweistoff).',
    { bild: () => B.cuNr('CW508L') }),
  q('Was bedeutet «-R420» hinter einer Kupferlegierung?', 'Mindestzugfestigkeit 420 N/mm²', 'Zustandsbezeichnung: R Zugfestigkeit, H Härte, Y 0,2-%-Dehngrenze, A Bruchdehnung, D gezogen, M wie gefertigt.'),
  q('Wie heisst das Glühen gepresster Metallpulver-Rohteile unter der Schmelztemperatur, bei dem die Körner zusammenwachsen?', 'Sintern', 'Ablauf: Pulver mischen, Pressen, Sintern, Nachbehandeln. Sinterstahl bei etwa 1000 bis 1300 °C.',
    { bild: () => B.sinterAblauf() }),
  q('Wie heisst der Anteil des Volumens, der bei einem Sinterteil mit Metall gefüllt ist?', 'Raumerfüllung R_x', 'Bestimmt die Klasse: A 75 %, B 80 %, C 85 %, D 90 %, E 94 %. Porenraum = 100 % − R_x.',
    { bild: () => B.poren('C'), bsp: 'SINT-D10: R_x = 90 %, Porenraum 10 %.' }),
  q('Woraus bestehen Hartmetalle?', 'Carbide und Bindemetall', 'Harte Carbidteilchen (z. B. Wolframcarbid WC) in zähem Cobalt. Hergestellt durch Flüssigsintern.'),
];

export const neMetalle: Kapitel = {
  id: 'ne-metalle',
  title: 'Nichteisenmetalle und Sinterwerkstoffe',
  kurz: 'Leicht- und Schwermetalle, Dichte und Masse, Aluminium (EN AW, EN AC), Magnesium, Titan, Kupfer und Legierungen (CuZn, CuSn, CW-Nummern), Sinterwerkstoffe',
  formeln: [
    { name: 'Masse aus Dichte und Volumen', f: eq('m = ρ · V'), g: 'ρ in kg/dm³ = g/cm³. Mg 1,74 · Al 2,7 · Ti 4,5 · Zn 7,13 · Stahl 7,85 · Cu 8,96 · Pb 11,3 (TB S. 124–125; FK: Cu 8,94)' },
    { name: 'Gleiches Teil, anderer Werkstoff', f: eq('m_2 = m_1 · ρ_2 : ρ_1'), g: 'Al ≈ 1/3 von Stahl, Mg ≈ 1/4, Ti ≈ 0,6 (rund 40 % leichter)' },
    { name: 'Leicht- / Schwermetall', f: eq('ρ < 5 kg/dm³ → Leichtmetall'), g: 'FK S. 362. TB S. 186: Grenze in der Fachliteratur auch 4,5 kg/dm³' },
    { name: 'Al-Knetlegierung', f: eq('EN AW-5754 [Al Mg3]-H14'), g: 'AW Knet · 1. Ziffer Serie: 1 Rein-Al, 2 Cu, 3 Mn, 4 Si, 5 Mg, 6 MgSi, 7 Zn · Gehalte direkt in % · Zustand hinten' },
    { name: 'Zustand Al-Halbzeug', f: eq('F · O · H111 · H12 … H18 · T4 · T6'), g: 'F Herstellzustand, O weichgeglüht, H kaltverfestigt (H14 = 1/2-hart), T4 lösungsgeglüht + kalt ausgelagert, T6 + warm ausgelagert' },
    { name: 'Al-Gusslegierung', f: eq('EN AC-42000-K-T6 = EN AC-Al Si7Mg'), g: 'AC Guss · 2 Ziffern = Gruppe (21 AlCu, 42 AlSi7Mg, 44 AlSi, 51 AlMg) · S Sand, K Kokille, D Druck, L Fein' },
    { name: 'Aushärten (Serie 2000, 6000, 7000)', f: eq('Lösungsglühen ≈ 500 °C → Abschrecken → Auslagern'), g: 'FK S. 363, NA S. 353' },
    { name: 'Magnesium und Titan', f: eq('MgAl8Zn F29 → R_m = 10 · 29 = 290 N/mm²'), g: 'Mg-Guss EN-MCMgAl8Zn1 (FK: EN MC-MgAl8Zn1) · Titan Ti1 (rein), TiAl6V4 (R_m ≈ 900 N/mm²)' },
    { name: 'Kupfer: Kurzname', f: eq('CuZn36Pb3 → 36 % Zn, 3 % Pb, Rest Cu'), g: 'Gehalte in %, fallend. Guss: -C hinten (CuSn12-C), Verfahren GS, GM, GZ, GC, GP. FK alt: G-CuSn12Pb' },
    { name: 'Kupfer: Werkstoffnummer', f: eq('CW508L = Cu · Knet · Zählnummer · Gruppe'), g: 'W Knet, C Guss, B Block · A/B Cu, G CuAl, H CuNi, J CuNiZn, K CuSn, L/M CuZn, N/P CuZnPb, R/S CuZn-Mehrstoff' },
    { name: 'Kupfer: Zustand', f: eq('R420 · H160 · Y450 · A007'), g: 'R Mindestzugfestigkeit (N/mm²), H Härte, Y 0,2-%-Dehngrenze, A Bruchdehnung (%), D gezogen, M wie gefertigt' },
    { name: 'Sintermetall', f: eq('SINT-D10: Klasse D (R_x 90 %) · 1 = Stahl mit 1–5 % Cu'), g: 'AF Filter, A/B Gleitlager, C–E Formteile, F sintergeschmiedet. Schreibweise nach Normen-Auszug (gilt); TB schreibt «Sint-D 10»' },
    { name: 'Porenraum', f: eq('Porenraum = 100 % − R_x'), g: 'Öl in einem Sinterlager: V_Öl = Porenraum · V' },
    { name: 'Dichte eines Sinterteils', f: eq('ρ = R_x · ρ_voll'), g: 'SINT-D10: 0,90 · 7,85 = 7,07 kg/dm³ (NA: 6,8 … 7,2)' },
  ],
  karten: [
    { id: 'einteilung', title: 'Einteilung, Dichte und Masse', ziel: 'Du teilst NE-Metalle in Leicht- und Schwermetalle ein und rechnest Massen mit m = ρ · V.' },
    { id: 'aluminium', title: 'Aluminium-Knetlegierungen', ziel: 'Du liest EN AW-Bezeichnungen (Serie, Gehalte, Zustand) und weisst, welche Legierungen aushärtbar sind.', hilfreich: ['einteilung'] },
    { id: 'leicht', title: 'Al-Guss, Magnesium und Titan', ziel: 'Du liest EN AC-Bezeichnungen und kennst Eigenschaften und Gefahren von Magnesium und Titan.', hilfreich: ['aluminium'] },
    { id: 'kupfer', title: 'Kupfer und Kupferlegierungen', ziel: 'Du liest Kurznamen (CuZn37), Werkstoffnummern (CW508L) und Zustände (R420) und kennst Messing und Bronze.' },
    { id: 'sinter', title: 'Sinterwerkstoffe', ziel: 'Du kennst den Ablauf beim Sintern, liest SINT-Kurznamen und rechnest mit der Raumerfüllung.' },
    { id: 'wahl', title: 'Werkstoff wählen', ziel: 'Du wählst zum Bauteil den passenden NE- oder Sinterwerkstoff und findest falsche Werkstoffe.', hilfreich: ['aluminium', 'kupfer', 'sinter'] },
  ],
  erkl: {
    lesen: [
      'Die Bezeichnung steht gross. Jeder Baustein hat eine eigene Farbe und eine Klammer.',
      'Violett: Kennbuchstaben (AW, AC, Cu, SINT). Grün und Orange: Elemente mit Gehalt in %. Blau: Nummern.',
      'Magenta: Zustand oder Giessverfahren. Die Legende darunter erklärt jeden Baustein.',
      'Ein «?» zeigt, was gefragt ist. Bei Bauteilen steht der Werkstoff im Schild unten.',
    ],
    alltag: 'Eine Getränkedose (Aluminium), ein Wasserhahn (Messing) und ein Laptop-Gehäuse (Magnesium): Jeder Werkstoff wurde wegen einer Eigenschaft gewählt.',
    falle: 'Bei NE-Metallen gibt es keine Faktoren wie bei Stahl: Die Zahl hinter dem Element ist direkt der Gehalt in %. Und die Giessverfahren haben bei Al und Cu verschiedene Buchstaben.',
    test: 'm = ρ · V. Leichtmetall unter 5 kg/dm³. EN AW = Al-Knet, EN AC = Al-Guss, Serie 2/6/7 aushärtbar. CuZn = Messing, CuSn = Bronze. SINT-Klasse = Raumerfüllung.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
