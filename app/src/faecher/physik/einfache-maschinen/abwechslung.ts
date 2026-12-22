// Abwechslung Runde 1 (22.12.2026): Spaltkeil, Selbsthemmung, Schraubenflaschenzug, Grenzfälle, Passstrasse, Versuchstabelle.
// Basis: Tabellenbuch Metall S. 36 (Einfache Maschinen) und S. 38 (Reibungszahlen). Spaltkeil, Selbsthemmung und
// Schraubenflaschenzug stehen nicht im TB: Formeln und Aufgabenlogik nach Arbeitsbuch Physik 2018, S. 51, 54, 56–57.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- m47: Spaltkeil, Normalkraft und umgekehrt der Keilwinkel (54/1, 54/5) ----------
type P47 = { F: number; be: number; v: number };
const M47: Task = task<P47>({
  id: 'm47', karte: 'keil', stufe: 2, familie: 'umgekehrt', title: 'Spaltkeil: Kraft auf die Wangen', src: `${AP}54/1, 54/5`,
  gen: erst<P47>({ F: 6, be: 20, v: 0.87 }, () => ({ F: pick([2, 3, 4.5, 5, 8]), be: pick([12, 16, 20, 24, 30]), v: pick([0.75, 0.8, 1.2, 1.5, 1.8]) })),
  draw: (p) => A.spaltkeil({ be: p.be }, { F: `F = ${fmt(p.F, 1)} kN`, FN: 'F_N = ?', be: `β = ${p.be}°` }),
  text: (p) => `Ein Stahlkeil wird in den Spalt eines Baumstamms getrieben. Er ist symmetrisch, der ganze Keilwinkel ist β. Reibung vernachlässigen. a) Mit welcher Normalkraft drückt das Holz auf jede Wange? b) Wievielmal grösser als die Vorschubkraft ist das? c) Bei einem Meissel ist F_N = ${fmt(p.v, 2)} · F. Welchen Keilwinkel β hat er?`,
  asks: (p) => {
    const q = 1 / (2 * Math.sin(rad(p.be / 2)));
    return [
      { k: 'a) F_N', unit: 'kN', v: p.F * q, d: 2 },
      { k: 'b) F_N : F', unit: '', v: q, d: 2 },
      { k: 'c) β', unit: '°', v: 2 * deg(Math.asin(1 / (2 * p.v))), d: 1 },
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.F / (2 * Math.sin(rad(p.be))), msg: 'Im Krafteck steht der halbe Keilwinkel: sin(β : 2).' },
    { ask: 0, v: p.F / Math.sin(rad(p.be / 2)), msg: 'Es gibt zwei Wangen. Jede trägt die halbe Vorschubkraft F : 2.' },
    { ask: 0, v: p.F / Math.tan(rad(p.be)), msg: 'F_2 = F_1 : tan β gilt für den einseitigen Stellkeil. Hier drücken zwei Wangen.' },
    { ask: 2, v: deg(Math.asin(1 / (2 * p.v))), msg: 'Das ist erst der halbe Keilwinkel β : 2. Noch verdoppeln.' },
  ],
  tipps: () => [
    'Die Mittellinie teilt den Keil in zwei gleiche Hälften. Jede Hälfte bekommt F : 2 und den Winkel β : 2.',
    'Im rechtwinkligen Krafteck: sin(β : 2) = (F : 2) : F_N.',
    'Für c) umstellen: sin(β : 2) = 1 : (2 · Verhältnis). Dann mal 2.',
  ],
  loesung: (p) => {
    const sh = Math.sin(rad(p.be / 2)), h = deg(Math.asin(1 / (2 * p.v)));
    return [
      `Formel ohne Zahlen: ${eq(f('F_N') + ' = F : (2 · sin(β : 2))')}`,
      `a) ${eq(f('F_N') + ' = ' + fmt(p.F, 1) + ' kN : (2 · sin ' + p.be / 2 + '°) = ' + fmt(p.F, 1) + ' kN : ' + fmt(2 * sh, 4) + ' = ' + f(fmt(p.F / (2 * sh), 2) + ' kN'))}`,
      `b) ${eq(f('F_N') + ' : F = 1 : (2 · sin ' + p.be / 2 + '°) = <b>' + fmt(1 / (2 * sh), 2) + '</b>')}`,
      `c) ${eq('sin(β : 2) = F : (2 · ' + f('F_N') + ') = 1 : (2 · ' + fmt(p.v, 2) + ') = ' + fmt(1 / (2 * p.v), 4))}, ${eq('β : 2 = ' + fmt(h, 2) + '°')}, ${eq('β = <b>' + fmt(2 * h, 1) + '°</b>')}`,
      'Merke: Je schlanker der Keil, desto grösser die Kraft auf die Wangen. Darum spaltet eine schlanke Axt leichter.',
    ];
  },
});

