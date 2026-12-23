// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Kern: Zone am Sollort aufbauen, Bezüge zeigen, dann die wirkliche Achse hineinlegen.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { z, type GtZeile } from '../../../core/gps';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { band, bezugL, bild, dp, einPfeil, haken, kasten, kr, lin, liste, poly, punkt, rahmenListe, rf, ring, strich, t, type S } from '../geometrische-tolerierung/erklaerung-bilder';
import * as B from './bilder';

const h = (n: number) => fmt(n / 100, 3);
const um3 = (n: number) => (n / 1000).toFixed(3).replace('.', ',').replace('-', '−');
const ROT = '#c4242a';
const zoneK = (s: S, x: number, y: number, R: number) => kr(s, x, y, R, { fill: '#fde7d9', 'fill-opacity': 0.85, stroke: C.V, 'stroke-width': 1.8 });
const kreuz = (s: S, x: number, y: number, R: number) => { lin(s, x - R, y, x + R, y, { stroke: C.GRAU }); lin(s, x, y - R, x, y + R, { stroke: C.GRAU }); };

// ---------- Lochplatte (Masse wie in bilder.ts: k = 3, linke Kante x = 110, Unterkante y = 320) ----------
type Pl = Parameters<typeof B.lochplatte>[0];
const px = (o: Pl, i: number) => 110 + (o.a + i * o.p) * 3, py = (o: Pl) => 320 - o.h * 3;
const zonenAnLoechern = (b: Bild, o: Pl, R = 11): Bild => dazu(b, (s) => { for (let i = 0; i < o.n; i++) zoneK(s, px(o, i), py(o), R); });
const bezuegeBC = (b: Bild): Bild => dazu(b, (s) => { bezugL(s, 110, 320, 500, 320, true); bezugL(s, 110, 140, 110, 320, true); });

