// Schaltbilder für «Gemischte Schaltungen»: zeichnet jeden Baum aus netz.ts (Reihe, parallel, verschachtelt).
// Farben wie in den anderen Elektro-Kapiteln: Spannung blau (C.L), Strom grün (C.M).
// Ersatzwiderstände violett (wie die Resultierende), die Gruppe für den nächsten Schritt violett umrandet.
// Schrift mindestens 16, damit sie am Handy (390 px) über 9 px bleibt.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import type { El, Gruppe, Rx } from './netz';

const FS = 16, FN = 17;
const D = { 'stroke-width': 2 };
const BH = 30, PAD = 6, G = 12, RM = 16, VG = 18;
/** Ungefähre Textbreite (Indizes zählen weniger). */
const tw = (t: string, fs = FS) => t.replace(/_/g, '').length * fs * 0.6 - (t.includes('_') ? fs * 0.25 : 0);

interface Mass { w: number; up: number; dn: number }

function rText(e: Rx, einheit: string) {
  return e.w ?? (e.v !== undefined ? `${fmt(e.v)} ${einheit}` : '');
}
function boxB(e: Rx) {
  return e.typ === 'lampe' ? 36 : Math.max(56, tw(e.n, FN) + 18);
}

function mass(e: El, eh: string): Mass {
  switch (e.t) {
    case 'R': {
      const w0 = rText(e, eh);
      const w = Math.max(boxB(e), w0 ? tw(w0) : 0, e.i ? tw(e.i) + 4 : 0, e.u ? tw(e.u) : 0) + 2 * PAD;
      const top = e.typ === 'lampe' ? 18 + 22 : BH / 2;
      return { w: e.sch ? Math.max(w, 76) : w, up: top + (w0 && e.typ !== 'lampe' ? 22 : 0) + (e.sch ? 62 : 0) + (e.i ? 42 : 0) + 4, dn: BH / 2 + (e.u ? 44 : 0) + (e.typ === 'lampe' && w0 ? 26 : 0) + 4 };
    }
    case 'Sch': return { w: schB(e), up: 46, dn: 8 };
    case 'A': return { w: 52, up: 20, dn: 20 };
    case 'D': return { w: 40, up: 6, dn: 6 };
    case 'S': {
      const m = e.k.map((x) => mass(x, eh));
      return { w: m.reduce((s, x) => s + x.w, 0) + G * (m.length - 1), up: Math.max(...m.map((x) => x.up)), dn: Math.max(...m.map((x) => x.dn)) + (e.u ? 44 : 0) };
    }
    case 'P': {
      const m = e.k.map((x) => mass(x, eh));
      const ys = anker(m);
      const H = ys[ys.length - 1] + m[m.length - 1].dn;
      const ya = (ys[0] + ys[ys.length - 1]) / 2;
      return { w: Math.max(...m.map((x) => x.w)) + 2 * RM, up: ya, dn: H - ya + (e.u ? 44 : 0) };
    }
  }
}
/** Lage der Zweige einer Parallelgruppe, gemessen ab der Oberkante. */
function anker(m: Mass[]) {
  const ys: number[] = [];
  let y = 0;
  m.forEach((x, i) => {
    y += (i ? VG : 0) + x.up;
    ys.push(y);
    y += x.dn;
  });
  // Drei Zweige: Liegt der mittlere nur wenig neben der Zuleitung, gäbe es zwei Knoten fast am gleichen Ort. Dann genau auf ihre Höhe schieben.
  if (ys.length === 3) {
    const d = ys[2] - ys[1] - (ys[1] - ys[0]);
    if (Math.abs(d) < 40) { if (d < 0) ys[2] -= d; else { ys[1] += d; ys[2] += d; } }
  }
  return ys;
}

/** Schalter mit Beschriftung «S_1 offen»: so breit, dass der Text nicht über die Nachbarleitungen ragt. */
const schText = (e: { n: string; zu?: boolean }) => `${e.n} ${e.zu ? 'zu' : 'offen'}`;
function schB(e: { n: string; zu?: boolean }) { return Math.max(68, Math.ceil(tw(schText(e))) + 12); }

