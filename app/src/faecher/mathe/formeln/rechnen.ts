// Lernkarte «Rechnen mit Grössen» (Rechenbuch Metall S. 24–27, 28, 32–34): Zahlenwert und Einheit, gleiche Einheiten,
// Zahlenwertgleichung, Taschenrechner. Prüfungsstil geg / ges / lös.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { alsHtml, rechenweg } from '../formelsatz';
import { E, exakt, gg, mische, nurKlar, stellen, wahl, zahl } from '../qn';
import { faktorBild, formplatte, motor, schnitt, sicherungsblech, stapler, taschenrechner, winkelhebel } from './bilder';

const RB = (s: string) => `nach RB ${s}`;
/** «Formel ohne Zahlen: …» als erste Zeile im Lösungsweg (Bild-Schreibweise erlaubt). */
const ohneZahlen = (...f: string[]) => `Formel ohne Zahlen: ${f.map((x) => eq(alsHtml(x))).join(' und ')}`;

// ---------- Formplatte: Flächen in verschiedenen Einheiten ----------
interface P24 { A1: number; A2: number; A3: number }
const A24 = (p: P24) => p.A1 + p.A2 * 100 - p.A3;
const fu24 = task<P24>({
  id: 'fu24', karte: 'rechnen', stufe: 1, familie: 'rechnen', title: 'Formplatte: Flächen addieren', src: RB('S. 26'),
  // Buch S. 26: 415 mm² + 1,455 cm² − 78,5 mm² = 482 mm²
  gen: erst({ A1: 415, A2: 1.455, A3: 78.5 }, () => {
    const l = rng(20, 60, 1), b = rng(12, 30, 2), d = rng(5, 12, 1);
    return { A1: l * b, A2: Math.round((Math.PI * b * b) / 8 / 100 * 1000) / 1000, A3: Math.round((Math.PI * d * d) / 4 * 10) / 10 };
  }),
  draw: (p) => formplatte(p),
  text: (p) => `Eine Formplatte besteht aus einem Rechteck (A_1) und einem Halbkreis (A_2). Die Bohrung (A_3) fehlt. Wie gross ist die Fläche A?<br>${gg(`A_1 = ${zahl(p.A1)} mm², A_2 = ${zahl(p.A2, 3)} cm², A_3 = ${zahl(p.A3, 1)} mm²`, 'a) A in mm², b) A in cm²')}`,
  asks: (p) => [{ k: 'a) A', unit: 'mm²', v: A24(p), d: 1 }, { k: 'b) A', unit: 'cm²', v: A24(p) / 100, d: 3 }],
  fehler: (p) => nurKlar([
    { ask: 0, v: p.A1 + p.A2 - p.A3, msg: `A_2 steht in cm². Zuerst in mm² umrechnen: ${zahl(p.A2, 3)} cm² = ${zahl(p.A2 * 100, 1)} mm². Nur gleiche Einheiten darf man addieren.` },
    { ask: 0, v: p.A1 + p.A2 * 10 - p.A3, msg: 'Fläche: 2 Stellen pro Stufe. 1 cm² = 100 mm², nicht 10 mm².' },
    { ask: 0, v: p.A1 + p.A2 * 100 + p.A3, msg: 'Die Bohrung fehlt im Blech. Ihre Fläche ziehst du ab.' },
    { ask: 1, v: A24(p) / 10, msg: '1 cm² = 100 mm². Darum durch 100 teilen, nicht durch 10.' },
  ], [A24(p), A24(p) / 100]),
  tipps: (p) => ['Addieren und subtrahieren darf man nur Grössen mit gleicher Einheit.', `A_2 in mm²: ${zahl(p.A2, 3)} cm² · 100 = ${zahl(p.A2 * 100, 1)} mm².`, 'A = A_1 + A_2 − A_3'],
  loesung: (p) => [
    ohneZahlen('A = A_1 + A_2 − A_3'),
    gg(`A_1 = ${zahl(p.A1)} mm², A_2 = ${zahl(p.A2, 3)} cm² = ${zahl(p.A2 * 100, 1)} mm², A_3 = ${zahl(p.A3, 1)} mm²`, 'A'),
    `a) A = ${zahl(p.A1)} mm² + ${zahl(p.A2 * 100, 1)} mm² − ${zahl(p.A3, 1)} mm² = <b>${zahl(A24(p), 1)} mm²</b>`,
    `b) A = ${zahl(A24(p), 1)} mm² : 100 = <b>${zahl(A24(p) / 100, 3)} cm²</b>`,
  ],
  erklaerung: (p) => E(
    ['Die Platte ist aus drei Flächen zusammengesetzt: Rechteck plus Halbkreis minus Bohrung.', () => formplatte(p)],
    [`${ohneZahlen('A = A_1 + A_2 − A_3')}. A_2 steht in cm², die anderen in mm². Zuerst alles in dieselbe Einheit: ${zahl(p.A2, 3)} cm² = ${zahl(p.A2 * 100, 1)} mm².`, () => formplatte(p, true)],
    [`Jetzt addieren: A = <b>${zahl(A24(p), 1)} mm²</b> = ${zahl(A24(p) / 100, 3)} cm².`, () => rechenweg([{ l: 'A', r: 'A_1 + A_2 − A_3' }, { l: 'A', r: `${zahl(p.A1)} mm² + ${zahl(p.A2 * 100, 1)} mm² − ${zahl(p.A3, 1)} mm²` }, { l: 'A', r: `${zahl(A24(p), 1)} mm²`, ergebnis: true }])],
  ),
});

