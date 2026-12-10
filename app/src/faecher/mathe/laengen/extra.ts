// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Längen und Teilung
// (Rechenbuch Metall S. 44–47 und 243, Tabellenbuch Metall S. 20–21).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  lg1: ['L = l_1 + l_2 + l_3 + l_4'],
  lg2: ['x = SW_metrisch − SW_inch'],
  lg3: ['Randabstand ungleich p: n − 1', 'Randabstand gleich p: n + 1'],
  lg4: ['p = l : (n + 1)', 'x = n · p'],
  lg5: ['p = (l − (a + b)) : (n − 1)'],
  lg6: ['n = (l − (a + b)) : p + 1'],
  lg7: ['l = a + (n − 1) · p + b'],
  lg8: ['p = (l − (a + b)) : (n − 1)'],
  lg9: ['n = l : p − 1', 'p = l : (n + 1)', 'x = p − d'],
  lg10: ['Felder = (l − 2 · a) : p', 'Löcher = 2 · (Felder lang + Felder kurz)'],
  lg11: ['p = (l − (a + b)) : (n − 1)'],
  lg12: ['z = l : (l_s + s)', 'l_R = l − z · (l_s + s)'],
  lg13: ['l_R = l − (l_1 + l_2 + l_3 + l_4 + l_5) − 5 · s'],
  lg14: ['l_s = (l − (z − 1) · s) : z'],
  lg15: ['z = l : (l_s + s)', 'l_R = l − z · (l_s + s)'],
  lg16: ['U = π · d', 'd = U : π'],
  lg17: ['U = π · d', 'l_B = π · d · α : 360°'],
  lg18: ['L = π · d + 2 · a'],
  lg19: ['p = π · d : n', 'α = 360° : n', 'l = 2 · r · sin(α : 2)'],
  lg20: ['p = π · d : n', 'l = 2 · r · sin(α : 2)'],
  lg21: ['l_B = π · r · α : 180°', 'L = l_B1 + l_B2 + 2 · (R − r)'],
  lg22: ['d_m = D − s', 'd_m = d + s', 'l = π · d_m · α : 360°'],
  lg23: ['l = π · d_m'],
  lg24: ['d_m = l : π', 'd = d_m − s'],
  lg25: ['r_m = R + s : 2', 'L = 2 · l_1 + π · r_m'],
  lg26: ['r_m = R + s : 2', 'l_2 = π · r_m · α : 180°', 'L = l_1 + l_2 + l_3'],
  lg27: ['d_m = d + s', 'l = π · d_m'],
  lg28: ['L = l_1 + l_2 − n · v'],
  lg29: ['D_m = D − d', 'l = π · D_m · (i + 2)'],
};

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const TB = (s: string) => `nach Tabellenbuch Metall, S. ${s}`;
const w = (id: string, quelle: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `lg-${id}`, thema: 'Längen und Teilung', art, titel, text, kapitel: 'laengen', quelle, datum: '2026-12-10', ...o,
});

