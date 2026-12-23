// Karte «Masse setzen: Platten und Frästeile». Eigene Teile und Masse.
// Regeln: Normen-Auszug S. 57–60 (Mass- und Hilfslinien), S. 63 (Senkungen), S. 65 (Parallel- und laufende Bemassung),
// Tabellenbuch S. 77, 78, 80, 82, 83, TopDesign S. 78 (verdeckte Kanten), 81–83 (Bezugskanten, symmetrische Teile).
// Referenz Bildkatalog: K0794 (Flansch, Ansicht und Schnitt), K0973 (Platte mit abgesetzten Bohrungen im Schnitt), K0469 (Langloch).
import { task, type MassDef, type MassLage, type MassOrt, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { C, LB, blatt, el, gross, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const KANTE = LB.breit + 0.4, FUELL = '#eef2f7', FS = 18, KREUZ = 9;

// ---------- Bausteine ----------
const poly = (s: S, p: number[][], fill: string = FUELL) =>
  s.append(el('polygon', { points: p.map((q) => q.map((v) => +v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
const kante = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': KANTE });
const verdeckt = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': 1.4, 'stroke-dasharray': '9 4' });
/** Bohrung in der Draufsicht mit Mittellinienkreuz. */
function loch(s: S, x: number, y: number, r: number) {
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': KANTE }));
  mittellinie(s, x - r - KREUZ, y, x + r + KREUZ, y);
  mittellinie(s, x, y - r - KREUZ, x, y + r + KREUZ);
}
const breite = (t: string) => [...t].length * 10.2 + 4;
/** Hinweislinie mit Pfeil auf den Kreis (Richtung Mitte) und waagrechter Bezugslinie ab dem Knick (kx, ky). */
function hinweis(s: S, x: number, y: number, r: number, kx: number, ky: number, t: string, platz = t) {
  const e = Math.hypot(kx - x, ky - y), w = breite(platz) * (kx < x ? -1 : 1);
  line(s, kx, ky, x + ((kx - x) * r) / e, y + ((ky - y) * r) / e, { 'marker-end': ref(s, 'D') });
  line(s, kx, ky, kx + w, ky);
  if (t) txt(s, kx + w / 2, ky - 5, t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.L });
}
const text = (s: S, x: number, y: number, t: string) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.L });
/** Schmale Schraffur unter 45°. */
function schraffur(s: S): string {
  const id = `${s.getAttribute('data-mid')}bp`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
    el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 1 })));
  return `url(#${id})`;
}
const flaeche = (s: S, p: number[][], fill: string) => s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: 'none' }));

const H = (x1: number, x2: number, y: number, ya: number, yb = ya): MassLage => ({ art: 'h', x1, x2, y, ya, yb });
/** Senkrechtes Mass mit eigener Masshilfslinie oben (xa1) und unten (xa2). `rand` = Kante, ab der massV zeichnet. */
const V = (y1: number, y2: number, x: number, rand: number, xa1 = rand, xa2 = rand): MassLage => ({
  art: 'frei', x, y: (y1 + y2) / 2,
  zeichne: (s, t) => {
    if (xa1 !== rand) line(s, xa1, y1, rand, y1);
    if (xa2 !== rand) line(s, xa2, y2, rand, y2);
    massV(s, y1, y2, x, t, rand);
  },
});
const ort = (id: string, lage: MassLage, msg: string, tipp?: [number, number]): MassOrt => ({ id, lage, msg, tipp });
const mass = (id: string, label: string | number, richtig: string[], warum: string, o: { name?: string; msg?: Record<string, string> } = {}): MassDef => ({ id, label: String(label), richtig, warum, ...o });

/** Einfaches Raumbild: Profil vorne, Tiefe schräg nach rechts oben. Kantenliste von unten nach oben sortiert. */
function raum(s: S, p: number[][], dx: number, dy: number) {
  const flaechen = p.map((a, i) => ({ a, b: p[(i + 1) % p.length] }))
    // Umlauf im Uhrzeigersinn (y nach unten): Aussennormale = (dy, −dx) der Kante; sichtbar, wenn sie nach oben oder rechts zeigt
    .filter(({ a, b }) => (b[1] - a[1]) * dx + (b[0] - a[0]) * dy > 0)
    .sort((u, w) => Math.max(w.a[1], w.b[1]) - Math.max(u.a[1], u.b[1]));
  for (const { a, b } of flaechen) poly(s, [a, b, [b[0] + dx, b[1] - dy], [a[0] + dx, a[1] - dy]], a[1] === b[1] ? '#f7f9fc' : '#d5dde7');
  poly(s, p);
}

