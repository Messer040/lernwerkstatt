// Bilder zur Karte «Gewindedrehen und weitere Drehverfahren» (22.12.2026). Eigene Zeichnungen, keine Buchbilder.
// Darstellung geprüft an: Fachkunde Metall S. 171–178, 293; Tabellenbuch Metall S. 321, 327, 330.
// Farben: Längen blau, Vorschub und Drehsinn orange, Resultat violett, Schneidplatte gelb.
import { blatt, C, el, geschw, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { futter, pfad, poly, rect } from './bilder';

type S = SVGSVGElement;
type Pt = [number, number];
const WS = '#dfe4ea', WZ = '#7d8794', PLATTE = '#f2c230', SPAN = '#f4d9b0', DUNKEL = '#b8c0ca';
const BREIT = { 'stroke-width': 2 };
const mitte = { 'text-anchor': 'middle' } as const;

/** Schraffur 45° (schmal) in einem Vieleck. */
let zaehler = 0;
function schnitt(s: S, d: string) {
  const id = `gdhat${++zaehler}`;
  s.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 11, height: 11, patternTransform: 'rotate(45)' },
    el('rect', { width: 11, height: 11, fill: WS }), el('line', { x1: 0, y1: 0, x2: 0, y2: 11, stroke: C.INK, 'stroke-width': 1 })));
  pfad(s, d, { fill: `url(#${id})`, stroke: C.INK, 'stroke-width': 2 });
}

/** Aussengewinde in der Ansicht nach Norm: d breit, d_3 schmal, Fase am freien Ende rechts mit Kante. */
function gewindeZapfen(s: S, x0: number, x1: number, y: number, r: number) {
  const t = r * 0.17;
  poly(s, [[x0, y - r], [x1 - t, y - r], [x1, y - r + t], [x1, y + r - t], [x1 - t, y + r], [x0, y + r]], WS, BREIT);
  line(s, x1 - t, y - r, x1 - t, y + r, BREIT);
  for (const k of [-1, 1]) line(s, x0, y + k * (r - t), x1, y + k * (r - t));
}

/** Gewindedrehmeissel von oben, Spitze (60°) bei (x, y). platte: Spanfläche sichtbar (oben) oder verdeckt (unten). */
function gewindemeissel(s: S, x: number, y: number, oben: number, platte?: 'oben' | 'unten') {
  const h = 26, b = h * Math.tan(Math.PI / 6);
  poly(s, [[x - b, y - h], [x + b, y - h], [x + 24, y - h - 16], [x + 24, oben], [x - 24, oben], [x - 24, y - h - 16]], WZ);
  const spitze: Pt[] = [[x, y], [x + b, y - h], [x - b, y - h]];
  poly(s, spitze, platte === 'oben' ? PLATTE : WZ);
  if (platte === 'oben') { poly(s, [[x, y], [x + 21, y - 36], [x - 21, y - 36]], PLATTE); s.append(el('circle', { cx: x, cy: y - 25, r: 4, fill: 'white', stroke: C.INK })); }
}

export interface GewindeOpt { dreh?: 'ab' | 'auf'; vor?: 'links' | 'rechts'; platte?: 'oben' | 'unten'; f?: string; name?: string; n?: string }

/** Gewindedrehen von oben gesehen, Werkzeug hinter der Drehmitte (CNC). dreh = Laufrichtung der sichtbaren Mantelfläche. */
export function gewinde(o: GewindeOpt = {}): S {
  const s = blatt(350, 'Gewindedrehen, Blick von oben'), y = 210;
  futter(s, 70, y, 66);
  rect(s, 96, y - 66, 214, 132);
  rect(s, 310, y - 36, 22, 72);
  gewindeZapfen(s, 332, 520, y, 46);
  mittellinie(s, 20, y, 550, y);
  gewindemeissel(s, 420, y - 39, 20, o.platte);
  if (o.dreh) {
    const [a, b] = o.dreh === 'ab' ? [y - 48, y + 48] : [y + 48, y - 48];
    line(s, 190, a, 190, b, { stroke: C.V, 'stroke-width': 5, 'marker-end': ref(s, 'V') });
    txt(s, 214, y - 14, o.n ?? 'n', { fill: C.V, 'font-weight': 600 });
  }
  if (o.vor === 'links') geschw(s, 380, 84, 290, 84, o.f ?? 'f', 316, 68);
  if (o.vor === 'rechts') geschw(s, 460, 84, 550, 84, o.f ?? 'f', 482, 68);
  if (o.name) txt(s, 426, y + 84, o.name, { ...mitte, fill: C.L, 'font-weight': 600 });
  txt(s, 24, 335, 'Blick von oben, Werkzeug hinter der Drehmitte', { fill: C.GRAU });
  return gross(s, 19);
}

