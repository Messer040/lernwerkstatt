// Zeichen-Trainer: Datenmodell, Geometrie und Prüfen. Alle Masse in mm, y zeigt nach unten.
// Aufgaben bauen: docs/ZEICHNEN.md. Bilder: core/draw/zeichenblatt.ts. Bedienung: core/ui/zeichnen.ts.
import type { Ask } from './types';
import type { Teil, Urteil } from './pruefen';

export type Punkt = [number, number];
/** b = breite Volllinie, s = schmale Volllinie, v = verdeckt (Strichlinie), m = Mittellinie, w = Freihandlinie (nur vorgegeben) */
export type LinienArt = 'b' | 's' | 'v' | 'm' | 'w';
/** Gemeinsam: t = Toleranz in mm (Standard 0,5), f = falsche Vorgabe, gehört zur Gruppe mit diesem Index */
interface Basis { a: LinienArt; t?: number; f?: number }
export interface Strecke extends Basis { x1: number; y1: number; x2: number; y2: number }
/** drei: ¾-Kreis, oben rechts offen (Gewinde in der Stirnansicht) */
export interface Rund extends Basis { k: 1; x: number; y: number; r: number; drei?: boolean }
export interface Frei extends Basis { p: Punkt[] }
/** Rundung an einer Ecke: entsteht beim Zeichnen aus zwei Strecken */
interface Bogen extends Basis { bogen: 1; p: Punkt[]; d: string }
export type Linie = Strecke | Rund | Frei;
type Alle = Linie | Bogen;

export const istRund = (l: Alle): l is Rund => 'k' in l;
export const istPfad = (l: Alle): l is Frei | Bogen => 'p' in l;
export const istStrecke = (l: Alle): l is Strecke => 'x1' in l;

/** Ein bewertetes Element der Lösung (1 Punkt). Linien, Schraffur und Rundungen dürfen zusammen vorkommen. */
export interface Gruppe {
  /** kurzer Name, z. B. «Senkung ⌀40» */
  n: string;
  /** Warum? Ein bis zwei kurze Sätze */
  w: string;
  s?: Linie[];
  /** Schraffur: je ein Punkt in jeder Fläche. Alle Flächen einer Gruppe gehören zum selben Teil (gleiche Richtung). */
  h?: Punkt[];
  /** Name des Teils für die Schraffurrichtung. A wird in der Lösung nach rechts, alles andere nach links schraffiert. */
  hg?: string;
  /** Muss anders gerichtet sein als dieses Teil (Name) oder diese vorgegebene Richtung (1 rechts, -1 links) */
  nicht?: string | 1 | -1;
  /** Enger schraffieren: drittes Teil, das zwei andere berührt (z. B. Passfeder zwischen Welle und Nabe) */
  eng?: boolean;
  /** Runde Ecken: [x, y, Radius] am Schnittpunkt der zwei Kanten */
  e?: [number, number, number][];
}

/** Woher die Lösung kommt. Etappe 1: nur diese drei. */
export interface Beleg { art: 'lehrer' | 'buch' | 'norm'; text: string }

export interface ZeichnenDaten {
  /** Masse und Angaben als Liste: [Name, Wert] */
  daten: [string, string][];
  /** Zeichenblatt [x, y, Breite, Höhe] */
  box: [number, number, number, number];
  /** Einrasten in mm */
  snap: number;
  /** Achse zum Spiegeln: x = links/rechts um x = 0, y = oben/unten um y = 0 */
  sym?: 'x' | 'y';
  /** true: vorgegebene Linien darf man radieren (Fehler korrigieren) */
  radier?: boolean;
  /** Anzeige beim Zeichnen, z. B. «von Mitte 12 · von oben 24» */
  info: (x: number, y: number) => string;
  geg: Linie[];
  /** vorgegebene Schraffur [x, y, Richtung], 0 = schwarz (schmale Teile wie Sicherungsringe) */
  gh?: [number, number, 1 | -1 | 0][];
  /** vorgegebene Flächen, die enger schraffiert sind (für Gruppen: `eng` dort) */
  eng?: Punkt[];
  text?: [number, number, string, ('start' | 'middle' | 'end')?][];
  /** rote Ecke als Startpunkt */
  start?: Punkt;
  /** Radien für das Werkzeug «Runden». Ohne: Werkzeug fehlt. */
  radien?: number[];
  /** ¾-Kreis anbieten */
  drei?: boolean;
  sol: Gruppe[];
  /** weitere gleich gute Lösungen (gleiche Reihenfolge der Gruppen) */
  alt?: Gruppe[][];
  /** erlaubt, aber nicht verlangt (z. B. längere Mittellinie) */
  auch?: Linie[];
  auchE?: [number, number, number][];
  /** Punkte in Flächen, die nie schraffiert werden, mit Begründung */
  leer?: Punkt[];
  leerT?: string;
  /** schmale Schnittflächen, die man schwärzen darf (nicht verlangt) */
  schwarz?: Punkt[];
  beleg: Beleg;
}

