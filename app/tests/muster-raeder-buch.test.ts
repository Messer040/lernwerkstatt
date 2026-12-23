// Nachrechnung der Zeichnungsbeispiele Normen-Auszug 2022, S. 521–525 (Kegelrad, Planetenrad, Schneckenrad, Schneckenwelle)
// und des Beispiels im Tabellenbuch S. 268. Dazu: Alle eigenen Teile sind zeichenbar.
import { describe, expect, it } from 'vitest';
import * as B from '../src/faecher/zeichnung/musterzeichnungen/raeder-bilder';
import { RAEDER_TASKS, TRIEBE, VERTAUSCHT, blaetter, haerteProbe, kegelStellen, vertauscht } from '../src/faecher/zeichnung/musterzeichnungen/raeder';
import { pruefeBaukastenAufgabe } from './baukasten-pruefung';
import { feder } from '../src/faecher/maschinen/welle-nabe/rechnen';

describe('Muster Räder: Buchwerte', () => {
  it('Kegelrad S. 521: d 92, R 65,0538, δ_f 40,78007°, d_a 97,66 (im Buch 79,66), innen 73,64', () => {
    const w = B.kegelMasse({ m: 4, z1: 23, z2: 23, b: 16 });
    expect(w.d).toBe(92);
    expect(w.delta).toBeCloseTo(45, 9);
    expect(w.R).toBeCloseTo(65.0538, 4);
    expect(w.deltaF).toBeCloseTo(40.78007, 3);
    expect(w.da).toBeCloseTo(97.66, 2);
    expect(w.di).toBeCloseTo(73.64, 1);
  });
  it('Planetenrad S. 522: 19 Zähne, 6 Teilungen = 113,684°, eine halbe Teilung = 9,474°', () => {
    const t = 360 / 19;
    expect(6 * t).toBeCloseTo(113.684, 3);
    expect(t / 2).toBeCloseTo(9.474, 3);
    expect(6.5 * t).toBeCloseTo(123.158, 3);
  });
  it('Schneckentrieb S. 524/525', () => {
    const t = B.trieb({ m: 3, dm: 36, z1: 1, z2: 33 });
    expect(t.d).toBe(99);
    expect(t.gamma).toBeCloseTo(4.76364, 4);
    expect(B.gms(t.gamma)).toBe('4°45\'49"');
    expect(t.mn).toBeCloseTo(2.9896, 4);
    expect(t.a).toBe(67.5);
    expect(t.pz).toBeCloseTo(9.42478, 5);
    expect(t.da1).toBe(42);
    expect([t.da2, t.dA, t.rk]).toEqual([105, 108, 15]);
  });
  it('Zahnhöhe S. 524/525: h = 2 · m + c mit c = 0,25 · m, bei m = 3 also 6,75', () => {
    expect(blaetter({ v: { m: 3, dm: 36, z1: 1, z2: 33 }, f: 'a' }, true)[5].slice(2)).toEqual(['6,75', '6,75']);
  });
  it('Nabennut: S. 524 ⌀25 → 15,9 und S. 521 ⌀35 → 20,9; t_2 und b wie TB S. 253', () => {
    const n = (d: number) => B.nutTed(B.NUTEN.find((x) => x.d === d)!);
    expect(n(25)).toBeCloseTo(15.9, 9);
    expect(n(35)).toBeCloseTo(20.9, 9);
    for (const v of B.NUTEN) expect([feder(v.d).b, feder(v.d).t2]).toEqual([v.b, v.t2]);
  });
});

describe('Muster Räder: eigene Teile', () => {
  it('Kegelräder zeichenbar: Nabe dicker als Nut, Rücken links von der Kehle, b ≤ R : 3', () => {
    for (const v of B.KEGEL) {
      const q = B.kegelLage(v);
      expect(v.b, JSON.stringify(v)).toBeLessThanOrEqual(q.w.R / 3 + 1e-9);
      expect(q.rN - q.rS).toBeGreaterThan(5);
      expect(q.Fa[1]).toBeGreaterThan(q.rN);
      expect(q.rF).toBeGreaterThan(q.rS + 2);
      expect(q.rF).toBeLessThan(q.Fi[1]);
      expect(q.xL).toBeLessThan(q.xH);
      expect(feder(v.dB).t2).toBe(3.3);
    }
  });
  it('Vertauschte Ziffern: immer kleiner als der Teilkreis', () => {
    expect(VERTAUSCHT.map(vertauscht)).toEqual(['67,8', '89', '58,8', '58,24']);
    for (const v of VERTAUSCHT) expect(Number(vertauscht(v).replace(',', '.'))).toBeLessThan(B.kegelMasse(v).d);
  });
  it('Fehlerbild: jede Kombination an jedem Rad gültig', () => {
    const A: B.KegelFehler[] = ['zahn', 'teilkegel', 'kante', 'dia'];
    for (const v of B.KEGEL) for (const aus of A) {
      const f = A.filter((x) => x !== aus);
      pruefeBaukastenAufgabe('mzr4', { kind: 'fehlerbild', k: '', basis: () => B.kegelrad(v, { fehler: f }), korrigiert: () => B.kegelrad(v), stellen: kegelStellen(v, f), gruende: ['a', 'b', 'c', 'd', 'e'] });
    }
  });
  it('Planetenrad: z nicht durch 3 teilbar, Winkel geben 360°', () => {
    for (const v of B.PLANET) { const w = B.planetWinkel(v); expect(v.z % 3).not.toBe(0); expect(2 * w.a + w.c).toBeCloseTo(360, 9); expect(Math.abs(w.a - 120)).toBeLessThan(10); }
  });
  it('Planetenrad: β ist auch mit gerundetem α richtig', () => {
    const t = RAEDER_TASKS.find((x) => x.id === 'mzr7')!;
    for (const v of B.PLANET) {
      const w = B.planetWinkel(v), a = t.asks({ v, o: [[0, 1, 2, 3, 4]] })[2] as { v: number; tol: number };
      expect(Math.abs(360 - 2 * +w.a.toFixed(3) - a.v)).toBeLessThanOrEqual(a.tol * a.v);
    }
  });
  it('Zwei Blätter: genau eine Zeile falsch', () => {
    for (const v of TRIEBE) for (const f of ['modul', 'winkel', 'richtung', 'a'] as const) {
      const x = blaetter({ v, f }), y = blaetter({ v, f }, true);
      expect(x.filter((r, i) => r.join() !== y[i].join()).length).toBe(1);
    }
  });
  it('Härteprobe: Messwerte passen zum Urteil', () => {
    for (const f of [0, 1, 2, 3]) {
      const q = haerteProbe({ nhd: 0.4, t: 0.1, hv: 900, f });
      expect(q.hv >= 900).toBe(f !== 1);
      expect(q.tiefe <= 0.5 && q.tiefe >= 0.3).toBe(f < 2);
    }
  });
});
