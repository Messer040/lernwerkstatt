// Bilder und Hilfen nur für die Bild-Erklärung «Lagerarten»: Ringe einfärben, Drucklinie, Vergleich Gleit-/Wälzlager,
// Schmierarten, Kurzzeichen zerlegen, Merktafel, Marken in der Lagerung. Eigene Motive.
import { C, blatt, drehsinn, el, kraft, line, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import * as N from './bilder-abgleich';

export type S = SVGSVGElement;
type A = Record<string, string | number>;
const GELB = '#e0b400', WEICH = '#ffe98a';
const HOF = { stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };
export const ROT = '#d32f2f';

/** Gelber Ring um eine Stelle: «hierhin schauen». */
export const ring = (b: Bild, x: number, y: number, rx = 24, ry = rx): Bild =>
  dazu(b, (s) => s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: GELB, 'stroke-width': 4.5 })));
/** Kurzer Text ins Bild (weisser Hof). */
export const wort = (b: Bild, x: number, y: number, t: string, o: A = {}): Bild =>
  dazu(b, (s) => { txt(s, x, y, t, { 'font-size': 21, 'text-anchor': 'middle', 'font-weight': 600, ...HOF, ...o }); });
/** Gelb hinterlegte Fläche (über das Bild multipliziert). */
export const feld = (b: Bild, x: number, y: number, w: number, h: number): Bild =>
  dazu(b, (s) => s.append(el('rect', { x, y, width: w, height: h, fill: WEICH, stroke: GELB, 'stroke-width': 2, style: 'mix-blend-mode:multiply' })));
/** Haken (gut) oder Kreuz (falsch). */
export const marke = (b: Bild, x: number, y: number, gut: boolean, r = 13): Bild => dazu(b, (s) => {
  s.append(el('path', {
    d: gut ? `M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}` : `M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`,
    fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 5, 'stroke-linecap': 'round',
  }));
});

