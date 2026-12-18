// Bilder zu den Gewinde-Resten: Rohrverschraubung (TB S. 121 gedruckt, NA Fig. 83/3), Sechskant ausführlich (TB S. 121),
// Spindel und Rohrgewinde bemasst (NA Fig. 84/5, 84/6), Gewindeeinsatz aus Draht (NA Fig. 84/1–84/3). Eigene Zeichnungen und Masse.
import { C, blatt, el, massH, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { hinweis } from '../../../core/draw/werkstueck';

type S = SVGSVGElement;
const B = 2.4, N = 1;
const ln = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, 0.9, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const pf = (s: S, d: string, fill = 'none', w = B) => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
const rect = (s: S, x1: number, y1: number, x2: number, y2: number, fill: string, w = B) => pf(s, `M${x1},${y1} L${x2},${y1} L${x2},${y2} L${x1},${y2} Z`, fill, w);
const kreis = (s: S, x: number, y: number, r: number, w = B, fill = 'none') => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': w }));
/** Schmaler Dreiviertelkreis (offen oben rechts), gestrichelt = verdeckt. */
const bogen = (s: S, x: number, y: number, r: number, dash?: string) =>
  s.append(el('path', { d: `M${x + r * 0.17},${y - r * 0.985} A${r},${r} 0 1 0 ${x + r * 0.985},${y + r * 0.17}`, fill: 'none', stroke: C.INK, 'stroke-width': N, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
function schraffur(s: S, id: string, winkel: number, abstand: number): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: `rotate(${winkel})` },
    el('rect', { width: abstand, height: abstand, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, stroke: C.INK, 'stroke-width': 1 })));
  return `url(#${full})`;
}
/** Senkrechtes Mass mit frei wählbarer Schriftgrösse, Zahl links der Masslinie. Hilfslinien ab xa. */
function massV(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  const d = x < xa ? -6 : 6;
  ln(s, xa, y1, x + d, y1, N); ln(s, xa, y2, x + d, y2, N);
  ln(s, x, y1, x, y2, N, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const my = (y1 + y2) / 2;
  txt(s, x - 7, my, t, { 'text-anchor': 'middle', 'font-size': 19, fill: C.L, transform: `rotate(-90 ${x - 7} ${my})` });
}
const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number, yb = ya) => { massH(s, x1, x2, y, t, ya, yb); s.lastElementChild!.setAttribute('font-size', '19'); };
const nr = (s: S, n: string, zx: number, zy: number, x: number, y: number) => {
  ln(s, zx, zy, x, y, N); s.append(el('circle', { cx: zx, cy: zy, r: 3.4, fill: C.INK }));
  txt(s, x + (x < zx ? -8 : 8), y + 8, n, { 'font-size': 24, 'text-anchor': x < zx ? 'end' : 'start' });
};
/** Schnittebene: kurze breite Striche aussen, schmale Strichpunktlinie dazwischen, Pfeile in Blickrichtung. */
function schnittebene(s: S, x: number, y1: number, y2: number, dir: 1 | -1) {
  achse(s, x, y1 + 22, x, y2 - 22);
  for (const [a, b, yt] of [[y1, y1 + 22, y1 - 8], [y2, y2 - 22, y2 + 24]]) {
    ln(s, x, a, x, b, B);
    const yp = (a + b) / 2;
    ln(s, x - dir * 44, yp, x, yp, N, { 'marker-end': ref(s, 'D') });
    txt(s, x, yt, 'A', { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 600 });
  }
}

