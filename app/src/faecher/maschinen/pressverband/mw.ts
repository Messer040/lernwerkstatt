// Aufgaben nach Machine World Kap. 3.1 (Nietverbindungen) und 3.2 (Pressverbindungen), Buchpaket P59 (13.12.2026).
// Quellen: Machine World (MW) S. 60–74, Fachkunde Metall S. 238 und 440–441, Normen-Auszug S. 274–276 (Blindniete),
// Tabellenbuch Metall S. 44 (Abscherung), S. 125 (Stickstoff −196 °C). Eigene Worte, eigene Werte.
// Begriffe: MW «Klemmlänge k, Zugabe z, Nietlänge l» (Hammerniet); NA «Klemmlänge x, Schaftlänge L» (Blindniet).
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, reihen, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import {
  BLIND_15977, BLIND_LOCH, BLIND_NORM, BOHRUNG, WELLE, WERKSTOFF, alphaText, bereich, fuegen, gesetzt, kuehlmittel,
  scherNiet, schaftlaenge, su, uebermass, type BohrungKl, type WelleKl, type Werkstoff,
} from './daten';

const MW = 'nach Machine World S. ';
const NA = 'nach Normen-Auszug S. ';
const aT = (a: number) => alphaText(a) + ' 1/K';
const gm = (x: number) => x.toFixed(3).replace('.', ',');
const grad = (x: number, d = 2) => fmt(x, d).replace('-', '−');
const gg = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;
const H7 = (n: number) => BOHRUNG[bereich(n)].H7;
const W6 = (n: number, kl: WelleKl) => WELLE[bereich(n)][kl];
const AUS: Record<Werkstoff, string> = { stahl: 'unlegiertem Stahl', guss: 'Gusseisen', alu: 'Aluminium', cuzn: 'CuZn-Legierung', legiert: 'legiertem Stahl' };

/** Zufall mit Bedingung. */
function bis<P>(z: () => P, ok: (p: P) => boolean): () => P {
  return () => {
    for (let i = 0; i < 300; i++) {
      const p = z();
      if (ok(p)) return p;
    }
    return z();
  };
}

// ---------- Nietsysteme nach MW S. 61 ----------
type System = 'herk' | 'blind' | 'stanz' | 'mutter';
const SYSTEM: Record<System, string> = { herk: 'Herkömmliche Niete', blind: 'Blindniete', stanz: 'Stanzniete', mutter: 'Nietmuttern und -bolzen' };
const SYS_WHY: Record<System, string> = {
  herk: 'Herkömmliche Niete (Halbrund-, Senk-, Hohl-, Rohrniet) braucht man von beiden Seiten, die Teile sind vorgelocht.',
  blind: 'Blindniete setzt man von einer Seite mit der Nietzange. Der Dorn reisst an der Sollbruchstelle.',
  stanz: 'Stanzniete stanzen ihr Loch selbst. Kein Vorlochen, aber Zugang von beiden Seiten.',
  mutter: 'Nietmuttern und -bolzen verbinden und tragen danach ein Gewinde zum Verschrauben.',
};
const NIETE: [string, System][] = [
  ['Halbrundniet', 'herk'], ['Linsensenkniet', 'herk'], ['Flachrundniet', 'herk'], ['Hohlniet', 'herk'], ['Rohrniet', 'herk'],
  ['Popniet (Universalniet)', 'blind'], ['Dichtniet (Becherniet)', 'blind'], ['Spreizniet für Typenschilder', 'blind'], ['Aerospace-Niet', 'blind'],
  ['Halbhohl-Stanzniet', 'stanz'], ['Voll-Stanzniet', 'stanz'],
  ['Blindnietmutter', 'mutter'], ['Gewindeblindniet', 'mutter'], ['Bördelmutter für dünne Bleche', 'mutter'],
];

// ---------- Verfahren: Vorlochen und Zugang (MW S. 62–65, FK S. 441) ----------
type Verf = 'herk' | 'blind' | 'stanz' | 'clinch';
const VERF: Record<Verf, { name: string; ok: string }> = {
  herk: { name: 'Hammerniet (herkömmlich)', ok: 'vorgelocht, Zugang von beiden Seiten' },
  blind: { name: 'Blindniet', ok: 'vorgelocht, Zugang von einer Seite' },
  stanz: { name: 'Stanzniet', ok: 'nicht vorgelocht, Zugang von beiden Seiten' },
  clinch: { name: 'Durchsetzfügen (Clinchen)', ok: 'nicht vorgelocht, ohne Hilfsbauteil' },
};
const VERF_IDS = Object.keys(VERF) as Verf[];

// ---------- Situation → Verfahren (MW S. 62–65) ----------
const FALL: [string, string, string][] = [
  ['In ein dünnes Gehäuseblech soll ein Gewinde M6, damit man später einen Deckel anschrauben kann. Die Rückseite ist nicht zugänglich.', 'Blindnietmutter', 'Die Blindnietmutter wird von einer Seite gesetzt und trägt danach ein Innengewinde (MW S. 64).'],
  ['Zwei Bleche einer Schublade werden in Serie verbunden: ohne Vorlochen und ohne zusätzliches Teil.', 'Durchsetzfügen (Clinchen)', 'Clinchen ist Nieten ohne Hilfsbauteil: Stempel und Matrize formen einen Hinterschnitt (MW S. 65).'],
  ['Zwei Karosseriebleche werden ohne Vorlochen verbunden. Man kommt von beiden Seiten an die Stelle, punktschweissen geht nicht.', 'Stanzniet', 'Der Stanzniet stanzt sein Loch selbst. Er braucht Zugang von beiden Seiten (MW S. 64).'],
  ['Ein Kunststoffteil mit angespritztem Zapfen wird unlösbar mit einem Blech verbunden.', 'Thermisches Nieten', 'Beim thermischen Nieten wird der Zapfen aus Thermoplast warm zum Kopf geformt (MW S. 65).'],
  ['Ein Träger unter Vibration braucht eine Verbindung mit hoher Vorspannung, die sich selbst sichert.', 'Klemmniet (Schliessringbolzen)', 'Der Schliessringbolzen klemmt kraftschlüssig unter hoher Vorspannung, selbstsichernd und vibrationsfest (MW S. 62).'],
];
const FALL_NAMEN = FALL.map((x) => x[1]);