/** Selbst zeichnen: Linien, Kreise, Schraffur, Rundungen. */
export interface ZeichnenAsk extends ZeichnenDaten {
  kind: 'zeichnen';
  k: string;
  basis: () => SVGSVGElement;
  /** Punkte der Teilfrage, Standard: 1 P pro Gruppe */
  punkte?: number;
}
export const isZeichnen = (a: Ask): a is ZeichnenAsk => a.kind === 'zeichnen';

// ---------- Helfer zum Bauen ----------
export const L = (a: LinienArt, x1: number, y1: number, x2: number, y2: number, o: Partial<Basis> = {}): Strecke => ({ a, x1, y1, x2, y2, ...o });
export const K = (x: number, y: number, r: number, o: Partial<Basis> & { drei?: boolean } = {}): Rund => ({ a: 'b', k: 1, x, y, r, ...o });
/** Linie und ihr Spiegelbild links/rechts bzw. oben/unten */
export const sx = (l: Strecke): Strecke[] => [l, { ...l, x1: -l.x1, x2: -l.x2 }];
export const sy = (l: Strecke): Strecke[] => [l, { ...l, y1: -l.y1, y2: -l.y2 }];
/** Linienzug: zug('b', [0,0], [10,0], [10,5]) */
export const zug = (a: LinienArt, ...p: Punkt[]): Strecke[] => p.slice(1).map((q, i) => L(a, ...p[i], ...q));
/** Freihandlinie (Bruchkante) senkrecht bei x0 von y0 bis y1. quer: waagrecht bei y = x0 von x = y0 bis y1. */
export function bruch(x0: number, y0: number, y1: number, n = 3, amp = 1.2, quer = false): Frei {
  const p: Punkt[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = y0 + ((y1 - y0) * i) / 60, d = x0 + amp * Math.sin((Math.PI * n * i) / 60);
    p.push(quer ? [t, d] : [d, t]);
  }
  return { a: 'w', p };
}

// ---------- Zustand ----------
export interface Schraffur { x: number; y: number; d: 1 | -1 | 0 }
export interface Zeichnung {
  linien: (Strecke | Rund)[];
  /** Indizes gelöschter Vorgaben */
  weg: number[];
  h: Schraffur[];
  e: [number, number, number][];
}
export const leereZeichnung = (): Zeichnung => ({ linien: [], weg: [], h: [], e: [] });

export const gegeben = (a: ZeichnenDaten, z: Zeichnung): Linie[] => a.geg.filter((_, i) => !z.weg.includes(i));
/** alle Linien der Musterlösung (Vorgaben ohne Fehler und neue Linien) */
export const loesungsLinien = (a: ZeichnenDaten, sol = a.sol): Linie[] => [...a.geg.filter((l) => l.f === undefined), ...sol.flatMap((g) => g.s ?? [])];
export const loesungsEcken = (sol: Gruppe[]) => sol.flatMap((g) => g.e ?? []);

