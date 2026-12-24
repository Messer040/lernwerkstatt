// Bilder zum Kapitel «Fügen: Schweissen, Löten, Kleben» (Buchpaket P45, 11.12.2026). Eigene Motive.
// Weisser Stil: Nahtquerschnitte mit Massen (Längen blau), Stabelektrode, Kreisring, Gitter, Gasflaschen,
// Überlappverbindungen mit Kräften (magenta), Spannscheiben (Reibung), Schnapphaken, Schweisspositionen, Schlussarten.
// Blueprint-Stil (Erklärbilder von Abläufen): Schweissbrenner (MAG, WIG, Stabelektrode), Kapillarwirkung im Lötspalt.
// Gasflaschen-Farben genau nach Tabellenbuch S. 400 und 407 (Schulter verbindlich, Mantel nicht genormt).
import { C, blatt, el, gross, line, massH, massV, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { BP, bpBlatt, e, glanz, medium, metall, strahl, titel, url } from '../../../core/draw/blueprint';
import { GASE, REGEL, type GasId } from './rechnen';

type S = SVGSVGElement;
const NAHT = '#e7c99a';
const NAHTRAND = '#8a5a1e';
const LOT = '#d84a3a';
const KLEBER = '#f2d33a';
const rad = (g: number) => (g * Math.PI) / 180;

const poly = (s: S, pts: [number, number][], o: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), ...o }));
const schnitt = (s: S, pts: [number, number][]) => poly(s, pts, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 });
const naht = (s: S, pts: [number, number][]) => {
  poly(s, pts, { fill: NAHT, stroke: NAHTRAND, 'stroke-width': 1.6 });
  // Punkte wie Schweissgut im Buch
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  for (let y = y0 + 5; y < y1 - 2; y += 8) for (let x = x0 + 4 + ((y / 8) % 2) * 4; x < x1 - 2; x += 9) {
    if (innen(pts, x, y)) s.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 1, fill: NAHTRAND, opacity: 0.6 }));
  }
};
function innen(p: [number, number][], x: number, y: number) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const blau = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { fill: C.L, 'font-size': 17, 'text-anchor': 'middle', ...o });