// ---------- m48: Selbsthemmung, nur Text, μ aus dem Tabellenbuch (54/7–8) ----------
// Das AP nennt μ = 0,7 (Stahl/Holz) und 0,15 (Stahl/Stahl). Hier gelten die Haftreibungszahlen aus TB S. 38.
const STOFF = [
  { in: 'ein Holzstück', paar: 'Stahl/Holz', mu: 0.55, muG: 0.1 },
  { in: 'eine Nut in einem Stahlteil', paar: 'Stahl/Stahl', mu: 0.25, muG: 0.1 },
  { in: 'eine Nut in einem Gussteil', paar: 'Stahl/Gusseisen', mu: 0.2, muG: 0.1 },
];
type P48 = { i: number; mu: number; muG: number; be: number; o: number[][] };
const grenz = (mu: number) => 2 * deg(Math.atan(mu));
const lage = (p: P48) => [p.be < grenz(p.mu), p.be < grenz(p.muG)].map((x) => (x ? 'ja' : 'nein'));
const M48: Task = task<P48>({
  id: 'm48', karte: 'keil', stufe: 3, familie: 'umgekehrt', title: 'Bleibt der Keil stecken?', src: `${AP}54/7–8, μ nach Tabellenbuch S. 38`,
  gen: erst<P48>({ i: 0, mu: 0.55, muG: 0.1, be: 20, o: ord(4) }, () => {
    const i = pick([0, 1, 2]);
    return { i, mu: STOFF[i].mu, muG: STOFF[i].muG, be: pick(i === 0 ? [8, 20, 30, 40, 70] : [6, 8, 16, 18, 35, 40]), o: ord(4) };
  }),
  text: (p) => `Ein symmetrischer Stahlkeil wird in ${STOFF[p.i].in} geschlagen. Danach wirkt keine Kraft mehr von aussen. Er soll von selbst stecken bleiben (Selbsthemmung). Mach zuerst eine Skizze mit F_N und F_R an einer Wange. a) Haftreibungszahl ${STOFF[p.i].paar}, trocken? Hol sie im Tabellenbuch (S. 38). b) Wie gross darf der ganze Keilwinkel β höchstens sein? c) Der Keil wird gefettet (TB: Haften, geschmiert). Wie gross darf β jetzt sein? d) Dein Keil hat β = ${p.be}°. Bleibt er stecken?`,
  asks: (p) => {
    const [t, n] = lage(p), T = (a: string, b: string) => `trocken ${a}, gefettet ${b}`;
    const why = (a: string, b: string) => {
      const teil: string[] = [];
      if (a !== t) teil.push(`Trocken ist die Grenze ${fmt(grenz(p.mu), 1)}°. ${p.be}° ist ${t === 'ja' ? 'kleiner: Er bleibt stecken.' : 'grösser: Er rutscht heraus.'}`);
      if (b !== n) teil.push(`Gefettet ist die Grenze ${fmt(grenz(p.muG), 1)}°. ${p.be}° ist ${n === 'ja' ? 'kleiner: Er bleibt stecken.' : 'grösser: Er rutscht heraus.'}`);
      return teil.join(' ');
    };
    const andere = [['ja', 'ja'], ['ja', 'nein'], ['nein', 'ja'], ['nein', 'nein']].filter(([a, b]) => a !== t || b !== n);
    return [
      { k: 'a) μ_H', unit: '', v: p.mu, exakt: true, d: 2 },
      { k: 'b) β höchstens', unit: '°', v: grenz(p.mu), d: 1 },
      { k: 'c) β gefettet', unit: '°', v: grenz(p.muG), d: 1 },
      W('d) Bleibt er stecken?', p.o[0], T(t, n), andere.map(([a, b]) => [T(a, b), why(a, b)] as [string, string])),
    ];
  },
  fehler: (p) => [
    { ask: 1, v: grenz(p.mu) / 2, msg: 'tan(β : 2) = μ gibt den halben Keilwinkel. Gefragt ist der ganze: mal 2.' },
    { ask: 1, v: deg(Math.asin(p.mu)) * 2, msg: 'F_R : F_N ist im Krafteck der Tangens, nicht der Sinus.' },
    { ask: 2, v: grenz(p.muG) / 2, msg: 'Das ist erst der halbe Keilwinkel. Mal 2 rechnen.' },
    { ask: 2, v: grenz(0.05), msg: 'Der Keil soll haften. Nimm die Spalte Haftreibung geschmiert, nicht Gleitreibung.' },
  ],
  tipps: () => [
    'Der Keil steht still, also Haftreibung. TB S. 38, Spalte trocken und Spalte geschmiert.',
    'An der Wange drückt F_N den Keil heraus, F_R hält ihn. Grenzfall: tan(β : 2) = μ_H.',
    'β = 2 · arctan μ_H. Kleinerer Winkel als die Grenze: bleibt stecken.',
  ],
  loesung: (p) => {
    const [t, n] = lage(p);
    return [
      `Formel ohne Zahlen: ${eq('tan(β : 2) = μ_H')} (Grenzfall). Selbsthemmung, wenn tan(β : 2) kleiner als μ_H ist.`,
      `a) TB S. 38, ${STOFF[p.i].paar}, Haften trocken: <b>μ_H = ${fmt(p.mu, 2)}</b> (geschmiert ${fmt(p.muG, 2)})`,
      `b) ${eq('β : 2 = arctan ' + fmt(p.mu, 2) + ' = ' + fmt(grenz(p.mu) / 2, 2) + '°')}, ${eq('β = <b>' + fmt(grenz(p.mu), 1) + '°</b>')}`,
      `c) ${eq('β : 2 = arctan ' + fmt(p.muG, 2) + ' = ' + fmt(grenz(p.muG) / 2, 2) + '°')}, ${eq('β = <b>' + fmt(grenz(p.muG), 1) + '°</b>')}`,
      `d) ${p.be}° mit beiden Grenzen vergleichen: <b>trocken ${t}, gefettet ${n}</b>.`,
      'Darum sind Keile, die halten sollen, schlank. Und ein Keil wird nicht gefettet, wenn er stecken bleiben soll.',
    ];
  },
  loesungsbild: (p) => A.spaltkeil({ be: 40 }, { FN: 'F_N', FR: 'F_R', be: `β : 2 = ${fmt(p.be / 2, 1)}°`, halb: true }),
});