/** Musterlösung als Zeichnung (für Tests und Lösungsbild) */
export function musterZeichnung(a: ZeichnenDaten, sol = a.sol): Zeichnung {
  const richtung = (g: Gruppe): 1 | -1 => (typeof g.nicht === 'number' ? (-g.nicht as 1 | -1) : g.hg === 'A' ? 1 : -1);
  return {
    linien: sol.flatMap((g) => (g.s ?? []) as (Strecke | Rund)[]).map(({ t, f, ...l }) => l as Strecke | Rund),
    weg: a.geg.flatMap((l, i) => (l.f !== undefined ? [i] : [])),
    h: sol.flatMap((g) => (g.h ?? []).map(([x, y]) => ({ x, y, d: richtung(g) }))),
    e: loesungsEcken(sol),
  };
}

// ---------- Geometrie ----------
const H = Math.hypot;
const NAH = 0.3;

/** Rundet die Ecken: kürzt die zwei breiten Kanten und setzt den Bogen dazwischen. Unpassende Ecken bleiben eckig. */
export function mitRundungen(linien: Linie[], ecken: [number, number, number][]): Alle[] {
  const li: Alle[] = linien.map((l) => ({ ...l }));
  for (const [x, y, r] of ecken) {
    const an = li.filter((l): l is Strecke => istStrecke(l) && l.a === 'b' && (H(l.x1 - x, l.y1 - y) < NAH || H(l.x2 - x, l.y2 - y) < NAH));
    if (an.length !== 2) continue;
    const [u, v] = an.map((l) => {
      const vorn = H(l.x1 - x, l.y1 - y) < NAH, dx = (vorn ? l.x2 : l.x1) - x, dy = (vorn ? l.y2 : l.y1) - y, n = H(dx, dy);
      return { l, vorn, dx: dx / n, dy: dy / n, n };
    });
    const w = Math.acos(Math.max(-1, Math.min(1, u.dx * v.dx + u.dy * v.dy)));
    if (w < 0.1 || w > Math.PI - 0.05) continue;
    const t = r / Math.tan(w / 2);
    if (t > u.n + NAH || t > v.n + NAH) continue;
    const A: Punkt = [x + u.dx * t, y + u.dy * t], B: Punkt = [x + v.dx * t, y + v.dy * t];
    const m = r / Math.sin(w / 2), bx = u.dx + v.dx, by = u.dy + v.dy, bn = H(bx, by), M: Punkt = [x + (bx / bn) * m, y + (by / bn) * m];
    for (const [s, P] of [[u, A], [v, B]] as const) {
      if (s.vorn) { s.l.x1 = P[0]; s.l.y1 = P[1]; } else { s.l.x2 = P[0]; s.l.y2 = P[1]; }
    }
    const w0 = Math.atan2(A[1] - M[1], A[0] - M[0]);
    let dw = Math.atan2(B[1] - M[1], B[0] - M[0]) - w0;
    while (dw > Math.PI) dw -= 2 * Math.PI;
    while (dw < -Math.PI) dw += 2 * Math.PI;
    const p: Punkt[] = [];
    for (let i = 0; i <= 16; i++) p.push([M[0] + r * Math.cos(w0 + (dw * i) / 16), M[1] + r * Math.sin(w0 + (dw * i) / 16)]);
    li.push({ a: 'b', bogen: 1, p, d: `M${A.map(z2)}A${r},${r} 0 0 ${dw > 0 ? 1 : 0} ${B.map(z2)}` });
  }
  return li;
}
const z2 = (v: number) => v.toFixed(3);

/** Ecken, die man runden kann: Punkte, an denen genau zwei breite Kanten enden. */
export function freieEcken(linien: Linie[]): Punkt[] {
  const m = new Map<string, { p: Punkt; n: number }>();
  for (const l of linien) if (istStrecke(l) && l.a === 'b') for (const p of [[l.x1, l.y1], [l.x2, l.y2]] as Punkt[]) {
    const s = p.map((v) => Math.round(v * 5) / 5).join();
    const e = m.get(s) ?? { p, n: 0 };
    e.n++; m.set(s, e);
  }
  return [...m.values()].filter((e) => e.n === 2).map((e) => e.p);
}

/** ¾-Kreis: offen von 270° bis 360° (oben rechts) */
const winkelVon = (l: Rund, n: number) => Array.from({ length: n }, (_, i) => (l.drei ? ((i + 0.5) / n) * 1.5 * Math.PI : (i / n) * 2 * Math.PI));

