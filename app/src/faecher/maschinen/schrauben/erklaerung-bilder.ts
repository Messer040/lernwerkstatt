// Bilder nur für die Bild-Erklärungen «Schraubenverbindungen». Eigene Motive, schematisch.
// Darstellung: Normteile (Schraube, Mutter, Scheibe) ungeschnitten, verspannte Teile schraffiert (Normen-Auszug). Kräfte magenta, Längen blau, Momente grün.
import { C, blatt, el, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { gelb, ring, streich, schief, tab, teile, text } from '../../zeichnung/gewinde/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW } from './aufgaben-mw';
import { KLAUSUR } from './klausur';
import { PROBETEST } from './probetest';

export { gelb, ring, streich, tab, teile, text };
export type S = SVGSVGElement;
type A = Record<string, string | number>;
const K = 2.2, ROT = '#d32f2f', GELB = '#fff3bf', RAND = '#e0b400';
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL, o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': K, ...o }));
const poly = (s: S, p: [number, number][], fill: string, o: A = {}) => s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round', ...o }));
const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 20, ...o });
const M = (s: S, x: number, y: number, t: string, o: A = {}) => T(s, x, y, t, { 'text-anchor': 'middle', ...o });
const breit = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) => line(s, x1, y1, x2, y2, { 'stroke-width': K, ...o });
const haken = (s: S, x: number, y: number) => s.append(el('path', { d: `M${x - 9},${y} l6,8 l13,-17`, fill: 'none', stroke: C.M, 'stroke-width': 4, 'stroke-linecap': 'round' }));
const kreuz = (s: S, x: number, y: number) => s.append(el('path', { d: `M${x - 8},${y - 8} l16,16 m0,-16 l-16,16`, fill: 'none', stroke: ROT, 'stroke-width': 4, 'stroke-linecap': 'round' }));
const neu = (h: number, titel: string, f: (s: S) => void): Bild => () => { const s = blatt(h, titel); f(s); return s; };
const hat = (s: S) => ref(s, 'hat');

/** Bild der Aufgabe selbst. */
export const ALLES = [...AUFGABEN, ...AUFGABEN_MW, ...PROBETEST, ...KLAUSUR];
export const bildVon = (id: string, p: unknown): Bild => () => ALLES.find((t) => t.id === id)!.draw!(p);

/** Zwischenresultat: ab 1000 ganz, sonst zwei Stellen. `ru` rundet gleich, damit mit der gezeigten Zahl weitergerechnet wird. */
const st = (x: number) => (Math.abs(x) >= 1000 ? 0 : 2);
export const z = (x: number) => fmt(x, st(x));
export const ru = (x: number) => Number(x.toFixed(st(x)));
/** Zahl ohne Runden (Tabellenwerte). */
export const g = (x: number) => fmt(x, 3);

