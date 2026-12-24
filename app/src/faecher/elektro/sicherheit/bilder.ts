// Bilder zum Kapitel «Elektrische Sicherheit» (Buchpaket P32, 11.12.2026). Eigene Motive.
// Weisser Stil: Anlage mit Fehlerstellen und Mensch, Schmelzeinsatz, Schutzklassen-Zeichen, IP-Schild, Stromwirkung, Hauptschalter.
// Blueprint-Stil (Erklärbilder von Geräten): Leitungsschutzschalter, FI-Schutzschalter.
// Farben: Spannung blau (C.L), Strom grün (C.M), Fehlerstelle rot.
import { C, blatt, boden, el, line, ref, txt } from '../../../core/draw/svg';
import { BP, bpBlatt, e, metall, strahl, glanz, titel, url } from '../../../core/draw/blueprint';

const ROT = '#d32f2f';
const D = { 'stroke-width': 2 };

export type Fehlerart = 'kurz' | 'erd' | 'leiter' | 'koerper';
export const FEHLERNAME: Record<Fehlerart, string> = { kurz: 'Kurzschluss', erd: 'Erdschluss', leiter: 'Leiterschluss', koerper: 'Körperschluss' };

/** Blitz-Zickzack von (x1,y1) nach (x2,y2): Fehlerstelle. */
function blitz(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  const n = 5, dx = (x2 - x1) / n, dy = (y2 - y1) / n, len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (-(y2 - y1) / len) * 6, ny = ((x2 - x1) / len) * 6;
  const p = [`M${x1},${y1}`];
  for (let i = 1; i < n; i++) p.push(`L${(x1 + dx * i + (i % 2 ? nx : -nx)).toFixed(1)},${(y1 + dy * i + (i % 2 ? ny : -ny)).toFixed(1)}`);
  p.push(`L${x2},${y2}`);
  s.append(el('path', { d: p.join(' '), fill: 'none', stroke: ROT, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
}

/** Erdungszeichen mit Spitze bei (x,y). */
function erde(s: SVGSVGElement, x: number, y: number, farbe: string = C.INK) {
  line(s, x, y, x, y + 12, { stroke: farbe, 'stroke-width': 2 });
  [[14, 12], [9, 18], [4, 24]].forEach(([b, yy]) => line(s, x - b, y + yy, x + b, y + yy, { stroke: farbe, 'stroke-width': 2 }));
}

const punkt = (s: SVGSVGElement, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));

/**
 * Anlage: Netz L, N, PE mit Sicherung und Schalter, Gerät mit Metallgehäuse, optional Mensch.
 * fehler: Fehlerstelle (rot). namen: Name der Fehlerstelle anschreiben. pe: false = Schutzleiter unterbrochen.
 * info: Zeile unten (z. B. «U_B = 230 V · R_K = 1000 Ω»).
 */
export function anlage(o: { fehler?: Fehlerart | null; namen?: boolean; mensch?: boolean; pe?: boolean; UB?: boolean; IK?: boolean; info?: string } = {}) {
  const h = o.info ? 350 : 320;
  const s = blatt(h, 'Anlage mit Fehlerstelle');
  const yL = 50, yN = 90, yP = 130, xL = 400, xN = 440, xP = 500;
  // Leiter mit Namen
  txt(s, 14, yL + 5, 'L', { 'font-weight': 700, 'font-size': 20 });
  txt(s, 14, yN + 5, 'N', { 'font-weight': 700, 'font-size': 20 });
  txt(s, 14, yP + 5, 'PE', { 'font-weight': 700, 'font-size': 20, fill: '#2e7d32' });
  line(s, 44, yL, 80, yL, D); line(s, 130, yL, 190, yL, D); line(s, 240, yL, xL, yL, D);
  line(s, 44, yN, xN, yN, D);
  line(s, 44, yP, xP, yP, { 'stroke-width': 2, stroke: '#2e7d32', 'stroke-dasharray': '10 4' });
  // Sicherung F1
  s.append(el('rect', { x: 80, y: yL - 9, width: 50, height: 18, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  line(s, 80, yL, 130, yL, { 'stroke-width': 1 });
  txt(s, 105, yL - 16, 'F1', { 'text-anchor': 'middle', 'font-size': 20 });
  // Schalter S1 (offen gezeichnet)
  line(s, 190, yL, 234, yL - 18, D);
  punkt(s, 190, yL); punkt(s, 240, yL);
  txt(s, 215, yL - 24, 'S1', { 'text-anchor': 'middle', 'font-size': 20 });
  // Schutzleiter geerdet (links)
  punkt(s, 70, yP);
  line(s, 70, yP, 70, 288, { 'stroke-width': 2, stroke: '#2e7d32', 'stroke-dasharray': '10 4' });
  // Gerät mit Metallgehäuse
  s.append(el('rect', { x: 340, y: 170, width: 180, height: 100, rx: 6, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 352, y: 270, width: 14, height: 18, fill: '#333' }));
  s.append(el('rect', { x: 496, y: 270, width: 14, height: 18, fill: '#333' }));
  line(s, xL, yL, xL, 228, D); line(s, xN, yN, xN, 228, D);
  s.append(el('circle', { cx: 420, cy: 228, r: 20, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 420, 234, 'M', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 20 });
  // Schutzleiter am Gehäuse
  if (o.pe === false) {
    line(s, xP, yP, xP, 142, { 'stroke-width': 2, stroke: '#2e7d32' });
    line(s, xP, 158, xP, 170, { 'stroke-width': 2, stroke: '#2e7d32' });
    line(s, xP - 7, 143, xP + 7, 157, { stroke: ROT, 'stroke-width': 3 });
    line(s, xP + 7, 143, xP - 7, 157, { stroke: ROT, 'stroke-width': 3 });
  } else line(s, xP, yP, xP, 170, { 'stroke-width': 2, stroke: '#2e7d32' });
  punkt(s, xP, 170);
  boden(s, 20, 288, 600, 12);
  // Fehlerstelle
  const name = (x: number, y: number, a: 'start' | 'middle' | 'end' = 'middle') => {
    if (o.namen && o.fehler) txt(s, x, y, FEHLERNAME[o.fehler], { 'text-anchor': a, fill: ROT, 'font-weight': 600, 'font-size': 20 });
  };
  if (o.fehler === 'kurz') { blitz(s, xL, 150, xN, 150); name(392, 155, 'end'); }
  if (o.fehler === 'leiter') { blitz(s, 192, yL + 4, 238, yL + 4); name(215, yL + 28); }
  if (o.fehler === 'erd') {
    blitz(s, xL, 150, 290, 150); erde(s, 290, 150);
    txt(s, 268, 176, 'geerdet', { 'text-anchor': 'end', 'font-size': 20, fill: C.GRAU });
    name(320, 215, 'end');
  }
  if (o.fehler === 'koerper') { blitz(s, xL, 200, 340, 200); name(330, 160, 'end'); }
  // Mensch berührt das Gehäuse
  if (o.mensch) {
    const xm = 580;
    s.append(el('circle', { cx: xm, cy: 188, r: 12, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    line(s, xm, 200, xm, 245, D);
    line(s, xm, 245, xm - 14, 288, D); line(s, xm, 245, xm + 14, 288, D);
    line(s, xm, 212, 521, 206, D); line(s, xm, 212, xm + 18, 238, D);
    if (o.IK) {
      line(s, xm + 30, 200, xm + 30, 276, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
      txt(s, xm + 30, 190, 'I_K', { fill: C.M, 'font-weight': 600, 'font-size': 20, 'text-anchor': 'middle' });
    }
    if (o.UB) {
      line(s, 545, 222, 545, 284, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
      txt(s, 512, 258, 'U_B', { fill: C.L, 'font-weight': 600, 'font-size': 20, 'text-anchor': 'end' });
    }
  }
  if (o.info) txt(s, 320, 332, o.info, { 'text-anchor': 'middle', 'font-size': 20 });
  return s;
}

/** Kennfarben der Schmelzeinsätze nach Tabellenbuch S. 465. */
export const KENNFARBE: { In: number; farbe: string; css: string }[] = [
  { In: 10, farbe: 'rot', css: '#d32f2f' },
  { In: 16, farbe: 'grau', css: '#9e9e9e' },
  { In: 20, farbe: 'blau', css: '#1e63c4' },
  { In: 25, farbe: 'gelb', css: '#f5c518' },
  { In: 35, farbe: 'schwarz', css: '#222222' },
  { In: 50, farbe: 'weiss', css: '#ffffff' },
];

/** Schmelzeinsatz einer Schraubsicherung mit Kennmelder (Farbe) und Fusskontakt. */
export function sicherung(o: { In: number; zeigeStrom?: boolean; zeigeFarbe?: boolean }) {
  const s = blatt(300, 'Schmelzeinsatz');
  const k = KENNFARBE.find((x) => x.In === o.In)!;
  const x0 = 250, x1 = 390, y0 = 80, y1 = 220;
  // Körper aus Keramik
  s.append(el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 10, fill: '#f4efe6', stroke: C.INK, 'stroke-width': 2 }));
  // Kappe oben mit Kennmelder
  s.append(el('rect', { x: x0 + 10, y: y0 - 22, width: x1 - x0 - 20, height: 24, rx: 5, fill: '#c9ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('ellipse', { cx: 320, cy: y0 - 22, rx: 22, ry: 8, fill: k.css, stroke: C.INK, 'stroke-width': 1.6 }));
  // Fusskontakt unten
  s.append(el('rect', { x: 306, y: y1, width: 28, height: 24, rx: 3, fill: '#c9ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
  // Schmelzleiter (gestrichelt, innen)
  s.append(el('path', { d: `M320,${y0 + 6} C300,120 340,150 320,${y1 - 6}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }));
  txt(s, 320, 160, o.zeigeStrom ? `${o.In} A` : '? A', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 22, 'paint-order': 'stroke', stroke: '#f4efe6', 'stroke-width': 8 });
  // Hinweise
  const hin = (x1_: number, y1_: number, x2: number, y2: number, t: string, a: 'start' | 'end') => {
    line(s, x1_, y1_, x2, y2, { stroke: C.GRAU });
    txt(s, x2 + (a === 'start' ? 6 : -6), y2 + 5, t, { 'text-anchor': a, 'font-size': 18, fill: C.GRAU });
  };
  hin(340, y0 - 24, 440, 40, o.zeigeFarbe === false ? 'Kennmelder' : `Kennmelder: ${k.farbe}`, 'start');
  hin(334, y1 + 14, 440, 262, 'Fusskontakt', 'start');
  hin(312, 128, 200, 110, 'Schmelzleiter', 'end');
  return s;
}

/** Stromwirkung: Skala von 0,1 mA bis 1000 mA (logarithmisch) mit vier Bereichen, optional Marke bei I_K. */
export function wirkung(o: { IK?: number; fi?: boolean } = {}) {
  const s = blatt(300, 'Wirkung des Stroms auf den Menschen');
  const xa = 50, xb = 600, lg = (mA: number) => xa + ((Math.log10(mA) + 1) / 4) * (xb - xa); // 0,1 … 1000 mA
  const yB = 150, hB = 34;
  const zonen: [number, number, string, string, string][] = [
    [0.1, 0.5, '#e8f5e9', '1', 'kaum spürbar'],
    [0.5, 10, '#fff8e1', '2', 'spürbar'],
    [10, 50, '#ffe0b2', '3', 'Krampf'],
    [50, 1000, '#ffcdd2', '4', 'Lebensgefahr'],
  ];
  txt(s, 320, 30, 'Wechselstrom durch den Körper (vereinfacht)', { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
  zonen.forEach(([a, b, farbe, nr, t], i) => {
    s.append(el('rect', { x: lg(a), y: yB, width: lg(b) - lg(a), height: hB, fill: farbe, stroke: C.INK, 'stroke-width': 1 }));
    txt(s, (lg(a) + lg(b)) / 2, yB + 24, nr, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18 });
    txt(s, (lg(a) + lg(b)) / 2, i % 2 ? yB - 34 : yB - 14, t, { 'text-anchor': 'middle', 'font-size': 18 });
  });
  [0.1, 1, 10, 100, 1000].forEach((v) => {
    line(s, lg(v), yB + hB, lg(v), yB + hB + 8);
    txt(s, lg(v), yB + hB + 26, v < 1 ? '0,1' : String(v), { 'text-anchor': 'middle', 'font-size': 18 });
  });
  [0.5, 50].forEach((v) => txt(s, lg(v), yB + hB + 46, v === 0.5 ? '0,5' : '50', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }));
  [0.5, 50].forEach((v) => line(s, lg(v), yB + hB, lg(v), yB + hB + 30, { 'stroke-dasharray': '3 3' }));
  txt(s, xb, yB + hB + 70, 'I_K in mA', { 'text-anchor': 'end', 'font-size': 18 });
  if (o.fi) {
    line(s, lg(30), yB - 8, lg(30), yB + hB + 8, { stroke: C.L, 'stroke-width': 3 });
    txt(s, lg(30), yB + hB + 70, 'FI 30 mA', { 'text-anchor': 'middle', fill: C.L, 'font-size': 18, 'font-weight': 600 });
  }
  if (o.IK !== undefined) {
    const x = lg(Math.min(900, Math.max(0.12, o.IK)));
    s.append(el('path', { d: `M${x},${yB - 2} l-9,-16 h18 z`, fill: C.M }));
    txt(s, x, yB - 58, `I_K = ${String(o.IK).replace('.', ',')} mA`, { 'text-anchor': 'middle', fill: C.M, 'font-weight': 700, 'font-size': 18 });
  }
  return s;
}

/** Zeichen der Schutzklassen I, II, III (eins gross oder alle drei mit Namen). */
export function schutzklassen(o: { nur?: 1 | 2 | 3; namen?: boolean } = {}) {
  const alle = o.nur === undefined;
  const s = blatt(alle ? 240 : 220, 'Schutzklassen');
  const zeichne = (k: 1 | 2 | 3, cx: number, cy: number, g: number) => {
    const sw = { fill: 'none', stroke: C.INK, 'stroke-width': 3 };
    if (k === 1) {
      s.append(el('circle', { cx, cy, r: g, ...sw }));
      line(s, cx, cy - g * 0.6, cx, cy, { stroke: C.INK, 'stroke-width': 3 });
      [[0.55, 0], [0.35, 0.22], [0.15, 0.44]].forEach(([b, d]) => line(s, cx - g * b, cy + g * d, cx + g * b, cy + g * d, { stroke: C.INK, 'stroke-width': 3 }));
    } else if (k === 2) {
      s.append(el('rect', { x: cx - g, y: cy - g, width: 2 * g, height: 2 * g, ...sw }));
      s.append(el('rect', { x: cx - g * 0.55, y: cy - g * 0.55, width: 1.1 * g, height: 1.1 * g, ...sw }));
    } else {
      s.append(el('polygon', { points: `${cx},${cy - g * 1.15} ${cx + g * 1.15},${cy} ${cx},${cy + g * 1.15} ${cx - g * 1.15},${cy}`, ...sw }));
      txt(s, cx, cy + g * 0.25, 'III', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': Math.round(g * 0.7) });
    }
  };
  if (alle) {
    const namen = ['Schutzklasse I', 'Schutzklasse II', 'Schutzklasse III'];
    const unter = ['Schutzleiter', 'Schutzisolierung', 'Schutzkleinspannung'];
    ([1, 2, 3] as const).forEach((k, i) => {
      const cx = 120 + i * 200;
      zeichne(k, cx, 95, 44);
      if (o.namen !== false) {
        txt(s, cx, 180, namen[i], { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
        txt(s, cx, 204, unter[i], { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
      }
    });
  } else {
    zeichne(o.nur!, 320, 105, 48);
    txt(s, 320, 205, 'Zeichen auf dem Typenschild', { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
  }
  return s;
}

/** Typenschild mit IP-Code und Erklärung der zwei Kennziffern. */
export function ipSchild(o: { code: string; erkl?: boolean }) {
  const s = blatt(o.erkl === false ? 190 : 270, 'IP-Schutzart');
  s.append(el('rect', { x: 150, y: 30, width: 340, height: 130, rx: 10, fill: '#e9edf2', stroke: C.INK, 'stroke-width': 2 }));
  [[166, 46], [474, 46], [166, 144], [474, 144]].forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.GRAU })));
  txt(s, 320, 66, 'Motor 230/400 V · 1,5 kW', { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
  const z = o.code.replace(/^IP\s*/, '');
  txt(s, 222, 130, 'IP', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 44 });
  txt(s, 330, 130, z[0], { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 44, fill: C.L });
  txt(s, 400, 130, z[1], { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 44, fill: C.M });
  if (o.erkl !== false) {
    line(s, 330, 150, 330, 196, { stroke: C.L, 'stroke-width': 2 });
    line(s, 400, 150, 400, 226, { stroke: C.M, 'stroke-width': 2 });
    txt(s, 322, 202, '1. Ziffer: Berührung, Fremdkörper', { 'text-anchor': 'end', fill: C.L, 'font-size': 18, 'font-weight': 600 });
    txt(s, 408, 232, '2. Ziffer: Wasser', { fill: C.M, 'font-size': 18, 'font-weight': 600 });
  }
  return s;
}

/** Hauptschalter, auf 0 gestellt, mit Vorhängeschloss und Schild (Regel 2: gegen Wiedereinschalten sichern). */
export function hauptschalter(o: { schloss?: boolean } = {}) {
  const s = blatt(280, 'Hauptschalter gesichert');
  s.append(el('rect', { x: 200, y: 30, width: 240, height: 220, rx: 12, fill: '#e9edf2', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: 320, cy: 120, r: 60, fill: '#f5c518', stroke: C.INK, 'stroke-width': 2 }));
  // Drehgriff zeigt auf 0 (links)
  s.append(el('path', { d: 'M320,104 L262,114 L254,120 L262,126 L320,136 a16,16 0 0 0 0,-32 z', fill: '#d32f2f', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 320, 54, 'I', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18 });
  txt(s, 230, 125, '0', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18 });
  txt(s, 320, 214, 'Hauptschalter', { 'text-anchor': 'middle', 'font-size': 18 });
  if (o.schloss !== false) {
    s.append(el('path', { d: 'M470,150 v-22 a16,16 0 0 1 32,0 v22', fill: 'none', stroke: '#555', 'stroke-width': 5 }));
    s.append(el('rect', { x: 462, y: 148, width: 48, height: 40, rx: 6, fill: '#c9a227', stroke: C.INK, 'stroke-width': 2 }));
    line(s, 440, 120, 470, 140, { 'stroke-width': 2 });
    s.append(el('rect', { x: 456, y: 200, width: 166, height: 52, rx: 4, fill: '#fff', stroke: ROT, 'stroke-width': 3 }));
    txt(s, 539, 222, 'Nicht schalten!', { 'text-anchor': 'middle', fill: ROT, 'font-weight': 700, 'font-size': 18 });
    txt(s, 539, 242, 'Es wird gearbeitet', { 'text-anchor': 'middle', 'font-size': 18 });
  }
  return s;
}

// ---------- Blueprint ----------

/** Spule als Schraubenlinie (Windungen) um einen Kern. */
function spule(s: SVGSVGElement, x: number, y: number, w: number, h: number, leuchten: boolean) {
  metall(s, x, y + h / 2 - 8, w, 16, 'metall');
  const n = 7, d: string[] = [];
  for (let i = 0; i < n; i++) {
    const xx = x + 6 + (i * (w - 12)) / (n - 1);
    d.push(`M${xx},${y} C${xx + 10},${y + h / 3} ${xx + 10},${y + (2 * h) / 3} ${xx},${y + h}`);
  }
  s.append(e('path', { d: d.join(' '), fill: 'none', stroke: '#d9893a', 'stroke-width': 4 }));
  if (leuchten) glanz(s, x + w / 2, y + h / 2, 30, BP.STRAHL_GELB);
}

/** Leitungsschutzschalter (LS-Schalter) geöffnet: Bimetall (Überlast) und Spule (Kurzschluss). hervor hebt einen Teil hervor. */
export function lsSchalter(o: { hervor?: 'bimetall' | 'spule' } = {}) {
  const s = bpBlatt(420, 'Leitungsschutzschalter');
  titel(s, 320, 40, 'Leitungsschutzschalter', { 'font-size': 20 });
  metall(s, 110, 60, 420, 330, 'silber', { opacity: 0.25 });
  s.append(e('rect', { x: 110, y: 60, width: 420, height: 330, rx: 10, fill: 'none', stroke: BP.TEXT2, 'stroke-width': 2 }));
  // Klemmen oben und unten
  metall(s, 300, 60, 40, 22, 'messing'); metall(s, 300, 368, 40, 22, 'messing');
  // Kontakt
  metall(s, 200, 100, 90, 14, 'metall');
  metall(s, 296, 96, 10, 22, 'silber');
  titel(s, 245, 145, 'Kontakt', { 'font-size': 20, fill: BP.TEXT2 });
  // Spule (Kurzschluss, magnetisch)
  spule(s, 170, 175, 110, 50, o.hervor === 'spule');
  titel(s, 250, 252, 'Spule', { 'font-size': 18 });
  titel(s, 250, 274, 'Kurzschluss: sofort', { 'font-size': 18, fill: BP.TEXT2 });
  // Bimetall (Überlast, thermisch): zwei Schichten, leicht gebogen
  const bx = 400, by = 140;
  s.append(e('path', { d: `M${bx},${by} q12,70 -4,130`, fill: 'none', stroke: '#c46a3a', 'stroke-width': 8 }));
  s.append(e('path', { d: `M${bx + 8},${by} q12,70 -4,130`, fill: 'none', stroke: '#b8bcc4', 'stroke-width': 8 }));
  if (o.hervor === 'bimetall') strahl(s, [[bx + 4, by], [bx + 14, by + 60], [bx + 2, by + 130]], BP.STRAHL_ROT, 2);
  titel(s, 330, 318, 'Bimetall', { 'font-size': 20 });
  titel(s, 330, 340, 'Überlast: verzögert', { 'font-size': 20, fill: BP.TEXT2 });
  // Stromweg (gelb)
  strahl(s, [[320, 82], [320, 100], [290, 107]], BP.STRAHL_GELB, 2);
  strahl(s, [[200, 107], [150, 107], [150, 200], [170, 200]], BP.STRAHL_GELB, 2);
  strahl(s, [[280, 200], [404, 140]], BP.STRAHL_GELB, 2);
  strahl(s, [[400, 272], [480, 272], [480, 379], [340, 379]], BP.STRAHL_GELB, 2);
  return s;
}

/** FI-Schutzschalter: L und N durch den Ringkern, Spule meldet den Unterschied an den Auslöser. */
export function fiSchalter(o: { Izu?: string; Irueck?: string; fehler?: boolean } = {}) {
  const s = bpBlatt(400, 'FI-Schutzschalter');
  titel(s, 320, 36, 'FI-Schutzschalter', { 'font-size': 20 });
  const cx = 250, cy = 200;
  // Ringkern (Summenstromwandler)
  s.append(e('circle', { cx, cy, r: 70, fill: 'none', stroke: url(s, 'metallV'), 'stroke-width': 22 }));
  s.append(e('circle', { cx, cy, r: 70, fill: 'none', stroke: '#9aa0aa', 'stroke-width': 1 }));
  // L und N durch den Kern
  strahl(s, [[cx - 22, 70], [cx - 22, 340]], BP.STRAHL_ROT, 3);
  strahl(s, [[cx + 22, 70], [cx + 22, 340]], BP.STRAHL_BLAU, 3);
  titel(s, cx - 22, 64, 'L', { 'font-size': 20, roh: 1 });
  titel(s, cx + 22, 64, 'N', { 'font-size': 20, roh: 1 });
  if (o.Izu) titel(s, cx - 34, 372, o.Izu, { 'font-size': 20, roh: 1, 'text-anchor': 'end', fill: BP.STRAHL_ROT });
  if (o.Irueck) titel(s, cx + 34, 372, o.Irueck, { 'font-size': 20, roh: 1, 'text-anchor': 'start', fill: BP.STRAHL_BLAU });
  // Wicklung auf dem Kern und Leitung zum Auslöser
  for (let i = 0; i < 6; i++) {
    const a = (-20 + i * 8) * (Math.PI / 180);
    const x = cx + 70 * Math.cos(a), y = cy + 70 * Math.sin(a);
    s.append(e('ellipse', { cx: x, cy: y, rx: 5, ry: 14, fill: 'none', stroke: '#d9893a', 'stroke-width': 3, transform: `rotate(${(-20 + i * 8)} ${x} ${y})` }));
  }
  strahl(s, [[cx + 74, cy + 10], [400, cy + 10], [400, 150]], BP.STRAHL_GRUEN, 2);
  metall(s, 370, 100, 70, 50, 'platte');
  titel(s, 405, 92, 'Auslöser', { 'font-size': 20 });
  titel(s, 470, 230, 'Wicklung', { 'font-size': 20, fill: BP.TEXT2 });
  // Prüftaste T
  s.append(e('circle', { cx: 520, cy: 130, r: 22, fill: url(s, 'silberH') }));
  titel(s, 520, 137, 'T', { 'font-size': 20, fill: '#1d3d66', roh: 1 });
  titel(s, 520, 176, 'Prüftaste', { 'font-size': 20 });
  if (o.fehler) {
    titel(s, 470, 296, 'Fehlerstrom', { 'font-size': 20, fill: BP.F });
    titel(s, 470, 322, 'fliesst über Erde', { 'font-size': 20, fill: BP.TEXT2 });
  }
  return s;
}

/** Anschlussleitung mit Schukostecker. Mantel in der Mitte entfernt: drei Adern L, N, PE (farbig oder grau mit «?»). */
export function kabel(o: { farbig?: boolean; schaden?: boolean } = {}) {
  const s = blatt(250, 'Anschlussleitung');
  const y = 120, farben = ['#7a4a1e', '#4fa3e0', '#2e9e44'], namen = ['L', 'N', 'PE'];
  s.append(el('rect', { x: 40, y: y - 20, width: 200, height: 40, rx: 18, fill: '#3b3f46' }));
  s.append(el('rect', { x: 400, y: y - 20, width: 110, height: 40, rx: 18, fill: '#3b3f46' }));
  // Stecker rechts
  s.append(el('rect', { x: 510, y: y - 36, width: 70, height: 72, rx: 14, fill: '#2b2e33' }));
  line(s, 580, y - 14, 610, y - 14, { 'stroke-width': 7, stroke: '#b9bdc4', 'stroke-linecap': 'round' });
  line(s, 580, y + 14, 610, y + 14, { 'stroke-width': 7, stroke: '#b9bdc4', 'stroke-linecap': 'round' });
  // Adern
  [-12, 0, 12].forEach((d, i) => {
    const farbe = o.farbig ? farben[i] : '#9aa0a8';
    line(s, 240, y + d, 400, y + d, { stroke: farbe, 'stroke-width': 9, 'stroke-linecap': 'round' });
    if (o.farbig && i === 2) line(s, 244, y + d, 396, y + d, { stroke: '#f2d21b', 'stroke-width': 9, 'stroke-dasharray': '14 14' });
  });
  [-12, 0, 12].forEach((d, i) => {
    const x = 270 + i * 50, yy = i === 1 ? 196 : 48;
    line(s, x, y + d, x, i === 1 ? yy - 18 : yy + 8, { stroke: C.GRAU });
    txt(s, x, yy, o.farbig ? namen[i] : `${namen[i]} ?`, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18 });
  });
  if (o.schaden) {
    blitzMark(s, 320, y - 34);
    txt(s, 140, 196, 'Mantel beschädigt', { 'text-anchor': 'middle', fill: ROT, 'font-weight': 600, 'font-size': 18 });
  }
  return s;
}

function blitzMark(s: SVGSVGElement, x: number, y: number) {
  s.append(el('path', { d: `M${x - 8},${y - 16} L${x + 6},${y - 2} L${x - 2},${y} L${x + 8},${y + 14}`, fill: 'none', stroke: ROT, 'stroke-width': 3 }));
}

/** Feinsicherung (Glasrohr) mit Kennbuchstabe für das Auslöseverhalten. */
export function feinsicherung(o: { kennung?: string } = {}) {
  const s = blatt(200, 'Feinsicherung');
  s.append(el('rect', { x: 180, y: 70, width: 280, height: 60, rx: 8, fill: '#eef6fb', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 150, y: 64, width: 60, height: 72, rx: 6, fill: '#c9ccd2', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 430, y: 64, width: 60, height: 72, rx: 6, fill: '#c9ccd2', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M210,100 C260,80 300,120 320,100 S380,80 430,100', fill: 'none', stroke: C.GRAU, 'stroke-width': 2 }));
  txt(s, 180, 115, o.kennung ?? '?', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 22 });
  txt(s, 460, 115, '2 A', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18 });
  txt(s, 320, 170, 'Glasrohr mit Schmelzdraht', { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
  return s;
}

/** Freileitung mit zwei Masten und Lastwagen mit Kran, Ausleger zu nahe. */
export function freileitung() {
  const s = blatt(300, 'Freileitung und Kran');
  [80, 560].forEach((x) => { line(s, x, 60, x, 270, { 'stroke-width': 6, stroke: '#6d5a44' }); line(s, x - 30, 70, x + 30, 70, { 'stroke-width': 5, stroke: '#6d5a44' }); });
  [-30, 30].forEach((d) => s.append(el('path', { d: `M${80 + d},70 Q320,110 ${560 + d},70`, fill: 'none', stroke: C.INK, 'stroke-width': 2 })));
  boden(s, 20, 270, 600, 12);
  // Lastwagen
  s.append(el('rect', { x: 200, y: 210, width: 170, height: 46, rx: 4, fill: '#f5c518', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 370, y: 220, width: 50, height: 36, rx: 4, fill: '#f5c518', stroke: C.INK, 'stroke-width': 2 }));
  [230, 340, 400].forEach((x) => s.append(el('circle', { cx: x, cy: 260, r: 10, fill: '#333' })));
  // Ausleger
  line(s, 230, 210, 300, 104, { 'stroke-width': 8, stroke: '#e07b00', 'stroke-linecap': 'round' });
  blitzMark(s, 314, 100);
  txt(s, 420, 150, 'Abstand halten!', { 'text-anchor': 'middle', fill: ROT, 'font-weight': 700, 'font-size': 18 });
  return s;
}
