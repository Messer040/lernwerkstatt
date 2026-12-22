// Karte «Masse setzen: Drehteile» (bd1–bd8). Eigene Teile und Masse, Niveau wie Klausur Bemassung vom 12.05.2026.
// Quellen: NA S. 57–68 (Masseintragung), S. 51 (Halbschnitt), TB S. 78–80 (Fasen, Nuten, Gewinde), S. 90 (Gewindefreistich),
// S. 253 (Passfedernut), S. 279 (Sicherungsscheibe), TopDesign S. 77–85 (Fasen im Längenmass, Drehteile parallel bemassen).
// Bildreferenzen: NA Fig. 57/4, 58/4, 63/4, 66/1–66/3; TB S. 79/80; Bildkatalog K0060, K0218.
import { task, type MassOrt, type Task } from '../../../core/types';
import { C, LB, MASS, blatt, el, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { freistichText } from '../gewinde/daten';

type S = SVGSVGElement;
type P2 = [number, number];
const B = LB.breit + 0.4, FARBE = '#eef2f7';
/** Abstand erste Masslinie – Kante und Masslinie – Masslinie (mind. 30 und 21; für den Finger grösser). */
const A = 34;
const wahl = <T,>(v: T[]): T => v[Math.floor(Math.random() * v.length)];
const HINT = (m: Record<string, string>) => m;
const z = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');

const kante = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': B });
const flaeche = (s: S, pts: P2[], fill: string = FARBE) => s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'miter' }));
const pfad = (s: S, d: string, fill: string = FARBE) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': B }));

function schraffur(s: S): string {
  const id = `${s.getAttribute('data-mid')}bd`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
    el('rect', { width: 10, height: 10, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: C.INK, 'stroke-width': 1 })));
  return `url(#${id})`;
}

// ---------- Orte ----------
const h = (id: string, x1: number, x2: number, y: number, ya: number, yb: number, msg: string): MassOrt => ({ id, lage: { art: 'h', x1, x2, y, ya, yb }, msg });
const v = (id: string, y1: number, y2: number, x: number, xa: number, msg: string): MassOrt => ({ id, lage: { art: 'v', y1, y2, x, xa }, msg });

/** Masszahl. «32 +0,1/0» wird mit gestapelten Abmassen geschrieben (NA Fig. 68/3). */
function zahl(s: S, x: number, y: number, label: string, o: Record<string, string | number> = {}) {
  const m = /^(\S+) (\+[\d,]+)\/0$/.exec(label);
  if (!m) return void txt(s, x, y, label, { 'text-anchor': 'middle', fill: C.L, 'font-size': MASS.schrift, ...o });
  const br = (w: string, g: number) => [...w].reduce((q, c) => q + (c === ',' ? 0.28 : 0.6) * g, 0);
  const n = br(m[1], 18), b = n + 4 + br(m[2], 14), x0 = x - b / 2;
  const t = (dx: number, dy: number, w: string, g: number) => { const e = el('tspan', { x: x0 + dx, y: y + dy, 'font-size': g }); e.textContent = w; return e; };
  s.append(el('text', { x: x0, y, fill: C.L, 'font-size': 18, ...o }, t(0, 0, m[1], 18), t(n + 3, -10, m[2], 14), t(n + 12, 4, '0', 14)));
}
/** Waagrechtes Mass mit Platz für gestapelte Abmasse. */
const hTol = (id: string, x1: number, x2: number, y: number, ya: number, yb: number, msg: string): MassOrt => ({
  id, msg, lage: { art: 'frei', x: (x1 + x2) / 2, y, zeichne: (s, label) => { massH(s, x1, x2, y, '', ya, yb); zahl(s, (x1 + x2) / 2, y - MASS.zahlAbstand, label); } },
});
/** Schmales Mass waagrecht: Pfeile von aussen, Masszahl über der Verlängerung (NA Fig. 59/2). seite 1 = rechts, −1 = links. */
function hAussen(id: string, x1: number, x2: number, y: number, ya: number, yb: number, msg: string, len = 60, seite: 1 | -1 = 1): MassOrt {
  const mitte = seite > 0 ? x2 + 10 + len / 2 : x1 - 10 - len / 2;
  return {
    id, msg, lage: { art: 'frei', x: mitte, y, zeichne: (s, label) => {
      const d = y < ya ? -MASS.ueberstand : MASS.ueberstand, pf = { 'marker-end': ref(s, 'D') };
      line(s, x1, ya, x1, y + d); line(s, x2, yb, x2, y + d); line(s, x1, y, x2, y);
      line(s, x1 - (seite < 0 ? 10 + len : 20), y, x1, y, pf); line(s, x2 + (seite > 0 ? 10 + len : 20), y, x2, y, pf);
      zahl(s, mitte + 2 * seite, y - MASS.zahlAbstand, label);
    } },
  };
}
/** Schmales Mass senkrecht: Pfeile von aussen, Masszahl über der Verlängerung nach unten. */
function vAussen(id: string, y1: number, y2: number, x: number, xa: number, msg: string, len = 56): MassOrt {
  const my = y2 + 10 + len / 2;
  return {
    id, msg, lage: { art: 'frei', x, y: my, zeichne: (s, label) => {
      const d = x < xa ? -MASS.ueberstand : MASS.ueberstand, pf = { 'marker-end': ref(s, 'D') };
      line(s, xa, y1, x + d, y1); line(s, xa, y2, x + d, y2); line(s, x, y1, x, y2);
      line(s, x, y1 - 20, x, y1, pf); line(s, x, y2 + 10 + len, x, y2, pf);
      zahl(s, x - MASS.zahlAbstand, my + 2, label, { transform: `rotate(-90 ${x - MASS.zahlAbstand} ${my + 2})` });
    } },
  };
}
/** Hinweislinie mit Pfeil auf die Kante und waagrechter Bezugslinie. knie → ende trägt den Text. */
function hinweis(id: string, spitze: P2, knie: P2, laenge: number, msg: string): MassOrt {
  const x2 = knie[0] + laenge, xm = (knie[0] + x2) / 2;
  return { id, msg, lage: { art: 'frei', x: xm, y: knie[1], zeichne: (s, label) => {
    line(s, knie[0], knie[1], spitze[0], spitze[1], { 'marker-end': ref(s, 'D') });
    line(s, knie[0], knie[1], x2, knie[1]);
    zahl(s, xm, knie[1] - MASS.zahlAbstand, label);
  } } };
}
/** Halbes ⌀-Mass: Masslinie von y1 (ohne Pfeil) bis y2 (Pfeil an der Kante), NA Fig. 57/4. */
function halb(id: string, y1: number, y2: number, x: number, xa: number, msg: string, tippY: number): MassOrt {
  return { id, msg, lage: { art: 'frei', x, y: tippY, zeichne: (s, label) => {
    line(s, xa, y2, x + (x < xa ? -MASS.ueberstand : MASS.ueberstand), y2);
    line(s, x, y1, x, y2, { 'marker-end': ref(s, 'D') });
    zahl(s, x - MASS.zahlAbstand, tippY, label, { transform: `rotate(-90 ${x - MASS.zahlAbstand} ${tippY})` });
  } } };
}

// ---------- bd1: abgesetzter Zapfen, fertigungsgerecht ----------
interface Welle { L: number; a: number; b: number; D: number; d1: number; d2: number }
const W1: Welle[] = [
  { L: 70, a: 44, b: 28, D: 30, d1: 20, d2: 14 },
  { L: 64, a: 43, b: 25, D: 28, d1: 20, d2: 12 },
  { L: 80, a: 52, b: 33, D: 34, d1: 26, d2: 18 },
];
function bd1Geo(p: Welle) {
  const k = 320 / p.L, xe = 460, cy = 210;
  return { k, cy, x0: xe - p.L * k, xa: xe - p.a * k, xb: xe - p.b * k, xe, R: (p.D * k) / 2, r1: (p.d1 * k) / 2, r2: (p.d2 * k) / 2 };
}
function bd1Bild(p: Welle): S {
  const s = blatt(460, 'Abgesetzter Zapfen in der Ansicht'), g = bd1Geo(p), { cy } = g;
  flaeche(s, [[g.x0, cy - g.R], [g.xa, cy - g.R], [g.xa, cy - g.r1], [g.xb, cy - g.r1], [g.xb, cy - g.r2], [g.xe, cy - g.r2], [g.xe, cy + g.r2], [g.xb, cy + g.r2], [g.xb, cy + g.r1], [g.xa, cy + g.r1], [g.xa, cy + g.R], [g.x0, cy + g.R]]);
  kante(s, g.xa, cy - g.R, g.xa, cy + g.R); kante(s, g.xb, cy - g.r1, g.xb, cy + g.r1);
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  return gross(s, 18);
}

