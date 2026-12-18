// Bilder zur gestreckten Länge nach Fachkunde Metall S. 112–113: neutrale Faser, Haken mit grossem Radius.
import { C, blatt, el, line, massH, massV, strichpunkt, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { v90 } from './rechnen';

const rad = (g: number) => (g * Math.PI) / 180;
const F = 21;

/** Links grosser Radius (neutrale Faser in der Mitte), rechts kleiner Radius (neutrale Faser nach innen verschoben). frage: ohne neutrale Faser. */
export function neutraleFaser(o: { frage?: boolean; nur?: 'gross' | 'klein' } = {}) {
  const s = blatt(330, 'Neutrale Faser beim Biegen');
  const teil = (cx: number, r: number, t: number, titel: string, lage: number) => {
    // Viertelkreis um (cx, 250), offen nach rechts unten, Schenkel 40 lang
    const cy = 250, R = r + t, e = 34;
    const weg = (q: number) => `M${cx - q},${cy + e} L${cx - q},${cy} A${q},${q} 0 0 1 ${cx},${cy - q} L${cx + e},${cy - q}`;
    s.append(el('path', { d: `${weg(R)} L${cx + e},${cy - r} L${cx},${cy - r} A${r},${r} 0 0 0 ${cx - r},${cy} L${cx - r},${cy + e} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, 'fill-opacity': 0.6 }));
    if (!o.frage) s.append(el('path', { d: weg(r + t * lage), fill: 'none', stroke: C.F, 'stroke-width': 2.5, 'stroke-dasharray': strichpunkt(2 * e + (Math.PI / 2) * (r + t * lage)) }));
    s.append(el('circle', { cx, cy, r: 3, fill: C.INK }));
    const a = rad(225), p = (q: number): [number, number] => [cx + q * Math.cos(a), cy + q * Math.sin(a)];
    line(s, cx, cy, ...p(r), { stroke: C.L, 'stroke-width': 1.5 });
    txt(s, cx + 8, cy + 22, 'r', { fill: C.L, 'font-size': F, 'font-weight': 600 });
    txt(s, cx - R / 2 + 10, cy + 62, titel, { 'text-anchor': 'middle', 'font-size': F, 'font-weight': 600 });
  };
  if (o.nur !== 'klein') teil(o.nur ? 320 : 215, 118, 30, 'grosser Radius', 0.5);
  if (o.nur !== 'gross') teil(o.nur ? 320 : 500, 36, 62, 'kleiner Radius', 0.36);
  return s;
}

/** Haken oder Bügel: gerades Stück l1, Bogen (Winkel α, Innenradius r), gerades Stück l3. Strichpunktlinie = neutrale Faser. */
export function haken(o: { l1: number; l3: number; al: number; r: number; s: number; t?: { l1?: string; l3?: string; r?: string; al?: string; s?: string } }) {
  const b = blatt(400, 'Biegeteil mit grossem Biegeradius');
  const Rm = o.r + o.s / 2, a = rad(o.al);
  // Mittellinie in mm, y nach unten: waagrecht nach rechts, dann Bogen nach oben
  const M: [number, number] = [o.l1, -Rm];
  const E: [number, number] = [M[0] + Rm * Math.sin(a), M[1] + Rm * Math.cos(a)];
  const dir: [number, number] = [Math.cos(a), -Math.sin(a)];
  const Z: [number, number] = [E[0] + o.l3 * dir[0], E[1] + o.l3 * dir[1]];
  const oben: [number, number] = o.al >= 90 ? [M[0] + Rm, M[1]] : E;
  const pts: [number, number][] = [[0, 0], [o.l1, 0], E, Z, oben, ...(o.al >= 180 ? [[M[0], M[1] - Rm] as [number, number]] : [])];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const k = Math.min(380 / (Math.max(...xs) - Math.min(...xs)), 270 / (Math.max(...ys) - Math.min(...ys)));
  const X = (x: number) => 100 + (x - Math.min(...xs)) * k, Y = (y: number) => 60 + (y - Math.min(...ys)) * k;
  const R = Rm * k, d = `M${X(0)},${Y(0)} L${X(o.l1)},${Y(0)} A${R},${R} 0 ${o.al > 180 ? 1 : 0} 0 ${X(E[0])},${Y(E[1])} L${X(Z[0])},${Y(Z[1])}`;
  const th = Math.max(12, o.s * k);
  b.append(el('path', { d, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': th }), el('path', { d, fill: 'none', stroke: '#cbe0f5', 'stroke-width': th - 3 }));
  b.append(el('path', { d, fill: 'none', stroke: C.F, 'stroke-width': 1.8, 'stroke-dasharray': strichpunkt((o.l1 + o.l3) * k + R * a) }));
  const mx = X(M[0]), my = Y(M[1]);
  const blau = { stroke: C.L, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' };
  line(b, mx, my, X(o.l1), Y(0), blau);
  line(b, mx, my, X(E[0]), Y(E[1]), blau);
  b.append(el('circle', { cx: mx, cy: my, r: 3.5, fill: C.INK }));
  const T = (x: number, y: number, t: string, an = 'middle') => txt(b, x, y, t, { fill: C.L, 'font-size': F, 'font-weight': 600, 'text-anchor': an });
  const t = o.t ?? {};
  T(X(o.l1 / 2), Y(0) + th / 2 + 26, t.l1 ?? `l_1 = ${o.l1} mm`);
  const n: [number, number] = [Math.sin(a), Math.cos(a)]; // Aussenseite
  const zx = X((E[0] + Z[0]) / 2) + n[0] * (th / 2 + 14), zy = Y((E[1] + Z[1]) / 2) + n[1] * (th / 2 + 14);
  T(zx, zy + (n[1] < -0.4 ? -2 : 8), t.l3 ?? `l_3 = ${o.l3} mm`, n[0] > 0.4 ? 'start' : 'middle');
  // Radius und Winkel im Innern des Bogens
  const h = a / 2, ri = (Rm - o.s / 2) * k;
  line(b, mx, my, mx + ri * Math.sin(h), my + ri * Math.cos(h), { stroke: C.L, 'stroke-width': 2 });
  T(X(o.l1) + R * Math.sin(h) + th / 2 + 10, my + R * Math.cos(h) + 22, t.r ?? `r = ${o.r} mm`, 'start');
  T(mx - 12, my + (o.al > 150 ? 8 : -8), t.al ?? `α = ${o.al}°`, 'end');
  T(X(0) - 2, Y(0) - th / 2 - 12, t.s ?? `s = ${o.s} mm`, 'start');
  return b;
}

/** Auszug der Tabelle Ausgleichswerte v bei 90° (Zahlen TB S. 387), an: Felder [r, s] hervorheben. */
export function vTabelle(rs: number[], ss: number[], an: [number, number][] = []) {
  const b = blatt(300, 'Ausgleichswerte v bei Biegewinkel 90°');
  const x0 = 110, y0 = 84, w = 92, h = 40;
  const T = (x: number, y: number, t: string, o = {}) => txt(b, x, y, t, { 'text-anchor': 'middle', 'font-size': F, ...o });
  T(x0 + (ss.length * w) / 2, 26, 'v in mm bei Blechdicke s in mm', { 'font-weight': 600 });
  T(x0 - 45, y0 - 16, 'r in mm', { fill: C.L, 'font-weight': 600 });
  ss.forEach((s, i) => T(x0 + w * (i + 0.5), y0 - 16, fmt(s), { fill: C.L, 'font-weight': 600 }));
  rs.forEach((r, j) => {
    const y = y0 + j * h;
    T(x0 - 45, y + 27, fmt(r), { fill: C.L, 'font-weight': 600 });
    ss.forEach((s, i) => {
      const hell = an.some(([a, c]) => a === r && c === s);
      b.append(el('rect', { x: x0 + i * w, y, width: w, height: h, fill: hell ? '#fff3b0' : '#fff', stroke: C.GRAU, 'stroke-width': 1 }));
      T(x0 + w * (i + 0.5), y + 27, v90(r, s).toFixed(1).replace('.', ','), hell ? { 'font-weight': 700 } : {});
    });
  });
  return b;
}

/** 90°-Winkel massstäblich mit sichtbarem Radius. a, b = Aussenmasse. bogenZeigen: Trennlinien gerade | Bogen und neutrale Faser. */
export function winkelRadius(o: { a: number; b: number; r: number; s: number; bogenZeigen?: boolean }) {
  const k = 3.4, t = Math.max(o.s * k, 8), r = o.r * k, R = r + t, w = o.a * k, h = o.b * k;
  const g = blatt(h + 110, 'Blechwinkel 90°');
  const x = 120, y = h + 30; // Aussenecke unten links
  g.append(el('path', { d: `M${x},${y - h} V${y - R} A${R},${R} 0 0 0 ${x + R},${y} H${x + w} V${y - t} H${x + R} A${r},${r} 0 0 1 ${x + t},${y - R} V${y - h} Z`, fill: '#cbe0f5', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  const mx = x + R, my = y - R;
  if (o.bogenZeigen) {
    const blau = { stroke: C.L, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' };
    line(g, mx, my, x, my, blau);
    line(g, mx, my, mx, y, blau);
    const q = r + t / 2;
    g.append(el('path', { d: `M${mx - q},${y - h} V${my} A${q},${q} 0 0 0 ${mx},${my + q} H${x + w}`, fill: 'none', stroke: C.F, 'stroke-width': 1.8, 'stroke-dasharray': strichpunkt(h - R + (Math.PI / 2) * q + w - R) }));
  }
  g.append(el('circle', { cx: mx, cy: my, r: 3.5, fill: C.INK }));
  const c = Math.SQRT1_2 * r;
  line(g, mx, my, mx - c, my + c, { stroke: C.L, 'stroke-width': 2 });
  const T = { fill: C.L, 'font-size': F, 'font-weight': 600 };
  txt(g, mx + 12, my - 8, `r = ${fmt(o.r)} mm`, T);
  txt(g, mx + 12, my - 38, `s = ${fmt(o.s)} mm`, T);
  massH(g, x, x + w, y + 34, `a = ${o.a} mm`, y + 4);
  massV(g, y - h, y, x - 26, `b = ${o.b} mm`, x - 4);
  return g;
}
