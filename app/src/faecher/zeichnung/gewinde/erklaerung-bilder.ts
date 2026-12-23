// Bilder nur für die Bild-Erklärungen «Gewinde»: Stellen gelb zeigen, Gewinde Schritt für Schritt aufbauen, Masse am Schnitt.
// Darstellung nach Normen-Auszug S. 82–84 und TB S. 121: Gewindespitzen breit, Gewindegrund schmal, ¾-Kreis offen oben rechts. Eigene Motive.
import { C, el, kraft, mittellinie } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { bild, kante, linie, massAussen, massW, paar, pfeil, schraffur, wort, zahl, type S } from '../bemassung/erklaerung-bilder';

export { bild, kante, linie, massAussen, massW, paar, pfeil, schraffur, wort, zahl, type S };
type Z4 = [number, number, number, number];
const B = 2.4, N = 1, GELB = '#ffd84d', RAND = '#e0b400';
const weich = { fill: 'none', stroke: GELB, 'stroke-width': 11, 'stroke-linecap': 'round', style: 'mix-blend-mode:multiply' };
export const mitte = { fill: C.INK, 'text-anchor': 'middle' } as const;

// ------------------------------------------------------------------ Stellen zeigen
/** Linien gelb hinterlegen. Die schwarze Linie bleibt sichtbar (breit oder schmal). */
export const gelb = (b: Bild, ...l: Z4[]): Bild => dazu(b, (s) => l.forEach(([x1, y1, x2, y2]) => s.append(el('line', { x1, y1, x2, y2, ...weich }))));
/** Kreise gelb hinterlegen, voll oder als ¾-Kreis (offen oben rechts). */
export const gelbKreis = (b: Bild, ...k: [number, number, number, boolean?][]): Bild => dazu(b, (s) => k.forEach(([x, y, r, offen]) => s.append(offen
  ? el('path', { d: bogenPfad(x, y, r), ...weich, 'stroke-linecap': 'butt' }) : el('circle', { cx: x, cy: y, r, ...weich }))));
