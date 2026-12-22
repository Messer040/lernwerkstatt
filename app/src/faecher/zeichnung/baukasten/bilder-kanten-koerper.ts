// Körpermodell für «Kanten ergänzen: Körper»: ebene Flächen beliebiger Neigung (Schräge, Schwalbenschwanz) und Bohrungen.
// Ergänzt ansichten/koerper.ts (nur Quader). Körper = konvexe Prismen plus/minus. Kanten = Schnittlinien der Ebenen, an denen
// die Oberfläche knickt. Sichtbar oder verdeckt entscheidet der Sehstrahl, nie von Hand. Fallen beide zusammen, gilt die sichtbare (NA S. 41).
// Koordinaten in mm: x nach rechts, y nach hinten (vorn = 0), z nach oben.
// Referenz: K0891 (Block mit Schwalbenschwanznut, zwei Ansichten und Raumbild), K1040 (Bohrungen mit verdeckten Kanten und Achsen).
import type { Kante, KantenArt, KantenAsk } from '../../../core/types';
import { zeichneStrich } from '../../../core/ui/baukasten';
import { C, LB, blatt, el, line, txt } from '../../../core/draw/svg';

type V3 = [number, number, number];
type P2 = [number, number];
interface Ebene { n: V3; d: number }
export type Achse = 'x' | 'y' | 'z';
/** Bohrung: Mitte (a, b) in den zwei anderen Achsen (Reihenfolge x, y, z), von/bis entlang der Achse. */
export interface Bohrung { achse: Achse; a: number; b: number; r: number; von: number; bis: number }
export interface Teil3D { plus: Ebene[][]; minus: Ebene[][]; loecher: Bohrung[]; mass: V3 }
export type Sicht = 'V' | 'SL' | 'D';

const AX = { x: 0, y: 1, z: 2 } as const;
const andere = (a: Achse) => [0, 1, 2].filter((i) => i !== AX[a]);
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kreuz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const plus = (p: V3, t: number, r: V3): V3 => [p[0] + t * r[0], p[1] + t * r[1], p[2] + t * r[2]];

/** Prisma entlang einer Achse. profil = konvexes Vieleck in den zwei anderen Achsen (Reihenfolge x, y, z). */
export function prisma(achse: Achse, profil: P2[], von: number, bis: number): Ebene[] {
  const [i, j] = andere(achse), k = AX[achse];
  const m: P2 = [profil.reduce((s, p) => s + p[0], 0) / profil.length, profil.reduce((s, p) => s + p[1], 0) / profil.length];
  const out: Ebene[] = profil.map((p, q) => {
    const r = profil[(q + 1) % profil.length], n: V3 = [0, 0, 0];
    n[i] = r[1] - p[1]; n[j] = p[0] - r[0];
    let e = norm(n);
    if (e[i] * (m[0] - p[0]) + e[j] * (m[1] - p[1]) > 0) e = [-e[0], -e[1], -e[2]];
    return { n: e, d: e[i] * p[0] + e[j] * p[1] };
  });
  const a: V3 = [0, 0, 0], b: V3 = [0, 0, 0];
  a[k] = 1; b[k] = -1;
  return [...out, { n: a, d: bis }, { n: b, d: -von }];
}
export const quader = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  prisma('z', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1);

const imLoch = (l: Bohrung, p: V3) => {
  const [i, j] = andere(l.achse), t = p[AX[l.achse]];
  return t > l.von && t < l.bis && Math.hypot(p[i] - l.a, p[j] - l.b) < l.r;
};
const imKonvex = (e: Ebene[], p: V3) => e.every((q) => dot(q.n, p) < q.d);
const drin = (t: Teil3D, p: V3) => t.plus.some((e) => imKonvex(e, p)) && !t.minus.some((e) => imKonvex(e, p)) && !t.loecher.some((l) => imLoch(l, p));

