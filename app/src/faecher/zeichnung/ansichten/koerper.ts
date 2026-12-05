// Körper aus Quadern (mit Bohrungen) und ihre Ansichten: echte Normalprojektion, nicht von Hand gezeichnet.
// Sichtbare Kanten = Sprünge der sichtbaren Oberfläche. Verdeckte Kanten = Körperkanten dahinter (Rangordnung: sichtbar vor verdeckt, NA S. 41).
// Koordinaten in mm: x = Breite (nach rechts), y = Tiefe (nach hinten, vorn ist y = 0), z = Höhe (nach oben).
// Bohrungen rechnet die Kantensuche als quadratische Durchbrüche (2r breit). In Ansichten quer zur Bohrung gibt das genau die
// zwei Strichlinien im Abstand 2r, in der Ansicht längs der Bohrung zeichnen wir statt des Quadrats den Kreis.
import { C, LB, el, txt } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';
import type { AnsichtId } from './daten';

type S = SVGSVGElement;
/** Quader [x0, x1, y0, y1, z0, z1] in mm. */
export type Quader = [number, number, number, number, number, number];
/**
 * Durchgangsbohrung. achse z: Mitte (a, b) = (x, y); achse y: (x, z); achse x: (y, z). von/bis = Bereich entlang der Achse.
 */
export interface Loch { achse: 'x' | 'y' | 'z'; a: number; b: number; r: number; von: number; bis: number }
export interface Koerper { id: string; name: string; plus: Quader[]; minus?: Quader[]; loecher?: Loch[] }

// ================================================================= Gitter
interface Gitter { G: [number[], number[], number[]]; n: [number, number, number]; voll: Uint8Array }

const AX = { x: 0, y: 1, z: 2 } as const;
const lochQuader = (l: Loch): Quader => {
  const q: [number, number][] = [[0, 0], [0, 0], [0, 0]];
  const ach = AX[l.achse], andere = [0, 1, 2].filter((i) => i !== ach);
  q[ach] = [l.von, l.bis];
  q[andere[0]] = [l.a - l.r, l.a + l.r];
  q[andere[1]] = [l.b - l.r, l.b + l.r];
  return [q[0][0], q[0][1], q[1][0], q[1][1], q[2][0], q[2][1]];
};

function gitter(k: Koerper, mitLoch: boolean): Gitter {
  const minus = [...(k.minus ?? []), ...(mitLoch ? (k.loecher ?? []).map(lochQuader) : [])];
  const alle = [...k.plus, ...minus];
  const G = [0, 1, 2].map((a) => [...new Set(alle.flatMap((q) => [q[2 * a], q[2 * a + 1]]))].sort((p, q) => p - q)) as [number[], number[], number[]];
  const n = G.map((g) => g.length - 1) as [number, number, number];
  const voll = new Uint8Array(n[0] * n[1] * n[2]);
  const drin = (q: Quader, c: number[]) => c.every((v, a) => v > q[2 * a] && v < q[2 * a + 1]);
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let kk = 0; kk < n[2]; kk++) {
    const c = [(G[0][i] + G[0][i + 1]) / 2, (G[1][j] + G[1][j + 1]) / 2, (G[2][kk] + G[2][kk + 1]) / 2];
    voll[i + n[0] * (j + n[1] * kk)] = k.plus.some((q) => drin(q, c)) && !minus.some((q) => drin(q, c)) ? 1 : 0;
  }
  return { G, n, voll };
}
const istVoll = (g: Gitter, i: number, j: number, k: number) =>
  i >= 0 && j >= 0 && k >= 0 && i < g.n[0] && j < g.n[1] && k < g.n[2] && g.voll[i + g.n[0] * (j + g.n[1] * k)] === 1;

/** Aussenmasse [Breite, Tiefe, Höhe] in mm. */
export function aussenmasse(k: Koerper): [number, number, number] {
  return [0, 1, 2].map((a) => Math.max(...k.plus.map((q) => q[2 * a + 1])) - Math.min(...k.plus.map((q) => q[2 * a]))) as [number, number, number];
}

// ================================================================= Projektion
/** Achsen der Ansicht: u (nach rechts), v (nach oben), w (Tiefe, vom Betrachter weg) als [Körperachse, Vorzeichen]. */
const ACHSEN: Record<AnsichtId, [[number, 1 | -1], [number, 1 | -1], [number, 1 | -1]]> = {
  V: [[0, 1], [2, 1], [1, 1]],
  R: [[0, -1], [2, 1], [1, -1]],
  D: [[0, 1], [1, 1], [2, -1]], // Methode 1: oben in der Draufsicht = hinten
  U: [[0, 1], [1, -1], [2, 1]],
  SL: [[1, -1], [2, 1], [0, 1]], // von links gesehen: vorn ist rechts
  SR: [[1, 1], [2, 1], [0, -1]],
};

