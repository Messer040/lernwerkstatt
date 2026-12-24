// Bausteine für die Bild-Erklärungen im Kapitel Leistung, Wirkungsgrad.
// Referenzen für eigene Motive: K0685 (Solarmodul mit 36 Zellen), K0519 (Hydraulikzylinder im Längsschnitt).
import { C, blatt, boden, el, geschw, kraft, line, moment, ref, txt } from '../../../core/draw/svg';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';
import { fmt, parseZahl } from '../../../core/zahl';

export const g = 9.81;
export const d2 = (x: number) => fmt(x, 2);
export const d3 = (x: number) => fmt(x, 3);
/** Gerundeter Zahlenwert, so wie er in den Schritten steht. Damit rechnen die Kontrollen. */
export const R = (x: number, d?: number) => parseZahl(fmt(x, d));
/** Resultat einer Kontrolle: gleich oder (wegen der Rundung) ungefähr gleich. */
export const kon = (x: number, soll: number, e = '', d?: number) => {
  const a = fmt(x, d), b = fmt(soll, d), u = e ? ' ' + e : '';
  return a === b ? `${b}${u}` : `${a}${u} ≈ ${b}${u}`;
};
/** «=» oder, wenn die gerundeten Zahlen nicht genau aufgehen, «≈». x = Rechnung mit den gezeigten Zahlen. */
export const gl = (x: number, soll: number, d?: number) => (fmt(x, d) === fmt(soll, d) ? '=' : '≈');
/** Resultatbild: letzte Zeile gelb. */
export const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
export const zei = (b: Bild, ...z: string[]) => mitZeilen(b, z);

const GELB = '#ffd84d';
/** Masse des Leistungsfluss-Bilds (gleich wie fluss() in bilder.ts). */
const flussMass = (n: number) => {
  const bw = n > 2 ? 108 : 120, gap = n > 2 ? 62 : 95;
  return { bw, gap, x0: (640 - (n * bw + (n + 1) * gap)) / 2 };
};
/** Leistungsfluss: Stufe i (0 = erste Maschine) gelb umranden: «Hier rechnest du jetzt». */
export const stufe = (b: Bild, i: number, n: number): Bild => dazu(b, (s) => {
  const { bw, gap, x0 } = flussMass(n);
  s.append(el('rect', { x: x0 + gap + i * (bw + gap) - 6, y: 69, width: bw + 12, height: 82, rx: 10, fill: 'none', stroke: GELB, 'stroke-width': 6 }));
});
/** Leistungsfluss: Text unter Pfeil i (0 = Zufuhr). */
export const unter = (b: Bild, i: number, n: number, t: string, farbe: string = C.INK): Bild => dazu(b, (s) => {
  const { bw, gap, x0 } = flussMass(n);
  txt(s, x0 + i * (bw + gap) + gap / 2, 170, t, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600, fill: farbe });
});
/** Freier Text im Bild. */
export const schrift = (b: Bild, x: number, y: number, t: string, o: Record<string, string | number> = {}): Bild => dazu(b, (s) => {
  txt(s, x, y, t, { 'font-size': 17, 'font-weight': 600, fill: C.V, ...o });
});

/** Tabelle als Bild. hl = Zeile gelb, sp = Spalte gelb (0-basiert). Leere Zellen füllen sich Schritt für Schritt. */
export function tabelle(titel: string, kopf: string[], zeilen: string[][], o: { hl?: number; sp?: number; breiten?: number[]; schrift?: number } = {}): SVGSVGElement {
  const h = 38, n = kopf.length, br: number[] = o.breiten ?? Array<number>(n).fill(600 / n), fs = o.schrift ?? 20;
  const s = blatt(30 + h * (zeilen.length + 1), titel);
  const xs: number[] = br.reduce<number[]>((a, b) => [...a, a[a.length - 1] + b], [20]), y0 = 14, H = h * (zeilen.length + 1), B = xs[n] - 20;
  s.append(el('rect', { x: 20, y: y0, width: B, height: h, fill: '#e9edf3' }));
  if (o.sp !== undefined) s.append(el('rect', { x: xs[o.sp], y: y0, width: br[o.sp], height: H, fill: '#fff3bf' }));
  if (o.hl !== undefined) s.append(el('rect', { x: 20, y: y0 + h * (o.hl + 1), width: B, height: h, fill: '#fff3bf' }));
  for (let i = 0; i <= zeilen.length + 1; i++) line(s, 20, y0 + i * h, 20 + B, y0 + i * h, { stroke: '#9aa4b1' });
  xs.forEach((x: number) => line(s, x, y0, x, y0 + H, { stroke: '#9aa4b1' }));
  kopf.forEach((t, j) => txt(s, (xs[j] + xs[j + 1]) / 2, y0 + 26, t, { 'text-anchor': 'middle', 'font-size': fs - 1, 'font-weight': 700 }));
  zeilen.forEach((z, i) => z.forEach((t, j) => { if (t) txt(s, (xs[j] + xs[j + 1]) / 2, y0 + h * (i + 1) + 26, t, { 'text-anchor': 'middle', 'font-size': fs }); }));
  return s;
}