// ===================== Lager im Schnitt =====================
export const axialLager = (t: B.Typ) => t === 'axialrille' || t === 'axialpendel';
const INNEN = '#2f7fd0', AUSSEN = '#ef8a1d';
/** Ringe einfärben: Teil auf der Welle blau, Teil im Gehäuse orange. */
export const ringeFarbig = (b: Bild, t: B.Typ, welche: 'innen' | 'aussen' | 'beide' = 'beide', namen = true): Bild => dazu(b, (s) => {
  const muster = [ref(s, 'hat'), ref(s, 'hat2')];
  s.querySelectorAll('g').forEach((g) => {
    const r = [...g.children].filter((e) => muster.includes(e.getAttribute('fill') ?? ''));
    if (r.length !== 2) return;
    const [i, a] = t === 'axialpendel' ? [r[1], r[0]] : r;
    for (const [e, f, w] of [[i, INNEN, 'innen'], [a, AUSSEN, 'aussen']] as [Element, string, string][]) {
      if (welche !== 'beide' && welche !== w) continue;
      const k = e.cloneNode() as Element;
      k.setAttribute('fill', f); k.setAttribute('fill-opacity', '0.5');
      e.after(k);
    }
  });
  if (!namen) return;
  const n = (x: number, y: number, w: string, f: string, zx: number, zy: number, end: boolean) => {
    line(s, end ? x + 5 : x - 5, y - 7, zx, zy, { 'stroke-width': 1.2 });
    txt(s, x, y, w, { 'font-size': 21, 'font-weight': 600, fill: f, 'text-anchor': end ? 'end' : 'start' });
  };
  const ti = '#1d5a9e', ta = '#a3520a';
  if (t === 'axialrille') {
    if (welche !== 'aussen') n(240, 60, 'Wellenscheibe', ti, 284, 62, true);
    if (welche !== 'innen') n(400, 45, 'Gehäusescheibe', ta, 356, 42, false);
  } else if (t === 'axialpendel') {
    if (welche !== 'innen') n(240, 50, 'Gehäusescheibe', ta, 276, 50, true);
    if (welche !== 'aussen') n(400, 105, 'Wellenscheibe', ti, 364, 100, false);
  } else {
    if (welche !== 'innen') n(410, 46, 'Aussenring', ta, t === 'nadel' ? 370 : 364, t === 'nadel' ? 60 : 42, false);
    if (welche !== 'aussen') n(410, 104, 'Innenring', ti, 366, t === 'nadel' ? 95 : 101, false);
  }
});
/** Neigung der Drucklinie gegen die Senkrechte zur Achse (Grad, wie im Bild gezeichnet). */
export const DRUCK: Record<B.Typ, number> = { rille: 0, zylinder: 0, nadel: 0, kegel: 18, schraeg: 30, pendelrolle: 15, axialrille: 90, axialpendel: 45 };
/** Drucklinie(n) durch den Wälzkörper, oben und unten. cx = Mitte des Lagers im Bild. */
export const drucklinie = (b: Bild, t: B.Typ, cx = 320, L = 52): Bild => dazu(b, (s) => {
  const r = t === 'nadel' ? 71 : t === 'pendelrolle' ? 85 : t === 'axialrille' ? 82 : 80, w = (DRUCK[t] * Math.PI) / 180;
  const zug = (x: number, k: number) => [1, -1].forEach((q) => {
    const y = 150 - q * r, dx = k * L * Math.sin(w), dy = q * L * Math.cos(w);
    line(s, x - dx, y - dy, x + dx, y + dy, { stroke: C.F, 'stroke-width': 2.6, 'stroke-dasharray': '8 5' });
  });
  if (t === 'pendelrolle') { zug(cx - 23, 1); zug(cx + 23, -1); } else zug(cx, 1);
});
const KP: Record<B.Typ, [number, number, number, number]> = {
  rille: [320, 70, 28, 28], zylinder: [320, 70, 46, 27], nadel: [320, 79, 56, 16], kegel: [320, 70, 50, 32], schraeg: [320, 70, 28, 28],
  pendelrolle: [320, 65, 56, 26], axialrille: [320, 68, 28, 28], axialpendel: [320, 70, 38, 36],
};
/** Wälzkörper oben einkreisen. */
export const koerper = (b: Bild, t: B.Typ, cx = 320): Bild => ring(b, KP[t][0] - 320 + cx, KP[t][1], KP[t][2], KP[t][3]);
/** Stellen einkreisen, die über die Axialkraft entscheiden: glatter Ring, Schultern, Scheiben, kugelige Bahn. */
export const stuetze = (b: Bild, t: B.Typ, cx = 320): Bild => {
  const P: Record<B.Typ, [number, number, number, number][]> = {
    rille: [[285, 58, 20, 13], [355, 58, 20, 13], [285, 82, 20, 13], [355, 82, 20, 13]],
    zylinder: [[320, 95, 58, 15]], nadel: [[320, 95, 62, 13]],
    kegel: [[320, 92, 58, 18]], schraeg: [[286, 58, 22, 14], [354, 82, 22, 14]],
    pendelrolle: [[320, 74, 14, 14], [320, 47, 58, 13]], axialrille: [[293, 82, 17, 38], [347, 68, 17, 38]], axialpendel: [[299, 50, 34, 34], [341, 90, 34, 34]],
  };
  return P[t].reduce((x, [a, y, rx, ry]) => ring(x, a - 320 + cx, y, rx, ry), b);
};
/** Lager im Schnitt mit den Pfeilen, einzeln wählbar. */
export const mitPfeilen = (t: B.Typ, w: 'r' | 'a' | 'ra', name = false): Bild => () => {
  const s = B.lagerSchnitt(t, { name }), k = B.KRAFT[t];
  B.lagerPfeile(s, s, 320, w.includes('r') ? k.r : 0, w.includes('a') ? B.RICHTUNG[t] : null, k.a, { labels: true });
  return s;
};

