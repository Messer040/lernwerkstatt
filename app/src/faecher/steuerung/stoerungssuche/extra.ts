// Formeln, «Nachschlagen», Standardtexte und Karteikarten zum Kapitel «Störungssuche in Schaltungen». Eigene Worte.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  sb6: ['I_K = U_0 : (R_i + R_L + R_F)'],
  sb7: ['R_i = U : I_K', 'R_L = ρ · 2 · l : A', 'I_K = U : (R_i + R_L)'],
  sb8: ['R = U : I', 'P = U · I'],
  sb9: ['R_ges = R_h + R_k · R_F : (R_k + R_F)', 'I = U : R_ges', 'P_F = U_F² : R_F'],
  sb10: ['U_K = I · R_K', 'P_K = I² · R_K'],
  sb15: ['U_Sp = U − U_K', 'I = U_Sp : R_Sp', 'R_K = U_K : I'],
  sb18: ['R = R_1 · R_2 : (R_1 + R_2)'],
  sb19: ['I = P : U', 'R = U : I'],
  sb23: ['n = N · λ · t'],
};

const w = (id: string, s: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `sb-${id}`, thema: 'Störungssuche in Schaltungen', art, titel, text, kapitel: 'stoerungssuche', quelle: `Automatiker-Lehrgang S. ${s}, 23.12.2026`, datum: '2026-12-23', ...o,
});
export const WISSEN: Wissen[] = [
  w('arten', '115–119', 'merksatz', 'Fehlerarten auf einen Blick', 'Kurzschluss: kein Verbraucher im Weg, Sicherung löst aus. Leiterschluss: zwei Leitungen verbunden, Verbraucher noch im Weg, falsches Schalten, Sicherung hält. Erdschluss: Leiter an Erde, im geerdeten Netz grosser Strom, im nicht geerdeten beim ersten Fehler nicht. Leiterunterbruch: Weg offen, kein Strom. Wackelkontakt: Unterbruch, der kommt und geht. Schlechter Kontakt: Übergangswiderstand, Wärme und Spannungsverlust. Körperschluss: siehe Elektro › Sicherheit.', { bild: 'sb-kurz' }),
  w('ik', '115', 'formel', 'Kurzschlussstrom', 'Nur der Innenwiderstand der Quelle, die Leitung und die Fehlerstelle begrenzen den Strom. Grössenordnung: Steckdose einige 100 A, Bleiakku mehrere 100 A, kleiner Steuertransformator nur wenige Ampere. Lange, dünne Kabel machen den Kurzschlussstrom klein. Dann löst der Automat erst verzögert aus.', { formel: 'I_K = U_0 : (R_i + R_L + R_F)' }),
  w('windung', '116–117', 'begriff', 'Windungsschluss und Wicklungsschluss', 'Windungsschluss: Windungen der gleichen Wicklung sind verbunden. Der Widerstand sinkt, Strom und Wärme steigen, die Sicherung merkt oft nichts. Wicklungsschluss: Zwei verschiedene Wicklungen sind verbunden, z. B. primär und sekundär beim Transformator. Dann ist die galvanische Trennung verloren. Warnung: Netzspannung kann auf die Kleinspannungsseite gelangen.', { bild: 'sb-windung' }),
  w('spannung', '122', 'merksatz', 'Spannungsverfolgung', 'Unterbruch suchen mit dem Voltmeter unter Spannung: Schwarze Spitze fest an 0 V, alle Kontakte im Pfad geschlossen halten, mit der roten von +24 V Punkt für Punkt zum Verbraucher. Der Unterbruch liegt zwischen dem letzten Punkt mit Spannung und dem ersten ohne. Über einem Kontakt: 0 V gut, volle Spannung offen, dazwischen schlecht. Nur bei Kleinspannung selbst machen.', { bild: 'sb-pfad' }),
  w('ohm', '122–124', 'merksatz', 'Suchen mit dem Ohmmeter', 'Kurzschluss suchen geht nur spannungsfrei, weil die Sicherung sonst auslöst. Den Pfad auftrennen (Öffner betätigen, Ader abklemmen) und jedes Stück gegen 0 V messen. 0 Ω zeigt das Stück mit dem Kurzschluss, ∞ heisst keine Verbindung. Parallele Verbraucher täuschen Durchgang vor: eine Ader abklemmen.', { bild: 'sb-ohm' }),
  w('bauteil', '125', 'merksatz', 'Bauteil prüfen', 'Reihenfolge: 1. Speisung direkt am Bauteil messen. 2. Eingangssignal messen. 3. Reaktion beobachten (Klick, LED). 4. Ausgang messen. Stimmt Speisung und Eingang, aber der Ausgang nicht, ist das Bauteil defekt. Steckbare Teile zur Probe tauschen.', { bild: 'sb-sensor' }),
  w('ablauf', '121', 'bild', 'Ablauf der Störungsbehebung', '1 Informieren, 2 mögliche Fehler überlegen, 3 Sichtprüfung, 4 Funktionsprüfung, 5 Diagnose (Vermutung), 6 Messen bis zum Befund, 7 Beheben und nochmals prüfen. Dazu das Reparaturprotokoll: Gerät, Meldung, Befund, ersetzte Teile, Schlussprüfung, Zeit, Name, Datum.', { bild: 'sb-ablauf' }),
  w('badewanne', '119', 'bild', 'Ausfallrate über dem Alter', 'Drei Bereiche: Frühausfälle (Fertigungsmängel, Rate sinkt), Zufallsausfälle (Rate klein und gleich), Verschleissausfälle (Rate steigt). Wegen der Form auch «Badewannenkurve».', { formel: 'n = N · λ · t', bild: 'sb-badewanne' }),
];
export const BILDER: Record<string, () => SVGSVGElement> = {
  'sb-kurz': () => B.fehlerSchema('kurz'), 'sb-windung': () => B.wicklung({ teil: 2, unten: 'überbrückt', oben: 'heil' }), 'sb-pfad': () => B.pfad({ b: 2, loesung: true, meter: B.VOLT(1, '24 V') }),
  'sb-ohm': () => B.kurzSuche({ offen: true, ort: 1, meterAn: 1, wert: '0 Ω' }), 'sb-sensor': () => B.sensorBild(), 'sb-ablauf': () => B.ablauf(), 'sb-badewanne': () => B.badewanne({ namen: true }),
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Rot = Fehlerstelle: Blitz = falsche Verbindung, Kreuz = Unterbruch.', 'Blaue Buchstaben = Messpunkte. Rote Messleitung = Buchse V/Ω, dunkle = COM.', '<span class="cV">Orange</span> = an 24 V.', 'Im Lehrgang heissen die Teile –S1, –K1, –P1, –F1, hier –SF1, –KF1, –PF1, –FC1.'],
  alltag: 'Ein Gartenschlauch: Verstopft kommt nichts mehr (Unterbruch), geplatzt läuft alles sofort ab (Kurzschluss).',
  falle: 'Ein Teil tauschen, bevor gemessen ist. Zuerst denken, dann messen, dann ersetzen.',
  test: 'Unterbruch: Voltmeter, unter Spannung. Kurzschluss: Ohmmeter, spannungsfrei.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Zwei Leitungen berühren sich, auf dem Stromweg liegt aber noch ein Verbraucher. Wie heisst der Fehler?', 'Leiterschluss', 'Es schaltet etwas, das nicht schalten sollte. Die Sicherung hält.', { bild: () => B.fehlerSchema('leiter'), falle: 'Nicht mit dem Kurzschluss verwechseln: Dort fehlt der Verbraucher.' }),
  q('Die Pole einer Quelle sind ohne Verbraucher verbunden und der Übergang hat fast 0 Ω. Wie heisst das?', 'satter Kurzschluss', 'Der Strom ist sehr gross. Die Sicherung löst sofort aus.', { bild: () => B.fehlerSchema('kurz') }),
  q('In einer Spule berühren sich Drähte der gleichen Wicklung. Wie heisst der Fehler?', 'Windungsschluss', 'Der Widerstand sinkt, die Spule wird zu heiss. Meist löst keine Sicherung aus.', { bild: () => B.wicklung({ teil: 2 }) }),
  q('Beim Transformator sind Primär- und Sekundärseite leitend verbunden. Wie heisst der Fehler?', 'Wicklungsschluss', 'Zwei verschiedene Wicklungen haben Kontakt. Die galvanische Trennung ist verloren.', { bild: () => B.trafoMessen({ fall: 'wicklung', loesung: true }) }),
  q('Eine Ader ist gerissen, der Stromkreis bleibt dauernd offen. Wie heisst der Fehler?', 'Leiterunterbruch', 'Es fliesst kein Strom. Du findest ihn mit dem Voltmeter unter Spannung.', { bild: () => B.fehlerSchema('bruch') }),
  q('Wie heisst ein Unterbruch, der kommt und geht, z. B. beim Bewegen des Kabels?', 'Wackelkontakt', 'Schwer zu messen, weil der Fehler oft gerade weg ist.', { bsp: 'Kopfhörerkabel, das nur in einer Lage geht.' }),
  q('Wie heisst der unerwünschte Widerstand an einer losen Klemme oder einem abgebrannten Kontakt?', 'Übergangswiderstand', 'Auch Kontaktwiderstand. Er erzeugt Wärme: P = I² · R.', { bild: () => B.klemme({ heiss: true }), falle: 'Die Sicherung schützt nicht davor, der Strom ist normal.' }),
  q('Wie heisst das Messen mit dem Voltmeter von Punkt zu Punkt, eine Spitze fest an 0 V?', 'Spannungsverfolgung', 'Der Unterbruch liegt zwischen dem letzten Punkt mit Spannung und dem ersten ohne.', { bild: () => B.pfad({ b: 2, loesung: true, meter: B.VOLT(1, '24 V') }) }),
  q('Wie heisst die Vermutung über die Störungsursache, bevor du gemessen hast?', 'Diagnose', 'Durch systematisches Messen wird daraus ein sicherer Befund.', { merk: 'Diagnose = vermutet. Befund = gemessen.' }),
  q('Wie heissen die Ausfälle neuer Bauteile wegen Fertigungsmängeln?', 'Frühausfälle', 'Linker Bereich der Kurve. Man lässt neue Geräte darum zuerst einige Zeit laufen.', { bild: () => B.badewanne({ phase: 0 }) }),
];
