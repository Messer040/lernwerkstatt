// Elektro-Grundlagen (P64) mit den Werten aus dem Arbeitsbuch Physik S. 124–142, Sollwerte aus dem Lösungsbuch.
// Wo das Lösungsbuch gerundete Zwischenwerte braucht oder abweicht, steht der genaue Wert mit Kommentar.
import { describe, expect, it } from 'vitest';
import { dAusR, dtProzent, lampe, ausOhmCm, r20Aus, rAusD, spule, spulenBereich, stromBereich, vielfach } from '../src/faecher/elektro/grundgroessen/abwechslung';
import { kennR } from '../src/faecher/elektro/grundgroessen/bilder-abwechslung';
import { belastbar, kette, r2Fuer, zusatzR } from '../src/faecher/elektro/parallelschaltung/abwechslung';
import { brueckenStrom, lastAus, u2 } from '../src/faecher/elektro/spannungsteiler/abwechslung';
import { vorwid } from '../src/faecher/elektro/reihenschaltung/abwechslung';
import { rueck, vier } from '../src/faecher/elektro/gemischt/abwechslung';

/** Auf 1 % genau (das Lösungsbuch rundet auf drei Ziffern). */
const nah = (a: number, b: number, t = 0.01) => expect(Math.abs(a / b - 1), `${a} statt ${b}`).toBeLessThan(t);

describe('Grundgrössen (AP S. 127–130)', () => {
  it('127/13–14 Rundspulen (Buchwert ρ = 0,0178)', () => {
    const a = spule(12, 40, 9.9, 0.66, 0.03, 0.0178), b = spule(10, 35, 8.5, 0.34, 0.02, 0.0178);
    expect([a.z, a.n1, b.z, b.n1]).toEqual([15, 60, 25, 102]);
    nah(a.dm, 21.9); nah(a.L, 61.92); nah(a.R, 3.9); nah(b.dm, 18.5); nah(b.L, 148.2); nah(b.R, 37.3);
  });
  it('127/15–16, 127/19–20 Einheiten und Formel', () => {
    nah(ausOhmCm(1), 1e4);
    nah(rAusD(0.0179, 50, 1), (0.0179 * 50) / (Math.PI / 4)); nah(dAusR(0.0179, 50, rAusD(0.0179, 50, 1.3)), 1.3);
    nah(rAusD(0.0179, 50, 2), rAusD(0.0179, 50, 1) / 4);
  });
  it('128/5, 128/7, 128/9, 128/11', () => {
    nah(vielfach(20, 10000), 500); nah(1 / vielfach(10000, 100), 100); nah(dtProzent(5, 0.0039), 12.82); nah(r20Aus(146.25, 70, -0.0005), 150);
  });
  it('129/9 Relais, 129/11–12 Toleranz', () => {
    const [a, b] = spulenBereich(50, 28, 100); nah(a, 1.4); nah(b, 5);
    const i = stromBereich(47, 9, 6, 4); nah(i.nenn, 0.191); nah(i.max, 0.199); nah(i.min, 0.181); nah(i.hoch, 4.2);
    nah(i.tief, -5.66); // Lösungsbuch: −5,2 % (aus gerundeten Strömen)
  });
  it('130/15 Glühlampe', () => {
    const x = lampe({ u1: 1, i1: 12.5, u2: 230, i2: 0.26, t: 2700 }); nah(x.rk, 80); nah(x.rh, 885); nah(x.v, 11, 0.02); nah(x.a, 0.0037, 0.02);
  });
  it('eigene Kennlinien: fallen oder steigen monoton, Zielwerte stimmen', () => {
    for (let t = 1; t <= 90; t++) expect(kennR('ptc', t)).toBeGreaterThan(kennR('ptc', t - 1));
    for (let t = -19; t <= 130; t++) expect(kennR('ntc', t)).toBeLessThan(kennR('ntc', t - 1));
    nah(kennR('ptc', 70), 10 * kennR('ptc', 20)); nah(kennR('ntc', 130), kennR('ntc', 20) / 100);
  });
});

describe('Reihe und parallel (AP S. 135–138)', () => {
  it('135/7 Vorwiderstand', () => { const v = vorwid(230, 75, 3); nah(v.R, 51.7); nah(v.P, 465); });
  it('137/11 Lichterkette', () => { const k = kette(230, 16, 0.1, 0.09); nah(k.U1, 14.38); nah(k.I2, 0.01); nah(k.R2, 1438); nah(k.R, 2300); });
  it('138/20 Leitwert, 138/23 R2, 138/24 Belastbarkeit', () => {
    nah(zusatzR(5, 25), 0.05); nah(r2Fuer(5, 100, 0.36).R2, 227);
    const b = belastbar([2.2, 3.3, 4.7], [2, 1, 5]); [2.1, 1.8, 4.8].forEach((x, i) => nah(b.u[i], x, 0.015)); expect(b.k).toBe(1); nah(b.ges, 3.2);
  });
});

describe('Gemischt, Teiler, Brücke (AP S. 139–142)', () => {
  it('139/5–6 vier Schaltungen', () => {
    [30, 3.33, 6.67, 15].forEach((x, i) => nah(vier(10, 10, 10)[i], x)); nah(vier(10, 20, 40)[0], 70); nah(vier(10, 20, 40)[1], 5.71); nah(vier(10, 20, 40)[2], 17.14);
    nah(vier(40, 10, 20)[3], 46.67);
  });
  it('140/13 nur eine Teilspannung', () => { const x = rueck({ R1: 20, R2: 20, R3: 40, R4: 40, U2: 50 }); nah(x.U3, 100); nah(x.U4, 200); nah(x.U, 300); });
  it('141/3–4 Stellwiderstand', () => { nah(u2(12, 18, 0.5), 0.33, 0.02); nah(u2(12, 18, 10), 6.67); nah(u2(20, 20, 15), 15); });
  it('142/5 rückwärts, 142/11 Brücke', () => {
    const I = 24 / (100e3 + 28.7e3), x = lastAus(24, 100e3, 55e3, I); nah(x.UL, 5.35); nah(x.RL, 60e3);
    const b = brueckenStrom(5, 120, 180, 300); nah(b.r4, 450); nah(b.I, 0.0233);
  });
});
