// Bilder «Normbezeichnungen»: eigene Zeichnungen im weissen Normstil (keine Buchbilder).
// Breite Linie = sichtbare Kante, schmale Linie = Mass-, Gewinde-Kern-, Schraffurlinien, Strichlinie = verdeckt.
// Masse blau (Längen). Buchstaben wie im Tabellenbuch: d, l, k, s, e, d_k, m, h, d_h, t.
import { C, blatt, el, gross, massH, massV, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.2, N = 1;
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, dash?: string) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.9, strichpunkt(Math.hypot(x2 - x1, y2 - y1)));
const pfad = (s: S, d: string, w = B, fill = 'none', dash?: string) =>
  s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) }));
const VERD = '7 4';
const schrift = { 'font-size': 18, fill: C.INK };
const blau = { 'font-size': 18, fill: C.L, 'font-weight': 600 };

/** Schraffur unter 45° (rechts: true = andere Richtung für das zweite Teil). */
function schraffur(s: S, links = false): string {
  const id = `${s.getAttribute('data-mid')}nb${links ? 'l' : 'r'}`;
  if (!s.querySelector(`#${id}`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: `rotate(${links ? -45 : 45})` },
      el('rect', { width: 10, height: 10, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: C.INK, 'stroke-width': 0.9 })));
  }
  return `url(#${id})`;
}

