// Kapitel «Stahl und Gusseisen: Bezeichnungen» (Buchpaket P33, 11.12.2026).
// Quellen: TB S. 128–147, 171–174; FK S. 349–361; NA S. 311–320, 344–345. Eigene Worte, kein Buchtext.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';
import { einteilung, faktorTafel, grafit, gussname, kerbTafel, kurzname, nummer } from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

const BEGRIFFE: Begriff[] = [
  q('Wie heisst die kurze Werkstoffangabe aus Buchstaben und Zahlen, z. B. für eine Welle «42CrMo4»?', 'Kurzname', 'Er besteht aus Hauptsymbolen und Zusatzsymbolen. Gebildet nach Verwendung (S235JR) oder nach der chemischen Zusammensetzung (42CrMo4).',
    { bild: () => kurzname('42CrMo4'), merk: 'Hauptsymbole sagen die Art, Zusatzsymbole die Besonderheiten.' }),
  q('Wie heisst die sechsstellige Bezeichnung aus Ziffern und Punkt, z. B. 1.7225?', 'Werkstoffnummer', '1 = Stahl, dann zwei Ziffern Stahlgruppe, dann Zählnummer. Gut für die Datenverarbeitung.',
    { bild: () => nummer('1.7225'), falle: 'Die Zählnummer sagt nichts über Gehalt oder Festigkeit.' }),
  q('Mit welcher Zahl wird bei niedriglegierten Stählen der Gehalt von Cr, Mn, Ni, Si, W oder Co multipliziert?', 'Faktor 4', 'Zum Beispiel 16MnCr5: Mn = 5 : 4 = 1,25 %. Mo, V, Al, Cu, Pb, Ti haben den Faktor 10.',
    { bild: () => faktorTafel({ hervor: 'Cr' }), merk: 'Gehalt = Zahl im Namen : Faktor.' }),
  q('Welcher Kennbuchstabe zeigt, dass mindestens ein Legierungselement 5 % oder mehr hat?', 'X (hochlegiert)', 'Nach X stehen die Gehalte direkt in Prozent. Nur der Kohlenstoff wird durch 100 geteilt.',
    { bsp: 'X5CrNi18-10: 0,05 % C, 18 % Cr, 10 % Ni.', bild: () => kurzname('X5CrNi18-10') }),
  q('Wie heissen die Stähle mit dem Kurzzeichen HS und den Gehalten in der Reihenfolge W-Mo-V-Co?', 'Schnellarbeitsstahl', 'HS6-5-2-5 = 6 % W, 5 % Mo, 2 % V, 5 % Co. Für Bohrer, Fräser, Drehmeissel bis etwa 600 °C.'),
  q('Wie heisst die Zahl vor den Elementen, die den Kohlenstoffgehalt mal 100 angibt?', 'Kennzahl für Kohlenstoff', 'C-Gehalt = Kennzahl : 100. Beispiel C45E: 0,45 % C.', { falle: 'Nicht durch 10 oder 4 teilen. Für C immer 100.' }),
  q('Was zeigen die Zusatzsymbole JR, J0, J2 und K2 bei Stählen für den Stahlbau?', 'Kerbschlagarbeit', 'J = 27 J, K = 40 J. R = bei +20 °C, 0 = bei 0 °C, 2 = bei −20 °C. Sagt, wie zäh der Stahl in der Kälte bleibt.',
    { bild: () => kerbTafel({ hervor: 'J2' }) }),
  q('Wie heissen Stähle mit besonders hoher Reinheit, genauer Zusammensetzung und gesichertem Ergebnis beim Härten?', 'Edelstähle', 'Unlegiert (C45E) oder legiert (42CrMo4). Gegenteil: Qualitätsstähle.',
    { falle: '«Edelstahl» heisst nicht «rostfrei». C45E rostet.', bild: () => einteilung({ hervor: 'ue' }) }),
  q('Wie heissen Stähle mit mindestens 10,5 % Chrom und höchstens 1,2 % Kohlenstoff?', 'Nichtrostende Stähle', 'Eigene Gruppe: korrosionsbeständig, hitzebeständig oder warmfest. Beispiel X5CrNi18-10.', { bild: () => einteilung({ hervor: 'nr' }) }),
  q('Wie heisst Gusseisen, dessen Grafit als feine Blättchen im Gefüge liegt?', 'Gusseisen mit Lamellengrafit (EN-GJL, Grauguss)', 'Dämpft Schwingungen, gleitet gut, gut zerspanbar, aber spröde. Für Maschinenbetten und Gehäuse.',
    { bild: () => grafit('L', { name: true }), falle: 'Die Lamellen wirken wie Kerben: kleine Zugfestigkeit, Bruchdehnung etwa 1 %.' }),
  q('Wie heisst Gusseisen, dessen Grafit kugelig ist und das fast so zäh ist wie Stahlguss?', 'Gusseisen mit Kugelgrafit (EN-GJS)', 'Kaum Kerbwirkung: hohe Festigkeit und Bruchdehnung. Für Kurbelwellen, Radträger, grosse Zahnräder.',
    { bild: () => gussname('EN-GJS-400-18'), bsp: 'EN-GJS-400-18: R_m = 400 N/mm², A = 18 %.' }),
  q('Wie heisst Gusseisen, das lange geglüht wird, so dass Temperkohle in Flocken entsteht?', 'Temperguss (EN-GJMW, EN-GJMB)', 'W = entkohlend geglüht (weiss), B = nicht entkohlend geglüht (schwarz). Zäher als Grauguss.', { bild: () => grafit('M', { name: true }) }),
  q('Welcher Buchstabe steht vor dem Stahl-Kurznamen, wenn das Teil gegossen ist, z. B. bei GE240?', 'G (Stahlguss)', 'Stahlguss ist in Formen gegossener Stahl. Der Rest des Kurznamens bleibt gleich, die Werkstoffnummer auch (1.xxxx).'),
  q('Wie heissen Stähle mit wenig Kohlenstoff, deren Rand aufgekohlt und gehärtet wird?', 'Einsatzstähle', 'Harter, verschleissfester Rand, zäher Kern. Beispiel 16MnCr5 für Zahnräder.'),
  q('Wie heissen Stähle mit etwa 0,2 bis 0,65 % C, die durch Härten und hohes Anlassen fest und zäh werden?', 'Vergütungsstähle', 'Für dynamisch hoch beanspruchte Teile wie Getriebewellen. Beispiel 42CrMo4, C45E.'),
  q('Wie heissen Stähle mit mehr Schwefel (zum Teil Blei), die kurze Späne bilden?', 'Automatenstähle', 'Für Massendrehteile auf Drehautomaten. Beispiel 11SMnPb30, 10S20.', { falle: 'Nicht schweissbar und nicht gleichmässig härtbar.' }),
];

