// Karte «Kanten ergänzen: Drehteile und Bohrungen». Antwortart `kanten`: zwei Punkte antippen, die Linie entsteht.
// Regeln: Absatzkante über den ganzen grösseren ⌀ (docs/ZEICHENNORM.md), Umlaufkanten im Schnitt (TB S. 74–75), Halbschnitt ohne
// verdeckte Kanten (NA S. 51, TB S. 74), Kreis- und Strichlinien (NA S. 40), Flächen an Wellen (NA S. 48).
// Eigene Motive. Referenz Darstellung: K0060 (abgesetzter Zapfen mit Fase), K0069 (Eindrehung), K0470 (Bundbuchse im Schnitt).
// Der Rand der Absätze (Schulter ausserhalb des kleineren ⌀) ist im Bild schon gezeichnet und steht in `vorhanden`.
// Darum gilt eine Kante als richtig, egal ob man sie von aussen nach aussen oder nur im fehlenden Stück zieht.
import { task, type Kante, type Task } from '../../../core/types';
import { C, LB, LINIENELEMENT, blatt, el, line, mittellinie } from '../../../core/draw/svg';
import { pick } from '../../../core/zahl';
import { schraffurMuster } from '../ansichten/koerper';

type S = SVGSVGElement;
type P = [number, number];
type V = [number, number, number, number];

const B = LB.breit + 0.4;
const breit = (s: S, a: P, b: P) => line(s, ...a, ...b, { 'stroke-width': B, 'stroke-linecap': 'round' });
const strich = (s: S, a: P, b: P) => line(s, ...a, ...b, { 'stroke-width': LB.schmal + 0.4, 'stroke-dasharray': `${LINIENELEMENT.strich} ${LINIENELEMENT.luecke + 1}` });
const flaeche = (s: S, pts: P[], fill: string) => s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: 'none' }));
/** Strecken eines Linienzugs (für Bild und `vorhanden`). */
const zug = (pts: P[], zu = false): V[] => (zu ? [...pts, pts[0]] : pts).slice(1).map((p, i): V => [...pts[i], ...p]);
const zeichne = (s: S, v: V[]) => v.forEach(([a, b, c, d]) => breit(s, [a, b], [c, d]));
const eindeutig = (p: P[]): P[] => p.filter((a, i) => p.findIndex((b) => a[0] === b[0] && a[1] === b[1]) === i);
/** Spiegelt x an der Blattmitte. */
const spiegel = (sp: boolean) => (x: number) => (sp ? 640 - x : x);
const seite = (x: number) => (x < 320 ? 'links' : 'rechts');
const ANSICHT = '#eef2f7';
const hatch = (s: S) => schraffurMuster(s, 'bk', { abstand: 9 });
const janein = () => Math.random() < 0.5;

/** Abschnitte [Länge, Radius] → [x0, x1, Radius] in Bildkoordinaten (noch nicht gespiegelt). */
type Ab = [number, number, number];
const abschnitte = (x0: number, st: [number, number][]): Ab[] => { let x = x0; return st.map(([l, r]) => { x += l; return [x - l, x, r]; }); };
/** Mantellinie oben (h = −1) oder unten (h = 1) mit den Absätzen dazwischen. */
const mantel = (ab: Ab[], ya: number, h: number, X: (x: number) => number): P[] => ab.flatMap(([a, b, r]): P[] => [[X(a), ya + h * r], [X(b), ya + h * r]]);

// ---------------------------------------------------------------- bk1 Welle mit Absätzen
const WELLEN: [number, number][][] = [
  [[90, 40], [130, 75], [110, 110], [80, 60]],
  [[80, 50], [60, 115], [150, 80], [120, 45]],
  [[70, 60], [120, 95], [60, 125], [160, 80]],
];
function welle(p: { w: number; sp: boolean }) {
  const st = WELLEN[p.w], ya = 150, X = spiegel(p.sp), L = st.reduce((a, b) => a + b[0], 0), x0 = (640 - L) / 2;
  const ab = abschnitte(x0, st), oben = mantel(ab, ya, -1, X), unten = mantel(ab, ya, 1, X);
  const rand = zug([...oben, ...[...unten].reverse()], true);
  const soll = ab.slice(1).map(([x, , r], i): Kante => {
    const k = Math.min(r, ab[i][2]);
    return {
      name: `Absatzkante bei der ${i + 1}. Schulter von ${p.sp ? 'rechts' : 'links'}`, von: [X(x), ya - k], bis: [X(x), ya + k],
      warum: 'Die Schulter ist eine ebene Ringfläche. Von der Seite ist sie eine breite Volllinie über den ganzen grösseren ⌀.',
    };
  });
  const punkte = eindeutig([...oben, ...unten, ...ab.slice(1).map(([x]): P => [X(x), ya])]);
  const basis = () => {
    const s = blatt(300, 'Welle mit drei Absätzen, Kanten fehlen');
    flaeche(s, [...oben, ...[...unten].reverse()], ANSICHT);
    zeichne(s, rand);
    mittellinie(s, x0 - 16, ya, x0 + L + 16, ya);
    return s;
  };
  return { basis, punkte, soll, vorhanden: rand };
}

