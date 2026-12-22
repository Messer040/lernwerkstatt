// Bilder für «Lager im Schnitt: Training», Teil B (la89–la93): axiale Sicherung, Spiel einstellen, Gleitlagerbuchse.
// Eigene Motive, vereinfacht. Referenzen im Bildkatalog: K0258 (Lagergehäuse mit Deckel, Wellenmutter und Sicherungsblech),
// K0052 (Sicherungsring am Innenring), K0236 (Nutmutter mit umgebogener Lasche), K0263 (Kegelrollenlager in O-Anordnung),
// K0049 (Bundbuchse im Gehäuse). Nutmutter und Sicherungsblech: TB S. 278.
// Halbschnitt: nur die obere Hälfte, Achse unten mit Symmetriezeichen. Welle, Wälzkörper und Schrauben nicht geschnitten.
import { C, blatt, el, kraft, line, mittellinie, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
type P2 = [number, number];

const KOERPER = '#eef2f7';
const SCHWARZ = '#20262e';
const KANTE = { stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' } as const;

/** Schraffuren: jedes Teil im Schnitt unterscheidet sich in Richtung oder Abstand vom Nachbarn. */
type Muster = 'geh' | 'lager' | 'deckel' | 'buchse';
const MUSTER: Record<Muster, [number, number, string, string]> = {
  geh: [45, 9, '#d3d5de', '#7b7f8f'],
  lager: [-45, 6, '#c3c7cc', '#767c85'],
  deckel: [-45, 13, '#ebe6da', '#857c66'],
  buchse: [-45, 7, '#efcf8f', '#9a7430'],
};
function fuell(s: S, m: Muster): string {
  const id = `${s.getAttribute('data-mid')}tb-${m}`, [w, d, grund, strich] = MUSTER[m];
  if (!s.querySelector(`[id="${id}"]`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: d, height: d, patternTransform: `rotate(${w})` },
      el('rect', { width: d, height: d, fill: grund }), el('line', { x1: 0, y1: 0, x2: 0, y2: d, stroke: strich, 'stroke-width': 1.6 })));
  }
  return `url(#${id})`;
}

/** Zeichner im Halbschnitt: x wie auf dem Blatt (bei flip gespiegelt), r = Abstand von der Achse. */
class Halb {
  constructor(readonly s: S, readonly achse: number, readonly flip = false) {}
  X(x: number) { return this.flip ? 640 - x : x; }
  Y(r: number) { return this.achse - r; }
  poly(p: P2[], fill: string, o: A = {}) {
    this.s.append(el('polygon', { points: p.map(([x, r]) => `${this.X(x)},${this.Y(r)}`).join(' '), fill, ...KANTE, ...o }));
  }
  rect(x1: number, x2: number, r1: number, r2: number, fill: string, o: A = {}) { this.poly([[x1, r1], [x2, r1], [x2, r2], [x1, r2]], fill, o); }
  linie(x1: number, r1: number, x2: number, r2: number, o: A = {}) { line(this.s, this.X(x1), this.Y(r1), this.X(x2), this.Y(r2), { 'stroke-width': 2, ...o }); }
  /** Bohrungskante (TB S. 74): bei x vom Bohrungsradius rb bis zur Welle rw (0 = Achse). Vor den Teilen zeichnen, die sie abdecken. */
  kante(x: number, rb: number, rw: number) { this.linie(x, rw, x, rb); }
  kugel(x: number, r: number, rad: number) { this.s.append(el('circle', { cx: this.X(x), cy: this.Y(r), r: rad, fill: KOERPER, ...KANTE })); }

