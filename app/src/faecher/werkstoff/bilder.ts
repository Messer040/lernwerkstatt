// Eigene Bilder zur Wärmebehandlung (keine Buchbilder).
// Wiederverwendbar: fec, verlauf, gefuege, verzug, schaubild, tabelle, flamm.
import { blatt, C, el, line, ref, txt } from '../../core/draw/svg';
import { fmt } from '../../core/zahl';
import { GLUEHEN, gsk, haertetemp, KALT, SCHAUBILD, wert, type Gluehen, type Stahl } from './daten';

const BAND = '#f8d5c6';
const BAND_HELL = '#fbe9e1';
const BAND_STARK = '#ef8f6a';
const ROT = '#e5533d';
const GELB = '#f6dc8a';

// ---------------------------------------------------------------- Fe-C-Diagramm
export type Band = Gluehen | 'haerten';
const BAND_DEF: Record<Band, { lo: number; hi: number; base: (c: number) => number; text: string; tc: number }> = {
  spannung: { lo: 550, hi: 650, base: () => 0, text: 'Spannungsarm- und Rekristallisationsglühen', tc: 0.7 },
  rekrist: { lo: 550, hi: 650, base: () => 0, text: 'Spannungsarm- und Rekristallisationsglühen', tc: 0.7 },
  weich: { lo: 690, hi: 745, base: () => 0, text: 'Weichglühen', tc: 1.1 },
  normal: { lo: 30, hi: 50, base: gsk, text: 'Normalglühen', tc: 0.3 },
  haerten: { lo: 30, hi: 50, base: gsk, text: 'Härten', tc: 0.3 },
  diffusion: { lo: 1050, hi: 1150, base: () => 0, text: 'Diffusionsglühen', tc: 0.7 },
};

export interface FecOpt {
  /** Bänder, die gezeigt werden */
  baender?: Band[];
  /** dieses Band kräftig und mit «?» statt Namen */
  frage?: Band;
  /** senkrechte Linie bei diesem Kohlenstoffgehalt */
  c?: number;
  /** Härtetemperatur beim Marker zeigen */
  zeigeH?: boolean;
}

