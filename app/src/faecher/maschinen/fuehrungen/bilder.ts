// Bilder für «Führungen» (eigene Zeichnungen, vereinfacht).
// Farben: Kräfte magenta, Längen blau, Geschwindigkeit orange. Bett schraffiert, Schlitten stahlblau.
import { C, blatt, el, geschw, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const RAND = C.STAHLRAND;
const poly = (s: S, pts: number[][], fill: string, stroke: string = RAND) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke, 'stroke-width': 1.5 }));
const notiz = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 15, fill: C.GRAU, 'text-anchor': 'middle', ...o });
const flaeche = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { stroke: C.L, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.75 });

export type Form = 'flach' | 'prisma' | 'schwalbe' | 'rund';
export const FORM_NAME: Record<Form, string> = {
  flach: 'Flachführung',
  prisma: 'Prismenführung (V-Führung)',
  schwalbe: 'Schwalbenschwanzführung',
  rund: 'Rundführung',
};

/** Gleitführung im Querschnitt: Bett unten (schraffiert), Schlitten oben. kraefte: Gewichtskraft und tragende Flächen (blau). */
export function fuehrungQuer(form: Form, o: { kraefte?: boolean; name?: boolean; leiste?: boolean } = {}): S {
  const s = blatt(290, o.name ? FORM_NAME[form] : 'Führung im Querschnitt');
  const H = ref(s, 'hat'), ST = C.STAHL;
  if (form === 'flach') {
    poly(s, [[170, 160], [470, 160], [470, 185], [440, 185], [440, 250], [200, 250], [200, 185], [170, 185]], H, '#555');
    poly(s, [[140, 90], [500, 90], [500, 160], [140, 160]], ST);
    poly(s, [[140, 160], [165, 160], [165, 188], [196, 188], [196, 200], [140, 200]], ST);
    poly(s, [[480, 160], [500, 160], [500, 200], [444, 200], [444, 188], [480, 188]], ST);
    if (o.leiste !== false) {
      poly(s, [[471, 162], [479, 162], [479, 186], [471, 186]], '#e0c36a', '#7a5d00');
      line(s, 479, 174, 540, 174, { stroke: C.INK, 'stroke-width': 4 });
      poly(s, [[540, 164], [556, 164], [556, 184], [540, 184]], '#7d8794', C.INK);
    }
    if (o.kraefte) { flaeche(s, 175, 160, 230, 160); flaeche(s, 410, 160, 465, 160); }
  } else if (form === 'prisma') {
    poly(s, [[150, 250], [490, 250], [490, 170], [360, 170], [320, 130], [280, 170], [150, 170]], H, '#555');
    poly(s, [[140, 70], [500, 70], [500, 166], [366, 166], [320, 120], [274, 166], [140, 166]], ST);
    if (o.kraefte) { flaeche(s, 282, 166, 318, 130); flaeche(s, 322, 130, 358, 166); }
  } else if (form === 'schwalbe') {
    // Bett mit Schwalbenschwanz (oben breiter), Schlitten mit Nut, rechts Keilleiste mit Schraube
    poly(s, [[140, 250], [500, 250], [500, 200], [420, 200], [440, 140], [200, 140], [220, 200], [140, 200]], H, '#555');
    poly(s, [[130, 70], [510, 70], [510, 196], [462, 196], [440, 132], [440, 132], [200, 132], [222, 196], [130, 196]], ST);
    poly(s, [[200, 132], [190, 132], [212, 196], [222, 196]], ST);
    if (o.leiste !== false) {
      poly(s, [[442, 136], [452, 136], [472, 196], [460, 196]], '#e0c36a', '#7a5d00');
      line(s, 470, 168, 540, 168, { stroke: C.INK, 'stroke-width': 4 });
      poly(s, [[540, 158], [556, 158], [556, 178], [540, 178]], '#7d8794', C.INK);
    }
    if (o.kraefte) { flaeche(s, 205, 138, 435, 138); flaeche(s, 202, 142, 220, 196); flaeche(s, 438, 142, 420, 196); }
  } else {
    // zwei Rundstangen auf Böcken, Schlitten mit Buchsen
    [220, 420].forEach((x) => {
      poly(s, [[x - 40, 250], [x + 40, 250], [x + 22, 190], [x - 22, 190]], H, '#555');
      s.append(el('circle', { cx: x, cy: 170, r: 26, fill: '#e3e8ee', stroke: RAND, 'stroke-width': 1.5 }));
      s.append(el('circle', { cx: x, cy: 170, r: 18, fill: ST, stroke: RAND, 'stroke-width': 1.5 }));
    });
    poly(s, [[150, 80], [490, 80], [490, 150], [446, 150], [446, 144], [394, 144], [394, 150], [246, 150], [246, 144], [194, 144], [194, 150], [150, 150]], ST);
    if (o.kraefte) { flaeche(s, 204, 154, 236, 154); flaeche(s, 404, 154, 436, 154); }
  }
  notiz(s, 320, 40, 'Schlitten', { fill: C.INK });
  notiz(s, 320, 275, 'Bett', { fill: C.INK });
  if (o.kraefte) kraft(s, 320, 6 + 40, 320, form === 'flach' ? 120 : 100, 'F', 332, 66);
  if (o.name) txt(s, 600, 30, FORM_NAME[form], { 'text-anchor': 'end', 'font-weight': 600 });
  return s;
}

