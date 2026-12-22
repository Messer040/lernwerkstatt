// Bilder für «Lager im Schnitt: Training», Teil A (la84–la88). Eigene Motive.
// Referenz (Bildkatalog, nur Darstellung): K0317 senkrechte Spindel, K0127 Axiallager unter Last, K0262 Welle mit zwei Lagern, K0263 Kegelrollenlager.
// Farben: Kräfte magenta. Welle und Wälzkörper nicht schraffiert, Lagerringe, Gehäuse und Deckel verschieden schraffiert.
import { C, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
/** Punkt: x längs der Achse, r = Abstand von der Achse. */
type P = [number, number];
/** Richtung der Axialkraft auf die Welle, die das Lager aufnimmt (wie RICHTUNG in bilder.ts). */
export type Dir = 'l' | 'r';
export type LTyp = 'rille' | 'zylinder' | 'nadel' | 'kegel' | 'schraeg' | 'axialrille' | 'axialpendel';

const RAND = C.STAHLRAND;
const KOERPER = '#eef2f7';
const DUNKEL = '#59606b';
const FS = 22;

/** Schraffurmuster: Winkel, Abstand und Farbe je Teil. */
function muster(s: S, name: string, winkel: number, abst: number, grund = '#bdbdbd', strich = '#7f7f7f'): string {
  const id = `${s.getAttribute('data-mid')}${name}`;
  if (!s.querySelector(`[id="${id}"]`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: abst, height: abst, patternTransform: `rotate(${winkel})` },
      el('rect', { width: abst, height: abst, fill: grund }), el('line', { x1: 0, y1: 0, x2: 0, y2: abst, stroke: strich, 'stroke-width': 1.2 })));
  }
  return `url(#${id})`;
}

