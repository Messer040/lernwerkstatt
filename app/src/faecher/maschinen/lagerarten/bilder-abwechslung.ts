// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Lager (la94–la97). Eigene Motive.
// Referenz: Tabellenbuch, Tabelle Rillenkugellager, Einbaumasse nach DIN 5418 (h an Wellenbund und Gehäuseschulter); K0052.
import { C, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import * as D from '../../mathe/diagramme/bilder';
import { anordnung } from './bilder';

type S = SVGSVGElement;
const RAND = C.STAHLRAND;

/** Lagerstelle im Schnitt mit Lagermassen d, D, B, Wellenbund ⌀d_B und Gehäuseschulter ⌀D_S. */
export function lagerMasse(o: { d: string; D: string; B: string; bund: string; schulter: string }): S {
  const s = blatt(400, 'Lagerstelle mit Einbaumassen'), Y0 = 205;
  const H = ref(s, 'hat'), id = `${s.getAttribute('data-mid')}hat2`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
    el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  const H2 = `url(#${id})`;
  const rW = 62, rB = 80, rS = 110, rA = 128, rG = 158, X1 = 250, X2 = 330, XB = 450, XG = 400, XL = 205;
  // Kante der Gehäuseschulter im Restspalt, hinter der Welle
  line(s, XG, Y0 - rS, XG, Y0 + rS, { stroke: RAND, 'stroke-width': 2 });
  // Welle in der Ansicht: Umriss und Volllinie am Absatz
  s.append(el('polygon', { points: `${XL},${Y0 - rW} ${X2},${Y0 - rW} ${X2},${Y0 - rB} ${XB},${Y0 - rB} ${XB},${Y0 + rB} ${X2},${Y0 + rB} ${X2},${Y0 + rW} ${XL},${Y0 + rW}`, fill: C.STAHL, stroke: RAND, 'stroke-width': 2 }));
  line(s, X2, Y0 - rB, X2, Y0 + rB, { stroke: RAND, 'stroke-width': 2 });
  for (const q of [-1, 1]) {
    const Y = (r: number) => Y0 + q * r;
    const ring = (ra: number, rb: number) => s.append(el('rect', { x: X1, y: Math.min(Y(ra), Y(rb)), width: X2 - X1, height: Math.abs(rb - ra), fill: H2, stroke: RAND, 'stroke-width': 1.4 }));
    s.append(el('polygon', { points: [[X1, rG], [XG, rG], [XG, rS], [X2, rS], [X2, rA], [X1, rA]].map(([x, r]) => `${x},${Y(r)}`).join(' '), fill: H, stroke: RAND, 'stroke-width': 1.4 }));
    ring(rW, 84); ring(106, rA);
    s.append(el('circle', { cx: (X1 + X2) / 2, cy: Y(95), r: 17, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.6 }));
  }
  mittellinie(s, XL - 14, Y0, XB + 14, Y0);
  massV(s, Y0 - rW, Y0 + rW, 170, o.d, XL); massV(s, Y0 - rA, Y0 + rA, 120, o.D, X1);
  massV(s, Y0 - rB, Y0 + rB, 500, o.bund, XB); massV(s, Y0 - rS, Y0 + rS, 560, o.schulter, XG);
  massH(s, X1, X2, 26, o.B, Y0 - rG);
  s.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', '19'));
  return s;
}

/** Lebensdauer von drei Lagern als Säulen, verlangte Lebensdauer als Linie. */
export function lebensdauerSaeulen(namen: string[], L: number[], soll: number): S {
  const roh = Math.max(...L, soll) * 1.12 / 1000, schritt = [1, 2, 5, 10, 20, 50].find((k) => roh / k <= 6) ?? 100;
  const max = Math.ceil(roh / schritt) * schritt;
  const s = D.saeulen({ s: namen.map((t, i) => ({ t, v: L[i] / 1000, w: L[i] >= soll ? 'reicht' : 'zu wenig', farbe: L[i] >= soll ? '#cfe8d6' : '#f9d3e0' })), y: { max, schritt, zeichen: 'Lebensdauer', einheit: '1000 h' }, titel: 'Lebensdauer im Vergleich', h: 380 });
  const y = 284 - (soll / 1000 / max) * (284 - 58);
  line(s, 96, y, 620, y, { stroke: C.R, 'stroke-width': 3, 'stroke-dasharray': '10 6' });
  // Beschriftung der Säulen über die Linie legen, mit hellem Rand
  s.querySelectorAll('text').forEach((t) => { if (/^(reicht|zu wenig)$/.test(t.textContent ?? '')) { for (const [k, v] of [['stroke', '#fff'], ['stroke-width', '6'], ['paint-order', 'stroke']]) t.setAttribute(k, v); s.append(t); } });
  txt(s, 620, 28, `verlangt: ${fmt(soll, 0)} h (Linie)`, { 'text-anchor': 'end', 'font-size': 19, fill: C.R });
  return s;
}

/** O- oder X-Anordnung mit Lagerabstand L, Versatz a und Stützbasis H. Innere Masskette unten, Gesamtmass darunter. */
export function stuetzbasis(art: 'O' | 'X', o: { L: string; a: string; H: string }): S {
  const s = anordnung(art, { frage: true }), CY = 150, m = [190, 450], p = [...s.querySelectorAll('circle')].slice(-2);
  while (p[1].nextSibling) p[1].nextSibling.remove(); // Mass H neu setzen, zusammen mit L und a
  s.setAttribute('viewBox', '0 0 640 340'); s.setAttribute('data-blatt', '640 340');
  const t = p.map((c) => +c.getAttribute('cx')!).sort((a, b) => a - b), O = art === 'O', T = { 'font-size': 20, fill: C.L } as const, M = { ...T, 'text-anchor': 'middle' } as const;
  const innen = O ? m : t, aussen = O ? t : m;
  for (const x of m) mittellinie(s, x, 22, x, CY + 8);
  massH(s, aussen[0], innen[0], 206, '', CY, CY); massH(s, innen[0], innen[1], 206, '', CY, CY); massH(s, innen[1], aussen[1], 206, '', CY, CY);
  massH(s, aussen[0], aussen[1], 260, '', CY, CY);
  txt(s, aussen[0] - 10, 212, o.a, { ...T, 'text-anchor': 'end' }); txt(s, aussen[1] + 10, 212, o.a, T);
  txt(s, 320, 196, O ? o.L : o.H, M); txt(s, 320, 250, O ? o.H : o.L, M);
  txt(s, 320, 312, `${art}-Anordnung: H = L ${O ? '+' : '−'} 2 · a`, { 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 600 });
  return s;
}