export function abstand(l: Alle, x: number, y: number): number {
  if (istRund(l)) {
    if (l.drei && x > l.x && y < l.y) return Math.min(H(x - l.x - l.r, y - l.y), H(x - l.x, y - l.y + l.r));
    return Math.abs(H(x - l.x, y - l.y) - l.r);
  }
  if (istPfad(l)) return Math.min(...l.p.map((q) => H(q[0] - x, q[1] - y)));
  const dx = l.x2 - l.x1, dy = l.y2 - l.y1, q = Math.max(0, Math.min(1, ((x - l.x1) * dx + (y - l.y1) * dy) / (dx * dx + dy * dy || 1)));
  return H(x - l.x1 - q * dx, y - l.y1 - q * dy);
}

export const gleich = (a: Alle, b: Alle): boolean =>
  istStrecke(a) && istStrecke(b)
    ? (a.x1 === b.x1 && a.y1 === b.y1 && a.x2 === b.x2 && a.y2 === b.y2) || (a.x1 === b.x2 && a.y1 === b.y2 && a.x2 === b.x1 && a.y2 === b.y1)
    : istRund(a) && istRund(b) && a.x === b.x && a.y === b.y && a.r === b.r && !!a.drei === !!b.drei;

export const spiegeln = <T extends Strecke | Rund>(l: T, sym: 'x' | 'y'): T =>
  (istRund(l) ? (sym === 'x' ? { ...l, x: -l.x } : { ...l, y: -l.y }) : sym === 'x' ? { ...l, x1: -(l as Strecke).x1, x2: -(l as Strecke).x2 } : { ...l, y1: -(l as Strecke).y1, y2: -(l as Strecke).y2 }) as T;

// ---------- Flächen: Rasterkarte, Grenzen sind breite Linien, breite Kreise, Rundungen und Freihandlinien ----------
const R = 4;
export interface Karte { m: Uint8Array; W: number; Hh: number; bx: number; by: number }
/** Schrittweite für Radien: halbes Raster, wenn ein Kreis der Lösung sonst nicht zeichenbar ist (z. B. Kern-⌀21 auf 1 mm) */
export const radiusRaster = (a: ZeichnenDaten) =>
  [a.sol, ...(a.alt ?? [])].flat().some((g) => (g.s ?? []).some((l) => istRund(l) && Math.abs(l.r / a.snap - Math.round(l.r / a.snap)) > 1e-6)) ? a.snap / 2 : a.snap;

export function flaechenKarte(li: Alle[], [bx, by, bw, bh]: ZeichnenDaten['box']): Karte {
  const W = Math.round(bw * R), Hh = Math.round(bh * R), m = new Uint8Array(W * Hh);
  const pt = (x: number, y: number) => {
    const i = Math.floor((x - bx) * R), j = Math.floor((y - by) * R);
    if (i >= 0 && j >= 0 && i < W && j < Hh) m[j * W + i] = 1;
  };
  const st = (x1: number, y1: number, x2: number, y2: number) => {
    const n = Math.ceil(H(x2 - x1, y2 - y1) * 10) || 1;
    for (let i = 0; i <= n; i++) pt(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n);
  };
  for (const l of li) {
    if (istRund(l)) {
      if (l.a !== 'b') continue;
      const n = Math.ceil(l.r * 70);
      for (let i = 0; i < n; i++) pt(l.x + l.r * Math.cos((i / n) * 6.2832), l.y + l.r * Math.sin((i / n) * 6.2832));
    } else if (istPfad(l)) for (let i = 1; i < l.p.length; i++) st(...l.p[i - 1], ...l.p[i]);
    else if (l.a === 'b') st(l.x1, l.y1, l.x2, l.y2);
  }
  return { m, W, Hh, bx, by };
}
/** Fläche um den Punkt, oder null, wenn sie offen ist (bis zum Blattrand) oder der Punkt auf einer Linie liegt. */
export function fuelle(k: Karte, x: number, y: number): Uint8Array | null {
  const { m, W, Hh } = k, i0 = Math.floor((x - k.bx) * R), j0 = Math.floor((y - k.by) * R);
  if (i0 < 0 || j0 < 0 || i0 >= W || j0 >= Hh || m[j0 * W + i0]) return null;
  const f = new Uint8Array(W * Hh), q = [j0 * W + i0];
  f[q[0]] = 1;
  while (q.length) {
    const c = q.pop()!, i = c % W, j = (c - i) / W;
    if (!i || !j || i === W - 1 || j === Hh - 1) return null;
    for (const d of [c - 1, c + 1, c - W, c + W]) if (!f[d] && !m[d]) { f[d] = 1; q.push(d); }
  }
  return f;
}
export const drin = (k: Karte, f: Uint8Array | null, x: number, y: number) => !!f && !!f[Math.floor((y - k.by) * R) * k.W + Math.floor((x - k.bx) * R)];
/** Fläche in mm² */
export const flaechenInhalt = (f: Uint8Array | null) => (f ? f.reduce((n, v) => n + (v ? 1 : 0), 0) / (R * R) : 0);

