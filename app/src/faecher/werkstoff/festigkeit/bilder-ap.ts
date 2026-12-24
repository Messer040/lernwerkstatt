// Bilder zu den Aufgaben f41–f50 (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026). Eigene Motive.
// Referenz für Darstellung und Normdetails: K0566 (Stanze), K0568 (Ringfläche), K0569 (Träger auf Mauerwerk),
// K0570 (Stanzteil mit Halbkreis), K0571 (Scherstift), K0583 (Kreisring), Tabellenbuch S. 45 (M_b-Verlauf).
import { C, LB, blatt, drehbock, el, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
const FS = 18;
const mitte = { 'text-anchor': 'middle' };
const fett = { 'font-weight': 600 };
const STAHL = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit };
const TRAGEND = { fill: '#fde3cf', stroke: C.V, 'stroke-width': 3 };
const MAUER = { fill: '#e6d8c6', stroke: '#7a6248', 'stroke-width': LB.breit };
const pfad = (d: string, o: Record<string, string | number>) => el('path', { d, ...o });
/** Schraffur 45° für Schnittflächen (Tabellenbuch S. 74), heller Grund. */
function schraffur(s: S, name: string, fill: string, winkel: number) {
  const id = `${s.getAttribute('data-mid')}${name}`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${winkel})` },
    el('rect', { width: 9, height: 9, fill }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 1 })));
  return { fill: `url(#${id})`, stroke: C.INK, 'stroke-width': LB.breit };
}

/** Lochstempel, Blech und Schneidplatte im Schnitt. hervor: Scherfläche orange und als abgewickelter Streifen. */
export function stanze(o: { d: string; s: string; F: string; hervor?: boolean }): S {
  const s = blatt(330, 'Blech lochen mit Stempel und Schneidplatte');
  const cx = 200, r = 46, y0 = 150, y1 = 178, yu = 258;
  const platte = schraffur(s, 'pl', '#e4e6ea', 45), blech = schraffur(s, 'bl', C.STAHL, 135);
  s.append(pfad(`M56,${y1} L${cx - r},${y1} L${cx - r - 14},${yu} L56,${yu} Z`, platte));
  s.append(pfad(`M344,${y1} L${cx + r},${y1} L${cx + r + 14},${yu} L344,${yu} Z`, platte));
  line(s, cx - r - 14, yu, cx + r + 14, yu, { 'stroke-width': LB.breit }); // Kante der Bohrung unten
  s.append(el('rect', { x: 76, y: y0, width: 248, height: y1 - y0, ...blech }));
  s.append(el('rect', { x: cx - r + 1, y: 68, width: 2 * r - 2, height: y0 - 68, fill: '#d9dde3', stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, cx, 60, cx, yu + 12);
  kraft(s, cx, 10, cx, 64, o.F, cx + 14, 38, { 'font-size': FS });
  txt(s, cx + r + 12, 112, 'Stempel', { 'font-size': FS, fill: C.GRAU });
  massH(s, cx - r, cx + r, 298, o.d, y1);
  massV(s, y0, y1, 372, '', 324);
  txt(s, 384, (y0 + y1) / 2 + 6, o.s, { 'font-size': FS, fill: C.L });
  if (o.hervor) {
    for (const x of [cx - r, cx + r]) line(s, x, y0, x, y1, { stroke: C.V, 'stroke-width': 6 });
    s.append(el('rect', { x: 400, y: 224, width: 190, height: y1 - y0, ...TRAGEND }));
    txt(s, 495, 216, 'Länge π · d', { ...mitte, ...fett, 'font-size': FS, fill: C.V });
    txt(s, 495, 276, 'Mantel, abgerollt', { ...mitte, 'font-size': FS, fill: C.GRAU });
  }
  return gross(s, 18);
}

/** Stanzteil: Platte L × b mit halbrunder Ausklinkung (Radius r) in der Mitte der oberen Kante. */
export function stanzteil(o: { L: number; b: number; r: number; s: number; hervor?: boolean }): S {
  const k = 330 / o.L, W = 330, H = o.b * k, R = o.r * k, x0 = 130, y0 = 50, cx = x0 + W / 2;
  const s = blatt(y0 + H + 74, 'Stanzteil mit halbrunder Ausklinkung');
  s.append(pfad(`M${x0},${y0} H${cx - R} A${R},${R} 0 0 0 ${cx + R},${y0} H${x0 + W} V${y0 + H} H${x0} Z`,
    { fill: C.STAHL, stroke: o.hervor ? C.V : C.INK, 'stroke-width': o.hervor ? 5 : LB.breit }));
  mittellinie(s, cx, y0 - 18, cx, y0 + H + 14);
  mittellinie(s, cx - 14, y0, cx + 14, y0);
  // Radius: Masslinie vom Mittelpunkt zum Bogen
  const q = Math.SQRT1_2 * R;
  line(s, cx, y0, cx + q, y0 + q, { 'marker-end': ref(s, 'D') });
  txt(s, cx + q + 10, y0 + q + 14, `R${fmt(o.r)}`, { 'font-size': FS, fill: C.L });
  txt(s, x0 + 14, y0 + H - 16, `s = ${fmt(o.s)}`, { 'font-size': FS, fill: C.L });
  massH(s, x0, x0 + W, y0 + H + 48, fmt(o.L), y0 + H);
  massV(s, y0, y0 + H, x0 - 44, fmt(o.b), x0);
  return s;
}

/** Zapfen von unten: nur der Ring zwischen d_1 und d_2 trägt. v = d_1 : d_2 */
export function ringflaeche(o: { d1: string; d2: string; v: number }): S {
  const s = blatt(320, 'Tragende Ringfläche des Zapfens, von unten');
  const cx = 270, cy = 150, R = 92, r = R / o.v;
  s.append(el('circle', { cx, cy, r: R, ...TRAGEND }));
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.V, 'stroke-width': 3 }));
  mittellinie(s, cx - R - 14, cy, cx + R + 14, cy);
  mittellinie(s, cx, cy - R - 14, cx, cy + R + 14);
  massH(s, cx - R, cx + R, 292, o.d1, cy);
  massH(s, cx - r, cx + r, 34, o.d2, cy, undefined);
  txt(s, cx + R + 26, cy - 34, 'Nur der Ring trägt.', { ...fett, 'font-size': FS, fill: C.V });
  txt(s, cx + R + 26, cy - 8, 'Das Loch zieht man ab.', { 'font-size': FS, fill: C.GRAU });
  return s;
}

