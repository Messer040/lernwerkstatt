// Abgleich Arbeitsbuch Physik 2018: dr43–dr51 und p55–p61 gegen die Resultate im Lösungsbuch.
// Das Buch rechnet beim Schweredruck mit g = 10 N/kg, wir mit 9,81. Darum dort 2,5 % Toleranz.
import { describe, expect, it } from 'vitest';
import { AUFGABEN_FUELLEN, abweichung, barAusHoehe, eintauchtiefe, fuellen } from '../src/faecher/physik/druck/fuellen-schwimmen';
import { AUFGABEN_HERLEITEN } from '../src/faecher/physik/leistung-wirkungsgrad/herleiten';
import { AUFGABEN_ERNEUERBAR, rotorD, windP1 } from '../src/faecher/physik/leistung-wirkungsgrad/erneuerbar';
import { probeWerte } from '../src/core/erst';
import type { Ask } from '../src/core/types';

const alle = [...AUFGABEN_FUELLEN, ...AUFGABEN_HERLEITEN, ...AUFGABEN_ERNEUERBAR];
// Buchwerte vor allen anderen Aufrufen holen
const probeWerteP57 = probeWerte(alle.find((t) => t.id === 'p57')!) as { a: number[]; b: number[] };
const buch = Object.fromEntries(alle.map((t) => [t.id, t.asks(probeWerte(t))])) as Record<string, Ask[]>;
const wert = (id: string, i: number) => (buch[id][i] as { v: number }).v;
const nahe = (a: number, soll: number, proz = 0.6) => expect(Math.abs(a / soll - 1) * 100, `${a} statt ${soll}`).toBeLessThan(proz);

describe('Druck: Werte aus dem Lösungsbuch', () => {
  it('66/19 Boot: 10,4 cm und 414 kg', () => { nahe(wert('dr43', 0), 10.4); nahe(wert('dr43', 1), 414); });
  it('66/20 Ponton: 4000 kg, 1,2 t sinkt 0,15 m tiefer', () => { nahe(wert('dr44', 0), 4000); nahe(wert('dr44', 1), 1200); nahe(eintauchtiefe(4, 2, 5200) - eintauchtiefe(4, 2, 4000), 0.15); });
  it('62/3 Hausleitung: 3,1 bar und 38 m (Buch g = 10)', () => { nahe(wert('dr45', 0), 3.1); nahe(wert('dr45', 1), 38, 2.5); });
  it('62/7 Leck: 0,6 m tief, 5 cm² → 3 N (Buch g = 10)', () => nahe(barAusHoehe(0.6) * 10 * 5, 3, 2.5));
  it('62/4 Taucherglocke: 7 m (Buch g = 10)', () => nahe(wert('dr46', 0), 7, 2.5));
  it('103/1 Düse: 0,88 kg/dm³', () => nahe(wert('dr47', 0), 0.88));
  it('103/3 Tank: 2500 l, ρ 0,84, 2,2 kg/h → 954,5 h', () => nahe((2500 * 0.84) / 2.2, 954.5));
  it('103/4 Wassertank: 16 m/h, 15 min 45 s', () => { nahe(wert('dr48', 1), 16); nahe(wert('dr48', 2), 15.75); });
  it('103/5 Schwimmbecken: 0,1527 m/h, 14,41 h', () => { const Q = fuellen({ d1: 150, v1: 3, d2: 1 }).Q; nahe(Q / 1250, 0.1527); nahe(2.2 / (Q / 1250), 14.41); });
  it('70/19 Messreihe: 1097, 1210, 915 hPa, Messung 3 am weitesten weg', () => {
    nahe(wert('dr49', 0), 915);
    const p = { p0: 1010, pe: [0, 87, 200, -95], ls: [263, 238, 211, 292], z: 2, i: 3 };
    expect([1, 2, 3].map((i) => +abweichung(p, i).proz.toFixed(1))).toEqual([-1.7, -3.9, 0.6]);
  });
  it('117/2: 79 °C', () => nahe(wert('dr50', 0), 78.6));
});

describe('Leistung: Werte aus dem Lösungsbuch', () => {
  it('45/24: 60 · 1000 : (2 · π) ≈ 9550', () => nahe(wert('p55', 1), 9550, 0.02));
  it('48/8: η = 0,5 / 0,625 / 0,667 / 0,810 / 0,885 / 0,818', () => {
    const p = probeWerteP57;
    expect(p.b.map((x, i) => +(x / p.a[i]).toFixed(3))).toEqual([0.5, 0.625, 0.667, 0.81, 0.885, 0.818]);
    expect(p.a.map((x, i) => x - p.b[i])).toEqual([1, 3, 5, 4, 3, 6]);
    nahe(wert('p57', 2), 0.81); nahe(wert('p57', 3), 4);
  });
  it('212/7 und 212/8 Wind: 1,491 MW und 1,74 MW', () => { nahe(0.45 * windP1(127, 7.5, 1.24), 1.491e6); nahe(0.47 * windP1(115.7, 8.3), 1.74e6); });
  it('212/9 und 212/10 Rotor: 170,5 m und 127,7 m', () => { nahe(rotorD(3.2e6, 0.46, 7.9, 1.237), 170.5); nahe(wert('p59', 2), 127.73); });
  it('213/13–17 Solarmodule: 6,89 A, 17 %, 5 Module', () => {
    nahe(wert('p60', 2), 6.89); nahe(wert('p60', 0), 17, 1); nahe(wert('p60', 1), 127.5);
    expect(Math.ceil(20 / (75 / 17.2))).toBe(5); // Aufgabe: 20 A. Im Lösungsbuch steht 10 A (Druckfehler), das Resultat 5 stimmt.
  });
  it('212/5 und 212/6: 29,1 m und 3,4 kg/s', () => { nahe(10000 / (0.7 * 9.81 * 50), 29.1); nahe(wert('p61', 0), 3.4); });
});

describe('Alle Aufgaben: 300 Zufallswerte', () => {
  for (const t of alle) it(t.id, () => {
    for (let i = 0; i < 300; i++) {
      const p = t.gen(), a = t.asks(p);
      for (const x of a) {
        if ('v' in x) expect(Number.isFinite(x.v) && (x.v > 0 || !!x.neg), `${t.id} ${x.k} ${x.v}`).toBe(true);
        else if (x.kind === 'choice') expect(new Set(x.opts).size).toBe(x.opts.length);
      }
      expect([t.text(p), ...t.tipps(p), ...t.loesung(p)].join()).not.toMatch(/undefined|NaN|Infinity/);
    }
  });
});
