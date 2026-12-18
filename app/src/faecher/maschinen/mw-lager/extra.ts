// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder (Machine World 4.1 und 4.2).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN_WELLEN: Record<string, string[]> = { w29: ['N = s : (π · D)'] };
export const FORMELN_LAGER: Record<string, string[]> = {
  la49: ['d = Kennzahl · 5'],
  la56: ['V = π · d³ : 6', 'm = ϱ · V', 'F_G = m · g', 'p = F_G : A'],
  la57: ['Übermass = Abmass der Welle − Abmass der Bohrung'],
};
export const FORMELN_FUEHRUNGEN: Record<string, string[]> = { fu18: ['M = F · P : (2 · π · η)'] };

const w = (kap: '4.1' | '4.2', kapitel: string, id: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id: 'mw-lager-' + id, thema: kapitel === 'wellen' ? 'Wellen und Achsen' : kapitel === 'lagerarten' ? 'Lager' : 'Führungen', art, titel, text,
  quelle: `Machine World Kap. ${kap}, Seiten von Elias, 10.12.2026`, datum: '2026-12-10', kapitel, ...extra,
});

export const WISSEN: Wissen[] = [
  w('4.1', 'wellen', 'kerben', 'bild', 'Kerben nach Gefahr',
    'Von harmlos bis gefährlich: glatte Welle, ausgerundeter Einstich, Einstich mit scharfen Ecken, scharfe V-Rille, Riss. Das Bild zeigt den Spannungsverlauf im Kerbquerschnitt. Die Spitze liegt immer am Rand, im Kerbgrund.', { bild: 'mwl-kerben' }),
  w('4.1', 'wellen', 'bolzen', 'merksatz', 'Bolzen axial sichern',
    'Kopf, Splint mit Scheibe, Sicherungsring, Sicherungsscheibe, Mutter auf Gewindezapfen, Stellring, Stift oder Achshalter. Der Bolzen ist auf Biegung und Abscherung beansprucht.', { bild: 'mwl-bolzen' }),
  w('4.1', 'wellen', 'axial', 'bild', 'Teile auf der Welle axial festlegen',
    '1 Wellenschulter, 2 Distanzhülse, 3 Nutmutter, 4 Passfeder. Die Mutter spannt Innenring, Hülse und Radnabe gegen die Schulter. Die Passfeder überträgt nur das Drehmoment. Nuten für Sicherungsringe sind scharfe Kerben: nur dort, wo die Welle wenig belastet ist, z. B. am Wellenende.', { bild: 'mwl-axial' }),
  w('4.2', 'lagerarten', 'gleitwerkstoff', 'merksatz', 'Gleitlagerwerkstoff wählen',
    'Sinterbronze: schnelle Wellen, kleine Last. PTFE Composite: Hitze, wartungsfrei, aber kein Schmutz. Faserverbund: grosse Last und Stösse, nicht für schnelle Wellen. Gerollte Bronze: Schmutz. Massive Bronze: nicht selbstschmierend, für hohe Gleitgeschwindigkeit nur mit guter Ölschmierung. PA = Polyamid, POM = Polyoxymethylen, PTFE = Polytetrafluorethylen.'),
  w('4.2', 'lagerarten', 'achtstellen', 'bild', 'Fest oder los: acht Stellen prüfen',
    'Prüfe links und rechts: Welle zu Innenring, Innenring zu Wälzkörper, Wälzkörper zu Aussenring, Aussenring zu Gehäuse. Nur wenn alle acht stützen, ist es ein Festlager. Im Bild sind beide Lager gleich geklemmt. A (Pendelkugellager) ist fest. B (Zylinderrollenlager NU) ist los, weil der Innenring keine Borde hat.', { bild: 'mwl-achtstellen' }),
  w('4.2', 'lagerarten', 'umlauf', 'bild', 'Umfangslast und Punktlast',
    'Rosa: Ring mit Umfangslast. Er dreht gegenüber der Kraft und braucht einen festen Sitz (leichte Übergangs- oder Übermasspassung). Der andere Ring hat Punktlast und darf leicht verschiebbar sein (leichte Übergangs- oder Spielpassung). Wechselt die Lastrichtung oft: beide mit Übergangspassung.', { bild: 'mwl-umlauf' }),
  w('4.2', 'lagerarten', 'angestellt', 'merksatz', 'O- und X-Anordnung bei Wärme',
    'Die Welle wird wärmer und länger. O-Anordnung: Das Lagerspiel wird grösser, dafür ist das Kippspiel klein. X-Anordnung: Das Lagerspiel wird kleiner, das Lager kann klemmen. Betrachtet ist nur die Längsdehnung.'),
  w('4.2', 'lagerarten', 'oelnebel', 'bild', 'Ölnebelschmierung',
    '1 Venturidüse: Die Luft strömt schneller, der Druck sinkt. 2 Steigrohr: Das Öl wird angesaugt und zerstäubt. 3 Prallblech: Grosse Tropfen fallen zurück, feiner Nebel geht zum Lager. Die Druckluft kühlt. Für sehr schnell laufende Lager.', { bild: 'mwl-oelnebel' }),
  w('4.2', 'lagerarten', 'spezial', 'merksatz', 'Luftlager und Magnetlager',
    'Aerodynamisch: Der Luftfilm entsteht durch die Bewegung (Festplatte). Aerostatisch: Druckluft trägt schon im Stillstand (schnelle Spindel). Magnetlager: Sensoren messen die Lage, der Regler stellt den Strom der Elektromagnete. Alle drei laufen ohne Berührung und ohne Verschleiss.', { bild: 'mwl-magnet' }),
  w('4.2', 'fuehrungen', 'kgt', 'formel', 'Drehmoment am Gewindetrieb',
    'P ist die Steigung in m, η der Wirkungsgrad. Richtwerte: Kugelgewinde etwa 0,9, Trapezgewinde etwa 0,3. Beispiel: 4000 N, 5 mm gibt 3,54 Nm mit Kugeln und 10,6 Nm mit Trapezgewinde. Das Bild zeigt die interne Rückführung mit Umlenkstücken in der Mutter.', { formel: 'M = F · P : (2 · π · η)', bild: 'mwl-kgt' }),
  w('4.2', 'fuehrungen', 'formen', 'bild', 'Gleitführungen und ihre Anwendung',
    'Flachführung: schwere Lasten, Pressen und Schleifmaschinen. Im Bild: 1 Umgriffleiste gegen Abheben, 2 Nachstellleiste gegen Spiel. V-Führung: Drehmaschinenbett, zentriert sich selbst. Schwalbenschwanz: Querschlitten und Kreuztische. Rollenführung: leichte, schnelle Wagen mit kleinen Seitenkräften.', { bild: 'mwl-flach' }),
  w('4.2', 'lagerarten', 'luftlager', 'bild', 'Luftlager im Querschnitt',
    'Aerostatisch (Bild): Druckluft strömt durch Düsen in den Spalt und trägt die Welle schon im Stillstand. Beispiel: schnelle Werkzeugspindel, Messmaschine. Aerodynamisch: Die drehende Welle zieht Luft in einen engen Keil, der Film trägt erst ab einer gewissen Drehzahl. Beispiel: Festplatte. Vorteile: fast keine Reibung, kein Verschleiss, kein Öl. Nachteil: trägt weniger als ein Öllager.', { bild: 'mwl-luft' }),
  w('4.2', 'fuehrungen', 'profilschiene', 'bild', 'Profilschienenführung',
    '1 Führungsschiene (am Bett angeschraubt), 2 Führungswagen (trägt den Schlitten), 3 tragende Kugel, 4 Kugel im Rückführkanal. Schiene und Wagen sind an den Laufbahnen gehärtet und geschliffen. Vier Kugelreihen: geschlossene Führung, sie hält Kräfte von oben, von unten (Abheben) und von der Seite. Wenig Reibung, kein Ruckgleiten, praktisch spielfrei, Weg nur durch die Schiene begrenzt. Dämpft schlechter als eine Gleitführung mit Kunststoffbelag.', { bild: 'mwl-profilschiene', quelle: 'Fachkunde Metall S. 459, Machine World Kap. 4.2.7', datum: '2026-12-18' }),
  w('4.2', 'fuehrungen', 'buechse', 'bild', 'Kugelbüchse',
    '1 gehärteter Aussenring, 2 Käfig aus Kunststoff, 3 tragende Kugel (liegt frei zur Welle), 4 Kugel im Rücklauf (ohne Last). Durch den Umlauf ist der Hub nicht begrenzt.', { bild: 'mwl-buechse' }),
];
/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'mwl-kerben': () => B.kerben(['glatt', 'rund', 'scharf', 'rille', 'riss'], { verlauf: true }),
  'mwl-bolzen': () => B.bolzen('splint'),
  'mwl-axial': () => B.axialFest(),
  'mwl-achtstellen': () => B.zweiStellen(),
  'mwl-umlauf': () => B.umlauf({ loesung: true }),
  'mwl-oelnebel': () => B.oelnebel(),
  'mwl-magnet': () => B.magnetlager(),
  'mwl-kgt': () => B.kgt('intern'),
  'mwl-flach': () => B.flachUmgriff(),
  'mwl-buechse': () => B.kugelbuechse(),
  'mwl-luft': () => B.luftlager('statisch'),
  'mwl-profilschiene': () => B.profilschiene({ nummern: true, kraefte: true }),
};
