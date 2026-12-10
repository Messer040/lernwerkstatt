// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Flächen und Verschnitt.
// Formelzeichen wie im Tabellenbuch Metall S. 22–24 und Rechenbuch Metall S. 48–53, 241.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  fl1: ['1 cm² = 10 mm · 10 mm = 100 mm²'],
  fl2: ['A = l · b'],
  fl3: ['A = l²', 'e = √2 · l'],
  fl4: ['A = l · b'],
  fl5: ['l_m = (l_1 + l_2) : 2', 'A = l_m · b'],
  fl6: ['A = (l_1 + l_2) : 2 · b', 'l_2 = 2 · A : b − l_1'],
  fl7: ['a² = l · b', 'l = a² : b', 'x = √(2 · a²)'],
  fl8: ['h = 1/2 · √3 · l', 'A = l · h : 2'],
  fl9: ['D = SW : cos 30°', 't = (D − SW) : 2', 'A ≈ 0,866 · SW²'],
  fl10: ['SW = D · cos 30°', 't = (D − SW) : 2', 'A ≈ 0,866 · SW²'],
  fl11: ['l = D · sin(180° : n)', 'd = √(D² − l²)', 'A = n · l · d : 4'],
  fl12: ['A = π · d² : 4'],
  fl13: ['A = π · d² : 4', 'd = √(4 · A : π)'],
  fl14: ['b = (D − d) : 2', 'd_m = (D + d) : 2', 'A = π : 4 · (D² − d²)'],
  fl15: ['A = π · D · d : 4'],
  fl16: ['A = π · d² : 4', 'A = π · r²'],
  fl17: ['A = π · D² : 4', 'd = √(4 · A : (π · n))'],
  fl18: ['l_B = π · r · α : 180°', 'A = π · d² : 4 · α : 360°'],
  fl19: ['A = π · (R² − r²) · α : 360°'],
  fl20: ['l = 2 · r · sin(α : 2)', 'b = r · (1 − cos(α : 2))', 'A = (l_B · r − l · (r − b)) : 2'],
  fl21: ['A = A_1 + A_2 + A_3', 'A_2 = l_m · h_2'],
  fl22: ['A = A_1 + A_2 − A_3 − A_4'],
  fl23: ['A = A_1 − 2 · A_2'],
  fl24: ['A = l · s + (b − s) · s'],
  fl25: ['A_W = A_1 + A_2', 'A_V = A_Ges − A_W', 'A_V% = (A_Ges − A_W) : A_Ges · 100 %'],
  fl26: ['B = d + 2 · a', 'V = d + e', 'η = R · A : (V · B)'],
  fl27: ['A_W = π · d · h + π · d² : 4', 'A = A_W · (1 + Zuschlag : 100 %)'],
  fl28: ['A = A_W · (1 + p : 100 %)', 'A_Ges = A_W : (1 − p : 100 %)'],
  fl29: ['A_V% = (A_Ges − A_W) : A_Ges · 100 %'],
  fl30: ['L_A = n · l_1', 'L_B = (n − 1) · l_m + l_1', 'A_V% = (A_Ges − A_W) : A_Ges · 100 %'],
  fl31: ['A = A_1 − A_2 + A_3'],
};

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `fl-${id}`, thema: 'Flächen und Verschnitt', art, titel, text, kapitel: 'flaechen', quelle: `${quelle}, 10.12.2026`, datum: '2026-12-10', ...o,
});
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;

