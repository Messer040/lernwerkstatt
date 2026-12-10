// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Dichtungen.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

/** Schlüssel = Aufgaben-ID, Wert = Formeln ohne Zahlen. */
export const FORMELN: Record<string, string[]> = {
  di6: ['p = F : A', 'A = π · d_m · b'],
  di7: ['F = p · A', 'A = π · D² : 4', 'F_S = F : n'],
  di17: ['v = π · d · n', 'n_max = v_max : (π · d)'],
  di24: ['D = d + 2 · h'],
  di27: ['d_3 = D − 2 · h', 'Verpressung = (d_2 − h) : d_2', 'Dehnung = (d_3 − d_1) : d_1'],
};

const w = (id: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `mw-dicht-${id}`, thema: 'Dichtungen', art, titel, text, kapitel: 'dichtungen', quelle: 'Machine World Kap. 4.10, Seiten von Elias, 10.12.2026', datum: '2026-12-10', ...o,
});

export const WISSEN: Wissen[] = [
  w('einteilung', 'bild', 'Einteilung der Dichtungen', '<b>Mit Berührung, ruhend:</b> Flachdichtung, Profildichtung, Dichtungsmittel. <b>Mit Berührung, bewegt:</b> längs (Kolbenring, Stopfbuchse, Faltenbalg) oder drehend (Radial-Wellendichtring, Stopfbuchse, V-Ring). <b>Ohne Berührung:</b> Spalt-, Rillen- und Labyrinthdichtung.', { bild: 'mw-dicht-uebersicht' }),
  w('werkstoffe', 'begriff', 'Kurzzeichen der Dichtungswerkstoffe', '<b>NBR</b> Acrylnitril-Butadien-Kautschuk: Standard bei Mineralöl. <b>EPDM</b> Ethylen-Propylen-Dien-Kautschuk: Wasser, Dampf, Wetter, aber kein Mineralöl. <b>SBR</b> Styrol-Butadien-Kautschuk: günstiger Gummi, kein Mineralöl. <b>PUR</b> Polyurethan: verschleissfest. <b>PTFE</b> Polytetrafluorethylen: gleitet sehr gut.'),
  w('profil', 'merksatz', 'Profildichtung oder Flachdichtung', 'Bei gleicher Schraubenkraft presst ein schmales Profil stärker als eine breite Scheibe. Höhere Flächenpressung heisst bessere Dichtwirkung.', { formel: 'p = F : (π · d_m · b)', bild: 'mw-dicht-pressung' }),
  w('schneidring', 'begriff', 'Schneidring', 'Die Überwurfmutter schiebt den Ring in einen Kegel. Seine Kante schneidet sich ins Stahlrohr ein. So dichtet er und hält das Rohr fest.', { bild: 'mw-dicht-schneidring' }),
  w('rwdr', 'bild', 'Radial-Wellendichtring: Teile', '1 Versteifungsring, 2 Zugfeder, 3 Dichtlippe, 4 Dichtkante, 5 Schutzlippe (nur Form AS). Er dichtet drehende Wellen bei kleinem Druckunterschied. Feder und Dichtlippe zeigen zum Öl.', { bild: 'mw-dicht-rwdr' }),
  w('rwdr-montage', 'merksatz', 'Radial-Wellendichtring einbauen', 'Wellenende mit Fase 15° bis 30°, gerundet und poliert. Fehlt die Fase, braucht es eine Montagehülse. Beim Ersetzen darf die neue Dichtkante nicht auf der alten Laufspur laufen: Distanzring einlegen. Im Bild: rot die alte Laufspur, gelb der Distanzring.', { bild: 'mw-dicht-laufspur' }),
  w('oring-montage', 'merksatz', 'O-Ring einbauen', 'O-Ringe dichten ruhende Teile und langsame Bewegungen. Die Kante, über die der Ring gleitet, bekommt eine Fase von 20°. Sonst nimmt man eine Montagehülse. Verpressung in Prozent: verlorene Dicke durch Schnurstärke.', { formel: 'Verpressung = (d_2 − h) : d_2' }),
  w('nutring', 'bild', 'Nutring und Abstreifer', 'Beide sitzen an der Kolbenstange. 1 Nutring: Seine Nut zeigt zum Druck, das Öl presst die Lippen an. 2 Abstreifer: Er hält aussen Schmutz von der Stange fern.', { bild: 'mw-dicht-nutring' }),
  w('gleitring', 'bild', 'Gleitringdichtung', 'Eine Feder presst den drehenden Gleitring (3) an den stehenden Gegenring (4). Gedichtet wird an der Stirnfläche. Für mittlere und hohe Drücke, aber mit kleinerer Umfangsgeschwindigkeit als beim Radial-Wellendichtring. 1 Stellring, 2 Feder, 5 O-Ring.', { bild: 'mw-dicht-gleitring' }),
  w('spalt', 'bild', 'Spalt- und Rillendichtung', 'Der enge Spalt ist mit Fett gefüllt. Auf beiden Seiten muss der gleiche Druck sein, sonst wird das Fett hinausgedrückt. <b>Glatter Spalt:</b> nur bei wenig Schmutz und nicht zu hoher Drehzahl, sonst wird das Fett warm und dünn. Beispiel: Ventilator. <b>Mit Rillen</b> (Bild): hält das Fett besser. Beispiel: Spindel einer Werkzeugmaschine.', { bild: 'mw-dicht-rille' }),
  w('labyrinth', 'bild', 'Labyrinth als Strömungsdichtung', 'Im engen Spalt (3) wird Druck zu Geschwindigkeit. In der Kammer (4) wird Geschwindigkeit zu Wirbel und Wärme. Nach vielen Stufen ist fast kein Druck mehr übrig. Besser mit kleinem Spalt h, vielen Stufen und zähem Medium. 1 Kolben, 2 Zylinderwand, 5 Wirbel.', { bild: 'mw-dicht-stroemung' }),
  w('sinnbild', 'bild', 'Dichtungen vereinfacht darstellen', 'Rechteck mit Zeichen. Der schräge Strich oder der Pfeil zeigt unten zur Dichtlippe, also zur abgedichteten Seite. a gehört zu 1, b zu 2 (Wellendichtringe), c zu 3 (Packung aus V-förmigen Ringen), d zu 4 (Labyrinth).', { bild: 'mw-dicht-sinnbild' }),
  w('kupplung', 'bild', 'Schnellverschlusskupplung', 'Getrennt schliessen Federn (1) beide Ventilkegel. Gekuppelt stossen sich die Zapfen auf, das Öl fliesst um die Kegel. Kugeln (2) verriegeln, der O-Ring (3) dichtet nach aussen.', { bild: 'mw-dicht-kupplung' }),
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'mw-dicht-uebersicht': () => B.uebersicht(),
  'mw-dicht-pressung': () => B.pressung('b_1', 'b_2'),
  'mw-dicht-schneidring': () => B.verschraubung('schneid'),
  'mw-dicht-rwdr': () => B.rwdr({ as: true, nummern: true }),
  'mw-dicht-laufspur': () => B.rwdr({ spur: 'distanz', text: false }),
  'mw-dicht-nutring': () => B.nutring(true, true),
  'mw-dicht-gleitring': () => B.gleitring(true),
  'mw-dicht-rille': () => B.los('rille'),
  'mw-dicht-stroemung': () => B.stroemung({ nummern: true }),
  'mw-dicht-sinnbild': () => B.sinnTafel(['kreuzL', 'linieR', 'pack', 'laby']),
  'mw-dicht-kupplung': () => B.schnell(true, { nummern: true, fluss: true }),
};
