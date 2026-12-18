// Bilder «Federn, Keilwellen und Kerbverzahnungen» nach Tabellenbuch S. 126 (DIN ISO 2162-1, DIN EN ISO 6413). Eigene Zeichnungen.
// Linien: Kanten breit, Fusslinie schmal, Teilkreis Strichpunkt. Masse und Hinweise blau.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.4, N = 1;
const L = (s: S | SVGGElement, x1: number, y1: number, x2: number, y2: number, w = B, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, 'stroke-linecap': 'round', ...o }));
const PL = (s: S | SVGGElement, pts: number[][], w = B, fill = 'none') =>
  s.append(el('polyline', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const mitte = (s: S | SVGGElement, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.9, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)), 'stroke-linecap': 'butt' });
const FEDER = '#9cc8ee';

function schraffur(s: S, id = 'fk', winkel = 45): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${winkel})` },
    el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${full})`;
}

// ============================ Federn ============================
export type Feder = 'druckRund' | 'druckQuadr' | 'zug' | 'dreh' | 'teller' | 'paketGleich' | 'paketWechsel';
/** Benennung genau wie im Buch S. 126. */
export const FEDER_NAME: Record<Feder, string> = {
  druckRund: 'Zylindrische Schrauben-Druckfeder (runder Draht)',
  druckQuadr: 'Zylindrische Schrauben-Druckfeder (quadr. Draht)',
  zug: 'Zylindrische Schrauben-Zugfeder',
  dreh: 'Zylindrische Schrauben-Drehfeder',
  teller: 'Tellerfeder (einfach)',
  paketGleich: 'Tellerfederpaket (gleichsinnig geschichtet)',
  paketWechsel: 'Tellerfederpaket (Teller wechselsinnig geschichtet)',
};
export const FEDER_MERK: Record<Feder, string> = {
  druckRund: 'Zickzack mit Hinweis ⌀ (runder Draht)',
  druckQuadr: 'Zickzack mit Hinweis □ (quadratischer Draht)',
  zug: 'enges Zickzack mit Ösen an beiden Enden',
  dreh: 'Zickzack, am Ende ein Kreis mit Schenkel',
  teller: 'ein flacher Kegel',
  paketGleich: 'mehrere Teller gleich herum ineinander gestapelt',
  paketWechsel: 'Teller abwechselnd gegeneinander: > < > <',
};

/** Zickzack einer Schraubenfeder (Sinnbild). cx Mitte, y0 oben, h Höhe, w Breite, n Windungen. */
function zickzack(g: S | SVGGElement, cx: number, y0: number, h: number, w: number, n: number) {
  const pts: number[][] = [[cx - w / 2, y0], [cx + w / 2, y0]];
  const dy = h / (2 * n);
  for (let i = 1; i <= 2 * n; i++) pts.push([cx + (i % 2 ? -w / 2 : w / 2), y0 + i * dy]);
  pts.push([pts[pts.length - 1][0] === cx - w / 2 ? cx + w / 2 : cx - w / 2, y0 + h]);
  PL(g, pts, 2);
}

