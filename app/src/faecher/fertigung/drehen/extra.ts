// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Drehen» (Paket P42). Eigene Worte, nur Zahlenwerte aus den Büchern.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import { BILDER_GEWINDEDREHEN, WISSEN_GEWINDEDREHEN } from './gewindedrehen';
import { PLATTEN_WISSEN, PLATTEN_WISSEN_BILDER } from './platten';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `dr-${id}`, thema, art, titel, text, kapitel: 'drehen', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const T1 = 'Drehen: Verfahren und Schnittdaten', T2 = 'Drehen: Rechnen', T3 = 'Drehen: Werkzeug und Kühlschmierung';

export const WISSEN: Wissen[] = [
  w('verfahren', T1, 'begriff', 'Drehverfahren', 'Nach der erzeugten Fläche: Quer-Plandrehen (ebene Stirnfläche), Längs-Runddrehen (Zylinder, Schruppen), Konturdrehen (fertige Form, Schlichten), Gewindedrehen (Vorschub = Steigung), Ein- und Abstechdrehen, Profildrehen. Dazu Aussen- und Innendrehen.', `${FK('156')}, ${TB('320')}`, { bild: 'dr-verfahren' }),
  w('schnittdaten', T1, 'merksatz', 'Schnittdaten wählen', 'v_c, f und a_p stehen in Richtwert-Tabellen. Der mittlere (fette) Wert ist der Startwert für normale Bedingungen. Ungünstig (Schmiedehaut, Unterbrechungen, wackelige Aufspannung): kleiner. Günstig (glatter Schnitt, stabile CNC, Kühlung): grösser. Schruppen: f 0,25 … 0,6 mm, a_p 2 … 6 mm. Schlichten: f 0,1 … 0,25 mm, a_p 0,2 … 2 mm.', `${RB('204')}, ${TB('322, 326')}`),
  w('drehzahl', T2, 'formel', 'Drehzahl', 'n = v_c : (π · d). d in m einsetzen (oder v_c · 1000 : (π · d) mit d in mm). Längs-Runddrehen: Anfangsdurchmesser d. Quer-Plandrehen: mittlerer Durchmesser d_m = (d + d_1) : 2. An der Stufenmaschine: Rechenbuch nimmt die nächstliegende Stufe, Tabellenbuch die nächstliegende oder kleinere; CNC-Arbeitsplan: abrunden.', `${RB('205')}, ${TB('312, 321')}`, { formel: 'n = v_c : (π · d)', bild: 'dr-stufen' }),
  w('schnitte', T2, 'formel', 'Anzahl der Schnitte', 'i = (d − d_1) : (2 · a_p), immer aufrunden. Bei gleicher Zustellung: a_p = (d − d_1) : (2 · i). Das Schlichtaufmass zuerst zum Enddurchmesser zählen (2 · a_p schlicht).', `${RB('204')}, ${TB('321')}`, { formel: 'i = (d − d_1) : (2 · a_p)' }),
  w('kraft', T2, 'formel', 'Schnittkraft', 'A = a_p · f, h = f · sin κ. k_c aus der Tabelle (bei h) oder k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>. F_c = A · k_c · C_1 · C_2. C_1: HSS 1,2, HM 1,0, Keramik 0,9. C_2: abgestumpft 1,3, scharf 1,0. Verschleiss kann k_c bis etwa 30 % erhöhen.', `${RB('206')}, ${TB('311, 329')}`, { formel: 'F_c = A · k_c · C_1 · C_2', bild: 'dr-span' }),
  w('leistung', T2, 'formel', 'Schnittleistung und Antriebsleistung', 'P_c = F_c · v_c (v_c in m/s, also m/min : 60). P_1 = P_c : η. η konventionelle Drehmaschine 0,7 … 0,8, CNC 0,8 … 0,85.', `${RB('207')}, ${TB('329')}`, { formel: 'P_c = F_c · v_c · P_1 = P_c : η' }),
  w('rautiefe', T2, 'formel', 'Theoretische Rautiefe', 'R_th ≈ f² : (8 · r_ε) ≈ Rz. Kleiner Vorschub und grosser Eckenradius geben eine glatte Fläche. Umgestellt: f = √(8 · r_ε · R_th). Beispiel: f = 0,2 mm, r_ε = 0,4 mm → 12,5 µm. Das Rechenbuch schreibt den Eckenradius als r, Tabellenbuch und Fachkunde als r_ε.', `${RB('209')}, ${TB('323')}, ${FK('157')}`, { formel: 'R_th ≈ f² : (8 · r_ε)', bild: 'dr-rautiefe' }),
  w('zeit', T2, 'formel', 'Hauptnutzungszeit', 't_h = L · i : (n · f). Längs ohne Ansatz: L = l + l_a + l_u. Längs mit Ansatz: L = l + l_a. Plan, Vollzylinder: L = d : 2 + l_a. Plan mit Ansatz: L = (d − d_1) : 2 + l_a. Plan, Hohlzylinder: L = (d − d_1) : 2 + l_a + l_u. Anlauf und Überlauf etwa 1 … 2 mm.', `${RB('210')}, ${TB('330')}`, { formel: 't_h = L · i : (n · f)' }),
  w('q', T2, 'formel', 'Zeitspanungsvolumen', 'Q = a_p · f · v_c in cm³/min: abgetragenes Volumen pro Minute, wichtig zum Vergleich beim Schruppen. Beispiel: 5 mm · 0,8 mm · 125 m/min = 500 cm³/min.', TB('310'), { formel: 'Q = a_p · f · v_c' }),
  w('schneidstoffe', T3, 'begriff', 'Schneidstoffe', 'Von zäh zu hart: Schnellarbeitsstahl HS (bis 600 °C) → Hartmetall HW/HC (bis 1000 °C) → Cermet HT → Schneidkeramik CA/CM/CN (bis 1200 °C, Guss, Hartdrehen) → Bornitrid BN/CBN (bis 2000 °C, gehärteter Stahl) → Diamant DP/PKD (NE-Metalle, Al-Si, nicht für Stahl). Beschichtungen (TiN, TiC, TiCN, Al₂O₃) machen verschleissfester, ohne die Zähigkeit zu senken.', `${FK('136–139')}, ${TB('314')}`, { bild: 'dr-schneidstoffe' }),
  w('pmk', T3, 'merksatz', 'Hartmetallsorten P, M, K, N, S, H', 'P blau: Stahl. M gelb: nichtrostender Stahl. K rot: Gusseisen. N grün: Aluminium, Kupfer, Kunststoffe. S braun: Speziallegierungen, Titan. H grau: gehärteter Stahl. Kleine Anhängezahl (P01): verschleissfest, Schlichten. Grosse Anhängezahl (P50): zäh, Schruppen.', `${TB('315')}, ${FK('137–138')}`, { bild: 'dr-pmk' }),
  w('kss', T3, 'begriff', 'Kühlschmierstoffe', 'Aufgaben: kühlen, schmieren, Späne wegspülen, kurz vor Korrosion schützen. Schneidöl: schmiert sehr gut (EP-Zusätze bei grossen Kräften), kühlt weniger. Emulsion (Öl in Wasser, 2 … 20 %): kühlt gut. Lösungen: kühlen am besten (Schleifen). Trocken oder Minimalmengenschmierung (unter 50 ml/h) sparen Pflege und Entsorgung. KSS sind Sonderabfall, Hautschutz nötig.', `${FK('140–142')}, ${TB('318–319')}`),
  w('geometrie', T3, 'merksatz', 'Schneide am Drehmeissel', 'Freiwinkel α + Keilwinkel β + Spanwinkel γ = 90°. Eckenwinkel ε: gross (80°) zum Schruppen, klein (55°, 35°) zum Konturdrehen. Eckenradius r_ε: Schruppen 0,8 … 1,6 mm, Schlichten klein, bei CNC kleiner als der Innenradius am Werkstück. Einstellwinkel κ nahe 90°: kleine Passivkraft.', `${FK('157–160')}, ${TB('320, 325')}`),
  w('verschleiss', T3, 'merksatz', 'Verschleiss und Spanarten', 'Aufbauschneide bei kleinem v_c: v_c erhöhen, beschichtete Platten. Freiflächenverschleiss (Verschleissmarkenbreite VB) verschlechtert Mass und Oberfläche. Kolkverschleiss: Mulde auf der Spanfläche. Spanarten: Reissspan (spröde, Guss), Scherspan (mittlere Festigkeit, kleines v_c), Fliessspan (zäh, hohes v_c).', FK('162–165')),
  w('verweis', T1, 'merksatz', 'Mehr zum Drehen in anderen Fächern', 'v = π · d · n und v_f = n · f rechnen: Physik › Bewegungen. Winkel am Drehmeissel: Mathematik › Allgemeine Berechnungen. Kegel drehen: Maschinentechnik › Kegel. Konturpunkte: Zeichnungstechnik › Bemassung. Begriffe auf Englisch: Englisch › Production engineering.', 'Lernwerkstatt'),
  ...WISSEN_GEWINDEDREHEN,
  ...PLATTEN_WISSEN,
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'dr-verfahren': () => B.verfahren('laengs'),
  'dr-stufen': () => B.stufen({ n: 1989, wahl: 2000, nText: 'n = 1989' }),
  'dr-span': () => B.span({ kappa: 60, ap: 'a_p', f: 'f', h: 'h', b: 'b', k: 'κ' }),
  'dr-rautiefe': () => B.rautiefe({ f: 'f', r: 'r_ε', rth: 'R_th' }),
  'dr-schneidstoffe': () => B.schneidstoffe(),
  'dr-pmk': () => B.hauptgruppen(),
  ...BILDER_GEWINDEDREHEN,
  ...PLATTEN_WISSEN_BILDER,
};