// ------------------------------------------------------------------ Stellen in B.verbindung()
type Z4 = [number, number, number, number];
/** Flächen gelb abdecken (Linien scheinen durch). Kräftiger als in gewinde/, damit Gelb auch auf blauem Stahl gelb bleibt. */
export const gelbFeld = (b: Bild, ...r: Z4[]): Bild => dazu(b, (s) => r.forEach(([x1, y1, x2, y2]) => s.append(el('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill: '#ffdf3d', 'fill-opacity': 0.68, stroke: RAND, 'stroke-width': 2 }))));
export const ORT: Record<'kopf' | 'mutter' | 'schaft' | 'oben' | 'unten' | 'spaltL' | 'spaltR' | 'gewUnten' | 'stiftMutter' | 'stiftEnde' | 'dehn', Z4> = {
  kopf: [258, 78, 342, 110], mutter: [260, 225, 340, 255], schaft: [284, 110, 316, 225], oben: [120, 110, 278, 165], unten: [120, 165, 278, 225],
  spaltL: [278, 110, 284, 225], spaltR: [316, 110, 322, 225], gewUnten: [284, 170, 316, 240], stiftMutter: [260, 80, 340, 110], stiftEnde: [284, 58, 316, 80], dehn: [290, 124, 310, 205],
};
export const zeig = (b: Bild, ...o: (keyof typeof ORT)[]): Bild => gelbFeld(b, ...o.map((k) => ORT[k]));
/** F_V-Beschriftung nach rechts rücken, damit der Momentpfeil sie nicht kreuzt. */
export const ruecke = (b: Bild, was: string, dx: number, dy = 0): Bild => dazu(b, (s) => {
  const t = [...s.querySelectorAll('text')].find((e) => (e.textContent ?? '').replace(/[\s\u200b]/g, '').startsWith(was));
  if (t) { t.setAttribute('x', String(Number(t.getAttribute('x')) + dx)); t.setAttribute('y', String(Number(t.getAttribute('y')) + dy)); }
});

// ------------------------------------------------------------------ Diagramme zum Vergleichen
/** Zwei (oder mehr) Balken im gleichen Massstab. */
export const balken = (titel: string, zeilen: [name: string, wert: number, text: string, farbe?: string][], schluss?: string): Bild => neu(24 + zeilen.length * 66 + (schluss ? 40 : 0), titel, (s) => {
  const mx = Math.max(...zeilen.map((q) => q[1]));
  zeilen.forEach(([n, w, t, f], i) => {
    const y = 14 + i * 66, b = Math.max(6, (w / mx) * 560);
    T(s, 36, y + 18, `${n}: ${t}`, { 'font-weight': 600 });
    rect(s, 36, y + 26, b, 24, f ?? C.STAHL, { 'stroke-width': 1.6 });
  });
  if (schluss) M(s, 320, 24 + zeilen.length * 66 + 20, schluss, { 'font-weight': 700 });
});
/** Leiter der Grössen: Jede Zeile eine Grösse mit Tabellenwert. Rot = zu klein, gelb = gewählt. Ohne wahl nur die Werte. */
export const leiter = (titel: string, kopf: string, liste: [string, number, string][], noetig?: { v: number; t: string }, wahl?: number): Bild => {
  const mitte = wahl ?? (noetig ? Math.max(0, liste.findIndex((q) => q[1] >= noetig.v)) : 0);
  const a = Math.max(0, Math.min(mitte - 2, liste.length - 4)), L = liste.slice(a, a + 4);
  return neu(62 + L.length * 42 + (noetig ? 34 : 0), titel, (s) => {
    T(s, 24, 30, kopf, { 'font-weight': 600 });
    const mx = Math.max(...L.map((q) => q[1]), noetig?.v ?? 0), X = (v: number) => 90 + (v / mx) * 360, y0 = 48;
    L.forEach(([n, w, t], i) => {
      const y = y0 + i * 42, idx = a + i, gew = wahl === idx, klein = !!noetig && w < noetig.v;
      if (gew) rect(s, 10, y, 620, 38, GELB, { stroke: RAND, 'stroke-width': 1.6 });
      T(s, 22, y + 26, n, { 'font-weight': gew ? 700 : 600 });
      rect(s, 90, y + 8, X(w) - 90, 22, noetig && wahl !== undefined && klein ? '#f0d3d3' : gew ? '#ffd84d' : '#dbe7f5', { 'stroke-width': 1.4 });
      T(s, 468, y + 26, t, { 'font-weight': gew ? 700 : 400 });
      if (wahl !== undefined && noetig) { if (klein) kreuz(s, 608, y + 19); else if (gew) haken(s, 608, y + 19); }
    });
    if (noetig) {
      const y2 = y0 + L.length * 42;
      line(s, X(noetig.v), y0, X(noetig.v), y2 + 4, { stroke: C.F, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' });
      M(s, Math.min(Math.max(X(noetig.v), 130), 480), y2 + 24, `nötig: ${noetig.t}`, { fill: C.F, 'font-weight': 700 });
    }
  });
};
/** Zeilen einer Rechnung prüfen: ok (grün), falsch (rot), offen. */
export const zeilen = (titel: string, z0: [string, ('ok' | 'nein' | 'gelb')?][]): Bild => neu(z0.length * 50 + 16, titel, (s) => z0.forEach(([t, st], i) => {
  const y = 10 + i * 50;
  rect(s, 14, y, 612, 42, st === 'nein' ? '#fbe3e3' : st === 'gelb' ? GELB : '#fff', { stroke: st === 'nein' ? ROT : C.GRAU, 'stroke-width': st === 'nein' ? 2.4 : 1.2 });
  T(s, 28, y + 28, t, { 'font-size': 19, 'font-weight': st === 'nein' || st === 'gelb' ? 700 : 500 });
  if (st === 'ok') haken(s, 602, y + 20); if (st === 'nein') kreuz(s, 602, y + 21);
}));

/** Spannungs-Dehnungs-Bild einer Schraube: gerade = elastisch, danach bleibend. */
export const zugkurve = (o: { Re: number; Rm: number; tRe?: string; tRm?: string; ist?: { v: number; t: string }; zone?: 'elastisch' | 'bleibend' }): Bild => neu(320, 'Spannung und Dehnung beim Ziehen an der Schraube', (s) => {
  const x0 = 70, y0 = 270, H = 205, Y = (v: number) => y0 - (v / o.Rm) * H, xe = 190, yR = Y(o.Re), xm = 380;
  if (o.zone) rect(s, o.zone === 'elastisch' ? x0 : xe, 40, o.zone === 'elastisch' ? xe - x0 : 250, y0 - 40, o.zone === 'elastisch' ? '#e3f3e8' : '#fbe3e3', { stroke: 'none' });
  breit(s, x0, y0, 600, y0); breit(s, x0, y0, x0, 34);
  T(s, 20, 26, 'Spannung σ'); T(s, 600, y0 + 26, 'Dehnung', { 'text-anchor': 'end' });
  s.append(el('path', { d: `M${x0},${y0} L${xe},${yR} C${xe + 50},${yR - (yR - Y(o.Rm)) * 0.9} ${xm - 70},${Y(o.Rm)} ${xm},${Y(o.Rm)} C${xm + 30},${Y(o.Rm)} ${xm + 45},${Y(o.Rm) + 8} ${xm + 58},${Y(o.Rm) + 24}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 4 }));
  const m = (v: number, t: string, x: number, c: string) => { line(s, x0, Y(v), 455, Y(v), { stroke: c, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }); T(s, 462, Y(v) + (t === o.tRe && o.tRm && Y(o.Re) - Y(o.Rm) < 26 ? 16 : t === o.tRm && o.tRe && Y(o.Re) - Y(o.Rm) < 26 ? 0 : o.ist && t === o.ist.t && Y(o.ist.v) - Y(o.Re) < 26 ? 20 : 6), t, { fill: c, 'font-weight': 700, 'font-size': 18 }); s.append(el('circle', { cx: x, cy: Y(v), r: 6, fill: c })); };
  if (o.tRm) m(o.Rm, o.tRm, xm, C.INK);
  if (o.tRe) m(o.Re, o.tRe, xe, C.F);
  if (o.ist) m(o.ist.v, o.ist.t, x0 + (xe - x0) * (o.ist.v / o.Re), C.M);
  if (o.zone) M(s, o.zone === 'elastisch' ? x0 + 60 : xe + 120, o.zone === 'elastisch' ? y0 + 24 : y0 - 14, o.zone === 'elastisch' ? 'elastisch' : 'bleibend gedehnt', { 'font-size': 18, 'font-weight': 700 });
});

// ------------------------------------------------------------------ Kraft und Querschnitt
/** Eine Gesamtkraft in n gleiche Stücke teilen. */
export const teileKraft = (n: number, ges: string, je: string, hi = true): Bild => neu(220, 'Die Kraft teilt sich auf die Schrauben auf', (s) => {
  const x0 = 40, w = 560 / n;
  rect(s, x0, 46, 560, 34, '#f7d3e1', { stroke: C.F }); M(s, 320, 34, ges, { fill: C.F, 'font-weight': 700, 'font-size': 22 });
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w, m = x + w / 2, g1 = hi && i === 0;
    rect(s, x + 3, 100, w - 6, 34, g1 ? GELB : '#f7d3e1', { stroke: g1 ? RAND : C.F });
    poly(s, [...Array(6)].map((_, k): [number, number] => [m + 14 * Math.cos((k * Math.PI) / 3), 160 + 14 * Math.sin((k * Math.PI) / 3)]), C.GESTELL, { 'stroke-width': 1.6 });
  }
  T(s, x0, 204, je, { fill: C.F, 'font-weight': 700, 'font-size': 22 });
});
/** Gewindequerschnitt: Nenn-⌀ und der wirklich tragende Spannungsquerschnitt. */
export const querschnitt = (d: number, S0: number, tS = `S = ${g(S0)} mm²`, was = 'tragende Fläche:'): Bild => neu(250, 'Spannungsquerschnitt im Gewinde', (s) => {
  const cx = 170, cy = 125, R = 105, r = R * (Math.sqrt((4 * S0) / Math.PI) / d);
  s.append(el('circle', { cx, cy, r: R, fill: '#eef2f7', stroke: C.INK, 'stroke-width': K, 'stroke-dasharray': '8 5' }), el('circle', { cx, cy, r, fill: '#ffd84d', stroke: C.INK, 'stroke-width': K }));
  mittellinie(s, cx - R - 12, cy, cx + R + 12, cy); mittellinie(s, cx, cy - R - 12, cx, cy + R + 12);
  line(s, cx + R * 0.72, cy - R * 0.7, 330, 62); T(s, 336, 68, `Nenn-⌀ d = ${d} mm`, { fill: C.L });
  line(s, cx + r * 0.6, cy + r * 0.45, 330, 158); T(s, 336, 164, was); T(s, 336, 192, tS, { 'font-weight': 700 });
});
/** Bolzenstück mit Zugkraft und markiertem Querschnitt. */
export const zugstab = (F: string, S0: string, sig?: string): Bild => neu(230, 'Zugspannung im Gewinde', (s) => {
  const y = 100;
  rect(s, 150, y - 34, 330, 68); line(s, 150, y - 26, 480, y - 26); line(s, 150, y + 26, 480, y + 26);
  rect(s, 306, y - 34, 18, 68, '#ffd84d'); mittellinie(s, 130, y, 500, y);
  kraft(s, 142, y, 60, y); kraft(s, 488, y, 570, y, F, 500, y - 30, { 'font-size': 20 });
  if (sig) for (const v of [-22, -8, 8, 22]) kraft(s, 326, y + v, 362, y + v);
  line(s, 315, y + 36, 315, y + 62); M(s, 315, y + 84, S0, { 'font-weight': 700 }); if (sig) M(s, 315, y + 114, sig, { fill: C.F, 'font-weight': 700 });
});

// ------------------------------------------------------------------ Setzen, Kriechen, Losdrehen
const zacken = (x0: number, x1: number, y: number, h: number, p = 16) => { let d = '', k = 0; for (let x = x0; x <= x1 + 0.1; x += p / 2) d += `${k ? 'L' : 'M'}${x},${(k++ % 2 ? y - h : y).toFixed(1)} `; return d; };
/** Rauheit unter dem Kopf: vor und nach dem Setzen. */
export const setzen = (nach: boolean): Bild => neu(260, 'Rauheiten unter dem Schraubenkopf, stark vergrössert', (s) => {
  const h = nach ? 5 : 20, f = nach ? 15 : 0;
  s.append(el('path', { d: `${zacken(120, 520, 150, h)} V235 H120 Z`, fill: hat(s), stroke: C.INK, 'stroke-width': K }));
  s.append(el('path', { d: `M120,${60 + f} H520 V${132 + f} ${[...Array(51)].map((_, i) => `L${520 - i * 8},${(i % 2 ? 132 + f + (nach ? 3 : 12) : 132 + f - (nach ? 2 : 4))}`).join(' ')} Z`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': K }));
  M(s, 320, 98 + f, 'Schraubenkopf'); M(s, 320, 218, 'Bauteil', { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  kraft(s, 60, nach ? 70 : 40, 60, 120, nach ? 'F_V kleiner' : 'F_V gross', 20, 30, { 'font-size': 20 });
  if (nach) { line(s, 530, 60, 580, 60, { 'stroke-dasharray': '5 4' }); line(s, 530, 75, 580, 75); T(s, 536, 100, 'gesetzt', { 'font-weight': 700 }); }
});
/** Vorspannkraft über der Zeit. */
export const abfall = (art: 'setzen' | 'kriechen' | 'losdrehen' | 'sicher', t: string): Bild => neu(270, 'Vorspannkraft über der Zeit', (s) => {
  breit(s, 70, 220, 600, 220); breit(s, 70, 220, 70, 40); T(s, 40, 28, 'F_V', { fill: C.F, 'font-weight': 700 }); T(s, 600, 246, 'Zeit', { 'text-anchor': 'end' });
  const D = { setzen: 'M70,70 C100,125 140,135 200,138 L590,140', kriechen: 'M70,70 C200,90 400,130 590,175', losdrehen: 'M70,70 C110,75 150,110 190,170 C210,200 230,218 260,219 L590,219', sicher: 'M70,70 C100,82 140,84 590,86' }[art];
  s.append(el('path', { d: D, fill: 'none', stroke: C.F, 'stroke-width': 4 })); line(s, 70, 70, 590, 70, { 'stroke-dasharray': '6 5' });
  T(s, 300, 60, 'nach dem Anziehen', { fill: C.GRAU, 'font-size': 18 }); T(s, 270, art === 'losdrehen' ? 180 : art === 'sicher' ? 118 : 205, t, { 'font-weight': 700 });
});
/** Trennfuge rutscht hin und her, die Mutter dreht mit. */
export const rutschen = (b: Bild): Bild => dazu(b, (s) => {
  const pf = (x1: number, x2: number, y: number) => line(s, x1, y, x2, y, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  pf(150, 105, 138); pf(195, 240, 138); pf(195, 240, 195); pf(150, 105, 195);
  s.append(el('path', { d: 'M352,262 A60,16 0 0 1 248,262', fill: 'none', stroke: C.V, 'stroke-width': 3.6, 'marker-end': ref(s, 'V') }));
});

// ------------------------------------------------------------------ Schraubenstellen
/** Kopf auf schräger Gussfläche oder auf der Flachsenkung. */
export const gussauflage = (gesenkt: boolean): Bild => neu(300, 'Schraubenkopf auf Gussfläche', (s) => {
  const cx = 320, Y = (x: number) => 120 - (x - 320) * 0.16;
  for (const [a, b] of [[120, 298], [342, 520]] as const) {
    const p: [number, number][] = gesenkt ? (a < cx ? [[a, Y(a)], [262, Y(262)], [262, 146], [b, 146]] : [[a, 146], [378, 146], [378, Y(378)], [b, Y(b)]]) : [[a, Y(a)], [b, Y(b)]];
    poly(s, [...p, [b, 260], [a, 260]], hat(s));
  }
  const yk = gesenkt ? 146 : Y(362);
  if (gesenkt) { breit(s, 262, 146, 262, Y(262)); rect(s, 306, yk, 28, 124); rect(s, 278, yk - 34, 84, 34, C.GESTELL); for (const v of [-14, 14]) line(s, cx + v, yk - 34, cx + v, yk, { 'stroke-width': 1.2 }); for (const x of [288, 300, 340, 352]) kraft(s, x, 150, x, 176); mittellinie(s, cx, 90, cx, 285); T(s, 400, 60, 'liegt ringsum auf', { 'font-weight': 700 }); }
  else {
    s.append(el('path', { d: `M306,${yk} C306,190 300,230 290,270 L318,274 C328,232 334,190 334,${yk} Z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': K }));
    rect(s, 278, yk - 34, 84, 34, C.GESTELL); for (const v of [-14, 14]) line(s, cx + v, yk - 34, cx + v, yk, { 'stroke-width': 1.2 });
    kraft(s, 356, yk + 2, 356, yk + 34); T(s, 392, 56, 'nur eine Ecke trägt', { 'font-weight': 700 }); T(s, 60, 56, 'Schaft biegt sich', { fill: ROT, 'font-weight': 700 });
  }
});
/** Innengewinde im weichen Werkstoff: ohne und mit Drahteinsatz. */
export const einsatz = (mit: boolean): Bild => neu(290, mit ? 'Gewindeeinsatz aus Draht im Aluminium' : 'Schraube im Aluminium', (s) => {
  const cx = 230, R = 46, y0 = 70, n = 7, p = 24;
  rect(s, 60, y0, 340, 200, hat(s));
  rect(s, cx - R - (mit ? 14 : 0), y0, 2 * R + (mit ? 28 : 0), n * p, '#fff', { stroke: 'none' });
  for (const v of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const y = y0 + i * p, x = cx + v * R;
      if (mit) poly(s, [[x - v * 2, y + p / 2], [x + v * 7, y + 2], [x + v * 16, y + p / 2], [x + v * 7, y + p - 2]], '#ffd84d', { 'stroke-width': 1.4 });
      else poly(s, [[x, y + 1], [x + v * 12, y + p / 2], [x, y + p - 1]], '#fff', { 'stroke-width': 1.4 });
    }
    if (!mit) line(s, cx + v * (R + 13), y0, cx + v * (R + 13), y0 + n * p, { stroke: ROT, 'stroke-width': 3, 'stroke-dasharray': '7 5' });
  }
  rect(s, cx - R + 3, 30, 2 * R - 6, 40 + n * p); mittellinie(s, cx, 14, cx, 278);
  kraft(s, cx, 60, cx, 18, 'F_V', cx + 52, 44, { 'font-size': 20 });
  T(s, 420, 120, mit ? 'Einsatz aus Stahldraht' : 'reisst hier aus', { fill: mit ? C.INK : ROT, 'font-weight': 700, 'font-size': 19 }); T(s, 420, 200, 'weiches Aluminium', { 'font-size': 19 });
});
/** Mutter auf der gedehnten Schraube: Der erste Gang liegt an, oben bleibt Luft. */
export const gangSpiel = (): Bild => neu(290, 'Schraube gedehnt, Mutter gestaucht (stark übertrieben)', (s) => {
  for (let i = 0; i < 6; i++) {
    const ym = 235 - i * 30, yb = 235 - i * 34;
    poly(s, [[330, ym - 11], [288, ym], [330, ym + 11]], '#d9dee6'); poly(s, [[200, yb - 11], [246 - (i ? 0 : -8), yb + (i ? 0 : 0)], [200, yb + 11]], C.STAHL);
    M(s, 470, ym + 7, i ? (i === 5 ? 'Gang 6: trägt wenig' : '') : 'Gang 1: trägt am meisten', { 'font-size': 18, 'font-weight': i ? 400 : 700 });
  }
  rect(s, 120, 30, 80, 240, C.STAHL); rect(s, 330, 60, 24, 196, '#d9dee6');
  M(s, 160, 24, 'Schraube', { 'font-size': 18 }); M(s, 342, 48, 'Mutter', { 'font-size': 18 }); kraft(s, 160, 90, 160, 44); kraft(s, 160, 210, 160, 256);
});
/** Schraube und Teile als Federn wie B.federbild, dazu ein Farbfeld. */
export const FEDER_SCHRAUBE: Z4 = [226, 76, 274, 230];

// ------------------------------------------------------------------ Anziehverfahren
/** Streuung der Vorspannkraft (nur gross, klein, am kleinsten; keine Zahlen). */
export const streuung = (hi?: number): Bild => neu(290, 'Streuung der Vorspannkraft bei gleichem Sollwert', (s) => {
  const L: [string, number][] = [['Ultraschall', 14], ['Streckgrenze', 40], ['Drehwinkel', 40], ['Drehmoment', 120], ['Impulsschrauber', 120]];
  line(s, 420, 26, 420, 244, { stroke: C.F, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }); M(s, 420, 20, 'Sollwert F_V', { fill: C.F, 'font-weight': 700, 'font-size': 19 });
  L.forEach(([n, w], i) => { const y = 36 + i * 42; if (hi === i) rect(s, 10, y, 620, 38, GELB, { stroke: RAND }); T(s, 24, y + 26, n, { 'font-weight': hi === i ? 700 : 400 }); rect(s, 420 - w, y + 9, 2 * w, 20, '#f3b5cc', { stroke: C.F, 'stroke-width': 1.6 }); });
  M(s, 420, 274, 'breiter Balken = grosse Streuung', { 'font-size': 18, fill: C.GRAU });
});

// ------------------------------------------------------------------ Vier Schrauben ISO 4014, 4017, 4762, 10642
export const vierSchrauben = (hi?: number, o: { namen?: string[] } = {}): Bild => neu(430, 'Vier Schraubenarten in der Seitenansicht', (s) => {
  for (let i = 0; i < 4; i++) {
    const y = 58 + i * 104, x = 70, L = 240;
    if (hi === i) rect(s, 14, y - 48, 612, 98, GELB, { stroke: RAND });
    const gw = i === 1 ? 6 : 110; // Beginn des Gewindes ab Kopf
    if (i === 3) {
      rect(s, x + 26, y - 18, L - 26, 36); poly(s, [[x, y - 38], [x + 26, y - 18], [x + 26, y + 18], [x, y + 38]], C.GESTELL);
    } else {
      rect(s, x, y - 18, L, 36);
      const kb = i === 2 ? 36 : 24, kh = i === 2 ? 29 : 36;
      rect(s, x - kb, y - kh, kb, 2 * kh, C.GESTELL);
      if (i < 2) for (const v of [-12, 12]) line(s, x - kb, y + v, x, y + v, { 'stroke-width': 1.2 });
    }
    if (i > 1) { const xa = i === 2 ? x - 36 : x; s.append(el('path', { d: `M${xa},${y - 11} H${xa + 18} V${y + 11} H${xa}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2, 'stroke-dasharray': '6 4' })); }
    breit(s, x + gw + (i === 3 ? 0 : 0), y - 18, x + gw, y + 18);
    for (const v of [-13, 13]) line(s, x + gw, y + v, x + L, y + v);
    mittellinie(s, x - 46, y, x + L + 14, y);
    const n = o.namen ?? ['Kopf Sechskant, mit Schaft', 'Gewinde bis zum Kopf', 'Zylinderkopf, Innensechskant', 'Senkkopf, Innensechskant'];
    T(s, 338, y + 7, n[i], { 'font-size': 19, 'font-weight': hi === i ? 700 : 400 });
  }
});

// ------------------------------------------------------------------ Hebel am Spanneisen
export const hebel = (a: number, b: number, o: { FN?: string; FV?: string; arme?: boolean } = {}): Bild => neu(280, 'Spanneisen als Hebel, Drehpunkt am Treppenbock', (s) => {
  const x0 = 80, k = 460 / (a + b), xs = x0 + a * k, xb = x0 + 460, y = 120;
  rect(s, x0 - 14, y - 12, xb - x0 + 40, 24, C.GESTELL);
  poly(s, [[xb, y + 12], [xb - 24, y + 56], [xb + 24, y + 56]], C.GESTELL); M(s, xb - 10, y + 82, 'Drehpunkt', { 'font-size': 18 });
  kraft(s, x0, y + 72, x0, y + 15, o.FN ?? 'F_N', x0 - 40, y + 98, { 'font-size': 20 });
  kraft(s, xs, y - 74, xs, y - 15, o.FV ?? 'F_V', xs + 12, y - 56, { 'font-size': 20 });
  if (o.arme) {
    const dim = (x1: number, x2: number, yy: number, t: string) => { line(s, x1, yy, x2, yy, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); M(s, (x1 + x2) / 2, yy - 7, t, { fill: C.L, 'font-size': 19 }); };
    line(s, x0, y + 104, x0, y + 150); line(s, xb, y + 88, xb, y + 150); line(s, xs, y + 14, xs, y + 128);
    dim(xs, xb, y + 122, `b = ${b}`); dim(x0, xb, y + 146, `a + b = ${a + b}`);
  }
});
/** Vier Reibstellen am gespannten Werkstück (von vorne). */
export const reibstellen = (n: 0 | 2 | 4, t?: string): Bild => neu(270, 'Reibstellen am Werkstück', (s) => {
  rect(s, 30, 200, 580, 40, hat(s)); rect(s, 120, 100, 400, 100);
  for (const x of [190, 450]) { rect(s, x - 40, 74, 80, 26, C.GESTELL); kraft(s, x, 20, x, 70, 'F_N', x + 12, 44, { 'font-size': 20 }); }
  const q = (x: number, y: number, nr: number) => { s.append(el('ellipse', { cx: x, cy: y, rx: 50, ry: 13, fill: '#ffd84d', 'fill-opacity': 0.75, stroke: RAND, 'stroke-width': 2 })); M(s, x + (x > 320 ? -66 : 66), y + (y < 150 ? 24 : -8), String(nr), { 'font-weight': 700 }); };
  if (n >= 2) { q(190, 100, 1); q(450, 100, 2); } if (n === 4) { q(190, 200, 3); q(450, 200, 4); }
  M(s, 320, 158, t ?? 'Werkstück', { 'font-weight': 600 }); M(s, 320, 262, 'Maschinentisch', { 'font-size': 18 });
});

/** Trumkraft zerlegen: Teil längs und quer zur Stange. */
export const trum = (grad: number, FV: string, laengs?: string, beide = false): Bild => neu(310, 'Trumkraft in Teile längs und quer zur Stange zerlegt', (s) => {
  const a = (grad * Math.PI) / 180, L = 210, x = 320, y = 270, dx = L * Math.sin(a), dy = L * Math.cos(a);
  mittellinie(s, x, 20, x, 298);
  for (const v of beide ? [-1, 1] : [1]) {
    line(s, x + v * dx, y - dy, x, y - dy, { stroke: C.F, 'stroke-dasharray': '6 4', 'stroke-width': 1.8 });
    kraft(s, x, y, x + v * dx, y - dy);
    kraft(s, x, y - dy - (v < 0 ? 0 : 0), x + v * (dx - 2), y - dy);
  }
  if (laengs) { kraft(s, x, y, x, y - dy, laengs, x - 16, 44, { 'font-size': 20, 'text-anchor': 'end' }); }
  T(s, x + dx + 12, y - dy + 40, FV, { fill: C.F, 'font-weight': 700 });
  s.append(el('path', { d: `M${x},${y - 80} A80,80 0 0 1 ${x + 80 * Math.sin(a)},${y - 80 * Math.cos(a)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.8 })); T(s, x + 80 * Math.sin(a) + 14, y - 66, `α = ${grad}°`, { fill: C.L });
});

/** Zwei abgewickelte Gewindegänge gleicher Länge: Regelgewinde (hoch) und Feingewinde (flach). */
export const rampen = (P1: number, P2: number, hi?: 1 | 2): Bild => neu(300, 'Regelgewinde und Feingewinde abgewickelt', (s) => {
  [P1, P2].forEach((P, i) => {
    const y = 130 + i * 130, H = 90 * (P / P1);
    poly(s, [[60, y], [480, y], [480, y - H]], hi === i + 1 ? GELB : '#eef2f7');
    T(s, 60, y - 74, i ? 'Feingewinde' : 'Regelgewinde', { 'font-weight': 700 });
    line(s, 484, y - H, 516, y - H); line(s, 484, y, 516, y); line(s, 508, y, 508, y - H, { stroke: C.L, 'stroke-width': 2.4 });
    T(s, 520, y - H / 2 + 7, `P = ${g(P)}`, { fill: C.L, 'font-weight': 700 });
  });
  M(s, 270, 288, 'Grundseite = Umfang, bei beiden gleich', { 'font-size': 18, fill: C.GRAU });
});
/** Schraubenschlüssel: Beschriftung F_H nicht unter dem Pfeil. */
export const fhLinks = (b: Bild): Bild => dazu(b, (s) => {
  const t = [...s.querySelectorAll('text')].find((e) => (e.textContent ?? '').replace(/[\s\u200b]/g, '').startsWith('FH='));
  if (t) { t.setAttribute('x', String(Number(t.getAttribute('x')) + 44)); t.setAttribute('text-anchor', 'end'); }
});
/** Anziehmoment im Gewinde und unter dem Kopf. */
export const reibOrte = (b: Bild, gewinde: boolean, kopf: boolean): Bild => dazu(b, (s) => {
  const f = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, fill: '#ffdf3d', 'fill-opacity': 0.72, stroke: RAND, 'stroke-width': 2 }));
  if (gewinde) { f(280, 225, 40, 30); T(s, 350, 278, 'Reibung im Gewinde', { 'font-weight': 700 }); }
  if (kopf) { f(258, 104, 84, 10); T(s, 350, 100, 'Reibung am Kopf', { 'font-weight': 700 }); }
});
/** Reibfläche in der Trennfuge der Flachstäbe (gelb) und Reibkraft gegen F_Q. */
export const trennfuge = (b: Bild): Bild => dazu(b, (s) => s.append(el('rect', { x: 220, y: 164, width: 200, height: 12, fill: '#ffdf3d', 'fill-opacity': 0.72, stroke: RAND, 'stroke-width': 2 })));
/** Kraft auf eine kleine oder grosse Ringfläche: Pressung. */
export const kraftArm = (d: number, richtig: boolean): Bild => neu(270, 'Hebelarm am Lochkreis', (s) => {
  const cx = 230, cy = 135, r = 95;
  s.append(el('circle', { cx, cy, r: 122, fill: C.STAHL, stroke: C.INK, 'stroke-width': K }), el('circle', { cx, cy, r, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '16 4 3 4' }));
  mittellinie(s, cx, 4, cx, 266); mittellinie(s, cx - 131, cy, cx + 131, cy);
  kraft(s, cx, cy - r, cx + 88, cy - r, 'F', cx + 98, cy - r + 7, { 'font-size': 20 });
  const y2 = richtig ? cy : cy + r;
  line(s, cx - 26, cy - r, cx - 26, y2, { stroke: richtig ? C.L : ROT, 'stroke-width': 3.4 }); for (const y of [cy - r, y2]) line(s, cx - 36, y, cx - 16, y, { stroke: richtig ? C.L : ROT, 'stroke-width': 3.4 });
  T(s, 380, 80, richtig ? 'Hebelarm = Radius' : 'das ist der Durchmesser', { 'font-weight': 700, 'font-size': 19 }); T(s, 380, 112, richtig ? `r = ${fmt(d / 2000, 3)} m` : `d = ${fmt(d / 1000, 3)} m`, { fill: C.L, 'font-weight': 700 });
});
/** Gelber Rahmen um ein Feld (wenn mehrere Bilder nebeneinander stehen). */
export const rahmen = (b: Bild, x1: number, y1: number, x2: number, y2: number): Bild => dazu(b, (s) => s.append(el('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill: 'none', stroke: RAND, 'stroke-width': 5, rx: 10 })));
/** Feld i in B.muttern() und B.gestaltung(). */
export const mutterFeld = (b: Bild, i: number): Bild => { const x = 170 + (i % 2) * 300, y = 130 + Math.floor(i / 2) * 250; return rahmen(b, x - 166, y - 118, x + 136, y + 122); };
export const fallFeld = (b: Bild, i: number): Bild => rahmen(b, 6 + (i % 2) * 312, 12 + Math.floor(i / 2) * 432, 314 + (i % 2) * 312, 424 + Math.floor(i / 2) * 432);
/** Federring oder Zahnscheibe unter dem Kopf: noch federnd und flach gedrückt. */
export const flachDruck = (art: 'federring' | 'zahnscheibe'): Bild => neu(270, 'Federndes Element bei kleiner und bei grosser Vorspannkraft', (s) => {
  [0, 1].forEach((i) => {
    const cx = 165 + i * 310, yB = 190, h = i ? 14 : 30, yk = yB - h;
    rect(s, cx - 130, yB, 260, 40, hat(s));
    if (art === 'federring') {
      if (i) { rect(s, cx - 48, yB - 14, 48, 14, '#ffd84d'); rect(s, cx, yB - 14, 48, 14, '#ffd84d'); }
      else { poly(s, [[cx - 48, yB - 16], [cx - 4, yB - 27], [cx - 4, yB - 13], [cx - 48, yB - 1]], '#ffd84d'); poly(s, [[cx + 4, yB - 16], [cx + 48, yB - 29], [cx + 48, yB - 15], [cx + 4, yB - 2]], '#ffd84d'); }
    } else for (let k = 0; k < 6; k++) { const x = cx - 48 + k * 16; if (i) rect(s, x, yB - 13, 16, 12, '#ffd84d', { 'stroke-width': 1.4 }); else poly(s, [[x, yB - 1], [x + 7, yB - 29], [x + 16, yB - 29], [x + 9, yB - 1]], '#ffd84d', { 'stroke-width': 1.4 }); }
    rect(s, cx - 56, yk - 42, 112, 42, C.GESTELL); for (const v of [-20, 20]) line(s, cx + v, yk - 42, cx + v, yk, { 'stroke-width': 1.2 });
    kraft(s, cx, i ? 44 : 68, cx, yk - 46, i ? 'F_V gross' : 'F_V klein', cx + 12, 66, { 'font-size': 19 });
    M(s, cx, 258, i ? 'flach: federt nicht mehr' : 'federt noch', { 'font-weight': 700, 'font-size': 19 });
  });
});
/** Ausschnitt durch Gewindeflanken: metrisch steil, Trapez flach (nur Winkel). */
export const halten = (stufe: 1 | 2 | 3): Bild => neu(190, 'Wie viel hält eine Sicherung?', (s) => {
  const L: [string, number, string][] = [['ohne Sicherung', 0.02, '#f0d3d3'], ['Verliersicherung', 0.3, '#ffe98a'], ['Losdrehsicherung', 0.85, '#cfe8d8']];
  L.forEach(([n, w, f], i) => { const y = 34 + i * 46; if (i + 1 === stufe) rect(s, 8, y - 6, 624, 40, GELB, { stroke: RAND }); T(s, 20, y + 21, n, { 'font-weight': i + 1 === stufe ? 700 : 400 }); rect(s, 230, y + 2, 380 * w, 24, f); });
  T(s, 230, 22, 'Rest von F_V nach dem Rütteln (schematisch)', { fill: C.GRAU, 'font-size': 18.5 });
});
/** Schlitz, Innensechsrund und Kreuzschlitz von oben. */
export const antrieb = (hi: 0 | 1 | 2): Bild => neu(240, 'Antriebe im Schraubenkopf von oben', (s) => ['Schlitz', 'Innensechsrund', 'Kreuzschlitz'].forEach((n, i) => {
  const cx = 115 + i * 205, cy = 105;
  if (hi === i) rect(s, cx - 98, 8, 196, 220, GELB, { stroke: RAND });
  s.append(el('circle', { cx, cy, r: 78, fill: C.GESTELL, stroke: C.INK, 'stroke-width': K }));
  if (i === 0) rect(s, cx - 76, cy - 9, 152, 18, '#fff', { 'stroke-width': 1.8 });
  if (i === 1) s.append(el('path', { d: [...Array(73)].map((_, k) => { const a = (k * Math.PI) / 36, r = 38 + 8 * Math.cos(6 * a); return `${k ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' '), fill: '#fff', stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  if (i === 2) s.append(el('path', { d: `M${cx - 9},${cy - 46} h18 v37 h37 v18 h-37 v37 h-18 v-37 h-37 v-18 h37 Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
  M(s, cx, 214, n, { 'font-weight': 700, 'font-size': 19 });
}));
/** Splint quer durch Bolzen und Krone, Bezeichnung in Teilen siehe teile(). */
export const biegen = (oft: 1 | 2): Bild => neu(210, 'Schenkel vom Splint umbiegen', (s) => {
  const y = 90;
  s.append(el('circle', { cx: 120, cy: y, r: 24, fill: 'none', stroke: C.INK, 'stroke-width': 9 }));
  s.append(el('path', { d: `M142,${y - 5} H430 C462,${y - 5} 476,${y - 20} 480,${y - 60} M142,${y + 5} H430 C462,${y + 5} 476,${y + 20} 480,${y + 60}`, fill: 'none', stroke: C.INK, 'stroke-width': 9 }));
  if (oft === 2) { kreuz(s, 458, y - 20); kreuz(s, 458, y + 22); T(s, 500, y + 6, 'Risse', { fill: ROT, 'font-weight': 700 }); }
  M(s, 290, 190, oft === 1 ? 'einmal gebogen: bleibt so' : 'zurück und wieder gebogen', { 'font-weight': 700 });
});
/** Kegeliges Rohrgewinde (stark übertrieben): Rohr im Schnitt oben, Muffe darüber. */
export const kegelig = (): Bild => neu(260, 'Kegeliges Gewinde, Kegel stark übertrieben', (s) => {
  const x0 = 120, n = 9, p = 36, Y = (x: number) => 120 + (x - x0) * 0.13, zz: [number, number][] = [];
  for (let i = 0; i < n; i++) { const a = x0 + i * p; zz.push([a, Y(a) + 10], [a + p / 2, Y(a + p / 2) - 12]); }
  const xe = x0 + n * p; zz.push([xe, Y(xe) + 10]);
  poly(s, [[x0, 40], [xe, 40], ...[...zz].reverse()], hat(s)); poly(s, [[60, zz[0][1]], ...zz, [xe, 215], [60, 215]], C.STAHL);
  mittellinie(s, 40, 236, 560, 236); T(s, 462, 90, 'Muffe'); T(s, 90, 196, 'Rohr, nach vorne dünner');
});
/** Rampe mit der Kraft, die den Klotz senkrecht auf die Fläche presst. */
export const pressung = (grad: number): Bild => dazu(schief(grad, []), (s) => {
  const a = (grad * Math.PI) / 180, W = 480, my = 230 - (W * Math.tan(a)) / 2, P = (n: number): [number, number] => [320 - n * Math.sin(a), my - n * Math.cos(a)];
  const [x1, y1] = P(120), [x2, y2] = P(54); kraft(s, x1, y1, x2, y2, 'F_N', x1 + 14, y1 + 26, { 'font-size': 21 });
});