// ---------- Umlenkhebel: Einheiten kürzen ----------
interface P25 { F1: number; l1: number; l2cm: number }
const F2_25 = (p: P25) => (p.F1 * p.l1) / (p.l2cm * 10);
const fu25 = task<P25>({
  id: 'fu25', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Umlenkhebel: gleiche Einheiten', src: RB('S. 26'),
  // Buch S. 26: F_2 = 215 N · 95 mm : 120 mm = 170,2 N (hier steht l_2 in cm: 12 cm)
  gen: erst({ F1: 215, l1: 95, l2cm: 12 }, () => ({ F1: rng(100, 900, 5), l1: rng(40, 200, 5), l2cm: rng(5, 25, 0.5) })),
  draw: (p) => winkelhebel({ F1: `F_1 = ${fmt(p.F1)} N`, F2: 'F_2 = ?', l1: `l_1 = ${fmt(p.l1)} mm`, l2: `l_2 = ${fmt(p.l2cm)} cm` }),
  text: (p) => `Ein Umlenkhebel ist im Gleichgewicht. a) Wie gross ist das Moment M_1 = F_1 · l_1 in N · m? b) Wie gross ist die Kraft F_2?<br>${gg(`F_1 = ${fmt(p.F1)} N, l_1 = ${fmt(p.l1)} mm, l_2 = ${fmt(p.l2cm)} cm`, 'a) M_1 in N · m, b) F_2 in N')}`,
  asks: (p) => {
    const M = (p.F1 * p.l1) / 1000;
    return [{ k: 'a) M_1', unit: 'N · m', v: M, d: Math.max(2, stellen(M)) }, { k: 'b) F_2', unit: 'N', v: F2_25(p), d: 1 }];
  },
  fehler: (p) => nurKlar([
    { ask: 1, v: (p.F1 * p.l1) / p.l2cm, msg: `l_1 steht in mm, l_2 in cm. Zuerst gleiche Einheit: ${fmt(p.l2cm)} cm = ${fmt(p.l2cm * 10)} mm. Dann kürzen sich die mm.` },
    { ask: 1, v: (p.F1 * p.l2cm * 10) / p.l1, msg: 'Falsch umgestellt. F_2 = F_1 · l_1 : l_2. Der längere Arm braucht die kleinere Kraft.' },
  ], [(p.F1 * p.l1) / 1000, F2_25(p)]),
  tipps: (p) => ['Momente links und rechts sind gleich: F_1 · l_1 = F_2 · l_2.', `Gleiche Einheiten: l_2 = ${fmt(p.l2cm)} cm = ${fmt(p.l2cm * 10)} mm.`, '1 N · m = 1000 N · mm.'],
  loesung: (p) => {
    const M = (p.F1 * p.l1) / 1000;
    return [
      ohneZahlen('M_1 = F_1 · l_1', 'F_2 = [F_1 · l_1|l_2]'),
      gg(`F_1 = ${fmt(p.F1)} N, l_1 = ${fmt(p.l1)} mm = ${zahl(p.l1 / 1000, 3)} m, l_2 = ${fmt(p.l2cm)} cm = ${fmt(p.l2cm * 10)} mm`, 'M_1, F_2'),
      `a) M_1 = ${fmt(p.F1)} N · ${zahl(p.l1 / 1000, 3)} m = <b>${zahl(M, Math.max(2, stellen(M)))} N · m</b>`,
      `b) F_2 = ${eq(alsHtml(`[${fmt(p.F1)} N · ${fmt(p.l1)} mm|${fmt(p.l2cm * 10)} mm]`))} = <b>${zahl(F2_25(p), 1)} N</b> (mm kürzt sich weg)`,
    ];
  },
  erklaerung: (p) => E(
    ['Der Hebel dreht um den Drehpunkt. Das Moment links (F_1 · l_1) ist gleich gross wie das Moment rechts (F_2 · l_2).', () => winkelhebel({ F1: `F_1 = ${fmt(p.F1)} N`, F2: 'F_2 = ?', l1: `l_1 = ${fmt(p.l1)} mm`, l2: `l_2 = ${fmt(p.l2cm)} cm` })],
    [`${ohneZahlen('F_2 = [F_1 · l_1|l_2]')}. Achtung: l_2 steht in cm. Erst umrechnen: ${fmt(p.l2cm)} cm = ${fmt(p.l2cm * 10)} mm. Dann kürzen sich die mm, und es bleibt N.`, () => winkelhebel({ F1: `F_1 = ${fmt(p.F1)} N`, F2: `F_2 = ${zahl(F2_25(p), 1)} N`, l1: `l_1 = ${fmt(p.l1)} mm`, l2: `l_2 = ${fmt(p.l2cm * 10)} mm` })],
    [`F_2 = <b>${zahl(F2_25(p), 1)} N</b>. Der längere Arm braucht die kleinere Kraft.`, undefined],
  ),
});

