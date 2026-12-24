// w13: Reklameschild, Strebe oben oder unten. Abgleich mit dem Arbeitsbuch Physik 2018 (216/3–4), 22.12.2026.
// Eigenes Bild (Referenz Bildkatalog: K0776, K0777). Test: tests/kraefte-ap-buch.test.ts
// Das Lösungsbuch rechnet 216/3 mit F_G · tan α = 160 N. Das ist falsch: α liegt zwischen den Stäben, also F_G : tan α = 63 N wie bei 216/4.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { C, LB, blatt, bolzen, el, gross, kraft, massH, ref, seil, stab, txt } from '../../../core/draw/svg';
import { erst } from '../../../core/erst';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';

interface P13 { m: number; s1: number; s2: number; o: number[][] }
const g = 9.81;
export const schild = (FG: number, s1: number, s2: number) => { const a = Math.acos(s2 / s1); return { a: (a * 180) / Math.PI, waag: FG / Math.tan(a), schraeg: FG / Math.sin(a) }; };

/** Zwei Aufhängungen nebeneinander. farbe: Zugstab/Druckstab beschriften (Lösung). */
function bild(p: P13, loesung = false) {
  const s = blatt(450, 'Reklameschild an zwei Gestängen');
  const h = Math.sqrt(p.s1 ** 2 - p.s2 ** 2), k = Math.min(170 / h, 150 / p.s2);
  [0, 1].forEach((i) => {
    const xw = 60 + i * 320, b = p.s2 * k, hh = h * k, yo = 100, yP = i === 0 ? yo + hh : yo, yS = i === 0 ? yo : yo + hh, xP = xw + b;
    s.append(el('rect', { x: xw - 22, y: 78, width: 22, height: 320, fill: ref(s, 'hat'), stroke: '#555', 'stroke-width': LB.breit }));
    stab(s, xw, yP, xP, yP, 9);
    stab(s, xw, yS, xP, yP, 9);
    // Im Bild 2 hängt das Schild tiefer, damit es den schrägen Stab nicht verdeckt
    const t = i ? hh + 14 : 46;
    seil(s, xP, yP, xP, yP + t);
    s.append(el('rect', { x: xP - 38, y: yP + t, width: 76, height: 40, rx: 4, fill: C.HOLZ, stroke: C.INK, 'stroke-width': LB.breit }));
    txt(s, xP, yP + t + 27, 'CAFÉ', { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 700 });
    [[xw, yP], [xw, yS], [xP, yP]].forEach(([x, y]) => bolzen(s, x, y));
    txt(s, xP + 12, yP - 8, 'P', { 'font-size': 20, 'font-weight': 700 });
    txt(s, xw - 20, 32, `Bild ${i + 1}`, { 'font-size': 19, 'font-weight': 700 });
    const mx = (xw + xP) / 2, my = (yP + yS) / 2;
    if (loesung) {
      const schmal = i === 1 && b < 100; // sonst läuft das Seil durch «Druck»
      txt(s, schmal ? xw + 15 : i ? xw + b * 0.25 + 14 : mx + 16, schmal ? yS - 2 : i ? yS - hh * 0.25 + 22 : my - 8, i ? 'Druck' : 'Zug', { 'font-size': 19, 'font-weight': 700, fill: i ? C.M : C.F });
      txt(s, mx, i ? yP - 14 : yP + 28, i ? 'Zug' : 'Druck', { 'font-size': 19, 'font-weight': 700, fill: i ? C.F : C.M, 'text-anchor': 'middle' });
      kraft(s, xP, yP + t + 42, xP, yP + t + 84, 'F_G', xP + 10, yP + t + 76, { 'font-size': 19 });
    } else {
      txt(s, i ? xw + b * 0.25 + 14 : mx + 16, i ? yS - hh * 0.25 + 22 : my - 8, 's_1', { 'font-size': 20, fill: C.L, 'font-weight': 600 });
      if (i) massH(s, xw, xP, 64, 's_2', yP - 8);
      else massH(s, xw, xP, yP + 112, 's_2', yP + 10, yP + 90);
    }
  });
  return gross(s, 18);
}

