// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Führungen (fu34–fu38). Eigene Motive.
// Schwalbenschwanz: Form wie in bilder.ts (fuehrungQuer), hier mit Massen. Längen blau.
import { C, blatt, el, line, massH, massV, txt } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

type S = SVGSVGElement;
const M = { 'text-anchor': 'middle' } as const, T = { 'font-size': 20 } as const;

/** Führungsbahn mit Schwalbenschwanz im Querschnitt (Schraffur), Schlitten nur als Umriss angedeutet. */
export function schwalbe(o: { bo: string; bu: string; h: string }): S {
  const s = blatt(380, 'Schwalbenschwanzführung mit Massen'), H = `url(#${s.getAttribute('data-mid')}hat)`, x1 = 170, x2 = 470, yo = 130, yu = 230, e = 100 / Math.tan(Math.PI / 3);
  s.append(el('path', { d: `M${x1 + e - 6},${yu - 4} L80,${yu - 4} L80,82 L560,82 L560,${yu - 4} L${x2 - e + 6},${yu - 4}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.8, 'stroke-dasharray': '9 6' }));
  s.append(el('polygon', { points: `${x1},${yo} ${x2},${yo} ${x2 - e},${yu} 560,${yu} 560,300 80,300 80,${yu} ${x1 + e},${yu}`, fill: H, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  massH(s, x1, x2, 48, o.bo, yo, yo); massH(s, x1 + e, x2 - e, 346, o.bu, yu, yu); massV(s, yo, yu, 606, o.h, x2);
  s.append(el('path', { d: `M${x2 - e + 46},${yu} A46,46 0 0 0 ${x2 - e + 23},${yu - 40}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 })); txt(s, x2 - e + 56, yu - 18, '60°', T);
  txt(s, 320, 114, 'Schlitten (gestrichelt)', { ...T, ...M, fill: C.GRAU }); txt(s, 320, 276, 'Führungsbahn', { ...T, ...M, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  s.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', '20'));
  return s;
}

const teilung = (max: number) => { const k = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find((q) => max / q <= 6) ?? 1000; return { schritt: k, max: Math.ceil(max / k) * k }; };
/** Reibkraft über der Geschwindigkeit: Gleitführung und Wälzführung. */
export function reibkurve(v: number[], G: number[], K: number[]): S {
  return D.linien({ titel: 'Reibkraft über der Geschwindigkeit', x: { max: v[v.length - 1], schritt: 200, zeichen: 'v', einheit: 'mm/min' }, y: { ...teilung(G[0] * 1.1), zeichen: 'F_R', einheit: 'N' },
    kurven: [{ pts: v.map((x, i) => [x, G[i]] as [number, number]), marken: true, farbe: C.F, name: 'Gleitführung' }, { pts: v.map((x, i) => [x, K[i]] as [number, number]), marken: true, farbe: C.L, name: 'Wälzführung' }] });
}

/** Verschiebekräfte als Säulen. */
export function kraftSaeulen(t: string[], F: number[], w: string[]): S {
  const y = teilung(Math.max(...F) * 1.15);
  return D.saeulen({ s: F.map((v, i) => ({ t: t[i], v, w: w[i], farbe: i === 2 ? '#cfe8d6' : '#f3cfe0' })), y: { ...y, zeichen: 'F', einheit: 'N' }, titel: 'Kraft zum Verschieben', h: 360 });
}
/** Erreichte Punkte der drei Führungen. */
export function punkteSaeulen(t: string[], P: number[]): S {
  const y = teilung(Math.max(...P) * 1.15), m = Math.max(...P);
  return D.saeulen({ s: P.map((v, i) => ({ t: t[i], v, w: String(v), farbe: v === m ? '#cfe8d6' : '#dbe4ee' })), y: { ...y, zeichen: 'Punkte', einheit: '' }, titel: 'Gewichtete Punkte', h: 360 });
}

/** Weg der Mutter pro Umdrehung: Spindel als Abwicklung, Impulse als Teilung. */
export function steigung(o: { P: string; s: string }): S {
  const s = blatt(320, 'Spindel mit Steigung und Weg der Mutter'), cy = 150, x0 = 60, p = 52;
  s.append(el('rect', { x: x0, y: cy - 34, width: 520, height: 68, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  // Rechtsgewinde: sichtbare Gänge laufen von links oben nach rechts unten
  for (let i = 0; i < 10; i++) line(s, x0 + i * p + 6, cy - 34, x0 + i * p + 6 + p / 2, cy + 34, { stroke: C.STAHLRAND, 'stroke-width': 5 });
  line(s, x0 - 16, cy, x0 + 536, cy, { stroke: C.GRAU, 'stroke-dasharray': '16 4 3 4' });
  const kasten = (x: number, f: string, d: string) => s.append(el('rect', { x, y: cy - 62, width: 104, height: 124, fill: f, 'fill-opacity': 0.9, stroke: C.INK, 'stroke-width': 1.8, 'stroke-dasharray': d }));
  kasten(92, '#c8d3df', '0'); kasten(404, 'none', '8 5'); txt(s, 144, cy + 7, 'Mutter', { ...T, ...M });
  massH(s, 92, 404, 50, o.s, cy - 62, cy - 62); const g = x0 + 5 * p + 6 + p / 2; massH(s, g - p, g, 262, '', cy + 34, cy + 34); txt(s, g - p / 2, 292, o.P, { ...T, ...M, fill: C.L });
  s.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', '20'));
  return s;
}
