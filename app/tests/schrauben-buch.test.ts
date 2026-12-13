// Buchbeispiele «Schraubenverbindungen» (P35): Rechenbuch Metall S. 183–186, 289; Fachkunde S. 428–437; Tabellenbuch S. 214, 230–231.
import { describe, expect, it } from 'vitest';
import {
  DH, DW, FV_HAND, PG, REGEL, TAB, TAB_RB, TB232, auflage, pMax, sP, tabelle, tb232, dK, fbKupplung, fvAusMA, fvErf, gewindeFuerFV, gewindeFuerS, klassenRB, kupplungM,
  maAusFV, maVDI, pZul, re, reMin, reibwinkel, rm, sAusD, schiefeEbene, sigmaV, steigungswinkel, TB_GEWINDE,
} from '../src/faecher/maschinen/schrauben/rechnen';
import { AUFGABEN } from '../src/faecher/maschinen/schrauben/aufgaben';
import type { NumAsk } from '../src/core/types';

const nah = (a: number, b: number, rel = 0.005) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(rel);

describe('Rechenbuch Metall S. 183–186', () => {
  it('S. 183, 1. Beispiel: 6.8 → 480, 8.8 → 640 N/mm²', () => {
    expect(re('6.8')).toBe(480);
    expect(re('8.8')).toBe(640);
    expect(rm('8.8')).toBe(800);
  });
  it('S. 183, 2. Beispiel: M6 – 6.8 reicht nicht (525 > 480)', () => {
    expect(reMin(sigmaV(6))).toBe(525);
    expect(re('6.8')).toBeLessThan(reMin(sigmaV(6)));
    expect(klassenRB(6)).toEqual(['8.8']);
  });
  it('S. 184, Beispiel Schneckenwelle: 1875 N, 300, 120, 15,6 mm² → M6', () => {
    const FB = 7500 / 4, sz = re('5.6') / 2.5, S = FB / sz;
    expect(FB).toBe(1875);
    expect(sz).toBe(120);
    nah(S, 15.6, 0.01);
    expect(gewindeFuerS(S)).toBe(6);
  });
  it('S. 185, Beispiel Scheibenkupplung: A = 69,2 mm², p ≈ 248,6, p_zul 402, M = 825,6 N·m', () => {
    const t = TAB_RB[8]['8.8'];
    expect(tabelle(8, '8.8', true)).toBe(t);
    expect(t.MA).toBe(23.1);
    expect(t.FV).toBe(17200);
    const A = auflage(DW.zylinder[8], DH.mittel[8]);
    nah(A, 69.2, 0.002);
    nah(t.FV / A, 248.6, 0.003);
    nah(pZul(335), 402);
    nah(kupplungM(6, t.FV, 0.2, 1.5, 0.06), 825.6);
  });
  it('S. 186 Nr. 1 Druckzylinder: F_B = 39 270 N → M16', () => {
    const F = 0.8 * Math.PI / 4 * 500 ** 2, FB = 1.5 * F / 6;
    nah(FB, 39270);
    expect(gewindeFuerS(FB / 256, TB_GEWINDE)).toBe(16);
  });
  it('S. 186 Nr. 3 Flachstäbe: 16 000 N je Schraube → M8, p über p_zul von S235JR', () => {
    const Fs = fvErf(3200, 2, 0.2) / 2;
    expect(Fs).toBeCloseTo(16000, 6);
    expect(gewindeFuerFV(Fs, '8.8', undefined, true)).toBe(8);
    const p = TAB_RB[8]['8.8'].FV / auflage(DW.sechskant[8], DH.mittel[8]);
    nah(p, 408.8);
    expect(p).toBeGreaterThan(pZul(235));
  });
  it('S. 289 Nr. 1: σ_z = 470 N/mm², p = 342 N/mm² (d_h = 8,4)', () => {
    nah(17200 / REGEL[8].S, 469.9);
    nah(17200 / auflage(DW.sechskant[8], 8.4), 342.2);
  });
});

