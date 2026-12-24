// Bilder zum Kapitel «Konstruktionsmethodik» (TopDesign Kap. 13, 12.12.2026). Eigene Zeichnungen im weissen Stil.
// Schrift mindestens 18 Einheiten (Handy 390 px ≥ 11 px). Farben: Phasen und Bewertung blau/grün/orange, Werte orange.
import { C, blatt, el, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const FS = 18;
const mitte: A = { 'text-anchor': 'middle' };
const R = (s: S, x: number, y: number, w: number, h: number, o: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2, rx: 6, ...o }));
const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 2, ...o }));
const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
/** Pfeil mit Spitze (eigene Spitze, Farbe frei). */
function pfeil(s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.INK, w = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), k = 12;
  L(s, x1, y1, x2 - Math.cos(a) * k * 0.8, y2 - Math.sin(a) * k * 0.8, { stroke: farbe, 'stroke-width': w });
  const p = [[x2, y2], [x2 - k * Math.cos(a - 0.4), y2 - k * Math.sin(a - 0.4)], [x2 - k * Math.cos(a + 0.4), y2 - k * Math.sin(a + 0.4)]];
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: farbe }));
}

// ---------- Konstruktionsprozess: 4 Phasen ----------
export const PHASEN = ['Planen', 'Konzipieren', 'Entwerfen', 'Ausarbeiten'];
const PHASE_FARBE = ['#dbe7f5', '#e3f1e6', '#fdebd8', '#ece4f6'];
export const PHASE_INHALT = [
  ['Funktionsbeschreibung', 'Pflichtenheft', 'Zeitplan, Kostenplan'],
  ['Lösungssuche intuitiv', 'Lösungssuche systematisch', 'Entscheidungsfindung'],
  ['funktionelle Lösungen', 'massstäbliche Entwürfe', 'S-Diagramm'],
  ['Detailzeichnungen', 'Zusammenstellung', 'Dokumentation'],
];
/** Treppe mit den vier Phasen. frage = Phase mit «?» statt Namen, mark = Phase orange umrandet. */
export function phasen(o: { frage?: number; mark?: number; inhalt?: boolean } = {}): S {
  const inhalt = o.inhalt ?? true;
  const h = inhalt ? 112 : 64;
  const s = blatt(40 + 4 * (h + 14), 'Konstruktionsprozess in 4 Phasen');
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * 44, y = 20 + i * (h + 14), w = 470;
    R(s, x, y, w, h, { fill: PHASE_FARBE[i], stroke: o.mark === i ? C.V : C.INK, 'stroke-width': o.mark === i ? 4 : 2 });
    T(s, x + 14, y + 30, `Phase ${i + 1} – ${o.frage === i ? '?' : PHASEN[i]}`, { 'font-weight': 700, 'font-size': 20, fill: o.frage === i ? C.V : C.INK });
    if (inhalt) PHASE_INHALT[i].forEach((z, j) => T(s, x + 30, y + 56 + j * 22, `• ${o.frage === i ? '…' : z}`));
    if (i < 3) {
      s.append(el('polyline', { points: `${x + w},${y + h / 2} ${x + w + 26},${y + h / 2} ${x + w + 26},${y + h + 2}`, fill: 'none', stroke: C.L, 'stroke-width': 3 }));
      pfeil(s, x + w + 26, y + h, x + w + 26, y + h + 14, C.L, 3);
    }
  }
  return s;
}

