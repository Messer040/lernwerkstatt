// Aufgaben zum Kapitel «Grundgrössen»: Stromstärke, Ladung, Stromrichtung, Stromwirkungen, AC/DC,
// Stromdichte, Leiterwiderstand, Leitwert, Farbcode. Stil wie der QN «Stromstärke, Stromdichte, Leitwert, Widerstand».
// Jede Aufgabe hat eine eigene Bild-Erklärung wie an der Prüfung: Gegeben/Gesucht → Formel → Umstellen →
// Einsetzen mit Einheiten → Resultat → Kontrolle. Das Bild baut sich Schritt für Schritt auf.
// Farben im Text: Strom grün (m), Länge/Masse blau (l).
import { task, type ErklEigen, type Task } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import * as B from './bilder';
import { RHO_CU, RHO_TB } from './stoffwerte';
import { erst } from '../../../core/erst';
import { AUFGABEN_TB } from './aufgaben-tb';
import { AUFGABEN_RB } from './aufgaben-rb';

type Bild = () => SVGSVGElement;
/** Bild-Erklärung aus [Text, Bild]-Paaren. */
const E = (...s: [string, Bild][]): ErklEigen => ({ schritte: s.map(([cap, bild]) => ({ cap, bild })) });
const gg = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;

/** Auswahl mit wechselnder Stelle der richtigen Antwort. opts[0] und why[0] gehören zur richtigen Antwort. */
function wahl(k: string, opts: string[], why: string[], pos: number) {
  const n = opts.length, s = pos % n;
  const o = opts.map((_, i) => opts[(i - s + n) % n]);
  const w = why.map((_, i) => why[(i - s + n) % n]);
  return { kind: 'choice' as const, k, opts: o, a: s, why: w.map((x, i) => (i === s ? undefined : x)) };
}
const pos = () => pick([0, 1, 2, 3]);


/** Kupfer und Aluminium: gemeinsame Quelle stoffwerte.ts (Tabellenbuch). Konstantan 0,49 steht dort auch so. */
const RHO = { ...RHO_TB, Ko: 0.49 };
const flaeche = (d: number) => (Math.PI * d * d) / 4;
const ohm = (x: number) => (x >= 1e6 ? `${fmt(x / 1e6)} MΩ` : x >= 1000 ? `${fmt(x / 1000)} kΩ` : `${fmt(x)} Ω`);
const d3 = (x: number) => fmt(x, 3);
const KREATIV = 'Kreativ';
const QN = 'nach QN Stromstärke, Stromdichte, Leitwert, Widerstand';

// Farbcode
const ZIFFER = ['Schwarz', 'Braun', 'Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Violett', 'Grau', 'Weiss'];
const MULT: { f: string; x: number; t: string }[] = [
  { f: 'Gold', x: 0.1, t: '× 0,1' }, { f: 'Schwarz', x: 1, t: '× 1' }, { f: 'Braun', x: 10, t: '× 10' },
  { f: 'Rot', x: 100, t: '× 100' }, { f: 'Orange', x: 1000, t: '× 1000' }, { f: 'Gelb', x: 10000, t: '× 10 000' },
];
const TOLS: { f: string; p: number }[] = [{ f: 'Braun', p: 1 }, { f: 'Rot', p: 2 }, { f: 'Gold', p: 5 }, { f: 'Silber', p: 10 }];
const CODE = 'Ziffern: Schwarz 0, Braun 1, Rot 2, Orange 3, Gelb 4, Grün 5, Blau 6, Violett 7, Grau 8, Weiss 9.';

// Stromwirkungen
const WIRK = ['Wärmewirkung', 'Lichtwirkung', 'magnetische Wirkung', 'chemische Wirkung', 'Wirkung auf Lebewesen'];
const WIRK_WHY = [
  'Wärme: Der Strom erwärmt den Leiter, z. B. Heizung, Lötkolben, Sicherung.',
  'Licht: Der Strom bringt etwas zum Leuchten, z. B. LED oder Glühlampe.',
  'Magnetisch: Um eine Spule entsteht ein Magnetfeld, z. B. Elektromagnet, Motor, Relais.',
  'Chemisch: Der Strom verändert Stoffe, z. B. Galvanik, Akku laden.',
  'Lebewesen (physiologische Wirkung): Der Strom wirkt auf Nerven und Muskeln, z. B. Weidezaun, Herzschrittmacher. Ab 50 mA lebensgefährlich.',
];
const GERAETE = [
  { name: 'eine Schmelzsicherung', kurz: 'Sicherung', w: 0, satz: 'Der dünne Draht in der Sicherung wird bei zu viel Strom heiss und schmilzt.' },
  { name: 'ein Lötkolben', kurz: 'Lötkolben', w: 0, satz: 'Die Spitze wird heiss, weil der Strom den Heizdraht erwärmt.' },
  { name: 'eine LED-Leuchte', kurz: 'LED', w: 1, satz: 'Die LED wandelt den Strom direkt in Licht um.' },
  { name: 'ein Lasthebemagnet am Kran', kurz: 'Hebemagnet', w: 2, satz: 'Die Spule wird zum Magneten und hebt Stahlteile.' },
  { name: 'ein Relais', kurz: 'Relais', w: 2, satz: 'Die Spule zieht einen Anker an und schaltet einen Kontakt.' },
  { name: 'das Verchromen (Galvanik)', kurz: 'Galvanik', w: 3, satz: 'Der Strom scheidet Chrom aus der Lösung auf dem Werkstück ab.' },
  { name: 'das Laden eines Akkus', kurz: 'Akku', w: 3, satz: 'Der Strom verändert die Stoffe im Akku und speichert so Energie.' },
  { name: 'ein Weidezaun', kurz: 'Weidezaun', w: 4, satz: 'Ein kurzer Stromstoss reizt die Nerven des Tiers. Es erschrickt und bleibt weg.' },
];