// ---------- bd2: Passfedernut ----------
interface Nut { d: number; D: number; b: number; t: number; tol: string; L: number; a: number; l: number }
const W2: Nut[] = [ // b und t nach TB S. 253, l aus der Reihe der Nennlängen
  { d: 30, D: 42, b: 8, t: 4, tol: 'P9', L: 52, a: 9, l: 32 },
  { d: 36, D: 50, b: 10, t: 5, tol: 'P9', L: 60, a: 11, l: 36 },
  { d: 25, D: 34, b: 8, t: 4, tol: 'N9', L: 46, a: 8, l: 28 },
];
function bd2Geo(p: Nut) {
  const k = 186 / p.L, x0 = 100, xb = x0 + 8 * k, xe = xb + p.L * k, r = (p.d * k) / 2, R = (p.D * k) / 2, w = (p.b * k) / 2;
  const cx = xe + 34 + 46 + r, cy = 210;
  return { k, cy, x0, xb, xe, r, R, w, n2: xe - p.a * k, n1: xe - (p.a + p.l) * k, cx, grund: cx + r - p.t * k, mund: cx + Math.sqrt(r * r - w * w) };
}
function bd2Bild(p: Nut): S {
  const s = blatt(460, 'Welle mit Passfedernut, Ansicht und Schnitt'), g = bd2Geo(p), { cy } = g, hat = schraffur(s);
  flaeche(s, [[g.x0, cy - g.R], [g.xb, cy - g.R], [g.xb, cy - g.r], [g.xe, cy - g.r], [g.xe, cy + g.r], [g.xb, cy + g.r], [g.xb, cy + g.R], [g.x0, cy + g.R]]);
  kante(s, g.xb, cy - g.R, g.xb, cy + g.R);
  s.append(el('rect', { x: g.n1, y: cy - g.w, width: g.n2 - g.n1, height: 2 * g.w, rx: g.w, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  // Schnittebene A–A: kurze breite Striche, Pfeile zeigen in Blickrichtung (nach rechts)
  const xs = (g.n1 + g.n2) / 2;
  for (const q of [-1, 1]) {
    const y1 = cy + q * (g.r + 6), y2 = cy + q * (g.r + 20);
    line(s, xs, y1, xs, y2, { 'stroke-width': B + 0.6 });
    line(s, xs - 26, y2 - q * 4, xs, y2 - q * 4, { 'marker-end': ref(s, 'D') });
    txt(s, xs - 34, y2 + (q < 0 ? 0 : 6), 'A', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' });
  }
  // Schnitt A–A: Blick von links, die Nut (vorne) liegt rechts
  pfad(s, `M${g.mund},${cy - g.w} A${g.r},${g.r} 0 1 0 ${g.mund},${cy + g.w} L${g.grund},${cy + g.w} L${g.grund},${cy - g.w} Z`, hat);
  mittellinie(s, g.cx - g.r - 12, cy, g.cx + g.r + 12, cy); mittellinie(s, g.cx, cy - g.r - 12, g.cx, cy + g.r + 12);
  txt(s, g.cx, cy - g.r - 72, 'A–A', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' });
  return gross(s, 18);
}

// ---------- bd3: Bolzen mit Gewinde und Freistich ----------
interface Gewinde { M: number; kern: number; dg: number; g: number; l: number; b: number; L: number; D: number; d: number }
const W3: Gewinde[] = [ // kern = d₃ (TB S. 214), dg und Freistich TB S. 90
  { M: 16, kern: 13.55, dg: 13, g: 17, l: 24, b: 34, L: 80, D: 40, d: 20 },
  { M: 12, kern: 9.85, dg: 9.4, g: 14, l: 20, b: 29, L: 72, D: 32, d: 16 },
  { M: 20, kern: 16.93, dg: 16.4, g: 21, l: 30, b: 42, L: 96, D: 48, d: 26 },
];
function bd3Geo(p: Gewinde) {
  const k = 312 / p.L, x0 = 170, cy = 215;
  return { k, cy, x0, xg: x0 + p.g * k, xl: x0 + p.l * k, xb: x0 + p.b * k, xe: x0 + 312, m: (p.M * k) / 2, c: ((p.M - p.kern) * k) / 2, rk: (p.kern * k) / 2, rf: (p.dg * k) / 2, R: (p.D * k) / 2, r: (p.d * k) / 2 };
}
function bd3Bild(p: Gewinde): S {
  const s = blatt(480, 'Bolzen mit Gewinde, Freistich und Bund'), g = bd3Geo(p), { cy } = g, e = (g.m - g.rf) * 1.73, q = 4;
  const seite = (v0: 1 | -1) => {
    const y = (r: number) => cy + v0 * r;
    return v0 < 0
      ? `M${g.x0},${y(g.m - g.c)} L${g.x0 + g.c},${y(g.m)} L${g.xg},${y(g.m)} L${g.xg + e - 2},${y(g.rf + 1)} Q${g.xg + e},${y(g.rf)} ${g.xg + e + 2},${y(g.rf)} L${g.xl - q},${y(g.rf)} Q${g.xl},${y(g.rf)} ${g.xl},${y(g.rf + q)} L${g.xl},${y(g.R)} L${g.xb},${y(g.R)} L${g.xb},${y(g.r)} L${g.xe},${y(g.r)}`
      : ` L${g.xe},${y(g.r)} L${g.xb},${y(g.r)} L${g.xb},${y(g.R)} L${g.xl},${y(g.R)} L${g.xl},${y(g.rf + q)} Q${g.xl},${y(g.rf)} ${g.xl - q},${y(g.rf)} L${g.xg + e + 2},${y(g.rf)} Q${g.xg + e},${y(g.rf)} ${g.xg + e - 2},${y(g.rf + 1)} L${g.xg},${y(g.m)} L${g.x0 + g.c},${y(g.m)} L${g.x0},${y(g.m - g.c)} Z`;
  };
  pfad(s, seite(-1) + seite(1));
  kante(s, g.x0 + g.c, cy - g.m, g.x0 + g.c, cy + g.m); kante(s, g.xg, cy - g.m, g.xg, cy + g.m);
  kante(s, g.xl, cy - g.R, g.xl, cy + g.R); kante(s, g.xb, cy - g.R, g.xb, cy + g.R);
  line(s, g.x0, cy - g.rk, g.xg, cy - g.rk); line(s, g.x0, cy + g.rk, g.xg, cy + g.rk);
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  massV(s, cy - g.r, cy + g.r, g.xe + A, `⌀${p.d}`, g.xe); massV(s, cy - g.R, cy + g.R, g.xe + 2 * A, `⌀${p.D}`, g.xb);
  return gross(s, 18);
}

// ---------- bd4: Flanschbuchse im Vollschnitt ----------
interface Buchse { L: number; f: number; t: number; D: number; d: number; di: number; ds: number }
const W4: Buchse[] = [
  { L: 50, f: 10, t: 18, D: 54, d: 40, di: 20, ds: 30 },
  { L: 46, f: 12, t: 15, D: 50, d: 36, di: 16, ds: 26 },
  { L: 56, f: 13, t: 20, D: 58, d: 44, di: 24, ds: 34 },
];
function bd4Geo(p: Buchse) {
  const k = 230 / p.L, x0 = 170, cy = 240;
  return { k, cy, x0, xf: x0 + p.f * k, xs: x0 + (p.L - p.t) * k, xe: x0 + 230, R: (p.D * k) / 2, r: (p.d * k) / 2, ri: (p.di * k) / 2, rs: (p.ds * k) / 2 };
}
function bd4Bild(p: Buchse): S {
  const s = blatt(480, 'Flanschbuchse im Vollschnitt'), g = bd4Geo(p), { cy } = g, hat = schraffur(s);
  for (const q of [-1, 1]) flaeche(s, [[g.x0, cy + q * g.R], [g.xf, cy + q * g.R], [g.xf, cy + q * g.r], [g.xe, cy + q * g.r], [g.xe, cy + q * g.rs], [g.xs, cy + q * g.rs], [g.xs, cy + q * g.ri], [g.x0, cy + q * g.ri]], hat);
  // Kanten der offenen Bohrung hinter dem Schnitt
  kante(s, g.x0, cy - g.ri, g.x0, cy + g.ri); kante(s, g.xs, cy - g.rs, g.xs, cy + g.rs); kante(s, g.xe, cy - g.rs, g.xe, cy + g.rs);
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  massV(s, cy - g.R, cy + g.R, g.x0 - 2 * A, `⌀${p.D}`, g.x0);
  return gross(s, 18);
}

// ---------- bd5: Fase und Radius ----------
interface Zapfen { l: number; f: number; R: number; d: number; D: number; b: number }
const W5: Zapfen[] = [
  { l: 38, f: 3, R: 4, d: 22, D: 36, b: 12 },
  { l: 40, f: 3, R: 5, d: 24, D: 40, b: 11 },
  { l: 35, f: 4, R: 3, d: 26, D: 38, b: 10 },
];
function bd5Geo(p: Zapfen) {
  const k = 5, x0 = 110, xb = x0 + p.b * k, cy = 200;
  return { k, cy, x0, xb, xe: xb + p.l * k, f: p.f * k, rr: p.R * k, r: (p.d * k) / 2, R: (p.D * k) / 2 };
}
function bd5Bild(p: Zapfen): S {
  const s = blatt(460, 'Zapfen mit Fase und Radius'), g = bd5Geo(p), { cy } = g;
  pfad(s, `M${g.x0},${cy - g.R} L${g.xb},${cy - g.R} L${g.xb},${cy - g.r - g.rr} A${g.rr},${g.rr} 0 0 0 ${g.xb + g.rr},${cy - g.r} L${g.xe - g.f},${cy - g.r} L${g.xe},${cy - g.r + g.f} L${g.xe},${cy + g.r - g.f} L${g.xe - g.f},${cy + g.r} L${g.xb + g.rr},${cy + g.r} A${g.rr},${g.rr} 0 0 0 ${g.xb},${cy + g.r + g.rr} L${g.xb},${cy + g.R} L${g.x0},${cy + g.R} Z`);
  kante(s, g.xb, cy - g.R, g.xb, cy + g.R); kante(s, g.xe - g.f, cy - g.r, g.xe - g.f, cy + g.r);
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  massV(s, cy - g.R, cy + g.R, g.x0 - A, `⌀${p.D}`, g.x0);
  massH(s, g.x0, g.xb, cy - g.R - A, z(p.b), cy - g.R);
  return gross(s, 18);
}

// ---------- bd6: Kegelzapfen ----------
interface Kegel { D: number; n: number; l: number; b: number; E: number; m: number; z: number }
const W6: Kegel[] = [
  { D: 30, n: 5, l: 40, b: 10, E: 40, m: 20, z: 16 },
  { D: 32, n: 4, l: 36, b: 12, E: 44, m: 22, z: 18 },
  { D: 26, n: 6, l: 42, b: 8, E: 36, m: 16, z: 14 },
];
function bd6Geo(p: Kegel) {
  const L = p.l + p.b + p.m, k = 300 / L, x0 = 150, cy = 210;
  return { L, k, cy, x0, x1: x0 + p.l * k, x2: x0 + (p.l + p.b) * k, xe: x0 + 300, d: p.D - p.l / p.n, rd: ((p.D - p.l / p.n) * k) / 2, rD: (p.D * k) / 2, R: (p.E * k) / 2, r: (p.z * k) / 2 };
}
function bd6Bild(p: Kegel): S {
  const s = blatt(470, 'Kegelzapfen mit Bund'), g = bd6Geo(p), { cy } = g;
  flaeche(s, [[g.x0, cy - g.rd], [g.x1, cy - g.rD], [g.x1, cy - g.R], [g.x2, cy - g.R], [g.x2, cy - g.r], [g.xe, cy - g.r], [g.xe, cy + g.r], [g.x2, cy + g.r], [g.x2, cy + g.R], [g.x1, cy + g.R], [g.x1, cy + g.rD], [g.x0, cy + g.rd]]);
  kante(s, g.x1, cy - g.R, g.x1, cy + g.R); kante(s, g.x2, cy - g.R, g.x2, cy + g.R);
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  massV(s, cy - g.rD, cy + g.rD, g.x0 - 2 * A, `⌀${p.D}`, g.x1);
  // Verjüngung: Sinnbild auf der Bezugslinie, Spitze zeigt zum kleinen ⌀ (TB S. 79)
  const tx = g.x0 + 0.62 * (g.x1 - g.x0), ty = cy - g.rd - 0.62 * (g.rD - g.rd), ky = cy - g.R - 26;
  line(s, tx - 20, ky, tx, ty, { 'marker-end': ref(s, 'D') }); line(s, tx - 20, ky, tx - 116, ky);
  s.append(el('polygon', { points: `${tx - 108},${ky} ${tx - 82},${ky - 8} ${tx - 82},${ky + 8}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
  txt(s, tx - 50, ky - 6, `1:${p.n}`, { 'font-size': 18, fill: C.L, 'text-anchor': 'middle' });
  return gross(s, 18);
}

// ---------- bd7: Funktionsmass am Lagerbolzen ----------
interface Bolzen { F: number; l: number; b: number; d: number; D: number; d2: number; m: number; tm: string; s: number; d3: number }
const W7: Bolzen[] = [ // d2, m, s, d3 nach TB S. 279
  { F: 32, l: 38, b: 8, d: 16, D: 26, d2: 12, m: 1.35, tm: '+0,08', s: 1.3, d3: 23.4 },
  { F: 28, l: 33, b: 7, d: 12, D: 22, d2: 9, m: 1.15, tm: '+0,05', s: 1.1, d3: 18.8 },
  { F: 35, l: 42, b: 9, d: 20, D: 32, d2: 15, m: 1.55, tm: '+0,08', s: 1.5, d3: 29.4 },
];
function bd7Geo(p: Bolzen) {
  const k = 300 / (p.l + p.b), x0 = 120, xb = x0 + p.b * k, cy = 150;
  return { k, cy, x0, xb, xe: x0 + 300, na: xb + p.F * k, ni: xb + (p.F - p.m) * k, r: (p.d * k) / 2, R: (p.D * k) / 2, rn: (p.d2 * k) / 2 };
}
function bolzenForm(s: S, p: Bolzen) {
  const g = bd7Geo(p), { cy } = g;
  flaeche(s, [[g.x0, cy - g.R], [g.xb, cy - g.R], [g.xb, cy - g.r], [g.ni, cy - g.r], [g.ni, cy - g.rn], [g.na, cy - g.rn], [g.na, cy - g.r], [g.xe, cy - g.r], [g.xe, cy + g.r], [g.na, cy + g.r], [g.na, cy + g.rn], [g.ni, cy + g.rn], [g.ni, cy + g.r], [g.xb, cy + g.r], [g.xb, cy + g.R], [g.x0, cy + g.R]]);
  kante(s, g.xb, cy - g.R, g.xb, cy + g.R); kante(s, g.ni, cy - g.r, g.ni, cy + g.r); kante(s, g.na, cy - g.r, g.na, cy + g.r);
  return g;
}
function bd7Bild(p: Bolzen): S {
  const s = blatt(490, 'Lagerbolzen mit Einstich'), g = bolzenForm(s, p);
  mittellinie(s, g.x0 - 14, g.cy, g.xe + 10, g.cy);
  massV(s, g.cy - g.R, g.cy + g.R, g.x0 - A, `⌀${p.D}`, g.x0);
  return gross(s, 18);
}
/** Zusammenbau: Rolle zwischen Bund und Sicherungsscheibe. Die Scheibe liegt aussen an der Nutflanke an. */
function bd7Zusammen(p: Bolzen): S {
  const s = blatt(300, 'Bolzen mit Rolle und Sicherungsscheibe'), hat = schraffur(s), g = bolzenForm(s, p), { cy } = g;
  const xs = g.na - p.s * g.k, Ra = (p.d3 * g.k) / 2, Rr = Math.min(Ra + 12, 126);
  for (const q of [-1, 1]) {
    flaeche(s, [[g.xb, cy + q * g.r], [xs, cy + q * g.r], [xs, cy + q * Rr], [g.xb, cy + q * Rr]], hat);
    flaeche(s, [[xs, cy + q * g.rn], [g.na, cy + q * g.rn], [g.na, cy + q * Ra], [xs, cy + q * Ra]], C.STAHL);
  }
  flaeche(s, [[xs, cy - Ra], [g.na, cy - Ra], [g.na, cy + Ra], [xs, cy + Ra]], C.STAHL);
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  line(s, g.na, cy - Ra + 14, g.na + 34, cy - Ra - 6, { 'marker-start': ref(s, 'D') });
  txt(s, g.na + 38, cy - Ra - 2, 'Sicherungsscheibe', { 'font-size': 18 });
  const mx = (g.xb + xs) / 2;
  s.append(el('rect', { x: mx - 28, y: cy - g.r - 34, width: 56, height: 24, fill: '#fff' }));
  txt(s, mx, cy - g.r - 16, 'Rolle', { 'font-size': 18, 'text-anchor': 'middle' });
  txt(s, g.x0 + 18, cy + g.R + 26, 'Bolzen', { 'font-size': 18, 'text-anchor': 'middle' });
  return gross(s, 18);
}

// ---------- bd8: Halbschnitt ----------
const W8: Buchse[] = [
  { L: 46, f: 12, t: 14, D: 60, d: 46, di: 24, ds: 34 },
  { L: 50, f: 14, t: 18, D: 58, d: 44, di: 20, ds: 32 },
  { L: 44, f: 10, t: 15, D: 56, d: 42, di: 22, ds: 32 },
];
function bd8Geo(p: Buchse) {
  const k = 200 / p.L, x0 = 200, cy = 232;
  return { k, cy, x0, xf: x0 + p.f * k, xs: x0 + (p.L - p.t) * k, xe: x0 + 200, R: (p.D * k) / 2, r: (p.d * k) / 2, ri: (p.di * k) / 2, rs: (p.ds * k) / 2 };
}
function bd8Bild(p: Buchse): S {
  const s = blatt(490, 'Lagerbuchse im Halbschnitt'), g = bd8Geo(p), { cy } = g, hat = schraffur(s);
  // oben Ansicht (ohne verdeckte Kanten), unten Schnitt (TB S. 74)
  s.append(el('polygon', { points: `${g.x0},${cy} ${g.x0},${cy - g.R} ${g.xf},${cy - g.R} ${g.xf},${cy - g.r} ${g.xe},${cy - g.r} ${g.xe},${cy}`, fill: FARBE, stroke: 'none' }));
  s.append(el('polyline', { points: `${g.x0},${cy} ${g.x0},${cy - g.R} ${g.xf},${cy - g.R} ${g.xf},${cy - g.r} ${g.xe},${cy - g.r} ${g.xe},${cy}`, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  kante(s, g.xf, cy - g.R, g.xf, cy);
  flaeche(s, [[g.x0, cy + g.R], [g.xf, cy + g.R], [g.xf, cy + g.r], [g.xe, cy + g.r], [g.xe, cy + g.rs], [g.xs, cy + g.rs], [g.xs, cy + g.ri], [g.x0, cy + g.ri]], hat);
  kante(s, g.x0, cy, g.x0, cy + g.ri); kante(s, g.xs, cy, g.xs, cy + g.rs); kante(s, g.xe, cy, g.xe, cy + g.rs);
  mittellinie(s, g.x0 - 14, cy, g.xe + 10, cy);
  massV(s, cy - g.R, cy + g.R, g.x0 - 4 * A + 4, `⌀${p.D}`, g.x0);
  massH(s, g.x0, g.xf, cy - g.R - A, z(p.f), cy - g.R);
  return gross(s, 18);
}

/** Knöpfe nach Zahlenwert ordnen, damit die Reihenfolge das überflüssige Mass nicht verrät. */
const wert = (label: string) => Number(/\d+(?:,\d+)?/.exec(label)?.[0].replace(',', '.') ?? 0);
const ordnen = (t: Task): Task => ({
  ...t, asks: (p) => t.asks(p).map((a) => (a.kind === 'masse' ? { ...a, masse: [...a.masse].sort((x, y) => wert(x.label) - wert(y.label)) } : a)),
});

const ROH: Task[] = [
  task<Welle & { zuviel: 0 | 1 }>({
    id: 'bd1', karte: 'masse-dreh', stufe: 1, familie: 'bild', title: 'Abgesetzter Zapfen: fertigungsgerecht bemassen',
    gen: () => ({ ...wahl(W1), zuviel: wahl<0 | 1>([0, 1]) }),
    text: () => 'Der Zapfen wird auf der Drehmaschine gefertigt. Zuerst wird die <b>rechte Stirnfläche</b> plangedreht. Von dort aus misst man jeden Absatz. Setze die Masse. <b>Ein Mass ist überflüssig.</b>',
    asks: (p) => {
      const g = bd1Geo(p), { cy } = g, u = cy + g.R, o = cy - g.R;
      const zv = p.zuviel ? p.L - p.a : p.a - p.b;
      return [{
        kind: 'masse' as const, k: 'Masse setzen', basis: () => bd1Bild(p),
        orte: [
          h('b', g.xb, g.xe, u + A, cy + g.r1, cy + g.r2, 'Hier misst man nur den dünnsten Absatz.'),
          h('a', g.xa, g.xe, u + 2 * A, u, cy + g.r2, 'Hier misst man von der Planfläche bis zum grossen Absatz.'),
          h('L', g.x0, g.xe, u + 3 * A, u, cy + g.r2, 'Hier misst man die ganze Länge.'),
          h('k1', g.x0, g.xa, o - A, o, o, 'Diese Länge misst nicht ab der Planfläche. Sie ergibt sich aus der Gesamtlänge.'),
          h('k2', g.xa, g.xb, o - A, o, cy - g.r1, 'So entsteht eine Masskette: Die Abweichungen der einzelnen Masse zählen sich zusammen.'),
          h('k3', g.x0, g.xb, o - 2 * A, o, cy - g.r1, 'Dieses Mass beginnt an der linken Stirnfläche. Plangedreht wird aber zuerst rechts.'),
          v('D', cy - g.R, cy + g.R, g.x0 - A, g.x0, 'Hier misst man den grössten Durchmesser.'),
          v('d2', cy - g.r2, cy + g.r2, g.xe + A, g.xe, 'Hier misst man den kleinsten Durchmesser.'),
          v('d1', cy - g.r1, cy + g.r1, g.xe + 2 * A, g.xb, 'Hier misst man den mittleren Durchmesser.'),
        ],
        masse: [
          { id: 'L', label: z(p.L), richtig: ['L'], warum: 'Gesamtlänge: grösstes Mass, darum ganz aussen.' },
          { id: 'a', label: z(p.a), richtig: ['a'], warum: 'Erster Drehgang: Länge ab der rechten Planfläche.' },
          { id: 'b', label: z(p.b), richtig: ['b'], warum: 'Zweiter Drehgang: wieder ab der rechten Planfläche.' },
          { id: 'x', label: z(zv), richtig: [], warum: p.zuviel ? `${z(zv)} = ${z(p.L)} − ${z(p.a)}. Die Länge ist schon bestimmt, sonst ist die Masskette geschlossen.` : `${z(zv)} = ${z(p.a)} − ${z(p.b)}. Der mittlere Absatz ist schon bestimmt.` },
          { id: 'D', label: `⌀${p.D}`, richtig: ['D'], warum: 'Grösster Durchmesser, links herausgezogen.' },
          { id: 'd1', label: `⌀${p.d1}`, richtig: ['d1'], warum: 'Mittlerer Durchmesser. Er steht weiter aussen als der kleinere.' },
          { id: 'd2', label: `⌀${p.d2}`, richtig: ['d2'], warum: 'Kleinster Durchmesser, nahe am Teil. So kreuzen sich keine Linien.' },
        ],
      }];
    },
    tipps: () => ['Wo steht der Drehmeissel, wenn die Länge null ist? Dort beginnen die Längenmasse.', 'Drei Längen genügen. Rechne nach, welche Zahl die Differenz von zwei anderen ist.', 'Das Bild stimmt im Verhältnis. Vergleiche die Zahlen mit den Längen im Bild.'],
    loesung: (p) => [`Alle Längen gehen von der rechten Planfläche aus: ${z(p.b)}, ${z(p.a)} und ${z(p.L)} (Parallelbemassung).`, `Überflüssig ist ${z(p.zuviel ? p.L - p.a : p.a - p.b)}. Das Mass ergibt sich aus zwei anderen.`, 'Kleine Masse liegen nahe am Teil, grosse weiter aussen.'],
  }),

  task<Nut>({
    id: 'bd2', karte: 'masse-dreh', stufe: 2, familie: 'bild', title: 'Welle mit Passfedernut bemassen',
    gen: () => wahl(W2),
    text: (p) => `Welle ⌀${p.d} mit einer <b>geschlossenen Passfedernut</b>. Rechts siehst du den Schnitt A–A. Bemasse die Nut und den Wellendurchmesser. <b>Ein Mass ist überflüssig.</b> (Bund und Abmasse der Tiefe sind weggelassen.)`,
    asks: (p) => {
      const g = bd2Geo(p), { cy } = g, u = cy + g.R;
      const rest = p.d - p.t;
      return [{
        kind: 'masse' as const, k: 'Nut bemassen',
        basis: () => { const s = bd2Bild(p); massH(s, g.xb, g.xe, u + 3 * A, z(p.L), u, cy + g.r); return gross(s, 18); },
        orte: [
          h('l', g.n1, g.n2, u + A, cy, cy, 'Hier misst man die ganze Länge der Nut.'),
          h('a', g.n2, g.xe, u + A, cy, cy + g.r, 'Hier misst man von der Stirnfläche bis zum Anfang der Nut.'),
          h('m', g.n1 + g.w, g.n2 - g.w, u + 2 * A, cy + g.w, cy + g.w, 'Das ist nur der gerade Teil der Nut. Die Nutlänge geht über die Rundungen.'),
          h('r', g.xb, g.n1, u + A, u, cy, 'Das ist der Rest bis zum Bund. Er ergibt sich aus den anderen Längen.'),
          v('d', cy - g.r, cy + g.r, g.xe + A, g.xe, 'Hier misst man den Durchmesser der Welle.'),
          vAussen('b', cy - g.w, cy + g.w, g.cx + g.r + A, g.mund, 'Hier misst man die Breite der Nut.', 58),
          hAussen('t', g.grund, g.cx + g.r, cy - g.r - A, cy - g.w, cy - g.w, 'Hier misst man die Tiefe der Nut, von der Nutseite aus.', 34),
          h('gegen', g.cx - g.r, g.grund, cy + g.r + A, cy, cy + g.w, 'Hier misst man von der Gegenseite bis zum Nutgrund. So bemasst man offene Nuten.'),
        ],
        masse: [
          { id: 'l', label: z(p.l), richtig: ['l'], warum: 'Nutlänge: über alles, mit beiden Rundungen.' },
          { id: 'a', label: z(p.a), richtig: ['a'], warum: 'Lage der Nut: Abstand von der Stirnfläche.' },
          { id: 'b', label: `${p.b} ${p.tol}`, richtig: ['b'], warum: 'Die Nutbreite steht im Schnitt. Dort sieht man die Form der Nut.' },
          { id: 't', label: z(p.t), richtig: ['t'], warum: 'Geschlossene Nut: Die Tiefe misst man von der Nutseite aus.' },
          { id: 'x', label: z(rest), richtig: [], warum: `${z(rest)} = ${p.d} − ${z(p.t)}. Die Nut ist geschlossen und die Tiefe schon bemasst. Das Mass wäre doppelt.` },
          { id: 'd', label: `⌀${p.d} h9`, richtig: ['d'], warum: 'Durchmesser der Welle, einmal bemasst.' },
        ],
      }];
    },
    tipps: () => ['Eine Nut braucht vier Angaben: Länge, Lage, Breite und Tiefe.', 'Bei der Nuttiefe kommt es darauf an, ob die Nut geschlossen oder offen ist.', 'Eine Tiefe und der Rest bis zur Gegenseite ergeben zusammen den Durchmesser.'],
    loesung: (p) => [`In der Ansicht: Nutlänge ${z(p.l)} über alles und Abstand ${z(p.a)} von der Stirnfläche.`, `Im Schnitt: Breite ${p.b} ${p.tol} und Tiefe ${z(p.t)}, gemessen von der Nutseite.`, `Überflüssig ist ${z(p.d - p.t)} (= ${p.d} − ${z(p.t)}). Von der Gegenseite bemasst man nur offene Nuten (Tabellenbuch S. 80).`],
  }),

  task<Gewinde>({
    id: 'bd3', karte: 'masse-dreh', stufe: 3, familie: 'bild', title: 'Bolzen mit Gewinde und Freistich',
    gen: () => wahl(W3),
    text: () => 'Der Bolzen hat links ein Gewinde mit Freistich. Setze die Masse. Die Längen gehen parallel von der <b>linken Stirnfläche</b> aus. <b>Ein Mass wird nicht bemasst.</b> Lass es weg.',
    asks: (p) => {
      const g = bd3Geo(p), { cy } = g, u = cy + g.R, o = cy - g.R, xf = (g.xg + (g.m - g.rf) * 1.73 + g.xl) / 2;
      return [{
        kind: 'masse' as const, k: 'Masse setzen', basis: () => bd3Bild(p),
        orte: [
          v('kern', cy - g.rk, cy + g.rk, g.x0 - A, g.x0, 'Hier misst man die schmale Linie, also den Kerndurchmesser.'),
          v('M', cy - g.m, cy + g.m, g.x0 - 2 * A, g.x0 + g.c, 'Hier misst man den Nenndurchmesser des Gewindes.'),
          hinweis('fs', [xf, cy - g.rf], [xf - 22, cy - g.m - 46], -166, 'Diese Hinweislinie zeigt auf den Freistich.'),
          hinweis('sch', [g.xb + 32, cy - g.r], [g.xb + 54, o - 40], 166, 'Diese Hinweislinie zeigt auf den Schaft. Dort ist kein Freistich.'),
          h('g', g.x0, g.xg, u + A, cy + g.m, cy + g.m, 'Hier misst man nur bis zum Ende des Gewindes. Mit Freistich wird diese Länge nicht bemasst.'),
          h('l', g.x0, g.xl, u + 2 * A, cy + g.m, u, 'Hier misst man bis zur Anlagefläche am Bund.'),
          h('b', g.x0, g.xb, u + 3 * A, cy + g.m, u, 'Hier misst man bis zur rechten Seite des Bunds.'),
          h('L', g.x0, g.xe, u + 4 * A, cy + g.m, cy + g.r, 'Hier misst man die ganze Länge.'),
        ],
        masse: [
          { id: 'M', label: `M${p.M}`, richtig: ['M'], warum: 'Das M-Mass gehört zum Aussen-⌀ des Gewindes (breite Linie).', msg: HINT({ kern: 'M steht für den Nenndurchmesser. Beim Aussengewinde ist das die breite Linie aussen, nicht der Kern.' }) },
          { id: 'fs', label: freistichText(p.M, 'aussen'), richtig: ['fs'], warum: 'Freistich vereinfacht mit Hinweislinie: Durchmesser × Breite × Radius.' },
          { id: 'g', label: z(p.g), richtig: [], warum: `Das Gewinde läuft in den Freistich aus. Die Länge ${z(p.l)} bis zum Bund und der Freistich genügen.` },
          { id: 'l', label: z(p.l), richtig: ['l'], warum: 'Länge bis zur Anlagefläche. Der Freistich ist darin enthalten.', msg: HINT({ g: 'Bei einem Gewinde mit Freistich misst man bis zum Bund, nicht bis zum Ende des Gewindes.' }) },
          { id: 'b', label: z(p.b), richtig: ['b'], warum: 'Rechte Seite des Bunds, parallel von der gleichen Bezugskante aus.' },
          { id: 'L', label: z(p.L), richtig: ['L'], warum: 'Gesamtlänge, ganz aussen.' },
        ],
      }];
    },
    tipps: () => ['Welche Linie ist beim Aussengewinde breit, welche schmal? Der Nenndurchmesser gehört zur breiten.', 'Zwischen Gewinde und Bund liegt der Freistich. Seine Breite steht schon in einem Mass.', 'Ordne die vier Längen nach der Grösse und vergleiche mit dem Bild.'],
    loesung: (p) => [`M${p.M} gehört an den Aussen-⌀ des Gewindes.`, `Der Freistich ${freistichText(p.M, 'aussen')} steht an einer Hinweislinie.`, `Längen ab der linken Stirnfläche: ${z(p.l)}, ${z(p.b)} und ${z(p.L)}.`, `Die Gewindelänge ${z(p.g)} wird nicht bemasst. Sie ergibt sich aus der Länge bis zum Bund und dem Freistich.`],
  }),

  task<Buchse>({
    id: 'bd4', karte: 'masse-dreh', stufe: 2, familie: 'bild', title: 'Flanschbuchse im Schnitt: innen und aussen trennen',
    gen: () => wahl(W4),
    text: () => 'Die Buchse ist im Vollschnitt gezeichnet. Trenne die Längen: <b>Aussenmasse oben, Innenmasse unten.</b> Die Längen der Bohrung misst man von rechts, dort wird gebohrt. <b>Ein Mass ist überflüssig.</b>',
    asks: (p) => {
      const g = bd4Geo(p), { cy } = g, u = cy + g.R, o = cy - g.R;
      return [{
        kind: 'masse' as const, k: 'Masse setzen', basis: () => bd4Bild(p),
        orte: [
          h('f', g.x0, g.xf, o - A, o, o, 'Hier misst man die Dicke des Flanschs.'),
          h('L', g.x0, g.xe, o - 2 * A, o, cy - g.r, 'Hier misst man die ganze Länge.'),
          h('tOben', g.xs, g.xe, o - A, cy - g.rs, cy - g.r, 'Hier misst man die Senkung, aber oben bei den Aussenmassen.'),
          h('t', g.xs, g.xe, u + A, cy + g.rs, cy + g.r, 'Hier misst man die Tiefe der grossen Bohrung.'),
          h('rest', g.x0, g.xs, u + A, u, cy + g.ri, 'Hier misst man den Rest mit der kleinen Bohrung.'),
          v('di', cy - g.ri, cy + g.ri, g.x0 - A, g.x0, 'Hier misst man die kleine Bohrung.'),
          v('ds', cy - g.rs, cy + g.rs, g.xe + A, g.xe, 'Hier misst man die grosse Bohrung.'),
          v('d', cy - g.r, cy + g.r, g.xe + 2 * A, g.xe, 'Hier misst man den Aussen-⌀ des Rohrs.'),
        ],
        masse: [
          { id: 'L', label: z(p.L), richtig: ['L'], warum: 'Gesamtlänge: Aussenmass, darum oben und ganz aussen.' },
          { id: 'f', label: z(p.f), richtig: ['f'], warum: 'Flanschdicke: Aussenmass, darum oben.' },
          { id: 't', label: z(p.t), richtig: ['t'], warum: 'Tiefe der grossen Bohrung: Innenmass, darum unten.', msg: { tOben: 'Die Länge stimmt, aber es ist ein Innenmass. Innenmasse gehören hier nach unten.' } },
          { id: 'x', label: z(p.L - p.t), richtig: [], warum: `${z(p.L - p.t)} = ${z(p.L)} − ${z(p.t)}. Die kleine Bohrung geht durch, ihre Länge ist schon bestimmt.` },
          { id: 'di', label: `⌀${p.di}`, richtig: ['di'], warum: 'Kleine Bohrung: Sie ist an der linken Stirnseite offen.' },
          { id: 'ds', label: `⌀${p.ds}`, richtig: ['ds'], warum: 'Grosse Bohrung: Sie ist an der rechten Stirnseite offen.' },
          { id: 'd', label: `⌀${p.d}`, richtig: ['d'], warum: 'Aussen-⌀: Er liegt weiter aussen als das kleinere Bohrungsmass.' },
        ],
      }];
    },
    tipps: () => ['Schraffiert ist Material. Weiss zwischen den schraffierten Flächen ist Bohrung.', 'Frage bei jeder Länge: Misst sie eine Fläche aussen am Teil oder in der Bohrung?', 'Eine Länge ist die Differenz von zwei anderen.'],
    loesung: (p) => [`Oben die Aussenmasse: Flansch ${z(p.f)} und Gesamtlänge ${z(p.L)}.`, `Unten das Innenmass: Tiefe ${z(p.t)} der Bohrung ⌀${p.ds}.`, `Überflüssig ist ${z(p.L - p.t)} (= ${z(p.L)} − ${z(p.t)}).`, 'Getrennte Innen- und Aussenmasse sind leichter zu lesen (Normen-Auszug S. 66).'],
  }),

  task<Zapfen>({
    id: 'bd5', karte: 'masse-dreh', stufe: 1, familie: 'bild', title: 'Fase und Radius am Zapfen',
    gen: () => wahl(W5),
    text: () => 'Am Zapfen sind rechts eine <b>Fase</b> und am Bund ein <b>Radius</b>. Die Fase bemasst man mit Breite und Winkel. Setze die Masse. <b>Ein Mass ist überflüssig.</b>',
    asks: (p) => {
      const g = bd5Geo(p), { cy } = g, u = cy + g.R, w = g.rr * Math.SQRT1_2, mx = g.xb + g.rr, my = cy - g.r - g.rr;
      return [{
        kind: 'masse' as const, k: 'Masse setzen', basis: () => bd5Bild(p),
        orte: [
          hinweis('R', [mx - w, my + w], [mx + 50, my - 50], 50, 'Dieser Pfeil zeigt auf die Rundung am Bund.'),
          hinweis('Rf', [g.xe - g.f / 2, cy - g.r + g.f / 2], [g.xe - g.f / 2 + 40, cy - g.r + g.f / 2 - 40], 50, 'Dieser Pfeil zeigt auf die Fase. Sie ist schräg, nicht rund.'),
          hAussen('f', g.xe - g.f, g.xe, cy + g.r + A, cy + g.r, cy + g.r - g.f, 'Hier misst man die Breite der Fase.', 72),
          h('l', g.xb, g.xe, u + A, u, cy + g.r - g.f, 'Hier misst man bis zur Stirnfläche, mit der Fase.'),
          h('kurz', g.xb, g.xe - g.f, u + 2 * A, u, cy + g.r, 'Hier misst man nur bis zum Anfang der Fase. Bei Drehteilen gehört die Fase zum Längenmass.'),
          v('df', cy - g.r + g.f, cy + g.r - g.f, g.xe + A, g.xe, 'Hier misst man die kleine Stirnfläche nach der Fase.'),
          v('d', cy - g.r, cy + g.r, g.xe + 2 * A, g.xe - g.f, 'Hier misst man den Durchmesser des Zapfens.'),
        ],
        masse: [
          { id: 'l', label: z(p.l), richtig: ['l'], warum: 'Zapfenlänge bis zur Stirnfläche. Die Fase ist darin enthalten.' },
          { id: 'f', label: `${p.f}×45°`, richtig: ['f', 'Rf'], warum: 'Breite × Winkel in einem Mass. Das geht nur bei 45°. Erlaubt sind die Masslinie oder die Hinweislinie auf die Fase (Tabellenbuch S. 79).' },
          { id: 'R', label: `R${p.R}`, richtig: ['R'], warum: 'Der Pfeil zeigt aus der Richtung des Mittelpunkts auf den Bogen.' },
          { id: 'd', label: `⌀${p.d}`, richtig: ['d'], warum: 'Durchmesser des fertigen Zapfens. Die Masshilfslinie beginnt hinter der Fase.' },
          { id: 'x', label: `⌀${p.d - 2 * p.f}`, richtig: [], warum: `${p.d - 2 * p.f} = ${p.d} − 2 · ${p.f}. Der kleine ⌀ ergibt sich aus der Fase.` },
        ],
      }];
    },
    tipps: () => ['Eine Fase ist eine schräge, gerade Kante. Ein Radius ist eine Rundung.', 'Wie weit steht der Zapfen vor? Das misst man bis ganz aussen.', 'Bei 45° ist die Fase gleich breit wie hoch. Damit lässt sich ein Durchmesser ausrechnen.'],
    loesung: (p) => [`${p.f}×45° gehört an die Fase, R${p.R} an die Rundung am Bund.`, `Die Länge ${z(p.l)} geht vom Bund bis zur Stirnfläche, mit der Fase.`, `Überflüssig ist ⌀${p.d - 2 * p.f}: ${p.d} − 2 · ${p.f} = ${p.d - 2 * p.f}.`],
  }),

  task<Kegel>({
    id: 'bd6', karte: 'masse-dreh', stufe: 2, familie: 'begruenden', title: 'Kegelzapfen mit Verjüngung',
    gen: () => wahl(W6),
    text: (p) => `Am Kegelzapfen sind der grosse Durchmesser ⌀${p.D} und die <b>Verjüngung 1:${p.n}</b> schon eingetragen. Setze die restlichen Masse. <b>Ein Mass ist überflüssig</b>, weil man es ausrechnen kann.`,
    asks: (p) => {
      const g = bd6Geo(p), { cy } = g, u = cy + g.R;
      // Masslinie parallel zur Mantellinie, Abstand 34 (falscher Ort)
      const w = Math.atan2(g.rD - g.rd, g.x1 - g.x0), nx = -Math.sin(w), ny = Math.cos(w);
      const a1: P2 = [g.x0, cy + g.rd], a2: P2 = [g.x1, cy + g.rD], t = 38;
      const schraeg: MassOrt = {
        id: 'schraeg', tipp: [a1[0] + 0.25 * (a2[0] - a1[0]) + nx * t, a1[1] + 0.25 * (a2[1] - a1[1]) + ny * t], msg: 'Hier misst man schräg entlang der Mantellinie. Die Kegellänge misst man parallel zur Achse.',
        lage: { art: 'frei', x: (a1[0] + a2[0]) / 2 + nx * t, y: (a1[1] + a2[1]) / 2 + ny * t, zeichne: (s, label) => {
          for (const q of [a1, a2]) line(s, q[0], q[1], q[0] + nx * (t + 6), q[1] + ny * (t + 6));
          line(s, a1[0] + nx * t, a1[1] + ny * t, a2[0] + nx * t, a2[1] + ny * t, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
          const x = (a1[0] + a2[0]) / 2 + nx * (t - 6), y = (a1[1] + a2[1]) / 2 + ny * (t - 6);
          zahl(s, x, y, label, { transform: `rotate(${(w * 180) / Math.PI} ${x} ${y})` });
        } },
      };
      return [{
        kind: 'masse' as const, k: 'Masse setzen', basis: () => bd6Bild(p),
        orte: [
          schraeg,
          h('l', g.x0, g.x1, u + A, cy + g.rd, u, 'Hier misst man die Länge des Kegels, parallel zur Achse.'),
          h('m', g.x2, g.xe, u + A, u, cy + g.r, 'Hier misst man den zylindrischen Zapfen rechts.'),
          h('L', g.x0, g.xe, u + 2 * A, cy + g.rd, cy + g.r, 'Hier misst man die ganze Länge.'),
          v('d', cy - g.rd, cy + g.rd, g.x0 - A, g.x0, 'Hier misst man den kleinen Kegel-⌀. Er ist durch ⌀, Länge und Verjüngung schon bestimmt.'),
          v('z', cy - g.r, cy + g.r, g.xe + A, g.xe, 'Hier misst man den zylindrischen Zapfen.'),
          v('E', cy - g.R, cy + g.R, g.xe + 2 * A, g.x2, 'Hier misst man den Bund.'),
        ],
        masse: [
          { id: 'l', label: z(p.l), richtig: ['l'], warum: 'Kegellänge: parallel zur Achse, nicht entlang der Schräge.' },
          { id: 'm', label: z(p.m), richtig: ['m'], warum: 'Länge des zylindrischen Zapfens, von rechts gemessen.' },
          { id: 'L', label: z(g.L), richtig: ['L'], warum: `Gesamtlänge aussen. Die Bundbreite ${z(p.b)} ergibt sich.` },
          { id: 'x', label: `⌀${z(g.d)}`, richtig: [], warum: `d = D − C · L = ${p.D} − ${z(p.l)} / ${p.n} = ${z(g.d)}. Mit der Verjüngung ist der kleine ⌀ schon festgelegt.` },
          { id: 'z', label: `⌀${p.z}`, richtig: ['z'], warum: 'Zylindrischer Zapfen, rechts herausgezogen.' },
          { id: 'E', label: `⌀${p.E}`, richtig: ['E'], warum: 'Der Bund ist der grösste Durchmesser.' },
        ],
      }];
    },
    tipps: (p) => [`Verjüngung 1:${p.n} heisst: Auf ${p.n} mm Länge ändert der Durchmesser um 1 mm.`, 'Eine Masslinie liegt parallel zu dem, was man misst. Welche Richtung hat die Länge eines Kegels?', 'Ein Kegel braucht drei Angaben. Zwei davon sind schon eingetragen.'],
    loesung: (p) => { const g = bd6Geo(p); return [`Der Kegel ist bestimmt durch ⌀${p.D}, 1:${p.n} und die Länge ${z(p.l)}.`, `Kleiner ⌀: ${p.D} − ${z(p.l)} / ${p.n} = ${z(g.d)}. Dieses Mass ist überflüssig.`, `Die Kegellänge misst man parallel zur Achse.`, `Dazu kommen Zapfen ${z(p.m)}, Gesamtlänge ${z(g.L)}, ⌀${p.z} und ⌀${p.E}.`]; },
  }),

  task<Bolzen>({
    id: 'bd7', karte: 'masse-dreh', stufe: 3, familie: 'begruenden', title: 'Funktionsmass am Lagerbolzen',
    gen: () => wahl(W7),
    draw: (p) => bd7Zusammen(p),
    text: () => 'Eine Rolle dreht auf dem Bolzen. Links hält sie der Bund, rechts eine <b>Sicherungsscheibe</b> im Einstich. Die Rolle drückt die Scheibe nach rechts. Die Rolle braucht ein wenig Spiel, darum hat ein Längenmass eine Toleranz. Die Längen am Zapfen misst man <b>ab dem Bund</b>. Setze die Masse. <b>Ein Mass ist überflüssig.</b>',
    asks: (p) => {
      const g = bd7Geo(p), { cy } = g, u = cy + g.R, o = cy - g.R;
      const F = `${p.F} +0,1/0`, m = `${z(p.m)} ${p.tm}/0`;
      return [{
        kind: 'masse' as const, k: 'Einzelteil Bolzen bemassen', basis: () => bd7Bild(p),
        orte: [
          hAussen('m', g.ni, g.na, u + 40, cy + g.r, cy + g.r, 'Hier misst man die Breite des Einstichs.', 88, -1),
          hTol('F', g.xb, g.na, u + 86, u, cy + g.r, 'Hier misst man vom Bund bis zur äusseren Flanke des Einstichs.'),
          hTol('Fi', g.xb, g.ni, o - 40, o, cy - g.r, 'Hier misst man nur bis zur inneren Flanke. Dort liegt die Scheibe nicht an.'),
          h('l', g.xb, g.xe, u + 124, u, cy + g.r, 'Hier misst man den ganzen Zapfen ab dem Bund.'),
          h('L', g.x0, g.xe, u + 158, u, cy + g.r, 'Hier misst man die ganze Länge.'),
          hAussen('rest', g.na, g.xe, o - 40, cy - g.r, cy - g.r, 'Hier misst man vom Zapfenende her. Für das Spiel der Rolle zählt der Abstand zum Bund.', 56),
          v('dn', cy - g.rn, cy + g.rn, g.xe + A, g.na, 'Hier misst man den Grund des Einstichs.'),
          v('d', cy - g.r, cy + g.r, g.xe + 2 * A, g.xe, 'Hier misst man den Durchmesser des Zapfens.'),
        ],
        masse: [
          { id: 'F', label: F, richtig: ['F'], warum: 'Funktionsmass: Bund bis äussere Flanke. Zwischen diesen zwei Flächen liegen Rolle und Scheibe.' },
          { id: 'm', label: m, richtig: ['m'], warum: 'Breite des Einstichs: etwas breiter als die Scheibe.' },
          { id: 'l', label: z(p.l), richtig: ['l'], warum: 'Zapfenlänge ab dem Bund.' },
          { id: 'L', label: z(p.l + p.b), richtig: ['L'], warum: 'Gesamtlänge, ganz aussen.' },
          { id: 'x', label: z(p.l - p.F), richtig: [], warum: `${z(p.l - p.F)} = ${z(p.l)} − ${p.F}. Mit diesem Mass wäre die Kette geschlossen und die Toleranz des Funktionsmasses gestört.` },
          { id: 'dn', label: `⌀${p.d2} h11`, richtig: ['dn'], warum: 'Grund des Einstichs: der kleinere Durchmesser.' },
          { id: 'd', label: `⌀${p.d}`, richtig: ['d'], warum: 'Zapfen, auf dem die Rolle läuft.' },
        ],
      }];
    },
    tipps: () => ['Schau im Zusammenbau: Welche zwei Flächen begrenzen den Platz für Rolle und Scheibe?', 'Die Scheibe wird nach rechts gedrückt. An welcher Seite des Einstichs liegt sie an?', 'Eine Länge ergibt sich aus Zapfenlänge minus Funktionsmass.'],
    loesung: (p) => [`Das Funktionsmass ${p.F} (+0,1 / 0) geht vom Bund bis zur äusseren Flanke. Dort liegt die Scheibe an.`, 'Es ist direkt bemasst und toleriert. So hängt das Spiel nicht von anderen Längen ab.', `Der Einstich braucht dazu die Breite ${z(p.m)} und den Grund ⌀${p.d2}.`, `Überflüssig ist ${z(p.l - p.F)} (= ${z(p.l)} − ${p.F}).`],
  }),

  task<Buchse>({
    id: 'bd8', karte: 'masse-dreh', stufe: 3, familie: 'bild', title: 'Halbschnitt: Bohrungen richtig bemassen',
    gen: () => wahl(W8),
    text: () => 'Die Lagerbuchse ist im <b>Halbschnitt</b> gezeichnet: oben Ansicht, unten Schnitt. Von den Bohrungen ist nur eine Kante sichtbar. Setze die Masse. Jedes Mass hat seinen Ort.',
    asks: (p) => {
      const g = bd8Geo(p), { cy } = g, u = cy + g.R, o = cy - g.R;
      return [{
        kind: 'masse' as const, k: 'Masse setzen', basis: () => bd8Bild(p),
        orte: [
          halb('di', cy - 24, cy + g.ri, g.x0 - A, g.x0, 'Diese abgebrochene Masslinie gehört zur kleinen Bohrung.', cy + g.ri / 2 - 12),
          halb('rad', cy, cy + g.ri, g.x0 - 2 * A, g.x0, 'Diese Masslinie endet genau an der Mittellinie. Bei einem ⌀-Mass muss sie über die Mitte hinausgehen.', cy + g.ri / 2),
          halb('ansicht', cy + 24, cy - g.ri, g.x0 - 3 * A, g.x0, 'Oben ist die Ansicht. Dort ist keine Bohrungskante gezeichnet, also darf hier auch kein Mass ansetzen.', cy - g.ri / 2 + 8),
          halb('ds', cy - 24, cy + g.rs, g.xe + A, g.xe, 'Diese abgebrochene Masslinie gehört zur grossen Bohrung.', cy + g.rs / 2 - 12),
          v('d', cy - g.r, cy + g.r, g.xe + 2 * A, g.xe, 'Diese Masslinie geht über beide Aussenkanten. Sie misst den Aussen-⌀.'),
          h('t', g.xs, g.xe, u + A, cy + g.rs, cy + g.r, 'Hier misst man die Tiefe der grossen Bohrung.'),
          h('rest', g.x0, g.xs, u + A, u, cy + g.ri, 'Hier misst man den Rest mit der kleinen Bohrung.'),
          h('L', g.x0, g.xe, o - 2 * A, o, cy - g.r, 'Hier misst man die ganze Länge.'),
        ],
        masse: [
          { id: 'di', label: `⌀${p.di}`, richtig: ['di'], warum: 'Kleine Bohrung: ein Pfeil an der sichtbaren Kante, Masslinie über die Mittellinie hinaus.' },
          { id: 'ds', label: `⌀${p.ds}`, richtig: ['ds'], warum: 'Grosse Bohrung: auch abgebrochen, ein Pfeil unten.' },
          { id: 'd', label: `⌀${p.d}`, richtig: ['d'], warum: 'Aussen-⌀: Beide Kanten sind sichtbar, darum eine ganze Masslinie mit zwei Pfeilen.' },
          { id: 't', label: z(p.t), richtig: ['t'], warum: 'Bohrungstiefe: Innenmass auf der Schnittseite.' },
          { id: 'L', label: z(p.L), richtig: ['L'], warum: 'Gesamtlänge, aussen auf der Ansichtsseite.' },
        ],
      }];
    },
    tipps: () => ['Eine Masslinie braucht eine gezeichnete Kante. Auf welcher Hälfte siehst du die Bohrung?', 'Ein ⌀-Mass mit nur einem Pfeil darf nicht wie ein Radius aussehen.', 'Der Aussen-⌀ ist oben und unten sichtbar.'],
    loesung: (p) => [`⌀${p.di} und ⌀${p.ds}: Masslinie abgebrochen, ein Pfeil an der Bohrungskante unten, über die Mittellinie hinaus.`, `⌀${p.d} hat zwei sichtbare Kanten und darum zwei Pfeile.`, 'In der Ansichtshälfte zeichnet man keine verdeckten Kanten und setzt dort auch keine Bohrungsmasse an.', `Die Tiefe ${z(p.t)} steht unten beim Schnitt, die Gesamtlänge ${z(p.L)} oben.`],
  }),
];

export const AUFGABEN: Task[] = ROH.map(ordnen);
