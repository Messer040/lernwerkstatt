// Aufgaben zum Kapitel Winkelfunktionen (Paket P5, 10.12.2026).
// Quellen: Rechenbuch Metall S. 38–43 und S. 274, Prüfung QN Winkelfunktionen (BBZ BL). Eigene Zahlen, Texte und Bilder.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../../maschinen/hilfe';
import { alsHtml, rechenweg, type Zeile } from '../formelsatz';
import { gg } from '../qn';
import { zeileHtml } from '../weg';
import * as B from './bilder';

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const QN = 'Prüfungsstil QN · eigene Werte';
const NB = ' ';
type X = [string, string];
type Fe = { ask: number; v: number; msg: string };

// ---------- Rechnen in Grad ----------
const PI = Math.PI;
const S = (g: number) => Math.sin((g * PI) / 180);
const K = (g: number) => Math.cos((g * PI) / 180);
const Tn = (g: number) => Math.tan((g * PI) / 180);
const inv = { sin: (v: number) => (Math.asin(v) * 180) / PI, cos: (v: number) => (Math.acos(v) * 180) / PI, tan: (v: number) => (Math.atan(v) * 180) / PI };

/** Wert mit Einheit (geschütztes Leerzeichen). */
const mm = (v: number, d = 2, u = 'mm') => `${fmt(v, d)}${NB}${u}`;
const G = (v: number, d = 2) => `${fmt(v, d)}°`;
const GM = (v: number) => { const m = Math.round(v * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`; };

// ---------- Meldungen ----------
const VERT = 'Sinus und Kosinus vertauscht. Schau vom Winkel aus: gegenüber = Gegenkathete (Sinus), am Winkel = Ankathete (Kosinus).';
const BOGEN = 'Dein Rechner steht auf RAD (Bogenmass). Stelle ihn auf DEG. Probe: sin 30° muss 0,5 geben.';
const BOGENW = 'Das ist der Winkel im Bogenmass. Stelle den Rechner auf DEG, dann kommt der Winkel in Grad.';
const UMST = 'Falsch umgestellt. Steht die gesuchte Seite im Nenner, musst du am Schluss durch die Winkelfunktion teilen.';
const TAN = 'Mit dem Tangens gerechnet. Er verbindet nur die beiden Katheten, nicht die Hypotenuse.';
const inRad = (g: number) => (g * PI) / 180;

// ---------- Lösungsweg ----------
type LZ = Zeile | string;
const fo = (s: string) => eq(alsHtml(s));
const los = (geg: string, ges: string, xs: LZ[]) => [gg(geg, ges), ...xs.map((x) => (typeof x === 'string' ? x : zeileHtml(x)))];
/** Rechenweg wie an der Prüfung, nur die Gleichungen. */
const weg = (xs: LZ[]) => {
  const n = (t: string) => t.replace(/ /g, ' ');
  return rechenweg(xs.filter((x): x is Zeile => typeof x !== 'string').map((z) => ({ ...z, l: n(z.l), r: n(z.r) })), { titel: 'Rechenweg' });
};
const z = (l1: string, r: string, op?: string): Zeile => ({ l: l1, r, op });
const E = (l1: string, r: string): Zeile => ({ l: l1, r, ergebnis: true });

type Fn = 'sin' | 'cos' | 'tan';
const NAME: Record<Fn, string> = { sin: 'Sinus', cos: 'Kosinus', tan: 'Tangens' };
const DEF: Record<Fn, string> = { sin: '[Gegenkathete|Hypotenuse]', cos: '[Ankathete|Hypotenuse]', tan: '[Gegenkathete|Ankathete]' };
const FN: Record<Fn, (g: number) => number> = { sin: S, cos: K, tan: Tn };
const VERHAELTNIS: Record<Fn, string> = { sin: 'Gegenkathete und Hypotenuse', cos: 'Ankathete und Hypotenuse', tan: 'Gegenkathete und Ankathete' };
/** Auswahl sin / cos / tan mit Begründung, warum es die andere Funktion nicht ist. */
const fnWahl = (k: string, o: number[], fn: Fn) =>
  W(k, o, NAME[fn], (Object.keys(NAME) as Fn[]).filter((x) => x !== fn).map((x) => [NAME[x], `${NAME[x]} verbindet ${VERHAELTNIS[x]}. Hier geht es um ${VERHAELTNIS[fn]}.`] as X));

// ---------- Karte «seiten» ----------
type Seite = 'a' | 'b' | 'c';
interface Lage { alpha: number; rot: number; spiegel: boolean }
const lage = (): Lage => ({ alpha: rng(28, 62, 1), rot: pick([0, 25, 70, 115, 160, 200, 250, 290, 330]), spiegel: pick([true, false]) });
const ROLLE: Record<Seite, string> = { a: 'Gegenkathete', b: 'Ankathete', c: 'Hypotenuse' };
const WARUM: Record<Seite, string> = { a: 'Diese Seite liegt dem Winkel α gegenüber. Sie berührt ihn nicht.', b: 'Diese Seite bildet mit der Hypotenuse den Winkel α. Sie liegt also am Winkel.', c: 'Diese Seite liegt dem rechten Winkel gegenüber. Sie ist die längste.' };
const rolleWahl = (k: string, o: number[], s: Seite) => W(k, o, ROLLE[s], (Object.keys(ROLLE) as Seite[]).filter((x) => x !== s).map((x) => [ROLLE[x], WARUM[s]] as X));

/** Welche Funktion verbindet Winkel (α bei A, β bei B) und zwei Seiten? */
const fnVon = (w: 'α' | 'β', p: string): Fn => (p.includes('c') ? ((w === 'α') === p.includes('a') ? 'sin' : 'cos') : 'tan');

const SEITEN: Task[] = [
  task<{ t: Lage; nr: Seite[]; o: number[][] }>({
    id: 'wf1', karte: 'seiten', stufe: 1, familie: 'bild', title: 'Seiten vom Winkel aus benennen', src: RB('38'),
    gen: () => ({ t: lage(), nr: pick<Seite[]>([['a', 'b', 'c'], ['b', 'c', 'a'], ['c', 'a', 'b'], ['b', 'a', 'c'], ['a', 'c', 'b'], ['c', 'b', 'a']]), o: ord(3, 3, 3) }),
    draw: ({ t, nr }) => {
      const n = (x: Seite) => `${nr.indexOf(x) + 1}`;
      return B.dreieck({ ...t, a: n('a'), b: n('b'), c: n('c'), A: 'α', titel: 'Dreieck mit drei nummerierten Seiten' });
    },
    text: () => 'Das Dreieck hat einen rechten Winkel (Viertelkreis mit Punkt). Wie heissen die Seiten 1, 2 und 3, vom Winkel α aus gesehen?',
    asks: (p) => p.nr.map((x, i) => rolleWahl(`Seite ${i + 1}`, p.o[i], x)),
    tipps: () => ['Suche zuerst den rechten Winkel. Die Seite gegenüber ist die Hypotenuse. Die Lage auf dem Blatt spielt keine Rolle.', 'Zeige mit dem Finger auf α. Die Seite, die den Finger nicht berührt, ist die Gegenkathete.', 'Die letzte Seite liegt am Winkel α: die Ankathete.'],
    loesung: ({ nr }) => nr.map((x, i) => `Seite ${i + 1}: <b>${ROLLE[x]}</b>. ${WARUM[x]}`),
  }),
  task<{ t: Lage; s: 'a' | 'b'; w: 'α' | 'β'; fn: Fn; o: number[][] }>({
    id: 'wf2', karte: 'seiten', stufe: 2, familie: 'bild', title: 'Gleiche Seite, anderer Winkel', src: RB('38–39'),
    gen: () => ({ t: lage(), s: pick(['a', 'b']), w: pick(['α', 'β']), fn: pick<Fn>(['sin', 'cos', 'tan']), o: ord(3, 3, 4) }),
    draw: ({ t }) => B.dreieck({ ...t, a: 'a', b: 'b', c: 'c', A: 'α', B: 'β' }),
    text: (p) => `Im Dreieck sind beide spitzen Winkel eingetragen.<br>a) Was ist die Seite ${l(p.s)} vom Winkel α aus? b) Was ist sie vom Winkel β aus? c) Welches Verhältnis ist ${p.fn} ${p.w}?`,
    asks: (p) => {
      const rA: Seite = p.s, rB: Seite = p.s === 'a' ? 'b' : 'a';
      const v: Record<Fn, string> = p.w === 'α' ? { sin: 'a : c', cos: 'b : c', tan: 'a : b' } : { sin: 'b : c', cos: 'a : c', tan: 'b : a' };
      const alle = p.w === 'α' ? ['a : c', 'b : c', 'a : b', 'b : a'] : ['b : c', 'a : c', 'b : a', 'a : b'];
      const was = (t: string) => (t === v.sin ? `sin ${p.w}` : t === v.cos ? `cos ${p.w}` : t === v.tan ? `tan ${p.w}` : `der Kehrwert von tan ${p.w}`);
      const name = (wi: string, r: Seite) => (x: Seite): X => [ROLLE[x], x === 'c' ? 'Die Hypotenuse liegt immer dem rechten Winkel gegenüber. Das ist die Seite c.' : `Von ${wi} aus ist es umgekehrt: Die Seite ${p.s} ${r === 'a' ? 'liegt dem Winkel gegenüber' : 'liegt am Winkel'}.`];
      const rest = (r: Seite) => (['a', 'b', 'c'] as Seite[]).filter((x) => x !== r);
      return [
        W('a) von α aus', p.o[0], ROLLE[rA], rest(rA).map(name('α', rA))),
        W('b) von β aus', p.o[1], ROLLE[rB], rest(rB).map(name('β', rB))),
        W(`c) ${p.fn} ${p.w}`, p.o[2], v[p.fn], alle.filter((x) => x !== v[p.fn]).map((x) => [x, `Das ist ${was(x)}.`] as X)),
      ];
    },
    tipps: (p) => ['Die Hypotenuse bleibt immer gleich. Gegenkathete und Ankathete tauschen, wenn du den anderen Winkel nimmst.', 'Gegenkathete = berührt den Winkel nicht. Ankathete = liegt am Winkel, ist aber nicht die Hypotenuse.', `${NAME[p.fn]} = ${alsHtml(DEF[p.fn])}. Setze die Seiten vom Winkel ${p.w} aus ein.`],
    loesung: (p) => [
      `a) Von α aus ist ${p.s} die <b>${ROLLE[p.s]}</b>.`, `b) Von β aus ist ${p.s} die <b>${p.s === 'a' ? 'Ankathete' : 'Gegenkathete'}</b>.`,
      `c) ${fo(`${p.fn} ${p.w} = ${DEF[p.fn]}`)} = ${p.w === 'α' ? { sin: 'a : c', cos: 'b : c', tan: 'a : b' }[p.fn] : { sin: 'b : c', cos: 'a : c', tan: 'b : a' }[p.fn]}`,
    ],
  }),
  task<{ t: Lage; q: { w: 'α' | 'β'; geg: Seite; ges: Seite }[]; o: number[][] }>({
    id: 'wf3', karte: 'seiten', stufe: 2, familie: 'begruenden', title: 'Sinus, Kosinus oder Tangens?', src: RB('39'),
    gen: () => {
      const paare: [Seite, Seite][] = [['a', 'c'], ['c', 'a'], ['b', 'c'], ['c', 'b'], ['a', 'b'], ['b', 'a']];
      const w1 = pick<'α' | 'β'>(['α', 'β']), p1 = pick(paare), w2 = w1 === 'α' ? 'β' : 'α';
      const p2 = pick(paare.filter((x) => fnVon(w2, x.join('')) !== fnVon(w1, p1.join(''))));
      return { t: lage(), q: [{ w: w1, geg: p1[0], ges: p1[1] }, { w: w2, geg: p2[0], ges: p2[1] }], o: ord(3, 3) };
    },
    draw: ({ t }) => B.dreieck({ ...t, a: 'a', b: 'b', c: 'c', A: 'α', B: 'β' }),
    text: ({ q }) => `Welche Winkelfunktion passt?<br>${q.map((x, i) => `${'ab'[i]}) Gegeben sind ${x.w} und ${l(x.geg)}, gesucht ist ${l(x.ges)}.`).join('<br>')}`,
    asks: ({ q, o }) => q.map((x, i) => fnWahl(`${'ab'[i]}) ${x.w}, ${x.geg} und ${x.ges}`, o[i], fnVon(x.w, x.geg + x.ges))),
    tipps: ({ q }) => ['Schreibe die beiden Seiten auf, um die es geht: die gegebene und die gesuchte. Die dritte Seite kommt nicht vor.', `Bei a): Was ist ${q[0].geg} von ${q[0].w} aus? Was ist ${q[0].ges}?`, 'Gegenkathete und Hypotenuse: Sinus. Ankathete und Hypotenuse: Kosinus. Nur Katheten: Tangens.'],
    loesung: ({ q }) => q.map((x, i) => { const fn = fnVon(x.w, x.geg + x.ges); return `${'ab'[i]}) Von ${x.w} aus sind ${x.geg} und ${x.ges}: ${VERHAELTNIS[fn]}. Also <b>${NAME[fn]}</b>: ${fo(`${fn} ${x.w} = ${DEF[fn]}`)}.`; }),
  }),
];

// ---------- Karte «seite» ----------
const SEITE: Task[] = [
  task<{ t: Lage; c: number; nach: 'a' | 'b'; o: number[] }>({
    id: 'wf4', karte: 'seite', stufe: 1, familie: 'rechnen', title: 'Kathete aus Hypotenuse und Winkel', src: RB('40'),
    gen: () => { const t = lage(); while (Math.abs(t.alpha - 45) < 5) t.alpha = rng(28, 62, 1); return { t, c: rng(60, 240, 5), nach: pick(['a', 'b']), o: ord(3)[0] }; },
    draw: ({ t, c, nach }) => B.dreieck({ ...t, c: `c = ${c} mm`, [nach]: nach, A: `${t.alpha}°`, ges: [nach] }),
    text: ({ t, c, nach }) => `Die Hypotenuse ist ${l(`c = ${mm(c)}`)} lang. Der Winkel α beträgt ${t.alpha}°.<br>a) Welche Winkelfunktion brauchst du für ${l(nach)}? b) Wie lang ist ${l(nach)}?`,
    asks: ({ t, c, nach, o }) => [fnWahl('a) Funktion', o, nach === 'a' ? 'sin' : 'cos'), { k: `b) ${nach}`, unit: 'mm', v: c * (nach === 'a' ? S : K)(t.alpha), d: 2 }],
    fehler: ({ t, c, nach }) => [
      { ask: 1, v: c * (nach === 'a' ? K : S)(t.alpha), msg: VERT },
      { ask: 1, v: c * (nach === 'a' ? Math.sin : Math.cos)(t.alpha), msg: BOGEN },
      { ask: 1, v: c / (nach === 'a' ? S : K)(t.alpha), msg: 'Geteilt statt multipliziert. Eine Kathete muss kürzer sein als die Hypotenuse.' },
      { ask: 1, v: c * Tn(t.alpha), msg: TAN },
    ],
    tipps: ({ nach }) => [`Schau von α aus. Ist ${nach} gegenüber (Gegenkathete) oder am Winkel (Ankathete)?`, `Die Hypotenuse ist gegeben. Also kommt nur Sinus oder Kosinus in Frage.`, `${fo(nach === 'a' ? 'a = c · sin α' : 'b = c · cos α')}. Kontrolle: Die Kathete ist kürzer als c.`],
    loesung: (p) => los(`c = ${mm(p.c)}, α = ${p.t.alpha}°`, `${p.nach} in mm`, w4(p)),
    loesungsbild: (p) => weg(w4(p)),
  }),
  task<{ t: Lage; art: number; s: number; o: number[] }>({
    id: 'wf5', karte: 'seite', stufe: 2, familie: 'umgekehrt', title: 'Gesuchte Seite steht unter dem Bruchstrich', src: RB('39–40'),
    gen: () => { const t = lage(); while (Math.abs(t.alpha - 45) < 5) t.alpha = rng(28, 62, 1); return { t, art: rng(0, 2, 1), s: rng(25, 120, 1), o: ord(3)[0] }; },
    draw: ({ t, art, s }) => { const a = U5[art]; return B.dreieck({ ...t, [a.geg]: `${a.geg} = ${s} mm`, [a.ges]: a.ges, A: `${t.alpha}°`, ges: [a.ges] }); },
    text: ({ t, art, s }) => `Gegeben sind ${l(`${U5[art].geg} = ${mm(s)}`)} und α = ${t.alpha}°.<br>a) Stelle die passende Formel nach ${l(U5[art].ges)} um. b) Berechne ${l(U5[art].ges)}.`,
    asks: ({ t, art, s, o }) => [W('a) umgestellt', o, U5[art].form, U5[art].falsch), { k: `b) ${U5[art].ges}`, unit: 'mm', v: s / FN[U5[art].fn](t.alpha), d: 2 }],
    fehler: ({ t, art, s }) => {
      const a = U5[art];
      return [
        { ask: 1, v: s * FN[a.fn](t.alpha), msg: UMST },
        { ask: 1, v: s / FN[a.fn === 'sin' ? 'cos' : a.fn === 'cos' ? 'sin' : 'sin'](t.alpha), msg: a.fn === 'tan' ? 'Mit dem Sinus gerechnet. Das ergibt die Hypotenuse c, gesucht ist aber die Ankathete b.' : VERT },
        { ask: 1, v: s / { sin: Math.sin, cos: Math.cos, tan: Math.tan }[a.fn](t.alpha), msg: BOGEN },
      ];
    },
    tipps: ({ art }) => [`Um welche zwei Seiten geht es? ${VERHAELTNIS[U5[art].fn]}. Das ist der ${NAME[U5[art].fn]}.`, `Grundform: ${fo(U5[art].grund)}. Zuerst beide Seiten mal ${U5[art].ges}.`, `Dann durch ${U5[art].fn} α teilen: ${fo(U5[art].um)}.`],
    loesung: (p) => los(`${U5[p.art].geg} = ${mm(p.s)}, α = ${p.t.alpha}°`, `${U5[p.art].ges} in mm`, w5(p)),
    loesungsbild: (p) => weg(w5(p)),
  }),
  task<{ w: number; b: number; art: 0 | 1 | 2 | 3 }>({
    id: 'wf6', karte: 'seite', stufe: 3, familie: 'fehler', title: 'Welche Zeile ist falsch?', src: 'Kreativ · Fehler finden',
    gen: () => ({ w: pick([25, 38, 50, 57]), b: rng(40, 120, 5), art: pick([0, 1, 2, 3] as const) }),
    draw: (p) => rechenweg(w6(p).map((x, i) => ({ ...x, nr: `${i + 1}` })), { titel: 'Rechenweg mit einem Fehler' }),
    text: ({ w, b }) => `In einem rechtwinkligen Dreieck liegt die Seite ${l(`b = ${mm(b)}`)} am Winkel α = ${w}°. Gesucht ist die Hypotenuse ${l('c')}. Im Rechenweg steckt genau ein Fehler. Danach wurde mit dem Fehler richtig weitergerechnet.<br>a) In welcher Zeile steckt er? b) Wie lang ist c wirklich?`,
    asks: ({ w, b, art }) => {
      const a = [0, 1, 3, 2][art];
      const why = ['Zeile 1 stimmt: b liegt am Winkel α, also Ankathete durch Hypotenuse.', art === 0 ? 'Zeile 2 ist richtig aus Zeile 1 umgestellt. Der Fehler steckt schon früher.' : 'Zeile 2 stimmt: zuerst mal c, dann durch cos α.', 'In Zeile 3 sind nur die Werte eingesetzt. Das passt zu Zeile 2.', 'Zeile 4 ist aus Zeile 3 richtig ausgerechnet. Der Fehler steckt früher.'];
      return [{ kind: 'choice', k: 'a) Fehler in', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3', 'Zeile 4'], a, why: why.map((x, i) => (i === a ? undefined : x)) }, { k: 'b) c', unit: 'mm', v: b / K(w), d: 2 }];
    },
    fehler: ({ w, b }) => [{ ask: 1, v: b / S(w), msg: VERT }, { ask: 1, v: b * K(w), msg: UMST }, { ask: 1, v: b / Math.cos(w), msg: BOGEN }, { ask: 1, v: b / K(90 - w), msg: `Das ist das Resultat mit ${90 - w}°. Eingesetzt wird α = ${w}°, nicht der andere spitze Winkel.` }],
    tipps: () => ['Prüfe Zeile für Zeile: Stimmt die Funktion? Stimmt das Umstellen? Stimmen die eingesetzten Werte? Stimmt das Ausrechnen?', 'Die Hypotenuse ist immer die längste Seite. Rechne Zeile 4 mit dem Rechner auf DEG nach.', `Richtig ist ${fo('cos α = [b|c]')}, also ${fo('c = [b|cos α]')}.`],
    loesung: ({ w, b, art }) => los(`b = ${mm(b)}, α = ${w}°`, 'c in mm', [
      ['Der Fehler ist in Zeile 1: b ist die Ankathete von α. Also Kosinus, nicht Sinus.', 'Der Fehler ist in Zeile 2: Falsch umgestellt. Aus cos α = b : c folgt c = b : cos α.', 'Der Fehler ist in Zeile 4: Der Rechner stand auf RAD. Darum stimmt die Zahl nicht.', `Der Fehler ist in Zeile 3: Eingesetzt ist ${90 - w}°. Das ist der andere spitze Winkel β. Richtig ist α = ${w}°.`][art],
      z('cos α', '[b|c]', '| · c'), z('c · cos α', 'b', '| : cos α'), z('c', '[b|cos α]'), z('c', `[${mm(b)}|cos ${w}°]`), E('c', mm(b / K(w))),
    ]),
    loesungsbild: ({ w, b }) => B.dreieck({ alpha: w, b: `b = ${b} mm`, c: 'c', A: `${w}°`, ges: ['c'] }),
  }),
];
function w4({ t, c, nach }: { t: Lage; c: number; nach: 'a' | 'b' }): LZ[] {
  const fn = nach === 'a' ? 'sin' : 'cos';
  return [z(`${fn} α`, `${DEF[fn]} = [${nach}|c]`, '| · c'), z(nach, `c · ${fn} α`), z(nach, `${mm(c)} · ${fn} ${t.alpha}°`), E(nach, mm(c * FN[fn](t.alpha)))];
}
const U5: { geg: Seite; ges: Seite; fn: Fn; grund: string; um: string; form: string; falsch: X[] }[] = [
  { geg: 'a', ges: 'c', fn: 'sin', grund: 'sin α = [a|c]', um: 'c = [a|sin α]', form: 'c = a : sin α', falsch: [['c = a · sin α', UMST], ['c = a : cos α', VERT]] },
  { geg: 'b', ges: 'c', fn: 'cos', grund: 'cos α = [b|c]', um: 'c = [b|cos α]', form: 'c = b : cos α', falsch: [['c = b · cos α', UMST], ['c = b : sin α', VERT]] },
  { geg: 'a', ges: 'b', fn: 'tan', grund: 'tan α = [a|b]', um: 'b = [a|tan α]', form: 'b = a : tan α', falsch: [['b = a · tan α', UMST], ['b = a : sin α', 'Das ergibt die Hypotenuse c. Gesucht ist aber die Ankathete b.']] },
];
function w5({ t, art, s }: { t: Lage; art: number; s: number }): LZ[] {
  const a = U5[art];
  return [z(`${a.fn} α`, `[${a.geg}|${a.ges}]`, `| · ${a.ges}`), z(`${a.ges} · ${a.fn} α`, a.geg, `| : ${a.fn} α`), z(a.ges, `[${a.geg}|${a.fn} α]`), z(a.ges, `[${mm(s)}|${a.fn} ${t.alpha}°]`), E(a.ges, mm(s / FN[a.fn](t.alpha)))];
}
/** Rechenweg mit Fehler: 0 = falsche Funktion (Zeile 1), 1 = falsch umgestellt (Zeile 2), 2 = Bogenmass (Zeile 4). */
function w6({ w, b, art }: { w: number; b: number; art: 0 | 1 | 2 | 3 }): Zeile[] {
  const fn = art === 0 ? 'sin' : 'cos', g = art === 3 ? 90 - w : w, v = art === 0 ? b / S(w) : art === 1 ? b * K(w) : art === 2 ? b / Math.cos(w) : b / K(g);
  return [z(`${fn} α`, '[b|c]'), z('c', art === 1 ? 'b · cos α' : `[b|${fn} α]`), z('c', art === 1 ? `${b} mm · cos ${g}°` : `[${b} mm|${fn} ${g}°]`), z('c', `${fmt(v, 2)} mm`)];
}

// ---------- Karte «winkel» ----------
const ZWEI: Record<Fn, [Seite, Seite]> = { sin: ['a', 'c'], cos: ['b', 'c'], tan: ['a', 'b'] };
const WINKEL: Task[] = [
  task<{ t: Lage; fn: Fn; u: number; v: number; o: number[] }>({
    id: 'wf7', karte: 'winkel', stufe: 1, familie: 'rechnen', title: 'Winkel aus zwei Seiten', src: RB('39–40'),
    gen: () => {
      const fn = pick<Fn>(['sin', 'cos', 'tan']), v = rng(50, 160, 2);
      const alpha0 = pick([rng(26, 40, 1), rng(50, 64, 1)]), u = Math.round(v * FN[fn](alpha0));
      return { t: { ...lage(), alpha: inv[fn](u / v) }, fn, u, v, o: ord(3)[0] };
    },
    draw: ({ t, fn, u, v }) => { const [p, q] = ZWEI[fn]; return B.dreieck({ ...t, [p]: `${p} = ${u} mm`, [q]: `${q} = ${v} mm`, A: 'α', ges: ['A'] }); },
    text: ({ fn, u, v }) => { const [p, q] = ZWEI[fn]; return `Gegeben sind ${l(`${p} = ${mm(u)}`)} und ${l(`${q} = ${mm(v)}`)}.<br>a) Welche Winkelfunktion passt? b) Wie gross ist α?`; },
    asks: ({ t, fn, o }) => [fnWahl('a) Funktion', o, fn), { k: 'b) α', unit: '°', v: t.alpha, d: 2, tol: 0.01 }],
    fehler: ({ t, fn, u, v }) => [
      { ask: 1, v: fn === 'tan' ? 90 - t.alpha : inv[fn === 'sin' ? 'cos' : 'sin'](u / v), msg: fn === 'tan' ? 'Zähler und Nenner vertauscht. Das ist der andere Winkel β. Oben steht die Gegenkathete.' : `${VERT} Das ist der andere Winkel β.` },
      { ask: 1, v: inRad(t.alpha), msg: BOGENW },
      { ask: 1, v: u / v, msg: 'Das ist erst der Funktionswert. Für den Winkel brauchst du die Umkehrfunktion (SHIFT).' },
      { ask: 1, v: fn === 'tan' ? inv.sin(u / v) : inv.tan(u / v), msg: `Falsche Funktion. Gegeben sind ${VERHAELTNIS[fn]}.` },
    ],
    tipps: ({ fn }) => ['Welche zwei Seiten sind gegeben? Benenne sie von α aus.', `Es sind ${VERHAELTNIS[fn]}. Also ${NAME[fn]}.`, `Zuerst das Verhältnis rechnen, dann die Umkehrfunktion: SHIFT ${fn}. Auf dem Papier schreibt man ${fn}⁻¹ oder arc${fn}.`],
    loesung: (p) => los(ZWEI[p.fn].map((x, i) => `${x} = ${mm([p.u, p.v][i])}`).join(', '), 'α in Grad', w7(p)),
    loesungsbild: (p) => weg(w7(p)),
  }),
  task<{ g1: number; m1: number; g2: number; m2: number }>({
    id: 'wf8', karte: 'winkel', stufe: 1, familie: 'rechnen', title: 'Grad und Minuten', src: RB('39–40'),
    gen: () => { const m = [15, 18, 24, 27, 30, 36, 42, 45, 48, 54]; return { g1: rng(8, 40, 1), m1: pick(m), g2: rng(41, 80, 1), m2: pick(m) }; },
    text: (p) => `In der Zeichnung stehen Winkel in Grad und Minuten, der Rechner zeigt Dezimalzahlen.<br>a) Schreibe ${p.g1}°${p.m1}′ als Dezimalzahl. b) Der Rechner zeigt ${G(p.g2 + p.m2 / 60)}. Wie viele ganze Grad und wie viele Minuten sind das?`,
    asks: (p) => [{ k: 'a) dezimal', unit: '°', v: p.g1 + p.m1 / 60, d: 2, tol: 0.001 }, { k: 'b) ganze Grad', unit: '°', v: p.g2, d: 0, tol: 0.001 }, { k: 'b) Minuten', unit: '′', v: p.m2, d: 0, tol: 0.01 }],
    fehler: (p) => {
      const de = Math.round((p.m2 / 60) * 100);
      return [
        { ask: 0, v: p.g1 + p.m1 / 100, msg: 'Minuten sind keine Hundertstel. 1° hat 60′, also die Minuten durch 60 teilen.' },
        { ask: 2, v: de, msg: 'Das sind die Nachkommastellen. Minuten = Nachkommateil · 60.' },
        { ask: 2, v: de % 10 === 0 ? de / 10 : de, msg: 'Das sind die Nachkommastellen. Minuten = Nachkommateil · 60.' },
      ];
    },
    tipps: () => ['1 Grad hat 60 Minuten, wie 1 Stunde: 1° = 60′.', 'Von Minuten zu Grad: durch 60. Von Grad zu Minuten: mal 60.', 'Bei b) nur den Teil nach dem Komma mal 60 rechnen. Die ganzen Grad bleiben.'],
    loesung: (p) => [
      `a) ${p.m1}′ : 60 = ${G(p.m1 / 60)}. ${eq(`${p.g1}° + ${G(p.m1 / 60)} = ${G(p.g1 + p.m1 / 60)}`)}`,
      `b) ganze Grad: ${p.g2}°. Nachkommateil: ${eq(`${fmt(p.m2 / 60, 2)} · 60′ = ${p.m2}′`)}`, `Also ${G(p.g2 + p.m2 / 60)} = <b>${p.g2}°${p.m2}′</b>. Viele Rechner haben dafür die Taste ° ′ ″.`,
    ],
  }),
  task<{ c: number; w: number; o: number[] }>({
    id: 'wf9', karte: 'winkel', stufe: 2, familie: 'fehler', title: 'Der Rechner zeigt etwas Falsches', src: 'Kreativ · Fehler finden',
    gen: () => ({ c: rng(120, 400, 20), w: pick([25, 33, 35, 40, 50, 55, 70]), o: ord(4)[0] }),
    draw: ({ w }) => B.rechner(`sin(${w})`, fmt(Math.sin(w), 4).replace('-', '−'), 'R'),
    text: ({ c, w }) => `Ein Blech ist ${l(mm(c))} lang und steht unter ${w}° schräg. Für die Höhe gilt ${fo('h = l · sin α')}. Beim Rechnen von sin ${w}° erscheint diese Anzeige.<br>a) Was ist schiefgelaufen? b) Wie gross ist ${l('h')} richtig?`,
    asks: ({ c, w, o }) => [
      W('a) Ursache', o, 'Der Rechner steht auf Bogenmass', [
        ['Die Umkehrfunktion wurde benutzt', 'Dann stünde sin⁻¹ in der Anzeige. Und für Zahlen über 1 käme eine Fehlermeldung.'],
        ['Es hätte der Kosinus sein müssen', 'h liegt dem Winkel gegenüber. Sinus ist richtig, nur der Winkelmodus nicht.'],
        ['Der Winkel fehlt in Minuten', 'Der Winkel hat keine Minuten. Grad darf man direkt eintippen.'],
      ]),
      { k: 'b) h', unit: 'mm', v: c * S(w), d: 1 },
    ],
    fehler: ({ c, w }) => [{ ask: 1, v: c * Math.sin(w), msg: BOGEN }, { ask: 1, v: c * K(w), msg: VERT }, { ask: 1, v: c / S(w), msg: 'Geteilt statt multipliziert. Die Höhe muss kleiner sein als die Länge des Blechs.' }],
    tipps: () => ['Schau oben links in die Anzeige. Dort steht der Winkelmodus.', 'Probe, die immer geht: sin 30° muss 0,5 geben.', 'D oder DEG = Grad. R oder RAD = Bogenmass. G oder GRA = Gon. In der Werkstatt brauchst du Grad.'],
    loesung: (p) => los(`l = ${mm(p.c)}, α = ${p.w}°`, 'h in mm', w9(p)),
    loesungsbild: ({ w }) => B.rechner(`sin(${w})`, fmt(S(w), 4), 'D'),
  }),
  task<{ st: number; l: number; rf: boolean }>({
    id: 'wf10', karte: 'winkel', stufe: 2, familie: 'rechnen', title: 'Steigung und Neigungswinkel einer Rampe', src: RB('39'),
    gen: () => ({ st: pick([8, 10, 12, 15, 18, 20, 24]), l: pick([4, 5, 6, 8]), rf: pick([true, false]) }),
    draw: ({ st, l: L }) => B.rampe({ h: st, l: 100, lh: 'h', ll: `${L} m`, w: 'α', ges: ['h', 'w'] }),
    text: ({ st, l: L, rf }) => `Eine Rampe für den Stapler hat ${st}${NB}% Steigung. Das heisst: ${st}${NB}m Höhe auf 100${NB}m waagrechte Länge. Die Rampe ist waagrecht gemessen ${l(`${L}${NB}m`)} lang.<br>a) Wie gross ist der Neigungswinkel α? b) Wie hoch ist die Rampe? c) Stimmt es: «${rf ? 'Bei 100 % Steigung beträgt der Winkel 45°' : 'Bei 100 % Steigung steht die Rampe senkrecht'}»?`,
    asks: ({ st, l: L, rf }) => [
      { k: 'a) α', unit: '°', v: inv.tan(st / 100), d: 2 }, { k: 'b) h', unit: 'm', v: (L * st) / 100, d: 2 },
      RF('c) Aussage', rf, rf ? 'Doch: 100 m Höhe auf 100 m Länge. tan α = 1, also α = 45°.' : '100 % heisst 100 m Höhe auf 100 m Länge. tan α = 1, das sind 45°. Senkrecht wäre unendlich viel Steigung.'),
    ],
    fehler: ({ st }) => [{ ask: 0, v: st, msg: 'Prozent sind keine Grad. Rechne tan α = Höhe : waagrechte Länge.' }, { ask: 0, v: inRad(inv.tan(st / 100)), msg: BOGENW }, { ask: 0, v: inv.cos(st / 100), msg: 'Mit dem Kosinus gerechnet. Höhe und waagrechte Länge sind beide Katheten: Tangens.' }, { ask: 0, v: 90 - inv.tan(st / 100), msg: 'Das ist der Winkel oben an der Rampe. Oben im Bruch steht die Höhe.' }],
    tipps: () => ['Steigung = Höhe durch waagrechte Länge. Genau das ist der Tangens des Neigungswinkels.', 'Rechne die Prozente als Dezimalzahl: 12 % = 0,12.', `${fo('tan α = [h|l]')}, dann SHIFT tan. Die Höhe ist ${fo('h = l · tan α')}.`],
    loesung: (p) => los(`Steigung ${p.st}${NB}%, l = ${p.l}${NB}m`, 'α in Grad, h in m', [...w10(p), 'c) 100 % Steigung heisst Höhe = Länge. tan α = 1, also α = 45°.']),
    loesungsbild: (p) => weg(w10(p)),
  }),
  task<{ a: number; c: number; o: number[] }>({
    id: 'wf11', karte: 'winkel', stufe: 2, familie: 'begruenden', title: 'Math ERROR', src: 'Kreativ · Fehler finden',
    gen: () => { const [x, y] = pick([[40, 50], [60, 80], [45, 60], [56, 70], [75, 100], [48, 80], [70, 112]]); return { a: x, c: y, o: ord(4)[0] }; },
    draw: ({ a, c }) => B.rechner(`sin⁻¹(${c}:${a})`, 'Math ERROR', 'D'),
    text: ({ a, c }) => `Eine Leiste ist ${l(mm(c))} lang und liegt schräg. Ihr oberes Ende ist ${l(mm(a))} höher als das untere. Für den Neigungswinkel α erscheint diese Anzeige.<br>a) Warum meldet der Rechner einen Fehler? b) Wie gross ist α?`,
    asks: ({ a, c, o }) => [
      W('a) Grund', o, 'Der Bruch ist verkehrt herum', [
        ['Der Rechner steht auf Bogenmass', 'In der Anzeige steht D für Grad. Und mit Bogenmass käme eine falsche Zahl, kein Fehler.'],
        ['Es braucht hier den Tangens', 'Höhe und schräge Länge sind Gegenkathete und Hypotenuse. Das ist der Sinus.'],
        ['Die Einheit mm wurde vergessen', 'Die Einheit kürzt sich weg. Ein Verhältnis hat keine Einheit.'],
      ]),
      { k: 'b) α', unit: '°', v: inv.sin(a / c), d: 2, tol: 0.01 },
    ],
    fehler: ({ a, c }) => [{ ask: 1, v: inv.cos(a / c), msg: VERT }, { ask: 1, v: inv.tan(a / c), msg: 'Mit dem Tangens gerechnet. Die Leiste ist aber die Hypotenuse, keine Kathete.' }, { ask: 1, v: inRad(inv.sin(a / c)), msg: BOGENW }],
    tipps: () => ['Wie gross ist die Zahl in der Klammer? Grösser oder kleiner als 1?', 'Die Hypotenuse ist die längste Seite. Gegenkathete durch Hypotenuse ist darum immer kleiner als 1.', `${fo('sin α = [h|l]')}: oben die Höhe, unten die Länge der Leiste.`],
    loesung: (p) => los(`h = ${mm(p.a)}, l = ${mm(p.c)}`, 'α in Grad', [`Der Wert ${fmt(p.c / p.a, 3)} ist grösser als 1. Das gibt es bei Sinus und Kosinus nicht. Der Bruch steht verkehrt herum.`, ...w11(p)]),
    loesungsbild: (p) => weg(w11(p)),
  }),
];
function w7({ t, fn, u, v }: { t: Lage; fn: Fn; u: number; v: number }): LZ[] {
  const [p, q] = ZWEI[fn];
  return [z(`${fn} α`, `${DEF[fn]} = [${p}|${q}]`), z(`${fn} α`, `[${mm(u)}|${mm(v)}] = ${fmt(u / v, 4)}`, `| ${fn}⁻¹`), E('α', G(t.alpha)), `In Grad und Minuten: ${GM(t.alpha)}.`];
}
const w9 = ({ c, w }: { c: number; w: number }): LZ[] => [`Oben links steht R: Der Rechner nimmt ${w} als Bogenmass. Umstellen auf D (DEG).`, z('sin α', '[h|l]', '| · l'), z('h', 'l · sin α'), z('h', `${mm(c)} · sin ${w}° = ${mm(c)} · ${fmt(S(w), 4)}`), E('h', mm(c * S(w), 1))];
const w10 = ({ st, l: L }: { st: number; l: number }): LZ[] => [z('tan α', `[h|l] = [${st}${NB}m|100${NB}m] = ${fmt(st / 100, 2)}`, '| tan⁻¹'), E('α', G(inv.tan(st / 100))), z('h', 'l · tan α'), z('h', `${L}${NB}m · ${fmt(st / 100, 2)}`), E('h', mm((L * st) / 100, 2, 'm'))];
const w11 = ({ a, c }: { a: number; c: number }): LZ[] => [z('sin α', '[h|l]'), z('sin α', `[${mm(a)}|${mm(c)}] = ${fmt(a / c, 4)}`, '| sin⁻¹'), E('α', G(inv.sin(a / c)))];

// ---------- Karte «pruefung» ----------
type P12 = { s: number; b: number };
const w12 = ({ s, b }: P12): LZ[] => [z('sin α', '[Gegenkathete|Hypotenuse] = [b|s]'), z('sin α', `[${mm(b, 0, 'm')}|${mm(s, 0, 'm')}] = ${fmt(b / s, 4)}`, '| sin⁻¹'), E('α', G(inv.sin(b / s)))];
type P13 = { A: number; w: number };
const w13 = ({ A, w }: P13): LZ[] => [z('cos β', '[Ankathete|Hypotenuse] = [A|l]', '| · l'), z('l · cos β', 'A', '| : cos β'), z('l', '[A|cos β]'), z('l', `[${mm(A, 2, 'm')}|cos ${w}°]`), E('l', mm(A / K(w), 2, 'm'))];
type P14 = { D: number; q: number; w: number };
const w14 = ({ D, w }: P14): LZ[] => [z('tan α', '[Gegenkathete|Ankathete] = [x|(D : 2)]', '| · (D : 2)'), z('x', '[D|2] · tan α'), z('x', `${mm(D / 2, 0)} · tan ${w}°`), E('x', mm((D / 2) * Tn(w)))];
type P15 = { e: number; L: number; w: number; k: number };
const h15 = (p: P15) => p.e + p.L * S(p.w) - p.k;
const w15 = (p: P15): LZ[] => [z('sin α', '[y|L]', '| · L'), z('y', 'L · sin α'), z('y', `${mm(p.L, 1, 'm')} · sin ${p.w}° = ${mm(p.L * S(p.w), 3, 'm')}`), z('h', 'e + y − k'), z('h', `${mm(p.e, 1, 'm')} + ${mm(p.L * S(p.w), 3, 'm')} − ${mm(p.k, 1, 'm')}`), E('h', mm(h15(p), 2, 'm'))];
type P16 = { u: number; s: number; w: number };
const w16 = (p: P16): LZ[] => {
  const g = 180 - p.w, a = p.s * K(g), b = p.s * S(g);
  return [z('α', `180° − δ = 180° − ${p.w}° = ${g}°`), z('a', `s · cos α = ${mm(p.s, 1, 'm')} · cos ${g}° = ${mm(a, 3, 'm')}`), z('b', `s · sin α = ${mm(p.s, 1, 'm')} · sin ${g}° = ${mm(b, 3, 'm')}`), z('f', `u + a = ${mm(p.u, 1, 'm')} + ${mm(a, 3, 'm')} = ${mm(p.u + a, 3, 'm')}`), z('l', '√[f² + b²]'), E('l', mm(Math.hypot(p.u + a, b), 2, 'm'))];
};
const PRUEFUNG: Task[] = [
  task<P12>({
    id: 'wf12', karte: 'pruefung', stufe: 1, familie: 'rechnen', title: 'Seilbahn: Winkel am Mast', src: QN,
    gen: () => { const b = rng(900, 1800, 10); return { b, s: Math.round(b / S(rng(50, 74, 1)) / 5) * 5 }; },
    draw: B.seilbahn,
    text: ({ s, b }) => `Ein gespanntes Seil ist ${l(`${s}${NB}m`)} lang. Waagrecht liegen die Enden ${l(`${b}${NB}m`)} auseinander.<br>Berechne den Winkel α zwischen der Senkrechten und dem Seil.`,
    asks: ({ s, b }) => [{ k: 'α', unit: '°', v: inv.sin(b / s), d: 2, tol: 0.01 }],
    fehler: ({ s, b }) => [{ ask: 0, v: inv.cos(b / s), msg: 'Das ist der Winkel unten rechts. α liegt oben. Von dort aus ist die waagrechte Strecke die Gegenkathete.' }, { ask: 0, v: inv.tan(b / s), msg: TAN }, { ask: 0, v: inRad(inv.sin(b / s)), msg: BOGENW }],
    tipps: () => ['Schreibe G, A und H an die Seiten. Achtung: α liegt oben, nicht unten.', 'Die waagrechte Strecke liegt α gegenüber. Das Seil liegt dem rechten Winkel gegenüber.', `${fo('sin α = [Gegenkathete|Hypotenuse]')}, dann SHIFT sin.`],
    loesung: (p) => los(`b = ${p.b}${NB}m, s = ${p.s}${NB}m`, 'α in Grad', w12(p)), loesungsbild: (p) => weg(w12(p)),
  }),
  task<P13>({
    id: 'wf13', karte: 'pruefung', stufe: 1, familie: 'umgekehrt', title: 'Wandkran: Länge der Stütze', src: QN,
    gen: () => ({ A: rng(2.2, 4.6, 0.05), w: pick([28, 30, 32, 34, 36, 38]) }),
    draw: (p) => B.schwenkkran(p, { A: mm(p.A, 2, 'm'), w: `${p.w}°` }),
    text: ({ A, w }) => `Der waagrechte Ausleger eines Wandkrans ist ${l(`A = ${mm(A, 2, 'm')}`)} lang. Die schräge Stütze trifft ihn vorne unter β = ${w}°.<br>Berechne die Länge ${l('l')} der Stütze.`,
    asks: ({ A, w }) => [{ k: 'l', unit: 'm', v: A / K(w), d: 2 }],
    fehler: ({ A, w }) => [{ ask: 0, v: A / S(w), msg: VERT }, { ask: 0, v: A * K(w), msg: `${UMST} Die Stütze muss länger sein als der Ausleger.` }, { ask: 0, v: A * Tn(w), msg: 'Das ist der Abstand der beiden Lager an der Wand, nicht die Länge der Stütze.' }, { ask: 0, v: A / Math.cos(w), msg: BOGEN }],
    tipps: () => ['Wo ist der rechte Winkel? Zwischen Säule und Ausleger. Also ist die Stütze die Hypotenuse.', 'Der Ausleger liegt am Winkel β: Ankathete.', `${fo('cos β = [A|l]')} umstellen: ${fo('l = [A|cos β]')}.`],
    loesung: (p) => los(`A = ${mm(p.A, 2, 'm')}, β = ${p.w}°`, 'l in m', w13(p)), loesungsbild: (p) => weg(w13(p)),
  }),
  task<P14>({
    id: 'wf14', karte: 'pruefung', stufe: 2, familie: 'rechnen', title: 'Deckel mit gedrehter Öffnung', src: QN,
    gen: () => { const D = rng(400, 900, 20); return { D, q: Math.round((D * 0.66) / 10) * 10, w: rng(16, 28, 1) }; },
    draw: B.deckel,
    text: ({ D, q, w }) => `Ein quadratischer Deckel (${l(mm(D, 0))}) hat eine quadratische Öffnung (${l(mm(q, 0))}). Die Öffnung sitzt in der Mitte und ist um ${w}° gedreht. Zum Anreissen verlängert man ihre Mittelachse bis zur Oberkante.<br>Berechne das Mass ${l('x')}.`,
    asks: ({ D, w }) => [{ k: 'x', unit: 'mm', v: (D / 2) * Tn(w), d: 2 }],
    fehler: ({ D, q, w }) => [{ ask: 0, v: D * Tn(w), msg: 'Mit der ganzen Deckelbreite gerechnet. Von der Mitte bis zur Kante ist es nur die Hälfte.' }, { ask: 0, v: (q / 2) * Tn(w), msg: 'Mit der Öffnung gerechnet. x liegt an der Oberkante des Deckels, also zählt der halbe Deckel.' }, { ask: 0, v: (D / 2) * S(w), msg: 'Mit dem Sinus gerechnet. Die halbe Deckelhöhe ist aber die Ankathete, nicht die Hypotenuse.' }, { ask: 0, v: (D / 2) * Math.tan(w), msg: BOGEN }],
    tipps: () => ['Suche das rechtwinklige Dreieck: Mitte, Oberkante Mitte, Endpunkt der Achse.', 'Von der Mitte bis zur Oberkante ist es der halbe Deckel. Das ist die Ankathete. x ist die Gegenkathete.', `Zwei Katheten: Tangens. ${fo('x = [D|2] · tan α')}. Das Mass der Öffnung brauchst du nicht.`],
    loesung: (p) => los(`D = ${mm(p.D, 0)}, α = ${p.w}°`, 'x in mm', w14(p)), loesungsbild: (p) => weg(w14(p)),
  }),
  task<P15>({
    id: 'wf15', karte: 'pruefung', stufe: 2, familie: 'kette', title: 'Drehkran: Hubhöhe', src: QN,
    gen: () => ({ e: rng(3.6, 5.2, 0.1), L: rng(9, 13, 0.2), w: rng(52, 70, 1), k: rng(2.4, 3.6, 0.1) }),
    draw: (p) => B.drehkran(p, { e: mm(p.e, 1, 'm'), L: mm(p.L, 1, 'm'), w: `${p.w}°`, k: mm(p.k, 1, 'm') }),
    text: (p) => `Der Ausleger eines Drehkrans ist ${l(mm(p.L, 1, 'm'))} lang und steht unter ${p.w}°. Sein Gelenk liegt ${l(mm(p.e, 1, 'm'))} über dem Boden. Der Haken bleibt ${l(mm(p.k, 1, 'm'))} unter der Spitze.<br>Berechne die Hubhöhe ${l('h')}.`,
    asks: (p) => [{ k: 'h', unit: 'm', v: h15(p), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.e + p.L * K(p.w) - p.k, msg: `${VERT} Der Höhenunterschied liegt dem Winkel gegenüber.` },
      { ask: 0, v: p.L * S(p.w), msg: 'Das ist erst die Höhe vom Gelenk bis zur Spitze. Es fehlen noch Gelenkhöhe und Haken.' },
      { ask: 0, v: p.L * S(p.w) - p.k, msg: 'Die Höhe des Gelenks über dem Boden fehlt noch.' },
      { ask: 0, v: p.e + p.L * S(p.w), msg: 'Das ist die Höhe der Spitze. Der Haken hängt noch tiefer.' },
      { ask: 0, v: p.e + p.L * Math.sin(p.w) - p.k, msg: BOGEN },
    ],
    tipps: () => ['Teile die Höhe auf: Boden bis Gelenk, Gelenk bis Spitze, Spitze bis Haken.', 'Gelenk bis Spitze ist die Gegenkathete y des Winkels. Der Ausleger ist die Hypotenuse.', `${fo('y = L · sin α')}, dann ${fo('h = e + y − k')}.`],
    loesung: (p) => los(`L = ${mm(p.L, 1, 'm')}, α = ${p.w}°, e = ${mm(p.e, 1, 'm')}, k = ${mm(p.k, 1, 'm')}`, 'h in m', w15(p)), loesungsbild: (p) => weg(w15(p)),
  }),
  task<P16>({
    id: 'wf16', karte: 'pruefung', stufe: 3, familie: 'kette', title: 'Länge eines Trägers', src: QN, knobel: true,
    gen: () => ({ u: rng(4, 6, 0.5), s: rng(5, 8, 0.5), w: pick([130, 135, 138, 142, 145]) }),
    draw: (p) => B.traeger(p, { u: mm(p.u, 1, 'm'), s: mm(p.s, 1, 'm'), w: `${p.w}°` }),
    text: (p) => `An einer Wand sind zwei Träger befestigt. Ihre Lager liegen ${l(`u = ${mm(p.u, 1, 'm')}`)} übereinander. Der obere Träger ist ${l(`s = ${mm(p.s, 1, 'm')}`)} lang. Zwischen ihm und der Wand nach unten liegt δ = ${p.w}°.<br>Berechne die Länge ${l('l')} des unteren Trägers.`,
    asks: (p) => [{ k: 'l', unit: 'm', v: Math.hypot(p.u + p.s * K(180 - p.w), p.s * S(180 - p.w)), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: Math.hypot(p.u, p.s), msg: 'Der Lehrsatz des Pythagoras gilt nur im rechtwinkligen Dreieck. Hier ist der Winkel stumpf.' },
      { ask: 0, v: Math.hypot(p.u + p.s * S(180 - p.w), p.s * K(180 - p.w)), msg: VERT },
      { ask: 0, v: Math.sqrt(p.u ** 2 + p.s ** 2 - 2 * p.u * p.s * K(180 - p.w)), msg: 'Mit dem falschen Winkel gerechnet. Im Dreieck liegt der stumpfe Winkel δ, nicht der spitze daneben.' },
      { ask: 0, v: p.u + p.s, msg: 'Einfach addiert. Das gilt nur, wenn beide Strecken in einer Linie liegen.' },
    ],
    tipps: () => ['Verlängere die Wand bis auf die Höhe der Spitze. So entsteht oben ein kleines rechtwinkliges Dreieck.', 'Der Winkel im kleinen Dreieck ist α = 180° − δ. Damit bekommst du a (senkrecht) und b (waagrecht).', `Dann das grosse Dreieck: ${fo('l = √[(u + a)² + b²]')}. Der Kosinussatz geht auch, in einem Schritt.`],
    loesung: (p) => [...los(`u = ${mm(p.u, 1, 'm')}, s = ${mm(p.s, 1, 'm')}, δ = ${p.w}°`, 'l in m', w16(p)), `Kontrolle mit dem Kosinussatz: ${fo('l² = u² + s² − 2 · u · s · cos δ')}. Das ergibt dasselbe.`],
    loesungsbild: (p) => weg(w16(p)),
  }),
];

// ---------- Karte «technik» ----------
type P17 = { xm: number; ym: number; R: number; phi: number };
const P17v = (p: P17) => ({ x1: p.xm + p.R * K(p.phi), y1: p.ym + p.R * S(p.phi), x2: p.xm + p.R * K(p.phi + 120), y2: p.ym + p.R * S(p.phi + 120) });
const w17 = (p: P17): LZ[] => { const v = P17v(p), g = p.phi + 120; return [z('X_1', 'x_M + R · cos φ'), z('X_1', `${p.xm} mm + ${p.R} mm · cos ${p.phi}°`), E('X_1', mm(v.x1)), z('Y_1', 'y_M + R · sin φ'), z('Y_1', `${p.ym} mm + ${p.R} mm · sin ${p.phi}°`), E('Y_1', mm(v.y1)), z('X_2', `${p.xm} mm + ${p.R} mm · cos ${g}°`), E('X_2', mm(v.x2))]; };
type P18 = { L: number; w: number; um: boolean; rf: boolean };
const E18 = (p: P18) => Math.round(p.L * S(p.w) * 100) / 100;
const w18 = (p: P18): LZ[] => p.um
  ? [z('sin α', '[E|L]'), z('sin α', `[${mm(E18(p))}|${mm(p.L)}] = ${fmt(E18(p) / p.L, 4)}`, '| sin⁻¹'), E('α', G(inv.sin(E18(p) / p.L)))]
  : [z('sin α', '[E|L]', '| · L'), z('E', 'L · sin α'), z('E', `${mm(p.L)} · sin ${fmt(p.w, 1)}°`), E('E', mm(p.L * S(p.w), 3))];
const b19 = (p: B.Schwalbe) => p.w + (2 * (p.h - p.n)) / Tn(p.alpha);
const x19 = (p: B.Schwalbe) => b19(p) - p.d / Tn(p.alpha / 2) - p.d;
const w19 = (p: B.Schwalbe): LZ[] => [z('b', 'w + 2 · [h − n|tan α]'), z('b', `${p.w} mm + 2 · [${p.h - p.n} mm|tan ${p.alpha}°]`), E('b', mm(b19(p))), z('m', `[d : 2|tan (α : 2)] = [${fmt(p.d / 2)} mm|tan ${fmt(p.alpha / 2)}°] = ${mm(p.d / 2 / Tn(p.alpha / 2), 3)}`), z('x', 'b − 2 · m − d'), E('x', mm(x19(p)))];
type P20 = { D: number; d: number; l: number };
const w20 = (p: P20): LZ[] => [z('tan (α : 2)', '[D − d|2 · l]'), z('tan (α : 2)', `[${mm(p.D)} − ${mm(p.d)}|2 · ${mm(p.l)}] = ${fmt((p.D - p.d) / (2 * p.l), 4)}`, '| tan⁻¹'), z('α : 2', G(inv.tan((p.D - p.d) / (2 * p.l)))), E('α', G(2 * inv.tan((p.D - p.d) / (2 * p.l))))];
type P21 = { z: number; mn: number; beta: number; o: number[] };
const w21 = (p: P21): LZ[] => [z('m_t', '[m_n|cos β]'), z('m_t', `[${mm(p.mn)}|cos ${p.beta}°]`), E('m_t', mm(p.mn / K(p.beta), 3)), z('d', 'm_t · z = [m_n · z|cos β]'), z('d', `[${mm(p.mn)} · ${p.z}|cos ${p.beta}°]`), E('d', mm((p.z * p.mn) / K(p.beta)))];
type P22 = { F: number; w: number; rf: boolean };
const w22 = (p: P22): LZ[] => [z('F_x', 'F · cos α'), z('F_x', `${mm(p.F, 0, 'N')} · cos ${p.w}°`), E('F_x', mm(p.F * K(p.w), 0, 'N')), z('F_y', 'F · sin α'), z('F_y', `${mm(p.F, 0, 'N')} · sin ${p.w}°`), E('F_y', mm(p.F * S(p.w), 0, 'N'))];
const TECHNIK: Task[] = [
  task<P17>({
    id: 'wf17', karte: 'technik', stufe: 3, familie: 'rechnen', title: 'Lochkreis: Koordinaten für die NC-Maschine', src: RB('40'),
    gen: () => ({ xm: pick([70, 75, 80, 90]), ym: pick([55, 60, 65]), R: pick([36, 40, 42, 45]), phi: pick([15, 18, 20, 22, 25]) }),
    draw: B.lochkreis,
    text: (p) => `Drei Bohrungen liegen gleichmässig verteilt auf einem Lochkreis mit ${l(`R = ${mm(p.R)}`)}. Seine Mitte liegt bei ${l(`x_M = ${mm(p.xm)}`)} und ${l(`y_M = ${mm(p.ym)}`)}, vom Nullpunkt unten links aus. Die Bohrung P_1 liegt unter φ = ${p.phi}° zur X-Achse.<br>Berechne a) X_1, b) Y_1 und c) X_2.`,
    asks: (p) => { const v = P17v(p); return [{ k: 'a) X_1', unit: 'mm', v: v.x1, d: 2, tol: 0.004 }, { k: 'b) Y_1', unit: 'mm', v: v.y1, d: 2, tol: 0.004 }, { k: 'c) X_2', unit: 'mm', v: v.x2, d: 2, tol: 0.006 }]; },
    fehler: (p) => [
      { ask: 0, v: p.xm + p.R * S(p.phi), msg: 'Sinus und Kosinus vertauscht. X liegt am Winkel φ: Kosinus.' }, { ask: 1, v: p.ym + p.R * K(p.phi), msg: 'Sinus und Kosinus vertauscht. Y liegt dem Winkel φ gegenüber: Sinus.' },
      { ask: 0, v: p.R * K(p.phi), msg: 'Das ist nur der Abstand von der Mitte. Der Nullpunkt liegt unten links: x_M noch dazu.' }, { ask: 1, v: p.R * S(p.phi), msg: 'Das ist nur der Abstand von der Mitte. Der Nullpunkt liegt unten links: y_M noch dazu.' },
      { ask: 2, v: p.xm + p.R * K(60 - p.phi), msg: 'Vorzeichen prüfen: P_2 liegt links von der Mitte. Also abziehen.' },
      { ask: 0, v: p.xm + p.R * Math.cos(p.phi), msg: BOGEN }, { ask: 1, v: p.ym + p.R * Math.sin(p.phi), msg: BOGEN },
    ],
    tipps: (p) => ['Zeichne von der Mitte zu P_1 ein rechtwinkliges Dreieck. R ist die Hypotenuse.', `Waagrecht: R · cos φ. Senkrecht: R · sin φ. Dann die Mitte (x_M, y_M) dazuzählen.`, `P_2 liegt 120° weiter, also unter ${p.phi + 120}°. Der Rechner gibt cos ${p.phi + 120}° negativ an. Das passt: P_2 liegt links.`],
    loesung: (p) => [...los(`R = ${mm(p.R)}, φ = ${p.phi}°, x_M = ${mm(p.xm)}, y_M = ${mm(p.ym)}`, 'X_1, Y_1 und X_2 in mm', w17(p)), `Der Vollständigkeit halber: Y_2 = ${mm(P17v(p).y2)}.`],
    loesungsbild: (p) => weg(w17(p)),
  }),
  task<P18>({
    id: 'wf18', karte: 'technik', stufe: 2, familie: 'waswaere', title: 'Sinuslineal und Endmasse', src: RB('40'),
    gen: () => ({ L: 100, w: rng(11, 29, 0.5), um: pick([true, false]), rf: pick([true, false]) }),
    draw: (p) => B.sinuslineal(p, { L: `L = ${p.L}`, w: p.um ? 'α' : G(p.w, 1), E: p.um ? fmt(E18(p), 2) : 'E', ges: p.um ? 'w' : 'E' }),
    text: (p) => `Mit dem Sinuslineal prüft man Winkel. Die Zylinder haben den Abstand ${l(`L = ${mm(p.L)}`)}. ${p.um ? `Die Oberseite des Werkstücks liegt genau waagrecht, wenn unter dem rechten Zylinder Endmasse von ${l(`E = ${mm(E18(p))}`)} liegen.<br>a) Wie gross ist der Winkel α?` : `Das Werkstück soll ${G(p.w, 1)} haben.<br>a) Wie hoch muss der Endmassstapel ${l('E')} sein?`} b) Stimmt es: «${p.rf ? 'Mit einem doppelt so langen Sinuslineal braucht derselbe Winkel ein doppelt so hohes Endmass' : 'Für den doppelten Winkel braucht es genau das doppelte Endmass'}»?`,
    asks: (p) => [p.um ? { k: 'a) α', unit: '°', v: inv.sin(E18(p) / p.L), d: 2, tol: 0.005 } : { k: 'a) E', unit: 'mm', v: p.L * S(p.w), d: 3, tol: 0.002 },
      RF('b) Aussage', p.rf, p.rf ? 'Doch: E = L · sin α. Bleibt α gleich, wächst E im gleichen Mass wie L.' : 'Nein. Der Sinus wächst nicht gleichmässig: sin 60° ist 0,866, sin 30° ist 0,5. Das ist nicht das Doppelte.')],
    fehler: (p) => p.um
      ? [{ ask: 0, v: inv.tan(E18(p) / p.L), msg: 'Mit dem Tangens gerechnet. L liegt schräg auf dem Lineal: Es ist die Hypotenuse.' }, { ask: 0, v: inv.cos(E18(p) / p.L), msg: VERT }, { ask: 0, v: inRad(p.w), msg: BOGENW }]
      : [{ ask: 0, v: p.L * Tn(p.w), msg: 'Mit dem Tangens gerechnet. L liegt schräg auf dem Lineal: Es ist die Hypotenuse.' }, { ask: 0, v: p.L * K(p.w), msg: VERT }, { ask: 0, v: p.L * Math.sin(p.w), msg: BOGEN }],
    tipps: () => ['Die Verbindung der Zylindermitten ist die schräge Seite. Das ist die Hypotenuse L.', 'Das Endmass hebt den rechten Zylinder. E liegt dem Winkel gegenüber.', `${fo('sin α = [E|L]')}. Daher der Name Sinuslineal.`],
    loesung: (p) => [...los(p.um ? `E = ${mm(E18(p))}, L = ${mm(p.L)}` : `α = ${G(p.w, 1)}, L = ${mm(p.L)}`, p.um ? 'α in Grad' : 'E in mm', w18(p)), p.rf ? 'b) Richtig: E und L sind proportional.' : 'b) Falsch: E wächst mit dem Sinus, nicht gleichmässig mit dem Winkel.'],
    loesungsbild: (p) => weg(w18(p)),
  }),
  task<B.Schwalbe>({
    id: 'wf19', karte: 'technik', stufe: 3, familie: 'kette', title: 'Schwalbenschwanz mit Prüfzylindern messen', src: RB('274'), knobel: true,
    gen: () => { for (;;) { const p = { w: rng(28, 44, 2), h: rng(18, 24, 1), n: pick([2, 3]), d: pick([8, 10]), alpha: pick([55, 60]) }; const x = x19(p); if (x > 13 && x < b19(p) * 0.55) return p; } },
    draw: (p) => B.schwalbe(p),
    text: (p) => `Die schrägen Flächen einer Schwalbenschwanzführung misst man über zwei Prüfzylinder mit ${l(`d = ${mm(p.d)}`)}. Öffnung ${l(`w = ${mm(p.w)}`)}, Tiefe ${l(`h = ${mm(p.h)}`)}, senkrechter Absatz ${l(`n = ${mm(p.n)}`)}, Flankenwinkel α = ${p.alpha}°. Die Ecken unten gelten als spitz.<br>Berechne a) die Breite ${l('b')} und b) das Kontrollmass ${l('x')}.`,
    asks: (p) => [{ k: 'a) b', unit: 'mm', v: b19(p), d: 2, tol: 0.005 }, { k: 'b) x', unit: 'mm', v: x19(p), d: 2, tol: 0.01 }],
    fehler: (p) => {
      const b = b19(p);
      return [
        { ask: 0, v: p.w + (p.h - p.n) / Tn(p.alpha), msg: 'Nur eine Seite gerechnet. Die Führung wird links und rechts breiter.' }, { ask: 0, v: p.w + 2 * (p.h - p.n) * Tn(p.alpha), msg: 'Falsch umgestellt. Die Höhe ist die Gegenkathete, also durch tan α teilen.' }, { ask: 0, v: p.w + (2 * p.h) / Tn(p.alpha), msg: 'Der senkrechte Absatz n ist nicht schräg. Rechne mit h − n.' },
        { ask: 1, v: b - p.d / Tn(p.alpha) - p.d, msg: 'Der Zylinder berührt Boden und Flanke. Seine Mitte liegt auf der Winkelhalbierenden. Rechne mit α : 2.' }, { ask: 1, v: b - p.d / Tn(p.alpha / 2), msg: 'Das ist der Abstand der Zylindermitten. Bis zur Innenseite fehlt auf jeder Seite noch ein Radius.' }, { ask: 1, v: b - 2 * p.d, msg: 'Die Zylinder berühren die spitze Ecke nicht. Zwischen Ecke und Zylindermitte liegt das Mass m.' },
      ];
    },
    tipps: () => ['Für b: Ein rechtwinkliges Dreieck an der Flanke. Gegenkathete ist h − n, gesucht ist die Ankathete.', 'Für x: Die Zylindermitte liegt auf der Winkelhalbierenden. Dreieck aus Ecke, Berührpunkt am Boden und Mitte: Winkel α : 2, Gegenkathete d : 2.', `${fo('m = [d : 2|tan (α : 2)]')} ist der Abstand Ecke bis Zylindermitte. Dann ${fo('x = b − 2 · m − d')}.`],
    loesung: (p) => los(`w = ${mm(p.w)}, h = ${mm(p.h)}, n = ${mm(p.n)}, d = ${mm(p.d)}, α = ${p.alpha}°`, 'b und x in mm', w19(p)), loesungsbild: (p) => weg(w19(p)),
  }),
  task<P20>({
    id: 'wf20', karte: 'technik', stufe: 2, familie: 'rechnen', title: 'Kegelwinkel am Drehteil', src: RB('41'),
    gen: () => { const D = rng(40, 70, 2); return { D, d: D - rng(12, 24, 2), l: rng(45, 85, 5) }; },
    draw: B.drehteil,
    text: (p) => `Ein Drehteil hat einen Kegel von ${l(`D = ${mm(p.D)}`)} auf ${l(`d = ${mm(p.d)}`)}. Der Kegel ist ${l(`l = ${mm(p.l)}`)} lang.<br>Berechne a) den halben Kegelwinkel (Einstellwinkel) und b) den Kegelwinkel α.`,
    asks: (p) => { const a = inv.tan((p.D - p.d) / (2 * p.l)); return [{ k: 'a) α : 2', unit: '°', v: a, d: 2 }, { k: 'b) α', unit: '°', v: 2 * a, d: 2 }]; },
    fehler: (p) => { const a = inv.tan((p.D - p.d) / (2 * p.l)); return [
      { ask: 0, v: inv.tan((p.D - p.d) / p.l), msg: 'Die Differenz der Durchmesser verteilt sich auf beide Seiten. Im Dreieck steht nur die Hälfte: (D − d) : 2.' }, { ask: 0, v: 2 * a, msg: 'Das ist schon der ganze Kegelwinkel α. Bei a) ist der halbe gefragt.' }, { ask: 1, v: a, msg: 'Das ist erst der halbe Winkel. α ist der Winkel zwischen den beiden Mantellinien.' },
      { ask: 0, v: 90 - a, msg: 'Gegenkathete und Ankathete vertauscht. Oben steht der halbe Durchmesserunterschied.' }, { ask: 0, v: inRad(a), msg: BOGENW }, { ask: 1, v: inRad(2 * a), msg: BOGENW },
    ]; },
    tipps: () => ['Zeichne an der oberen Mantellinie ein rechtwinkliges Dreieck: waagrecht die Kegellänge, senkrecht die Höhe.', 'Die Höhe dieses Dreiecks ist (D − d) : 2. Die Kegellänge ist die Ankathete.', `${fo('tan (α : 2) = [D − d|2 · l]')}. Am Schluss mal 2.`],
    loesung: (p) => [...los(`D = ${mm(p.D)}, d = ${mm(p.d)}, l = ${mm(p.l)}`, 'α : 2 und α in Grad', w20(p)), 'Kegelverhältnis, Morse- und Steilkegel: Maschinentechnik › Kegel.'], loesungsbild: (p) => weg(w20(p)),
  }),
  task<P21>({
    id: 'wf21', karte: 'technik', stufe: 2, familie: 'rechnen', title: 'Schrägungswinkel am Zahnrad', src: RB('173'),
    gen: () => ({ z: rng(18, 48, 1), mn: pick([1.5, 2, 2.5, 3, 4]), beta: pick([15, 18, 20, 22, 25, 28]), o: ord(3)[0] }),
    draw: (p) => B.schraegrad(p, `β = ${p.beta}°`),
    text: (p) => `Ein schrägverzahntes Stirnrad hat ${p.z} Zähne, den Normalmodul ${l(`m_n = ${mm(p.mn)}`)} und den Schrägungswinkel β = ${p.beta}°. Der Normalmodul gilt rechtwinklig zum Zahn, der Stirnmodul ${l('m_t')} an der Stirnfläche.<br>a) Wie hängen die beiden zusammen? b) Berechne m_t. c) Berechne den Teilkreisdurchmesser ${l('d')}.`,
    asks: (p) => [W('a) Stirnmodul', p.o, 'm_t = m_n : cos β', [['m_t = m_n · cos β', 'Dann wäre m_t kleiner als m_n. Schräg geschnitten wird die Teilung aber grösser.'], ['m_t = m_n : sin β', 'm_n ist die Ankathete von β, m_t die Hypotenuse. Das ist der Kosinus.']]), { k: 'b) m_t', unit: 'mm', v: p.mn / K(p.beta), d: 3, tol: 0.004 }, { k: 'c) d', unit: 'mm', v: (p.z * p.mn) / K(p.beta), d: 2, tol: 0.004 }],
    fehler: (p) => [{ ask: 1, v: p.mn * K(p.beta), msg: 'm_t muss grösser sein als m_n. Also teilen, nicht multiplizieren.' }, { ask: 1, v: p.mn / S(p.beta), msg: VERT }, { ask: 2, v: p.z * p.mn, msg: 'Das gilt nur für gerade Zähne. Bei schrägen Zähnen zählt der Stirnmodul m_t.' }, { ask: 2, v: p.z * p.mn * K(p.beta), msg: 'm_t muss grösser sein als m_n. Also teilen, nicht multiplizieren.' }],
    tipps: () => ['Stell dir die Teilung als Dreieck vor: m_t liegt an der Stirnfläche, m_n rechtwinklig zum Zahn.', 'm_t ist die längste Seite (Hypotenuse). m_n liegt am Winkel β.', `${fo('m_t = [m_n|cos β]')} und ${fo('d = m_t · z')}.`],
    loesung: (p) => los(`z = ${p.z}, m_n = ${mm(p.mn)}, β = ${p.beta}°`, 'm_t und d in mm', w21(p)), loesungsbild: (p) => weg(w21(p)),
  }),
  task<P22>({
    id: 'wf22', karte: 'technik', stufe: 1, familie: 'waswaere', title: 'Schräge Kraft am Schlitten', src: 'Kreativ · Was wäre wenn',
    gen: () => ({ F: rng(200, 900, 20), w: pick([25, 28, 30, 32, 35, 38]), rf: pick([true, false]) }),
    draw: (p) => B.schraegkraft(p, { F: `F = ${p.F} N`, w: `${p.w}°` }),
    text: (p) => `An einem Schlitten zieht ein Seil mit ${f(`F = ${mm(p.F, 0, 'N')}`)} unter ${p.w}° zur Waagrechten.<br>Wie gross ist a) der waagrechte Anteil ${f('F_x')} und b) der senkrechte Anteil ${f('F_y')}? c) Stimmt es: «${p.rf ? 'Zieht man flacher, wird F_x grösser' : 'Zieht man steiler, wird F_x grösser'}»?`,
    asks: (p) => [{ k: 'a) F_x', unit: 'N', v: p.F * K(p.w), d: 0 }, { k: 'b) F_y', unit: 'N', v: p.F * S(p.w), d: 0 },
      RF('c) Aussage', p.rf, p.rf ? 'Doch: F_x = F · cos α. Je kleiner α, desto grösser der Kosinus.' : 'Nein: F_x = F · cos α. Bei einem grösseren Winkel wird der Kosinus kleiner. Dafür wächst F_y.')],
    fehler: (p) => [{ ask: 0, v: p.F * S(p.w), msg: `${VERT} F_x liegt am Winkel.` }, { ask: 1, v: p.F * K(p.w), msg: `${VERT} F_y liegt dem Winkel gegenüber.` }, { ask: 1, v: p.F - p.F * K(p.w), msg: 'Kräfte in verschiedenen Richtungen darf man nicht einfach abziehen. Rechne F · sin α.' }, { ask: 0, v: p.F * Math.cos(p.w), msg: BOGEN }, { ask: 1, v: p.F * Math.sin(p.w), msg: BOGEN }],
    tipps: () => ['F ist die Hypotenuse. F_x und F_y sind die Katheten.', 'F_x liegt am Winkel: Kosinus. F_y liegt gegenüber: Sinus.', `${fo('F_x = F · cos α')} und ${fo('F_y = F · sin α')}. Kontrolle: F_x² + F_y² = F².`],
    loesung: (p) => [...los(`F = ${mm(p.F, 0, 'N')}, α = ${p.w}°`, 'F_x und F_y in N', w22(p)), `c) ${p.rf ? 'Richtig' : 'Falsch'}. Bei kleinem Winkel ist der Kosinus gross. Flach ziehen bringt mehr nach vorne.`, 'Mehr dazu: Physik › Kräfte zerlegen.'], loesungsbild: (p) => weg(w22(p)),
  }),
];

// ---------- Karte «schief» ----------
const kos = (p: number, q: number, w: number) => Math.sqrt(p * p + q * q - 2 * p * q * K(w));
const kosW = (geg: number, p: number, q: number) => inv.cos((p * p + q * q - geg * geg) / (2 * p * q));
interface Fall { geg: string; ges: string; satz: 0 | 1; form: string; falsch: X[]; grund: string; bild: (p: P23) => B.SchiefOpt }
type P23 = { i: number; a: number; b: number; c: number; al: number; be: number; ga: number; o: number[][] };
const FAELLE: Fall[] = [
  { geg: 'a, b und α', ges: 'β', satz: 0, form: 'sin β = b · sin α : a', falsch: [['sin β = a · sin α : b', 'a und b vertauscht. Die Seite b gehört zu ihrem Winkel β.'], ['cos β = b · cos α : a', 'Der Sinussatz gilt nur mit dem Sinus.']], grund: 'Zwei Seiten und ein Winkel, der einer davon gegenüberliegt.', bild: (p) => ({ ...p, alpha: p.al, la: `${p.a}`, lb: `${p.b}`, wa: `${p.al}°`, wb: 'β', ges: ['β'] }) },
  { geg: 'a, α und β', ges: 'b', satz: 0, form: 'b = a · sin β : sin α', falsch: [['b = a · sin α : sin β', 'Die Winkel sind vertauscht. Im Nenner steht der Winkel zur gegebenen Seite a.'], ['b = a · sin β · sin α', 'Falsch umgestellt. Durch sin α muss man teilen.']], grund: 'Eine Seite und zwei Winkel.', bild: (p) => ({ ...p, alpha: p.al, la: `${p.a}`, lb: 'b', wa: `${p.al}°`, wb: `${p.be}°`, ges: ['b'] }) },
  { geg: 'a, b und c', ges: 'γ', satz: 1, form: 'cos γ = (a² + b² − c²) : (2 · a · b)', falsch: [['cos γ = (a² + c² − b²) : (2 · a · c)', 'Das ist die Formel für β. Abgezogen wird die Seite, die dem Winkel gegenüberliegt.'], ['cos γ = (c² − a² − b²) : (2 · a · b)', 'Die Vorzeichen sind falsch. Das ergibt den Winkel 180° − γ.']], grund: 'Drei Seiten, kein Winkel.', bild: (p) => ({ ...p, alpha: p.al, la: `${p.a}`, lb: `${p.b}`, lc: `${p.c}`, wg: 'γ', ges: ['γ'] }) },
  { geg: 'a, b und γ', ges: 'c', satz: 1, form: 'c² = a² + b² − 2 · a · b · cos γ', falsch: [['c² = a² + b² + 2 · a · b · cos γ', 'Das Vorzeichen ist falsch. Bei einem spitzen Winkel wird c kürzer als mit Pythagoras.'], ['c² = a² + b² − 2 · a · b · sin γ', 'Beim Kosinussatz steht der Kosinus des eingeschlossenen Winkels.']], grund: 'Zwei Seiten und der Winkel dazwischen.', bild: (p) => ({ ...p, alpha: p.al, la: `${p.a}`, lb: `${p.b}`, lc: 'c', wg: `${p.ga}°`, ges: ['c'] }) },
];
type P24 = { h: number; o: number; u: number };
const g24 = (p: P24) => 180 - p.o - p.u;
const x24 = (p: P24) => (p.h * S(p.u)) / S(g24(p)), y24 = (p: P24) => (p.h * S(p.o)) / S(g24(p));
const w24 = (p: P24): LZ[] => [z('γ', `180° − α − β = 180° − ${p.o}° − ${p.u}° = ${g24(p)}°`), z('[x|sin β]', '[h|sin γ]', '| · sin β'), z('x', '[h · sin β|sin γ]'), z('x', `[${mm(p.h)} · sin ${p.u}°|sin ${g24(p)}°]`), E('x', mm(x24(p), 0)), z('l', 'x · sin α'), z('l', `${mm(x24(p), 1)} · sin ${p.o}°`), E('l', mm(x24(p) * S(p.o), 0))];
type P25 = { s: number; i: number; w: number };
const w25 = (p: P25): LZ[] => [z('a²', 's² + i² − 2 · s · i · cos δ'), z('a²', `(${p.s}² + ${p.i}² − 2 · ${p.s} · ${p.i} · cos ${p.w}°) mm²`), z('a²', `${fmt(Math.round(kos(p.s, p.i, p.w) ** 2))} mm²`, '| √'), E('a', mm(kos(p.s, p.i, p.w), 0))];
type P26 = { e: number; f: number; g: number };
const b26 = (p: P26) => kosW(p.f, p.e, p.g);
const w26 = (p: P26): LZ[] => [z('cos β', '[e² + g² − f²|2 · e · g]'), z('cos β', `[(${p.e}² + ${p.g}² − ${p.f}²) mm²|2 · ${p.e} · ${p.g} mm²] = ${fmt(K(b26(p)), 4)}`, '| cos⁻¹'), E('β', G(b26(p))), z('x', `g · cos β = ${p.g} mm · cos ${G(b26(p))}`), E('x', mm(p.g * K(b26(p)))), z('y', `g · sin β = ${p.g} mm · sin ${G(b26(p))}`), E('y', mm(p.g * S(b26(p))))];
type P27 = { a: number; b: number; al: number; o: number[] };
const be27 = (p: P27) => inv.sin((p.b * S(p.al)) / p.a);
const w27 = (p: P27): LZ[] => [z('[a|sin α]', '[b|sin β]'), z('sin β', '[b · sin α|a]'), z('sin β', `[${mm(p.b)} · sin ${p.al}°|${mm(p.a)}] = ${fmt(S(be27(p)), 4)}`, '| sin⁻¹'), z('β_1', G(be27(p))), z('β_2', `180° − β_1 = 180° − ${G(be27(p))}`), E('β_2', G(180 - be27(p)))];
type P28 = { r: number; L: number; w: number };
const be28 = (p: P28) => inv.sin((p.r * S(p.w)) / p.L);
const x28 = (p: P28) => p.r + p.L - p.r * K(p.w) - p.L * K(be28(p));
const w28 = (p: P28): LZ[] => [z('[L|sin φ]', '[r|sin β]'), z('sin β', '[r · sin φ|L]'), z('sin β', `[${mm(p.r)} · sin ${p.w}°|${mm(p.L)}] = ${fmt(S(be28(p)), 4)}`, '| sin⁻¹'), E('β', G(be28(p))), z('x', 'r + L − (r · cos φ + L · cos β)'), z('x', `${p.r + p.L} mm − (${fmt(p.r * K(p.w), 2)} mm + ${fmt(p.L * K(be28(p)), 2)} mm)`), E('x', mm(x28(p), 1))];

const SCHIEF: Task[] = [
  task<P23>({
    id: 'wf23', karte: 'schief', stufe: 1, familie: 'bild', title: 'Sinussatz oder Kosinussatz?', src: RB('42'),
    gen: () => { const al = rng(42, 58, 1), be = rng(62, 76, 1), c = rng(60, 120, 1), ga = 180 - al - be; return { i: rng(0, 3, 1), al, be, ga, c, a: Math.round((c * S(al)) / S(ga)), b: Math.round((c * S(be)) / S(ga)), o: ord(3, 3) }; },
    draw: (p) => B.schief(FAELLE[p.i].bild(p)),
    text: (p) => `Das Dreieck hat keinen rechten Winkel. Masse in mm. Gegeben sind ${FAELLE[p.i].geg}, gesucht ist ${FAELLE[p.i].ges}.<br>a) Welcher Satz führt direkt zum Ziel? b) Welche Formel passt?`,
    asks: (p) => {
      const x = FAELLE[p.i], n = ['Sinussatz', 'Kosinussatz'];
      return [W('a) Satz', p.o[0], n[x.satz], [[n[1 - x.satz], x.satz === 0 ? 'Für den Kosinussatz brauchst du drei Seiten oder zwei Seiten mit dem Winkel dazwischen.' : 'Für den Sinussatz brauchst du eine Seite und den Winkel, der ihr gegenüberliegt. Dieses Paar fehlt hier.'], ['Lehrsatz des Pythagoras', 'Er gilt nur im rechtwinkligen Dreieck.']]), W('b) Formel', p.o[1], x.form, x.falsch)];
    },
    tipps: () => ['Suche ein Paar: eine Seite und den Winkel, der ihr gegenüberliegt. a gehört zu α, b zu β, c zu γ.', 'Ist ein ganzes Paar bekannt, nimm den Sinussatz.', 'Kein Paar bekannt (drei Seiten, oder zwei Seiten mit dem Winkel dazwischen): Kosinussatz.'],
    loesung: (p) => { const x = FAELLE[p.i]; return [`a) Gegeben: ${x.grund} Also der <b>${['Sinussatz', 'Kosinussatz'][x.satz]}</b>.`, x.satz === 0 ? `Sinussatz: ${fo('[a|sin α] = [b|sin β] = [c|sin γ]')}` : `Kosinussatz: ${fo('c² = a² + b² − 2 · a · b · cos γ')}`, `b) ${eq(x.form)}`]; },
  }),
  task<P24>({
    id: 'wf24', karte: 'schief', stufe: 2, familie: 'rechnen', title: 'Ausleger aus zwei Trägern', src: RB('43'),
    gen: () => { for (;;) { const p = { h: rng(900, 1800, 50), o: rng(58, 78, 1), u: rng(48, 68, 1) }; if (Math.abs(p.o - p.u) > 6) return p; } },
    draw: (p) => B.ausleger(p, { h: `${p.h}`, o: `${p.o}°`, u: `${p.u}°` }),
    text: (p) => `Zwei Träger bilden einen Wandausleger. Die Lager an der Wand liegen ${l(`h = ${mm(p.h)}`)} auseinander. Oben misst der Winkel zur Wand α = ${p.o}°, unten β = ${p.u}°. Masse in mm.<br>Berechne a) die Länge ${l('x')} des oberen Trägers und b) die Ausladung ${l('l')}.`,
    asks: (p) => [{ k: 'a) x', unit: 'mm', v: x24(p), d: 0 }, { k: 'b) l', unit: 'mm', v: x24(p) * S(p.o), d: 0 }],
    fehler: (p) => [{ ask: 0, v: y24(p), msg: 'Das ist der untere Träger y. Zu x gehört der Winkel, der x gegenüberliegt: β unten.' }, { ask: 0, v: (p.h * S(p.u)) / S(p.o), msg: 'Im Nenner steht der Winkel, der h gegenüberliegt. Das ist γ vorne: γ = 180° − α − β.' }, { ask: 0, v: (p.h * S(g24(p))) / S(p.u), msg: 'Verkehrt herum umgestellt. x : sin β = h : sin γ.' }, { ask: 1, v: x24(p) * K(p.o), msg: `${VERT} l steht rechtwinklig zur Wand und liegt α gegenüber.` }],
    tipps: () => ['Zuerst der dritte Winkel: Alle drei Winkel geben zusammen 180°.', 'Bilde Paare: h liegt γ gegenüber. x liegt β gegenüber (nicht α).', `${fo('x = [h · sin β|sin γ]')}. Für l ein rechtwinkliges Dreieck: x ist die Hypotenuse, ${fo('l = x · sin α')}.`],
    loesung: (p) => [...los(`h = ${mm(p.h)}, α = ${p.o}°, β = ${p.u}°`, 'x und l in mm', w24(p)), `Der untere Träger ist y = h · sin α : sin γ = ${mm(y24(p), 0)} lang.`], loesungsbild: (p) => weg(w24(p)),
  }),
  task<P25>({
    id: 'wf25', karte: 'schief', stufe: 2, familie: 'rechnen', title: 'Stab im Dachbinder', src: RB('43'),
    gen: () => { const s = rng(2400, 4000, 100); return { s, i: Math.round((s * pick([0.68, 0.7, 0.72, 0.74])) / 50) * 50, w: rng(16, 24, 1) }; },
    draw: (p) => B.fachwerk(p, { s: `${p.s}`, i: `${p.i}`, w: `${p.w}°` }),
    text: (p) => `Im Dachbinder ist der äussere Stab ${l(`s = ${mm(p.s)}`)} lang und der innere ${l(`i = ${mm(p.i)}`)}. Dazwischen liegt der Winkel δ = ${p.w}°. Masse in mm.<br>Wie lang ist der Stab ${l('a')}?`,
    asks: (p) => [{ k: 'a', unit: 'mm', v: kos(p.s, p.i, p.w), d: 0 }],
    fehler: (p) => [{ ask: 0, v: Math.hypot(p.s, p.i), msg: 'Pythagoras gilt hier nicht: Zwischen s und i ist kein rechter Winkel. Der Teil − 2 · s · i · cos δ fehlt.' }, { ask: 0, v: Math.sqrt(p.s ** 2 + p.i ** 2 + 2 * p.s * p.i * K(p.w)), msg: 'Vorzeichen falsch: Es heisst minus 2 · s · i · cos δ.' }, { ask: 0, v: kos(p.s, p.i, p.w) ** 2, msg: 'Das ist erst a². Am Schluss noch die Wurzel ziehen.' }, { ask: 0, v: Math.sqrt(p.s ** 2 + p.i ** 2 - 2 * p.s * p.i * Math.cos(p.w)), msg: BOGEN }, { ask: 0, v: p.s * S(p.w), msg: 'Im Dreieck ist kein rechter Winkel. Der Sinus allein genügt nicht.' }, { ask: 0, v: p.s - p.i, msg: 'Nur die Längen abgezogen. Das gilt nur, wenn der Winkel null ist.' }],
    tipps: () => ['Gegeben sind zwei Seiten und der Winkel dazwischen. Welcher Satz passt?', `Kosinussatz: ${fo('a² = s² + i² − 2 · s · i · cos δ')}.`, 'Tippe alles unter der Wurzel in eine Klammer. Wurzel am Schluss nicht vergessen.'],
    loesung: (p) => los(`s = ${mm(p.s)}, i = ${mm(p.i)}, δ = ${p.w}°`, 'a in mm', w25(p)), loesungsbild: (p) => weg(w25(p)),
  }),
  task<P26>({
    id: 'wf26', karte: 'schief', stufe: 3, familie: 'umgekehrt', title: 'Drei Bohrungen: Winkel und Koordinaten', src: RB('43'), knobel: true,
    gen: () => { for (;;) { const p = { e: rng(80, 110, 2), f: rng(62, 90, 1), g: rng(34, 60, 1) }; const b = b26(p); if (b > 34 && b < 64 && Math.abs(b - 45) > 4 && b26({ e: p.e, f: p.g, g: p.f }) > 20) return p; } },
    draw: B.grundplatte,
    text: (p) => `Auf einer Grundplatte sind nur die Abstände der Bohrungen bekannt: P_3 bis P_2 ${l(`e = ${mm(p.e)}`)}, P_3 bis P_1 ${l(`f = ${mm(p.f)}`)} und P_1 bis P_2 ${l(`g = ${mm(p.g)}`)}. Masse in mm.<br>Berechne a) den Winkel β bei P_2 und die Masse b) ${l('x')} und c) ${l('y')}.`,
    asks: (p) => [{ k: 'a) β', unit: '°', v: b26(p), d: 2, tol: 0.01 }, { k: 'b) x', unit: 'mm', v: p.g * K(b26(p)), d: 2 }, { k: 'c) y', unit: 'mm', v: p.g * S(b26(p)), d: 2 }],
    fehler: (p) => [{ ask: 0, v: b26({ e: p.e, f: p.g, g: p.f }), msg: 'Das ist der Winkel bei P_3. Abgezogen wird die Seite, die dem gesuchten Winkel gegenüberliegt: f.' }, { ask: 0, v: 180 - b26(p), msg: 'Vorzeichen im Zähler verkehrt. Es heisst e² + g² − f².' }, { ask: 0, v: kosW(p.e, p.f, p.g), msg: 'Das ist der Winkel bei P_1. Dem Winkel β liegt die Seite f gegenüber.' }, { ask: 0, v: inRad(b26(p)), msg: BOGENW }, { ask: 1, v: p.g * S(b26(p)), msg: 'Sinus und Kosinus vertauscht. x liegt am Winkel β.' }, { ask: 2, v: p.g * K(b26(p)), msg: 'Sinus und Kosinus vertauscht. y liegt dem Winkel β gegenüber.' }, { ask: 1, v: p.e - p.g * K(b26(p)), msg: 'Das ist der Abstand von P_3 aus. x wird von P_2 aus gemessen.' }],
    tipps: () => ['Drei Seiten sind gegeben, kein Winkel. Also Kosinussatz, umgestellt nach dem Kosinus.', `Dem Winkel β liegt f gegenüber: ${fo('cos β = [e² + g² − f²|2 · e · g]')}.`, `Dann im rechtwinkligen Dreieck mit der Hypotenuse g: ${fo('x = g · cos β')} und ${fo('y = g · sin β')}.`],
    loesung: (p) => los(`e = ${mm(p.e)}, f = ${mm(p.f)}, g = ${mm(p.g)}`, 'β in Grad, x und y in mm', w26(p)), loesungsbild: (p) => weg(w26(p)),
  }),
  task<P27>({
    id: 'wf27', karte: 'schief', stufe: 3, familie: 'fehler', title: 'Die Falle mit dem zweiten Winkel', src: 'Kreativ · Fehler finden', knobel: true,
    gen: () => { for (;;) { const p = { a: rng(50, 90, 1), b: rng(60, 120, 1), al: rng(28, 42, 1), o: ord(3)[0] }; const s = (p.b * S(p.al)) / p.a; if (p.b > p.a * 1.15 && s > 0.6 && s < 0.9 && be27(p) - p.al > 18) return p; } },
    draw: (p) => { const be = 180 - be27(p), ga = 180 - p.al - be; return B.schief({ b: p.b, c: (p.a * S(ga)) / S(p.al), alpha: p.al, la: `${p.a}`, lb: `${p.b}`, wa: `${p.al}°`, wb: 'β', ges: ['β'] }); },
    text: (p) => `Ein dreieckiges Blech hat die Seiten ${l(`a = ${mm(p.a)}`)} und ${l(`b = ${mm(p.b)}`)} und den Winkel α = ${p.al}°. Der Sinussatz ergibt sin β = ${fmt(S(be27(p)), 4)}. Der Rechner macht daraus ${G(be27(p))}. In der Zeichnung (massstäblich) ist β aber deutlich stumpf.<br>a) Warum passt der Rechner nicht? b) Wie gross ist β wirklich?`,
    asks: (p) => [
      W('a) Grund', p.o, 'Zwei Winkel haben denselben Sinus', [['Der Sinussatz gilt nur für spitze Winkel', 'Er gilt in jedem Dreieck, auch mit stumpfem Winkel. Nur die Umkehrfunktion ist nicht eindeutig.'], ['Der Rechner steht auf Bogenmass', 'Dann käme etwa 1 heraus, nicht ein Winkel in Grad. Der Rechner rechnet richtig.']]),
      { k: 'b) β', unit: '°', v: 180 - be27(p), d: 2, tol: 0.006 },
    ],
    fehler: (p) => [{ ask: 1, v: be27(p), msg: 'Das ist der spitze Winkel aus dem Rechner. In der Zeichnung ist β stumpf: 180° − β.' }, { ask: 1, v: 180 - p.al - be27(p), msg: 'Das wäre γ im anderen Dreieck. Gesucht ist der stumpfe Winkel β: 180° minus Rechnerwert.' }, { ask: 1, v: 90 + be27(p), msg: 'Nicht 90° dazuzählen. Der zweite Winkel ist 180° minus Rechnerwert.' }],
    tipps: () => ['Tippe sin 50° und sin 130° ein. Was fällt auf?', 'sin β = sin (180° − β). Der Rechner zeigt immer nur den Winkel unter 90°.', 'Schau in die Zeichnung: spitz oder stumpf? Stumpf: 180° minus Rechnerwert.'],
    loesung: (p) => [...los(`a = ${mm(p.a)}, b = ${mm(p.b)}, α = ${p.al}°`, 'β in Grad', w27(p)), `Probe: sin ${G(180 - be27(p))} = ${fmt(S(be27(p)), 4)}. Gleich gross. Beide Dreiecke gibt es, die Zeichnung entscheidet.`, 'Sicherer Weg: zuerst eine Seite, dann den Winkel mit dem Kosinussatz. Der Kosinus wird bei stumpfen Winkeln negativ, darum ist er eindeutig.'],
    loesungsbild: (p) => weg(w27(p)),
  }),
  task<P28>({
    id: 'wf28', karte: 'schief', stufe: 3, familie: 'kette', title: 'Kurbeltrieb: Weg bis zum Totpunkt', src: RB('43'),
    gen: () => { const r = rng(40, 90, 5); return { r, L: Math.round((r * pick([2.2, 2.4, 2.6])) / 5) * 5, w: rng(35, 70, 5) }; },
    draw: (p) => B.kurbeltrieb(p, { w: `${p.w}°` }),
    text: (p) => `Ein Kurbeltrieb hat den Kurbelradius ${l(`r = ${mm(p.r)}`)} und eine Kurbelstange mit ${l(`L = ${mm(p.L)}`)}. Die Kurbel steht ${p.w}° vor dem oberen Totpunkt (OT).<br>Berechne a) den Winkel β an der Kurbelstange und b) den restlichen Weg ${l('x')} bis zum OT.`,
    asks: (p) => [{ k: 'a) β', unit: '°', v: be28(p), d: 2 }, { k: 'b) x', unit: 'mm', v: x28(p), d: 1, tol: 0.02 }],
    fehler: (p) => [{ ask: 0, v: inv.sin(p.r / p.L), msg: 'Das gilt nur bei 90° Kurbelwinkel. Der Teil sin φ fehlt.' }, { ask: 0, v: inv.tan((p.r * S(p.w)) / p.L), msg: 'Mit dem Tangens gerechnet. Die Kurbelstange L ist die Hypotenuse.' }, { ask: 0, v: inRad(be28(p)), msg: BOGENW }, { ask: 1, v: p.r * (1 - K(p.w)), msg: 'Nur der Anteil der Kurbel. Die Stange steht auch schräg und wird waagrecht kürzer.' }, { ask: 1, v: p.r * K(p.w) + p.L * K(be28(p)), msg: 'Das ist der Abstand Kurbelmitte bis Kolbenbolzen. Im OT beträgt er r + L. x ist der Unterschied.' }],
    tipps: () => ['Im Dreieck Kurbelmitte, Kurbelzapfen, Kolbenbolzen: L liegt dem Kurbelwinkel φ gegenüber, r liegt β gegenüber.', `Sinussatz: ${fo('[L|sin φ] = [r|sin β]')}.`, `Im OT liegen r und L in einer Linie: Abstand r + L. Jetzt ist der Abstand ${fo('r · cos φ + L · cos β')}. x ist der Unterschied.`],
    loesung: (p) => los(`r = ${mm(p.r)}, L = ${mm(p.L)}, φ = ${p.w}°`, 'β in Grad, x in mm', w28(p)), loesungsbild: (p) => weg(w28(p)),
  }),
];

// wf8 und die Aufgaben mit enger Toleranz prüfen ihre Fehlwerte selbst: dort liegen falsche Werte absichtlich nahe beim richtigen.
const ENG = new Set(['wf8', 'wf17', 'wf18', 'wf19', 'wf21']);
const eng = (t: Task): Task => ({ ...t, fehler: (p) => (t.fehler!(p) as Fe[]).filter((e) => { const a = t.asks(p)[e.ask]; return !('v' in a) || Math.abs(e.v - a.v) > 2 * Math.abs(a.v) * (a.tol ?? 0.015); }) });
export const AUFGABEN: Task[] = [...SEITEN, ...SEITE, ...WINKEL, ...PRUEFUNG, ...TECHNIK, ...SCHIEF].flatMap((t) => (ENG.has(t.id) ? [eng(t)] : sauber([t])));
