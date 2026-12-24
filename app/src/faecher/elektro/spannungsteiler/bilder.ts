// Spannungsteiler: R1 oben, R2 unten (senkrecht), Abgriff U2 rechts, optional Last RL oder Potentiometer.
// Farben wie Reihenschaltung: Gesamtspannung blau, Teilspannung magenta, Strom grün.
import { C, blatt, el, gross, line, ref, txt } from '../../../core/draw/svg';

const D = { 'stroke-width': 1.8 };

function rSenk(s: SVGSVGElement, x: number, y1: number, y2: number, name: string, wert?: string, ntc = false) {
  const ym = (y1 + y2) / 2;
  line(s, x, y1, x, ym - 32, D);
  line(s, x, ym + 32, x, y2, D);
  s.append(el('rect', { x: x - 14, y: ym - 32, width: 28, height: 64, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  if (ntc) { // Heissleiter: schräge Linie mit Fuss, ϑ und gegenläufige Pfeile (Temperatur steigt, Widerstand sinkt)
    s.append(el('path', { d: `M${x - 38},${ym + 40} H${x - 26} L${x + 26},${ym - 40}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
    txt(s, x - 44, ym + 46, 'ϑ', { 'text-anchor': 'end', 'font-weight': 600, 'font-size': 18 });
    line(s, x + 38, ym - 20, x + 38, ym - 46, { ...D, 'marker-end': ref(s, 'D') });
    line(s, x + 50, ym - 46, x + 50, ym - 20, { ...D, 'marker-end': ref(s, 'D') });
  }
  txt(s, x - 22, ym + 5, name, { 'text-anchor': 'end', 'font-weight': 600, 'font-size': 16 });
  if (wert) txt(s, x + 22, ym + 5, wert, { 'font-size': 16 });
}

/**
 * ntc: dieser Widerstand ist ein Heissleiter (Referenz für das Schaltzeichen: K0670, K0655, K1198; Tabellenbuch und Normen-Auszug zeigen keins).
 * U1: Spannung an R1, I: Gesamtstrom in der Zuleitung, pol: + und − an der Quelle (Lösungsbilder).
 * Spannungsteiler. U = Gesamtspannung, R1/R2 Werte, U2 Text, RL: Last parallel zu R2 (Text), poti: Schleifer statt R1/R2 (0..1 von unten).
 */
export function teiler(o: { U?: string; R1?: string; R2?: string; U2?: string; RL?: string; poti?: number; Iq?: string; IL?: string; U1?: string; I?: string; pol?: boolean; ntc?: 'R1' | 'R2' }) {
  const s = blatt(330, o.poti !== undefined ? 'Potentiometer als Spannungsteiler' : 'Spannungsteiler');
  const xQ = 90, xT = 260, xA = o.pol ? 474 : 460, yO = 40, yU = 290, yM = 165;
  // Quelle links
  line(s, xQ, yO, xT, yO, D); line(s, xQ, yU, o.pol ? xA + (o.RL !== undefined ? 60 : 0) : xA + 120, yU, D);
  line(s, xQ, yO, xQ, 135, D); line(s, xQ, 195, xQ, yU, D);
  s.append(el('rect', { x: xQ - 24, y: 135, width: 48, height: 60, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, xQ, 171, 'G', { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
  if (o.U) {
    line(s, xQ - 44, yO + 20, xQ - 44, yU - 20, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    txt(s, xQ - 52, yM, o.U, { fill: C.L, 'font-weight': 600, 'font-size': 16, 'text-anchor': 'middle', transform: `rotate(-90 ${xQ - 52} ${yM})` });
  }
  if (o.pol) {
    txt(s, xQ + 10, 127, '+', { 'font-size': 17, 'font-weight': 600 });
    txt(s, xQ + 10, 213, '−', { 'font-size': 17, 'font-weight': 600 });
  }
  if (o.I) {
    line(s, xQ + 14, yO - 14, xQ + 66, yO - 14, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, xQ + 76, yO - 9, o.I, { fill: C.M, 'font-weight': 600, 'font-size': 16 });
  }
  if (o.poti !== undefined) {
    // ein Widerstand mit Schleifer
    line(s, xT, yO, xT, 70, D); line(s, xT, 260, xT, yU, D);
    s.append(el('rect', { x: xT - 14, y: 70, width: 28, height: 190, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    const yS = 260 - o.poti * 190;
    s.append(el('path', { d: `M${xT + 44},${yS} L${xT + 18},${yS}`, stroke: C.INK, 'stroke-width': 2, 'marker-end': ref(s, 'D') }));
    line(s, xT + 44, yS, xA, yS, D);
    txt(s, xT - 22, 170, 'R', { 'text-anchor': 'end', 'font-weight': 600, 'font-size': 16 });
    s.append(el('circle', { cx: xA, cy: yS, r: 4, fill: C.INK }));
    s.append(el('circle', { cx: xA, cy: yU, r: 4, fill: C.INK }));
    line(s, xA + 24, yS + 8, xA + 24, yU - 8, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, xA + 34, (yS + yU) / 2 + 5, o.U2 ?? 'U2', { fill: C.F, 'font-weight': 600, 'font-size': 16 });
    txt(s, xT + 50, yS - 8, `Schleifer bei ${Math.round(o.poti * 100)} %`, { 'font-size': 16, fill: C.GRAU });
    return s;
  }
  rSenk(s, xT, yO, yM, 'R1', o.R1, o.ntc === 'R1');
  rSenk(s, xT, yM, yU, 'R2', o.R2, o.ntc === 'R2');
  s.append(el('circle', { cx: xT, cy: yM, r: 4, fill: C.INK }));
  line(s, xT, yM, o.RL !== undefined ? xA + 60 : xA, yM, D);
  s.append(el('circle', { cx: xA, cy: yM, r: 4, fill: C.INK }));
  s.append(el('circle', { cx: xA, cy: yU, r: 4, fill: C.INK }));
  if (o.RL !== undefined) rSenk(s, xA + 60, yM, yU, 'RL', o.RL);
  line(s, xA - 24, yM + 10, xA - 24, yU - 10, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
  txt(s, xA - 32, (yM + yU) / 2 + 5, o.U2 ?? 'U2', { fill: C.F, 'font-weight': 600, 'font-size': 16, 'text-anchor': 'end' });
  if (o.pol) s.append(el('circle', { cx: xT, cy: yU, r: 4, fill: C.INK }));
  if (o.U1) {
    line(s, xT + 100, yO + 12, xT + 100, yM - 12, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, xT + 110, (yO + yM) / 2 + 5, o.U1, { fill: C.F, 'font-weight': 600, 'font-size': 16 });
  }
  if (o.Iq) {
    line(s, xT - 64, yM + 40, xT - 64, yM + 88, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, xT - 72, yM + 70, o.Iq, { fill: C.M, 'font-weight': 600, 'font-size': 16, 'text-anchor': 'end' });
  }
  if (o.IL && o.RL !== undefined) {
    line(s, xA + 4, yM - 12, xA + 44, yM - 12, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, xA + 4, yM - 22, o.IL, { fill: C.M, 'font-weight': 600, 'font-size': 16 });
  }
  return o.pol ? gross(s, 17) : s;
}
