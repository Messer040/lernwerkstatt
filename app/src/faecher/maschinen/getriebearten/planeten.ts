// Planetengetriebe (Stirnansicht) und Differentialgetriebe (Schnitt), eigene vereinfachte Zeichnungen.
// Farben: fest = grau, angetrieben = grün, Drehsinn-Pfeile orange (Geschwindigkeit).
import { C, blatt, el, txt, zahnrad, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
export type Teil = 'sonne' | 'hohlrad' | 'steg';
export const TEIL_NAME: Record<Teil, string> = { sonne: 'Sonnenrad', hohlrad: 'Hohlrad', steg: 'Steg (Planetenträger)' };

const FEST = '#b9bec6', FEST_R = '#59636e';
const AN = '#9fd88f', AN_R = '#2f7d25';
const FREI = '#ffffff';
const fuell = (t: Teil, fest: Teil | null, an: Teil[]) => (t === fest ? FEST : an.includes(t) ? AN : FREI);

/** Bogenpfeil um (cx, cy). dir = 1 im Uhrzeigersinn, −1 dagegen. */
function bogen(s: S, cx: number, cy: number, r: number, start: number, dir: 1 | -1, spanne = 70) {
  const rad = (g: number) => (g * Math.PI) / 180;
  const a0 = rad(start), a1 = rad(start + dir * spanne);
  const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  s.append(el('path', { d: `M${x0},${y0} A${r},${r} 0 0 ${dir > 0 ? 1 : 0} ${x1},${y1}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5 }));
  // Pfeilspitze tangential
  const t = a1 + (dir * Math.PI) / 2, n = a1;
  const px = x1 + 10 * Math.cos(t), py = y1 + 10 * Math.sin(t);
  s.append(el('polygon', { points: `${px},${py} ${x1 + 6 * Math.cos(n)},${y1 + 6 * Math.sin(n)} ${x1 - 6 * Math.cos(n)},${y1 - 6 * Math.sin(n)}`, fill: C.V }));
}

/**
 * Planetengetriebe von vorne. fest = festgehaltenes Teil (oder null), an = angetriebene Teile.
 * dreh: Drehsinn-Pfeile je Teil (1 = Uhrzeiger, −1 = dagegen, 0 = keiner). nummern: Teile mit 1–4 beschriften.
 */
export function planet(o: { fest?: Teil | null; an?: Teil[]; dreh?: Partial<Record<Teil | 'planet', 1 | -1 | 0>>; nummern?: boolean; legende?: boolean; titel?: string } = {}): S {
  const s = blatt(380, o.titel ?? 'Planetengetriebe');
  const fest = o.fest ?? null, an = o.an ?? [];
  const cx = 320, cy = 190, RS = 48, RP = 36, RH = RS + 2 * RP; // Teilkreise
  // Hohlrad: Ring mit Innenzähnen
  s.append(el('circle', { cx, cy, r: RH + 30, fill: fuell('hohlrad', fest, an), stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  // Gleicher Modul für alle Räder: z_S = 24, z_P = 18, z_H = z_S + 2 · z_P = 60 (Teilkreise 48 : 36 : 120).
  // Zahnhöhe wie Formeltabelle: h_a = m, h_f = 1,25 · m. Hohlrad: Zähne zeigen nach innen, Zahn gegenüber Planetenlücke.
  const ZH = 60, tH = (2 * Math.PI) / ZH, hH = 6, haH = hH / 2.25, hfH = (1.25 * hH) / 2.25;
  s.append(el('circle', { cx, cy, r: RH + hfH, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1 }));
  for (let i = 0; i < ZH; i++) {
    const a = -Math.PI / 2 + i * tH;
    const p = (rr: number, w: number) => `${(cx + rr * Math.cos(a + w)).toFixed(1)},${(cy + rr * Math.sin(a + w)).toFixed(1)}`;
    s.append(el('polygon', { points: `${p(RH + hfH, -0.34 * tH)} ${p(RH - haH, -0.16 * tH)} ${p(RH - haH, 0.16 * tH)} ${p(RH + hfH, 0.34 * tH)}`, fill: fuell('hohlrad', fest, an), stroke: C.STAHLRAND, 'stroke-width': 0.8 }));
  }
  s.append(el('circle', { cx, cy, r: RH, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 0.6, 'stroke-dasharray': strichpunkt(2 * Math.PI * RH, { zu: true, d: 0.6 }) }));
  // Steg: Ring hinter den Planeten
  s.append(el('circle', { cx, cy, r: RS + RP, fill: 'none', stroke: fuell('steg', fest, an) === FREI ? '#c9d3df' : fuell('steg', fest, an), 'stroke-width': 26 }));
  s.append(el('circle', { cx, cy, r: RS + RP, fill: 'none', stroke: FEST_R, 'stroke-width': 0.8, 'stroke-dasharray': '6 4' }));
  // Planeten
  const PW = [-90, 30, 150];
  PW.forEach((w) => {
    const a = (w * Math.PI) / 180;
    zahnrad(s, cx + (RS + RP) * Math.cos(a), cy + (RS + RP) * Math.sin(a), RP, 18, { fill: FREI, nabe: false, lueckeAn: a + Math.PI });
    s.append(el('circle', { cx: cx + (RS + RP) * Math.cos(a), cy: cy + (RS + RP) * Math.sin(a), r: 6, fill: '#fff', stroke: C.INK }));
  });
  // Sonnenrad
  zahnrad(s, cx, cy, RS, 24, { fill: fuell('sonne', fest, an), nabe: false, zahnAn: -Math.PI / 2 });
  s.append(el('circle', { cx, cy, r: 16, fill: '#fff', stroke: C.INK }));
  // Drehsinn
  const d = o.dreh ?? {};
  if (d.sonne) bogen(s, cx, cy, 28, -150, d.sonne);
  if (d.hohlrad) bogen(s, cx, cy, RH + 18, -150, d.hohlrad, 60);
  if (d.steg) bogen(s, cx, cy, RS + RP, 140, d.steg, 60);
  if (d.planet) bogen(s, cx, cy - RS - RP, 22, -160, d.planet, 120);
  if (o.nummern) {
    const nr = (n: string, x: number, y: number, zx: number, zy: number) => {
      s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.INK, 'stroke-width': 1.2 }));
      s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }));
      s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
      txt(s, x, y + 6, n, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
    };
    nr('1', 120, 190, cx - 30, cy + 10);
    nr('2', 120, 70, cx - 20, cy - RS - RP - 20);
    nr('3', 540, 60, cx + 120, cy - 80);
    nr('4', 540, 330, cx + 22, cy + 81);
  }
  if (o.legende !== false) {
    const leg = (y: number, f: string, r: string, t: string) => {
      s.append(el('rect', { x: 14, y: y - 12, width: 16, height: 16, fill: f, stroke: r }));
      txt(s, 36, y + 1, t, { 'font-size': 18, fill: C.GRAU });
    };
    leg(330, FEST, FEST_R, 'fest');
    leg(352, AN, AN_R, 'angetrieben');
    txt(s, 626, 366, 'orange: Drehsinn', { 'font-size': 18, fill: C.V, 'text-anchor': 'end' });
  }
  return s;
}

/** Differentialgetriebe im Schnitt (vereinfacht). kurve: Abtrieb 1 (oben) dreht schneller als Abtrieb 2. */
export function differential(o: { titel?: string; namen?: boolean } = {}): S {
  const s = blatt(380, o.titel ?? 'Differentialgetriebe');
  const cx = 360, cy = 180;
  const poly = (pts: number[][], fill: string, stroke = C.STAHLRAND) =>
    s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke, 'stroke-width': 1.4 }));
  const rect = (x: number, y: number, w: number, h: number, fill: string) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.STAHLRAND, 'stroke-width': 1.3 }));
  // Antriebswelle mit Antriebskegelrad
  rect(60, cy - 13, 150, 26, '#cfd6de');
  poly([[200, cy - 52], [232, cy - 30], [232, cy + 30], [200, cy + 52]], C.STAHL);
  // Tellerrad (am Käfig), Schnitt unten
  poly([[236, cy + 30], [266, cy + 56], [500, cy + 56], [530, cy + 30], [530, cy + 70], [236, cy + 70]], '#d6e6f7');
  // Käfig (Gehäuse des Differentials)
  s.append(el('rect', { x: 268, y: cy - 82, width: 184, height: 138, rx: 10, fill: 'none', stroke: '#8a6d3b', 'stroke-width': 9 }));
  // Bolzen der Ausgleichsräder
  rect(262, cy - 8, 196, 16, '#e4d4a8');
  // Ausgleichsräder (Planeten) links und rechts
  poly([[290, cy - 38], [320, cy - 22], [320, cy + 22], [290, cy + 38]], FREI);
  poly([[430, cy - 38], [400, cy - 22], [400, cy + 22], [430, cy + 38]], FREI);
  // Achswellenräder oben und unten mit Abtriebswellen
  poly([[cx - 38, cy - 64], [cx + 38, cy - 64], [cx + 22, cy - 30], [cx - 22, cy - 30]], C.STAHL);
  poly([[cx - 38, cy + 46], [cx + 38, cy + 46], [cx + 22, cy + 14], [cx - 22, cy + 14]], C.STAHL);
  rect(cx - 13, 20, 26, cy - 84 - 20 + 20, '#cfd6de');
  rect(cx - 13, cy + 46, 26, 360 - cy - 46, '#cfd6de');
  s.append(el('line', { x1: cx, y1: 14, x2: cx, y2: 370, stroke: C.GRAU, 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(356) }));
  s.append(el('line', { x1: 40, y1: cy, x2: 480, y2: cy, stroke: C.GRAU, 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(440) }));
  // Drehpfeile
  bogen(s, 120, cy, 26, -140, 1, 120);
  txt(s, 150, cy - 40, 'n₁', { 'font-size': 17.5, 'font-style': 'italic' });
  txt(s, cx - 44, 56, 'n₂', { 'font-size': 17.5, 'font-style': 'italic' });
  txt(s, cx - 44, 334, 'n₃', { 'font-size': 17.5, 'font-style': 'italic' });
  if (o.namen !== false) {
    const line2 = (x1: number, y1: number, x2: number, y2: number) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1 }));
    const lab = (x: number, y: number, t: string, zx: number, zy: number, a: 'start' | 'end' = 'start') => {
      s.append(el('line', { x1: a === 'start' ? x - 4 : x + 4, y1: y - 4, x2: zx, y2: zy, stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x, y, t, { 'font-size': 17.5, 'text-anchor': a });
    };
    line2(84, 128, 104, cy - 14); // Hinweislinie unter dem Wort beginnen, nicht quer durch
    txt(s, 30, 120, 'Antrieb', { 'font-size': 17.5 });
    lab(420, 40, 'Abtrieb 1 (Rad links)', cx + 13, 50);
    lab(420, 350, 'Abtrieb 2 (Rad rechts)', cx + 13, 330);
    lab(492, 120, 'Käfig mit', 452, cy - 60);
    txt(s, 492, 138, 'Ausgleichsrädern', { 'font-size': 17.5 });
    lab(150, 300, 'Tellerrad', 300, cy + 62, 'end');
    lab(150, 250, 'Antriebskegelrad', 216, cy + 40, 'end');
  }
  return s;
}
