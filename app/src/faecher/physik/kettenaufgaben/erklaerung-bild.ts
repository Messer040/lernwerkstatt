// Bausteine für die Bild-Erklärungen in «Kettenaufgaben» (auch von «Knobelaufgaben» genutzt).
// kette() zeichnet unter das Bild die Glieder der Rechnung: fertige Werte grün, der neue Wert gelb, offene Glieder mit «?».
import { C, blatt, el, gross, kraft, line, massH, massV, ref, resultierende, txt } from '../../../core/draw/svg';
import { mitZeilen, type Bild } from '../../../core/schritte';
import { sinnPfeil } from '../lagerkraefte/erklaerung-bild';

type S = SVGSVGElement;
const HOF = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
export type Glied = [name: string, wert: string];

/** Kette unter dem Bild: Die ersten n Glieder haben ihren Wert. Rechenzeilen stehen zwischen Bild und Kette. */
export const kette = (bild: Bild, glieder: Glied[], n: number, zeilen: string[] = [], o: { resultat?: boolean } = { resultat: true }): Bild => () => {
  const s = mitZeilen(bild, zeilen, zeilen.length ? o : {})();
  const [x, y, w, h] = s.getAttribute('viewBox')!.split(/\s+/).map(Number), g = s.querySelector('g[data-zeilen]')!;
  const sp = glieder.length === 4 ? 2 : glieder.length > 6 ? 4 : 3, lueck = 22, W = 530, b = (W - lueck * (sp - 1)) / sp, reihen = Math.ceil(glieder.length / sp);
  const neu = h + reihen * 42 + 14, x0 = x + (w - W) / 2 + Number(s.dataset.kx ?? 0);
  glieder.forEach(([name, wert], i) => {
    const xx = x0 + (i % sp) * (b + lueck), y0 = y + h + 6 + Math.floor(i / sp) * 42, da = i < n, jetzt = i === n - 1, t = `${name} = ${da ? wert : '?'}`;
    g.append(el('rect', { x: xx, y: y0, width: b, height: 34, rx: 8, fill: jetzt ? '#fff3bf' : da ? '#e3f1e6' : '#fff', stroke: jetzt ? '#e0b400' : da ? '#7fae8d' : '#a8b0ba', 'stroke-width': 1.5, ...(da ? {} : { 'stroke-dasharray': '5 4' }) }));
    g.append(txt(s, xx + b / 2, y0 + 23, t, { 'font-size': Math.max(15.5, Math.min(18, (b - 8) / (t.replace(/_/g, '').length * 0.54))), 'font-weight': da ? 600 : 400, 'text-anchor': 'middle', fill: da ? C.INK : C.GRAU }));
    if (i % sp) g.append(el('path', { d: `M${xx - lueck + 4},${y0 + 17} h${lueck - 9} m-5,-5 l5,5 l-5,5`, fill: 'none', stroke: C.GRAU, 'stroke-width': 2 }));
  });
  s.setAttribute('viewBox', `${x} ${y} ${w} ${neu}`);
  if (s.dataset.blatt) s.dataset.blatt = `${w} ${neu}`;
  return s;
};

/** Bild, dessen Inhalt links auf dem Blatt sitzt: Kette um dx nach rechts, damit sie auf dem Blatt bleibt. */
export const rechts = (bild: Bild, dx: number): Bild => () => { const s = bild(); s.dataset.kx = String(dx); return s; };