describe('Fachkunde Metall S. 428–437', () => {
  it('S. 428 Tr20x4: F_H 507 N, F_N 7983 N, F_R 798 N, selbsthemmend', () => {
    const e = schiefeEbene(8000, 3.64, 0.1);
    nah(e.FH, 507, 0.003);
    nah(e.FN, 7983, 0.001);
    nah(e.FR, 798, 0.002);
    expect(e.haelt).toBe(true);
  });
  it('S. 433 Blindflansch: σ_zul 600, F = 48 000 N, A_s = 80 mm² → M12', () => {
    expect(re('10.9') / 1.5).toBe(600);
    expect(gewindeFuerS(48000 / 600, TB_GEWINDE)).toBe(12);
  });
  it('S. 436: M10 – 8.8, ℓ = 200 mm → 230 N; Rohr 500 mm → 2,5-fach', () => {
    nah(TAB_RB[10]['8.8'].MA / 0.2, 230);
  });
  it('S. 437: F_V = 21 722 N; M_A = 212 N·m; Nr. 9: 29,8 N·m; Nr. 8: ν = 1,54', () => {
    nah(fvAusMA(55000, 1.75, 0.11), 21722, 0.0005);
    nah(maAusFV(100000, 2, 0.15) / 1000, 212.2, 0.001);
    nah(maAusFV(15000, 1.5, 0.12) / 1000, 29.84, 0.001);
    nah(re('12.9') / (110000 / 157), 1.54, 0.003);
  });
});

describe('Tabellenbuch Metall S. 214, 230–231', () => {
  it('S. 214: S aus d_2 und d_3 passt zur Tabelle', () => {
    for (const d of TB_GEWINDE) nah(sAusD(REGEL[d].d2, REGEL[d].d3), REGEL[d].S, 0.01);
  });
  it('S. 230 Kupplung: F_B 1600 N, F_V erf 16 000 N → M10', () => {
    const FB = fbKupplung(256, 4, 0.08);
    nah(FB, 1600);
    nah(fvErf(FB, 2, 0.2), 16000);
    expect(FV_HAND[10]).toBe(16000);
  });
  it('S. 230 axial: 1875 N, 8.8 → S = 7,32 mm² → M4', () => {
    nah(1875 / (640 / 2.5), 7.32, 0.002);
    expect(gewindeFuerS(7.32, TB_GEWINDE)).toBe(4);
  });
  it('S. 230 Erfahrungswerte passen zu σ_v · S (± 3 %)', () => {
    for (const [d, F] of Object.entries(FV_HAND)) nah(sigmaV(Number(d) as 4) * REGEL[Number(d) as 4].S, F!, 0.03);
  });
  it('S. 231 VDI-Beispiel: M12, 50 kN, μ 0,16 → M_A = 127,1 N·m', () => {
    const g = REGEL[12];
    const ph = steigungswinkel(g.P, g.d2), rh = reibwinkel(0.16);
    nah(ph, 2.9, 0.02);
    nah(rh, 10.5, 0.005);
    nah(maVDI(50000, g.d2, ph, rh, 0.16, dK(12)) / 1000, 127.1, 0.003);
  });
});

describe('Tabellenbuch Metall S. 232–233 (VDI 2230, Regel A5)', () => {
  it('S. 232: M8 – 8.8, μ = 0,12: F_V = 18,6 kN, M_A = 24,6 N·m; TAB = TB-Werte', () => {
    expect(TAB[8]['8.8']).toEqual({ FV: 18600, MA: 24.6 });
    expect(tabelle(8, '8.8')).toEqual({ FV: 18600, MA: 24.6 });
    expect(tb232(12, '10.9', 0.16)).toEqual({ FV: 59800, MA: 149 });
    expect(tb232(24, '12.9', 0.08)).toEqual({ FV: 327000, MA: 882 });
  });
  it('S. 232: F_V sinkt und M_A steigt mit μ; höhere Klasse gibt mehr', () => {
    for (const [d, z] of Object.entries(TB232)) for (const k of ['8.8', '10.9', '12.9'] as const) {
      const r = z[k];
      expect(r.FV[0], `${d} ${k}`).toBeGreaterThan(r.FV[1]); expect(r.FV[1]).toBeGreaterThan(r.FV[2]);
      expect(r.MA[0]).toBeLessThan(r.MA[1]); expect(r.MA[1]).toBeLessThan(r.MA[2]);
    }
    for (const z of Object.values(TB232)) { expect(z['10.9'].FV[1]).toBeGreaterThan(z['8.8'].FV[1]); expect(z['12.9'].FV[1]).toBeGreaterThan(z['10.9'].FV[1]); }
  });
  it('S. 231/232: M_A nach VDI-Formel passt zur Tabelle (M12 – 10.9, μ 0,16, ± 3 %)', () => {
    const g = REGEL[12], t = tb232(12, '10.9', 0.16);
    nah(maVDI(t.FV, g.d2, steigungswinkel(g.P, g.d2), reibwinkel(0.16), 0.16, dK(12)) / 1000, t.MA, 0.03);
  });
  it('S. 233: RB-Aufgabe Flachstäbe mit TB: M8 – 8.8, p_max · 1,4, S235JR p_G = 490 → S_P < 1', () => {
    expect(gewindeFuerFV(16000, '8.8')).toBe(8);
    const A = auflage(DW.sechskant[8], DH.mittel[8]), pv = 18600 / A, pm = pMax(18600, A);
    nah(pv, 442.2, 0.002);
    nah(pm, 1.4 * pv, 1e-9);
    expect(PG.S235JR).toBe(490);
    expect(sP(PG.S235JR, pm)).toBeLessThan(1);
    expect(sP(PG.C45, pm)).toBeGreaterThan(1);
    expect(sP(PG['42CrMo4'], pm)).toBeGreaterThan(1);
  });
});