// ---------- Gabelstapler: alles in Basiseinheiten ----------
interface P26 { F: number; s: number; t: number }
const W26 = (p: P26) => p.F * 1000 * (p.s / 1000);
const P26w = (p: P26) => W26(p) / (p.t * 60);
const fu26 = task<P26>({
  id: 'fu26', karte: 'rechnen', stufe: 2, familie: 'kette', title: 'Gabelstapler: Arbeit und Leistung', src: RB('S. 27'),
  // Buch S. 27: 15 kN, 480 mm, 0,3 min → P = 400 W
  gen: erst({ F: 15, s: 480, t: 0.3 }, () => ({ F: rng(5, 30, 0.5), s: rng(300, 3000, 10), t: rng(0.1, 1.5, 0.05) })),
  draw: (p) => stapler({ F: `F_G = ${zahl(p.F)} kN`, s: `s = ${fmt(p.s)} mm`, t: `t = ${zahl(p.t)} min` }),
  text: (p) => `Ein Gabelstapler hebt eine Last mit der Gewichtskraft F_G = ${zahl(p.F)} kN in ${zahl(p.t)} min um ${fmt(p.s)} mm. a) Welche Hubarbeit W verrichtet er? b) Welche Hubleistung P bringt er?<br>${gg(`F_G = ${zahl(p.F)} kN, s = ${fmt(p.s)} mm, t = ${zahl(p.t)} min`, 'a) W in N · m, b) P in W')}`,
  asks: (p) => [{ k: 'a) W', unit: 'N · m', v: W26(p), d: exakt(W26(p), 2) }, { k: 'b) P', unit: 'W', v: P26w(p), d: Math.max(1, stellen(P26w(p))) }],
  fehler: (p) => [{ ask: 1, v: W26(p) / p.t, msg: `Die Zeit steht in Minuten. Für Watt brauchst du Sekunden: ${zahl(p.t)} min = ${zahl(p.t * 60)} s.` }],
  tipps: (p) => [
    'Rechne zuerst alle Grössen in Basiseinheiten um: N, m, s. Dann gibt W = F · s direkt N · m und P = W : t direkt W.',
    `${zahl(p.F)} kN = ${fmt(p.F * 1000)} N, ${fmt(p.s)} mm = ${zahl(p.s / 1000, 3)} m, ${zahl(p.t)} min = ${zahl(p.t * 60)} s.`,
    '1 W = 1 N · m/s.',
  ],
  loesung: (p) => [
    ohneZahlen('W = F_G · s', 'P = [W|t]'),
    gg(`F_G = ${zahl(p.F)} kN = ${fmt(p.F * 1000)} N, s = ${fmt(p.s)} mm = ${zahl(p.s / 1000, 3)} m, t = ${zahl(p.t)} min = ${zahl(p.t * 60)} s`, 'W, P'),
    `a) W = ${fmt(p.F * 1000)} N · ${zahl(p.s / 1000, 3)} m = <b>${zahl(W26(p), exakt(W26(p), 2))} N · m</b>`,
    `b) P = ${zahl(W26(p), exakt(W26(p), 2))} N · m : ${zahl(p.t * 60)} s = <b>${zahl(P26w(p), Math.max(1, stellen(P26w(p))))} W</b>`,
  ],
  erklaerung: (p) => E(
    ['Der Stapler hebt die Last (Kraft magenta) um den Hubweg s (blau). Die Geschwindigkeit (orange) bestimmt die Leistung.', () => stapler({ F: `F_G = ${zahl(p.F)} kN`, s: `s = ${fmt(p.s)} mm`, t: `t = ${zahl(p.t)} min` })],
    [`${ohneZahlen('W = F_G · s', 'P = [W|t]')}. Gemischte Einheiten (kN, mm, min) zuerst in N, m und s umrechnen.`, () => stapler({ F: `F_G = ${fmt(p.F * 1000)} N`, s: `s = ${zahl(p.s / 1000, 3)} m`, t: `t = ${zahl(p.t * 60)} s` })],
    [`W = ${zahl(W26(p), exakt(W26(p), 2))} N · m, P = <b>${zahl(P26w(p), Math.max(1, stellen(P26w(p))))} W</b>.`, undefined],
  ),
});

