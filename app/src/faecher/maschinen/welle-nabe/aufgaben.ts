// Kapitel «Welle-Nabe-Verbindungen und Stifte» (11.12.2026, Buchpaket P36).
// Quellen: Fachkunde Metall S. 438–439 (Stifte), S. 442–445 (Welle-Nabe-Verbindungen);
// Rechenbuch Metall S. 181–182 (Passfederverbindung), S. 289 Nr. 2 und 3 (Vertiefung);
// Tabellenbuch S. 233 (Flächenpressung Passfeder), S. 248–253 (Stifte, Übersicht, Keile, Passfedern, Scheibenfedern);
// Normen-Auszug S. 272–278 (Stifte, Passfedern, Keile).
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { exaktNum } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { bolzen as scherBild, lasche } from '../../werkstoff/festigkeit/bilder';
import * as B from './bilder';
import {
  BOLZEN, FALL_TEXT, NENNLAENGEN, P_ZUL_BOHRUNG, RE, SPANN_S, TAU_ZUL, bolzen, dErf, scherflaeche, feder, federB, fu, htrNabe, kegelstiftGross, keilAnzug, kreis,
  ltr, nennlaenge, pvorh, pzul, stiftKraft, stiftPassung, stiftWahl, type Fall, type Feder, type Form,
} from './rechnen';

const FK438 = 'Fachkunde Metall S. 438';
const FK439 = 'Fachkunde Metall S. 439';
const FK442 = 'Fachkunde Metall S. 442–444';
const FK445 = 'Fachkunde Metall S. 445, Wiederholung';
const RB181 = 'Rechenbuch Metall S. 181';
const RB182 = 'Rechenbuch Metall S. 182';
const RB289 = 'Rechenbuch Metall S. 289';
const TB233 = 'Tabellenbuch S. 233';
const TB249 = 'Tabellenbuch S. 248–249';
const TB251 = 'Tabellenbuch S. 251';
const TB252 = 'Tabellenbuch S. 252';
const TB253 = 'Tabellenbuch S. 253';
const NA277 = 'Normen-Auszug S. 277';
const KREATIV = 'eigene Aufgabe';
// Machine World (Swissmem 2014), Schulbuch Maschinentechnik: Kap. 2.3 Stifte und Bolzen S. 33–42, Kap. 2.4 Welle-Nabe S. 43–52.
const MW = (s: string) => `Machine World S. ${s}`;
const TB250 = 'Tabellenbuch S. 250';

// ---------- Formatieren und Antworten ----------
const N = (v: number) => `${fmt(v, 0)} N`;
const Pt = (v: number) => `${fmt(v, 1)} N/mm²`;
const mmT = (v: number) => `${fmt(v, 2)} mm`;
const pAsk = (k: string, v: number): NumAsk => ({ k, unit: 'N/mm²', v, d: 1 });
const nAsk = (k: string, v: number): NumAsk => ({ k, unit: 'N', v, d: 0 });
const mmAsk = (k: string, v: number, d = 1): NumAsk => ({ k, unit: 'mm', v, d });
const ex = (k: string, unit: string, v: number): NumAsk => exaktNum({ k, unit, v, d: Number.isInteger(v) ? 0 : 1 });
const ja = (k: string, o: number[], gut: boolean, warum: string): ChoiceAsk =>
  wahl(k, o, gut ? 'Ja, die Verbindung hält.' : 'Nein, sie hält nicht.', [[gut ? 'Nein, sie hält nicht.' : 'Ja, die Verbindung hält.', warum]]);

/** Feder als Text «12 × 8 × 30». */
const federText = (fe: Feder, lv: number) => `${fe.b} × ${fe.h} × ${lv}`;

