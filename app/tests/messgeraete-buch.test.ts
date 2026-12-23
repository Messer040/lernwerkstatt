// Kapitel «Messgeräte und Genauigkeit»: Buchbeispiele (Automatiker-Lehrgang S. 8–26) nachgerechnet, Logik der Umwege und der Messschaltung.
import { describe, expect, it } from 'vitest';
import { fuehre, pruefeSchaltplan } from '../src/core/schaltplan';
import type { Leitung } from '../src/core/types';
import { FEST, kabelfehler, KL, messplan, probeMess } from '../src/faecher/elektro/messgeraete/aufgaben-pruefen';
import { AUFGABEN_GENAU, FALL } from '../src/faecher/elektro/messgeraete/aufgaben-genau';
import { digit, FORMFAKTOR, gDigital, gZeiger, jeWindung, leitet, parallaxe, plan3, pwmEff, pwmMittel, summe } from '../src/faecher/elektro/messgeraete/rechnen';

describe('Genauigkeit (S. 17 und 21)', () => {
  it('S. 21/10: 14 V, 0,5 %, Bereiche 150 V und 15 V', () => {
    expect(14 - gZeiger(0.5, 150)).toBeCloseTo(13.25); expect(14 + gZeiger(0.5, 150)).toBeCloseTo(14.75);
    expect(14 - gZeiger(0.5, 15)).toBeCloseTo(13.925); expect(14 + gZeiger(0.5, 15)).toBeCloseTo(14.075);
  });
  it('mi18 zeigt zuerst die Buchwerte', () => {
    const t = AUFGABEN_GENAU.find((x) => x.id === 'mi18')!, a = t.asks(t.gen()) as { v: number }[];
    expect(a.slice(0, 4).map((x) => +x.v.toFixed(4))).toEqual([0.75, 13.25, 0.075, 14.075]);
  });
  it('S. 17/7: Wechselgrösse ±(0,5 % + 5 Digit) bei 12,50 V', () => expect(gDigital(0.5, 12.5, 5, digit(2))).toBeCloseTo(0.1125));
});

describe('Stromzange (S. 17 und 18)', () => {
  const s = (f: keyof typeof FALL) => summe(FALL[f].adern.map((a) => ({ i: 2, rein: a.rein })));
  it('drei Schlaufen zeigen den dreifachen Strom', () => expect(jeWindung(3 * 1.2, 3)).toBeCloseTo(1.2));
  it('ein Leiter, hin und zurück, zweimal', () => expect([s('eins'), s('hinrueck'), s('zweimal')]).toEqual([2, 0, 4]));
  it('Drehstrom: Summe in jedem Moment null', () => {
    for (let w = 0; w < 6; w += 0.5) expect([0, 1, 2].reduce((a, k) => a + Math.sin(w - (k * 2 * Math.PI) / 3), 0)).toBeCloseTo(0);
  });
});

describe('Kurvenform (S. 13 und 25)', () => {
  it('Formfaktor 1,11 und Netz 230 V → 325 V', () => { expect(FORMFAKTOR).toBeCloseTo(1.11, 2); expect(230 * Math.SQRT2).toBeCloseTo(325.27, 1); });
  it('PWM: Mittelwert und Effektivwert numerisch', () => {
    const u = Array.from({ length: 1000 }, (_, i) => (i < 250 ? 24 : 0));
    expect(pwmMittel(24, 0.25)).toBeCloseTo(u.reduce((a: number, b) => a + b, 0) / 1000);
    expect(pwmEff(24, 0.25)).toBeCloseTo(Math.sqrt(u.reduce((a: number, b) => a + b * b, 0) / 1000));
  });
  it('Parallaxe', () => expect(parallaxe(3, 45)).toBeCloseTo(3));
});

