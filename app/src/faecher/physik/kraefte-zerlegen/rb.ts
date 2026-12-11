// Aufgaben nach Rechenbuch Metall S. 73–74 (Zerlegen, Kranausleger), S. 277 (Teil C, Tragkette) und
// QN «Kräfte, Drehmoment und Hebelgesetz», Nr. 7 (Ansatz wählen) — Abgleich P27, 11.12.2026. Eigene Texte und Bilder.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C, blatt, bolzen, el, kraft as kraft0, line, seil, txt } from '../../../core/draw/svg';
import * as B from './bilder';
import { W, dreh } from '../rb-hilfe';

type S = SVGSVGElement;
const G = 9.81;
const rad = (a: number) => (a * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;
const kraft = (s: S, x1: number, y1: number, x2: number, y2: number, lab?: string, lx = 0, ly = 0, o: Record<string, string | number> = {}) =>
  kraft0(s, x1, y1, x2, y2, lab, lx, ly, { 'font-size': 18, ...o });

/** Last (Rohr) an zwei Kettensträngen am Haken. g = Winkel zwischen den Strängen. */
function anschlag(g: number, o: { oben?: string; strang?: string; last: string; rohr?: boolean }) {
  const s = blatt(330, 'Last an zwei Strängen am Haken');
  const hx = 320, hy = 95, h = 130, half = rad(g / 2), dx = h * Math.tan(half), yL = hy + h;
  // Seil nach oben
  seil(s, hx, 10, hx, hy - 14);
  s.append(el('path', { d: `M${hx},${hy - 14} q-14,0 -14,14 q0,14 14,14`, fill: 'none', stroke: '#555', 'stroke-width': 5 }));
  bolzen(s, hx, hy);
  if (o.oben) kraft(s, hx + 16, hy - 20, hx + 16, 16, o.oben, hx + 26, 40);
  line(s, hx, hy, hx - dx, yL, { stroke: '#555', 'stroke-width': 3, 'stroke-dasharray': '7 3' });
  line(s, hx, hy, hx + dx, yL, { stroke: '#555', 'stroke-width': 3, 'stroke-dasharray': '7 3' });
  // Winkel zwischen den Strängen
  const ra = 42;
  s.append(el('path', { d: `M${hx - ra * Math.sin(half)},${hy + ra * Math.cos(half)} A${ra},${ra} 0 0 0 ${hx + ra * Math.sin(half)},${hy + ra * Math.cos(half)}`, fill: 'none', stroke: C.INK }));
  txt(s, hx, hy + ra + 22, `${g}°`, { 'text-anchor': 'middle', 'font-size': 18 });
  // Last
  if (o.rohr) {
    s.append(el('rect', { x: hx - dx - 60, y: yL, width: 2 * dx + 120, height: 46, rx: 23, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    s.append(el('ellipse', { cx: hx + dx + 37, cy: yL + 23, rx: 10, ry: 21, fill: '#fff', stroke: C.STAHLRAND }));
  } else {
    s.append(el('rect', { x: hx - dx - 40, y: yL, width: 2 * dx + 80, height: 50, rx: 4, fill: C.GESTELL, stroke: '#555' }));
  }
  kraft(s, hx, yL + 30, hx, yL + 100, o.last, hx + 12, yL + 90);
  if (o.strang) {
    const t = 0.55, sx = hx + dx * t, sy = hy + h * t, ux = Math.sin(half), uy = Math.cos(half);
    kraft(s, sx + 14, sy - 6, sx + 14 - ux * 60, sy - 6 - uy * 60, o.strang, sx + 30, sy - 26);
  }
  return s;
}

export const RB: Task[] = [
  task({
    id: 'z25', karte: 'streben', stufe: 2, familie: 'rechnen', src: 'Rechenbuch S. 73 und 74, Beispiel Kranausleger',
    title: 'Kranausleger: Zugstab und Druckstab',
    gen: erst({ F: 1200, h: 400, b: 700, Mk: 60 }, () => ({ F: pick([900, 1200, 1500, 2000]), h: pick([300, 400, 500]), b: pick([600, 700, 800, 900]), Mk: pick([30, 50, 60]) })),
    draw: (p) => B.kran(p, { FG: `F = ${fmt(p.F)} N`, F1: 'Zugstab', F2: 'Druckstab' }),
    text: (p) => `Ein Kranausleger an der Wand trägt die Last ${f('F = ' + fmt(p.F) + ' N')}. Der schräge Zugstab ist ${l('h = ' + p.h + ' mm')} über dem waagrechten Druckstab (${l('b = ' + p.b + ' mm')}) befestigt. a) Wie lang wird der Pfeil von F im Krafteck mit M_k = ${p.Mk} N/mm? b) Wie gross ist der Winkel α zwischen Zugstab und Druckstab? Berechne c) die Zugkraft F_z und d) die Druckkraft F_d.`,
    asks: (p) => {
      const a = Math.atan(p.h / p.b);
      return [
        { k: 'a) l', unit: 'mm', v: p.F / p.Mk },
        { k: 'b) α', unit: '°', v: deg(a) },
        { k: 'c) F_z', unit: 'N', v: p.F / Math.sin(a) },
        { k: 'd) F_d', unit: 'N', v: p.F / Math.tan(a) },
      ];
    },
    fehler: (p) => {
      const a = Math.atan(p.h / p.b);
      return [
        { ask: 2, v: p.F * Math.sin(a), msg: 'Im Krafteck ist F_z die längste Seite (Hypotenuse). Darum F_z = F : sin α, nicht F · sin α.' },
        { ask: 2, v: p.F / Math.cos(a), msg: 'F liegt dem Winkel α gegenüber. Darum sin α = F : F_z.' },
        { ask: 3, v: p.F * Math.tan(a), msg: 'tan α = F : F_d. Umgestellt: F_d = F : tan α.' },
        { ask: 1, v: deg(Math.atan(p.b / p.h)), msg: 'Das ist der Winkel an der Wand. Zwischen den Stäben gilt tan α = h : b.' },
      ];
    },
    tipps: () => [
      'Die Kräfte wirken in Richtung der Stäbe. Das Krafteck ist ein rechtwinkliges Dreieck wie der Lageplan.',
      'tan α = h : b. Pfeillänge l = F : M_k.',
      'sin α = F : F_z und tan α = F : F_d.',
    ],
    loesung: (p) => {
      const a = Math.atan(p.h / p.b);
      return [
        `geg: ${f('F = ' + fmt(p.F) + ' N')}, ${l('h = ' + p.h + ' mm')}, ${l('b = ' + p.b + ' mm')}, M_k = ${p.Mk} N/mm. ges: l, α, F_z, F_d`,
        `Formel: ${eq('tan α = ' + l('h') + ' : ' + l('b'))}, ${eq(f('F_z') + ' = ' + f('F') + ' : sin α')}, ${eq(f('F_d') + ' = ' + f('F') + ' : tan α')}`,
        `a) ${eq(l('l') + ' = ' + fmt(p.F) + ' N : ' + p.Mk + ' N/mm = ' + l(fmt(p.F / p.Mk, 1) + ' mm'))}`,
        `b) ${eq('tan α = ' + p.h + ' mm : ' + p.b + ' mm = ' + fmt(p.h / p.b, 3))}, ${eq('α = ' + fmt(deg(a), 1) + '°')}`,
        `c) ${eq(f('F_z') + ' = ' + fmt(p.F) + ' N : sin ' + fmt(deg(a), 2) + '° = ' + f(fmt(p.F / Math.sin(a)) + ' N'))}`,
        `d) ${eq(f('F_d') + ' = ' + fmt(p.F) + ' N : tan ' + fmt(deg(a), 2) + '° = ' + f(fmt(p.F / Math.tan(a)) + ' N'))}`,
        'Zeichnerisch: Pfeil F zeichnen, durch Anfang und Ende die Stabrichtungen legen. Schnittpunkt S. Die Seiten AS und SE messen und mal M_k rechnen.',
      ];
    },
  }),

  task({
    id: 'z26', karte: 'symmetrisch', stufe: 2, familie: 'rechnen', src: 'Rechenbuch S. 277, Teil C Nr. 2',
    title: 'Tragkette: Rohr am Baggerseil',
    gen: erst({ m: 2.5, g: 60 }, () => ({ m: pick([1.2, 1.8, 2.5, 3.2]), g: pick([45, 60, 75, 100]) })),
    draw: (p) => anschlag(p.g, { last: `m = ${fmt(p.m)} t`, oben: 'F_S = ?', strang: 'F = ?', rohr: true }),
    text: (p) => `Ein Rohr mit ${'m = ' + fmt(p.m) + ' t'} hängt an einer Kette. Die Kette umschlingt das Rohr. Ihre zwei Stränge gehen zum Haken des Baggerseils und bilden dort den Winkel ${p.g}°. Berechne a) die Zugkraft F_S im Baggerseil und b) die Zugkraft F in einem Kettenstrang (in kN).`,
    asks: (p) => {
      const FG = p.m * 1000 * G;
      return [
        { k: 'a) F_S', unit: 'kN', v: FG / 1000 },
        { k: 'b) F', unit: 'kN', v: FG / 1000 / (2 * Math.cos(rad(p.g / 2))) },
      ];
    },
    fehler: (p) => {
      const FG = (p.m * 1000 * G) / 1000;
      return [
        { ask: 0, v: (p.m * G) / 1000, msg: 'Die Masse steht in t. 1 t = 1000 kg. Erst dann F_G = m · g.' },
        { ask: 1, v: FG / 2, msg: 'Die Stränge ziehen schräg. Jeder Strang trägt mehr als die Hälfte: F = F_G : (2 · cos(γ : 2)).' },
        { ask: 1, v: FG / (2 * Math.sin(rad(p.g / 2))), msg: 'γ : 2 ist der Winkel zur Senkrechten. Die senkrechte Teilkraft ist F · cos(γ : 2), nicht F · sin.' },
      ];
    },
    tipps: () => [
      'Das Baggerseil trägt das ganze Rohr: F_S = F_G = m · g.',
      'Jeder Strang trägt die Hälfte der senkrechten Last: F · cos(γ : 2) = F_G : 2.',
      'F = F_G : (2 · cos(γ : 2)). γ : 2 ist der Winkel eines Strangs zur Senkrechten.',
    ],
    loesung: (p) => {
      const FG = p.m * 1000 * G, F = FG / (2 * Math.cos(rad(p.g / 2)));
      return [
        `geg: m = ${fmt(p.m)} t = ${fmt(p.m * 1000)} kg, γ = ${p.g}°, g = 9,81 m/s². ges: F_S, F`,
        `Formel: ${eq(f('F_S') + ' = m · g')} und ${eq(f('F') + ' = ' + f('F_S') + ' : (2 · cos(γ : 2))')}`,
        `a) ${eq(f('F_S') + ' = ' + fmt(p.m * 1000) + ' kg · 9,81 m/s² = ' + fmt(FG) + ' N = ' + f(fmt(FG / 1000, 2) + ' kN'))}`,
        `b) ${eq(f('F') + ' = ' + fmt(FG / 1000, 2) + ' kN : (2 · cos ' + fmt(p.g / 2, 1) + '°) = ' + f(fmt(F / 1000, 2) + ' kN'))}`,
      ];
    },
  }),

  task({
    id: 'z27', karte: 'symmetrisch', stufe: 1, familie: 'begruenden', src: 'nach QN «Kräfte, Drehmoment und Hebelgesetz», Nr. 7',
    title: 'Tragseil: Welcher Ansatz ist richtig?',
    gen: erst({ a: 120, Fr: 18, o: 0 }, () => ({ a: pick([60, 100, 120]) /* nicht 90°: dort sin = cos */, Fr: pick([12, 15, 18, 24]), o: dreh() })),
    draw: (p) => anschlag(p.a, { last: 'G', oben: `F_r = ${p.Fr} kN`, strang: 'F_1 = ?' }),
    text: (p) => `Ein Behälter hängt an einem Tragseil, das am Haken einen Winkel α = ${p.a}° bildet. Im Hakenseil wirkt ${f('F_r = ' + p.Fr + ' kN')}. a) Mit welchem Ansatz berechnest du die Kraft F_1 in einem Seilstrang? b) Wie gross ist F_1?`,
    asks: (p) => {
      const h = p.a / 2;
      return [
        W('a) richtiger Ansatz', p.o, `F_1 = F_r : (2 · cos ${h}°)`, [
          [`F_1 = F_r : (2 · sin ${h}°)`, 'Die senkrechte Teilkraft eines Strangs liegt am Winkel α : 2 an (Ankathete). Darum cos, nicht sin.'],
          [`F_1 = F_r : (2 · cos ${p.a}°)`, 'Der ganze Winkel α gehört nicht in die Formel. Jeder Strang ist nur um α : 2 gegen die Senkrechte geneigt.'],
          [`F_1 = F_r · (cos ${h}° : 2)`, 'Die senkrechte Teilkraft F_1 · cos(α : 2) trägt F_r : 2. Nach F_1 umgestellt wird durch 2 · cos geteilt, nicht multipliziert.'],
          [`F_1 = (2 · cos ${h}°) : F_r`, 'Kraft im Nenner ergibt keine Kraft. F_r gehört in den Zähler.'],
        ]),
        { k: 'b) F_1', unit: 'kN', v: p.Fr / (2 * Math.cos(rad(h))) },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: p.Fr / 2, msg: 'Die halbe Last gilt nur, wenn beide Stränge senkrecht hängen. Bei α = ' + p.a + '° ist F_1 grösser.' },
    ],
    tipps: () => [
      'Jeder Strang ist um α : 2 gegen die Senkrechte geneigt.',
      'Die senkrechten Teilkräfte beider Stränge tragen zusammen F_r: 2 · F_1 · cos(α : 2) = F_r.',
      'Nach F_1 umstellen.',
    ],
    loesung: (p) => {
      const h = p.a / 2, F1 = p.Fr / (2 * Math.cos(rad(h)));
      return [
        `Formel: ${eq(f('F_1') + ' = ' + f('F_r') + ' : (2 · cos(α : 2))')}`,
        `a) ${eq('2 · ' + f('F_1') + ' · cos ' + h + '° = ' + f('F_r'))}, also ${eq(f('F_1') + ' = F_r : (2 · cos ' + h + '°)')}`,
        `b) ${eq(f('F_1') + ' = ' + p.Fr + ' kN : (2 · cos ' + h + '°) = ' + f(fmt(F1, 2) + ' kN'))}`,
        p.a === 120 ? 'Bei 120° ist jeder Strang gleich stark belastet wie das Hakenseil: cos 60° = 0,5.' : 'Je grösser α, desto grösser F_1. Ab 120° trägt jeder Strang mehr als die ganze Last.',
      ];
    },
  }),
];