// ---------- bp1: Platte mit zwei Bohrungen, Parallelbemassung ----------
interface P1 { L: number; H: number; a: [number, number, number]; b: [number, number, number]; ta: [number, number]; tb: [number, number]; tt: [number, number]; re: boolean }
const PLATTE: Omit<P1, 're'>[] = [
  { L: 56, H: 40, a: [15, 12, 8], b: [38, 24, 12], ta: [19, 18], tb: [43, 32], tt: [9, 33] },
  { L: 58, H: 38, a: [14, 25, 10], b: [40, 12, 8], ta: [19, 31], tb: [44, 18], tt: [49, 31] },
  { L: 54, H: 36, a: [16, 11, 8], b: [38, 23, 10], ta: [20, 16.5], tb: [42, 29], tt: [9, 29] },
];
function bp1(p: P1) {
  const k = 5.5, yo = 90, yu = yo + p.H * k, x0 = p.re ? 455 : 185, r = p.re ? -1 : 1;
  const X = (v: number) => x0 + r * v * k, Y = (v: number) => yu - v * k;
  const basis = () => {
    const s = blatt(yu + 170, 'Platte mit zwei Bohrungen');
    poly(s, [[X(0), yo], [X(p.L), yo], [X(p.L), yu], [X(0), yu]]);
    // Massbezugskanten farbig, wie in der Prüfung verlangt
    line(s, X(0), yo, X(0), yu, { stroke: C.V, 'stroke-width': 4.5 });
    line(s, X(0), yu, X(p.L), yu, { stroke: C.V, 'stroke-width': 4.5 });
    for (const [q, t] of [[p.a, p.ta], [p.b, p.tb]] as const) {
      loch(s, X(q[0]), Y(q[1]), (q[2] / 2) * k);
      // Text immer nach rechts lesbar, auch gespiegelt
      hinweis(s, X(q[0]), Y(q[1]), (q[2] / 2) * k, X(t[0]), Y(t[1]), `⌀${q[2]}`);
    }
    text(s, X(p.tt[0]), Y(p.tt[1]) + 6, 't = 3');
    return s;
  };
  const seite = X(0) - r * 34, st = 32, ra = (p.a[2] / 2) * k + KREUZ, rb = (p.b[2] / 2) * k + KREUZ;
  const aUnten = p.a[1] < p.b[1];
  const yL = (i: number) => yu + 34 + i * st, xL = (i: number) => seite - r * i * st;
  const hoch = aUnten ? p.b : p.a, rh = aUnten ? rb : ra;
  const vOrt = (q: [number, number, number], i: number, rq: number) => V(Y(q[1]), yu, xL(i), X(0), X(q[0]) - r * rq, X(0));
  const orte = [
    ort('xa', H(X(0), X(p.a[0]), yL(0), yu, Y(p.a[1]) + ra), 'Hier sitzt die Lage der ersten Lochmitte.'),
    ort('xb', H(X(0), X(p.b[0]), yL(1), yu, Y(p.b[1]) + rb), 'Hier sitzt die Lage der zweiten Lochmitte.'),
    ort('L', H(X(0), X(p.L), yL(2), yu), 'Hier sitzt die ganze Länge der Platte.'),
    ort('ya', vOrt(p.a, aUnten ? 0 : 1, ra), 'Diese Masslinie misst die Höhe der Lochmitte, die näher bei der Seitenkante liegt.'),
    ort('yb', vOrt(p.b, aUnten ? 1 : 0, rb), 'Diese Masslinie misst die Höhe der Lochmitte, die weiter von der Seitenkante weg liegt.'),
    ort('H', V(yo, yu, xL(2), X(0)), 'Hier sitzt die ganze Höhe der Platte.'),
    ort('rand', H(X(0), X(p.a[0] - p.a[2] / 2), yo - 34, yo, Y(p.a[1])), 'Diese Masslinie endet am Lochrand. Bohrungen bemasst man bis zur Mitte.'),
    ort('kette', H(X(p.a[0]), X(p.b[0]), yo - 34, Y(p.a[1]) - ra, Y(p.b[1]) - rb), 'Das ist der Abstand von Loch zu Loch. Bei der Parallelbemassung starten alle Masse an der Bezugskante.'),
    ort('oben', V(yo, Y(hoch[1]), X(p.L) + r * 38, X(p.L), X(p.L), X(hoch[0]) + r * rh), 'Diese Masslinie startet an der oberen Kante. Das ist nicht die Bezugskante.'),
  ];
  const masse = [
    mass('L', p.L, ['L'], 'Gesamtlänge: das grösste Mass liegt aussen.'),
    mass('H', p.H, ['H'], 'Gesamthöhe: das grösste Mass liegt aussen.'),
    mass('xa', p.a[0], ['xa'], 'Von der Bezugskante bis zur Lochmitte. Das kleinste Mass liegt innen.'),
    mass('xb', p.b[0], ['xb'], 'Auch das zweite Loch bemasst man ab der gleichen Bezugskante.'),
    mass('ya', p.a[1], ['ya'], 'Höhe der Lochmitte ab der unteren Bezugskante.'),
    mass('yb', p.b[1], ['yb'], 'Höhe der zweiten Lochmitte, wieder ab der unteren Bezugskante.'),
    mass('k', p.b[0] - p.a[0], [], `Der Lochabstand ergibt sich aus ${p.b[0]} − ${p.a[0]}. Zusätzlich eingetragen wäre er doppelt bemasst.`),
  ];
  return { basis, orte, masse };
}

