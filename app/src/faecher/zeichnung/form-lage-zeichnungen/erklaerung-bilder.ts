// Bausteine für die Bild-Erklärungen «Form und Lage: Zeichnungen».
// Zwei Arten Bilder: das Blatt der Aufgabe mit Markierungen (Masse in mm) und eigene Zonenbilder (640 breit).
import { C, el, ref } from '../../../core/draw/svg';
import { leader, frame } from '../../../core/draw/alt';
import { dazu, type Bild } from '../../../core/schritte';
import { bild, kante, linie, paar, type S } from '../bemassung/erklaerung-bilder';
import { band, dreh, gruen, mittellinie, punkt, winkel90, wo } from '../bezuege/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';

export { band, bild, C, dazu, dreh, el, gruen, kante, linie, mittellinie, paar, punkt, ref, winkel90, wo };
export type { S };
export const GOLD = '#e0b400', ROT = '#d32f2f';

// ---------- Blatt der Aufgabe (mm) ----------
export const blattBild = (n: number): Bild => () => AUFGABEN[n - 1].draw!({ o: [] } as never) as SVGSVGElement;
/** Nur die Zeichnung ohne die Zone darunter, oder nur die Zone. */
export const nurBlatt = (b: Bild): Bild => dazu(b, (s) => { s.lastElementChild!.remove(); });
export const nurZone = (b: Bild): Bild => dazu(b, (s) => { s.querySelector(':scope > g')!.remove(); });
export const inZone = (b: Bild, f: (g: S) => void): Bild => dazu(b, (s) => f(s.lastElementChild as S));
const gelb = { fill: '#ffe24d', 'fill-opacity': 0.75, stroke: GOLD, 'stroke-width': 0.6, style: 'mix-blend-mode:multiply' };
/** Felder eines Rahmens bei (fx, fy) gelb: 0 = Symbol, 1 = Wert, 2, 3, 4 = Bezüge. */
export const rf = (b: Bild, fx: number, fy: number, wert: string, ...n: number[]): Bild => dazu(b, (s) => n.forEach((i) => {
  const vw = Math.max(9, wert.length * 2.3 + 3), x = i === 0 ? fx : i === 1 ? fx + 7 : fx + 7 + vw + (i - 2) * 7;
  s.append(el('rect', { x, y: fy, width: i === 1 ? vw : 7, height: 7, ...gelb }));
}));
export const rm = (b: Bild, x: number, y: number, rx = 6, ry = rx): Bild => dazu(b, (s) => s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: GOLD, 'stroke-width': 1.4 })));
export const lm = (b: Bild, farbe: string, ...l: [number, number, number, number][]): Bild => dazu(b, (s) => l.forEach(([x1, y1, x2, y2]) => s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': 1.8, 'stroke-opacity': 0.8, 'stroke-linecap': 'round' }))));
/** Kreuz oder Haken neben einen Rahmen (mm). */
export const urteil = (b: Bild, ...u: [number, number, boolean][]): Bild => dazu(b, (s) => u.forEach(([x, y, gut]) => s.append(el('path', { d: gut ? `M${x},${y} l2.2,2.6 l4.2,-5.6` : `M${x},${y - 3} l5.6,5.6 M${x + 5.6},${y - 3} l-5.6,5.6`, fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 1.4, 'stroke-linecap': 'round' }))));
/** Rahmen neu eintragen: die ersten n Felder gefüllt, der Rest «?». */
export const eintrag = (b: Bild, fx: number, fy: number, sym: string, wert: string, bez: string, pts: number[][], n: number): Bild => dazu(b, (s) => {
  const g = el('g', {}); s.append(g);
  const f = frame(g, fx, fy, n > 0 ? sym : '', n > 1 ? wert : '?', [n > 2 ? bez : '?'] as never[], {});
  leader(g, [[pts[0][0] > fx ? f.r : f.x, fy + 3.5], ...pts]);
  g.querySelectorAll('text').forEach((t: Element, i: number) => { if (i) t.setAttribute('font-size', '4.55'); else if (!n) t.textContent = '?'; });
});

// ---------- eigene Zonenbilder (640 breit) ----------
/** Welle an Prüfachse A mit Messuhr. Pfeil = Drehen. ohne = Bezugsachse fehlt. */
export const messuhr = (o: { plan?: boolean; ohne?: boolean; gross?: boolean } = {}): Bild => bild(250, 'Messuhr am drehenden Teil', (s) => {
  if (o.plan) { kante(s, 'M130,135 H380 V175 H130 Z'); kante(s, 'M380,80 H430 V230 H380 Z'); }
  else { kante(s, 'M130,115 H330 V195 H130 Z'); kante(s, 'M330,130 H480 V180 H330 Z'); }
  mittellinie(s, 90, 155, 540, 155);
  if (!o.ohne) { linie(s, 90, 155, 540, 155, 4, { stroke: C.M, 'stroke-opacity': 0.7 }); wo(s, 66, 162, 'A', C.M); } else wo(s, 62, 162, '?', ROT);
  dreh(s, 560, 155, 26);
  const [x, y] = o.plan ? [500, 60] : o.gross ? [230, 46] : [410, 60];
  s.append(el('circle', { cx: x, cy: y, r: 30, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 })); linie(s, x, y, x + 13, y - 18, 2.4, { stroke: C.V });
  if (o.plan) { linie(s, x - 30, y + 6, 446, 98, 3); linie(s, 446, 98, 432, 98, 3); } else linie(s, x, y + 30, x, o.gross ? 114 : 129, 4);
});
/** Rundes Teil: Mantel zwischen zwei Zylindern (von der Seite) und zwei Kreisen (von vorn). */
export const mantel = (t: string, nurKreis = false): Bild => bild(250, 'Zone zwischen zwei Zylindern', (s) => {
  const cx = nurKreis ? 250 : 470;
  if (!nurKreis) {
    for (const y of [52, 178]) band(s, 60, y, 250, 20);
    s.append(el('path', { d: 'M60,64 C110,54 160,70 210,60 S280,56 310,66 V188 C270,194 220,182 170,190 S90,184 60,188 Z', fill: 'none', stroke: C.INK, 'stroke-width': 2.6 }));
    mittellinie(s, 40, 125, 330, 125); wo(s, 185, 228, 'von der Seite', C.GRAU, 'middle'); wo(s, cx, 238, 'von vorn', C.GRAU, 'middle');
  }
  s.append(el('circle', { cx, cy: 125, r: 73, fill: 'none', stroke: '#fbd5bd', 'stroke-width': 20 }));
  for (const r of [63, 83]) s.append(el('circle', { cx, cy: 125, r, fill: 'none', stroke: C.V, 'stroke-width': 1.8 }));
  let d = ''; for (let a = 0; a <= 360; a += 6) { const w = (a * Math.PI) / 180, r = 73 + 6 * Math.sin(3 * w) + 2.5 * Math.cos(5 * w); d += `${a ? 'L' : 'M'}${(cx + r * Math.cos(w)).toFixed(1)},${(125 - r * Math.sin(w)).toFixed(1)} `; }
  s.append(el('path', { d: d + 'Z', fill: 'none', stroke: C.INK, 'stroke-width': 2.6 }));
  wo(s, cx, 131, t, C.V, 'middle');
});
/** Dreieck oder Pfeil in Verlängerung der Masslinie = Achse, daneben = Fläche. */
export const lageRegel = (pfeil = false): Bild => {
  const z = (achse: boolean) => (s: S) => {
    kante(s, 'M70,50 H250 V110 H70 Z'); mittellinie(s, 50, 80, 270, 80);
    const x = achse ? 110 : 190;
    linie(s, 110, 50, 110, 110, 1.4, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    if (pfeil) linie(s, x, 8, x, 48, 2.6, { 'marker-end': ref(s, 'D') });
    else { s.append(el('polygon', { points: `${x - 9},110 ${x + 9},110 ${x},126`, fill: C.INK })); linie(s, x, 126, x, 138, 1.6); s.append(el('rect', { x: x - 12, y: 138, width: 24, height: 24, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 })); wo(s, x, 156, 'A', C.INK, 'middle'); }
    if (achse) linie(s, 56, 80, 264, 80, 5, { stroke: C.M, 'stroke-opacity': 0.75 }); else linie(s, 74, pfeil ? 50 : 110, 246, pfeil ? 50 : 110, 5, { stroke: C.M, 'stroke-opacity': 0.75 });
  };
  return paar({ t: 'am Mass: Achse', gut: true, z: z(true) }, { t: 'daneben: Fläche', gut: true, z: z(false) }, 172);
};
/** Eine Fläche mit Wellen zwischen zwei Ebenen, für sich allein. */
export const eben = (t: string): Bild => bild(170, 'Ebenheit', (s) => { band(s, 90, 60, 400, 26); s.append(el('path', { d: 'M90,74 C150,58 210,88 280,70 S420,62 490,78 V140 H90 Z', fill: '#eef2f7', 'fill-opacity': 0.55, stroke: C.INK, 'stroke-width': 2.6 })); wo(s, 506, 80, t); });
/** Bohrungsachse von oben: Zone zwischen zwei Ebenen oder Zylinder. */
export const zoneForm = (t: string): Bild => paar(
  { t: 'ohne ⌀: zwei Ebenen', gut: false, z: (s) => { band(s, 20, 62, 260, 36); mittellinie(s, 20, 80, 280, 80); punkt(s, 236, 74, ROT, 6); wo(s, 150, 134, 'quer frei', ROT, 'middle'); } },
  { t: 'mit ⌀: Zylinder', gut: true, z: (s) => { s.append(el('circle', { cx: 150, cy: 80, r: 38, fill: '#fbd5bd', stroke: C.V, 'stroke-width': 2 })); mittellinie(s, 90, 80, 210, 80); mittellinie(s, 150, 24, 150, 136); punkt(s, 164, 68, C.R, 6); wo(s, 200, 58, t); } }, 150);
/** Winkelstück oder Zapfen mit Zone rechtwinklig zu A. */
export const senkrecht = (art: 'flaeche' | 'achse', t: string): Bild => bild(300, 'Zone rechtwinklig zu A', (s) => {
  if (art === 'flaeche') { band(s, 226, 30, 24, 180); s.append(el('path', { d: 'M150,30 H230 L246,200 H480 V250 H150 Z', fill: '#eef2f7', 'fill-opacity': 0.6, stroke: C.INK, 'stroke-width': 2.6 })); wo(s, 262, 60, t); winkel90(s, 250, 250, 1, -1); linie(s, 250, 30, 250, 250, 1.4, { stroke: C.V, 'stroke-dasharray': '6 5' }); }
  else { s.append(el('path', { d: 'M150,190 H480 V250 H150 Z M262,190 L272,40 H362 L352,190', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 })); band(s, 296, 24, 34, 180); linie(s, 305, 212, 325, 20, 3.4, { stroke: C.R, 'stroke-dasharray': '24 4 3 4' }); wo(s, 384, 60, t); winkel90(s, 330, 250, 1, -1); linie(s, 330, 200, 330, 250, 1.4, { stroke: C.V, 'stroke-dasharray': '6 5' }); }
  gruen(s, 154, 250, 476, 250); wo(s, 496, 256, 'A', C.M);
});
