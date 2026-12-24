// Bilder zu den Getriebe-Aufgaben nach Machine World 4.6. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Blau = Längen und Verstellwege, orange = Drehzahl und Geschwindigkeit, magenta = Kräfte, braun = Reibbelag.
import { C, blatt, drehsinn, el, geschw, kraft, line, massH, mittellinie, ref, scheibe, txt, strichpunkt } from '../../../../core/draw/svg';
import { gehaeuse, lagerX, radSchnitt, welleBalken } from '../../../../core/draw/getriebe';
import { fmt } from '../../../../core/zahl';
import { kranz } from '../../zahnrad/bilder';
import { reihe } from '../../uebersetzung/bilder';
import { getriebe } from '../bilder';

type S = SVGSVGElement;
type G = S | SVGGElement;
type P = [number, number];
const FS = 21, PI = Math.PI;
const TEIL = '#cfd6de', TEIL2 = '#e6ebf1', BELAG = '#b07a45', MOTOR = '#cfe3c8', MOTOR_R = '#4c7a3f', OEL = '#f6c48a';
const ROEM = ['I', 'II', 'III', 'IV', 'V', 'VI'];

const t = (s: S, x: number, y: number, w: string, o: Record<string, string | number> = {}) => txt(s, x, y, w, { 'font-size': FS, ...o });
const hof = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' };
const poly = (s: G, p: P[], fill: string, stroke: string = C.INK, sw = 1.5) =>
  s.append(el('polygon', { points: p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
const kasten = (s: G, x1: number, x2: number, y1: number, y2: number, fill: string, stroke: string = C.INK) => poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, stroke);
const kreis = (s: G, cx: number, cy: number, r: number, fill: string, a: Record<string, string | number> = {}) => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': 1.5, ...a }));
const pfad = (s: G, d: string, fill: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', ...a }));
/** Blauer Verstellpfeil in beide Richtungen, Mitte (x, y), Winkel in Grad. */
function verstell(s: S, x: number, y: number, w = 0, len = 34) {
  const c = Math.cos((w * PI) / 180) * len, n = Math.sin((w * PI) / 180) * len;
  for (const k of [-1, 1]) line(s, x, y, x + k * c, y + k * n, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
}
/** Gestell oder Führung: schraffierter Klotz. */
const gestell = (s: S, x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, fill: ref(s, 'hat'), stroke: '#555', 'stroke-width': 1 }));

// ---------- Getriebeplan und Drehzahlbild ----------
/** Stufe = Radpaare [treibend, getrieben]. */
export type Paare = [number, number][];

/** Getriebeplan mit drei Wellen und zwei Schieberadblöcken in Leerlaufstellung. */
export function planDrei(nA: number, st: [Paare, Paare]): S {
  const s = blatt(466, 'Getriebeplan mit drei Wellen');
  const A = 112, Y = [135, 247, 359], b = 15;
  const X = [[185, 221, 251, 287], [345, 381, 411, 447]]; // fest, Block, Block, fest
  gehaeuse(s, 149, 18, 495, 452);
  welleBalken(s, 70, 509, Y[0]); welleBalken(s, 135, 509, Y[1]); welleBalken(s, 135, 560, Y[2]);
  Y.forEach((y, i) => { lagerX(s, 149, y); lagerX(s, 495, y); t(s, 120, y + 32, ROEM[i], { 'text-anchor': 'middle', 'font-weight': 600 }); });
  let nr = 1;
  st.forEach((paare, k) => {
    const [x1, x2, x3, x4] = X[k], [p, q] = paare;
    const r = (z: number, g: [number, number]) => (A * z) / (g[0] + g[1]);
    const rad = (x: number, y: number, z: number, g: [number, number], n: number) => {
      radSchnitt(s, x, y, r(z, g), { mod: 4, b, fill: C.STAHL });
      t(s, x + 7, y, `z_${n} = ${z}`, { 'text-anchor': 'middle', transform: `rotate(-90 ${x + 7} ${y})` });
    };
    rad(x1, Y[k + 1], p[1], p, nr + 1); rad(x4, Y[k + 1], q[1], q, nr + 3);
    rad(x2, Y[k], p[0], p, nr); rad(x3, Y[k], q[0], q, nr + 2);
    const ym = Y[k] - Math.max(r(p[0], p), r(q[0], q)) - 4, xm = (x2 + x3) / 2;
    line(s, xm, ym, xm, ym - 14, { 'stroke-width': 2 });
    verstell(s, xm, ym - 18);
    kreis(s, xm, ym - 18, 5, '#fff');
    nr += 4;
  });
  geschw(s, 16, Y[0], 66, Y[0]);
  t(s, 4, Y[0] - 16, `n_a = ${nA}/min`, { fill: C.V, 'font-weight': 600 });
  geschw(s, 566, Y[2], 622, Y[2]);
  t(s, 632, Y[2] - 18, 'n_1 bis n_4', { fill: C.V, 'font-weight': 600, 'text-anchor': 'end' });
  return s;
}

const schritt = (max: number) => [10, 20, 25, 50, 100, 200, 250, 500, 1000].find((x) => max / x <= 6.5) ?? 2000;
const BILD_X = 530; // Breite der Drehzahlachse im Bild

/** Drehzahlbild: Wellen waagrecht, Drehzahl linear nach rechts. Eine Linie pro Radpaar. */
export function drehzahlbild(nA: number, st: Paare[], o: { werte?: boolean } = {}): S {
  const H = 150 + 100 * st.length, s = blatt(H, 'Drehzahlbild');
  const ebenen: number[][] = [[nA]];
  st.forEach((p, i) => ebenen.push([...new Set(ebenen[i].flatMap((n) => p.map(([a, b]) => +((n * a) / b).toFixed(4))))]));
  const max = Math.max(...ebenen.flat()), dn = schritt(max), innen = Math.max(...ebenen.slice(1, -1).flat(), 0);
  let ende = Math.ceil(max / dn - 1e-9) * dn;
  if (innen > 0.9 * ende) ende += dn; // sonst liegt die Zahl auf der Wellennummer
  const X = (n: number) => 34 + (n / ende) * BILD_X, Y = (i: number) => 60 + 100 * i;
  const yU = Y(st.length);
  for (let n = 0; n <= ende; n += dn) {
    line(s, X(n), 40, X(n), yU + 34, { stroke: '#b8c0ca' });
    t(s, X(n), yU + 56, String(n), { 'text-anchor': 'middle', fill: C.GRAU });
  }
  t(s, 632, yU + 82, 'Drehzahl n in 1/min', { 'text-anchor': 'end', fill: C.GRAU });
  ebenen.forEach((_, i) => { line(s, 22, Y(i), 590, Y(i), { 'stroke-width': 1.8 }); t(s, 612, Y(i) + 7, ROEM[i], { 'text-anchor': 'middle', 'font-weight': 600 }); });
  st.forEach((p, i) => ebenen[i].forEach((n) => p.forEach(([a, b]) => line(s, X(n), Y(i), X((n * a) / b), Y(i + 1), { stroke: C.V, 'stroke-width': 3 }))));
  ebenen.forEach((e, i) => e.forEach((n) => {
    kreis(s, X(n), Y(i), 6, C.V, { stroke: '#fff' });
    if (o.werte === false) return;
    const a = { fill: C.V, 'font-weight': 600, ...hof };
    if (i === 0) t(s, X(n), Y(0) - 14, `n_a = ${fmt(n)}`, { 'text-anchor': 'middle', ...a });
    else if (i === st.length) t(s, X(n), Y(i) + 25, fmt(n, 0), { 'text-anchor': 'middle', ...a });
    else t(s, X(n) + (n < nA ? -12 : 12), Y(i) - 10, fmt(n, 0), { 'text-anchor': n < nA ? 'end' : 'start', ...a });
  }));
  return s;
}

/** Getriebeplan ohne Zähnezahlen: pro Stufe 1 bis 3 Radpaare, Räderblock verschiebbar. */
export function planBloecke(stufen: number[]): S {
  const n = stufen.length, a = Math.min(100, 330 / n), b = 9, g = 21;
  const s = blatt(Math.round(a * n + 104 + 0.66 * a + 30), 'Getriebeplan mit Schieberadblöcken');
  const Y = (i: number) => 104 + a * i;
  const F: Record<number, number[]> = { 1: [0.42], 2: [0.38, 0.6], 3: [0.34, 0.62, 0.48] };
  const weite = (k: number) => (k === 3 ? 126 : k === 2 ? 42 : 0);
  const breit = stufen.reduce((x, k) => x + weite(k) + 2 * b, 0) + 38 * (n - 1);
  let x = 320 - breit / 2 + b;
  gehaeuse(s, 100, 12, 540, Y(n) + 0.66 * a + 18);
  for (let i = 0; i <= n; i++) {
    welleBalken(s, i === 0 ? 46 : 86, i === n ? 586 : 554, Y(i));
    lagerX(s, 100, Y(i)); lagerX(s, 540, Y(i));
    t(s, i === 0 ? 72 : 66, Y(i) + (i === 0 ? 34 : 7), ROEM[i], { 'text-anchor': 'middle', 'font-weight': 600 });
  }
  stufen.forEach((k, i) => {
    const G3 = k === 3 ? 63 : 42, f = F[k];
    if (k > 1) kasten(s, x - b, x + (k - 1) * g + b, Y(i) - 13, Y(i) + 13, '#9fb8d4', C.STAHLRAND);
    f.forEach((q, j) => {
      radSchnitt(s, x + j * G3, Y(i + 1), a * (1 - q), { mod: 3.5, b, fill: C.STAHL });
      radSchnitt(s, x + j * g, Y(i), a * q, { mod: 3.5, b, fill: k > 1 ? '#d6e6f7' : C.STAHL });
    });
    if (k > 1) verstell(s, x + ((k - 1) * g) / 2, Y(i) - a * Math.max(...f) - 13, 0, 30);
    x += weite(k) + 2 * b + 38;
  });
  geschw(s, 10, Y(0), 44, Y(0)); geschw(s, 590, Y(n), 632, Y(n));
  t(s, 4, Y(0) - 20, 'Antrieb', { fill: C.V, 'font-weight': 600 });
  t(s, 636, Y(n) - 20, 'Abtrieb', { fill: C.V, 'font-weight': 600, 'text-anchor': 'end' });
  return s;
}

/** Drehzahlbild ohne Zahlen: gleichmässig gestufte Drehzahlen. */
export function drehzahlStufen(stufen: number[]): S {
  const n = stufen.length, total = stufen.reduce((x, k) => x * k, 1), dy = Math.min(90, 300 / n), s = blatt(Math.round(dy * n + 110), 'Drehzahlbild mit allen Drehzahlen');
  const X = (u: number) => 270 + (u * 440) / (total - 1), Y = (i: number) => 40 + dy * i;
  for (let i = 0; i <= n; i++) { line(s, 30, Y(i), 510, Y(i), { 'stroke-width': 1.6 }); t(s, 14, Y(i) + 7, ROEM[i], { 'text-anchor': 'middle', 'font-weight': 600 }); }
  let e = [0], weite = 1;
  stufen.forEach((k, i) => {
    const d = [...Array(k).keys()].map((j) => (j - (k - 1) / 2) * weite);
    const neu = e.flatMap((u) => d.map((w) => u + w));
    e.forEach((u) => d.forEach((w) => line(s, X(u), Y(i), X(u + w), Y(i + 1), { stroke: C.V, 'stroke-width': 2 })));
    e.forEach((u) => kreis(s, X(u), Y(i), 5, C.V, { stroke: '#fff' }));
    t(s, 525, Y(i) + dy / 2 + 7, `${k} ${k === 1 ? 'Paar' : 'Paare'}`, {});
    e = neu; weite *= k;
  });
  e.forEach((u) => kreis(s, X(u), Y(n), 5, C.V, { stroke: '#fff' }));
  t(s, 270, Y(n) + 42, `${stufen.join(' · ')} = ${total} Drehzahlen`, { 'text-anchor': 'middle', fill: C.V, 'font-weight': 600 });
  return s;
}

// ---------- Ungleichförmig ----------
/**
 * Malteserkreuz mit z Schlitzen. Zapfenkreis R = c · sin(180°/z), Kreuzradius = c · cos(180°/z): So tritt der Zapfen tangential in den Schlitz ein.
 * lage: Winkel des Zapfens zur Verbindungslinie als Anteil des Eintrittswinkels (1 = Eintritt, 0 = Mitte) oder 'rast' für Stillstand.
 */
export function malteser(z: number, o: { lage?: number | 'rast'; text?: string } = {}): S {
  const s = blatt(o.text ? 418 : 384, 'Getriebe in der Vorderansicht');
  const cy = 192, gr = Math.max(Math.sin(PI / z), Math.cos(PI / z)), c = 152 / gr;
  const R = c * Math.sin(PI / z), rK = c * Math.cos(PI / z), pr = Math.max(6, R * 0.12), rho = R * 0.7;
  const breit = R + pr + 8 + c + rK, xd = 320 - breit / 2 + R + pr + 8, xk = xd + c;
  const beta = PI / 2 - PI / z, rast = o.lage === 'rast', th = rast ? PI * 0.86 : beta * (typeof o.lage === 'number' ? o.lage : 0.55);
  const pin: P = [xd + R * Math.cos(th), cy - R * Math.sin(th)];
  const a = rast ? PI + PI / z : Math.atan2(pin[1] - cy, pin[0] - xk);
  // Treiberscheibe (hinten) trägt den Zapfen
  kreis(s, xd, cy, R + pr + 8, TEIL2);
  // Kreuz
  const hw = pr + 1.2, rp = rho + 1.5, rb = c - R;
  const Q = (w: number, r: number, q = 0): string => `${(xk + r * Math.cos(w) - q * Math.sin(w)).toFixed(1)},${(cy + r * Math.sin(w) + q * Math.cos(w)).toFixed(1)}`;
  const eta = Math.acos((c * c + rK * rK - rp * rp) / (2 * c * rK)), rm = Math.sqrt(rK * rK - hw * hw);
  let d = '';
  for (let k = 0; k < z; k++) {
    const w = a + (k * 2 * PI) / z, m = w + PI / z;
    d += `${k ? `A${rK},${rK} 0 0 1 ` : 'M'}${Q(w, rm, -hw)} L${Q(w, rb, -hw)} A${hw},${hw} 0 0 0 ${Q(w, rb, hw)} L${Q(w, rm, hw)} A${rK},${rK} 0 0 1 ${Q(m - eta, rK)} A${rp},${rp} 0 0 0 ${Q(m + eta, rK)} `;
  }
  pfad(s, `${d}A${rK},${rK} 0 0 1 ${Q(a, rm, -hw)}z`, C.STAHL, { stroke: C.STAHLRAND });
  // Sperrscheibe mit Aussparung beim Zapfen
  const gam = Math.acos((rho * rho + c * c - (rK + 2) ** 2) / (2 * rho * c));
  const D = (w: number) => `${(xd + rho * Math.cos(w)).toFixed(1)},${(cy - rho * Math.sin(w)).toFixed(1)}`;
  pfad(s, `M${D(th + gam)} A${rho},${rho} 0 1 0 ${D(th - gam)} A${rK + 2},${rK + 2} 0 0 1 ${D(th + gam)}z`, TEIL);
  kreis(s, pin[0], pin[1], pr, BELAG);
  for (const x of [xd, xk]) kreis(s, x, cy, 13, '#fff');
  mittellinie(s, xd - R - pr - 20, cy, xk + rK + 12, cy);
  mittellinie(s, xd, cy - R - pr - 18, xd, cy + R + pr + 18); mittellinie(s, xk, cy - rK - 12, xk, cy + rK + 12);
  drehsinn(s, xd, cy, Math.max(24, rho * 0.62), true, 180, 110);
  if (!rast) drehsinn(s, xk, cy, Math.min(34, rb * 0.6), false, 0, 120);
  if (o.text) t(s, 320, 406, o.text, { 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Kurbeltrieb. masse: r und s eintragen. */
export function kurbel(o: { r?: string; s?: string; n?: string } = {}): S {
  const s = blatt(330, 'Getriebe in der Seitenansicht');
  const cx = 140, cy = 150, r = 72, L = 235, w = (55 * PI) / 180;
  const bx = cx + r * Math.cos(w), by = cy - r * Math.sin(w), kx = bx + Math.sqrt(L * L - (cy - by) ** 2);
  const u = cx + L - r, v = cx + L + r;
  for (const k of [-1, 1]) gestell(s, u - 22, k < 0 ? cy - 52 : cy + 36, v - u + 90, 16);
  mittellinie(s, 40, cy, 600, cy); mittellinie(s, cx, cy - 92, cx, cy + 92);
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * r, { zu: true }) }));
  kasten(s, kx - 22, kx + 54, cy - 36, cy + 36, TEIL);
  const balken = (x1: number, y1: number, x2: number, y2: number, b: number, f: string) => {
    const W = Math.atan2(y2 - y1, x2 - x1), n: P = [-Math.sin(W) * b, Math.cos(W) * b];
    pfad(s, `M${x1 + n[0]},${y1 + n[1]} A${b},${b} 0 0 1 ${x1 - n[0]},${y1 - n[1]} L${x2 - n[0]},${y2 - n[1]} A${b},${b} 0 0 1 ${x2 + n[0]},${y2 + n[1]}z`, f);
  };
  balken(cx, cy, bx, by, 13, C.STAHL); balken(bx, by, kx, cy, 8, '#f7e0a3');
  for (const [x, y] of [[cx, cy], [bx, by], [kx, cy]]) kreis(s, x, y, 5.5, '#fff');
  drehsinn(s, cx, cy, 98, false, -90, 70);
  if (o.n) t(s, 30, 34, o.n, { fill: C.V, 'font-weight': 600 });
  for (const k of [-1, 1]) geschw(s, kx + 20, cy - 74, kx + 20 + k * 46, cy - 74);
  if (o.r) {
    line(s, cx, cy, cx - r * Math.cos(0.7), cy + r * Math.sin(0.7), { stroke: C.L, 'stroke-width': 2.5, 'marker-end': ref(s, 'L') });
    t(s, o.r.length < 3 ? 70 : 20, o.r.length < 3 ? cy + 66 : cy + 106, o.r, { fill: C.L, 'font-weight': 600 });
  }
  if (o.s) {
    massH(s, u, v, 272, '', cy + 56);
    t(s, (u + v) / 2, 262, o.s, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
    t(s, (u + v) / 2, 304, 'Endlagen des Bolzens', { 'text-anchor': 'middle', fill: C.GRAU });
  }
  return s;
}

/** Nocken mit Flachstössel. Profil: Grundkreis und Spitzenkreis mit gemeinsamen Tangenten. */
export function nocken(): S {
  const s = blatt(360, 'Getriebe in der Vorderansicht');
  const cx = 320, cy = 250, r0 = 58, r1 = 22, e = 78, w = (32 * PI) / 180;
  const ap = Math.acos((r0 - r1) / e), ex = cx + e * Math.sin(w), ey = cy - e * Math.cos(w);
  const auf = (x: number, y: number, r: number, q: number): string => `${(x + r * Math.sin(w + q)).toFixed(1)},${(y - r * Math.cos(w + q)).toFixed(1)}`;
  pfad(s, `M${auf(ex, ey, r1, -ap)} A${r1},${r1} 0 0 1 ${auf(ex, ey, r1, ap)} L${auf(cx, cy, r0, ap)} A${r0},${r0} 0 1 1 ${auf(cx, cy, r0, -ap)}z`, C.STAHL, { stroke: C.STAHLRAND });
  s.append(el('circle', { cx, cy, r: r0, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * r0, { zu: true }) }));
  kreis(s, cx, cy, 15, '#fff');
  const yS = cy - Math.max(r0, e * Math.cos(w) + r1); // höchste Stelle des Nockens trägt den Stössel
  kasten(s, cx - 9, cx + 9, 24, yS - 12, TEIL); kasten(s, cx - 56, cx + 56, yS - 12, yS, TEIL);
  gestell(s, cx - 72, 52, 62, 26); gestell(s, cx + 10, 52, 62, 26);
  const fe: string[] = [];
  for (let i = 0; i <= 10; i++) fe.push(`${cx + (i % 2 ? 30 : -30)},${78 + ((yS - 90) * i) / 10}`);
  s.append(el('polyline', { points: fe.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  kasten(s, cx - 9, cx + 9, 78, yS - 12, TEIL);
  mittellinie(s, cx, 10, cx, 345); mittellinie(s, cx - 80, cy, cx + 80, cy);
  drehsinn(s, cx, cy, 36, false, 100, 120);
  geschw(s, cx + 108, 120, cx + 108, 72); geschw(s, cx + 108, 120, cx + 108, 168);
  return s;
}

/** Zahnstangenprofil: Zähne längs t, Tiefe u (positiv = ins Material). map legt die Lage fest. */
function stange(s: G, mv: number, n: number, tief: number, map: (t: number, u: number) => P, fill: string = C.STAHL) {
  const p = PI * mv, tan = Math.tan((20 * PI) / 180), pts: P[] = [];
  for (let i = -n; i <= n; i++) {
    const o = p / 4 - mv * tan, f = p / 4 + 1.25 * mv * tan;
    pts.push(map(i * p - f, 1.25 * mv), map(i * p - o, -mv), map(i * p + o, -mv), map(i * p + f, 1.25 * mv));
  }
  const E = (n + 0.5) * p;
  poly(s, [map(-E, 1.25 * mv), ...pts, map(E, 1.25 * mv), map(E, tief), map(-E, tief)], fill, C.STAHLRAND);
}

/** Ritzel auf Zahnstange. */
export function zahnstange(): S {
  const s = blatt(310, 'Getriebe in der Vorderansicht');
  const cx = 320, cy = 120, r = 84, z = 20, mv = (2 * r) / z;
  stange(s, mv, 9, 42, (a, u) => [cx + a, cy + r + u]);
  kranz(s, cx, cy, r, z, C.STAHL, { echt: true, phase: PI - 0.75 * ((2 * PI) / z) });
  drehsinn(s, cx, cy, 50, false, -90, 110);
  geschw(s, 500, 278, 580, 278);
  mittellinie(s, 60, cy + r, 580, cy + r);
  return s;
}

/** Bild zum Erkennen. */
export const UNGLEICH = { malteser: () => malteser(4), kurbel: () => kurbel(), nocken, stange: zahnstange };
export type Form = keyof typeof UNGLEICH;

/** Drei Diagramme A, B, C: Betrag der Geschwindigkeit während einer Umdrehung des Antriebs. */
export type Verlauf = 'konstant' | 'kurbel' | 'malteser';
export function verlauf(reihenfolge: Verlauf[], namen?: string[]): S {
  const s = blatt(namen ? 290 : 262, 'Drei Geschwindigkeitsverläufe');
  const lam = Math.SQRT1_2;
  const F: Record<Verlauf, (w: number) => number> = {
    konstant: () => 0.6,
    kurbel: (w) => Math.abs(Math.sin(w) + 0.15 * Math.sin(2 * w)) * 0.95,
    malteser: (w) => { const q = w - PI; return Math.abs(q) >= PI / 4 ? 0 : (0.95 * (lam * Math.cos(q) - lam * lam) / (1 - 2 * lam * Math.cos(q) + lam * lam)) / 2.414; },
  };
  reihenfolge.forEach((k, i) => {
    const x0 = 34 + i * 210, y0 = 200, B = 156, Hh = 140;
    geschw(s, x0, y0, x0, 44); line(s, x0, y0, x0 + B + 16, y0, { stroke: C.INK, 'stroke-width': 2 });
    const p: string[] = [];
    for (let j = 0; j <= 120; j++) p.push(`${(x0 + (B * j) / 120).toFixed(1)},${(y0 - Hh * F[k]((2 * PI * j) / 120)).toFixed(1)}`);
    s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.V, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
    t(s, x0 - 22, 60, 'v', { fill: C.V, 'font-weight': 600 });
    t(s, x0 + B + 6, y0 + 24, 't', {});
    t(s, x0 + 78, 36, 'ABC'[i], { 'text-anchor': 'middle', 'font-weight': 700 });
    t(s, x0 + 70, y0 + 46, '1 Umdrehung', { 'text-anchor': 'middle', fill: C.GRAU });
    if (namen) t(s, x0 + 70, y0 + 78, namen[i], { 'text-anchor': 'middle', 'font-weight': 600 });
  });
  return s;
}

// ---------- Aufgaben der Getriebe ----------
export type Funktion = 'drehzahl' | 'drehrichtung' | 'bewegung' | 'achse' | 'abstand';

/** Kettentrieb mit zwei gleich grossen Rädern. */
function kette(): S {
  const s = blatt(250, 'Getriebe in der Vorderansicht');
  const z = 16, r = 58, p = 2 * r * Math.sin(PI / z), c = 14 * p, x1 = 320 - c / 2, x2 = 320 + c / 2, cy = 112;
  const ph = -0.75 * ((2 * PI) / z), pts: P[] = [];
  for (let i = 0; i <= 14; i++) pts.push([x1 + i * p, cy - r]);
  for (let i = 1; i < z / 2; i++) pts.push([x2 + r * Math.sin((i * 2 * PI) / z), cy - r * Math.cos((i * 2 * PI) / z)]);
  for (let i = 0; i <= 14; i++) pts.push([x2 - i * p, cy + r]);
  for (let i = 1; i < z / 2; i++) pts.push([x1 - r * Math.sin((i * 2 * PI) / z), cy + r * Math.cos((i * 2 * PI) / z)]);
  for (const x of [x1, x2]) kranz(s, x, cy, r, z, C.STAHL, { echt: true, phase: ph });
  s.append(el('polygon', { points: pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: 'none', stroke: '#7b8794', 'stroke-width': 8, 'stroke-linejoin': 'round' }));
  pts.forEach(([x, y]) => kreis(s, x, y, 4.5, '#fff'));
  for (const x of [x1, x2]) drehsinn(s, x, cy, 32, true, -90, 110);
  massH(s, x1, x2, 222, '', cy);
  t(s, 320, 212, 'a', { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  return s;
}
/** Riementrieb von klein auf gross. */
function riemen(): S {
  const s = blatt(270, 'Getriebe in der Vorderansicht');
  const x1 = 160, x2 = 440, cy = 130, r1 = 40, r2 = 100, w = Math.asin((r2 - r1) / (x2 - x1));
  for (const k of [-1, 1]) line(s, x1 - r1 * Math.sin(w), cy + k * r1 * Math.cos(w), x2 - r2 * Math.sin(w), cy + k * r2 * Math.cos(w), { stroke: BELAG, 'stroke-width': 6 });
  const bogen = (x: number, r: number, gross: number) => s.append(el('path', {
    d: `M${x - r * Math.sin(w)},${cy - r * Math.cos(w)} A${r},${r} 0 ${gross} ${gross} ${x - r * Math.sin(w)},${cy + r * Math.cos(w)}`, fill: 'none', stroke: BELAG, 'stroke-width': 6,
  }));
  scheibe(s, x1, cy, r1 - 3); scheibe(s, x2, cy, r2 - 3);
  bogen(x1, r1, 0); bogen(x2, r2, 1);
  drehsinn(s, x1, cy, 25, true, -90, 110); drehsinn(s, x2, cy, 60, true, -90, 110);
  t(s, x1, 34, 'Antrieb', { 'text-anchor': 'middle', fill: C.V, 'font-weight': 600 });
  return s;
}
export function funktion(a: Funktion): S {
  if (a === 'bewegung') return zahnstange();
  if (a === 'achse') return getriebe('kegel');
  if (a === 'drehrichtung') return reihe({ zs: [24, 24], cw: true, oben: ['', ''] });
  return a === 'abstand' ? kette() : riemen();
}

// ---------- Energieübertragung ----------
export type Energie = 'mechanisch' | 'pneumatisch' | 'hydraulisch';
/** Spannen eines Werkstücks mit Spindel, Druckluft oder Drucköl. Ohne Namen im Bild. */
export function energie(a: Energie): S {
  const s = blatt(350, 'Spannvorrichtung, vereinfacht');
  // Werkstück gegen festen Anschlag
  gestell(s, 560, 40, 26, 110); gestell(s, 440, 138, 146, 14);
  kasten(s, 480, 560, 66, 138, C.HOLZ);
  t(s, 634, 182, 'Werkstück', { 'text-anchor': 'end' });
  kasten(s, 462, 480, 72, 128, TEIL);
  if (a === 'mechanisch') {
    kasten(s, 120, 462, 90, 110, TEIL2);
    for (let x = 140; x < 440; x += 9) line(s, x, 90, x + 7, 110, { 'stroke-width': 1 }); // Rechtsgewinde, passend zum Drehpfeil
    gestell(s, 270, 58, 70, 32); gestell(s, 270, 110, 70, 42);
    mittellinie(s, 70, 100, 470, 100);
    kasten(s, 104, 120, 36, 164, C.STAHL);
    kasten(s, 60, 104, 40, 54, C.STAHL);
    drehsinn(s, 92, 100, 78, false, 180, 70);
    geschw(s, 350, 190, 430, 190);
    t(s, 305, 250, 'Gewindespindel im festen Gestell', { 'text-anchor': 'middle' });
    return s;
  }
  const oel = a === 'hydraulisch', M = oel ? OEL : '#dcecf8';
  // Zylinder mit Kolben und Rückstellfeder
  kasten(s, 130, 350, 56, 144, '#fff'); kasten(s, 130, 226, 56, 144, M);
  kasten(s, 226, 246, 56, 144, TEIL); kasten(s, 246, 462, 90, 110, TEIL2);
  const fe: string[] = [];
  for (let i = 0; i <= 12; i++) fe.push(`${246 + (104 * i) / 12},${i % 2 ? 132 : 68}`);
  s.append(el('polyline', { points: fe.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  kasten(s, 246, 350, 90, 110, TEIL2);
  mittellinie(s, 120, 100, 474, 100);
  // Leitungen: Druckleitung orange, Rücklauf / Abluft gestrichelt
  const L = (d: string, dash = false) => s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 4, ...(dash ? { 'stroke-dasharray': '10 6' } : {}), 'marker-end': ref(s, 'V') }));
  L('M178,206 L178,148');
  kasten(s, 138, 218, 206, 250, TEIL); t(s, 178, 235, 'Ventil', { 'text-anchor': 'middle' });
  L('M80,276 L80,228 L134,228');
  L(oel ? 'M222,228 L300,228 L300,300' : 'M222,228 L316,228', true);
  kreis(s, 80, 302, 26, '#fff'); poly(s, [[80, 278], [67, 300], [93, 300]], oel ? C.INK : '#fff');
  if (oel) {
    kasten(s, 240, 360, 300, 336, OEL); line(s, 240, 284, 240, 336, { 'stroke-width': 2.5 }); line(s, 360, 284, 360, 336, { 'stroke-width': 2.5 });
    t(s, 374, 326, 'Behälter'); line(s, 106, 318, 240, 318, { stroke: C.V, 'stroke-width': 4 });
  } else t(s, 330, 235, 'ins Freie');
  return s;
}

// ---------- Reibradgetriebe ----------
export type Reib = 'scheibe' | 'kegel' | 'kugel' | 'kegelrad' | 'fest';
function reibFeld(s: S, a: Reib, ox: number, oy: number, pfeil: boolean) {
  const w = (x1: number, y1: number, x2: number, y2: number) => {
    const W = Math.atan2(y2 - y1, x2 - x1), n: P = [-Math.sin(W) * 5, Math.cos(W) * 5];
    poly(s, [[x1 + n[0], y1 + n[1]], [x2 + n[0], y2 + n[1]], [x2 - n[0], y2 - n[1]], [x1 - n[0], y1 - n[1]]], TEIL2);
    const c = Math.cos(W) * 8, q = Math.sin(W) * 8;
    mittellinie(s, x1 - c, y1 - q, x2 + c, y2 + q);
  };
  const dreh = (x: number, y: number, win: number, b: number, h: number, f: string) => {
    const g = el('g', { transform: `rotate(${win} ${x} ${y})` }); s.append(g);
    kasten(g, x - b, x + b, y - h, y + h, f);
    kasten(g, x - b, x + b, y - h, y - h + 6, BELAG); kasten(g, x - b, x + b, y + h - 6, y + h, BELAG);
  };
  const X = (v: number) => ox + v, Y = (v: number) => oy + v;
  if (a === 'scheibe') {
    w(X(160), Y(150), X(160), Y(225)); kasten(s, X(60), X(260), Y(130), Y(152), C.STAHL);
    w(X(30), Y(90), X(285), Y(90)); dreh(X(105), Y(90), 0, 9, 40, C.STAHL);
    for (const x of [44, 258]) { gestell(s, X(x), Y(70), 18, 13); gestell(s, X(x), Y(97), 18, 13); }
    if (pfeil) verstell(s, X(105), Y(34));
  }
  if (a === 'kegel') {
    const wi = (Math.atan2(-25, 140) * 180) / PI, D = 18;
    w(X(45), Y(62), X(275), Y(62)); poly(s, [[X(90), Y(17)], [X(230), Y(42)], [X(230), Y(82)], [X(90), Y(107)]], C.STAHL);
    w(X(45), Y(188), X(275), Y(188)); const v = (2 * D) / Math.cos((wi * PI) / 180);
    poly(s, [[X(90), Y(107 + v)], [X(230), Y(82 + v)], [X(230), Y(294 - v)], [X(90), Y(269 - v)]], C.STAHL);
    const xm = 130, ym = 107 - (25 * (xm - 90)) / 140 + v / 2, c = Math.cos((wi * PI) / 180), n = Math.sin((wi * PI) / 180);
    w(X(xm - 100 * c), Y(ym - 100 * n), X(xm + 165 * c), Y(ym + 165 * n)); dreh(X(xm), Y(ym), wi, 8, D, TEIL);
    if (pfeil) verstell(s, X(xm + 56 * c), Y(ym + 56 * n), wi, 36);
  }
  if (a === 'kugel') {
    w(X(40), Y(178), X(130), Y(178)); w(X(192), Y(72), X(282), Y(72));
    w(X(160), Y(50), X(160), Y(200));
    kreis(s, X(160), Y(125), 26, '#bfe3ee');
    kasten(s, X(120), X(134), Y(108), Y(248), C.STAHL); kasten(s, X(186), X(200), Y(2), Y(142), C.STAHL);
    if (pfeil) { verstell(s, X(64), Y(178), 90, 36); verstell(s, X(258), Y(72), 90, 36); }
  }
  if (a === 'kegelrad') {
    const W = Math.atan2(35, 110), wi = (W * 180) / PI, cx = 120, cy = 80 + 15 + (35 * 60) / 110, mx = cx - 50 * Math.sin(W), my = cy + 50 * Math.cos(W);
    w(X(40), Y(80), X(200), Y(80)); poly(s, [[X(60), Y(65)], [X(170), Y(30)], [X(170), Y(130)], [X(60), Y(95)]], C.STAHL);
    kasten(s, X(198), X(272), Y(48), Y(112), MOTOR, MOTOR_R); t(s, X(235), Y(87), 'M', { 'text-anchor': 'middle', fill: MOTOR_R, 'font-weight': 600 });
    w(X(mx - 70 * Math.cos(W)), Y(my - 70 * Math.sin(W)), X(mx + 120 * Math.cos(W)), Y(my + 120 * Math.sin(W)));
    dreh(X(mx), Y(my), wi, 8, 50, TEIL);
    if (pfeil) verstell(s, X(235), Y(24), wi, 30);
  }
  if (a === 'fest') {
    w(X(60), Y(70), X(270), Y(70)); w(X(60), Y(172), X(270), Y(172));
    dreh(X(165), Y(70), 0, 14, 36, C.STAHL); dreh(X(165), Y(172), 0, 14, 66, TEIL);
    for (const x of [84, 228]) for (const y of [70, 172]) { gestell(s, X(x), Y(y - 20), 18, 13); gestell(s, X(x), Y(y + 7), 18, 13); }
  }
}
/** Vier Reibradgetriebe in Feldern A bis D. pfeil: Verstellweg zeigen (nur Lösung). */
export function reibArten(r: Reib[], o: { pfeil?: boolean } = {}): S {
  const h = r.length > 2 ? 560 : 280, s = blatt(h, 'Reibradgetriebe, vereinfacht');
  line(s, 320, 8, 320, h - 8, { stroke: '#c9ced6' }); if (h > 300) line(s, 8, 280, 632, 280, { stroke: '#c9ced6' });
  r.forEach((a, i) => {
    const ox = (i % 2) * 320, oy = Math.floor(i / 2) * 280;
    reibFeld(s, a, ox, oy + 12, o.pfeil ?? false);
    t(s, ox + 14, oy + 30, 'ABCD'[i], { 'font-weight': 700 });
  });
  return s;
}

/** Reibrad auf einer Planscheibe, von der Seite. x = Abstand des Rades von der Scheibenachse in mm (negativ = andere Seite). */
export function planscheibe(d1: number, D: number, x: number, o: { x?: string; n1?: string; frage?: boolean } = {}): S {
  const s = blatt(380, 'Reibrad auf einer Scheibe');
  const k = 330 / D, XA = 350, yP = 210, r1 = Math.min(80, (d1 * k) / 2 + 6), xr = XA - x * k, yW = yP - r1;
  kasten(s, XA - 11, XA + 11, yP + 26, 352, TEIL2); kasten(s, XA - (D * k) / 2, XA + (D * k) / 2, yP, yP + 26, C.STAHL);
  kasten(s, 90, 600, yW - 8, yW + 8, TEIL2); mittellinie(s, 78, yW, 612, yW);
  kasten(s, xr - 11, xr + 11, yW - r1, yP, TEIL);
  kasten(s, xr - 11, xr + 11, yP - 7, yP, BELAG); kasten(s, xr - 11, xr + 11, yW - r1, yW - r1 + 7, BELAG);
  for (const q of [100, 572]) { gestell(s, q, yW - 22, 18, 13); gestell(s, q, yW + 9, 18, 13); }
  mittellinie(s, XA, 60, XA, 366);
  massH(s, Math.min(xr, XA), Math.max(xr, XA), 280, '', yP + 4);
  t(s, x > 0 ? xr - 10 : xr + 10, 287, o.x ?? 'x', { 'text-anchor': x > 0 ? 'end' : 'start', fill: C.L, 'font-weight': 600 });
  verstell(s, xr, yW - r1 - 20);
  t(s, 8, yW - 34, o.n1 ?? 'n_1', { fill: C.V, 'font-weight': 600 });
  t(s, XA + 26, 350, 'n_2', { fill: C.V, 'font-weight': 600 });
  t(s, 150, 350, `Rad d_1 = ${d1} mm`, { 'text-anchor': 'middle', fill: C.L });
  return s;
}

// ---------- Zahnradpaar mit Kräften ----------
export function paarKraft(z1: number, z2: number): S {
  const s = blatt(330, 'Zahnradpaar mit Umfangskräften');
  const mv = Math.min(460 / (z1 + z2), 184 / Math.max(z1, z2)), r1 = (z1 * mv) / 2, r2 = (z2 * mv) / 2, cy = 150, x1 = 320 - (r1 + r2) + r1, xB = x1 + r1, x2 = xB + r2;
  // Rad 1: Zahnmitte zeigt nach rechts. Rad 2: Lücke zeigt nach links.
  kranz(s, x1, cy, r1, z1, '#cfe0f3', { echt: true, phase: PI / 2 - 0.25 * ((2 * PI) / z1) });
  kranz(s, x2, cy, r2, z2, C.STAHL, { echt: true, phase: PI + PI / 2 - 0.75 * ((2 * PI) / z2) });
  const rr = (x: number, r: number, w: number, n: string, sx: number) => {
    line(s, x, cy, x + r * Math.cos(w), cy + r * Math.sin(w), { stroke: C.L, 'stroke-width': 2.2, 'marker-end': ref(s, 'L') });
    t(s, x + sx, cy + 0.62 * r * Math.sin(w) + 14, n, { fill: C.L, 'font-weight': 600, 'text-anchor': 'middle', ...hof });
  };
  rr(x1, r1, 2.1, 'r_1', 14); rr(x2, r2, 1.05, 'r_2', -16);
  kraft(s, xB, 44, xB, cy - 2, 'F_1', xB - 13, 34); kraft(s, xB, 256, xB, cy + 2, 'F_2', xB - 13, 280);
  for (const e of [...s.querySelectorAll('text')].slice(-2)) e.setAttribute('font-size', String(FS));
  drehsinn(s, x1, cy, r1 * 0.6, true, -100, 90); drehsinn(s, x2, cy, r2 * 0.6, false, -80, 90);
  t(s, x1 - 20, 310, `z_1 = ${z1}`, { 'text-anchor': 'middle' }); t(s, x2 + 20, 310, `z_2 = ${z2}`, { 'text-anchor': 'middle' });
  return s;
}

// ---------- Vorschubgetriebe der Bohrspindel ----------
export interface Vor { z1: number; n1?: number; z2: number; z3: number; m: number }
export function vorschub(p: Vor): S {
  const s = blatt(390, 'Vorschubgetriebe einer Bohrspindel');
  const cx = 270, cy = 180, rW = 92, r3 = 38, mv = (2 * r3) / p.z3, xp = cx + r3, xW = cx - rW - 24;
  // Schneckenrad vereinfacht: Kopfkreis breit, Teilkreis strichpunktiert
  kreis(s, cx, cy, rW + 5, C.STAHL, { stroke: C.STAHLRAND, 'stroke-width': 2 });
  kreis(s, cx, cy, rW, 'none', { stroke: C.L, 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(2 * Math.PI * rW, { zu: true }) });
  // Schnecke mit senkrechter Achse
  kasten(s, xW - 9, xW + 9, 66, 296, TEIL2); kasten(s, xW - 24, xW + 24, 112, 248, '#f7e0a3');
  for (let y = 122; y <= 244; y += 12) line(s, xW - 24, y + 4, xW + 24, y - 8, { 'stroke-width': 1.4 });
  mittellinie(s, xW, 54, xW, 308);
  // Bohrspindel mit Zahnstange und Bohrer
  kasten(s, xp + 10, xp + 82, 40, 318, TEIL2);
  stange(s, mv, Math.floor(118 / (PI * mv)), 12, (a, u) => [xp + u, cy + a], TEIL);
  kasten(s, xp + 36, xp + 56, 318, 352, TEIL); poly(s, [[xp + 36, 352], [xp + 56, 352], [xp + 46, 362]], TEIL);
  mittellinie(s, xp + 46, 28, xp + 46, 376);
  kranz(s, cx, cy, r3, p.z3, '#d6e6f7', { echt: true, phase: PI / 2 - 0.75 * ((2 * PI) / p.z3) });
  drehsinn(s, cx, cy, 66, true, 180, 80);
  geschw(s, xp + 108, 190, xp + 108, 262, 'v_f', xp + 122, 234, { 'font-size': FS });
  t(s, xp + 100, 64, 'Bohrspindel');
  const a = (y: number, w: string, o = {}) => t(s, 4, y, w, o);
  a(154, 'Schnecke'); a(184, `z_1 = ${p.z1}`);
  if (p.n1) a(214, `${fmt(p.n1)}/min`, { fill: C.V, 'font-weight': 600 });
  t(s, cx - 20, 310, `z_2 = ${p.z2}`, { 'text-anchor': 'middle' });
  t(s, 92, 34, `z_3 = ${p.z3}, m = ${fmt(p.m)} mm`);
  line(s, 250, 42, cx - 4, cy - r3 + 4); kreis(s, cx - 4, cy - r3 + 4, 2.5, C.INK);
  return s;
}
