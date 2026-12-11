// Aufgaben nach Rechenbuch Metall S. 76 (Drehmoment, Hebelgesetz), S. 262 (Teil B, Hebelgesetz) und
// QN «Kräfte, Drehmoment und Hebelgesetz», Nr. 5 (Ansatz wählen) — Abgleich P27, 11.12.2026. Eigene Texte und Bilder.
// Schreibweise: RB ΣM_l = ΣM_r, an der Tafel ΣM↺ = ΣM↻ (gleiche Bedeutung).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C, balken, blatt, bolzen, el, kraft as kraft0, line, massH, massV, moment, txt, zahnrad } from '../../../core/draw/svg';
import { hebel } from './bilder';
import { W, dreh } from '../rb-hilfe';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const rad = (a: number) => (a * Math.PI) / 180;
const kraft = (s: S, x1: number, y1: number, x2: number, y2: number, lab?: string, lx = 0, ly = 0, o: A = {}) =>
  kraft0(s, x1, y1, x2, y2, lab, lx, ly, { 'font-size': 18, ...o });
const kl = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 17, ...o });
const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number) => {
  massH(s, x1, x2, y, '', ya);
  txt(s, (x1 + x2) / 2, y - 6, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': 17 });
};

/** Kettenrad mit Kette oben, Zugkraft F und Drehmoment M. */
function kettenrad(p: { d: number }, o: { F: string; M: string }) {
  const s = blatt(300, 'Kettenrad mit Zugkraft in der Kette');
  const cx = 220, cy = 160, r = 95;
  zahnrad(s, cx, cy, r, 18, { fill: C.STAHL });
  s.append(el('circle', { cx, cy, r: 22, fill: C.GESTELL, stroke: '#555' }));
  bolzen(s, cx, cy);
  // Kette oben tangential nach rechts
  for (let x = cx; x < 560; x += 18) s.append(el('rect', { x, y: cy - r - 7, width: 16, height: 10, rx: 4, fill: 'none', stroke: '#444', 'stroke-width': 2 }));
  kraft(s, 440, cy - r - 30, 560, cy - r - 30, o.F, 440, cy - r - 42);
  moment(s, cx, cy, 50, true);
  txt(s, cx - r - 12, cy - 40, o.M, { fill: C.M, 'font-weight': 600, 'text-anchor': 'end', 'font-size': 18 });
  massV(s, cy - r, cy + r, cx + r + 50, '', cx + 4);
  const ty = cy, tx = cx + r + 44;
  txt(s, tx, ty, `ø ${p.d}`, { 'text-anchor': 'middle', fill: C.L, 'font-size': 17, transform: `rotate(-90 ${tx} ${ty})` });
  return s;
}

/** Zange (zweiseitiger Hebel): Gelenk D, Handkraft F_1 bei l_1, Schneide bei l_2. */
function zange(o: { F1: string; F2: string; l1: string; l2: string }) {
  const s = blatt(280, 'Zange als zweiseitiger Hebel');
  const dx = 250, dy = 130;
  // zwei Schenkel, leicht geöffnet
  [[-1, 1], [1, -1]].forEach(([a]) => {
    s.append(el('path', { d: `M${dx - 150},${dy - 14 * a} L${dx},${dy} L${dx + 330},${dy + 28 * a}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 12, 'stroke-linecap': 'round' }));
    s.append(el('path', { d: `M${dx + 140},${dy + 12 * a} L${dx + 330},${dy + 28 * a}`, fill: 'none', stroke: '#e07a2f', 'stroke-width': 13, 'stroke-linecap': 'round' }));
  });
  bolzen(s, dx, dy);
  kl(s, dx - 8, dy + 40, 'D', { 'font-weight': 600 });
  // Draht an der Schneide
  s.append(el('circle', { cx: dx - 110, cy: dy, r: 6, fill: '#777' }));
  kraft(s, dx + 300, dy - 90, dx + 300, dy - 34, o.F1, dx + 312, dy - 62);
  kraft(s, dx - 110, dy - 70, dx - 110, dy - 12, o.F2, dx - 98, dy - 50);
  mH(s, dx, dx + 300, dy + 100, o.l1, dy + 40);
  mH(s, dx - 110, dx, dy + 100, o.l2, dy + 14);
  return s;
}

/** Nussknacker (einseitiger Hebel): Gelenk links, Nuss bei l_2, Hand bei l_1. */
function nussknacker(o: { F1: string; F2: string; l1: string; l2: string }) {
  const s = blatt(290, 'Nussknacker als einseitiger Hebel');
  const gx = 90, gy = 140, L = 430;
  s.append(el('path', { d: `M${gx},${gy} L${gx + L},${gy - 34}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 12, 'stroke-linecap': 'round' }));
  s.append(el('path', { d: `M${gx},${gy} L${gx + L},${gy + 34}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 12, 'stroke-linecap': 'round' }));
  bolzen(s, gx, gy);
  kl(s, gx - 10, gy + 40, 'D', { 'font-weight': 600 });
  const nx = gx + 170;
  s.append(el('ellipse', { cx: nx, cy: gy, rx: 16, ry: 13, fill: '#b98b52', stroke: '#6b4f1d', 'stroke-width': 2 }));
  kraft(s, gx + L - 20, gy - 110, gx + L - 20, gy - 44, o.F1, gx + L - 30, gy - 86, { 'text-anchor': 'end' });
  kraft(s, nx, gy - 26, nx, gy - 84, o.F2, nx + 14, gy - 64);
  mH(s, gx, gx + L - 20, gy + 120, o.l1, gy + 40);
  mH(s, gx, nx, gy + 86, o.l2, gy + 20);
  kl(s, nx + 26, gy + 6, 'Nuss', { 'font-size': 16 });
  return s;
}

/** Winkelhebel in Lage a (Arm waagrecht) und Lage b (Arm senkrecht). */
function lagen(o: { F1: string; l1: string; l2: string; F2: string }) {
  const s = blatt(320, 'Winkelhebel in zwei Lagen');
  const teil = (cx: number, cy: number, lage: 'a' | 'b') => {
    const a1 = 130, a2 = 110;
    s.append(el('rect', { x: cx - 18, y: cy - 14, width: 36, height: 36, rx: 4, fill: C.GESTELL, stroke: '#555' }));
    if (lage === 'a') {
      balken(s, cx - 8, cx + a1 + 10, cy, 14);
      s.append(el('rect', { x: cx - 7, y: cy - a2 - 10, width: 14, height: a2 + 10, rx: 7, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
      kraft(s, cx + a1, cy - 80, cx + a1, cy - 10, o.F1, cx + a1 - 10, cy - 88, { 'text-anchor': 'middle' });
      kraft(s, cx - 10, cy - a2, cx - 80, cy - a2, o.F2, cx - 60, cy - a2 - 14, { 'text-anchor': 'middle' });
      mH(s, cx, cx + a1, cy + 52, o.l1, cy + 10);
      massV(s, cy - a2, cy, cx + 30, '', cx + 8);
      txt(s, cx + 24, cy - a2 / 2, o.l2, { fill: C.L, 'font-size': 17, 'text-anchor': 'middle', transform: `rotate(-90 ${cx + 24} ${cy - a2 / 2})` });
    } else {
      // um 90° gedreht: der Arm mit F_1 zeigt nach oben, F_1 wirkt durch den Drehpunkt
      s.append(el('rect', { x: cx - 7, y: cy - a1 - 10, width: 14, height: a1 + 10, rx: 7, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
      balken(s, cx - a2 - 10, cx + 8, cy, 14);
      kraft(s, cx, cy - a1 - 70, cx, cy - a1 - 6, o.F1, cx + 12, cy - a1 - 40);
      line(s, cx, cy - a1, cx, cy + 40, { stroke: C.F, 'stroke-dasharray': '6 4' });
    }
    bolzen(s, cx, cy);
    kl(s, cx - 50, 300, `Lage ${lage}`, { 'font-weight': 600 });
  };
  teil(170, 220, 'a');
  teil(500, 250, 'b');
  return s;
}

/** Winkelhebel wie im QN: Arm a schräg, F_1 waagrecht, F_2 senkrecht im Abstand d. Nur Buchstaben. */
function ansatz(p: { phi: number }) {
  const s = blatt(330, 'Winkelhebel: wirksame Hebelarme suchen');
  const Dx = 330, Dy = 250, a = 200, ph = rad(p.phi), Px = Dx - a * Math.cos(ph), Py = Dy - a * Math.sin(ph), d = 120;
  s.append(el('rect', { x: Dx - 20, y: Dy - 16, width: 40, height: 40, rx: 4, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('path', { d: `M${Px},${Py} L${Dx},${Dy} L${Dx + d},${Dy}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: `M${Px},${Py} L${Dx},${Dy} L${Dx + d},${Dy}`, fill: 'none', stroke: C.STAHL, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  bolzen(s, Dx, Dy);
  txt(s, Dx + 6, Dy + 46, 'D', { 'font-weight': 600, 'font-size': 18 });
  kraft(s, Px - 90, Py, Px - 8, Py, 'F_1', Px - 60, Py - 14);
  kraft(s, Dx + d, Dy - 70, Dx + d, Dy - 10, 'F_2', Dx + d + 12, Dy - 50);
  // Längen nur mit Buchstaben
  txt(s, (Px + Dx) / 2 - 18, (Py + Dy) / 2 + 2, 'a', { fill: C.L, 'font-size': 19, 'font-weight': 600, 'text-anchor': 'end' });
  massV(s, Py, Dy, Dx + 70, '', Px + 10);
  txt(s, Dx + 62, (Py + Dy) / 2, 'b', { fill: C.L, 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
  massH(s, Px, Dx, Dy + 62, '', Py + 10, Dy + 10);
  txt(s, (Px + Dx) / 2, Dy + 56, 'c', { fill: C.L, 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
  massH(s, Dx, Dx + d, Dy + 62, '', Dy + 10);
  txt(s, Dx + d / 2, Dy + 56, 'd', { fill: C.L, 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
  line(s, Px, Py, Dx + 90, Py, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  return s;
}

/** Versuchsreihe am zweiseitigen Hebel (RB S. 262, Tabelle 1). Unbekannt: F1, l1, F2 oder l2. */
export type Reihe = { typ: 'F1' | 'l1' | 'F2' | 'l2'; F1: number; l1: number; F2: number; l2: number };
const wert = (p: Reihe) => (p.typ === 'F2' ? (p.F1 * p.l1) / p.l2 : p.typ === 'l2' ? (p.F1 * p.l1) / p.F2 : p.typ === 'F1' ? (p.F2 * p.l2) / p.l1 : (p.F2 * p.l2) / p.F1);
const falsch = (p: Reihe) => (p.typ === 'F2' ? (p.F1 * p.l2) / p.l1 : p.typ === 'l2' ? (p.F2 * p.l1) / p.F1 : p.typ === 'F1' ? (p.F2 * p.l1) / p.l2 : (p.F1 * p.l2) / p.F2);

export const RB: Task[] = [
  task({
    id: 'd21', karte: 'moment', stufe: 1, familie: 'rechnen', src: 'Rechenbuch S. 76, Nr. 1',
    title: 'Kettentrieb: Zugkraft in der Kette',
    gen: erst({ M: 144, d: 120 }, () => ({ M: pick([60, 96, 144, 180]), d: pick([80, 100, 120, 160]) })),
    draw: (p) => kettenrad(p, { F: 'F = ?', M: `M = ${p.M} N·m` }),
    text: (p) => `Ein Kettenrad mit dem Teilkreisdurchmesser ${l('d = ' + p.d + ' mm')} überträgt das Drehmoment ${m('M = ' + p.M + ' N·m')}. Wie gross ist die Zugkraft F in der Kette?`,
    asks: (p) => [{ k: 'F', unit: 'N', v: (2 * p.M) / (p.d / 1000) }],
    fehler: (p) => [
      { ask: 0, v: p.M / (p.d / 1000), msg: 'Der Hebelarm ist der Radius r = d : 2, nicht der Durchmesser.' },
      { ask: 0, v: (2 * p.M) / p.d, msg: 'M steht in N·m, d in mm. Rechne d zuerst in m um.' },
    ],
    tipps: () => ['Die Kette greift am Radius an.', 'M = F · r, also F = M : r.', 'r = d : 2 in m.'],
    loesung: (p) => {
      const r = p.d / 2000;
      return [
        `geg: ${m('M = ' + p.M + ' N·m')}, ${l('d = ' + p.d + ' mm')}, r = ${fmt(r, 3)} m. ges: F`,
        `Formel: ${eq(f('F') + ' = ' + m('M') + ' : ' + l('r'))}`,
        `${eq(f('F') + ' = ' + p.M + ' N·m : ' + fmt(r, 3) + ' m = ' + f(fmt(p.M / r) + ' N'))}`,
      ];
    },
  }),

  task({
    id: 'd22', karte: 'einseitig', stufe: 1, familie: 'rechnen', src: 'Rechenbuch S. 262, Teil B Nr. 4',
    title: 'Zange: Kraft an der Schneide',
    gen: erst({ F1: 18, l1: 120, l2: 50 }, () => ({ F1: pick([15, 18, 20, 25, 30]), l1: pick([100, 120, 150]), l2: pick([20, 30, 40, 50]) })),
    draw: (p) => zange({ F1: `F_1 = ${p.F1} N`, F2: 'F_2 = ?', l1: `l_1 = ${fmt(p.l1 / 10)} cm`, l2: `l_2 = ${fmt(p.l2 / 10)} cm` }),
    text: (p) => `Mit einer Zange wird ein dünner Draht durchtrennt. Die Handkraft ist ${f('F_1 = ' + p.F1 + ' N')} im Abstand ${l('l_1 = ' + fmt(p.l1 / 10) + ' cm')} vom Gelenk. Die Schneide sitzt ${l('l_2 = ' + fmt(p.l2 / 10) + ' cm')} vom Gelenk entfernt. Berechne a) das Drehmoment der Handkraft und b) die Kraft F_2 an der Schneide.`,
    asks: (p) => [
      { k: 'a) M', unit: 'N·m', v: (p.F1 * p.l1) / 1000 },
      { k: 'b) F_2', unit: 'N', v: (p.F1 * p.l1) / p.l2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.F1 * p.l1, msg: 'Das sind N·mm. Für N·m den Hebelarm in m einsetzen.' },
      { ask: 1, v: (p.F1 * p.l2) / p.l1, msg: 'Die Hebelarme sind vertauscht. Der lange Arm l_1 gehört zur kleinen Handkraft: F_2 = F_1 · l_1 : l_2.' },
    ],
    tipps: () => ['Die Zange ist ein zweiseitiger Hebel. Das Gelenk ist der Drehpunkt.', 'ΣM_l = ΣM_r (an der Tafel ΣM↺ = ΣM↻): F_1 · l_1 = F_2 · l_2.', 'F_2 = F_1 · l_1 : l_2. Gleiche Einheiten für l_1 und l_2.'],
    loesung: (p) => [
      `geg: ${f('F_1 = ' + p.F1 + ' N')}, ${l('l_1 = ' + fmt(p.l1 / 10) + ' cm')}, ${l('l_2 = ' + fmt(p.l2 / 10) + ' cm')}. ges: M, F_2`,
      `Formel: ${eq(m('M') + ' = ' + f('F_1') + ' · ' + l('l_1'))} und ${eq(f('F_1') + ' · ' + l('l_1') + ' = ' + f('F_2') + ' · ' + l('l_2'))}`,
      `a) ${eq(m('M') + ' = ' + p.F1 + ' N · ' + fmt(p.l1 / 1000, 2) + ' m = ' + m(fmt((p.F1 * p.l1) / 1000, 2) + ' N·m'))}`,
      `b) ${eq(f('F_2') + ' = ' + p.F1 + ' N · ' + fmt(p.l1 / 10) + ' cm : ' + fmt(p.l2 / 10) + ' cm = ' + f(fmt((p.F1 * p.l1) / p.l2, 1) + ' N'))}`,
    ],
  }),

  task({
    id: 'd23', karte: 'einseitig', stufe: 1, familie: 'begruenden', src: 'Rechenbuch S. 262, Teil B Nr. 5',
    title: 'Nussknacker: einseitiger Hebel',
    gen: erst({ F1: 22, l1: 100, l2: 40, o: 1 }, () => ({ F1: pick([15, 20, 22, 25, 30]), l1: pick([100, 120, 140]), l2: pick([30, 35, 40, 50]), o: dreh() })),
    draw: (p) => nussknacker({ F1: `F_1 = ${p.F1} N`, F2: 'F_2 = ?', l1: `l_1 = ${fmt(p.l1 / 10)} cm`, l2: `l_2 = ${fmt(p.l2 / 10)} cm` }),
    text: (p) => `Eine Baumnuss wird mit dem Nussknacker geöffnet. Die Handkraft ist ${f('F_1 = ' + p.F1 + ' N')}, ihr Hebelarm ${l('l_1 = ' + fmt(p.l1 / 10) + ' cm')}. Die Nuss liegt ${l('l_2 = ' + fmt(p.l2 / 10) + ' cm')} vom Gelenk entfernt. a) Welche Hebelart ist der Nussknacker? b) Wie gross ist die Kraft F_2 auf die Nuss?`,
    asks: (p) => [
      W('a) Hebelart', p.o, 'einseitiger Hebel', [
        ['zweiseitiger Hebel', 'Beim zweiseitigen Hebel liegt der Drehpunkt zwischen den Kräften (Zange, Wippe). Hier liegen Hand und Nuss auf der gleichen Seite.'],
        ['Winkelhebel', 'Ein Winkelhebel hat zwei Arme, die einen Winkel bilden. Beim Nussknacker liegen beide Kräfte auf demselben geraden Arm.'],
      ]),
      { k: 'b) F_2', unit: 'N', v: (p.F1 * p.l1) / p.l2 },
    ],
    fehler: (p) => [
      { ask: 1, v: (p.F1 * p.l2) / p.l1, msg: 'Die Hebelarme sind vertauscht. Die Nuss sitzt näher am Gelenk, darum ist F_2 grösser als F_1.' },
      { ask: 1, v: (p.F1 * (p.l1 - p.l2)) / p.l2, msg: 'Beide Hebelarme werden vom Gelenk aus gemessen, nicht von der Nuss bis zur Hand.' },
    ],
    tipps: () => ['Wo liegt der Drehpunkt? Liegen beide Kräfte auf der gleichen Seite?', 'Hebelarme immer vom Drehpunkt aus messen.', 'F_1 · l_1 = F_2 · l_2.'],
    loesung: (p) => [
      'a) Der Drehpunkt liegt am Ende. Hand und Nuss liegen auf der gleichen Seite: einseitiger Hebel.',
      `Formel: ${eq(f('F_1') + ' · ' + l('l_1') + ' = ' + f('F_2') + ' · ' + l('l_2'))}`,
      `b) ${eq(f('F_2') + ' = ' + p.F1 + ' N · ' + fmt(p.l1 / 10) + ' cm : ' + fmt(p.l2 / 10) + ' cm = ' + f(fmt((p.F1 * p.l1) / p.l2, 1) + ' N'))}`,
    ],
  }),

  task({
    id: 'd24', karte: 'gleichgewicht', stufe: 2, familie: 'umgekehrt', src: 'Rechenbuch S. 262, Teil B Nr. 2 (Versuchsreihe)',
    title: 'Versuchsreihe am Hebel: fehlenden Wert berechnen',
    gen: erst<Reihe>({ typ: 'F2', F1: 15, l1: 50, F2: 0, l2: 40 }, () => {
      const typ = pick(['F1', 'l1', 'F2', 'l2'] as const);
      let F1 = 0, l1 = 0, l2 = 0;
      do { F1 = pick([10, 15, 20, 30, 40]); l1 = pick([20, 25, 30, 40, 50]); l2 = pick([20, 25, 30, 40, 50]); } while (l1 === l2);
      return { typ, F1, l1, l2, F2: (F1 * l1) / l2 };
    }),
    draw: (p) => {
      const z = (k: Reihe['typ'], t: string) => (p.typ === k ? '?' : t);
      return hebel({ l1: p.l1, lr: p.l2 }, {
        kiste: true,
        f1: `F_1 = ${z('F1', fmt(p.F1, 2) + ' N')}`,
        d1: `l_1 = ${z('l1', fmt(p.l1) + ' cm')}`,
        rechts: [[p.l2, `F_2 = ${z('F2', fmt(p.F2, 2) + ' N')}`]],
        masse: [[p.l2, `l_2 = ${z('l2', fmt(p.l2) + ' cm')}`, 0]],
      });
    },
    text: (p) => {
      const t: Record<Reihe['typ'], string> = { F1: `F_1 = ?`, l1: `l_1 = ?`, F2: `F_2 = ?`, l2: `l_2 = ?` };
      const g = [p.typ !== 'F1' && f('F_1 = ' + fmt(p.F1, 2) + ' N'), p.typ !== 'l1' && l('l_1 = ' + fmt(p.l1) + ' cm'), p.typ !== 'F2' && f('F_2 = ' + fmt(p.F2, 2) + ' N'), p.typ !== 'l2' && l('l_2 = ' + fmt(p.l2) + ' cm')].filter(Boolean).join(', ');
      return `Versuch am zweiseitigen Hebel: Links hängt eine Masse (Kraft F_1), rechts zieht ein Kraftmesser senkrecht nach unten (F_2). Der Hebel steht waagrecht im Gleichgewicht. Gemessen: ${g}. Berechne ${t[p.typ]}.`;
    },
    asks: (p) => [{ k: p.typ.replace(/(\d)/, '_$1'), unit: p.typ[0] === 'F' ? 'N' : 'cm', v: wert(p) }],
    fehler: (p) => [{ ask: 0, v: falsch(p), msg: 'Du hast über Kreuz gerechnet. Kraft mal ihr eigener Hebelarm: F_1 · l_1 = F_2 · l_2. Dann umstellen.' }],
    tipps: (p) => [
      'Im Gleichgewicht: linksdrehendes Moment = rechtsdrehendes Moment.',
      'F_1 · l_1 = F_2 · l_2.',
      p.typ === 'F2' ? 'F_2 = F_1 · l_1 : l_2' : p.typ === 'l2' ? 'l_2 = F_1 · l_1 : F_2' : p.typ === 'F1' ? 'F_1 = F_2 · l_2 : l_1' : 'l_1 = F_2 · l_2 : F_1',
    ],
    loesung: (p) => {
      const v = wert(p);
      const um = p.typ === 'F2' ? `F_2 = F_1 · l_1 : l_2 = ${fmt(p.F1)} N · ${fmt(p.l1)} cm : ${fmt(p.l2)} cm` : p.typ === 'l2' ? `l_2 = F_1 · l_1 : F_2 = ${fmt(p.F1)} N · ${fmt(p.l1)} cm : ${fmt(p.F2, 2)} N`
        : p.typ === 'F1' ? `F_1 = F_2 · l_2 : l_1 = ${fmt(p.F2, 2)} N · ${fmt(p.l2)} cm : ${fmt(p.l1)} cm` : `l_1 = F_2 · l_2 : F_1 = ${fmt(p.F2, 2)} N · ${fmt(p.l2)} cm : ${fmt(p.F1)} N`;
      return [
        `Formel: ${eq(f('F_1') + ' · ' + l('l_1') + ' = ' + f('F_2') + ' · ' + l('l_2'))} (ΣM_l = ΣM_r, an der Tafel ΣM↺ = ΣM↻)`,
        `${eq(um + ' = ' + fmt(v, 2) + (p.typ[0] === 'F' ? ' N' : ' cm'))}`,
        'Probe: Beide Momente müssen gleich gross sein.',
      ];
    },
  }),

  task({
    id: 'd25', karte: 'gleichgewicht', stufe: 2, familie: 'bild', src: 'Rechenbuch S. 76, Beispiel Winkelhebel',
    title: 'Winkelhebel in zwei Lagen: Wann ist M = 0?',
    gen: erst({ F1: 250, l1: 200, l2: 250, o: 2 }, () => ({ F1: pick([150, 200, 250, 300]), l1: pick([150, 200, 240]), l2: pick([180, 250, 300]), o: dreh() })),
    draw: (p) => lagen({ F1: `F_1 = ${p.F1} N`, F2: 'F_2', l1: `l_1 = ${p.l1}`, l2: `l_2 = ${p.l2}` }),
    text: (p) => `Am Winkelhebel greift die senkrechte Kraft ${f('F_1 = ' + p.F1 + ' N')} an. In Lage a ist der Arm waagrecht (${l('l_1 = ' + p.l1 + ' mm')}). In Lage b ist der Hebel um 90° gedreht, F_1 wirkt jetzt durch den Drehpunkt. a) Welches Drehmoment erzeugt F_1 in Lage a? b) Welches Drehmoment erzeugt F_1 in Lage b? c) Wie gross muss die waagrechte Kraft F_2 am senkrechten Arm (${l('l_2 = ' + p.l2 + ' mm')}) in Lage a sein, damit Gleichgewicht herrscht?`,
    asks: (p) => [
      { k: 'a) M', unit: 'N·m', v: (p.F1 * p.l1) / 1000 },
      W('b) M in Lage b', p.o, '0 N·m, die Wirkungslinie geht durch den Drehpunkt', [
        [`${fmt((p.F1 * p.l1) / 1000)} N·m, die Kraft und der Hebelarm bleiben gleich`, 'Massgebend ist der senkrechte Abstand zur Wirkungslinie. Er ist in Lage b null.'],
        [`${fmt((p.F1 * p.l1) / 2000)} N·m, der Arm steht jetzt schräg zur Wirkungslinie`, 'Der Arm steht nicht schräg, er liegt genau auf der Wirkungslinie. Der wirksame Hebelarm ist null.'],
      ]),
      { k: 'c) F_2', unit: 'N', v: (p.F1 * p.l1) / p.l2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.F1 * p.l1, msg: 'Das sind N·mm. Für N·m durch 1000 teilen.' },
      { ask: 2, v: (p.F1 * p.l2) / p.l1, msg: 'Die Hebelarme sind vertauscht: F_1 · l_1 = F_2 · l_2.' },
    ],
    tipps: () => [
      'Wirksame Hebellänge = senkrechter Abstand vom Drehpunkt zur Wirkungslinie der Kraft.',
      'Geht die Wirkungslinie durch den Drehpunkt, ist dieser Abstand null.',
      'Gleichgewicht: ΣM_l = ΣM_r, also F_1 · l_1 = F_2 · l_2.',
    ],
    loesung: (p) => [
      `Formel: ${eq(m('M') + ' = ' + f('F') + ' · ' + l('l'))} und ${eq(f('F_1') + ' · ' + l('l_1') + ' = ' + f('F_2') + ' · ' + l('l_2'))}`,
      `a) ${eq(m('M') + ' = ' + p.F1 + ' N · ' + fmt(p.l1 / 1000, 3) + ' m = ' + m(fmt((p.F1 * p.l1) / 1000, 2) + ' N·m'))}`,
      `b) ${eq(m('M') + ' = ' + p.F1 + ' N · 0 m = ' + m('0 N·m'))}. Die Kraft drückt nur auf das Lager.`,
      `c) ${eq(f('F_2') + ' = ' + p.F1 + ' N · ' + p.l1 + ' mm : ' + p.l2 + ' mm = ' + f(fmt((p.F1 * p.l1) / p.l2, 1) + ' N'))}`,
    ],
  }),

  task({
    id: 'd26', karte: 'gleichgewicht', stufe: 2, familie: 'begruenden', src: 'nach QN «Kräfte, Drehmoment und Hebelgesetz», Nr. 5',
    title: 'Winkelhebel: Welcher Ansatz ist richtig?',
    gen: () => {
      const phi = pick([50, 55, 60, 65]), a = pick([300, 400, 500]);
      return { phi, a, b: Math.round(a * Math.sin(rad(phi))), c: Math.round(a * Math.cos(rad(phi))), d: pick([120, 150, 180]), F1: pick([200, 300, 400]), o: dreh() };
    },
    draw: (p) => ansatz(p),
    text: (p) => `Am Winkelhebel wirkt die waagrechte Kraft ${f('F_1 = ' + p.F1 + ' N')} am Ende des schrägen Arms. F_2 wirkt senkrecht. Die Längen sind ${l('a = ' + p.a + ' mm')}, ${l('b = ' + p.b + ' mm')}, ${l('c = ' + p.c + ' mm')} und ${l('d = ' + p.d + ' mm')}. a) Welcher Ansatz für das Gleichgewicht ist richtig? b) Wie gross ist F_2?`,
    asks: (p) => [
      W('a) Ansatz', p.o, 'F_2 = F_1 · b : d', [
        ['F_2 = F_1 · a : d', 'a ist die Länge des Arms, aber nicht der senkrechte Abstand zur Wirkungslinie von F_1.'],
        ['F_2 = F_1 · c : d', 'c ist waagrecht. F_1 wirkt auch waagrecht. Der wirksame Hebelarm steht senkrecht zur Kraft: b.'],
        ['F_2 = F_1 · d : c', 'Hier sind die Arme vertauscht und c ist nicht der wirksame Arm von F_1.'],
        ['F_2 = F_1 · d : b', 'Die Arme sind vertauscht. Jede Kraft mal ihr eigener Hebelarm: F_1 · b = F_2 · d.'],
      ]),
      { k: 'b) F_2', unit: 'N', v: (p.F1 * p.b) / p.d },
    ],
    fehler: (p) => [
      { ask: 1, v: (p.F1 * p.a) / p.d, msg: 'Du hast die Armlänge a genommen. Wirksam ist der senkrechte Abstand b zur Wirkungslinie von F_1.' },
      { ask: 1, v: (p.F1 * p.c) / p.d, msg: 'c liegt parallel zu F_1. Der wirksame Hebelarm steht senkrecht zur Kraft: b.' },
    ],
    tipps: () => [
      'Suche für jede Kraft den senkrechten Abstand vom Drehpunkt D zu ihrer Wirkungslinie.',
      'F_1 ist waagrecht: der Abstand ist senkrecht gemessen. F_2 ist senkrecht: der Abstand ist waagrecht gemessen.',
      'F_1 · b = F_2 · d.',
    ],
    loesung: (p) => [
      `Formel: ${eq(f('F_1') + ' · ' + l('b') + ' = ' + f('F_2') + ' · ' + l('d'))}`,
      `a) Der wirksame Hebelarm von F_1 ist b (senkrecht zur waagrechten Kraft), der von F_2 ist d. Also ${eq(f('F_2') + ' = ' + f('F_1') + ' · ' + l('b') + ' : ' + l('d'))}.`,
      `b) ${eq(f('F_2') + ' = ' + p.F1 + ' N · ' + p.b + ' mm : ' + p.d + ' mm = ' + f(fmt((p.F1 * p.b) / p.d) + ' N'))}`,
    ],
  }),
];
