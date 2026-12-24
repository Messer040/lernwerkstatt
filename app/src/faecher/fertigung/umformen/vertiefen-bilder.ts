// Bilder zu den Vertiefungsaufgaben um60 bis um74 (Kapitel «Umformen und Schneiden»). Eigene Zeichnungen, keine Buchbilder.
// Darstellung nach Rechenbuch S. 244, 246, 288 (Biegeteile), Tabellenbuch S. 388 (Niederhalter mit Federn), Fachkunde S. 119–120. Bildkatalog: keine Treffer zu Biegen, Schmieden, Tiefziehen (Feder: K0189).
import { blatt, C, el, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { freistellen } from '../../mathe/lage';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
type Pkt = [number, number];
const RAD = Math.PI / 180;
const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6, ...a }));
const rect = (s: S, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.8, ...a }));
const wz = (s: S, x: number, y: number, w: number, h: number) => rect(s, x, y, w, h, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.6 });
const blau = (s: S, x: number, y: number, t: string, anchor = 'start') => txt(s, x, y, t, { 'text-anchor': anchor, fill: C.L, 'font-weight': 600 });
const name = (s: S, x: number, y: number, t: string, anchor = 'middle') => txt(s, x, y, t, { 'text-anchor': anchor });
const DUENN = { stroke: C.L, 'stroke-width': 1.4 };

// ======================= Blechteil aus Geraden und Bögen =======================

/** Stück eines Biegeteils: Länge der Geraden oder [Biegewinkel in °, Innenradius]. Winkel positiv = Biegung nach links. */
export type Stueck = number | [number, number];
interface Bogen { m: Pkt; r: number; von: number; zu: number; links: boolean }
/** Umriss eines Biegeteils in mm (y nach oben), dazu die Bögen und die Ecken der Mittellinie. */
export function blechzug(stuecke: Stueck[], t: number, richtung: number) {
  let x = 0, y = 0, a = richtung;
  const li: Pkt[] = [], re: Pkt[] = [], mitte: { p: Pkt; a: number }[] = [], boegen: Bogen[] = [];
  const setze = () => {
    const nx = -Math.sin(a * RAD), ny = Math.cos(a * RAD);
    li.push([x + (nx * t) / 2, y + (ny * t) / 2]); re.push([x - (nx * t) / 2, y - (ny * t) / 2]);
  };
  setze(); mitte.push({ p: [x, y], a });
  for (const st of stuecke) {
    if (typeof st === 'number') { x += st * Math.cos(a * RAD); y += st * Math.sin(a * RAD); setze(); }
    else {
      const [w, r] = st, v = Math.sign(w), R = r + t / 2, a0 = a;
      const mx = x - v * R * Math.sin(a * RAD), my = y + v * R * Math.cos(a * RAD);
      const n = Math.ceil(Math.abs(w) / 3);
      for (let i = 1; i <= n; i++) {
        a = a0 + (w * i) / n;
        x = mx + v * R * Math.sin(a * RAD); y = my - v * R * Math.cos(a * RAD);
        setze();
      }
      boegen.push({ m: [mx, my], r, von: a0 - v * 90, zu: a - v * 90, links: v > 0 });
    }
    mitte.push({ p: [x, y], a });
  }
  return { umriss: [...li, ...re.reverse()], mitte, boegen };
}
/** Zeichnet das Biegeteil. X, Y rechnen mm in Bildeinheiten um. */
const zeichneZug = (s: S, z: ReturnType<typeof blechzug>, X: (v: number) => number, Y: (v: number) => number) =>
  pfad(s, 'M ' + z.umriss.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join(' L ') + ' Z', { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 });
/** Radiuspfeil vom Mittelpunkt zur Innenseite, Text beim Mittelpunkt. */
function radius(s: S, b: Bogen, X: (v: number) => number, Y: (v: number) => number, t: string, dx: number, dy: number, anchor: string, winkel?: number) {
  const w = (winkel ?? (b.von + b.zu) / 2) * RAD, [mx, my] = b.m;
  line(s, X(mx), Y(my), X(mx + b.r * Math.cos(w)), Y(my + b.r * Math.sin(w)), { ...DUENN, 'marker-end': ref(s, 'D') });
  s.append(el('circle', { cx: X(mx), cy: Y(my), r: 3, fill: C.INK }));
  blau(s, X(mx) + dx, Y(my) + dy, t, anchor);
}

