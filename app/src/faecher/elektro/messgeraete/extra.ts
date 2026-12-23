// «Nachschlagen», Bild-Erklärung und Karteikarten zum Kapitel «Messgeräte und Genauigkeit».
// Quelle: Automatiker-Lehrgang B3 (Swissmem) S. 7–26. Eigene Worte, eigene Bilder.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, seite: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `mi-${id}`, thema: 'Messgeräte und Genauigkeit', art, titel, text, kapitel: 'messgeraete', quelle: `Automatiker-Lehrgang S. ${seite}, 23.12.2026`, datum: '2026-12-23', ...o,
});

/** Formeln für den Lösungsweg («Formel ohne Zahlen»). */
export const FORMELN: Record<string, string[]> = {
  mi2: ['R = R_P + R_M'],
  mi4: ['Punkte = Anzahl Adern'],
  mi6: ['Unterschied = Messgrösse − Anzeige'],
  mi11: ['I = U : (R_iV + R)', 'U_V = I · R_iV'],
  mi12: ['I = U : R'],
  mi14: ['I = Anzeige : n', 'Fehler = G : Anzeige · 100 %'],
  mi15: ['ΔI = I_L − I_N'],
  mi16: ['k = I_1N : I_2N', 'I_1 = k · I_2', 'I_2 = I_1 : k'],
  mi17: ['c = U_B · I_B : S', 'P = c · a', 'I = P : U'],
  mi18: ['G = Genauigkeit : 100 · Endwert', 'U = Anzeige ± G'],
  mi19: ['G = Prozent : 100 · Anzeige + n · Digit'],
  mi20: ['G_Z = Genauigkeit : 100 · Endwert', 'G_D = Prozent : 100 · Anzeige + n · Digit'],
  mi21: ['s = h · tan φ', 'Fehler = s : b · c'],
  mi23: ['Anzeige = 1,11 · Mittelwert'],
  mi24: ['Û = ΔU : 2', 'U_eff = Û : √2', 'T = 2 · Δt', 'f = 1 : T'],
  mi25: ['U_m = U · t_ein : T', 'U_eff = U · √(t_ein : T)', 'P = U_eff² : R'],
};