// ---------- Schnittleistung: m/min in m/s ----------
interface P27 { Fc: number; vc: number }
const vcS = (p: P27) => p.vc / 60;
const Pc = (p: P27) => (p.Fc * vcS(p)) / 1000;
const fu27 = task<P27>({
  id: 'fu27', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Schnittleistung beim Drehen', src: RB('S. 28 Nr. 11'),
  // Buch S. 28 Nr. 11: 6365 N · 110 m/min → 11,67 kW
  gen: erst({ Fc: 6365, vc: 110 }, () => ({ Fc: rng(800, 9000, 5), vc: rng(40, 250, 5) })),
  draw: (p) => schnitt({ F: `F_c = ${fmt(p.Fc)} N`, v: `v_c = ${fmt(p.vc)} m/min` }),
  text: (p) => `Beim Drehen wirkt die Schnittkraft F_c = ${fmt(p.Fc)} N. Die Schnittgeschwindigkeit ist v_c = ${fmt(p.vc)} m/min. a) Rechne v_c in m/s um. b) Wie gross ist die Schnittleistung P_c in kW?<br>${gg(`F_c = ${fmt(p.Fc)} N, v_c = ${fmt(p.vc)} m/min`, 'a) v_c in m/s, b) P_c in kW')}`,
  asks: (p) => [{ k: 'a) v_c', unit: 'm/s', v: vcS(p), d: 3 }, { k: 'b) P_c', unit: 'kW', v: Pc(p), d: 2 }],
  fehler: (p) => [
    { ask: 0, v: p.vc * 60, msg: '1 min = 60 s. In einer Sekunde ist der Weg kleiner: durch 60 teilen.' },
    { ask: 1, v: (p.Fc * p.vc) / 1000, msg: `v_c steht in m/min. Für W = N · m/s zuerst in m/s umrechnen: ${fmt(p.vc)} : 60 = ${zahl(vcS(p), 3)} m/s.` },
  ],
  tipps: (p) => ['P = F · v gibt Watt nur mit F in N und v in m/s.', `${fmt(p.vc)} m/min : 60 = ${zahl(vcS(p), 3)} m/s.`, '1 kW = 1000 W.'],
  loesung: (p) => [
    ohneZahlen('P_c = F_c · v_c'),
    gg(`F_c = ${fmt(p.Fc)} N, v_c = ${fmt(p.vc)} m/min`, 'v_c in m/s, P_c in kW'),
    `a) v_c = ${fmt(p.vc)} m : 60 s = <b>${zahl(vcS(p), 3)} m/s</b>`,
    `b) P_c = ${fmt(p.Fc)} N · ${zahl(vcS(p), 3)} m/s = ${zahl(Pc(p) * 1000, 0)} W = <b>${zahl(Pc(p), 2)} kW</b>`,
  ],
  erklaerung: (p) => E(
    ['Die Schneide trennt einen Span ab. Die Schnittkraft F_c (magenta) wirkt gegen die Bewegung des Werkstücks (v_c, orange).', () => schnitt({ F: `F_c = ${fmt(p.Fc)} N`, v: `v_c = ${fmt(p.vc)} m/min` })],
    [`${ohneZahlen('P_c = F_c · v_c')}. Watt heisst N · m/s. Darum v_c zuerst in m/s: ${fmt(p.vc)} : 60 = ${zahl(vcS(p), 3)} m/s.`, () => schnitt({ F: `F_c = ${fmt(p.Fc)} N`, v: `v_c = ${zahl(vcS(p), 3)} m/s` })],
    [`P_c = ${fmt(p.Fc)} N · ${zahl(vcS(p), 3)} m/s = <b>${zahl(Pc(p), 2)} kW</b>.`, undefined],
  ),
});

