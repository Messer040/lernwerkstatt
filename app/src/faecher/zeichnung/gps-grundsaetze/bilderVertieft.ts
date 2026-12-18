// Bilder zu GPS vertieft (eigene Zeichnungen, keine Buchbilder). Weisser Stil, die Bilder verraten die Antwort nicht.
// messreihe: Welle mit n Messstellen und Tabelle. spanne: SX und SR auf der Zahlengeraden. sortieren: Messwerte als Karten.
// berechnet: O-Ring, durchströmtes Rohr, befüllter Behälter. passungProzess: Welle in Bohrung oder Querschnitt mit Ausreisser.
import { C, LB, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { spez } from './bilder14405';
import { poly, rect, schraffur } from './bilderGrund';

type S = SVGSVGElement;
const FS = 18;
const nummer = (s: S, x: number, y: number, n: string) => {
  s.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
  txt(s, x, y + 6, n, { 'font-size': 17, 'text-anchor': 'middle', fill: C.L, 'font-weight': 700 });
};

/** Welle mit n Messstellen (nummeriert) und Tabelle der Zweipunktmasse, 5 Werte pro Zeile. */
export function messreihe(werte: string[], sp?: string[], einheit = 'mm'): S {
  const n = werte.length, bloecke = Math.ceil(n / 5);
  const top = sp ? 40 : 0;
  const ty = top + 150, bh = 2 * 36 + 12;
  const s = blatt(ty + bloecke * bh + 6, 'Prüfprotokoll mit Messstellen');
  if (sp) spez(s, 320, 34, sp, { fs: 21 });
  const y0 = top + 24, y1 = top + 84, xa = 110, xb = 530;
  rect(s, xa, y0, xb - xa, y1 - y0);
  mittellinie(s, xa - 14, (y0 + y1) / 2, xb + 14, (y0 + y1) / 2);
  const dx = (xb - xa) / n;
  werte.forEach((_, i) => {
    const x = xa + dx * (i + 0.5);
    line(s, x, y0 - 4, x, y1 + 4, { stroke: C.L, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
    nummer(s, x, y1 + 24, String(i + 1));
  });
  const w0 = 120, w = 98, x0 = (640 - w0 - 5 * w) / 2;
  for (let b = 0; b < bloecke; b++) {
    const y = ty + b * bh, teil = werte.slice(b * 5, b * 5 + 5);
    const zeile = (yy: number, kopf: string, zellen: string[], fett: boolean) => {
      s.append(el('rect', { x: x0, y: yy, width: w0, height: 36, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x0 + 10, yy + 25, kopf, { 'font-size': FS, 'font-weight': 600 });
      zellen.forEach((z, i) => {
        s.append(el('rect', { x: x0 + w0 + i * w, y: yy, width: w, height: 36, fill: fett ? '#eef2f7' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
        txt(s, x0 + w0 + i * w + w / 2, yy + 25, z, { 'font-size': FS, 'text-anchor': 'middle', fill: fett ? C.INK : C.L, 'font-weight': fett ? 600 : 400 });
      });
    };
    zeile(y, 'Stelle', teil.map((_, i) => String(b * 5 + i + 1)), true);
    zeile(y + 36, einheit, teil, false);
  }
  return s;
}

/** Zahlengerade: SX bekannt, Spanne SR als Klammer nach links, SN gesucht. */
export function spanne(sx: string, sr: string): S {
  const s = blatt(200, 'Spanne auf der Zahlengeraden');
  line(s, 40, 120, 600, 120, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, 600, 150, 'mm', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  const xn = 180, xx = 470;
  s.append(el('circle', { cx: xx, cy: 120, r: 8, fill: C.L }));
  txt(s, xx, 160, `SX = ${sx}`, { 'font-size': FS + 1, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  s.append(el('circle', { cx: xn, cy: 120, r: 8, fill: '#fff', stroke: C.V, 'stroke-width': 2.4 }));
  txt(s, xn, 160, 'SN = ?', { 'font-size': FS + 1, 'text-anchor': 'middle', fill: C.V, 'font-weight': 700 });
  line(s, xn, 60, xn, 104, { stroke: C.GRAU }); line(s, xx, 60, xx, 104, { stroke: C.GRAU });
  line(s, xn, 70, xx, 70, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D'), stroke: C.L });
  txt(s, (xn + xx) / 2, 60, `SR = ${sr}`, { 'font-size': FS + 1, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  return s;
}

/** Fünf Messwerte als Karten in der gegebenen Reihenfolge. Die mittlere Karte ist die Wahl des Kollegen. */
export function sortieren(werte: string[]): S {
  const s = blatt(200, 'Messwerte in der Reihenfolge der Messung');
  const w = 96, g = 18, x0 = (640 - werte.length * w - (werte.length - 1) * g) / 2, mitte = Math.floor(werte.length / 2);
  werte.forEach((v, i) => {
    const x = x0 + i * (w + g);
    s.append(el('rect', { x, y: 60, width: w, height: 60, rx: 8, fill: i === mitte ? '#fff8e1' : '#eef2f7', stroke: i === mitte ? C.V : C.STAHLRAND, 'stroke-width': i === mitte ? 2.4 : 1.4 }));
    txt(s, x + w / 2, 98, v, { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 600 });
    txt(s, x + w / 2, 44, `${i + 1}.`, { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  });
  const xm = x0 + mitte * (w + g) + w / 2;
  line(s, xm, 176, xm, 128, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') });
  txt(s, xm + 14, 172, 'Kollege: «Median»', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  return s;
}

/** Teil zum berechneten Durchmesser: 0 O-Ring, 1 durchströmtes Rohr, 2 befüllter Behälter. */
export function berechnet(art: 0 | 1 | 2): S {
  const titel = ['O-Ring, nicht formstabil', 'Rohr mit Durchfluss', 'Behälter, befüllt'][art];
  const s = blatt(260, titel);
  txt(s, 20, 30, titel, { 'font-size': FS, fill: C.GRAU });
  if (art === 0) {
    // O-Ring leicht verformt (Ellipse), daneben Querschnitt
    s.append(el('ellipse', { cx: 230, cy: 145, rx: 120, ry: 92, fill: 'none', stroke: C.INK, 'stroke-width': 18 }));
    s.append(el('ellipse', { cx: 230, cy: 145, rx: 120, ry: 92, fill: 'none', stroke: C.M, 'stroke-width': 15 }));
    s.append(el('circle', { cx: 480, cy: 145, r: 30, fill: C.M, stroke: C.INK, 'stroke-width': LB.breit }));
    txt(s, 480, 210, 'Schnurquerschnitt', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  } else if (art === 1) {
    schraffur(s, 80, 80, 480, 28);
    schraffur(s, 80, 192, 480, 28);
    mittellinie(s, 66, 150, 574, 150);
    for (const y of [124, 150, 176]) line(s, 130, y, 260 + (y === 150 ? 60 : 30), y, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, 420, 140, 'Volumenstrom', { 'font-size': FS, fill: C.V, 'text-anchor': 'middle' });
    txt(s, 420, 164, 'gleich bleibend', { 'font-size': FS, fill: C.V, 'text-anchor': 'middle' });
  } else {
    // Behälter im Schnitt mit Füllung
    const xa = 220, xb = 420, ya = 50, yb = 230, d = 14;
    s.append(el('rect', { x: xa + d, y: 100, width: xb - xa - 2 * d, height: yb - d - 100, fill: '#cfe3f7' }));
    line(s, xa + d, 100, xb - d, 100, { stroke: C.L, 'stroke-width': 2 });
    schraffur(s, xa, ya, d, yb - ya);
    schraffur(s, xb - d, ya, d, yb - ya);
    schraffur(s, xa + d, yb - d, xb - xa - 2 * d, d);
    mittellinie(s, 320, ya - 14, 320, yb + 14);
    txt(s, 470, 150, 'Füllung', { 'font-size': FS, fill: C.L });
    txt(s, 470, 176, 'festes Volumen', { 'font-size': FS, fill: C.L });
  }
  return s;
}

/** 0: Welle in Bohrung (Passung, Schnitt). 1: Querschnitt mit Messpunkten und einem Ausreisser (Prozess). */
export function passungProzess(art: 0 | 1): S {
  const s = blatt(260, art === 0 ? 'Welle in Bohrung' : 'Messpunkte am Umfang');
  if (art === 0) {
    schraffur(s, 120, 50, 400, 50);
    schraffur(s, 120, 180, 400, 50);
    rect(s, 60, 104, 520, 72);
    mittellinie(s, 46, 140, 594, 140);
    txt(s, 320, 30, 'Bohrung', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
    txt(s, 590, 96, 'Welle', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  } else {
    const cx = 250, cy = 135, r = 90, pts: number[][] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12, rr = r + (i === 5 ? 22 : 4 * Math.sin(3 * a) + 2 * Math.cos(5 * a));
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
    poly(s, pts, '#eef2f7', 1.4);
    pts.forEach(([x, y], i) => s.append(el('circle', { cx: x, cy: y, r: i === 5 ? 7 : 4.5, fill: i === 5 ? C.V : C.L })));
    mittellinie(s, cx - r - 20, cy, cx + r + 20, cy);
    mittellinie(s, cx, cy - r - 20, cx, cy + r + 20);
    line(s, 440, 210, pts[5][0] + 10, pts[5][1] + 4, { stroke: C.V, 'stroke-width': 1.6, 'marker-end': ref(s, 'V') });
    txt(s, 450, 216, 'Ausreisser', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
    txt(s, 440, 60, 'Serie: 500 Teile', { 'font-size': FS, fill: C.GRAU });
  }
  return s;
}