/** Z-Halter mit zwei verschiedenen Biegeradien, Aussenmasse a (unten), b (Höhe), c (oben). */
export function zHalter(o: { a: number; b: number; c: number; rA: number; rB: number; s: number }): S {
  const { a, b, c, rA, rB, s: t } = o;
  const g = blatt(370, 'Z-Halter mit zwei Biegeradien');
  const z = blechzug([a - rA - t, [90, rA], b - rA - rB - 2 * t, [-90, rB], c - rB - t], t, 0);
  const k = Math.min(360 / (a + c - t), 180 / b), x0 = 320 - ((a + c - t) * k) / 2, y0 = 282;
  const X = (v: number) => x0 + v * k, Y = (v: number) => y0 - (v + t / 2) * k;
  zeichneZug(g, z, X, Y);
  radius(g, z.boegen[0], X, Y, `r_A = ${fmt(rA)}`, -10, -4, 'end');
  radius(g, z.boegen[1], X, Y, `r_B = ${fmt(rB)}`, 14, 14, 'start');
  massH(g, X(0), X(a), y0 + 44, `a = ${a}`, y0 + 4);
  massH(g, X(a - t), X(a - t + c), y0 - b * k - 36, `c = ${c}`, y0 - b * k - 4);
  massV(g, y0 - b * k, y0, X(a + c - t) + 52, `b = ${b}`, X(a + c - t) + 4);
  blau(g, 30, 40, `s = ${fmt(t)}`);
  return gross(g);
}

/** Garderobenhaken: oben um α gebogen, unten mit Öffnungswinkel. Längen l_1, l_2, l_3 sind die geraden Stücke. */
export function garderobe(o: { s: number; ro: number; ru: number; ao: number; oeff: number; l1: number; l2: number; l3: number }): S {
  const g = blatt(520, 'Garderobenhaken');
  const z = blechzug([o.l1, [o.ao, o.ro], o.l2, [180 - o.oeff, o.ru], o.l3], o.s, 270 - o.ao);
  const xs = z.umriss.map((q) => q[0]), ys = z.umriss.map((q) => q[1]);
  const h = Math.max(...ys) - Math.min(...ys), k = 400 / h, y1 = Math.max(...ys);
  const x0 = 270 - ((Math.min(...xs) + Math.max(...xs)) / 2) * k;
  const X = (v: number) => x0 + v * k, Y = (v: number) => 40 + (y1 - v) * k;
  const [, e1, b1, e2, b2, e3] = z.mitte; // Enden der Stücke
  const xw = b1.p[0];
  /** Winkelbogen um den Schnittpunkt der Schenkel, von der Senkrechten nach rechts. */
  const winkel = (sy: number, w: number, R: number, t: string, dx: number, dy: number) => {
    const p = (a: number): Pkt => [X(xw) + R * Math.sin(a * RAD), sy - R * Math.cos(a * RAD)];
    const [ax, ay] = p(0), [bx, by] = p(w), [tx, ty] = p(w / 2);
    pfad(g, `M ${ax.toFixed(1)} ${ay.toFixed(1)} A ${R} ${R} 0 0 1 ${bx.toFixed(1)} ${by.toFixed(1)}`, { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(g, 'D'), 'marker-end': ref(g, 'D') });
    blau(g, tx + dx, ty + dy, t, 'middle');
  };
  // oben: Verlängerung der Wandseite nach oben
  const sO = Y(e1.p[1] - (e1.p[0] - xw) / Math.tan(o.ao * RAD));
  const RO = Math.min(o.l1 * k * 0.75 + 40, sO - 60);
  line(g, X(xw), Y(b1.p[1]), X(xw), sO - RO - 10, DUENN);
  winkel(sO, o.ao, RO, `${o.ao}°`, 2, -12);
  // unten: Öffnungswinkel zwischen Rücken und freiem Schenkel
  const sU = Y(b2.p[1] - (b2.p[0] - xw) / Math.tan(o.oeff * RAD));
  const RU = Math.hypot(X(e3.p[0]) - X(xw), Y(e3.p[1]) - sU) + 22;
  line(g, X(e3.p[0]), Y(e3.p[1]), X(xw) + (RU + 8) * Math.sin(o.oeff * RAD), sU - (RU + 8) * Math.cos(o.oeff * RAD), DUENN);
  winkel(sU, o.oeff, RU, `${o.oeff}°`, 4, -12);
  zeichneZug(g, z, X, Y);
  radius(g, z.boegen[0], X, Y, `r_o = ${fmt(o.ro)}`, 12, 7, 'start');
  radius(g, z.boegen[1], X, Y, `r_u = ${fmt(o.ru)}`, 96, 86, 'start', 250);
  { const [mx, my] = z.boegen[1].m; line(g, X(mx), Y(my), X(mx) + 90, Y(my) + 78, DUENN); }
  const d = (o.s / 2) * k + 12;
  const mitteVon = (p: Pkt, q: Pkt): Pkt => [(X(p[0]) + X(q[0])) / 2, (Y(p[1]) + Y(q[1])) / 2];
  const m1 = mitteVon(z.mitte[0].p, e1.p), m3 = mitteVon(b2.p, e3.p);
  blau(g, m1[0] + d + 6, m1[1] + 18, `l_1 = ${o.l1}`);
  blau(g, m3[0] + d + 6, m3[1] + 16, `l_3 = ${o.l3}`);
  massV(g, Y(b1.p[1]), Y(e2.p[1]), X(xw) - 56, `l_2 = ${o.l2}`, X(xw) - d + 8);
  blau(g, 610, 40, `s = ${fmt(o.s)}`, 'end');
  return gross(g);
}