/** Stahlträger auf zwei Mauern mit Auflageplatten, Einzelkraft und Eigengewicht. t = Lage der Kraft (0 … 1 von A aus). */
export function traegerMauer(o: { F: string; a: string; b: string; t: number; FG?: string }): S {
  const s = blatt(330, 'Träger auf zwei Mauern mit Auflageplatten');
  const xA = 110, xB = 510, xF = xA + o.t * (xB - xA), y = 96, h = 48, yp = y + h, ym = yp + 12;
  for (const x of [xA, xB]) {
    s.append(el('rect', { x: x - 34, y: ym, width: 68, height: 84, ...MAUER }));
    s.append(el('rect', { x: x - 20, y: yp, width: 40, height: 12, fill: '#6b7280', stroke: C.INK, 'stroke-width': LB.breit }));
  }
  s.append(el('rect', { x: xA - 20, y, width: xB - xA + 40, height: h, ...STAHL }));
  line(s, xA - 20, y + 8, xB + 20, y + 8, { stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  line(s, xA - 20, yp - 8, xB + 20, yp - 8, { stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  kraft(s, xF, 22, xF, y - 4, o.F, xF + 12, 46, { 'font-size': FS });
  const xm = (xA + xB) / 2;
  kraft(s, xm, y + h / 2, xm, y + h + 58, o.FG ?? 'F_G', xm + 12, y + h + 42, { 'font-size': FS });
  s.append(el('circle', { cx: xm, cy: y + h / 2, r: 4, fill: '#fff', stroke: C.INK }));
  txt(s, xA - 58, yp + 10, 'A', { ...fett, 'font-size': FS });
  txt(s, xB + 44, yp + 10, 'B', { ...fett, 'font-size': FS });
  txt(s, xA + 42, ym + 28, 'Mauer', { 'font-size': FS, fill: C.GRAU });
  massH(s, xA, xF, 290, o.a, ym + 84, ym + 84);
  massH(s, xF, xB, 290, o.b, ym + 84, ym + 84);
  return s;
}

/** Schnitt quer durch Welle, Muffe und Scherstift: zwei Scherstellen, je F_u : 2. */
export function scherstift(o: { D: string; d: string }): S {
  const s = blatt(330, 'Scherstift im Schnitt: zwei Scherstellen');
  const cx = 230, cy = 166, R = 62, Ra = 100, b = 13;
  const muffe = schraffur(s, 'mu', '#e4e6ea', 45), welle = schraffur(s, 'we', C.STAHL, 135);
  s.append(el('circle', { cx, cy, r: Ra, ...muffe }));
  s.append(el('circle', { cx, cy, r: R, ...welle }));
  s.append(el('rect', { x: cx - b, y: cy - Ra - 8, width: 2 * b, height: 2 * Ra + 16, rx: 4, fill: '#f4f5f7', stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, cx - Ra - 14, cy, cx + Ra + 14, cy);
  mittellinie(s, cx, cy - Ra - 20, cx, cy + Ra + 20);
  for (const sg of [-1, 1]) {
    const y = cy + sg * (R - 1);
    line(s, cx - b, y, cx + b, y, { stroke: C.V, 'stroke-width': 6 });
    kraft(s, cx - sg * 16, y, cx - sg * 160, y, 'F_u : 2', sg < 0 ? cx + 104 : cx - 166, y - 12, { 'font-size': FS });
  }
  txt(s, 420, cy - 34, `Welle ${o.D}`, { ...fett, 'font-size': FS, fill: C.L });
  txt(s, 420, cy - 6, `Stift ${o.d}`, { ...fett, 'font-size': FS, fill: C.L });
  txt(s, 420, cy + 22, '2 Scherflächen', { ...fett, 'font-size': FS, fill: C.V });
  return s;
}

/** Rohr und Rundstahl mit gleicher Fläche, massstäblich zueinander. */
export function rohrUndStab(o: { D: number; di: number; d: number; dText: string; unter?: [string, string] }): S {
  const s = blatt(300, 'Rohr und Rundstahl mit gleicher Querschnittsfläche');
  const k = 150 / o.D, cy = 116;
  const teil = (cx: number, r: number, ri: number, mass: string, name: string) => {
    s.append(el('circle', { cx, cy, r, ...STAHL }));
    if (ri) s.append(el('circle', { cx, cy, r: ri, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    mittellinie(s, cx - r - 12, cy, cx + r + 12, cy);
    mittellinie(s, cx, cy - r - 12, cx, cy + r + 12);
    massH(s, cx - r, cx + r, 230, mass, cy);
    txt(s, cx, 272, name, { ...mitte, 'font-size': FS, fill: C.GRAU });
  };
  teil(180, 75, (o.di / 2) * k, `⌀${fmt(o.D)}`, o.unter?.[0] ?? `Rohr, Wand ${fmt((o.D - o.di) / 2)}`);
  teil(420, (o.d / 2) * k, 0, o.dText, o.unter?.[1] ?? 'Rundstahl');
  return s;
}

/** Rohrmast, unten eingespannt, waagrechte Kraft oben. */
export function mast(o: { F: string; l: string; D: string; d: string }): S {
  const s = blatt(340, 'Rohrmast mit waagrechter Kraft am Ende');
  const x = 190, yo = 50, yu = 270;
  s.append(el('rect', { x: x - 70, y: yu, width: 140, height: 30, ...MAUER }));
  s.append(el('rect', { x: x - 12, y: yo, width: 24, height: yu - yo, ...STAHL }));
  mittellinie(s, x, yo - 12, x, yu + 10);
  kraft(s, x + 16, yo + 6, x + 100, yo + 6, o.F, x + 34, yo - 8, { 'font-size': FS });
  massV(s, yo, yu, x - 90, o.l, x - 12);
  s.append(el('circle', { cx: x, cy: yu, r: 6, fill: C.M }));
  txt(s, x + 24, yu - 14, 'M_b = F · l', { ...fett, 'font-size': FS, fill: C.M });
  const cx = 440, cy = 140;
  s.append(el('circle', { cx, cy, r: 62, ...TRAGEND }));
  s.append(el('circle', { cx, cy, r: 50, fill: '#fff', stroke: C.V, 'stroke-width': 3 }));
  mittellinie(s, cx - 76, cy, cx + 76, cy);
  mittellinie(s, cx, cy - 76, cx, cy + 76);
  massH(s, cx - 62, cx + 62, 250, o.D, cy);
  massH(s, cx - 50, cx + 50, 40, o.d, cy);
  txt(s, cx, 290, 'Querschnitt (Ring)', { ...mitte, 'font-size': FS, fill: C.GRAU });
  return s;
}

/** Zwei Balkenquerschnitte (Holz), massstäblich: hochkant b × h und quadratisch a × a. */
export function balkenVergleich(o: { b: number; h: number; a: number }): S {
  const s = blatt(300, 'Balken hochkant und quadratisch im Vergleich');
  const k = 170 / o.h, yu = 210;
  const teil = (cx: number, w: number, h: number, tw: string, th: string, name: string) => {
    s.append(el('rect', { x: cx - (w * k) / 2, y: yu - h * k, width: w * k, height: h * k, fill: C.HOLZ, stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, cx - (w * k) / 2 - 12, yu - (h * k) / 2, cx + (w * k) / 2 + 12, yu - (h * k) / 2);
    massH(s, cx - (w * k) / 2, cx + (w * k) / 2, yu + 40, tw, yu);
    massV(s, yu - h * k, yu, cx - (w * k) / 2 - 40, th, cx - (w * k) / 2);
    txt(s, cx, yu + 74, name, { ...mitte, 'font-size': FS, fill: C.GRAU });
  };
  teil(190, o.b, o.h, `b = ${fmt(o.b, 0)}`, `h = ${fmt(o.h, 0)}`, 'hochkant 2 : 1');
  teil(430, o.a, o.a, `a = ${fmt(o.a, 0)}`, `a = ${fmt(o.a, 0)}`, 'quadratisch');
  return s;
}

/** Welle mit zwei gesuchten Kräften, darunter der Verlauf von M_b (Darstellung wie Tabellenbuch S. 45, M_b nach oben). */
export function mbVerlauf(o: { l: number; x1: number; x2: number; M1: number; M2: number; werte?: { F1: string; F2: string } }): S {
  const s = blatt(410, 'Welle und Verlauf des Biegemoments');
  const xA = 96, xB = 536, X = (x: number) => xA + (x / o.l) * (xB - xA), y = 86;
  drehbock(s, xA, y + 9, 26);
  drehbock(s, xB, y + 9, 18);
  [-9, 0, 9].forEach((d) => s.append(el('circle', { cx: xB + d, cy: y + 36, r: 4, fill: '#fff', stroke: C.INK }))); // Loslager B
  s.append(el('rect', { x: xA - 18, y: y - 9, width: xB - xA + 36, height: 18, ...STAHL }));
  mittellinie(s, xA - 28, y, xB + 28, y);
  txt(s, xA - 42, y + 32, 'A', { ...fett, 'font-size': FS });
  txt(s, xB + 30, y + 32, 'B', { ...fett, 'font-size': FS });
  kraft(s, X(o.x1), 22, X(o.x1), y - 12, o.werte?.F1 ?? 'F_1 = ?', X(o.x1) + 10, 38, { 'font-size': FS });
  kraft(s, X(o.x2), 22, X(o.x2), y - 12, o.werte?.F2 ?? 'F_2 = ?', X(o.x2) + 10, 38, { 'font-size': FS });
  // Diagramm
  const top = Math.max(o.M1, o.M2), max = Math.ceil((top + 1) / 100) * 100, schritt = max > 600 ? 200 : 100, y0 = 346, y1 = 168;
  const Y = (M: number) => y0 - (M / max) * (y0 - y1);
  for (let M = 0; M <= max; M += 50) line(s, xA, Y(M), xB, Y(M), { stroke: M % 100 ? '#eceff2' : '#d5dae0' });
  for (let M = 0; M <= max; M += schritt) txt(s, xA - 8, Y(M) + 6, String(M), { 'text-anchor': 'end', 'font-size': FS, fill: C.GRAU });
  for (let x = 0; x <= o.l + 1e-9; x += 0.1) line(s, X(x), y0, X(x), y1, { stroke: '#eceff2' });
  for (let x = 0; x <= o.l + 1e-9; x += 0.2) txt(s, X(x), y0 + 22, fmt(x, 1), { ...mitte, 'font-size': FS, fill: C.GRAU });
  s.append(el('polygon', { points: `${xA},${y0} ${X(o.x1)},${Y(o.M1)} ${X(o.x2)},${Y(o.M2)} ${xB},${y0}`, fill: C.M, 'fill-opacity': 0.14, stroke: C.M, 'stroke-width': 3 }));
  for (const x of [o.x1, o.x2]) line(s, X(x), y + 9, X(x), y0, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  line(s, xA, y0, xB, y0, { 'stroke-width': 1.5 });
  line(s, xA, y0, xA, y1 - 8, { 'stroke-width': 1.5 });
  txt(s, xA - 60, y1 - 16, 'M_b in N·m', { 'font-size': FS, fill: C.M, ...fett });
  txt(s, xB, y0 + 48, 'x in m', { 'text-anchor': 'end', 'font-size': FS, fill: C.GRAU });
  return s;
}
