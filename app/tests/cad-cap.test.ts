// Kapitel «CAD-Systemtechnik und Arbeitsplanung»: Probeklausur 30 P und gerechnete Werte (TopDesign Kap. 11 und 12, TB S. 302, 326, 337).
import { describe, expect, it } from 'vitest';
import { cadCap } from '../src/faecher/zeichnung/cad-cap';
import { mitteTol, planTausch, tolText, vc } from '../src/faecher/zeichnung/cad-cap/aufgaben';
import { montage } from '../src/faecher/zeichnung/cad-cap/klausur';
import { FAECHER } from '../src/faecher';

const o = [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]];
const a = (id: string, p: object) => cadCap.aufgaben.find((x) => x.id === id)!.asks(p as never) as { v: number; k: string; opts?: string[]; a?: number }[];
const klausur = cadCap.aufgaben.filter((t) => t.karte === 'klausur');
const punkte = (t: string) => Number(/\((\d+) P\)$/.exec(t)?.[1] ?? NaN);

describe('Kapitel cadcap', () => {
  it('steht im Fach Zeichnungstechnik, 16 Aufgaben und Klausur', () => {
    expect(FAECHER.find((f) => f.id === 'zeichnung')!.kapitel).toContain(cadCap);
    expect(cadCap.aufgaben.length - klausur.length).toBe(16);
  });
  it('Bild-Erklärung beginnt überall mit einem eigenen Satz', () => {
    for (const t of cadCap.aufgaben) expect(t.erklaerung!(t.gen()).schritte.map((x) => x.cap).join(' '), t.id).not.toMatch(/gelagert oder befestigt|Welche Grössen sind gegeben/);
  });
  it('IDs kommen im Tool nur einmal vor', () => {
    const alle = FAECHER.flatMap((f) => f.kapitel.flatMap((k) => k.aufgaben.map((t) => t.id)));
    for (const t of cadCap.aufgaben) expect(alle.filter((x) => x === t.id).length, t.id).toBe(1);
  });
  it('Klausur: 10 Aufgaben, 30 P, Nummern der Reihe nach', () => {
    expect(klausur.map((t) => t.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `cck${n}`));
    expect(klausur.reduce((s, t) => s + punkte(t.title), 0)).toBe(30);
    klausur.forEach((t, i) => expect(t.title.startsWith(`Klausur ${i + 1}: `), t.title).toBe(true));
  });
  it('Punkte passen zu den Teilfragen, jede falsche Antwort hat eine Begründung', () => {
    for (const t of cadCap.aufgaben) for (let n = 0; n < 60; n++) {
      const asks = t.asks(t.gen()) as { k: string; opts?: string[]; a?: number; why?: (string | undefined)[] }[];
      if (t.karte === 'klausur') expect(Math.abs(asks.length - punkte(t.title)), t.id).toBeLessThanOrEqual(1);
      for (const x of asks) if (x.opts) x.opts.forEach((w, j) => { expect(w).not.toMatch(/ISO|DIN/); if (j !== x.a) expect(x.why?.[j], `${t.id} ${x.k}: ${w}`).toBeTruthy(); });
    }
  });
});

