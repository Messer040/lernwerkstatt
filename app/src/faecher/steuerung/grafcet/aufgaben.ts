// Kapitel «Grafcet und Ablaufsteuerung» (Paket P53, 12.12.2026). Fach Steuerungstechnik, 4./5. Semester.
// Quellen: Tabellenbuch Metall S. 435, 440–445; Fachkunde Metall S. 570–576.
// Jeder Ablauf wird in grafcet.ts simuliert (aktive Schritte, schaltende Transitionen, gespeicherte Variablen, Zeiten).
// Aufgaben, Lösungen und Lösungsbilder kommen aus dieser Simulation. Antworten einer Frage gleich lang.
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { eq, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { E, NICHT, ODER, UND, schreibe, type Ausdruck, type Belegung } from '../logik/logik';
import * as B from './bilder';
import {
  ALT, EINS, PAR, S, T, aktivListe, ausgaenge, baue, bx, bz, dauerAn, einAus, ereignis, grafcetAus, k, kurz, raus,
  sensor, sensorAus, sensorEin, setze, simuliere, start, stellungen, ventilAktion, warte, zyl, zylinderIn,
  type Ablauf, type AktArt, type Aktion, type Block, type Bewegung, type Grafcet, type Zustand,
} from './grafcet';

const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;

const ganz = (k_: string, val: number, unit = ''): NumAsk => ({ k: k_, unit, v: val, exakt: true, d: 0 });
/** Auswahl mit HTML-Optionen (Überstrich für NICHT als CSS, nicht als Unicode-Zeichen). */
const auswahl = (k_: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk => ({ ...wahl(k_, o, richtig, falsch), html: true });
function ausListe(k_: string, o: number[], liste: [string, string][], i: number, n = 4): ChoiceAsk {
  return auswahl(k_, o, liste[i][0], liste.filter((_, j) => j !== i).slice(0, n - 1));
}
const htmlB = (x: Ausdruck) => schreibe(x, 'tb', 'html');

// ---------- Abläufe mit 2 und 3 Zylindern ----------
const ABL2 = ['1+ 2+ 2- 1-', '1+ 2+ 1- 2-', '1+ 1- 2+ 2-', '2+ 1+ 1- 2-', '2+ 1+ 2- 1-', '2+ 2- 1+ 1-', '1+ 2+ 1-,2-', '2+ 1+ 1-,2-'];
const ABL3 = ['1+ 2+ 3+ 2-,3- 1-', '1+ 2+ 2-,3+ 3- 1-', '1+ 2+ 3+ 3- 1-,2-', '1+ 3+ 3- 2+ 1-,2-'];
export const ablauf = (s: string): Ablauf => s.split(' ').map((g) => g.split(',') as Bewegung[]);
const zyklusText = (a: Ablauf) => kurz(a);
const bewegungText = (b: Bewegung) => `–MM${zyl(b)} fährt ${raus(b) ? 'aus' : 'ein'}`;
const sensorText = (b: Bewegung) => `${sensor(b)} meldet «–MM${zyl(b)} ${raus(b) ? 'ausgefahren' : 'eingefahren'}»`;

/** Endschalter aus den Zylinderstellungen. */
function sensoren(pos: Record<number, number>): Belegung {
  const b: Belegung = {};
  for (const [i, p] of Object.entries(pos)) { b[sensorEin(+i)] = p ? 0 : 1; b[sensorAus(+i)] = p ? 1 : 0; }
  return b;
}

/** Linearer Ablauf: Start, dann m Bewegungsgruppen fertig, optional eine kurze Störmeldung vor Gruppe stoer. */
function verfolge(ab: Ablauf, m: number, stoer?: { vor: number; sig: string }) {
  const g = grafcetAus(ab);
  const z = start(g);
  const pos: Record<number, number> = {};
  zylinderIn(ab).forEach((i) => { pos[i] = 0; });
  const ev: string[] = [];
  ev.push('–SJ1 wird gedrückt (alle Zylinder eingefahren) und wieder losgelassen.');
  ereignis(g, z, { ...sensoren(pos), '–SJ1': 1 });
  ereignis(g, z, { ...sensoren(pos), '–SJ1': 0 });
  for (let i = 0; i < m; i++) {
    if (stoer && stoer.vor === i) {
      ev.push(`${stoer.sig} meldet kurz (ein Werkstück streift den Sensor).`);
      ereignis(g, z, { ...sensoren(pos), [stoer.sig]: 1 });
      ereignis(g, z, sensoren(pos));
    }
    ab[i].forEach((b) => { pos[zyl(b)] = raus(b) ? 1 : 0; });
    ev.push(ab[i].map(sensorText).join(' und ') + '.');
    ereignis(g, z, sensoren(pos));
  }
  return { g, z, ev };
}
const listeHtml = (ev: string[]) => ev.map((e, i) => `${i + 1}. ${e}`).join('<br>');

// ---------- Begriffe ----------
const BEGRIFF: { frage: string; wort: string; warum: string }[] = [
  { frage: 'Wie heisst die grafische Entwurfssprache mit Schritten und Übergangsbedingungen für Ablaufsteuerungen?', wort: 'GRAFCET', warum: 'GRAFCET (DIN EN 60848) beschreibt Ablaufsteuerungen mit Schritten, Transitionen und Aktionen (TB S. 440).' },
  { frage: 'Wie heisst der Schritt, der beim Programmstart als erster aktiv ist?', wort: 'Anfangsschritt', warum: 'Anfangsschritt (Initialschritt): doppelter Rahmen, Ausgangsstellung der Steuerung (TB S. 441).' },
  { frage: 'Wie heisst die Übergangsbedingung von einem Schritt zum nächsten?', wort: 'Transition', warum: 'Transition = waagrechter Strich zwischen zwei Schritten, rechts die Bedingung (TB S. 441).' },
  { frage: 'Wie heisst die komprimierte Darstellung einer ganzen Schrittkette in einem Kasten?', wort: 'Makroschritt', warum: 'Makroschritt: fasst eine Schrittkette zusammen, z. B. M3 «Automatikbetrieb» (FK S. 571).' },
  { frage: 'Wie heisst die Variable X2, die angibt, ob Schritt 2 aktiv ist?', wort: 'Schrittvariable', warum: 'Schrittvariable X2 = 1 (TRUE), wenn Schritt 2 aktiv ist, sonst 0 (TB S. 441).' },
  { frage: 'Wie heisst die Linie, die Schritte und Transitionen verbindet?', wort: 'Wirkverbindung', warum: 'Wirkverbindungen verbinden Schritte und Transitionen. Ohne Pfeil gilt die Richtung von oben nach unten.' },
];
const WORTE = BEGRIFF.map((b) => b.wort);

const TEIL_WARUM: Record<string, string> = {
  Anfangsschritt: 'Doppeltes Quadrat = Anfangsschritt (Initialschritt). Beim Start ist er aktiv.',
  Transition: 'Waagrechter Strich auf der Wirkverbindung = Transition. Links der Name (1), rechts die Bedingung.',
  Schritt: 'Einfaches Quadrat mit Nummer = Schritt.',
  Aktion: 'Rechteck rechts vom Schritt = Aktion (Wirkungsteil). Hier: Ventil –QM1, Anschluss 14.',
  Wirkverbindung: 'Kurze waagrechte Linie zwischen Schritt und Aktion bzw. Linie zwischen Schritten und Transitionen = Wirkverbindung.',
  Rückführung: 'Linie links mit Pfeil nach oben = Rückführung zum Anfangsschritt (Ablaufkette schliesst sich).',
};

const ELEMENT_TEIL: { el: string; teil: 0 | 1 | 2 }[] = [
  { el: 'ein Schritt mit seiner Nummer', teil: 0 }, { el: 'eine Transition mit Bedingung', teil: 0 },
  { el: 'die Wirkverbindung zwischen zwei Schritten', teil: 0 }, { el: 'die Aktion «–QM1-14»', teil: 1 },
  { el: 'der Befehl «–MM2 Zyl. ausf.»', teil: 1 }, { el: 'der Pneumatik-Schaltplan der Anlage', teil: 2 },
  { el: 'das Technologieschema der Anlage', teil: 2 },
];
const TEILE: [string, string][] = [
  ['Strukturteil', 'Strukturteil: Schritte, Transitionen und Wirkverbindungen (TB S. 440, FK S. 571).'],
  ['Wirkungsteil', 'Wirkungsteil: die Aktionen in den Rechtecken rechts der Schritte.'],
  ['keiner von beiden', 'Technologieschema und Schaltplan sind keine Bestandteile eines GRAFCET, helfen aber beim Verstehen (TB S. 440).'],
];

const SITUATION: { s: string; ablauf: boolean }[] = [
  { s: 'Eine Schwenktür soll von innen ODER von aussen mit je einem Schalter geöffnet werden.', ablauf: false },
  { s: 'Eine Presse läuft nur, wenn beide Hände gleichzeitig auf zwei Tastern liegen.', ablauf: false },
  { s: 'Ein Hubzylinder hebt ein Teil, danach schiebt ein zweiter Zylinder es weg, dann fahren beide zurück.', ablauf: true },
  { s: 'Eine Waschmaschine füllt Wasser, heizt, wäscht 20 Minuten und pumpt dann ab.', ablauf: true },
  { s: 'Eine Lampe leuchtet, wenn die Tür offen ist ODER das Fenster offen ist.', ablauf: false },
  { s: 'Eine Ampel schaltet von Grün über Gelb auf Rot und nach einer Zeit wieder zurück.', ablauf: true },
];
const STEUERART: [string, string][] = [
  ['Verknüpfungssteuerung', 'Verknüpfungssteuerung (kombinatorisch): Der Ausgang hängt nur von der Verknüpfung der Eingänge ab. Entwurf mit Funktionstabelle, Gleichung, Logikplan (FK S. 570).'],
  ['Ablaufsteuerung', 'Ablaufsteuerung (sequentiell): Schritte folgen nacheinander, jeder wartet auf eine Bedingung. Entwurf mit GRAFCET (FK S. 570).'],
  ['Regelung', 'Regelung: Istwert messen, mit Sollwert vergleichen, nachstellen (geschlossener Kreis). Hier nicht gefragt.'],
];

const REGEL_WAHR = [
  'Schritte und Transitionen wechseln sich immer ab.',
  'Ein Schritt kann beliebig viele Aktionen auslösen.',
  'Der Anfangsschritt hat einen doppelten Rahmen.',
  'Bei linearen Abläufen ist nur ein Schritt aktiv.',
  'Kommentare stehen in Anführungszeichen.',
];
const REGEL_FALSCH: [string, string][] = [
  ['Zwischen zwei Schritten darf die Transition fehlen.', 'Falsch: Zwischen zwei Schritten steht immer genau eine Transition (TB S. 440).'],
  ['Ein Schritt kann nur eine einzige Aktion auslösen.', 'Falsch: Ein aktiver Schritt kann beliebig viele Aktionen auslösen (TB S. 440).'],
  ['Der Anfangsschritt hat einen einfachen Rahmen.', 'Falsch: Der Anfangsschritt hat einen doppelten Rahmen (TB S. 441).'],
  ['Bei Parallelverzweigung ist nur ein Schritt aktiv.', 'Falsch: Bei paralleler Verzweigung sind mehrere Schritte gleichzeitig aktiv (TB S. 440).'],
];

// ---------- Bedingungen ----------
const ZEICHEN: { z: string; wort: string; warum: string }[] = [
  { z: '*', wort: 'UND', warum: '«*» entspricht logisch UND (Tabellenbuch, GRAFCET DIN EN 60848). Die Fachkunde schreibt «·».' },
  { z: '·', wort: 'UND', warum: '«·» (Malpunkt) = UND in der Fachkunde, z. B. –SJ2 · –SJ1 · –BG1 (FK S. 571). Tabellenbuch: «*».' },
  { z: '+', wort: 'ODER', warum: '«+» entspricht logisch ODER (TB S. 441).' },
  { z: '∧', wort: 'UND', warum: '«∧» = UND in der Boole’schen Darstellung (TB S. 441).' },
  { z: '∨', wort: 'ODER', warum: '«∨» = ODER in der Boole’schen Darstellung (TB S. 441).' },
  { z: 'Überstrich', wort: 'NICHT', warum: 'Ein Überstrich negiert: «–SF1 nicht betätigt» (TB S. 441, 442).' },
];
const LOGIKWORTE = ['UND', 'ODER', 'NICHT', 'immer erfüllt'];
const LOGIK_WARUM: Record<string, string> = {
  UND: 'UND: * (TB), · (FK), ∧ (Boole).', ODER: 'ODER: + (TB), ∨ (Boole).', NICHT: 'NICHT: Überstrich über dem Signal.',
  'immer erfüllt': '«immer erfüllt» schreibt man als 1 an der Transition (TB S. 441).',
};

const BED_TEXT: { t: string; x: Ausdruck; f: Ausdruck[] }[] = [
  { t: 'Starttaster –SJ1 betätigt UND Zylinder –MM1 eingefahren (–BG1)', x: UND(E('–SJ1'), E('–BG1')), f: [ODER(E('–SJ1'), E('–BG1')), UND(E('–SJ1'), E('–BG2')), UND(E('–SJ1'), NICHT(E('–BG1')))] },
  { t: 'Taster –SF1 ODER Taster –SF2 betätigt', x: ODER(E('–SF1'), E('–SF2')), f: [UND(E('–SF1'), E('–SF2')), ODER(NICHT(E('–SF1')), E('–SF2')), UND(E('–SF1'), NICHT(E('–SF2')))] },
  { t: 'Tür ist zu (–BG5) UND Taster –SF1 ODER –SF3 betätigt', x: UND(E('–BG5'), ODER(E('–SF1'), E('–SF3'))), f: [ODER(UND(E('–BG5'), E('–SF1')), E('–SF3')), ODER(E('–BG5'), UND(E('–SF1'), E('–SF3'))), UND(E('–BG5'), E('–SF1'), E('–SF3'))] },
  { t: 'Starttaster –SF1 nicht betätigt', x: NICHT(E('–SF1')), f: [E('–SF1'), NICHT(E('–SF2')), ODER(E('–SF1'), E('–SF2'))] },
  { t: '–MM1 ausgefahren (–BG2) UND dünnes Werkstück (–BG8)', x: UND(E('–BG2'), E('–BG8')), f: [UND(E('–BG1'), E('–BG8')), ODER(E('–BG2'), E('–BG8')), UND(E('–BG2'), E('–BG9'))] },
  { t: 'Lichtschranke –BG7 frei (nicht unterbrochen) UND –SJ1 betätigt', x: UND(NICHT(E('–BG7')), E('–SJ1')), f: [UND(E('–BG7'), E('–SJ1')), ODER(NICHT(E('–BG7')), E('–SJ1')), NICHT(UND(E('–BG7'), E('–SJ1')))] },
];
const BED_ZUF: Ausdruck[] = [
  UND(E('–SJ1'), E('–BG1')), UND(E('–SJ1'), E('–BG1'), E('–BG3')), ODER(E('–SF1'), E('–SF2')), UND(E('–SJ1'), NICHT(E('–BG2'))),
  UND(E('–BG5'), ODER(E('–SF1'), E('–SF3'))), ODER(UND(E('–SJ1'), E('–BG1')), E('–SF2')),
];

// ---------- Aktionen ----------
export const AKT_NAME: Record<AktArt, string> = {
  k: 'kontinuierlich wirkend', kb: 'kontinuierlich mit Bedingung', verz: 'kontinuierlich mit Verzögerung',
  begr: 'kontinuierlich mit Zeitbegrenzung', einaus: 'mit Ein- und Ausschaltverzögerung', akt: 'gespeichert bei Aktivierung',
  deakt: 'gespeichert bei Deaktivierung', ereignis: 'gespeichert bei Ereignis', zverz: 'gespeichert mit Verzögerung',
};
const AKT_NAH: Record<AktArt, AktArt[]> = {
  k: ['kb', 'akt', 'verz'], kb: ['k', 'einaus', 'ereignis'], verz: ['begr', 'zverz', 'einaus'], begr: ['verz', 'k', 'deakt'],
  einaus: ['verz', 'kb', 'begr'], akt: ['deakt', 'k', 'ereignis'], deakt: ['akt', 'begr', 'k'], ereignis: ['kb', 'akt', 'zverz'],
  zverz: ['verz', 'ereignis', 'akt'],
};
const AKT_WARUM: Record<AktArt, string> = {
  k: 'Kontinuierlich: nur Rechteck, keine Zeichen. Die Variable ist 1, solange der Schritt aktiv ist (TB S. 442).',
  kb: 'Mit Zuweisungsbedingung: Strich über dem Rechteck mit Signal (z. B. –BG5). Nur 1, wenn Schritt aktiv UND Bedingung erfüllt.',
  verz: 'Verzögert: «4s/X9» über dem Rechteck. Die Aktion beginnt erst 4 s nach Aktivierung des Schritts.',
  begr: 'Zeitbegrenzt: «4s/X11» mit Überstrich. Die Aktion läuft höchstens 4 s, solange der Schritt aktiv ist.',
  einaus: 'Zeitabhängige Bedingung «2s/–BG7/5s»: 2 s Einschalt-, 5 s Ausschaltverzögerung bezogen auf das Signal (TB S. 442).',
  akt: 'Gespeichert bei Aktivierung: Pfeil nach oben, «:=1» oder «:=0». Der Wert bleibt über den Schritt hinaus (TB S. 443).',
  deakt: 'Gespeichert bei Deaktivierung: Pfeil nach unten. Zuweisung erst beim Verlassen des Schritts (nur mit SPS).',
  ereignis: 'Bei Ereignis: Fähnchen mit Signal (z. B. –BG2). Zuweisung, wenn sich das Signal im aktiven Schritt ändert.',
  zverz: 'Gespeichert mit Zeitverzögerung: Fähnchen mit «10s/X12». Nach 10 s wird der Wert gespeichert (TB S. 443).',
};
const AKT_ARTEN: AktArt[] = ['k', 'kb', 'verz', 'begr', 'einaus', 'akt', 'deakt', 'ereignis', 'zverz'];
function beispielAktion(a: AktArt, t: number, neg = false): Aktion {
  switch (a) {
    case 'k': return { v: '–MM1', art: 'k', zusatz: 'Zyl. ausf.' };
    case 'kb': return { v: '–MB1', art: 'kb', sig: '–BG5', neg };
    case 'verz': return { v: '–MB1', art: 'verz', t };
    case 'begr': return { v: '–MB1', art: 'begr', t };
    case 'einaus': return { v: '–MA1', art: 'einaus', t: 2, sig: '–BG7', t2: t };
    case 'akt': return setze('–MB1', 1);
    case 'deakt': return setze('–MB1', 1, 'deakt');
    case 'ereignis': return { v: '–MM2', art: 'ereignis', wert: 1, sig: '–BG2' };
    case 'zverz': return { v: '–MA1', art: 'zverz', wert: 1, t };
  }
}

// ---------- Verzweigungen ----------
/** Paralleler Ablauf: Zweig A –MM1 aus und ein, Zweig B –MM2 aus; Zusammenführung, dann –MM2 ein. */
function parGrafcet() {
  return baue([
    S(1, [], true), T(bx(UND(E('–SJ1'), E('–BG1'), E('–BG3')))),
    PAR([S('2A', [k('–QM1-14')]), T(bx(E('–BG2'))), S('3A', [k('–QM1-12')])], [S('2B', [k('–QM2-14')])]),
    T(bx(UND(E('–BG1'), E('–BG4')))), S(4, [k('–QM2-12')]), T(bx(E('–BG3'))),
  ]);
}
/** Ereignisse der Parallelkette in zufälliger, aber möglicher Reihenfolge. */
const PAR_EV: { name: string; set: Belegung }[] = [
  { name: '–BG2 meldet «–MM1 ausgefahren»', set: { '–BG2': 1, '–BG1': 0 } },
  { name: '–BG4 meldet «–MM2 ausgefahren»', set: { '–BG4': 1, '–BG3': 0 } },
  { name: '–BG1 meldet «–MM1 eingefahren»', set: { '–BG1': 1, '–BG2': 0 } },
];
/** TB S. 445: Hubeinrichtung mit alternativer Verzweigung (dünnes/dickes Werkstück). */
function altBloecke(): Block[] {
  return [
    S(1, [], true), T(bx(UND(E('–SF1'), E('–BG7')))), S(2, [k('–MB1')]),
    ALT([T(bx(UND(E('–BG2'), E('–BG8')))), S('3A', [k('–MB4')]), T(bx(E('–BG3')))],
      [T(bx(UND(E('–BG2'), E('–BG9')))), S('3B', [k('–MB3')]), T(bx(E('–BG4')))]),
    S(4, [k('–MB5')]), T(bx(E('–BG6'))), S(5, [k('–MB2')]), T(bx(UND(E('–BG1'), E('–BG5')))),
  ];
}
/** TB S. 444: Rührwerk mit paralleler Verzweigung und gespeicherten Aktionen. */
function ruehrBloecke(): Block[] {
  return [
    S(1, [], true), T(bx(E('–SF1'))), S(2, [setze('–QM1', 1)]), T(bx(E('–BG1'))),
    PAR([S('3A', [setze('–MA1', 1)])], [S('3B', [setze('–QM1', 0), setze('–QM2', 1)])]),
    T(bx(E('–BG2'))), S(4, [setze('–MA1', 0), setze('–QM2', 0)]), T(EINS),
  ];
}

// ---------- Entwurf ----------
const ENTWURF = [
  'Aufgabe beschreiben und Technologieschema zeichnen',
  'Bewegungsablauf in Kurzschreibweise festlegen',
  'GRAFCET mit Schritten und Bedingungen zeichnen',
  'Schaltplan mit Bauteilen und Leitungen zeichnen',
  'Steuerung aufbauen und Schritt für Schritt testen',
];
const VORRICHTUNG_AB: Record<B.Vorrichtung, { text: string; ab: string }[]> = {
  stanz: [
    { text: '–MM1 spannt das Blech. Dann stanzt –MM2 das Loch und fährt zurück. Danach löst –MM1 die Spannung.', ab: '1+ 2+ 2- 1-' },
    { text: '–MM1 spannt das Blech. Dann stanzt –MM2. Danach fahren beide Zylinder gleichzeitig zurück.', ab: '1+ 2+ 1-,2-' },
  ],
  bohr: [
    { text: '–MM1 spannt das Teil. –MM2 senkt die laufende Bohreinheit und fährt wieder hoch. Dann löst –MM1.', ab: '1+ 2+ 2- 1-' },
    { text: 'Zuerst senkt –MM2 die Bohreinheit auf das Teil, dann erst spannt –MM1. Danach fahren beide gleichzeitig zurück.', ab: '2+ 1+ 1-,2-' },
  ],
  hub: [
    { text: '–MM1 hebt das Werkstück. –MM2 schiebt es auf die Rollenbahn. Dann fährt –MM1 ab, danach –MM2 zurück.', ab: '1+ 2+ 1- 2-' },
    { text: '–MM1 hebt das Werkstück. –MM2 schiebt es weg und fährt zurück. Erst dann fährt –MM1 ab.', ab: '1+ 2+ 2- 1-' },
  ],
  praege: [
    { text: '–MM1 schiebt das Teil unter den Stempel und fährt zurück. Dann prägt –MM2 und fährt wieder hoch.', ab: '1+ 1- 2+ 2-' },
  ],
};

const FEHLER: { id: string; t: string; warum: string }[] = [
  { id: 'initEinfach', t: 'Der Anfangsschritt hat keinen doppelten Rahmen.', warum: 'Der Anfangsschritt (Startschritt) hat immer einen doppelten Rahmen (TB S. 441).' },
  { id: 'ohneTrans', t: 'Zwischen zwei Schritten fehlt eine Transition.', warum: 'Schritte und Transitionen müssen sich immer abwechseln (TB S. 440).' },
  { id: 'zweiTrans', t: 'Zwei Transitionen folgen ohne Schritt aufeinander.', warum: 'Zwischen zwei Transitionen muss immer ein Schritt stehen.' },
  { id: 'keinRueck', t: 'Die Rückführung zum Anfangsschritt fehlt.', warum: 'Eine Ablaufkette führt am Ende zum Anfangsschritt zurück, sonst bleibt sie im letzten Schritt stehen.' },
  { id: 'sensor', t: 'Eine Transition fragt den falschen Endschalter ab.', warum: 'Nach «–MMi fährt aus» muss der Endschalter «ausgefahren» abgefragt werden, sonst schaltet die Transition zu früh.' },
  { id: 'parEinfach', t: 'Die parallele Verzweigung hat nur einfache Linien.', warum: 'Die parallele Verzweigung (Ablaufspaltung) wird mit Doppellinien gezeichnet (TB S. 444).' },
];

// ---------- Hilfen für Lösungsbilder ----------
const bildAktiv = (g: Grafcet, z: Zustand, o: B.GOpt = {}) => B.grafcetBild(g.bloecke, { ...o, aktiv: aktivListe(z) });

export const AUFGABEN: Task[] = [
  // ===== Grundbegriffe =====
  task({
    id: 'gr1', karte: 'grund', stufe: 1, familie: 'bild', src: `${TB('440–441')}, ${FK('571')}`,
    title: 'Teile eines Grafcets',
    gen: () => ({ i: rng(0, 5, 1), f: mische(5), o: mische(4) }),
    draw: () => B.teileBild(),
    text: (p) => `Was zeigt die Nummer ${p.i + 1} im Grafcet?`,
    asks: (p) => {
      const n = B.TEIL_NAMEN[p.i];
      const falsch = p.f.map((j) => B.TEIL_NAMEN.filter((x) => x !== n)[j]).map((x) => [x, TEIL_WARUM[x]] as [string, string]);
      return [auswahl(`Nummer ${p.i + 1}`, p.o, n, falsch.slice(0, 3))];
    },
    tipps: () => ['Doppeltes Quadrat, einfaches Quadrat, Querstrich, Rechteck rechts: vier verschiedene Zeichen.', 'Das Rechteck rechts gehört zum Wirkungsteil.', 'Die Linie links mit Pfeil nach oben führt zurück zum Start.'],
    loesung: (p) => [`${p.i + 1} = ${B.TEIL_NAMEN[p.i]}. ${TEIL_WARUM[B.TEIL_NAMEN[p.i]]}`],
  }),
  task({
    id: 'gr2', karte: 'grund', stufe: 1, familie: 'begruenden', src: `${TB('440')}, ${FK('571')}`,
    title: 'Strukturteil oder Wirkungsteil?',
    gen: () => ({ i: rng(0, ELEMENT_TEIL.length - 1, 1), o: mische(3) }),
    draw: () => B.grafcetBild(grafcetAus(ablauf('1+ 1- 2+ 2-')).bloecke.slice(0, 5)),
    text: (p) => `Ein Grafcet hat einen Strukturteil und einen Wirkungsteil. Wohin gehört ${ELEMENT_TEIL[p.i].el}?`,
    asks: (p) => [ausListe('Teil', p.o, TEILE, ELEMENT_TEIL[p.i].teil, 3)],
    tipps: () => ['Struktur = Gerüst des Ablaufs (links). Wirkung = was die Anlage tut (rechts).', 'Aktionen stehen in Rechtecken rechts der Schritte.', 'Schaltplan und Technologieschema helfen beim Verstehen, gehören aber nicht dazu.'],
    loesung: (p) => [TEILE[ELEMENT_TEIL[p.i].teil][1]],
  }),
  task({
    id: 'gr3', karte: 'grund', stufe: 1, familie: 'begruenden', src: `${TB('440–441')}, ${FK('571')}`,
    title: 'Begriffe im Grafcet',
    gen: () => ({ i: rng(0, BEGRIFF.length - 1, 1), f: mische(5), o: mische(4) }),
    draw: () => B.teileBild(),
    text: (p) => BEGRIFF[p.i].frage,
    asks: (p) => {
      const r = BEGRIFF[p.i];
      const andere = WORTE.filter((w) => w !== r.wort);
      return [auswahl('Begriff', p.o, r.wort, p.f.slice(0, 3).map((j) => [andere[j], BEGRIFF.find((b) => b.wort === andere[j])!.warum] as [string, string]))];
    },
    tipps: () => ['GRAFCET = GRAphe Fonctionnel de Commande Etape Transition.', 'Schritt, Transition, Aktion, Schrittvariable X, Makroschritt.', 'Lies die Frage genau: Zeichen, Variable oder Übergang?'],
    loesung: (p) => [`${BEGRIFF[p.i].wort}. ${BEGRIFF[p.i].warum}`],
  }),
  task({
    id: 'gr4', karte: 'grund', stufe: 1, familie: 'bild', src: TB('441'),
    title: 'Welche Schrittvariable ist 1?',
    gen: () => ({ a: pick(ABL2.slice(0, 6)), s: rng(1, 5, 1), o: mische(4) }),
    draw: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke, { aktiv: [String(p.s)] }),
    text: () => 'Im Grafcet ist der aktive Schritt orange markiert. Welche Schrittvariable hat den Wert 1 (TRUE)?',
    asks: (p) => {
      const andere = [1, 2, 3, 4, 5].filter((x) => x !== p.s);
      return [auswahl('Schrittvariable', p.o, `X${p.s} = 1`, andere.slice(0, 3).map((x) => [`X${x} = 1`, `Schritt ${x} ist nicht aktiv, also X${x} = 0 (FALSE).`] as [string, string]))];
    },
    tipps: () => ['X steht für Schritt, die Zahl ist die Schrittnummer.', 'Aktiver Schritt: X = 1. Inaktiver Schritt: X = 0.', 'Bei linearen Abläufen ist genau ein Schritt aktiv.'],
    loesung: (p) => [`Schritt ${p.s} ist aktiv: ${eq(`X${p.s} = 1`)}, alle anderen X = 0.`, 'Mit Xn kann man in Bedingungen abfragen, ob ein Schritt aktiv ist, z. B. 4s/X3 (TB S. 441).'],
  }),
  task({
    id: 'gr5', karte: 'grund', stufe: 1, familie: 'begruenden', src: FK('570'),
    title: 'Verknüpfungs- oder Ablaufsteuerung?',
    gen: () => ({ i: rng(0, SITUATION.length - 1, 1), o: mische(3) }),
    draw: (p) => SITUATION[p.i].ablauf ? B.vorrichtung('hub') : B.grafcetBild(grafcetAus(ablauf('1+ 1-')).bloecke.slice(0, 3)),
    text: (p) => `${SITUATION[p.i].s} Welche Steuerungsart ist das?`,
    asks: (p) => [ausListe('Steuerungsart', p.o, STEUERART, SITUATION[p.i].ablauf ? 1 : 0, 3)],
    tipps: () => ['Hängt der Ausgang nur von den Eingängen jetzt ab? Oder gibt es eine Reihenfolge?', '«Danach», «dann», «nach einer Zeit» = Schritte nacheinander.', 'Ablaufsteuerung → GRAFCET. Verknüpfungssteuerung → Funktionstabelle, Gleichung, Logikplan.'],
    loesung: (p) => [STEUERART[SITUATION[p.i].ablauf ? 1 : 0][1]],
  }),
  task({
    id: 'gr6', karte: 'grund', stufe: 2, familie: 'fehler', src: TB('440–441'),
    title: 'Fehler finden: Regeln im Grafcet',
    gen: () => ({ w: mische(REGEL_WAHR.length), fi: rng(0, REGEL_FALSCH.length - 1, 1), o: mische(4) }),
    draw: () => B.grafcetBild(grafcetAus(ablauf('1+ 2+ 2- 1-')).bloecke),
    text: () => 'Ein Lernender schreibt vier Regeln zum Grafcet auf. Welche Regel ist falsch?',
    asks: (p) => {
      const fl = REGEL_FALSCH[p.fi];
      // keine wahre Regel, die das Gegenteil der falschen sagt
      const wahr = p.w.map((i) => REGEL_WAHR[i]).filter((t) => !(p.fi === 1 && t.startsWith('Ein Schritt')) && !(p.fi === 2 && t.startsWith('Der Anfangs')) && !(p.fi === 0 && t.startsWith('Schritte und')));
      return [auswahl('falsche Regel', p.o, fl[0], wahr.slice(0, 3).map((t) => [t, 'Diese Regel stimmt (TB S. 440–441).'] as [string, string]))];
    },
    tipps: () => ['Schritt – Transition – Schritt – Transition …', 'Wie viele Aktionen darf ein Schritt haben?', 'Doppelter Rahmen = Anfangsschritt. Parallel = mehrere Schritte gleichzeitig aktiv.'],
    loesung: (p) => [REGEL_FALSCH[p.fi][1]],
  }),

  // ===== Transitionen und Schrittentwicklung =====
  task({
    id: 'gr7', karte: 'trans', stufe: 1, familie: 'rechnen', src: TB('441'),
    title: 'Schaltet die Transition?',
    gen: () => {
      const x = pick(BED_ZUF);
      const ein: Belegung = {};
      for (const n of ['–SJ1', '–BG1', '–BG2', '–BG3', '–BG5', '–SF1', '–SF2', '–SF3']) ein[n] = Math.random() < 0.5 ? 1 : 0;
      return { xi: BED_ZUF.indexOf(x), ein, o: mische(3) };
    },
    draw: (p) => B.grafcetBild([S(2, [k('–QM1-14')], true), T(bx(BED_ZUF[p.xi])), S(3, [k('–QM1-12')]), T(bx(E('–BG1')))], { aktiv: ['2'] }),
    text: (p) => {
      const x = BED_ZUF[p.xi];
      const namen = [...new Set(JSON.stringify(x).match(/–[A-Z]{2}\d/g) ?? [])];
      return `Schritt 2 ist aktiv. An der Transition (1) liegen diese Signale an: ${namen.map((n) => `${n} = ${p.ein[n]}`).join(', ')}. Was passiert?`;
    },
    asks: (p) => {
      const g = baue([S(2, [], true), T(bx(BED_ZUF[p.xi])), S(3), T(bx(E('–XX9')))]);
      const z = start(g); ereignis(g, z, p.ein);
      const ja = z.aktiv.has('3');
      const L: [string, string][] = [
        ['Schritt 3 wird aktiv, Schritt 2 inaktiv.', 'Die Bedingung ist erfüllt und die Transition ist freigegeben: Sie schaltet.'],
        ['Schritt 2 bleibt aktiv, Schritt 3 nicht.', 'Die Bedingung ist nicht erfüllt: Die Transition schaltet nicht.'],
        ['Schritt 2 und Schritt 3 sind beide aktiv.', 'Falsch: Beim Schalten wird der Schritt davor immer inaktiv (lineare Kette, nur 1 Schritt aktiv).'],
      ];
      return [ausListe('Ergebnis', p.o, L, ja ? 0 : 1, 3)];
    },
    tipps: () => ['* = UND (alle müssen 1 sein), + = ODER (einer genügt), Überstrich = NICHT.', 'Setze die Werte in die Bedingung ein.', 'Bedingung = 1 und Schritt davor aktiv → Transition schaltet.'],
    loesung: (p) => {
      const x = BED_ZUF[p.xi];
      const g = baue([S(2, [], true), T(bx(x)), S(3), T(bx(E('–XX9')))]);
      const z = start(g); ereignis(g, z, p.ein);
      return [`Bedingung ${htmlB(x)} ergibt ${z.aktiv.has('3') ? '1: Die Transition schaltet, Schritt 3 wird aktiv.' : '0: Die Transition schaltet nicht, Schritt 2 bleibt aktiv.'}`];
    },
  }),
  task({
    id: 'gr8', karte: 'trans', stufe: 1, familie: 'begruenden', src: `${TB('441')}, ${FK('571')}`,
    title: 'Zeichen in der Übergangsbedingung',
    gen: () => ({ i: rng(0, ZEICHEN.length - 1, 1), o: mische(4) }),
    draw: (p) => {
      const z = ZEICHEN[p.i];
      const x = z.wort === 'ODER' ? ODER(E('–SJ1'), E('–BG1')) : z.wort === 'NICHT' ? UND(NICHT(E('–SJ1')), E('–BG1')) : UND(E('–SJ1'), E('–BG1'));
      const sch = z.z === '·' ? 'fk' : z.z === '∧' || z.z === '∨' ? 'rb' : 'tb';
      return B.grafcetBild([S(1, [], true), T(bx(x)), S(2, [k('–MM1')]), T(bx(E('–BG2')))], { fk: sch === 'fk', ...(sch === 'rb' ? { rb: true } : {}) } as B.GOpt);
    },
    text: (p) => `Was bedeutet das Zeichen «${ZEICHEN[p.i].z}» in einer Transitionsbedingung?`,
    asks: (p) => {
      const r = ZEICHEN[p.i];
      return [auswahl('Bedeutung', p.o, r.wort, LOGIKWORTE.filter((w) => w !== r.wort).map((w) => [w, LOGIK_WARUM[w]] as [string, string]))];
    },
    tipps: () => ['Tabellenbuch: *, +, Überstrich. Boole: ∧, ∨.', 'Fachkunde: Malpunkt · für UND.', 'Merke: + wie «plus» = ODER, Malpunkt = UND.'],
    loesung: (p) => [ZEICHEN[p.i].warum],
  }),
  task({
    id: 'gr9', karte: 'trans', stufe: 2, familie: 'kette', src: TB('440'),
    title: 'Schrittkette verfolgen',
    gen: erst({ a: '1+ 1- 2+ 2-', m: 2 }, () => { const a = pick(ABL2); return { a, m: rng(0, ablauf(a).length - 1, 1) }; }),
    draw: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke),
    text: (p) => `Die Anlage steht in Grundstellung (Schritt 1 aktiv). Nacheinander passiert:<br>${listeHtml(verfolge(ablauf(p.a), p.m).ev)}<br>Welcher Schritt ist jetzt aktiv?`,
    asks: (p) => [ganz('aktiver Schritt', +aktivListe(verfolge(ablauf(p.a), p.m).z)[0])],
    fehler: (p) => p.m >= 1 ? [{ ask: 0, v: p.m + 1, msg: 'Das ist der Schritt vor der letzten Meldung. Nach der Meldung schaltet die Transition: Der nächste Schritt wird aktiv.' }] : [],
    tipps: () => ['Nach dem Start wird Schritt 2 aktiv.', 'Jede Endlagen-Meldung erfüllt die Transition unter dem aktiven Schritt.', 'Zähle: Schritt 2 + Anzahl Meldungen nach dem Start.'],
    loesung: (p) => {
      const r = verfolge(ablauf(p.a), p.m);
      return [`Nach dem Start: Schritt 2. ${p.m ? `Jede der ${p.m} Endlagen-Meldungen schaltet eine Transition weiter.` : ''} Aktiv ist ${eq(`Schritt ${aktivListe(r.z)[0]}`)}.`];
    },
    loesungsbild: (p) => { const r = verfolge(ablauf(p.a), p.m); return bildAktiv(r.g, r.z); },
  }),
  task({
    id: 'gr10', karte: 'trans', stufe: 3, familie: 'waswaere', src: TB('440–441'),
    title: 'Falle: Meldung zur falschen Zeit',
    gen: () => {
      const a = pick(ABL2.slice(0, 6));
      const ab = ablauf(a);
      const m = rng(1, ab.length - 1, 1);
      const vor = rng(0, m - 1, 1);
      // Störsignal: Endschalter einer späteren Bewegung, nicht die Bedingung der freigegebenen Transition
      const spaeter = ab.slice(vor + 1).flat().map(sensor).filter((s) => s !== ab[vor].map(sensor)[0]);
      return { a, m, vor, sig: spaeter.length ? pick(spaeter) : sensorAus(3) };
    },
    draw: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke),
    text: (p) => `Die Anlage steht in Grundstellung (Schritt 1 aktiv). Nacheinander passiert:<br>${listeHtml(verfolge(ablauf(p.a), p.m, { vor: p.vor, sig: p.sig }).ev)}<br>Welcher Schritt ist jetzt aktiv?`,
    asks: (p) => [ganz('aktiver Schritt', +aktivListe(verfolge(ablauf(p.a), p.m, { vor: p.vor, sig: p.sig }).z)[0])],
    fehler: (p) => {
      const r = +aktivListe(verfolge(ablauf(p.a), p.m, { vor: p.vor, sig: p.sig }).z)[0];
      const naiv = r + 1;
      return naiv <= ablauf(p.a).length + 1 ? [{ ask: 0, v: naiv, msg: 'Die kurze Meldung zählt nicht: Ihre Transition war nicht freigegeben, weil ihr Schritt davor nicht aktiv war.' }] : [];
    },
    tipps: () => ['Eine Transition schaltet nur, wenn der Schritt direkt davor aktiv ist (freigegeben).', 'Welche Transition war freigegeben, als die kurze Meldung kam?', 'Die kurze Meldung wird ignoriert. Zähle nur die passenden Meldungen.'],
    loesung: (p) => {
      const r = verfolge(ablauf(p.a), p.m, { vor: p.vor, sig: p.sig });
      return [`Als ${p.sig} kurz meldete, war Schritt ${p.vor + 2} aktiv. Freigegeben war nur die Transition darunter (Bedingung ${ablauf(p.a)[p.vor].map(sensor).join('*')}). Die Meldung bewirkt nichts.`, `Aktiv ist ${eq(`Schritt ${aktivListe(r.z)[0]}`)}.`];
    },
    loesungsbild: (p) => { const r = verfolge(ablauf(p.a), p.m, { vor: p.vor, sig: p.sig }); return bildAktiv(r.g, r.z); },
  }),
  task({
    id: 'gr11', karte: 'trans', stufe: 2, familie: 'rechnen', src: `${TB('441')}, ${FK('571')}`,
    title: 'Zeit-Transitionen: welcher Schritt?',
    gen: erst({ t: [4, 6, 3], x: 8 }, () => {
      const t = [rng(2, 8, 1), rng(2, 10, 1), rng(2, 6, 1)];
      const sum = t[0] + t[1] + t[2];
      let x = rng(1, sum - 1, 1) + 0.5;
      if (x >= sum) x = sum - 0.5;
      return { t, x };
    }),
    draw: (p) => B.grafcetBild(zeitBloecke(p.t)),
    text: (p) => `–SF1 wird zur Zeit ${v('t = 0 s')} kurz gedrückt. a) Welcher Schritt ist bei ${v(`t = ${fmt(p.x, 1)} s`)} aktiv? b) Nach wie vielen Sekunden ist wieder Schritt 1 aktiv?`,
    asks: (p) => {
      const g = baue(zeitBloecke(p.t)), z = start(g);
      ereignis(g, z, { '–SF1': 1 }); ereignis(g, z, { '–SF1': 0 });
      warte(g, z, {}, p.x);
      return [ganz('a) aktiver Schritt', +aktivListe(z)[0]), ganz('b) Zeit', p.t[0] + p.t[1] + p.t[2], 's')];
    },
    tipps: () => ['«4s/X2» = 4 s nachdem Schritt 2 aktiv wurde, ist die Bedingung erfüllt.', 'Zähle die Zeiten zusammen: Schritt 2 von 0 bis t1, Schritt 3 von t1 bis t1 + t2 …', 'b) Summe aller drei Zeiten.'],
    loesung: (p) => {
      const [a, b, c] = p.t;
      return [`Schritt 2: 0 … ${a} s, Schritt 3: ${a} … ${a + b} s, Schritt 4: ${a + b} … ${a + b + c} s.`, `${eq(`t = ${a} s + ${b} s + ${c} s = ${a + b + c} s`)} bis Schritt 1 wieder aktiv ist.`];
    },
  }),
  task({
    id: 'gr12', karte: 'trans', stufe: 2, familie: 'begruenden', src: TB('441, 443'),
    title: 'Transition «1»',
    gen: () => ({ o: mische(4) }),
    draw: () => B.grafcetBild([S(1, [], true), T(bx(E('–SF1'))), S(2, [setze('–MB1', 1)]), T(bx(NICHT(E('–SF1')))), S(3, [setze('–MB1', 0)]), T(EINS)]),
    text: () => 'Unter Schritt 3 steht die Transition «1» (unterstrichen). Wie lange bleibt Schritt 3 aktiv?',
    asks: (p) => [auswahl('Schritt 3', p.o, 'nur einen Augenblick lang', [
      ['bis –SF1 wieder gedrückt wird', 'Nein: Die Bedingung «1» ist immer erfüllt. Sie wartet auf kein Signal.'],
      ['genau eine Sekunde lang', 'Nein: Ohne Zeitangabe (z. B. 1s/X3) gibt es keine Wartezeit.'],
      ['für immer, bis zum Neustart', 'Nein: Die Transition «1» schaltet sofort zum Anfangsschritt.'],
    ])],
    tipps: () => ['«1» heisst: Die Bedingung ist immer erfüllt (TRUE).', 'Die Transition ist freigegeben, sobald Schritt 3 aktiv ist.', 'Sie schaltet sofort: Schritt 3 wird nur durchlaufen, seine gespeicherte Aktion –MB1:=0 wird trotzdem ausgeführt.'],
    loesung: () => ['Die Transition «1» ist immer erfüllt. Sobald Schritt 3 aktiv ist, schaltet sie zum Anfangsschritt 1 (TB S. 441). Die gespeicherte Aktion –MB1:=0 wird dabei ausgeführt: Der Zylinder fährt ein.'],
  }),
  task({
    id: 'gr13', karte: 'trans', stufe: 1, familie: 'bild', src: TB('440–441'),
    title: 'Welche Transition ist freigegeben?',
    gen: () => ({ a: pick(ABL2.slice(0, 6)), s: rng(1, 5, 1), o: mische(4) }),
    draw: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke, { aktiv: [String(p.s)] }),
    text: (p) => `Schritt ${p.s} ist aktiv. Welche Transition ist jetzt freigegeben, das heisst: Sie schaltet, sobald ihre Bedingung erfüllt ist?`,
    asks: (p) => {
      const g = grafcetAus(ablauf(p.a)); const z = start(g); z.aktiv = new Set([String(p.s)]);
      const fr = g.trans.filter((t) => t.von.every((s) => z.aktiv.has(s))).map((t) => t.n)[0];
      const andere = g.trans.map((t) => t.n).filter((n) => n !== fr);
      return [auswahl('Transition', p.o, `(${fr})`, andere.slice(0, 3).map((n) => [`(${n})`, `Vor Transition (${n}) steht ein anderer Schritt. Er ist nicht aktiv.`] as [string, string]))];
    },
    tipps: () => ['Freigegeben = alle Schritte direkt davor sind aktiv.', 'Suche die Transition direkt unter dem aktiven Schritt.', `Bei Schritt n ist es die Transition (n).`],
    loesung: (p) => [`Freigegeben ist die Transition direkt unter Schritt ${p.s}: ${eq(`(${p.s})`)}. Erst wenn ihre Bedingung 1 wird, schaltet sie.`],
  }),
  task({
    id: 'gr14', karte: 'trans', stufe: 2, familie: 'umgekehrt', src: `${TB('441')}, ${FK('571')}`,
    title: 'Bedingung aufschreiben',
    gen: () => ({ i: rng(0, BED_TEXT.length - 1, 1), o: mische(4) }),
    draw: (p) => B.grafcetBild([S(1, [], true), T(EINS), S(2, [k('–QM1-14')]), T(bx(BED_TEXT[p.i].x)), S(3, [k('–QM1-12')]), T(bx(E('–BG1')))], { frageT: '2' }),
    text: (p) => `Die Transition (2) soll schalten, wenn gilt: «${BED_TEXT[p.i].t}». Welche Bedingung schreibst du an die Transition (Tabellenbuch-Schreibweise)?`,
    asks: (p) => {
      const r = BED_TEXT[p.i];
      return [auswahl('Bedingung', p.o, htmlB(r.x), r.f.map((x) => [htmlB(x), 'Diese Bedingung hat eine andere Logik oder ein anderes Signal als der Text.'] as [string, string]))];
    },
    tipps: () => ['UND → *, ODER → +, «nicht» → Überstrich.', 'Klammern setzen, wenn ODER innerhalb eines UND steht.', 'Prüfe Signal für Signal: richtiger Sensor? richtige Verknüpfung?'],
    loesung: (p) => [`${eq(htmlB(BED_TEXT[p.i].x))}`, 'Fachkunde schreibt UND mit Malpunkt «·», Boole’sche Darstellung mit ∧ und ∨.'],
  }),

  // ===== Aktionen =====
  task({
    id: 'gr15', karte: 'akt', stufe: 1, familie: 'bild', src: `${TB('442–443')}, ${FK('572')}`,
    title: 'Welche Aktionsart?',
    gen: () => ({ a: pick(AKT_ARTEN), t: rng(3, 8, 1), neg: Math.random() < 0.4, n: rng(2, 12, 1), o: mische(4) }),
    draw: (p) => B.aktionBild(String(p.n), beispielAktion(p.a, p.t, p.neg)),
    text: () => 'Wie wirkt diese Aktion? Achte auf die Zeichen über und unter dem Rechteck.',
    asks: (p) => [auswahl('Aktionsart', p.o, AKT_NAME[p.a], AKT_NAH[p.a].map((x) => [AKT_NAME[x], AKT_WARUM[x]] as [string, string]))],
    tipps: () => ['Kein Zeichen = kontinuierlich. «:=» = gespeichert.', 'Pfeil nach oben = bei Aktivierung, nach unten = bei Deaktivierung, Fähnchen = Ereignis.', 'Zeit «4s/X9» = Verzögerung, mit Überstrich = Begrenzung.'],
    loesung: (p) => [`${AKT_NAME[p.a]}.`, AKT_WARUM[p.a]],
  }),
  task({
    id: 'gr16', karte: 'akt', stufe: 2, familie: 'rechnen', src: TB('441–442'),
    title: 'Wie lange ist die Aktion an?',
    gen: erst({ art: 'verz' as 'verz' | 'begr' | 'k', t: 4, T: 10 }, () => {
      const art = pick(['verz', 'begr', 'k'] as const);
      const t = rng(2, 6, 1);
      return { art, t, T: art === 'verz' ? t + rng(1, 8, 1) : rng(2, 12, 1) };
    }),
    draw: (p) => B.aktionBild('9', { v: '–MB1', art: p.art, t: p.t }),
    text: (p) => `Schritt 9 bleibt ${v(`${p.T} s`)} aktiv. Wie viele Sekunden lang hat –MB1 den Wert 1?`,
    asks: (p) => [ganz('Dauer', dauerAn(p.art, p.t, p.T), 's')],
    fehler: (p) => {
      const r = dauerAn(p.art, p.t, p.T);
      const f: { ask: number; v: number; msg: string }[] = [];
      if (p.art === 'verz' && p.t !== r) f.push({ ask: 0, v: p.t, msg: 'Das ist die Wartezeit. Gefragt ist, wie lange die Aktion danach noch läuft: Schrittdauer minus Verzögerung.' });
      if (p.art === 'begr' && p.T - p.t > 0 && p.T - p.t !== r) f.push({ ask: 0, v: p.T - p.t, msg: 'Mit Überstrich ist die Zeit begrenzt: Die Aktion läuft zuerst, höchstens so lange wie angegeben.' });
      if (p.art === 'k' && p.t !== r) f.push({ ask: 0, v: p.t, msg: 'Ohne Zeitangabe wirkt die Aktion die ganze Zeit, solange der Schritt aktiv ist.' });
      return f;
    },
    tipps: () => ['Ohne Zeit: so lange wie der Schritt. «4s/X9»: erst nach 4 s.', 'Überstrich über «4s/X9»: höchstens 4 s, aber nie länger als der Schritt.', 'Zeichne das Signal-Zeit-Diagramm: Schritt, darunter die Aktion.'],
    loesung: (p) => {
      const r = dauerAn(p.art, p.t, p.T);
      const w = p.art === 'verz' ? `${p.T} s − ${p.t} s` : p.art === 'begr' ? `min(${p.T} s; ${p.t} s)` : `${p.T} s`;
      return [`${AKT_NAME[p.art]}: ${eq(`${w} = ${r} s`)}.`, AKT_WARUM[p.art]];
    },
    loesungsbild: (p) => {
      const ende = 1 + p.T;
      const iv: [number, number][] = p.art === 'verz' ? [[1 + p.t, ende]] : p.art === 'begr' ? [[1, 1 + Math.min(p.t, p.T)]] : [[1, ende]];
      return B.zeitDiagramm([{ name: 'Schritt 9', iv: [[1, ende]] }, { name: '–MB1', iv }], ende + 2, { mass: [{ zeile: 1, a: iv[0][0], b: iv[0][1], t: `${dauerAn(p.art, p.t, p.T)} s` }] });
    },
  }),
  task({
    id: 'gr17', karte: 'akt', stufe: 3, familie: 'rechnen', src: TB('442'),
    title: 'Rührwerk mit Ein- und Ausschaltverzögerung',
    gen: erst({ t1: 2, t2: 5, a: 3, b: 7 }, () => {
      const t1 = rng(1, 4, 1), t2 = rng(2, 6, 1), a = rng(1, 4, 1);
      return { t1, t2, a, b: a + t1 + rng(1, 5, 1) };
    }),
    draw: (p) => B.aktionBild('4', { v: '–MA1', art: 'einaus', t: p.t1, sig: '–BG7', t2: p.t2, zusatz: 'Rührwerk' }),
    text: (p) => `Schritt 4 ist lange aktiv (über 20 s). Der Füllstandsensor –BG7 meldet von ${v(`${p.a} s`)} bis ${v(`${p.b} s`)} (nach Aktivierung). a) Wann schaltet der Rührwerkmotor –MA1 ein? b) Wann schaltet er aus?`,
    asks: (p) => { const r = einAus(p.t1, p.t2, p.a, p.b, 99)!; return [ganz('a) ein bei', r[0], 's'), ganz('b) aus bei', r[1], 's')]; },
    fehler: (p) => { const r = einAus(p.t1, p.t2, p.a, p.b, 99)!; return [r[0] !== p.a ? { ask: 0, v: p.a, msg: 'Die Zeit vor –BG7 ist die Einschaltverzögerung: erst t1 s nach der steigenden Flanke.' } : null, r[1] !== p.b ? { ask: 1, v: p.b, msg: 'Die Zeit nach –BG7 ist die Ausschaltverzögerung: der Motor läuft nach der fallenden Flanke noch t2 s.' } : null].filter((x): x is { ask: number; v: number; msg: string } => !!x); },
    tipps: () => ['«2s/–BG7/5s»: links Einschaltverzögerung, rechts Ausschaltverzögerung, Mitte das Signal.', 'Ein: Flanke von –BG7 (0 → 1) plus linke Zeit.', 'Aus: fallende Flanke von –BG7 (1 → 0) plus rechte Zeit.'],
    loesung: (p) => { const r = einAus(p.t1, p.t2, p.a, p.b, 99)!; return [`Ein: ${eq(`${p.a} s + ${p.t1} s = ${r[0]} s`)}`, `Aus: ${eq(`${p.b} s + ${p.t2} s = ${r[1]} s`)}`, 'Einschaltverzögerung links vom Signal, Ausschaltverzögerung rechts (TB S. 442).']; },
    loesungsbild: (p) => { const r = einAus(p.t1, p.t2, p.a, p.b, 99)!; return B.zeitDiagramm([{ name: 'Schritt 4', iv: [[0, r[1] + 2]] }, { name: '–BG7', iv: [[p.a, p.b]] }, { name: '–MA1', iv: [r] }], r[1] + 2); },
  }),
  task({
    id: 'gr18', karte: 'akt', stufe: 2, familie: 'kette', src: TB('443'),
    title: 'Gespeichert: wann ist –MB1 = 1?',
    gen: () => { const s1 = rng(2, 4, 1); return { s1, s2: rng(s1 + 1, 5, 1), o: mische(4) }; },
    draw: (p) => B.grafcetBild(speicherBloecke(p.s1, p.s2)),
    text: () => 'Der Ablauf läuft einmal von Schritt 1 bis Schritt 5 durch. In welchen Schritten hat –MB1 den Wert 1?',
    asks: (p) => {
      const g = baue(speicherBloecke(p.s1, p.s2)), z = start(g);
      const an: number[] = [];
      for (let i = 1; i <= 5; i++) {
        if (i > 1) ereignis(g, z, { [`–BG${i - 1}`]: 1 });
        if (ausgaenge(g, z)['–MB1']) an.push(i);
      }
      const ber = (a: number, b: number) => (a === b ? `nur in Schritt ${a}` : `in Schritt ${a} bis ${b}`);
      const richtig = ber(an[0], an[an.length - 1]);
      const kand: [string, string][] = [
        [ber(p.s1, p.s1), 'Das wäre eine kontinuierliche Aktion. «:=1» speichert den Wert über den Schritt hinaus.'],
        [ber(p.s1, p.s2), `In Schritt ${p.s2} wird –MB1:=0 beim Aktivieren gesetzt: –MB1 ist dort schon 0.`],
        [ber(p.s1, 5), `In Schritt ${p.s2} wird –MB1 wieder auf 0 gesetzt.`],
        [ber(1, p.s2 - 1), `Vor Schritt ${p.s1} ist –MB1 noch 0.`],
        [ber(p.s1 + 1, p.s2), 'Der Wert wird schon beim Aktivieren von Schritt ' + p.s1 + ' gesetzt.'],
      ];
      const falsch = kand.filter(([t], i) => t !== richtig && kand.findIndex(([u]) => u === t) === i);
      return [auswahl('–MB1 = 1', p.o, richtig, falsch.slice(0, 3))];
    },
    tipps: () => ['«–MB1:=1» mit Pfeil nach oben: Beim Aktivieren wird 1 gespeichert.', 'Der Wert bleibt, bis eine andere Aktion ihn überschreibt.', 'Suche den Schritt mit «–MB1:=0».'],
    loesung: (p) => [`Schritt ${p.s1} setzt ${eq('–MB1:=1')}, Schritt ${p.s2} setzt ${eq('–MB1:=0')}. Dazwischen bleibt der Wert gespeichert.`, `–MB1 = 1 in Schritt ${p.s1} bis ${p.s2 - 1}.`],
  }),
  task({
    id: 'gr19', karte: 'akt', stufe: 2, familie: 'waswaere', src: TB('443'),
    title: 'Ventil und Aktion: was macht der Zylinder?',
    gen: () => ({ f: rng(0, 2, 1), o: mische(3) }),
    draw: (p) => B.aktionBild('16', p.f === 2 ? setze('–QM1-14', 1) : k('–QM1-14')),
    text: (p) => `Ein Zylinder –MM1 wird über ein ${p.f === 1 ? 'bistabiles 5/2-Impulsventil' : 'monostabiles (federrückgestelltes) 5/2-Ventil'} –QM1 angesteuert. In Schritt 16 steht die Aktion im Bild. Schritt 16 wird verlassen, kein anderer Schritt steuert –QM1 an. Was macht der Zylinder?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Er fährt sofort wieder ein.', 'Monostabil mit kontinuierlicher Aktion: Nach dem Schritt wird 14 zu 0, die Feder schaltet das Ventil zurück.'],
        ['Er bleibt ausgefahren.', p.f === 1 ? 'Impulsventil: Es bleibt in der Schaltstellung, auch wenn das Signal 0 wird («mechanische Signalspeicherung»).' : 'Gespeichert «:=1»: Der Wert bleibt über den Schritt hinaus, das Ventil bleibt geschaltet.'],
        ['Er bleibt in der Mitte stehen.', 'Ein 5/2-Ventil hat keine Mittelstellung. Der Zylinder fährt in eine Endlage.'],
      ];
      return [ausListe('Zylinder', p.o, L, p.f === 0 ? 0 : 1, 3)];
    },
    tipps: () => ['Kontinuierlich: Die Variable ist nur 1, solange der Schritt aktiv ist.', 'Monostabil = Feder schaltet zurück. Bistabil (Impulsventil) = bleibt stehen.', '«:=1» speichert den Wert, bis eine andere Aktion ihn löscht.'],
    loesung: (p) => [p.f === 0 ? 'Er fährt ein: Die kontinuierliche Aktion endet mit dem Schritt, die Feder schaltet das Ventil zurück.' : p.f === 1 ? 'Er bleibt ausgefahren: Das Impulsventil speichert die Stellung (mechanische Signalspeicherung, TB S. 443).' : 'Er bleibt ausgefahren: Die gespeicherte Aktion –QM1-14:=1 bleibt, bis eine andere Aktion sie löscht (TB S. 443).'],
  }),
  task({
    id: 'gr20', karte: 'akt', stufe: 1, familie: 'schaetzen', src: TB('443'),
    title: 'Kopfrechnen: Zähler C:=C+1',
    gen: erst({ c0: 0, n: 12 }, () => ({ c0: pick([0, 5, 10, 20, 50]), n: rng(3, 30, 1) })),
    draw: () => B.grafcetBild([S(1, [], true), T(bx(E('–BG7'))), S(2, [setze('C', '+1'), k('–QM1-14')]), T(bx(E('–BG2'))), S(3, [k('–QM1-12')]), T(bx(E('–BG1')))]),
    text: (p) => `Der Zähler C steht am Anfang auf ${p.c0}. Der Ablauf läuft ${p.n}-mal ganz durch. Welchen Wert hat C danach?`,
    asks: (p) => {
      const g = baue([S(1, [], true), T(bx(E('–BG7'))), S(2, [setze('C', '+1')]), T(bx(E('–BG2'))), S(3), T(bx(E('–BG1')))]);
      const z = start(g, { C: p.c0 });
      for (let i = 0; i < p.n; i++) { ereignis(g, z, { '–BG7': 1 }); ereignis(g, z, { '–BG2': 1 }); ereignis(g, z, { '–BG1': 1 }); ereignis(g, z, {}); }
      return [ganz('C', z.sp.C)];
    },
    tipps: () => ['«C:=C+1» mit Pfeil: Bei jeder Aktivierung von Schritt 2 kommt 1 dazu.', 'Schritt 2 wird pro Durchlauf einmal aktiv.', 'C = Anfangswert + Anzahl Durchläufe.'],
    loesung: (p) => [`${eq(`C = ${p.c0} + ${p.n} · 1 = ${p.c0 + p.n}`)}`, 'Einsatz: Teile zählen, z. B. nach 50 Kisten die Palette wechseln.'],
  }),
  task({
    id: 'gr21', karte: 'akt', stufe: 2, familie: 'umgekehrt', src: TB('441–443'),
    title: 'Aktion aus dem Signal-Zeit-Diagramm',
    gen: () => ({ a: pick(['k', 'verz', 'begr', 'zverz'] as const), t: rng(2, 4, 1), T: rng(6, 9, 1), o: mische(4) }),
    draw: (p) => {
      const e = 1 + p.T, end = e + 3;
      const iv: [number, number][] = p.a === 'k' ? [[1, e]] : p.a === 'verz' ? [[1 + p.t, e]] : p.a === 'begr' ? [[1, 1 + p.t]] : [[1 + p.t, end]];
      return B.zeitDiagramm([{ name: 'Schritt 9', iv: [[1, e]] }, { name: '–MB1', iv }], end);
    },
    text: () => 'Das Signal-Zeit-Diagramm zeigt, wann Schritt 9 aktiv ist und wann –MB1 = 1 ist. Welche Aktion steht an Schritt 9?',
    asks: (p) => [auswahl('Aktion', p.o, AKT_NAME[p.a], (['k', 'verz', 'begr', 'zverz'] as const).filter((x) => x !== p.a).map((x) => [AKT_NAME[x], AKT_WARUM[x]] as [string, string]))],
    tipps: () => ['Beginnt –MB1 gleich mit dem Schritt oder später?', 'Endet –MB1 mit dem Schritt, früher oder bleibt es 1?', 'Bleibt es nach dem Schritt 1 → gespeichert.'],
    loesung: (p) => [`${AKT_NAME[p.a]}. ${AKT_WARUM[p.a]}`],
    loesungsbild: (p) => B.aktionBild('9', beispielAktion(p.a, p.t)),
  }),
  task({
    id: 'gr22', karte: 'akt', stufe: 3, familie: 'waswaere', src: `${TB('443')}, ${FK('572')}`,
    title: 'Aktion bei Ereignis',
    gen: () => ({ f: rng(0, 2, 1), o: mische(3) }),
    draw: () => B.grafcetBild([S(9, [], true), T(bx(E('–SF1'))), S(10, [{ v: '–MM2', art: 'ereignis', wert: 1, sig: '–BG2' }]), T(bx(E('–BG4'))), S(11, [k('–MB3')]), T(bx(E('–BG3')))]),
    text: (p) => [
      'Schritt 10 ist aktiv. Dann wechselt –BG2 von 0 auf 1. Später wird Schritt 10 verlassen. Welchen Wert hat –MM2 in Schritt 11?',
      '–BG2 ist schon 1, bevor Schritt 10 aktiv wird, und bleibt 1. Welchen Wert hat –MM2 in Schritt 11?',
      'Schritt 10 ist aktiv, –BG2 bleibt die ganze Zeit 0. Welchen Wert hat –MM2 in Schritt 11?',
    ][p.f],
    asks: (p) => {
      const g = baue([S(9, [], true), T(bx(E('–SF1'))), S(10, [{ v: '–MM2', art: 'ereignis', wert: 1, sig: '–BG2' }]), T(bx(E('–BG4'))), S(11), T(bx(E('–BG3')))]);
      const z = start(g, { '–MM2': 0 });
      const bg2 = p.f === 1 ? 1 : 0;
      ereignis(g, z, { '–SF1': 1, '–BG2': bg2 });
      ereignis(g, z, { '–BG2': bg2 });
      if (p.f === 0) ereignis(g, z, { '–BG2': 1 });
      ereignis(g, z, { '–BG4': 1, '–BG2': p.f === 2 ? 0 : 1 });
      const w = ausgaenge(g, z)['–MM2'];
      const L: [string, string][] = [
        ['–MM2 = 1, der Wert bleibt gespeichert.', 'Die steigende Flanke von –BG2 kam, während Schritt 10 aktiv war: –MM2:=1 wird gespeichert.'],
        ['–MM2 = 0, es gab kein Ereignis im Schritt.', 'Ohne Wechsel von –BG2 im aktiven Schritt 10 passiert nichts. Ein Signal, das schon 1 ist, ist kein Ereignis.'],
        ['–MM2 = 1 nur, solange –BG2 = 1 bleibt.', 'Falsch: Bei Ereignis wird gespeichert. Der Wert hängt danach nicht mehr von –BG2 ab.'],
      ];
      return [ausListe('–MM2', p.o, L, w ? 0 : 1, 3)];
    },
    tipps: () => ['Das Fähnchen bedeutet: Zuweisung beim Ereignis (Wechsel des Signals).', 'Das Ereignis zählt nur, wenn der Schritt dabei aktiv ist.', 'Gespeichert: Der Wert bleibt auch nach dem Schritt.'],
    loesung: (p) => [p.f === 0 ? 'Die Flanke 0 → 1 von –BG2 kam im aktiven Schritt 10: –MM2 = 1 und bleibt gespeichert.' : 'Im aktiven Schritt 10 wechselte –BG2 nicht von 0 auf 1. Es gab kein Ereignis: –MM2 bleibt 0.', 'TB S. 443: Aktion bei Ereignis, seitwärts weisender Pfeil (Fähnchen).'],
  }),

  // ===== Verzweigungen =====
  task({
    id: 'gr23', karte: 'verzw', stufe: 1, familie: 'bild', src: TB('444–445'),
    title: 'Alternativ oder parallel?',
    gen: () => ({ par: Math.random() < 0.5, o: mische(3) }),
    draw: (p) => B.grafcetBild(p.par ? ruehrBloecke() : altBloecke()),
    text: () => 'a) Welche Verzweigung zeigt der Grafcet? b) Wie viele Schritte der Verzweigung können höchstens gleichzeitig aktiv sein?',
    asks: (p) => {
      const L: [string, string][] = [
        ['alternative Verzweigung', 'Alternativ (Ablaufverzweigung): einfache Linie, jeder Zweig beginnt mit einer eigenen Transition. Nur ein Zweig läuft.'],
        ['parallele Verzweigung', 'Parallel (Ablaufspaltung): Doppellinie, eine gemeinsame Transition davor. Alle Zweige laufen gleichzeitig.'],
        ['Makroschritt', 'Ein Makroschritt ist ein einzelner Kasten mit M-Nummer (FK S. 571), keine Verzweigung.'],
      ];
      return [ausListe('a) Verzweigung', p.o, L, p.par ? 1 : 0, 3), ganz('b) gleichzeitig aktiv', p.par ? 2 : 1)];
    },
    tipps: () => ['Schau auf die waagrechten Linien: einfach oder doppelt?', 'Steht die Transition vor oder nach der waagrechten Linie?', 'Parallel: alle Zweige aktiv. Alternativ: nur einer.'],
    loesung: (p) => [p.par ? 'Parallele Verzweigung (Doppellinie, TB S. 444): 3A und 3B werden gleichzeitig aktiv, also 2 Schritte.' : 'Alternative Verzweigung (einfache Linie, TB S. 445): je nach –BG8 oder –BG9 läuft nur Zweig 3A oder 3B, also 1 Schritt.'],
  }),
  task({
    id: 'gr24', karte: 'verzw', stufe: 2, familie: 'kette', src: TB('444'),
    title: 'Parallele Zweige verfolgen',
    gen: () => ({ ord: pick([[0], [1], [0, 1], [1, 0], [0, 2], [0, 1, 2], [1, 0, 2], [0, 2, 1]]), o: mische(4) }),
    draw: () => B.grafcetBild(parGrafcet().bloecke),
    text: (p) => `–SJ1 wird gedrückt (alle Zylinder eingefahren). Danach:<br>${listeHtml(p.ord.map((i) => PAR_EV[i].name + '.'))}<br>Welche Schritte sind jetzt aktiv?`,
    asks: (p) => {
      const z = parLauf(p.ord);
      const r = aktivListe(z).join(' und ');
      const kand = ['2A und 2B', '3A und 2B', '2A', '3A', '4', '2B', '3A und 4'].filter((x) => x !== r);
      return [auswahl('aktiv', p.o, r, kand.slice(0, 3).map((x) => [x, x.includes('und') || x === '4' ? 'Prüfe, welche Transition freigegeben war und welche Meldung sie erfüllt.' : 'Bei paralleler Verzweigung bleiben beide Zweige aktiv, bis sie zusammengeführt werden.'] as [string, string]))];
    },
    tipps: () => ['Nach dem Start werden 2A und 2B gleichzeitig aktiv.', 'Jeder Zweig läuft für sich. Zweig A hat zwei Schritte, Zweig B nur einen.', 'Die Zusammenführung schaltet erst, wenn 3A UND 2B aktiv sind UND –BG1*–BG4 erfüllt ist.'],
    loesung: (p) => { const z = parLauf(p.ord); return [`Aktiv: ${eq(aktivListe(z).join(' und '))}.`, 'Die Transition nach der Doppellinie ist nur freigegeben, wenn die letzten Schritte aller Zweige aktiv sind (Synchronisation).']; },
    loesungsbild: (p) => B.grafcetBild(parGrafcet().bloecke, { aktiv: aktivListe(parLauf(p.ord)) }),
  }),
  task({
    id: 'gr25', karte: 'verzw', stufe: 2, familie: 'begruenden', src: TB('444'),
    title: 'Zusammenführung paralleler Zweige',
    gen: () => ({ o: mische(4) }),
    draw: () => B.grafcetBild(parGrafcet().bloecke, { aktiv: ['3A', '2B'] }),
    text: () => 'Zweig A ist fertig (Schritt 3A aktiv), Zweig B noch nicht (–MM2 fährt noch aus). –BG1 meldet schon «–MM1 eingefahren». Was passiert?',
    asks: (p) => [auswahl('Zusammenführung', p.o, '3A wartet, bis Zweig B fertig ist.', [
      ['Schritt 4 wird sofort aktiv.', 'Nein: Die Bedingung –BG1*–BG4 ist noch nicht erfüllt (–BG4 = 0).'],
      ['Zweig A beginnt wieder von vorn.', 'Nein: Es gibt keine Transition von 3A zurück zu 2A.'],
      ['Zweig B wird sofort abgebrochen.', 'Nein: Parallele Zweige laufen unabhängig. Keiner bricht den anderen ab.'],
    ])],
    tipps: () => ['Unter der unteren Doppellinie steht eine gemeinsame Transition.', 'Sie ist nur freigegeben, wenn 3A und 2B aktiv sind, und schaltet erst, wenn –BG1 UND –BG4 melden.', 'Der schnellere Zweig wartet.'],
    loesung: () => ['Die gemeinsame Transition (4) braucht –BG1*–BG4. –BG4 fehlt noch: Schritt 3A und 2B bleiben aktiv. Erst wenn –MM2 ausgefahren ist, wird Schritt 4 aktiv (Synchronisation).'],
  }),
  task({
    id: 'gr26', karte: 'verzw', stufe: 2, familie: 'kette', src: TB('445'),
    title: 'Dünnes oder dickes Werkstück?',
    gen: () => ({ duenn: Math.random() < 0.5, o: mische(4) }),
    draw: () => B.grafcetBild(altBloecke()),
    text: (p) => `Hubeinrichtung nach TB S. 445: Start (–SF1, Werkstück –BG7 da). –MM1 fährt aus, –BG2 meldet. Die Lichtschranke meldet über ${p.duenn ? '–BG8 ein dünnes' : '–BG9 ein dickes'} Werkstück. Welcher Schritt ist jetzt aktiv?`,
    asks: (p) => {
      const g = baue(altBloecke()), z = start(g);
      ereignis(g, z, { '–SF1': 1, '–BG7': 1 });
      ereignis(g, z, { '–BG2': 1, [p.duenn ? '–BG8' : '–BG9']: 1 });
      const r = aktivListe(z).join(' und ');
      return [auswahl('Schritt', p.o, r, ['3A', '3B', '3A und 3B', '4'].filter((x) => x !== r).map((x) => [x, x === '3A und 3B' ? 'Bei alternativer Verzweigung läuft nur ein Zweig.' : x === '4' ? 'Schritt 4 kommt erst nach dem Schwenkzylinder.' : 'Die Bedingung dieses Zweigs ist nicht erfüllt.'] as [string, string]))];
    },
    tipps: () => ['Einfache Linie = alternative Verzweigung: Jeder Zweig hat seine eigene erste Transition.', 'Links: –BG2*–BG8 (dünn). Rechts: –BG2*–BG9 (dick).', 'Nur der Zweig mit erfüllter Bedingung wird aktiv.'],
    loesung: (p) => [`${p.duenn ? '–BG2*–BG8' : '–BG2*–BG9'} ist erfüllt: Schritt ${p.duenn ? '3A' : '3B'} wird aktiv, der Schwenkzylinder fährt ${p.duenn ? 'ein (–MB4)' : 'aus (–MB3)'}.`],
    loesungsbild: (p) => { const g = baue(altBloecke()), z = start(g); ereignis(g, z, { '–SF1': 1, '–BG7': 1 }); ereignis(g, z, { '–BG2': 1, [p.duenn ? '–BG8' : '–BG9']: 1 }); return bildAktiv(g, z); },
  }),
  task({
    id: 'gr27', karte: 'verzw', stufe: 3, familie: 'fehler', src: TB('445'),
    title: 'Fehler finden: Bedingungen der Alternative',
    gen: () => ({ i: rng(0, 2, 1), o: mische(4) }),
    draw: () => B.grafcetBild([S(2, [k('–MB1')], true), ALT([T(EINS, '?'), S('3A', [k('–MB4')]), T(bx(E('–BG3')))], [T(EINS, '?'), S('3B', [k('–MB3')]), T(bx(E('–BG4')))])], { frageT: ['1', '3'], fehler: 'keinRueck' }),
    text: () => 'Nach Schritt 2 folgt eine alternative Verzweigung. Die beiden Transitionen dürfen nie gleichzeitig erfüllt sein. Welches Paar von Bedingungen (links / rechts) ist sicher?',
    asks: (p) => {
      const gut = [`–BG2*–BG8 / –BG2*–BG9`, `–SF1 / ${htmlB(NICHT(E('–SF1')))}`, `–BG2*–BG8 / –BG2*${htmlB(NICHT(E('–BG8')))}`][p.i];
      return [auswahl('sicheres Paar', p.o, gut, [
        ['–BG2 / –BG2*–BG9', 'Unsicher: Ist –BG9 = 1, sind beide erfüllt (–BG2 allein ist immer dabei).'],
        ['–SF1 / –SF2', 'Unsicher: Werden beide Taster gedrückt, sind beide Bedingungen erfüllt.'],
        ['–BG2*–BG8 / –BG2+–BG9', 'Unsicher: –BG2 allein erfüllt rechts schon die ODER-Bedingung.'],
      ])];
    },
    tipps: () => ['Gibt es eine Signalkombination, bei der links UND rechts 1 ergeben?', 'Ein Signal und sein Gegenteil (Überstrich) können nie gleichzeitig 1 sein.', 'Dünn (–BG8) und dick (–BG9) meldet die Lichtschranke nie gleichzeitig.'],
    loesung: () => ['Bei der alternativen Verzweigung darf immer nur eine Transition erfüllt sein (TB S. 445). Sicher sind Bedingungen, die sich gegenseitig ausschliessen: Signal und Gegenteil oder zwei Sensoren, die nie gleichzeitig melden.'],
  }),
  task({
    id: 'gr28', karte: 'verzw', stufe: 2, familie: 'bild', src: TB('444'),
    title: 'Rührwerk: was ist eingeschaltet?',
    gen: () => ({ s: pick(['2', '3', '4'] as const), o: mische(4) }),
    draw: () => B.grafcetBild(ruehrBloecke()),
    text: (p) => `Mischen von zwei Flüssigkeiten (TB S. 444). ${p.s === '2' ? 'Schritt 2 ist aktiv.' : p.s === '3' ? 'Schritte 3A und 3B sind aktiv.' : 'Schritt 4 wurde soeben durchlaufen, Schritt 1 ist aktiv.'} Welche Variablen haben jetzt den Wert 1?`,
    asks: (p) => {
      const g = baue(ruehrBloecke()), z = start(g, { '–QM1': 0, '–QM2': 0, '–MA1': 0 });
      ereignis(g, z, { '–SF1': 1 });
      if (p.s !== '2') ereignis(g, z, { '–BG1': 1 });
      if (p.s === '4') ereignis(g, z, { '–BG1': 1, '–BG2': 1 });
      const a = ausgaenge(g, z);
      const an = ['–QM1', '–QM2', '–MA1'].filter((x) => a[x]);
      const r = an.length ? an.join(' und ') : 'keine';
      const kand = ['–QM1', '–QM2 und –MA1', '–QM1 und –QM2', '–MA1', 'keine', '–QM1 und –MA1'].filter((x) => x !== r);
      return [auswahl('Wert 1', p.o, r, kand.slice(0, 3).map((x) => [x, 'Gehe die gespeicherten Aktionen der Reihe nach durch: :=1 setzt, :=0 löscht.'] as [string, string]))];
    },
    tipps: () => ['Alle Aktionen sind gespeichert (Pfeil nach oben, «:=»).', 'Schritt 2: Ventil –QM1 auf. Schritt 3B: –QM1 zu, –QM2 auf. Schritt 3A: Rührwerk ein.', 'Schritt 4 löscht –MA1 und –QM2.'],
    loesung: (p) => [p.s === '2' ? 'Nur –QM1 = 1 (Flüssigkeit 1 läuft ein).' : p.s === '3' ? '–QM2 und –MA1 = 1: Flüssigkeit 2 läuft ein, das Rührwerk dreht. –QM1 wurde in 3B auf 0 gesetzt.' : 'Keine: Schritt 4 setzt –MA1:=0 und –QM2:=0, –QM1 ist seit 3B schon 0.', 'Hinweis: Im Tabellenbuch steht bei 3A «–MA1:=0», gemeint ist das Einschalten (:=1), wie der Kommentar sagt.'],
  }),

  // ===== Weg-Schritt-Diagramm =====
  task({
    id: 'gr29', karte: 'weg', stufe: 1, familie: 'bild', src: TB('435'),
    title: 'Weg-Schritt-Diagramm lesen',
    gen: erst({ a: '1+ 2+ 2- 1-', f: [1, 2, 3], o: [0, 1, 2, 3] }, () => ({ a: pick(ABL2), f: mische(7), o: mische(4) })),
    draw: (p) => B.wegSchritt(ablauf(p.a)),
    text: () => 'Welche Kurzschreibweise passt zum Weg-Schritt-Diagramm? (+ = ausfahren, – = einfahren)',
    asks: (p) => {
      const andere = ABL2.filter((x) => x !== p.a);
      return [auswahl('Ablauf', p.o, zyklusText(ablauf(p.a)), p.f.slice(0, 3).map((j) => [zyklusText(ablauf(andere[j])), 'Vergleiche Linie für Linie, welcher Zylinder sich zuerst bewegt.'] as [string, string]))];
    },
    tipps: () => ['Steigende Linie = Zylinder fährt aus (+). Fallende Linie = fährt ein (–).', 'Lies von links nach rechts, Feld für Feld.', 'Bewegen sich zwei Linien im selben Feld, stehen sie in Klammern.'],
    loesung: (p) => [`${eq(zyklusText(ablauf(p.a)))}`, 'TB S. 435: Darstellung der Schrittfolge (nicht genormt) und Funktionsdiagramm (wird durch Grafcet ersetzt).'],
  }),
  task({
    id: 'gr30', karte: 'weg', stufe: 2, familie: 'umgekehrt', src: `${TB('435')}, ${FK('573')}`,
    title: 'Zeile im Weg-Schritt-Diagramm ergänzen',
    gen: () => { const a = pick([...ABL2, ...ABL3.slice(0, 2)]); const ab = ablauf(a); const zi = pick(zylinderIn(ab)); return { a, zi, aus: Math.random() < 0.5 }; },
    draw: (p) => B.wegSchritt(ablauf(p.a), { frageZyl: p.zi }),
    text: (p) => `Ablauf: ${zyklusText(ablauf(p.a))}. Die Zeile von –MM${p.zi} fehlt. a) Zwischen Linie k und k + 1 fährt –MM${p.zi} ${p.aus ? 'aus' : 'ein'}: Wie gross ist k? b) In welchem Grafcet-Schritt passiert das (Schritt 1 = Grundstellung)?`,
    asks: (p) => {
      const ab = ablauf(p.a);
      const i = ab.findIndex((g) => g.some((b) => zyl(b) === p.zi && raus(b) === p.aus));
      return [ganz('a) k', i + 1), ganz('b) Schritt', i + 2)];
    },
    fehler: (p) => { const i = ablauf(p.a).findIndex((g) => g.some((b) => zyl(b) === p.zi && raus(b) === p.aus)); return [{ ask: 1, v: i + 1, msg: 'Im Grafcet ist Schritt 1 die Grundstellung. Die erste Bewegung läuft in Schritt 2.' }]; },
    tipps: () => ['Jedes Feld zwischen zwei Linien ist eine Bewegungsgruppe der Kurzschreibweise.', 'Zähle in der Kurzschreibweise bis zur gesuchten Bewegung (Klammern zählen als ein Feld).', 'Grafcet-Schritt = Feld + 1, weil Schritt 1 die Grundstellung ist (TB S. 435).'],
    loesung: (p) => {
      const ab = ablauf(p.a);
      const i = ab.findIndex((g) => g.some((b) => zyl(b) === p.zi && raus(b) === p.aus));
      return [`–MM${p.zi}${p.aus ? '+' : '–'} ist Gruppe ${i + 1}: Feld zwischen Linie ${i + 1} und ${i + 2}, im Grafcet ${eq(`Schritt ${i + 2}`)}.`];
    },
    loesungsbild: (p) => B.wegSchritt(ablauf(p.a)),
  }),
  task({
    id: 'gr31', karte: 'weg', stufe: 2, familie: 'bild', src: `${TB('435, 440')}, ${FK('573')}`,
    title: 'Vom Grafcet zum Weg-Schritt-Diagramm',
    gen: () => { const a = pick(ABL2); return { a, li: rng(2, ablauf(a).length, 1), o1: mische(3), o2: mische(3) }; },
    draw: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke),
    text: (p) => `Der Grafcet steuert zwei Zylinder mit 5/2-Impulsventilen (–QMi-14 = ausfahren, –QMi-12 = einfahren). Welche Stellung haben die Zylinder im Weg-Schritt-Diagramm an Linie ${p.li}? a) –MM1, b) –MM2`,
    asks: (p) => {
      const st = stellungen(ablauf(p.a));
      const L = (w: number): [string, string][] => [
        ['ausgefahren (1)', w ? 'Richtig gelesen.' : 'Der Zylinder ist an dieser Linie eingefahren.'],
        ['eingefahren (0)', w ? 'Der Zylinder wurde vorher ausgefahren und noch nicht eingefahren.' : 'Richtig gelesen.'],
        ['zwischen den Endlagen', 'An den Linien steht jeder Zylinder in einer Endlage. Bewegt wird nur im Feld dazwischen.'],
      ];
      return [ausListe('a) –MM1', p.o1, L(st[1][p.li - 1]), st[1][p.li - 1] ? 0 : 1, 3), ausListe('b) –MM2', p.o2, L(st[2][p.li - 1]), st[2][p.li - 1] ? 0 : 1, 3)];
    },
    tipps: () => ['Linie 1 = Grundstellung, alles eingefahren.', 'Die Bewegung im Grafcet-Schritt k + 1 endet an Linie k + 1 (Schritt 2 → Linie 2).', 'Verfolge –QM1-14 und –QM1-12 von oben bis zum Schritt vor der Linie.'],
    loesung: (p) => { const st = stellungen(ablauf(p.a)); return [`An Linie ${p.li}: –MM1 ${st[1][p.li - 1] ? 'ausgefahren (1)' : 'eingefahren (0)'}, –MM2 ${st[2][p.li - 1] ? 'ausgefahren (1)' : 'eingefahren (0)'}.`, `Ablauf ${zyklusText(ablauf(p.a))}.`]; },
    loesungsbild: (p) => B.wegSchritt(ablauf(p.a)),
  }),
  task({
    id: 'gr32', karte: 'weg', stufe: 2, familie: 'bild', src: TB('435, 444–445'),
    title: 'Signal-Schritt-Diagramm: Endschalter',
    gen: () => { const a = pick(ABL2); return { a, li: rng(2, ablauf(a).length, 1), o: mische(4) }; },
    draw: (p) => B.wegSchritt(ablauf(p.a)),
    text: (p) => `–MM1 hat die Endschalter –BG1 (eingefahren) und –BG2 (ausgefahren), –MM2 hat –BG3 und –BG4. Welche Endschalter melden an Linie ${p.li} den Wert 1?`,
    asks: (p) => {
      const st = stellungen(ablauf(p.a));
      const komb = (a: number, b: number) => `${a ? '–BG2' : '–BG1'} und ${b ? '–BG4' : '–BG3'}`;
      const r = komb(st[1][p.li - 1], st[2][p.li - 1]);
      const alle = [komb(0, 0), komb(1, 0), komb(0, 1), komb(1, 1)].filter((x) => x !== r);
      return [auswahl('Endschalter', p.o, r, alle.map((x) => [x, 'Lies an der Linie ab, ob der Zylinder oben (1, ausgefahren) oder unten (0, eingefahren) steht.'] as [string, string]))];
    },
    tipps: () => ['Oben = ausgefahren = gerader Endschalter (–BG2, –BG4).', 'Unten = eingefahren = ungerader Endschalter (–BG1, –BG3).', 'Pro Zylinder meldet genau einer der beiden.'],
    loesung: (p) => { const st = stellungen(ablauf(p.a)); return [`An Linie ${p.li}: –MM1 ${st[1][p.li - 1] ? 'aus → –BG2' : 'ein → –BG1'}, –MM2 ${st[2][p.li - 1] ? 'aus → –BG4' : 'ein → –BG3'}.`]; },
    loesungsbild: (p) => B.wegSchritt(ablauf(p.a), { signale: true }),
  }),
  task({
    id: 'gr33', karte: 'weg', stufe: 1, familie: 'rechnen', src: `${TB('435, 445')}, ${FK('573')}`,
    title: 'Wie viele Schritte?',
    gen: erst({ a: '1+ 2+ 2- 1-' }, () => ({ a: pick([...ABL2, ...ABL3]) })),
    draw: (p) => B.wegSchritt(ablauf(p.a)),
    text: (p) => `Ablauf: ${zyklusText(ablauf(p.a))} (Klammer = gleichzeitig). Für jede Bewegungsgruppe gibt es einen Schritt, dazu den Anfangsschritt. a) Wie viele Schritte hat der Grafcet? b) Wie viele Transitionen?`,
    asks: (p) => { const n = ablauf(p.a).length + 1; return [ganz('a) Schritte', n), ganz('b) Transitionen', n)]; },
    fehler: (p) => {
      const ab = ablauf(p.a), alle = ab.flat().length;
      return alle !== ab.length ? [{ ask: 0, v: alle + 1, msg: 'Gleichzeitige Bewegungen in Klammern laufen im selben Schritt.' }] : [{ ask: 0, v: ab.length, msg: 'Der Anfangsschritt (Grundstellung) kommt dazu.' }];
    },
    tipps: () => ['Zähle die Gruppen der Kurzschreibweise (eine Klammer = eine Gruppe).', 'Anfangsschritt dazuzählen.', 'In einer geschlossenen Kette gibt es gleich viele Transitionen wie Schritte (die letzte führt zurück).'],
    loesung: (p) => { const n = ablauf(p.a).length; return [`${n} Bewegungsgruppen + Anfangsschritt = ${eq(`${n + 1} Schritte`)}.`, `Transitionen: Start + nach jeder Gruppe eine = ${n + 1}.`]; },
    loesungsbild: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke),
  }),
  task({
    id: 'gr34', karte: 'weg', stufe: 3, familie: 'rechnen', src: TB('435'),
    title: 'Taktzeit aus dem Ablauf',
    gen: erst({ a: '1+ 2+ 2- 1-', ta: [2, 1.5], te: [1.5, 1], w: 2 }, () => ({
      a: pick(ABL2.slice(0, 6)), ta: [pick([1, 1.5, 2, 2.5]), pick([0.5, 1, 1.5, 2])], te: [pick([1, 1.5, 2]), pick([0.5, 1, 1.5])], w: pick([0, 1, 2, 3]),
    })),
    draw: (p) => B.wegSchritt(ablauf(p.a)),
    text: (p) => `Ablauf ${zyklusText(ablauf(p.a))}. Fahrzeiten: –MM1 aus ${fmt(p.ta[0], 1)} s, ein ${fmt(p.te[0], 1)} s; –MM2 aus ${fmt(p.ta[1], 1)} s, ein ${fmt(p.te[1], 1)} s.${p.w ? ` Nach dem Ausfahren von –MM2 wartet die Transition ${v(`${p.w} s`)} (Bedingung ${p.w}s/–BG4).` : ''} Schaltzeiten vernachlässigt. Wie lange dauert ein Zyklus?`,
    asks: (p) => [{ k: 'Zykluszeit', unit: 's', v: taktzeit(p), d: 1 }],
    tipps: () => ['Die Bewegungen laufen nacheinander. Zähle alle Fahrzeiten zusammen.', 'Dazu kommt die Wartezeit an –BG4.', 'Gleichzeitige Bewegungen zählen nur einmal (die längere).'],
    loesung: (p) => { const t = taktzeit(p); return [`Summe der Fahrzeiten${p.w ? ' plus Wartezeit' : ''}: ${eq(`t = ${fmt(p.ta[0] + p.te[0] + p.ta[1] + p.te[1], 1)} s${p.w ? ` + ${p.w} s` : ''} = ${fmt(t, 1)} s`)}`, 'Im Code wurde die Anlage Schritt für Schritt simuliert (Ventile, Zylinder, Endschalter).']; },
  }),

  // ===== Schaltplanentwurf =====
  task({
    id: 'gr35', karte: 'entwurf', stufe: 1, familie: 'kette', src: `${FK('570, 573')}, ${TB('435, 440')}`,
    title: 'Systematischer Entwurf: Reihenfolge',
    gen: () => ({ i: rng(0, 4, 1), o: mische(4), f: mische(4) }),
    draw: () => B.vorrichtung('hub'),
    text: (p) => `Eine Ablaufsteuerung wird in fünf Arbeitsschritten systematisch entworfen. Was kommt an ${p.i + 1}. Stelle?`,
    asks: (p) => {
      const andere = ENTWURF.filter((_, j) => j !== p.i);
      return [auswahl(`${p.i + 1}. Stelle`, p.o, ENTWURF[p.i], p.f.slice(0, 3).map((j) => [andere[j], `Das ist Arbeitsschritt ${ENTWURF.indexOf(andere[j]) + 1}.`] as [string, string]))];
    },
    tipps: () => ['Zuerst verstehen, was die Anlage tun soll.', 'Dann den Ablauf kurz aufschreiben, daraus den Grafcet.', 'Erst am Schluss Bauteile, Leitungen und Test.'],
    loesung: () => [ENTWURF.map((t, i) => `${i + 1}. ${t}`).join('<br>'), 'Grafcet beschreibt den Ablauf geräteneutral. Erst danach wählt man die Technik (Pneumatik, Elektropneumatik, SPS, FK S. 571).'],
  }),
  task({
    id: 'gr36', karte: 'entwurf', stufe: 2, familie: 'umgekehrt', src: `${TB('440')}, ${FK('573')}`,
    title: 'Transitionsbedingung ergänzen',
    gen: () => { const a = pick(ABL2.slice(0, 6)); return { a, t: rng(2, ablauf(a).length + 1, 1), o: mische(4) }; },
    draw: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke, { frageT: String(p.t) }),
    text: (p) => `Ablauf ${zyklusText(ablauf(p.a))}. Endschalter wie TB S. 440: –MM1 ein –BG1, aus –BG2; –MM2 ein –BG3, aus –BG4. Welche Bedingung gehört an Transition (${p.t})?`,
    asks: (p) => {
      const b = ablauf(p.a)[p.t - 2][0];
      const r = sensor(b);
      const alle = ['–BG1', '–BG2', '–BG3', '–BG4'].filter((x) => x !== r);
      return [auswahl(`(${p.t})`, p.o, r, alle.map((x) => [x, `${x} meldet eine andere Endlage. Nach «${bewegungText(b)}» wird die Endlage dieser Bewegung abgefragt.`] as [string, string]))];
    },
    tipps: () => ['Die Transition unter einem Schritt fragt ab, ob seine Bewegung fertig ist.', 'Welche Aktion steht im Schritt darüber? –QMi-14 = ausfahren, –QMi-12 = einfahren.', 'Ausgefahren = gerade Nummer (–BG2, –BG4), eingefahren = ungerade.'],
    loesung: (p) => { const b = ablauf(p.a)[p.t - 2][0]; return [`Schritt ${p.t}: ${bewegungText(b)} (${ventilAktion(b)}). Die Transition fragt ab: ${eq(sensor(b))}.`]; },
    loesungsbild: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke, { markT: [String(p.t)] }),
  }),
  task({
    id: 'gr37', karte: 'entwurf', stufe: 2, familie: 'umgekehrt', src: `${TB('440, 443')}, ${FK('573')}`,
    title: 'Aktion ergänzen',
    gen: () => { const a = pick(ABL2.slice(0, 6)); return { a, s: rng(2, ablauf(a).length + 1, 1), o: mische(4) }; },
    draw: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke, { frageS: String(p.s) }),
    text: (p) => `Ablauf ${zyklusText(ablauf(p.a))}. Die Zylinder haben 5/2-Impulsventile –QM1 und –QM2 (14 = ausfahren, 12 = einfahren). Welche Aktion steht in Schritt ${p.s}?`,
    asks: (p) => {
      const r = ventilAktion(ablauf(p.a)[p.s - 2][0]);
      const alle = ['–QM1-14', '–QM1-12', '–QM2-14', '–QM2-12'].filter((x) => x !== r);
      return [auswahl(`Schritt ${p.s}`, p.o, r, alle.map((x) => [x, 'Schau, welche Bedingung unter dem Schritt steht: Sie verrät die Bewegung.'] as [string, string]))];
    },
    tipps: () => ['Die Transition unter dem Schritt zeigt, welche Endlage erreicht werden soll.', '–BG2 = –MM1 ausgefahren → –QM1-14. –BG1 = eingefahren → –QM1-12.', '–BG4 / –BG3 gehören zu –MM2 und –QM2.'],
    loesung: (p) => { const b = ablauf(p.a)[p.s - 2][0]; return [`Schritt ${p.s}: ${bewegungText(b)} → ${eq(ventilAktion(b))}. Danach fragt die Transition ${sensor(b)} ab.`]; },
    loesungsbild: (p) => B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke),
  }),
  task({
    id: 'gr38', karte: 'entwurf', stufe: 2, familie: 'begruenden', src: FK('576'),
    title: 'Signalüberschneidung',
    gen: () => ({ q: rng(0, 1, 1), o: mische(4) }),
    draw: () => B.wegSchritt(ablauf('1+ 2+ 2- 1-'), { namen: { 1: '–MM1', 2: '–MM2' } }),
    text: (p) => p.q === 0
      ? 'Bei Pneumatik-Steuerungen mit Impulsventilen und Rollenventilen kann eine «Signalüberschneidung» auftreten. Was ist das?'
      : 'Wie verhindert man in der Pneumatik eine Signalüberschneidung an einem Impulsventil?',
    asks: (p) => p.q === 0
      ? [auswahl('Signalüberschneidung', p.o, 'An einem Impulsventil stehen 14 und 12 gleichzeitig an.', [
        ['Zwei Zylinder fahren im selben Schritt gleichzeitig aus.', 'Gleichzeitige Bewegungen sind erlaubt, keine Störung.'],
        ['Ein Endschalter meldet zwei Endlagen gleichzeitig an.', 'Ein Endschalter meldet nur eine Endlage.'],
        ['Zwei Transitionen im Grafcet schalten gleichzeitig.', 'Das ist bei parallelen Abläufen normal.'],
      ])]
      : [auswahl('Abhilfe', p.o, 'mit einer Kaskade und einem Umschaltventil', [
        ['mit einem Drosselrückschlagventil in der Abluft', 'Die Drossel stellt nur die Geschwindigkeit ein.'],
        ['mit einem Schnellentlüftungsventil am Zylinder', 'Das macht den Rückhub schneller, löst die Überschneidung nicht.'],
        ['mit einem grösseren Kolbendurchmesser', 'Mehr Kraft ändert nichts an den Signalen.'],
      ])],
    tipps: () => ['Ein Impulsventil hat zwei Steueranschlüsse: 14 und 12.', 'Liegt das alte Signal noch an, wenn das neue kommt, kann das Ventil nicht umschalten.', 'Abhilfe nach FK S. 576: Kaskadensteuerung (Umschaltventil versorgt nur die nötigen Signale), Zeitglied oder Rollenhebel mit Leerrücklauf.'],
    loesung: () => ['Signalüberschneidung: Am Impulsventil liegen die Signale 14 und 12 gleichzeitig an, es kann nicht umschalten (FK S. 576).', 'Abhilfe: Kaskadensteuerung mit Umschaltventil (–QM3), Zeitglied zum Abschalten eines Signals oder Rollenhebelventil mit Leerrücklauf. Im Grafcet mit SPS: getrennte Schritte, gespeicherte Aktionen.'],
  }),
  task({
    id: 'gr39', karte: 'entwurf', stufe: 1, familie: 'begruenden', src: FK('570'),
    title: 'Womit entwirft man was?',
    gen: () => ({ ab: Math.random() < 0.5, o: mische(4) }),
    draw: () => B.grafcetBild(grafcetAus(ablauf('1+ 1-')).bloecke),
    text: (p) => p.ab ? 'Mit welchem Mittel entwirft man eine Ablaufsteuerung (sequentiell)?' : 'Welches Mittel gehört NICHT zum Entwurf einer Verknüpfungssteuerung (kombinatorisch)?',
    asks: (p) => [auswahl('Mittel', p.o, 'GRAFCET', [
      ['Funktionstabelle', 'Funktionstabelle: für Verknüpfungssteuerungen (alle Kombinationen der Eingänge).'],
      ['Funktionsgleichung', 'Funktionsgleichung: für Verknüpfungssteuerungen, z. B. A = E1*E2.'],
      ['Logikplan', 'Logikplan (Funktionsplan): Verknüpfungssteuerungen mit &, ≥1, 1.'],
    ])],
    tipps: () => ['Kombinatorisch: Ausgang = Verknüpfung der Eingänge, ohne Reihenfolge.', 'Sequentiell: Schritte nacheinander.', 'FK S. 570, Tabelle «Steuerungsarten».'],
    loesung: () => ['Verknüpfungssteuerungen: Funktionstabelle, Funktionsgleichung, Funktionsplan (Logikplan). Ablaufsteuerungen: GRAFCET (DIN EN 60848), FK S. 570.'],
  }),
  task({
    id: 'gr40', karte: 'entwurf', stufe: 3, familie: 'begruenden', src: TB('443'),
    title: 'Zwei Spulen, zwei Aktionen',
    gen: () => ({ o: mische(4) }),
    draw: () => B.aktionBild('20', setze('–MB5', 1)),
    text: () => 'Ein bistabiles 5/2-Impulsventil hat die Magnetspulen –MB5 (ausfahren) und –MB6 (einfahren). Warum setzt man im Schritt «–MB5:=1» UND «–MB6:=0» (TB S. 443)?',
    asks: (p) => [auswahl('Grund', p.o, 'Damit nie beide Spulen gleichzeitig 1 sind.', [
      ['Damit der Zylinder schneller ausfährt.', 'Die Geschwindigkeit stellt man mit Drosseln ein, nicht mit den Spulen.'],
      ['Damit der Zähler C nicht weiterzählt.', 'Mit dem Zähler hat das nichts zu tun.'],
      ['Damit das Ventil bei Stromausfall öffnet.', 'Das ist eine Eigenschaft des monostabilen Ventils (Feder), nicht der Aktionen.'],
    ])],
    tipps: () => ['Gespeicherte Variablen bleiben 1, bis man sie löscht.', 'Wäre –MB6 von früher noch 1, hätte das Ventil zwei Signale.', 'Das wäre eine Signalüberschneidung.'],
    loesung: () => ['Gespeicherte Werte bleiben über den Schritt hinaus. Darum setzt man in einem Schritt immer beide Spulen: die eine auf 1, die andere auf 0. So gibt es keine Signalüberschneidung (TB S. 443).'],
  }),

  // ===== Kreative Aufgaben =====
  task({
    id: 'gr41', karte: 'trans', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe (Alltag)',
    title: 'Fussgängerampel als Grafcet',
    gen: erst({ t: [3, 2, 10, 2] }, () => ({ t: [rng(2, 4, 1), rng(1, 3, 1), rng(8, 15, 1), rng(1, 3, 1)] })),
    draw: (p) => B.grafcetBild(ampelBloecke(p.t)),
    text: () => 'Eine Fussgängerampel als Grafcet. Ein Fussgänger drückt den Taster –SF1. a) Nach wie vielen Sekunden bekommt er Grün? b) Nach wie vielen Sekunden nach dem Drücken ist wieder Schritt 1 aktiv (Autos grün)?',
    asks: (p) => {
      const g = baue(ampelBloecke(p.t)), z = start(g);
      ereignis(g, z, { '–SF1': 1 }); ereignis(g, z, { '–SF1': 0 });
      let tg = 0, te = 0;
      for (let i = 1; i <= 400; i++) { warte(g, z, {}, 0.1); if (!tg && z.aktiv.has('4')) tg = i / 10; if (tg && z.aktiv.has('1')) { te = i / 10; break; } }
      return [ganz('a) bis Fussgänger grün', Math.round(tg), 's'), ganz('b) bis Autos grün', Math.round(te), 's')];
    },
    tipps: () => ['Schritt 2 (Autos gelb) dauert so lange, wie an seiner Transition steht.', 'a) Zeiten von Schritt 2 und 3 zusammenzählen.', 'b) Alle vier Zeiten zusammenzählen.'],
    loesung: (p) => { const [a, b, c, d] = p.t; return [`a) ${eq(`${a} s + ${b} s = ${a + b} s`)} (gelb, dann Autos rot).`, `b) ${eq(`${a} + ${b} + ${c} + ${d} = ${a + b + c + d} s`)}.`, 'Alle Aktionen sind kontinuierlich: Die Lampe leuchtet, solange ihr Schritt aktiv ist.']; },
  }),
  task({
    id: 'gr42', karte: 'entwurf', stufe: 2, familie: 'umgekehrt', src: `eigene Aufgabe nach ${FK('573, 575')}`,
    title: 'Vorrichtung: Ablauf aufschreiben',
    gen: () => { const art = pick(['stanz', 'bohr', 'hub', 'praege'] as B.Vorrichtung[]); return { art, i: rng(0, VORRICHTUNG_AB[art].length - 1, 1), o: mische(4) }; },
    draw: (p) => B.vorrichtung(p.art),
    text: (p) => `${B.VORRICHTUNG_NAME[p.art]}: ${VORRICHTUNG_AB[p.art][p.i].text} a) Welche Kurzschreibweise passt? b) Wie viele Schritte hat der Grafcet mit Anfangsschritt?`,
    asks: (p) => {
      const ab = ablauf(VORRICHTUNG_AB[p.art][p.i].ab);
      const r = zyklusText(ab);
      const kand = [...ABL2].map((x) => zyklusText(ablauf(x))).filter((x) => x !== r);
      const nah = kand.filter((x) => x.slice(0, 6) === r.slice(0, 6));
      const fl = [...nah, ...kand.filter((x) => !nah.includes(x))].slice(0, 3);
      return [auswahl('a) Ablauf', p.o, r, fl.map((x) => [x, 'Vergleiche die Reihenfolge Wort für Wort mit dem Text.'] as [string, string])), ganz('b) Schritte', ab.length + 1)];
    },
    tipps: () => ['Spannen = –MM1+. Stanzen, Bohren, Prägen = –MM2+.', '«gleichzeitig» = beide Bewegungen in einer Klammer, ein Schritt.', 'Schritte = Bewegungsgruppen + Anfangsschritt.'],
    loesung: (p) => { const ab = ablauf(VORRICHTUNG_AB[p.art][p.i].ab); return [`a) ${eq(zyklusText(ab))}`, `b) ${ab.length} Gruppen + Anfangsschritt = ${ab.length + 1} Schritte.`]; },
    loesungsbild: (p) => B.grafcetBild(grafcetAus(ablauf(VORRICHTUNG_AB[p.art][p.i].ab)).bloecke),
  }),
  task({
    id: 'gr43', karte: 'weg', stufe: 3, familie: 'kette', src: `eigene Aufgabe nach ${TB('435')}`,
    title: 'Bohrvorrichtung mit Verweilzeit',
    gen: erst({ tb: 3, w: 2, ts: 1 }, () => ({ tb: pick([2, 2.5, 3, 4]), w: pick([1, 2, 3]), ts: pick([0.5, 1, 1.5]) })),
    draw: () => B.vorrichtung('bohr'),
    text: (p) => `Bohrvorrichtung: –MM1 spannt (${fmt(p.ts, 1)} s), –MM2 senkt die Bohreinheit (${fmt(p.tb, 1)} s). Unten bleibt der Bohrer ${p.w} s stehen (Transition ${p.w}s/–BG4), dann fährt –MM2 hoch (${fmt(p.ts, 1)} s) und –MM1 löst (${fmt(p.ts, 1)} s). a) Wie lange ist Schritt 3 (Bohren) aktiv? b) Wie lange dauert ein ganzer Zyklus?`,
    asks: (p) => {
      const g = grafcetAus(ablauf('1+ 2+ 2- 1-'), { warten: { 1: p.w } });
      const sp = simuliere(g, [1, 2], (b) => (b === '2+' ? p.tb : p.ts));
      const t3 = sp.schritte[2][1] - sp.schritte[1][1];
      return [{ k: 'a) Schritt 3', unit: 's', v: Math.round(t3 * 10) / 10, d: 1 }, { k: 'b) Zyklus', unit: 's', v: Math.round(sp.zyklus * 10) / 10, d: 1 }];
    },
    fehler: (p) => [{ ask: 0, v: p.tb, msg: 'Die Transition 2s/–BG4 wartet zusätzlich, nachdem –BG4 meldet: Bohrzeit plus Verweilzeit.' }],
    tipps: () => ['Schritt 3 beginnt, wenn –MM2 losfährt, und endet erst nach der Verweilzeit unten.', 'a) Fahrzeit nach unten + Verweilzeit.', 'b) Alle Fahrzeiten + Verweilzeit.'],
    loesung: (p) => [`a) ${eq(`${fmt(p.tb, 1)} s + ${p.w} s = ${fmt(p.tb + p.w, 1)} s`)}`, `b) ${eq(`${fmt(p.ts, 1)} + ${fmt(p.tb, 1)} + ${p.w} + ${fmt(p.ts, 1)} + ${fmt(p.ts, 1)} = ${fmt(3 * p.ts + p.tb + p.w, 1)} s`)}`, 'Ablauf –MM1+ –MM2+ –MM2– –MM1– wie das Biegewerkzeug im TB S. 435.'],
    loesungsbild: (p) => B.grafcetBild(grafcetAus(ablauf('1+ 2+ 2- 1-'), { warten: { 1: p.w } }).bloecke),
  }),
  task({
    id: 'gr44', karte: 'entwurf', stufe: 3, familie: 'fehler', src: TB('440–445'),
    title: 'Fehler im Grafcet finden',
    gen: () => ({ f: rng(0, FEHLER.length - 1, 1), a: pick(ABL2.slice(0, 6)), i: rng(1, 3, 1), o: mische(4), w: mische(5) }),
    draw: (p) => fehlerBild(p),
    text: () => 'Im Grafcet steckt genau ein Fehler. Welcher?',
    asks: (p) => {
      const r = FEHLER[p.f];
      const andere = FEHLER.filter((_, j) => j !== p.f);
      return [auswahl('Fehler', p.o, r.t, p.w.slice(0, 3).map((j) => [andere[j].t, 'Prüfe das im Bild: Dieser Teil ist richtig gezeichnet.'] as [string, string]))];
    },
    tipps: () => ['Prüfe der Reihe nach: Anfangsschritt, Wechsel Schritt/Transition, Rückführung.', 'Passen die Endschalter zu den Bewegungen (aus = gerade Nummer)?', 'Parallele Verzweigung = Doppellinie.'],
    loesung: (p) => [`${FEHLER[p.f].t} ${FEHLER[p.f].warum}`],
    loesungsbild: (p) => FEHLER[p.f].id === 'parEinfach' ? B.grafcetBild(parGrafcet().bloecke) : B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke),
  }),
  task({
    id: 'gr45', karte: 'akt', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe (Alltag) nach TB S. 442',
    title: 'Kaffeemaschine: Pumpe mit Zeitbegrenzung',
    gen: erst({ tp: 20, ts: 25 }, () => { const tp = rng(10, 30, 1); return { tp, ts: tp + rng(2, 10, 1) }; }),
    draw: (p) => B.grafcetBild(kaffeeBloecke(p.tp, p.ts)),
    text: (p) => `Eine Kaffeemaschine als Grafcet. Die Pumpe –MA1 in Schritt 3 hat eine Zeitbegrenzung, Schritt 3 dauert ${p.ts} s (Transition ${p.ts}s/X3). a) Wie lange läuft die Pumpe? b) Wie lange tropft der Kaffee nach, ohne Pumpe?`,
    asks: (p) => {
      const g = baue(kaffeeBloecke(p.tp, p.ts)), z = start(g);
      ereignis(g, z, { '–SF1': 1, '–BG1': 1 }); ereignis(g, z, { '–BT1': 1, '–BG1': 1 });
      let an = 0;
      for (let i = 0; i < p.ts * 10; i++) { if (ausgaenge(g, z)['–MA1']) an++; warte(g, z, { '–BT1': 1, '–BG1': 1 }, 0.1); }
      return [ganz('a) Pumpe', Math.round(an / 10), 's'), ganz('b) ohne Pumpe', p.ts - Math.round(an / 10), 's')];
    },
    fehler: (p) => [{ ask: 0, v: p.ts, msg: 'Der Überstrich begrenzt die Zeit: Die Pumpe läuft nur die angegebene Zeit, nicht den ganzen Schritt.' }],
    tipps: () => ['Überstrich über «20s/X3» = Zeitbegrenzung.', 'Die Pumpe läuft ab Aktivierung höchstens so lange wie angegeben.', 'b) Schrittdauer minus Pumpzeit.'],
    loesung: (p) => [`a) Zeitbegrenzung: ${eq(`${p.tp} s`)}.`, `b) ${eq(`${p.ts} s − ${p.tp} s = ${p.ts - p.tp} s`)}.`, 'Heizung –EB1 in Schritt 2 ist kontinuierlich: Sie heizt, bis –BT1 die Temperatur meldet.'],
  }),
];

// ---------- Bausteine der Aufgaben ----------
function zeitBloecke(t: number[]): Block[] {
  return [S(1, [], true), T(bx(E('–SF1'))), S(2, [k('–MA1', 'Pumpe')]), T(bz(t[0], 'X2')), S(3, [k('–EB1', 'Heizung')]), T(bz(t[1], 'X3')), S(4, [k('–MB1', 'Ventil')]), T(bz(t[2], 'X4'))];
}
function speicherBloecke(s1: number, s2: number): Block[] {
  const bl: Block[] = [S(1, [], true)];
  for (let i = 2; i <= 5; i++) {
    bl.push(T(bx(E(`–BG${i - 1}`))));
    bl.push(S(i, i === s1 ? [setze('–MB1', 1)] : i === s2 ? [setze('–MB1', 0)] : [k(`–PF${i}`)]));
  }
  bl.push(T(bx(E('–BG5'))));
  return bl;
}
function ampelBloecke(t: number[]): Block[] {
  return [
    S(1, [k('Auto grün')], true), T(bx(E('–SF1'))), S(2, [k('Auto gelb')]), T(bz(t[0], 'X2')),
    S(3, [k('Auto rot')]), T(bz(t[1], 'X3')), S(4, [k('Auto rot'), k('Fussg. grün')]), T(bz(t[2], 'X4')),
    S(5, [k('Auto rot'), k('Fussg. rot')]), T(bz(t[3], 'X5')),
  ];
}
function kaffeeBloecke(tp: number, ts: number): Block[] {
  return [
    S(1, [], true), T(bx(UND(E('–SF1'), E('–BG1')))), S(2, [k('–EB1', 'Heizen')]), T(bx(E('–BT1'))),
    S(3, [{ v: '–MA1', art: 'begr', t: tp, zusatz: 'Pumpe' }]), T(bz(ts, 'X3')),
  ];
}
function parLauf(ord: number[]) {
  const g = parGrafcet(), z = start(g);
  let b: Belegung = { '–BG1': 1, '–BG3': 1, '–BG2': 0, '–BG4': 0 };
  ereignis(g, z, { ...b, '–SJ1': 1 }); ereignis(g, z, b);
  for (const i of ord) {
    // –BG1 kommt nur, wenn –MM1 eingefahren ist; das geschieht erst in Schritt 3A
    if (i === 2 && !(b['–BG2'] === 1)) continue;
    b = { ...b, ...PAR_EV[i].set };
    ereignis(g, z, b);
  }
  return z;
}
function taktzeit(p: { a: string; ta: number[]; te: number[]; w: number }) {
  const ab = ablauf(p.a);
  const hatW = p.w && ab.some((g) => g.includes('2+'));
  const wi = ab.findIndex((g) => g.length === 1 && g[0] === '2+');
  const g = grafcetAus(ab, hatW && wi >= 0 ? { warten: { [wi]: p.w } } : {});
  const sp = simuliere(g, [1, 2], (b) => (raus(b) ? p.ta[zyl(b) - 1] : p.te[zyl(b) - 1]));
  return Math.round(sp.zyklus * 10) / 10;
}
function fehlerBild(p: { f: number; a: string; i: number }): SVGSVGElement {
  const id = FEHLER[p.f].id;
  if (id === 'parEinfach') return B.grafcetBild(parGrafcet().bloecke, { fehler: 'parEinfach' });
  if (id === 'initEinfach' || id === 'keinRueck') return B.grafcetBild(grafcetAus(ablauf(p.a)).bloecke, { fehler: id });
  const bl = grafcetAus(ablauf(p.a)).bloecke.map((b) => ({ ...b }));
  const ti = 2 * p.i + 1; // Transition unter Schritt i+1
  if (id === 'ohneTrans') bl.splice(ti, 1);
  else if (id === 'zweiTrans') bl.splice(ti + 1, 0, T(bx(E('–SF2'))));
  else {
    const b = bl[ti];
    if (b.t === 't' && b.bed.t === 'x' && b.bed.x.t === 'E') {
      const n = Number(b.bed.x.n.slice(3));
      bl[ti] = { ...b, bed: bx(E(`–BG${n % 2 ? n + 1 : n - 1}`)) };
    }
  }
  return B.grafcetBild(bl);
}