// ===================== Merktafel =====================
/** Zweispaltige Tafel. sicht = so viele Zeilen zeigen (Höhe bleibt gleich), mark = Zeile gelb. */
export const tafel = (kopf: string, zeilen: [string, string?][], o: { sicht?: number; mark?: number | number[]; x2?: number; haken?: (boolean | null)[] } = {}): Bild => () => {
  const zh = 44, y0 = 56, s = blatt(y0 + zeilen.length * zh + 12, kopf), m = o.mark === undefined ? [] : [o.mark].flat();
  txt(s, 20, 36, kopf, { 'font-size': 23, 'font-weight': 700 });
  s.append(el('rect', { x: 10, y: y0, width: 620, height: zeilen.length * zh, fill: '#f7f9fc', stroke: C.GRAU, 'stroke-width': 1.4 }));
  zeilen.forEach(([a, b], i) => {
    const y = y0 + i * zh;
    if (m.includes(i)) s.append(el('rect', { x: 10, y, width: 620, height: zh, fill: WEICH, stroke: GELB, 'stroke-width': 2 }));
    if (i) line(s, 10, y, 630, y, { stroke: '#b8c2ce' });
    if (i >= (o.sicht ?? 99)) return;
    txt(s, 22, y + 30, a, { 'font-size': 21, 'font-weight': b === undefined ? 400 : 600 });
    if (b !== undefined) txt(s, o.x2 ?? 260, y + 30, b, { 'font-size': 21 });
    const h = o.haken?.[i];
    if (h !== undefined && h !== null) marke(() => s, 606, y + 22, h, 11)();
  });
  return s;
};

// ===================== Gleitlager und Wälzlager von der Stirnseite =====================
const kreis = (s: S, cx: number, cy: number, r: number, fill: string, w = 1.7) => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': w }));
const OEL = '#f6dc8a', RINGF = '#d5d9df', WELLE = '#a9cbee', BRONZE = '#dfb27a', KUGEL = '#f4f7fb';
function waelzStirn(s: S, cx: number, cy: number, zwischen = '#fff') {
  kreis(s, cx, cy, 96, RINGF); kreis(s, cx, cy, 80, zwischen); kreis(s, cx, cy, 52, RINGF); kreis(s, cx, cy, 37, WELLE);
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + Math.PI / 2; kreis(s, cx + 66 * Math.cos(a), cy + 66 * Math.sin(a), 13, KUGEL, 1.4); }
}
/** Links Gleitlager (Buchse, Ölspalt übertrieben), rechts Wälzlager. g, w = Stichworte darunter. */
export const vergleich = (o: { g?: string[]; w?: string[]; mark?: 'g' | 'w' | 'gw'; platz?: number } = {}): Bild => () => {
  const n = Math.max(o.platz ?? 0, o.g?.length ?? 0, o.w?.length ?? 0), s = blatt(262 + n * 30, 'Gleitlager und Wälzlager von der Stirnseite'), cy = 142;
  if (o.mark?.includes('g')) s.append(el('rect', { x: 8, y: 6, width: 308, height: 250 + n * 30, rx: 8, fill: '#fff7d6', stroke: GELB, 'stroke-width': 3 }));
  if (o.mark?.includes('w')) s.append(el('rect', { x: 324, y: 6, width: 308, height: 250 + n * 30, rx: 8, fill: '#fff7d6', stroke: GELB, 'stroke-width': 3 }));
  txt(s, 162, 32, 'Gleitlager', { 'font-size': 23, 'font-weight': 700, 'text-anchor': 'middle' });
  txt(s, 478, 32, 'Wälzlager', { 'font-size': 23, 'font-weight': 700, 'text-anchor': 'middle' });
  kreis(s, 162, cy, 96, BRONZE); kreis(s, 162, cy, 66, OEL); kreis(s, 162, cy + 7, 58, WELLE);
  waelzStirn(s, 478, cy);
  drehsinn(s, 162, cy + 7, 34, true); drehsinn(s, 478, cy, 22, true, -90, 130);
  [[o.g, 162], [o.w, 478]].forEach(([l, x]) => (l as string[] | undefined)?.forEach((t, i) =>
    txt(s, x as number, 270 + i * 30, t, { 'font-size': 21, 'text-anchor': 'middle' })));
  return s;
};