function sechseck(cx: number, cy: number, r: number, dreh = 0) {
  return [...Array(6)].map((_, i) => {
    const a = ((60 * i + dreh) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

// ---------------------------------------------------------------- Schraube in der Ansicht
export type Art = 'sk4014' | 'sk4017' | 'zyl' | 'senk' | 'gewstift';
export const ART_NAME: Record<Art, string> = {
  sk4014: 'Sechskantschraube mit Schaft', sk4017: 'Sechskantschraube, Gewinde bis Kopf', zyl: 'Zylinderschraube mit Innensechskant',
  senk: 'Senkschraube mit Innensechskant', gewstift: 'Gewindestift mit Innensechskant',
};

/** Schraube waagrecht, Kopf links. d und l bemasst (Text frei, z. B. «d = ?»). */
export function schraube(art: Art, o: { d?: string; l?: string; titel?: string } = {}): S {
  const s = blatt(250, o.titel ?? ART_NAME[art]);
  const cy = 112, r = 30, rk = 24, xK = 180, xE = 520;
  // Schaft mit Fase am Ende
  const xb = art === 'sk4014' ? xE - 170 : art === 'zyl' ? xE - 210 : art === 'senk' ? xE - 230 : xK + 8;
  pfad(s, `M${xK},${cy - r} L${xE - 6},${cy - r} L${xE},${cy - r + 6} L${xE},${cy + r - 6} L${xE - 6},${cy + r} L${xK},${cy + r}`);
  if (art === 'gewstift') {
    // kein Kopf: links Fase und Innensechskant verdeckt, rechts Kegelstumpf
    pfad(s, `M${xK},${cy - r} L${xK - 6},${cy - r + 6} L${xK - 6},${cy + r - 6} L${xK},${cy + r}`);
    L(s, xK - 6, cy - 14, xK + 34, cy - 14, N, VERD); L(s, xK - 6, cy + 14, xK + 34, cy + 14, N, VERD);
    L(s, xK, cy - r, xK, cy + r, B);
  }
  L(s, xb, cy - r, xb, cy + r, B); // Gewindeende
  L(s, xb, cy - rk, xE - 4, cy - rk, N); L(s, xb, cy + rk, xE - 4, cy + rk, N); // Kern schmal
  L(s, xE - 6, cy - r, xE - 6, cy + r, N);
  let xL0 = xK, yKopf = cy + r;
  if (art === 'sk4014' || art === 'sk4017') {
    // Sechskantkopf über Eck gesehen: drei Flächen
    s.append(el('rect', { x: xK - 42, y: cy - 60, width: 42, height: 120, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    L(s, xK - 42, cy - 30, xK, cy - 30, B); L(s, xK - 42, cy + 30, xK, cy + 30, B);
    yKopf = cy + 60;
  }
  if (art === 'zyl') {
    pfad(s, `M${xK},${cy - 45} L${xK - 56},${cy - 45} L${xK - 60},${cy - 41} L${xK - 60},${cy + 41} L${xK - 56},${cy + 45} L${xK},${cy + 45} Z`, B, '#fff');
    L(s, xK - 60, cy - 17, xK - 28, cy - 17, N, VERD); L(s, xK - 60, cy + 17, xK - 28, cy + 17, N, VERD); L(s, xK - 28, cy - 17, xK - 28, cy + 17, N, VERD);
    yKopf = cy + 45;
  }
  if (art === 'senk') {
    pfad(s, `M${xK},${cy - r} L${xK - 30},${cy - 60} L${xK - 36},${cy - 60} L${xK - 36},${cy + 60} L${xK - 30},${cy + 60} L${xK},${cy + r} Z`, B, '#fff');
    L(s, xK - 36, cy - 17, xK - 10, cy - 17, N, VERD); L(s, xK - 36, cy + 17, xK - 10, cy + 17, N, VERD);
    xL0 = xK - 36; yKopf = cy + 60;
  }
  mitte(s, xL0 - 20, cy, xE + 20, cy);
  if (o.l) massH(s, xL0, xE, cy + 96, o.l, yKopf, cy + r);
  if (o.d) massV(s, cy - r, cy + r, xE + 50, o.d, xE);
  return s;
}

// ---------------------------------------------------------------- Antriebe in der Draufsicht
export type Antrieb = 'sechskant' | 'innensechskant' | 'innensechsrund' | 'kreuzH' | 'kreuzZ' | 'schlitz';
export const ANTRIEB_NAME: Record<Antrieb, string> = {
  sechskant: 'Sechskant', innensechskant: 'Innensechskant', innensechsrund: 'Innensechsrund', kreuzH: 'Kreuzschlitz Form H', kreuzZ: 'Kreuzschlitz Form Z', schlitz: 'Längsschlitz',
};

function antrieb(s: S, a: Antrieb, cx: number, cy: number) {
  const R = 56, grau = '#e3e7ed';
  if (a === 'sechskant') {
    s.append(el('polygon', { points: sechseck(cx, cy, R), fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    s.append(el('circle', { cx, cy, r: R * 0.86, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  } else {
    s.append(el('circle', { cx, cy, r: R, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  }
  if (a === 'innensechskant') s.append(el('polygon', { points: sechseck(cx, cy, 24), fill: grau, stroke: C.INK, 'stroke-width': B }));
  if (a === 'innensechsrund') {
    const p: string[] = [];
    for (let i = 0; i <= 72; i++) {
      const t = (i / 72) * 2 * Math.PI, rr = 21 + 6 * Math.cos(6 * t);
      p.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`);
    }
    s.append(el('polygon', { points: p.join(' '), fill: grau, stroke: C.INK, 'stroke-width': B }));
  }
  if (a === 'kreuzH' || a === 'kreuzZ') {
    const w = 7, l = 30;
    pfad(s, `M${cx - w},${cy - l} L${cx + w},${cy - l} L${cx + w},${cy - w} L${cx + l},${cy - w} L${cx + l},${cy + w} L${cx + w},${cy + w} L${cx + w},${cy + l} L${cx - w},${cy + l} L${cx - w},${cy + w} L${cx - l},${cy + w} L${cx - l},${cy - w} L${cx - w},${cy - w} Z`, B, grau);
    if (a === 'kreuzZ') for (const k of [45, 135, 225, 315]) {
      const t = (k * Math.PI) / 180;
      L(s, cx + 10 * Math.cos(t), cy + 10 * Math.sin(t), cx + 24 * Math.cos(t), cy + 24 * Math.sin(t), N);
    }
  }
  if (a === 'schlitz') s.append(el('rect', { x: cx - R + 2, y: cy - 6, width: 2 * R - 4, height: 12, fill: grau, stroke: C.INK, 'stroke-width': B }));
}

/** Vier (bis fünf) Schraubenköpfe von oben mit Buchstaben A, B, C … */
export function antriebe(reihe: Antrieb[], titel = 'Schraubenantriebe von oben'): S {
  const s = blatt(200, titel);
  const n = reihe.length, dx = 640 / n;
  reihe.forEach((a, i) => {
    const cx = dx / 2 + i * dx;
    antrieb(s, a, cx, 88);
    txt(s, cx, 182, 'ABCDE'[i], { 'font-size': 22, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
  });
  return s;
}

// ---------------------------------------------------------------- Kopfmasse
/** Kopf in der Ansicht und von oben mit den Buchstaben aus dem Tabellenbuch. */
export function kopfmasse(art: 'sk' | 'zyl', lab: { k?: string; s?: string; e?: string; dk?: string } = {}): S {
  const s = blatt(280, art === 'sk' ? 'Sechskantschraube: Kopfmasse' : 'Zylinderschraube mit Innensechskant: Kopfmasse');
  const cy = 150, r = 26;
  if (art === 'sk') {
    const x0 = 130, k = 46, E = 62;
    s.append(el('rect', { x: x0, y: cy - E, width: k, height: 2 * E, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    L(s, x0, cy - E / 2, x0 + k, cy - E / 2); L(s, x0, cy + E / 2, x0 + k, cy + E / 2);
    pfad(s, `M${x0 + k},${cy - r} L${330},${cy - r} M${x0 + k},${cy + r} L${330},${cy + r}`);
    pfad(s, `M330,${cy - r} Q322,${cy - 8} 330,${cy} Q338,${cy + 8} 330,${cy + r}`, N);
    mitte(s, x0 - 20, cy, 345, cy);
    if (lab.k) massH(s, x0, x0 + k, cy - E - 30, lab.k, cy - E);
    if (lab.e) massV(s, cy - E, cy + E, x0 - 34, lab.e, x0);
    // Draufsicht: Ecken links und rechts
    const cx = 480;
    s.append(el('polygon', { points: sechseck(cx, cy, E), fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    s.append(el('circle', { cx, cy, r: E * 0.86, fill: 'none', stroke: C.INK, 'stroke-width': N }));
    mitte(s, cx - E - 14, cy, cx + E + 14, cy); mitte(s, cx, cy - E - 14, cx, cy + E + 14);
    const f = E * Math.cos(Math.PI / 6);
    if (lab.s) massV(s, cy - f, cy + f, cx + E + 46, lab.s, cx + E / 2);
  } else {
    const x0 = 120, k = 60, R = 46;
    pfad(s, `M${x0 + 4},${cy - R} L${x0 + k},${cy - R} L${x0 + k},${cy + R} L${x0 + 4},${cy + R} L${x0},${cy + R - 4} L${x0},${cy - R + 4} Z`, B, '#fff');
    L(s, x0, cy - 17, x0 + 30, cy - 17, N, VERD); L(s, x0, cy + 17, x0 + 30, cy + 17, N, VERD); L(s, x0 + 30, cy - 17, x0 + 30, cy + 17, N, VERD);
    pfad(s, `M${x0 + k},${cy - r} L${330},${cy - r} M${x0 + k},${cy + r} L${330},${cy + r}`);
    pfad(s, `M330,${cy - r} Q322,${cy - 8} 330,${cy} Q338,${cy + 8} 330,${cy + r}`, N);
    mitte(s, x0 - 20, cy, 345, cy);
    if (lab.k) massH(s, x0, x0 + k, cy - R - 30, lab.k, cy - R);
    if (lab.dk) massV(s, cy - R, cy + R, x0 - 34, lab.dk, x0);
    const cx = 480, h = 24;
    s.append(el('circle', { cx, cy, r: R, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    s.append(el('polygon', { points: sechseck(cx, cy, h, 30), fill: '#e3e7ed', stroke: C.INK, 'stroke-width': B }));
    mitte(s, cx - R - 14, cy, cx + R + 14, cy); mitte(s, cx, cy - R - 14, cx, cy + R + 14);
    const f = h * Math.cos(Math.PI / 6);
    if (lab.s) massH(s, cx - f, cx + f, cy - R - 30, lab.s, cy - h / 2);
  }
  return s;
}

// ---------------------------------------------------------------- Mutter und Scheibe
/** Sechskantmutter: Ansicht (Mutterhöhe m) und Draufsicht (s). */
export function mutter(lab: { m?: string; s?: string; titel?: string } = {}): S {
  const s = blatt(260, lab.titel ?? 'Sechskantmutter');
  const cy = 140, E = 62, x0 = 150, m = 56;
  s.append(el('rect', { x: x0, y: cy - E, width: m, height: 2 * E, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  L(s, x0, cy - E / 2, x0 + m, cy - E / 2); L(s, x0, cy + E / 2, x0 + m, cy + E / 2);
  L(s, x0, cy - 30, x0 + m, cy - 30, N, VERD); L(s, x0, cy + 30, x0 + m, cy + 30, N, VERD);
  mitte(s, x0 - 24, cy, x0 + m + 24, cy);
  if (lab.m) massH(s, x0, x0 + m, cy - E - 30, lab.m, cy - E);
  const cx = 450;
  s.append(el('polygon', { points: sechseck(cx, cy, E), fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  s.append(el('circle', { cx, cy, r: E * 0.86, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  s.append(el('circle', { cx, cy, r: 26, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  const p = (a: number) => [cx + 32 * Math.cos((a * Math.PI) / 180), cy + 32 * Math.sin((a * Math.PI) / 180)];
  const [ax, ay] = p(10), [bx, by] = p(280);
  pfad(s, `M${ax},${ay} A32,32 0 1 1 ${bx},${by}`, N);
  mitte(s, cx - E - 14, cy, cx + E + 14, cy); mitte(s, cx, cy - E - 14, cx, cy + E + 14);
  const f = E * Math.cos(Math.PI / 6);
  if (lab.s) massV(s, cy - f, cy + f, cx + E + 46, lab.s, cx + E / 2);
  return s;
}

/** Flache Scheibe im Schnitt (stehend), d1 innen, d2 aussen, h Dicke. */
export function scheibe(lab: { d1?: string; d2?: string; h?: string; titel?: string } = {}): S {
  const s = blatt(280, lab.titel ?? 'Flache Scheibe');
  const cx = 300, cy = 150, R2 = 100, R1 = 52, h = 26;
  const hat = schraffur(s);
  s.append(el('rect', { x: cx - h / 2, y: cy - R2, width: h, height: R2 - R1, fill: hat, stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: cx - h / 2, y: cy + R1, width: h, height: R2 - R1, fill: hat, stroke: C.INK, 'stroke-width': B }));
  L(s, cx - h / 2, cy - R1, cx - h / 2, cy + R1); L(s, cx + h / 2, cy - R1, cx + h / 2, cy + R1);
  mitte(s, cx - 60, cy, cx + 60, cy);
  if (lab.h) massH(s, cx - h / 2, cx + h / 2, cy - R2 - 22, lab.h, cy - R2, undefined, { aussen: true });
  if (lab.d1) massV(s, cy - R1, cy + R1, cx - 70, lab.d1, cx - h / 2);
  if (lab.d2) massV(s, cy - R2, cy + R2, cx + 90, lab.d2, cx + h / 2);
  return s;
}

// ---------------------------------------------------------------- Durchgangsloch und Senkungen
/** Zylindrische Senkung mit Zylinderschraube im Schnitt. */
export function senkungZyl(lab: { d1?: string; t?: string; dh?: string; scheibe?: boolean; titel?: string } = {}): S {
  const s = blatt(300, lab.titel ?? 'Senkung für Zylinderschraube');
  const cx = 300, y0 = 74, y1 = 236, R1 = 62, T = 74, rh = 30;
  const hat = schraffur(s);
  const seite = (sg: number) => pfad(s, `M${cx - sg * 190},${y0} L${cx - sg * R1},${y0} L${cx - sg * R1},${y0 + T} L${cx - sg * rh},${y0 + T} L${cx - sg * rh},${y1} L${cx - sg * 190},${y1}`, B, hat);
  seite(1); seite(-1);
  pfad(s, `M${cx - 190},${y0} Q${cx - 198},${(y0 + y1) / 2} ${cx - 190},${y1} M${cx + 190},${y0} Q${cx + 182},${(y0 + y1) / 2} ${cx + 190},${y1}`, N);
  // Schraube: Kopf (k), Schaft
  const hS = lab.scheibe ? 10 : 0, yK = y0 + T - hS, k = 54, rk = 46, rs = 25;
  if (lab.scheibe) s.append(el('rect', { x: cx - 56, y: yK, width: 112, height: hS, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: cx - rk, y: yK - k, width: 2 * rk, height: k, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  L(s, cx - 15, yK - k, cx - 15, yK - k + 26, N, VERD); L(s, cx + 15, yK - k, cx + 15, yK - k + 26, N, VERD);
  s.append(el('rect', { x: cx - rs, y: y0 + T, width: 2 * rs, height: y1 - y0 - T + 30, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  pfad(s, `M${cx - rs},${y1 + 30} Q${cx},${y1 + 22} ${cx + rs},${y1 + 30}`, N);
  // Kanten der Bohrung (TB S. 74): oben über die ganze Senkung (Kopf liegt tiefer), unten im Spalt neben dem Schaft
  L(s, cx - R1, y0, cx + R1, y0);
  L(s, cx - rh, y1, cx - rs, y1); L(s, cx + rs, y1, cx + rh, y1);
  mitte(s, cx, y0 - 30, cx, y1 + 44);
  if (lab.d1) massH(s, cx - R1, cx + R1, y0 - 26, lab.d1, y0);
  if (lab.t) massV(s, y0, y0 + T, cx + 250, lab.t, cx + 190);
  if (lab.dh) massH(s, cx - rh, cx + rh, y1 + 50, lab.dh, y1, undefined, { aussen: true });
  return s;
}

/** Kegelige Senkung 90° mit Senkschraube im Schnitt. */
export function senkungKegel(lab: { d1?: string; d2?: string; titel?: string } = {}): S {
  const s = blatt(290, lab.titel ?? 'Kegelige Senkung 90°');
  const cx = 300, y0 = 84, y1 = 226, R2 = 72, rh = 30, T = R2 - rh;
  const hat = schraffur(s);
  const seite = (sg: number) => pfad(s, `M${cx - sg * 190},${y0} L${cx - sg * R2},${y0} L${cx - sg * rh},${y0 + T} L${cx - sg * rh},${y1} L${cx - sg * 190},${y1}`, B, hat);
  seite(1); seite(-1);
  pfad(s, `M${cx - 190},${y0} Q${cx - 198},${(y0 + y1) / 2} ${cx - 190},${y1} M${cx + 190},${y0} Q${cx + 182},${(y0 + y1) / 2} ${cx + 190},${y1}`, N);
  const rs = 25;
  pfad(s, `M${cx - R2 + 4},${y0 + 2} L${cx + R2 - 4},${y0 + 2} L${cx + rs},${y0 + R2 - rs - 2} L${cx + rs},${y1 + 30} L${cx - rs},${y1 + 30} L${cx - rs},${y0 + R2 - rs - 2} Z`, B, '#fff');
  L(s, cx - 15, y0 + 2, cx - 15, y0 + 24, N, VERD); L(s, cx + 15, y0 + 2, cx + 15, y0 + 24, N, VERD);
  pfad(s, `M${cx - rs},${y1 + 30} Q${cx},${y1 + 22} ${cx + rs},${y1 + 30}`, N);
  L(s, cx - rh, y1, cx - rs, y1); L(s, cx + rs, y1, cx + rh, y1); // Kante unten im Spalt neben dem Schaft (TB S. 74)
  mitte(s, cx, y0 - 34, cx, y1 + 44);
  // Winkel 90°
  pfad(s, `M${cx + R2 + 30},${y0 - 30} L${cx + R2},${y0}`, N);
  txt(s, cx + R2 + 34, y0 - 34, '90°', blau);
  if (lab.d2) massH(s, cx - R2, cx + R2, y0 - 30, lab.d2, y0);
  if (lab.d1) massH(s, cx - rh, cx + rh, y1 + 50, lab.d1, y1, undefined, { aussen: true });
  return s;
}

// ---------------------------------------------------------------- Stifte und Niete
export type Stift = 'zylinder' | 'kegel' | 'spann' | 'splint' | 'kerb';
export const STIFT_NAME: Record<Stift, string> = { zylinder: 'Zylinderstift', kegel: 'Kegelstift', spann: 'Spannstift', splint: 'Splint', kerb: 'Kerbstift' };

function stift(s: S, a: Stift, x0: number, x1: number, cy: number, r = 15) {
  if (a === 'zylinder' || a === 'spann' || a === 'kerb') {
    pfad(s, `M${x0 + 6},${cy - r} L${x1 - 6},${cy - r} L${x1},${cy - r + 6} L${x1},${cy + r - 6} L${x1 - 6},${cy + r} L${x0 + 6},${cy + r} L${x0},${cy + r - 6} L${x0},${cy - r + 6} Z`, B, '#fff');
    if (a === 'spann') { L(s, x0 + 4, cy - 4, x1 - 4, cy - 4, N); L(s, x0 + 4, cy + 1, x1 - 4, cy + 1, N); }
    if (a === 'kerb') pfad(s, `M${x0 + 20},${cy} L${x1 - 6},${cy - 6} M${x0 + 20},${cy} L${x1 - 6},${cy + 6}`, N);
  }
  if (a === 'kegel') pfad(s, `M${x0 + 4},${cy - r + 4} L${x1 - 4},${cy - r - 3} Q${x1 + 4},${cy} ${x1 - 4},${cy + r + 3} L${x0 + 4},${cy + r - 4} Q${x0 - 4},${cy} ${x0 + 4},${cy - r + 4} Z`, B, '#fff');
  if (a === 'splint') {
    s.append(el('ellipse', { cx: x0 + 16, cy, rx: 16, ry: 17, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    s.append(el('ellipse', { cx: x0 + 16, cy, rx: 7, ry: 8, fill: '#fff', stroke: C.INK, 'stroke-width': N }));
    pfad(s, `M${x0 + 30},${cy - 9} L${x1 - 4},${cy - 9} Q${x1 + 2},${cy - 5} ${x1 - 4},${cy - 1} L${x0 + 32},${cy - 1}`, B, '#fff');
    pfad(s, `M${x0 + 32},${cy + 1} L${x1 - 34},${cy + 1} Q${x1 - 28},${cy + 5} ${x1 - 34},${cy + 9} L${x0 + 30},${cy + 9}`, B, '#fff');
    return;
  }
  mitte(s, x0 - 12, cy, x1 + 12, cy);
}

/** Mehrere Stifte untereinander, Buchstaben A, B, C … links. */
export function stifte(reihe: Stift[], titel = 'Stifte'): S {
  const s = blatt(40 + reihe.length * 62, titel);
  reihe.forEach((a, i) => {
    const cy = 46 + i * 62;
    txt(s, 50, cy + 8, 'ABCDE'[i], { 'font-size': 22, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
    stift(s, a, 110, 470, cy);
    if (a === 'spann') { // Stirnansicht mit Schlitz
      pfad(s, `M${560 + 15 * Math.cos(0.35)},${cy - 15 * Math.sin(0.35)} A15,15 0 1 0 ${560 + 15 * Math.cos(0.35)},${cy + 15 * Math.sin(0.35)}`, B);
      pfad(s, `M${560 + 10 * Math.cos(0.45)},${cy - 10 * Math.sin(0.45)} A10,10 0 1 0 ${560 + 10 * Math.cos(0.45)},${cy + 10 * Math.sin(0.45)}`, N);
    }
  });
  return s;
}

/** Kegelstift ISO 2339 mit Kegel 1 : 50 (überzeichnet). */
export function kegelstift(lab: { d?: string; D?: string; l?: string } = {}): S {
  const s = blatt(250, 'Kegelstift, Kegel 1 : 50 (überzeichnet)');
  const cy = 120, x0 = 150, x1 = 470, r0 = 26, r1 = 40;
  pfad(s, `M${x0 + 4},${cy - r0} L${x1 - 4},${cy - r1} Q${x1 + 6},${cy} ${x1 - 4},${cy + r1} L${x0 + 4},${cy + r0} Q${x0 - 6},${cy} ${x0 + 4},${cy - r0} Z`, B, '#fff');
  mitte(s, x0 - 20, cy, x1 + 20, cy);
  // Kegelangabe mit Hinweislinie
  pfad(s, `M${(x0 + x1) / 2},${cy - (r0 + r1) / 2} L${(x0 + x1) / 2 + 40},${cy - 76} L${(x0 + x1) / 2 + 120},${cy - 76}`, N);
  txt(s, (x0 + x1) / 2 + 48, cy - 82, '▷ 1 : 50', schrift);
  if (lab.d) massV(s, cy - r0, cy + r0, x0 - 40, lab.d, x0);
  if (lab.D) massV(s, cy - r1, cy + r1, x1 + 56, lab.D, x1);
  if (lab.l) massH(s, x0, x1, cy + r1 + 50, lab.l, cy + r0, cy + r1);
  return s;
}

/** Spannstift: Ansicht mit Schlitz und Stirnansicht mit Wanddicke s. */
export function spannstift(lab: { d?: string; l?: string; s?: string } = {}): S {
  const s = blatt(250, 'Spannstift (Spannhülse), geschlitzt');
  const cy = 118;
  stift(s, 'spann', 110, 400, cy, 24);
  const cx = 530, R = 50, ri = 38;
  pfad(s, `M${cx + R * Math.cos(0.18)},${cy - R * Math.sin(0.18)} A${R},${R} 0 1 0 ${cx + R * Math.cos(0.18)},${cy + R * Math.sin(0.18)} L${cx + ri * Math.cos(0.24)},${cy + ri * Math.sin(0.24)} A${ri},${ri} 0 1 1 ${cx + ri * Math.cos(0.24)},${cy - ri * Math.sin(0.24)} Z`, B, schraffur(s));
  mitte(s, cx - R - 12, cy, cx + R + 12, cy); mitte(s, cx, cy - R - 12, cx, cy + R + 12);
  if (lab.s) {
    L(s, cx, cy - R, cx - 70, cy - R, N); L(s, cx, cy - ri, cx - 70, cy - ri, N);
    txt(s, cx - 76, cy - 40, lab.s, { ...blau, 'text-anchor': 'end' });
  }
  if (lab.d) {
    massV(s, cy - 24, cy + 24, 84, '', 110);
    txt(s, 74, cy + 6, lab.d, { ...blau, 'text-anchor': 'end' });
  }
  if (lab.l) massH(s, 110, 400, cy + 74, lab.l, cy + 24);
  return gross(s, 17);
}

/** Blindniet vor dem Setzen in zwei Blechen: Klemmlänge x, Schaftlänge L. Werte in mm. */
export function blindniet(o: { s1: number; s2: number; L: number; lab?: { x?: string; L?: string; s1?: string; s2?: string } }): S {
  const k = 10; // px pro mm für die Länge; Bleche dicker gezeichnet (nicht massstäblich)
  const p1 = 24 + o.s1 * 8, p2 = 24 + o.s2 * 8;
  const s = blatt(Math.round(130 + p1 + p2 + (o.L - o.s1 - o.s2 + 3) * k), 'Blindniet vor dem Setzen (nicht massstäblich)');
  const cx = 300, y0 = 70, yM = y0 + p1, y1 = yM + p2, rs = 22, rd = 8;
  s.append(el('rect', { x: cx - 150, y: y0, width: 150 - rs - 3, height: p1, fill: schraffur(s), stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: cx + rs + 3, y: y0, width: 150 - rs - 3, height: p1, fill: schraffur(s), stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: cx - 150, y: yM, width: 150 - rs - 3, height: p2, fill: schraffur(s, true), stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: cx + rs + 3, y: yM, width: 150 - rs - 3, height: p2, fill: schraffur(s, true), stroke: C.INK, 'stroke-width': B }));
  // Niethülse mit Flachkopf
  const yE = y1 + (o.L - o.s1 - o.s2) * k;
  pfad(s, `M${cx - 52},${y0} Q${cx - 50},${y0 - 18} ${cx - 30},${y0 - 18} L${cx + 30},${y0 - 18} Q${cx + 50},${y0 - 18} ${cx + 52},${y0} Z`, B, '#fff');
  s.append(el('rect', { x: cx - rs, y: y0, width: 2 * rs, height: yE - y0, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  // Kanten im schmalen Spalt neben der Hülse: Trennfuge und Unterseite (TB S. 74)
  for (const y of [yM, y1]) { L(s, cx - rs - 3, y, cx - rs, y); L(s, cx + rs, y, cx + rs + 3, y); }
  // Dorn
  L(s, cx - rd, y0 - 50, cx - rd, yE - 4, N, VERD); L(s, cx + rd, y0 - 50, cx + rd, yE - 4, N, VERD);
  pfad(s, `M${cx - rd},${y0 - 50} L${cx - rd},${y0 - 18} M${cx + rd},${y0 - 50} L${cx + rd},${y0 - 18} M${cx - rd},${y0 - 50} L${cx},${y0 - 62} L${cx + rd},${y0 - 50}`);
  mitte(s, cx, y0 - 70, cx, yE + 20);
  const lb = o.lab ?? {};
  if (lb.x) massV(s, y0, y1, cx - 190, lb.x, cx - 150);
  if (lb.L) massV(s, y0, yE, cx + 190, lb.L, cx + rs);
  if (lb.s1) txt(s, cx + 205, (y0 + yM) / 2 + 6, lb.s1, blau);
  if (lb.s2) txt(s, cx + 205, (yM + y1) / 2 + 6, lb.s2, blau);
  return s;
}

/** Sechskantkopf von oben mit eingeprägter Festigkeitsklasse (Kennzeichnung ab d ≥ 5 mm, NA 4.6.1.4). */
export function kopfStempel(k: string): S {
  const s = blatt(220, `Schraubenkopf mit Kennzeichnung ${k}`);
  const cx = 320, cy = 110, E = 90;
  s.append(el('polygon', { points: sechseck(cx, cy, E), fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  s.append(el('circle', { cx, cy, r: E * 0.86, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  txt(s, cx, cy - 18, 'XYZ', { 'font-size': 20, fill: C.GRAU, 'text-anchor': 'middle' });
  txt(s, cx, cy + 26, k, { 'font-size': 36, 'font-weight': 700, fill: C.INK, 'text-anchor': 'middle' });
  txt(s, cx + E + 20, cy - 30, 'Herstellerzeichen', { 'font-size': 16, fill: C.GRAU });
  txt(s, cx + E + 20, cy + 20, 'Festigkeitsklasse', { 'font-size': 16, fill: C.GRAU });
  return s;
}
