// Probeklausuren der Zeichnungstechnik: 10 Aufgaben, genau 30 P, und Tabellenwerte gegen das Buch.
import { describe, expect, it } from 'vitest';
import { normteile } from '../src/faecher/zeichnung/normteile';
import { gestaltungstechnik } from '../src/faecher/zeichnung/gestaltungstechnik';
import { konstruktionsmethodik } from '../src/faecher/zeichnung/konstruktionsmethodik';
import { bemassung } from '../src/faecher/zeichnung/bemassung';
import { passungen } from '../src/faecher/zeichnung/passungen';
import { tb } from '../src/faecher/zeichnung/passungen/klausur';
import { ISO } from '../src/faecher/zeichnung/passungen/aufgaben';
import { ansichten } from '../src/faecher/zeichnung/ansichten';
import { ansicht, kennung } from '../src/faecher/zeichnung/ansichten/koerper';
import { plattenBlock } from '../src/faecher/zeichnung/ansichten/klausur-bilder';
import type { Kapitel } from '../src/core/types';

const KAPITEL: Kapitel[] = [normteile, gestaltungstechnik, konstruktionsmethodik, bemassung, passungen, ansichten];
const zahl = (a: unknown) => (a as { v: number }).v;

describe('Probeklausuren Zeichnung', () => {
  for (const k of KAPITEL) it(`${k.id}: 10 Aufgaben, 30 P, Nummern der Reihe nach`, () => {
    const ts = k.aufgaben.filter((t) => t.karte === 'klausur');
    expect(ts.length).toBe(10);
    expect(ts.reduce((s, t) => s + Number(/\((\d+) P\)$/.exec(t.title)![1]), 0)).toBe(30);
    ts.forEach((t, i) => expect(t.title.startsWith(`Klausur ${i + 1}: `)).toBe(true));
    expect(k.karten!.find((x) => x.id === 'klausur')!.title).toContain('(30 P)');
  });
});

describe('Klausur Normbezeichnungen: Werte', () => {
  const t = (id: string) => normteile.aufgaben.find((x) => x.id === id)!;
  it('ntk2: M10-8.8 in S355, Deckel 15 mm: 12 mm tief, Länge 30 (TB S. 220, 224)', () => {
    const a = t('ntk2').asks({ d: 10, t: 15, m: { t: '', f: 1.2, w: '' }, o: [[0, 1, 2]] } as never);
    expect(zahl(a[0])).toBeCloseTo(12); expect(zahl(a[1])).toBe(30);
  });
  it('ntk5: Lager 6208 mit Ring 40×1,75 (TB S. 275, 279)', () => {
    const a = t('ntk5').asks({ l: ['6208', 40, 18] } as never);
    expect(zahl(a[0])).toBeCloseTo(19.75); expect(zahl(a[1])).toBeCloseTo(23.55); expect(zahl(a[2])).toBeCloseTo(1.25);
  });
  it('ntk6: Stift ⌀8 wäre 9 µm Spiel und 15 µm Übermass, gleiche Stufe wie ⌀10 (TB S. 108)', () => {
    const a = t('ntk6').asks({ s: [10, 15, 6, 15], o: [[0, 1, 2]] } as never);
    expect(zahl(a[0])).toBe(9); expect(zahl(a[1])).toBe(15);
  });
});

describe('Klausur Passungen: Werte aus dem Tabellenbuch', () => {
  const t = (id: string) => passungen.aufgaben.find((x) => x.id === id)!;
  it('Tabelle stimmt mit der Tabelle des Kapitels überein', () => {
    const N: [number, keyof typeof ISO][] = [[16, '10-18'], [25, '18-30'], [40, '30-50'], [60, '50-65'], [70, '65-80']];
    for (const [n, b] of N) for (const k of ['H7', 'f7', 'g6', 'h6', 'k6', 'n6']) expect(tb(n, k), `${n} ${k}`).toEqual(ISO[b][k]);
  });
  it('Breite der Toleranzfelder = Grundtoleranz (IT6 bis IT9)', () => {
    const IT: Record<number, number[]> = { 10: [9, 15, 22, 36], 18: [11, 18, 27, 43], 30: [13, 21, 33, 52], 50: [16, 25, 39, 62], 80: [19, 30, 46, 74] };
    for (const n of [10, 18, 30, 50, 80]) for (const k of ['H7', 'F8', 'G7', 'K7', 'R7', 'N9', 'P9', 'f7', 'g6', 'k6', 'n6', 'h6', 'h9']) {
      const w = tb(n, k); if (w) expect(w[1] - w[0], `${n} ${k}`).toBe(IT[n][Number(k[1]) - 6]);
    }
  });
  it('pak5: ⌀10, G7/h6 und R7/h6 (TopDesign S. 107–108, TB S. 110)', () => {
    const a = t('pak5').asks({ d: 10, r: [[0, 1, 2], [0, 1, 2]] } as never);
    expect(zahl(a[2])).toBe(29); expect(zahl(a[3])).toBe(4);
  });
  it('pak7: ⌀25 R7/h6 ist eine Übermasspassung (TB S. 110)', () => {
    const a = t('pak7').asks({ n: 25, p: 'R7/h6', r: [[0, 1, 2]] } as never);
    expect((a[0] as { v: number }).v).toBe(-7);
    expect((a[1] as { v: number }).v).toBe(-41);
  });
  it('pak7: ⌀55 P9/h9 ist eine Übergangspassung (TopDesign S. 104)', () => {
    const a = t('pak7').asks({ n: 55, p: 'P9/h9', r: [[0, 1, 2]] } as never);
    expect(zahl(a[0])).toBe(42); expect(zahl(a[1])).toBe(-106);
    expect((a[2] as { opts: string[]; a: number }).opts[0]).toBe('Übergangspassung');
  });
});

describe('Klausur Ansichten', () => {
  it('ank2: drei Blöcke geben die gleiche Vorderansicht, der bündige eine andere', () => {
    const v = (a: number, b: number) => kennung(ansicht(plattenBlock(a, b), 'V'));
    expect(v(12, 28)).toBe(v(10, 40)); expect(v(22, 40)).toBe(v(10, 40));
    for (const b of [20, 28]) expect(v(0, b)).not.toBe(v(10, 40));
    // bündig: zwischen Block und Platte ist nur noch eine verdeckte Kante
    expect(ansicht(plattenBlock(0, 20), 'V').linien.some((l) => l.art === 'verdeckt' && l.v1 === 15 && l.v2 === 15)).toBe(true);
  });
});