describe('Umwege beim Durchgangsprüfer (S. 9 und 10)', () => {
  it('mi3: mit Leuchte piept es in beide Richtungen', () => { for (const [a, b] of [['A', 'C'], ['C', 'A']]) expect(leitet(plan3([]), a, b)).toBe(true); });
  it('mi3: der Umweg über –MB1 zählt auch ohne Öffner –KF1', () => expect(leitet(plan3(['–BG1', '–KF1']), 'A', 'C')).toBe(true));
  it('mi3: ohne –PF1 und –MB1, –BG1 betätigt: nur mit Plus an C', () => { expect(leitet(plan3(['–BG1'], false), 'C', 'A')).toBe(true); expect(leitet(plan3(['–BG1'], false), 'A', 'C')).toBe(false); });
  it('mi3: ohne –PF1 und –MB1, –BG1 frei: still. –SF1 gedrückt: piept', () => { for (const [a, b] of [['A', 'C'], ['C', 'A']]) { expect(leitet(plan3([], false), a, b)).toBe(false); expect(leitet(plan3(['–SF1'], false), a, b)).toBe(true); } });
  // Buchaufgabe S. 10/5: Punkt X zwischen S2, S4 und Diode; Diode R1 von X nach C
  const buch = (o: { zu: string[]; draht: string[]; p1?: boolean; k2?: boolean; r1?: boolean }): [string, string, boolean?][] => [
    ...(o.draht.includes('AB') ? [['A', 'B'] as [string, string]] : []), ...(o.draht.includes('CD') ? [['C', 'D'] as [string, string]] : []),
    ...(o.zu.includes('S2') ? [['A', 'X'] as [string, string]] : []), ...(o.zu.includes('S3') ? [['B', 'C'] as [string, string]] : []), ...(o.zu.includes('S4') ? [['X', 'K'] as [string, string]] : []),
    ...(o.r1 === false ? [] : [['X', 'C', true] as [string, string, boolean]]), ['K', '0'], ['D', '0'],
    ...(o.k2 === false ? [] : [['B', 'P'] as [string, string]]), ...(o.p1 === false ? [] : [['P', '0'] as [string, string]]),
  ];
  const beide = (k: [string, string, boolean?][], a: string, b: string) => leitet(k, a, b) || leitet(k, b, a);
  it('Buch A–B: S2 offen genügt gegen alle Umwege (S4 zu)', () => expect(beide(buch({ zu: ['S4'], draht: ['CD'] }), 'A', 'B')).toBe(false));
  it('Buch B–C: P1 entfernt genügt', () => expect(beide(buch({ zu: ['S4'], draht: ['AB', 'CD'], p1: false }), 'B', 'C')).toBe(false));
  it('Buch B–C: Bleibt der Öffner K2 drin, führt ein Umweg über P1, K1, S4 und die Diode', () => expect(leitet(buch({ zu: ['S4'], draht: ['AB'] }), 'B', 'C')).toBe(true));
  it('Buch C–D: beide Lösungen sperren alle Umwege', () => {
    expect(beide(buch({ zu: [], draht: ['AB'] }), 'C', 'D')).toBe(false);
    expect(beide(buch({ zu: ['S4'], draht: ['AB'], r1: false }), 'C', 'D')).toBe(false);
  });
});

describe('Kabel und Messschaltung', () => {
  it('Kabelfehler', () => { expect(kabelfehler('tausch', 0, 2, 3)).toEqual([[2], [1], [0], []]); expect(kabelfehler('kurz', 0, 2, 3)).toEqual([[0, 2], [1], [0, 2], []]); });
  const L = (...x: [string, string][]): Leitung[] => [...FEST, ...x];
  it('Musterlösung und vertauschte Pole gelten', () => {
    expect(KL.length).toBe(10);
    expect(probeMess([...FEST, ...messplan('leuchte').soll]).ok).toBe(true);
    expect(probeMess(L(['S.u', 'A.u'], ['A.o', 'P.o'], ['V.u', 'P.o'], ['V.o', '-'])).ok).toBe(true);
  });
  it('Fehler fallen auf: V vor A, V in Reihe, A parallel, A überbrückt', () => {
    expect(probeMess(L(['S.u', 'A.o'], ['A.u', 'P.o'], ['V.o', 'S.u'], ['V.u', '-'])).ok).toBe(false);
    expect(probeMess(L(['S.u', 'V.o'], ['V.u', 'P.o'], ['A.o', 'P.o'], ['A.u', '-'])).ok).toBe(false);
    expect(probeMess(L(['S.u', 'P.o'], ['A.o', 'P.o'], ['A.u', '-'], ['V.o', 'P.o'], ['V.u', '-'])).ok).toBe(false);
    expect(probeMess(L(['S.u', 'A.o'], ['A.u', 'P.o'], ['S.u', 'P.o'], ['V.o', 'P.o'], ['V.u', '-'])).ok).toBe(false);
  });
  it('getauschte Pole: volle Punkte, kein ✗, Leitungen gehen nie durch ein Bauteil', () => {
    const a = messplan('leuchte');
    for (const A of [['A.o', 'A.u'], ['A.u', 'A.o']]) for (const V of [['V.o', 'V.u'], ['V.u', 'V.o']]) for (const unten of ['-', 'P.u']) {
      const l: Leitung[] = [['S.u', A[0]], [A[1], 'P.o'], [V[0], 'P.o'], [V[1], unten]], u = pruefeSchaltplan(l, {}, a);
      expect(u.ok).toBe(true); expect(u.teile!.every((t) => t.p === t.max)).toBe(true);
      for (const x of [l, [...l].reverse()]) expect(fuehre(a, [...FEST, ...x]).schlecht, JSON.stringify(x)).toEqual([]);
    }
    expect(fuehre(a, [...FEST, ['S.u', 'V.o'], ['V.u', 'P.o'], ['A.o', 'P.o'], ['A.u', '-']]).schlecht).toEqual([]);
  });
  it('mi20: der Unterschied liegt nie genau auf der Grenze', () => {
    const t = AUFGABEN_GENAU.find((x) => x.id === 'mi20')!;
    for (let i = 0; i < 80; i++) { const [a, b, c] = t.asks(t.gen()) as { v: number }[]; expect(Math.abs(a.v + b.v - c.v)).toBeGreaterThan(0.05); }
  });
});
