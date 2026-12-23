// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Beanspruchung (b25–b29). Eigene Motive.
// Referenzen: Tabellenbuch S. 41 (Sinnbilder), K0179 (Handkurbel auf Welle), K0555 (Ausleger).
import { blatt, C, el, kraft, LB, line, massH, massV, mittellinie, moment, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

const T = { 'font-size': 20 }, FETT = { 'font-size': 20, 'font-weight': 600 };
const ST = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit };
const gelenk = (s: SVGSVGElement, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));

/** Wandausleger: waagrechter Träger und schräge Stange, oben (Zugstange) oder unten (Strebe). */
export function ausleger(oben: boolean) {
  const s = blatt(350, 'Wandausleger mit Beanspruchungen');
  const yT = oben ? 240 : 80, yW = oben ? 60 : 260, x0 = 90, x1 = 470;
  s.append(el('rect', { x: 50, y: 24, width: 30, height: 290, fill: ref(s, 'hat') }));
  line(s, 80, 24, 80, 314, { 'stroke-width': LB.breit });
  s.append(el('rect', { x: x0, y: yT - 9, width: x1 - x0, height: 18, ...ST }));
  line(s, x0, yW, x1, yT, { stroke: C.STAHLRAND, 'stroke-width': 12, 'stroke-linecap': 'round' });
  line(s, x0, yW, x1, yT, { stroke: C.STAHL, 'stroke-width': 8, 'stroke-linecap': 'round' });
  gelenk(s, x0, yT); gelenk(s, x0, yW); gelenk(s, x1, yT);
  kraft(s, x1, yT + 10, x1, yT + 86, 'F', x1 + 14, yT + 74, FETT);
  if (oben) {
    txt(s, 270, 112, 'Stange: Zug', { ...FETT, fill: C.R });
    txt(s, 270, 280, 'Träger: Druck', { ...FETT, fill: C.R, 'text-anchor': 'middle' });
    txt(s, 102, 280, 'Bolzen', { ...T, fill: C.GRAU });
  } else {
    txt(s, 270, 56, 'Träger: Zug', { ...FETT, fill: C.R, 'text-anchor': 'middle' });
    txt(s, 270, 230, 'Strebe: Druck', { ...FETT, fill: C.R });
    txt(s, 102, 56, 'Bolzen', { ...T, fill: C.GRAU });
  }
  return s;
}

