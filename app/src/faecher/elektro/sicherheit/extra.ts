// Formeln ohne Zahlen, «Nachschlagen», Bild-Erklärung und Karteikarten zum Kapitel «Elektrische Sicherheit».
// Quellen: Fachkunde Metall S. 502–506, Tabellenbuch Metall S. 465–468. Eigene Worte.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import * as B from './bilder';

// Rechenaufgaben: Formel ohne Zahlen. Auswahlaufgaben: keine Formel.
export const FORMELN: Record<string, string[]> = {
  si1: ['I_K = U_B : R_K'],
  si2: [],
  si3: ['U_B = I_K · R_K'],
  si4: ['I_K = U_B : R_K'],
  si5: ['U_B = I_F · R_PE', 'I_K = U_B : R_K'],
  si6: [], si7: [], si8: [], si9: [], si10: [],
  si11: ['P = P_1 + P_2 + …', 'I = P : U'],
  si12: [], si13: [], si14: [], si15: [], si16: [], si17: [],
  si18: ['ΔI = I_zu − I_rück'],
  si19: [], si20: [], si21: [], si22: [], si23: [], si24: [], si25: [], si26: [], si27: [], si28: [], si29: [], si30: [],
};

const w = (id: string, buch: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `si-${id}`, thema: 'Elektrische Sicherheit', art, titel, text, kapitel: 'sicherheit', quelle: `${buch}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const FK = 'Fachkunde Metall S. ';
const TB = 'Tabellenbuch Metall S. ';

export const WISSEN: Wissen[] = [
  w('grenzen', FK + '503–504', 'merksatz', 'Wann wird Strom lebensgefährlich?',
    'Ströme über 50 mA durch den Körper und Wechselspannungen über 50 V sind lebensgefährlich: Atemlähmung, Verkrampfung, Herzkammerflimmern. Ab 50 V Wechselspannung bzw. 120 V Gleichspannung sind Schutzmassnahmen vorgeschrieben.',
    { formel: 'I_K = U_B : R_K', bild: 'si-wirkung' }),
  w('fehler', FK + '503', 'bild', 'Fehler an elektrischen Anlagen',
    'Kurzschluss: zwei Spannung führende Leiter berühren sich. Erdschluss: Leiter berührt die Erde oder geerdete Teile. Leiterschluss: Schalter überbrückt, Anlage lässt sich nicht abschalten. Körperschluss: Leiter berührt das Metallgehäuse.',
    { bild: 'si-koerperschluss' }),
  w('regeln', FK + '503', 'merksatz', 'Die fünf Sicherheitsregeln',
    '1. Freischalten. 2. Gegen Wiedereinschalten sichern. 3. Spannungsfreiheit feststellen. 4. Erden und Kurzschliessen. 5. Benachbarte, unter Spannung stehende Teile abdecken. Reihenfolge unbedingt einhalten.',
    { bild: 'si-hauptschalter' }),
  w('sicherungen', FK + '502, ' + TB + '465', 'begriff', 'Überstrom-Schutzeinrichtungen',
    'Schmelzsicherung (Schmelzleiter schmilzt, Kennmelder fällt heraus), Leitungsschutzschalter (Bimetall bei Überlast, Spule bei Kurzschluss), Motorschutzschalter (thermisch und elektromagnetisch). Kennfarben: 10 A rot, 16 A grau, 20 A blau, 25 A gelb, 35 A schwarz, 50 A weiss. Nie flicken oder überbrücken.',
    { bild: 'si-ls' }),
  w('fi', FK + '505, ' + TB + '465', 'formel', 'FI-Schutzschalter (RCD)',
    'Vergleicht den Strom in Zu- und Rückleitung. Fliesst ein Teil über Erde ab, entsteht ein Unterschied. Ab dem Bemessungsfehlerstrom (für Steckdosen üblich 30 mA) schaltet er innerhalb von 0,2 s ab. Prüftaste T regelmässig drücken. In Nassräumen und im Freien vorgeschrieben.',
    { formel: 'ΔI = I_zu − I_rück', bild: 'si-fi' }),
  w('schutzklassen', FK + '504, ' + TB + '468', 'bild', 'Schutzklassen I, II, III',
    'I: Schutzleiter, Metallgehäuse (z. B. Motoren). II: Schutzisolierung, kein Schutzleiteranschluss (z. B. Handbohrmaschine). III: Schutzkleinspannung bis AC 50 V oder DC 120 V. Dazu Schutztrennung mit Transformator: nur ein Verbraucher pro Ausgang.',
    { bild: 'si-schutzklassen' }),
  w('ip', FK + '505, ' + TB + '466', 'begriff', 'IP-Schutzarten',
    'IP + zwei Kennziffern. 1. Ziffer (0–6) Berührung und Fremdkörper: 4 = über 1 mm, 5 = staubgeschützt, 6 = staubdicht. 2. Ziffer (0–8) Wasser: 4 = Spritzwasser, 5 = Strahlwasser, 7 = zeitweilig untertauchen, 8 = dauernd untertauchen. Fehlende Ziffer = X, z. B. IPX4.',
    { bild: 'si-ip' }),
  w('leiter', TB + '468', 'merksatz', 'Farben der Leiter',
    'Aussenleiter L1, L2, L3: schwarz (zur Unterscheidung braun). Neutralleiter N: hellblau. Schutzleiter PE: grün-gelb, nur dafür. PEN-Leiter: grün-gelb, an den Enden hellblau markiert.'),
  w('umgang', FK + '506', 'merksatz', 'Umgang mit Elektrogeräten',
    'Schadhafte Leitungen spannungsfrei stellen, schadhafte Maschinen mit NOT-AUS oder Hauptschalter ausser Betrieb setzen. Reparatur nur durch Elektrofachkraft. Keine Doppel- und Dreifachstecker, Leitungen nicht flicken oder verlängern. Freileitungen nie berühren, auch nicht mit Werkzeug oder Kranausleger.'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'si-wirkung': () => B.wirkung({ fi: true }),
  'si-koerperschluss': () => B.anlage({ fehler: 'koerper', namen: true, mensch: true, pe: false, UB: true, IK: true }),
  'si-hauptschalter': () => B.hauptschalter({}),
  'si-ls': () => B.lsSchalter({}),
  'si-fi': () => B.fiSchalter({ fehler: true }),
  'si-schutzklassen': () => B.schutzklassen({}),
  'si-ip': () => B.ipSchild({ code: 'IP54' }),
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['L, N, PE: Aussenleiter, Neutralleiter, Schutzleiter (grün gestrichelt). F1: Sicherung, S1: Schalter, M: Gerät mit Metallgehäuse.', 'Rote Zickzack-Linie: Fehlerstelle. Blau: Berührungsspannung U_B. Grün: Strom durch den Körper I_K.', 'Blaue Blueprint-Bilder zeigen das Innere von Schutzgeräten.'],
  alltag: 'Der Schutzleiter ist wie eine Rutschbahn neben der Treppe: Der Fehlerstrom nimmt lieber den bequemen Weg mit kleinem Widerstand als den Weg durch den Menschen.',
  falle: 'Eine Sicherung schützt Leitungen und Geräte, nicht den Menschen. Den Menschen schützen Schutzleiter, Schutzisolierung, Kleinspannung und vor allem der FI-Schutzschalter.',
  test: 'Über 50 mA und über 50 V Wechselspannung: Lebensgefahr. Fünf Sicherheitsregeln in fester Reihenfolge. Schutzklassen I Schutzleiter, II Schutzisolierung, III Kleinspannung.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Wie heisst der Fehler, bei dem ein Spannung führender Leiter das Metallgehäuse eines Geräts berührt?', 'Körperschluss', 'Das Gehäuse steht unter Spannung. Wer es berührt, bekommt Strom zur Erde, wenn kein Schutzleiter da ist.', { bild: () => B.anlage({ fehler: 'koerper', namen: true }) }),
  q('Wie heisst der Fehler, bei dem sich zwei Spannung führende Leiter ohne Isolation berühren?', 'Kurzschluss', 'Es fliesst ein sehr grosser Strom. Die vorgeschaltete Sicherung schaltet ab.', { bild: () => B.anlage({ fehler: 'kurz', namen: true }) }),
  q('Wie heisst der Fehler, bei dem ein Leiter direkt mit der Erde oder einem geerdeten Teil verbunden ist?', 'Erdschluss', 'Auch hier schaltet die Sicherung den Strom ab.'),
  q('Wie heisst der Fehler, bei dem ein Schalter schadhaft überbrückt ist und die Anlage nicht mehr abgeschaltet werden kann?', 'Leiterschluss', 'Die Anlage läuft weiter, obwohl der Schalter aus ist.'),
  q('Wie heisst der gelb-grüne Leiter, der das Metallgehäuse mit der Erde verbindet?', 'Schutzleiter PE', 'Bei Körperschluss fliesst der Fehlerstrom über ihn ab (kleiner Widerstand) statt durch den Menschen.', { merk: 'PE = protection earth. Grün-gelb nur für den Schutzleiter.' }),
  q('Welches Schutzgerät vergleicht den Strom in Zu- und Rückleitung und schaltet bei einem Unterschied ab?', 'FI-Schutzschalter', 'Englisch RCD. Schaltet bei Fehlerstrom innerhalb von 0,2 s ab. Prüftaste T.', { bild: () => B.fiSchalter({}), falle: 'Die Sicherung schützt die Leitung, der FI den Menschen.' }),
  q('Wie heisst der Sicherungsautomat mit Bimetall für Überlast und Spule für Kurzschluss?', 'Leitungsschutzschalter', 'Kurz LS-Schalter. Lässt sich nach dem Auslösen wieder einschalten.', { bild: () => B.lsSchalter({}) }),
  q('Wie heisst die Schutzmassnahme, bei der ein Transformator genau einen Verbraucher vom Netz trennt?', 'Schutztrennung', 'Z. B. Betonrüttler, Nassschleifmaschine, Rasiersteckdose im Bad.'),
  q('Welche Schutzklasse haben Geräte mit doppelter Isolierung und ohne Anschluss für den Schutzleiter?', 'Schutzklasse II', 'Schutzisolierung. Zeichen: zwei Quadrate ineinander.', { bild: () => B.schutzklassen({ nur: 2 }) }),
  q('Wie heisst das Kurzzeichen mit zwei Kennziffern für den Schutz gegen Fremdkörper und Wasser?', 'IP-Schutzart', 'IP = International Protection. 1. Ziffer Fremdkörper (0–6), 2. Ziffer Wasser (0–8).', { bild: () => B.ipSchild({ code: 'IP54' }), bsp: 'IP44: über 1 mm und Spritzwasser.' }),
  q('Wie heisst die Spannung zwischen einem berührten Gehäuse und der Erde?', 'Berührungsspannung U_B', 'Sie treibt den Körperstrom: I_K = U_B : R_K.'),
  q('Welcher Teil einer Schraubsicherung zeigt mit seiner Farbe den Nennstrom und fällt beim Auslösen heraus?', 'Kennmelder', 'Auch Unterbrechungsmelder. 10 A rot, 16 A grau, 20 A blau …', { bild: () => B.sicherung({ In: 16, zeigeStrom: true }) }),
];