export const WISSEN: Wissen[] = [
  w('messen-pruefen', '8', 'begriff', 'Messen und Prüfen', 'Messen: Man vergleicht mit einer Einheit und bekommt einen Zahlenwert, zum Beispiel 30 V = 30 · 1 V. Prüfen: Man bekommt nur ja oder nein, zum Beispiel «Spannung vorhanden».'),
  w('durchgang', '9–10', 'bild', 'Durchgangsprüfer', 'Batterie und Summer in Reihe. Leitet das Prüfobjekt, piept er. Nur spannungsfrei brauchen, nicht an elektronischen Schaltungen. In einer verdrahteten Schaltung zuerst jeden Umweg unterbrechen (Leuchte herausnehmen, Leitung lösen, Schalter öffnen).', { bild: 'mi-umweg' }),
  w('spannungspruefer', '11', 'merksatz', 'Spannungsfreiheit prüfen', 'Zweipoligen Spannungsprüfer nehmen: zuerst an einer sicheren Spannung testen, dann die Anlage prüfen, dann nochmals testen. Das Gerät muss für die Messkategorie (CAT) am Einsatzort zugelassen sein. Warnung: An 230 V und 400 V nur durch die Elektrofachkraft.', { bild: 'mi-spannung' }),
  w('symbole', '14', 'bild', 'Symbole auf Zeigergeräten', 'Hufeisen mit Spule: Drehspulmesswerk (nur DC). Mit Diode: Gleichrichter, auch Sinus-AC. Zickzack mit Strich: Dreheisen, zeigt bei jeder Form den Effektivwert. Winkel mit zwei Füssen: waagrecht ablesen. Stern: Prüfspannung, ohne Zahl 500 V, mit 2 sind es 2000 V.', { bild: 'mi-symbole' }),
  w('anschluss', '24', 'bild', 'Spannungsmesser und Strommesser anschliessen', 'Spannungsmesser (Voltmeter): parallel, sehr grosser Innenwiderstand. Strommesser (Amperemeter): in Reihe (im Lehrgang: in Serie), sehr kleiner Innenwiderstand. Warnung: Ein Strommesser parallel an der Spannung ist ein Kurzschluss.', { bild: 'mi-plaetze' }),
  w('zange', '17–18', 'bild', 'Stromzange (Zangenamperemeter)', 'Sie arbeitet wie ein Transformator und misst die Summe aller Ströme in der Öffnung. Darum genau einen Leiter umfassen. Mehrere Windungen: Anzeige durch die Windungszahl teilen. Reine Wechselstromzangen messen keinen Gleichstrom.', { bild: 'mi-zange', formel: 'I = Anzeige : n' }),
  w('wandler', '18', 'merksatz', 'Stromwandler', '«100 A / 5 A» heisst: 100 A in der Leitung geben 5 A im Strommesser. Warnung: Die Ausgangsseite nie offen lassen, dort entsteht eine lebensgefährliche Spannung.', { bild: 'mi-wandler' }),
  w('wattmeter', '19', 'bild', 'Leistungsmesser (Wattmeter)', 'Vier Anschlüsse: Strompfad in Reihe, Spannungspfad parallel. Er zeigt die Wirkleistung. Beim Zeigergerät: Anzeige mal Konstante c.', { bild: 'mi-wattmeter', formel: 'c = U_B · I_B : S' }),
  w('genauigkeit', '21', 'formel', 'Genauigkeit von Messgeräten', 'Zeigergerät: Prozent vom Endwert des Messbereichs. Darum den kleinsten Bereich nehmen, der reicht. Digitalgerät: Prozent vom Messwert plus einige Digit (letzte Stelle).', { bild: 'mi-genau', formel: 'G = Genauigkeit : 100 · Endwert' }),
  w('fehler', '22', 'begriff', 'Arten von Messfehlern', 'Ablesefehler: falsche Skala, schräger Blick (Parallaxe). Anzeigefehler: Reibung, Herstellung. Einflussfehler: Temperatur, Feuchtigkeit, Fremdfelder. Systemfehler: Eigenverbrauch, Übergangswiderstand.', { bild: 'mi-parallaxe' }),
  w('trms', '13, 16, 25', 'merksatz', 'True RMS', 'Einfache Geräte zeigen den Effektivwert nur bei Sinus richtig. Bei Rechteck, Sägezahn oder PWM braucht es «True RMS» (TRMS). RMS = quadratischer Mittelwert.', { bild: 'mi-formen' }),
];