/** Blechtafel mit Walzrichtung und Zuschnitt: Biegelinie A steht senkrecht, B waagrecht im Bild. */
export function walzTafel(o: { waagrecht: boolean }): S {
  const s = blatt(360, 'Zuschnitt auf der Blechtafel');
  rect(s, 40, 30, 560, 260, { fill: '#e7eaee', stroke: C.GRAU });
  if (o.waagrecht) for (let y = 50; y < 290; y += 20) line(s, 42, y, 598, y, { stroke: '#cfd6de' });
  else for (let x = 60; x < 600; x += 20) line(s, x, 32, x, 288, { stroke: '#cfd6de' });
  pfad(s, 'M 190 100 L 190 60 L 350 60 L 350 100 L 350 130 L 470 130 L 470 260 L 190 260 Z', { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 });
  line(s, 370, 130, 370, 260, { stroke: C.INK, 'stroke-width': 1.4 });
  line(s, 190, 116, 350, 116, { stroke: C.INK, 'stroke-width': 1.4 });
  const buchst = (x: number, y: number, t: string, zx: number, zy: number) => {
    line(s, x, y, zx, zy, { stroke: C.INK });
    s.append(el('circle', { cx: x, cy: y, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, x, y + 7, t, { 'text-anchor': 'middle', 'font-weight': 700 });
  };
  buchst(420, 90, 'A', 370, 148); buchst(140, 80, 'B', 206, 116);
  if (o.waagrecht) {
    line(s, 200, 336, 300, 336, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    line(s, 200, 336, 192, 336, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    name(s, 320, 343, 'Walzrichtung', 'start');
  } else {
    line(s, 540, 160, 540, 80, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    line(s, 540, 160, 540, 226, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    name(s, 600, 330, 'Walzrichtung: oranger Pfeil', 'end');
  }
  return gross(s);
}

/** C-Profil mit nach innen gebogenen Umschlägen, darunter der Zuschnitt mit den Biegelinien 1 bis 4. */
export function cProfil(o: { B: number; H: number; c: number; r: number; s: number }): S {
  const { B, H, c, r, s: t } = o;
  const g = blatt(450, 'C-Profil und Zuschnitt');
  const gs = r + t, z = blechzug([c - gs, [90, r], H - 2 * gs, [90, r], B - 2 * gs, [90, r], H - 2 * gs, [90, r], c - gs], t, 180);
  const k = Math.min(280 / B, 190 / H), xl = 320 - (B * k) / 2, yo = 60;
  // Start: Ende des linken Umschlags, Mitte der Blechdicke
  const X = (v: number) => xl + (v + c) * k, Y = (v: number) => yo + (t / 2 - v) * k;
  zeichneZug(g, z, X, Y);
  massH(g, xl, xl + c * k, 34, `c = ${c}`, yo - 4);
  massH(g, xl, xl + B * k, yo + H * k + 48, `B = ${B}`, yo + H * k + 4);
  massV(g, yo, yo + H * k, xl - 40, `H = ${H}`, xl - 4);
  const nr = (x: number, y: number, n: number) => txt(g, x, y, String(n), { 'text-anchor': 'middle', 'font-weight': 700, fill: C.R });
  const dx = gs * k + 14;
  nr(xl + dx, yo + dx + 14, 1); nr(xl + dx, yo + H * k - dx + 4, 2); nr(xl + B * k - dx, yo + H * k - dx + 4, 3); nr(xl + B * k - dx, yo + dx + 14, 4);
  blau(g, xl + B * k + 14, yo + (H * k) / 2 + 6, `s = ${fmt(t)}, r = ${fmt(r)}`);
  // Zuschnitt (flach)
  const y = 392, x0 = 60, w = 520, ges = 2 * c + 2 * H + B;
  rect(g, x0, y, w, 26);
  let p = 0;
  [c, H, B, H].forEach((len, i) => { p += len; const x = x0 + (p / ges) * w; line(g, x, y, x, y + 26, { stroke: C.INK, 'stroke-width': 1.4 }); nr(x, y - 8, i + 1); });
  name(g, x0, y + 48, 'Zuschnitt mit Biegelinien', 'start');
  return gross(g);
}

/** U-Bügel um einen Holm (Lösungsbild): innere Weite i, Aussenbreite b, Schenkelhöhe h. */
export function buegel(o: { i: number; h: number; r: number; s: number }): S {
  const { i, h, r, s: t } = o, b = i + 2 * t, gs = r + t;
  const g = blatt(400, 'U-Bügel um einen Holm');
  const z = blechzug([h - gs, [90, r], b - 2 * gs, [90, r], h - gs], t, 270);
  const k = Math.min(260 / b, 220 / h), xl = 320 - (b * k) / 2, yo = 76;
  zeichneZug(g, z, (v) => xl + (v + t / 2) * k, (v) => yo - v * k);
  massH(g, xl + t * k, xl + (b - t) * k, 44, `Innenweite ${i}`, yo + 24);
  massH(g, xl, xl + b * k, yo + h * k + 46, `b = ${b}`, yo + h * k + 4);
  massV(g, yo, yo + h * k, xl - 46, `h = ${fmt(h, 1)}`, xl - 4);
  massV(g, yo, yo + (h - t) * k, xl + b * k + 50, `Tiefe ${fmt(h - t, 1)}`, xl + b * k + 4);
  return gross(g);
}

// ======================= Druckumformen =======================

export type Faser = 'gegossen' | 'gefraest' | 'geschmiedet';
/** Drei gleiche Winkelhebel mit Gefügebild: ohne Fasern, mit geraden Fasern, mit Fasern entlang der Form. */
export function fasern(o: { art: Faser[] }): S {
  const s = blatt(280, 'Winkelhebel mit Faserverlauf');
  o.art.forEach((art, n) => {
    const x = 26 + n * 208, y = 40, H = 170, W = 170, b = 58, r = 16;
    pfad(s, `M ${x} ${y} H ${x + b} V ${y + H - b - r} Q ${x + b} ${y + H - b} ${x + b + r} ${y + H - b} H ${x + W} V ${y + H} H ${x + 26} Q ${x} ${y + H} ${x} ${y + H - 26} Z`, { fill: '#dfeaf6', stroke: C.STAHLRAND, 'stroke-width': 2.2 });
    const f = { stroke: C.INK, 'stroke-width': 1.2 };
    if (art === 'gefraest') {
      for (let yy = y + 10; yy < y + H - 4; yy += 10) {
        const tief = yy - (y + H - 26), xl = tief > 0 ? 26 - Math.sqrt(Math.max(0, 26 * 26 - tief * tief)) : 0;
        const ue = yy - (y + H - b - r);
        const xr = ue < 0 ? b : ue < r ? b + r - Math.sqrt(Math.max(0, r * r - ue * ue)) : W;
        line(s, x + xl + 4, yy, x + xr - 4, yy, f);
      }
    } else if (art === 'geschmiedet') {
      for (let d = 9; d < b; d += 10) {
        const R = Math.max(10, 26 - d + (d / b) * r + 8);
        pfad(s, `M ${x + d} ${y + 4} V ${y + H - d - R} Q ${x + d} ${y + H - d} ${x + d + R} ${y + H - d} H ${x + W - 4}`, f);
      }
    } else {
      // Körner: kleine Punkte im versetzten Raster
      for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) {
        const px = x + 9 + i * 12 + (j % 2) * 6, py = y + 9 + j * 12;
        const drin = px < x + W - 5 && py < y + H - 5 && (px < x + b - 5 || py > y + H - b + 5) && Math.hypot(Math.min(0, px - x - 26), Math.max(0, py - (y + H - 26))) < 22;
        if (drin) s.append(el('circle', { cx: px, cy: py, r: 2.4, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
      }
    }
    txt(s, x + b + 60, y + 50, ['A', 'B', 'C'][n], { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 30 });
  });
  name(s, 320, 254, 'Linien: Fasern im Werkstoff. Kreise: Körner');
  return gross(s);
}

/** Flansch mit Zapfen (Ansicht), gestrichelt der volle Rohling zum Drehen. */
export function flansch(o: { D: number; t: number; d: number; l: number; Dr: number; Lr: number }): S {
  const s = blatt(380, 'Flansch mit Zapfen und Rohling zum Drehen');
  const k = Math.min(380 / o.Lr, 230 / o.Dr), cy = 178, xr = 320 - (o.Lr * k) / 2, x = xr + ((o.Lr - o.t - o.l) / 2) * k;
  rect(s, xr, cy - (o.Dr * k) / 2, o.Lr * k, o.Dr * k, { fill: '#f4f6f8', stroke: C.GRAU, 'stroke-dasharray': '8 5', 'stroke-width': 1.4 });
  rect(s, x + o.t * k, cy - (o.d * k) / 2, o.l * k, o.d * k);
  rect(s, x, cy - (o.D * k) / 2, o.t * k, o.D * k);
  mittellinie(s, xr - 12, cy, xr + o.Lr * k + 12, cy);
  const yu = cy + (o.Dr * k) / 2;
  massH(s, x, x + o.t * k, yu + 38, `${o.t}`, cy + (o.D * k) / 2 + 2);
  massH(s, x + o.t * k, x + (o.t + o.l) * k, yu + 38, `${o.l}`, cy + (o.d * k) / 2 + 2);
  massV(s, cy - (o.D * k) / 2, cy + (o.D * k) / 2, xr - 44, `⌀${o.D}`, x - 2);
  massV(s, cy - (o.d * k) / 2, cy + (o.d * k) / 2, xr + o.Lr * k + 48, `⌀${o.d}`, x + (o.t + o.l) * k + 2);
  name(s, 320, cy - (o.Dr * k) / 2 - 12, 'Rohling Drehen');
  return gross(s);
}

/** Fliesspressen: Platine links, Hülse rechts (im Schnitt). Nicht massstäblich. */
export function fliessHuelse(o: { D: string; h0: string; w: string; b: string; H?: string }): S {
  const s = blatt(380, 'Platine und fliessgepresste Hülse');
  const sch = { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.6 };
  rect(s, 80, 250, 150, 44, sch);
  mittellinie(s, 155, 236, 155, 308);
  massH(s, 80, 230, 210, o.D, 246);
  massV(s, 250, 294, 48, '', 76);
  blau(s, 24, 322, o.h0, 'start'); // waagrecht unter der kurzen Masslinie
  name(s, 155, 344, 'Platine');
  line(s, 262, 272, 320, 272, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  const x = 370, w = 150, y = 74, h = 220, t = 13, b = 22;
  pfad(s, `M ${x} ${y} H ${x + t} V ${y + h - b} H ${x + w - t} V ${y} H ${x + w} V ${y + h} H ${x} Z`, sch);
  line(s, x + t, y, x + w - t, y, { stroke: C.INK, 'stroke-width': 1.6 });
  mittellinie(s, x + w / 2, y - 12, x + w / 2, y + h + 14);
  massV(s, y, y + h, x + w + 52, o.H ?? 'H', x + w + 4);
  // Wanddicke: Pfeile von aussen
  line(s, x - 34, 130, x, 130, { ...DUENN, 'marker-end': ref(s, 'D') });
  line(s, x + t + 34, 130, x + t, 130, { ...DUENN, 'marker-end': ref(s, 'D') });
  blau(s, x - 38, 137, o.w, 'end');
  // Bodendicke
  const xb = x + t + 16;
  line(s, xb, y + h - b - 34, xb, y + h - b, { ...DUENN, 'marker-end': ref(s, 'D') });
  line(s, xb, y + h + 30, xb, y + h, { ...DUENN, 'marker-end': ref(s, 'D') });
  blau(s, xb + 10, y + h - b - 16, o.b, 'start'); freistellen(s);
  massH(s, x, x + w, 42, o.D, y - 4);
  name(s, x + w / 2 + 30, 344, 'Hülse');
  return gross(s);
}

/** Schmiedebereich unlegierter Stähle: [C-Gehalt in %, Anfangs-, Endschmiedetemperatur in °C]. Aus FK S. 119, Bild 2 abgelesen, gerundet. */
export const SCHMIEDE: [number, number, number][] = [
  [0.1, 1250, 850], [0.2, 1200, 830], [0.4, 1150, 800], [0.6, 1090, 775], [0.8, 1050, 760], [1.0, 1010, 750], [1.2, 990, 745],
];
/** Temperaturgrenze (spalte 1 = Anfang, 2 = Ende) bei Kohlenstoffgehalt c, zwischen den Punkten gerade verbunden. */
export function schmiedeT(c: number, spalte: 1 | 2): number {
  const i = Math.max(1, SCHMIEDE.findIndex((z) => c <= z[0] + 1e-9)), a = SCHMIEDE[i - 1], b = SCHMIEDE[i];
  return a[spalte] + ((c - a[0]) / (b[0] - a[0])) * (b[spalte] - a[spalte]);
}
/** Diagramm Schmiedebereich, optional mit Ableselinie beim C-Gehalt. */
export function schmiedeDiagramm(o: { c?: number } = {}): S {
  const s = blatt(410, 'Schmiedebereich unlegierter Stähle');
  const X = (c: number) => 100 + c * 400, Y = (T: number) => 40 + ((1300 - T) / 600) * 290;
  for (let T = 700; T <= 1300; T += 50) line(s, X(0), Y(T), X(1.25), Y(T), { stroke: T % 100 ? '#e6eaee' : '#c3cad2' });
  for (let i = 0; i <= 12; i++) line(s, X(i / 10), Y(1300), X(i / 10), Y(700), { stroke: i % 2 ? '#e6eaee' : '#c3cad2' });
  const kurve = (sp: 1 | 2) => SCHMIEDE.map((z) => `${X(z[0]).toFixed(1)} ${Y(z[sp]).toFixed(1)}`);
  pfad(s, `M ${[...kurve(1), ...kurve(2).reverse()].join(' L ')} Z`, { fill: '#f6c9a8', 'fill-opacity': 0.55, stroke: 'none' });
  for (const sp of [1, 2] as const) pfad(s, `M ${kurve(sp).join(' L ')}`, { stroke: C.V, 'stroke-width': 3 });
  line(s, X(0), Y(700), X(1.25) + 24, Y(700), { 'stroke-width': 2 }); line(s, X(0), Y(700), X(0), Y(1300) - 10, { 'stroke-width': 2 });
  for (let T = 700; T <= 1300; T += 100) txt(s, X(0) - 10, Y(T) + 7, String(T), { 'text-anchor': 'end' });
  for (let i = 0; i <= 12; i += 2) txt(s, X(i / 10), Y(700) + 28, fmt(i / 10, 1), { 'text-anchor': 'middle' });
  txt(s, X(0) - 10, 22, '°C', { 'text-anchor': 'end' });
  name(s, X(0.62), Y(700) + 60, 'Kohlenstoffgehalt in %');
  name(s, X(0.62), Y(1185), 'Anfangsschmiedetemperatur', 'start'); name(s, X(0.64), Y(800), 'Endschmiedetemperatur', 'start');
  txt(s, X(0.9), Y(910), 'Schmiedebereich', { 'text-anchor': 'middle', 'font-weight': 600 });
  if (o.c !== undefined) line(s, X(o.c), Y(700), X(o.c), Y(1300), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
  return gross(s);
}

// ======================= Tiefziehen =======================

/** Niederhalter auf Druckfedern: Ziehring oben, Ziehstempel unten fest, Ronde dazwischen (Beginn des Ziehens). */
export function niederhalterFedern(): S {
  const s = blatt(460, 'Niederhalter mit Druckfedern');
  const cx = 320, rs = 80, ri = 92;
  // Ziehring (oben, fährt nach unten), Kante mit Radius r_r
  for (const v of [-1, 1]) {
    pfad(s, `M ${cx + v * ri} 70 L ${cx + v * ri} 134 Q ${cx + v * ri} 158 ${cx + v * (ri + 24)} 158 L ${cx + v * 220} 158 L ${cx + v * 220} 70 Z`, { fill: ref(s, 'hat') });
    wz(s, v < 0 ? cx - 220 : cx + rs + 4, 168, 220 - rs - 4, 40); // Niederhalter
    // Druckfeder zwischen Niederhalter und Grundplatte (Sinnbild)
    const fx = cx + v * 170, y0 = 208, y1 = 346, n = 8;
    pfad(s, `M ${fx} ${y0} ` + Array.from({ length: n }, (_, i) => `L ${fx + (i % 2 ? -20 : 20)} ${(y0 + ((i + 0.5) * (y1 - y0)) / n).toFixed(1)}`).join(' ') + ` L ${fx} ${y1}`, { stroke: C.INK, 'stroke-width': 2.4 });
  }
  line(s, cx - ri, 70, cx + ri, 70, { stroke: C.INK, 'stroke-width': 2 }); // Kante der offenen Bohrung im Ziehring
  wz(s, cx - rs, 168, 2 * rs, 178); // Ziehstempel
  wz(s, cx - 240, 346, 480, 44); // Grundplatte
  rect(s, cx - 200, 158, 400, 10); // Ronde
  mittellinie(s, cx, 56, cx, 404);
  kraft(s, cx + 180, 20, cx + 180, 64, 'F_N', cx + 192, 48);
  kraft(s, cx - 180, 20, cx - 180, 64);
  // Masszahlen neben der Mittellinie
  massH(s, cx - rs, cx + rs, 270, '', 262);
  s.append(el('rect', { x: cx + 18, y: 240, width: 40, height: 26, fill: '#fff' }));
  massH(s, cx - ri - 24, cx + ri + 24, 100, '', 156);
  massH(s, cx - 200, cx + 200, 432, '', 170);
  blau(s, cx + 38, 260, 'd_1', 'middle'); blau(s, cx + 38, 92, 'd_N', 'middle'); blau(s, cx + 38, 424, 'D', 'middle');
  name(s, cx - 232, 90, 'Ziehring', 'end'); name(s, cx + 232, 196, 'Nieder-', 'start'); name(s, cx + 232, 220, 'halter', 'start');
  name(s, cx + 204, 290, 'Feder', 'start'); name(s, cx - 232, 168, 'Ronde', 'end');
  return gross(s);
}
