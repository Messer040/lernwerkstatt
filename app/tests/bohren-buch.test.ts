// Bohren, Senken, Reiben: Code gegen Buchbeispiele prüfen (Paket P43).
// Quellen: Rechenbuch Metall S. 220–224, 284 (Teil C); Tabellenbuch Metall S. 345, 347, 349, 350; Fachkunde Metall S. 145; QN Mathematik Repetition Nr. 3.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';
import {
  anschnitt, anschnittTb, antrieb, drehzahl, hauptzeit, kcAus, kcTabelle, leistung, naechsteStufe, querschnitt, reibzugabe,
  schnittkraft, spandicke, vorschubgeschw, weg, zeitspan, zwischen, GEWINDE, RB_BOHREN, RB_D, STUFEN,
} from '../src/faecher/fertigung/bohren/rechnen';

const kap = findeKapitel('fertigung', 'bohren')!;
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('Bohren: Rechenbuch Metall', () => {
  it('S. 220 Beispiel: C45 d 14 → v_c 20, n 454,7, f 0,14, v_f 63,7', () => {
    expect(drehzahl(20, 14)).toBeCloseTo(454.7, 1);
    expect(zwischen(RB_D, RB_BOHREN[1].f, 14)).toBeCloseTo(0.14, 9);
    const [vc, n, f, vf] = werte('bo9');
    expect(vc).toBe(20); expect(n).toBeCloseTo(454.7, 1); expect(f).toBeCloseTo(0.14, 9); expect(vf).toBeCloseTo(63.7, 0);
  });
  it('S. 221 Beispiel: S235JR d 14, f 0,18 → h 0,08, k_c 2735, A 0,63, F_c 2688 N', () => {
    expect(spandicke(0.18, 118)).toBeCloseTo(0.077, 3);
    expect(kcTabelle('S235JR', spandicke(0.18, 118))).toBe(2735);
    expect(querschnitt(14, 0.18)).toBeCloseTo(0.63, 9);
    expect(schnittkraft(0.63, 2735, 1.2, 1.3)).toBeCloseTo(2688, 0);
    const [, kc, A, Fc] = werte('bo15');
    expect(kc).toBe(2735); expect(A).toBeCloseTo(0.63, 9); expect(Math.round(Fc)).toBe(2688);
  });
  it('S. 222 Beispiel: F_c 3473 N, v_c 30 → P_c 1,74 kW, P_1 2,2 kW', () => {
    expect(leistung(3473, 30)).toBeCloseTo(1.7365, 4);
    expect(antrieb(leistung(3473, 30), 0.8)).toBeCloseTo(2.17, 2);
    const [Pc, P1] = werte('bo16');
    expect(Pc).toBeCloseTo(1.7365, 4); expect(P1).toBeCloseTo(2.17, 2);
  });
  it('S. 222 Nr. 1: 16MnCr5 d 12 → v_c 20, f 0,13, n 531', () => {
    expect(RB_BOHREN[1].vc[1]).toBe(20);
    expect(zwischen(RB_D, RB_BOHREN[1].f, 12)).toBe(0.13);
    expect(Math.round(drehzahl(20, 12))).toBe(531);
  });
  it('S. 222 Nr. 2: GJL-150 d 14, f 0,4, v_c 22 → A 1,4, h 0,171, k_c 1415, F_c 3090 N, P_c 1,13 kW, P_1 1,42 kW', () => {
    const h = spandicke(0.4, 118), Fc = schnittkraft(querschnitt(14, 0.4), kcTabelle('GJL-150', h), 1.2, 1.3);
    expect(h).toBeCloseTo(0.1714, 4); expect(kcTabelle('GJL-150', h)).toBe(1415);
    expect(Fc).toBeCloseTo(3090.4, 0); expect(leistung(Fc, 22)).toBeCloseTo(1.133, 3); expect(leistung(Fc, 22) / 0.8).toBeCloseTo(1.416, 3);
  });
  it('S. 223: Anschnitt bei 118° ≈ 0,3 · d', () => {
    expect(anschnitt(20, 118) / 20).toBeCloseTo(0.3, 2);
    expect(anschnitt(20, 80) / 20).toBeCloseTo(0.6, 1);
    expect(anschnitt(20, 130) / 20).toBeCloseTo(0.23, 2);
    expect(anschnitt(20, 140) / 20).toBeCloseTo(0.18, 2);
  });
  it('S. 224 Beispiel: l 45, d 20, 18 Bohrungen → l_s 6,0, L 52,8, n 398, t_h 9,55 min', () => {
    const [ls, L, n, th] = werte('bo23');
    expect(ls).toBeCloseTo(6.0, 1); expect(L).toBeCloseTo(52.8, 1); expect(Math.round(n)).toBe(398); expect(th).toBeCloseTo(9.55, 1);
  });
  it('S. 224 Nr. 1: Flanschringe → Stufe 355, einzeln 369,7 min, zu dritt 315,5 min', () => {
    const [n, t1, t3] = werte('bo25');
    expect(n).toBe(355); expect(t1).toBeCloseTo(369.7, 1); expect(t3).toBeCloseTo(315.5, 1);
  });
  it('S. 224 Nr. 2: PA-Flansch σ 80° → n 283, t_h 5,75 min', () => {
    const n = drehzahl(16, 18), L = weg.durchgang(20, anschnitt(18, 80), 0.8, 1);
    expect(Math.round(n)).toBe(283); expect(anschnitt(18, 80)).toBeCloseTo(10.73, 2); expect(hauptzeit(L, 4, n, 0.08)).toBeCloseTo(5.75, 2);
  });
  it('S. 224 Nr. 3: Kettenrad reiben → n 101,9, L 41,5, t_h 1,16 min je Stück', () => {
    const n = drehzahl(8, 25);
    expect(n).toBeCloseTo(101.9, 1); expect(weg.durchgang(32, 4, 1, 4.5)).toBe(41.5); expect(hauptzeit(41.5, 1, n, 0.35)).toBeCloseTo(1.164, 3);
  });
  it('S. 224 Nr. 4: Bundbüchse → Bohren 0,68 min, Senken 1,20 min', () => {
    const [tb, ts, tg] = werte('bo37');
    expect(tb).toBeCloseTo(0.680, 3); expect(ts).toBeCloseTo(1.202, 2); expect(tg).toBeCloseTo(1.88, 2);
  });
  it('S. 284 Nr. 1: Flansch GJL-200 → L 39,6, Stufe 355, t_h 8,37 min, 2 Flansche in T 20 min', () => {
    const [L, n, th, anz] = werte('bo26');
    expect(L).toBeCloseTo(39.61, 2); expect(n).toBe(355); expect(th).toBeCloseTo(8.37, 2); expect(anz).toBe(2);
    expect(naechsteStufe(drehzahl(25, 22), STUFEN)).toBe(355);
  });
  it('S. 284 Nr. 2: Getriebedeckel → A 0,6875, k_c 2633, Q 24,1 cm³/min, P_1 1,58 kW', () => {
    const [A, kc, Q, P1] = werte('bo19');
    expect(A).toBeCloseTo(0.6875, 9); expect(kc).toBe(2633); expect(Q).toBeCloseTo(24.06, 1); expect(P1).toBeCloseTo(1.584, 2);
    expect(zeitspan(11, vorschubgeschw(drehzahl(35, 11), 0.25))).toBeCloseTo(24.06, 1);
  });
  it('S. 284 Nr. 3: HM σ 140°, d 25 → F_c 6388 N, P_c 8,52 kW, P_1 9,46 kW < 15 kW', () => {
    const [h, kc, Fc, Pc, P1] = werte('bo18');
    expect(h).toBeCloseTo(0.1504, 4); expect(kc).toBe(2457); expect(Math.round(Fc)).toBe(6388); expect(Pc).toBeCloseTo(8.52, 2); expect(P1).toBeCloseTo(9.46, 2);
  });
  it('S. 284 Nr. 4: Deckel reiben ⌀20 → n 159, L 35,5, t_h 1,12 min', () => {
    const [n, L, th] = werte('bo36');
    expect(n).toBeCloseTo(159.15, 1); expect(L).toBe(35.5); expect(th).toBeCloseTo(1.115, 3);
  });
  it('S. 284 Nr. 5: Senkungen ⌀18 × 6,4 → n 265, L 7,4, t_h 2,23 min', () => {
    const [n, L, th] = werte('bo31');
    expect(n).toBeCloseTo(265.3, 1); expect(L).toBeCloseTo(7.4, 9); expect(th).toBeCloseTo(2.23, 2);
  });
});