/** Eine Zone vergrössert mit Ist-Achse, r in Teilen des Zonenradius. */
const lupe = (o: { ist?: [number, number]; w: string; n?: string; dx?: string; dy?: string; r?: string; gut?: boolean; quadrat?: boolean; radius?: string }): Bild => bild(290, 'Zone vergrössert', (s) => {
  const cx = 220, cy = 145, R = 96;
  zoneK(s, cx, cy, R); if (o.quadrat) poly(s, [[cx - R, cy - R], [cx + R, cy - R], [cx + R, cy + R], [cx - R, cy + R]], { fill: 'none', stroke: C.GRAU, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' });
  kreuz(s, cx, cy, R + 20);
  t(s, 380, 40, `Zone ⌀${o.w}`, { fill: C.V }); if (o.n) t(s, 380, 68, o.n, { 'font-weight': 600 });
  if (o.radius) { dp(s, cx, cy, cx - R * Math.SQRT1_2, cy + R * Math.SQRT1_2); t(s, 380, 96, `Radius ${o.radius}`, { fill: C.V }); }
  if (!o.ist) return;
  const x = cx + o.ist[0] * R, y = cy - o.ist[1] * R;
  if (o.dx) { lin(s, cx, cy, x, cy, { stroke: C.L, 'stroke-width': 4 }); t(s, 380, 124, `Δx = ${o.dx}`, { fill: C.L }); }
  if (o.dy) { lin(s, x, cy, x, y, { stroke: C.L, 'stroke-width': 4 }); t(s, 380, 152, `Δy = ${o.dy}`, { fill: C.L }); }
  if (o.r) { lin(s, cx, cy, x, y, { stroke: C.INK, 'stroke-width': 3 }); t(s, 380, 180, `r = ${o.r}`); }
  kr(s, x, y, 7, { fill: C.INK }); t(s, 380, 236, 'Punkt = Ist-Achse', { fill: C.GRAU, 'font-size': 18 });
  if (o.gut !== undefined) haken(s, 392, 205, o.gut);
});

const quadratNur = (seite: string, a: string): Bild => bild(300, 'Quadrat aus ±', (s) => {
  const cx = 280, cy = 125, q = 90;
  poly(s, [[cx - q, cy - q], [cx + q, cy - q], [cx + q, cy + q], [cx - q, cy + q]], { fill: '#fde7d9', stroke: C.V, 'stroke-width': 2 }); kreuz(s, cx, cy, q + 16);
  dp(s, cx - q, cy + 14, cx, cy + 14, 'L'); dp(s, cx, cy + 14, cx + q, cy + 14, 'L'); t(s, cx - q / 2, cy + 38, a, { 'text-anchor': 'middle', fill: C.L }); t(s, cx + q / 2, cy + 38, a, { 'text-anchor': 'middle', fill: C.L });
  lin(s, cx - q, cy + q + 3, cx - q, 262); lin(s, cx + q, cy + q + 3, cx + q, 262); dp(s, cx - q, 254, cx + q, 254, 'L'); t(s, cx, 280, seite, { 'text-anchor': 'middle', fill: C.L });
});
const eckDreieck = (a: string, e: string): Bild => bild(290, 'Abweichung in der Ecke', (s) => {
  const x = 150, y = 230, q = 170;
  poly(s, [[x, y], [x + q, y], [x + q, y - q], [x, y - q]], { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.6 });
  dp(s, x, y + 18, x + q, y + 18, 'L'); t(s, x + q / 2, y + 44, a, { 'text-anchor': 'middle', fill: C.L }); dp(s, x + q + 18, y, x + q + 18, y - q, 'L'); t(s, x + q + 30, y - q / 2 + 6, a, { fill: C.L });
  lin(s, x, y, x + q, y - q, { 'stroke-width': 3.4 }); t(s, x + 62, y - 96, e, { 'font-weight': 600, 'text-anchor': 'middle' }); kr(s, x + q, y - q, 6, { fill: C.INK }); t(s, x - 10, y + 24, 'Soll', { 'text-anchor': 'end' });
  t(s, x + q + 16, y - q - 6, 'Ecke');
});

// ---------- Lochkreis: Zonen fest oder frei ----------
/** Lochkreis um A. frei = jede Zone wandert einzeln, dreh = ganzes Bild gedreht (Grad). */
const kranz = (n: number, o: { frei?: boolean; dreh?: number; winkel?: boolean; strahl?: string; sehne?: string; achse?: boolean }): Bild => bild(290, 'Zonen auf dem Lochkreis', (s) => {
  const cx = 230, cy = 145, R = 100, w0 = n === 4 ? 45 : n === 3 ? 30 : 0, P = (w: number, q = R): [number, number] => [cx + q * Math.cos((w * Math.PI) / 180), cy - q * Math.sin((w * Math.PI) / 180)];
  kr(s, cx, cy, 132, { fill: '#eef2f7' }); kr(s, cx, cy, R, { stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '14 4 2 4' });
  if (o.achse !== false) { kr(s, cx, cy, 24, { fill: '#fff' }); kr(s, cx, cy, 5, { fill: C.R, stroke: C.R }); t(s, cx - 14, cy + 48, 'A', { fill: C.R }); }
  const fr = [9, -13, 11, -8, 12, -10], ws = Array.from({ length: n }, (_, i) => w0 + (i * 360) / n + (o.dreh ?? 0) + (o.frei ? fr[i] : 0));
  if (o.winkel) ws.forEach((w) => lin(s, cx, cy, ...P(w), { stroke: C.L, 'stroke-width': 1.8 }));
  ws.forEach((w) => { const [x, y] = P(w); zoneK(s, x, y, 15); kr(s, x, y, 3, { fill: C.INK }); });
  if (o.frei) ws.forEach((w) => { const [x1, y1] = P(w + 11), [x2, y2] = P(w + 25), [a1, b1] = P(w - 11), [a2, b2] = P(w - 25); if (n < 6) { einPfeil(s, x1, y1, x2, y2, 'M'); einPfeil(s, a1, b1, a2, b2, 'M'); } else einPfeil(s, x1, y1, x2, y2, 'M'); });
  if (o.dreh) { s.append(el('path', { d: `M${P(100, 60).join(',')} A60 60 0 0 0 ${P(200, 60).join(',')}`, fill: 'none', stroke: C.M, 'stroke-width': 2.4 })); const [x, y] = P(200, 60); einPfeil(s, x - 4, y - 8, x + 3, y + 5, 'M'); }
  if (o.strahl) { const [x, y] = P(ws[0]); lin(s, cx, cy, x, y, { stroke: C.L, 'stroke-width': 4 }); t(s, 390, 60, o.strahl, { fill: C.L }); }
  if (o.sehne) { const a = P(ws[0]), b = P(ws[1]), m: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const q of [a, b]) lin(s, cx, cy, ...q, { stroke: C.GRAU, 'stroke-width': 1.6 }); lin(s, cx, cy, ...m, { stroke: C.GRAU, 'stroke-dasharray': '6 4' }); lin(s, ...a, ...b, { stroke: C.L, 'stroke-width': 4 }); t(s, 390, 60, o.sehne, { fill: C.L }); }
});
const legende = (b: Bild, ...zeilen: string[]): Bild => dazu(b, (s) => zeilen.forEach((q, i) => t(s, 390, 120 + i * 28, q)));

/** Deckel: Zonen beider Lochbilder, auf Wunsch gegeneinander verschoben. */
const deckelZonen = (p: { ax: number; ay: number; ap: number }, o: { sim: boolean; schub?: number; nr?: boolean; mass?: boolean }): Bild => {
  const b: Bild = () => B.deckel({ sim: o.sim, tS: '0,2', tP: '0,05', ax: p.ax, ay: p.ay, ap: p.ap }), k = 1.25;
  const S4 = [[320 - p.ax * k, 235 - p.ay * k], [320 + p.ax * k, 235 - p.ay * k], [320 + p.ax * k, 235 + p.ay * k], [320 - p.ax * k, 235 + p.ay * k]], P2 = [[320 - p.ap * k, 235], [320 + p.ap * k, 235]], d = o.schub ?? 0;
  return dazu(b, (s) => {
    S4.forEach(([x, y]) => zoneK(s, x, y, 9)); P2.forEach(([x, y]) => zoneK(s, x + d, y + d * 0.6, 6));
    if (d) P2.forEach(([x, y]) => { kr(s, x + d, y + d * 0.6, 8, { stroke: ROT }); einPfeil(s, x - 24, y - 26, x + d - 5, y + d * 0.6 - 9, 'F'); });
    if (o.nr) [...S4, ...P2].forEach(([x, y], i) => { const u = y > 300 ? -26 : 34; t(s, x + (i > 3 ? 16 : i === 3 ? 48 : i ? -30 : 20), y + (i > 3 ? 26 : u > 0 ? 24 : -12), String(i + 1), { fill: C.V, 'font-weight': 700 }); });
    if (o.mass) { const [a, c] = [S4[0], P2[0]]; lin(s, a[0], a[1], c[0], a[1], { stroke: C.L, 'stroke-width': 3 }); lin(s, c[0], a[1], c[0], c[1], { stroke: C.L, 'stroke-width': 3 }); lin(s, a[0], a[1], c[0], c[1], { 'stroke-width': 3 }); }
  });
};
const simDreieck = (x: string, y: string, e: string): Bild => bild(260, 'Abstand Stiftloch zu Schraubenloch', (s) => {
  const x0 = 170, y0 = 50, X = 330, Y = 200;
  lin(s, x0, y0, X, y0, { stroke: C.L, 'stroke-width': 3 }); lin(s, X, y0, X, Y, { stroke: C.L, 'stroke-width': 3 }); lin(s, x0, y0, X, Y, { 'stroke-width': 3.4 });
  kr(s, x0, y0, 14, { fill: '#fff' }); kr(s, X, Y, 9, { fill: '#fff' }); t(s, 250, 38, x, { 'text-anchor': 'middle', fill: C.L }); t(s, X + 14, 130, y, { fill: C.L }); t(s, 222, 152, e, { 'text-anchor': 'end', 'font-weight': 600 });
  t(s, 150, 56, 'Schraube', { 'text-anchor': 'end' }); t(s, X + 18, Y + 8, 'Stift');
});

// ---------- Fehler in der Lochplatte ----------
type FT = 'tedPlus' | 'ohneRechteck' | 'ohneAnzahl' | 'ohneDurchmesser';
const F8: Record<FT, { ort: (b: Bild) => Bild; was: string; warum: string; folge: string; folgeWarum: string; fix: string }> = {
  tedPlus: { ort: (b) => ring(b, 215, 354, 60, 24), was: 'Ein theoretisch genaues Mass hat eine Toleranz.', warum: 'Im Rechteck steht ±0,1. Ein Mass im Rechteck zeigt nur, wo die Mitte der Zone sitzt.', folge: 'Die Lage wäre doppelt und widersprüchlich toleriert.', folgeWarum: 'Einmal durch ± und einmal durch die Zone ⌀. Niemand weiss, was gilt.', fix: 'Streiche das ± im Rechteck.' },
  ohneRechteck: { ort: (b) => ring(b, 215, 348, 34, 24), was: 'Ein Lagemass steht ohne Rechteck in der Kette.', warum: 'Alle anderen Lagemasse haben ein Rechteck. Bei diesem fehlt es.', folge: 'Für dieses Mass gälte zusätzlich die Allgemeintoleranz.', folgeWarum: 'Ohne Rechteck ist es ein gewöhnliches Mass. Die Zone hätte keinen genauen Ort mehr.', fix: 'Setze das Mass in ein Rechteck.' },
  ohneAnzahl: { ort: (b) => ring(b, 264, 53, 30, 20), was: 'Über dem Indikator fehlt die Anzahl der Bohrungen.', warum: 'Dort steht nur ⌀9. Wie viele Bohrungen gemeint sind, fehlt.', folge: 'Der Indikator gälte nur für eine einzige Bohrung.', folgeWarum: 'Nur die Bohrung mit dem Pfeil hätte eine Zone. Die anderen wären nicht begrenzt.', fix: 'Schreibe die Anzahl mit × vor ⌀9.' },
  ohneDurchmesser: { ort: (b) => rf(b, 1), was: 'Vor dem Toleranzwert fehlt das Zeichen ⌀.', warum: 'Toleriert ist eine Achse. Die Zone soll rund sein.', folge: 'Die Zone wären zwei Ebenen statt ein Zylinder.', folgeWarum: 'Die Achse wäre dann nur in einer Richtung begrenzt.', fix: 'Setze ⌀ vor den Toleranzwert.' },
};
const FT8 = Object.keys(F8) as FT[];
const pruefStelle: Record<FT, string> = { tedPlus: 'kein ± im Rechteck', ohneRechteck: 'alle Lagemasse im Rechteck', ohneAnzahl: 'Anzahl über dem Rahmen', ohneDurchmesser: '⌀ vor dem Wert' };

/** Vier Löcher in einer Platte; Bezüge und Verhalten je nach Indikator (po9). */
const situation = (art: number): Bild => (art === 0 ? bild(260, 'Zonen fest zu A, B, C', (s) => {
  poly(s, [[150, 30], [430, 30], [430, 210], [150, 210]]); bezugL(s, 150, 210, 430, 210, true); bezugL(s, 150, 30, 150, 210, true); t(s, 440, 216, 'B', { fill: C.R }); t(s, 128, 60, 'C', { fill: C.R });
  for (const x of [220, 360]) for (const y of [80, 160]) { zoneK(s, x, y, 15); kr(s, x, y, 3, { fill: C.INK }); }
  for (const x of [220, 360]) lin(s, 154, 80, x, 80, { stroke: C.L }); dp(s, 154, 160, 205, 160, 'L'); dp(s, 220, 206, 220, 176, 'L'); t(s, 460, 110, 'fest zu', {}); t(s, 460, 138, 'A, B und C');
}) : art === 1 ? legende(kranz(4, { winkel: true, dreh: 20 }), 'Gruppe mittig zu A,', 'Winkel fest,', 'Drehlage frei') : art === 2 ? legende(kranz(4, { frei: true }), 'nur Abstand zu A fest,', 'Winkel frei') : bild(260, 'Gruppe ohne Bezug', (s) => {
  poly(s, [[150, 30], [430, 30], [430, 210], [150, 210]]);
  for (const [x, y] of [[235, 85], [365, 85], [365, 165], [235, 165]]) { zoneK(s, x, y, 15); kr(s, x, y, 3, { fill: C.INK }); }
  poly(s, [[235, 85], [365, 85], [365, 165], [235, 165]], { fill: 'none', stroke: C.L, 'stroke-width': 1.8 });
  einPfeil(s, 300, 125, 300, 96, 'M'); einPfeil(s, 300, 125, 340, 125, 'M'); einPfeil(s, 300, 125, 260, 125, 'M'); einPfeil(s, 300, 125, 300, 154, 'M');
  t(s, 450, 100, 'Gruppe starr,'); t(s, 450, 128, 'Lage auf der'); t(s, 450, 156, 'Platte frei');
}));
const V9: { zeile: GtZeile; text: string; falle: string }[] = [
  { zeile: z('position', '0,2', ['A', 'B', 'C'], { zone: '⌀' }), text: `Fest zu Auflage und zwei Kanten heisst drei Bezüge: ${r('A, B, C')}.`, falle: 'Mit A allein wüsste man nicht, wo das Loch auf der Platte sitzt.' },
  { zeile: z('position', '0,2 CZ', ['A'], { zone: '⌀' }), text: `Mittig zu ${r('A')} heisst Bezug A. Zueinander stimmen heisst CZ. Die Drehlage ist egal, also kein weiterer Bezug.`, falle: 'Mit SZ wären die Winkel frei.' },
  { zeile: z('position', '0,2 SZ', ['A'], { zone: '⌀' }), text: `Nur der Abstand zu ${r('A')} zählt. Jede Zone steht für sich: SZ.`, falle: 'CZ würde auch die Winkel festhalten. Das ist nicht verlangt.' },
  { zeile: z('position', '0,2 CZ', [], { zone: '⌀' }), text: 'Die Lage auf dem Teil ist egal, also kein Bezug. Zueinander stimmen heisst CZ.', falle: 'Mit einem Bezug wäre die Lage auf dem Teil auch begrenzt.' },
];

// ---------- Stufe (Lage wie anschlag: xA = 210, xB = 210 + 5 · L) ----------
const stufe = (L: number, o: { lage?: 'max' | 'min' | 'schief'; w?: string; halb?: string }): Bild => dazu(() => B.anschlag({ t: '0,1', L, mitIndikator: false }), (s) => {
  const xA = 210, xB = 210 + 5 * L, q = 13;
  band(s, xA, 152, xA, 246, 2 * q); band(s, xB, 232, xB, 326, 2 * q);
  if (o.halb) { dp(s, xA, 268, xA + q, 268); dp(s, xB - q, 268, xB, 268); t(s, xB + q + 12, 272, `je ${o.halb} auf jede Seite`, { fill: C.V }); }
  if (!o.lage) return;
  const e = o.lage === 'max' ? q : -q, st = { 'stroke-width': 4 };
  if (o.lage === 'schief') { lin(s, xA - 10, 160, xA + 10, 240, st); lin(s, xB + 10, 240, xB - 10, 320, st); return; }
  lin(s, xA - e, 160, xA - e, 240, st); lin(s, xB + e, 240, xB + e, 320, st);
  lin(s, xA - e, 242, xA - e, 350, { stroke: C.L }); lin(s, xB + e, 322, xB + e, 350, { stroke: C.L }); dp(s, xA - e, 344, xB + e, 344, 'L');
  t(s, (xA + xB) / 2, 370, o.w ?? '', { fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
});

export const SCHRITTE: SchrittMap = punkt({
  po1: (p: { n: number; a: number; p: number; hh: number; d: number; t: number; frage: number }) => {
    const o: Pl = { n: p.n, a: p.a, p: p.p, h: p.hh, d: p.d, t: h(p.t), frage: p.frage }, b: Bild = () => B.lochplatte(o), x = p.a + (p.frage - 1) * p.p, m = p.frage - 1;
    return E([
      [gegGes(`${v(`⌀${h(p.t)} mm`)} zu A, B, C, erste Bohrung ${l(`a = ${p.a} mm`)}, Teilung ${l(`p = ${p.p} mm`)}`, `Anzahl, Abstand x von Bohrung ${p.frage} zu C, Bedeutung der Masse, Zone`), b],
      [`a) Lies über dem Rahmen: ${p.n}×. Der Indikator gilt für ${l(`${p.n} Bohrungen`)}. Jede bekommt ihre eigene Zone.`, hebe(b, `${p.n}× ⌀${p.d}`)],
      [`Die Kette beginnt an der ${r('Kante C')}. Zähle die Abstände bis zur orangen Bohrung: einmal ${p.a}, dann ${m}-mal ${p.p}.`, dazu(b, (s) => { bezugL(s, 110, 140, 110, 320, true); dp(s, 110, 386, px(o, m), 386, 'L'); lin(s, px(o, m), 362, px(o, m), 392, { stroke: C.L }); lin(s, 110, 362, 110, 392, { stroke: C.L }); t(s, (110 + px(o, m)) / 2, 380, 'x', { fill: C.L, 'text-anchor': 'middle' }); })],
      [`b) Einsetzen: ${eq(`x = ${p.a} + ${m} · ${p.p} = ${l(`${x} mm`)}`)}`, mitZeilen(strich(b, [px(o, m), py(o) + 30, px(o, m), 350]), [`x = ${p.a} + ${m} · ${p.p} = ${x} mm`], { resultat: true })],
      [`c) Ein Mass im Rechteck sagt nur, wo die Mitte der Zone sitzt. <b>Es hat keine eigene Toleranz.</b> Auch die Allgemeintoleranz gilt nicht.`, hebe(b, String(p.p))],
      [`d) Setze die Zone genau auf diesen Ort. Das ⌀ vor dem Wert macht sie rund: <b>Zylinder ⌀${h(p.t)} um die Sollage</b>. Im Bild ist sie stark vergrössert.`, zonenAnLoechern(bezuegeBC(b), o)],
      ['Die gebohrte Achse darf überall in der Zone liegen. Die Zone wandert nicht mit. Um die Ist-Achse gelegt, wäre jedes Teil gut.', lupe({ w: h(p.t), ist: [0.45, 0.35], n: 'Mitte = Sollort' })],
      [`Kontrolle: Von Bohrung 1 bis ${p.n} sind es ${p.n - 1} Abstände. Die letzte sitzt bei ${p.a} + ${p.n - 1} · ${p.p} = ${p.a + (p.n - 1) * p.p} mm. ${p.frage === p.n ? 'Das ist gerade die gesuchte.' : `Bohrung ${p.frage} liegt davor: ${x} mm passt.`}`, bezuegeBC(b)],
    ]);
  },

  po8: (p: { f: FT; n: number; t: number }) => {
    const o: Pl = { n: p.n, a: 20, p: 30, h: 30, d: 9, t: h(p.t) }, b: Bild = () => B.lochplatte({ ...o, fehler: p.f }), ok: Bild = () => B.lochplatte(o), F = F8[p.f];
    return E([
      ['Prüfe vier Stellen der Reihe nach: Anzahl über dem Rahmen, ⌀ vor dem Wert, Rechtecke in der Kette, kein ± im Rechteck.', b],
      [`a) Diese Stelle stimmt nicht: <b>${F.was}</b> ${F.warum}`, F.ort(b)],
      [`b) Folge: <b>${F.folge}</b> ${F.folgeWarum}`, p.f === 'ohneDurchmesser' ? dazu(b, (s) => { for (let i = 0; i < p.n; i++) band(s, px(o, i), 190, px(o, i), 270, 12); }) : p.f === 'ohneAnzahl' ? dazu(b, (s) => { zoneK(s, px(o, 0), py(o), 11); for (let i = 1; i < p.n; i++) t(s, px(o, i), py(o) + 7, '?', { 'text-anchor': 'middle', fill: ROT, 'font-weight': 700, 'font-size': 22 }); }) : dazu(b, (s) => { zoneK(s, px(o, 0), py(o), 11); for (let i = 1; i < p.n; i++) { zoneK(s, px(o, i), py(o), 11); dp(s, px(o, i) - 26, py(o) - 32, px(o, i) + 26, py(o) - 32, 'F'); } })],
      [`c) ${F.fix} Der Rahmen lautet: <b>Position | ⌀${h(p.t)} | A | B | C</b>. A zuerst, denn dort liegt die Platte auf.`, rf(ok, 0, 1, 2, 3, 4)],
      [`Jetzt sitzt um jeden Sollort ein ${v(`Zylinder ⌀${h(p.t)}`)}. Die Masse im Rechteck zählen ab ${r('B')} und ${r('C')}.`, zonenAnLoechern(bezuegeBC(ok), o)],
      ['Kontrolle: Geh die vier Stellen nochmals durch. Im falschen Bild war nur eine davon nicht erfüllt.', liste(['Prüfstelle', 'im falschen Bild'], FT8.map((k) => [pruefStelle[k], k === p.f ? 'nein, das ist der Fehler' : 'ja, stimmt'] as [string, string]), [FT8.indexOf(p.f)], 330)],
    ]);
  },

  po2: (p: { a: number; x: number; y: number }) => {
    const a = h(p.a), S = h(2 * p.a), e = (p.a * Math.SQRT2) / 100, e3 = fmt(e, 3), D = fmt((2 * p.a * Math.SQRT2) / 100, 3), D2 = fmt((2 * p.a * Math.SQRT2) / 100, 2);
    const b: Bild = () => B.zonenVergleich({ a, seite: '?', dUm: '?' }), f: Bild = () => B.zonenVergleich({ a, seite: S, dUm: D2 });
    return E([
      [gegGes(`Lage ${p.x} und ${p.y} mm, beide ${l(`±${a} mm`)}`, 'Quadratseite s, Abweichung e in der Ecke, ⌀ D der Zone, Flächenvergleich'), b],
      [`a) ±${a} heisst: ${a} nach links und ${a} nach rechts. ${eq(`s = 2 · ${a} = ${l(`${S} mm`)}`)}`, mitZeilen(quadratNur(S, a), [`s = 2 · ${a} = ${S} mm`], { resultat: true })],
      ['Geh vom Sollort in die Ecke. Du gehst a nach rechts und a nach oben. Der direkte Weg ist die Diagonale. Darum Pythagoras.', eckDreieck(a, 'e = ?')],
      [`b) Einsetzen: ${eq(`e = ${a} · √2 = ${l(`${e3} mm`)}`)}`, mitZeilen(eckDreieck(a, e3), [`e = ${a} · √2 = ${e3} mm`], { resultat: true })],
      [`c) Der neue Kreis geht durch alle vier Ecken. Sein Radius ist e, sein Durchmesser das Doppelte: ${eq(`D = 2 · ${a} · √2 = ${l(`${D} mm`)}`)}`, mitZeilen(f, [`D = 2 · ${a} · √2 = ${D} mm`], { resultat: true })],
      ['d) Vergleiche Flächen: Kreis π : 4 · D², Quadrat s². Weil D = s · √2 ist, wird D² = 2 · s². Das Verhältnis ist π : 2.', dazu(f, (s) => { const c = Array.from(s.querySelectorAll('circle')).find((k) => k.getAttribute('stroke') === C.R)!; c.setAttribute('fill', C.R); c.setAttribute('fill-opacity', '0.18'); })],
      [`π : 2 = 1,571. Der Kreis ist also um ${eq(l('57 %'))} grösser. So viel mehr Platz hat die Werkstatt.`, mitZeilen(f, ['π : 2 = 1,571', 'also 57 % mehr Fläche'], { resultat: true })],
      [`Kontrolle: Der Kreis in das Quadrat gelegt hätte nur ⌀${S} mm. Er schneidet die Ecken ab. ${D2} mm ist grösser als ${S} mm, also passt der Kreis durch die Ecken.`, () => B.zonenVergleich({ a, seite: S, dUm: D2, dEin: S })],
    ]);
  },

  po3: (p: { t: number; dx: number }) => {
    const T = fmt(p.t / 1000, 2), R = um3(p.t / 2), e = p.t / (2000 * Math.SQRT2), e4 = fmt(e, 4), S3 = fmt(p.t / (1000 * Math.SQRT2), 3);
    const b: Bild = () => B.zonenVergleich({ a: '?', seite: '?', dUm: T }), f: Bild = () => B.zonenVergleich({ a: fmt(e, 3), seite: S3, dUm: T });
    return E([
      [gegGes(`Position ${v(`t = ⌀${T} mm`)}`, `Radius r, sicheres ±e in x und y, Urteil für Δx = ${um3(p.dx)} mm`), b],
      [`a) Vom Sollort darf die Achse höchstens einen Radius weit weg: ${eq(`r = ${T} : 2 = ${l(`${R} mm`)}`)}`, mitZeilen(lupe({ w: T, radius: R }), [`r = ${T} : 2 = ${R} mm`], { resultat: true })],
      ['Nimm nicht einfach ±r. Dieses Quadrat (grau) ragt in den Ecken aus dem Kreis. Eine Achse dort wäre Ausschuss.', lupe({ w: T, quadrat: true, ist: [0.92, 0.92], gut: false })],
      ['Mach das Quadrat kleiner, bis die Ecke auf dem Kreis liegt. Dann ist r die Diagonale und e die Seite im Dreieck.', eckDreieck('e', 'r')],
      [`b) Einsetzen: ${eq(`e = ${T} : (2 · √2) = ${l(`${e4} mm`)}`)}`, mitZeilen(f, [`e = ${T} : (2 · √2) = ${e4} mm`], { resultat: true })],
      [`Kontrolle: Die Ecke liegt e · √2 weit weg: ${e4} · 1,414 = ${R} mm. Das ist genau der Radius.`, mitZeilen(eckDreieck(e4, R), [`${e4} · 1,414 = ${R} mm`])],
      [`c) Δx = ${um3(p.dx)} mm ist mehr als ±${e4}. Aber Δy = 0. Der Weg zum Sollort ist also nur ${um3(p.dx)} mm und kleiner als r = ${R} mm. <b>Gut, die Achse liegt noch im Kreis.</b>`, lupe({ w: T, ist: [p.dx / (p.t / 2), 0], dx: um3(p.dx), dy: '0', r: um3(p.dx), gut: true })],
    ]);
  },

  po4: (p: { t: number; d: [number, number][]; ecke: number; grenz: number }) => {
    const T = fmt(p.t / 1000, 1), H = um3(p.t / 2), o: Pl = { n: 4, a: 20, p: 30, h: 30, d: 9, t: T }, b: Bild = () => B.lochplatte(o);
    const rel = (i: number): [number, number] => [p.d[i][0] / (p.t / 2), p.d[i][1] / (p.t / 2)], q = p.d[p.grenz], g = p.d[p.ecke], rr = (i: number) => Math.hypot(...p.d[i]), A = (n: number) => um3(Math.abs(n)), L = (i: number, x: object = {}) => lupe({ w: T, n: `Bohrung ${i + 1}`, ist: rel(i), ...x });
    const fq = um3(2 * rr(p.grenz)), fg = um3(2 * rr(p.ecke)), X = [20, 50, 80, 110], rest = [0, 1, 2, 3].filter((i) => i !== p.grenz && i !== p.ecke);
    return E([
      [gegGes(`Position ${v(`t = ⌀${T} mm`)}, Soll- und Istwerte von vier Bohrungen`, `f von Bohrung ${p.grenz + 1}, Ausschuss, Grund`), b],
      [`Um jeden Sollort sitzt ein ${v(`Zylinder ⌀${T}`)}. Sein Radius ist ${H} mm. Die gemessene Achse muss darin liegen. Im Bild ist die Zone stark vergrössert.`, zonenAnLoechern(bezuegeBC(b), o)],
      [`Bohrung ${p.grenz + 1}, Ist minus Soll: Δx = ${um3(X[p.grenz] * 1000 + q[0])} − ${X[p.grenz]} = ${l(um3(q[0]))} mm. Δy = ${um3(30000 + q[1])} − 30 = ${l(um3(q[1]))} mm.`, L(p.grenz, { dx: um3(q[0]), dy: um3(q[1]) })],
      [`Δx und Δy stehen rechtwinklig. Der direkte Weg ist: ${eq(`r = √(${A(q[0])}² + ${A(q[1])}²) = ${um3(rr(p.grenz))} mm`)} Das ist ein Radius. t ist ein Durchmesser. Darum nimmst du 2 · r.`, L(p.grenz, { dx: um3(q[0]), dy: um3(q[1]), r: um3(rr(p.grenz)) })],
      [`a) Einsetzen: ${eq(`f = 2 · ${um3(rr(p.grenz))} = ${l(`${fq} mm`)}`)}`, mitZeilen(L(p.grenz, { r: um3(rr(p.grenz)) }), [`f = 2 · ${um3(rr(p.grenz))} = ${fq} mm`], { resultat: true })],
      [`b) f = ${fq} mm und t = ${T} mm sind gleich. Der Punkt liegt genau auf dem Kreis. Das ist noch erlaubt: <b>Gut, genau an der Grenze.</b>`, L(p.grenz, { r: um3(rr(p.grenz)), gut: true })],
      [`c) <b>Bohrung ${p.ecke + 1}</b>: ${eq(`f = 2 · √(${A(g[0])}² + ${A(g[1])}²) = ${fg} mm`)} Das ist mehr als ${T} mm: Ausschuss.`, mitZeilen(L(p.ecke, { dx: um3(g[0]), dy: um3(g[1]), r: um3(rr(p.ecke)), gut: false }), [`f = ${fg} mm > ${T} mm`])],
      [`d) Einzeln sind ${A(g[0])} und ${A(g[1])} mm kleiner als ${H} mm. <b>Schräg addiert: r = √(Δx² + Δy²) ist zu gross.</b> Der Punkt liegt noch im grauen Quadrat, aber nicht im Kreis.`, L(p.ecke, { quadrat: true, r: um3(rr(p.ecke)) })],
      [`Kontrolle der anderen: ${rest.map((i) => `Bohrung ${i + 1}: f = ${um3(2 * rr(i))} mm`).join(', ')}. Beide sind kleiner als ${T} mm. Es gibt nur einen Ausschuss.`, dazu(lupe({ w: T, n: 'alle vier Bohrungen', ist: rel(rest[0]) }), (s) => [0, 1, 2, 3].forEach((i) => { const [x, y] = rel(i), X0 = 220 + x * 96, Y0 = 145 - y * 96; kr(s, X0, Y0, 7, { fill: i === p.ecke ? ROT : C.INK, stroke: i === p.ecke ? ROT : C.INK }); }))],
    ]);
  },

  po5: (p: { t1: number; t2: number }) => {
    const b: Bild = () => B.lagerwand({ t1: h(p.t1), t2: h(p.t2), a: 30, p: 70, h: 45 }), Z: Bild = () => B.rechteckZone(h(p.t1), h(p.t2), p.t2 * 12, p.t1 * 12);
    const o = fmt(p.t1 / 200, 3), re = fmt(p.t2 / 200, 3), e = fmt(Math.hypot(p.t1, p.t2) / 200, 3), w = p.t2 * 6, H = p.t1 * 6;
    const weg = (x: number, y: number): Bild => dazu(Z, (s) => { einPfeil(s, 320, 185, 320 + x, 185 - y, 'L'); kr(s, 320, 185, 5, { fill: C.INK }); });
    return E([
      [gegGes(`obere Zeile ${v(`t₁ = ${h(p.t1)} mm`)}, untere Zeile ${v(`t₂ = ${h(p.t2)} mm`)}, beide ohne ⌀`, 'Form der Zone, Abweichung nach oben, nach rechts und in der Ecke, Wirkung von CZ'), b],
      [`a) Ohne ⌀ ist die Zone nicht rund. ∥ A sagt: Die Ebenen liegen parallel zu ${r('A')}. Also <b>zwei waagrechte Ebenen, Abstand ${h(p.t1)}</b>.`, dazu(b, (s) => { bezugL(s, 150, 360, 486, 360, true); band(s, 180, 252, 264, 252, 16); })],
      [`Die untere Zeile gibt zwei senkrechte Ebenen im Abstand ${h(p.t2)}. Beide Zeilen zusammen bilden ein Rechteck. Der Sollort ist in der Mitte.`, Z],
      [`b) Nach oben bleibt nur die halbe Breite: ${eq(`e = ${h(p.t1)} : 2 = ${l(`${o} mm`)}`)}`, mitZeilen(weg(0, H), [`e = ${h(p.t1)} : 2 = ${o} mm`], { resultat: true })],
      [`c) Nach rechts ebenso: ${eq(`e = ${h(p.t2)} : 2 = ${l(`${re} mm`)}`)}`, mitZeilen(weg(w, 0), [`e = ${h(p.t2)} : 2 = ${re} mm`], { resultat: true })],
      [`d) In die Ecke gehst du beides gleichzeitig. Rechter Winkel, also Pythagoras: ${eq(`e<sub>max</sub> = √(${o}² + ${re}²) = ${l(`${e} mm`)}`)}`, mitZeilen(weg(w, H), [`e_max = √(${o}² + ${re}²) = ${e} mm`], { resultat: true })],
      [`Kontrolle: Die Diagonale ist länger als jede Seite: ${e} > ${o}. Sie ist kürzer als der Umweg: ${o} + ${re} = ${fmt((p.t1 + p.t2) / 200, 3)} mm. Passt.`, weg(w, H)],
      ['e) CZ verbindet die zwei Höhenzonen. <b>Beide Bohrungen haben eine gemeinsame Höhenzone.</b> So fluchten sie, und die Welle passt durch.', dazu(b, (s) => band(s, 182, 252, 430, 252, 16))],
    ]);
  },

  po6: (p: { n: number; lk: number; d: number; t: string; mod: 'SZ' | 'CZ' }) => {
    const b: Bild = () => B.flansch({ n: p.n, lk: p.lk, d: p.d, t: p.t, mod: p.mod }), cz = p.mod === 'CZ', hw = 180 / p.n, s2 = fmt(p.lk * Math.sin(Math.PI / p.n), 2), R = fmt(p.lk / 2, 1);
    return E([
      [gegGes(`${l(`D<sub>LK</sub> = ⌀${p.lk} mm`)}, n = ${p.n} Bohrungen, Position ${v(`⌀${p.t} ${p.mod}`)} zu A`, `Abstand zu A, Sehne s, Bedeutung von ${p.mod}, was frei bleibt`), b],
      [`a) Alle Sollorte liegen auf dem Lochkreis um die ${r('Achse A')}. Bis zu A ist es der Radius: ${eq(`${p.lk} : 2 = ${l(`${R} mm`)}`)}`, mitZeilen(kranz(p.n, { strahl: `Radius = ${R} mm` }), [`${p.lk} : 2 = ${R} mm`], { resultat: true })],
      [`Zwei Nachbarn und A bilden ein Dreieck. Der Winkel bei A ist 360° : ${p.n} = ${360 / p.n}°. Halbiere das Dreieck. Dann hast du ein rechtwinkliges Dreieck mit ${hw}°.`, kranz(p.n, { sehne: 'blau: Sehne s' })],
      [`b) Einsetzen: ${eq(`s = ${p.lk} · sin ${hw}° = ${l(`${s2} mm`)}`)}`, mitZeilen(kranz(p.n, { sehne: `s = ${s2} mm` }), [`s = ${p.lk} · sin ${hw}° = ${s2} mm`], { resultat: true })],
      [`Kontrolle: ${p.n === 6 ? `Bei 6 Bohrungen ist die Sehne genau so lang wie der Radius: ${R} mm. Stimmt.` : `Der Bogen zwischen zwei Bohrungen ist ${fmt((p.lk * Math.PI) / p.n, 1)} mm lang. Die gerade Sehne muss kürzer sein: ${s2} mm passt.`}`, kranz(p.n, { sehne: `s = ${s2} mm` })],
      cz ? ['c) CZ macht aus allen Zonen eine starre Gruppe. Fest sind <b>Abstand zu A und Winkel zueinander</b>.', legende(kranz(p.n, { winkel: true }), 'CZ: starre Gruppe')]
        : ['c) SZ lässt jede Zone für sich. Sie darf auf dem Lochkreis wandern. Fest ist <b>nur der Abstand jeder Bohrung zu A</b>. Die Winkel hielte erst CZ fest.', legende(kranz(p.n, { frei: true }), 'SZ: jede Zone für sich')],
      ['d) A ist nur eine Achse. Um sie herum kann man alles drehen. Frei bleibt <b>die Drehlage des Lochbilds um A</b>. Dafür bräuchte es einen zweiten Bezug.', legende(kranz(p.n, { winkel: true, dreh: 18 }), 'auch mit CZ', 'drehbar um A')],
    ]);
  },

  po9: (p: { reihe: number[]; frage: number[] }) => {
    const b: Bild = () => B.indikatorTafel(p.reihe.map((i) => [V9[i].zeile])), rest = [0, 1, 2, 3].find((i) => !p.frage.includes(i))!, y = (i: number) => 11 + p.reihe.indexOf(i) * 62;
    const kast = (i: number): Bild => kasten(b, [108, y(i), 300, 56]);
    return E([
      ['Übersetze jede Funktion mit zwei Fragen: Wozu muss es passen, also welche <b>Bezüge</b>? Müssen die Bohrungen zueinander stimmen, also <b>CZ</b>?', b],
      ...p.frage.flatMap((i, j): [string, Bild][] => [
        [`${'abc'[j]}) ${V9[i].text}`, situation(i)],
        [`Das steht so in <b>Indikator ${p.reihe.indexOf(i) + 1}</b>. ${V9[i].falle}`, kast(i)],
      ]),
      [`Kontrolle: Übrig bleibt Indikator ${p.reihe.indexOf(rest) + 1}. ${['Er bindet jede Bohrung an A, B und C.', 'Er hält eine Gruppe mittig zu A.', 'Er gibt nur den Abstand zu A.', 'Er hält die Bohrungen nur zueinander.'][rest]} Das hat keine der drei Funktionen verlangt.`, kast(rest)],
      ['d) Achse im Zylinder heisst ⌀. Zuerst A, dann B, dann C. Also <b>Position | ⌀0,1 | A | B | C</b>.', rahmenListe([[z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀' })], 'zuerst A, dann B, dann C', true])],
    ]);
  },

  po7: (p: { ax: number; ay: number; ap: number }) => {
    const b: Bild = () => B.deckel({ sim: true, tS: '0,2', tP: '0,05', ax: p.ax, ay: p.ay, ap: p.ap }), x = (p.ax - p.ap) / 2, y = p.ay / 2, e = fmt(Math.hypot(x, y), 2), xT = fmt(x, 1), yT = fmt(y, 1);
    return E([
      [gegGes(`4 Schraubenlöcher ${v('⌀0,2 CZ')}, 2 Stiftlöcher ${v('⌀0,05 CZ')}, beide mit SIM`, 'Anzahl Zonen, Wirkung von SIM, Abstand e vom Stiftloch zum nächsten Schraubenloch'), b],
      [`a) Jede Bohrung hat ihre eigene Zone. Zähle: 4 + 2 = ${l('6 Zonen')}.`, deckelZonen(p, { sim: true, nr: true })],
      ['CZ hält die vier Schraubenzonen zusammen. CZ hält auch die zwei Stiftzonen zusammen. Das sind erst zwei getrennte Gruppen.', dazu(b, (s) => { const k = 1.25, f = { fill: 'none', 'stroke-width': 3, 'stroke-dasharray': '9 6' }; poly(s, [[320 - p.ax * k, 235 - p.ay * k], [320 + p.ax * k, 235 - p.ay * k], [320 + p.ax * k, 235 + p.ay * k], [320 - p.ax * k, 235 + p.ay * k]], { ...f, stroke: C.V }); lin(s, 320 - p.ap * k, 235, 320 + p.ap * k, 235, { stroke: C.M, 'stroke-width': 4 }); })],
      ['b) SIM verbindet diese zwei Gruppen. <b>Beide Lochbilder bilden zusammen eine Gruppe.</b> Die Werte 0,2 und 0,05 bleiben, wie sie sind.', hebe(deckelZonen(p, { sim: true }), 'SIM')],
      ['c) Ohne SIM darf jede Gruppe für sich wandern: <b>Die Stiftlöcher sind gegen die Schraubenlöcher verschoben.</b> Der Deckel sitzt dann falsch.', deckelZonen(p, { sim: false, schub: 16 })],
      ['d) Die Stifte richten den Deckel aus, nicht die Kanten. <b>Es zählt nur die Lage der Bohrungen zueinander.</b> Darum steht kein Bezug im Rahmen.', deckelZonen(p, { sim: true })],
      [`e) Seitlicher Abstand: ${eq(`x = (${p.ax} − ${p.ap}) : 2 = ${xT} mm`)} Höhe: ${eq(`y = ${p.ay} : 2 = ${yT} mm`)}`, deckelZonen(p, { sim: true, mass: true })],
      [`Einsetzen: ${eq(`e = √(${xT}² + ${yT}²) = ${l(`${e} mm`)}`)}`, mitZeilen(simDreieck(`x = ${xT}`, `y = ${yT}`, `e = ${e}`), [`e = √(${xT}² + ${yT}²) = ${e} mm`], { resultat: true })],
      [`Kontrolle: e muss länger sein als y = ${yT} mm und kürzer als x + y = ${fmt(x + y, 1)} mm. ${e} mm liegt dazwischen.`, simDreieck(`x = ${xT}`, `y = ${yT}`, `e = ${e}`)],
    ]);
  },

  po10: (p: { L: number; t: number }) => {
    const b: Bild = () => B.anschlag({ t: h(p.t), L: p.L }), T = h(p.t), H = h(p.t / 2), M = fmt(p.L + p.t / 100, 2), m = fmt(p.L - p.t / 100, 2);
    return E([
      [gegGes(`${l(`L = ${p.L} mm`)} theoretisch genau, Position ${v(`t = ${T} mm`)} mit CZ`, 'grösster und kleinster Abstand, gleichwertiges ±, zusätzliche Wirkung'), b],
      [`Um jede Sollfläche liegt eine ${v('Zone aus zwei Ebenen')}. Sie ist ${T} mm breit und liegt mittig: ${H} mm auf jeder Seite. CZ hält beide im Abstand ${p.L}.`, stufe(p.L, { halb: H })],
      ['Am grössten wird der Abstand, wenn beide Flächen ganz nach aussen gehen. Jede bringt t : 2. Zusammen ist das t.', stufe(p.L, { lage: 'max', w: 'L_max' })],
      [`a) Einsetzen: ${eq(`L<sub>max</sub> = ${p.L} + ${T} = ${l(`${M} mm`)}`)}`, mitZeilen(stufe(p.L, { lage: 'max', w: M }), [`L_max = ${p.L} + ${T} = ${M} mm`], { resultat: true })],
      [`b) Beide Flächen ganz nach innen: ${eq(`L<sub>min</sub> = ${p.L} − ${T} = ${l(`${m} mm`)}`)}`, mitZeilen(stufe(p.L, { lage: 'min', w: m }), [`L_min = ${p.L} − ${T} = ${m} mm`], { resultat: true })],
      [`c) Von ${m} bis ${M} mm ist es dasselbe wie <b>${p.L} ±${T}</b>. ±${H} wäre falsch: So viel wandert schon eine Fläche allein.`, () => B.anschlag({ t: T, L: p.L, plusMinus: `±${T}` })],
      [`Kontrolle: ${M} − ${m} = ${h(2 * p.t)} mm. Das sind zwei Zonen zu ${T} mm. Stimmt.`, stufe(p.L, { halb: H })],
      ['d) Die zwei Zonen sind zueinander parallel. Schiefe Flächen haben nur wenig Platz. Zusätzlich begrenzt ist <b>die Parallelität der zwei Flächen</b>.', stufe(p.L, { lage: 'schief' })],
    ]);
  },
});
