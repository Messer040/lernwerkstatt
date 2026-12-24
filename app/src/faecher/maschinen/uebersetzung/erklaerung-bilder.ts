// Bilder und kleine Helfer für die Bild-Erklärung Übersetzung. Eigene Motive.
// Räder in der Reihe (bilder.ts `reihe`) und Getriebeschema (`schema`) werden hier nachträglich hervorgehoben und ergänzt.
import { C, blatt, drehsinn, el, geschw, line, ref, txt, zahnrad } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import type { Task } from '../../../core/types';
import { fmt, parseZahl } from '../../../core/zahl';
import { getriebe } from '../getriebearten/bilder';

export type S = SVGSVGElement;
export const HELL = '#ffe27a', RAND = '#b8860b', HALO = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };
const FS = 20;

// ---------- Zahlen und Wortlaut ----------
export const rpm = (x: number, d?: number) => `${fmt(x, d)} /min`;
/** Der Wert, wie er angezeigt wird. Damit geht die Rechnung mit den gezeigten Zahlen auf. */
export const zeig = (x: number, d?: number) => parseZahl(fmt(x, d));
/** «=» wenn die Rechnung mit den gezeigten Zahlen genau das gezeigte Resultat gibt, sonst «≈». */
export const gl = (roh: number, x: number, d?: number) => (fmt(roh, d) === fmt(x, d) ? '=' : '≈');
/** Richtige Antwort der k-ten Frage im Wortlaut. */
export const wort = (ts: Task[], id: string, p: unknown, k = 0) => {
  const a = ts.find((t) => t.id === id)!.asks(p)[k] as { opts: string[]; a: number };
  return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`;
};

// ---------- Räder in der Reihe ----------
interface Kreis { x: number; y: number; r: number; g: Element }
const kreise = (s: S): Kreis[] => [...s.querySelectorAll('circle')].filter((c) => c.getAttribute('fill') === 'none' && c.getAttribute('stroke') === C.L)
  .map((c) => ({ x: Number(c.getAttribute('cx')), y: Number(c.getAttribute('cy')), r: Number(c.getAttribute('r')), g: c.parentElement! }));
/** Zeichnen und das Gezeichnete in dieselbe (verschobene) Gruppe wie das Rad legen. */
const inGruppe = (s: S, g: Element, z: () => void) => { const n = s.childNodes.length; z(); if (g !== s) g.append(...[...s.childNodes].slice(n)); };

/** Räder i (0 = erstes) gelb färben. */
export const radHell = (b: Bild, ...i: number[]): Bild => dazu(b, (s) => { const q = s.querySelectorAll('polygon'); i.forEach((k) => q[k].setAttribute('fill', HELL)); });

/** Zähne, die durch den Eingriff laufen: gelber Kreisausschnitt am Rad i, ab dem Eingriff mit dem Nachbarrad. grad = Winkel. */
export const sektor = (b: Bild, ...teile: { i: number; grad: number; cw: boolean; n?: number }[]): Bild => dazu(b, (s) => {
  const k = kreise(s);
  for (const { i, grad, cw, n = 1 } of teile) {
    const a = k[i], nb = k[i ? i - 1 : 1], w0 = Math.atan2(nb.y - a.y, nb.x - a.x), r = a.r;
    inGruppe(s, a.g, () => {
      if (grad >= 359.9 && n === 1) { s.append(el('circle', { cx: a.x, cy: a.y, r, fill: HELL, 'fill-opacity': 0.75, stroke: RAND, 'stroke-width': 1.6 })); return; }
      for (let j = 0; j < n; j++) {
        // Die bereits durchgelaufenen Zähne liegen in Drehrichtung nach dem Eingriff
        const d = ((cw ? 1 : -1) * grad * Math.PI) / 180, w = w0 + j * d, P = (q: number) => `${(a.x + r * Math.cos(q)).toFixed(1)},${(a.y + r * Math.sin(q)).toFixed(1)}`;
        s.append(el('path', { d: `M${a.x},${a.y} L${P(w)} A${r},${r} 0 ${grad > 180 ? 1 : 0} ${cw ? 1 : 0} ${P(w + d)} Z`, fill: j % 2 ? '#fff3c4' : HELL, 'fill-opacity': 0.75, stroke: RAND, 'stroke-width': 1.6 }));
      }
    });
  }
});

/** Eingriff von Rad i und i + 1 mit gemeinsamer Geschwindigkeit v zeigen. ab = Bewegung nach unten. */
export const eingriff = (b: Bild, i: number, ab: boolean, label = 'v'): Bild => dazu(b, (s) => {
  const k = kreise(s), a = k[i], c = k[i + 1], L = Math.hypot(c.x - a.x, c.y - a.y), x = a.x + ((c.x - a.x) * a.r) / L, y = a.y + ((c.y - a.y) * a.r) / L, h = Math.min(46, Math.max(28, Math.min(a.r, c.r) * 0.95));
  inGruppe(s, a.g, () => {
    line(s, x, ab ? y - h : y + h, x, ab ? y + h : y - h, { stroke: '#fff', 'stroke-width': 8 });
    geschw(s, x, ab ? y - h : y + h, x, ab ? y + h : y - h);
    if (label) txt(s, x + 9, y + (ab ? h - 6 : 20 - h), label, { fill: C.V, 'font-weight': 700, 'font-size': FS + 2, ...HALO });
    s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.INK }));
  });
});

/** Radien von Rad 1 und 2 auf der Mittenlinie, zusammen der Achsabstand. */
export const radien = (b: Bild, t1 = 'r_1', t2 = 'r_2'): Bild => dazu(b, (s) => {
  const [a, c] = kreise(s), L = Math.hypot(c.x - a.x, c.y - a.y), x = a.x + ((c.x - a.x) * a.r) / L, y = a.y + ((c.y - a.y) * a.r) / L;
  inGruppe(s, a.g, () => {
    for (const [x1, y1, x2, y2, t, f] of [[a.x, a.y, x, y, t1, '#e08a00'], [x, y, c.x, c.y, t2, C.L]] as [number, number, number, number, string, string][]) {
      line(s, x1, y1, x2, y2, { stroke: f, 'stroke-width': 5 });
      txt(s, (x1 + x2) / 2, (y1 + y2) / 2 + 26, t, { fill: f === C.L ? C.L : '#9a5b00', 'font-weight': 700, 'font-size': FS, 'text-anchor': 'middle', ...HALO });
    }
    for (const q of [[a.x, a.y], [x, y], [c.x, c.y]]) s.append(el('circle', { cx: q[0], cy: q[1], r: 4, fill: C.INK }));
  });
});

// ---------- Getriebeschema ----------
const rechtecke = (s: S, a: 'width' | 'height', w: number) => [...s.querySelectorAll('rect')].filter((r) => Number(r.getAttribute(a)) === w && r.getAttribute('fill') !== 'none');
/** Räder z_1, z_2 … (Nummer ab 1) im Schema gelb färben. */
export const zHell = (b: Bild, ...nr: number[]): Bild => dazu(b, (s) => { const q = rechtecke(s, 'width', 26); nr.forEach((n) => { q[n - 1].setAttribute('fill', HELL); q[n - 1].setAttribute('stroke', RAND); q[n - 1].setAttribute('stroke-width', '2.5'); }); });
/** Wellen (0 = Antrieb) im Schema gelb färben. */
export const wHell = (b: Bild, ...nr: number[]): Bild => dazu(b, (s) => { const q = rechtecke(s, 'height', 8); nr.forEach((n) => { q[n].setAttribute('fill', '#ffd21f'); q[n].setAttribute('stroke', RAND); q[n].setAttribute('stroke-width', '2.2'); }); });
/** Text rechts neben einer Welle, ausserhalb vom Gehäuse. */
export const wText = (b: Bild, nr: number, zeilen: string[], fill: string = C.V): Bild => dazu(b, (s) => {
  const y = Number(rechtecke(s, 'height', 8)[nr].getAttribute('y')) + 4;
  zeilen.forEach((t, i) => txt(s, 634, y + 7 + (i - (zeilen.length - 1) / 2) * 24, t, { fill, 'font-weight': 700, 'font-size': FS, 'text-anchor': 'end' }));
});

// ---------- Einzelne Bilder ----------
/** Balken vergleichen: [Name, Wert, Text, Farbe]. */
export const balken = (titel: string, z: [string, number, string, string][], hell?: number): Bild => () => {
  const s = blatt(52 + z.length * 62, titel), max = Math.max(...z.map((r) => r[1]));
  txt(s, 20, 30, titel, { 'font-size': FS, 'font-weight': 700 });
  z.forEach(([n, w, t, f], i) => {
    const y = 48 + i * 62, b = Math.max(6, (w / max) * 420);
    txt(s, 20, y + 16, n, { 'font-size': FS });
    s.append(el('rect', { x: 20, y: y + 24, width: b, height: 24, fill: f, 'fill-opacity': hell === undefined || hell === i ? 0.85 : 0.35, stroke: C.INK, 'stroke-width': 1.4 }));
    txt(s, 30 + b, y + 43, t, { 'font-size': FS, 'font-weight': 700, fill: f });
  });
  return s;
};

/** Zwei Räder fest auf derselben Welle, von vorne. Der Zeiger dreht um 60°: gleicher Winkel, verschieden langer Weg. */
export const gleicheWelle = (za: number, zb: number, o: { ta: string; tb: string; weg?: boolean; r?: [string, string] }): Bild => () => {
  const s = blatt(330, 'Zwei Räder auf derselben Welle von vorne'), x = 210, y = 165, k = 140 / Math.max(za, zb), ra = za * k, rb = zb * k;
  zahnrad(s, x, y, ra, za, { h: 9, fill: '#cfe0f3', nabe: false }); zahnrad(s, x, y, rb, zb, { h: 9, fill: HELL });
  const P = (r: number, w: number) => [x + r * Math.cos(w), y + r * Math.sin(w)], w1 = -Math.PI * 0.42, w2 = w1 + Math.PI / 3;
  for (const w of [w1, w2]) line(s, x, y, ...(P(ra, w) as [number, number]), { stroke: C.INK, 'stroke-width': 1.8, ...(w === w1 ? { 'stroke-dasharray': '6 5' } : {}) });
  drehsinn(s, x, y, 30, true, ((w1 + w2) / 2) * (180 / Math.PI), 60);
  if (o.weg) for (const r of [ra, rb]) {
    const a = P(r, w1), c = P(r, w2);
    s.append(el('path', { d: `M${a[0].toFixed(1)},${a[1].toFixed(1)} A${r},${r} 0 0 1 ${c[0].toFixed(1)},${c[1].toFixed(1)}`, fill: 'none', stroke: C.V, 'stroke-width': 6, 'marker-end': ref(s, 'V') }));
  }
  const t = (yy: number, r: number, a: string, c = '') => {
    const q = P(r, r === ra ? 0.25 : 0.55);
    line(s, q[0], q[1], 392, yy - 7); s.append(el('circle', { cx: q[0], cy: q[1], r: 3.5, fill: C.INK }));
    txt(s, 398, yy, a, { 'font-size': FS, 'font-weight': 700 }); if (c) txt(s, 398, yy + 26, c, { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  };
  t(178, ra, o.ta, o.r?.[0]); t(262, rb, o.tb, o.r?.[1]);
  return s;
};

/** Rechnung Zeile für Zeile. zust: ok = Haken, falsch = Kreuz, jetzt = gelb. */
export const rechnung = (zeilen: string[], zust: ('ok' | 'falsch' | 'jetzt' | '')[]): Bild => () => {
  const s = blatt(30 + zeilen.length * 54, 'Rechnung mit vier Schritten');
  zeilen.forEach((z, i) => {
    const y = 20 + i * 54, q = zust[i] ?? '';
    s.append(el('rect', { x: 12, y, width: 616, height: 44, rx: 6, fill: q === 'falsch' ? '#fde0e0' : q === 'jetzt' ? '#fff3bf' : '#f5f7fa', stroke: q === 'falsch' ? '#c0392b' : q === 'jetzt' ? '#e0b400' : '#c3c9d1', 'stroke-width': 1.6 }));
    txt(s, 26, y + 29, `${i + 1}.  ${z}`, { 'font-size': 21, 'font-weight': 600 });
    if (q === 'ok') s.append(el('path', { d: `M590,${y + 23} l8,9 l15,-20`, fill: 'none', stroke: C.M, 'stroke-width': 4 }));
    if (q === 'falsch') s.append(el('path', { d: `M592,${y + 13} l19,19 M611,${y + 13} l-19,19`, fill: 'none', stroke: '#c0392b', 'stroke-width': 4 }));
  });
  return s;
};

/** Umfang abrollen: Rad oben, darunter der gestreckte Umfang. teil = Anteil einer Umdrehung (0–1), gelb. */
export const abrollen = (teil: number, o: { u: string; s?: string; a?: string }): Bild => () => {
  const s = blatt(290, 'Umfang des Teilkreises abgerollt'), r = 80, x = 110, y = 96, U = 520, x0 = 60, yS = 210, w = Math.min(teil, 1) * 2 * Math.PI, e = [x + r * Math.sin(w), y + r * Math.cos(w)];
  s.append(el('circle', { cx: x, cy: y, r, fill: '#cfe0f3', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  if (teil < 0.999) s.append(el('path', { d: `M${x},${y} L${x},${y + r} A${r},${r} 0 ${w > Math.PI ? 1 : 0} 0 ${e[0].toFixed(1)},${e[1].toFixed(1)} Z`, fill: HELL, stroke: RAND, 'stroke-width': 1.8 }));
  else s.append(el('circle', { cx: x, cy: y, r, fill: HELL, stroke: RAND, 'stroke-width': 2 }));
  s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.INK }));
  if (o.a) txt(s, x + r + 22, y + 4, o.a, { 'font-size': FS, 'font-weight': 600 });
  s.append(el('rect', { x: x0, y: yS, width: U, height: 16, fill: '#cfe0f3', stroke: C.STAHLRAND, 'stroke-width': 1.6 }), el('rect', { x: x0, y: yS, width: U * Math.min(teil, 1), height: 16, fill: HELL, stroke: RAND, 'stroke-width': 1.8 }));
  if (o.s) txt(s, x0, yS - 10, o.s, { 'font-size': FS, fill: C.L, 'font-weight': 700 });
  txt(s, x0 + U, yS + 44, o.u, { 'font-size': FS, fill: C.L, 'text-anchor': 'end' });
  return s;
};

/** Schneckengetriebe mit Beschriftung. zaehne = so viele Zähne pro Umdrehung der Schnecke, gelb als Ausschnitt am Rad. */
export const schnecke = (o: { z1?: string; z2?: string; n1?: string; n2?: string; zahn?: number; hell?: 'rad' | 'schnecke' } = {}): Bild => () => {
  const s = getriebe('schnecke'), x = 328, y = 100, r = 84;
  if (o.hell === 'rad') s.append(el('circle', { cx: x, cy: y, r: r - 8, fill: 'none', stroke: HELL, 'stroke-width': 9 }));
  if (o.hell === 'schnecke') s.append(el('rect', { x: 276, y: 178, width: 104, height: 70, rx: 5, fill: 'none', stroke: '#e0a800', 'stroke-width': 5 }));
  if (o.zahn) {
    const w = (o.zahn * Math.PI) / 180, a = Math.PI / 2, P = (q: number) => `${(x + r * Math.cos(q)).toFixed(1)},${(y + r * Math.sin(q)).toFixed(1)}`;
    s.append(el('path', { d: `M${x},${y} L${P(a)} A${r},${r} 0 0 0 ${P(a - w)} Z`, fill: HELL, 'fill-opacity': 0.85, stroke: RAND, 'stroke-width': 1.6 }));
  }
  const t = (xx: number, yy: number, a?: string, v = false) => { if (a) txt(s, xx, yy, a, { 'font-size': FS, 'font-weight': 600, ...(v ? { fill: C.V } : {}) }); };
  t(20, 192, 'Schnecke'); t(20, 218, o.z1); t(20, 244, o.n1, true);
  t(440, 70, 'Schneckenrad'); t(440, 96, o.z2); t(440, 122, o.n2, true);
  return s;
};

/** Kettentrieb: vorne (treibend, rechts) und hinten (getrieben, links). */
export const kette = (z1: number, z2: number, o: { t1: string[]; t2: string[]; teil?: boolean }): Bild => () => {
  const s = blatt(312, 'Kettentrieb am Velo'), k = 92 / Math.max(z1, z2), r1 = z1 * k, r2 = z2 * k, x1 = 440, x2 = 150, y = 118;
  const b = Math.acos((r1 - r2) / (x1 - x2));
  for (const q of [-1, 1]) { const w = Math.PI + q * b; line(s, x1 + r1 * Math.cos(w), y + r1 * Math.sin(w), x2 + r2 * Math.cos(w), y + r2 * Math.sin(w), { stroke: '#333', 'stroke-width': 5, 'stroke-dasharray': '8 3' }); }
  zahnrad(s, x1, y, r1, z1, { h: 7, fill: '#cfe0f3' }); zahnrad(s, x2, y, r2, z2, { h: 7, fill: '#e0b26a' });
  if (o.teil) { // so viele Zähne vorne schiebt eine Umdrehung hinten
    const w = (2 * Math.PI * z2) / z1, P = (q: number) => `${(x1 + r1 * Math.cos(q)).toFixed(1)},${(y + r1 * Math.sin(q)).toFixed(1)}`;
    s.append(el('path', { d: `M${x1},${y} L${P(-Math.PI / 2)} A${r1},${r1} 0 ${w > Math.PI ? 1 : 0} 1 ${P(w - Math.PI / 2)} Z`, fill: HELL, 'fill-opacity': 0.8, stroke: RAND, 'stroke-width': 1.6 }), el('circle', { cx: x2, cy: y, r: r2, fill: HELL, 'fill-opacity': 0.8, stroke: RAND, 'stroke-width': 1.6 }));
  }
  drehsinn(s, x1, y, r1 * 0.62, true, 20, 100); drehsinn(s, x2, y, r2 < 45 ? r2 + 15 : r2 * 0.62, true, 0, 100);
  const t = (x: number, a: string[]) => a.forEach((q, i) => txt(s, x, 242 + i * 26, q, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600, ...(q.startsWith('n') ? { fill: C.V } : {}) }));
  t(x1, o.t1); t(x2, o.t2);
  return s;
};

/** Gelber Rahmen um einen Bildteil. */
export const rahmen = (b: Bild, ...r: [number, number, number, number][]): Bild => dazu(b, (s) => r.forEach(([x, y, w, h]) => s.append(el('rect', { x, y, width: w, height: h, rx: 8, fill: '#ffd84d', 'fill-opacity': 0.22, stroke: '#e0a800', 'stroke-width': 4 }))));
/** Text ins Bild setzen (orange, mit weissem Rand). */
export const wert = (b: Bild, x: number, y: number, t: string, o: Record<string, string | number> = {}): Bild => dazu(b, (s) => { txt(s, x, y, t, { fill: C.V, 'font-weight': 700, 'font-size': FS, ...HALO, ...o }); });
/** Block k im Blockbild färben. */
export const blockHell = (b: Bild, ...k: number[]): Bild => dazu(b, (s) => { const q = [...s.querySelectorAll('rect')].filter((r) => r.getAttribute('rx') === '8'); k.forEach((i) => q[i].setAttribute('fill', HELL)); });

/** Drehzahlbereiche auf einer Achse: [Name, von, bis]. */
export const bereiche = (z: [string, number, number][], o: { hell?: number; zahlen?: boolean[] } = {}): Bild => () => {
  const s = blatt(60 + z.length * 86, 'Drehzahlbereiche'), max = Math.max(...z.map((r) => r[2])), X = (n: number) => 30 + (n / max) * 560;
  z.forEach(([n, a, b], i) => {
    const y = 40 + i * 86;
    txt(s, 30, y, n, { 'font-size': FS, 'font-weight': 700 });
    line(s, 30, y + 24, 590, y + 24, { stroke: C.GRAU });
    s.append(el('rect', { x: X(a), y: y + 14, width: X(b) - X(a), height: 20, fill: o.hell === i ? HELL : '#ffd9b8', stroke: C.V, 'stroke-width': 2 }));
    txt(s, 30, y + 58, `n_min = ${fmt(a)}`, { 'font-size': FS, fill: C.V, 'font-weight': 600 });
    txt(s, Math.max(330, Math.min(610, X(b))), y + 58, `n_max = ${fmt(b)}`, { 'font-size': FS, fill: C.V, 'font-weight': 600, 'text-anchor': 'end' });
  });
  txt(s, 610, 60 + z.length * 86 - 14, 'Angaben in 1/min', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'end' });
  return s;
};
