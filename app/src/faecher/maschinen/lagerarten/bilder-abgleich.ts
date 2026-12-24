// Bilder für den Abgleich P29 (Lager): Lagerung im Halbschnitt, Montage, Gleitlagerzapfen, Reibungszustände,
// Kurzzeichen auf dem Lager, Schmierstoff-Etikett, kombinierte Lager (Sinnbild wie Tabellenbuch S. 124 unten).
// Eigene Zeichnungen. Farben: Kräfte magenta, Längen blau. Welle in der Ansicht (nicht geschnitten), Ringe und Gehäuse schraffiert.
import { C, blatt, el, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;

const RAND = C.STAHLRAND;
const KOERPER = '#eef2f7';
const DUNKEL = '#59606b';

/** Zweite Schraffur (gegengleich) für aneinanderstossende Teile. */
function hat2(s: S): string {
  const id = `${s.getAttribute('data-mid')}hat2`;
  if (!s.querySelector(`[id="${id}"]`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
      el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  }
  return `url(#${id})`;
}

const rechteck = (s: S, xa: number, xb: number, ya: number, yb: number, fill: string, o: A = {}) =>
  s.append(el('rect', { x: Math.min(xa, xb), y: Math.min(ya, yb), width: Math.abs(xb - xa), height: Math.abs(yb - ya), fill, stroke: RAND, 'stroke-width': 1.3, ...o }));
const poly = (s: S, pts: number[][], fill: string, o: A = {}) =>
  s.append(el('polygon', { points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), fill, stroke: RAND, 'stroke-width': 1.3, ...o }));
const t = (s: S, x: number, y: number, w: string, o: A = {}) => txt(s, x, y, w, { 'text-anchor': 'middle', 'font-size': 18, ...o });

// ===================== Lagerung im Halbschnitt =====================

/** Fehler in der Lagerung (für «Fehler finden»). ok = richtig gebaut. */
export type Fehl = 'ok' | 'zweiFest' | 'ohneMutter' | 'aussenFrei';

export interface LagerungOpt {
  /** Seite des Festlagers */
  fest: 'links' | 'rechts';
  /** Festlager-Innenring aussen: Nutmutter mit Sicherungsblech oder Sicherungsring */
  innen: 'mutter' | 'ring';
  /** Festlager-Aussenring aussen: Deckel (Zentrieransatz) oder Sicherungsring in der Bohrung */
  aussen: 'deckel' | 'ring';
  fehler?: Fehl;
  /** Beschriftung über den Lagern */
  marken?: 'AB' | 'namen' | 'keine';
  /** Spiel am Loslager und Pfeile «verschiebbar» zeigen */
  loesung?: boolean;
  /** Loslager als Zylinderrollenlager NU: beide Ringe axial gehalten, aussen mit Dichtungsflansch verspannt */
  nu?: boolean;
}

/**
 * Grundbild mit langer Welle, noch ohne Beschriftung. Gezeigt wird es vergrössert mit `gross`.
 * Welle mit zwei Rillenkugellagern im Halbschnitt (nur obere Hälfte).
 * Achse bei y = 262. Lager links x 150–206, rechts x 434–490. Gehäuse x 120–520, Deckel aussen.
 */
function roh(o: LagerungOpt): S {
  const s = blatt(290, 'Lagerung einer Welle im Halbschnitt');
  const Y0 = 262, Y = (r: number) => Y0 - r;
  const H = ref(s, 'hat'), H2 = hat2(s);
  const fehler = o.fehler ?? 'ok';
  // Radien: Gewinde 44, Lagersitz 50, Bund 66, Innenring 50–70, Kugel 82, Aussenring 94–114, Schulter 100, Gehäuse 114–166
  const RG = 44, RW = 50, RB = 66, RI = 70, RK = 82, RA = 94, RH = 114, RS = 101, RO = 166;
  const B = 56, FL = 120, FR = 520, DK = 16;
  const seiten = [
    { x1: 150, x2: 150 + B, aussenX: 150, innenX: 150 + B, sg: -1, fest: o.fest === 'links' },
    { x1: 490 - B, x2: 490, aussenX: 490, innenX: 490 - B, sg: 1, fest: o.fest === 'rechts' },
  ];
  // Welle (Ansicht, nicht geschnitten): Gewindezapfen aussen, Lagersitz, Bund zwischen den Lagern
  const welle: number[][] = [[64, Y(0)], [64, Y(RG)], [134, Y(RG)], [134, Y(RW)], [206, Y(RW)], [206, Y(RB)], [434, Y(RB)], [434, Y(RW)], [506, Y(RW)], [506, Y(RG)], [576, Y(RG)], [576, Y(0)]];
  // Nur die obere Hälfte: an der Achse keine Körperkante, dort liegt die Mittellinie
  poly(s, welle, C.STAHL, { stroke: 'none' });
  s.append(el('polyline', { points: welle.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), fill: 'none', stroke: RAND, 'stroke-width': 2 }));
  // Absatzkanten: Volllinie über den ganzen grösseren ⌀ (hier bis zur Achse)
  for (const [x, ra] of [[134, RW], [206, RB], [434, RB], [506, RW]]) line(s, x, Y(ra), x, Y(0), { stroke: RAND, 'stroke-width': 2 });
  // Gehäuse mit Bohrung RH und Schultern RS (Kontakt beim Festlager, mit Spiel beim Loslager)
  const bohrung: number[][] = [];
  /** Bohrungskanten im Restspalt (TB S. 74): x und Bohrungsradius. Linie bis zur Welle, nicht über sie. */
  const kanten: number[][] = [];
  for (const sd of [seiten[1], seiten[0]]) {
    const klemmt = sd.fest || o.nu || fehler === 'zweiFest';
    const a = sd.innenX - sd.sg * (klemmt ? 0 : 10);
    const b = a - sd.sg * 18;
    bohrung.push([a, Y(RH)], [a, Y(RS)], [b, Y(RS)], [b, Y(RH)]);
    if (!klemmt) kanten.push([a, RS]); // sonst fällt die Kante mit der Lagerstirnseite zusammen
    kanten.push([b, RS]);
  }
  // Deckel: Bohrung RG + 12 an beiden Stirnseiten; Zentrieransatz RS mit Spiel vor dem Lager
  for (const sd of seiten) {
    const face = sd.sg < 0 ? FL : FR;
    kanten.push([face, RG + 12], [face + sd.sg * DK, RG + 12]);
    const fa = sd.fest && fehler !== 'aussenFrei' && o.aussen === 'deckel';
    if (!(fa || (!sd.fest && (o.nu || fehler === 'zweiFest')))) kanten.push([sd.aussenX + sd.sg * 10, RS]);
  }
  const wellenR = (x: number) => (x < 134 || x > 506 ? RG : x < 206 || x > 434 ? RW : RB);
  for (const [x, rb] of kanten) line(s, x, Y(rb), x, Y(wellenR(x)), { stroke: RAND, 'stroke-width': 2 });
  poly(s, [[FL, Y(RO)], [FR, Y(RO)], [FR, Y(RH)], ...bohrung, [FL, Y(RH)]], H);
  // Lager: Innenring, Aussenring (gegengleich), Kugel
  for (const sd of seiten) {
    rechteck(s, sd.x1, sd.x2, Y(RW), Y(RI), H2);
    if (o.nu && !sd.fest) {
      // NU: Innenring glatt, Aussenring mit zwei Borden, Rolle dazwischen
      poly(s, [[sd.x1, Y(RH)], [sd.x2, Y(RH)], [sd.x2, Y(84)], [sd.x2 - 12, Y(84)], [sd.x2 - 12, Y(RA)], [sd.x1 + 12, Y(RA)], [sd.x1 + 12, Y(84)], [sd.x1, Y(84)]], H2);
      rechteck(s, sd.x1 + 13, sd.x2 - 13, Y(RI), Y(RA), KOERPER, { stroke: C.INK, 'stroke-width': 1.8 });
      continue;
    }
    rechteck(s, sd.x1, sd.x2, Y(RA), Y(RH), H2);
    s.append(el('circle', { cx: (sd.x1 + sd.x2) / 2, cy: Y(RK), r: 17, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.8 }));
  }
  // Deckel aussen mit Zentrieransatz und Schraube
  for (const sd of seiten) {
    const fa = sd.fest && fehler !== 'aussenFrei' && o.aussen === 'deckel';
    const klemmt = fa || (!sd.fest && (o.nu || fehler === 'zweiFest'));
    const face = sd.sg < 0 ? FL : FR;
    const ansatzEnde = sd.aussenX + sd.sg * (klemmt ? 0 : 10); // Spiel ausserhalb des Lagers
    poly(s, [[face, Y(RO + 10)], [face + sd.sg * DK, Y(RO + 10)], [face + sd.sg * DK, Y(RG + 12)], [face, Y(RG + 12)], [face, Y(RS)], [ansatzEnde, Y(RS)], [ansatzEnde, Y(RH)], [face, Y(RH)]], H2);
    if (o.nu && !sd.fest) rechteck(s, face + sd.sg * 2, face + sd.sg * (DK - 2), Y(RG), Y(RG + 12), '#2f3640', { stroke: C.INK }); // Dichtring im Flansch
    rechteck(s, face + sd.sg * DK, face - sd.sg * 26, Y(RH + 20), Y(RH + 32), DUNKEL, { stroke: C.INK });
    if (sd.fest && o.aussen === 'ring' && fehler !== 'aussenFrei') rechteck(s, sd.aussenX, sd.aussenX + sd.sg * 7, Y(RA + 4), Y(RH + 6), DUNKEL, { stroke: C.INK });
  }
  // Innenring aussen: Festlager Nutmutter + Sicherungsblech oder Sicherungsring, Loslager Sicherungsring
  for (const sd of seiten) {
    if (sd.fest && fehler === 'ohneMutter') continue;
    if (sd.fest && o.innen === 'mutter') {
      rechteck(s, sd.aussenX, sd.aussenX + sd.sg * 3, Y(RG), Y(RI - 2), '#2f3640', { stroke: C.INK });
      rechteck(s, sd.aussenX + sd.sg * 3, sd.aussenX + sd.sg * 16, Y(RG), Y(RI), DUNKEL, { stroke: C.INK });
      line(s, sd.aussenX, Y(RG - 4), sd.sg < 0 ? 70 : 570, Y(RG - 4), { 'stroke-width': 1 });
    } else {
      rechteck(s, sd.aussenX, sd.aussenX + sd.sg * 7, Y(RW - 4), Y(RW + 12), DUNKEL, { stroke: C.INK });
    }
  }
  mittellinie(s, 50, Y0, 590, Y0);
  return s;
}

