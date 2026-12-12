// Gemischte Schaltungen (P26): Prüfer rechnet jede Aufgabe unabhängig mit dem Knotenpotenzialverfahren nach (400 Zufallsläufe pro Aufgabe, Schalter offen/zu, Unterbruch), dazu Fehlwerte ≠ Resultat und wechselnde Stellung der richtigen Antwort.
import { describe, expect, it } from 'vitest';
import { AUFGABEN } from '../src/faecher/elektro/gemischt/aufgaben';

type Rd = [string, string, number]; // Knoten a, b, Widerstand (Infinity = offen, 0 = Brücke)
/** Löst das Netz: Quelle U zwischen '+' und '0'. Gibt Potenziale und Quellenstrom zurück. */
function loese(rs: Rd[], U: number) {
  const G0 = 1e9; // Brücke
  const knoten = [...new Set(rs.flatMap((r) => [r[0], r[1]]))].filter((k) => k !== '0' && k !== '+');
  const n = knoten.length, ix = (k: string) => knoten.indexOf(k);
  const A = Array.from({ length: n }, () => Array(n + 1).fill(0));
  const pot = (k: string) => (k === '+' ? U : 0);
  for (const [a, b, r] of rs) {
    if (r === Infinity) continue;
    const g = r === 0 ? G0 : 1 / r;
    for (const [p, q] of [[a, b], [b, a]]) {
      if (p === '0' || p === '+') continue;
      const i = ix(p);
      A[i][i] += g;
      if (q === '0' || q === '+') A[i][n] += g * pot(q); else A[i][ix(q)] -= g;
    }
  }
  for (let c = 0; c < n; c++) {
    let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    [A[c], A[m]] = [A[m], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  const V: Record<string, number> = { '+': U, '0': 0 };
  knoten.forEach((k, i) => (V[k] = A[i][n] / A[i][i]));
  const strom = (a: string, b: string, r: number) => (r === Infinity ? 0 : (V[a] - V[b]) / (r === 0 ? 1 / G0 : r));
  const Iq = rs.filter((r) => r[0] === '+' || r[1] === '+').reduce((s, [a, b, r]) => s + (a === '+' ? strom(a, b, r) : -strom(a, b, r)), 0);
  return { V, I: Iq, R: U / Iq, strom };
}

const T = (id: string) => AUFGABEN.find((x) => x.id === id)!;
const nah = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const L = 400;
function laeufe(id: string, f: (p: any, v: (number | undefined)[]) => void) {
  const t = T(id);
  for (let i = 0; i < L; i++) {
    const p = t.gen();
    const asks = t.asks(p) as any[];
    f(p, asks.map((a) => a.v));
    // Fehlwerte nie gleich dem richtigen Wert
    for (const e of t.fehler?.(p) ?? []) {
      const a = asks[e.ask];
      expect('v' in a, id).toBe(true);
      expect(Math.abs(e.v - a.v) > 0.03 * Math.abs(a.v), `${id} fehler ${e.ask} ${e.v} vs ${a.v}`).toBe(true);
    }
    // Auswahl: richtige Antwort vorhanden, alle verschieden
    for (const a of asks) if (a.kind === 'choice') {
      expect(new Set(a.opts).size, `${id} ${a.k} ${a.opts}`).toBe(a.opts.length);
      expect(a.a >= 0 && a.a < a.opts.length, id).toBe(true);
    }
  }
}
const ok = (id: string, ist: number | undefined, soll: number, tol = 1e-6) => expect(nah(ist!, soll, tol), `${id}: ${ist} statt ${soll}`).toBe(true);

describe('Gemischte Schaltungen: unabhängig nachgerechnet', () => {
  it('gm2 netzA', () => laeufe('gm2', (p, v) => {
    const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', 'm', p.c], ['m', '0', p.e]], 1);
    ok('gm2', v[2], r.R); ok('gm2', v[3], 1000 / r.R);
    ok('gm2', v[0], p.c + p.e);
    ok('gm2', v[1], r.R - p.a);
  }));
  it('gm3 netzB', () => laeufe('gm3', (p, v) => {
    const r = loese([['+', 'k', p.c], ['k', '0', p.a], ['k', '0', p.b], ['+', '0', p.e]], 1);
    ok('gm3', v[2], r.R); ok('gm3', v[0], 1 / (1 / p.a + 1 / p.b)); ok('gm3', v[1], p.c + 1 / (1 / p.a + 1 / p.b));
  }));
  it('gm5 Netzwerk (RB S. 142 Bild 4)', () => laeufe('gm5', (p, v) => {
    const x = p.r;
    const r = loese([['+', '0', x], ['+', 'n', x], ['n', 'm', x], ['m', '0', x], ['n', '0', x]], p.U);
    ok('gm5', v[0], r.R); ok('gm5', v[1], x); ok('gm5', v[2], p.U - r.V.n); ok('gm5', v[3], r.V.m); ok('gm5', v[4], p.U);
  }));
  it('gm29 Relais (RB S. 142 Bild 5)', () => laeufe('gm29', (p, v) => {
    const R1 = v[0]!, R2 = v[1]!;
    const offen = loese([['+', 'k', R1], ['k', '0', p.rs]], p.U);
    ok('gm29', offen.I, p.i0);
    const zu = loese([['+', 'k', R1], ['k', '0', p.rs], ['k', '0', R2]], p.U);
    ok('gm29', offen.V.k - zu.V.k, p.du);
    ok('gm29', v[2], zu.V.k / p.rs * 1000);
  }));
  it('gm6 Kopfrechnen', () => laeufe('gm6', (p, v) => {
    const x = p.r;
    const nets: Rd[][] = [
      [['+', 'a', x], ['a', '0', x], ['+', 'b', x], ['b', '0', x]],
      [['+', 'a', x], ['a', '0', x], ['a', '0', x]],
      [['+', 'a', x], ['+', 'a', x], ['a', '0', x], ['a', '0', x]],
      [['+', '0', x], ['+', 'a', x], ['a', '0', x]],
    ];
    ok('gm6', v[0], loese(nets[p.typ], 1).R);
  }));
  it('gm7', () => laeufe('gm7', (p, v) => { ok('gm7', v[1], loese([['+', 'a', p.a], ['a', '0', p.b], ['a', 'm', p.c], ['m', '0', p.e]], 1).R); }));
  it('gm8 rückwärts', () => laeufe('gm8', (p, v) => {
    const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', v[1]!]], 1);
    ok('gm8', r.R, p.R); ok('gm8', v[0], p.R - p.a);
    expect(v[1]! > 0, 'gm8 R_x positiv').toBe(true);
  }));
  it('gm9 Ströme', () => laeufe('gm9', (p, v) => {
    const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', 'm', p.c], ['m', '0', p.e]], p.U);
    ok('gm9', v[0], 1000 * r.I); ok('gm9', v[1], p.U - r.V.a); ok('gm9', v[2], r.V.a); ok('gm9', v[3], r.V.a - r.V.m); ok('gm9', v[4], 1000 * r.V.a / p.b);
  }));
  it('gm10', () => laeufe('gm10', (p, v) => {
    const r = loese([['+', 'k', p.c], ['k', '0', p.a], ['k', '0', p.b], ['+', '0', p.e]], p.U);
    ok('gm10', v[0], 1000 * p.U / p.e); ok('gm10', v[1], 1000 * (p.U - r.V.k) / p.c); ok('gm10', v[2], r.V.k); ok('gm10', v[3], 1000 * r.V.k / p.a);
  }));
  it('gm11 rückwärts', () => laeufe('gm11', (p, v) => {
    const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', v[3]!]], p.U);
    ok('gm11', r.I, p.I); ok('gm11', v[1], r.V.a); ok('gm11', v[2], r.V.a / v[3]!);
    expect(v[3]! > 0).toBe(true);
  }));
  it('gm13 Leitung', () => laeufe('gm13', (p, v) => {
    const r = loese([['+', 'a', p.rl], ['a', 'b', p.ra], ['a', 'b', p.rb], ['b', '0', p.rl]], p.U);
    ok('gm13', v[1], r.I); ok('gm13', v[3], r.V.a - r.V.b); ok('gm13', v[2], p.U - (r.V.a - r.V.b)); ok('gm13', v[0], 1 / (1 / p.ra + 1 / p.rb));
  }));
  it('gm16 Schalter', () => laeufe('gm16', (p, v) => {
    const net = (z: boolean[]): Rd[] => [['+', 'a', p.r1], ['+', 'a', z[0] ? 0 : Infinity], ['a', 'b', p.r2], ['a', 'b', z[1] ? 0 : Infinity], ['b', 'c', p.r3], ['b', 'c', z[2] ? 0 : Infinity], ['c', '0', p.r4]];
    ok('gm16', v[0], 1000 * loese(net([true, true, false]), p.U).I, 1e-4);
    ok('gm16', v[1], 1000 * loese(net([true, false, true]), p.U).I, 1e-4);
    ok('gm16', v[2], 1000 * loese(net([false, true, true]), p.U).I, 1e-4);
  }));
  it('gm17 Teiler mit Schalter', () => laeufe('gm17', (p, v) => {
    const net = (zu: boolean): Rd[] => [['+', 'a', p.r1], ['a', '0', p.r2], ['a', 's', zu ? 0 : Infinity], ['s', '0', p.rl]];
    const o = loese(net(false), p.U), z = loese(net(true), p.U);
    ok('gm17', v[0], o.V.a, 1e-4); ok('gm17', v[1], z.V.a, 1e-4); ok('gm17', v[2], z.I, 1e-4);
  }));
  it('gm18 Kurzschluss der Gruppe', () => laeufe('gm18', (p, v) => {
    const net = (zu: boolean): Rd[] => [['+', 'a', p.a], ['a', '0', p.b], ['a', '0', p.c], ['a', '0', zu ? 0 : Infinity]];
    ok('gm18', v[0], 1000 * loese(net(false), p.U).I, 1e-4); ok('gm18', v[1], 1000 * loese(net(true), p.U).I, 1e-4);
  }));
  it('gm19/20 Teiler', () => {
    laeufe('gm19', (p, v) => { const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', p.rl]], p.U); ok('gm19', v[2], r.V.a); ok('gm19', v[0], loese([['+', 'a', p.a], ['a', '0', p.b]], p.U).V.a); });
    laeufe('gm20', (p, v) => { const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', p.rl]], p.U); ok('gm20', v[0], r.V.a); ok('gm20', v[1], 1000 * r.V.a / p.b); ok('gm20', v[2], 1000 * r.V.a / p.rl); ok('gm20', v[3], (r.V.a / p.b) / (r.V.a / p.rl)); });
  });
  it('gm21 Auslegung', () => laeufe('gm21', (p, v) => {
    const r = loese([['+', 'a', v[2]!], ['a', '0', v[0]!], ['a', '0', p.rl]], p.U);
    ok('gm21', r.V.a, p.u2); ok('gm21', (r.V.a / v[0]!) / (r.V.a / p.rl), p.q); ok('gm21', v[1], 1000 * r.I);
  }));
  it('gm22', () => laeufe('gm22', (p, v) => {
    for (const [q, k] of [[2, 0], [10, 1]]) ok('gm22', v[k], loese([['+', 'a', p.r], ['a', '0', p.r], ['a', '0', q * p.r]], p.U).V.a);
  }));
  it('gm23 Last aus Messung', () => laeufe('gm23', (p, v) => {
    const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', v[3]!]], p.U);
    ok('gm23', v[3], p.rl); ok('gm23', v[0], 1000 * r.I); ok('gm23', v[1], 1000 * r.V.a / p.b); ok('gm23', v[2], 1000 * r.V.a / p.rl);
  }));
  it('gm24 drei Netze', () => laeufe('gm24', (p, v) => {
    const nets: Rd[][] = [
      [['+', 'a', p.a], ['a', '0', p.b], ['a', 'm', p.c], ['m', '0', p.e]],
      [['+', 'k', p.c], ['k', '0', p.a], ['k', '0', p.b], ['+', '0', p.e]],
      [['+', 'a', p.a], ['+', 'a', p.b], ['a', '0', p.c], ['a', '0', p.e]],
    ];
    const r = loese(nets[p.typ], p.U);
    ok('gm24', v[0], r.R); ok('gm24', v[1], 1000 * r.I);
  }));
  it('gm25', () => laeufe('gm25', (p, v) => {
    const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', p.c]], p.U);
    ok('gm25', v[0], p.U - r.V.a); ok('gm25', v[1], r.V.a); ok('gm25', v[2], r.V.a / p.c);
  }));
  it('gm26', () => laeufe('gm26', (p, v) => {
    const r = loese([['+', 'a', p.a], ['+', 'a', p.b], ['a', '0', p.c], ['a', '0', p.e]], p.U);
    ok('gm26', v[0], r.R); ok('gm26', v[1], p.U - r.V.a); ok('gm26', v[2], 1000 * r.V.a / p.c);
  }));
  it('gm27 Unterbruch', () => laeufe('gm27', (p, v) => {
    const r = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', Infinity]], p.U);
    const vor = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', p.c]], p.U);
    ok('gm27', v[2], r.V.a);
    expect(r.I < vor.I && r.V.a > vor.V.a).toBe(true);
  }));
  it('gm28', () => laeufe('gm28', (p, v) => {
    const R = loese([['+', 'a', p.a], ['a', '0', p.b], ['a', '0', p.c]], 1).R;
    ok('gm28', v[1], R);
    expect(R > p.a && R < p.a + Math.min(p.b, p.c)).toBe(true);
  }));
  it('gm4, gm1, gm12, gm14, gm15 laufen', () => { for (const id of ['gm1', 'gm4', 'gm12', 'gm14', 'gm15']) laeufe(id, () => {}); laeufe('gm4', (p, v) => { ok('gm4', v[0], p.c + p.e); ok('gm4', v[1], p.r34 - p.c2); ok('gm4', v[2], loese([['+', '0', p.b], ['+', 'm', p.c], ['m', '0', p.e]], 1).R); expect(p.r34 - p.c2 > 0).toBe(true); }); });
  it('Stellung der richtigen Antwort wechselt', () => {
    for (const t of AUFGABEN) {
      const pos: Record<string, Set<number>> = {};
      for (let i = 0; i < 300; i++) for (const a of t.asks(t.gen()) as any[]) if (a.kind === 'choice') (pos[a.k] ??= new Set()).add(a.a);
      for (const [k, s] of Object.entries(pos)) expect(s.size, `${t.id} ${k}`).toBeGreaterThan(1);
    }
  });
});