/** Alle geraden Körperkanten (Bohrungen kommen je Ansicht dazu). */
export function koerperkanten(t: Teil3D): [V3, V3][] {
  const eb: Ebene[] = [];
  for (const e of [...t.plus, ...t.minus].flat())
    if (!eb.some((q) => { const s = dot(q.n, e.n); return Math.abs(Math.abs(s) - 1) < 1e-9 && Math.abs(q.d * Math.sign(s) - e.d) < 1e-6; })) eb.push(e);
  const out: [V3, V3][] = [], da = new Set<string>();
  for (let i = 0; i < eb.length; i++) for (let j = i + 1; j < eb.length; j++) {
    const roh = kreuz(eb[i].n, eb[j].n);
    if (Math.hypot(...roh) < 1e-6) continue;
    const r = norm(roh), g = dot(eb[i].n, eb[j].n), det = 1 - g * g;
    const a = (eb[i].d - g * eb[j].d) / det, b = (eb[j].d - g * eb[i].d) / det;
    const p0 = plus(plus([0, 0, 0], a, eb[i].n), b, eb[j].n);
    const ts = eb.flatMap((e) => { const c = dot(e.n, r); return Math.abs(c) < 1e-6 ? [] : [(e.d - dot(e.n, p0)) / c]; }).sort((x, y) => x - y);
    const q1 = eb[i].n, q2 = kreuz(r, q1);
    for (let k = 1; k < ts.length; k++) {
      if (ts[k] - ts[k - 1] < 1e-6) continue;
      const m = plus(p0, (ts[k] + ts[k - 1]) / 2, r);
      // Ring um die Kante: Ist genau eine zusammenhängende Hälfte voll, läuft die Fläche eben weiter (keine Kante).
      const N = 48, v: boolean[] = [];
      for (let n = 0; n < N; n++) { const w = ((n + 0.5) / N) * 2 * Math.PI; v.push(drin(t, plus(plus(m, 0.05 * Math.cos(w), q1), 0.05 * Math.sin(w), q2))); }
      const voll = v.filter(Boolean).length, wechsel = v.filter((x, n) => x !== v[(n + 1) % N]).length;
      if (!wechsel || (wechsel === 2 && voll === N / 2)) continue;
      const A = plus(p0, ts[k - 1], r), B = plus(p0, ts[k], r);
      const key = [A, B].map((p) => p.map((x) => (Math.round(x * 100) / 100 || 0).toFixed(2)).join()).sort().join('|');
      if (!da.has(key)) { da.add(key); out.push([A, B]); }
    }
  }
  return out;
}

// ---------- Projektion ----------
/** Zeilen: u nach rechts, v nach oben, w = Tiefe (vom Auge weg). SL = Blick von links: vorn liegt rechts. */
const MATRIX: Record<Sicht | 'iso', [V3, V3, V3]> = {
  V: [[1, 0, 0], [0, 0, 1], [0, 1, 0]],
  SL: [[0, -1, 0], [0, 0, 1], [1, 0, 0]],
  D: [[1, 0, 0], [0, 1, 0], [0, 0, -1]],
  iso: [[Math.sqrt(3) / 2, -Math.sqrt(3) / 2, 0], [0.5, 0.5, 1], [1, 1, -1]],
};
const inverse = ([a, b, c]: [V3, V3, V3]): [V3, V3, V3] => {
  const bc = kreuz(b, c), ca = kreuz(c, a), ab = kreuz(a, b), d = dot(a, bc);
  return [bc, ca, ab].map((s) => s.map((x) => x / d)) as [V3, V3, V3]; // Spalten
};
/** Vorderste Fläche auf dem Sehstrahl durch (u, v): Tiefe und Normale. Ohne Treffer: Tiefe unendlich. */
function vorderste(t: Teil3D, inv: [V3, V3, V3], u: number, v: number): { w: number; n: V3 | null } {
  const p0 = plus(plus([0, 0, 0], u, inv[0]), v, inv[1]), r = inv[2];
  const hits: { w: number; n: V3 }[] = [];
  for (const e of [...t.plus, ...t.minus].flat()) { const c = dot(e.n, r); if (Math.abs(c) > 1e-9) hits.push({ w: (e.d - dot(e.n, p0)) / c, n: e.n }); }
  for (const l of t.loecher) {
    const [i, j] = andere(l.achse), a = r[i] ** 2 + r[j] ** 2;
    if (a < 1e-9) continue;
    const x = p0[i] - l.a, y = p0[j] - l.b, b = x * r[i] + y * r[j], D = b * b - a * (x * x + y * y - l.r * l.r);
    if (D > 0) for (const s of [-1, 1]) hits.push({ w: (-b + s * Math.sqrt(D)) / a, n: [0, 0, 0] });
  }
  hits.sort((a, b) => a.w - b.w);
  for (let i = 1; i < hits.length; i++) if (hits[i].w - hits[i - 1].w > 1e-6 && drin(t, plus(p0, (hits[i].w + hits[i - 1].w) / 2, r))) return hits[i - 1];
  return { w: Infinity, n: null };
}

