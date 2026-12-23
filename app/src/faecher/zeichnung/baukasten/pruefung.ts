// Probeklausur «Zeichnen am Bildschirm» (30 P): ein Projekt, eine Riemen-Spannrolle. Achse, Buchse, Rolle, Halteplatte, Stellwinkel, Zusammenbau.
// Stil wie die Klausur Bemassung des Lehrers (Funktionsmass direkt, Rest weglassen, Parallelbemassung ab Bezugskanten). Eigene Teile und Werte.
// Abmasse ⌀20 H7/f7 und ⌀26 H7/r6: Tabellenbuch Metall S. 108.
import { task, type Kante, type MassOrt, type Task, type TippStelle } from '../../../core/types';
import { SYMBOLE, z, zeileText, type Ort } from '../../../core/gps';
import { bezug, hinweislinie, indikator, indikatorBreite } from '../../../core/draw/gps';
import { C, blatt, el, gross, massV, txt } from '../../../core/draw/svg';
import { fmt, mischen, pick } from '../../../core/zahl';
import {
  M, PL, W, achseBild, achseLaenge, buchseHalb, lochMass, netz, passungsBild, platteBild, pq, rolleKontur, rolleSchnitt, spannrolle, wS, wV, winkelBild, zusammenbauX,
  type BFehler, type Netz, type P, type Platte, type ZFehler,
} from './bilder-pruefung';

const PROJEKT = '<b>Projekt Spannrolle:</b> Eine Rolle spannt einen Flachriemen.';
const SRC = 'Probeklausur, Stoff TopDesign';

/** Abmasse in µm [unteres, oberes], Nennmass über 18 bis 30 mm, Tabellenbuch S. 108. */
export const ABM: Record<'H7' | 'f7' | 'r6', [number, number]> = { H7: [0, 21], f7: [-41, -20], r6: [28, 41] };
const mm3 = (x: number) => x.toFixed(3).replace('.', ',');

// ---------- bz1: Achse ----------
const A = M.achse;
const achsNetz = (dir: 1 | -1, lauf: number): Netz => { const b = achseLaenge(lauf) * 6; return { ox: dir > 0 ? 130 : 130 + b, oy: 120, k: 6, dir }; };
function achsOrte(dir: 1 | -1, lauf: number): MassOrt[] {
  const q = netz(achsNetz(dir, lauf)), L = achseLaenge(lauf), x1 = A.bund, x2 = A.bund + lauf;
  const yr = (d: number) => q(0, d / 2)[1], h = (a: number, b: number, y: number, ya: number, yb: number) => ({ art: 'h' as const, x1: q(a, 0)[0], x2: q(b, 0)[0], y, ya, yb });
  const y1 = yr(A.dBund) + 34;
  return [
    { id: 'bund', lage: h(0, x1, y1, yr(A.dBund), yr(A.dBund)), msg: 'Diese Masslinie misst nur die Dicke vom Bund.' },
    { id: 'lauf', lage: h(x1, x2, y1, yr(A.dBund), yr(A.dLauf)), msg: 'Diese Masslinie misst die Lauffläche zwischen Bund und Platte.' },
    { id: 'zapfen', lage: h(x2, L, y1, yr(A.dLauf), yr(A.dZapfen)), msg: 'Diese Masslinie misst nur den Zapfen in der Platte.' },
    { id: 'beide', lage: h(x1, L, y1 + 32, yr(A.dBund), yr(A.dZapfen)), msg: 'Diese Masslinie misst Lauffläche und Zapfen zusammen. So steht das Funktionsmass nicht direkt da.' },
    { id: 'total', lage: h(0, L, y1 + 64, yr(A.dBund), yr(A.dZapfen)), msg: 'Diese Masslinie misst die ganze Länge der Achse.' },
    { id: 'dBund', lage: { art: 'v', y1: q(0, -A.dBund / 2)[1], y2: yr(A.dBund), x: q(0, 0)[0] - dir * 36, xa: q(0, 0)[0] }, msg: 'Diese Masslinie misst den Durchmesser vom Bund.' },
    { id: 'dLauf', lage: { art: 'v', y1: q(0, -A.dLauf / 2)[1], y2: yr(A.dLauf), x: q(L, 0)[0] + dir * 72, xa: q(x2, 0)[0] }, msg: 'Diese Masslinie misst den Durchmesser der Lauffläche.' },
  ];
}
function achsBasis(dir: 1 | -1, lauf: number) {
  const n = achsNetz(dir, lauf), q = netz(n), s = achseBild(n, lauf), L = achseLaenge(lauf);
  massV(s, q(0, -A.dZapfen / 2)[1], q(0, A.dZapfen / 2)[1], q(L, 0)[0] + dir * 36, '⌀16 h6', q(L, 0)[0]);
  return gross(s, 18);
}

// ---------- bz3 / bz4: Rolle ----------
const R = M.rolle;
const rolleNetz = (dir: 1 | -1): Netz => ({ ox: dir > 0 ? 240 : 400, oy: 180, k: 4, dir });