/** Schraffurlinien als Pfad. d: 1 nach rechts steigend, -1 nach links, 0 schwarz gefüllt. */
export function schraffurPfad(k: Karte, f: Uint8Array | null, d: 1 | -1 | 0, eng = false): string {
  if (!f) return '';
  const { W, Hh, bx, by } = k, X = (i: number) => (bx + i / R).toFixed(2), Y = (j: number) => (by + j / R).toFixed(2);
  let p = '';
  if (d === 0) {
    for (let j = 0; j < Hh; j++) {
      let a = -1;
      for (let i = 0; i <= W; i++) {
        const o = i < W && f[j * W + i];
        if (o && a < 0) a = i;
        if (!o && a >= 0) { p += `M${X(a - 0.8)},${Y(j + 0.5)}H${X(i + 0.8)}`; a = -1; }
      }
    }
    return p;
  }
  const ab = Math.round((eng ? 2.4 : 4.2) * R);
  for (let c = -Hh - (-Hh % ab); c < W + Hh; c += ab) {
    let a: Punkt | null = null;
    for (let j = 0; j <= Hh; j++) {
      const i = d > 0 ? c - j : c + j - Hh + (Hh % ab), o = j < Hh && i >= 0 && i < W && f[j * W + i];
      if (o && !a) a = [i, j];
      if (!o && a) { if (j - a[1] > 1) p += `M${X(a[0] + 0.5)},${Y(a[1])}L${X(i + 0.5)},${Y(j)}`; a = null; }
    }
  }
  return p;
}

// ---------- Prüfen ----------
function proben(l: Linie): Punkt[] {
  if (istRund(l)) return winkelVon(l, 40).map((w) => [l.x + l.r * Math.cos(w), l.y + l.r * Math.sin(w)]);
  if (istPfad(l)) return l.p;
  const n = Math.max(4, Math.ceil(H(l.x2 - l.x1, l.y2 - l.y1) * 2));
  return Array.from({ length: n }, (_, i) => [l.x1 + ((l.x2 - l.x1) * (i + 0.5)) / n, l.y1 + ((l.y2 - l.y1) * (i + 0.5)) / n]);
}
const laenge = (l: Linie) => (istRund(l) ? l.r * Math.PI * (l.drei ? 1.5 : 2) : istStrecke(l) ? H(l.x2 - l.x1, l.y2 - l.y1) : 0);
const parallel = (a: Strecke, b: Strecke) => {
  const u = [a.x2 - a.x1, a.y2 - a.y1], v = [b.x2 - b.x1, b.y2 - b.y1];
  return Math.abs(u[0] * v[1] - u[1] * v[0]) <= 0.09 * H(...u) * H(...v);
};
const passt = (l: Linie, m: Linie): boolean =>
  istRund(l) ? istRund(m) && H(l.x - m.x, l.y - m.y) < 0.6 && Math.abs(l.r - m.r) < 0.6 : istStrecke(l) && istStrecke(m) && parallel(l, m);
