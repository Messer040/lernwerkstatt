// Bilder für «Gruppenzeichnung und Stückliste» (umgezogen aus zeichnung/ Kap. 12, 03.12.2026). Eigene Zeichnungen.
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { massS, massW } from '../bemassung/bilder';

type S = SVGSVGElement;
const KANTE = 2.6, FUELL = '#eef2f7';
const rect = (s: S, x: number, y: number, w: number, h: number, fill = FUELL, sw = KANTE) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '18 4 3 4' }));
const nr = (s: S, x: number, y: number, n: string | number, zx?: number, zy?: number) => {
  if (zx !== undefined && zy !== undefined) {
    s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.3 }));
    s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.L }));
  }
  s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, String(n), { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 16, fill: C.L });
};

/** Stückliste: Zeilen von unten nach oben, Kopfzeile zuunterst (über dem Schriftfeld). hervor = Zeile rot umrahmen. */
export function stueckliste(rows: string[][], o: { hervor?: number; titel?: string } = {}) {
  const ws = [52, 46, 170, 250, 102], h = 34, n = rows.length + 1;
  const s = blatt(n * h + 38, o.titel ?? 'Stückliste');
  const kopf = ['Pos.', 'Stk.', 'Benennung', 'Norm-Kurzbezeichnung', 'Bemerkung'];
  const alle = [...rows, kopf];
  alle.forEach((r, i) => {
    let x = 10;
    const y = 10 + i * h, istKopf = i === alle.length - 1;
    r.forEach((c, j) => {
      s.append(el('rect', { x, y, width: ws[j], height: h, fill: istKopf ? '#e8edf4' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x + 7, y + 23, c, { 'font-size': Math.min(17, Math.floor((ws[j] - 12) / (c.length * (istKopf ? 0.62 : 0.56)))), 'font-weight': istKopf ? 700 : 400 });
      x += ws[j];
    });
    if (o.hervor === i) s.append(el('rect', { x: 8, y: y - 2, width: 624, height: h + 4, fill: 'none', stroke: C.F, 'stroke-width': 3, rx: 4 }));
  });
  txt(s, 10, n * h + 26, 'Schriftfeld darunter', { 'font-size': 17, fill: C.GRAU });
  return s;
}

/** Zylinderschraube mit Innensechskant von der Seite, Länge l ab Kopfauflage. */
export function zylinderschraube(o: { d?: string; l?: string } = {}) {
  const s = blatt(220, 'Zylinderschraube mit Innensechskant');
  const y = 100, x0 = 110, k = 60, L = 300;
  rect(s, x0, y - 48, k, 96);
  s.append(el('polygon', { points: `${x0},${y - 18} ${x0 + 26},${y - 18} ${x0 + 34},${y} ${x0 + 26},${y + 18} ${x0},${y + 18}`, fill: '#cfd6e0', stroke: C.INK, 'stroke-width': 1 }));
  rect(s, x0 + k, y - 30, L, 60);
  s.append(el('line', { x1: x0 + k + 120, y1: y - 24, x2: x0 + k + L, y2: y - 24, stroke: C.INK, 'stroke-width': 1 }));
  s.append(el('line', { x1: x0 + k + 120, y1: y + 24, x2: x0 + k + L, y2: y + 24, stroke: C.INK, 'stroke-width': 1 }));
  s.append(el('line', { x1: x0 + k + 120, y1: y - 30, x2: x0 + k + 120, y2: y + 30, stroke: C.INK, 'stroke-width': KANTE }));
  mitte(s, x0 - 20, y, x0 + k + L + 20, y);
  massW(s, x0 + k, x0 + k + L, 180, o.l ?? 'l = ?', y + 30);
  massS(s, y - 30, y + 30, x0 + k + L + 40, o.d ?? 'M8', x0 + k + L);
  return s;
}

/** Bügel aus Rundstahl: zwei Schenkel und ein Halbkreis. */
export function buegel(o: { a: number; b: number; dm: number }) {
  const s = blatt(250, 'Bügel aus Rundstahl');
  const y1 = 60, r = 70, y2 = y1 + 2 * r, xr = 440, k = 2.6;
  const xa = xr - o.a * k, xb = xr - o.b * k;
  s.append(el('path', { d: `M${xa},${y1} L${xr},${y1} A${r},${r} 0 0 1 ${xr},${y2} L${xb},${y2}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 14, 'stroke-linecap': 'round' }));
  s.append(el('path', { d: `M${xa},${y1} L${xr},${y1} A${r},${r} 0 0 1 ${xr},${y2} L${xb},${y2}`, fill: 'none', stroke: C.STAHL, 'stroke-width': 9, 'stroke-linecap': 'round' }));
  massW(s, xa, xr, 30, `${o.a}`, y1 - 8);
  massW(s, xb, xr, 236, `${o.b}`, y2 + 8);
  mitte(s, xr - 20, y1 + r, xr + r + 30, y1 + r);
  s.append(el('line', { x1: xr, y1: y1 + r, x2: xr + r * 0.7, y2: y1 + r - r * 0.7, stroke: C.L, 'stroke-width': 1.4 }));
  txt(s, xr + r + 8, y1 + 30, `d_m = ${o.dm}`, { 'font-size': 18, fill: C.L });
  return s;
}

/** Haltestück im Einstich: Breite des Haltestücks und Länge des Einstichs mit Toleranzen. */
export function einstich(o: { eo: string; eu: string; ho: string; hu: string }) {
  const s = blatt(310, 'Haltestück in einem Einstich');
  const yo = 130, yg = 200, yu = 250, a = 230, b = 410;
  s.append(el('polygon', { points: `40,${yo} ${a},${yo} ${a},${yg} ${b},${yg} ${b},${yo} 600,${yo} 600,${yu} 40,${yu}`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE }));
  rect(s, a + 8, 60, b - a - 16, yg - 64, '#fff3cd');
  massW(s, a + 8, b - 8, 38, `16 ${o.ho}/${o.hu}`, 62);
  massW(s, a, b, 290, `16 ${o.eo}/${o.eu}`, yg + 4);
  txt(s, 60, yo + 70, 'Welle mit Einstich', { 'font-size': 17, fill: C.GRAU });
  txt(s, b + 14, 100, 'Haltestück', { 'font-size': 17, fill: C.GRAU });
  return s;
}

/** Spannvorrichtung mit nummerierten Teilen (vereinfacht). */
export function spannvorrichtung() {
  const s = blatt(330, 'Spannvorrichtung mit Spanneisen');
  rect(s, 30, 270, 580, 30, '#dfe3ea'); // Grundplatte
  rect(s, 70, 204, 170, 66, '#fff3cd'); // Werkstück
  txt(s, 155, 244, 'Werkstück', { 'text-anchor': 'middle', 'font-size': 17 });
  rect(s, 90, 170, 420, 34); // Spanneisen
  rect(s, 300, 70, 22, 200, '#cfd6e0', 1.6); // Gewindebolzen
  s.append(el('rect', { x: 286, y: 150, width: 50, height: 20, rx: 10, fill: '#cfd6e0', stroke: C.INK, 'stroke-width': 1.4 })); // Kugelscheibe
  rect(s, 284, 136, 54, 14, '#e6e9ee', 1.4); // Scheibe
  s.append(el('circle', { cx: 311, cy: 104, r: 30, fill: '#3b4352' })); // Kugelgriff
  // Feder unter dem Spanneisen
  for (let yy = 210; yy < 266; yy += 8) s.append(el('line', { x1: 290, y1: yy, x2: 332, y2: yy + 5, stroke: C.INK, 'stroke-width': 1.6 }));
  // Gewindestift hinten
  rect(s, 470, 204, 18, 66, '#cfd6e0', 1.4);
  nr(s, 140, 140, 2, 160, 186);
  nr(s, 380, 104, 5, 340, 104);
  nr(s, 380, 150, 4, 336, 160);
  nr(s, 250, 130, 3, 286, 142);
  nr(s, 380, 240, 6, 334, 238);
  nr(s, 560, 226, 7, 488, 236);
  nr(s, 250, 70, 10, 300, 80);
  return s;
}

/** Haltestück mit 4 Senkschrauben und einem Zylinderstift (Draufsicht). */
export function haltestueck() {
  const s = blatt(200, 'Haltestück mit Schrauben und Stift');
  rect(s, 80, 50, 480, 100);
  for (const x of [130, 230, 410, 510]) {
    s.append(el('circle', { cx: x, cy: 100, r: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('circle', { cx: x, cy: 100, r: 12, fill: '#cfd6e0', stroke: C.INK, 'stroke-width': 1.4 }));
  }
  s.append(el('circle', { cx: 320, cy: 100, r: 10, fill: '#fff3cd', stroke: C.INK, 'stroke-width': 1.6 }));
  nr(s, 300, 30, 'S', 316, 92);
  txt(s, 336, 36, 'Zylinderstift', { 'font-size': 17, fill: C.GRAU });
  txt(s, 80, 186, '4 Senkschrauben, 1 Zylinderstift', { 'font-size': 17, fill: C.GRAU });
  return s;
}
