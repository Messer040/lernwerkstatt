// Probeklausuren der Zeichnungstechnik: 10 Aufgaben, genau 30 P, und Tabellenwerte gegen das Buch.
import { describe, expect, it } from 'vitest';
import { normteile } from '../src/faecher/zeichnung/normteile';
import { gestaltungstechnik } from '../src/faecher/zeichnung/gestaltungstechnik';
import { konstruktionsmethodik } from '../src/faecher/zeichnung/konstruktionsmethodik';
import { bemassung } from '../src/faecher/zeichnung/bemassung';
import { passungen } from '../src/faecher/zeichnung/passungen';
import { tb } from '../src/faecher/zeichnung/passungen/klausur';
import { ISO } from '../src/faecher/zeichnung/passungen/aufgaben';
import { zeichnungenLesen } from '../src/faecher/zeichnung/zeichnungen-lesen';
import { normbezeichnungen } from '../src/faecher/zeichnung/normbezeichnungen';
import { KLEMM_H, PF, SISCH } from '../src/faecher/zeichnung/normbezeichnungen/klausur';
import { ansichten } from '../src/faecher/zeichnung/ansichten';
import { ansicht, kennung } from '../src/faecher/zeichnung/ansichten/koerper';
import { plattenBlock } from '../src/faecher/zeichnung/ansichten/klausur-bilder';
import { gpsZeichnungLesen } from '../src/faecher/zeichnung/gps-zeichnung-lesen';
import type { Kapitel } from '../src/core/types';

<<<<<<< HEAD
const KAPITEL: Kapitel[] = [normteile, normbezeichnungen, gestaltungstechnik, konstruktionsmethodik, bemassung, passungen, ansichten, zeichnungenLesen];
=======
const KAPITEL: Kapitel[] = [normteile, gestaltungstechnik, konstruktionsmethodik, bemassung, passungen, ansichten, gpsZeichnungLesen];
>>>>>>> 53a526b (GPS: Probeklausur 30 P (gpk1–gpk10))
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

describe('Klausur Zeichnungslesen: Werte', () => {
  const t = (id: string) => zeichnungenLesen.aufgaben.find((x) => x.id === id)!;
  it('zlk5: Lager 6004 B = 12 (TB S. 275), Ring 20×1,2 mit d2 = 19 (TB S. 279)', () => {
    const a = t('zlk5').asks({ L: 14, sp: 0.1 } as never);
    expect(zahl(a[0])).toBe(38); expect(zahl(a[1])).toBeCloseTo(39.3); expect(zahl(a[2])).toBeCloseTo(0.5);
  });
  it('zlk6: ⌀20 H7/g6, H7/f7, F7/h6 (NA Tab. 106/1, 107/1; TB S. 108)', () => {
    const o = [[0, 1, 2, 3]];
    for (const [q, h, m] of [[['H7', 'g6'], 41, 7], [['H7', 'f7'], 62, 20], [['F7', 'h6'], 54, 20]] as const) {
      const a = t('zlk6').asks({ q, o } as never);
      expect(zahl(a[0])).toBe(h); expect(zahl(a[1])).toBe(m);
    }
  });
  it('zlk7: Stückliste mit 6 Schrauben M5×16, Deckel 5 mm: 16 Teile, 11 Normteile, 11 mm tief, mindestens 1,2 · d (TB S. 220)', () => {
    const a = t('zlk7').asks({ n: 6, t: 5 } as never);
    expect(zahl(a[0])).toBe(16); expect(zahl(a[1])).toBe(11); expect(zahl(a[2])).toBe(11);
    expect(zahl(a[2])).toBeGreaterThanOrEqual(1.2 * 5);
  });
  it('zlk8: Langloch 46 mm, Schaft ⌀16: 30 mm Weg', () => {
    expect(zahl(t('zlk8').asks({ b: [0, 1, 2, 3], l: 46, o: [[0, 1, 2, 3], [0, 1, 2, 3]] } as never)[1])).toBe(30);
  });
});

