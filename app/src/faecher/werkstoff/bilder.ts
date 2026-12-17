// Eigene Bilder zur Wärmebehandlung (keine Buchbilder). Linien G–S–K und S–E aus fe-c/diagramm.ts (TB S. 166).
// Wiederverwendbar: fec, verlauf, gefuege, verzug, schaubild, tabelle, flamm.
import { blatt, C, el, LB, line, ref, strichpunkt, txt } from '../../core/draw/svg';
import { fmt } from '../../core/zahl';
import { GLUEHEN, gsk, haertetemp, KALT, kurve, SCHAUBILD, VERG, wert, type Gluehen, type Groesse, type Stahl } from './daten';
import { gp, se } from './fe-c/diagramm';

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
  weich: { lo: 680, hi: 750, base: () => 0, text: 'Weichglühen', tc: 1.1 },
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
  // Raster und Achsen
  for (let t = 500; t <= 1100; t += 100) {
    line(s, X(0), Y(t), X(1.4), Y(t), { stroke: '#e3e6ea' });
    txt(s, X(0) - 8, Y(t) + 5, String(t), { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  }
  for (let c = 0; c <= 1.4001; c += 0.2) {
    line(s, X(c), Y(500), X(c), Y(500) + 5, { stroke: C.INK });
    txt(s, X(c), Y(500) + 20, fmt(c, 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  }
  line(s, X(0), Y(500), X(1.4), Y(500), { stroke: C.INK });
  line(s, X(0), Y(500), X(0), Y(1150), { stroke: C.INK });
  txt(s, X(0) - 8, Y(1150) + 4, '°C', { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X(0.7), Y(500) + 40, 'Kohlenstoffgehalt in %', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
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
    const tc = d.base === gsk && o.c !== undefined && o.c < 0.55 ? 0.75 : b === 'weich' && o.c !== undefined && o.c > 0.9 ? 0.45 : d.tc;
    // Weichglühen: Name unter der Linie P–S–K, sonst wird er durchgestrichen
    const ty = b === 'weich' ? Y(d.lo + 4) : Y(d.base(tc) + (d.lo + d.hi) / 2) + 5;
    if (stark) txt(s, X(tc), ty, '?', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
    else if (!o.frage) txt(s, X(tc), d.base === gsk ? Y(d.base(tc) + d.hi) - 6 : ty, d.text, { 'font-size': 16, 'text-anchor': 'middle', fill: '#7a2e12' });
  }
  // Linien G–S, S–E, P–S–K, G–P (Daten aus dem Fe-C-Diagramm)
  const gs: string[] = [];
  for (let c = 0; c <= 0.8001; c += 0.05) gs.push(`${X(c).toFixed(1)},${Y(gsk(c)).toFixed(1)}`);
  s.append(el('polyline', { points: gs.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  const sePts: string[] = [];
  for (let c = 0.8; c <= 1.4001; c += 0.05) sePts.push(`${X(c).toFixed(1)},${Y(se(c)).toFixed(1)}`);
  s.append(el('polyline', { points: sePts.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  line(s, X(0.02), Y(723), X(1.4), Y(723), { stroke: C.INK, 'stroke-width': 2.5 });
  s.append(el('path', { d: `M${X(gp(911))},${Y(911)} L${X(gp(723))},${Y(723)} L${X(0.008)},${Y(500)}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  const pkt = (c: number, t: number, n: string, dx: number, dy: number) => {
    s.append(el('circle', { cx: X(c), cy: Y(t), r: 3.2, fill: C.INK }));
    txt(s, X(c) + dx, Y(t) + dy, n, { 'font-size': 16, 'font-weight': 700 });
  };
  pkt(0, 911, 'G', 6, -6);
  pkt(0.02, 723, 'P', 6, -8);
  pkt(0.8, 723, 'S', o.c !== undefined && Math.abs(o.c - 0.8) < 0.06 ? -20 : -4, 20);
  txt(s, X(1.4) - 14, Y(723) + 18, 'K', { 'font-size': 16, 'font-weight': 700 });
  txt(s, X(1.4) - 16, Y(se(1.4)) + 22, 'E', { 'font-size': 16, 'font-weight': 700 });
  // Gefüge
  txt(s, X(1.05), Y(980), 'Austenit', { 'font-size': 16, 'text-anchor': 'middle' });
  txt(s, X(0.35), Y(510), 'Ferrit + Perlit', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, X(0.8), Y(510), 'Perlit', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, X(1.15), Y(510), 'Perlit + Zementit', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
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
export type Verlauf = 'haerten' | 'vergueten' | 'direkt' | 'einfach' | 'doppel' | 'isotherm';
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
      { name: 'Abkühlen auf Härtetemperatur', d: 'M230,70 L250,110', lx: 272, ly: 142 },
      { name: 'Abschrecken', d: 'M250,110 L262,250', lx: 160, ly: 150 },
      { name: 'Anlassen', d: 'M262,250 L300,195 L380,195 L400,250 L560,250', lx: 340, ly: 185 },
    ],
  },
  einfach: {
    titel: 'Einfachhärten', h: 110,
    segs: [
      { name: 'Aufkohlen', d: 'M70,250 L110,70 L200,70', lx: 155, ly: 60 },
      { name: 'Abkühlen', d: 'M200,70 C230,170 260,250 290,250', lx: 140, ly: 190 },
      { name: 'Erwärmen', d: 'M290,250 L330,110', lx: 318, ly: 100, ende: true },
      { name: 'Abschrecken', d: 'M330,110 L342,250', lx: 348, ly: 160 },
      { name: 'Anlassen', d: 'M342,250 L380,195 L450,195 L470,250 L560,250', lx: 415, ly: 185 },
    ],
  },
  doppel: {
    titel: 'Doppelhärten', h: 130,
    segs: [
      { name: 'Aufkohlen', d: 'M70,250 L95,70 L165,70', lx: 92, ly: 58 },
      { name: 'Abkühlen', d: 'M165,70 C180,170 195,250 215,250', lx: 100, ly: 225 },
      { name: 'Kernhärten', d: 'M215,250 L240,95 L280,95 L290,250', lx: 222, ly: 84 },
      { name: 'Randhärten', d: 'M290,250 L315,130 L355,130 L365,250', lx: 312, ly: 119 },
      { name: 'Anlassen', d: 'M365,250 L395,200 L470,200 L490,250 L560,250', lx: 400, ly: 190 },
    ],
  },
  isotherm: {
    titel: 'Härten nach isothermischer Umwandlung', h: 110,
    segs: [
      { name: 'Aufkohlen', d: 'M70,250 L110,70 L200,70', lx: 155, ly: 60 },
      { name: 'Halten im Salzbad', d: 'M200,70 L220,165 L320,165', lx: 150, ly: 188 },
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
  txt(s, 320, 28, o.ohneTitel ? 'Welches Verfahren?' : v.titel, { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle' });
  // Achsen
  line(s, 60, 260, 600, 260, { stroke: C.INK, 'marker-end': ref(s, 'D') });
  line(s, 60, 260, 60, 45, { stroke: C.INK, 'marker-end': ref(s, 'D') });
  txt(s, 590, 282, 'Zeit', { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 48, 150, 'Temperatur', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU, transform: 'rotate(-90 48 150)' });
  line(s, 60, v.h, 590, v.h, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(530) });
  txt(s, 590, v.h - 6, 'Härtetemperatur', { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  // Fläche unter der Kurve
  const ganz = v.segs.map((x, i) => (i === 0 ? x.d : x.d.replace(/^M[\d.,]+\s*/, ' '))).join(' ');
  s.append(el('path', { d: `${ganz} L560,260 L70,260 Z`, fill: '#fbe3da', stroke: 'none' }));
  for (const g of v.segs) {
    const rot = o.frage === g.name;
    s.append(el('path', { d: g.d, fill: 'none', stroke: rot ? C.F : ROT, 'stroke-width': rot ? 5 : 2.6 }));
    const t = rot ? '?' : g.name;
    txt(s, g.lx, g.ly, t, { 'font-size': rot ? 20 : 16.5, 'font-weight': rot ? 700 : 400, fill: rot ? C.F : C.INK, ...(g.ende ? { 'text-anchor': 'end' } : {}), ...(g.rot && !rot ? { transform: `rotate(${g.rot} ${g.lx} ${g.ly})`, 'text-anchor': 'middle' } : {}) });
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
  txt(s, 130, 30, 'grobkörnig', { 'font-size': 16, 'text-anchor': 'middle' });
  txt(s, 510, 30, 'feinkörnig, gleichmässig', { 'font-size': 16, 'text-anchor': 'middle' });
  koerner(s, 40, 45, 180, 4, 7);
  koerner(s, 420, 45, 180, 11, 3);
  line(s, 240, 135, 400, 135, { stroke: C.V, 'stroke-width': 6, 'marker-end': ref(s, 'V') });
  txt(s, 320, 115, o.frage ? '?' : 'Normalglühen', { 'font-size': o.frage ? 22 : 14, 'font-weight': 700, 'text-anchor': 'middle', fill: C.V });
  txt(s, 320, 165, 'über G–S–K, dann', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, 320, 182, 'langsam abkühlen', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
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
  txt(s, 405, 270, 'Pfeile: wer schrumpfen will', { 'font-size': 16, fill: C.F });
  return s;
}

// ---------------------------------------------------------------- Vergütungsschaubild
/** Vergütungsschaubild nach FK S. 379/380 (Kurven abgelesen). t = Anlasstemperatur als blaue Linie. */
export function schaubild(st: Stahl, o: { t?: number } = {}) {
  const s = blatt(340, `Vergütungsschaubild ${st}`);
  const k = SCHAUBILD[st];
  const X = (t: number) => 100 + ((t - 450) / 250) * 420;
  const Y = (v: number) => 290 - (v / k.max) * 240;
  const YA = (a: number) => 290 - (a / 30) * 240;
  const pfad = (g: Groesse, y: (v: number) => number) => {
    const p: string[] = [];
    for (let t = k.von; t <= k.bis + 0.1; t += 5) p.push(`${X(t).toFixed(1)},${y(kurve(st, g, t)).toFixed(1)}`);
    return p.join(' ');
  };
  txt(s, 310, 26, `Vergütungsschaubild ${st}`, { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle' });
  const schritt = k.max > 1000 ? 200 : 100;
  for (let v = 0; v <= k.max; v += schritt) {
    line(s, X(450), Y(v), X(700), Y(v), { stroke: '#e3e6ea' });
    txt(s, X(450) - 8, Y(v) + 4, String(v), { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  }
  for (let t = 450; t <= 700; t += 25) line(s, X(t), Y(0), X(t), Y(k.max), { stroke: t % 50 === 0 ? '#dde1e6' : '#eef0f3' });
  for (let t = 450; t <= 700; t += 50) txt(s, X(t), Y(0) + 18, String(t), { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  for (let a = 0; a <= 30; a += 10) txt(s, X(700) + 8, YA(a) + 4, String(a), { 'font-size': 16, fill: C.V });
  line(s, X(450), Y(0), X(700), Y(0), { stroke: C.INK });
  line(s, X(450), Y(0), X(450), Y(k.max), { stroke: C.INK });
  line(s, X(700), Y(0), X(700), YA(30), { stroke: C.V });
  txt(s, X(450) - 8, Y(k.max) - 10, 'N/mm²', { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X(700) + 8, YA(30) - 10, 'A in %', { 'font-size': 16, fill: C.V });
  txt(s, X(575), Y(0) + 38, 'Anlasstemperatur in °C', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  s.append(el('polyline', { points: pfad('rm', Y), fill: 'none', stroke: C.F, 'stroke-width': 2.6 }));
  s.append(el('polyline', { points: pfad('re', Y), fill: 'none', stroke: C.F, 'stroke-width': 2.6, 'stroke-dasharray': '10 6' }));
  s.append(el('polyline', { points: pfad('a', YA), fill: 'none', stroke: C.V, 'stroke-width': 2.6, 'stroke-dasharray': '12 4 2 4' }));
  // Namen links vom Kurvenanfang, A in der Mitte unter der Kurve
  const t0 = k.von;
  txt(s, X(t0) - 4, Y(kurve(st, 'rm', t0)) + 5, 'R_m', { 'font-size': 16, fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, X(t0) - 4, Y(kurve(st, 're', t0)) + 5, 'R_e', { 'font-size': 16, fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  // «A» über oder unter der Kurve A, dort wo der Abstand zu R_m und R_e am grössten ist
  let bestT = k.von + 25, bestY = 0, best = -1;
  for (let t = k.von + 20; t <= k.bis - 20; t += 5) {
    if (o.t !== undefined && Math.abs(t - o.t) < 20) continue;
    const ya = YA(kurve(st, 'a', t));
    for (const y of [ya - 10, ya + 22]) {
      const mitte = y - 6;
      const d = Math.min(Math.abs(mitte - Y(kurve(st, 're', t))), Math.abs(mitte - Y(kurve(st, 'rm', t))));
      if (d > best) { best = d; bestT = t; bestY = y; }
    }
  }
  txt(s, X(bestT), bestY, 'A', { 'font-size': 16, fill: C.V, 'font-weight': 600, 'text-anchor': 'middle' });
  if (o.t !== undefined) {
    line(s, X(o.t), Y(0), X(o.t), Y(k.max), { stroke: C.L, 'stroke-width': 2 });
    // Nahe am rechten Rand links von der Linie, sonst deckt die Zahl die «0» der A-Achse
    const links = X(o.t) + 70 > X(700);
    txt(s, X(o.t) + (links ? -5 : 5), Y(0) - 6, `${o.t} °C`, { 'font-size': 16, fill: C.L, 'font-weight': 600, 'text-anchor': links ? 'end' : 'start' });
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
  kopf1.forEach((t, i) => txt(s, i === 5 ? (xs[5] + xs[8]) / 2 : (xs[i] + xs[i + 1]) / 2, y0 + 26, t, { 'font-size': 18, 'text-anchor': 'middle' }));
  kopf2.forEach((t, i) => txt(s, (xs[i] + xs[i + 1]) / 2, y0 + 60, t, { 'font-size': 18, 'text-anchor': 'middle' }));
  KALT.forEach((k, r) => {
    const y = y0 + KH + r * RH;
    if (k.name === hervor) s.append(el('rect', { x: xs[0], y, width: xs[8] - xs[0], height: RH, fill: '#dbe6fb' }));
    const zellen = [k.name, k.nr, `${k.von}…${k.bis}`, k.mittel, ...k.hrc.map(String)];
    zellen.forEach((t, i) => txt(s, (xs[i] + xs[i + 1]) / 2, y + 27, t, { 'font-size': 18, 'text-anchor': 'middle' }));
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
  txt(s, 470, 122, 'Vorschub', { 'font-size': 17, 'text-anchor': 'middle', fill: C.V });
  // Nummern
  const nr = (n: number, x: number, y: number, px: number, py: number) => {
    line(s, x, y, px, py, { stroke: C.INK });
    s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, x, y + 6, String(n), { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' });
  };
  nr(1, 430, 60, 385, 110);
  nr(2, 200, 60, 265, 110);
  nr(3, 120, 283, 150, 206);
  nr(4, 420, 283, 360, 208);
  return s;
}
export const FLAMM_TEILE = ['Brenner', 'Wasserbrause', 'gehärtete Randschicht', 'glühende Randzone'];
export { GLUEHEN };

// ---------------------------------------------------------------- Härte- und Anlasstemperaturen (P39)
/**
 * Fe-C-Diagramm 0 … 1200 °C wie TB S. 166 rechts / FK S. 376 Bild 2: Band «Härtetemperatur»
 * (G–S–K + 20 … 60 °C), Anlasstemperatur beim Vergüten und beim Härten.
 * frage: dieses Band mit «?» statt Namen. c: senkrechte Linie bis G–S–K, mit wert bis zur Härtetemperatur.
 */
export function anlassBereiche(o: { frage?: 'haerte' | 'verg' | 'anlass'; c?: number; wert?: boolean } = {}) {
  const s = blatt(380, 'Härte- und Anlasstemperaturen im Fe-C-Diagramm');
  const X = (c: number) => 95 + (c / 1.3) * 500;
  const Y = (t: number) => 325 - (t / 1200) * 290;
  // Bänder
  const oben: string[] = [], unten: string[] = [];
  for (let c = 0.2; c <= 1.3001; c += 0.05) {
    oben.push(`${X(c).toFixed(1)},${Y(gsk(c) + 60).toFixed(1)}`);
    unten.unshift(`${X(c).toFixed(1)},${Y(gsk(c) + 20).toFixed(1)}`);
  }
  const farbe = (k: string, f: string) => (o.frage === k ? BAND_STARK : f);
  s.append(el('polygon', { points: [...oben, ...unten].join(' '), fill: farbe('haerte', '#9cc9ef'), stroke: 'none' }));
  s.append(el('rect', { x: X(0.2), y: Y(700), width: X(0.6) - X(0.2), height: Y(500) - Y(700), fill: farbe('verg', GELB) }));
  s.append(el('rect', { x: X(0.2), y: Y(350), width: X(1.3) - X(0.2), height: Y(200) - Y(350), fill: farbe('anlass', '#b9e3b5') }));
  // Raster und Achsen
  for (let t = 0; t <= 1200; t += 200) {
    line(s, X(0), Y(t), X(1.3), Y(t), { stroke: '#e3e6ea' });
    txt(s, X(0) - 8, Y(t) + 5, String(t), { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  }
  for (let c = 0; c <= 1.2001; c += 0.2) {
    line(s, X(c), Y(0), X(c), Y(0) + 5, { stroke: C.INK });
    txt(s, X(c), Y(0) + 20, fmt(c, 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  }
  line(s, X(0), Y(0), X(1.3), Y(0), { stroke: C.INK });
  line(s, X(0), Y(0), X(0), Y(1200), { stroke: C.INK });
  txt(s, X(0) - 8, Y(1200) - 10, '°C', { 'font-size': 16, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X(0.65), Y(0) + 42, 'Kohlenstoffgehalt in %', { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  // Linien
  const gsP: string[] = [], seP: string[] = [];
  for (let c = 0; c <= 0.8001; c += 0.05) gsP.push(`${X(c).toFixed(1)},${Y(gsk(c)).toFixed(1)}`);
  for (let c = 0.8; c <= 1.3001; c += 0.05) seP.push(`${X(c).toFixed(1)},${Y(se(c)).toFixed(1)}`);
  s.append(el('polyline', { points: gsP.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  s.append(el('polyline', { points: seP.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  line(s, X(0.02), Y(723), X(1.3), Y(723), { stroke: C.INK, 'stroke-width': 2.5 });
  s.append(el('path', { d: `M${X(0)},${Y(911)} L${X(0.02)},${Y(723)} L${X(0.008)},${Y(0)}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, X(0) + 6, Y(911) - 8, 'G', { 'font-size': 16, 'font-weight': 700 });
  txt(s, X(0.02) + 6, Y(723) + 18, 'P', { 'font-size': 16, 'font-weight': 700 });
  txt(s, X(0.8) - 5, Y(723) + 20, 'S', { 'font-size': 16, 'font-weight': 700 });
  txt(s, X(1.3) - 14, Y(723) + 20, 'K', { 'font-size': 16, 'font-weight': 700 });
  txt(s, X(1.3) - 14, Y(se(1.3)) - 8, 'E', { 'font-size': 16, 'font-weight': 700 });
  txt(s, X(0.65), Y(1080), 'Austenit', { 'font-size': 16, 'text-anchor': 'middle' });
  // Namen der Bänder
  const name = (k: 'haerte' | 'verg' | 'anlass', x: number, y: number, t: string) =>
    txt(s, x, y, o.frage === k ? '?' : o.frage ? '' : t, { 'font-size': o.frage === k ? 20 : 16, 'font-weight': o.frage === k ? 700 : 400, 'text-anchor': 'middle', fill: '#1f3b57' });
  name('haerte', X(0.3), Y(gsk(0.3) + 60) - 8, 'Härtetemperatur');
  name('verg', X(0.4), Y(640) + 4, 'Anlassen beim');
  if (o.frage !== 'verg' && !o.frage) txt(s, X(0.4), Y(640) + 24, 'Vergüten', { 'font-size': 16, 'text-anchor': 'middle', fill: '#1f3b57' });
  name('anlass', X(0.75), Y(275) + 6, 'Anlassen beim Härten');
  if (o.c !== undefined) {
    const th = haertetemp(o.c), bis = o.wert ? th : gsk(o.c);
    line(s, X(o.c), Y(0), X(o.c), Y(bis), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    s.append(el('circle', { cx: X(o.c), cy: Y(gsk(o.c)), r: 5, fill: C.L }));
    txt(s, X(o.c) + 8, Y(425) + 6, `C = ${fmt(o.c, 2)} %`, { 'font-size': 16, fill: C.L, 'font-weight': 600 });
    if (o.wert) {
      s.append(el('circle', { cx: X(o.c), cy: Y(th), r: 5, fill: C.V }));
      txt(s, X(1.05), Y(560), `ϑ_H ≈ ${th} °C`, { 'font-size': 16, fill: C.V, 'font-weight': 600, 'text-anchor': 'middle' });
    }
  }
  return s;
}

// ---------------------------------------------------------------- Einhärtung im Querschnitt (TB S. 168)
/** Querschnitt eines runden Teils: gehärtete Randschicht (Martensit) und Kern. durch = härtet ganz durch. */
export function einhaertung(d: number, tiefe: number, durch: boolean) {
  const s = blatt(300, 'Querschnitt nach dem Härten');
  const cx = 170, cy = 150, R = 120;
  const rk = durch ? 0 : Math.max(18, R * (1 - (2 * tiefe) / d));
  s.append(el('circle', { cx, cy, r: R, fill: '#6f7f8f', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  if (rk > 0) s.append(el('circle', { cx, cy, r: rk, fill: '#d6e8f7', stroke: '#9cc3e3' }));
  line(s, cx - R - 10, cy, cx + R + 10, cy, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * R + 20) });
  line(s, cx, cy - R - 10, cx, cy + R + 10, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * R + 20) });
  txt(s, cx, cy + R + 26, `⌀ ${fmt(d)} mm`, { 'font-size': 16, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  const lbl = (y: number, x0: number, y0: number, t: string) => {
    line(s, x0, y0, 330, y - 5, { stroke: C.GRAU });
    txt(s, 335, y, t, { 'font-size': 16.5 });
  };
  lbl(70, cx + R * 0.72, cy - R * 0.62, 'gehärtete Randschicht');
  txt(s, 335, 92, '(Martensit, hart)', { 'font-size': 16, fill: C.GRAU });
  if (rk > 0) {
    lbl(170, cx + rk * 0.4, cy + rk * 0.3, 'Kern ungehärtet');
    txt(s, 335, 192, '(Perlit, zäh)', { 'font-size': 16, fill: C.GRAU });
  } else txt(s, 335, 180, 'ganz durchgehärtet', { 'font-size': 16.5 });
  return s;
}

// ---------------------------------------------------------------- Anlassfarben
/** Blank geschliffener Flachstab, links heiss, rechts kühl. Farben werden mit steigender Temperatur gelb → braun → violett → blau. */
export function anlassfarben(o: { frage?: boolean } = {}) {
  const s = blatt(250, 'Anlassfarben auf einer blanken Fläche');
  const F = ['#5b7fc7', '#3f5fa8', '#7b4d9a', '#8a5a2b', '#c9a04a', '#e8d49a', '#d8dde3'];
  const w = 540 / F.length;
  F.forEach((f, i) => s.append(el('rect', { x: 50 + i * w, y: 70, width: w + 0.5, height: 70, fill: f })));
  s.append(el('rect', { x: 50, y: 70, width: 540, height: 70, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  // Brenner links
  for (let i = 0; i < 3; i++) s.append(el('path', { d: `M${20 + i * 10},200 L${28 + i * 10},150 L${36 + i * 10},200 Z`, fill: '#f28b2e', stroke: '#c2410c', 'stroke-width': 0.8 }));
  line(s, 120, 175, 520, 175, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  txt(s, 320, 200, 'Wärme fliesst vom heissen Ende zum kühlen Ende', { 'font-size': 16, 'text-anchor': 'middle', fill: C.V });
  txt(s, 60, 55, o.frage ? 'heisses Ende' : 'heiss: blau', { 'font-size': 16 });
  txt(s, 580, 55, o.frage ? 'kühles Ende' : 'kühler: gelb, dann blank', { 'font-size': 16, 'text-anchor': 'end' });
  if (o.frage) ['A', 'B', 'C', 'D'].forEach((n, i) => txt(s, 50 + w * (i * 1.5 + 0.9), 112, n, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle', fill: '#fff', stroke: '#222', 'stroke-width': 0.6 }));
  return s;
}

// ---------------------------------------------------------------- Zeichnungsangabe (NA S. 324–327, ISO 15787)
/** Bolzen mit örtlich begrenzter Wärmebehandlung: breite Strich-Punkt-Linie ausserhalb der Kontur, Angabe beim Schriftfeld. */
export function waermeAngabe(zeilen: string[]) {
  const s = blatt(300, 'Zeichnungsangabe wärmebehandeltes Teil');
  const y = 100;
  // Bolzen: Kopf, Schaft
  s.append(el('path', { d: `M60,${y - 40} h60 v20 h330 v40 h-330 v20 h-60 Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2.2 }));
  line(s, 40, y, 470, y, { stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(430) });
  // Bereich, der wärmebehandelt sein muss: breite Strich-Punkt-Linie (Typ 04.2) ausserhalb der Kontur
  line(s, 250, y - 30, 390, y - 30, { stroke: C.INK, 'stroke-width': 3.2, 'stroke-dasharray': strichpunkt(140, { d: LB.breit }) });
  // Masse
  line(s, 250, y - 26, 250, y + 50, { stroke: C.INK, 'stroke-width': 0.8 });
  line(s, 390, y - 26, 390, y + 50, { stroke: C.INK, 'stroke-width': 0.8 });
  line(s, 450, y + 20, 450, y + 50, { stroke: C.INK, 'stroke-width': 0.8 });
  line(s, 250, y + 44, 390, y + 44, { stroke: C.INK, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, 320, y + 38, '32 ±2', { 'font-size': 16, 'text-anchor': 'middle' });
  line(s, 390, y + 44, 450, y + 44, { stroke: C.INK, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, 420, y + 38, '15 ±5', { 'font-size': 16, 'text-anchor': 'middle' });
  // Legende und Angaben
  line(s, 40, 196, 90, 196, { stroke: C.INK, 'stroke-width': 3.2, 'stroke-dasharray': strichpunkt(50, { d: LB.breit }) });
  zeilen.forEach((t, i) => txt(s, 100, 202 + i * 24, t, { 'font-size': 17 }));
  return s;
}

// ---------------------------------------------------------------- Tabelle Vergütungsstähle (TB S. 169)
/** Auszug «Wärmebehandlung von Vergütungsstählen». hervor = Kurzname der Zeile, die blau hinterlegt ist. */
export function tabelleVerg(hervor?: string) {
  const L = VERG;
  const RH = 40, KH = 70;
  const s = blatt(KH + L.length * RH + 100, 'Wärmebehandlung von Vergütungsstählen');
  const xs = [6, 126, 210, 330, 500, 634];
  const y0 = 40;
  txt(s, 320, 26, 'Vergüten (Auszug TB)', { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  s.append(el('rect', { x: xs[0], y: y0, width: xs[5] - xs[0], height: KH, fill: '#f6efe0', stroke: C.INK }));
  const kopf1 = ['Stahl', 'Werkst.-', 'Härten¹⁾', 'Abschreck-', 'Anlassen'];
  const kopf2 = ['', 'Nr.', 'in °C', 'mittel', 'in °C'];
  kopf1.forEach((t, i) => txt(s, (xs[i] + xs[i + 1]) / 2, y0 + 28, t, { 'font-size': 18, 'text-anchor': 'middle' }));
  kopf2.forEach((t, i) => txt(s, (xs[i] + xs[i + 1]) / 2, y0 + 54, t, { 'font-size': 18, 'text-anchor': 'middle' }));
  L.forEach((k, r) => {
    const y = y0 + KH + r * RH;
    if (k.name === hervor) s.append(el('rect', { x: xs[0], y, width: xs[5] - xs[0], height: RH, fill: '#dbe6fb' }));
    const zellen = [k.name, k.nr, `${k.von}…${k.bis}`, k.mittel, `${k.anlassen[0]}…${k.anlassen[1]}`];
    zellen.forEach((t, i) => txt(s, (xs[i] + xs[i + 1]) / 2, y + 26, t, { 'font-size': 18, 'text-anchor': 'middle' }));
    line(s, xs[0], y + RH, xs[5], y + RH, { stroke: '#c9ced6' });
  });
  const yEnde = y0 + KH + L.length * RH;
  s.append(el('rect', { x: xs[0], y: y0, width: xs[5] - xs[0], height: yEnde - y0, fill: 'none', stroke: C.INK }));
  for (let i = 1; i < 5; i++) line(s, xs[i], y0, xs[i], yEnde, { stroke: C.INK, 'stroke-width': 0.8 });
  txt(s, xs[0] + 4, yEnde + 28, '¹⁾ unterer Wert: Abschrecken in Wasser,', { 'font-size': 18, fill: C.GRAU });
  txt(s, xs[0] + 24, yEnde + 52, 'oberer Wert: Abschrecken in Öl', { 'font-size': 18, fill: C.GRAU });
  return s;
}