// ---------- m49: Schraubenflaschenzug, Gangzahl umgekehrt (57/9–10, 57/p2) ----------
type P49 = { m: number; F: number; d1: number; d2: number; z2: number; o: number[][] };
const w49 = (p: P49) => { const F2 = p.m * g, z = (2 * p.F * p.d1 * p.z2) / (F2 * p.d2), z1 = Math.floor(z); return { F2, z, z1, F1: (F2 * p.d2 * z1) / (2 * p.d1 * p.z2) }; };
const M49: Task = task<P49>({
  id: 'm49', karte: 'rollen', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Schraubenflaschenzug: Wie viele Gänge?', src: `${AP}57/10, 57/p2`,
  gen: erst<P49>({ m: 3500, F: 330, d1: 370, d2: 108, z2: 32, o: ord(4) }, () => {
    for (;;) {
      const p = { m: pick([1500, 2000, 2500, 3000, 4000]), F: pick([200, 250, 300, 350, 400]), d1: pick([240, 300, 340, 370]), d2: pick([80, 96, 108, 120]), z2: pick([24, 30, 32, 36]), o: ord(4) }, { z } = w49(p);
      if (z > 1.15 && z < 3.85 && z % 1 > 0.1 && z % 1 < 0.9) return p;
    }
  }),
  draw: (p) => A.schraubenflaschenzug({ F1: 'F_1', F2: 'F_2', d1: `d_1 = ${p.d1}`, d2: `d_2 = ${p.d2}`, z1: 'z_1 = ?', z2: `z_2 = ${p.z2}` }),
  text: (p) => `Mit einem Schraubenflaschenzug hebst du ${fmt(p.m / 1000, 1)} t. Die Last hängt an einer losen Rolle, an jedem Kettenstrang zieht also nur die halbe Last. An der Haspelkette darfst du höchstens mit ${p.F} N ziehen. Reibung und Kettengewicht weglassen, g = 9,81 m/s². a) Welche Teile sitzen auf derselben Welle? b) Last F_2? c) Welche Gangzahl z_1 der Schnecke ergibt die Rechnung? d) Wie viele Gänge darf die Schnecke höchstens haben? e) Wie stark musst du damit wirklich ziehen?`,
  asks: (p) => {
    const w = w49(p);
    return [
      W('a) Auf derselben Welle', p.o[0], 'Haspelrad und Schnecke', [
        ['Haspelrad und Kettennuss', 'Die Kettennuss dreht mit dem Schneckenrad. Zwischen ihr und dem Haspelrad liegt der Schneckentrieb.'],
        ['Schnecke und Schneckenrad', 'Die beiden kämmen miteinander. Ihre Wellen kreuzen sich unter 90°.'],
        ['Kettennuss und Schnecke', 'Die Kettennuss sitzt auf der Welle vom Schneckenrad.'],
      ]),
      { k: 'b) F_2', unit: 'N', v: w.F2 },
      { k: 'c) z_1 gerechnet', unit: '', v: w.z, d: 2 },
      { k: 'd) Gangzahl', unit: '', v: w.z1, exakt: true },
      { k: 'e) F_1', unit: 'N', v: w.F1 },
    ];
  },
  fehler: (p) => {
    const w = w49(p);
    return [
      { ask: 1, v: p.m, msg: 'Das ist die Masse in kg. F_2 = m · g.' },
      { ask: 2, v: w.z / 2, msg: 'Die lose Rolle halbiert die Kettenkraft. In der Formel steht darum der Faktor 2.' },
      { ask: 3, v: w.z1 + 1, msg: 'Mit einem Gang mehr brauchst du mehr Kraft als erlaubt. Hier abrunden.' },
      { ask: 4, v: 2 * w.F1, msg: 'Die lose Rolle fehlt: An der Kettennuss zieht nur F_2 : 2.' },
    ];
  },
  tipps: () => [
    'Geh Schritt für Schritt: Last, lose Rolle (halbe Kraft), Moment an der Kettennuss, Schneckentrieb (z_2 : z_1), Moment am Haspelrad.',
    'F_1 = F_2 · d_2 · z_1 : (2 · d_1 · z_2). Nach z_1 umstellen.',
    'Mehr Gänge heisst schneller, aber schwerer zu ziehen. Darum auf eine ganze Zahl abrunden.',
  ],
  loesung: (p) => {
    const w = w49(p), N = (x: number) => fmt(x, 0);
    return [
      `Formel ohne Zahlen: ${eq(f('F_1') + ' = ' + f('F_2') + ' · d_2 · z_1 : (2 · d_1 · z_2)')}, umgestellt ${eq('z_1 = 2 · ' + f('F_1') + ' · d_1 · z_2 : (' + f('F_2') + ' · d_2)')}`,
      'a) <b>Haspelrad und Schnecke</b> sitzen auf der einen Welle, Schneckenrad und Kettennuss auf der anderen.',
      `b) ${eq(f('F_2') + ' = ' + p.m + ' kg · 9,81 m/s² = ' + f(N(w.F2) + ' N'))}`,
      `c) ${eq('z_1 = 2 · ' + p.F + ' N · ' + p.d1 + ' mm · ' + p.z2 + ' : (' + N(w.F2) + ' N · ' + p.d2 + ' mm) = <b>' + fmt(w.z, 2) + '</b>')}`,
      `d) Gänge gibt es nur ganz. Abrunden, sonst wird die Kraft zu gross: <b>${w.z1}</b>`,
      `e) ${eq(f('F_1') + ' = ' + N(w.F2) + ' N · ' + p.d2 + ' mm · ' + w.z1 + ' : (2 · ' + p.d1 + ' mm · ' + p.z2 + ') = ' + f(N(w.F1) + ' N'))}. Das ist weniger als ${p.F} N.`,
      'So hebst du mit einer Hand mehrere Tonnen. Dafür musst du sehr viel Kette ziehen (goldene Regel).',
    ];
  },
});