// ---------------------------------------------------------------- bk2 Buchse im Vollschnitt
const BUCHSEN: { aussen: [number, number][]; innen: [number, number][] }[] = [
  { aussen: [[80, 130], [260, 98]], innen: [[190, 34], [150, 66]] },
  { aussen: [[80, 130], [260, 98]], innen: [[140, 66], [200, 34]] },
  { aussen: [[250, 98], [90, 130]], innen: [[90, 66], [120, 34], [130, 66]] },
];
function buchse(p: { w: number; sp: boolean }) {
  const t = BUCHSEN[p.w], ya = 160, x0 = 150, xe = 490, X = spiegel(p.sp);
  const A = abschnitte(x0, t.aussen), I = abschnitte(x0, t.innen);
  const ring = (h: number): P[] => [...mantel(A, ya, h, X), ...mantel(I, ya, h, X).reverse()];
  const rand = [...zug(ring(-1), true), ...zug(ring(1), true)];
  const stufen = I.slice(1).map(([x, , r], i) => ({ x, r: Math.min(r, I[i][2]) }));
  const kante = (x: number, r: number, name: string, warum: string): Kante => ({ name, von: [X(x), ya - r], bis: [X(x), ya + r], warum });
  const stirn = 'Hinter der Schnittebene siehst du die halbe Kante der Öffnung. Das gibt eine breite Volllinie quer über die Bohrung.';
  const soll = [
    kante(x0, I[0][2], `Stirnseite ${seite(X(x0))}`, stirn),
    ...stufen.map((q, i) => kante(q.x, q.r, stufen.length > 1 ? `Absatz in der Bohrung ${seite(X(q.x))}` : 'Absatz in der Bohrung', i ? 'Auch hier ändert der ⌀ der Bohrung. Die Kante läuft hinten herum weiter.' : 'Der Absatz ist eine Ringfläche. Ihre Kante läuft hinter dem Schnitt herum.')),
    kante(xe, I[I.length - 1][2], `Stirnseite ${seite(X(xe))}`, stirn),
  ];
  const xb = A[1][0], rb = Math.min(A[0][2], A[1][2]);
  const punkte = eindeutig([
    ...[-1, 1].flatMap((h): P[] => [...mantel(I, ya, h, X), [X(xb), ya + h * rb], [X(xb), ya + h * 130]]),
    ...[x0, ...stufen.map((q) => q.x), xe].map((x): P => [X(x), ya]),
  ]);
  const basis = () => {
    const s = blatt(320, 'Buchse im Vollschnitt, Kanten fehlen');
    flaeche(s, ring(-1), hatch(s)); flaeche(s, ring(1), hatch(s));
    zeichne(s, rand);
    mittellinie(s, x0 - 16, ya, xe + 16, ya);
    return s;
  };
  return { basis, punkte, soll, vorhanden: rand };
}

