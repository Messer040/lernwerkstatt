// Bilder zu Machine World 2.1 «Gewinde, Grundlagen» (Buchpaket P57, 12.12.2026). Eigene Motive.
// Gewindeprofile, Schraubenlinie, Bezeichnungen am Gewinde, Gangzahl, Regel- und Feingewinde, Sägengewinde, Fahrradpedale.
// Farben: Längen blau, Kräfte magenta, Drehbewegung orange. Werkstoff grau schraffiert.
import { C, blatt, el, kraft, line, ref, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.2, N = 0.9;
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.8, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const blau = { fill: C.L, 'font-size': 18, 'text-anchor': 'middle' } as const;
const mittig = { 'font-size': 17, 'text-anchor': 'middle' } as const;

function schraffur(s: S, id = 'mw'): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  if (!s.querySelector(`#${full}`)) {
    s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform: 'rotate(45)' },
      el('rect', { width: 8, height: 8, fill: '#e3e7ec' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: C.GRAU, 'stroke-width': 0.9 })));
  }
  return `url(#${full})`;
}
/** Masslinie mit Pfeilen an beiden Enden (blau beschriftet). */
function pfeilMass(s: S, x1: number, y1: number, x2: number, y2: number) {
  line(s, x1, y1, x2, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
}

// ------------------------------------------------------------------ Gewindeprofile
export type ProfilArt = 'M' | 'MF' | 'G' | 'Tr' | 'S' | 'Rd';
/** Flankenwinkel in Grad (FK S. 429, TB S. 214/215, MW Aufgabe 2.1.14). Sägengewinde: 3° + 30° = 33°. */
export const WINKEL: Record<ProfilArt, number> = { M: 60, MF: 60, G: 55, Tr: 30, S: 33, Rd: 30 };
/** Winkeltext wie im Bild. */
export const WINKEL_TEXT: Record<ProfilArt, string> = { M: '60°', MF: '60°', G: '55°', Tr: '30°', S: '3° + 30°', Rd: '30°' };

/** Punkte eines Profils: Zähne nach oben, Grundlinie y0. p Teilung, h Tiefe, aL/aR Flanken gegen die Senkrechte, c Breite der Spitze. */
function zaehne(x0: number, x1: number, y0: number, p: number, h: number, aL: number, aR: number, c: number): [number, number][] {
  const tl = h * Math.tan((aL * Math.PI) / 180), tr = h * Math.tan((aR * Math.PI) / 180);
  const root = p - tl - tr - c;
  const pts: [number, number][] = [];
  for (let x = x0; x < x1 + p; x += p) {
    pts.push([x, y0], [x + root / 2, y0], [x + root / 2 + tl, y0 - h], [x + root / 2 + tl + c, y0 - h], [x + root / 2 + tl + c + tr, y0], [x + p, y0]);
  }
  // Rechts genau bei x1 abschneiden, damit der Rand der Fläche senkrecht steht
  const i = pts.findIndex(([x]) => x > x1 + 0.01), innen = i < 0 ? pts : pts.slice(0, i);
  if (i > 0 && x1 - pts[i - 1][0] > 0.01) { const [xa, ya] = pts[i - 1], [xb, yb] = pts[i]; innen.push([x1, ya + ((yb - ya) * (x1 - xa)) / (xb - xa)]); }
  return innen;
}
/** Pfad durch die Punkte; rund = Ecken mit Bögen (Rund- und Whitworth-Gewinde). */
function profilPfad(pts: [number, number][], rund: boolean): string {
  if (!rund) return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [xn, yn] = pts[i + 1];
    d += ` Q${x.toFixed(1)},${y.toFixed(1)} ${((x + xn) / 2).toFixed(1)},${((y + yn) / 2).toFixed(1)}`;
  }
  const [xl, yl] = pts[pts.length - 1];
  return `${d} L${xl.toFixed(1)},${yl.toFixed(1)}`;
}
/** Form je Gewindeart: Teilung p (Bildeinheiten), Tiefe h, Flanken links/rechts, Spitze c, rund. */
function form(a: ProfilArt, p: number) {
  switch (a) {
    case 'M': return { p, h: 0.54 * p, aL: 30, aR: 30, c: 0.125 * p, rund: false };
    case 'MF': return { p: 0.62 * p, h: 0.54 * 0.62 * p, aL: 30, aR: 30, c: 0.125 * 0.62 * p, rund: false };
    case 'G': return { p, h: 0.64 * p, aL: 27.5, aR: 27.5, c: 0.12 * p, rund: true };
    case 'Tr': return { p, h: 0.5 * p, aL: 15, aR: 15, c: 0.366 * p, rund: false };
    case 'S': return { p, h: 0.6 * p, aL: 3, aR: 30, c: 0.2 * p, rund: false };
    case 'Rd': return { p, h: 0.5 * p, aL: 15, aR: 15, c: 0.25 * p, rund: true };
  }
}
/** Ein Profil in einem Feld (x, y, Breite w, Höhe hh). Gibt die Lage des mittleren Zahns zurück. */
function profilFeld(s: S, x: number, y: number, w: number, hh: number, a: ProfilArt, pBasis: number, winkel: boolean) {
  const f = form(a, pBasis);
  const y0 = y + hh * 0.62;
  const pts = zaehne(x, x + w, y0, f.p, f.h, f.aL, f.aR, f.c);
  const d = profilPfad(pts, f.rund);
  s.append(el('path', { d: `${d} L${x + w},${y + hh} L${x},${y + hh} Z`, fill: schraffur(s), stroke: 'none' }));
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));
  if (winkel) {
    // Winkel an einer Lücke: Flanken als schmale Linien verlängert
    const tl = f.h * Math.tan((f.aL * Math.PI) / 180), tr = f.h * Math.tan((f.aR * Math.PI) / 180);
    const root = f.p - tl - tr - f.c;
    const k = Math.floor(w / f.p / 2);
    const xs = x + k * f.p + root / 2 + tl + f.c; // obere Ecke der rechten Flanke des Zahns k
    const xL = xs, xR = x + (k + 1) * f.p + root / 2; // Lücke zwischen Zahn k und k+1
    const ext = 18;
    L(s, xL, y0 - f.h, xL - ext * Math.tan((f.aR * Math.PI) / 180), y0 - f.h - ext, N);
    L(s, xR + tl, y0 - f.h, xR + tl + ext * Math.tan((f.aL * Math.PI) / 180), y0 - f.h - ext, N);
    txt(s, Math.min((xL + xR + tl) / 2, x + w - 6 - WINKEL_TEXT[a].length * 4.9), y0 - f.h - ext - 6, WINKEL_TEXT[a], { ...mittig, 'font-size': 18 });
  }
  return { y0, f };
}
/** Mehrere Gewindeprofile nebeneinander mit Buchstaben (wie MW Aufgabe 2.1.14). */
export function profile(reihe: ProfilArt[], o: { winkel?: boolean; titel?: string; namen?: string[] } = {}): S {
  const n = reihe.length, h = o.namen ? 220 : 190;
  const s = blatt(h, o.titel ?? 'Gewindeprofile im Längsschnitt');
  const w = Math.min(150, (600 - (n - 1) * 12) / n), x0 = (640 - n * w - (n - 1) * 12) / 2;
  reihe.forEach((a, i) => {
    const x = x0 + i * (w + 12);
    txt(s, x + w / 2, 30, o.namen ? o.namen[i] : String.fromCharCode(65 + i), { ...mittig, 'font-weight': 700, 'font-size': 19 });
    profilFeld(s, x, 46, w, 130, a, Math.min(46, w / 2.6), o.winkel ?? true);
    s.append(el('rect', { x, y: 46, width: w, height: 130, fill: 'none', stroke: C.GRAU, 'stroke-width': 0.8 }));
  });
  return s;
}