// ============================================================ Rohrverschraubung
export type RohrFehler = 'rohrleer' | 'muffevor' | 'gleich' | 'kern' | 'stirn';
/** Muffe mit Innengewinde (1) und Rohr mit Aussengewinde (2) im Schnitt, rechts Schnitt A–A. ohne = nur die Muffe. */
export function rohr(o: { fehler?: RohrFehler; nummern?: boolean; ohneRohr?: boolean } = {}): S {
  const s = blatt(360, o.ohneRohr ? 'Muffe mit Innengewinde im Schnitt' : 'Rohrverschraubung im Schnitt und Schnitt A–A'), f = o.fehler;
  const h1 = schraffur(s, 'm', -45, 12), h2 = schraffur(s, 'r', f === 'gleich' ? -45 : 45, f === 'gleich' ? 12 : 8);
  const cy = 182, x0 = 60, x1 = 290, xr = 360, xg = 118, xa = 160, xs = 232;
  const ri = 42, rk = 56, ra = 64, rm = 100;
  const hr = f === 'rohrleer' ? '#fff' : h2;
  for (const v of [-1, 1]) {
    const y = (r: number) => cy + v * r;
    const ende = o.ohneRohr ? x1 : xa;
    // Muffe: Schraffur bis zur breiten Linie; im Eingriff bis zum Aussen-⌀ des Rohrs
    if (o.ohneRohr) pf(s, `M${x0},${y(rm)} L${x1},${y(rm)} L${x1},${y(rk)} L${x0},${y(rk)} Z`, h1);
    else {
      pf(s, `M${x0},${y(rm)} L${x1},${y(rm)} L${x1},${y(ra)} L${xa},${y(ra)} L${xa},${y(rk)} L${x0},${y(rk)} Z`, h1);
      pf(s, `M${xa},${y(ra)} L${xr},${y(ra)} L${xr},${y(ri)} L${xa},${y(ri)} Z`, f === 'kern' ? '#fff' : hr, 0);
      if (f === 'kern') pf(s, `M${xa},${y(rk)} L${xr},${y(rk)} L${xr},${y(ri)} L${xa},${y(ri)} Z`, h2, 0);
      ln(s, xa, y(ra), xr, y(ra)); ln(s, xa, y(ri), xr, y(ri)); ln(s, xa, y(rk), xr, y(rk), N);
      if (f === 'muffevor') ln(s, xa, y(rk), x1, y(rk), B);
    }
    ln(s, xg, y(ra), ende, y(ra), N);
  }
  ln(s, x0, cy - rk, x0, cy + rk); ln(s, xg, cy - ra, xg, cy + ra);
  if (o.ohneRohr) ln(s, x1, cy - rk, x1, cy + rk);
  else {
    ln(s, xa, cy - ra, xa, cy + ra);
    pf(s, `M${xr},${cy - ra} C${xr - 9},${cy - ra / 2} ${xr + 9},${cy - ra / 4} ${xr},${cy} S${xr - 8},${cy + ra / 2} ${xr},${cy + ra}`, 'none', N);
  }
  achse(s, x0 - 16, cy, (o.ohneRohr ? x1 : xr) + 16, cy);
  schnittebene(s, xs, 36, 328, 1);
  // Schnitt A–A (Blick nach rechts)
  const qx = 510;
  txt(s, qx, 56, 'A–A', { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 600 });
  kreis(s, qx, cy, rm, B, h1);
  if (o.ohneRohr) { kreis(s, qx, cy, rk, B, '#fff'); bogen(s, qx, cy, ra); } else {
    if (f === 'kern') { kreis(s, qx, cy, ra, B, '#fff'); kreis(s, qx, cy, rk, 0, h2); } else kreis(s, qx, cy, ra, B, hr);
    kreis(s, qx, cy, ri, B, '#fff');
    if (f === 'muffevor') kreis(s, qx, cy, rk, B);
    else if (f === 'stirn') kreis(s, qx, cy, rk, N);
    else bogen(s, qx, cy, rk);
  }
  achse(s, qx - rm - 14, cy, qx + rm + 14, cy); achse(s, qx, cy - rm - 14, qx, cy + rm + 14);
  if (o.nummern) { nr(s, '1', 84, cy + 84, 30, 320); if (!o.ohneRohr) nr(s, '2', 336, cy + 50, 372, 310); }
  return s;
}