// ---------- Zahlenwertgleichung M = 9550 · P : n ----------
interface P28 { P: number; n: number; M2: number; n2: number }
const M28 = (p: P28) => (9550 * p.P) / p.n;
const P28b = (p: P28) => (p.M2 * p.n2) / 9550;
const fu28 = task<P28>({
  id: 'fu28', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Zahlenwertgleichung: Drehmoment', src: RB('S. 24'),
  // Buch S. 24 Beispiel 3: P = 25 kW, n = 710/min → M = 336,27 N · m
  gen: erst({ P: 25, n: 710, M2: 150, n2: 1450 }, () => ({ P: pick([0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45]), n: pick([710, 930, 1400, 1450, 2850, 2900]), M2: rng(20, 400, 5), n2: pick([710, 960, 1440, 2880]) })),
  draw: (p) => motor({ P: `P = ${zahl(p.P)} kW`, n: `n = ${fmt(p.n)}/min`, M: 'M = ?' }),
  text: (p) => `Für Motoren gilt die Zahlenwertgleichung ${eq('M = 9550 · P : n')} (M in N · m, P in kW, n in 1/min). Die Einheiten sind fest vorgegeben.<br>a) Ein Motor leistet P = ${zahl(p.P)} kW bei n = ${fmt(p.n)}/min. Wie gross ist sein Drehmoment? b) Welche Leistung braucht ein Antrieb mit M = ${fmt(p.M2)} N · m bei n = ${fmt(p.n2)}/min?`,
  asks: (p) => [{ k: 'a) M', unit: 'N · m', v: M28(p), d: 2 }, { k: 'b) P', unit: 'kW', v: P28b(p), d: 2 }],
  fehler: (p) => [
    { ask: 0, v: (9550 * p.P) / (p.n / 60), msg: 'In der Zahlenwertgleichung steht n in 1/min. Nicht in 1/s umrechnen.' },
    { ask: 1, v: (9550 * p.M2) / p.n2, msg: 'Falsch umgestellt. Aus M = 9550 · P : n folgt P = M · n : 9550.' },
    { ask: 1, v: (p.M2 * p.n2) / 9550 / 60, msg: 'n bleibt in 1/min. In der Zahlenwertgleichung wird nichts umgerechnet.' },
  ],
  tipps: () => ['Eine Zahlenwertgleichung gilt nur mit genau den vorgeschriebenen Einheiten: M in N · m, P in kW, n in 1/min.', 'b) Umstellen: P = M · n : 9550.'],
  loesung: (p) => [
    ohneZahlen('M = [9550 · P|n]'),
    `a) M = 9550 · ${zahl(p.P)} : ${fmt(p.n)} = <b>${zahl(M28(p), 2)} N · m</b> (Zahlen ohne Einheiten einsetzen)`,
    `b) P = ${eq(alsHtml('[M · n|9550]'))} = ${fmt(p.M2)} · ${fmt(p.n2)} : 9550 = <b>${zahl(P28b(p), 2)} kW</b>`,
  ],
  erklaerung: (p) => E(
    ['Der Motor gibt an der Welle ein Drehmoment M (grün) ab und dreht mit der Drehzahl n (orange).', () => motor({ P: `P = ${zahl(p.P)} kW`, n: `n = ${fmt(p.n)}/min`, M: 'M = ?' })],
    [`${ohneZahlen('M = [9550 · P|n]')}. Das ist eine Zahlenwertgleichung: Die 9550 enthält schon alle Umrechnungen. Darum P in kW und n in 1/min einsetzen, ohne Einheiten.`, () => motor({ P: `P = ${zahl(p.P)} kW`, n: `n = ${fmt(p.n)}/min`, M: `M = ${zahl(M28(p), 2)} N · m` })],
    [`a) M = <b>${zahl(M28(p), 2)} N · m</b>. b) Umgestellt P = M · n : 9550 = <b>${zahl(P28b(p), 2)} kW</b>.`, undefined],
  ),
});