export type Art = 'sicht' | 'verdeckt';
/** Strecke in Ansichtskoordinaten (mm, v nach oben). */
export interface Strecke { u1: number; v1: number; u2: number; v2: number; art: Art }
export interface Kreis { u: number; v: number; r: number; art: Art }
export interface Ansicht {
  id: AnsichtId;
  linien: Strecke[];
  /** Mittellinien (schmale Strich-Punktlinie) */
  mitten: Strecke[];
  kreise: Kreis[];
  /** geschnittene Flächen (Rechtecke u0, v0, u1, v1) */
  schnitt: [number, number, number, number][];
  box: { u0: number; u1: number; v0: number; v1: number };
}

/** Schnitt parallel zur Ansichtsebene: w = Lage der Schnittebene (Tiefe), auch abgesetzt: Funktion der Spalte (u-Mitte). */
export interface SchnittOpt { w: number | ((u: number) => number) }

/**
 * Normalprojektion des Körpers in Ansicht a. Mit schnitt: nur der Teil hinter der Schnittebene, Schnittflächen als Rechtecke,
 * keine verdeckten Kanten (TB S. 75). Abgesetzte Schnittebenen ergeben keine Linie an der Umlenkstelle (alle Schnittflächen gleichwertig).
 */
export function ansicht(k: Koerper, a: AnsichtId, o: { schnitt?: SchnittOpt; mitte?: number } = {}): Ansicht {
  const g = gitter(k, true);
  const [au, av, aw] = ACHSEN[a];
  const koord = ([ax, sg]: [number, 1 | -1]) => (sg > 0 ? g.G[ax].slice() : g.G[ax].map((x) => -x).reverse());
  const U = koord(au), V = koord(av), W = koord(aw);
  const nu = U.length - 1, nv = V.length - 1, nw = W.length - 1;
  const idx = (i: number, n: number, sg: 1 | -1) => (sg > 0 ? i : n - 1 - i);
  const occ = (iu: number, iv: number, iw: number) => {
    if (iu < 0 || iv < 0 || iw < 0 || iu >= nu || iv >= nv || iw >= nw) return false;
    const c = [0, 0, 0];
    c[au[0]] = idx(iu, nu, au[1]); c[av[0]] = idx(iv, nv, av[1]); c[aw[0]] = idx(iw, nw, aw[1]);
    return istVoll(g, c[0], c[1], c[2]);
  };
  // Zustand jeder Spalte: leer, Fläche in Tiefe w, oder Schnittfläche
  type Z = { t: 'leer' } | { t: 'f'; w: number } | { t: 's' };
  const wSchnitt = (iu: number) => {
    const s = o.schnitt!.w;
    return typeof s === 'number' ? s : s((U[iu] + U[iu + 1]) / 2);
  };
  const zustand: Z[][] = [];
  for (let iu = 0; iu < nu; iu++) {
    zustand.push([]);
    for (let iv = 0; iv < nv; iv++) {
      let z: Z = { t: 'leer' };
      let start = 0;
      if (o.schnitt) {
        const ws = wSchnitt(iu);
        const iw = W.findIndex((w, i) => i < nw && w < ws && W[i + 1] > ws);
        if (iw >= 0 && occ(iu, iv, iw)) z = { t: 's' };
        start = iw < 0 ? (ws <= W[0] ? 0 : nw) : iw + 1;
      }
      if (z.t === 'leer') for (let iw = start; iw < nw; iw++) if (occ(iu, iv, iw)) { z = { t: 'f', w: W[iw] }; break; }
      zustand[iu].push(z);
    }
  }
  const zs = (iu: number, iv: number): Z => (iu < 0 || iv < 0 || iu >= nu || iv >= nv ? { t: 'leer' } : zustand[iu][iv]);
  const gleich = (p: Z, q: Z) => p.t === q.t && (p.t !== 'f' || p.w === (q as { w: number }).w);
  // Kante in Tiefe iw zwischen zwei Spalten? (4 Zellen um die Kante: 1 oder 3 voll, oder 2 über Eck)
  const knick = (a0: [number, number], b0: [number, number]) => {
    for (let iw = 0; iw <= nw; iw++) {
      const p = occ(a0[0], a0[1], iw - 1), q = occ(a0[0], a0[1], iw), r = occ(b0[0], b0[1], iw - 1), t = occ(b0[0], b0[1], iw);
      const n = +p + +q + +r + +t;
      if (n === 1 || n === 3 || (n === 2 && ((p && t) || (q && r)))) return true;
    }
    return false;
  };
  const roh: Strecke[] = [];
  // senkrechte Grenzen
  for (let b = 0; b <= nu; b++) for (let iv = 0; iv < nv; iv++) {
    const A = zs(b - 1, iv), B = zs(b, iv);
    let art: Art | null = gleich(A, B) ? null : 'sicht';
    if (!art && !o.schnitt && knick([b - 1, iv], [b, iv])) art = 'verdeckt';
    if (art) roh.push({ u1: U[b], v1: V[iv], u2: U[b], v2: V[iv + 1], art });
  }
  // waagrechte Grenzen
  for (let b = 0; b <= nv; b++) for (let iu = 0; iu < nu; iu++) {
    const A = zs(iu, b - 1), B = zs(iu, b);
    let art: Art | null = gleich(A, B) ? null : 'sicht';
    if (!art && !o.schnitt && knick([iu, b - 1], [iu, b])) art = 'verdeckt';
    if (art) roh.push({ u1: U[iu], v1: V[b], u2: U[iu + 1], v2: V[b], art });
  }
  // Bohrungen
  const kreise: Kreis[] = [], mitten: Strecke[] = [];
  const map = (ax: number, wert: number, [a0, sg]: [number, 1 | -1]) => (a0 === ax ? sg * wert : NaN);
  const ueber = o.mitte ?? 3; // Mittellinie ragt etwa 3 mm über
  const sperre: ((s: Strecke) => boolean)[] = [];
  for (const l of k.loecher ?? []) {
    const ach = AX[l.achse], andere = [0, 1, 2].filter((i) => i !== ach);
    const pos = (ax: number, wert: number): [number, number] => {
      const u = map(ax, wert, au), v = map(ax, wert, av);
      return [u, v];
    };
    const p1 = pos(andere[0], l.a), p2 = pos(andere[1], l.b);
    const uc = isNaN(p1[0]) ? p2[0] : p1[0], vc = isNaN(p1[1]) ? p2[1] : p1[1];
    if (aw[0] === ach) {
      // Blick längs der Bohrung: Kreis statt Quadrat
      const u0 = uc - l.r, u1 = uc + l.r, v0 = vc - l.r, v1 = vc + l.r, e = 1e-6;
      sperre.push((s) => (s.u1 === s.u2 && (Math.abs(s.u1 - u0) < e || Math.abs(s.u1 - u1) < e) && Math.min(s.v1, s.v2) >= v0 - e && Math.max(s.v1, s.v2) <= v1 + e)
        || (s.v1 === s.v2 && (Math.abs(s.v1 - v0) < e || Math.abs(s.v1 - v1) < e) && Math.min(s.u1, s.u2) >= u0 - e && Math.max(s.u1, s.u2) <= u1 + e));
      // Tiefenbereich der Bohrung in Blickrichtung
      const w0 = Math.min(aw[1] * l.von, aw[1] * l.bis), w1 = Math.max(aw[1] * l.von, aw[1] * l.bis);
      const iuR = U.findIndex((x, i) => i < nu && x < u1 + 0.01 && U[i + 1] > u1 + 0.01), ivM = V.findIndex((x, i) => i < nv && x < vc && V[i + 1] > vc);
      const iuL = U.findIndex((x, i) => i < nu && x < u0 - 0.01 && U[i + 1] > u0 - 0.01);
      const nb = [zs(iuR, ivM), zs(iuL, ivM)];
      // sichtbar, wenn die vorderste Fläche gleich neben der Bohrung im Bereich der Bohrung liegt (dort beginnt sie)
      const sichtbar = nb.some((z) => (z.t === 'f' && z.w >= w0 - 1e-6 && z.w <= w1 + 1e-6) || z.t === 's');
      // im Schnitt keine verdeckten Kreise
      if (sichtbar || !o.schnitt) kreise.push({ u: uc, v: vc, r: l.r, art: sichtbar ? 'sicht' : 'verdeckt' });
      const m = l.r + ueber;
      mitten.push({ u1: uc - m, v1: vc, u2: uc + m, v2: vc, art: 'sicht' }, { u1: uc, v1: vc - m, u2: uc, v2: vc + m, art: 'sicht' });
    } else {
      // quer zur Bohrung: Mittellinie entlang der Achse
      const lauf = au[0] === ach ? 'u' : 'v';
      const sg = lauf === 'u' ? au[1] : av[1];
      const t0 = Math.min(sg * l.von, sg * l.bis) - ueber, t1 = Math.max(sg * l.von, sg * l.bis) + ueber;
      if (lauf === 'u') mitten.push({ u1: t0, v1: vc, u2: t1, v2: vc, art: 'sicht' });
      else mitten.push({ u1: uc, v1: t0, u2: uc, v2: t1, art: 'sicht' });
    }
  }
  const gesperrt = (s: Strecke) => sperre.some((f) => f(s));
  // Schnittflächen
  const schnitt: [number, number, number, number][] = [];
  if (o.schnitt) for (let iu = 0; iu < nu; iu++) for (let iv = 0; iv < nv; iv++) if (zustand[iu][iv].t === 's') schnitt.push([U[iu], V[iv], U[iu + 1], V[iv + 1]]);
  return {
    id: a,
    linien: verbinden(roh.filter((s) => !gesperrt(s))),
    mitten,
    kreise,
    schnitt,
    box: { u0: U[0], u1: U[nu], v0: V[0], v1: V[nv] },
  };
}

