// Physik: Beispiele und Aufgaben aus Rechenbuch Metall S. 65–83, 261–262, 277 und den QN «Bewegungen»,
// «Geradlinige, gleichförmige Bewegung», «Kräfte, Drehmoment und Hebelgesetz» nachrechnen (Abgleich P27, 11.12.2026).
// Die Aufgaben liefern beim ersten Aufruf die Buchwerte (erst). «Buch» = Resultat steht so im Buch bzw. in der QN-Lösung,
// «gerechnet» = Buch nennt nur die Angaben, Resultat aus den Buchwerten gerechnet.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';
import { spalte } from '../src/faecher/physik/bewegungen/rb';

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

describe('Rechenbuch S. 65–71 und QN: Bewegungen', () => {
  it('v44 S. 65 Kilometerstand 5621,1 → 5645,4 km in 26 min (Buch): 15,58 m/s ≈ 56 km/h', () => {
    expect(wert('v44', 0)).toBeCloseTo(24.3, 6);
    expect(wert('v44', 1)).toBeCloseTo(15.58, 2);
    expect(wert('v44', 2)).toBeCloseTo(56.08, 2);
  });
  it('v45 QN Bewegungen Nr. 1: 3250 mm mit 0,02 m/s → 162,5 s', () => expect(wert('v45', 0)).toBeCloseTo(162.5, 6));
  it('v46 QN Geradlinig Nr. 5: 0,038 m/s · 2,5 s = 95 mm', () => expect(wert('v46', 0)).toBeCloseTo(95, 6));
  it('v47 QN Geradlinig Nr. 4: h = 51,5 m, 15°, 10,4 min → s = 199 m, v = 19,13 m/min', () => {
    expect(wert('v47', 0)).toBeCloseTo(198.98, 2);
    expect(wert('v47', 1)).toBeCloseTo(19.13, 2);
  });
  it('v48 QN Bewegungen Nr. 3: R 180, 50°, 3 s → b = 157,1 mm, v = 3,14 m/min', () => {
    expect(wert('v48', 0)).toBeCloseTo(157.08, 2);
    expect(wert('v48', 1)).toBeCloseTo(3.1416, 4);
  });
  it('v49 S. 71 Nr. 7 Bohreinheit 180 mm, 0,2 m/s, 2,2 m/s² (gerechnet): t_a = 0,0909 s, s_a = 9,09 mm, t = 0,991 s', () => {
    expect(wert('v49', 0)).toBeCloseTo(0.09091, 5);
    expect(wert('v49', 1)).toBeCloseTo(9.091, 3);
    expect(wert('v49', 2)).toBeCloseTo(0.9909, 4);
  });
  it('v50 S. 71 Nr. 6 Langhobelmaschine 1600 mm, 30 m/min, 125/100 mm (gerechnet): a = 1 m/s², t = 4,1 s', () => {
    expect(wert('v50', 0)).toBeCloseTo(1, 10);
    expect(wert('v50', 1)).toBeCloseTo(0.5, 10);
    expect(wert('v50', 2)).toBeCloseTo(4.1, 10);
  });
  it('v51 S. 71 Nr. 1 Tabelle, alle vier Spalten (gerechnet)', () => {
    const w = (p: Parameters<typeof spalte>[0]) => spalte(p).map((x) => x[2]);
    const [a1, s1] = w({ typ: 'a', v: 54, t: 18 });
    expect(a1).toBeCloseTo(3, 10);
    expect(s1).toBeCloseTo(486, 10);
    const [v2, t2] = w({ typ: 'b', s: 120, a: 5 });
    expect(v2).toBeCloseTo(34.641, 3);
    expect(t2).toBeCloseTo(6.928, 3);
    const [t3, s3] = w({ typ: 'c', vmin: 36, a: 1.5 });
    expect(t3).toBeCloseTo(0.4, 10);
    expect(s3).toBeCloseTo(120, 8);
    const [v4, a4] = w({ typ: 'd', smm: 18, t: 0.5 });
    expect(v4).toBeCloseTo(0.072, 10);
    expect(a4).toBeCloseTo(0.144, 10);
    expect(wert('v51', 0)).toBeCloseTo(3, 10);
  });
  it('v52 S. 261 Nr. 1 Drehscheibe ø2000, n = 1 1/s (gerechnet): v = 6,28 m/s, 5 Umdrehungen = 31,4 m', () => {
    expect(wert('v52', 0)).toBeCloseTo(6.2832, 4);
    expect(wert('v52', 3)).toBeCloseTo(31.416, 3);
  });
  it('v53 S. 261 Nr. 3 Förderband 0,2 m/s, R100 und R50 (gerechnet): n = 19,1 und 38,2 1/min, s = √(2210² + 550² − 50²) = 2277 mm', () => {
    expect(wert('v53', 0)).toBeCloseTo(19.099, 3);
    expect(wert('v53', 1)).toBeCloseTo(38.197, 3);
    expect(wert('v53', 2)).toBeCloseTo(Math.sqrt(2210 ** 2 + 550 ** 2 - 50 ** 2) / 200, 2);
  });
  it('b30 S. 71 Nr. 2 Rennwagen 0 → 100 km/h in 2,4 s (gerechnet): a = 11,57 m/s², s = 33,3 m, v(1 s) = 41,7 km/h', () => {
    expect(wert('b30', 0)).toBeCloseTo(11.574, 3);
    expect(wert('b30', 1)).toBeCloseTo(33.333, 3);
    expect(wert('b30', 2)).toBeCloseTo(41.667, 3);
  });
});