export const WISSEN: Wissen[] = [
  w('zaehlen', RB('44'), 'bild', 'n − 1 oder n + 1?', '① Randabstände a und b anders als p: Zwischen n Löchern liegen n − 1 Teilungen. ② Randabstand gleich p: Die beiden Randfelder zählen mit, also n + 1 Felder. Im Zweifel ein kleines Beispiel mit 3 Löchern skizzieren.', { bild: 'lg-zwei' }),
  w('rand-gleich', RB('44'), 'formel', 'Teilung bei gleichem Randabstand', 'Für Gitter zwischen zwei Wänden oder Bohrungen, die auch zum Rand den Abstand p haben. l = Gesamtlänge, n = Anzahl Stäbe oder Löcher.', { formel: 'p = l : (n + 1)', bild: 'lg-gitter' }),
  w('rand-ungleich', RB('44'), 'formel', 'Teilung mit Randabstand a und b', 'Zuerst beide Ränder wegnehmen, dann durch die Anzahl Abstände teilen. Gemessen wird immer von Lochmitte zu Lochmitte.', { formel: 'p = (l − (a + b)) : (n − 1)', bild: 'lg-flachstahl' }),
  w('trennen', TB('20'), 'formel', 'Trennen von Teilstücken', 'Jedes Teil braucht l_s plus eine Schnittbreite s. z immer abrunden. Das Rechenbuch schreibt n statt z. Beide Formeln rechnen nach jedem Teil einen Schnitt. Ohne Rest genügt ein Schnitt weniger als Teile.', { formel: 'z = l : (l_s + s) · l_R = l − z · (l_s + s)', bild: 'lg-saegen' }),
  w('bogen', TB('20'), 'formel', 'Bogenlänge l_B', 'Der Anteil am ganzen Kreis ist α : 360°. Mit dem Durchmesser teilst du durch 360°, mit dem Radius durch 180°.', { formel: 'l_B = π · d · α : 360° = π · r · α : 180°', bild: 'lg-bogen' }),
  w('lochkreis', RB('46'), 'bild', 'Lochkreis: Bogen und Sehne', 'Die Teilung p läuft dem Lochkreis nach (violett). Die Sehne l ist die gerade Verbindung (blau). Auf dem Kreis gibt es genau n Teilungen, weil er geschlossen ist. Mit Zirkel oder Messschieber misst du die Sehne.', { formel: 'p = π · d : n · l = 2 · r · sin(α : 2) · α = 360° : n', bild: 'lg-lochkreis' }),
  w('neutral', RB('47'), 'merksatz', 'Neutrale Faser', 'Beim Biegen wird das Material aussen länger und innen kürzer. In der neutralen Faser bleibt die Länge gleich. Bei symmetrischen Teilen liegt sie in der Mitte. Im Bild: violette Strichpunktlinie.', { bild: 'lg-haken' }),
  w('dm', TB('21'), 'formel', 'Mittlerer Durchmesser d_m', 'Von aussen gerechnet geht s weg, von innen kommt s dazu. Beim Radius ist es nur s : 2, weil der Radius nur eine Seite misst.', { formel: 'd_m = D − s = d + s = (D + d) : 2 · r_m = R − s : 2 = r + s : 2', bild: 'lg-ring' }),
  w('gestreckt', TB('21'), 'formel', 'Gestreckte Länge', 'Für einen geschlossenen Ring ist α = 360°. Dann bleibt l = π · d_m. Zusammengesetzte Teile zerlegst du in gerade Stücke und Bögen und zählst alles zusammen.', { formel: 'l = π · d_m · α : 360° · L = l_1 + l_2 + l_3 + …' }),
  w('klein', RB('243'), 'merksatz', 'Enge Biegungen: r : s unter 5', 'Ist der Biegeradius kleiner als 5-mal die Dicke, liegt die neutrale Faser nicht mehr in der Mitte. Dann rechnest du mit den Aussenmassen und ziehst pro Biegestelle den Ausgleichswert v ab. v steht in der Tabelle, z. B. r = 4 mm und s = 2 mm: v = 4,5 mm (90°). Mehr: Physik › Biegen: Zuschnitt.', { formel: 'L = l_1 + l_2 + … − n · v', bild: 'lg-winkel' }),
  w('feder', TB('21'), 'formel', 'Drahtlänge einer Druckfeder', 'D_m geht von Drahtmitte zu Drahtmitte: D_m = D − d. i sind die federnden Windungen. Die 2 steht für die beiden Endwindungen. Die Steigung ist nicht eingerechnet.', { formel: 'l = π · D_m · (i + 2)', bild: 'lg-feder' }),
  w('massstab', 'Lernwerkstatt', 'merksatz', 'Massstab', 'Längen zwischen Zeichnung und Teil umrechnen übst du in Zeichnungstechnik › Zeichnungsgrundlagen, Karte «Massstäbe». Hier sind alle Längen wirkliche Masse.'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'lg-zwei': () => B.zweiLeisten(6),
  'lg-gitter': () => B.leiste({ l: 1200, a: 150, p: 150, n: 7, art: 'stab', d: 14, ta: 'p', tb: 'p', tp: 'p', tl: 'l' }, 'Gitter zwischen zwei Wänden'),
  'lg-flachstahl': () => B.leiste({ l: 690, a: 50, p: 100, n: 7, ta: 'a', tb: 'b', tp: 'p', tl: 'l' }),
  'lg-saegen': () => B.saegen({ l: 1000, ls: 180, s: 3, z: 5, tl: 'l', tls: 'l_s', tr: 'l_R', ts: 's' }),
  'lg-bogen': () => B.kreis({ w: 110, tw: 'α', tb: 'l_B', tr: 'r' }),
  'lg-lochkreis': () => B.lochkreis(8, { tb: 'Bogen p', ts: 'Sehne l', tw: 'α', td: 'd' }),
  'lg-haken': () => B.haken({ r: 38, s: 12, w: 150, g1: 100, g2: 45, t1: 'l_1', t2: 'l_3', tr: 'R', ts: 's', tw: 'α' }),
  'lg-ring': () => B.ring({ dm: 110, s: 14, w: 300, aussen: true, td: 'D', ts: 's', tw: 'α' }),
  'lg-winkel': () => B.blechwinkel({ l1: 20, l2: 25, r: 4, s: 2 }),
  'lg-feder': () => B.feder({ D: 24, d: 3, i: 6.5, tD: 'D', td: 'd' }),
};
