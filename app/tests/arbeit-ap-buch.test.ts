// P61–P65: as12–as17 mit den Buchwerten gegen das Lösungsbuch Arbeitsbuch Physik 2018.
// Das Buch rechnet mit g = 10 m/s². Wo g vorkommt, wird der Buchwert zuerst mit g = 10 nachgerechnet, dann unser Wert mit 9,81.
import { describe, expect, it } from 'vitest';
import { arbeitEnergie } from '../src/faecher/physik/arbeit-energie';
import { probeWerte } from '../src/core/erst';

const v = (id: string, i: number, p?: object) => {
  const t = arbeitEnergie.aufgaben.find((x) => x.id === id)!;
  return (t.asks(p ?? probeWerte(t))[i] as { v: number }).v;
};
const o = [[0, 1, 2, 3]];
const cos = (a: number) => Math.cos((a * Math.PI) / 180);

describe('Arbeitsbuch Physik: Feder und Energie, zweite Runde', () => {
  it('as12 22/9 (Lösungsbuch): 150 kN/m = 150 N/mm je Feder', () => {
    expect(v('as12', 0)).toBeCloseTo(1500, 6);
    expect(v('as12', 1)).toBeCloseTo(150, 6);
    expect(v('as12', 2)).toBeCloseTo(10.5, 6);
  });
  it('as12 Rechenweg mit 22/8 (Lösungsbuch): 7 kN auf 2 Federn, 80 mm → 43 750 N/m', () => {
    expect(v('as12', 1, { n: 2, F: 7, s: 80 })).toBeCloseTo(43.75, 6);
  });
  it('as13 22/12 (Lösungsbuch): 121,5 N', () => {
    expect(v('as13', 0)).toBeCloseTo(121.5, 6);
    expect(v('as13', 1)).toBeCloseTo(12.385, 2);
  });
  it('as14 93/10: 3,0 J (Lösungsbuch); h = 0,60 m im Buch mit g = 10, bei uns 0,612 m', () => {
    expect(v('as14', 0)).toBeCloseTo(3, 6);
    expect((v('as14', 1) * 9.81) / 10).toBeCloseTo(0.6, 6);
    expect(v('as14', 1)).toBeCloseTo(0.6116, 3);
    expect(Math.sqrt((2 * (3 - 0.5 * 10 * 0.3)) / 0.5)).toBeCloseTo(2.45, 2); // Buch, g = 10
    expect(v('as14', 2)).toBeCloseTo(Math.sqrt((2 * (3 - 0.5 * 9.81 * 0.3)) / 0.5), 6);
  });
  it('as15 94/15 (Lösungsbuch): h = 0,351 m; mit g = 10: 2,81 J, 2,65 m/s, 1,95 m/s', () => {
    expect(v('as15', 0)).toBeCloseTo(0.351, 3);
    const z = 10 / 9.81;
    expect(v('as15', 1) * z).toBeCloseTo(2.81, 2);
    expect(v('as15', 2) * Math.sqrt(z)).toBeCloseTo(2.65, 2);
    expect(v('as15', 3) * Math.sqrt(z)).toBeCloseTo(1.95, 2);
    expect(v('as15', 3)).toBeCloseTo(Math.sqrt(2 * 9.81 * 1.2 * (cos(30) - cos(45))), 6);
  });
  it('as16 94/14 (Lösungsbuch): 500 kJ und 0,12 K mit g = 10 und c = 4,2; bei uns 490,5 kJ und 0,117 K', () => {
    expect((v('as16', 0) * 10) / 9.81).toBeCloseTo(500, 6);
    expect(((v('as16', 1) * 10) / 9.81) * (4.18 / 4.2)).toBeCloseTo(0.12, 2);
    expect(v('as16', 1)).toBeCloseTo(0.1173, 4);
    expect(v('as16', 3)).toBeCloseTo(426.1, 1);
  });
  it('as17 94/19: Buch mit g = 10: 5,83 m/s und 1,37 m; Energiebilanz bei uns geht auf', () => {
    const buch = (g: number) => {
      const vv = Math.sqrt((2500 * 0.04 ** 2) / 0.1 - 2 * g * 1.5 * 0.2);
      return [vv, vv ** 2 / 2 / g / (1 + 0.2 / Math.tan((40 * Math.PI) / 180))];
    };
    expect(buch(10)[0]).toBeCloseTo(5.83, 2);
    expect(buch(10)[1]).toBeCloseTo(1.37, 2);
    expect(v('as17', 2)).toBeCloseTo(buch(9.81)[0], 6);
    expect(v('as17', 3)).toBeCloseTo(buch(9.81)[1], 6);
  });
  it('as17: die Restenergie bleibt bei allen Zufallswerten klar positiv, as13 nutzt vier Antworten', () => {
    const t = arbeitEnergie.aufgaben.find((x) => x.id === 'as17')!;
    for (let i = 0; i < 300; i++) expect((t.asks(t.gen())[3] as { v: number }).v).toBeGreaterThan(0.2);
    expect((arbeitEnergie.aufgaben.find((x) => x.id === 'as13')!.asks({ R: 27, L0: 45, o })[2] as { opts: string[] }).opts).toHaveLength(4);
  });
});