// ---------- m50: Grenzfälle α = 0° und 90°, Diagramm F_H und F_N (51/16, 51/18, 53/13–14) ----------
type P50 = { FG: number; n: number; o: number[][] };
const M50: Task = task<P50>({
  id: 'm50', karte: 'ebene', stufe: 2, familie: 'begruenden', title: 'Von flach bis senkrecht: Grenzfälle', src: `${AP}51/16, 51/18, 53/13–14`,
  gen: erst<P50>({ FG: 1000, n: 6, o: ord(3, 4, 4, 4) }, () => ({ FG: pick([500, 1000, 2000]), n: pick([2, 3, 4, 5, 8]), o: ord(3, 4, 4, 4) })),
  draw: (p) => A.ebeneKurven(p, { namen: false }),
  loesungsbild: (p) => A.ebeneKurven(p, { namen: true }),
  text: (p) => `Eine Kiste (F_G = ${p.FG} N) liegt auf einer Ebene. Der Neigungswinkel α geht von 0° bis 90°. Das Diagramm zeigt F_H und F_N. Setz in Gedanken 0° und 90° in die Formeln ein.`,
  asks: (p) => [
    W('a) Kurve 1 zeigt', p.o[0], 'die Hangabtriebskraft F_H', [
      ['die Normalkraft F_N', 'Bei α = 0° drückt die ganze Kiste auf die Ebene: F_N = F_G. Das ist die Kurve, die oben beginnt.'],
      ['die Gewichtskraft F_G', 'F_G bleibt immer gleich. Das wäre eine waagrechte Linie.'],
    ]),
    W('b) α = 0°, mit Reibung: Zugkraft F_Z =', p.o[1], 'μ · F_G', [
      ['F_G', 'Auf ebenem Boden hebst du nichts. Du überwindest nur die Reibung.'],
      ['0', 'sin 0° = 0, aber cos 0° = 1. Die Reibung μ · F_G bleibt.'],
      ['(1 + μ) · F_G', 'F_H ist bei 0° null. Es bleibt nur der Anteil der Reibung.'],
    ]),
    W('c) α = 90°, hinauf, mit Reibung: F_Z =', p.o[2], 'F_G', [
      ['μ · F_G', 'cos 90° = 0: Es gibt keine Normalkraft mehr, also auch keine Reibung.'],
      ['0', 'sin 90° = 1: Du hebst die ganze Kiste senkrecht.'],
      ['(1 + μ) · F_G', 'Bei 90° ist F_N = 0. Die Reibung fällt weg.'],
    ]),
    W('d) F_H : F_N =', p.o[3], 'tan α', [
      ['sin α', 'sin α = F_H : F_G. Gesucht ist das Verhältnis zu F_N.'],
      ['cos α', 'cos α = F_N : F_G. Gesucht ist F_H : F_N.'],
      ['1 : tan α', 'Das ist der Kehrwert, also F_N : F_H.'],
    ]),
    { k: `e) α, wenn F_N = ${p.n} · F_H`, unit: '°', v: deg(Math.atan(1 / p.n)), d: 2, tol: 0.01 },
  ],
  fehler: (p) => [
    { ask: 4, v: deg(Math.atan(p.n)), msg: 'Kehrwert: tan α = F_H : F_N. F_N ist hier die grössere Kraft, also ist α klein.' },
    { ask: 4, v: deg(Math.asin(1 / p.n)), msg: 'F_H und F_N sind die zwei Katheten. Also tan, nicht sin.' },
  ],
  tipps: () => [
    'sin 0° = 0, cos 0° = 1, sin 90° = 1, cos 90° = 0.',
    'Hinauf mit Reibung: F_Z = F_G · (μ · cos α + sin α).',
    'F_H : F_N = (F_G · sin α) : (F_G · cos α). F_G kürzt sich weg.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(f('F_H') + ' = ' + f('F_G') + ' · sin α')}, ${eq(f('F_N') + ' = ' + f('F_G') + ' · cos α')}, ${eq(f('F_Z') + ' = ' + f('F_G') + ' · (μ · cos α + sin α)')}`,
    'a) sin 0° = 0: Kurve 1 beginnt bei 0. Das ist <b>F_H</b>. Kurve 2 beginnt bei F_G, das ist F_N.',
    `b) ${eq(f('F_Z') + ' = ' + f('F_G') + ' · (μ · 1 + 0) = μ · ' + f('F_G'))}. Es bleibt nur die Reibung.`,
    `c) ${eq(f('F_Z') + ' = ' + f('F_G') + ' · (μ · 0 + 1) = ' + f('F_G'))}. Das ist senkrechtes Heben.`,
    `d) ${eq(f('F_H') + ' : ' + f('F_N') + ' = sin α : cos α = tan α')}. Bei 45° sind beide gleich gross (Schnittpunkt).`,
    `e) ${eq('tan α = 1 : ' + p.n + ' = ' + fmt(1 / p.n, 4))}, ${eq('α = <b>' + fmt(deg(Math.atan(1 / p.n)), 2) + '°</b>')}`,
  ],
});

