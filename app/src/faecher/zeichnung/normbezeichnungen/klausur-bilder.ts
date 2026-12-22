// Bilder zur Probeklausur Normbezeichnungen (Stoff TopDesign Kap. 9). Eigene Teile und Masse.
// Referenz (Bildkatalog): K0051 (Sicherungsscheibe), K0058 (Zylinderstift), K0062 (Passfeder), K0125 (Kronenmutter), K0142 (Flansch).
import { C, blatt, el, strichpunkt, txt } from '../../../core/draw/svg';
import { massS, massW } from '../bemassung/bilder';

type S = SVGSVGElement;
const B = 2.5, N = 1.1, VERD = '8 4';
const lin = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, dash?: string) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
const pfad = (s: S, d: string, fill = 'none', w = B) => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
const kasten = (s: S, x1: number, y1: number, x2: number, y2: number, fill = '#fff', w = B) => pfad(s, `M${x1},${y1} L${x2},${y1} L${x2},${y2} L${x1},${y2} Z`, fill, w);
const kreis = (s: S, cx: number, cy: number, r: number, w = B, fill = '#fff') => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': w }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => lin(s, x1, y1, x2, y2, N, strichpunkt(Math.hypot(x2 - x1, y2 - y1)));
const buchstabe = (s: S, x: number, y: number, t: string) => txt(s, x, y, t, { 'font-size': 26, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
const hat = (s: S, id: string, w: number) => {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 12, height: 12, patternTransform: `rotate(${w})` },
    el('rect', { width: 12, height: 12, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 12, stroke: C.INK, 'stroke-width': 1.1 })));
  return `url(#${full})`;
};
/** Sechseck mit einer Ecke oben. */
const eck = (cx: number, cy: number, r: number) => [...Array(6)].map((_, i) => { const a = ((60 * i + 90) * Math.PI) / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
/** Positionsnummer mit Hinweislinie auf den Punkt (zx, zy). */
const pos = (s: S, x: number, y: number, n: number, zx: number, zy: number) => {
  lin(s, x, y, zx, zy, N); s.append(el('circle', { cx: zx, cy: zy, r: 3.5, fill: C.INK }));
  kreis(s, x, y, 16, 1.5); txt(s, x, y + 7, String(n), { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
};

/** Gefundene Sechskantschraube, Gewinde bis zum Kopf, mit Messwerten. */
export function fundSchraube(o: { d: string; k: string; ges: string; klasse: string }): S {
  const s = blatt(320, `Sechskantschraube mit Messwerten, Kennzeichnung ${o.klasse}`);
  const cy = 150, E = 74, xK = 265, xs = xK + 46, xE = 545, r = 33;
  s.append(el('polygon', { points: eck(105, cy, E), fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  kreis(s, 105, cy, E * 0.84, N, 'none');
  txt(s, 105, cy + 11, o.klasse, { 'font-size': 32, 'font-weight': 700, 'text-anchor': 'middle' });
  kasten(s, xK, cy - E, xs, cy + E); lin(s, xK, cy - E / 2, xs, cy - E / 2); lin(s, xK, cy + E / 2, xs, cy + E / 2);
  pfad(s, `M${xs},${cy - r} L${xE - 7},${cy - r} L${xE},${cy - r + 7} L${xE},${cy + r - 7} L${xE - 7},${cy + r} L${xs},${cy + r}`, '#fff');
  lin(s, xE - 7, cy - r, xE - 7, cy + r);
  lin(s, xs + 6, cy - r + 7, xE, cy - r + 7, N); lin(s, xs + 6, cy + r - 7, xE, cy + r - 7, N); lin(s, xs + 6, cy - r, xs + 6, cy + r);
  achse(s, xK - 18, cy, xE + 18, cy);
  massW(s, xK, xs, 40, o.k, cy - E); massW(s, xK, xE, 285, o.ges, cy + E, cy + r);
  massS(s, cy - r, cy + r, 600, o.d, xE - 7);
  return s;
}

export type Teil = 'stift' | 'gew' | 'scheibe' | 'spann' | 'kerb';
/** Drei Normteile untereinander, Buchstaben A, B, C. */
export function normteile(reihe: Teil[]): S {
  const h = 128, s = blatt(reihe.length * h + 12, 'Drei Normteile');
  reihe.forEach((t, i) => {
    const y = 68 + i * h;
    buchstabe(s, 44, y + 9, 'ABC'[i]);
    if (t === 'stift') { // zwei Gewindeenden, glatter Schaft dazwischen
      const a = 130, b = 510, r = 22;
      pfad(s, `M${a + 6},${y - r} L${b - 6},${y - r} L${b},${y - r + 6} L${b},${y + r - 6} L${b - 6},${y + r} L${a + 6},${y + r} L${a},${y + r - 6} L${a},${y - r + 6} Z`, '#fff');
      for (const [x1, x2] of [[a, a + 90], [b - 170, b]]) { lin(s, x1, y - r + 6, x2, y - r + 6, N); lin(s, x1, y + r - 6, x2, y + r - 6, N); }
      for (const x of [a + 6, a + 90, b - 170, b - 6]) lin(s, x, y - r, x, y + r);
      achse(s, a - 18, y, b + 18, y);
    }
    if (t === 'gew') { // Gewinde auf der ganzen Länge, Innensechskant links, Kegelkuppe rechts
      const a = 200, b = 400, r = 34;
      pfad(s, `M${a + 8},${y - r} L${b - 10},${y - r} L${b},${y - r + 10} L${b},${y + r - 10} L${b - 10},${y + r} L${a + 8},${y + r} L${a},${y + r - 8} L${a},${y - r + 8} Z`, '#fff');
      lin(s, a + 8, y - r, a + 8, y + r); lin(s, b - 10, y - r, b - 10, y + r);
      for (const v of [-1, 1]) { lin(s, a, y + v * (r - 8), b - 2, y + v * (r - 8), N); lin(s, a, y + v * 16, a + 60, y + v * 16, 1.4, VERD); lin(s, a + 60, y + v * 16, a + 70, y, 1.4); }
      lin(s, a + 60, y - 16, a + 60, y + 16, 1.4, VERD);
      kreis(s, 500, y, r); kreis(s, 500, y, r - 8, N, 'none');
      s.append(el('polygon', { points: eck(500, y, 18), fill: '#e3e7ed', stroke: C.INK, 'stroke-width': B }));
      achse(s, a - 18, y, b + 18, y); achse(s, 500 - r - 14, y, 500 + r + 14, y); achse(s, 500, y - r - 14, 500, y + r + 14);
    }
    if (t === 'scheibe') { // offene Scheibe mit drei Auflagen, daneben die dünne Seitenansicht
      const cx = 250, R = 50, P = (r: number, g: number) => { const w = (g * Math.PI) / 180; return `${(cx + r * Math.cos(w)).toFixed(1)},${(y + r * Math.sin(w)).toFixed(1)}`; };
      const a = (r: number, g: number, gross = 0, sw = 1) => `A${r},${r} 0 ${gross} ${sw} ${P(r, g)}`;
      pfad(s, `M${P(R, 122)} ${a(R, 58, 1)} L${P(20, 40)} ${a(20, 12, 0, 0)} L${P(33, 6)} ${a(33, -66, 0, 0)} L${P(20, -72)} ${a(20, -108, 0, 0)} L${P(33, -114)} ${a(33, -186, 0, 0)} L${P(20, -192)} ${a(20, -220, 0, 0)} Z`, '#eef2f7');
      achse(s, cx - R - 14, y, cx + R + 14, y); achse(s, cx, y - R - 8, cx, y + R + 8);
      kasten(s, 420, y - R, 428, y + R - 8, '#eef2f7'); achse(s, 404, y, 444, y);
    }
    if (t === 'spann') { // kegelige Scheibe im Schnitt, daneben von oben
      const cx = 220, h1 = hat(s, 'sp', 45);
      for (const v of [-1, 1]) pfad(s, `M${cx + v * 38},${y - 24} L${cx + v * 96},${y + 2} L${cx + v * 92},${y + 20} L${cx + v * 34},${y - 6} Z`, h1);
      lin(s, cx - 38, y - 24, cx + 38, y - 24); lin(s, cx - 34, y - 6, cx + 34, y - 6);
      achse(s, cx, y - 46, cx, y + 38);
      kreis(s, 470, y, 50); kreis(s, 470, y, 20); achse(s, 408, y, 532, y); achse(s, 470, y - 58, 470, y + 58);
    }
    if (t === 'kerb') { // Kerben auf der ganzen Länge, nach rechts breiter
      const a = 210, b = 520, r = 24;
      pfad(s, `M${a + 8},${y - r} L${b - 8},${y - r} Q${b + 6},${y} ${b - 8},${y + r} L${a + 8},${y + r} Q${a - 6},${y} ${a + 8},${y - r} Z`, '#fff');
      lin(s, a + 8, y - r, a + 8, y + r); lin(s, b - 8, y - r, b - 8, y + r);
      achse(s, a - 16, y, b + 20, y);
      pfad(s, `M${a + 12},${y} L${b - 8},${y - 6} L${b - 8},${y + 6} Z`, '#5a6673', N);
      const cx = 135; kreis(s, cx, y, r + 4);
      for (const g of [0, 120, 240]) { const w = (g * Math.PI) / 180, c = Math.cos(w), q = Math.sin(w), R = r + 4; pfad(s, `M${cx + R * c - 6 * q},${y + R * q + 6 * c} L${cx + (R - 11) * c},${y + (R - 11) * q} L${cx + R * c + 6 * q},${y + R * q - 6 * c}`, '#fff', 2); }
      achse(s, cx - 42, y, cx + 42, y); achse(s, cx, y - 42, cx, y + 42);
    }
  });
  return s;
}

/** Rolle auf einem Zapfen mit Sicherungsscheibe. Rolle geschnitten, Welle in der Ansicht. */
export function zapfen(o: { d1: number; d2: number; d3: number; lab: [string, string, string] }): S {
  const s = blatt(370, 'Rolle auf einem Zapfen, gehalten von einer Sicherungsscheibe');
  const cy = 180, k = 78 / o.d3, r1 = o.d1 * k, r2 = o.d2 * k, r3 = o.d3 * k, xE = 190, xn = 226, xs = 240, xr = 410, xb = 560, R = r1 + 34;
  const h = hat(s, 'zr', 45);
  for (const v of [-1, 1]) kasten(s, xs, cy + v * r1, xr, cy + v * 132, h);
  // Zapfen mit Nut und Bund, an jedem Absatz eine durchgehende Kante
  pfad(s, `M${xE + 7},${cy - r1} L${xn},${cy - r1} L${xn},${cy - r2} L${xs},${cy - r2} L${xs},${cy - r1} L${xr},${cy - r1} L${xr},${cy - R} L${xb},${cy - R} C${xb - 12},${cy - R / 2} ${xb + 12},${cy + R / 2} ${xb},${cy + R} L${xr},${cy + R} L${xr},${cy + r1} L${xs},${cy + r1} L${xs},${cy + r2} L${xn},${cy + r2} L${xn},${cy + r1} L${xE + 7},${cy + r1} L${xE},${cy + r1 - 7} L${xE},${cy - r1 + 7} Z`, '#fff');
  for (const [x, r] of [[xE + 7, r1], [xn, r1], [xs, r1], [xr, R]]) lin(s, x, cy - r, x, cy + r);
  // Scheibe: nur eine Seite getönt
  kasten(s, xn + 1, cy - r3, xs, cy - r2, C.INK, 1.5); kasten(s, xn + 1, cy + r2, xs, cy + r3, '#fff', 2);
  achse(s, xE - 20, cy, xb + 20, cy);
  massS(s, cy - r1, cy + r1, 148, o.lab[0], xE + 7); massS(s, cy - r2, cy + r2, 100, o.lab[1], xn); massS(s, cy - r3, cy + r3, 52, o.lab[2], xn);
  txt(s, 325, 340, 'Rolle', { 'font-size': 20, 'text-anchor': 'middle' }); txt(s, 485, 340, 'Welle', { 'font-size': 20, 'text-anchor': 'middle' });
  return s;
}

/** A: Zylinderschraube mit kegeliger Scheibe. B: Kronenmutter mit Splint. */
export function sicherungen(): S {
  const s = blatt(330, 'Zwei gesicherte Schraubenverbindungen A und B');
  const h1 = hat(s, 'su', 45), h2 = hat(s, 'sv', -45);
  { // A
    const x = 165, r = 22, y0 = 150;
    for (const v of [-1, 1]) kasten(s, x + v * 26, y0, x + v * 125, 205, h1);
    pfad(s, `M${x - 125},205 L${x - r},205 L${x - r},300 L${x + r},300 L${x + r},205 L${x + 125},205 L${x + 125},310 L${x - 125},310 Z`, h2);
    lin(s, x - 26, 205, x + 26, 205);
    kasten(s, x - r, 122, x + r, 285); lin(s, x - r + 6, 185, x - r + 6, 285, N); lin(s, x + r - 6, 185, x + r - 6, 285, N); lin(s, x - r, 185, x + r, 185);
    for (const v of [-1, 1]) lin(s, x + v * (r - 6), 285, x + v * (r - 6), 300);
    pfad(s, `M${x - 62},${y0} L${x - 62},${y0 - 9} L${x - 34},${y0 - 24} L${x + 34},${y0 - 24} L${x + 62},${y0 - 9} L${x + 62},${y0} Z`, '#fff');
    kasten(s, x - 36, 82, x + 36, y0 - 24);
    for (const v of [-1, 1]) lin(s, x + v * 15, 82, x + v * 15, 104, 1.4, '6 3'); lin(s, x - 15, 104, x + 15, 104, 1.4, '6 3');
    achse(s, x, 62, x, 322); buchstabe(s, 50, 90, 'A');
  }
  { // B
    const x = 475, r = 22, y0 = 180, yk = 112;
    for (const v of [-1, 1]) kasten(s, x + v * 26, y0, x + v * 125, 260, h1);
    lin(s, x - 26, 260, x + 26, 260);
    kasten(s, x - 56, 260, x + 56, 288); // Schraubenkopf
    kasten(s, x - r, y0, x + r, 260);
    kasten(s, x - 52, yk + 32, x + 52, y0); lin(s, x, yk + 32, x, y0); // Sechskant, zwei Flächen
    pfad(s, `M${x - r},${yk} L${x - r},84 L${x - r + 6},78 L${x + r - 6},78 L${x + r},84 L${x + r},${yk + 32} L${x - r},${yk + 32} Z`, '#fff'); lin(s, x - r, 84, x + r, 84);
    lin(s, x - r + 6, 84, x - r + 6, yk + 32, N); lin(s, x + r - 6, 84, x + r - 6, yk + 32, N);
    // Krone mit Schlitzen, dahinter der Splint
    for (const v of [-1, 1]) { kasten(s, x + v * 30, yk, x + v * 48, yk + 32); }
    kasten(s, x - 12, yk, x + 12, yk + 32);
    lin(s, x - 48, yk + 32, x + 48, yk + 32);
    const ys = yk + 18;
    s.append(el('ellipse', { cx: x - 68, cy: ys, rx: 17, ry: 11, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    s.append(el('ellipse', { cx: x - 68, cy: ys, rx: 9, ry: 4.5, fill: '#fff', stroke: C.INK, 'stroke-width': N }));
    for (const v of [-1, 1]) kasten(s, x + (v < 0 ? -30 : 12), ys - 5, x + (v < 0 ? -12 : 30), ys + 5, '#cfd6e0', 1.6);
    pfad(s, `M${x + 48},${ys - 5} L${x + 60},${ys - 5} L${x + 76},${ys - 22} L${x + 82},${ys - 17} L${x + 64},${ys} L${x + 82},${ys + 17} L${x + 76},${ys + 22} L${x + 60},${ys + 5} L${x + 48},${ys + 5}`, '#cfd6e0', 1.8);
    achse(s, x, 62, x, 302); buchstabe(s, 370, 90, 'B');
  }
  return s;
}

/** Zylinderstift in einer durchgehenden Bohrung, oben bündig. l eintragen = Lösung. */
export function stiftBohrung(p: { d: number; t1: number; t2: number; l: number }, loes?: string): S {
  const s = blatt(330, 'Zylinderstift in zwei Platten, oben bündig');
  const k = 235 / (p.t1 + p.t2), y0 = 45, y1 = y0 + p.t1 * k, y2 = y1 + p.t2 * k, x = 310, r = (p.d * k) / 2, yE = y0 + p.l * k;
  const h1 = hat(s, 'pa', 45), h2 = hat(s, 'pb', -45);
  for (const v of [-1, 1]) { kasten(s, x + v * r, y0, x + v * 170, y1, h1); kasten(s, x + v * r, y1, x + v * 170, y2, h2); }
  lin(s, x - r, y2, x + r, y2);
  pfad(s, `M${x - r},${y0 + 5} L${x - r + 5},${y0} L${x + r - 5},${y0} L${x + r},${y0 + 5} L${x + r},${yE - 5} L${x + r - 5},${yE} L${x - r + 5},${yE} L${x - r},${yE - 5} Z`, '#fff');
  lin(s, x - r, y0 + 5, x + r, y0 + 5); lin(s, x - r, yE - 5, x + r, yE - 5);
  achse(s, x, y0 - 20, x, y2 + 22);
  massS(s, y0, y1, 100, String(p.t1), x - 170); massS(s, y1, y2, 100, String(p.t2), x - 170);
  massS(s, y0, yE, 540, loes ?? 'l', x + r);
  return s;
}

/** Passfeder in zwei Ansichten: von vorne (l, h) und von oben (b, runde Enden). */
export function feder(p: { b: number; h: number; l: number }): S {
  const k = Math.min(380 / p.l, 9), L = p.l * k, H = p.h * k, W = p.b * k, x1 = 300 - L / 2, x2 = x1 + L, r = W / 2, ya = 80, yb = ya + H + 50;
  const s = blatt(yb + W + 30, 'Passfeder von vorne und von oben');
  kasten(s, x1, ya, x2, ya + H);
  pfad(s, `M${x1 + r},${yb} L${x2 - r},${yb} A${r},${r} 0 0 1 ${x2 - r},${yb + W} L${x1 + r},${yb + W} A${r},${r} 0 0 1 ${x1 + r},${yb} Z`, '#fff');
  achse(s, x1 - 16, yb + r, x2 + 16, yb + r);
  massW(s, x1, x2, 42, String(p.l), ya); massS(s, ya, ya + H, x2 + 56, String(p.h), x2); massS(s, yb, yb + W, x2 + 56, String(p.b), x2 - r);
  return s;
}

export interface Flansch { t: number; s: number; e: number; k: number; m: number; h: number; d: number; d2: number; dh: number; l: number }
/** Verschraubter Flansch im Schnitt mit Positionsnummern. Scheibe auf beiden Seiten. */
export function flansch(p: Flansch): S {
  const s = blatt(400, 'Verschraubter Flansch mit Schraube, Scheiben und Mutter');
  const q = 118 / p.e, cy = 195, r = (p.d * q) / 2, rl = (p.dh * q) / 2, E = 59, xm = 300, T = p.t * q, H = p.h * q, a = xm - T, b = xm + T;
  const h1 = hat(s, 'fa', 45), h2 = hat(s, 'fb', -45);
  for (const [x1, x2, f] of [[a, xm, h1], [xm, b, h2]] as [number, number, string][]) { kasten(s, x1, 75, x2, cy - rl, f); kasten(s, x1, cy + rl, x2, 315, f); }
  for (const x of [a, xm, b]) lin(s, x, cy - rl, x, cy + rl);
  // Schraube in der Ansicht, Gewinde bis zum Kopf
  const x0 = a - H, xE = x0 + p.l * q;
  pfad(s, `M${x0},${cy - r} L${xE - 6},${cy - r} L${xE},${cy - r + 6} L${xE},${cy + r - 6} L${xE - 6},${cy + r} L${x0},${cy + r} Z`, '#fff'); lin(s, xE - 6, cy - r, xE - 6, cy + r);
  for (const v of [-1, 1]) lin(s, x0, cy + v * (r - 6), xE, cy + v * (r - 6), N);
  const R = (p.d2 * q) / 2;
  kasten(s, x0, cy - R, a, cy + R); kasten(s, b, cy - R, b + H, cy + R);
  for (const [x1, x2] of [[x0 - p.k * q, x0], [b + H, b + H + p.m * q]]) { kasten(s, x1, cy - E, x2, cy + E); lin(s, x1, cy - E / 2, x2, cy - E / 2); lin(s, x1, cy + E / 2, x2, cy + E / 2); }
  achse(s, x0 - p.k * q - 20, cy, xE + 20, cy);
  massW(s, a, xm, 362, String(p.t), 315); massW(s, xm, b, 362, String(p.t), 315);
  pos(s, xm - 40, 28, 1, a + T / 2, 100); pos(s, xm + 40, 28, 2, b - T / 2, 100);
  pos(s, 70, 70, 3, x0 - (p.k * q) / 2, cy - E * 0.75); pos(s, 70, 320, 4, x0 + H / 2, cy + R - 6); pos(s, 560, 70, 5, b + H + (p.m * q) / 2, cy - E * 0.75);
  return s;
}
