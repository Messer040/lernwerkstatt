// Bilder zum Kapitel «Umformen und Schneiden» (Paket P47). Eigene Zeichnungen, keine Buchbilder.
// Farben: Kräfte magenta (C.F), Längen blau (C.L), Geschwindigkeit/Bewegung orange (C.V), Arbeit/Energie orange.
// Werkzeuge im Schnitt schraffiert, Werkstück (Blech) stahlblau.
import { blatt, C, el, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { symbol as oberSymbol } from '../../zeichnung/oberflaeche/bilder';
import { BP, bpBlatt, e as bpE, glanz, metall, strahl as bpStrahl, titel as bpTitel } from '../../../core/draw/blueprint';

type S = SVGSVGElement;
const RAD = Math.PI / 180;
const BLECH = C.STAHL, BLECHRAND = C.STAHLRAND;

const rect = (s: S, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: BLECH, stroke: C.INK, 'stroke-width': 1.6, ...a }));
const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6, ...a }));
/** Werkzeugteil im Schnitt: schraffiert. */
const wz = (s: S, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) => rect(s, x, y, w, h, { fill: ref(s, 'hat'), ...a });
const wzPfad = (s: S, d: string) => pfad(s, d, { fill: ref(s, 'hat') });
const blechPfad = (s: S, d: string) => pfad(s, d, { fill: BLECH, stroke: BLECHRAND, 'stroke-width': 1.8 });
const bewegung = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
const name = (s: S, x: number, y: number, t: string, anchor = 'middle') => txt(s, x, y, t, { 'text-anchor': anchor, fill: C.INK });
/** Nummer im Kreis (für «Teile benennen»). */
function nummer(s: S, x: number, y: number, n: number, zx: number, zy: number) {
  line(s, x, y, zx, zy, { stroke: C.GRAU });
  s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, x, y + 7, String(n), { 'text-anchor': 'middle', 'font-weight': 700 });
}

// ======================= Spannungs-Dehnungs-Diagramm =======================