// ------------------------------------------------------------------ Schraubenlinie
/** Schraubenlinie: Zylinder mit Wendel und Abwicklung als schiefe Ebene (MW Aufgabe 2.1.1, FK S. 428 Bild 1). */
export function schraubenlinie(o: { P?: string; U?: string; alpha?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Schraubenlinie und Abwicklung');
  // Zylinder links
  const cx = 110, r = 52, yT = 50, yB = 250;
  s.append(el('rect', { x: cx - r, y: yT, width: 2 * r, height: yB - yT, fill: C.STAHL, stroke: C.INK, 'stroke-width': B }));
  // Wendel: vorne voll, hinten gestrichelt, Steigung 66
  const pp = 66;
  for (let k = 0; k < 3; k++) {
    const y = yB - 10 - k * pp;
    s.append(el('path', { d: `M${cx - r},${y} Q${cx},${y - pp / 2 + 22} ${cx + r},${y - pp / 2}`, fill: 'none', stroke: C.V, 'stroke-width': 2.4 }));
    if (y - pp > yT) s.append(el('path', { d: `M${cx + r},${y - pp / 2} Q${cx},${y - pp / 2 - 22} ${cx - r},${y - pp}`, fill: 'none', stroke: C.V, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }));
  }
  mitte(s, cx, yT - 14, cx, yB + 14);
  // Steigung P am Zylinder
  const yP1 = yB - 10, yP2 = yB - 10 - pp, xP = cx + r + 24;
  L(s, cx + r + 4, yP1, xP + 8, yP1, N); L(s, cx + r + 4, yP2, xP + 8, yP2, N);
  pfeilMass(s, xP, yP1, xP, yP2);
  txt(s, xP + 16, (yP1 + yP2) / 2 + 6, o.P ?? 'P', { ...blau, 'text-anchor': 'start' });
  // Abwicklung rechts: Dreieck
  const ax = 260, ay = 230, U = 300, H = 110;
  s.append(el('path', { d: `M${ax},${ay} L${ax + U},${ay} L${ax + U},${ay - H} Z`, fill: '#fff3e6', stroke: C.INK, 'stroke-width': B }));
  L(s, ax, ay, ax + U, ay - H, 2.6, { stroke: C.V });
  txt(s, ax + U / 2 + 20, ay - H / 2 - 16, 'abgewickelte Schraubenlinie', { fill: C.V, 'font-size': 16, 'text-anchor': 'middle', transform: `rotate(${(-Math.atan(H / U) * 180) / Math.PI} ${ax + U / 2 + 20} ${ay - H / 2 - 16})` });
  // Winkel α
  const ra = 62, a = Math.atan(H / U);
  s.append(el('path', { d: `M${ax + ra},${ay} A${ra},${ra} 0 0 0 ${ax + ra * Math.cos(a)},${ay - ra * Math.sin(a)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
  txt(s, ax + ra + 14, ay - 8, o.alpha ?? 'α', { 'font-size': 18 });
  // Masse
  pfeilMass(s, ax, ay + 30, ax + U, ay + 30);
  L(s, ax, ay + 4, ax, ay + 36, N); L(s, ax + U, ay + 4, ax + U, ay + 36, N);
  txt(s, ax + U / 2, ay + 24, o.U ?? 'Umfang π · d₂', blau);
  pfeilMass(s, ax + U + 26, ay, ax + U + 26, ay - H);
  L(s, ax + U + 4, ay - H, ax + U + 32, ay - H, N); L(s, ax + U + 4, ay, ax + U + 32, ay, N);
  txt(s, ax + U + 40, ay - H / 2 + 6, o.P ?? 'P', { ...blau, 'text-anchor': 'start' });
  txt(s, cx, 32, 'Zylinder ⌀ d₂', mittig);
  return s;
}

// ------------------------------------------------------------------ Bezeichnungen
export type Mass = 'd' | 'd2' | 'd3' | 'P' | 'h3' | 'winkel';
export const MASS_NAME: Record<Mass, string> = {
  d: 'Nenndurchmesser d', d2: 'Flankendurchmesser d₂', d3: 'Kerndurchmesser d₃', P: 'Steigung P', h3: 'Gewindetiefe h₃', winkel: 'Flankenwinkel',
};
export const MASS_KURZ: Record<Mass, string> = { d: 'd', d2: 'd₂', d3: 'd₃', P: 'P', h3: 'h₃', winkel: '60°' };
/**
 * Aussengewinde (Schraube) im Längsschnitt der oberen Hälfte mit den Gewindemassen (MW S. 12, TB S. 214).
 * zeichen: welche Masse mit Buchstaben A, B, … statt mit Namen beschriftet sind (Reihenfolge = Buchstaben).
 */
export function bezeichnungen(o: { zeichen?: Mass[]; titel?: string } = {}): S {
  const s = blatt(330, o.titel ?? 'Bezeichnungen am Aussengewinde');
  const x0 = 80, x1 = 430, ya = 70, p = 54, f = form('M', p), yAchse = 300;
  const y0 = ya + f.h; // Kern
  const pts = zaehne(x0, x1, y0, f.p, f.h, 30, 30, f.c);
  const d = profilPfad(pts, false);
  s.append(el('path', { d: `${d} L${x1},${yAchse} L${x0},${yAchse} Z`, fill: schraffur(s), stroke: 'none' }));
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  L(s, x0, y0, x0, yAchse, N); L(s, x1, pts[pts.length - 1][1], x1, yAchse, N);
  mitte(s, x0 - 14, yAchse, x1 + 200, yAchse);
  const yF = y0 - f.h / 2; // Flankendurchmesser
  mitte(s, x0, yF, x1 + 110, yF);
  const lab = (m: Mass) => {
    const i = (o.zeichen ?? []).indexOf(m);
    return i >= 0 ? String.fromCharCode(65 + i) : MASS_KURZ[m];
  };
  // Durchmesser (halbe Längsschnitte: Mass von der Achse)
  const zeile = (m: Mass, x: number, y: number, xl: number) => {
    L(s, x1 + 4, y, x + 6, y, N);
    pfeilMass(s, x, yAchse, x, y);
    const t = lab(m);
    txt(s, xl, (y + yAchse) / 2, t, { fill: C.L, 'font-size': 18, 'font-weight': 600 });
  };
  zeile('d3', x1 + 40, y0, x1 + 50);
  zeile('d2', x1 + 90, yF, x1 + 100);
  zeile('d', x1 + 140, ya, x1 + 150);
  // Steigung P oben
  const k = 2, xa = x0 + k * f.p + (f.p - f.c) / 2 + 0, xb = xa + f.p;
  L(s, xa, ya - 4, xa, ya - 34, N); L(s, xb, ya - 4, xb, ya - 34, N);
  pfeilMass(s, xa, ya - 28, xb, ya - 28);
  txt(s, (xa + xb) / 2, ya - 36, lab('P'), blau);
  // Gewindetiefe h3 links ausserhalb
  const tl0 = f.h * Math.tan(Math.PI / 6), xc = x0 + (f.p - 2 * tl0 - f.c) / 2 + tl0; // erste Spitze
  const xh = x0 - 26;
  L(s, xc - 3, ya, xh - 6, ya, N); L(s, x0 - 4, y0, xh - 6, y0, N);
  pfeilMass(s, xh, ya - 30, xh, ya); pfeilMass(s, xh, y0 + 30, xh, y0);
  txt(s, xh, ya - 36, lab('h3'), blau);
  const xg = x0 + 4 * f.p; // Mitte einer Lücke (Gewindegrund)
  const ext = 26;
  const r0 = (f.p - f.c) / 2; // halbe Lücke oben
  L(s, xg - r0, ya, xg - r0 - ext * Math.tan(Math.PI / 6), ya - ext, N);
  L(s, xg + r0, ya, xg + r0 + ext * Math.tan(Math.PI / 6), ya - ext, N);
  txt(s, xg, ya - ext - 6, lab('winkel'), { ...mittig, 'font-size': 18 });
  txt(s, 250, yAchse + 23, 'Schraube (Aussengewinde), Schnitt bis zur Achse', { ...mittig, 'font-size': 18, fill: C.GRAU });
  return s;
}

// ------------------------------------------------------------------ Gangzahl
/** Gewinde mit n Gängen im Längsschnitt: Zähne nach Gang nummeriert, Teilung P und Steigung Ph. */
export function gaenge(n: number, o: { P?: string; Ph?: string; titel?: string } = {}): S {
  const s = blatt(250, o.titel ?? `${n}-gängiges Gewinde`);
  const x0 = 40, x1 = 600, y0 = 160, p = 46, f = form('Tr', p);
  const pts = zaehne(x0, x1, y0, f.p, f.h, 15, 15, f.c);
  const d = profilPfad(pts, false);
  s.append(el('path', { d: `${d} L${x1},${y0 + 50} L${x0},${y0 + 50} Z`, fill: schraffur(s), stroke: 'none' }));
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  const grau = ['#ffffff', '#cfd8e3', '#8fa3b8', '#e8dcc0'];
  const zahnMitte = (k: number) => x0 + k * f.p + f.p / 2;
  for (let k = 0; zahnMitte(k) < x1 - 10; k++) {
    const g = k % n;
    s.append(el('circle', { cx: zahnMitte(k), cy: y0 - f.h / 2, r: 11, fill: grau[g], stroke: C.INK, 'stroke-width': 1 }));
    txt(s, zahnMitte(k), y0 - f.h / 2 + 6, String(g + 1), { ...mittig, 'font-size': 17.5, 'font-weight': 700 });
  }
  // Teilung P zwischen zwei Nachbarzähnen, Steigung Ph über n Zähne
  const xa = zahnMitte(1), xb = zahnMitte(2), xc = zahnMitte(1 + n);
  const yt = y0 - f.h;
  L(s, xa, yt - 4, xa, yt - 76, N); L(s, xb, yt - 4, xb, yt - 36, N); L(s, xc, yt - 4, xc, yt - 76, N);
  pfeilMass(s, xa, yt - 30, xb, yt - 30);
  txt(s, (xa + xb) / 2, yt - 38, o.P ?? 'P', blau);
  pfeilMass(s, xa, yt - 70, xc, yt - 70);
  txt(s, (xa + xc) / 2, yt - 78, o.Ph ?? (n === 1 ? 'Steigung = P' : 'Ph'), blau);
  txt(s, 320, y0 + 80, 'Zahl im Zahn = Nummer des Gewindegangs', { ...mittig, 'font-size': 18, fill: C.GRAU });
  return s;
}

// ------------------------------------------------------------------ Regel- und Feingewinde
/** Regelgewinde und Feingewinde gleicher Nenngrösse übereinander, mit Kernlinie (MW Aufgabe 2.1.9 und 2.1.17). */
export function regelFein(o: { regel?: string; fein?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Regelgewinde und Feingewinde');
  const feld = (y: number, a: ProfilArt, name: string) => {
    const x0 = 140, x1 = 600, p = 60, f = form(a, p);
    const yd = y, y0 = yd + f.h;
    const pts = zaehne(x0, x1, y0, f.p, f.h, 30, 30, f.c);
    const d = profilPfad(pts, false);
    s.append(el('path', { d: `${d} L${x1},${yd + 100} L${x0},${yd + 100} Z`, fill: schraffur(s), stroke: 'none' }));
    s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': B }));
    L(s, x0 - 10, yd, x0 + 8, yd, N, { 'stroke-dasharray': '4 3' });
    L(s, x0 - 10, y0, x1, y0, 1.2, { stroke: C.L, 'stroke-dasharray': '6 4' });
    txt(s, 70, yd + 8, name, { ...mittig, 'font-weight': 700 });
    txt(s, 70, y0 + 24, 'Kern', { ...blau, 'font-size': 18 });
  };
  feld(30, 'M', o.regel ?? 'M10');
  feld(170, 'MF', o.fein ?? 'M10×1,25');
  txt(s, 370, 292, 'gleicher Nenndurchmesser, Aussenkante oben gleich hoch', { ...mittig, 'font-size': 18, fill: C.GRAU });
  return s;
}

// ------------------------------------------------------------------ Sägengewinde
/** Sägengewinde gross: Flanke A steil (3°), Flanke B flach (30°). Ohne Antwort: nur Buchstaben. */
export function saege(o: { loesung?: boolean; titel?: string } = {}): S {
  const s = blatt(292, o.titel ?? 'Sägengewinde (Spindel, Längsschnitt)');
  const x0 = 40, x1 = 600, p = 110, f = form('S', p), y0 = 200;
  const pts = zaehne(x0, x1, y0, f.p, f.h, 3, 30, f.c);
  const d = profilPfad(pts, false);
  s.append(el('path', { d: `${d} L${x1},${y0 + 50} L${x0},${y0 + 50} Z`, fill: schraffur(s), stroke: 'none' }));
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  // Zahn 2: Flanken beschriften
  const tl = f.h * Math.tan((3 * Math.PI) / 180), tr = f.h * Math.tan(Math.PI / 6);
  const root = f.p - tl - tr - f.c, k = 2;
  const xA = x0 + k * f.p + root / 2 + tl / 2, xB = x0 + k * f.p + root / 2 + tl + f.c + tr / 2;
  txt(s, xA - 14, y0 - f.h - 10, 'A', { ...mittig, 'font-weight': 700, 'font-size': 20 });
  txt(s, xB + 14, y0 - f.h - 10, 'B', { ...mittig, 'font-weight': 700, 'font-size': 20 });
  if (o.loesung) {
    // Kraft der Mutter auf die steile Flanke A (fast senkrecht zur Flanke)
    kraft(s, xA - 62, y0 - f.h / 2 + 8, xA - 6, y0 - f.h / 2 + 8, 'F', xA - 60, y0 - f.h / 2 - 4, { 'font-size': 20 });
    txt(s, xA - 70, 40, 'A: 3° → trägt die Hauptlast', { ...mittig, 'font-size': 16 });
    txt(s, xB + 60, 40, 'B: 30°', { ...mittig, 'font-size': 16 });
  }
  txt(s, 320, y0 + 76, 'Zähne der Spindel, die Mutter greift von oben in die Lücken', { ...mittig, 'font-size': 16, fill: C.GRAU });
  return s;
}

// ------------------------------------------------------------------ Fahrradpedale
/** Tretlager von oben: Kurbeln links und rechts mit Pedalen, Drehsinn beim Treten (orange). */
export function pedale(o: { loesung?: boolean; titel?: string } = {}): S {
  const s = blatt(260, o.titel ?? 'Fahrrad: Kurbeln und Pedale (von oben)');
  const cy = 130;
  // Tretlagerwelle
  s.append(el('rect', { x: 250, y: cy - 12, width: 140, height: 24, rx: 4, fill: C.STAHL, stroke: C.INK, 'stroke-width': B }));
  mitte(s, 60, cy, 580, cy);
  // Kurbeln (Schnitt der Kurbelarme von oben: Rechtecke)
  for (const [x, seite] of [[220, 'links'], [390, 'rechts']] as const) {
    s.append(el('rect', { x, y: cy - 22, width: 30, height: 44, rx: 4, fill: '#c9ced6', stroke: C.INK, 'stroke-width': B }));
    // Pedalachse steckt in der Kurbel, rechts spiegelbildlich zu links
    const pm = seite === 'links' ? 125 : 515;
    s.append(el('rect', { x: seite === 'links' ? 160 : 410, y: cy - 5, width: 70, height: 10, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.4 }));
    s.append(el('rect', { x: pm - 45, y: cy - 34, width: 90, height: 68, rx: 8, fill: '#f1f3f5', stroke: C.INK, 'stroke-width': B }));
    txt(s, pm, cy + 64, seite === 'links' ? 'linkes Pedal' : 'rechtes Pedal', { ...mittig, 'font-size': 16 });
    if (o.loesung) txt(s, pm, cy - 44, seite === 'links' ? 'Linksgewinde LH' : 'Rechtsgewinde', { ...mittig, 'font-size': 16, 'font-weight': 700 });
  }
  // Fahrtrichtung
  s.append(el('line', { x1: 320, y1: 40, x2: 320, y2: 12, stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }));
  txt(s, 332, 32, 'Fahrtrichtung', { fill: C.V, 'font-size': 16 });
  txt(s, 320, 245, 'Achse der Pedale: Gewinde in der Kurbel', { ...mittig, 'font-size': 16, fill: C.GRAU });
  return s;
}

// ------------------------------------------------------------------ Gewindeherstellung / Faserverlauf
/** Gewindezähne mit Faserverlauf: geschnitten (Fasern durchtrennt) und gerollt (Fasern folgen der Kontur). */
export function faser(reihe: ('geschnitten' | 'gerollt')[] = ['geschnitten', 'gerollt'], o: { namen?: boolean; titel?: string } = {}): S {
  const s = blatt(230, o.titel ?? 'Faserverlauf im Gewinde (Längsschnitt)');
  reihe.forEach((art, i) => {
    const x0 = 30 + i * 310, x1 = x0 + 270, y0 = 130, p = 54, f = form('M', p);
    const pts = zaehne(x0, x1, y0, f.p, f.h, 30, 30, f.c);
    const d = profilPfad(pts, false);
    const id = `${s.getAttribute('data-mid')}fa${i}`;
    s.querySelector('defs')!.append(el('clipPath', { id }, el('path', { d: `${d} L${x1},${y0 + 70} L${x0},${y0 + 70} Z` })));
    const g = el('g', { 'clip-path': `url(#${id})` });
    g.append(el('rect', { x: x0, y: y0 - f.h, width: x1 - x0, height: f.h + 70, fill: '#e3e7ec' }));
    for (let k = 0; k < 9; k++) {
      const off = k * 9;
      if (art === 'geschnitten') {
        g.append(el('line', { x1: x0, y1: y0 - f.h + off, x2: x1, y2: y0 - f.h + off, stroke: C.GRAU, 'stroke-width': 1.3 }));
      } else {
        // Fasern folgen der Zahnform (nach unten abklingend)
        const q = Math.max(0, 1 - off / 60);
        const lp = zaehne(x0, x1, y0 + off, f.p, f.h * q, 30, 30, f.c);
        g.append(el('path', { d: profilPfad(lp, true), fill: 'none', stroke: C.GRAU, 'stroke-width': 1.3 }));
      }
    }
    s.append(g);
    s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': B }));
    txt(s, (x0 + x1) / 2, 40, o.namen ? (art === 'geschnitten' ? 'geschnitten (spanend)' : 'gerollt (spanlos)') : String.fromCharCode(65 + i), { ...mittig, 'font-weight': 700 });
  });
  return s;
}