/** Sinnbild einer Feder in einer Gruppe. k = Massstab, Mitte cx, Oberkante y0 (Höhe etwa 230·k). */
function federSinnbild(g: S | SVGGElement, f: Feder, cx: number, y0: number, k = 1) {
  const W = 90 * k, H = 200 * k;
  if (f === 'druckRund' || f === 'druckQuadr') {
    zickzack(g, cx, y0, H, W, 6);
    // Hinweis auf den Draht
    const hx = cx + W / 2 - 6 * k, hy = y0 + H * 0.55;
    L(g, hx, hy, hx + 38 * k, hy - 46 * k, 1.6);
    g.append(el('circle', { cx: hx, cy: hy, r: 3, fill: C.INK }));
    if (f === 'druckRund') {
      g.append(el('circle', { cx: hx + 50 * k, cy: hy - 58 * k, r: 10 * k, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
      L(g, hx + 38 * k, hy - 46 * k, hx + 62 * k, hy - 70 * k, 1.8);
    } else {
      g.append(el('rect', { x: hx + 40 * k, y: hy - 68 * k, width: 20 * k, height: 20 * k, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
    }
  } else if (f === 'zug') {
    zickzack(g, cx, y0 + 50 * k, H - 100 * k, W * 0.45, 7);
    for (const [y, sg] of [[y0 + 28 * k, -1], [y0 + H - 28 * k, 1]] as [number, number][]) {
      g.append(el('circle', { cx, cy: y, r: 24 * k, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
      L(g, cx, y + sg * 24 * k, cx, y + sg * 24 * k + sg * 0, 2);
    }
    mitte(g, cx - 40 * k, y0 + 28 * k, cx + 40 * k, y0 + 28 * k);
    mitte(g, cx, y0 - 6, cx, y0 + H + 6);
  } else if (f === 'dreh') {
    zickzack(g, cx, y0, H - 70 * k, W * 0.5, 6);
    const cy = y0 + H - 34 * k;
    g.append(el('circle', { cx, cy, r: 26 * k, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
    L(g, cx + 26 * k, cy, cx + 26 * k, cy + 40 * k, 2); // Schenkel
    mitte(g, cx - 40 * k, cy, cx + 40 * k, cy); mitte(g, cx, cy - 40 * k, cx, cy + 40 * k);
  } else {
    // Tellerfedern: Teller als flacher Kegel (Umriss schmal)
    const teller = (y: number, auf: boolean) => {
      const a = W * 0.7, i = W * 0.22, hh = 16 * k, t = 6 * k;
      const s = auf ? -1 : 1;
      PL(g, [[cx - a, y], [cx - i, y + s * hh], [cx + i, y + s * hh], [cx + a, y], [cx + a, y + t], [cx + i, y + s * hh + t], [cx - i, y + s * hh + t], [cx - a, y + t], [cx - a, y]], 1.8, '#fff');
    };
    const yM = y0 + H / 2;
    if (f === 'teller') teller(yM, true);
    if (f === 'paketGleich') [0, 1, 2, 3].forEach((i) => teller(yM - 10 * k + i * 9 * k, true));
    if (f === 'paketWechsel') [0, 1, 2, 3, 4, 5].forEach((i) => teller(y0 + 30 * k + i * 26 * k + (i % 2 ? 0 : 16 * k), i % 2 === 0));
    mitte(g, cx, y0 + (f === 'paketWechsel' ? 10 : H / 2 - 40 * k), cx, y0 + (f === 'paketWechsel' ? H + 10 : H / 2 + 50 * k));
  }
}

/** Ein Federsinnbild gross. */
export function federGross(f: Feder): S {
  const s = blatt(290, 'Sinnbild einer Feder');
  federSinnbild(s, f, 300, 40, 1.1);
  return s;
}

/** Vier Federsinnbilder A–D (2 × 2). */
export function federTafel(reihe: Feder[]): S {
  const s = blatt(560, 'Vier Federsinnbilder A bis D');
  reihe.forEach((f, i) => {
    const cx = 175 + (i % 2) * 300, y0 = 25 + Math.floor(i / 2) * 270;
    federSinnbild(s, f, cx, y0, 1);
    txt(s, cx - 140, y0 + 40, 'ABCD'[i], { 'font-size': 34, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
  });
  return s;
}

/** Druckfeder (runder Draht) in Ansicht, im Schnitt oder als Sinnbild (Spalten «Darstellung» und «Sinnbild» im Buch). */
export function druckfederArt(art: 'ansicht' | 'schnitt' | 'sinnbild'): S {
  const s = blatt(300, 'Schrauben-Druckfeder');
  const cx = 320, y0 = 40, H = 220, W = 120, n = 6, r = 9;
  if (art === 'sinnbild') { federSinnbild(s, 'druckRund', cx, y0, 1.1); return s; }
  const p = H / n; // Steigung
  for (let i = 0; i < n; i++) {
    const yl = y0 + i * p + r, yr = yl + p / 2;
    if (art === 'ansicht') {
      // Windung als schräges Band
      s.append(el('polygon', { points: `${cx - W / 2},${yl - r} ${cx + W / 2},${yr - r} ${cx + W / 2},${yr + r} ${cx - W / 2},${yl + r}`, fill: FEDER, stroke: C.INK, 'stroke-width': 1.6 }));
    } else {
      L(s, cx - W / 2, yl - r, cx + W / 2, yr - r, 1.4); L(s, cx - W / 2, yl + r, cx + W / 2, yr + r, 1.4);
      for (const [x, y] of [[cx - W / 2, yl], [cx + W / 2, yr]]) {
        s.append(el('circle', { cx: x, cy: y, r, fill: FEDER, stroke: C.INK, 'stroke-width': 1.6 }));
        L(s, x - r * 0.7, y + r * 0.7, x + r * 0.7, y - r * 0.7, 1);
      }
    }
  }
  mitte(s, cx, y0 - 10, cx, y0 + H + 30);
  if (art === 'schnitt') { mitte(s, cx - W / 2, y0, cx - W / 2, y0 + H + 20); mitte(s, cx + W / 2, y0, cx + W / 2, y0 + H + 20); }
  return s;
}

// ============================ Keilwellen ============================
export type Profil = 'keil' | 'zahn';
export const PROFIL_NAME: Record<Profil, string> = {
  keil: 'Keilwelle oder Keilnabe mit geraden Flanken',
  zahn: 'Zahnwelle oder Zahnnabe mit Evolventenflanken oder Kerbverzahnung',
};

/** Profilsymbol (gerade Flanken: Rechteck-Puls; Evolvente/Kerb: Trapez). */
function symbol(s: S, art: Profil, x: number, y: number, k = 1) {
  const h = 22 * k, w = 18 * k, f = 12 * k;
  if (art === 'keil') PL(s, [[x, y], [x + f, y], [x + f, y - h], [x + f + w, y - h], [x + f + w, y], [x + 2 * f + w, y]], 2.4);
  else PL(s, [[x, y], [x + f, y], [x + f + 7 * k, y - h], [x + f + w - 7 * k, y - h], [x + f + w, y], [x + 2 * f + w, y]], 2.4);
}

/** Zwei Symbole A und B (gross). */
export function symbolBild(art: Profil): S {
  const s = blatt(170, 'Symbol für das Profil einer Welle');
  symbol(s, art, 230, 120, 4);
  return s;
}

/** Welle mit Profil: Ansicht (oben), Teilschnitt (unten) und Seitenansicht. art keil oder zahn. hinweis: Hinweislinie mit Symbol. */
export function welleProfil(art: Profil, o: { hinweis?: boolean; seite?: boolean } = {}): S {
  const s = blatt(270, 'Welle mit Profil in Ansicht und Seitenansicht');
  const hat = schraffur(s);
  const cy = 145, ra = 58, rf = 46, rt = 52, x0 = 70, xp = 250, xe = 360, rw = 48;
  // Profilteil links (x0–xp), glatter Zapfen rechts (xp–xe, Radius rw)
  s.append(el('rect', { x: xp, y: cy - rw, width: xe - xp, height: 2 * rw, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: x0, y: cy - ra, width: xp - x0, height: 2 * ra, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  // untere Hälfte im Teilschnitt: bis zur Fusslinie schraffiert
  s.append(el('rect', { x: x0, y: cy + rf, width: xp - x0, height: ra - rf, fill: '#fff', stroke: 'none' }));
  s.append(el('rect', { x: x0, y: cy, width: xp - x0 + 30, height: rf, fill: hat, stroke: 'none' }));
  L(s, x0, cy + rf, xp, cy + rf, B);
  L(s, xp, cy, xp + 30, cy, N); // Ausbruchgrenze vereinfacht
  // obere Hälfte: Fusslinie schmal
  L(s, x0, cy - rf, xp, cy - rf, N);
  if (art === 'zahn') { mitte(s, x0 - 8, cy - rt, xp + 8, cy - rt); mitte(s, x0 - 8, cy + rt, xp + 8, cy + rt); }
  mitte(s, x0 - 20, cy, xe + 20, cy);
  if (o.hinweis !== false) {
    L(s, x0 + 40, cy - ra, x0 + 70, cy - ra - 40, 1.6, { stroke: C.L });
    L(s, x0 + 70, cy - ra - 40, x0 + 190, cy - ra - 40, 1.6, { stroke: C.L });
    s.append(el('circle', { cx: x0 + 40, cy: cy - ra, r: 4, fill: C.L }));
    symbol(s, art, x0 + 80, cy - ra - 46, 1);
    txt(s, x0 + 132, cy - ra - 48, '…', { 'font-size': 24 });
  }
  if (o.seite !== false) {
    const sx = 510;
    s.append(el('circle', { cx: sx, cy, r: ra, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    s.append(el('circle', { cx: sx, cy, r: rf, fill: 'none', stroke: C.INK, 'stroke-width': N }));
    if (art === 'zahn') s.append(el('circle', { cx: sx, cy, r: rt, fill: 'none', stroke: C.INK, 'stroke-width': 0.9, 'stroke-dasharray': strichpunkt(2 * Math.PI * rt, { zu: true }) }));
    mitte(s, sx - ra - 16, cy, sx + ra + 16, cy); mitte(s, sx, cy - ra - 16, sx, cy + ra + 16);
  }
  return s;
}

/** Keilwellenprofil im Querschnitt mit N Keilen, Innen-Ø d und Aussen-Ø D (blau). */
export function keilQuerschnitt(n: number, d: number, D: number): S {
  const s = blatt(330, 'Keilwelle im Querschnitt');
  const cx = 250, cy = 165, sc = 125 / D, ri = (d * sc), ra = (D * sc), b = Math.max(14, 0.25 * ri);
  const hat = schraffur(s);
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const w = (2 * Math.PI * i) / n;
    const keil = (r: number, t: number) => [cx + r * Math.cos(w) - t * Math.sin(w), cy + r * Math.sin(w) + t * Math.cos(w)];
    const ai = Math.asin(b / 2 / ri), w2 = (2 * Math.PI) / n;
    const p1 = keil(ri * Math.cos(ai), -b / 2), p2 = keil(Math.sqrt(ra * ra - (b * b) / 4), -b / 2), p3 = keil(Math.sqrt(ra * ra - (b * b) / 4), b / 2), p4 = keil(ri * Math.cos(ai), b / 2);
    if (i === 0) pts.push(`M${p1[0].toFixed(1)},${p1[1].toFixed(1)}`);
    pts.push(`L${p2[0].toFixed(1)},${p2[1].toFixed(1)} A${ra},${ra} 0 0 1 ${p3[0].toFixed(1)},${p3[1].toFixed(1)} L${p4[0].toFixed(1)},${p4[1].toFixed(1)}`);
    const wn = w + w2;
    const q = [cx + ri * Math.cos(wn - ai), cy + ri * Math.sin(wn - ai)];
    pts.push(`A${ri},${ri} 0 0 1 ${q[0].toFixed(1)},${q[1].toFixed(1)}`);
  }
  s.append(el('path', { d: pts.join(' ') + 'Z', fill: hat, stroke: C.INK, 'stroke-width': B }));
  mitte(s, cx - ra - 20, cy, cx + ra + 20, cy); mitte(s, cx, cy - ra - 20, cx, cy + ra + 20);
  // Masse rechts
  const id = s.getAttribute('data-mid'), mk = `url(#${id}L)`;
  const masse = (r: number, x: number, t: string) => {
    L(s, cx, cy - r, x + 8, cy - r, 0.8, { stroke: C.L }); L(s, cx, cy + r, x + 8, cy + r, 0.8, { stroke: C.L });
    L(s, x, cy, x, cy - r + 1, 1.8, { stroke: C.L, 'marker-end': mk }); L(s, x, cy, x, cy + r - 1, 1.8, { stroke: C.L, 'marker-end': mk });
    txt(s, x + 10, cy + 8, t, { 'font-size': 24, 'font-weight': 700, fill: C.L });
  };
  masse(ri, cx + ra + 50, `d = ${d}`);
  masse(ra, cx + ra + 160, `D = ${D}`);
  return s;
}
