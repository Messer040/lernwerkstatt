// Aufgaben nach Rechenbuch Metall S. 78 (Lagerkräfte, 4 Schritte) und S. 277 (Teil C Nr. 4, Gabelstapler)
// — Abgleich P27, 11.12.2026. Schreibweise wie an der Tafel: ΣM↻ = ΣM↺ und ↑F = ↓F (RB: ΣM_l = ΣM_r).
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C, blatt, boden, el, kiste, kraft as kraft0, massH, txt } from '../../../core/draw/svg';
import * as B from './bilder';
import { W, dreh } from '../rb-hilfe';

type S = SVGSVGElement;
const G = 9.81;
const kraft = (s: S, x1: number, y1: number, x2: number, y2: number, lab?: string, lx = 0, ly = 0, o: Record<string, string | number> = {}) =>
  kraft0(s, x1, y1, x2, y2, lab, lx, ly, { 'font-size': 18, ...o });
const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number) => {
  massH(s, x1, x2, y, '', ya);
  txt(s, (x1 + x2) / 2, y - 6, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': 17 });
};

/** Gabelstapler von der Seite: Last vorne links, Vorderachse V, Schwerpunkt S, Hinterachse H. */
function stapler(p: { a: number; b: number; l: number }, o: { FL: string; FS: string; FV: string; FH: string }) {
  const s = blatt(370, 'Gabelstapler mit Last');
  const k = 300 / (p.a + p.l), xV = 90 + p.a * k, xH = xV + p.l * k, xS = xV + p.b * k, xL = xV - p.a * k, yG = 250, rr = 24;
  boden(s, 40, yG, 560, 12);
  // Körper
  s.append(el('rect', { x: xV - 20, y: yG - 110, width: xH - xV + 60, height: 70, rx: 10, fill: '#f2c14e', stroke: '#8a6a1a' }));
  s.append(el('rect', { x: xV + 20, y: yG - 190, width: 80, height: 80, fill: 'none', stroke: '#555', 'stroke-width': 4 }));
  // Mast und Gabel
  s.append(el('rect', { x: xV - 34, y: yG - 200, width: 12, height: 180, fill: '#777' }));
  s.append(el('rect', { x: xL - 50, y: yG - 34, width: xV - 34 - xL + 50, height: 6, fill: '#555' }));
  kiste(s, xL - 44, yG - 34 - 70, 88, 70);
  [xV, xH].forEach((x) => {
    s.append(el('circle', { cx: x, cy: yG - rr, r: rr, fill: '#333' }));
    s.append(el('circle', { cx: x, cy: yG - rr, r: 8, fill: '#ccc' }));
  });
  // Schwerpunkt S
  s.append(el('circle', { cx: xS, cy: yG - 80, r: 8, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, xS + 12, yG - 86, 'S', { 'font-size': 18, 'font-weight': 600 });
  kraft(s, xL, yG - 140, xL, yG - 108, o.FL, xL - 10, yG - 150, { 'text-anchor': 'middle' });
  kraft(s, xS, yG - 72, xS, yG - 6, o.FS, xS - 12, yG - 50, { 'text-anchor': 'end' });
  kraft(s, xV, yG + 62, xV, yG + 14, o.FV, xV - 10, yG + 54, { 'text-anchor': 'end' });
  kraft(s, xH, yG + 62, xH, yG + 14, o.FH, xH + 10, yG + 54);
  mH(s, xL, xV, 26, `a = ${p.a}`, yG - 160);
  mH(s, xV, xS, 26, `b = ${p.b}`, yG - 200);
  mH(s, xV, xH, yG + 100, `l = ${p.l}`, yG + 10);
  return s;
}

export const RB: Task[] = [
  task({
    id: 'l35', karte: 'kragarm', stufe: 3, familie: 'kette', src: 'nach Rechenbuch S. 277, Teil C Nr. 4',
    title: 'Gabelstapler: Kipplast und Achslasten',
    // Buch: m = 1,7 t, S 2100 mm hinter, Last 1200 mm vor der Vorderachse, Last 2 t.
    // Radstand: Buchbild 4 bemasst 3500 mm von der Last bis zur Hinterachse, also l = 3500 − 1200 = 2300 mm (steht im Aufgabentext).
    gen: erst({ mS: 1.7, mL: 2, a: 1200, b: 2100, l: 2300 }, () => {
      const l = pick([1400, 1600, 1800]), b = Math.round((l * pick([0.5, 0.6, 0.7])) / 10) * 10, a = pick([450, 500, 600]), mS = pick([1.5, 1.7, 2.2]);
      const mK = (mS * b) / a; // Kipplast in t
      return { mS, a, b, l, mL: Math.round(mK * pick([0.5, 0.6, 0.7]) * 10) / 10 };
    }),
    draw: (p) => stapler(p, { FL: `m_L = ${fmt(p.mL)} t`, FS: `m_S = ${fmt(p.mS)} t`, FV: 'F_V = ?', FH: 'F_H = ?' }),
    text: (p) => `Ein Gabelstapler hat die Masse ${'m_S = ' + fmt(p.mS) + ' t'}. Sein Schwerpunkt S liegt ${l('b = ' + p.b + ' mm')} hinter der Vorderachse, der Schwerpunkt der Last ${l('a = ' + p.a + ' mm')} vor der Vorderachse. Der Radstand ist ${l('l = ' + p.l + ' mm')}. a) Bei welcher Gewichtskraft F′ der Last würde der Stapler kippen? b) Wie gross sind die Achslasten F_V und F_H beim Heben einer Last von ${fmt(p.mL)} t?`,
    asks: (p) => {
      const FS = p.mS * G, FL = p.mL * G, FH = (FS * p.b - FL * p.a) / p.l;
      return [
        { k: "a) F′", unit: 'kN', v: (FS * p.b) / p.a },
        { k: 'b) F_V', unit: 'kN', v: FS + FL - FH },
        { k: 'b) F_H', unit: 'kN', v: FH },
      ];
    },
    fehler: (p) => {
      const FS = p.mS * G, FL = p.mL * G;
      return [
        { ask: 0, v: (FS * p.a) / p.b, msg: 'Die Hebelarme sind vertauscht. Kippen um die Vorderachse: F′ · a = F_S · b.' },
        { ask: 1, v: FS + FL, msg: 'Die Hinterachse trägt auch noch etwas. ↑F = ↓F: F_V + F_H = F_S + F_L.' },
        { ask: 2, v: (FS * p.b + FL * p.a) / p.l, msg: 'Die Last vorne dreht in die andere Richtung als der Stapler. Ihr Moment kommt auf die andere Seite der Gleichung.' },
      ];
    },
    tipps: () => [
      'Der Stapler kippt um die Vorderachse. Dort liegt der Drehpunkt. Beim Kippen hebt die Hinterachse ab: F_H = 0.',
      'Kippen: F′ · a = F_S · b. Achslasten: Drehpunkt V, ΣM↻ = ΣM↺: F_H · l + F_L · a = F_S · b.',
      '↑F = ↓F: F_V + F_H = F_S + F_L.',
    ],
    loesung: (p) => {
      const FS = p.mS * G, FL = p.mL * G, FK = (FS * p.b) / p.a, FH = (FS * p.b - FL * p.a) / p.l, FV = FS + FL - FH;
      return [
        `geg: F_S = ${fmt(p.mS)} t · 9,81 = ${fmt(FS, 2)} kN, F_L = ${fmt(p.mL)} t · 9,81 = ${fmt(FL, 2)} kN, a = ${p.a} mm, b = ${p.b} mm, l = ${p.l} mm. ges: F′, F_V, F_H`,
        `Formel: ${eq(f("F′") + ' · ' + l('a') + ' = ' + f('F_S') + ' · ' + l('b'))}`,
        `a) Drehpunkt V, F_H = 0: ${eq(f("F′") + ' = ' + fmt(FS, 2) + ' kN · ' + p.b + ' mm : ' + p.a + ' mm = ' + f(fmt(FK, 2) + ' kN'))} (≈ ${fmt(FK / G, 2)} t)`,
        `b) Drehpunkt V, ΣM↻ = ΣM↺: ${eq(f('F_H') + ' · ' + l('l') + ' + ' + f('F_L') + ' · ' + l('a') + ' = ' + f('F_S') + ' · ' + l('b'))}`,
        `${eq(f('F_H') + ' = (' + fmt(FS, 2) + ' · ' + p.b + ' − ' + fmt(FL, 2) + ' · ' + p.a + ') kN·mm : ' + p.l + ' mm = ' + f(fmt(FH, 2) + ' kN'))}`,
        `↑F = ↓F: ${eq(f('F_V') + ' = ' + fmt(FS, 2) + ' kN + ' + fmt(FL, 2) + ' kN − ' + fmt(FH, 2) + ' kN = ' + f(fmt(FV, 2) + ' kN'))}`,
        'Die Vorderachse trägt fast alles. Je schwerer die Last, desto weniger drückt die Hinterachse auf den Boden.',
      ];
    },
  }),

  task({
    id: 'l36', karte: 'zwei', stufe: 1, familie: 'begruenden', src: 'nach Rechenbuch S. 78 (4 Schritte) und QN «Kräfte, Drehmoment und Hebelgesetz», Nr. 5',
    title: 'Träger mit zwei Lasten: Welcher Ansatz stimmt?',
    gen: erst({ l: 560, l1: 210, l2: 380, F1: 2, F2: 3.1, o: 3 }, () => {
      const L = pick([2000, 2400, 3000]);
      return { l: L, l1: L * pick([0.2, 0.25, 0.3]), l2: L * pick([0.6, 0.7, 0.75]), F1: pick([4, 5, 6, 8]), F2: pick([3, 7, 9, 10]), o: dreh() };
    }),
    draw: (p) => B.traeger({ l: p.l, loads: [{ x: p.l1, F: p.F1, lab: `F_1 = ${fmt(p.F1)} kN` }, { x: p.l2, F: p.F2, lab: `F_2 = ${fmt(p.F2)} kN` }] }, {
      segs: [`${fmt(p.l1)}`, `${fmt(p.l2 - p.l1)}`, `${fmt(p.l - p.l2)}`], tot: `l = ${fmt(p.l)}`,
    }),
    text: (p) => `Ein Träger (Getriebewelle) liegt in A und B. Er trägt ${f('F_1 = ' + fmt(p.F1) + ' kN')} bei ${l('l_1 = ' + fmt(p.l1) + ' mm')} und ${f('F_2 = ' + fmt(p.F2) + ' kN')} bei ${l('l_2 = ' + fmt(p.l2) + ' mm')}, beide von A aus gemessen. Lagerabstand ${l('l = ' + fmt(p.l) + ' mm')}. a) Du legst den Drehpunkt in A. Welcher Ansatz ΣM↻ = ΣM↺ stimmt? b) Berechne F_B und c) F_A.`,
    asks: (p) => {
      const FB = (p.F1 * p.l1 + p.F2 * p.l2) / p.l;
      return [
        W('a) Ansatz um A', p.o, 'F_B · l = F_1 · l_1 + F_2 · l_2', [
          ['F_B · l = F_1 · l_2 + F_2 · l_1', 'Die Hebelarme sind vertauscht. Jede Kraft hat ihren eigenen Abstand zum Drehpunkt.'],
          ['F_A · l = F_1 · l_1 + F_2 · l_2', 'F_A greift im Drehpunkt A an. Ihr Hebelarm ist null, sie fällt weg.'],
          ['F_B = F_1 · l_1 + F_2 · l_2', 'Links steht eine Kraft, rechts stehen Momente. Auch F_B braucht ihren Hebelarm l.'],
        ]),
        { k: 'b) F_B', unit: 'kN', v: FB },
        { k: 'c) F_A', unit: 'kN', v: p.F1 + p.F2 - FB },
      ];
    },
    fehler: (p) => {
      const FB = (p.F1 * p.l1 + p.F2 * p.l2) / p.l, soll = [0, FB, p.F1 + p.F2 - FB];
      return [
        { ask: 1, v: (p.F1 * p.l2 + p.F2 * p.l1) / p.l, msg: 'Die Hebelarme sind vertauscht. F_1 gehört zu l_1, F_2 zu l_2.' },
        { ask: 2, v: p.F1 + p.F2, msg: 'Das ist die Summe der Lasten. Davon trägt B schon einen Teil: F_A = F_1 + F_2 − F_B.' },
        { ask: 2, v: FB, msg: 'Das ist F_B. F_A folgt aus ↑F = ↓F: F_A = F_1 + F_2 − F_B.' },
      ].filter((e) => Math.abs(e.v - soll[e.ask]) > 0.03 * soll[e.ask]); // gleich grosse Lagerkräfte: Fehlwert fällt weg
    },
    tipps: () => [
      '1. Drehpunkt in A wählen. 2. F_B im Lager B einzeichnen.',
      '3. ΣM↻ = ΣM↺ um A: F_B dreht links herum, F_1 und F_2 rechts herum.',
      '4. ↑F = ↓F: F_A + F_B = F_1 + F_2.',
    ],
    loesung: (p) => {
      const FB = (p.F1 * p.l1 + p.F2 * p.l2) / p.l, FA = p.F1 + p.F2 - FB;
      return [
        `Formel: ${eq('ΣM↻ = ΣM↺')}, ${eq(f('F_B') + ' · ' + l('l') + ' = ' + f('F_1') + ' · ' + l('l_1') + ' + ' + f('F_2') + ' · ' + l('l_2'))} und ${eq(f('F_A') + ' + ' + f('F_B') + ' = ' + f('F_1') + ' + ' + f('F_2'))}`,
        'a) Drehpunkt A: F_A hat keinen Hebelarm. F_B mal l auf die eine Seite, die beiden Lastmomente auf die andere.',
        `b) ${eq(f('F_B') + ' = (' + fmt(p.F1) + ' kN · ' + fmt(p.l1) + ' mm + ' + fmt(p.F2) + ' kN · ' + fmt(p.l2) + ' mm) : ' + fmt(p.l) + ' mm = ' + f(fmt(FB, 3) + ' kN'))}`,
        `c) ↑F = ↓F: ${eq(f('F_A') + ' = ' + fmt(p.F1) + ' kN + ' + fmt(p.F2) + ' kN − ' + fmt(FB, 3) + ' kN = ' + f(fmt(FA, 3) + ' kN'))}`,
        'Im Rechenbuch heisst die gleiche Gleichung ΣM_l = ΣM_r (links- = rechtsdrehende Momente).',
      ];
    },
  }),
];