/** Winkelbogen (blau) um (cx, cy) von Winkel w1 bis w2 (Grad, 0 = rechts, 90 = oben), Beschriftung über der Mitte. */
function winkel(s: S, cx: number, cy: number, r: number, w1: number, w2: number, lab: string) {
  const p = (w: number) => [cx + r * Math.cos(rad(w)), cy - r * Math.sin(rad(w))];
  const [a, b] = [p(w1), p(w2)];
  s.append(el('path', { d: `M${a[0].toFixed(1)},${a[1].toFixed(1)} A${r},${r} 0 0 0 ${b[0].toFixed(1)},${b[1].toFixed(1)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.4, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  const m = p((w1 + w2) / 2);
  blau(s, m[0], m[1] - 8, lab);
}

/** Senkrechtes Mass a von (x,y1) nach (x,y2) auf einer schrägen Linie: kleine Masslinie mit Pfeilen. */
function massLinie(s: S, x1: number, y1: number, x2: number, y2: number, lab: string, lx: number, ly: number) {
  line(s, x1, y1, x2, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  blau(s, lx, ly, lab);
}

export type NahtArt = 'kehl' | 'kehl2' | 'V' | 'I' | 'X';
export const NAHTNAME: Record<NahtArt, string> = { kehl: 'Kehlnaht', kehl2: 'Doppelkehlnaht', V: 'V-Naht', I: 'I-Naht', X: 'X-Naht (Doppel-V-Naht)' };

/**
 * Nahtquerschnitt im Schnitt, Masse blau. Werte in mm, Beschriftungen frei (z. B. «a» oder «10»).
 * V/X: t = Nahtdicke (Blechdicke), s = Spalt, alpha = Öffnungswinkel. I: t, s. Kehlnaht: a.
 */
export function nahtQuer(o: { art: NahtArt; t?: number; s?: number; alpha?: number; a?: number; lab?: { t?: string; s?: string; alpha?: string; a?: string }; info?: string; /** Nahtart ist gefragt: Name nicht verraten */ ohneName?: boolean }) {
  const h = (o.info ? 30 : 0) + (o.art === 'V' || o.art === 'X' ? 300 : 270);
  const sv = blatt(h, o.ohneName ? 'Schweissnaht im Querschnitt' : NAHTNAME[o.art]);
  const lab = o.lab ?? {};
  const x0 = 300;
  if (o.art === 'kehl' || o.art === 'kehl2') {
    const a = o.a ?? 8, z = a * Math.SQRT2;
    const k = Math.min(9, 95 / z);
    const yb = 175, tb = 34, tw = 34; // Grundplatte und Steg (Bild nicht massstäblich in der Dicke)
    schnitt(sv, [[80, yb], [520, yb], [520, yb + tb], [80, yb + tb]]);
    schnitt(sv, [[x0 - tw / 2, 40], [x0 + tw / 2, 40], [x0 + tw / 2, yb], [x0 - tw / 2, yb]]);
    const zl = z * k;
    naht(sv, [[x0 - tw / 2, yb - zl], [x0 - tw / 2, yb], [x0 - tw / 2 - zl, yb]]);
    if (o.art === 'kehl2') naht(sv, [[x0 + tw / 2, yb - zl], [x0 + tw / 2, yb], [x0 + tw / 2 + zl, yb]]);
    // Mass a: von der Ecke senkrecht auf die Hypotenuse
    const cx = x0 - tw / 2, cy = yb, d = (zl / 2);
    massLinie(sv, cx, cy, cx - d, cy - d, '', 0, 0);
    blau(sv, cx - d - 26, cy - d - 8, lab.a ?? 'a', { 'font-weight': 600 });
    if (o.art === 'kehl2') {
      const cx2 = x0 + tw / 2;
      massLinie(sv, cx2, cy, cx2 + d, cy - d, '', 0, 0);
      blau(sv, cx2 + d + 26, cy - d - 8, lab.a ?? 'a', { 'font-weight': 600 });
    }
    if (!o.ohneName) txt(sv, 320, yb + tb + 30, o.art === 'kehl2' ? 'beidseitig: 2 Kehlnähte' : 'Kehlnaht 90°', { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU });
  } else if (o.art === 'I') {
    const t = o.t ?? 3, s = o.s ?? 2.5;
    const k = Math.min(26, 110 / t, 120 / s);
    const y0 = 90, yb = y0 + t * k, sl = s * k;
    schnitt(sv, [[100, y0], [x0 - sl / 2, y0], [x0 - sl / 2, yb], [100, yb]]);
    schnitt(sv, [[x0 + sl / 2, y0], [500, y0], [500, yb], [x0 + sl / 2, yb]]);
    naht(sv, [[x0 - sl / 2, y0], [x0 + sl / 2, y0], [x0 + sl / 2, yb], [x0 - sl / 2, yb]]);
    massH(sv, x0 - sl / 2, x0 + sl / 2, y0 - 30, lab.s ?? 'b', y0, y0, { aussen: sl < 40 });
    massV(sv, y0, yb, 540, lab.t ?? 't', 500);
  } else {
    const t = o.t ?? 10, s = o.s ?? 2, al = o.alpha ?? 60;
    const X = o.art === 'X';
    const hh = X ? t / 2 : t; // Höhe einer V-Hälfte
    const w = s + 2 * hh * Math.tan(rad(al / 2));
    const k = Math.min(16, 300 / w, 150 / t);
    const y0 = 80, yb = y0 + t * k, ym = X ? y0 + (t / 2) * k : yb;
    const top = (w / 2) * k, sp = (s / 2) * k;
    const L = 230;
    const links: [number, number][] = X
      ? [[x0 - L, y0], [x0 - top, y0], [x0 - sp, ym], [x0 - top, yb], [x0 - L, yb]]
      : [[x0 - L, y0], [x0 - top, y0], [x0 - sp, yb], [x0 - L, yb]];
    schnitt(sv, links);
    schnitt(sv, links.map(([x, y]) => [2 * x0 - x, y] as [number, number]));
    const nahtP: [number, number][] = X
      ? [[x0 - top, y0], [x0 + top, y0], [x0 + sp, ym], [x0 + top, yb], [x0 - top, yb], [x0 - sp, ym]]
      : [[x0 - top, y0], [x0 + top, y0], [x0 + sp, yb], [x0 - sp, yb]];
    naht(sv, nahtP);
    // Spalt b (Tabellenbuch S. 402)
    if (!X) massH(sv, x0 - sp, x0 + sp, yb + 32, lab.s ?? 'b', yb, yb, { aussen: 2 * sp < 40 });
    else {
      line(sv, x0 - sp, ym, x0 - sp, yb + 40); line(sv, x0 + sp, ym, x0 + sp, yb + 40);
      massH(sv, x0 - sp, x0 + sp, yb + 32, lab.s ?? 'b', yb + 32, yb + 32, { aussen: 2 * sp < 40 });
    }
    // Dicke
    massV(sv, y0, yb, x0 + L + 34, lab.t ?? 't', x0 + L);
    // Öffnungswinkel: Flanken bis zum Bogen verlängern
    const cyA = (X ? ym : yb) + sp / Math.tan(rad(al / 2));
    const r = cyA - y0 + 30;
    const wR = 90 - al / 2, wL = 90 + al / 2;
    const ende = (w0: number) => [x0 + r * Math.cos(rad(w0)), cyA - r * Math.sin(rad(w0))];
    const [ex1, ey1] = ende(wR), [ex2, ey2] = ende(wL);
    line(sv, x0 + top, y0, ex1, ey1); line(sv, x0 - top, y0, ex2, ey2);
    winkel(sv, x0, cyA, r - 4, wR, wL, lab.alpha ?? 'α');
  }
  if (o.info) txt(sv, 320, h - 16, o.info, { 'text-anchor': 'middle', 'font-size': 17, fill: C.INK });
  return gross(sv, 17);
}

/** Stabelektrode d × ℓ mit Einspannende (Stummel 30 mm) und nutzbarer Länge ℓ_E. */
export function elektrode(o: { d?: string; l?: string; zeigeE?: boolean } = {}) {
  const s = blatt(230, 'Stabelektrode');
  const x1 = 60, x2 = 580, y = 100, xs = x1 + 60;
  // Kerndraht blank (Einspannende), Umhüllung
  s.append(el('rect', { x: x1, y: y - 5, width: xs - x1 + 4, height: 10, fill: '#b9bec4', stroke: C.INK, 'stroke-width': 1.4 }));
  s.append(el('rect', { x: xs, y: y - 12, width: x2 - xs, height: 24, rx: 3, fill: '#d9cfb8', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 350, y + 6, 'Umhüllung', { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU });
  // Elektrodenhalter (Zange)
  s.append(el('path', { d: `M${x1 - 6},${y - 22} L${x1 + 40},${y - 9} L${x1 + 40},${y + 9} L${x1 - 6},${y + 22} Z`, fill: '#555', opacity: 0.85 }));
  massH(s, x1, x2, y - 50, o.l ? `ℓ = ${o.l}` : 'ℓ', y - 14, y - 14);
  massH(s, x1, xs, y + 48, '30', y + 12, y + 12, { aussen: false });
  if (o.zeigeE !== false) massH(s, xs, x2, y + 48, 'ℓ_E', y + 14, y + 14);
  // Durchmesser
  line(s, x2 + 6, y - 12, x2 + 30, y - 12); line(s, x2 + 6, y + 12, x2 + 30, y + 12);
  line(s, x2 + 24, y - 34, x2 + 24, y - 12, { 'marker-end': ref(s, 'D') });
  line(s, x2 + 24, y + 34, x2 + 24, y + 12, { 'marker-end': ref(s, 'D') });
  blau(s, x2 + 24, y - 40, o.d ? `⌀${o.d}` : 'd');
  txt(s, 320, 205, 'Stummelverlust beim Einspannen: 30 mm', { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU });
  return gross(s, 18);
}

/** Kreisring auf Gehäuse, innen und aussen mit Kehlnaht umlaufend verschweisst (Draufsicht). */
export function kreisring(o: { D: string; d: string; a?: string }) {
  const s = blatt(330, 'Kreisring');
  const cx = 320, cy = 165, R = 120, r = 72;
  s.append(el('rect', { x: 120, y: 30, width: 400, height: 270, fill: '#eef1f4', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('circle', { cx, cy, r: R + 9, fill: 'none', stroke: NAHTRAND, 'stroke-width': 9, opacity: 0.75 }));
  s.append(el('path', { d: `M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0 Z M${cx - r},${cy} a${r},${r} 0 1,1 ${2 * r},0 a${r},${r} 0 1,1 ${-2 * r},0 Z`, fill: C.STAHL, 'fill-rule': 'evenodd', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: r - 6, fill: 'none', stroke: NAHTRAND, 'stroke-width': 9, opacity: 0.75 }));
  line(s, cx - R, cy - 3, cx + R, cy - 3, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  blau(s, cx + R + 16, cy + 6, `⌀${o.D}`, { 'text-anchor': 'start' });
  line(s, cx - r, cy + 22, cx + r, cy + 22, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  blau(s, cx, cy + 46, `⌀${o.d}`);
  if (o.a) txt(s, 320, 322, `Kehlnaht a = ${o.a} mm innen und aussen`, { 'text-anchor': 'middle', 'font-size': 16, fill: NAHTRAND });
  return gross(s, 17);
}

/** Absperrgitter (Draufsicht, Ausschnitt): Grundträger mit Füllstäben Hohlprofil 60 × 40 × 4. */
export function gitter(o: { rand?: string; licht?: string; b?: string } = {}) {
  const s = blatt(260, 'Absperrgitter');
  const y = 70, H = 90, x0 = 40;
  s.append(el('rect', { x: x0, y, width: 600, height: H, fill: '#eef1f4', stroke: C.INK, 'stroke-width': 1.6 }));
  line(s, 620, y - 6, 632, y + H + 6, { 'stroke-width': 2, stroke: '#fff' }); // Bruchkante
  const bw = 40, lw = 100, rw = 80;
  for (let i = 0; i < 4; i++) {
    const xs = x0 + rw + i * (bw + lw);
    s.append(el('rect', { x: xs - 3, y: y + 12, width: bw + 6, height: 66, fill: 'none', stroke: NAHTRAND, 'stroke-width': 5, opacity: 0.7 }));
    s.append(el('rect', { x: xs, y: y + 15, width: bw, height: 60, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: xs + 6, y: y + 21, width: bw - 12, height: 48, fill: '#fff', stroke: C.INK, 'stroke-width': 1 }));
  }
  massH(s, x0, x0 + rw, y + H + 40, o.rand ?? '150', y + H, y + 75);
  massH(s, x0 + rw, x0 + rw + bw, y + H + 40, o.b ?? '40', y + 75, y + 75, { aussen: false });
  massH(s, x0 + rw + bw, x0 + rw + bw + lw, y + H + 40, o.licht ?? '140', y + 75, y + 75);
  txt(s, 330, 40, 'Hohlprofil 60 × 40 × 4, ringsum geschweisst', { 'text-anchor': 'middle', 'font-size': 16, fill: C.INK });
  return gross(s, 18);
}

/** Eine Gasflasche: Schulter und Mantel farbig (Farben nach Tabellenbuch S. 407). */
function flascheZeichnen(s: S, x: number, y: number, w: number, hh: number, schulter: string, mantel: string, name?: string, nameY?: number) {
  const sh = hh * 0.22;
  s.append(el('rect', { x: x + w / 2 - 9, y: y - 16, width: 18, height: 18, rx: 3, fill: '#6b7178' }));
  s.append(el('path', { d: `M${x},${y + sh} Q${x},${y} ${x + w / 2},${y} Q${x + w},${y} ${x + w},${y + sh} Z`, fill: schulter, stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x, y: y + sh, width: w, height: hh - sh, fill: mantel, stroke: C.INK, 'stroke-width': 1.6 }));
  if (name) txt(s, x + w / 2, nameY ?? y + hh + 24, name, { 'text-anchor': 'middle', 'font-size': 16 });
}

/** Gasflasche(n) mit Kennfarbe. `frage`: Name verdeckt (?). `nur` zeigt nur die Schulterfarbe (Mantel grau). */
export function flaschen(o: { gase: GasId[]; frage?: boolean; mantel?: boolean; manometer?: string; schulterFrage?: boolean }) {
  const n = o.gase.length;
  const s = blatt(o.manometer ? 300 : 290, 'Gasflaschen');
  const w = n === 1 ? 110 : Math.min(110, 520 / n - 24), gap = (600 - n * w) / (n + 1);
  o.gase.forEach((g, i) => {
    const G = GASE[g], x = 20 + gap + i * (w + gap);
    flascheZeichnen(s, x, 50, w, 190, o.schulterFrage ? '#ffffff' : G.css, o.mantel === false || o.schulterFrage ? '#8a8e92' : G.cssMantel, o.frage ? '?' : G.name.replace('Argon-Kohlendioxid-Gemisch', 'Ar-CO₂'), 270);
    if (o.schulterFrage) txt(s, x + w / 2, 84, '?', { 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: C.V });
    if (n === 1) txt(s, x + w + 6, 72, 'Schulter', { 'font-size': 17, fill: C.GRAU });
  });
  if (o.manometer) {
    const cx = 512, cy = 110; // rechts neben der Schrift «Schulter»
    s.append(el('circle', { cx, cy, r: 46, fill: '#fff', stroke: C.INK, 'stroke-width': 3 }));
    for (let k = 0; k <= 6; k++) {
      const w0 = rad(220 - k * 43.3);
      line(s, cx + 36 * Math.cos(w0), cy - 36 * Math.sin(w0), cx + 44 * Math.cos(w0), cy - 44 * Math.sin(w0), { 'stroke-width': 2 });
    }
    txt(s, cx, cy + 30, 'bar', { 'text-anchor': 'middle', 'font-size': 15 });
    txt(s, cx, cy + 82, o.manometer, { 'text-anchor': 'middle', 'font-size': 18, fill: C.V, 'font-weight': 700 });
    line(s, cx, cy, cx - 22, cy - 28, { 'stroke-width': 3, stroke: C.V });
  }
  return gross(s, 17);
}

/** Allgemeine Kennzeichenregel (TB S. 406): vier Schulterfarben nach der Gefahr. */
export function kennregel(o: { frage?: number } = {}) {
  const s = blatt(250, 'Kennzeichenregel Gasflaschen');
  REGEL.forEach((r, i) => {
    const x = 40 + i * 150;
    s.append(el('path', { d: `M${x},${110} Q${x},${50} ${x + 50},${50} Q${x + 100},${50} ${x + 100},${110} Z`, fill: r.css, stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('rect', { x: x + 42, y: 36, width: 16, height: 14, fill: '#6b7178' }));
    txt(s, x + 50, 140, r.farbe, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600 });
    if (o.frage === undefined) txt(s, x + 50, 170, r.eig.replace(' (reaktionsträge)', '').replace(' und/oder ', ' / '), { 'text-anchor': 'middle', 'font-size': 15 });
    else if (o.frage === i) txt(s, x + 50, 172, '?', { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.V });
  });
  txt(s, 320, 225, '→ abnehmende Gefahr →', { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU });
  return gross(s, 17);
}

/** Text mit «l_ü» (ü tiefgestellt): Platzhalter «l_ü» im Text wird ersetzt. */
function lue(s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) {
  const e0 = el('text', { x, y, 'font-size': 17, fill: C.L, 'text-anchor': 'middle', ...o });
  e0.innerHTML = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').split('l_ü').join('l<tspan dy="4" font-size="70%">ü</tspan><tspan dy="-4">\u200b</tspan>');
  s.append(e0);
  return e0;
}

/**
 * Überlappverbindung: Seitenansicht (oben) und Draufsicht der Fügefläche (unten).
 * art: Kleben (Klebstoff gelb) oder Löten (Lot rot), Farben wie im Tabellenbuch. F magenta, l_ü, b, s blau.
 */
export function ueberlapp(o: { art: 'kleben' | 'loeten'; F?: string; F2?: string; l?: string; b?: string; s?: string; schaelen?: boolean }) {
  const s = blatt(330, o.art === 'kleben' ? 'Klebeverbindung' : 'Lötverbindung');
  const y = 100, d = 18, xA = 120, xB = 310, xC = 420, xD = 560;
  const farbe = o.art === 'kleben' ? KLEBER : LOT;
  const yU = y + d + 6;
  s.append(el('rect', { x: xA, y: yU, width: xC - xA, height: d, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  if (o.schaelen) {
    s.append(el('path', { d: `M${xB},${y} L${xD - 60},${y - 70} L${xD - 48},${y - 55} L${xB + 24},${y + d} L${xB},${y + d} Z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: xB + 24, y: y + d, width: xC - xB - 24, height: 6, fill: farbe, stroke: C.INK, 'stroke-width': 1 }));
    line(s, xD - 54, y - 62, xD - 54, y - 92, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
    txt(s, xD - 38, y - 72, o.F ?? 'F', { fill: C.F, 'font-weight': 600, 'font-size': 18 });
    line(s, xA + 20, yU + d, xA + 20, yU + d + 70, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
    txt(s, xA + 34, yU + d + 60, o.F ?? 'F', { fill: C.F, 'font-weight': 600, 'font-size': 18 });
    txt(s, 420, 250, 'Die Kraft zieht das Blech', { 'font-size': 17, fill: C.GRAU, 'text-anchor': 'middle' });
    txt(s, 420, 274, 'vom Rand der Schicht weg', { 'font-size': 17, fill: C.GRAU, 'text-anchor': 'middle' });
    return gross(s, 18);
  }
  s.append(el('rect', { x: xB, y, width: xD - xB, height: d, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: xB, y: y + d, width: xC - xB, height: 6, fill: farbe, stroke: C.INK, 'stroke-width': 1 }));
  // Kräfte ausserhalb der Bleche
  line(s, xA - 4, yU + d / 2, xA - 74, yU + d / 2, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
  txt(s, xA - 40, yU + d / 2 + 30, o.F2 ?? o.F ?? 'F', { fill: C.F, 'font-weight': 600, 'font-size': 17, 'text-anchor': 'middle' });
  line(s, xD + 4, y + d / 2, xD + 70, y + d / 2, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
  txt(s, 634, y - 12, o.F ?? 'F', { fill: C.F, 'font-weight': 600, 'font-size': 17, 'text-anchor': 'end' });
  massH(s, xB, xC, y - 34, '', y, y);
  lue(s, (xB + xC) / 2, y - 40, o.l ?? 'l_ü');
  if (o.s) {
    // Masszahl etwas weiter weg: sie ist länger als die Masslinie
    massV(s, y, y + d, xB - 26, '', xB);
    txt(s, xB - 38, y + d / 2, o.s, { fill: C.L, 'text-anchor': 'middle', transform: `rotate(-90 ${xB - 38} ${y + d / 2})` });
  }
  // Draufsicht: Fügefläche b × l_ü
  const yT = 215, bT = 56;
  s.append(el('rect', { x: xA, y: yT, width: xC - xA, height: bT, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.6, opacity: 0.6 }));
  s.append(el('rect', { x: xB, y: yT, width: xD - xB, height: bT, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: xB, y: yT, width: xC - xB, height: bT, fill: farbe, opacity: 0.55, stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': '6 3' }));
  massV(s, yT, yT + bT, xD + 26, o.b ?? 'b', xD);
  lue(s, (xB + xC) / 2, yT + bT + 28, 'Fläche A = b · l_ü', { fill: C.GRAU, 'font-size': 16 });
  return gross(s, 18);
}

/** Sägeblatt zwischen Anlage und Spannscheibe (Schnitt). Reibflächen rot, F_N magenta. */
export function spannscheiben(o: { FN?: string } = {}) {
  const s = blatt(290, 'Sägeblatt zwischen Spannscheiben');
  const cy = 150;
  s.append(el('rect', { x: 60, y: cy - 22, width: 520, height: 44, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  line(s, 40, cy, 600, cy, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(560) });
  s.append(el('rect', { x: 230, y: 30, width: 14, height: 240, fill: '#d9dde2', stroke: C.INK, 'stroke-width': 2 }));
  schnitt(s, [[190, 70], [230, 70], [230, 230], [190, 230]]);
  schnitt(s, [[244, 80], [280, 80], [280, 220], [244, 220]]);
  s.append(el('rect', { x: 290, y: cy - 36, width: 40, height: 72, fill: '#c7cbd1', stroke: C.INK, 'stroke-width': 2 }));
  [230, 244].forEach((x) => { line(s, x, 72, x, 128, { stroke: '#d32f2f', 'stroke-width': 4 }); line(s, x, 172, x, 228, { stroke: '#d32f2f', 'stroke-width': 4 }); });
  line(s, 400, 60, 290, 60, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
  txt(s, 410, 66, o.FN ?? 'F_N', { fill: C.F, 'font-weight': 600, 'font-size': 18 });
  txt(s, 110, 60, 'Anlage', { 'font-size': 16 });
  txt(s, 250, 22, 'Sägeblatt', { 'font-size': 16, 'text-anchor': 'middle' });
  txt(s, 300, 255, 'Spannscheibe', { 'font-size': 16 });
  txt(s, 345, 105, 'Mutter', { 'font-size': 16 });
  txt(s, 460, 250, 'rot: 2 Reibflächen', { 'font-size': 16, fill: '#d32f2f' });
  return gross(s, 17);
}

/** Schnapphaken durch ein Blech: lösbar (Nase mit zwei Schrägen) oder unlösbar (Nase innen mit Planfläche). */
export function schnapp(o: { loesbar: boolean; namen?: boolean }) {
  const s = blatt(270, 'Schnappverbindung');
  schnitt(s, [[110, 150], [262, 150], [262, 190], [110, 190]]);
  schnitt(s, [[306, 150], [530, 150], [530, 190], [306, 190]]);
  const d = o.loesbar
    ? 'M284,30 H298 V184 L320,204 V212 L298,230 V250 H284 Z'
    : 'M284,30 H298 V192 L320,192 L298,228 V250 H284 Z';
  s.append(el('path', { d, fill: '#9fd3a8', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  if (o.namen) {
    txt(s, 200, 120, 'elastischer Haken', { 'font-size': 16, 'text-anchor': 'middle' });
    txt(s, 452, 240, o.loesbar ? 'Nase: Schräge oben und unten' : 'Nase oben: Planfläche', { 'font-size': 16, 'text-anchor': 'middle' });
  }
  return gross(s, 17);
}

/** Schweissposition nach ISO 6947 schematisch: Bleche grau, Naht braun, Brenner dunkel, Schwerkraft nach unten. */
export function position(o: { pos: string }) {
  const s = blatt(270, 'Schweissposition');
  const brenner = (x: number, y: number, w: number) => {
    const dx = Math.cos(rad(w)), dy = -Math.sin(rad(w));
    line(s, x - dx * 22, y - dy * 22, x - dx * 110, y - dy * 110, { stroke: '#3b3f45', 'stroke-width': 12, 'stroke-linecap': 'round' });
    line(s, x - dx * 6, y - dy * 6, x - dx * 22, y - dy * 22, { stroke: '#b07a2a', 'stroke-width': 3 });
  };
  const blech = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, fill: '#c9d0d8', stroke: C.INK, 'stroke-width': 2 }));
  const p = o.pos;
  if (p === 'PA' || p === 'PE') {
    blech(140, 130, 170, 18); blech(330, 130, 170, 18);
    s.append(el('rect', { x: 310, y: 130, width: 20, height: 18, fill: NAHTRAND }));
    if (p === 'PA') brenner(320, 126, -90); else brenner(320, 152, 90);
  } else if (p === 'PB' || p === 'PD') {
    if (p === 'PB') { blech(160, 180, 320, 18); blech(311, 50, 18, 130); poly(s, [[311, 180], [311, 160], [291, 180]], { fill: NAHTRAND }); brenner(298, 172, -45); }
    else { blech(160, 60, 320, 18); blech(311, 78, 18, 130); poly(s, [[311, 78], [311, 98], [291, 78]], { fill: NAHTRAND }); brenner(298, 86, 45); }
  } else if (p === 'PC') {
    blech(300, 40, 18, 90); blech(300, 150, 18, 90);
    s.append(el('rect', { x: 300, y: 130, width: 18, height: 20, fill: NAHTRAND }));
    brenner(296, 140, 0);
  } else {
    // PF steigend, PG fallend: senkrechte Naht von vorne
    blech(200, 30, 115, 210); blech(325, 30, 115, 210);
    s.append(el('rect', { x: 315, y: 30, width: 10, height: 210, fill: NAHTRAND }));
    const auf = p === 'PF';
    line(s, 470, auf ? 210 : 60, 470, auf ? 60 : 210, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, 500, 190, auf ? 'nach oben' : 'nach unten', { 'font-size': 16, fill: C.V });
  }
  line(s, 590, 60, 590, 120, { stroke: C.GRAU, 'stroke-width': 2, 'marker-end': ref(s, 'L') });
  txt(s, 590, 145, 'unten', { 'font-size': 15, fill: C.GRAU, 'text-anchor': 'middle' });
  return gross(s, 17);
}

export type Schluss = 'form' | 'kraft' | 'vorgespannt' | 'stoff';
/** Vier Beispiele für Schlussarten: Passfeder, Klemmverbindung, Keil, Schweissnaht. */
export function schluss(o: { art: Schluss; namen?: boolean }) {
  const s = blatt(250, 'Fügeverbindung');
  const cx = 320, cy = 120;
  if (o.art === 'form') {
    s.append(el('circle', { cx, cy, r: 95, fill: '#e3e7ec', stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('circle', { cx, cy, r: 50, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: cx - 12, y: cy - 62, width: 24, height: 24, fill: '#4f9e6e', stroke: C.INK, 'stroke-width': 2 }));
    if (o.namen) txt(s, cx, 238, 'Passfeder', { 'text-anchor': 'middle', 'font-size': 16 });
  } else if (o.art === 'kraft') {
    s.append(el('rect', { x: 180, y: 90, width: 280, height: 26, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: 180, y: 116, width: 280, height: 26, fill: '#e3e7ec', stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: cx - 8, y: 60, width: 16, height: 110, fill: '#c7cbd1', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('rect', { x: cx - 26, y: 66, width: 52, height: 24, fill: '#9aa1a9', stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: cx - 26, y: 142, width: 52, height: 22, fill: '#9aa1a9', stroke: C.INK, 'stroke-width': 2 }));
    line(s, 150, 103, 100, 103, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    line(s, 490, 129, 540, 129, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    if (o.namen) txt(s, cx, 210, 'Klemmverbindung', { 'text-anchor': 'middle', 'font-size': 16 });
  } else if (o.art === 'vorgespannt') {
    s.append(el('rect', { x: 120, y: 120, width: 400, height: 60, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: 240, y: 60, width: 160, height: 60, fill: '#e3e7ec', stroke: C.INK, 'stroke-width': 2 }));
    poly(s, [[200, 104], [440, 112], [440, 124], [200, 124]], { fill: '#4f9e6e', stroke: C.INK, 'stroke-width': 2 });
    if (o.namen) txt(s, cx, 210, 'Keil (Neigung 1 : 100)', { 'text-anchor': 'middle', 'font-size': 16 });
  } else {
    s.append(el('rect', { x: 140, y: 130, width: 360, height: 22, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: 309, y: 40, width: 22, height: 90, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    poly(s, [[309, 130], [309, 108], [287, 130]], { fill: NAHTRAND });
    poly(s, [[331, 130], [331, 108], [353, 130]], { fill: NAHTRAND });
    if (o.namen) txt(s, cx, 200, 'Schweissnaht', { 'text-anchor': 'middle', 'font-size': 16 });
  }
  return gross(s, 17);
}

// ======================= Blueprint =======================

export type Brenner = 'MAG' | 'WIG' | 'E';
/** Schweissbrenner im Blueprint-Stil: MIG/MAG (Drahtelektrode), WIG (Wolframelektrode und Zusatzstab), E (Stabelektrode). */
export function brenner(o: { art: Brenner; namen?: boolean }) {
  const h = 360;
  const s = bpBlatt(h, 'Schweissbrenner');
  const cx = 300, yW = 285;
  metall(s, 60, yW, 520, 36, 'platte');
  // Schmelzbad und Naht
  s.append(e('ellipse', { cx, cy: yW + 2, rx: 46, ry: 9, fill: BP.STRAHL_GELB, opacity: 0.9, filter: url(s, 'schein') }));
  s.append(e('rect', { x: cx + 40, y: yW - 8, width: 200, height: 10, rx: 4, fill: '#8a7a5a' }));
  if (o.art === 'E') {
    // Elektrodenhalter, Stabelektrode mit Umhüllung schräg
    const x1 = cx - 6, y1 = yW - 22, x2 = cx - 120, y2 = 70;
    s.append(e('line', { x1, y1, x2, y2, stroke: '#c8bfa8', 'stroke-width': 18, 'stroke-linecap': 'round' }));
    s.append(e('line', { x1, y1, x2, y2, stroke: '#9aa0a8', 'stroke-width': 6 }));
    metall(s, x2 - 70, y2 - 30, 80, 34, 'guss', { transform: `rotate(-30 ${x2} ${y2})` });
    s.append(e('rect', { x: cx + 40, y: yW - 18, width: 200, height: 10, rx: 4, fill: '#6b5a3a', opacity: 0.9 }));
    strahl(s, [[cx - 4, yW - 20], [cx, yW - 2]], BP.STRAHL_BLAU, 4);
    glanz(s, cx, yW - 8, 26, BP.STRAHL_BLAU);
    s.append(e('ellipse', { cx, cy: yW - 30, rx: 60, ry: 34, fill: BP.GAS, opacity: 0.6, filter: url(s, 'weich') }));
    if (o.namen) {
      titel(s, 150, 40, 'Stabelektrode', { 'font-size': 18 });
      titel(s, 470, yW - 36, 'Schlacke', { 'font-size': 18 });
      titel(s, cx + 100, yW - 80, 'Schutzgasmantel', { 'font-size': 18 });
    }
    return s;
  }
  // Brennerdüse (silber), Gas strömt aus
  const yD = 150;
  s.append(e('ellipse', { cx, cy: (yD + 70 + yW) / 2, rx: 70, ry: (yW - yD - 70) / 2 + 6, fill: BP.GAS, opacity: 0.7, filter: url(s, 'weich') }));
  metall(s, cx - 46, 40, 92, yD + 30 - 40, 'silber');
  s.append(e('path', { d: `M${cx - 46},${yD + 30} L${cx - 34},${yD + 70} L${cx + 34},${yD + 70} L${cx + 46},${yD + 30} Z`, fill: url(s, 'silberV') }));
  if (o.art === 'MAG') {
    s.append(e('rect', { x: cx - 3, y: 30, width: 6, height: yW - 22 - 30, fill: url(s, 'messingV') }));
    strahl(s, [[cx, yW - 24], [cx, yW - 2]], BP.STRAHL_BLAU, 4);
    glanz(s, cx, yW - 10, 28, BP.STRAHL_BLAU);
    if (o.namen) {
      titel(s, cx + 150, 70, 'Drahtelektrode', { 'font-size': 18 });
      titel(s, cx + 150, 95, 'schmilzt ab', { 'font-size': 18, fill: BP.TEXT2 });
      titel(s, cx - 170, 230, 'Schutzgas', { 'font-size': 18 });
    }
  } else {
    s.append(e('path', { d: `M${cx - 4},${yD + 66} L${cx + 4},${yD + 66} L${cx + 1},${yW - 26} L${cx - 1},${yW - 26} Z`, fill: '#d6d9de' }));
    strahl(s, [[cx, yW - 26], [cx, yW - 2]], BP.STRAHL_BLAU, 5);
    glanz(s, cx, yW - 12, 28, BP.STRAHL_BLAU);
    // Zusatzstab von links
    s.append(e('line', { x1: cx - 34, y1: yW - 6, x2: cx - 220, y2: yW - 110, stroke: url(s, 'messingH'), 'stroke-width': 7, 'stroke-linecap': 'round' }));
    s.append(e('line', { x1: cx - 34, y1: yW - 6, x2: cx - 220, y2: yW - 110, stroke: '#d9b560', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    if (o.namen) {
      titel(s, cx + 160, 230, 'Wolframelektrode', { 'font-size': 18 });
      titel(s, cx + 160, 255, 'schmilzt nicht', { 'font-size': 18, fill: BP.TEXT2 });
      titel(s, cx - 190, 150, 'Zusatzstab', { 'font-size': 18 });
    }
  }
  return s;
}

/** Kapillarwirkung: enger Spalt zieht das Lot hoch, breiter Spalt (Lötfuge) kaum. */
export function kapillar(o: { namen?: boolean } = {}) {
  const s = bpBlatt(365, 'Kapillarwirkung im Lötspalt');
  const yB = 280;
  medium(s, 40, yB - 10, 560, 50, 'oel').setAttribute('fill', '#c9a64a');
  // enger Spalt
  metall(s, 120, 60, 60, yB - 40, 'metall'); metall(s, 186, 60, 60, yB - 40, 'metall');
  s.append(e('rect', { x: 180, y: 110, width: 6, height: yB - 110, fill: '#e6c766', filter: url(s, 'schein') }));
  // breiter Spalt
  metall(s, 380, 60, 60, yB - 40, 'metall'); metall(s, 470, 60, 60, yB - 40, 'metall');
  s.append(e('rect', { x: 440, y: yB - 40, width: 30, height: 40, fill: '#e6c766', filter: url(s, 'schein') }));
  if (o.namen) {
    titel(s, 183, 45, 'Lötspalt', { 'font-size': 18 });
    titel(s, 455, 45, 'Lötfuge', { 'font-size': 18 });
    titel(s, 183, 346, '0,05 … 0,2 mm', { 'font-size': 18, roh: 1 });
    titel(s, 455, 346, 'zu breit', { 'font-size': 18 });
  }
  return s;
}


// ---------------- Machine World 3.3–3.5 (P59) ----------------

/** Glasscheibe mit zwei aufgeklebten Griffen (MW Aufgabe 3.3.8, eigene Masse). Ansicht von vorn und Seitenansicht im Schnitt. */
export function glasScheibe(o: { a: string; b: string; s: string; F?: string; kleber?: string }) {
  const s = blatt(330, 'Glasscheibe mit Griffen');
  const x0 = 60, y0 = 70, w = 330, h = 210;
  s.append(el('rect', { x: x0, y: y0, width: w, height: h, fill: '#dcefff', stroke: C.INK, 'stroke-width': 2 }));
  // Griffe (Ansicht)
  for (const gx of [x0 + 70, x0 + w - 130]) {
    s.append(el('rect', { x: gx + 14, y: y0 + 30, width: 32, height: 48, fill: KLEBER, stroke: C.INK, 'stroke-width': 1 }));
    s.append(el('rect', { x: gx + 23, y: y0 + 30, width: 14, height: 48, rx: 3, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  }
  massH(s, x0, x0 + w, y0 + h + 34, o.a, y0 + h, y0 + h);
  massV(s, y0, y0 + h, x0 - 26, o.b, x0);
  // Seitenansicht: Scheibe dick s, Griff links, Kraft senkrecht zur Klebefläche (Zug im Kleber)
  const xs = 500, sd = 16;
  s.append(el('rect', { x: xs, y: y0, width: sd, height: h, fill: '#dcefff', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: xs - 8, y: y0 + 30, width: 8, height: 48, fill: KLEBER, stroke: C.INK, 'stroke-width': 1 }));
  s.append(el('path', { d: `M${xs - 8},${y0 + 30} h-14 a22,24 0 0 0 0,48 h14`, fill: 'none', stroke: C.INK, 'stroke-width': 6 }));
  massH(s, xs, xs + sd, y0 + h + 34, o.s, y0 + h, y0 + h, { aussen: true });
  if (o.F) {
    line(s, xs - 52, y0 + 54, xs - 104, y0 + 54, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
    txt(s, xs - 55, y0 + 14, o.F, { fill: C.F, 'font-weight': 600, 'font-size': 18, 'text-anchor': 'middle' });
  }
  if (o.kleber) txt(s, x0 + w / 2, y0 + 112, o.kleber, { 'font-size': 17, fill: C.GRAU, 'text-anchor': 'middle' });
  return gross(s, 17);
}

/** Winkelverzug einer V-Naht (MW Aufgabe 3.5.9): links Naht noch glühend, rechts nach dem Abkühlen (A–C Varianten). */
export function verzug(o: { reihe?: ('innen' | 'aussen' | 'gerade')[]; namen?: boolean } = {}) {
  const r = o.reihe;
  const s = blatt(r ? 300 : 220, 'Verzug beim Schweissen');
  const platte = (cx: number, cy: number, w: number, kipp: number, glut: boolean) => {
    // zwei Bleche, um die Nahtwurzel (cx, cy + d) gedreht; kipp > 0: Enden nach oben (die Naht schrumpft oben)
    const d = 16;
    for (const sg of [-1, 1]) {
      const g = el('g', { transform: `rotate(${(sg * -kipp).toFixed(1)} ${cx} ${cy + d})` });
      g.append(el('rect', { x: sg < 0 ? cx - w : cx + 8, y: cy, width: w - 8, height: d, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
      s.append(g);
    }
    poly(s, [[cx - 12, cy], [cx + 12, cy], [cx + 3, cy + d], [cx - 3, cy + d]], { fill: glut ? '#ff8a3d' : NAHT, stroke: NAHTRAND, 'stroke-width': 1.6 });
  };
  if (!r) {
    platte(170, 110, 130, 0, true);
    txt(s, 170, 170, 'Naht noch glühend', { 'font-size': 18, fill: C.V, 'text-anchor': 'middle' });
    platte(470, 110, 130, 0, false);
    txt(s, 470, 170, 'nach dem Abkühlen: ?', { 'font-size': 18, 'text-anchor': 'middle' });
    return s;
  }
  const kw = { innen: 8, aussen: -8, gerade: 0 } as const;
  r.forEach((v, i) => {
    const cx = 110 + i * 210;
    txt(s, cx, 104, 'ABC'[i], { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle' });
    platte(cx, 150, 90, kw[v], false);
    if (o.namen) txt(s, cx, 214, v === 'innen' ? 'Enden zur Naht hin' : v === 'aussen' ? 'Enden von Naht weg' : 'bleibt gerade', { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  });
  return s;
}
