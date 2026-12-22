// Schleifen: Code gegen Buchbeispiele prüfen (22.12.2026).
// Quellen: Rechenbuch Metall S. 226–228, 286 (Teil C); Tabellenbuch Metall S. 110, 351, 355, 356; Fachkunde Metall S. 203–211.
// «Buch» = Resultat steht im Buch gedruckt. «nachgerechnet» = Buch nennt nur die Aufgabe, der Wert ist von Hand kontrolliert.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import {
  alphaHonen, haertebereich, hauptzeit, hubzahl, iPlan, iRund, koernungsbereich, nScheibe, nWerk, qVon, streifenFuer, vcHonen, vcScheibe, vwAus,
  wegPlan, wegScheibe, zeitPlan, h6, p6, RICHTWERTE, STREIFEN,
} from '../src/faecher/fertigung/schleifen/rechnen';

const kap = findeKapitel('fertigung', 'schleifen')!;
const asks = (id: string) => { const t = kap.aufgaben.find((a) => a.id === id)!; return t.asks(t.gen()); };
const werte = (id: string) => (asks(id) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
const gewaehlt = (id: string) => (asks(id).filter((a) => a.kind === 'choice') as ChoiceAsk[]).map((a) => a.opts[a.a]);

describe('Schleifen: Rechenbuch, gedruckte Resultate', () => {
  it('S. 226 Führungssäule: n 57, i 9, L 420, t_h 1,1 min, q ≈ 124', () => {
    const [n, i, L, th] = werte('sf19');
    expect(Math.round(n)).toBe(57); expect(i).toBe(9); expect(L).toBe(420); expect(th).toBeCloseTo(1.1, 1);
    expect(qVon(30, 14.5)).toBeCloseTo(124, 0);
    expect(h6(80)).toBe(0.019);
  });
  it('S. 228 Stahlplatte: B 87, L 280, n_H 36, i 10, q 120, t_h 2,2 min', () => {
    const B = wegScheibe(100, 40, false), L = wegPlan(200, 40), nH = hubzahl(10, L), i = iPlan(0.2, 0.02, 0);
    expect(Math.round(B)).toBe(87); expect(L).toBe(280); expect(Math.round(nH)).toBe(36); expect(i).toBe(10);
    expect(qVon(20, 10)).toBe(120); expect(zeitPlan(i, nH, B, 12.4)).toBeCloseTo(2.2, 1);
  });
});

describe('Schleifen: Rechenbuch, nachgerechnet (keine Lösung im Buch)', () => {
  it('S. 226 Nr. 1 Schaltstangen: L 153,3, q 210, i 5, 20 Stück 5,48 min', () => {
    const L = wegScheibe(180, 80, false), i = iRund(20.3, 20, 0.03, 0);
    expect(L).toBeCloseTo(153.33, 2); expect(i).toBe(5);
    expect(qVon(25, (Math.PI * 20.3 * 112) / 1000)).toBeCloseTo(210, 0);
    expect(20 * hauptzeit(L, i, 112, 25)).toBeCloseTo(5.476, 3);
  });
  it('S. 226 Nr. 2 Ankerwelle: L 153 und 78, n 60,3, i 5, t_h 0,96 min', () => {
    const [L1, L2, n, i, th] = werte('sf20');
    expect(L1).toBeCloseTo(153, 9); expect(L2).toBeCloseTo(78, 9); expect(n).toBeCloseTo(60.3, 1); expect(i).toBe(5); expect(th).toBeCloseTo(0.957, 3);
  });
  it('S. 228 Nr. 1 Tabelle: t_h 0,327 / 1,95 / 0,448 min', () => {
    const [a, b, c] = werte('sf22');
    expect(a).toBeCloseTo(0.327, 3); expect(b).toBeCloseTo(1.95, 2); expect(c).toBeCloseTo(0.448, 3);
  });
  it('S. 228 Nr. 2 Tuschierlineal: B 123,3, L 1524, n_H 8,27, i 9, t_h 7,64 min, q 143', () => {
    const [B, L, nH, i, th] = werte('sf21');
    expect(B).toBeCloseTo(123.33, 2); expect(L).toBe(1524); expect(nH).toBeCloseTo(8.268, 3); expect(i).toBe(9); expect(th).toBeCloseTo(7.64, 2);
    expect(qVon(30, 12.6)).toBeCloseTo(142.9, 1);
  });
  it('S. 286 Nr. 7 Führungsleiste: L 210, B 18,7, n_H 76,2, i 6, t_h 0,32 min', () => {
    const [L, B, nH, i, th] = werte('sf23');
    expect(L).toBe(210); expect(B).toBeCloseTo(18.67, 2); expect(nH).toBeCloseTo(76.19, 2); expect(i).toBe(6); expect(th).toBeCloseTo(0.324, 3);
  });
  it('S. 286 Nr. 8 Nut 22 P6: L 760, n_H 23,7, Mitte 21,9755, i 15, t_h 0,63 min', () => {
    expect(p6(22)).toEqual([-0.018, -0.031]);
    const [L, nH, b, i, th] = werte('sf24');
    expect(L).toBe(760); expect(nH).toBeCloseTo(23.68, 2); expect(b).toBeCloseTo(21.9755, 6); expect(i).toBe(15); expect(th).toBeCloseTo(0.633, 3);
  });
});

describe('Schleifen: Tabellenbuch', () => {
  it('S. 351 Beispiel: v_c 30 m/s, v_w 20 m/min → q 90', () => {
    const [vc, q] = werte('sf11'); expect(vc).toBe(1800); expect(q).toBe(90);
  });
  it('S. 351: q der Tabelle liegt im Bereich, den v_c und v_w ergeben (Einheiten stimmen)', () => {
    for (const z of RICHTWERTE) for (const x of [z.plan, z.seite, z.aussen, z.innen]) {
      expect(x.q, z.stoff).toBeGreaterThan(qVon(x.vc, x.vw[1]) * 0.9); expect(x.q, z.stoff).toBeLessThan(qVon(x.vc, x.vw[0]) * 1.1);
    }
  });
  it('S. 351 Farbstreifen: 78 m/s braucht Rot (80 m/s)', () => {
    expect(STREIFEN[streifenFuer(78)].farbe).toBe('rot'); expect(vcScheibe(230, 6500)).toBeCloseTo(78.28, 2);
    expect(gewaehlt('sf13')[0]).toBe('rot');
  });
  it('S. 352 Bezeichnung 1 N-300 x 50 x 76,2 – A/F 36 L 5 V – 50', () => {
    expect(haertebereich('L')).toBe('mittel'); expect(koernungsbereich(36)).toBe('mittel');
    expect(gewaehlt('sf2')).toEqual(['Korund', 'mittel', 'Keramikbindung']);
  });
  it('S. 356 Honen: v_u 25, v_a 12 → v_c ≈ 28, α 51,3°', () => {
    expect(vcHonen(25, 12)).toBeCloseTo(27.7, 1); expect(alphaHonen(25, 12)).toBeCloseTo(51.28, 2);
  });
});

describe('Schleifen: Fachkunde', () => {
  it('S. 204: D 450 → 1486/min, D 250 → 2675/min bei 35 m/s (Buch rundet)', () => {
    const [a, b] = werte('sf12');
    expect(Math.abs(a - 1486)).toBeLessThan(1); expect(Math.abs(b - 2675)).toBeLessThan(1.5);
  });
  it('S. 205: 35 m/s, q 125 → 16,8 m/min', () => expect(vwAus(35, 125)).toBeCloseTo(16.8, 9));
  it('S. 203: 80 m/s = 288 km/h', () => expect(werte('sf17')[0]).toBeCloseTo(288, 9));
  it('S. 207: 8 mm Tiefe mit 0,02 mm → 400 Überschliffe', () => expect(werte('sf9')[0]).toBe(400));
  it('S. 208: v_c 30, v_f 30 → q 60; q 80 → 22,5 m/min', () => { expect(qVon(30, 30)).toBe(60); expect(vwAus(30, 80)).toBe(22.5); });
  it('S. 211 Bohrung ⌀40: v_w 18,75 m/min, n 149/min', () => {
    const [vw, n] = werte('sf16'); expect(vw).toBeCloseTo(18.75, 9); expect(Math.round(n)).toBe(149);
  });
  it('S. 211 Stahlwelle ⌀95: v_w 10 → n 33,5/min', () => { expect(nWerk(10, 95)).toBeCloseTo(33.5, 1); expect(nScheibe(35, 450)).toBeGreaterThan(1484); });
});
