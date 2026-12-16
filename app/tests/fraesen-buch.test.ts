// Fräsen: Code gegen Buchbeispiele prüfen (Paket P44).
// Quellen: Rechenbuch Metall S. 214–219, 285–286 (Teil C); Tabellenbuch Metall S. 335, 341, 342; Fachkunde Metall S. 181.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';
import {
  anschnitt, antrieb, drehzahl, eingriffswinkel, FR_STUFEN, hauptzeitFr, imEingriff, kcAus, kcTabelle, leistungFr, naechsteStufe,
  PHI_TAB, querschnittFr, schnittkraftFr, teilDirekt, teilIndirekt, vorschubGeschw, vorschubweg, zeitspanFr,
} from '../src/faecher/fertigung/fraesen/rechnen';

const kap = findeKapitel('fertigung', 'fraesen')!;
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('Fräsen: Rechenbuch Metall', () => {
  it('S. 214 Beispiel: n 203,7 → Stufe 180, f 0,8, v_f ≈ 163', () => {
    const n = drehzahl(80, 125);
    expect(n).toBeCloseTo(203.7, 1);
    expect(naechsteStufe(n, FR_STUFEN)).toBe(180);
    const [n2, s, f, vf] = werte('fr11');
    expect(n2).toBeCloseTo(203.7, 1); expect(s).toBe(180); expect(f).toBeCloseTo(0.8, 9); expect(vf).toBeCloseTo(163.2, -0.5);
  });
  it('S. 215 Beispiel: A 0,5, k_c 4549, F_c 3548 N', () => {
    expect(schnittkraftFr(querschnittFr(5, 0.1), kcTabelle('42CrMo4', 0.1), 1.2, 1.3)).toBeCloseTo(3548.2, 0);
    const [h, A, kc, Fc] = werte('fr22');
    expect(h).toBe(0.1); expect(A).toBeCloseTo(0.5, 9); expect(kc).toBe(4549); expect(Math.round(Fc)).toBe(3548);
  });
  it('S. 216 Beispiel: φ 80°, z_e 2,2, P_c 9,5 kW, P_1 12,7 kW', () => {
    const [phi, ze, Pc, P1] = werte('fr23');
    expect(phi).toBe(80); expect(ze).toBeCloseTo(2.22, 2);
    expect(Math.abs(Pc - 9.5) / 9.5).toBeLessThan(0.015); expect(Math.abs(P1 - 12.7) / 12.7).toBeLessThan(0.015);
  });
  it('S. 216 Tabelle 1: φ = 2 · arcsin(a_e : d) trifft die Tabelle auf 0,6°', () => {
    for (const [q, phi] of PHI_TAB) expect(Math.abs(eingriffswinkel(q, 1) - phi)).toBeLessThan(0.65);
  });
  it('S. 216 Nr. 1: 16MnCr5 Mittelwerte, d 150, z 8 → v_c 175, f_z 0,19, n 371, f 1,52, v_f 565', () => {
    const [vc, fz, n, f, vf] = werte('fr12');
    expect(vc).toBe(175); expect(fz).toBeCloseTo(0.19, 9); expect(Math.round(n)).toBe(371); expect(f).toBeCloseTo(1.52, 9); expect(vf).toBeCloseTo(564.5, 0);
  });
  it('S. 217 Nr. 2: GJL, d 315, z 12, Fertigfräsen → v_c 250, f_z 0,05, n 252,6, v_f 151,6', () => {
    const [vc, fz, n, f, vf] = werte('fr13');
    expect(vc).toBe(250); expect(fz).toBe(0.05); expect(n).toBeCloseTo(252.6, 1); expect(f).toBeCloseTo(0.6, 9); expect(vf).toBeCloseTo(151.6, 1);
  });
  it('S. 217 Nr. 3: Formplatte d 45, Mindestwerte → n 1061 → Stufe 1000, v_f 200', () => {
    expect(drehzahl(150, 45)).toBeCloseTo(1061, 0);
    const [vc, s, fz, vf] = werte('fr14');
    expect(vc).toBe(150); expect(s).toBe(1000); expect(fz).toBe(0.05); expect(vf).toBeCloseTo(200, 9);
  });
  it('S. 217 Nr. 4: Grundkörper S235JR → F_c 2054 N, φ 106°, P_c 9,07 kW, P_1 11,6 kW', () => {
    const [A, kc, Fc, phi, ze, Pc, P1] = werte('fr24');
    expect(A).toBeCloseTo(0.6, 9); expect(kc).toBe(2633); expect(Fc).toBeCloseTo(2053.7, 1); expect(phi).toBe(106);
    expect(ze).toBeCloseTo(2.944, 3); expect(Pc).toBeCloseTo(9.07, 2); expect(P1).toBeCloseTo(11.63, 2);
  });
  it('S. 217 Nr. 5: Passleiste k_c 1890 → A 0,4, F_c 982,8 N, z_e ≈ 1,97, P_c ≈ 4,85 kW', () => {
    const [A, Fc, ze, Pc, P1] = werte('fr26');
    expect(A).toBeCloseTo(0.4, 9); expect(Fc).toBeCloseTo(982.8, 1); expect(ze).toBeCloseTo(1.974, 2); expect(Pc).toBeCloseTo(4.85, 2); expect(P1).toBeCloseTo(6.47, 2);
  });
  it('S. 219 Beispiel: n 111, v_f 159,8, l_s 112,7, L 406,4, t_h 2,5 min', () => {
    expect(anschnitt.mittig(315, 220)).toBeCloseTo(112.7, 1);
    expect(vorschubweg('mittig', 360, 315, 220, 1.6, 0)).toBeCloseTo(406.4, 1);
    const [n, vf, ls, L, th] = werte('fr31');
    expect(Math.round(n)).toBe(111); expect(vf).toBeCloseTo(160, 0); expect(ls).toBeCloseTo(112.7, 1); expect(L).toBeCloseTo(406.4, 1); expect(th).toBeCloseTo(2.54, 2);
  });
  it('S. 219 Nr. 1: Führungsleiste, a_e 50 > 40 → L 302,4, 15 Stück ≈ 71,3 min', () => {
    const [n, vf, L, th] = werte('fr33');
    expect(n).toBeCloseTo(99.5, 1); expect(vf).toBeCloseTo(63.66, 2); expect(L).toBeCloseTo(302.4, 9); expect(th).toBeCloseTo(71.26, 1);
  });
  it('S. 219 Nr. 2: Maschinentisch → L 1094,9, t_h 4,52 + 5,21 min', () => {
    const [L, t1, t2, t] = werte('fr34');
    expect(L).toBeCloseTo(1094.9, 1); expect(t1).toBeCloseTo(4.515, 2); expect(t2).toBeCloseTo(5.209, 2); expect(t).toBeCloseTo(9.72, 2);
  });
  it('S. 219 Nr. 3: Keilwelle 6 × 28 × 34 → n 55,7, f 1,12, L 75,2, 25 Wellen ≈ 181 min', () => {
    const [n, f, L, t] = werte('fr37');
    expect(n).toBeCloseTo(55.7, 1); expect(f).toBeCloseTo(1.12, 9); expect(L).toBeCloseTo(75.2, 1); expect(t).toBeCloseTo(180.8, 0);
  });
  it('S. 285 Nr. 4: Flanschlager → n 637, v_f 509, i 5, t_h 1,00 min', () => {
    const [n, vf, i, th] = werte('fr36');
    expect(Math.round(n)).toBe(637); expect(vf).toBeCloseTo(509.3, 1); expect(i).toBe(5); expect(th).toBeCloseTo(1.0, 2);
  });
  it('S. 286 Nr. 5: Platte → L 799, n 203,7, v_f 570, t_h 1,40 min', () => {
    const [L, n, vf, th] = werte('fr35');
    expect(L).toBeCloseTo(799.0, 0); expect(n).toBeCloseTo(203.7, 1); expect(vf).toBeCloseTo(570.4, 1); expect(th).toBeCloseTo(1.40, 2);
  });
  it('S. 286 Nr. 6: Führung, Nut 80 → n 497, v_f 398, L 280, t_h 0,70 min', () => {
    const [n, vf, L, th] = werte('fr40');
    expect(Math.round(n)).toBe(497); expect(vf).toBeCloseTo(397.9, 1); expect(L).toBe(280); expect(th).toBeCloseTo(0.704, 3);
  });
});

