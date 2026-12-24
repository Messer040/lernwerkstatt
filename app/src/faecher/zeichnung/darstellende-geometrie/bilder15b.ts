// Kegelschnitte, Kegelabwicklung, Durchdringung am Kegel: eigene Zeichnungen (Darstellung nach TopDesign S. 254–265, eigene Motive).
// Alle Kurven sind punktweise gerechnet. Projektionsmethode 1: SL rechts von V. Blau = Masse, Buchstaben, gesuchte Linien.
import { C, blatt, el, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';

type S = SVGSVGElement;
type Pt = [number, number];
const BL = C.L, HELL = '#dcebfa', MZ = 18, GRAD = Math.PI / 180;
/** Weisser Rand hinter der Schrift, wo eine Linie durchläuft. */
const HALO = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' };
const n1 = (x: number) => +x.toFixed(2);
const weg = (pts: Pt[], zu = false) => `M${pts.map((p) => `${n1(p[0])},${n1(p[1])}`).join(' L')}${zu ? ' Z' : ''}`;
const pfad = (s: S, d: string, o: Record<string, string | number> = {}) =>
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const wort = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { 'font-size': MZ, fill: BL, 'text-anchor': 'middle', ...o });
const zahlGross = (s: S) => s.lastElementChild!.setAttribute('font-size', String(MZ));
const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number) => { massH(s, x1, x2, y, t, ya); zahlGross(s); };
const mV = (s: S, y1: number, y2: number, x: number, t: string, xa: number) => { massV(s, y1, y2, x, t, xa); zahlGross(s); };

