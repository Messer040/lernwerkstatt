// Mathe P21 Grundrechnen: Code gegen die Beispiele im Rechenbuch Metall (33. Aufl.) S. 9–18 prüfen.
// Nur Zahlen und Seiten, kein Buchtext.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import { pruefeZahl } from '../src/core/pruefen';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import { dual, hex, lang, teilkopf, vonLinks } from '../src/faecher/mathe/grundrechnen/aufgaben';

const aufgabe = (id: string) => findeKapitel('mathe', 'grundrechnen')!.aufgaben.find((a) => a.id === id)!;
const zahlen = (id: string, p: Record<string, unknown>) => (aufgabe(id).asks(p) as NumAsk[]).filter((a) => !('kind' in a) || a.kind === 'num').map((a) => a.v);
const richtig = (id: string, p: Record<string, unknown>, i = 0) => {
  const a = (aufgabe(id).asks(p) as ChoiceAsk[]).filter((x) => x.kind === 'choice')[i];
  return a.opts[a.a];
};
const nahe = (ist: number, soll: number, rel = 0.002) => expect(Math.abs(ist - soll) / Math.abs(soll)).toBeLessThan(rel);
const o = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];

describe('Zahlensysteme (RB S. 9–10)', () => {
  it('S. 9: 857 = 8 · 10² + 5 · 10 + 7', () => expect(8 * 100 + 5 * 10 + 7).toBe(857));
  it('S. 9: 14 → 1110 (Restverfahren)', () => {
    expect(dual(14)).toBe('1110');
    expect(richtig('gr27', { z: 14, o })).toBe('1110');
  });
  it('S. 9: 10110 → 22', () => expect(zahlen('gr26', { z: 22 })[0]).toBe(parseInt('10110', 2)));
  it('S. 10: 2016 → 7E0', () => expect(richtig('gr29', { z: 2016, o })).toBe('7E0'));
  it('S. 10: A2F → 2607', () => expect(zahlen('gr28', { h: 'A2F' })[0]).toBe(2607));
  it('S. 10 Nr. 4: 111000 → 38, 11100011 → E3 (Vierergruppen)', () => {
    expect(richtig('gr30', { z: 56, o })).toBe('38');
    expect(hex(parseInt('11100011', 2))).toBe('E3');
    expect(vonLinks('111000')).toBe('E0');
  });
});

describe('Grundrechenarten (RB S. 11–13)', () => {
  it('S. 11: 16 + (9 − 5) = 20, 16 − (9 − 5) = 12', () => expect(zahlen('gr2', { a: 16, b: 9, c: 5 })).toEqual([20, 12]));
  it('S. 12–13: 8 · (3 − 2) + 4 · (16 − 5) = 52, (3 + 5) · (10 − 7) = 24', () =>
    expect(zahlen('gr3', { a: 8, b: 3, c: 2, d: 4, e: 16, f: 5, g: 3, h: 5, i: 10, j: 7 })).toEqual([52, 24]));
  it('S. 12: (3 + 4) : 2 = 3,5', () => nahe(zahlen('gr5', { a: 3, b: 4, c: 3, d: 1, o })[0], 3.5));
  it('S. 13 Nr. 1a: 217,583 − 27,14 · 0,043 + 12 = 228,42', () => nahe(zahlen('gr4', { a: 217.583, b: 27.14, c: 0.043, d: 12 })[0], 228.42, 1e-5));
  it('S. 11: 1,574 → 1,57; 1,575 → 1,58', () => {
    expect(richtig('gr6', { g: 1, c: 57, t: 4, m: 24, d1: 3, d4: 7, o })).toBe('1,57 Fr.');
    expect(richtig('gr6', { g: 1, c: 57, t: 5, m: 24, d1: 3, d4: 7, o })).toBe('1,58 Fr.');
  });
});

describe('Bruchrechnen (RB S. 14)', () => {
  it('Nr. 1a: 3/4 auf Nenner 24 → 18/24', () => expect(zahlen('gr9', { a: 3, b: 4, N: 24 })).toEqual([6, 18]));
  it('Nr. 2f: 210/315 → 2/3, Nr. 2g: 84/588 → 1/7', () => {
    expect(zahlen('gr10', { Zz: 210, N: 315 })).toEqual([2, 3]);
    expect(zahlen('gr10', { Zz: 84, N: 588 })).toEqual([1, 7]);
  });
  it('Tabelle 2: 3/8 = 0,375; 0,48 = 12/25', () => {
    expect(zahlen('gr11', { z: 3, nn: 8, d2: 48, o })[0]).toBe(0.375);
    expect(richtig('gr11', { z: 3, nn: 8, d2: 48, o })).toBe('12/25');
  });
  it('Teilkopf: 40 : 12 = 3 1/3 → 6 Löcher auf dem 18er Kreis', () => {
    expect(teilkopf(12)).toMatchObject({ w: 3, z: 1, nn: 3 });
    expect(zahlen('gr14', { T: 12, L: 18 })).toEqual([3, 6]);
  });
});

