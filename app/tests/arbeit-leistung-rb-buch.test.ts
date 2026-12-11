// Physik: Beispiele und Aufgaben aus Rechenbuch Metall S. 84–94 und 263 (Arbeit, Energie, Leistung, Wirkungsgrad,
// einfache Maschinen, Rollen und Flaschenzüge) nachrechnen. Abgleich P28, 11.12.2026.
// Die Aufgaben liefern beim ersten Aufruf die Buchwerte (erst). «Buch» = Resultat steht so im Buch,
// «gerechnet» = Buch nennt nur die Angaben, Resultat aus den Buchwerten gerechnet (unabhängig mit Python nachgerechnet).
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
const ask = (id: string, i: number) => {
  const a = t(id);
  return a.asks(probeWerte(a))[i] as { v?: number; a?: number; opts?: string[] };
};
const wert = (id: string, i: number) => ask(id, i).v as number;
const wahl = (id: string, i: number) => {
  const q = ask(id, i);
  return q.opts![q.a!];
};

describe('Rechenbuch S. 84–86: Arbeit und Energie', () => {
  it('abx1 S. 84 Beispiel Gussstück 2000 N, 1,5 m (Buch): W = 3000 N·m', () => expect(wert('abx1', 0)).toBeCloseTo(3000, 8));
  it('abx2 S. 84 Beispiel Maschinentisch 300 kg, 1,50 m, μ = 0,08 (Buch): F_N = 2943 N, W = 353,2 N·m', () => {
    expect(wert('abx2', 0)).toBeCloseTo(2943, 6);
    expect(wert('abx2', 1)).toBeCloseTo(353.2, 1);
  });
  it('abx3 S. 84 Beispiel Feder R = 9,25 N/mm, s = 25 mm (Buch): W = 2890,6 N·mm ≈ 2,9 N·m', () => expect(wert('abx3', 0)).toBeCloseTo(2.8906, 4));
  it('abx4 S. 85 Beispiel Standuhr 45 N, 1,60 m (Buch): W_p = 72 N·m', () => expect(wert('abx4', 0)).toBeCloseTo(72, 8));
  it('abx5 S. 85 Beispiel Riemenfallhammer 250 kg, 6 m/s, 5 mm (Buch): W_k = 4500 N·m, F = 900 kN', () => {
    expect(wert('abx5', 0)).toBeCloseTo(4500, 8);
    expect(wert('abx5', 1)).toBeCloseTo(900, 8);
  });
  it('ab1 S. 85 Nr. 1 Aufzug 11 200 N, 12,5 m (gerechnet): W = 140 kN·m', () => expect(wert('ab1', 0)).toBeCloseTo(140, 8));
  it('ab2 S. 85 Nr. 2 Betonpumpe 5 m³, 2,45 kg/dm³, 11,5 m (gerechnet): m = 12 250 kg, W = 1382 kN·m', () => {
    expect(wert('ab2', 0)).toBeCloseTo(12250, 6);
    expect(wert('ab2', 1)).toBeCloseTo(1381.98, 1);
  });
  it('ab3 S. 86 Nr. 3 Werkstück ⌀435 × 1500, 7,25 kg/dm³, 0,8 m (gerechnet): W = 12,68 kN·m', () => expect(wert('ab3', 2)).toBeCloseTo(12.684, 2));
  it('ab4 S. 86 Nr. 4 Vorschubeinheit 3250 N, 430 mm, μ = 0,08 (gerechnet): F_R = 260 N, W = 111,8 N·m', () => {
    expect(wert('ab4', 0)).toBeCloseTo(260, 8);
    expect(wert('ab4', 1)).toBeCloseTo(111.8, 6);
  });
  it('ab5 S. 86 Nr. 5 Druckfeder 24,5 N/mm, 23 mm (gerechnet): F = 563,5 N, W = 6,48 N·m', () => {
    expect(wert('ab5', 0)).toBeCloseTo(563.5, 8);
    expect(wert('ab5', 1)).toBeCloseTo(6.48, 2);
  });
  it('ab6 S. 86 Nr. 6 Drehversuch 650 N, 425 mm, ⌀85, f = 0,5 (gerechnet): W = 40,98 W·h', () => expect(wert('ab6', 2)).toBeCloseTo(40.98, 2));
  it('ab7 S. 86 Nr. 7 Pumpspeicherwerk 320 × 85 × 16,5 m, 283 m (gerechnet): 346 103 kW·h', () => expect(wert('ab7', 1)).toBeCloseTo(346103.3, 0));
  it('ab8 S. 86 Nr. 8 Schleifscheibe 12 g, 80 m/s, 1,5 mm (gerechnet): W_k = 38,4 N·m, F = 25 600 N', () => {
    expect(wert('ab8', 0)).toBeCloseTo(38.4, 8);
    expect(wert('ab8', 1)).toBeCloseTo(25600, 6);
  });
  it('ab9 S. 86 Nr. 9 Pkw 1200 kg, 60 und 120 km/h (gerechnet): 166,7 und 666,7 kN·m', () => {
    expect(wert('ab9', 0)).toBeCloseTo(166.67, 2);
    expect(wert('ab9', 1)).toBeCloseTo(666.67, 2);
  });
  it('ab10 S. 86 Nr. 10 Pendelschlagwerk 21,735 kg, 1407 mm, 220 mm (gerechnet): 300 N·m, 5,25 m/s, 253,1 N·m', () => {
    expect(wert('ab10', 0)).toBeCloseTo(300, 1);
    expect(wert('ab10', 1)).toBeCloseTo(5.254, 3);
    expect(wert('ab10', 2)).toBeCloseTo(253.09, 2);
  });
});

