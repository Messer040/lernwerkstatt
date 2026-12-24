// Bilder für «Messen und Prüfen» (Paket P11, FK S. 13–42). Eigene Zeichnungen, keine Buchbilder.
// Geräte im Stil «Blueprint» (docs/STIL_BLUEPRINT.md), Rechenbilder im weissen Stil (Längen blau).
import { BP, bpBlatt, e, hilfslinie, mass, metall, titel } from '../../../core/draw/blueprint';
import { C, blatt, el, line, massH, mittellinie, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { NONIUS_L } from './rechnen';

type S = SVGSVGElement;
const DUNKEL = '#16181c';

/**
 * Messschieber, Ausschnitt mit Hauptteilung (mm) und Nonius (FK S. 26: 1/20 = 39 mm in 20 Teile, 1/50 = 49 mm in 50 Teile).
 * Die Striche stehen massstäblich. `deckt`: gelbe Marke unter dem Strich, der sich deckt.
 * cm: Hauptteilung mit cm-Zahlen (1, 2, 3 …) wie FK S. 26, Bild 2. Standard sind mm-Zahlen.
 */
export function messschieber(o: { wert: number; teile: 20 | 50; deckt?: boolean; cm?: boolean }): S {
  const n = o.teile, L = NONIUS_L[n], now = 1 / n;
  const W = Math.floor(o.wert + 1e-9);
  const kStrich = Math.round((o.wert - W) / now);
  const start = W - 4, ende = W + L + 4;
  const k = 600 / (ende - start); // px pro mm
  const X = (mm: number) => 20 + (mm - start) * k;
  const s = bpBlatt(280, `Messschieber mit 1/${n}-Nonius`);
  const yK = 122; // Kante zwischen Schiene und Schieber
  titel(s, 320, 32, o.cm ? `Hauptteilung mit cm-Zahlen · Nonius 1/${n}` : `Hauptteilung in mm · Nonius 1/${n}`, { 'font-size': 20, roh: 1 });
  // Schiene mit Hauptteilung
  metall(s, 12, 46, 616, yK - 46, 'silber', { rx: 2 });
  for (let m = Math.ceil(start); m <= Math.floor(ende); m++) {
    const x = X(m);
    if (x < 16 || x > 624) continue;
    const h = m % 10 === 0 ? 24 : m % 5 === 0 ? 17 : 10;
    s.append(e('line', { x1: x, y1: yK, x2: x, y2: yK - h, stroke: DUNKEL, 'stroke-width': m % 5 === 0 ? 1.6 : 1.2 }));
    if (m % 10 === 0) titel(s, x, yK - 30, String(o.cm ? m / 10 : m), { fill: DUNKEL, 'font-size': 21, roh: 1 });
  }
  // Schieber mit Nonius (etwas dunkler)
  const xa = Math.max(14, X(o.wert) - 22), xb = Math.min(626, X(o.wert + L) + 22);
  metall(s, xa, yK + 1, xb - xa, 64, 'silber', { rx: 2 });
  s.append(e('rect', { x: xa, y: yK + 1, width: xb - xa, height: 64, fill: '#0b1830', opacity: 0.12 }));
  s.append(e('line', { x1: 12, y1: yK, x2: 628, y2: yK, stroke: '#0b1830', 'stroke-width': 1.2 }));
  const proZahl = n / 10; // Striche je Ziffer (eine Ziffer = 0,1 mm)
  for (let i = 0; i <= n; i++) {
    const x = X(o.wert + (i * L) / n);
    const lang = i % proZahl === 0;
    s.append(e('line', { x1: x, y1: yK, x2: x, y2: yK + (lang ? 20 : 11), stroke: DUNKEL, 'stroke-width': lang ? 1.6 : 1.2 }));
    if (lang) titel(s, x, yK + 44, String(i / proZahl), { fill: DUNKEL, 'font-size': 21, roh: 1 });
  }
  if (o.deckt !== false) {
    const x = X(o.wert + (kStrich * L) / n);
    s.append(e('path', { d: `M${x},${yK + 70} l-10,16 l20,0 z`, fill: BP.STRAHL_GELB }));
    titel(s, 320, yK + 118, 'Hier decken sich zwei Striche', { 'font-size': 19, fill: BP.STRAHL_GELB });
  }
  return s;
}

/**
 * Endmasskombination: angesprengter Stapel (nicht massstäblich), rechts der 46-teilige Satz (FK S. 25, Tab. 3).
 * werte: Beschriftung je Endmass (z. B. «?» oder «1,004»), von unten nach oben.
 */
export function endmassKombi(o: { ziel: string; werte: string[] }): S {
  const s = bpBlatt(330, 'Endmasskombination');
  const yU = 298, x = 112, w = 150;
  const hs = o.werte.map((_, i) => (i === 0 ? 70 : i === 1 && o.werte.length > 3 ? 46 : 36));
  const tot = hs.reduce((a, b) => a + b, 0);
  const sk = Math.min(1, 230 / tot);
  let y = yU;
  o.werte.forEach((t, i) => {
    const h = hs[i] * sk;
    y -= h;
    metall(s, x, y + 1, w, h - 2, 'silber', { rx: 1 });
    titel(s, x + w / 2, y + h / 2 + 7, t, { fill: DUNKEL, 'font-size': 20, roh: 1 });
  });
  metall(s, 30, yU, 260, 14, 'platte');
  hilfslinie(s, 44, y, x - 4, y);
  mass(s, 52, y, 52, yU, '', { farbe: BP.L });
  titel(s, 30, y - 14, o.ziel, { 'font-size': 21, fill: BP.L, roh: 1, 'text-anchor': 'start' });
  // Satz mit 5 Reihen
  const zeilen = [['1,001 … 1,009', '0,001'], ['1,01 … 1,09', '0,01'], ['1,1 … 1,9', '0,1'], ['1 … 9', '1'], ['10 … 100', '10']];
  titel(s, 318, 50, 'Endmasssatz', { 'font-size': 19, 'text-anchor': 'start' });
  titel(s, 318, 80, 'mm', { 'font-size': 18, 'text-anchor': 'start', fill: BP.TEXT2, roh: 1 });
  titel(s, 626, 80, 'Stufe', { 'font-size': 18, 'text-anchor': 'end', fill: BP.TEXT2 });
  zeilen.forEach(([a, b], i) => {
    titel(s, 318, 116 + i * 38, a, { 'font-size': 20, 'text-anchor': 'start', roh: 1 });
    titel(s, 626, 116 + i * 38, b, { 'font-size': 20, 'text-anchor': 'end', roh: 1 });
  });
  return s;
}

/**
 * Fühlhebelmessgerät mit schräg gestelltem Taster. α = Anstellwinkel zur Prüffläche (FK S. 32, Bild 2).
 */
export function fuehlhebel(o: { alpha: number; anzeige: string }): S {
  const s = blatt(330, 'Fühlhebel mit Anstellwinkel');
  const yF = 262, lHebel = 230, xP = 250;
  const a = (o.alpha * Math.PI) / 180;
  const yP = yF - 8 - lHebel * Math.sin(a);
  const xT = xP + lHebel * Math.cos(a), yT = yF - 8;
  // Werkstück
  s.append(el('rect', { x: 40, y: yF, width: 560, height: 46, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  txt(s, 56, yF + 31, 'Prüffläche', { 'font-size': 19 });
  // Gehäuse mit Skala
  s.append(el('rect', { x: xP - 190, y: yP - 34, width: 176, height: 68, rx: 12, fill: '#e8edf3', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: xP - 102, cy: yP, r: 26, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  line(s, xP - 102, yP, xP - 88, yP - 18, { 'stroke-width': 2 });
  line(s, xP - 14, yP, xP, yP, { 'stroke-width': 6, stroke: C.GRAU });
  txt(s, xP - 102, yP + 60, `Anzeige ${o.anzeige}`, { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 600 });
  // parallel zur Prüffläche (gestrichelt) und Taster
  line(s, xP, yP, xP + 280, yP, { 'stroke-dasharray': '8 5', stroke: C.GRAU });
  line(s, xP, yP, xT, yT, { 'stroke-width': 5, stroke: '#7a828c', 'stroke-linecap': 'round' });
  s.append(el('circle', { cx: xT, cy: yT, r: 8, fill: '#c41f2c' }));
  s.append(el('circle', { cx: xP, cy: yP, r: 6, fill: C.INK }));
  // Winkelbogen
  const r = 84;
  s.append(el('path', { d: `M${xP + r},${yP} A${r},${r} 0 0 1 ${xP + r * Math.cos(a)},${yP + r * Math.sin(a)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  const am = a / 2;
  txt(s, xP + (r + 12) * Math.cos(am), yP + (r + 12) * Math.sin(am) + 7, `α = ${o.alpha}°`, { 'font-size': 20, 'font-weight': 600 });
  txt(s, xP + 280, yP - 10, 'parallel zur Prüffläche', { 'font-size': 18, 'text-anchor': 'end', fill: C.GRAU });
  return s;
}

/**
 * Toleranz mit Messunsicherheit (FK S. 21, Bild 2): sicherer Bereich in der Mitte, unsichere Bänder ±U um jede Grenze.
 * Alle Werte in mm. x: Messwert (nur im Lösungsbild).
 */
export function unsicherBand(o: { gu: number; go: number; U: number; x?: number }): S {
  const s = blatt(320, 'Toleranz und Messunsicherheit');
  const T = o.go - o.gu;
  const rand = Math.max(2.4 * o.U, 0.35 * T);
  const von = o.gu - rand, bis = o.go + rand;
  const X = (v: number) => 30 + ((v - von) / (bis - von)) * 580;
  const y = 150, h = 46;
  // Toleranzfeld
  s.append(el('rect', { x: X(o.gu), y: y - h / 2, width: X(o.go) - X(o.gu), height: h, fill: C.STAHL, opacity: 0.7 }));
  // unsichere Bänder
  for (const g of [o.gu, o.go]) {
    s.append(el('rect', { x: X(g - o.U), y: y - h / 2 - 8, width: X(g + o.U) - X(g - o.U), height: h + 16, fill: ref(s, 'hat'), opacity: 0.75 }));
    line(s, X(g), 76, X(g), 226, { 'stroke-width': 2 });
  }
  line(s, 20, y, 620, y, { stroke: C.GRAU });
  txt(s, (X(o.gu + o.U) + X(o.go - o.U)) / 2, y - 36, 'sicher gut', { 'font-size': 19, 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, X(o.gu), 38, 'Mindestmass', { 'font-size': 19, 'text-anchor': 'middle' });
  txt(s, X(o.go), 38, 'Höchstmass', { 'font-size': 19, 'text-anchor': 'middle' });
  txt(s, X(o.gu), 64, fmt(o.gu, 3), { 'font-size': 19, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  txt(s, X(o.go), 64, fmt(o.go, 3), { 'font-size': 19, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  txt(s, 320, 308, `schraffiert: unsicher (Grenze ± U, U = ${fmt(o.U * 1000, 0)} µm)`, { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  if (o.x !== undefined) {
    const xm = X(o.x);
    line(s, xm, 122, xm, 236, { stroke: C.L, 'stroke-width': 3 });
    s.append(el('path', { d: `M${xm},${236} l-8,14 l16,0 z`, fill: C.L }));
    txt(s, Math.min(530, Math.max(110, xm)), 274, `Messwert ${fmt(o.x, 3)}`, { 'font-size': 19, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  }
  return s;
}

/**
 * Platte mit zwei Bohrungen auf dem Messtisch eines KMG. Gerätekoordinaten X, Y (grau), Werkstückkoordinaten x, y (schwarz).
 * X0, Y0: Lage der Werkstückecke im Gerätekoordinatensystem. b: Bohrungsmitten im Werkstückkoordinatensystem. Alles in mm.
 */
export function kmgPlatte(o: { X0: number; Y0: number; b: [number, number][]; l?: boolean }): S {
  const s = blatt(340, 'Werkstück auf dem Koordinatenmessgerät');
  const k = 1.45, x0 = 54, y0 = 296;
  const X = (v: number) => x0 + v * k, Y = (v: number) => y0 - v * k;
  // Gerätekoordinatensystem
  line(s, x0, y0, 600, y0, { stroke: C.GRAU, 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, 30, { stroke: C.GRAU, 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
  txt(s, 604, y0 + 24, 'X', { 'font-size': 20, fill: C.GRAU, 'text-anchor': 'end', 'font-weight': 600 });
  txt(s, x0 - 12, 46, 'Y', { 'font-size': 20, fill: C.GRAU, 'text-anchor': 'end', 'font-weight': 600 });
  txt(s, x0 + 4, y0 + 30, 'Gerätenullpunkt', { 'font-size': 18, fill: C.GRAU });
  // Platte 160 × 100
  const px = X(o.X0), py = Y(o.Y0);
  s.append(el('rect', { x: px, y: py - 100 * k, width: 160 * k, height: 100 * k, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  // Werkstückkoordinaten
  line(s, px, py, px + 60, py, { 'stroke-width': 2.5, 'marker-end': ref(s, 'D') });
  line(s, px, py, px, py - 60, { 'stroke-width': 2.5, 'marker-end': ref(s, 'D') });
  txt(s, px + 60, py + 20, 'x', { 'font-size': 20, 'font-weight': 700, 'font-style': 'italic' });
  txt(s, px + 8, py - 62, 'y', { 'font-size': 20, 'font-weight': 700, 'font-style': 'italic' });
  // Lage des Werkstücks im Gerätekoordinatensystem
  line(s, x0, py, px, py, { 'stroke-dasharray': '6 4', stroke: C.L, 'stroke-width': 1.5 });
  line(s, px, y0, px, py, { 'stroke-dasharray': '6 4', stroke: C.L, 'stroke-width': 1.5 });
  txt(s, (x0 + px) / 2, py - 8, 'X₀', { 'font-size': 20, fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, px - 8, (y0 + py) / 2 + 7, 'Y₀', { 'font-size': 20, fill: C.L, 'text-anchor': 'end', 'font-weight': 600 });
  // Bohrungen
  o.b.forEach(([bx, by], i) => {
    const cx = X(o.X0 + bx), cy = Y(o.Y0 + by), r = 9 * k;
    s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    line(s, cx - r - 6, cy, cx + r + 6, cy, { 'stroke-dasharray': strichpunkt(2 * r + 12) });
    line(s, cx, cy - r - 6, cx, cy + r + 6, { 'stroke-dasharray': strichpunkt(2 * r + 12) });
    // Name neben der Bohrung: nicht auf der Verbindungslinie, nicht über den Plattenrand
    const zweite = o.b[1 - i], unten = !!zweite && zweite[1] > by && cy + r + 20 < py - 22, links = cx + r + 34 > px + 160 * k;
    txt(s, links ? cx - r - 4 : cx + r + 4, unten ? cy + r + 14 : zweite && zweite[1] > by ? cy + r + 2 : cy - r + 2, `B${i + 1}`, { 'font-size': 20, 'font-weight': 700, 'text-anchor': links ? 'end' : 'start' });
  });
  if (o.l && o.b.length > 1) {
    const [a, b] = o.b;
    line(s, X(o.X0 + a[0]), Y(o.Y0 + a[1]), X(o.X0 + b[0]), Y(o.Y0 + b[1]), { stroke: C.L, 'stroke-width': 2.5 });
  }
  return s;
}

/** Zwei gleiche Bohrungen: grösster Abstand L_max, Achsabstand a, Steg s (weisser Stil, Längen blau). Annahme a ≥ 3 · d. */
export function bohrungsAbstand(o: { d: number; a: number }): S {
  const s = blatt(320, 'Achsabstand zweier Bohrungen');
  const k = 380 / (o.a + o.d), r = (o.d / 2) * k;
  const x1 = 320 - (o.a / 2) * k, x2 = 320 + (o.a / 2) * k, y = 150;
  s.append(el('rect', { x: x1 - r - 50, y: y - r - 30, width: x2 - x1 + 2 * r + 100, height: 2 * r + 60, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  for (const x of [x1, x2]) {
    s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    line(s, x - r - 8, y, x + r + 8, y, { 'stroke-dasharray': strichpunkt(2 * r + 16) });
    line(s, x, y - r - 8, x, y + r + 10, { 'stroke-dasharray': strichpunkt(2 * r + 18) });
  }
  massH(s, x1 - r, x2 + r, y - r - 64, 'L_max', y);
  massH(s, x1 - r, x1 + r, y - r - 26, '⌀d', y);
  massH(s, x1 + r, x2 - r, y + r + 50, 's = ?', y);
  massH(s, x1, x2, y + r + 92, 'a = ?', y + r + 12);
  return s;
}

/**
 * Zwei induktive Messtaster in Summenschaltung (FK S. 36): A von oben, B von unten.
 * Beide zeigen Plus, wenn ihr Messbolzen hineingeht.
 */
export function summenTaster(o: { A: string; B: string }): S {
  const s = bpBlatt(340, 'Dicke messen mit zwei Messtastern');
  const cx = 240;
  metall(s, 60, 150, 360, 38, 'platte');
  titel(s, 70, 140, 'Platte', { 'font-size': 19, 'text-anchor': 'start' });
  // Taster A oben
  metall(s, cx - 22, 30, 44, 80, 'silber');
  metall(s, cx - 6, 108, 12, 36, 'silber');
  s.append(e('circle', { cx, cy: 144, r: 7, fill: '#c41f2c' }));
  // Taster B unten
  metall(s, cx - 22, 230, 44, 80, 'silber');
  metall(s, cx - 6, 194, 12, 38, 'silber');
  s.append(e('circle', { cx, cy: 194, r: 7, fill: '#c41f2c' }));
  titel(s, cx + 40, 60, 'Taster A', { 'font-size': 20, 'text-anchor': 'start' });
  titel(s, cx + 40, 92, o.A, { 'font-size': 22, 'text-anchor': 'start', roh: 1, fill: BP.L });
  titel(s, cx + 40, 262, 'Taster B', { 'font-size': 20, 'text-anchor': 'start' });
  titel(s, cx + 40, 294, o.B, { 'font-size': 22, 'text-anchor': 'start', roh: 1, fill: BP.L });
  titel(s, 450, 166, '+ = Bolzen', { 'font-size': 19, 'text-anchor': 'start', roh: 1, fill: BP.TEXT2 });
  titel(s, 450, 192, 'geht hinein', { 'font-size': 19, 'text-anchor': 'start', roh: 1, fill: BP.TEXT2 });
  return s;
}

/**
 * Manometer mit Bogenskala (270°), Klassenzeichen und Zeiger. Eigenes Motiv im Stil Blueprint.
 * Referenz für Skala und Klassenzeichen: K0687 (Mehrbereichs-Messgerät), K0539 (Plattenfeder-Manometer).
 */
export function manometer(o: { ende: number; klasse: string; wert?: number; einheit?: string; titelText?: string }): S {
  const s = bpBlatt(360, o.titelText ?? 'Manometer');
  const cx = 320, cy = 192, R = 132;
  titel(s, cx, 34, o.titelText ?? 'Manometer', { 'font-size': 20 });
  s.append(e('circle', { cx, cy, r: R + 14, fill: 'none', stroke: '#c9ccd2', 'stroke-width': 12 }));
  s.append(e('circle', { cx, cy, r: R + 4, fill: '#f6f7f9', stroke: '#7d8088', 'stroke-width': 2 }));
  const E = o.ende;
  const gross = E <= 6 ? 1 : E <= 10 ? 1 : E <= 16 ? 2 : E <= 40 ? 5 : 10;
  const klein = gross / (gross === 1 || gross === 10 ? 5 : gross === 2 ? 4 : 5);
  const ang = (v: number) => ((225 - (270 * v) / E) * Math.PI) / 180;
  const P = (v: number, r: number) => [cx + r * Math.cos(ang(v)), cy - r * Math.sin(ang(v))];
  for (let i = 0; i <= Math.round(E / klein); i++) {
    const v = i * klein;
    const g = Math.abs(v / gross - Math.round(v / gross)) < 1e-9;
    const [x1, y1] = P(v, R - (g ? 20 : 11));
    const [x2, y2] = P(v, R - 2);
    s.append(e('line', { x1, y1, x2, y2, stroke: DUNKEL, 'stroke-width': g ? 2.4 : 1.2 }));
    if (g) {
      const [tx, ty] = P(v, R - 38);
      const t = e('text', { x: tx, y: ty + 7, 'text-anchor': 'middle', 'font-size': 20, fill: DUNKEL, 'font-family': 'sans-serif', 'font-weight': 600 });
      t.textContent = fmt(v, 0);
      s.append(t);
    }
  }
  const t1 = e('text', { x: cx, y: cy + 52, 'text-anchor': 'middle', 'font-size': 22, fill: DUNKEL, 'font-family': 'sans-serif', 'font-weight': 700 });
  t1.textContent = o.einheit ?? 'bar';
  const t2 = e('text', { x: cx, y: cy + 84, 'text-anchor': 'middle', 'font-size': 19, fill: '#1d5a9e', 'font-family': 'sans-serif', 'font-weight': 700 });
  t2.textContent = `Kl. ${o.klasse}`;
  s.append(t1, t2);
  if (o.wert !== undefined) {
    const [px, py] = P(o.wert, R - 16);
    s.append(e('line', { x1: cx, y1: cy, x2: px, y2: py, stroke: '#c2185b', 'stroke-width': 4, 'stroke-linecap': 'round' }));
  }
  s.append(e('circle', { cx, cy, r: 9, fill: '#3a3d44' }));
  return s;
}

/**
 * Absatzwelle mit zwei Teillängen und Gesamtlänge (Kettenmass). Rechenbild im weissen Stil (Längen blau).
 */
export function absatzKette(o: { a: string; b: string; L: string }): S {
  const s = blatt(300, 'Absatzwelle: Teillängen und Gesamtlänge');
  const x0 = 110, xa = 330, xe = 530, yM = 150;
  s.append(el('rect', { x: x0, y: yM - 55, width: xa - x0, height: 110, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: xa, y: yM - 35, width: xe - xa, height: 70, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, x0 - 25, yM, xe + 25, yM);
  massH(s, x0, xa, 245, o.a, yM + 55);
  massH(s, xa, xe, 245, o.b, yM + 35);
  massH(s, x0, xe, 55, o.L, yM - 55, yM - 35);
  return s;
}