describe('Klausur Normbezeichnungen (nbk): Werte', () => {
  const a = (id: string, p: object) => normbezeichnungen.aufgaben.find((x) => x.id === id)!.asks(p as never);
  const o = [[0, 1, 2, 3], [0, 1, 2, 3]];
  it('Tabellen: Klemmmuttern ISO 7040 (NA Tab. 256/1, TB S. 242)', () => expect(KLEMM_H).toEqual({ 8: 9.5, 10: 11.9, 12: 14.9, 16: 19.1, 20: 22.8 }));
  it('Tabellen: Sicherungsscheiben DIN 6799, d2, d3, d1 von/bis (TB S. 279)', () => {
    expect(SISCH.map((x) => [x.d2, x.d3, x.von, x.bis])).toEqual([[7, 14.3, 8, 11], [8, 16.3, 9, 12], [9, 18.8, 10, 14], [10, 20.4, 11, 15], [12, 23.4, 13, 18], [15, 29.4, 16, 24]]);
    for (const x of SISCH) for (const d of x.d1) expect(d >= x.von && d <= x.bis).toBe(true);
  });
  it('Tabellen: Passfedern DIN 6885-1, d über/bis, b, h, t1 (TB S. 253)', () =>
    expect(PF.map((x) => [x.von, x.bis, x.b, x.h, x.t1])).toEqual([[17, 22, 6, 6, 3.5], [22, 30, 8, 7, 4], [30, 38, 10, 8, 5], [38, 44, 12, 8, 5], [44, 50, 14, 9, 5.5]]));
  it('nbk1: M12, Kopfhöhe 7,5 mm: 57,5 mm gemessen gibt l = 50 (NA Tab. 254/1)', () => {
    const p = { d: 12, l: 50, k: '8.8', o }, t = normbezeichnungen.aufgaben.find((x) => x.id === 'nbk1')!;
    expect(zahl(a('nbk1', p)[1])).toBe(50); expect(t.loesung(p as never)[2]).toContain('57,5 − 7,5 = 50 mm');
  });
  it('nbk3: M12, Mutter 4,1 mm höher, 8 mm werden 3,9 mm, nötig 5,25 mm (NA S. 256)', () => {
    const x = a('nbk3', { d: 12, u: 8, o });
    expect(zahl(x[0])).toBe(4.1); expect(zahl(x[1])).toBe(3.9); expect((x[2] as { opts: string[]; a: number }).opts[0]).toMatch(/^Nein, es stehen weniger/);
    expect((a('nbk3', { d: 12, u: 11, o })[2] as { opts: string[] }).opts[0]).toMatch(/^Ja, es stehen mehr/);
  });
  it('nbk4: DIN 6799-9 auf Zapfen 12: Nut 1,5 mm tief, Rand 3,4 mm (TB S. 279)', () => {
    const x = a('nbk4', { i: 2, d1: 12, o }); expect(zahl(x[1])).toBe(1.5); expect(zahl(x[2])).toBe(3.4);
  });
  it('nbk6: 15 + 18 = 33 mm, abgerundet 32 mm (NA S. 272, TB S. 249)', () => {
    const x = a('nbk6', { d: 6, t1: 15, t2: 18, o }); expect(zahl(x[0])).toBe(32); expect(zahl(x[1])).toBe(1);
  });
  it('nbk7: Passfeder A 8×7×40: 32 mm gerade, 3 mm vor (TB S. 253)', () => {
    const x = a('nbk7', { i: 1, d: 28, l: 40, o }); expect(zahl(x[1])).toBe(32); expect(zahl(x[2])).toBe(3);
  });
  it('nbk8: 4×11 klemmt 5 … 6,5 mm: Blech 2 höchstens 4,5 mm, h = 4,5 mm (NA Tab. 275/2)', () => {
    const x = a('nbk8', { n: 1, L: 11, s1: 2, x: 5.5, o }); expect(zahl(x[0])).toBe(4.5); expect(zahl(x[1])).toBe(4.5);
  });
  it('nbk9: M12, 2 × 12 mm, Scheibe 2,5 mm: Klemmlänge 29 mm, 2 Scheiben pro Schraube (NA Tab. 257/1)', () => {
    const x = a('nbk9', { d: 12, t: 12, n: 6, f: 'sch', o }); expect(zahl(x[1])).toBe(12); expect(zahl(x[2])).toBe(29);
    expect(zahl(a('nbk9', { d: 12, t: 12, n: 6, f: 'mu', o })[1])).toBe(6);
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

describe('Klausur GPS: Werte', () => {
  const t = (id: string) => gpsZeichnungLesen.aufgaben.find((x) => x.id === id)!;
  it('gpk4: Höhe 40, Position 0,2 ohne ⌀: 39,9 bis 40,1 mm', () => {
    const a = t('gpk4').asks({ L: 90, h: 40, tP: 20, tR: '0,05', tB: 10, o: [[0, 1, 2, 3]] } as never);
    expect(zahl(a[1])).toBeCloseTo(39.9); expect(zahl(a[2])).toBeCloseTo(40.1);
  });
  it('gpk5: Bolzen ⌀12 0/−0,1, ⌀0,05 Ⓜ: MMVS 12,05, bei 11,96 → 0,09, max 0,15', () => {
    const a = t('gpk5').asks({ d: 12, T: 10, t: 5, k: 4, o: [[0, 1, 2, 3]] } as never);
    expect(zahl(a[0])).toBeCloseTo(12.05); expect(zahl(a[1])).toBeCloseTo(0.09); expect(zahl(a[2])).toBeCloseTo(0.15);
  });
  it('gpk6: L = 60, 5′: f = 60 · tan(5/60°) = 0,0873 mm', () => {
    const a = t('gpk6').asks({ w: 20, L: 60, m: 5, t: 8 } as never);
    expect(zahl(a[0])).toBeCloseTo(0.08727, 4);
    expect(zahl(a[2])).toBeCloseTo(4.584, 2); // arctan(0,08 : 60) = 4,58′
  });
  it('gpk9: Δx 0,03, Δy 0,04 → f = 0,1 mm, an der Grenze gut', () => {
    const a = t('gpk9').asks({ i: 1, d: [30, -40], t: 100, o: [[0, 1, 2, 3]] } as never);
    expect(zahl(a[0])).toBeCloseTo(0.1); expect((a[1] as { a: number }).a).toBe(0);
  });
  it('gpk8: Einfacher Lauf und Gesamtlauf', () => {
    const a = t('gpk8').asks({ w: [[0, 1, 0, -1], [1, 2, 1, 1], [3, 2, 3, 4]], tg: 4 } as never);
    expect(zahl(a[0])).toBeCloseTo(0.02); expect(zahl(a[1])).toBeCloseTo(0.05); expect((a[2] as { a: number }).a).toBe(1);
  });
});