  /** Welle in der Ansicht aus Abschnitten [x1, x2, r]. An jedem Absatz eine breite Volllinie bis zur Achse. */
  welle(ab: [number, number, number][], bruchL: boolean, bruchR: boolean) {
    const umriss: P2[] = ab.flatMap(([a, b, r]) => [[a, r], [b, r]] as P2[]);
    this.poly([[ab[0][0], 0], ...umriss, [ab[ab.length - 1][1], 0]], C.STAHL, { stroke: 'none' });
    this.s.append(el('polyline', { points: umriss.map(([x, r]) => `${this.X(x)},${this.Y(r)}`).join(' '), fill: 'none', ...KANTE }));
    ab.slice(1).forEach(([x, , r], i) => this.linie(x, 0, x, Math.max(r, ab[i][2])));
    const ende = (x: number, r: number, bruch: boolean) => {
      if (!bruch) { this.linie(x, 0, x, r); return; }
      const y = this.Y(0), h = r / 4; // Bruchlinie: schmale Freihandlinie
      this.s.append(el('path', { d: `M${this.X(x)},${y} q8,${-h / 2} 0,${-h} t0,${-h} t0,${-h} t0,${-h}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
    };
    ende(ab[0][0], ab[0][2], bruchL);
    ende(ab[ab.length - 1][1], ab[ab.length - 1][2], bruchR);
  }
  /** Mittellinie mit Symmetriezeichen (zwei kurze Striche) an beiden Enden. */
  mitte(x1: number, x2: number) {
    mittellinie(this.s, x1, this.achse, x2, this.achse);
    for (const x of [x1 + 5, x1 + 10, x2 - 5, x2 - 10]) line(this.s, x, this.achse - 8, x, this.achse + 8, { 'stroke-width': 1.4 });
  }
  /** Positionsnummer mit Hinweislinie und Punkt in der Fläche. bx, by = Blattlage des Kreises (ungespiegelt). */
  nr(n: string, bx: number, by: number, x: number, r: number, o: { farbe?: string } = {}) {
    line(this.s, this.X(bx), by, this.X(x), this.Y(r), { 'stroke-width': 1.3, stroke: o.farbe ?? C.INK });
    this.s.append(el('circle', { cx: this.X(x), cy: this.Y(r), r: 4, fill: o.farbe ?? C.INK }));
    this.s.append(el('circle', { cx: this.X(bx), cy: by, r: 18, fill: '#fff', stroke: o.farbe ?? C.INK, 'stroke-width': 1.8 }));
    txt(this.s, this.X(bx), by + 8, n, { 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, fill: o.farbe ?? C.INK });
  }
}

// Radien (gleich in allen Halbschnitten)
const R = { gew: 92, kern: 84, sitz: 100, bund: 125, iA: 137, kug: 164, aI: 191, bohr: 228, schulter: 212, geh: 296 };

function rillenlager(h: Halb, x1: number, x2: number) {
  const L = fuell(h.s, 'lager');
  h.rect(x1, x2, R.sitz, R.iA, L);
  h.rect(x1, x2, R.aI, R.bohr, L);
  h.kugel((x1 + x2) / 2, R.kug, 33);
}
/** Zylinderrollenlager NU: Innenring glatt, Aussenring mit zwei Borden. */
function nuLager(h: Halb, x1: number, x2: number) {
  const L = fuell(h.s, 'lager');
  h.rect(x1, x2, R.sitz, R.iA, L);
  h.poly([[x1, R.bohr], [x2, R.bohr], [x2, 168], [x2 - 14, 168], [x2 - 14, R.aI], [x1 + 14, R.aI], [x1 + 14, 168], [x1, 168]], L);
  h.rect(x1 + 15, x2 - 15, R.iA, R.aI, KOERPER);
}
/** Nutmutter ab x nach aussen (sg = +1 rechts). Mit Blech: die Lasche ist in die Nut der Mutter gebogen. */
function nutmutter(h: Halb, x: number, sg: 1 | -1, blech = true, breit = 26) {
  const a = x + sg * (blech ? 6 : 0), b = a + sg * breit, G = fuell(h.s, 'geh');
  h.rect(a, b, R.gew, 144, blech ? '#fff' : G);
  if (!blech) return;
  h.rect(a, b, R.gew, 128, G); // Schnitt geht durch die Nut der Mutter
  h.rect(x, x + sg * 6, R.gew, 146, SCHWARZ, { 'stroke-width': 1 });
  h.poly([[x, 146], [x + sg * 6, 150], [x + sg * 25, 140], [x + sg * 25, 133], [x + sg * 6, 141]], SCHWARZ, { 'stroke-width': 1 });
}
const wellenring = (h: Halb, x: number, sg: 1 | -1) => h.rect(x, x + sg * 10, R.sitz - 10, R.sitz + 18, SCHWARZ);
const bohrungsring = (h: Halb, x: number, sg: 1 | -1) => h.rect(x, x + sg * 11, R.schulter - 6, R.bohr + 12, SCHWARZ);
/** Deckel oder Dichtungsflansch an der Gehäusefläche xf, der Zentrierrand reicht bis xr (Radien rand). rWelle: Wellendurchgang mit Dichtring. */
function deckel(h: Halb, xf: number, xr: number, sg: 1 | -1, o: { dicke: number; rWelle?: number; rand?: P2 }) {
  const xa = xf + sg * o.dicke, unten = o.rWelle ? o.rWelle + 24 : 0, [ri, ra] = o.rand ?? [R.aI + 9, R.bohr];
  const stufe: P2[] = ra === R.bohr ? [[xf, ri], [xr, ri], [xr, ra], [xf, ra]] : [[xf, ri], [xr, ri], [xr, ra], [xf - sg * 14, ra], [xf - sg * 14, R.bohr], [xf, R.bohr]];
  h.poly([[xf, R.geh], [xa, R.geh], [xa, unten], [xf, unten], ...stufe], fuell(h.s, 'deckel'));
  if (o.rWelle) { // Radial-Wellendichtring vereinfacht: Rechteck mit Kreuz
    const [a, b] = [xf + sg * 2, xa - sg * 2];
    h.rect(a, b, o.rWelle, o.rWelle + 24, '#fff');
    h.linie(a, o.rWelle, b, o.rWelle + 24, { 'stroke-width': 1.4 });
    h.linie(a, o.rWelle + 24, b, o.rWelle, { 'stroke-width': 1.4 });
  }
  // Zylinderschraube, nicht geschnitten
  h.rect(xf - sg * 40, xa, 255, 269, '#dfe4ea', { 'stroke-width': 1.6 });
  h.rect(xa, xa + sg * 13, 249, 275, '#dfe4ea', { 'stroke-width': 1.6 });
}
/** Gehäuse: Bohrungsprofil [x, r] von links nach rechts. */
const gehaeuse = (h: Halb, x1: number, x2: number, bohrung: P2[]) => h.poly([[x1, R.geh], [x2, R.geh], [x2, bohrung[bohrung.length - 1][1]], ...[...bohrung].reverse(), [x1, bohrung[0][1]]], fuell(h.s, 'geh'));

// ================================================================= la89, la92: eine Lagerstelle, gross
export type Aussen = 'schulter' | 'deckel' | 'flansch' | 'ring';
export type FehlerB = 'ohneBlech' | 'deckelInnen' | 'bundHoch' | 'schulterHoch' | 'nutWeit';
const X1 = 265, X2 = 375, XL = 165, XR = 475;

export interface StelleOpt {
  /** Was den Aussenring auf der Seite des Wellenbunds und auf der Gegenseite hält */
  bund: Aussen;
  gegen: Aussen;
  innen: 'mutter' | 'ring';
  /** false: Bund links, true: gespiegelt */
  flip: boolean;
  fehler?: FehlerB;
  /** Axialkraft auf die Welle (Richtung auf dem Blatt) */
  kraft?: 'l' | 'r';
  nummern?: boolean;
  /** Kraftfluss einzeichnen */
  fluss?: boolean;
  /** Text über dem Bild */
  titel?: string;
}

export function lagerstelle(o: StelleOpt): S {
  const s = blatt(410, 'Lagerstelle im Halbschnitt'), h = new Halb(s, 372, o.flip), f = o.fehler;
  const rs = f === 'schulterHoch' ? 124 : R.schulter, rb = f === 'schulterHoch' ? 114 : R.bund;
  // Welle: Bund links (läuft aus dem Bild), Sitz, Gewinde oder glatter Zapfen
  const ende = f === 'nutWeit' ? 420 : 440;
  h.welle([
    ...(f === 'bundHoch' ? [[34, 225, R.bund], [225, X1, 203]] as [number, number, number][] : [[34, X1, rb]] as [number, number, number][]),
    ...(o.innen === 'mutter' ? [[X1, X2 - 6, R.sitz], [X2 - 6, ende, R.gew]] as [number, number, number][] : [[X1, ende, R.sitz]] as [number, number, number][]),
  ], true, false);
  if (o.innen === 'mutter') h.linie(X2 - 6, R.kern, ende, R.kern, { 'stroke-width': 1 });
  // Gehäuse
  const li: P2[] = o.bund === 'schulter' ? [[XL, rs], [X1, rs], [X1, R.bohr]] : o.bund === 'ring' ? [[XL, R.bohr], [X1 - 12, R.bohr], [X1 - 12, R.bohr + 12], [X1, R.bohr + 12], [X1, R.bohr]] : [[XL, R.bohr]];
  const re: P2[] = o.gegen === 'schulter' ? [[X2, R.bohr], [X2, rs], [XR, rs]] : o.gegen === 'ring' ? [[X2, R.bohr], [X2, R.bohr + 12], [X2 + 12, R.bohr + 12], [X2 + 12, R.bohr], [XR, R.bohr]] : [[XR, R.bohr]];
  gehaeuse(h, XL, XR, [...li, ...re]);
  // Bohrungskanten bis zur Welle (rechts endet die Welle vor dem Gehäuse: bis zur Achse)
  const wl = (x: number) => (f === 'bundHoch' && x >= 225 ? 203 : f === 'bundHoch' ? R.bund : rb);
  const wr = (x: number) => (x > ende ? 0 : o.innen === 'mutter' && x > X2 - 6 ? R.gew : R.sitz);
  if (o.bund === 'schulter') h.kante(XL, rs, wl(XL));
  if (o.bund === 'ring') { h.kante(XL, R.bohr, wl(XL)); h.kante(X1 - 12, R.bohr, wl(X1 - 12)); }
  if (o.gegen === 'schulter') h.kante(XR, rs, wr(XR));
  if (o.gegen === 'ring') { h.kante(X2 + 12, R.bohr, wr(X2 + 12)); h.kante(XR, R.bohr, wr(XR)); }
  if (o.gegen === 'flansch') { h.kante(XR, R.sitz + 24, wr(XR)); h.kante(XR + 28, R.sitz + 24, wr(XR + 28)); }
  rillenlager(h, X1, X2);
  // Aussenring halten
  if (o.bund === 'ring') bohrungsring(h, X1, -1);
  if (o.bund === 'flansch') deckel(h, XL, X1, -1, { dicke: 28, rWelle: R.bund });
  if (o.gegen === 'ring') bohrungsring(h, X2, 1);
  if (o.gegen === 'flansch') deckel(h, XR, X2, 1, { dicke: 28, rWelle: R.sitz });
  if (o.gegen === 'deckel') deckel(h, XR, X2, 1, { dicke: 28, ...(f === 'deckelInnen' ? { rand: [121, R.iA] as P2 } : {}) });
  // Innenring halten
  if (o.innen === 'mutter') nutmutter(h, X2, 1, f !== 'ohneBlech');
  else wellenring(h, X2 + (f === 'nutWeit' ? 17 : 0), 1);
  h.mitte(18, 622);
  if (o.nummern) {
    const l = o.flip ? '2' : '1', r = o.flip ? '1' : '2';
    if (o.bund === 'flansch') h.nr(l, 56, 150, 150, 200); else h.nr(l, 56, 196, o.bund === 'ring' ? X1 - 6 : X1 - 22, 218);
    if (o.gegen === 'deckel' || o.gegen === 'flansch') h.nr(r, 584, 150, 490, 200); else h.nr(r, 584, 196, o.gegen === 'ring' ? X2 + 6 : X2 + 22, 218);
  }
  if (o.kraft) {
    const [a, b] = o.kraft === 'r' ? [255, 385] : [385, 255];
    kraft(s, a, 338, b, 338, 'F_a', 320, 320, { 'text-anchor': 'middle', 'font-size': 26 });
  }
  if (o.fluss && o.kraft) {
    // Weg der Kraft: Welle → Innenring → Kugel → Aussenring → haltendes Teil
    const rechts = (o.kraft === 'r') !== o.flip; // in Zeichenrichtung (Bund links)
    const sg = rechts ? 1 : -1, start = rechts ? X1 : X2, ziel = rechts ? X2 : X1;
    const p: P2[] = [[start - sg * 8, 114], [320 - sg * 34, 120], [320 + sg * 24, R.kug + 22], [320 + sg * 34, 216], [ziel + sg * 22, 220]];
    s.append(el('polyline', { points: p.map(([x, r]) => `${h.X(x)},${h.Y(r)}`).join(' '), fill: 'none', stroke: C.F, 'stroke-width': 5, 'stroke-linejoin': 'round', 'marker-end': `url(#${s.getAttribute('data-mid')}F)` }));
  }
  if (o.titel) txt(s, 320, 40, o.titel, { 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 600 });
  return s;
}

// ================================================================= la90: ganze Welle, acht Haltestellen
export interface AchtOpt {
  innen: 'mutter' | 'ring';
  aussen: 'deckel' | 'ring';
  /** Loslager: Rillenkugellager (Aussenring frei) oder Zylinderrollenlager NU (alle Stellen halten) */
  los: 'rille' | 'nu';
  flip: boolean;
  /** Nummern: Festlager [innen aussen, innen Mitte, aussen aussen, aussen Mitte], dann Loslager gleich */
  nr: number[];
  loesung?: boolean;
}
/** Festlager links (gezeichnet ungespiegelt), Loslager rechts mit Dichtungsflansch, dort tritt die Welle aus. */
export function achtStellen(o: AchtOpt): S {
  const s = blatt(425, 'Welle mit Fest- und Loslager im Halbschnitt'), h = new Halb(s, 387, o.flip);
  const [a1, a2, b1, b2, fl, fr] = [124, 204, 436, 516, 72, 568], sp = o.los === 'nu' ? 0 : 11;
  const gew = o.innen === 'mutter';
  h.welle([
    ...(gew ? [[82, a1 + 5, R.gew], [a1 + 5, a2, R.sitz]] : [[88, a2, R.sitz]]) as [number, number, number][],
    [a2, b1, R.bund], [b1, 534, R.sitz], [534, 626, 80],
  ], false, true);
  if (gew) h.linie(82, R.kern, a1 + 5, R.kern, { 'stroke-width': 1 });
  const nut: P2[] = o.aussen === 'ring' ? [[a1 - 12, R.bohr], [a1 - 12, R.bohr + 12], [a1, R.bohr + 12], [a1, R.bohr]] : [];
  gehaeuse(h, fl, fr, [[fl, R.bohr], ...nut, [a2, R.bohr], [a2, R.schulter], [a2 + 24, R.schulter], [a2 + 24, R.bohr], [b1 - sp - 24, R.bohr], [b1 - sp - 24, R.schulter], [b1 - sp, R.schulter], [b1 - sp, R.bohr], [fr, R.bohr]]);
  // Bohrungskanten an den Schultern bis zum Bund, links ohne Deckel bis zur Achse
  for (const x of [a2 + 24, b1 - sp - 24, ...(sp ? [b1 - sp] : [])]) h.kante(x, R.schulter, R.bund);
  if (o.aussen === 'ring') { h.kante(fl, R.bohr, 0); h.kante(a1 - 12, R.bohr, gew ? R.gew : R.sitz); }
  rillenlager(h, a1, a2);
  if (o.los === 'nu') nuLager(h, b1, b2); else rillenlager(h, b1, b2);
  if (o.aussen === 'deckel') deckel(h, fl, a1, -1, { dicke: 20 }); else bohrungsring(h, a1, -1);
  if (gew) nutmutter(h, a1, -1, true, 24); else wellenring(h, a1, -1);
  deckel(h, fr, b2 + sp, 1, { dicke: 20, rWelle: 80 });
  wellenring(h, b2, 1);
  h.mitte(12, 628);
  // Stellen: Punkt genau an der Berührung (oder am Spalt)
  const frei = o.los === 'rille';
  const F = (i: number) => (!o.loesung ? {} : { farbe: frei && i > 5 ? C.L : C.F });
  const rA = R.bohr - 8, rI = 113, y = (r: number) => 387 - r;
  h.nr(String(o.nr[0]), 24, y(150), a1, rI, F(0));
  h.nr(String(o.nr[1]), 252, y(149), a2, rI, F(1));
  h.nr(String(o.nr[2]), 24, y(206), a1, rA, F(2));
  h.nr(String(o.nr[3]), 252, y(190), a2, rA, F(3));
  h.nr(String(o.nr[4]), 616, y(150), b2, rI, F(4));
  h.nr(String(o.nr[5]), 388, y(149), b1, rI, F(5));
  h.nr(String(o.nr[6]), 616, y(206), b2 + sp / 2, rA, F(6));
  h.nr(String(o.nr[7]), 388, y(190), b1 - sp / 2, rA, F(7));
  const kopf = (x: number, w: string, farbe: string = C.INK) => txt(s, h.X(x), 74, w, { 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: farbe });
  kopf(164, 'Festlager'); kopf(476, 'Loslager');
  if (o.loesung) {
    txt(s, h.X(164), 44, 'alle 4 halten', { 'text-anchor': 'middle', 'font-size': 22, fill: C.F });
    txt(s, h.X(476), 44, frei ? 'aussen 2 frei' : 'gleitet im Lager', { 'text-anchor': 'middle', 'font-size': 22, fill: C.L });
  }
  return s;
}

// ================================================================= la91: Kegelrollenlager mit Nutmutter
/** Kegelrollenlager, grosses Rollenende rechts (sg = +1) oder links. Mitte cx, Breite 96. */
function kegellager(h: Halb, cx: number, sg: 1 | -1) {
  const L = fuell(h.s, 'lager'), w = (17 * Math.PI) / 180, c: P2 = [0, 163];
  const P = (t: number, q: number): P2 => [cx + sg * (c[0] + Math.cos(w) * t - Math.sin(w) * q), c[1] + Math.sin(w) * t + Math.cos(w) * q];
  const [u1, u2, o1, o2] = [P(-33, -13), P(33, -18), P(-33, 13), P(33, 18)];
  const at = (p: P2, q: P2, x: number) => p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
  const X = (d: number) => cx + sg * d;
  // Innenring mit grossem Bord aussen, Aussenring innen schräg
  h.poly([[X(-40), R.sitz], [X(48), R.sitz], [X(48), at(u1, u2, X(48)) + 14], [X(39), at(u1, u2, X(39)) + 14], [X(39), at(u1, u2, X(39))], [X(-40), at(u1, u2, X(-40))]], L);
  h.poly([[X(-48), at(o1, o2, X(-48))], [X(36), at(o1, o2, X(36))], [X(36), R.bohr], [X(-48), R.bohr]], L);
  h.poly([u1, u2, o2, o1], KOERPER);
}
/** Zwei Kegelrollenlager in O-Anordnung. Bund links, Nutmutter mit Sicherungsblech rechts (oder gespiegelt). */
export function kegelLagerung(o: { flip: boolean; tausch: boolean }): S {
  const s = blatt(410, 'Angestellte Kegelrollenlager im Halbschnitt'), h = new Halb(s, 372, o.flip);
  const cl = 190, cr = 420, xi = cr + 48; // Aussenseite des rechten Innenrings
  h.welle([[24, cl - 48, 146], [cl - 48, xi - 6, R.sitz], [xi - 6, 556, R.gew]], true, false);
  h.linie(xi - 6, R.kern, 556, R.kern, { 'stroke-width': 1 });
  const il = cl + 48, ir = cr - 48;
  gehaeuse(h, 118, 492, [[118, R.bohr], [il, R.bohr], [il, R.schulter], [ir, R.schulter], [ir, R.bohr], [492, R.bohr]]);
  h.kante(118, R.bohr, 146); h.kante(492, R.bohr, R.gew); // offene Gehäusebohrung an beiden Stirnseiten
  kegellager(h, cl, -1); kegellager(h, cr, 1);
  nutmutter(h, xi, 1, true, 34);
  h.mitte(10, 630);
  const [m, b] = o.tausch ? ['2', '1'] : ['1', '2'];
  h.nr(m, 598, 214, xi + 26, 112);
  h.nr(b, 598, 120, xi + 3, 138);
  h.nr('3', 305, 212, cr - 30, 113);
  return s;
}
/** Lösungsbild la91: Nutmutter von vorn mit Sicherungsblech, Drehwinkel und axialer Weg. */
export function mutterVorn(o: { winkel: string; weg: string; name: string; zurueck: boolean }): S {
  const s = blatt(400, 'Nutmutter mit Sicherungsblech von vorn'), cx = 200, cy = 205;
  const pt = (r: number, g: number): P2 => [cx + r * Math.cos((g * Math.PI) / 180), cy + r * Math.sin((g * Math.PI) / 180)];
  const pfad = (p: P2[]) => p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
  const ZAHN = 13, NUTEN = [-90, 0, 90, 180];
  // Sicherungsblech mit Laschen, hinter der Mutter
  const blech: P2[] = [];
  for (let i = 0; i < ZAHN; i++) {
    const g = -90 + (i * 360) / ZAHN;
    blech.push(pt(136, g - 13.8), pt(136, g - 7), pt(158, g - 6), pt(158, g + 6), pt(136, g + 7));
  }
  s.append(el('polygon', { points: pfad(blech), fill: '#f2dfae', ...KANTE }));
  // Mutter mit vier Nuten
  const mutter: P2[] = [];
  for (const n of NUTEN) {
    mutter.push(pt(120, n - 7), pt(120, n + 7));
    for (let g = n + 7; g <= n + 83; g += 4) mutter.push(pt(138, g));
  }
  s.append(el('polygon', { points: pfad(mutter), fill: C.STAHL, ...KANTE }));
  s.append(el('circle', { cx, cy, r: 92, fill: '#f6f8fb', ...KANTE }));
  s.append(el('path', { d: `M${pt(98, 0).join(',')} A98,98 0 1 1 ${pt(98, -90).join(',')}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  // Lasche in der Nut oben, Nase innen in der Wellennut
  s.append(el('polygon', { points: pfad([[cx - 13, cy - 158], [cx + 13, cy - 158], [cx + 13, cy - 121], [cx - 13, cy - 121]]), fill: '#e0a92e', ...KANTE }));
  // Drehwinkel (grün): anziehen im Uhrzeigersinn, zurückdrehen dagegen
  const [x1, y1] = pt(62, o.zurueck ? -30 : -150), [x2, y2] = pt(62, o.zurueck ? -150 : -30);
  s.append(el('path', { d: `M${x1},${y1} A62,62 0 0 ${o.zurueck ? 0 : 1} ${x2},${y2}`, fill: 'none', stroke: C.M, 'stroke-width': 4, 'marker-end': `url(#${s.getAttribute('data-mid')}M)` }));
  txt(s, cx, cy + 6, o.winkel, { 'text-anchor': 'middle', 'font-size': 25, fill: C.M, 'font-weight': 700 });
  const zeile = (y: number, w: string, fill: string = C.INK, fs = 23) => txt(s, 385, y, w, { fill, 'font-size': fs, 'font-weight': 600 });
  line(s, cx + 13, cy - 146, 378, 62, { 'stroke-width': 1.3 });
  zeile(68, 'Lasche in der Nut');
  line(s, ...pt(128, -26), 378, 142, { 'stroke-width': 1.3 });
  zeile(148, `Nutmutter ${o.name}`);
  zeile(228, '1 Umdrehung = P', C.INK);
  zeile(264, `Weg s = ${o.weg}`, C.L, 25);
  return s;
}

// ================================================================= la93: Gleitlagerbuchse, Welle ausgebaut
export type Schaden = 'riefen' | 'spiel' | 'rost';
export function buchse(art: Schaden): S {
  const s = blatt(330, 'Gleitlager mit ausgebauter Welle'), cy = 160;
  const G = fuell(s, 'geh'), B = fuell(s, 'buchse');
  const r = (x1: number, y1: number, x2: number, y2: number, fill: string, o: A = {}) => s.append(el('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill, ...KANTE, ...o }));
  const RI = 58, RA = 88, tief = art === 'spiel' ? 16 : 0;
  // Gehäuse und Bundbuchse im Vollschnitt, dahinter die Bohrung
  r(50, cy - 130, 210, cy - RA, G); r(50, cy + RA, 210, cy + 130, G);
  r(50, cy - RI, 232, cy + RI + tief, '#f8ecd0');
  const teil = (sg: number, ri: number) => s.append(el('polygon', { points: [[50, ri], [232, ri], [232, 108], [210, 108], [210, RA], [50, RA]].map(([x, q]) => `${x},${cy + sg * q}`).join(' '), fill: B, ...KANTE }));
  teil(-1, RI); teil(1, RI + tief);
  if (art === 'spiel') line(s, 50, cy + RI, 232, cy + RI, { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': '12 4' });
  if (art === 'rost') {
    const flecken: [number, number, number, number][] = [[80, -30, 17, 10], [122, 18, 22, 13], [172, -22, 20, 12], [205, 26, 14, 10], [82, 34, 13, 9], [142, -40, 12, 7]];
    flecken.forEach(([x, y, a, b]) => s.append(el('ellipse', { cx: x, cy: cy + y, rx: a, ry: b, fill: '#a5522a', opacity: 0.85 })));
  }
  mittellinie(s, 34, cy, 250, cy);
  // Welle daneben, mit Bund (Kante über den ganzen grösseren ⌀)
  r(300, cy - 55, 520, cy + 55, C.STAHL); r(520, cy - 80, 590, cy + 80, C.STAHL);
  if (art === 'riefen') [330, 341, 349, 364, 378, 385, 399, 414, 422, 437, 452, 460, 473].forEach((x, i) => line(s, x, cy - 55, x, cy + 55, { stroke: '#7a2418', 'stroke-width': i % 3 ? 2 : 4 }));
  mittellinie(s, 284, cy, 608, cy);
  const t = (x: number, w: string, fill: string = C.INK, y = 318) => txt(s, x, y, w, { 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 600, fill });
  t(140, 'Buchse'); t(445, 'Welle');
  if (art === 'spiel') {
    line(s, 220, cy + RI, 290, 268, { stroke: C.L, 'stroke-width': 1.3 });
    txt(s, 296, 275, 'Bohrung im Neuzustand', { 'font-size': 22, fill: C.L });
  }
  return s;
}
