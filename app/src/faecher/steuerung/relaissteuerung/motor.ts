// Karte «Schütz und Drehstrommotor», rs20–rs25. Referenz: Automatiker-Lehrgang s096-1 bis s096-3; FK S. 481 (Anlaufstrom höchstens 60 A), S. 502 (Motorschutz).
// Nicht doppelt zu ep26 (Haltekontakt am Motorschütz falsch) und lo33 (Dominanz): Hier Hauptstromkreis, Motorschutz und Fehlersuche.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { planBild, schaltplan, zustandsbild } from '../schaltung/plan';
import { hauptkreis, leistungsschild, REIHE, wende, type Teilname } from './bilder';
import * as PL from './plaene';
import { AL } from './grund';

export const TEIL: Record<Teilname, { name: string; aufgabe: string }> = {
  FC1: { name: 'Leitungsschutzschalter', aufgabe: 'Er schaltet bei Kurzschluss sofort ab und schützt die Leitung.' },
  QA1: { name: 'Schütz', aufgabe: 'Es schaltet den Motor im Betrieb ein und aus, gesteuert mit 24 V.' },
  FC2: { name: 'Motorschutzrelais', aufgabe: 'Es löst bei langer Überlast aus und schützt die Motorwicklung.' },
  MA1: { name: 'Drehstrommotor', aufgabe: 'Er wandelt elektrische Energie in Drehbewegung um.' },
};
export const MOTOREN = [{ P: 3, e: 0.88, c: 0.83 }, { P: 2.2, e: 0.87, c: 0.82 }, { P: 4, e: 0.89, c: 0.83 }, { P: 5.5, e: 0.9, c: 0.84 }, { P: 7.5, e: 0.9, c: 0.85 }];
export const I_MAX = 60; // FK S. 481: über 60 A Anlaufstrom nicht direkt einschalten
export const nennstrom = (m: { P: number; e: number; c: number }) => (m.P * 1000) / (Math.sqrt(3) * 400 * m.e * m.c);
export const anlaufstrom = (m: { P: number; e: number; c: number }) => 6 * nennstrom(m);

// rs24: Tausch zweier Aussenleiter
export const TAUSCH: { an: [number, number, number]; paar: string; andere: [string, string] }[] = [
  { an: [2, 1, 0], paar: 'L1 und L3', andere: ['L1 und L2', 'L2 und L3'] }, { an: [1, 0, 2], paar: 'L1 und L2', andere: ['L1 und L3', 'L2 und L3'] }, { an: [0, 2, 1], paar: 'L2 und L3', andere: ['L1 und L2', 'L1 und L3'] },
];

// rs25: Störungen
export type Stoer = 'phase' | 'haupt' | 'thermo' | 'halt';
export const STOER: Record<Stoer, { sicht: string; ursache: string; grund: string; kreis: 'Hauptstromkreis' | 'Steuerstromkreis' }> = {
  phase: { sicht: '–QA1 zieht hörbar an, –PF1 leuchtet. Der Motor <b>brummt laut, dreht aber nicht</b>.', ursache: 'Ein Aussenleiter zum Motor ist unterbrochen.', grund: 'Mit nur zwei Aussenleitern entsteht kein Drehfeld. Der Motor brummt und wird schnell heiss.', kreis: 'Hauptstromkreis' },
  haupt: { sicht: '–QA1 zieht hörbar an, –PF1 leuchtet. Der Motor steht <b>völlig still, ohne Geräusch</b>.', ursache: 'Der Leitungsschutzschalter –FC1 hat ausgelöst.', grund: 'Der Steuerstromkreis arbeitet mit eigenen 24 V normal weiter. Der Motor hat aber keine Spannung.', kreis: 'Hauptstromkreis' },
  thermo: { sicht: 'Der Motor lief lange unter hoher Last und blieb dann stehen. EIN wirkt nicht, –PF1 bleibt dunkel. <b>Nach einer Abkühlpause geht es wieder.</b>', ursache: 'Das Motorschutzrelais –FC2 hat ausgelöst.', grund: 'Sein Öffner 95–96 unterbricht die Spule –QA1. Nach dem Abkühlen kann man es zurückstellen.', kreis: 'Steuerstromkreis' },
  halt: { sicht: 'Der Motor läuft, <b>aber nur solange jemand EIN drückt</b>. Beim Loslassen bleibt er stehen.', ursache: 'Der Haltekontakt 13–14 von –QA1 ist unterbrochen.', grund: 'Ohne Haltekontakt fehlt nach dem Loslassen der zweite Weg zur Spule.', kreis: 'Steuerstromkreis' },
};
const STEHT = 'Warnung: Im Hauptstromkreis sind 400 V. Berühren ist lebensgefährlich. Messen und reparieren darf hier nur eine Elektrofachperson, nach dem Freischalten.';