// ===================== Schmierarten =====================
export type Schmier = 'Fettschmierung' | 'Ölbadschmierung' | 'Ölumlaufschmierung' | 'Ölnebelschmierung';
export const SCHMIER: Schmier[] = ['Fettschmierung', 'Ölbadschmierung', 'Ölumlaufschmierung', 'Ölnebelschmierung'];
/** Schema: Lager von der Stirnseite im Gehäuse, Schmierstoff gelb. */
export const schmier = (a: Schmier | null): Bild => () => {
  const s = blatt(290, a ?? 'Lager im Gehäuse'), cx = 200, cy = 145, D = '#8a5a00', F = '#f0b93a';
  s.append(el('rect', { x: cx - 122, y: cy - 122, width: 244, height: 244, rx: 8, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.7 }));
  const w = (x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 21, fill: D, 'font-weight': 600, ...o });
  const pf = (d: string) => s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }));
  waelzStirn(s, cx, cy, a === 'Fettschmierung' ? F : '#fff');
  if (a === 'Fettschmierung') { line(s, cx + 60, cy - 46, 370, 70, { 'stroke-width': 1.3 }); w(376, 76, 'Fett bleibt im Lager'); w(376, 106, 'keine Leitung, kein Ölstand', { fill: C.GRAU }); }
  if (a === 'Ölbadschmierung') {
    const h = 66, b = Math.sqrt(80 * 80 - h * h);
    s.append(el('path', { d: `M${cx - b},${cy + h} A80,80 0 0 0 ${cx + b},${cy + h} Z`, fill: F, 'fill-opacity': 0.75 }));
    line(s, cx - b, cy + h, cx + b, cy + h, { stroke: D, 'stroke-width': 2.4 });
    line(s, cx + b, cy + h, 360, cy + 40, { 'stroke-width': 1.3 });
    w(366, cy + 46, 'Ölstand: Mitte der'); w(366, cy + 74, 'untersten Kugel');
  }
  if (a === 'Ölumlaufschmierung') {
    pf(`M${cx},${cy + 80} L${cx},280 L520,280 L520,232`);
    [['Pumpe', 180], ['Filter', 112], ['Kühler', 44]].forEach(([t, y]) => {
      s.append(el('rect', { x: 455, y: +y, width: 130, height: 46, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 1.7 }));
      txt(s, 520, +y + 31, t as string, { 'font-size': 21, 'text-anchor': 'middle' });
    });
    pf('M520,180 L520,162'); pf('M520,112 L520,94'); pf(`M455,56 L345,56 L345,${cy - 60} L${cx + 58},${cy - 44}`);
  }
  if (a === 'Ölnebelschmierung') {
    for (let i = 0; i < 46; i++) { const r = 56 + ((i * 7) % 21), q = i * 2.4; s.append(el('circle', { cx: cx + r * Math.cos(q), cy: cy + r * Math.sin(q), r: 2.2, fill: D })); }
    pf(`M480,60 L345,60 L${cx + 66},${cy - 38}`);
    for (let i = 0; i < 14; i++) s.append(el('circle', { cx: 360 + i * 9, cy: 46 + ((i * 13) % 28), r: 2.2, fill: D }));
    w(490, 56, 'Druckluft'); w(490, 84, 'mit Öltropfen');
  }
  return s;
};

// ===================== Kurzzeichen zerlegen =====================
/** Zeichen in Kästchen, darunter die Bedeutung (Zeilen). sicht = wie viele Bedeutungen sichtbar sind. */
export const zerlegt = (teile: [string, string[]][], o: { zeig?: number[]; mark?: number } = {}): Bild => () => {
  const zl = Math.max(...teile.map((t) => t[1].length)), s = blatt(134 + zl * 27, 'Kurzzeichen zerlegt'), n = teile.length, bw = 620 / n;
  teile.forEach(([z, t], i) => {
    const cx = 10 + bw * (i + 0.5), w = Math.min(bw - 14, Math.max(60, z.length * 25 + 26));
    s.append(el('rect', { x: cx - w / 2, y: 20, width: w, height: 62, rx: 6, fill: o.mark === i ? WEICH : '#eef2f7', stroke: o.mark === i ? GELB : C.INK, 'stroke-width': o.mark === i ? 3.5 : 1.6 }));
    txt(s, cx, 65, z, { 'font-size': 38, 'font-weight': 700, 'text-anchor': 'middle' });
    if (o.zeig && !o.zeig.includes(i)) return;
    line(s, cx, 82, cx, 96, { 'stroke-width': 1.4 });
    t.forEach((x, j) => txt(s, cx, 118 + j * 27, x, { 'font-size': 21, 'text-anchor': 'middle' }));
  });
  return s;
};