const GPS = {
  lauf: { t: 'Bei einer Umdrehung um die Achse der Bohrung ⌀26 darf die Messuhr höchstens {w} mm ausschlagen. Die Uhr bleibt dabei an <b>einer</b> Stelle stehen.', g: 'Die Uhr bleibt stehen, darum gilt jeder Kreis einzeln: Einfacher Lauf.' },
  gesamtlauf: { t: 'Die Rolle dreht sich um die Achse der Bohrung ⌀26. Die Messuhr fährt dabei über die <b>ganze Breite</b>. Sie darf höchstens {w} mm ausschlagen.', g: 'Die Uhr fährt über die ganze Breite, darum gilt die ganze Fläche: Gesamtlauf.' },
} as const;
type GpsP = { art: keyof typeof GPS; w: string };
const GN: Netz = { ox: 190, oy: 215, k: 3.2, dir: 1 }, gq = netz(GN);
const GX = { d80: gq(0, 0)[0] - 44, d26: gq(R.breite, 0)[0] + 40, rx: gq(R.breite, 0)[0] + 14, ry: 26 };
const pfeilOrte: Ort[] = [
  { id: 'mantel', ...xy(gq(18, -R.D / 2)), dir: 'up' },
  { id: 'achse', x: GX.d80, y: gq(0, -R.D / 2)[1], dir: 'up', msg: 'In Verlängerung der Masslinie meint der Pfeil die Achse der Rolle. Toleriert ist aber die Lauffläche. Der Pfeil steht deutlich neben der Masslinie.' },
  { id: 'stirn', ...xy(gq(R.kranz, -30)), dir: 'right', msg: 'Hier zeigt der Pfeil auf die Stirnfläche. Der Riemen läuft aber auf dem Mantel ⌀80.' },
];
const bezugOrte: Ort[] = [
  { id: 'bohrung', x: GX.d26, y: gq(0, R.bohrung / 2)[1], dir: 'down' },
  { id: 'unten', ...xy(gq(18, R.D / 2)), dir: 'down', msg: 'Das ist die Lauffläche selbst. Der Bezug ist die Achse, um die sich die Rolle dreht.' },
  { id: 'aussen', x: GX.d80, y: gq(0, R.D / 2)[1], dir: 'down', msg: 'So ist die Achse vom Aussendurchmesser der Bezug. Die Rolle dreht sich aber um die Achse der Bohrung.' },
];
function xy(p: P) { return { x: p[0], y: p[1] }; }
function gpsBasis(w: number, platzhalter = true) {
  const s = blatt(430, 'Rolle im Schnitt mit leerem Toleranzrahmen');
  rolleSchnitt(s, GN, { kanten: true, mitte: true, abstand: 10 });
  massV(s, gq(0, -R.D / 2)[1], gq(0, R.D / 2)[1], GX.d80, '⌀80', gq(0, 0)[0]);
  massV(s, gq(0, -R.bohrung / 2)[1], gq(0, R.bohrung / 2)[1], GX.d26, '⌀26 H7', gq(R.breite, 0)[0]);
  if (!platzhalter) return gross(s, 18);
  s.append(el('rect', { x: GX.rx, y: GX.ry, width: w, height: 30, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.3, 'stroke-dasharray': '5 3' }));
  txt(s, GX.rx + w / 2, GX.ry + 21, '?', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  return gross(s, 18);
}
function gpsLeiter(g: SVGGElement, o: Ort) {
  const ym = GX.ry + 15;
  if (o.dir === 'right') hinweislinie(g, [[o.x + 40, GX.ry + 30], [o.x + 40, o.y], [o.x, o.y]]);
  else hinweislinie(g, [[GX.rx, ym], [o.x, ym], [o.x, o.y]]);
}

// ---------- bz5: Halteplatte ----------
function plattenOrte(p: Platte): MassOrt[] {
  const [x0, y0] = pq(0, 0), [x1, y1] = pq(p.L, p.H), [ax, ay] = pq(p.a, p.b), e = pq(p.e, p.u);
  return [
    { id: 'xLinks', lage: { art: 'h', x1: x0, x2: ax, y: y0 + 60, ya: y0, yb: ay }, msg: 'Diese Masslinie geht von der linken Kante bis zur Mitte der grossen Bohrung.' },
    { id: 'xLoch', lage: { art: 'h', x1: e[0], x2: ax, y: y1 - 34, ya: e[1], yb: ay }, msg: 'Diese Masslinie beginnt bei der kleinen Bohrung. Verlangt ist aber die linke Kante als Bezugskante.' },
    { id: 'xRechts', lage: { art: 'h', x1: ax, x2: x1, y: y1 - 34, ya: ay, yb: y1 }, msg: 'Diese Masslinie beginnt an der rechten Kante. Die Bezugskante ist links.' },
    { id: 'yUnten', lage: { art: 'v', y1: ay, y2: y0, x: x0 - 60, xa: ax }, msg: 'Diese Masslinie geht von der unteren Kante bis zur Mitte der grossen Bohrung.' },
    { id: 'yOben', lage: { art: 'v', y1: y1, y2: ay, x: x1 + 34, xa: x1 }, msg: 'Diese Masslinie beginnt an der oberen Kante. Die Bezugskante ist unten.' },
    { id: 'dGross', lage: { art: 'frei', ...lochMass([ax, ay], 8 * PL.k, 145, 26, 84) }, msg: 'Diese Angabe zeigt auf die grosse Bohrung. Durch sie geht der Zapfen der Achse.' },
    { id: 'dKlein', lage: { art: 'frei', ...lochMass(e, 4.5 * PL.k, 50, 20, 62) }, msg: 'Diese Angabe zeigt auf eine kleine Bohrung für die Befestigungsschrauben.' },
  ];
}

// ---------- bz6: Stellwinkel ----------
const kantenWinkel = (vorn: boolean): Kante[] => [
  { name: 'Stufe oben (Vorderansicht)', von: wV(0, W.stufe), bis: wV(W.wand, W.stufe), art: vorn ? 'breit' : 'strich', warum: vorn ? 'Die Stufe liegt vorne. Du siehst ihre Kante von vorne direkt: breite Volllinie.' : 'Die Stufe liegt hinten. Die Wand davor verdeckt sie: Strichlinie.' },
  { name: 'Decke der Nut (Vorderansicht)', von: wV(0, W.nutH), bis: wV(W.L, W.nutH), art: 'strich', warum: 'Die Nut läuft unten durch die ganze Länge. Von vorne ist sie verdeckt: Strichlinie.' },
  { name: 'Oberkante vom Fuss (von links)', von: wS(W.B, W.fuss), bis: wS(0, W.fuss), art: 'strich', warum: 'Von links steht die Wand vor dem Fuss. Seine Oberkante ist verdeckt: Strichlinie.' },
];
const WINKEL_VORHANDEN = (vorn: boolean): [number, number, number, number][] => {
  const m = W.B / 2, a = W.nutB / 2, st = vorn ? W.stufeB : W.B - W.stufeB, tief = vorn ? 0 : W.B, hoch = vorn ? W.B : 0;
  const L = (p: P, q: P): [number, number, number, number] => [...p, ...q];
  return [
    L(wV(0, 0), wV(W.L, 0)), L(wV(W.L, 0), wV(W.L, W.fuss)), L(wV(W.L, W.fuss), wV(W.wand, W.fuss)), L(wV(W.wand, W.fuss), wV(W.wand, W.H)), L(wV(W.wand, W.H), wV(0, W.H)), L(wV(0, W.H), wV(0, 0)),
    L(wS(tief, 0), wS(tief, W.stufe)), L(wS(tief, W.stufe), wS(st, W.stufe)), L(wS(st, W.stufe), wS(st, W.H)), L(wS(st, W.H), wS(hoch, W.H)), L(wS(hoch, W.H), wS(hoch, 0)),
    L(wS(0, 0), wS(m - a, 0)), L(wS(m - a, 0), wS(m - a, W.nutH)), L(wS(m - a, W.nutH), wS(m + a, W.nutH)), L(wS(m + a, W.nutH), wS(m + a, 0)), L(wS(m + a, 0), wS(W.B, 0)),
  ];
};

// ---------- bz7: Buchse im Halbschnitt ----------
const BN: Netz = { ox: 185, oy: 130, k: 8, dir: 1 }, bq = netz(BN);
const B_GRUND = ['Falsche Linienart', 'Kante zu viel', '⌀-Zeichen fehlt', 'Mass zu viel', 'Kante fehlt', 'Schraffur fehlt'];
const B_FEHLER: Record<BFehler, { g: number; m: string }> = {
  trenn: { g: 0, m: 'Zwischen Ansicht und Schnitt steht nur die Mittellinie: schmale Strichpunktlinie, keine breite Volllinie.' },
  verdeckt: { g: 1, m: 'Im Halbschnitt zeichnet man keine verdeckten Kanten. Die Innenform sieht man schon in der Schnitthälfte.' },
  zeichen: { g: 2, m: 'Die Bohrung ist rund und hier von der Seite gezeichnet. Das Mass heisst ⌀20 H7.' },
  kette: { g: 3, m: 'Drei Masse 10 und dazu 30: Die Kette ist geschlossen. Ein Mass 10 muss weg.' },
  kante: { g: 4, m: 'Am linken Rand der Freidrehung fehlt die Umlaufkante: breite Volllinie von der Mittellinie bis zum Grund.' },
};
function buchseStellen(f: BFehler[]): TippStelle[] {
  const b = M.buchse, y1 = bq(0, b.D / 2)[1];
  const st = (key: BFehler, id: string, name: string, p: P, q: P | null, gut: string, auch?: TippStelle['auch']): TippStelle => ({
    id, name, x: p[0], y: p[1], ...(q ? { x2: q[0], y2: q[1] } : {}), ...(auch ? { auch } : {}), ...(f.includes(key) ? { fehler: true, grund: B_FEHLER[key].g, msg: B_FEHLER[key].m } : { msg: gut }),
  });
  return [
    st('trenn', 'trenn', 'Linie zwischen den Hälften', bq(1.5, 0), bq(7, 0), 'Die beiden Hälften trennt eine schmale Strichpunktlinie. Das stimmt.', [[...bq(12.5, 0), ...bq(13.5, 0)], [...bq(23, 0), ...bq(28, 0)]]),
    st('verdeckt', 'ansicht', 'Obere Hälfte', bq(6, -7.5), bq(24, -7.5), 'Die obere Hälfte ist eine Ansicht ohne verdeckte Kanten. Das stimmt.', f.includes('verdeckt') ? [[...bq(1, -10), ...bq(29, -10)], [...bq(b.f1, -9), ...bq(b.f1, -3.5)], [...bq(b.f2, -9), ...bq(b.f2, -3.5)]] : undefined),
    st('zeichen', 'innen', 'Mass rechts aussen', [bq(b.L, 0)[0] + 42, bq(0, 2)[1]], [bq(b.L, 0)[0] + 42, bq(0, 8)[1]], 'Das ⌀-Zeichen ist da. Die abgebrochene Masslinie mit einem Pfeil ist im Halbschnitt erlaubt.'),
    st('kette', 'kette', 'Obere Reihe der Längenmasse', [bq(1, 0)[0], y1 + 30], [bq(29, 0)[0], y1 + 30], 'Zwei Masse 10 legen die Freidrehung fest. Der Rest ergibt sich aus der Gesamtlänge.',
      // Die geschlossene Kette betrifft auch die Gesamtlänge: Tipp dort gilt ebenfalls
      f.includes('kette') ? [[bq(8, 0)[0], y1 + 62, bq(22, 0)[0], y1 + 62]] : undefined),
    st('kante', 'links', 'Linker Rand der Freidrehung', bq(b.f1, 3), bq(b.f1, 9), 'Die Umlaufkante der Freidrehung ist gezeichnet.'),
    { id: 'rechts', name: 'Rechter Rand der Freidrehung', x: bq(b.f2, 0)[0], y: bq(0, 3)[1], x2: bq(b.f2, 0)[0], y2: bq(0, 9)[1], msg: 'Die Umlaufkante der Freidrehung ist gezeichnet.' },
    { id: 'grund', name: 'Mass ⌀23', x: bq(15, 0)[0] + 2, y: bq(0, 4)[1], x2: bq(15, 0)[0] + 2, y2: bq(0, 9)[1], msg: 'Innenmass im Halbschnitt: Masslinie abgebrochen, ein Pfeil, etwas über die Mittellinie hinaus. Richtig.' },
    ...(f.includes('kette') ? [] : [{ id: 'gesamt', name: 'Mass 30', x: bq(12, 0)[0], y: y1 + 62, x2: bq(18, 0)[0], y2: y1 + 62, msg: 'Die Gesamtlänge steht aussen. Das stimmt.' }]),
    { id: 'aussen', name: 'Mass links aussen', x: bq(0, 0)[0] - 42, y: bq(0, -4)[1], x2: bq(0, 0)[0] - 42, y2: bq(0, 4)[1], msg: 'Aussendurchmesser mit Toleranzklasse: richtig.' },
    { id: 'wand', name: 'Schnittfläche links', x: bq(4, 0)[0], y: bq(0, 11.5)[1], msg: 'Die geschnittene Wand ist unter 45° schraffiert: richtig.' },
  ];
}

// ---------- bz8: Zusammenbau ----------
const ZN: Netz = { ox: 190, oy: 205, k: 4.4, dir: 1 }, zq = netz(ZN);
const Z_GRUND = ['Teil längs geschnitten', 'Schraffur wie Nachbarteil', 'Kante fehlt', 'Falsche Linienart', 'Schraffur fehlt'];
const Z_FEHLER: Record<ZFehler, { g: number; m: string; r: string }> = {
  achse: { g: 0, m: 'Die Achse ist ein Vollteil. Man schneidet sie längs nicht. Schraffiert ist nur der Teilschnitt am Gewinde.', r: 'Achse nicht schraffieren.' },
  buchse: { g: 1, m: 'Buchse und Rolle berühren sich. Angrenzende Teile brauchen eine andere Richtung oder einen anderen Abstand der Schraffur.', r: 'Buchse in Gegenrichtung und enger schraffieren.' },
  kante: { g: 2, m: 'Hinter dem Schnitt sieht man den Rand der Eindrehung ⌀44. An der Stirnseite fehlt die breite Volllinie.', r: 'Kante an der linken Stirnseite über ⌀44 ergänzen.' },
  schraube: { g: 0, m: 'Schrauben schneidet man längs nicht. Kopf und Schaft bleiben ohne Schraffur.', r: 'Schraube nicht schraffieren.' },
  mitte: { g: 3, m: 'Die Mittellinie ist eine schmale Strichpunktlinie, keine breite Volllinie.', r: 'Mittellinie als schmale Strichpunktlinie zeichnen.' },
};
function zusammenStellen(f: ZFehler[]): TippStelle[] {
  const st = (key: ZFehler, name: string, p: P, q: P | null, gut: string, auch: TippStelle['auch'] = []): TippStelle => ({
    id: key, name, x: p[0], y: p[1], ...(q ? { x2: q[0], y2: q[1] } : {}), auch, ...(f.includes(key) ? { fehler: true, grund: Z_FEHLER[key].g, msg: Z_FEHLER[key].m } : { msg: gut }),
  });
  const gut = (id: string, name: string, p: P, msg: string, auch: TippStelle['auch'] = []): TippStelle => ({ id, name, x: p[0], y: p[1], auch, msg });
  const strecke = (a: P, b: P): [number, number, number, number] => [...a, ...b];
  return [
    st('achse', 'Achse', zq(14, 5.5), zq(24, 5.5), 'Die Achse ist ein Vollteil und bleibt ohne Schraffur. Das stimmt.',
      [strecke(zq(14, -5.5), zq(24, -5.5)), strecke(zq(7, -12), zq(7, -7)), strecke(zq(7, 7), zq(7, 12)), ...(f.includes('mitte') ? [] : [strecke(zq(7, 0), zq(24, 0))])]),
    st('buchse', 'Schraffur von Rolle und Buchse', zq(18, -22), zq(18, -11.6), 'Rolle und Buchse sind in verschiedene Richtungen schraffiert. Das stimmt.',
      [strecke(zq(13, -11.6), zq(37, -11.6)), strecke(zq(13, 11.6), zq(37, 11.6)), strecke(zq(5, -32), zq(30, -32)), strecke(zq(5, 32), zq(30, 32)), strecke(zq(16, 20), zq(30, 20)), strecke(zq(16, -20), zq(30, -20))]),
    st('kante', 'Linke Stirnseite in der Mitte', zq(0, -19), zq(0, -7), 'Der Rand der Eindrehung ist als breite Volllinie gezeichnet.', [strecke(zq(0, 7), zq(0, 19))]),
    st('schraube', 'Schraube', zq(zusammenbauX.kopf, -3), zq(zusammenbauX.kopf, 3), 'Die Schraube bleibt längs ohne Schraffur. Das stimmt.'),
    st('mitte', 'Linie auf der Drehachse', zq(-8, 0), zq(-5, 0), 'Die Mittellinie ist eine schmale Strichpunktlinie und ragt über das Teil hinaus.', f.includes('mitte') ? [strecke(zq(10, 0), zq(50, 0)), zq(70, 0)] : [zq(70, 0)]),
    gut('platte', 'Halteplatte', zq(zusammenbauX.platte, 28), 'Die Platte ist geschnitten und in Gegenrichtung zur Scheibe schraffiert. Das stimmt.', [strecke(zq(zusammenbauX.platte, 16), zq(zusammenbauX.platte, 40)), strecke(zq(zusammenbauX.platte, -30), zq(zusammenbauX.platte, -14))]),
    gut('scheibe', 'Scheibe', zq(zusammenbauX.scheibe, 11), 'Die Scheibe ist hohl. Man schneidet und schraffiert sie. Das stimmt.', [zq(zusammenbauX.scheibe, -11)]),
    gut('nabe', 'Eindrehung mit Bund', zq(6, 19), 'Der Bund liegt frei in der Eindrehung. Hier ist Luft und darum keine Schraffur.'),
  ];
}

export const AUFGABEN: Task[] = [
  task<{ b: number; dir: 1 | -1 }>({
    id: 'bz1', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} Kap. 5`,
    title: 'Klausur 1: Achse bemassen (6 P)',
    gen: () => ({ b: pick([30, 32, 34]), dir: pick([1, -1] as const) }),
    text: (p) => `${PROJEKT} Es gibt sie in drei Breiten. Hier ist die Buchse ${p.b} mm lang. Sie dreht sich mit der Rolle auf der Achse und braucht 0,5 mm seitliches Spiel. Der Zapfen steckt in der 15 mm dicken Halteplatte und ist 1 mm kürzer als die Platte.<br>Bemasse die Achse funktionsgerecht. Die Dicke vom Bund ist für die Funktion nicht wichtig. <b>Ein Mass ist überflüssig, lass es weg.</b> (Gewinde und Fasen fehlen im Bild absichtlich.)`,
    asks: (p) => {
      const lauf = p.b + 0.5;
      return [{
        kind: 'masse' as const, k: 'Masse an den richtigen Ort setzen', basis: () => achsBasis(p.dir, lauf), orte: achsOrte(p.dir, lauf),
        masse: [
          { id: 'L', label: fmt(achseLaenge(lauf)), richtig: ['total'], warum: 'Die Gesamtlänge braucht man zum Ablängen. Das grösste Mass liegt aussen.' },
          { id: 'b', label: '8', richtig: [], warum: '8 ergibt sich aus der Gesamtlänge und den zwei Funktionsmassen. Mit diesem Mass wäre die Kette geschlossen.' },
          { id: 'l', label: `${fmt(lauf)}±0,1`, richtig: ['lauf'], warum: 'Funktionsmass: Buchse plus 0,5 mm Spiel. Es steht direkt und mit Toleranz da.' },
          { id: 'z', label: '14', richtig: ['zapfen'], warum: 'Platte 15 mm minus 1 mm. So klemmt die Scheibe die Platte und nicht den Zapfen.' },
          { id: 'D', label: '⌀32', richtig: ['dBund'], warum: 'Der grösste Durchmesser gehört zum Bund.' },
          { id: 'd', label: '⌀20 f7', richtig: ['dLauf'], warum: 'Auf ⌀20 f7 dreht sich die Buchse. f7 gehört zu einer Welle mit Spiel.' },
        ],
      }];
    },
    tipps: () => ['Rechne zuerst Lauffläche und Zapfen aus dem Text aus.', 'Ein Funktionsmass trägt man direkt ein, nicht als Summe.', 'Gesamtlänge und zwei Teillängen genügen bei drei Absätzen.'],
    loesung: (p) => [`Lauffläche: ${p.b} + 0,5 = ${fmt(p.b + 0.5)} mm. Zapfen: 15 − 1 = 14 mm.`, `Gesamtlänge: ${fmt(achseLaenge(p.b + 0.5))} mm. Der Bund ergibt sich: ${fmt(achseLaenge(p.b + 0.5))} − ${fmt(p.b + 0.5)} − 14 = 8 mm. Dieses Mass bleibt weg.`, '⌀32 gehört zum Bund, ⌀20 f7 zur Lauffläche.'],
  }),
  task<{ hoch: boolean; gs: boolean; gu: boolean }>({
    id: 'bz2', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC} Kap. 6; Abmasse: Tabellenbuch S. 108`,
    title: 'Klausur 2: Passungen der Buchse (3 P)',
    gen: () => ({ hoch: pick([true, false]), gs: pick([true, false]), gu: pick([true, false]) }),
    draw: () => passungsBild(),
    text: () => 'Die Buchse ist in die Rolle eingepresst. Die Achse dreht sich in der Buchse. Schlage die Abmasse im Tabellenbuch nach. Nimm für die Bohrung der Buchse das fertige Mass nach dem Einpressen.',
    asks: (p) => [
      { k: `a) ${p.hoch ? 'Höchstmass' : 'Mindestmass'} der Achse ⌀20 f7`, unit: 'mm', v: 20 + ABM.f7[p.hoch ? 1 : 0] / 1000, d: 3, exakt: true },
      { k: `b) ${p.gs ? 'Höchstspiel' : 'Mindestspiel'} zwischen Buchse und Achse`, unit: 'µm', v: p.gs ? ABM.H7[1] - ABM.f7[0] : ABM.H7[0] - ABM.f7[1], d: 0, exakt: true },
      { k: `c) ${p.gu ? 'Höchstübermass' : 'Mindestübermass'} zwischen Buchse und Rolle (ohne Vorzeichen)`, unit: 'µm', v: p.gu ? ABM.r6[1] - ABM.H7[0] : ABM.r6[0] - ABM.H7[1], d: 0, exakt: true },
    ],
    fehler: (p) => [
      { ask: 0, v: 20 - ABM.f7[p.hoch ? 1 : 0] / 1000, msg: 'Das Vorzeichen stimmt nicht. Die Abmasse von f7 sind negativ.' },
      { ask: 0, v: 20 + ABM.f7[p.hoch ? 0 : 1] / 1000, msg: 'Das ist das andere Grenzmass.' },
      { ask: 1, v: p.gs ? ABM.H7[0] - ABM.f7[1] : ABM.H7[1] - ABM.f7[0], msg: p.gs ? 'Das ist das Mindestspiel. Gesucht ist der grösste Abstand.' : 'Das ist das Höchstspiel. Gesucht ist der kleinste Abstand.' },
      { ask: 2, v: p.gu ? ABM.r6[0] - ABM.H7[1] : ABM.r6[1] - ABM.H7[0], msg: p.gu ? 'Das ist das Mindestübermass.' : 'Das ist das Höchstübermass.' },
    ],
    tipps: () => ['Beide Nennmasse liegen im gleichen Bereich der Tabelle: über 18 bis 30 mm.', 'Am meisten Spiel gibt es bei der grössten Bohrung und der kleinsten Welle.', 'Übermass: Die Buchse aussen ist grösser als die Bohrung der Rolle.'],
    loesung: (p) => [
      'Abmasse: H7 = +21/0 µm, f7 = −20/−41 µm, r6 = +41/+28 µm.',
      p.hoch ? `a) 20 − 0,020 = ${mm3(19.98)} mm` : `a) 20 − 0,041 = ${mm3(19.959)} mm`,
      p.gs ? 'b) grösste Bohrung − kleinste Achse: 21 − (−41) = 62 µm' : 'b) kleinste Bohrung − grösste Achse: 0 − (−20) = 20 µm',
      p.gu ? 'c) grösste Buchse − kleinste Bohrung: 41 − 0 = 41 µm' : 'c) kleinste Buchse − grösste Bohrung: 28 − 21 = 7 µm',
    ],
  }),
  task<{ dir: 1 | -1 }>({
    id: 'bz3', karte: 'klausur', stufe: 2, familie: 'bild',
    title: 'Klausur 3: Rolle im Schnitt fertig zeichnen (4 P)',
    gen: () => ({ dir: pick([1, -1] as const) }),
    text: () => 'Die Rolle ist im Vollschnitt gezeichnet, noch ohne Buchse. Sie hat eine Bohrung ⌀26 und auf einer Seite eine Eindrehung ⌀44 für den Bund der Achse. Schnittflächen und Schraffur sind fertig. <b>Es fehlen 4 Linien.</b> Zeichne sie mit der richtigen Linienart.',
    asks: (p) => {
      const n = rolleNetz(p.dir), q = netz(n), rE = R.eindrehung / 2, rB = R.bohrung / 2;
      const kontur = rolleKontur();
      return [{
        kind: 'kanten' as const, k: 'Fehlende Linien zeichnen', arten: ['breit', 'strich', 'mitte'],
        basis: () => { const s = blatt(360, 'Rolle im Vollschnitt, unvollständig'); rolleSchnitt(s, n); return s; },
        punkte: [-1, 1].flatMap((v): P[] => [q(0, v * rE), q(0, v * rB), q(R.tiefe, v * rE), q(R.tiefe, v * rB), q(R.breite, v * rE), q(R.breite, v * rB)]).concat([q(-9, 0), q(R.breite + 9, 0)]),
        soll: [
          { name: 'Rand der Eindrehung an der Stirnseite', von: q(0, -rE), bis: q(0, rE), warum: 'Hinter dem Schnitt siehst du den Rand der Eindrehung. Er läuft als breite Volllinie über die offene Eindrehung.' },
          { name: 'Rand der Bohrung in der Eindrehung', von: q(R.tiefe, -rB), bis: q(R.tiefe, rB), warum: 'Am Grund der Eindrehung beginnt die Bohrung. Ihr Rand ist hinten sichtbar.' },
          { name: 'Rand der Bohrung an der Nabe', von: q(R.breite, -rB), bis: q(R.breite, rB), warum: 'Auch am anderen Ende siehst du den Rand der Bohrung als breite Volllinie.' },
          { name: 'Mittellinie', von: q(-9, 0), bis: q(R.breite + 9, 0), art: 'mitte', warum: 'Jedes Drehteil hat eine Mittellinie: schmale Strichpunktlinie, etwas über das Teil hinaus.' },
        ],
        vorhanden: [-1, 1].flatMap((v) => kontur.map(([x, y], i): [number, number, number, number] => { const [a, b] = kontur[(i + 1) % kontur.length]; return [...q(x, v * y), ...q(a, v * b)]; })),
      }];
    },
    tipps: () => ['Denk dir die halbe Rolle in der Hand. Was siehst du hinter der Schnittfläche?', 'Überall, wo innen ein Durchmesser beginnt oder endet, liegt ein Kreis. Von der Seite ist er eine Linie.', 'Eine der vier Linien ist keine Kante.'],
    loesung: () => ['Umlaufkanten: über ⌀44 an der Stirnseite, über ⌀26 am Grund der Eindrehung und über ⌀26 am Ende der Nabe. Alle als breite Volllinie.', 'Dazu die Mittellinie als schmale Strichpunktlinie über das ganze Teil hinaus.'],
  }),
  task<GpsP>({
    id: 'bz4', karte: 'klausur', stufe: 3, familie: 'kette',
    title: 'Klausur 4: Rundlauf der Rolle tolerieren (2 P)',
    gen: () => ({ art: pick(['lauf', 'gesamtlauf'] as const), w: pick(['0,03', '0,05', '0,08']) }),
    text: (p) => `Der Riemen soll ruhig auf dem Mantel ⌀80 laufen. ${GPS[p.art].t.replace('{w}', p.w)}<br>Fülle den Rahmen aus. Setze dann den Hinweispfeil und das Bezugsdreieck.`,
    asks: (p) => {
      const zeile = [z(p.art, p.w, ['A'])], w = indikatorBreite(zeile);
      return [
        { kind: 'rahmen' as const, k: 'a) Toleranzrahmen ausfüllen', soll: zeile, hilfe: { sym: GPS[p.art].g, zone: 'Der Lauf wird mit der Messuhr gemessen. Vor dem Wert steht kein ⌀.', bezug: 'Bezug A ist die Achse der Bohrung ⌀26.' } },
        {
          kind: 'setzen' as const, k: 'b) Hinweispfeil und Bezug A setzen', basis: () => gpsBasis(w), pfeilOrte, pfeil: 'mantel',
          bezuege: [{ name: 'A', orte: bezugOrte, richtig: 'bohrung' }],
          vorschau: (g: SVGGElement, o: Ort | null, bs: (Ort | null)[]) => { if (o) gpsLeiter(g, o); if (bs[0]) bezug(g, bs[0].x, bs[0].y, 'A', bs[0].dir, 10); },
          fertig: (g: SVGGElement) => { indikator(g, GX.rx, GX.ry, zeile); },
        },
      ];
    },
    tipps: () => ['Dreht sich das Teil an der Messuhr, geht es um eine Lauftoleranz. Davon gibt es zwei.', 'Toleriert ist eine Fläche, der Bezug ist eine Achse. Beide zeigt man verschieden an.'],
    loesung: (p) => [`a) ${zeileText(z(p.art, p.w, ['A']))}. ${GPS[p.art].g}`, `b) ${SYMBOLE[p.art].n} toleriert die Lauffläche: Pfeil auf den Mantel, deutlich neben der Masslinie ⌀80.`, 'Bezug A ist die Achse der Bohrung: Dreieck in Verlängerung der Masslinie ⌀26 H7.'],
    loesungsbild: (p) => {
      const zeile = [z(p.art, p.w, ['A'])], s = gpsBasis(0, false), g = el('g', {});
      gpsLeiter(g, pfeilOrte[0]); bezug(g, bezugOrte[0].x, bezugOrte[0].y, 'A', 'down', 10); indikator(g, GX.rx, GX.ry, zeile);
      s.append(g);
      return s;
    },
  }),
  task<Platte>({
    id: 'bz5', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} Kap. 5`,
    title: 'Klausur 5: Halteplatte parallel bemassen (4 P)',
    gen: () => ({ L: 120, H: 80, e: pick([18, 20]), u: pick([15, 16]), a: pick([72, 75, 78]), b: pick([48, 50, 52]) }),
    text: () => 'Die Halteplatte (15 mm dick) trägt die Achse in der grossen Bohrung. Bemasse sie weiter mit <b>Parallelbemassung</b>. Die Massbezugskanten sind <b>links und unten</b>. Ein Teil der Masse steht schon da.',
    asks: (p) => [{
      kind: 'masse' as const, k: 'Masse an den richtigen Ort setzen', basis: () => platteBild(p), orte: plattenOrte(p),
      masse: [
        { id: 'x', label: String(p.a), richtig: ['xLinks'], warum: 'Die Lage der Bohrung zählt ab der linken Bezugskante bis zur Mitte.' },
        { id: 'y', label: String(p.b), richtig: ['yUnten'], warum: 'Die Höhe der Bohrung zählt ab der unteren Bezugskante bis zur Mitte.' },
        { id: 'D', label: '⌀16 H7', richtig: ['dGross'], warum: 'In die grosse Bohrung kommt der Zapfen ⌀16 h6. H7 gehört zu einer Bohrung.' },
        { id: 'd', label: '2× ⌀9', richtig: ['dKlein'], warum: 'Es gibt zwei gleiche Bohrungen. Eine Angabe mit 2× genügt.' },
      ],
    }],
    tipps: () => ['Bei der Parallelbemassung beginnen alle Masse an der gleichen Kante.', 'Bohrungen bemasst man bis zur Mitte.', 'Wie viele Bohrungen sind gleich gross?'],
    loesung: (p) => [`${p.a} geht von der linken Kante bis zur Mitte der grossen Bohrung, ${p.b} von der unteren Kante.`, '⌀16 H7 zeigt auf die Bohrung für den Zapfen, 2× ⌀9 auf eine der beiden kleinen Bohrungen.'],
  }),
  task<{ vorn: boolean }>({
    id: 'bz6', karte: 'klausur', stufe: 3, familie: 'bild',
    title: 'Klausur 6: Stellwinkel ergänzen (3 P)',
    gen: () => ({ vorn: pick([true, false]) }),
    text: () => 'Der Stellwinkel steht auf dem Maschinentisch. Durch seine Wand geht die Schraube zum Spannen vom Riemen. Unten läuft eine Nut durch die ganze Länge, oben hat die Wand eine Stufe. <b>In den zwei Ansichten fehlen zusammen 3 Kanten.</b> Ergänze sie, sichtbar oder verdeckt.',
    asks: (p) => {
      const m = W.B / 2, a = W.nutB / 2, st = p.vorn ? W.stufeB : W.B - W.stufeB;
      return [{
        kind: 'kanten' as const, k: 'Fehlende Kanten zeichnen', arten: ['breit', 'strich', 'mitte'], basis: () => winkelBild(p.vorn),
        punkte: [
          ...([[0, 0], [W.L, 0], [0, W.nutH], [W.L, W.nutH], [W.wand, W.fuss], [W.L, W.fuss], [0, W.fuss], [0, W.stufe], [W.wand, W.stufe], [0, W.H], [W.wand, W.H]] as P[]).map(([x, y]) => wV(x, y)),
          ...([[0, 0], [W.B, 0], [0, W.nutH], [W.B, W.nutH], [m - a, W.nutH], [m + a, W.nutH], [0, W.fuss], [W.B, W.fuss], [0, W.stufe], [W.B, W.stufe], [st, W.stufe]] as P[]).map(([x, y]) => wS(x, y)),
        ],
        soll: kantenWinkel(p.vorn), vorhanden: WINKEL_VORHANDEN(p.vorn),
      }];
    },
    tipps: () => ['Übertrage jede Höhe aus einer Ansicht waagrecht in die andere.', 'In der Ansicht von links liegt vorne auf der rechten Seite.', 'Frag bei jeder Kante: Steht Material davor?'],
    loesung: (p) => kantenWinkel(p.vorn).map((k) => `${k.name}: ${k.warum}`),
  }),
  task<{ f: BFehler[] }>({
    id: 'bz7', karte: 'klausur', stufe: 3, familie: 'fehler',
    title: 'Klausur 7: Fehler in der Zeichnung der Buchse (4 P)',
    gen: () => ({ f: mischen<BFehler>(['trenn', 'verdeckt', 'zeichen', 'kette', 'kante']).slice(0, 2) }),
    text: () => 'Die Buchse ist im Halbschnitt gezeichnet und bemasst. In der Mitte hat sie innen eine Freidrehung für das Fett. In der Zeichnung stecken <b>2 Fehler</b>. Tippe sie an und wähle den Grund.',
    asks: (p) => [{
      kind: 'fehlerbild' as const, k: 'Fehler antippen', basis: () => buchseHalb(BN, p.f), korrigiert: () => buchseHalb(BN), gruende: B_GRUND, stellen: buchseStellen(p.f),
    }],
    tipps: () => ['Prüfe der Reihe nach: Linienarten, Kanten, dann jedes Mass.', 'Vergleiche den linken und den rechten Teil der Schnitthälfte.', 'Zähle die Längenmasse zusammen. Braucht es alle?'],
    loesung: (p) => p.f.map((x) => `${B_GRUND[B_FEHLER[x].g]}: ${B_FEHLER[x].m}`),
  }),
  task<{ f: ZFehler[] }>({
    id: 'bz8', karte: 'klausur', stufe: 3, familie: 'fehler',
    title: 'Klausur 8: Fehler im Zusammenbau (4 P)',
    gen: () => {
      // Achse und Schraube haben den gleichen Grund, darum nie beide zusammen
      const f = mischen<ZFehler>([pick(['achse', 'schraube'] as const), 'buchse', 'kante', 'mitte']).slice(0, 2);
      return { f };
    },
    text: () => 'Die Spannrolle ist fertig: Die Schraube zieht die Achse mit der Scheibe an die Halteplatte. Im Schnitt stecken <b>2 Fehler</b>. Tippe sie an und wähle den Grund.',
    asks: (p) => [{
      kind: 'fehlerbild' as const, k: 'Fehler antippen', basis: () => spannrolle(ZN, { fehler: p.f }), korrigiert: () => spannrolle(ZN), gruende: Z_GRUND, stellen: zusammenStellen(p.f),
    }],
    tipps: () => ['Welche Teile schneidet man in der Längsrichtung nie?', 'Schau die Schraffur dort an, wo sich zwei Teile berühren.', 'Prüfe zum Schluss die Kanten hinter dem Schnitt und die Mittellinie.'],
    loesung: (p) => p.f.map((x) => `${Z_GRUND[Z_FEHLER[x].g]}: ${Z_FEHLER[x].m} ${Z_FEHLER[x].r}`),
  }),
];