// ---------- IPERKA ----------
export const IPERKA = ['Informieren', 'Planen', 'Entscheiden', 'Realisieren', 'Kontrollieren', 'Auswerten'];
/** Sechs Schritte im Kreis. frage = Schritt mit «?». */
export function iperka(frage?: number): S {
  const s = blatt(400, 'IPERKA-Kreis');
  const cx = 320, cy = 200, rx = 210, ry = 140;
  s.append(el('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
    s.append(el('ellipse', { cx: x, cy: y, rx: 92, ry: 30, fill: i === frage ? '#fdebd8' : '#e3f1e6', stroke: i === frage ? C.V : C.M, 'stroke-width': 2.5 }));
    T(s, x, y + 7, i === frage ? `${IPERKA[i][0]} = ?` : IPERKA[i], { ...mitte, 'font-weight': 700, fill: i === frage ? C.V : C.INK });
    const b = a + Math.PI / 3 * 0.5;
    const x2 = cx + rx * Math.cos(b), y2 = cy + ry * Math.sin(b);
    pfeil(s, x2 - 8 * Math.sin(b), y2 - 2, x2 + 10 * -Math.sin(b), y2 + 10 * Math.cos(b), C.M, 2.5);
  }
  T(s, cx, cy - 4, 'Auftrag', { ...mitte, 'font-size': 22, 'font-weight': 700, fill: C.L });
  T(s, cx, cy + 22, '→ nächster Auftrag mit mehr Erfahrung', { ...mitte, fill: C.GRAU });
  return s;
}

// ---------- Pflichtenheft ----------
export const PH_PUNKTE = ['Kosten', 'Termine', 'Funktionen', 'Qualität', 'Markt', 'Fertigung', 'Umwelt'];
/** Pflichtenheft mit den 7 Punkten als Strahlen. frage = Punkt als «?». */
export function pflichtenheft(frage?: number): S {
  const s = blatt(400, 'Pflichtenheft');
  const cx = 320, cy = 205;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i * 2 * Math.PI) / 7 + 0.25;
    const x1 = cx + 110 * Math.cos(a), y1 = cy + 70 * Math.sin(a);
    const x2 = cx + 205 * Math.cos(a), y2 = cy + 150 * Math.sin(a);
    L(s, x1, y1, x2, y2, { 'stroke-width': 4, stroke: i === frage ? C.V : C.L });
    const tx = cx + 245 * Math.cos(a), ty = cy + 172 * Math.sin(a) + 6;
    const anker = Math.abs(Math.cos(a)) < 0.3 ? 'middle' : Math.cos(a) < 0 ? 'end' : 'start';
    T(s, tx + (anker === 'end' ? 30 : anker === 'start' ? -30 : 0), ty, i === frage ? '?' : PH_PUNKTE[i], { 'text-anchor': anker, 'font-weight': 700, 'font-size': 20, fill: i === frage ? C.V : C.INK });
  }
  R(s, cx - 95, cy - 55, 190, 110, { fill: '#dbe7f5', rx: 4 });
  L(s, cx, cy - 55, cx, cy + 55, { stroke: C.STAHLRAND });
  const titel = { ...mitte, 'font-size': 22, 'font-weight': 700, fill: C.L, 'paint-order': 'stroke', stroke: '#dbe7f5', 'stroke-width': 8, 'stroke-linejoin': 'round' }; // Falz hinter dem Titel unterbrochen
  T(s, cx, cy - 8, 'Pflicht-', titel);
  T(s, cx, cy + 20, 'heft', titel);
  return s;
}

// ---------- Zeitplan (Balkendiagramm) ----------
export interface Balken { name: string; soll: [number, number]; ist?: [number, number] }
/** Balkendiagramm in Arbeitstagen. Sollzeit blau, Istzeit orange (wie Legende TopDesign). */
export function zeitplan(rows: Balken[], tage: number, o: { titel?: string; frage?: number } = {}): S {
  const x0 = 175, dx = Math.min(30, (620 - x0) / tage), rh = 46;
  const s = blatt(90 + rows.length * rh + 50, 'Zeitplan als Balkendiagramm');
  T(s, 20, 30, o.titel ?? 'Zeitplan (Arbeitstage)', { 'font-weight': 700 });
  for (let d = 0; d <= tage; d++) {
    const x = x0 + d * dx;
    L(s, x, 50, x, 60 + rows.length * rh, { stroke: d % 5 === 0 ? C.INK : '#c9d1da', 'stroke-width': d % 5 === 0 ? 1.5 : 1 });
    if (d < tage && (dx >= 24 || d % 5 === 0)) T(s, x + dx / 2, 50, String(d + 1), { ...mitte, 'font-size': 18, fill: C.GRAU });
  }
  rows.forEach((r, i) => {
    const y = 60 + i * rh;
    L(s, 20, y + rh, x0 + tage * dx, y + rh, { stroke: '#c9d1da', 'stroke-width': 1 });
    T(s, 20, y + 29, r.name);
    const [a, b] = r.soll;
    s.append(el('rect', { x: x0 + (a - 1) * dx, y: y + 6, width: (b - a + 1) * dx, height: r.ist ? 16 : 30, fill: '#a9c4e8', stroke: C.L, 'stroke-width': 1.5 }));
    if (r.ist) {
      const [c, e] = r.ist;
      s.append(el('rect', { x: x0 + (c - 1) * dx, y: y + 24, width: (e - c + 1) * dx, height: 16, fill: '#f6b88f', stroke: C.V, 'stroke-width': 1.5 }));
    }
    if (o.frage === i) T(s, x0 + Math.max(b, r.ist?.[1] ?? 0) * dx + 8, y + 32, '?', { 'font-size': 22, 'font-weight': 700, fill: C.V });
  });
  const yl = 60 + rows.length * rh + 30;
  s.append(el('rect', { x: 20, y: yl - 15, width: 30, height: 18, fill: '#a9c4e8', stroke: C.L }));
  T(s, 58, yl, 'Sollzeit');
  if (rows.some((r) => r.ist)) {
    s.append(el('rect', { x: 170, y: yl - 15, width: 30, height: 18, fill: '#f6b88f', stroke: C.V }));
    T(s, 208, yl, 'Istzeit');
  }
  return s;
}

