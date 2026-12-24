// Bauteilbilder für die GPS-Werkstatt. Eigene Zeichnungen.
// Koordinaten in Rastereinheiten (1 E = 4 px), damit die Teile aus dem alten Trainer gleich bleiben.
// Orange = toleriertes Element (nur als Lernhilfe, nicht Teil der Norm).
import { C, blatt, el, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, indikatorBreite, tedMass } from '../../../core/draw/gps';
import type { GtZeile } from '../../../core/gps';

const E = 4;
const pt = (p: number[][]) => p.map(([x, y]) => `${x * E},${y * E}`).join(' ');
export const MARK = C.V;
/** Heller Hof um gedrehte Masszahlen: unterbricht die Mittellinie. Keine Linie darf eine Masszahl kreuzen (NA S. 60). */
const HOF = { 'paint-order': 'stroke', stroke: '#eef2f7', 'stroke-width': 5, 'stroke-linejoin': 'round' };

export class Zeichnung {
  s: SVGSVGElement;
  /** Beim Lesen soll nichts verraten werden: dann keine orange Markierung. */
  ohneMarke = false;
  constructor(hoehe: number, titel: string) {
    this.s = blatt(hoehe * E, titel);
  }
  /** Umriss eines Teils (Ansicht) */
  teil(p: number[][]) {
    this.s.append(el('polygon', { points: pt(p), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  }
  /**
   * Drehteil (Welle) in der Ansicht: Umriss plus Körperkante an jedem Absatz.
   * Die Schulter ist eine ebene Ringfläche. In der Ansicht ist sie eine breite Volllinie
   * über den ganzen grösseren Durchmesser, nicht nur ein Stück am Umriss.
   */
  welle(p: number[][]) {
    this.teil(p);
    const xs = p.map(([x]) => x);
    const xMin = Math.min(...xs), xMax = Math.max(...xs);
    for (const x of new Set(xs)) {
      if (x === xMin || x === xMax) continue;
      const ys = p.filter(([px]) => px === x).map(([, y]) => y);
      this.linie(x, Math.min(...ys), x, Math.max(...ys));
    }
  }
  /** Schnittfläche (schraffiert) */
  schnitt(p: number[][]) {
    this.s.append(el('polygon', { points: pt(p), fill: ref(this.s, 'hat'), stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  }
  linie(x1: number, y1: number, x2: number, y2: number, w = 2.4) {
    this.s.append(el('line', { x1: x1 * E, y1: y1 * E, x2: x2 * E, y2: y2 * E, stroke: C.INK, 'stroke-width': w }));
  }
  kreis(cx: number, cy: number, r: number) {
    this.s.append(el('circle', { cx: cx * E, cy: cy * E, r: r * E, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  }
  /** Gedrehte Masszahlen wieder zuoberst legen, wenn eine Achse erst nach dem Mass gezeichnet wird. */
  private zahlenVorne() {
    this.s.querySelectorAll('text[data-mass]').forEach((t) => this.s.append(t));
  }
  mitte(x1: number, y1: number, x2: number, y2: number) {
    this.s.append(el('line', { x1: x1 * E, y1: y1 * E, x2: x2 * E, y2: y2 * E, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(E * Math.hypot(x2 - x1, y2 - y1)) }));
    this.zahlenVorne();
  }
  /** Toleriertes Element hervorheben: Fläche (Linie) oder Achse/Mittelebene (strichpunktiert). */
  markiere(x1: number, y1: number, x2: number, y2: number, achse = false) {
    if (this.ohneMarke) return;
    this.s.append(
      el('line', {
        x1: x1 * E, y1: y1 * E, x2: x2 * E, y2: y2 * E, stroke: MARK, 'stroke-width': achse ? 2.6 : 6, 'stroke-opacity': achse ? 1 : 0.75,
        'stroke-linecap': 'round', ...(achse ? { 'stroke-dasharray': strichpunkt(E * Math.hypot(x2 - x1, y2 - y1), { d: 2 }) } : {}),
      }),
    );
    this.zahlenVorne();
  }
  /** Masslinie mit zwei Pfeilen. Text mittig daneben (senkrecht gedreht, wenn die Linie senkrecht ist). */
  mass(x1: number, y1: number, x2: number, y2: number, t: string, o: { dx?: number; dy?: number } = {}) {
    this.s.append(el('line', { x1: x1 * E, y1: y1 * E, x2: x2 * E, y2: y2 * E, stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(this.s, 'D'), 'marker-end': ref(this.s, 'D') }));
    const mx = ((x1 + x2) / 2) * E + (o.dx ?? 0), my = ((y1 + y2) / 2) * E + (o.dy ?? 0);
    if (x1 === x2) txt(this.s, mx - 6, my, t, { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, ...HOF, 'data-mass': '1', transform: `rotate(-90 ${mx - 6} ${my})` });
    else txt(this.s, mx, my - 6, t, { 'text-anchor': 'middle', 'font-size': 17, fill: C.L });
  }
  /** Bogen um (cx, cy) mit Radius r von Winkel a1 bis a2 (Grad, mathematisch, y nach oben). */
  bogen(cx: number, cy: number, r: number, a1: number, a2: number) {
    const p = (a: number) => [(cx + r * Math.cos((a * Math.PI) / 180)) * E, (cy - r * Math.sin((a * Math.PI) / 180)) * E].join(' ');
    this.s.append(el('path', { d: `M${p(a1)} A${r * E} ${r * E} 0 0 0 ${p(a2)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  }
  /** Dünne Linie mit Masspfeil am Anfang (z. B. Durchmesser einer Bohrung in der Draufsicht). */
  pfeilLinie(pts: number[][]) {
    this.s.append(el('polyline', { points: pt(pts), fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(this.s, 'D') }));
  }
  /** Masshilfslinie (dünn) */
  hilf(x1: number, y1: number, x2: number, y2: number) {
    this.linie(x1, y1, x2, y2, 1);
  }
  /** Bezugsbuchstaben umbenennen (Baukasten: A → C usw.) */
  umbenennen: Record<string, string> = {};
  bezug(x: number, y: number, b: string, dir: 'up' | 'down' | 'left' | 'right', len = 18) {
    bezug(this.s, x * E, y * E, this.umbenennen[b] ?? b, dir, len);
  }
  ted(cx: number, cy: number, t: string) {
    tedMass(this.s, cx * E, cy * E, t);
  }
  /** Grauer Hinweis. `gross`: wichtige Angabe (z. B. Uhranzeige), am Handy gut lesbar. */
  notiz(x: number, y: number, t: string, gross = false) {
    txt(this.s, x * E, y * E, t, gross ? { 'font-size': 22, fill: C.INK } : { 'font-size': 17, fill: C.GRAU });
  }
  /**
   * Toleranzindikator bei (fx, fy) und Hinweislinien. Jede Hinweislinie ist eine Punktliste.
   * Der erste Punkt bekommt die Höhe der ersten Rahmenzeile; liegt er links vom Rahmen, startet die Linie links.
   */
  rahmen(fx: number, fy: number, zeilen: GtZeile[], linien: number[][][] = [], farbe: string = C.INK) {
    const w = indikatorBreite(zeilen);
    const x = fx * E, y = fy * E, ym = y + 15;
    for (const l of linien) {
      const p = l.map(([a, b]) => [a * E, b * E] as [number, number]);
      p[0][1] = ym;
      const start: [number, number] = p[0][0] <= x ? [x, ym] : [x + w, ym];
      hinweislinie(this.s, [start, ...p], farbe);
    }
    indikator(this.s, x, y, zeilen, farbe);
  }
  /** Leerer Rahmen (gestrichelt, mit ?) als Platzhalter, bis Elias ihn ausfüllt. */
  rahmenLeer(fx: number, fy: number, zeilen: GtZeile[]) {
    const w = indikatorBreite(zeilen), hh = zeilen.length * 30;
    this.s.append(el('rect', { x: fx * E, y: fy * E, width: w, height: hh, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.3, 'stroke-dasharray': '5 3' }));
    txt(this.s, fx * E + w / 2, fy * E + hh / 2 + 6, '?', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  }
  /** Messtisch (Granitplatte) von x0 bis x1, Oberkante y. */
  messtisch(x0: number, x1: number, y: number, t = 'Messtisch') {
    this.s.append(el('rect', { x: x0 * E, y: y * E, width: (x1 - x0) * E, height: 7 * E, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(this.s, ((x0 + x1) / 2) * E, (y + 5) * E, t, { 'text-anchor': 'middle', 'font-size': 16.8, fill: C.GRAU });
  }
  /** Prisma (V-Block) unter einer Welle: Seitenansicht als Block, Welle liegt oben auf. */
  prisma(x0: number, x1: number, yOben: number, yTisch: number) {
    this.s.append(el('polygon', { points: pt([[x0, yOben], [x1, yOben], [x1 + 2, yTisch], [x0 - 2, yTisch]]), fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(this.s, ((x0 + x1) / 2) * E, ((yOben + yTisch) / 2 + 1.2) * E, 'Prisma', { 'text-anchor': 'middle', 'font-size': 16.8, fill: C.INK });
  }
  /**
   * Messuhr mit Stativ. Taster berührt (x, y) von oben. 1 Umdrehung = 1 mm, Teilung 0,01 mm.
   * wert = Anzeige in mm (Zeiger), fuss = Höhe des Tisches, staenderX = Lage des Stativs (neben dem Teil).
   */
  messuhr(x: number, y: number, wert: number, fuss: number, staenderX: number, farbe: string = C.M) {
    const cx = x * E, cy = (y - 17) * E, r = 8 * E;
    this.stativ(cx, cy - r - 6, staenderX, fuss);
    // Taster
    this.s.append(el('line', { x1: cx, y1: cy + r, x2: cx, y2: y * E - 3, stroke: C.INK, 'stroke-width': 2.4 }));
    this.s.append(el('circle', { cx, cy: y * E - 3, r: 3, fill: C.INK }));
    this.zifferblatt(cx, cy, wert, farbe);
  }
  /**
   * Messuhr liegend: Der Taster berührt (x, y) waagrecht von rechts (für senkrechte Flächen, z. B. Rechtwinkligkeit).
   * Das Stativ steht rechts bei staenderX auf dem Tisch (Höhe fuss).
   */
  messuhrSeite(x: number, y: number, wert: number, fuss: number, staenderX: number, farbe: string = C.M) {
    const cx = (x + 17) * E, cy = y * E, r = 8 * E;
    this.stativ(cx, cy - r - 6, staenderX, fuss);
    this.s.append(el('line', { x1: cx - r, y1: cy, x2: x * E + 3, y2: cy, stroke: C.INK, 'stroke-width': 2.4 }));
    this.s.append(el('circle', { cx: x * E + 3, cy, r: 3, fill: C.INK }));
    this.zifferblatt(cx, cy, wert, farbe);
  }
  /** Stativ: vom Halter (hx, hy) nach oben, zur Säule bei staenderX und hinunter auf den Tisch. */
  private stativ(hx: number, hy: number, staenderX: number, fuss: number) {
    const sx = staenderX * E;
    this.s.append(el('polyline', { points: `${hx},${hy} ${hx},${hy - 8} ${sx},${hy - 8} ${sx},${fuss * E}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    this.s.append(el('rect', { x: sx - 14, y: fuss * E - 8, width: 28, height: 8, fill: C.GRAU }));
  }
  /** Zifferblatt mit 50 Teilstrichen. Der Zeiger zeigt die Hundertstel von `wert` (Minus = gegen den Uhrzeigersinn). */
  private zifferblatt(cx: number, cy: number, wert: number, farbe: string) {
    const r = 8 * E;
    this.s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    for (let i = 0; i < 50; i++) {
      const a = (i / 50) * 2 * Math.PI, l = i % 5 === 0 ? 7 : 3.5;
      this.s.append(el('line', { x1: cx + Math.sin(a) * (r - 2), y1: cy - Math.cos(a) * (r - 2), x2: cx + Math.sin(a) * (r - 2 - l), y2: cy - Math.cos(a) * (r - 2 - l), stroke: C.INK, 'stroke-width': i % 5 === 0 ? 1.3 : 0.7 }));
    }
    // 1 Umdrehung = 1 mm: der Zeiger zeigt Hundertstel
    const h = Math.round(wert * 100);
    const a = (((h % 100) + 100) % 100) / 100 * 2 * Math.PI;
    // Die 0 steht neben dem obersten Strich, immer auf der Seite ohne Zeiger
    txt(this.s, cx + (Math.sin(a) > 0 ? -12 : 12), cy - r + 25, '0', { 'text-anchor': 'middle', 'font-size': 16.6, fill: C.INK });
    this.s.append(el('line', { x1: cx, y1: cy, x2: cx + Math.sin(a) * (r - 8), y2: cy - Math.cos(a) * (r - 8), stroke: farbe, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
    this.s.append(el('circle', { cx, cy, r: 3, fill: farbe }));
  }
  /** Weg der Messuhr: gestrichelte Linie mit Pfeil am Ende, Text am Anfang. */
  weg(x1: number, y1: number, x2: number, y2: number, t = '') {
    this.s.append(el('line', { x1: x1 * E, y1: y1 * E, x2: x2 * E, y2: y2 * E, stroke: C.GRAU, 'stroke-width': 1.4, 'stroke-dasharray': '6 4', 'marker-end': ref(this.s, 'D') }));
    if (t) txt(this.s, x1 * E, y1 * E - 7, t, { 'font-size': 16.8, fill: C.GRAU });
  }
  /** Nummer einer Messstelle (Kreis mit Zahl) */
  stelle(x: number, y: number, n: number | string) {
    this.s.append(el('circle', { cx: x * E, cy: y * E, r: 11, fill: '#fff', stroke: C.L, 'stroke-width': 1.4 }));
    txt(this.s, x * E, y * E + 6, String(n), { 'text-anchor': 'middle', 'font-size': 17, fill: C.L });
  }
  /** Rahmen direkt unter einer Masszahl (für Bohrungsachsen). */
  rahmenUnter(fx: number, fy: number, zeilen: GtZeile[]) {
    indikator(this.s, fx * E, fy * E, zeilen);
  }
}