// ---------------------------------------------------------------- bk3 Einstich und Fase
function einstich(p: { w: 'bund' | 'mitte'; sp: boolean }) {
  const ya = 150, X = spiegel(p.sp), R = 84, f = 32, xe = 510;
  // [x, Radius] der oberen Kontur, von links nach rechts
  const k: P[] = p.w === 'bund'
    ? [[130, 120], [200, 120], [200, 50], [244, 50], [244, R], [xe - f, R], [xe, R - f]]
    : [[130, R], [310, R], [310, 50], [354, 50], [354, R], [xe - f, R], [xe, R - f]];
  const oben = k.map(([x, r]): P => [X(x), ya - r]), unten = k.map(([x, r]): P => [X(x), ya + r]);
  const rand = zug([...oben, ...[...unten].reverse()], true);
  const [x1, x2, xf] = [k[1][0], k[3][0], xe - f];
  const soll: Kante[] = [
    { name: p.w === 'bund' ? 'Einstich, Kante am Bund' : 'Einstich, Kante aussen am längeren Stück', von: [X(x1), ya - 50], bis: [X(x1), ya + 50], warum: 'Die Seitenwand des Einstichs ist eine Ringfläche. Sie gibt eine Kante über den ganzen grösseren ⌀.' },
    { name: p.w === 'bund' ? 'Einstich, Kante am Schaft' : 'Einstich, Kante am Stück mit der Fase', von: [X(x2), ya - 50], bis: [X(x2), ya + 50], warum: 'Ein Einstich hat zwei Seitenwände. Also gibt es auch zwei Kanten.' },
    { name: 'Kante an der Fase', von: [X(xf), ya - R], bis: [X(xf), ya + R], warum: 'Hier geht der Zylinder in den Kegel über. Der Knick läuft rundherum und ist eine sichtbare Kante.' },
  ];
  const xm = p.w === 'bund' ? 360 : 220;
  const punkte = eindeutig([...oben, ...unten, [X(x1), ya], [X(x2), ya], [X(xf), ya], [X(xm), ya - R], [X(xm), ya + R]]);
  const basis = () => {
    const s = blatt(300, 'Bolzen mit Einstich und Fase, Kanten fehlen');
    flaeche(s, [...oben, ...[...unten].reverse()], ANSICHT);
    zeichne(s, rand);
    mittellinie(s, 114, ya, xe + 16, ya);
    return s;
  };
  return { basis, punkte, soll, vorhanden: rand };
}

// ---------------------------------------------------------------- bk4 Sackloch mit Bohrkegel (Achse senkrecht)
function sackloch(p: { w: 'flach' | 'kegel' }) {
  const cx = 320, yo = 50, yu = 320, ys = p.w === 'flach' ? 126 : 86, yk = 230, r = 54, rs = 90;
  const yt = yk + Math.round(r * Math.tan(Math.PI / 6)); // Bohrspitze rund 120°
  const loch: P[] = p.w === 'flach'
    ? [[cx - rs, yo], [cx - rs, ys], [cx - r, ys], [cx - r, yk], [cx, yt], [cx + r, yk], [cx + r, ys], [cx + rs, ys], [cx + rs, yo]]
    : [[cx - rs, yo], [cx - r, ys], [cx - r, yk], [cx, yt], [cx + r, yk], [cx + r, ys], [cx + rs, yo]];
  const um: P[] = [[cx - 150, yo], ...loch, [cx + 150, yo], [cx + 150, yu], [cx - 150, yu]];
  const rand = zug(um, true);
  const soll: Kante[] = [
    { name: 'Öffnung oben', von: [cx - rs, yo], bis: [cx + rs, yo], warum: 'Die hintere Hälfte des Lochrands bleibt sichtbar. Die Linie der Deckfläche geht darum über das Loch weiter.' },
    { name: p.w === 'flach' ? 'Absatz der Senkung' : 'Übergang Kegelsenkung – Bohrung', von: [cx - r, ys], bis: [cx + r, ys], warum: p.w === 'flach' ? 'Am Grund der Senkung liegt eine Ringfläche. Ihre Kante läuft hinten herum.' : 'Der Kegel trifft auf den Zylinder. Der Knick läuft hinten herum.' },
    { name: 'Übergang Bohrung – Bohrspitze', von: [cx - r, yk], bis: [cx + r, yk], warum: 'Hier geht der Zylinder in den Kegel der Bohrspitze über. Der Knick ist eine sichtbare Kante.' },
  ];
  const punkte = eindeutig([...loch, [cx, yo], [cx, ys], [cx, yk], [cx - 150, yk], [cx + 150, yk], [cx - 150, ys], [cx + 150, ys]]);
  const basis = () => {
    const s = blatt(350, 'Sackloch mit Senkung im Schnitt, Kanten fehlen');
    flaeche(s, um, hatch(s));
    zeichne(s, rand);
    mittellinie(s, cx, yo - 18, cx, yu + 18);
    return s;
  };
  return { basis, punkte, soll, vorhanden: rand };
}

