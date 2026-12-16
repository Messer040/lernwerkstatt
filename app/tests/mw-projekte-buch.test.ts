// Buchpaket P60: Rechenfunktionen der Probetest-Aufgaben gegen Werte aus Machine World Kap. 5 und 9
// (aus der Zeichnung oder nachgerechnet, Machine World hat keine Lösungen) und gegen Tabellenwerte.
import { describe, expect, it } from 'vitest';
import { druckMit, hang, hebel, kraftBei, rate, saeule, TELLER_A } from '../src/faecher/maschinen/federn/probetest';
import { spindelkraft, SPLINT } from '../src/faecher/maschinen/schrauben/probetest';
import { SPANNSTIFT_F, spannMoment } from '../src/faecher/maschinen/welle-nabe/probetest';
import { BUCHSEN, LAGER, NUT_M, RING_BOHRUNG, RING_WELLE, spiele } from '../src/faecher/maschinen/lagerarten/probetest';
import { lagerkraft } from '../src/faecher/maschinen/riemen-ketten/probetest';
import { kopfkreis, umfang } from '../src/faecher/maschinen/zahnrad/probetest';

describe('Machine World Kap. 9, Seilklemme und Feder', () => {
  it('9.4.2/9.4.4/9.4.6/9.4.12 Federkräfte wie in der Zeichnung S. 347/348', () => {
    const R = rate(8478, 426.8, 156.8);
    expect(R).toBeCloseTo(31.4, 3);
    expect(Math.round(kraftBei(R, 426.8, 281.46))).toBe(4564);
    expect(Math.round(kraftBei(R, 426.8, 306.16))).toBe(3788);
    expect(Math.round(kraftBei(R, 426.8, 210.24))).toBe(6800);
  });
  it('9.4.9–9.4.11 Schliesskraft, Reibkraft, Sicherheit (zwei Federn, zwei Reibflächen)', () => {
    const FK = hebel(2 * 3788, 155, 45), FR = 2 * 0.2 * FK;
    expect(FK).toBeCloseTo(26095, 0);
    expect(FR / hang(6000, 20)).toBeCloseTo(5.09, 2);
  });
  it('9.3.16 Spiel mit E6/g7 bei ⌀25', () => {
    const q = spiele([53, 40], [-7, -28]);
    expect(q.max).toBeCloseTo(0.081, 6);
    expect(q.min).toBeCloseTo(0.047, 6);
  });
});

describe('Machine World Kap. 9, Eintrieb und Bremse', () => {
  it('9.5.12 Lagerbelastung, 9.5.13 Zugkraft in der Gewindestange', () => {
    const q = lagerkraft(2, 20, 0.8, 10);
    expect(q.R).toBeCloseTo(2.722, 3);
    expect(q.w).toBeCloseTo(11.55, 1);
    expect(spindelkraft(0.8, 20)).toBeCloseTo(1.504, 3);
  });
  it('9.5.15 Spannsatz: Katalog 2890 Nm passt zu 100 kN am ⌀60 (rund 4 %)', () => {
    expect(Math.abs(spannMoment(100, 60) / 2890 - 1)).toBeLessThan(0.05);
  });
  it('9.6.2/9.6.4 Tellerfedern A 90, 30 Stück wechselsinnig', () => {
    const q = saeule(TELLER_A.find((z) => z.De === 90)!, 30);
    expect(q).toEqual({ L0: 210, s: 45, F: 31.4 });
  });
  it('9.6.7/9.6.8 Zylinderkraft und Druck', () => {
    const FZ = hebel(31.4, 220, 330);
    expect(FZ).toBeCloseTo(20.93, 2);
    expect(druckMit(FZ * 1000, 80, 0.9) * 10).toBeCloseTo(46.3, 1);
  });
});

describe('Machine World Kap. 5, Getriebe', () => {
  it('5.3.2–5.3.4 Zähnezahl, Kopfkreis, Blattspitze', () => {
    expect(Math.round(10.7 * 14)).toBe(150);
    expect(kopfkreis(0.5, 150)).toBe(76);
    expect(umfang(710, 28000 / 10.7)).toBeCloseTo(97.28, 2);
  });
});

describe('Tabellen in sich stimmig', () => {
  it('Lager: Bohrung = Kennzahl · 5, Ringe und Nut für jedes Lager vorhanden', () => {
    for (const z of LAGER) {
      expect(Number(z.k.slice(2)) * 5).toBe(z.d);
      expect(NUT_M[String(RING_WELLE[z.d])]).toBeGreaterThan(RING_WELLE[z.d]);
      expect(NUT_M[String(RING_BOHRUNG[z.D])]).toBeGreaterThan(RING_BOHRUNG[z.D]);
    }
  });
  it('Buchsen haben immer Spiel, Splint und Spannstift wachsen mit dem Durchmesser', () => {
    for (const z of BUCHSEN) expect(spiele(z.E6, z.g7).min).toBeGreaterThan(0);
    SPLINT.slice(1).forEach((z, i) => expect(z.d).toBeGreaterThanOrEqual(SPLINT[i].d));
    const F = Object.keys(SPANNSTIFT_F).map(Number).sort((a, b) => a - b).map((d) => SPANNSTIFT_F[d]);
    F.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(F[i]));
  });
});