/** Mittellinie um d mm an beiden Enden länger (d > 0) oder kürzer. Ihre genaue Länge ist frei. */
const gedehnt = (l: Linie, d: number): Linie => {
  if (l.a !== 'm' || !istStrecke(l)) return l;
  const n = H(l.x2 - l.x1, l.y2 - l.y1), e = Math.max(d, -n / 4), ux = ((l.x2 - l.x1) / n) * e, uy = ((l.y2 - l.y1) / n) * e;
  return { ...l, x1: l.x1 - ux, y1: l.y1 - uy, x2: l.x2 + ux, y2: l.y2 + uy };
};
/** Anteil von l, der von passenden Linien überdeckt ist */
function deckung(l: Linie, li: Linie[], f: (m: Linie) => boolean): number {
  const m = li.filter((q) => passt(l, q) && f(q)), p = proben(l);
  return p.filter((q) => m.some((n) => abstand(n, ...q) < (l.t ?? 0.5))).length / p.length;
}

export type Note = 'ok' | 'art' | 'no';
export interface Bewertung {
  gr: Note[];
  /** Indizes eigener Linien, die nicht hierhin gehören */
  zuviel: number[];
  eckenZuviel: number[];
  /** Anzahl Elemente zu viel, Spiegelpaare zählen einmal */
  zuvielZahl: number;
  /** gelöschte Vorgaben, die richtig waren */
  fehlt: number;
  leer: boolean;
  p: number;
  max: number;
  sol: Gruppe[];
}
const ABZUG = 0.5;

function bewerteMit(a: ZeichnenDaten, z: Zeichnung, sol: Gruppe[]): Bewertung {
  const da = [...gegeben(a, z), ...z.linien];
  const k = flaechenKarte(mitRundungen(da, z.e), a.box), fl = z.h.map((q) => ({ d: q.d, f: fuelle(k, q.x, q.y) }));
  const bei = (p: Punkt) => fl.find((q) => drin(k, q.f, ...p));
  const richtung: Record<string, (number | undefined)[]> = {};
  sol.forEach((g) => { if (g.h && g.hg) richtung[g.hg] = [...(richtung[g.hg] ?? []), ...g.h.map((p) => bei(p)?.d)]; });
  const gr = sol.map((g, i): Note => {
    if (a.geg.some((l, j) => l.f === i && !z.weg.includes(j))) return 'no';
    let n: Note = 'ok';
    for (const roh of g.s ?? []) {
      const l = gedehnt(roh, -1);
      const alle = deckung(l, da, () => true);
      if (alle < 0.92) return 'no';
      const drei = (m: Linie) => !istRund(l) || (istRund(m) && !!m.drei === !!l.drei);
      const gut = deckung(l, da, (m) => m.a === l.a && drei(m)), dick = l.a !== 'b' ? deckung(l, da, (m) => m.a === 'b') : 0;
      if (gut < 0.92 || dick > 0.3) n = 'art';
    }
    for (const [x, y, r] of g.e ?? []) {
      const e = z.e.find((q) => H(q[0] - x, q[1] - y) < 0.6);
      if (!e) return 'no';
      if (Math.abs(e[2] - r) > 0.3) n = 'art';
    }
    if (g.h) {
      const eigene = g.h.map((p) => bei(p)?.d);
      if (eigene.some((v) => v === undefined)) return 'no';
      const alle = g.hg ? richtung[g.hg] : eigene;
      if (alle.some((v) => v !== undefined && (v === 0 || v !== eigene[0]))) n = 'art';
      const gegen = typeof g.nicht === 'string' ? richtung[g.nicht]?.[0] : g.nicht;
      if (gegen !== undefined && gegen === eigene[0]) n = 'art';
    }
    return n;
  });
  const soll = [...loesungsLinien(a, sol), ...(a.auch ?? [])].map((l) => gedehnt(l, 8)), zuviel: number[] = [];
  z.linien.forEach((l, i) => {
    const p = proben(l), off = (p.filter((q) => !soll.some((m) => passt(l, m) && abstand(m, ...q) < (m.t ?? 0.5))).length / p.length) * laenge(l);
    if (off > 1.2) zuviel.push(i);
  });
  const ecken = [...loesungsEcken(sol), ...(a.auchE ?? [])];
  const eckenZuviel = z.e.flatMap((q, i) => (ecken.some((e) => H(q[0] - e[0], q[1] - e[1]) < 0.6) ? [] : [i]));
  const fehlt = a.geg.filter((l, i) => l.f === undefined && z.weg.includes(i) && deckung(l, da, (m) => m.a === l.a) < 0.92).length;
  const erlaubt: Punkt[] = [...sol.flatMap((g) => g.h ?? []), ...(a.schwarz ?? []), ...(a.gh ?? []).map(([x, y]): Punkt => [x, y])];
  const leer = fl.some((q) => q.f && (!erlaubt.some((p) => drin(k, q.f, ...p)) || (a.leer ?? []).some((p) => drin(k, q.f, ...p))));
  // Mit «Spiegeln» gezeichnete Paare sind ein Fehler, nicht zwei
  const paare = !a.sym ? 0 : zuviel.filter((i, n) => zuviel.slice(0, n).some((j) => gleich(spiegeln(z.linien[i], a.sym!), z.linien[j]))).length;
  const ab = ABZUG * (zuviel.length - paare + eckenZuviel.length + (fehlt ? 1 : 0) + (leer ? 1 : 0));
  const p = Math.max(0, gr.reduce((s, g) => s + (g === 'ok' ? 1 : g === 'art' ? 0.5 : 0), 0) - ab);
  return { gr, zuviel, eckenZuviel, zuvielZahl: zuviel.length - paare + eckenZuviel.length, fehlt, leer, p, max: sol.length, sol };
}
/** Bewertet die Zeichnung. Bei mehreren erlaubten Lösungen zählt die beste. */
export function bewerte(a: ZeichnenDaten, z: Zeichnung): Bewertung {
  return [a.sol, ...(a.alt ?? [])].map((s) => bewerteMit(a, z, s)).reduce((b, x) => (x.p > b.p ? x : b));
}

