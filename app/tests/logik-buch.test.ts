// Steuern, Regeln, Logik: Code gegen Buchbeispiele prüfen (Paket P51).
// Quellen: Tabellenbuch Metall S. 455 (Funktionstabellen), S. 452 (SR/RS), S. 458 (e = w − x);
// Rechenbuch Metall S. 107–112 (Identität, Negation, UND, ODER, Abfüllanlage, Selbsthaltung); Fachkunde Metall S. 557–558 (Sortierweiche, 2^n).
import { describe, expect, it } from 'vitest';
import { findeKapitel, findeFach } from '../src/faecher';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import {
  E, NICHT, ODER, UND, belegungen, flipflop, gatter, gleichung, kombinationen, regeldifferenz, schreibe, spalte, speicher,
  speicherAusdruck, speicherZeile, wert, type Bit,
} from '../src/faecher/steuerung/logik/logik';
import { ABFUELL, SORTIER_A1, SORTIER_A2 } from '../src/faecher/steuerung/logik/aufgaben';

const kap = findeKapitel('steuerung', 'logik')!;
const task = (id: string) => kap.aufgaben.find((a) => a.id === id)!;

describe('Logik: Tabellenbuch S. 455', () => {
  const sp = (g: Parameters<typeof gatter>[0]) => [gatter(g, 0, 0), gatter(g, 0, 1), gatter(g, 1, 0), gatter(g, 1, 1)].join('');
  it('Funktionstabellen UND, ODER, NAND, NOR, XOR, NICHT', () => {
    expect(sp('UND')).toBe('0001');
    expect(sp('ODER')).toBe('0111');
    expect(sp('NAND')).toBe('1110');
    expect(sp('NOR')).toBe('1000');
    expect(sp('XOR')).toBe('0110');
    expect([gatter('NICHT', 0), gatter('NICHT', 1)].join('')).toBe('10');
  });
  it('Gleichungen in der Schreibweise des Tabellenbuchs', () => {
    expect(gleichung(UND(E('E1'), E('E2')), 'tb', 'text')).toBe('A = E1*E2');
    expect(gleichung(ODER(E('E1'), E('E2')), 'tb', 'text')).toBe('A = E1 + E2');
    // XOR wie im Buch: A = (E1*Ē2) + (Ē1*E2)
    expect(schreibe({ t: 'XOR', a: [E('E1'), E('E2')] }, 'tb', 'text').replace(/̅/g, '')).toBe('(E1*E2) + (E1*E2)');
  });
  it('Reihenfolge der Zeilen: E1 links, E2 wechselt am schnellsten', () => {
    expect(belegungen(['E1', 'E2']).map((b) => `${b.E1}${b.E2}`)).toEqual(['00', '01', '10', '11']);
  });
  it('Speicher SR: R dominant, RS: S dominant (S. 452, 455)', () => {
    expect(flipflop('SR', 0, 1, 1)).toBe(0);
    expect(flipflop('RS', 0, 1, 1)).toBe(1);
    expect(flipflop('SR', 1, 0, 0)).toBe(1); // Zustand unverändert
    expect(flipflop('SR', 0, 1, 0)).toBe(1);
    expect(flipflop('SR', 1, 0, 1)).toBe(0);
  });
  it('S. 458: Regeldifferenz e = w − x', () => {
    expect(regeldifferenz(850, 838)).toBe(12);
    expect((task('lo39').asks(task('lo39').gen())[0] as NumAsk).v).toBe(12);
  });
});