describe('Fräsen: Tabellenbuch und Fachkunde', () => {
  it('TB S. 341 Beispiel: k_c 3644, F_c 3411 N, z_e 1,84, P_c 17,3 kW, P_1 21,6 kW', () => {
    expect(kcAus(2100, 0.26, 0.12)).toBeCloseTo(3644.4, 0);
    const [kc, Fc, ze, Pc, P1] = werte('fr25');
    expect(kc).toBeCloseTo(3644.4, 0); expect(Fc).toBeCloseTo(3411.2, 0); expect(ze).toBeCloseTo(1.84, 2); expect(Pc).toBeCloseTo(17.3, 1); expect(P1).toBeCloseTo(21.6, 1);
    expect(leistungFr(imEingriff(8, 83), 3411.2, 165)).toBeCloseTo(17.3, 1);
    expect(antrieb(17.3, 0.8)).toBeCloseTo(21.6, 1);
  });
  it('TB S. 342 Beispiel: n 119, v_f 95,2, l_s 38,7, L 301,7, t_h 3,2 min', () => {
    const [n, vf, ls, L, th] = werte('fr32');
    expect(Math.round(n)).toBe(119); expect(vf).toBeCloseTo(95.5, 1); expect(ls).toBeCloseTo(38.7, 1); expect(L).toBeCloseTo(301.7, 1); expect(th).toBeCloseTo(3.16, 2);
    expect(hauptzeitFr(301.7, 1, 95.2)).toBeCloseTo(3.17, 2);
  });
  it('TB S. 333/335: 16MnCr5 (Einsatzstahl R_m > 570) Startwert v_c 165 m/min', () => {
    expect(werte('fr15')[0]).toBe(165);
  });
  it('FK S. 181 Beispiel: n 477, v_f 572, Q 137 cm³/min', () => {
    const [n, vf, Q] = werte('fr17');
    expect(Math.round(n)).toBe(477); expect(Math.round(vf)).toBe(573); expect(Q).toBeCloseTo(137.5, 0);
    expect(zeitspanFr(4, 60, 572)).toBeCloseTo(137.3, 1);
    expect(vorschubGeschw(drehzahl(300, 100), 0.1, 6)).toBeCloseTo(573, 0); // FK S. 181 Nr. 4
  });
  it('FK S. 181: φ_s bei a_e 60, d 80 = 97,2°', () => {
    expect(eingriffswinkel(80, 60)).toBeCloseTo(97.18, 1);
    expect(werte('fr28')[0]).toBeCloseTo(97.18, 1);
  });
});

