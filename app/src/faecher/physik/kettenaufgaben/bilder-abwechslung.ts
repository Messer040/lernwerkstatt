// Bilder zu «Abwechslung Runde 2», Kapitel Kettenaufgaben (ke16–ke19). Eigene Motive.
// Referenzen Bildkatalog: K0505/K0506 (Keil), TB S. 253 (Passfeder, über maschinen/welle-nabe/bilder), TB S. 35 (Räderwinde).
import { C, LB, blatt, boden, bolzen, el, kiste, kraft, line, massH, massV, mittellinie, ref, scheibe, seil, stab, txt, zahnrad } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

const rad = (a: number) => (a * Math.PI) / 180;
const T = { 'font-size': 20 };
const HALO = { 'font-size': 20, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };

/** Druckluftzylinder schiebt einen Keil unter einen Spannbolzen (Schnitt durch Zylinder und Führung). */
export function keilSpanner(al: number, o: { F: string; FS: string; FN: string }) {
  const s = blatt(430, 'Keilspanner mit Druckluftzylinder');
  const yB = 330, t = Math.tan(rad(al)), hat = { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit };
  boden(s, 270, yB, 340, 16);
  // Keil: rechts dünn, Spitze zeigt nach rechts
  const xl = 300, xr = 570, hl = 34 + 270 * t, y = (x: number) => yB - 34 - (xr - x) * t;
  s.append(el('polygon', { points: `${xl},${yB} ${xr},${yB} ${xr},${yB - 34} ${xl},${yB - hl}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  // Spannbolzen mit schräger Unterseite in geschnittener Führung
  const b0 = 420, b1 = 476, yo = 96;
  s.append(el('rect', { x: b0 - 52, y: 132, width: 52, height: 64, ...hat })); s.append(el('rect', { x: b1, y: 132, width: 52, height: 64, ...hat }));
  s.append(el('polygon', { points: `${b0},${yo} ${b1},${yo} ${b1},${y(b1)} ${b0},${y(b0)}`, fill: '#cfe0f3', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mittellinie(s, 448, yo - 60, 448, yB - 10);
  // Zylinder mit Kolben und Stange, Achse auf halber Höhe des Keilrückens
  const yc = yB - hl / 2, R = 34;
  s.append(el('rect', { x: 60, y: yc - R - 8, width: 170, height: 2 * R + 16, ...hat }));
  s.append(el('rect', { x: 68, y: yc - R, width: 154, height: 2 * R, fill: '#e8f2fb', stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: 222, y: yc - 8, width: 8, height: 16, fill: '#fff', stroke: C.INK }));
  s.append(el('rect', { x: 130, y: yc - R, width: 18, height: 2 * R, fill: C.GESTELL, stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: 148, y: yc - 8, width: xl - 148, height: 16, fill: C.GESTELL, stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, 46, yc, xl + 16, yc);
  txt(s, 99, yc - 10, 'p_e', { ...T, 'text-anchor': 'middle' });
  txt(s, 145, yc + R + 34, 'Zylinder', { ...T, 'text-anchor': 'middle' });
  kraft(s, 236, yc - 26, 296, yc - 26, o.F, 262, yc - 38, { ...T, 'text-anchor': 'middle' });
  kraft(s, 448, yo - 2, 448, yo - 66, o.FS, 462, yo - 44, T);
  // F_N auf den Keil, rechtwinklig zur Keilfläche nach unten links
  const px = 448, py = y(448), n = [-Math.sin(rad(al)), Math.cos(rad(al))];
  kraft(s, px - n[0] * 2, py - n[1] * 2, px + n[0] * 62, py + n[1] * 62, '', 0, 0);
  txt(s, px + 14, py + 48, o.FN, { ...HALO, fill: C.F, 'font-weight': 600 });
  txt(s, 582, yB - 62, `α = ${al}°`, { ...T, 'text-anchor': 'middle' });
  txt(s, 440, 384, 'Auflage unter dem Keil', { ...T, 'text-anchor': 'middle' });
  return s;
}

/** Handwinde mit Kurbel, Ritzel, Rad und Trommel, Vorderansicht (ke18). */
export function handwinde(o: { lK: string; dT: string; i: string; FH: string; FG: string }) {
  const s = blatt(430, 'Handwinde auf dem Prüfstand');
  const cx = 430, cy = 160, R = 100, rp = 26, rT = 50, px = cx - R - rp, L = 170;
  zahnrad(s, cx, cy, R, 60, { h: 5, nabe: false, lueckeAn: Math.PI });
  scheibe(s, cx, cy, rT, { fill: C.HOLZ });
  zahnrad(s, px, cy, rp, 16, { h: 5, nabe: false, fill: '#cfe0f3', zahnAn: 0 });
  stab(s, px - L, cy, px, cy, 12);
  bolzen(s, px, cy); bolzen(s, cx, cy);
  s.append(el('circle', { cx: px - L, cy, r: 10, fill: '#444' }));
  kraft(s, px - L, cy + 90, px - L, cy + 14, o.FH, px - L + 12, cy + 76, T);
  massH(s, px - L, px, cy - 56, o.lK, cy - 12, cy - 32);
  seil(s, cx + rT, cy, cx + rT, cy + 130);
  kiste(s, cx + rT - 32, cy + 130, 64, 40);
  kraft(s, cx + rT, cy + 150, cx + rT, cy + 226, o.FG, cx + rT + 14, cy + 220, T);
  massV(s, cy - rT, cy + rT, 580, o.dT, cx);
  txt(s, 200, cy + 130, o.i, T);
  return s;
}

/** Federkennlinie mit Vorspannung (ke19). s1 = Federweg beim Ablesen. */
export function federlinie(p: { F0: number; R: number; s1?: number }) {
  const F = (x: number) => p.F0 + p.R * x;
  return D.linien({
    x: { max: 40, schritt: 10, zeichen: 's', einheit: 'mm', teil: 2 },
    y: { max: F(40) > 200 ? 300 : 200, schritt: 50, zeichen: 'F_Feder', einheit: 'N', teil: 5 },
    kurven: [{ f: F, farbe: C.F }],
    punkte: p.s1 ? [{ x: p.s1, y: F(p.s1), ablesen: true, t: 'Pedal gedrückt', lage: 'ol' }] : [],
    titel: 'Kennlinie der Rückholfeder',
  });
}

/** Pedal als freigemachter Hebel (Lösungsbild ke19): Drehpunkt oben, Zugstange, Feder, Fuss unten. */
export function pedal(p: { l1: number; l2: number; l3: number }) {
  const s = blatt(430, 'Bremspedal als Hebel');
  const x = 340, y0 = 60, k = 310 / p.l1, y = (l: number) => y0 + l * k;
  boden(s, x - 40, 18, 80, 14);
  s.append(el('polygon', { points: `${x},${y0} ${x - 20},32 ${x + 20},32`, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit }));
  stab(s, x, y0, x, y(p.l1), 12);
  [0, p.l3, p.l2].forEach((l) => bolzen(s, x, y(l)));
  txt(s, x + 24, y0 + 4, 'D', { ...T, 'font-weight': 700 });
  // Fuss drückt nach links, Zugstange und Feder ziehen nach rechts zurück
  kraft(s, x + 110, y(p.l1) - 8, x + 9, y(p.l1) - 8, 'F Fuss', x + 116, y(p.l1), T);
  kraft(s, x + 8, y(p.l3), x + 150, y(p.l3), 'F Zugstange', x + 162, y(p.l3) + 7, T);
  kraft(s, x + 8, y(p.l2), x + 76, y(p.l2), 'F Feder', x + 88, y(p.l2) + 7, T);
  massV(s, y0, y(p.l3), x - 60, `l_3 = ${p.l3}`, x - 8);
  massV(s, y0, y(p.l2), x - 130, `l_2 = ${p.l2}`, x - 8);
  massV(s, y0, y(p.l1), x - 200, `l_1 = ${p.l1}`, x - 8);
  line(s, x, y0, x - 8, y0);
  return s;
}
