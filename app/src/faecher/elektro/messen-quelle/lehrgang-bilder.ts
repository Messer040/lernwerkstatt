// Baukasten für Messschaltungen (auch für Reihen-, Parallel-, gemischte Schaltung und Spannungsteiler) und Bilder zu al20–al23.
// Eigene Zeichnungen. Referenz: Automatiker-Lehrgang s057-2, s058-1, s062-1 (Messschaltung), s066-3, s067-1 (Ersatzquelle), s068-1, s068-2 (Netzgerät).
// Farben: Spannung und Spannungsmesser blau, Strom und Strommesser grün. Schrift 20, damit sie am Handy über 9 px bleibt.
import { C, blatt, el, line, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { diagramm } from '../leistung/bilder-ap';

type A = Record<string, string | number>;
export type Seite = 'l' | 'r';
export type Fuehler = 'ptc' | 'ntc' | 'vdr';
const D = { 'stroke-width': 2 };
const FS = 20;

/** Zeichenhilfe: alle Teile werden mit ihren Leitungen bis zu den angegebenen Enden gezeichnet. */
export function plan(h: number, titel: string) {
  const s = blatt(h, titel);
  const T = (x: number, y: number, t: string, a: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...a });
  const fett = { 'font-weight': 600 };
  const mitte = { 'text-anchor': 'middle' };
  /** Leitung durch beliebig viele Punkte */
  const L = (...p: [number, number][]) => p.slice(1).forEach((q, i) => line(s, p[i][0], p[i][1], q[0], q[1], D));
  const k = (x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));
  const kl = (x: number, y: number, t?: string, dx = 0, dy = -14) => {
    s.append(el('circle', { cx: x, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    if (t) T(x + dx, y + dy, t, { ...mitte, ...fett });
  };
  const zweiText = (x: number, y: number, seite: Seite, a: string, b?: string, farbe: string = C.INK, abst = 24) => {
    const at = { 'text-anchor': seite === 'l' ? 'end' : 'start' }, xx = seite === 'l' ? x - abst : x + abst;
    T(xx, b ? y - 4 : y + 7, a, { ...at, ...fett });
    if (b) T(xx, y + 20, b, { ...at, fill: farbe, ...(farbe === C.INK ? {} : fett) });
  };
  return {
    s, T, L, k, kl, fett, mitte,
    /** Quelle senkrecht, + oben */
    q(x: number, y1: number, y2: number, name = 'G', wert?: string, seite: Seite = 'r') {
      const y = (y1 + y2) / 2;
      L([x, y1], [x, y - 24]); L([x, y + 24], [x, y2]);
      s.append(el('circle', { cx: x, cy: y, r: 24, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
      T(x, y + 7, name, { ...mitte, ...fett });
      T(x + 9, y - 30, '+', fett); T(x + 9, y + 44, '−', fett);
      if (wert) T(seite === 'r' ? x + 30 : x - 30, y + 7, wert, { fill: C.L, ...fett, 'text-anchor': seite === 'r' ? 'start' : 'end' });
    },
    /** Widerstand senkrecht. fuehler: PTC, NTC oder VDR mit schräger Linie */
    rv(x: number, y1: number, y2: number, name: string, wert?: string, seite: Seite = 'l', o: { fuehler?: Fuehler; fill?: string; h?: number } = {}) {
      const y = (y1 + y2) / 2, h2 = (o.h ?? 60) / 2;
      L([x, y1], [x, y - h2]); L([x, y + h2], [x, y2]);
      s.append(el('rect', { x: x - 13, y: y - h2, width: 26, height: 2 * h2, rx: 2, fill: o.fill ?? '#fff', stroke: C.INK, 'stroke-width': 2 }));
      if (o.fuehler) {
        L([x - 34, y + h2 + 4], [x - 22, y + h2 + 4], [x + 22, y - h2 - 2]);
        T(x + 24, y - h2 + 4, o.fuehler === 'vdr' ? 'U' : 'ϑ', { ...fett });
      }
      zweiText(x, y, seite, name, wert, C.INK, o.fuehler ? 34 : 24);
    },
    /** Lampe senkrecht */
    lampe(x: number, y1: number, y2: number, name: string, wert?: string, seite: Seite = 'r') {
      const y = (y1 + y2) / 2, r = 20, d = r * Math.SQRT1_2;
      L([x, y1], [x, y - r]); L([x, y + r], [x, y2]);
      s.append(el('circle', { cx: x, cy: y, r, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 2 }));
      L([x - d, y - d], [x + d, y + d]); L([x - d, y + d], [x + d, y - d]);
      zweiText(x, y, seite, name, wert, C.INK, 28);
    },
    /** Messgerät senkrecht in der Leitung (A) oder zwischen zwei Leitungen (V) */
    mv(x: number, y1: number, y2: number, art: 'A' | 'V' | 'Ω', name: string, anz?: string, seite: Seite = 'r', o: { strich?: boolean } = {}) {
      const y = (y1 + y2) / 2, st = o.strich ? { ...D, 'stroke-dasharray': '7 5' } : D;
      line(s, x, y1, x, y - 22, st); line(s, x, y + 22, x, y2, st);
      s.append(el('circle', { cx: x, cy: y, r: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      T(x, y + 7, art, { ...mitte, ...fett });
      zweiText(x, y, seite, name, anz, art === 'V' ? C.L : art === 'A' ? C.M : C.R, 28);
    },
    /** Messgerät waagrecht in der Leitung. Name und Anzeige darüber (oder darunter). */
    mh(x: number, y: number, art: 'A' | 'V' | 'Ω', name: string, anz?: string, unten = false) {
      s.append(el('circle', { cx: x, cy: y, r: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      T(x, y + 7, art, { ...mitte, ...fett });
      const f = art === 'V' ? C.L : art === 'A' ? C.M : C.R;
      T(x, unten ? y + 46 : anz ? y - 54 : y - 30, name, { ...mitte, ...fett });
      if (anz) T(x, unten ? y + 70 : y - 30, anz, { ...mitte, ...fett, fill: f });
    },
    pf(farbe: 'L' | 'M' | 'F' | 'V', x1: number, y1: number, x2: number, y2: number, t?: string, tx = 0, ty = 0, a: A = {}) {
      line(s, x1, y1, x2, y2, { stroke: C[farbe], 'stroke-width': 3, 'marker-end': ref(s, farbe) });
      if (t) T(tx, ty, t, { fill: C[farbe], ...fett, ...a });
    },
    rahmen(x: number, y: number, w: number, h2: number, t?: string) {
      s.append(el('rect', { x, y, width: w, height: h2, rx: 4, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': strichpunkt(2 * (w + h2), { zu: true, d: 1.5 }) }));
      if (t) T(x + w / 2, y - 8, t, { ...mitte, fill: C.GRAU });
    },
  };
}

/** Batterietest: Batterie mit R_i, Schalter, Prüfwiderstand, Spannungsmesser an den Klemmen. */
export function batterietest(o: { zu: boolean; U?: string; R: string; Ri?: string; U0?: string; I?: string }) {
  const p = plan(330, 'Batterie prüfen mit Prüfwiderstand');
  const yo = 80, yu = 290, xb = 110, xv = 290, xr = 520;
  p.rahmen(20, 42, 190, 266, 'Batterie');
  p.rv(xb, yo, 180, 'R_i', o.Ri, 'l', { h: 52 });
  // Batteriezeichen: langer Strich = plus
  p.L([xb, 180], [xb, 222]); p.L([xb, 234], [xb, yu]);
  line(p.s, xb - 24, 222, xb + 24, 222, { 'stroke-width': 2.5 }); line(p.s, xb - 12, 234, xb + 12, 234, { 'stroke-width': 5 });
  p.T(xb + 32, 226, '+', p.fett);
  p.T(xb - 32, 235, o.U0 ?? 'U_0', { 'text-anchor': 'end', fill: C.L, ...p.fett });
  p.L([xb, yo], [390, yo]); p.L([xb, yu], [xr, yu]);
  p.kl(230, yo); p.kl(230, yu);
  p.mv(xv, yo, yu, 'V', 'P1', o.U); p.k(xv, yo); p.k(xv, yu);
  // Schalter
  p.L([390, yo], o.zu ? [450, yo] : [446, yo - 28]); p.L([450, yo], [xr, yo]);
  p.T(420, yo + 30, o.zu ? 'S zu' : 'S offen', p.mitte);
  p.rv(xr, yo, yu, 'R', o.R, 'r');
  if (o.I) p.pf('M', 465, yo - 16, 520, yo - 16, o.I, 492, yo - 28, p.mitte);
  return p.s;
}

/** Kennlinie eines Netzgeräts mit Strombegrenzung: waagrecht bis I_max, dann senkrecht auf null. */
export function begrenzung(U: number, Im: number, punkte: { x: number; y: number; n: string; lot?: boolean; links?: boolean }[] = [], last: { R: number; n: string }[] = []) {
  const xm = Im * 1.6, st = U % 4 === 0 ? U / 4 : U / 5, ym = U + st;
  return diagramm({
    titel: 'Kennlinie eines Netzgeräts mit Strombegrenzung', x: [0, xm, Im / 5, 1], y: [0, ym, st, 1], xn: 'I in A', yn: 'U in V',
    kurven: [
      { pts: [[0, U], [Im, U], [Im, 0]], farbe: C.L },
      ...last.map(({ R, n }) => { const xe = Math.min(xm, (ym * 0.93) / R); return { pts: [[0, 0], [xe, xe * R]] as [number, number][], farbe: C.GRAU, name: n, nx: xe * (R > U / Im ? 1.03 : 0.76), ny: xe * R * (R > U / Im ? 0.98 : 0.98) }; }),
    ],
    punkte,
  });
}

/** Geregeltes Netzgerät als Blockschaltbild. namen: Beschriftung der vier Blöcke (sonst Nummern). bruch: Rückführung unterbrochen. */
export function netzgeraet(o: { namen?: string[]; bruch?: boolean; hebe?: number; pfeile?: boolean } = {}) {
  const p = plan(400, 'Blockschaltbild eines geregelten Netzgeräts');
  const n = o.namen ?? ['1', '2', '3', '4'], lang = !!o.namen;
  const kasten = (i: number, x: number, y: number, w: number, h: number) =>
    p.s.append(el('rect', { x, y, width: w, height: h, rx: 3, fill: o.hebe === i ? '#fff3bf' : '#fff', stroke: C.INK, 'stroke-width': 2 }));
  const y1 = 120, y2 = 200, ym = 160;
  p.T(8, ym - 4, '230 V', {}); p.T(8, ym + 20, '50 Hz', {});
  p.L([12, y1], [80, y1]); p.L([12, y2], [80, y2]);
  // Transformator: zwei Kreise
  for (const x of [98, 126]) p.s.append(el('circle', { cx: x, cy: ym, r: 26, fill: o.hebe === 0 ? '#fff3bf' : 'none', 'fill-opacity': 0.6, stroke: C.INK, 'stroke-width': 2 }));
  p.L([80, y1], [80, 142]); p.L([80, y2], [80, 178]); p.L([144, 142], [144, y1], [190, y1]); p.L([144, 178], [144, y2], [190, y2]);
  // Gleichrichter
  kasten(1, 190, 104, 74, 112); p.L([190, 216], [264, 104]);
  p.T(206, 136, '~', { ...p.fett, 'font-size': 26 }); p.T(238, 204, '−', { ...p.fett, 'font-size': 26 });
  p.L([264, y1], [330, y1]);
  // Spannungsumsetzer
  kasten(2, 330, 84, 74, 72); p.L([330, 156], [404, 84]);
  p.T(342, 112, '−', { ...p.fett, 'font-size': 26 }); p.T(378, 148, '−', { ...p.fett, 'font-size': 26 });
  p.L([404, y1], [600, y1]); p.kl(606, y1); p.k(500, y1);
  p.L([264, y2], [300, y2], [300, 340], [600, 340]); p.kl(606, 340);
  // Vergleicher
  kasten(3, 340, 216, 60, 84);
  p.T(378, 246, '−', p.fett); p.T(378, 288, '+', p.fett);
  if (o.bruch) { p.L([500, y1], [500, 168]); p.L([500, 196], [500, 240], [416, 240]); for (const d of [-1, 1]) line(p.s, 488, 182 - 12 * d, 512, 182 + 12 * d, { stroke: C.F, 'stroke-width': 4 }); } else p.L([500, y1], [500, 240], [416, 240]);
  line(p.s, 416, 240, 402, 240, { ...D, 'marker-end': ref(p.s, 'D') });
  p.L([450, 282], [416, 282]); line(p.s, 416, 282, 402, 282, { ...D, 'marker-end': ref(p.s, 'D') });
  p.T(456, 280, 'Sollwert'); p.T(456, 304, '(Drehknopf)', { 'font-size': 18, fill: C.GRAU });
  p.L([367, 216], [367, 176]); line(p.s, 367, 176, 367, 158, { ...D, 'marker-end': ref(p.s, 'D') });
  // Namen
  const N: [number, number, string][] = lang ? [[112, 84, 'middle'], [227, 52, 'middle'], [367, 72, 'middle'], [370, 324, 'middle']] : [[112, 100, 'middle'], [227, 92, 'middle'], [367, 72, 'middle'], [326, 264, 'end']];
  N.forEach(([x, y, a], i) => p.T(x, y, n[i], { 'text-anchor': a, ...p.fett, fill: C.V, 'font-size': lang ? 18 : 24 }));
  p.pf('L', 606, 140, 606, 322, 'U', 596, 236, { 'text-anchor': 'end' });
  if (o.pfeile !== false) p.pf('M', 540, 104, 596, 104, 'I', 568, 92, p.mitte);
  return p.s;
}

/** Steckernetzteil: Ersatzschaltbild mit idealer Quelle und R_i im Gehäuse, rechts das Gerät. */
export function ersatzquelleBild(o: { U0: string; Ri: string; U: string; I: string; Ui?: string; last?: string }) {
  const p = plan(370, 'Steckernetzteil als Ersatzschaltbild'), yo = 130, yu = 320;
  p.rahmen(20, 50, 320, 300, 'Netzteil');
  p.q(90, yo, yu, 'G', o.U0);
  p.L([90, yo], [190, yo]); p.L([260, yo], [540, yo]); p.L([90, yu], [540, yu]);
  p.s.append(el('rect', { x: 190, y: yo - 13, width: 70, height: 26, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  p.T(225, yo - 46, 'R_i', { ...p.mitte, ...p.fett }); p.T(225, yo - 22, o.Ri, p.mitte);
  if (o.Ui) p.pf('L', 190, yo + 28, 260, yo + 28, o.Ui, 225, yo + 56, p.mitte);
  p.kl(340, yo); p.kl(340, yu);
  p.pf('L', 400, yo + 14, 400, yu - 14, o.U, 412, (yo + yu) / 2 + 7);
  p.pf('M', 430, yo - 16, 500, yo - 16, o.I, 465, yo - 28, p.mitte);
  p.s.append(el('rect', { x: 505, y: 190, width: 70, height: 70, rx: 6, fill: '#eef1f5', stroke: C.INK, 'stroke-width': 2 }));
  p.L([540, yo], [540, 190]); p.L([540, 260], [540, yu]); p.T(540, 232, o.last ?? 'Gerät', { ...p.mitte, ...p.fett });
  return p.s;
}
