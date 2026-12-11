// Mathe P4, P5, P7, P8, P17: Code gegen die Beispiele im Rechenbuch Metall (33. Aufl.) prüfen.
// Kontrolle durch eine zweite Stelle (11.12.2026). Nur Zahlen und Seiten, kein Buchtext.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';

/** Zahlenantworten einer Aufgabe mit eigenen Werten p. */
const zahlen = (kap: string, id: string, p: Record<string, unknown>) => {
  const t = findeKapitel('mathe', kap)!.aufgaben.find((a) => a.id === id)!;
  return (t.asks(p) as NumAsk[]).filter((a) => !('kind' in a) || a.kind === 'num').map((a) => a.v);
};
const nahe = (ist: number, soll: number, rel = 0.005) => expect(Math.abs(ist - soll) / Math.abs(soll)).toBeLessThan(rel);

describe('Pythagoras (RB S. 35–37)', () => {
  it('S. 35 Beispiel: a = 85 mm, c = 160 mm → b = 135,6 mm', () => nahe(zahlen('pythagoras', 'py4', { a: 85, c: 16, rot: 0 })[0], 135.6));
  it('S. 35 Nr. 2: Rahmen 750 × 1200 → Strebe 1415 mm', () => nahe(zahlen('pythagoras', 'py8', { a: 1200, b: 750 })[0], 1415.1));
  it('S. 36 Nr. 6: Vierkant aus ⌀60 → SW = 42,43 mm', () => nahe(zahlen('pythagoras', 'py16', { d: 60 })[0], 42.43));
  it('S. 36 Nr. 7: Sechskant SW 32 → D = 36,95 mm', () => nahe(zahlen('pythagoras', 'py18', { sw: 32 })[0], 36.95));
  it('S. 37 Nr. 17: Brinell D = 10, d = 4,3 → h = 0,486 mm', () => nahe(zahlen('pythagoras', 'py21', { D: 10, d: 4.3 })[0], 0.486, 0.01));
  it('S. 37 Nr. 19: F_c = 8900 N, F_f = 1700 N → F_a = 9061 N', () => nahe(zahlen('pythagoras', 'py27', { art: 'kraft', x: 1700, y: 8900 })[0], 9061));
  it('S. 37 Nr. 20: d = 80, a = 6 → l_s = 21,07 mm', () => nahe(zahlen('pythagoras', 'py22', { d: 80, a: 6, o: [[0, 1, 2]] })[0], 21.07));
});

describe('Winkelfunktionen (RB S. 38–43)', () => {
  it('S. 39 Beispiel 4: Keil l = 100 mm, 7° → h = 12,28 mm (tan)', () => nahe(zahlen('winkelfunktionen', 'wf14', { D: 200, q: 120, w: 7 })[0], 12.28));
  it('S. 39 Beispiel 5: Scheibe ⌀130/⌀75, 25 mm → 47,73°', () => nahe(zahlen('winkelfunktionen', 'wf20', { D: 130, d: 75, l: 25 })[0], 47.73));
  it('S. 42 Beispiel: a = 35, b = 50, γ = 65° → c = 47,4 mm (Kosinussatz)', () => nahe(zahlen('winkelfunktionen', 'wf25', { s: 35, i: 50, w: 65 })[0], 47.4));
});

describe('Längen (RB S. 44–47)', () => {
  it('S. 44 Beispiel: 1600 mm, 14 Löcher, a = 30, b = 10 → p = 120 mm', () => nahe(zahlen('laengen', 'lg5', { n: 14, p: 120, a: 30, b: 10 })[1], 120));
  it('S. 44 Beispiel: 2375 mm, 18 Stäbe, Rand = p → p = 125 mm', () => nahe(zahlen('laengen', 'lg4', { n: 18, p: 125 })[0], 125));
  it('S. 44 Beispiel: 6 m Rohr, l_s = 185, s = 1,2 → 32 Stück, Rest 41,6 mm', () => {
    const [z, r] = zahlen('laengen', 'lg12', { l: 6000, ls: 185, s: 1.2 });
    expect(z).toBe(32);
    nahe(r, 41.6);
  });
  it('S. 46 Beispiel: d = 70 → U = 219,9 mm, α = 110° → l_B = 67,2 mm', () => {
    const [U, lB] = zahlen('laengen', 'lg17', { d: 70, w: 110 });
    nahe(U, 219.9);
    nahe(lB, 67.2);
  });
  it('S. 47 Beispiel: Kreisring d = 180, s = 14 → l = 609,5 mm', () => nahe(zahlen('laengen', 'lg22', { d: 180, s: 14, w: 360, a: false })[1], 609.46));
});

describe('Flächen (RB S. 48–53)', () => {
  it('S. 33 Beispiel Trapez: 200 / 150 / 120 → A = 21 000 mm²', () => nahe(zahlen('flaechen', 'fl5', { l1: 200, l2: 150, b: 120 })[1], 21000));
});

describe('Volumen und Masse (RB S. 54–60)', () => {
  it('S. 55 Beispiel: Bolzen ⌀12 × 30 → V = 3393 mm³', () => nahe(zahlen('volumen', 'vo1', { d: 12, h: 30 })[0], 3393));
  it('S. 55 Beispiel: Vierkant 50 × 120 Stahl → m = 2,355 kg, F_G = 23,1 N', () => {
    const [, m, F] = zahlen('volumen', 'vo19', { a: 50, h: 120, st: 'Stahl' });
    nahe(m, 2.355);
    nahe(F, 23.1);
  });
  it('S. 57 Beispiel: ⌀22, 6,3 m, m′ = 2,98 kg/m → m = 18,77 kg', () => nahe(zahlen('volumen', 'vo23', { i: 0, n: 1, l: 6300 })[0], 18.774));
  it('S. 60 Beispiel: V_e = 1000 cm³, Grat 60 cm³, ⌀40 → q = 6 %, l_1 = 843,5 mm', () => {
    const [q, l1] = zahlen('volumen', 'vo26', { Ve: 1000, gr: 60, d: 40 });
    nahe(q, 6);
    nahe(l1, 843.5);
  });
});