describe('Kapitel cadcap: Werte', () => {
  it('cc4: Körper nach TopDesign S. 197, Aufgabe 9 (D3 10, F 2, L1–L3 20, 25, 30)', () => {
    const x = a('cc4', { D1: 40, D2: 30, D3: 10, L1: 20, L2: 25, L3: 30, F: 2 });
    expect(x.map((y) => y.v)).toEqual([30, 6, 5]);
  });
  it('cc5: Verknüpfungen: Achse zu Achse, Fläche zu Fläche, Überstand l − t', () => {
    const p = { l: 50, t: 20, n: ['C', 'A', 'B', 'D'], o }, x = a('cc5', p);
    expect([0, 1, 2].map((i) => x[i].opts![x[i].a!])).toEqual(['B und C', 'A und D', 'Drehen um die eigene Achse']); expect(x[3].v).toBe(30);
    expect(new Set(x[0].opts).size).toBe(4); expect(new Set(x[1].opts).size).toBe(4);
  });
  it('cc7: Verknüpftes zieht nach, Exportiertes nicht', () => {
    const x = a('cc7', { a: 20, n: 22, q: 0, o }); expect(x[0].opts![x[0].a!]).toBe('Zeichnung und Baugruppe');
  });
  it('cc16: Jeder Zweck hat das heute übliche Format', () => {
    const x = a('cc16', { k: [0, 1, 2, 3], v: 0, q: 2, o }); expect(x.map((y) => y.opts![y.a!])).toEqual(['STEP', 'DXF', 'STL / 3MF', 'STEP']);
    expect(a('cc16', { k: [3, 0, 1, 2], v: 1, q: 1, o })[0].opts![3]).toBe('PDF');
  });
  it('Klausur 8: 3D geht über STEP, der Laser bekommt DXF', () => {
    const x = a('cck8', { q: [1, 2], v: 1, o }); expect(x.map((y) => y.opts![y.a!])).toEqual(['Umwandlung', 'Einlesen', 'DXF']);
  });
  it('cc8: 80 × 40 × 50 minus ⌀20 × 30 minus 40 × 40 × 20', () => {
    const x = a('cc8', { L: 80, T: 40, H: 50, a: 40, c: 20, d: 20 });
    expect(x[0].v).toBe(160); expect(x[1].v).toBeCloseTo(160 - 9.4248 - 32, 3); expect(x[2].v).toBe(40);
    // Additionsmethode gibt dasselbe: 40·40·30 + 40·40·50 − Bohrung
    expect(x[1].v).toBeCloseTo(48 + 80 - 9.4248, 3);
  });
  it('cc10: Mitte der Toleranzwerte', () => {
    expect([[60, 0, -0.1], [20, 0.1, 0], [40, 0.05, -0.05], [80, -0.02, -0.06], [25, 0.05, 0.01]].map(mitteTol)).toEqual([59.95, 20.05, 40, 79.96, 25.03]);
    expect(tolText([40, 0.05, -0.05])).toBe('40 ±0,05'); expect(tolText([80, -0.02, -0.06])).toBe('80 −0,02/−0,06');
  });
  it('Lösungsweg zeigt Werte ungerundet (cc10, cc14, cck9)', () => {
    const l = (id: string, von: object) => { const t = cadCap.aufgaben.find((x) => x.id === id)!; return t.loesung({ ...(t.gen() as object), ...von } as never).join(' '); };
    for (let i = 0; i < 40; i++) {
      expect(l('cc14', {})).toMatch(/0,012 m|0,02 m/);
      expect(l('cck9', { d: 25 })).toContain('0,025 m');
    }
    const alle = [0, 1, 2, 3].map((i) => l('cc10', { i })).join(' ');
    expect(alle).toContain('(25,05 + 25,01) : 2 = <b>25,03 mm</b>'); expect(alle).toContain('(40,05 + 39,95) : 2');
  });
  it('cc13: Beim vertauschten Plan stimmt die Nummer zu früh/zu spät', () => {
    expect(planTausch(2)).toEqual([0, 1, 2, 3, 6, 5, 4, 7]);
    const x = a('cc13', { i: 2, o }); expect([x[0].opts![x[0].a!], x[1].opts![x[1].a!]]).toEqual(['Nr. 5', 'Nr. 7']);
  });
  it('cc14: ⌀12 und ⌀20, mittlere Drehzahl liegt im Richtwert 70–80 m/min (TB S. 337)', () => {
    for (const [d, n] of [[12, 2000], [20, 1200]]) { expect(vc(d, n)).toBeGreaterThan(70); expect(vc(d, n)).toBeLessThan(80); }
    for (const [d, n] of [[12, 1300], [20, 800]]) expect(vc(d, n)).toBeLessThan(70);
    for (const [d, n] of [[12, 2800], [20, 1700]]) expect(vc(d, n)).toBeGreaterThan(80);
    expect(a('cc14', { w: 0, u: 1, o })[1].v).toBeCloseTo(0.037, 4);
  });
  it('cc15: T = t_r + m · t_e; Beispiel TB S. 302: 32 + 60 = 92 min', () => {
    const x = a('cc15', { tr: 32, te: 20, m: 3, k: 10, o }); expect(x[0].v).toBe(60); expect(x[1].v).toBe(92);
    const y = a('cc15', { tr: 40, te: 5, m: 10, k: 10, o }); expect(y[2].v).toBeCloseTo(9); expect(y[3].v).toBeCloseTo(5.4);
  });
  it('cck5: Genau eine Variante passt nicht zur Grundform', () => {
    const t = klausur[4];
    for (let n = 0; n < 500; n++) {
      const p = t.gen() as { z: { D1: number; D2: number; D3: number; F: number }[]; i: number };
      expect(p.z.map((x) => x.D1 > x.D2 && x.D2 > x.D3 && 2 * x.F < x.D3).map((g, i) => (g ? -1 : i)).filter((i) => i >= 0)).toEqual([p.i]);
    }
  });
  it('cck7: Platte 80 × 50 × 10, Wand 10 × 30, Stifte ⌀12 × 15', () => {
    const x = a('cck7', { L: 80, T: 50, t: 10, w: 10, H: 30, d: 12, h: 15 });
    expect(x[1].v).toBeCloseTo(40 + 24 + 2 * 1.69646, 4); expect(x[2].v).toBeCloseTo(0.529, 3);
  });
  it('cck9: v_c = 340 m/min, ⌀30: n = 3608 1/min (TB S. 326)', () => expect(a('cck9', { D: 50, d: 30, b: 15, l: 40, o })[1].v).toBeCloseTo(3607.5, 1));
  it('cck10: Der gesuchte Schritt steht im Plan vor dem Teil, das vorher drauf muss', () => {
    expect([0, 1, 2].map(montage)).toEqual([[1, 3, 2, 4, 5], [1, 2, 3, 5, 4], [1, 2, 4, 3, 5]]);
    expect([0, 1, 2].map((i) => a('cck10', { i, o })[0].a! + 1)).toEqual([2, 4, 3]);
  });
});