export const AUFGABEN: Task[] = [
  // ================= Stromstärke, Ladung, Richtung, Wirkungen =================

  task({
    id: 'g1', karte: 'strom', stufe: 1, familie: 'rechnen', src: QN,
    title: 'Stromstärke umrechnen: mA, A, µA',
    gen: () => ({ ma: pick([8, 40, 250, 1500]), ua: pick([75, 350, 2500]) }),
    draw: () => B.einheiten(),
    text: (p) => `Ein Messgerät zeigt ${m('I_1 = ' + p.ma + ' mA')}. Ein zweites zeigt ${m('I_2 = ' + p.ua + ' µA')}. Rechne a) I_1 in A und b) I_2 in mA um.`,
    asks: (p) => [
      { k: 'a) I_1', unit: 'A', v: p.ma / 1000, d: 4 },
      { k: 'b) I_2', unit: 'mA', v: p.ua / 1000, d: 3 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.ma * 1000, msg: 'Die Zahl muss kleiner werden. Von mA nach A teilst du durch 1000.' },
      { ask: 1, v: p.ua * 1000, msg: 'Von µA nach mA gehst du eine Stufe nach oben: durch 1000, nicht mal 1000.' },
    ],
    tipps: (p) => ['1 A = 1000 mA und 1 mA = 1000 µA.', 'Von der kleinen zur grossen Einheit: durch 1000.', `a) ${p.ma} : 1000 · b) ${p.ua} : 1000`],
    loesung: (p) => [
      `a) ${eq(m('I_1') + ' = ' + p.ma + ' mA : 1000 = ' + m(fmt(p.ma / 1000, 4) + ' A'))}`,
      `b) ${eq(m('I_2') + ' = ' + p.ua + ' µA : 1000 = ' + m(d3(p.ua / 1000) + ' mA'))}`,
    ],
    erklaerung: (p) => E(
      [gg(`I_1 = ${p.ma} mA, I_2 = ${p.ua} µA`, 'I_1 in A, I_2 in mA'), () => B.einheiten()],
      ['Die Einheiten liegen wie auf einer Treppe. Von Stufe zu Stufe ist der Faktor immer 1000.', () => B.einheiten()],
      ['a) Von mA nach A gehst du eine Stufe nach <b>oben</b>, also zur grösseren Einheit. Nach oben heisst: durch 1000.', () => B.einheiten({ hervor: [1, 2] })],
      [`Einsetzen: I_1 = ${p.ma} mA : 1000 = ${fmt(p.ma / 1000, 4)} A`, () => B.einheiten({ hervor: [1, 2], ergebnis: `I_1 = ${fmt(p.ma / 1000, 4)} A` })],
      ['b) Von µA nach mA geht es wieder eine Stufe nach oben, also wieder durch 1000.', () => B.einheiten({ hervor: [2, 3] })],
      [`Einsetzen: I_2 = ${p.ua} µA : 1000 = ${d3(p.ua / 1000)} mA`, () => B.einheiten({ hervor: [2, 3], ergebnis: `I_2 = ${d3(p.ua / 1000)} mA` })],
      ['Kontrolle: Bei der grösseren Einheit steht immer die kleinere Zahl. 1500 mA sind also 1,5 A und nicht 1 500 000 A.', () => B.einheiten()],
    ),
  }),

  task({
    id: 'g2', karte: 'strom', stufe: 2, familie: 'rechnen', src: KREATIV,
    title: 'Ladung eines Akkus',
    gen: () => ({ i: pick([200, 400, 500, 800, 1200]), t: pick([2, 3, 4, 5]) }),
    draw: (p) => B.akku({ Q: 'Q = ?', I: `I = ${p.i} mA`, t: `t = ${p.t} h` }),
    text: (p) => `Ein Akku gibt während ${l('t = ' + p.t + ' h')} einen gleichmässigen Strom von ${m('I = ' + p.i + ' mA')} ab. Wie gross ist die abgegebene Ladung Q a) in Ah und b) in As (Coulomb)?`,
    asks: (p) => {
      const q = (p.i / 1000) * p.t;
      return [{ k: 'a) Q', unit: 'Ah', v: q }, { k: 'b) Q', unit: 'As', v: q * 3600 }];
    },
    fehler: (p) => {
      const q = (p.i / 1000) * p.t;
      return [
        { ask: 0, v: p.i * p.t, msg: 'Das sind mAh. Rechne zuerst I in A um: durch 1000.' },
        { ask: 1, v: q * 60, msg: 'Eine Stunde hat 3600 s, nicht 60 s.' },
      ];
    },
    tipps: () => ['Ladung = Strom mal Zeit: Q = I · t.', 'Rechne I zuerst in A um. Dann gibt I · t direkt Ah.', '1 Ah = 3600 As, weil 1 h = 3600 s.'],
    loesung: (p) => {
      const I = p.i / 1000, q = I * p.t;
      return [
        `${eq(m('I') + ' = ' + p.i + ' mA : 1000 = ' + m(fmt(I) + ' A'))}`,
        `a) ${eq('Q = ' + m('I') + ' · ' + l('t') + ' = ' + fmt(I) + ' A · ' + p.t + ' h = ' + fmt(q) + ' Ah')}`,
        `b) ${eq('Q = ' + fmt(q) + ' Ah · 3600 s/h = ' + fmt(q * 3600) + ' As')}`,
      ];
    },
    erklaerung: (p) => {
      const I = p.i / 1000, q = I * p.t;
      const b = (e?: string, Q = 'Q = ?') => () => B.akku({ Q, I: `I = ${p.i} mA`, t: `t = ${p.t} h`, ergebnis: e });
      return E(
        [gg(`I = ${p.i} mA, t = ${p.t} h`, 'Ladung Q in Ah und in As'), b()],
        ['Stell dir die Ladung wie Wasser in einem Tank vor. Der Strom ist, wie viel pro Stunde herausfliesst.', b()],
        [`Zuerst die Einheit: I = ${p.i} mA : 1000 = ${fmt(I)} A.`, b(`I = ${fmt(I)} A`)],
        [`a) Einsetzen: Q = I · t = ${fmt(I)} A · ${p.t} h = ${fmt(q)} Ah`, b(`Q = ${fmt(q)} Ah`, `Q = ${fmt(q)} Ah`)],
        [`b) Eine Stunde hat 3600 Sekunden: Q = ${fmt(q)} Ah · 3600 s/h = ${fmt(q * 3600)} As`, b(`Q = ${fmt(q * 3600)} As = ${fmt(q * 3600)} C`, `Q = ${fmt(q)} Ah`)],
        ['Kontrolle: Die Einheit A · h = Ah stimmt. 1 As heisst auch 1 Coulomb (C).', b(`Q = ${fmt(q)} Ah = ${fmt(q * 3600)} As`, `Q = ${fmt(q)} Ah`)],
      );
    },
  }),

  task({
    id: 'g3', karte: 'strom', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Wie lange hält der Akku?',
    gen: () => ({ q: pick([1.5, 2, 2.5, 3]), i: pick([150, 250, 300, 500]) }),
    draw: (p) => B.akku({ Q: `Q = ${fmt(p.q)} Ah`, I: `I = ${p.i} mA`, t: 't = ?' }),
    text: (p) => `Ein Akku hat die Ladung ${'Q = ' + fmt(p.q) + ' Ah'}. Eine Handlampe braucht ${m('I = ' + p.i + ' mA')}. Wie viele Stunden leuchtet sie?`,
    asks: (p) => [{ k: 't', unit: 'h', v: p.q / (p.i / 1000) }],
    fehler: (p) => [{ ask: 0, v: p.q / p.i, msg: 'Du hast mit mA gerechnet. Rechne I zuerst in A um: durch 1000.' }],
    tipps: () => ['Q = I · t. Gesucht ist t.', 'Umstellen: t = Q : I.', 'I in A einsetzen, dann kommt t in h heraus.'],
    loesung: (p) => {
      const I = p.i / 1000;
      return [
        `${eq(l('t') + ' = Q : ' + m('I'))}`,
        `${eq(l('t') + ' = ' + fmt(p.q) + ' Ah : ' + fmt(I) + ' A = ' + l(fmt(p.q / I) + ' h'))}`,
      ];
    },
    erklaerung: (p) => {
      const I = p.i / 1000, t = p.q / I;
      const b = (e?: string, tt = 't = ?') => () => B.akku({ Q: `Q = ${fmt(p.q)} Ah`, I: `I = ${p.i} mA`, t: tt, ergebnis: e });
      return E(
        [gg(`Q = ${fmt(p.q)} Ah, I = ${p.i} mA`, 'Zeit t in h'), b()],
        ['Umstellen: Q = I · t. Du teilst beide Seiten durch I. Dann steht t allein: <b>t = Q : I</b>.', b()],
        [`Einheit anpassen: I = ${p.i} mA : 1000 = ${fmt(I)} A.`, b(`I = ${fmt(I)} A`)],
        [`Einsetzen: t = ${fmt(p.q)} Ah : ${fmt(I)} A = ${fmt(t)} h`, b(`t = ${fmt(t)} h`, `t = ${fmt(t)} h`)],
        [`Kontrolle: Ah : A = h. Und rückwärts: ${fmt(I)} A · ${fmt(t)} h = ${fmt(p.q)} Ah. Stimmt.`, b(`t = ${fmt(t)} h`, `t = ${fmt(t)} h`)],
      );
    },
  }),

  task({
    id: 'g4', karte: 'strom', stufe: 1, familie: 'begruenden', src: QN,
    title: 'Stromrichtung und Elektronen',
    gen: () => ({ p1: pos(), p2: pos() }),
    draw: () => B.kreis(),
    text: () => 'Im Bild ist ein einfacher Stromkreis. a) Wie fliessen der Strom (technische Stromrichtung) und die Elektronen? b) Wo herrscht Elektronenüberschuss?',
    asks: (p) => [
      wahl('a) Richtung', [
        'Strom von Plus nach Minus, Elektronen von Minus nach Plus',
        'Strom von Minus nach Plus, Elektronen von Plus nach Minus',
        'Strom und Elektronen beide von Plus nach Minus',
        'Strom und Elektronen beide von Minus nach Plus',
      ], ['', 'Vertauscht. Die technische Stromrichtung wurde von Plus nach Minus festgelegt.', 'Die Elektronen sind negativ. Sie werden vom Pluspol angezogen und fliessen darum von Minus nach Plus.', 'Die technische Stromrichtung ist von Plus nach Minus festgelegt.'], p.p1),
      wahl('b) Überschuss', ['am Minuspol', 'am Pluspol', 'in der Mitte des Leiters', 'an beiden Polen gleich'], [
        '', 'Am Pluspol fehlen Elektronen (Elektronenmangel).', 'Im Leiter fliessen die Elektronen nur durch. Der Überschuss ist an einem Pol.', 'Dann gäbe es keine Spannung und keinen Strom.',
      ], p.p2),
    ],
    tipps: () => ['Elektronen sind negativ geladen.', 'Gleiche Ladungen stossen sich ab, ungleiche ziehen sich an.', 'Technische Richtung: + → −. Elektronen: − → +. Am Minuspol sind zu viele Elektronen.'],
    loesung: () => ['a) Technische Stromrichtung: von Plus über den Verbraucher nach Minus. Die Elektronen fliessen umgekehrt, von Minus nach Plus.', 'b) Am Minuspol herrscht Elektronenüberschuss, am Pluspol Elektronenmangel.'],
    erklaerung: () => E(
      [gg('Stromkreis mit Quelle (+ oben, − unten) und Lampe', 'Richtung von Strom und Elektronen, Ort des Elektronenüberschusses'), () => B.kreis()],
      ['Elektronen sind <b>negativ</b> geladen. Am Minuspol sind zu viele davon: Elektronenüberschuss.', () => B.kreis()],
      ['Die Elektronen wollen zum Pluspol, denn dort fehlen Elektronen. Sie fliessen also von Minus durch die Lampe nach Plus.', () => B.kreis({ zeige: 'elek' })],
      ['Die technische Stromrichtung wurde früher festgelegt, bevor man die Elektronen kannte: von Plus nach Minus. Sie gilt bis heute in allen Schaltplänen.', () => B.kreis({ zeige: 'tech' })],
      ['Beides zusammen: Die zwei Richtungen sind genau entgegengesetzt.', () => B.kreis({ zeige: 'beide', wirkung: 'Strom: + → −   ·   Elektronen: − → +' })],
      ['Für den Test: Technisch + → −. Elektronen − → +. Überschuss am Minuspol.', () => B.kreis({ zeige: 'beide' })],
    ),
  }),

  task({
    id: 'g5', karte: 'strom', stufe: 1, familie: 'bild', src: QN,
    title: 'Welche Stromwirkung?',
    gen: () => pick(GERAETE),
    draw: (p) => B.kreis({ last: p.kurz, titel: 'Stromkreis mit Verbraucher' }),
    text: (p) => `Welche Wirkung des elektrischen Stroms nutzt ${p.name}?`,
    asks: (p) => [{ kind: 'choice', k: 'Wirkung', opts: WIRK, a: p.w, why: WIRK_WHY.map((x, i) => (i === p.w ? undefined : x)) }],
    tipps: () => ['Es gibt fünf Wirkungen: Wärme, Licht, magnetisch, chemisch, auf Lebewesen.', 'Frag dich: Was passiert im Gerät, wenn Strom fliesst?', 'Wird etwas heiss, leuchtet es, zieht es an, verändert sich ein Stoff oder spürt es ein Lebewesen?'],
    loesung: (p) => [`${WIRK[p.w]}. ${p.satz}`],
    erklaerung: (p) => E(
      [gg(`${p.name} im Stromkreis`, 'die genutzte Stromwirkung'), () => B.kreis({ last: p.kurz })],
      ['Zuerst die fünf Wirkungen aufzählen: Wärme, Licht, magnetisch, chemisch, auf Lebewesen.', () => B.kreis({ last: p.kurz })],
      ['Frage: Was passiert im Gerät, wenn Strom fliesst? ' + p.satz, () => B.kreis({ last: p.kurz, zeige: 'tech' })],
      [`Das ist die ${WIRK[p.w]}.`, () => B.kreis({ last: p.kurz, zeige: 'tech', wirkung: WIRK[p.w] })],
      ['Merke: Wärme tritt fast immer auch nebenbei auf. Gefragt ist aber die Wirkung, für die man das Gerät baut.', () => B.kreis({ last: p.kurz, wirkung: WIRK[p.w] })],
    ),
  }),

  task({
    id: 'g6', karte: 'strom', stufe: 1, familie: 'bild', src: QN,
    title: 'AC und DC auf dem Netzteil',
    gen: () => ({ p1: pos(), p2: pos() }),
    draw: () => B.netzteil(),
    text: () => 'Auf einem Netzteil steht «Input: 230 V AC» und «Output: 12 V DC». a) Wofür steht AC? b) Was macht das Netzteil?',
    asks: (p) => [
      wahl('a) AC', ['Alternating Current (Wechselstrom)', 'Active Current (Wirkstrom)', 'Alternate Charge (Wechselladung)', 'Amplified Current (verstärkter Strom)'], [
        '', 'Wirkstrom gibt es, heisst aber nicht AC.', 'Charge heisst Ladung. AC ist ein Strom.', 'Amplified heisst verstärkt. Das passt nicht.',
      ], p.p1),
      wahl('b) Netzteil', ['wandelt Wechselstrom in Gleichstrom', 'wandelt Gleichstrom in Wechselstrom', 'speichert die Ladung wie ein Akku', 'erhöht die Spannung auf 230 V'], [
        '', 'Umgekehrt: Am Eingang ist AC, am Ausgang DC.', 'Ein Netzteil speichert nichts. Es formt nur um.', 'Die Spannung wird kleiner: von 230 V auf 12 V.',
      ], p.p2),
    ],
    tipps: () => ['A wie «alternating» = abwechselnd.', 'D wie «direct» = gleichbleibend.', 'Input ist der Eingang (Steckdose), Output der Ausgang (Gerät).'],
    loesung: () => ['a) AC = Alternating Current = Wechselstrom. DC = Direct Current = Gleichstrom.', 'b) Das Netzteil wandelt 230 V Wechselstrom aus der Steckdose in 12 V Gleichstrom um.'],
    erklaerung: () => E(
      [gg('Typenschild: Input 230 V AC, Output 12 V DC', 'Bedeutung von AC, Aufgabe des Netzteils'), () => B.netzteil()],
      ['Links ist der Eingang (Steckdose), rechts der Ausgang (zum Gerät).', () => B.netzteil()],
      ['AC = <b>A</b>lternating <b>C</b>urrent = Wechselstrom. Die Richtung wechselt dauernd hin und her (Steckdose: 50 Perioden pro Sekunde).', () => B.netzteil({ stufe: 1 })],
      ['DC = <b>D</b>irect <b>C</b>urrent = Gleichstrom. Er fliesst immer in die gleiche Richtung (Akku, Batterie).', () => B.netzteil({ stufe: 2 })],
      ['Also: Das Netzteil macht aus Wechselstrom Gleichstrom und senkt die Spannung von 230 V auf 12 V.', () => B.netzteil({ stufe: 2, ergebnis: '230 V Wechselstrom → 12 V Gleichstrom' })],
    ),
  }),

  // ================= Stromdichte =================

  task({
    id: 'g7', karte: 'dichte', stufe: 1, familie: 'rechnen', src: QN,
    title: 'Stromdichte in einem Kupferdraht',
    gen: () => ({ d: pick([1, 1.5, 2, 2.5]), i: pick([6, 10, 16, 20]) }),
    draw: (p) => B.draht({ mat: 'Cu', l: 'Länge egal', d: `d = ${fmt(p.d)} mm`, I: `I = ${p.i} A` }),
    text: (p) => `Durch einen Kupferdraht mit ${l('d = ' + fmt(p.d) + ' mm')} fliesst ${m('I = ' + p.i + ' A')}. Berechne a) den Querschnitt A und b) die Stromdichte J.`,
    asks: (p) => {
      const A = flaeche(p.d);
      return [{ k: 'a) A', unit: 'mm²', v: A, d: 3 }, { k: 'b) J', unit: 'A/mm²', v: p.i / A }];
    },
    fehler: (p) => [
      { ask: 0, v: Math.PI * p.d * p.d, msg: 'Du hast «: 4» vergessen. A = π · d² : 4.' },
      { ask: 1, v: p.i / p.d, msg: 'Du hast durch den Durchmesser geteilt. Teile durch die Fläche A in mm².' },
    ],
    tipps: () => ['Stromdichte = Strom pro mm² Querschnitt.', 'Zuerst A = π · d² : 4.', 'Dann J = I : A.'],
    loesung: (p) => {
      const A = flaeche(p.d);
      return [
        `a) ${eq('A = π · ' + l('d') + '² : 4 = π · (' + fmt(p.d) + ' mm)² : 4 = ' + d3(A) + ' mm²')}`,
        `b) ${eq('J = ' + m('I') + ' : A = ' + p.i + ' A : ' + d3(A) + ' mm² = ' + fmt(p.i / A) + ' A/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const A = flaeche(p.d), J = p.i / A;
      const b = (o: Partial<Parameters<typeof B.draht>[0]> = {}) => () => B.draht({ mat: 'Cu', l: 'Länge egal', d: `d = ${fmt(p.d)} mm`, I: `I = ${p.i} A`, ...o });
      return E(
        [gg(`d = ${fmt(p.d)} mm, I = ${p.i} A`, 'A in mm², J in A/mm²'), b()],
        ['Die Stromdichte sagt, wie viel Strom durch <b>jeden mm²</b> des Querschnitts fliesst. Darum brauchst du die Fläche, nicht den Durchmesser.', b({ hervor: 'A' })],
        [`Schritt 1: Kreisfläche. A = π · d² : 4 = π · (${fmt(p.d)} mm)² : 4 = π · ${fmt(p.d * p.d)} mm² : 4 = ${d3(A)} mm²`, b({ zeigeA: `A = ${d3(A)} mm²` })],
        [`Schritt 2: J = I : A = ${p.i} A : ${d3(A)} mm² = ${fmt(J)} A/mm²`, b({ zeigeA: `A = ${d3(A)} mm²`, ergebnis: `J = ${fmt(J)} A/mm²` })],
        [`Kontrolle: Rückwärts gibt J · A = ${fmt(J)} · ${d3(A)} = ${fmt(J * A)} A. Stimmt. Die Länge des Drahts spielt keine Rolle.`, b({ zeigeA: `A = ${d3(A)} mm²`, ergebnis: `J = ${fmt(J)} A/mm²` })],
      );
    },
  }),

  task({
    id: 'g8', karte: 'dichte', stufe: 2, familie: 'umgekehrt', src: QN,
    title: 'Drahtdurchmesser aus der Stromdichte',
    gen: erst({ i: 16, j: 6 }, () => ({ i: pick([10, 16, 25, 32]), j: pick([4, 5, 6, 8]) })),
    draw: (p) => B.draht({ mat: 'Cu', l: 'Länge egal', d: 'd = ?', I: `I = ${p.i} A` }),
    text: (p) => `Ein Kupferdraht soll ${m('I = ' + p.i + ' A')} führen. Die Stromdichte darf höchstens ${'J = ' + p.j + ' A/mm²'} betragen. Berechne a) den nötigen Querschnitt A und b) den Durchmesser d.`,
    asks: (p) => {
      const A = p.i / p.j;
      return [{ k: 'a) A', unit: 'mm²', v: A }, { k: 'b) d', unit: 'mm', v: Math.sqrt((4 * A) / Math.PI) }];
    },
    fehler: (p) => {
      const A = p.i / p.j;
      return [
        { ask: 0, v: p.j / p.i, msg: 'Umgekehrt geteilt. Aus J = I : A folgt A = I : J.' },
        { ask: 1, v: Math.sqrt(A), msg: '√A wäre die Seite eines Quadrats. Für den Kreis gilt d = √(4 · A : π).' },
      ];
    },
    tipps: () => ['Zwei Schritte: zuerst A, dann d.', 'A = I : J', 'd = √(4 · A : π)'],
    loesung: (p) => {
      const A = p.i / p.j, d = Math.sqrt((4 * A) / Math.PI);
      return [
        `a) ${eq('A = ' + m('I') + ' : J = ' + p.i + ' A : ' + p.j + ' A/mm² = ' + fmt(A) + ' mm²')}`,
        `b) ${eq(l('d') + ' = √(4 · A : π) = √(4 · ' + fmt(A) + ' mm² : π) = ' + l(fmt(d) + ' mm'))}`,
      ];
    },
    erklaerung: (p) => {
      const A = p.i / p.j, d = Math.sqrt((4 * A) / Math.PI);
      const b = (o: Partial<Parameters<typeof B.draht>[0]> = {}) => () => B.draht({ mat: 'Cu', l: 'Länge egal', d: 'd = ?', I: `I = ${p.i} A`, ...o });
      return E(
        [gg(`I = ${p.i} A, J = ${p.j} A/mm²`, 'Querschnitt A, Durchmesser d'), b()],
        ['Plan: Aus Strom und Stromdichte folgt die Fläche. Aus der Fläche folgt der Durchmesser.', b({ hervor: 'A' })],
        ['Schritt 1 umstellen: J = I : A. Mal A, dann durch J: <b>A = I : J</b>.', b({ hervor: 'A' })],
        [`Einsetzen: A = ${p.i} A : ${p.j} A/mm² = ${fmt(A)} mm²`, b({ zeigeA: `A = ${fmt(A)} mm²` })],
        ['Schritt 2 umstellen: A = π · d² : 4. Mal 4, durch π, dann Wurzel: <b>d = √(4 · A : π)</b>.', b({ zeigeA: `A = ${fmt(A)} mm²`, hervor: 'd' })],
        [`Einsetzen: d = √(4 · ${fmt(A)} mm² : π) = √${fmt((4 * A) / Math.PI, 3)} mm² = ${fmt(d)} mm`, b({ zeigeA: `A = ${fmt(A)} mm²`, d: `d = ${fmt(d)} mm`, ergebnis: `d = ${fmt(d)} mm` })],
        [`Kontrolle: π · (${fmt(d)} mm)² : 4 = ${fmt(flaeche(d))} mm². Das ist A. In der Praxis nimmt man den nächstgrösseren Normquerschnitt.`, b({ zeigeA: `A = ${fmt(A)} mm²`, d: `d = ${fmt(d)} mm`, ergebnis: `d = ${fmt(d)} mm` })],
      );
    },
  }),

  task({
    id: 'g9', karte: 'dichte', stufe: 2, familie: 'schaetzen', src: KREATIV,
    title: 'Halber Durchmesser, gleicher Strom',
    gen: () => ({ k: pick([2, 3]), p1: pos() }),
    draw: (p) => B.zweiQuerschnitte({ r: 60, name: 'Draht A', unter: 'd' }, { r: 60 / p.k, name: 'Draht B', unter: `d : ${p.k}` }),
    text: (p) => `Zwei Kupferdrähte führen den gleichen Strom. Draht B hat ${p.k === 2 ? 'den halben' : 'einen Drittel des'} Durchmesser${p.k === 2 ? '' : 's'} von Draht A. Was gilt für die Stromdichte in B? Schätze ohne Taschenrechner.`,
    asks: (p) => [
      wahl('Stromdichte in B', [`${p.k * p.k}-mal so gross, B wird wärmer`, `${p.k}-mal so gross, B wird wärmer`, 'gleich gross, beide gleich warm', `${p.k}-mal kleiner, B bleibt kühler`], [
        '', `Der Durchmesser geht im Quadrat in die Fläche ein: A ~ d². Die Fläche ist ${p.k * p.k}-mal kleiner, nicht ${p.k}-mal.`, 'Gleicher Strom auf weniger Fläche: Die Stromdichte steigt.', 'Weniger Fläche gibt mehr Stromdichte, nicht weniger.',
      ], p.p1),
    ],
    tipps: () => ['J = I : A. Der Strom bleibt gleich.', 'A = π · d² : 4. Was passiert mit d²?', 'Halber Durchmesser: Fläche ein Viertel, Stromdichte viermal so gross.'],
    loesung: (p) => [`Die Fläche hängt von d² ab. Draht B hat ${p.k * p.k}-mal weniger Fläche. Gleicher Strom auf ${p.k * p.k}-mal weniger Fläche: J ist ${p.k * p.k}-mal so gross. Draht B wird wärmer.`],
    erklaerung: (p) => {
      const b = (pk?: number, e?: string) => () => B.zweiQuerschnitte({ r: 60, name: 'Draht A', unter: 'd' }, { r: 60 / p.k, name: 'Draht B', unter: `d : ${p.k}` }, { punkte: pk, ergebnis: e });
      return E(
        [gg(`gleicher Strom, Durchmesser B = d_A : ${p.k}`, 'Vergleich der Stromdichte'), b()],
        ['Formel: J = I : A. Der Strom I ist bei beiden gleich. Es kommt also nur auf die Fläche an.', b()],
        [`Die Fläche hängt vom Quadrat ab: A = π · d² : 4. ${p.k}-mal kleineres d gibt ${p.k} · ${p.k} = ${p.k * p.k}-mal kleinere Fläche.`, b()],
        ['Im Bild: Gleich viele grüne Punkte (= gleicher Strom). In B drängen sie sich viel enger.', b(30)],
        [`Also ist die Stromdichte in B ${p.k * p.k}-mal so gross. Mehr Stromdichte heisst: Der Draht wird wärmer.`, b(30, `J_B = ${p.k * p.k} · J_A`)],
      );
    },
  }),

  // ================= Widerstand und Leitwert =================

  task({
    id: 'g10', karte: 'widerstand', stufe: 1, familie: 'rechnen', src: QN,
    title: 'Widerstand eines Kupferdrahts',
    gen: () => ({ l: pick([20, 50, 100, 150]), d: pick([0.5, 0.8, 1, 1.5]) }),
    draw: (p) => B.draht({ mat: 'Cu', l: `l = ${p.l} m`, d: `d = ${fmt(p.d)} mm` }),
    text: (p) => `Ein Kupferdraht ist ${l('l = ' + p.l + ' m')} lang und hat ${l('d = ' + fmt(p.d) + ' mm')}. ρ = ${RHO_CU} Ω · mm²/m. Berechne a) den Querschnitt A und b) den Widerstand R.`,
    asks: (p) => {
      const A = flaeche(p.d), R = (RHO.Cu * p.l) / A;
      return [{ k: 'a) A', unit: 'mm²', v: A, d: 3 }, { k: 'b) R', unit: 'Ω', v: R, d: R < 1 ? 3 : 2 }];
    },
    fehler: (p) => [
      { ask: 0, v: Math.PI * p.d * p.d, msg: 'Du hast «: 4» vergessen. A = π · d² : 4.' },
      { ask: 1, v: (RHO.Cu * p.l) / p.d, msg: 'Du hast den Durchmesser eingesetzt. In die Formel gehört die Fläche A in mm².' },
    ],
    tipps: () => ['R hängt von Werkstoff (ρ), Länge l und Querschnitt A ab.', 'Zuerst A = π · d² : 4.', 'Dann R = ρ · l : A.'],
    loesung: (p) => {
      const A = flaeche(p.d), R = (RHO.Cu * p.l) / A;
      return [
        `a) ${eq('A = π · ' + l('d') + '² : 4 = π · (' + fmt(p.d) + ' mm)² : 4 = ' + d3(A) + ' mm²')}`,
        `b) ${eq('R = ρ · ' + l('l') + ' : A = ' + RHO_CU + ' Ω · mm²/m · ' + p.l + ' m : ' + d3(A) + ' mm² = ' + d3(R) + ' Ω')}`,
      ];
    },
    erklaerung: (p) => {
      const A = flaeche(p.d), R = (RHO.Cu * p.l) / A;
      const b = (o: Partial<Parameters<typeof B.draht>[0]> = {}) => () => B.draht({ mat: 'Cu', l: `l = ${p.l} m`, d: `d = ${fmt(p.d)} mm`, ...o });
      return E(
        [gg(`l = ${p.l} m, d = ${fmt(p.d)} mm, ρ = ${RHO_CU} Ω · mm²/m`, 'A in mm², R in Ω'), b()],
        ['Drei Dinge bestimmen R: der Werkstoff (ρ), die Länge (länger = mehr R) und der Querschnitt (dicker = weniger R).', b({ hervor: 'l' })],
        [`Schritt 1: A = π · d² : 4 = π · (${fmt(p.d)} mm)² : 4 = ${d3(A)} mm²`, b({ zeigeA: `A = ${d3(A)} mm²` })],
        [`Schritt 2 einsetzen: R = ${RHO_CU} Ω · mm²/m · ${p.l} m : ${d3(A)} mm² = ${d3(R)} Ω`, b({ zeigeA: `A = ${d3(A)} mm²`, ergebnis: `R = ${d3(R)} Ω` })],
        ['Kontrolle der Einheiten: Ω · mm²/m · m : mm². Die m kürzen sich, die mm² auch. Es bleibt Ω.', b({ zeigeA: `A = ${d3(A)} mm²`, ergebnis: `R = ${d3(R)} Ω` })],
      );
    },
  }),

  task({
    id: 'g11', karte: 'widerstand', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Wie lang ist der Draht auf der Rolle?',
    gen: () => ({ r: pick([0.6, 0.9, 1.2, 1.8]), a: pick([1.5, 2.5]) }),
    draw: (p) => B.draht({ mat: 'Cu', l: 'l = ?', d: `A = ${fmt(p.a)} mm²`, titel: 'Drahtrolle, abgewickelt' }),
    text: (p) => `Im Lager liegt eine angebrochene Rolle Kupferdraht mit ${'A = ' + fmt(p.a) + ' mm²'}. Statt abzuwickeln, misst du den Widerstand: R = ${fmt(p.r)} Ω. ρ = ${RHO_CU} Ω · mm²/m. Wie lang ist der Draht noch?`,
    asks: (p) => [{ k: 'l', unit: 'm', v: (p.r * p.a) / RHO.Cu }],
    fehler: (p) => [{ ask: 0, v: (p.r * RHO.Cu) / p.a, msg: 'Falsch umgestellt. Aus R = ρ · l : A folgt l = R · A : ρ.' }],
    tipps: () => ['R = ρ · l : A. Gesucht ist l.', 'Mal A rechnen, dann durch ρ teilen.', 'l = R · A : ρ'],
    loesung: (p) => [`${eq(l('l') + ' = R · A : ρ = ' + fmt(p.r) + ' Ω · ' + fmt(p.a) + ' mm² : ' + RHO_CU + ' Ω · mm²/m = ' + l(fmt((p.r * p.a) / RHO.Cu) + ' m'))}`],
    erklaerung: (p) => {
      const L = (p.r * p.a) / RHO.Cu;
      const b = (e?: string, ll = 'l = ?') => () => B.draht({ mat: 'Cu', l: ll, d: `A = ${fmt(p.a)} mm²`, titel: 'Drahtrolle, abgewickelt', ergebnis: e });
      return E(
        [gg(`R = ${fmt(p.r)} Ω, A = ${fmt(p.a)} mm², ρ = ${RHO_CU} Ω · mm²/m`, 'Länge l in m'), b()],
        ['Idee: Ein längerer Draht hat mehr Widerstand. Aus dem gemessenen R kannst du also auf die Länge schliessen.', b()],
        ['Umstellen: R = ρ · l : A. Beide Seiten mal A: R · A = ρ · l. Beide Seiten durch ρ: <b>l = R · A : ρ</b>.', b()],
        [`Einsetzen: l = ${fmt(p.r)} Ω · ${fmt(p.a)} mm² : ${RHO_CU} Ω · mm²/m = ${fmt(L)} m`, b(`l = ${fmt(L)} m`, `l = ${fmt(L)} m`)],
        ['Kontrolle der Einheit: Ω · mm² : (Ω · mm²/m) = m. Stimmt.', b(`l = ${fmt(L)} m`, `l = ${fmt(L)} m`)],
      );
    },
  }),

  task({
    id: 'g12', karte: 'widerstand', stufe: 1, familie: 'rechnen', src: QN,
    title: 'Leitwert und Widerstand',
    gen: () => ({ r: pick([4, 8, 20, 50, 250]), g: pick([0.5, 2, 0.1, 0.04]) }),
    draw: (p) => B.kehrwert({ R: `R_1 = ${p.r} Ω`, G: `G_2 = ${fmt(p.g)} S` }),
    text: (p) => `a) Ein Widerstand hat R_1 = ${p.r} Ω. Wie gross ist sein Leitwert G_1 in mS? b) Ein anderer Leiter hat den Leitwert G_2 = ${fmt(p.g)} S. Wie gross ist sein Widerstand R_2?`,
    asks: (p) => [{ k: 'a) G_1', unit: 'mS', v: 1000 / p.r }, { k: 'b) R_2', unit: 'Ω', v: 1 / p.g }],
    fehler: (p) => [
      { ask: 0, v: p.r, msg: 'Der Leitwert ist der Kehrwert: G = 1 : R.' },
      { ask: 1, v: p.g, msg: 'Der Widerstand ist der Kehrwert des Leitwerts: R = 1 : G.' },
    ],
    tipps: () => ['Leitwert = wie gut ein Leiter leitet. Kehrwert von R.', 'G = 1 : R in Siemens (S). 1 S = 1000 mS.', 'R = 1 : G'],
    loesung: (p) => [
      `a) ${eq('G_1 = 1 : R_1 = 1 : ' + p.r + ' Ω = ' + fmt(1 / p.r, 4) + ' S = ' + fmt(1000 / p.r) + ' mS')}`,
      `b) ${eq('R_2 = 1 : G_2 = 1 : ' + fmt(p.g) + ' S = ' + fmt(1 / p.g) + ' Ω')}`,
    ],
    erklaerung: (p) => {
      const b = (st: number, e?: string) => () => B.kehrwert({ R: `R_1 = ${p.r} Ω`, G: `G_2 = ${fmt(p.g)} S`, stufe: st, ergebnis: e });
      return E(
        [gg(`R_1 = ${p.r} Ω, G_2 = ${fmt(p.g)} S`, 'G_1 in mS, R_2 in Ω'), b(0)],
        ['Widerstand und Leitwert sind Kehrwerte. Grosser Widerstand heisst: der Leiter leitet schlecht, kleiner Leitwert.', b(1)],
        [`a) G_1 = 1 : R_1 = 1 : ${p.r} Ω = ${fmt(1 / p.r, 4)} S`, b(1, `G_1 = ${fmt(1 / p.r, 4)} S`)],
        [`Umrechnen: 1 S = 1000 mS. ${fmt(1 / p.r, 4)} S · 1000 = ${fmt(1000 / p.r)} mS`, b(1, `G_1 = ${fmt(1000 / p.r)} mS`)],
        [`b) R_2 = 1 : G_2 = 1 : ${fmt(p.g)} S = ${fmt(1 / p.g)} Ω`, b(1, `R_2 = ${fmt(1 / p.g)} Ω`)],
        [`Kontrolle: R · G = 1. ${p.r} · ${fmt(1 / p.r, 4)} = 1. Stimmt.`, b(1)],
      );
    },
  }),

  task({
    id: 'g13', karte: 'widerstand', stufe: 2, familie: 'waswaere', src: KREATIV,
    title: 'Was wäre, wenn der Draht länger und dicker ist?',
    gen: () => ({ r1: pick([2, 4, 6, 8]), kl: pick([2, 3]), kd: pick([2, 3]) }),
    draw: (p) => B.zweiDraehte(p.kl, p.kd, { r1: `R = ${p.r1} Ω` }),
    text: (p) => `Ein Kupferdraht hat R = ${p.r1} Ω. Ein neuer Draht aus Kupfer ist ${p.kl}-mal so lang und hat den ${p.kd}-fachen Durchmesser. Wie gross ist sein Widerstand?`,
    asks: (p) => [{ k: 'R_neu', unit: 'Ω', v: (p.r1 * p.kl) / (p.kd * p.kd), d: 3 }],
    fehler: (p) => [{ ask: 0, v: (p.r1 * p.kl) / p.kd, msg: 'Der Durchmesser geht im Quadrat in die Fläche ein. Doppelter Durchmesser gibt vierfache Fläche.' }],
    tipps: () => ['R = ρ · l : A. Was passiert mit l, was mit A?', `Länge mal k: R mal k. Durchmesser mal k: A mal k².`, 'R_neu = R · (Faktor Länge) : (Faktor Durchmesser)²'],
    loesung: (p) => [`${eq('R_neu = ' + p.r1 + ' Ω · ' + p.kl + ' : ' + p.kd + '² = ' + p.r1 * p.kl + ' Ω : ' + p.kd * p.kd + ' = ' + d3((p.r1 * p.kl) / (p.kd * p.kd)) + ' Ω')}`],
    erklaerung: (p) => {
      const Rn = (p.r1 * p.kl) / (p.kd * p.kd);
      const b = (st: number, e?: string) => () => B.zweiDraehte(p.kl, p.kd, { stufe: st, r1: `R = ${p.r1} Ω`, ergebnis: e });
      return E(
        [gg(`R_alt = ${p.r1} Ω, Länge × ${p.kl}, Durchmesser × ${p.kd}`, 'R_neu'), b(0)],
        ['Formel R = ρ · l : A. Der Werkstoff bleibt gleich. Es ändern sich nur l (oben im Bruch) und A (unten).', b(0)],
        [`Länge × ${p.kl}: l steht oben, also wird R ${p.kl}-mal grösser: ${p.r1} Ω · ${p.kl} = ${p.r1 * p.kl} Ω.`, b(1)],
        [`Durchmesser × ${p.kd}: Die Fläche wächst mit d². ${p.kd} · ${p.kd} = ${p.kd * p.kd}. A steht unten, also R : ${p.kd * p.kd}.`, b(2)],
        [`Zusammen: R_neu = ${p.r1} Ω · ${p.kl} : ${p.kd * p.kd} = ${d3(Rn)} Ω`, b(2, `R_neu = ${d3(Rn)} Ω`)],
        ['Kontrolle: Die Dicke wirkt stärker als die Länge, weil sie im Quadrat eingeht. Darum ist R_neu kleiner als R_alt.', b(2, `R_neu = ${d3(Rn)} Ω`)],
      );
    },
  }),

  task({
    id: 'g14', karte: 'widerstand', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: Lena rechnet den Widerstand',
    gen: () => ({ l: pick([25, 40, 60, 80]), d: pick([1, 1.5, 2]), p1: pos() }),
    draw: (p) => B.draht({ mat: 'Cu', l: `l = ${p.l} m`, d: `d = ${fmt(p.d)} mm` }),
    text: (p) => `Lena rechnet den Widerstand von ${l(p.l + ' m')} Kupferdraht mit ${l('d = ' + fmt(p.d) + ' mm')}: «R = ${RHO_CU} · ${p.l} : ${fmt(p.d)} = ${d3((RHO.Cu * p.l) / p.d)} Ω». a) Was ist falsch? b) Wie gross ist R richtig?`,
    asks: (p) => [
      wahl('a) Fehler', ['Sie setzt den Durchmesser statt der Querschnittsfläche ein', 'Der Wert ρ von Kupfer ist falsch', 'Sie hätte die Länge in mm einsetzen müssen', 'Sie hätte mit A multiplizieren statt teilen müssen'], [
        '', `ρ = ${RHO_CU} Ω · mm²/m stimmt für Kupfer (Tabellenbuch).`, 'Mit ρ in Ω · mm²/m kommt die Länge in m hinein. Das ist richtig.', 'Dicker Draht hat weniger Widerstand. Darum wird durch A geteilt.',
      ], p.p1),
      { k: 'b) R', unit: 'Ω', v: (RHO.Cu * p.l) / flaeche(p.d), d: 3 },
    ],
    fehler: (p) => [{ ask: 1, v: (RHO.Cu * p.l) / p.d, msg: 'Das ist Lenas falsches Resultat. Rechne zuerst A = π · d² : 4.' }],
    tipps: () => ['Welche Grösse steht in R = ρ · l : A unten?', 'A ist eine Fläche in mm², kein Durchmesser.', 'A = π · d² : 4, dann R = ρ · l : A.'],
    loesung: (p) => {
      const A = flaeche(p.d);
      return [
        'a) Lena teilt durch den Durchmesser. In die Formel gehört die Querschnittsfläche.',
        `b) ${eq('A = π · (' + fmt(p.d) + ' mm)² : 4 = ' + d3(A) + ' mm²')}, ${eq('R = ' + RHO_CU + ' Ω · mm²/m · ' + p.l + ' m : ' + d3(A) + ' mm² = ' + d3((RHO.Cu * p.l) / A) + ' Ω')}`,
      ];
    },
    erklaerung: (p) => {
      const A = flaeche(p.d), R = (RHO.Cu * p.l) / A;
      const b = (o: Partial<Parameters<typeof B.draht>[0]> = {}) => () => B.draht({ mat: 'Cu', l: `l = ${p.l} m`, d: `d = ${fmt(p.d)} mm`, ...o });
      return E(
        [gg(`Lenas Rechnung, l = ${p.l} m, d = ${fmt(p.d)} mm`, 'den Fehler und das richtige R'), b()],
        ['Prüfe jede Grösse in R = ρ · l : A. ρ stimmt (' + RHO_CU + '). l = ' + p.l + ' m stimmt.', b({ hervor: 'l' })],
        [`Unten im Bruch steht bei Lena ${fmt(p.d)}. Das ist der Durchmesser d, eine Länge in mm. Gefragt ist aber die Fläche A in mm².`, b({ hervor: 'd' })],
        [`Richtig: A = π · (${fmt(p.d)} mm)² : 4 = ${d3(A)} mm²`, b({ zeigeA: `A = ${d3(A)} mm²` })],
        [`R = ${RHO_CU} Ω · mm²/m · ${p.l} m : ${d3(A)} mm² = ${d3(R)} Ω`, b({ zeigeA: `A = ${d3(A)} mm²`, ergebnis: `R = ${d3(R)} Ω (nicht ${d3((RHO.Cu * p.l) / p.d)} Ω)` })],
        ['Kontrolle mit der Einheit: Bei Lena gibt es Ω · mm²/m · m : mm = Ω · mm. Das ist keine Widerstandseinheit. So findest du den Fehler auch.', b({ zeigeA: `A = ${d3(A)} mm²` })],
      );
    },
  }),

  task({
    id: 'g15', karte: 'widerstand', stufe: 3, familie: 'kette', src: KREATIV,
    title: 'Verlängerungskabel: Widerstand und Spannungsabfall',
    gen: () => ({ l: pick([10, 25, 40, 50]), a: pick([1.5, 2.5]), i: pick([8, 10, 13, 16]) }),
    draw: (p) => B.leitung({ l: `${p.l} m`, A: `${fmt(p.a)} mm²`, I: `I = ${p.i} A`, last: 'Heizlüfter' }),
    text: (p) => `Ein Heizlüfter hängt an einem Kupfer-Verlängerungskabel: ${l('l = ' + p.l + ' m')} lang, ${'A = ' + fmt(p.a) + ' mm²'} pro Leiter. Es fliessen ${m('I = ' + p.i + ' A')}. ρ = ${RHO_CU} Ω · mm²/m. Berechne a) den Widerstand des Kabels (Hin- und Rückleiter) und b) den Spannungsabfall ΔU im Kabel.`,
    asks: (p) => {
      const R = (RHO.Cu * 2 * p.l) / p.a;
      return [{ k: 'a) R', unit: 'Ω', v: R, d: 3 }, { k: 'b) ΔU', unit: 'V', v: p.i * R }];
    },
    fehler: (p) => [
      { ask: 0, v: (RHO.Cu * p.l) / p.a, msg: 'Das ist nur ein Leiter. Der Strom fliesst hin und zurück: Leiterlänge 2 · l.' },
      { ask: 1, v: (p.i * RHO.Cu * p.l) / p.a, msg: 'Du hast nur einen Leiter gerechnet. Der Strom fliesst durch Hin- und Rückleiter.' },
    ],
    tipps: () => ['Der Strom fliesst durch zwei Leiter: hin und zurück.', 'R = ρ · 2 · l : A', 'ΔU = I · R (ohmsches Gesetz).'],
    loesung: (p) => {
      const R = (RHO.Cu * 2 * p.l) / p.a;
      return [
        `a) ${eq('R = ρ · 2 · ' + l('l') + ' : A = ' + RHO_CU + ' Ω · mm²/m · ' + 2 * p.l + ' m : ' + fmt(p.a) + ' mm² = ' + d3(R) + ' Ω')}`,
        `b) ${eq('ΔU = ' + m('I') + ' · R = ' + p.i + ' A · ' + d3(R) + ' Ω = ' + fmt(p.i * R) + ' V')}`,
      ];
    },
    erklaerung: (p) => {
      const R = (RHO.Cu * 2 * p.l) / p.a, dU = p.i * R;
      const b = (st: number, e?: string) => () => B.leitung({ l: `${p.l} m`, A: `${fmt(p.a)} mm²`, I: `I = ${p.i} A`, last: 'Heizlüfter', stufe: st, ergebnis: e });
      return E(
        [gg(`l = ${p.l} m, A = ${fmt(p.a)} mm², I = ${p.i} A, ρ = ${RHO_CU} Ω · mm²/m`, 'R des Kabels, Spannungsabfall ΔU'), b(0)],
        ['Folge dem grünen Strom: Er geht im oberen Leiter zum Gerät und im unteren zurück.', b(0)],
        [`Darum ist der Strom-Weg doppelt so lang wie das Kabel: 2 · ${p.l} m = ${2 * p.l} m. Das ist die Falle!`, b(1)],
        [`a) R = ${RHO_CU} Ω · mm²/m · ${2 * p.l} m : ${fmt(p.a)} mm² = ${d3(R)} Ω`, b(1, `R = ${d3(R)} Ω`)],
        [`b) Am Kabelwiderstand fällt Spannung ab: ΔU = I · R = ${p.i} A · ${d3(R)} Ω = ${fmt(dU)} V`, b(1, `ΔU = ${fmt(dU)} V`)],
        [`Kontrolle: ${fmt(dU)} V von 230 V sind ${fmt((dU / 230) * 100, 1)} %. Diese Spannung fehlt dem Gerät und wird im Kabel zu Wärme. Langes, dünnes Kabel: mehr Verlust.`, b(1, `R = ${d3(R)} Ω, ΔU = ${fmt(dU)} V`)],
      );
    },
  }),

  task({
    id: 'g16', karte: 'widerstand', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Aluminium statt Kupfer',
    gen: () => ({ a: pick([2.5, 4, 6, 10]) }),
    draw: (p) => B.zweiQuerschnitte({ r: 40, name: 'Kupfer', unter: `A_Cu = ${fmt(p.a)} mm²`, mat: 'Cu' }, { r: 50, name: 'Aluminium', unter: 'A_Al = ?', mat: 'Al' }),
    text: (p) => `Eine Kupferleitung mit ${'A_Cu = ' + fmt(p.a) + ' mm²'} soll durch Aluminium ersetzt werden. Länge und Widerstand bleiben gleich. ρ_Cu = ${RHO_CU}, ρ_Al = 0,028 Ω · mm²/m. Welchen Querschnitt braucht die Aluleitung?`,
    asks: (p) => [{ k: 'A_Al', unit: 'mm²', v: (p.a * RHO.Al) / RHO.Cu }],
    fehler: (p) => [{ ask: 0, v: (p.a * RHO.Cu) / RHO.Al, msg: 'Der Querschnitt wird kleiner? Alu leitet schlechter. Es braucht mehr Fläche: A_Al = A_Cu · ρ_Al : ρ_Cu.' }],
    tipps: () => ['Gleicher Widerstand: ρ_Cu · l : A_Cu = ρ_Al · l : A_Al.', 'Die Länge kürzt sich weg.', 'A_Al = A_Cu · ρ_Al : ρ_Cu'],
    loesung: (p) => [`${eq('A_Al = A_Cu · ρ_Al : ρ_Cu = ' + fmt(p.a) + ' mm² · 0,028 : ' + RHO_CU + ' = ' + fmt((p.a * RHO.Al) / RHO.Cu) + ' mm²')}`],
    erklaerung: (p) => {
      const AA = (p.a * RHO.Al) / RHO.Cu;
      const b = (u = 'A_Al = ?', e?: string) => () => B.zweiQuerschnitte({ r: 40, name: 'Kupfer', unter: `A_Cu = ${fmt(p.a)} mm²`, mat: 'Cu' }, { r: 50, name: 'Aluminium', unter: u, mat: 'Al' }, { ergebnis: e });
      return E(
        [gg(`A_Cu = ${fmt(p.a)} mm², ρ_Cu = ${RHO_CU}, ρ_Al = 0,028 Ω · mm²/m`, 'A_Al für gleichen Widerstand'), b()],
        ['Gleicher Widerstand heisst: R_Cu = R_Al, also ρ_Cu · l : A_Cu = ρ_Al · l : A_Al.', b()],
        ['Die Länge l ist auf beiden Seiten gleich. Sie kürzt sich weg.', b()],
        ['Umstellen nach A_Al: <b>A_Al = A_Cu · ρ_Al : ρ_Cu</b>.', b()],
        [`Einsetzen: A_Al = ${fmt(p.a)} mm² · 0,028 : ${RHO_CU} = ${fmt(AA)} mm²`, b(`A_Al = ${fmt(AA)} mm²`, `A_Al = ${fmt(AA)} mm²`)],
        ['Kontrolle: Alu leitet etwa 1,6-mal schlechter. Darum braucht es etwa 1,6-mal mehr Fläche. Dafür ist Alu viel leichter.', b(`A_Al = ${fmt(AA)} mm²`, `A_Al = ${fmt(AA)} mm²`)],
      );
    },
  }),

  task({
    id: 'g17', karte: 'widerstand', stufe: 1, familie: 'schaetzen', src: QN,
    title: 'Querschnitt und Widerstand im Kopf',
    gen: () => ({ p1: pos(), p2: pos() }),
    draw: () => B.zweiQuerschnitte({ r: 60, name: 'grosser Querschnitt' }, { r: 25, name: 'kleiner Querschnitt' }, { titel: 'Gleich lange Kupferleiter' }),
    text: () => 'a) Zwei gleich lange Kupferleiter: Was gilt für den Leiter mit dem grossen Querschnitt? b) Schätze ohne Taschenrechner: Wie gross ist der Widerstand von 100 m Kupferdraht mit 1 mm² (ρ = ' + RHO_CU + ' Ω · mm²/m)?',
    asks: (p) => [
      wahl('a) grosser Querschnitt', ['kleiner Widerstand, grosser Leitwert', 'grosser Widerstand, kleiner Leitwert', 'kleiner Widerstand, kleiner Leitwert', 'Widerstand und Leitwert ändern nicht'], [
        '', 'Umgekehrt. Mehr Fläche ist wie eine breitere Strasse: Der Strom kommt leichter durch.', 'G = 1 : R. Ist R klein, ist G gross.', 'A steht in R = ρ · l : A. Eine grössere Fläche ändert R.',
      ], p.p1),
      wahl('b) R von 100 m, 1 mm²', ['etwa 1,8 Ω', 'etwa 0,18 Ω', 'etwa 18 Ω', 'etwa 0,018 Ω'], [
        '', 'Eine Kommastelle zu weit links. 0,0179 · 100 = 1,79.', 'Eine Kommastelle zu weit rechts. 0,0179 · 100 = 1,79.', 'Das ist nur ρ. Du musst noch mit 100 m multiplizieren.',
      ], p.p2),
    ],
    tipps: () => ['R = ρ · l : A. A steht unten.', 'G = 1 : R.', 'b) ' + RHO_CU + ' · 100 : 1: Komma zwei Stellen nach rechts.'],
    loesung: () => ['a) Grosser Querschnitt: kleiner Widerstand, grosser Leitwert.', `b) ${eq('R = ' + RHO_CU + ' Ω · mm²/m · 100 m : 1 mm² = 1,79 Ω ≈ 1,8 Ω')}`],
    erklaerung: () => {
      const q = (e?: string) => () => B.zweiQuerschnitte({ r: 60, name: 'grosser Querschnitt', unter: 'R klein, G gross' }, { r: 25, name: 'kleiner Querschnitt', unter: 'R gross, G klein' }, { punkte: 24, ergebnis: e });
      const d = (e?: string) => () => B.draht({ mat: 'Cu', l: 'l = 100 m', d: 'A = 1 mm²', ergebnis: e });
      return E(
        [gg('zwei gleich lange Kupferleiter, 100 m Draht mit 1 mm²', 'a) Vergleich R und G, b) R geschätzt'), () => B.zweiQuerschnitte({ r: 60, name: 'grosser Querschnitt' }, { r: 25, name: 'kleiner Querschnitt' })],
        ['a) Mehr Fläche ist wie eine breitere Strasse. Der gleiche Strom hat mehr Platz. Darum ist der Widerstand kleiner.', q()],
        ['Der Leitwert ist der Kehrwert: G = 1 : R. Kleiner Widerstand heisst grosser Leitwert.', q('grosser Querschnitt: R klein, G gross')],
        ['b) Formel: R = ρ · l : A. Bei A = 1 mm² fällt das Teilen weg.', d()],
        ['Im Kopf: ' + RHO_CU + ' · 100. Mal 100 heisst: Komma zwei Stellen nach rechts. Das gibt 1,79.', d('R = 0,0179 · 100 : 1 = 1,79 Ω ≈ 1,8 Ω')],
        ['Merkwert für Prüfungen: 100 m Kupfer mit 1 mm² haben knapp 2 Ω. Damit kannst du jedes Resultat prüfen.', d('100 m Cu, 1 mm² ≈ 1,8 Ω')],
      );
    },
  }),

  // ================= Farbcode =================

  task({
    id: 'g18', karte: 'farbcode', stufe: 2, familie: 'bild', src: QN,
    title: 'Farbcode lesen',
    gen: erst({ a: 1, b: 5, mi: 3, ti: 2 }, () => ({ a: pick([1, 2, 3, 4, 5, 6, 8]), b: pick([0, 2, 5, 7, 8]), mi: pick([0, 1, 2, 3, 4, 5]), ti: pick([0, 1, 2, 3]) })),
    draw: (p) => B.ringe([ZIFFER[p.a], ZIFFER[p.b], MULT[p.mi].f, TOLS[p.ti].f]),
    text: () => 'Lies den Widerstand im Bild ab. a) Wie gross ist R? b) Wie gross ist die Toleranz? c) Wie klein darf der Widerstand höchstens sein (Kleinstwert)?',
    asks: (p) => {
      const R = (10 * p.a + p.b) * MULT[p.mi].x, t = TOLS[p.ti].p;
      return [
        { k: 'a) R', unit: 'Ω', v: R },
        { kind: 'choice', k: 'b) Toleranz', opts: ['± 1 %', '± 2 %', '± 5 %', '± 10 %'], a: p.ti, why: ['Braun als 4. Ring heisst ± 1 %.', 'Rot als 4. Ring heisst ± 2 %.', 'Gold als 4. Ring heisst ± 5 %.', 'Silber als 4. Ring heisst ± 10 %.'].map((x, i) => (i === p.ti ? undefined : x)) },
        { k: 'c) R_min', unit: 'Ω', v: R * (1 - t / 100) },
      ];
    },
    fehler: (p) => {
      const R = (10 * p.a + p.b) * MULT[p.mi].x, t = TOLS[p.ti].p, M = MULT[p.mi].x;
      const out = [{ ask: 2, v: R * (1 + t / 100), msg: 'Das ist der Grösstwert. Der Kleinstwert ist R minus die Toleranz.' }];
      if (M === 1 || M >= 100) out.unshift({ ask: 0, v: 100 * p.a + 10 * p.b + Math.log10(M), msg: 'Der 3. Ring ist keine Ziffer. Er sagt, wie viele Nullen angehängt werden (Multiplikator).' });
      return out;
    },
    tipps: () => ['Lies von links: Gold oder Silber steht immer rechts.', 'Ring 1 und 2: Ziffern. Ring 3: Anzahl Nullen. Ring 4: Toleranz.', 'R_min = R · (1 − Toleranz).'],
    loesung: (p) => {
      const M = MULT[p.mi], R = (10 * p.a + p.b) * M.x, t = TOLS[p.ti].p;
      return [
        `a) ${ZIFFER[p.a]} = ${p.a}, ${ZIFFER[p.b]} = ${p.b}, ${M.f} = ${M.t}: ${eq('R = ' + (10 * p.a + p.b) + ' ' + M.t + ' = ' + fmt(R) + ' Ω = ' + ohm(R))}`,
        `b) ${TOLS[p.ti].f} = ± ${t} %`,
        `c) ${eq('R_min = ' + fmt(R) + ' Ω · (1 − 0,' + String(t).padStart(2, '0') + ') = ' + fmt(R * (1 - t / 100)) + ' Ω')}`,
      ];
    },
    erklaerung: (p) => {
      const M = MULT[p.mi], R = (10 * p.a + p.b) * M.x, t = TOLS[p.ti].p;
      const far = [ZIFFER[p.a], ZIFFER[p.b], M.f, TOLS[p.ti].f];
      const deute = [String(p.a), String(p.b), M.t, `± ${t} %`];
      const b = (st: number, e?: string, h?: number) => () => B.ringe(far, { stufe: st, deute, ergebnis: e, hervor: h });
      return E(
        [gg(`Farben ${far.join(' – ')}`, 'R, Toleranz, Kleinstwert'), b(0)],
        ['Leserichtung: Der Ring in Gold, Silber oder mit grösserem Abstand steht rechts. Du liest von links nach rechts. ' + CODE, b(0)],
        [`Ring 1 ist die 1. Ziffer: ${ZIFFER[p.a]} = ${p.a}.`, b(1, undefined, 0)],
        [`Ring 2 ist die 2. Ziffer: ${ZIFFER[p.b]} = ${p.b}. Zusammen: ${10 * p.a + p.b}.`, b(2, undefined, 1)],
        [`Ring 3 ist der Multiplikator, also die Anzahl Nullen: ${M.f} = ${M.t}. ${M.x < 1 ? 'Gold heisst: durch 10 teilen.' : ''}`, b(3, undefined, 2)],
        [`R = ${10 * p.a + p.b} ${M.t} = ${fmt(R)} Ω = ${ohm(R)}`, b(3, `R = ${ohm(R)}`)],
        [`Ring 4 ist die Toleranz: ${TOLS[p.ti].f} = ± ${t} %. Der echte Wert darf um ${t} % abweichen.`, b(4, `R = ${ohm(R)} ± ${t} %`, 3)],
        [`Kleinstwert: R_min = ${fmt(R)} Ω · (1 − ${t} : 100) = ${fmt(R * (1 - t / 100))} Ω. Grösstwert: ${fmt(R * (1 + t / 100))} Ω.`, b(4, `${fmt(R * (1 - t / 100))} Ω ≤ R ≤ ${fmt(R * (1 + t / 100))} Ω`)],
      );
    },
  }),

  task({
    id: 'g19', karte: 'farbcode', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Welche Farbringe hat der Widerstand?',
    gen: () => {
      const a = pick([1, 2, 3, 4, 5, 6, 8]);
      const b = pick([0, 2, 5, 7, 8].filter((x) => x !== a));
      return { a, b, mi: pick([2, 3, 4, 5]), p1: pos() };
    },
    draw: () => B.ringe(['?', '?', '?', '?'], { titel: 'Widerstand: Farben gesucht' }),
    text: (p) => `Du brauchst einen Widerstand mit ${ohm((10 * p.a + p.b) * MULT[p.mi].x)} ± 5 %. Welche Farbringe hat er?`,
    asks: (p) => {
      const R = (10 * p.a + p.b) * MULT[p.mi].x;
      const z = (x: number) => ZIFFER[x];
      const o = (a: number, b: number, mi: number) => `${z(a)} – ${z(b)} – ${MULT[mi].f} – Gold`;
      return [wahl('Farbringe', [o(p.a, p.b, p.mi), o(p.a, p.b, p.mi + 1 > 5 ? p.mi - 2 : p.mi + 1), o(p.a, p.b, p.mi - 1), o(p.b, p.a, p.mi)], [
        '', `Das wären ${ohm((10 * p.a + p.b) * MULT[p.mi + 1 > 5 ? p.mi - 2 : p.mi + 1].x)}. Zähle die Nullen nach den zwei Ziffern.`, `Das wären ${ohm((10 * p.a + p.b) * MULT[p.mi - 1].x)}, eine Null zu wenig.`, `Ziffern vertauscht: Das wären ${ohm((10 * p.b + p.a) * MULT[p.mi].x)}, nicht ${ohm(R)}.`,
      ], p.p1)];
    },
    tipps: () => ['Schreib den Wert in Ω ohne Vorsatz (k, M).', 'Die ersten zwei Ziffern geben Ring 1 und 2. Die restlichen Nullen zählen für Ring 3.', '± 5 % ist Gold.'],
    loesung: (p) => {
      const R = (10 * p.a + p.b) * MULT[p.mi].x, n = MULT[p.mi].x;
      return [`${ohm(R)} = ${fmt(R)} Ω = ${10 * p.a + p.b} · ${fmt(n)}. Ring 1: ${p.a} = ${ZIFFER[p.a]}, Ring 2: ${p.b} = ${ZIFFER[p.b]}, Ring 3: ${MULT[p.mi].t} = ${MULT[p.mi].f}, Ring 4: ± 5 % = Gold.`];
    },
    erklaerung: (p) => {
      const R = (10 * p.a + p.b) * MULT[p.mi].x, M = MULT[p.mi];
      const far = [ZIFFER[p.a], ZIFFER[p.b], M.f, 'Gold'];
      const deute = [String(p.a), String(p.b), M.t, '± 5 %'];
      const zeig = (k: number) => far.map((f, i) => (i < k ? f : '?'));
      const b = (k: number, e?: string) => () => B.ringe(zeig(k), { stufe: k, deute, ergebnis: e, hervor: k > 0 ? k - 1 : undefined });
      return E(
        [gg(`R = ${ohm(R)} ± 5 %`, 'die vier Farben'), b(0)],
        [`Schreib den Wert ganz in Ω: ${ohm(R)} = ${fmt(R)} Ω.`, b(0)],
        [`Die ersten zwei Ziffern: ${p.a} und ${p.b}. ${CODE}`, b(0)],
        [`Ring 1: ${p.a} = ${ZIFFER[p.a]}.`, b(1)],
        [`Ring 2: ${p.b} = ${ZIFFER[p.b]}.`, b(2)],
        [`Was nach ${10 * p.a + p.b} noch fehlt: ${fmt(R)} = ${10 * p.a + p.b} ${M.t}. Ring 3: ${M.f}.`, b(3)],
        ['Ring 4: ± 5 % ist Gold.', b(4, far.join(' – '))],
        [`Kontrolle: Rückwärts lesen gibt ${10 * p.a + p.b} ${M.t} = ${ohm(R)}. Stimmt.`, b(4, `${far.join(' – ')} = ${ohm(R)} ± 5 %`)],
      );
    },
  }),

  task({
    id: 'g20', karte: 'farbcode', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: Tim liest den Farbcode',
    gen: () => ({ a: pick([1, 2, 3, 4, 5, 6]), b: pick([0, 2, 5, 7]), mi: pick([3, 4, 5]), p1: pos() }),
    draw: (p) => B.ringe([ZIFFER[p.a], ZIFFER[p.b], MULT[p.mi].f, 'Gold']),
    text: (p) => `Tim liest diesen Widerstand als «${100 * p.a + 10 * p.b + (p.mi - 1)} Ω». a) Was hat er falsch gemacht? b) Wie gross ist R wirklich?`,
    asks: (p) => [
      wahl('a) Fehler', ['Er liest den 3. Ring als Ziffer statt als Multiplikator', 'Er hat von der falschen Seite gelesen', 'Er hat Gold als erste Ziffer gelesen', 'Er hat die Farben der Ziffern verwechselt'], [
        '', 'Gold steht rechts, die Leserichtung stimmt.', 'Gold ist die Toleranz, keine Ziffer. Tim hat Gold gar nicht verwendet.', 'Die ersten zwei Ziffern stimmen.',
      ], p.p1),
      { k: 'b) R', unit: 'Ω', v: (10 * p.a + p.b) * MULT[p.mi].x },
    ],
    fehler: (p) => [{ ask: 1, v: 100 * p.a + 10 * p.b + (p.mi - 1), msg: 'Das ist Tims Wert. Der 3. Ring sagt, wie viele Nullen angehängt werden.' }],
    tipps: () => ['Bei 4 Ringen gibt es nur zwei Ziffern.', 'Ring 3 = Anzahl Nullen.', 'R = (zwei Ziffern) · Multiplikator.'],
    loesung: (p) => [`a) Bei vier Ringen sind nur Ring 1 und 2 Ziffern. Ring 3 (${MULT[p.mi].f}) heisst ${MULT[p.mi].t}.`, `b) ${eq('R = ' + (10 * p.a + p.b) + ' ' + MULT[p.mi].t + ' = ' + fmt((10 * p.a + p.b) * MULT[p.mi].x) + ' Ω = ' + ohm((10 * p.a + p.b) * MULT[p.mi].x))}`],
    erklaerung: (p) => {
      const M = MULT[p.mi], R = (10 * p.a + p.b) * M.x;
      const far = [ZIFFER[p.a], ZIFFER[p.b], M.f, 'Gold'];
      const deute = [String(p.a), String(p.b), M.t, '± 5 %'];
      const b = (st: number, e?: string, h?: number) => () => B.ringe(far, { stufe: st, deute, ergebnis: e, hervor: h });
      return E(
        [gg(`Farben ${far.join(' – ')}, Tims Wert ${100 * p.a + 10 * p.b + (p.mi - 1)} Ω`, 'Fehler, richtiger Wert'), b(0)],
        [`Tim hat drei Ziffern gelesen: ${p.a}, ${p.b} und ${p.mi - 1} (${M.f} = ${p.mi - 1}).`, b(0, undefined, 2)],
        ['Regel bei vier Ringen: Nur Ring 1 und 2 sind Ziffern. Ring 3 sagt, wie viele Nullen dazukommen.', b(2)],
        [`Ring 3 ist ${M.f}: ${M.t}, also ${p.mi - 1} Nullen anhängen.`, b(3, undefined, 2)],
        [`R = ${10 * p.a + p.b} ${M.t} = ${fmt(R)} Ω = ${ohm(R)}`, b(4, `R = ${ohm(R)} (nicht ${100 * p.a + 10 * p.b + (p.mi - 1)} Ω)`)],
        ['Kontrolle: Tims Wert ist viel zu klein. Bei Widerständen mit 5 Ringen gibt es drei Ziffern. Zähle darum immer zuerst die Ringe.', b(4, `R = ${ohm(R)}`)],
      );
    },
  }),

  // ================= Kette: Heizdraht =================

  task({
    id: 'g21', karte: 'dichte', stufe: 3, familie: 'kette', src: KREATIV,
    title: 'Heizdraht: Widerstand, Strom und Stromdichte',
    gen: () => ({ d: pick([0.3, 0.4, 0.5]), l: pick([2, 3, 4, 5]), u: pick([12, 24]) }),
    draw: (p) => B.draht({ mat: 'Ko', l: `l = ${p.l} m`, d: `d = ${fmt(p.d)} mm`, quelle: `an U = ${p.u} V` }),
    text: (p) => `Ein Heizdraht aus Konstantan (ρ = 0,49 Ω · mm²/m) ist ${l('l = ' + p.l + ' m')} lang und hat ${l('d = ' + fmt(p.d) + ' mm')}. Er liegt an ${'U = ' + p.u + ' V'}. Berechne a) den Widerstand R, b) den Strom I und c) die Stromdichte J.`,
    asks: (p) => {
      const A = flaeche(p.d), R = (RHO.Ko * p.l) / A, I = p.u / R;
      return [{ k: 'a) R', unit: 'Ω', v: R }, { k: 'b) I', unit: 'A', v: I, d: 3 }, { k: 'c) J', unit: 'A/mm²', v: I / A }];
    },
    fehler: (p) => {
      const A = flaeche(p.d), R = (RHO.Ko * p.l) / A, I = p.u / R;
      return [
        { ask: 0, v: (RHO.Ko * p.l) / p.d, msg: 'Du hast den Durchmesser eingesetzt. Rechne zuerst A = π · d² : 4.' },
        { ask: 1, v: p.u * R, msg: 'Ohmsches Gesetz: I = U : R, nicht U · R.' },
        { ask: 2, v: I / p.d, msg: 'Teile durch die Fläche A, nicht durch den Durchmesser.' },
      ];
    },
    tipps: () => ['Kette: A → R → I → J.', 'A = π · d² : 4, R = ρ · l : A.', 'I = U : R, J = I : A.'],
    loesung: (p) => {
      const A = flaeche(p.d), R = (RHO.Ko * p.l) / A, I = p.u / R;
      return [
        `${eq('A = π · (' + fmt(p.d) + ' mm)² : 4 = ' + fmt(A, 4) + ' mm²')}`,
        `a) ${eq('R = ρ · ' + l('l') + ' : A = 0,49 Ω · mm²/m · ' + p.l + ' m : ' + fmt(A, 4) + ' mm² = ' + fmt(R) + ' Ω')}`,
        `b) ${eq(m('I') + ' = U : R = ' + p.u + ' V : ' + fmt(R) + ' Ω = ' + m(d3(I) + ' A'))}`,
        `c) ${eq('J = ' + m('I') + ' : A = ' + d3(I) + ' A : ' + fmt(A, 4) + ' mm² = ' + fmt(I / A) + ' A/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const A = flaeche(p.d), R = (RHO.Ko * p.l) / A, I = p.u / R, J = I / A;
      const b = (o: Partial<Parameters<typeof B.draht>[0]> = {}) => () => B.draht({ mat: 'Ko', l: `l = ${p.l} m`, d: `d = ${fmt(p.d)} mm`, quelle: `an U = ${p.u} V`, ...o });
      return E(
        [gg(`l = ${p.l} m, d = ${fmt(p.d)} mm, U = ${p.u} V, ρ = 0,49 Ω · mm²/m`, 'R, I, J'), b()],
        ['Plan wie eine Kette: Fläche A → Widerstand R → Strom I → Stromdichte J. Jedes Resultat brauchst du im nächsten Schritt.', b()],
        [`Glied 1: A = π · (${fmt(p.d)} mm)² : 4 = ${fmt(A, 4)} mm²`, b({ zeigeA: `A = ${fmt(A, 4)} mm²` })],
        [`Glied 2: R = 0,49 Ω · mm²/m · ${p.l} m : ${fmt(A, 4)} mm² = ${fmt(R)} Ω`, b({ zeigeA: `A = ${fmt(A, 4)} mm²`, ergebnis: `R = ${fmt(R)} Ω` })],
        [`Glied 3, ohmsches Gesetz: I = U : R = ${p.u} V : ${fmt(R)} Ω = ${d3(I)} A`, b({ zeigeA: `A = ${fmt(A, 4)} mm²`, I: `I = ${d3(I)} A`, ergebnis: `I = ${d3(I)} A` })],
        [`Glied 4: J = I : A = ${d3(I)} A : ${fmt(A, 4)} mm² = ${fmt(J)} A/mm²`, b({ zeigeA: `A = ${fmt(A, 4)} mm²`, I: `I = ${d3(I)} A`, ergebnis: `J = ${fmt(J)} A/mm²` })],
        ['Kontrolle: Konstantan hat ein viel grösseres ρ als Kupfer (0,49 statt ' + RHO_CU + '). Darum hat schon ein kurzer Draht viel Widerstand und wird heiss. Genau das will man beim Heizdraht.', b({ zeigeA: `A = ${fmt(A, 4)} mm²`, I: `I = ${d3(I)} A`, ergebnis: `R = ${fmt(R)} Ω, I = ${d3(I)} A, J = ${fmt(J)} A/mm²` })],
      );
    },
  }),

  // ================= Abgleich Tabellenbuch und Rechenbuch (g22 bis g34) =================
  ...AUFGABEN_TB,
  ...AUFGABEN_RB,
];
