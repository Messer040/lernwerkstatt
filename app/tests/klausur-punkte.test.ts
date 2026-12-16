// Probeklausuren Maschinentechnik: 10 Aufgaben, zusammen genau 30 P, so viele Teilfragen wie Punkte (höchstens eine weniger).
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';

const KAPITEL = ['lagerarten', 'fuehrungen', 'wellen', 'kegel', 'pressverband', 'fuegen'];

describe('Probeklausuren 30 P', () => {
  const ma = FAECHER.find((f) => f.id === 'maschinen')!;
  for (const id of KAPITEL) {
    const k = ma.kapitel.find((x) => x.id === id)!;
    const T = k.aufgaben.filter((t) => t.karte === 'klausur');
    const punkte = (t: string) => Number(/\((\d+) P\)$/.exec(t)?.[1] ?? NaN);
    it(`${id}: 10 Aufgaben, 30 Punkte, Nummern 1 bis 10`, () => {
      expect(k.karten.some((c) => c.id === 'klausur')).toBe(true);
      expect(T.length).toBe(10);
      expect(T.reduce((s, t) => s + punkte(t.title), 0)).toBe(30);
      T.forEach((t, i) => expect(t.title.startsWith(`Klausur ${i + 1}: `), t.title).toBe(true));
    });
    it(`${id}: Punkte passen zu den Teilfragen, Antworten sind verschieden`, () => {
      for (const t of T) for (let n = 0; n < 60; n++) {
        const p = t.gen(), asks = t.asks(p) as { k: string; opts?: string[]; a?: number; why?: (string | undefined)[] }[];
        expect(Math.abs(asks.length - punkte(t.title)), `${t.id}: ${asks.length} Teilfragen`).toBeLessThanOrEqual(1);
        for (const a of asks) if (a.opts) {
          expect(new Set(a.opts).size, `${t.id} ${a.k}`).toBe(a.opts.length);
          a.opts.forEach((_, j) => { if (j !== a.a) expect(a.why?.[j], `${t.id} ${a.k}: Begründung ${j}`).toBeTruthy(); });
        }
      }
    });
  }
});
