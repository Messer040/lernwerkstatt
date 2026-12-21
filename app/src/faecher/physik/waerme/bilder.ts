// Bilder zum Kapitel Wärme. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Dehnung und Schwindung sind immer stark vergrössert gezeichnet und so beschriftet.
import { C, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
type O = Record<string, string | number>;
const FS = 21;
const KALT = '#cfe3f5', WARM = '#f7cfae', HEISS = '#ee9d6c', TEMP = '#b3261e', WASSER = '#b9dcf2', OEL = '#ead08a';

const mu = (s: S, n: string) => `url(#${s.getAttribute('data-mid')}m${n})`;
function bild(titel: string, h = 300): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  const ein = (n: string, f: string, w: number, d = 10) => el('pattern', { id: `${id}m${n}`, patternUnits: 'userSpaceOnUse', width: d, height: d, patternTransform: `rotate(${w})` },
    el('rect', { width: d, height: d, fill: f }), el('line', { x1: d / 2, y1: 0, x2: d / 2, y2: d, stroke: '#3d4b5c', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(ein('A', '#d5dde6', 45), ein('B', '#e9dcc3', -45, 14), ein('W', '#e3e6ea', 45, 12));
  return s;
}
const pkt = (p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (s: S, p: P[], fill: string, w = 2) => s.append(el('polygon', { points: pkt(p), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const re = (s: S, x1: number, x2: number, y1: number, y2: number, fill: string, w = 2) => poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, w);
const kr = (s: S, x: number, y: number, r: number, fill: string, w = 2) => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': w }));
const pf = (s: S, d: string, o: O = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const mitte = (s: S, x: number, y: number, t: string, o: O = {}) => text(s, x, y, t, { 'text-anchor': 'middle', ...o });
const FETT = { 'font-weight': 600 };
/** Waagrechtes Mass, Text über der Masslinie. */
function mH(s: S, x1: number, x2: number, y: number, t: string, ya: number, yb = ya) {
  line(s, x1, ya, x1, y + (y > ya ? 6 : -6));
  line(s, x2, yb, x2, y + (y > yb ? 6 : -6));
  line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  mitte(s, (x1 + x2) / 2, y - 8, t, { fill: C.L, ...FETT });
}
/** Senkrechtes Mass, Text gedreht links der Masslinie. */
function mV(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  for (const y of [y1, y2]) line(s, xa, y, x + (x > xa ? 6 : -6), y);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const m = (y1 + y2) / 2;
  mitte(s, x - 8, m, t, { fill: C.L, ...FETT, transform: `rotate(-90 ${x - 8} ${m})` });
}
/** Wärmewellen, steigen nach oben. */
function wellen(s: S, x: number, y: number, n = 3, d = 22) {
  for (let i = 0; i < n; i++) pf(s, `M${x + i * d},${y} q9,-9 0,-18 q-9,-9 0,-18`, { stroke: C.V, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
}
/** Wärmepfeil (orange). */
const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number, w = 4) => line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': w, 'marker-end': ref(s, 'V') });
const NB = 'stark vergrössert gezeichnet';

// ---------- Temperaturskalen ----------
/** Kelvin links, Celsius rechts. t = markierte Temperatur in °C. */
export function skalen(o: { t?: number; K?: string; C?: string } = {}): S {
  const s = bild('Temperaturskalen in Kelvin und Grad Celsius', 385), Y = (T: number) => 340 - T * 0.725;
  mitte(s, 220, 30, 'Kelvin', FETT); mitte(s, 420, 30, 'Celsius', FETT);
  for (const x of [208, 408]) {
    const g = s.querySelector('defs')!, id = `${s.getAttribute('data-mid')}g`;
    if (x === 208) g.append(el('linearGradient', { id, x1: 0, y1: 1, x2: 0, y2: 0 }, el('stop', { offset: '0', 'stop-color': '#8fb9de' }), el('stop', { offset: '1', 'stop-color': '#f2b38a' })));
    re(s, x, x + 24, Y(400), Y(0), `url(#${id})`);
  }
  for (const K of [0, 100, 200, 300, 400]) { line(s, 200, Y(K), 208, Y(K)); text(s, 194, Y(K) + 7, `${K} K`, { 'text-anchor': 'end' }); }
  for (const c of [-273, -200, -100, 0, 100]) { const y = Y(c + 273); line(s, 432, y, 440, y); text(s, 446, y + 7, `${c < 0 ? '−' : ''}${Math.abs(c)} °C`); }
  const strich = (c: number, t: string) => { line(s, 232, Y(c + 273), 408, Y(c + 273), { 'stroke-dasharray': '6 4' }); mitte(s, 320, Y(c + 273) - 7, t); };
  strich(0, 'Eis schmilzt'); strich(100, 'Wasser siedet');
  mitte(s, 320, 372, 'absoluter Nullpunkt');
  if (o.t !== undefined) {
    const y = Y(o.t + 273);
    line(s, 134, y, 538, y, { stroke: TEMP, 'stroke-width': 2.6 });
    if (o.K) text(s, 128, y + 7, o.K, { fill: TEMP, 'text-anchor': 'end', ...FETT });
    if (o.C) text(s, 543, y + 7, o.C, { fill: TEMP, ...FETT });
  }
  return s;
}

// ---------- Längenänderung ----------
/** Derselbe Stab kalt und warm. */
export function stab(o: { l1?: string; t1?: string; t2?: string; dl?: string; stoff?: string } = {}): S {
  const s = bild('Stab kalt und warm', 325), x0 = 54, x1 = 440, x2 = 530;
  re(s, 30, x0, 62, 258, ref(s, 'hat'), 1.4);
  re(s, x0, x1, 74, 116, KALT); re(s, x0, x2, 176, 218, WARM);
  mitte(s, (x0 + x1) / 2, 102, `kalt: ${o.t1 ?? 't_1'}`); mitte(s, (x0 + x1) / 2, 204, `warm: ${o.t2 ?? 't_2'}`);
  if (o.stoff) text(s, x1 + 16, 102, o.stoff);
  mH(s, x0, x1, 44, o.l1 ?? 'l_1', 74);
  line(s, x1, 116, x1, 262, { 'stroke-dasharray': '6 4', stroke: C.L });
  line(s, x2, 218, x2, 262, { stroke: C.L });
  line(s, x1, 256, x2, 256, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  text(s, x2 + 10, 263, o.dl ?? 'Δl', { fill: C.L, ...FETT });
  mitte(s, 320, 308, `Dehnung ${NB}`, { fill: C.GRAU });
  return s;
}

function platte(s: S, cx: number, cy: number, k: number, fill: string) {
  re(s, cx - 105 * k, cx + 105 * k, cy - 75 * k, cy + 75 * k, fill);
  kr(s, cx, cy, 42 * k, '#fff');
  mittellinie(s, cx - 56 * k, cy, cx + 56 * k, cy); mittellinie(s, cx, cy - 56 * k, cx, cy + 56 * k);
}
/** Platte mit Loch. warm: daneben dieselbe Platte warm (mit altem Umriss gestrichelt). */
export function loch(o: { d1: string; t1: string; t2: string; warm?: boolean }): S {
  const s = bild('Platte mit Bohrung', o.warm ? 330 : 290), cy = 135;
  if (!o.warm) {
    platte(s, 220, cy, 1, KALT);
    line(s, 220 + 30, cy - 30, 360, cy - 92, { stroke: C.INK, 'marker-start': ref(s, 'D') });
    line(s, 360, cy - 92, 470, cy - 92); text(s, 366, cy - 100, o.d1, { fill: C.L, ...FETT });
    text(s, 366, cy + 10, `kalt: ${o.t1}`); text(s, 366, cy + 42, `warm: ${o.t2}`, { fill: C.V });
    wellen(s, 180, 262, 4, 26);
    return s;
  }
  platte(s, 150, cy, 1, KALT); platte(s, 460, cy, 1.22, WARM);
  s.append(el('rect', { x: 355, y: cy - 75, width: 210, height: 150, fill: 'none', stroke: C.INK, 'stroke-dasharray': '6 4' }), el('circle', { cx: 460, cy, r: 42, fill: 'none', stroke: C.INK, 'stroke-dasharray': '6 4' }));
  mitte(s, 150, 262, `kalt: ${o.t1}`); mitte(s, 460, 262, `warm: ${o.t2}`, { fill: C.V });
  mitte(s, 320, 312, `Dehnung ${NB}`, { fill: C.GRAU });
  return s;
}

/** Zwei Schienen, in der Mitte festgeschraubt, mit Dehnfuge dazwischen. */
export function fuge(o: { a: string; l: string; t: string }): S {
  const s = bild('Dehnfuge zwischen zwei Schienen', 270), y = 110;
  boden(s, 20, 620, y + 62);
  for (const x of [30, 340]) {
    re(s, x, x + 270, y, y + 14, C.STAHL); re(s, x, x + 270, y + 14, y + 46, '#c2daf2'); re(s, x, x + 270, y + 46, y + 60, C.STAHL);
    re(s, x + 115, x + 155, y + 40, y + 62, '#8a94a0'); kr(s, x + 135, y + 50, 5, '#fff', 1.4);
  }
  mH(s, 300, 340, 72, o.a, y);
  mitte(s, 165, y - 14, o.l, { fill: C.L, ...FETT }); mitte(s, 475, y - 14, o.l, { fill: C.L, ...FETT });
  mitte(s, 320, 222, `${o.t}, Fuge vergrössert gezeichnet`, { fill: C.GRAU });
  mitte(s, 320, 252, 'Jede Schiene ist in der Mitte befestigt', { fill: C.GRAU });
  return s;
}
function boden(s: S, x1: number, x2: number, y: number) {
  s.append(el('rect', { x: x1, y, width: x2 - x1, height: 18, fill: ref(s, 'hat') }));
  line(s, x1, y, x2, y, { 'stroke-width': 2 });
}

/** Tor mit zwei Flügeln, aussen angeschlagen. */
export function tor(o: { a: string; l: string }): S {
  const s = bild('Tor mit zwei Flügeln', 330), y1 = 74, y2 = 224;
  boden(s, 20, 620, 238);
  for (const x of [28, 588]) re(s, x, x + 24, 60, 238, ref(s, 'hat'));
  for (const [a, b] of [[62, 304], [336, 578]]) {
    re(s, a, b, y1, y2, '#fff');
    re(s, a, b, y1, y1 + 14, C.STAHL); re(s, a, b, y2 - 14, y2, C.STAHL);
    for (let i = 0; i <= 5; i++) { const x = a + ((b - a - 12) * i) / 5; re(s, x, x + 12, i % 5 ? y1 + 14 : y1, i % 5 ? y2 - 14 : y2, C.STAHL); }
  }
  for (const y of [96, 200]) { re(s, 50, 64, y - 6, y + 6, '#5a6673', 1.4); re(s, 576, 590, y - 6, y + 6, '#5a6673', 1.4); }
  mH(s, 304, 336, 44, o.a, y1);
  mH(s, 52, 304, 292, o.l, 238, y2); mH(s, 336, 588, 292, o.l, y2, 238);
  mitte(s, 320, 320, 'Masse in mm bei 20 °C', { fill: C.GRAU });
  return s;
}

/** Warme Welle in der Bügelmessschraube. */
export function messen(o: { welle: string; mess: string; d?: string }): S {
  const s = bild('Welle in der Bügelmessschraube', 340), cy = 140, cx = 235;
  pf(s, 'M106,112 V170 A129,129 0 0 0 364,170 V112 H336 V170 A101,101 0 0 1 134,170 V112z', { fill: '#c6cdd6' });
  re(s, 134, cx - 62, cy - 9, cy + 9, '#e9edf2'); re(s, cx + 62, 338, cy - 9, cy + 9, '#e9edf2');
  re(s, 364, 440, cy - 15, cy + 15, '#e9edf2'); re(s, 440, 540, cy - 23, cy + 23, '#c6cdd6'); re(s, 540, 566, cy - 13, cy + 13, '#aab3bf');
  for (let i = 0; i < 6; i++) line(s, 372 + i * 12, cy, 372 + i * 12, cy - (i % 5 ? 6 : 10));
  line(s, 364, cy, 440, cy);
  for (let i = 0; i < 5; i++) line(s, 440, cy - 16 + i * 8, 450, cy - 16 + i * 8);
  kr(s, cx, cy, 62, HEISS); mittellinie(s, cx - 72, cy, cx + 72, cy); mittellinie(s, cx, cy - 74, cx, cy + 74);
  wellen(s, cx - 26, 62, 3, 26);
  text(s, cx + 62, 46, o.welle, { fill: C.V, ...FETT });
  text(s, 392, 208, 'Messschraube'); text(s, 392, 238, o.mess);
  if (o.d) text(s, 392, 274, o.d, { fill: C.L, ...FETT });
  return s;
}

// ---------- Volumenänderung ----------
export function tank(o: { v1: string; v2: string; dv?: string }): S {
  const s = bild('Tank mit Flüssigkeit', 330), y1 = 150, y2 = 104;
  s.append(el('rect', { x: 170, y: y1, width: 220, height: 280 - y1, fill: OEL }), el('rect', { x: 170, y: y2, width: 220, height: y1 - y2, fill: WARM }));
  pf(s, 'M260,30 V56 H170 V280 H390 V56 H300 V30', { 'stroke-width': 4 });
  line(s, 170, y1, 400, y1, { 'stroke-width': 2, stroke: C.INK }); line(s, 170, y2, 400, y2, { 'stroke-width': 2, stroke: C.V, 'stroke-dasharray': '7 4' });
  text(s, 408, y1 + 7, o.v1, { fill: C.L, ...FETT }); text(s, 408, y2 + 7, o.v2, { fill: C.V, ...FETT });
  if (o.dv) mitte(s, 280, 134, o.dv, FETT);
  mitte(s, 320, 316, `Ausdehnung ${NB}`, { fill: C.GRAU });
  return s;
}
export function wuerfel(o: { a: string; t1: string; t2: string }): S {
  const s = bild('Würfel kalt und warm', 320), x = 130, y = 250;
  const w = (a: number, g: (p: P[], i: number) => void) => {
    const c = a * 0.42, ox = x - (a - 140) / 2, oy = y + (a - 140) / 2;
    g([[ox, oy], [ox + a, oy], [ox + a, oy - a], [ox, oy - a]], 0);
    g([[ox, oy - a], [ox + c, oy - a - c], [ox + a + c, oy - a - c], [ox + a, oy - a]], 1);
    g([[ox + a, oy], [ox + a + c, oy - c], [ox + a + c, oy - a - c], [ox + a, oy - a]], 2);
  };
  w(140, (p, i) => poly(s, p, [KALT, '#e2eef9', '#b4cfe8'][i]));
  const g: P[][] = []; w(172, (p) => g.push(p)); // nur der Umriss des warmen Würfels
  s.append(el('polygon', { points: pkt([g[0][0], g[0][1], g[2][1], g[2][2], g[1][1], g[0][3]]), fill: 'none', stroke: C.V, 'stroke-width': 2.4, 'stroke-dasharray': '8 5' }));
  mitte(s, 200, 186, o.a, { fill: C.L, ...FETT });
  text(s, 385, 130, `kalt: ${o.t1}`); text(s, 385, 164, `warm: ${o.t2}`, { fill: C.V });
  mitte(s, 320, 306, `Dehnung ${NB}`, { fill: C.GRAU });
  return s;
}

// ---------- Schwindung ----------
/** Modell (Holz) oben, Gussstück unten, gleiche Form. */
export function modell(o: { l1?: string; l?: string; guss?: string } = {}): S {
  const s = bild('Modell und Gussstück', 410), cx = 320;
  const form = (w: number, y: number, fill: string) => {
    const k = w / 480, X = (u: number) => cx + (u - 240) * k, Y = (v: number) => y - v * k;
    poly(s, [[X(0), Y(0)], [X(480), Y(0)], [X(480), Y(36)], [X(370), Y(36)], [X(350), Y(100)], [X(130), Y(100)], [X(110), Y(36)], [X(0), Y(36)]], fill);
  };
  form(480, 164, C.HOLZ); form(426, 338, '#c3ccd6');
  mH(s, 80, 560, 44, o.l1 ?? 'l_1', 128);
  mitte(s, cx, 120, 'Modell (Holz)', FETT); mitte(s, cx, 300, o.guss ?? 'Gussstück', FETT);
  for (const x of [80, 560]) line(s, x, 164, x, 332, { 'stroke-dasharray': '6 4' });
  mH(s, 107, 533, 380, o.l ?? 'l', 338);
  mitte(s, cx, 404, `Schwindung ${NB}`, { fill: C.GRAU });
  return s;
}
/** Flanschbuchse im Vollschnitt, waagrechte Achse. */
export function flansch(o: { D: string; L: string; d: string; titel?: string }): S {
  const s = bild('Flanschbuchse im Vollschnitt', 350), cy = 160;
  for (const v of [1, -1]) {
    const Y = (r: number) => cy - v * r;
    poly(s, [[200, Y(36)], [200, Y(120)], [246, Y(120)], [246, Y(72)], [440, Y(72)], [440, Y(36)]], mu(s, 'A'));
  }
  line(s, 200, cy - 36, 200, cy + 36, { 'stroke-width': 2 }); line(s, 440, cy - 36, 440, cy + 36, { 'stroke-width': 2 });
  mittellinie(s, 184, cy, 456, cy);
  mV(s, 40, 280, 150, o.D, 200); mV(s, cy - 36, cy + 36, 520, o.d, 440);
  mH(s, 200, 440, 322, o.L, 280, 232);
  if (o.titel) text(s, 268, 62, o.titel);
  return s;
}

// ---------- Wärmemenge ----------
export function ofen(o: { teil: string; t1: string; t2: string; Q?: string }): S {
  const s = bild('Werkstück im Ofen', 320);
  re(s, 190, 450, 34, 244, '#d9a48b'); re(s, 226, 414, 70, 208, '#fff3ea');
  for (let i = 0; i < 3; i++) line(s, 190, 69 + i * 70, 226, 69 + i * 70, { stroke: '#8d5b45' });
  for (let i = 0; i < 3; i++) line(s, 414, 69 + i * 70, 450, 69 + i * 70, { stroke: '#8d5b45' });
  re(s, 250, 390, 196, 208, '#8a94a0'); re(s, 268, 372, 140, 196, HEISS); wellen(s, 290, 130, 3, 30);
  pfeil(s, 90, 168, 182, 168, 5); text(s, 60, 150, o.Q ?? 'Q = ?', { fill: C.V, ...FETT });
  text(s, 466, 112, o.t2, { fill: C.V, ...FETT });
  mitte(s, 320, 276, o.teil, FETT); mitte(s, 320, 306, `am Anfang ${o.t1}`);
  return s;
}
function flamme(s: S, x: number, y: number, k = 1) {
  const g = (q: number, f: string) => s.append(el('path', { d: `M${x},${y - 42 * q} C${x + 22 * q},${y - 16 * q} ${x + 14 * q},${y} ${x},${y} C${x - 14 * q},${y} ${x - 22 * q},${y - 16 * q} ${x},${y - 42 * q}z`, fill: f }));
  g(k, '#f0a35e'); g(k * 0.55, '#5aa0d8');
}
function gefaess(s: S, x1: number, x2: number, y1: number, y2: number, yf: number, fill: string) {
  s.append(el('rect', { x: x1, y: yf, width: x2 - x1, height: y2 - yf, fill }));
  line(s, x1, yf, x2, yf, { 'stroke-width': 1.6 });
  pf(s, `M${x1},${y1} V${y2} H${x2} V${y1}`, { 'stroke-width': 4 });
}
/** Wasser wird erwärmt: mit Heizstab oder mit Gasflamme. */
export function kessel(o: { wasser: string; t1: string; t2: string; heiz: string; art: 'strom' | 'gas'; dampf?: boolean }): S {
  const s = bild('Wasser im Kessel wird erwärmt', 310), gas = o.art === 'gas';
  gefaess(s, 200, 420, 56, 214, 86, WASSER);
  mitte(s, 310, 122, o.wasser, FETT);
  text(s, 440, 110, `von ${o.t1}`); text(s, 440, 142, `auf ${o.t2}`, { fill: C.V });
  if (o.dampf) wellen(s, 270, 76, 4, 26);
  if (gas) {
    re(s, 60, 400, 262, 272, '#8a94a0'); for (const x of [240, 285, 330, 375]) flamme(s, x, 260);
    mitte(s, 320, 300, o.heiz, { fill: C.V, ...FETT });
  } else {
    pf(s, 'M130,190 H230 q10,-26 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 h30', { stroke: '#5a6673', 'stroke-width': 7, 'stroke-linecap': 'round' });
    pf(s, 'M130,190 H230 q10,-26 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 h30', { stroke: C.V, 'stroke-width': 3, 'stroke-linecap': 'round' });
    mitte(s, 310, 254, o.heiz, { fill: C.V, ...FETT });
  }
  return s;
}
/** Gleiche Wärmemenge in gleiche Massen. */
export function bloecke(o: { namen: string[]; Q: string }): S {
  const s = bild('Gleiche Wärmemenge in verschiedene Stoffe', 290), n = o.namen.length, b = 600 / n;
  o.namen.forEach((t, i) => {
    const x = 20 + b * (i + 0.5);
    if (t === 'Wasser') { gefaess(s, x - 42, x + 42, 60, 134, 74, WASSER); } else re(s, x - 42, x + 42, 60, 134, t === 'Kupfer' ? '#dba07c' : t === 'Aluminium' ? '#dfe5eb' : '#aab7c6');
    mitte(s, x, 108, '1 kg', FETT); mitte(s, x, 38, t);
    pfeil(s, x, 214, x, 146, 5); mitte(s, x, 240, o.Q, { fill: C.V, ...FETT });
  });
  mitte(s, 320, 276, 'Grösse der Körper nicht massstäblich', { fill: C.GRAU });
  return s;
}
/** Mischgefäss: kaltes und warmes Wasser laufen zusammen. */
export function misch(o: { a: [string, string]; b: [string, string]; m: string }): S {
  const s = bild('Mischgefäss', 350);
  re(s, 40, 220, 30, 106, WASSER); re(s, 420, 600, 30, 106, WARM);
  mitte(s, 130, 62, o.a[0], FETT); mitte(s, 130, 92, o.a[1]); mitte(s, 510, 62, o.b[0], FETT); mitte(s, 510, 92, o.b[1]);
  const rohr = (d: string, f: string) => { pf(s, d, { stroke: C.INK, 'stroke-width': 18 }); pf(s, d, { stroke: f, 'stroke-width': 14 }); };
  gefaess(s, 200, 440, 170, 310, 226, '#d8d6cf');
  rohr('M130,107 V146 H270 V206', WASSER); rohr('M510,107 V146 H370 V206', WARM);
  mitte(s, 320, 278, o.m, { ...FETT, fill: TEMP });
  mitte(s, 320, 340, 'ohne Wärmeverlust', { fill: C.GRAU });
  return s;
}
/** Heisse Bolzen im Korb tauchen ins Ölbad. */
export function oelbad(o: { oel: string; t1: string; teil: string; t2: string; m?: string }): S {
  const s = bild('Heisse Bolzen im Ölbad', 350);
  gefaess(s, 130, 400, 110, 310, 150, OEL);
  pf(s, 'M265,20 V150 M196,210 L265,150 L334,210', { 'stroke-width': 2.6 });
  for (const [x, y] of [[214, 246], [248, 246], [282, 246], [231, 218], [265, 218], [299, 218], [316, 246]] as P[]) { kr(s, x, y, 13, HEISS, 1.6); }
  pf(s, 'M196,210 V262 H334 V210', { 'stroke-width': 3, 'stroke-dasharray': '5 3' });
  mitte(s, 265, 298, o.m ?? 't_M = ?', { ...FETT, fill: TEMP });
  text(s, 420, 70, o.teil, FETT); text(s, 420, 100, o.t2, { fill: C.V });
  text(s, 420, 196, o.oel, FETT); text(s, 420, 226, o.t1);
  line(s, 414, 76, 280, 214, { stroke: C.GRAU }); line(s, 414, 190, 384, 190, { stroke: C.GRAU });
  return s;
}
/** Spritzgiesswerkzeug im Schnitt mit Kühlbohrungen. */
export function spritz(o: { ein: string; aus: string; teil: string }): S {
  const s = bild('Spritzgiesswerkzeug mit Kühlung', 330);
  re(s, 180, 330, 50, 250, mu(s, 'A')); re(s, 330, 480, 50, 250, mu(s, 'W'));
  // Formteil: Haube, offen nach rechts (Kern steht auf der rechten Hälfte)
  poly(s, [[272, 92], [330, 92], [330, 106], [286, 106], [286, 194], [330, 194], [330, 208], [272, 208]], '#f2b7a0');
  s.append(el('rect', { x: 286, y: 106, width: 46, height: 88, fill: mu(s, 'W') }));
  pf(s, 'M330,106 H286 V194 H330'); line(s, 330, 50, 330, 92, { 'stroke-width': 2 }); line(s, 330, 208, 330, 250, { 'stroke-width': 2 });
  pf(s, 'M180,142 L272,147 V153 L180,158z', { fill: '#f2b7a0' });
  for (const y of [80, 220]) { kr(s, 225, y, 12, WASSER); kr(s, 425, y, 12, WASSER); }
  for (const y of [126, 174]) kr(s, 360, y, 12, WASSER);
  pfeil(s, 96, 150, 172, 150, 5); text(s, 20, 130, 'Schmelze', { fill: C.V });
  text(s, 494, 86, 'Kühlwasser', FETT); text(s, 494, 118, o.ein); text(s, 494, 150, o.aus);
  mitte(s, 320, 290, o.teil, FETT); mitte(s, 320, 318, 'blau: Kühlbohrungen', { fill: C.GRAU });
  return s;
}

// ---------- Schmelzen und Verdampfen ----------
/** Temperatur-Wärme-Diagramm. nr: Abschnitte 1 bis 5 (Wasser), sonst Namen. */
export function kurve(o: { nr?: boolean; marke?: number } = {}): S {
  const s = bild('Temperatur über der Wärmemenge', 375);
  const p: P[] = [[90, 306], [138, 246], [250, 246], [350, 112], [530, 112], [566, 62]];
  for (const y of [246, 112]) line(s, 90, y, 590, y, { stroke: '#9aa5b1', 'stroke-dasharray': '6 4' });
  p.slice(1, 5).forEach(([x, y]) => line(s, x, y, x, 322, { stroke: '#c3cad2' }));
  if (o.marke) { const a = p[o.marke - 1], b = p[o.marke]; s.append(el('rect', { x: a[0], y: 40, width: b[0] - a[0], height: 282, fill: '#fbe6d5', opacity: 0.7 })); }
  line(s, 90, 322, 606, 322, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, 90, 322, 90, 26, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  s.append(el('polyline', { points: pkt(p), fill: 'none', stroke: TEMP, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  text(s, 100, 36, 't', FETT); text(s, 606, 350, 'Wärmemenge Q', { 'text-anchor': 'end', ...FETT });
  text(s, 82, 253, '0 °C', { 'text-anchor': 'end' }); text(s, 82, 119, '100 °C', { 'text-anchor': 'end' });
  if (o.nr) ([[120, 226], [194, 222], [276, 168], [440, 88], [590, 78]] as P[]).forEach(([x, y], i) => { kr(s, x, y, 15, '#fff', 1.6); mitte(s, x, y + 7, String(i + 1), FETT); });
  else {
    mitte(s, 194, 274, 'Schmelzen'); mitte(s, 440, 98, 'Verdampfen');
    mitte(s, 118, 228, 'fest'); text(s, 312, 196, 'flüssig'); text(s, 572, 92, 'Gas');
  }
  text(s, 90, 350, 'nicht massstäblich', { fill: C.GRAU });
  return s;
}

// ---------- Wärmestrom ----------
/** Ebene Wand. warm: Seite mit der hohen Temperatur. steil: Schicht (0 links, 1 rechts) mit dem grossen Temperaturabfall. */
export function wand(o: { th: string; tn: string; warm?: 'links' | 'rechts'; schichten?: 1 | 2; steil?: 0 | 1; s?: string; phi?: string } ): S {
  const s = bild('Wand mit Temperaturverlauf', 350), x1 = 206, x2 = 434, xm = 320, li = (o.warm ?? 'links') === 'links';
  const yh = 84, yn = 218;
  if (o.schichten === 2) { re(s, x1, xm, 40, 260, mu(s, 'W')); re(s, xm, x2, 40, 260, mu(s, 'B')); mitte(s, 263, 288, 'Schicht A', FETT); mitte(s, 377, 288, 'Schicht B', FETT); }
  else re(s, x1, x2, 40, 260, mu(s, 'W'));
  const ya = li ? yh : yn, yb = li ? yn : yh, f = o.steil === 0 ? 0.8 : 0.2, ym = o.schichten === 2 ? ya + (yb - ya) * f : (ya + yb) / 2;
  s.append(el('polyline', { points: pkt([[x1, ya], [xm, ym], [x2, yb]]), fill: 'none', stroke: '#fff', 'stroke-width': 8 }), el('polyline', { points: pkt([[x1, ya], [xm, ym], [x2, yb]]), fill: 'none', stroke: TEMP, 'stroke-width': 4 }));
  kr(s, x1, ya, 5, TEMP, 1); kr(s, x2, yb, 5, TEMP, 1);
  text(s, x1 - 14, ya + 7, li ? o.th : o.tn, { 'text-anchor': 'end', fill: TEMP, ...FETT }); text(s, x2 + 14, yb + 7, li ? o.tn : o.th, { fill: TEMP, ...FETT });
  if (o.s) mH(s, x1, x2, 306, o.s, 260);
  if (o.phi) { const y = 152; if (li) pfeil(s, 70, y, 190, y, 6); else pfeil(s, 570, y, 450, y, 6); text(s, li ? 70 : 570, y - 16, o.phi, { fill: C.V, 'text-anchor': li ? 'start' : 'end', ...FETT }); if (li) pfeil(s, 450, y, 570, y, 6); else pfeil(s, 190, y, 70, y, 6); }
  mitte(s, 320, 340, 'rot: Temperatur in der Wand', { fill: C.GRAU });
  return s;
}
/** Schaltschrank gibt Wärme an die Umgebung ab. */
export function schrank(o: { ti: string; ta: string; A: string; phi?: string }): S {
  const s = bild('Schaltschrank gibt Wärme ab', 340);
  boden(s, 120, 520, 296);
  re(s, 240, 400, 60, 284, '#dde3ea'); re(s, 250, 390, 72, 272, WARM); re(s, 250, 270, 284, 296, '#5a6673', 1); re(s, 370, 390, 284, 296, '#5a6673', 1);
  kr(s, 380, 178, 5, C.INK, 1);
  mitte(s, 318, 130, 'innen'); mitte(s, 318, 160, o.ti, { fill: C.V, ...FETT }); mitte(s, 318, 226, o.A, { fill: C.L, ...FETT });
  for (const y of [110, 200]) { pfeil(s, 232, y, 170, y, 5); pfeil(s, 408, y, 470, y, 5); }
  pfeil(s, 320, 52, 320, 14, 5);
  text(s, 340, 36, o.phi ?? 'Φ = ?', { fill: C.V, ...FETT });
  text(s, 486, 148, 'aussen'); text(s, 486, 178, o.ta, FETT);
  return s;
}
/** Brenner im Ofen: ein Teil der Wärme nützt, ein Teil geht verloren. */
export function brenner(o: { stoff: string; Q1: string; Q2: string; ver: string }): S {
  const s = bild('Verbrennungswärme, Nutzwärme und Verlust', 300);
  re(s, 190, 330, 70, 210, '#d9a48b'); re(s, 208, 312, 88, 192, '#fff3ea');
  for (const x of [236, 260, 284]) flamme(s, x, 188, x === 260 ? 1.7 : 1.2);
  pfeil(s, 70, 160, 182, 160, 5); text(s, 20, 110, o.stoff, FETT); text(s, 20, 138, 'Brennstoff', {});
  pfeil(s, 338, 160, 440, 160, 9); text(s, 458, 152, 'nutzbar'); text(s, 458, 182, o.Q2, { fill: C.V, ...FETT });
  pfeil(s, 300, 62, 350, 26, 4); text(s, 362, 34, o.ver);
  mitte(s, 260, 250, o.Q1, { fill: C.V, ...FETT });
  return s;
}

// Bausteine für bilder-uebertragen.ts (Karten «Wärme übertragen» und «Temperatur messen»)
export { bild, re, kr, pf, text, mitte, pfeil, wellen, flamme, mH, mV, mu, pkt, FETT, FS, KALT, WARM, HEISS, TEMP };