const KURZ = 188, K = 1.78;
/** Grundbild mit kurzer Welle, darum fast doppelt so gross (Achse bei y = 390). Oben bleibt Platz für zwei Zeilen Text. */
function gross(o: LagerungOpt): S {
  const s = blatt(405, 'Lagerung einer Welle im Halbschnitt');
  const g = roh(o), kurz = (x: number) => (x > 320 ? x - KURZ : x);
  const gr = el('g', { transform: `translate(${320 - 226 * K} ${390 - 262 * K}) scale(${K})` });
  for (const c of [...g.children]) {
    if (c.nodeName === 'defs') { s.append(c); continue; }
    if (c.getAttribute('width') === '640') continue; // Hintergrund des Grundbilds
    for (const a of ['x', 'cx', 'x1', 'x2']) if (c.hasAttribute(a)) c.setAttribute(a, String(kurz(Number(c.getAttribute(a)))));
    const pts = c.getAttribute('points');
    if (pts) c.setAttribute('points', pts.split(' ').map((q) => { const [x, y] = q.split(','); return `${kurz(Number(x))},${y}`; }).join(' '));
    gr.append(c);
  }
  s.append(gr);
  return s;
}

/** Fest- und Loslager (Rillenkugellager) im Halbschnitt, gross fürs Handy. */
export function lagerung(o: LagerungOpt): S {
  const s = gross(o), m = o.marken ?? 'AB';
  [0, 1].forEach((i) => {
    const x = i ? 460 : 180, fest = (o.fest === 'links') === (i === 0);
    if (m !== 'keine') t(s, x, 32, m === 'AB' ? 'AB'[i] : fest ? 'Festlager' : 'Loslager', { 'font-size': m === 'AB' ? 28 : 24, 'font-weight': 700 });
    if (!o.loesung) return;
    const frei = !fest && o.fehler !== 'zweiFest', offen = fest && (o.fehler === 'ohneMutter' || o.fehler === 'aussenFrei');
    t(s, x, 60, frei ? '↔ verschiebbar' : offen ? 'nicht gesichert' : 'axial fest', { fill: frei ? C.L : C.F, 'font-size': 21 });
  });
  return s;
}

