// Bilder zur Probeklausur Passungen (Stoff TopDesign Kap. 6). Eigene Teile. Schraffur nach Normen-Auszug S. 53.
import { C, blatt, el, strichpunkt, txt } from '../../../core/draw/svg';
import { schraffurMuster } from '../ansichten/koerper';
import { massW } from '../bemassung/bilder';
import { nummer } from '../zahnrad-darstellung/bilder';

type S = SVGSVGElement;
const K = 2.4;
const ln = (s: S, x1: number, y1: number, x2: number, y2: number, w = K, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, 1.1, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const pfad = (s: S, d: string, fill: string) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
/** Teilname mit Hinweislinie. */
const name = (s: S, t: string, x: number, y: number, zx: number, zy: number, anker: 'start' | 'end' = 'start') => {
  ln(s, anker === 'start' ? x - 6 : x + 6, y - 6, zx, zy, 1.1);
  s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }));
  txt(s, x, y, t, { 'font-size': 20, 'text-anchor': anker });
};

/** Schieber über seiner Führung, beide mit dem gleichen Nennmass b. */
export function schieberFuehrung(b: number): S {
  const s = blatt(380, 'Schieber und Führung mit gleichem Nennmass');
  const h1 = schraffurMuster(s, 'sf1', { abstand: 9 }), h2 = schraffurMuster(s, 'sf2', { abstand: 9, winkel: -45 });
  pfad(s, 'M170,84 L470,84 L470,116 L400,116 L400,164 L240,164 L240,116 L170,116 Z', h2);
  pfad(s, 'M130,222 L240,222 L240,280 L400,280 L400,222 L510,222 L510,322 L130,322 Z', h1);
  achse(s, 320, 66, 320, 176); achse(s, 320, 208, 320, 336);
  massW(s, 240, 400, 196, String(b), 164);
  massW(s, 240, 400, 362, String(b), 280);
  name(s, 'Schieber', 520, 82, 448, 100); name(s, 'Führung', 540, 268, 480, 290);
  return s;
}

/** Laufrolle in einer Gabel, Achse mit h6. 1: Achse in der Gabel, 2: Achse in der Rolle. */
export function laufrolle(d: number): S {
  const s = blatt(380, 'Laufrolle mit Achse in einer Gabel, Schnitt');
  const h1 = schraffurMuster(s, 'lr1', { abstand: 9 }), h2 = schraffurMuster(s, 'lr2', { abstand: 9, winkel: -45 });
  const cy = 220, r = 24;
  // Gabel (Brücke und zwei Laschen), Bohrungen für die Achse
  pfad(s, `M190,30 L450,30 L450,${cy - r} L400,${cy - r} L400,74 L240,74 L240,${cy - r} L190,${cy - r} Z`, h1);
  for (const x of [190, 400]) pfad(s, `M${x},${cy + r} L${x + 50},${cy + r} L${x + 50},288 L${x},288 Z`, h1);
  // Rolle mit Bohrung
  pfad(s, `M252,100 L388,100 L388,${cy - r} L252,${cy - r} Z`, h2);
  pfad(s, `M252,${cy + r} L388,${cy + r} L388,340 L252,340 Z`, h2);
  // Achse: längs nicht geschnitten, Fasen an beiden Enden
  pfad(s, `M168,${cy - r + 6} L174,${cy - r} L466,${cy - r} L472,${cy - r + 6} L472,${cy + r - 6} L466,${cy + r} L174,${cy + r} L168,${cy + r - 6} Z`, '#fff');
  ln(s, 174, cy - r, 174, cy + r); ln(s, 466, cy - r, 466, cy + r);
  achse(s, 148, cy, 492, cy);
  name(s, 'Gabel', 520, 62, 432, 52); name(s, 'Rolle', 520, 332, 370, 318); name(s, `Achse ⌀${d} h6`, 502, 268, 458, 232);
  nummer(s, 1, 120, 150, 204, cy - r); nummer(s, 2, 120, 330, 268, cy + r);
  return s;
}

/** Anschlagreiter auf einer Leiste, Querschnitt. */
export function reiter(b: number): S {
  const s = blatt(300, 'Anschlagreiter auf einer Leiste, Querschnitt');
  const h1 = schraffurMuster(s, 're1', { abstand: 9 }), h2 = schraffurMuster(s, 're2', { abstand: 9, winkel: -45 });
  pfad(s, 'M240,120 L400,120 L400,228 L240,228 Z', h1);
  pfad(s, 'M180,60 L460,60 L460,186 L400,186 L400,120 L240,120 L240,186 L180,186 Z', h2);
  achse(s, 320, 42, 320, 244);
  massW(s, 240, 400, 274, String(b), 228);
  name(s, 'Reiter', 510, 82, 440, 92); name(s, 'Leiste', 510, 232, 384, 212);
  return s;
}