describe('Rechenbuch S. 87–90: Leistung und Wirkungsgrad', () => {
  it('p27 S. 87 Beispiel Prüfstand 5300/min, 117 N·m (Buch): 64 936,7 W = 64,9 kW', () => {
    expect(wert('p27', 0)).toBeCloseTo(64936.7, 1);
    expect(wert('p27', 1)).toBeCloseTo(64.93, 2);
  });
  it('p28 S. 88 Beispiel Hydraulikanlage 0,8 / 0,7 / 0,9, 3 kW (Buch): 3,33 / 4,761 / 5,95 kW', () => {
    expect(wert('p28', 0)).toBeCloseTo(3.333, 3);
    expect(wert('p28', 1)).toBeCloseTo(4.762, 3);
    expect(wert('p28', 2)).toBeCloseTo(5.952, 3);
    expect(wert('p28', 3)).toBeCloseTo(0.504, 10);
  });
  it('p29 S. 89 Nr. 1 und 2 (gerechnet): Kran 0,5 kW, Hebebühne 3763,6 W', () => {
    expect(wert('p29', 0)).toBeCloseTo(0.5, 10);
    expect(wert('p29', 1)).toBeCloseTo(3763.64, 2);
  });
  it('p30 S. 89 Nr. 3 Hubstapler 6550 N, 1,65 m, 2,5 s (gerechnet): P = 4323 W', () => expect(wert('p30', 1)).toBeCloseTo(4323, 6));
  it('p31 S. 89 Nr. 4 Riementrieb 7,4 kW, 1450/min, ⌀355 (gerechnet): F = 274,6 N', () => expect(wert('p31', 1)).toBeCloseTo(274.56, 2));
  it('p32 S. 89 Nr. 5 Hydraulikmotor 720/min, 67,5 N·m (gerechnet): P = 5,09 kW', () => expect(wert('p32', 0)).toBeCloseTo(5.0890, 4));
  it('p33 S. 89 Nr. 6 Pumpspeicherwerk 34 MW, 283 m (gerechnet): 12 247 kg/s = 12,25 m³/s', () => {
    expect(wert('p33', 0)).toBeCloseTo(12246.8, 1);
    expect(wert('p33', 1)).toBeCloseTo(12.247, 3);
  });
  it('p34 S. 89 Nr. 7 Aufzug 50 kN − 38 kN, 2,3 m/s, ⌀450 (gerechnet, Annahme Differenz): 27,6 kW, 2700 N·m', () => {
    expect(wert('p34', 0)).toBeCloseTo(27.6, 8);
    expect(wert('p34', 1)).toBeCloseTo(2700, 6);
  });
  it('p35 S. 89 Nr. 8 und 9 (gerechnet): η = 22 : 24,3 = 0,905; 0,85 · 0,83 · 0,78 = 0,550', () => {
    expect(wert('p35', 0)).toBeCloseTo(0.9053, 4);
    expect(wert('p35', 1)).toBeCloseTo(0.5503, 4);
  });
  it('p36 S. 89 Nr. 10 Dieselmotor 160 kW, 20,18 l in 0,5 h (gerechnet): P_1 = 414,8 kW, η = 0,386', () => {
    expect(wert('p36', 1)).toBeCloseTo(414.81, 2);
    expect(wert('p36', 2)).toBeCloseTo(0.3857, 4);
  });
  it('p37 S. 90 Nr. 11 Kaltkreissäge 18/min, ⌀630, 4,3 kW, η = 0,65 (gerechnet): 2,795 kW, 1482,8 N·m, 4707 N', () => {
    expect(wert('p37', 0)).toBeCloseTo(2.795, 8);
    expect(wert('p37', 1)).toBeCloseTo(1482.79, 2);
    expect(wert('p37', 2)).toBeCloseTo(4707.28, 1);
  });
  it('p38 S. 90 Nr. 12 Strangpresse 120 kN, 12,5 m/min, 84 % (gerechnet): 25 kW, 29,76 kW', () => {
    expect(wert('p38', 0)).toBeCloseTo(25, 8);
    expect(wert('p38', 1)).toBeCloseTo(29.762, 3);
  });
  it('p39 S. 90 Nr. 13 Seilwinde 5 t, 1,5 m/min, 0,8 · 0,86 (gerechnet): 1226,25 W, 1782,3 W', () => {
    expect(wert('p39', 0)).toBeCloseTo(1226.25, 6);
    expect(wert('p39', 1)).toBeCloseTo(1782.34, 2);
  });
  it('p40 S. 90 Nr. 14 Wasserturbine 144 m³/min, 37 m, 0,85 (gerechnet): P_2 = 740,5 kW', () => expect(wert('p40', 1)).toBeCloseTo(740.459, 3));
  it('p41 S. 90 Nr. 15 Kreiselpumpe 66 l/s, 51 m, 0,75, 0,85 (gerechnet): 33,02 / 44,03 / 51,80 kW, η = 0,6375', () => {
    expect(wert('p41', 0)).toBeCloseTo(33.0205, 4);
    expect(wert('p41', 1)).toBeCloseTo(44.0273, 4);
    expect(wert('p41', 2)).toBeCloseTo(51.7968, 4);
    expect(wert('p41', 3)).toBeCloseTo(0.6375, 10);
  });
  it('p42 S. 90 Nr. 16 Windturbine ⌀116 m, 14,8/min, 5 MW, i = 10 (gerechnet): 323,6 km/h, 3226 kN·m, 148/min', () => {
    expect(wert('p42', 0)).toBeCloseTo(323.61, 2);
    expect(wert('p42', 1)).toBeCloseTo(3226.11, 1);
    expect(wert('p42', 2)).toBeCloseTo(148, 8);
  });
  it('p43 S. 90 Nr. 17 Pkw-Diesel (gerechnet): 238,75 N·m, 72,57 kW, 11 848 N', () => {
    expect(wert('p43', 0)).toBeCloseTo(238.75, 8);
    expect(wert('p43', 1)).toBeCloseTo(72.565, 3);
    expect(wert('p43', 2)).toBeCloseTo(11847.6, 0);
  });
});

