// N11 (21.12.): Erster Aufruf = Werte des Arbeitsbuchs Physik 2018; Resultate gegen das Lösungsbuch.
// Abweichungen nur durch g = 9,81 m/s² (Buch: g ≈ 10) und Rundung im Buch (sin 2,5° = 0,0436).
import { describe, expect, it } from 'vitest';
import { AUFGABEN_ABWAERTS } from '../src/faecher/physik/einfache-maschinen/abwaerts';
import { AUFGABEN_REIBVERLUST } from '../src/faecher/physik/arbeit-energie/reibverlust';

const alle = [...AUFGABEN_ABWAERTS, ...AUFGABEN_REIBVERLUST];
const werte = (id: string) => {
  const t = alle.find((x) => x.id === id)!;
  return t.asks(t.gen()).map((a) => ('v' in a ? a.v : NaN));
};
const nah = (ist: number, soll: number, rel = 0.01) => expect(Math.abs(ist - soll) / Math.abs(soll)).toBeLessThan(rel);

describe('N11 gegen das Lösungsbuch Arbeitsbuch Physik', () => {
  it('52/4: Kiste die Rampe hinunter, F_Z = 63,9 N', () => nah(werte('m44')[2], 63.9));
  it('52/9: Bremskraft Lkw 613 N', () => nah(werte('m45')[2], 613));
  it('52/7: Grenzwinkel bei μ = 0,03 ist 1,718°', () => nah(werte('m46')[2], 1.718, 0.002));
  it('42/4: F_s = 140 N, F = 198 N', () => {
    const [Fs, F] = werte('as2');
    nah(Fs, 140, 0.001);
    nah(F, 198, 0.002);
  });
  it('94/17: μ = 0,43 (mit g = 9,81)', () => nah(werte('as3')[4], 0.43, 0.01));
  it('94/20: v = 3,0 m/s, s = 3,0 m', () => {
    const [v, s] = werte('as4');
    nah(v, 3.0, 0.015); // Buch mit g = 10
    nah(s, 3.0, 0.005);
  });
  it('94/18: F_R = 0,675 N → μ ≈ 0,225 (Buch g = 10), v nach 25 m = 10,6 m/s', () => {
    const [, mu, v] = werte('as5');
    nah(mu, 0.225, 0.025);
    nah(v, 10.6, 0.002);
  });
});
