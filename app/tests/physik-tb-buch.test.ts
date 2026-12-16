// Physik: Beispiele aus Tabellenbuch Metall S. 30–38 nachrechnen.
// Die Aufgaben liefern beim ersten Aufruf die Buchwerte (erst). Hier wird geprüft, dass dann das Buchresultat herauskommt.
// «Buch» = Resultat steht so im Tabellenbuch. «gerechnet» = Buch nennt nur die Angaben, Resultat aus den Buchwerten gerechnet.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

const physik = FAECHER.find((f) => f.id === 'physik')!;
const t = (id: string): Task => {
  for (const k of physik.kapitel) {
    const a = k.aufgaben.find((x) => x.id === id);
    if (a) return a;
  }
  throw new Error('Aufgabe fehlt: ' + id);
};
/** Wert der Teilfrage i mit den Buchwerten. */
const wert = (id: string, i: number) => {
  const a = t(id);
  return (a.asks(probeWerte(a))[i] as { v: number }).v;
};

describe('Tabellenbuch S. 30–31: Bewegungen, Geschwindigkeiten an Maschinen', () => {
  it('v34 Bremsweg 80 km/h, a = 7 m/s² (gerechnet): 22,22 m/s, 3,17 s, 35,27 m', () => {
    expect(wert('v34', 0)).toBeCloseTo(22.222, 3);
    expect(wert('v34', 1)).toBeCloseTo(3.175, 3);
    expect(wert('v34', 2)).toBeCloseTo(35.27, 2);
  });
  it('v35 freier Fall s = 3 m (gerechnet): v = 7,67 m/s', () => expect(wert('v35', 0)).toBeCloseTo(7.672, 3));
  it('v39 Riemenscheibe d = 250, n = 1400 (gerechnet): v = 18,33 m/s, ω = 146,6 1/s', () => {
    expect(wert('v39', 0)).toBeCloseTo(18.326, 3);
    expect(wert('v39', 1)).toBeCloseTo(146.61, 2);
  });
  it('v40 Gewindespindel P = 5 mm, n = 112/min (gerechnet): v_f = 560 mm/min', () => expect(wert('v40', 0)).toBe(560));
  it('v42 Bügelsäge s = 280 mm, n = 45/min (gerechnet): v_m = 25,2 m/min', () => expect(wert('v42', 0)).toBeCloseTo(25.2, 10));
  it('v36 Rechenbuch S. 71 Nr. 5, Werkzeugschlitten v_f = 16 m/min, a = 2 m/s² (gerechnet): t = 0,1333 s, s = 17,78 mm', () => {
    expect(wert('v36', 0)).toBeCloseTo(0.13333, 5);
    expect(wert('v36', 1)).toBeCloseTo(17.778, 3);
  });
});

describe('Tabellenbuch S. 32–34: Kräfte', () => {
  it('z24 Schiefe Ebene F_G = 200 N, α = 35° (Buch): F_N = 163,8 N, F_H = 114,7 N', () => {
    expect(wert('z24', 0)).toBeCloseTo(163.8, 1);
    expect(wert('z24', 1)).toBeCloseTo(114.7, 1);
  });
  it('a27 Spannseile 120 N und 170 N, M_k = 10 N/mm, 50° und 12°, l_r = 25 mm, α_r = 13° (Buch): F_r = 250 N', () => {
    expect(wert('a27', 0)).toBe(12);
    expect(wert('a27', 1)).toBe(17);
    expect(wert('a27', 2)).toBe(250);
    expect(Math.round(wert('a27', 3))).toBe(13);
  });
  it('l34 Laufkran F_1 = 40 kN, F_2 = 15 kN, l_1 = 6 m, l_2 = 8 m, l = 12 m (gerechnet): F_A = 30 kN', () => {
    expect(wert('l34', 0)).toBeCloseTo(30, 10);
    expect(wert('l34', 1)).toBeCloseTo(25, 10);
  });
  it('b24 Fliehkraftbremse m = 160 g, v = 80 m/s, d = 400 mm (gerechnet): ω = 400 1/s, F_z = 5120 N', () => {
    expect(wert('b24', 0)).toBeCloseTo(400, 10);
    expect(wert('b24', 1)).toBeCloseTo(5120, 8);
  });
  it('af1 Druckfeder R = 8 N/mm, s = 12 mm (gerechnet): F = 96 N', () => expect(wert('af1', 0)).toBe(96));
});

describe('Tabellenbuch S. 35: Drehmoment', () => {
  it('d19 Winkelhebel F_1 = 30 N, l_1 = 0,15 m, l_2 = 0,45 m (gerechnet): F_2 = 10 N', () => expect(wert('d19', 1)).toBeCloseTo(10, 10));
  it('u23 Getriebe i = 12, M_1 = 60 N·m (Buch): M_2 = 720 N·m', () => expect(wert('u23', 0)).toBe(720));
});

describe('Tabellenbuch S. 37: Leistung, Wirkungsgrad', () => {
  it('p18 Riementrieb F = 1,2 kN, d = 200 mm, n = 2800/min (gerechnet): P = 35,19 kW', () => expect(wert('p18', 1)).toBeCloseTo(35.19, 2));
  it('p23 Antrieb P_1 = 4 kW, P_2 = 3 kW, η_1 = 85 % (gerechnet): η = 0,75, η_2 = 0,882', () => {
    expect(wert('p23', 0)).toBeCloseTo(0.75, 10);
    expect(wert('p23', 1)).toBeCloseTo(0.882, 3);
  });
  it('p25 Kran m = 1,2 t, s = 2,5 m, t = 4,5 s (Buch F_G = 11 772 N): P = 6540 W', () => {
    expect(wert('p25', 0)).toBeCloseTo(11772, 6);
    expect(wert('p25', 2)).toBeCloseTo(6540, 6);
  });
  it('p26 Gabelstapler F = 15 kN, v = 25 m/min (gerechnet): P = 6,25 kW', () => expect(wert('p26', 0)).toBeCloseTo(6.25, 10));
});

describe('Tabellenbuch S. 38: Reibung', () => {
  it('rt1 Gleitlager F_N = 100 N, μ = 0,03 (Buch): F_R = 3 N', () => expect(wert('rt1', 0)).toBeCloseTo(3, 10));
  it('rt2 Stahlwelle in Cu-Sn-Gleitlager μ = 0,05, F_N = 6 kN, d = 160 mm (gerechnet): M_R = 24 N·m', () => {
    expect(wert('rt2', 0)).toBeCloseTo(300, 10);
    expect(wert('rt2', 1)).toBeCloseTo(24, 10);
  });
  it('rt3 Kranrad F_N = 45 kN, d = 320 mm, f = 0,5 mm (gerechnet): F_R = 140,6 N', () => expect(wert('rt3', 0)).toBeCloseTo(140.625, 6));
});
