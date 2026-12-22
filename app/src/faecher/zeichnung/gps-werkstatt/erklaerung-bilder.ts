// Bausteine für die Bild-Erklärungen der GPS-Werkstatt: Rahmen Feld für Feld füllen, Stellen zeigen, Toleranzzonen vergrössert.
// Orange = toleriertes Element (wirkliche Fläche oder Achse), grün = Toleranzzone (stark vergrössert), gelb = darum geht es jetzt.
import type { GtZeile } from '../../../core/gps';
import type { SetzenAsk, Task } from '../../../core/types';
import { bezug, indikator, tedMass } from '../../../core/draw/gps';
import { C, blatt, el, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';
import { paar, type Teil } from '../bemassung/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_KAP8 } from './aufgaben-kap8';

export type S = SVGSVGElement;
type A = Record<string, string | number>;
export const ROT = '#c4242a', GELB = '#ffe98a';
const E4 = 4; // Rastereinheit der Bauteilbilder

const auf = (id: string): Task => [...AUFGABEN, ...AUFGABEN_KAP8].find((t) => t.id === id)!;
/** Bild der Aufgabe und Lösungsbild. */
export const roh = (id: string, p: unknown = {}): Bild => () => auf(id).draw!(p);
export const fertig = (id: string, p: unknown = {}): Bild => () => auf(id).loesungsbild!(p);
export const hilfeAsk = (id: string, p: unknown = {}) => auf(id).asks(p);

// ---------- Rahmen und Stellen im Bauteilbild ----------
/** Lage des Rahmens im Lösungsbild und Ausschnitt (Rastereinheiten), damit das Bild beim Aufbau nicht springt. */
const ORT: Record<string, [fx: number, fy: number, x0: number, y0: number, x1: number, y1: number]> = {
  w1: [88, 14, 33, 12, 127, 57], w2: [62, 8, 24, 6, 136, 58], w3: [88, 14, 33, 7, 127, 68], w4: [90, 16, 38, 14, 120, 71],
  w5: [62, 6, 41, 4, 119, 77], w6: [14, 10, 12, 8, 126, 77], w7: [64, 4, 28, 2, 132, 77], w8: [74, 6, 24, 4, 136, 70],
  w9: [56, 6, 22, 4, 130, 72], w10: [62, 6, 22, 4, 130, 72], w11: [104, 4, 38, 2, 134, 92], w12: [48, 6, 19, 4, 131, 70],
  w13: [26, 6, 18, 4, 130, 64], w14: [84, 8, 28, 6, 127, 68], w15: [84, 32, 18, 18, 131, 87], w16: [110, 10, 34, 8, 134, 74], s8: [56, 6, 22, 4, 130, 72], s9: [72, 6, 24, 4, 136, 70],
};
export const fest = (b: Bild, id: string): Bild => dazu(b, (s) => {
  const [, , x0, y0, x1, y1] = ORT[id];
  s.append(el('rect', { x: x0 * E4, y: y0 * E4, width: (x1 - x0) * E4, height: (y1 - y0) * E4, fill: 'transparent' }));
});
/** Felder des Rahmens gruppiert: [Rechteck, Inhalt …] in Reihenfolge (Zeile für Zeile). */
const felder = (g: Element) => {
  const out: Element[][] = [];
  for (const e of Array.from(g.children)) {
    const istFeld = e.tagName.toLowerCase() === 'rect' && e.getAttribute('height') === '30' && !e.getAttribute('stroke-dasharray');
    if (istFeld) out.push([e]); else if (out.length) out[out.length - 1].push(e);
  }
  return out;
};
const frage = (s: S | SVGGElement, x: number, y: number, farbe: string = C.GRAU) => {
  const t = el('text', { x, y, 'text-anchor': 'middle', 'font-size': 18, fill: farbe }); t.textContent = '?'; s.append(t);
};
/**
 * Rahmen im Bauteilbild teilweise ausgefüllt: die ersten `bis` Felder sind bekannt, `neu` ist gelb.
 * geist: gestricheltes Bezugsfeld bei Formtoleranzen («?» = noch offen, «weg» = durchgestrichen).
 */
export const rahmen = (b: Bild, basis: string, zeilen: GtZeile[], bis: number, neu: number[] = [], geist?: 'offen' | 'weg'): Bild => fest(dazu(b, (s) => {
  const [fx, fy] = ORT[basis], x = fx * E4, y = fy * E4, g = el('g', {});
  const m = indikator(g, x, y, zeilen);
  felder(g).forEach((f, i) => {
    if (neu.includes(i)) f[0].setAttribute('fill', GELB);
    if (i < bis) return;
    const q = f[0]; f.slice(1).forEach((e) => e.remove());
    frage(g, +q.getAttribute('x')! + +q.getAttribute('width')! / 2, +q.getAttribute('y')! + 21);
  });
  if (geist) {
    g.append(el('rect', { x: x + m.w, y, width: 30, height: 30, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }));
    if (geist === 'offen') frage(g, x + m.w + 15, y + 21);
    else g.append(el('path', { d: `M${x + m.w + 6},${y + 6} l18,18 m0,-18 l-18,18`, stroke: ROT, 'stroke-width': 3, 'stroke-linecap': 'round' }));
  }
  s.append(g);
}), basis);
/** Felder eines fertigen Rahmens im Bild gelb machen (0 = Symbol, 1 = Wert, 2 = erster Bezug …). */
export const feld = (b: Bild, ...ix: number[]): Bild => dazu(b, (s) => {
  const f = Array.from(s.querySelectorAll('rect')).filter((r) => r.getAttribute('height') === '30' && r.getAttribute('stroke-width') === '1.3' && !r.getAttribute('stroke-dasharray'));
  for (const i of ix) {
    if (!f[i]) throw new Error(`feld ${i} fehlt im Bild`);
    f[i].setAttribute('fill', GELB);
  }
});
/** Kästchen der Bezugsdreiecke gelb machen. */
export const bezugGelb = (b: Bild, ...n: string[]): Bild => dazu(b, (s) => {
  for (const r of Array.from(s.querySelectorAll('rect'))) if (r.getAttribute('width') === '26' && (!n.length || n.includes(r.nextElementSibling?.textContent ?? ''))) r.setAttribute('fill', GELB);
});
/** Linien gelb nachziehen (Rastereinheiten). */
export const gelb = (b: Bild, ...l: [number, number, number, number][]): Bild => dazu(b, (s) => l.forEach(([x1, y1, x2, y2]) =>
  s.append(el('line', { x1: x1 * E4, y1: y1 * E4, x2: x2 * E4, y2: y2 * E4, stroke: '#f2c200', 'stroke-width': 9, 'stroke-opacity': 0.5, 'stroke-linecap': 'round' }))));
/** Kreis um eine Stelle (Rastereinheiten): rot = falsch, grün = richtig, gelb = schau hierhin. */
export const kreis = (b: Bild, x: number, y: number, art: 'falsch' | 'gut' | 'schau' = 'schau', r = 22): Bild => dazu(b, (s) =>
  s.append(el('circle', { cx: x * E4, cy: y * E4, r, fill: 'none', stroke: art === 'falsch' ? ROT : art === 'gut' ? C.M : '#e0a800', 'stroke-width': 3.5 })));
/** Text mit weissem Hof (Rastereinheiten). */
export const wort = (b: Bild, x: number, y: number, t: string, farbe: string = C.INK, o: A = {}): Bild => dazu(b, (s) =>
  void txt(s, x * E4, y * E4, t, { 'font-size': 18, 'font-weight': 600, fill: farbe, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...o }));

// ---------- Aufgaben «Setzen» ----------
const askS = (id: string) => auf(id).asks({}).find((a) => (a as { kind?: string }).kind === 'setzen') as SetzenAsk;
/** Pfeil und Bezugsdreiecke an beliebige Orte setzen (null = noch nicht). fest = gleicher Ausschnitt wie die Lösung. */
export const setz = (id: string, pfeil: string | null, bez: (string | null)[] = [], voll: boolean | 'weg' = true): Bild => () => {
  const a = askS(id), s = a.basis(), g = el('g', {});
  if (a.fertig && voll) { const q = s.querySelector('rect[stroke-dasharray="5 3"]'); q?.nextElementSibling?.remove(); q?.remove(); } // Platzhalter «?» weg
  if (voll === true) a.fertig?.(g);
  a.vorschau(g, a.pfeilOrte.find((o) => o.id === pfeil) ?? null, a.bezuege.map((b, i) => b.orte.find((o) => o.id === bez[i]) ?? null));
  s.append(g);
  const [x0, y0, x1, y1] = { s1: [33, 12, 127, 57], s2: [38, 14, 120, 71], s3: [22, 4, 130, 72], s4: [19, 4, 131, 70], s5: [28, 2, 132, 77], s6: [38, 2, 134, 92], s7: [18, 4, 130, 64], s8: [22, 4, 130, 72], s9: [24, 4, 136, 70] }[id]!;
  s.append(el('rect', { x: x0 * E4, y: y0 * E4, width: (x1 - x0) * E4, height: (y1 - y0) * E4, fill: 'transparent' }));
  return s;
};
/** Mögliche Orte als kleine Kreise zeigen. art = Pfeil oder Bezug Nr. i. */
export const orte = (b: Bild, id: string, art: 'pfeil' | number): Bild => dazu(b, (s) => {
  const a = askS(id);
  for (const o of art === 'pfeil' ? a.pfeilOrte : a.bezuege[art].orte) s.append(el('circle', { cx: o.x, cy: o.y, r: 9, fill: GELB, 'fill-opacity': 0.85, stroke: '#b98900', 'stroke-width': 2 }));
});

// ---------- Toleranzzonen, stark vergrössert ----------
const ZONE = { fill: C.M, 'fill-opacity': 0.16, stroke: C.M, 'stroke-width': 2.2 };
const WIRK = { fill: 'none', stroke: C.V, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
export const L = (s: SVGElement, x1: number, y1: number, x2: number, y2: number, o: A = {}) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1.1, ...o }));
export const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 20, ...o });
const gruen = { fill: C.M, 'font-weight': 700 }, orange = { fill: C.V, 'font-weight': 600 };
/** Leicht wellige Linie von (x1|y1) nach (x2|y2), Ausschlag a. */
export const wellig = (x1: number, y1: number, x2: number, y2: number, a: number, n = 48) => {
  const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, w = a * (0.62 * Math.sin(t * 9.5 + 0.4) + 0.38 * Math.sin(t * 23 + 1));
    return `${(x1 + (x2 - x1) * t + nx * w).toFixed(1)},${(y1 + (y2 - y1) * t + ny * w).toFixed(1)}`;
  });
};
export const neu = (h: number, titel: string, z: (s: S) => void): Bild => () => { const s = blatt(h, titel); z(s); return s; };
const poly = (s: S, pts: string[], o: A) => s.append(el('polyline', { points: pts.join(' '), ...o }));
const D = (s: S) => ({ 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

export type Lage = 'frei' | 'parallel' | 'senkrecht' | 'achse' | 'winkel' | 'mitte';
/** Zone zwischen zwei Ebenen im Abstand t. b = Buchstabe des Bezugs. real = false: nur die leere Zone. */
export const zEbenen = (t: string, lage: Lage, b = 'A', o: { real?: boolean; text?: string } = {}): Bild => neu(lage === 'frei' ? 200 : 270, 'Toleranzzone zwischen zwei Ebenen, vergrössert', (s) => {
  const real = o.real !== false;
  if (lage === 'frei' || lage === 'parallel') {
    const k = lage === 'frei' ? 26 : 0, y = 62, h = 46, x1 = 60, x2 = 440;
    const w = wellig(x1, y + h / 2 + k, x2, y + h / 2, 17), u = lage === 'frei' ? 180 : 200;
    s.append(el('polygon', { points: [...w, `${x2},${u}`, `${x1},${u}`].join(' '), fill: '#eef2f7' }));
    s.append(el('polygon', { points: `${x1},${y + k} ${x2},${y} ${x2},${y + h} ${x1},${y + h + k}`, ...ZONE }));
    if (real) poly(s, w, WIRK);
    L(s, x2, y, x2 + 34, y - (k ? 2 : 0)); L(s, x2, y + h, x2 + 34, y + h - (k ? 2 : 0)); L(s, x2 + 26, y - (k ? 1 : 0), x2 + 26, y + h - (k ? 1 : 0), D(s));
    T(s, x2 + 44, y + h / 2 + 6, `${t} mm`, gruen);
    if (lage === 'parallel') { L(s, x1, u, x2, u, { 'stroke-width': 2.6 }); bezug(s, 250, u, b, 'down', 6); T(s, x2 + 14, u + 6, `Ebene ${b}`); }
    T(s, x1, 36, o.text ?? (lage === 'frei' ? 'Zone darf schief liegen' : `Zone parallel zu ${b}`), gruen);
    T(s, x1 + 14, 158, 'wirkliche Fläche', orange);
  } else if (lage === 'senkrecht' || lage === 'achse') {
    const x = 330, h = 46, o1 = 62, u = 210;
    const w = wellig(x + h / 2, o1, x + h / 2, u, 17);
    s.append(el('polygon', { points: [...w, `90,${u}`, `90,${o1}`].join(' '), fill: '#eef2f7' }));
    s.append(el('rect', { x, y: o1 - 14, width: h, height: u - o1 + (lage === 'achse' ? 28 : 14), ...ZONE }));
    if (real) poly(s, w, WIRK);
    L(s, x, o1 - 14, x, o1 - 30); L(s, x + h, o1 - 14, x + h, o1 - 30); L(s, x, o1 - 24, x + h, o1 - 24, D(s));
    T(s, x + h + 12, o1 - 18, `${t} mm`, gruen);
    if (lage === 'senkrecht') {
      L(s, 90, u, 560, u, { 'stroke-width': 2.6 }); bezug(s, 200, u, b, 'down', 6);
      s.append(el('path', { d: `M${x + h},${u - 26} h26 v26`, fill: 'none', stroke: C.R, 'stroke-width': 2.4 })); T(s, x + h + 34, u - 22, '90°', { fill: C.R, 'font-weight': 700 });
    } else {
      mittellinie(s, 50, 136, 590, 136); T(s, 100, 128, `Achse ${b}`);
      s.append(el('path', { d: `M${x + h},110 h26 v26`, fill: 'none', stroke: C.R, 'stroke-width': 2.4 })); T(s, x + h + 34, 126, '90°', { fill: C.R, 'font-weight': 700 });
    }
    T(s, 120, 188, 'wirkliche Fläche', orange);
  } else if (lage === 'winkel') {
    const u = 214, q = 46 * Math.SQRT1_2, w = wellig(120, u, 280, u - 160, 14);
    s.append(el('polygon', { points: [...w, `470,${w[w.length - 1].split(',')[1]}`, `470,${u}`].join(' '), fill: '#eef2f7' }));
    const v = q / 2;
    s.append(el('polygon', { points: `${120 - v},${u - v} ${280 - v},${u - 160 - v} ${280 + v},${u - 160 + v} ${120 + v},${u + v}`, ...ZONE }));
    if (real) poly(s, w, WIRK);
    L(s, 96, u, 520, u, { 'stroke-width': 2.6 }); bezug(s, 400, u, b, 'down', 6);
    s.append(el('path', { d: `M210,${u} A90 90 0 0 0 ${120 + 90 * Math.SQRT1_2},${u - 90 * Math.SQRT1_2}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.1 }));
    tedMass(s, 240, u - 30, '45°');
    L(s, 280 - v, u - 160 - v, 280 - v + 24, u - 160 - v - 24); L(s, 280 + v, u - 160 + v, 280 + v + 24, u - 160 + v - 24);
    L(s, 280 - v + 18, u - 178 - v, 280 + v + 18, u - 178 + v, D(s)); T(s, 280 + v + 34, u - 176, `${t} mm`, gruen);
    T(s, 300, u - 100, 'wirkliche Fläche', orange);
  } else {
    const x = 300, h = 60;
    s.append(el('path', { d: 'M60,70 H200 V150 H460 V70 H580 V230 H60 Z', fill: '#eef2f7' }));
    s.append(el('rect', { x, y: 52, width: h, height: 150, ...ZONE }));
    mittellinie(s, x + h / 2, 40, x + h / 2, 246);
    if (real) L(s, x + 14, 60, x + 24, 196, { ...WIRK });
    L(s, x, 52, x, 24); L(s, x + h, 52, x + h, 24); L(s, x, 30, x + h, 30, D(s));
    T(s, x + h + 12, 36, `${t} mm`, gruen);
    T(s, x + h / 2 + 10, 240, `Mittelebene ${b}`); T(s, x - 12, 186, 'Mittelebene der Nut', { ...orange, 'text-anchor': 'end' });
  }
});

/** Zylindrische Zone ⌀t: senkrecht auf der Ebene b oder um die Achse b. */
export const zZylinder = (t: string, lage: 'senkrecht' | 'koaxial', b = 'A'): Bild => neu(270, 'Zylindrische Toleranzzone, vergrössert', (s) => {
  if (lage === 'senkrecht') {
    const x = 320, r = 46, o = 60, u = 200;
    s.append(el('polygon', { points: `120,${u - 26} 560,${u - 26} 520,${u + 26} 80,${u + 26}`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('path', { d: `M${x - r},${o} V${u} A${r} 13 0 0 0 ${x + r},${u} V${o}`, ...ZONE }), el('ellipse', { cx: x, cy: o, rx: r, ry: 13, ...ZONE }), el('path', { d: `M${x - r},${u} A${r} 13 0 0 1 ${x + r},${u}`, fill: 'none', stroke: C.M, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }));
    mittellinie(s, x, 40, x, u + 8);
    L(s, x - 20, u + 3, x + 26, o + 2, { ...WIRK });
    L(s, x - r, o, x - r, 22); L(s, x + r, o, x + r, 22); L(s, x - r, 28, x + r, 28, D(s)); T(s, x + r + 12, 34, `⌀${t} mm`, gruen);
    T(s, x + r + 14, 120, 'wirkliche Achse', orange); L(s, x + r + 8, 113, x + 13, 98, { stroke: C.V });
    s.append(el('path', { d: `M${x},${u - 20} h-20 v20`, fill: 'none', stroke: C.R, 'stroke-width': 2.2 })); T(s, 200, 168, '90°', { fill: C.R, 'font-weight': 700 });
    bezug(s, 170, u + 26, b, 'down', 2);
  } else {
    const y = 130, r = 42, l = 190, q = 500;
    s.append(el('path', { d: `M${l},${y - r} H${q} A13 ${r} 0 0 1 ${q},${y + r} H${l} A13 ${r} 0 0 1 ${l},${y - r}`, ...ZONE }), el('ellipse', { cx: q, cy: y, rx: 13, ry: r, ...ZONE }));
    mittellinie(s, 40, y, 600, y);
    L(s, l + 4, y - 24, q - 4, y - 8, { ...WIRK });
    L(s, q, y - r, q + 60, y - r); L(s, q, y + r, q + 60, y + r); L(s, q + 52, y - r, q + 52, y + r, D(s)); T(s, q + 6, y - r - 12, `⌀${t} mm`, gruen);
    T(s, 48, y - 10, `Achse ${b}`); T(s, l, 218, 'wirkliche Achse', orange); L(s, l + 70, 200, l + 90, y - 16, { stroke: C.V });
    T(s, l, 50, `Zylinder um die Achse ${b}`, gruen);
  }
});

/** Welliger Kreis. */
const rund = (cx: number, cy: number, r: number, a: number) => `M${Array.from({ length: 73 }, (_, i) => {
  const w = (i * 5 * Math.PI) / 180, q = r + a * (0.6 * Math.sin(3 * w + 0.5) + 0.4 * Math.sin(7 * w));
  return `${(cx + q * Math.cos(w)).toFixed(1)},${(cy + q * Math.sin(w)).toFixed(1)}`;
}).join(' L')} Z`;
/** Kreisring zwischen zwei Radien. */
const ringZone = (s: S, cx: number, cy: number, ri: number, ra: number) => {
  s.append(el('path', { 'fill-rule': 'evenodd', d: [ra, ri].map((r) => `M${cx - r},${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`).join(' '), ...ZONE }));
};
/** Radialer Abstand der zwei Kreise, Pfeile von aussen und innen nach rechts oben. */
const radial = (s: S, cx: number, cy: number, ri: number, ra: number, t: string) => {
  const c = Math.SQRT1_2;
  L(s, cx + (ri - 34) * c, cy - (ri - 34) * c, cx + ri * c, cy - ri * c, { 'marker-end': ref(s, 'D') });
  L(s, cx + (ra + 40) * c, cy - (ra + 40) * c, cx + ra * c, cy - ra * c, { 'marker-end': ref(s, 'D') });
  T(s, cx + (ra + 40) * c + 6, cy - (ra + 40) * c + 6, `${t} mm`, gruen);
};
/** Zylindrizität: Querschnitt links, Längsschnitt rechts. */
export const zMantel = (t: string): Bild => neu(260, 'Zone zwischen zwei koaxialen Zylindern, vergrössert', (s) => {
  const cx = 130, cy = 140, ri = 66, ra = 92;
  s.append(el('path', { d: rund(cx, cy, 79, 11), fill: '#eef2f7' })); ringZone(s, cx, cy, ri, ra); s.append(el('path', { d: rund(cx, cy, 79, 11), ...WIRK }));
  mittellinie(s, cx - 108, cy, cx + 108, cy); mittellinie(s, cx, cy - 108, cx, cy + 108);
  radial(s, cx, cy, ri, ra, t);
  const o = wellig(350, cy - 79, 610, cy - 79, 11), u = wellig(610, cy + 79, 350, cy + 79, 11);
  s.append(el('polygon', { points: [...o, ...u].join(' '), fill: '#eef2f7' }));
  s.append(el('rect', { x: 350, y: cy - ra, width: 260, height: ra - ri, ...ZONE }), el('rect', { x: 350, y: cy + ri, width: 260, height: ra - ri, ...ZONE }));
  poly(s, o, WIRK); poly(s, u, WIRK); mittellinie(s, 334, cy, 626, cy);
  T(s, 372, cy - 16, 'ganze Mantelfläche', orange);
});
/** Einfacher Lauf: Ring um die Achse b in einem Querschnitt. weg = der Kreis liegt neben der Achse. */
export const zLauf = (t: string, b = 'A', o: { rund?: boolean } = {}): Bild => neu(260, 'Rundlauf: Zone im Querschnitt, vergrössert', (s) => {
  const cx = 190, cy = 140, ri = 66, ra = 96, r = 81, dx = 11;
  s.append(el('circle', { cx: cx + dx, cy, r, fill: '#eef2f7' })); ringZone(s, cx, cy, ri, ra);
  s.append(o.rund === false ? el('path', { d: rund(cx, cy, r, 12), ...WIRK }) : el('circle', { cx: cx + dx, cy, r: r - 1, ...WIRK }));
  mittellinie(s, cx - 112, cy, cx + 112, cy); mittellinie(s, cx, cy - 112, cx, cy + 112);
  s.append(el('circle', { cx, cy, r: 5, fill: C.INK })); T(s, cx - 14, cy + 26, b, { 'font-weight': 700, 'text-anchor': 'end' });
  radial(s, cx, cy, ri, ra, t);
  T(s, 340, 128, 'ein Querschnitt', orange); T(s, 340, 160, `Kreise um die Achse ${b}`, gruen);
  T(s, 340, 192, 'Teil dreht sich um ' + b);
});
/** Gesamtlauf: eine Zone über die ganze Länge, die wirkliche Fläche ist leicht konisch. */
export const zGesamt = (t: string, b = 'A-B', einzeln = false): Bild => neu(260, 'Gesamtlauf: Zone über die ganze Länge, vergrössert', (s) => {
  const cy = 150, x1 = 70, x2 = 430, ri = 56, ra = 92, y = (x: number) => 62 + ((x - x1) / (x2 - x1)) * 24;
  s.append(el('polygon', { points: `${x1},${cy - y(x1)} ${x2},${cy - y(x2)} ${x2},${cy + y(x2)} ${x1},${cy + y(x1)}`, fill: '#eef2f7', stroke: C.V, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  if (einzeln) for (const x of [110, 250, 390]) for (const v of [-1, 1]) {
    const m = cy + v * y(x); s.append(el('rect', { x: x - 5, y: m - 18, width: 10, height: 36, ...ZONE }));
  }
  else for (const v of [-1, 1]) s.append(el('rect', { x: x1, y: v < 0 ? cy - ra : cy + ri, width: x2 - x1, height: ra - ri, ...ZONE }));
  mittellinie(s, 30, cy, 480, cy); T(s, 490, cy + 7, `Achse ${b}`);
  if (einzeln) T(s, 70, 28, 'Einfacher Lauf: jede Stelle für sich', gruen);
  else { L(s, x2, cy - ra, x2 + 32, cy - ra); L(s, x2, cy - ri, x2 + 32, cy - ri); L(s, x2 + 24, cy - ra, x2 + 24, cy - ri, D(s)); T(s, x2 + 40, cy - (ra + ri) / 2 + 7, `${t} mm`, gruen); T(s, 70, 28, 'Gesamtlauf: eine Zone für die ganze Länge', gruen); }
});

/** Zeile unter dem Bild: rot = so ist es falsch, grün = so stimmt es. */
export const nicht = (b: Bild, t: string): Bild => zeile(b, t, ROT);
export const ja = (b: Bild, t: string): Bild => zeile(b, t, C.M);
const zeile = (b: Bild, t: string, farbe: string): Bild => dazu(mitZeilen(b, [t]), (s) => {
  const x = s.querySelectorAll('[data-zeilen] text'); x[x.length - 1].setAttribute('fill', farbe);
});

/** Blick von oben auf die Zone einer Achse: ⌀ = Kreis, ohne ⌀ = Streifen zwischen zwei Ebenen. */
export const vonOben = (t: string): Bild => paar(
  { t: `ohne ⌀: ${t}`, gut: false, z: (s) => {
    s.append(el('rect', { x: 128, y: 6, width: 48, height: 128, ...ZONE }));
    L(s, 146, 124, 160, 20, { ...WIRK }); s.append(el('circle', { cx: 146, cy: 124, r: 7, fill: C.V }), el('circle', { cx: 160, cy: 20, r: 7, fill: C.V }));
    T(s, 152, 158, 'kippt weit nach hinten', { 'text-anchor': 'middle', 'font-size': 19 });
  } },
  { t: `mit ⌀: ⌀${t}`, gut: true, z: (s) => {
    s.append(el('circle', { cx: 152, cy: 70, r: 24, ...ZONE }));
    L(s, 142, 82, 162, 58, { ...WIRK }); s.append(el('circle', { cx: 142, cy: 82, r: 6, fill: C.V }), el('circle', { cx: 162, cy: 58, r: 6, fill: C.V }));
    T(s, 152, 158, 'rundum gleich eng', { 'text-anchor': 'middle', 'font-size': 19 });
  } }, 170);
/** Konischer Bolzen: jeder Querschnitt rund, aber kein Zylinder. */
export const konisch: Bild = neu(220, 'Konischer Bolzen mit drei runden Querschnitten', (s) => {
  s.append(el('polygon', { points: '80,30 560,64 560,136 80,170', fill: '#eef2f7', stroke: C.V, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  mittellinie(s, 50, 100, 590, 100);
  for (const [x, r] of [[160, 64.3], [320, 53], [480, 41.7]]) s.append(el('ellipse', { cx: x, cy: 100, rx: r / 4, ry: r, fill: 'none', stroke: C.M, 'stroke-width': 2.4 }));
  T(s, 320, 200, 'jeder Schnitt rund, aber kein Zylinder', { ...gruen, 'text-anchor': 'middle' });
});
/** U-Profil: Seiten parallel zueinander, aber beide schief zum Boden. */
export const uSchief: Bild = paar(
  { t: 'nur parallel', gut: false, z: (s) => {
    s.append(el('path', { d: 'M40,146 L76,20 H106 L78,116 H186 L214,20 H244 L208,146 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    L(s, 40, 146, 76, 20, { ...WIRK }); L(s, 208, 146, 244, 20, { ...WIRK });
  } },
  { t: 'rechtwinklig zu A', gut: true, z: (s) => {
    s.append(el('path', { d: 'M60,120 V10 H90 V90 H210 V10 H240 V120 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    L(s, 60, 120, 60, 10, { ...WIRK }); L(s, 240, 120, 240, 10, { ...WIRK }); L(s, 30, 121, 270, 121, { 'stroke-width': 3 }); T(s, 150, 148, 'Boden A', { 'text-anchor': 'middle' });
  } }, 170);
/** Winkeltoleranz (Fächer) gegen Neigungstoleranz (Streifen). */
export const faecher = (t: string): Bild => paar(
  { t: '45° mit ±-Winkel', gut: false, z: (s) => {
    s.append(el('path', { d: 'M40,150 L144,22 L190,60 Z', ...ZONE })); L(s, 20, 150, 250, 150, { 'stroke-width': 2.6 }); L(s, 40, 150, 158, 32, { ...WIRK });
    T(s, 150, 112, 'wird oben breiter', { 'font-size': 18 });
  } },
  { t: `Abstand ${t} mm`, gut: true, z: (s) => {
    s.append(el('polygon', { points: '28,138 138,28 162,52 52,162', ...ZONE })); L(s, 20, 150, 250, 150, { 'stroke-width': 2.6 }); L(s, 40, 150, 150, 40, { ...WIRK });
    T(s, 150, 112, 'überall gleich', { 'font-size': 18 });
  } }, 170);
/** Zwei Anforderungen: enge Zone (Ebenheit) schief in der weiten Zone (Parallelität zu A). */
export const zStapel = (weit: string, eng?: string, b = 'A'): Bild => neu(270, 'Zwei Zonen ineinander, vergrössert', (s) => {
  const w = wellig(70, 96, 430, 72, 7);
  s.append(el('polygon', { points: [...w, '430,204', '70,204'].join(' '), fill: '#eef2f7' }));
  s.append(el('rect', { x: 70, y: 46, width: 360, height: 76, ...ZONE }));
  if (eng) s.append(el('polygon', { points: '70,83 430,59 430,85 70,109', fill: C.R, 'fill-opacity': 0.2, stroke: C.R, 'stroke-width': 2 }));
  poly(s, w, WIRK);
  L(s, 430, 46, 466, 46); L(s, 430, 122, 466, 122); L(s, 458, 46, 458, 122, D(s)); T(s, 474, 60, `${weit} mm`, gruen); T(s, 474, 84, `parallel zu ${b}`, { ...gruen, 'font-weight': 500, 'font-size': 18 });
  if (eng) T(s, 70, 150, `${eng} mm, darf schief liegen`, { fill: C.R, 'font-weight': 700 });
  L(s, 70, 204, 430, 204, { 'stroke-width': 2.6 }); bezug(s, 250, 204, b, 'down', 6);
});
/** Zone der Position von oben: Kreis um die genaue Lage. */
export const zPosition = (t: string): Bild => neu(280, 'Zone der Position, von oben, vergrössert', (s) => {
  const x = 260, y = 130;
  s.append(el('path', { d: 'M60,16 V236 H470 V16', fill: '#eef2f7', stroke: 'none' })); L(s, 60, 16, 60, 236, { 'stroke-width': 2.6 }); L(s, 60, 236, 470, 236, { 'stroke-width': 2.6 });
  bezug(s, 60, 60, 'B', 'left', 2); bezug(s, 420, 236, 'C', 'down', 0);
  s.append(el('circle', { cx: x, cy: y, r: 48, ...ZONE })); mittellinie(s, x - 66, y, x + 66, y); mittellinie(s, x, y - 66, x, y + 66);
  L(s, 60, y, x - 66, y); L(s, x, y + 66, x, 236); tedMass(s, 128, y, '40'); tedMass(s, x, 214, '25');
  s.append(el('circle', { cx: x + 21, cy: y - 17, r: 7, fill: C.V })); T(s, x + 74, y - 34, 'wirkliche Achse', orange); L(s, x + 70, y - 38, x + 29, y - 20, { stroke: C.V });
  T(s, x + 60, y + 30, `Zone ⌀${t} mm`, gruen);
});
/** Bohrung mit Bolzen: Je grösser die Bohrung, desto mehr darf die Lage abweichen. */
export const bolzenSpiel: Bild = paar(...([['kleinste Bohrung', 46, 0], ['grössere Bohrung', 60, 13]] as const).map(([t, r, dx]) => ({ t, z: (s: S) => {
  s.append(el('rect', { x: 30, y: 6, width: 244, height: 132, fill: '#eef2f7' }), el('circle', { cx: 152 + dx, cy: 72, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }), el('circle', { cx: 152, cy: 72, r: 42, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  mittellinie(s, 152 + dx, 4, 152 + dx, 140); T(s, 152, 79, 'Bolzen', { 'text-anchor': 'middle', 'font-size': 18 });
  T(s, 152, 162, dx ? 'darf mehr versetzt sein' : 'fast kein Platz', { 'text-anchor': 'middle', 'font-size': 19, fill: C.M, 'font-weight': 600 });
} })) as [Teil, Teil], 172);
/** Flächenprofil: Zone um die ideale Wölbung, beschrieben durch Kugeln ⌀t. */
export const zProfil = (t: string, kugeln: boolean, halb?: string): Bild => neu(270, 'Zone des Flächenprofils, vergrössert', (s) => {
  const cx = 300, cy = 420, r = 340, P = (q: number, w: number) => [cx + q * Math.cos((w * Math.PI) / 180), cy - q * Math.sin((w * Math.PI) / 180)].map((v) => v.toFixed(1)).join(',');
  const bog = (q: number, a: number, b: number) => `${P(q, a)} A${q} ${q} 0 0 ${a > b ? 1 : 0} ${P(q, b)}`;
  s.append(el('path', { d: `M${bog(r, 130, 50)} L518,250 L82,250 Z`, fill: '#eef2f7' }));
  s.append(el('path', { d: `M${bog(r + 24, 130, 50)} L${bog(r - 24, 50, 130)} Z`, ...ZONE }));
  s.append(el('path', { d: `M${bog(r, 130, 50)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4, 'stroke-dasharray': '9 5' }));
  const w = Array.from({ length: 61 }, (_, i) => P(r + 13 * Math.sin(i * 0.19) + 5 * Math.sin(i * 0.5), 130 - (i * 80) / 60)); poly(s, w, WIRK);
  if (kugeln) for (const a of [118, 104, 90, 76, 62]) { const [x, y] = P(r, a).split(',').map(Number); s.append(el('circle', { cx: x, cy: y, r: 24, fill: '#fff', 'fill-opacity': 0.55, stroke: C.M, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: 3, fill: C.INK })); }
  T(s, 300, 176, 'gestrichelt: ideale Fläche mit', { 'text-anchor': 'middle' }); tedMass(s, 300, 202, 'R60');
  T(s, 300, 32, halb ? `${halb} mm aussen + ${halb} mm innen = ${t} mm` : `Zone ${t} mm breit`, { ...gruen, 'text-anchor': 'middle' });
});
/** «Ausfüllen und setzen» (s8, s9): Rahmen teilweise gefüllt am Ort der Aufgabe. */
export const setzRahmen = (id: string, bis: number, neu_: number[]): Bild => rahmen(setz(id, null, [null], 'weg'), id, (auf(id).asks({})[0] as { soll: GtZeile[] }).soll, bis, neu_);
/** Quadrat (Masse mit ±) gegen Kreis (Position mit ⌀). */
export const quadrat = (t: string): Bild => paar(
  { t: 'Masse mit ±', gut: false, z: (s) => {
    s.append(el('rect', { x: 110, y: 28, width: 84, height: 84, ...ZONE })); L(s, 152, 70, 192, 30, { 'marker-end': ref(s, 'D') }); L(s, 152, 70, 110, 70, { 'marker-end': ref(s, 'D') });
    T(s, 152, 158, 'Ecke weiter weg als Seite', { 'text-anchor': 'middle', 'font-size': 19 });
  } },
  { t: `Position ⌀${t}`, gut: true, z: (s) => {
    s.append(el('circle', { cx: 152, cy: 70, r: 42, ...ZONE })); L(s, 152, 70, 152 + 29.7, 40.3, { 'marker-end': ref(s, 'D') }); L(s, 152, 70, 110, 70, { 'marker-end': ref(s, 'D') });
    T(s, 152, 158, 'überall gleich weit', { 'text-anchor': 'middle', 'font-size': 19 });
  } }, 170);
