// Bausteine für die Bild-Erklärungen «Oberflächenbeschaffenheit»: Rillen, Balken, Ra-Reihe, Wellen, Zerspanen, Messwerte.
// Symbole immer aus bilder.ts (ISO 1302, Normen-Auszug S. 87–92). Eigene Motive.
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';
import { hinweislinie } from '../../../core/draw/gps';
import { dazu, type Bild } from '../../../core/schritte';
import type { Ask, ChoiceAsk } from '../../../core/types';
import { fmt } from '../../../core/zahl';
import { achse, bild, kante, kreis, linie, wort, zahl, type S } from '../bemassung/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import { RA_STUFEN, abstand, symbol, type SymOpt } from './bilder';

/** Richtige Antworten einer Aufgabe im Wortlaut (nur Auswahlfragen, sonst ''). */
export const aufgabe = (id: string) => AUFGABEN.find((t) => t.id === id)!;
export const antworten = (id: string, p: unknown): string[] =>
  (aufgabe(id).asks(p) as Ask[]).map((a) => ((a as ChoiceAsk).opts ? `<b>${(a as ChoiceAsk).opts[(a as ChoiceAsk).a]}</b>` : ''));

/** Untergruppe mit eigenem Nullpunkt (Pfeilspitzen funktionieren weiter). */
export const gruppe = (s: S, x: number, y: number, z: (g: S) => void) => {
  const g = el('g', { transform: `translate(${x},${y})`, 'data-mid': s.getAttribute('data-mid')! }) as unknown as S;
  s.append(g);
  z(g);
};
/** Symbol mit Strich passend zur Textlänge. */
export const sym = (s: S, x: number, y: number, ra: string, o: SymOpt = {}) => {
  const k = o.k ?? 4.4, fs = o.fs ?? 19;
  symbol(s, x, y, { art: 'spanend', k, fs, ra, w: (abstand(ra).length * fs * 0.54) / k + 1.6, ...o });
};
export const klammer = (s: S, x: number, y: number, h: number, auf: boolean) =>
  s.append(el('path', { d: `M${x},${y - h} q${auf ? -14 : 14},${h / 2} 0,${h}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
export const hinweis = (s: S, px: number, py: number, kx: number, ky: number, bx: number) => hinweislinie(s, [[bx, ky], [kx, ky], [px, py]]);
export const orange = (s: S, x1: number, y1: number, x2: number, y2: number, w = 2.6) => linie(s, x1, y1, x2, y2, w, { stroke: C.V, 'marker-end': ref(s, 'V') });
export const mittig = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => wort(s, x, y, t, { 'text-anchor': 'middle', ...o });

/** Welle oder Bolzen in der Ansicht: Umriss, an jedem Absatz eine breite Volllinie, Mittellinie. X = Absätze, R = Radien. */
export const absaetze = (s: S, y: number, X: number[], R: number[]) => {
  const o: string[] = [], u: string[] = [];
  R.forEach((r, i) => { o.push(`${X[i]},${y - r}`, `${X[i + 1]},${y - r}`); u.unshift(`${X[i + 1]},${y + r}`, `${X[i]},${y + r}`); });
  kante(s, `M${[...o, ...u].join(' L')} Z`);
  for (let i = 1; i < R.length; i++) { const r = Math.max(R[i - 1], R[i]); linie(s, X[i], y - r, X[i], y + r, 2.6); }
  achse(s, X[0] - 16, y, X[R.length] + 16, y);
};

// ---------- Fertigung ----------
/** Fräser trägt eine Schicht ab (Feld 304 × 160). */
export const fraesen = (s: S) => {
  s.append(el('rect', { x: 150, y: 76, width: 134, height: 22, fill: '#f8d9c4', stroke: C.V, 'stroke-width': 1.2, 'stroke-dasharray': '6 4' }));
  kante(s, 'M20,98 H284 V150 H20 Z');
  s.append(el('circle', { cx: 150, cy: 58, r: 40, fill: '#e3e6ea', stroke: C.INK, 'stroke-width': 2 }));
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.3; linie(s, 150 + 14 * Math.cos(a), 58 + 14 * Math.sin(a), 150 + 40 * Math.cos(a + 0.35), 58 + 40 * Math.sin(a + 0.35), 1.4); }
  for (const [x, y] of [[92, 84], [74, 70], [84, 52]]) s.append(el('path', { d: `M${x},${y} q8,-12 16,-2`, fill: 'none', stroke: C.V, 'stroke-width': 2.4 }));
  wort(s, 20, 60, 'Späne', { fill: C.V });
};
/** Zwei Walzen drücken das Blech dünner. */
export const walzen = (s: S) => {
  kante(s, 'M10,68 H126 L150,78 H290 V98 H150 L126,108 H10 Z');
  for (const y of [44, 132]) s.append(el('circle', { cx: 150, cy: y, r: 34, fill: '#e3e6ea', stroke: C.INK, 'stroke-width': 2 }));
  wort(s, 200, 60, 'drückt nur', { fill: C.GRAU });
};
export const frei = (s: S) => ['giessen', 'walzen', 'fräsen'].forEach((t, i) => {
  s.append(el('rect', { x: 40, y: 14 + i * 46, width: 200, height: 36, rx: 6, fill: '#eef2f7', stroke: '#c9ced6' }));
  mittig(s, 140, 39 + i * 46, t, { fill: C.INK });
});
/** Grosses Symbol links, Bild der Fertigung rechts. */
export const symbolUnd = (o: SymOpt, z: (s: S) => void, h = 180): Bild => bild(h, 'Oberflächensymbol und Bedeutung', (s) => { symbol(s, 110, 145, { k: 9, fs: 28, ...o }); gruppe(s, 300, 8, z); });

// ---------- Rillen ----------
export type Muster = 'waag' | 'senk' | 'X' | 'M' | 'C' | 'R';
/** Fläche von oben mit Rillen (orange), Mitte (cx, cy). C und R auf runder Fläche. */
export const rillen = (s: S, cx: number, cy: number, m: Muster, b = 170, h = 110) => {
  const L = (x1: number, y1: number, x2: number, y2: number) => linie(s, x1, y1, x2, y2, 1.5, { stroke: C.V });
  const x0 = cx - b / 2, y0 = cy - h / 2, x1 = x0 + b, y1 = y0 + h;
  if (m === 'C' || m === 'R') {
    const r = h / 2;
    s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
    if (m === 'C') for (let q = 8; q < r - 4; q += 8) s.append(el('circle', { cx, cy, r: q, fill: 'none', stroke: C.V, 'stroke-width': 1.5 }));
    else for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12; L(cx + 10 * Math.cos(a), cy + 10 * Math.sin(a), cx + (r - 5) * Math.cos(a), cy + (r - 5) * Math.sin(a)); }
    return;
  }
  s.append(el('rect', { x: x0, y: y0, width: b, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
  if (m === 'waag') for (let y = y0 + 11; y < y1 - 4; y += 11) L(x0 + 5, y, x1 - 5, y);
  if (m === 'senk') for (let x = x0 + 11; x < x1 - 4; x += 11) L(x, y0 + 5, x, y1 - 5);
  if (m === 'X') {
    const xa = x0 + 5, xb = x1 - 5, ya = y0 + 5, yb = y1 - 5;
    for (let c = xa - (yb - ya) + 8; c < xb; c += 18) {
      const u = Math.max(0, xa - c), v = Math.min(yb - ya, xb - c);
      if (v - u < 6) continue;
      L(c + u, ya + u, c + v, ya + v); L(c + u, yb - u, c + v, yb - v);
    }
  }
  if (m === 'M') for (let i = 0; i < 40; i++) {
    const px = x0 + 14 + ((i * 47) % (b - 28)), py = y0 + 14 + ((i * 29) % (h - 28)), a = i * 1.3;
    s.append(el('path', { d: `M${(px - 9 * Math.cos(a)).toFixed(1)},${(py - 9 * Math.sin(a)).toFixed(1)} q${(6 * Math.sin(a)).toFixed(1)},${(-6 * Math.cos(a)).toFixed(1)} ${(18 * Math.cos(a)).toFixed(1)},${(18 * Math.sin(a)).toFixed(1)}`, fill: 'none', stroke: C.V, 'stroke-width': 1.4 }));
  }
};
export const symbolRillen = (z: string, m: Muster, t: string): Bild => bild(190, `Rillenrichtung ${z}`, (s) => {
  symbol(s, 110, 140, { art: 'spanend', rille: z, lang: false, k: 9, fs: 32 });
  rillen(s, 330, 90, m, 190, 140);
  t.split('|').forEach((q, i) => wort(s, 440, 84 + i * 24, q, { fill: C.V }));
});

// ---------- Zahlen ----------
/** Balken mit Werten. mittel: orange Linie auf Höhe des Mittelwerts. hervor: Balken gelb. */
export const balken = (w: number[], n: (i: number) => string, o: { mittel?: number; mt?: string; hervor?: number[]; ein?: string; txt?: (v: number) => string; unbekannt?: number } = {}): Bild => bild(250, 'Einzelwerte als Balken', (s) => {
  const g = Math.max(...w, o.mittel ?? 0), y = 210, k = 150 / g;
  w.forEach((v, i) => {
    const x = 40 + i * 98, h = v * k, u = o.unbekannt === i;
    s.append(el('rect', { x, y: y - h, width: 62, height: h, fill: u ? '#fff' : o.hervor?.includes(i) ? '#ffe98a' : '#cfe0f2', stroke: o.hervor?.includes(i) ? '#e0b400' : C.L, 'stroke-width': 1.8, ...(u ? { 'stroke-dasharray': '6 4' } : {}) }));
    mittig(s, x + 31, y - 12, u ? '?' : (o.txt ?? ((q: number) => fmt(q)))(v), { fill: C.L, 'font-weight': 600, 'font-size': 20 });
    mittig(s, x + 31, y + 26, n(i));
  });
  linie(s, 24, y, 520, y, 1.6);
  if (o.mittel !== undefined) {
    linie(s, 24, y - o.mittel * k, 530, y - o.mittel * k, 2.6, { stroke: C.V, 'stroke-dasharray': '10 5' });
    wort(s, 536, y - o.mittel * k + 6, o.mt ?? fmt(o.mittel), { fill: C.V, 'font-weight': 700, 'font-size': 19 });
  }
  wort(s, 536, 40, o.ein ?? 'in µm');
});

/** Ra-Stufen als Reihe: links fein, rechts grob. von/bis: blauer Balken. ziel: orange Linie. */
export const raReihe = (von: number, bis: number, t: string, ziel?: number, zt = ''): Bild => bild(190, 'Ra-Werte von fein bis grob', (s) => {
  const dx = 50, X = (r: number) => 46 + RA_STUFEN.indexOf(r) * dx;
  linie(s, 30, 100, 612, 100, 1.4);
  RA_STUFEN.forEach((r, i) => { linie(s, X(r), 93, X(r), 107, 1.4); mittig(s, X(r), i % 2 ? 150 : 128, String(r).replace('.', ','), { fill: C.INK }); });
  s.append(el('rect', { x: X(von), y: 78, width: Math.max(X(bis) - X(von), 6), height: 18, fill: C.L, rx: 2 }));
  mittig(s, Math.min(Math.max((X(von) + X(bis)) / 2, 90), 540), 68, t, { fill: C.L, 'font-weight': 600 });
  wort(s, 30, 24, '← fein, teuer'); wort(s, 612, 24, 'grob, billig →', { 'text-anchor': 'end' });
  wort(s, 30, 180, 'Ra in µm');
  if (ziel !== undefined) { linie(s, X(ziel), 40, X(ziel), 112, 3, { stroke: C.V }); mittig(s, X(ziel), 180, zt, { fill: C.V, 'font-weight': 600 }); }
});

/** Messwerte als Punkte um die Grenzlinie. k von n liegen darüber (orange). */
export const punkte = (n: number, k: number, gt: string, o: { max?: boolean } = {}): Bild => bild(210, 'Messwerte und Grenzwert', (s) => {
  const st = 500 / n;
  linie(s, 30, 90, 540, 90, 2.4, { stroke: C.INK });
  wort(s, 546, 96, gt, { fill: C.INK, 'font-weight': 600, 'font-size': 18 });
  for (let i = 0; i < n; i++) {
    // Ausreisser gleichmässig verteilt, Lage fest (kein Zufall)
    const ueber = Array.from({ length: k }, (_, j) => Math.floor(((j + 0.5) * n) / k)).includes(i);
    const x = 40 + (i + 0.5) * st, y = ueber ? 64 - ((i * 7) % 18) : 112 + ((i * 23) % 56);
    s.append(el('circle', { cx: x, cy: y, r: 6.5, fill: ueber ? C.V : C.L }));
    if (ueber && o.max) s.append(el('circle', { cx: x, cy: y, r: 13, fill: 'none', stroke: '#d32f2f', 'stroke-width': 3 }));
  }
  wort(s, 30, 26, `${k} darüber`, { fill: C.V, 'font-weight': 600 }); wort(s, 30, 200, `${n - k} darunter`, { fill: C.L, 'font-weight': 600 });
});
/** Anteil als Streifen 0 bis 40 % mit der Marke 16 %. */
export const anteil = (a: number): Bild => bild(150, 'Anteil im Vergleich mit 16 %', (s) => {
  const X = (v: number) => 40 + v * 13.5, gut = a <= 16 + 1e-9;
  s.append(el('rect', { x: 40, y: 60, width: 540, height: 34, fill: '#f4f6f9', stroke: '#c9ced6' }), el('rect', { x: 40, y: 60, width: X(a) - 40, height: 34, fill: gut ? C.M : C.V }));
  linie(s, X(16), 44, X(16), 108, 3);
  mittig(s, X(16), 34, 'Grenze 16 %', { fill: C.INK, 'font-weight': 600 });
  mittig(s, Math.max(X(a), 90), 132, `Anteil ${fmt(a, 1)} %`, { fill: gut ? C.M : C.V, 'font-weight': 700, 'font-size': 20 });
});

/** Zackenlinie (Profil) von x0 bis x1 auf der Höhe y, halbe Höhe a, Teilung t. */
export const zacken = (x0: number, x1: number, y: number, a: number, t: number) => {
  let d = `M${x0},${y}`;
  for (let x = x0; x < x1 - 1; x += t) d += ` L${x + t / 4},${y - a} L${x + (3 * t) / 4},${y + a} L${x + t},${y}`;
  return d;
};
/** Kurve aus einer Funktion. */
export const kurve = (s: S, y: number, f: (x: number) => number, farbe: string = C.INK, x0 = 130, x1 = 610) => {
  let d = '';
  for (let x = x0; x <= x1; x += 2) d += `${d ? ' L' : 'M'}${x},${(y - f(x)).toFixed(1)}`;
  s.append(el('path', { d, fill: 'none', stroke: farbe, 'stroke-width': 2 }));
};
/** Block von der Seite mit Profil oben. */
export const profilBlock = (s: S, x0: number, x1: number, y: number, a: number, t: number, yu: number) =>
  s.append(el('path', { d: `${zacken(x0, x1, y, a, t)} V${yu} H${x0} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));

export { C, achse, bild, blatt, dazu, el, kante, kreis, linie, ref, txt, wort, zahl };
export type { Bild, S };