export const bezeichnung: Kapitel = {
  id: 'bezeichnung',
  title: 'Stahl und Gusseisen: Bezeichnungen',
  kurz: 'Einteilung der Stähle, Kurznamen nach Verwendung und Zusammensetzung, Faktoren, Werkstoffnummern, Gusseisen und Stahlguss, Stahlsorten wählen',
  formeln: [
    { name: 'Kohlenstoffgehalt aus der Kennzahl', f: eq('C-Gehalt = Kennzahl : 100'), g: 'C45E: 45 : 100 = 0,45 % C. Gilt für C-Stähle, niedrig- und hochlegierte Stähle' },
    { name: 'Gehalt bei niedriglegierten Stählen', f: eq('Gehalt = Zahl im Namen : Faktor'), g: 'Faktor 4: Cr, Co, Mn, Ni, Si, W · 10: Al, Be, Cu, Mo, Nb, Pb, Ta, Ti, V, Zr · 100: C, Ce, N, P, S · 1000: B (TB S. 133; FK und NA nennen weniger Elemente)' },
    { name: 'Beispiel niedriglegiert', f: eq('42CrMo4 → 0,42 % C, Cr = 4 : 4 = 1 %, wenig Mo'), g: 'Elemente nach fallendem Gehalt. Ohne Zahl = nur wenig vorhanden' },
    { name: 'Hochlegiert (X)', f: eq('X5CrNi18-10 → 0,05 % C, 18 % Cr, 10 % Ni'), g: 'Mindestens ein Element ab 5 %. Gehalte direkt in %, nur C durch 100' },
    { name: 'Schnellarbeitsstahl (HS)', f: eq('HS6-5-2-5 → W-Mo-V-Co = 6-5-2-5 %'), g: 'Kein C-Wert im Namen. Reihenfolge immer W, Mo, V, Co' },
    { name: 'Nach Verwendung', f: eq('S235JR → Stahlbau, R_e = 235 N/mm², 27 J bei +20 °C'), g: 'S Stahlbau, E Maschinenbau, P Druckbehälter, B Beton, L Leitungsrohre, R Schienen, Y Spannstahl. J = 27 J, K = 40 J; R +20 °C, 0 = 0 °C, 2 = −20 °C' },
    { name: 'Zusatz für das Erzeugnis', f: eq('+N normalgeglüht · +A weichgeglüht · +QT vergütet · +C kaltverfestigt · +Z feuerverzinkt'), g: 'Mit Pluszeichen angehängt, auch an die Werkstoffnummer (1.7225+QT)' },
    { name: 'Werkstoffnummer Stahl', f: eq('1 . 72 25 = Stahl . Stahlgruppe Zählnummer'), g: '00–07, 90–97 unlegierte Qualitätsstähle · 10–18 unlegierte Edelstähle · 08, 09, 98, 99 legierte Qualitätsstähle · 20–89 legierte Edelstähle (40–45 nichtrostend)' },
    { name: 'Gusseisen-Kurzname', f: eq('EN-GJS-400-18 → Kugelgrafit, R_m = 400 N/mm², A = 18 %'), g: 'L Lamellen, S Kugel, M Temperkohle (MW weiss, MB schwarz), V vermicular, N grafitfrei. HB215 = Härte statt R_m. NA schreibt «Graphit»' },
    { name: 'Gusseisen-Nummer', f: eq('5 . 3 1 05 = Gusseisen . Grafit Matrix Kennziffer'), g: 'Grafit: 1 lamellar, 2 vermicular, 3 kugelig, 4 Temperkohle, 5 grafitfrei · Matrix: 1 Ferrit, 2 Ferrit/Perlit, 3 Perlit, 4 Ausferrit, 5 Austenit, 6 Ledeburit' },
    { name: 'Stahlguss', f: eq('G + Stahl-Kurzname, z. B. GE240, G34CrMo4'), g: 'Werkstoffnummer wie Stahl (1.xxxx)' },
    { name: 'Grenze Stahl / Gusseisen', f: eq('Stahl: C unter 2 % · nichtrostend: Cr ≥ 10,5 %, C ≤ 1,2 %'), g: 'Ausnahme: einige hochlegierte Cr-Stähle (X210CrW12) über 2 % C (NA S. 311)' },
  ],
  karten: [
    { id: 'einteilung', title: 'Einteilung der Stähle', ziel: 'Du teilst Stähle nach Zusammensetzung (unlegiert, legiert, nichtrostend) und Güte (Qualitäts-, Edelstahl) ein.' },
    { id: 'verwendung', title: 'Kurznamen nach Verwendung', ziel: 'Du liest und bildest Namen wie S235JR, E295, P265GH und S355J2+N.' },
    { id: 'chemie', title: 'Kurznamen nach Zusammensetzung', ziel: 'Du rechnest C- und Legierungsgehalte aus C45E, 42CrMo4, X5CrNi18-10 und HS6-5-2-5 und bildest Namen.', hilfreich: ['einteilung'] },
    { id: 'nummer', title: 'Werkstoffnummern', ziel: 'Du liest Werkstoffnummern von Stahl (1.xxxx) und Gusseisen (5.xxxx) und findest sie im Tabellenbuch.', hilfreich: ['einteilung'] },
    { id: 'guss', title: 'Gusseisen und Stahlguss', ziel: 'Du liest EN-GJL, EN-GJS, EN-GJM und G-Namen und kennst die Eigenschaften der Grafitformen.' },
    { id: 'wahl', title: 'Stahlsorten und Werkstoff wählen', ziel: 'Du wählst zur Aufgabe des Bauteils die passende Stahlsorte oder den Gusswerkstoff.', hilfreich: ['verwendung', 'chemie', 'guss'] },
  ],
  erkl: {
    lesen: [
      'Der Name steht gross. Jeder Baustein hat eine eigene Farbe und eine Klammer.',
      'Violett: Kennbuchstabe (S, C, X, HS, G, GJ). Blau: Kennzahl C oder Festigkeit.',
      'Grün: Legierungselemente oder Grafitform. Orange: Gehalte oder Bruchdehnung. Magenta: Zusatzsymbole.',
      'Die Legende darunter erklärt jeden Baustein. Ein «?» zeigt, was gefragt ist.',
    ],
    alltag: 'Wie eine Postadresse: Land, Ort, Strasse, Hausnummer. Jeder Teil der Bezeichnung hat seinen festen Platz und seine Bedeutung.',
    falle: 'Bei niedriglegierten Stählen nie die Zahl direkt als Prozent lesen: erst durch den Faktor teilen. Und «Edelstahl» heisst nicht «rostfrei».',
    test: 'C = Kennzahl : 100. Ohne X: Gehalt = Zahl : Faktor (4, 10, 100, 1000). Mit X: Gehalt direkt. S235 = Streckgrenze 235 N/mm². EN-GJS-400-18 = Kugelgrafit, 400 N/mm², 18 %.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
