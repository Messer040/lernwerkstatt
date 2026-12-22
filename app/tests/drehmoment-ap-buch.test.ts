// P61–P65: d39–d42 mit den Buchwerten gegen das Lösungsbuch Arbeitsbuch Physik 2018.
import { describe, expect, it } from 'vitest';
import { drehmoment } from '../src/faecher/physik/drehmoment';
import { probeWerte } from '../src/core/erst';

const t = (id: string) => drehmoment.aufgaben.find((x) => x.id === id)!;
const v = (id: string, i: number) => (t(id).asks(probeWerte(t(id)))[i] as { v: number }).v;

describe('Arbeitsbuch Physik: Hebel und Schwerpunkt, zweite Runde', () => {
  it('d39 29/20: 160 N; Buch 184,6 N und 15 % (mit 130 mm gerundet), genau 184,75 N und 15,5 %', () => {
    expect(v('d39', 0)).toBeCloseTo(160, 6);
    expect(v('d39', 1)).toBeCloseTo(184.752, 2);
    expect((750 * 32) / 130).toBeCloseTo(184.6, 1);
    expect(v('d39', 2)).toBeCloseTo(15.47, 2);
  });
  it('d40 28/9 und 28/11 (Lösungsbuch): 1,5 N, 50 mm, 10 mm kürzen', () => {
    expect(v('d40', 0)).toBeCloseTo(1.5, 6);
    expect(v('d40', 1)).toBeCloseTo(50, 6);
    expect(v('d40', 2)).toBeCloseTo(10, 6);
  });
  it('d42 31/7 (Lösungsbuch): 28,86 cm³, 65,09 cm³, x = 31 mm', () => {
    expect(v('d42', 0)).toBeCloseTo(28.86, 1);
    expect(v('d42', 1)).toBeCloseTo(65.09, 1);
    expect(v('d42', 2)).toBeCloseTo(30.98, 1);
  });
  it('d42 d): grössere Bohrung schiebt den Schwerpunkt bei allen Zufallswerten nach links', () => {
    for (let i = 0; i < 200; i++) {
      const p = t('d42').gen() as { d: number };
      const x = (q: object) => (t('d42').asks(q)[2] as { v: number }).v;
      expect(x({ ...p, d: p.d + 4 })).toBeLessThan(x(p));
    }
  });
});
