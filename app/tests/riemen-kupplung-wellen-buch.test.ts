// Buchbeispiele P41 «Riemen, Ketten, Kupplungen, Wellen»: TB S. 29, 36, 43, 263–265, 269; FK S. 472–475.
import { describe, expect, it } from 'vitest';
import {
  CB, PN, SCHMAL, SYNCHRON, achsabstand, cW, dWirk, durchhang, rillenwinkel, riemenlaenge, riemenlaengeNah, zGewaehlt, zRiemen, zaehneRiemen,
} from '../src/faecher/maschinen/riemen-ketten/buch';
import { AUFGABEN as RK } from '../src/faecher/maschinen/riemen-ketten/aufgaben';
import { AUFGABEN as KU } from '../src/faecher/maschinen/kupplungen/aufgaben';
import { wellen } from '../src/faecher/maschinen/wellen';
import type { ChoiceAsk, NumAsk } from '../src/core/types';

const nah = (a: number, b: number, rel = 0.005) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(rel);
const num = (t: { asks: (p: any) => any[] }, p: any) => t.asks(p).filter((a) => !('kind' in a) || a.kind === 'num') as NumAsk[];

describe('Tabellenbuch S. 264: Schmalkeilriemen', () => {
  it('Beispiel: 12 kW, c_W 1,12, c_B 1,4, P_N 4,27 → z = 4,4 → 5 Riemen', () => {
    expect(PN[950].SPA[1]).toBe(4.27);
    expect(cW(140)).toBe(1.12);
    const z = zRiemen(12, 1.4, 1.12, 4.27);
    nah(z, 4.4, 0.01);
    expect(zGewaehlt(z)).toBe(5);
  });
  it('rk30 gibt beim ersten Aufruf genau das Buchbeispiel', () => {
    const t = RK.find((x) => x.id === 'rk30')!, p = t.gen(), a = num(t, p);
    expect(a[0].v).toBe(1.4);
    expect(CB[2].c[2]).toBe(1.4);
    expect(a[1].v).toBe(1.12);
    nah(a[2].v, 4.4, 0.01);
    expect(a[3].v).toBe(5);
  });
  it('Wirkdurchmesser und Rillenwinkel', () => {
    expect(dWirk(165.6, 'SPA')).toBeCloseTo(160, 9);
    expect(rillenwinkel(118, 'SPA')).toBe(34);
    expect(rillenwinkel(160, 'SPA')).toBe(38);
    expect(SCHMAL.SPZ.dwMin).toBe(63);
    expect(SCHMAL.SPC.c).toBe(4.8);
  });
});

describe('Tabellenbuch S. 265: Synchronriemen', () => {
  it('Riemen DIN 7721 – 6 T2,5 x 480: 192 Zähne; T5 x 480: 96; T10 x 1010: 101', () => {
    expect(zaehneRiemen(480, SYNCHRON['T2,5'].p)).toBe(192);
    expect(zaehneRiemen(480, SYNCHRON.T5.p)).toBe(96);
    expect(zaehneRiemen(1010, SYNCHRON.T10.p)).toBe(101);
  });
  it('rk32 Buchwerte beim ersten Aufruf', () => {
    const t = RK.find((x) => x.id === 'rk32')!, p = t.gen(), a = num(t, p);
    expect(a.map((x) => x.v).slice(0, 3)).toEqual([6, 2.5, 192]);
  });
});

describe('Übersetzung und Geschwindigkeit (TB S. 29, 269)', () => {
  it('S. 269 Riementrieb: n_1 600, n_2 400, d_1 240 → i = 1,5, d_2 = 360', () => {
    const i = 600 / 400;
    expect(i).toBe(1.5);
    expect(240 * i).toBe(360);
  });
  it('S. 29 Riemenscheibe d = 250 mm, n = 1400 /min → v = 18,3 m/s', () => nah((Math.PI * 0.25 * 1400) / 60, 18.33, 0.002));
  it('rk19 rechnet v = π · d · n wie das TB', () => {
    const t = RK.find((x) => x.id === 'rk19')!, a = num(t, { d1: 250, d2: 500, n1: 1400 });
    nah(a[2].v, 18.33, 0.002);
  });
});

describe('Riemenlänge (Geometrie) und Kette (FK S. 475)', () => {
  it('exakte Länge und Näherung stimmen auf 0,1 % überein, gleiche Scheiben: 2a + πd', () => {
    nah(riemenlaenge(100, 100, 500), 1000 + Math.PI * 100, 1e-9);
    nah(riemenlaengeNah(100, 250, 500), riemenlaenge(100, 250, 500), 0.001);
  });
  it('Achsabstand ist die Umkehrung der Länge', () => {
    const L = riemenlaenge(90, 250, 500);
    nah(achsabstand(90, 250, L), 500, 1e-6);
    nah(achsabstand(90, 250, L + 40) - 500, 20, 0.04);
  });
  it('Durchhang 1 % bis 2 %', () => expect(durchhang(800)).toEqual([8, 16]));
  it('rk34: Drehsinn gegen den Uhrzeigersinn gibt Lasttrum oben', () => {
    const t = RK.find((x) => x.id === 'rk34')!, p = { cw: false, a: 500, o: [[0, 1], [0, 1, 2]], w: 0 }, a = t.asks(p)[0] as ChoiceAsk;
    expect(a.opts[a.a]).toBe('Trum A (oben)');
  });
});

describe('Tabellenbuch S. 43: Torsion einer Welle', () => {
  it('d = 32 mm, M_t = 420 N·m → W_p = 6434 mm³, τ_t = 65,3 N/mm²', () => {
    const t = wellen.aufgaben.find((x) => x.id === 'w31')!, p = t.gen(), a = num(t, p);
    nah(a[0].v, 420, 0.001);
    nah(a[1].v, 6434, 0.0005);
    nah(a[2].v, 65.3, 0.002);
  });
});

describe('neue Aufgaben vorhanden', () => {
  it('rk30–rk35, ku29–ku30, w31–w33', () => {
    for (const id of ['rk30', 'rk31', 'rk32', 'rk33', 'rk34', 'rk35']) expect(RK.some((x) => x.id === id)).toBe(true);
    for (const id of ['ku29', 'ku30']) expect(KU.some((x) => x.id === id)).toBe(true);
    for (const id of ['w31', 'w32', 'w33']) expect(wellen.aufgaben.some((x) => x.id === id)).toBe(true);
  });
});
