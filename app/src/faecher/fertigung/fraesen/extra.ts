// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Fräsen» (Paket P44). Eigene Worte, nur Zahlenwerte aus den Büchern.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `fr-${id}`, thema, art, titel, text, kapitel: 'fraesen', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const T1 = 'Fräsen: Verfahren und Werkzeuge', T2 = 'Fräsen: Rechnen';

export const WISSEN: Wissen[] = [
  w('verfahren', T1, 'begriff', 'Fräsverfahren', 'Nach der Lage der Achse: Umfangsfräsen (Achse parallel zur Fläche, Walzenfräser) und Stirnfräsen (Achse senkrecht zur Fläche, Planfräser). Nach der Fläche: Planfräsen, Eckfräsen (Absatz mit 90°), Nutenfräsen, Formfräsen (Kopier-, Gesenkfräsen). Nach der Bewegung: Gleich- und Gegenlauf, Tauchfräsen, Zirkularfräsen. Fräsen ist ein unterbrochener Schnitt: Kraft und Temperatur an der Schneide wechseln dauernd.', `${FK('180, 186')}, ${TB('332')}`, { bild: 'fr-verfahren' }),
  w('fraeser', T1, 'begriff', 'Fräserarten', 'Planfräser (Fräskopf) mit Wendeschneidplatten: grosse ebene Flächen. Eckfräser (Einstellwinkel 90°): Absätze. Walzen- und Walzenstirnfräser: Umfangsfräsen. Schaftfräser: Nuten, Taschen, Konturen; mit Zentrumsschnitt (Langlochfräser) auch Eintauchen. Scheibenfräser: Nuten von der Seite. Trennfräser: Schlitze, Abtrennen. Kugelschaftfräser: gewölbte Formen. Schneidstoffe: HSS (zäh), Vollhartmetall, Hartmetall-Platten (meist beschichtet), Keramik, PKD für Aluminium, CBN für gehärteten Stahl.', `${FK('182–183')}, ${TB('332, 334')}`),
  w('teilung', T1, 'merksatz', 'Teilung und Fräserlage', 'Weite Teilung: wenige Schneiden, kleine Kräfte, für instabile Maschinen und lange Auskragung. Enge Teilung: viele Schneiden, hohes Zeitspanungsvolumen bei stabilen Bedingungen. Extra eng: kleine Schnittbreite, Gusseisen. Durchmesser d = (1,2 … 1,6) · a_e. Fräser leicht aussermittig stellen: Die Abdrängkraft zeigt immer zur gleichen Seite, kein Rattern. Fräsermitte ausserhalb des Werkstücks: Kantenausbrüche beim Eintritt.', `${TB('333')}, ${FK('188–189')}`),
  w('lauf', T1, 'merksatz', 'Gleichlauf und Gegenlauf', 'Gleichlauf: Die Schneide bewegt sich im Eingriff in die gleiche Richtung wie das Werkstück. Sie dringt schlagartig ein, der Span wird von dick zu dünn, die Oberfläche wird besser. Braucht einen spielfreien Tischantrieb. Gegenlauf: Die Schneide bewegt sich gegen den Vorschub. Sie gleitet zuerst (Freiflächenverschleiss), der Span wird von dünn zu dick, dünne Teile können abheben. Vorteilhaft bei Gusshaut und Spiel im Tisch. Mittiges Stirnfräsen: beides zugleich.', FK('187'), { bild: 'fr-lauf' }),
  w('schnittdaten', T2, 'formel', 'Drehzahl und Vorschub', 'n = v_c : (π · d), d in m. f = f_z · z (Vorschub je Umdrehung). v_f = n · f = n · f_z · z in mm/min. v_c und f_z aus Richtwert-Tabellen: fett gedruckter Startwert bei normalen Bedingungen, kleiner bei ungünstigen, grösser bei günstigen. Schlichten: kleines f_z, grosses v_c, a_p etwa 0,2 … 0,3 mm. An der Stufenmaschine die nächstliegende Drehzahl.', `${RB('214')}, ${TB('335')}`, { formel: 'v_f = n · f_z · z' }),
  w('kraft', T2, 'formel', 'Schnittkraft je Schneide', 'h ≈ f_z, wenn d/a_e = 1,2 … 1,6. A = a_p · f_z. k_c aus der Tabelle bei h, oder k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>. F_c = A · k_c · C_1 · C_2 (C_1: HSS 1,2, HM 1,0, Keramik 0,9; C_2: abgestumpft 1,3). Beispiel: 42CrMo4, f_z 0,1 mm, a_p 5 mm, HSS, stumpf → F_c ≈ 3548 N.', `${RB('215')}, ${TB('341')}`, { formel: 'F_c = A · k_c · C_1 · C_2', bild: 'fr-span' }),
  w('leistung', T2, 'formel', 'Eingriffswinkel und Leistung', 'Mittiges Stirnfräsen: sin(φ : 2) = a_e : d (Fachkunde: φ_s). Tabelle d/a_e → φ: 1,2 → 113°, 1,3 → 100°, 1,4 → 91°, 1,5 → 83°, 1,6 → 77°. Schneiden im Eingriff z_e = z · φ : 360°. P_c = z_e · F_c · v_c (v_c in m/s). P_1 = P_c : η.', `${RB('216')}, ${TB('341')}, ${FK('181')}`, { formel: 'P_c = z_e · F_c · v_c', bild: 'fr-stirn' }),
  w('q', T2, 'formel', 'Zeitspanungsvolumen', 'Q = a_p · a_e · v_f, in mm³/min, durch 1000 in cm³/min. Beispiel: 4 mm · 60 mm · 572 mm/min ≈ 137 cm³/min. Mass für die Wirtschaftlichkeit beim Schruppen.', FK('181'), { formel: 'Q = a_p · a_e · v_f' }),
  w('zeit', T2, 'formel', 'Hauptnutzungszeit und Vorschubweg', 't_h = L · i : v_f = L · i : (n · f). Stirnfräsen mittig: L = l + 0,5 · d + l_a + l_u − l_s mit l_s = 0,5 · √(d² − a_e²). Aussermittig mit a_e > 0,5 · d: L = l + 0,5 · d + l_a + l_u. Aussermittig mit a_e < 0,5 · d und Umfangsfräsen: L = l + l_a + l_u + l_s mit l_s = √(a_e · d − a_e²).', `${RB('218')}, ${TB('342')}`, { formel: 't_h = L · i : v_f', bild: 'fr-weg' }),
  w('verschleiss', T1, 'merksatz', 'Verschleiss beim Fräsen', 'Kammrisse quer zur Schneide: Temperaturwechsel, oft durch Kühlschmierung im unterbrochenen Schnitt, darum oft trocken fräsen. Freiflächenverschleiss: zu hohes v_c oder zu kleines f_z. Kerbverschleiss: Guss- und Schmiedehaut. Aufbauschneide: kleines v_c, unbeschichtet. Plattenbruch: zu spröde, zu grosser Vorschub.', `${FK('184, 191')}, ${TB('340')}`),
  w('hsc', T1, 'begriff', 'Hochgeschwindigkeitsfräsen (HSC)', 'Schnittgeschwindigkeit fünf- bis zehnmal höher als üblich, kleines f_z, kleine Zustellung, hohe Vorschubgeschwindigkeit. Wärme geht mit dem Span weg. Gut für Formenbau, gehärtete Werkzeuge (bis etwa 63 HRC), dünnwandige Teile. Werkzeuge: beschichtetes Vollhartmetall, PKD, CBN.', FK('192–193')),
  w('verweis', T1, 'merksatz', 'Mehr zum Fräsen in anderen Fächern', 'Drehzahl, k_c und Drehzahlstufen wie beim Drehen: Fertigungstechnik › Drehen. v = π · d · n: Physik › Bewegungen. Keilwellen und Nuten: Zeichnungstechnik › Federn und Keilwellen.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'fr-verfahren': () => B.verfahren('stirn'),
  'fr-lauf': () => B.lauf('gleich', { n: 'n', vc: 'v_c', vf: 'v_f', eintritt: true }),
  'fr-span': () => B.span({ ap: 'a_p', fz: 'f_z', fc: 'F_c', n: 'n', vf: 'v_f' }),
  'fr-stirn': () => B.stirn({ d: 125, ae: 80, z: 10, dText: 'd', aeText: 'a_e', phi: 'φ', n: 'n', vf: 'v_f', fc: 'F_c' }),
  'fr-weg': () => B.weg('mittig', { d: 125, ae: 80, l: 'l', la: 'l_a', lu: 'l_u', ls: 'l_s', L: 'L', aeText: 'a_e', dText: 'd' }),
};
