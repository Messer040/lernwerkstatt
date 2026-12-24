// Bilder zur Probeklausur Oberflächenbeschaffenheit (Stoff TopDesign Kap. 7). Eigene Teile und Masse.
// Symbole nach Normen-Auszug S. 87–94. Referenzen: K0055 (Lager, Deckel, Dichtring im Halbschnitt), K0061 (Oberflächenangabe an der Welle).
import { C, blatt, el, strichpunkt, txt } from '../../../core/draw/svg';
import { hinweislinie } from '../../../core/draw/gps';
import { massW } from '../bemassung/bilder';
import { abstand, symbol, type SymOpt } from './bilder';

type S = SVGSVGElement;
const DICK = 2.6, FS = 19, FUELL = '#eef2f7';
const ln = (s: S, x1: number, y1: number, x2: number, y2: number, w = DICK, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, 1, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const verdeckt = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, 1.3, { 'stroke-dasharray': '10 4' });
const form = (s: S, p: number[][], fill: string = FUELL, w = DICK) =>
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const kreis = (s: S, cx: number, cy: number, r: number, fill = '#fff', w = DICK) => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': w }));
const nummer = (s: S, x: number, y: number, n: number | string, farbe: string = C.L) => {
  s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: farbe, 'stroke-width': 1.8 }));
  txt(s, x, y + 7, String(n), { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 20, fill: farbe });
};
const notiz = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 18, fill: C.GRAU, ...o });
/** Schraffur 45° (richtung 1) oder 135° (richtung −1). Gleiche Teile haben immer die gleiche Schraffur. */
const schraffur = (s: S, richtung: 1 | -1, w = 10) => {
  const id = `${s.getAttribute('data-mid')}ok${richtung > 0 ? 'a' : 'b'}${w}`;
  if (!s.querySelector(`#${id}`)) s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: w, height: w, patternTransform: `rotate(${45 * richtung})` },
    el('rect', { width: w, height: w, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: w, stroke: C.INK, 'stroke-width': 1 })));
  return `url(#${id})`;
};
const breit = (t: string, k: number, fs: number) => (abstand(t).length * fs * 0.54) / k + 1.6;
/** Symbol mit passender Strichlänge. */
const sym = (s: S, x: number, y: number, o: SymOpt = {}) => {
  const k = o.k ?? 4, fs = o.fs ?? FS;
  symbol(s, x, y, { art: 'spanend', ...o, k, fs, w: o.w ?? Math.max(breit(o.ra ?? '', k, fs), breit(o.verf ?? '', k, fs)) });
};
const klammer = (s: S, x: number, y: number, auf: boolean) =>
  s.append(el('path', { d: `M${x},${y - 54} q${auf ? -14 : 14},30 0,60`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
/** Sammelangabe, auf Wunsch mit leerem Grundsymbol in Klammern. */
const sammel = (s: S, x: number, y: number, ra: string, mitKlammer: boolean) => {
  notiz(s, x, y - 14, 'Beim Schriftfeld:');
  sym(s, x + 178, y, { ra });
  if (mitKlammer) { klammer(s, x + 312, y, true); symbol(s, x + 328, y, { k: 4 }); klammer(s, x + 364, y, false); }
};
/** Symmetriezeichen an den Enden einer Mittellinie (halbe Darstellung). */
const symmetrie = (s: S, x: number, y: number) => { for (const d of [-3, 3]) ln(s, x + d, y - 9, x + d, y + 9, 1.2); };

/** Welle mit Radial-Wellendichtring (halbe Darstellung). loes: richtige Angabe statt «?». */
export function dichtstelle(loes = false): S {
  const s = blatt(330, 'Welle mit Radial-Wellendichtring im Halbschnitt');
  const yw = 190, ya = 290;
  // Welle in Ansicht: Laufstelle, rechts abgesetzt
  form(s, [[70, ya], [70, yw], [400, yw], [400, 226], [510, 226], [510, ya]]);
  s.append(el('line', { x1: 70, y1: ya, x2: 510, y2: ya, stroke: FUELL, 'stroke-width': 5 }));
  ln(s, 400, yw, 400, ya);
  // Gehäuse
  form(s, [[130, 40], [230, 40], [230, 92], [130, 92]], schraffur(s, 1));
  // Dichtring: Mantel, Boden und Lippe aus Elastomer, Versteifungsring, Zugfeder
  s.append(el('path', { d: `M140,92 L220,92 L220,106 L156,106 L156,146 L182,154 L204,148 L208,168 L186,${yw} L176,172 L140,160 Z`, fill: '#5b6472', stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: 'M212,99 L148,99 L148,142', fill: 'none', stroke: '#fff', 'stroke-width': 3.4 }));
  kreis(s, 193, 145, 6, '#fff', 1.8);
  achse(s, 45, ya, 535, ya); symmetrie(s, 56, ya); symmetrie(s, 524, ya);
  if (loes) sym(s, 270, yw, { verf: 'drallfrei geschliffen', ra: 'Ra 0,4', k: 4.4, fs: 20 });
  else { sym(s, 270, yw, { ra: '?', k: 4.4, fs: 24, w: 12 }); }
  notiz(s, 246, 66, 'Gehäuse'); notiz(s, 92, 246, 'Welle, Lauffläche');
  txt(s, 118, 134, 'Dichtring', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'end' });
  return s;
}

/** Vergrössertes Oberflächenprofil: gestrichelte Wellenlinie (1) und feine Zacken darauf (2). */
export function welleUndRauheit(): S {
  const s = blatt(280, 'Vergrössertes Profil mit grossen und feinen Abweichungen');
  const y = (x: number) => 140 - 34 * Math.sin(((x - 40) / 280) * 2 * Math.PI);
  const zack = [9, -7, 12, -10, 7, -12, 10, -6, 13, -9];
  const punkte: string[] = [], welle: string[] = [];
  for (let x = 40, i = 0; x <= 600; x += 8, i++) { punkte.push(`${x},${(y(x) - zack[i % 10]).toFixed(1)}`); welle.push(`${x},${y(x).toFixed(1)}`); }
  s.append(el('polygon', { points: `40,250 ${punkte.join(' ')} 600,250`, fill: FUELL, stroke: 'none' }));
  s.append(el('polyline', { points: punkte.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  s.append(el('polyline', { points: welle.join(' '), fill: 'none', stroke: C.L, 'stroke-width': 3, 'stroke-dasharray': '14 7' }));
  hinweislinie(s, [[285, 44], [250, y(250)]]); nummer(s, 290, 32, 1);
  hinweislinie(s, [[480, 44], [464, y(464) - 12]]); nummer(s, 484, 32, 2);
  notiz(s, 60, 232, 'Werkstück (stark vergrössert)');
  return s;
}

/** Drei Symbole A, B, C: Bereich, nur Verfahren, Verfahren frei. */
export function dreiAngaben(oben: string, unten: string, verf: string, frei: string): S {
  const s = blatt(210, 'Drei Oberflächenangaben A, B und C');
  const o = { k: 7, fs: 24 };
  sym(s, 52, 140, { ...o, ra: oben, ra2: unten });
  sym(s, 262, 140, { ...o, verf });
  sym(s, 462, 140, { ...o, art: 'frei', ra: frei });
  [[52, 'A'], [262, 'B'], [462, 'C']].forEach(([x, t]) => { ln(s, Number(x) - 36, 140, Number(x) + 60, 140); nummer(s, Number(x), 172, t); });
  return s;
}

/** Vereinfachtes Profil über eine Einzelmessstrecke: vier Dreiecke mit gleicher Grundlinie. */
export function dreieckProfil(h: [number, number], v: [number, number], lr: string, loes = false): S {
  const s = blatt(345, 'Vereinfachtes Rauheitsprofil über eine Einzelmessstrecke');
  const x0 = 60, b = 125, y = 165, k = 9;
  [h[0], -v[0], h[1], -v[1]].forEach((a, i) => {
    const x = x0 + i * b;
    s.append(el('polygon', { points: `${x},${y} ${x + b / 2},${y - a * k} ${x + b},${y}`, fill: a > 0 ? '#f3dcb4' : '#dbe7f5', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    txt(s, x + b / 2, a > 0 ? y - a * k - 10 : y - a * k + 24, String(Math.abs(a)), { 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 600, fill: C.L });
  });
  achse(s, x0 - 24, y, x0 + 4 * b + 24, y);
  if (loes) {
    const ra = (h[0] + h[1]) / 4;
    s.append(el('rect', { x: x0, y: y - ra * k, width: 4 * b, height: ra * k, fill: 'none', stroke: C.V, 'stroke-width': 2.6 }));
    txt(s, x0 + 4 * b + 8, y - (ra * k) / 2 + 2, 'Ra', { 'font-size': 20, 'font-weight': 700, fill: C.V });
  }
  massW(s, x0, x0 + 4 * b, 322, lr, y);
  notiz(s, 20, 22, 'Höhen in µm, stark überhöht');
  return s;
}

/** Flanschbuchse im Schnitt mit vier falschen Angaben. nr[i] = Nummer beim Fehler i (Mittellinie, Bohrloch, doppelt, kopfstehend). null = richtig. */
export function flanschbuchse(nr: number[] | null): S {
  const s = blatt(456, nr ? 'Flanschbuchse mit vier falschen Oberflächenangaben' : 'Flanschbuchse mit richtigen Oberflächenangaben');
  const cy = 205, xa = 170, xb = 226, xc = 440, R = 120, N = 62, B = 34, rl = 9, L = 92;
  const h = schraffur(s, 1);
  for (const v of [-1, 1]) {
    const q = (r: number) => cy + v * r;
    form(s, [[xa, q(B)], [xa, q(L - rl)], [xb, q(L - rl)], [xb, q(N)], [xc, q(N)], [xc, q(B)]], h);
    form(s, [[xa, q(L + rl)], [xa, q(R)], [xb, q(R)], [xb, q(L + rl)]], h);
    for (const x of [xa, xb]) ln(s, x, q(L - rl), x, q(L + rl));
    achse(s, xa - 14, q(L), xb + 14, q(L));
  }
  for (const x of [xa, xc]) ln(s, x, cy - B, x, cy + B);
  achse(s, nr ? 24 : xa - 20, cy, xc + 20, cy);
  sym(s, 330, cy - N, { ra: 'Ra 1,6' });
  if (nr) {
    sym(s, 62, cy, { ra: 'Ra 0,8' }); nummer(s, 24, cy - 28, nr[0]);
    hinweislinie(s, [[26, 82], [120, 82], [xa + 16, cy - L + rl]]);
    sym(s, 40, 82, { ra: 'Ra 12,5' }); nummer(s, 168, 50, nr[1]);
    hinweislinie(s, [[480, 330], [390, 330], [360, cy + N]]);
    sym(s, 406, 330, { ra: 'Ra 1,6' }); nummer(s, 510, 316, nr[2]);
    sym(s, 208, cy + R, { ra: 'Ra 6,3', dreh: 180 }); nummer(s, 242, 348, nr[3]);
  } else {
    // Bohrung auf der Masshilfslinie. In der Aufgabe fehlt sie, sonst stünde Ra 0,8 zweimal im Bild und der Fehler wäre nicht eindeutig.
    ln(s, xc + 4, cy + B, xc + 150, cy + B, 1.1);
    sym(s, xc + 50, cy + B, { ra: 'Ra 0,8' });
    hinweislinie(s, [[330, 366], [236, 366], [206, cy + R]]);
    sym(s, 252, 366, { ra: 'Ra 6,3' });
  }
  sammel(s, 40, 444, 'Ra 3,2', true);
  return s;
}

/** Platte mit Langloch in zwei Ansichten. waagrecht: Lage des Langlochs. zeichen/ra: Angaben am Symbol. */
export function langlochPlatte(waagrecht: boolean, a: { ra: string; ra2?: string; rille: string }, stirn: SymOpt | null): S {
  const s = blatt(360, 'Platte mit Langloch, Vorderansicht und Seitenansicht von links');
  const x0 = 120, b = 200, y0 = 110, t = 180, xs = 400, d = 44, cx = x0 + b / 2, cy = y0 + t / 2, r = 24, m = 38;
  form(s, [[x0, y0], [x0 + b, y0], [x0 + b, y0 + t], [x0, y0 + t]]);
  form(s, [[xs, y0], [xs + d, y0], [xs + d, y0 + t], [xs, y0 + t]]);
  const [mx, my] = waagrecht ? [m, 0] : [0, m];
  s.append(el('rect', { x: cx - mx - r, y: cy - my - r, width: 2 * (mx + r), height: 2 * (my + r), rx: r, fill: '#fff', stroke: C.INK, 'stroke-width': DICK }));
  achse(s, cx - mx - r - 12, cy, cx + mx + r + 12, cy); achse(s, cx, cy - my - r - 12, cx, cy + my + r + 12);
  if (waagrecht) for (const v of [-1, 1]) achse(s, cx + v * mx, cy - r - 12, cx + v * mx, cy + r + 12);
  else for (const v of [-1, 1]) achse(s, cx - r - 12, cy + v * my, cx + r + 12, cy + v * my);
  for (const v of [-1, 1]) verdeckt(s, xs, cy + v * (my + r), xs + d, cy + v * (my + r));
  achse(s, xs - 10, cy, xs + d + 10, cy);
  if (!waagrecht) for (const v of [-1, 1]) achse(s, xs - 10, cy + v * my, xs + d + 10, cy + v * my);
  // Rillen auf der Vorderseite
  const ril = (x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, 1.4, { stroke: C.V });
  if (waagrecht) for (const y of [122, 134, 146, 158, 242, 254, 266, 278]) ril(x0 + 8, y, x0 + b - 8, y);
  else for (const x of [132, 144, 156, 168, 180, 260, 272, 284, 296, 308]) ril(x, y0 + 8, x, y0 + t - 8);
  hinweislinie(s, [[610, 160], [490, 160], [xs + d, 180]]);
  sym(s, 512, 160, { ra: a.ra, ra2: a.ra2, rille: a.rille, k: 6, fs: 20 });
  // Stirnfläche links
  hinweislinie(s, [[20, 74], [104, 74], [x0, 150]]);
  if (stirn) sym(s, 32, 74, { k: 4, ...stirn }); else txt(s, 54, 64, '?', { 'font-size': 26, 'font-weight': 700, 'text-anchor': 'middle' });
  notiz(s, x0, 318, 'Vorderansicht'); notiz(s, xs - 40, 318, 'Seitenansicht von links');
  txt(s, x0, 344, 'orange: Bearbeitungsrillen', { 'font-size': 18, fill: C.V });
  return s;
}

export type Profil = 'L' | 'T' | 'U';
const UMRISS: Record<Profil, number[][]> = {
  L: [[90, 60], [140, 60], [140, 170], [290, 170], [290, 220], [90, 220]],
  T: [[90, 60], [290, 60], [290, 110], [215, 110], [215, 220], [165, 220], [165, 110], [90, 110]],
  U: [[90, 60], [140, 60], [140, 170], [240, 170], [240, 60], [290, 60], [290, 220], [90, 220]],
};
/** Anzahl Flächen eines Profilstücks: alle Seiten der Kontur, dazu Vorder- und Rückseite. */
export const flaechen = (f: Profil) => UMRISS[f].length + 2;
/** Profilstück in zwei Ansichten. loes: Unterseite mit eigenem Symbol und Sammelangabe mit Klammer. */
export function profilstueck(f: Profil, ra: string, fein: string, loes = false): S {
  const s = blatt(360, `${f}-Stück in zwei Ansichten`);
  form(s, UMRISS[f]);
  form(s, [[390, 60], [540, 60], [540, 220], [390, 220]]);
  if (f === 'T') ln(s, 390, 110, 540, 110); else verdeckt(s, 390, 170, 540, 170);
  notiz(s, 370, 40, 'Seitenansicht von links'); notiz(s, 90, 40, 'Vorderansicht');
  if (loes) {
    hinweislinie(s, [[330, 278], [226, 278], [195, 220]]);
    sym(s, 244, 278, { ra: fein });
    UMRISS[f].forEach((a, i, P) => {
      const b = P[(i + 1) % P.length];
      if (a[1] !== 220 || b[1] !== 220) ln(s, a[0], a[1], b[0], b[1], 4.5, { stroke: C.L });
    });
    sammel(s, 90, 340, ra, true);
  } else { hinweislinie(s, [[226, 278], [195, 220]]); notiz(s, 234, 284, 'Unterseite'); }
  return s;
}

/** Erreichbare Rauheit nach Normen-Auszug Tab. 94/1 (Auswahl). von/bis = normale Werkstattpraxis, fein = mit besonderer Sorgfalt. */
export const VERFAHREN_NA: { n: string; spanlos: boolean; von: number; bis: number; fein: number }[] = [
  { n: 'Druckgiessen', spanlos: true, von: 25, bis: 3.2, fein: 1.6 },
  { n: 'Strangpressen', spanlos: true, von: 6.3, bis: 1.6, fein: 0.8 },
  { n: 'Kaltwalzen', spanlos: true, von: 3.2, bis: 1.6, fein: 0.8 },
  { n: 'Ziehen (kalt)', spanlos: true, von: 3.2, bis: 0.8, fein: 0.4 },
  { n: 'Umfangfräsen', spanlos: false, von: 6.3, bis: 1.6, fein: 0.8 },
  { n: 'Rund-Längsschleifen', spanlos: false, von: 1.6, bis: 0.4, fein: 0.1 },
  { n: 'Honen', spanlos: false, von: 0.8, bis: 0.2, fein: 0.1 },
  { n: 'Läppen', spanlos: false, von: 0.2, bis: 0.1, fein: 0.05 },
];
const STUFEN = [25, 12.5, 6.3, 3.2, 1.6, 0.8, 0.4, 0.2, 0.1, 0.05];
export const normal = (v: { von: number; bis: number }, ra: number) => ra <= v.von && ra >= v.bis;
export function verfahrenNA(marke?: number): S {
  const s = blatt(420, 'Erreichbare Rauheit nach Herstellungsverfahren');
  const x0 = 220, w = 41, y0 = 62, h = 36, X = (ra: number) => x0 + STUFEN.indexOf(ra) * w;
  txt(s, 10, 48, 'Ra in µm', { 'font-size': 18, 'font-weight': 600 });
  STUFEN.forEach((r, i) => {
    if (r === marke) s.append(el('rect', { x: x0 + i * w, y: 26, width: w, height: y0 - 26 + 8 * h, fill: '#fde8cf' }));
    ln(s, x0 + i * w, y0, x0 + i * w, y0 + 8 * h, 1, { stroke: '#c9ced6' });
    txt(s, x0 + (i + 0.5) * w, 48, String(r).replace('.', ','), { 'text-anchor': 'middle', 'font-size': 17.5 });
  });
  ln(s, x0 + 10 * w, y0, x0 + 10 * w, y0 + 8 * h, 1, { stroke: '#c9ced6' });
  VERFAHREN_NA.forEach((v, i) => {
    const y = y0 + i * h;
    ln(s, i % 4 ? 30 : 10, y, x0 + 10 * w, y, i === 4 ? 2.4 : 1, { stroke: i === 4 ? C.INK : '#c9ced6' });
    txt(s, 32, y + 25, v.n, { 'font-size': 18 });
    s.append(el('rect', { x: X(v.bis) + w, y: y + 9, width: X(v.fein) - X(v.bis), height: 18, fill: '#a9c8ea' }));
    s.append(el('rect', { x: X(v.von), y: y + 9, width: X(v.bis) + w - X(v.von), height: 18, fill: C.L }));
  });
  ln(s, 10, y0 + 8 * h, x0 + 10 * w, y0 + 8 * h, 1, { stroke: '#c9ced6' });
  for (const [t, a] of [['spanlos', 2], ['spanend', 6]] as const) txt(s, 21, y0 + a * h, t, { 'font-size': 17.5, fill: C.GRAU, 'text-anchor': 'middle', transform: `rotate(-90 21 ${y0 + a * h})` });
  s.append(el('rect', { x: 26, y: 376, width: 30, height: 18, fill: C.L })); notiz(s, 64, 392, 'normale Werkstattpraxis');
  s.append(el('rect', { x: 310, y: 376, width: 30, height: 18, fill: '#a9c8ea' })); notiz(s, 348, 392, 'mit besonderer Sorgfalt');
  return s;
}

/** Lagerstelle in einem Gehäuse (halbe Darstellung, Schrauben weggelassen) mit vier nummerierten Flächen. */
export function lagerstelle(): S {
  const s = blatt(400, 'Lagerstelle mit Gehäuse, Deckel und Welle, vier Flächen nummeriert');
  const ya = 360, hg = schraffur(s, 1), hd = schraffur(s, -1), hl = schraffur(s, 1, 7);
  // Gehäuse (Guss) mit Schulter für den Aussenring und Gewindeloch
  s.append(el('path', { d: 'M150,60 L330,60 L330,170 L210,170 L210,196 L150,196 Z', fill: hg, stroke: C.INK, 'stroke-width': DICK, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: 'M330,97 L274,97 L265,106 L274,115 L330,115 Z', fill: '#fff', stroke: C.INK, 'stroke-width': DICK, 'stroke-linejoin': 'round' }));
  for (const y of [93, 119]) ln(s, 286, y, 330, y, 1.1);
  ln(s, 286, 93, 286, 119);
  // Deckel mit Zentrierung und Durchgangsloch
  s.append(el('path', { d: 'M330,60 L370,60 L370,92 L330,92 Z', fill: hd, stroke: C.INK, 'stroke-width': DICK }));
  s.append(el('path', { d: 'M330,120 L370,120 L370,278 L340,278 L340,196 L300,196 L300,170 L330,170 Z', fill: hd, stroke: C.INK, 'stroke-width': DICK, 'stroke-linejoin': 'round' }));
  ln(s, 370, 92, 370, 120);
  achse(s, 254, 106, 384, 106);
  // Welle: Bund, Lagersitz, Zapfen
  form(s, [[80, ya], [80, 262], [210, 262], [210, 280], [312, 280], [312, 290], [520, 290], [520, ya]]);
  s.append(el('line', { x1: 80, y1: ya, x2: 520, y2: ya, stroke: FUELL, 'stroke-width': 5 }));
  ln(s, 210, 262, 210, ya); ln(s, 312, 280, 312, ya);
  // Rillenkugellager
  form(s, [[210, 170], [300, 170], [300, 202], [210, 202]], hl); form(s, [[210, 248], [300, 248], [300, 280], [210, 280]], hl);
  kreis(s, 255, 225, 28); achse(s, 219, 225, 291, 225); achse(s, 255, 189, 255, 261);
  for (const x of [210, 300]) ln(s, x, 170, x, 280);
  // sichtbare Kanten hinter der Schnittebene: Gehäusebohrung links, Deckelbohrung rechts
  ln(s, 150, 196, 150, 262);
  for (const x of [340, 370]) ln(s, x, 278, x, 290);
  achse(s, 56, ya, 544, ya); symmetrie(s, 66, ya); symmetrie(s, 534, ya);
  // Flachdichtung: schmaler Schnitt, voll schwarz
  for (const [a, b] of [[60, 92], [120, 170]]) ln(s, 330, a, 330, b, 6);
  // Nummern mit Hinweis auf die Fläche
  const zeig = (n: number, x: number, y: number, px: number, py: number) => { hinweislinie(s, [[x, y], [px, py]], C.L); nummer(s, x, y, n); };
  zeig(1, 200, 24, 184, 60);
  zeig(2, 255, 330, 255, 280);
  zeig(3, 246, 144, 327, 144);
  zeig(4, 440, 118, 351, 92);
  notiz(s, 140, 134, 'Gehäuse (Guss)', { 'text-anchor': 'end' }); notiz(s, 382, 78, 'Deckel'); notiz(s, 96, 320, 'Welle');
  return s;
}
