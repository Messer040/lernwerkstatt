// Hilfen und eigene Bilder für die Bild-Erklärung Getriebearten: Markierungen, Lage der Wellen, Tafel, Rollbild, Kurve.
// Gelb = «davon spricht der Satz». Übrige Farben wie im Kapitel.
import { C, blatt, el, geschw, line, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import type { ChoiceAsk, Task } from '../../../core/types';
import { fmt, parseZahl } from '../../../core/zahl';
import { AUFGABEN, DARST, DIFF, KOMBI, PLANET, SCHALT } from './aufgaben';
import { HAUPT, SCHALT2, STUFENLOS, WAHL2 } from './aufgaben-stufenlos';
import { getriebe, getriebeUebersicht, type Art } from './bilder';
import { KLAUSUR } from './klausur';
import { MW_GETRIEBE } from './mw/aufgaben';

type S = SVGSVGElement;
type P = [number, number];
export const GELB = '#e0b400';
const FS = 21;

// ---------- Aufgabe nachschlagen ----------
const alle = (): Task[] => [...AUFGABEN, ...SCHALT, ...SCHALT2, ...KOMBI, ...HAUPT, ...STUFENLOS, ...DARST, ...PLANET, ...DIFF, ...WAHL2, ...MW_GETRIEBE, ...KLAUSUR];
const auf = (id: string) => alle().find((t) => t.id === id)!;
/** Bild der Aufgabe. */
export const bildVon = (id: string, p: unknown): Bild => () => auf(id).draw!(p);
/** Richtige Antwort der n-ten Frage im Wortlaut, in Anführungszeichen. */
export const antwort = (id: string, p: unknown, n = 0) => {
  const a = auf(id).asks(p)[n] as ChoiceAsk;
  return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`;
};
/** «= 18,75» oder «≈ 346», je nachdem ob der gezeigte Wert genau ist. */
export const w = (x: number, d?: number) => `${Math.abs(parseZahl(fmt(x, d)) - x) < 1e-6 ? '=' : '≈'} ${fmt(x, d)}`;

// ---------- Markierungen ----------
/** Gelbe Rahmen [x, y, Breite, Höhe]. */
export const rahmen = (b: Bild, ...r: [number, number, number, number][]): Bild => dazu(b, (s) =>
  r.forEach(([x, y, bw, h]) => s.append(el('rect', { x, y, width: bw, height: h, rx: 7, fill: 'none', stroke: GELB, 'stroke-width': 5 }))));
/** Gelbe Ringe [cx, cy, r]. */
export const ring = (b: Bild, ...r: [number, number, number][]): Bild => dazu(b, (s) =>
  r.forEach(([cx, cy, q]) => s.append(el('circle', { cx, cy, r: q, fill: 'none', stroke: GELB, 'stroke-width': 5 }))));
/** Text mit weissem Hof. */
export const notiz = (b: Bild, ...n: [number, number, string, Record<string, string | number>?][]): Bild => dazu(b, (s) =>
  n.forEach(([x, y, t, a]) => txt(s, x, y, t, { 'font-size': FS, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round', ...a })));

// ---------- Zahnradgetriebe: Achsen ----------
/** Wellenachsen in lokalen Koordinaten (Feld 160 × 200). Zahlenpaar = Achse zeigt aus dem Blatt. */
const ACHSE: Record<Art, (P | [number, number, number, number])[]> = {
  stirn: [[2, 55, 158, 55], [2, 135, 158, 135]],
  kegel: [[50, 4, 50, 140], [50, 140, 160, 140]],
  schraube: [[80, 72], [2, 150, 158, 150]],
  schnecke: [[80, 74], [2, 158, 158, 158]],
};
function achsenIn(s: S, art: Art, X: (x: number) => number, Y: (y: number) => number, k: number) {
  ACHSE[art].forEach((a) => {
    if (a.length === 4) line(s, X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), { stroke: GELB, 'stroke-width': 4.5 * k });
    else {
      s.append(el('circle', { cx: X(a[0]), cy: Y(a[1]), r: 15 * k, fill: 'none', stroke: GELB, 'stroke-width': 4.5 * k }));
      s.append(el('circle', { cx: X(a[0]), cy: Y(a[1]), r: 4.5 * k, fill: GELB }));
    }
  });
  if (art === 'kegel') s.append(el('circle', { cx: X(50), cy: Y(140), r: 7 * k, fill: C.F }));
}
/** Ein Getriebe gross mit gelben Achsen. Ring mit Punkt = Achse zeigt aus dem Blatt auf dich zu. */
export const mitAchsen = (art: Art): Bild => dazu(() => getriebe(art), (s) => achsenIn(s, art, (x) => 220 + 1.35 * x, (y) => 1.35 * y, 1.35));
/** Übersicht mit gelben Achsen in den Feldern `n` (0 bis 3). */
export const uebersicht = (n: number[], reihe: Art[] = ['stirn', 'kegel', 'schraube', 'schnecke']): Bild => dazu(() => getriebeUebersicht(reihe), (s) =>
  n.forEach((i) => achsenIn(s, reihe[i], (x) => i * 158 + 2 + 0.98 * x, (y) => 4 + 0.98 * y, 1)));
const KURZ: Record<Art, string> = { stirn: 'Stirnrad', kegel: 'Kegelrad', schraube: 'Schraubenrad', schnecke: 'Schnecke' };
/** Zwei Getriebe im Vergleich, mit Namen und Achsen. */
export const vergleich = (a: Art, b: Art): Bild => dazu(uebersicht([0, 1], [a, b]), (s) => {
  [...s.querySelectorAll('circle')].filter((c) => c.getAttribute('cy') === '240').forEach((c) => c.remove());
  [...s.querySelectorAll('text')].filter((t) => /^\d$/.test(t.textContent ?? '')).forEach((t) => t.remove());
  [a, b].forEach((x, i) => txt(s, i * 158 + 80, 246, KURZ[x], { 'font-size': 19, 'text-anchor': 'middle', 'font-weight': 600 }));
});

/** Vier Lagen von zwei Wellen als Schema. mark = gelb umrahmtes Feld. */
export type Lage = 'parallel' | 'schneiden' | 'kreuzen' | 'fluchten';
export const lagen = (mark?: Lage): Bild => () => {
  const s = blatt(330, 'Lage von zwei Wellen');
  const stab = (x1: number, y1: number, x2: number, y2: number, f: string, r: string) => {
    line(s, x1, y1, x2, y2, { stroke: r, 'stroke-width': 13 }); line(s, x1, y1, x2, y2, { stroke: f, 'stroke-width': 9.5 });
  };
  const A = (x1: number, y1: number, x2: number, y2: number) => stab(x1, y1, x2, y2, C.STAHL, C.STAHLRAND);
  const B = (x1: number, y1: number, x2: number, y2: number) => stab(x1, y1, x2, y2, '#f3d98b', '#8a6d1f');
  (['parallel', 'schneiden', 'kreuzen', 'fluchten'] as Lage[]).forEach((k, i) => {
    const x = (i % 2) * 320, y = Math.floor(i / 2) * 165;
    if (k === mark) s.append(el('rect', { x: x + 6, y: y + 5, width: 308, height: 154, rx: 8, fill: '#fffbe6', stroke: GELB, 'stroke-width': 4 }));
    if (k === 'parallel') { A(x + 60, y + 40, x + 260, y + 40); B(x + 60, y + 90, x + 260, y + 90); }
    if (k === 'schneiden') {
      A(x + 60, y + 90, x + 142, y + 90); B(x + 160, y + 18, x + 160, y + 72);
      mittellinie(s, x + 50, y + 90, x + 200, y + 90); mittellinie(s, x + 160, y + 10, x + 160, y + 116);
      s.append(el('circle', { cx: x + 160, cy: y + 90, r: 6, fill: C.F }));
      txt(s, x + 172, y + 82, 'S', { 'font-size': FS, fill: C.F, 'font-weight': 600 });
    }
    if (k === 'kreuzen') { A(x + 60, y + 66, x + 260, y + 66); line(s, x + 104, y + 114, x + 216, y + 18, { stroke: '#fff', 'stroke-width': 22 }); B(x + 104, y + 114, x + 216, y + 18); }
    if (k === 'fluchten') { A(x + 50, y + 66, x + 150, y + 66); B(x + 170, y + 66, x + 270, y + 66); mittellinie(s, x + 38, y + 66, x + 282, y + 66); }
    txt(s, x + 160, y + 144, k === 'schneiden' || k === 'kreuzen' ? `${k} sich` : k, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
  });
  return s;
};

// ---------- Tafel und Kette ----------
/** Tabelle: erste Zeile = Kopf. gelb = hervorgehobene Zeilen (1 = erste nach dem Kopf). */
export const tafel = (zeilen: string[][], breiten: number[], gelb: number[] = []): Bild => () => {
  const h = 40, W = breiten.reduce((a, b) => a + b, 0), x0 = (640 - W) / 2;
  const s = blatt(h * zeilen.length + 16, 'Übersicht als Tabelle');
  zeilen.forEach((z, i) => {
    let x = x0;
    z.forEach((t, j) => {
      s.append(el('rect', { x, y: 8 + i * h, width: breiten[j], height: h, fill: i === 0 ? '#e6ebf1' : gelb.includes(i) ? '#fff3bf' : '#fff', stroke: '#9aa5b1', 'stroke-width': 1.2 }));
      txt(s, x + 10, 8 + i * h + 27, t, { 'font-size': 19, 'font-weight': i === 0 || gelb.includes(i) ? 600 : 400 });
      x += breiten[j];
    });
  });
  return s;
};
/** Kästen mit Pfeilen: Weg der Energie. gelb = Kasten hervorheben. */
export const kasten = (n: string[], gelb?: number): Bild => () => {
  const s = blatt(120, 'Weg als Kette'), g = 34, b = (620 - g * (n.length - 1)) / n.length;
  n.forEach((t, i) => {
    const x = 10 + i * (b + g);
    s.append(el('rect', { x, y: 30, width: b, height: 60, rx: 6, fill: i === gelb ? '#fff3bf' : '#e6ebf1', stroke: i === gelb ? GELB : '#59636e', 'stroke-width': i === gelb ? 4 : 1.6 }));
    txt(s, x + b / 2, 67, t, { 'font-size': n.length > 4 ? 17 : 20, 'text-anchor': 'middle', 'font-weight': 600 });
    if (i) line(s, x - g + 2, 60, x - 3, 60, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
  });
  return s;
};

// ---------- Planetengetriebe ----------
/** Planetenrad vergrössert zwischen Hohlrad (oben) und Sonnenrad (unten). Zahl = Geschwindigkeit nach rechts, 1 = voll, 0 = steht. */
export const rollbild = (vH: number, vM: number, vS: number): Bild => () => {
  const s = blatt(290, 'Planetenrad zwischen Hohlrad und Sonnenrad, vergrössert'), x = 290, r = 80, y = 145;
  const band = (yy: number, fest: boolean) => s.append(el('rect', { x: 170, y: yy, width: 240, height: 28, fill: fest ? '#b9bec6' : '#e6ebf1', stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  band(y - r - 28, vH === 0); band(y + r, vS === 0);
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('circle', { cx: x, cy: y, r: r - 7, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 0.7, 'stroke-dasharray': strichpunkt(2 * Math.PI * (r - 7), { zu: true }) }));
  ([[y - r, vH, 'Hohlrad'], [y, vM, 'Steg'], [y + r, vS, 'Sonnenrad']] as [number, number, string][]).forEach(([yy, v, n], i) => {
    s.append(el('circle', { cx: x, cy: yy, r: 6, fill: v === 0 ? C.INK : C.V }));
    if (v) geschw(s, x, yy, x + v * 130, yy);
    const yt = i === 0 ? yy - 7 : i === 2 ? yy + 21 : yy + 7;
    txt(s, 160, yt, n, { 'font-size': FS, 'text-anchor': 'end', 'font-weight': 600 });
    txt(s, 440, yt, v === 0 ? 'steht' : v === 1 ? 'volles Tempo' : v === 0.5 ? 'halbes Tempo' : 'rückwärts', { 'font-size': FS, fill: v === 0 ? C.INK : C.V, 'font-weight': 600 });
  });
  return s;
};

// ---------- Differential ----------
/** Kurve von oben: zwei Räder auf Kreisbahnen. */
export const kurve = (gelb?: 'innen' | 'aussen'): Bild => () => {
  const s = blatt(330, 'Auto in der Linkskurve, von oben'), cx = 60, cy = 310;
  ([['innen', 150], ['aussen', 260]] as const).forEach(([n, r]) => {
    const a = (g: number) => `${(cx + r * Math.cos((g * Math.PI) / 180)).toFixed(1)},${(cy - r * Math.sin((g * Math.PI) / 180)).toFixed(1)}`;
    s.append(el('path', { d: `M${a(8)} A${r},${r} 0 0 0 ${a(78)}`, fill: 'none', stroke: n === gelb ? GELB : C.GRAU, 'stroke-width': n === gelb ? 8 : 3 }));
    s.append(el('path', { d: `M${a(8)} A${r},${r} 0 0 0 ${a(78)}`, fill: 'none', stroke: C.V, 'stroke-width': 2.5, 'marker-end': ref(s, 'V') }));
  });
  const y = cy - 34;
  line(s, cx + 148, y, cx + 258, y, { stroke: '#59636e', 'stroke-width': 7 });
  for (const r of [148, 258]) s.append(el('rect', { x: cx + r - 9, y: y - 23, width: 18, height: 46, rx: 4, fill: '#4a5560', stroke: C.INK }));
  s.append(el('circle', { cx, cy, r: 5, fill: C.INK }));
  txt(s, cx + 14, cy + 4, 'Kurvenmitte', { 'font-size': 19 });
  txt(s, 346, 90, 'Rad aussen: langer Weg', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, 346, 310, 'Rad innen: kurzer Weg', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  line(s, 342, 84, 282, 142, { stroke: C.INK }); line(s, 342, 303, 219, 288, { stroke: C.INK });
  return s;
};
/** Drehzahlstrahl: Käfig in der Mitte, beide Räder gleich weit weg. */
export const strahl = (links: string, mitte: string, rechts: string, abstand: string): Bild => () => {
  const s = blatt(190, 'Drehzahlen auf einem Strahl'), y = 100;
  line(s, 40, y, 610, y, { stroke: C.INK, 'stroke-width': 2 });
  [[130, links], [320, mitte], [510, rechts]].forEach(([x, t], i) => {
    s.append(el('circle', { cx: x, cy: y, r: 8, fill: i === 1 ? '#8a6d3b' : C.V }));
    txt(s, x as number, y - 22, t as string, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600, fill: i === 1 ? '#6e5426' : C.V });
  });
  for (const [a, b, t] of [[310, 140, `− ${abstand}`], [330, 500, `+ ${abstand}`]] as [number, number, string][]) {
    line(s, a, y + 26, b, y + 26, { stroke: C.L, 'stroke-width': 2.5, 'marker-end': ref(s, 'L') });
    txt(s, (a + b) / 2, y + 54, t, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L });
  }
  return s;
};

// ---------- Kurbeltrieb ----------
/** Kurbeltrieb in beiden Endlagen untereinander. */
export const endlagen = (r: string, hub: string): Bild => () => {
  const s = blatt(300, 'Kurbeltrieb in beiden Endlagen'), cx = 140, R = 60, L = 220;
  const reihe = (cy: number, k: 1 | -1, t: string) => {
    mittellinie(s, 40, cy, 560, cy);
    s.append(el('circle', { cx, cy, r: R, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * R, { zu: true }) }));
    const b = cx + k * R, x = b + L;
    s.append(el('rect', { x: x - 20, y: cy - 24, width: 66, height: 48, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.5 }));
    line(s, b, cy, x, cy, { stroke: '#8a6d1f', 'stroke-width': 12, 'stroke-linecap': 'round' }); line(s, b, cy, x, cy, { stroke: '#f7e0a3', 'stroke-width': 9, 'stroke-linecap': 'round' });
    line(s, cx, cy, b, cy, { stroke: C.STAHLRAND, 'stroke-width': 18, 'stroke-linecap': 'round' }); line(s, cx, cy, b, cy, { stroke: C.STAHL, 'stroke-width': 15, 'stroke-linecap': 'round' });
    for (const q of [cx, b, x]) s.append(el('circle', { cx: q, cy, r: 4.5, fill: '#fff', stroke: C.INK }));
    txt(s, 632, cy - 30, t, { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
    return x;
  };
  const a = reihe(70, -1, 'Endlage links'), b = reihe(210, 1, 'Endlage rechts');
  for (const [x, y] of [[a, 98], [b, 238]]) line(s, x, y, x, 284, { stroke: C.L });
  line(s, a, 278, b, 278, { stroke: C.INK, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, (a + b) / 2, 268, hub, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  txt(s, cx, 142, r, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 });
  return s;
};

// ---------- Schaltgetriebe ----------
/** Zwei Zahnkränze abgewickelt, von oben gesehen: Der linke wird in den rechten geschoben. trifft: Zahn auf Zahn, sonst Zahn in Lücke. */
export const zahnstoss = (trifft: boolean, o: { links?: string; rechts?: string } = {}): Bild => () => {
  const s = blatt(300, 'Zahnkränze beim Einschieben, abgewickelt');
  s.append(el('rect', { x: 60, y: 40, width: 40, height: 210, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }), el('rect', { x: 540, y: 40, width: 40, height: 210, fill: '#e6ebf1', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  const x2 = trifft ? 300 : 250; // so weit reichen die Zähne links
  for (let i = 0; i < 4; i++) {
    s.append(el('rect', { x: 100, y: 48 + i * 50, width: x2 - 100, height: 22, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    if (trifft || i < 4) s.append(el('rect', { x: 304, y: (trifft ? 48 : 73) + i * 50, width: 236, height: 22, fill: '#e6ebf1', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    if (trifft) s.append(el('circle', { cx: 302, cy: 59 + i * 50, r: 9, fill: 'none', stroke: C.F, 'stroke-width': 3.5 }));
    else line(s, 254, 59 + i * 50, 296, 59 + i * 50, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  }
  txt(s, 60, 26, o.links ?? 'Rad im Block', { 'font-size': FS, 'font-weight': 600 });
  txt(s, 580, 26, o.rechts ?? 'Gegenrad', { 'font-size': FS, 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, 320, 286, trifft ? 'Zahn trifft auf Zahn' : 'Zahn trifft in die Lücke', { 'font-size': FS, 'font-weight': 600, 'text-anchor': 'middle', fill: trifft ? C.F : C.L });
  return s;
};
/** Zahnrad von der Seite mit geraden oder schrägen Zähnen und der Kraft am Zahn. */
export const zahnkraft = (schraeg: boolean): Bild => () => {
  const s = blatt(270, 'Kraft am geraden oder schrägen Zahn'), x = 110, y = 30, b = 220, h = 200, dx = schraeg ? 70 : 0;
  s.append(el('rect', { x, y, width: b, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  for (let yy = y + 20; yy < y + h; yy += 20) { const q = Math.min(dx, yy - y); line(s, x, yy, x + (dx ? (b * q) / dx : b), yy - q, { stroke: C.STAHLRAND, 'stroke-width': 1.6 }); }
  mittellinie(s, 80, 130, 360, 130);
  const cx = 220, cy = 160, L = 100;
  const pf = (x2: number, y2: number, wd: number) => line(s, cx, cy, x2, y2, { stroke: C.F, 'stroke-width': wd, 'marker-end': ref(s, 'F') });
  if (schraeg) {
    const a = (L * dx) / b;
    line(s, cx + a, cy + 0, cx + a, cy + L, { stroke: C.F, 'stroke-dasharray': '5 4' }); line(s, cx, cy + L, cx + a, cy + L, { stroke: C.F, 'stroke-dasharray': '5 4' });
    pf(cx + a, cy + L, 2.2); pf(cx, cy + L, 3.2); pf(cx + a, cy, 4.5);
    txt(s, 372, 166, 'Axialkraft', { 'font-size': FS, fill: C.F, 'font-weight': 600 }); line(s, 368, 160, cx + a + 6, cy, { stroke: C.F });
  } else pf(cx, cy + L, 3.2);
  txt(s, 372, 252, 'Umfangskraft', { 'font-size': FS, fill: C.F, 'font-weight': 600 }); line(s, 368, 246, cx + 4, 238, { stroke: C.F });
  txt(s, 372, 60, schraeg ? 'schräge Zähne' : 'gerade Zähne', { 'font-size': FS, 'font-weight': 600 });
  return s;
};
