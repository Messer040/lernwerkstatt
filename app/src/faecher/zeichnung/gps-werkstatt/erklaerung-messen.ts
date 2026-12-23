// Bild-Erklärung GPS-Werkstatt: Prüfen mit der Messuhr (m1–m4), kombinierte Zone CZ (w17), Modifikatoren E, CT, CZ, UF (w18).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk } from '../../../core/types';
import { C, el, mittellinie, ref } from '../../../core/draw/svg';
import { kreisBuchstabe } from '../../../core/draw/gps';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, m, v } from '../../../core/text';
import { paar } from '../bemassung/erklaerung-bilder';
import { hs, mmTxt } from './aufgaben';
import * as B from './erklaerung-bilder';
import { L, T, neu, type S } from './erklaerung-bilder';

const min = (w: number[]) => Math.min(...w), max = (w: number[]) => Math.max(...w), spann = (w: number[]) => max(w) - min(w);
/** «+0,03 − (−0,02)» ohne unnötiges Plus. */
const ohnePlus = (n: number) => hs(n).replace('+', '');
const diff = (w: number[]) => `${ohnePlus(max(w))} − ${min(w) < 0 ? `(${hs(min(w))})` : ohnePlus(min(w))}`;
const wahlText = (id: string, p: unknown, i: number) => { const a = B.hilfeAsk(id, p)[i] as ChoiceAsk; return `<b>${a.opts[a.a]}</b>`; };

/**
 * Anzeigen der Messuhr als Punkte (Hundertstel). gruppen = Messreihen nebeneinander.
 * st: 0 nur Punkte, 1 grösster und kleinster Wert, 2 dazu die Spannweite, 3 dazu die Toleranz als Band ab dem kleinsten Wert.
 * einzeln = Spannweite je Gruppe statt über alles.
 */