/** Zeichnet Drehteile im Längsschnitt: Achse bei r = 0, in einer Gruppe mit eigener Lage. halb = nur obere Hälfte. */
function bau(s: S, transform: string, halb = false) {
  const g = el('g', { transform });
  s.append(g);
  const H = { geh: ref(s, 'hat'), ring: muster(s, 'ha', -45, 6, '#d2d9e2', '#7b8798'), deckel: muster(s, 'hb', -45, 10, '#c9c4ba', '#857f73'), rad: muster(s, 'hc', 45, 9, '#cfd3da', '#7f8794'), bronze: muster(s, 'hd', -45, 6, '#e6bb84', '#9a6a2c') };
  const roh = (pts: number[][], fill: string, o: A = {}) =>
    g.append(el('polygon', { points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), fill, stroke: RAND, 'stroke-width': 1.6, ...o }));
  const b = {
    g, H,
    /** Schnittfläche, oben und unten gleich gerichtet schraffiert */
    p(pts: P[], fill: string, o: A = {}) {
      roh(pts.map(([x, r]) => [x, -r]), fill, o);
      if (!halb) roh(pts, fill, o);
    },
    q(x1: number, x2: number, r1: number, r2: number, fill: string, o: A = {}) { b.p([[x1, r1], [x2, r1], [x2, r2], [x1, r2]], fill, o); },
    /** Teil, das über die Achse geht (nur obere Umrisspunkte angeben) */
    voll(pts: P[], fill: string, o: A = {}) { roh([...pts.map(([x, r]) => [x, -r]), ...[...pts].reverse().map(([x, r]) => [x, r])], fill, o); },
    /** Bohrungskante (TB S. 74): bei x vom Bohrungsradius rb bis zur Welle rw (0 = Achse). Vor den Teilen zeichnen, die sie abdecken. */
    kante(x: number, rb: number, rw: number) {
      for (const v of halb ? [-1] : [-1, 1]) g.append(el('line', { x1: x, x2: x, y1: v * rb, y2: v * rw, stroke: RAND, 'stroke-width': 2.2 }));
    },
    kugel(x: number, r: number, rad: number) {
      for (const v of halb ? [-1] : [-1, 1]) g.append(el('circle', { cx: x, cy: v * r, r: rad, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.8 }));
    },
    /** Welle in der Ansicht: Stufen [Ende x, Radius]. An jedem Absatz eine breite Volllinie über den ganzen grösseren ⌀. */
    welle(x0: number, stufen: P[]) {
      const pts: P[] = [];
      let x = x0;
      for (const [e, r] of stufen) { pts.push([x, r], [e, r]); x = e; }
      const o = { stroke: RAND, 'stroke-width': 2.2 };
      if (halb) {
        g.append(el('polygon', { points: [[x0, 0], ...pts.map(([a, r]) => [a, -r]), [x, 0]].map((q) => q.join(',')).join(' '), fill: C.STAHL, stroke: 'none' }));
        g.append(el('polyline', { points: [[x0, 0], ...pts.map(([a, r]) => [a, -r]), [x, 0]].map((q) => q.join(',')).join(' '), fill: 'none', ...o }));
      } else b.voll(pts, C.STAHL, o);
      for (let i = 0; i < stufen.length - 1; i++) {
        const r = Math.max(stufen[i][1], stufen[i + 1][1]);
        g.append(el('line', { x1: stufen[i][0], x2: stufen[i][0], y1: -r, y2: halb ? 0 : r, ...o }));
      }
    },
    /**
     * Wälzlager zwischen x1 und x2, Radien ri bis ra. dir = Richtung der Axialkraft auf die Welle, die es aufnimmt.
     * Grundform nimmt ← auf, für → wird gespiegelt.
     */
    lager(typ: LTyp, x1: number, x2: number, ri: number, ra: number, dir: Dir = 'l') {
      const B = x2 - x1, h = ra - ri, m = (ri + ra) / 2;
      const X = (t: number) => (dir === 'l' ? x1 + t * B : x2 - t * B), Rr = (t: number) => ri + t * h;
      const T = (pts: P[]): P[] => pts.map(([t, u]) => [X(t), Rr(u)]);
      const R = H.ring, W = { stroke: C.INK, 'stroke-width': 1.8 };
      if (typ === 'rille') {
        b.q(x1, x2, ri, Rr(0.31), R); b.q(x1, x2, Rr(0.69), ra, R);
        b.kugel((x1 + x2) / 2, m, 0.27 * h);
      } else if (typ === 'zylinder') {
        b.q(x1, x2, ri, Rr(0.29), R);
        b.p(T([[0, 1], [1, 1], [1, 0.52], [0.85, 0.52], [0.85, 0.73], [0.15, 0.73], [0.15, 0.52], [0, 0.52]]), R);
        b.p(T([[0.17, 0.29], [0.83, 0.29], [0.83, 0.73], [0.17, 0.73]]), KOERPER, W);
      } else if (typ === 'nadel') {
        b.q(x1, x2, ri, Rr(0.3), R);
        b.p(T([[0, 1], [1, 1], [1, 0.44], [0.93, 0.44], [0.93, 0.66], [0.07, 0.66], [0.07, 0.44], [0, 0.44]]), R);
        b.p(T([[0.08, 0.3], [0.92, 0.3], [0.92, 0.66], [0.08, 0.66]]), KOERPER, W);
      } else if (typ === 'kegel') {
        // Bezug 100 × 80 wie in bilder.ts: Rollenachse 18°, dickes Ende rechts aussen
        const w = (18 * Math.PI) / 180, K = (t: number, n: number): P => [50 + Math.cos(w) * t + Math.sin(w) * n, 40 + Math.sin(w) * t - Math.cos(w) * n];
        const N = (pts: P[]) => T(pts.map(([x, r]) => [x / 100, r / 80]));
        const l1 = K(-32, 12), l2 = K(32, 17), u1 = K(-32, -12), u2 = K(32, -17);
        const at = (a: P, c: P, x: number) => a[1] + ((c[1] - a[1]) * (x - a[0])) / (c[0] - a[0]);
        b.p(N([[0, 0], [100, 0], [100, at(l1, l2, 100) + 13], [l2[0] + 1, at(l1, l2, l2[0]) + 13], l2, [l1[0], l1[1]], [l1[0] - 1, l1[1] + 5], [0, l1[1] + 5]]), R);
        b.p(N([[0, at(u1, u2, 0)], [84, at(u1, u2, 84)], [84, 80], [0, 80]]), R);
        b.p(N([l1, l2, u2, u1]), KOERPER, W);
      } else if (typ === 'schraeg') {
        b.p(T([[0, 0], [1, 0], [1, 0.42], [0.66, 0.42], [0.62, 0.26], [0, 0.26]]), R);
        b.p(T([[0, 1], [1, 1], [1, 0.74], [0.38, 0.74], [0.34, 0.58], [0, 0.58]]), R);
        b.kugel((x1 + x2) / 2, m, 0.27 * h);
      } else if (typ === 'axialrille') {
        b.p(T([[0.72, 0], [1, 0], [1, 0.88], [0.72, 0.88]]), R); // Wellenscheibe
        b.p(T([[0, 0.14], [0.28, 0.14], [0.28, 1], [0, 1]]), R); // Gehäusescheibe
        b.kugel((x1 + x2) / 2, Rr(0.51), Math.min(0.29 * B, 0.3 * h));
      } else {
        // Axial-Pendelrollenlager: Tonnenrollen unter 45°, Laufbahn der Gehäusescheibe kugelig (Mitte O auf der Achse)
        const k = Math.SQRT1_2, cx = 0.5 * B, w = 0.17 * h, L = 0.33 * h;
        const ox = cx + m, Rk = m * Math.SQRT2 + w;
        const seite1: P[] = [], seite2: P[] = [];
        for (let i = 0; i <= 10; i++) {
          const f = (135 * Math.PI) / 180 - ((i / 10) * 2 - 1) * (L / Rk);
          const x = ox + Rk * Math.cos(f), r = Rk * Math.sin(f);
          seite1.push([x, r]);
          const d = (x - cx) * k - (r - m) * k; // Abstand von der Rollenachse, daran spiegeln
          seite2.push([x - 2 * d * k, r + 2 * d * k]);
        }
        const Z = (pts: P[]): P[] => pts.map(([x, r]) => [dir === 'l' ? x1 + x : x2 - x, r]);
        const a1 = seite1[0], a2 = seite1[10], b1 = seite2[0], b2 = seite2[10];
        b.p(Z([...seite1, [a2[0], ra], [0, ra], [0, a1[1]]]), R);
        b.p(Z([...seite2, [B, b2[1]], [B, ri], [b1[0], ri]]), R);
        b.p(Z([...seite1, ...[...seite2].reverse()]), KOERPER, W);
      }
    },
  };
  return b;
}

