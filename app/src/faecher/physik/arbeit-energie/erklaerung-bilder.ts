// Bausteine für die Bild-Erklärungen im Kapitel Arbeit, Energie: Kraft-Weg-Fläche, Energie-Säulen, kleine Skizzen.
import { C, blatt, drehsinn, el, geschw, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';

type S = SVGSVGElement;
type A = Record<string, string | number>;
export const T = 18;
export const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
export const wort = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': T, ...o });
const rad = (d: number) => (d * Math.PI) / 180;

/** Zeichnung unter das Bild hängen: Das Bild bleibt stehen, das Diagramm kommt dazu. */
export const darunter = (bild: Bild, h: number, zeichne: (s: S, y: number) => void): Bild => () => {
  const s = gross(bild(), 17), [x, y, w, h0] = s.getAttribute('viewBox')!.split(/\s+/).map(Number);
  s.setAttribute('viewBox', `${x} ${y} ${w} ${h0 + h}`);
  s.dataset.blatt = `${w} ${h0 + h}`;
  zeichne(s, y + h0);
  return s;
};
/** Zeichnung allein auf einem Blatt. */
export const allein = (h: number, titel: string, zeichne: (s: S, y: number) => void): Bild => () => {
  const s = blatt(h, titel);
  zeichne(s, 0);
  return gross(s, 17);
};

export const FL = 200;
/** Kraft-Weg-Diagramm: Die Fläche ist die Arbeit. Rechteck = Kraft bleibt gleich, Dreieck = Federkraft wächst. Höhe FL. */
export const flaeche = (o: { F: string; s: string; W?: string; weg?: string; dreieck?: boolean }) => (s: S, y: number) => {
  const gx = 190, gy = y + 158, b = 300, h = 100;
  s.append(el('polygon', { points: o.dreieck ? `${gx},${gy} ${gx + b},${gy} ${gx + b},${gy - h}` : `${gx},${gy} ${gx},${gy - h} ${gx + b},${gy - h} ${gx + b},${gy}`, fill: '#fbd9c4', stroke: 'none' }));
  line(s, gx, gy, gx + b + 50, gy, { 'marker-end': ref(s, 'D') });
  line(s, gx, gy, gx, gy - h - 34, { 'marker-end': ref(s, 'D') });
  line(s, gx, o.dreieck ? gy : gy - h, gx + b, gy - h, { stroke: C.F, 'stroke-width': 3 });
  line(s, gx + b, gy - h, gx + b, gy, { stroke: C.L, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
  if (o.dreieck) line(s, gx, gy - h, gx + b, gy - h, { stroke: C.F, 'stroke-dasharray': '5 4' });
  txt(s, gx + 10, gy - h - 20, 'F', { fill: C.F, 'font-weight': 600, 'font-size': T });
  txt(s, gx + b + 48, gy - 10, o.weg ?? 's', { fill: C.L, 'font-weight': 600, 'font-size': T });
  txt(s, gx - 10, gy - h + 6, o.F, { fill: C.F, 'font-weight': 600, 'font-size': T, 'text-anchor': 'end' });
  wort(s, gx + b / 2, gy + 24, o.s, { fill: C.L, 'font-weight': 600 });
  wort(s, gx + b * (o.dreieck ? 0.68 : 0.5), gy - (o.dreieck ? 20 : h / 2 - 6), o.W ?? 'Fläche = W', { fill: C.V, 'font-weight': 700 });
};

/** Teil einer Energie-Säule. p = Lage, k = Bewegung, f = Feder, r = Reibung (wird Wärme). v = Anteil 0 … 1. */
export type Teil = { v: number; t: string; art: 'p' | 'k' | 'f' | 'r' };
export type Saeule = { name: string; teile: Teil[] };
const FARBE = { p: '#fbd9c4', k: C.V, f: '#f2a65a', r: '#c3c8d0' };
export const SH = 210;
/** Energie-Säulen nebeneinander, gleich hoch = gleich viel Energie. Höhe SH. */
export const saeulen = (cols: Saeule[], titel = '') => (s: S, y: number) => {
  const yB = y + 172, H = 118, breit = 60, teilung = 600 / cols.length;
  if (titel) wort(s, 320, y + 24, titel, { 'font-weight': 600 });
  line(s, 30, yB, 610, yB, { stroke: C.INK, 'stroke-width': 1.5 });
  cols.forEach((c, i) => {
    const x = 34 + i * teilung + (cols.length === 1 ? 170 : cols.length === 2 ? 40 : 0);
    let u = yB, letzte = Infinity;
    for (const t of c.teile) {
      const h = Math.max(t.v * H, 2);
      s.append(el('rect', { x, y: u - h, width: breit, height: h, fill: FARBE[t.art], stroke: t.art === 'r' ? '#6b7280' : C.V, 'stroke-width': 1.5 }));
      const ty = Math.min(u - h / 2 + 6, letzte - 21, yB - 6);
      txt(s, x + breit + 8, ty, t.t, { fill: t.art === 'r' ? C.INK : C.V, 'font-weight': 600, 'font-size': T });
      letzte = ty; u -= h;
    }
    wort(s, x + breit / 2, yB + 24, c.name, { 'font-weight': 600 });
  });
};

/** Beschriftete waagrechte Vergleichsbalken (Anteil 0 … 1), orange = Energie, sonst blau (Weg) oder grau. */
export const vergleich = (zeilen: { v: number; t: string; farbe?: string }[]) => (s: S, y: number) => zeilen.forEach((z, i) => {
  const yy = y + 20 + i * 62;
  txt(s, 40, yy + 4, z.t, { 'font-size': T, 'font-weight': 600 });
  s.append(el('rect', { x: 40, y: yy + 12, width: Math.max(3, 540 * z.v), height: 22, rx: 3, fill: z.farbe ?? C.V }));
});

/** Quadrat-Kacheln: v-mal so schnell gibt v² Kacheln Energie. */
export const kacheln = (ks: { k: number; v: string; W: string }[]) => (s: S, y: number) => {
  const a = 40, yB = y + 20 + a * Math.max(...ks.map((q) => q.k));
  let x = 46;
  ks.forEach((q) => {
    for (let i = 0; i < q.k; i++) for (let j = 0; j < q.k; j++)
      s.append(el('rect', { x: x + i * a, y: yB - (j + 1) * a, width: a, height: a, fill: '#fbd9c4', stroke: C.V, 'stroke-width': 2 }));
    const m = x + (q.k * a) / 2;
    wort(s, m, yB + 24, q.v, { fill: C.V, 'font-weight': 600 });
    wort(s, m, yB + 48, q.W, { 'font-weight': 600 });
    x += Math.max(q.k * a, 110) + 80;
  });
};

/** Zylinder mit Durchmesser und Länge in dm. */
export const zylinder = (d: string, l: string) => allein(230, 'Zylinder mit Massen in dm', (s) => {
  s.append(el('path', { d: 'M150,50 H440 A28,60 0 0 1 440,170 H150 A28,60 0 0 1 150,50 Z', fill: '#d7dbe2', stroke: '#333', 'stroke-width': 2 }));
  s.append(el('ellipse', { cx: 440, cy: 110, rx: 28, ry: 60, fill: '#eef0f4', stroke: '#333', 'stroke-width': 2 }));
  mittellinie(s, 105, 110, 490, 110);
  massH(s, 150, 440, 212, l, 172);
  massV(s, 50, 170, 535, d, 442);
});

/** Drehen: Schneide läuft U-mal um den Umfang. Oben die Welle von der Seite, unten der abgewickelte Schnittweg. */
export const schnittweg = (o: { u: string; n: string; s: string }) => allein(290, 'Schnittweg abgewickelt', (s) => {
  s.append(el('circle', { cx: 150, cy: 96, r: 62, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  mittellinie(s, 76, 96, 224, 96); mittellinie(s, 150, 22, 150, 170);
  s.append(el('circle', { cx: 150, cy: 96, r: 62, fill: 'none', stroke: C.L, 'stroke-width': 4 }));
  drehsinn(s, 150, 96, 40, true);
  txt(s, 250, 74, o.u, { fill: C.L, 'font-size': T, 'font-weight': 600 });
  txt(s, 250, 104, o.n, { 'font-size': T });
  for (let i = 0; i < 8; i++) line(s, 60 + i * 65, 220, 60 + (i + 1) * 65 - 5, 220, { stroke: C.L, 'stroke-width': 7, opacity: i % 2 ? 0.45 : 0.9 });
  massH(s, 60, 575, 262, o.s, 228);
  txt(s, 60, 206, 'alle Umfänge aneinander', { 'font-size': T });
});

/** Schlepplift: Weg entlang dem Hang, Seilkraft F unter dem Winkel α dazu, Teilkraft F_s in Wegrichtung. */
export const schlepp = (al: number, o: { F?: string; Fs?: string; al?: string; s?: string }) => allein(330, 'Schlepplift mit Zugkraft im Seil', (s) => {
  const n = rad(14), e = [Math.cos(n), -Math.sin(n)], A0 = [40, 300], P = [A0[0] + 180 * e[0] - 34 * Math.sin(n), A0[1] + 180 * e[1] - 54];
  const Q = [A0[0] + 560 * e[0], A0[1] + 560 * e[1]];
  s.append(el('polygon', { points: `${A0} ${Q} ${Q[0]},310 40,310`, fill: '#eef4fa', stroke: '#7b8794', 'stroke-width': 2 }));
  // Skifahrerin: Ski, Beine, Körper, Kopf
  const F0 = [A0[0] + 175 * e[0], A0[1] + 175 * e[1]];
  line(s, F0[0] - 46 * e[0], F0[1] - 46 * e[1] - 3, F0[0] + 46 * e[0], F0[1] + 46 * e[1] - 3, { stroke: '#7a3b12', 'stroke-width': 5, 'stroke-linecap': 'round' });
  line(s, F0[0], F0[1] - 4, P[0], P[1], { stroke: '#444', 'stroke-width': 9, 'stroke-linecap': 'round' });
  line(s, P[0], P[1], P[0] - 14, P[1] - 52, { stroke: '#2b4c7e', 'stroke-width': 15, 'stroke-linecap': 'round' });
  s.append(el('circle', { cx: P[0] - 17, cy: P[1] - 76, r: 12, fill: '#f3d9b8', stroke: '#444', 'stroke-width': 1.5 }));
  const a = n + rad(al), L = 190, Z = [P[0] + L * Math.cos(a), P[1] - L * Math.sin(a)], q = L * Math.cos(rad(al)), G = [P[0] + q * e[0], P[1] + q * e[1]];
  line(s, P[0], P[1], P[0] + 1.2 * L * Math.cos(a), P[1] - 1.2 * L * Math.sin(a), { stroke: '#666', 'stroke-width': 2.2 });
  if (o.al) {
    const r = 76, m = n + rad(al) / 2;
    line(s, P[0], P[1], P[0] + 240 * e[0], P[1] + 240 * e[1], { stroke: '#777', 'stroke-dasharray': '6 4' });
    s.append(el('path', { d: `M${P[0] + r * e[0]},${P[1] + r * e[1]} A${r},${r} 0 0 0 ${P[0] + r * Math.cos(a)},${P[1] - r * Math.sin(a)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, P[0] + (r + 8) * Math.cos(m), P[1] - (r + 8) * Math.sin(m) + 6, o.al, { 'font-size': T, ...HALO });
  }
  if (o.Fs) {
    line(s, Z[0], Z[1], G[0], G[1], { stroke: '#777', 'stroke-dasharray': '5 4' });
    kraft(s, P[0], P[1], G[0], G[1], o.Fs, G[0] + 10, G[1] + 14, { 'font-size': T, ...HALO });
  }
  if (o.F) kraft(s, P[0], P[1], Z[0], Z[1], o.F, Z[0] + 16, Z[1] + 14, { 'font-size': T, ...HALO });
  if (o.s) {
    txt(s, 330, 296, o.s, { fill: C.L, 'font-weight': 600, 'font-size': T });
    line(s, 440, 290, 560, 290 - 120 * Math.tan(n), { stroke: C.L, 'stroke-width': 2.5, 'marker-end': ref(s, 'L') });
  }
});

/** Stahlblech-Rutsche mit waagrechtem Auslauf: Start, Ende der Rutsche, Stillstand. */
export const auslauf = (al: number, o: { l?: string; al?: string; h?: string; s?: string; v?: string; F?: boolean }) => allein(300, 'Rutsche mit waagrechtem Auslauf', (s) => {
  const a = rad(al), L = Math.min(270, 170 / Math.sin(a)), xK = 90 + L * Math.cos(a), y = 230, xO = 90, yO = y - L * Math.sin(a), deg = al;
  s.append(el('polygon', { points: `${xO},${yO} ${xK},${y} 600,${y} 600,${y + 14} ${xO},${y + 14}`, fill: ref(s, 'hat'), stroke: '#555' }));
  const teil = (x: number, yy: number, dreh: number, geist: boolean) => s.append(el('rect', { x: x - 20, y: yy - 26, width: 40, height: 26, transform: `rotate(${dreh} ${x} ${yy})`, fill: geist ? 'none' : C.STAHL, stroke: geist ? '#777' : C.STAHLRAND, 'stroke-width': 2, ...(geist ? { 'stroke-dasharray': '5 4' } : {}) }));
  const M = [xO + 34 * Math.cos(a), yO + 34 * Math.sin(a)];
  teil(M[0], M[1], deg, false); teil(xK + 30, y, 0, true); teil(560, y, 0, true);
  txt(s, M[0] + 28, M[1] - 30, 'Start: v = 0', { 'font-size': T });
  wort(s, 560, y - 36, 'v = 0');
  if (o.v) geschw(s, xK + 56, y - 14, xK + 112, y - 14, o.v, xK + 30, y - 40, { 'font-size': T, ...HALO });
  if (o.s) massH(s, xK + 10, 560, y + 50, o.s, y + 14);
  if (o.h) massV(s, yO, y, 52, o.h, xO);
  if (o.l) { const m = [xO + (L / 2) * Math.cos(a) + 60 * Math.sin(a), yO + (L / 2) * Math.sin(a) - 24]; txt(s, m[0] + 8, m[1] + 4, o.l, { fill: C.L, 'font-weight': 600, 'font-size': T, ...HALO }); }
  if (o.al) {
    s.append(el('path', { d: `M${xK - 70},${y} A70,70 0 0 1 ${xK - 70 * Math.cos(a)},${y - 70 * Math.sin(a)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, xK - 80, y - 10, o.al, { 'font-size': T, 'text-anchor': 'end', ...HALO });
  }
});

/** Puck auf dem Eis: Start mit v, Reibkraft bremst, Stillstand nach s. */
export const puck = (o: { v?: string; s?: string; FR?: string; vm?: string }) => allein(230, 'Puck gleitet auf dem Eis aus', (s) => {
  s.append(el('rect', { x: 30, y: 140, width: 580, height: 16, fill: '#dbeefa', stroke: '#6fa3c4' }));
  const p = (x: number, geist: boolean) => s.append(el('rect', { x: x - 26, y: 122, width: 52, height: 18, rx: 4, fill: geist ? 'none' : '#333', stroke: geist ? '#777' : '#111', 'stroke-width': 1.5, ...(geist ? { 'stroke-dasharray': '5 4' } : {}) }));
  p(110, false); p(550, true);
  wort(s, 550, 108, 'v = 0');
  if (o.v) geschw(s, 140, 122, 226, 122, o.v, 90, 92, { 'font-size': T });
  if (o.FR) kraft(s, 84, 136, 38, 136, o.FR, 34, 180, { 'font-size': T });
  if (o.vm) { p(330, true); geschw(s, 360, 122, 420, 122, o.vm, 270, 92, { 'font-size': T }); }
  if (o.s) massH(s, 110, 550, 206, o.s, 158);
});

/** Reibkraft F_R an der Unterseite (für «bremst»). */
export const bremskraft = (bild: Bild, x: number, y: number, t = 'F_R', l = 70): Bild => dazu(bild, (s) => kraft(s, x, y, x - l, y, t, x - l, y + 26, { 'font-size': T, ...HALO }));