// ============================================================ Sechskant ausführlich
/** Schraubenkopf ausführlich: links über Ecken (e), rechts über Flächen (s). werte = Beschriftung der Bögen. */
export function kopfAusfuehrlich(o: { e: string; mitte: string; r1: string; r2: string; sw: string }): S {
  const s = blatt(380, 'Sechskantkopf ausführlich gezeichnet, zwei Ansichten');
  const e = 216, h = 78, y0 = 120, y1 = y0 + h, d = 108, yb = y1 + 84;
  const sw = (e * Math.sqrt(3)) / 2, f = (e / 2 - sw / 2) * Math.tan(Math.PI / 6);
  const schaft = (cx: number) => {
    pf(s, `M${cx - d / 2},${y1} L${cx - d / 2},${yb} M${cx + d / 2},${y1} L${cx + d / 2},${yb}`);
    pf(s, `M${cx - d / 2},${yb} C${cx - d / 4},${yb + 10} ${cx + d / 5},${yb - 10} ${cx + d / 2},${yb}`, 'none', N);
  };
  // über Ecken: Mitte e/2 breit mit R = 3/4 e, aussen kleine Bögen, Fase 30°
  const a = 190, R = 0.75 * e, q = R - Math.sqrt(R * R - (e / 4) ** 2), rr = (e / 4) ** 2 / (8 * q) + q / 2;
  pf(s, `M${a - sw / 2},${y0} L${a + sw / 2},${y0} L${a + e / 2},${y0 + f} L${a + e / 2},${y1} L${a - e / 2},${y1} L${a - e / 2},${y0 + f} Z`, '#fff');
  pf(s, `M${a - e / 2},${y0 + q} A${rr},${rr} 0 0 1 ${a - e / 4},${y0 + q} A${R},${R} 0 0 1 ${a + e / 4},${y0 + q} A${rr},${rr} 0 0 1 ${a + e / 2},${y0 + q}`);
  ln(s, a - e / 4, y0 + q, a - e / 4, y1); ln(s, a + e / 4, y0 + q, a + e / 4, y1);
  schaft(a); achse(s, a, y0 - 22, a, yb + 20);
  // über Flächen: zwei Flächen, Bögen R = e/2
  const b = 500, R2 = e / 2, q2 = R2 - Math.sqrt(R2 * R2 - (sw / 4) ** 2);
  pf(s, `M${b - sw / 2},${y0 + q2} A${R2},${R2} 0 0 1 ${b},${y0 + q2} A${R2},${R2} 0 0 1 ${b + sw / 2},${y0 + q2} L${b + sw / 2},${y1} L${b - sw / 2},${y1} Z`, '#fff');
  ln(s, b - sw / 2, y0, b + sw / 2, y0); ln(s, b - sw / 2, y0, b - sw / 2, y0 + q2); ln(s, b + sw / 2, y0, b + sw / 2, y0 + q2);
  ln(s, b, y0 + q2, b, y1);
  schaft(b); achse(s, b, y0 - 22, b, yb + 20);
  // Masse
  mH(s, a - e / 2, a + e / 2, 52, o.e, y0 + f); s.append(el('rect', { x: a - 17, y: y1 - 37, width: 34, height: 21, fill: '#fff' })); mH(s, a - e / 4, a + e / 4, y1 - 14, o.mitte, y1 - 14);
  mH(s, b - sw / 2, b + sw / 2, 52, o.sw, y0);
  const radius = (cx: number, r: number, w: number, t: string, tx: number, ty: number) => {
    const g = (w * Math.PI) / 180, px = cx + r * Math.sin(g), py = y0 + r - r * Math.cos(g);
    ln(s, tx, ty, px, py, N, { 'marker-end': ref(s, 'D') });
    txt(s, tx, ty + 20, t, { 'font-size': 19, fill: C.L, 'text-anchor': 'middle' });
  };
  radius(a, R, 10, o.r1, a + 92, y1 + 46);
  radius(b + sw / 4, R2, 8, o.r2, b + 96, y1 + 46);
  // Fasenwinkel 30° an der rechten Ecke
  const ex = a + sw / 2, l = 58, w = Math.PI / 6;
  ln(s, ex, y0, ex + l, y0, N); ln(s, a + e / 2, y0 + f, ex + l * Math.cos(w), y0 + l * Math.sin(w), N);
  pf(s, `M${ex + l - 8},${y0} A${l - 8},${l - 8} 0 0 1 ${ex + (l - 8) * Math.cos(w)},${y0 + (l - 8) * Math.sin(w)}`, 'none', N);
  txt(s, ex + l + 6, y0 + 22, '30°', { 'font-size': 19, fill: C.L });
  return s;
}

