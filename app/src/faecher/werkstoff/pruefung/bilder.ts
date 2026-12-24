// Eigene Bilder zum Kapitel «Werkstoffprüfung» (keine Buchbilder).
// Zugprobe vorher/nachher, Spannungs-Dehnungs-Diagramm, Kraft-Verlängerungs-Ausschnitt mit Dehngrenze, Zugstab (Hooke),
// Brinell-Kugel, Vickers-Pyramide, Rockwell-Ablauf, Härteangabe zerlegt, Pendelschlagwerk, Wöhlerkurve, Ultraschall,
// Umlaufbiegeprobe, zerstörungsfreie Verfahren. Farben: Kräfte magenta, Längen blau, Energie orange, Spannungen violett.
import { blatt, C, el, gross, kraft, LB, line, massH, massV, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { FB, zerlegt, type Seg } from '../bezeichnung/bilder';
import { bruchPunkt, dLvonF, liesHbw, liesHv, sigmaEpsKurve, woehlerSigma, type Kurve, type Woehler } from './rechnen';

const GRID = '#e3e6ea', GRID2 = '#f0f2f5';
const FS = 18; // Grundschrift (≥ 9 px bei 390 px Breite)

/** Text mit Index, der auch Komma enthält (R_p0,2): base + tiefgestellter index. */
export function txtI(s: SVGSVGElement, x: number, y: number, base: string, index: string, o: Record<string, string | number> = {}, nach = '') {
  const e = el('text', { x, y, 'font-size': FS, fill: C.INK, ...o });
  const t1 = el('tspan', {}); t1.textContent = base;
  const t2 = el('tspan', { dy: 5, 'font-size': '72%' }); t2.textContent = index;
  e.append(t1, t2);
  if (nach) { const t3 = el('tspan', { dy: -5 }); t3.textContent = nach; e.append(t3); }
  s.append(e);
  return e;
}

// ---------------------------------------------------------------- Zugprobe
/** Rundprobe waagrecht. Mitte cx, Achse y, Messlänge in Bildeinheiten lp. */
function probe(s: SVGSVGElement, y: number, lp: number, o: { bruch?: boolean; hals?: number } = {}) {
  const cx = 320, hk = 26, hm = 14, kopf = 56, ueb = 18;
  const xl = cx - lp / 2 - 40, xr = cx + lp / 2 + 40; // Ende des Messbereichs (zylindrischer Teil)
  const fill = C.STAHL;
  if (!o.bruch) {
    const d = `M${xl - ueb - kopf},${y - hk} H${xl - ueb} C${xl - 6},${y - hk} ${xl - 6},${y - hm} ${xl},${y - hm} H${xr} C${xr + 6},${y - hm} ${xr + 6},${y - hk} ${xr + ueb},${y - hk} H${xr + ueb + kopf}`
      + ` V${y + hk} H${xr + ueb} C${xr + 6},${y + hk} ${xr + 6},${y + hm} ${xr},${y + hm} H${xl} C${xl - 6},${y + hm} ${xl - 6},${y + hk} ${xl - ueb},${y + hk} H${xl - ueb - kopf} Z`;
    s.append(el('path', { d, fill, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  } else {
    const h = o.hals ?? 7;
    const gap = 5;
    for (const sg of [-1, 1]) {
      const xe = sg < 0 ? xl : xr, xb = cx + sg * gap;
      const d = `M${xe + sg * (ueb + kopf)},${y - hk} H${xe + sg * ueb} C${xe + sg * 6},${y - hk} ${xe + sg * 6},${y - hm} ${xe},${y - hm}`
        + ` H${cx + sg * 40} Q${cx + sg * 14},${y - hm} ${xb},${y - h} L${xb + sg * 3},${y - 2} L${xb - sg * 2},${y + 3} L${xb},${y + h}`
        + ` Q${cx + sg * 14},${y + hm} ${cx + sg * 40},${y + hm} H${xe} C${xe + sg * 6},${y + hm} ${xe + sg * 6},${y + hk} ${xe + sg * ueb},${y + hk} H${xe + sg * (ueb + kopf)} Z`;
      s.append(el('path', { d, fill, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    }
  }
  // Messmarken
  for (const x of [cx - lp / 2, cx + lp / 2]) line(s, x, y - hm - 6, x, y + hm + 6, { stroke: C.INK, 'stroke-width': 1.5 });
  return { xl, xr, hm, hk, kopf, ueb };
}

/** Zugprobe vor (und nach) dem Versuch mit Messlänge, Durchmesser und Zugkräften. */
export function zugprobe(o: { d0: number; L0: number; Lu?: number; du?: number; frage?: 'L0' | 'Lu' | 'd0' | 'du' | ('L0' | 'Lu' | 'd0' | 'du')[]; kraefte?: boolean; titel?: boolean } = { d0: 10, L0: 50 }) {
  const zwei = o.Lu !== undefined;
  const s = blatt(zwei ? 360 : 190, 'Zugprobe vor und nach dem Versuch');
  const lp0 = 220;
  const fr = Array.isArray(o.frage) ? o.frage : o.frage ? [o.frage] : [];
  const w = (k: 'L0' | 'Lu' | 'd0' | 'du', v: string) => (fr.includes(k) ? `${k[0]}_${k.slice(1)} = ?` : v);
  let y = 92;
  txt(s, 20, 30, 'Zugprobe vor dem Versuch', { 'font-size': FS, fill: C.GRAU });
  const g = probe(s, y, lp0);
  massH(s, 320 - lp0 / 2, 320 + lp0 / 2, y - 44, w('L0', `L_0 = ${fmt(o.L0)} mm`), y - 20);
  txt(s, 320, y + 6, w('d0', `d_0 = ${fmt(o.d0)} mm`), { 'font-size': FS, fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
  if (o.kraefte !== false) {
    kraft(s, g.xl - g.ueb - g.kopf + 4, y, 22, y, 'F', 16, y - 14);
    kraft(s, g.xr + g.ueb + g.kopf - 4, y, 618, y, 'F', 606, y - 14);
  }
  if (zwei) {
    y = 268;
    txt(s, 20, 196, 'Zugprobe nach dem Bruch', { 'font-size': FS, fill: C.GRAU });
    const lpu = lp0 * (o.Lu! / o.L0);
    probe(s, y, lpu, { bruch: true, hals: 7 });
    massH(s, 320 - lpu / 2, 320 + lpu / 2, y + 52, w('Lu', `L_u = ${fmt(o.Lu!)} mm`), y + 20);
    if (o.du !== undefined) {
      line(s, 320, y - 9, 360, y - 50, { stroke: C.L });
      txt(s, 364, y - 50, w('du', `d_u = ${fmt(o.du)} mm`), { 'font-size': FS, fill: C.L, 'font-weight': 600 });
    } else txt(s, 360, y - 40, 'Einschnürung, Bruch', { 'font-size': FS, fill: C.GRAU });
  }
  return gross(s, 18);
}

// ---------------------------------------------------------------- Diagramm-Rahmen
interface Achsen { x0: number; x1: number; y0: number; y1: number; xMax: number; yMax: number; xStep: number; yStep: number; xMinor?: number; yMinor?: number; xLab: string; yLab: string }
function achsen(s: SVGSVGElement, a: Achsen, xFmt: (v: number) => string = (v) => fmt(v), yFmt: (v: number) => string = (v) => fmt(v)) {
  const X = (v: number) => a.x0 + (v / a.xMax) * (a.x1 - a.x0);
  const Y = (v: number) => a.y0 - (v / a.yMax) * (a.y0 - a.y1);
  if (a.xMinor) for (let v = 0; v <= a.xMax + 1e-9; v += a.xMinor) line(s, X(v), a.y0, X(v), a.y1, { stroke: GRID2 });
  if (a.yMinor) for (let v = 0; v <= a.yMax + 1e-9; v += a.yMinor) line(s, a.x0, Y(v), a.x1, Y(v), { stroke: GRID2 });
  for (let v = 0; v <= a.xMax + 1e-9; v += a.xStep) {
    line(s, X(v), a.y0, X(v), a.y1, { stroke: GRID });
    txt(s, X(v), a.y0 + 22, xFmt(v), { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  }
  for (let v = 0; v <= a.yMax + 1e-9; v += a.yStep) {
    line(s, a.x0, Y(v), a.x1, Y(v), { stroke: GRID });
    txt(s, a.x0 - 8, Y(v) + 6, yFmt(v), { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  }
  line(s, a.x0, a.y0, a.x1, a.y0, { stroke: C.INK, 'stroke-width': 1.5 });
  line(s, a.x0, a.y0, a.x0, a.y1, { stroke: C.INK, 'stroke-width': 1.5 });
  txt(s, a.x1, a.y0 + 46, a.xLab, { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, a.x0 - 8, a.y1 - 14, a.yLab, { 'font-size': FS, 'text-anchor': 'start', fill: C.GRAU });
  return { X, Y };
}
const pfad = (pts: [number, number][], X: (v: number) => number, Y: (v: number) => number) => pts.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ');

// ---------------------------------------------------------------- Spannungs-Dehnungs-Diagramm
export interface SeOpt {
  k: Kurve; xMax: number; yMax: number; xStep?: number; yStep?: number; xMinor?: number; yMinor?: number;
  /** Markierungen mit Namen: welche Kennwerte als Linie gezeigt werden */
  zeigen?: ('Re' | 'Rm' | 'A' | 'Rp')[];
  /** Werte an den Markierungen anschreiben */
  werte?: boolean;
  /** Werkstoffname oben rechts */
  name?: string;
  /** Bereiche elastisch / plastisch beschriften */
  bereiche?: boolean;
}
export function sigmaEps(o: SeOpt) {
  const s = blatt(400, 'Spannungs-Dehnungs-Diagramm');
  const { X, Y } = achsen(s, {
    x0: 96, x1: 610, y0: 330, y1: 60, xMax: o.xMax, yMax: o.yMax, xStep: o.xStep ?? 5, yStep: o.yStep ?? 100, xMinor: o.xMinor, yMinor: o.yMinor,
    xLab: 'Dehnung e in %', yLab: 'Spannung R in N/mm²',
  });
  const pts = sigmaEpsKurve(o.k);
  s.append(el('polyline', { points: pfad(pts, X, Y), fill: 'none', stroke: C.R, 'stroke-width': 3 }));
  if (o.name) txt(s, 600, 92, o.name, { 'font-size': FS, 'text-anchor': 'end', fill: C.INK, 'font-weight': 600 });
  const z = o.zeigen ?? [];
  const hLinie = (v: number, base: string, idx: string, x: number, rechts = false) => {
    line(s, X(0), Y(v), x, Y(v), { stroke: C.R, 'stroke-dasharray': '6 5', 'stroke-width': 1.5 });
    const t = o.werte ? ` = ${fmt(v)} N/mm²` : '';
    txtI(s, rechts ? x + 8 : X(0) + 8, Y(v) + (rechts ? 24 : -12), base, idx, { fill: C.R, 'font-weight': 600 }, t); // rechts: unter der Linie, darüber steigt die Kurve
  };
  if (z.includes('Rm')) {
    const xm = X(o.k.eM);
    hLinie(o.k.Rm, 'R', 'm', xm);
  }
  if (z.includes('Re') && o.k.Re !== undefined) hLinie(o.k.Re, 'R', 'e', X(o.k.eM * 0.12 + 0.5), true);
  if (z.includes('Rp') && o.k.Rp !== undefined) hLinie(o.k.Rp, 'R', 'p0,2', X(1.2), true);
  if (z.includes('A')) {
    const [eb, sb] = bruchPunkt(o.k);
    // Parallele zur Hooke-Geraden vom Bruchpunkt auf die Dehnungsachse
    line(s, X(eb), Y(sb), X(o.k.A), Y(0), { stroke: C.L, 'stroke-dasharray': '6 5', 'stroke-width': 1.5 });
    s.append(el('circle', { cx: X(o.k.A), cy: Y(0), r: 5, fill: C.L }));
    line(s, X(0), Y(0) - 24, X(o.k.A), Y(0) - 24, { stroke: C.L, 'marker-start': `url(#${s.getAttribute('data-mid')}L)`, 'marker-end': `url(#${s.getAttribute('data-mid')}L)`, 'stroke-width': 1.5 });
    txt(s, X(o.k.A / 2), Y(0) - 32, o.werte ? `A = ${fmt(o.k.A)} %` : 'A', { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'middle' });
  }
  if (o.bereiche) {
    txt(s, X(o.xMax * 0.55), Y(o.yMax * 0.12), 'plastisch (bleibend)', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'middle' });
    line(s, X(0) + 4, Y(o.yMax * 0.32), X(0) + 40, Y(o.yMax * 0.24), { stroke: C.GRAU });
    txt(s, X(0) + 44, Y(o.yMax * 0.22), 'elastisch', { 'font-size': FS, fill: C.GRAU });
  }
  return gross(s, 18);
}

/** Mehrere Kurven im Vergleich (FK S. 399, Bild 2): Name → Kurve. */
export function vergleich(kurven: { name: string; k: Kurve; frage?: boolean }[], xMax = 40, yMax = 1000) {
  const s = blatt(400, 'Spannungs-Dehnungs-Kurven im Vergleich');
  const { X, Y } = achsen(s, { x0: 96, x1: 610, y0: 330, y1: 60, xMax, yMax, xStep: 10, yStep: 200, xLab: 'Dehnung e in %', yLab: 'Spannung R in N/mm²' });
  const farben = [C.R, C.F, C.M, C.V];
  kurven.forEach((k, i) => {
    const pts = sigmaEpsKurve(k.k);
    s.append(el('polyline', { points: pfad(pts, X, Y), fill: 'none', stroke: farben[i], 'stroke-width': 3 }));
    const [eb, sb] = pts[pts.length - 1];
    const tx = Math.min(X(eb) + 6, 560);
    txt(s, tx, Y(sb) + (i % 2 ? 22 : -10), `${i + 1}`, { 'font-size': 20, fill: farben[i], 'font-weight': 700 });
    void k.name;
  });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Kraft-Verlängerungs-Ausschnitt (Dehngrenze)
export interface KvOpt { S0: number; L0: number; E: number; Rp: number; n: number; fMax: number; xMax: number; xStep: number; fStep: number; parallel?: boolean; punkt?: boolean; frageF?: boolean }
export function kvAusschnitt(o: KvOpt) {
  const s = blatt(400, 'Kraft-Verlängerungs-Diagramm (Ausschnitt)');
  const { X, Y } = achsen(s, {
    x0: 96, x1: 610, y0: 330, y1: 60, xMax: o.xMax, yMax: o.fMax, xStep: o.xStep, yStep: o.fStep, xMinor: o.xStep / 2, yMinor: o.fStep / 2,
    xLab: 'Verlängerung ΔL in mm', yLab: 'Zugkraft F in kN',
  }, (v) => fmt(v, 3));
  const pts: [number, number][] = [];
  for (let i = 0; i <= 80; i++) {
    const F = (i / 80) * o.fMax * 1000;
    const dL = dLvonF(F, o);
    if (dL > o.xMax) break;
    pts.push([dL, F / 1000]);
  }
  s.append(el('polyline', { points: pfad(pts, X, Y), fill: 'none', stroke: C.F, 'stroke-width': 3 }));
  if (o.parallel) {
    const off = 0.002 * o.L0, k = (o.E * o.S0) / o.L0 / 1000; // kN pro mm
    const x2 = Math.min(o.xMax, off + o.fMax / k);
    line(s, X(off), Y(0), X(x2), Y(k * (x2 - off)), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
    const steigung = (Y(0) - Y(k)) / (X(1) - X(0)); // Bildeinheiten hoch pro Einheit nach rechts
    txt(s, X(off) + 28 / steigung + 10, Y(0) - 10, 'Parallele', { 'font-size': FS, fill: C.L });
  }
  if (o.punkt) {
    const F = (o.Rp * o.S0) / 1000, x = dLvonF(F * 1000, o);
    s.append(el('circle', { cx: X(x), cy: Y(F), r: 6, fill: C.F }));
    line(s, X(0), Y(F), X(x), Y(F), { stroke: C.F, 'stroke-dasharray': '6 5', 'stroke-width': 1.5 });
    txtI(s, X(0) + 8, Y(F) - 12, 'F', 'p0,2', { fill: C.F, 'font-weight': 600 }, o.frageF ? ' = ?' : ` = ${fmt(F, 1)} kN`);
  }
  return gross(s, 18);
}

// ---------------------------------------------------------------- Zugstab (Hooke)
export function zugstab(o: { d?: string; L0: string; dL?: string; F?: string; name?: string; seil?: boolean }) {
  const s = blatt(220, 'Zugstab unter Last');
  const y = 110, x0 = 120, x1 = 456, hm = o.seil ? 8 : 12;
  s.append(el('rect', { x: 40, y: 50, width: 80, height: 120, fill: 'url(#' + s.getAttribute('data-mid') + 'hat)', stroke: '#555' }));
  s.append(el('rect', { x: x0, y: y - hm, width: x1 - x0, height: 2 * hm, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  if (o.dL) s.append(el('rect', { x: x1, y: y - hm, width: 34, height: 2 * hm, fill: '#dbe7f6', stroke: C.STAHLRAND, 'stroke-dasharray': '4 3' }));
  const xe = o.dL ? x1 + 34 : x1;
  kraft(s, xe, y, xe + 80, y, o.F ?? 'F', xe + 30, y - 18);
  massH(s, x0, x1, y + 62, o.L0, y + hm);
  if (o.dL) {
    line(s, x1, y + hm, x1, y + 34); line(s, xe, y + hm, xe, y + 34);
    txt(s, xe + 8, y + 42, o.dL, { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  }
  if (o.d) txt(s, (x0 + x1) / 2, y - hm - 12, o.d, { 'font-size': FS, fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
  if (o.name) txt(s, 600, 34, o.name, { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'end' });
  return gross(s, 18);
}

/** Seil an einer Rolle um 90° umgelenkt, Pendelstange in der Winkelhalbierenden (45°). */
export function pendelstange(o: { F: string; Fs: string; rohr: string }) {
  const s = blatt(330, 'Umlenkrolle mit Pendelstange');
  const cx = 330, cy = 130, r = 50, ax = 210, ay = 250;
  s.append(el('rect', { x: ax - 34, y: ay + 22, width: 68, height: 14, fill: 'url(#' + s.getAttribute('data-mid') + 'hat)', stroke: '#555' }));
  s.append(el('path', { d: `M${ax - 22},${ay + 22} L${ax},${ay - 6} L${ax + 22},${ay + 22} Z`, fill: '#cfd4da', stroke: '#555' }));
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  // Seil: oben links weg, unten rechts weg; dazwischen liegt es auf der Rolle
  s.append(el('path', { d: `M${cx - r},${cy - 40} V${cy} A${r},${r} 0 0 0 ${cx},${cy + r} H${cx + 60}`, fill: 'none', stroke: '#444', 'stroke-width': 4 }));
  // Stange (Rohr)
  line(s, cx, cy, ax, ay, { stroke: C.STAHLRAND, 'stroke-width': 14, 'stroke-linecap': 'round' });
  line(s, cx, cy, ax, ay, { stroke: '#dbe7f6', 'stroke-width': 9, 'stroke-linecap': 'round' });
  for (const [x, y] of [[cx, cy], [ax, ay]]) s.append(el('circle', { cx: x, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  kraft(s, cx - r, cy - 40, cx - r, 16, o.Fs, cx - r - 12, 44, { 'text-anchor': 'end' });
  kraft(s, cx + 60, cy + r, cx + 150, cy + r, o.Fs, cx + 76, cy + r - 14);
  // Zugkraft in der Stange (vom Gelenk weg)
  kraft(s, 285, 175, 238, 222, o.F, 232, 186, { 'text-anchor': 'end' });
  line(s, ax + 12, ay, ax + 112, ay, { stroke: C.GRAU, 'stroke-dasharray': '8 4', 'stroke-width': 1.2 });
  s.append(el('path', { d: `M${ax + 70},${ay} A70,70 0 0 0 ${ax + 49.5},${ay - 49.5}`, fill: 'none', stroke: C.L, 'stroke-width': 1.5 }));
  txt(s, ax + 78, ay - 12, '45°', { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  txt(s, ax + 52, ay + 32, o.rohr, { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  return gross(s, 18);
}

/** Flachriemen über zwei gleiche Scheiben. Rechte Scheibe gestrichelt vor, ausgezogen nach dem Spannen. */
export function flachriemen(o: { a: string; d: string; x: string }) {
  const s = blatt(300, 'Flachriementrieb beim Spannen');
  const y = 130, r = 56, x1 = 150, x2 = 440, v = 48, x3 = x2 + v;
  s.append(el('circle', { cx: x2, cy: y, r, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '7 5', 'stroke-width': 1.6 }));
  for (const x of [x1, x3]) s.append(el('circle', { cx: x, cy: y, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('path', { d: `M${x1},${y - r - 3} H${x3} A${r + 3},${r + 3} 0 0 1 ${x3},${y + r + 3} H${x1} A${r + 3},${r + 3} 0 0 1 ${x1},${y - r - 3} Z`, fill: 'none', stroke: '#444', 'stroke-width': 6 }));
  for (const x of [x1, x3]) s.append(el('circle', { cx: x, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  line(s, x2, y - 10, x2, y + 10, { stroke: C.GRAU, 'stroke-width': 1.5 });
  txt(s, (x1 + x2) / 2 + 10, y - r - 18, 'Flachriemen', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'middle' });
  massH(s, x1 - r, x1 + r, 34, o.d, y);
  massH(s, x1, x2, 250, o.a, y);
  massH(s, x2, x3, 250, o.x, y);
  kraft(s, x3 + 72, y, x3 + 122, y);
  txt(s, x3 + 130, y - 20, 'spannen', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'end' });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Brinell
/** Draufsicht auf den Eindruck mit Diagonalen bzw. Durchmessern d_1, d_2 und Werten darunter. */
function draufsicht(s: SVGSVGElement, form: 'kreis' | 'raute', unten: string[]) {
  const qx = 480, qy = 160, r = 66;
  s.append(el('rect', { x: 380, y: 60, width: 200, height: 200, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  if (form === 'kreis') s.append(el('circle', { cx: qx, cy: qy, r, fill: '#cbd9ea', stroke: C.INK, 'stroke-width': LB.breit }));
  else s.append(el('path', { d: `M${qx - r},${qy} L${qx},${qy - r} L${qx + r},${qy} L${qx},${qy + r} Z`, fill: '#cbd9ea', stroke: C.INK, 'stroke-width': LB.breit }));
  line(s, qx - r, qy, qx + r, qy, { stroke: C.L, 'stroke-width': 2 });
  line(s, qx, qy - r, qx, qy + r, { stroke: C.L, 'stroke-width': 2 });
  txt(s, qx + 22, qy - 8, 'd_1', { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  txt(s, qx + 6, qy + 40, 'd_2', { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  txt(s, qx, 40, 'von oben', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'middle' });
  unten.forEach((t, i) => txt(s, qx, 290 + i * 26, t, { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'middle' }));
}

/** Kugeleindruck im Schnitt (links) und von oben (rechts). */
export function brinell(o: { D?: string; d?: string; unten?: string[]; F?: string } = {}) {
  const unten = o.unten ?? [];
  const s = blatt(unten.length > 1 ? 350 : 340, 'Härteprüfung nach Brinell');
  const cx = 170, top = 200, R = 70, eind = 26;
  const cy = top + eind - R;
  const hx = Math.sqrt(R * R - (R - eind) ** 2);
  s.append(el('path', { d: `M40,${top} H${cx - hx} A${R},${R} 0 0 0 ${cx + hx},${top} H300 V290 H40 Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx, cy, r: R, fill: '#d9dde3', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, cx, cy + 34, 'Kugel', { 'font-size': FS, 'text-anchor': 'middle', fill: C.INK });
  kraft(s, cx, 16, cx, cy - R - 4, o.F ?? 'F', cx + 12, 40);
  line(s, cx - R, cy, cx + R, cy, { 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` });
  txt(s, cx, cy - 8, o.D ?? 'D', { 'font-size': FS, fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
  massH(s, cx - hx, cx + hx, 314, o.d ?? 'd', top, top);
  txt(s, 296, 284, 'Probe', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'end' });
  draufsicht(s, 'kreis', unten);
  return gross(s, 18);
}

// ---------------------------------------------------------------- Vickers
export function vickers(o: { unten?: string[]; F?: string } = {}) {
  const unten = o.unten ?? [];
  const s = blatt(unten.length > 1 ? 350 : 320, 'Härteprüfung nach Vickers');
  const cx = 170, top = 200;
  // Diamant-Pyramide (Spitzenwinkel 136°: Flanken flach)
  const tief = 28, halb = tief * Math.tan((68 * Math.PI) / 180);
  s.append(el('path', { d: `M40,${top} H${cx - halb} L${cx},${top + tief} L${cx + halb},${top} H300 V290 H40 Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('path', { d: `M${cx - 50},70 H${cx + 50} V${top - 40} L${cx + halb},${top} L${cx},${top + tief} L${cx - halb},${top} L${cx - 50},${top - 40} Z`, fill: '#e7ecf2', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, cx, 120, 'Diamant', { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, cx, top + tief + 40, '136°', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  kraft(s, cx, 14, cx, 64, o.F ?? 'F', cx + 12, 36);
  txt(s, 296, 284, 'Probe', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'end' });
  draufsicht(s, 'raute', unten);
  return gross(s, 18);
}

// ---------------------------------------------------------------- Martens
/** Martenshärte: Pyramide dringt um h ein, rechts die Kurve Kraft über Eindringtiefe. */
export function martens(o: { F: string; h: string }) {
  const s = blatt(300, 'Martenshärte');
  const cx = 150, y = 150;
  s.append(el('path', { d: `M20,${y} H${cx - 62} L${cx},${y + 25} L${cx + 62},${y} H280 V230 H20 Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('path', { d: `M${cx - 62},${y} L${cx},${y + 25} L${cx + 62},${y} V${y - 40} H${cx - 62} Z`, fill: '#e7eaee', stroke: C.INK, 'stroke-width': LB.breit }));
  kraft(s, cx, 24, cx, y - 42, o.F, cx + 14, 56);
  line(s, cx, y + 25, 262, y + 25, { stroke: C.GRAU });
  line(s, 250, y - 30, 250, y, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` });
  line(s, 250, y + 55, 250, y + 25, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` });
  txt(s, 20, 262, o.h, { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  txt(s, 262, y - 14, 'h', { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  // Prüfverlauf
  line(s, 370, 230, 600, 230, { stroke: C.INK, 'stroke-width': 1.6 });
  line(s, 370, 230, 370, 50, { stroke: C.INK, 'stroke-width': 1.6 });
  s.append(el('path', { d: 'M370,230 Q500,215 560,80', fill: 'none', stroke: C.F, 'stroke-width': 3 }));
  s.append(el('path', { d: 'M560,80 Q535,190 500,230', fill: 'none', stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
  txt(s, 384, 64, 'Kraft F', { 'font-size': FS, fill: C.F });
  txt(s, 600, 258, 'Eindringtiefe h', { 'font-size': FS, fill: C.L, 'text-anchor': 'end' });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Rockwell
/** Ablauf HRC in 3 Schritten (Vorkraft, Prüfkraft, zurück auf Vorkraft) mit bleibender Eindringtiefe h. */
export function rockwell(o: { h?: string } = {}) {
  const s = blatt(330, 'Härteprüfung nach Rockwell C');
  const top = 200;
  const kegel = (cx: number, t: number) => {
    const b = t * Math.tan((60 * Math.PI) / 180);
    s.append(el('path', { d: `M${cx - 26},80 H${cx + 26} V${top + t - b / Math.tan((60 * Math.PI) / 180) - 30} L${cx},${top + t} L${cx - 26},${top + t - 45} Z`, fill: '#e7ecf2', stroke: C.INK, 'stroke-width': LB.breit }));
  };
  s.append(el('rect', { x: 20, y: top, width: 600, height: 80, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  const xs = [110, 320, 530], t = [10, 34, 24];
  xs.forEach((x, i) => {
    kegel(x, t[i]);
    txt(s, x, 30, `${i + 1}. Schritt`, { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU, 'font-weight': 600 });
  });
  kraft(s, xs[0] + 40, 50, xs[0] + 40, 92, 'F_0', xs[0] + 46, 74);
  kraft(s, xs[1] + 40, 50, xs[1] + 40, 92, 'F_0 + F_1', xs[1] + 46, 74);
  kraft(s, xs[2] + 40, 50, xs[2] + 40, 92, 'F_0', xs[2] + 46, 74);
  // Bezugsebene bei Schritt 1 und h bei Schritt 3
  line(s, 40, top + t[0], 600, top + t[0], { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
  line(s, xs[2] - 10, top + t[2], xs[2] + 60, top + t[2], { stroke: C.L });
  massV(s, top + t[0], top + t[2], xs[2] + 56, '', xs[2] + 20);
  txt(s, 604, top + t[2] + 30, o.h ?? 'h', { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, 40, top + 64, 'Probe', { 'font-size': FS, fill: C.GRAU });
  txt(s, 200, top + 64, 'Bezugsebene (gestrichelt)', { 'font-size': FS, fill: C.GRAU });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Härteangabe zerlegt
export function haerteSegs(t: string): Seg[] {
  if (/HBW/.test(t)) {
    const L = liesHbw(t);
    const m = /^(\d+(?:,\d+)?)(\s*HBW\s*)(\d+(?:,\d+)?)(\s*\/\s*)(\d+(?:,\d+)?)(?:(\s*\/\s*)(\d+))?$/.exec(t)!;
    const segs: Seg[] = [
      { t: m[1], farbe: FB.zahl, label: `Härtewert ${m[1]}` },
      { t: m[2], farbe: FB.kenn, label: 'Brinell, Hartmetallkugel (W)' },
      { t: m[3], farbe: C.L, label: `Kugeldurchmesser D = ${m[3]} mm` },
      { t: m[4], farbe: FB.grau },
      { t: m[5], farbe: FB.zusatz, label: `Prüfkraft ${m[5]} · 9,80665 N = ${fmt(L.F, L.F >= 1000 ? 0 : 1)} N` },
    ];
    if (m[7]) segs.push({ t: m[6], farbe: FB.grau }, { t: m[7], farbe: FB.gehalt, label: `Einwirkdauer ${m[7]} s` });
    return segs;
  }
  if (/HV/.test(t)) {
    const L = liesHv(t);
    const m = /^(\d+)(\s*HV\s*)(\d+(?:,\d+)?)(?:(\s*\/\s*)(\d+))?$/.exec(t)!;
    const segs: Seg[] = [
      { t: m[1], farbe: FB.zahl, label: `Härtewert ${m[1]}` },
      { t: m[2], farbe: FB.kenn, label: 'Vickers, Diamantpyramide' },
      { t: m[3], farbe: FB.zusatz, label: `Prüfkraft ${m[3]} · 9,80665 N = ${fmt(L.F, L.F >= 100 ? 1 : 2)} N` },
    ];
    if (m[5]) segs.push({ t: m[4], farbe: FB.grau }, { t: m[5], farbe: FB.gehalt, label: `Einwirkdauer ${m[5]} s` });
    return segs;
  }
  const m = /^(\d+(?:,\d+)?)(\s*)(HR\w+)$/.exec(t)!;
  return [
    { t: m[1], farbe: FB.zahl, label: `Härtewert ${m[1]}` },
    { t: m[2] + m[3], farbe: FB.kenn, label: m[3].startsWith('HRC') || m[3].startsWith('HRA') ? `Rockwell ${m[3].slice(2)}, Diamantkegel` : `Rockwell ${m[3].slice(2, 3)}, Hartmetallkugel` },
  ];
}
export function haerteAngabe(t: string, o: { frage?: number | number[] } = {}) {
  return zerlegt(`Härteangabe ${t}`, haerteSegs(t), o);
}

// ---------------------------------------------------------------- Pendelschlagwerk (Charpy)
export function pendel(o: { h1: string; h2?: string; m?: string; kerb?: 'U' | 'V' }) {
  const s = blatt(380, 'Kerbschlagbiegeversuch nach Charpy');
  const px = 320, py = 66, L = 224;
  const pos = (grad: number) => [px + L * Math.sin((grad * Math.PI) / 180), py + L * Math.cos((grad * Math.PI) / 180)] as const;
  const yUnten = py + L;
  // Gestell und Probe
  s.append(el('rect', { x: px - 70, y: yUnten + 18, width: 140, height: 16, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('rect', { x: px - 40, y: yUnten - 4, width: 80, height: 20, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('path', { d: o.kerb === 'U' ? `M${px - 4},${yUnten - 4} v10 h8 v-10` : `M${px - 6},${yUnten - 4} L${px},${yUnten + 8} L${px + 6},${yUnten - 4}`, fill: '#fff', stroke: C.STAHLRAND }));
  // Text unter der gestrichelten Nulllinie, mit Hinweislinie zur Probe
  line(s, px + 32, yUnten + 8, px + 84, yUnten + 22, { stroke: C.GRAU, 'stroke-width': 1.2 });
  txt(s, px + 90, yUnten + 32, `Probe mit ${o.kerb ?? 'V'}-Kerb`, { 'font-size': FS, fill: C.GRAU });
  // Startlage links oben (120°), Umkehrpunkt rechts
  const a1 = -96, a2 = o.h2 ? 62 : 0;
  const ham = (g: number, dash: boolean) => {
    const [x, y] = pos(g);
    line(s, px, py, x, y, { stroke: C.INK, 'stroke-width': 3, ...(dash ? { 'stroke-dasharray': '7 5' } : {}) });
    s.append(el('circle', { cx: x, cy: y, r: 22, fill: dash ? '#eceff3' : '#c9d1db', stroke: C.INK, 'stroke-width': LB.breit, ...(dash ? { 'stroke-dasharray': '5 4' } : {}) }));
    return [x, y] as const;
  };
  const [x1, y1] = ham(a1, false);
  if (o.m) txt(s, x1 + 28, y1 - 16, o.m, { 'font-size': FS, fill: C.INK, 'font-weight': 600 });
  const [x2, y2] = o.h2 ? ham(a2, true) : [px, yUnten];
  s.append(el('circle', { cx: px, cy: py, r: 6, fill: C.INK }));
  // Höhen ab tiefstem Punkt
  line(s, 40, yUnten, 600, yUnten, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  massV(s, y1, yUnten, 60, o.h1, x1 - 24);
  if (o.h2) massV(s, y2, yUnten, 590, o.h2, x2 + 24);
  // Schwungbahn
  s.append(el('path', { d: `M${pos(a1 + 8)[0]},${pos(a1 + 8)[1] + 10} A${L},${L} 0 0 0 ${pos(-10)[0]},${pos(-10)[1]}`, fill: 'none', stroke: C.V, 'stroke-width': 2, 'marker-end': `url(#${s.getAttribute('data-mid')}V)` }));
  return gross(s, 18);
}

// ---------------------------------------------------------------- Wöhlerkurve
export function woehler(w: Woehler, o: { punkt?: { N: number; s: number }; sMax?: number; zeigeD?: boolean } = {}) {
  const s = blatt(400, 'Wöhlerkurve');
  const sMax = o.sMax ?? Math.ceil(w.Re / 100) * 100;
  const x0 = 96, x1 = 610, y0 = 330, y1 = 60;
  const X = (N: number) => x0 + ((Math.log10(N) - 3) / 5) * (x1 - x0);
  const Y = (v: number) => y0 - (v / sMax) * (y0 - y1);
  for (let e = 3; e <= 8; e++) {
    line(s, X(10 ** e), y0, X(10 ** e), y1, { stroke: GRID });
    const t = el('text', { x: X(10 ** e), y: y0 + 24, 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
    const a = el('tspan', {}); a.textContent = '10';
    const b = el('tspan', { dy: -8, 'font-size': 13 }); b.textContent = String(e);
    t.append(a, b); s.append(t);
    if (e < 8) for (let k = 2; k <= 9; k++) line(s, X(k * 10 ** e), y0, X(k * 10 ** e), y1, { stroke: GRID2 });
  }
  for (let v = 0; v <= sMax; v += 100) {
    line(s, x0, Y(v), x1, Y(v), { stroke: GRID });
    txt(s, x0 - 8, Y(v) + 6, String(v), { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  }
  line(s, x0, y0, x1, y0, { stroke: C.INK, 'stroke-width': 1.5 });
  line(s, x0, y0, x0, y1, { stroke: C.INK, 'stroke-width': 1.5 });
  txt(s, x1, y0 + 52, 'Schwingspielzahl N', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, x0 - 8, y1 - 14, 'Spannungsausschlag σ_A in N/mm²', { 'font-size': FS, fill: C.GRAU });
  const pts: string[] = [];
  for (let i = 0; i <= 50; i++) { const N = 10 ** (3 + (i / 50) * 5); pts.push(`${X(N).toFixed(1)},${Y(woehlerSigma(w, N)).toFixed(1)}`); }
  s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.R, 'stroke-width': 3 }));
  txt(s, X(3e4), Y(woehlerSigma(w, 3e4)) - 14, 'zeitfest', { 'font-size': FS, fill: C.GRAU });
  txt(s, X(1e7), Y(w.sD) - 14, 'dauerfest', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'middle' });
  if (o.zeigeD) {
    const rechts = o.punkt !== undefined && X(o.punkt.N) < x0 + 180; // die Ablese-Linie geht sonst durch den Text
    txtI(s, rechts ? x1 - 4 : x0 + 8, Y(w.sD) + 24, 'σ', 'D', { fill: C.R, 'font-weight': 600, 'text-anchor': rechts ? 'end' : 'start' }, ` = ${w.sD} N/mm²`);
  }
  if (o.punkt) {
    s.append(el('circle', { cx: X(o.punkt.N), cy: Y(o.punkt.s), r: 6, fill: C.F }));
    line(s, x0, Y(o.punkt.s), X(o.punkt.N), Y(o.punkt.s), { stroke: C.F, 'stroke-dasharray': '6 5' });
    line(s, X(o.punkt.N), Y(o.punkt.s), X(o.punkt.N), y0, { stroke: C.F, 'stroke-dasharray': '6 5' });
  }
  return gross(s, 18);
}

// ---------------------------------------------------------------- Ultraschall
/** Werkstück mit Schallkopf (links) und Bildschirm mit Echos (rechts). Skala 0 … 10 Teilstriche. */
export function ultraschall(o: { dicke: string; xFehler?: number; xRueck: number; fehlerTiefe?: number; frage?: boolean }) {
  const s = blatt(330, 'Ultraschallprüfung');
  // Werkstück
  const wx = 40, wy = 90, ww = 200, wh = 200;
  s.append(el('rect', { x: wx, y: wy, width: ww, height: wh, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: wx + 70, y: wy - 34, width: 60, height: 34, fill: '#5a6673', rx: 4 }));
  txt(s, wx + 100, wy - 44, 'Schallkopf', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  for (let i = 0; i < 4; i++) line(s, wx + 85 + i * 10, wy, wx + 85 + i * 10, wy + wh, { stroke: C.V, 'stroke-dasharray': '3 6', 'stroke-width': 1.5 });
  if (o.xFehler !== undefined && o.fehlerTiefe !== undefined) {
    const fy = wy + o.fehlerTiefe * wh;
    s.append(el('ellipse', { cx: wx + 105, cy: fy, rx: 18, ry: 6, fill: '#1f2a36' }));
    txt(s, wx + 128, fy + 6, 'Fehler', { 'font-size': FS, fill: C.INK });
  }
  massV(s, wy, wy + wh, wx - 8 + 0, '', wx);
  txt(s, wx - 8, wy + wh + 26, o.dicke, { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  // Bildschirm
  const bx = 290, by = 70, bw = 320, bh = 200;
  s.append(el('rect', { x: bx, y: by, width: bw, height: bh, fill: '#13202c', rx: 8 }));
  const X = (u: number) => bx + 20 + (u / 10) * (bw - 40);
  const base = by + bh - 30;
  for (let u = 0; u <= 10; u++) {
    line(s, X(u), base, X(u), base + 8, { stroke: '#9fb3c8' });
    if (u % 2 === 0) txt(s, X(u), by + bh + 24, String(u), { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  }
  line(s, X(0), base, X(10), base, { stroke: '#9fb3c8' });
  const echo = (u: number, hgt: number, f: string) => s.append(el('path', { d: `M${X(u) - 6},${base} L${X(u)},${base - hgt} L${X(u) + 6},${base}`, fill: f, stroke: f }));
  echo(0, 140, '#7fd0ff');
  echo(o.xRueck, 110, '#7fd0ff');
  if (o.xFehler !== undefined) echo(o.xFehler, 70, '#ffb26b');
  txt(s, X(0) + 10, by + 28, 'Sendeimpuls', { 'font-size': 16, fill: '#d4e4f4' });
  txt(s, X(o.xRueck), by + 52, 'Rückwand', { 'font-size': 16, fill: '#d4e4f4', 'text-anchor': o.xRueck > 7 ? 'end' : 'middle' });
  const nah = o.xFehler !== undefined && o.xRueck - o.xFehler < 2.2 && o.xFehler > 2.4; // Rückwand-Zacke dicht daneben: nach links
  if (o.xFehler !== undefined) txt(s, X(o.xFehler) + (nah ? 6 : 0), base - 80, o.frage ? 'Fehler ?' : 'Fehler', { 'font-size': 16, fill: '#ffd2a8', 'text-anchor': nah ? 'end' : 'middle' });
  txt(s, bx + bw / 2, by + bh + 50, 'Skalenteile auf dem Bildschirm', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'middle' });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Umlaufbiegeprobe
export function umlauf(o: { d: string; l: string; F?: string }) {
  const s = blatt(240, 'Umlaufbiegeversuch');
  const y = 100;
  s.append(el('rect', { x: 30, y: 50, width: 90, height: 100, fill: '#c9d1db', stroke: C.INK }));
  txt(s, 75, 170, 'Antrieb', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  s.append(el('rect', { x: 120, y: y - 12, width: 360, height: 24, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: 470, y: y - 20, width: 40, height: 40, fill: '#c9d1db', stroke: C.INK }));
  kraft(s, 490, y + 20, 490, y + 80, o.F ?? 'F', 500, y + 66);
  massH(s, 140, 490, 40, o.l, y - 12, y - 20);
  txt(s, 300, y + 50, o.d, { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'middle' });
  s.append(el('path', { d: `M560,70 A24,24 0 1 1 559,70.5`, fill: 'none', stroke: C.M, 'stroke-width': 2, 'marker-end': `url(#${s.getAttribute('data-mid')}M)` }));
  txt(s, 584, 130, 'n', { 'font-size': FS, fill: C.M });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Zerstörungsfreie Verfahren
export type Zfp = 'eindring' | 'magnet' | 'roentgen' | 'ultraschall';
export function zfp(art: Zfp, o: { name?: boolean } = {}) {
  const s = blatt(260, 'Zerstörungsfreie Prüfung');
  const NAME: Record<Zfp, string> = { eindring: 'Eindringverfahren', magnet: 'Magnetpulververfahren', roentgen: 'Röntgenprüfung', ultraschall: 'Ultraschallprüfung' };
  if (o.name) txt(s, 320, 30, NAME[art], { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 600 });
  if (art === 'eindring') {
    s.append(el('rect', { x: 120, y: 120, width: 400, height: 80, fill: '#ffffff', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    s.append(el('path', { d: 'M260,120 l10,22 l-8,16 l14,24', fill: 'none', stroke: '#d32f2f', 'stroke-width': 4 }));
    for (let i = 0; i < 18; i++) s.append(el('circle', { cx: 140 + i * 21, cy: 110 - (i % 3) * 6, r: 3, fill: '#d32f2f', opacity: 0.5 }));
    txt(s, 300, 230, 'rote Linie = Riss an der Oberfläche', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'middle' });
    txt(s, 140, 92, 'weisser Entwickler', { 'font-size': FS, fill: C.GRAU });
  } else if (art === 'magnet') {
    s.append(el('rect', { x: 120, y: 110, width: 400, height: 80, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    for (let i = 0; i < 4; i++) s.append(el('path', { d: `M110,${122 + i * 18} H530`, stroke: C.M, 'stroke-dasharray': '10 6', fill: 'none' }));
    s.append(el('path', { d: 'M318,110 l6,20 l-4,22 l6,26', fill: 'none', stroke: '#1f2a36', 'stroke-width': 3 }));
    for (let i = 0; i < 26; i++) s.append(el('circle', { cx: 312 + (i % 5) * 4, cy: 96 + Math.floor(i / 5) * 3, r: 2, fill: '#1f2a36' }));
    txt(s, 320, 225, 'Eisenpulver sammelt sich am Riss', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'middle' });
    txt(s, 120, 82, 'Feldlinien', { 'font-size': FS, fill: C.M });
  } else if (art === 'roentgen') {
    s.append(el('rect', { x: 270, y: 50, width: 100, height: 40, fill: '#5a6673', rx: 6 }));
    txt(s, 380, 76, 'Röhre', { 'font-size': FS, fill: C.GRAU });
    for (const dx of [-60, -20, 20, 60]) line(s, 320, 90, 320 + dx * 2.2, 220, { stroke: C.V, 'stroke-dasharray': '6 5', 'stroke-width': 1.5 });
    s.append(el('rect', { x: 150, y: 140, width: 340, height: 40, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    s.append(el('circle', { cx: 340, cy: 160, r: 7, fill: '#fff', stroke: C.INK }));
    s.append(el('rect', { x: 120, y: 222, width: 400, height: 14, fill: '#2b3440' }));
    s.append(el('circle', { cx: 345, cy: 229, r: 7, fill: '#e8eef4' }));
    txt(s, 520, 250, 'Film / Bildschirm', { 'font-size': FS, fill: C.GRAU, 'text-anchor': 'end' });
  } else return ultraschall({ dicke: 'Wanddicke', xRueck: 8, xFehler: 5, fehlerTiefe: 5 / 8 });
  return gross(s, 18);
}

// ---------------------------------------------------------------- Umwertungstabelle (Auszug TB S. 209)
/** Auszug aus der Umwertungstabelle. zeilen = [R_m, HV, HB, HRC] (0 = –), hervor = Index der blauen Zeile. */
export function umwertTabelle(zeilen: [number, number, number, number][], hervor?: number) {
  const RH = 40, KH = 52;
  const s = blatt(KH + zeilen.length * RH + 70, 'Umwertung Härte und Zugfestigkeit');
  const xs = [40, 190, 320, 450, 600];
  const kopf = [['R', 'm', ' in N/mm²'], ['HV', '', ''], ['HB', '', ''], ['HRC', '', '']] as const;
  s.append(el('rect', { x: xs[0], y: 20, width: xs[4] - xs[0], height: KH, fill: '#eef1f5', stroke: C.GRAU }));
  kopf.forEach(([b, i, n], k) => txtI(s, (xs[k] + xs[k + 1]) / 2 - (k === 0 ? 50 : 14), 20 + 34, b, i, { 'font-weight': 600 }, n));
  zeilen.forEach((z, r) => {
    const y = 20 + KH + r * RH;
    s.append(el('rect', { x: xs[0], y, width: xs[4] - xs[0], height: RH, fill: r === hervor ? '#d6e6f7' : '#fff', stroke: '#c9d0d8' }));
    z.forEach((v, k) => txt(s, (xs[k] + xs[k + 1]) / 2, y + 27, v ? fmt(v, k === 3 || (k === 2 && v < 100 && v % 1 !== 0) ? 1 : 0) : '–', { 'font-size': 20, 'text-anchor': 'middle', fill: k === 0 ? C.R : C.INK }));
  });
  for (const x of xs) line(s, x, 20, x, 20 + KH + zeilen.length * RH, { stroke: '#c9d0d8' });
  txt(s, xs[0], 20 + KH + zeilen.length * RH + 32, 'unlegierte und niedriglegierte Stähle (Auszug)', { 'font-size': FS, fill: C.GRAU });
  return gross(s, 18);
}