export interface Linie2 { a: P2; b: P2; art: KantenArt }
export interface Bild2 { linien: Linie2[]; kreise: { m: P2; r: number; art: KantenArt }[]; mitten: Linie2[]; box: [number, number, number, number] }
const UEBER = 3.5; // Mittellinie ragt über die Kante (mm)
const rund = (x: number) => Math.round(x * 100) / 100 || 0;
const schl = (p: P2) => `${rund(p[0])},${rund(p[1])}`;

/** Normalprojektion mit sichtbaren und verdeckten Kanten. */
export function projektion(t: Teil3D, s: Sicht | 'iso'): Bild2 {
  const M = MATRIX[s], inv = inverse(M);
  const pr = (p: V3): V3 => [dot(M[0], p), dot(M[1], p), dot(M[2], p)];
  const seg: [V3, V3][] = koerperkanten(t).map(([a, b]) => [pr(a), pr(b)]);
  const kreise: Bild2['kreise'] = [], mitten: Linie2[] = [];
  if (s !== 'iso') for (const l of t.loecher) {
    const [i, j] = andere(l.achse), k = AX[l.achse];
    const pkt = (h: number, da = 0, db = 0): V3 => { const p: V3 = [0, 0, 0]; p[k] = h; p[i] = l.a + da; p[j] = l.b + db; return pr(p); };
    if (Math.abs(M[2][k]) > 0.5) {
      const [u, v] = pkt(0), w = Math.min(pkt(l.von)[2], pkt(l.bis)[2]);
      kreise.push({ m: [u, v], r: l.r, art: Math.abs(vorderste(t, inv, u + l.r + 0.01, v + 0.02).w - w) < 0.1 ? 'breit' : 'strich' });
      const m = l.r + UEBER;
      mitten.push({ a: [u - m, v], b: [u + m, v], art: 'mitte' }, { a: [u, v - m], b: [u, v + m], art: 'mitte' });
    } else {
      const quer = Math.abs(M[2][i]) > 0.5 ? 1 : 0; // die Achse quer zum Blick
      for (const q of [-l.r, l.r]) seg.push([pkt(l.von, quer ? 0 : q, quer ? q : 0), pkt(l.bis, quer ? 0 : q, quer ? q : 0)]);
      const A = pkt(l.von - UEBER), B = pkt(l.bis + UEBER);
      mitten.push({ a: [A[0], A[1]], b: [B[0], B[1]], art: 'mitte' });
    }
  }
  const flach = seg.filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6);
  // Jede Kante an allen Kreuzungen teilen, jedes Stück einzeln prüfen
  const st = new Map<string, Linie2>();
  for (const [a, b] of flach) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, ts = [0, 1];
    for (const [c, d] of flach) {
      const ex = d[0] - c[0], ey = d[1] - c[1], D = dx * ey - dy * ex;
      if (Math.abs(D) < 1e-9) {
        if (Math.abs((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) < 1e-6) for (const q of [c, d]) ts.push(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2);
      } else {
        const x = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / D, y = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / D;
        if (y > -1e-9 && y < 1 + 1e-9) ts.push(x);
      }
    }
    const tt = ts.filter((x) => x > -1e-9 && x < 1 + 1e-9).sort((x, y) => x - y), L = Math.sqrt(L2);
    for (let i = 1; i < tt.length; i++) {
      if ((tt[i] - tt[i - 1]) * L < 1e-3) continue;
      const P = (x: number): P2 => [a[0] + x * dx, a[1] + x * dy], m = (tt[i] + tt[i - 1]) / 2, [mu, mv] = P(m), w = a[2] + m * (b[2] - a[2]);
      const o = 0.02, f = (q: number) => vorderste(t, inv, mu - (q * dy) / L, mv + (q * dx) / L).w;
      const art: KantenArt = Math.max(f(o), f(-o)) >= w - 0.1 ? 'breit' : 'strich';
      const A = P(tt[i - 1]), B = P(tt[i]), key = [schl(A), schl(B)].sort().join('|');
      if (art === 'breit' || !st.has(key)) st.set(key, { a: A, b: B, art });
    }
  }
  const box = [0, 1].flatMap((k) => { const x = flach.flatMap(([a, b]) => [a[k], b[k]]); return [Math.min(...x), Math.max(...x)]; }) as Bild2['box'];
  return { linien: verbinde([...st.values()]), kreise, mitten, box };
}