// ============================================================ Gewindespindel bemasst
export interface Spindel { d: number; Ph: number; P: number; z: number; L: number; m: string; b: number }
export function spindel(p: Spindel): S {
  const s = blatt(330, 'Gewindespindel mit Trapezgewinde und Feingewindezapfen');
  const cy = 130, r = 66, rk = 56, xz = 70, x0 = 96, x1 = 420, x2 = 490, x3 = 560;
  const ra = 42, rka = 36, rs = 50, g = 516;
  // Zapfen links, Trapezgewinde mit Bruch, Hals, Gewindezapfen
  rect(s, xz, cy - 44, x0, cy + 44, '#fff');
  rect(s, x0, cy - r, x1, cy + r, '#fff');
  pf(s, `M${x1},${cy - rs - 8} Q${x1},${cy - rs} ${x1 + 8},${cy - rs} L${x2},${cy - rs} L${x2},${cy + rs} L${x1 + 8},${cy + rs} Q${x1},${cy + rs} ${x1},${cy + rs + 8}`);
  pf(s, `M${x2},${cy - ra} L${x3 - 5},${cy - ra} L${x3},${cy - rka} L${x3},${cy + rka} L${x3 - 5},${cy + ra} L${x2},${cy + ra} Z`, '#fff');
  ln(s, x3 - 5, cy - ra, x3 - 5, cy + ra); ln(s, g, cy - ra, g, cy + ra);
  for (const v of [-1, 1]) { ln(s, x0, cy + v * rk, x1, cy + v * rk, N); ln(s, g, cy + v * rka, x3, cy + v * rka, N); }
  // Bruch
  const xb = 200, wel = (x: number) => `M${x},${cy - r} C${x - 8},${cy - r / 2} ${x + 8},${cy - r / 3} ${x},${cy} S${x - 8},${cy + r / 2} ${x},${cy + r}`;
  s.append(el('rect', { x: xb - 1, y: cy - r - 3, width: 12, height: 2 * r + 6, fill: '#fff' }));
  pf(s, wel(xb), 'none', N); pf(s, wel(xb + 10), 'none', N);
  achse(s, xz - 16, cy, x3 + 16, cy);
  s.append(el('rect', { x: 284, y: cy - 62, width: 22, height: 124, fill: '#fff' }));
  massV(s, cy - r, cy + r, 310, `Tr${p.d}×${p.Ph} (P${p.P})`, 310);
  massV(s, cy - ra, cy + ra, 608, p.m, x3 - 5);
  mH(s, g, x3, cy + ra + 46, String(p.b), cy + ra, cy + rka);
  // schmaler Zapfen: Pfeile aussen
  const yz = cy + r + 42;
  ln(s, xz, cy + 44, xz, yz + 50, N); ln(s, x0, cy + r, x0, yz + 6, N);
  ln(s, xz - 32, yz, xz, yz, N, { 'marker-end': ref(s, 'D') }); ln(s, x0 + 40, yz, x0, yz, N, { 'marker-end': ref(s, 'D') });
  ln(s, xz, yz, x0, yz, N);
  txt(s, x0 + 14, yz - 6, String(p.z), { 'font-size': 19, fill: C.L });
  mH(s, xz, x1, yz + 44, String(p.L), cy + 44, cy + r);
  return s;
}