/** Gleichartige Teilstrecken auf einer Geraden zu einer Linie verbinden (damit das Strichmuster durchläuft). */
export function verbinden(roh: Strecke[]): Strecke[] {
  const grp = new Map<string, Strecke[]>();
  for (const s of roh) {
    const senk = s.u1 === s.u2;
    const key = `${senk ? 'u' : 'v'}${senk ? s.u1 : s.v1}${s.art}`;
    const n = senk ? { ...s, v1: Math.min(s.v1, s.v2), v2: Math.max(s.v1, s.v2) } : { ...s, u1: Math.min(s.u1, s.u2), u2: Math.max(s.u1, s.u2) };
    (grp.get(key) ?? grp.set(key, []).get(key)!).push(n);
  }
  const out: Strecke[] = [];
  for (const g of grp.values()) {
    const senk = g[0].u1 === g[0].u2;
    g.sort((p, q) => (senk ? p.v1 - q.v1 : p.u1 - q.u1));
    let cur = { ...g[0] };
    for (const s of g.slice(1)) {
      if (senk && Math.abs(s.v1 - cur.v2) < 1e-6) cur.v2 = s.v2;
      else if (!senk && Math.abs(s.u1 - cur.u2) < 1e-6) cur.u2 = s.u2;
      else { out.push(cur); cur = { ...s }; }
    }
    out.push(cur);
  }
  return out.sort((p, q) => p.u1 - q.u1 || p.v1 - q.v1 || p.u2 - q.u2 || p.v2 - q.v2 || (p.art < q.art ? -1 : p.art > q.art ? 1 : 0));
}