/** Flächen gelb tönen (Schraffur bleibt sichtbar). */
export const gelbFeld = (b: Bild, ...r: Z4[]): Bild => dazu(b, (s) => r.forEach(([x1, y1, x2, y2]) => s.append(el('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill: '#ffe98a', stroke: RAND, 'stroke-width': 2, style: 'mix-blend-mode:multiply' }))));
/** Ringe um Stellen. */
export const ring = (b: Bild, ...r: [number, number, number, number?][]): Bild => dazu(b, (s) => r.forEach(([cx, cy, rx, ry]) => s.append(el('ellipse', { cx, cy, rx, ry: ry ?? rx, fill: 'none', stroke: RAND, 'stroke-width': 4 }))));
/** Rot durchstreichen: fällt weg. */
export const streich = (b: Bild, ...r: [number, number, number][]): Bild => dazu(b, (s) => r.forEach(([x, y, q]) => s.append(el('path', { d: `M${x - q},${y - q} L${x + q},${y + q} M${x + q},${y - q} L${x - q},${y + q}`, stroke: '#d32f2f', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.8, fill: 'none' }))));
/** Text ins Bild. */
export const text = (b: Bild, x: number, y: number, t: string, o: Record<string, string | number> = {}): Bild => dazu(b, (s) => { wort(s, x, y, t, { fill: C.INK, 'font-weight': 600, 'text-anchor': 'middle', ...o }); });

const bogenPfad = (x: number, y: number, r: number) => `M${x + r * 0.17},${y - r * 0.985} A${r},${r} 0 1 0 ${x + r * 0.985},${y + r * 0.17}`;
const kreis = (s: S, cx: number, cy: number, r: number, w = B, fill = 'none') => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': w }));
const offen = (s: S, x: number, y: number, r: number, w = N) => s.append(el('path', { d: bogenPfad(x, y, r), fill: 'none', stroke: C.INK, 'stroke-width': w }));
const pf = (s: S, d: string, fill = 'none', w = B) => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
const kreuz = (s: S, x: number, y: number, r: number) => { mittellinie(s, x - r, y, x + r, y); mittellinie(s, x, y - r, x, y + r); };

// ------------------------------------------------------------------ Echtes Gewinde und seine zwei Linien
/** Links das echte Gewinde (Zähne), rechts die zwei Linien der Zeichnung auf gleicher Höhe. zeig: welche Stelle gelb ist. */
export const echt = (art: 'aussen' | 'innen', zeig?: 'spitze' | 'grund'): Bild => bild(250, art === 'aussen' ? 'Bolzen: echtes Gewinde und Zeichnung' : 'Mutter: echtes Gewinde und Zeichnung', (s) => {
  const x0 = 60, xm = 330, x1 = 470, p = 45, h = 38, aus = art === 'aussen';
  const ys = aus ? 80 : 150, yg = aus ? 80 + h : 150 - h; // Spitze, Grund
  const f = schraffur(s), yk = aus ? 205 : 30;
  let d = `M${x0},${yk} L${x0},${yg}`;
  for (let x = x0; x < xm - 1; x += p) d += ` L${x + 3},${yg} L${x + 20},${ys} L${x + 26},${ys} L${x + 43},${yg} L${x + p},${yg}`;
  pf(s, `${d} L${xm},${yk} Z`, f, 0); pf(s, d.replace(`M${x0},${yk} L${x0}`, `M${x0}`));
  pf(s, `M${xm},${yk} L${xm},${ys} L${x1},${ys} L${x1},${yk} Z`, f, 0);
  linie(s, xm, Math.min(ys, yg, yk), xm, Math.max(ys, yg, yk), 0.8, { 'stroke-dasharray': '3 4' });
  if (zeig) s.append(el('line', { x1: x0, x2: x1, y1: zeig === 'spitze' ? ys : yg, y2: zeig === 'spitze' ? ys : yg, ...weich }));
  linie(s, xm, ys, x1, ys, B + 0.4); linie(s, xm, yg, x1, yg, N);
  wort(s, x1 + 10, ys + 6, 'Spitzen: breit', { fill: C.INK, 'font-weight': zeig === 'spitze' ? 700 : 400 });
  wort(s, x1 + 10, yg + 6, 'Grund: schmal', { fill: C.INK, 'font-weight': zeig === 'grund' ? 700 : 400 });
  wort(s, 195, aus ? 232 : 232, 'echtes Gewinde', mitte); wort(s, 400, 232, 'Zeichnung', mitte);
  wort(s, 195, aus ? 40 : 188, aus ? 'hier fasst du an' : 'hier ist das Loch', { ...mitte, fill: C.GRAU });
});

/** Bolzen aufbauen: 1 Umriss mit Fase, 2 Kern schmal, 3 Gewindeende breit, 4 Stirnansicht. gelb = zuletzt Gezeichnetes. */
export const aussenAufbau = (n: number, markiert = true): Bild => bild(210, 'Aussengewinde Schritt für Schritt', (s) => {
  const cy = 105, ra = 60, rk = 48, x0 = 40, xb = 210, xe = 400, f = 12;
  const g = (a: Z4[]) => { if (markiert) a.forEach(([x1, y1, x2, y2]) => s.append(el('line', { x1, y1, x2, y2, ...weich }))); };
  if (n === 1) g([[x0, cy - ra, xe - f, cy - ra], [x0, cy + ra, xe - f, cy + ra]]);
  if (n === 2) g([[xe - 6, cy - rk, xb, cy - rk], [xe - 6, cy + rk, xb, cy + rk]]);
  if (n === 3) g([[xb, cy - ra, xb, cy + ra]]);
  pf(s, `M${x0},${cy - ra} L${xe - f},${cy - ra} L${xe},${cy - rk} L${xe},${cy + rk} L${xe - f},${cy + ra} L${x0},${cy + ra}`);
  linie(s, xe - f, cy - ra, xe - f, cy + ra, B);
  pf(s, `M${x0},${cy - ra} C${x0 - 10},${cy - 30} ${x0 + 10},${cy - 15} ${x0},${cy} S${x0 - 10},${cy + 30} ${x0},${cy + ra}`, 'none', N);
  if (n >= 2) for (const v of [-1, 1]) linie(s, xb, cy + v * rk, xe, cy + v * rk, N);
  if (n >= 3) linie(s, xb, cy - ra, xb, cy + ra, B);
  mittellinie(s, x0 - 18, cy, xe + 16, cy);
  if (n >= 4) { kreis(s, 540, cy, ra); offen(s, 540, cy, rk); kreuz(s, 540, cy, ra + 16); }
});
/** Innengewinde aufbauen: 1 Kernloch mit Spitze, 2 Aussen-⌀ schmal, 3 Gewindeende breit, 4 Stirnansicht. */
export const innenAufbau = (n: number, markiert = true): Bild => bild(240, 'Innengewinde Schritt für Schritt', (s) => {
  const cy = 120, ra = 54, rk = 43, x0 = 50, xb = 230, xt = 300, xe = 400, hb = 100, sp = xt + rk / Math.sqrt(3), h = schraffur(s);
  pf(s, `M${x0},${cy - hb} H${xe} V${cy + hb} H${x0} Z`, h);
  const loch = `M${x0},${cy - rk} H${xt} L${sp},${cy} L${xt},${cy + rk} H${x0}`;
  pf(s, `${loch} Z`, '#fff', 0);
  const g = (a: Z4[]) => { if (markiert) a.forEach(([x1, y1, x2, y2]) => s.append(el('line', { x1, y1, x2, y2, ...weich }))); };
  if (n === 1) g([[x0, cy - rk, xt, cy - rk], [x0, cy + rk, xt, cy + rk]]);
  if (n === 2) g([[x0, cy - ra, xb, cy - ra], [x0, cy + ra, xb, cy + ra]]);
  if (n === 3) g([[xb, cy - ra, xb, cy + ra]]);
  pf(s, loch); linie(s, xt, cy - rk, xt, cy + rk, B); linie(s, x0, cy - rk, x0, cy + rk, B);
  if (n >= 2) for (const v of [-1, 1]) linie(s, x0, cy + v * ra, xb, cy + v * ra, N);
  if (n >= 3) linie(s, xb, cy - ra, xb, cy + ra, B);
  mittellinie(s, x0 - 18, cy, sp + 24, cy);
  if (n >= 4) { kreis(s, 530, cy, rk); offen(s, 530, cy, ra); kreuz(s, 530, cy, ra + 16); }
});

/** Stirnansichten gross, zwei nebeneinander. */
export const stirnPaar = (verdeckt = false): Bild => bild(210, 'Stirnansichten', (s) => {
  const o: Record<string, string> = verdeckt ? { 'stroke-dasharray': '9 5' } : {}, w = verdeckt ? N : B;
  for (const [x, art] of [[170, 'aussen'], [470, 'innen']] as const) {
    const voll = art === 'aussen' ? 64 : 51, dv = art === 'aussen' ? 51 : 64;
    s.append(el('circle', { cx: x, cy: 90, r: voll, fill: 'none', stroke: C.INK, 'stroke-width': w, ...o }));
    s.append(el('path', { d: bogenPfad(x, 90, dv), ...weich, 'stroke-linecap': 'butt' }), el('path', { d: bogenPfad(x, 90, dv), fill: 'none', stroke: C.INK, 'stroke-width': N, ...o }));
    kreuz(s, x, 90, 78); wort(s, x, 196, art === 'aussen' ? 'Bolzen: ¾-Kreis innen' : 'Bohrung: ¾-Kreis aussen', mitte);
  }
});

// ------------------------------------------------------------------ Kernloch
/** Blick ins Loch: weiss der Bohrer, gelb das Material, das der Gewindebohrer wegschneidet (richtiges Verhältnis). */
export const kernloch = (d: number, P: number, o: { m?: string; k?: string; schnitt?: boolean } = {}): Bild => bild(290, 'Kernloch und Gewinde von vorne', (s) => {
  const cx = 320, cy = 125, R = 100, r = (R * (d - P)) / d;
  s.append(el('rect', { x: 180, y: 8, width: 280, height: 234, fill: '#e9edf2', stroke: C.INK, 'stroke-width': B }));
  if (o.schnitt !== false) s.append(el('circle', { cx, cy, r: R, fill: '#ffe98a' }));
  kreis(s, cx, cy, r, B, '#fff');
  if (o.schnitt !== false) offen(s, cx, cy, R);
  kreuz(s, cx, cy, R + 12);
  if (o.k) { linie(s, cx - r, cy, cx + r, cy, 1.1); pfeil(s, cx, cy, cx - r, cy); pfeil(s, cx, cy, cx + r, cy); s.append(el('rect', { x: cx - 62, y: cy - 29, width: 124, height: 25, fill: '#fff' })); zahl(s, cx, cy - 9, o.k); }
  if (o.m) massW(s, cx - R, cx + R, 276, o.m, cy + 4);
});
/** Herstellung in Bildern: 1 bohren, 2 ansenken, 3 Gewinde bohren. */
export const bohrFolge = (n: number): Bild => bild(250, 'Gewindebohrung herstellen', (s) => {
  const h = schraffur(s);
  ['1. Bohren', '2. Ansenken', '3. Gewinde'].slice(0, n).forEach((t, i) => {
    const cx = 110 + i * 210, yo = 60, r = 26, R = 33;
    pf(s, `M${cx - 85},${yo} H${cx + 85} V205 H${cx - 85} Z`, h);
    const f = i ? 9 : 0;
    pf(s, `M${cx - r - f},${yo} L${cx - r},${yo + f} V165 L${cx},180 L${cx + r},165 V${yo + f} L${cx + r + f},${yo} Z`, '#fff');
    linie(s, cx - r, 165, cx + r, 165, B); if (i) linie(s, cx - r, yo + f, cx + r, yo + f, B);
    if (i === 1) [-1, 1].forEach((v) => s.append(el('line', { x1: cx + v * (r + f), y1: yo, x2: cx + v * r, y2: yo + f, ...weich })));
    if (i === 2) { for (const v of [-1, 1]) linie(s, cx + v * R, yo + 2, cx + v * R, 140, N); linie(s, cx - R, 140, cx + R, 140, B); }
    mittellinie(s, cx, yo - 14, cx, 194);
    wort(s, cx, 32, t, { ...mitte, 'font-weight': 600 });
  });
});

// ------------------------------------------------------------------ Schraube im Grundloch, massstäblich
type Loch = { d: number; b?: number; t?: number; s?: number; l?: number; le?: number };
/** Grundloch mit Schraube und Platte. zeig: Masse mit Text (s, l, le, b, t, e). Senkrecht, Masse links und rechts. */
export const grundloch = (q: Loch, zeig: Partial<Record<'s' | 'l' | 'le' | 'b' | 't' | 'e' | 'ein', string>> = {}): Bild => bild(390, 'Schraube, Platte und Grundloch im Schnitt', (s) => {
  const pl = q.s ?? 0, tief = Math.max(q.t ?? 0, (q.b ?? 0) + 2, q.le ? q.le + 6 : 0), kopf = q.l ? 0.7 * q.d : 0;
  const k = Math.min(330 / (pl + tief + kopf + 0.35 * q.d + 3), 76 / q.d), cx = 320, yo = 12 + kopf * k, yf = yo + pl * k, Y = (x: number) => yf + x * k;
  const ra = (q.d * k) / 2, rk = ra * 0.83, hw = 118, h1 = schraffur(s), h2 = schraffur(s, -45), yu = Math.min(372, Y(tief) + rk + 40);
  pf(s, `M${cx - hw},${yf} H${cx + hw} V${yu} H${cx - hw} Z`, h1);
  if (pl) for (const v of [-1, 1]) pf(s, `M${cx + v * hw},${yo} H${cx + v * (ra + 5)} V${yf} H${cx + v * hw} Z`, h2);
  if (q.t) {
    pf(s, `M${cx - rk},${yf} V${Y(q.t)} L${cx},${Y(q.t) + rk / Math.sqrt(3)} L${cx + rk},${Y(q.t)} V${yf} Z`, '#fff'); linie(s, cx - rk, Y(q.t), cx + rk, Y(q.t), B);
  }
  if (q.b) { for (const v of [-1, 1]) linie(s, cx + v * ra, yf, cx + v * ra, Y(q.b), N); linie(s, cx - ra, Y(q.b), cx + ra, Y(q.b), B); }
  if (q.le) s.append(el('rect', { x: cx - ra, y: yf, width: 2 * ra, height: q.le * k, fill: '#ffe98a', stroke: RAND, 'stroke-width': 2 }));
  if (q.l) {
    const ye = yo + q.l * k, e = q.d * k;
    pf(s, `M${cx - ra},${yo} V${ye - 5} L${cx - rk},${ye} H${cx + rk} L${cx + ra},${ye - 5} V${yo} Z`, '#fff');
    linie(s, cx - ra, ye - 5, cx + ra, ye - 5, B); for (const v of [-1, 1]) linie(s, cx + v * rk, yo + 6, cx + v * rk, ye, N);
    linie(s, cx - ra, yo + 6, cx + ra, yo + 6, B);
    pf(s, `M${cx - e},${yo - kopf * k} H${cx + e} V${yo} H${cx - e} Z`, '#fff'); for (const v of [-1, 1]) linie(s, cx + v * e / 2, yo - kopf * k, cx + v * e / 2, yo, B);
  }
  mittellinie(s, cx, 4, cx, yu + 12);
  // Masse: links von aussen nach innen, rechts
  const m = (y1: number, y2: number, x: number, xa: number, t: string) => {
    const li = x < cx; linie(s, xa, y1, x + (li ? -6 : 6), y1); linie(s, xa, y2, x + (li ? -6 : 6), y2);
    if (y2 - y1 > 24) { pfeil(s, x, (y1 + y2) / 2, x, y1); pfeil(s, x, (y1 + y2) / 2, x, y2); } else { pfeil(s, x, y1 - 24, x, y1); pfeil(s, x, y2 + 24, x, y2); linie(s, x, y1, x, y2); }
    zahl(s, x + (li ? -9 : 9), (y1 + y2) / 2 + 7, t, { 'text-anchor': li ? 'end' : 'start', 'font-size': 19 });
  };
  if (zeig.s) m(yo, yf, 188, cx - hw, zeig.s);
  if (zeig.le) m(yf, Y(q.le!), 188, cx - ra, zeig.le);
  if (zeig.ein) m(yf, yo + q.l! * k, 188, cx - ra, zeig.ein);
  if (zeig.l) m(yo, yo + q.l! * k, 460, cx + ra, zeig.l);
  if (zeig.b) m(yf, Y(q.b!), 460, cx + ra, zeig.b);
  if (zeig.t) m(yf, Y(q.t!), 188, cx - rk, zeig.t);
  if (zeig.e) m(Y(q.b!), Y(q.t!), 460, cx + ra, zeig.e);
});

// ------------------------------------------------------------------ Tabelle
export const tab = (titel: string, zeilen: string[][], w: number[], zelle?: [number, number] | number): Bild => bild(zeilen.length * 40 + 24, titel, (s) => {
  const x0 = (640 - w.reduce((a, b) => a + b, 0)) / 2;
  zeilen.forEach((z, r) => { let x = x0; z.forEach((t, c) => {
    const g = typeof zelle === 'number' ? r === zelle : !!zelle && zelle[0] === r && zelle[1] === c;
    s.append(el('rect', { x, y: 12 + r * 40, width: w[c], height: 40, fill: g ? '#fff3bf' : r ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': 1.2 }));
    zahl(s, x + w[c] / 2, 39 + r * 40, t, { fill: C.INK, 'font-size': 19, 'font-weight': g || !r ? 700 : 400 }); x += w[c];
  }); });
});

// ------------------------------------------------------------------ Freistich
/** Gewindestahl läuft aus. art aussen oder innen, mit = Freistich vorhanden. */
export const auslauf = (art: 'aussen' | 'innen', mit: boolean): Bild => bild(220, 'Werkzeug am Ende des Gewindes', (s) => {
  const v = art === 'aussen' ? 1 : -1, Y = (y: number) => (v > 0 ? y : 220 - y), f = schraffur(s);
  const ys = 80, yg = 112, yf = 128, xw = mit ? 420 : 392;
  let d = `M40,${Y(205)} V${Y(yg)}`;
  for (let i = 0; i < 7; i++) { const x = 40 + i * 42; d += ` L${x + 3},${Y(yg)} L${x + 18},${Y(ys)} L${x + 24},${Y(ys)} L${x + 39},${Y(yg)}`; }
  d += mit ? ` L${345},${Y(yf)} H${xw - 8} Q${xw},${Y(yf)} ${xw},${Y(yf - 8)} V${Y(30)} H600 V${Y(205)} Z` : ` L${334},${Y(yg)} L${352},${Y(ys)} H${xw} V${Y(30)} H600 V${Y(205)} Z`;
  pf(s, d, f);
  if (mit) s.append(el('rect', { x: 341, y: Math.min(Y(yf), Y(ys)), width: xw - 341, height: yf - ys, fill: '#ffe98a', opacity: 0.7 }));
  // Werkzeug: Spitze bis zum Gewindegrund
  const xt = mit ? 378 : 372;
  s.append(el('path', { d: `M${xt - 3},${Y(yg)} L${xt - 18},${Y(ys)} V${Y(22)} H${xt + 18} V${Y(ys)} L${xt + 3},${Y(yg)} Z`, fill: '#9fb4c8', stroke: C.INK, 'stroke-width': 1.6 }));
  linie(s, 260, Y(14), 330, Y(14), 3, { stroke: C.V }); s.append(el('path', { d: `M330,${Y(14) - 7} L346,${Y(14)} L330,${Y(14) + 7} Z`, fill: C.V }));
  wort(s, 30, Y(v > 0 ? 34 : 24), art === 'aussen' ? 'Bolzen, oberer Rand' : 'Bohrung, oberer Rand', { fill: C.INK });
  if (!mit) s.append(el('ellipse', { cx: xw - 4, cy: Y(66), rx: 24, ry: 34, fill: 'none', stroke: '#d32f2f', 'stroke-width': 3.5 }));
});
/** Einzelheit X: links klein mit Kreis, rechts doppelt so gross. */
export const einzelheit = (masse = false): Bild => bild(296, 'Freistich als Einzelheit X (2:1)', (s) => {
  const f = (k: number, x: number, y: number, x1: number, x2: number) => pf(s, `M${x + x1 * k},${y} H${x} L${x + 7 * k},${y + 12 * k} H${x + 22 * k} Q${x + 26 * k},${y + 12 * k} ${x + 26 * k},${y + 8 * k} V${y - 26 * k} H${x + x2 * k}`);
  // klein: ganzer Bolzen
  const cy = 150, ra = 34;
  for (const v of [-1, 1]) pf(s, `M30,${cy} V${cy + v * (ra - 6)} L36,${cy + v * ra} H110 L117,${cy + v * (ra - 12)} H132 Q136,${cy + v * (ra - 12)} 136,${cy + v * (ra - 8)} V${cy + v * 60} H220 V${cy}`);
  for (const x of [36, 110]) linie(s, x, cy - ra, x, cy + ra, B); linie(s, 136, cy - 60, 136, cy + 60, B);
  for (const v of [-1, 1]) linie(s, 32, cy + v * (ra - 6), 110, cy + v * (ra - 6), N);
  mittellinie(s, 14, cy, 236, cy);
  kreis(s, 124, cy - 26, 21, N); wort(s, 92, 92, 'X', { ...mitte, 'font-size': 22, 'font-weight': 700 });
  wort(s, 440, 30, 'X (2:1)', { ...mitte, 'font-size': 22, 'font-weight': 700 });
  f(5, 370, 160, -12, 42);
  if (masse) {
    massW(s, 370, 500, 276, '4,5', 164, 224);
    zahl(s, 580, 224, 'R1'); linie(s, 600, 230, 540, 230); pfeil(s, 540, 230, 495, 215);
    zahl(s, 440, 176, '⌀13 h13'); pfeil(s, 440, 184, 440, 219);
  }
});

// ------------------------------------------------------------------ Kräfte
/** Schiefe Ebene (abgewickeltes Gewinde): flach = Befestigung, steil = Bewegung. */
export const schief = (g: number, was: ('H' | 'R' | 'N')[] = []): Bild => bild(260, 'Abgewickeltes Gewinde als schiefe Ebene', (s) => {
  const a = (g * Math.PI) / 180, x0 = 80, y0 = 230, W = 480, H = W * Math.tan(a), c = Math.cos(a), si = Math.sin(a);
  s.append(el('path', { d: `M${x0},${y0} H${x0 + W} V${y0 - H} Z`, fill: '#fff3e6', stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));
  const mx = x0 + W * 0.5, my = y0 - H * 0.5, P = (u: number, n: number): [number, number] => [mx + u * c - n * si, my - u * si - n * c];
  s.append(el('polygon', { points: [P(-44, 0), P(44, 0), P(44, 50), P(-44, 50)].map((p) => p.join(',')).join(' '), fill: C.STAHL, stroke: C.INK, 'stroke-width': B }));
  const kr = (u1: number, n1: number, u2: number, n2: number, t: string, lx: number, ly: number) => kraft(s, ...P(u1, n1), ...P(u2, n2), t, ...P(lx, ly), { 'font-size': 21 });
  const fh = 40 + g * 5, fr = 120;
  if (was.includes('H')) kr(-46, 26, -46 - fh, 26, 'F_H', -60 - fh / 2 - 10, 38);
  if (was.includes('R')) kr(46, 6, 46 + fr, 6, 'F_R', 46 + fr / 2 - 10, 18);
  if (was.includes('N')) kr(0, 50, 0, 120, 'F_N', 10, 95);
  // Winkel: Bogen mit Buchstabe, bei flachen Rampen steht α über der Fläche
  s.append(el('path', { d: `M${x0 + 90},${y0} A90,90 0 0 0 ${x0 + 90 * c},${y0 - 90 * si}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  zahl(s, x0 + (g < 12 ? 84 : 66), g < 12 ? y0 - 90 * si - 8 : y0 - 7, 'α', { fill: C.INK });
});
/** Kraft auf eine Flanke des Sägengewindes: A steil, B schräg. Zerlegt in axial und radial. */
export const flanke = (w: 'A' | 'B'): Bild => bild(230, `Kraft auf Flanke ${w}`, (s) => {
  const a = ((w === 'A' ? 3 : 30) * Math.PI) / 180, f = schraffur(s), h = 110, tx = h * Math.tan(a), x = 330, yo = 60, yu = yo + h;
  pf(s, `M60,220 V${yu} H${x - tx / 2} L${x + tx / 2},${yo} H${x + tx / 2 + 60} L${x + tx / 2 + 100},${yu} H580 V220 Z`, f);
  // Kraft der Mutter senkrecht auf die Flanke
  const F = 150, dx = Math.cos(a), dy = Math.sin(a), my = yo + h / 2;
  kraft(s, x - F * dx, my - F * dy, x - 3, my, 'F', x - F * dx - 26, my - F * dy + 4, { 'font-size': 21 });
  if (w === 'B') {
    linie(s, x - F * dx, my - F * dy, x - F * dx, my, 2.4, { stroke: C.F, 'stroke-dasharray': '6 4' }); linie(s, x - F * dx, my, x - 6, my, 2.4, { stroke: C.F, 'stroke-dasharray': '6 4' });
    wort(s, x - F * dx - 8, my - 18, 'radial', { 'text-anchor': 'end', fill: C.F }); wort(s, x - 85, my + 24, 'axial', { ...mitte, fill: C.F });
  }
  wort(s, 30, 34, w === 'A' ? 'Flanke A: 3°' : 'Flanke B: 30°', { fill: C.INK, 'font-weight': 700, 'font-size': 20 });
});
/** Strecke aus n gleichen Stücken. */
export const weg = (n: number, stueck: string, gesamt: string): Bild => bild(150, 'Weg pro Umdrehung', (s) => {
  const st = 560 / n;
  for (let i = 0; i < n; i++) { s.append(el('rect', { x: 40 + i * st, y: 70, width: st, height: 26, fill: i % 2 ? '#dbe7f5' : '#fff3bf', stroke: C.INK, 'stroke-width': 1.4 })); }
  zahl(s, 40 + st / 2 < 80 ? 80 : 40 + st / 2, 60, stueck, { 'font-size': 18 });
  massW(s, 40, 600, 134, gesamt, 98);
});

// ------------------------------------------------------------------ Fehler suchen
export type Pruefung = { id: string; ok: string; falsch: string; zeig: (b: Bild) => Bild };
/** Prüfgang: Punkt für Punkt kontrollieren, bis der Fehler gefunden ist. Danach die richtige Zeichnung. */
export const pruefgang = (o: { start: [string, Bild]; punkte: Pruefung[]; fehler: string; bild: Bild; richtig: Bild; schluss: string }): [string, Bild][] => {
  const i = o.punkte.findIndex((x) => x.id === o.fehler), q = o.punkte[i];
  if (!q) throw new Error(`pruefgang: Fehler ${o.fehler} fehlt`);
  return [o.start, ...o.punkte.slice(0, i).map((x): [string, Bild] => [x.ok, x.zeig(o.bild)]), [q.falsch, q.zeig(o.bild)], [o.schluss, q.zeig(o.richtig)]];
};

// ------------------------------------------------------------------ Bezeichnung in Teile zerlegen
/** Gross geschriebene Bezeichnung, jedes Teil mit seiner Bedeutung darunter. an: diese Teile sind gelb. */
export const teile = (t: [string, string][], ...an: number[]): Bild => bild(130, 'Bezeichnung in Teilen', (s) => {
  const w = 600 / t.length;
  t.forEach(([a, b], i) => {
    const x = 20 + i * w, g = an.includes(i);
    s.append(el('rect', { x: x + 4, y: 12, width: w - 8, height: 56, rx: 6, fill: g ? '#fff3bf' : '#eef2f7', stroke: g ? RAND : C.INK, 'stroke-width': g ? 3 : 1.2 }));
    zahl(s, x + w / 2, 50, a, { fill: C.L, 'font-size': 30, 'font-weight': 700 });
    wort(s, x + w / 2, 98, b, { ...mitte, 'font-weight': g ? 700 : 400 });
  });
});

// ------------------------------------------------------------------ Skizzen Schritt für Schritt
/** Zylinderschraube im Schnitt aufbauen (gw50): 1 Platten und Achse, 2 Bohrung mit Senkung, 3 Schraube, 4 Innengewinde, 5 Schraffur. Masse wie bilder-schule verbindung(). */
export const verbAufbau = (n: number): Bild => bild(390, 'Schnitt Schritt für Schritt', (s) => {
  const X = 320, yo = 36, yf = 190, yu = 356, ra = 32, rk = 26, rd = 41, rs = 64, ys = 106, ye = 326, h1 = n > 4 ? schraffur(s, -45) : '#fff', h2 = n > 4 ? schraffur(s) : '#fff';
  pf(s, `M180,${yo} H500 V${yf} H180 Z`, h2, 0); pf(s, `M90,${yf} H500 V${yu} H90 Z`, h1, 0);
  if (n > 1) pf(s, `M${X - rs},${yo} H${X + rs} V${ys} H${X + rd} V${yf} H${X - rd} V${ys} H${X - rs} Z`, '#fff', 0);
  if (n > 3) pf(s, `M${X - rk},${yf} H${X + rk} V${yu} H${X - rk} Z`, '#fff', 0);
  linie(s, 180, yo, 500, yo, B); linie(s, 180, yo, 180, yf, B); linie(s, 90, yf, 500, yf, B); linie(s, 90, yf, 90, yu, B); linie(s, 90, yu, 500, yu, B);
  pf(s, `M500,${yo} C491,120 509,120 500,196 C491,280 509,280 500,${yu}`, 'none', N);
  const g = (a: Z4[]) => a.forEach(([x1, y1, x2, y2]) => s.append(el('line', { x1, y1, x2, y2, ...weich })));
  for (const v of [-1, 1]) {
    if (n === 2) g([[X + v * rd, ys, X + v * rd, yf], [X + v * rs, yo, X + v * rs, ys]]);
    if (n > 1) { linie(s, X + v * rs, yo, X + v * rs, ys, B); linie(s, X + v * rs, ys, X + v * rd, ys, B); linie(s, X + v * rd, ys, X + v * rd, yf, B); }
    if (n === 4) g([[X + v * rk, ye, X + v * rk, yu], [X + v * ra, ye, X + v * ra, yu]]);
    if (n > 3) { linie(s, X + v * rk, ye, X + v * rk, yu, B); linie(s, X + v * ra, ye, X + v * ra, yu, N); }
  }
  if (n > 2) {
    pf(s, `M${X - 52},${ys} V43 H${X + 52} V${ys} Z`, '#fff'); pf(s, `M${X - ra},${ys} V${ye - 6} L${X - rk},${ye} H${X + rk} L${X + ra},${ye - 6} V${ys}`, '#fff');
    linie(s, X - ra, ye - 6, X + ra, ye - 6, B); for (const v of [-1, 1]) linie(s, X + v * rk, ys, X + v * rk, ye, N);
  }
  mittellinie(s, X, 14, X, 378);
});
/** Rohr in Muffe aufbauen (gw54): 1 Rohr, 2 Muffe dazu, 3 Schraffur, 4 Schnitt A–A. */
export const rohrAufbau = (n: number): Bild => bild(300, 'Rohr und Muffe Schritt für Schritt', (s) => {
  const cy = 150, xa = 170, xr = 370, x0 = 60, x1 = 290, xg = 118, ri = 42, rk = 56, ra = 64, rm = 100, hr = n > 2 ? schraffur(s) : '#fff', hm = n > 2 ? schraffur(s, -45) : '#fff';
  for (const v of [-1, 1]) {
    const y = (r: number) => cy + v * r;
    if (n > 1) { pf(s, `M${x0},${y(rm)} H${x1} V${y(ra)} H${xa} V${y(rk)} H${x0} Z`, hm); linie(s, xg, y(ra), xa, y(ra), N); }
    pf(s, `M${xa},${y(ra)} H${xr} V${y(ri)} H${xa} Z`, hr, 0);
    if (n === 1) s.append(el('line', { x1: xa, x2: xr, y1: y(ra), y2: y(ra), ...weich }));
    if (n === 3) s.append(el('line', { x1: xa, x2: x1, y1: y(ra), y2: y(ra), ...weich }));
    linie(s, xa, y(ra), xr, y(ra), B); linie(s, xa, y(ri), xr, y(ri), B); linie(s, xa, y(rk), xr, y(rk), N);
  }
  linie(s, xa, cy - ra, xa, cy + ra, B); pf(s, `M${xr},${cy - ra} C${xr - 9},${cy - 30} ${xr + 9},${cy - 15} ${xr},${cy} S${xr - 8},${cy + 30} ${xr},${cy + ra}`, 'none', N);
  if (n > 1) { linie(s, x0, cy - rk, x0, cy + rk, B); linie(s, xg, cy - ra, xg, cy + ra, B); }
  mittellinie(s, n > 1 ? x0 - 16 : xa - 16, cy, xr + 16, cy);
  if (n > 3) { kreis(s, 520, cy, rm, B, hm); kreis(s, 520, cy, ra, B, hr); kreis(s, 520, cy, ri, B, '#fff'); offen(s, 520, cy, rk); kreuz(s, 520, cy, rm + 12); wort(s, 520, 30, 'A–A', { ...mitte, 'font-weight': 600 }); }
});
