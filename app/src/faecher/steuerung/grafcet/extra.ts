// Einträge für «Nachschlagen» zum Kapitel «Grafcet und Ablaufsteuerung» (Paket P53, 12.12.2026). Eigene Worte, keine Buchtexte.
import type { Wissen } from '../../../core/types';
import { E, NICHT, UND } from '../logik/logik';
import * as B from './bilder';
import { PAR, S, T, bx, grafcetAus, k, setze, type Ablauf } from './grafcet';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `gr-${id}`, thema, art, titel, text, kapitel: 'grafcet', quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', ...o,
});
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const T1 = 'Grafcet: Aufbau', T2 = 'Grafcet: Aktionen und Verzweigungen', T3 = 'Grafcet: Entwurf';
const AB: Ablauf = [['1+'], ['2+'], ['2-'], ['1-']];

export const WISSEN: Wissen[] = [
  w('grafcet', T1, 'begriff', 'GRAFCET', 'Grafische Entwurfssprache für Ablaufsteuerungen nach DIN EN 60848 (GRAphe Fonctionnel de Commande Etape Transition). Beschreibt den Ablauf geräteneutral mit Schritten und Übergangsbedingungen, nicht die Geräte und Leitungen. Ersetzt Funktionsplan und Weg-Schritt-Diagramm. Verknüpfungssteuerungen entwirft man dagegen mit Funktionstabelle, Gleichung und Logikplan.', `${TB('440')}, ${FK('570–571')}`, { bild: 'gr-teile' }),
  w('aufbau', T1, 'merksatz', 'Strukturteil und Wirkungsteil', 'Strukturteil: Schritte (Quadrat mit Nummer), Anfangsschritt (doppelter Rahmen), Transitionen (Querstrich, links Name in Klammern, rechts Bedingung) und Wirkverbindungen. Wirkungsteil: Aktionen in Rechtecken rechts vom Schritt. Kommentare in Anführungszeichen. Technologieschema und Schaltplan gehören nicht dazu. Makroschritt: ganze Schrittkette in einem Kasten.', `${TB('440–441')}, ${FK('571')}`, { bild: 'gr-linear' }),
  w('regeln', T1, 'merksatz', 'Regeln der Schrittentwicklung', 'Beim Start ist der Anfangsschritt aktiv. Eine Transition ist freigegeben, wenn alle Schritte direkt davor aktiv sind. Sie schaltet, wenn sie freigegeben ist und ihre Bedingung erfüllt ist: Die Schritte davor werden inaktiv, die danach aktiv. Schritte und Transitionen wechseln sich immer ab. Bei linearen Abläufen ist genau ein Schritt aktiv. Schrittvariable Xn = 1, wenn Schritt n aktiv ist.', `${TB('440–441')}, ${FK('571')}`),
  w('bedingung', T1, 'formel', 'Übergangsbedingungen schreiben', 'Tabellenbuch (DIN EN 60848): * = UND, + = ODER, Überstrich = NICHT, z. B. –SJ1*–BG1. Fachkunde: Malpunkt, –SJ2 · –SJ1 · –BG1. Boole: ∧ und ∨. Zeit: 4s/X8 (4 s nach Aktivierung von Schritt 8), 2s/–BG4 (2 s nachdem –BG4 meldet). «1» (unterstrichen) = immer erfüllt, der Schritt davor wird nur durchlaufen.', TB('441'), { formel: '–SJ1*–BG1' }),
  w('aktionen', T2, 'merksatz', 'Aktionen', 'Kontinuierlich: Variable = 1, solange der Schritt aktiv ist (Befehlsform «–MM1 Zyl. ausf.», Antrieb –MM2, Ventilanschluss –QM2-14, Magnetspule –MB2). Mit Zuweisungsbedingung (Strich mit –BG5), mit Verzögerung (4s/X9), mit Zeitbegrenzung (4s/X11 mit Überstrich), Ein-/Ausschaltverzögerung (2s/–BG7/5s). Gespeichert: «:=1» bzw. «:=0», bei Aktivierung (Pfeil nach oben), Deaktivierung (Pfeil nach unten, nur SPS), Ereignis (Fähnchen) oder mit Zeitverzögerung. Der Wert bleibt, bis er überschrieben wird.', `${TB('442–443')}, ${FK('572')}`, { bild: 'gr-aktion' }),
  w('ventile', T2, 'merksatz', 'Zylinder mit 5/2-Ventilen ansteuern', 'Monostabiles 5/2-Ventil: kontinuierliche Aktion → der Zylinder fährt mit dem Schritt zurück; gespeichert –QM1-14:=1 → bleibt, bis gelöscht. Bistabiles Impulsventil: auch mit kontinuierlicher Aktion bleibt die Stellung (mechanische Signalspeicherung). Bei gespeicherten Aktionen beide Spulen setzen (–MB5:=1 und –MB6:=0), sonst Signalüberschneidung.', TB('443')),
  w('verzweigung', T2, 'merksatz', 'Alternative und parallele Verzweigung', 'Alternativ (Ablaufverzweigung): einfache waagrechte Linie, jeder Zweig beginnt mit eigener Transition, die Bedingungen dürfen nie gleichzeitig erfüllt sein, nur ein Zweig läuft. Parallel (Ablaufspaltung): Doppellinie nach einer gemeinsamen Transition, alle Zweige werden gleichzeitig aktiv und laufen unabhängig. Die Zusammenführung schaltet erst, wenn die letzten Schritte aller Zweige aktiv sind (Synchronisation).', TB('444–445'), { bild: 'gr-parallel' }),
  w('weg', T3, 'merksatz', 'Kurzschreibweise und Weg-Schritt-Diagramm', 'Kurzschreibweise: –MM1+ –MM2+ –MM2– –MM1– (+ aus, – ein). Weg-Schritt-Diagramm (TB: Funktionsdiagramm, nicht mehr genormt): je Zylinder eine Zeile mit 1 = ausgefahren und 0 = eingefahren, senkrechte Linien 1 … n+1 = 1. Die Bewegung zwischen Linie k und k+1 läuft im Grafcet-Schritt k+1 (Schritt 1 = Grundstellung). Signal-Schritt-Diagramm: Signale über den Schritten.', `${TB('435, 444–445')}, ${FK('573')}`, { bild: 'gr-weg' }),
  w('entwurf', T3, 'merksatz', 'Systematischer Entwurf', '1. Aufgabe beschreiben, Technologieschema. 2. Bewegungsablauf in Kurzschreibweise. 3. GRAFCET: Anfangsschritt mit Startbedingung (Starttaster UND alle Zylinder eingefahren), je Bewegung ein Schritt mit Ventil-Aktion, darunter die Endlage als Bedingung, Rückführung. 4. Schaltplan (Funktionsebenen von unten nach oben). 5. Aufbauen und testen.', `${FK('570–575')}, ${TB('435, 440')}`),
  w('ueberschneidung', T3, 'begriff', 'Signalüberschneidung', 'An einem Impulsventil stehen die Signale 14 und 12 gleichzeitig an: Es kann nicht umschalten. Abhilfe: Kaskadensteuerung mit Umschaltventil, Zeitglied zum Abschalten des Signals, Rollenhebel mit Leerrücklauf; mit SPS getrennte gespeicherte Aktionen.', FK('576')),
  w('verweis', T3, 'merksatz', 'Mehr zu Logik und Pneumatik', 'UND, ODER, NICHT, Funktionstabelle, Selbsthaltung: Steuerungstechnik › Steuern, Regeln, Logik. Zylinder, Wegeventile, Impulsventil, Schaltplan, Kennzeichnung –MM, –QM, –BG: Steuerungstechnik › Pneumatik.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'gr-teile': () => B.teileBild(),
  'gr-linear': () => B.grafcetBild(grafcetAus(AB).bloecke),
  'gr-aktion': () => B.aktionBild('2', setze('–MB1', 1)),
  'gr-parallel': () => B.grafcetBild([
    S(1, [], true), T(bx(E('–SF1'))), S(2, [setze('–QM1', 1)]), T(bx(E('–BG1'))),
    PAR([S('3A', [setze('–MA1', 1)])], [S('3B', [setze('–QM1', 0), setze('–QM2', 1)])]),
    T(bx(UND(E('–BG2'), NICHT(E('–SF2'))))), S(4, [k('–MB1')]), T(bx(E('–BG3'))),
  ]),
  'gr-weg': () => B.wegSchritt(AB),
};

/** Formel ohne Zahlen (faecher/formeln.ts). Leer = Aufgabe ohne passende Formel (Ablesen, Verfolgen, Zählen). */
export const FORMELN: Record<string, string[]> = {
  gr7: [], gr9: [], gr23: [], gr10: [], gr13: [], gr18: [], gr20: ['C = C_0 + n'], gr24: [], gr26: [], gr28: [], gr30: [], gr31: [], gr32: [], gr33: ['Schritte = Gruppen + 1'],
  gr11: ['t = t_1 + t_2 + t_3'], gr16: [], gr17: [], gr34: [], gr41: [], gr42: [], gr43: [], gr45: [],
};