const mz = (n: number, ein: string, viele: string) => (n === 1 ? ein : viele.replace('#', String(n)));
export function pruefeZeichnen(z: Zeichnung, a: ZeichnenAsk): Urteil {
  if (!z.linien.length && !z.h.length && !z.e.length && !z.weg.length) return { ok: false, leer: true, msg: 'Zeichne zuerst etwas in das Blatt.' };
  const b = bewerte(a, z), msg: string[] = [];
  const teile = b.sol.map((g, i): Teil => {
    const n = b.gr[i];
    const fast = g.h && !g.s ? 'Fast: Die Richtung der Schraffur stimmt nicht. ' : g.e && !g.s ? 'Fast: Der Radius stimmt nicht überall. ' : 'Fast: Die Lage stimmt, die Linienart nicht überall. ';
    return { name: g.n, p: n === 'ok' ? 1 : n === 'art' ? 0.5 : 0, max: 1, warum: (n === 'art' ? fast : '') + g.w };
  });
  const offen = b.gr.filter((x) => x === 'no').length, art = b.gr.filter((x) => x === 'art').length, zu = b.zuvielZahl;
  if (offen) msg.push(mz(offen, 'Ein Teil der Lösung fehlt noch oder liegt am falschen Ort.', '# Teile der Lösung fehlen noch oder liegen am falschen Ort.'));
  if (art) msg.push(mz(art, 'Ein Teil liegt richtig, aber Linienart, Richtung oder Radius stimmt nicht.', '# Teile liegen richtig, aber Linienart, Richtung oder Radius stimmt nicht.'));
  if (zu) {
    msg.push(mz(zu, 'Ein Element gehört nicht hierhin (orange).', '# Elemente gehören nicht hierhin (orange).'));
    teile.push({ name: mz(zu, '1 Element zu viel', '# Elemente zu viel'), p: -ABZUG * zu, max: 0, warum: 'Im Vergleich orange.' });
  }
  if (b.fehlt) { msg.push('Du hast eine richtige Linie gelöscht.'); teile.push({ name: 'Richtige Linie gelöscht', p: -ABZUG, max: 0, warum: 'Eine vorgegebene Linie war richtig.' }); }
  if (b.leer) { msg.push('Eine Fläche ist schraffiert, die es nicht sein darf.'); teile.push({ name: 'Falsche Fläche schraffiert', p: -ABZUG, max: 0, warum: a.leerT }); }
  return msg.length ? { ok: false, msg: msg.join('<br>'), teile } : { ok: true, teile };
}