/** Riemenscheibe von der Seite: Beide Trume ziehen nach rechts. */
export function scheibe(o: { F1: string; F2: string; r?: string; FW?: string; Fu?: boolean }): S {
  const s = blatt(270, 'Riemenscheibe von der Seite'), x = 170, y = 135, r = 78;
  s.append(el('circle', { cx: x, cy: y, r, fill: '#cfe0f3', stroke: C.STAHLRAND, 'stroke-width': 2.5 }), el('circle', { cx: x, cy: y, r: 13, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('path', { d: `M${x},${y - r} A${r},${r} 0 0 0 ${x},${y + r}`, fill: 'none', stroke: '#444', 'stroke-width': 6 }));
  for (const q of [-1, 1]) line(s, x, y + q * r, x + 130, y + q * r, { stroke: '#444', 'stroke-width': 6 });
  kraft(s, x + 130, y - r, x + 250, y - r, o.F1, x + 262, y - r + 6, { 'font-size': 18 });
  kraft(s, x + 130, y + r, x + 190, y + r, o.F2, x + 202, y + r + 6, { 'font-size': 18 });
  if (o.r) { line(s, x, y, x, y - r, { stroke: C.L, 'stroke-width': 4 }); txt(s, x + 10, y - r * 0.62 + 4, o.r, { fill: C.L, 'font-size': 18, ...HOF }); }
  if (o.Fu) sinnPfeil(s, x, y, true, 34);
  if (o.FW) { resultierende(s, x + 16, y, x + 250, y, o.FW, x + 262, y + 6); s.lastElementChild!.setAttribute('font-size', '18'); }
  return gross(s, 17);
}

/** Kiste auf der Rampe, freigemacht: F_G zerlegt in Hangabtrieb F_H und Normalkraft, dazu Reibung und Seilkraft. */
export function schiefe(o: { al: number; FG: string; FH?: string; FN?: string; FR?: string; FS?: string }): S {
  const s = blatt(400, 'Kräfte an der Kiste auf der Rampe'), a = (o.al * Math.PI) / 180, c = Math.cos(a), i = Math.sin(a);
  const x0 = 70, y0 = 300, L = 470, X = (t: number, q = 0): [number, number] => [x0 + t * c - q * i, y0 - t * i - q * c];
  s.append(el('polygon', { points: `${X(0)} ${X(L)} ${x0 + L * c},${y0}`, fill: '#e9e3d3', stroke: '#7a6a4a', 'stroke-width': 1.5 }));
  s.append(el('polygon', { points: `${X(215)} ${X(285)} ${X(285, 50)} ${X(215, 50)}`, fill: C.HOLZ, stroke: '#555', 'stroke-width': 1.5 }));
  txt(s, x0 + 84, y0 - 8, `${o.al}°`, { 'font-size': 17 });
  const M = X(250, 25), G = 140, pf = (von: [number, number], bis: [number, number], t: string, dx: number, dy: number, an = 'start') => kraft(s, ...von, ...bis, t, bis[0] + dx, bis[1] + dy, { 'font-size': 17, 'text-anchor': an, ...HOF });
  if (o.FH) {
    const H: [number, number] = [M[0] - G * i * c, M[1] + G * i * i];
    line(s, ...H, M[0], M[1] + G, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
    line(s, M[0] + G * c * i, M[1] + G * c * c, M[0], M[1] + G, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
    pf(M, H, o.FH, -8, o.FR ? -12 : 22, 'end');
    pf(M, [M[0] + G * c * i, M[1] + G * c * c], o.FN ?? 'F_G · cos α', 10, 8);
  }
  pf(M, [M[0], M[1] + G], o.FG, 0, 26, 'middle');
  if (o.FR) pf(X(215, 3), X(140, 3), o.FR, -4, 24, 'end');
  if (o.FS) pf(X(285, 25), X(400, 25), o.FS, -4, -14, 'end');
  return gross(s, 17);
}

/** Schräge Kraft am Hebel: Wirkungslinie und wirksamer Hebelarm r_1 (rechtwinklig vom Drehpunkt D). */
export function wirksam(o: { be: number; F: string; l: string; r?: string; sinn?: boolean }): S {
  const s = blatt(360, 'Wirksamer Hebelarm der schrägen Kraft'), b = (o.be * Math.PI) / 180, c = Math.cos(b), i = Math.sin(b), x1 = 230, xD = 500, y = 215, L = xD - x1;
  line(s, x1, y, xD, y, { 'stroke-width': 7, stroke: C.STAHLRAND });
  const t = L * c, fx = x1 + t * c, fy = y - t * i;
  line(s, x1 - 20 * c, y + 20 * i, fx + 40 * c, fy - 40 * i, { stroke: C.F, 'stroke-dasharray': '7 5', 'stroke-width': 1.6 });
  if (o.r) {
    line(s, xD, y, fx, fy, { stroke: C.L, 'stroke-width': 4 });
    s.append(el('path', { d: `M${fx - 14 * c},${fy + 14 * i} l${14 * i},${14 * c} l${14 * c},${-14 * i}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.5 }));
    txt(s, (xD + fx) / 2 + 14, (y + fy) / 2 - 4, o.r, { fill: C.L, 'font-size': 18, 'font-weight': 600, ...HOF });
  }
  kraft(s, x1, y, x1 - 120 * c, y + 120 * i, o.F, x1 - 120 * c - 10, y + 120 * i + 20, { 'font-size': 18, 'text-anchor': 'middle' });
  s.append(el('path', { d: `M${x1 + 56},${y} A56,56 0 0 0 ${x1 + 56 * c},${y - 56 * i}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, x1 - 8, y - 18, `β = ${o.be}°`, { 'font-size': 17, 'text-anchor': 'end' });
  massH(s, x1, xD, y + 60, o.l, y + 6);
  s.append(el('circle', { cx: xD, cy: y, r: 11, fill: '#fff', stroke: C.M, 'stroke-width': 3 }));
  txt(s, xD + 34, y + 34, 'D', { 'font-weight': 700, 'font-size': 18 });
  if (o.sinn) sinnPfeil(s, xD, y, false, 30);
  return gross(s, 17);
}

/** Werte als waagrechte Balken vergleichen (Energie, Spannung, Weg). */
export function vergleich(zeilen: { n: string; v: number; t: string; farbe?: string }[], titel: string): S {
  const s = blatt(zeilen.length * 74 + 14, titel), max = Math.max(...zeilen.map((q) => q.v));
  zeilen.forEach((q, i) => {
    const y = 12 + i * 74;
    txt(s, 40, y + 16, `${q.n}: ${q.t}`, { 'font-size': 18, 'font-weight': 600 });
    s.append(el('rect', { x: 40, y: y + 26, width: Math.max(3, (q.v / max) * 540), height: 26, rx: 3, fill: q.farbe ?? '#f4b183', stroke: '#777' }));
  });
  return gross(s, 17);
}

/** Kolbenfläche von der Stangenseite: Ring = grosser Kreis minus Stange. */
export function ringFlaeche(o: { D: number; d: number; ganz?: boolean }): S {
  const s = blatt(260, 'Kolben von der Stangenseite'), x = 220, y = 130, R = 105, r = (R * o.d) / o.D;
  s.append(el('circle', { cx: x, cy: y, r: R, fill: '#f7d9a8', stroke: C.INK, 'stroke-width': 2.5 }));
  s.append(el('circle', { cx: x, cy: y, r, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2.5 }));
  line(s, x + R * 0.8, y - R * 0.45, x + R + 44, y - 70, { stroke: C.INK });
  txt(s, x + R + 50, y - 64, 'Hier drückt das Öl', { 'font-size': 18 });
  line(s, x + r * 0.6, y + r * 0.4, x + R + 44, y + 50, { stroke: C.INK });
  txt(s, x + R + 50, y + 56, `Stange ⌀${o.d}: kein Öl`, { 'font-size': 18 });
  txt(s, x + R + 50, y + 86, `Kolben ⌀${o.D}`, { 'font-size': 18, fill: C.L });
  return gross(s, 17);
}

/** Stange mit Gewinde unter Zug. Engste Stelle = Gewinde. */
export function gewindeZug(o: { F: string; S: string; M: string }): S {
  const s = blatt(230, 'Kolbenstange mit Gewinde unter Zug'), y = 100;
  s.append(el('rect', { x: 140, y: y - 34, width: 210, height: 68, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 350, y: y - 22, width: 130, height: 44, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  for (const q of [-17, 17]) line(s, 350, y + q, 480, y + q, { stroke: C.INK });
  line(s, 90, y, 500, y, { stroke: C.GRAU, 'stroke-dasharray': '14 4 3 4' });
  kraft(s, 130, y, 50, y, o.F, 20, y - 20, { 'font-size': 18 });
  kraft(s, 490, y, 560, y, o.F, 600, y - 20, { 'font-size': 18, 'text-anchor': 'end' });
  line(s, 415, y - 40, 415, y + 58, { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
  txt(s, 415, y + 82, `engste Stelle: ${o.M}, ${o.S}`, { fill: C.V, 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
  return gross(s, 17);
}

/** Welle zwischen Festlager und Loslager. Beim Erwärmen wächst sie nach rechts. */
export function wellenDehnung(o: { L: string; dl: string; warm?: boolean }): S {
  const s = blatt(250, 'Welle zwischen Festlager und Loslager'), y = 110, x1 = 60, x2 = 430;
  for (const [x, t] of [[x1 + 30, 'Festlager'], [x2 - 30, 'Loslager']] as [number, string][]) {
    for (const q of [-56, 26]) s.append(el('rect', { x: x - 26, y: y + q, width: 52, height: 30, fill: ref(s, 'hat'), stroke: '#555' }));
    txt(s, x, y - 68, t, { 'font-size': 17, 'text-anchor': 'middle' });
  }
  if (o.warm) s.append(el('rect', { x: x2, y: y - 24, width: 34, height: 48, fill: '#fde3cf', stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
  s.append(el('rect', { x: x1, y: y - 24, width: x2 - x1, height: 48, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  line(s, x1 - 16, y, x2 + 50, y, { stroke: C.GRAU, 'stroke-dasharray': '14 4 3 4' });
  massH(s, x1, x2, y + 96, o.L, y + 26);
  if (o.warm) { line(s, x2 + 34, y + 26, x2 + 34, y + 60, {}); txt(s, x2 + 44, y + 56, o.dl, { fill: C.V, 'font-size': 18, 'font-weight': 600 }); }
  return gross(s, 17);
}


/** Kransäule freigemacht, nur waagrecht: oben zieht F_O zur Wand, unten drückt F_Ux von der Wand weg. */
export function saeule(o: { O: string; U: string; h: string }): S {
  const s = blatt(270, 'Waagrechte Kräfte an der Kransäule'), x = 320, y1 = 50, y2 = 210;
  line(s, x, y1 - 24, x, y2 + 24, { 'stroke-width': 12, stroke: C.STAHLRAND });
  kraft(s, x - 8, y1, x - 120, y1, o.O, x - 128, y1 + 6, { 'font-size': 18, 'text-anchor': 'end' });
  kraft(s, x + 8, y2, x + 120, y2, o.U, x + 128, y2 + 6, { 'font-size': 18 });
  txt(s, x + 16, y1 + 6, 'O', { 'font-weight': 700, 'font-size': 18 });
  txt(s, x - 16, y2 + 6, 'U', { 'font-weight': 700, 'font-size': 18, 'text-anchor': 'end' });
  massV(s, y1, y2, x + 70, o.h, x + 30);
  return gross(s, 17);
}
