// Bauteilbilder für «Masstoleranzen und Passungen» (ISO 286-1, ISO 2768-1, ISO 129-1).
// Eigene Zeichnungen. Körperkanten breit, Mass- und Masshilfslinien schmal, Masszahlen blau.
// Toleranzfelder: Bohrung hellviolett, Welle hellblau (in allen Bildern gleich).
import { C, blatt, el, massH, massV, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { massW } from '../bemassung/bilder';

type S = SVGSVGElement;
type A = Record<string, string | number>;

const FS = 20;
const KANTE = 2.6;
const DUENN = 1.1;
const FUELL = '#eef2f7';
export const FELD_B = '#ddd5f3';
export const FELD_W = '#cfe3f6';

const linie = (s: S, x1: number, y1: number, x2: number, y2: number, w = DUENN, farbe: string = C.INK, extra: A = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': w, ...extra }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  linie(s, x1, y1, x2, y2, 1, C.GRAU, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const rechteck = (s: S, x: number, y: number, w: number, h: number, fill: string = FUELL, sw = KANTE) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw }));
const notiz = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 19, fill: C.GRAU, ...o });
const pfeile = (s: S) => ({ 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

/** Abmass als Text mit Vorzeichen, z. B. «+0,12», «−0,05», «0». */
export type Tol = { n: string; o: string; u: string };

/** Nennmass mit zwei Abmassen übereinander (grösserer Wert oben). Bei o = u = '' nur das Nennmass. */
function tolText(g: SVGElement, x: number, y: number, t: Tol, farbe: string = C.L) {
  const e = (xx: number, yy: number, s: string, fs: number, anchor = 'start') => {
    const k = el('text', { x: xx, y: yy, 'font-size': fs, fill: farbe, 'text-anchor': anchor });
    k.textContent = s;
    g.append(k);
  };
  e(x, y, t.n, 26, 'end');
  if (t.o && t.o === t.u.replace('−', '+') && t.u.startsWith('−')) {
    e(x + 3, y, '±' + t.o.slice(1), 24);
    return;
  }
  e(x + 3, y - 12, t.o, 19);
  e(x + 3, y + 8, t.u, 19);
}

/** Senkrechtes Durchmessermass von y1 bis y2 bei x, Text gedreht (von rechts lesbar). */
function dmSenk(s: S, x: number, y1: number, y2: number, t: Tol) {
  linie(s, x, y1, x, y2, DUENN, C.INK, pfeile(s));
  const my = (y1 + y2) / 2;
  // Weisser Hof: Die Mittellinie läuft nicht durch die Masszahl (NA S. 60)
  const g = el('g', { transform: `rotate(-90 ${x} ${my})`, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round' });
  s.append(g);
  if (t.o || t.u) tolText(g, x + 6, my - 18, t);
  else { // nur Nennmass oder Toleranzklasse: mittig, sonst ragt der Text über die Bohrung hinaus
    const k = el('text', { x, y: my - 12, 'font-size': 26, fill: C.L, 'text-anchor': 'middle' });
    k.textContent = t.n;
    g.append(k);
  }
}

/** Nabe im Schnitt mit Bohrung (links) und/oder Welle in der Ansicht (rechts). */
export function bohrungWelle(b: Tol | null, w: Tol | null, titel = 'Bohrung und Welle', noten: [string, string] = ['Nabe mit Bohrung (Schnitt)', 'Welle (Ansicht)']): S {
  const s = blatt(330, titel);
  const cy = 160;
  const zeichneB = (x0: number) => {
    const L = 190, H = 250, d = 150;
    const top = cy - H / 2, bot = cy + H / 2;
    rechteck(s, x0, top, L, H / 2 - d / 2, ref(s, 'hat'));
    rechteck(s, x0, cy + d / 2, L, H / 2 - d / 2, ref(s, 'hat'));
    linie(s, x0, cy - d / 2, x0 + L, cy - d / 2, KANTE);
    linie(s, x0, cy + d / 2, x0 + L, cy + d / 2, KANTE);
    // Stirnseiten: Bohrungskante hinter der Schnittebene (TB S. 74)
    for (const x of [x0, x0 + L]) linie(s, x, cy - d / 2, x, cy + d / 2, KANTE);
    mitte(s, x0 - 14, cy, x0 + L + 14, cy);
    if (b) dmSenk(s, x0 + L / 2 + 40, cy - d / 2, cy + d / 2, { ...b, n: '⌀' + b.n });
    notiz(s, x0, bot + 24, noten[0]);
  };
  const zeichneW = (x0: number) => {
    const L = 170, d = 150;
    rechteck(s, x0, cy - d / 2, L, d);
    mitte(s, x0 - 14, cy, x0 + L + 14, cy);
    const xm = x0 + L + 62;
    linie(s, x0 + L + 4, cy - d / 2, xm + 6, cy - d / 2);
    linie(s, x0 + L + 4, cy + d / 2, xm + 6, cy + d / 2);
    if (w) dmSenk(s, xm, cy - d / 2, cy + d / 2, { ...w, n: '⌀' + w.n });
    notiz(s, x0, cy + 125 + 24, noten[1]);
  };
  if (b && w) { zeichneB(20); zeichneW(340); }
  else if (b) zeichneB(220);
  else zeichneW(200);
  return s;
}

export type Feld = { n: string; lo: number; hi: number; art: 'B' | 'W' };

/** Toleranzfelder in µm über und unter der Nulllinie. zahlen = Abmasse anschreiben. */
export function felder(fs: Feld[], o: { zahlen?: boolean; titel?: string } = {}): S {
  const zahlen = o.zahlen ?? true;
  const max = Math.max(0, ...fs.map((f) => f.hi));
  const min = Math.min(0, ...fs.map((f) => f.lo));
  const hPlot = 230;
  const k = hPlot / Math.max(max - min, 1);
  const top = 70;
  const y0 = top + max * k;
  const h = top + hPlot + 90;
  const s = blatt(h, o.titel ?? 'Toleranzfelder');
  const x0 = 120, bw = fs.length >= 4 ? 62 : 84, gap = Math.min(170, (630 - x0) / fs.length);
  linie(s, 20, y0, 630, y0, 2.6);
  txt(s, 20, y0 - 10, 'Nulllinie', { 'font-size': 19, fill: C.GRAU });
  txt(s, 20, 30, 'Abmasse in µm', { 'font-size': 19, fill: C.GRAU });
  fs.forEach((f, i) => {
    const x = x0 + i * gap;
    const yh = y0 - f.hi * k, yl = y0 - f.lo * k;
    rechteck(s, x, yh, bw, Math.max(3, yl - yh), f.art === 'B' ? FELD_B : FELD_W, 1.6);
    const z = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
    if (zahlen) {
      // Zahlen nie auf der Nulllinie: Abmasse ≥ 0 stehen darüber, negative darunter (0 beim Feld)
      const ueber = (y: number) => Math.min(y, y0 - 5), unter = (y: number) => Math.max(y, y0 + 21);
      let zh = f.hi > 0 ? ueber(yh + 8) : unter(yh + 8), zl = f.lo < 0 ? unter(yl + 8) : ueber(yl + 8);
      if (f.lo >= 0) zh = Math.min(zh, zl - 22); else zl = Math.max(zl, zh + 22);
      txt(s, x + bw + 5, zh, z(f.hi), { 'font-size': 21, fill: C.L });
      txt(s, x + bw + 5, zl, z(f.lo), { 'font-size': 21, fill: C.L });
    }
    const ny = f.lo < 0 ? Math.max(yl, y0) + 30 : Math.min(yh, y0) - 12;
    txt(s, x + bw / 2, ny, f.n, { 'font-size': 23, 'text-anchor': 'middle', 'font-weight': 600 });
  });
  // Legende nur für Feldarten, die im Bild vorkommen
  const arten = [['B', FELD_B, 'Bohrung'], ['W', FELD_W, 'Welle']].filter(([a]) => fs.some((f) => f.art === a));
  arten.forEach(([, farbe, name], i) => {
    rechteck(s, 20 + i * 170, h - 36, 26, 20, farbe, 1.2);
    txt(s, 54 + i * 170, h - 20, name, { 'font-size': 19 });
  });
  return s;
}

/** Schema mit den Abmassen der Bohrung (oben) und der Welle (unten). lab = Beschriftung der vier Pfeile. */
export function esEi(lab: [string, string, string, string]): S {
  const s = blatt(380, 'Abmasse ES, EI, es, ei');
  const y0 = 190;
  rechteck(s, 200, 24, 240, 40, ref(s, 'hat'));
  rechteck(s, 210, 64, 220, 52, FELD_B, 1.6);
  txt(s, 320, 98, 'Feld Bohrung', { 'font-size': 20, 'text-anchor': 'middle' });
  rechteck(s, 220, 262, 200, 100, FUELL);
  rechteck(s, 230, 222, 180, 52, FELD_W, 1.6);
  txt(s, 320, 256, 'Feld Welle', { 'font-size': 20, 'text-anchor': 'middle' });
  linie(s, 20, y0, 630, y0, 2.6);
  txt(s, 20, y0 + 28, 'Nulllinie', { 'font-size': 19, fill: C.GRAU });
  const pf = (x: number, ya: number, t: string, xh: number) => {
    linie(s, xh, ya, x + (x < xh ? -8 : 8), ya, DUENN);
    linie(s, x, y0, x, ya, 1.8, C.L, { 'marker-end': ref(s, 'L') });
    txt(s, x + 10, (y0 + ya) / 2 + 9, t, { 'font-size': 26, fill: C.L, 'font-weight': 600 });
  };
  pf(95, 64, lab[0], 210);
  pf(160, 116, lab[1], 210);
  pf(480, 222, lab[2], 410);
  pf(555, 274, lab[3], 410);
  return s;
}

/** «30 H7» gross mit Erklär-Pfeilen zu den Teilen. */
export function isoAngabe(n: number, bu: string, it: number): S {
  const s = blatt(230, 'ISO-Toleranzangabe');
  const y = 130;
  txt(s, 250, y, String(n), { 'font-size': 64, 'text-anchor': 'end', fill: C.L, 'font-weight': 600 });
  txt(s, 262, y, bu, { 'font-size': 64, fill: C.R, 'font-weight': 600 });
  txt(s, 262 + 44 * bu.length, y, String(it), { 'font-size': 64, fill: C.M, 'font-weight': 600 });
  const x2 = 262 + 44 * bu.length + 18;
  const tag = (nr: string, xa: number, ya: number, xb: number, yb: number, farbe: string) => {
    linie(s, xa, ya, xb, yb, 1.4, farbe);
    s.append(el('circle', { cx: xb, cy: yb, r: 15, fill: '#fff', stroke: farbe, 'stroke-width': 2 }));
    txt(s, xb, yb + 6, nr, { 'font-size': 17, 'text-anchor': 'middle', fill: farbe, 'font-weight': 600 });
  };
  tag('1', 215, 150, 160, 195, C.L);
  tag('2', 280, 70, 330, 35, C.R);
  tag('3', x2, 150, x2 + 70, 195, C.M);
  return s;
}

/** Grenzlehrdorn mit Beschriftung der beiden Seiten (Text frei, z. B. «Gut: 30,000»). */
export function lehrdorn(links: string, rechts: string, titel = 'Grenzlehrdorn'): S {
  const s = blatt(230, titel);
  const cy = 105;
  rechteck(s, 70, cy - 32, 150, 64, FUELL); // Gutseite (lang)
  rechteck(s, 220, cy - 16, 200, 32, '#d8dde3'); // Griff
  for (let x = 236; x < 410; x += 12) linie(s, x, cy - 16, x + 8, cy + 16, 0.8, C.GRAU);
  rechteck(s, 420, cy - 34, 80, 68, FUELL); // Ausschussseite (kurz)
  s.append(el('rect', { x: 420, y: cy - 34, width: 80, height: 10, fill: '#d32f2f' }));
  mitte(s, 50, cy, 520, cy);
  txt(s, 145, cy + 66, links, { 'font-size': 22, 'text-anchor': 'middle', fill: C.L });
  txt(s, 460, cy + 66, rechts, { 'font-size': 22, 'text-anchor': 'middle', fill: C.L });
  notiz(s, 145, cy + 92, 'lange Seite', { 'text-anchor': 'middle' });
  notiz(s, 460, cy + 92, 'kurze Seite, roter Ring', { 'text-anchor': 'middle' });
  return s;
}

/** Grenzrachenlehre (doppelseitig) mit geprüfter Welle: links Gutseite, rechts Ausschussseite (rot, Backen angeschrägt). */
export function rachenlehre(links: string, rechts: string): S {
  const s = blatt(300, 'Grenzrachenlehre, darunter die Welle');
  // Gutseite: gerade Backen. Ausschussseite: engeres Maul, angeschrägte Backen (Unterschied übertrieben)
  s.append(el('path', { d: 'M150,40 L80,40 L80,78 L200,78 L200,152 L80,152 L80,190 L490,190 L560,190 L560,172 L530,145 L440,145 L440,85 L530,85 L560,58 L560,40 Z', fill: FUELL, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: 'M470,41.5 L558,41.5 L558,57 L529,83.5 L470,83.5 Z', fill: '#d32f2f', stroke: 'none' }));
  rechteck(s, 262, 92, 116, 46, '#fff', 1.2);
  txt(s, 320, 122, 'Lehre', { 'font-size': 20, 'text-anchor': 'middle' });
  // Öffnungen (Masse)
  linie(s, 120, 78, 120, 152, DUENN, C.L, pfeile(s)); linie(s, 480, 85, 480, 145, DUENN, C.L, pfeile(s));
  txt(s, 140, 226, links, { 'font-size': 22, 'text-anchor': 'middle', fill: C.L });
  txt(s, 490, 226, rechts, { 'font-size': 22, 'text-anchor': 'middle', fill: C.L });
  notiz(s, 140, 254, 'gerade Prüfbacken', { 'text-anchor': 'middle' });
  notiz(s, 490, 254, 'rot, Backen angeschrägt', { 'text-anchor': 'middle' });
  return s;
}

/** Passungssysteme als Toleranzfelder: oben Bild A, unten Bild B. Das gleichbleibende Teil ist breit gezeichnet. */
export function passungssysteme(reihe: ('bohrung' | 'welle')[], namen = false): S {
  const s = blatt(reihe.length * 235, 'Zwei Passungssysteme als Toleranzfelder');
  // Lage in µm für den Bereich über 18 bis 30 mm (TB S. 108–110)
  const D = {
    bohrung: { fest: ['H7', 0, 21], rest: [['f7', -41, -20], ['h6', -13, 0], ['n6', 15, 28], ['r6', 28, 41]] },
    welle: { fest: ['h6', -13, 0], rest: [['F8', 20, 53], ['G7', 7, 28], ['H7', 0, 21]] },
  } as const;
  reihe.forEach((art, i) => {
    const top = i * 235, y0 = top + (art === 'bohrung' ? 118 : 158), k = 1.75, d = D[art];
    txt(s, 20, top + 34, `Bild ${'AB'[i]}${namen ? (art === 'bohrung' ? ': Einheitsbohrung' : ': Einheitswelle') : ''}`, { 'font-size': 21, 'font-weight': 700 });
    const feld = (x: number, w: number, [n, lo, hi]: readonly [string, number, number], farbe: string) => {
      rechteck(s, x, y0 - hi * k, w, (hi - lo) * k, farbe, 1.6);
      txt(s, x + w / 2, hi > 0 ? y0 - hi * k - 7 : y0 - lo * k + 21, n, { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 600 });
    };
    linie(s, 60, y0, 620, y0, 2.2); txt(s, 40, y0 + 7, '0', { 'font-size': 20, 'font-weight': 600 });
    feld(80, 130, d.fest, art === 'bohrung' ? FELD_B : FELD_W);
    d.rest.forEach((r, j) => feld(260 + j * 92, 62, r, art === 'bohrung' ? FELD_W : FELD_B));
    rechteck(s, 360, top + 206, 24, 18, FELD_B, 1.2); txt(s, 392, top + 222, 'Bohrung', { 'font-size': 18 });
    rechteck(s, 500, top + 206, 24, 18, FELD_W, 1.2); txt(s, 532, top + 222, 'Welle', { 'font-size': 18 });
  });
  return s;
}

/** Einfache Tabelle. Erste Zeile = Kopf. Spaltenbreiten in px. */
export function tabelle(titel: string, zeilen: string[][], breiten: number[], hl?: number): S {
  const zh = 34, x0 = Math.max(10, (640 - breiten.reduce((a, b) => a + b, 0)) / 2);
  const s = blatt(zeilen.length * zh + 40, titel);
  zeilen.forEach((z, r) => {
    let x = x0;
    z.forEach((t, c) => {
      const kopf = r === 0;
      s.append(el('rect', { x, y: 20 + r * zh, width: breiten[c], height: zh, fill: kopf ? '#eef2f7' : r === hl ? '#fff6d6' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x + breiten[c] / 2, 20 + r * zh + 23, t, { 'font-size': 17, 'text-anchor': 'middle', fill: kopf || c === 0 ? C.INK : C.L, 'font-weight': kopf ? 600 : 400 });
      x += breiten[c];
    });
  });
  return s;
}

/** Abgesetzte Welle mit Kettenmassen (teile in mm) und optional dem Gesamtmass. */
export function absatzWelle(teile: number[], gesamt: string | null, titel = 'Abgesetzte Welle'): S {
  const s = blatt(270, titel);
  const sum = teile.reduce((a, b) => a + b, 0);
  const x0 = 60, L = 520, k = L / sum, cy = 175;
  const hs = [60, 90, 44, 70, 52];
  let x = x0;
  const xs: number[] = [x0];
  teile.forEach((t, i) => {
    const w = t * k, hh = hs[i % hs.length];
    rechteck(s, x, cy - hh / 2, w, hh);
    x += w;
    xs.push(x);
  });
  mitte(s, x0 - 16, cy, x0 + L + 16, cy);
  const tops = teile.map((_, i) => cy - hs[i % hs.length] / 2);
  teile.forEach((t, i) => {
    const ya = Math.min(tops[i], i > 0 ? tops[i - 1] : tops[i]);
    const yb = Math.min(tops[i], i < teile.length - 1 ? tops[i + 1] : tops[i]);
    massW(s, xs[i], xs[i + 1], 108, String(t), i === 0 ? tops[0] : ya, i === teile.length - 1 ? tops[i] : yb);
  });
  if (gesamt) massW(s, x0, x0 + L, 56, gesamt, 100, 100);
  return s;
}

/** Winkelstück: langer Schenkel L unten, kurzer Schenkel H links. 1 = Auflagefläche, 2 = Anschlagfläche. */
export function winkelstueck(L: number, H: number): S {
  const k = Math.min(440 / L, 170 / H), x0 = 110, w = L * k, h = H * k, d = 30;
  const s = blatt(Math.round(h + 110), 'Winkelstück ohne eingetragene Form- und Lagetoleranzen');
  const yo = 24, yu = yo + h;
  s.append(el('polygon', { points: `${x0},${yo} ${x0 + d},${yo} ${x0 + d},${yu - d} ${x0 + w},${yu - d} ${x0 + w},${yu} ${x0},${yu}`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
  massH(s, x0, x0 + w, yu + 52, String(L), yu + 4);
  massV(s, yo, yu, x0 - 40, String(H), x0 - 4);
  // Flächennummern: Hinweislinie mit Pfeil auf die Kante
  linie(s, x0 + w * 0.62, yu, x0 + w * 0.62 + 26, yu + 24, DUENN, C.INK, { 'marker-start': ref(s, 'D') });
  txt(s, x0 + w * 0.62 + 32, yu + 32, '1', { 'font-size': FS, 'font-weight': 700 });
  linie(s, x0, yo + h * 0.3, x0 - 22, yo + h * 0.3 - 20, DUENN, C.INK, { 'marker-start': ref(s, 'D') });
  txt(s, x0 - 36, yo + h * 0.3 - 20, '2', { 'font-size': FS, 'font-weight': 700 });
  return s;
}

/** Platte mit Absatz links (a) und Rest x, Gesamtlänge unten. */
export function masskette(a: string, x: string, ges: string): S {
  const s = blatt(270, 'Masskette');
  const x0 = 80, L = 480, xa = x0 + 0.38 * L, yo = 110, yu = 190;
  s.append(el('polygon', { points: `${x0},${yo + 30} ${xa},${yo + 30} ${xa},${yo} ${x0 + L},${yo} ${x0 + L},${yu} ${x0},${yu}`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE }));
  massW(s, x0, xa, 70, a, yo + 30, yo);
  massW(s, xa, x0 + L, 70, x, yo);
  // Gesamtmass unten: Masshilfslinien nach unten
  linie(s, x0, yu + 4, x0, 240); linie(s, x0 + L, yu + 4, x0 + L, 240);
  linie(s, x0, 234, x0 + L, 234, DUENN, C.INK, pfeile(s));
  txt(s, x0 + L / 2, 228, ges, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L });
  return s;
}

/** Lagerstelle im Schnitt: Gehäuse, eingepresste Buchse, drehende Welle. Nummern 1 und 2 an den Fügestellen. */
export function lagerstelle(): S {
  const s = blatt(290, 'Lagerstelle mit Buchse');
  const cy = 145, x0 = 150, L = 300;
  // Gehäuse
  rechteck(s, x0, 20, L, 70, ref(s, 'hat'));
  rechteck(s, x0, 200, L, 70, ref(s, 'hat'));
  // Buchse (Bronze)
  rechteck(s, x0, 90, L, 22, C.HOLZ);
  rechteck(s, x0, 178, L, 22, C.HOLZ);
  // Welle (länger)
  rechteck(s, 60, 112, 480, 66, FUELL);
  mitte(s, 40, cy, 600, cy);
  const nr = (n: string, x: number, y: number, xb: number, yb: number) => {
    linie(s, x, y, xb, yb, 1.4, C.L);
    s.append(el('circle', { cx: x, cy: y, r: 3, fill: C.L }));
    s.append(el('circle', { cx: xb, cy: yb, r: 15, fill: '#fff', stroke: C.L, 'stroke-width': 2 }));
    txt(s, xb, yb + 6, n, { 'font-size': 17, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  };
  nr('1', x0 + L - 40, 90, 540, 50);
  nr('2', x0 + L - 70, 112, 590, 98);
  // Beschriftung aussen, mit Hinweislinie (am Handy lesbar)
  const hin = (t: string, xt: number, yt: number, xz: number, yz: number) => {
    linie(s, xt + 92, yt - 7, xz, yz, 1.2, C.GRAU);
    s.append(el('circle', { cx: xz, cy: yz, r: 2.5, fill: C.GRAU }));
    notiz(s, xt, yt, t, { 'font-size': 21 });
  };
  hin('Gehäuse', 14, 52, x0 + 30, 52);
  hin('Buchse', 14, 92, x0 + 30, 101);
  notiz(s, 548, 202, 'Welle', { 'font-size': 21 });
  return s;
}

/** Platte mit Fase (oben links), Rundung (unten links) und Schräge (rechts, Winkel alpha zur Waagrechten). Texte frei. */
export function platteFaseRadiusWinkel(fase: string, radius: string, winkel: string, alpha: number): S {
  const s = blatt(330, 'Platte mit Fase, Rundung und Schräge');
  const xl = 80, xr = 560, yo = 90, yu = 250, f = 30, r = 34;
  const dy = yu - 30 - yo;
  const xb = xr - dy / Math.tan((alpha * Math.PI) / 180);
  const d = `M ${xl + f} ${yo} L ${xb} ${yo} L ${xr} ${yu - 30} L ${xr} ${yu} L ${xl + r} ${yu} A ${r} ${r} 0 0 1 ${xl} ${yu - r} L ${xl} ${yo + f} Z`;
  s.append(el('path', { d, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE }));
  // Winkel: waagrechte Hilfslinie und Bogen an der Ecke oben
  linie(s, xb, yo, xb + 150, yo, DUENN);
  const ra = 95, a = (alpha * Math.PI) / 180;
  s.append(el('path', { d: `M ${xb + ra} ${yo} A ${ra} ${ra} 0 0 1 ${xb + ra * Math.cos(a)} ${yo + ra * Math.sin(a)}`, fill: 'none', stroke: C.INK, 'stroke-width': DUENN, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  txt(s, xb + ra + 10, yo + 34, winkel, { 'font-size': FS, fill: C.L });
  // Fase: Hinweislinie
  linie(s, xl + f / 2, yo + f / 2, xl - 20, yo - 40, DUENN);
  linie(s, xl - 20, yo - 40, xl + 110, yo - 40, DUENN);
  txt(s, xl - 14, yo - 47, fase, { 'font-size': FS, fill: C.L });
  // Radius: Masslinie vom Mittelpunkt bis zum Bogen, aussen weitergeführt zur Masszahl
  const mx = xl + r, my = yu - r, k = 0.7071;
  linie(s, mx, my, mx - r * k, my + r * k, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  linie(s, mx - r * k, my + r * k, mx - r * k - 40, my + r * k + 44, DUENN);
  linie(s, mx - r * k - 40, my + r * k + 44, mx - r * k + 64, my + r * k + 44, DUENN);
  txt(s, mx - r * k + 4, my + r * k + 37, radius, { 'font-size': FS, fill: C.L });
  return s;
}