/**
 * Loslager als Zylinderrollenlager NU, Festlager als Rillenkugellager. Gleiche Lagerung wie `lagerung`, aber mit kurzer Welle
 * und darum fast doppelt so gross. Nummern: 1 Dichtungsflansch, 2 Sicherungsring, 3 Nutmutter, 4 Deckel.
 */
export function lagerungNU(o: { fest: 'links' | 'rechts'; loesung?: boolean }): S {
  const s = gross({ fest: o.fest, innen: 'mutter', aussen: 'deckel', nu: true });
  const festI = o.fest === 'links' ? 0 : 1, los = 1 - festI;
  /** Punkt, angegeben für die rechte Seite (i = 1), links gespiegelt. */
  const P = (i: number, x: number, y: number): [number, number] => [320 + (i ? 1 : -1) * (x - KURZ - 226) * K, 390 + (y - 262) * K];
  const nr = (n: number, i: number, y: number, tx: number, ty: number) => {
    const [a, b] = P(i, tx, ty), x = i ? 612 : 28;
    line(s, x, y, a, b);
    s.append(el('circle', { cx: a, cy: b, r: 3, fill: C.INK }), el('circle', { cx: x, cy: y, r: 17, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    t(s, x, y + 8, String(n), { 'font-size': 22, 'font-weight': 600 });
  };
  nr(1, los, 120, 529, 110); nr(2, los, 215, 493.5, 205);
  nr(4, festI, 120, 529, 110); nr(3, festI, 215, 500, 205);
  [0, 1].forEach((i) => {
    const x = i ? 460 : 180, fest = i === festI;
    t(s, x, 32, o.loesung ? (fest ? 'Festlager' : 'Loslager') : 'AB'[i], { 'font-size': o.loesung ? 23 : 28, 'font-weight': 700 });
    if (o.loesung) t(s, x, 60, fest ? 'beide Ringe fest' : '↔ im Lager', { fill: fest ? C.F : C.L, 'font-size': 21 });
  });
  return s;
}

// ===================== Montage =====================

/** Zwei Bilder untereinander: Lager auf die Welle pressen, Hülse am Innenring (richtig) oder am Aussenring (falsch). */
export function montage(oben: 'innen' | 'aussen'): S {
  const s = blatt(550, 'Wälzlager auf die Welle pressen');
  const Y0 = 262, Y = (r: number) => Y0 - r;
  const H = ref(s, 'hat'), H2 = hat2(s);
  const K = 1.95;
  [oben, oben === 'innen' ? 'aussen' : 'innen'].forEach((art, i) => {
    const vorher = s.childNodes.length;
    // Welle
    poly(s, [[180, Y(0)], [180, Y(50)], [312, Y(50)], [312, Y(0)]], C.STAHL, { stroke: 'none' });
    s.append(el('polyline', { points: `180,${Y(0)} 180,${Y(50)} 312,${Y(50)} 312,${Y(0)}`, fill: 'none', stroke: RAND, 'stroke-width': 1.4 }));
    // Lager, erst teilweise auf der Welle
    const x1 = 148, x2 = 204;
    rechteck(s, x1, x2, Y(50), Y(70), H2, { 'stroke-width': 0.9 });
    rechteck(s, x1, x2, Y(94), Y(114), H2, { 'stroke-width': 0.9 });
    s.append(el('circle', { cx: (x1 + x2) / 2, cy: Y(82), r: 16, fill: KOERPER, stroke: C.INK, 'stroke-width': 1 }));
    // Montagehülse (geschnitten) mit Druckplatte
    const [ra, rb] = art === 'innen' ? [52, 70] : [94, 112];
    rechteck(s, 72, x1, Y(ra), Y(rb), H, { 'stroke-width': 0.9 });
    rechteck(s, 56, 72, Y(52), Y(126), H, { 'stroke-width': 0.9 });
    // Offene Bohrungen (Druckplatte, Hülse, Lager vor der Welle): Kante bis zur Achse (TB S. 74)
    for (const [x, r] of [[56, 52], [72, 52], [x1, 50]]) line(s, x, Y(r), x, Y(0), { stroke: RAND, 'stroke-width': 1 });
    kraft(s, 8, Y(88), 52, Y(88));
    mittellinie(s, 40, Y0, 316, Y0);
    const g = el('g', { transform: `translate(${18 - 6 * K} ${20 + i * 272 - 130 * K}) scale(${K})` });
    g.append(...[...s.childNodes].slice(vorher));
    s.append(g);
    // Beschriftung ausserhalb der skalierten Gruppe (Schriftgrösse wie gezeichnet)
    txt(s, 18 + 6 * K, 20 + i * 272 + (Y(97) - 130) * K, 'F', { fill: C.F, 'font-weight': 600, 'font-size': 24 });
    t(s, 620, 62 + i * 272, `Bild ${i + 1}`, { 'font-size': 26, 'font-weight': 700, 'text-anchor': 'end' });
  });
  line(s, 10, 274, 630, 274, { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
  return s;
}

// ===================== Gleitlagerzapfen =====================

/** Zapfen in der Lagerbuchse mit Massen d und l, Lagerkraft F und projizierter Fläche (blau). */
export function zapfen(o: { d: string; l: string; f: string; n?: string; flaeche?: boolean }): S {
  const s = blatt(300, 'Gleitlager: Zapfen in der Buchse');
  const cy = 165, r = 44, x1 = 250, x2 = 430;
  const H = ref(s, 'hat');
  // Lagerbock (geschnitten) mit Buchse
  rechteck(s, x1 - 10, x2 + 10, cy - r - 46, cy - r - 14, H);
  rechteck(s, x1 - 10, x2 + 10, cy + r + 14, cy + r + 46, H);
  rechteck(s, x1, x2, cy - r - 14, cy - r, hat2(s));
  rechteck(s, x1, x2, cy + r, cy + r + 14, hat2(s));
  // Zapfen (Ansicht)
  poly(s, [[90, cy - r - 16], [200, cy - r - 16], [200, cy - r], [x2 + 20, cy - r], [x2 + 20, cy + r], [200, cy + r], [200, cy + r + 16], [90, cy + r + 16]], C.STAHL, { 'stroke-width': 2 });
  line(s, 200, cy - r - 16, 200, cy + r + 16, { stroke: RAND, 'stroke-width': 2 }); // Absatzkante (Schulter) über den ganzen grösseren ⌀
  if (o.flaeche) s.append(el('rect', { x: x1, y: cy - r, width: x2 - x1, height: 2 * r, fill: C.L, 'fill-opacity': 0.16, stroke: C.L, 'stroke-width': 1.2, 'stroke-dasharray': '6 4' }));
  mittellinie(s, 70, cy, x2 + 34, cy);
  if (o.l) massH(s, x1, x2, 40, o.l, cy - r - 46);
  massV(s, cy - r, cy + r, x2 + 64, o.d, x2 + 20);
  kraft(s, (x1 + x2) / 2, 56, (x1 + x2) / 2, cy - 10, o.f, (x1 + x2) / 2 + 12, o.l ? 69 : 62, { 'font-size': 21, ...(o.l ? { stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' } : {}) }); // Beschriftung über dem Lagerbock, nicht auf der Schraffur
  if (o.n) {
    s.append(el('path', { d: `M130,${cy + r + 46} A40,14 0 1 0 170,${cy + r + 46}`, fill: 'none', stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') }));
    txt(s, 196, cy + r + 67, o.n, { fill: C.V, 'font-size': 20, 'font-weight': 600 });
  }
  return s;
}

// ===================== Reibungszustände =====================

export type Zustand = 'fest' | 'misch' | 'fluessig';
export const ZUSTAND_NAME: Record<Zustand, string> = { fest: 'Festkörperreibung', misch: 'Mischreibung', fluessig: 'Flüssigkeitsreibung' };

/** Zwei raue Gleitflächen, stark vergrössert, mit oder ohne Ölfilm. */
export function reibung(z: Zustand): S {
  const s = blatt(250, 'Gleitflächen stark vergrössert');
  const spitzen = [0, 9, 3, 12, 2, 10, 4, 13, 1, 8, 3, 11, 0, 9, 2, 12, 4, 10, 1, 9];
  const abst = z === 'fest' ? 0 : z === 'misch' ? 9 : 34;
  const x0 = 80, dxs = 24, yu = 150; // Oberkante unten (Grund)
  const unten = spitzen.map((h, i) => [x0 + i * dxs, yu - h]);
  const oben = spitzen.map((h, i) => [x0 + i * dxs + 12, yu - 13 - abst + ((h * 7) % 13) - 0]);
  // Ölfilm zuerst (liegt hinter den Teilen)
  if (z !== 'fest') s.append(el('rect', { x: x0, y: yu - 60 - abst, width: dxs * (spitzen.length - 1), height: 60 + abst, fill: '#f6c453', 'fill-opacity': 0.55 }));
  poly(s, [[x0, 220], ...unten, [unten[unten.length - 1][0], 220]], ref(s, 'hat'));
  poly(s, [[oben[0][0], 50], ...oben, [oben[oben.length - 1][0], 50]], hat2(s));
  line(s, 520, 30, 600, 30, { stroke: C.V, 'stroke-width': 3.2, 'marker-end': ref(s, 'V') });
  txt(s, 506, 38, 'v', { fill: C.V, 'font-size': 22, 'font-weight': 600, 'text-anchor': 'end' });
  if (z !== 'fest') txt(s, 26, yu - 18 - abst / 2, 'Öl', { 'font-size': 22, fill: '#8a5a00', 'font-weight': 600 });
  return s;
}

// ===================== Kurzzeichen auf dem Lager =====================

/** Rillenkugellager in der Vorderansicht, das Kurzzeichen steht auf dem Aussenring. */
export function lagerKennung(kz: string): S {
  const s = blatt(300, 'Wälzlager mit Kurzzeichen');
  const cx = 320, cy = 150;
  s.append(el('circle', { cx, cy, r: 130, fill: '#dde3ea', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: 96, fill: '#c8d0da', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('circle', { cx, cy, r: 74, fill: '#dde3ea', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('circle', { cx, cy, r: 52, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, cx - 150, cy, cx + 150, cy);
  // oben unterbrochen: dort steht das Kurzzeichen
  mittellinie(s, cx, cy - 144, cx, cy - 129);
  mittellinie(s, cx, cy - 96, cx, cy + 144);
  // Kurzzeichen gebogen auf dem Aussenring
  const id = `${s.getAttribute('data-mid')}bahn`;
  s.querySelector('defs')!.append(el('path', { id, d: `M${cx - 104},${cy} A104,104 0 0 1 ${cx + 104},${cy}` }));
  const tx = el('text', { 'font-size': 26, 'font-weight': 700, fill: C.INK, 'letter-spacing': 2 });
  const tp = el('textPath', { href: `#${id}`, startOffset: '50%', 'text-anchor': 'middle' });
  tp.textContent = kz;
  tx.append(tp);
  s.append(tx);
  return s;
}

// ===================== Schmierstoff-Etikett =====================

/** Etikett auf einem Gebinde (Öl: Kanne, Fett: Kartusche) mit der Bezeichnung nach DIN 51502. */
export function etikett(art: 'oel' | 'fett', zeichen: string): S {
  const s = blatt(240, art === 'oel' ? 'Schmieröl' : 'Schmierfett');
  const x = 170, w = 300;
  if (art === 'oel') {
    s.append(el('path', { d: `M${x},60 L${x + w},60 L${x + w},220 L${x},220 Z M${x + 220},60 L${x + 230},30 L${x + 270},30 L${x + 280},60`, fill: '#e3e8ee', stroke: C.INK, 'stroke-width': 2 }));
  } else {
    s.append(el('rect', { x, y: 70, width: w, height: 120, rx: 18, fill: '#e3e8ee', stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('path', { d: `M${x + w},110 L${x + w + 70},124 L${x + w + 70},136 L${x + w},150`, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 2 }));
  }
  s.append(el('rect', { x: x + 30, y: 92, width: w - 60, height: 80, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  t(s, x + w / 2, 120, art === 'oel' ? 'Schmieröl' : 'Schmierfett', { 'font-size': 18, fill: C.GRAU });
  t(s, x + w / 2, 156, zeichen, { 'font-size': 30, 'font-weight': 700 });
  return s;
}

// ===================== Kombinierte Lager (S. 124 unten) =====================

export type Kombi = 'nadelSchraeg' | 'axialNadel';

/** Sinnbild der detailliert vereinfachten Darstellung eines kombinierten Lagers, gross. */
export function kombiSinnbild(a: Kombi): S {
  const s = blatt(260, 'Kombiniertes Lager, Sinnbild');
  const st = { stroke: C.INK, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' };
  const seg = (x1: number, y1: number, x2: number, y2: number, w = 3) => s.append(el('line', { x1, y1, x2, y2, ...st, 'stroke-width': w }));
  if (a === 'nadelSchraeg') {
    // flacher, breiter Umriss wie Nadellager; Seiten laufen nach unten offen weiter
    const xl = 170, xr = 470, top = 40, h = 90;
    s.append(el('path', { d: `M${xl},${top + h + 100} L${xl},${top} L${xr},${top} L${xr},${top + h + 100} M${xl},${top + h} L${xr},${top + h}`, ...st, 'stroke-width': 2.6 }));
    const y = top + 38;
    seg(xl + 24, y, xr - 120, y);
    seg(xl + 90, y - 16, xl + 90, y + 16);
    // schräger Teil: Schrägkugellager
    const xa = xr - 120, xb = xr - 30, yb = y + 30;
    seg(xa, y, xb, yb);
    const mx = (xa + xb) / 2, my = (y + yb) / 2, dx = xb - xa, dy = yb - y, l = Math.hypot(dx, dy);
    seg(mx + (dy / l) * 16, my - (dx / l) * 16, mx - (dy / l) * 16, my + (dx / l) * 16);
  } else {
    // L-förmiger Umriss: links hoch (Axial-Kugellager), rechts flach (Radial-Nadellager)
    const xl = 170, xm = 290, xr = 490, top = 40, h = 130, hn = 60;
    s.append(el('path', { d: `M${xl},${top + h + 60} L${xl},${top} L${xm},${top} L${xm},${top + h - hn} L${xr},${top + h - hn} L${xr},${top + h + 60} M${xl},${top + h} L${xr},${top + h}`, ...st, 'stroke-width': 2.6 }));
    const xs = xl + 50;
    seg(xs, top + 18, xs, top + h - 18);
    seg(xs - 16, top + h / 2, xs + 16, top + h / 2);
    const y = top + h - hn / 2;
    seg(xm + 20, y, xr - 24, y);
    seg((xm + xr) / 2, y - 14, (xm + xr) / 2, y + 14);
  }
  return s;
}