/** Passungen mit den Abmassen aus dem Normen-Auszug: nur Übermass gibt eine Pressverbindung. */
const PAARE: { n: number; B: BohrungKl; W: WelleKl }[] = [
  { n: 40, B: 'H7', W: 'p6' }, { n: 40, B: 'P7', W: 'h6' }, { n: 25, B: 'R7', W: 'h6' }, { n: 16, B: 'H7', W: 's6' },
  { n: 40, B: 'H7', W: 'n6' }, { n: 25, B: 'H7', W: 'k6' }, { n: 10, B: 'H7', W: 'n6' }, { n: 16, B: 'H7', W: 'k6' },
];
const umT = (x: number) => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${Math.abs(x)}`);

export const MW_AUFGABEN: Task[] = [
  task({
    id: 'pv46', karte: 'uebermass', stufe: 2, familie: 'bild', src: `${MW}74 (Aufgabe 3.2.9); ${NA}106–107`,
    title: 'Toleranzfelder lesen: Ist es eine Pressverbindung?',
    gen: () => ({ ...pick([pick(PAARE.slice(0, 4)), pick(PAARE.slice(4))]), ...reihen() }),
    draw: (p) => B.uebermassFelder({ B: BOHRUNG[bereich(p.n)][p.B], W: WELLE[bereich(p.n)][p.W], n: p.n, nameB: `Bohrung ${p.B}`, nameW: `Welle ${p.W}`, titel: 'Toleranzfelder von Bohrung und Welle in µm' }),
    text: (p) => `Das Bild zeigt die Toleranzfelder der Passung ⌀${p.n} ${p.B}/${p.W} in µm. a) Rechnen Sie grösste Welle minus kleinste Bohrung. b) Rechnen Sie kleinste Welle minus grösste Bohrung. c) Ist das eine Pressverbindung? (Minus heisst Spiel.)`,
    asks: (p) => {
      const b = BOHRUNG[bereich(p.n)][p.B], w = WELLE[bereich(p.n)][p.W], g = w[1] - b[0], k = w[0] - b[1], fall = k > 0 ? 0 : 1;
      const A: [string, string][] = [
        ['Ja, jede Welle ist grösser als jede Bohrung.', 'Dafür muss auch die kleinste Welle noch grösser sein als die grösste Bohrung.'],
        ['Nein, je nach Teil gibt es Spiel oder Übermass.', 'Das ist eine Übergangspassung. Dafür müssen sich die Felder überlappen.'],
        ['Nein, es gibt nie Übermass.', 'Das ist eine Spielpassung. Dafür darf das Wellenfeld nirgends über das Bohrungsfeld ragen.'],
      ];
      return [
        { k: 'a) grösste Welle − kleinste Bohrung', unit: 'µm', v: g, d: 0, neg: true, exakt: true }, { k: 'b) kleinste Welle − grösste Bohrung', unit: 'µm', v: k, d: 0, neg: true, exakt: true },
        wahl('c) Pressverbindung?', p.o[0], A[fall][0], A.filter((_, i) => i !== fall)),
      ];
    },
    tipps: () => ['Die Zahl oben am Feld ist das obere Abmass, die Zahl unten das untere.', 'Minus minus gibt plus: 0 − (−42) = +42.', 'Pressverbindung nur, wenn beide Resultate positiv sind.'],
    loesung: (p) => {
      const b = BOHRUNG[bereich(p.n)][p.B], w = WELLE[bereich(p.n)][p.W], g = w[1] - b[0], k = w[0] - b[1], kl = (x: number) => (x < 0 ? `(${umT(x)})` : String(x));
      return [
        eq('grösstes Übermass = es − EI'), eq('kleinstes Übermass = ei − ES'),
        `Bohrung ${p.B}: ES = ${umT(b[1])} µm, EI = ${umT(b[0])} µm. Welle ${p.W}: es = ${umT(w[1])} µm, ei = ${umT(w[0])} µm.`,
        `a) ${eq(`es − EI = ${umT(w[1])} − ${kl(b[0])} = ${umT(g)} µm`)}`,
        `b) ${eq(`ei − ES = ${umT(w[0])} − ${kl(b[1])} = ${umT(k)} µm`)}`,
        k > 0 ? 'c) Beide Werte sind positiv: immer Übermass. Das ist eine Pressverbindung.' : 'c) Einmal plus, einmal minus: Die Felder überlappen sich. Das ist eine Übergangspassung, keine Pressverbindung.',
      ];
    },
  }),
  // =====================================================================
  // Nietverbindungen nach Machine World 3.1
  // =====================================================================
  task({
    id: 'pv33', karte: 'nieten', stufe: 1, familie: 'begruenden', src: MW + '61',
    title: 'Nietsysteme einteilen',
    gen: () => {
      const a = pick(NIETE);
      let b = pick(NIETE);
      while (b[1] === a[1]) b = pick(NIETE);
      return { a, b, ...reihen() };
    },
    draw: () => B.nietArten(['halbrund', 'blind', 'senk', 'hohl'], { namen: true }),
    text: (p) => `Machine World teilt die Niete in vier Nietsysteme ein. Zu welchem Nietsystem gehören a) «${p.a[0]}» und b) «${p.b[0]}»?`,
    asks: (p) => {
      const frage = (k: string, x: [string, System], o: number[]) =>
        wahl(k, o, SYSTEM[x[1]], (Object.keys(SYSTEM) as System[]).filter((s) => s !== x[1]).map((s) => [SYSTEM[s], `${x[0]}: falsch. ${SYS_WHY[s]}`] as [string, string]));
      return [frage(`a) ${p.a[0]}`, p.a, p.o[0]), frage(`b) ${p.b[0]}`, p.b, p.o[1])];
    },
    tipps: () => ['Muss man von beiden Seiten hin? Ist ein Dorn dabei? Stanzt der Niet sein Loch selbst? Gibt es ein Gewinde?', 'MW S. 61: herkömmliche Niete, Blindniete, Stanzniete, Nietmuttern und -bolzen.'],
    loesung: (p) => [`a) ${p.a[0]}: ${SYSTEM[p.a[1]]}. ${SYS_WHY[p.a[1]]}`, `b) ${p.b[0]}: ${SYSTEM[p.b[1]]}. ${SYS_WHY[p.b[1]]}`, 'Dazu kommen nietähnliche Verfahren: Durchsetzfügen (Clinchen) und thermisches Nieten von Thermoplasten.'],
  }),

  task({
    id: 'pv34', karte: 'nieten', stufe: 2, familie: 'bild', src: MW + '61',
    title: 'Kalt- oder Warmnietung?',
    gen: () => ({ r: pick([['kalt', 'warm'], ['warm', 'kalt']] as ('kalt' | 'warm')[][]), frage: pick(['kalt', 'warm'] as const), ...reihen() }),
    draw: (p) => B.kaltWarm(p.r),
    loesungsbild: (p) => B.kaltWarm(p.r, { namen: true }),
    text: (p) => `Das Bild zeigt eine Kaltnietung und eine Warmnietung. a) Welches Bild zeigt die ${p.frage === 'kalt' ? 'Kaltnietung' : 'Warmnietung'}? b) Wie überträgt diese Nietung die Kraft? c) Wie wird der Niet dabei beansprucht?`,
    asks: (p) => {
      const kalt = p.frage === 'kalt';
      const idx = p.r.indexOf(p.frage);
      return [
        { kind: 'choice' as const, k: 'a) Bild', opts: ['A', 'B'], a: idx, why: [0, 1].map((i) => (i === idx ? undefined : `${'AB'[i]} zeigt die ${kalt ? 'Warmnietung: Der heisse Niet schrumpft, Zug im Schaft.' : 'Kaltnietung: Die Bleche wollen den Niet abscheren.'}`)) },
        wahl('b) Kraftübertragung', p.o[0], kalt ? 'vor allem durch Formschluss' : 'durch Kraftschluss (Reibung)', [
          [kalt ? 'durch Kraftschluss (Reibung)' : 'vor allem durch Formschluss', kalt ? 'Kraftschluss entsteht bei der Warmnietung: Der Niet schrumpft und presst die Bleche.' : 'Formschluss überwiegt bei der Kaltnietung. Beim Warmnieten presst der schrumpfende Niet die Bleche zusammen.'],
          ['durch Stoffschluss (Adhäsion)', 'Stoffschluss gibt es beim Schweissen, Löten und Kleben, nicht beim Nieten.'],
        ]),
        wahl('c) Beanspruchung', p.o[1], kalt ? 'auf Abscherung' : 'auf Zug', [
          [kalt ? 'auf Zug' : 'auf Abscherung', kalt ? 'Zug im Niet entsteht, wenn der warme Niet beim Abkühlen schrumpft.' : 'Abscherung wäre die Kaltnietung. Hier schrumpft der Niet und wird gezogen.'],
          ['auf Torsion', 'Der Niet wird nicht verdreht.'],
          ['auf Knickung', 'Knickung gibt es bei langen, schlanken Druckstäben, nicht beim Niet.'],
        ]),
      ];
    },
    tipps: () => ['Kaltnietung: Die Bleche ziehen in entgegengesetzte Richtungen. Wo würde der Niet durchtrennt?', 'Warmnietung (etwa 1000 °C): Beim Abkühlen schrumpft der Niet. Was macht das mit dem Schaft?'],
    loesung: (p) => [
      `a) Bild ${'AB'[p.r.indexOf(p.frage)]}.`,
      'Kaltnietung: Kraftübertragung vor allem durch Formschluss. Der Niet wird auf Abscherung beansprucht (MW S. 61).',
      'Warmnietung (etwa 1000 °C): Beim Abkühlen schrumpft der Niet. Es entsteht Kraftschluss, der Niet wird auf Zug beansprucht.',
      'Warmnietung wird heute nur noch selten eingesetzt.',
    ],
  }),

  task({
    id: 'pv35', karte: 'nieten', stufe: 2, familie: 'begruenden', src: MW + '62–65, Fachkunde S. 441',
    title: 'Vorlochen und Zugang',
    gen: () => ({ v: pick(VERF_IDS), ...reihen() }),
    draw: (p) => (p.v === 'blind' ? B.blindniet({ gesetzt: false }) : B.nietTeile()),
    text: (p) => `Was gilt beim Verfahren «${VERF[p.v].name}»?`,
    asks: (p) => [wahl('Merkmal', p.o[0], VERF[p.v].ok, VERF_IDS.filter((x) => x !== p.v).map((x) => [VERF[x].ok, `Das gilt für ${VERF[x].name}.`] as [string, string]))],
    tipps: () => ['Herkömmlich und Blindniet: Die Teile sind vorgelocht. Stanzniet und Clinchen: ohne Vorlochen.', 'Nur der Blindniet kommt mit einer Seite aus. Clinchen braucht gar kein Nietteil.'],
    loesung: () => VERF_IDS.map((x) => `${VERF[x].name}: ${VERF[x].ok}.`),
  }),

  task({
    id: 'pv36', karte: 'nieten', stufe: 2, familie: 'rechnen', src: NA + '274',
    title: 'Blindniet-Bezeichnung lesen',
    gen: erst({ norm: 'ISO 15973', d: '3,2', L: 12.5, w: 'AlA/St', ...reihen() }, () => ({ ...reihen(),
      norm: pick(Object.keys(BLIND_NORM)), d: pick(['2,4', '3,2', '4,0', '4,8']), L: pick([8, 10, 12, 12.5, 16, 20]), w: pick(['AlA/St', 'AlA/AlA', 'St/St']),
    })),
    draw: () => B.blindniet({ L: 'L', d1: 'd₁', x: 'x', beispiel: true }),
    text: (p) => `Auf der Stückliste steht: <b>Blindniet ${p.norm}-${p.d}×${fmt(p.L)}-${p.w}</b>. Der Normen-Auszug nennt: ISO 15973 und 15974 geschlossen (Dichtniet), ISO 15977 und 15978 offen; 15973 und 15977 mit Flachkopf, 15974 und 15978 mit Senkkopf. a) Nenndurchmesser ${l('d₁')}? b) Schaftlänge ${l('L')}? c) Offen oder geschlossen, welcher Kopf? d) Aus welchem Werkstoff ist die Niethülse?`,
    asks: (p) => {
      const n = BLIND_NORM[p.norm];
      const art = `${n.offen ? 'offen' : 'geschlossen'}, ${n.kopf}`;
      const alle = ['offen, Flachkopf', 'offen, Senkkopf', 'geschlossen, Flachkopf', 'geschlossen, Senkkopf'];
      const huelse = p.w.startsWith('AlA') ? 'Aluminiumlegierung' : 'Stahl';
      return [
        { k: 'a) d₁', unit: 'mm', v: Number(p.d.replace(',', '.')), d: 1 },
        { k: 'b) L', unit: 'mm', v: p.L, d: 1 },
        wahl('c) Ausführung', p.o[0], art, alle.filter((x) => x !== art).map((x) => [x, `«${x}» ist eine andere Norm. ${p.norm}: ${art}.`] as [string, string])),
        wahl('d) Niethülse', p.o[1], huelse, (['Aluminiumlegierung', 'Stahl', 'Aluminium rein', 'Kupfer'].filter((x) => x !== huelse)).map((x) => [x, `Vor dem Schrägstrich steht der Werkstoff der Hülse: ${p.w.split('/')[0]} = ${huelse}. AlA = Aluminiumlegierung (engl. Aluminium Alloy).`] as [string, string])),
      ];
    },
    tipps: () => ['Aufbau: Benennung, Norm, d₁ × L, Werkstoff Hülse/Dorn.', 'AlA heisst Aluminiumlegierung (Aluminium Alloy). Der Werkstoff nach dem Schrägstrich gehört zum Dorn.'],
    loesung: (p) => {
      const n = BLIND_NORM[p.norm];
      return [
        `a) d₁ = ${p.d} mm (Nenndurchmesser der Niethülse).`,
        `b) L = ${fmt(p.L)} mm (Schaftlänge).`,
        `c) ${p.norm}: ${n.offen ? 'offener Blindniet (Verbindungsniet)' : 'geschlossener Blindniet (Dichtniet)'} mit ${n.kopf}.`,
        `d) ${p.w}: Hülse aus ${p.w.startsWith('AlA') ? 'Aluminiumlegierung' : 'Stahl'}, Dorn aus ${p.w.endsWith('St') ? 'Stahl' : 'Aluminiumlegierung'}.`,
        'Eine abgekürzte Bezeichnung ist im Normen-Auszug nicht vorgesehen.',
      ];
    },
  }),

  task({
    id: 'pv37', karte: 'nieten', stufe: 3, familie: 'kette', src: NA + '276',
    title: 'Blindniet: Schaftlänge und Bohrung wählen',
    gen: erst({ d: '4,0', t1: 3, t2: 4 }, bis(() => ({ d: pick(['3,2', '4,0', '4,8']), t1: pick([1, 1.5, 2, 2.5, 3, 4, 5]), t2: pick([1, 1.5, 2, 3, 4, 6, 8]) }), (p) => schaftlaenge(p.d, p.t1 + p.t2) !== undefined)),
    draw: (p) => B.blindniet({ t1: `${fmt(p.t1)}`, t2: `${fmt(p.t2)}`, x: 'x', L: 'L = ?', d1: `d₁ = ${p.d}` }),
    text: (p) => {
      const tab = BLIND_15977[p.d].filter(([, b]) => b).map(([L, b]) => `L = ${L}: x = ${fmt(b![0])} … ${fmt(b![1])}`).join('; ');
      const lo = BLIND_LOCH[p.d];
      return `Zwei Bleche (${l(fmt(p.t1) + ' mm')} und ${l(fmt(p.t2) + ' mm')}) werden mit einem offenen Blindniet mit Flachkopf (ISO 15977), ${l('d₁ = ' + p.d + ' mm')} verbunden. Auszug Normen-Auszug Tab. 276/2 für d₁ = ${p.d} mm, Schaftlänge L in mm → empfohlener Klemmbereich x in mm: ${tab}. Nietlochdurchmesser d₂ = ${fmt(lo[0], 1)} … ${fmt(lo[1], 1)} mm. a) Klemmlänge ${l('x')}? b) Welche Schaftlänge ${l('L')} wählst du? c) Gesetzte Nietlänge h (Näherung h = L − x − 1)? d) Mit welchem Bohrer bohrst du (d₂ min)?`;
    },
    asks: (p) => {
      const x = p.t1 + p.t2, L = schaftlaenge(p.d, x)!;
      return [
        { k: 'a) x', unit: 'mm', v: x, d: 1 },
        { k: 'b) L', unit: 'mm', v: L, d: 0, exakt: true },
        { k: 'c) h', unit: 'mm', v: gesetzt(L, x), d: 1 },
        { k: 'd) d₂', unit: 'mm', v: BLIND_LOCH[p.d][0], d: 1 },
      ];
    },
    fehler: (p) => {
      const x = p.t1 + p.t2, L = schaftlaenge(p.d, x)!;
      const g = BLIND_15977[p.d].map(([LL]) => LL).filter((LL) => LL !== L && Math.abs(LL - x) > 0.01);
      return [
        { ask: 0, v: Math.max(p.t1, p.t2), msg: 'Die Klemmlänge ist die Dicke aller Bleche zusammen.' },
        ...g.filter((LL) => Math.abs(LL - L) > 0.5).slice(0, 1).map((LL) => ({ ask: 1, v: LL, msg: `L = ${LL} mm hat einen anderen Klemmbereich. Suche die Zeile, in der x = ${fmt(x)} mm liegt.` })),
        ...(Math.abs(L - x - gesetzt(L, x)) > 0.2 ? [{ ask: 2, v: L - x, msg: 'Die Näherung zieht noch 1 mm ab: h = L − x − 1.' }] : []),
      ];
    },
    tipps: () => ['x = Dicke aller Bleche zusammen.', 'In der Tabelle die Zeile suchen, deren Klemmbereich x enthält.', 'h = L − x − 1; Bohrung mit d₂ min.'],
    loesung: (p) => {
      const x = p.t1 + p.t2, L = schaftlaenge(p.d, x)!, b = BLIND_15977[p.d].find(([LL]) => LL === L)![1]!;
      return [
        eq(`x = t_1 + t_2 = ${fmt(p.t1)} mm + ${fmt(p.t2)} mm = ${fmt(x)} mm`),
        `b) x = ${fmt(x)} mm liegt im Bereich ${fmt(b[0])} … ${fmt(b[1])} mm → Schaftlänge L = ${L} mm.`,
        eq(`h = L − x − 1 = ${L} mm − ${fmt(x)} mm − 1 mm = ${fmt(gesetzt(L, x))} mm`),
        `d) Nietloch d₂ = ${fmt(BLIND_LOCH[p.d][0], 1)} … ${fmt(BLIND_LOCH[p.d][1], 1)} mm → Bohrer Ø ${fmt(BLIND_LOCH[p.d][0], 1)} mm.`,
        `Bezeichnung: Blindniet ISO 15977-${p.d}×${L}-AlA/St.`,
        'Achtung: Der Normen-Auszug nennt die Klemmlänge x. Machine World nennt beim Hammerniet die Klemmlänge k, die Zugabe z und die Nietlänge l.',
      ];
    },
  }),

  task({
    id: 'pv38', karte: 'nieten', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 44, Machine World S. 61',
    title: 'Kaltniet auf Abscheren',
    gen: erst({ F: 12, n: 4, d: 6, tz: 80, ...reihen() }, () => ({ ...reihen(), F: pick([4, 6, 8, 10, 12, 16, 20]), n: pick([2, 3, 4, 6]), d: pick([4, 5, 6, 8, 10]), tz: pick([60, 80, 90, 100]) })),
    draw: (p) => B.ueberlappung({ F: `F = ${p.F} kN`, angaben: `${p.n} Niete, d = ${p.d} mm, einschnittig` }),
    text: (p) => `Zwei Bleche sind überlappt kalt genietet: ${p.n} Niete mit ${l('d = ' + p.d + ' mm')}, einschnittig. Die Zugkraft ist ${f('F = ' + p.F + ' kN')}, alle Niete tragen gleich. a) Wie gross ist die Scherfläche ${l('S')} aller Niete? b) Wie gross ist die Scherspannung τ_a? c) Hält die Verbindung, wenn τ_a zul = ${p.tz} N/mm² ist?`,
    asks: (p) => {
      const S = (p.n * Math.PI * p.d * p.d) / 4, t = scherNiet(p.F * 1000, p.n, p.d), ok = t <= p.tz;
      return [
        { k: 'a) S', unit: 'mm²', v: S },
        { k: 'b) τ_a', unit: 'N/mm²', v: t },
        wahl('c) Beurteilung', p.o[0], ok ? 'ja, τ_a ≤ τ_a zul' : 'nein, τ_a > τ_a zul', [[ok ? 'nein, τ_a > τ_a zul' : 'ja, τ_a ≤ τ_a zul', `τ_a = ${fmt(t)} N/mm² ist ${ok ? 'kleiner' : 'grösser'} als ${p.tz} N/mm².`]]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (Math.PI * p.d * p.d) / 4, msg: `Das ist die Fläche eines Niets. Es tragen ${p.n} Niete: S = n · π · d² : 4.` },
      { ask: 0, v: p.n * p.d * p.d * Math.PI, msg: 'Kreisfläche: π · d² : 4, nicht π · d².' },
      { ask: 1, v: (p.F * 1000) / (p.n * p.d * 1), msg: 'Für das Abscheren zählt die Kreisfläche des Schafts, nicht d · s (das wäre die Lochleibung).' },
    ],
    tipps: () => ['Kaltniet: Kraftübertragung durch Formschluss, der Niet wird abgeschert (MW).', 'Scherfläche: Kreisquerschnitt des Schafts, mal Anzahl Niete.', 'τ_a = F : S (Tabellenbuch S. 44).'],
    loesung: (p) => {
      const S = (p.n * Math.PI * p.d * p.d) / 4, t = scherNiet(p.F * 1000, p.n, p.d);
      return [
        eq('τ_a = F : S'),
        `a) ${eq(`S = n · π · d² : 4 = ${p.n} · π · (${p.d} mm)² : 4 = ${fmt(S, 1)} mm²`)}`,
        `b) ${eq(`τ_a = ${fmt(p.F * 1000)} N : ${fmt(S, 1)} mm² = ${fmt(t)} N/mm²`)}`,
        `c) ${t <= p.tz ? 'Hält' : 'Hält nicht'}: ${fmt(t)} N/mm² ${t <= p.tz ? '≤' : '>'} ${p.tz} N/mm².${t > p.tz ? ' Mehr oder dickere Niete nehmen.' : ''}`,
      ];
    },
    erklaerung: (p) => {
      const b = () => B.ueberlappung({ F: `F = ${p.F} kN`, angaben: `${p.n} Niete, d = ${p.d} mm, einschnittig` });
      const S = (p.n * Math.PI * p.d * p.d) / 4, t = scherNiet(p.F * 1000, p.n, p.d);
      return {
        schritte: [
          { cap: gg(`F = ${p.F} kN, n = ${p.n}, d = ${p.d} mm, τ_a zul = ${p.tz} N/mm²`, 'S, τ_a'), bild: b },
          { cap: 'Formel ohne Zahlen: τ_a = F : S, mit S = n · π · d² : 4.', bild: b },
          { cap: `S = ${fmt(S)} mm². τ_a = ${fmt(p.F * 1000)} N : ${fmt(S)} mm² = ${fmt(t)} N/mm².`, bild: b },
        ],
      };
    },
  }),

  task({
    id: 'pv39', karte: 'nieten', stufe: 1, familie: 'begruenden', src: MW + '66 (Aufgaben 3.1.4–3.1.6), Fachkunde S. 440',
    title: 'Blindniete und Flugzeugbau',
    gen: reihen,
    draw: () => B.blindniet({ gesetzt: false }),
    text: () => 'a) Welche Niete heissen Blindniete? b) Wo kommen Blindniete besonders häufig vor? c) Warum nietet man im Flugzeugbau noch immer?',
    asks: (p) => [
      wahl('a) Blindniete', p.o[0], 'Niete, die man von einer Seite setzt', [
        ['Niete ohne sichtbaren Setzkopf', 'Auch Blindniete haben einen Setzkopf (Flach- oder Senkkopf).'],
        ['Niete, die man ohne Bohrung setzt', 'Das sind Stanzniete. Blindniete brauchen ein Nietloch.'],
        ['Niete, die man warm schlagen muss', 'Blindniete setzt man kalt mit der Nietzange.'],
      ]),
      wahl('b) Anwendung', p.o[1], 'Hohlprofile, Typenschilder, Fahrzeugbau', [
        ['Brücken mit dicken Stahlträgern', 'Dicke Stahlträger werden heute geschweisst oder geschraubt.'],
        ['Druckbehälter aus dickem Blech', 'Druckbehälter werden geschweisst.'],
        ['Wellen und Naben im Getriebe', 'Dort nimmt man Passfedern, Keilwellen oder Pressverbände.'],
      ]),
      wahl('c) Flugzeugbau', p.o[2], 'Schweisswärme schwächt aushärtbare Al-Legierungen', [
        ['Nieten ist viel billiger als Schweissen', 'Nicht der Preis entscheidet, sondern die Festigkeit der Werkstoffe.'],
        ['Aluminium lässt sich gar nicht schweissen', 'Aluminium kann man schweissen (MIG, WIG). Aber die Festigkeit sinkt stark.'],
        ['Niete machen das Flugzeug leichter', 'Niete bringen zusätzliches Gewicht. Der Grund ist der Werkstoff.'],
      ]),
    ],
    tipps: () => ['«Blind» heisst: Man sieht die Rückseite nicht.', 'Aushärtbare Al- und Ti-Legierungen: Was passiert mit der Festigkeit, wenn sie heiss werden?'],
    loesung: () => [
      'a) Blindniete setzt man von einer Seite. Die Nietzange zieht den Dorn, der Schliesskopf entsteht auf der Rückseite, der Dorn reisst an der Sollbruchstelle.',
      'b) Überall, wo die Rückseite nicht zugänglich ist: Hohlprofile, Gehäuse, Typenschilder, Fahrzeug- und Flugzeugbau (z. B. Solarwings mit hochfesten Blindnieten).',
      'c) Im Flugzeugbau verarbeitet man aushärtbare Al- und Ti-Legierungen. Schweissen würde ihre Festigkeit stark herabsetzen. Ein Airbus hat etwa 3,5 Millionen Niete (FK S. 440).',
    ],
  }),

  task({
    id: 'pv40', karte: 'nieten', stufe: 2, familie: 'waswaere', src: MW + '62–65',
    title: 'Welches Nietverfahren passt?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), r: mische(5) }),
    text: (p) => `${FALL[p.i][0]} Welches Verfahren nimmst du?`,
    asks: (p) => [{ kind: 'choice' as const, k: 'Verfahren', opts: p.r.map((j) => FALL_NAMEN[j]), a: p.r.indexOf(p.i), why: p.r.map((j) => (j === p.i ? undefined : FALL[j][2].replace(/^/, `${FALL_NAMEN[j]} passt hier nicht. `))) }],
    tipps: () => ['Braucht es ein Gewinde? Ein Nietteil? Ist ein Teil aus Kunststoff?', 'Vorlochen ja oder nein? Zugang von einer oder von zwei Seiten?'],
    loesung: (p) => [`${FALL[p.i][1]}. ${FALL[p.i][2]}`],
  }),

  // =====================================================================
  // Pressverbindungen nach Machine World 3.2
  // =====================================================================
  task({
    id: 'pv41', karte: 'uebermass', stufe: 2, familie: 'kette', src: MW + '72 (Aufgabe 3.2.4)',
    title: 'Hebel auf Welle pressen',
    gen: erst({ n: 20, x: 24, ...reihen() }, () => {
      const n = pick([10, 12, 16, 20, 25, 30, 40, 50]);
      return { ...reihen(), n, x: H7(n)[1] + pick([3, 5, 8, 10, 12, 15]) };
    }),
    draw: () => B.einpressen({ frage: true }),
    loesungsbild: () => B.einpressen(),
    text: (p) => `Ein Hebel wird mit einer Welle durch eine Längspressverbindung verbunden. Die Welle misst ${l(gm(p.n + p.x / 1000) + ' mm')}, die Bohrung ist auf ${l('Ø' + p.n + ' H7')} gerieben (H7: ${su(H7(p.n)[1])}/${su(H7(p.n)[0])} µm). a) Höchstübermass ${'Ü<sub>g</sub>'}? b) Mindestübermass ${'Ü<sub>k</sub>'}? c) Wie bereitest du das Wellenende vor? d) Wie schnell presst du höchstens ein?`,
    asks: (p) => {
      const b = H7(p.n);
      return [
        { k: 'a) Ü_g', unit: 'µm', v: p.x - b[0], d: 0 },
        { k: 'b) Ü_k', unit: 'µm', v: p.x - b[1], d: 0 },
        wahl('c) Wellenende', p.o[0], 'Fase ≈ 5°, 2 … 3 mm lang', [
          ['Fase 45°, 0,5 mm lang', 'So bricht man nur die Kante. Die Nabe findet nicht sanft auf die Welle.'],
          ['Fase 30°, 8 … 10 mm lang', 'Zu steil und zu lang. Die Passfläche wird unnötig kürzer.'],
          ['Kante scharf, ohne Fase', 'Die scharfe Kante schabt die Rauheitsspitzen der Bohrung ab. Der Sitz hält weniger.'],
        ]),
        wahl('d) Geschwindigkeit', p.o[1], 'höchstens 2 mm/s', [['höchstens 20 mm/s', 'Zu schnell: Die Flächen fressen.'], ['höchstens 2 mm/min', 'So langsam ist nicht nötig. MW: maximal 2 mm/s.'], ['so schnell wie möglich', 'Schnell einpressen lässt die Flächen fressen.']]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.x, msg: 'Für das Mindestübermass nimmst du die grösste Bohrung: Ü_k = Wellenmass − Höchstmass der Bohrung.' }],
    tipps: () => ['Die Welle ist gemessen, sie hat also ein festes Mass.', 'Ü_g: Welle minus kleinste Bohrung. Ü_k: Welle minus grösste Bohrung.', 'Montageregeln MW: Fase, langsam, genau ausrichten.'],
    loesung: (p) => {
      const b = H7(p.n);
      return [
        eq('Ü_g = Wellenmass − Mindestmass der Bohrung'),
        `a) ${eq(`Ü_g = ${gm(p.n + p.x / 1000)} mm − ${gm(p.n + b[0] / 1000)} mm = ${p.x - b[0]} µm`)}`,
        `b) ${eq(`Ü_k = ${gm(p.n + p.x / 1000)} mm − ${gm(p.n + b[1] / 1000)} mm = ${p.x - b[1]} µm`)}`,
        'c) Einführfase etwa 5°, 2 bis 3 mm lang (so verlangt es der Lehrer in der Klausur). Machine World und Fachkunde nennen 2 … 5 mm, höchstens 5°. Passflächen säubern und einölen.',
        'd) Höchstens 2 mm/s, Teile genau ausrichten (MW S. 68).',
      ];
    },
  }),

  task({
    id: 'pv42', karte: 'fuegen', stufe: 3, familie: 'kette', knobel: true, src: MW + '70 (Beispiel 3.2.1)',
    title: 'Dehnverbindung: Welle kühlen und Kühlmittel wählen',
    gen: erst({ n: 30, kl: 's6' as WelleKl, w: 'legiert' as Werkstoff, s: 10, ...reihen() }, bis(() => ({ ...reihen(), n: pick([20, 25, 30, 35, 40, 45, 50]), kl: pick(['r6', 's6'] as WelleKl[]), w: pick(['legiert', 'stahl'] as Werkstoff[]), s: pick([5, 10, 15, 20, 30]) }), (p) => {
      const t = kalt(p).t2;
      return Math.abs(t + 30) > 4 && Math.abs(t + 79) > 4 && t > -190 && t < 0;
    })),
    draw: (p) => B.welleNabe({ zustand: 'kuehlen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: 't_2 = ?', tB: '20 °C', welle: `Welle, ${WERKSTOFF[p.w].name}`, nabe: 'Zahnrad (Schnitt)' }),
    text: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl);
      return `Ein Zahnrad wird mit einer Welle ${l('Ø' + p.n + ' H7/' + p.kl)} aus ${AUS[p.w]} durch eine Dehnverbindung gefügt (H7 ${su(b[1])}/${su(b[0])} µm, ${p.kl} ${su(w[1])}/${su(w[0])} µm). Das Spiel beim Fügen soll ${l(p.s + ' µm')} betragen, Raumtemperatur ${v('20 °C')}, α = ${aT(WERKSTOFF[p.w].a)}. Machine World schreibt ${eq('Δd = α · d_0 · ΔT')}. a) Δd in mm? b) ΔT in K? c) Auf welche Temperatur muss die Welle? d) Welches Kühlmittel reicht (Gefrierschrank bis −30 °C, Trockeneis bis −79 °C, flüssiger Stickstoff bis −196 °C)?`;
    },
    asks: (p) => {
      const r = kalt(p), km = kuehlmittel(r.t2);
      return [
        { k: 'a) Δd', unit: 'mm', v: r.dd, d: 3 },
        { k: 'b) ΔT', unit: 'K', v: r.dt, d: 1 },
        { k: 'c) t_2', unit: '°C', v: r.t2, d: 1, neg: true, tol: Math.max(0.015, (0.01 * r.dt) / Math.abs(r.t2)) },
        wahl('d) Kühlmittel', p.o[0], km, ['Gefrierschrank', 'Trockeneis', 'flüssiger Stickstoff'].filter((x) => x !== km).map((x) => [x, x === 'Gefrierschrank' || (x === 'Trockeneis' && km === 'flüssiger Stickstoff') ? `${x} wird nicht kalt genug für ${grad(r.t2, 0)} °C.` : `${x} geht auch, ist aber unnötig kalt und aufwendig. Nimm das einfachste Kühlmittel, das reicht.`] as [string, string])),
      ];
    },
    fehler: (p) => {
      const r = kalt(p);
      return [{ ask: 0, v: r.ug, msg: 'Das Fügespiel fehlt: Δd = Ü_g + Spiel.' }, { ask: 2, v: -r.dt, msg: 'Die Welle startet bei 20 °C: t_2 = 20 °C − ΔT.' }];
    },
    tipps: () => ['Δd = Höchstübermass + Spiel beim Fügen.', 'ΔT = Δd : (α · d_0), d_0 = Höchstmass der Welle.', 't_2 = 20 °C − ΔT. Dann das Kühlmittel suchen, das so kalt wird.'],
    loesung: (p) => {
      const r = kalt(p), a = WERKSTOFF[p.w].a;
      return [
        eq('ΔT = Δd : (α · d_0)'),
        `a) ${eq(`Δd = Ü_g + Spiel = ${gm(r.ug)} mm + ${gm(p.s / 1000)} mm = ${gm(r.dd)} mm`)}`,
        `b) ${eq(`ΔT = ${gm(r.dd)} mm : (${aT(a)} · ${gm(r.d1)} mm) = ${fmt(r.dt, 1)} K`)}`,
        `c) ${eq(`t_2 = 20 °C − ${fmt(r.dt, 1)} K = ${grad(r.t2, 1)} °C`)}`,
        `d) ${kuehlmittel(r.t2)}. Trockeneis erreicht −79 °C, flüssiger Stickstoff −196 °C (MW und TB; Fachkunde nennt −190 °C).`,
        'Machine World und Tabellenbuch brauchen andere Formelzeichen: d_0 und ΔT statt d_1 und Δt. Gerechnet wird gleich.',
      ];
    },
  }),

  task({
    id: 'pv43', karte: 'fuegen', stufe: 2, familie: 'rechnen', src: MW + '73 (Aufgabe 3.2.8)',
    title: 'Serie schrumpfen: Naben erwärmen',
    gen: erst({ n: 50, kl: 's6' as WelleKl, s: 15, ...reihen() }, () => ({ ...reihen(), n: pick([25, 30, 40, 45, 50]), kl: pick(['r6', 's6'] as WelleKl[]), s: pick([10, 15, 20, 25]) })),
    draw: (p) => B.welleNabe({ zustand: 'erwaermen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: '20 °C', tB: 'ΔT = ?', welle: 'Welle, Stahl', nabe: 'Nabe, Stahl (Schnitt)' }),
    text: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl);
      return `Eine Serie von Wellen und Naben ${l('Ø' + p.n + ' H7/' + p.kl)} aus Stahl (α = ${aT(WERKSTOFF.stahl.a)}) wird durch Schrumpfen gefügt (H7 ${su(b[1])}/${su(b[0])} µm, ${p.kl} ${su(w[1])}/${su(w[0])} µm). Das Spiel beim Fügen soll ${l(p.s + ' µm')} betragen. a) Was ist Schrumpfen? b) Notwendige Durchmesseränderung Δd in mm? c) Notwendige Temperaturerhöhung ΔT der Nabe (d_0 = Mindestmass der Bohrung)?`;
    },
    asks: (p) => {
      const r = warm(p);
      return [
        wahl('a) Schrumpfen', p.o[0], 'Aussenteil erwärmen, es zieht sich beim Abkühlen zusammen', [
          ['Innenteil kühlen, es dehnt sich beim Erwärmen aus', 'Das ist das Dehnen (Dehnverbindung).'],
          ['Innenteil kalt mit der Presse einpressen', 'Das ist eine Längspressverbindung.'],
          ['Aussenteil kühlen, es dehnt sich beim Erwärmen aus', 'Ein gekühltes Aussenteil wird kleiner. So entsteht kein Spiel.'],
        ]),
        { k: 'b) Δd', unit: 'mm', v: r.dd, d: 3 },
        { k: 'c) ΔT', unit: 'K', v: r.dt, d: 1 },
      ];
    },
    fehler: (p) => [{ ask: 1, v: warm(p).ug, msg: 'Das Spiel beim Fügen fehlt: Δd = Ü_g + Spiel.' }],
    tipps: () => ['Schrumpfen: Die erwärmte Nabe zieht sich beim Abkühlen auf der Welle zusammen.', 'Δd = Ü_g + Spiel, Ü_g = es − EI.', 'ΔT = Δd : (α · d_0).'],
    loesung: (p) => {
      const r = warm(p);
      return [
        'a) Schrumpfen: Das Aussenteil (Nabe) wird erwärmt, auf die Welle geschoben und zieht sich beim Abkühlen fest zusammen.',
        eq('ΔT = Δd : (α · d_0)'),
        `b) ${eq(`Δd = Ü_g + Spiel = ${gm(r.ug)} mm + ${gm(p.s / 1000)} mm = ${gm(r.dd)} mm`)}`,
        `c) ${eq(`ΔT = ${gm(r.dd)} mm : (${aT(WERKSTOFF.stahl.a)} · ${gm(r.d1)} mm) = ${fmt(r.dt, 1)} K`)}`,
        `Die Nabe muss also auf etwa ${fmt(20 + r.dt, 0)} °C. Gleichmässig im Ofen oder Ölbad erwärmen (MW), Temperatur genau einhalten (Gefüge).`,
      ];
    },
  }),

  task({
    id: 'pv44', karte: 'pressen', stufe: 1, familie: 'begruenden', src: MW + '69, 72–73 (Aufgaben 3.2.5–3.2.7), Fachkunde S. 238',
    title: 'Arbeitsregeln und Sicherheitszeichen beim Kühlen und Erwärmen',
    gen: () => ({ z: pick(['gebot', 'warn', 'verbot'] as const), ...reihen() }),
    draw: () => B.dreiZustaende(['kalt', 'raum', 'warm'], { namen: true }),
    text: (p) => `a) Warum muss man die vorgeschriebene Erwärmtemperatur genau einhalten? b) Was machst du mit Dichtungen in der Nabe vor dem Erwärmen? c) Beim Umgang mit flüssigem Stickstoff hängt ein ${p.z === 'gebot' ? 'Gebotszeichen («Schutzhandschuhe tragen»)' : p.z === 'warn' ? 'Warnzeichen («Warnung vor niedriger Temperatur»)' : 'Verbotszeichen («Essen und Trinken verboten»)'}. Welche Form und Farbe hat es?`,
    asks: (p) => {
      const Z = { gebot: 'rund, blau, weisses Bild', warn: 'Dreieck, gelb, schwarzer Rand', verbot: 'rund, weiss, roter Rand und Balken' } as const;
      return [
        wahl('a) Temperatur', p.o[0], 'Gefügeänderungen vermeiden', [['Energie sparen', 'Das ist nicht der Grund. Zu heiss verändert das Gefüge.'], ['Verzunderung der Welle vermeiden', 'Die Welle wird nicht erwärmt, sondern die Nabe.'], ['Den Lack der Nabe schützen', 'Lack ist nicht der Grund. Es geht um das Gefüge.']]),
        wahl('b) Dichtungen', p.o[1], 'vorher entfernen', [['mit Fett schützen', 'Fett schützt nicht vor Hitze.'], ['mit erwärmen, sie halten das aus', 'Dichtungen sind wärmeempfindlich und gehen kaputt.'], ['nachher ersetzen, egal ob kaputt', 'Man entfernt sie vorher. So gehen sie gar nicht kaputt.']]),
        wahl('c) Zeichen', p.o[2], Z[p.z], (Object.keys(Z) as (keyof typeof Z)[]).filter((x) => x !== p.z).map((x) => [Z[x], `«${Z[x]}» ist ein ${x === 'gebot' ? 'Gebotszeichen' : x === 'warn' ? 'Warnzeichen' : 'Verbotszeichen'}.`] as [string, string])),
      ];
    },
    tipps: () => ['Zu heiss: Was passiert im Stahl?', 'Gebot = blau rund, Warnung = gelb Dreieck, Verbot = rot umrandet mit Balken.'],
    loesung: () => [
      'a) Die Erwärmtemperatur genau einhalten, um Gefügeänderungen zu vermeiden (MW S. 72, FK S. 238).',
      'b) Wärmeempfindliche Teile wie Dichtungen vor dem Erwärmen entfernen. Erwärmen mit induktiven Anwärmgeräten, Öfen oder Ölbädern (Brenner erwärmen ungleichmässig).',
      'c) Gebotszeichen: rund, blau (z. B. Schutzhandschuhe, Gesichtsschutz). Warnzeichen: Dreieck, gelb mit schwarzem Rand (niedrige Temperatur). Verbotszeichen: rund, rot umrandet mit Balken.',
      'Kühlmittel: Schutzbrille und Kälteschutzhandschuhe, gut lüften (Stickstoff verdrängt den Sauerstoff), Unfallverhütungsvorschriften beachten.',
    ],
  }),

  task({
    id: 'pv45', karte: 'pressen', stufe: 1, familie: 'begruenden', src: MW + '68',
    title: 'Längs- oder Querpressverbindung?',
    gen: () => ({ i: pick([0, 1, 2]), ...reihen() }),
    draw: (p) => (p.i === 0 ? B.einpressen() : B.welleNabe({ zustand: p.i === 1 ? 'erwaermen' : 'kuehlen', welle: 'Welle', nabe: 'Nabe (Schnitt)' })),
    text: (p) => [
      'Eine Welle wird bei Raumtemperatur mit der Presse axial in die Bohrung gedrückt.',
      'Die Nabe wird im Ölbad erwärmt und über die Welle geschoben.',
      'Die Welle wird in Trockeneis gekühlt und in die Nabe gesteckt.',
    ][p.i] + ' a) Zu welcher Gruppe gehört diese Pressverbindung? b) Wie heisst das Verfahren genau?',
    asks: (p) => {
      const quer = p.i !== 0;
      const N = ['Längspressverbindung', 'Schrumpfverbindung', 'Dehnverbindung'];
      return [
        wahl('a) Gruppe', p.o[0], quer ? 'Querpressverbindung' : 'Längspressverbindung', [[quer ? 'Längspressverbindung' : 'Querpressverbindung', quer ? 'Längspressen geht ohne Temperaturänderung mit der Presse.' : 'Querpressen nutzt Erwärmen oder Kühlen, ohne Axialkraft.'], ['Schnappverbindung', 'Schnappverbindungen nutzen die Elastizität, kein Übermass.']]),
        wahl('b) Verfahren', p.o[1], N[p.i], N.filter((_, j) => j !== p.i).map((x) => [x, x === 'Schrumpfverbindung' ? 'Schrumpfen: Aussenteil erwärmen.' : x === 'Dehnverbindung' ? 'Dehnen: Innenteil kühlen.' : 'Längspressen: kalt mit der Presse.'] as [string, string])),
      ];
    },
    tipps: () => ['Längs = axial mit der Presse bei Raumtemperatur. Quer = mit Temperaturänderung, ohne Axialkraft.', 'Quer: Schrumpfen (Aussenteil warm) oder Dehnen (Innenteil kalt).'],
    loesung: () => [
      'Längspressverbindung: Einpressen bei Raumtemperatur.',
      'Querpressverbindung: Schrumpfverbindung (erwärmtes Aussenteil schrumpft beim Abkühlen) oder Dehnverbindung (abgekühltes Innenteil dehnt sich beim Erwärmen).',
      'Vorteile (MW): keine Verbindungselemente, keine Nuten (weniger Kerbwirkung), weniger Zerspanung.',
    ],
  }),
];

/** pv42: Welle kühlen, d_0 = Höchstmass der Welle. */
function kalt(p: { n: number; kl: WelleKl; w: Werkstoff; s: number }) {
  const u = uebermass(H7(p.n), W6(p.n, p.kl));
  const d1 = p.n + W6(p.n, p.kl)[1] / 1000;
  return { ug: u.g / 1000, d1, ...fuegen({ d1, ug: u.g / 1000, spiel: p.s / 1000, a: WERKSTOFF[p.w].a, t1: 20, art: 'kuehlen' }) };
}
/** pv43: Nabe erwärmen, d_0 = Mindestmass der Bohrung. */
function warm(p: { n: number; kl: WelleKl; s: number }) {
  const u = uebermass(H7(p.n), W6(p.n, p.kl));
  const d1 = p.n + H7(p.n)[0] / 1000;
  return { ug: u.g / 1000, d1, ...fuegen({ d1, ug: u.g / 1000, spiel: p.s / 1000, a: WERKSTOFF.stahl.a, t1: 20, art: 'erwaermen' }) };
}
