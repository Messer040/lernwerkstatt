// Bilder zum Kapitel «CNC-Grundlagen» (Paket P54, 12.12.2026). Eigene Zeichnungen, keine Buchbilder.
// Farben: Längen und Koordinaten blau (C.L), Vorschub und Verfahrweg orange (C.V), Resultat violett (C.R).
// Symbole der Null- und Bezugspunkte wie im Tabellenbuch S. 357 (rot mit schwarzen Vierteln).
import { blatt, C, el, gross, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { freieLage, type Lage } from '../../mathe/lage';
import { bpBlatt, BP, e as bpe, glanz, hilfslinie, metall, titel as bpTitel } from '../../../core/draw/blueprint';
import { fmt } from '../../../core/zahl';
import type { Pt } from './rechnen';
import { LAGE } from './rechnen';

type S = SVGSVGElement;
const ROT = '#d7261e';
const WSP = '#c9a227'; // Wendeschneidplatte (gold)
const RAD = Math.PI / 180;
const z = (x: number) => fmt(x, 3);

// ---------------------------------------------------------------- Symbole
export type NP = 'M' | 'W' | 'R' | 'T';
/** Symbol eines Null- oder Bezugspunkts (TB S. 357). */
export function symbol(s: S, x: number, y: number, art: NP, r = 13, name = true) {
  const ring = art === 'M' || art === 'W';
  const g = el('g', {});
  g.append(el('circle', { cx: x, cy: y, r, fill: ROT, stroke: C.INK, 'stroke-width': 1.5 }));
  const ri = ring ? r * 0.68 : r;
  const viertel = (q: number) => {
    // q: 0 oben rechts, 1 oben links, 2 unten links, 3 unten rechts
    const a0 = [-90, 180, 90, 0][q];
    const p = (a: number) => `${(x + ri * Math.cos(a * RAD)).toFixed(1)},${(y + ri * Math.sin(a * RAD)).toFixed(1)}`;
    g.append(el('path', { d: `M${x},${y} L${p(a0)} A${ri},${ri} 0 0 1 ${p(a0 + 90)} Z`, fill: C.INK }));
  };
  if (art === 'M') viertel(1);
  if (art === 'W') viertel(3);
  if (art === 'T') viertel(0);
  if (art === 'R') { viertel(0); viertel(2); }
  if (ring) g.append(el('circle', { cx: x, cy: y, r: ri, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  g.append(el('line', { x1: x - r - 5, y1: y, x2: x + r + 5, y2: y, stroke: C.INK, 'stroke-width': 1 }));
  g.append(el('line', { x1: x, y1: y - r - 5, x2: x, y2: y + r + 5, stroke: C.INK, 'stroke-width': 1 }));
  s.append(g);
  if (name) txt(s, x - r - 6, y - r - 2, art, { 'font-weight': 700, 'text-anchor': 'end', 'font-size': 20 });
}

/** Achsenpfeil (schwarz) mit Beschriftung. */
function achse(s: S, x1: number, y1: number, x2: number, y2: number, t: string, o: { dx?: number; dy?: number; farbe?: string } = {}) {
  const f = o.farbe ?? C.INK;
  const id = `ax${Math.round(x1 * 7 + y1 * 3 + x2 + y2)}`;
  const defs = s.querySelector('defs')!;
  const mid = s.getAttribute('data-mid') ?? 'x';
  if (!defs.querySelector(`#${mid}${id}`)) defs.append(el('marker', { id: `${mid}${id}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, el('path', { d: 'M0,0L10,5L0,10z', fill: f })));
  line(s, x1, y1, x2, y2, { stroke: f, 'stroke-width': 2.2, 'marker-end': `url(#${mid}${id})` });
  txt(s, x2 + (o.dx ?? 6), y2 + (o.dy ?? 6), t, { 'font-weight': 700, fill: f, 'font-size': 20 });
}

// ---------------------------------------------------------------- Kontur im Koordinatensystem
/** Konturelement: Gerade oder Kreisbogen vom vorherigen Punkt nach p. */
export interface Elem { p: Pt; name?: string; M?: Pt; cw?: boolean }
export interface KonturOpt {
  h?: number;
  /** Drehteil: Koordinaten (Z, X als Durchmesser), Fläche bis zur Drehachse, W rechts auf der Achse */
  drehen?: boolean;
  /** Koordinatenbemassung vom Nullpunkt aus (X oben senkrecht, Y links) */
  masse?: boolean;
  /** Masse, die nicht gezeigt werden (z. B. gesuchte) */
  ohneX?: number[]; ohneY?: number[];
  /** Punkt hervorheben (Index), z. B. gesuchter Punkt */
  frage?: number;
  /** Kreismittelpunkte zeigen */
  mitte?: boolean;
  /** Radien beschriften */
  radien?: boolean;
  /** Verfahrrichtung mit Pfeilen (orange) */
  richtung?: boolean;
  /** zusätzlicher Text unten */
  notiz?: string;
  /** Pfad nur als Linie (Verfahrweg, orange), keine Fläche */
  offen?: boolean;
  /** nur den Ausschnitt um die Kontur zeigen (ohne W und Achsen) */
  ausschnitt?: boolean;
  titel?: string;
}

/** Werkstückkontur im Koordinatensystem. Fräsen: X rechts, Y oben. Drehen: Z rechts, X (Radius) oben. */
export function kontur(el0: Elem[], o: KonturOpt = {}): S {
  const h = o.h ?? 400;
  const s = blatt(h, o.titel ?? (o.drehen ? 'Drehteil mit Konturpunkten' : 'Werkstück mit Konturpunkten'));
  const P = el0.map((x) => (o.drehen ? ([x.p[0], x.p[1] / 2] as Pt) : x.p));
  const mitW = !o.ausschnitt;
  const xs = [...(mitW ? [0] : []), ...P.map((p) => p[0])], ys = [...(mitW ? [0] : []), ...P.map((p) => p[1])];
  // Kreisbögen: Punkte entlang des Bogens in den Rahmen aufnehmen (die Ausbuchtung liegt ausserhalb der Endpunkte)
  el0.forEach((x, i) => {
    if (!x.M || !i) return;
    const m = x.M, r = Math.hypot(P[i][0] - m[0], P[i][1] - m[1]);
    const a0 = Math.atan2(P[i - 1][1] - m[1], P[i - 1][0] - m[0]);
    let a1 = Math.atan2(P[i][1] - m[1], P[i][0] - m[0]);
    if (x.cw) { while (a1 > a0) a1 -= 2 * Math.PI; } else { while (a1 < a0) a1 += 2 * Math.PI; }
    for (let t = 0; t <= 1; t += 0.05) { const a = a0 + (a1 - a0) * t; xs.push(m[0] + r * Math.cos(a)); ys.push(m[1] + r * Math.sin(a)); }
    if (o.mitte) { xs.push(m[0]); ys.push(m[1]); }
  });
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const L = o.masse ? 130 : mitW ? 110 : 90, R = o.drehen && mitW ? 520 : 590, T = o.masse ? 120 : 55;
  const B = h - (o.notiz ? 52 : 18) - (mitW ? 58 : 30);
  const k = Math.min((R - L) / Math.max(x1 - x0, 1), (B - T) / Math.max(y1 - y0, 1), mitW ? Infinity : 240 / Math.max(x1 - x0, y1 - y0, 1));
  const ox = L + ((R - L) - k * (x1 - x0)) / 2 - k * x0;
  const oy = B - ((B - T) - k * (y1 - y0)) / 2 + k * y0;
  const X = (x: number) => ox + k * x, Y = (y: number) => oy - k * y;
  // Pfad
  let d = `M${X(P[0][0]).toFixed(1)},${Y(P[0][1]).toFixed(1)}`;
  for (let i = 1; i < P.length; i++) {
    const m = el0[i].M;
    if (m) {
      const r = Math.hypot(P[i][0] - m[0], P[i][1] - m[1]) * k;
      d += ` A${r.toFixed(1)},${r.toFixed(1)} 0 0 ${el0[i].cw ? 1 : 0} ${X(P[i][0]).toFixed(1)},${Y(P[i][1]).toFixed(1)}`;
    } else d += ` L${X(P[i][0]).toFixed(1)},${Y(P[i][1]).toFixed(1)}`;
  }
  if (o.drehen && mitW) mittellinie(s, Math.min(X(x0), X(0)) - 30, Y(0), Math.max(X(x1), X(0)) + 20, Y(0));
  if (o.offen) {
    s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3, 'stroke-linejoin': 'round', 'marker-end': ref(s, 'V') }));
  } else if (o.drehen) {
    const fl = d + ` L${X(P[P.length - 1][0]).toFixed(1)},${Y(0).toFixed(1)} L${X(P[0][0]).toFixed(1)},${Y(0).toFixed(1)} Z`;
    s.append(el('path', { d: fl, fill: C.STAHL, stroke: 'none' }));
    s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  } else {
    s.append(el('path', { d: d + ' Z', fill: C.STAHL, stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  }
  // Koordinatenbemassung
  if (o.masse) {
    const xv = [...new Set(P.map((p) => p[0]).concat(mitW ? [0] : []))].filter((x) => !(o.ohneX ?? []).includes(x)).sort((a, b) => a - b);
    const yv = [...new Set(P.map((p) => (o.drehen ? p[1] * 2 : p[1])).concat(o.drehen || !mitW ? [] : [0]))].filter((y) => !(o.ohneY ?? []).includes(y)).sort((a, b) => a - b);
    const top = T - 34;
    for (const x of xv) {
      const yy = Math.max(...P.filter((p) => p[0] === x).map((p) => p[1]), mitW && !o.drehen ? 0 : -Infinity);
      line(s, X(x), Y(Number.isFinite(yy) ? yy : y1) - 4, X(x), top + 4, { stroke: C.GRAU, 'stroke-width': 1 });
      txt(s, X(x) + 6, top, z(x), { fill: C.L, 'font-size': 18, transform: `rotate(-90 ${X(x) + 6} ${top})` });
    }
    const left = L - 40;
    for (const yRaw of yv) {
      const y = o.drehen ? yRaw / 2 : yRaw;
      const xx = Math.min(...P.filter((p) => p[1] === y).map((p) => p[0]), mitW && !o.drehen ? 0 : Infinity);
      line(s, left + 4, Y(y), Number.isFinite(xx) ? X(xx) - 4 : X(x0), Y(y), { stroke: C.GRAU, 'stroke-width': 1 });
      txt(s, left, Y(y) + 6, (o.drehen ? '⌀' : '') + z(yRaw), { fill: C.L, 'font-size': 18, 'text-anchor': 'end' });
    }
  }
  // Mittelpunkte und Radien
  el0.forEach((x, i) => {
    if (!x.M) return;
    const r = Math.hypot(P[i][0] - x.M[0], P[i][1] - x.M[1]);
    if (o.mitte) {
      line(s, X(x.M[0]) - 7, Y(x.M[1]), X(x.M[0]) + 7, Y(x.M[1]), { 'stroke-width': 1.5 });
      line(s, X(x.M[0]), Y(x.M[1]) - 7, X(x.M[0]), Y(x.M[1]) + 7, { 'stroke-width': 1.5 });
      txt(s, X(x.M[0]) + 8, Y(x.M[1]) + 22, 'M', { 'font-weight': 700, fill: C.R });
    }
    if (o.radien) {
      const a0 = Math.atan2(P[i - 1][1] - x.M[1], P[i - 1][0] - x.M[0]), a1 = Math.atan2(P[i][1] - x.M[1], P[i][0] - x.M[0]);
      let am = (a0 + a1) / 2; if (Math.abs(a1 - a0) > Math.PI) am += Math.PI;
      const tx = X(x.M[0] + Math.cos(am) * r * 0.5), ty = Y(x.M[1] + Math.sin(am) * r * 0.5);
      txt(s, tx, ty + 6, `R${z(r)}`, { fill: C.L, 'font-size': 17, 'text-anchor': 'middle', 'font-weight': 600 });
    }
  });
  // Verfahrrichtung
  if (o.richtung) {
    for (let i = 1; i < Math.min(P.length, 4); i++) {
      if (el0[i].M) continue;
      const mx = (X(P[i - 1][0]) + X(P[i][0])) / 2, my = (Y(P[i - 1][1]) + Y(P[i][1])) / 2;
      const dx = X(P[i][0]) - X(P[i - 1][0]), dy = Y(P[i][1]) - Y(P[i - 1][1]), l = Math.hypot(dx, dy);
      if (l < 40) continue;
      line(s, mx - (dx / l) * 14, my - (dy / l) * 14, mx + (dx / l) * 14, my + (dy / l) * 14, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    }
  }
  // Punkte; ein Punkt auf W heisst «P1 = W»
  const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
  let wBenannt = false;
  // Namen dort setzen, wo sie weder Kontur, Hilfslinien noch andere Texte berühren. Bei Gleichstand gilt die Reihenfolge.
  type Ort = [number, number, 'start' | 'end' | 'middle'];
  const setze = (orte: Ort[], t: string, a: Record<string, string | number>) => {
    const q = freieLage(s, t, orte.map(([x, y, a]): Lage => ({ x, y, a })), { gr: 19 });
    txt(s, q.x, q.y, t, { 'font-weight': 700, 'font-size': 18, 'text-anchor': q.a!, ...a });
  };
  el0.forEach((x, i) => {
    const px = X(P[i][0]), py = Y(P[i][1]);
    const frage = o.frage === i, aufW = mitW && P[i][0] === 0 && P[i][1] === 0;
    if (!aufW) s.append(el('circle', { cx: px, cy: py, r: frage ? 7 : 4.5, fill: frage ? C.R : C.INK }));
    if (!x.name) return;
    if (aufW) {
      wBenannt = true;
      setze([[px + 16, py + 26, 'start'], [px - 16, py - 12, 'end'], [px - 16, py + 26, 'end']], `${x.name} = W`, {});
      return;
    }
    let ux = P[i][0] - cx, uy = P[i][1] - cy;
    const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    // Mit Bemassung oben keine Namen über den Punkt setzen (dort stehen die X-Werte),
    // nahe am linken Rand keine Namen links vom Punkt (dort stehen die Y- bzw. ⌀-Werte)
    const obenFrei = !(o.masse && uy > 0.5), linksFrei = !(o.masse && px - 82 < L);
    const orte: Ort[] = [];
    if (obenFrei && (linksFrei || ux >= -0.3)) orte.push([px + ux * 22, py - uy * 20 + 7, ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle']);
    orte.push([px + 10, py + 26, 'start']);
    if (linksFrei) orte.push([px - 10, py + 26, 'end']);
    if (obenFrei) orte.push([px + 12, py - 12, 'start']);
    if (obenFrei && linksFrei) orte.push([px - 12, py - 12, 'end']);
    orte.push([px + 14, py + 7, 'start']);
    if (linksFrei) orte.push([px - 14, py + 7, 'end']);
    // Ausweichstellen, falls überall eine Linie liegt
    orte.push([px + 12, py - 12, 'start'], [px - 12, py - 12, 'end'], [px - 10, py + 26, 'end'], [px + 14, py + 24, 'start'], [px + 26, py + 22, 'start'], [px, py + 30, 'middle'], [px, py - 18, 'middle'], [px + 12, py - 24, 'start'], [px - 12, py + 40, 'end'], [px + 12, py + 40, 'start']);
    setze(orte, x.name, { fill: frage ? C.R : C.INK });
  });
  // Nullpunkt W und Achsen
  if (mitW) {
    symbol(s, X(0), Y(0), 'W', 11, false);
    if (o.drehen) {
      if (!wBenannt) txt(s, X(0) - 6, Y(0) + 32, 'W', { 'font-weight': 700, 'font-size': 18, 'text-anchor': 'end' });
      achse(s, X(0) + 18, Y(0) + 50, X(0) + 62, Y(0) + 50, 'Z', { dy: 7 });
      achse(s, X(0) + 18, Y(0) + 50, X(0) + 18, Y(0) + 18, 'X', { dx: 8, dy: 8 });
    } else {
      if (!wBenannt) txt(s, X(0) + 16, Y(0) + 26, 'W', { 'font-weight': 700, 'font-size': 18 });
      achse(s, X(0) - 92, Y(0) + 50, X(0) - 50, Y(0) + 50, 'X', { dy: 7 });
      achse(s, X(0) - 92, Y(0) + 50, X(0) - 92, Y(0) + 18, 'Y', { dx: 8, dy: 6 });
    }
  }
  if (o.notiz) txt(s, 320, h - 18, o.notiz, { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  return gross(s, 17);
}

/** Fase am Drehteil im Ausschnitt (winkeltreu): P1 → P2, Verlängerung bis P3 (Gratvermeidung). */
export function fase(o: { al: number; frage?: boolean }): S {
  const s = blatt(340, 'Fase mit Überlauf');
  const t = Math.tan((o.al * Math.PI) / 180);
  const P1: Pt = [520, 270], dz = Math.min(170, 130 / t), P2: Pt = [P1[0] - dz, P1[1] - dz * t];
  s.append(el('path', { d: `M${P1[0]},310 L${P1[0]},${P1[1]} L${P2[0]},${P2[1]} L60,${P2[1]} L60,310 Z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2.4 }));
  const ux = P2[0] - P1[0], uy = P2[1] - P1[1], ul = Math.hypot(ux, uy);
  const P3: Pt = [P2[0] + (ux / ul) * 60, P2[1] + (uy / ul) * 60];
  line(s, P2[0], P2[1], P3[0], P3[1], { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '8 5', 'marker-end': ref(s, 'V') });
  line(s, P2[0], P2[1], P2[0] + 150, P2[1], { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  for (const [p, n, f] of [[P1, 'P1', false], [P2, 'P2', false], [P3, 'P3', !!o.frage]] as [Pt, string, boolean][]) {
    s.append(el('circle', { cx: p[0], cy: p[1], r: f ? 7 : 5, fill: f ? C.R : C.INK }));
    const rechts = n === 'P2';
    txt(s, p[0] + (rechts ? 12 : -12), p[1] + (n === 'P1' ? 22 : -14), n, { 'font-weight': 700, fill: f ? C.R : C.INK, 'font-size': 19, 'text-anchor': rechts ? 'start' : 'end' });
  }
  txt(s, P2[0] + 78, P2[1] + 0.5 * 78 * t + 8, `${o.al}°`, { fill: C.M, 'font-weight': 700, 'font-size': 19 });
  massH(s, P2[0], P1[0], 36, 'Fase', P2[1] - 8, P1[1] - 8);
  massH(s, P3[0], P2[0], 36, 'Überlauf', P3[1] - 8, P2[1] - 8, { aussen: false });
  txt(s, 190, 296, 'Drehteil, Ausschnitt', { fill: C.GRAU, 'font-size': 17, 'text-anchor': 'middle' });
  achse(s, 570, 320, 610, 320, 'Z', { dy: 7 });
  achse(s, 570, 320, 570, 282, 'X', { dx: 8, dy: 8 });
  return gross(s, 17);
}

// ---------------------------------------------------------------- Achsen an der Maschine
export type MaschArt = 'senkrecht' | 'waagrecht' | 'drehenHinten' | 'drehenVorn';
/** Werkzeugmaschine schematisch mit Koordinatenachsen (TB S. 357, FK S. 279). `frage`: Achse ohne Namen («?»). */
export function maschine(art: MaschArt, o: { frage?: 'X' | 'Y' | 'Z'; tisch?: { achse: 'X' | 'Z'; plus: boolean } } = {}): S {
  const s = blatt(360, 'Koordinatenachsen an der Maschine');
  const n = (a: 'X' | 'Y' | 'Z') => (o.frage === a ? '?' : `+${a}`);
  const GUSS = '#b8bcc6';
  if (art === 'senkrecht' || art === 'waagrecht') {
    // Ständer, Tisch, Werkstück
    s.append(el('rect', { x: 40, y: 250, width: 420, height: 34, fill: GUSS, stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('rect', { x: 170, y: 196, width: 170, height: 54, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.8 }));
    txt(s, 250, 300, 'Tisch', { 'text-anchor': 'middle', fill: C.GRAU });
    if (art === 'senkrecht') {
      s.append(el('rect', { x: 480, y: 30, width: 70, height: 254, fill: GUSS, stroke: C.INK, 'stroke-width': 1.6 }));
      s.append(el('rect', { x: 210, y: 30, width: 270, height: 50, fill: GUSS, stroke: C.INK, 'stroke-width': 1.6 }));
      s.append(el('rect', { x: 236, y: 80, width: 44, height: 50, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
      s.append(el('rect', { x: 246, y: 130, width: 24, height: 52, fill: WSP, stroke: '#7a5c00', 'stroke-width': 1.6 }));
      mittellinie(s, 258, 70, 258, 195);
      txt(s, 520, 330, 'Senkrecht-Fräsmaschine', { 'text-anchor': 'middle', fill: C.GRAU });
      // Achsen am Werkstück
      achse(s, 100, 200, 100, 120, n('Z'), { dx: -50, dy: 4 });
      achse(s, 100, 200, 170, 200, n('X'), { dy: -8 });
      achse(s, 100, 200, 140, 160, n('Y'), { dx: 6, dy: 0 });
    } else {
      s.append(el('rect', { x: 30, y: 40, width: 80, height: 210, fill: GUSS, stroke: C.INK, 'stroke-width': 1.6 }));
      s.append(el('rect', { x: 110, y: 110, width: 40, height: 40, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
      s.append(el('rect', { x: 150, y: 120, width: 60, height: 20, fill: WSP, stroke: '#7a5c00', 'stroke-width': 1.6 }));
      mittellinie(s, 100, 130, 230, 130);
      txt(s, 520, 330, 'Waagrecht-Fräsmaschine', { 'text-anchor': 'middle', fill: C.GRAU });
      achse(s, 420, 160, 420, 80, n('Y'), { dx: -46, dy: 4 });
      achse(s, 420, 160, 340, 160, n('Z'), { dx: -52, dy: -10 });
      achse(s, 420, 160, 470, 120, n('X'), { dx: 6, dy: 0 });
    }
  } else {
    const hinten = art === 'drehenHinten';
    const yA = 180;
    // Futter, Werkstück, Bett
    s.append(el('rect', { x: 40, y: 300, width: 560, height: 26, fill: GUSS, stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('rect', { x: 40, y: yA - 80, width: 70, height: 160, fill: GUSS, stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('rect', { x: 110, y: yA - 60, width: 40, height: 120, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('rect', { x: 150, y: yA - 35, width: 220, height: 70, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.8 }));
    mittellinie(s, 30, yA, 420, yA);
    txt(s, 75, yA + 108, 'Futter', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 20 });
    // Drehmeissel
    const ys = hinten ? yA - 35 : yA + 35, dir = hinten ? -1 : 1;
    s.append(el('rect', { x: 330, y: ys + dir * 18 + (hinten ? -60 : 0), width: 26, height: 60, fill: '#9aa3ad', stroke: C.INK, 'stroke-width': 1.5 }));
    s.append(el('polygon', { points: `${343},${ys} ${330},${ys + dir * 20} ${356},${ys + dir * 20}`, fill: WSP, stroke: '#7a5c00', 'stroke-width': 1.5 }));
    txt(s, 380, 352, hinten ? 'Meissel hinter der Drehmitte' : 'Meissel vor der Drehmitte', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 19 });
    // Achsen
    achse(s, 470, yA, 560, yA, n('Z'), { dy: 7 });
    achse(s, 470, yA, 470, yA + dir * 90, n('X'), { dx: 8, dy: hinten ? 4 : 10 });
    symbol(s, 470, yA, 'W', 10, false);
  }
  if (o.tisch) {
    const { achse: a, plus } = o.tisch;
    if (a === 'X') line(s, plus ? 200 : 310, 236, plus ? 310 : 200, 236, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
    else line(s, 360, plus ? 240 : 200, 360, plus ? 200 : 240, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  }
  return gross(s, 17);
}

/** Rechtwinkliges Koordinatensystem mit Drehachsen A, B, C und Ebenen (TB S. 357). */
export function kartesisch(o: { frage?: 'A' | 'B' | 'C'; ebenen?: boolean } = {}): S {
  const s = blatt(360, 'Kartesisches Koordinatensystem mit Drehachsen');
  const O: Pt = [300, 220];
  const ex: Pt = [130, 30], ey: Pt = [90, -70], ez: Pt = [0, -150];
  if (o.ebenen) {
    const pl = (a: Pt, b: Pt, f: string, t: string, tx: number, ty: number) => {
      s.append(el('polygon', { points: [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b].map((p) => `${O[0] + p[0] * 0.75},${O[1] + p[1] * 0.75}`).join(' '), fill: f, opacity: 0.45 }));
      txt(s, tx, ty, t, { 'font-weight': 600, 'font-size': 17 });
    };
    pl(ex, ey, '#f4b183', 'XY-Ebene (G17)', 420, 175);
    pl(ez, ex, '#9dc3e6', 'ZX-Ebene (G18)', 340, 82);
    pl(ey, ez, '#a9d18e', 'YZ-Ebene (G19)', 120, 120);
  }
  const ax = (e2: Pt, t: string) => achse(s, O[0], O[1], O[0] + e2[0], O[1] + e2[1], t);
  ax(ex, '+X'); ax(ey, '+Y'); ax(ez, '+Z');
  // Drehpfeile um die Achsen (grün = Drehsinn, wie Momente)
  const dreh = (e2: Pt, t: string) => {
    const c: Pt = [O[0] + e2[0] * 0.72, O[1] + e2[1] * 0.72];
    const l = Math.hypot(e2[0], e2[1]), nx = -e2[1] / l, ny = e2[0] / l;
    const p1: Pt = [c[0] + nx * 18, c[1] + ny * 18], p2: Pt = [c[0] - nx * 18 + e2[0] / l * 6, c[1] - ny * 18 + e2[1] / l * 6];
    s.append(el('path', { d: `M${p1[0]},${p1[1]} A20,9 ${Math.atan2(ny, nx) / RAD} 1 1 ${p2[0]},${p2[1]}`, fill: 'none', stroke: C.M, 'stroke-width': 2.4, 'marker-end': ref(s, 'M') }));
    txt(s, c[0] + nx * 30 + 4, c[1] + ny * 30 + 6, o.frage === t[1] ? '?' : t, { fill: C.M, 'font-weight': 700, 'font-size': 19 });
  };
  dreh(ex, '+A'); dreh(ey, '+B'); dreh(ez, '+C');
  txt(s, 320, 342, 'Rechte Hand: Daumen X, Zeigefinger Y, Mittelfinger Z', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 17 });
  return gross(s, 17);
}

// ---------------------------------------------------------------- Null- und Bezugspunkte
export interface NpDrehOpt { namen?: boolean; nummern?: boolean; masse?: { a?: string; l?: string; zmw?: string; plan?: string }; ref?: { x?: string; z?: string } }
/** Drehmaschine mit M, W, R, T (FK S. 280, TB S. 357). */
export function nullpunkteDrehen(o: NpDrehOpt = {}): S {
  const s = blatt(380, 'Null- und Bezugspunkte an der Drehmaschine');
  const yA = 200;
  s.append(el('rect', { x: 30, y: yA - 100, width: 60, height: 200, fill: '#b8bcc6', stroke: C.INK, 'stroke-width': 1.6 }));
  // Futter mit Backen
  s.append(el('rect', { x: 90, y: yA - 70, width: 40, height: 140, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 130, y: yA - 58, width: 40, height: 22, fill: '#9aa3ad', stroke: C.INK, 'stroke-width': 1.4 }));
  s.append(el('rect', { x: 130, y: yA + 36, width: 40, height: 22, fill: '#9aa3ad', stroke: C.INK, 'stroke-width': 1.4 }));
  // Rohteil mit Planzugabe (gestrichelt)
  s.append(el('rect', { x: 120, y: yA - 36, width: 250, height: 72, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.8 }));
  s.append(el('rect', { x: 370, y: yA - 36, width: 14, height: 72, fill: '#dbe8f5', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': '4 3' }));
  mittellinie(s, 20, yA, 470, yA);
  // Revolver mit Werkzeug
  s.append(el('rect', { x: 470, y: 40, width: 120, height: 70, fill: '#b8bcc6', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 500, y: 110, width: 30, height: 40, fill: '#9aa3ad', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('polygon', { points: '500,150 512,172 524,150', fill: WSP, stroke: '#7a5c00', 'stroke-width': 1.5 }));
  const pts: [NP, number, number][] = [['M', 110, yA], ['W', 370, yA], ['T', 515, 110], ['R', 590, 52]];
  pts.forEach(([a, x, y], i) => {
    symbol(s, x, y, a, 12, false);
    const t = o.nummern ? String(i + 1) : o.namen === false ? '' : a;
    if (t) txt(s, x + (a === 'R' ? -18 : 16), y + (a === 'R' ? 30 : -16), t, { 'font-weight': 700, 'font-size': 20, 'text-anchor': a === 'R' ? 'end' : 'start' });
  });
  const m = o.masse;
  if (m?.a) massH(s, 110, 130, 310, m.a, yA + 14, yA + 58, { aussen: true });
  if (m?.l) massH(s, 130, 384, 345, m.l, yA + 58, yA + 36);
  if (m?.zmw) massH(s, 110, 370, 275, m.zmw, yA + 14, yA + 36);
  if (m?.plan) massH(s, 370, 384, 245, m.plan, yA + 36, yA + 36, { aussen: true });
  if (o.ref?.z) massH(s, 110, 590, 30, o.ref.z, yA - 14, 38);
  if (o.ref?.x) massV(s, 52, yA, 622, o.ref.x, 604);
  return gross(s, 18);
}

/** Fräsmaschine von oben: Tisch mit M, Werkstück mit W, Verschiebung X_MW und Y_MW. */
export function nullpunkteFraesen(o: { xmw?: string; ymw?: string; namen?: boolean } = {}): S {
  const s = blatt(340, 'Null- und Bezugspunkte an der Fräsmaschine');
  s.append(el('rect', { x: 60, y: 50, width: 520, height: 240, fill: '#d6d9df', stroke: C.INK, 'stroke-width': 1.6 }));
  for (let y = 90; y < 290; y += 50) line(s, 60, y, 580, y, { stroke: '#a7abb3', 'stroke-width': 6 });
  s.append(el('rect', { x: 300, y: 70, width: 200, height: 110, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  symbol(s, 110, 270, 'M', 12, false);
  if (o.namen !== false) txt(s, 128, 262, 'M', { 'font-weight': 700, 'font-size': 20 });
  symbol(s, 300, 180, 'W', 12, false);
  if (o.namen !== false) txt(s, 288, 172, 'W', { 'font-weight': 700, 'text-anchor': 'end', 'font-size': 20 });
  if (o.xmw) massH(s, 110, 300, 318, o.xmw, 286, 196);
  if (o.ymw) massV(s, 180, 270, 40, o.ymw, 94);
  achse(s, 500, 278, 550, 278, 'X', { dy: 5 });
  achse(s, 500, 278, 500, 252, 'Y', { dx: 8, dy: 12 });
  return gross(s, 17);
}

// ---------------------------------------------------------------- Wegmessung (Blueprint)
/** Vorschubantrieb mit Kugelgewindespindel und Wegmessung direkt oder indirekt (FK S. 276–277). */
export function wegmessung(art: 'direkt' | 'indirekt', o: { namen?: boolean } = {}): S {
  const s = bpBlatt(340, art === 'direkt' ? 'Direkte Wegmessung' : 'Indirekte Wegmessung');
  bpTitel(s, 320, 40, o.namen === false ? 'Wegmessung ?' : art === 'direkt' ? 'Direkte Wegmessung' : 'Indirekte Wegmessung', { 'font-size': 20 });
  // Bett und Spindel
  metall(s, 40, 250, 560, 30, 'guss');
  metall(s, 70, 200, 470, 16, 'metall');
  for (let x = 74; x < 540; x += 10) s.append(bpe('line', { x1: x, y1: 200, x2: x + 6, y2: 216, stroke: '#111', 'stroke-width': 1.2, opacity: 0.6 }));
  // Motor
  metall(s, 540, 180, 70, 56, 'silber');
  bpTitel(s, 570, 170, 'Motor', { 'font-size': 19 });
  // Schlitten mit Mutter
  metall(s, 230, 150, 160, 50, 'platte');
  metall(s, 270, 196, 80, 24, 'messing');
  bpTitel(s, 310, 140, 'Schlitten', { 'font-size': 19 });
  if (art === 'direkt') {
    // Strichmassstab am Bett, Messkopf am Schlitten
    s.append(bpe('rect', { x: 60, y: 286, width: 520, height: 14, fill: '#d4d6db' }));
    for (let x = 64; x < 580; x += 6) s.append(bpe('line', { x1: x, y1: 288, x2: x, y2: 298, stroke: '#222', 'stroke-width': 1.6 }));
    metall(s, 290, 230, 40, 56, 'messing');
    glanz(s, 310, 292, 12, BP.STRAHL_ROT);
    bpTitel(s, 470, 325, 'Strichmassstab', { 'font-size': 19 });
    bpTitel(s, 200, 325, 'Messkopf am Schlitten', { 'font-size': 19 });
  } else {
    // Drehgeber am Spindelende beim Motor
    s.append(bpe('circle', { cx: 52, cy: 208, r: 34, fill: '#d4d6db' }));
    for (let a = 0; a < 360; a += 10) {
      const c = Math.cos(a * RAD), si = Math.sin(a * RAD);
      s.append(bpe('line', { x1: 52 + c * 24, y1: 208 + si * 24, x2: 52 + c * 32, y2: 208 + si * 32, stroke: '#222', 'stroke-width': 2 }));
    }
    glanz(s, 52, 178, 10, BP.STRAHL_ROT);
    bpTitel(s, 115, 160, 'Strichscheibe', { 'font-size': 19 });
    bpTitel(s, 320, 325, 'Position aus Umdrehungen und Steigung', { 'font-size': 19 });
  }
  hilfslinie(s, 70, 208, 30, 208);
  return s;
}

/** Strichgitter inkremental (gleiche Striche, Referenzmarken) oder absolut (codierte Spuren). */
export function massstab(art: 'inkremental' | 'absolut', o: { namen?: boolean } = {}): S {
  const s = blatt(220, art === 'inkremental' ? 'Inkrementaler Massstab' : 'Absoluter Massstab');
  const x0 = 40, x1 = 600;
  s.append(el('rect', { x: x0, y: 60, width: x1 - x0, height: 100, fill: '#eef1f5', stroke: C.INK, 'stroke-width': 1.5 }));
  if (art === 'inkremental') {
    for (let x = x0 + 6; x < x1; x += 10) s.append(el('rect', { x, y: 70, width: 5, height: 50, fill: C.INK }));
    for (const x of [140, 300, 460]) s.append(el('rect', { x, y: 130, width: 8, height: 22, fill: ROT }));
    txt(s, 320, 195, o.namen === false ? '' : 'Gleiche Striche zählen, rot = Referenzmarken', { 'text-anchor': 'middle', fill: C.GRAU });
  } else {
    const spuren = 5;
    for (let sp = 0; sp < spuren; sp++) {
      const w = 2 ** sp * 7;
      for (let i = 0; x0 + i * w < x1; i++) if (Math.floor(i) % 2 === 1) s.append(el('rect', { x: x0 + i * w, y: 66 + sp * 18, width: Math.min(w, x1 - x0 - i * w), height: 14, fill: C.INK }));
    }
    txt(s, 320, 195, o.namen === false ? '' : 'Codierte Spuren: jede Stelle hat einen eigenen Wert', { 'text-anchor': 'middle', fill: C.GRAU });
  }
  return gross(s, 17);
}

// ---------------------------------------------------------------- Steuerungsarten
/** Werkzeugweg bei Punkt-, Strecken- und Bahnsteuerung (FK S. 281). */
export function steuerung(art: 'punkt' | 'strecke' | 'bahn', o: { namen?: boolean } = {}): S {
  const s = blatt(320, 'Steuerungsart');
  s.append(el('rect', { x: 90, y: 60, width: 460, height: 200, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  const V = { stroke: C.V, 'stroke-width': 3.4, 'marker-end': ref(s, 'V') };
  if (art === 'punkt') {
    const pts: Pt[] = [[160, 110], [300, 210], [470, 120]];
    let a: Pt = [40, 290];
    for (const p of pts) {
      line(s, a[0], a[1], p[0], p[1], { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '7 5', 'marker-end': ref(s, 'V') });
      s.append(el('circle', { cx: p[0], cy: p[1], r: 13, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      a = p;
    }
  } else if (art === 'strecke') {
    s.append(el('rect', { x: 90, y: 60, width: 460, height: 200, fill: 'none' }));
    line(s, 120, 280, 120, 90, V); line(s, 120, 90, 380, 90, V); line(s, 380, 90, 380, 180, V); line(s, 380, 180, 520, 180, V);
  } else {
    s.append(el('path', { d: 'M110,270 L230,90 L420,90 A80,80 0 0 1 500,170 L520,250', fill: 'none', stroke: C.V, 'stroke-width': 3.4, 'marker-end': ref(s, 'V') }));
  }
  const t = o.namen === false ? '' : { punkt: 'Punktsteuerung: Eilgang zur Position, dann bearbeiten', strecke: 'Streckensteuerung: nur achsparallel im Vorschub', bahn: 'Bahnsteuerung: Achsen gleichzeitig (Schräge, Kreis)' }[art];
  if (t) txt(s, 320, 300, t, { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  return gross(s, 17);
}

// ---------------------------------------------------------------- Werkzeugkorrektur
/** Drehwerkzeug mit T = E, Schneidenpunkt P, Querablage Q und Länge L (TB S. 358). */
export function korrekturDrehen(o: { Q?: string; L?: string; re?: string; lage?: number; frage?: 'Q' | 'L' } = {}): S {
  const s = blatt(340, 'Korrekturwerte eines Drehwerkzeugs');
  // Halter, Aufnahme mit T = E
  s.append(el('rect', { x: 140, y: 60, width: 280, height: 60, fill: '#b8bcc6', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 140, y: 120, width: 70, height: 140, fill: '#9aa3ad', stroke: C.INK, 'stroke-width': 1.6 }));
  // Platte (Rhombus) unten links an der Spitze
  const P: Pt = [150, 280];
  s.append(el('polygon', { points: `${P[0]},${P[1]} ${P[0] + 46},${P[1] - 8} ${P[0] + 70},${P[1] - 44} ${P[0] + 22},${P[1] - 36}`, fill: WSP, stroke: '#7a5c00', 'stroke-width': 1.6 }));
  symbol(s, 380, 90, 'T', 13, false);
  txt(s, 400, 76, 'T = E', { 'font-weight': 700, 'font-size': 19 });
  s.append(el('circle', { cx: P[0], cy: P[1], r: 5, fill: C.R }));
  txt(s, P[0] - 10, P[1] + 22, 'P', { 'font-weight': 700, fill: C.R, 'text-anchor': 'end', 'font-size': 20 });
  // Q senkrecht (X-Achse), L waagrecht (Z-Achse)
  massV(s, 90, P[1], 90, o.frage === 'Q' ? '?' : o.Q ?? 'Q', P[0] - 8);
  line(s, 90 - 6, 90, 380, 90, { stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '6 4' });
  massH(s, P[0], 380, 315, o.frage === 'L' ? '?' : o.L ?? 'L', P[1] + 8, 104);
  if (o.re) txt(s, 230, 296, `r_ε = ${o.re}`, { fill: C.L, 'font-size': 18 });
  if (o.lage) txt(s, 470, 200, `Lage ${o.lage}`, { 'font-weight': 700, 'font-size': 19 });
  achse(s, 520, 300, 590, 300, '+Z', { dy: 6 });
  achse(s, 520, 300, 520, 236, '+X', { dx: 8, dy: 4 });
  return gross(s, 17);
}

/** Lage-Kennziffern 1 … 8 des Schneidenpunktes P zum Mittelpunkt M des Schneidenradius (TB S. 358). */
export function lagen(o: { zeige?: number; nummern?: boolean } = {}): S {
  const s = blatt(340, 'Lage-Kennziffern des Schneidenpunkts');
  const c: Pt = [240, 170], r = 95;
  s.append(el('circle', { cx: c[0], cy: c[1], r, fill: o.zeige ? WSP : '#fff4d6', stroke: C.INK, 'stroke-width': 1.8 }));
  s.append(el('circle', { cx: c[0], cy: c[1], r: 4, fill: C.INK }));
  txt(s, c[0] + 8, c[1] - 8, 'M', { 'font-weight': 700, 'font-size': 18 });
  for (const [k, v] of Object.entries(LAGE)) {
    const n = Number(k);
    if (o.zeige && o.zeige !== n) continue;
    const px = c[0] + v[0] * r, py = c[1] - v[1] * r;
    if (v[0] && v[1]) {
      line(s, px, c[1] - v[1] * 120, px, c[1] + v[1] * 20, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
      line(s, c[0] - v[0] * 20, py, c[0] + v[0] * 120, py, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    }
    s.append(el('circle', { cx: px, cy: py, r: 6, fill: C.R }));
    if (o.nummern !== false) txt(s, px + v[0] * 18 + (v[0] ? 0 : 14), py - v[1] * 18 + 7, String(n), { 'font-weight': 700, 'font-size': 20, 'text-anchor': 'middle' });
  }
  txt(s, c[0], c[1] + r + 40, 'r_ε', { fill: C.L, 'font-size': 18, 'text-anchor': 'middle' });
  achse(s, 470, 260, 560, 260, '+Z', { dy: 6 });
  achse(s, 470, 260, 470, 180, '+X', { dx: 8, dy: 4 });
  if (o.zeige) txt(s, 470, 120, 'P = ?', { 'font-weight': 700, fill: C.R, 'font-size': 20 });
  return gross(s, 17);
}

/** Fräswerkzeug mit Länge Z und Radius R (TB S. 358). */
export function korrekturFraesen(o: { Z?: string; R?: string } = {}): S {
  const s = blatt(360, 'Korrekturwerte eines Fräswerkzeugs');
  s.append(el('polygon', { points: '260,40 380,40 360,110 280,110', fill: '#b8bcc6', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 290, y: 110, width: 60, height: 40, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 296, y: 150, width: 48, height: 150, fill: WSP, stroke: '#7a5c00', 'stroke-width': 1.6 }));
  for (let y = 160; y < 300; y += 22) line(s, 296, y + 14, 344, y, { stroke: '#7a5c00', 'stroke-width': 2 });
  symbol(s, 320, 110, 'T', 12, false);
  line(s, 336, 108, 386, 98, { 'stroke-width': 1.2 });
  txt(s, 392, 102, 'T = E', { 'font-weight': 700, 'font-size': 19 });
  massV(s, 110, 300, 230, o.Z ?? 'Z', 296);
  massH(s, 320, 344, 330, o.R ?? 'R', 300, 300, { aussen: true });
  mittellinie(s, 320, 30, 320, 316);
  s.append(el('circle', { cx: 344, cy: 300, r: 5, fill: C.R }));
  txt(s, 352, 296, 'P', { 'font-weight': 700, fill: C.R, 'font-size': 20 });
  return gross(s, 17);
}

/** Bahnkorrektur von oben: Werkzeug links oder rechts der Kontur in Vorschubrichtung (TB S. 358). */
export function bahnkorrektur(o: { seite: 'links' | 'rechts'; richtung: 'rechts' | 'links' | 'oben' | 'unten'; zeige?: boolean; innen?: boolean }): S {
  const s = blatt(330, 'Bahnkorrektur G41 oder G42');
  // Werkstück: Fläche unter einer waagrechten Kante (Richtung rechts/links) oder links einer senkrechten Kante (oben/unten)
  const waag = o.richtung === 'rechts' || o.richtung === 'links';
  const R = 34;
  if (waag) {
    s.append(el('rect', { x: 60, y: 170, width: 520, height: 120, fill: C.STAHL, stroke: 'none' }));
    line(s, 60, 170, 580, 170, { 'stroke-width': 2.6 });
  } else {
    s.append(el('rect', { x: 60, y: 30, width: 260, height: 280, fill: C.STAHL, stroke: 'none' }));
    line(s, 320, 30, 320, 310, { 'stroke-width': 2.6 });
  }
  // Werkzeugmitte: Werkstück liegt unten (waag) bzw. links (senkrecht); das Werkzeug liegt also oben bzw. rechts
  const cx = waag ? 320 : 320 + R, cy = waag ? 170 - R : 170;
  s.append(el('circle', { cx, cy, r: R, fill: WSP, stroke: '#7a5c00', 'stroke-width': 2, opacity: 0.95 }));
  s.append(el('circle', { cx, cy, r: 4, fill: C.INK }));
  const L2 = 120;
  const dx = { rechts: 1, links: -1, oben: 0, unten: 0 }[o.richtung], dy = { rechts: 0, links: 0, oben: -1, unten: 1 }[o.richtung];
  const sx = waag ? cx - dx * 40 : cx + 70, sy = waag ? cy - 70 : cy - dy * 40;
  line(s, sx - dx * L2 / 2, sy - dy * L2 / 2, sx + dx * L2 / 2, sy + dy * L2 / 2, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  txt(s, sx + (waag ? 0 : 16), sy + (waag ? -14 : 0), 'Vorschub', { fill: C.V, 'font-weight': 600, 'text-anchor': waag ? 'middle' : 'start', 'font-size': 18 });
  txt(s, waag ? 320 : 190, waag ? 240 : 170, 'Werkstück', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  if (o.zeige) {
    const g = o.seite === 'links' ? 'G41' : 'G42';
    txt(s, cx + (waag ? R + 16 : 0), cy + (waag ? 6 : R + 30), g, { 'font-weight': 700, fill: C.R, 'font-size': 22, 'text-anchor': waag ? 'start' : 'middle' });
  }
  txt(s, 600, 320, 'Ansicht von oben', { 'text-anchor': 'end', fill: C.GRAU, 'font-size': 16 });
  return gross(s, 17);
}

// ---------------------------------------------------------------- Programmblatt
/** CNC-Programm als Blatt mit Zeilen (Schreibmaschinenschrift). `mark`: Zeilen hervorheben. */
export function programm(zeilen: string[], o: { mark?: number[]; titel?: string; frage?: number } = {}): S {
  const zh = 30, h = Math.max(180, 100 + zeilen.length * zh);
  const s = blatt(h, o.titel ?? 'CNC-Programm');
  s.append(el('rect', { x: 40, y: 20, width: 560, height: h - 40, fill: '#fbfbf7', stroke: C.INK, 'stroke-width': 1.4, rx: 6 }));
  txt(s, 60, 48, o.titel ?? 'CNC-Programm', { 'font-weight': 700, 'font-size': 18, fill: C.GRAU });
  zeilen.forEach((t, i) => {
    const y = 80 + i * zh;
    if (o.mark?.includes(i)) s.append(el('rect', { x: 50, y: y - 21, width: 540, height: 28, fill: '#ffe7c2' }));
    const e2 = txt(s, 64, y, '', { 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': 20, fill: o.frage === i ? C.R : C.INK });
    e2.textContent = t;
  });
  return gross(s, 17);
}

/** Satz als Kästchen mit Wörtern (TB S. 359). `frage`: Index des gesuchten Worts. */
export function satz(woerter: string[], o: { frage?: number } = {}): S {
  const s = blatt(170, 'Satzaufbau');
  const w = Math.min(84, 610 / woerter.length), x0 = 320 - (w * woerter.length) / 2;
  woerter.forEach((t, i) => {
    const x = x0 + i * w;
    s.append(el('rect', { x: x + 2, y: 50, width: w - 4, height: 52, fill: i === o.frage ? '#ffe7c2' : '#eef1f5', stroke: i === o.frage ? C.V : C.INK, 'stroke-width': i === o.frage ? 3 : 1.4, rx: 5 }));
    const e2 = txt(s, x + w / 2, 84, '', { 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 700 });
    e2.textContent = t;
  });
  txt(s, 320, 140, 'Satz = Satznummer + Wörter (Adressbuchstabe und Zahl)', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Polarkoordinaten
/** Punkt in Polarkoordinaten um den Pol W: Radius R (blau), Winkel φ ab +X (grün), optional Lochkreis. */
export function polar(o: { R: number; phi: number; Rt?: string; phit?: string; kreis?: boolean; xy?: boolean }): S {
  const s = blatt(400, 'Polarkoordinaten');
  const c: Pt = [320, 210], k = 150 / o.R;
  const px = c[0] + o.R * k * Math.cos(o.phi * RAD), py = c[1] - o.R * k * Math.sin(o.phi * RAD);
  if (o.kreis) s.append(el('circle', { cx: c[0], cy: c[1], r: o.R * k, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * o.R * k, { zu: true }) }));
  achse(s, c[0] - 180, c[1], c[0] + 200, c[1], '+X', { dy: 7 });
  achse(s, c[0], c[1] + 180, c[0], c[1] - 190, '+Y', { dx: 8, dy: 8 });
  // Winkelbogen
  const ra = 46, large = Math.abs(o.phi) > 180 ? 1 : 0, sweep = o.phi > 0 ? 0 : 1;
  const ex = c[0] + ra * Math.cos(o.phi * RAD), ey = c[1] - ra * Math.sin(o.phi * RAD);
  s.append(el('path', { d: `M${c[0] + ra},${c[1]} A${ra},${ra} 0 ${large} ${sweep} ${ex.toFixed(1)},${ey.toFixed(1)}`, fill: 'none', stroke: C.M, 'stroke-width': 2.4, 'marker-end': ref(s, 'M') }));
  const seite = o.phi >= 0 ? 1 : -1;
  line(s, c[0], c[1], px, py, { stroke: C.L, 'stroke-width': 2.6 });
  if (o.xy) for (const [x, y] of [[px, c[1]], [c[0], py]]) line(s, px, py, x, y, { stroke: C.R, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
  s.append(el('circle', { cx: px, cy: py, r: 7, fill: C.R }));
  symbol(s, c[0], c[1], 'W', 10, false);
  // Beschriftung erst nach allen Linien. Der Winkelbogen wird für die Suche durch gerade Stücke ersetzt.
  const polarP = (r: number, g: number): Pt => [c[0] + r * Math.cos(g * RAD), c[1] - r * Math.sin(g * RAD)];
  const n = Math.max(2, Math.ceil(Math.abs(o.phi) / 10)), hilf = el('polyline', { points: Array.from({ length: n + 1 }, (_, i) => polarP(ra, (o.phi * i) / n).map((v) => v.toFixed(1)).join(',')).join(' '), fill: 'none', stroke: C.M });
  s.append(hilf);
  const setze = (t: string, orte: Lage[], farbe: string, gr: number) => {
    const q = freieLage(s, t, orte, { gr: gr + 0.5, rand: 3 });
    txt(s, q.x, q.y, t, { fill: farbe, 'font-weight': 700, 'text-anchor': q.a ?? 'middle', 'font-size': gr });
  };
  const px0 = px >= c[0] ? 1 : -1, py0 = py < c[1] ? -1 : 1, aussen = px0 > 0 ? 'start' as const : 'end' as const, innen = px0 > 0 ? 'end' as const : 'start' as const;
  setze('P', [{ x: px + 12 * px0, y: py - 12, a: aussen }, { x: px + 12 * px0, y: py + 26, a: aussen }], C.R, 20);
  if (o.xy) {
    setze('X', [{ x: px, y: c[1] - 12 * py0 + (py0 < 0 ? 14 : 0) }, { x: px + 10 * px0, y: c[1] - 12 * py0 + (py0 < 0 ? 14 : 0), a: aussen }, { x: px - 10 * px0, y: c[1] - 12 * py0 + (py0 < 0 ? 14 : 0), a: innen }], C.R, 17);
    setze('Y', [{ x: c[0] - 14 * px0, y: py + 6, a: innen }, { x: c[0] - 14 * px0, y: py - 10, a: innen }, { x: c[0] - 14 * px0, y: py + 24, a: innen }], C.R, 17);
  }
  // φ im Winkelfeld ausserhalb des Bogens
  const w = (r: number, k: number): Lage => { const [x, y] = polarP(r, o.phi * k), cs = Math.cos(o.phi * k * RAD); return { x, y: y + 6, a: cs > 0.5 ? 'start' : cs < -0.5 ? 'end' : 'middle' }; };
  setze(o.phit ?? `φ = ${fmt(o.phi)}°`, [...[60, 72, 84, 96, 110, 124].flatMap((r) => [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8].map((k) => w(r, k))), { x: c[0] + ra + 10, y: c[1] + (o.phi > 0 ? 26 : -12), a: 'start' }], C.M, 18);
  // R neben der Linie, zuerst auf der Seite, die vom Winkelbogen weg zeigt
  const neben = (k: number, sg: number, d: number): Lage => ({ x: c[0] + (px - c[0]) * k - sg * d * Math.sin(o.phi * RAD), y: c[1] + (py - c[1]) * k - sg * d * Math.cos(o.phi * RAD) + 6 });
  setze(o.Rt ?? `R = ${fmt(o.R)}`, [24, 34, 46, 58, 72, 86].flatMap((d) => [seite, -seite].flatMap((sg) => [0.62, 0.72, 0.52, 0.82, 0.42].map((k) => neben(k, sg, d)))), C.L, 18);
  setze('W (Pol)', [{ x: c[0] - 14, y: c[1] + 30, a: 'end' }, { x: c[0] + 14, y: c[1] - 14, a: 'start' }, { x: c[0] + 14, y: c[1] + 30, a: 'start' }, { x: c[0] - 14, y: c[1] - 14, a: 'end' }, { x: c[0] - 56, y: c[1] + 26, a: 'end' }, { x: c[0] - 56, y: c[1] - 12, a: 'end' }, { x: c[0] + 56, y: c[1] - 12, a: 'start' }, { x: c[0] + 56, y: c[1] + 26, a: 'start' }], C.INK, 17);
  hilf.remove();
  return gross(s, 17);
}