// ---------- Sicherungsblech: Schnittlänge und Scherfläche ----------
interface P29 { B: number; e: number; d: number; s: number }
const U29 = (p: P29) => 2 * p.e + Math.PI * p.B + 2 * Math.PI * p.d;
const fu29 = task<P29>({
  id: 'fu29', karte: 'rechnen', stufe: 3, familie: 'kette', title: 'Sicherungsblech: Scherfläche', src: RB('S. 34 Nr. 5'), knobel: true,
  // Buch S. 34 Nr. 5: Langloch 22 breit, Mittenabstand 30, zwei Löcher ⌀ 9,5, Blech 1 mm → S = 188,8 mm²
  gen: erst({ B: 22, e: 30, d: 9.5, s: 1 }, () => {
    const B = rng(16, 32, 2);
    return { B, e: rng(20, 50, 5), d: pick([5.5, 6.6, 9, 9.5, 11].filter((x) => x <= B - 8)), s: pick([0.5, 1, 1.5, 2]) };
  }),
  draw: (p) => sicherungsblech(p),
  text: (p) => `Ein Sicherungsblech (Langloch-Form mit zwei Bohrungen) wird in einem Hub ausgeschnitten und gelocht. Die Schnittlänge U ist die Summe aller Schnittlinien: Aussenkontur und beide Bohrungen. a) Wie lang ist U? b) Wie gross ist die Scherfläche S?<br>${gg(`Breite ${fmt(p.B)} mm, Mittenabstand ${fmt(p.e)} mm, Bohrungen ⌀ ${zahl(p.d)} mm, Blechdicke t = ${zahl(p.s)} mm`, 'a) U in mm, b) S in mm²')}`,
  asks: (p) => [{ k: 'a) U', unit: 'mm', v: U29(p), d: 2 }, { k: 'b) S', unit: 'mm²', v: U29(p) * p.s, d: 1 }],
  fehler: (p) => [
    { ask: 0, v: 2 * p.e + Math.PI * p.B, msg: 'Das ist nur die Aussenkontur. Die zwei Bohrungen werden im selben Hub geschnitten. Ihr Umfang gehört dazu.' },
    { ask: 0, v: 2 * p.e + Math.PI * p.B + Math.PI * p.d, msg: 'Es sind zwei Bohrungen: 2 · π · d.' },
    { ask: 0, v: 2 * p.e + (Math.PI * p.B) / 2 + 2 * Math.PI * p.d, msg: 'Die beiden Halbkreise der Langloch-Form ergeben zusammen einen ganzen Kreis: π · B.' },
  ],
  tipps: (p) => [
    'Die Aussenkontur besteht aus zwei Geraden (je so lang wie der Mittenabstand) und zwei Halbkreisen (zusammen ein Kreis).',
    `U = 2 · ${fmt(p.e)} mm + π · ${fmt(p.B)} mm + 2 · π · ${zahl(p.d)} mm`,
    'Scherfläche: Schnittlänge mal Blechdicke, S = U · t.',
  ],
  loesung: (p) => [
    ohneZahlen('U = 2 · e + π · B + 2 · π · d', 'S = U · t'),
    gg(`e = ${fmt(p.e)} mm, B = ${fmt(p.B)} mm, d = ${zahl(p.d)} mm, t = ${zahl(p.s)} mm`, 'U, S'),
    `a) U = 2 · ${fmt(p.e)} mm + π · ${fmt(p.B)} mm + 2 · π · ${zahl(p.d)} mm = ${zahl(2 * p.e, 1)} mm + ${zahl(Math.PI * p.B, 2)} mm + ${zahl(2 * Math.PI * p.d, 2)} mm = <b>${zahl(U29(p), 2)} mm</b>`,
    `b) S = ${zahl(U29(p), 2)} mm · ${zahl(p.s)} mm = <b>${zahl(U29(p) * p.s, 1)} mm²</b>`,
    'Annahme: Aussenkontur und Bohrungen werden im selben Hub geschnitten (Folgeschnitt oder Gesamtschnitt).',
  ],
  loesungsbild: (p) => sicherungsblech(p, true),
  erklaerung: (p) => E(
    ['Das Blech hat die Form eines Langlochs mit zwei Bohrungen. Geschnitten wird überall, wo das Werkzeug das Blech trennt.', () => sicherungsblech(p)],
    [`${ohneZahlen('U = 2 · e + π · B + 2 · π · d')}. Blau: alle Schnittlinien. Aussen zwei Geraden und ein ganzer Kreis (zwei Halbkreise), innen zwei Bohrungen.`, () => sicherungsblech(p, true)],
    [`U = ${zahl(U29(p), 2)} mm. Die Scherfläche ist die abgewickelte Schnittfläche: S = U · t = <b>${zahl(U29(p) * p.s, 1)} mm²</b>.`, undefined],
  ),
});