describe('Rechenbuch S. 72–75, 277 und QN: Kräfte', () => {
  it('a28 S. 277 Nr. 1 F_c = 1600 N, F_f = 550 N (gerechnet): F_r = 1692 N, α = 71,0°', () => {
    expect(wert('a28', 0)).toBeCloseTo(1691.9, 1);
    expect(wert('a28', 1)).toBeCloseTo(71.03, 2);
  });
  it('a29 QN Nr. 6 Traktoren 35 kN und 25 kN, 1 cm ≙ 10 kN: l = 3,5 und 2,5 cm, F_r ≈ 56 kN (QN gemessen 5,6 cm)', () => {
    expect(wert('a29', 0)).toBeCloseTo(3.5, 10);
    expect(wert('a29', 1)).toBeCloseTo(2.5, 10);
    expect(Math.abs(wert('a29', 2) - 56)).toBeLessThan(1);
  });
  it('z25 S. 73/74 Kranausleger 1200 N, 400/700 mm, M_k = 60 N/mm (Buch): l = 20 mm, α = 29,7°, F_z ≈ 2420 N, F_d = 2100 N', () => {
    expect(wert('z25', 0)).toBeCloseTo(20, 10);
    expect(wert('z25', 1)).toBeCloseTo(29.74, 2);
    // Buch: zeichnerisch 2418 N, rechnerisch mit α = 29,7° 2422 N
    expect(wert('z25', 2)).toBeGreaterThan(2417);
    expect(wert('z25', 2)).toBeLessThan(2423);
    expect(wert('z25', 3)).toBeCloseTo(2100, 6);
  });
  it('z26 S. 277 Nr. 2 Tragkette 2,5 t, 60° (gerechnet): F_S = 24,5 kN, F = 14,16 kN', () => {
    expect(wert('z26', 0)).toBeCloseTo(24.525, 6);
    expect(wert('z26', 1)).toBeCloseTo(14.16, 2);
  });
  it('z27 QN Nr. 7 Tragseil 120°: F_1 = F_r : (2 · cos 60°) = F_r', () => expect(wert('z27', 1)).toBeCloseTo(18, 10));
});

describe('Rechenbuch S. 76, 262: Drehmoment, Hebelgesetz', () => {
  it('d21 S. 76 Nr. 1 Kettentrieb M = 144 N·m, ø120 (gerechnet): F = 2400 N', () => expect(wert('d21', 0)).toBeCloseTo(2400, 8));
  it('d22 S. 262 Nr. 4 Zange 18 N, 12 cm, 5 cm (gerechnet): F_2 = 43,2 N', () => {
    expect(wert('d22', 0)).toBeCloseTo(2.16, 10);
    expect(wert('d22', 1)).toBeCloseTo(43.2, 10);
  });
  it('d23 S. 262 Nr. 5 Nussknacker 22 N, 10 cm, 4 cm (gerechnet): F_2 = 55 N', () => expect(wert('d23', 1)).toBeCloseTo(55, 10));
  it('d24 S. 262 Nr. 2 Versuchsreihe 15 N, 50 cm, ?, 40 cm (gerechnet): F_2 = 18,75 N', () => expect(wert('d24', 0)).toBeCloseTo(18.75, 10));
  it('d25 S. 76 Beispiel Winkelhebel 250 N, 200 mm, 250 mm (Buch): M = 50 N·m, F_2 = 200 N', () => {
    expect(wert('d25', 0)).toBeCloseTo(50, 10);
    expect(wert('d25', 2)).toBeCloseTo(200, 10);
  });
});