// ============================================================ Rohrgewinde im Block
export function rohrblock(p: { z: string; b: number; t: number }): S {
  const s = blatt(380, 'Block mit Rohr-Innengewinde: Schnitt A–A und Ansicht'), h = schraffur(s, 'b', 45, 13);
  const cy = 170, x0 = 50, x1 = 290, ya = cy - 84, yb = cy + 84, k = 170 / 44;
  const ri = 24, rk = 42, ra = 50, xt = x1 - p.t * k, xg = x1 - p.b * k, xs = xt - (rk - ri) * Math.tan(Math.PI / 6);
  for (const v of [-1, 1]) {
    const y = (r: number) => cy + v * r;
    pf(s, `M${x0},${y(84)} L${x1},${y(84)} L${x1},${y(rk)} L${xt},${y(rk)} L${xs},${y(ri)} L${x0},${y(ri)} Z`, h);
    ln(s, xg, y(ra), x1, y(ra), N);
  }
  ln(s, x0, cy - ri, x0, cy + ri); ln(s, xs, cy - ri, xs, cy + ri); ln(s, xt, cy - rk, xt, cy + rk); ln(s, xg, cy - ra, xg, cy + ra); ln(s, x1, cy - rk, x1, cy + rk);
  achse(s, x0 - 14, cy, x1 + 14, cy);
  massV(s, cy - ra, cy + ra, 346, `Rp ${p.z}`, x1);
  mH(s, xg, x1, yb + 40, String(p.b), cy + ra, yb); mH(s, xt, x1, yb + 80, String(p.t), cy + rk, yb);
  txt(s, 170, 50, 'A–A', { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 600 });
  // Ansicht von links: Durchgangsbohrung sichtbar, Gewinde verdeckt
  const qx = 510;
  rect(s, qx - 84, ya, qx + 84, yb, '#fff');
  kreis(s, qx, cy, ri);
  s.append(el('circle', { cx: qx, cy, r: rk, fill: 'none', stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': '9 4' }));
  bogen(s, qx, cy, ra, '9 4');
  achse(s, qx - 104, cy, qx + 104, cy);
  schnittebene(s, qx, 40, 306, -1);
  return s;
}

// ============================================================ Gewindeeinsatz aus Draht
/** Eingebauter Gewindeeinsatz (links) und mit Schraube (rechts). nur = 'einsatz': ohne Schraube. */
export function einsatz(p: { m: number; l: number; nur?: boolean; nummern?: boolean }): S {
  const s = blatt(400, p.nur ? 'Gewindeeinsatz aus Draht, eingebaut' : 'Gewindeeinsatz aus Draht, eingebaut und mit Schraube');
  const h = schraffur(s, 'g', 45, 14), hp = schraffur(s, 'p', -45, 14), he = schraffur(s, 'e', -45, 6);
  // rd Kern-⌀ der Schraube, ra Nenn-⌀, rg Gewindegrund der Aufnahmebohrung
  const rd = 30, ra = 38, rg = 46;
  const bild = (cx: number, mit: boolean) => {
    const y0 = 150, y1 = y0 + 12, y2 = y1 + 130, y3 = y2 + 14, ye = 346, w = 100;
    for (const v of [-1, 1]) {
      const x = (r: number) => cx + v * r;
      const xr = x(w), welle = (a: number, b: number) => `C${xr - 8},${a + (b - a) / 3} ${xr + 8},${a + (2 * (b - a)) / 3} ${xr},${b}`;
      pf(s, `M${x(ra)},${y0} L${xr},${y0} ${welle(y0, y3)} L${x(ra)},${y3} Z`, h, 0);
      ln(s, x(ra), y0, xr, y0); ln(s, x(ra), y3, xr, y3); pf(s, `M${xr},${y0} ${welle(y0, y3)}`, 'none', N);
      // Einsatz: eigenes Teil, eng schraffiert
      pf(s, `M${x(rg)},${y1} L${x(mit ? ra : rd)},${y1} ${mit ? `L${x(ra)},${y2 - 26} L${x(rd)},${y2 - 18}` : ''} L${x(rd)},${y2} L${x(rg)},${y2} Z`, he);
      if (!mit) ln(s, x(ra), y1, x(ra), y2, N);
      // freies Aufnahmegewinde über und unter dem Einsatz
      for (const [a, b] of [[y0, y1], [y2, y3]]) { ln(s, x(ra), a, x(ra), b); ln(s, x(rg), a, x(rg), b, N); }
      if (mit) { // Platte mit Durchgangsbohrung
        pf(s, `M${x(ra + 7)},${y0 - 44} L${xr},${y0 - 44} ${welle(y0 - 44, y0)} L${x(ra + 7)},${y0} Z`, hp, 0);
        ln(s, x(ra + 7), y0 - 44, xr, y0 - 44); ln(s, x(ra), y0, xr, y0); ln(s, x(ra + 7), y0 - 44, x(ra + 7), y0); pf(s, `M${xr},${y0 - 44} ${welle(y0 - 44, y0)}`, 'none', N);
      }
    }
    if (mit) {
      // Schraube nicht geschnitten: Aussengewinde verdeckt das Gewinde im Einsatz
      const yt = y0 - 44, e = ra * 2, sw = (e * Math.sqrt(3)) / 2, ho = 52, f = (e - sw) * Math.tan(Math.PI / 6);
      pf(s, `M${cx - ra},${yt} L${cx - ra},${y2 - 26} L${cx - rd},${y2 - 18} L${cx + rd},${y2 - 18} L${cx + ra},${y2 - 26} L${cx + ra},${yt} Z`, '#fff');
      ln(s, cx - ra, y2 - 26, cx + ra, y2 - 26); ln(s, cx - ra, yt + 16, cx + ra, yt + 16);
      for (const v of [-1, 1]) ln(s, cx + v * rd, yt + 16, cx + v * rd, y2 - 18, N);
      pf(s, `M${cx - sw},${yt - ho} L${cx + sw},${yt - ho} L${cx + e},${yt - ho + f} L${cx + e},${yt} L${cx - e},${yt} L${cx - e},${yt - ho + f} Z`, '#fff');
      const R = 1.5 * e, q = R - Math.sqrt(R * R - (e / 2) ** 2), rr = (e / 2) ** 2 / (8 * q) + q / 2, yq = yt - ho + q;
      pf(s, `M${cx - e},${yq} A${rr},${rr} 0 0 1 ${cx - e / 2},${yq} A${R},${R} 0 0 1 ${cx + e / 2},${yq} A${rr},${rr} 0 0 1 ${cx + e},${yq}`);
      ln(s, cx - e / 2, yq, cx - e / 2, yt); ln(s, cx + e / 2, yq, cx + e / 2, yt);
      ln(s, cx - rd, y2, cx + rd, y2);
    } else { ln(s, cx - rg, y1, cx + rg, y1); ln(s, cx - ra, y0, cx + ra, y0); ln(s, cx - rg, y2, cx + rg, y2); ln(s, cx - rd, y2, cx + rd, y2); }
    ln(s, cx - ra, y3, cx + ra, y3);
    achse(s, cx, mit ? 36 : y0 - 24, cx, ye - 18);
    return { y0, y1, y2, y3 };
  };
  const cx = p.nur ? 270 : 150, y = bild(cx, false);
  hinweis(s, cx - (ra + rg) / 2, y.y1 + 40, cx - 128, 84, `DIN 8140-A M${p.m}×${p.l}-A2`, { farbe: C.L, fs: 19 });
  s.querySelectorAll('line').forEach((l) => { if (l.getAttribute('marker-end') === ref(s, 'D') && l.getAttribute('y1') === '84') { l.removeAttribute('marker-end'); } });
  s.append(el('circle', { cx: cx - (ra + rg) / 2, cy: y.y1 + 40, r: 3.4, fill: C.INK }));
  // Rücksprung 0,4 … 1,1 mm
  const xm = cx + 136;
  ln(s, cx + 100, y.y0, xm + 6, y.y0, N); ln(s, cx + rg, y.y1, xm + 6, y.y1, N);
  ln(s, xm, y.y0 - 30, xm, y.y0, N, { 'marker-end': ref(s, 'D') }); ln(s, xm, y.y1 + 118, xm, y.y1, N, { 'marker-end': ref(s, 'D') });
  txt(s, xm - 7, y.y1 + 68, '0,4 … 1,1', { 'font-size': 18, fill: C.L, 'text-anchor': 'middle', transform: `rotate(-90 ${xm - 7} ${y.y1 + 68})` });
  if (!p.nur) bild(480, true);
  return s;
}