const punkt = (s: SVGSVGElement, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));
function spannung(s: SVGSVGElement, x1: number, x2: number, y: number, t: string) {
  line(s, x1, y, x2, y, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  txt(s, (x1 + x2) / 2, y + 22, t, { fill: C.L, 'font-weight': 600, 'font-size': FS, 'text-anchor': 'middle' });
}

function zeichne(s: SVGSVGElement, e: El, x: number, y: number, eh: string): void {
  const m = mass(e, eh);
  switch (e.t) {
    case 'R': {
      const b = boxB(e), cx = x + m.w / 2;
      line(s, x, y, cx - b / 2, y, D);
      line(s, cx + b / 2, y, x + m.w, y, D);
      const farbe = e.typ === 'ersatz' || e.hl ? C.R : C.INK;
      let top = y - BH / 2;
      if (e.typ === 'lampe') {
        s.append(el('circle', { cx, cy: y, r: 18, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 2 }));
        line(s, cx - 12.7, y - 12.7, cx + 12.7, y + 12.7, { 'stroke-width': 1.6 });
        line(s, cx - 12.7, y + 12.7, cx + 12.7, y - 12.7, { 'stroke-width': 1.6 });
        txt(s, cx, y - 26, e.n, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': FN });
        top = y - 44;
        const w0 = rText(e, eh);
        if (w0) txt(s, cx, y + 40 + (e.u ? 44 : 0), w0, { 'text-anchor': 'middle', 'font-size': FS });
      } else {
        const fill = e.typ === 'ersatz' ? '#ece4f8' : e.hl ? '#f6f1fc' : '#fff';
        s.append(el('rect', { x: cx - b / 2, y: y - BH / 2, width: b, height: BH, rx: 3, fill, stroke: farbe, 'stroke-width': e.hl || e.typ === 'ersatz' ? 3 : 2 }));
        txt(s, cx, y + 6, e.n, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': FN, fill: farbe });
        const w0 = rText(e, eh);
        if (w0) { txt(s, cx, y - BH / 2 - 7, w0, { 'text-anchor': 'middle', 'font-size': FS, fill: e.typ === 'ersatz' ? C.R : C.INK }); top -= 22; }
      }
      if (e.sch) {
        // Überbrückung oben drüber: zwei Stiche, Leitung mit Schalter in der Mitte
        const yb = top - 18, xa = x + 3, xb = x + m.w - 3;
        line(s, xa, y, xa, yb, D); line(s, xb, y, xb, yb, D);
        punkt(s, xa, y); punkt(s, xb, y);
        line(s, xa, yb, cx - 16, yb, D); line(s, cx + 16, yb, xb, yb, D);
        if (e.schZu) line(s, cx - 16, yb, cx + 16, yb, { 'stroke-width': 3 });
        else line(s, cx - 16, yb, cx + 14, yb - 16, { 'stroke-width': 3 });
        txt(s, cx, yb - 24, e.sch, { 'text-anchor': 'middle', 'font-size': FS, 'font-weight': 600 });
        top = yb - 44;
      }
      if (e.i) {
        line(s, cx - 24, top - 10, cx + 24, top - 10, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
        txt(s, cx, top - 20, e.i, { 'text-anchor': 'middle', fill: C.M, 'font-weight': 600, 'font-size': FS });
      }
      if (e.u) spannung(s, cx - Math.max(26, b / 2), cx + Math.max(26, b / 2), y + BH / 2 + 12, e.u);
      return;
    }
    case 'Sch': {
      const w = schB(e), a = x + w / 2 - 20, b = x + w / 2 + 20;
      line(s, x, y, a, y, D); line(s, b, y, x + w, y, D);
      punkt(s, a, y); punkt(s, b, y);
      if (e.zu) line(s, a, y, b, y, { 'stroke-width': 3 });
      else line(s, a, y, b - 2, y - 22, { 'stroke-width': 3 });
      txt(s, x + w / 2, y - 30, schText(e), { 'text-anchor': 'middle', 'font-size': FS, 'font-weight': 600 });
      return;
    }
    case 'A': {
      line(s, x, y, x + 8, y, D); line(s, x + 44, y, x + 52, y, D);
      s.append(el('circle', { cx: x + 26, cy: y, r: 18, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      txt(s, x + 26, y + 6, 'A', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': FN });
      return;
    }
    case 'D': line(s, x, y, x + 40, y, { 'stroke-width': 3 }); return;
    case 'S': {
      let xx = x;
      e.k.forEach((k, i) => {
        const mk = mass(k, eh);
        zeichne(s, k, xx, y, eh);
        xx += mk.w;
        if (i < e.k.length - 1) { line(s, xx, y, xx + G, y, D); xx += G; }
      });
      if (e.u) spannung(s, x + 10, x + m.w - 10, y + m.dn - 34, e.u);
      return;
    }
    case 'P': {
      const ms = e.k.map((k) => mass(k, eh));
      const ys0 = anker(ms);
      const ya0 = (ys0[0] + ys0[ys0.length - 1]) / 2;
      const ys = ys0.map((v) => y + v - ya0);
      const W = Math.max(...ms.map((k) => k.w));
      const xl = x + RM, xr = x + RM + W;
      line(s, x, y, xl, y, D); line(s, xr, y, x + m.w, y, D);
      line(s, xl, ys[0], xl, ys[ys.length - 1], D); line(s, xr, ys[0], xr, ys[ys.length - 1], D);
      e.k.forEach((k, i) => {
        const x0 = xl + (W - ms[i].w) / 2;
        line(s, xl, ys[i], x0, ys[i], D);
        line(s, x0 + ms[i].w, ys[i], xr, ys[i], D);
        zeichne(s, k, x0, ys[i], eh);
      });
      const yy = new Set([y, ...ys.slice(1, -1)].map((v) => Math.round(v * 10) / 10));
      for (const v of yy) { punkt(s, xl, v); punkt(s, xr, v); }
      if (e.u) spannung(s, xl + 6, xr - 6, y + m.dn - 34, e.u);
      return;
    }
  }
}

export interface Opt {
  titel?: string;
  /** Gesamtspannung (blau, links neben der Quelle) */
  U?: string;
  /** Gesamtstrom (grün, auf der Zuleitung) */
  I?: string;
  /** Einheit für Werte aus v (Standard Ω) */
  einheit?: string;
  /** Quelle als Netzanschluss ohne Kasten (nur zwei Klemmen) */
  klemmen?: boolean;
}

/** Ganze Schaltung: Quelle links, Netz oben, Rückleitung unten. */
export function schaltung(netz: El, o: Opt = {}): SVGSVGElement {
  const eh = o.einheit ?? 'Ω';
  const m = mass(netz, eh);
  const XQ = 80, x0 = XQ + 56;
  const y0 = Math.max(o.I ? 74 : 50, 26 + m.up);
  const xe = x0 + m.w, xR = Math.max(xe + 22, 300);
  const yb = Math.max(y0 + m.dn + 26, y0 + 130);
  const s = blatt(yb + 26, o.titel ?? 'Gemischte Schaltung');
  line(s, XQ, y0, x0, y0, D);
  if (xR > xe) line(s, xe, y0, xR, y0, D);
  line(s, xR, y0, xR, yb, D);
  line(s, XQ, yb, xR, yb, D);
  const ym = (y0 + yb) / 2;
  line(s, XQ, y0, XQ, ym - 30, D); line(s, XQ, ym + 30, XQ, yb, D);
  s.append(el('rect', { x: XQ - 26, y: ym - 30, width: 52, height: 60, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  txt(s, XQ, ym + 7, 'G', { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 19 });
  txt(s, XQ + 34, ym - 16, '+', { 'font-size': FN, 'font-weight': 700 });
  txt(s, XQ + 34, ym + 30, '−', { 'font-size': FN, 'font-weight': 700 });
  zeichne(s, netz, x0, y0, eh);
  if (o.I) {
    line(s, XQ + 6, y0 - 12, XQ + 48, y0 - 12, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, XQ + 50, y0 - 24, o.I, { fill: C.M, 'font-weight': 600, 'font-size': FS, 'text-anchor': 'end' });
  }
  if (o.U) {
    const xu = XQ - 44;
    line(s, xu, y0 + 14, xu, yb - 14, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    txt(s, xu - 10, ym, o.U, { fill: C.L, 'font-weight': 600, 'font-size': FS, 'text-anchor': 'middle', transform: `rotate(-90 ${xu - 10} ${ym})` });
  }
  return s;
}

/** Breite eines Netzes (für Tests: passt es aufs Blatt?). */
export const breite = (netz: El, eh = 'Ω') => mass(netz, eh).w;
export type { Gruppe };
