// Bilder zum Paket «Gruppenzeichnung». Eigenes Motiv: Schwinggetriebe für ein Rüttelsieb und Laufrolle komplett.
// Referenz Darstellung: K1093 (geknickter Schnitt A-A gestreckt, Schnitt B-B, Lagerung), K1094 (separate Stückliste),
// K1095/K1096 (Explosionsdarstellung, Stückliste auf der Zeichnung). Nichts 1:1, eigene Masse.
// Lagermasse: Tabellenbuch Metall S. 275–279 (NJ 205, NU 208, 6207, NA 4904, Sicherungsringe), Passfeder S. 253.
import { C, LB, blatt, el, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { mitte, schraffur, verdeckt } from '../zeichnungen-lesen/bilder';

type S = SVGSVGElement;
type P = [number, number];
const K = LB.breit;
export const ORANGE = '#e8890c';

// ================================================================= Stückliste Schwinggetriebe

export interface Zeile { pos: number; menge: number; sach: string; ben: string; norm?: boolean }
const eigen = (pos: number, sach: string, ben: string, menge = 1): Zeile => ({ pos, menge, sach, ben });
/** Normteile haben wie in der Vorlage (NA 2022 S. 528) auch eine Sachnummer. */
const norm = (pos: number, ben: string, menge = 1, gruppe = 100): Zeile => ({ pos, menge, sach: `700 ${gruppe + pos}`, ben, norm: true });
export const LISTE: Zeile[] = [
  eigen(1, '310 101', 'Gehäuse'), eigen(2, '310 102', 'Gehäusedeckel'), eigen(3, '310 103', 'Lagerdeckel'),
  eigen(4, '310 104', 'Exzenterwelle'), eigen(5, '310 105', 'Koppel'), eigen(6, '310 106', 'Schwinghebel'),
  eigen(7, '310 107', 'Gelenkbolzen'), eigen(8, '310 108', 'Schwingwelle'), eigen(9, '310 109', 'Siebarm'),
  eigen(10, '310 110', 'Riemenscheibe'),
  norm(11, 'Zylinderrollenlager DIN 5412-NU 208'), norm(12, 'Zylinderrollenlager DIN 5412-NJ 205', 2),
  norm(13, 'Rillenkugellager DIN 625-6207'), norm(14, 'Nadellager DIN 617-NA 4904'), norm(15, 'Nadellager DIN 617-RNA 4904'),
  norm(16, 'Si-Ring DIN 472-72×2,5'), norm(17, 'Si-Ring DIN 471-35×1,5'), norm(18, 'Passfeder DIN 6885-A 8×7×32', 3),
  norm(19, 'Filzring DIN 5419-25-M5'), norm(20, 'Filzring DIN 5419-35-M5'), norm(21, 'Kgl-Sti ISO 2339-A-5×40-St'),
  norm(22, 'Kgl-Sti ISO 2339-A-6×30-St', 2), norm(23, 'Zyl-Schr ISO 4762-M6×20-8.8', 7), norm(24, 'Keilriemen DIN 2215-A 1250'), norm(25, 'Gew-Sti ISO 4029-M6×6-45H', 3),
];
export const zeile = (pos: number): Zeile => LISTE[pos - 1];

// ================================================================= Bausteine

const pfad = (s: S, d: string, fill = '#fff', sw: number = K) =>
  s.append(el('path', { d, fill, stroke: sw ? C.INK : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round' }));
const kreis = (s: S, x: number, y: number, r: number, fill = '#fff', sw: number = K) =>
  s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': sw }));

/** Positionsnummer wie im Normen-Auszug: Zahl ohne Kreis, schmale Hinweislinie, Punkt auf dem Teil. */
export function pos(s: S, x: number, y: number, t: string, zx: number, zy: number, farbe: string = C.L) {
  const l = Math.hypot(zx - x, zy - y) || 1, ab = 16;
  line(s, x + ((zx - x) / l) * ab, y + ((zy - y) / l) * ab, zx, zy);
  s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }));
  txt(s, x, y + 7, t, { 'font-size': 21, 'font-weight': 700, 'text-anchor': 'middle', fill: farbe });
}

/** Zeichenfläche in mm: x nach rechts, y nach unten. ya = Höhe einer Drehachse. */
class Feld {
  constructor(readonly s: S, readonly ox: number, readonly oy: number, readonly k: number) {}
  X = (x: number) => this.ox + x * this.k;
  Y = (y: number) => this.oy + y * this.k;
  pts = (p: P[]) => p.map(([x, y]) => `${this.X(x).toFixed(1)},${this.Y(y).toFixed(1)}`).join(' ');
  poly(p: P[], fill = '#fff', sw: number = K) {
    this.s.append(el('polygon', { points: this.pts(p), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
  }
  /** gleiche Fläche über und unter der Achse, Punkte als [x, Abstand von der Achse] */
  beide(ya: number, p: P[], fill = '#fff', sw: number = K) {
    this.poly(p.map(([x, r]) => [x, ya - r]), fill, sw); this.poly(p.map(([x, r]) => [x, ya + r]), fill, sw);
  }
  linie(x1: number, y1: number, x2: number, y2: number, sw: number = K) { line(this.s, this.X(x1), this.Y(y1), this.X(x2), this.Y(y2), { 'stroke-width': sw }); }
  mitte(x1: number, y1: number, x2: number, y2: number) { mitte(this.s, this.X(x1), this.Y(y1), this.X(x2), this.Y(y2)); }
  verdeckt(x1: number, y1: number, x2: number, y2: number) { verdeckt(this.s, this.X(x1), this.Y(y1), this.X(x2), this.Y(y2)); }
}

/** Volle Welle in der Ansicht: Umriss und eine breite Kante an jedem Absatz. st = [x bis, Radius]. */
function welle(f: Feld, ya: number, x0: number, st: P[]) {
  const o: P[] = [], kanten: [number, number][] = [];
  let x = x0;
  st.forEach(([x2, r], i) => { o.push([x, r], [x2, r]); if (i) kanten.push([x, Math.max(r, st[i - 1][1])]); x = x2; });
  f.poly([...o.map(([a, r]) => [a, ya - r] as P), ...o.reverse().map(([a, r]) => [a, ya + r] as P)]);
  kanten.forEach(([a, r]) => f.linie(a, ya - r, a, ya + r));
}

/** Rillenkugellager im Schnitt. */
function kugellager(f: Feld, ya: number, x: number, b: number, d: number, D: number, hat: string) {
  const ri = d / 2, ra = D / 2, t = ra - ri;
  f.beide(ya, [[x, ri], [x, ra], [x + b, ra], [x + b, ri]]);
  f.beide(ya, [[x, ri], [x, ri + t * 0.33], [x + b, ri + t * 0.33], [x + b, ri]], hat);
  f.beide(ya, [[x, ra - t * 0.33], [x, ra], [x + b, ra], [x + b, ra - t * 0.33]], hat);
  for (const v of [-1, 1]) {
    const cx = f.X(x + b / 2), cy = f.Y(ya + v * (ri + t / 2)), r = t * 0.29 * f.k;
    kreis(f.s, cx, cy, r);
    line(f.s, cx - r * 0.5, cy, cx + r * 0.5, cy); line(f.s, cx, cy - r * 0.5, cx, cy + r * 0.5);
  }
}

/** Zylinderrollenlager: Aussenring mit zwei Borden. NU: Innenring glatt. NJ: Innenring mit einem Bord (l oder r). */
function rollenlager(f: Feld, ya: number, x: number, b: number, d: number, D: number, hat: string, bord?: 'l' | 'r') {
  const ri = d / 2, ra = D / 2, t = ra - ri, r1 = ri + t * 0.27, r2 = ra - t * 0.27, w = b * 0.17, h = t * 0.13;
  f.beide(ya, [[x, ri], [x, ra], [x + b, ra], [x + b, ri]]);
  f.beide(ya, [[x, ra], [x + b, ra], [x + b, r2 - h], [x + b - w, r2 - h], [x + b - w, r2], [x + w, r2], [x + w, r2 - h], [x, r2 - h]], hat);
  const innen: P[] = [[x, ri], [x, r1], [x + b, r1], [x + b, ri]];
  if (bord === 'l') innen.splice(1, 1, [x, r1 + h], [x + w, r1 + h], [x + w, r1]);
  if (bord === 'r') innen.splice(2, 1, [x + b - w, r1], [x + b - w, r1 + h], [x + b, r1 + h]);
  f.beide(ya, innen, hat);
  f.beide(ya, [[x + w, r1], [x + w, r2], [x + b - w, r2], [x + b - w, r1]]);
  for (const v of [-1, 1]) f.mitte(x - 1, ya + (v * (r1 + r2)) / 2, x + b + 1, ya + (v * (r1 + r2)) / 2);
}

/** Nadellager im Schnitt, Achse waagrecht. F = Innenmass der Nadeln, d = Bohrung des Innenrings (ohne: RNA). */
function nadellager(f: Feld, ya: number, x: number, b: number, F: number, D: number, hat: string, d?: number) {
  const r1 = F / 2, ra = D / 2, n = 2.4, w = b * 0.12;
  f.beide(ya, [[x, r1], [x, ra], [x + b, ra], [x + b, r1]]);
  f.beide(ya, [[x, ra], [x + b, ra], [x + b, r1 + n * 0.5], [x + b - w, r1 + n * 0.5], [x + b - w, r1 + n], [x + w, r1 + n], [x + w, r1 + n * 0.5], [x, r1 + n * 0.5]], hat);
  f.beide(ya, [[x + w, r1], [x + w, r1 + n], [x + b - w, r1 + n], [x + b - w, r1]]);
  if (d) f.beide(ya, [[x, d / 2], [x, r1], [x + b, r1], [x + b, d / 2]], hat);
}

/** Passfeder 8×7 in der Welle mit Teilschnitt, dazu Gewindestift M6 in der Nabe. v = −1 über, 1 unter der Achse; r = Wellenradius, rn = Nabenradius. */
function passfeder(f: Feld, ya: number, v: 1 | -1, r: number, x: number, l: number, rn: number, xs: number) {
  const y = (q: number) => f.Y(ya + v * q), X = f.X;
  pfad(f.s, `M${X(x - 1.5)},${y(r)} C${X(x - 1.5)},${y(r - 8)} ${X(x + 5)},${y(r - 6)} ${X(x + l / 2)},${y(r - 6.8)} S${X(x + l + 1.5)},${y(r - 8)} ${X(x + l + 1.5)},${y(r)} Z`, schraffur(f.s, `pf${Math.round(x + 60)}`, 45, Math.max(4, f.k * 1.35)), LB.schmal);
  f.poly([[x, ya + v * (r - 4)], [x + l, ya + v * (r - 4)], [x + l, ya + v * (r + 3)], [x, ya + v * (r + 3)]]);
  for (const [a, b] of [[x - 1.5, x], [x + l, x + l + 1.5]]) f.linie(a, ya + v * r, b, ya + v * r);
  f.poly([[xs - 3, ya + v * (r + 3.2)], [xs + 3, ya + v * (r + 3.2)], [xs + 3, ya + v * rn], [xs - 3, ya + v * rn]]);
  for (const d of [-2.4, 2.4]) f.linie(xs + d, ya + v * (r + 3.2), xs + d, ya + v * rn, 1);
  f.mitte(xs, ya + v * (r + 1), xs, ya + v * (rn + 4));
}

/** Strecke auf das Rechteck kürzen (Liang-Barsky). null = ganz ausserhalb. */
function kuerze(p: P, q: P, [x1, y1, x2, y2]: number[]): [P, P] | null {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  let t0 = 0, t1 = 1;
  for (const [d, m] of [[-dx, p[0] - x1], [dx, x2 - p[0]], [-dy, p[1] - y1], [dy, y2 - p[1]]]) {
    if (Math.abs(d) < 1e-9) { if (m < 0) return null; continue; }
    const r = m / d;
    if (d < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
  }
  return t1 - t0 < 1e-6 ? null : [[p[0] + t0 * dx, p[1] + t0 * dy], [p[0] + t1 * dx, p[1] + t1 * dy]];
}
/** Vieleck auf das Rechteck kürzen (Sutherland-Hodgman). */
function kuerzeFlaeche(p: P[], [x1, y1, x2, y2]: number[]): P[] {
  const seiten: [0 | 1, number, 1 | -1][] = [[0, x1, 1], [0, x2, -1], [1, y1, 1], [1, y2, -1]];
  return seiten.reduce<P[]>((q, [i, g, v]) => q.flatMap((e, n) => {
    const f = q[(n + 1) % q.length], de = v * (e[i] - g), df = v * (f[i] - g), r: P[] = de >= 0 ? [e] : [];
    if (de >= 0 !== df >= 0) { const u = de / (de - df); r.push([e[0] + u * (f[0] - e[0]), e[1] + u * (f[1] - e[1])]); }
    return r;
  }), p);
}
/**
 * Nur den Ausschnitt x, y, w, h zeichnen. Die Formen werden wirklich gekürzt (kein clipPath), damit das Blatt am Handy nicht verkleinert wird.
 * Am Rand des Ausschnitts entsteht keine Kante.
 */
function ausschnitt(s: S, x: number, y: number, w: number, h: number): (g: () => void) => void {
  const R = [x, y, x + w, y + h], drin = (a: number, b: number) => a >= R[0] && a <= R[2] && b >= R[1] && b <= R[3];
  const setze = (e: Element, p: P, q: P) => { [['x1', p[0]], ['y1', p[1]], ['x2', q[0]], ['y2', q[1]]].forEach(([n, v]) => e.setAttribute(String(n), Number(v).toFixed(1))); };
  return (zeichne) => {
    const vorher = new Set(Array.from(s.children));
    zeichne();
    const z = (e: Element, n: string) => Number(e.getAttribute(n));
    for (const e of Array.from(s.children).filter((n) => !vorher.has(n))) {
      if (e.tagName === 'line') {
        const k = kuerze([z(e, 'x1'), z(e, 'y1')], [z(e, 'x2'), z(e, 'y2')], R);
        if (k) setze(e, ...k); else e.remove();
      } else if (e.tagName === 'polygon') {
        const p = e.getAttribute('points')!.split(' ').map((q) => q.split(',').map(Number) as P);
        if (p.every(([a, b]) => drin(a, b))) continue;
        const f = kuerzeFlaeche(p, R);
        if (f.length > 2) s.insertBefore(el('polygon', { points: f.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: e.getAttribute('fill')!, stroke: 'none' }), e);
        p.forEach((q, i) => {
          const k = kuerze(q, p[(i + 1) % p.length], R);
          if (k && Math.hypot(k[1][0] - k[0][0], k[1][1] - k[0][1]) > 2) { const l = el('line', { stroke: C.INK, 'stroke-width': e.getAttribute('stroke-width')!, 'stroke-linecap': 'square' }); setze(l, ...k); s.insertBefore(l, e); }
        });
        e.remove();
      } else {
        const m = e.tagName === 'circle' ? [z(e, 'cx'), z(e, 'cy')] : (e.getAttribute('d') ?? '').match(/-?[\d.]+/g)?.slice(0, 2).map(Number);
        if (m && !drin(m[0], m[1])) e.remove();
      }
    }
  };
}

// ================================================================= Schnitt A-A (gestreckt)

/** Exzentrizität der Exzenterwelle in mm. */
export const E_MM = 8;

/** Ganzer Schnitt A-A in mm. Achse oben y = 0 (Schwingwelle), Achse unten y = a (Exzenterwelle, wirklicher Achsabstand). */
function zeichneAA(f: Feld, a: number) {
  const s = f.s, dicht = Math.max(4, f.k * 1.35), weit = Math.max(8, f.k * 2.9);
  const h1 = schraffur(s, 'g1', 45, weit), h2 = schraffur(s, 'g2', -45, weit), h3 = schraffur(s, 'g3', 45, weit * 0.8), hR = schraffur(s, 'gr', 45, weit * 1.1);
  const hL = schraffur(s, 'gl', -45, dicht), hM = schraffur(s, 'gm', 45, dicht), hN = schraffur(s, 'gn', -45, weit * 0.7), hK = schraffur(s, 'gk', 45, weit * 0.7), hF = schraffur(s, 'gf', 90, 3.4);
  const ub = a + 54; // Unterkante

  // Innenraum: Kanten hinter der Schnittebene an der Trennfläche und an den Naben
  f.poly([[10, -42], [70, -42], [70, a + 40], [10, a + 40]], '#fff');

  // 1 Gehäuse (oben und unten von der Durchgangsbohrung getrennt)
  const nut: P[] = [[10.5, 13.2], [9.2, 13.2], [8.4, 18.5], [3.6, 18.5], [2.8, 13.2], [0, 13.2]];
  f.poly(([[0, 52], [70, 52], [70, 42], [10, 42], [10, 33], [29, 33], [29, 26], [14, 26], [14, 20], [10.5, 20], ...nut] as P[]).map(([x, r]) => [x, -r]), h1);
  f.poly([[0, ub], [70, ub], [70, a + 40], [10, a + 40], [10, 33], [29, 33], [29, 26], [14, 26], [14, 20], [10.5, 20], ...nut], h1);
  // 19 Filzring an der Schwingwelle
  f.beide(0, [[2.8, 12.5], [3.6, 18.5], [8.4, 18.5], [9.2, 12.5]], hF);
  // Kanten der offenen Bohrung an der Aussenfläche
  for (const v of [-1, 1]) f.linie(0, v * 12.5, 0, v * 13.2);

  // 2 Gehäusedeckel: aussen herum, innen zwei Lagersitze
  f.poly([[70, -52], [80, -52], [80, -34], [97, -34], [97, a - 48], [119, a - 48], [119, a - 36], [100, a - 36], [100, a - 37.5], [97.5, a - 37.5], [97.5, a - 36], [96, a - 36], [96, a - 33], [90, a - 33], [90, a - 40], [70, a - 40],
    [70, 26], [87, 26], [87, 21], [90, 21], [90, -21], [87, -21], [87, -26], [70, -26]], h2);
  f.poly([[70, a + 40], [90, a + 40], [90, a + 33], [96, a + 33], [96, a + 36], [97.5, a + 36], [97.5, a + 37.5], [100, a + 37.5], [100, a + 36], [119, a + 36], [119, a + 48], [82, a + 48], [80, ub], [70, ub]], h2);
  // Bohrungskanten im Deckel hinter der Schnittebene
  for (const [x, r] of [[90, 40], [96, 36]]) f.linie(x, a - r, x, a + r);

  // 3 Lagerdeckel mit Zentrieransatz, 20 Filzring
  f.beide(a, [[117, 36], [119, 36], [119, 48], [131, 48], [131, 18.2], [129.4, 18.2], [128.6, 23.5], [124.4, 23.5], [123.6, 18.2], [121.5, 18.2], [121.5, 28], [117, 28]], h3);
  f.beide(a, [[123.6, 17.5], [124.4, 23.5], [128.6, 23.5], [129.4, 17.5]], hF);

  // Lager und Sicherungsringe
  rollenlager(f, 0, 14, 15, 25, 52, hL, 'r');
  rollenlager(f, 0, 72, 15, 25, 52, hM, 'l');
  rollenlager(f, a, 72, 18, 40, 80, hM);
  kugellager(f, a, 100, 17, 35, 72, hM);
  f.beide(a, [[97.5, 31.5], [97.5, 37.5], [100, 37.5], [100, 31.5]], '#333', 1);

  // 6 Schwinghebel (Nabe) auf 8 Schwingwelle, 9 Siebarm links aussen. 18 Passfedern oben: Die Schnittebene knickt in der Wellenmitte.
  const naben: P[][] = [[[29, 12.5], [29, 15.8], [34, 22], [67, 22], [72, 15.8], [72, 12.5]], [[-42, 12.5], [-42, 22], [-6, 22], [-6, 12.5]]];
  for (const n of naben) {
    f.poly(n.map(([x, r]) => [x, r]), hN);
    f.poly(n.map(([x, r]) => [x, -(r === 12.5 ? 15.8 : r)]), hN);
  }
  welle(f, 0, -45, [[-43.5, 11], [87, 12.5], [88.5, 11]]);
  for (const [x1, x2] of [[29, 72], [-42, -6]]) for (const x of [x1, x2]) f.linie(x, -12.5, x, -15.8);
  passfeder(f, 0, -1, 12.5, 34.5, 32, 22, 50); passfeder(f, 0, -1, 12.5, -40, 32, 22, -24);

  // 5 Koppel (Auge) mit 15 Nadellager auf dem Exzenterzapfen
  const p = a + E_MM;
  f.beide(p, [[42, 18.5], [42, 25], [62, 25], [62, 18.5]], hK);
  for (const x of [42, 62]) for (const v of [-1, 1]) f.linie(x, p + v * 12.5, x, p + v * 18.5);
  nadellager(f, p, 43.5, 17, 25, 37, hL);

  // 4 Exzenterwelle: Zapfen (Achse um e versetzt), Bund, Lagersitze, Sitz der Riemenscheibe
  welle(f, p, 36, [[37.5, 11], [66, 12.5]]);
  welle(f, a, 66, [[72, 24], [100, 20], [117, 17.5], [118.6, 16.5], [133, 17.5], [168.5, 15], [170, 13.5]]);
  f.beide(a, [[117, 16.5], [117, 22.5], [118.5, 22.5], [118.5, 16.5]], '#333', 1);

  // 10 Riemenscheibe mit 24 Keilriemen
  const nabe = (r0: number): P[] => [[134, r0], [134, 24], [144, 24], [144, 34], [138, 34], [138, 50], [141.5, 50], [143.2, 39], [152.8, 39], [154.5, 50], [158, 50], [158, 34], [152, 34], [152, 24], [170, 24], [170, r0]];
  f.poly(nabe(15).map(([x, r]) => [x, a - r]), hR); f.poly(nabe(18.3).map(([x, r]) => [x, a + r]), hR);
  // Riemenscheibe hinter der Schnittebene: Kanten von Kranz und Rille
  for (const v of [-1, 1]) {
    f.poly([[141.5, a + v * 50], [142.9, a + v * 41], [153.1, a + v * 41], [154.5, a + v * 50]], schraffur(s, `gb${v}`, 45, 4), 1.4);
  }
  // 18 Passfeder unten: Dort läuft die Schnittebene senkrecht nach unten weiter
  for (const x of [134, 170]) f.linie(x, a + 15, x, a + 18.3);
  passfeder(f, a, 1, 15, 136, 32, 24, 163);

  // 23 Zylinderschraube im Lagerdeckel (Kopf versenkt)
  const y = a + 42;
  f.poly([[101, y - 2.5], [122, y - 2.5], [122, y + 2.5], [101, y + 2.5], [99.4, y]]);
  f.poly([[119, y - 3.3], [125, y - 3.3], [125, y + 3.3], [119, y + 3.3]]);
  f.poly([[125, y - 5.4], [131, y - 5.4], [131, y + 5.4], [125, y + 5.4]]);
  f.poly([[105, y - 3], [125, y - 3], [125, y + 3], [105, y + 3]]);
  f.linie(105, y - 2.4, 125, y - 2.4, 1); f.linie(105, y + 2.4, 125, y + 2.4, 1);
  f.poly([[125, y - 5], [131, y - 5], [131, y + 5], [125, y + 5]]);
  f.mitte(97, y, 134, y);

  f.mitte(-49, 0, 94, 0); f.mitte(64, a, 176, a); f.mitte(32, p, 70, p); f.mitte(148, a - 54, 148, a - 26); f.mitte(148, a + 26, 148, a + 54);
}

export type APos = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 9 | 10 | 11 | 12 | 13 | 15 | 16 | 17 | 18 | 19 | 20 | 23;
/** Ort der Nummer [px] und Punkt auf dem Teil [mm, mm ab Achse oben], abhängig vom Achsabstand a. */
const APOS: Record<APos, (a: number) => [number, number, number, number]> = {
  1: (a) => [22, 350, 5, a - 26], 2: () => [450, 72, 77, -46], 3: (a) => [520, 200, 125, a - 40], 4: () => [330, 0, 69, 21], 5: () => [220, 0, 46, 30],
  6: () => [262, 26, 41, -18.5], 8: () => [22, 270, -10, 5], 9: () => [30, 90, -36, -19], 10: (a) => [622, 250, 155, a - 38], 11: () => [376, 0, 81, 38],
  12: () => [318, 26, 79, -24], 13: () => [452, 0, 110, 34], 15: (a) => [22, 460, 46, a + E_MM - 17], 16: () => [414, 0, 98.7, 35], 17: () => [492, 0, 117.8, 21],
  18: () => [205, 26, 38, -12], 19: () => [115, 26, 6, -17], 20: () => [565, 0, 126.5, 21], 23: () => [529, 0, 128, 42],
};
export const A_POS = Object.keys(APOS).map(Number) as APos[];

/** Schnitt A-A gestreckt gezeichnet. nummern: Positionsnummern, achse: Mass zwischen den Achsen (Text), umfaerben für Fragen: mit Buchstaben statt Nummern. */
export function schnittAA(o: { a?: number; nummern?: APos[]; achse?: string; buchstaben?: boolean } = {}): S {
  const a = o.a ?? 80, u = 188 + (a + 54) * 2.6 + 62, s = blatt(u + 22, 'Schwinggetriebe, Schnitt A-A gestreckt gezeichnet');
  const f = new Feld(s, 160, 188, 2.6);
  zeichneAA(f, a);
  txt(s, 490, 34, 'A-A gestreckt gezeichnet', { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  if (o.achse) {
    line(s, f.X(94), f.Y(0), 628, f.Y(0)); line(s, f.X(176), f.Y(a), 628, f.Y(a));
    massV(s, f.Y(0), f.Y(a), 622, o.achse, 620);
  }
  (o.nummern ?? []).forEach((n, i) => {
    const [x, y, zx, zy] = APOS[n](a);
    // y = 0: Nummer unter der Zeichnung, der Punkt zählt ab der unteren Achse
    pos(s, x, y || u, o.buchstaben ? 'ABCDEFGH'[i] : String(n), f.X(zx), f.Y(y ? zy : a + zy), o.buchstaben ? ORANGE : C.L);
  });
  if (o.achse) s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < 18) t.setAttribute('font-size', '18'); });
  return s;
}

/** Ausschnitt: Lagerung der Exzenterwelle, nur über der Achse. kraft: axiale Kraft auf die Welle. */
export function lagerungExzenter(o: { kraft?: 'l' | 'r'; nummern?: APos[]; weg?: boolean; ringe?: string } = {}): S {
  const s = blatt(378, 'Lagerung der Exzenterwelle, Ausschnitt aus dem Schnitt A-A');
  const a = 80, k = 5.9, f = new Feld(s, -330, 345 - a * k, k);
  ausschnitt(s, f.X(66) - 1, f.Y(a - 50), k * 67 + 2, k * 50)(() => zeichneAA(f, a));
  s.append(el('rect', { x: 20, y: f.Y(a) - 2.5, width: 600, height: 10, fill: '#fff' })); f.mitte(62, a, 138, a);
  const ORT: Partial<Record<APos, [number, number, number, number]>> = {
    2: [140, 22, 76, a - 45], 3: [560, 60, 128, a - 40], 4: [30, 300, 69, a - 8], 11: [30, 120, 76, a - 37.5], 13: [370, 22, 113, a - 34.5],
    16: [215, 22, 98.7, a - 35], 17: [600, 160, 117.8, a - 21.5], 20: [600, 215, 126.5, a - 21],
  };
  (o.nummern ?? []).forEach((n) => { const q = ORT[n]; if (q) pos(s, q[0], q[1], String(n), f.X(q[2]), f.Y(q[3])); });
  if (o.kraft) {
    const r = o.kraft === 'r', y = f.Y(a - 7);
    line(s, r ? 400 : 505, y, r ? 505 : 400, y, { stroke: C.F, 'stroke-width': 5, 'marker-end': ref(s, 'F') });
    txt(s, 435, y - 14, 'F_a', { 'font-size': 20, 'font-weight': 700, fill: C.F, 'text-anchor': 'middle' });
  }
  if (o.weg && o.kraft) {
    // Kraftweg im Festlager: Innenring, Kugel, Aussenring
    const r = o.kraft === 'r';
    const w: P[] = r ? [[101.5, a - 20], [108.5, a - 26.7], [115.5, a - 33.5], [122.5, a - 33.5]] : [[115.5, a - 20], [108.5, a - 26.7], [101.5, a - 33.5], [98.6, a - 34.5]];
    s.append(el('polyline', { points: f.pts(w), fill: 'none', stroke: C.F, 'stroke-width': 4.5, 'marker-end': ref(s, 'F') }));
  }
  return s;
}

/** Ausschnitt: Lagerung der Schwingwelle mit zwei Lagern NJ 205. */
export function lagerungSchwing(o: { kraft?: 'l' | 'r'; namen?: boolean; nummern?: APos[]; weg?: boolean } = {}): S {
  const s = blatt(440, 'Lagerung der Schwingwelle, Ausschnitt aus dem Schnitt A-A');
  const k = 5.4, f = new Feld(s, 72, 205, k);
  ausschnitt(s, f.X(-5.6), f.Y(-36), k * 102.8, k * 72)(() => zeichneAA(f, 80));
  if (o.namen !== false) {
    for (const [x, t] of [[21.5, 'A'], [79.5, 'B']] as [number, string][]) txt(s, f.X(x), 428, `Lager ${t}`, { 'font-size': 19, 'font-weight': 700, 'text-anchor': 'middle', fill: C.L });
  }
  const ORT: Partial<Record<APos, [number, number, number, number]>> = { 19: [28, 60, 6, -16], 6: [330, 28, 41, -19], 8: [40, 330, 2, 8], 18: [420, 28, 62, -12] };
  (o.nummern ?? []).forEach((n) => { const q = ORT[n]; if (q) pos(s, q[0], q[1], String(n), f.X(q[2]), f.Y(q[3])); });
  if (o.kraft) {
    const r = o.kraft === 'r', y = f.Y(5.5);
    line(s, r ? 200 : 310, y, r ? 310 : 200, y, { stroke: C.F, 'stroke-width': 5, 'marker-end': ref(s, 'F') });
    txt(s, r ? 330 : 178, y + 7, 'F_a', { 'font-size': 20, 'font-weight': 700, fill: C.F, 'text-anchor': 'middle' });
  }
  if (o.weg && o.kraft) {
    const w: P[] = o.kraft === 'r' ? [[70, -14.5], [73.5, -17], [79.5, -19.3], [86, -23], [89.5, -24]] : [[31, -14.5], [27.5, -17], [21.5, -19.3], [15, -23], [11.5, -24]];
    s.append(el('polyline', { points: f.pts(w), fill: 'none', stroke: C.F, 'stroke-width': 4.5, 'marker-end': ref(s, 'F') }));
  }
  return s;
}

// ================================================================= Vorderansicht mit Schnittverlauf

/** Länge Schwinghebel und Koppel in mm. */
export const L_HEBEL = 60, L_KOPPEL = 64;
/** Gelenkpunkt J: Abstand L_HEBEL von S (0|0), L_KOPPEL vom Zapfen P. Linke der zwei Lösungen. */
export function gelenk(px: number, py: number, lh = L_HEBEL, lk = L_KOPPEL): P {
  const d = Math.hypot(px, py), m = (lh * lh - lk * lk + d * d) / (2 * d), h = Math.sqrt(lh * lh - m * m);
  return [(m * px - h * py) / d, (m * py + h * px) / d];
}

/** Verbindung zweier Augen durch die äusseren Tangenten. */
function stange(f: Feld, p: P, r: number, q: P, r2: number) {
  const w = Math.atan2(q[1] - p[1], q[0] - p[0]), b = Math.acos((r - r2) / Math.hypot(q[0] - p[0], q[1] - p[1]));
  const pt = (c: P, rr: number, z: number) => `${f.X(c[0] + rr * Math.cos(z)).toFixed(1)},${f.Y(c[1] + rr * Math.sin(z)).toFixed(1)}`;
  pfad(f.s, `M${pt(p, r, w + b)} A${r * f.k},${r * f.k} 0 1 1 ${pt(p, r, w - b)} L${pt(q, r2, w - b)} A${r2 * f.k},${r2 * f.k} 0 0 1 ${pt(q, r2, w + b)} Z`);
}

export type VPos = 1 | 4 | 5 | 6 | 7 | 8;
/**
 * Vorderansicht ohne Deckel und Riemenscheibe. bx, hy: Lage der Exzenterwelle ab der Schwingwelle in mm.
 * schnitt: Schnittlinie A-A; punkte: nummerierte Stellen auf und neben der Schnittlinie; masse: Texte für waagrecht, senkrecht, schräg.
 */
export function vorderansicht(o: { bx?: number; hy?: number; schnitt?: boolean; nummern?: VPos[]; masse?: { b?: string; h?: string; a?: string }; punkte?: boolean; bb?: boolean } = {}): S {
  const bx = o.bx ?? 48, hy = o.hy ?? 64, k = 2.45;
  const xl = -52, xr = bx + 58, yo = -52, yu = hy + 54;
  const f = new Feld(blatt((yu - yo) * k + (o.schnitt && o.masse ? 182 : 150), 'Schwinggetriebe, Vorderansicht ohne Deckel und Riemenscheibe'), 320 - ((xl + xr) / 2) * k - (o.masse ? 22 : 0), 62 - yo * k, k);
  const { s, X, Y } = f;
  const rr = (x: number, y: number, w: number, h: number, r: number) => s.append(el('rect', { x: X(x), y: Y(y), width: w * k, height: h * k, rx: r * k, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  // 1 Gehäuse: Fuss, Trennfläche, Innenraum mit Augen für Schrauben und Stifte
  rr(xl - 10, yu - 10, xr - xl + 20, 10, 1.5);
  rr(xl, yo, xr - xl, yu - yo, 9);
  // Innenraum als ein Zug: in den vier Ecken Augen für Gewindelöcher und Kegelstifte
  {
    const x1 = xl + 10, x2 = xr - 10, y1 = yo + 10, y2 = yu - 14, q = 4;
    const ecke = (x: number, y: number, ex: number, ey: number) => `L${X(x)},${Y(y)} Q${X(x + ex)},${Y(y + ey)} `;
    const zug = (x: number, y: number) => `${X(x)},${Y(y)} `;
    const oben = 10, unten = 5, br = 21, sm = 10;
    pfad(s, `M${zug(x1 + br, y1)}L${zug(x2 - sm, y1)}${ecke(x2 - sm, y1 + oben - q, 0, q)}${zug(x2 - sm + q, y1 + oben)}L${zug(x2, y1 + oben)}L${zug(x2, y2 - unten)}L${zug(x2 - br + q, y2 - unten)}Q${zug(x2 - br, y2 - unten)}${zug(x2 - br, y2 - unten + q)}L${zug(x2 - br, y2)}L${zug(x1 + sm, y2)}L${zug(x1 + sm, y2 - unten + q)}Q${zug(x1 + sm, y2 - unten)}${zug(x1 + sm - q, y2 - unten)}L${zug(x1, y2 - unten)}L${zug(x1, y1 + oben)}L${zug(x1 + br - q, y1 + oben)}Q${zug(x1 + br, y1 + oben)}${zug(x1 + br, y1 + oben - q)}Z`, '#fff');
  }
  for (const [gx, gy] of [[xl + 10, yo + 10], [xr - 10, yo + 10], [xl + 10, yu - 9.5], [xr - 10, yu - 9.5]]) {
    // Gewindeloch M6: Kern breit, Nenn-⌀ als schmaler Dreiviertelkreis
    kreis(s, X(gx), Y(gy), 2.5 * k, '#fff', 1.6);
    const r = 3.4 * k; s.append(el('path', { d: `M${X(gx) + r},${Y(gy)} A${r},${r} 0 1 1 ${X(gx)},${Y(gy) - r}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  }
  for (const [gx, gy] of [[xl + 23, yo + 10], [xr - 23, yu - 9.5]]) kreis(s, X(gx), Y(gy), 3 * k, '#fff', 1.6);
  // Mittellinien der Gewinde- und Stiftlöcher
  for (const [gx, gy] of [[xl + 10, yo + 10], [xr - 10, yo + 10], [xl + 10, yu - 9.5], [xr - 10, yu - 9.5], [xl + 23, yo + 10], [xr - 23, yu - 9.5]]) {
    line(s, X(gx - 5), Y(gy), X(gx + 5), Y(gy), { 'stroke-width': 1 }); line(s, X(gx), Y(gy - 5), X(gx), Y(gy + 5), { 'stroke-width': 1 });
  }
  // Nabe im Gehäuse hinter dem Schwinghebel
  kreis(s, X(0), Y(0), 33 * k); kreis(s, X(0), Y(0), 26 * k);
  // 5 Koppel, 6 Schwinghebel, 7 Gelenkbolzen, 8 Schwingwelle, 4 Exzenterwelle (von hinten nach vorn)
  const p: P = [bx, hy + E_MM], j = gelenk(...p);
  stange(f, j, 18, p, 25);
  stange(f, [0, 0], 22, j, 20);
  kreis(s, X(j[0]), Y(j[1]), 10 * k);
  // Nabe mit Nabennut für die Passfeder (oben)
  kreis(s, X(0), Y(0), 22 * k); pfad(s, `M${X(-4)},${Y(-11)} L${X(-4)},${Y(-15.8)} L${X(4)},${Y(-15.8)} L${X(4)},${Y(-11)}`); kreis(s, X(0), Y(0), 12.5 * k); kreis(s, X(0), Y(0), 11 * k, '#fff', 1.2);
  for (const r of [24, 20, 17.5, 15]) kreis(s, X(bx), Y(hy), r * k);
  // Mittellinien
  if (!o.schnitt) { f.mitte(0, -38, 0, 26); f.mitte(bx, hy - 29, bx, hy + 38); }
  f.mitte(-38, 0, o.masse?.h ? xr - 2 : 38, 0); f.mitte(bx - 29, hy, bx + (o.masse?.h ? 56 : 29), hy); f.mitte(j[0] - 23, j[1], j[0] + 23, j[1]); f.mitte(j[0], j[1] - 23, j[0], j[1] + 23);
  // Schnittlinie A-A: Enden und Knicke breit
  if (o.schnitt) {
    const w: P[] = [[0, yo - 12], [0, 0], [bx, hy], [bx, yu + (o.masse ? 27 : 14)]];
    for (let i = 0; i < 3; i++) f.mitte(...w[i], ...w[i + 1]);
    const breit = (q: P, z: P, l: number) => { const n = Math.hypot(z[0] - q[0], z[1] - q[1]); line(s, X(q[0]), Y(q[1]), X(q[0] + ((z[0] - q[0]) / n) * l), Y(q[1] + ((z[1] - q[1]) / n) * l), { 'stroke-width': 3.4 }); };
    breit(w[0], w[1], 8); breit(w[1], w[0], 6); breit(w[1], w[2], 6); breit(w[2], w[1], 6); breit(w[2], w[3], 6); breit(w[3], w[2], 8);
    for (const [q, dy] of [[w[0], -8], [w[3], 22]] as [P, number][]) {
      line(s, X(q[0]) - 44, Y(q[1]) , X(q[0]) - 2, Y(q[1]), { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
      txt(s, X(q[0]) - 24, Y(q[1]) + dy, 'A', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
    }
  }
  if (o.masse?.b) massH(s, X(0), X(bx), Y(yu) + 34, o.masse.b, Y(28), Y(hy + 40));
  if (o.masse?.h) massV(s, Y(0), Y(hy), X(xr) + 42, o.masse.h, X(xr - 2));
  if (o.masse?.a) {
    // schräges Mass, parallel zur Verbindung der Achsen, nach rechts oben versetzt
    const a = Math.hypot(bx, hy), n: P = [(hy / a) * 30, (-bx / a) * 30];
    line(s, X(0), Y(0), X(n[0] * 1.1), Y(n[1] * 1.1), { stroke: C.L }); line(s, X(bx), Y(hy), X(bx + n[0] * 1.1), Y(hy + n[1] * 1.1), { stroke: C.L });
    line(s, X(n[0]), Y(n[1]), X(bx + n[0]), Y(hy + n[1]), { stroke: C.L, 'stroke-width': 2, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    const mx = X(bx / 2 + n[0] * 1.35), my = Y(hy / 2 + n[1] * 1.35), g = (Math.atan2(hy, bx) * 180) / Math.PI, tb = o.masse.a.length * 9 + 4;
    s.append(el('rect', { x: mx - tb / 2, y: my - 16, width: tb, height: 19, fill: '#fff', transform: `rotate(${g} ${mx} ${my})` }));
    txt(s, mx, my, o.masse.a, { 'text-anchor': 'middle', fill: C.L, 'font-size': 18, 'font-weight': 700, transform: `rotate(${g} ${mx} ${my})` });
  }
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < 18) t.setAttribute('font-size', '18'); });
  const ORT: Record<VPos, [number, number, number, number]> = {
    1: [40, Y(40), xl + 5, 30], 4: [600, Y(hy + 8), bx + 22, hy + 4], 5: [600, Y(hy + 34), bx + 14, hy + 29], 6: [40, Y(20), j[0] * 0.5 - 8, j[1] * 0.5],
    7: [40, Y(j[1] + 8), j[0] - 5, j[1] + 3], 8: [600, Y(-26), 6, -6],
  };
  (o.nummern ?? []).forEach((n) => { const q = ORT[n]; pos(s, q[0], q[1], String(n), X(q[2]), Y(q[3])); });
  if (o.punkte) {
    const pk: [P, string, number, number][] = [[[0, -29.5], 'P', 26, 0], [[0, 0], 'Q', -30, -14], [[bx / 2, hy / 2], 'R', 26, -8], [[bx, hy + 31], 'T', 26, 4], [j, 'U', -30, 0]];
    pk.forEach(([q, t, dx, dy]) => {
      s.append(el('circle', { cx: X(q[0]), cy: Y(q[1]), r: 5.5, fill: ORANGE }));
      s.append(el('circle', { cx: X(q[0]) + dx, cy: Y(q[1]) + dy, r: 14, fill: '#fff', stroke: ORANGE, 'stroke-width': 2 }));
      txt(s, X(q[0]) + dx, Y(q[1]) + dy + 6.5, t, { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle', fill: ORANGE });
    });
  }
  return s;
}

// ================================================================= Schnitt B-B: Koppel mit zwei Nadellagern

/** Schnitt B-B durch die Koppel: links Gelenk mit NA 4904 und Gabel des Schwinghebels, rechts Exzenterzapfen mit RNA 4904. */
export function schnittBB(o: { stellen?: boolean; masse?: { d?: string; F?: string }; nummern?: boolean } = {}): S {
  const s = blatt(400, 'Schnitt B-B durch die Koppel');
  const k = 4.6, f = new Feld(s, 184, 92, k);
  const hH = schraffur(s, 'bh', 45, 14), hK = schraffur(s, 'bk', -45, 12), hL = schraffur(s, 'bl', 45, 6);
  // Hilfe: Rotationsteil mit senkrechter Achse, Punkte [Abstand, y]
  const beide = (cx: number, p: P[], fill = '#fff', sw: number = K) => { f.poly(p.map(([r, y]) => [cx - r, y]), fill, sw); f.poly(p.map(([r, y]) => [cx + r, y]), fill, sw); };
  const L = L_KOPPEL;
  // 6 Gabel: zwei Wangen
  for (const [y1, y2] of [[0, 12], [33, 45]]) { f.poly([[-20, y1], [20, y1], [20, y2], [-20, y2]]); beide(0, [[10, y1], [20, y1], [20, y2], [10, y2]], hH); }
  // 5 Koppel: zwei Augen und Steg
  f.poly([[-24, 12.5], [-18.5, 12.5], [-18.5, 32.5], [-24, 32.5]], hK);
  f.poly([[18.5, 12.5], [23, 12.5], [23, 13.5], [26, 16.5], [L - 28, 16.5], [L - 25, 13.5], [L - 25, 12.5], [L - 18.5, 12.5], [L - 18.5, 32.5], [L - 25, 32.5], [L - 25, 31.5], [L - 28, 28.5], [26, 28.5], [23, 31.5], [23, 32.5], [18.5, 32.5]], hK);
  f.poly([[L + 18.5, 12.5], [L + 25, 12.5], [L + 25, 32.5], [L + 18.5, 32.5]], hK);
  // Bohrungskanten der Augen
  for (const y of [12.5, 32.5]) { f.linie(-18.5, y, 18.5, y); f.linie(L - 18.5, y, L + 18.5, y); }
  // 14 und 15 Nadellager
  const lager = (cx: number, innen: boolean) => {
    const y1 = 14, y2 = 31;
    beide(cx, [[12.5, y1], [18.5, y1], [18.5, y2], [12.5, y2]]);
    beide(cx, [[18.5, y1], [18.5, y2], [14, y2], [14, y2 - 2], [15.2, y2 - 2], [15.2, y1 + 2], [14, y1 + 2], [14, y1]], hL);
    beide(cx, [[12.5, y1 + 2], [15.2, y1 + 2], [15.2, y2 - 2], [12.5, y2 - 2]]);
    if (innen) beide(cx, [[10, y1], [12.5, y1], [12.5, y2], [10, y2]], hL);
  };
  lager(0, true); lager(L, false);
  // 7 Gelenkbolzen, 4 Exzenterwelle (Zapfen und Bund)
  const stift = (cx: number, r: number, y1: number, y2: number) => { f.poly([[cx - r, y1 + 1.5], [cx - r + 1.5, y1], [cx + r - 1.5, y1], [cx + r, y1 + 1.5], [cx + r, y2], [cx - r, y2]]); f.linie(cx - r, y1 + 1.5, cx + r, y1 + 1.5); };
  stift(0, 10, -1.5, 46.5); f.linie(-10, 45, 10, 45);
  stift(L, 12.5, 6.5, 36.5);
  f.poly([[L - 32, 36.5], [L + 16, 36.5], [L + 16, 42.5], [L - 32, 42.5]]);
  f.poly([[L - 28, 42.5], [L + 12, 42.5], [L + 12, 52], [L - 28, 52]]);
  s.append(el('rect', { x: f.X(L - 29), y: f.Y(50), width: 42 * k, height: 3 * k, fill: '#fff' }));
  s.append(el('path', { d: `M${f.X(L - 28)},${f.Y(50)} q${10 * k},8 ${20 * k},0 t${20 * k},0`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  // Kegelstift in der unteren Wange (im Bolzen verdeckt)
  f.poly([[-20, 36.4], [-10, 36.5], [-10, 41.5], [-20, 41.6]]); f.poly([[10, 36.7], [20, 36.8], [20, 41.2], [10, 41.3]]);
  f.verdeckt(-10, 36.5, 10, 36.7); f.verdeckt(-10, 41.5, 10, 41.3); f.mitte(-24, 39, 24, 39);
  f.mitte(0, -6, 0, 51); f.mitte(L, 2, L, 41); f.mitte(L - 8, 34, L - 8, 53);
  txt(s, 372, 34, 'B-B', { 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
  if (o.stellen) { pos(s, 40, 195, 'A', f.X(-16.6), f.Y(22), ORANGE); pos(s, 604, 60, 'B', f.X(L + 16.8), f.Y(22), ORANGE); }
  if (o.masse?.d) massH(s, f.X(-10), f.X(10), 42, o.masse.d, f.Y(0));
  if (o.masse?.F) massH(s, f.X(L - 12.5), f.X(L + 12.5), 72, o.masse.F, f.Y(8));
  if (o.nummern) {
    pos(s, 40, 330, '6', f.X(-17), f.Y(43)); pos(s, 300, 330, '5', f.X(31), f.Y(25)); pos(s, 130, 24, '7', f.X(-4), f.Y(5));
    pos(s, 40, 195, '14', f.X(-16.6), f.Y(22)); pos(s, 604, 60, '15', f.X(L + 16.8), f.Y(22)); pos(s, 612, 320, '4', f.X(L + 12), f.Y(39.5));
  }
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < 18) t.setAttribute('font-size', '18'); });
  return s;
}

// ================================================================= Bewegung: Riemen, Exzenter, Koppel, Schwinghebel

/** Getriebeschema. e gross gezeichnet. stufe: 1 nur Teile, 2 mit Exzenterkreis und Endlagen. */
export function schema(o: { n1?: string; d1?: string; d2?: string; e?: string; endlagen?: boolean; hub?: string } = {}): S {
  const s = blatt(400, 'Schwinggetriebe: Bewegung schematisch');
  const M: P = [78, 250], E: P = [262, 250], SW: P = [520, 96], e = 26;
  const lk = 215, lh = 170;
  // Gelenk rechts von der Exzenterwelle, unter der Schwingwelle
  const J = (px: number, py: number): P => {
    const dx = px - SW[0], dy = py - SW[1], d = Math.hypot(dx, dy), m = (lh * lh - lk * lk + d * d) / (2 * d), h = Math.sqrt(lh * lh - m * m);
    return [SW[0] + (m * dx + h * dy) / d, SW[1] + (m * dy - h * dx) / d];
  };
  // Riementrieb
  const r1 = 30, r2 = 66;
  const w = Math.asin((r2 - r1) / (E[0] - M[0]));
  for (const v of [-1, 1]) line(s, M[0] - r1 * Math.sin(w), M[1] + v * r1 * Math.cos(w), E[0] - r2 * Math.sin(w), E[1] + v * r2 * Math.cos(w), { 'stroke-width': 4 });
  kreis(s, M[0], M[1], r1); kreis(s, E[0], E[1], r2);
  kreis(s, M[0], M[1], 5, C.INK); mitte(s, M[0] - 40, M[1], M[0] + 40, M[1]); mitte(s, M[0], M[1] - 40, M[0], M[1] + 40);
  mitte(s, E[0], E[1] - 78, E[0], E[1] + 78);
  // Exzenterkreis
  s.append(el('circle', { cx: E[0], cy: E[1], r: e, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': '6 4' }));
  const stab = (p: P, q: P, farbe: string, b: number, art?: string) => line(s, p[0], p[1], q[0], q[1], { stroke: farbe, 'stroke-width': b, 'stroke-linecap': 'round', ...(art ? { 'stroke-dasharray': art } : {}) });
  // Endlagen: Zapfen, Wellenmitte und Gelenk liegen auf einer Geraden, Abstand lk ± e
  const lage = (l: number): P => {
    const dx = E[0] - SW[0], dy = E[1] - SW[1], d = Math.hypot(dx, dy), m = (lh * lh - l * l + d * d) / (2 * d), h = Math.sqrt(lh * lh - m * m);
    return [SW[0] + (m * dx + h * dy) / d, SW[1] + (m * dy - h * dx) / d];
  };
  if (o.endlagen) {
    for (const l of [lk - e, lk + e]) { const q = lage(l); stab(E, q, C.GRAU, 1.2, '10 3 2 3 2 3'); stab(SW, q, C.GRAU, 5, '10 7'); kreis(s, q[0], q[1], 7, '#fff', 1.4); }
  }
  const p: P = [E[0] + e * Math.cos(-1.1), E[1] + e * Math.sin(-1.1)], j = J(...p);
  stab(p, j, C.INK, 9); stab(p, j, '#cfe0f2', 5);
  stab(SW, j, C.INK, 11); stab(SW, j, '#dfe7ef', 7);
  kreis(s, p[0], p[1], 8); kreis(s, j[0], j[1], 8); kreis(s, SW[0], SW[1], 14); kreis(s, SW[0], SW[1], 5, C.INK); kreis(s, E[0], E[1], 4, C.INK);
  // Siebarm nach oben
  stab([SW[0], SW[1] - 14], [SW[0], SW[1] - 52], C.INK, 9);
  const t = (x: number, y: number, z: string, a = 'middle', f: string = C.INK) => txt(s, x, y, z, { 'font-size': 18, 'text-anchor': a, fill: f });
  t(M[0], 206, 'Motor'); t(E[0], 170, 'Riemenscheibe'); t(SW[0] + 24, SW[1] - 8, 'Schwing-', 'start'); t(SW[0] + 24, SW[1] + 13, 'welle', 'start');
  t(SW[0] - 14, SW[1] - 38, 'Siebarm', 'end'); t(400, 222, 'Koppel'); t(j[0] + 48, 178, 'Hebel', 'start');
  if (o.d1) t(M[0], 312, o.d1, 'middle', C.L);
  if (o.n1) t(M[0], 338, o.n1, 'middle', C.V);
  if (o.d2) t(E[0], 346, o.d2, 'middle', C.L);
  if (o.e) t(E[0], 372, o.e, 'middle', C.L);
  if (o.hub) { const q1 = lage(lk - e), q2 = lage(lk + e); massH(s, q1[0], q2[0], 348, o.hub, q1[1] + 10, q2[1] + 10); }
  s.querySelectorAll('text').forEach((x) => { if (Number(x.getAttribute('font-size')) < 18) x.setAttribute('font-size', '18'); });
  return s;
}

// ================================================================= Stückliste und Schriftfeld

/** Stückliste, von unten nach oben gezählt, Kopf unten. fehlt: Position, deren Feld leer bleibt. feld: drei Kästchen im Schriftfeld. */
export function stueckliste(z: Zeile[], o: { kopf?: string; kreuz?: 0 | 1 | 2; rahmen?: number[]; y0?: number; s?: S } = {}): S {
  const zh = 31, y0 = o.y0 ?? 14, n = z.length;
  const s = o.s ?? blatt(y0 + (n + 1) * zh + (o.kopf ? 118 : 16), 'Stückliste');
  const sp = [14, 66, 128, 226, 626];
  const T = (x: number, y: number, t: string, a = 'start', g = 18) => txt(s, x, y, t, { 'font-size': g, 'text-anchor': a });
  [...z].sort((a, b) => b.pos - a.pos).forEach((r, i) => {
    const y = y0 + i * zh;
    line(s, sp[0], y, sp[4], y);
    T(40, y + 22, String(r.pos), 'middle'); T(97, y + 22, String(r.menge), 'middle'); T(234, y + 22, r.ben);
    if (r.sach) T(134, y + 22, r.sach);
    if (o.rahmen?.includes(r.pos)) s.append(el('rect', { x: sp[0] + 2, y: y + 2, width: sp[4] - sp[0] - 4, height: zh - 4, rx: 5, fill: 'none', stroke: ORANGE, 'stroke-width': 3 }));
  });
  const yk = y0 + n * zh, yu = yk + zh;
  for (const y of [yk, yu]) line(s, sp[0], y, sp[4], y, { 'stroke-width': K });
  T(40, yk + 22, 'Pos.', 'middle', 18); T(97, yk + 22, 'Menge', 'middle', 18); T(177, yk + 22, 'Sachnr.', 'middle', 18); T(426, yk + 22, 'Benennung/Merkmale', 'middle', 18);
  sp.forEach((x, i) => line(s, x, y0, x, yu, i === 0 || i === 4 ? { 'stroke-width': K } : {}));
  if (o.kopf) {
    const F = ['Ohne sep. Stückliste', 'Sep. Stückliste gleicher Nr.', 'Sep. Stückliste anderer Nr.'];
    F.forEach((t, i) => {
      const y = yu + i * 31;
      T(22, y + 22, t, 'start', 18); line(s, sp[0], y + 31, 310, y + 31);
      s.append(el('rect', { x: 262, y: y + 8, width: 36, height: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }));
      if (o.kreuz === i) { line(s, 262, y + 8, 298, y + 24, { 'stroke-width': K }); line(s, 262, y + 24, 298, y + 8, { 'stroke-width': K }); }
    });
    s.append(el('rect', { x: sp[0], y: yu, width: sp[4] - sp[0], height: 93, fill: 'none', stroke: C.INK, 'stroke-width': K }));
    line(s, 310, yu, 310, yu + 93, { 'stroke-width': K });
    const [ben, nr, bl] = o.kopf.split('|');
    T(320, yu + 26, ben, 'start', 20); T(320, yu + 56, `Zeichnungs-Nr. ${nr}`, 'start', 18); T(320, yu + 83, bl, 'start', 18);
  }
  return s;
}

// ================================================================= Kegelstift durch Gehäuse und Deckel

/** Trennfuge Gehäuse und Gehäusedeckel mit Kegelstift 6×30 und Zylinderschraube M6×20. text: Angabe wie auf der Zeichnung. */
export function stiftDetail(o: { text?: boolean; nummern?: boolean; masse?: boolean } = {}): S {
  const s = blatt(400, 'Gehäuse und Gehäusedeckel: Kegelstift und Zylinderschraube im Schnitt');
  const k = 8, f = new Feld(s, 190, 40, k);
  const h1 = schraffur(s, 'k1', 45, 13), h2 = schraffur(s, 'k2', -45, 13);
  // Deckel rechts (10 dick), Gehäuse links (Flansch 26 dick)
  const br = (x: number, y1: number, y2: number, v: number) => `C${f.X(x) + v},${y1 + (y2 - y1) / 3} ${f.X(x) - v},${y1 + (2 * (y2 - y1)) / 3} ${f.X(x)},${y2}`;
  pfad(s, `M${f.X(0)},${f.Y(2)} ${br(0, f.Y(2), f.Y(36), 10)} L${f.X(26)},${f.Y(36)} L${f.X(26)},${f.Y(2)} Z`, h1, 0);
  line(s, f.X(0), f.Y(2), f.X(26), f.Y(2), { 'stroke-width': K }); s.append(el('path', { d: `M${f.X(0)},${f.Y(2)} ${br(0, f.Y(2), f.Y(36), 10)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  pfad(s, `M${f.X(26)},${f.Y(2)} L${f.X(36)},${f.Y(2)} L${f.X(36)},${f.Y(36)} L${f.X(26)},${f.Y(36)} Z`, h2, 0);
  line(s, f.X(26), f.Y(2), f.X(36), f.Y(2), { 'stroke-width': K }); line(s, f.X(36), f.Y(2), f.X(36), f.Y(36), { 'stroke-width': K });
  s.append(el('path', { d: `M${f.X(0)},${f.Y(36)} q${9 * k},14 ${18 * k},0 t${18 * k},0`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  line(s, f.X(26), f.Y(2), f.X(26), f.Y(36), { 'stroke-width': K });
  // Kegelstift: kleines Ende im Gehäuse (⌀6), grosses Ende im Deckel (⌀6,6). Verjüngung zur Sichtbarkeit übertrieben.
  f.poly([[3, 8.2], [6, 7.9], [6, 14.1], [3, 13.8], [1.6, 11]]);
  f.poly([[6, 8], [35.6, 7.2], [36.6, 8], [36.6, 14], [35.6, 14.8], [6, 14]]);
  f.linie(35.6, 7.2, 35.6, 14.8);
  f.mitte(-3, 11, 41, 11);
  // Zylinderschraube: Durchgangsloch im Deckel, Gewinde im Gehäuse
  f.poly([[11, 23.5], [26, 23.5], [26, 28.5], [11, 28.5], [9.5, 26]]);
  f.poly([[26, 22.7], [36, 22.7], [36, 29.3], [26, 29.3]]);
  f.poly([[16, 23], [36, 23], [36, 29], [16, 29]]);
  // M6×20 hat Gewinde bis fast zum Kopf. Gewindeende im Grundloch: breite Volllinie vor dem Bohrungsende.
  f.linie(16, 23.5, 35.5, 23.5, 1); f.linie(16, 28.5, 35.5, 28.5, 1); f.linie(13, 23, 16, 23, 1); f.linie(13, 29, 16, 29, 1); f.linie(13, 23, 13, 29);
  f.poly([[36, 21], [42, 21], [42, 31], [36, 31]]);
  f.verdeckt(39, 23.5, 42, 23.5); f.verdeckt(39, 28.5, 42, 28.5); f.verdeckt(39, 23.5, 39, 28.5);
  f.mitte(7, 26, 46, 26);
  if (o.nummern !== false) { pos(s, 60, 120, '1', f.X(4), f.Y(18)); pos(s, 520, 60, '2', f.X(34), f.Y(4.5)); pos(s, 580, 220, '23', f.X(40.5), f.Y(24.5)); }
  pos(s, 580, 130, '22', f.X(33), f.Y(10));
  if (o.text !== false) {
    txt(s, 100, 364, 'Pos. 1 und Pos. 2 gebohrt ⌀6×30', { 'font-size': 19 });
    txt(s, 100, 389, 'und kegelig ausgerieben (2×)', { 'font-size': 19 });
    txt(s, 74, 364, '22', { 'font-size': 21, 'font-weight': 700, 'text-anchor': 'middle', fill: C.L });
  }
  return s;
}

// ================================================================= Laufrolle komplett: Explosionsdarstellung mit Stückliste

export const ROLLE: Zeile[] = [
  eigen(1, '420 101', 'Rollenachse'), eigen(2, '420 102', 'Laufrolle'), eigen(3, '420 103', 'Distanzhülse'), eigen(4, '420 104', 'Abdeckkappe'),
  norm(5, 'Rillenkugellager DIN 625-6004', 2, 200), norm(6, 'Si-Ring DIN 471-20×1,2', 1, 200), norm(7, 'Si-Ring DIN 472-42×1,75', 1, 200), norm(8, 'Scheibe ISO 7089-16-200 HV', 1, 200), norm(9, 'Sechskantmutter ISO 4032-M16-8', 1, 200),
];
export type RTeil = 'mutter' | 'scheibe' | 'achse' | 'lager' | 'huelse' | 'ringW' | 'rolle' | 'ringB' | 'kappe';
export const RTEIL: Record<RTeil, { pos: number; name: string; merk: string }> = {
  mutter: { pos: 9, name: 'Sechskantmutter', merk: 'Sechs Flächen und ein Gewindeloch, ganz links beim Gewinde der Achse.' },
  scheibe: { pos: 8, name: 'Scheibe', merk: 'Dünner, geschlossener Ring neben der Mutter.' },
  achse: { pos: 1, name: 'Rollenachse', merk: 'Langes, volles Teil mit Bund, Gewinde links und Nut rechts.' },
  lager: { pos: 5, name: 'Rillenkugellager', merk: 'Zwei Ringe mit Kugeln dazwischen. Es kommt zweimal vor.' },
  huelse: { pos: 3, name: 'Distanzhülse', merk: 'Glattes Rohr zwischen den zwei Lagern.' },
  ringW: { pos: 6, name: 'Sicherungsring für Wellen', merk: 'Offener, kleiner Ring. Die Augen stehen aussen ab, er sitzt auf der Achse.' },
  rolle: { pos: 2, name: 'Laufrolle', merk: 'Das grösste Teil. Aussen läuft der Riemen, innen sitzen die Lager.' },
  ringB: { pos: 7, name: 'Sicherungsring für Bohrungen', merk: 'Offener, grosser Ring. Die Augen stehen nach innen, er sitzt in der Laufrolle.' },
  kappe: { pos: 4, name: 'Abdeckkappe', merk: 'Geschlossener Deckel ganz rechts. Er hält den Staub ab.' },
};
export const RTEILE = Object.keys(RTEIL) as RTeil[];
/** Ort der Nummer und Punkt auf dem Teil. */
export const RORT: Record<RTeil, [number, number, number, number]> = {
  mutter: [36, 60, 40, 118], scheibe: [82, 218, 80, 146], achse: [150, 60, 158, 122], lager: [348, 218, 350, 152], huelse: [403, 60, 405, 116],
  ringW: [542, 60, 540, 110], rolle: [278, 24, 270, 95], ringB: [495, 218, 495, 161.5], kappe: [612, 60, 595, 110],
};

/** Explosionsdarstellung der Laufrolle. texte: Beschriftung je Teil (Nummer oder Buchstabe). liste: Stückliste darunter. */
export function laufrolle(o: { texte?: Partial<Record<RTeil, string>>; liste?: boolean; farbe?: string; rahmen?: number[]; hebe?: RTeil[] } = {}): S {
  const s = blatt(o.liste === false ? 250 : 566, 'Laufrolle komplett, Explosionsdarstellung');
  const cy = 132, q = 0.3;
  mitte(s, 10, cy, 632, cy);
  const ell = (x: number, r: number, fill = '#fff', sw: number = K) => s.append(el('ellipse', { cx: x, cy, rx: r * q, ry: r, fill, stroke: C.INK, 'stroke-width': sw }));
  /** Zylinder mit sichtbarer rechter Stirnfläche */
  const zyl = (x: number, l: number, r: number, fill = '#e6ebf1') => {
    pfad(s, `M${x},${cy - r} L${x + l},${cy - r} A${r * q},${r} 0 0 1 ${x + l},${cy + r} L${x},${cy + r} A${r * q},${r} 0 0 1 ${x},${cy - r} Z`, fill); ell(x + l, r, '#f7f9fb');
  };
  // Sechskantmutter
  { const r = 19; pfad(s, `M30,${cy - r} L46,${cy - r} L52,${cy - r / 2} L52,${cy + r / 2} L46,${cy + r} L30,${cy + r} L24,${cy + r / 2} L24,${cy - r / 2} Z`, '#e6ebf1');
    pfad(s, `M46,${cy - r} L52,${cy - r / 2} L52,${cy + r / 2} L46,${cy + r} L40,${cy + r / 2} L40,${cy - r / 2} Z`, '#f7f9fb'); line(s, 24, cy - r / 2, 40, cy - r / 2, { 'stroke-width': K }); line(s, 24, cy + r / 2, 40, cy + r / 2, { 'stroke-width': K }); ell(46, 9.5); }
  // Scheibe
  zyl(76, 4, 20); ell(80, 10);
  // Rollenachse: Gewinde, Bund, Schaft mit Nut
  zyl(106, 26, 10); for (let x = 111; x < 131; x += 4) s.append(el('path', { d: `M${x},${cy - 10} A3,10 0 0 1 ${x},${cy + 10}`, fill: 'none', stroke: C.INK, 'stroke-width': 0.9 }));
  zyl(134, 9, 16); zyl(143, 60, 12); for (const x of [194, 198]) s.append(el('path', { d: `M${x},${cy - 12} A3.6,12 0 0 1 ${x},${cy + 12}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  // zwei Rillenkugellager
  for (const x of [340, 442]) {
    zyl(x, 12, 27); ell(x + 12, 21, '#fff', 1.4); ell(x + 12, 16.5, '#f7f9fb', 1.4);
    for (let i = 0; i < 8; i++) { const w = (i * Math.PI) / 4 + 0.2; kreis(s, x + 12 + 18.8 * q * Math.cos(w), cy + 18.8 * Math.sin(w), 2.4, '#fff', 1.1); }
    ell(x + 12, 12.5, '#fff', 1.6);
  }
  // Distanzhülse
  zyl(385, 36, 16); ell(421, 12.5);
  // Sicherungsringe: offener Ring, Augen aussen (Welle) oder innen (Bohrung)
  const ring = (x: number, r: number, b: number, aussen: boolean) => {
    const P2 = (rr: number, w: number): P => [x + rr * 0.42 * Math.sin(w), cy - rr * Math.cos(w)];
    const a = P2(r, 0.28), c = P2(r, -0.28), a2 = P2(r - b, 0.28), c2 = P2(r - b, -0.28);
    pfad(s, `M${a} A${r * 0.42},${r} 0 1 1 ${c} L${c2} A${(r - b) * 0.42},${r - b} 0 1 0 ${a2} Z`, '#8d99a6', 1.4);
    for (const w of [0.3, -0.3]) { const z = P2(aussen ? r + 1.5 : r - b - 1.5, w); kreis(s, z[0], z[1], 3.8, '#8d99a6', 1.4); kreis(s, z[0], z[1], 1.4, '#fff', 0.8); }
  };
  // Reihenfolge wie bei der Montage: Lager, Hülse und Ring 7 von rechts in die Laufrolle, Achse von links, Ring 6 und Kappe zuletzt
  ring(495, 32, 5, false);
  ring(540, 17, 4.5, true);
  // Laufrolle mit zwei Borden
  zyl(232, 7, 58); zyl(239, 58, 48); zyl(297, 7, 58); ell(304, 29, '#d5dce4'); s.append(el('path', { d: `M${304 - 3},${cy - 28} A8,28 0 0 0 ${304 - 3},${cy + 28}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  // Abdeckkappe
  zyl(588, 11, 30); ell(599, 22, 'none', 1);
  if (o.liste !== false) stueckliste(ROLLE, { s, y0: 248, rahmen: o.rahmen });
  for (const t of RTEILE) {
    if (!o.texte?.[t]) continue;
    const [x, y, zx, zy] = RORT[t]; pos(s, x, y, o.texte[t]!, zx, zy, o.farbe ?? C.L);
    if (t === 'lager') { line(s, x + 15, y - 5, 452, 152); s.append(el('circle', { cx: 452, cy: 152, r: 3, fill: C.INK })); }
    if (o.hebe?.includes(t)) s.append(el('circle', { cx: x, cy: y, r: 19, fill: 'none', stroke: ORANGE, 'stroke-width': 3 }));
  }
  return s;
}
