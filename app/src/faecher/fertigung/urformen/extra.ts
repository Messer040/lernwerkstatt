// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Urformen und additive Fertigung» (Paket P46). Eigene Worte, nur Zahlenwerte aus den Büchern.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `ur-${id}`, thema, art, titel, text, kapitel: 'urformen', quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;
const T1 = 'Giessen', T2 = 'Kunststoffe formen', T3 = 'Additive Fertigung';

export const WISSEN: Wissen[] = [
  w('hauptgruppen', T1, 'begriff', 'Urformen und die 6 Hauptgruppen', 'Urformen: Aus formlosem Stoff (flüssig, plastisch, pulvrig) entsteht ein fester Körper, der Zusammenhalt entsteht erst. Beispiele: Giessen, Spritzgiessen, Extrudieren, Sintern. Die anderen Hauptgruppen: Umformen, Trennen, Fügen, Beschichten, Stoffeigenschaft ändern.', FK('96–97'), { bild: 'ur-hauptgruppen' }),
  w('sandform', T1, 'begriff', 'Sandform: Teile', 'Ober- und Unterkasten mit Formsand, Teilungsebene dazwischen. Einguss (Trichter), Lauf und Anschnitt führen das Metall in den Hohlraum. Der Speiser liefert beim Schwinden flüssiges Metall nach (gegen Lunker) und lässt Luft entweichen. Kerne sparen Hohlräume aus, sie liegen mit den Kernmarken in den Kernlagern. Die Kästen werden gegen den Auftrieb verklammert oder beschwert.', FK('98–99'), { bild: 'ur-sandform' }),
  w('modell', T1, 'merksatz', 'Modelle: Werkstoff, Farben, Formschräge', 'Holz bis ca. 750 Formungen, Kunststoff bis ca. 10 000, Metall bis ca. 150 000. Grundfarbe (unbearbeitete Flächen): Stahlguss blau, GJS violett, GJL rot, Temperguss grau, Schwermetall gelb, Leichtmetall grün. Zu bearbeitende Flächen gestreift (meist gelb), Kernmarken schwarz. Formschräge T je nach Höhe H, z. B. 1 mm bis 30 mm Höhe.', TB('175'), { bild: 'ur-formschraege' }),
  w('schwindmass', T1, 'formel', 'Schwindmass und Modelllänge', 'Das Gussstück schwindet beim Abkühlen. Das Modell (100 %) muss grösser sein: l_1 = l · 100 % : (100 % − S). Schwindmasse: GJL 1,0 %, GJS geglüht 0,5 %, Stahlguss 2,0 %, Al-, Mg-, CuZn-Legierungen 1,2 %, CuSn 1,5 %, Cu 1,9 %. Beispiel Rechenbuch: 760 mm GJL → Modell 767,7 mm.', `${RB('131')}, ${TB('176')}`, { formel: 'l_1 = l · 100 % : (100 % − S)', bild: 'ur-modell' }),
  w('rohguss', T1, 'formel', 'Rohgussmass, Gusstoleranz', 'Rohgussmass R = F + 2 · RMA + T/2. F = Fertigmass, RMA = Bearbeitungszugabe je Seite, T = gesamte Gusstoleranz aus der Tabelle (Gusstoleranzgrad DCTG 1 … 16). Zeichnungsangabe z. B. «ISO 8062-3 – DCTG 12 – RMA 6 (RMAG H)».', TB('176'), { formel: 'R = F + 2 · RMA + T/2', bild: 'ur-rohguss' }),
  w('verfahren', T1, 'merksatz', 'Form- und Giessverfahren', 'Verlorene Formen mit Dauermodell: Hand-, Maschinen-, Vakuum-, Maskenformen. Mit verlorenem Modell: Feingiessen (Wachs), Vollformgiessen (Hartschaum). Dauerformen (Stahl): Druck-, Kokillen-, Schleuder-, Stranggiessen. Druckgiessen: Warmkammer für Zn, Pb, Sn, Mg; Kaltkammer für Al, Cu. Feinste Oberfläche: Druck- und Feingiessen (bis Ra 10 µm).', `${FK('98–102')}, ${TB('176')}`, { bild: 'ur-druckguss' }),
  w('gussfehler', T1, 'begriff', 'Gussfehler', 'Beim Einformen: Schülpen (Restfeuchte, Formwand bricht aus), versetzter Guss (Kästen verschoben). Beim Giessen und Erstarren: Schlackeneinschlüsse, Gasblasen (Giesstemperatur), Lunker (kein Nachfliessen vom Speiser), Seigerungen (Entmischung), Gussspannungen (ungleiche Wände, scharfe Kanten → Verzug, Risse).', FK('103'), { bild: 'ur-lunker' }),
  w('extrudieren', T2, 'begriff', 'Extrudieren und Blasen', 'Extruder = beheizte Schneckenstrangpresse mit Profildüse. Dreizonenschnecke: Einzugs-, Kompressions-, Meteringzone. Produkte: Rohre, Profile, Stäbe, Platten. Blasextrudieren: Schlauch wird zur Folie aufgeblasen. Extrusionsblasen: Hohlkörper (Kanister, Tanks). Kalandrieren: Bahnen und Dickfolien.', FK('104–105'), { bild: 'ur-extruder' }),
  w('spritzgiessen', T2, 'begriff', 'Spritzgiessen: Maschine und Zyklus', 'Plastifizier- und Spritzeinheit (Zylinder mit Schnecke, Rückstromsperre, Düse), Schliesseinheit mit zweiteiligem Werkzeug. Zyklus: schliessen, anfahren, einspritzen, nachdrücken, kühlen (gleichzeitig dosieren), öffnen, auswerfen. Thermoplast: Werkzeug gekühlt. Duroplast: Zylinder 80 … 120 °C, Werkzeug 160 … 200 °C.', `${FK('105–107')}, ${TB('392–394')}`, { bild: 'ur-spritzmaschine' }),
  w('kuehlzeit', T2, 'formel', 'Schwindung und Kühlzeit beim Spritzgiessen', 'Mass im Werkzeug l_1 = l · 100 % : (100 % − S); PA 1,3 %, PS 0,45 %, PE 1,7 % (Rechenbuch-Tabelle 1,6 %), PP 1,5 %, PVC 0,6 %, PC 0,8 %. Gemessen wird nach 16 h. Kühlzeit t_K = s · (1 + 2 · s), über 60 °C das 1,3-Fache. Nachdruck ca. 1/3 von t_K. Beispiel: s = 3 mm → 21 s.', `${RB('252–253')}, ${TB('395')}`, { formel: 't_K = s · (1 + 2 · s)', bild: 'ur-kuehlzeit' }),
  w('kraefte', T2, 'formel', 'Dosierung und Zuhaltekraft', 'V_S = n · V_FT + V_A, m_S = ρ · V_S, V_D = 1,25 · V_S + V_P, L_D = V_D : Q_D. F_A = p_W · A_p (1 bar = 10 N/cm²), F_Z = F_A · j. Beispiel Tabellenbuch: 1200 bar, 12,3 cm², j = 1,3 → F_A = 147,6 kN, F_Z = 191,9 kN.', `${RB('254–255')}, ${TB('396')}`, { formel: 'F_Z = F_A · j', bild: 'ur-formnest' }),
  w('verfahren-add', T3, 'begriff', 'Additive Verfahren', 'Schichtweiser Aufbau aus 3D-CAD-Daten (STL-Datei, Schichten ca. 0,02 … 0,1 mm), ohne Form und Werkzeug. Stereolithografie SL (Harz + Laser, beste Präzision), Extrusion FLM (Kunststoffdraht, Düse), 3D-Printing (Pulver + Binder, günstig, raue Oberfläche), Laser-Sintern LS, Laser-Strahlschmelzen LBM / selektives Laserschmelzen (Metallpulver, fast 100 % dicht). Richtlinie: VDI 3405.', `${FK('261–265')}, ${NA('204–207')}`, { bild: 'ur-slm' }),
  w('rapid', T3, 'merksatz', 'Rapid Prototyping, Tooling, Manufacturing', 'Prototyping: Konzeptmodelle, Funktionsprototypen, Vorserien unter 1000 Stück. Tooling: Werkzeuge und Einsätze, z. B. mit oberflächennahen Kühlkanälen, Reparatur durch Laserauftragsschweissen. Manufacturing: Endprodukte, z. B. Implantate, Leichtbauteile. Was spanend geht, soll spanend gemacht werden.', FK('262–265')),
  w('verweis', T1, 'merksatz', 'Mehr dazu in anderen Fächern', 'Gusswerkstoffe EN-GJL, EN-GJS, Stahlguss: Werkstofftechnik › Bezeichnungen. NE-Gusslegierungen (EN AC) und Sintern: Werkstofftechnik › NE-Metalle. Kunststoff-Arten: Werkstofftechnik › Kunststoffe. Schwindung als Wärmedehnung: Physik › Wärme.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'ur-hauptgruppen': () => B.hauptgruppen({ hervor: 0 }),
  'ur-sandform': () => B.sandform(),
  'ur-formschraege': () => B.formschraege(),
  'ur-modell': () => B.modell({ S: 'S in %' }),
  'ur-rohguss': () => B.rohguss(),
  'ur-druckguss': () => B.druckguss('warm'),
  'ur-lunker': () => B.gussfehler('Lunker', { name: true }),
  'ur-extruder': () => B.extruder(),
  'ur-spritzmaschine': () => B.spritzmaschine(),
  'ur-kuehlzeit': () => B.kuehlDiagramm({ s: 3, zeige: true }),
  'ur-formnest': () => B.formnest({ n: 2, kraefte: true, pw: 'p_W' }),
  'ur-slm': () => B.druckverfahren('slm'),
};