/** Stahlecke des Eisen-Kohlenstoff-Diagramms mit Temperaturbereichen. */
export function fec(o: FecOpt = {}) {
  const s = blatt(390, 'Fe-C-Diagramm, Stahlecke');
  const X = (c: number) => 90 + (c / 1.4) * 510;
  const Y = (t: number) => 340 - ((t - 500) / 650) * 300;
  const baender = o.baender ?? [];
  // Bänder
  const gezeichnet = new Set<string>();
  for (const b of baender) {
    const d = BAND_DEF[b];
    const key = `${d.lo}-${d.hi}-${d.base === gsk}`;
    const stark = o.frage !== undefined && (b === o.frage || (BAND_DEF[o.frage].text === d.text));
    if (gezeichnet.has(key) && !stark) continue;
    gezeichnet.add(key);
    const oben: string[] = [], unten: string[] = [];
    for (let c = 0; c <= 1.4001; c += 0.05) {
      const base = d.base(c);
      oben.push(`${X(c).toFixed(1)},${Y(Math.min(1150, base + d.hi)).toFixed(1)}`);
      unten.unshift(`${X(c).toFixed(1)},${Y(base + d.lo).toFixed(1)}`);
    }
    s.append(el('polygon', { points: [...oben, ...unten].join(' '), fill: stark ? BAND_STARK : o.frage ? BAND_HELL : BAND, stroke: 'none' }));
    // Steht der C-Marker mit seiner Temperatur links, wandert der Name des schrägen Bands nach rechts (sonst decken sie sich)
    const tc = d.base === gsk && o.c !== undefined && o.c < 0.55 ? 0.75 : d.tc;
    const ty = Y(d.base(tc) + (d.lo + d.hi) / 2) + 5;
    if (stark) txt(s, X(tc), ty, '?', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
    else if (!o.frage) txt(s, X(tc), d.base === gsk ? Y(d.base(tc) + d.hi) - 6 : ty, d.text, { 'font-size': 15.5, 'text-anchor': 'middle', fill: '#7a2e12' });
  }
  // Raster und Achsen
  for (let t = 500; t <= 1100; t += 100) {
    line(s, X(0), Y(t), X(1.4), Y(t), { stroke: '#e3e6ea' });
    txt(s, X(0) - 8, Y(t) + 5, String(t), { 'font-size': 15, 'text-anchor': 'end', fill: C.GRAU });
  }
  for (let c = 0; c <= 1.4001; c += 0.2) {
    line(s, X(c), Y(500), X(c), Y(500) + 5, { stroke: C.INK });
    txt(s, X(c), Y(500) + 20, fmt(c, 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.GRAU });
  }
  line(s, X(0), Y(500), X(1.4), Y(500), { stroke: C.INK });
  line(s, X(0), Y(500), X(0), Y(1150), { stroke: C.INK });
  txt(s, X(0) - 8, Y(1150) + 4, '°C', { 'font-size': 15, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X(0.7), Y(500) + 40, 'Kohlenstoffgehalt in %', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  // Linien GS, SE, PSK, GP
  const gs: string[] = [];
  for (let c = 0; c <= 0.8001; c += 0.05) gs.push(`${X(c).toFixed(1)},${Y(gsk(c)).toFixed(1)}`);
  s.append(el('polyline', { points: gs.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  s.append(el('polyline', { points: [[0.8, 723], [1.0, 780], [1.2, 825], [1.4, 865]].map(([c, t]) => `${X(c)},${Y(t)}`).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  line(s, X(0.02), Y(723), X(1.4), Y(723), { stroke: C.INK, 'stroke-width': 2.5 });
  s.append(el('path', { d: `M${X(0)},${Y(911)} Q${X(0.03)},${Y(800)} ${X(0.02)},${Y(723)} L${X(0.008)},${Y(500)}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  const pkt = (c: number, t: number, n: string, dx: number, dy: number) => {
    s.append(el('circle', { cx: X(c), cy: Y(t), r: 3.2, fill: C.INK }));
    txt(s, X(c) + dx, Y(t) + dy, n, { 'font-size': 14, 'font-weight': 700 });
  };
  pkt(0, 911, 'G', 6, -6);
  pkt(0.02, 723, 'P', 6, -8);
  pkt(0.8, 723, 'S', -4, 20);
  txt(s, X(1.4) - 14, Y(723) + 18, 'K', { 'font-size': 14, 'font-weight': 700 });
  txt(s, X(1.4) - 14, Y(865) - 8, 'E', { 'font-size': 14, 'font-weight': 700 });
  // Gefüge
  txt(s, X(1.05), Y(980), 'Austenit', { 'font-size': 14, 'text-anchor': 'middle' });
  txt(s, X(0.35), Y(510), 'Ferrit + Perlit', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, X(0.8), Y(510), 'Perlit', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, X(1.15), Y(510), 'Perlit + Zementit', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
  // Marker
  if (o.c !== undefined) {
    const c = o.c, th = haertetemp(c);
    line(s, X(c), Y(545), X(c), Y(o.zeigeH ? th : gsk(c)), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    s.append(el('circle', { cx: X(c), cy: Y(gsk(c)), r: 5, fill: C.L }));
    txt(s, X(c) + 8, Y(560), `C = ${fmt(c, 2)} %`, { 'font-size': 16.5, fill: C.L, 'font-weight': 600 });
    if (o.zeigeH) {
      s.append(el('circle', { cx: X(c), cy: Y(th), r: 5, fill: C.V }));
      txt(s, X(c) + 8, Y(th) - 8, `${th} °C`, { 'font-size': 16.5, fill: C.V, 'font-weight': 600 });
    }
  }
  return s;
}

// ---------------------------------------------------------------- Temperaturverlauf
export type Verlauf = 'haerten' | 'vergueten' | 'direkt' | 'einfach' | 'isotherm';
interface Seg { name: string; d: string; lx: number; ly: number; rot?: number; ende?: boolean }

const VERLAUF: Record<Verlauf, { titel: string; h: number; segs: Seg[] }> = {
  haerten: {
    titel: 'Temperaturverlauf beim Härten', h: 80,
    segs: [
      { name: 'Erwärmen', d: 'M70,250 C120,240 170,90 230,80', lx: 120, ly: 160, rot: -55 },
      { name: 'Halten', d: 'M230,80 L300,80', lx: 265, ly: 70 },
      { name: 'Abschrecken', d: 'M300,80 L310,250', lx: 294, ly: 165, ende: true },
      { name: 'Anlassen', d: 'M310,250 C340,250 360,180 390,180 L470,180 C490,180 500,250 560,250', lx: 430, ly: 170 },
    ],
  },
  vergueten: {
    titel: 'Temperaturverlauf beim Vergüten', h: 80,
    segs: [
      { name: 'Erwärmen', d: 'M70,250 C120,240 170,90 230,80', lx: 120, ly: 160, rot: -55 },
      { name: 'Halten', d: 'M230,80 L300,80', lx: 265, ly: 70 },
      { name: 'Abschrecken', d: 'M300,80 L310,250', lx: 294, ly: 165, ende: true },
      { name: 'Anlassen', d: 'M310,250 C340,250 360,130 390,130 L470,130 C490,130 500,250 560,250', lx: 430, ly: 120 },
    ],
  },
  direkt: {
    titel: 'Direkthärten', h: 110,
    segs: [
      { name: 'Aufkohlen', d: 'M70,250 L110,70 L230,70', lx: 170, ly: 60 },
      { name: 'Abkühlen auf Härtetemperatur', d: 'M230,70 L250,110', lx: 256, ly: 98 },
      { name: 'Abschrecken', d: 'M250,110 L262,250', lx: 160, ly: 150 },
      { name: 'Anlassen', d: 'M262,250 L300,195 L380,195 L400,250 L560,250', lx: 340, ly: 185 },
    ],
  },
  einfach: {
    titel: 'Einfachhärten', h: 110,
    segs: [
      { name: 'Aufkohlen', d: 'M70,250 L110,70 L200,70', lx: 155, ly: 60 },
      { name: 'Abkühlen', d: 'M200,70 C230,170 260,250 290,250', lx: 140, ly: 190 },
      { name: 'Erwärmen', d: 'M290,250 L330,110', lx: 300, ly: 160, ende: true },
      { name: 'Abschrecken', d: 'M330,110 L342,250', lx: 348, ly: 160 },
      { name: 'Anlassen', d: 'M342,250 L380,195 L450,195 L470,250 L560,250', lx: 415, ly: 185 },
    ],
  },
  isotherm: {
    titel: 'Härten nach isothermischer Umwandlung', h: 110,
    segs: [
      { name: 'Aufkohlen', d: 'M70,250 L110,70 L200,70', lx: 155, ly: 60 },
      { name: 'Halten im Salzbad', d: 'M200,70 L220,165 L320,165', lx: 215, ly: 185 },
      { name: 'Erwärmen', d: 'M320,165 L340,110', lx: 322, ly: 125, ende: true },
      { name: 'Abschrecken', d: 'M340,110 L352,250', lx: 358, ly: 160 },
      { name: 'Anlassen', d: 'M352,250 L390,200 L460,200 L480,250 L560,250', lx: 425, ly: 190 },
    ],
  },
};
export const verlaufSegmente = (a: Verlauf) => VERLAUF[a].segs.map((x) => x.name);

/** Temperatur über Zeit. frage = Name eines Abschnitts, der rot mit «?» erscheint. ohneTitel versteckt den Namen des Verfahrens. */
export function verlauf(a: Verlauf, o: { frage?: string; ohneTitel?: boolean } = {}) {
  const v = VERLAUF[a];
  const s = blatt(300, v.titel);
  txt(s, 320, 28, o.ohneTitel ? 'Welches Verfahren?' : v.titel, { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle' });
  // Achsen
  line(s, 60, 260, 600, 260, { stroke: C.INK, 'marker-end': ref(s, 'D') });
  line(s, 60, 260, 60, 45, { stroke: C.INK, 'marker-end': ref(s, 'D') });
  txt(s, 590, 282, 'Zeit', { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 48, 150, 'Temperatur', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU, transform: 'rotate(-90 48 150)' });
  line(s, 60, v.h, 590, v.h, { stroke: C.GRAU, 'stroke-dasharray': '10 4 2 4' });
  txt(s, 590, v.h - 6, 'Härtetemperatur', { 'font-size': 15, 'text-anchor': 'end', fill: C.GRAU });
  // Fläche unter der Kurve
  const ganz = v.segs.map((x, i) => (i === 0 ? x.d : x.d.replace(/^M[\d.,]+\s*/, ' '))).join(' ');
  s.append(el('path', { d: `${ganz} L560,260 L70,260 Z`, fill: '#fbe3da', stroke: 'none' }));
  for (const g of v.segs) {
    const rot = o.frage === g.name;
    s.append(el('path', { d: g.d, fill: 'none', stroke: rot ? C.F : ROT, 'stroke-width': rot ? 5 : 2.6 }));
    const t = rot ? '?' : g.name;
    txt(s, g.lx, g.ly, t, { 'font-size': rot ? 20 : 15.5, 'font-weight': rot ? 700 : 400, fill: rot ? C.F : C.INK, ...(g.ende ? { 'text-anchor': 'end' } : {}), ...(g.rot && !rot ? { transform: `rotate(${g.rot} ${g.lx} ${g.ly})`, 'text-anchor': 'middle' } : {}) });
  }
  return s;
}

// ---------------------------------------------------------------- Gefüge
function zufall(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
function koerner(s: SVGSVGElement, x: number, y: number, w: number, n: number, seed: number) {
  const r = zufall(seed);
  const st = w / n;
  const p: [number, number][][] = [];
  for (let i = 0; i <= n; i++) {
    p.push([]);
    for (let j = 0; j <= n; j++) {
      const rand = i === 0 || j === 0 || i === n || j === n;
      p[i].push([x + j * st + (rand ? 0 : (r() - 0.5) * st * 0.6), y + i * st + (rand ? 0 : (r() - 0.5) * st * 0.6)]);
    }
  }
  s.append(el('rect', { x, y, width: w, height: w, fill: '#d6e8f7', stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const q = [p[i][j], p[i][j + 1], p[i + 1][j + 1], p[i + 1][j]];
      s.append(el('polygon', { points: q.map((a) => a.join(',')).join(' '), fill: 'none', stroke: '#3d6c97', 'stroke-width': 1.2 }));
    }
}

/** Grobkörniges und feinkörniges Gefüge mit Pfeil. frage = Verfahren als «?». */
export function gefuege(o: { frage?: boolean } = {}) {
  const s = blatt(270, 'Gefüge grob und fein');
  txt(s, 130, 30, 'grobkörnig', { 'font-size': 14, 'text-anchor': 'middle' });
  txt(s, 510, 30, 'feinkörnig, gleichmässig', { 'font-size': 14, 'text-anchor': 'middle' });
  koerner(s, 40, 45, 180, 4, 7);
  koerner(s, 420, 45, 180, 11, 3);
  line(s, 240, 135, 400, 135, { stroke: C.V, 'stroke-width': 6, 'marker-end': ref(s, 'V') });
  txt(s, 320, 115, o.frage ? '?' : 'Normalglühen', { 'font-size': o.frage ? 22 : 14, 'font-weight': 700, 'text-anchor': 'middle', fill: C.V });
  txt(s, 320, 165, 'über GSK, dann', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, 320, 182, 'langsam abkühlen', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Härteverzug
/** Querschnitt eines Drehteils beim Abschrecken. Phase 1: heisser Kern, Phase 2: Kern kühlt ab. */
export function verzug(phase: 1 | 2) {
  const s = blatt(300, 'Querschnitt beim Abschrecken');
  const cx = 230, cy = 150, R = 115;
  s.append(el('circle', { cx, cy, r: R + 22, fill: '#e4f1fb', stroke: '#9cc3e3', 'stroke-dasharray': '4 4' }));
  s.append(el('circle', { cx, cy, r: R, fill: '#7fb2de', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  const rk = phase === 1 ? 78 : 38;
  s.append(el('circle', { cx, cy, r: rk, fill: ROT, opacity: 0.9 }));
  if (phase === 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.3;
      const p = (r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const [x1, y1] = p(R - 4), [x2, y2] = p(R - 28);
      line(s, x1, y1, x2, y2, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const p = (r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const [x1, y1] = p(rk + 30), [x2, y2] = p(rk + 4);
      line(s, x1, y1, x2, y2, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    }
  }
  // Risse am Rand
  s.append(el('path', { d: `M${cx + 60},${cy - R + 18} l10,-8 l-4,-6 l8,-5`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('path', { d: `M${cx - 95},${cy + 55} l-10,4 l2,8 l-9,4`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  // Beschriftung rechts
  const lbl = (y: number, x0: number, y0: number, t: string) => {
    line(s, x0, y0, 400, y - 5, { stroke: C.GRAU });
    txt(s, 405, y, t, { 'font-size': 16.5 });
  };
  lbl(70, cx + 80, cy - 70, 'Randzone (schon kalt)');
  lbl(150, cx + rk - 10, cy, phase === 1 ? 'Kern (noch heiss)' : 'Kern (kühlt jetzt ab)');
  lbl(230, cx - 95, cy + 58, 'Härterisse');
  txt(s, 405, 270, 'Pfeile: wer schrumpfen will', { 'font-size': 15, fill: C.F });
  return s;
}

// ---------------------------------------------------------------- Vergütungsschaubild
/** Vergütungsschaubild (vereinfacht). t = Anlasstemperatur als blaue Linie. */
export function schaubild(st: Stahl, o: { t?: number } = {}) {
  const s = blatt(340, `Vergütungsschaubild ${st}`);
  const k = SCHAUBILD[st];
  const X = (t: number) => 100 + ((t - 450) / 250) * 420;
  const Y = (v: number) => 290 - (v / k.max) * 240;
  const YA = (a: number) => 290 - (a / 30) * 240;
  txt(s, 310, 26, `Vergütungsschaubild ${st} (vereinfacht)`, { 'font-size': 14.5, 'font-weight': 600, 'text-anchor': 'middle' });
  const schritt = k.max > 1000 ? 200 : 100;
  for (let v = 0; v <= k.max; v += schritt) {
    line(s, X(450), Y(v), X(700), Y(v), { stroke: '#e3e6ea' });
    txt(s, X(450) - 8, Y(v) + 4, String(v), { 'font-size': 14.5, 'text-anchor': 'end', fill: C.GRAU });
  }
  for (let t = 450; t <= 700; t += 50) {
    line(s, X(t), Y(0), X(t), Y(k.max), { stroke: '#e3e6ea' });
    txt(s, X(t), Y(0) + 18, String(t), { 'font-size': 14.5, 'text-anchor': 'middle', fill: C.GRAU });
  }
  for (let a = 0; a <= 30; a += 10) txt(s, X(700) + 8, YA(a) + 4, String(a), { 'font-size': 14.5, fill: C.V });
  line(s, X(450), Y(0), X(700), Y(0), { stroke: C.INK });
  line(s, X(450), Y(0), X(450), Y(k.max), { stroke: C.INK });
  line(s, X(700), Y(0), X(700), YA(30), { stroke: C.V });
  txt(s, X(450) - 8, Y(k.max) - 10, 'N/mm²', { 'font-size': 14.5, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X(700) + 8, YA(30) - 10, 'A in %', { 'font-size': 14.5, fill: C.V });
  txt(s, X(575), Y(0) + 38, 'Anlasstemperatur in °C', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
  line(s, X(450), Y(k.rm[0]), X(700), Y(k.rm[1]), { stroke: C.F, 'stroke-width': 2.6 });
  line(s, X(450), Y(k.re[0]), X(700), Y(k.re[1]), { stroke: C.F, 'stroke-width': 2.6, 'stroke-dasharray': '10 6' });
  line(s, X(450), YA(k.a[0]), X(700), YA(k.a[1]), { stroke: C.V, 'stroke-width': 2.6, 'stroke-dasharray': '12 4 2 4' });
  txt(s, X(462), Y(k.rm[0]) - 8, 'R_m', { 'font-size': 14, fill: C.F, 'font-weight': 600 });
  txt(s, X(462), Y(k.re[0]) + 20, 'R_e', { 'font-size': 14, fill: C.F, 'font-weight': 600 });
  txt(s, X(575), YA((k.a[0] + k.a[1]) / 2) + 20, 'A', { 'font-size': 14, fill: C.V, 'font-weight': 600 });
  if (o.t !== undefined) {
    line(s, X(o.t), Y(0), X(o.t), Y(k.max), { stroke: C.L, 'stroke-width': 2 });
    txt(s, X(o.t) + 5, Y(0) - 6, `${o.t} °C`, { 'font-size': 15.5, fill: C.L, 'font-weight': 600 });
    // kleine Punkte auf den Kurven
    for (const [v, y] of [[wert(st, 'rm', o.t), Y], [wert(st, 're', o.t), Y]] as const) s.append(el('circle', { cx: X(o.t), cy: y(v), r: 3.5, fill: C.L }));
    s.append(el('circle', { cx: X(o.t), cy: YA(wert(st, 'a', o.t)), r: 3.5, fill: C.L }));
  }
  return s;
}

// ---------------------------------------------------------------- Tabelle Kaltarbeitsstähle
/** Tabelle «Wärmebehandlung unlegierter Kaltarbeitsstähle». hervor = Kurzname der Zeile, die blau hinterlegt ist. */
export function tabelle(hervor?: string) {
  const RH = 42, KH = 76; // Zeilenhöhe, Kopfhöhe (gross fürs Handy)
  const s = blatt(KH + KALT.length * RH + 60, 'Wärmebehandlung unlegierter Kaltarbeitsstähle');
  const xs = [6, 86, 168, 274, 352, 424, 492, 562, 634];
  const y0 = 40;
  txt(s, 320, 26, 'Wärmebehandlung Kaltarbeitsstähle', { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  s.append(el('rect', { x: xs[0], y: y0, width: xs[8] - xs[0], height: KH, fill: '#f6efe0', stroke: C.INK }));
  const kopf1 = ['Stahl', 'Werkst.-', 'Härtet.', 'Abkühl-', 'HRC n.', 'HRC nach Anlassen bei'];
  const kopf2 = ['', 'Nr.', 'in °C', 'mittel', 'Härten', '100 °C', '200 °C', '300 °C'];
  kopf1.forEach((t, i) => txt(s, i === 5 ? (xs[5] + xs[8]) / 2 : (xs[i] + xs[i + 1]) / 2, y0 + 26, t, { 'font-size': 15, 'text-anchor': 'middle' }));
  kopf2.forEach((t, i) => txt(s, (xs[i] + xs[i + 1]) / 2, y0 + 60, t, { 'font-size': 15, 'text-anchor': 'middle' }));
  KALT.forEach((k, r) => {
    const y = y0 + KH + r * RH;
    if (k.name === hervor) s.append(el('rect', { x: xs[0], y, width: xs[8] - xs[0], height: RH, fill: '#dbe6fb' }));
    const zellen = [k.name, k.nr, `${k.von}…${k.bis}`, k.mittel, ...k.hrc.map(String)];
    zellen.forEach((t, i) => txt(s, (xs[i] + xs[i + 1]) / 2, y + 27, t, { 'font-size': 16, 'text-anchor': 'middle' }));
    line(s, xs[0], y + RH, xs[8], y + RH, { stroke: '#c9ced6' });
  });
  const yEnde = y0 + KH + KALT.length * RH;
  s.append(el('rect', { x: xs[0], y: y0, width: xs[8] - xs[0], height: yEnde - y0, fill: 'none', stroke: C.INK }));
  for (let i = 1; i < 8; i++) line(s, xs[i], i >= 5 ? y0 + 36 : y0, xs[i], yEnde, { stroke: C.INK, 'stroke-width': 0.8 });
  line(s, xs[5], y0 + 36, xs[8], y0 + 36, { stroke: C.INK, 'stroke-width': 0.8 });
  line(s, xs[4], y0, xs[4], yEnde, { stroke: C.INK, 'stroke-width': 0.8 });
  return s;
}

// ---------------------------------------------------------------- Flammhärten
/** Randschichthärten mit Flamme, Teile 1–4 nummeriert. */
export function flamm() {
  const s = blatt(300, 'Flammhärten einer Führungsbahn');
  // Werkstück
  s.append(el('rect', { x: 30, y: 200, width: 580, height: 60, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 30, y: 200, width: 270, height: 10, fill: '#5b6b7a' }));
  s.append(el('rect', { x: 300, y: 200, width: 90, height: 13, fill: '#f2683a' }));
  // Brausen und Brenner
  s.append(el('rect', { x: 250, y: 105, width: 70, height: 60, rx: 4, fill: '#9cc9ef', stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 320, y: 105, width: 80, height: 60, rx: 4, fill: GELB, stroke: '#a68512' }));
  for (let i = 0; i < 5; i++) {
    const x = 330 + i * 15;
    s.append(el('path', { d: `M${x},165 L${x + 7},200 L${x + 14},165 Z`, fill: '#f28b2e', stroke: '#c2410c', 'stroke-width': 0.8 }));
  }
  for (let i = 0; i < 6; i++) {
    const x = 262 + i * 10;
    line(s, x, 172, x - 18, 196, { stroke: '#2c7fc9', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
  }
  line(s, 270, 105, 270, 80, { stroke: C.STAHLRAND, 'stroke-width': 3 });
  line(s, 360, 105, 360, 80, { stroke: '#a68512', 'stroke-width': 3 });
  // Vorschub
  line(s, 420, 135, 520, 135, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  txt(s, 470, 122, 'Vorschub', { 'font-size': 16, 'text-anchor': 'middle', fill: C.V });
  // Nummern
  const nr = (n: number, x: number, y: number, px: number, py: number) => {
    line(s, x, y, px, py, { stroke: C.INK });
    s.append(el('circle', { cx: x, cy: y, r: 12, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, x, y + 5, String(n), { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
  };
  nr(1, 430, 60, 385, 110);
  nr(2, 200, 60, 265, 110);
  nr(3, 120, 288, 150, 206);
  nr(4, 420, 288, 360, 208);
  return s;
}
export const FLAMM_TEILE = ['Brenner', 'Wasserbrause', 'gehärtete Randschicht', 'glühende Randzone'];
export { GLUEHEN };