describe('Erster Aufruf zeigt Buchwerte', () => {
  const erst = (id: string) => {
    const t = AUFGABEN.find((x) => x.id === id)!;
    return t.asks(t.gen()).filter((a) => !('kind' in a) || a.kind === 'num') as NumAsk[];
  };
  it('sv7, sv8, sv9, sv16, sv17, sv23, sv24, sv26', () => {
    expect(erst('sv7')[0].v).toBe(1875);
    nah(erst('sv8')[0].v, 39270);
    nah(erst('sv9')[2].v, 80);
    nah(erst('sv16')[0].v, 21722, 0.0005);
    nah(erst('sv17')[0].v, 212.2, 0.001);
    nah(erst('sv23')[4].v, 825.6);
    nah(erst('sv24')[0].v, 16000);
    nah(erst('sv26')[1].v, 16000);
  });
});

// ---- P57: Machine World 2.2 (Schraubverbindungen), Tabellenwerte TB S. 220, 224, 228, 240, 245
import { DH273, ISO4762, RING580, ringFuer, scheibeHV, AUFGABEN_MW as SV_MW } from '../src/faecher/maschinen/schrauben/aufgaben-mw';
import { re as reMW, rm as rmMW } from '../src/faecher/maschinen/schrauben/rechnen';

describe('Machine World 2.2: Schraubverbindungen', () => {
  it('MW 2.2.10: ISO 4762 M6×50 und M12×80 (TB S. 224)', () => {
    expect(ISO4762[6]).toMatchObject({ b: 24, k: 6, s: 5, dk: 10 });
    expect(ISO4762[12]).toMatchObject({ b: 36, k: 12, s: 10, dk: 18 });
    expect(50).toBeGreaterThan(ISO4762[6].lb);
    expect(80).toBeGreaterThan(ISO4762[12].lb);
    for (const [d, t] of Object.entries(ISO4762)) expect(t.k).toBe(Number(d)); // k = d
  });
  it('MW 2.2.11: 6.8 → R_m 600, R_e 480; MW S. 27: 12.9 → 1200/1080', () => {
    expect(rmMW('6.8')).toBe(600); expect(reMW('6.8')).toBe(480);
    expect(rmMW('12.9')).toBe(1200); expect(reMW('12.9')).toBe(1080);
  });
  it('MW 2.2.16: 5 t senkrecht → M42 (TB S. 228: M36 4,6 t zu wenig)', () => {
    expect(ringFuer(5)).toBe(42);
    expect(ringFuer(1.2)).toBe(20);
    for (let i = 1; i < RING580.length; i++) expect(RING580[i][1]).toBeGreaterThan(RING580[i - 1][1]);
  });
  it('MW S. 22: M10 Durchgangsloch mittel ⌀11, Scheibe 200 HV zu 8.8', () => {
    expect(DH273[10][1]).toBe(11);
    expect(scheibeHV('8.8')).toBe(200);
    expect(scheibeHV('10.9')).toBe(300);
  });
  it('sv37 Buchwert: 20 kN → 6,4 kN im 1. Gang, 11,4 kN in den ersten zwei', () => {
    const t = SV_MW.find((x) => x.id === 'sv37')!;
    const a = t.asks(t.gen()) as { v: number }[];
    expect(a[0].v).toBeCloseTo(6.4, 6);
    expect(a[1].v).toBeCloseTo(11.4, 6);
  });
});

// Nach «Erster Aufruf»: Varianten (ab dem 2. Aufruf) rechnen mit TB-Werten.
describe('Varianten nach TB S. 232–233', () => {
  it('Varianten der Aufgaben rechnen mit TB-Werten (sv23, sv24, sv29)', () => {
    for (const id of ['sv14', 'sv23', 'sv24', 'sv25', 'sv29']) {
      const t = AUFGABEN.find((x) => x.id === id)!;
      t.gen(); // erster Aufruf = Buchwerte
      for (let i = 0; i < 30; i++) {
        const p = t.gen() as { rb: boolean };
        expect(p.rb).toBe(false);
        for (const a of t.asks(p)) if (!('kind' in a) || a.kind === 'num') expect(Number.isFinite((a as NumAsk).v)).toBe(true);
        expect(t.loesung(p).join(' ')).not.toContain('Buchwert');
      }
    }
  });
});
