// Kapitel «Fräsen» (Paket P44, 11.12.2026). Zweites Kapitel im Fach Fertigungstechnik.
// Quellen: Rechenbuch Metall S. 214–219, 285–286; Tabellenbuch Metall S. 332–342; Fachkunde Metall S. 180–196.
// Gemeinsam mit «Drehen»: Drehzahl, Drehzahlstufen, k_c, C_1, C_2 (aus drehen/rechnen.ts).
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../../mathe/formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';

const fo = (s: string) => eq(alsHtml(s));

export const fraesen: Kapitel = {
  id: 'fraesen',
  title: 'Fräsen',
  kurz: 'Fräsverfahren und Fräser, Gleich- und Gegenlauf, v_c, f_z, v_f, Schnittkraft und Leistung, Vorschubweg und Hauptnutzungszeit',
  formeln: [
    { name: 'Drehzahl', f: `${fo('n = [v_c|π · d]')} &nbsp; ${fo('v_c = π · d · n')}`, g: 'n in 1/min, v_c in m/min, d = Fräserdurchmesser in m' },
    { name: 'Vorschub und Vorschubgeschwindigkeit', f: `${fo('f = f_z · z')} &nbsp; ${fo('v_f = n · f = n · f_z · z')}`, g: 'f_z = Vorschub je Schneide in mm, z = Anzahl Schneiden, f in mm je Umdrehung, v_f in mm/min' },
    { name: 'Fräserdurchmesser und Spanungsdicke', f: `${fo('d = (1,2 … 1,6) · a_e')} &nbsp; ${fo('h ≈ f_z')}`, g: 'a_e = Schnittbreite (Fräsbreite). In diesem Bereich ist die mittlere Spanungsdicke h etwa f_z' },
    { name: 'Spanungsquerschnitt und Schnittkraft je Schneide', f: `${fo('A = a_p · f_z')} &nbsp; ${fo('F_c = A · k_c · C_1 · C_2')}`, g: 'a_p = Schnitttiefe in mm. k_c aus Tabelle oder k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>. C_1: HSS 1,2, HM 1,0, Keramik 0,9. C_2: abgestumpft 1,3' },
    { name: 'Eingriffswinkel und Schneiden im Eingriff', f: `${fo('sin([φ|2]) = [a_e|d]')} &nbsp; ${fo('z_e = [z · φ|360°]')}`, g: 'Mittiges Stirnfräsen. Oder φ aus der Tabelle nach d/a_e (1,2 → 113° … 1,6 → 77°). Fachkunde: φ_s' },
    { name: 'Schnittleistung und Antriebsleistung', f: `${fo('P_c = z_e · F_c · v_c')} &nbsp; ${fo('P_1 = [P_c|η]')}`, g: 'v_c in m/s (m/min : 60), dann P in W' },
    { name: 'Zeitspanungsvolumen', f: fo('Q = a_p · a_e · v_f'), g: 'Q in cm³/min (mm³/min : 1000)' },
    { name: 'Hauptnutzungszeit', f: `${fo('t_h = [L · i|v_f] = [L · i|n · f]')}`, g: 'L = Vorschubweg in mm, i = Anzahl Schnitte' },
    { name: 'Teilkopf: direkt und indirekt', f: `${fo('n_l = [n_L|T]')} &nbsp; ${fo('n_k = [i|T]')} &nbsp; ${fo('n_k = [i · α|360°]')}`, g: 'n_l = Lochabstände, n_L = Löcher der Teilscheibe, T = Teilzahl, n_k = Umdrehungen der Teilkurbel, i = Übersetzung des Teilkopfs (im Tabellenbuch 40)' },
    { name: 'Vorschubweg Stirnfräsen mittig', f: `${fo('L = l + 0,5 · d + l_a + l_u − l_s')} &nbsp; ${fo('l_s = 0,5 · √[d² − a_e²]')}`, g: 'l = Werkstücklänge, l_a = Anlauf, l_u = Überlauf, l_s = Anschnitt' },
    { name: 'Vorschubweg aussermittig und Umfangsfräsen', f: `${fo('a_e > 0,5 · d: L = l + 0,5 · d + l_a + l_u')}<br>${fo('a_e < 0,5 · d und Umfang: L = l + l_a + l_u + l_s')} &nbsp; ${fo('l_s = √[a_e · d − a_e²]')}`, g: 'Rechenbuch S. 218, Tabellenbuch S. 342' },
  ],
  karten: [
    { id: 'verfahren', title: 'Fräsverfahren und Fräser', ziel: 'Du unterscheidest Umfangs- und Stirnfräsen, Plan-, Eck-, Nuten- und Formfräsen, wählst den passenden Fräser, die Teilung und den Durchmesser.' },
    { id: 'gleichlauf', title: 'Gleichlauf und Gegenlauf', ziel: 'Du erkennst Gleich- und Gegenlauf an Drehsinn und Vorschub und weisst, wann welche Fräsart passt.', hilfreich: ['verfahren'] },
    { id: 'schnittdaten', title: 'Schnittdaten, Drehzahl, Vorschub', ziel: 'Du liest v_c und f_z aus der Tabelle und berechnest n, f, v_f und das Zeitspanungsvolumen Q.' },
    { id: 'kraft', title: 'Schnittkraft und Leistung', ziel: 'Du rechnest A, k_c, F_c, den Eingriffswinkel φ, z_e, P_c und P_1.', hilfreich: ['schnittdaten'] },
    { id: 'zeit', title: 'Vorschubweg und Hauptnutzungszeit', ziel: 'Du wählst die Formel für L nach Fräsverfahren und Lage und rechnest t_h, auch für mehrere Schnitte und Stückzahlen.', hilfreich: ['schnittdaten'] },
    { id: 'teilkopf', title: 'Teilen mit dem Teilkopf', ziel: 'Du rechnest den Teilschritt beim direkten und indirekten Teilen und wählst den Lochkreis.' },
  ],
  erkl: {
    lesen: [
      'Grau ist der Fräser mit den Schneidplatten (gelb). Das Werkstück ist hell, die gefräste Fläche etwas dunkler.',
      '<span class="cV">Orange</span>: Drehsinn n, Schnittgeschwindigkeit v_c und Vorschubgeschwindigkeit v_f.',
      '<span class="cL">Blau</span> sind Längen: d, a_e, a_p, f_z, l, l_a, l_u, l_s und der Eingriffswinkel φ.',
      '<span class="cF">Magenta</span> ist die Schnittkraft F_c an einer Schneide. Hell orange: der Span, der weggeht.',
    ],
    alltag: 'Ein Rasenmäher mit mehreren Messern: Jedes Messer schneidet ein kleines Stück. Schiebst du schneller oder hat er mehr Messer, wird mehr gemäht. Die Messerspitzen sind schneller, je grösser der Kreis ist.',
    falle: 'd in mm in n = v_c : (π · d) einsetzen, z in v_f = n · f_z · z vergessen, beim Leistungsrechnen alle z statt nur z_e Schneiden nehmen, v_c nicht durch 60 teilen, l_s beim mittigen Fräsen addieren statt abziehen.',
    test: 'Zuerst Einheiten prüfen: v_c in m/min, d in m, f_z in mm, v_f in mm/min. Für L zuerst die Lage bestimmen: mittig, aussermittig (a_e grösser oder kleiner als d : 2) oder Umfangsfräsen.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