describe('Logik: Rechenbuch S. 107–112', () => {
  it('S. 108: UND in der Schreibweise des Rechenbuchs', () => {
    expect(gleichung(UND(E('E1'), E('E2')), 'rb', 'text')).toBe('E1 ∧ E2 = A');
    expect(gleichung(ODER(E('E1'), E('E2')), 'rb', 'text')).toBe('E1 ∨ E2 = A');
  });
  it('S. 107: Negation, Alarmleuchte bei Leitungsbruch', () => {
    expect(wert(NICHT(E('E')), { E: 0 })).toBe(1);
    expect(wert(NICHT(E('E')), { E: 1 })).toBe(0);
  });
  it('S. 109: Abfüllanlage A = (E1 ∨ E2) ∧ E3, Tabelle E3 E2 E1 → 0 0 0 0 0 1 1 1', () => {
    expect(gleichung(ABFUELL, 'rb', 'text')).toBe('(E1 ∨ E2) ∧ E3 = A');
    // Reihenfolge des Rechenbuchs: E3 E2 E1, E1 wechselt am schnellsten
    const rb = belegungen(['E3', 'E2', 'E1']).map((b) => wert(ABFUELL, b)).join(' ');
    expect(rb).toBe('0 0 0 0 0 1 1 1');
    const t = task('lo24'), a = t.asks(t.gen());
    expect((a[1] as NumAsk).v).toBe(3);
  });
  it('S. 109: Mehrfache ODER-Funktion, 7 von 8 Zeilen', () => {
    expect(spalte(ODER(E('E1'), E('E2'), E('E3')), ['E1', 'E2', 'E3']).filter((b) => b).length).toBe(7);
  });
  it('S. 111: löschdominante Selbsthaltung, Zeilen 1–8 → 0 1 0 0 1 1 0 0', () => {
    const z = Array.from({ length: 8 }, (_, i) => { const r = speicherZeile(i + 1); return speicher('loesch', r.an, r.e1, r.e2); });
    expect(z.join(' ')).toBe('0 1 0 0 1 1 0 0');
    // Ausdruck und Funktion stimmen überein
    for (let i = 1; i <= 8; i++) { const r = speicherZeile(i); expect(wert(speicherAusdruck('loesch'), { A_n: r.an, E1: r.e1, E2: r.e2 })).toBe(speicher('loesch', r.an, r.e1, r.e2)); }
  });
  it('S. 112: setzdominante Selbsthaltung, Zeilen 1–8 → 0 1 0 1 1 1 0 1', () => {
    const z = Array.from({ length: 8 }, (_, i) => { const r = speicherZeile(i + 1); return speicher('setz', r.an, r.e1, r.e2); });
    expect(z.join(' ')).toBe('0 1 0 1 1 1 0 1');
    for (let i = 1; i <= 8; i++) { const r = speicherZeile(i); expect(wert(speicherAusdruck('setz'), { A_n: r.an, E1: r.e1, E2: r.e2 })).toBe(speicher('setz', r.an, r.e1, r.e2)); }
  });
  it('S. 110 Nr. 6: Schliessanlage, 21 von 32 Zeilen', () => {
    const x = UND(ODER(E('E1'), E('E2')), ODER(E('E3'), E('E4'), E('E5')));
    expect(spalte(x, ['E1', 'E2', 'E3', 'E4', 'E5']).filter((b) => b).length).toBe(21);
  });
  it('S. 113 Nr. 5: Schützsteuerung ist löschdominant', () => {
    const t = task('lo33'), a = t.asks(t.gen())[0] as ChoiceAsk;
    expect(a.opts[a.a]).toMatch(/löschdominant/);
  });
});

describe('Logik: Fachkunde S. 557–558', () => {
  it('2^3 = 8 und 2^4 = 16 Kombinationen', () => {
    expect(kombinationen(3)).toBe(8);
    expect(kombinationen(4)).toBe(16);
  });
  it('S. 558: Sortierweiche, A1 nur bei 111, A2 nur bei E3 E2 E1 = 010', () => {
    const fk = belegungen(['E3', 'E2', 'E1']);
    expect(fk.map((b) => wert(SORTIER_A1, b)).join('')).toBe('00000001');
    expect(fk.map((b) => wert(SORTIER_A2, b)).join('')).toBe('00100000');
    // erster Aufruf von lo23: kurzes Werkstück → A1 = 0, A2 = 1
    const t = task('lo23'), a = t.asks(t.gen())[0] as ChoiceAsk;
    expect(a.opts[a.a]).toBe('A1 = 0, A2 = 1');
  });
});

describe('Logik: Aufgaben', () => {
  it('Fach Steuerungstechnik mit Pneumatik (P52) und Grafcet (P53)', () => {
    const f = findeFach('steuerung')!;
    expect(f.kapitel.some((k) => k.id === 'pneumatik')).toBe(true);
    expect(f.kapitel.some((k) => k.id === 'grafcet')).toBe(true);
  });
  it('Gleichung aus der Tabelle: genau eine Option passt (1000 Läufe)', () => {
    const t = task('lo21');
    for (let i = 0; i < 1000; i++) {
      const p = t.gen(), a = t.asks(p)[0] as ChoiceAsk;
      expect(new Set(a.opts).size).toBe(a.opts.length);
    }
  });
  it('Logikplan: Antworten gleich lang (± 4 Zeichen)', () => {
    for (const id of ['lo19', 'lo20', 'lo21', 'lo13', 'lo17', 'lo31']) {
      const t = task(id);
      for (let i = 0; i < 200; i++) {
        const a = t.asks(t.gen())[0] as ChoiceAsk, L = a.opts.map((o) => [...o.replace(/<[^>]+>/g, '').replace(/̅/g, '')].length);
        expect(Math.max(...L) - Math.min(...L), `${id}: ${a.opts.join(' | ')}`).toBeLessThanOrEqual(4);
      }
    }
  });
  it('Bit-Typ', () => { const b: Bit = 1; expect(b).toBe(1); });
});