const bandBild = () => B.baender([{ n: 'Bereich 150 V', m: 14, g: 0.75, farbe: 'F' }, { n: 'Bereich 15 V', m: 14, g: 0.075, farbe: 'M' }], { von: 12.5, bis: 15.5, schritt: 0.5, einheit: 'V', grenzen: 3 });
const zange1 = () => B.zange([{ n: 'Leiter L', rein: true }], { anzeige: '4,2 A' });
export const BILDER: Record<string, () => SVGSVGElement> = {
  'mi-umweg': () => B.umweg({ gedrueckt: true, weg: 'umweg' }),
  'mi-spannung': () => B.spannungspruefer(230),
  'mi-symbole': () => B.symbolgeraet({ werk: 'gleichrichter', stern: 'stern2' }, { namen: ['Messwerk', 'DC und AC', 'waagrecht', '2000 V'] }),
  'mi-plaetze': () => B.plaetze({ teil: 1, unten: false, antwort: true }),
  'mi-zange': zange1,
  'mi-wandler': () => B.wandler({ k: '100 A / 5 A', I1: '60 A', I2: '3 A' }),
  'mi-wattmeter': () => B.wattmeter({ U: '24 V' }),
  'mi-genau': bandBild,
  'mi-parallaxe': () => B.parallaxe({ seite: 'links', s: 's', spiegel: true }),
  'mi-formen': () => B.formen(['sinus', 'rechteck', 'saege']),
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Kreis mit V: Spannungsmesser. Kreis mit A: Strommesser. Kreis mit W: Leistungsmesser.', 'Orange Linie: Weg des Prüfstroms.', 'Grün: Strom. Blau: Spannung. Magenta: Fehler oder falsche Stelle.'],
  alltag: 'Eine Küchenwaage, die auf 1 kg genau ist, taugt für Kartoffeln, aber nicht für Hefe. So ist es auch mit dem Messbereich: Er muss zur Grösse passen.',
  falle: 'Nur auf die Anzeige schauen. Zuerst fragen: Richtig angeschlossen? Richtiger Bereich? Gibt es einen Umweg?',
  test: 'V parallel, A in Reihe. Zeigergerät: Prozent vom Endwert. Digitalgerät: Prozent vom Messwert plus Digit.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Wie heisst das Gerät mit Batterie und Summer, das nur zeigt, ob eine Verbindung leitet?', 'Durchgangsprüfer', 'Er piept, wenn der Prüfstrom fliessen kann. Nur an spannungsfreien Schaltungen brauchen.', { falle: 'Er piept auch über Umwege, zum Beispiel über Leuchte und Spule.', bild: () => B.pruefer({ zu: true, weg: true }) }),
  q('Wie heisst der Vorgang, der nur «gut» oder «schlecht» ergibt?', 'Prüfen', 'Es gibt nur zwei Resultate. Beim Messen bekommst du eine Zahl mit Einheit.', { bsp: 'Spannungsprüfer: Spannung da oder nicht.' }),
  q('Wie heisst die kleinste Stufe einer Ziffernanzeige?', 'Digit', 'Ein Schritt der letzten Ziffer. Zeigt das Gerät 12,50 V, ist 1 Digit 0,01 V.', { merk: 'Genauigkeit digital: ±(% vom Messwert + n Digit).', bild: () => B.anzeige({ t: '12,50', einheit: 'V', genau: '±(0,5 % v. M. + 5 Digit)', hervor: true }) }),
  q('Worauf bezieht sich die Prozentangabe beim Zeigermessgerät?', 'Endwert des Messbereichs', 'Der mögliche Fehler ist auf der ganzen Skala gleich gross.', { merk: 'Kleinster Bereich, der noch reicht. Zeiger im letzten Drittel.', bild: bandBild }),
  q('Wie heisst der Ablesefehler, der durch einen schrägen Blick entsteht?', 'Parallaxe-Fehler', 'Der Zeiger schwebt über der Skala. Schräg geschaut triffst du eine falsche Stelle.', { merk: 'Zeiger und Spiegelbild müssen sich decken.', bild: () => B.parallaxe({ seite: 'links', s: 's' }) }),
  q('Welches Gerät misst Strom, ohne dass man die Leitung auftrennt?', 'Stromzange (Zangenamperemeter)', 'Sie umfasst einen Leiter und misst sein Magnetfeld.', { falle: 'Das ganze Kabel umfasst: Hin- und Rückstrom heben sich auf, Anzeige 0.', bild: zange1 }),
  q('Welche Aufschrift hat ein Gerät, das auch Rechteck und PWM richtig misst?', 'True RMS (TRMS)', 'Es misst den echten Effektivwert bei jeder Kurvenform.', { falle: 'Einfache Geräte sind nur für Sinus richtig.' }),
  q('Welches Gerät hat einen Strompfad und einen Spannungspfad?', 'Leistungsmesser (Wattmeter)', 'Er multipliziert Spannung und Strom und zeigt die Wirkleistung in W.', { bild: () => B.wattmeter({ U: '24 V' }) }),
  q('Welches Messwerk hat eine drehbare Spule im Feld eines Dauermagneten?', 'Drehspulmesswerk', 'Der Zeiger schlägt je nach Stromrichtung links oder rechts aus. Darum nur für Gleichstrom, ausser mit Gleichrichter.'),
  q('Welcher Messfehler entsteht durch den Eigenverbrauch der Messgeräte?', 'Systemfehler', 'Die Messschaltung selbst verfälscht den Wert. Beispiel: Der Strommesser misst den Strom durch den Spannungsmesser mit.'),
  q('Wie heisst die Spannung vom tiefsten bis zum höchsten Punkt einer Sinuskurve?', 'Spitze-Spitze-Wert', 'Er ist doppelt so gross wie der Scheitelwert Û.', { bild: () => B.cursor({ dU: '68 V', dt: '10 ms', zeige: ['U'], werte: { U: 'Û = 34 V' } }) }),
  q('Welches Bauteil macht aus einem grossen Leitungsstrom einen kleinen Messstrom?', 'Stromwandler', 'Ein Transformator mit der Leitung als Eingangsseite.', { falle: 'Nie offen betreiben: lebensgefährliche Spannung.', bild: () => B.wandler({ k: '100 A / 5 A' }) }),
];
