// Bilder zur Lernkarte «Über Kapitelgrenzen». Eigene Motive, weisser Stil, feste Farben.
import { C, blatt, boden, bolzen, el, geschw, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

const U = { stroke: C.INK, 'stroke-width': 2 };

/** Einseitiger Spannhebel: Drehpunkt links, Werkstück bei l2, Hydraulikzylinder (Schnitt) zieht rechts bei l1. */
export function spannhebel(o: { l1: number; l2: number; D: number; d: number; F?: string; FS?: string; p: string }) {
  const s = blatt(420, 'Spannhebel mit Hydraulikzylinder');
  const x0 = 90, xz = 480, yH = 120, xw = x0 + ((xz - x0) * o.l2) / o.l1;
  const m = 110 / o.D, R = 55, r = (o.d / 2) * m, yo = 214, yu = 360, yk = 296;
  // Drehpunkt mit Bock
  s.append(el('path', { d: `M${x0 - 16},${yH} L${x0 - 30},206 H${x0 + 30} L${x0 + 16},${yH} Z`, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.5 }));
  boden(s, x0 - 44, 206, xw + 60 - x0 + 44, 16);
  // Werkstück mit Druckstück
  s.append(el('rect', { x: xw - 44, y: 160, width: 88, height: 46, fill: '#e3e6ea', ...U }));
  s.append(el('rect', { x: xw - 9, y: yH + 10, width: 18, height: 30, fill: '#9aa3ad', ...U }));
  // Zylinder im Schnitt: Wand schraffiert
  const wand = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.5 }));
  wand(xz - R - 12, yo, 12, yu - yo); wand(xz + R, yo, 12, yu - yo);
  wand(xz - R - 12, yo - 12, R + 12 - r, 12); wand(xz + r, yo - 12, R + 12 - r, 12);
  wand(xz - R - 12, yu, 2 * R + 24, 12);
  // Öl über dem Kolben (Stangenseite)
  s.append(el('rect', { x: xz - R, y: yo, width: 2 * R, height: yk - yo, fill: '#f7d9a8' }));
  // Kolben und Stange
  s.append(el('rect', { x: xz - r, y: yH, width: 2 * r, height: yk - yH, fill: C.STAHL, ...U }));
  s.append(el('rect', { x: xz - R, y: yk, width: 2 * R, height: 24, fill: C.STAHL, ...U }));
  mittellinie(s, xz, yH - 22, xz, yu + 22);
  // Hebel darüber
  s.append(el('rect', { x: x0 - 16, y: yH - 13, width: xz - x0 + 40, height: 26, rx: 13, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  bolzen(s, x0, yH); bolzen(s, xz, yH);
  txt(s, xz - R - 24, 300, o.p, { 'font-size': 19, 'text-anchor': 'end' });
  txt(s, xz - R - 24, 325, 'im Öl über dem Kolben', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'end' });
  massH(s, x0, xw, 74, `l_2 = ${o.l2}`, yH - 13);
  massH(s, x0, xz, 38, `l_1 = ${o.l1}`, yH - 13);
  massH(s, xz - R, xz + R, 408, `⌀D = ${o.D}`, yu + 12);
  txt(s, xz + r + 10, 178, `⌀d = ${o.d}`, { 'font-size': 17, fill: C.L });
  // F und F_S in zwei Höhen: Bei grossem F_S reicht die Schrift bis zum Zylinder
  kraft(s, xz - 44, yH + 44, xz - 44, yH + 78, o.F ?? 'F', xz - 54, yH + 75, { 'font-size': 19, 'text-anchor': 'end' });
  kraft(s, xw + 62, yH + 16, xw + 62, yH + 54, o.FS ?? 'F_S', xw + 72, yH + 36, { 'font-size': 19 });
  txt(s, x0 - 44, 250, 'Drehpunkt', { 'font-size': 18, fill: C.GRAU });
  txt(s, xw + 6, 250, 'Werkstück', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
  return gross(s, 18);
}

/** Rutsche mit Federpuffer am Ende: Kiste oben, Höhe h, Winkel α, Rutschweg s, Geschwindigkeit v, Federweg. */
export function rutscheFeder(o: { al: number; h: string; s: string; v: string; f: string }) {
  const b = blatt(320, 'Rutsche mit Federpuffer');
  const g = (o.al * Math.PI) / 180, yB = 262, H = Math.min(170, 230 * Math.tan(g)), xU = 90 + H / Math.tan(g), xO = 90, yO = yB - H;
  b.append(el('path', { d: `M${xO},${yO} L${xU},${yB} L${xO},${yB} Z`, fill: ref(b, 'hat'), stroke: C.INK, 'stroke-width': 1.5 }));
  boden(b, xO, yB, 510, 18);
  const kasten = (x: number, y: number, w: number, strich: boolean) => {
    const q = el('g', { transform: `translate(${x} ${y}) rotate(${w})` }, el('rect', { x: 0, y: -34, width: 48, height: 34, rx: 3, fill: strich ? 'none' : C.HOLZ, stroke: '#555', 'stroke-width': 2, ...(strich ? { 'stroke-dasharray': '6 4' } : {}) }));
    b.append(q);
  };
  kasten(xO, yO, o.al, false);
  const xk = Math.max(xU + 6, 380);
  kasten(xk, yB, 0, true);
  // Feder und Anschlag
  b.append(el('rect', { x: 582, y: yB - 60, width: 18, height: 60, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.5 }));
  const xf = 512, n = 6, dx = (582 - xf) / n, z = [`${xf},${yB - 17}`];
  for (let i = 0; i < n; i++) z.push(`${xf + dx * (i + 0.5)},${yB - 17 + (i % 2 ? 14 : -14)}`);
  z.push(`582,${yB - 17}`);
  line(b, xf, yB - 36, xf, yB, { 'stroke-width': 4 });
  b.append(el('polyline', { points: z.join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 3 }));
  geschw(b, xk + 8, yB - 52, xk + 78, yB - 52, o.v, xk - 6, yB - 66, { 'font-size': 18 });
  txt(b, 628, yB - 92, o.f, { 'font-size': 18, fill: C.L, 'text-anchor': 'end' });
  massV(b, yO, yB, 56, o.h, xO);
  const mx = (xO + xU) / 2, my = (yO + yB) / 2;
  txt(b, mx + 16, my - 10, o.s, { 'font-size': 18, fill: C.L });
  const rr = 54;
  b.append(el('path', { d: `M${xU - rr},${yB} A${rr},${rr} 0 0 1 ${xU - rr * Math.cos(g)},${yB - rr * Math.sin(g)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(b, xU - rr - 8, yB - 8, `${o.al}°`, { 'font-size': 18, 'text-anchor': 'end', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
  return gross(b, 18);
}
