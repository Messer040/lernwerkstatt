// Bausteine und Stufenbilder für die Bild-Erklärungen der darstellenden Geometrie: eine Konstruktion wächst von Schritt zu Schritt.
// Grau schmal = Projektionslinie (schon gezeichnet), blau = neu in diesem Schritt oder gesucht, gelb = darüber spricht der Satz.
// Darstellung und Lage der Ansichten wie in bilder14.ts bis bilder15b.ts (Referenz dort). Eigene Motive.
import { C, el, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';
import { dazu, tausche, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { bild, bogen, schraffur, zahl } from '../bemassung/erklaerung-bilder';
import { breiteBei, langeAchse, projLaenge, type Lage } from './bilder14';
import { kante, kantenPunkte, mantel, stutzen, zapfen } from './bilder14b';
import { strebe, type Haube, type Strebe } from './bilder15';

export type S = SVGSVGElement;
export type Pt = [number, number];
type A = Record<string, string | number>;
export const RAD = Math.PI / 180;
export const GOLD = '#e0b400', HELL = '#ffe98a';
export const mm = (v: number, d = 1) => `${fmt(v, Math.abs(v - Math.round(v)) < 1e-6 ? 0 : d)} mm`;
/** Resultat, mit dem man weiterrechnet: «67,08 mm ≈ 67,1 mm». So geht auch die nächste Zeile mit den gezeigten Zahlen auf. */
export const rund = (v: number, fett = true) => { const a = mm(v, 2), k = mm(v), r = fett ? `<b>${k}</b>` : k; return a === k ? r : `${a} ≈ ${r}`; };

const dn = (p: Pt[]) => p.map((q) => q.map((v) => v.toFixed(2)).join(',')).join(' ');
export const zug = (s: S, p: Pt[], o: A = {}) => s.append(el('polyline', { points: dn(p), fill: 'none', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o }));
export const flaeche = (s: S, p: Pt[], o: A = {}) => s.append(el('polygon', { points: dn(p), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round', ...o }));
export const oval = (s: S, x: number, y: number, rx: number, ry: number, w = 0, o: A = {}) =>
  s.append(el('ellipse', { cx: x.toFixed(2), cy: y.toFixed(2), rx: rx.toFixed(2), ry: ry.toFixed(2), fill: 'none', stroke: C.INK, 'stroke-width': 2.6, ...(w ? { transform: `rotate(${w.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})` } : {}), ...o }));
/** Projektionslinie: grau = alt, neu = blau. */
export const lot = (s: S, a: Pt, b: Pt, neu = false) => line(s, a[0], a[1], b[0], b[1], neu ? { stroke: C.L, 'stroke-width': 2 } : { stroke: C.GRAU, 'stroke-width': 1.2 });
export const dick = (s: S, a: Pt, b: Pt, f: string = C.L, w = 4) => line(s, a[0], a[1], b[0], b[1], { stroke: f, 'stroke-width': w, 'stroke-linecap': 'round' });
export const pkt = (s: S, p: Pt, f: string = C.L, r = 5) => s.append(el('circle', { cx: p[0].toFixed(2), cy: p[1].toFixed(2), r, fill: f }));
export const name = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 21, 'font-weight': 700, 'text-anchor': 'middle', fill: C.L, ...o });
export const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number, yb?: number) => { massH(s, x1, x2, y, t, ya, yb); s.lastElementChild!.setAttribute('font-size', '20'); };
export const mV = (s: S, y1: number, y2: number, x: number, t: string, xa: number) => { massV(s, y1, y2, x, t, xa); s.lastElementChild!.setAttribute('font-size', '20'); };
/** Bild mit einem einzelnen gelben Vieleck (durchscheinend). */
export const gelb = (b: Bild, ...f: Pt[][]): Bild => dazu(b, (s) => f.forEach((p) => s.append(el('polygon', { points: dn(p), fill: HELL, stroke: GOLD, 'stroke-width': 2.5, style: 'mix-blend-mode:multiply' }))));

/**
 * Rechtwinkliges Dreieck gross: waagrecht w, senkrecht h, rechter Winkel unten rechts. t = [waagrecht, senkrecht, schräg].
 * winkel: Text links unten. neu: Nummer der gesuchten Seite (blau dick).
 */
export const dreieck = (w: number, h: number, t: [string, string, string], o: { winkel?: string; neu?: number; oben?: string } = {}): Bild => bild(300, 'Rechtwinkliges Dreieck', (s) => {
  const k = Math.min(330 / w, 200 / h), W = w * k, H = h * k, x0 = 320 - W / 2 - 10, y0 = 128 + H / 2, P: Pt[] = [[x0, y0], [x0 + W, y0], [x0 + W, y0 - H]];
  flaeche(s, P, { stroke: 'none' });
  [[P[0], P[1]], [P[1], P[2]], [P[0], P[2]]].forEach(([a, b], i) => dick(s, a, b, o.neu === i ? C.L : C.INK, o.neu === i ? 5 : 2.8));
  zug(s, [[x0 + W - 16, y0], [x0 + W - 16, y0 - 16], [x0 + W, y0 - 16]], { 'stroke-width': 1.2 });
  const g = (i: number) => ({ 'font-weight': o.neu === i ? 700 : 400, fill: o.neu === i ? C.L : C.INK });
  zahl(s, x0 + W / 2, y0 + 30, t[0], g(0));
  zahl(s, x0 + W + 14, y0 - H / 2 + 7, t[1], { 'text-anchor': 'start', ...g(1) });
  const l = Math.hypot(W, H), mx = x0 + W / 2 - (H / l) * 16, my = y0 - H / 2 - (W / l) * 16;
  zahl(s, mx, my, t[2], { 'text-anchor': 'end', ...g(2) });
  if (o.winkel) { const a = Math.atan2(H, W) / RAD, R = Math.min(70, W * 0.55); bogen(s, x0, y0, R, 0, a); zahl(s, x0 + (R + 8) * Math.cos((a / 2) * RAD) + 4, y0 - (R + 8) * Math.sin((a / 2) * RAD) + 7, o.winkel, { 'text-anchor': 'start' }); }
});

// ================================================================= dg1: Schnittfläche umklappen
/** Abgeschnittener Rundstab in V. Die Schnittfläche (gelb) wird rechtwinklig herausgeklappt. */
export const umgeklappt = (lage: Lage): Bild => bild(lage === 'recht' ? 190 : 330, 'Schnittfläche rechtwinklig angeschaut', (s) => {
  const k = 2.3, r = 20 * k, x0 = 50, y = lage === 'recht' ? 90 : 80, L = 110 * k, h = schraffur(s, 45);
  if (lage === 'recht') {
    const x = x0 + L * 0.6;
    flaeche(s, [[x0, y - r], [x, y - r], [x, y + r], [x0, y + r]]); mittellinie(s, x0 - 12, y, x + 12, y);
    lot(s, [x, y - r], [470, y - r]); lot(s, [x, y + r], [470, y + r]); dick(s, [x, y - r], [x, y + r], GOLD, 7);
    oval(s, 470, y, r, r, 0, { fill: h }); mittellinie(s, 470 - r - 12, y, 470 + r + 12, y); mittellinie(s, 470, y - r - 12, 470, y + r + 12);
  } else if (lage === 'parallel') {
    const yo = y - 10 * k, hb = (breiteBei(40, 10) / 2) * k, yd = 235, x1 = 190;
    flaeche(s, [[x1, yo], [x1 + L, yo], [x1 + L, y + r], [x1, y + r]]); mittellinie(s, x1 - 12, y, x1 + L + 12, y);
    for (const x of [x1, x1 + L]) lot(s, [x, y + r], [x, yd - hb]);
    dick(s, [x1, yo], [x1 + L, yo], GOLD, 7);
    flaeche(s, [[x1, yd - hb], [x1 + L, yd - hb], [x1 + L, yd + hb], [x1, yd + hb]], { fill: h }); mittellinie(s, x1 - 12, yd, x1 + L + 12, yd);
    // Seitenansicht: Sehne als Breite
    const xs = 80; oval(s, xs, y, r, r, 0, { fill: '#eef2f7', stroke: C.GRAU, 'stroke-width': 1.4 }); dick(s, [xs - hb, yo], [xs + hb, yo], GOLD, 5);
  } else {
    const a = 40 * RAD, e = (projLaenge(40, 40) / 2) * k, cx = 250, u: Pt = [Math.cos(a), -Math.sin(a)], n: Pt = [Math.sin(a), Math.cos(a)], q = 128, l = (langeAchse(40, 40) / 2) * k;
    const E: Pt = [cx + n[0] * q, y + n[1] * q];
    flaeche(s, [[x0, y - r], [cx + e, y - r], [cx - e, y + r], [x0, y + r]]); mittellinie(s, x0 - 12, y, cx + 20, y);
    for (const v of [-1, 1]) lot(s, [cx + v * e, y - v * r], [E[0] + v * l * u[0], E[1] + v * l * u[1]]);
    dick(s, [cx + e, y - r], [cx - e, y + r], GOLD, 7);
    oval(s, E[0], E[1], l, r, -40, { fill: h });
    mittellinie(s, E[0] - u[0] * (l + 12), E[1] - u[1] * (l + 12), E[0] + u[0] * (l + 12), E[1] + u[1] * (l + 12));
    mittellinie(s, E[0] - n[0] * (r + 12), E[1] - n[1] * (r + 12), E[0] + n[0] * (r + 12), E[1] + n[1] * (r + 12));
  }
});
/** Der schräg geschnittene Stab von links: Kreis, also in einer Richtung verkürzt. */
export const schraegVonLinks: Bild = bild(200, 'Schräge Schnittfläche von der Seite gesehen', (s) => {
  const r = 50, y = 100, e = r / Math.tan(40 * RAD), cx = 200;
  flaeche(s, [[cx - e, y + r], [cx + e, y - r], [360, y - r], [360, y + r]]); mittellinie(s, cx - 30, y, 372, y);
  lot(s, [cx + e, y - r], [500, y - r]); lot(s, [cx - e, y + r], [500, y + r]);
  dick(s, [cx - e, y + r], [cx + e, y - r], GOLD, 7);
  oval(s, 500, y, r, r); mittellinie(s, 438, y, 562, y); mittellinie(s, 500, 38, 500, 162);
  line(s, 40, y - 24, 112, y - 24, { stroke: C.L, 'stroke-width': 3, 'marker-end': `url(#${s.getAttribute('data-mid')}L)` }); zahl(s, 74, y - 38, 'Blick');
});

// ================================================================= dg2, dg4: Zapfen, Draufsicht punktweise
/** Stufe 1: Anfang und Ende loten. 2: Breite. 3: ein Punkt mit einer Hilfsebene. 4: ganze Ellipse. */
export const zapfenBau = (p: { d: number; al: number }, n: 1 | 2 | 3 | 4): Bild => bild(320, 'Draufsicht des abgeschrägten Zapfens konstruieren', (s) => {
  const k = 104 / p.d, r = 52, e = projLaenge(p.d, p.al) * k, x = 40, x2 = x + 260, y = 80, yd = 240, xs = 480;
  flaeche(s, [[x, y + r], [x + e, y - r], [x2, y - r], [x2, y + r]]);
  oval(s, xs, y, r, r, 0, { fill: '#eef2f7' });
  if (n > 1) {
    zug(s, [[x + e / 2, yd - r], [x2, yd - r], [x2, yd + r], [x + e / 2, yd + r]], n === 2 ? { stroke: C.L } : {});
    if (n === 2) flaeche(s, [[x, yd - r], [x + e, yd - r], [x + e, yd + r], [x, yd + r]], { fill: '#fff8dc', stroke: GOLD, 'stroke-dasharray': '7 5', 'stroke-width': 2 });
  }
  lot(s, [x, y + r], [x, yd + (n === 1 ? r : 0)], n === 1); lot(s, [x + e, y - r], [x + e, yd + (n === 1 ? r : 0)], n === 1);
  if (n === 1) dick(s, [x, y + r], [x + e, y - r], GOLD, 7);
  if (n === 3) {
    const z = r * 0.5, v = Math.sqrt(r * r - z * z), qx = x + e / 2 + (z / r) * (e / 2), h = y - z;
    lot(s, [18, h], [xs + r + 16, h], true); lot(s, [qx, h], [qx, yd + v], true);
    line(s, xs - 66, yd - 66, xs + 66, yd + 66); zahl(s, xs + 76, yd + 58, '45°', { 'text-anchor': 'start', fill: C.INK });
    for (const q of [-v, v]) { lot(s, [xs + q, h], [xs + q, yd + q], true); lot(s, [xs + q, yd + q], [qx, yd + q], true); pkt(s, [xs + q, h]); pkt(s, [qx, yd + q]); }
    pkt(s, [qx, h]);
    oval(s, x + e / 2, yd, e / 2, r, 0, { stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '5 5' });
  }
  if (n === 4) oval(s, x + e / 2, yd, e / 2, r, 0, { fill: '#fff8dc', stroke: C.L, 'stroke-width': 3.4 });
  mittellinie(s, x - 14, y, x2 + 14, y); mittellinie(s, xs - r - 12, y, xs + r + 12, y); mittellinie(s, xs, y - r - 12, xs, y + r + 12); mittellinie(s, x - 14, yd, x2 + 14, yd);
  name(s, x2 + 34, y - 12, 'V'); name(s, xs + r + 40, y - 14, 'SL'); if (n > 1) name(s, x2 + 34, yd - 12, 'D');
});

// ================================================================= dg3: Stopfen, Seitenansicht punktweise und Umklappen
/** Stufe 1: Höhe der Ellipse. 2: Hilfsebene, Sehne in D. 3: Breite in SL. 4: weitere Punkte und Ellipse. */
export const stopfenBau = (p: { d: number; al: number; h: number; x: number }, n: 1 | 2 | 3 | 4, t: { e?: string; b?: string } = {}): Bild => () => {
  const e = projLaenge(p.d, p.al), k = Math.min(116 / p.d, 210 / (e + p.h)), r = (p.d / 2) * k, xm = 150, xs = 430, yt = 48, yl = yt + e * k, yb = yl + p.h * k, yc = (yt + yl) / 2, yd = yb + r + 34;
  const Y = (x: number) => yc - (x / Math.tan(p.al * RAD)) * k, sehne = (x: number) => (breiteBei(p.d, x) / 2) * k, b = sehne(p.x), xh = xm + p.x * k, yh = Y(p.x);
  return bild(yd + r + 22, 'Seitenansicht des Stopfens konstruieren', (s) => {
    flaeche(s, [[xm - r, yb], [xm + r, yb], [xm + r, yt], [xm - r, yl]]);
    zug(s, [[xs - r, yc], [xs - r, yb], [xs + r, yb], [xs + r, yc]]);
    lot(s, [xm + r, yt], [xs + r, yt], n === 1); lot(s, [xm - r, yl], [xs + r, yl], n === 1);
    if (n === 1) { dick(s, [xm - r, yl], [xm + r, yt], GOLD, 7); mV(s, yt, yl, xs + r + 44, t.e ?? '?', xs + r); }
    if (n > 1) {
      for (const v of [-r, r]) lot(s, [xm + v, yb], [xm + v, yd]);
      oval(s, xm, yd, r, r, 0, { fill: '#eef2f7' }); mittellinie(s, xm - r - 12, yd, xm + r + 12, yd);
    }
    mittellinie(s, xm, yt - 6, xm, n > 1 ? yd + r + 12 : yb + 12); mittellinie(s, xs, yt - 12, xs, yb + 12);
    if (n === 2 || n === 3) {
      lot(s, [xm - r - 24, yh], [n === 3 ? xs + r + 24 : xm + r + 24, yh], true); lot(s, [xh, yh], [xh, yd + b], n === 2); pkt(s, [xh, yh]);
      dick(s, [xh, yd - b], [xh, yd + b]); name(s, xh + (p.x * k > r * 0.55 ? -14 : 14), yd + 24, t.b ?? 'b', { 'text-anchor': p.x * k > r * 0.55 ? 'end' : 'start' });
      if (n === 3) { dick(s, [xs - b, yh], [xs + b, yh]); name(s, xs + r + 34, yh - 10, 'b'); pkt(s, [xs - b, yh]); pkt(s, [xs + b, yh]); }
    }
    if (n === 4) {
      for (const f of [-0.8, -0.4, 0, 0.4, 0.8]) { const x = (f * p.d) / 2, q = sehne(x); lot(s, [xm + x * k, Y(x)], [xs + q, Y(x)]); lot(s, [xm + x * k, Y(x)], [xm + x * k, yd + q]); pkt(s, [xm + x * k, Y(x)], C.L, 4); for (const v of [-q, q]) { pkt(s, [xs + v, Y(x)]); pkt(s, [xm + x * k, yd + v], C.L, 4); } }
      oval(s, xs, yc, r, (e / 2) * k, 0, { stroke: C.L, 'stroke-width': 3 });
    }
    name(s, xm - r - 26, yb - 6, 'V'); name(s, xs, 26, 'SL'); if (n > 1) name(s, xm - r - 28, yd + 7, 'D');
  })();
};
/** Schnittfläche des stehenden Stabs rechtwinklig herausgeklappt: wahre Grösse. */
export const stopfenKlapp = (p: { d: number; al: number; h: number }, t = 'l'): Bild => () => {
  const k = 104 / p.d, r = 52, e = (projLaenge(p.d, p.al) / 2) * k, a = (langeAchse(p.d, p.al) / 2) * k, w = p.al * RAD, u: Pt = [Math.sin(w), -Math.cos(w)], n: Pt = [-Math.cos(w), -Math.sin(w)], q = r + 46;
  const hoch = a * -u[1] + r * 0.7 + q * -n[1], C0: Pt = [400, 48 + hoch], M: Pt = [C0[0] + n[0] * q, C0[1] + n[1] * q];
  return bild(C0[1] + e + 60, 'Schnittfläche umgeklappt in wahrer Grösse', (s) => {
    const yb = C0[1] + e + 44;
    flaeche(s, [[C0[0] - r, yb], [C0[0] + r, yb], [C0[0] + r, C0[1] - e], [C0[0] - r, C0[1] + e]]); mittellinie(s, C0[0], C0[1] - 20, C0[0], yb + 12);
    for (const v of [-1, 1]) lot(s, [C0[0] + v * r, C0[1] - v * e], [M[0] + u[0] * a * v, M[1] + u[1] * a * v], true);
    dick(s, [C0[0] - r, C0[1] + e], [C0[0] + r, C0[1] - e], GOLD, 7);
    oval(s, M[0], M[1], a, r, p.al - 90, { fill: schraffur(s, 45) });
    mittellinie(s, M[0] - n[0] * (r + 12), M[1] - n[1] * (r + 12), M[0] + n[0] * (r + 12), M[1] + n[1] * (r + 12));
    dick(s, [M[0] - u[0] * a, M[1] - u[1] * a], [M[0] + u[0] * a, M[1] + u[1] * a]);
    name(s, 40, 60, t, { 'text-anchor': 'start' }); line(s, 44 + t.length * 11, 54, M[0] - u[0] * a * 0.1 + 0, M[1] - u[1] * a * 0.1, { stroke: C.L, 'stroke-width': 1.2 });
  })();
};

// ================================================================= dg5: Durchdringung punktweise
/** Stufe 1–3: ein Punkt über die Hilfsebene. 4: alle Punkte und die Kurve. 5: Dreieck in D mit e. */
export const bolzenBau = (D: number, d: number, n: 1 | 2 | 3 | 4 | 5, eText = 'e = ?'): Bild => dazu(tausche(() => zapfen(D, d), ['?', '']), (s) => {
  const R = 72, r = (R * d) / D, cx = 226, cy = 128, sx = 470, dy = 360, y = r / 2, z = r * Math.sin(60 * RAD), x = kante(R, r, z), xk = Math.sqrt(R * R - r * r);
  const nr = (a: number, b: number, t: string) => { s.append(el('circle', { cx: a, cy: b, r: 12, fill: '#fff', stroke: C.L, 'stroke-width': 1.4 })); name(s, a, b + 6.5, t, { 'font-size': 18 }); };
  if (n <= 3) {
    lot(s, [n === 3 ? cx - x : sx - R - 14, cy - z], [sx + R + 14, cy - z], n !== 2); pkt(s, [sx + y, cy - z]); nr(sx + y + 22, cy - z - 17, '1');
  }
  if (n === 2 || n === 3) {
    line(s, sx - 40, dy - 40, sx + r + 14, dy + r + 14); name(s, sx + r + 20, dy + r + 6, '45°', { 'text-anchor': 'start', 'font-weight': 400, fill: C.INK });
    lot(s, [sx + y, cy - z], [sx + y, dy + y], n === 2); lot(s, [sx + y, dy + y], [cx - x, dy + y], n === 2); pkt(s, [cx - x, dy + y]); nr(cx - x - 22, dy + y - 19, '2');
  }
  if (n === 3) { lot(s, [cx - x, dy + y], [cx - x, cy - z], true); pkt(s, [cx - x, cy - z]); nr(cx - x + 22, cy - z - 17, '3'); }
  if (n >= 4) zug(s, kantenPunkte(R, r, d === D ? 'spitz' : 'kurve').map(([a, b]) => [cx + a, cy + b]), { stroke: C.L, 'stroke-width': 3.6 });
  if (n === 4) for (let i = 0; i < 12; i++) { const yy = r * Math.cos(30 * i * RAD), zz = r * Math.sin(30 * i * RAD), xx = kante(R, r, zz); for (const q of [[sx + yy, cy - zz], [cx - xx, cy - zz], [cx - xx, dy + yy]] as Pt[]) pkt(s, q, C.L, 3.6); }
  if (n === 5) {
    if (xk > 1) { flaeche(s, [[cx, dy], [cx - xk, dy], [cx - xk, dy + r]], { fill: '#fff3c4', stroke: 'none', 'fill-opacity': 0.8 }); lot(s, [cx, dy], [cx - xk, dy + r], true); lot(s, [cx - xk, dy], [cx - xk, dy + r], true); }
    dick(s, [cx - R, dy], [cx - xk, dy], GOLD, 7); dick(s, [cx - R, cy], [cx - xk, cy], GOLD, 7);
    lot(s, [cx - xk, cy], [cx - xk, dy + r]);
    const tief = d === D ? 34 : 14; name(s, 92, dy + R + tief, eText, { 'text-anchor': 'end' }); lot(s, [96, dy + R + tief - 16], [cx - R + (R - xk) * 0.5, dy + 3], false);
  }
});

// ================================================================= dg6, dg7: Rohr abwickeln
/** Draufsicht mit 12 Teilen. x = Weg von der Naht bis zur Linie n, waagrecht gemessen. */
export const kreisTeilung = (n: number, t: { x?: string } = {}): Bild => bild(330, 'Draufsicht mit 12 Teilen', (s) => {
  const r = 112, cx = 320, cy = 160, P = (i: number, q = r): Pt => [cx - q * Math.cos(30 * i * RAD), cy - q * Math.sin(30 * i * RAD)];
  oval(s, cx, cy, r, r, 0, { fill: '#eef2f7' }); mittellinie(s, cx - r - 6, cy, cx + r + 6, cy); mittellinie(s, cx, cy - r - 6, cx, cy + r + 6);
  for (let i = 0; i < 12; i++) { const q = P(i, r + 22); line(s, ...P(i, r - 6), ...P(i, r + 6)); name(s, q[0], q[1] + 7, String(i), i === n || i === 0 ? {} : { 'font-weight': 400, fill: C.INK, 'font-size': 19 }); }
  const q = P(n);
  lot(s, [cx, cy], q, true); lot(s, q, [q[0], cy], true); bogen(s, cx, cy, 38, 180, 180 - 30 * n, { stroke: C.L, 'stroke-width': 1.8 });
  const w = (180 - 15 * n) * RAD; zahl(s, cx + 56 * Math.cos(w), cy - 56 * Math.sin(w) + 7, 'φ');
  dick(s, [cx - r, cy], [q[0], cy], GOLD, 7); pkt(s, q);
  name(s, 90, cy + 78, t.x ?? 'x = ?', {}); lot(s, [118, cy + 58], [(cx - r + q[0]) / 2, cy + 3]);
});
type Knick = { d: number; h0: number; alpha: number };
const knick = (q: Knick) => ({ m: 124 / q.d, r: 62, cx: 126, x0: 226, L: Math.PI * 124, h: (i: number) => (mantel(q.d, q.h0, q.alpha, i, 'knick') * 124) / q.d, yb: 34 + (mantel(q.d, q.h0, q.alpha, 6, 'knick') * 124) / q.d });
export const knickLeer = (q: Knick): Bild => tausche(() => stutzen({ ...q, form: 'knick' }, { leer: true, h0: fmt(q.h0) }), ['Abwicklung: selbst skizzieren', '']);
/** Abwicklung wächst: Linien in liste, Höhen waagrecht aus V. kurve: Rand verbinden. */
export const abwickeln = (q: Knick, liste: number[], o: { kurve?: boolean; neu?: number } = {}): Bild => dazu(knickLeer(q), (s) => {
  const k = knick(q), X = (i: number) => k.x0 + (k.L * i) / 12;
  if (o.kurve) flaeche(s, [[k.x0, k.yb], ...Array.from({ length: 121 }, (_, i): Pt => [X(i / 10), k.yb - k.h(i / 10)]), [k.x0 + k.L, k.yb]], { fill: '#eef4fb' });
  for (const i of liste) {
    const v = i > 6 ? 12 - i : i, xv = k.cx - k.r * Math.cos(30 * v * RAD), neu = o.neu === undefined || o.neu === i;
    if (!o.kurve) { lot(s, [xv, k.yb - k.h(i)], [X(i), k.yb - k.h(i)], neu); if (v % 3 || o.neu === i) lot(s, [xv, k.yb], [xv, k.yb - k.h(i)], neu); }
    dick(s, [X(i), k.yb], [X(i), k.yb - k.h(i)], neu && !o.kurve ? C.L : C.INK, neu && !o.kurve ? 3.4 : 1.3); if (!o.kurve) pkt(s, [X(i), k.yb - k.h(i)]);
  }
});
/** Bogen b in D = Abstand b im Blech. */
export const bogenB = (q: Knick, t: string): Bild => dazu(knickLeer(q), (s) => {
  const k = knick(q), cy = k.yb + 62 + k.r + 14;
  s.append(el('path', { d: `M${k.cx - k.r},${cy} A62,62 0 0 1 ${k.cx - k.r * Math.cos(30 * RAD)},${cy - 31}`, fill: 'none', stroke: GOLD, 'stroke-width': 7 }));
  dick(s, [k.x0, k.yb], [k.x0 + k.L / 12, k.yb], GOLD, 7); name(s, 420, cy + 7, t);
});
/** Schräges Stück in V als Dreieck: waagrecht x, senkrecht der Zuwachs. */
export const knickDreieck = (q: Knick, n: number): Bild => dazu(knickLeer(q), (s) => {
  const k = knick(q), x = k.cx - k.r * Math.cos(30 * n * RAD);
  flaeche(s, [[k.cx - k.r, k.yb - k.h(0)], [x, k.yb - k.h(0)], [x, k.yb - k.h(n)]], { fill: HELL, stroke: GOLD, 'stroke-width': 3 });
});

// ================================================================= dg9: Strebe, Paralleldrehen
/** Stufe 0: Draufsicht. 1: B′ drehen. 2: w_L abtragen. 3: B″ gefunden. */
export const strebeBau = (p: Strebe, n: 0 | 1 | 2 | 3): Bild => () => {
  const { l, dz } = strebe(p), m = 3.7, ox = 520, oy = 60 + dz * m, xA = ox - 24, yA = oy + 40, xB = xA - p.dx * m, x0 = xA - l * m, yB = yA + p.dy * m, zB = oy - dz * m;
  return bild(yB + 40, 'Wahre Länge durch Paralleldrehen', (s) => {
    const neu = { stroke: C.L, 'stroke-width': 2, fill: 'none' }, alt = { stroke: C.GRAU, 'stroke-width': 1.2, fill: 'none' };
    line(s, 70, oy, ox + 20, oy); line(s, ox, 30, ox, yB + 20); zahl(s, 62, oy + 7, 'x', { fill: C.INK, 'text-anchor': 'end' }); zahl(s, ox + 16, 40, 'z', { fill: C.INK }); zahl(s, ox + 16, yB + 20, 'y', { fill: C.INK });
    lot(s, [xA, yA], [xA, oy]); lot(s, [xB, yB], [xB, n === 3 ? zB : 40]);
    if (n >= 1) {
      const w = Math.atan2(p.dy, p.dx), B: Pt[] = Array.from({ length: 31 }, (_, i): Pt => { const a = w * (1 - i / 30); return [xA - l * m * Math.cos(a), yA + l * m * Math.sin(a)]; });
      zug(s, B, n === 1 ? neu : alt); zug(s, [[xA, yA], [x0, yA]], n === 1 ? { ...neu, 'stroke-width': 3.4 } : alt); pkt(s, [x0, yA]); name(s, x0 - 8, yA + 24, 'B₀′', { 'text-anchor': 'end' });
    }
    if (n >= 2) {
      lot(s, [x0, yA], [x0, n === 2 ? 40 : zB], n === 2);
      const f = Math.atan2(dz, l), B: Pt[] = Array.from({ length: 21 }, (_, i): Pt => { const a = f + (i / 20 - 0.5) * 0.36; return [xA - p.w * m * Math.cos(a), oy - p.w * m * Math.sin(a)]; });
      zug(s, B, n === 2 ? neu : alt); zug(s, [[xA, oy], [x0, zB]], { stroke: C.L, 'stroke-width': n === 2 ? 3.4 : 1.8, 'stroke-dasharray': '10 6' });
      pkt(s, [x0, zB]); name(s, x0 - 16, zB - 6, 'B₀″', { 'text-anchor': 'end' });
      if (n === 2) name(s, 64, oy - 24, `w_L = ${p.w}`, { 'text-anchor': 'start' });
      if (n === 2) lot(s, [120, oy - 44], [xA - l * m * 0.62, oy - dz * m * 0.62 + 2]);
    }
    if (n === 3) { lot(s, [x0, zB], [xB, zB], true); zug(s, [[xA, oy], [xB, zB]], { 'stroke-width': 3.4 }); pkt(s, [xB, zB], C.INK); name(s, xB + 12, zB - 10, 'B″', { fill: C.INK, 'text-anchor': 'start' }); }
    zug(s, [[xA, yA], [xB, yB]]); pkt(s, [xA, yA], C.INK); pkt(s, [xB, yB], C.INK); pkt(s, [xA, oy], C.INK);
    name(s, xA + 14, yA + 24, 'A′', { fill: C.INK, 'text-anchor': 'start' }); name(s, xA + 6, oy - 12, 'A″', { fill: C.INK, 'text-anchor': 'start' }); name(s, xB + 18, yB + 20, 'B′', { fill: C.INK });
  })();
};

// ================================================================= dg10: Haube
/** Loch auf der Schräge: Strecke d und ihr kürzeres Bild e von oben. */
export const lochSchatten = (p: Haube, t: [string, string]): Bild => () => {
  const k = Math.min(380 / p.u, 190 / p.v), W = p.u * k, H = p.v * k, x0 = 320 - W / 2, y0 = 40 + H, w = Math.hypot(p.u, p.v), f = p.d / w / 2, yD = y0 + 46, a: Pt = [x0 + W * (0.5 - f), y0 - H * (0.5 - f)], b: Pt = [x0 + W * (0.5 + f), y0 - H * (0.5 + f)];
  return bild(yD + 44, 'Loch auf der Schräge und sein Bild von oben', (s) => {
    zug(s, [[x0, y0], [x0 + W, y0 - H]]); dick(s, a, b, GOLD, 8);
    lot(s, a, [a[0], yD], true); lot(s, b, [b[0], yD], true); line(s, x0, yD, x0 + W, yD); dick(s, [a[0], yD], [b[0], yD], C.L, 6);
    name(s, (a[0] + b[0]) / 2 - 16, (a[1] + b[1]) / 2 - 18, t[0], { 'text-anchor': 'end' }); name(s, (a[0] + b[0]) / 2, yD + 30, t[1]);
  })();
};
/** Rechteck in wahrer Grösse mit Massen. */
export const rechteck = (a: number, b: number, ta: string, tb: string, loch?: number): Bild => bild(280, 'Zuschnitt in wahrer Grösse', (s) => {
  const k = Math.min(360 / a, 170 / b), W = a * k, H = b * k, x0 = 330 - W / 2;
  flaeche(s, [[x0, 30], [x0 + W, 30], [x0 + W, 30 + H], [x0, 30 + H]]);
  if (loch) { const r = (loch / 2) * k; oval(s, 330, 30 + H / 2, r, r, 0, { fill: '#fff' }); mittellinie(s, 330 - r - 10, 30 + H / 2, 330 + r + 10, 30 + H / 2); mittellinie(s, 330, 20 + H / 2 - r, 330, 40 + H / 2 + r); }
  mH(s, x0, x0 + W, 30 + H + 40, ta, 30 + H); mV(s, 30, 30 + H, x0 - 32, tb, x0);
});
