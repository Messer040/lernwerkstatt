// Kapitel «Drehen» (Paket P42, 11.12.2026). Erstes Kapitel im Fach Fertigungstechnik.
// Quellen: Rechenbuch Metall S. 204–211, 285; Tabellenbuch Metall S. 310–331; Fachkunde Metall S. 136–142, 156–179.
// Verwandt (nicht doppelt): v = π · d · n und v_f = n · f in Physik › Bewegungen, Winkel am Drehmeissel in Mathematik › Allgemein,
// Kegeldrehen in Maschinentechnik › Kegel, Konturpunkte in Zeichnungstechnik › Bemassung, englische Begriffe in Englisch › Production engineering.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../../mathe/formelsatz';
import { AUFGABEN } from './aufgaben';
import { FORMELN_GEWINDEDREHEN, GEWINDEDREHEN, KARTE_GEWINDEDREHEN } from './gewindedrehen';
import { PLATTEN_AUFGABEN } from './platten';
import { ABWECHSLUNG } from './abwechslung';

const fo = (s: string) => eq(alsHtml(s));

export const drehen: Kapitel = {
  id: 'drehen',
  title: 'Drehen',
  kurz: 'Drehverfahren, Schnittdaten v_c, f, a_p, Drehzahl, Schnittkraft und Leistung, Rautiefe, Hauptnutzungszeit, Schneidstoffe, Kühlschmierung, Gewindedrehen, Stechdrehen, Spannmittel',
  formeln: [
    { name: 'Drehzahl', f: `${fo('n = [v_c|π · d]')} &nbsp; ${fo('v_c = π · d · n')}`, g: 'n in 1/min, v_c in m/min, d in m. Längs-Runddrehen: Anfangsdurchmesser d. Quer-Plandrehen: d_m' },
    { name: 'Mittlerer Durchmesser (Plandrehen)', f: fo('d_m = [d + d_1|2]'), g: 'd = Aussendurchmesser, d_1 = Innen- oder Ansatzdurchmesser (Vollzylinder: d_m = d : 2)' },
    { name: 'Anzahl der Schnitte', f: `${fo('i = [d − d_1|2 · a_p]')} &nbsp; ${fo('a_p = [d − d_1|2 · i]')}`, g: 'i immer aufrunden. a_p = Schnitttiefe in mm (Rechenbuch: auch Spanungstiefe)' },
    { name: 'Spanungsquerschnitt und Spanungsdicke', f: `${fo('A = a_p · f = b · h')} &nbsp; ${fo('h = f · sin κ')} &nbsp; ${fo('b = [a_p|sin κ]')}`, g: 'A in mm², f = Vorschub in mm, κ = Einstellwinkel (kappa)' },
    { name: 'Spezifische Schnittkraft', f: fo('k_c = [k<sub>c1.1</sub>|h<sup>m<sub>c</sub></sup>]'), g: 'k<sub>c1.1</sub> = Basiswert in N/mm² bei h = 1 mm, m_c = Werkstoffkonstante (Tabellenbuch). Oder k_c direkt aus der Tabelle' },
    { name: 'Schnittkraft', f: fo('F_c = A · k_c · C_1 · C_2'), g: 'C_1 Schneidstoff: HSS 1,2, HM 1,0, Keramik 0,9. C_2 Verschleiss: mit Abstumpfung 1,3, ohne 1,0' },
    { name: 'Schnittleistung und Antriebsleistung', f: `${fo('P_c = F_c · v_c')} &nbsp; ${fo('P_1 = [P_c|η]')}`, g: 'v_c in m/s einsetzen (m/min : 60), dann P in W. η konventionell 0,7–0,8, CNC 0,8–0,85' },
    { name: 'Zeitspanungsvolumen', f: fo('Q = a_p · f · v_c'), g: 'Q in cm³/min (mm · mm · m/min ergibt direkt cm³/min)' },
    { name: 'Theoretische Rautiefe', f: `${fo('R_th ≈ [f²|8 · r_ε]')} &nbsp; ${fo('R_th ≈ Rz')}`, g: 'r_ε = Eckenradius in mm (Rechenbuch: r). Ergebnis in mm, mal 1000 = µm' },
    { name: 'Hauptnutzungszeit', f: `${fo('t_h = [L · i|n · f]')} &nbsp; ${fo('L = l + l_a + l_u')}`, g: 't_h in min. Mit Ansatz kein Überlauf: L = l + l_a. Plan (voll): L = d : 2 + l_a; Plan (hohl): L = (d − d_1) : 2 + l_a + l_u' },
    { name: 'Hauptnutzungszeit bei konstanter Schnittgeschwindigkeit (CNC)', f: fo('t_h = [π · d_m · L · i|v_c · f]'), g: 'v_c in mm/min einsetzen. d_m = (d + d_1) : 2 bzw. (d + d_e) : 2. Mehrere Ansätze: L · i = L_1 · i_1 + L_2 · i_2 + …' },
    ...FORMELN_GEWINDEDREHEN,
    { name: 'Plattengrösse und Eckenradius (Wendeschneidplatte)', f: `${fo('l_min = [2 · a_p|sin κ]')} &nbsp; ${fo('f_max ≈ 0,5 · r_ε')}`, g: 'Höchstens die halbe Schneidenlänge l im Eingriff. f_max beim Schruppen. r_ε = Kennzahl · 0,1 mm (08 → 0,8 mm)' },
    { name: 'Winkel an der Schneidenecke', f: fo('κ_N = 180° − κ − ε'), g: 'κ = Einstellwinkel, ε = Eckenwinkel, κ_N = Einstellwinkel der Nebenschneide. Fallende Kontur unter φ: κ_N ≥ φ + 2°' },
  ],
  karten: [
    { id: 'schnittdaten', title: 'Drehverfahren und Schnittdaten', ziel: 'Du erkennst die Drehverfahren, liest v_c, f und a_p aus der Tabelle und berechnest die Anzahl der Schnitte.' },
    { id: 'drehzahl', title: 'Drehzahl', ziel: 'Du berechnest n aus v_c mit dem richtigen Durchmesser (d oder d_m) und wählst die passende Drehzahlstufe.', hilfreich: ['schnittdaten'] },
    { id: 'kraft', title: 'Schnittkraft und Leistung', ziel: 'Du rechnest A, h, k_c, F_c, P_c und P_1 und erklärst, wie κ und der Verschleiss wirken.', hilfreich: ['drehzahl'] },
    { id: 'rautiefe', title: 'Rautiefe', ziel: 'Du rechnest R_th aus Vorschub und Eckenradius und bestimmst f oder r_ε für eine geforderte Oberfläche.' },
    { id: 'zeit', title: 'Hauptnutzungszeit', ziel: 'Du bestimmst den Vorschubweg L und rechnest t_h für Längs- und Plandrehen, auch für eine Serie.', hilfreich: ['drehzahl'] },
    { id: 'werkzeug', title: 'Schneidstoffe, Kühlschmierung, Schneide', ziel: 'Du wählst Schneidstoff, Hartmetallsorte und Kühlschmierstoff und erklärst Schneidengeometrie, Verschleiss und Spanarten.' },
    KARTE_GEWINDEDREHEN,
    { id: 'platten', title: 'Wendeschneidplatten und Klemmhalter', ziel: 'Du liest die Bezeichnung von Platte und Halter, wählst Form, Grösse und Eckenradius und prüfst, ob Platte und Halter zusammenpassen.', hilfreich: ['werkzeug'] },
  ],
  erkl: {
    lesen: [
      'Das Werkstück dreht (Schnittbewegung, orange Bogen). Der Meissel fährt mit dem Vorschub f (oranger Pfeil).',
      '<span class="cL">Blau</span> sind Längen und Durchmesser: d, d_1, a_p, f, l, r_ε.',
      '<span class="cF">Magenta</span> ist die Schnittkraft F_c an der Schneide.',
      'Gestrichelt ist der Werkstoff, der als Span weggeht.',
    ],
    alltag: 'Beim Apfelschälen dreht der Apfel, das Messer fährt langsam weiter. Dreht der Apfel schneller oder machst du dickere Schalen, brauchst du mehr Kraft und Zeit spielt mit.',
    falle: 'd in mm in n = v_c : (π · d) einsetzen (Faktor 1000), beim Plandrehen d statt d_m nehmen, die Anzahl Schnitte abrunden, v_c in der Leistung nicht durch 60 teilen.',
    test: 'Zuerst Einheiten prüfen: v_c in m/min, d in m, f in mm. Dann Formel ohne Zahlen hinschreiben, einsetzen, Resultat mit Einheit.',
  },
  aufgaben: [...AUFGABEN, ...GEWINDEDREHEN, ...PLATTEN_AUFGABEN, ...ABWECHSLUNG],
};