export const AUFGABEN: Task[] = [
  task<{ a: Teilname; b: Teilname; o: number[]; o2: number[]; o3: number[] }>({
    id: 'rs20', karte: 'motor', stufe: 1, familie: 'bild', src: AL('96'),
    title: 'Hauptstromkreis lesen',
    gen: erst({ a: 'QA1' as Teilname, b: 'FC2' as Teilname, o: mische(4), o2: mische(4), o3: mische(3) }, () => { const [a, b] = mische(3).map((i) => REIHE[i]); return { a, b, o: mische(4), o2: mische(4), o3: mische(3) }; }),
    draw: () => hauptkreis({ nummern: true }),
    text: (p) => `Der Hauptstromkreis versorgt einen Drehstrommotor mit 400 V. Er ist stromlos gezeichnet.<br>a) Wie heisst Bauteil ${REIHE.indexOf(p.a) + 1}?<br>b) Welche Aufgabe hat Bauteil ${REIHE.indexOf(p.b) + 1}?<br>c) Der Neutralleiter N ist nicht am Motor angeschlossen. Warum?`,
    asks: (p) => [
      wahl(`a) Bauteil ${REIHE.indexOf(p.a) + 1}`, p.o, TEIL[p.a].name, REIHE.filter((x) => x !== p.a).map((x) => [TEIL[x].name, `Das ist Bauteil ${REIHE.indexOf(x) + 1}. ${TEIL[x].aufgabe}`])),
      wahl(`b) Aufgabe von Bauteil ${REIHE.indexOf(p.b) + 1}`, p.o2, TEIL[p.b].aufgabe, REIHE.filter((x) => x !== p.b).map((x) => [TEIL[x].aufgabe, `Das macht Bauteil ${REIHE.indexOf(x) + 1}, ${TEIL[x].name}.`])),
      wahl('c) N fehlt am Motor', p.o3, 'Der Motor belastet L1, L2 und L3 gleich stark.', [['Der Schutzleiter PE führt den Strom zurück.', 'PE führt im normalen Betrieb keinen Strom. Er schützt nur bei einem Fehler.'], ['Das Motorschutzrelais führt den Strom zurück.', 'Es misst nur, wie viel Strom durch die drei Leiter fliesst.']]),
    ],
    tipps: () => ['Von oben nach unten: absichern, schalten, überwachen, antreiben.', 'Drei Schliesser mit gestrichelter Linie, ohne Auslöser: Das ist das Schütz. Ein Rechteck mit drei eckigen Zeichen: Das misst die Erwärmung.', 'Bei drei gleich grossen, um 120° versetzten Strömen ist die Summe in jedem Moment null.'],
    loesung: (p) => [...REIHE.map((x, i) => `${i + 1} = –${x}: ${TEIL[x].name}. ${TEIL[x].aufgabe}`), `a) ${TEIL[p.a].name}. b) ${TEIL[p.b].aufgabe}`, 'c) Der Motor belastet alle drei Aussenleiter gleich. Die Ströme heben sich auf, N bleibt ohne Aufgabe.', 'Im Lehrgang heissen die Teile –F1, –Q1, –F2 und –M1.', STEHT],
    loesungsbild: () => hauptkreis({ ein: true, titel: 'Schütz angezogen: Der Motor läuft' }),
  }),
  task({
    id: 'rs21', karte: 'motor', stufe: 3, familie: 'bild', src: AL('96'),
    title: 'Steuerstromkreis für den Direktanlauf',
    gen: () => ({}),
    draw: () => hauptkreis(),
    text: () => 'Oben siehst du den Hauptstromkreis einer Kreissäge. Dazu gehört ein Steuerstromkreis mit 24 V. –SF2 (EIN) startet mit einem kurzen Druck, –SF1 (AUS) stoppt und hat Vorrang. Löst das Motorschutzrelais –FC2 aus, muss der Motor stehen bleiben. Er darf danach <b>nicht von selbst</b> wieder anlaufen. –PF1 zeigt nur dann «läuft», wenn das Schütz wirklich angezogen hat. Verdrahte.',
    asks: () => [schaltplan(PL.direktanlauf())],
    tipps: () => ['Alles, was abschalten soll, liegt als Öffner in Reihe zur Spule: –FC2 (95–96) und –SF1.', 'Der Haltekontakt 13–14 liegt nur parallel zu EIN.', '–PF1 bekommt einen eigenen Hilfskontakt 23–24, direkt ab +24 V.'],
    loesung: () => ['Reihe: 95–96 von –FC2, Öffner –SF1, Schliesser –SF2, Spule –QA1.', '13–14 parallel zu –SF2: Selbsthaltung, löschdominant.', '23–24 schaltet die Leuchte –PF1.', 'Bei Überlast öffnet 95–96. Das Schütz fällt ab, die Selbsthaltung ist weg. Nach dem Zurückstellen muss man neu starten.', STEHT],
    loesungsbild: () => zustandsbild(PL.direktanlauf(), [{ tippe: ['–SF2'] }], { titel: 'EIN losgelassen, der Motor läuft weiter' }),
  }),
  task<{ m: (typeof MOTOREN)[number]; o: number[] }>({
    id: 'rs22', karte: 'motor', stufe: 2, familie: 'rechnen', src: `${AL('96')} und Fachkunde Metall S. 481`,
    title: 'Darf der Motor direkt starten?',
    gen: erst({ m: MOTOREN[0], o: [1, 0, 2] }, () => ({ m: pick(MOTOREN), o: mische(3) })),
    draw: (p) => leistungsschild(fmt(p.m.P), fmt(p.m.e), fmt(p.m.c)),
    text: (p) => `Ein Drehstrommotor am Netz 400 V hat auf dem Leistungsschild: P_2 = ${fmt(p.m.P)} kW, η = ${fmt(p.m.e)}, cos φ = ${fmt(p.m.c)}. Beim Direktanlauf fliesst kurz etwa der <b>6-fache</b> Bemessungsstrom. Nach der Fachkunde dürfen Motoren mit mehr als ${I_MAX} A Anlaufstrom nicht direkt eingeschaltet werden.<br>a) Bemessungsstrom I_N?<br>b) Anlaufstrom I_A?<br>c) Wie startest du ihn?`,
    asks: (p) => {
      const ok = anlaufstrom(p.m) <= I_MAX;
      return [{ k: 'a) I_N', unit: 'A', v: nennstrom(p.m) }, { k: 'b) I_A', unit: 'A', v: anlaufstrom(p.m), tol: 0.03 }, wahl('c) Anlauf', p.o, ok ? 'direkt mit einem Schütz' : 'mit Stern-Dreieck oder Sanftanlauf', [
        ok ? ['mit Stern-Dreieck oder Sanftanlauf', `Das geht auch, ist hier aber nicht nötig. Der Anlaufstrom liegt unter ${I_MAX} A.`] : ['direkt mit einem Schütz', `Der Anlaufstrom liegt über ${I_MAX} A. Die Netzspannung würde zu stark einbrechen.`],
        ['direkt, aber ohne Motorschutzrelais', 'Der Motorschutz begrenzt den Anlaufstrom nicht. Ohne ihn kann die Wicklung verbrennen.']])];
    },
    fehler: (p) => [
      { ask: 0, v: (p.m.P * 1000) / (400 * p.m.e * p.m.c), msg: 'Bei Drehstrom gehört √3 in die Formel.' },
      { ask: 0, v: (p.m.P * 1000) / (Math.sqrt(3) * 400 * p.m.c), msg: 'P_2 gilt an der Welle. Für den Strom brauchst du P_1 = P_2 : η.' },
      { ask: 1, v: nennstrom(p.m), msg: 'Das ist der Bemessungsstrom. Beim Anlauf ist er 6-mal so gross.' },
    ],
    tipps: () => ['Zuerst die zugeführte Leistung: P_1 = P_2 : η.', 'Drehstrom: I_N = P_1 : (√3 · U · cos φ).', 'I_A = 6 · I_N, dann mit 60 A vergleichen.'],
    loesung: (p) => {
      const P1 = (p.m.P * 1000) / p.m.e, I = nennstrom(p.m), A = anlaufstrom(p.m);
      return ['P_1 = P_2 : η', `P_1 = ${fmt(p.m.P * 1000)} W : ${fmt(p.m.e)} = ${fmt(P1, 0)} W`, 'I_N = P_1 : (√3 · U · cos φ)', `a) I_N = ${fmt(P1, 0)} W : (√3 · 400 V · ${fmt(p.m.c)}) = ${fmt(I)} A`, 'I_A = 6 · I_N', `b) I_A = 6 · ${fmt(I)} A = ${fmt(A)} A`, A <= I_MAX ? `c) ${fmt(A)} A sind weniger als ${I_MAX} A: Direktanlauf ist erlaubt.` : `c) ${fmt(A)} A sind mehr als ${I_MAX} A: Stern-Dreieck-Anlauf oder Sanftanlaufgerät nehmen.`, 'Der Lehrgang nennt als grobe Grenze etwa 3 kW. Im Betrieb entscheidet das Elektrizitätswerk.'];
    },
  }),
  task<{ o: number[]; o2: number[]; o3: number[] }>({
    id: 'rs23', karte: 'motor', stufe: 3, familie: 'fehler', src: `${AL('96')} (Leuchte untersucht)`,
    title: 'Die Leuchte lügt',
    gen: () => ({ o: mische(4), o2: mische(3), o3: mische(3) }),
    draw: () => planBild(PL.direktanlauf(true), 'Steuerstromkreis einer Pumpe'),
    text: () => 'Dieser Steuerstromkreis funktioniert auf den ersten Blick: EIN startet, AUS stoppt, die Leuchte –PF1 meldet «Pumpe läuft». Jetzt hat das Motorschutzrelais –FC2 <b>ausgelöst</b>, 95–96 ist offen. Jemand drückt trotzdem auf –SF2.<br>a) Was passiert?<br>b) Wohin gehört die Leuchte?<br>c) –FC2 hat noch einen Schliesser 97–98. Wozu nimmst du ihn?',
    asks: (p) => [
      wahl('a) –SF2 gedrückt', p.o, 'Die Leuchte brennt, die Pumpe steht.', [['Die Leuchte brennt, die Pumpe läuft.', '95–96 ist offen. Die Spule –QA1 bekommt keinen Strom.'], ['Die Leuchte ist dunkel, die Pumpe läuft.', 'Ohne Strom in der Spule zieht das Schütz nicht an.'], ['Die Leuchte ist dunkel, die Pumpe steht.', 'Die Leuchte hängt direkt hinter –SF2. Sie bekommt 24 V.']]),
      wahl('b) Richtiger Anschluss', p.o2, 'an einen eigenen Schliesser von –QA1', [['an einen eigenen Öffner von –QA1', 'Dann würde sie leuchten, wenn die Pumpe steht.'], ['an einen eigenen Schliesser von –SF2', 'Dann zeigt sie nur, dass jemand drückt, nicht was das Schütz macht.']]),
      wahl('c) Schliesser 97–98', p.o3, 'für eine Leuchte «Störung»', [['für die Selbsthaltung von –QA1', 'Er schliesst nur bei Überlast. Dann soll der Motor gerade nicht laufen.'], ['für eine Leuchte «Betrieb»', 'Er ist im normalen Betrieb offen.']]),
    ],
    tipps: () => ['Folge dem Strom ab –SF2. Es gibt zwei Wege nach 0 V.', 'Welcher Weg ist durch 95–96 unterbrochen, welcher nicht?', 'Eine Meldung soll zeigen, was wirklich geschaltet hat, nicht was gedrückt wurde.'],
    loesung: () => ['a) Der Weg über –SF1 und 95–96 ist offen, –QA1 bleibt abgefallen. Der Weg zur Leuchte ist frei: Sie brennt, obwohl die Pumpe steht.', 'b) Die Leuchte gehört hinter einen eigenen Hilfsschliesser von –QA1, zum Beispiel 23–24. Dann leuchtet sie nur bei angezogenem Schütz.', 'c) 97–98 schliesst beim Auslösen. Er schaltet eine Leuchte «Störung».', 'Merke: Funktionierende Schaltungen auch mit ausgelöstem Schutz prüfen. Das gehört ins Prüfprotokoll.'],
    loesungsbild: () => zustandsbild(PL.direktanlauf(true), [{ druecke: ['–FC2', '–SF2'] }], { titel: '–FC2 ausgelöst, –SF2 gedrückt: Nur die Leuchte hat Strom' }),
  }),
  task<{ i: number; o: number[]; o2: number[]; o3: number[] }>({
    id: 'rs24', karte: 'motor', stufe: 3, familie: 'waswaere', src: `${AL('86 und 96')} (kombiniert)`,
    title: 'Drehrichtung umkehren mit zwei Schützen',
    gen: erst({ i: 0, o: mische(3), o2: mische(3), o3: mische(3) }, () => ({ i: pick([0, 1, 2]), o: mische(3), o2: mische(3), o3: mische(3) })),
    draw: (p) => wende(TAUSCH[p.i].an),
    text: () => '–QA1 schaltet den Motor in der einen Richtung ein, –QA2 in der anderen. Verfolge im Bild jeden Leiter von oben bis zu den Klemmen U1, V1 und W1. Ein Punkt heisst verbunden, eine Kreuzung ohne Punkt nicht.<br>a) Welche Aussenleiter vertauscht –QA2 am Motor?<br>b) Was bewirkt das?<br>c) Durch einen Fehler sind –QA1 und –QA2 gleichzeitig geschlossen. Was passiert?',
    asks: (p) => {
      const t = TAUSCH[p.i];
      return [
        wahl('a) Vertauscht sind', p.o, t.paar, t.andere.map((x) => [x, 'Folge jedem Leiter hinter –QA2 bis zum Punkt. Der gerade durchgehende Leiter ist nicht vertauscht.'])),
        wahl('b) Wirkung', p.o2, 'Der Motor dreht in die andere Richtung.', [['Der Motor dreht mit der halben Drehzahl.', 'Die Drehzahl hängt von Frequenz und Polpaarzahl ab, nicht von der Reihenfolge.'], ['Der Motor bekommt die halbe Spannung.', 'Zwischen je zwei Aussenleitern liegen immer 400 V.']]),
        wahl('c) Beide geschlossen', p.o3, `Kurzschluss zwischen ${t.paar}.`, [...t.andere].map((x) => [`Kurzschluss zwischen ${x}.`, `Kurzgeschlossen werden genau die vertauschten Leiter: ${t.paar}.`])),
      ];
    },
    tipps: () => ['Schreibe auf: U1 an …, V1 an …, W1 an …, einmal für –QA1 und einmal für –QA2.', 'Zwei vertauschte Aussenleiter kehren das Drehfeld um.', 'Sind beide zu, hängt eine Motorklemme an zwei verschiedenen Aussenleitern.'],
    loesung: (p) => { const t = TAUSCH[p.i], n = (i: number) => `L${i + 1}`; return [`–QA1: U1 an L1, V1 an L2, W1 an L3.`, `–QA2: U1 an ${n(t.an[0])}, V1 an ${n(t.an[1])}, W1 an ${n(t.an[2])}. Vertauscht sind ${t.paar}.`, 'b) Das Drehfeld läuft in die andere Richtung, der Motor auch.', `c) Kurzschluss zwischen ${t.paar} über die beiden Schütze.`, 'Darum braucht der Steuerstromkreis eine Verriegelung: Öffner des anderen Schützes direkt vor jeder Spule.', STEHT]; },
    loesungsbild: (p) => wende(TAUSCH[p.i].an, 'QA2', 'Nur –QA2 geschlossen: Der Motor dreht rückwärts'),
  }),
  task<{ s: Stoer; o: number[]; o2: number[] }>({
    id: 'rs25', karte: 'motor', stufe: 3, familie: 'umgekehrt', src: `${AL('96–97')} (eigene Störungen)`,
    title: 'Störung am Kompressor eingrenzen',
    gen: () => ({ s: pick<Stoer>(['phase', 'haupt', 'thermo', 'halt']), o: mische(4), o2: mische(2) }),
    draw: () => hauptkreis(),
    text: (p) => `Ein Kompressor hat den gezeichneten Hauptstromkreis und einen Steuerstromkreis mit 24 V: EIN, AUS, Selbsthaltung, Motorschutz 95–96, Leuchte –PF1 an einem Hilfsschliesser von –QA1. Am Montag meldet der Mechaniker:<br>${STOER[p.s].sicht}<br>a) In welchem Stromkreis suchst du?<br>b) Was ist die wahrscheinlichste Ursache?`,
    asks: (p) => {
      const s = STOER[p.s], h = s.kreis === 'Hauptstromkreis';
      return [
        wahl('a) Suchen im', p.o2, s.kreis, [[h ? 'Steuerstromkreis' : 'Hauptstromkreis', h ? 'Das Schütz zieht an und die Leuchte brennt. Der Steuerstromkreis arbeitet also.' : 'Das Schütz zieht nicht an oder hält nicht. Der Fehler liegt vor der Spule.']]),
        wahl('b) Ursache', p.o, s.ursache, (Object.keys(STOER) as Stoer[]).filter((x) => x !== p.s).map((x) => [STOER[x].ursache, `Dann wäre es anders: ${STOER[x].sicht.replace(/<\/?b>/g, '')}`])),
      ];
    },
    tipps: () => ['Erste Frage bei jeder Störung: Zieht das Schütz an?', 'Ja → Steuerstromkreis in Ordnung, im Hauptstromkreis suchen. Nein → Steuerstromkreis.', 'Brummen heisst: Es kommt Strom, aber kein vollständiges Drehfeld.'],
    loesung: (p) => [`a) ${STOER[p.s].kreis}. ${STOER[p.s].kreis === 'Hauptstromkreis' ? 'Schütz und Leuchte arbeiten, also stimmt der Steuerstromkreis.' : 'Das Schütz zieht nicht an oder fällt wieder ab. Der Fehler liegt im 24-V-Teil.'}`, `b) ${STOER[p.s].ursache} ${STOER[p.s].grund}`, 'Zuerst mit Hinsehen und Hinhören eingrenzen, erst dann messen.', STEHT],
    loesungsbild: (p) => (p.s === 'phase' ? hauptkreis({ ein: true, fehlt: 1, titel: 'L2 ist unterbrochen: Der Motor brummt' }) : p.s === 'haupt' ? hauptkreis({ zeige: 'FC1', titel: 'Der Leitungsschutzschalter ist offen' }) : p.s === 'thermo' ? zustandsbild(PL.direktanlauf(), [{ druecke: ['–FC2'] }], { titel: '95–96 ist offen, –QA1 bekommt keinen Strom' }) : planBild(PL.direktanlauf(), 'Der Haltekontakt 13–14 liegt parallel zu –SF2')),
  }),
];