/** Stücke gleicher Art auf einer Geraden zu einer Linie verbinden. */
function verbinde(l: Linie2[]): Linie2[] {
  const out = l.map((x) => ({ ...x }));
  for (let los = true; los;) {
    los = false;
    for (let i = 0; i < out.length && !los; i++) for (let j = i + 1; j < out.length && !los; j++) {
      const p = out[i], q = out[j];
      if (p.art !== q.art) continue;
      for (const [a, b] of [[p.a, p.b], [p.b, p.a]]) for (const [c, d] of [[q.a, q.b], [q.b, q.a]]) {
        if (los || schl(b) !== schl(c)) continue;
        const X = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
        if (Math.abs(X) < 1e-3 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(d[0] - c[0], d[1] - c[1])) { out[i] = { a, b: d, art: p.art }; out.splice(j, 1); los = true; }
      }
    }
  }
  return out.map((x) => ((x.a[0] - x.b[0] || x.a[1] - x.b[1]) > 1e-6 ? { a: x.b, b: x.a, art: x.art } : x));
}

// ---------- Drei Ansichten ----------
const MST = 3.6, LUECKE = 58, X0 = 90, Y0 = 44;
export const NAME: Record<Sicht, string> = { V: 'Vorderansicht', SL: 'Seitenansicht', D: 'Draufsicht' };

/** Fehlende Linie in Körpermassen: V (x, z), SL (y, z), D (x, y). Die Linienart rechnet das Modell. */
export interface Fehlt { s: Sicht; von: P2; bis: P2; mitte?: boolean; name: string; warum: string | ((verdeckt: boolean) => string) }

const uv = (s: Sicht, p: P2): P2 => (s === 'SL' ? [-p[0], p[1]] : p);
const gleich = (p: P2, q: P2) => schl(p) === schl(q);
const passt = (l: Linie2, a: P2, b: P2) => (gleich(l.a, a) && gleich(l.b, b)) || (gleich(l.a, b) && gleich(l.b, a));

/** Linien im Innern der Ansicht (ohne Umriss-Rechteck). */
export const innen = (b: Bild2) => b.linien.filter((l) => ![0, 1].some((k) => l.a[k] === l.b[k] && b.box.slice(2 * k, 2 * k + 2).some((x) => Math.abs(x - l.a[k]) < 1e-6)));

/**
 * Teilfrage «Kanten ergänzen» in Projektionsmethode 1: Vorderansicht, rechts die Ansicht von links, unten die Draufsicht.
 * Alles ausser `fehlt` ist gezeichnet. punkteIn = Ansichten mit Punkten zum Antippen.
 */