// ---------------------------------------------------------------- bk5 Halbschnitt (Schnitthälfte unten)
function halb(p: { w: number; sp: boolean }) {
  const t = [
    { aussen: [[80, 130], [260, 98]], innen: [[210, 34], [130, 66]] },
    { aussen: [[80, 130], [260, 98]], innen: [[140, 66], [200, 34]] },
  ][p.w] as { aussen: [number, number][]; innen: [number, number][] };
  const ya = 160, x0 = 150, xe = 490, X = spiegel(p.sp);
  const A = abschnitte(x0, t.aussen), I = abschnitte(x0, t.innen), xb = A[1][0], xs = I[1][0];
  const oben: P[] = [[X(x0), ya], ...mantel(A, ya, -1, X), [X(xe), ya]];
  const ring: P[] = [...mantel(A, ya, 1, X), ...mantel(I, ya, 1, X).reverse()];
  const rand = [...zug(oben), ...zug(ring, true)];
  const stirn = 'In der Schnitthälfte siehst du die Kante der Öffnung hinter dem Schnitt. Sie geht bis zur Mittellinie.';
  const soll: Kante[] = [
    { name: 'Absatzkante am Bund (Ansichtshälfte)', von: [X(xb), ya - 98], bis: [X(xb), ya], warum: 'Oben ist das Teil eine Ansicht. Die Kante am Bund geht bis zur Mittellinie. Unten ist an dieser Stelle volles Material geschnitten.' },
    { name: `Stirnseite ${seite(X(x0))} (Schnitthälfte)`, von: [X(x0), ya], bis: [X(x0), ya + I[0][2]], warum: stirn },
    { name: 'Absatz in der Bohrung (Schnitthälfte)', von: [X(xs), ya], bis: [X(xs), ya + 34], warum: 'Der Absatz läuft hinter dem Schnitt herum. Im Halbschnitt endet seine Kante an der Mittellinie.' },
    { name: `Stirnseite ${seite(X(xe))} (Schnitthälfte)`, von: [X(xe), ya], bis: [X(xe), ya + I[1][2]], warum: stirn },
  ];
  const punkte = eindeutig([
    ...mantel(I, ya, 1, X), ...[x0, xb, xs, xe].map((x): P => [X(x), ya]),
    [X(xb), ya - 98], [X(xb), ya - 130], [X(xb), ya + 98], [X(xb), ya + 130],
    [X(xs), ya - 34], [X(xs), ya - 66], [X(x0), ya - I[0][2]], [X(xe), ya - I[1][2]],
  ]);
  const basis = () => {
    const s = blatt(320, 'Buchse im Halbschnitt, Kanten fehlen');
    flaeche(s, oben, ANSICHT); flaeche(s, ring, hatch(s));
    zeichne(s, rand);
    mittellinie(s, x0 - 16, ya, xe + 16, ya);
    return s;
  };
  return { basis, punkte, soll, vorhanden: rand };
}

// ---------------------------------------------------------------- bk6 Verdeckte Stufenbohrung in der Ansicht
function verdeckt(p: { w: number; sp: boolean }) {
  const ya = 150, x0 = 160, xe = 480, R = 86, Rb = 120, r = 52, rk = 20, X = spiegel(p.sp);
  const xs = p.w ? 340 : 270, xb = p.w ? 270 : 390; // Ende der grossen Bohrung, Bund ab xb
  const ab: Ab[] = [[x0, xb, R], [xb, xe, Rb]];
  const oben = mantel(ab, ya, -1, X), unten = mantel(ab, ya, 1, X);
  const rand = zug([...oben, ...[...unten].reverse()], true);
  const klein: V[] = [-1, 1].map((h): V => [X(xs), ya + h * rk, X(xe), ya + h * rk]);
  const mant = 'Die Bohrung liegt im Innern. In der Ansicht ist ihre Mantellinie verdeckt: schmale Strichlinie.';
  const soll: Kante[] = [
    { name: 'Absatzkante am Bund', von: [X(xb), ya - R], bis: [X(xb), ya + R], art: 'breit', warum: 'Der Bund ist aussen und sichtbar: breite Volllinie über den ganzen grösseren ⌀.' },
    { name: 'Grosse Bohrung, Mantellinie oben', von: [X(x0), ya - r], bis: [X(xs), ya - r], art: 'strich', warum: mant },
    { name: 'Grosse Bohrung, Mantellinie unten', von: [X(x0), ya + r], bis: [X(xs), ya + r], art: 'strich', warum: mant },
    { name: 'Absatz in der Bohrung', von: [X(xs), ya - r], bis: [X(xs), ya + r], art: 'strich', warum: 'Der Grund der grossen Bohrung ist eine Ringfläche. Ihre Kante geht über den ganzen ⌀ der grossen Bohrung und ist verdeckt.' },
    { name: 'Mittellinie', von: [X(x0 - 30), ya], bis: [X(xe + 30), ya], art: 'mitte', warum: 'Jedes Drehteil hat eine Mittellinie: schmale Strichpunktlinie. Sie ragt über das Teil hinaus.' },
  ];
  const punkte = eindeutig([
    ...[-1, 1].flatMap((h): P[] => [[X(x0), ya + h * r], [X(xs), ya + h * r], [X(xs), ya + h * rk], [X(xb), ya + h * R], [X(xb), ya + h * Rb], [X(xe), ya + h * r]]),
    [X(x0 - 30), ya], [X(x0), ya], [X(xe), ya], [X(xe + 30), ya],
  ]);
  const basis = () => {
    const s = blatt(300, 'Bolzen mit verdeckter Stufenbohrung, Kanten fehlen');
    flaeche(s, [...oben, ...[...unten].reverse()], ANSICHT);
    zeichne(s, rand);
    klein.forEach(([a, b, c, d]) => strich(s, [a, b], [c, d]));
    return s;
  };
  return { basis, punkte, soll, vorhanden: [...rand, ...klein] };
}