/** Kennung einer Ansicht (zum Vergleichen: gleiche Kennung = gleiches Bild). */
export function kennung(a: Ansicht): string {
  const r = (x: number) => Math.round(x * 100) / 100;
  const l = a.linien.map((s) => `${s.art[0]}${r(s.u1)},${r(s.v1)},${r(s.u2)},${r(s.v2)}`).sort();
  const k = a.kreise.map((c) => `${c.art[0]}${r(c.u)},${r(c.v)},${r(c.r)}`).sort();
  return [r(a.box.u0), r(a.box.u1), r(a.box.v0), r(a.box.v1), ...l, '|', ...k].join(' ');
}

/** Ansicht waagrecht gespiegelt (z. B. Seitenansicht von rechts statt von links). */
export function gespiegelt(a: Ansicht): Ansicht {
  const m = (u: number) => a.box.u0 + a.box.u1 - u;
  return {
    ...a,
    linien: verbinden(a.linien.map((s) => ({ ...s, u1: m(s.u2), u2: m(s.u1) }))),
    mitten: a.mitten.map((s) => ({ ...s, u1: m(s.u2), u2: m(s.u1) })),
    kreise: a.kreise.map((c) => ({ ...c, u: m(c.u) })),
    schnitt: a.schnitt.map(([u0, v0, u1, v1]) => [m(u1), v0, m(u0), v1]),
  };
}

// ================================================================= Zeichnen
export interface Stil {
  /** Breite der schmalen Linie in Bildeinheiten (breit = 2 · ds, NA Tab. 40/1). */
  ds?: number;
  /** Farbe aller Linien (Fehlerbilder, Lösung) */
  farbe?: string;
  /** Schraffur-Muster (url(#…)) für Schnittflächen */
  schraffur?: string;
  ohneMitte?: boolean;
}

/** Zeichnet die Ansicht. (x0, y0) = links oben, m = Bildeinheiten pro mm. Gibt Breite und Höhe in Bildeinheiten zurück. */
export function zeichne(s: S, a: Ansicht, x0: number, y0: number, m: number, st: Stil = {}): { w: number; h: number } {
  const ds = st.ds ?? LB.schmal, PM = 2.2 * ds;
  const X = (u: number) => x0 + (u - a.box.u0) * m, Y = (v: number) => y0 + (a.box.v1 - v) * m;
  for (const [u0, v0, u1, v1] of a.schnitt) {
    s.append(el('rect', { x: X(u0) - 0.3, y: Y(v1) - 0.3, width: (u1 - u0) * m + 0.6, height: (v1 - v0) * m + 0.6, fill: st.schraffur ?? '#ddd' }));
  }
  if (!st.ohneMitte) for (const l of a.mitten) linie(s, '04.1', X(l.u1), Y(l.v1), X(l.u2), Y(l.v2), { ds, punktMin: PM, farbe: st.farbe });
  for (const art of ['verdeckt', 'sicht'] as Art[]) {
    for (const l of a.linien.filter((x) => x.art === art)) linie(s, art === 'sicht' ? '01.2' : '02.1', X(l.u1), Y(l.v1), X(l.u2), Y(l.v2), { ds, farbe: st.farbe });
    for (const c of a.kreise.filter((x) => x.art === art)) {
      s.append(el('circle', {
        cx: X(c.u), cy: Y(c.v), r: c.r * m, fill: 'none', stroke: st.farbe ?? C.INK, 'stroke-width': art === 'sicht' ? 2 * ds : ds,
        ...(art === 'verdeckt' ? { 'stroke-dasharray': `${12 * ds} ${3 * ds}` } : {}),
      }));
    }
  }
  return { w: (a.box.u1 - a.box.u0) * m, h: (a.box.v1 - a.box.v0) * m };
}

