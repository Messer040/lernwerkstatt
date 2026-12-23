// Musterzeichnungen, Paket «einzelteile»: Rechnungen an den Zahlen des Normen-Auszugs 2022 S. 540–543 und am Tabellenbuch prüfen.
import { describe, expect, it } from 'vitest';
import * as A from '../src/faecher/zeichnung/musterzeichnungen/einzelteile';
import * as B from '../src/faecher/zeichnung/musterzeichnungen/einzelteile-bilder';
import { AUSLAUF_TB, REGEL_TB, freistichAussen } from '../src/faecher/zeichnung/gewinde/daten';
import { passung, abmass } from '../src/faecher/zeichnung/zeichnungen-lesen/daten';

describe('Musterzeichnungen: Einzelteile', () => {
  it('Druckbolzen S. 540: Schlitztiefe 66 − 47 = 19, Auslauf 30 − 23 = 7 mm reicht für M8', () => {
    const g: B.Gabel = { D: 16, b: 6, d: 8, L: 66, a: 58, sl: 47, M: 8, tb: 22, tk: 30 };
    expect(A.schlitzTief(g)).toEqual({ nenn: 19, max: 20, min: 18 });
    expect(A.grundloch(g)).toMatchObject({ dK: 6.8, platz: 7, e: 6.2, reicht: true });
    expect(2 * B.zinken(g)).toBeCloseTo(14.83, 2); // im Buch gezeichnet: etwas schmaler als ⌀16
    expect(B.bogenTief(g)).toBeCloseTo(1.07, 2);
  });
  it('Einstellschraube S. 541 und Griffbolzen S. 542: Freistich M8 = ⌀6 × 2,7 × R0,6, (78) = 10 + 56 + 12', () => {
    expect(freistichAussen(8)).toEqual({ dg: 6, g: 2.7, r: 0.6 });
    expect(A.halterLaenge({ D: 12, sw: 10, l1: 10, l2: 56, l3: 12, M: 8 })).toEqual({ L: 78, max: 80, min: 77 });
    expect(B.flaechenHoehe({ D: 12, sw: 10, l1: 10, l2: 56, l3: 12, M: 8 })).toBeCloseTo(6.63, 2);
  });
  it('Lasche S. 543: Stift 8 m6 in P9 Übermass 21–66, in E7 Spiel 10–34; 6 h11 im Schlitz 0,1–0,275', () => {
    expect(A.stiftPassung(8)).toEqual({ uMin: 21, uMax: 66, sMin: 10, sMax: 34 });
    expect(A.laschenSpiel(6)).toMatchObject({ min: 0.1, max: 0.275, wirksam: 6.1 });
    for (const d of [8, 10, 12]) { // gleiche Tabellenwerte wie im Kapitel «Zeichnungen lesen»
      expect(A.STIFT[d].m6).toEqual([...abmass(d, 'm6')]); expect(A.STIFT[d].P9).toEqual([...abmass(d, 'P9')]);
      const q = passung(d, 'P9', 'm6'), s = A.stiftPassung(d);
      expect([-q.psh, -q.psm]).toEqual([s.uMin, s.uMax]);
    }
  });
  it('Werkstoffnummern nach Tabellenbuch', () => {
    expect(A.NUMMER.S235JRC).toBe('1.0122'); expect(A.NUMMER.E295GC).toBe('1.0533');
    for (const f of A.FALL) expect(f.nr).not.toBe(A.NUMMER[f.name1]);
  });
  it('alle Teile sind baubar und passen zusammen', () => {
    B.GABELN.forEach((g) => {
      expect(g.L - g.a - g.d / 2).toBeGreaterThanOrEqual(5); // Rand vor der Querbohrung
      expect(g.L - g.sl).toBeGreaterThan(g.L - g.a + g.d / 2 + 3); // Schlitz tiefer als die Bohrung
      expect(A.grundloch(g).reicht).toBe(true);
      expect(A.grundloch(A.kurz(g, true)).reicht).toBe(false);
      expect(A.grundloch(g).wand).toBeGreaterThan(5);
      expect(g.D - g.M).toBeGreaterThan(8);
      const l = B.LASCHEN.find((x) => x.t === g.b)!;
      expect(l.d).toBe(g.d);
      expect(l.L / 2 - l.e).toBeLessThan(g.a - g.sl); // Laschenende stösst nicht am Schlitzgrund an
    });
    B.HALTER.forEach((h) => {
      expect(h.D).toBeGreaterThan(h.sw);
      const f = freistichAussen(h.M);
      expect(Math.min(h.l1, h.l3)).toBeGreaterThan(f.g + 0.8 * h.M * 0.8);
    });
    B.SCHRAUBEN.forEach((s) => { // Rändelteilung nach NA Tab. 223/1
      const b = s.h - 3, soll = b <= 4 ? 0 : s.D <= 20 ? 0.6 : 0.8;
      expect(b).toBeGreaterThan(4); expect(b).toBeLessThanOrEqual(8); expect(s.p).toBe(soll);
    });
    expect(REGEL_TB[10].bohrer).toBe(8.5); expect(AUSLAUF_TB[10]).toBe(7.3);
  });
});