// ---------------------------------------------------------------- bk7 Stirnansicht mit Kreisen
// Links Vollschnitt, rechts daneben die Ansicht von links (Projektionsmethode 1, NA S. 45).
function stirn(p: { w: 'bundVorn' | 'bundHinten'; bohrung: 'gross' | 'klein' }) {
  const ya = 155, x0 = 90, xe = 206, cx = 374, bv = p.w === 'bundVorn', gv = p.bohrung === 'gross';
  const A = abschnitte(x0, bv ? [[44, 124], [72, 94]] : [[72, 94], [44, 124]]);
  const I = abschnitte(x0, gv ? [[58, 64], [58, 34]] : [[58, 34], [58, 64]]);
  const ring = (h: number): P[] => [...mantel(A, ya, h, (x) => x), ...mantel(I, ya, h, (x) => x).reverse()];
  const kreis = (r: number, name: string, sichtbar: boolean, warum: string): Kante => ({ name, von: [cx, ya], bis: [cx, ya - r], kreis: true, art: sichtbar ? 'breit' : 'strich', warum });
  const soll = [
    kreis(124, 'Kreis des Bunds', true, bv ? 'Der Bund liegt vorne und ist der grösste ⌀: sichtbar.' : 'Der Bund liegt hinten, ist aber grösser als der Schaft. Er schaut hervor: sichtbar.'),
    kreis(94, 'Kreis des Schafts', !bv, bv ? 'Der Schaft liegt hinter dem grösseren Bund: verdeckt, also Strichlinie.' : 'Der Schaft liegt vorne: sichtbar.'),
    kreis(64, 'Kreis der grossen Bohrung', gv, gv ? 'Die grosse Bohrung beginnt vorne: sichtbar.' : 'Die grosse Bohrung liegt hinter der kleinen. Das Material davor verdeckt sie: Strichlinie.'),
    kreis(34, 'Kreis der kleinen Bohrung', true, gv ? 'Durch die grosse Bohrung siehst du hinten die kleine: sichtbar.' : 'Die kleine Bohrung beginnt vorne: sichtbar.'),
  ];
  const punkte: P[] = [[cx, ya], ...[34, 64, 94, 124].map((r): P => [cx, ya - r]), ...[49, 79, 109].map((r): P => [cx, ya + r])];
  const basis = () => {
    const s = blatt(310, 'Buchse im Schnitt, Ansicht von links leer');
    flaeche(s, ring(-1), hatch(s)); flaeche(s, ring(1), hatch(s));
    zeichne(s, [...zug(ring(-1), true), ...zug(ring(1), true)]);
    for (const [x, r] of [[x0, I[0][2]], [I[1][0], 34], [xe, I[1][2]]]) breit(s, [x, ya - r], [x, ya + r]);
    mittellinie(s, x0 - 14, ya, xe + 14, ya);
    mittellinie(s, cx - 138, ya, cx + 138, ya);
    mittellinie(s, cx, ya - 138, cx, ya + 138);
    return s;
  };
  return { basis, punkte, soll };
}

