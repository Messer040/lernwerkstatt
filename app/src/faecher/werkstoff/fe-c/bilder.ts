// Eigene Bilder zum Kapitel «Eisen-Kohlenstoff-Diagramm und Gefüge» (keine Buchbilder).
// Wiederverwendbar: stahlecke, fecGanz, gitterBild, schliff, abkuehlkurve, baufehler, legierung.
import { blatt, C, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { textBreite } from '../../mathe/formelsatz';
import { C_E, C_S, FELD, GS_PTS, LIQ_PTS, PUNKT, SCHMIEDE, SE_PTS, T_ECF, T_PSK, gsk, haertetemp, type Feld, type Gitter, type PunktName } from './diagramm';

const FILL: Partial<Record<Feld, string>> = {
  S: '#fff7dd', SA: '#fdeec0', SZ: '#fde6c4', A: '#fdf0c4', AF: '#f9dc9a', F: '#f3c98f', AZ: '#f9d3bd', AZL: '#f7c9b8', LZo: '#f3bfb5',
  FP: '#efcfae', P: '#f0b9a6', PZ: '#eeb4a6', PZL: '#e9aca2', LZu: '#e2a8a6',
};
const pts = (a: [number, number][]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (s: SVGSVGElement, p: [number, number][], fill: string) => s.append(el('polygon', { points: pts(p), fill, stroke: 'none' }));
const kurve = (f: (c: number) => number, a: number, b: number, n = 24) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map((c) => [c, f(c)] as [number, number]);
const ip = (p: [number, number][], x: number) => {
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (x - p[i - 1][0])) / (p[i][0] - p[i - 1][0]);
  return p[p.length - 1][1];
};

export type Linie = 'GS' | 'SE' | 'PSK' | 'GP' | 'AC' | 'AE' | 'ECF' | 'CD';

export interface DiaOpt {
  /** Punkt (C in %, T in °C) markieren */
  mark?: { c: number; t: number; frage?: boolean };
  /** Felder beschriften (Standard: ja) */
  felder?: boolean;
  /** Buchstaben der Punkte (Standard: ja) */
  punkte?: boolean;
  /** Dieser Punkt bekommt «?» statt Buchstabe */
  frageP?: PunktName;
  /** Linie violett hervorheben, mit «?» statt Namen, wenn frageL */
  linie?: Linie;
  frageL?: boolean;
  /** senkrechte Linie bei C mit Härtetemperatur (Stahlecke) */
  haerte?: { c: number; zeige?: boolean };
  /** senkrechter Weg beim Abkühlen/Erwärmen */
  weg?: { c: number; von: number; bis: number };
  /** Felder mit «?» statt Namen */
  ohneNamen?: boolean;
}

/** Feldnamen neben die senkrechte Linie (Weg, Härten, Punkt) und neben die waagrechte Ablese-Linie rücken.
 *  Texte mit gleicher Mitte (zwei Zeilen) bleiben beisammen. */
function ausweichen(texte: SVGTextElement[], X: (c: number) => number, Y: (t: number) => number, o: DiaOpt) {
  const c = o.weg?.c ?? o.haerte?.c ?? o.mark?.c;
  if (c === undefined) return;
  const xv = X(c), oben = Y(o.weg ? Math.max(o.weg.von, o.weg.bis) : o.mark?.t ?? T_ECF), unten = Y(o.weg ? Math.min(o.weg.von, o.weg.bis) : 500), y = (t: Element) => Number(t.getAttribute('y'));
  if (o.mark) for (const x of new Set(texte.map((t) => t.getAttribute('x')))) {
    // Zeilen desselben Felds (gleiche Mitte, dicht untereinander) zusammen über oder unter die Ablese-Linie
    const alle = texte.filter((t) => t.getAttribute('x') === x);
    const g = alle.filter((t) => alle.some((u) => Math.abs(y(u) - 6 - oben) < 14) && Math.abs(y(t) - oben) < 50);
    if (!g.length || Number(x) - textBreite(g[0].textContent ?? '', 17.5) / 2 >= xv) continue;
    const y1 = Math.min(...g.map(y)), yn = Math.max(...g.map(y)), tief = Y(o.mark.t > T_PSK ? T_PSK : 500);
    const dy = oben + 24 + (yn - y1) + 4 < tief ? oben + 24 - y1 : oben - 15 - yn;
    g.forEach((t) => t.setAttribute('y', String(y(t) + dy)));
  }
  for (const x of new Set(texte.map((t) => t.getAttribute('x')))) {
    const g = texte.filter((t) => t.getAttribute('x') === x && y(t) > oben - 4 && y(t) - 14 < unten && t.getAttribute('text-anchor') === 'middle');
    if (!g.length) continue;
    const b = Math.max(...g.map((t) => textBreite(t.textContent ?? '', 17.5))) / 2 + 8, d = Number(x) - xv;
    if (Math.abs(d) >= b) continue;
    // nach der näheren Seite, links aber nur mit Platz bis zur Achse
    const nx = d < 0 && xv - 2 * b > X(0) ? xv - b : xv + b;
    g.forEach((t) => t.setAttribute('x', nx.toFixed(1)));
  }
}

// ---------------------------------------------------------------- Stahlecke
/** Stahlecke des Fe-C-Diagramms (0 … 2,06 % C, 500 … 1200 °C) wie TB S. 166 und FK S. 373. */
export function stahlecke(o: DiaOpt = {}) {
  const s = blatt(470, 'Stahlecke des Eisen-Kohlenstoff-Diagramms');
  const X = (c: number) => 92 + (c / 2.1) * 520;
  const Y = (t: number) => 395 - ((t - 500) / 700) * 360;
  const T0 = 500, T1 = 1200;
  const gsK = kurve((c) => ip(GS_PTS, c), 0, C_S);
  const seK = kurve((c) => ip(SE_PTS, c), C_S, C_E);
  const P = (a: [number, number][]) => a.map(([c, t]) => [X(c), Y(t)] as [number, number]);
  // Felder
  poly(s, P([[0, T0], [C_S, T0], [C_S, T_PSK], [0.02, T_PSK], [0.004, T0]]), FILL.FP!);
  poly(s, P([[C_S, T0], [2.1, T0], [2.1, T_PSK], [C_S, T_PSK]]), FILL.PZ!);
  poly(s, P([[0, T1], [2.1, T1], [2.1, T_ECF], [C_E, T_ECF], ...[...seK].reverse(), ...[...gsK].reverse()]), FILL.A!);
  poly(s, P([[0, 911], ...gsK.filter(([c]) => c > 0), [0.02, T_PSK]]), FILL.AF!);
  poly(s, P([...seK, [2.1, T_ECF], [2.1, T_PSK]]), FILL.AZ!);
  poly(s, P([[0, 911], [0.02, T_PSK], [0.004, T0], [0, T0]]), FILL.F!);
  // Raster
  for (let t = 500; t <= 1200; t += 100) {
    line(s, X(0), Y(t), X(2.1), Y(t), { stroke: '#000', 'stroke-opacity': 0.12 });
    if (t !== 700) txt(s, X(0) - 8, Y(t) + 6, String(t), { 'font-size': 17.5, 'text-anchor': 'end', fill: C.GRAU });
  }
  for (let c = 0; c <= 2.0001; c += 0.2) {
    line(s, X(c), Y(500), X(c), Y(1200), { stroke: '#000', 'stroke-opacity': 0.12 });
    if (Math.abs(c - 0.8) > 0.01) txt(s, X(c), Y(500) + 22, fmt(c, 1), { 'font-size': 17.5, 'text-anchor': 'middle', fill: C.GRAU });
  }
  txt(s, X(0.8), Y(500) + 22, '0,8', { 'font-size': 17.5, 'text-anchor': 'middle', 'font-weight': 700 });
  txt(s, X(0) - 8, Y(T_PSK) + 6, '723', { 'font-size': 17.5, 'text-anchor': 'end', 'font-weight': 700 });
  line(s, X(0), Y(500), X(2.1), Y(500), { stroke: C.INK, 'stroke-width': 1.5 });
  line(s, X(0), Y(500), X(0), Y(1200), { stroke: C.INK, 'stroke-width': 1.5 });
  txt(s, X(0) - 8, Y(1200) - 10, '°C', { 'font-size': 17.5, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X(1.05), Y(500) + 48, 'Kohlenstoffgehalt in %', { 'font-size': 17, 'text-anchor': 'middle', fill: C.GRAU });
  // Linien
  const L = { fill: 'none', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' };
  s.append(el('polyline', { points: pts(P(gsK)), ...L }));
  s.append(el('polyline', { points: pts(P(seK)), ...L }));
  line(s, X(0.02), Y(T_PSK), X(2.1), Y(T_PSK), { stroke: C.INK, 'stroke-width': 2.6 });
  s.append(el('polyline', { points: pts(P([[0, 911], [0.02, T_PSK], [0.004, T0]])), ...L, 'stroke-width': 2 }));
  // Hervorgehobene Linie
  if (o.linie) {
    const H = { fill: 'none', stroke: C.R, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': 0.85 };
    const wo: Partial<Record<Linie, [number, number][]>> = { GS: gsK, SE: seK, PSK: [[0.02, T_PSK], [2.1, T_PSK]], GP: [[0, 911], [0.02, T_PSK]] };
    const w = wo[o.linie];
    if (w) s.append(el('polyline', { points: pts(P(w)), ...H }));
  }
  // Felder beschriften
  if (o.felder !== false) {
    const n = (f: Feld, z: string) => (o.ohneNamen ? '?' : z || FELD[f].name);
    const F = { 'font-size': 17, 'text-anchor': 'middle', fill: C.INK };
    const vor = s.querySelectorAll('text').length;
    txt(s, X(1.15), Y(1060), n('A', 'Austenit'), { ...F, 'font-weight': 600 });
    if (o.ohneNamen) {
      txt(s, X(0.2), Y(770), '?', F);
      txt(s, X(1.65), Y(820), '?', F);
      txt(s, X(0.38), Y(610), '?', F);
      txt(s, X(1.45), Y(610), '?', F);
    } else {
      txt(s, X(0.03), Y(1160), 'Austenit + Ferrit', { ...F, 'text-anchor': 'start' });
      // steht dort schon die senkrechte Linie, geht der Hinweis links daran vorbei
      const daneben = o.weg ? o.weg.c < 0.4 : o.haerte ? o.haerte.c < 0.25 : false, [hx, hz, ht] = daneben ? [0.13, 0.13, 800] : [0.35, 0.2, 780];
      line(s, X(hx), Y(1138), X(hz), Y(ht), { stroke: C.INK });
      s.append(el('circle', { cx: X(hz), cy: Y(ht), r: 3, fill: C.INK }));
      // steht eine senkrechte Linie im Feld, das lange Wort trennen, damit es daneben Platz hat
      const cs = o.weg?.c ?? o.haerte?.c ?? o.mark?.c ?? 0, kz = cs > 1.05 && cs < 1.9 ? ['Korngrenzen-', 'zementit'] : ['Korngrenzenzementit'];
      ['Austenit +', ...kz].forEach((z, i) => txt(s, X(1.62), Y((kz.length > 1 ? 870 : 850) - 35 * i), z, F));
      txt(s, X(0.38), Y(630), 'Ferrit +', F);
      txt(s, X(0.38), Y(595), 'Perlit', F);
      ['Perlit +', ...kz].forEach((z, i) => txt(s, X(1.45), Y((kz.length > 1 ? 650 : 630) - 35 * i), z, F));
      if (!o.haerte) txt(s, X(0.8), Y(535), 'Perlit', { ...F, 'font-weight': 600 });
      if (!o.haerte) line(s, X(0.8), Y(560), X(0.8), Y(T_PSK) + 4, { stroke: C.INK, 'stroke-dasharray': '4 4' });
    }
    ausweichen([...s.querySelectorAll('text')].slice(vor), X, Y, o);
  }
  // Punkte
  const pk = (n: PunktName, dx: number, dy: number) => {
    const p = PUNKT[n];
    s.append(el('circle', { cx: X(p.c), cy: Y(p.t), r: 4.5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    if (o.punkte === false) return;
    txt(s, X(p.c) + dx, Y(p.t) + dy, o.frageP === n ? '?' : n, { 'font-size': 19, 'font-weight': 700, fill: o.frageP === n ? C.R : C.INK });
  };
  pk('G', 9, -6); pk('P', 8, 22); pk('S', -6, 24); pk('E', -24, -8);
  if (o.punkte !== false) txt(s, X(2.1) - 18, Y(T_PSK) - 9, o.frageP === 'K' ? '?' : 'K →', { 'font-size': 19, 'font-weight': 700, 'text-anchor': 'end', fill: o.frageP === 'K' ? C.R : C.INK });
  // Härtetemperatur
  if (o.haerte) {
    const c = o.haerte.c, tg = gsk(c), th = haertetemp(c);
    const band = kurve((x) => gsk(x) + 30, 0, 2.06).map(([x, t]) => [X(x), Y(t)] as [number, number]);
    const band2 = kurve((x) => gsk(x) + 50, 0, 2.06).map(([x, t]) => [X(x), Y(t)] as [number, number]).reverse();
    poly(s, [...band, ...band2], 'rgba(106,63,181,0.25)');
    line(s, X(c), Y(500), X(c), Y(o.haerte.zeige ? th : tg), { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' });
    s.append(el('circle', { cx: X(c), cy: Y(tg), r: 5.5, fill: C.L }));
    txt(s, X(c) + (c > 1.4 ? -10 : 10), Y(513), `C = ${fmt(c, 2)} %`, { 'font-size': 18, fill: C.L, 'font-weight': 700, 'text-anchor': c > 1.4 ? 'end' : 'start' });
    if (o.haerte.zeige) {
      s.append(el('circle', { cx: X(c), cy: Y(th), r: 5.5, fill: C.R }));
      txt(s, X(c) + 10, Y(th) - 12, `${th} °C`, { 'font-size': 18, fill: C.R, 'font-weight': 700 });
    }
  }
  // Weg
  if (o.weg) {
    const { c, von, bis } = o.weg;
    line(s, X(c), Y(von), X(c), Y(bis), { stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') });
    const links = c > 1.75 || (c > 0.6 && c < 1.4); // sonst treffen «Austenit» oder die Linie S–E den Text
    txt(s, X(c) + (links ? -10 : 10), Y(von) + 6, `${fmt(c, 2)} % C`, { 'font-size': 18, fill: C.L, 'font-weight': 700, 'text-anchor': links ? 'end' : 'start' });
  }
  if (o.mark) markiere(s, X, Y, o.mark, 0);
  return s;
}

function markiere(s: SVGSVGElement, X: (c: number) => number, Y: (t: number) => number, m: { c: number; t: number; frage?: boolean }, cMin: number) {
  const x = X(m.c), y = Y(m.t);
  line(s, X(cMin), y, x, y, { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
  line(s, x, y, x, Y(500), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
  s.append(el('circle', { cx: x, cy: y, r: 9, fill: 'rgba(29,90,158,0.2)', stroke: C.L, 'stroke-width': 2.5 }));
  s.append(el('circle', { cx: x, cy: y, r: 3, fill: C.L }));
  // Buchstabe G über die Ablese-Linie heben
  s.querySelectorAll('text').forEach((t) => { if (t.textContent === 'G' && Math.abs(Number(t.getAttribute('y')) - 6 - y) < 11) t.setAttribute('y', String(y - 7)); });
  if (m.frage) s.querySelectorAll('text').forEach((t) => {
    if (t.textContent === '?' && Math.hypot(Number(t.getAttribute('x')) - x, Number(t.getAttribute('y')) - y) < 75) t.remove();
  });
  if (m.frage) txt(s, x + 13, y - 10, '?', { 'font-size': 22, 'font-weight': 700, fill: C.L });
}

// ---------------------------------------------------------------- ganzes Diagramm
/** Ganzes Eisen-Kohlenstoff-Diagramm (0 … 6,67 % C, 500 … 1600 °C) wie FK S. 372 und TB S. 165, Felder abgekürzt. */
export function fecGanz(o: DiaOpt = {}) {
  const s = blatt(535, 'Eisen-Kohlenstoff-Zustandsdiagramm');
  const X = (c: number) => 80 + (c / 6.67) * 530;
  const Y = (t: number) => 422 - ((t - 500) / 1100) * 385;
  const P = (a: [number, number][]) => a.map(([c, t]) => [X(c), Y(t)] as [number, number]);
  const liq = kurve((c) => ip(LIQ_PTS, c), 0, 6.67, 40);
  // Felder
  poly(s, P([[0, 1600], [6.67, 1600], ...liq.slice().reverse()]), FILL.S!);
  poly(s, P([...liq.filter(([c]) => c <= 4.3), [C_E, T_ECF]]), FILL.SA!);
  poly(s, P([...liq.filter(([c]) => c >= 4.3), [6.67, T_ECF]]), FILL.SZ!);
  poly(s, P([[0, 1536], [C_E, T_ECF], ...SE_PTS.slice().reverse(), ...GS_PTS.slice().reverse()]), FILL.A!);
  poly(s, P([[0, 911], [0.02, T_PSK], ...GS_PTS.filter(([c]) => c > 0.02).reverse()]), FILL.AF!);
  poly(s, P([...SE_PTS, [C_E, T_PSK]]), FILL.AZ!);
  poly(s, P([[C_E, T_ECF], [4.3, T_ECF], [4.3, T_PSK], [C_E, T_PSK]]), FILL.AZL!);
  poly(s, P([[4.3, T_ECF], [6.67, T_ECF], [6.67, T_PSK], [4.3, T_PSK]]), FILL.LZo!);
  poly(s, P([[0, 500], [C_S, 500], [C_S, T_PSK], [0.02, T_PSK]]), FILL.FP!);
  poly(s, P([[C_S, 500], [C_E, 500], [C_E, T_PSK], [C_S, T_PSK]]), FILL.PZ!);
  poly(s, P([[C_E, 500], [4.3, 500], [4.3, T_PSK], [C_E, T_PSK]]), FILL.PZL!);
  poly(s, P([[4.3, 500], [6.67, 500], [6.67, T_PSK], [4.3, T_PSK]]), FILL.LZu!);
  // Raster
  for (let t = 500; t <= 1600; t += 100) {
    line(s, X(0), Y(t), X(6.67), Y(t), { stroke: '#000', 'stroke-opacity': 0.1 });
    if (t === 500 || t === 1100 || t === 1300) txt(s, X(0) - 8, Y(t) + 6, String(t), { 'font-size': 17.5, 'text-anchor': 'end', fill: C.GRAU });
  }
  for (let c = 0; c <= 6; c++) {
    line(s, X(c), Y(500), X(c), Y(1600), { stroke: '#000', 'stroke-opacity': 0.1 });
    if (c !== 1 && c !== 2 && c !== 4) txt(s, X(c), Y(500) + 22, String(c), { 'font-size': 17.5, 'text-anchor': 'middle', fill: C.GRAU });
  }
  for (const [c, t] of [[0.8, '0,8'], [2.06, '2,06'], [4.3, '4,3'], [6.67, '6,67']] as [number, string][]) txt(s, X(c), Y(500) + 22, t, { 'font-size': 17.5, 'text-anchor': 'middle', 'font-weight': 700 });
  txt(s, X(0) - 8, Y(T_PSK) + 6, '723', { 'font-size': 17.5, 'text-anchor': 'end', 'font-weight': 700 });
  txt(s, X(0) - 8, Y(911) + 6, '911', { 'font-size': 17.5, 'text-anchor': 'end', 'font-weight': 700 });
  txt(s, X(0) - 8, Y(1536) + 10, '1536', { 'font-size': 17.5, 'text-anchor': 'end', 'font-weight': 700 });
  line(s, X(0), Y(500), X(6.67), Y(500), { stroke: C.INK, 'stroke-width': 1.5 });
  line(s, X(0), Y(500), X(0), Y(1600), { stroke: C.INK, 'stroke-width': 1.5 });
  txt(s, X(0) - 8, Y(1600) - 8, '°C', { 'font-size': 17.5, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X(3.3), Y(500) + 46, 'Kohlenstoffgehalt in %', { 'font-size': 17, 'text-anchor': 'middle', fill: C.GRAU });
  // Linien
  const L = { fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' };
  const ln: Record<Linie, [number, number][]> = {
    AC: liq.filter(([c]) => c <= 4.3), CD: liq.filter(([c]) => c >= 4.3), AE: [[0, 1536], [C_E, T_ECF]], ECF: [[C_E, T_ECF], [6.67, T_ECF]],
    GS: GS_PTS, SE: SE_PTS, PSK: [[0.02, T_PSK], [6.67, T_PSK]], GP: [[0, 911], [0.02, T_PSK]],
  };
  for (const k of Object.keys(ln) as Linie[]) s.append(el('polyline', { points: pts(P(ln[k])), ...L }));
  for (const c of [C_S, C_E, 4.3]) line(s, X(c), Y(c === C_S ? T_PSK : T_ECF), X(c), Y(500), { stroke: C.INK, 'stroke-dasharray': '5 4' });
  if (o.linie) s.append(el('polyline', { points: pts(P(ln[o.linie])), fill: 'none', stroke: C.R, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': 0.85 }));
  // Felder (abgekürzt, Legende unten)
  if (o.felder !== false) {
    const F = { 'font-size': 17.5, 'text-anchor': 'middle', fill: C.INK };
    const n = (z: string) => (o.ohneNamen ? '?' : z);
    const vor = s.querySelectorAll('text').length;
    txt(s, X(3.6), Y(1470), n('Schmelze'), { ...F, 'font-weight': 600 });
    txt(s, X(2.55), Y(1245), n('S + A'), F);
    txt(s, X(5.65), Y(1190), n('S + Z'), F);
    txt(s, X(0.62), Y(1020), n('Austenit'), { ...F, 'font-weight': 600 });
    txt(s, X(1.62), Y(835), n('A + KZ'), F);
    // steht der Punkt mitten im Feld, den Namen auf zwei Zeilen, damit er neben der Linie Platz hat
    const led = (t: number, z: string) => {
      const zwei = !o.ohneNamen && o.mark && Math.abs(X(o.mark.c) - X(3.15)) < 65;
      (zwei ? [`${z} + KZ`, '+ Led'] : [n(`${z} + KZ + Led`)]).forEach((q, i) => txt(s, X(3.15), Y(t) + 20 * i, q, F));
    };
    led(930, 'A');
    txt(s, X(5.5), Y(930), n('Led + Z'), F);
    txt(s, X(0.4), Y(600), n('F + P'), F);
    txt(s, X(1.43), Y(600), n('P + KZ'), F);
    led(600, 'P');
    txt(s, X(5.5), Y(600), n('Led + Z'), F);
    ausweichen([...s.querySelectorAll('text')].slice(vor), X, Y, o);
    if (!o.ohneNamen) {
      txt(s, 30, 500, 'S Schmelze · A Austenit · F Ferrit · P Perlit', { 'font-size': 17.5, fill: C.GRAU });
      txt(s, 30, 525, 'Z Zementit · KZ Korngrenzenzementit · Led Ledeburit', { 'font-size': 17.5, fill: C.GRAU });
    }
  }
  // Punkte
  const pk = (n: PunktName, dx: number, dy: number, anchor = 'start') => {
    const p = PUNKT[n];
    s.append(el('circle', { cx: X(p.c), cy: Y(p.t), r: 4.2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    if (o.punkte === false) return;
    txt(s, X(p.c) + dx, Y(p.t) + dy, o.frageP === n ? '?' : n, { 'font-size': 18, 'font-weight': 700, 'text-anchor': anchor, fill: o.frageP === n ? C.R : C.INK });
  };
  pk('A', 8, -4); pk('G', 8, -6); pk('P', 7, 21); pk('S', 4, 21); pk('E', -4, -10, 'end'); pk('C', 0, -12, 'middle'); pk('K', -8, -8, 'end'); pk('F', -8, -8, 'end'); pk('D', -8, -10, 'end');
  if (o.weg) {
    const { c, von, bis } = o.weg;
    line(s, X(c), Y(von), X(c), Y(bis), { stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') });
    txt(s, X(c) + 10, Y(bis) + 4, `${fmt(c, 2)} % C`, { 'font-size': 18, fill: C.L, 'font-weight': 700, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 }); // unterbricht die gestrichelte Feldgrenze
  }
  if (o.mark) markiere(s, X, Y, o.mark, 0);
  return s;
}

// ---------------------------------------------------------------- Kristallgitter
/** Elementarzelle krz, kfz oder hex (schräg von vorne). */
export function gitterBild(g: Gitter, o: { name?: boolean } = {}) {
  const s = blatt(340, 'Elementarzelle');
  const cx = 300, cy = 190, a = 150;
  const pr = (x: number, y: number, z: number) => [cx + (x - 0.5) * a + z * a * 0.45, cy - (y - 0.5) * a - z * a * 0.3] as [number, number];
  const atome: [number, number, number][] = [];
  const kanten: [[number, number, number], [number, number, number]][] = [];
  if (g === 'hex') {
    const ring = (y: number) => Array.from({ length: 6 }, (_, i) => [0.5 + 0.62 * Math.cos((i * Math.PI) / 3), y, 0.5 + 0.62 * Math.sin((i * Math.PI) / 3)] as [number, number, number]);
    const u = ring(-0.15), o2 = ring(1.15);
    for (let i = 0; i < 6; i++) { kanten.push([u[i], u[(i + 1) % 6]], [o2[i], o2[(i + 1) % 6]], [u[i], o2[i]]); }
    atome.push(...u, ...o2, [0.5, -0.15, 0.5], [0.5, 1.15, 0.5]);
    for (let i = 0; i < 3; i++) atome.push([0.5 + 0.36 * Math.cos(((2 * i + 1) * Math.PI) / 3), 0.5, 0.5 + 0.36 * Math.sin(((2 * i + 1) * Math.PI) / 3)]);
  } else {
    const E = [0, 1];
    for (const x of E) for (const y of E) for (const z of E) atome.push([x, y, z]);
    for (const [p, q] of [[[0, 0, 0], [1, 0, 0]], [[0, 1, 0], [1, 1, 0]], [[0, 0, 1], [1, 0, 1]], [[0, 1, 1], [1, 1, 1]], [[0, 0, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0]], [[0, 0, 1], [0, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[0, 0, 0], [0, 0, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]]] as [number, number, number][][])
      kanten.push([p, q]);
    if (g === 'krz') atome.push([0.5, 0.5, 0.5]);
    else atome.push([0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]);
  }
  for (const [p, q] of kanten) { const [x1, y1] = pr(...p), [x2, y2] = pr(...q); line(s, x1, y1, x2, y2, { stroke: C.GRAU, 'stroke-width': 1.6 }); }
  const innen = (p: [number, number, number]) => g === 'krz' ? p.every((v) => v === 0.5) : g === 'kfz' ? p.filter((v) => v === 0.5).length === 2 : p[1] === 0.5;
  atome.sort((p, q) => q[2] - p[2]);
  for (const p of atome) {
    const [x, y] = pr(...p);
    s.append(el('circle', { cx: x, cy: y, r: 15, fill: innen(p) ? '#f2b84b' : C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, 'fill-opacity': 0.95 }));
  }
  if (o.name) txt(s, 320, 330, `${g} (${g === 'krz' ? 'kubisch-raumzentriert' : g === 'kfz' ? 'kubisch-flächenzentriert' : 'hexagonal'})`, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
}

// ---------------------------------------------------------------- Schliffbilder
export type Schliff = 'ferrit' | 'perlit' | 'ferritPerlit' | 'perlitKz' | 'austenit' | 'martensit' | 'grauguss';
let seed = 1;
const zufall = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/** Streifen in einem konvexen Vieleck (Schnitt der Geraden mit den Kanten). */
function streifen(s: SVGElement, poly4: [number, number][], winkel: number, abstand: number, attrs: Record<string, string | number>) {
  const dx = Math.cos(winkel), dy = Math.sin(winkel), nx = -dy, ny = dx;
  const proj = poly4.map(([x, y]) => x * nx + y * ny);
  const lo = Math.min(...proj), hi = Math.max(...proj);
  for (let d = lo + abstand / 2; d < hi; d += abstand) {
    const ts: number[] = [];
    for (let i = 0; i < poly4.length; i++) {
      const [x1, y1] = poly4[i], [x2, y2] = poly4[(i + 1) % poly4.length];
      const p1 = x1 * nx + y1 * ny - d, p2 = x2 * nx + y2 * ny - d;
      if (p1 * p2 <= 0 && p1 !== p2) { const u = p1 / (p1 - p2); const x = x1 + u * (x2 - x1), y = y1 + u * (y2 - y1); ts.push(x * dx + y * dy); }
    }
    if (ts.length < 2) continue;
    const a = Math.min(...ts), b = Math.max(...ts);
    const bx = d * nx, by = d * ny;
    s.append(el('line', { x1: bx + a * dx, y1: by + a * dy, x2: bx + b * dx, y2: by + b * dy, ...attrs }));
  }
}

/** Schliffbild im Kreis (Mikroskop), eigenes Motiv. anteilPerlit 0…1 bei Ferrit + Perlit. */
export function schliff(art: Schliff, o: { anteilPerlit?: number; titel?: string } = {}) {
  seed = 7 + art.length * 13;
  const s = blatt(330, 'Schliffbild');
  const cx = 320, cy = 160, r = 135;
  const id = `${s.getAttribute('data-mid')}k`;
  s.append(el('clipPath', { id }, el('circle', { cx, cy, r })));
  const g = el('g', { 'clip-path': `url(#${id})` });
  s.append(g);
  g.append(el('rect', { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, fill: '#eef0f2' }));
  const klemm = (v: number, m: number) => Math.max(m - r - 2, Math.min(m + r + 2, v));
  if (art === 'martensit') {
    for (let i = 0; i < 170; i++) {
      const x = cx - r + zufall() * 2 * r, y = cy - r + zufall() * 2 * r, w = (pick3() * Math.PI) / 3 + zufall() * 0.3, l = 14 + zufall() * 30;
      g.append(el('line', { x1: x, y1: y, x2: klemm(x + l * Math.cos(w), cx), y2: klemm(y + l * Math.sin(w), cy), stroke: '#3c4650', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    }
  } else {
    const R = 36, sq = Math.sqrt(3), jit = new Map<string, [number, number]>();
    const ecke = (x: number, y: number): [number, number] => {
      const k = `${Math.round(x)}|${Math.round(y)}`;
      if (!jit.has(k)) jit.set(k, [klemm(x + (zufall() - 0.5) * R * 0.55, cx), klemm(y + (zufall() - 0.5) * R * 0.55, cy)]);
      return jit.get(k)!;
    };
    const zellen: [number, number][][] = [];
    for (let row = -1; row * 1.5 * R < 2 * r + 2 * R; row++)
      for (let col = -1; col * sq * R < 2 * r + 2 * R; col++) {
        const mx = cx - r + col * sq * R + (row % 2 ? (sq * R) / 2 : 0), my = cy - r + row * 1.5 * R;
        zellen.push(Array.from({ length: 6 }, (_, k) => ecke(mx + R * Math.cos(((30 + 60 * k) * Math.PI) / 180), my + R * Math.sin(((30 + 60 * k) * Math.PI) / 180))));
      }
    const anteil = art === 'ferritPerlit' ? o.anteilPerlit ?? 0.5 : art === 'ferrit' || art === 'austenit' ? 0 : 1;
    for (const q of zellen) {
      const perl = zufall() < anteil;
      g.append(el('polygon', { points: pts(q), fill: perl ? '#c9ccd2' : '#f4f5f6', stroke: '#2a333c', 'stroke-width': 1.5 }));
      if (perl) streifen(g, q, zufall() * Math.PI, 5, { stroke: '#4a525b', 'stroke-width': 1.6 });
      if (art === 'austenit' && zufall() < 0.35) streifen(g, q, zufall() * Math.PI, 12 + zufall() * 6, { stroke: '#7b848d', 'stroke-width': 1.2 });
    }
    if (art === 'perlitKz') {
      for (const q of zellen) g.append(el('polygon', { points: pts(q), fill: 'none', stroke: '#f7f7f7', 'stroke-width': 7, 'stroke-linejoin': 'round' }));
      for (const q of zellen) g.append(el('polygon', { points: pts(q), fill: 'none', stroke: '#2a333c', 'stroke-width': 1.5 }));
    }
    if (art === 'grauguss') {
      for (let i = 0; i < 26; i++) {
        const x = cx - r + zufall() * 2 * r, y = cy - r + zufall() * 2 * r, a = zufall() * Math.PI, l = 30 + zufall() * 45, k = (zufall() - 0.5) * 30;
        const x2 = klemm(x + l * Math.cos(a), cx), y2 = klemm(y + l * Math.sin(a), cy);
        g.append(el('path', { d: `M${x},${y} Q${(x + x2) / 2 + k},${(y + y2) / 2 - k} ${x2},${y2}`, fill: 'none', stroke: '#1d2228', 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
      }
    }
  }
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.INK, 'stroke-width': 3 }));
  if (o.titel) txt(s, cx, cy + r + 26, o.titel, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
}
function pick3() { return Math.floor(zufall() * 3); }

// ---------------------------------------------------------------- Abkühlungskurve
/** Abkühlungskurve von reinem Eisen mit Haltepunkt bei 1536 °C und den Stufen 1–4 (FK S. 342–343). */
export function abkuehlkurve(o: { frage?: boolean; nummern?: boolean } = {}) {
  const s = blatt(340, 'Abkühlungskurve');
  const X0 = 90, Y0 = 290;
  line(s, X0, Y0, 600, Y0, { stroke: C.INK, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 30, { stroke: C.INK, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, 600, Y0 + 26, 'Zeit', { 'font-size': 17, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X0 - 10, 44, 'ϑ', { 'font-size': 19, 'text-anchor': 'end', fill: C.GRAU });
  const yH = 140;
  s.append(el('path', { d: `M${X0 + 10},50 C${X0 + 60},90 ${X0 + 110},${yH - 10} 230,${yH} L420,${yH} C470,${yH + 20} 520,${yH + 90} 590,${Y0 - 30}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5 }));
  line(s, X0, yH, 230, yH, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  txt(s, X0 - 10, yH + 6, o.frage ? '?' : '1536 °C', { 'font-size': 17.5, 'text-anchor': 'end', 'font-weight': 700, fill: o.frage ? C.V : C.INK });
  txt(s, 325, yH - 14, 'Haltepunkt', { 'font-size': 17, 'text-anchor': 'middle', fill: C.GRAU });
  if (o.nummern !== false) {
    for (const [n, x, y] of [[1, 150, 82], [2, 230, yH], [3, 325, yH], [4, 420, yH]] as [number, number, number][]) {
      s.append(el('circle', { cx: x, cy: y + (n === 1 ? 0 : 30), r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
      txt(s, x, y + (n === 1 ? 6 : 36), String(n), { 'font-size': 17, 'text-anchor': 'middle', 'font-weight': 700 });
      if (n > 1) line(s, x, y + 16, x, y + 2, { stroke: C.INK });
    }
  }
  txt(s, 160, Y0 - 12, 'flüssig', { 'font-size': 17.5, fill: C.GRAU });
  txt(s, 480, Y0 - 12, 'fest', { 'font-size': 17.5, fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Atome: Baufehler und Legierungen
export type Fehlerart = 'luecke' | 'versetzung' | 'fremd';
const atom = (s: SVGSVGElement, x: number, y: number, r = 15, fill: string = C.STAHL) => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.STAHLRAND, 'stroke-width': 1.8 }));

/** Baufehler im Kristall (FK S. 342): Lücke, Versetzung, Fremdatom. */
export function baufehler(art: Fehlerart, o: { frage?: boolean } = {}) {
  const s = blatt(300, 'Baufehler im Kristall');
  const d = 36, x0 = 200, y0 = 60;
  for (let j = 0; j < 6; j++) {
    const oben = art === 'versetzung' && j < 3, n = oben ? 8 : 7, dd = oben ? (6 * d) / 7 : d;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * dd, y = y0 + j * d;
      if (art === 'luecke' && i === 3 && j === 2) continue;
      if (art === 'fremd' && i === 4 && j === 3) { atom(s, x, y, 22, '#f2b84b'); continue; }
      atom(s, x, y, oben ? 14 : 15, oben && i === 4 ? '#dcecfa' : C.STAHL);
    }
  }
  if (o.frage) txt(s, 560, 160, '?', { 'font-size': 30, 'font-weight': 700, fill: C.R });
  return s;
}

export type Legierung = 'rein' | 'austausch' | 'einlagerung' | 'gemisch';
/** Aufbau von reinem Metall und Legierungen auf Atomebene (TB S. 164, FK S. 344). */
export function legierung(art: Legierung, o: { name?: boolean } = {}) {
  seed = 11 + art.length;
  const s = blatt(300, 'Aufbau einer Legierung');
  const d = 38, x0 = 190, y0 = 50;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) {
    const x = x0 + i * d, y = y0 + j * d;
    let fill: string = C.STAHL;
    if (art === 'austausch' && zufall() < 0.3) fill = '#f2b84b';
    if (art === 'gemisch' && i + j * 0.4 > 3.9) fill = '#f2b84b';
    atom(s, x, y, 16, fill);
  }
  if (art === 'einlagerung') for (const [i, j] of [[0, 0], [2, 1], [4, 0], [1, 3], [3, 2], [5, 3], [0, 4], [4, 4]]) atom(s, x0 + (i + 0.5) * d, y0 + (j + 0.5) * d, 7, '#3c4650');
  if (art === 'gemisch') s.append(el('path', { d: `M${x0 + 3.2 * d},${y0 - 22} L${x0 + 1.2 * d},${y0 + 5.6 * d}`, stroke: C.INK, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', fill: 'none' }));
  if (o.name) {
    const n = { rein: 'reines Metall', austausch: 'Austauschmischkristall', einlagerung: 'Einlagerungsmischkristall', gemisch: 'Kristallgemisch' }[art];
    txt(s, 320, 290, n, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
  }
  return s;
}

/** Kleiner Hinweis für das Härten: Weg von Raumtemperatur auf die Härtetemperatur. */
export const haerteBild = (c: number, zeige = false) => stahlecke({ haerte: { c, zeige } });

// ---------------------------------------------------------------- Einfluss des C-Gehalts
export type Eigenschaft = 'hbw' | 'rm' | 'a' | 'z' | 's';
/** Verlauf der Eigenschaften über dem C-Gehalt, qualitativ nach TB S. 166 (Höhe 0 … 1, ohne Werte). */
const EIGEN: Record<Eigenschaft, [number, number][]> = {
  hbw: [[0.05, 0.42], [0.2, 0.55], [0.4, 0.69], [0.6, 0.79], [0.8, 0.87], [1, 0.92], [1.2, 0.96], [1.4, 0.99]],
  rm: [[0.15, 0.2], [0.3, 0.27], [0.5, 0.39], [0.7, 0.45], [0.9, 0.47], [1.2, 0.46], [1.4, 0.45]],
  a: [[0.05, 0.47], [0.2, 0.35], [0.4, 0.24], [0.6, 0.16], [0.9, 0.1], [1.2, 0.07]],
  z: [[0.07, 0.99], [0.2, 0.86], [0.35, 0.66], [0.5, 0.46], [0.7, 0.29], [0.9, 0.19], [1.2, 0.12]],
  s: [[0.05, 0.65], [0.1, 0.5], [0.15, 0.38], [0.2, 0.22], [0.3, 0.03]],
};
/** Diagramm Eigenschaft über C-Gehalt. frage: diese Kurve ist dick und heisst «?», die anderen sind dünn und grau. */
export function cEinfluss(frage: Eigenschaft) {
  const s = blatt(340, 'Einfluss des Kohlenstoffgehalts');
  const X = (c: number) => 80 + c * 350, Y = (h: number) => 270 - h * 220;
  for (let c = 0; c <= 14; c += 2) { line(s, X(c / 10), 270, X(c / 10), 50, { stroke: '#e3e6ea' }); txt(s, X(c / 10), 294, fmt(c / 10, 1), { 'font-size': 16, 'text-anchor': 'middle' }); }
  line(s, 80, 270, 605, 270, { stroke: C.INK, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  line(s, 80, 270, 80, 34, { stroke: C.INK, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, 600, 322, 'C-Gehalt in %', { 'font-size': 17, 'text-anchor': 'end' });
  txt(s, 60, 160, 'Eigenschaft', { 'font-size': 17, 'text-anchor': 'middle', transform: 'rotate(-90 60 160)' });
  for (const k of Object.keys(EIGEN) as Eigenschaft[]) if (k !== frage) s.append(el('polyline', { points: pts(EIGEN[k].map(([c, h]) => [X(c), Y(h)])), fill: 'none', stroke: '#b9c0c8', 'stroke-width': 1.8 }));
  s.append(el('polyline', { points: pts(EIGEN[frage].map(([c, h]) => [X(c), Y(h)])), fill: 'none', stroke: C.R, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }));
  const [c, h] = EIGEN[frage][2];
  txt(s, X(c) + 14, Y(h) - 12, '?', { 'font-size': 26, fill: C.R, 'font-weight': 700 });
  return s;
}

/** Schmiedebereich über dem C-Gehalt mit Gitter 50 °C. c: senkrechte Linie beim gefragten C-Gehalt. */
export function schmiedebereich(c: number, o: { zeige?: boolean } = {}) {
  const s = blatt(420, 'Schmiedebereich unlegierter Stähle');
  const X = (x: number) => 90 + x * 360, Y = (t: number) => 350 - ((t - 700) / 600) * 310;
  s.append(el('polygon', { points: pts([...SCHMIEDE.map(([x, a]) => [X(x), Y(a)] as [number, number]), ...[...SCHMIEDE].reverse().map(([x, , e]) => [X(x), Y(e)] as [number, number])]), fill: '#f9d3bd' }));
  for (let t = 700; t <= 1300; t += 50) {
    line(s, 90, Y(t), 576, Y(t), { stroke: t % 100 ? '#d9dde2' : '#b4bac2', 'stroke-width': 1 });
    if (t % 100 === 0) txt(s, 82, Y(t) + 6, String(t), { 'font-size': 17, 'text-anchor': 'end' });
  }
  for (let i = 0; i <= 13; i++) {
    line(s, X(i / 10), 350, X(i / 10), 40, { stroke: i % 2 ? '#d9dde2' : '#b4bac2', 'stroke-width': 1 });
    if (i % 2 === 0) txt(s, X(i / 10), 374, fmt(i / 10, 1), { 'font-size': 17, 'text-anchor': 'middle' });
  }
  for (const k of [1, 2]) s.append(el('polyline', { points: pts(SCHMIEDE.map((z) => [X(z[0]), Y(z[k])])), fill: 'none', stroke: '#c62f1c', 'stroke-width': 3 }));
  txt(s, 20, 26, 'Temperatur in °C', { 'font-size': 17 });
  txt(s, 576, 406, 'C-Gehalt in %', { 'font-size': 17, 'text-anchor': 'end' });
  line(s, X(c), 350, X(c), 40, { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '8 5' });
  const weiss = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'font-size': 18, 'font-weight': 600, fill: '#a32414' };
  txt(s, 350, Y(1185), 'Anfang des Schmiedens', weiss);
  txt(s, 400, Y(722), 'Ende', weiss);
  if (o.zeige) { const z = SCHMIEDE.find((x) => x[0] === c)!; for (const t of [z[1], z[2]]) s.append(el('circle', { cx: X(c), cy: Y(t), r: 7, fill: C.L })); }
  return s;
}