/** Spannungs-Dehnungs-Diagramm mit dem Umformbereich zwischen R_e und R_m (FK S. 111). */
export function spannungDehnung(o: { frage?: boolean } = {}): S {
  const s = blatt(330, 'Spannungs-Dehnungs-Diagramm');
  const x0 = 80, y0 = 280, X = (e: number) => x0 + e * 480, Y = (sg: number) => y0 - sg * 230;
  line(s, x0, y0, 590, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'L') });
  line(s, x0, y0, x0, 30, { 'stroke-width': 2, 'marker-end': ref(s, 'L') });
  txt(s, 580, y0 + 30, 'ε', { 'text-anchor': 'end', 'font-style': 'italic' });
  txt(s, x0 - 12, 44, 'σ', { 'text-anchor': 'end', 'font-style': 'italic' });
  // Kurve: elastisch bis Re (0,02 / 0,55), Fliessen, Verfestigung bis Rm (0,6 / 0,92), Einschnürung bis Bruch
  const pts: [number, number][] = [[0, 0], [0.04, 0.55], [0.07, 0.53], [0.1, 0.56]];
  for (let t = 0; t <= 1.0001; t += 0.1) pts.push([0.1 + t * 0.5, 0.56 + 0.36 * Math.sin((t * Math.PI) / 2)]);
  pts.push([0.75, 0.86], [0.85, 0.74]);
  // Umformbereich schattieren (zwischen Re und Rm)
  const flaeche = pts.filter((p) => p[0] >= 0.04 && p[0] <= 0.6);
  s.append(el('polygon', { points: [[0.04, 0], ...flaeche, [0.6, 0]].map(([e, g]) => `${X(e)},${Y(g)}`).join(' '), fill: '#d7ecd9', stroke: 'none' }));
  pfad(s, 'M' + pts.map(([e, g]) => `${X(e).toFixed(1)},${Y(g).toFixed(1)}`).join(' L'), { 'stroke-width': 3 });
  line(s, x0, Y(0.55), X(0.04), Y(0.55), { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  line(s, x0, Y(0.92), X(0.6), Y(0.92), { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  txt(s, x0 - 8, Y(0.55) + 7, 'R_e', { 'text-anchor': 'end', 'font-weight': 600 });
  txt(s, x0 - 8, Y(0.92) + 7, 'R_m', { 'text-anchor': 'end', 'font-weight': 600 });
  txt(s, X(0.06), y0 - 14, o.frage ? '1' : 'elastisch', { 'text-anchor': o.frage ? 'middle' : 'start', 'font-weight': 600 });
  txt(s, X(0.33), Y(0.3), o.frage ? '2' : 'Umformbereich', { 'text-anchor': 'middle', 'font-weight': 600, fill: C.M });
  txt(s, X(0.8), Y(0.6), o.frage ? '3' : 'Bruch', { 'text-anchor': 'middle', 'font-weight': 600 });
  return gross(s);
}

// ======================= Verfahren (Übersicht) =======================

export type Verfahren = 'abkanten' | 'tiefziehen' | 'durchziehen' | 'fliesspressen' | 'strangpressen' | 'gesenk' | 'freiform' | 'schneiden';
export const VERFAHREN_NAME: Record<Verfahren, string> = {
  abkanten: 'Abkanten (Biegen)', tiefziehen: 'Tiefziehen', durchziehen: 'Durchziehen', fliesspressen: 'Rückwärts-Fliesspressen',
  strangpressen: 'Strangpressen', gesenk: 'Gesenkformen', freiform: 'Freiformen (Schmieden)', schneiden: 'Scherschneiden',
};

/** Ein Umform- oder Schneidverfahren im Schnitt. `namen: false` = ohne Titel (für «Welches Verfahren?»). */
export function verfahren(art: Verfahren, o: { namen?: boolean } = {}): S {
  const s = blatt(330, VERFAHREN_NAME[art]);
  const cx = 320;
  if (o.namen !== false) name(s, 16, 30, VERFAHREN_NAME[art], 'start');
  switch (art) {
    case 'abkanten': {
      wzPfad(s, `M ${cx - 30} 60 L ${cx + 30} 60 L ${cx + 30} 150 L ${cx} 190 L ${cx - 30} 150 Z`);
      wzPfad(s, `M ${cx - 170} 220 L ${cx - 60} 220 L ${cx} 280 L ${cx + 60} 220 L ${cx + 170} 220 L ${cx + 170} 300 L ${cx - 170} 300 Z`);
      blechPfad(s, `M ${cx - 190} 160 L ${cx - 6} 194 L ${cx + 6} 194 L ${cx + 190} 160 L ${cx + 190} 170 L ${cx + 6} 204 L ${cx - 6} 204 L ${cx - 190} 170 Z`);
      kraft(s, cx, 20, cx, 56, 'F', cx + 14, 44);
      name(s, cx + 120, 120, 'Biegestempel', 'start'); name(s, cx + 130, 322, 'Gesenk');
      break;
    }
    case 'tiefziehen': {
      wz(s, cx - 60, 50, 120, 170); // Stempel
      wz(s, cx - 200, 150, 120, 40); wz(s, cx + 80, 150, 120, 40); // Niederhalter
      wzPfad(s, `M ${cx - 200} 200 L ${cx - 92} 200 Q ${cx - 72} 200 ${cx - 72} 220 L ${cx - 72} 300 L ${cx - 200} 300 Z`);
      wzPfad(s, `M ${cx + 200} 200 L ${cx + 92} 200 Q ${cx + 72} 200 ${cx + 72} 220 L ${cx + 72} 300 L ${cx + 200} 300 Z`);
      blechPfad(s, `M ${cx - 180} 190 L ${cx - 90} 190 Q ${cx - 68} 190 ${cx - 68} 212 L ${cx - 68} 228 L ${cx + 68} 228 L ${cx + 68} 212 Q ${cx + 68} 190 ${cx + 90} 190 L ${cx + 180} 190 L ${cx + 180} 198 L ${cx + 92} 198 Q ${cx + 62} 198 ${cx + 60} 220 L ${cx - 60} 220 Q ${cx - 62} 198 ${cx - 92} 198 L ${cx - 180} 198 Z`);
      kraft(s, cx, 14, cx, 46, 'F', cx + 14, 36);
      name(s, cx - 200, 140, 'Niederhalter', 'start'); name(s, cx + 80, 322, 'Ziehring', 'start');
      break;
    }
    case 'durchziehen': {
      // Ziehstein (oben und unten) mit Trichter, Draht von links dick nach rechts dünn
      wzPfad(s, `M ${cx - 50} 70 L ${cx + 50} 70 L ${cx + 50} 150 L ${cx + 10} 150 L ${cx - 50} 120 Z`);
      wzPfad(s, `M ${cx - 50} 260 L ${cx + 50} 260 L ${cx + 50} 180 L ${cx + 10} 180 L ${cx - 50} 210 Z`);
      blechPfad(s, `M 60 128 L ${cx - 34} 128 L ${cx + 10} 150 L 600 150 L 600 180 L ${cx + 10} 180 L ${cx - 34} 202 L 60 202 Z`);
      kraft(s, 520, 110, 600, 110, 'F', 530, 98);
      name(s, cx, 290, 'Ziehstein'); name(s, 150, 116, 'dick'); name(s, 470, 214, 'dünner, glatter');
      break;
    }
    case 'fliesspressen': {
      wz(s, cx - 40, 50, 80, 170); // Stempel
      wzPfad(s, `M ${cx - 200} 120 L ${cx - 60} 120 L ${cx - 60} 260 L ${cx + 60} 260 L ${cx + 60} 120 L ${cx + 200} 120 L ${cx + 200} 300 L ${cx - 200} 300 Z`);
      blechPfad(s, `M ${cx - 60} 120 L ${cx - 46} 120 L ${cx - 46} 220 L ${cx + 46} 220 L ${cx + 46} 120 L ${cx + 60} 120 L ${cx + 60} 260 L ${cx - 60} 260 Z`);
      kraft(s, cx, 14, cx, 46, 'F', cx + 14, 36);
      bewegung(s, cx - 80, 160, cx - 80, 110); bewegung(s, cx + 80, 160, cx + 80, 110);
      name(s, cx + 120, 112, 'Matrize', 'start');
      break;
    }
    case 'strangpressen': {
      wzPfad(s, `M 90 110 L 380 110 L 380 140 L 420 140 L 420 110 L 440 110 L 440 230 L 420 230 L 420 200 L 380 200 L 380 230 L 90 230 L 90 210 L 360 210 L 360 130 L 90 130 Z`);
      wz(s, 40, 136, 110, 68); // Stempel
      rect(s, 150, 130, 210, 80); // Block
      rect(s, 380, 146, 220, 48); // Strang
      kraft(s, 20, 100, 80, 100, 'F', 30, 90);
      bewegung(s, 520, 260, 600, 260);
      name(s, 250, 262, 'Block'); name(s, 410, 290, 'Matrize'); name(s, 520, 130, 'Strang');
      break;
    }
    case 'gesenk': {
      wzPfad(s, `M ${cx - 180} 60 L ${cx + 180} 60 L ${cx + 180} 150 L ${cx + 120} 150 Q ${cx + 100} 180 ${cx + 60} 180 L ${cx - 60} 180 Q ${cx - 100} 180 ${cx - 120} 150 L ${cx - 180} 150 Z`);
      wzPfad(s, `M ${cx - 180} 300 L ${cx + 180} 300 L ${cx + 180} 210 L ${cx + 120} 210 Q ${cx + 100} 180 ${cx + 60} 180 L ${cx - 60} 180 Q ${cx - 100} 180 ${cx - 120} 210 L ${cx - 180} 210 Z`);
      blechPfad(s, `M ${cx - 150} 160 L ${cx - 120} 150 Q ${cx - 100} 172 ${cx - 60} 172 L ${cx + 60} 172 Q ${cx + 100} 172 ${cx + 120} 150 L ${cx + 150} 160 L ${cx + 150} 200 L ${cx + 120} 210 Q ${cx + 100} 188 ${cx + 60} 188 L ${cx - 60} 188 Q ${cx - 100} 188 ${cx - 120} 210 L ${cx - 150} 200 Z`);
      kraft(s, cx, 14, cx, 56, 'F', cx + 14, 40);
      name(s, cx + 190, 110, 'Obergesenk', 'start'); name(s, cx + 190, 260, 'Untergesenk', 'start'); name(s, cx - 190, 182, 'Grat', 'end');
      break;
    }
    case 'freiform': {
      wz(s, cx - 70, 50, 140, 70); // Hammer
      wz(s, cx - 120, 230, 240, 70); // Amboss
      rect(s, cx - 160, 140, 320, 90, { rx: 18 });
      kraft(s, cx, 14, cx, 46, 'F', cx + 14, 36);
      bewegung(s, cx - 170, 185, cx - 220, 185); bewegung(s, cx + 170, 185, cx + 220, 185);
      name(s, cx + 90, 90, 'Hammer (Sattel)', 'start'); name(s, cx + 130, 270, 'Amboss', 'start'); name(s, cx, 196, 'glühend');
      break;
    }
    case 'schneiden': {
      wz(s, cx - 60, 60, 120, 140);
      wz(s, cx - 200, 220, 136, 80); wz(s, cx + 64, 220, 136, 80);
      rect(s, cx - 200, 200, 136, 20); rect(s, cx + 64, 200, 136, 20); rect(s, cx - 60, 200, 120, 20, { opacity: 0.6 });
      kraft(s, cx, 14, cx, 56, 'F', cx + 14, 40);
      name(s, cx + 80, 120, 'Schneidstempel', 'start'); name(s, cx + 132, 322, 'Schneidplatte');
      break;
    }
  }
  return gross(s);
}

// ======================= Biegen =======================

export interface BiegeOpt {
  /** Biegewinkel am Werkstück in ° */ a2: number;
  /** Winkel am Werkzeug in ° (gestrichelt), optional */ a1?: number;
  /** Beschriftungen */ tA2?: string; tA1?: string; tR?: string; tS?: string;
  /** Radius und Dicke in Bildeinheiten */ R?: number; t?: number;
}

/** Biegeteil von der Seite: waagrechter Schenkel, Biegung um α_2, optional Werkzeuglage α_1 gestrichelt (Rückfederung). */
export function biegeteil(o: BiegeOpt): S {
  const s = blatt(340, 'Biegeteil');
  const R = o.R ?? 60, t = o.t ?? 18, cx = 360, cy = 190, L1 = 280;
  const P = (r: number, th: number): [number, number] => [cx + r * Math.sin(th * RAD), cy + r * Math.cos(th * RAD)];
  /** Länge des zweiten Schenkels: so, dass er im Blatt bleibt (oben 24, rechts 616). */
  const laenge = (a: number) => {
    const [x0, y0] = P(R + t, a), dx = Math.cos(a * RAD), dy = -Math.sin(a * RAD);
    let L = 170;
    if (dy < 0) L = Math.min(L, (y0 - 24) / -dy);
    if (dx > 0) L = Math.min(L, (616 - x0) / dx);
    if (dx < 0) L = Math.min(L, (x0 - 24) / -dx);
    return Math.max(L, 40);
  };
  const L2 = Math.min(laenge(o.a2), o.a1 ? laenge(o.a1) : 170);
  const umriss = (a: number) => {
    const ri = R, ro = R + t;
    const [xi, yi] = P(ri, a), [xo, yo] = P(ro, a);
    const dx = Math.cos(a * RAD), dy = -Math.sin(a * RAD);
    return `M ${cx - L1} ${cy + ri} L ${cx} ${cy + ri} A ${ri} ${ri} 0 0 0 ${xi.toFixed(1)} ${yi.toFixed(1)} L ${(xi + dx * L2).toFixed(1)} ${(yi + dy * L2).toFixed(1)} L ${(xo + dx * L2).toFixed(1)} ${(yo + dy * L2).toFixed(1)} L ${xo.toFixed(1)} ${yo.toFixed(1)} A ${ro} ${ro} 0 0 1 ${cx} ${cy + ro} L ${cx - L1} ${cy + ro} Z`;
  };
  if (o.a1) pfad(s, umriss(o.a1), { stroke: C.GRAU, 'stroke-dasharray': '8 5', 'stroke-width': 1.6 });
  blechPfad(s, umriss(o.a2));
  // Winkelbogen am Mittelpunkt
  const bogen = (a: number, r: number, farbe: string) => {
    const [x2, y2] = P(r, a);
    pfad(s, `M ${cx} ${cy + r} A ${r} ${r} 0 ${a > 180 ? 1 : 0} 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`, { stroke: farbe, 'stroke-width': 2 });
  };
  line(s, cx, cy, ...P(R, 0), { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
  line(s, cx, cy, ...P(R, o.a2), { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
  bogen(o.a2, 28, C.INK);
  const [lx, ly] = P(46, o.a2 / 2 + 180);
  txt(s, lx, ly, o.tA2 ?? 'α_2', { 'text-anchor': 'middle', 'font-weight': 600 });
  if (o.a1 && o.tA1) {
    const [xe, ye] = P(R + t / 2, o.a1), dx = Math.cos(o.a1 * RAD), dy = -Math.sin(o.a1 * RAD);
    const ex = xe + dx * L2, ey = ye + dy * L2;
    // auf der Innenseite des gestrichelten Schenkels, nicht auf der Kante
    const g = t / 2 + 14, qx = ex - dx * 20 - Math.sin(o.a1 * RAD) * g, qy = ey - dy * 20 - Math.cos(o.a1 * RAD) * g;
    txt(s, qx, Math.max(qy + 7, 24), o.tA1, { 'text-anchor': o.a1 > 35 ? 'end' : 'middle', fill: C.GRAU, 'font-weight': 600 });
  }
  // Radius r_2 (Innenradius) und Dicke s
  if (o.tR) {
    const m = o.a2 / 2;
    const [rx, ry] = P(R, m);
    line(s, cx, cy, rx, ry, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    // links der senkrechten Hilfslinie: dort liegen weder Winkelbogen noch Pfeil
    txt(s, cx - 10, cy + 30, o.tR, { 'text-anchor': 'end', fill: C.L, 'font-weight': 600 });
  }
  if (o.tS) {
    const x = cx - L1 + 40;
    line(s, x, cy + R - 26, x, cy + R, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    line(s, x, cy + R + t + 26, x, cy + R + t, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    txt(s, x + 12, cy + R + t + 30, o.tS, { fill: C.L, 'font-weight': 600 });
  }
  return gross(s);
}

export type BiegeVerf = 'frei' | 'v' | 'u' | 'schwenk' | 'roll' | 'walz';
export const BIEGE_NAME: Record<BiegeVerf, string> = {
  frei: 'Freies Biegen', v: 'V-Gesenkbiegen', u: 'U-Gesenkbiegen', schwenk: 'Schwenkbiegen', roll: 'Rollbiegen', walz: 'Walzbiegen',
};

/** Biegeverfahren nach TB S. 385, eigene Skizzen. */
export function biegeverfahren(art: BiegeVerf, o: { namen?: boolean } = {}): S {
  const s = blatt(320, BIEGE_NAME[art]);
  const cx = 320;
  if (o.namen !== false) name(s, 16, 30, BIEGE_NAME[art], 'start');
  switch (art) {
    case 'frei':
    case 'v': {
      const tief = art === 'v';
      wzPfad(s, `M ${cx - 26} 50 L ${cx + 26} 50 L ${cx + 26} 140 L ${cx} 170 L ${cx - 26} 140 Z`);
      if (tief) wzPfad(s, `M ${cx - 180} 200 L ${cx - 80} 200 L ${cx} 280 L ${cx + 80} 200 L ${cx + 180} 200 L ${cx + 180} 300 L ${cx - 180} 300 Z`);
      else {
        wzPfad(s, `M ${cx - 180} 200 L ${cx - 110} 200 Q ${cx - 96} 200 ${cx - 96} 214 L ${cx - 96} 300 L ${cx - 180} 300 Z`);
        wzPfad(s, `M ${cx + 180} 200 L ${cx + 110} 200 Q ${cx + 96} 200 ${cx + 96} 214 L ${cx + 96} 300 L ${cx + 180} 300 Z`);
        massH(s, cx - 104, cx + 104, 296, 'W', 300);
      }
      blechPfad(s, tief
        ? `M ${cx - 200} 150 L ${cx - 6} 176 L ${cx + 6} 176 L ${cx + 200} 150 L ${cx + 200} 160 L ${cx + 6} 186 L ${cx - 6} 186 L ${cx - 200} 160 Z`
        : `M ${cx - 200} 176 L ${cx - 6} 174 L ${cx + 6} 174 L ${cx + 200} 176 L ${cx + 200} 186 L ${cx + 6} 184 L ${cx - 6} 184 L ${cx - 200} 186 Z`);
      kraft(s, cx, 14, cx, 46, 'F', cx + 14, 36);
      break;
    }
    case 'u': {
      wz(s, cx - 60, 50, 120, 150);
      wzPfad(s, `M ${cx - 160} 160 L ${cx - 76} 160 L ${cx - 76} 300 L ${cx - 160} 300 Z`);
      wzPfad(s, `M ${cx + 160} 160 L ${cx + 76} 160 L ${cx + 76} 300 L ${cx + 160} 300 Z`);
      wz(s, cx - 74, 226, 148, 30); // Gegenhalter
      blechPfad(s, `M ${cx - 74} 120 L ${cx - 62} 120 L ${cx - 62} 202 L ${cx + 62} 202 L ${cx + 62} 120 L ${cx + 74} 120 L ${cx + 74} 214 L ${cx - 74} 214 Z`);
      kraft(s, cx, 14, cx, 46, 'F_1', cx + 14, 36);
      kraft(s, cx, 300, cx, 262, 'F_2', cx + 14, 290);
      line(s, cx + 66, 244, cx + 172, 244); s.append(el('circle', { cx: cx + 66, cy: 244, r: 3, fill: C.INK }));
      name(s, cx + 178, 251, 'Gegenhalter', 'start');
      break;
    }
    case 'schwenk': {
      wz(s, 120, 90, 240, 70); wz(s, 120, 180, 240, 70); // Oberwange, Unterwange
      rect(s, 120, 160, 240, 20); // Blech eingespannt
      blechPfad(s, `M 360 160 L 470 70 L 484 84 L 380 180 L 360 180 Z`);
      wzPfad(s, `M 380 186 L 490 96 L 520 128 L 410 218 Z`); // Biegewange
      bewegung(s, 500, 200, 520, 150);
      name(s, 240, 80, 'Oberwange'); name(s, 240, 280, 'Unterwange'); name(s, 520, 250, 'Biegewange', 'start');
      break;
    }
    case 'roll': {
      wzPfad(s, `M 140 60 L 380 60 L 380 150 A 56 56 0 1 1 268 150 L 140 150 Z`);
      blechPfad(s, `M 120 230 L 330 230 A 40 40 0 1 0 290 190 L 300 190 A 30 30 0 1 1 330 220 L 120 220 Z`);
      wz(s, 100, 240, 360, 60);
      kraft(s, 300, 14, 300, 52, 'F', 314, 40);
      name(s, 400, 120, 'Rollstempel', 'start');
      break;
    }
    case 'walz': {
      const w = (x: number, y: number, r: number) => s.append(el('circle', { cx: x, cy: y, r, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.6 }));
      pfad(s, 'M 80 200 Q 320 120 560 200', { stroke: BLECHRAND, 'stroke-width': 10 });
      w(200, 240, 40); w(440, 240, 40); w(320, 110, 40);
      bewegung(s, 90, 230, 150, 214);
      kraft(s, 320, 20, 320, 66, 'F', 334, 50);
      break;
    }
  }
  return gross(s);
}

// ======================= Tiefziehen =======================

/** Zuschnitt (Ronde) und fertiger Napf mit Beschriftung. */
export function napf(o: { D?: string; d?: string; h?: string; rand?: string; frage?: boolean } = {}): S {
  const s = blatt(330, 'Zuschnitt und Ziehteil');
  // Ronde von der Seite
  rect(s, 40, 200, 200, 12);
  massH(s, 40, 240, 180, o.D ?? 'D', 200);
  name(s, 140, 250, 'Zuschnitt');
  line(s, 260, 206, 320, 206, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  // Napf im Schnitt
  const x0 = 390, w = 140, y0 = 110, h = 150, t = 10;
  const rand = !!o.rand;
  blechPfad(s, rand
    ? `M ${x0 - 40} ${y0} L ${x0 + t} ${y0} L ${x0 + t} ${y0 + h - t} L ${x0 + w - t} ${y0 + h - t} L ${x0 + w - t} ${y0} L ${x0 + w + 40} ${y0} L ${x0 + w + 40} ${y0 + t} L ${x0 + w} ${y0 + t} L ${x0 + w} ${y0 + h} L ${x0} ${y0 + h} L ${x0} ${y0 + t} L ${x0 - 40} ${y0 + t} Z`
    : `M ${x0} ${y0} L ${x0 + t} ${y0} L ${x0 + t} ${y0 + h - t} L ${x0 + w - t} ${y0 + h - t} L ${x0 + w - t} ${y0} L ${x0 + w} ${y0} L ${x0 + w} ${y0 + h} L ${x0} ${y0 + h} Z`);
  line(s, x0 + t, y0, x0 + w - t, y0, { stroke: BLECHRAND, 'stroke-width': 2 }); // Kante der Öffnung hinter der Schnittebene
  massH(s, x0 + t, x0 + w - t, y0 + h + 34, o.d ?? 'd', y0 + h - t);
  massV(s, y0, y0 + h - t, x0 + w + (rand ? 64 : 34), o.h ?? 'h', x0 + w);
  if (rand) massH(s, x0 - 40, x0 + w + 40, y0 - 34, o.rand!, y0);
  name(s, x0 + w / 2, 312, o.frage ? 'Ziehteil' : 'Ziehteil (Napf)');
  return gross(s);
}

/** Ziehteil im Schnitt: Halbkugel mit Rand oder Zylinder mit zwei Durchmessern. */
export function ziehform(o: { art: 'kugel' | 'stufe'; d1: string; d2: string; h1?: string; h2?: string }): S {
  const s = blatt(o.art === 'kugel' ? 330 : 370, o.art === 'kugel' ? 'Kugelhalbschale mit Rand' : 'Gestufter Zylinder');
  const cx = 290, y = 90;
  const d = o.art === 'kugel' ? `M ${cx - 150} ${y} H ${cx - 105} A 105 105 0 0 0 ${cx + 105} ${y} H ${cx + 150}`
    : `M ${cx - 130} ${y} V ${y + 92} H ${cx - 80} V ${y + 200} H ${cx + 80} V ${y + 92} H ${cx + 130} V ${y}`;
  pfad(s, d, { stroke: BLECHRAND, 'stroke-width': 11 });
  pfad(s, d, { stroke: BLECH, 'stroke-width': 7 });
  // Kanten hinter der Schnittebene: Öffnung (Übergang zum Rand) und Absatz
  if (o.art === 'kugel') line(s, cx - 105, y, cx + 105, y, { stroke: BLECHRAND, 'stroke-width': 2 });
  else { line(s, cx - 130, y, cx + 130, y, { stroke: BLECHRAND, 'stroke-width': 2 }); line(s, cx - 80, y + 92, cx + 80, y + 92, { stroke: BLECHRAND, 'stroke-width': 2 }); }
  mittellinie(s, cx, y - 20, cx, y + (o.art === 'kugel' ? 122 : 214));
  if (o.art === 'kugel') {
    massH(s, cx - 150, cx + 150, 44, o.d2, y - 6);
    massH(s, cx - 105, cx + 105, 250, o.d1, y);
  } else {
    massH(s, cx - 130, cx + 130, 44, o.d2, y);
    massH(s, cx - 80, cx + 80, 338, o.d1, y + 206);
    massV(s, y, y + 92, cx + 190, o.h2 ?? 'h_2', cx + 136);
    massV(s, y + 92, y + 200, cx + 190, o.h1 ?? 'h_1', cx + 86);
  }
  return gross(s);
}

/** Kegeleinsatz im Schnitt: Boden d_1, Kegel, zylindrischer Teil d_3, Rand d_4. */
export function kegeleinsatz(o: { d1: string; d3: string; d4: string; h2: string; H: string }): S {
  const s = blatt(400, 'Kegeleinsatz');
  const cx = 250, y = 118, r1 = 70, r3 = 105, r4 = 150, yz = y + 84, yb = y + 200;
  const d = `M ${cx - r4} ${y} H ${cx - r3} V ${yz} L ${cx - r1} ${yb} H ${cx + r1} L ${cx + r3} ${yz} V ${y} H ${cx + r4}`;
  pfad(s, d, { stroke: BLECHRAND, 'stroke-width': 11 });
  pfad(s, d, { stroke: BLECH, 'stroke-width': 7 });
  for (const yy of [y, yz]) line(s, cx - r3, yy, cx + r3, yy, { stroke: BLECHRAND, 'stroke-width': 2 }); // Kanten: Öffnung, Übergang Zylinder–Kegel
  mittellinie(s, cx, y - 14, cx, yb + 14);
  massH(s, cx - r4, cx + r4, 34, o.d4, y - 6);
  massH(s, cx - r3, cx + r3, 82, o.d3, y - 6);
  massH(s, cx - r1, cx + r1, 366, o.d1, yb + 6);
  massV(s, y, yz, 460, o.h2, cx + r3 + 6);
  massV(s, y, yb, 530, o.H, cx + r4);
  txt(s, cx - r1 - 34, yz + 74, 'ℓ', { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  return gross(s);
}

/** Folgeschneidwerkzeug mit D-Loch und Quadrat: Schneidkanten 1 bis 5 nummeriert, Bezugskante links. */
export function schneidkanten(): S {
  const s = blatt(330, 'Schneidkanten und Linienschwerpunkte');
  const x0 = 70, y = 150, w = 180, e1 = 55, r = 68, xq = x0 + w + 10;
  rect(s, 30, y - 112, 540, 224, { fill: '#e7eaee' });
  rect(s, xq, y - w / 2, w, w);
  s.append(el('path', { d: `M ${x0 + e1} ${y - r} A ${r} ${r} 0 0 1 ${x0 + e1} ${y + r} Z`, fill: BLECH, stroke: C.INK, 'stroke-width': 1.6 }));
  line(s, x0, y - 112, x0, y + 150, { stroke: C.L, 'stroke-dasharray': '8 4', 'stroke-width': 1.8 });
  txt(s, x0 + 8, y + 146, 'Bezugskante', { fill: C.L });
  const pkt = (x: number, yy: number, n: string, dx: number, dy: number) => {
    s.append(el('circle', { cx: x, cy: yy, r: 5, fill: C.R }));
    txt(s, x + dx, yy + dy, n, { 'font-weight': 700, fill: C.R, 'text-anchor': 'middle' });
  };
  pkt(x0 + e1, y, '1', -18, 7);
  pkt(x0 + e1 + 0.6366 * r, y, '2', 0, -12);
  pkt(xq, y, '3', 18, 7);
  pkt(xq + w / 2, y - w / 2, '4', 0, 28); pkt(xq + w / 2, y + w / 2, '4', 0, -14);
  pkt(xq + w, y, '5', -18, 7);
  return gross(s);
}

/** Folgeschneidwerkzeug von oben: Lochstempel links, Ausschneidstempel rechts, Bezugskante rechts aussen. */
export function zapfen(o: { b: string; d: string; a1: string; a2: string }): S {
  const s = blatt(340, 'Lage des Einspannzapfens');
  rect(s, 60, 46, 480, 178, { fill: '#e7eaee' });
  const xk = 470, w = 170, yM = 135, xl = 190;
  rect(s, xk - w, yM - w / 2, w, w);
  s.append(el('circle', { cx: xl, cy: yM, r: 32, fill: BLECH, stroke: C.INK, 'stroke-width': 1.6 }));
  mittellinie(s, 80, yM, 560, yM);
  mittellinie(s, xl, 84, xl, 190); mittellinie(s, xk - w / 2, 56, xk - w / 2, 214);
  name(s, xl, 34, 'Lochen'); name(s, xk - w / 2, 34, 'Ausschneiden');
  txt(s, xl + 40, 118, o.d, { fill: C.L, 'font-weight': 600 });
  txt(s, xk - w + 8, 76, o.b, { fill: C.L, 'font-weight': 600 });
  massH(s, xk - w / 2, xk, 262, o.a1, yM + w / 2 + 4);
  massH(s, xl, xk, 312, o.a2, yM);
  txt(s, xk + 10, 250, 'Bezugskante', { fill: C.INK });
  return gross(s);
}

/** Ziehstufen: Zuschnitt, 1. Zug, 2. Zug, (3. Zug), Durchmesser beschriftet. */
export function ziehstufen(o: { D?: string; d: string[] }): S {
  const n = o.d.length;
  const s = blatt(330, 'Ziehstufen');
  rect(s, 20, 260, 130, 10);
  txt(s, 85, 250, o.D ?? 'D', { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  name(s, 85, 300, 'Zuschnitt');
  const ws = [110, 80, 60, 46], hs = [60, 110, 160, 200];
  const dx = (640 - 170) / n;
  o.d.forEach((lab, i) => {
    const w = ws[i], h = hs[i], x = 170 + dx * i + (dx - w) / 2, y = 270 - h, t = 7;
    blechPfad(s, `M ${x} ${y} L ${x + t} ${y} L ${x + t} ${y + h - t} L ${x + w - t} ${y + h - t} L ${x + w - t} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`);
    line(s, x + t, y, x + w - t, y, { stroke: BLECHRAND, 'stroke-width': 2 }); // Kante der Öffnung
    txt(s, x + w / 2, y - 10, lab, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
    name(s, x + w / 2, 300, `${i + 1}. Zug`);
  });
  return gross(s);
}

/** Tiefziehwerkzeug im Schnitt mit Ziehspalt w, Radius r_r, Kräften F_Z und F_N. `nummern` für «Teile benennen». */
export function ziehwerkzeug(o: { nummern?: boolean; w?: string; rr?: string; kraefte?: boolean } = {}): S {
  const s = blatt(340, 'Tiefziehwerkzeug');
  const cx = 320;
  wz(s, cx - 70, 40, 140, 190); // Ziehstempel
  wz(s, cx - 230, 150, 140, 36); wz(s, cx + 90, 150, 140, 36); // Niederhalter
  wzPfad(s, `M ${cx - 230} 196 L ${cx - 106} 196 Q ${cx - 84} 196 ${cx - 84} 218 L ${cx - 84} 320 L ${cx - 230} 320 Z`);
  wzPfad(s, `M ${cx + 230} 196 L ${cx + 106} 196 Q ${cx + 84} 196 ${cx + 84} 218 L ${cx + 84} 320 L ${cx + 230} 320 Z`);
  // Kanten hinter der Schnittebene: im Spalt zwischen Stempel und Niederhalter, Unterseite Ziehring (Bohrung unter dem Napf offen)
  for (const q of [-1, 1]) for (const yy of [150, 186]) line(s, cx + q * 70, yy, cx + q * 90, yy, { stroke: C.INK, 'stroke-width': 2 });
  line(s, cx - 84, 320, cx + 84, 320, { stroke: C.INK, 'stroke-width': 2 });
  blechPfad(s, `M ${cx - 210} 186 L ${cx - 106} 186 Q ${cx - 78} 186 ${cx - 78} 214 L ${cx - 78} 238 L ${cx + 78} 238 L ${cx + 78} 214 Q ${cx + 78} 186 ${cx + 106} 186 L ${cx + 210} 186 L ${cx + 210} 196 L ${cx + 106} 196 Q ${cx + 70} 196 ${cx + 70} 222 L ${cx + 70} 230 L ${cx - 70} 230 L ${cx - 70} 222 Q ${cx - 70} 196 ${cx - 106} 196 L ${cx - 210} 196 Z`);
  if (o.w) {
    line(s, cx + 70, 290, cx + 84, 290, { stroke: C.L, 'stroke-width': 1.4 });
    line(s, cx + 40, 290, cx + 70, 290, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    line(s, cx + 114, 290, cx + 84, 290, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    line(s, cx + 70, 230, cx + 70, 300, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
    txt(s, cx + 120, 296, o.w, { fill: C.L, 'font-weight': 600 });
  }
  if (o.rr) {
    line(s, cx + 106, 218, cx + 90, 202, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    txt(s, cx + 112, 238, o.rr, { fill: C.L, 'font-weight': 600 });
  }
  if (o.kraefte) {
    kraft(s, cx, 4, cx, 36, 'F_Z', cx + 12, 28);
    kraft(s, cx + 160, 104, cx + 160, 146, 'F_N', cx + 172, 130);
  }
  if (o.nummern) {
    nummer(s, 120, 60, 1, cx - 60, 80);
    nummer(s, 70, 130, 2, cx - 200, 160);
    nummer(s, 70, 270, 3, cx - 150, 260);
    nummer(s, 560, 120, 4, cx + 190, 190);
  } else {
    name(s, cx - 82, 70, 'Ziehstempel', 'end');
    name(s, cx - 160, 138, 'Niederhalter');
    name(s, cx - 160, 312, 'Ziehring');
  }
  return gross(s);
}

// ======================= Scherschneiden =======================

/** Schneidvorgang im Schnitt: Stempel, Blech, Schneidplatte, Schneidspalt u (übertrieben gross). */
export function schneidwerkzeug(o: { art?: 'lochen' | 'ausschneiden'; u?: string; zeigeSoll?: boolean; F?: string } = {}): S {
  const s = blatt(o.zeigeSoll && o.art === 'ausschneiden' ? 370 : 330, 'Schneidwerkzeug');
  const cx = 320, sp = 12;
  wz(s, cx - 70, 50, 140, 140); // Stempel
  wz(s, cx - 240, 220, 170 - sp, 90); wz(s, cx + 70 + sp, 220, 170 - sp, 90); // Schneidplatte
  rect(s, cx - 240, 190, 170 - sp, 30); rect(s, cx + 70 + sp, 190, 170 - sp, 30); // Streifen
  // Kanten hinter der Schnittebene: im Schneidspalt (Streifen, Plattenoberseite) und Unterseite der offenen Schneidplattenbohrung
  for (const q of [-1, 1]) for (const yy of [190, 220]) line(s, cx + q * 70, yy, cx + q * (70 + sp), yy, { stroke: C.INK, 'stroke-width': 2 });
  line(s, cx - 70 - sp, 310, cx + 70 + sp, 310, { stroke: C.INK, 'stroke-width': 2 });
  rect(s, cx - 70, 196, 140, 30, { opacity: 0.75 }); // Butzen / Werkstück, wird ausgeschnitten
  if (!(o.zeigeSoll && o.art !== 'ausschneiden')) kraft(s, cx, 10, cx, 46, o.F ?? 'F', cx + 14, 34);
  if (o.u) {
    line(s, cx + 70, 266, cx + 70 + sp, 266, { stroke: C.L, 'stroke-width': 1.4 });
    line(s, cx + 40, 266, cx + 70, 266, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    line(s, cx + 112, 266, cx + 70 + sp, 266, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    txt(s, cx + 118, 258, o.u, { fill: C.L, 'font-weight': 600 });
  }
  if (o.zeigeSoll) {
    const loch = o.art !== 'ausschneiden';
    massH(s, loch ? cx - 70 : cx - 70 - sp, loch ? cx + 70 : cx + 70 + sp, loch ? 40 : 356, loch ? 'Sollmass am Stempel' : 'Sollmass an der Schneidplatte', loch ? 50 : 310);
  }
  name(s, cx - 80, 120, 'Schneidstempel', 'end');
  name(s, cx - 160, 290, 'Schneidplatte');
  name(s, cx - 160, 182, o.art === 'ausschneiden' ? 'Streifen (Abfall)' : 'Werkstück');
  return gross(s);
}

/** Schnittteil: Rechteck a × b mit Loch ⌀d oder Scheibe ⌀D mit Vierkantloch. */
export function schnittteil(o: { form: 'platte' | 'scheibe'; a?: string; b?: string; d?: string; loecher?: number; quadrat?: boolean }): S {
  const s = blatt(300, 'Schnittteil');
  if (o.form === 'platte') {
    const n = o.loecher ?? 1;
    const w = o.quadrat ? 170 : 340, x0 = 320 - w / 2;
    rect(s, x0, 70, w, 170);
    const r = n <= 1 ? 36 : n <= 3 ? 30 : 22;
    const xs = n <= 1 ? [320] : Array.from({ length: n }, (_, i) => x0 + (w * (i + 1)) / (n + 1));
    if (n > 0) xs.forEach((x) => s.append(el('circle', { cx: x, cy: 155, r, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 })));
    massH(s, x0, x0 + w, 40, o.b ?? 'b', 70);
    massV(s, 70, 240, x0 - 40, o.a ?? 'a', x0);
    if (n > 0) txt(s, 320, 280, o.d ?? '⌀d', { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  } else {
    s.append(el('circle', { cx: 320, cy: 150, r: 110, fill: BLECH, stroke: C.INK, 'stroke-width': 1.6 }));
    rect(s, 285, 115, 70, 70, { fill: '#fff' });
    massH(s, 210, 430, 22, o.d ?? '⌀D', 150);
    massV(s, 115, 185, 250, o.a ?? 'a', 285);
  }
  return gross(s);
}

/** Kraft-Hub-Linie beim Schneiden mit flächengleichem Rechteck 2/3 · F. */
export function kraftHub(o: { F?: string; s?: string } = {}): S {
  const s = blatt(320, 'Kraft-Hub-Linie');
  const x0 = 90, y0 = 270, xs = 470;
  line(s, x0, y0, 590, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'L') });
  line(s, x0, y0, x0, 30, { 'stroke-width': 2, 'marker-end': ref(s, 'L') });
  txt(s, 590, y0 + 32, 'Hub', { 'text-anchor': 'end' });
  txt(s, x0 + 10, 40, 'Kraft');
  const yF = 70, yM = y0 - ((y0 - yF) * 2) / 3;
  s.append(el('rect', { x: x0, y: yM, width: xs - x0, height: y0 - yM, fill: '#fde3cf', stroke: C.V, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }));
  pfad(s, `M ${x0} ${y0} C ${x0 + 40} ${yF - 10}, ${x0 + 140} ${yF - 10}, ${x0 + 200} ${yF + 20} S ${xs - 60} ${y0 - 40}, ${xs} ${y0}`, { stroke: C.F, 'stroke-width': 3 });
  line(s, x0, yF, x0 + 160, yF, { stroke: C.F, 'stroke-dasharray': '4 3' });
  txt(s, x0 - 8, yF + 7, o.F ?? 'F', { 'text-anchor': 'end', fill: C.F, 'font-weight': 600 });
  txt(s, x0 - 8, yM + 7, '⅔ F', { 'text-anchor': 'end', fill: C.V, 'font-weight': 600 });
  txt(s, (x0 + xs) / 2, y0 - 30, 'W', { 'text-anchor': 'middle', fill: C.V, 'font-weight': 700 });
  massH(s, x0, xs, y0 + 34, o.s ?? 's', y0);
  return gross(s);
}

/** Kurbelpresse: Kurbel mit Radius r, Pleuel, Stössel, Hub H und Arbeitshub h bei α = 30°. */
export function presse(o: { H?: string; h?: string } = {}): S {
  const s = blatt(340, 'Kurbelpresse');
  const cx = 250, cy = 80, r = 50, a = 30;
  s.append(el('circle', { cx, cy, r: r + 16, fill: '#eef1f5', stroke: C.INK, 'stroke-width': 1.6 }));
  const px = cx + r * Math.sin(a * RAD), py = cy + r * Math.cos(a * RAD);
  line(s, cx, cy, px, py, { 'stroke-width': 6, stroke: C.GRAU });
  line(s, cx, cy, cx, cy + r, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
  pfad(s, `M ${cx} ${cy + 22} A 22 22 0 0 0 ${cx + 22 * Math.sin(a * RAD)} ${cy + 22 * Math.cos(a * RAD)}`, { stroke: C.INK });
  txt(s, cx + 5, cy + 46, 'α', { 'font-style': 'italic' });
  line(s, px, py, cx, 230, { 'stroke-width': 10, stroke: '#9aa5b1' });
  s.append(el('circle', { cx, cy, r: 6, fill: C.INK }));
  wz(s, cx - 50, 230, 100, 40); // Stössel
  rect(s, cx - 120, 290, 240, 10); // Blechstreifen
  massV(s, cy - r, cy + r, 420, o.H ?? 'H = 2 · r', cx + r + 16);
  massV(s, 270, 300, 470, o.h ?? 'h', cx + 50);
  name(s, cx + 72, 22, 'Kurbel', 'start'); name(s, cx + 60, 200, 'Pleuel', 'start'); name(s, cx - 60, 258, 'Stössel', 'end');
  return gross(s);
}

// ======================= Streifen =======================

/** Blechstreifen mit runden oder rechteckigen Teilen, ein- oder zweireihig. Beschriftungen frei. */
export function streifen(o: { form?: 'rund' | 'rechteck'; reihen?: 1 | 2; B?: string; V?: string; e?: string; a?: string; d?: string; l?: string; b?: string } = {}): S {
  const s = blatt(330, 'Blechstreifen');
  const reihen = o.reihen ?? 1, rund = (o.form ?? 'rund') === 'rund';
  const d = rund ? 80 : 60, b = rund ? 80 : 90, e = 14, a = 14;
  const yT = 90, B = reihen === 1 ? b + 2 * a : 2 * b + e + 2 * a - (rund ? 20 : 0);
  const x0 = 40, x1 = 600;
  rect(s, x0, yT, x1 - x0, B, { fill: '#dfe9f5' });
  const V = (rund ? d : d) + e;
  for (let k = 0; k < 6; k++) {
    for (let rr = 0; rr < reihen; rr++) {
      const off = reihen === 2 && rund && rr === 1 ? V / 2 : 0;
      const x = x0 + 20 + k * V + off;
      if (x + d > x1 - 10) continue;
      const y = yT + a + rr * (b + e - (rund ? 20 : 0));
      if (rund) s.append(el('circle', { cx: x + d / 2, cy: y + d / 2, r: d / 2, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
      else s.append(el('rect', { x, y, width: d, height: b, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    }
  }
  const xa = x0 + 20 + V, ya = yT + a;
  if (o.V) massH(s, xa, xa + V, yT - 30, o.V, yT);
  if (o.B) massV(s, yT, yT + B, x1 + 22, o.B, x1);
  if (o.e) { txt(s, xa + d + e / 2, yT + B + 34, o.e, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 }); line(s, xa + d + e / 2, yT + B + 12, xa + d + e / 2, ya + d / 2, { stroke: C.L, 'stroke-width': 1.2 }); }
  if (o.a) { txt(s, x0 + 10, yT - 10, o.a, { fill: C.L, 'font-weight': 600 }); line(s, x0 + 18, yT - 4, x0 + 22 + V * 0.25, yT + a / 2, { stroke: C.L, 'stroke-width': 1.2 }); }
  if (o.d) txt(s, xa + d / 2, ya + d / 2 + 7, o.d, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  bewegung(s, x1 - 70, yT + B + 50, x1 - 10, yT + B + 50);
  return gross(s);
}

// ======================= Strahlschneiden =======================

export type StrahlArt = 'brenn' | 'plasma' | 'laser' | 'wasser';
export const STRAHL_NAME: Record<StrahlArt, string> = {
  brenn: 'Autogenes Brennschneiden', plasma: 'Plasma-Schmelzschneiden', laser: 'Laserstrahlschneiden', wasser: 'Wasserstrahl-Schneiden',
};

/** Strahlschneiden im Blueprint-Stil: Düse über der Platte, Strahl durch die Schnittfuge. */
export function strahlschneiden(art: StrahlArt, o: { namen?: boolean } = {}): S {
  const s = bpBlatt(340, STRAHL_NAME[art]);
  const cx = 320;
  if (o.namen !== false) bpTitel(s, cx, 34, STRAHL_NAME[art], { 'text-anchor': 'middle' });
  // Düse / Kopf
  metall(s, cx - 34, 60, 68, 110, art === 'laser' ? 'silber' : 'messing');
  s.append(bpE('polygon', { points: `${cx - 34},170 ${cx + 34},170 ${cx + 12},200 ${cx - 12},200`, fill: '#8a6a2e' }));
  // Platte mit Schnittfuge
  metall(s, 60, 250, cx - 6 - 60, 40, 'platte');
  metall(s, cx + 6, 250, 580 - cx - 6, 40, 'platte');
  const farbe = { brenn: BP.STRAHL_ROT, plasma: BP.STRAHL_BLAU, laser: BP.STRAHL_ROT, wasser: '#bfe3ff' }[art];
  bpStrahl(s, [[cx, 200], [cx, 300]], farbe, art === 'wasser' ? 4 : 5);
  if (art === 'brenn') { bpStrahl(s, [[cx - 14, 200], [cx - 24, 240]], BP.STRAHL_GELB, 3); bpStrahl(s, [[cx + 14, 200], [cx + 24, 240]], BP.STRAHL_GELB, 3); }
  if (art === 'laser') { bpStrahl(s, [[cx, 40], [cx, 200]], farbe, 3); glanz(s, cx, 250, 16, BP.STRAHL_GELB); }
  if (art === 'plasma') glanz(s, cx, 205, 14, BP.STRAHL_BLAU);
  const notiz = {
    brenn: ['Heizflamme', 'Schneidsauerstoff'], plasma: ['Lichtbogen', 'Plasmagas'],
    laser: ['Linse bündelt', 'Schneidgas'], wasser: ['ca. 4000 bar', 'mit Quarzsand'],
  }[art];
  bpTitel(s, cx + 60, 110, notiz[0], { roh: 1, 'text-anchor': 'start' });
  bpTitel(s, cx + 60, 150, notiz[1], { roh: 1, 'text-anchor': 'start' });
  bpTitel(s, 70, 320, 'Werkstück', { roh: 1, 'text-anchor': 'start' });
  return s;
}

/** Schnittfläche beim Brennschneiden: Markierungen senkrecht (gut), schräg (zu schnell) oder Schlackenbart (zu langsam). */
export function brennFehler(fall: 'gut' | 'schnell' | 'langsam'): S {
  const s = blatt(280, 'Schnittfläche beim Brennschneiden');
  rect(s, 80, 70, 480, 140, { fill: '#c9d3df' });
  for (let x = 100; x < 550; x += 22) {
    if (fall === 'schnell') pfad(s, `M ${x} 72 Q ${x + 10} 140 ${x + 40} 208`, { stroke: '#6b7785', 'stroke-width': 1.6 });
    else line(s, x, 72, x, 208, { stroke: '#6b7785', 'stroke-width': 1.6 });
  }
  if (fall === 'langsam') for (let x = 90; x < 560; x += 18) pfad(s, `M ${x} 210 q 6 ${14 + (x % 3) * 4} 12 0`, { stroke: '#3a2b1a', 'stroke-width': 3, fill: '#5a4630' });
  bewegung(s, 420, 40, 540, 40);
  txt(s, 410, 48, 'Vorschub', { 'text-anchor': 'end', fill: C.V, 'font-weight': 600 });
  txt(s, 320, 260, 'Oberkante oben, Unterkante unten', { 'text-anchor': 'middle', fill: C.GRAU });
  return gross(s);
}

// ======================= Schnittqualität (ISO 9013, SN 214001), 17.12.2026 =======================

export type KantenGroesse = 'u' | 'da' | 'a' | 'A';
/** Thermisch geschnittene Kante im Schnitt (Senkrechtschnitt, nach NA Fig. 202/1, eigene Zeichnung):
 *  Schnittdicke a, Schnittdickenverminderung Δa oben und unten, Bereich A, Toleranz u (zwei parallele Linien um die Schnittfläche).
 *  `frage` ersetzt eine Beschriftung durch «?». Eigene Beschriftungen über `lbl`. */
export function schnittkante(o: { frage?: KantenGroesse; lbl?: Partial<Record<KantenGroesse, string>> } = {}): S {
  const s = blatt(340, 'Thermisch geschnittene Kante im Schnitt');
  const t = (k: KantenGroesse, std: string) => (o.frage === k ? '?' : o.lbl?.[k] ?? std);
  const yo = 60, yu = 260, da = 18, x1 = 352, x2 = 384;
  // Werkstück mit Bruchkante links, angeschmolzene Ecken und schräge Schnittfläche rechts
  pfad(s, `M 120 ${yo} L ${x1 - 6} ${yo} Q ${x1 + 2} ${yo + 2} ${x1 + 2} ${yo + da} L ${x2 - 2} ${yu - da} Q ${x2 - 2} ${yu} ${x2 - 14} ${yu} L 120 ${yu} L 128 ${yu - 50} L 112 ${yu - 100} L 128 ${yu - 150} Z`, { fill: BLECH, stroke: BLECHRAND, 'stroke-width': 1.8 });
  // Toleranzzone u: zwei Parallelen um die Schnittfläche im Bereich A
  for (const x of [x1, x2]) line(s, x, yo - 6, x, yu + 46, { stroke: C.GRAU, 'stroke-dasharray': '8 5' });
  const yU = yu + 36;
  line(s, x1 - 44, yU, x1, yU, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
  line(s, x2 + 44, yU, x2, yU, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
  line(s, x1, yU, x2, yU, { stroke: C.L, 'stroke-width': 1.4 });
  txt(s, x2 + 52, yU + 7, t('u', 'u'), { fill: C.L, 'font-weight': 600 });
  // Schnittdickenverminderung Δa oben und unten (Pfeile von aussen)
  const xd = 430;
  for (const [ya, yb] of [[yo, yo + da], [yu - da, yu]]) {
    line(s, x2 + 6, ya, xd + 12, ya, { stroke: C.L, 'stroke-width': 1 });
    line(s, x2 + 6, yb, xd + 12, yb, { stroke: C.L, 'stroke-width': 1 });
    line(s, xd, ya - 30, xd, ya, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
    line(s, xd, yb + 30, xd, yb, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
  }
  txt(s, xd + 20, yo + da / 2 + 7, t('da', 'Δa'), { fill: C.L, 'font-weight': 600 });
  txt(s, xd + 20, yu - da / 2 + 7, t('da', 'Δa'), { fill: C.L, 'font-weight': 600 });
  // Bereich A zwischen den beiden Δa
  const xa = 540;
  line(s, xa, yo + da, xa, yu - da, { stroke: C.INK, 'stroke-width': 1.6 });
  for (const y of [yo + da, yu - da]) line(s, xa - 8, y, xa + 8, y, { stroke: C.INK, 'stroke-width': 1.6 });
  txt(s, xa + 16, (yo + yu) / 2 + 7, t('A', 'A'), { 'font-weight': 700 });
  // Schnittdicke a links
  massV(s, yo, yu, 70, t('a', 'a'), 120);
  // Schnittfläche benennen
  line(s, (x1 + x2) / 2 - 2, 150, 250, 26, { stroke: C.GRAU });
  name(s, 250, 22, 'Schnittfläche', 'end');
  return gross(s);
}

/** Werkstück in der Draufsicht mit Oberflächensymbol an der Schnittkante (nach NA Fig. 201 und 204/1, eigene Zeichnung).
 *  `oben` steht über der Bezugslinie (z. B. «ISO 9013-231» oder «wasserstrahlgeschnitten Q3»), `unten` darunter (z. B. «Ra 12,5»). */
export function schnittAngabe(o: { oben: string; unten?: string }): S {
  const s = blatt(300, 'Angabe der Schnittqualität in der Zeichnung');
  // Platte mit Ausklinkung und Loch, Kontur geschnitten
  pfad(s, 'M 70 170 L 300 170 L 300 210 L 380 210 L 380 170 L 570 170 L 570 280 L 70 280 Z', { fill: BLECH, stroke: BLECHRAND, 'stroke-width': 1.8 });
  s.append(el('circle', { cx: 480, cy: 235, r: 22, fill: '#fff', stroke: BLECHRAND, 'stroke-width': 1.8 }));
  const lang = Math.max(o.oben.length, (o.unten ?? '').length);
  oberSymbol(s, 150, 170, { verf: o.oben, ra: o.unten, w: Math.min(100, 6 + lang * 3.2), k: 4, fs: 22 });
  return gross(s);
}