// ---------------------------------------------------------------- bk8 Zwei Schlüsselflächen am Wellenende
// R = 90, Fläche 72 ab Achse → halbe Breite der Fläche √(90² − 72²) = 54. Ansicht der Stirnseite nach Projektionsmethode 1.
function flaechen(p: { sp: boolean }) {
  const X = spiegel(p.sp), ya = 145, R = 90, a = 72, b = Math.sqrt(R * R - a * a), cx = X(192), x0 = 318, xf = 424, xe = 536;
  const rand = zug([[X(x0), ya - R], [X(xe), ya - R], [X(xe), ya + R], [X(x0), ya + R]], true);
  const laengs = 'Hier trifft die ebene Fläche auf den Mantel. Die Höhe holst du aus der Ansicht der Stirnseite.';
  const soll: Kante[] = [
    { name: 'Kante der Fläche oben', von: [X(xf), ya - b], bis: [X(xe), ya - b], warum: laengs },
    { name: 'Kante der Fläche unten', von: [X(xf), ya + b], bis: [X(xe), ya + b], warum: laengs },
    { name: 'Ende der Fläche', von: [X(xf), ya - b], bis: [X(xf), ya + b], warum: 'Hier hört die Fräsung auf. Die Kante ist nur so breit wie die Fläche, nicht über den ganzen ⌀.' },
  ];
  const punkte = eindeutig([x0, xf, xe].flatMap((x) => [-R, -b, 0, b, R].map((y): P => [X(x), ya + y])));
  const basis = () => {
    const s = blatt(290, 'Welle mit zwei Schlüsselflächen, Kanten fehlen');
    s.append(el('circle', { cx, cy: ya, r: R, fill: ANSICHT, stroke: C.INK, 'stroke-width': B }));
    for (const h of [-1, 1]) breit(s, [cx + h * a, ya - b], [cx + h * a, ya + b]);
    flaeche(s, [[X(x0), ya - R], [X(xe), ya - R], [X(xe), ya + R], [X(x0), ya + R]], ANSICHT);
    zeichne(s, rand);
    mittellinie(s, cx - R - 14, ya, cx + R + 14, ya);
    mittellinie(s, cx, ya - R - 14, cx, ya + R + 14);
    mittellinie(s, X(x0 - 14), ya, X(xe + 14), ya);
    return s;
  };
  return { basis, punkte, soll, vorhanden: rand };
}

const K = { kind: 'kanten' as const, k: 'Fehlende Kanten zeichnen' };