// ---------- Morphologischer Kasten ----------
/** Matrix: Zeilen = Teilfunktionen, Spalten = Lösungen. weg = gewählte Spalte je Zeile (Linie), frage = Zeile mit «?». */
export function morphKasten(fkt: string[], loes: string[][], o: { weg?: number[]; frage?: number; leer?: boolean } = {}): S {
  const nMax = Math.max(...loes.map((z) => z.length));
  const x0 = 150, cw = Math.min(120, (630 - x0) / nMax), rh = 56;
  const s = blatt(70 + fkt.length * rh + 10, 'Morphologischer Kasten');
  T(s, 10, 32, 'Teilfunktionen', { 'font-weight': 700 });
  T(s, x0 + 8, 32, 'Lösungsmöglichkeiten', { 'font-weight': 700 });
  L(s, 10, 45, x0 + nMax * cw, 45);
  L(s, x0, 14, x0, 55 + fkt.length * rh);
  const mittel: [number, number][] = [], worte: Element[] = [];
  fkt.forEach((f, i) => {
    const y = 50 + i * rh;
    const w = f.split(' ');
    const z1 = w.length > 1 ? w.slice(0, Math.ceil(w.length / 2)).join(' ') : f, z2 = w.length > 1 ? w.slice(Math.ceil(w.length / 2)).join(' ') : '';
    T(s, 10, y + (z2 ? 24 : 34), z1); if (z2) T(s, 10, y + 46, z2);
    L(s, 10, y + rh, x0 + nMax * cw, y + rh, { stroke: '#9aa6b2', 'stroke-width': 1 });
    loes[i].forEach((t, j) => {
      const x = x0 + j * cw;
      if (j) L(s, x, y, x, y + rh, { stroke: '#9aa6b2', 'stroke-width': 1 });
      const gew = o.weg?.[i] === j;
      if (gew) s.append(el('rect', { x: x + 3, y: y + 4, width: cw - 6, height: rh - 8, rx: 8, fill: '#fdebd8', stroke: C.V, 'stroke-width': 2 }));
      if (gew) mittel.push([x + cw / 2, y + rh / 2]);
      const zeig = o.frage === i && o.leer ? '' : t;
      const vorher = s.children.length, ws = zeig.split(' ');
      const fs = ws.length === 1 && t.length > 12 ? 17.5 : 18; // «Druckspeicher» braucht Luft zu den Spaltenlinien
      if (ws.length > 1 && zeig.length * fs * 0.52 > cw - 8) {
        T(s, x + cw / 2, y + 24, ws.slice(0, Math.ceil(ws.length / 2)).join(' '), { ...mitte, 'font-size': fs });
        T(s, x + cw / 2, y + 46, ws.slice(Math.ceil(ws.length / 2)).join(' '), { ...mitte, 'font-size': fs });
      } else T(s, x + cw / 2, y + 35, zeig, { ...mitte, 'font-size': fs });
      if (gew) worte.push(...Array.from(s.children).slice(vorher));
    });
    if (o.frage === i) T(s, o.leer ? x0 + cw / 2 : x0 - 14, y + 36, '?', { ...mitte, 'font-size': 24, 'font-weight': 700, fill: C.V });
  });
  if (mittel.length > 1) s.append(el('polyline', { points: mittel.map((p) => p.join(',')).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '8 5' }));
  // Wörter der gewählten Felder über die Linie legen, mit Rand in der Feldfarbe
  worte.forEach((t) => { t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', '#fdebd8'); t.setAttribute('stroke-width', '7'); t.setAttribute('stroke-linejoin', 'round'); s.append(t); });
  return s;
}

// ---------- Black-Box ----------
export interface BB { titel: string; ein: string[]; aus: string[]; rand: string[] }
/** Black-Box mit Input links, Output rechts, Randbedingungen (Umwelt) unten. frage = Text, der als «?» erscheint. */
export function blackBox(b: BB, frage?: string): S {
  const s = blatt(400, 'Black-Box-Analyse');
  const zeig = (t: string) => (t === frage ? '?' : t);
  const fb = (t: string) => (t === frage ? C.V : C.INK);
  T(s, 320, 32, b.titel, { ...mitte, 'font-weight': 700, fill: C.L, 'font-size': 20 });
  T(s, 20, 62, 'Input', { 'font-weight': 700, fill: C.V });
  T(s, 620, 62, 'Output', { 'font-weight': 700, fill: C.V, 'text-anchor': 'end' });
  s.append(el('rect', { x: 250, y: 75, width: 140, height: 140, fill: '#111', rx: 6 }));
  T(s, 320, 140, 'Black-', { ...mitte, fill: '#fff', 'font-size': 26 });
  T(s, 320, 172, 'Box', { ...mitte, fill: '#fff', 'font-size': 26 });
  b.ein.forEach((t, i) => {
    const y = 100 + i * (100 / Math.max(1, b.ein.length - 1 || 1));
    const yy = b.ein.length === 1 ? 145 : 95 + i * (100 / (b.ein.length - 1));
    T(s, 20, yy - 10, zeig(t), { fill: fb(t) });
    pfeil(s, 150, yy, 245, yy, C.V, 5);
    void y;
  });
  b.aus.forEach((t, i) => {
    const yy = b.aus.length === 1 ? 145 : 110 + i * (70 / (b.aus.length - 1));
    pfeil(s, 395, yy, 490, yy, C.L, 5);
    T(s, 620, yy - 10, zeig(t), { 'text-anchor': 'end', fill: fb(t) });
  });
  b.rand.forEach((t, i) => {
    const x = b.rand.length === 1 ? 320 : 170 + i * (300 / (b.rand.length - 1));
    pfeil(s, x, 330, x, 222, C.M, 4);
    T(s, x, 360, zeig(t), { ...mitte, fill: fb(t) });
  });
  // Bei einer Vorgabe steht der Pfeil in der Mitte: Wort daneben
  if (b.rand.length === 1) T(s, 336, 285, 'Randbedingungen (Umwelt)', { fill: C.GRAU });
  else T(s, 320, 250, 'Randbedingungen (Umwelt)', { ...mitte, fill: C.GRAU, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round' });
  return s;
}

// ---------- S-Diagramm ----------
export interface Punkt { x: number; y: number; name: string }
/** Stärken-Diagramm: x technisch, y wirtschaftlich, Grenze 0,7, Felder 1–4. */
export function sDiagramm(pkt: Punkt[], o: { felder?: boolean; grenze?: number; frei?: [number, number, number, number][] } = {}): S {
  const g = o.grenze ?? 0.7;
  const s = blatt(500, 'S-Diagramm (Stärken-Diagramm)');
  const X = (v: number) => 110 + v * 380, Y = (v: number) => 440 - v * 380;
  s.append(el('rect', { x: X(0), y: Y(1), width: 380, height: 380, fill: '#f4f6f8' }));
  s.append(el('rect', { x: X(g), y: Y(1), width: X(1) - X(g), height: Y(g) - Y(1), fill: '#e3f1e6' }));
  for (let i = 1; i <= 10; i++) {
    L(s, X(i / 10), Y(0), X(i / 10), Y(1), { stroke: '#d4dae0', 'stroke-width': 1 });
    L(s, X(0), Y(i / 10), X(1), Y(i / 10), { stroke: '#d4dae0', 'stroke-width': 1 });
  }
  L(s, X(0), Y(0), X(1), Y(1), { stroke: C.GRAU, 'stroke-width': 1.5 });
  L(s, X(g), Y(0), X(g), Y(1), { stroke: C.INK, 'stroke-width': 3, 'stroke-dasharray': '3 6', 'stroke-linecap': 'round' });
  L(s, X(0), Y(g), X(1), Y(g), { stroke: C.INK, 'stroke-width': 3, 'stroke-dasharray': '3 6', 'stroke-linecap': 'round' });
  pfeil(s, X(0), Y(0), X(1) + 30, Y(0), C.INK, 2);
  pfeil(s, X(0), Y(0), X(0), Y(1) - 30, C.INK, 2);
  for (const v of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    T(s, X(v), Y(0) + 24, v === 0 ? '0' : String(v).replace('.', ','), { ...mitte });
    if (v) T(s, X(0) - 10, Y(v) + 6, String(v).replace('.', ','), { 'text-anchor': 'end' });
  }
  T(s, X(1) + 34, Y(0) + 6, 'x');
  T(s, X(0) - 12, Y(1) - 18, 'y', { 'text-anchor': 'end' });
  T(s, X(0.5), 492, 'technische Wertigkeit x →', { ...mitte, fill: C.L, 'font-weight': 700 });
  const yl = el('text', { x: 0, y: 0, 'font-size': FS, fill: C.L, 'font-weight': 700, transform: `translate(32 ${Y(0.5)}) rotate(-90)`, 'text-anchor': 'middle' });
  yl.textContent = 'wirtschaftliche Wertigkeit y →';
  s.append(yl);
  // Namen und Feldnummern so setzen, dass sich nichts deckt (Punkte liegen bei Zufallswerten überall)
  type Box = [number, number, number, number];
  const deckt = (a: Box, b: Box) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const summe = (a: Box, bs: Box[]) => bs.reduce((q, b) => q + deckt(a, b), 0);
  const um = (x: number, y: number, r: number): Box => [x - r, y - r, x + r, y + r];
  const punkte = pkt.map((p) => um(X(p.x), Y(p.y), 10));
  const linien: Box[] = [[X(g) - 2, Y(1), X(g) + 2, Y(0)], [X(0), Y(g) - 2, X(1), Y(g) + 2]];
  const namen: Box[] = [], frei: Box[] = (o.frei ?? []).map(([a, b, c, d]) => [X(a) - 7, Y(d) - 7, X(c) + 7, Y(b) + 7]); // frei = Bereiche für Pfeile
  const orte = pkt.map((p) => {
    const w = 11 * p.name.length, x = X(p.x), y = Y(p.y), rechts: [number, number, string] = [x + 12, y - 10, 'start'], links: [number, number, string] = [x - 12, y - 10, 'end'];
    const wahl = [...(p.x > 0.75 ? [links, rechts] : [rechts, links]), [x + 12, y + 24, 'start'], [x - 12, y + 24, 'end'], [x, y - 16, 'middle'], [x, y + 30, 'middle']] as [number, number, string][];
    const box = ([tx, ty, an]: [number, number, string]): Box => { const l = an === 'end' ? tx - w : an === 'middle' ? tx - w / 2 : tx; return [l, ty - 15, l + w, ty + 4]; };
    const kosten = (q: [number, number, string]) => { const b = box(q); return 5 * summe(b, [...punkte, ...namen, ...frei]) + 0.5 * summe(b, linien) + (b[0] < X(0) + 4 || b[2] > X(1) + 30 || b[3] > Y(0) - 4 || b[1] < Y(1) - 24 ? 5000 : 0); };
    const best = wahl.reduce((m, q) => (kosten(q) < kosten(m) ? q : m));
    namen.push(box(best));
    return best;
  });
  if (o.felder ?? true) {
    const felder: Box[] = [[X(g), Y(1), X(1), Y(g)], [X(g), Y(g), X(1), Y(0)], [X(0), Y(1), X(g), Y(g)], [X(0), Y(g), X(g), Y(0)]];
    const start: [number, number][] = [[X((1 + g) / 2), Y(0.93)], [X((1 + g) / 2), Y(0.12)], [X(0.12), Y(0.93)], [X(0.12), Y(0.12)]];
    felder.forEach(([x1, y1, x2, y2], i) => {
      const wahl: [number, number][] = [start[i], [x1 + 24, y1 + 24], [x2 - 24, y1 + 24], [x1 + 24, y2 - 24], [x2 - 24, y2 - 24], [x1 + 24, (y1 + y2) / 2], [x2 - 24, (y1 + y2) / 2], [(x1 + x2) / 2, y2 - 24]];
      const kosten = ([x, y]: [number, number]) => summe(um(x, y, 18), [...punkte, ...namen, ...frei]);
      const [x, y] = wahl.reduce((m, q) => (kosten(q) < kosten(m) ? q : m));
      s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
      T(s, x, y + 6, String(i + 1), { ...mitte });
    });
  }
  pkt.forEach((p) => s.append(el('circle', { cx: X(p.x), cy: Y(p.y), r: 8, fill: C.V, stroke: '#fff', 'stroke-width': 2 })));
  pkt.forEach((p, i) => T(s, orte[i][0], orte[i][1], p.name, { 'font-weight': 700, fill: C.V, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'text-anchor': orte[i][2] }));
  return s;
}

// ---------- Bewertungstabelle ----------
export interface Zeile { krit: string; g: number; n: number | null }
/** Tabelle Kriterium | g | n | g · n. n = null → «?». summe = Fusszeilen zeigen. */
export function bewertung(titel: string, z: Zeile[], o: { summe?: boolean; produkt?: boolean; kopf?: string[] } = {}): S {
  const rh = 38, top = 70;
  const s = blatt(top + z.length * rh + (o.summe ? 2 * rh : 0) + 16, titel);
  const cx = [10, 380, 460, 540, 630];
  T(s, 10, 28, titel, { 'font-weight': 700, fill: C.L });
  s.append(el('rect', { x: 10, y: 38, width: 620, height: 32, fill: '#dbe7f5' }));
  (o.kopf ?? ['Kriterium', 'g', 'n', 'g · n']).forEach((h, i) => T(s, i ? (cx[i] + cx[i + 1]) / 2 : 18, 61, h, { 'font-weight': 700, ...(i ? mitte : {}) }));
  z.forEach((r, i) => {
    const y = top + i * rh;
    if (i % 2) s.append(el('rect', { x: 10, y, width: 620, height: rh, fill: '#f4f6f8' }));
    T(s, 18, y + 26, r.krit);
    T(s, (cx[1] + cx[2]) / 2, y + 26, r.g ? String(r.g) : '', mitte);
    T(s, (cx[2] + cx[3]) / 2, y + 26, r.n === null ? '?' : String(r.n), { ...mitte, fill: r.n === null ? C.V : C.INK, 'font-weight': r.n === null ? 700 : 400 });
    if (o.produkt) T(s, (cx[3] + cx[4]) / 2, y + 26, r.n === null ? '' : String(r.g * r.n), { ...mitte, fill: C.V });
  });
  const ye = top + z.length * rh;
  L(s, 10, ye, 630, ye);
  if (o.summe) {
    const sg = z.reduce((a, r) => a + r.g, 0), sgn = z.reduce((a, r) => a + r.g * (r.n ?? 0), 0);
    T(s, 18, ye + 26, 'Summe');
    T(s, (cx[1] + cx[2]) / 2, ye + 26, String(sg), { ...mitte, 'font-weight': 700 });
    T(s, (cx[3] + cx[4]) / 2, ye + 26, String(sgn), { ...mitte, 'font-weight': 700, fill: C.V });
    T(s, 18, ye + rh + 26, `Idealwert = 5 · ${sg} = ${5 * sg}`, { fill: C.L });
  }
  for (const x of cx.slice(1, 4)) L(s, x, 38, x, ye, { stroke: '#9aa6b2', 'stroke-width': 1 });
  return s;
}

// ---------- Gestaltvariation (VDI 2222 Blatt 2) ----------
export const GESTALT = ['Form', 'Zahl', 'Lage', 'Abmessung', 'Werkstoff'] as const;
export type Gestalt = (typeof GESTALT)[number];
/** Vorher → nachher. Eigene Motive: Welle mit Nabe, Schrauben, Bohrungen, Flansch, Hebel. */
export function gestalt(art: Gestalt, v: number): S {
  const s = blatt(250, 'Gestaltvariation vorher und nachher');
  T(s, 150, 30, 'vorher', { ...mitte, fill: C.GRAU, 'font-weight': 700 });
  T(s, 490, 30, 'nachher', { ...mitte, fill: C.GRAU, 'font-weight': 700 });
  pfeil(s, 285, 135, 355, 135, C.V, 4);
  const teil = (dx: number, f: (x: number) => void) => f(dx);
  const st = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 };
  const flansch = (x: number, loecher: [number, number][], d = 22) => {
    s.append(el('circle', { cx: x, cy: 135, r: 85, ...st }));
    s.append(el('circle', { cx: x, cy: 135, r: 26, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 }));
    loecher.forEach(([a, r]) => s.append(el('circle', { cx: x + r * Math.cos(a), cy: 135 + r * Math.sin(a), r: d / 2, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 })));
  };
  const ring = (n: number, r = 58, a0 = 0) => [...Array(n).keys()].map((i) => [a0 + (i * 2 * Math.PI) / n, r] as [number, number]);
  if (art === 'Form') {
    if (v % 2) {
      teil(150, (x) => s.append(el('rect', { x: x - 90, y: 95, width: 180, height: 80, ...st })));
      teil(490, (x) => s.append(el('rect', { x: x - 90, y: 95, width: 180, height: 80, rx: 40, ...st })));
    } else {
      teil(150, (x) => s.append(el('rect', { x: x - 70, y: 65, width: 140, height: 140, ...st })));
      teil(490, (x) => s.append(el('polygon', { points: [...Array(6).keys()].map((i) => { const a = i * Math.PI / 3; return `${x + 80 * Math.cos(a)},${135 + 80 * Math.sin(a)}`; }).join(' '), ...st })));
    }
  } else if (art === 'Zahl') {
    flansch(150, ring(v % 2 ? 4 : 3, 58, Math.PI / 4));
    flansch(490, ring(v % 2 ? 6 : 8, 58, Math.PI / 4));
  } else if (art === 'Lage') {
    if (v % 2) { flansch(150, ring(4, 58, 0)); flansch(490, ring(4, 58, Math.PI / 4)); }
    else {
      teil(150, (x) => { s.append(el('rect', { x: x - 100, y: 95, width: 200, height: 80, ...st })); s.append(el('circle', { cx: x - 50, cy: 135, r: 18, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 })); });
      teil(490, (x) => { s.append(el('rect', { x: x - 100, y: 95, width: 200, height: 80, ...st })); s.append(el('circle', { cx: x + 50, cy: 135, r: 18, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 })); });
    }
  } else if (art === 'Abmessung') {
    if (v % 2) { flansch(150, ring(4), 18); flansch(490, ring(4), 34); }
    else {
      teil(150, (x) => s.append(el('rect', { x: x - 110, y: 115, width: 220, height: 40, ...st })));
      teil(490, (x) => s.append(el('rect', { x: x - 110, y: 100, width: 220, height: 70, ...st })));
    }
  } else {
    const mat = v % 2 ? ['S235JR', 'EN AW-6060'] : ['Stahl', 'Kunststoff PA6'];
    teil(150, (x) => s.append(el('rect', { x: x - 90, y: 95, width: 180, height: 80, ...st })));
    teil(490, (x) => s.append(el('rect', { x: x - 90, y: 95, width: 180, height: 80, fill: v % 2 ? '#d9dee4' : '#f3e7b8', stroke: C.INK, 'stroke-width': 2 })));
    T(s, 150, 140, mat[0], { ...mitte, 'font-weight': 700 });
    T(s, 490, 140, mat[1], { ...mitte, 'font-weight': 700 });
  }
  return s;
}

// ---------- Dokumentation ----------
export const DOKU = ['Titelblatt', 'Inhaltsverzeichnis', 'Planungsunterlagen', 'Konzipierungsunterlagen', 'Entwurfsunterlagen', 'Technische Unterlagen', 'Auswertung'];
/** Ordner mit Registern. frage = Register mit «?». */
export function doku(frage?: number, mark?: number): S {
  const s = blatt(60 + DOKU.length * 44, 'Gliederung einer Dokumentation');
  s.append(el('rect', { x: 60, y: 20, width: 380, height: DOKU.length * 44 + 20, fill: '#dbe7f5', stroke: C.STAHLRAND, 'stroke-width': 2, rx: 6 }));
  DOKU.forEach((d, i) => {
    const y = 30 + i * 44;
    s.append(el('rect', { x: 80, y, width: 340, height: 36, fill: i === mark ? '#fdebd8' : '#fff', stroke: i === mark ? C.V : C.INK, 'stroke-width': i === mark ? 3 : 1.5, rx: 4 }));
    s.append(el('rect', { x: 420, y: y + 4, width: 60 + i * 0, height: 28, fill: i === frage ? '#fdebd8' : PHASE_FARBE[i % 4], stroke: i === frage ? C.V : C.INK, 'stroke-width': 1.5, rx: 4 }));
    T(s, 450, y + 25, String(i + 1), { ...mitte, 'font-weight': 700 });
    T(s, 94, y + 25, i === frage ? '?' : d, { fill: i === frage ? C.V : C.INK, 'font-weight': i === frage ? 700 : 400 });
  });
  return s;
}

// ---------- Methode 635 ----------
/** Blatt der Methode 635: Zeilen = Runden (Personen), Spalten = Ideen. */
export function blatt635(personen: number, ideen: number, gefuellt = 2): S {
  const rh = 34, cw = Math.min(150, 520 / ideen);
  const s = blatt(80 + personen * rh + 10, 'Formular der Methode 635');
  T(s, 20, 30, `Formular: ${personen} Zeilen × ${ideen} Ideen`, { 'font-weight': 700, fill: C.L });
  for (let j = 0; j < ideen; j++) T(s, 100 + j * cw + cw / 2, 62, `Idee ${j + 1}`, { ...mitte, 'font-weight': 700 });
  for (let i = 0; i < personen; i++) {
    const y = 72 + i * rh;
    T(s, 20, y + 24, `Runde ${i + 1}`, { 'font-size': 18 });
    for (let j = 0; j < ideen; j++) {
      s.append(el('rect', { x: 100 + j * cw, y, width: cw, height: rh, fill: i < gefuellt ? '#e3f1e6' : '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
      if (i < gefuellt) L(s, 100 + j * cw + 14, y + 20, 100 + j * cw + cw - 20, y + 16, { stroke: C.M, 'stroke-width': 2 });
    }
  }
  void T;
  return s;
}

// ---------- Kärtchen / Brainstorming (Methodenbild) ----------
/** Pinnwand mit Kärtchen: für Brainstorming und Kärtchentechnik. */
export function pinnwand(titel = 'Pinnwand'): S {
  const s = blatt(300, titel);
  s.append(el('rect', { x: 40, y: 20, width: 560, height: 250, fill: '#e9d9b8', stroke: '#8a6d3b', 'stroke-width': 4, rx: 4 }));
  const farben = ['#fff6a8', '#cfe8ff', '#ffd6e0', '#d6f5d6'];
  const ideen = ['Klemme', 'Schraube', 'Magnet', 'Bajonett', 'Klebstoff', 'Schnapp-haken', 'Gewinde', 'Stift'];
  ideen.forEach((t, i) => {
    const x = 70 + (i % 4) * 130, y = 45 + Math.floor(i / 4) * 110 + (i % 2) * 10;
    s.append(el('rect', { x, y, width: 110, height: 80, fill: farben[i % 4], stroke: '#9a8f6a', 'stroke-width': 1, transform: `rotate(${(i % 3) - 1} ${x + 55} ${y + 40})` }));
    s.append(el('circle', { cx: x + 55, cy: y + 10, r: 5, fill: C.F }));
    const w = t.split('-');
    T(s, x + 55, y + (w.length > 1 ? 42 : 50), w[0] + (w.length > 1 ? '-' : ''), mitte);
    if (w[1]) T(s, x + 55, y + 64, w[1], mitte);
  });
  return s;
}
