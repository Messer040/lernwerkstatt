// Kapitel «Relais- und Schützsteuerungen»: Buchbeispiele (Automatiker-Lehrgang S. 84–96) mit der Simulation nachgerechnet, Aussagen in den Lösungen geprüft.
import { describe, expect, it } from 'vitest';
import { pruefeSchaltplan } from '../src/core/schaltplan';
import { leitung, richtigeWahl, schaltplan, type PlanDef } from '../src/faecher/steuerung/schaltung/plan';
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
  it('Schaltplan-Prüfung: gleichwertige Pläne gelten, gefährliche nicht', () => {
    // tausch: bei Leitungen mit diesem Anschluss die Gegenseite ersetzen; weg: Leitung weglassen
    const u = (d: PlanDef, o: { weg?: string[]; dazu?: string[]; wahl?: Record<string, string> }) =>
      pruefeSchaltplan([...schaltplan(d).soll.filter((l) => !o.weg?.includes(l.join(' > '))), ...(o.dazu ?? []).map(leitung)], o.wahl ?? richtigeWahl(d), schaltplan(d));
    // rs18: Haltekontakt direkt an 24 V, AUS könnte das Licht nicht früher löschen
    const frueher = u(PL.zeitlicht, { weg: ['KF1a.o > –SF1.o'], dazu: ['KF1a.o > +'] });
    expect(frueher.ok).toBe(false); expect(frueher.msg).toContain('Früher löschen');
    // rs21: Leuchte parallel zur Spule, Hilfskontakt 23–24 kurzgeschlossen
    const kurz = u(PL.direktanlauf(), { weg: ['QA1b.o > +', 'QA1b.u > –PF1.o'], dazu: ['–PF1.o > –QA1.o', 'QA1b.o > QA1b.u'] });
    expect(kurz.ok).toBe(false); expect(kurz.msg).toContain('überbrückt');
    // rs21: Haltekontakt vor dem AUS-Taster oder am Motorschutz vorbei
    for (const k of ['–FC2.u', '+']) expect(u(PL.direktanlauf(), { weg: ['QA1a.o > –SF2.o'], dazu: [`QA1a.o > ${k}`] }).ok).toBe(false);
    // rs21: AUS hinter EIN und Haltekontakt ist gleichwertig
    expect(u(PL.direktanlauf(), { weg: ['–FC2.u > –SF1.o', '–SF1.u > –SF2.o', '–SF2.u > –QA1.o'], dazu: ['–FC2.u > –SF2.o', '–SF2.u > –SF1.o', '–SF1.u > –QA1.o'] }).ok).toBe(true);
    // rs9: Platz 2 nicht hinter –SF3; rs10: Schliesser statt Öffner; rs12: Verriegelung statt Umschalten
    expect(u(PL.frei, { weg: ['–SF2.o > –SF3.u'], dazu: ['–SF2.o > +'] }).ok).toBe(false);
    expect(u(PL.tor, { wahl: { QA2b: 's', QA1b: 'o' } }).ok).toBe(false);
    expect(u(PL.umschalten, { weg: ['–SF2.u > –KF1.o'], dazu: ['–SF2.u > KF2b.o'] }).ok).toBe(false);
  });
  it('Aussagen in den Lösungen: AUS parallel, Rattern, Treppenlicht', () => {
    expect(nach(PL.ausParallel, { tippe: ['–SF2'] }, { druecke: ['–SF1'] }).an).toBe('–KF1 –PF1');
    expect(nach(PL.ausParallel, { tippe: ['–SF2'] }, { druecke: ['–SF1', '–SF3'] }).an).toBe('');
    expect(nach(PL.verriegelt(true), { druecke: ['–SF2'] }).stoerung).toContain('flattert');
    expect(nach(PL.zweiNicht).an).toBe('–KF1 –PF1 –PF2');
    const a = start(PL.treppenlicht); a.schritt({ tippe: ['–SF1'] }, true); expect([...a.z.last]).toEqual(['–PF1', '–PF2']); a.laufe(); expect(a.z.last.size).toBe(0);
  });
});