// ===================== Lagerung im Halbschnitt (Bild N.lagerung / N.lagerungNU) =====================
export type Stelle = 'schulter' | 'deckel' | 'bund' | 'mutter' | 'koerper' | 'aussen' | 'innen';
const LK = 1.78;
/** Bildpunkt zu einem Punkt des Grundbilds (Angabe für die rechte Seite, i = 0 spiegelt nach links). */
const LP = (i: number, x: number, y: number): [number, number] => [320 + (i ? 1 : -1) * (x - 188 - 226) * LK, 390 + (y - 262) * LK];
const STELLE: Record<Stelle, [number, number, number, number]> = {
  schulter: [430, 154, 24, 26], deckel: [495, 154, 24, 26], bund: [434, 201, 20, 24], mutter: [498, 204, 24, 28], koerper: [462, 180, 36, 36],
  aussen: [462, 158, 62, 24], innen: [462, 202, 62, 24],
};
/** Stellen am Lager der Seite i (0 = links, 1 = rechts) einkreisen. */
export const amLager = (b: Bild, i: number, ...st: Stelle[]): Bild =>
  st.reduce((x, k) => { const [px, py, rx, ry] = STELLE[k], [a, y] = LP(i, px, py); return ring(x, a, y, rx, ry); }, b);
export const markeAm = (b: Bild, i: number, st: Stelle, gut: boolean): Bild => { const [a, y] = LP(i, STELLE[st][0], STELLE[st][1]); return marke(b, a, y, gut); };
/** Name über der Lagerstelle i. */
export const nameAm = (b: Bild, i: number, t: string, farbe: string = C.INK): Bild => wort(b, i ? 460 : 180, 62, t, { fill: farbe });

// ===================== Drehender Ring und Last (Umfangslast / Punktlast) =====================
/** Lager von der Stirnseite. dreht = welcher Ring dreht, last = fest (zeigt nach unten) oder umlaufend (dreht mit). treffer = getroffene Stellen zeigen. */
export const lastBild = (dreht: 'innen' | 'aussen', o: { treffer?: 'innen' | 'aussen' | 'beide'; text?: string[]; um?: boolean } = {}): Bild => () => {
  const s = blatt(300, 'Last auf den Lagerringen'), cx = 180, cy = 150, M = '#e0218a';
  if (dreht === 'innen') s.append(el('rect', { x: cx - 126, y: cy - 126, width: 252, height: 252, rx: 8, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.7 })); else kreis(s, cx, cy, 124, '#bcd6c0');
  waelzStirn(s, cx, cy);
  const umf = (r: number) => s.append(el('circle', { cx, cy, r, fill: 'none', stroke: M, 'stroke-width': 7 }));
  const punkt = (r: number) => { const a = Math.PI / 2, d = 0.42, p = (w: number) => `${(cx + r * Math.cos(w)).toFixed(1)},${(cy + r * Math.sin(w)).toFixed(1)}`; s.append(el('path', { d: `M${p(a - d)} A${r},${r} 0 0 1 ${p(a + d)}`, fill: 'none', stroke: M, 'stroke-width': 8 })); };
  const ring1 = (w: 'innen' | 'aussen') => {
    const r = w === 'innen' ? 48 : 84;
    // Dreht der Ring gegenüber der Last, wird er rundherum getroffen. Die Last steht (oder läuft mit der Welle um: um).
    if ((w === dreht) !== !!o.um) umf(r); else punkt(r);
  };
  if (o.treffer === 'beide') { ring1('innen'); ring1('aussen'); } else if (o.treffer) ring1(o.treffer);
  if (dreht === 'innen') drehsinn(s, cx, cy, 25, true, -90, 130); else drehsinn(s, cx, cy, 110, true, -90, 80);
  kraft(s, cx, cy, cx, cy + 58);
  txt(s, cx + 8, cy + 26, 'F', { fill: C.F, 'font-size': 21, 'font-weight': 700, ...HOF });
  (o.text ?? []).forEach((t, i) => txt(s, 325, 96 + i * 32, t, { 'font-size': 21, fill: /last/i.test(t) ? M : C.INK, 'font-weight': /last/i.test(t) ? 700 : 400 }));
  return s;
};

/** Zwei Lager im Schnitt nebeneinander mit Namen. gut = welches passt (Haken), das andere bekommt ein Kreuz. */
export const paar = (a: B.Typ, b: B.Typ, gut?: 0 | 1): Bild => {
  const p: Bild = () => B.zweiLager(a, b, { name: true });
  return gut === undefined ? p : marke(marke(p, 262, 30, gut === 0), 582, 30, gut === 1);
};
export { B, N, C };