describe('Fräsen: Teilkopf (TB S. 340)', () => {
  it('direkt: n_L 24, T 8 → 3 Lochabstände', () => { expect(teilDirekt(24, 8)).toBe(3); expect(werte('fr41')[0]).toBe(3); });
  it('indirekt: T 68, i 40 → 10/17 Umdrehungen', () => {
    expect(teilIndirekt(40, 68)).toMatchObject({ voll: 0, za: 10, ne: 17, kreis: 17, loecher: 10 });
  });
  it('indirekt: α 37,2°, i 40 → 4 2/15 Umdrehungen', () => {
    expect(teilIndirekt(372, 90)).toMatchObject({ voll: 4, za: 2, ne: 15, kreis: 15, loecher: 2 });
  });
  it('fr42 und fr43: Umdrehungen mal Teilzahl geben genau den Sollwert, falsche Lochkreise gehen nie auf', () => {
    for (const id of ['fr42', 'fr43']) for (let i = 0; i < 60; i++) {
      const p = kap.aufgaben.find((t) => t.id === id)!.gen() as { T?: number; a10?: number; ab: number[] };
      const [z, n] = p.T ? [40, p.T] : [p.a10!, 90], q = teilIndirekt(z, n);
      expect((q.voll + q.loecher / q.kreis!) * n).toBeCloseTo(z, 9);
      expect(new Set(p.ab).size).toBe(3);
      for (const k of p.ab) expect(q.passt(k)).toBe(false);
    }
  });
});