/** Einfache Tabelle als Bild. hervor = Zeile, die gelb hinterlegt ist. */
export function tabelle(titel: string, kopf: string[], zeilen: string[][], breiten: number[], hervor = -1): S {
  const zh = 36, y0 = 54, s = blatt(y0 + zh * (zeilen.length + 1) + 14, titel);
  const X = breiten.reduce<number[]>((a, b) => [...a, a[a.length - 1] + b], [20]), xe = X[X.length - 1];
  txt(s, 20, 32, titel, { 'font-weight': 700 });
  s.append(el('rect', { x: 20, y: y0, width: xe - 20, height: zh, fill: '#e6ecf3' }));
  if (hervor >= 0) s.append(el('rect', { x: 20, y: y0 + zh * (hervor + 1), width: xe - 20, height: zh, fill: '#fbe9a9' }));
  [kopf, ...zeilen].forEach((z, i) => z.forEach((t, j) => txt(s, X[j] + 10, y0 + zh * i + 25, t, i === 0 ? { 'font-weight': 600 } : {})));
  for (let i = 0; i <= zeilen.length + 1; i++) line(s, 20, y0 + zh * i, xe, y0 + zh * i, i < 2 ? BREIT : {});
  for (const x of X) line(s, x, y0, x, y0 + zh * (zeilen.length + 1));
  return gross(s, 19);
}

export type Zustellart = 'radial' | 'einseitig' | 'wechselseitig';