export function ansichtenAsk(t: Teil3D, fehlt: Fehlt[], o: { k: string; arten: KantenArt[]; punkteIn?: Sicht[]; punkteTotal?: number }): KantenAsk {
  const alle: Sicht[] = ['V', 'SL', 'D'];
  const [B, , H] = t.mass;
  const bild = Object.fromEntries(alle.map((s) => [s, projektion(t, s)])) as Record<Sicht, Bild2>;
  const ort = (s: Sicht, p: P2): P2 => {
    const b = bild[s].box;
    return [X0 + (s === 'SL' ? B * MST + LUECKE : 0) + (p[0] - b[0]) * MST, Y0 + (s === 'D' ? H * MST + LUECKE : 0) + (b[3] - p[1]) * MST].map((x) => Math.round(x * 10) / 10) as P2;
  };
  const weg = new Set<Linie2>();
  const soll = fehlt.map((f): Kante => {
    const a = uv(f.s, f.von), b = uv(f.s, f.bis);
    const l = (f.mitte ? bild[f.s].mitten : bild[f.s].linien).find((x) => passt(x, a, b));
    if (!l) throw new Error(`Kante nicht im Modell: ${f.s} ${f.von} – ${f.bis}. Vorhanden: ${bild[f.s].linien.map((x) => `${schl(x.a)} – ${schl(x.b)} ${x.art}`).join('; ')}`);
    weg.add(l);
    return { name: `${NAME[f.s]}: ${f.name}`, von: ort(f.s, l.a), bis: ort(f.s, l.b), art: l.art, warum: typeof f.warum === 'string' ? f.warum : f.warum(l.art === 'strich') };
  });
  const punkte: P2[] = soll.flatMap((k) => [k.von, k.bis]);
  const frei = (p: P2) => punkte.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= 34);
  const eind: P2[] = [];
  for (const p of punkte) if (!eind.some((q) => gleich(p, q))) eind.push(p);
  punkte.splice(0, punkte.length, ...eind);
  for (const s of o.punkteIn ?? alle) {
    const b = bild[s], enden = b.linien.flatMap((l) => [l.a, l.b]);
    const us = [...new Set(enden.map((p) => rund(p[0])))], vs = [...new Set(enden.map((p) => rund(p[1])))];
    const rand: P2[] = [...us.flatMap((u): P2[] => [[u, b.box[2]], [u, b.box[3]]]), ...vs.flatMap((v): P2[] => [[b.box[0], v], [b.box[1], v]])];
    for (const p of [...enden, ...rand].map((q) => ort(s, q))) if (frei(p)) punkte.push(p);
  }
  const rest = alle.flatMap((s) => [...bild[s].linien, ...bild[s].mitten].filter((l) => !weg.has(l)).map((l) => ({ von: ort(s, l.a), bis: ort(s, l.b), art: l.art })));
  return {
    kind: 'kanten', k: o.k, arten: o.arten, punkte, soll, ...(o.punkteTotal ? { punkteTotal: o.punkteTotal } : {}),
    vorhanden: rest.map((l) => [...l.von, ...l.bis] as [number, number, number, number]),
    basis: () => {
      const b = bild.D.box, svg = blatt(Math.round(Y0 + H * MST + LUECKE + (b[3] - b[2]) * MST + 24), 'Drei Ansichten eines Körpers');
      for (const s of alle) {
        const c = bild[s].box, [x, y] = ort(s, [(c[0] + c[1]) / 2, c[3]]);
        txt(svg, x, y - 21, NAME[s], { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
      }
      for (const art of ['mitte', 'strich', 'breit'] as const) {
        for (const l of rest) if (l.art === art) zeichneStrich(svg, l);
        for (const s of alle) for (const k of bild[s].kreise) if (k.art === art) zeichneStrich(svg, { von: ort(s, k.m), bis: ort(s, [k.m[0] + k.r, k.m[1]]), art, kreis: true });
      }
      return svg;
    },
  };
}

// ---------- Raumbild ----------
const TON = { oben: [228, 237, 247], vorn: [183, 208, 234], links: [142, 178, 217] };
/** Isometrisches Raumbild, Blick von vorn links oben. Pfeile V, S und D zeigen die Blickrichtungen. */
export function raumbild(t: Teil3D, titel: string): SVGSVGElement {
  const m = 3, ohne = { ...t, loecher: [] }, b = projektion(ohne, 'iso'), inv = inverse(MATRIX.iso);
  const [B, T, H] = t.mass;
  const h = (b.box[3] - b.box[2]) * m, s = blatt(Math.round(h + 112), titel);
  const ox = 320 - ((b.box[0] + b.box[1]) / 2) * m, oy = 84 + b.box[3] * m;
  const Q = (p: P2): P2 => [ox + p[0] * m, oy - p[1] * m];
  const P = (x: number, y: number, z: number): P2 => Q([dot(MATRIX.iso[0], [x, y, z]), dot(MATRIX.iso[1], [x, y, z])]);
  const sicht = b.linien.filter((l) => l.art === 'breit');
  // Flächen: senkrechte Streifen zwischen allen Eckpunkten, dazwischen Trapeze in der Farbe der vordersten Fläche
  const us = [...new Set(sicht.flatMap((l) => [rund(l.a[0]), rund(l.b[0])]))].sort((p, q) => p - q);
  // grund = Flächen mit Bohrung: zuerst malen, dann die Bohrung, dann alles andere (es kann davor stehen)
  const farben = new Map<string, string[]>(), grund = new Map<string, string[]>();
  for (let i = 1; i < us.length; i++) {
    const u0 = us[i - 1], u1 = us[i], um = u0 + 0.47 * (u1 - u0); // knapp neben der Mitte: dort laufen keine zwei Ebenen durch denselben Punkt
    if (u1 - u0 < 0.03) continue;
    const at = (l: Linie2, u: number) => l.a[1] + ((u - l.a[0]) / (l.b[0] - l.a[0])) * (l.b[1] - l.a[1]);
    const q = sicht.filter((l) => l.a[0] < um && l.b[0] > um).sort((x, y) => at(x, um) - at(y, um));
    for (let k = 1; k < q.length; k++) {
      const vm = at(q[k - 1], um) + 0.43 * (at(q[k], um) - at(q[k - 1], um)), { n, w } = vorderste(ohne, inv, um, vm);
      if (!n) continue;
      const f = `rgb(${[0, 1, 2].map((c) => Math.round(n[0] ** 2 * TON.links[c] + n[1] ** 2 * TON.vorn[c] + n[2] ** 2 * TON.oben[c])).join(' ')})`;
      const d = 'M' + ([[u0, at(q[k - 1], u0)], [u1, at(q[k - 1], u1)], [u1, at(q[k], u1)], [u0, at(q[k], u0)]] as P2[]).map((p) => Q(p).map((x) => x.toFixed(1)).join(',')).join(' L') + 'Z';
      const z = um * inv[0][2] + vm * inv[1][2] + w * inv[2][2];
      const ziel = Math.abs(n[2]) > 0.99 && t.loecher.some((l) => Math.abs(l.bis - z) < 0.01) ? grund : farben;
      (ziel.get(f) ?? ziel.set(f, []).get(f)!).push(d);
    }
  }
  const male = (g: Map<string, string[]>) => { for (const [f, d] of g) s.append(el('path', { d: d.join(' '), fill: f, stroke: f, 'stroke-width': 0.8 })); };
  male(grund);
  for (const l of t.loecher) if (l.achse === 'z') {
    const pts = Array.from({ length: 48 }, (_, i) => P(l.a + l.r * Math.cos((i * Math.PI) / 24), l.b + l.r * Math.sin((i * Math.PI) / 24), l.bis).map((x) => x.toFixed(1)).join(','));
    s.append(el('path', { d: `M${pts.join(' L')}Z`, fill: '#3d4b5c', stroke: C.INK, 'stroke-width': LB.breit }));
  }
  male(farben);
  for (const l of sicht) { const [x1, y1] = Q(l.a), [x2, y2] = Q(l.b); line(s, x1, y1, x2, y2, { 'stroke-width': LB.breit, 'stroke-linecap': 'round' }); }
  // Blickpfeile: ausserhalb des Körpers, zielen auf die Mitte der Seite
  const pf = (a: P2, e: P2, name: string) => {
    const L = Math.hypot(e[0] - a[0], e[1] - a[1]), x = (e[0] - a[0]) / L, y = (e[1] - a[1]) / L;
    line(s, a[0], a[1], e[0] - 12 * x, e[1] - 12 * y, { stroke: C.L, 'stroke-width': 2.6 });
    s.append(el('path', { d: `M${e[0]},${e[1]} L${e[0] - 13 * x - 5 * y},${e[1] - 13 * y + 5 * x} L${e[0] - 13 * x + 5 * y},${e[1] - 13 * y - 5 * x}Z`, fill: C.L }));
    txt(s, a[0] - 15 * x, a[1] - 15 * y + 7, name, { 'font-size': 21, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
  };
  pf(P(B * 0.6, -34, 4), P(B * 0.6, -10, 4), 'V');
  pf(P(-34, T * 0.6, 4), P(-10, T * 0.6, 4), 'S');
  const [dx, dy] = P(B / 2, T / 2, H);
  pf([dx, Math.min(dy - 48, 34)], [dx, dy - 6], 'D');
  return s;
}