describe('Rechenbuch S. 78, 80, 82, 277: Lagerkräfte, Umfangskraft, Reibung', () => {
  it('l36 S. 78 Beispiel Getriebewelle 2 kN / 3,1 kN, 210 / 380 / 560 mm (Buch): F_B = 2,854 kN, F_A = 2,25 kN', () => {
    expect(wert('l36', 1)).toBeCloseTo(2.854, 3);
    expect(wert('l36', 2)).toBeCloseTo(2.246, 3);
  });
  it('l35 S. 277 Nr. 4 Gabelstapler 1,7 t, 2100 / 1200 mm (gerechnet; Radstand 3500 mm aus Buchbild 4): F′ = 29,2 kN', () => {
    expect(wert('l35', 0)).toBeCloseTo(29.185, 3);
    expect(wert('l35', 1)).toBeCloseTo(33.018, 3);
    expect(wert('l35', 2)).toBeCloseTo(3.279, 3);
  });
  it('u6 S. 80 Beispiel M_1 = 135 N·m, m = 3, z_1 = 17, z_2 = 58 (Buch): F_u = 5294 N, M_2 = 460,6 N·m', () => {
    expect(wert('u6', 0)).toBeCloseTo(5294.1, 1);
    expect(wert('u6', 1)).toBeCloseTo(460.59, 2);
  });
  it('u7 S. 80 Nr. 1 Zahnriementrieb z_1 = 15, z_2 = 35, M_1 = 240 N·m (gerechnet): i = 2,33, M_2 = 560 N·m', () => {
    expect(wert('u7', 0)).toBeCloseTo(2.3333, 4);
    expect(wert('u7', 1)).toBeCloseTo(560, 8);
  });
  it('u8 S. 80 Nr. 2 Schnecke z_1 = 1, z_2 = 32, n_1 = 1440, M_2 = 80 N·m (gerechnet): n_2 = 45 1/min, M_1 = 2,5 N·m', () => {
    expect(wert('u8', 0)).toBeCloseTo(45, 10);
    expect(wert('u8', 1)).toBeCloseTo(2.5, 10);
  });
  it('u24 S. 277 Nr. 5 Seilwinde 120 kg, 12 m/min, ø315, 12/40 Zähne, Kurbel 250 (gerechnet): n_K = 40,4 1/min, M_T = 185,4 N·m, F = 222,5 N', () => {
    expect(wert('u24', 0)).toBeCloseTo(40.42, 2);
    expect(wert('u24', 1)).toBeCloseTo(185.41, 2);
    expect(wert('u24', 2)).toBeCloseTo(222.49, 2);
  });
  it('r9 S. 82 1. Beispiel umgekehrt: M = 257 N·m, μ = 0,67, ø160, 2 Reibflächen → F_N ≈ 2,4 kN (Buch: F_N = 2,4 kN gibt 257 N·m)', () => {
    expect(wert('r9', 0)).toBeCloseTo(2397.4, 1);
  });
});

describe('Prüfer P27 (11.12.): Texte und Auswahl mit Zufallswerten', () => {
  const ids = ['v44', 'v45', 'v46', 'v47', 'v48', 'v49', 'v50', 'v51', 'v52', 'v53', 'b29', 'b30', 'b31', 'a28', 'a29', 'a30', 'z25', 'z26', 'z27', 'd21', 'd22', 'd23', 'd24', 'd25', 'd26', 'l35', 'l36', 'u24', 'u25', 'r8', 'r9'];
  it('kein Dezimalpunkt (27.5°, 3.5 cm) in Text, Tipps, Lösung und Antworten', () => {
    for (const id of ids) {
      const a = t(id);
      for (let n = 0; n < 300; n++) {
        const p = a.gen();
        const asks = a.asks(p) as { kind?: string; opts?: string[] }[];
        const worte = [a.text(p), ...(a.tipps?.(p) ?? []), ...(a.loesung?.(p) ?? []), ...asks.flatMap((q) => q.opts ?? [])].join(' ');
        expect(worte, id).not.toMatch(/\d\.\d/);
      }
    }
  });
  it('z27: kein falscher Ansatz gibt den richtigen Wert (darum kein 90°)', () => {
    const a = t('z27');
    for (let n = 0; n < 300; n++) {
      const p = a.gen() as { a: number; Fr: number };
      const h = (p.a / 2) * (Math.PI / 180), ok = p.Fr / (2 * Math.cos(h));
      const falsch = [p.Fr / (2 * Math.sin(h)), p.Fr / (2 * Math.cos(2 * h)), (p.Fr * Math.cos(h)) / 2, (2 * Math.cos(h)) / p.Fr];
      for (const x of falsch) expect(Math.abs(x - ok) / ok).toBeGreaterThan(0.05);
    }
  });
});