// ---------- m51: Passstrasse, Steigung in %, nur Text, überflüssige Angabe (51/11, 51/13) ----------
// Buch: α = 7°, v = 54 km/h, t = 3 min. Hier steht die Steigung in %: tan 7° = 12,3 %.
type P51 = { st: number; v: number; t: number; m: number; br: number; o: number[][] };
const w51 = (p: P51) => { const al = Math.atan(p.st / 100), s = (p.v * p.t) / 60; return { al, s, h: s * 1000 * Math.sin(al), FH: p.m * g * Math.sin(al) }; };
const M51: Task = task<P51>({
  id: 'm51', karte: 'ebene', stufe: 2, familie: 'kette', title: 'Passstrasse: Steigung in Prozent', src: `${AP}51/11, 51/13`,
  gen: erst<P51>({ st: 12.3, v: 54, t: 3, m: 1500, br: 7, o: ord(4) }, () => ({ st: pick([6, 8, 9, 10, 14]), v: pick([36, 45, 54, 60]), t: pick([2, 3, 4, 5]), m: pick([1200, 1500, 1800, 2400]), br: pick([6, 7, 8]), o: ord(4) })),
  text: (p) => `Ein Auto (m = ${fmt(p.m / 1000, 1)} t) fährt eine ${p.br} m breite Passstrasse hinauf. Auf dem Schild steht «${fmt(p.st, 1)} % Steigung». Das heisst: So viele Meter Höhe auf 100 m waagrecht. Das Auto fährt ${p.t} min lang mit ${p.v} km/h. g = 9,81 m/s². Mach zuerst eine Skizze der schiefen Ebene. a) Neigungswinkel α? b) Gefahrene Strecke s in km? c) Gewonnene Höhe h in m? d) Hangabtriebskraft in kN? e) Warum hat eine Passstrasse viele Kehren?`,
  asks: (p) => {
    const w = w51(p);
    return [
      { k: 'a) α', unit: '°', v: deg(w.al), d: 2 },
      { k: 'b) s', unit: 'km', v: w.s, d: 2 },
      { k: 'c) h', unit: 'm', v: w.h, d: 0 },
      { k: 'd) F_H', unit: 'kN', v: w.FH / 1000, d: 2 },
      W('e) Mit Kehren wird', p.o[0], 'der Weg länger und F_H kleiner', [
        ['der Weg länger und F_H grösser', 'Gleiche Höhe auf längerem Weg heisst kleinerer Winkel. Damit wird auch F_H = F_G · sin α kleiner.'],
        ['der Weg kürzer und F_H kleiner', 'Der kürzeste Weg wäre gerade den Hang hinauf. Kehren machen ihn länger.'],
        ['der Weg länger und die Hubarbeit kleiner', 'Die Hubarbeit F_G · h bleibt gleich. Kleiner wird nur die Kraft.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w51(p);
    return [
      { ask: 0, v: p.st, msg: 'Prozent sind keine Grad. tan α = Steigung : 100.' },
      { ask: 0, v: p.st * 0.45, msg: '100 % sind 45°, aber dazwischen geht es nicht gleichmässig. Rechne mit tan.' },
      { ask: 1, v: p.v * p.t, msg: 'Die Zeit in Stunden einsetzen: Minuten durch 60 teilen.' },
      { ask: 2, v: w.s * 1000 * Math.cos(w.al), msg: 'Das ist die waagrechte Länge. Die Höhe liegt α gegenüber: sin.' },
      { ask: 3, v: w.FH, msg: 'Das sind N. Gefragt ist kN.' },
      { ask: 3, v: (p.m * Math.sin(w.al)) / 1000, msg: 'Zuerst die Gewichtskraft: F_G = m · g.' },
    ];
  },
  tipps: () => [
    'Skizze: rechtwinkliges Dreieck. Waagrecht 100, senkrecht die Prozentzahl, die Strasse ist die lange Seite s.',
    'tan α = Steigung : 100. s = v · t mit t in h.',
    'h = s · sin α und F_H = m · g · sin α. Die Strassenbreite brauchst du nicht.',
  ],
  loesung: (p) => {
    const w = w51(p), a = fmt(deg(w.al), 2);
    return [
      `Formel ohne Zahlen: ${eq(l('h') + ' = ' + l('s') + ' · sin α')} und ${eq(f('F_H') + ' = m · g · sin α')}`,
      `a) ${eq('tan α = ' + fmt(p.st, 1) + ' : 100 = ' + fmt(p.st / 100, 4))}, ${eq('α = <b>' + a + '°</b>')}`,
      `b) ${eq(l('s') + ' = ' + p.v + ' km/h · ' + p.t + ' min : 60 min/h = ' + l(fmt(w.s, 2) + ' km'))}`,
      `c) ${eq(l('h') + ' = ' + fmt(w.s * 1000, 0) + ' m · sin ' + a + '° = ' + l(fmt(w.h, 0) + ' m'))}`,
      `d) ${eq(f('F_H') + ' = ' + p.m + ' kg · 9,81 m/s² · sin ' + a + '° = ' + fmt(w.FH, 0) + ' N = ' + f(fmt(w.FH / 1000, 2) + ' kN'))}`,
      'e) Gleiche Höhe auf längerem Weg: α wird kleiner, also auch F_H. Die Hubarbeit bleibt gleich (goldene Regel).',
    ];
  },
  loesungsbild: (p) => A.passstrasse({ al: `α = ${fmt(deg(w51(p).al), 1)}°`, st: `h: ${fmt(p.st, 1)} %` }),
});

// ---------- m52: Versuchstabelle Flaschenzug mit falschem Seilweg (Werte 57/1) ----------
type P52 = { FG: number; h: number; e: number; z: number; art: 'plus' | 'durch'; o: number[][] };
const N52 = [1, 2, 4, 6];
const z52 = (p: P52) => N52.map((n) => { const F1 = Math.round(p.FG / (n * p.e ** n)), s = n * p.h; return { n, F1, s, eta: (p.FG * p.h) / (F1 * s) }; });
const s52 = (p: P52) => { const n = N52[p.z]; return p.art === 'plus' ? (n + 1) * p.h : p.h / n; };
const M52: Task = task<P52>({
  id: 'm52', karte: 'rollen', stufe: 2, familie: 'fehler', title: 'Messprotokoll Flaschenzug: Was stimmt nicht?', src: `${AP}57/1 (als Messreihe, eigener Fehler)`,
  gen: erst<P52>({ FG: 1120, h: 0.6, e: 0.96, z: 2, art: 'plus', o: ord(4) }, () => ({ FG: pick([600, 800, 1200, 1500]), h: pick([0.4, 0.5, 0.8, 1.2]), e: pick([0.94, 0.95, 0.96, 0.97]), z: pick([1, 2, 3]), art: pick<'plus' | 'durch'>(['plus', 'durch']), o: ord(4) })),
  text: (p) => `Eine Gruppe hebt dieselbe Last (F_G = ${p.FG} N) immer um h = ${fmt(p.h * 100, 0)} cm. Sie nimmt Flaschenzüge mit verschieden vielen tragenden Seilen n und misst Zugkraft F_1 und Seilweg s_1.` +
    tab(['n', 'F_1 in N', 's_1 in m'], z52(p).map((r, i) => [String(r.n), String(r.F1), fmt(i === p.z ? s52(p) : r.s, 2)])) +
    'Ein Seilweg ist falsch aufgeschrieben. a) In welcher Zeile? b) Richtiger Seilweg dort? c) Zugeführte Arbeit W_1 bei n = 6? d) Wirkungsgrad bei n = 6? e) Was zeigt die Tabelle?',
  asks: (p) => {
    const r = z52(p), q = r[p.z], x = r[3];
    return [
      { kind: 'choice', k: 'a) Fehler bei', opts: N52.map((n) => `n = ${n}`), a: p.z, why: N52.map((n, i) => (i === p.z ? undefined : `Dort stimmt s_1 = n · h = ${n} · ${fmt(p.h, 2)} m = ${fmt(n * p.h, 2)} m.`)) },
      { k: 'b) s_1 richtig', unit: 'm', v: q.s, d: 2 },
      { k: 'c) W_1', unit: 'J', v: x.F1 * x.s, d: 0 },
      { k: 'd) η', unit: '', v: x.eta, d: 3 },
      W('e) Mit mehr Seilen …', p.o[0], 'sinkt die Zugkraft, aber auch η', [
        ['sinkt die Zugkraft, und η steigt', 'Rechne η für jede Zeile. Jede Rolle reibt: η wird mit mehr Rollen kleiner.'],
        ['sinkt die Zugkraft, und η bleibt', 'Ohne Reibung wäre das so. Die Messwerte zeigen etwas anderes: F_1 ist grösser als F_G : n.'],
        ['steigt die Zugkraft, und η sinkt', 'Lies die Spalte F_1: Die Kraft wird von oben nach unten kleiner.'],
      ]),
    ];
  },
  fehler: (p) => {
    const x = z52(p)[3], q = z52(p)[p.z];
    return [
      { ask: 1, v: s52(p), msg: 'Das ist der falsche Wert aus der Tabelle. Richtig ist s_1 = n · h.' },
      { ask: 1, v: q.s * 100, msg: 'Das sind cm. Gefragt ist m.' },
      { ask: 2, v: p.FG * p.h, msg: 'Das ist die Hubarbeit W_2 an der Last. Zugeführt wird W_1 = F_1 · s_1.' },
      { ask: 2, v: p.z === 3 ? x.F1 * s52(p) : x.F1 * p.h, msg: 'Der Weg der Hand ist s_1 = n · h = 6 · h.' },
      { ask: 3, v: 1 / x.eta, msg: 'Kehrwert: η = W_2 : W_1 ist immer kleiner als 1.' },
    ];
  },
  tipps: () => [
    'Den Seilweg kannst du mit der goldenen Regel prüfen: s_1 = n · h. h zuerst in m.',
    'W_1 = F_1 · s_1 (Hand). W_2 = F_G · h (Last).',
    'η = W_2 : W_1. Rechne η auch für n = 1 und vergleiche.',
  ],
  loesung: (p) => {
    const r = z52(p), q = r[p.z], x = r[3];
    return [
      `Formel ohne Zahlen: ${eq(l('s_1') + ' = n · ' + l('h'))}, ${eq('W_1 = ' + f('F_1') + ' · ' + l('s_1'))}, ${eq('η = ' + f('F_G') + ' · ' + l('h') + ' : W_1')}`,
      tab(['n', 'F_1 in N', 's_1 in m', 'W_1 in J', 'η'], r.map((y, i) => [String(y.n), String(y.F1), i === p.z ? `<b>${fmt(y.s, 2)}</b>` : fmt(y.s, 2), fmt(y.F1 * y.s, 0), fmt(y.eta, 3)])),
      `a) und b) Bei <b>n = ${q.n}</b> steht ${fmt(s52(p), 2)} m. Richtig: ${eq(l('s_1') + ' = ' + q.n + ' · ' + fmt(p.h, 2) + ' m = ' + l(fmt(q.s, 2) + ' m'))}`,
      `c) ${eq('W_1 = ' + x.F1 + ' N · ' + fmt(x.s, 2) + ' m = <b>' + fmt(x.F1 * x.s, 0) + ' J</b>')}`,
      `d) ${eq('η = ' + p.FG + ' N · ' + fmt(p.h, 2) + ' m : ' + fmt(x.F1 * x.s, 0) + ' J = ' + fmt(p.FG * p.h, 0) + ' J : ' + fmt(x.F1 * x.s, 0) + ' J = <b>' + fmt(x.eta, 3) + '</b>')}`,
      'e) Mehr Seile: weniger Zugkraft, längerer Seilweg. Aber jede Rolle reibt, darum sinkt η.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([M47, M48, M49, M50, M51, M52]);