// ---------- Taschenrechner: Klammern ----------
interface P30 { a: number; c: number; h: number; o: number[] }
const A30 = (p: P30) => ((p.a + p.c) / 2) * p.h;
const MIA = (p: P30) => p.a + (p.c / 2) * p.h;
const fu30 = task<P30>({
  id: 'fu30', karte: 'rechnen', stufe: 2, familie: 'fehler', title: 'Taschenrechner: Klammer vergessen', src: 'Kreativ, Werte RB S. 33',
  // Buch S. 33: (200 + 150) : 2 · 120 = 21 000 mm² = 210 cm²
  gen: erst({ a: 200, c: 150, h: 120, o: mische(4) }, () => {
    const a = rng(80, 300, 10);
    return { a, c: rng(40, a - 20, 10), h: rng(40, 200, 5), o: mische(4) };
  }),
  draw: (p) => taschenrechner({ a: p.a, c: p.c, h: p.h, eingabe: `${p.a}+${p.c}÷2×${p.h}`, anzeige: fmt(MIA(p)) }),
  text: (p) => `Mia berechnet die Fläche eines Trapezes mit ${eq(alsHtml('A = [l_1 + l_2|2] · b'))}. Sie tippt ${p.a} + ${p.c} ÷ 2 × ${p.h} ein und erhält ${fmt(MIA(p))} mm². a) Welche Eingabe ist richtig? b) Wie gross ist A in cm²?<br>${gg(`l_1 = ${p.a} mm, l_2 = ${p.c} mm, b = ${p.h} mm`, 'A in cm²')}`,
  asks: (p) => [
    wahl('a) richtige Eingabe', p.o, `(${p.a} + ${p.c}) ÷ 2 × ${p.h}`, [
      [`${p.a} + ${p.c} ÷ 2 × ${p.h}`, `So rechnet der Rechner zuerst ${p.c} ÷ 2 × ${p.h} (Punkt vor Strich). Ergebnis ${fmt(MIA(p))}.`],
      [`${p.a} + ${p.c} ÷ (2 × ${p.h})`, `So teilt der Rechner ${p.c} durch ${2 * p.h}. Der Bruchstrich gilt für l_1 + l_2.`],
      [`(${p.a} + ${p.c}) ÷ (2 × ${p.h})`, `So landet b im Nenner. Mit b wird multipliziert. Ergebnis ${zahl((p.a + p.c) / (2 * p.h), 3)}.`],
    ]),
    { k: 'b) A', unit: 'cm²', v: A30(p) / 100, d: 2 },
  ],
  fehler: (p) => [
    { ask: 1, v: MIA(p) / 100, msg: 'Das ist das Resultat ohne Klammer. Der Bruchstrich wirkt wie eine Klammer: (l_1 + l_2) zuerst.' },
    { ask: 1, v: A30(p), msg: 'Das ist die Fläche in mm². 1 cm² = 100 mm²: durch 100 teilen.' },
    { ask: 1, v: A30(p) / 10, msg: 'Fläche: 2 Stellen pro Stufe. 1 cm² = 100 mm², nicht 10 mm².' },
  ],
  tipps: () => ['Der Taschenrechner rechnet Punkt vor Strich.', 'Der Bruchstrich ist eine versteckte Klammer. Was darüber steht, gehört in Klammern.', '1 cm² = 100 mm².'],
  loesung: (p) => [
    ohneZahlen('A = [l_1 + l_2|2] · b'),
    `Eingabe: (${p.a} + ${p.c}) ÷ 2 × ${p.h} = ${fmt(A30(p))}`,
    `A = ${eq(alsHtml(`[${p.a} mm + ${p.c} mm|2] · ${p.h} mm`))} = ${fmt(A30(p))} mm² = <b>${zahl(A30(p) / 100, 2)} cm²</b>`,
    `Mia hat ohne Klammer gerechnet: ${p.a} + ${p.c} ÷ 2 × ${p.h} = ${p.a} + ${fmt((p.c / 2) * p.h)} = ${fmt(MIA(p))}.`,
  ],
  erklaerung: (p) => E(
    ['Mia tippt die Formel ohne Klammer ein. Der Rechner rechnet Punkt vor Strich: zuerst ÷ und ×, dann +.', () => taschenrechner({ a: p.a, c: p.c, h: p.h, eingabe: `${p.a}+${p.c}÷2×${p.h}`, anzeige: fmt(MIA(p)) })],
    [`${ohneZahlen('A = [l_1 + l_2|2] · b')}. Der Bruchstrich ist eine versteckte Klammer: (l_1 + l_2) zuerst. Richtig: (${p.a} + ${p.c}) ÷ 2 × ${p.h} = ${fmt(A30(p))} mm².`, () => taschenrechner({ a: p.a, c: p.c, h: p.h, eingabe: `(${p.a}+${p.c})÷2×${p.h}`, anzeige: fmt(A30(p)), richtig: true })],
    [`A = ${fmt(A30(p))} mm² = <b>${zahl(A30(p) / 100, 2)} cm²</b>. Kontrolle: Das Trapez ist kleiner als das Rechteck l_1 · b = ${fmt(p.a * p.h)} mm².`, undefined],
  ),
});