/** Gewinderille im Schnitt mit den einzelnen Schnitten. zeige = Zustellrichtung als Pfeil. */
export function zustellung(art: Zustellart, zeige = false): S {
  const s = blatt(360, 'Gewinderille mit den einzelnen Schnitten');
  const H = 236, y0 = 70, cx = 320, tan = Math.tan(Math.PI / 6), W = H * tan;
  schnitt(s, `M 60 ${y0} L ${cx - W} ${y0} L ${cx} ${y0 + H} L ${cx + W} ${y0} L 580 ${y0} L 580 340 L 60 340 Z`);
  // Tiefen ähnlich abgestuft, letzter Schnitt = fertige Rille. Der tiefste zuerst gezeichnet, die früheren darüber.
  const T = [0.4, 0.58, 0.73, 0.87, 1];
  const spitzen: Pt[] = T.map((t, i) => {
    const frei = (1 - t) * W;
    return [cx + (art === 'radial' ? 0 : art === 'einseitig' ? frei : (i % 2 ? -0.62 : 0.62) * frei), y0 + t * H];
  });
  for (let i = T.length - 1; i >= 0; i--) {
    const [x, y] = spitzen[i], b = T[i] * W;
    poly(s, [[x - b, y0], [x, y], [x + b, y0]], i % 2 ? '#e3b06b' : SPAN, { 'stroke-width': 1.4 });
  }
  if (zeige) {
    const pf = (x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': 4.5, 'marker-end': ref(s, 'V') });
    if (art === 'radial') pf(cx, y0 + 16, cx, y0 + H * 0.8);
    if (art === 'einseitig') pf(spitzen[0][0] - 6, spitzen[0][1] - 40, spitzen[3][0] - 2, spitzen[3][1] - 12);
    if (art === 'wechselseitig') { pf(cx + 30, y0 + 20, cx + 4, y0 + H * 0.52); pf(cx - 30, y0 + 20, cx - 4, y0 + H * 0.68); }
  }
  txt(s, 320, 36, 'jede Farbfläche = ein Schnitt', { ...mitte, fill: C.GRAU });
  txt(s, 74, 326, 'Werkstück', { 'font-weight': 600, stroke: WS, 'stroke-width': 5, 'paint-order': 'stroke' });
  return gross(s, 19);
}

/** Profil des Aussengewindes im Schnitt, stark vergrössert. Steigung, Gewindetiefe und Flankenwinkel. */
export function profil(o: { P?: string; h3?: string; name?: string } = {}): S {
  const s = blatt(340, 'Profil des Aussengewindes');
  const P = 170, h = 0.6134 * P, fl = h * Math.tan(Math.PI / 6), k = P / 8, gr = P - k - 2 * fl, y = 120, x0 = 40;
  let d = `M ${x0} ${y}`;
  for (let i = 0; i < 3; i++) {
    const a = x0 + k / 2 + i * P;
    d += ` L ${a} ${y} L ${a + fl} ${y + h} Q ${a + fl + gr / 2} ${y + h + 5} ${a + fl + gr} ${y + h} L ${a + 2 * fl + gr} ${y}`;
  }
  const xe = x0 + 3 * P;
  schnitt(s, `${d} L ${xe} ${y} L ${xe} 310 L ${x0} 310 Z`);
  massH(s, x0 + P, x0 + 2 * P, y - 44, o.P ?? 'P', y - 4);
  massV(s, y, y + h, xe + 50, o.h3 ?? 'h_3', xe + 4);
  // Flankenwinkel in der Lücke rechts von der Mitte
  const cx = x0 + 2.5 * P, ys = y + h + (gr / 2) / Math.tan(Math.PI / 6), r = ys - y - 12;
  pfad(s, `M ${cx - r * 0.5} ${ys - r * 0.866} A ${r} ${r} 0 0 1 ${cx + r * 0.5} ${ys - r * 0.866}`, { stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, cx, y - 8, '60°', { ...mitte, fill: C.INK });
  if (o.name) txt(s, 40, 40, o.name, { fill: C.L, 'font-weight': 600 });
  return gross(s, 19);
}

/** Einlaufweg vor dem Gewinde: Startpunkt des Meissels rechts vom Werkstück. */
export function einlauf(o: { name: string; ZE: string }): S {
  const s = blatt(370, 'Einlaufweg beim Gewindedrehen'), y = 200;
  futter(s, 60, y, 62);
  rect(s, 86, y - 62, 144, 124);
  rect(s, 230, y - 33, 22, 66);
  gewindeZapfen(s, 252, 440, y, 43);
  mittellinie(s, 14, y, 600, y);
  gewindemeissel(s, 540, y - 43, 30);
  geschw(s, 500, 70, 410, 70, 'f = P', 424, 54);
  massH(s, 440, 540, y + 100, o.ZE, y + 40, y - 40);
  txt(s, 350, y + 80, o.name, { ...mitte, fill: C.L, 'font-weight': 600 });
  txt(s, 520, y + 140, 'Startpunkt', { ...mitte, fill: C.GRAU });
  return gross(s, 19);
}

/** Drehzahl über Durchmesser bei fester Schnittgeschwindigkeit, begrenzt durch die Maschine. */
export function drehzahlGrenze(o: { vc: number; nmax: number; d?: number; dText?: string }): S {
  const s = blatt(380, 'Drehzahl über dem Durchmesser');
  const DM = 36, NM = 9000, X = (d: number) => 90 + (d / DM) * 510, Y = (n: number) => 320 - (n / NM) * 270, n = (d: number) => (o.vc * 1000) / (Math.PI * d);
  for (let i = 1; i <= 9; i++) { line(s, 90, Y(i * 1000), 600, Y(i * 1000), { stroke: '#d5dbe2' }); if (i % 2 === 0) txt(s, 80, Y(i * 1000) + 6, String(i * 1000), { 'text-anchor': 'end' }); }
  for (let i = 0; i <= DM; i += 6) { line(s, X(i), 50, X(i), 320, { stroke: '#d5dbe2' }); txt(s, X(i), 344, String(i), mitte); }
  line(s, 90, 320, 612, 320, BREIT); line(s, 90, 320, 90, 40, BREIT);
  txt(s, 600, 370, 'd in mm', { 'text-anchor': 'end' }); txt(s, 20, 30, 'n in 1/min');
  const dG = (o.vc * 1000) / (Math.PI * o.nmax), pkt = (a: number, b: number) => Array.from({ length: 41 }, (_, i) => a + ((b - a) * i) / 40).map((d) => `${X(d).toFixed(1)} ${Y(n(d)).toFixed(1)}`);
  pfad(s, `M ${pkt((o.vc * 1000) / (Math.PI * NM), dG).join(' L ')}`, { stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '7 5' });
  pfad(s, `M ${X(0)} ${Y(o.nmax)} L ${pkt(dG, DM).join(' L ')}`, { stroke: C.V, 'stroke-width': 4 });
  txt(s, X(14.5), Y(o.nmax) - 10, `n_max = ${o.nmax} 1/min`, { fill: C.V, 'font-weight': 600 });
  if (o.d) {
    const no = Math.min(n(o.d), o.nmax);
    line(s, X(o.d), 320, X(o.d), Y(no), { stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    s.append(el('circle', { cx: X(o.d), cy: Y(no), r: 7, fill: C.R }));
    if (o.dText) txt(s, X(o.d) + 10, 308, o.dText, { fill: C.R, 'font-weight': 600, stroke: 'white', 'stroke-width': 5, 'paint-order': 'stroke' });
  }
  return gross(s, 19);
}

/** Quer-Abstechen: Stange im Futter, Stechmeissel schräg (Einstellwinkel κ), das fertige Teil rechts. */
export function abstechen(o: { d?: string; l?: string; la?: string; kappa?: boolean } = {}): S {
  const s = blatt(390, 'Quer-Abstechen'), y = 230, R = 86, x = 330, b = 28, t = 40;
  futter(s, 70, y, R);
  rect(s, 96, y - R, x - 96, 2 * R);
  rect(s, x + b, y - R, 180, 2 * R);
  // Rille: Grund schräg, zum fertigen Teil hin tiefer
  poly(s, [[x, y - R + t - 9], [x + b, y - R + t], [x + b, y + R - t], [x, y + R - t + 9]], WS, BREIT);
  mittellinie(s, 14, y, 566, y);
  // Meissel im Start: Anlaufweg über dem Umfang
  const ys = y - R - 30;
  poly(s, [[x + 1, ys - 9], [x + b - 1, ys], [x + b - 1, 22], [x + 1, 22]], WZ);
  poly(s, [[x - 2, ys - 10], [x + b + 2, ys], [x + b + 2, ys - 20], [x - 2, ys - 20]], PLATTE);
  geschw(s, x - 26, 40, x - 26, 118, 'f', x - 54, 84);
  if (o.d) massV(s, y - R, y + R, 210, o.d, 220);
  if (o.l) {
    const xm = 590;
    for (const yy of [ys, y - R]) line(s, yy === ys ? x + b + 6 : 542, yy, xm + 6, yy);
    line(s, 570, y, xm + 6, y);
    line(s, xm, y - R, xm, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    line(s, xm, ys, xm, y - R, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, xm - 8, y - R / 2 + 6, o.l, { fill: C.L, 'text-anchor': 'end', stroke: 'white', 'stroke-width': 5, 'paint-order': 'stroke' });
    txt(s, xm - 8, ys + 22, o.la ?? 'l_a', { fill: C.L, 'text-anchor': 'end' });
  }
  if (o.kappa) txt(s, x + b + 12, ys - 14, 'Schneide um κ geneigt', { fill: C.INK });
  txt(s, 236, y + R + 34, 'Stange', { ...mitte, fill: C.GRAU }); txt(s, 448, y + R + 34, 'fertiges Teil', { ...mitte, fill: C.GRAU });
  return gross(s, 19);
}

/** Schnittgeschwindigkeit über dem Durchmesser bei fester Drehzahl (Gerade durch null). */
export function vcVerlauf(o: { d: number; vc: number; dr: number; vr: string }): S {
  const s = blatt(340, 'Schnittgeschwindigkeit über dem Durchmesser');
  const X = (d: number) => 90 + (d / o.d) * 460, Y = (v: number) => 280 - (v / o.vc) * 200;
  line(s, 90, 280, 600, 280, { ...BREIT, 'marker-end': ref(s, 'D') }); line(s, 90, 280, 90, 40, { ...BREIT, 'marker-end': ref(s, 'D') });
  line(s, X(0), Y(0), X(o.d), Y(o.vc), { stroke: C.V, 'stroke-width': 4 });
  for (const [d, v, c] of [[o.d, o.vc, C.GRAU], [o.dr, (o.vc * o.dr) / o.d, C.R]] as [number, number, string][]) {
    line(s, X(d), 280, X(d), Y(v), { stroke: c, 'stroke-dasharray': '6 4', 'stroke-width': 1.6 }); line(s, 90, Y(v), X(d), Y(v), { stroke: c, 'stroke-dasharray': '6 4', 'stroke-width': 1.6 });
    txt(s, X(d), 304, fmt(d), { ...mitte, fill: c, 'font-weight': 600 });
  }
  txt(s, 82, Y(o.vc) + 6, fmt(o.vc), { 'text-anchor': 'end' });
  txt(s, 82, Y((o.vc * o.dr) / o.d) + 6, o.vr, { 'text-anchor': 'end', fill: C.R, 'font-weight': 600 });
  txt(s, 20, 28, 'v_c in m/min'); txt(s, 600, 330, 'd in mm', { 'text-anchor': 'end' }); txt(s, 90, 330, 'Drehmitte', { fill: C.GRAU });
  return gross(s, 19);
}

/** Quer-Einstechen einer Nut, die breiter ist als die Platte. */
export function einstechen(o: { b: string; ap: string; l: string; la: string; d: string }): S {
  const s = blatt(400, 'Quer-Einstechen'), y = 220, R = 84, xa = 280, xb = 400, t = 40, pb = 46;
  futter(s, 60, y, R);
  rect(s, 86, y - R, xa - 86, 2 * R); rect(s, xa, y - R + t, xb - xa, 2 * (R - t)); rect(s, xb, y - R, 90, 2 * R);
  mittellinie(s, 14, y, 510, y);
  const ys = y - R - 34;
  poly(s, [[xa + 2, ys - 22], [xa + pb - 2, ys - 22], [xa + pb - 2, 24], [xa + 2, 24]], WZ);
  rect(s, xa, ys - 22, pb, 22, { fill: PLATTE });
  geschw(s, xa - 26, 36, xa - 26, 104, 'f', xa - 54, 76);
  // Schnittbreite a_p über der Platte rechts herausgezogen
  line(s, xa, y - R + t - 12, xa + pb, y - R + t - 12, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, xa + pb, ys + 2, xa + pb, y - R + t - 6);
  line(s, xa, ys + 2, xa, y - R);
  txt(s, xa + pb + 8, y - R + t - 6, o.ap, { fill: C.L });
  massH(s, xa, xb, y + R + 46, o.b, y + R + 2);
  massV(s, y - R, y + R, 190, o.d, 200);
  const xm = 570;
  line(s, xa + pb + 6, ys, xm + 6, ys); line(s, 494, y - R, xm + 6, y - R); line(s, xb + 2, y - R + t, xm + 6, y - R + t, { 'stroke-dasharray': '4 4' });
  line(s, xm, ys, xm, y - R, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, xm, y - R, xm, y - R + t, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, xm - 8, y - R - 11, o.la, { fill: C.L, 'text-anchor': 'end' }); txt(s, xm - 8, y - R + t - 13, o.l, { fill: C.L, 'text-anchor': 'end' });
  return gross(s, 18);
}

export type Teil = 'sechskant' | 'welle' | 'buchse' | 'stange' | 'bolzen' | 'ring';

/** Futter von vorne mit drei Backen. rund: verformter Ring. */
function backen(s: S, cx: number, cy: number, R: number, r: number) {
  s.append(el('circle', { cx, cy, r: R, fill: DUNKEL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: r + 4, fill: 'white', stroke: C.INK, 'stroke-width': 1.4 }));
  for (const w of [90, 210, 330]) s.append(el('rect', { x: cx + r, y: cy - 17, width: R - r - 8, height: 34, fill: WZ, stroke: C.INK, 'stroke-width': 1.6, transform: `rotate(${-w} ${cx} ${cy})` }));
}

/** Werkstück zur Frage «Welches Spannmittel?». */
export function teil(art: Teil): S {
  const s = blatt(250, 'Werkstück'), y = 120;
  if (art === 'sechskant') {
    const r = 56, h = r * 0.866;
    rect(s, 90, y - r, 260, 2 * r); for (const k of [-0.5, 0.5]) line(s, 90, y + k * r, 350, y + k * r, BREIT);
    mittellinie(s, 70, y, 370, y);
    poly(s, [0, 1, 2, 3, 4, 5].map((i) => [500 + r * Math.sin((i * Math.PI) / 3), y - r * Math.cos((i * Math.PI) / 3)] as Pt), WS, BREIT);
    mittellinie(s, 500 - h - 18, y, 500 + h + 18, y); mittellinie(s, 500, y - r - 16, 500, y + r + 16);
    txt(s, 320, 236, 'Sechskantstück, einzelne Teile', mitte);
  } else if (art === 'welle') {
    rect(s, 90, y - 38, 130, 76); rect(s, 220, y - 56, 200, 112); rect(s, 420, y - 38, 130, 76);
    mittellinie(s, 64, y, 576, y);
    txt(s, 320, 236, 'Welle: ganze Länge wird überdreht', mitte);
  } else if (art === 'buchse') {
    schnitt(s, `M 200 ${y - 70} H 440 V ${y - 38} H 200 Z`); schnitt(s, `M 200 ${y + 38} H 440 V ${y + 70} H 200 Z`);
    rect(s, 200, y - 38, 240, 76, { fill: 'white' }); mittellinie(s, 176, y, 464, y);
    txt(s, 320, 236, 'Buchse im Schnitt: Bohrung ist fertig', mitte);
  } else if (art === 'stange') {
    rect(s, 60, y - 20, 330, 40); rect(s, 390, y - 13, 150, 26); mittellinie(s, 40, y, 566, y);
    txt(s, 320, 236, 'Blanke dünne Stange, hohe Drehzahl', mitte);
  } else if (art === 'bolzen') {
    rect(s, 140, y - 40, 170, 80); rect(s, 310, y - 26, 170, 52); mittellinie(s, 116, y, 504, y);
    massH(s, 310, 480, y + 74, '40 ±0,02', y + 44, y + 30);
    txt(s, 320, 236, 'Bolzen ab Stange, enges Längenmass', mitte);
  } else {
    const cx = 320, cy = 112;
    backen(s, cx, cy, 104, 62);
    s.append(el('circle', { cx, cy, r: 62, fill: WS, stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx, cy, r: 50, fill: 'white', stroke: C.INK, 'stroke-width': 2 }));
    mittellinie(s, 200, cy, 440, cy); mittellinie(s, cx, 2, cx, 224);
    txt(s, 450, 60, 'dünner Ring'); txt(s, 450, 84, 'im Futter');
  }
  return gross(s, 19);
}

export type Spannmittel = 'backen' | 'spitzen' | 'dorn' | 'zug' | 'druck' | 'ring';

/** Spannmittel stark vereinfacht (Prinzip), Spannbewegung orange. */
export function spannmittel(art: Spannmittel): S {
  const s = blatt(280, 'Spannmittel'), y = 130, pfeil = (x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  if (art === 'backen') {
    const cx = 220, cy = 130, r = 48;
    backen(s, cx, cy, 116, r * 0.866);
    // Flächen des Sechskants stehen auf den Backen: Fläche oben, unten rechts, unten links
    poly(s, [30, 90, 150, 210, 270, 330].map((w) => [cx + r * Math.sin((w * Math.PI) / 180), cy - r * Math.cos((w * Math.PI) / 180)] as Pt), WS, BREIT);
    for (const w of [90, 210, 330]) { const c = Math.cos((w * Math.PI) / 180), q = -Math.sin((w * Math.PI) / 180); pfeil(cx + 106 * c, cy + 106 * q, cx + 62 * c, cy + 62 * q); }
    txt(s, 370, 90, 'Dreibackenfutter:'); txt(s, 370, 120, 'rund, 3-kant, 6-kant'); txt(s, 370, 150, 'Die Backen laufen'); txt(s, 370, 174, 'gemeinsam zur Mitte.');
  } else if (art === 'spitzen') {
    rect(s, 40, y - 58, 60, 116, { fill: DUNKEL });
    poly(s, [[100, y - 44], [126, y - 40], [126, y - 26], [100, y - 22]], C.INK); poly(s, [[100, y + 44], [126, y + 40], [126, y + 26], [100, y + 22]], C.INK);
    rect(s, 126, y - 40, 90, 80); rect(s, 216, y - 56, 180, 112); rect(s, 396, y - 40, 90, 80);
    poly(s, [[100, y - 16], [116, y - 16], [142, y], [116, y + 16], [100, y + 16]], WZ);
    poly(s, [[600, y - 26], [506, y - 26], [506, y - 18], [470, y], [506, y + 18], [506, y + 26], [600, y + 26]], WZ);
    mittellinie(s, 20, y, 620, y);
    pfeil(596, y - 60, 520, y - 60);
    txt(s, 40, 226, 'Stirnmitnehmer'); txt(s, 600, 226, 'Spitze im Reitstock', { 'text-anchor': 'end' });
    txt(s, 320, 262, 'Der ganze Umfang ist frei zum Drehen.', { ...mitte, fill: C.GRAU });
  } else if (art === 'dorn') {
    rect(s, 60, y - 60, 60, 120, { fill: DUNKEL });
    poly(s, [[120, y - 36], [440, y - 36], [440, y + 36], [120, y + 36]], WZ, BREIT);
    poly(s, [[440, y - 12], [280, y - 6], [280, y + 6], [440, y + 12]], 'white', BREIT);
    schnitt(s, `M 190 ${y - 72} H 420 V ${y - 36} H 190 Z`); schnitt(s, `M 190 ${y + 36} H 420 V ${y + 72} H 190 Z`);
    poly(s, [[300, y - 6], [440, y - 11], [500, y - 11], [500, y + 11], [440, y + 11], [300, y + 6]], DUNKEL);
    mittellinie(s, 40, y, 560, y);
    pfeil(590, y, 516, y); pfeil(240, y - 14, 240, y - 34); pfeil(240, y + 14, 240, y + 34);
    txt(s, 305, 236, 'Spanndorn: Der Kegel spreizt den Dorn', mitte); txt(s, 305, 262, 'in der fertigen Bohrung.', mitte);
  } else if (art === 'zug' || art === 'druck') {
    const zug = art === 'zug';
    // Obere und untere Hälfte im Schnitt: Hülse mit Kegel, Zange mit Kegel, Stange
    for (const k of [-1, 1]) {
      const Y = (r: number) => y + k * r;
      if (zug) {
        schnitt(s, `M 150 ${Y(94)} H 430 V ${Y(66)} L 330 ${Y(42)} H 150 Z`);
        poly(s, [[90, Y(42)], [330, Y(42)], [430, Y(66)], [446, Y(66)], [446, Y(20)], [90, Y(20)]], '#efc4ab', BREIT);
      } else {
        // Druckhülse schiebt von links über den Kegel, die Zange liegt vorne am festen Bund an
        schnitt(s, `M 150 ${Y(104)} H 480 V ${Y(20)} H 456 V ${Y(80)} H 150 Z`);
        poly(s, [[90, Y(80)], [410, Y(80)], [410, Y(66)], [320, Y(42)], [90, Y(42)]], '#f2e08a', BREIT);
        poly(s, [[230, Y(42)], [320, Y(42)], [410, Y(66)], [456, Y(66)], [456, Y(20)], [230, Y(20)]], '#efc4ab', BREIT);
      }
    }
    rect(s, 60, y - 20, 490, 40);
    mittellinie(s, 40, y, 580, y);
    if (zug) pfeil(140, y - 31, 80, y - 31); else pfeil(140, y - 61, 210, y - 61);
    txt(s, 320, 254, zug ? 'Zange wird in den Kegel gezogen, Stange wandert mit' : 'Druckhülse schiebt, Zange und Stange bleiben stehen', mitte);
  } else {
    // links gespannt (Ring nach innen gedrückt, Bohrung rund gedreht), rechts entspannt (Bohrung unrund)
    const welle = (cx: number, cy: number, r: number, a: number) => `M ${Array.from({ length: 73 }, (_, i) => { const w = (i * 5 * Math.PI) / 180, q = r + a * Math.sin(3 * w); return `${(cx + q * Math.cos(w)).toFixed(1)} ${(cy + q * Math.sin(w)).toFixed(1)}`; }).join(' L ')} Z`;
    const cy = 122;
    // sin(3w) mit y nach unten: Backen stehen bei Winkel −90°, 30°, 150° → dort sin(3w) = +1 → a negativ drückt ein
    pfad(s, welle(170, cy, 74, -6), { fill: WS, stroke: C.INK, 'stroke-width': 2 }); s.append(el('circle', { cx: 170, cy, r: 54, fill: 'white', stroke: C.INK, 'stroke-width': 2 }));
    for (const w of [-90, 30, 150]) { const c = Math.cos((w * Math.PI) / 180), q = Math.sin((w * Math.PI) / 180); line(s, 170 + 104 * c, cy + 104 * q, 170 + 70 * c, cy + 70 * q, { stroke: C.F, 'stroke-width': 4, 'marker-end': ref(s, 'F') }); }
    s.append(el('circle', { cx: 470, cy, r: 74, fill: WS, stroke: C.INK, 'stroke-width': 2 }));
    pfad(s, welle(470, cy, 54, 6), { fill: 'white', stroke: C.INK, 'stroke-width': 2 });
    s.append(el('circle', { cx: 470, cy, r: 54, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '5 4' }));
    txt(s, 170, 238, 'gespannt:', mitte); txt(s, 170, 264, 'Bohrung rund', mitte); txt(s, 470, 238, 'ausgespannt:', mitte); txt(s, 470, 264, 'Bohrung unrund', mitte);
  }
  return gross(s, 19);
}

export type Baugruppe = 'spindelstock' | 'bett' | 'reitstock' | 'plan' | 'ober' | 'leit';
export const BAUGRUPPEN: { id: Baugruppe; name: string; aufgabe: string }[] = [
  { id: 'spindelstock', name: 'Spindelstock', aufgabe: 'lagert die Arbeitsspindel mit dem Futter' },
  { id: 'bett', name: 'Maschinenbett', aufgabe: 'trägt alles, steif und schwingungsdämpfend' },
  { id: 'reitstock', name: 'Reitstock', aufgabe: 'stützt lange Werkstücke mit der Spitze' },
  { id: 'plan', name: 'Planschlitten', aufgabe: 'bewegt den Meissel quer zur Drehachse' },
  { id: 'ober', name: 'Oberschlitten', aufgabe: 'trägt die Spannvorrichtung für den Meissel' },
  { id: 'leit', name: 'Leitspindel', aufgabe: 'macht mit der Schlossmutter f = P' },
];

/** Universaldrehmaschine von vorne, vereinfacht. hervor = Baugruppe mit gelber Fläche und «?». namen = beschriften. */
export function drehmaschine(o: { hervor?: Baugruppe; namen?: boolean } = {}): S {
  const s = blatt(390, 'Universaldrehmaschine'), F = (b: Baugruppe, n: string) => ({ fill: o.hervor === b ? '#ffd84d' : n });
  // Unterbau, Bett, Leitspindel
  rect(s, 40, 290, 120, 60, { fill: '#c9ced6' }); rect(s, 490, 290, 110, 60, { fill: '#c9ced6' });
  rect(s, 40, 232, 560, 58, F('bett', '#c3d3c8'));
  rect(s, 160, 262, 430, 10, F('leit', '#eef1f4'));
  for (let x = 170; x < 586; x += 12) line(s, x, 272, x + 6, 262);
  // Spindelstock mit Futter und Werkstück
  rect(s, 40, 92, 130, 140, F('spindelstock', '#a9bfd8'));
  rect(s, 170, 112, 26, 96, { fill: DUNKEL }); rect(s, 196, 118, 18, 24, { fill: C.INK }); rect(s, 196, 178, 18, 24, { fill: C.INK });
  rect(s, 196, 142, 244, 36);
  // Reitstock mit Spitze
  poly(s, [[480, 232], [486, 190], [486, 128], [590, 128], [590, 190], [596, 232]], F('reitstock', '#a9bfd8').fill, BREIT);
  poly(s, [[486, 148], [462, 148], [436, 160], [462, 172], [486, 172]], WZ);
  mittellinie(s, 20, 160, 616, 160);
  // Bettschlitten mit Schlosskasten vor dem Bett, darüber Planschlitten, Oberschlitten, Meisselhalter
  rect(s, 272, 218, 130, 82, { fill: '#d9dee4' });
  s.append(el('circle', { cx: 302, cy: 276, r: 14, fill: 'white', stroke: C.INK, 'stroke-width': 2 }));
  rect(s, 296, 200, 82, 18, F('plan', '#b9c3cf'));
  s.append(el('circle', { cx: 337, cy: 209, r: 5, fill: 'white', stroke: C.INK, 'stroke-width': 1.4 }));
  rect(s, 306, 184, 90, 16, F('ober', '#9fb0c2'));
  rect(s, 318, 152, 34, 32, { fill: WZ });
  const ort: Record<Baugruppe, [number, number, number, number]> = { spindelstock: [105, 60, 105, 100], bett: [240, 372, 220, 284], reitstock: [540, 60, 540, 134], plan: [250, 60, 304, 208], ober: [400, 60, 384, 190], leit: [450, 372, 440, 268] };
  for (const b of BAUGRUPPEN) {
    if (!o.namen && o.hervor !== b.id) continue;
    const [x, y, xz, yz] = ort[b.id];
    line(s, x, y > 300 ? y - 18 : y + 6, xz, yz, { stroke: C.R, 'stroke-width': 1.8 }); s.append(el('circle', { cx: xz, cy: yz, r: 4, fill: C.R }));
    txt(s, x, y, o.namen ? b.name : '?', { ...mitte, fill: C.R, 'font-weight': 700, ...(o.namen ? {} : { 'font-size': 30 }) });
  }
  return gross(s, 19);
}