/** Schraffur nach NA S. 53: schmale Volllinien unter 45°. abstand in Bildeinheiten, winkel 45 oder −45. */
export function schraffurMuster(s: S, name: string, o: { abstand?: number; winkel?: number; ds?: number; farbe?: string } = {}): string {
  const id = `${s.getAttribute('data-mid')}${name}`;
  const a = o.abstand ?? 8;
  if (!s.querySelector(`#${id}`)) {
    // Muster gedreht: senkrechte Linie im Muster wird nach der Drehung zur 45°-Linie
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: a, height: a, patternTransform: `rotate(${o.winkel ?? 45})` },
      el('rect', { width: a, height: a, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: a, stroke: o.farbe ?? C.INK, 'stroke-width': o.ds ?? LB.schmal })));
  }
  return `url(#${id})`;
}

// ================================================================= Isometrie
const COS30 = Math.cos(Math.PI / 6), SIN30 = 0.5;
/** Isometrische Projektion (TB S. 70): x nach rechts oben 30°, y nach links oben 30°, z senkrecht. Blick von vorn links oben. */
export const iso = (x: number, y: number, z: number): [number, number] => [(x - y) * COS30, -((x + y) * SIN30 + z)];

const FARBE = { oben: '#e4edf7', vorn: '#b7d0ea', links: '#8eb2d9', loch: '#3d4b5c' };

export interface IsoOpt {
  /** Blickpfeile mit Buchstaben, z. B. { V: 'V', D: 'D' } oder { V: 'a', … } */
  pfeile?: Partial<Record<AnsichtId, string>>;
  /** Kantenfarbe */
  kante?: string;
}

/** Rahmen des isometrischen Bildes (ohne Pfeile) in Bildeinheiten relativ zum Ursprung, bei Massstab m. */
export function isoRahmen(k: Koerper, m: number) {
  const [b, t, h] = aussenmasse(k);
  const pts = [[0, 0, 0], [b, 0, 0], [0, t, 0], [b, t, 0], [0, 0, h], [b, 0, h], [0, t, h], [b, t, h]].map(([x, y, z]) => iso(x, y, z));
  return { x0: Math.min(...pts.map((p) => p[0])) * m, x1: Math.max(...pts.map((p) => p[0])) * m, y0: Math.min(...pts.map((p) => p[1])) * m, y1: Math.max(...pts.map((p) => p[1])) * m };
}