// ---------- Was wäre wenn: doppelt so gross ----------
interface Fall { name: string; formel: string; z: string; hoch: 1 | 2 | -1; wert: string; einheit: string; lage: string }
const FAELLE: Fall[] = [
  { name: 'Kreisfläche', formel: 'A = [π · d²|4]', z: 'd', hoch: 2, wert: 'A', einheit: 'mm²', lage: 'Der Durchmesser eines Rundstabs' },
  { name: 'Bewegungsenergie', formel: 'W = [m · v²|2]', z: 'v', hoch: 2, wert: 'W', einheit: 'J', lage: 'Die Geschwindigkeit eines Fallhammers' },
  { name: 'Kreisumfang', formel: 'U = π · d', z: 'd', hoch: 1, wert: 'U', einheit: 'mm', lage: 'Der Durchmesser einer Riemenscheibe' },
  { name: 'Leistung am Widerstand', formel: 'P = [U²|R]', z: 'U', hoch: 2, wert: 'P', einheit: 'W', lage: 'Die Spannung an einem Heizwiderstand' },
  { name: 'Hebelgesetz', formel: 'F_2 = [F_1 · l_1|l_2]', z: 'l_2', hoch: -1, wert: 'F_2', einheit: 'N', lage: 'Der Hebelarm l_2 eines Umlenkhebels' },
];
interface P31 { f: number; k: number; alt: number }
const faktor31 = (p: P31) => p.k ** FAELLE[p.f].hoch;
const KWORT: Record<number, string> = { 2: 'doppelt so gross', 3: 'dreimal so gross', 0.5: 'halb so gross' };
const fu31 = task<P31>({
  id: 'fu31', karte: 'rechnen', stufe: 2, familie: 'waswaere', title: 'Was wäre wenn: doppelt so gross?', src: 'Kreativ',
  gen: () => ({ f: Math.floor(Math.random() * FAELLE.length), k: pick([2, 3, 0.5]), alt: rng(120, 950, 10) }),
  draw: (p) => faktorBild(FAELLE[p.f].formel, FAELLE[p.f].z, KWORT[p.k], FAELLE[p.f].name),
  text: (p) => {
    const c = FAELLE[p.f];
    return `${c.name}: ${eq(alsHtml(c.formel))}. ${c.lage} wird ${KWORT[p.k]}, alles andere bleibt gleich. a) Um welchen Faktor ändert sich ${c.wert}? b) Vorher war ${c.wert} = ${fmt(p.alt)} ${c.einheit}. Wie gross ist ${c.wert} jetzt?`;
  },
  asks: (p) => {
    const c = FAELLE[p.f], f = faktor31(p);
    return [{ k: `a) Faktor für ${c.wert}`, unit: '', v: f, d: exakt(f, 4) }, { k: `b) ${c.wert} neu`, unit: c.einheit, v: p.alt * f, d: exakt(p.alt * f, 2) }];
  },
  fehler: (p) => {
    const c = FAELLE[p.f], f = faktor31(p), out: { ask: number; v: number; msg: string }[] = [];
    const add = (ask: number, v: number, msg: string) => { if (Math.abs(v - (ask ? p.alt * f : f)) > Math.abs(ask ? p.alt * f : f) * 0.015) out.push({ ask, v, msg }); };
    if (c.hoch === 2) { add(0, p.k, `${c.z} steht im Quadrat. Der Faktor wird darum auch quadriert: ${zahl(p.k)}² = ${zahl(f, 4)}.`); add(1, p.alt * p.k, `${c.z} steht im Quadrat. Der Faktor wird darum auch quadriert: ${zahl(p.k)}² = ${zahl(f, 4)}.`); }
    if (c.hoch === -1) { add(0, p.k, `${c.z} steht im Nenner. Wird ${c.z} grösser, wird ${c.wert} kleiner: Faktor 1 : ${zahl(p.k)}.`); add(1, p.alt * p.k, `${c.z} steht im Nenner. Wird ${c.z} grösser, wird ${c.wert} kleiner.`); }
    if (c.hoch === 1) add(0, p.k * p.k, `${c.z} steht nicht im Quadrat. ${c.wert} ändert sich im gleichen Mass wie ${c.z}.`);
    return out;
  },
  tipps: (p) => {
    const c = FAELLE[p.f];
    return [`Schau, wie ${c.z} in der Formel steht: einfach, im Quadrat oder im Nenner?`, `Setze für ${c.z} einfach ${zahl(p.k)} · ${c.z} ein und vergleiche mit vorher.`];
  },
  loesung: (p) => {
    const c = FAELLE[p.f], f = faktor31(p);
    const wie = c.hoch === 2 ? `${c.z} steht im Quadrat: Faktor ${zahl(p.k)}² = ${zahl(f, 4)}` : c.hoch === -1 ? `${c.z} steht im Nenner: Faktor 1 : ${zahl(p.k)} = ${zahl(f, 4)}` : `${c.z} steht einfach da: Faktor ${zahl(f, 4)}`;
    return [ohneZahlen(c.formel), `a) ${wie}`, `b) ${c.wert} = ${fmt(p.alt)} ${c.einheit} · ${zahl(f, 4)} = <b>${zahl(p.alt * f, exakt(p.alt * f, 2))} ${c.einheit}</b>`];
  },
  erklaerung: (p) => {
    const c = FAELLE[p.f], f = faktor31(p);
    return E(
      [`${c.name}: ${eq(alsHtml(c.formel))}. Gesucht: Was passiert mit ${c.wert}, wenn ${c.z} ${KWORT[p.k]} wird?`, () => faktorBild(c.formel, c.z, KWORT[p.k], c.name)],
      [`${ohneZahlen(c.formel)}. ${c.hoch === 2 ? `${c.z} steht im Quadrat. Aus ${zahl(p.k)} · ${c.z} wird im Quadrat ${zahl(f, 4)} · ${c.z}².` : c.hoch === -1 ? `${c.z} steht im Nenner. Ein grösserer Nenner gibt einen kleineren Wert.` : `${c.z} steht einfach da. ${c.wert} ändert sich im gleichen Mass.`}`, undefined],
      [`Faktor ${zahl(f, 4)}: ${c.wert} = ${fmt(p.alt)} ${c.einheit} · ${zahl(f, 4)} = <b>${zahl(p.alt * f, exakt(p.alt * f, 2))} ${c.einheit}</b>.`, undefined],
    );
  },
});

export const RECHNEN: Task[] = [fu24, fu25, fu26, fu27, fu28, fu29, fu30, fu31];
