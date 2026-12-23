// Zeichen-Trainer: jede Variante jeder Aufgabe, dazu Rechenkern und Bedienung.
import { describe, expect, it } from 'vitest';
import '../src/faecher/zeichnung/zeichen-trainer';
import { ALLE } from '../src/faecher/zeichnung/zeichen-trainer/aufgabe';
import { zeichnen } from '../src/core/draw/zeichenblatt';
import { bewerte, K, L, leereZeichnung, mitRundungen, musterZeichnung, pruefeZeichnen, zug, type ZeichnenDaten } from '../src/core/zeichnen';
import { pruefeBaukastenAufgabe } from './baukasten-pruefung';

describe('Zeichen-Trainer: alle Varianten', () => {
  for (const z of ALLE) z.varianten.forEach((p, i) => it(`${z.id} Variante ${i + 1}`, () => {
    pruefeBaukastenAufgabe(`${z.id}/${i + 1}`, zeichnen('', z.blatt(p)));
    expect([z.text(p), ...z.tipps(p)].join(' ')).not.toMatch(/undefined|NaN/);
  }));
});

const blatt = (o: Partial<ZeichnenDaten>): ZeichnenDaten => ({
  daten: [], box: [0, 0, 60, 60], snap: 1, info: () => '', geg: [], sol: [], beleg: { art: 'norm', text: 'nur für den Test' }, ...o,
});
const quadrat = zug('b', [10, 10], [40, 10], [40, 40], [10, 40], [10, 10]);

describe('Zeichen-Trainer: Kern', () => {
  it('rundet eine rechtwinklige Ecke mit dem richtigen Bogen', () => {
    const r = mitRundungen(quadrat, [[10, 10, 5]]);
    expect(r).toHaveLength(5);
    const b = r[4] as { p: [number, number][] };
    for (const [x, y] of b.p) expect(Math.hypot(x - 15, y - 15)).toBeCloseTo(5, 6);
    expect(r[0]).toMatchObject({ x1: 15, y1: 10 });
  });
  it('zu grosser Radius bleibt eckig', () => expect(mitRundungen(quadrat, [[10, 10, 31]])).toHaveLength(4));
  it('falscher Radius gibt einen halben Punkt, falsche Ecke einen Abzug', () => {
    const a = blatt({ geg: quadrat, radien: [3, 5], sol: [{ n: 'Ecke', w: '', e: [[10, 10, 5]] }, { n: 'Loch', w: '', s: [K(25, 25, 4)] }] });
    const z = { ...musterZeichnung(a), e: [[10, 10, 3]] as [number, number, number][] };
    expect(bewerte(a, z).p).toBe(1.5);
    z.e = [[10, 10, 5], [40, 40, 5]];
    expect(bewerte(a, z).p).toBe(1.5);
  });
  it('Mittellinie darf kürzer oder länger sein, sichtbare Kanten nicht', () => {
    const a = blatt({ geg: quadrat, sol: [{ n: 'Mitte', w: '', s: [L('m', 25, 5, 25, 45)] }] });
    for (const [o, u] of [[6, 44], [1, 50]]) expect(bewerte(a, { ...leereZeichnung(), linien: [L('m', 25, o, 25, u)] }).p).toBe(1);
    const b = blatt({ geg: quadrat, sol: [{ n: 'Kante', w: '', s: [L('b', 25, 10, 25, 40)] }] });
    expect(bewerte(b, { ...leereZeichnung(), linien: [L('b', 25, 5, 25, 40)] }).p).toBe(0.5);
  });
  it('¾-Kreis statt Vollkreis gibt nur den halben Punkt', () => {
    const a = blatt({ drei: true, sol: [{ n: 'Gewinde', w: '', s: [K(25, 25, 6, { a: 's', drei: true })] }] });
    expect(bewerte(a, { ...leereZeichnung(), linien: [K(25, 25, 6, { a: 's' })] }).gr[0]).toBe('art');
    expect(bewerte(a, musterZeichnung(a)).p).toBe(1);
  });
  it('Schraffur: gleiche Teile gleich, Nachbarn verschieden', () => {
    const a = blatt({ geg: [...quadrat, L('b', 25, 10, 25, 40)], sol: [{ n: 'A', w: '', h: [[15, 20]], hg: 'A' }, { n: 'B', w: '', h: [[30, 20]], hg: 'B', nicht: 'A' }] });
    const z = (x: 1 | -1, y: 1 | -1) => bewerte(a, { ...leereZeichnung(), h: [{ x: 15, y: 20, d: x }, { x: 30, y: 20, d: y }] }).p;
    expect([z(1, -1), z(-1, 1), z(1, 1)]).toEqual([2, 2, 1.5]);
  });
  it('zweite erlaubte Lösung zählt', () => {
    const a = zeichnen('', blatt({ sol: [{ n: 'links', w: '', s: [L('b', 5, 5, 5, 20)] }], alt: [[{ n: 'rechts', w: '', s: [L('b', 50, 5, 50, 20)] }]] }));
    expect(pruefeZeichnen(musterZeichnung(a, a.alt![0]), a).ok).toBe(true);
  });
});

// Was Punkte gibt, muss im Text oder in der Massliste stehen (Ausnahme: Fehler suchen, dort ist das Finden die Aufgabe)
describe('Text verlangt alles, was zählt', () => {
  for (const z of ALLE.filter((q) => q.familie !== 'fehler')) it(z.id, () => {
    for (const v of z.varianten) {
      const d = z.blatt(v), t = `${z.text(v)} ${d.daten.flat().join(' ')}`.toLowerCase(), li = d.sol.flatMap((g) => g.s ?? []);
      if (li.some((l) => l.a === 'm')) expect(t, `${z.id}: Mittellinie verlangen`).toMatch(/mittellinie|symmetrielinie/);
      if (li.some((l) => l.a === 'v')) expect(t, `${z.id}: verdeckte Kanten verlangen`).toMatch(/verdeckt/);
      if (d.sol.some((g) => g.h)) expect(t, `${z.id}: Schraffur verlangen`).toMatch(/schraff|schnitt/);
    }
  });
});