/** Körper isometrisch: (ox, oy) = Bildpunkt der Ecke (0, 0, 0), m = Bildeinheiten pro mm. */
export function isometrie(s: S, k: Koerper, ox: number, oy: number, m: number, o: IsoOpt = {}) {
  const g = gitter(k, false);
  const P = (x: number, y: number, z: number) => { const [a, b] = iso(x, y, z); return [ox + a * m, oy + b * m] as [number, number]; };
  const pfad = (pts: [number, number, number][]) => 'M' + pts.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' L') + ' Z';
  const [B, T, H] = aussenmasse(k);
  /** Höhe des Materials an der Stelle (x, y) in mm (oberste volle Zelle). */
  const hoehe = (x: number, y: number) => {
    const i = g.G[0].findIndex((v, n) => n < g.n[0] && v <= x && g.G[0][n + 1] > x), j = g.G[1].findIndex((v, n) => n < g.n[1] && v <= y && g.G[1][n + 1] > y);
    if (i < 0 || j < 0) return 0;
    for (let kk = g.n[2] - 1; kk >= 0; kk--) if (istVoll(g, i, j, kk)) return g.G[2][kk + 1];
    return 0;
  };
  const pfeil = (id: AnsichtId, txtLabel: string) => {
    const L = 22, xm = B / 2, ym = T / 2;
    // Pfeil zielt auf halbe Höhe des Materials am jeweiligen Rand (so trifft er eine Fläche des Körpers)
    const zh = (x: number, y: number) => { const h = hoehe(x, y); return h > 0 ? h / 2 : H / 2; };
    const def: Record<AnsichtId, [[number, number, number], [number, number, number]]> = {
      V: [[xm, -L, zh(xm, 0.01)], [xm, -3, zh(xm, 0.01)]], SL: [[-L, ym, zh(0.01, ym)], [-3, ym, zh(0.01, ym)]], D: [[xm, ym, H + L], [xm, ym, H + 3]],
      SR: [[B + L, ym, zh(B - 0.01, ym)], [B + 3, ym, zh(B - 0.01, ym)]], R: [[xm, T + L, zh(xm, T - 0.01)], [xm, T + 3, zh(xm, T - 0.01)]], U: [[xm, ym, -L], [xm, ym, -3]],
    };
    const [a, b] = def[id];
    const pa = P(...a), pb = P(...b);
    const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), ux = (pb[0] - pa[0]) / len, uy = (pb[1] - pa[1]) / len;
    const sp = 11, br = 4.5;
    s.append(el('line', { x1: pa[0], y1: pa[1], x2: pb[0] - ux * sp, y2: pb[1] - uy * sp, stroke: C.L, 'stroke-width': 2.4 }));
    s.append(el('path', { d: `M${pb[0]},${pb[1]} L${pb[0] - ux * sp - uy * br},${pb[1] - uy * sp + ux * br} L${pb[0] - ux * sp + uy * br},${pb[1] - uy * sp - ux * br} Z`, fill: C.L }));
    // Buchstabe hinter dem Pfeilende
    txt(s, pa[0] - ux * 14, pa[1] - uy * 14 + 7, txtLabel, { 'font-size': 20, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
  };
  const hinten: AnsichtId[] = ['SR', 'R', 'U'], vorn: AnsichtId[] = ['V', 'SL', 'D'];
  for (const id of hinten) if (o.pfeile?.[id]) pfeil(id, o.pfeile[id]!);
  // Zellen von hinten nach vorn: Blickrichtung (+x, +y, −z), weiter hinten = grössere Summe i + j − k
  const zellen: [number, number, number][] = [];
  for (let i = 0; i < g.n[0]; i++) for (let j = 0; j < g.n[1]; j++) for (let kk = 0; kk < g.n[2]; kk++) if (istVoll(g, i, j, kk)) zellen.push([i, j, kk]);
  zellen.sort((p, q) => q[0] + q[1] - q[2] - (p[0] + p[1] - p[2]));
  const kante = o.kante ?? C.INK;
  const loecher = k.loecher ?? [];
  for (const [i, j, kk] of zellen) {
    const x0 = g.G[0][i], x1 = g.G[0][i + 1], y0 = g.G[1][j], y1 = g.G[1][j + 1], z0 = g.G[2][kk], z1 = g.G[2][kk + 1];
    const v = (a: number, b: number, c: number) => istVoll(g, a, b, c);
    const flaechen: { n: string; pts: [number, number, number][]; kanten: [[number, number, number], [number, number, number], boolean][] }[] = [];
    // Kante zeichnen, ausser die Fläche läuft eben weiter (Nachbar voll und dessen Nachbar in Normalenrichtung leer)
    const flach = (d: [number, number, number], n: [number, number, number]) => v(i + d[0], j + d[1], kk + d[2]) && !v(i + d[0] + n[0], j + d[1] + n[1], kk + d[2] + n[2]);
    if (!v(i, j - 1, kk)) { // vorn
      const n: [number, number, number] = [0, -1, 0];
      flaechen.push({ n: 'vorn', pts: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], kanten: [
        [[x0, y0, z0], [x1, y0, z0], !flach([0, 0, -1], n)], [[x1, y0, z0], [x1, y0, z1], !flach([1, 0, 0], n)],
        [[x0, y0, z1], [x1, y0, z1], !flach([0, 0, 1], n)], [[x0, y0, z0], [x0, y0, z1], !flach([-1, 0, 0], n)]] });
    }
    if (!v(i - 1, j, kk)) { // links
      const n: [number, number, number] = [-1, 0, 0];
      flaechen.push({ n: 'links', pts: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], kanten: [
        [[x0, y0, z0], [x0, y1, z0], !flach([0, 0, -1], n)], [[x0, y1, z0], [x0, y1, z1], !flach([0, 1, 0], n)],
        [[x0, y0, z1], [x0, y1, z1], !flach([0, 0, 1], n)], [[x0, y0, z0], [x0, y0, z1], !flach([0, -1, 0], n)]] });
    }
    if (!v(i, j, kk + 1)) { // oben
      const n: [number, number, number] = [0, 0, 1];
      flaechen.push({ n: 'oben', pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], kanten: [
        [[x0, y0, z1], [x1, y0, z1], !flach([0, -1, 0], n)], [[x1, y0, z1], [x1, y1, z1], !flach([1, 0, 0], n)],
        [[x0, y1, z1], [x1, y1, z1], !flach([0, 1, 0], n)], [[x0, y0, z1], [x0, y1, z1], !flach([-1, 0, 0], n)]] });
    }
    for (const f of flaechen) {
      const farbe = FARBE[f.n as keyof typeof FARBE];
      s.append(el('path', { d: pfad(f.pts), fill: farbe, stroke: farbe, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }));
    }
    for (const f of flaechen) for (const [a, b, zeigen] of f.kanten) if (zeigen) {
      const pa = P(...a), pb = P(...b);
      s.append(el('line', { x1: pa[0], y1: pa[1], x2: pb[0], y2: pb[1], stroke: kante, 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
    }
    // Bohrungen, die in einer gezeichneten Fläche dieser Zelle beginnen
    for (const l of loecher) {
      const ellipse = (pkt: (t: number) => [number, number, number]) => {
        const pts: string[] = [];
        for (let t = 0; t < 48; t++) pts.push(P(...pkt((t / 48) * 2 * Math.PI)).map((q) => q.toFixed(1)).join(','));
        s.append(el('path', { d: 'M' + pts.join(' L') + ' Z', fill: FARBE.loch, stroke: kante, 'stroke-width': 1.6 }));
      };
      if (l.achse === 'z' && flaechen.some((f) => f.n === 'oben') && l.bis === z1 && l.a > x0 && l.a < x1 && l.b > y0 && l.b < y1)
        ellipse((t) => [l.a + l.r * Math.cos(t), l.b + l.r * Math.sin(t), z1]);
      if (l.achse === 'y' && flaechen.some((f) => f.n === 'vorn') && l.von === y0 && l.a > x0 && l.a < x1 && l.b > z0 && l.b < z1)
        ellipse((t) => [l.a + l.r * Math.cos(t), y0, l.b + l.r * Math.sin(t)]);
      if (l.achse === 'x' && flaechen.some((f) => f.n === 'links') && l.von === x0 && l.a > y0 && l.a < y1 && l.b > z0 && l.b < z1)
        ellipse((t) => [x0, l.a + l.r * Math.cos(t), l.b + l.r * Math.sin(t)]);
    }
  }
  for (const id of vorn) if (o.pfeile?.[id]) pfeil(id, o.pfeile[id]!);
}

// ================================================================= Körper-Sammlung
/** Gleicher Körper, in x gespiegelt (links ↔ rechts). */
export function spiegelX(k: Koerper, id = k.id + '-sx'): Koerper {
  const [B] = aussenmasse(k);
  const q = (a: Quader): Quader => [B - a[1], B - a[0], a[2], a[3], a[4], a[5]];
  return { id, name: k.name, plus: k.plus.map(q), minus: k.minus?.map(q), loecher: k.loecher?.map((l) => (l.achse === 'x' ? { ...l, von: B - l.bis, bis: B - l.von } : { ...l, a: B - l.a })) };
}
/** Gleicher Körper, in y gespiegelt (vorn ↔ hinten). */
export function spiegelY(k: Koerper, id = k.id + '-sy'): Koerper {
  const [, T] = aussenmasse(k);
  const q = (a: Quader): Quader => [a[0], a[1], T - a[3], T - a[2], a[4], a[5]];
  return {
    id, name: k.name, plus: k.plus.map(q), minus: k.minus?.map(q),
    loecher: k.loecher?.map((l) => (l.achse === 'y' ? { ...l, von: T - l.bis, bis: T - l.von } : l.achse === 'z' ? { ...l, b: T - l.b } : { ...l, a: T - l.a })),
  };
}

/** Eigene Übungskörper (Masse in mm). varianten: ähnliche Körper für falsche Antworten. */
export const KOERPER: (Koerper & { varianten: Koerper[] })[] = [
  {
    id: 'winkel', name: 'Winkel mit Bohrung',
    plus: [[0, 60, 0, 40, 0, 10], [0, 15, 0, 40, 10, 45]],
    loecher: [{ achse: 'z', a: 40, b: 20, r: 6, von: 0, bis: 10 }],
    varianten: [
      { id: 'winkel-v1', name: '', plus: [[0, 60, 0, 40, 0, 10], [0, 15, 0, 20, 10, 45]], loecher: [{ achse: 'z', a: 40, b: 20, r: 6, von: 0, bis: 10 }] },
      { id: 'winkel-v2', name: '', plus: [[0, 60, 0, 40, 0, 10], [0, 15, 0, 40, 10, 45]] },
      { id: 'winkel-v3', name: '', plus: [[0, 60, 0, 40, 0, 10], [0, 15, 20, 40, 10, 45]], loecher: [{ achse: 'z', a: 40, b: 20, r: 6, von: 0, bis: 10 }] },
    ],
  },
  {
    id: 'stufe', name: 'Stufenblock',
    plus: [[0, 60, 0, 40, 0, 40]], minus: [[30, 60, 0, 40, 20, 40]],
    varianten: [
      { id: 'stufe-v1', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[30, 60, 0, 20, 20, 40]] },
      { id: 'stufe-v2', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[30, 60, 20, 40, 20, 40]] },
      { id: 'stufe-v3', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[30, 60, 0, 40, 25, 40], [45, 60, 0, 40, 10, 25]] },
    ],
  },
  {
    id: 'nut', name: 'Block mit Nut',
    plus: [[0, 60, 0, 40, 0, 30]], minus: [[20, 40, 0, 40, 15, 30]],
    varianten: [
      { id: 'nut-v1', name: '', plus: [[0, 60, 0, 40, 0, 30]], minus: [[0, 60, 15, 25, 15, 30]] },
      { id: 'nut-v2', name: '', plus: [[0, 60, 0, 40, 0, 30]], minus: [[20, 40, 0, 20, 15, 30]] },
      { id: 'nut-v3', name: '', plus: [[0, 60, 0, 40, 0, 30]], minus: [[20, 40, 0, 40, 15, 30], [20, 40, 30, 40, 0, 15]] },
    ],
  },
  {
    id: 'absatz', name: 'Block mit Absatz',
    plus: [[0, 60, 0, 40, 0, 40]], minus: [[0, 60, 0, 20, 25, 40]],
    loecher: [{ achse: 'z', a: 30, b: 10, r: 5, von: 0, bis: 25 }],
    varianten: [
      { id: 'absatz-v1', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[0, 60, 20, 40, 25, 40]], loecher: [{ achse: 'z', a: 30, b: 30, r: 5, von: 0, bis: 25 }] },
      { id: 'absatz-v2', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[0, 30, 0, 20, 25, 40]], loecher: [{ achse: 'z', a: 15, b: 10, r: 5, von: 0, bis: 25 }] },
      { id: 'absatz-v3', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[0, 60, 0, 20, 25, 40]] },
    ],
  },
  {
    id: 'lagerbock', name: 'Lagerbock',
    plus: [[0, 60, 0, 40, 0, 10], [20, 40, 0, 40, 10, 45]],
    loecher: [{ achse: 'y', a: 30, b: 30, r: 6, von: 0, bis: 40 }],
    varianten: [
      { id: 'lagerbock-v1', name: '', plus: [[0, 60, 0, 40, 0, 10], [20, 40, 0, 20, 10, 45]], loecher: [{ achse: 'y', a: 30, b: 30, r: 6, von: 0, bis: 20 }] },
      { id: 'lagerbock-v2', name: '', plus: [[0, 60, 0, 40, 0, 10], [0, 20, 0, 40, 10, 45]], loecher: [{ achse: 'y', a: 10, b: 30, r: 6, von: 0, bis: 40 }] },
      { id: 'lagerbock-v3', name: '', plus: [[0, 60, 0, 40, 0, 10], [20, 40, 0, 40, 10, 45]] },
    ],
  },
  {
    id: 'gabel', name: 'Gabel',
    plus: [[0, 60, 0, 40, 0, 30]], minus: [[20, 40, 0, 25, 0, 30]],
    varianten: [
      { id: 'gabel-v1', name: '', plus: [[0, 60, 0, 40, 0, 30]], minus: [[20, 40, 15, 40, 0, 30]] },
      { id: 'gabel-v2', name: '', plus: [[0, 60, 0, 40, 0, 30]], minus: [[20, 40, 0, 25, 15, 30]] },
      { id: 'gabel-v3', name: '', plus: [[0, 60, 0, 40, 0, 30]], minus: [[0, 20, 0, 25, 0, 30]] },
    ],
  },
  {
    id: 'ecke', name: 'Block mit Ausklinkung',
    plus: [[0, 60, 0, 40, 0, 40]], minus: [[40, 60, 0, 20, 20, 40]],
    varianten: [
      { id: 'ecke-v1', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[40, 60, 20, 40, 20, 40]] },
      { id: 'ecke-v2', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[0, 20, 0, 20, 20, 40]] },
      { id: 'ecke-v3', name: '', plus: [[0, 60, 0, 40, 0, 40]], minus: [[40, 60, 0, 20, 0, 40]] },
    ],
  },
  {
    id: 'platte', name: 'Platte mit Zapfen',
    plus: [[0, 60, 0, 40, 0, 10], [35, 55, 10, 30, 10, 35]],
    loecher: [{ achse: 'z', a: 15, b: 20, r: 5, von: 0, bis: 10 }],
    varianten: [
      { id: 'platte-v1', name: '', plus: [[0, 60, 0, 40, 0, 10], [35, 55, 0, 20, 10, 35]], loecher: [{ achse: 'z', a: 15, b: 20, r: 5, von: 0, bis: 10 }] },
      { id: 'platte-v2', name: '', plus: [[0, 60, 0, 40, 0, 10], [5, 25, 10, 30, 10, 35]], loecher: [{ achse: 'z', a: 45, b: 20, r: 5, von: 0, bis: 10 }] },
      { id: 'platte-v3', name: '', plus: [[0, 60, 0, 40, 0, 10], [35, 55, 10, 30, 10, 25]], loecher: [{ achse: 'z', a: 15, b: 20, r: 5, von: 0, bis: 10 }] },
    ],
  },
];
export const koerper = (id: string) => KOERPER.find((k) => k.id === id)!;