export interface Teil { v: number; t?: string; art: 'nutz' | 'verlust' | 'zu' | 'leer' }
const TEILFARBE = { nutz: '#f6b48a', verlust: '#d3d7dd', zu: '#fbdcc6', leer: '#ffffff' };
/** Leistungsbalken im gleichen Massstab: orange = Nutzen, grau = Verlust. */
export function balkenBild(titel: string, reihen: { name: string; teile: Teil[] }[], max: number): SVGSVGElement {
  const s = blatt(20 + reihen.length * 82, titel), W = 590;
  reihen.forEach((r, i) => {
    const y = 14 + i * 82;
    txt(s, 24, y + 18, r.name, { 'font-size': 19, 'font-weight': 600 });
    let x = 24;
    r.teile.forEach((q) => {
      const b = (q.v / max) * W;
      s.append(el('rect', { x, y: y + 28, width: Math.max(b, 2), height: 40, fill: TEILFARBE[q.art], stroke: '#555', 'stroke-width': 1.4 }));
      // Kurze Stücke: Text rechts neben den Balken schreiben
      if (q.t) {
        const breit = q.t.replace(/_/g, '').length * 9.6 + 8;
        if (breit < b) txt(s, x + b / 2, y + 54, q.t, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
        else txt(s, x + b + 8, y + 54, q.t, { 'font-size': 18, 'font-weight': 600 });
      }
      x += b;
    });
  });
  return s;
}

/** Reifen auf der Strasse: Moment am Rad, Radius, Antriebskraft am Boden (Fahrt nach rechts). */
export function reifen(o: { M?: string; r?: string; F?: string }): SVGSVGElement {
  const s = blatt(280, 'Hinterrad auf der Strasse'), cx = 290, cy = 132, r = 96;
  boden(s, 90, cy + r, 470, 14);
  s.append(el('circle', { cx, cy, r, fill: '#555', stroke: '#222', 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: 66, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: 6, fill: C.INK }));
  if (o.r) {
    line(s, cx, cy, cx, cy + r, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
    line(s, cx + 4, cy + 34, cx + 128, cy + 34, { stroke: C.L });
    txt(s, cx + 132, cy + 40, o.r, { 'font-size': 18, 'font-weight': 600, fill: C.L });
  }
  if (o.M) { moment(s, cx, cy, 42, true); txt(s, cx + 108, cy - 50, o.M, { 'font-size': 18, 'font-weight': 600, fill: C.M }); }
  if (o.F) kraft(s, cx, cy + r + 24, cx + 110, cy + r + 24, o.F, cx + 122, cy + r + 36, { 'font-size': 18 });
  return s;
}

/** Sägeblatt der Kaltkreissäge mit Werkstück darunter. F wirkt am Umfang auf das Werkstück. */
export function saege(o: { P?: string; M?: string; r?: string; F?: string; zeilen?: string[] }): SVGSVGElement {
  const s = blatt(300, 'Sägeblatt der Kaltkreissäge'), cx = 250, cy = 124, r = 100, n = 40, pts: string[] = [];
  s.append(el('rect', { x: 130, y: 206, width: 240, height: 56, fill: C.GESTELL, stroke: '#555', 'stroke-width': 2 }));
  for (let i = 0; i < n; i++) for (const [q, rr] of [[0, r], [0.25, r - 9], [1, r - 1]] as const) {
    const a = ((i + q) / n) * 2 * Math.PI;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  s.append(el('polygon', { points: pts.join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: 24, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: 4, fill: C.INK }));
  txt(s, 250, 284, 'Werkstück', { 'font-size': 17, 'text-anchor': 'middle' });
  if (o.r) {
    line(s, cx, cy, cx, cy + r, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
    line(s, cx + 4, cy + 44, 384, cy + 44, { stroke: C.L });
    txt(s, 390, cy + 50, o.r, { 'font-size': 18, 'font-weight': 600, fill: C.L });
  }
  if (o.M) { moment(s, cx, cy, 46, true); txt(s, 390, cy - 60, o.M, { 'font-size': 18, 'font-weight': 600, fill: C.M }); }
  if (o.F) kraft(s, cx - 4, 236, cx - 112, 236, o.F, 118, 242, { 'font-size': 18, 'text-anchor': 'end' });
  (o.zeilen ?? []).forEach((z, i) => txt(s, 390, cy - 30 + i * 28, z, { 'font-size': 18, 'font-weight': 600, fill: C.V }));
  return s;
}

/** Strangpresse im Schnitt: Hydraulikzylinder drückt den Block durch die Matrize. */
export function presse(o: { F?: string; v?: string; P2?: string; P1?: string }): SVGSVGElement {
  const s = blatt(250, 'Strangpresse mit Hydraulikzylinder'), y = 130;
  const stahl = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }, hat = { fill: ref(s, 'hat'), stroke: '#555', 'stroke-width': 1.5 };
  // Zylinder mit Öl, Kolben und Stange
  s.append(el('rect', { x: 50, y: y - 48, width: 190, height: 96, ...hat }), el('rect', { x: 66, y: y - 34, width: 166, height: 68, fill: '#fff', stroke: '#555' }));
  s.append(el('rect', { x: 66, y: y - 34, width: 64, height: 68, fill: '#f0c987', stroke: '#8a6a3a' }));
  txt(s, 98, y + 6, 'Öl', { 'text-anchor': 'middle', 'font-size': 17 });
  s.append(el('rect', { x: 130, y: y - 34, width: 24, height: 68, ...stahl }), el('rect', { x: 154, y: y - 12, width: 186, height: 24, ...stahl }));
  // Block im Aufnehmer, Matrize, Profil
  s.append(el('rect', { x: 330, y: y - 48, width: 150, height: 96, ...hat }), el('rect', { x: 330, y: y - 30, width: 130, height: 60, fill: '#fff', stroke: '#555' }));
  s.append(el('rect', { x: 330, y: y - 29, width: 16, height: 58, ...stahl }), el('rect', { x: 346, y: y - 29, width: 114, height: 58, fill: '#e2b469', stroke: '#8a6a1a', 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 460, y: y - 9, width: 130, height: 18, fill: '#e2b469', stroke: '#8a6a1a', 'stroke-width': 1.5 }));
  txt(s, 403, y + 6, 'Block', { 'text-anchor': 'middle', 'font-size': 17 });
  txt(s, 540, y + 34, 'Profil', { 'text-anchor': 'middle', 'font-size': 17 });
  txt(s, 145, y + 72, 'Hydraulikzylinder', { 'text-anchor': 'middle', 'font-size': 17 });
  if (o.F) kraft(s, 246, y - 26, 322, y - 26, o.F, 284, y - 58, { 'text-anchor': 'middle', 'font-size': 18 });
  if (o.v) geschw(s, 246, y + 28, 316, y + 28, o.v, 284, y + 70, { 'text-anchor': 'middle', 'font-size': 18 });
  if (o.P1) txt(s, 50, 34, o.P1, { 'font-size': 19, 'font-weight': 600, fill: C.V });
  if (o.P2) txt(s, 460, 34, o.P2, { 'font-size': 19, 'font-weight': 600, fill: C.V });
  return s;
}

/** Zwei Hebebühnen mit Auto auf gleicher Höhe: B ist schneller. */
export function buehnen(o: { h: string; tA?: string; tB?: string; WA?: string; WB?: string; PA?: string; PB?: string }): SVGSVGElement {
  const s = blatt(330, 'Zwei Hebebühnen heben je ein Auto'), yG = 210;
  boden(s, 40, yG, 560, 12);
  ([[190, 'A', o.tA, o.WA, o.PA], [470, 'B', o.tB, o.WB, o.PB]] as const).forEach(([x, n, t, W, P]) => {
    s.append(el('rect', { x: x - 9, y: 116, width: 18, height: yG - 116, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
    s.append(el('rect', { x: x - 80, y: 106, width: 160, height: 11, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.5 }));
    s.append(el('rect', { x: x - 34, y: 44, width: 70, height: 26, rx: 9, fill: '#cfe0f3', stroke: C.STAHLRAND }), el('rect', { x: x - 64, y: 66, width: 128, height: 27, rx: 9, fill: C.STAHL, stroke: C.STAHLRAND }));
    [x - 40, x + 40].forEach((q) => s.append(el('circle', { cx: q, cy: 94, r: 11, fill: '#444' })));
    txt(s, x, 30, `Bühne ${n}`, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600 });
    if (t) txt(s, x, 246, t, { 'text-anchor': 'middle', 'font-size': 19 });
    if (W) txt(s, x, 276, W, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600, fill: C.V });
    if (P) txt(s, x, 306, P, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600, fill: C.V });
  });
  line(s, 330, 106, 392, 106); line(s, 330, 106, 270, 106);
  line(s, 330, 106, 330, yG, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, 338, 164, o.h, { 'font-size': 18, 'font-weight': 600, fill: C.L });
  return s;
}

/** Eine Umdrehung der Welle: Vollkreis = Winkel 2 · π. */
export function umdrehung(o: { winkel?: string; M?: string; zeilen?: string[] }): SVGSVGElement {
  const s = blatt(290, 'Eine Umdrehung der Welle'), cx = 210, cy = 145, r = 74, R1 = 104;
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('rect', { x: cx - 8, y: cy - r, width: 16, height: 14, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  s.append(el('circle', { cx, cy, r: 4, fill: C.INK }));
  if (o.winkel) {
    const a1 = (-84 * Math.PI) / 180, a2 = (-98 * Math.PI) / 180, P = (a: number) => `${(cx + R1 * Math.cos(a)).toFixed(1)},${(cy + R1 * Math.sin(a)).toFixed(1)}`;
    s.append(el('path', { d: `M${P(a1)} A${R1},${R1} 0 1 1 ${P(a2)}`, fill: 'none', stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') }));
    txt(s, 340, 74, '1 Umdrehung', { 'font-size': 19 });
    txt(s, 340, 100, o.winkel, { 'font-size': 19, 'font-weight': 600, fill: C.V });
  }
  if (o.M) { moment(s, cx, cy, 40, true); txt(s, 340, 140, o.M, { 'font-size': 19, 'font-weight': 600, fill: C.M }); }
  (o.zeilen ?? []).forEach((z, i) => txt(s, 340, 172 + i * 30, z, { 'font-size': 19, 'font-weight': 600, fill: C.V }));
  return s;
}

/** Sonne und Solarmodul (4 × 9 Zellen, Referenz K0685): P_1 von der Sonne, P_2 aus dem Modul. */
export function solar(o: { P1?: string; P2?: string; A?: string; E?: string }): SVGSVGElement {
  const s = blatt(280, 'Solarmodul in der Sonne');
  s.append(el('circle', { cx: 74, cy: 66, r: 32, fill: '#ffd84d', stroke: '#e0b400', 'stroke-width': 2 }));
  txt(s, 74, 122, 'Sonne', { 'text-anchor': 'middle', 'font-size': 18 });
  s.append(el('rect', { x: 236, y: 76, width: 254, height: 124, fill: '#fff', stroke: '#222', 'stroke-width': 5 }));
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) s.append(el('rect', { x: 241 + i * 27.3, y: 81 + j * 29, width: 25, height: 26.5, rx: 5, fill: '#2f5fa8', stroke: 'none' }));
  if (o.P1) {
    [0, 1, 2].forEach((i) => line(s, 116 - i * 4, 66 + i * 14, 226, 100 + i * 32, { stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') }));
    txt(s, 122, 36, o.P1, { 'font-size': 19, 'font-weight': 600, fill: C.V });
  }
  if (o.E) txt(s, 20, 156, o.E, { 'font-size': 18 });
  if (o.A) txt(s, 363, 228, o.A, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600, fill: C.L });
  if (o.P2) {
    line(s, 496, 140, 556, 140, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
    txt(s, 500, 116, o.P2, { 'font-size': 19, 'font-weight': 600, fill: C.V });
  }
  return s;
}

/** v³ als Kästchen: links 1 Kästchen, rechts 2 · 2 · 2 = 8 Kästchen. n = so viele rechts zeigen. */
export function wuerfel(o: { links: string; rechts: string; kasten: string; n: number }): SVGSVGElement {
  const s = blatt(230, 'Doppelter Wind: acht Kästchen Leistung');
  const k = (x: number, y: number) => {
    s.append(el('rect', { x, y, width: 88, height: 44, rx: 4, fill: TEILFARBE.nutz, stroke: '#555', 'stroke-width': 1.5 }));
    txt(s, x + 44, y + 29, o.kasten, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
  };
  txt(s, 84, 40, o.links, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600, fill: C.V });
  k(40, 58);
  txt(s, 420, 40, o.rechts, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600, fill: C.V });
  for (let i = 0; i < o.n; i++) k(232 + (i % 4) * 96, 58 + Math.floor(i / 4) * 52);
  return s;
}