// ---------- bp2: symmetrisches Blech mit Ausschnitt ----------
interface P2 { W: number; H: number; a: number; h: number; b: number; t: number; d: number }
function bp2(p: P2) {
  const k = 320 / p.W, xm = 330, yo = 110, yu = yo + p.H * k;
  const X = (v: number) => xm + v * k, Y = (v: number) => yu - v * k, r = (p.d / 2) * k;
  const w = p.W / 2, n = p.b / 2, boden = p.H - p.t;
  const basis = () => {
    const s = blatt(yu + 110, 'Symmetrisches Blech');
    // Flaches Blech, kein Drehteil: am Ausschnitt gibt es keine Absatzkante. Darum als Pfad (der Bild-Check hält symmetrische Polygone für Wellen).
    s.append(el('path', { d: `M${X(-w)},${yo} H${X(-n)} V${Y(boden)} H${X(n)} V${yo} H${X(w)} V${yu} H${X(-w)} Z`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
    for (const v of [-1, 1]) loch(s, X((v * p.a) / 2), Y(p.h), r);
    mittellinie(s, xm, yo - 14, xm, yu + 14);
    hinweis(s, X(-p.a / 2), Y(p.h), r, X(-p.a / 2) + 32, Y(p.h) - 24, `2× ⌀${p.d}`);
    text(s, X(-p.a / 2), yo + 26, 't = 2');
    return s;
  };
  const xl = X(-w), xr = X(w);
  const orte = [
    ort('a', H(X(-p.a / 2), X(p.a / 2), yu + 36, Y(p.h) + r + KREUZ), 'Diese Masslinie misst von Lochmitte zu Lochmitte.', [X(-p.a / 4), yu + 36]),
    ort('W', H(xl, xr, yu + 68, yu), 'Diese Masslinie misst die ganze Breite.', [X(p.a / 4), yu + 68]),
    ort('b', H(X(-n), X(n), yo - 34, yo), 'Diese Masslinie misst die Breite des Ausschnitts.', [X(n / 2) - 2, yo - 34]),
    ort('halb', H(xl, xm, yo - 70, yo, yo - 14), 'Diese Masslinie misst vom Rand bis zur Mittellinie. Die Lage der Mittellinie bemasst man nicht.'),
    ort('randloch', H(xl, X(-p.a / 2), yo - 34, yo, Y(p.h) - r - KREUZ), 'Diese Masslinie misst vom Rand zum Loch. Bei symmetrischen Teilen zählt der Abstand von Loch zu Loch.'),
    ort('h', V(Y(p.h), yu, xl - 34, xl, X(-p.a / 2) - r - KREUZ, xl), 'Diese Masslinie misst die Höhe der Lochmitten.'),
    ort('H', V(yo, yu, xl - 68, xl), 'Diese Masslinie misst die ganze Höhe.'),
    ort('t', V(yo, Y(boden), xr + 40, xr, xr, X(n)), 'Diese Masslinie misst die Tiefe des Ausschnitts.'),
    ort('steg', V(Y(boden), yu, xr + 40, xr, X(n), xr), 'Diese Masslinie misst das Material unter dem Ausschnitt.'),
  ];
  const masse = [
    mass('W', p.W, ['W'], 'Gesamtbreite: aussen angeordnet.'),
    mass('H', p.H, ['H'], 'Gesamthöhe: aussen angeordnet.'),
    mass('a', p.a, ['a'], 'Die Löcher liegen symmetrisch. Ein Mass von Mitte zu Mitte genügt.'),
    mass('h', p.h, ['h'], 'Höhe der Lochmitten ab der unteren Kante. Es gilt für beide Löcher.'),
    mass('b', p.b, ['b'], 'Breite des Ausschnitts, symmetrisch zur Mittellinie.'),
    mass('t', p.t, ['t'], 'Tiefe des Ausschnitts ab der oberen Kante.'),
    mass('m', w, [], 'Das halbe Mass braucht es nicht. Die Mittellinie sagt schon: Das Teil ist symmetrisch.'),
  ];
  return { basis, orte, masse };
}

// ---------- bp3: Block mit Nut in zwei Ansichten ----------
interface P3 { B: number; H: number; T: number; a: number; b: number; t: number }
function bp3(p: P3) {
  const k = 3.6, x0 = 150, yo = 90, yu = yo + p.H * k, x1 = x0 + p.B * k, x2 = x1 + 76, x3 = x2 + p.T * k, yn = yo + p.t * k;
  const n1 = x0 + p.a * k, n2 = n1 + p.b * k;
  const basis = () => {
    const s = blatt(yu + 70, 'Block mit Nut in Vorderansicht und Seitenansicht');
    poly(s, [[x0, yo], [n1, yo], [n1, yn], [n2, yn], [n2, yo], [x1, yo], [x1, yu], [x0, yu]]);
    poly(s, [[x2, yo], [x3, yo], [x3, yu], [x2, yu]]);
    verdeckt(s, x2, yn, x3, yn);
    return s;
  };
  const orte = [
    ort('B', H(x0, x1, yu + 36, yu), 'Diese Masslinie misst die ganze Breite.'),
    ort('H', V(yo, yu, x0 - 36, x0), 'Diese Masslinie misst die ganze Höhe.'),
    ort('T', H(x2, x3, yu + 36, yu), 'Diese Masslinie misst die Tiefe des Blocks.'),
    ort('a', H(x0, n1, yo - 36, yo), 'Diese Masslinie misst von der linken Kante bis zur Nut.'),
    ort('b', H(n1, n2, yo - 36, yo), 'Diese Masslinie misst die Breite der Nut.'),
    ort('rest', H(n2, x1, yo - 36, yo), 'Diese Masslinie misst das Stück rechts der Nut. Mit diesem Mass wäre die Masskette geschlossen.'),
    ort('t', V(yo, yn, x1 + 38, x1, x1, n2), 'Diese Masslinie misst die Tiefe der Nut.'),
    ort('steg', V(yn, yu, x1 + 38, x1, n2, x1), 'Diese Masslinie misst das Material unter der Nut.'),
    ort('tv', V(yo, yn, x3 + 36, x3), 'Diese Masslinie sitzt an einer verdeckten Kante. Bemasse dort, wo man die Form der Nut sieht.'),
  ];
  const rest = p.B - p.a - p.b;
  const masse = [
    mass('B', p.B, ['B'], 'Gesamtbreite in der Vorderansicht.'),
    mass('H', p.H, ['H'], 'Gesamthöhe des Blocks.'),
    mass('T', p.T, ['T'], 'Die Tiefe sieht man nur in der Seitenansicht.'),
    mass('a', p.a, ['a'], 'Lage der Nut ab der linken Bezugskante.'),
    mass('b', p.b, ['b'], 'Breite der Nut dort, wo man ihre Form sieht.'),
    mass('t', p.t, ['t'], 'Tiefe der Nut in der Vorderansicht. In der Seitenansicht ist der Nutgrund verdeckt.'),
    mass('r', rest, [], `${rest} ergibt sich aus ${p.B} − ${p.a} − ${p.b}. Eine geschlossene Masskette vermeidet man.`),
  ];
  const raumbild = () => {
    const s = blatt(230, 'Raumbild des Blocks mit Nut'), m = 3.6, X = (v: number) => 180 + v * m, Y = (v: number) => 205 - v * m;
    raum(s, [[0, 0], [0, p.H], [p.a, p.H], [p.a, p.H - p.t], [p.a + p.b, p.H - p.t], [p.a + p.b, p.H], [p.B, p.H], [p.B, 0]].map(([x, y]) => [X(x), Y(y)]), p.T * m * 0.55, p.T * m * 0.42);
    return s;
  };
  return { basis, orte, masse, raumbild };
}

// ---------- bp4: Winkelstück mit Bohrung in zwei Ansichten ----------
interface P4 { L: number; H: number; T: number; s1: number; s2: number; x: number; d: number }
function bp4(p: P4) {
  const k = 4.4, x0 = 170, yo = 80, yu = yo + p.H * k, X = (v: number) => x0 + v * k, x1 = X(p.L);
  const yd = yu + 84, ye = yd + p.T * k, ym = (yd + ye) / 2, r = (p.d / 2) * k, yf = yu - p.s1 * k, xm = X(p.x);
  const basis = () => {
    const s = blatt(ye + 100, 'Winkelstück in Vorderansicht und Draufsicht');
    poly(s, [[x0, yo], [X(p.s2), yo], [X(p.s2), yf], [x1, yf], [x1, yu], [x0, yu]]);
    verdeckt(s, xm - r, yf, xm - r, yu);
    verdeckt(s, xm + r, yf, xm + r, yu);
    mittellinie(s, xm, yf - 10, xm, yu + 10);
    poly(s, [[x0, yd], [x1, yd], [x1, ye], [x0, ye]]);
    kante(s, X(p.s2), yd, X(p.s2), ye);
    mittellinie(s, x0 - 12, ym, x1 + 12, ym);
    s.append(el('circle', { cx: xm, cy: ym, r, fill: '#fff', stroke: C.INK, 'stroke-width': KANTE }));
    mittellinie(s, xm - r - KREUZ, ym, xm + r + KREUZ, ym);
    mittellinie(s, xm, ym - r - KREUZ, xm, ym + r + KREUZ);
    return s;
  };
  const kx = x1 + 22, ky = yd - 8, dl = `⌀${p.d}`;
  const orte: MassOrt[] = [
    ort('H', V(yo, yu, x0 - 40, x0), 'Diese Masslinie misst die ganze Höhe.'),
    ort('s2', H(x0, X(p.s2), yo - 34, yo), 'Diese Masslinie misst die Dicke des senkrechten Schenkels.'),
    ort('s1', V(yf, yu, x1 + 38, x1), 'Diese Masslinie misst die Dicke des waagrechten Schenkels.'),
    ort('oben', V(yo, yf, x1 + 38, x1, X(p.s2), x1), 'Diese Masslinie misst vom waagrechten Schenkel bis ganz oben. Mit diesem Mass wäre die Höhe doppelt bestimmt.'),
    ort('dv', H(xm - r, xm + r, yu + 34, yu), 'Diese Masslinie sitzt an verdeckten Kanten. Bemasse die Bohrung dort, wo du den Kreis siehst.'),
    ort('d', {
      art: 'frei', x: kx + 26, y: ky - 12,
      zeichne: (s, t) => hinweis(s, xm, ym, r, kx, ky, t, dl),
    }, 'Diese Hinweislinie zeigt auf den Kreis der Bohrung.'),
    ort('x', H(x0, xm, ye + 34, ye, ym + r + KREUZ), 'Diese Masslinie misst von der linken Kante bis zur Lochmitte.'),
    ort('rx', H(xm, x1, ye + 34, ym + r + KREUZ, ye), 'Diese Masslinie startet an der rechten Kante. Die Bezugskante liegt links.'),
    ort('L', H(x0, x1, ye + 66, ye), 'Diese Masslinie misst die ganze Länge.'),
    ort('T', V(yd, ye, x0 - 40, x0), 'Diese Masslinie misst die Tiefe des Winkelstücks.'),
  ];
  const masse = [
    mass('H', p.H, ['H'], 'Gesamthöhe in der Vorderansicht.'),
    mass('s1', p.s1, ['s1'], 'Dicke des waagrechten Schenkels. Die L-Form sieht man nur in der Vorderansicht.'),
    mass('s2', p.s2, ['s2'], 'Dicke des senkrechten Schenkels, auch bei der L-Form.'),
    mass('d', dl, ['d'], 'Den Kreis sieht man in der Draufsicht. In der Vorderansicht wären es verdeckte Kanten.'),
    mass('x', p.x, ['x'], 'Lage der Lochmitte ab der linken Bezugskante, in der Ansicht mit dem Kreis.'),
    mass('L', p.L, ['L'], 'Gesamtlänge: aussen, unter dem kleineren Mass.'),
    mass('T', p.T, ['T'], 'Die Tiefe sieht man nur in der Draufsicht. Die Bohrung liegt auf der Mittellinie.'),
    mass('o', p.H - p.s1, [], `${p.H - p.s1} ergibt sich aus ${p.H} − ${p.s1}. Ein drittes Mass in der Kette wäre doppelt bemasst.`),
  ];
  const raumbild = () => {
    const s = blatt(240, 'Raumbild des Winkelstücks'), m = 3.3, dx = p.T * m * 0.55, dy = p.T * m * 0.42, Xr = (v: number) => 190 + v * m, Y = (v: number) => 220 - v * m;
    raum(s, [[0, 0], [0, p.H], [p.s2, p.H], [p.s2, p.s1], [p.L, p.s1], [p.L, 0]].map(([x, y]) => [Xr(x), Y(y)]), dx, dy);
    // Bohrung in der oberen Fläche des waagrechten Schenkels: Kreis in der schrägen Ebene
    const cx = Xr(p.x) + dx / 2, cy = Y(p.s1) - dy / 2, q = (p.d / 2) * m;
    s.append(el('polygon', {
      points: Array.from({ length: 40 }, (_, i) => { const w = (i * Math.PI) / 20; return `${(cx + q * Math.cos(w) + q * Math.sin(w) * 0.55).toFixed(1)},${(cy - q * Math.sin(w) * 0.42).toFixed(1)}`; }).join(' '),
      fill: '#5a6673', stroke: C.INK, 'stroke-width': KANTE,
    }));
    return s;
  };
  return { basis, orte, masse, raumbild };
}

// ---------- bp5: Langloch, zwei Arten ----------
interface P5 { L: number; H: number; x: number; y: number; a: number; b: number; art: 'mitte' | 'total' }
function bp5(p: P5) {
  const k = 330 / p.L, x0 = 180, yo = 100, yu = yo + p.H * k, X = (v: number) => x0 + v * k, Y = (v: number) => yu - v * k, x1 = X(p.L);
  const r = (p.b / 2) * k, cy = Y(p.y), c1 = X(p.x), c2 = X(p.x + p.a), mitte = p.art === 'mitte';
  const basis = () => {
    const s = blatt(yu + 115, 'Platte mit Langloch');
    poly(s, [[x0, yo], [x1, yo], [x1, yu], [x0, yu]]);
    s.append(el('path', { d: `M${c1},${cy - r} L${c2},${cy - r} A${r},${r} 0 0 1 ${c2},${cy + r} L${c1},${cy + r} A${r},${r} 0 0 1 ${c1},${cy - r} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': KANTE }));
    mittellinie(s, c1 - r - KREUZ, cy, c2 + r + KREUZ, cy);
    for (const c of [c1, c2]) mittellinie(s, c, cy - r - KREUZ, c, cy + r + KREUZ);
    text(s, X(p.L - 9), yo + 28, 't = 4');
    return s;
  };
  const e = p.x - p.b / 2, ges = p.a + p.b;
  const m1 = mitte ? 'Hier ist das Langloch bis zu den Mitten der Bogen bemasst.' : 'Diese Masslinie geht bis zu den Mitten der Bogen. Verlangt sind Masse bis zu den Enden des Langlochs.';
  const m2 = mitte ? 'Diese Masslinie geht bis zu den Enden des Langlochs. Verlangt ist der Mittenabstand.' : 'Hier ist das Langloch über die ganze Länge bemasst.';
  const orte = [
    ort('xm', H(x0, c1, yu + 36, yu, cy + r + KREUZ), m1),
    ort('am', H(c1, c2, yu + 36, cy + r + KREUZ), m1),
    ort('xe', H(x0, c1 - r, yo - 36, yo, cy), m2),
    ort('ae', H(c1 - r, c2 + r, yo - 36, cy), m2),
    ort('L', H(x0, x1, yu + 70, yu), 'Diese Masslinie misst die ganze Länge der Platte.'),
    ort('y', V(cy, yu, x0 - 36, x0, c1 - r - KREUZ, x0), 'Diese Masslinie misst die Höhe der Mittellinie des Langlochs.'),
    ort('H', V(yo, yu, x0 - 70, x0), 'Diese Masslinie misst die ganze Höhe der Platte.'),
    ort('b', V(cy - r, cy + r, x1 + 38, x1, c2, c2), 'Diese Masslinie misst die Breite des Langlochs.'),
    ort('rand', V(cy + r, yu, x1 + 38, x1, c2, x1), 'Diese Masslinie endet am Rand des Langlochs. Die Höhe gibt man bis zur Mittellinie an.'),
  ];
  const masse = [
    mass('L', p.L, ['L'], 'Gesamtlänge der Platte: aussen.'),
    mass('H', p.H, ['H'], 'Gesamthöhe der Platte: aussen.'),
    mass('y', p.y, ['y'], 'Höhe der Mittellinie des Langlochs ab der unteren Kante.'),
    mass('b', p.b, ['b'], 'Breite des Langlochs. Sie passt zum Fräser und legt auch die Bogen fest.'),
    ...(mitte
      ? [mass('x', p.x, ['xm'], 'Lage der ersten Bogenmitte. Dort taucht der Fräser ein.'), mass('a', p.a, ['am'], 'Mittenabstand: So weit fährt der Fräser.'),
        mass('u', ges, [], `Die ganze Länge ergibt sich aus ${p.a} + ${p.b}. Beide Arten zusammen wären doppelt bemasst.`)]
      : [mass('x', e, ['xe'], 'Lage vom Anfang des Langlochs ab der linken Kante.'), mass('a', ges, ['ae'], 'Ganze Länge des Langlochs von Ende zu Ende.'),
        mass('u', p.a, [], `Der Mittenabstand ergibt sich aus ${ges} − ${p.b}. Beide Arten zusammen wären doppelt bemasst.`)]),
  ];
  return { basis, orte, masse };
}

// ---------- bp6: Flansch mit Lochkreis ----------
interface P6 { D: number; k: number; d: number; l: number; s: number; w: number; t: number }
function bp6(p: P6) {
  const m = 189 / p.D, cy = 170, R = (p.D / 2) * m, rk = (p.k / 2) * m, rd = (p.d / 2) * m, rl = (p.l / 2) * m, rs = (p.s / 2) * m;
  const x0 = 170, x1 = x0 + p.t * m, cx = x1 + 62 + R, u = (p.w * Math.PI) / 180, sx = cx + rk * Math.sin(u), sy = cy - rk * Math.cos(u);
  const basis = () => {
    const s = blatt(cy + R + 80, 'Flansch im Schnitt und in der Ansicht');
    const hat = schraffur(s);
    flaeche(s, [[x0, cy - R], [x1, cy - R], [x1, cy + R], [x0, cy + R]], hat);
    for (const [y, r] of [[cy - rk, rl], [cy, rd], [cy + rk, rl]]) {
      flaeche(s, [[x0, y - r], [x1, y - r], [x1, y + r], [x0, y + r]], '#fff');
      kante(s, x0, y - r, x1, y - r); kante(s, x0, y + r, x1, y + r);
      mittellinie(s, x0 - 10, y, x1 + 10, y);
    }
    poly(s, [[x0, cy - R], [x1, cy - R], [x1, cy + R], [x0, cy + R]], 'none');
    s.append(el('circle', { cx, cy, r: R, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE }), el('circle', { cx, cy, r: rd, fill: '#fff', stroke: C.INK, 'stroke-width': KANTE }));
    for (const [x, y, r] of [[cx, cy - rk, rl], [cx + rk, cy, rl], [cx, cy + rk, rl], [cx - rk, cy, rl], [sx, sy, rs]]) s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': KANTE }));
    s.append(el('circle', { cx, cy, r: rk, fill: 'none', stroke: C.GRAU, 'stroke-width': LB.schmal, 'stroke-dasharray': strichpunkt(2 * Math.PI * rk, { zu: true }) }));
    mittellinie(s, cx - R - 10, cy, cx + R + 10, cy);
    mittellinie(s, cx, cy - R - 10, cx, cy + R + 10);
    line(s, cx + (rk - rs - 6) * Math.sin(u), cy - (rk - rs - 6) * Math.cos(u), cx + (rk + rs + 6) * Math.sin(u), cy - (rk + rs + 6) * Math.cos(u), { stroke: C.GRAU });
    return s;
  };
  const RB = R + 24, pol = (r: number, w: number): [number, number] => [cx + r * Math.sin(w), cy - r * Math.cos(w)];
  const winkel = (s: S, t: string) => {
    const [a1, b1] = pol(RB, 0), [a2, b2] = pol(RB, u), [g, f] = pol(rk + rs + 6, u), [g2, f2] = pol(RB + 6, u);
    line(s, cx, cy - R - 10, cx, cy - RB - 6);
    line(s, g, f, g2, f2);
    s.append(el('path', { d: `M${a1},${b1} A${RB},${RB} 0 0 1 ${a2.toFixed(1)},${b2.toFixed(1)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
    const [tx, ty] = pol(RB + 7, u / 2);
    txt(s, tx, ty, t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.L, transform: `rotate(${p.w / 2} ${tx.toFixed(1)} ${ty.toFixed(1)})` });
  };
  const ll = `4× ⌀${p.l}`, ls = `⌀${p.s}`, kl: [number, number] = [cx + 52, cy + R + 28], ks: [number, number] = [cx + R + 2, cy - R + 26];
  const xa = x0 - 34, xb = xa - 32, xc = xb - 32;
  const orte: MassOrt[] = [
    ort('d', V(cy - rd, cy + rd, xa, x0), 'Diese Masslinie misst die grosse Bohrung in der Mitte.'),
    ort('k', V(cy - rk, cy + rk, xb, x0 - 10), 'Diese Masslinie misst von Lochmitte zu Lochmitte, also den Lochkreis.', [xb, cy - 34]),
    ort('D', V(cy - R, cy + R, xc, x0), 'Diese Masslinie misst den Aussendurchmesser.', [xc, cy + 34]),
    ort('t', H(x0, x1, cy + R + 34, cy + R), 'Diese Masslinie misst die Dicke des Flanschs.'),
    ort('kr', V(cy - rk - rl, cy + rk + rl, x1 + 32, x1), 'Diese Masslinie misst von Lochrand zu Lochrand. Der Lochkreis geht durch die Lochmitten.'),
    ort('r', H(cx - rk, cx, cy + R + 34, cy + rl + 6, cy + R + 10), 'Diese Masslinie misst nur den Radius des Lochkreises. Lochkreise gibt man als ⌀ an.'),
    ort('l', { art: 'frei', x: kl[0] + 34, y: kl[1] - 12, zeichne: (s, t) => hinweis(s, cx, cy + rk, rl, kl[0], kl[1], t, ll) }, 'Diese Hinweislinie zeigt auf eine der vier gleichen Bohrungen.'),
    ort('s', { art: 'frei', x: ks[0] + 20, y: ks[1] - 12, zeichne: (s, t) => hinweis(s, sx, sy, rs, ks[0], ks[1], t, ls) }, 'Diese Hinweislinie zeigt auf das kleine Stiftloch.'),
    ort('w', { art: 'frei', x: pol(RB, u / 2)[0], y: pol(RB, u / 2)[1], zeichne: winkel }, 'Hier gehört ein Winkel hin.'),
  ];
  const masse = [
    mass('D', `⌀${p.D}`, ['D'], 'Aussendurchmesser: das grösste ⌀-Mass liegt aussen.'),
    mass('k', `⌀${p.k}`, ['k'], 'Lochkreis-⌀: von Lochmitte zu Lochmitte.', { name: 'Lochkreis' }),
    mass('d', `⌀${p.d}`, ['d'], 'Bohrung in der Mitte: das kleinste ⌀-Mass liegt innen.'),
    mass('l', ll, ['l'], 'Vier gleiche Bohrungen: einmal bemassen, die Anzahl steht davor.'),
    mass('s', ls, ['s'], 'Das kleine Stiftloch hat einen eigenen Durchmesser.'),
    mass('w', `${p.w}°`, ['w'], 'Das Stiftloch liegt nicht auf dem Achsenkreuz. Darum braucht es einen Winkel.'),
    mass('t', p.t, ['t'], 'Die Dicke sieht man nur im Schnitt.'),
    mass('r', `R${p.k / 2}`, [], `Der Lochkreis ist mit ⌀${p.k} schon bemasst. R${p.k / 2} wäre doppelt.`),
  ];
  return { basis, orte, masse };
}

// ---------- bp7: Platte mit zwei Senkungen im Schnitt ----------
interface P7 { L: number; T: number; xa: number; xb: number; d: number; dk: number; dz: number; tz: number; um: boolean }
function bp7(p: P7) {
  const k = 384 / p.L, xl = 130, yo = 84, yu = yo + p.T * k, xr = xl + p.L * k;
  const X = (v: number) => xl + v * k;
  // um = Senkungen vertauscht: links zylindrisch, rechts kegelig
  const ca = X(p.xa), cb = X(p.xb), kegel = p.um ? cb : ca, zyl = p.um ? ca : cb;
  const r = (p.d / 2) * k, rk = (p.dk / 2) * k, rz = (p.dz / 2) * k, yk = yo + rk - r, yz = yo + p.tz * k;
  const basis = () => {
    const s = blatt(yu + 150, 'Platte mit zwei Senkungen im Schnitt');
    flaeche(s, [[xl, yo], [xr, yo], [xr, yu], [xl, yu]], schraffur(s));
    poly(s, [[xl, yo], [xr, yo], [xr, yu], [xl, yu]], 'none');
    poly(s, [[kegel - rk, yo], [kegel + rk, yo], [kegel + r, yk], [kegel + r, yu], [kegel - r, yu], [kegel - r, yk]], '#fff');
    kante(s, kegel - r, yk, kegel + r, yk);
    poly(s, [[zyl - rz, yo], [zyl + rz, yo], [zyl + rz, yz], [zyl + r, yz], [zyl + r, yu], [zyl - r, yu], [zyl - r, yz], [zyl - rz, yz]], '#fff');
    kante(s, zyl - rz, yz, zyl + rz, yz);
    for (const c of [ca, cb]) mittellinie(s, c, yo - 12, c, yu + 12);
    massH(s, xl, xr, yu + 130, String(p.L), yu);
    return gross(s, FS);
  };
  // Tiefe der Zylindersenkung auf der Seite, die näher liegt
  const zr = !p.um, xs = zr ? xr + 40 : xl - 34, xk = zr ? xr : xl, xz = zyl + (zr ? rz : -rz), xt = zr ? xl - 40 : xr + 40, xtk = zr ? xl : xr;
  const linksR = p.um ? rz : rk;
  const orte = [
    ort('dk', H(kegel - rk, kegel + rk, yo - 36, yo), 'Diese Masslinie misst den grössten ⌀ der kegeligen Senkung.'),
    ort('dz', H(zyl - rz, zyl + rz, yo - 36, yo), 'Diese Masslinie misst den ⌀ der zylindrischen Senkung.'),
    ort('randS', H(xl, ca - linksR, yo - 36, yo), 'Diese Masslinie endet am Rand der Senkung. Die Lage gibt man bis zur Mittellinie an.'),
    ort('d1', { art: 'h', x1: ca - r, x2: ca + r, y: yu + 34, ya: yu, aussen: true }, 'Diese Masslinie misst eine durchgehende Bohrung.', [ca, yu + 34]),
    ort('d2', { art: 'h', x1: cb - r, x2: cb + r, y: yu + 34, ya: yu, aussen: true }, 'Diese Masslinie misst eine durchgehende Bohrung.', [cb, yu + 34]),
    ort('xa', H(xl, ca, yu + 66, yu, yu + 12), 'Diese Masslinie misst von der linken Kante bis zur ersten Mittellinie.'),
    ort('xb', H(xl, cb, yu + 98, yu, yu + 12), 'Diese Masslinie misst von der linken Kante bis zur zweiten Mittellinie.'),
    ort('tz', V(yo, yz, xs, xk, xk, xz), 'Diese Masslinie misst die Tiefe der zylindrischen Senkung.'),
    ort('rest', V(yz, yu, xs, xk, xz, xk), 'Diese Masslinie misst das Material unter der Senkung.'),
    ort('T', V(yo, yu, xt, xtk), 'Diese Masslinie misst die Dicke der Platte.'),
  ];
  const masse = [
    mass('dk', `⌀${p.dk} × 90°`, ['dk'], 'Kegelige 90°-Senkung: grösster ⌀ und Winkel zusammen an der Oberfläche.'),
    mass('dz', `⌀${p.dz}`, ['dz'], 'Zylindrische Senkung: der ⌀ steht dort, wo die Senkung offen ist.'),
    mass('d', `2× ⌀${p.d}`, ['d1', 'd2'], 'Beide Bohrungen sind gleich. Ein Mass mit «2×» genügt, links oder rechts.'),
    mass('tz', p.tz, ['tz'], 'Tiefe der Senkung ab der Oberfläche. Von dort misst man sie auch.', { name: 'Tiefe' }),
    mass('T', p.T, ['T'], 'Dicke der Platte.'),
    mass('xa', p.xa, ['xa'], 'Lage der ersten Bohrung: Bezugskante bis Mittellinie.'),
    mass('xb', p.xb, ['xb'], 'Lage der zweiten Bohrung, ab der gleichen Bezugskante.'),
    mass('r', p.T - p.tz, [], `${p.T - p.tz} ergibt sich aus ${p.T} − ${p.tz}. Die Tiefe gibt man ab der Oberfläche an.`),
  ];
  return { basis, orte, masse };
}

// ---------- bp8: laufende Bemassung ----------
interface P8 { L: number; H: number; loecher: [number, number, number][]; big: number; t: [number, number][]; tt: [number, number] }
function bp8(p: P8) {
  const k = 5, x0 = 175, yo = 50, yu = yo + p.H * k, X = (v: number) => x0 + v * k, Y = (v: number) => yu - v * k, yl = yu + 36, xl = x0 - 36;
  const g = p.loecher[p.big], xs = p.loecher.map((l) => l[0]), ys = [...new Set(p.loecher.map((l) => l[1]))];
  const basis = () => {
    const s = blatt(yu + 90, 'Platte mit laufender Bemassung');
    poly(s, [[x0, yo], [X(p.L), yo], [X(p.L), yu], [x0, yu]]);
    p.loecher.forEach(([x, y, d], i) => { loch(s, X(x), Y(y), (d / 2) * k); hinweis(s, X(x), Y(y), (d / 2) * k, X(p.t[i][0]), Y(p.t[i][1]), `⌀${d}`); });
    text(s, X(p.tt[0]), Y(p.tt[1]), 't = 5');
    line(s, x0, yu, x0, yl + 6); line(s, x0, yu, xl - 6, yu);
    line(s, x0, yl, X(p.L), yl); line(s, xl, yu, xl, yo);
    for (const [x, y] of [[x0, yl], [xl, yu]]) s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
    return s;
  };
  const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'marker-end': ref(s, 'D') });
  const ox = (id: string, v: number, ya: number, msg: string) => ort(id, {
    art: 'frei', x: X(v), y: yl + 26,
    zeichne: (s, t) => {
      line(s, X(v), ya, X(v), yl + 6); pfeil(s, X(v) - 14, yl, X(v), yl);
      txt(s, X(v) + 6, yl + 12, t, { 'text-anchor': 'end', 'font-size': FS, fill: C.L, transform: `rotate(-90 ${X(v) + 6} ${yl + 12})` });
    },
  }, msg);
  const oy = (id: string, v: number, xa: number, msg: string) => ort(id, {
    art: 'frei', x: xl - 26, y: Y(v),
    zeichne: (s, t) => {
      line(s, xa, Y(v), xl - 6, Y(v)); pfeil(s, xl, Y(v) + 14, xl, Y(v));
      txt(s, xl - 12, Y(v) + 6, t, { 'text-anchor': 'end', 'font-size': FS, fill: C.L });
    },
  }, msg);
  const lochBei = (y: number) => p.loecher.filter((l) => l[1] === y).sort((a, b) => a[0] - b[0])[0];
  const orte = [
    ...p.loecher.map(([x, y, d], i) => ox(`x${i}`, x, Y(y) + (d / 2) * k + KREUZ, 'Hier steht der waagrechte Abstand dieser Lochmitte vom Ursprung.')),
    ox('xL', p.L, yu, 'Hier steht die ganze Länge.'),
    ox('xr', g[0] - g[2] / 2, Y(g[1]), 'Diese Hilfslinie kommt vom Lochrand. Bemasst wird die Lochmitte.'),
    ...ys.map((y, i) => { const l = lochBei(y); return oy(`y${i}`, y, X(l[0]) - (l[2] / 2) * k - KREUZ, 'Hier steht die Höhe dieser Lochmitte über dem Ursprung.'); }),
    oy('yH', p.H, x0, 'Hier steht die ganze Höhe.'),
    oy('yr', g[1] + g[2] / 2, X(g[0]), 'Diese Hilfslinie kommt vom Lochrand. Bemasst wird die Lochmitte.'),
  ];
  const nr = ['erste', 'zweite', 'dritte'], abst = xs[1] - xs[0];
  const masse = [
    ...xs.map((x, i) => mass(`x${i}`, x, [`x${i}`], `Waagrecht: ${nr[i]} Lochmitte, gezählt ab dem Ursprung.`)),
    mass('L', p.L, ['xL'], 'Ganze Länge: der letzte Wert auf der waagrechten Masslinie.'),
    ...ys.map((y, i) => mass(`y${i}`, y, [`y${i}`], 'Senkrecht: Höhe der Lochmitte, gezählt ab dem Ursprung.')),
    mass('H', p.H, ['yH'], 'Ganze Höhe: der letzte Wert auf der senkrechten Masslinie.'),
    mass('u', abst, [], `${abst} ist der Abstand zwischen zwei Löchern (${xs[1]} − ${xs[0]}). Bei der laufenden Bemassung zählt jeder Wert ab dem Ursprung.`),
  ];
  return { basis, orte, masse };
}

// ---------- Aufgaben ----------
/** Knöpfe nach Zahlenwert ordnen, damit die Reihenfolge nichts verrät. */
const wert = (m: MassDef) => Number(/(?:⌀|R|^)(\d+)/.exec(m.label)?.[1] ?? 0);
const ask = (k: string, t: { basis: () => S; orte: MassOrt[]; masse: MassDef[] }) => [{ kind: 'masse' as const, k, basis: t.basis, orte: t.orte, masse: [...t.masse].sort((a, b) => wert(a) - wert(b)) }];
const WEG = '<b>Ein Mass ist überflüssig.</b> Lass es weg.';

export const AUFGABEN: Task[] = [
  task<P1>({
    id: 'bp1', karte: 'masse-platte', stufe: 1, familie: 'bild', title: 'Platte mit Parallelbemassung',
    gen: () => ({ ...pick(PLATTE), re: pick([false, true]) }),
    text: (p) => `Bemasse die Platte mit <b>Parallelbemassung</b>. Die zwei Massbezugskanten sind orange: unten und ${p.re ? 'rechts' : 'links'}. ${WEG}`,
    asks: (p) => ask('Masse setzen', bp1(p)),
    tipps: () => ['Bei der Parallelbemassung starten alle Masse an der Bezugskante.', 'Eine Bohrung bemasst man bis zur Mitte, nicht bis zum Rand.', 'Das kleinste Mass liegt innen, das grösste aussen.'],
    loesung: (p) => [`Waagrecht ab der Bezugskante: ${p.a[0]}, ${p.b[0]}, ${p.L}.`, `Senkrecht ab der Bezugskante: ${p.a[1]}, ${p.b[1]}, ${p.H}.`, `${p.b[0] - p.a[0]} ist der Lochabstand. Er ergibt sich aus ${p.b[0]} − ${p.a[0]} und fällt weg.`],
  }),
  task<P2>({
    id: 'bp2', karte: 'masse-platte', stufe: 1, familie: 'bild', title: 'Symmetrisches Blech',
    gen: () => pick([{ W: 64, H: 34, a: 42, h: 12, b: 16, t: 10, d: 8 }, { W: 70, H: 36, a: 46, h: 13, b: 18, t: 11, d: 9 }, { W: 60, H: 32, a: 38, h: 12, b: 14, t: 10, d: 7 }]),
    text: () => `Das Blech ist <b>symmetrisch</b> zur Mittellinie. Setze die Masse. ${WEG}`,
    asks: (p) => ask('Masse setzen', bp2(p)),
    tipps: () => ['Was sagt die Mittellinie über links und rechts?', 'Bei symmetrischen Teilen misst man quer über die Mittellinie.', 'Die Lage der Mittellinie selbst bemasst man nicht.'],
    loesung: (p) => [`Quer über die Mittellinie: Ausschnitt ${p.b}, Lochabstand ${p.a}, Breite ${p.W}.`, `Von unten: Lochhöhe ${p.h}, Höhe ${p.H}. Von oben: Tiefe ${p.t}.`, `${p.W / 2} ist nur die halbe Breite. Dieses Mass fällt weg.`],
  }),
  task<P3>({
    id: 'bp3', karte: 'masse-platte', stufe: 1, familie: 'bild', title: 'Block mit Nut in zwei Ansichten',
    gen: () => pick([{ B: 50, H: 32, T: 36, a: 14, b: 16, t: 12 }, { B: 52, H: 34, T: 30, a: 15, b: 18, t: 13 }, { B: 48, H: 30, T: 35, a: 18, b: 14, t: 11 }]),
    draw: (p) => bp3(p).raumbild(),
    text: () => `Ein Block mit einer durchgehenden Nut. Links siehst du die Vorderansicht, rechts die Seitenansicht. Setze die Masse. Die Lage der Nut misst man <b>ab der linken Kante</b>. ${WEG}`,
    asks: (p) => ask('Masse setzen', bp3(p)),
    tipps: () => ['In welcher Ansicht siehst du die Form der Nut?', 'Verdeckte Kanten bemasst man möglichst nicht.', 'Eine Masskette soll nicht geschlossen sein. Welches Mass kannst du ausrechnen?'],
    loesung: (p) => [`Vorderansicht: Lage ${p.a}, Nutbreite ${p.b}, Nuttiefe ${p.t}, Breite ${p.B}, Höhe ${p.H}.`, `Seitenansicht: nur die Tiefe ${p.T}.`, `${p.B - p.a - p.b} = ${p.B} − ${p.a} − ${p.b}. Dieses Mass fällt weg.`],
  }),
  task<P4>({
    id: 'bp4', karte: 'masse-platte', stufe: 2, familie: 'begruenden', title: 'Winkelstück: Welche Ansicht passt?',
    gen: () => pick([{ L: 60, H: 38, T: 32, s1: 12, s2: 16, x: 40, d: 14 }, { L: 58, H: 36, T: 34, s1: 11, s2: 15, x: 39, d: 13 }, { L: 62, H: 37, T: 30, s1: 13, s2: 18, x: 43, d: 12 }]),
    draw: (p) => bp4(p).raumbild(),
    text: () => `Ein Winkelstück mit einer Bohrung. Oben ist die Vorderansicht, unten die Draufsicht. Setze jedes Mass in die Ansicht, in der man die Form am besten erkennt. Die Massbezugskanten sind <b>links und unten</b>. ${WEG}`,
    asks: (p) => ask('Masse setzen', bp4(p)),
    tipps: () => ['Suche zuerst: Wo siehst du die L-Form, wo den Kreis?', 'Verdeckte Kanten bemasst man möglichst nicht.', 'Die Bezugskante für die Bohrung liegt links.'],
    loesung: (p) => [`Vorderansicht (L-Form): ${p.H}, ${p.s1} und ${p.s2}.`, `Draufsicht (Kreis sichtbar): ⌀${p.d}, Lage ${p.x}, Länge ${p.L}, Tiefe ${p.T}.`, `${p.H - p.s1} = ${p.H} − ${p.s1}. Dieses Mass fällt weg.`],
  }),
  task<P5>({
    id: 'bp5', karte: 'masse-platte', stufe: 2, familie: 'waswaere', title: 'Langloch: zwei Arten zu bemassen',
    gen: () => ({ ...pick([{ L: 60, H: 36, x: 16, y: 14, a: 22, b: 12 }, { L: 64, H: 40, x: 18, y: 15, a: 24, b: 14 }, { L: 62, H: 37, x: 19, y: 16, a: 20, b: 14 }]), art: pick(['mitte', 'total'] as const) }),
    text: (p) => `Ein Langloch kann man auf zwei Arten bemassen. Hier gilt: <b>${p.art === 'mitte' ? 'Lage und Länge bis zu den Mitten der Bogen' : 'Lage und Länge bis zu den Enden des Langlochs'}</b>. ${WEG}`,
    asks: (p) => ask('Masse setzen', bp5(p)),
    tipps: (p) => ['Die Zeichnung stimmt im Verhältnis. Vergleiche die Zahlen mit den Längen.', p.art === 'mitte' ? 'Die Mitten der Bogen erkennst du an den kurzen Mittellinien.' : 'Die Enden sind die äussersten Punkte der Bogen.', 'Ganze Länge = Mittenabstand + Breite.'],
    loesung: (p) => [
      p.art === 'mitte' ? `Lage ${p.x} bis zur ersten Bogenmitte, dann Mittenabstand ${p.a}.` : `Lage ${p.x - p.b / 2} bis zum Anfang, dann ganze Länge ${p.a + p.b}.`,
      `Dazu Breite ${p.b}, Höhe der Mittellinie ${p.y}, Platte ${p.L} und ${p.H}.`,
      `Die beiden Arten hängen zusammen: ${p.a} + ${p.b} = ${p.a + p.b}. Nur eine davon eintragen.`,
    ],
  }),
  task<P6>({
    id: 'bp6', karte: 'masse-platte', stufe: 3, familie: 'bild', title: 'Flansch mit Lochkreis',
    gen: () => pick([{ D: 84, k: 60, d: 28, l: 9, s: 6, w: 30, t: 18 }, { D: 90, k: 66, d: 32, l: 11, s: 6, w: 35, t: 20 }, { D: 80, k: 56, d: 25, l: 9, s: 5, w: 40, t: 16 }]),
    text: () => `Ein Flansch: links im Schnitt, rechts in der Ansicht. Vier Bohrungen und ein kleines Stiftloch liegen auf dem Lochkreis. ${WEG}`,
    asks: (p) => ask('Masse setzen', bp6(p)),
    tipps: () => ['Der Lochkreis geht durch die Mitten der Bohrungen.', 'Die ⌀-Masse liegen links am Schnitt: das kleinste innen, das grösste aussen.', 'Was braucht das Stiftloch, damit man seine Lage kennt?'],
    loesung: (p) => [`Am Schnitt von innen nach aussen: ⌀${p.d}, ⌀${p.k} (Lochkreis), ⌀${p.D}. Unten die Dicke ${p.t}.`, `In der Ansicht: 4× ⌀${p.l}, Stiftloch ⌀${p.s} und sein Winkel ${p.w}°.`, `R${p.k / 2} ist der halbe Lochkreis und fällt weg.`],
  }),
  task<P7>({
    id: 'bp7', karte: 'masse-platte', stufe: 2, familie: 'bild', title: 'Zwei Senkungen im Schnitt',
    gen: () => ({ ...pick([{ L: 80, T: 24, xa: 23, xb: 57, d: 10, dk: 19, dz: 17, tz: 11 }, { L: 80, T: 25, xa: 22, xb: 56, d: 9, dk: 18, dz: 16, tz: 10 }, { L: 82, T: 26, xa: 24, xb: 59, d: 11, dk: 20, dz: 18, tz: 12 }]), um: pick([false, true]) }),
    text: () => `Eine Platte im Schnitt. Ein Loch hat eine kegelige Senkung (90°), das andere eine zylindrische. Setze die Masse. Tiefen misst man <b>ab der Oberseite</b>. ${WEG}`,
    asks: (p) => ask('Masse setzen', bp7(p)),
    tipps: () => ['«2×» heisst: Dieses Mass gilt für zwei gleiche Formen.', 'Die Lage einer Bohrung gibt man bis zur Mittellinie an.', 'Von welcher Fläche aus misst man die Tiefe einer Senkung?'],
    loesung: (p) => [`Oben: ⌀${p.dk} × 90° an der kegeligen, ⌀${p.dz} an der zylindrischen Senkung.`, `Tiefe ${p.tz} ab der Oberfläche. ${p.T - p.tz} = ${p.T} − ${p.tz} fällt weg.`, `Unten: 2× ⌀${p.d} an einer der beiden Bohrungen, dann die Lage ${p.xa} und ${p.xb}. Dicke ${p.T}.`],
  }),
  task<P8>({
    id: 'bp8', karte: 'masse-platte', stufe: 3, familie: 'umgekehrt', title: 'Laufende Bemassung ab dem Ursprung',
    gen: () => pick<P8>([
      { L: 66, H: 42, loecher: [[15, 11, 8], [40, 24, 16], [54, 11, 8]], big: 1, t: [[19, 17], [48, 34.5], [57.5, 17]], tt: [13, 33] },
      { L: 68, H: 40, loecher: [[14, 27, 8], [38, 13, 14], [55, 27, 8]], big: 1, t: [[18, 33], [46, 6], [58.5, 33]], tt: [23, 4] },
    ]),
    text: () => `Laufende Bemassung (auch: steigende Bemassung). Der kleine Kreis ist der <b>Ursprung</b>. Setze die Werte an die Pfeile. ${WEG}`,
    asks: (p) => ask('Werte setzen', bp8(p)),
    tipps: () => ['Jeder Wert zählt ab dem Ursprung, nicht ab dem letzten Pfeil.', 'Die Hilfslinie einer Bohrung kommt von der Lochmitte.', 'Vergleiche waagrecht und senkrecht: Welche Werte passen zur Länge, welche zur Höhe?'],
    loesung: (p) => [`Waagrecht ab dem Ursprung: ${p.loecher.map((l) => l[0]).join(', ')} und ${p.L}.`, `Senkrecht ab dem Ursprung: ${[...new Set(p.loecher.map((l) => l[1]))].sort((a, b) => a - b).join(', ')} und ${p.H}.`, `${p.loecher[1][0] - p.loecher[0][0]} ist nur ein Abstand zwischen zwei Löchern und fällt weg.`],
  }),
];
