// Paket «Welle für Motor und Achse»: Rechenwege an den Blättern des Normen-Auszugs 2022 (S. 529, 562) und am Tabellenbuch prüfen.
import { describe, expect, it } from 'vitest';
import * as B from '../src/faecher/zeichnung/musterzeichnungen/welle-bilder';
import { FREI, NUTD, REIHEN, RINGE, WELLE_TASKS, lauf } from '../src/faecher/zeichnung/musterzeichnungen/welle';
import { feder } from '../src/faecher/maschinen/welle-nabe/rechnen';

describe('Buchwerte', () => {
  it('Kegel S. 529: ⌀50, 82 mm, 1:10 → ⌀41,8 und 2°51′45″', () => {
    expect(B.kegelKlein(50, 151.5 - 69.5)).toBe(41.8);
    const a = B.halberWinkel();
    expect(Math.floor(a)).toBe(2);
    expect(Math.round((a - 2) * 3600)).toBe(51 * 60 + 45);
  });
  it('Einstich Y S. 529: R5, 0,25 tief → 3,1 breit', () => expect(B.einstichBreite(5, 0.25)).toBeCloseTo(3.1, 1));
  it('Zentrierung S. 529: ⌀28,4 auf ⌀21 bei 60°', () => expect(B.kegelTiefe(28.4, 21)).toBeCloseTo(6.41, 2));
  it('Kalanderachse S. 562: 24,5 + 29,5 + 15 = 69', () => {
    const m = B.achsMasse({ l: 24.5, s: 15.5, h: 10, b: 4, r: 15, dz: 15, D: 28, sw: 24, dh: 20, db: 25.4 });
    expect(m).toEqual({ gesamt: 69, mitte: 29.5, rechts: 29 });
  });
  it('Ringnut S. 529: Lager 18 + Ring 2 = 20', () => expect(18 + 2).toBe(20));
});

describe('eigene Teile', () => {
  it('Wellen: laufende Werte, Gesamtlänge, sinnvolle Masse', () => {
    for (const w of B.WELLEN) {
      const v = B.laufend(w);
      expect(v[4]).toBe(0);
      expect(v[0] + v[8]).toBe(B.gesamt(w));
      expect(new Set(v).size).toBe(9);
      expect(v).not.toContain(w.r); expect(v).not.toContain(w.k); // Falle in mzw4 eindeutig
      expect(v[6]).toBeGreaterThan(w.e);
      expect(B.kegelKlein(40, w.k)).toBeGreaterThan(24); // Schulter über dem Gewinde M24
      expect(14 + w.nut).toBeLessThan(w.r - 6); // Nut endet vor Einstich Y
      expect(w.l - B.RING.aussen).toBeGreaterThanOrEqual(3.8); // Randbreite TB S. 279
    }
  });
  it('Passfeder ⌀50 nach TB S. 253: 14 × 9, t₁ 5,5', () => expect(feder(50)).toMatchObject({ b: NUTD.b, h: NUTD.h, t1: NUTD.t1 }));
  it('Passfeder im Kegel (mittlerer ⌀): 10 breit, t₁ 5', () => { for (const w of B.WELLEN) expect(feder((40 + B.kegelKlein(40, w.k)) / 2)).toMatchObject({ b: 10, t1: 5 }); });
  it('Ringnuten: Nut breiter als Ring, beide Urteile kommen vor', () => {
    for (const r of RINGE) { expect(r.m).toBeGreaterThan(r.s); expect(r.l - r.B - r.s).toBeGreaterThan(1); }
    expect(new Set(RINGE.map((r) => r.l - r.B - r.s >= r.n)).size).toBe(2);
  });
  it('Messreihen: beide Urteile kommen vor, einfacher Lauf immer unter 50 µm', () => {
    const L = REIHEN.map(lauf);
    expect(new Set(L.map((x) => x.gesamt <= 50)).size).toBe(2);
    for (const x of L) { expect(x.einfach).toBeLessThanOrEqual(50); expect(x.gesamt).toBeGreaterThan(x.einfach); }
  });
  it('Achsen: Frästiefe positiv, Schlüsselteil und Bund stimmen', () => {
    for (const a of B.ACHSEN) { const m = B.achsMasse(a); expect(m.gesamt - m.mitte - a.r).toBe(a.l); expect(a.sw).toBeLessThan(a.D); expect(a.db).toBeLessThanOrEqual(a.sw); }
  });
  it('Freistiche: Zeilen der Tabelle TB S. 93', () => {
    const zeilen = [[0.4, 0.2, 0.1, 2, 1.1], [0.8, 0.3, 0.2, 2.5, 2.3]].map(String);
    for (const f of FREI) expect(zeilen).toContain(String([f.r, f.t1, f.t2, f.f, f.g]));
  });
  it('14 Aufgaben mit fortlaufenden ids', () => expect(WELLE_TASKS.map((t) => t.id)).toEqual([...Array(14)].map((_, i) => `mzw${i + 1}`)));
});