const t = (s: S, x: number, y: number, w: string, o: A = {}) => txt(s, x, y, w, { 'text-anchor': 'middle', 'font-size': FS, ...o });
/** Kraftpfeil von (x1, y1) nach (x2, y2). */
const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number, label = '', lx = 0, ly = 0, o: A = {}) => {
  line(s, x1, y1, x2, y2, { stroke: C.F, 'stroke-width': 4, 'marker-end': ref(s, 'F') });
  if (label) t(s, lx, ly, label, { fill: C.F, 'font-weight': 600, ...o });
};

// ===================== la84: Spindel mit drei Lagern =====================

export interface SpindelOpt {
  art: 'bohr' | 'extruder';
  /** Lager am hinteren Ende, Axiallager in der Mitte, Lager beim Werkzeug */
  typen: [LTyp, LTyp, LTyp];
  /** Positionsnummern in der gleichen Reihenfolge */
  nr: number[];
  /** Legende mit Namen (Lösungsbild), nach Position sortiert */
  legende?: string[];
}
/** Bohrspindel (senkrecht) oder Schneckenwelle eines Extruders (waagrecht). Die Kraft F drückt auf das Werkzeugende. */
export function spindel(o: SpindelOpt): S {
  const bohr = o.art === 'bohr', leg = o.legende ? 104 : 0;
  const nadel = o.typen[2] === 'nadel', B3 = nadel ? 84 : 66, rb = nadel ? 82 : 104, xe = 290 + B3 + 12, end = xe + 44;
  const k = bohr ? 1.3 : 1.22;
  const hoehe = bohr ? Math.round(end * k + 104) : 440;
  const s = blatt(hoehe + leg, bohr ? 'Bohrspindel im Schnitt' : 'Schneckenwelle im Schnitt');
  const ox = bohr ? 250 : 14, oy = bohr ? 14 : 262;
  const b = bau(s, bohr ? `translate(${ox} ${oy}) rotate(90) scale(${k})` : `translate(${ox} ${oy}) scale(${k})`);
  const M = (x: number, r: number): P => (bohr ? [ox + r * k, oy + x * k] : [ox + x * k, oy - r * k]);
  // Gehäuse, Deckel hinten, Flansch vorne
  b.p([[27, 132], [27, 88], [92, 88], [92, 74], [200, 74], [200, 110], [xe - 14, 110], [xe - 14, 132]], b.H.geh);
  b.q(12, 27, 52, 132, b.H.deckel); // Spalt zum Aussenring: Dieses Lager stützt axial nur an der Gehäuseschulter
  b.p([[278, 110], [278, rb], [290 + B3, rb], [290 + B3, rb - 11], [xe, rb - 11], [xe, 132], [xe - 14, 132], [xe - 14, 110]], b.H.deckel);
  b.welle(0, [[36, 26], [92, 30], [196, 40], [262, 44], [288, 72], [290 + B3 + 2, 46], [end, 40]]);
  b.kante(12, 52, 26); b.kante(27, 52, 26); b.kante(278, rb, 72); b.kante(xe, rb - 11, 40); // Deckel hinten, Flansch innen und vorne
  b.lager(o.typen[0], 36, 92, 30, 88, 'r');
  b.lager(o.typen[1], 200, 262, 44, 110, 'l');
  b.lager(o.typen[2], 290, 290 + B3, 46, rb);
  b.q(21, 36, 26, 46, DUNKEL, { stroke: C.INK }); // Nutmutter
  b.q(290 + B3, 290 + B3 + 7, 42, 57, DUNKEL, { stroke: C.INK }); // Sicherungsring auf der Welle
  b.q(282, 289, rb - 8, rb + 6, DUNKEL, { stroke: C.INK }); // Sicherungsring im Flansch
  const [ax, ay] = M(-8, 0), [bx, by] = M(end + 8, 0);
  mittellinie(s, ax, ay, bx, by);
  const [fx, fy] = M(end + 2, 0);
  if (bohr) pfeil(s, fx, fy + 66, fx, fy, 'F', fx + 24, fy + 54);
  else pfeil(s, fx + 78, fy, fx, fy, 'F', fx + 48, fy - 14);
  // Positionsnummern
  const orte: P[] = [[64, 79], [bohr ? 208 : 212, 100], [290 + B3 / 2, rb - (nadel ? 6 : 8)]];
  orte.forEach(([x, r], i) => {
    const [px, py] = M(x, r);
    const [zx, zy] = bohr ? [560, py] : [px, 34];
    line(s, zx, zy, px, py, { 'stroke-width': 1.3 });
    s.append(el('circle', { cx: px, cy: py, r: 3.5, fill: C.INK }), el('circle', { cx: zx, cy: zy, r: 21, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    t(s, zx, zy + 9, String(o.nr[i]), { 'font-size': 26, 'font-weight': 700 });
  });
  o.legende?.forEach((z, i) => txt(s, 40, hoehe + 26 + i * 32, z, { 'font-size': 23, 'font-weight': 600 }));
  return s;
}

// ===================== la85: zwei Vorschläge für ein Fusslager =====================

/** Unteres Ende einer senkrechten Welle im Gehäusefuss, zweimal mit verschiedenem Lager. Kräfte auf die Welle: Fa nach unten, Fr quer (lang = gross). */
export function fusslager(typen: [LTyp, LTyp], frGross: boolean, namen?: [string, string], wahl?: number): S {
  const s = blatt(namen ? 424 : 398, 'Fusslager einer senkrechten Welle, zwei Vorschläge');
  typen.forEach((typ, i) => {
    const cx = i ? 484 : 160, y0 = 78, B = typ === 'kegel' ? 88 : 84, xs = 92, xb = xs + B;
    const b = bau(s, `translate(${cx} ${y0}) rotate(90)`);
    // Gehäusefuss als ein Teil: Topf mit Boden
    b.g.append(el('path', {
      d: `M62,-140 L${xb + 54},-140 L${xb + 54},140 L62,140 L62,116 L${xb},116 L${xb},64 L${xb + 34},64 L${xb + 34},-64 L${xb},-64 L${xb},-116 L62,-116 Z`,
      fill: b.H.geh, stroke: RAND, 'stroke-width': 1.6,
    }));
    b.welle(0, [[xs, 60], [xb + 14, 40]]);
    b.kante(62, 116, 60); // offener Topfrand über der Welle
    b.lager(typ, xs, xb, 40, 116, 'r');
    mittellinie(s, cx, y0 - 6, cx, y0 + xb + 66);
    pfeil(s, cx, 4, cx, y0 - 2, 'F_a', cx + 30, 36);
    const L = frGross ? 72 : 36;
    pfeil(s, cx + 62 + L, y0 + 30, cx + 62, y0 + 30, 'F_r', cx + 62 + (frGross ? 48 : 56), y0 + 16);
    t(s, cx, y0 + xb + 92, namen ? `${'AB'[i]}: ${namen[i]}` : `Lager ${'AB'[i]}`, { 'font-weight': 700, 'font-size': namen ? 21 : 25 });
    if (namen) t(s, cx, y0 + xb + 120, i === wahl ? 'passt hier' : 'passt hier nicht', { fill: i === wahl ? C.M : C.GRAU, 'font-weight': 600 });
  });
  return s;
}

// ===================== la86: Welle mit Rad und zwei Lagern =====================

export interface RadwelleOpt {
  /** Lager A (links) und B (rechts) */
  typen: [LTyp, LTyp];
  dirs: [Dir, Dir];
  /** Richtung der Axialkraft auf das Rad */
  fa: Dir;
  /** Text unter den Lagern statt «Lager A/B» */
  unter?: [string, string];
}
export function radwelle(o: RadwelleOpt): S {
  const s = blatt(400, 'Welle mit Rad und zwei Lagern im Schnitt'), Y0 = 196;
  const b = bau(s, `translate(0 ${Y0})`);
  const ri = 36, st = [0, 1].map((i) => {
    const typ = o.typen[i], n = typ === 'nadel', br = n ? 92 : typ === 'kegel' ? 86 : typ === 'axialrille' ? 60 : 72, ra = n ? 74 : 106;
    const sg = i ? 1 : -1, innen = i ? 456 : 184; // Seite beim Wellenbund
    return { typ, ra, sg, innen, aussen: innen + sg * br, dir: o.dirs[i] };
  });
  for (const d of st) {
    const auswaerts = d.dir === (d.sg < 0 ? 'l' : 'r');
    const einseitig = d.typ === 'kegel' || d.typ === 'axialrille', dk = 0.17 * (d.ra - ri);
    const klemmI = !einseitig || !auswaerts, klemmA = !einseitig || auswaerts;
    const wa = d.aussen + d.sg * 16, wi = d.innen - d.sg * 14, lip = d.ra - dk - (d.typ === 'kegel' ? 4 : 0);
    b.p([[wa, 150], [wa, d.ra], [d.innen, d.ra], ...(klemmI ? [[d.innen, lip], [wi, lip]] as P[] : [[wi, d.ra]] as P[]), [wi, 150]], b.H.geh);
    b.p([[wa, 150], [wa + d.sg * 13, 150], [wa + d.sg * 13, 42], [wa, 42], [wa, lip], ...(klemmA ? [[d.aussen, lip], [d.aussen, d.ra]] as P[] : []), [wa, klemmA ? d.ra : lip]], b.H.deckel);
  }
  b.welle(st[0].aussen - 46, [[st[0].aussen, 30], [184, ri], [456, 48], [st[1].aussen, ri], [st[1].aussen + 46, 30]]);
  for (const d of st) {
    const auswaerts = d.dir === (d.sg < 0 ? 'l' : 'r'), einseitig = d.typ === 'kegel' || d.typ === 'axialrille';
    const lip = d.ra - 0.17 * (d.ra - ri) - (d.typ === 'kegel' ? 4 : 0), wa = d.aussen + d.sg * 16;
    b.kante(wa, 42, 30); b.kante(wa + d.sg * 13, 42, 30); // Deckelbohrung
    b.kante(d.innen - d.sg * 14, !einseitig || !auswaerts ? lip : d.ra, 48); // Gehäuse innen
  }
  for (const d of st) {
    b.lager(d.typ, Math.min(d.innen, d.aussen), Math.max(d.innen, d.aussen), ri, d.ra, d.dir);
    if (d.typ !== 'axialrille') b.q(Math.min(d.aussen, d.aussen + d.sg * 11), Math.max(d.aussen, d.aussen + d.sg * 11), 30, d.typ === 'nadel' ? 45 : 51, DUNKEL, { stroke: C.INK });
  }
  b.q(290, 350, 48, 106, b.H.rad); // Rad
  mittellinie(s, st[0].aussen - 58, Y0, st[1].aussen + 58, Y0);
  pfeil(s, 320, 8, 320, Y0 - 109, 'F_r', 348, 40);
  if (o.fa === 'r') pfeil(s, 208, Y0 - 78, 287, Y0 - 78, 'F_a', 236, Y0 - 90);
  else pfeil(s, 432, Y0 - 78, 353, Y0 - 78, 'F_a', 406, Y0 - 90);
  [0, 1].forEach((i) => t(s, i ? 500 : 140, 384, o.unter ? o.unter[i] : `Lager ${'AB'[i]}`, { 'font-weight': 700, 'font-size': o.unter ? 21 : 25, ...(o.unter ? { fill: C.F } : {}) }));
  return s;
}

// ===================== la87: Kräfte gegeben, Schnitt gesucht =====================

export interface Feld { typ: LTyp; dir: Dir }
/** Oben die Kräfte auf die Welle (Pfeillänge = Grösse), darunter vier Lagerstellen A bis D (nur obere Hälfte). */
export function kraftUndSchnitte(k: { r: 0 | 1 | 2 | 3; a: 0 | 1 | 2 | 3; ri: Dir | 'b' }, felder: Feld[], richtig?: number): S {
  const s = blatt(690, 'Kräfte auf die Welle und vier Lager im Schnitt');
  const LEN = [0, 36, 60, 90], y = 136;
  // Welle mit unbekanntem Lager
  const w = bau(s, `translate(0 ${y})`);
  w.welle(200, [[440, 30]]);
  for (const v of [-1, 1]) w.g.append(el('rect', { x: 280, y: v < 0 ? -58 : 32, width: 80, height: 26, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }));
  mittellinie(s, 186, y, 454, y);
  if (k.r) pfeil(s, 320, y - 32 - LEN[k.r], 320, y - 32, 'F_r', 350, k.r === 1 ? y - 68 : y - 32 - LEN[k.r] + 20);
  if (k.a && k.ri !== 'l') pfeil(s, 196 - LEN[k.a], y, 196, y, 'F_a', 196 - LEN[k.a] / 2 - 8, y - 14);
  if (k.a && k.ri !== 'r') pfeil(s, 444 + LEN[k.a], y, 444, y, 'F_a', 444 + LEN[k.a] / 2 + 8, y - 14);
  line(s, 10, 212, 630, 212, { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
  felder.forEach((f, i) => {
    const x0 = i % 2 ? 330 : 14, ya = i < 2 ? 424 : 660; // Achse
    const b = bau(s, `translate(${x0} ${ya})`, true);
    const n = f.typ === 'nadel', ri = 44, ra = n ? 90 : 142, B = n ? 130 : f.typ === 'axialrille' ? 88 : 112, x1 = 170 - B / 2, x2 = 170 + B / 2;
    const einseitig = f.typ !== 'rille' && f.typ !== 'zylinder' && !n;
    const schL = !einseitig || f.dir === 'r', schR = !einseitig || f.dir === 'l'; // Wellenschulter links / rechts vom Lager
    const lip = ra - (n ? 9 : 17);
    b.p([[60, ra + 32], [60, schR ? lip : ra], [x1, schR ? lip : ra], [x1, ra], [x2, ra], [x2, schL ? lip : ra], [280, schL ? lip : ra], [280, ra + 32]], b.H.geh);
    const hoch = n ? 54 : 58;
    // Die Schulter beidseits heisst: links Absatz, rechts Sicherungsring
    const stufen: P[] = einseitig ? (schL ? [[x1, hoch], [286, ri]] : [[x2, ri], [286, hoch]]) : [[x1, hoch], [286, ri]];
    b.welle(54, stufen);
    b.kante(60, schR ? lip : ra, stufen[0][1]); b.kante(280, schL ? lip : ra, stufen[stufen.length - 1][1]);
    b.lager(f.typ, x1, x2, ri, ra, f.dir);
    if (!einseitig) b.q(x2, x2 + 9, ri - 4, hoch, DUNKEL, { stroke: C.INK });
    mittellinie(s, x0 + 42, ya, x0 + 298, ya);
    t(s, x0 + 24, ya - 146, 'ABCD'[i], { 'font-size': 30, 'font-weight': 700, ...(i === richtig ? { fill: C.M } : {}) });
    if (i === richtig) s.append(el('rect', { x: x0 + 4, y: ya - 182, width: 298, height: 198, rx: 8, fill: 'none', stroke: C.M, 'stroke-width': 3.5 }));
  });
  return s;
}

// ===================== la88: Buchse oder Rillenkugellager am gleichen Zapfen =====================

export function buchseOderKugel(): S {
  const s = blatt(330, 'Gleiche Lagerstelle mit Bronzebuchse und mit Rillenkugellager');
  [0, 1].forEach((i) => {
    const y = 148, b = bau(s, `translate(${i ? 330 : 14} ${y})`);
    const x1 = i ? 116 : 100, x2 = i ? 192 : 208, ra = i ? 108 : 58;
    if (i) b.p([[84, 134], [84, ra], [x2, ra], [x2, 94], [220, 94], [220, 134]], b.H.geh);
    else b.q(84, 220, ra, 134, b.H.geh);
    b.welle(20, i ? [[x1, 56], [280, 42]] : [[84, 56], [280, 42]]);
    if (i) {
      b.kante(84, ra, 56); b.kante(220, 94, 42); // Gehäuse: offene Bohrung an beiden Stirnseiten
      b.lager('rille', x1, x2, 42, ra);
      for (const x of [x1 + 2, x2 - 7]) b.q(x, x + 5, 62.5, 87.5, '#2f3640', { stroke: C.INK, 'stroke-width': 1 }); // Dichtscheiben (2RS)
      b.q(x2, x2 + 8, 38, 54, DUNKEL, { stroke: C.INK });
    } else b.q(84, 220, 42.8, ra, b.H.bronze);
    mittellinie(s, (i ? 330 : 14) + 6, y, (i ? 330 : 14) + 294, y);
    t(s, (i ? 330 : 14) + 152, 316, i ? 'Rillenkugellager' : 'Bronzebuchse', { 'font-weight': 700, 'font-size': 24 });
  });
  return s;
}