/** Kugelbüchse auf einer Rundwelle: Längsschnitt und Stirnansicht. */
export function kugelbuechse(o: { name?: boolean } = {}): S {
  const s = blatt(250, o.name ? 'Kugelbüchse' : 'Welche Führung ist das?');
  const y = 125;
  s.append(el('rect', { x: 30, y: y - 20, width: 400, height: 40, fill: C.STAHL, stroke: RAND, 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 140, y: y - 62, width: 180, height: 124, rx: 8, fill: '#d9dee5', stroke: RAND, 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 150, y: y - 22, width: 160, height: 44, fill: '#fff', stroke: 'none' }));
  s.append(el('rect', { x: 30, y: y - 20, width: 400, height: 40, fill: 'none', stroke: RAND, 'stroke-width': 1.5 }));
  for (let i = 0; i < 9; i++) {
    const x = 160 + i * 17.5;
    [y - 27, y + 27].forEach((yy) => s.append(el('circle', { cx: x, cy: yy, r: 7, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.2 })));
    [y - 47, y + 47].forEach((yy) => s.append(el('circle', { cx: x, cy: yy, r: 6, fill: '#eef2f7', stroke: '#8a96a3', 'stroke-width': 1 })));
  }
  mittellinie(s, 15, y, 445, y);
  geschw(s, 200, 30, 280, 30, 'v', 288, 35);
  // Stirnansicht
  const cx = 540;
  s.append(el('circle', { cx, cy: y, r: 66, fill: '#d9dee5', stroke: RAND, 'stroke-width': 1.5 }));
  s.append(el('circle', { cx, cy: y, r: 28, fill: C.STAHL, stroke: RAND, 'stroke-width': 1.5 }));
  for (let k = 0; k < 5; k++) {
    const a = (k * 2 * Math.PI) / 5 - Math.PI / 2;
    s.append(el('circle', { cx: cx + 36 * Math.cos(a), cy: y + 36 * Math.sin(a), r: 7, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.2 }));
    s.append(el('circle', { cx: cx + 54 * Math.cos(a + 0.25), cy: y + 54 * Math.sin(a + 0.25), r: 6, fill: '#eef2f7', stroke: '#8a96a3', 'stroke-width': 1 }));
  }
  notiz(s, cx, 222, 'Stirnansicht');
  notiz(s, 230, 222, 'Längsschnitt: tragende und rücklaufende Kugeln');
  return s;
}

/** Kugelgewindetrieb: Spindel dreht, Mutter fährt linear. */
export function kugelgewinde(o: { P?: string } = {}): S {
  const s = blatt(250, 'Kugelgewindetrieb');
  const y = 130;
  s.append(el('rect', { x: 30, y: y - 26, width: 580, height: 52, fill: C.STAHL, stroke: RAND, 'stroke-width': 1.5 }));
  for (let x = 40; x < 600; x += 24) line(s, x, y - 26, x + 12, y + 26, { stroke: RAND, 'stroke-width': 1.2 });
  s.append(el('rect', { x: 250, y: y - 60, width: 150, height: 120, rx: 6, fill: '#d9dee5', stroke: RAND, 'stroke-width': 1.5, opacity: 0.93 }));
  for (let x = 262; x < 392; x += 24) [y - 30, y + 30].forEach((yy) => s.append(el('circle', { cx: x, cy: yy, r: 7, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.2 })));
  s.append(el('path', { d: `M270,${y - 60} Q325,${y - 96} 380,${y - 60}`, fill: 'none', stroke: '#8a96a3', 'stroke-width': 8, opacity: 0.8 }));
  notiz(s, 325, y - 92, 'Kugelrückführung');
  mittellinie(s, 15, y, 625, y);
  // Drehsinn Spindel (orange) und Vorschub Mutter (orange)
  s.append(el('path', { d: `M80,${y - 44} A18,44 0 1 0 80,${y + 44}`, fill: 'none', stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }));
  txt(s, 52, y - 50, 'n', { fill: C.V, 'font-weight': 600 });
  geschw(s, 290, y + 86, 380, y + 86, 'v_f', 388, y + 91);
  notiz(s, 325, y + 6, 'Mutter', { fill: C.INK });
  notiz(s, 520, y + 52, 'Spindel', { fill: C.INK });
  if (o.P) {
    line(s, 448, y - 34, 448, y - 26); line(s, 472, y - 34, 472, y - 26);
    line(s, 448, y - 34, 472, y - 34, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, 460, y - 40, o.P, { fill: C.L, 'text-anchor': 'middle' });
  }
  return s;
}

