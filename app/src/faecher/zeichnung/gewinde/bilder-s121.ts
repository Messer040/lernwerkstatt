// Bilder zu Tabellenbuch S. 121 «Darstellung von Schraubenverbindungen» (Heilige Bibliothek). Eigene Zeichnungen.
// Linien: Kanten breit, Gewinde-Kern schmal, Mittellinien Strichpunkt. Masse blau.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.2, N = 0.9;
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.8, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const R = (s: S, x: number, y: number, w: number, h: number, fill = '#fff', sw = B) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw }));
const poly = (s: S, pts: number[][], fill = '#fff', sw = B) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': sw }));

function schraffur(s: S, id = 'sv', winkel = 45): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: `rotate(${winkel})` },
    el('rect', { width: 10, height: 10, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${full})`;
}

/** Blauer Masspfeil mit Text. */
function mass(s: S, x1: number, y1: number, x2: number, y2: number, t: string, tx: number, ty: number, hell = false) {
  const farbe = hell ? C.V : C.L;
  const id = s.getAttribute('data-mid');
  const mk = hell ? `url(#${id}V)` : `url(#${id}L)`;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  L(s, mx, my, x1, y1, hell ? 2.6 : 1.8, { stroke: farbe, 'marker-end': mk });
  L(s, mx, my, x2, y2, hell ? 2.6 : 1.8, { stroke: farbe, 'marker-end': mk });
  txt(s, tx, ty, t, { 'font-size': 22, 'font-weight': 700, fill: farbe, 'font-style': 'italic' });
}

export type Gr = 'h1' | 'h2' | 'h3' | 'e' | 's' | 'd';

/** Sechskantschraube mit Mutter, vereinfacht (S. 121 rechts): Ansicht geschnitten und Draufsicht. hi = hervorgehobene Grösse. */
export function sechskantVereinfacht(o: { hi?: Gr; alle?: boolean } = {}): S {
  const s = blatt(470, 'Sechskantschraube und Mutter, vereinfacht');
  const hat = schraffur(s), hat2 = schraffur(s, 'sv2', -45);
  const d = 54, e = 2 * d, cx = 175;
  const h1 = 0.7 * d, h2 = 0.8 * d, h3 = 0.2 * d;
  const yT = 40; // Gewindeende oben
  const yM = yT + 22; // Mutter oben
  const yS = yM + h2, yP = yS + h3, yP2 = yP + 60, yK = yP2 + 60; // Scheibe, Platte 1, Platte 2, Kopf oben
  // Platten geschnitten, Bohrung etwas grösser als d
  const hb = d / 2 + 5;
  R(s, cx - 125, yP, 125 - hb, 60, hat); R(s, cx + hb, yP, 125 - hb, 60, hat);
  R(s, cx - 125, yP2, 125 - hb, 60, hat2); R(s, cx + hb, yP2, 125 - hb, 60, hat2);
  // Schraube (nicht geschnitten)
  R(s, cx - d / 2, yT, d, yK - yT);
  // Trennfuge der Platten: Kante im schmalen Spalt neben der Schraube sichtbar (TB S. 74)
  L(s, cx - hb, yP2, cx - d / 2, yP2, B); L(s, cx + d / 2, yP2, cx + hb, yP2, B);
  // Gewinde: Kern schmal bis zum Gewindeende (breit). Mutter und Scheibe verdecken es dazwischen.
  const yG = yP + 46;
  for (const v of [-1, 1]) L(s, cx + v * (d / 2 - 6), yT, cx + v * (d / 2 - 6), yG, N);
  L(s, cx - d / 2, yG, cx + d / 2, yG, B);
  // Scheibe
  R(s, cx - e / 2 - 8, yS, e + 16, h3);
  // Mutter
  R(s, cx - e / 2, yM, e, h2); L(s, cx - e / 4, yM, cx - e / 4, yM + h2, B); L(s, cx + e / 4, yM, cx + e / 4, yM + h2, B);
  // Kopf
  R(s, cx - e / 2, yK, e, h1); L(s, cx - e / 4, yK, cx - e / 4, yK + h1, B); L(s, cx + e / 4, yK, cx + e / 4, yK + h1, B);
  mitte(s, cx, yT - 16, cx, yK + h1 + 16);
  const zeig = (g: Gr) => o.alle || o.hi === g;
  const xm = cx + e / 2 + 52;
  if (zeig('h2')) mass(s, xm, yM, xm, yM + h2, 'h₂', xm + 8, yM + h2 / 2 + 8, o.hi === 'h2');
  if (zeig('h3')) { // schmales Mass: Pfeile von aussen, rechts neben der Platte
    const x3 = cx + 170, hell = o.hi === 'h3', mk = `url(#${s.getAttribute('data-mid')}${hell ? 'V' : 'L'})`, st = { stroke: hell ? C.V : C.L, 'marker-end': mk };
    for (const y of [yS, yP]) L(s, cx + e / 2 + 8, y, x3 + 6, y, 0.8, { stroke: C.L });
    L(s, x3, yS - 28, x3, yS, hell ? 2.6 : 1.8, st); L(s, x3, yP + 28, x3, yP, hell ? 2.6 : 1.8, st);
    txt(s, x3 + 14, yS + h3 / 2 + 8, 'h₃', { 'font-size': 22, 'font-weight': 700, fill: st.stroke, 'font-style': 'italic' });
  }
  if (zeig('h1')) mass(s, xm, yK, xm, yK + h1, 'h₁', xm + 8, yK + h1 / 2 + 8, o.hi === 'h1');
  if (zeig('d')) mass(s, cx - d / 2, yP + 30, cx + d / 2, yP + 30, 'd', cx - 18, yP + 22, o.hi === 'd');
  // Draufsicht: Sechskant mit e (über Ecken) und s (über Flächen)
  const qx = 500, qy = 200, re = e / 2 + 14;
  const pts = [...Array(6)].map((_, i) => { const w = (i * 60 * Math.PI) / 180; return [qx + re * Math.cos(w), qy + re * Math.sin(w)]; });
  poly(s, pts);
  s.append(el('circle', { cx: qx, cy: qy, r: (re * Math.sqrt(3)) / 2 - 4, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  // Gewindeende der Schraube von oben: Aussen-⌀ breit, Kern schmal als ¾-Kreis, gleicher Massstab wie e
  const k = (2 * re) / e, rg = (k * d) / 2, rk = k * (d / 2 - 6);
  s.append(el('circle', { cx: qx, cy: qy, r: rg, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  s.append(el('path', { d: `M${qx + rk * 0.17},${qy - rk * 0.985} A${rk},${rk} 0 1 0 ${qx + rk * 0.985},${qy + rk * 0.17}`, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  mitte(s, qx - re - 16, qy, qx + re + 16, qy); mitte(s, qx, qy - re - 16, qx, qy + re + 16);
  if (zeig('e')) mass(s, qx - re, qy + re + 36, qx + re, qy + re + 36, 'e', qx - 6, qy + re + 70, o.hi === 'e');
  if (zeig('e')) { L(s, qx - re, qy + 4, qx - re, qy + re + 42, 0.8, { stroke: C.L }); L(s, qx + re, qy + 4, qx + re, qy + re + 42, 0.8, { stroke: C.L }); }
  const sh = (re * Math.sqrt(3)) / 2;
  if (zeig('s')) {
    mass(s, qx + re + 34, qy - sh, qx + re + 34, qy + sh, 's', qx + re + 42, qy + 8, o.hi === 's');
    L(s, qx + re / 2, qy - sh, qx + re + 40, qy - sh, 0.8, { stroke: C.L }); L(s, qx + re / 2, qy + sh, qx + re + 40, qy + sh, 0.8, { stroke: C.L });
  }
  return s;
}

export type Verb = 'zylinder' | 'sechskant' | 'senk' | 'stift';
export const VERB_NAME: Record<Verb, string> = {
  zylinder: 'Verbindung mit Zylinderschraube',
  sechskant: 'Verbindung mit Sechskantschraube',
  senk: 'Verbindung mit Senkschraube',
  stift: 'Verbindung mit Stiftschraube',
};
export const VERB_MERK: Record<Verb, string> = {
  zylinder: 'zylindrischer Kopf, versenkt in einer Senkung mit geraden Wänden',
  sechskant: 'Sechskantkopf steht auf dem Bauteil oder in einer Ansenkung',
  senk: 'kegeliger Kopf, bündig in einer kegeligen Senkung',
  stift: 'Gewinde an beiden Enden, oben Scheibe und Mutter',
};

/** Eine Schraubenverbindung (S. 121 unten): Platte oben, Grundplatte mit Gewinde-Grundloch. */
function verbindung(s: S, art: Verb, cx: number, hat: string, hat2: string) {
  const d = 24, yO = 80, yU = 140, yE = 250, yG = 196, yN = 212, yL = 228; // Oberkante oben, Trennfuge, Unterkante, Schraubenende, nutzbare Gewindetiefe, Ende Kernloch
  const hb = d / 2 + 3;
  // obere Platte
  if (art === 'zylinder') {
    const k = 24; // Senkung halbe Breite
    poly(s, [[cx - 66, yO], [cx - k, yO], [cx - k, yO + 26], [cx - hb, yO + 26], [cx - hb, yU], [cx - 66, yU]], hat);
    poly(s, [[cx + 66, yO], [cx + k, yO], [cx + k, yO + 26], [cx + hb, yO + 26], [cx + hb, yU], [cx + 66, yU]], hat);
  } else if (art === 'senk') {
    poly(s, [[cx - 66, yO], [cx - 30, yO], [cx - hb, yO + 22], [cx - hb, yU], [cx - 66, yU]], hat);
    poly(s, [[cx + 66, yO], [cx + 30, yO], [cx + hb, yO + 22], [cx + hb, yU], [cx + 66, yU]], hat);
  } else {
    poly(s, [[cx - 66, yO], [cx - hb, yO], [cx - hb, yU], [cx - 66, yU]], hat);
    poly(s, [[cx + 66, yO], [cx + hb, yO], [cx + hb, yU], [cx + 66, yU]], hat);
  }
  // Grundplatte mit Grundloch (Kernloch, Bohrspitze)
  const rk = d / 2 - 4;
  poly(s, [[cx - 70, yU], [cx - rk, yU], [cx - rk, yL], [cx, yL + rk * 0.58], [cx + rk, yL], [cx + rk, yU], [cx + 70, yU], [cx + 70, yE], [cx - 70, yE]], hat2);
  // freies Innengewinde unter der Schraube: Kern breit, Aussen-⌀ schmal, Gewindeende und Ende des Kernlochs breit
  L(s, cx - rk, yL, cx + rk, yL, B); L(s, cx - d / 2, yN, cx + d / 2, yN, B);
  for (const v of [-1, 1]) L(s, cx + (v * d) / 2, yG, cx + (v * d) / 2, yN, N);
  // Schraube (nicht geschnitten); das Aussengewinde verdeckt das Innengewinde
  const yS = art === 'stift' ? yO - 70 : art === 'zylinder' ? yO : yO;
  R(s, cx - d / 2, yS, d, yG - yS);
  L(s, cx - d / 2 + 4, yU + 8, cx - d / 2 + 4, yG, N); L(s, cx + d / 2 - 4, yU + 8, cx + d / 2 - 4, yG, N);
  L(s, cx - d / 2, yU + 8, cx + d / 2, yU + 8, B);
  if (art === 'zylinder') { R(s, cx - 20, yO, 40, 26); R(s, cx - 7, yO, 14, 9, '#fff', N); }
  if (art === 'sechskant') { R(s, cx - 26, yO - 18, 52, 18); L(s, cx - 13, yO - 18, cx - 13, yO, B); L(s, cx + 13, yO - 18, cx + 13, yO, B); }
  if (art === 'senk') poly(s, [[cx - 30, yO], [cx + 30, yO], [cx + d / 2, yO + 22], [cx - d / 2, yO + 22]]);
  if (art === 'stift') {
    R(s, cx - 30, yO - 6, 60, 6); // Scheibe
    R(s, cx - 26, yO - 28, 52, 22); L(s, cx - 13, yO - 28, cx - 13, yO - 6, B); L(s, cx + 13, yO - 28, cx + 13, yO - 6, B); // Mutter
    L(s, cx - d / 2 + 4, yS, cx - d / 2 + 4, yO + 8, N); L(s, cx + d / 2 - 4, yS, cx + d / 2 - 4, yO + 8, N);
  }
  mitte(s, cx, (art === 'stift' ? yS : yO - 26) - 10, cx, yE + 10);
}

/** Vier Schraubenverbindungen A–D, 2 × 2 für das Handy. */
export function vierVerbindungen(reihe: Verb[]): S {
  const s = blatt(600, 'Vier Schraubenverbindungen A bis D');
  const hat = schraffur(s), hat2 = schraffur(s, 'sv2', -45);
  reihe.forEach((a, i) => {
    const g = el('g', { transform: `translate(${(i % 2) * 320} ${Math.floor(i / 2) * 290})` });
    s.append(g);
    const sub = s; // gleiche Defs, Gruppe als Ziel
    const vorher = sub.childNodes.length;
    verbindung(sub, a, 180, hat, hat2);
    // neu gezeichnete Elemente in die Gruppe verschieben
    const neu = [...sub.childNodes].slice(vorher);
    neu.forEach((n) => g.append(n));
    txt(s, (i % 2) * 320 + 50, Math.floor(i / 2) * 290 + 70, 'ABCD'[i], { 'font-size': 34, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
  });
  return s;
}

/** Gewindefreistich, bildlich oder sinnbildlich (S. 121): links Bolzen mit Bund (aussen), rechts Hülse mit Innengewinde (geschnitten). frage: Buchstabe als ?. */
export function freistichDIN76(art: 'bildlich' | 'sinnbildlich', o: { frage?: 'aussen' | 'innen' } = {}): S {
  const s = blatt(330, `Gewindefreistich ${art}`);
  const hat = schraffur(s);
  const cy = 160, bild = art === 'bildlich';
  // ---- Bolzen: Gewinde r 36, Freistich r 28, Bund r 64
  const x0 = 40, xf = 170, xb = 196, xe = 270, ra = 36, rf = 28, rb = 64;
  const halb = (sg: number) => {
    const y = (r: number) => cy + sg * r;
    const pts = bild
      ? [[x0, y(ra)], [xf, y(ra)], [xf + 8, y(rf)], [xb, y(rf)], [xb, y(rb)], [xe, y(rb)], [xe, cy]]
      : [[x0, y(ra)], [xb, y(ra)], [xb, y(rb)], [xe, y(rb)], [xe, cy]];
    s.append(el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': B }));
    L(s, x0 + 4, y(ra - 6), bild ? xf : xb, y(ra - 6), N);
  };
  halb(-1); halb(1);
  L(s, x0, cy - ra, x0, cy + ra, B);
  if (bild) L(s, xf, cy - ra, xf, cy + ra, B); // sinnbildlich: Gewinde bis zum Bund, keine Linie davor (TB S. 121)
  L(s, xb, cy - rb, xb, cy + rb, B); // Absatzkante am Bund über den ganzen grösseren ⌀
  mitte(s, x0 - 14, cy, xe + 14, cy);
  // ---- Hülse mit Innengewinde: Kernloch r 30, Gewinde aussen r 36, Freistich r 42, Bohrung hinten r 22
  const xi = 330, xg = 440, xh = 470, xr = 600, rk = 30, rg = 36, rfi = 42, rh = 22, rA = 86;
  const hulse = (sg: number) => {
    const y = (r: number) => cy + sg * r;
    const pts = bild
      ? [[xi, y(rk)], [xg, y(rk)], [xg + 6, y(rfi)], [xh, y(rfi)], [xh, y(rh)], [xr, y(rh)], [xr, y(rA)], [xi, y(rA)]]
      : [[xi, y(rk)], [xh, y(rk)], [xh, y(rh)], [xr, y(rh)], [xr, y(rA)], [xi, y(rA)]];
    poly(s, pts, hat);
    L(s, xi, y(rg), bild ? xg : xh, y(rg), N);
  };
  hulse(-1); hulse(1);
  L(s, bild ? xg : xh, cy - rk, bild ? xg : xh, cy + rk, B);
  // Kanten der offenen Bohrung: Stirnseiten und Absatz zur kleinen Bohrung (TB S. 74)
  L(s, xi, cy - rk, xi, cy + rk, B); L(s, xr, cy - rh, xr, cy + rh, B);
  if (bild) L(s, xh, cy - rh, xh, cy + rh, B);
  mitte(s, xi - 14, cy, xr + 14, cy);
  const fa = o.frage === 'aussen' ? 'DIN 76-?' : 'DIN 76-A', fi = o.frage === 'innen' ? 'DIN 76-?' : 'DIN 76-D';
  const blau = { 'font-size': 22, fill: C.L, 'font-weight': 600 };
  // Hinweislinie aussen (unten)
  const pa = [bild ? xf + 12 : xb - 4, cy + (bild ? rf : ra)];
  L(s, pa[0], pa[1], 130, 300, 1.4, { stroke: C.L }); L(s, 130, 300, 20, 300, 1.4, { stroke: C.L });
  s.append(el('circle', { cx: pa[0], cy: pa[1], r: 4, fill: C.L }));
  txt(s, 22, 292, fa, blau);
  // Hinweislinie innen (oben)
  const pi = [bild ? xg + 14 : xh - 6, cy - (bild ? rfi : rk)];
  L(s, pi[0], pi[1], 500, 30, 1.4, { stroke: C.L }); L(s, 500, 30, 630, 30, 1.4, { stroke: C.L });
  s.append(el('circle', { cx: pi[0], cy: pi[1], r: 4, fill: C.L }));
  txt(s, 512, 22, fi, blau);
  return s;
}
