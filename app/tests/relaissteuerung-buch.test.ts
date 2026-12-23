// Kapitel «Relais- und Schützsteuerungen»: Buchbeispiele (Automatiker-Lehrgang S. 84–96) mit der Simulation nachgerechnet, Aussagen in den Lösungen geprüft.
import { describe, expect, it } from 'vitest';
import { leitung, type PlanDef } from '../src/faecher/steuerung/schaltung/plan';
import { Anlage, type Schritt } from '../src/faecher/steuerung/schaltung/sim';
import * as PL from '../src/faecher/steuerung/relaissteuerung/plaene';
import { nEin } from '../src/faecher/steuerung/relaissteuerung/grund';
import { FOLGEN } from '../src/faecher/steuerung/relaissteuerung/verriegeln';
import { dauer, dia16, verzoegert } from '../src/faecher/steuerung/relaissteuerung/zeit';
import { MOTOREN, anlaufstrom, nennstrom } from '../src/faecher/steuerung/relaissteuerung/motor';
import { belegungen, wert } from '../src/faecher/steuerung/logik/logik';

const start = (d: PlanDef) => { const a = new Anlage(d.teile, [...(d.fest ?? []), ...d.soll.map((x) => (typeof x === 'string' ? x : x[0]))].map(leitung)); a.laufe(); return a; };
const nach = (d: PlanDef, ...s: Schritt[]) => { const a = start(d); let stoerung: string | undefined; for (const x of s) stoerung = a.schritt(x).stoerung; return { stoerung, an: [...a.z.last].sort().join(' ') }; };

describe('Relaissteuerung: Buch', () => {
  it('S. 85: Pläne stimmen mit der Gleichung überein (8 Fälle)', () => {
    for (const k of ['a', 'b', 'c', 'd'] as const) for (const b of belegungen(['S1', 'S2', 'S3'])) {
      const an = nach(PL.kombi(k), { druecke: ['S1', 'S2', 'S3'].filter((s) => b[s]).map((s) => `–SF${s[1]}`) }).an;
      expect(an.includes('–PF1') ? 1 : 0, `${k} ${JSON.stringify(b)}`).toBe(wert(PL.FORMEL[k], b));
    }
    expect((['a', 'b', 'c', 'd'] as const).map((k) => nEin(PL.FORMEL[k]))).toEqual([5, 3, 3, 3]);
  });
  it('S. 87: Prüfprotokoll Zeile für Zeile wie im Buch', () => {
    expect(PL.protokoll(PL.verriegelt(), FOLGEN[0])).toEqual(['K1an', 'nichts', 'K1ab', 'K2an', 'nichts', 'K2ab']);
  });
  it('S. 89: Beide EIN gedrückt, beide Relais ziehen an. Mit Verriegelung nur eines', () => {
    expect(nach(PL.umschalten, { druecke: ['–SF2', '–SF3'] }).an).toBe('–KF1 –KF2 –PF1 –PF2');
    expect(nach(PL.tor, { druecke: ['–SF2', '–SF3'] }).an.match(/–QA/g)).toHaveLength(1);
  });
  it('S. 91: Anzug- und Abfallverzögerung', () => {
    expect(verzoegert([[1, 9]], 3, false)).toEqual([[4, 9]]);
    expect(verzoegert([[1, 9]], 3, true)).toEqual([[1, 12]]);
    expect(verzoegert([[1, 3]], 3, false)).toEqual([]);
    expect(dauer(verzoegert([[2, 6], [8, 13]], 4, true))).toBe(15);
    expect(dia16({ abfall: true, tv: 4, an: [[2, 6], [8, 13]], o: [] }, true).baender[2].an).toEqual([[2, 17]]);
  });
  it('S. 96: Leuchte hinter dem EIN-Taster leuchtet auch bei ausgelöstem Motorschutz', () => {
    expect(nach(PL.direktanlauf(true), { druecke: ['–FC2', '–SF2'] }).an).toBe('–PF1');
    expect(nach(PL.direktanlauf(), { druecke: ['–FC2', '–SF2'] }).an).toBe('');
  });
  it('S. 96: 3 kW bleibt unter 60 A Anlaufstrom, 5,5 kW nicht', () => {
    expect(nennstrom(MOTOREN[0])).toBeCloseTo(5.93, 1);
    expect(MOTOREN.map((m) => anlaufstrom(m) <= 60)).toEqual([true, true, true, false, false]);
  });
  it('Aussagen in den Lösungen: AUS parallel, Rattern, Treppenlicht', () => {
    expect(nach(PL.ausParallel, { tippe: ['–SF2'] }, { druecke: ['–SF1'] }).an).toBe('–KF1 –PF1');
    expect(nach(PL.ausParallel, { tippe: ['–SF2'] }, { druecke: ['–SF1', '–SF3'] }).an).toBe('');
    expect(nach(PL.verriegelt(true), { druecke: ['–SF2'] }).stoerung).toContain('flattert');
    expect(nach(PL.zweiNicht).an).toBe('–KF1 –PF1 –PF2');
    const a = start(PL.treppenlicht); a.schritt({ tippe: ['–SF1'] }, true); expect([...a.z.last]).toEqual(['–PF1', '–PF2']); a.laufe(); expect(a.z.last.size).toBe(0);
  });
});