describe('Bohren: Tabellenbuch, Fachkunde, Prüfung', () => {
  it('TB S. 349 Anwendungsbeispiel: 42CrMo4+A, HM d 12 → v_c 65, f 0,13, n 1724, v_f 224,1', () => {
    const [vc, f, n, vf] = werte('bo13');
    expect(vc).toBe(65); expect(f).toBe(0.13); expect(Math.round(n)).toBe(1724); expect(vf).toBeCloseTo(224.1, 0);
  });
  it('TB S. 349 Kräfte: 42CrMo4 HSS d 16 → h 0,06, k_c 5195, A 0,56, F_c 4538, P_c 1,29 kW', () => {
    expect(kcAus(2500, 0.26, 0.06)).toBeCloseTo(5195, -1);
    const [h, kc, A, Fc, Pc] = werte('bo17');
    expect(h).toBeCloseTo(0.06, 3); expect(Math.round(kc)).toBeCloseTo(5195, -1); expect(A).toBeCloseTo(0.56, 9);
    expect(Fc).toBeCloseTo(4538, -1); expect(Pc).toBeCloseTo(1.286, 2);
  });
  it('TB S. 350 Beispiel: Grundloch d 30, σ 130 → L 97,9 (Buch 98), t_h 21,8 min', () => {
    expect(anschnittTb(30, 130)).toBeCloseTo(6.9, 9);
    const [ls, L, th] = werte('bo24');
    expect(ls).toBeCloseTo(6.9, 9); expect(L).toBeCloseTo(97.9, 9); expect(th).toBeCloseTo(21.76, 2);
  });
  it('TB S. 347 Reibzugabe: Stahl 0,2/0,3, NE 0,3/0,4', () => {
    expect(reibzugabe(20, false)).toBe(0.2); expect(reibzugabe(25, false)).toBe(0.3); expect(reibzugabe(12, true)).toBe(0.3); expect(reibzugabe(30, true)).toBe(0.4);
  });
  it('FK S. 145 Beispiel: d 10, v_c 20, f 0,10 → n 637, v_f 63,7', () => {
    const [n, vf] = werte('bo8');
    expect(Math.round(n)).toBe(637); expect(vf).toBeCloseTo(63.7, 1);
  });
  it('QN Mathematik Repetition Nr. 3: d 30, σ 118° → Anschnitt 9 mm', () => {
    expect(werte('bo22')[0]).toBeCloseTo(9.01, 2);
  });
});

describe('Bohren: Gewinde (TB S. 214, 344)', () => {
  it('Kernlochbohrer = d − P (auf 0,05 mm), Vorbohren zum Formen liegt zwischen Kernloch und Nenn-⌀', () => {
    for (const g of GEWINDE) {
      expect(Math.abs(g.kern - (g.d - g.P))).toBeLessThanOrEqual(0.0501);
      expect(g.form).toBeGreaterThan(g.kern); expect(g.form).toBeLessThan(g.d);
      expect(Math.abs(g.form - (g.d - 0.45 * g.P))).toBeLessThan(0.03); // Tippfehler in der Tabelle würden auffallen
    }
  });
});