describe('Potenzen und Wurzeln (RB S. 15–18)', () => {
  it('S. 15: l = 5 mm → A = 25 mm², V = 125 mm³', () => expect(zahlen('gr15', { l: 5 })).toEqual([25, 125]));
  it('S. 16: 3² · 3³ = 3⁵, 4³ : 4² = 4¹, 4² · 6² = 576', () => expect(zahlen('gr17', { x: 3, m: 2, k: 3, y: 4, i: 3, j: 2, u: 4, w: 6 })).toEqual([5, 1, 576]));
  it('S. 15: 4 200 000 = 4,2 · 10⁶, 0,000 004 2 = 4,2 · 10⁻⁶', () => {
    expect(zahlen('gr18', { m: 4.2, e: 6 })).toEqual([4.2, 6]);
    expect(lang(4.2, 6)).toBe("4'200'000");
    expect(lang(4.2, -6)).toBe('0,000 004 2');
  });
  it('S. 16: 7 · 10⁻² = 0,07', () => nahe(zahlen('gr21', { nn: 1, k: 7, j: 2, a: 5, o })[1], 0.07));
  it('S. 17: √16 = 4, ∛27 = 3', () => expect(zahlen('gr22', { s: 4, a: 3 })).toEqual([4, 3]));
  it('S. 18 Nr. 8: √(8² + 6²) = 10, √(15² − 12²) = 9', () => {
    const [a, b] = zahlen('gr23', { x: 8, y: 6, c: 15, b: 12, o });
    nahe(a, 10);
    nahe(b, 9);
  });
  it('S. 17: √(9 · 16) = 12, √(9/25) = 0,6; S. 18 Nr. 6b: ∛0,008 = 0,2', () => {
    const [a, b, c] = zahlen('gr24', { a: 9, b: 16, p: 9, q: 25, r: 0.008 });
    nahe(a, 12);
    nahe(b, 0.6);
    nahe(c, 0.2);
  });
});

describe('Prüfer 11.12.: Annahme der Antworten', () => {
  const num = (id: string, p: Record<string, unknown>, i = 0) => (aufgabe(id).asks(p) as NumAsk[])[i];
  it('Ganze Resultate nur exakt: A2F = 2607, 2606 und 2600 gelten nicht', () => {
    const a = num('gr28', { h: 'A2F' });
    expect(pruefeZahl('2607', a).ok).toBe(true);
    expect(pruefeZahl('2606', a).ok).toBe(false);
    expect(pruefeZahl('2600', a).ok).toBe(false);
  });
  it('gr4: 176,665 kaufmännisch → 176,67; abgeschnitten 176,66 gilt nicht', () => {
    const p = { a: 159.953, b: 16.1, c: 0.08, d: 18 };
    const a = num('gr4', p);
    expect(pruefeZahl('176,67', a).ok).toBe(true);
    expect(pruefeZahl('176,66', a).ok).toBe(false);
  });
  it('gr6: keine Antwort hat den gleichen Wert wie die richtige (6,6 = 6,60)', () => {
    const wert = (s: string) => Number(s.replace(' Fr.', '').replace(',', '.'));
    for (let i = 0; i < 2000; i++) {
      const t = aufgabe('gr6'), c = t.asks(t.gen())[0] as ChoiceAsk;
      c.opts.forEach((s, j) => j !== c.a && expect(wert(s)).not.toBe(wert(c.opts[c.a])));
    }
  });
  it('gr19: «grösser» und «kleiner als die Toleranz» etwa gleich oft', () => {
    let g = 0;
    for (let i = 0; i < 2000; i++) {
      const t = aufgabe('gr19'), c = t.asks(t.gen())[2] as ChoiceAsk;
      if (c.opts[c.a].startsWith('grösser')) g++;
    }
    expect(g).toBeGreaterThan(700);
    expect(g).toBeLessThan(1300);
  });
});
