// Bausteine für die Bild-Erklärungen der Form- und Lagetoleranzen: Toleranzzone aufbauen, Bezug zeigen, Istform hineinlegen.
// Farben: Orange = Toleranzzone, Violett = Bezug, Schwarz = wirkliches Element, Blau = Masse und Messwerte. Abweichungen stark überhöht.
import { C, el, mittellinie, ref, txt } from '../../../core/draw/svg';
import { indikator, indikatorBreite, tedMass } from '../../../core/draw/gps';
import type { GtZeile, SymId } from '../../../core/gps';
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, type Bild } from '../../../core/schritte';
import { hs } from '../gps-werkstatt/aufgaben';
import { bild, wort, type S } from '../bemassung/erklaerung-bilder';

export { bild, feld, nr, paar, ring, strich, wort } from '../bemassung/erklaerung-bilder';
export type { S };
type A = Record<string, string | number>;
export const ZF = '#fde7d9';
export const GELB = '#e0b400';
const ROT = '#c4242a';

// ---------- Grundformen ----------
export const poly = (s: S, p: number[][], o: A = {}) =>
  s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round', ...o }));
export const lin = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1.1, ...o }));
/** Doppelpfeil in Farbe L (Mass), V (Zone) oder R. */
export const dp = (s: S, x1: number, y1: number, x2: number, y2: number, f: 'L' | 'V' | 'R' | 'F' | 'M' = 'V') =>
  lin(s, x1, y1, x2, y2, { stroke: C[f], 'stroke-width': 1.6, 'marker-start': ref(s, f), 'marker-end': ref(s, f) });
export const einPfeil = (s: S, x1: number, y1: number, x2: number, y2: number, f: 'L' | 'V' | 'R' | 'F' | 'M' = 'V') =>
  lin(s, x1, y1, x2, y2, { stroke: C[f], 'stroke-width': 2.2, 'marker-end': ref(s, f) });
export const t = (s: S, x: number, y: number, w: string, o: A = {}) => txt(s, x, y, w, { 'font-size': 19, ...o });
/** Bezug: violette Strichpunktlinie (Achse, Mittelebene) oder dicke Linie (Fläche). */
export const bezugL = (s: S, x1: number, y1: number, x2: number, y2: number, flaeche = false) => {
  if (flaeche) return lin(s, x1, y1, x2, y2, { stroke: C.R, 'stroke-width': 5, 'stroke-linecap': 'round' });
  mittellinie(s, x1, y1, x2, y2);
  const m = s.lastElementChild!;
  m.setAttribute('stroke', C.R); m.setAttribute('stroke-width', '2.2');
};
/** Zone um die Strecke a–b, ganze Breite b. */
export const band = (s: S, x1: number, y1: number, x2: number, y2: number, br: number, o: A = {}) => {
  const L = Math.hypot(x2 - x1, y2 - y1), nx = (-(y2 - y1) / L) * (br / 2), ny = ((x2 - x1) / L) * (br / 2);
  poly(s, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]], { fill: ZF, 'fill-opacity': 0.8, stroke: C.V, 'stroke-width': 1.6, ...o });
};
/** Wirkliche Linie von a nach b, leicht wellig. */
export const welle = (s: S, x1: number, y1: number, x2: number, y2: number, h = 4, o: A = {}) => {
  const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, p: string[] = [];
  for (let i = 0; i <= 40; i++) { const k = i / 40, q = h * Math.sin(k * 11); p.push(`${(x1 + (x2 - x1) * k + nx * q).toFixed(1)},${(y1 + (y2 - y1) * k + ny * q).toFixed(1)}`); }
  s.append(el('path', { d: `M${p.join('L')}`, fill: 'none', stroke: C.INK, 'stroke-width': 3.2, 'stroke-linecap': 'round', ...o }));
};
export const kr = (s: S, cx: number, cy: number, r: number, o: A = {}) => s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.INK, 'stroke-width': 2.4, ...o }));
/** Ringzone zwischen zwei Kreisen mit gleicher Mitte. */
export const ringZone = (s: S, cx: number, cy: number, ra: number, ri: number) => {
  kr(s, cx, cy, (ra + ri) / 2, { stroke: ZF, 'stroke-width': ra - ri });
  kr(s, cx, cy, ra, { stroke: C.V, 'stroke-width': 1.6 }); kr(s, cx, cy, ri, { stroke: C.V, 'stroke-width': 1.6 });
};
/** Unrundes Profil r(θ) = R + a · cos(n · θ), gedreht um phi (Grad). */
export const profil = (s: S, cx: number, cy: number, R: number, a: number, n: number, phi = 0, o: A = {}) => {
  const p: string[] = [];
  for (let i = 0; i < 120; i++) { const w = (i / 120) * 2 * Math.PI, r = R + a * Math.cos(n * (w - Math.PI / 2 - (phi * Math.PI) / 180)); p.push(`${(cx + r * Math.cos(w)).toFixed(1)},${(cy - r * Math.sin(w)).toFixed(1)}`); }
  s.append(el('path', { d: `M${p.join('L')}Z`, fill: 'none', stroke: C.INK, 'stroke-width': 3, ...o }));
};
export const haken = (s: S, x: number, y: number, gut: boolean) => s.append(el('path', {
  d: gut ? `M${x - 9},${y} L${x - 3},${y + 7} L${x + 10},${y - 8}` : `M${x - 8},${y - 8} L${x + 8},${y + 8} M${x + 8},${y - 8} L${x - 8},${y + 8}`,
  fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 4, 'stroke-linecap': 'round',
}));