describe('Rechenbuch S. 91–94, 263: einfache Maschinen, Rollen und Flaschenzüge', () => {
  it('m36 S. 91 Beispiel Ölfass 1000 N, 1,40 m, 2,80 m (Buch): F = 500 N, W_1 = W_2 = 1400 N·m', () => {
    expect(wert('m36', 0)).toBeCloseTo(500, 8);
    expect(wert('m36', 1)).toBeCloseTo(1400, 8);
    expect(wert('m36', 2)).toBeCloseTo(1400, 8);
  });
  it('m37 S. 91 Beispiel Stellkeil 1800 N, 20 mm, 120 mm (Buch): F = 300 N', () => expect(wert('m37', 0)).toBeCloseTo(300, 8));
  it('m43 S. 91 Bild 1 Kraft-Weg-Diagramm 500 N · 2,8 m = 1000 N · 1,4 m (Buch): 1400 N·m', () => {
    expect(wert('m43', 0)).toBeCloseTo(1400, 8);
    expect(wert('m43', 1)).toBeCloseTo(1.4, 8);
  });
  it('m13 S. 92 Nr. 1 Schrägaufzug 600 N, 7,5 m, 4 m (gerechnet): F = 320 N', () => expect(wert('m13', 0)).toBeCloseTo(320, 8));
  it('m14 S. 92 Nr. 2 Rampe 3,6 kN, 8 m, 2,8 m, 1000 N (gerechnet): 1260 N, 10,08 m', () => {
    expect(wert('m14', 0)).toBeCloseTo(1260, 8);
    expect(wert('m14', 1)).toBeCloseTo(10.08, 8);
  });
  it('m15 S. 92 Nr. 3 Schrägaufzug 45 kN, 300 m, 1000 N (gerechnet): h = 6,67 m', () => expect(wert('m15', 0)).toBeCloseTo(6.667, 3));
  it('m25 S. 93 Beispiel Spindelpresse 120 N, ⌀1200, P = 6 mm (Buch): F_2 = 75 398 N', () => expect(wert('m25', 0)).toBeCloseTo(75398, 0));
  it('m33 S. 94 Nr. 1 3 feste + 3 lose Rollen, 300 N, 12 m (gerechnet): F_G = 1800 N, s = 72 m', () => {
    expect(wert('m33', 0)).toBe(1800);
    expect(wert('m33', 1)).toBe(72);
  });
  it('m34 S. 94 Nr. 2 Flaschenzug 1880 N + 120 N, n = 5, 2500 mm (gerechnet): F = 400 N, s = 12,5 m', () => {
    expect(wert('m34', 0)).toBeCloseTo(400, 8);
    expect(wert('m34', 1)).toBeCloseTo(12.5, 8);
  });
  it('m35 S. 94 Nr. 3 lose Rolle 450 N, 8 m, Unterflasche 50 N (gerechnet): 850 N, 4 m, 3400 N·m, 3600 N·m', () => {
    expect(wert('m35', 0)).toBe(850);
    expect(wert('m35', 1)).toBe(4);
    expect(wert('m35', 2)).toBe(3400);
    expect(wert('m35', 3)).toBe(3600);
  });
  it('m38 S. 263 Nr. 1 Verladerampe 1000 N, 30° (gerechnet): F_N = 866 N, F_H = F = 500 N, flacher → kleiner', () => {
    expect(wert('m38', 0)).toBeCloseTo(866.03, 2);
    expect(wert('m38', 1)).toBeCloseTo(500, 8);
    expect(wert('m38', 2)).toBeCloseTo(500, 8);
    expect(wahl('m38', 3)).toBe('kleiner');
  });
  it('m39 S. 263 Nr. 2 Bandförderer F_H = 573,58 N (Buch-Tabelle): α = 35°, F_N = 819,15 N; 2 Pakete bei 40° > 1,2 kN', () => {
    expect(wert('m39', 0)).toBe(35);
    expect(wert('m39', 1)).toBeCloseTo(819.15, 2);
    expect(wahl('m39', 2)).toMatch(/^nein/);
  });
  it('m40 S. 263 Nr. 3 Rampe 180 kg, 20°, 500 N (gerechnet): F = 603,9 N, α_max = 16,45°', () => {
    expect(wert('m40', 0)).toBeCloseTo(603.94, 2);
    expect(wert('m40', 1)).toBeCloseTo(16.449, 3);
  });
  it('m41 S. 263 Nr. 4 Lastenaufzug 50 + 250 kg, 70°, 3000 N (gerechnet): 2943 N, 2765,5 N, 1006,6 N, reicht', () => {
    expect(wert('m41', 0)).toBeCloseTo(2943, 8);
    expect(wert('m41', 1)).toBeCloseTo(2765.52, 2);
    expect(wert('m41', 2)).toBeCloseTo(1006.57, 2);
    expect(wahl('m41', 3)).toBe('reicht');
  });
});

