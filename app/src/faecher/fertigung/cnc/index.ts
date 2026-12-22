// Kapitel «CNC-Grundlagen» (Paket P54, 12.12.2026). Viertes Kapitel im Fach Fertigungstechnik (4. Semester).
// Quellen: Fachkunde Metall S. 275–290, Rechenbuch Metall S. 231–236, Tabellenbuch Metall S. 357–361.
// Programmierung nach DIN 66025 (wie in den Büchern). Steuerung der Schule offen: VERBESSERUNGEN «CNC: Welche Steuerung in der Schule?».
// Verwandt (nicht doppelt): Koordinaten und Lochkreis in Mathematik › Allgemein, Schnittdaten in Drehen und Fräsen.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../../mathe/formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';

const fo = (s: string) => eq(alsHtml(s));

export const cnc: Kapitel = {
  id: 'cnc',
  title: 'CNC-Grundlagen',
  kurz: 'Achsen, Null- und Bezugspunkte, Absolut- und Kettenmass, Polarkoordinaten, Konturpunkte, G02/G03 mit I, J, K, Werkzeug- und Bahnkorrektur, Programmaufbau nach DIN',
  formeln: [
    { name: 'Kettenmass (inkremental, G91)', f: `${fo('X_Kette = X_Ziel − X_Start')} &nbsp; ${fo('Y_Kette = Y_Ziel − Y_Start')}`, g: 'Absolutmass (G90): immer ab dem Werkstücknullpunkt W. Kettenmass: Zuwachs ab dem vorherigen Punkt, mit Vorzeichen' },
    { name: 'Polarkoordinaten → rechtwinklig', f: `${fo('X = R · cos φ')} &nbsp; ${fo('Y = R · sin φ')}`, g: 'R = Abstand vom Pol, φ ab +X, Gegenuhrzeigersinn positiv. Rechenbuch schreibt den Winkel als C (um die Z-Achse), z. B. R50 C45' },
    { name: 'Rechtwinklig → Polarkoordinaten', f: `${fo('R = √(X² + Y²)')} &nbsp; ${fo('tan φ = [Y|X]')}`, g: 'Quadranten beachten: X negativ → φ = 180° − Hilfswinkel (oben) bzw. −(180° − Hilfswinkel) (unten)' },
    { name: 'Mittelpunktsparameter', f: `${fo('I = X_M − X_Start')} &nbsp; ${fo('J = Y_M − Y_Start')} &nbsp; ${fo('K = Z_M − Z_Start')}`, g: 'Immer inkremental ab dem Kreisanfang, auch bei G90. Drehen: I im Radius. G02 im Uhrzeigersinn, G03 dagegen' },
    { name: 'Radius aus I und J', f: fo('R = √(I² + J²)'), g: 'Kontrolle: Der Abstand vom Mittelpunkt zum Zielpunkt muss gleich gross sein' },
    { name: 'Konturpunkt am Kreis (Pythagoras)', f: fo('Y_P = Y_M ± √(R² − (X_M − X_P)²)'), g: 'Hilfsdreieck aus Mittelpunkt, Konturpunkt und Radius (Rechenbuch S. 236)' },
    { name: 'Kegel und Fase am Drehteil', f: fo('Δz = [d_1 − d_2|2 · tan α]'), g: 'α = Winkel zwischen Kontur und Drehachse. X immer als Durchmesser programmieren' },
    { name: 'Nullpunktverschiebung Drehen', f: fo('Z_MW = Anschlag + Rohlänge − Planzugabe'), g: 'Abstand vom Maschinennullpunkt M (Futter) zum Werkstücknullpunkt W (fertige Stirnfläche)' },
    { name: 'Drehzahl und Vorschub programmieren', f: `${fo('n = [v_c · 1000|π · d]')} &nbsp; ${fo('v_f = n · f_z · z')}`, g: 'G96 S… = v_c in m/min, G97 S… = n in 1/min, G94 F… = v_f in mm/min, G95 F… = f in mm je Umdrehung' },
    { name: 'Indirekte Wegmessung', f: fo('s = [Impulse|Impulse je Umdrehung] · P'), g: 'P = Steigung der Kugelgewindespindel. Messschritt = P : Impulse je Umdrehung' },
  ],
  karten: [
    { id: 'grundlagen', title: 'CNC-Maschine und Wegmessung', ziel: 'Du unterscheidest NC, CNC und DNC, erklärst Antriebe und Regelkreise und vergleichst direkte, indirekte, inkrementale und absolute Wegmessung.' },
    { id: 'achsen', title: 'Koordinatenachsen', ziel: 'Du findest X, Y, Z und die Drehachsen A, B, C an Fräs- und Drehmaschinen und weisst: Programmiert wird immer die Bewegung des Werkzeugs.' },
    { id: 'nullpunkte', title: 'Null- und Bezugspunkte', ziel: 'Du kennst M, W, R und T mit ihren Symbolen und rechnest Nullpunktverschiebung und Anzeige am Referenzpunkt.', hilfreich: ['achsen'] },
    { id: 'koordinaten', title: 'Koordinaten und Konturpunkte', ziel: 'Du gibst Punkte als Absolut- und Kettenmass und in Polarkoordinaten an und rechnest fehlende Konturpunkte mit Pythagoras und Winkelfunktionen.', hilfreich: ['nullpunkte'] },
    { id: 'kreis', title: 'Kreisbögen G02 und G03', ziel: 'Du bestimmst Drehsinn, Zielpunkt und die Mittelpunktsparameter I, J, K beim Fräsen und beim Drehen.', hilfreich: ['koordinaten'] },
    { id: 'steuerung', title: 'Steuerungsarten und Ebenen', ziel: 'Du unterscheidest Punkt-, Strecken- und Bahnsteuerung (2D, 2½D, 3D) und wählst die Ebene mit G17, G18, G19.' },
    { id: 'korrektur', title: 'Werkzeug- und Bahnkorrektur', ziel: 'Du trägst Q, L, r_ε, Lage-Kennziffer, Z und R in den Korrekturspeicher ein und wählst G41, G42 oder G40.', hilfreich: ['nullpunkte'] },
    { id: 'programm', title: 'Programmaufbau nach DIN', ziel: 'Du liest Sätze und Wörter, kennst die wichtigsten G- und M-Funktionen, programmierst S und F und verfolgst ein Programm mit G90 und G91.', hilfreich: ['koordinaten', 'kreis'] },
  ],
  erkl: {
    lesen: [
      'Das Symbol mit dem rot-schwarzen Kreis ist ein Null- oder Bezugspunkt: mit Ring = Nullpunkt (M, W), ohne Ring = Bezugspunkt (R, T).',
      '<span class="cL">Blau</span> sind Masse und Koordinaten. Senkrechte Zahlen oben = X-Werte ab W, Zahlen links = Y-Werte (beim Drehen: Durchmesser).',
      '<span class="cV">Orange</span> ist der Weg des Werkzeugs (Vorschubrichtung). Gestrichelt = Eilgang.',
      '<span class="cR">Violett</span> markiert den gesuchten Punkt oder den Kreismittelpunkt M.',
    ],
    alltag: 'Wie ein Navigationsgerät: «Fahre zu Hausnummer 80» ist ein Absolutmass ab dem Ortsanfang. «Fahre 30 m weiter» ist ein Kettenmass ab dort, wo du gerade stehst.',
    falle: 'Beim Drehen X als Radius statt als Durchmesser schreiben, I und J ab dem Mittelpunkt statt ab dem Kreisanfang, G02 und G03 vertauschen, bei G91 das Vorzeichen vergessen, G96 S… als Drehzahl lesen.',
    test: 'Zuerst klären: Fräsen oder Drehen, G90 oder G91, wo liegt W. Dann Punkt für Punkt rechnen und jeden Wert mit Vorzeichen hinschreiben.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