const verlauf = (gruppen: number[][], namen: (string | number)[], st: number, o: { tol?: number; einzeln?: boolean; rahmen?: number[] } = {}): Bild => neu(270, 'Anzeigen der Messuhr als Punkte', (s) => {
  const alle = gruppen.flat(), n = alle.length, einGruppe = gruppen.length === 1, ganz = [...alle, ...(o.rahmen ?? [])], hoch = Math.max(max(ganz), min(alle) + (o.tol ?? 0)), tief = min(ganz);
  const k = 150 / Math.max(hoch - tief, 1), Y = (w: number) => 214 - (w - tief) * k, x0 = 96, xe = 520;
  const X = (i: number, g: number) => einGruppe ? x0 + 20 + (i * (xe - x0 - 40)) / (n - 1) : x0 + 12 + (g * (n / gruppen.length) + i + g * 0.9) * ((xe - x0 - 24) / (n - 1 + 0.9 * (gruppen.length - 1)));
  s.append(el('rect', { x: 8, y: 8, width: 624, height: 256, fill: 'transparent' }));
  const hi = max(alle), lo = min(alle);
  if (st >= 3 && o.tol) {
    s.append(el('rect', { x: x0, y: Y(lo + o.tol), width: xe - x0, height: o.tol * k, fill: C.M, 'fill-opacity': 0.16, stroke: C.M, 'stroke-width': 2 }));
  }
  L(s, x0, Y(0), xe, Y(0), { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
  const maxLinie = (w: number, xa: number, xb: number, farbe: string) => L(s, xa, Y(w), xb, Y(w), { stroke: farbe, 'stroke-width': 2 });
  gruppen.forEach((w, g) => {
    const pts = w.map((q, i) => [X(i, g), Y(q)]);
    s.append(el('polyline', { points: pts.map((q) => q.join(',')).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 1.6, 'stroke-opacity': 0.5 }));
    pts.forEach(([x, y], i) => {
      const extrem = st >= 1 && (o.einzeln ? w[i] === max(w) || w[i] === min(w) : w[i] === hi || w[i] === lo);
      s.append(el('circle', { cx: x, cy: y, r: extrem ? 8 : 5.5, fill: extrem ? '#ffd84d' : C.V, stroke: C.V, 'stroke-width': 2.4 }));
      if (einGruppe) T(s, x, 248, String(namen[i]), { 'text-anchor': 'middle', 'font-size': n > 5 ? 17.6 : 20 });
    });
    if (!einGruppe) T(s, (pts[0][0] + pts[pts.length - 1][0]) / 2, 252, String(namen[g]), { 'text-anchor': 'middle', 'font-size': 19 });
    if (o.einzeln && st >= 2) {
      const xa = pts[0][0] - 8, xb = pts[pts.length - 1][0] + 8;
      maxLinie(max(w), xa, xb, C.L); maxLinie(min(w), xa, xb, C.L);
      T(s, (xa + xb) / 2, Y(max(w)) - 14, mmTxt(spann(w)), { 'text-anchor': 'middle', fill: C.L, 'font-weight': 700, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
    }
  });
  const eng = Math.abs(Y(hi) - Y(lo)) < 24, nahNull = (w: number) => Math.abs(Y(w) - Y(0)) < 22;
  if (!nahNull(hi) && !nahNull(lo) || st === 0) T(s, x0 - 8, Y(0) + 7, '0', { 'text-anchor': 'end', fill: C.GRAU });
  if (st >= 1 && !o.einzeln) {
    maxLinie(hi, x0, xe, C.L); maxLinie(lo, x0, xe, C.L);
    T(s, x0 - 8, Y(hi) + (eng ? 0 : 7), hs(hi), { 'text-anchor': 'end', fill: C.L, 'font-weight': 700 }); T(s, x0 - 8, Y(lo) + (eng ? 20 : 7), hs(lo), { 'text-anchor': 'end', fill: C.L, 'font-weight': 700 });
  }
  if (st >= 2 && !o.einzeln) {
    const y1 = Y(hi), y2 = Y(lo); L(s, xe, y1, xe + 20, y1); L(s, xe, y2, xe + 20, y2);
    if (y2 - y1 > 24) L(s, xe + 14, y1, xe + 14, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    else { L(s, xe + 14, y1 - 22, xe + 14, y1, { 'marker-end': ref(s, 'D') }); L(s, xe + 14, y2 + 22, xe + 14, y2, { 'marker-end': ref(s, 'D') }); }
    T(s, xe + 26, (y1 + y2) / 2 + 7, `${mmTxt(hi - lo)}`, { fill: C.L, 'font-weight': 700 });
  }
  T(s, x0, 26, st >= 3 && o.tol ? `Anzeige in mm, grün = Toleranz ${mmTxt(o.tol)}` : 'Anzeige der Messuhr in mm', { fill: st >= 3 ? C.M : C.GRAU, 'font-size': 19 });
});
/** Alle Orte mit diesem Wert: «1», «1 und 3», «1, 2 und 5». */
const orte = (w: number[], x: number, namen: (string | number)[]) => { const o = [...new Set(namen.filter((_, i) => w[i] === x))]; return o.length > 1 ? `${o.slice(0, -1).join(', ')} und ${o[o.length - 1]}` : String(o[0]); };
const urteil = (sp: number, tol: number) => `${mmTxt(sp)} mm ist ${sp < tol ? 'kleiner als' : sp === tol ? 'gleich' : 'grösser als'} ${mmTxt(tol)} mm.`;

/** Platte auf dem Messtisch: schief und eben, oder parallel und wellig. */
const aufTisch = (art: 'schief' | 'wellig') => (s: S) => {
  s.append(el('rect', { x: 20, y: 124, width: 264, height: 16, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.6 }));
  const w = art === 'schief' ? ['50,74', '254,38'] : B.wellig(50, 56, 254, 56, 17);
  s.append(el('polygon', { points: [...w, '254,124', '50,124'].join(' '), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.6 }), el('rect', { x: 50, y: 37, width: 204, height: 38, fill: C.M, 'fill-opacity': 0.16, stroke: C.M, 'stroke-width': 2 }));
  s.append(el('polyline', { points: w.join(' '), fill: 'none', stroke: C.V, 'stroke-width': 4 }));
  T(s, 152, 104, 'Zone 0,04', { 'text-anchor': 'middle', fill: C.M, 'font-weight': 700, 'font-size': 19 });
  T(s, 152, 162, 'Tisch = A', { 'text-anchor': 'middle', 'font-size': 18 });
};
const kippen = paar({ t: 'schief, ganz eben', z: aufTisch('schief') }, { t: 'parallel, wellig', z: aufTisch('wellig') }, 172);

type P1 = { w: number[]; tol: number };
type P17 = { t: number; a0: number; a1: number; b0: number; b1: number };

/** Anzeigebereiche zweier Flächen (Hundertstel) als Balken. st: 1 Fläche 1, 2 beide, 3 gemeinsame Spanne, 4 Toleranzband. einzel = jede Fläche mit eigener Zone. */
const balken = (p: P17, st: number, einzel = false): Bild => neu(260, 'Anzeigen der zwei Flächen', (s) => {
  const u2 = Math.max((p.b0 + p.b1 - p.t) / 2, 0), top = Math.max(p.b1, p.t, einzel ? u2 + p.t : 0), k = 170 / top, Y = (w: number) => 216 - w * k, l = (h: number) => mmTxt(h);
  s.append(el('rect', { x: 8, y: 8, width: 624, height: 246, fill: 'transparent' }));
  if (st >= 4 && !einzel) { s.append(el('rect', { x: 90, y: Y(p.t), width: 410, height: p.t * k, fill: C.M, 'fill-opacity': 0.16, stroke: C.M, 'stroke-width': 2 })); }
  if (einzel) for (const [x, u] of [[100, 0], [320, u2]]) s.append(el('rect', { x, y: Y(u + p.t), width: 170, height: p.t * k, fill: C.M, 'fill-opacity': 0.16, stroke: C.M, 'stroke-width': 2 }));
  L(s, 80, 216, 510, 216, { stroke: C.GRAU }); T(s, 72, 223, '0', { 'text-anchor': 'end', fill: C.GRAU });
  const b = (x: number, lo: number, hi: number, n: string, t: string) => {
    s.append(el('rect', { x, y: Y(hi), width: 130, height: (hi - lo) * k, fill: C.V, 'fill-opacity': 0.35, stroke: C.V, 'stroke-width': 2.4 }));
    T(s, x + 65, Y((hi + lo) / 2) + 7, t, { 'text-anchor': 'middle', 'font-weight': 700 }); T(s, x + 65, 246, n, { 'text-anchor': 'middle', 'font-size': 19 });
  };
  b(120, p.a0, p.a1, 'Fläche 1', st === 1 || einzel ? `${l(p.a1)}` : '');
  b(340, p.b0, p.b1, 'Fläche 2', st === 2 || einzel ? l(p.b1 - p.b0) : '');
  if (st >= 3 && !einzel) {
    L(s, 340, Y(p.b1), 550, Y(p.b1)); L(s, 510, 216, 550, 216); L(s, 542, Y(p.b1), 542, 216, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    T(s, 552, (Y(p.b1) + 216) / 2 + 7, l(p.b1), { fill: C.L, 'font-weight': 700 });
  }
  T(s, 90, 26, einzel ? `ohne CZ: zwei Zonen, je ${l(p.t)} mm` : st >= 4 ? `mit CZ: eine Zone ${l(p.t)} mm` : 'Anzeige in mm', { fill: einzel || st >= 4 ? C.M : C.GRAU, 'font-size': 19, 'font-weight': 600 });
});
/** Träger auf zwei Auflagen: gleich hoch oder verschieden hoch. */
const traeger = (gut: boolean) => (s: S) => {
  const h = gut ? 70 : 90;
  s.append(el('path', { d: `M30,150 V${h} H90 V110 H214 V70 H274 V150 Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  s.append(el('rect', { x: 30, y: 46, width: 244, height: 24, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.8, ...(gut ? {} : { transform: 'rotate(-6 214 70)' }) }));
  L(s, 30, h, 90, h, { stroke: C.V, 'stroke-width': 5 }); L(s, 214, 70, 274, 70, { stroke: C.V, 'stroke-width': 5 });
  T(s, 152, 136, gut ? 'liegt satt auf' : 'wackelt', { 'text-anchor': 'middle', fill: gut ? C.M : B.ROT, 'font-weight': 700 });
};
const auflage = paar({ t: 'ungleich hoch', gut: false, z: traeger(false) }, { t: 'eine Zone', gut: true, z: traeger(true) }, 160);

// ---------- w18: vier Modifikatoren als Bild ----------
const ZEICHEN = ['E', 'CT', 'CZ', 'UF'] as const;
const GR = { fill: C.M, 'fill-opacity': 0.16, stroke: C.M, 'stroke-width': 2.2 };
const kopf = (s: S, i: number, t: string) => {
  if (i === 0) { kreisBuchstabe(s, 'E', 40, 30, 15); } else T(s, 40, 37, ZEICHEN[i], { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 22 });
  T(s, 70, 37, t, { fill: C.M, 'font-weight': 700 });
};
const modBild = (i: number, j: number, name = true): Bild => neu(230, 'Wirkung eines Modifikators', (s) => {
  const t = ['eine ideale Hülle um ein Mass', 'mehrere Zylinder, ein Mass', 'mehrere Flächen, eine Zone', 'mehrere Stücke, ein Element'][i];
  if (name) kopf(s, i, t); else T(s, 40, 37, 'So ist es gemeint:', { fill: C.GRAU, 'font-weight': 600 });
  if (i === 0) {
    s.append(el('path', { d: 'M80,92 Q320,58 560,92 V172 Q320,138 80,172 Z', fill: '#eef2f7', stroke: C.V, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }));
    s.append(el('rect', { x: 60, y: 74, width: 520, height: 98, fill: 'none', stroke: C.M, 'stroke-width': 2.6 })); mittellinie(s, 40, 123, 600, 123);
    T(s, 320, 206, 'Hülle gilt über die ganze Länge', { 'text-anchor': 'middle', fill: C.M });
  } else if (i === 1) {
    // Welle: gleiche Sitze, dazwischen dünner; Kante an jedem Absatz über den ganzen grösseren ⌀
    const xs = j ? [80, 180, 260, 380, 460, 560] : [80, 220, 420, 560];
    // Halbe Kontur oben (Abstand von der Achse), unten gespiegelt
    const o = xs.flatMap((x, q): [number, number][] => (q === 0 ? [[x, 35]] : q === xs.length - 1 ? [[x, 35]] : q % 2 ? [[x, 35], [x, 15]] : [[x, 15], [x, 35]]));
    s.append(el('polygon', { points: [...o.map(([x, r]) => `${x},${123 - r}`), ...[...o].reverse().map(([x, r]) => `${x},${123 + r}`)].join(' '), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    xs.slice(1, -1).forEach((x) => L(s, x, 88, x, 158, { 'stroke-width': 2.4 }));
    for (let q = 0; q < xs.length; q += 2) for (const y of [88, 158]) L(s, xs[q], y, xs[q + 1], y, { stroke: C.V, 'stroke-width': 5 });
    s.append(el('rect', { x: 66, y: 82, width: 508, height: 82, fill: 'none', stroke: C.M, 'stroke-width': 2.6 })); mittellinie(s, 40, 123, 600, 123);
    T(s, 320, 200, 'geprüft wie ein langer Zylinder', { 'text-anchor': 'middle', fill: C.M });
  } else if (i === 2) {
    const f = j ? [[80, 180], [460, 560]] : [[80, 150], [217, 287], [353, 423], [490, 560]];
    let d = `M80,180 V100`; f.forEach(([a, b], q) => { d += q ? ` H${a} V100 H${b}` : ` H${b}`; if (q < f.length - 1) d += ' V130'; }); d += ' V180 Z';
    s.append(el('path', { d, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), el('rect', { x: 50, y: 88, width: 540, height: 24, ...GR }));
    f.forEach(([a, b]) => s.append(el('polyline', { points: B.wellig(a, 100, b, 100, 5, 20).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 4 })));
    T(s, 320, 214, 'eine Zone für alle Flächen zusammen', { 'text-anchor': 'middle', fill: C.M });
  } else if (j === 0) {
    const cx = 200, cy = 132, r = 74, P = (w: number, q: number) => `${(cx + q * Math.cos((w * Math.PI) / 180)).toFixed(1)},${(cy - q * Math.sin((w * Math.PI) / 180)).toFixed(1)}`;
    for (const a of [50, 170, 290]) {
      s.append(el('path', { d: `M${P(a, r)} A${r} ${r} 0 0 0 ${P(a + 80, r)} L${P(a + 80, 48)} A48 48 0 0 1 ${P(a, 48)} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), el('path', { d: `M${P(a, r)} A${r} ${r} 0 0 0 ${P(a + 80, r)}`, fill: 'none', stroke: C.V, 'stroke-width': 5 }));
    }
    s.append(el('circle', { cx, cy, r: r + 6, fill: 'none', stroke: C.M, 'stroke-width': 2.6 })); mittellinie(s, cx - 92, cy, cx + 92, cy); mittellinie(s, cx, cy - 88, cx, cy + 88);
    T(s, 320, 110, '3 Ringstücke (orange)', { fill: C.V, 'font-weight': 600 }); T(s, 320, 142, '= 1 Zylinder mit Lücken', { fill: C.M, 'font-weight': 700 });
  } else {
    s.append(el('path', { d: 'M90,190 V150 A70 70 0 0 1 160,80 H480 V190 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), el('path', { d: 'M90,150 A70 70 0 0 1 160,80 H480', fill: 'none', stroke: C.V, 'stroke-width': 5 }), el('path', { d: 'M80,150 A80 80 0 0 1 160,70 H480', fill: 'none', stroke: C.M, 'stroke-width': 2.4 }));
    T(s, 56, 158, 'K', { 'font-weight': 700 }); T(s, 494, 86, 'L', { 'font-weight': 700 }); T(s, 170, 122, 'Bogen + Gerade (orange)', { fill: C.V, 'font-weight': 600 }); T(s, 170, 152, '= 1 Profilfläche von K bis L', { fill: C.M, 'font-weight': 700 });
  }
});
const sortier: Bild = neu(230, 'Vier Kurzzeichen und ihr Ort', (s) => {
  const z: [string, string, string][] = [['E', 'beim Mass', 'ein Teil, das passen muss'], ['CT', 'beim Mass', 'mehrere gleiche Zylinder'], ['CZ', 'im Rahmen', 'mehrere Flächen'], ['UF', 'Mass oder Rahmen', 'Stücke eines Ganzen']];
  z.forEach(([a, b, c], i) => {
    const y = 38 + i * 50;
    L(s, 20, y + 18, 620, y + 18, { stroke: '#d6d9dd' });
    if (i) T(s, 46, y + 2, a, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 22 }); else kreisBuchstabe(s, a, 46, y - 6, 15);
    T(s, 96, y, b, { fill: C.L, 'font-weight': 600 }); T(s, 316, y, c);
  });
});
const FALL: string[][] = [
  ['Der Bolzen muss auf der ganzen Länge passen. Jeder ⌀ einzeln genügt nicht: Ein krummer Bolzen klemmt. Es braucht eine Hülle um ein einzelnes Mass.', 'Jeder ⌀ stimmt, und die Welle klemmt trotzdem. Schuld ist die Krümmung. Also muss das Mass eine ideale Hülle haben, die auch die Form begrenzt.'],
  ['Zwei Sitze, gleicher ⌀, zusammen ein einziger Zylinder. Es geht um das Mass, nicht um eine Zone im Rahmen.', 'Drei Absätze mit gleichem ⌀, geprüft wie ein langer Zylinder. Der ⌀ gilt gemeinsam. Also ein Zusatz beim Mass.'],
  ['Hier steht das Wort «Ebenheitszone». Zonen stehen im Toleranzrahmen. Vier Füsse sollen sich eine Zone teilen, sonst wackelt das Teil.', 'Stichwort «in der gleichen Zone». Das gehört in den Toleranzrahmen, hinter den Wert. Beide Flächen teilen sich die Zone.'],
  ['Die Ringstücke sind Teile einer unterbrochenen Fläche. Zuerst werden sie zu einem Element vereinigt. Erst danach gilt die Angabe.', 'Bogen und Gerade sind verschieden geformt. Trotzdem sollen sie als eine Fläche gelten. Die Stücke werden also vereinigt.'],
];
const GEGEN = [
  'Nahe Falle CT: Das braucht mehrere Zylinder. Hier ist es nur einer.', 'Nahe Falle CZ: Das steht im Toleranzrahmen und teilt eine Zone. Hier geht es um das Mass ⌀.',
  'Nahe Falle CT: T gehört zum Mass, Z zur Zone.', 'Nahe Falle CZ: Dort bleiben die Flächen einzeln und teilen nur die Zone.',
];

export const MESSEN: SchrittMap = {
  m1: (p: P1) => {
    const w = p.w, mx = max(w), mn = min(w), sp = mx - mn, n = [1, 2, 3, 4, 5], i1 = orte(w, mx, n), i2 = orte(w, mn, n);
    return E([
      [gegGes(`Anzeigen an 5 Stellen: ${w.map(hs).join(' / ')} mm, Toleranz ${m(`${mmTxt(p.tol)} mm`)}`, 'Parallelitätsabweichung, Urteil über die Platte'), B.roh('m1', p)],
      [`Warum genügt ein Unterschied? Die Uhr misst die Höhe über dem Tisch, und der Tisch ist A. Überall gleich hoch hiesse: genau parallel. Hier siehst du die Höhen als ${v('Punkte')}.`, verlauf([w], n, 0)],
      [`Suche den höchsten und den tiefsten Punkt. Höchster Wert: ${hs(mx)} mm an Stelle ${i1}. Tiefster Wert: ${hs(mn)} mm an Stelle ${i2}.`, verlauf([w], n, 1)],
      [`Die Abweichung ist der Abstand dazwischen: ${eq(`${diff(w)} = ${mmTxt(sp)} mm`)}.${mn < 0 ? ' Minus und Minus ergibt Plus.' : ''}`, mitZeilen(verlauf([w], n, 2), [`${diff(w)} = ${mmTxt(sp)} mm`], { resultat: true })],
      [`Vergleiche mit der Zone: ${urteil(sp, p.tol)} ${sp <= p.tol ? 'Alle' : '<b>Nicht alle</b>'} Punkte liegen im grünen Band. Urteil: ${wahlText('m1', p, 1)}.`, verlauf([w], n, 3, { tol: p.tol })],
      [mn < 0 && mx > 0 ? `Falle: nur die grösste Anzeige ${hs(mx)} nehmen. Die Null an Stelle 1 ist aber nur der Startpunkt. Die Fläche geht auch noch ${mmTxt(-mn)} mm tiefer.` : mn === 0 ? `Hier liegt der tiefste Punkt gerade auf 0. Nur darum ist die Abweichung gleich gross wie die grösste Anzeige ${hs(mx)}. Gibt es auch Minuswerte, reicht die grösste Anzeige nicht.` : `Falle: nur die grösste Anzeige nehmen. Sie ist hier 0. Die Platte wäre dann perfekt. Die Fläche geht aber ${mmTxt(-mn)} mm tiefer als Stelle 1.`, verlauf([w], n, 1)],
      [`Kontrolle: Nulle die Uhr in Gedanken am tiefsten Punkt, also bei Stelle ${w.indexOf(mn) + 1}. Dann zeigt sie am höchsten Punkt genau ${hs(sp)} mm. Das Resultat hängt also nicht vom Startpunkt ab.`, verlauf([w.map((x) => x - mn)], n, 2)],
    ]);
  },
  m2: () => E([
    ['Frage dich zuerst: Wovon misst die Uhr den Abstand? Schau, worauf das Stativ steht und worauf die Platte liegt.', B.roh('m2')],
    ['Beide stehen auf dem Messtisch, und der Tisch ist A. Jede Anzeige ist also eine Höhe über A. Ein Vergleich mit einem Bezug ist nie Ebenheit.', B.bezugGelb(B.zEbenen('0,04', 'parallel'))],
    [`Die Höhen schwanken um 0,04 mm. Alle Punkte passen in eine Zone parallel zu A. Damit ist sicher: ${m('Parallelität 0,04 mm')}.`, B.zEbenen('0,04', 'parallel')],
    ['Und die Ebenheit? Beide Platten hier zeigen 0,04 mm. Links ist die Fläche schief, aber ganz eben. Rechts ist sie wirklich wellig. Die Uhr sieht den Unterschied nicht.', kippen],
    [`Die Ebenheit liegt also irgendwo zwischen 0 und 0,04 mm. Antwort: ${wahlText('m2', {}, 0)}.`, B.ja(kippen, 'Ebenheit: links 0, rechts bis 0,04')],
    ['Warum nicht «beides genau 0,04»? Die linke Platte widerlegt es. Auch 0,02 ist falsch: Die Zone ist die ganze Breite, nicht ± die Hälfte.', B.nicht(kippen, '«beides genau 0,04»: links falsch')],
  ]),
  m3: (p: P1) => {
    const w = p.w, mx = max(w), mn = min(w), sp = mx - mn, n = w.map((_, i) => `${i * 45}°`), g1 = orte(w, mx, n), g2 = orte(w, mn, n);
    return E([
      [gegGes(`Anzeigen alle 45°: ${w.map(hs).join(' / ')} mm, Toleranz ${m(`${mmTxt(p.tol)} mm`)}`, 'Rundlaufabweichung, Urteil über die Welle'), B.roh('m3', p)],
      ['Die Welle dreht im Prisma um A. Die Uhr bleibt stehen. Kommt eine Stelle des Mantels weiter von A weg, schlägt der Zeiger nach oben aus.', B.zLauf(mmTxt(p.tol))],
      ['Eine ganze Umdrehung gibt acht Werte. Aufgezeichnet siehst du, wie der Zeiger steigt und fällt.', verlauf([w], n, 0)],
      [`Grösster Ausschlag: ${hs(mx)} mm bei ${g1}. Kleinster: ${hs(mn)} mm bei ${g2}. Die Werte dazwischen brauchst du nicht.`, verlauf([w], n, 1)],
      [`Rundlaufabweichung = grösster − kleinster Ausschlag: ${eq(`${diff(w)} = ${mmTxt(sp)} mm`)}`, mitZeilen(verlauf([w], n, 2), [`${diff(w)} = ${mmTxt(sp)} mm`], { resultat: true })],
      [`Verlangt sind höchstens ${mmTxt(p.tol)} mm. ${urteil(sp, p.tol)} Urteil: ${wahlText('m3', p, 1)}.${sp === p.tol ? ' Genau auf der Grenze ist noch gut.' : ''}`, verlauf([w], n, 3, { tol: p.tol })],
      [`Kontrolle durch Zählen: Von ${hs(mn)} bis 0 sind es ${-mn} Hundertstel, von 0 bis ${hs(mx)} sind es ${mx}. Zusammen ${-mn} + ${mx} = ${sp} Hundertstel, also ${mmTxt(sp)} mm.`, verlauf([w], n, 2)],
    ]);
  },
  m4: (p: { w: number[][]; tol: number }) => {
    const sp = p.w.map(spann), alle = p.w.flat(), rund = max(sp), ges = spann(alle), n = ['Stelle 1', 'Stelle 2', 'Stelle 3'], wo = orte(sp, rund, [1, 2, 3]);
    const st = (x: number) => orte(alle, x, p.w.flatMap((r, i) => r.map(() => i + 1))), a = st(max(alle)), b = st(min(alle));
    return E([
      [gegGes(`3 Stellen mit je 4 Anzeigen, immer gleiche Nullstellung, Toleranz ${m(`Gesamtlauf ${mmTxt(p.tol)} mm`)}`, 'a) Rundlauf, b) Gesamtlauf, c) Urteil'), B.roh('m4', p)],
      ['Die zwölf Werte als Punkte. Jede Gruppe ist eine Umdrehung an einer Stelle. Vergleiche: Wie stark schwankt eine Gruppe? Liegen die Gruppen gleich hoch?', verlauf(p.w, n, 0)],
      [`a) Rundlauf gilt für jede Stelle allein. ${p.w.map((r, i) => `Stelle ${i + 1}: ${diff(r)} = ${mmTxt(sp[i])}`).join('. ')}.`, verlauf(p.w, n, 2, { einzeln: true })],
      [`Es zählt die schlechteste Stelle. Der grösste der drei Werte steht bei Stelle ${wo}: ${m(`Rundlauf = ${mmTxt(rund)} mm`)}.`, mitZeilen(verlauf(p.w, n, 2, { einzeln: true }), [`Rundlauf = ${mmTxt(rund)} mm`], { resultat: true })],
      [`b) Beim Gesamtlauf gibt es keine Gruppen mehr. Suche in allen zwölf Werten: grösster ${hs(max(alle))} (Stelle ${a}), kleinster ${hs(min(alle))} (Stelle ${b}).`, verlauf(p.w, n, 1)],
      [`Ziehe ab: ${eq(`${diff(alle)} = ${mmTxt(ges)} mm`)}. Das ist der Gesamtlauf.`, mitZeilen(verlauf(p.w, n, 2), [`Gesamtlauf = ${diff(alle)} = ${mmTxt(ges)} mm`], { resultat: true })],
      [`c) Die Zeichnung verlangt Gesamtlauf. Also vergleichst du b), nicht a). ${urteil(ges, p.tol)} Urteil: ${wahlText('m4', p, 2)}.`, verlauf(p.w, n, 3, { tol: p.tol })],
      [`Kontrolle: Der Gesamtlauf darf nie kleiner sein als der Rundlauf. ${mmTxt(ges)} ${ges > rund ? 'ist grösser als' : 'ist gleich'} ${mmTxt(rund)}. ${ges > rund ? 'Der Unterschied kommt daher, dass die Stellen verschieden hoch liegen.' : 'Eine Stelle allein enthält hier schon den grössten und den kleinsten Wert.'}`, verlauf(p.w, n, 2, { einzeln: true })],
    ]);
  },
  w17: (p: P17) => {
    const l = mmTxt, d2 = p.b1 - p.b0, t = B.roh('w17', p);
    return E([
      [gegGes(`Fläche 1: 0 bis +${l(p.a1)} mm. Fläche 2: +${l(p.b0)} bis +${l(p.b1)} mm. Rahmen: Ebenheit ${m(`${l(p.t)} CZ`)}`, 'Abweichung je Fläche, zusammen, Urteil und Bedeutung von CZ'), t],
      [`a) Fläche 1 allein: grösste minus kleinste Anzeige. ${eq(`${l(p.a1)} − 0 = ${l(p.a1)} mm`)}`, mitZeilen(balken(p, 1), [`a) ${l(p.a1)} − 0 = ${l(p.a1)} mm`], { resultat: true })],
      [`b) Fläche 2 allein beginnt nicht bei 0. Ziehe darum ihre kleinste Anzeige ab: ${eq(`${l(p.b1)} − ${l(p.b0)} = ${l(d2)} mm`)}`, mitZeilen(balken(p, 2), [`b) ${l(p.b1)} − ${l(p.b0)} = ${l(d2)} mm`], { resultat: true })],
      [`c) Zusammen: Tiefster Punkt ist 0 auf Fläche 1, höchster ist ${l(p.b1)} auf Fläche 2. ${eq(`${l(p.b1)} − 0 = ${l(p.b1)} mm`)}. Nicht a) und b) zusammenzählen: Die Flächen liegen verschieden hoch.`, mitZeilen(balken(p, 3), [`c) ${l(p.b1)} − 0 = ${l(p.b1)} mm`], { resultat: true })],
      [`d) CZ heisst kombinierte Zone: Beide Flächen müssen in dasselbe Band. ${urteil(p.b1, p.t)} Also ${wahlText('w17', p, 3)}.`, balken(p, 4)],
      [`e) Ohne CZ misst du jede Fläche für sich: ${wahlText('w17', p, 4)} ${l(p.a1)} und ${l(d2)} mm wären beide gut, auch bei verschiedener Höhe.`, balken(p, 4, true)],
      [`f) CZ brauchst du, wenn gilt: ${wahlText('w17', p, 5)} Sind die Flächen verschieden hoch, wackelt es. Liegen zwei getrennte Teile auf, ist CZ nicht nötig.`, auflage],
      [`Kontrolle zu c): Fläche 1 (${l(p.a1)}) plus Sprung ${p.b0 >= p.a1 ? `nach oben (${l(p.b0)} − ${l(p.a1)} = ${l(p.b0 - p.a1)})` : `zurück (${l(p.b0)} − ${l(p.a1)} = −${l(p.a1 - p.b0)})`} plus Fläche 2 (${l(d2)}) ergibt ${l(p.b1)} mm. Das ist gleich wie c).`, balken(p, 3)],
    ]);
  },
  w18: (p: { f: { i: number; j: number }[] }) => E([
    ['Stelle bei jedem Fall zwei Fragen. Geht es um ein Mass oder um eine Toleranzzone? Geht es um ein Teil oder um mehrere?', sortier],
    ...p.f.flatMap(({ i, j }, n): [string, Bild][] => [
      [`${'abc'[n]}) ${FALL[i][j]}`, modBild(i, j, false)],
      [`Das ist ${wahlText('w18', p, n)}. ${GEGEN[i]}`, modBild(i, j)],
    ]),
    ['Kontrolle mit den Buchstaben: <b>T</b> steht für Toleranz am Mass, <b>Z</b> für Zone, <b>U</b> für vereinigt (united). Ⓔ steht immer im Kreis.', sortier],
  ]),
};