export const AUFGABEN: Task[] = [
  task<{ w: number; sp: boolean }>({
    id: 'bk1', karte: 'kanten-dreh', stufe: 1, familie: 'bild', title: 'Welle mit drei Absätzen',
    gen: () => ({ w: pick([0, 1, 2]), sp: janein() }),
    text: () => 'Eine Welle in der Ansicht. Es ist nur der Umriss gezeichnet. <b>Ergänze alle Kanten.</b>',
    asks: (p) => [{ ...K, ...welle(p) }],
    tipps: () => ['Fahre mit dem Finger der Welle entlang. Wo springt der Durchmesser?', 'Eine Schulter läuft rund um die Welle. Endet ihre Kante an der Mittellinie?'],
    loesung: () => ['Drei Sprünge im Durchmesser geben drei Absatzkanten.', 'Jede Kante ist eine breite Volllinie von oben bis unten über den ganzen grösseren ⌀. Eine halbe Kante bis zur Mittellinie ist falsch.'],
  }),
  task<{ w: number; sp: boolean }>({
    id: 'bk2', karte: 'kanten-dreh', stufe: 2, familie: 'bild', src: 'nach TB S. 74–75', title: 'Buchse im Vollschnitt',
    gen: () => ({ w: pick([0, 1, 2]), sp: janein() }),
    text: () => 'Eine Buchse mit abgesetzter Bohrung im Vollschnitt. Die Schnittflächen sind fertig. <b>Ergänze die Kanten, die du hinter dem Schnitt siehst.</b>',
    asks: (p) => [
      { ...K, ...buchse(p) },
      { kind: 'choice' as const, k: 'Wie heissen diese Kanten?', opts: ['Lichtkanten', 'Biegekanten', 'Umlaufkanten', 'Bruchkanten'], a: 2, why: ['Lichtkanten sind gerundete Übergänge. Sie sind schmal und berühren den Umriss nicht.', 'Biegekanten gibt es bei Blechteilen in der Abwicklung.', undefined, 'Eine Bruchlinie begrenzt einen Teilschnitt oder eine unterbrochene Ansicht.'] },
    ],
    tipps: () => ['Stell dir die halbe Buchse in der Hand vor. Schau in die offene Bohrung.', 'Prüfe beide Stirnseiten und jede Stelle, wo die Bohrung den Durchmesser ändert.', 'Durch eine schraffierte Fläche geht keine Kante.'],
    loesung: (p) => [`Hier fehlen ${p.w === 2 ? 4 : 3} Kanten: beide Stirnseiten und ${p.w === 2 ? 'zwei Absätze' : 'ein Absatz'} in der Bohrung.`, 'Es sind Umlaufkanten: Sie laufen rund um die Bohrung und werden durch das Schneiden sichtbar.', 'Alle gehen quer über die ganze offene Bohrung. Der Bund aussen gibt keine Linie durch die Schraffur.'],
  }),
  task<{ w: 'bund' | 'mitte'; sp: boolean }>({
    id: 'bk3', karte: 'kanten-dreh', stufe: 1, familie: 'bild', title: 'Bolzen mit Einstich und Fase',
    gen: () => ({ w: pick(['bund', 'mitte'] as const), sp: janein() }),
    text: (p) => `Ein Bolzen ${p.w === 'bund' ? 'mit Bund, einem Einstich am Bund' : 'mit einem Einstich'} und einer Fase am Ende. <b>Es fehlen 3 Kanten.</b> Ergänze sie.`,
    asks: (p) => [{ ...K, ...einstich(p) }],
    tipps: () => ['Ein Einstich ist eine Rille. Wie viele Seitenwände hat sie?', 'Bei der Fase knickt der Mantel. Auch ein Knick ist eine Kante.'],
    loesung: () => ['Einstich: zwei Seitenwände, also zwei Kanten.', 'Fase: eine Kante dort, wo der Zylinder in den Kegel übergeht. Die Stirnfläche am Ende ist schon gezeichnet.'],
  }),
  task<{ w: 'flach' | 'kegel' }>({
    id: 'bk4', karte: 'kanten-dreh', stufe: 2, familie: 'bild', title: 'Sackloch mit Senkung und Bohrspitze',
    gen: () => ({ w: pick(['flach', 'kegel'] as const) }),
    text: (p) => `Ein Sackloch mit ${p.w === 'flach' ? 'zylindrischer Senkung' : 'Kegelsenkung'} im Vollschnitt. Unten ist der Kegel der Bohrspitze. <b>Ergänze alle fehlenden Kanten.</b>`,
    asks: (p) => [{ ...K, ...sackloch(p) }],
    tipps: () => ['Gehe das Loch von oben nach unten durch. Wo ändert die Form?', 'Drei Formen folgen aufeinander: Senkung, Zylinder, Kegel. Jede beginnt mit einem Kreis.'],
    loesung: (p) => ['Öffnung oben: Die Kante läuft hinter dem Schnitt durch.', p.w === 'flach' ? 'Absatz der Senkung: Kante quer über die Bohrung.' : 'Übergang vom Kegel der Senkung in die Bohrung: Kante quer über die Bohrung.', 'Übergang zur Bohrspitze: Kante quer über die Bohrung. An der Spitze selbst ist nur ein Punkt, keine Linie.'],
  }),
  task<{ w: number; sp: boolean }>({
    id: 'bk5', karte: 'kanten-dreh', stufe: 3, familie: 'bild', src: 'nach TB S. 74 und NA S. 51', title: 'Buchse im Halbschnitt',
    gen: () => ({ w: pick([0, 1]), sp: janein() }),
    text: () => 'Eine Buchse im Halbschnitt: oben Ansicht, unten Schnitt. <b>Ergänze alle fehlenden Kanten.</b> Wähle auch die Linienart.',
    asks: (p) => [{ ...K, ...halb(p), arten: ['breit' as const, 'strich' as const] }],
    tipps: () => ['Decke zuerst die untere Hälfte ab: Was fehlt in der Ansicht? Dann umgekehrt.', 'Wo wechselt das Bild von Ansicht zu Schnitt? Dort endet jede Kante, die nur zu einer Hälfte gehört.', 'Muss man in der Ansichtshälfte zeigen, was innen ist? Der Schnitt zeigt es schon.'],
    loesung: () => ['Ansichtshälfte: Absatzkante am Bund von aussen bis zur Mittellinie.', 'Schnitthälfte: Kanten an beiden Stirnseiten und am Absatz der Bohrung, bis zur Mittellinie.', 'Im Halbschnitt zeichnet man keine verdeckten Kanten. Darum gibt es hier keine Strichlinie.'],
  }),
  task<{ w: number; sp: boolean }>({
    id: 'bk6', karte: 'kanten-dreh', stufe: 2, familie: 'bild', title: 'Verdeckte Bohrung und Mittellinie',
    gen: () => ({ w: pick([0, 1]), sp: janein() }),
    text: (p) => `Ein Drehteil in der Ansicht. Von ${p.sp ? 'rechts' : 'links'} kommt eine grosse Bohrung. Sie ist etwa ${p.w ? 'halb so lang' : 'ein Drittel so lang'} wie das Teil und hat einen flachen Grund. Danach folgt die kleine Bohrung, sie ist schon gezeichnet. <b>Es fehlen 5 Linien. Wähle zu jeder die Linienart.</b>`,
    asks: (p) => [{ ...K, k: 'Fehlende Linien zeichnen', ...verdeckt(p), arten: ['breit' as const, 'strich' as const, 'mitte' as const] }],
    tipps: () => ['Eine Linie gehört zur Aussenform, drei zur grossen Bohrung, eine zum ganzen Teil.', 'Die grosse Bohrung endet dort, wo die Strichlinien der kleinen beginnen.', 'Die Mittellinie ist länger als das Teil.'],
    loesung: () => ['Sichtbar: Absatzkante am Bund, breite Volllinie.', 'Verdeckt: zwei Mantellinien und der Absatz der grossen Bohrung, schmale Strichlinien.', 'Mittellinie: schmale Strichpunktlinie. Sie ragt auf beiden Seiten über das Teil hinaus.'],
  }),
  task<{ w: 'bundVorn' | 'bundHinten'; bohrung: 'gross' | 'klein' }>({
    id: 'bk7', karte: 'kanten-dreh', stufe: 3, familie: 'umgekehrt', title: 'Ansicht von links: welche Kreise?',
    gen: () => pick([{ w: 'bundVorn', bohrung: 'klein' }, { w: 'bundVorn', bohrung: 'gross' }, { w: 'bundHinten', bohrung: 'klein' }] as const),
    text: () => 'Links ist eine Buchse im Schnitt. Rechts soll die <b>Ansicht von links</b> stehen. Zeichne alle Kreise, auch die verdeckten. Wähle «Kreis», dann die Mitte, dann einen Punkt auf dem Kreis.',
    asks: (p) => [{ ...K, k: 'Kreise zeichnen', ...stirn(p), arten: ['breit' as const, 'strich' as const], kreis: true }],
    tipps: () => ['Zähle im Schnitt die verschiedenen Durchmesser. Jeder gibt einen Kreis.', 'Die Höhe holst du waagrecht aus dem Schnitt.', 'Du schaust von links auf das Teil. Was liegt vorne, was liegt hinter Material?'],
    loesung: (p) => {
      const weg = [...(p.w === 'bundVorn' ? ['der Schaft hinter dem Bund'] : []), ...(p.bohrung === 'klein' ? ['die grosse Bohrung hinter der kleinen'] : [])];
      return ['Vier Durchmesser geben vier Kreise.', `Verdeckt (Strichlinie): ${weg.join(' und ')}.`, 'Alle anderen Kreise sind sichtbar: breite Volllinie.'];
    },
  }),
  task<{ sp: boolean }>({
    id: 'bk8', karte: 'kanten-dreh', stufe: 3, familie: 'bild', knobel: true, title: 'Schlüsselflächen am Wellenende',
    gen: () => ({ sp: janein() }),
    text: (p) => `Am ${p.sp ? 'linken' : 'rechten'} Ende einer Welle sind vorne und hinten zwei ebene Flächen gefräst. Sie sind halb so lang wie das gezeichnete Wellenstück. Die Stirnansicht steht ${p.sp ? 'rechts' : 'links'} und ist fertig. <b>Ergänze die 3 Kanten in der anderen Ansicht.</b>`,
    asks: (p) => [
      { ...K, ...flaechen(p) },
      { kind: 'choice' as const, k: 'Warum geht die Kante am Ende der Fläche nicht über den ganzen ⌀?', opts: ['Oben und unten ist die Kante nur verdeckt', 'Oben und unten ist der Mantel nicht gefräst', 'Kanten an Flächen zeichnet man immer kürzer'], a: 1, why: ['Oben und unten gibt es dort gar keine Kante, auch keine verdeckte.', undefined, 'So eine Regel gibt es nicht. Man zeichnet die Kante so lang, wie sie wirklich ist.'] },
    ],
    tipps: () => ['Suche in der Stirnansicht die zwei geraden Linien. Wie hoch sind sie?', 'Übertrage diese Höhe waagrecht in die andere Ansicht.', 'Die Fläche ist von vorne gesehen ein Rechteck. Eine Seite davon ist schon da.'],
    loesung: () => ['Die Fläche erscheint als Rechteck. Seine Höhe kommt aus der Stirnansicht.', 'Zwei Kanten laufen der Welle entlang, eine steht am Ende der Fläche.', 'Oben und unten läuft der Mantel ohne Absatz weiter. Darum ist die Kante am Ende der Fläche kürzer als der ⌀.', 'Mit gekreuzten schmalen Volllinien könnte man die ebene Fläche zusätzlich kennzeichnen (NA S. 48).'],
  }),
];
