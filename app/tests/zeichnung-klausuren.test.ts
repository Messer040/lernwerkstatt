// Probeklausuren der Zeichnungstechnik: 10 Aufgaben, genau 30 P, und Tabellenwerte gegen das Buch.
import { describe, expect, it } from 'vitest';
import { normteile } from '../src/faecher/zeichnung/normteile';
import { gestaltungstechnik } from '../src/faecher/zeichnung/gestaltungstechnik';
import { konstruktionsmethodik } from '../src/faecher/zeichnung/konstruktionsmethodik';
import { bemassung } from '../src/faecher/zeichnung/bemassung';
import type { Kapitel } from '../src/core/types';

const KAPITEL: Kapitel[] = [normteile, gestaltungstechnik, konstruktionsmethodik, bemassung];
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