/** Winkelbogen um (x,y) von w0 nach w1 (Grad, mathematisch) mit Masspfeilen. */
function bogen(s: S, x: number, y: number, r: number, w0: number, w1: number, pfeile = true) {
  const P = (w: number): Pt => [x + r * Math.cos(w * GRAD), y - r * Math.sin(w * GRAD)];
  const [a, b] = [P(w0), P(w1)];
  pfad(s, `M${n1(a[0])},${n1(a[1])} A${n1(r)},${n1(r)} 0 ${Math.abs(w1 - w0) > 180 ? 1 : 0} ${w1 > w0 ? 0 : 1} ${n1(b[0])},${n1(b[1])}`,
    { 'stroke-width': 1, ...(pfeile ? { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') } : {}) });
}

/** Mass parallel zur Strecke p–q, um off nach der Normalen (nx, ny) verschoben. Text aussen, von unten oder rechts lesbar. */
function massSchraeg(s: S, p: Pt, q: Pt, nx: number, ny: number, off: number, t: string, verl = false) {
  const v = (a: Pt, o: number): Pt => [a[0] + nx * o, a[1] + ny * o];
  for (const a of [p, q]) { const [i, k] = [v(a, 2), v(a, off + 6)]; line(s, i[0], i[1], k[0], k[1]); }
  const [a, b] = [v(p, off), v(q, off)];
  line(s, a[0], a[1], b[0], b[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  let w = Math.atan2(b[1] - a[1], b[0] - a[0]) / GRAD;
  if (w > 90) w -= 180;
  if (w <= -90) w += 180;
  // Text liegt immer über der Masslinie (in Leserichtung)
  const ux = Math.sin(w * GRAD), uy = -Math.cos(w * GRAD);
  let m: Pt = [(a[0] + b[0]) / 2 + ux * 6, (a[1] + b[1]) / 2 + uy * 6];
  if (verl) {
    // Platzmangel: Zahl in der Verlängerung der Masslinie, hinter q
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = (12 + t.replace('_', '').length * 4.6) / L;
    m = [b[0] + (b[0] - a[0]) * e - ux * 6, b[1] + (b[1] - a[1]) * e - uy * 6];
  }
  wort(s, m[0], m[1], t, { transform: `rotate(${n1(w)} ${n1(m[0])} ${n1(m[1])})` });
}

// ================================================================= Schnitte am Kegel
export type Kurve = 'kreis' | 'ellipse' | 'parabel' | 'hyperbel' | 'dreieck';
export const KURVE: Record<Kurve, string> = { kreis: 'Kreis', ellipse: 'Ellipse', parabel: 'Parabel', hyperbel: 'Hyperbel', dreieck: 'Dreieck' };
export interface Schnitt { art: Kurve; /** Winkel der Schnittebene zur Grundfläche */ w: number }
/** Radius der Grundfläche in den Bildern der Kegelschnitte. */
export const RK = 70;
export const hoeheVon = (basis: number) => RK * Math.tan(basis * GRAD);

/** Durchstosspunkt der Ebene: Punkt (u0, v0) in der Vorderansicht. Achse u = 0, Grundfläche v = 0. */
export function ebene(c: Schnitt, basis: number): { u0: number; v0: number } {
  const h = hoeheVon(basis);
  if (c.art === 'kreis') return { u0: 0, v0: 0.52 * h };
  if (c.art === 'ellipse') return { u0: 0, v0: 0.47 * h };
  if (c.art === 'parabel') return { u0: -20, v0: 0 };
  if (c.art === 'dreieck') return { u0: -h / Math.tan(c.w * GRAD), v0: 0 };
  return { u0: c.w === 90 ? -28 : -42, v0: 0 };
}

/**
 * Wahre Schnittfläche, punktweise gerechnet: t = Weg in der Ebene ab der unteren Kante, b = halbe Breite.
 * Ein Punkt der Ebene liegt auf dem Kegel, wenn u² + b² = r(v)².
 */
export function wahreFlaeche(c: Schnitt, basis: number, n = 400): { t: number; b: number; u: number; v: number }[] {
  const h = hoeheVon(basis), { u0, v0 } = ebene(c, basis), k = Math.cos(c.w * GRAD), q = Math.sin(c.w * GRAD);
  const r = (v: number) => RK * (1 - v / h);
  const drin = (t: number) => { const u = u0 + t * k, v = v0 + t * q; return v >= -1e-9 && v <= h + 1e-9 && r(v) >= Math.abs(u) - 1e-9; };
  // Grenze zwischen drin und draussen durch Halbieren
  const grenze = (t0: number, richtung: number) => {
    let a = t0, b = t0 + richtung * 400;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (drin(m)) a = m; else b = m; }
    return a;
  };
  const t1 = v0 > 0 ? grenze(0, -1) : 0;
  const t2 = c.art === 'dreieck' ? h / q : grenze(t1 + 1e-6, 1);
  return [...Array(n + 1)].map((_, i) => {
    // an den Enden dichter, damit die Scheitel rund sind
    const t = t1 + ((t2 - t1) * (1 - Math.cos((Math.PI * i) / n))) / 2, u = u0 + t * k, v = v0 + t * q;
    return { t: t - t1, b: Math.sqrt(Math.max(0, r(v) ** 2 - u ** 2)), u, v };
  });
}

/** Drei gleiche Kegel A, B, C mit Schnittebene. loes: darunter die wahre Schnittfläche. */
export function kegelschnitte(cs: Schnitt[], basis: number, o: { loes?: boolean } = {}): S {
  const h = hoeheVon(basis), oben = 58, yB = oben + h;
  const s = blatt(o.loes ? yB + 236 : yB + 34, o.loes ? 'Kegelschnitte mit wahrer Schnittfläche' : 'Drei Kegel mit Schnittebene in der Vorderansicht');
  cs.forEach((c, i) => {
    const x = 104 + i * 210, P = (u: number, v: number): Pt => [x + u, yB - v];
    wort(s, x - 78, 26, 'ABC'[i], { 'font-size': 22, 'font-weight': 700 });
    pfad(s, weg([P(-RK, 0), P(0, h), P(RK, 0)], true));
    mittellinie(s, x, yB + 10, x, oben - 12);
    // Neigung der Mantellinie, rechts aussen
    bogen(s, x + RK, yB, 24, 180, 180 - basis, false);
    wort(s, x + RK - 2, yB - 34, `${basis}°`, { 'text-anchor': 'start' });
    // Schnittebene
    const f = wahreFlaeche(c, basis), a = f[0], b = f[f.length - 1], k = Math.cos(c.w * GRAD), q = Math.sin(c.w * GRAD);
    const vor = c.art === 'ellipse' ? 34 : 18, nach = c.art === 'dreieck' ? 16 : 22;
    const [p1, p2] = [P(a.u - vor * k, a.v - vor * q), P(b.u + nach * k, b.v + nach * q)];
    // Strich-Punktlinie breit, beginnt und endet mit einem Strich
    line(s, p1[0], p1[1], p2[0], p2[1], { stroke: BL, 'stroke-width': 2.4, 'stroke-dasharray': strichpunkt(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), { d: 1.4 }) });
    if (c.art === 'kreis') wort(s, p1[0] - 4, p1[1] - 8, '0°');
    else if (c.art === 'ellipse') {
      line(s, p1[0], p1[1], p1[0] + 34, p1[1]);
      bogen(s, p1[0], p1[1], 26, 0, c.w, false);
      wort(s, p1[0] + 4, p1[1] - 18, `${c.w}°`);
    } else {
      const [ex, ey] = P(a.u, 0);
      bogen(s, ex, ey, 24, 0, c.w, false);
      wort(s, ex + 30, ey - 7, `${c.w}°`, { 'text-anchor': 'start', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' }); // Mittellinie hinter der Zahl unterbrochen
    }
    if (o.loes) {
      const L = b.t, yu = yB + 196, y0 = yu - (166 - L) / 2;
      pfad(s, weg([...f.map((p): Pt => [x - p.b, y0 - p.t]), ...[...f].reverse().map((p): Pt => [x + p.b, y0 - p.t])], true), { fill: HELL });
      mittellinie(s, x, y0 + 10, x, y0 - L - 10);
      wort(s, x, yB + 226, KURVE[c.art], { 'font-weight': 700 });
    }
  });
  return s;
}

// ================================================================= Kegel und Abwicklung
interface Sektor { cx: number; cy: number; Ra: number; Ri: number; a: number }
/** Punkt auf dem Sektor: w = Winkel ab der linken Kante (Grad). Der Sektor steht symmetrisch, S oben. */
const sp = (k: Sektor, r: number, w: number): Pt => {
  const g = (270 - k.a / 2 + w) * GRAD;
  return [k.cx + r * Math.cos(g), k.cy - r * Math.sin(g)];
};
function sektorWeg(k: Sektor, w0 = 0, w1 = k.a): string {
  const g = w1 - w0 > 180 ? 1 : 0, P = (r: number, w: number) => sp(k, r, w).map(n1).join(',');
  const aussen = `M${P(k.Ra, w0)} A${n1(k.Ra)},${n1(k.Ra)} 0 ${g} 0 ${P(k.Ra, w1)}`;
  return k.Ri > 0 ? `${aussen} L${P(k.Ri, w1)} A${n1(k.Ri)},${n1(k.Ri)} 0 ${g} 1 ${P(k.Ri, w0)} Z` : `${aussen} L${n1(k.cx)},${n1(k.cy)} Z`;
}
const halbeBreite = (Ra: number, a: number) => (a >= 180 ? Ra : Ra * Math.sin((a / 2) * GRAD));
const ueberS = (Ra: number, a: number) => (a > 180 ? -Ra * Math.cos((a / 2) * GRAD) : 0);
/** Mass aussen an der linken (0) oder rechten (1) Kante des Sektors, von S bis r. */
function kantenMass(s: S, k: Sektor, seite: 0 | 1, r: number, t: string, off = 24, verl = false) {
  const w = seite ? k.a : 0, q = sp(k, r, w), n = sp(k, 1, w + (seite ? 90 : -90));
  massSchraeg(s, [k.cx, k.cy], q, n[0] - k.cx, n[1] - k.cy, off, t, verl);
}
function winkelMass(s: S, k: Sektor, r: number, t: string, a = k.a) {
  bogen(s, k.cx, k.cy, r, 270 - k.a / 2, 270 - k.a / 2 + a);
  const m = sp(k, r + 20 + 14 * Math.abs(Math.sin((a - k.a) / 2 * GRAD)), a / 2);
  wort(s, m[0], m[1] + 6, t);
}

/** Vorderansicht Kegel (d = 0) oder Kegelstumpf mit gedachter Spitze S. Gibt nichts zurück, y = Grundlinie. */
function vorder(s: S, x: number, y: number, m: number, D: number, d: number, h: number, H: number, dAussen?: string) {
  const R = (D / 2) * m, r = (d / 2) * m;
  pfad(s, weg(d > 0 ? [[x - R, y], [x - r, y - h * m], [x + r, y - h * m], [x + R, y]] : [[x - R, y], [x, y - H * m], [x + R, y]], true), { fill: HELL });
  if (d > 0) {
    linie(s, '05.1', x - r, y - h * m, x, y - H * m, { punktMin: 2 });
    linie(s, '05.1', x + r, y - h * m, x, y - H * m, { punktMin: 2 });
  }
  mittellinie(s, x, y + 10, x, y - H * m - 10);
  wort(s, x + 14, y - H * m - 4, 'S');
  mH(s, x - R, x + R, y + 38, `⌀${D}`, y);
  if (dAussen) {
    // kleiner Durchmesser: Masslinie rechts verlängert, Zahl aussen (Platzmangel)
    const yo = y - h * m;
    wort(s, x + r + 10, yo - 8, dAussen, { 'text-anchor': 'start' });
  }
  mV(s, y - (d > 0 ? h : H) * m, y, x - R - 22, `${d > 0 ? h : H}`, x - (d > 0 ? r : 0));
}

export interface Stumpf { D: number; d: number; h: number }
export const stumpf = (p: Stumpf) => {
  const H = (p.h * p.D) / (p.D - p.d), Ra = Math.hypot(H, p.D / 2), Ri = (Ra * p.d) / p.D;
  return { H, Ra, Ri, a: (360 * (p.D / 2)) / Ra };
};
/** Trichter (Kegelstumpf) und sein Zuschnitt, gleicher Massstab. */
export function trichter(p: Stumpf, t: { Ra: string; Ri: string; a: string }, titel = 'Kegelstumpf und Abwicklung'): S {
  const q = stumpf(p), B = halbeBreite(q.Ra, q.a), up = ueberS(q.Ra, q.a);
  const m = Math.min((640 - 60 - 60 - 34) / (p.D + 2 * B), 290 / (q.Ra + up));
  const oben = 62, hoch = Math.max(q.H * m + 50, (q.Ra + up) * m + 6);
  const s = blatt(oben + hoch + 16, titel);
  const frei = 640 - 128 - (p.D + 2 * B) * m; // Rest auf die Lücken verteilen
  vorder(s, 54 + frei / 3 + (p.D / 2) * m, oben + q.H * m, m, p.D, p.d, p.h, q.H, `⌀${p.d}`);
  const k: Sektor = { cx: 610 - frei / 3 - B * m, cy: oben + up * m, Ra: q.Ra * m, Ri: q.Ri * m, a: q.a };
  pfad(s, sektorWeg(k), { fill: HELL });
  for (const w of [0, k.a]) { const e = sp(k, k.Ri, w); linie(s, '05.1', k.cx, k.cy, e[0], e[1], { punktMin: 2 }); }
  s.append(el('circle', { cx: k.cx, cy: k.cy, r: 3, fill: C.INK }));
  kantenMass(s, k, 1, k.Ra, t.Ra, q.a > 170 ? 42 : 24);
  kantenMass(s, k, 0, k.Ri, t.Ri, 24, true);
  winkelMass(s, k, k.Ri + (k.Ra - k.Ri) * 0.35, t.a);
  return s;
}

/** Kegel und Zuschnitt mit falschem Winkel af. loes: richtiger Teil voll, Überschuss violett. */
export function zuschnitt(p: { d: number; h: number; hs: number }, a: number, af: number, loes = false): S {
  const B = halbeBreite(p.hs, af), up = ueberS(p.hs, af), m = Math.min((640 - 60 - 60 - 20) / (p.d + 2 * B), 270 / (p.hs + up));
  const oben = 52, hoch = Math.max(p.h * m + 50, (p.hs + up) * m + 6);
  const s = blatt(oben + hoch + 16, loes ? 'Richtiger Zuschnitt und Überschuss' : 'Kegel und Zuschnitt von Nino');
  const frei = 640 - 110 - (p.d + 2 * B) * m;
  vorder(s, 54 + frei / 3 + (p.d / 2) * m, oben + p.h * m, m, p.d, 0, p.h, p.h);
  const k: Sektor = { cx: 618 - frei / 3 - B * m, cy: oben + up * m, Ra: p.hs * m, Ri: 0, a: af };
  if (loes) {
    pfad(s, sektorWeg(k, a, af), { fill: '#efe8fa', stroke: C.R, 'stroke-dasharray': '7 5' });
    pfad(s, sektorWeg(k, 0, a), { fill: HELL });
    const z = sp(k, k.Ra * 0.68, (a + af) / 2);
    wort(s, z[0], z[1] + 6, 'zu viel', { fill: C.R, 'font-weight': 700 });
    winkelMass(s, k, k.Ra * 0.42, `${+a.toFixed(1)}°`.replace('.', ','), a);
  } else {
    pfad(s, sektorWeg(k), { fill: HELL });
    winkelMass(s, k, k.Ra * 0.42, `${+af.toFixed(1)}°`.replace('.', ','));
  }
  s.append(el('circle', { cx: k.cx, cy: k.cy, r: 3, fill: C.INK }));
  kantenMass(s, k, 0, k.Ra, `${p.hs}`, 20);
  return s;
}

// ================================================================= Durchdringung: Rohrstutzen im Auslauftrichter
/** D/d = ⌀ oben/unten, h = Höhe, zc = Höhe der Rohrachse, a = Rohrradius, dz = Lage des Hilfsschnitts über der Rohrachse. */
export interface Stutzen { D: number; d: number; h: number; zc: number; a: number; dz: number }
export const rKegel = (p: Stutzen, z: number) => p.d / 2 + ((p.D - p.d) / 2) * (z / p.h);
/** Halbe Breite des Rechtecks im Rohr auf Höhe z. */
export const yRohr = (p: Stutzen, z: number) => Math.sqrt(Math.max(0, p.a ** 2 - (z - p.zc) ** 2));
/** Abstand des Durchdringungspunkts von der Trichterachse (in V). */
export const xPunkt = (p: Stutzen, z: number) => Math.sqrt(rKegel(p, z) ** 2 - yRohr(p, z) ** 2);

export function durchdringung(p: Stutzen, o: { loes?: boolean } = {}): S {
  const R = p.D / 2, lang = 22, zH = p.zc + p.dz;
  const m = (640 - 44 - 66 - 78) / (2 * p.D + lang);
  const xV = 44 + (lang + R) * m, xS = xV + R * m + 66 + R * m, oben = 62, yU = oben + p.h * m, Y = (z: number) => yU - z * m;
  const rH = rKegel(p, zH), yH = yRohr(p, zH), xH = xPunkt(p, zH);
  const yD = yU + 58 + rH * m;
  const s = blatt(o.loes ? yD + rH * m + 48 : yU + 52, o.loes ? 'Lösung: Durchdringungskurve mit Hilfsschnitt' : 'Trichter mit Rohrstutzen, Durchdringungskurve fehlt');
  const xL = xV - (R + lang) * m, z1 = p.zc + p.a, z5 = p.zc - p.a;
  // Vorderansicht: Trichterkontur, am Rohr unterbrochen
  pfad(s, weg([[xV - rKegel(p, z1) * m, Y(z1)], [xV - R * m, Y(p.h)], [xV + R * m, Y(p.h)], [xV + (p.d / 2) * m, Y(0)], [xV - (p.d / 2) * m, Y(0)], [xV - rKegel(p, z5) * m, Y(z5)]]));
  pfad(s, weg([[xV - rKegel(p, z1) * m, Y(z1)], [xL, Y(z1)], [xL, Y(z5)], [xV - rKegel(p, z5) * m, Y(z5)]]));
  mittellinie(s, xV, Y(p.h) - 10, xV, yU + 10);
  mittellinie(s, xL - 8, Y(p.zc), xV - rKegel(p, p.zc) * m + (o.loes ? 14 : 26), Y(p.zc));
  // Seitenansicht von links
  pfad(s, weg([[xS - R * m, Y(p.h)], [xS + R * m, Y(p.h)], [xS + (p.d / 2) * m, Y(0)], [xS - (p.d / 2) * m, Y(0)]], true));
  s.append(el('circle', { cx: n1(xS), cy: n1(Y(p.zc)), r: n1(p.a * m), fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, xS, Y(p.h) - 10, xS, yU + 10);
  mittellinie(s, xS - p.a * m - 8, Y(p.zc), xS + p.a * m + 8, Y(p.zc));
  // Hilfsschnitt in beiden Ansichten auf gleicher Höhe
  const xE = xS + R * m;
  line(s, xL - 8, Y(zH), xE, Y(zH), { stroke: BL, 'stroke-width': 1.4 });
  if (!o.loes) {
    mH(s, xV - R * m, xV + R * m, Y(p.h) - 28, `⌀${p.D}`, Y(p.h));
    mH(s, xV - (p.d / 2) * m, xV + (p.d / 2) * m, yU + 38, `⌀${p.d}`, yU);
    mV(s, Y(z1), Y(z5), xL - 16, `⌀${2 * p.a}`, xL);
    // Unterkante bis zu den Massen hinausziehen
    line(s, xV + (p.d / 2) * m + 2, yU, xV + R * m, yU);
    line(s, xS + (p.d / 2) * m + 2, yU, xE, yU);
    mV(s, Y(p.h), yU, xV + R * m + 32, `${p.h}`, xV + R * m);
    // Zahl in den grösseren freien Teil neben dem Hilfsschnitt
    const tz = s.lastElementChild!, ty = n1(p.h - zH > zH ? (Y(p.h) + Y(zH)) / 2 : (Y(zH) + yU) / 2);
    tz.setAttribute('y', String(ty));
    tz.setAttribute('transform', `rotate(-90 ${tz.getAttribute('x')} ${ty})`);
    mV(s, Y(p.zc), yU, xE + 28, `${p.zc}`, xS + p.a * m + 8);
    mV(s, Y(zH), yU, xE + 62, `${zH}`, xE);
    wort(s, xV - xPunkt(p, p.zc) * m - 1, Y(p.zc) + (p.dz > 0 ? 21 : -7), '?', { 'font-size': 22, 'font-weight': 700 });
    return s;
  }
  // Lösung: Kurve punktweise
  const kurve = [...Array(121)].map((_, i): Pt => { const z = z5 + (2 * p.a * i) / 120; return [xV - xPunkt(p, z) * m, Y(z)]; });
  pfad(s, weg(kurve), { stroke: BL, 'stroke-width': 2.6, 'data-kurve': 'v' });
  const pt = (x: number, y: number) => s.append(el('circle', { cx: n1(x), cy: n1(y), r: 4, fill: BL }));
  const dz = Math.abs(p.dz);
  [p.a, dz, 0, -dz, -p.a].forEach((q, i) => {
    const z = p.zc + q, x = xV - xPunkt(p, z) * m, y = Y(z), yr = yRohr(p, z) * m;
    pt(x, y);
    pt(xS + yr, y);
    if (yr > 0) pt(xS - yr, y);
    // Nummern: 1 über, 5 unter der Kurve, die mittleren rechts davon
    wort(s, x + 12, i === 0 ? y - 4 : i === 4 ? y + 16 : y + 6 + (i === 1 ? -3 : i === 3 ? 5 : 0), `${i + 1}`, { 'font-weight': 700, 'text-anchor': 'start', ...HALO });
  });
  // Hilfsschnitt von oben, genau unter V
  const xP = xV - xH * m;
  pfad(s, `${weg([[xP, yD - yH * m], [xL, yD - yH * m], [xL, yD + yH * m], [xP, yD + yH * m]])} A${n1(rH * m)},${n1(rH * m)} 0 1 0 ${n1(xP)},${n1(yD - yH * m)} Z`, { fill: HELL });
  // der Teil des Kreises im Rohr und die Kante dazwischen: gedacht, schmal
  pfad(s, `M${n1(xP)},${n1(yD - yH * m)} A${n1(rH * m)},${n1(rH * m)} 0 0 0 ${n1(xP)},${n1(yD + yH * m)}`, { 'stroke-width': 1, 'stroke-dasharray': '6 4' });
  mittellinie(s, xL - 8, yD, xV + rH * m + 10, yD);
  mittellinie(s, xV, yD - rH * m - 10, xV, yD + rH * m + 8);
  line(s, xP, Y(zH), xP, yD + yH * m, { stroke: BL, 'stroke-width': 1 });
  pt(xP, yD - yH * m); pt(xP, yD + yH * m);
  massH(s, xP, xV, yD + rH * m + 34, 'x', yD + yH * m, yD + rH * m + 2);
  zahlGross(s);
  mV(s, yD - yH * m, yD + yH * m, xL - 16, '2 · y', xL);
  const g = 40 * GRAD, ex = xV + rH * m * Math.cos(g), ey = yD - rH * m * Math.sin(g);
  line(s, xV, yD, ex, ey, { 'marker-end': ref(s, 'D') });
  wort(s, xV + rH * m * 0.62, yD - 8, 'r_K', { 'text-anchor': 'start' });
  // rechts daneben: das rechtwinklige Dreieck erklärt
  const tx = xS - R * m - 6;
  wort(s, tx, yD - 34, 'Hilfsschnitt von oben', { 'text-anchor': 'start', 'font-weight': 700 });
  wort(s, tx, yD - 8, 'Trichter: Kreis', { 'text-anchor': 'start', fill: C.INK });
  wort(s, tx, yD + 18, 'Rohr: Rechteck', { 'text-anchor': 'start', fill: C.INK });
  wort(s, tx, yD + 44, 'Ecke = gesuchter Punkt', { 'text-anchor': 'start', fill: C.INK });
  return s;
}