export const WISSEN: Wissen[] = [
  w('einheiten', 'merksatz', 'Umrechnungszahl 100', 'Eine Fläche hat Länge und Breite. Jede gibt den Faktor 10, zusammen 10 · 10 = 100. Darum verschiebt sich das Komma pro Stufe um 2 Stellen.', RB('26'), { formel: '1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm²', bild: 'fl-raster' }),
  w('vierecke', 'formel', 'Vierecke', 'Rechteck, Raute (Rhombus) und Parallelogramm haben die gleiche Formel. b steht immer rechtwinklig auf l. Beim Quadrat sind l und b gleich. Das Eckenmass e ist die Diagonale.', TB('22'), { formel: 'A = l · b, Quadrat: A = l², e = √2 · l' }),
  w('trapez', 'formel', 'Trapez', 'l_1 und l_2 sind die parallelen Seiten. Aus ihnen bildet man den Mittelwert l_m. Danach rechnet man wie beim Rechteck.', TB('22'), { formel: 'l_m = (l_1 + l_2) : 2, A = l_m · b', bild: 'fl-trapez' }),
  w('dreieck', 'formel', 'Dreieck', 'Ein Dreieck ist halb so gross wie das Rechteck mit gleicher Länge und Breite. Beim gleichseitigen Dreieck genügt die Seite l.', TB('22–23'), { formel: 'A = l · b : 2, gleichseitig: A = 1/4 · √3 · l²', bild: 'fl-dreieck' }),
  w('sechskant', 'formel', 'Sechskant und Schlüsselweite', 'SW misst man über die Flächen, D über die Ecken. D ist auch der kleinste Rundstahl, aus dem der Sechskant ohne Fase entsteht. Pro Seite fräst man um t ab.', TB('23'), { formel: 'D = SW : cos 30°, A ≈ 0,866 · SW², t = (D − SW) : 2', bild: 'fl-sechskant' }),
  w('mehrkant', 'formel', 'Vierkant, Achtkant, Zwölfkant', 'Je mehr Ecken, desto näher liegen SW und D beieinander. Der Winkel ist 180° geteilt durch die Eckenzahl: 45° beim Vierkant, 22,5° beim Achtkant, 15° beim Zwölfkant.', TB('23'), { formel: 'Vierkant A = SW², Achtkant A ≈ 0,828 · SW², Zwölfkant A ≈ 0,804 · SW²' }),
  w('vieleck', 'formel', 'Regelmässiges Vieleck', 'D ist der Umkreis durch die Ecken, d der Inkreis an den Seiten, n die Eckenzahl.', RB('48'), { formel: 'l = D · sin(180° : n), d = √(D² − l²), A = n · l · d : 4', bild: 'fl-vieleck' }),
  w('kreis', 'merksatz', 'Kreis: d oder r?', 'Auf Zeichnungen steht der Durchmesser. Dazu gehört die Formel mit «: 4». Wer d in π · r² einsetzt, bekommt die vierfache Fläche. Doppelter Durchmesser heisst vierfache Fläche.', RB('50'), { formel: 'A = π · d² : 4 = π · r², d = √(4 · A : π)' }),
  w('ring', 'formel', 'Kreisring und Ellipse', 'Beim Ring zuerst quadrieren, dann abziehen. Oder den Ring als geraden Streifen denken: mittlerer Umfang mal Wanddicke b. Bei der Ellipse sind D und d die ganzen Achsen.', TB('24'), { formel: 'A = π : 4 · (D² − d²) = π · d_m · b, Ellipse: A = π · D · d : 4', bild: 'fl-ring' }),
  w('ausschnitt', 'formel', 'Kreisausschnitt', 'Begrenzt von zwei Radien und dem Bogen, wie ein Stück Torte. Der Winkel α sagt, welcher Teil vom ganzen Kreis es ist.', TB('24'), { formel: 'l_B = π · r · α : 180°, A = π · d² : 4 · α : 360° = l_B · r : 2', bild: 'fl-ausschnitt' }),
  w('abschnitt', 'formel', 'Kreisabschnitt', 'Begrenzt von einer geraden Sehne und dem Bogen. Fläche = Kreisausschnitt minus Dreieck bis zur Mitte. Beispiel: Scheibenfeder.', TB('24'), { formel: 'l = 2 · r · sin(α : 2), b = r · (1 − cos(α : 2)), A = (l_B · r − l · (r − b)) : 2', bild: 'fl-abschnitt' }),
  w('zusammen', 'merksatz', 'Zusammengesetzte Flächen', 'In bekannte Formen teilen, Trennlinien einzeichnen, jede Fläche mit A_1, A_2 … anschreiben. Material addieren, Löcher und Kerben abziehen. Jedes Stück nur einmal zählen.', RB('52'), { formel: 'A = A_1 + A_2 − A_3 …', bild: 'fl-lasche' }),
  w('verschnitt', 'formel', 'Verschnitt in Prozent', 'A_Ges ist die Ausgangsfläche (Rohteil, Blechtafel), A_W die Werkstückfläche, A_V der Rest. Die Ausgangsfläche ist 100 %, nicht das Werkstück.', RB('53'), { formel: 'A_V = A_Ges − A_W, A_V% = (A_Ges − A_W) : A_Ges · 100 %', bild: 'fl-knotenblech' }),
  w('zuschlag', 'merksatz', 'Zuschlag ist nicht Verschnitt', 'Ein Zuschlag kommt auf die Werkstückfläche dazu: Dort ist A_W = 100 %. Der Verschnitt bezieht sich auf die Ausgangsfläche. 25 % Zuschlag sind nur 20 % Verschnitt.', RB('51–53'), { formel: 'Zuschlag: A = A_W · (1 + p : 100 %), Verschnitt: A_Ges = A_W : (1 − p : 100 %)', bild: 'fl-balken' }),
  w('ausnutzung', 'formel', 'Ausnutzungsgrad beim Streifen', 'Gerechnet wird mit dem Stück Streifen für einen Vorschub V. Darauf liegen R Werkstücke (R = Anzahl Reihen). B ist die Streifenbreite mit den Rändern. Was auf 100 % fehlt, ist Verschnitt.', RB('241'), { formel: 'η = R · A : (V · B)', bild: 'fl-streifen' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'fl-raster': () => B.raster(),
  'fl-trapez': () => B.trapez(64, 40, 35, { lm: true }),
  'fl-dreieck': () => B.dreieck(36),
  'fl-sechskant': () => B.sechskant(30, { SW: 'SW', D: 'D', t: 't' }),
  'fl-vieleck': () => B.vieleck(8, 300, { l: 'l', d: 'd' }),
  'fl-ring': () => B.ring(90, 60),
  'fl-ausschnitt': () => B.bogen('ausschnitt', 40, 110, { lB: true }),
  'fl-abschnitt': () => B.bogen('abschnitt', 16, 140, { l: 'l', b: 'b' }),
  'fl-lasche': () => B.lasche({ D: 60, l: 46, d: 34, n: 36, t: 10 }, true),
  'fl-knotenblech': () => B.knotenblech({ L: 1500, B: 800, l1: 700, l2: 600, b2: 500 }, true),
  'fl-balken': () => B.balken(20, true),
  'fl-streifen': () => B.streifen({ d: 40, e: 3, a: 3 }, true),
};