/** Abmasse als Text, z. B. «H7 0/+0,012 mm, m6 +0,004/+0,012 mm». */
function abm(d: number, w: 'm6' | 'h8') {
  const r = stiftPassung(d, w);
  const z = (x: number) => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${fmt(Math.abs(x), 3)}`);
  return `H7 ${z(r.GuB - d)}/${z(r.GoB - d)} mm, ${w} ${z(r.GuW - d)}/${z(r.GoW - d)} mm`;
}

// ---------- Zufallswerte ----------
const D1 = [20, 25, 28, 32, 35, 40, 45, 48, 50, 55, 60, 65, 70, 80, 90];
/** Zufällige Passfederverbindung mit einer Flächenpressung von etwa 40 bis 140 N/mm². */
function zufallVerbindung(formen: Form[] = ['A', 'B']) {
  const d1 = pick(D1), fe = feder(d1), form = pick(formen);
  const ls = NENNLAENGEN.filter((x) => x >= Math.max(fe.lMin, 2 * fe.b) && x <= Math.min(fe.lMax, 2 * d1));
  const lv = pick(ls);
  const lt = ltr(form, lv, fe.b), ht = htrNabe(fe.h, fe.t1);
  const roh = (rng(40, 140, 1) * ht * lt * d1) / 2000;
  const Mt = roh < 20 ? Math.max(2, Math.round(roh)) : Math.round(roh / 5) * 5;
  return { d1, form, l: lv, Mt };
}
const NABE = ['S235JR', 'E295', 'E335', 'C45E (vergütet)', 'C55E (vergütet)', '28Mn6 (vergütet)'];
const FEDER_W = ['E295', 'C45E (vergütet)'];

// ======================================================================
// Karte arten: Welle-Nabe-Verbindungen einteilen
// ======================================================================
type Art = 'form' | 'vor' | 'kraft' | 'stoff';
const ART_TEXT: Record<Art, string> = { form: 'Formschluss ohne Vorspannung', vor: 'Formschluss mit Vorspannung', kraft: 'Kraftschluss über Reibung', stoff: 'Stoffschluss über Fügestoff' };
const FUEGE: [string, Art, string][] = [
  ['Passfeder', 'form', 'Die Seitenflächen der Passfeder liegen in den Nuten an. Die Form nimmt die Nabe mit.'],
  ['Keilwelle', 'form', 'Mehrere Mitnehmer am Umfang greifen in die Nabe. Die Form überträgt das Moment.'],
  ['Polygonwelle', 'form', 'Das unrunde Profil nimmt die Nabe durch seine Form mit.'],
  ['Zahnwelle', 'form', 'Viele kleine Zähne greifen ineinander: Formschluss.'],
  ['Keil', 'vor', 'Der Keil wird eingetrieben und verspannt Welle und Nabe: Formschluss mit Vorspannung.'],
  ['Kreiskeil-Verbindung', 'vor', 'Die Nabe wird auf den Kreiskeilen verdreht und so verspannt.'],
  ['Ringfeder-Spannverbindung', 'kraft', 'Kegelige Ringe pressen Welle und Nabe zusammen. Reibung überträgt das Moment.'],
  ['Druckhülse', 'kraft', 'Die Hülse presst sich an Welle und Nabe. Das Moment geht über Reibung.'],
  ['Querpressverband', 'kraft', 'Das Übermass erzeugt Druck in der Fuge. Reibung überträgt das Moment.'],
  ['Kegelpressverband', 'kraft', 'Der Kegel wird axial aufgepresst. Reibung in der Kegelfläche überträgt das Moment.'],
  ['Klemmnabe mit Schraube', 'kraft', 'Die Schraube klemmt die geschlitzte Nabe auf die Welle. Reibung überträgt das Moment.'],
  ['Klebverbindung', 'stoff', 'Der Klebstoff verbindet die Teile stofflich.'],
  // Machine World S. 44, Aufgabe 2.4.9
  ['Scheibenfeder', 'form', 'Die halbrunde Scheibe greift in Welle und Nabe: Formschluss.'],
  ['Kerbzahnprofil', 'form', 'Viele feine Kerbzähne greifen ineinander: Formschluss.'],
  ['Nasenkeil', 'vor', 'Der Nasenkeil wird eingetrieben und verspannt Welle und Nabe: Formschluss mit Vorspannung.'],
  ['Sternscheibe', 'kraft', 'Die flachkegeligen Scheiben verspannen sich zwischen Welle und Nabe. Reibung überträgt das Moment.'],
  ['Spannbuchse', 'kraft', 'Die Buchse wird gespannt und presst sich an Welle und Nabe. Reibung überträgt das Moment.'],
  ['Schweissnaht zwischen Welle und Nabe', 'stoff', 'Das Schweissgut verbindet Welle und Nabe stofflich (nicht lösbar).'],
];
const ART_WHY: Record<Art, string> = {
  form: 'Formschluss heisst: Ein Teil greift in das andere. Hier fehlt das, oder es kommt Vorspannung dazu.',
  vor: 'Vorgespannter Formschluss gibt es nur bei Keilen und Kreiskeilen: eintreiben oder verdrehen, dann verspannt.',
  kraft: 'Kraftschluss heisst: Druck in der Fuge und Reibung übertragen das Moment.',
  stoff: 'Stoffschluss heisst: Die Teile sind über einen Stoff verbunden (Kleben, Löten, Schweissen).',
};
const artFrage = (k: string, o: number[], i: number): ChoiceAsk => {
  const [, a, warum] = FUEGE[i];
  const andere = (Object.keys(ART_TEXT) as Art[]).filter((x) => x !== a);
  return wahl(k, o, ART_TEXT[a], andere.map((x) => [ART_TEXT[x], `${ART_WHY[x]} Richtig: ${warum}`] as [string, string]));
};

// Profile im Bild
const PROFILE: B.Profil[] = ['passfeder', 'keil', 'scheibenfeder', 'keilwelle', 'zahnwelle', 'polygon', 'klemm'];
const PROFIL_KURZ: Record<B.Profil, string> = {
  passfeder: 'Passfeder', keil: 'Nasenkeil', scheibenfeder: 'Scheibenfeder', keilwelle: 'Keilwelle', zahnwelle: 'Zahnwelle', polygon: 'Polygonwelle', klemm: 'Klemmnabe',
};
const PROFIL_WHY: Record<B.Profil, string> = {
  passfeder: 'Passfeder: ein rechteckiger Mitnehmer, oben Spiel zum Nutgrund der Nabe.',
  keil: 'Nasenkeil: geneigter Rücken (1 : 100) und eine Nase zum Austreiben.',
  scheibenfeder: 'Scheibenfeder: halbrunde Scheibe, sitzt tief in der Welle.',
  keilwelle: 'Keilwelle: wenige breite Keile mit geraden, parallelen Flanken.',
  zahnwelle: 'Zahnwelle: viele kleine, spitze Zähne am Umfang.',
  polygon: 'Polygonwelle: gerundetes Dreieck oder Viereck, ohne Nut und ohne scharfe Kanten.',
  klemm: 'Klemmnabe: Nabe geschlitzt, eine Schraube zieht sie zusammen.',
};
/** Ähnliche Profile als falsche Antworten. */
const PROFIL_NAH: Record<B.Profil, B.Profil[]> = {
  passfeder: ['keil', 'scheibenfeder', 'keilwelle'],
  keil: ['passfeder', 'scheibenfeder', 'klemm'],
  scheibenfeder: ['passfeder', 'keil', 'polygon'],
  keilwelle: ['zahnwelle', 'polygon', 'passfeder'],
  zahnwelle: ['keilwelle', 'polygon', 'passfeder'],
  polygon: ['keilwelle', 'zahnwelle', 'klemm'],
  klemm: ['polygon', 'passfeder', 'keil'],
};

const ANFORDERUNG: { t: string; r: string; falsch: [string, string][] }[] = [
  {
    t: 'Ein Schieberad soll auf der Welle axial verschiebbar sein und ein grosses, wechselndes Drehmoment übertragen.', r: 'Keilwelle',
    falsch: [['Nasenkeil', 'Ein Keil verspannt Welle und Nabe fest. Verschieben geht nicht.'], ['Scheibenfeder', 'Die Scheibenfeder ist für kleine Momente. Die Nabe sitzt fest.'], ['Querpressverband', 'Ein Pressverband ist fest und kaum lösbar.']],
  },
  {
    t: 'Eine Antriebswelle soll selbstzentrierend, mit geringer Unwucht und ohne Kerbwirkung ein Moment übertragen.', r: 'Polygonwelle',
    falsch: [['Passfeder', 'Die Nut der Passfeder gibt hohe Kerbwirkung.'], ['Keilwelle', 'Die Keilwelle hat hohe Kerbwirkung an den Keilen.'], ['Nasenkeil', 'Ein Keil gibt Unwucht und Kerbwirkung.']],
  },
  {
    t: 'Ein Hebel soll sich auf der Welle in kleinen Schritten verdrehen lassen. Die Last kommt stossartig.', r: 'Zahnwelle',
    falsch: [['Passfeder', 'Eine Passfeder erlaubt nur eine Stellung und verträgt keine Stösse.'], ['Scheibenfeder', 'Nur eine Stellung, für kleine Momente.'], ['Nasenkeil', 'Ein Keil hat nur eine Stellung und gibt Unwucht.']],
  },
  {
    t: 'Eine Riemenscheibe soll auf einer glatten Welle in jeder Winkelstellung festgeklemmt und später nachgestellt werden.', r: 'Kegelspannring',
    falsch: [['Passfeder', 'Die Passfeder braucht eine Nut und hat nur eine Stellung.'], ['Keilwelle', 'Die Keilwelle ist nicht glatt und hat feste Stellungen.'], ['Querpressverband', 'Ein Pressverband ist nicht nachstellbar.']],
  },
  {
    t: 'Ein kleines Zahnrad sitzt auf einem kegeligen Wellenende. Die Montage soll einfach sein.', r: 'Scheibenfeder',
    falsch: [['Nasenkeil', 'Ein Keil braucht Platz zum Eintreiben und gibt Unwucht.'], ['Keilwelle', 'Eine Keilwelle auf einem Kegel gibt es nicht.'], ['Polygonwelle', 'Ein Polygonprofil passt nicht auf ein kegeliges Ende.']],
  },
];

type Wer = 'pf' | 'keil' | 'beide';
const WER_TEXT: Record<Wer, string> = { pf: 'nur Passfeder', keil: 'nur Keil', beide: 'beide' };
const PF_KEIL: [string, Wer, string][] = [
  ['Zwischen Rücken und Nutgrund der Nabe ist Spiel.', 'pf', 'Die Passfeder trägt nur an den Seiten. Der Keil liegt oben und unten fest an.'],
  ['Wird eingetrieben und verspannt Welle und Nabe.', 'keil', 'Nur der Keil wird eingetrieben. Die Passfeder wird eingelegt.'],
  ['Der Rücken hat eine Neigung von 1 : 100.', 'keil', 'Die Neigung hat nur der Keil. Die Passfeder ist parallel.'],
  ['Das Moment geht über die Seitenflächen der Nuten.', 'pf', 'Die Passfeder ist ein reiner Mitnehmer über die Seitenflächen. Der Keil hat seitlich Spiel und wirkt über die Verspannung.'],
  ['Die Nabe läuft leicht aussermittig. Es entsteht Unwucht.', 'keil', 'Das Verspannen verschiebt beim Keil die Achsen. Bei der Passfeder nicht.'],
  ['Die Welle braucht eine Nut. Das gibt Kerbwirkung.', 'beide', 'Beide sitzen in einer Wellennut. Jede Nut kerbt.'],
  ['Die Verbindung lässt sich wieder lösen.', 'beide', 'Passfeder und Keil sind lösbare Verbindungen.'],
];
const werFrage = (k: string, o: number[], i: number): ChoiceAsk => {
  const [, w, warum] = PF_KEIL[i];
  const andere = (['pf', 'keil', 'beide'] as Wer[]).filter((x) => x !== w);
  return wahl(k, o, WER_TEXT[w], andere.map((x) => [WER_TEXT[x], warum] as [string, string]));
};

const SPANN: [string, string][] = [
  ['Kegelige Ringe werden mit Schrauben axial gespannt. Sie weiten sich und pressen Welle und Nabe zusammen.', 'Ringfeder-Spannverbindung'],
  ['Eine Hülse aus federhartem Stahl hat Eindrehungen. Schrauben richten ihre schrägen Wände auf.', 'Druckhülse'],
  ['Flachkegelige, radial geschlitzte Scheiben werden axial gespannt und richten sich auf.', 'Sternscheibe'],
  ['In einer doppelwandigen Buchse presst ein Schraubkolben ein Druckmedium. Die Buchse dehnt sich.', 'Hydraulische Spannbuchse'],
];

const WARUM: { k: string; r: string; falsch: [string, string][] }[] = [
  {
    k: 'a) Warum eignet sich eine Passfeder nicht für stossartige Belastung?', r: 'Feder und Nut verformen sich an den Seiten plastisch.',
    falsch: [['Die Feder rutscht bei Stössen axial aus der Nut.', 'Axial sichert man die Nabe zusätzlich. Das Problem sind die Seitenflächen: Sie werden plastisch verformt.'], ['Der Rücken der Feder drückt die Nabe zur Seite.', 'Am Rücken ist Spiel. Er drückt nicht. Die Seitenflächen verformen sich plastisch.'], ['Die Feder dehnt sich und klemmt die Nabe fest.', 'Eine Passfeder klemmt nicht. Die Seitenflächen werden plastisch verformt.']],
  },
  {
    k: 'b) Warum eignet sich ein Keil nicht für hohe Drehzahlen?', r: 'Die Achsen verschieben sich. Die Nabe hat Unwucht.',
    falsch: [['Der Keil wird bei hoher Drehzahl heiss und weich.', 'Erwärmung ist nicht der Grund. Das Verspannen verschiebt die Achsen: Unwucht.'], ['Die Fliehkraft zieht den Keil aus der Nut.', 'Der Keil sitzt verspannt fest. Das Problem ist die Unwucht durch die verschobenen Achsen.'], ['Der Keil schwächt die Welle mehr als eine Feder.', 'Die Nuten sind ähnlich tief. Grund ist die Unwucht durch das Verspannen.']],
  },
  {
    k: 'c) Warum überträgt eine Polygonwelle grössere Momente als eine Passfeder?', r: 'Sie hat praktisch keine Kerbwirkung.',
    falsch: [['Sie ist immer aus härterem Stahl.', 'Der Werkstoff ist nicht vorgegeben. Entscheidend: keine Nut, also kaum Kerbwirkung.'], ['Sie wird zusätzlich aufgeschrumpft.', 'Eine Polygonwelle wird gefügt, nicht geschrumpft. Grund: kaum Kerbwirkung.'], ['Sie hat mehr Mitnehmer am Umfang.', 'Das wäre eine Keilwelle. Das Polygon hat keine Mitnehmer, darum kaum Kerbwirkung.']],
  },
];

// ======================================================================
// Karte stifte
// ======================================================================
const STIFT_MERKMAL: [string, B.Stift][] = [
  ['Verjüngung 1 : 50, wird mit dem Hammer in die geriebene Bohrung getrieben.', 'kegel'],
  ['Drei Längskerben am Umfang. Die Bohrung wird nur gebohrt, nicht gerieben.', 'kerb'],
  ['Meist Passstift zur Lagesicherung. Toleranz m6 oder h8, Bohrung gerieben (H7).', 'zylinder'],
  ['Geschlitzte Hülse. Die Bohrung (H12) ist gleich gross wie der Nenndurchmesser.', 'spann'],
];
const STIFT_WHY: Record<B.Stift, string> = {
  zylinder: 'Zylinderstift: glatt, Toleranz m6 oder h8, meist als Passstift in geriebener Bohrung.',
  kegel: 'Kegelstift: Verjüngung 1 : 50, verspannt sich beim Eintreiben.',
  kerb: 'Kerbstift: drei Längskerben, die sich in der gebohrten Bohrung elastisch verformen.',
  spann: 'Spannstift: geschlitzte Hülse, die federnd in der Bohrung sitzt.',
};
const ZWECK: [string, string, string][] = [
  ['Zwei Teile sollen nach dem Zerlegen wieder genau gleich zusammenpassen.', 'Passstift', 'Passstifte sichern die Lage.'],
  ['Ein Zahnrad soll auf der Welle mitgenommen werden.', 'Befestigungsstift', 'Befestigungsstifte verbinden kraft- oder formschlüssig.'],
  ['Bei Überlast soll der Stift brechen, damit das Getriebe ganz bleibt.', 'Abscherstift', 'Abscherstifte verhindern Schäden an Bauteilen.'],
];

// ---------- Machine World Kap. 2.3 (P58) ----------
const ZYL_BEZ: { norm: string; art: string; tol: 'm6' | 'h8'; tolWarum: string; bez: (l: number) => string }[] = [
  { norm: 'ISO 2338', art: 'ungehärtet', tol: 'h8', tolWarum: 'Bei ISO 2338 steht die Toleranzklasse in der Bezeichnung: hier h8.', bez: (l) => `Zylinderstift ISO 2338-6 h8×${l}-St` },
  { norm: 'ISO 8734', art: 'gehärtet', tol: 'm6', tolWarum: 'Gehärtete Zylinderstifte (ISO 8734) haben m6 (Tabellenbuch S. 249).', bez: (l) => `Zylinderstift ISO 8734-6×${l}-A-St` },
  { norm: 'ISO 8735', art: 'gehärtet, mit Innengewinde', tol: 'm6', tolWarum: 'Gehärtete Zylinderstifte haben m6 (Machine World S. 35).', bez: (l) => `Zylinderstift ISO 8735-6×${l}-A-St` },
];
type StiftK = 'zyl' | 'kgl' | 'kerb' | 'spann' | 'bolzen';
const STIFT_K: Record<StiftK, string> = { zyl: 'Zylinderstift', kgl: 'Kegelstift', kerb: 'Kerbstift', spann: 'Spannstift', bolzen: 'Bolzen' };
const RUETTEL: Record<StiftK, boolean> = { zyl: false, kgl: false, kerb: true, spann: true, bolzen: false };
const BEURTEILEN: [string, StiftK, string][] = [
  ['Aus Federstahl, Bohrung H12, mehrfach verwendbar', 'spann', 'Federstahl, H12 und mehrfach verwendbar: Das ist der Spannstift.'],
  ['Drei Kerbwulstpaare, nur bohren, rüttelfest', 'kerb', 'Kerbwulste, die sich beim Eintreiben verformen: Das ist der Kerbstift.'],
  ['Kegelig ausreiben, leicht lösbar, für oft zu lösende Verbindungen', 'kgl', 'Kegelige Bohrung, leicht lösbar, Lochaufweitung wird ausgeglichen: Das ist der Kegelstift.'],
  ['Meist als Passstift, Bohrung ausgerieben, Toleranz m6 oder h8', 'zyl', 'Passstift in geriebener Bohrung mit m6 oder h8: Das ist der Zylinderstift.'],
  ['Kurze Achse für bewegliche Verbindungen, axial sichern', 'bolzen', 'Kurze Achse, kein Drehmoment, mit Splint gesichert: Das ist der Bolzen.'],
  ['Zentriert besser als ein Zylinderstift', 'kgl', 'Die fertigungsbedingte Zentriergenauigkeit ist beim Kegelstift besser (Machine World S. 37).'],
];
const KATEGORIE = ['Passstift', 'Befestigungsstift', 'Sicherungselement', 'Bauelement'];
const KAT_WHY: Record<string, string> = {
  Passstift: 'Passstift: sichert die genaue Lage zweier Teile.',
  Befestigungsstift: 'Befestigungsstift: verbindet Teile miteinander.',
  Sicherungselement: 'Sicherungselement (Abscherstift): schert bei Überlast ab.',
  Bauelement: 'Bauelement: Der Stift ist selbst ein Bauteil, z. B. ein Federhalter.',
};
/** Situation, Kategorie, Begründung, hervorgehobener Stift im Bild (0–3). */
const VERWENDUNG: [string, string, string, number][] = [
  ['Die zwei Hälften eines Getriebegehäuses sollen nach dem Zerlegen wieder genau gleich zusammenpassen.', 'Passstift', 'Die Stifte sichern die Lage der Gehäusehälften.', 0],
  ['Ein Handhebel wird mit einem Querstift auf seiner Welle festgemacht.', 'Befestigungsstift', 'Der Stift verbindet Hebel und Welle.', 0],
  ['Ein Typenschild wird mit Kerbnägeln an einem Gehäuse befestigt.', 'Befestigungsstift', 'Kerbnägel befestigen wenig beanspruchte Teile.', 1],
  ['Zwei Flanschnaben sind über gekerbte Stifte verbunden. Bei Überlast scheren die Stifte an der Eindrehung ab.', 'Sicherungselement', 'Der Sollbruchquerschnitt unterbricht den Kraftfluss und schützt die Maschine.', 1],
  ['Ein Stift ragt aus einer Platte und hält das Ende einer Zugfeder.', 'Bauelement', 'Der Stift ist hier selbst ein Bauteil (Federhalterung).', 0],
];

// ---------- Machine World Kap. 2.4 (P58) ----------
const SITZ: { name: string; fall: string; wozu: string; tol: string }[] = [
  { name: 'Gleitsitz (lose Verbindung)', fall: 'Ein Schieberad im Getriebe soll auf der Welle verschoben werden.', wozu: 'verschiebbare Nabe, z. B. im Getriebe.', tol: 'H9 / H9' },
  { name: 'Übergangssitz (leichte Verbindung)', fall: 'Eine Nabe muss über eine lange Welle bis in die Mitte geschoben werden.', wozu: 'Bei einer langen Welle lässt sich die Nabe leichter montieren.', tol: 'N9 / JS9' },
  { name: 'Festsitz (feste Verbindung)', fall: 'Ein Zahnrad sitzt am Wellenende und wird wechselnd belastet.', wozu: 'Montage der Nabe auf dem Wellenende, wechselnde Belastung.', tol: 'P9 / P9' },
];
/** Passfedern für Bezeichnungen (Tabellenbuch S. 253). */
const PASSFEDERN_MW = [{ b: 8, h: 7 }, { b: 10, h: 8 }, { b: 12, h: 8 }, { b: 14, h: 9 }, { b: 16, h: 10 }, { b: 18, h: 11 }, { b: 20, h: 12 }, { b: 22, h: 14 }];
const VERBINDUNG4 = ['Passfeder', 'Keilwelle', 'Keil', 'Spannelement'];
const VERB4_WHY: Record<string, string> = {
  Passfeder: 'Passfeder: geringer Aufwand, einseitige Momente, nicht für Stösse.',
  Keilwelle: 'Keilwelle: grosse, wechselnde Momente, Nabe verschiebbar, selbstzentrierend, teuer.',
  Keil: 'Keil: stossartige Momente, Nabe fest, aber Unwucht und nicht verschiebbar.',
  Spannelement: 'Spannelement: glatte Welle, nachstellbar, selbstzentrierend, nicht verschiebbar im Betrieb.',
};
const VERGLEICH: [string, string, string][] = [
  ['Ein Schieberad soll axial verschiebbar sein und grosse, wechselnde Momente übertragen.', 'Keilwelle', 'verschiebbar und grosse, wechselnde Momente.'],
  ['Eine Riemenscheibe soll auf einer glatten Welle sitzen und später nachgestellt werden.', 'Spannelement', 'glatte Welle und nachstellbar.'],
  ['Ein schweres Schwungrad einer langsam laufenden Grossmaschine bekommt harte Stösse. Unwucht stört wenig.', 'Keil', 'raue, stossartige Belastung bei kleiner Drehzahl.'],
  ['Ein kleines Zahnrad überträgt ein gleichmässiges Moment in eine Richtung. Die Fertigung soll billig sein.', 'Passfeder', 'geringer Fertigungsaufwand bei einseitigem Moment.'],
];
const KRAFT_AUSSAGE: [string, boolean, string][] = [
  ['Je mehr Sternscheiben hintereinander sitzen, desto grösser ist das übertragbare Moment.', true, 'Jede Sternscheibe klemmt mit. Mehr Scheiben übertragen mehr Moment (Machine World S. 50).'],
  ['Ein Spannelement zieht man zuerst fest und richtet die Nabe danach aus.', false, 'Umgekehrt: Die Nabe wird zuerst axial und radial ausgerichtet, dann wird das Spannelement fixiert.'],
  ['Für eine Ringfeder-Spannverbindung braucht die Welle eine Nut.', false, 'Die Welle bleibt glatt. Keine Nut, keine Schwächung, hohe Dauerfestigkeit.'],
  ['Eine Kegelverbindung sitzt genau zentrisch, lässt sich aber axial nicht nachstellen.', true, 'Der Kegel zentriert genau (Laufruhe). Ein nachträgliches axiales Verschieben ist nicht möglich.'],
  ['Eine zweigeteilte Klemmverbindung lässt sich nachträglich einbauen.', true, 'Die zwei Hälften werden um die Welle gelegt und verschraubt. Darum eignet sie sich für den nachträglichen Einbau.'],
  ['Eine Druckhülse besteht aus Grauguss und wird eingepresst.', false, 'Die Druckhülse ist aus Federstahl. Die Spannschraube verformt ihre gewellte Form.'],
  ['Kegel- und Klemmverbindungen kann man zusätzlich mit einer Passfeder kombinieren.', true, 'Machine World: Beide lassen sich mit einer Pass- oder Scheibenfeder kombinieren.'],
];

const FAELLE: Fall[] = ['I', 'II', 'III'];
/** Querstift: üblicher Durchmesser etwa 0,2 bis 0,3 · d_W (Erfahrungswert, Roloff/Matek Aufgabensammlung S. 277, Lösung 9.15). */
const querUeblich = (d: number, dW: number) => d >= 0.2 * dW - 1e-9 && d <= 0.3 * dW + 1e-9;
/** Moment, Welle und Belastung so wählen, dass der gewählte Normstift eine übliche Grösse hat. */
function zufallQuerstift(Ms: number[], dWs: number[]) {
  for (;;) {
    const M = pick(Ms), dW = pick(dWs), fall = pick(FAELLE);
    if (querUeblich(stiftWahl(dErf(stiftKraft(M, dW), TAU_ZUL[fall], 2)), dW)) return { M, dW, fall };
  }
}

export const AUFGABEN: Task[] = [
  // ================= Karte arten =================
  task({
    id: 'wn1', karte: 'arten', stufe: 1, familie: 'begruenden', src: `${FK442}, ${TB251}, ${MW('44')}, Aufgabe 2.4.9`,
    title: 'Formschluss, Kraftschluss oder Stoffschluss?',
    gen: () => {
      const i = Math.floor(Math.random() * FUEGE.length);
      let j = i;
      while (FUEGE[j][1] === FUEGE[i][1]) j = Math.floor(Math.random() * FUEGE.length);
      return { i, j, o: [mische(4), mische(4)] };
    },
    draw: () => B.profil('passfeder', { name: true, titel: 'Beispiel: Formschluss' }),
    text: (p) => `Welle-Nabe-Verbindungen übertragen Drehmomente. Wie wird das Moment übertragen? a) ${FUEGE[p.i][0]}, b) ${FUEGE[p.j][0]}.`,
    asks: (p) => [artFrage(`a) ${FUEGE[p.i][0]}`, p.o[0], p.i), artFrage(`b) ${FUEGE[p.j][0]}`, p.o[1], p.j)],
    tipps: () => [
      'Formschluss: Ein Teil greift ins andere. Kraftschluss: Druck und Reibung. Stoffschluss: Klebstoff, Lot, Schweissgut.',
      'Vorgespannter Formschluss: Ein Keil wird eingetrieben und verspannt die Teile.',
      'Passfeder, Keilwelle, Zahnwelle, Polygon = Formschluss. Keil = vorgespannt. Spannelemente und Pressverbände = Kraftschluss.',
    ],
    loesung: (p) => [`a) ${FUEGE[p.i][0]}: ${ART_TEXT[FUEGE[p.i][1]]}. ${FUEGE[p.i][2]}`, `b) ${FUEGE[p.j][0]}: ${ART_TEXT[FUEGE[p.j][1]]}. ${FUEGE[p.j][2]}`],
  }),

  task({
    id: 'wn2', karte: 'arten', stufe: 1, familie: 'bild', src: `${FK442}, ${TB251}`,
    title: 'Welche Verbindung ist das?',
    gen: () => ({ a: pick(PROFILE), vier: pick([true, false]), o: [mische(4)] }),
    draw: (p) => B.profil(p.a, { vier: p.vier }),
    text: () => 'Das Bild zeigt eine Welle-Nabe-Verbindung (Welle blau, Nabe schraffiert, Normteil gelb). Wie heisst sie?',
    asks: (p) => [wahl('Verbindung', p.o[0], PROFIL_KURZ[p.a], PROFIL_NAH[p.a].map((x) => [PROFIL_KURZ[x], `${PROFIL_WHY[x]} Im Bild: ${PROFIL_WHY[p.a]}`] as [string, string]))],
    tipps: () => ['Zähle die Mitnehmer und schau auf ihre Form.', 'Ein Mitnehmer: Passfeder, Keil oder Scheibenfeder. Viele: Keil- oder Zahnwelle. Keiner: Polygon oder Klemmung.', 'Gerade Flanken = Keilwelle, spitze Zähne = Zahnwelle, gerundetes Dreieck oder Viereck = Polygon.'],
    loesung: (p) => [PROFIL_WHY[p.a], ...(p.a === 'polygon' ? ['Zwei Profile sind üblich: P3G mit drei und P4C mit vier Seiten.'] : [])],
    loesungsbild: (p) => B.profil(p.a, { name: true, vier: p.vier }),
  }),

  task({
    id: 'wn3', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${TB251}, ${FK442}`,
    title: 'Welche Verbindung passt zur Aufgabe?',
    gen: () => ({ i: Math.floor(Math.random() * ANFORDERUNG.length), o: [mische(4)] }),
    draw: () => B.profil('passfeder', { name: true, titel: 'Beispiel: Passfeder' }), // immer dasselbe Beispiel, das Bild darf die Lösung nicht zeigen
    text: (p) => `${ANFORDERUNG[p.i].t} Welche Verbindung wählst du?`,
    asks: (p) => [wahl('Verbindung', p.o[0], ANFORDERUNG[p.i].r, ANFORDERUNG[p.i].falsch)],
    tipps: () => ['Tabellenbuch S. 251: Übersicht mit Eigenschaften und Beispielen.', 'Verschiebbar und gross: Keilwelle. Kerbwirkungsfrei: Polygon. Stösse und schrittweise verstellbar: Zahnwelle.', 'Glatte Welle, jede Stellung, nachstellbar: Spannelement (Kegelspannring). Kegeliges Wellenende: Scheibenfeder.'],
    loesung: (p) => [`${ANFORDERUNG[p.i].r}.`, ...ANFORDERUNG[p.i].falsch.map(([n, w]) => `${n}: ${w}`)],
  }),

  task({
    id: 'wn4', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${FK442}, ${FK445} Nr. 3`,
    title: 'Passfeder oder Keil?',
    gen: () => ({ w: mische(PF_KEIL.length).slice(0, 3), o: [mische(3), mische(3), mische(3)] }),
    draw: () => B.profil('keil', { name: true, titel: 'Keil im Längsschnitt' }),
    text: () => 'Passfeder und Keil sitzen beide in einer Nut. Für welche Verbindung gilt die Aussage?',
    asks: (p) => p.w.map((i, n) => werFrage(`${'abc'[n]}) ${PF_KEIL[i][0]}`, p.o[n], i)),
    tipps: () => ['Die Passfeder ist ein Mitnehmer mit Spiel am Rücken.', 'Der Keil hat einen geneigten Rücken (1 : 100) und wird eingetrieben.', 'Verspannen verschiebt die Achsen: Unwucht beim Keil.'],
    loesung: (p) => p.w.map((i, n) => `${'abc'[n]}) ${WER_TEXT[PF_KEIL[i][1]]}: ${PF_KEIL[i][2]}`),
  }),

  task({
    id: 'wn5', karte: 'arten', stufe: 2, familie: 'waswaere', src: `${FK445} Nr. 5 und 8, ${FK442}`,
    title: 'Warum? Stösse, Drehzahl, Kerbwirkung',
    gen: () => ({ o: [mische(4), mische(4), mische(4)] }),
    draw: () => B.profil('polygon', { name: true }),
    text: () => 'Begründe kurz.',
    asks: (p) => WARUM.map((w, i) => wahl(w.k, p.o[i], w.r, w.falsch)),
    tipps: () => ['Passfeder: Die Kraft geht nur über die schmalen Seitenflächen.', 'Keil: Beim Verspannen verschieben sich die Mittelachsen leicht.', 'Jede Nut ist eine Kerbe. Das Polygon hat keine.'],
    loesung: () => WARUM.map((w) => `${w.k.slice(0, 2)} ${w.r}`),
  }),

  task({
    id: 'wn6', karte: 'arten', stufe: 2, familie: 'schaetzen', src: `${KREATIV} (Neigung nach ${FK442}, ${TB252})`,
    title: 'Kopfrechnen: Keil mit Neigung 1 : 100',
    gen: erst({ l: 125, e: 5 }, () => ({ l: pick([40, 63, 80, 100, 125, 160, 200, 250]), e: pick([2, 3, 4, 5, 8, 10]) })),
    draw: () => B.profil('keil', { name: true, titel: 'Nasenkeil' }),
    text: (p) => `Ohne Taschenrechner: Ein Keil hat am Rücken die Neigung 1 : 100. Er ist ${l(`l = ${p.l} mm`)} lang. a) Um wie viel ist der Keil am dicken Ende höher als am dünnen? b) Man treibt ihn ${l(`${p.e} mm`)} weiter ein. Um wie viel wird der Spalt zwischen Welle und Nabe dabei enger?`,
    asks: (p) => [mmAsk('a) Δh', keilAnzug(p.l), 2), mmAsk('b) Δh', keilAnzug(p.e), 2)],
    fehler: (p) => [
      { ask: 0, v: p.l / 50, msg: '1 : 50 ist die Verjüngung des Kegelstifts. Der Keil hat 1 : 100: l durch 100.' },
      { ask: 1, v: p.e / 10, msg: 'Durch 100 teilen, nicht durch 10.' },
    ],
    tipps: (p) => ['1 : 100 heisst: auf 100 mm Länge 1 mm Höhenunterschied.', `Wie oft passen 100 mm in ${p.l} mm?`, 'Δh = l : 100'],
    loesung: (p) => [eq('Δh = l : 100'), `a) ${eq(`Δh = ${p.l} mm : 100 = ${mmT(keilAnzug(p.l))}`)}`, `b) ${eq(`Δh = ${p.e} mm : 100 = ${mmT(keilAnzug(p.e))}`)}`, 'Darum verspannt schon ein kleiner Hammerschlag Welle und Nabe stark.'],
  }),

  task({
    id: 'wn7', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${FK442.replace('442–444', '444')}, ${TB251}`,
    title: 'Kraftschluss: Welches Spannelement?',
    gen: () => { const w = mische(SPANN.length); return { a: w[0], b: w[1], o: [mische(4), mische(4)] }; },
    draw: () => B.profil('klemm', { name: true, titel: 'Kraftschluss: Klemmnabe' }),
    text: () => 'Bei kraftschlüssigen Verbindungen bleibt die Welle glatt, und die Nabe lässt sich in jeder Winkelstellung festspannen. Welches Spannelement wird beschrieben?',
    asks: (p) => [p.a, p.b].map((i, n) => wahl(`${'ab'[n]}) ${SPANN[i][0]}`, p.o[n], SPANN[i][1], SPANN.filter((_, j) => j !== i).map(([t, name]) => [name, `${name}: ${t}`] as [string, string]))),
    tipps: () => ['Ringfeder: kegelige Ringe. Druckhülse: Eindrehungen. Sternscheibe: geschlitzte Scheiben. Spannbuchse: Druckmedium.', 'Alle übertragen das Moment durch Reibung.', 'Vorteil: keine Nut, keine Kerbe, jede Stellung, nachstellbar.'],
    loesung: (p) => [`a) ${SPANN[p.a][1]}.`, `b) ${SPANN[p.b][1]}.`, 'Alle vier sind Kraftschluss: Druck in der Fuge, Reibung überträgt das Moment. Auch Kegelpressverband und Querpressverband gehören dazu (Kapitel «Kegel» und «Pressverband»).'],
  }),

  // ================= Karte passfeder =================
  task({
    id: 'wn8', karte: 'passfeder', stufe: 1, familie: 'rechnen', src: TB253,
    title: 'Passfeder aus der Tabelle',
    gen: erst({ d1: 40 }, () => ({ d1: pick([12, 15, 18, 22, 25, 30, 35, 38, 42, 44, 48, 52, 58, 62, 70, 75, 85, 100]) })),
    draw: () => B.verbindung({ b: 'b', h: 'h', t1: 't_1', t2: 't_2', d1: 'd_1' }),
    text: (p) => `Eine Welle hat ${l(`d_1 = ${p.d1} mm`)}. Suche im Tabellenbuch (Passfedern DIN 6885-1) Breite ${l('b')}, Höhe ${l('h')}, Wellennuttiefe ${l('t_1')} und Nabennuttiefe ${l('t_2')}.`,
    asks: (p) => { const fe = feder(p.d1); return [ex('b', 'mm', fe.b), ex('h', 'mm', fe.h), ex('t_1', 'mm', fe.t1), ex('t_2', 'mm', fe.t2)]; },
    fehler: (p) => {
      const fe = feder(p.d1), z = feder(p.d1 + 0.001 + (fe.bis - p.d1)); // nächste Zeile
      return p.d1 === fe.bis && z.b !== fe.b ? [{ ask: 0, v: z.b, msg: `«über ${fe.von} bis ${fe.bis}»: ${p.d1} mm gehört noch in diese Zeile, nicht in die nächste.` }] : [];
    },
    tipps: (p) => ['Tabellenbuch S. 253: Spalte «Wellendurchmesser d_1 über … bis».', `${p.d1} mm: Suche die Spalte, in der «über» kleiner und «bis» grösser oder gleich ${p.d1} ist.`, 'In dieser Spalte stehen b, h, t_1 und t_2 untereinander.'],
    loesung: (p) => { const fe = feder(p.d1); return [`Spalte über ${fe.von} bis ${fe.bis} mm:`, eq(`b = ${fe.b} mm, h = ${fe.h} mm, t_1 = ${fmt(fe.t1)} mm, t_2 = ${fmt(fe.t2)} mm`), `Längen von ${fe.lMin} bis ${fe.lMax} mm.`]; },
  }),

  task({
    id: 'wn9', karte: 'passfeder', stufe: 1, familie: 'rechnen', src: `${RB182} Nr. 1`,
    title: 'Tragende Länge und tragende Höhe',
    gen: erst({ d1: 15, form: 'A' as Form, l: 20 }, () => { const z = zufallVerbindung(['A', 'B', 'C']); return { d1: z.d1, form: z.form, l: z.l }; }),
    draw: (p) => { const fe = feder(p.d1); return B.verbindung({ form: p.form, l: `l = ${p.l}`, ltr: 'l_tr = ?', h: `h = ${fe.h}`, t1: `t_1 = ${fmt(fe.t1)}`, tragend: 'h_tr', titel: 'Passfeder: tragende Fläche' }); },
    text: (p) => { const fe = feder(p.d1); return `Passfeder Form ${p.form}, ${federText(fe, p.l)} (Welle ${l(`d_1 = ${p.d1} mm`)}). Berechne a) die tragende Länge ${l('l_tr')} und b) die tragende Höhe in der Nabe ${l('h_tr')}. Werte aus dem Tabellenbuch.`; },
    asks: (p) => { const fe = feder(p.d1); return [ex('a) l_tr', 'mm', ltr(p.form, p.l, fe.b)), ex('b) h_tr', 'mm', htrNabe(fe.h, fe.t1))]; },
    fehler: (p) => {
      const fe = feder(p.d1), r: { ask: number; v: number; msg: string }[] = [];
      if (p.form !== 'B') r.push({ ask: 0, v: p.l, msg: `Form ${p.form} hat runde Enden. Die Rundungen tragen nicht: l_tr = l − b.` });
      else r.push({ ask: 0, v: p.l - fe.b, msg: 'Form B hat gerade Enden. Sie trägt auf der ganzen Länge: l_tr = l.' });
      r.push({ ask: 1, v: fe.h, msg: 'Die Feder steckt zum Teil in der Welle. In der Nabe trägt nur h − t_1.' });
      if (fe.t1 !== htrNabe(fe.h, fe.t1)) r.push({ ask: 1, v: fe.t1, msg: 't_1 ist die tragende Höhe in der Welle. In der Nabe gilt h_tr = h − t_1.' });
      return r;
    },
    tipps: () => ['Form A und C: runde Stirnflächen, Form B: gerade.', 'l_tr = l − b (Form A, C) oder l_tr = l (Form B).', 'h_tr in der Nabe = h − t_1, in der Welle = t_1.'],
    loesung: (p) => {
      const fe = feder(p.d1), lt = ltr(p.form, p.l, fe.b);
      return [
        `Tabelle: b = ${fe.b} mm, h = ${fe.h} mm, t_1 = ${fmt(fe.t1)} mm.`,
        `a) ${p.form === 'B' ? eq(`l_tr = l = ${p.l} mm`) : eq(`l_tr = l − b = ${p.l} mm − ${fe.b} mm = ${lt} mm`)}`,
        `b) ${eq(`h_tr = h − t_1 = ${fe.h} mm − ${fmt(fe.t1)} mm = ${fmt(htrNabe(fe.h, fe.t1))} mm`)}`,
      ];
    },
  }),

  task({
    id: 'wn10', karte: 'passfeder', stufe: 1, familie: 'bild', src: FK442,
    title: 'Passfederformen A, B und C',
    gen: () => ({ r: mische(3).map((i) => (['A', 'B', 'C'] as const)[i]), q: pick(['A', 'B', 'C'] as const), o: [mische(3), mische(3), mische(3)] }),
    draw: (p) => B.formen(p.r, { ohneNamen: true }),
    text: (p) => `Das Bild zeigt drei Passfedern von oben. a) Welche Nummer ist Form ${p.q}? b) Mit welchem Fräser stellt man die Wellennut für Form A her? c) Wozu hat Form C eine Bohrung?`,
    asks: (p) => {
      const nr = (x: string) => `Nummer ${p.r.indexOf(x as 'A') + 1}`;
      const fremd = (['A', 'B', 'C'] as const).filter((x) => x !== p.q);
      const was = { A: 'runde Stirnflächen', B: 'gerade Stirnflächen', C: 'runde Stirnflächen und eine Bohrung' };
      return [
        wahl(`a) Form ${p.q}`, p.o[0], nr(p.q), fremd.map((x) => [nr(x), `${nr(x)} ist Form ${x}: ${was[x]}.`] as [string, string])),
        wahl('b) Fräser für Form A', p.o[1], 'Langlochfräser', [['Scheibenfräser', 'Mit dem Scheibenfräser macht man die Nut für Form B (gerade Enden).'], ['Walzenfräser', 'Ein Walzenfräser macht ebene Flächen, keine Nut mit runden Enden.']]),
        wahl('c) Bohrung bei Form C', p.o[2], 'für eine Halteschraube in der Nut', [['für einen Spannstift durch die Nabe', 'Die Nabe wird nicht verstiftet. Die Schraube hält die Feder in der Wellennut.'], ['als Schmierloch für die Nutflanken', 'Die Nut wird nicht geschmiert. Die Schraube hält die Feder fest.']]),
      ];
    },
    tipps: () => ['Form A: runde Enden. Form B: gerade Enden. Form C: wie A, mit Bohrung.', 'Runde Enden entstehen, wenn ein Langlochfräser in die Welle taucht.', 'Mit der Halteschraube bleibt die Feder in der Wellennut, z. B. bei verschiebbarer Nabe.'],
    loesung: (p) => [`a) Form ${p.q} ist Nummer ${p.r.indexOf(p.q) + 1}.`, 'b) Langlochfräser (Form A). Form B: Scheiben- oder Schaftfräser.', 'c) Form C hat eine Bohrung für eine Halteschraube. Sie hält die Feder in der Nut.'],
    loesungsbild: (p) => B.formen(p.r),
  }),

  task({
    id: 'wn11', karte: 'passfeder', stufe: 2, familie: 'begruenden', src: `${NA277}, ${TB253}`,
    title: 'Bezeichnung der Passfeder lesen',
    gen: erst({ b: 20, l: 80, form: 'A' as string, o: [[1, 0, 2, 3]] }, () => {
      const fe = pick([5, 6, 8, 10, 12, 14, 16, 18, 20]), z = federB(fe);
      const ls = NENNLAENGEN.filter((x) => x >= z.lMin && x <= Math.min(z.lMax, 125));
      return { b: fe, l: pick(ls), form: pick(['A', 'B', 'AB']), o: [mische(4)] };
    }),
    draw: (p) => { const z = federB(p.b); return B.verbindung({ form: p.form === 'B' ? 'B' : 'A', l: 'l', b: 'b', h: 'h', titel: `Passfeder ${p.b} × ${z.h} × ${p.l}` }); },
    text: (p) => {
      const z = federB(p.b);
      return `Stückliste: «Passfeder DIN 6885-${p.form} ${p.b} × ${z.h} × ${p.l}» (so im Normen-Auszug; das Tabellenbuch schreibt «DIN 6885 – ${p.form} – ${p.b} x ${z.h} x ${p.l}»). Lies a) die Breite ${l('b')}, b) die Höhe ${l('h')}, c) die Länge ${l('l')}. d) Für welche Wellendurchmesser ist diese Passfeder gedacht?`;
    },
    asks: (p) => {
      const z = federB(p.b);
      const idx = [5, 6, 8, 10, 12, 14, 16, 18, 20, 22].indexOf(p.b);
      const nach = [federB([5, 6, 8, 10, 12, 14, 16, 18, 20, 22][Math.max(0, idx - 1)]), federB([5, 6, 8, 10, 12, 14, 16, 18, 20, 22][idx + 1])].filter((x) => x.b !== p.b);
      const ber = (x: Feder) => `über ${x.von} bis ${x.bis} mm`;
      const fall = [...nach, federB(p.b === 5 ? 8 : 5)].filter((x, j, a) => a.findIndex((y) => y.b === x.b) === j).slice(0, 2);
      return [
        ex('a) b', 'mm', p.b), ex('b) h', 'mm', z.h), ex('c) l', 'mm', p.l),
        wahl('d) Wellendurchmesser d_1', p.o[0], ber(z), [
          ...fall.map((x) => [ber(x), `Dieser Bereich gehört zur Passfeder ${x.b} × ${x.h}.`] as [string, string]),
          [`genau ${p.l} mm`, `${p.l} mm ist die Länge der Feder, nicht der Wellendurchmesser.`],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.l, msg: 'Reihenfolge: Breite × Höhe × Länge. Die dritte Zahl ist die Länge.' }],
    tipps: () => ['Reihenfolge: Form, dann b × h × l.', 'b und h zusammen bestimmen die Zeile im Tabellenbuch.', 'In dieser Zeile steht oben der Bereich des Wellendurchmessers.'],
    loesung: (p) => {
      const z = federB(p.b);
      return [`${p.form}: Form (${p.form === 'AB' ? 'ein Ende rund, eines gerade' : p.form === 'A' ? 'runde Stirnflächen' : 'gerade Stirnflächen'}).`, eq(`b = ${p.b} mm, h = ${z.h} mm, l = ${p.l} mm`), `d) Welle über ${z.von} bis ${z.bis} mm (Tabellenbuch S. 253).`];
    },
  }),

  task({
    id: 'wn12', karte: 'passfeder', stufe: 2, familie: 'begruenden', src: `${TB253}, ${NA277}, ${FK442}`,
    title: 'Fester oder leichter Sitz?',
    gen: () => ({ o: [mische(3), mische(3), mische(3)] }),
    draw: () => B.verbindung({ b: 'b', titel: 'Nutbreite b in Welle und Nabe' }),
    text: () => 'Die Nutbreite b bekommt in Welle und Nabe eine Toleranz. a) Was heisst «Welle P9, Nabe P9»? b) Wann wählt man diesen Sitz? c) Was heisst «Welle N9, Nabe JS9»?',
    asks: (p) => [
      wahl('a) Welle P9, Nabe P9', p.o[0], 'fester Sitz', [['leichter Sitz', 'Leichter Sitz: Welle N9, Nabe JS9.'], ['Gleitsitz', 'Einen Gleitsitz braucht es für verschiebbare Räder. P9/P9 ist fest.']]),
      wahl('b) Wann fester Sitz?', p.o[1], 'bei wechselnder Belastung', [['wenn die Montage leicht sein soll', 'Leicht montierbar ist der leichte Sitz (N9/JS9).'], ['wenn die Nabe verschiebbar ist', 'Verschiebbare Naben brauchen Spiel (Gleitsitz), keinen festen Sitz.']]),
      wahl('c) Welle N9, Nabe JS9', p.o[2], 'leichter Sitz', [['fester Sitz', 'Fester Sitz: P9 in Welle und Nabe.'], ['Gleitsitz', 'N9/JS9 ist der leichte Sitz (leicht montierbar).']]),
    ],
    tipps: () => ['Tabellenbuch S. 253, «Toleranzen für Passfedernuten».', 'P9 ist enger als N9 und JS9.', 'Fester Sitz: wechselnde Belastung. Leichter Sitz: leicht montierbar.'],
    loesung: () => ['a) P9/P9 = fester Sitz.', 'b) Fester Sitz bei wechselnder Belastung: Die Feder darf nicht hin und her schlagen.', 'c) N9/JS9 = leichter Sitz, leicht montierbar.', 'Für Schieberäder bekommt die Feder durch passende Toleranzen einen Gleitsitz (Fachkunde S. 442).'],
  }),

  task({
    id: 'wn13', karte: 'passfeder', stufe: 3, familie: 'fehler', src: `${KREATIV} (nach ${RB181})`,
    title: 'Fehler finden: Flächenpressung',
    gen: () => { const z = zufallVerbindung(['A']); return { ...z, f: pick(['ltr', 'htr', 'fu'] as const), o: [mische(4)] }; },
    draw: (p) => { const fe = feder(p.d1); return B.verbindung({ form: 'A', l: `l = ${p.l}`, ltr: 'l_tr', h: `h = ${fe.h}`, t1: `t_1 = ${fmt(fe.t1)}`, Mt: `M_t = ${p.Mt} N·m`, Fu: 'F_u' }); },
    text: (p) => {
      const fe = feder(p.d1), Fu = fu(p.Mt, p.d1), lt = ltr('A', p.l, fe.b), ht = htrNabe(fe.h, fe.t1);
      const Fu2 = p.f === 'fu' ? Fu / 2 : Fu, lt2 = p.f === 'ltr' ? p.l : lt, ht2 = p.f === 'htr' ? fe.h : ht;
      const z1 = p.f === 'fu' ? `F_u = M_t : d_1 = ${p.Mt} N·m : ${fmt(p.d1 / 1000, 3)} m = ${N(Fu2)}` : `F_u = M_t · 2 : d_1 = ${p.Mt} N·m · 2 : ${fmt(p.d1 / 1000, 3)} m = ${N(Fu2)}`;
      const z2 = p.f === 'ltr' ? `l_tr = l = ${p.l} mm` : `l_tr = l − b = ${p.l} mm − ${fe.b} mm = ${lt} mm`;
      const z3 = p.f === 'htr' ? `h_tr = h = ${fe.h} mm` : `h_tr = h − t_1 = ${fe.h} mm − ${fmt(fe.t1)} mm = ${fmt(ht)} mm`;
      const z4 = `p_vorh = F_u : (h_tr · l_tr) = ${N(Fu2)} : (${fmt(ht2)} mm · ${lt2} mm) = ${Pt(pvorh(Fu2, ht2, lt2))}`;
      return `Mia prüft eine Passfeder DIN 6885-A ${federText(fe, p.l)} auf ${l(`d_1 = ${p.d1} mm`)} mit ${m(`M_t = ${p.Mt} N·m`)}. Ihre Rechnung hat einen Fehler:<br>Zeile 1: ${eq(z1)}<br>Zeile 2: ${eq(z2)}<br>Zeile 3: ${eq(z3)}<br>Zeile 4: ${eq(z4)}<br>a) In welcher Zeile ist der Fehler? b) Wie gross ist p_vorh richtig?`;
    },
    asks: (p) => {
      const fe = feder(p.d1), zeile = p.f === 'fu' ? 1 : p.f === 'ltr' ? 2 : 3;
      const w: Record<number, string> = { 1: 'Zeile 1 stimmt: F_u = M_t · 2 : d_1.', 2: 'Zeile 2 stimmt: Form A trägt nur auf l − b.', 3: 'Zeile 3 stimmt: In der Nabe trägt h − t_1.', 4: 'Zeile 4 rechnet richtig weiter, aber mit einem falschen Wert von oben.' };
      return [
        wahl('a) Fehler in', p.o[0], `Zeile ${zeile}`, [1, 2, 3, 4].filter((x) => x !== zeile).map((x) => [`Zeile ${x}`, w[x]] as [string, string])),
        pAsk('b) p_vorh', pvorh(fu(p.Mt, p.d1), htrNabe(fe.h, fe.t1), ltr('A', p.l, fe.b))),
      ];
    },
    fehler: (p) => {
      const fe = feder(p.d1), Fu = fu(p.Mt, p.d1), lt = ltr('A', p.l, fe.b), ht = htrNabe(fe.h, fe.t1);
      const v = p.f === 'fu' ? pvorh(Fu / 2, ht, lt) : p.f === 'ltr' ? pvorh(Fu, ht, p.l) : pvorh(Fu, fe.h, lt);
      return [{ ask: 1, v, msg: 'Das ist Mias falscher Wert. Rechne mit der verbesserten Zeile neu.' }];
    },
    tipps: () => ['Prüfe jede Zeile gegen die Formeln: F_u = M_t · 2 : d_1, l_tr = l − b (Form A), h_tr = h − t_1.', 'Der Fehler steckt in einer Zeile. Zeile 4 rechnet nur damit weiter.', 'Rechne die falsche Zeile richtig und dann Zeile 4 neu.'],
    loesung: (p) => {
      const fe = feder(p.d1), Fu = fu(p.Mt, p.d1), lt = ltr('A', p.l, fe.b), ht = htrNabe(fe.h, fe.t1);
      const was = { fu: 'Zeile 1: Das «· 2» fehlt. F_u = M_t : r = M_t · 2 : d_1.', ltr: 'Zeile 2: Form A hat runde Enden. Sie tragen nicht: l_tr = l − b.', htr: 'Zeile 3: In der Nabe trägt nur der Teil über der Welle: h_tr = h − t_1.' }[p.f];
      return [was, eq(`F_u = ${N(Fu)}, l_tr = ${lt} mm, h_tr = ${fmt(ht)} mm`), eq(`p_vorh = ${N(Fu)} : (${fmt(ht)} mm · ${lt} mm) = ${Pt(pvorh(Fu, ht, lt))}`)];
    },
  }),

  // ================= Karte pressung =================
  task({
    id: 'wn14', karte: 'pressung', stufe: 1, familie: 'rechnen', src: `${RB181}, Beispiel (auch ${TB233})`,
    title: 'Spannungsnachweis an der Passfeder',
    gen: erst({ d1: 40, form: 'A' as Form, l: 30, Mt: 50, nabe: '28Mn6 (vergütet)', fed: 'E295', v: 1.5, o: [[0, 1]] }, () => ({
      ...zufallVerbindung(), nabe: pick(NABE), fed: pick(FEDER_W), v: pick([1.5, 2, 2.5]), o: [mische(2)],
    })),
    draw: (p) => { const fe = feder(p.d1); return B.verbindung({ form: p.form, l: `l = ${p.l}`, ltr: 'l_tr', b: `b = ${fe.b}`, h: `h = ${fe.h}`, t1: `t_1 = ${fmt(fe.t1)}`, d1: `d_1 = ${p.d1}`, Mt: `M_t = ${p.Mt} N·m`, Fu: 'F_u' }); },
    text: (p) => { const fe = feder(p.d1); return `Welle und Nabe sind aus ${p.nabe}, ${l(`d_1 = ${p.d1} mm`)}. Ein Drehmoment ${m(`M_t = ${p.Mt} N·m`)} geht über eine Passfeder DIN 6885-${p.form} ${federText(fe, p.l)}-${p.fed}. Sicherheit ${l(`v = ${fmt(p.v)}`)}. Berechne a) die Umfangskraft ${f('F_u')} am Fugendurchmesser, b) die vorhandene Flächenpressung an der Nabennut, c) p_zul für Welle/Nabe und d) für die Passfeder (R_e: ${p.nabe} ${RE[p.nabe]} N/mm², ${p.fed} ${RE[p.fed]} N/mm²). e) Hält die Verbindung?`; },
    asks: (p) => {
      const fe = feder(p.d1), F = fu(p.Mt, p.d1), pv = pvorh(F, htrNabe(fe.h, fe.t1), ltr(p.form, p.l, fe.b));
      const pn = pzul(RE[p.nabe], p.v), pf = pzul(RE[p.fed], p.v);
      return [nAsk('a) F_u', F), pAsk('b) p_vorh', pv), pAsk('c) p_zul Welle/Nabe', pn), pAsk('d) p_zul Feder', pf), ja('e) Hält die Verbindung?', p.o[0], Math.min(pn, pf) >= pv, 'Vergleiche p_vorh mit dem kleinsten p_zul.')];
    },
    fehler: (p) => {
      const fe = feder(p.d1), F = fu(p.Mt, p.d1);
      return [
        { ask: 0, v: F / 2, msg: 'F_u = M_t : r. Mit dem Durchmesser heisst das M_t · 2 : d_1.' },
        { ask: 1, v: pvorh(F, fe.h, ltr(p.form, p.l, fe.b)), msg: 'In der Nabe trägt nur h_tr = h − t_1, nicht die ganze Höhe h.' },
        ...(p.form !== 'B' ? [{ ask: 1, v: pvorh(F, htrNabe(fe.h, fe.t1), p.l), msg: 'Form A: Die runden Enden tragen nicht. l_tr = l − b.' }] : []),
        { ask: 2, v: RE[p.nabe] * p.v, msg: 'Durch die Sicherheit teilen: p_zul = R_e : v.' },
      ];
    },
    tipps: () => ['F_u = M_t · 2 : d_1 (d_1 in m einsetzen, dann kommt N heraus).', 'p_vorh = F_u : (h_tr · l_tr) mit h_tr = h − t_1 und l_tr = l − b (Form A).', 'p_zul = R_e : v. Das kleinste p_zul muss grösser sein als p_vorh.'],
    loesung: (p) => {
      const fe = feder(p.d1), F = fu(p.Mt, p.d1), ht = htrNabe(fe.h, fe.t1), lt = ltr(p.form, p.l, fe.b), pv = pvorh(F, ht, lt);
      const pn = pzul(RE[p.nabe], p.v), pf = pzul(RE[p.fed], p.v), gut = Math.min(pn, pf) >= pv;
      return [
        `Tabelle: b = ${fe.b} mm, h = ${fe.h} mm, t_1 = ${fmt(fe.t1)} mm. ${eq(`l_tr = ${p.form === 'B' ? `l = ${lt}` : `${p.l} − ${fe.b} = ${lt}`} mm`)}, ${eq(`h_tr = ${fe.h} − ${fmt(fe.t1)} = ${fmt(ht)} mm`)}`,
        `a) ${eq(`${f('F_u')} = M_t · 2 : d_1 = ${p.Mt} N·m · 2 : ${fmt(p.d1 / 1000, 3)} m = ${f(N(F))}`)}`,
        `b) ${eq(`p_vorh = F_u : (h_tr · l_tr) = ${N(F)} : (${fmt(ht)} mm · ${lt} mm) = ${Pt(pv)}`)}`,
        `c) ${eq(`p_zul = R_e : v = ${RE[p.nabe]} N/mm² : ${fmt(p.v)} = ${Pt(pn)}`)}`,
        `d) ${eq(`p_zul = ${RE[p.fed]} N/mm² : ${fmt(p.v)} = ${Pt(pf)}`)}`,
        `e) ${gut ? `Das kleinste p_zul (${Pt(Math.min(pn, pf))}) ist grösser als p_vorh: Die Verbindung hält.` : `p_vorh ist grösser als ${Pt(Math.min(pn, pf))}: Die Verbindung hält nicht. Längere Feder oder festerer Werkstoff.`}`,
      ];
    },
  }),

  task({
    id: 'wn15', karte: 'pressung', stufe: 2, familie: 'rechnen', src: `${RB182} Nr. 2`,
    title: 'Sicherheit gegen plastische Verformung',
    gen: erst({ d1: 45, form: 'A' as Form, l: 40, Mt: 180, nabe: 'C45E (vergütet)', fed: 'E295' }, () => ({ ...zufallVerbindung(), nabe: pick(NABE.slice(3)), fed: 'E295' })),
    draw: (p) => { const fe = feder(p.d1); return B.verbindung({ form: p.form, l: `l = ${p.l}`, ltr: 'l_tr', h: `h = ${fe.h}`, t1: `t_1 = ${fmt(fe.t1)}`, d1: `d_1 = ${p.d1}`, Mt: `M_t = ${p.Mt} N·m`, Fu: 'F_u' }); },
    text: (p) => { const fe = feder(p.d1); return `Welle und Nabe aus ${p.nabe} (R_e = ${RE[p.nabe]} N/mm²) werden mit einer Passfeder DIN 6885-${p.form} ${federText(fe, p.l)}-${p.fed} (R_e = ${RE[p.fed]} N/mm²) verbunden. ${l(`d_1 = ${p.d1} mm`)}, ${m(`M_t = ${p.Mt} N·m`)}. Berechne a) ${f('F_u')}, b) die vorhandene Flächenpressung an der Passfeder und c) die Sicherheit ${l('v')} gegen plastische Verformung.`; },
    asks: (p) => { const fe = feder(p.d1), F = fu(p.Mt, p.d1), pv = pvorh(F, htrNabe(fe.h, fe.t1), ltr(p.form, p.l, fe.b)); return [nAsk('a) F_u', F), pAsk('b) p_vorh', pv), { k: 'c) v', unit: '', v: Math.min(RE[p.nabe], RE[p.fed]) / pv, d: 2 }]; },
    fehler: (p) => { const fe = feder(p.d1), F = fu(p.Mt, p.d1), pv = pvorh(F, htrNabe(fe.h, fe.t1), ltr(p.form, p.l, fe.b)); return RE[p.nabe] !== RE[p.fed] ? [{ ask: 2, v: Math.max(RE[p.nabe], RE[p.fed]) / pv, msg: 'Der schwächste Werkstoff zählt. Nimm das kleinere R_e (hier die Passfeder).' }] : []; },
    tipps: () => ['Gleich wie der Spannungsnachweis, nur umgekehrt: v = R_e : p_vorh.', 'Die Feder ist meist das schwächste Teil. Kleinstes R_e nehmen.', 'p_vorh = F_u : (h_tr · l_tr), h_tr = h − t_1.'],
    loesung: (p) => {
      const fe = feder(p.d1), F = fu(p.Mt, p.d1), ht = htrNabe(fe.h, fe.t1), lt = ltr(p.form, p.l, fe.b), pv = pvorh(F, ht, lt), Re = Math.min(RE[p.nabe], RE[p.fed]);
      return [
        `a) ${eq(`F_u = ${p.Mt} N·m · 2 : ${fmt(p.d1 / 1000, 3)} m = ${N(F)}`)}`,
        `b) ${eq(`p_vorh = ${N(F)} : (${fmt(ht)} mm · ${lt} mm) = ${Pt(pv)}`)} (h_tr = ${fe.h} − ${fmt(fe.t1)}, l_tr = ${p.form === 'B' ? 'l' : `${p.l} − ${fe.b}`})`,
        `c) ${eq(`v = R_e : p_vorh = ${Re} N/mm² : ${fmt(pv, 1)} N/mm² = ${fmt(Re / pv, 2)}`)} (kleinstes R_e)`,
      ];
    },
  }),

  task({
    id: 'wn16', karte: 'pressung', stufe: 2, familie: 'rechnen', src: `${RB182} Nr. 3`,
    title: 'Zahnrad: Nachweis für Nabe und Passfeder',
    gen: erst({ d1: 30, b: 12, l: 30, Mt: 60, nabe: 'C55E (vergütet)', v: 1.5, o: [[1, 0]] }, () => {
      const z = zufallVerbindung(['A']);
      const fe = feder(z.d1);
      return { d1: z.d1, b: fe.b, l: z.l, Mt: Math.round((z.Mt * pick([1, 1, 2.5])) / 5) * 5 || 5, nabe: pick(NABE.slice(3)), v: 1.5, o: [mische(2)] };
    }),
    draw: (p) => B.verbindung({ form: 'A', l: `l = ${p.l}`, ltr: 'l_tr', d1: `d_1 = ${p.d1}`, Mt: `M_t = ${p.Mt} N·m`, Fu: 'F_u', titel: 'Zahnrad mit Passfeder' }),
    text: (p) => { const fe = federB(p.b); return `Ein Zahnrad aus ${p.nabe} (R_e = ${RE[p.nabe]} N/mm²) überträgt ${m(`M_t = ${p.Mt} N·m`)} auf die Welle ${l(`d_1 = ${p.d1} mm`)}. Mitnahme mit Passfeder DIN 6885-A ${federText(fe, p.l)}-E295 (R_e = 295 N/mm²). Sicherheit 1,5. a) F_u, b) p_vorh an der Nabennut, c) kleinstes p_zul, d) Hält die Verbindung?${p.b !== feder(p.d1).b ? ' (Feder wie im Buch angegeben.)' : ''}`; },
    asks: (p) => {
      const fe = federB(p.b), F = fu(p.Mt, p.d1), pv = pvorh(F, htrNabe(fe.h, fe.t1), ltr('A', p.l, fe.b)), pz = pzul(Math.min(RE[p.nabe], 295), p.v);
      return [nAsk('a) F_u', F), pAsk('b) p_vorh', pv), pAsk('c) p_zul (kleinstes)', pz), ja('d) Hält die Verbindung?', p.o[0], pz >= pv, `p_zul = ${Pt(pz)}, p_vorh = ${Pt(pv)}.`)];
    },
    fehler: (p) => [{ ask: 2, v: pzul(RE[p.nabe], p.v), msg: 'Das ist p_zul der Nabe. Die Passfeder aus E295 ist schwächer und zählt.' }],
    tipps: () => ['Zwei Nachweise: Nabe (R_e der Nabe) und Feder (R_e = 295 N/mm²).', 'Das kleinere p_zul entscheidet.', 'h_tr = h − t_1, l_tr = l − b.'],
    loesung: (p) => {
      const fe = federB(p.b), F = fu(p.Mt, p.d1), ht = htrNabe(fe.h, fe.t1), lt = ltr('A', p.l, fe.b), pv = pvorh(F, ht, lt);
      const pn = pzul(RE[p.nabe], p.v), pf = pzul(295, p.v);
      return [
        `a) ${eq(`F_u = ${p.Mt} N·m · 2 : ${fmt(p.d1 / 1000, 3)} m = ${N(F)}`)}`,
        `b) ${eq(`p_vorh = ${N(F)} : (${fmt(ht)} mm · ${lt} mm) = ${Pt(pv)}`)}`,
        `c) Nabe: ${eq(`${RE[p.nabe]} : 1,5 = ${Pt(pn)}`)}. Feder: ${eq(`295 : 1,5 = ${Pt(pf)}`)}. Kleinstes: ${Pt(Math.min(pn, pf))}.`,
        `d) ${Math.min(pn, pf) >= pv ? 'p_vorh ist kleiner: Die Verbindung hält.' : 'p_vorh ist grösser: Die Verbindung hält nicht.'}`,
      ];
    },
  }),

  task({
    id: 'wn17', karte: 'pressung', stufe: 3, familie: 'umgekehrt', src: `${KREATIV} (nach ${RB181}, ${TB253})`,
    title: 'Wie lang muss die Passfeder sein?',
    gen: () => {
      for (;;) {
        const d1 = pick(D1), fe = feder(d1), fed = pick(FEDER_W), v = pick([1.5, 2]);
        const pz = pzul(RE[fed], v), ht = htrNabe(fe.h, fe.t1);
        const lZiel = pick(NENNLAENGEN.filter((x) => x >= Math.max(fe.lMin, 2 * fe.b) && x <= Math.min(fe.lMax, 2 * d1)));
        const Mt = Math.round(((lZiel - fe.b - rng(1, 6, 1)) * ht * pz * d1) / 2000 / 5) * 5;
        const lt = fu(Mt, d1) / (ht * pz), lErf = lt + fe.b;
        if (lt < 0.8 * fe.b || nennlaenge(lErf, fe) > fe.lMax) continue; // keine winzige tragende Länge
        return { d1, fed, v, Mt };
      }
    },
    draw: (p) => { const fe = feder(p.d1); return B.verbindung({ form: 'A', l: 'l = ?', ltr: 'l_tr = ?', h: `h = ${fe.h}`, t1: `t_1 = ${fmt(fe.t1)}`, d1: `d_1 = ${p.d1}`, Mt: `M_t = ${p.Mt} N·m` }); },
    text: (p) => `Eine Welle ${l(`d_1 = ${p.d1} mm`)} soll ${m(`M_t = ${p.Mt} N·m`)} über eine Passfeder Form A aus ${p.fed} (R_e = ${RE[p.fed]} N/mm²) übertragen. Sicherheit ${l(`v = ${fmt(p.v)}`)}, die Feder ist das schwächste Teil. a) Wie gross muss die tragende Länge ${l('l_tr')} mindestens sein? b) Welche Nennlänge ${l('l')} wählst du (Tabellenbuch S. 253)?`,
    asks: (p) => {
      const fe = feder(p.d1), lt = fu(p.Mt, p.d1) / (htrNabe(fe.h, fe.t1) * pzul(RE[p.fed], p.v));
      return [mmAsk('a) l_tr erf', lt, 2), ex('b) l gewählt', 'mm', nennlaenge(lt + fe.b, fe))];
    },
    fehler: (p) => {
      const fe = feder(p.d1), lt = fu(p.Mt, p.d1) / (htrNabe(fe.h, fe.t1) * pzul(RE[p.fed], p.v));
      const ohne = nennlaenge(Math.max(lt, fe.lMin), fe), richtig = nennlaenge(lt + fe.b, fe);
      return ohne !== richtig ? [{ ask: 1, v: ohne, msg: 'Form A: Die runden Enden tragen nicht. l = l_tr + b, dann aufrunden.' }] : [];
    },
    tipps: () => ['Formel umstellen: l_tr = F_u : (h_tr · p_zul).', 'p_zul = R_e : v, F_u = M_t · 2 : d_1, h_tr = h − t_1.', 'Form A: l = l_tr + b. Dann die nächste Nennlänge nach oben wählen.'],
    loesung: (p) => {
      const fe = feder(p.d1), F = fu(p.Mt, p.d1), ht = htrNabe(fe.h, fe.t1), pz = pzul(RE[p.fed], p.v), lt = F / (ht * pz), lw = nennlaenge(lt + fe.b, fe);
      return [
        `Tabelle: b = ${fe.b} mm, h = ${fe.h} mm, t_1 = ${fmt(fe.t1)} mm → h_tr = ${fmt(ht)} mm.`,
        eq(`F_u = ${p.Mt} N·m · 2 : ${fmt(p.d1 / 1000, 3)} m = ${N(F)}`),
        eq(`p_zul = ${RE[p.fed]} N/mm² : ${fmt(p.v)} = ${Pt(pz)}`),
        `a) ${eq(`l_tr = F_u : (h_tr · p_zul) = ${N(F)} : (${fmt(ht)} mm · ${fmt(pz, 1)} N/mm²) = ${fmt(lt, 1)} mm`)}`,
        `b) ${eq(`l = l_tr + b = ${fmt(lt + fe.b, 1)} mm`)} → Nennlänge ${lw} mm${lw === fe.lMin && lt + fe.b < fe.lMin ? ' (kleinste Länge dieser Feder)' : ''}.`,
      ];
    },
  }),

  task({
    id: 'wn18', karte: 'pressung', stufe: 3, familie: 'kette', src: `${RB182} Nr. 4`,
    title: 'Kupplung: von der Reibung zur Passfeder',
    gen: erst({ FN: 1250, mu: 0.62, D: 85, d1: 25 }, () => {
      for (;;) {
        const z = { FN: pick([1250, 1500, 2000, 2500, 3000]), mu: pick([0.3, 0.4, 0.5, 0.62]), D: pick([85, 100, 120, 140]), d1: pick([20, 25, 28, 30, 35]) }, fe = feder(z.d1);
        // Moment passend zur Welle: tragende Länge mindestens 0,8 · b (keine winzige Fläche)
        if (fu((z.mu * z.FN * z.D) / 2000, z.d1) / pzul(295, 1.5) / htrNabe(fe.h, fe.t1) >= 0.8 * fe.b) return z;
      }
    }),
    draw: (p) => B.verbindung({ form: 'A', l: 'l = ?', ltr: 'l_tr', d1: `d_1 = ${p.d1}`, Mt: 'M_R', Fu: 'F_u', titel: 'Kupplungswelle mit Passfeder' }),
    text: (p) => `Ein Lüfter wird über eine elektromagnetische Kupplung geschaltet. Der Belag drückt mit ${f(`F_N = ${N(p.FN)}`)}, Reibungszahl μ = ${fmt(p.mu, 2)}, mittlerer Reibdurchmesser ${l(`${p.D} mm`)}. Die Welle hat an der Nabe ${l(`d_1 = ${p.d1} mm`)}, die Passfeder ist aus E295. a) Reibungskraft ${f('F_R')}, b) Reibungsmoment ${m('M_R')}, c) Umfangskraft ${f('F_u')} am Fugendurchmesser, d) erforderliche Tragfläche bei 1,5-facher Sicherheit, e) Länge der Passfeder Form A (Nennlänge).`,
    asks: (p) => {
      const FR = p.mu * p.FN, MR = (FR * p.D) / 2000, F = fu(MR, p.d1), A = F / pzul(295, 1.5), fe = feder(p.d1);
      return [nAsk('a) F_R', FR), { k: 'b) M_R', unit: 'N·m', v: MR, d: 2 }, nAsk('c) F_u', F), mmAsk2('d) A_erf', A), ex('e) l', 'mm', nennlaenge(A / htrNabe(fe.h, fe.t1) + fe.b, fe))];
    },
    fehler: (p) => { const FR = p.mu * p.FN; return [{ ask: 1, v: (FR * p.D) / 1000, msg: 'Hebelarm ist der Radius: M_R = F_R · D : 2.' }]; },
    tipps: () => ['F_R = μ · F_N, M_R = F_R · r (r = halber Reibdurchmesser).', 'Das Reibmoment geht ganz durch die Passfeder: F_u = M_R · 2 : d_1.', 'A_erf = F_u : p_zul mit p_zul = 295 : 1,5. Dann l_tr = A : h_tr und l = l_tr + b, auf Nennlänge aufrunden.'],
    loesung: (p) => {
      const FR = p.mu * p.FN, MR = (FR * p.D) / 2000, F = fu(MR, p.d1), pz = pzul(295, 1.5), A = F / pz, fe = feder(p.d1), ht = htrNabe(fe.h, fe.t1), lt = A / ht;
      return [
        `a) ${eq(`F_R = μ · F_N = ${fmt(p.mu, 2)} · ${N(p.FN)} = ${N(FR)}`)}`,
        `b) ${eq(`M_R = F_R · D : 2 = ${N(FR)} · ${fmt(p.D / 2000, 4)} m = ${fmt(MR, 2)} N·m`)}`,
        `c) ${eq(`F_u = M_R · 2 : d_1 = ${fmt(MR, 2)} N·m · 2 : ${fmt(p.d1 / 1000, 3)} m = ${N(F)}`)}`,
        `d) ${eq(`p_zul = 295 : 1,5 = ${Pt(pz)}; A_erf = F_u : p_zul = ${fmt(A, 1)} mm²`)}`,
        `e) Passfeder ${fe.b} × ${fe.h}, h_tr = ${fe.h} − ${fmt(fe.t1)} = ${fmt(ht)} mm. ${eq(`l_tr = ${fmt(A, 2)} : ${fmt(ht)} = ${fmt(lt, 1)} mm`)}, l = l_tr + b = ${fmt(lt + fe.b, 1)} mm → ${nennlaenge(lt + fe.b, fe)} mm${lt + fe.b < fe.lMin ? ' (kleinste Länge dieser Feder)' : ''}.`,
      ];
    },
  }),

  task({
    id: 'wn19', karte: 'pressung', stufe: 3, familie: 'kette', src: `${RB289} Nr. 2`,
    title: 'Zahnrad: Teilkreis und Fugendurchmesser',
    gen: erst({ d1: 50, d: 80, l: 60, M: 600 }, () => {
      const d1 = pick([30, 35, 40, 45, 50, 55, 60]), fe = feder(d1);
      const l = pick(NENNLAENGEN.filter((x) => x >= Math.max(fe.lMin, 2 * fe.b) && x <= Math.min(fe.lMax, 1.5 * d1)));
      return { d1, d: d1 + pick([30, 40, 60, 80]), l, M: pick([150, 200, 300, 400, 500, 600]) };
    }),
    draw: (p) => B.verbindung({ form: 'A', l: `l = ${p.l}`, ltr: 'l_tr', b: 'b', h: 'h', t1: 't_1', t2: 't_2', d1: `d_1 = ${p.d1}`, Mt: `M = ${p.M} N·m`, Fu: 'F_p', titel: `Zahnrad (Teilkreis ⌀${p.d}) mit Passfeder` }),
    text: (p) => `Ein Zahnrad (Teilkreis ${l(`⌀${p.d} mm`)}) sitzt mit einer Passfeder DIN 6885-1 Form A, Länge ${l(`${p.l} mm`)}, auf der Welle ${l(`⌀${p.d1} mm`)}. Es wird mit ${m(`M = ${p.M} N·m`)} angetrieben. a) Passfeder b, h, t_1, t_2 aus der Tabelle. b) Umfangskraft ${f('F_u')} am Teilkreis. c) Kraft ${f('F_p')} auf die Passfeder. d) Flächenpressung zwischen Passfeder und Nut des Zahnrads.`,
    asks: (p) => { const fe = feder(p.d1), Fp = fu(p.M, p.d1); return [ex('a) b', 'mm', fe.b), ex('a) h', 'mm', fe.h), ex('a) t_1', 'mm', fe.t1), ex('a) t_2', 'mm', fe.t2), nAsk('b) F_u', fu(p.M, p.d)), nAsk('c) F_p', Fp), pAsk('d) p', pvorh(Fp, htrNabe(fe.h, fe.t1), ltr('A', p.l, fe.b)))]; },
    fehler: (p) => { const fe = feder(p.d1); return [{ ask: 5, v: fu(p.M, p.d), msg: 'Das ist die Kraft am Teilkreis. Die Passfeder sitzt am Wellendurchmesser d_1: F_p = M · 2 : d_1.' }, { ask: 6, v: pvorh(fu(p.M, p.d), htrNabe(fe.h, fe.t1), ltr('A', p.l, fe.b)), msg: 'Mit der Kraft an der Passfeder rechnen, nicht mit der am Teilkreis.' }]; },
    tipps: () => ['Gleiches Moment, verschiedene Radien: am Teilkreis kleine Kraft, an der Welle grosse Kraft.', 'F = M · 2 : d. Einmal mit dem Teilkreis, einmal mit d_1.', 'p = F_p : (h_tr · l_tr), h_tr = h − t_1, l_tr = l − b.'],
    loesung: (p) => {
      const fe = feder(p.d1), Fu = fu(p.M, p.d), Fp = fu(p.M, p.d1), ht = htrNabe(fe.h, fe.t1), lt = ltr('A', p.l, fe.b);
      return [
        `a) Welle über ${fe.von} bis ${fe.bis}: ${eq(`b = ${fe.b} mm, h = ${fe.h} mm, t_1 = ${fmt(fe.t1)} mm, t_2 = ${fmt(fe.t2)} mm`)}`,
        `b) ${eq(`F_u = M · 2 : d = ${p.M} N·m · 2 : ${fmt(p.d / 1000, 3)} m = ${N(Fu)}`)}`,
        `c) ${eq(`F_p = M · 2 : d_1 = ${p.M} N·m · 2 : ${fmt(p.d1 / 1000, 3)} m = ${N(Fp)}`)}`,
        `d) ${eq(`p = F_p : ((h − t_1) · (l − b)) = ${N(Fp)} : (${fmt(ht)} mm · ${lt} mm) = ${Pt(pvorh(Fp, ht, lt))}`)}`,
      ];
    },
  }),

  task({
    id: 'wn20', karte: 'pressung', stufe: 2, familie: 'waswaere', src: `${KREATIV} (Formel ${TB233})`,
    title: 'Was wäre wenn? Flächenpressung im Kopf',
    gen: () => ({ w: mische(5).slice(0, 3), o: [mische(4), mische(4), mische(4)] }),
    draw: () => B.verbindung({ form: 'B', l: 'l', ltr: 'l_tr', Mt: 'M_t', Fu: 'F_u', d1: 'd_1', titel: 'Passfeder Form B' }),
    text: () => `Eine Passfederverbindung ist gerechnet: ${eq('p_vorh = F_u : (h_tr · l_tr)')} mit ${eq('F_u = M_t · 2 : d_1')}. Wie ändert sich p_vorh? (Alles andere bleibt gleich.)`,
    asks: (p) => {
      const S: [string, string, string][] = [
        ['Das Drehmoment M_t wird doppelt so gross.', '× 2', 'F_u wird doppelt so gross, die Fläche bleibt: p × 2.'],
        ['Die tragende Länge l_tr wird doppelt so lang.', '× 0,5', 'Doppelte Fläche, gleiche Kraft: p halb so gross.'],
        ['Der Fugendurchmesser d_1 wird doppelt so gross (gleiche Feder).', '× 0,5', 'Grösserer Hebelarm: F_u halb so gross, p auch.'],
        ['M_t doppelt so gross und l_tr doppelt so lang.', '× 1', 'Kraft × 2, Fläche × 2: p bleibt gleich (× 1).'],
        ['M_t doppelt so gross und d_1 halb so gross (gleiche Feder).', '× 4', 'F_u = M_t · 2 : d_1 wird × 2 und noch einmal × 2: p × 4.'],
      ];
      const alle = ['× 2', '× 0,5', '× 4', '× 1'];
      return p.w.map((i, n) => wahl(`${'abc'[n]}) ${S[i][0]}`, p.o[n], S[i][1], alle.filter((x) => x !== S[i][1]).map((x) => [x, S[i][2]] as [string, string])));
    },
    tipps: () => ['p ist proportional zu F_u und umgekehrt proportional zur Fläche h_tr · l_tr.', 'F_u ist proportional zu M_t und umgekehrt proportional zu d_1.', 'Die Faktoren multiplizieren.'],
    loesung: () => ['M_t × 2 → p × 2. l_tr × 2 → p × 0,5. d_1 × 2 → F_u × 0,5 → p × 0,5.', 'M_t × 2 und l_tr × 2 → p × 1 (bleibt gleich). M_t × 2 und d_1 × 0,5 → p × 4.'],
  }),

  task({
    id: 'wn21', karte: 'pressung', stufe: 2, familie: 'schaetzen', src: `${RB181}, ${TB233}`,
    title: 'Wo ist die Passfederverbindung am schwächsten?',
    gen: () => {
      for (;;) {
        const w = mische(NABE.length), welle = NABE[w[0]], nabe = NABE[w[1]], fed = pick(FEDER_W);
        const re = [RE[welle], RE[nabe], RE[fed]], min = Math.min(...re);
        if (re.filter((x) => x === min).length === 1) return { d1: pick(D1), welle, nabe, fed, o: [mische(3), mische(3)] };
      }
    },
    draw: (p) => { const fe = feder(p.d1); return B.verbindung({ h: `h = ${fe.h}`, t1: `t_1 = ${fmt(fe.t1)}`, tragend: 'h − t_1', titel: 'Tragende Höhen' }); },
    text: (p) => { const fe = feder(p.d1); return `Passfeder ${fe.b} × ${fe.h} (t_1 = ${fmt(fe.t1)} mm) auf ${l(`d_1 = ${p.d1} mm`)}. Welle aus ${p.welle} (R_e ${RE[p.welle]}), Nabe aus ${p.nabe} (R_e ${RE[p.nabe]}), Passfeder aus ${p.fed} (R_e ${RE[p.fed]} N/mm²). a) Wo ist die tragende Fläche am kleinsten? b) Welches Teil hat das kleinste p_zul?`; },
    asks: (p) => {
      const t: [string, number][] = [['Welle', RE[p.welle]], ['Nabe', RE[p.nabe]], ['Passfeder', RE[p.fed]]];
      const min = Math.min(...t.map((x) => x[1]));
      const kl = t.filter((x) => x[1] === min).map((x) => x[0]);
      const richtig = kl.length === 1 ? kl[0] : kl.join(' und ');
      const falsch = (['Welle', 'Nabe', 'Passfeder'].filter((x) => !kl.includes(x))).map((x) => [x, `R_e = ${t.find((y) => y[0] === x)![1]} N/mm² ist nicht das kleinste.`] as [string, string]);
      if (kl.length > 1) falsch.push([kl[0], `${kl.join(' und ')} haben gleich kleines R_e. Beide zählen.`]);
      return [
        wahl('a) kleinste Tragfläche', p.o[0], 'in der Nabennut (h − t_1)', [['in der Wellennut (t_1)', 'In der Welle trägt t_1. Das ist mehr als h − t_1.'], ['an der Feder unten (h)', 'Die ganze Höhe h trägt nie. Die Feder steckt in zwei Nuten.']]),
        wahl('b) kleinstes p_zul', p.o[1], richtig, falsch.slice(0, 2)),
      ];
    },
    tipps: () => ['Vergleiche h − t_1 und t_1 aus der Tabelle.', 'p_zul = R_e : v. Gleiches v für alle Teile.', 'Gerechnet wird mit der kleinsten Tragfläche und dem kleinsten p_zul (Tabellenbuch S. 233).'],
    loesung: (p) => { const fe = feder(p.d1); return [`a) Nabe: h − t_1 = ${fe.h} − ${fmt(fe.t1)} = ${fmt(htrNabe(fe.h, fe.t1))} mm, Welle: t_1 = ${fmt(fe.t1)} mm. Die Nabennut ist die kritische Stelle (Rechenbuch S. 181).`, `b) Kleinstes R_e: ${Math.min(RE[p.welle], RE[p.nabe], RE[p.fed])} N/mm². Dieses Teil bestimmt p_zul.`]; },
  }),

  // ================= Karte stifte =================
  task({
    id: 'wn22', karte: 'stifte', stufe: 1, familie: 'bild', src: `${FK438}, ${TB249}`,
    title: 'Welcher Stift ist das?',
    gen: () => { const r = mische(4).map((i) => (['zylinder', 'kegel', 'kerb', 'spann'] as B.Stift[])[i]); const q = mische(4); return { r, a: q[0], b: q[1], o: [mische(4), mische(4)] }; },
    draw: (p) => B.stifte(p.r),
    text: (p) => `Das Bild zeigt vier Stifte A bis D. a) Welcher ist der ${B.STIFT_NAME[p.r[p.a]]}? b) Welcher ist der ${B.STIFT_NAME[p.r[p.b]]}?`,
    asks: (p) => [p.a, p.b].map((i, n) => wahl(`${'ab'[n]}) ${B.STIFT_NAME[p.r[i]]}`, p.o[n], String.fromCharCode(65 + i), [0, 1, 2, 3].filter((j) => j !== i).map((j) => [String.fromCharCode(65 + j), `${String.fromCharCode(65 + j)}: ${STIFT_WHY[p.r[j]]}`] as [string, string]))),
    tipps: () => ['Kegelstift: an einem Ende dicker.', 'Kerbstift: Längskerben. Spannstift: Schlitz über die ganze Länge.', 'Zylinderstift: glatt, mit Fasen.'],
    loesung: (p) => p.r.map((s, i) => `${String.fromCharCode(65 + i)}: ${STIFT_WHY[s]}`),
    loesungsbild: (p) => B.stifte(p.r, { namen: true }),
  }),

  task({
    id: 'wn23', karte: 'stifte', stufe: 1, familie: 'begruenden', src: `${FK438}, ${TB249}`,
    title: 'Stiftart und Zweck',
    gen: () => ({ i: Math.floor(Math.random() * 4), z: Math.floor(Math.random() * 3), o: [mische(4), mische(3)] }),
    draw: () => B.stifte(['zylinder', 'kegel', 'kerb', 'spann'], { namen: true }),
    text: (p) => `a) Welche Stiftart: «${STIFT_MERKMAL[p.i][0]}» b) Wozu dient der Stift: «${ZWECK[p.z][0]}»`,
    asks: (p) => {
      const art = STIFT_MERKMAL[p.i][1];
      return [
        wahl('a) Stiftart', p.o[0], B.STIFT_NAME[art], (['zylinder', 'kegel', 'kerb', 'spann'] as B.Stift[]).filter((x) => x !== art).map((x) => [B.STIFT_NAME[x], STIFT_WHY[x]] as [string, string])),
        wahl('b) Zweck', p.o[1], ZWECK[p.z][1], ZWECK.filter((_, j) => j !== p.z).map(([, n, w]) => [n, w] as [string, string])),
      ];
    },
    tipps: () => ['Kegelstift 1 : 50, Kerbstift mit Kerben, Spannstift geschlitzt, Zylinderstift m6/h8.', 'Passstift = Lage sichern. Befestigungsstift = verbinden. Abscherstift = Sollbruchstelle.', 'Fachkunde S. 438.'],
    loesung: (p) => [`a) ${STIFT_WHY[STIFT_MERKMAL[p.i][1]]}`, `b) ${ZWECK[p.z][1]}: ${ZWECK[p.z][2]}`],
  }),

  task({
    id: 'wn24', karte: 'stifte', stufe: 1, familie: 'rechnen', src: `${FK438}, Beispiel und Wiederholung Nr. 4`,
    title: 'Zylinderstift in geriebener Bohrung',
    gen: erst({ d: 6, w: 'm6' as 'm6' | 'h8', o: [[0, 1, 2]] }, () => ({ d: pick([4, 5, 6, 8, 10, 12, 16]), w: pick(['m6', 'h8'] as const), o: [mische(3)] })),
    draw: (p) => B.stiftLoch({ bohrung: `⌀${p.d} H7`, stift: `⌀${p.d} ${p.w}` }),
    text: (p) => `Zwei Platten mit Bohrungen ${l(`${p.d} H7`)} werden mit einem Zylinderstift ${l(`${p.d} ${p.w}`)} verbunden. Abmasse: ${abm(p.d, p.w)}. a) Höchstspiel ${l('P_SH')}, b) ${p.w === 'm6' ? `Höchstübermass ${l('P_ÜH')} (negativ)` : `Mindestspiel ${l('P_SM')}`}, c) Passungsart.`,
    asks: (p) => {
      const r = stiftPassung(p.d, p.w);
      return [
        mmAsk('a) P_SH', r.PSH, 3),
        p.w === 'm6' ? { k: 'b) P_ÜH', unit: 'mm', v: r.PUH, d: 3, neg: true } : wahl('b) P_SM', p.o[0], '0 µm', [['15 µm', 'G_uB − G_oW = 0: Bohrung und Stift dürfen genau gleich gross sein.'], ['−15 µm', 'h8 liegt ganz unter dem Nennmass. Es gibt kein Übermass.']]),
        wahl('c) Passungsart', p.o[0], p.w === 'm6' ? 'Übergangspassung' : 'Spielpassung', p.w === 'm6'
          ? [['Spielpassung', 'Es gibt auch Übermass (P_ÜH negativ). Also Übergang.'], ['Übermasspassung', 'Es gibt auch Spiel (P_SH positiv). Also Übergang.']]
          : [['Übergangspassung', 'Der Stift ist nie grösser als die Bohrung. Immer Spiel oder 0.'], ['Übermasspassung', 'Der Stift ist nie grösser als die Bohrung.']]),
      ];
    },
    tipps: () => ['Höchstmasse und Mindestmasse ausrechnen (Nennmass + Abmass).', 'P_SH = G_oB − G_uW. P_ÜH = G_uB − G_oW (negativ = Übermass).', 'Spiel und Übermass möglich = Übergangspassung.'],
    loesung: (p) => {
      const r = stiftPassung(p.d, p.w);
      return [
        `${eq(`G_oB = ${fmt(r.GoB, 3)} mm, G_uB = ${fmt(r.GuB, 3)} mm, G_oW = ${fmt(r.GoW, 3)} mm, G_uW = ${fmt(r.GuW, 3)} mm`)}`,
        `a) ${eq(`P_SH = G_oB − G_uW = ${fmt(r.GoB, 3)} − ${fmt(r.GuW, 3)} = ${fmt(r.PSH, 3)} mm`)}`,
        `b) ${eq(`G_uB − G_oW = ${fmt(r.GuB, 3)} − ${fmt(r.GoW, 3)} = ${fmt(r.PUH, 3)} mm`)}${p.w === 'm6' ? ' (Höchstübermass)' : ' (Mindestspiel 0)'}`,
        `c) ${p.w === 'm6' ? 'Übergangspassung: Je nach Istmass Spiel oder Übermass.' : 'Spielpassung.'}`,
      ];
    },
  }),

  task({
    id: 'wn25', karte: 'stifte', stufe: 2, familie: 'rechnen', src: `${FK439}, Beispiel`,
    title: 'Querstift: Mindestdurchmesser',
    gen: erst({ M: 65, dW: 40, fall: 'II' as Fall }, () => zufallQuerstift([15, 20, 30, 40, 50, 65, 80, 100, 120, 150], [25, 30, 35, 40, 45, 50])),
    draw: (p) => B.querstift({ dW: `d_W = ${p.dW}`, d: 'd = ?', M: `M = ${p.M} N·m`, F: 'F : 2', schnitte: true }),
    text: (p) => `Ein Zahnrad wird mit einem Zylinderstift auf einer Welle ${l(`d_W = ${p.dW} mm`)} befestigt. Drehmoment ${m(`M = ${p.M} N·m`)}, Belastung ${FALL_TEXT[p.fall]} (τ_a zul = ${TAU_ZUL[p.fall]} N/mm²), n = 2 Querschnitte. Berechne a) die Kraft ${f('F')} am Stift, b) den erforderlichen Querschnitt ${l('S_erf')} je Querschnitt, c) den Mindestdurchmesser ${l('d')}, d) den gewählten Normdurchmesser.`,
    asks: (p) => { const F = stiftKraft(p.M, p.dW), tz = TAU_ZUL[p.fall], d = dErf(F, tz, 2); return [nAsk('a) F', F), { k: 'b) S_erf', unit: 'mm²', v: F / (tz * 2), d: 1 }, mmAsk('c) d', d, 2), ex('d) d gewählt', 'mm', stiftWahl(d))]; },
    fehler: (p) => { const F = stiftKraft(p.M, p.dW), tz = TAU_ZUL[p.fall]; return [{ ask: 0, v: F / 2, msg: 'F = M : r = 2 · M : d_W.' }, { ask: 1, v: F / tz, msg: 'Zwei Querschnitte tragen: S = F : (τ_a zul · n).' }, { ask: 2, v: Math.sqrt(F / (tz * 2)), msg: 'd = √(4 · S : π), nicht √S.' }]; },
    tipps: () => ['F = 2 · M : d_W (M in N·mm einsetzen).', 'S_erf = F : (τ_a zul · n), n = 2.', 'd = √(4 · S : π), dann auf den nächsten Normdurchmesser aufrunden.'],
    loesung: (p) => {
      const F = stiftKraft(p.M, p.dW), tz = TAU_ZUL[p.fall], S = F / (tz * 2), d = dErf(F, tz, 2);
      return [
        `Belastungsfall ${p.fall} (${FALL_TEXT[p.fall]}): τ_a zul = ${tz} N/mm².`,
        `a) ${eq(`F = 2 · M : d_W = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.dW} mm = ${N(F)}`)}`,
        `b) ${eq(`S_erf = F : (τ_a zul · n) = ${N(F)} : (${tz} N/mm² · 2) = ${fmt(S, 1)} mm²`)}`,
        `c) ${eq(`d = √(4 · S : π) = √(4 · ${fmt(S, 1)} : π) = ${fmt(d, 2)} mm`)}`,
        `d) gewählt: ${stiftWahl(d)} mm.`,
      ];
    },
  }),

  task({
    id: 'wn26', karte: 'stifte', stufe: 2, familie: 'rechnen', src: `${RB289} Nr. 3`,
    title: 'Handrad mit Querstift',
    gen: erst({ F: 120, r: 60, dW: 12, d: 4, tz: 200, o: [[0, 1]] }, () => {
      for (;;) {
        const z = { F: pick([80, 100, 120, 150, 200, 250]), r: pick([50, 60, 80, 100, 125]), dW: pick([10, 12, 14, 16, 20]), d: pick([2, 2.5, 3, 4, 5, 6]), tz: pick([60, 80, 200]), o: [mische(2)] };
        const t = (z.F * z.r) / z.dW / kreis(z.d);
        if (querUeblich(z.d, z.dW) && t > 0.3 * z.tz && t < 1.7 * z.tz && Math.abs(t / z.tz - 1) > 0.03) return z;
      }
    }),
    draw: (p) => B.querstift({ dW: `⌀${p.dW}`, d: `⌀${p.d}`, F: 'F_s', schnitte: true, hand: { F: `F = ${p.F} N`, r: `${p.r}` } }),
    text: (p) => `Ein Handrad ist mit einem Querstift ${l(`⌀${p.d} mm`)} auf der Welle ${l(`⌀${p.dW} mm`)} befestigt. Am Griff (Radius ${l(`${p.r} mm`)}) wirkt ${f(`F = ${p.F} N`)}. a) Drehmoment M, b) Scherkraft ${f('F_s')} in jedem der zwei Querschnitte, c) Scherspannung τ_a, d) Reicht der Stift bei τ_a zul = ${p.tz} N/mm²?`,
    asks: (p) => { const M = p.F * p.r, Fs = M / p.dW, t = Fs / kreis(p.d); return [{ k: 'a) M', unit: 'N·mm', v: M, d: 0 }, nAsk('b) F_s', Fs), pAsk('c) τ_a', t), wahl('d) Reicht der Stift?', p.o[0], t <= p.tz ? 'Ja, τ_a ist kleiner als τ_a zul.' : 'Nein, τ_a ist grösser als τ_a zul.', [[t <= p.tz ? 'Nein, τ_a ist grösser als τ_a zul.' : 'Ja, τ_a ist kleiner als τ_a zul.', `τ_a = ${Pt(t)}, τ_a zul = ${p.tz} N/mm².`]])]; },
    fehler: (p) => { const M = p.F * p.r; return [{ ask: 1, v: (2 * M) / p.dW, msg: '2 · M : d_W ist die Summe beider Querschnitte. Jeder trägt die Hälfte: F_s = M : d_W.' }, { ask: 2, v: (2 * M) / p.dW / kreis(p.d), msg: 'Die Kraft verteilt sich auf 2 Querschnitte. τ_a = F : (2 · S).' }]; },
    tipps: () => ['M = F · r.', 'Die zwei Scherflächen liegen an der Wellenoberfläche, Abstand d_W. Kräftepaar: M = F_s · d_W.', 'τ_a = F_s : S, S = π · d² : 4.'],
    loesung: (p) => {
      const M = p.F * p.r, Fs = M / p.dW, S = kreis(p.d), t = Fs / S;
      return [
        `a) ${eq(`M = F · r = ${p.F} N · ${p.r} mm = ${fmt(M, 0)} N·mm`)}`,
        `b) ${eq(`F_s = M : d_W = ${fmt(M, 0)} N·mm : ${p.dW} mm = ${N(Fs)}`)} (gleich wie 2 · M : d_W = ${N(2 * Fs)} verteilt auf 2 Querschnitte)`,
        `c) ${eq(`τ_a = F_s : S = ${N(Fs)} : ${fmt(S, 2)} mm² = ${Pt(t)}`)}`,
        `d) ${t <= p.tz ? 'Reicht' : 'Reicht nicht'}: ${Pt(t)} ${t <= p.tz ? '≤' : '>'} ${p.tz} N/mm².`,
      ];
    },
  }),

  task({
    id: 'wn27', karte: 'stifte', stufe: 3, familie: 'umgekehrt', src: `${KREATIV} (nach ${FK439})`,
    title: 'Welches Moment hält der Stift?',
    gen: () => {
      for (;;) {
        const d = pick([4, 5, 6, 8, 10, 12]), dW = pick([20, 25, 30, 35, 40, 50]);
        if (querUeblich(d, dW)) return { d, dW, fall: pick(FAELLE) };
      }
    },
    draw: (p) => B.querstift({ dW: `d_W = ${p.dW}`, d: `d = ${p.d}`, M: 'M = ?', F: 'F : 2', schnitte: true }),
    text: (p) => `Ein Zylinderstift ${l(`d = ${p.d} mm`)} (ungehärtet) sitzt quer in Nabe und Welle ${l(`d_W = ${p.dW} mm`)}, n = 2 Querschnitte. Belastung ${FALL_TEXT[p.fall]}. a) Welches τ_a zul gilt? b) Welche Kraft ${f('F')} darf auf den Stift wirken? c) Welches Drehmoment ${m('M')} darf die Verbindung höchstens übertragen?`,
    asks: (p) => { const tz = TAU_ZUL[p.fall], F = tz * 2 * kreis(p.d); return [ex('a) τ_a zul', 'N/mm²', tz), nAsk('b) F', F), { k: 'c) M', unit: 'N·m', v: (F * p.dW) / 2000, d: 2 }]; },
    fehler: (p) => { const tz = TAU_ZUL[p.fall], F = tz * 2 * kreis(p.d); return [{ ask: 1, v: F / 2, msg: 'Zwei Querschnitte tragen: F = τ_a zul · n · S.' }, { ask: 2, v: (F * p.dW) / 1000, msg: 'Hebelarm ist der Radius: M = F · d_W : 2.' }]; },
    tipps: () => ['Fachkunde S. 439: ruhend 80, schwellend 60, wechselnd 40 N/mm².', 'F = τ_a zul · n · S, S = π · d² : 4.', 'M = F · d_W : 2 (in N·mm, dann durch 1000).'],
    loesung: (p) => {
      const tz = TAU_ZUL[p.fall], S = kreis(p.d), F = tz * 2 * S, M = (F * p.dW) / 2000;
      return [`a) ${FALL_TEXT[p.fall]} (Fall ${p.fall}): τ_a zul = ${tz} N/mm².`, `b) ${eq(`F = τ_a zul · n · S = ${tz} · 2 · ${fmt(S, 2)} mm² = ${N(F)}`)}`, `c) ${eq(`M = F · d_W : 2 = ${N(F)} · ${p.dW} mm : 2 = ${fmt(M * 1000, 0)} N·mm = ${fmt(M, 2)} N·m`)}`];
    },
  }),

  task({
    id: 'wn28', karte: 'stifte', stufe: 1, familie: 'schaetzen', src: `${MW('41')}, Aufgabe 2.3.7 (Verjüngung nach ${FK438})`,
    title: 'Kopfrechnen: Kegelstift 1 : 50',
    gen: erst({ d: 10, l: 40 }, () => ({ d: pick([3, 4, 5, 6, 8, 10, 12]), l: pick([20, 25, 30, 40, 50, 60, 80, 100]) })),
    draw: (p) => B.kegelstift({ d: `d = ${p.d}`, l: `l = ${p.l}`, D: 'D = ?' }),
    text: (p) => `Ohne Taschenrechner: Ein Kegelstift hat den Nenndurchmesser ${l(`d = ${p.d} mm`)} und die Länge ${l(`l = ${p.l} mm`)}. Die Verjüngung ist 1 : 50. Wie gross ist der Durchmesser am dicken Ende?`,
    asks: (p) => [mmAsk('D', kegelstiftGross(p.d, p.l), 2)],
    fehler: (p) => [
      { ask: 0, v: p.d - p.l / 50, msg: 'Der Nenndurchmesser ist der kleine Durchmesser. Das andere Ende ist dicker.' },
      { ask: 0, v: p.d + p.l / 100, msg: '1 : 50 gilt für den Durchmesser: l : 50, nicht l : 100.' },
    ],
    tipps: () => ['1 : 50 heisst: auf 50 mm Länge 1 mm mehr Durchmesser.', 'Der Nenndurchmesser ist der kleine Durchmesser.', 'D = d + l : 50'],
    loesung: (p) => [eq(`D = d + l : 50 = ${p.d} mm + ${p.l} mm : 50 = ${mmT(kegelstiftGross(p.d, p.l))}`), 'Beim Eintreiben verspannt sich der Kegelstift in der geriebenen Kegelbohrung.'],
  }),

  task({
    id: 'wn29', karte: 'stifte', stufe: 3, familie: 'fehler', src: `${KREATIV} (nach ${FK439})`,
    title: 'Fehler finden: Stiftdurchmesser',
    gen: () => ({ ...zufallQuerstift([20, 30, 40, 50, 65, 80, 100], [25, 30, 40, 50]), f: pick(['n', 'r', 'wurzel'] as const), o: [mische(4)] }),
    draw: (p) => B.querstift({ dW: `d_W = ${p.dW}`, d: 'd = ?', M: `M = ${p.M} N·m`, schnitte: true }),
    text: (p) => {
      const tz = TAU_ZUL[p.fall], F = stiftKraft(p.M, p.dW), F2 = p.f === 'r' ? F / 2 : F, n = p.f === 'n' ? 1 : 2, S = F2 / (tz * n);
      const d = p.f === 'wurzel' ? Math.sqrt(S) : Math.sqrt((4 * S) / Math.PI);
      const z1 = p.f === 'r' ? `F = M : d_W = ${fmt(p.M * 1000, 0)} N·mm : ${p.dW} mm = ${N(F2)}` : `F = 2 · M : d_W = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.dW} mm = ${N(F2)}`;
      const z2 = `S_erf = F : (τ_a zul · n) = ${N(F2)} : (${tz} N/mm² · ${n}) = ${fmt(S, 1)} mm²`;
      const z3 = p.f === 'wurzel' ? `d = √S = √${fmt(S, 1)} = ${fmt(d, 2)} mm` : `d = √(4 · S : π) = ${fmt(d, 2)} mm`;
      return `Leon rechnet einen Querstift (zwei Querschnitte) für ${m(`M = ${p.M} N·m`)} auf ${l(`d_W = ${p.dW} mm`)}, Belastung ${FALL_TEXT[p.fall]} (τ_a zul = ${tz} N/mm²):<br>Zeile 1: ${eq(z1)}<br>Zeile 2: ${eq(z2)}<br>Zeile 3: ${eq(z3)}<br>a) Wo steckt der Fehler? b) Wie gross ist der Mindestdurchmesser richtig?`;
    },
    asks: (p) => {
      const r = { r: 'Zeile 1: F mit d_W statt mit dem Radius', n: 'Zeile 2: nur ein Querschnitt gezählt', wurzel: 'Zeile 3: Kreisformel falsch umgestellt' };
      const alle = Object.keys(r) as ('r' | 'n' | 'wurzel')[];
      return [
        wahl('a) Fehler', p.o[0], r[p.f], [...alle.filter((x) => x !== p.f).map((x) => [r[x], 'Diese Zeile stimmt.'] as [string, string]), ['Kein Fehler, alles stimmt', 'Eine Zeile hat einen Fehler. Prüfe F = 2 · M : d_W, n = 2 und d = √(4 · S : π).']]),
        mmAsk('b) d', dErf(stiftKraft(p.M, p.dW), TAU_ZUL[p.fall], 2), 2),
      ];
    },
    fehler: (p) => {
      const tz = TAU_ZUL[p.fall], F = stiftKraft(p.M, p.dW);
      const v = p.f === 'r' ? dErf(F / 2, tz, 2) : p.f === 'n' ? dErf(F, tz, 1) : Math.sqrt(F / (tz * 2));
      return [{ ask: 1, v, msg: 'Das ist Leons falsches Resultat. Rechne mit der verbesserten Zeile weiter.' }];
    },
    tipps: () => ['F = M : r = 2 · M : d_W.', 'Querstift: n = 2 Querschnitte.', 'S = π · d² : 4 → d = √(4 · S : π).'],
    loesung: (p) => {
      const tz = TAU_ZUL[p.fall], F = stiftKraft(p.M, p.dW), S = F / (tz * 2), d = dErf(F, tz, 2);
      const was = { r: 'Zeile 1: Der Hebelarm ist der Radius. F = M : r = 2 · M : d_W.', n: 'Zeile 2: Der Querstift wird an zwei Stellen abgeschert: n = 2.', wurzel: 'Zeile 3: Aus S = π · d² : 4 folgt d = √(4 · S : π).' }[p.f];
      return [was, eq(`F = ${N(F)}, S_erf = ${fmt(S, 1)} mm², d = √(4 · ${fmt(S, 1)} : π) = ${fmt(d, 2)} mm`), `gewählt: ${stiftWahl(d)} mm`];
    },
  }),

  task({
    id: 'wn30', karte: 'stifte', stufe: 2, familie: 'rechnen', src: `${FK439}, Tabelle 1`,
    title: 'Flächenpressung in der Stiftbohrung',
    gen: () => ({ d: pick([5, 6, 8, 10, 12]), s: pick([8, 10, 12, 15, 20]), F: pick([2000, 3000, 4000, 5000, 6000, 8000]), w: pick(Object.keys(P_ZUL_BOHRUNG)), o: [mische(2)] }),
    draw: (p) => lasche({ s: `s = ${p.s}`, d: `d = ${p.d}`, F: `F = ${N(p.F)}`, namen: ['Lasche', p.w.length > 8 ? 'Platte' : p.w], titel: 'Stift in der Bohrung' }),
    text: (p) => `Ein Stift ${l(`d = ${p.d} mm`)} steckt in einer Platte aus ${p.w} mit der Dicke ${l(`s = ${p.s} mm`)}. Die Querkraft ist ${f(`F = ${N(p.F)}`)} (schwellend). a) Projizierte Fläche A = d · s, b) Flächenpressung p, c) Hält die Bohrung? p_zul für ${p.w}: ${P_ZUL_BOHRUNG[p.w]} N/mm².`,
    asks: (p) => { const A = p.d * p.s, pv = p.F / A; return [ex('a) A', 'mm²', A), pAsk('b) p', pv), ja('c) Hält die Bohrung?', p.o[0], pv <= P_ZUL_BOHRUNG[p.w], `p = ${Pt(pv)}, p_zul = ${P_ZUL_BOHRUNG[p.w]} N/mm².`)]; },
    fehler: (p) => [{ ask: 0, v: kreis(p.d), msg: 'Bei der Flächenpressung zählt die projizierte Fläche (Rechteck d · s), nicht der Kreis.' }, { ask: 1, v: p.F / kreis(p.d), msg: 'Das ist die Scherspannung. Flächenpressung: p = F : (d · s).' }],
    tipps: () => ['Die Bohrungswand drückt auf den halben Umfang. Man rechnet mit der Projektion: Rechteck d · s.', 'p = F : A.', 'Vergleiche mit p_zul aus Fachkunde S. 439, Tabelle 1.'],
    loesung: (p) => { const A = p.d * p.s, pv = p.F / A; return [`a) ${eq(`A = d · s = ${p.d} mm · ${p.s} mm = ${A} mm²`)}`, `b) ${eq(`p = F : A = ${N(p.F)} : ${A} mm² = ${Pt(pv)}`)}`, `c) ${pv <= P_ZUL_BOHRUNG[p.w] ? 'Ja' : 'Nein'}: ${Pt(pv)} ${pv <= P_ZUL_BOHRUNG[p.w] ? '≤' : '>'} ${P_ZUL_BOHRUNG[p.w]} N/mm².`]; },
  }),
  // ================= Machine World Kap. 2.3: Stifte (P58) =================
  task({
    id: 'wn31', karte: 'stifte', stufe: 1, familie: 'begruenden', src: `${MW('35')}, Aufgabe 2.3.1; ${TB249}`,
    title: 'Bezeichnung eines Zylinderstifts lesen',
    gen: erst({ i: 1, l: 32, o: [[0, 1, 2], [0, 1, 2]] }, () => ({ i: Math.floor(Math.random() * ZYL_BEZ.length), l: pick([16, 20, 24, 28, 32, 40, 50]), o: [mische(3), mische(3)] })),
    draw: (p) => B.stiftLoch({ bohrung: '⌀6 H7', stift: `⌀6 ${ZYL_BEZ[p.i].tol}` }),
    text: (p) => `Auf der Stückliste steht <b>${ZYL_BEZ[p.i].bez(p.l)}</b>. a) Welche Ausführung ist das? b) Welche Toleranzklasse hat der Durchmesser? c) Wie lang ist der Stift?`,
    asks: (p) => {
      const z = ZYL_BEZ[p.i];
      return [
        wahl('a) Ausführung', p.o[0], z.art, ZYL_BEZ.filter((x) => x.art !== z.art).map((x) => [x.art, `${x.norm} ist der Zylinderstift ${x.art}.`] as [string, string])),
        wahl('b) Toleranzklasse von d', p.o[1], z.tol, (['m6', 'h8', 'h11'] as const).filter((x) => x !== z.tol).map((x) => [x, z.tolWarum] as [string, string])),
        ex('c) l', 'mm', p.l),
      ];
    },
    tipps: () => ['Die Normnummer sagt die Ausführung: ISO 2338 ungehärtet, ISO 8734 gehärtet, ISO 8735 gehärtet mit Innengewinde.', 'Bei ISO 2338 steht die Toleranzklasse in der Bezeichnung (m6 oder h8). Gehärtete Stifte haben m6.', 'Aufbau: Benennung, Norm, d × l, Form, Werkstoff (Tabellenbuch S. 248).'],
    loesung: (p) => {
      const z = ZYL_BEZ[p.i];
      return [`a) ${z.norm}: Zylinderstift ${z.art}.`, `b) ${z.tol}. ${z.tolWarum}`, `c) l = ${p.l} mm.`, 'Machine World nennt für Zylinderstifte die Toleranzklassen h11, h8, h6 und m6. Das Tabellenbuch (S. 249) führt ISO 2338 in m6 und h8, ISO 8734 in m6. Gerechnet und abgefragt wird nach dem Tabellenbuch.'];
    },
  }),

  task({
    id: 'wn32', karte: 'stifte', stufe: 2, familie: 'begruenden', src: `${MW('35–40')}, Aufgabe 2.3.5`,
    title: 'Stiftverbindungen beurteilen',
    gen: () => ({ w: mische(BEURTEILEN.length).slice(0, 2), r: pick(['zyl', 'kgl', 'kerb', 'spann'] as StiftK[]), o: [mische(5), mische(5), mische(2)] }),
    draw: () => B.stifte(['zylinder', 'kegel', 'kerb', 'spann'], { namen: true }),
    text: (p) => `Beurteile die Stiftverbindungen. Zu welchem Element passt die Aussage? a) «${BEURTEILEN[p.w[0]][0]}» b) «${BEURTEILEN[p.w[1]][0]}» c) Ist eine Verbindung mit ${STIFT_K[p.r]} rüttelfest?`,
    asks: (p) => [
      ...p.w.map((i, n) => {
        const [, r, warum] = BEURTEILEN[i];
        return wahl(`${'ab'[n]}) ${BEURTEILEN[i][0]}`, p.o[n], STIFT_K[r], (Object.keys(STIFT_K) as StiftK[]).filter((x) => x !== r).map((x) => [STIFT_K[x], warum] as [string, string]));
      }),
      wahl(`c) ${STIFT_K[p.r]} rüttelfest?`, p.o[2], RUETTEL[p.r] ? 'Ja, rüttelfest' : 'Nein, nicht rüttelfest', [[RUETTEL[p.r] ? 'Nein, nicht rüttelfest' : 'Ja, rüttelfest', 'Rüttelfest sind Kerbstift und Spannstift: Sie sitzen federnd oder verformt in der Bohrung. Zylinder- und Kegelstift sind nicht rüttelfest.']]),
    ],
    tipps: () => ['Zylinder- und Kegelstift: Bohrung ausreiben, nicht rüttelfest. Kerb- und Spannstift: nur bohren, rüttelfest.', 'Kegelstift: leicht lösbar, Lochaufweitung wird bei häufigem Ein- und Ausbau ausgeglichen. Spannstift: Federstahl, mehrfach verwendbar.', 'Bolzen: kurze Achse für bewegliche Verbindungen, kein Drehmoment, axial sichern.'],
    loesung: (p) => [...p.w.map((i, n) => `${'ab'[n]}) ${STIFT_K[BEURTEILEN[i][1]]}: ${BEURTEILEN[i][2]}`), `c) ${STIFT_K[p.r]}: ${RUETTEL[p.r] ? 'rüttelfest' : 'nicht rüttelfest'} (Machine World S. 35–38).`],
  }),

  task({
    id: 'wn33', karte: 'stifte', stufe: 1, familie: 'begruenden', src: `${MW('34')}, Aufgabe 2.3.8`,
    title: 'Passstift, Befestigungsstift, Sicherungselement oder Bauelement?',
    gen: () => ({ i: Math.floor(Math.random() * VERWENDUNG.length), o: [mische(4), mische(3)] }),
    draw: (p) => B.stifte(['zylinder', 'kerb', 'kegel', 'spann'], { namen: true, hervor: VERWENDUNG[p.i][3] }),
    text: (p) => `${VERWENDUNG[p.i][0]} a) Wozu dient der Stift hier? b) Zwei Passstifte an einem Gehäusedeckel werden unsymmetrisch angeordnet. Warum?`,
    asks: (p) => {
      const [, r, warum] = VERWENDUNG[p.i];
      return [
        wahl('a) Verwendung', p.o[0], r, KATEGORIE.filter((k) => k !== r).map((k) => [k, `${KAT_WHY[k]} Hier: ${warum}`] as [string, string])),
        wahl('b) unsymmetrisch', p.o[1], 'Der Deckel passt nur in einer Lage.', [['Die Stifte tragen so mehr Kraft.', 'Die Kraft ändert sich nicht. Die Anordnung verhindert eine falsche Montage.'], ['Die Bohrungen lassen sich so leichter reiben.', 'Das Reiben ist gleich. Unsymmetrisch heisst: nur eine Einbaulage möglich.']]),
      ];
    },
    tipps: () => ['Passstift: sichert die genaue Lage. Befestigungsstift: verbindet Teile.', 'Sicherungselement (Abscherstift): schert bei Überlast ab. Bauelement: der Stift ist selbst ein Bauteil, z. B. Federhalter.', 'Unsymmetrisch angeordnete Passstifte: lagerichtige Montage.'],
    loesung: (p) => [`a) ${VERWENDUNG[p.i][1]}: ${VERWENDUNG[p.i][2]}`, 'b) Unsymmetrisch angeordnete Passstifte erlauben nur eine Einbaulage (lagerichtige Montage, Machine World S. 34).'],
  }),

  task({
    id: 'wn34', karte: 'stifte', stufe: 2, familie: 'waswaere', src: `${MW('35–36, 40')}, Aufgabe 2.3.3`,
    title: 'Zylinderstift im Sackloch: Was ist das Problem?',
    gen: () => ({ o: [mische(4), mische(4), mische(3)] }),
    draw: () => B.sackloch({ art: 'problem' }),
    text: () => 'Ein Zylinderstift wird in eine geriebene Bohrung gepresst. Die Bohrung in der Grundplatte ist ein Sackloch. a) Welches Problem entsteht? b) Wie löst du es? c) Wie tief soll ein Zylinderstift ⌀d ungefähr in jeder Bohrung stecken?',
    asks: (p) => [
      wahl('a) Problem', p.o[0], 'Die Luft kann nicht entweichen. Der Stift lässt sich nicht austreiben.', [['Der Stift kann im Sackloch nicht ausgerichtet werden.', 'Der Stift richtet sich in der geriebenen Bohrung von selbst aus. Das Problem ist die eingeschlossene Luft und die Demontage.'], ['Das Sackloch lässt sich nicht bohren und nicht reiben.', 'Ein Sackloch lässt sich bohren und reiben. Das Problem: Luft und Demontage.'], ['Der Stift wird im Sackloch auf Biegung belastet.', 'Die Belastung ist gleich. Das Problem: Luft und Demontage.']]),
      wahl('b) Lösung', p.o[1], 'Durchgangsloch oder Zylinderstift mit Innengewinde', [['Stift mit kleinerer Toleranzklasse h11 wählen', 'Ein loser Stift sichert die Lage nicht mehr genau. Besser: Durchgangsloch oder Stift mit Innengewinde.'], ['Sackloch tiefer bohren', 'Die Luft bleibt eingeschlossen, und austreiben geht immer noch nicht.'], ['Stift vor dem Einpressen kühlen', 'Das hilft beim Fügen, nicht beim Lösen.']]),
      wahl('c) Länge im Loch', p.o[2], 'etwa d', [['etwa d : 2', 'Zu kurz: Der Stift kippt. Machine World: Länge in der Bohrung etwa gleich dem Durchmesser.'], ['etwa 3 · d', 'Unnötig lang: mehr Reibarbeit beim Reiben. Etwa d genügt.']]),
    ],
    tipps: () => ['Was passiert mit der Luft unter dem Stift?', 'Für die Demontage braucht ein Zylinderstift ein Durchgangsloch. Ausnahme: Zylinderstift mit Innengewinde (zum Abziehen).', 'Machine World: Länge des Stiftes in der Bohrung etwa gleich dem Durchmesser.'],
    loesung: () => [
      'a) Die Luft im Sackloch wird zusammengepresst und kann nicht entweichen. Ausbauen geht nicht, denn von unten kommt man nicht an den Stift.',
      'b) Durchgangsloch (von unten austreiben) oder Zylinderstift mit Innengewinde (mit einer Schraube abziehen). Auch eine Entlüftung (Längsrille) hilft beim Einpressen.',
      'c) Etwa d tief in jeder Bohrung. Oft wird eine Seite eingepresst und die andere mit Spiel gefügt: So geht der Stift bei der Wartung nicht verloren.',
    ],
    loesungsbild: () => B.sackloch({ art: 'innen' }),
  }),

  task({
    id: 'wn35', karte: 'stifte', stufe: 1, familie: 'rechnen', src: `${MW('36 und 42')}, Aufgabe 2.3.9`,
    title: 'Wirksame Querschnittsfläche S',
    gen: erst({ d: 6, l: 80, n: 2 as 1 | 2 }, () => ({ d: pick([3, 4, 5, 6, 8, 10, 12]), l: pick([20, 30, 40, 60, 80]), n: pick([1, 2] as const) })),
    // Hebel auf der Welle: Stirnansicht mit Querstift. Zwei Platten: Seitenansicht. Scherflächen zeigt erst die Erklärung.
    draw: (p) => (p.n === 2 ? B.querstift({ d: `d = ${p.d}`, M: 'M', titel: 'Hebel mit Querstift auf der Welle' }) : scherBild({ schnitte: 1, d: `d = ${p.d}`, F: 'F', titel: 'zwei Platten mit Stift' })),
    text: (p) => `${p.n === 2 ? `Ein Hebel ist mit einem <b>Zylinderstift ISO 2338-${p.d}×${p.l}-St</b> quer auf seiner Welle befestigt.` : `Zwei aufeinanderliegende Platten sind mit einem <b>Zylinderstift ISO 2338-${p.d}×${p.l}-St</b> verbunden.`} Wie gross ist die wirksame Querschnittsfläche ${l('S')}, die für die Kraftübertragung genutzt wird?`,
    asks: (p) => [mmAsk2('S', scherflaeche(p.d, p.n))],
    fehler: (p) => [
      ...(p.n === 2 ? [{ ask: 0, v: kreis(p.d), msg: 'Ein Querstift wird an zwei Stellen abgeschert (zweischnittig): S = 2 · π · d² : 4.' }] : [{ ask: 0, v: 2 * kreis(p.d), msg: 'Zwei Platten: Der Stift wird nur an einer Stelle abgeschert (einschnittig).' }]),
      { ask: 0, v: p.d * p.l, msg: 'd · l ist die projizierte Fläche für die Flächenpressung. Für die Abscherung zählt der Kreisquerschnitt.' },
    ],
    tipps: (p) => ['Zähle die Trennfugen, durch die der Stift geht.', p.n === 2 ? 'Querstift durch Nabe und Welle: zwei Fugen, also zweischnittig.' : 'Zwei Platten: eine Fuge, also einschnittig.', 'S = n · π · d² : 4. Die Länge l spielt keine Rolle.'],
    loesung: (p) => [`${p.n === 2 ? 'Zweischnittig' : 'Einschnittig'}: n = ${p.n}.`, eq(`S = n · π · d² : 4 = ${p.n} · π · (${p.d} mm)² : 4 = ${fmt(scherflaeche(p.d, p.n), 2)} mm²`), 'Die Länge l braucht man für die Flächenpressung in der Bohrung (projizierte Fläche d × Länge), nicht für die Abscherung.'],
  }),

  task({
    id: 'wn36', karte: 'stifte', stufe: 2, familie: 'schaetzen', src: `${MW('38')}; ${TB249}`,
    title: 'Spannstift: Wanddicke leicht oder schwer',
    gen: () => ({ d: pick([4, 5, 6, 8, 10, 12, 16, 20]), schwer: Math.random() < 0.5, o: [mische(3)] }),
    draw: () => B.stifte(['spann', 'zylinder', 'kerb', 'kegel'], { namen: true, hervor: 0 }),
    text: (p) => `Ein Spannstift ${l(`d = ${p.d} mm`)} in ${p.schwer ? 'schwerer Ausführung (ISO 8752)' : 'leichter Ausführung (ISO 13337)'}. a) Schätze die Wanddicke ${l('s')} mit der Faustregel aus Machine World. b) Lies ${l('s')} im Tabellenbuch ab. c) Wie wird die Aufnahmebohrung gefertigt?`,
    asks: (p) => [mmAsk('a) s (Faustregel)', (p.schwer ? 0.2 : 0.1) * p.d, 2), exaktNum({ k: 'b) s (Tabellenbuch)', unit: 'mm', v: SPANN_S[p.d][p.schwer ? 'schwer' : 'leicht'], d: 2 }),
      wahl('c) Bohrung', p.o[0], `nur gebohrt, ⌀${p.d} H12`, [[`gerieben, ⌀${p.d} H7`, 'Ausreiben ist beim Spannstift nicht nötig. Die Bohrung hat H12.'], [`gebohrt, ⌀${fmt(p.d - 0.2 * p.d)} mm`, 'Die Bohrung hat den Nenndurchmesser d (H12). Der Stift federt beim Einpressen zusammen.']])],
    tipps: () => ['Machine World: leichte Ausführung Wanddicke 0,1 · d, schwere 0,2 · d.', 'Tabellenbuch S. 249: Zeile s ISO 8752 (schwer) bzw. ISO 13337 (leicht).', 'Spannstift: kein Ausreiben, Bohrung H12 = Nenndurchmesser.'],
    loesung: (p) => {
      const tb = SPANN_S[p.d][p.schwer ? 'schwer' : 'leicht'];
      return [`a) ${eq(`s ≈ ${p.schwer ? '0,2' : '0,1'} · d = ${p.schwer ? '0,2' : '0,1'} · ${p.d} mm = ${fmt((p.schwer ? 0.2 : 0.1) * p.d, 2)} mm`)} (Faustregel Machine World)`, `b) Tabellenbuch: s = ${fmt(tb, 2)} mm.`, `c) Nur bohren: ⌀${p.d} H12.`, 'Hinweis: Die Faustregel ist eine Näherung. Gerechnet und abgefragt wird mit dem Wert aus dem Tabellenbuch.'];
    },
  }),

  // ================= Machine World Kap. 2.3.6: Bolzen (P58) =================
  task({
    id: 'wn37', karte: 'bolzen', stufe: 1, familie: 'begruenden', src: `${MW('39')}; ${TB250}`,
    title: 'Bolzen: Eigenschaften',
    gen: () => ({ o: [mische(3), mische(4), mische(4), mische(3)] }),
    draw: () => B.bolzenVerbindung({ namen: true }),
    text: () => 'Ein Bolzen verbindet Gabel und Lasche eines Gelenks. a) Was überträgt ein Bolzen nicht? b) Welche Toleranzklasse hat ein Bolzen meist? c) Welche Toleranzen empfiehlt Machine World für die Bohrung? d) Warum braucht es einen Splint?',
    asks: (p) => [
      wahl('a) überträgt nicht', p.o[0], 'ein Drehmoment', [['eine Querkraft', 'Querkräfte überträgt der Bolzen: Er wird auf Abscherung und Biegung belastet.'], ['eine Gelenkbewegung', 'Das Gelenk soll beweglich sein. Ein Bolzen ist eine kurze Achse: kein Drehmoment.']]),
      wahl('b) Bolzen', p.o[1], 'h11', [['m6', 'm6 haben Passstifte. Bolzen: meist h11.'], ['P9', 'P9 ist die Nutbreite für Passfedern.'], ['H7', 'H7 ist eine Bohrungstoleranz.']]),
      wahl('c) Bohrung', p.o[2], 'H11, H8 oder D10', [['P9 oder N9', 'Das sind Toleranzen für Passfedernuten.'], ['H12', 'H12 hat die Bohrung für Spannstifte.'], ['m6 oder h8', 'Das sind Toleranzen von Stiften (Wellen), nicht von Bohrungen.']]),
      wahl('d) Splint', p.o[3], 'Der Bolzen muss axial gesichert werden.', [['Der Splint überträgt das Drehmoment.', 'Ein Bolzen überträgt kein Drehmoment. Der Splint sichert ihn axial.'], ['Der Splint zentriert die Lasche.', 'Zentriert wird durch Bolzen und Bohrung. Der Splint verhindert, dass der Bolzen herauswandert.']]),
    ],
    tipps: () => ['Bolzen sind kurze «Achsen» zum beweglichen Verbinden.', 'Bolzen meist h11. Bohrung H11, H8 oder D10: Spiel, damit das Gelenk dreht.', 'Bolzen müssen axial gesichert werden (Splint, Sicherungsring).'],
    loesung: () => ['a) Kein Drehmoment: Ein Bolzen ist eine kurze Achse. Er wird auf Abscherung, Biegung und Flächenpressung belastet.', 'b) Bolzen meist h11 (Tabellenbuch S. 250: d h11).', 'c) Bohrung H11, H8 oder D10: immer Spiel, damit sich das Gelenk bewegt.', 'd) Axiale Sicherung, z. B. mit Scheibe und Splint.'],
  }),

  task({
    id: 'wn38', karte: 'bolzen', stufe: 1, familie: 'bild', src: `${MW('41')}, Aufgabe 2.3.6; Tabellenbuch S. 247`,
    title: 'Bolzenverbindung: Was fehlt?',
    gen: () => ({ f: pick(['scheibe', 'splint', 'nichts'] as const), o: [mische(3), mische(3)] }),
    draw: (p) => B.bolzenVerbindung({ fehlt: p.f === 'nichts' ? undefined : p.f }),
    text: () => 'Das Bild zeigt eine Bolzenverbindung (Gelenk) im Schnitt. a) Fehlt ein Teil? b) Wo sitzt die Scheibe ISO 8738 für Bolzen?',
    asks: (p) => {
      const n = { scheibe: 'Die Scheibe fehlt.', splint: 'Der Splint fehlt.', nichts: 'Nichts fehlt.' } as const;
      const w = { scheibe: 'Zwischen Gabel und Splint fehlt die Scheibe.', splint: 'Im Splintloch steckt kein Splint: Der Bolzen ist nicht gesichert.', nichts: 'Bolzen mit Kopf, Scheibe und Splint sind da.' } as const;
      return [
        wahl('a) Fehlt ein Teil?', p.o[0], n[p.f], (['scheibe', 'splint', 'nichts'] as const).filter((x) => x !== p.f).map((x) => [n[x], w[p.f]] as [string, string])),
        wahl('b) Scheibe', p.o[1], 'nur auf der Splintseite', [['nur unter dem Bolzenkopf', 'Der Kopf hat eine grosse Auflage. Die Scheibe gehört auf die Splintseite (Tabellenbuch S. 247).'], ['auf beiden Seiten', 'Tabellenbuch S. 247: Scheibe für Bolzen nur auf der Splintseite.']]),
      ];
    },
    tipps: () => ['Zähle die Teile: Bolzen mit Kopf, Gabel, Lasche, Scheibe, Splint.', 'Der Splint steckt im Splintloch und sichert den Bolzen axial.', 'Tabellenbuch S. 247: Scheiben für Bolzen ISO 2340/2341 nur auf der Splintseite.'],
    loesung: (p) => [{ scheibe: 'a) Die Scheibe fehlt.', splint: 'a) Der Splint fehlt. Ohne Splint wandert der Bolzen heraus.', nichts: 'a) Nichts fehlt.' }[p.f], 'b) Die Scheibe ISO 8738 sitzt nur auf der Splintseite, zwischen Gabel und Splint.', 'Machine World Aufgabe 2.3.6: Bolzen ISO 2341-B-16×70-St, Scheibe ISO 8738-16-160 HV, Splint ISO 1234-4×40-St.'],
    loesungsbild: () => B.bolzenVerbindung({ namen: true }),
  }),

  task({
    id: 'wn39', karte: 'bolzen', stufe: 2, familie: 'rechnen', src: `${TB250}; ${MW('41')}, Aufgabe 2.3.6`,
    title: 'Bolzen mit Kopf aus der Tabelle',
    gen: erst({ d: 16, l: 70 }, () => { const z = pick(BOLZEN.filter((x) => x.d >= 6)); return { d: z.d, l: pick([40, 50, 60, 70, 80, 100].filter((x) => x >= z.lVon && x <= z.lBis)) }; }),
    draw: () => B.bolzenMasse({ kopf: true, d: 'd', d1: '⌀d₁', dk: 'd_k', k: 'k', le: 'l_e', l: 'l' }),
    text: (p) => `Für ein Gelenk ist der <b>Bolzen ISO 2341-B-${p.d}×${p.l}-St</b> vorgesehen. Lies im Tabellenbuch a) den Splintloch-Durchmesser ${l('d₁')}, b) den Kopfdurchmesser ${l('d_k')}, c) die Kopfhöhe ${l('k')} und d) den Abstand ${l('l_e')} der Splintloch-Mitte vom Bolzenende.`,
    asks: (p) => { const z = bolzen(p.d); return [ex('a) d₁', 'mm', z.d1), ex('b) d_k', 'mm', z.dk), ex('c) k', 'mm', z.k), ex('d) l_e', 'mm', z.le)]; },
    tipps: (p) => ['Tabellenbuch S. 250: Bolzen ohne Kopf und mit Kopf (ISO 2340, ISO 2341).', `Spalte d = ${p.d} mm.`, 'Der Splint hat als Nenngrösse den Splintloch-Durchmesser d₁.'],
    loesung: (p) => { const z = bolzen(p.d); return [`Spalte d = ${p.d} mm (h11):`, eq(`d₁ = ${fmt(z.d1)} mm, d_k = ${z.dk} mm, k = ${fmt(z.k)} mm, l_e = ${fmt(z.le)} mm`), `Passender Splint: Splint ISO 1234-${fmt(z.d1)} × … (Länge nach Klemmlänge). Form B = mit Splintloch.`]; },
  }),

  task({
    id: 'wn40', karte: 'bolzen', stufe: 2, familie: 'begruenden', src: `${MW('39')}, Aufgabe 2.3.2; ${TB250}`,
    title: 'Normbezeichnung eines Bolzens lesen',
    gen: () => ({ kopf: Math.random() < 0.5, form: pick(['A', 'B'] as const), d: pick([8, 10, 12, 16, 20]), l: pick([40, 50, 60, 80]), o: [mische(3), mische(3), mische(3)] }),
    draw: () => scherBild({ schnitte: 2, d: 'd', F: 'F', titel: 'Gabelkopf mit Bolzen' }),
    text: (p) => `<b>Bolzen ISO ${p.kopf ? 2341 : 2340}-${p.form}-${p.d}×${p.l}-St</b>. a) Hat der Bolzen einen Kopf? b) Was bedeutet Form ${p.form}? c) Was bedeutet «St»?`,
    asks: (p) => [
      wahl('a) Kopf', p.o[0], p.kopf ? 'mit Kopf (ISO 2341)' : 'ohne Kopf (ISO 2340)', [[p.kopf ? 'ohne Kopf (ISO 2340)' : 'mit Kopf (ISO 2341)', 'ISO 2340 = ohne Kopf, ISO 2341 = mit Kopf.'], ['mit Gewindezapfen (DIN 1445)', 'Der Bolzen mit Gewindezapfen hat eine eigene Norm (DIN 1445).']]),
      wahl(`b) Form ${p.form}`, p.o[1], p.form === 'B' ? 'mit Splintloch' : 'ohne Splintloch', [[p.form === 'B' ? 'ohne Splintloch' : 'mit Splintloch', 'Form A ohne, Form B mit Splintloch.'], ['mit Innengewinde', 'Die Form sagt nur, ob ein Splintloch da ist.']]),
      wahl('c) St', p.o[2], 'Automatenstahl', [['nichtrostender Stahl', 'Nichtrostend wäre A1 oder C1.'], ['Stahlguss', 'St steht bei Bolzen für Automatenstahl (Tabellenbuch S. 250).']]),
    ],
    tipps: () => ['ISO 2340: ohne Kopf, ISO 2341: mit Kopf.', 'Form A ohne Splintloch, Form B mit Splintloch (beim Bolzen ohne Kopf zwei Löcher).', 'St = Automatenstahl.'],
    loesung: (p) => [`a) ISO ${p.kopf ? '2341: mit Kopf' : '2340: ohne Kopf'}.`, `b) Form ${p.form}: ${p.form === 'B' ? `mit Splintloch${p.kopf ? '' : 'en (an beiden Enden)'}` : 'ohne Splintloch'}.`, `c) St = Automatenstahl. d = ${p.d} mm (h11), l = ${p.l} mm.`],
  }),

  // ================= Machine World Kap. 2.4: Welle-Nabe-Verbindungen (P58) =================
  task({
    id: 'wn41', karte: 'passfeder', stufe: 2, familie: 'begruenden', src: `${MW('45')}, Aufgabe 2.4.10; Normen-Auszug Tab. 277/3; ${TB253}`,
    title: 'Passungscharakter: lose, leicht oder fest?',
    gen: () => ({ i: Math.floor(Math.random() * SITZ.length), o: [mische(3), mische(3)] }),
    draw: () => B.verbindung({ b: 'b', titel: 'Nutbreite b in Welle und Nabe' }),
    text: (p) => `${SITZ[p.i].fall} a) Welchen Passungscharakter wählst du? b) Welche Toleranzen bekommen die Nutbreiten (Welle / Nabe) nach Machine World?`,
    asks: (p) => {
      const z = SITZ[p.i];
      return [
        wahl('a) Passungscharakter', p.o[0], z.name, SITZ.filter((x) => x !== z).map((x) => [x.name, `${x.name}: ${x.wozu}`] as [string, string])),
        wahl('b) Welle / Nabe', p.o[1], z.tol, SITZ.filter((x) => x !== z).map((x) => [x.tol, `${x.tol} gehört zum ${x.name}.`] as [string, string])),
      ];
    },
    tipps: () => ['Machine World: Gleitsitz (lose), Übergangssitz (leicht), Festsitz (fest).', 'Verschiebbare Nabe = lose. Lange Welle, Nabe leicht montieren = leicht. Nabe auf dem Wellenende = fest.', 'Gleitsitz H9/H9, Übergangssitz N9/JS9, Festsitz P9/P9 (auch Normen-Auszug Tab. 277/3).'],
    loesung: (p) => [
      `a) ${SITZ[p.i].name}: ${SITZ[p.i].wozu}`,
      `b) Nutbreite Welle / Nabe: ${SITZ[p.i].tol}.`,
      'Hinweis Bücher: Normen-Auszug (Tabelle 277/3: lose, leichte, feste Verbindung) und Machine World haben dieselben drei Passungen. Das Tabellenbuch (S. 253) nennt nur den festen Sitz P9/P9 (wechselnde Belastung) und den leichten Sitz N9/JS9 (leicht montierbar). Für Normen und Begriffe gilt der Normen-Auszug.',
    ],
  }),

  task({
    id: 'wn42', karte: 'passfeder', stufe: 1, familie: 'bild', src: `${MW('45')}, Aufgabe 2.4.1; ${NA277}`,
    title: 'Passfeder: Bezeichnung, Halteschraube, Scheibenfeder',
    gen: erst({ b: 20, h: 12, l: 80, o: [[0, 1, 2], [0, 1, 2], [0, 1, 2]] }, () => { const fe = pick(PASSFEDERN_MW); return { ...fe, l: pick([40, 50, 63, 80, 100]), o: [mische(3), mische(3), mische(3)] }; }),
    draw: () => B.formen(['A', 'B', 'C'], {}),
    text: (p) => `<b>Passfeder DIN 6885-A ${p.b}×${p.h}×${p.l}</b>. a) Was bedeutet die Zahl ${p.h}? b) Wozu haben die Formen C und D eine Halteschraube? c) Warum nimmt man statt der Passfeder oft eine Scheibenfeder DIN 6888?`,
    asks: (p) => [
      wahl(`a) ${p.h}`, p.o[0], `Höhe h = ${p.h} mm`, [[`Breite b = ${p.h} mm`, `Die Reihenfolge ist b × h × l: Breite ${p.b}, Höhe ${p.h}, Länge ${p.l}.`], [`Wellennuttiefe t₁ = ${p.h} mm`, 'Die Nuttiefe steht nicht in der Bezeichnung. Reihenfolge: b × h × l.']]),
      wahl('b) Halteschraube', p.o[1], 'Sie sichert die Feder in der Wellennut, wenn die Nabe verschoben wird.', [['Sie verspannt Welle und Nabe wie ein Keil.', 'Die Passfeder verspannt nicht. Die Schraube hält sie in der Nut, z. B. bei Schieberädern.'], ['Sie drückt die Feder aus der Nut beim Ausbau.', 'Dafür gibt es Abdrückgewinde. Die Halteschraube hält die Feder in der Nut fest.']]),
      wahl('c) Scheibenfeder', p.o[2], 'Sie ist günstiger, die Nut ist einfach herzustellen.', [['Sie überträgt grössere Momente.', 'Die tiefe Nut schwächt die Welle. Grund ist der Preis und die einfache Nut.'], ['Sie schwächt die Welle weniger.', 'Umgekehrt: Die tiefe Nut der Scheibenfeder schwächt die Welle stark (Tabellenbuch S. 251).']]),
    ],
    tipps: () => ['Bezeichnung: Passfeder DIN 6885 – Form – b × h × l.', 'Formen C und D: wie A und B, aber mit Halteschraube.', 'Scheibenfeder («Woodruff-Keil»): billig, einfache Nut, gut bei Kegelverbindungen.'],
    loesung: (p) => [`a) Passfeder Form A, b = ${p.b} mm, h = ${p.h} mm, l = ${p.l} mm.`, 'b) Mit der Halteschraube der Formen C und D bleibt die Feder in der Wellennut, wenn z. B. Zahnräder zum Schalten verschoben werden.', 'c) Scheibenfeder DIN 6888: kostengünstig, einfache Herstellung der Nut, besonders bei Kegelverbindungen. Nachteil: Die tiefe Nut schwächt die Welle.'],
  }),

  task({
    id: 'wn43', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${MW('51')}, Aufgabe 2.4.5; ${TB251}`,
    title: 'Passfeder, Keilwelle, Keil oder Spannelement?',
    gen: () => { const w = mische(VERGLEICH.length); return { a: w[0], b: w[1], o: [mische(4), mische(4)] }; },
    draw: () => B.profil('keilwelle', { name: true }),
    text: (p) => `Vergleiche Passfeder, Keilwelle, Keil und Spannelement. Welche Verbindung erfüllt die Anforderung am besten? a) ${VERGLEICH[p.a][0]} b) ${VERGLEICH[p.b][0]}`,
    asks: (p) => [p.a, p.b].map((i, n) => wahl(`${'ab'[n]}) ${VERGLEICH[i][0]}`, p.o[n], VERGLEICH[i][1], VERBINDUNG4.filter((x) => x !== VERGLEICH[i][1]).map((x) => [x, `${VERB4_WHY[x]} Gesucht: ${VERGLEICH[i][2]}`] as [string, string]))),
    tipps: () => ['Keilwelle: grosse, wechselnde Momente, Nabe verschiebbar, selbstzentrierend.', 'Keil: stossartige Momente bei Grossmaschinen, aber Unwucht. Spannelement: glatte Welle, nachstellbar.', 'Passfeder: geringer Fertigungsaufwand, einseitige Momente.'],
    loesung: (p) => [p.a, p.b].map((i, n) => `${'ab'[n]}) ${VERGLEICH[i][1]}: ${VERGLEICH[i][2]}`),
  }),

  task({
    id: 'wn44', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${MW('46')}; Fachkunde Metall S. 443`,
    title: 'Keilwelle: Zentrierung und Anzahl Nuten',
    gen: () => ({ z: pick(['innen', 'flanke'] as const), o: [mische(3), mische(3)] }),
    draw: () => B.profil('keilwelle', { name: true, titel: 'Keilwelle und Keilnabe' }),
    text: (p) => `${p.z === 'innen' ? 'Die Arbeitsspindel einer Werkzeugmaschine muss sehr genau rund laufen.' : 'Ein Antrieb wird mit wechselnden und stossartigen Drehmomenten belastet.'} a) Welche Zentrierung der Keilwelle wählst du? b) Warum hat eine Keilwelle eine gerade Anzahl Nuten?`,
    asks: (p) => [
      wahl('a) Zentrierung', p.o[0], p.z === 'innen' ? 'Innenzentrierung' : 'Flankenzentrierung', [[p.z === 'innen' ? 'Flankenzentrierung' : 'Innenzentrierung', 'Innenzentrierung für genauen Rundlauf (Werkzeugmaschinen), Flankenzentrierung für wechselnde oder stossartige Drehmomente.'], ['keine Zentrierung, die Passfeder genügt', 'Die Keilwelle braucht keine Passfeder. Sie zentriert innen oder an den Flanken.']]),
      wahl('b) gerade Anzahl', p.o[1], 'Das Moment verteilt sich gleichmässig auf den Umfang.', [['Die Nuten lassen sich so schneller fräsen.', 'Der Grund ist die Kraft: gleichmässig verteilt, darum grösseres Moment als mit einer Passfeder.'], ['So kann die Nabe nicht verschoben werden.', 'Die Nabe einer Keilwelle ist axial verschiebbar. Die gerade Anzahl verteilt das Moment.']]),
    ],
    tipps: () => ['Innenzentrierung: Welle und Nabe liegen am Innendurchmesser an.', 'Flankenzentrierung: Die Flanken tragen und zentrieren, kein Spiel bei Lastwechsel.', 'Gerade Anzahl Nuten: Moment gleichmässig über den Umfang, grösseres Moment als bei einer Passfeder.'],
    loesung: (p) => [`a) ${p.z === 'innen' ? 'Innenzentrierung: genauer Rundlauf, z. B. bei Werkzeugmaschinen.' : 'Flankenzentrierung: für wechselnde oder stossartige Drehmomente.'}`, 'b) Eine gerade Anzahl Nuten verteilt das Drehmoment gleichmässig über den Umfang von Welle und Nabe. So überträgt die Keilwelle mehr als eine Passfeder.'],
  }),

  task({
    id: 'wn45', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${MW('47 und 52')}, Aufgaben 2.4.2 und 2.4.11; ${NA277.replace('277', '278')}`,
    title: 'Keil: Formen, Kraftübertragung, Vor- und Nachteile',
    gen: () => ({ f: pick(['A', 'B'] as const), o: [mische(3), mische(4), mische(3)] }),
    draw: () => B.profil('keil', { titel: 'Keilverbindung (Bild: Nasenkeil)' }),
    text: (p) => `<b>Keil DIN 6886-${p.f} 20×12×100</b>. a) Wie heisst diese Keilform? b) Womit trägt der Keil? c) Welcher Nachteil gegenüber der Passfeder stimmt?`,
    asks: (p) => {
      const n = { A: 'Einlegekeil', B: 'Treibkeil' } as const;
      return [
        wahl('a) Keilform', p.o[0], n[p.f], [[n[p.f === 'A' ? 'B' : 'A'], 'DIN 6886 Form A = Einlegekeil, Form B = Treibkeil (Normen-Auszug S. 278).'], ['Nasenkeil', 'Der Nasenkeil hat eine eigene Norm: DIN 6887. Hier steht DIN 6886.']]),
        wahl('b) trägt mit', p.o[1], 'der oberen und unteren Fläche, die Seiten haben Spiel', [['den Seitenflächen, der Rücken hat Spiel', 'So trägt die Passfeder. Der Keil trägt oben und unten (Anzugsfläche 1 : 100).'], ['allen vier Flächen gleich', 'Die Seiten haben beim Keil Spiel.'], ['nur der Nase', 'Die Nase dient zum Austreiben.']]),
        wahl('c) Nachteil', p.o[2], 'Die Nabe läuft mit Unwucht, nur bis etwa 1200 min⁻¹.', [['Die Nabe muss zusätzlich axial gesichert werden.', 'Der verspannte Keil hält die Nabe auch axial. Nachteil ist die Unwucht.'], ['Er verträgt keine stossartigen Momente.', 'Gerade für stossartige, wechselnde Momente nimmt man Keile. Nachteil: Unwucht.']]),
      ];
    },
    tipps: () => ['Normen-Auszug S. 278: Keil DIN 6886 Form A (Einlegekeil), Form B (Treibkeil), Nasenkeil DIN 6887, Anzug 1 %.', 'Der Keil trägt mit der oberen und unteren Fläche. Kraft über Reibschluss, wenn dieser überwunden wird zusätzlich über Formschluss.', 'Die Mittelachsen verschieben sich: Unwucht. Machine World: Drehzahl höchstens 1200 min⁻¹.'],
    loesung: (p) => [
      `a) ${p.f === 'A' ? 'Einlegekeil (DIN 6886 Form A): Er wird in die Wellennut gelegt, die Nabe wird aufgetrieben.' : 'Treibkeil (DIN 6886 Form B): Er wird zwischen Welle und Nabe eingetrieben.'} Der Nasenkeil (DIN 6887) hat zusätzlich eine Nase zum Austreiben.`,
      'b) Obere und untere Fläche (Anzugsfläche mit Neigung 1 : 100), Seiten mit Spiel. Die Kraft geht über Reibschluss, wird er überwunden, zusätzlich über Formschluss.',
      'c) Vorteile: für raue Betriebe mit stossartigen, wechselnden Momenten, Nabe axial festgehalten. Nachteile: Mittelachsen verschoben, Unwucht, Drehzahl höchstens etwa 1200 min⁻¹.',
      'Hinweis Bücher: Machine World und Fachkunde schreiben «Neigung 1 : 100», der Normen-Auszug «Anzug 1 %». Das ist dasselbe. Bezeichnung nach Normen-Auszug: Keil DIN 6886-A 20×12×100. Das Tabellenbuch schreibt «Keil A 20 x 12 x 125 DIN 6886».',
    ],
  }),

  task({
    id: 'wn46', karte: 'arten', stufe: 2, familie: 'waswaere', src: `${MW('48–50')}, Aufgaben 2.4.3 und 2.4.4`,
    title: 'Kraftschlüssige Verbindungen: stimmt das?',
    gen: () => ({ w: mische(KRAFT_AUSSAGE.length).slice(0, 3), o: [mische(2), mische(2), mische(2)] }),
    draw: () => B.profil('klemm', { name: true, titel: 'Kraftschluss: Klemmverbindung' }),
    text: () => 'Kraftschlüssige Welle-Nabe-Verbindungen übertragen das Moment durch Reibung. Stimmt die Aussage?',
    asks: (p) => p.w.map((i, n) => wahl(`${'abc'[n]}) ${KRAFT_AUSSAGE[i][0]}`, p.o[n], KRAFT_AUSSAGE[i][1] ? 'stimmt' : 'stimmt nicht', [[KRAFT_AUSSAGE[i][1] ? 'stimmt nicht' : 'stimmt', KRAFT_AUSSAGE[i][2]]])),
    tipps: () => ['Sternscheiben: je mehr hintereinander, desto grösser das Moment.', 'Spannelemente: glatte Welle ohne Nut, erst nach dem Ausrichten der Nabe festziehen.', 'Kegelverbindung: genau zentrisch, aber nicht axial nachstellbar. Klemmverbindung zweigeteilt: nachträglich einbaubar.'],
    loesung: (p) => p.w.map((i, n) => `${'abc'[n]}) ${KRAFT_AUSSAGE[i][1] ? 'Stimmt' : 'Stimmt nicht'}: ${KRAFT_AUSSAGE[i][2]}`),
  }),

];

function mmAsk2(k: string, v: number): NumAsk { return { k, unit: 'mm²', v, d: 2 }; }