describe('Zufallswerte: neue Aufgaben P28', () => {
  const IDS = ['m33', 'm34', 'm35', 'm36', 'm37', 'm38', 'm39', 'm40', 'm41', 'm42', 'm43', 'p27', 'p28', 'p29', 'p30', 'p31', 'p32', 'p33', 'p34', 'p35', 'p36', 'p37', 'p38', 'p39', 'p40', 'p41', 'p42', 'p43', 'p44', 'p45', 'p46'];
  it('alle Resultate endlich und positiv, kein Fehlerwert gleich der Lösung', () => {
    for (const id of IDS) {
      const a = t(id);
      for (let r = 0; r < 200; r++) {
        const p = a.gen();
        const asks = a.asks(p);
        for (const q of asks) if ('v' in q) expect(Number.isFinite(q.v) && q.v > 0, id).toBe(true);
        for (const fe of a.fehler?.(p) ?? []) {
          const q = asks[fe.ask] as { v?: number };
          if (q.v !== undefined) expect(Math.abs(fe.v - q.v) / q.v > 0.015, `${id} Fehlerwert ${fe.msg}`).toBe(true);
        }
      }
    }
  });
  it('Leistung: P_1 grösser als P_2 (Wirkungsgrad kleiner als 1)', () => {
    for (let r = 0; r < 200; r++) {
      const a = t('p41'), v = a.asks(a.gen()) as { v: number }[];
      expect(v[2].v).toBeGreaterThan(v[1].v);
      expect(v[1].v).toBeGreaterThan(v[0].v);
      expect(v[3].v).toBeLessThan(1);
    }
  });
});