/** Handkurbel: links Blick in Achsrichtung, rechts von oben. */
export function kurbel(o: { R: string; e: string; F: string }) {
  const s = blatt(340, 'Handkurbel in zwei Ansichten');
  // Blick in Achsrichtung
  txt(s, 30, 30, 'in Achsrichtung', { ...T, fill: C.GRAU });
  s.append(el('rect', { x: 60, y: 148, width: 196, height: 24, rx: 12, ...ST }));
  s.append(el('circle', { cx: 72, cy: 160, r: 22, ...ST }));
  s.append(el('circle', { cx: 244, cy: 160, r: 14, fill: '#e7ecf2', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mittellinie(s, 40, 160, 104, 160); mittellinie(s, 72, 128, 72, 192);
  kraft(s, 244, 62, 244, 142, o.F, 232, 80, { ...FETT, 'text-anchor': 'end' });
  massH(s, 72, 244, 230, '', 184, 176);
  txt(s, 158, 256, o.R, { ...T, fill: C.L, 'text-anchor': 'middle' });
  moment(s, 72, 160, 42, true);
  txt(s, 72, 104, 'M_t', { ...FETT, fill: C.M, 'text-anchor': 'middle' });
  // von oben
  txt(s, 370, 30, 'von oben', { ...T, fill: C.GRAU });
  for (const x of [360, 412]) s.append(el('rect', { x, y: 70, width: 28, height: 52, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1 }));
  s.append(el('rect', { x: 388, y: 52, width: 24, height: 128, ...ST }));
  s.append(el('rect', { x: 380, y: 180, width: 186, height: 22, ...ST }));
  s.append(el('rect', { x: 538, y: 202, width: 20, height: 84, fill: '#e7ecf2', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mittellinie(s, 400, 40, 400, 214); mittellinie(s, 548, 168, 548, 300);
  s.append(el('circle', { cx: 548, cy: 244, r: 11, fill: '#fff', stroke: C.F, 'stroke-width': 2.5 }));
  line(s, 541, 237, 555, 251, { stroke: C.F, 'stroke-width': 2.5 }); line(s, 555, 237, 541, 251, { stroke: C.F, 'stroke-width': 2.5 });
  txt(s, 572, 251, 'F', { ...FETT, fill: C.F });
  massV(s, 202, 244, 500, '', 538);
  txt(s, 490, 230, o.e, { ...T, fill: C.L, 'text-anchor': 'end' });
  txt(s, 422, 160, 'Welle', { ...T, fill: C.GRAU });
  txt(s, 528, 284, 'Griff', { ...T, fill: C.GRAU, 'text-anchor': 'end' });
  txt(s, 30, 324, 'Kreis mit Kreuz: F zeigt von dir weg, also nach unten.', { 'font-size': 18, fill: C.GRAU });
  return s;
}

/** Messpunkte Spannung über der Zeit, verbunden, mit σ_o, σ_u, σ_a. */
export function verlauf(o: { t: number[]; s: number[]; so: number; su: number }) {
  const s = blatt(340, 'Spannung über der Zeit'), x0 = 110, x1 = 500, y1 = 60, y2 = 270;
  const max = o.so, min = Math.min(0, o.su), X = (t: number) => x0 + (t / o.t[o.t.length - 1]) * (x1 - x0), Y = (v: number) => y2 - ((v - min) / (max - min)) * (y2 - y1);
  line(s, x0, y2 + 20, x0, y1 - 28, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, x0, Y(0), x1 + 40, Y(0), { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  txt(s, 16, 24, 'σ in N/mm²', T);
  txt(s, x1 + 46, Y(0) + 28, 't in ms', { ...T, 'text-anchor': 'middle' });
  const neg = (v: number) => fmt(v, 0).replace('-', '−');
  for (const v of [...new Set([o.so, (o.so + o.su) / 2, o.su])]) {
    if (v !== 0) line(s, x0, Y(v), x1 + 14, Y(v), { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
    txt(s, x0 - 10, Y(v) + 7, neg(v), { ...T, 'text-anchor': 'end', fill: C.GRAU });
  }
  txt(s, x1 + 20, Y(o.so) + 6, 'σ_o', { ...FETT, fill: C.R });
  if (o.su !== 0) txt(s, x1 + 20, Y(o.su) + 6, 'σ_u', { ...FETT, fill: C.R });
  // glatte Kurve durch die Messpunkte (Kosinus)
  const pts: string[] = [], T0 = o.t[4];
  for (let i = 0; i <= 160; i++) { const t = (i / 160) * o.t[o.t.length - 1]; pts.push(`${X(t).toFixed(1)},${Y((o.so + o.su) / 2 - ((o.so - o.su) / 2) * Math.cos((2 * Math.PI * t) / T0)).toFixed(1)}`); }
  s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.R, 'stroke-width': 3 }));
  o.t.forEach((t, i) => s.append(el('circle', { cx: X(t), cy: Y(o.s[i]), r: 5, fill: C.R })));
  // Ausschlagspannung
  const xa = X(o.t[6]), ym = Y((o.so + o.su) / 2);
  line(s, xa, ym, xa, Y(o.so), { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, xa + 8, (ym + Y(o.so)) / 2 + 22, 'σ_a', { ...FETT, fill: C.L, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
  txt(s, X(o.t[4]), 324, `1 Lastwechsel = ${o.t[4]} ms`, { ...T, 'text-anchor': 'end', fill: C.L });
  return s;
}

/** Abgesetzte Welle mit Einstich, Absatz und Passfedernut. Texte = Kerbwirkungszahlen. */
export function kerbWelle(o: { einstich: string; absatz: string; nut: string }) {
  const s = blatt(300, 'Welle mit drei Kerbstellen'), y = 170, r = 34, R = 46;
  s.append(el('path', { d: `M60,${y - r + 4} L64,${y - r} H128 V${y - r + 9} H138 V${y - r} H300 V${y - R} H556 L560,${y - R + 4} V${y + R - 4} L556,${y + R} H300 V${y + r} H138 V${y + r - 9} H128 V${y + r} H64 L60,${y + r - 4} Z`, ...ST }));
  const k = (x: number, h: number) => line(s, x, y - h, x, y + h, { stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  k(64, r); k(128, r); k(138, r); k(300, R); k(556, R);
  // Passfedernut (Schaftfräser): runde Enden, Draufsicht
  s.append(el('rect', { x: 380, y: y - 13, width: 120, height: 26, rx: 13, fill: '#e7ecf2', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mittellinie(s, 44, y, 576, y);
  const zeig = (x: number, y2: number, yt: number, a: string, b: string, anker: string) => {
    line(s, x, y2, x, yt + 34, { stroke: C.R, 'stroke-width': 1.5 });
    s.append(el('circle', { cx: x, cy: y2, r: 4, fill: C.R }));
    txt(s, x, yt, a, { ...T, 'text-anchor': anker }); txt(s, x, yt + 24, b, { ...FETT, fill: C.R, 'text-anchor': anker });
  };
  zeig(133, y - r + 9, 60, 'Einstich', o.einstich, 'middle');
  zeig(300, y - r, 60, 'Absatz', o.absatz, 'middle');
  zeig(440, y - 13, 60, 'Passfedernut', o.nut, 'middle');
  txt(s, 180, 250, '⌀30', { ...T, fill: C.L }); txt(s, 440, 250, '⌀40', { ...T, fill: C.L });
  return s;
}