const W13 = task<P13>({
  id: 'w13', karte: 'strebe', stufe: 2, familie: 'waswaere', title: 'Reklameschild: Was wäre, wenn die Strebe unten ist?', src: 'nach Arbeitsbuch Physik 216/3, 216/4',
  gen: erst({ m: 10, s1: 1.5, s2: 0.8, o: ord(4, 4) }, () => { const [s1, s2] = pick([[1.5, 0.8], [1.2, 0.7], [1.0, 0.6], [1.3, 0.5], [1.4, 0.9]]); return { m: pick([8, 12, 15, 20, 25]), s1, s2, o: ord(4, 4) }; }),
  draw: (p) => bild(p),
  loesungsbild: (p) => bild(p, true),
  text: (p) => `Ein Schild mit m = ${p.m} kg hängt an einem Gestänge. Im Bild 1 ist der schräge Stab oben, im Bild 2 unten. Die Längen sind gleich: schräg ${l(`s_1 = ${fmt(p.s1, 2)} m`)}, waagrecht ${l(`s_2 = ${fmt(p.s2, 2)} m`)} (g = 9,81 m/s²). a) Wie werden die Stäbe im Bild 1 beansprucht? b) Und im Bild 2? c) Wie gross ist die Kraft im waagrechten Stab? d) Wie gross ist die Kraft im schrägen Stab?`,
  asks: (p) => {
    const q = schild(p.m * g, p.s1, p.s2);
    const opt = (k: string, o: number[], oben: boolean) => W(k, o, oben ? 'schräg Zug, waagrecht Druck' : 'schräg Druck, waagrecht Zug', [
      [oben ? 'schräg Druck, waagrecht Zug' : 'schräg Zug, waagrecht Druck', oben ? 'Der schräge Stab hält das Schild von oben. Er wird gezogen.' : 'Der schräge Stab stützt das Schild von unten. Er wird gedrückt.'],
      ['schräg Zug, waagrecht Zug', 'Dann zögen beide Stäbe den Punkt P zur Wand. Waagrecht gäbe es kein Gleichgewicht.'],
      ['schräg Druck, waagrecht Druck', 'Dann drückten beide Stäbe den Punkt P von der Wand weg. Waagrecht gäbe es kein Gleichgewicht.'],
    ]);
    return [opt('a) Bild 1', p.o[0], true), opt('b) Bild 2', p.o[1], false), { k: 'c) F_waagrecht', unit: 'N', v: q.waag }, { k: 'd) F_schräg', unit: 'N', v: q.schraeg }];
  },
  fehler: (p) => {
    const G = p.m * g, a = Math.acos(p.s2 / p.s1);
    return [
      { ask: 2, v: G * Math.tan(a), msg: 'Tangens verkehrt herum. α liegt zwischen den zwei Stäben. F_G liegt gegenüber von α, die waagrechte Kraft liegt an α.' },
      { ask: 2, v: (G * p.s2) / p.s1, msg: 'Im Kräftedreieck ist F_G die senkrechte Seite, nicht die schräge.' },
      { ask: 3, v: G / Math.cos(a), msg: 'F_G liegt gegenüber von α. Darum der Sinus, nicht der Cosinus.' },
      { ask: 3, v: G, msg: 'Der schräge Stab trägt F_G mit seinem senkrechten Anteil. Seine Kraft ist grösser als F_G.' },
    ];
  },
  tipps: () => ['Stell dir vor, der schräge Stab wäre ein Seil. In welchem Bild hält das noch? Dort wird er gezogen.', 'Winkel zwischen den Stäben: cos α = s_2 : s_1.', 'Punkt P freimachen: senkrecht trägt nur der schräge Stab. F_schräg · sin α = F_G. Waagrecht: F_G : tan α.'],
  loesung: (p) => {
    const G = p.m * g, q = schild(G, p.s1, p.s2);
    return [
      `Formel ohne Zahlen: ${eq('cos α = s_2 : s_1')}, ${eq(`${f('F_waagrecht')} = ${f('F_G')} : tan α`)}, ${eq(`${f('F_schräg')} = ${f('F_G')} : sin α`)}`,
      'a) Bild 1: Der schräge Stab hält von oben. Er zieht. Der waagrechte Stab drückt P von der Wand weg.',
      'b) Bild 2: Der schräge Stab stützt von unten. Er drückt. Der waagrechte Stab zieht P zur Wand.',
      `${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${fmt(G, 1)} N`)}, ${eq(`cos α = ${fmt(p.s2, 2)} m : ${fmt(p.s1, 2)} m`)}, ${eq(`α = ${fmt(q.a, 1)}°`)}`,
      `c) ${eq(`${f('F_waagrecht')} = ${fmt(G, 1)} N : tan ${fmt(q.a, 1)}° = ${f(`<b>${fmt(q.waag, 1)} N</b>`)}`)}`,
      `d) ${eq(`${f('F_schräg')} = ${fmt(G, 1)} N : sin ${fmt(q.a, 1)}° = ${f(`<b>${fmt(q.schraeg)} N</b>`)}`)}`,
      'Die Beträge sind in beiden Bildern gleich. Nur Zug und Druck tauschen. Ein Seil passt nur dort, wo gezogen wird. Ein langer Druckstab kann knicken.',
    ];
  },
});

export const ABGLEICH_AP: Task[] = sauber([W13]);