// ---------- Vorhandene Bilder ergänzen ----------
/** Felder des Toleranzrahmens gelb tönen (0 = Symbol, 1 = Wert, 2 = erster Bezug …; mehrere Zeilen laufen weiter). */
export const rf = (b: Bild, ...n: number[]): Bild => dazu(b, (s) => {
  const z = Array.from(s.querySelectorAll('rect')).filter((r) => r.getAttribute('height') === '30' && r.getAttribute('stroke-width') === '1.3' && !r.getAttribute('stroke-dasharray'));
  for (const i of n) {
    if (!z[i]) throw new Error(`rf: Feld ${i} fehlt im Rahmen (${z.length} Felder)`);
    z[i].setAttribute('fill', '#ffe98a');
  }
});
/** Kasten um einen Bereich. */
export const kasten = (b: Bild, ...r: [number, number, number, number][]): Bild =>
  dazu(b, (s) => r.forEach(([x, y, width, height]) => s.append(el('rect', { x, y, width, height, rx: 5, fill: 'none', stroke: GELB, 'stroke-width': 4 }))));

// ---------- Messwerte: Zone so breit wie t, vom kleinsten Wert aus ----------
export interface Reihe { n?: string; w: number[]; /** Zone zeigen */ tol?: number; /** Zone beginnt hier statt beim kleinsten Wert */ ab?: number; /** Pfeil f zeigen */ f?: boolean; fuss?: string; gut?: boolean; st?: (string | number)[]; blass?: boolean }
/** Messwerte (Hundertstel mm) als Punkte. Bei einem Feld stehen alle Werte da, sonst nur grösster und kleinster. */
export const messBild = (rs: Reihe[], o: { tolText?: string; von?: number; bis?: number; punkte?: boolean } = {}): Bild => bild(300 + (rs.some((r) => r.fuss) ? 30 : 0) + (o.tolText ? 28 : 0), 'Messwerte im Diagramm', (s) => {
  const alle = rs.flatMap((r) => [...r.w, ...(r.tol ? [r.ab ?? Math.min(...r.w), (r.ab ?? Math.min(...r.w)) + r.tol] : [])]);
  const lo = Math.min(0, o.von ?? 0, ...alle), hi = Math.max(0, o.bis ?? 0, ...alle), y1 = 225, sk = 160 / Math.max(1, hi - lo), Y = (v: number) => y1 - (v - lo) * sk;
  const B = 624 / rs.length;
  rs.forEach((r, i) => {
    const x0 = 8 + i * B, pl = rs.length === 1 ? 90 : 64, pr = rs.length === 1 ? 110 : 40, mx = Math.max(...r.w), mn = Math.min(...r.w);
    const X = (k: number) => (r.w.length === 1 ? x0 + B / 2 : x0 + pl + ((B - pl - pr) * k) / (r.w.length - 1));
    if (r.n) t(s, x0 + B / 2, 24, r.n, { 'text-anchor': 'middle', 'font-weight': 600 });
    if (r.tol) {
      s.append(el('rect', { x: x0 + 8, y: Y((r.ab ?? mn) + r.tol), width: B - 16, height: r.tol * sk, fill: ZF, stroke: C.V, 'stroke-width': 1.6 }));
    }
    lin(s, x0 + 8, Y(0), x0 + B - 8, Y(0), { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
    if (i === 0) t(s, x0 + 10, Y(0) - 5, '0', { fill: C.GRAU, 'font-size': 18 });
    s.append(el('polyline', { points: r.w.map((v, k) => `${X(k)},${Y(v)}`).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
    const im = r.w.indexOf(mx), iu = r.w.indexOf(mn);
    r.w.forEach((v, k) => {
      const wichtig = k === im || k === iu;
      kr(s, X(k), Y(v), wichtig && r.f ? 7 : 5.5, { fill: wichtig && r.f ? GELB : C.L, stroke: C.L, 'stroke-width': 2 });
      if (wichtig || rs.length === 1) t(s, X(k), v === mn && mn !== mx ? Y(v) + 24 : Y(v) - 12, hs(v), { 'text-anchor': 'middle', 'font-size': 18, fill: C.L, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
      t(s, X(k), 276, String(r.st?.[k] ?? k + 1), { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
    });
    if (r.f && mx !== mn) {
      const xf = x0 + B - (rs.length === 1 ? 60 : 18);
      dp(s, xf, Y(mn), xf, Y(mx), 'L');
      if (rs.length === 1) t(s, xf + 12, (Y(mn) + Y(mx)) / 2 + 6, 'f', { fill: C.L, 'font-weight': 700 });
    }
    if (r.fuss) {
      if (r.gut !== undefined) haken(s, x0 + 24, 306, r.gut);
      t(s, x0 + B / 2 + (r.gut === undefined ? 0 : 14), 312, r.fuss, { 'text-anchor': 'middle', 'font-size': rs.length > 2 ? 18 : 20, 'font-weight': 600 });
    }
    if (i) lin(s, x0, 34, x0, 284, { stroke: '#d6d9dd' });
  });
  if (o.tolText) t(s, 320, (rs.some((r) => r.fuss) ? 330 : 300) + 14, o.tolText, { 'text-anchor': 'middle', fill: C.V });
});

// ---------- Zonen der Toleranzarten ----------
export interface ZOpt { /** 1 = Teil und Bezug, 2 = Zone, 3 = Istform in der Zone (Standard) */ st?: 1 | 2 | 3; w?: string; /** falsch = Istform ragt heraus */ raus?: boolean; titel?: string; /** nur Lauf axial: Planfläche links am Bund (Welle geht rechts weiter) */ links?: boolean }
export type ZArt = SymId | 'laufAxial' | 'gesamtAxial' | 'parallelAchse' | 'parEbene' | 'senkAchse';

const stirn = (s: S, o: ZOpt, ganz: boolean) => {
  if (o.links) {
    poly(s, [[90, 90], [330, 90], [330, 150], [90, 150]]); poly(s, [[400, 90], [540, 90], [540, 150], [400, 150]]); poly(s, [[330, 40], [400, 40], [400, 200], [330, 200]]);
    bezugL(s, 60, 120, 570, 120); t(s, 70, 80, 'Bezugsachse A', { fill: C.R });
    for (const [a, b] of ganz ? [[28, 88], [152, 212]] : [[51, 69], [171, 189]]) band(s, 318, a, 318, b, 34);
    dp(s, 301, 226, 335, 226); t(s, 346, 232, o.w ?? 't');
    if (ganz) { welle(s, 313, 40, 317, 88, 2); welle(s, 321, 152, 325, 200, 2); } else for (const [y, x] of [[60, 326], [180, 315]]) kr(s, x, y, 6, { fill: C.INK });
    return;
  }
  // Welle mit Planfläche rechts
  poly(s, [[90, 90], [400, 90], [400, 150], [90, 150]], { fill: '#eef2f7' });
  poly(s, [[330, 40], [400, 40], [400, 200], [330, 200]]);
  bezugL(s, 60, 120, 560, 120); t(s, 70, 80, 'Bezugsachse A', { fill: C.R });
  if (o.st === 1) return;
  if (ganz) band(s, 412, 28, 412, 212, 34);
  else for (const y of [60, 180]) band(s, 412, y - 9, 412, y + 9, 34);
  dp(s, 395, 226, 429, 226); t(s, 440, 232, o.w ?? 't');
  if (o.st === 2) return;
  if (ganz) welle(s, 402, 40, o.raus ? 446 : 418, 200, 4);
  else { welle(s, 402, 40, 402, 200, 0, { 'stroke-width': 0 }); for (const [y, x] of [[60, 405], [180, 416]]) kr(s, x, y, 6, { fill: C.INK }); }
};
const Z: Record<string, (s: S, o: ZOpt) => void> = {
  geradheit: (s, o) => {
    if (o.st === 1) return welle(s, 110, 120, 530, 116, 13);
    band(s, 90, 118, 550, 118, 38); dp(s, 575, 99, 575, 137); t(s, 588, 125, o.w ?? 't');
    if (o.st !== 2) welle(s, 110, 120, 530, 116, o.raus ? 30 : 13);
  },
  ebenheit: (s, o) => {
    const e = (y: number, a: A) => poly(s, [[90, y + 80], [450, y + 80], [550, y], [190, y]], a), za = { fill: ZF, 'fill-opacity': 0.65, stroke: C.V, 'stroke-width': 1.6 };
    if (o.st !== 1) e(110, za);
    if (o.st !== 2) s.append(el('path', { d: 'M110,172 Q190,188 270,168 T440,174 L522,98 Q440,112 360,94 T200,100Z', fill: '#d6dde6', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
    if (o.st !== 1) { e(76, { ...za, 'fill-opacity': 0.3 }); dp(s, 70, 156, 70, 190); t(s, 58, 179, o.w ?? 't', { 'text-anchor': 'end' }); }
  },
  rundheit: (s, o) => {
    if (o.st !== 1) { ringZone(s, 300, 125, 98, 74); dp(s, 300 + 74, 125, 300 + 98, 125); t(s, 410, 131, o.w ?? 't'); }
    if (o.st !== 2) profil(s, 300, 125, 86, o.raus ? 18 : 9, 5);
    mittellinie(s, 190, 125, 368, 125); mittellinie(s, 300, 15, 300, 235);
  },
  zylinderform: (s, o) => {
    if (o.st !== 1) { band(s, 80, 58, 430, 58, 28); band(s, 80, 182, 430, 182, 28); ringZone(s, 540, 120, 76, 48); dp(s, 455, 44, 455, 72); t(s, 446, 34, o.w ?? 't'); }
    mittellinie(s, 60, 120, 450, 120); mittellinie(s, 455, 120, 625, 120); mittellinie(s, 540, 35, 540, 205);
    if (o.st !== 2) { welle(s, 90, 62, 420, 55, 6); welle(s, 90, 180, 420, 186, 6); lin(s, 90, 62, 90, 180, { 'stroke-width': 2.6 }); lin(s, 420, 52, 420, 180, { 'stroke-width': 2.6 }); profil(s, 540, 120, 62, 8, 3); }
  },
  parallelitaet: (s, o) => {
    poly(s, [[110, 100], [530, 100], [530, 190], [110, 190]], { stroke: o.st === 2 ? C.GRAU : C.INK, 'stroke-width': 1.4 });
    if (o.st !== 1) { band(s, 90, 100, 550, 100, 34); dp(s, 572, 83, 572, 117); t(s, 584, 107, o.w ?? 't'); }
    if (o.st !== 2) welle(s, 110, o.raus ? 124 : 108, 530, o.raus ? 78 : 92, 4);
    bezugL(s, 90, 193, 550, 193, true); t(s, 110, 220, 'Bezug A', { fill: C.R });
  },
  rechtwinkligkeit: (s, o) => {
    poly(s, [[180, 40], [300, 40], [300, 190], [180, 190]], { stroke: o.st === 2 ? C.GRAU : C.INK, 'stroke-width': 1.4 });
    if (o.st !== 1) { band(s, 300, 30, 300, 190, 36); dp(s, 282, 18, 318, 18); t(s, 328, 25, o.w ?? 't'); }
    if (o.st !== 2) welle(s, 290, 188, o.raus ? 330 : 310, 42, 4);
    bezugL(s, 120, 193, 500, 193, true); t(s, 390, 220, 'Bezug A', { fill: C.R });
    s.append(el('path', { d: 'M340,190 A40 40 0 0 0 318,155', fill: 'none', stroke: C.INK, 'stroke-width': 1.1 })); t(s, 346, 168, '90°');
  },
  neigung: (s, o) => {
    if (o.st !== 1) { band(s, 160, 190, 440, 50, 34); dp(s, 449, 35, 464, 65); t(s, 474, 54, o.w ?? 't'); }
    if (o.st !== 2) welle(s, 172, 178, 440, 54, 4);
    bezugL(s, 120, 193, 540, 193, true); t(s, 430, 220, 'Bezug A', { fill: C.R });
    s.append(el('path', { d: 'M330,190 A170 170 0 0 0 312,114', fill: 'none', stroke: C.INK, 'stroke-width': 1.1 })); tedMass(s, 356, 154, '27°');
  },
  position: (s, o) => {
    bezugL(s, 120, 30, 120, 205, true); bezugL(s, 120, 205, 520, 205, true);
    t(s, 106, 60, 'C', { fill: C.R, 'text-anchor': 'end' }); t(s, 490, 230, 'B', { fill: C.R });
    lin(s, 120, 175, 330, 175, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); tedMass(s, 215, 175, '40');
    lin(s, 450, 90, 450, 205, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); tedMass(s, 450, 150, '25');
    if (o.st !== 1) { kr(s, 330, 90, 34, { fill: ZF, stroke: C.V, 'stroke-width': 1.6 }); lin(s, 354, 66, 392, 40, { stroke: C.V }); t(s, 396, 40, o.w ?? '⌀t', { fill: C.V }); }
    mittellinie(s, 270, 90, 470, 90); mittellinie(s, 330, 25, 330, 190);
    if (o.st !== 2 && o.st !== 1) kr(s, 342, 80, 6, { fill: C.INK });
  },
  koaxialitaet: (s, o) => {
    poly(s, [[90, 80], [240, 80], [240, 160], [90, 160]]); poly(s, [[240, 50], [470, 50], [470, 190], [240, 190]]);
    if (o.st !== 1) { band(s, 225, 120, 500, 120, 40); dp(s, 530, 100, 530, 140); t(s, 544, 127, o.w ?? '⌀t'); }
    bezugL(s, 60, 120, 510, 120); t(s, 90, 70, 'Bezug A', { fill: C.R });
    if (o.st !== 2) welle(s, 240, o.raus ? 136 : 130, 470, o.raus ? 150 : 112, 3);
  },
  symmetrie: (s, o) => {
    poly(s, [[120, 60], [250, 60], [250, 130], [370, 130], [370, 60], [480, 60], [480, 200], [120, 200]]);
    if (o.st !== 1) { band(s, 300, 45, 300, 190, 36); dp(s, 282, 32, 318, 32); t(s, 328, 38, o.w ?? 't'); }
    bezugL(s, 300, 14, 300, 222); t(s, 312, 226, 'Bezug A', { fill: C.R });
    if (o.st !== 2) welle(s, 308, 50, 311, 186, 2);
  },
  lauf: (s, o) => {
    poly(s, [[70, 95], [150, 95], [150, 145], [70, 145]]); poly(s, [[150, 60], [330, 60], [330, 180], [150, 180]]);
    bezugL(s, 45, 120, 370, 120); t(s, 48, 82, 'Achse A', { fill: C.R });
    lin(s, 240, 50, 240, 190, { stroke: C.V, 'stroke-width': 3 });
    if (o.st !== 1) { ringZone(s, 500, 120, 84, 56); dp(s, 556, 120, 584, 120); t(s, 594, 126, o.w ?? 't'); }
    mittellinie(s, 405, 120, 550, 120); mittellinie(s, 500, 20, 500, 220); kr(s, 500, 120, 4, { fill: C.R, stroke: C.R });
    if (o.st !== 2) kr(s, 494, 114, 70, { 'stroke-width': 3 });
  },
  gesamtlauf: (s, o) => {
    if (o.st !== 1) { band(s, 160, 52, 520, 52, 28); band(s, 160, 188, 520, 188, 28); dp(s, 545, 38, 545, 66); t(s, 557, 58, o.w ?? 't'); }
    bezugL(s, 50, 120, 570, 120); t(s, 60, 76, 'Achse A', { fill: C.R });
    poly(s, [[80, 90], [170, 90], [170, 150], [80, 150]], { 'fill-opacity': 0.6 });
    if (o.st !== 2) { welle(s, 170, 56, 510, 47, 4); welle(s, 170, 182, 510, 194, 4); lin(s, 170, 56, 170, 182, { 'stroke-width': 2.6 }); lin(s, 510, 43, 510, 190, { 'stroke-width': 2.6 }); }
  },
  laufAxial: (s, o) => stirn(s, o, false),
  gesamtAxial: (s, o) => stirn(s, o, true),
  parallelAchse: (s, o) => {
    if (o.st !== 1) { band(s, 110, 70, 530, 70, 38); dp(s, 556, 51, 556, 89); t(s, 568, 77, o.w ?? '⌀t'); }
    if (o.st !== 2) welle(s, 110, 78, 530, 62, 3);
    bezugL(s, 80, 180, 560, 180); t(s, 90, 212, 'Bezugsachse A', { fill: C.R });
  },
  parEbene: (s, o) => {
    if (o.st !== 1) { band(s, 110, 80, 530, 80, 34); dp(s, 556, 63, 556, 97); t(s, 568, 87, o.w ?? 't'); }
    if (o.st !== 2) welle(s, 110, o.raus ? 108 : 88, 530, o.raus ? 60 : 72, 3);
    bezugL(s, 90, 193, 550, 193, true); t(s, 110, 220, 'Bezug A (Ebene)', { fill: C.R });
  },
  senkAchse: (s, o) => {
    poly(s, [[150, 50], [470, 50], [470, 190], [150, 190]], { fill: '#eef2f7', 'stroke-width': 1.6 });
    if (o.st !== 1) { band(s, 310, 36, 310, 200, 40); dp(s, 290, 24, 330, 24); t(s, 340, 31, o.w ?? '⌀t'); }
    if (o.st !== 2) welle(s, 302, 190, o.raus ? 346 : 320, 50, 3);
    bezugL(s, 120, 193, 520, 193, true); t(s, 400, 220, 'Bezug A', { fill: C.R });
  },
};
/** Typische Toleranzzone einer Toleranzart mit Bezug (violett) und wirklichem Element (schwarz). */
export const zonenBild = (art: ZArt, o: ZOpt = {}): Bild => bild(o.titel ? 280 : 245, 'Toleranzzone', (s) => {
  Z[art](s, { st: 3, ...o });
  if (o.titel) wort(s, 320, 268, o.titel, { 'text-anchor': 'middle', 'font-size': 19 });
});

/** Rechtwinkliges Dreieck: Länge L (Ankathete), Winkel α, Abweichung (Gegenkathete). */
export const dreieck = (o: { L: string; a: string; f: string; zone?: string; passt?: boolean; hoch?: boolean }): Bild => bild(o.zone ? 260 : 230, 'Rechtwinkliges Dreieck', (s) => {
  const x0 = 90, x1 = 500, y0 = 170, y1 = 90;
  if (o.zone) {
    const h = o.passt ? 100 : 56;
    s.append(el('rect', { x: x0, y: y0 - h, width: x1 - x0, height: h, fill: ZF, stroke: C.V, 'stroke-width': 1.6 }));
    t(s, x0 + 60, y0 - h - 10, `Zone ${o.zone}`, { fill: C.V });
  }
  poly(s, [[x0, y0], [x1, y0], [x1, y1]], { fill: 'none', 'stroke-width': 1.6 });
  lin(s, x0, y0, x1, y1, { 'stroke-width': 3.4 });
  s.append(el('path', { d: `M${x0 + 150},${y0} A150 150 0 0 0 ${x0 + 147.3},${y0 - 28.7}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.1 }));
  t(s, x0 + 162, y0 - 9, o.a, { 'font-size': 20 });
  lin(s, x0, y0 + 4, x0, y0 + 36); lin(s, x1, y0 + 4, x1, y0 + 36); dp(s, x0, y0 + 30, x1, y0 + 30, 'L');
  t(s, (x0 + x1) / 2, y0 + 24, o.L, { 'text-anchor': 'middle', fill: C.L, 'font-size': 20 });
  dp(s, x1 + 18, y0, x1 + 18, y1, 'L'); t(s, x1 + 30, (y0 + y1) / 2 + 7, o.f, { fill: C.L, 'font-size': 20 });
});

/** Tabelle mit Zeilen «links | rechts», eine Zeile gelb. */
export const liste = (kopf: [string, string], z: [string, string][], gelb: number[] = [], x = 250): Bild => bild(48 + z.length * 38 + 8, 'Übersicht', (s) => {
  [kopf, ...z].forEach((q, i) => {
    const y = 6 + i * 38;
    s.append(el('rect', { x: 8, y, width: 624, height: 38, fill: i === 0 ? '#e3eef9' : gelb.includes(i - 1) ? '#fff3bf' : '#fff', stroke: '#b9c3ce', 'stroke-width': 1 }));
    t(s, 20, y + 26, q[0], { 'font-weight': i === 0 || gelb.includes(i - 1) ? 700 : 500 }); t(s, x, y + 26, q[1], { 'font-weight': i === 0 ? 700 : 400 });
  });
  lin(s, x - 12, 6, x - 12, 6 + (z.length + 1) * 38, { stroke: '#b9c3ce' });
});

/** Toleranzrahmen untereinander mit Text rechts, auf Wunsch mit Haken oder Kreuz. */
export const rahmenListe = (...r: [GtZeile[], string, boolean?][]): Bild => {
  const hoehe = r.map(([z]) => z.length * 30 + 24), w = Math.max(...r.map(([z]) => indikatorBreite(z)));
  return bild(hoehe.reduce((a, b) => a + b, 0) + 8, 'Toleranzrahmen', (s) => {
    let y = 14;
    r.forEach(([z, text, gut], i) => {
      const m = z.length * 15;
      if (gut !== undefined) haken(s, 34, y + m, gut);
      indikator(s, 60, y, z); t(s, 60 + w + 18, y + m + 7, text);
      y += hoehe[i];
    });
  });
};

const FORMEL_ENDE = /(<span class="eq">(?:[^<]|<\/?sub>|<span[^>]*>(?:[^<]|<\/?sub>)*<\/span>)*<\/span>) (?=[A-ZÄÖÜ]|[a-g]\) |<b>[A-ZÄÖÜ])/g;
/** Punkt nach einer Rechnung, wenn danach ein neuer Satz beginnt. */
export const punkt = (map: SchrittMap): SchrittMap => Object.fromEntries(Object.entries(map).map(([id, e]) => [id, (p) => {
  const x = e(p);
  return { ...x, schritte: x.schritte.map((s) => ({ ...s, cap: s.cap.replace(FORMEL_ENDE, '$1. ') })) };
}]));