/** Hydrodynamische Schmierung: Ölkeil zwischen Gleitschuh und bewegter Bahn, Druckberg und Tragkraft. */
export function schmierkeil(o: { druck?: boolean } = {}): S {
  const s = blatt(260, 'Ölkeil');
  const H = ref(s, 'hat');
  poly(s, [[60, 190], [580, 190], [580, 230], [60, 230]], H, '#555');
  // Gleitschuh leicht schräg: Spalt links gross, rechts klein
  poly(s, [[180, 120], [460, 120], [460, 176], [180, 150]], C.STAHL);
  poly(s, [[180, 150], [460, 176], [460, 190], [180, 190]], '#f6dc8a', '#b08a10');
  notiz(s, 300, 140, 'Gleitschuh (steht)', { fill: C.INK });
  notiz(s, 320, 250, 'Bahn bewegt sich', { fill: C.INK });
  geschw(s, 90, 210, 170, 210, 'v', 176, 215);
  txt(s, 500, 186, 'Ölkeil', { fill: '#8a6a00', 'font-size': 15 });
  if (o.druck) {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, x = 180 + t * 280, p = Math.sin(Math.PI * Math.pow(t, 1.4)) * 70;
      pts.push(`${x.toFixed(1)},${(120 - p).toFixed(1)}`);
    }
    s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '6 3' }));
    kraft(s, 420, 112, 420, 30, 'F (trägt)', 430, 50);
  }
  return s;
}

/** Stick-Slip: Schlitten an einer Feder, darunter Reibkraft über der Zeit (Sägezahn). */
export function stickSlip(o: { werte?: { FH: string; FG: string } } = {}): S {
  const s = blatt(300, 'Stick-Slip-Effekt');
  const H = ref(s, 'hat');
  poly(s, [[40, 110], [600, 110], [600, 126], [40, 126]], H, '#555');
  s.append(el('rect', { x: 260, y: 56, width: 110, height: 54, fill: C.STAHL, stroke: RAND, 'stroke-width': 1.5 }));
  notiz(s, 315, 89, 'Schlitten', { fill: C.INK });
  // Feder
  let d = 'M370,83';
  for (let i = 0; i < 8; i++) d += ` L${380 + i * 12},${i % 2 ? 73 : 93}`;
  d += ' L480,83';
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  geschw(s, 485, 83, 560, 83, 'Antrieb', 566, 88);
  // Diagramm
  const x0 = 80, y0 = 270, W = 480;
  line(s, x0, 150, x0, y0, { stroke: C.INK, 'stroke-width': 1.3 });
  line(s, x0, y0, x0 + W + 10, y0, { stroke: C.INK, 'stroke-width': 1.3 });
  txt(s, x0 - 8, 160, 'F', { 'text-anchor': 'end', fill: C.F, 'font-weight': 600 });
  txt(s, x0 + W + 10, y0 + 20, 't', { 'text-anchor': 'end' });
  const top = 170, mid = 220;
  let p = `M${x0},${y0}`;
  for (let i = 0; i < 4; i++) { const a = x0 + i * 120; p += ` L${a + 100},${top} L${a + 112},${mid} L${a + 120},${mid + 25}`; }
  s.append(el('path', { d: p, fill: 'none', stroke: C.F, 'stroke-width': 2.6 }));
  line(s, x0, top, x0 + W, top, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  line(s, x0, mid, x0 + W, mid, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  txt(s, x0 + W + 4, top + 5, o.werte?.FH ?? 'F_H', { fill: C.F, 'font-size': 14 });
  txt(s, x0 + W + 4, mid + 5, o.werte?.FG ?? 'F_G', { fill: C.F, 'font-size': 14 });
  return s;
}
