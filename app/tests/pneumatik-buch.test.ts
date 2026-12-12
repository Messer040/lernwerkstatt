// Pneumatik: Code gegen Buchbeispiele prüfen (Paket P52, 12.12.2026).
// Quellen: Rechenbuch Metall S. 96–100 (Kolbenkraft, Luftverbrauch, Aufgaben), Tabellenbuch Metall S. 429 (Anschlüsse, Steueranschlüsse),
// S. 436 (Normzylinder bei 6 bar und η = 0,88, Luftverbrauch-Beispiel), Fachkunde Metall S. 560–566 und 574.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import { probeWerte } from '../src/core/erst';
import {
  Q_TABELLE, TB_ZYL, anschluesse, druckFuer, flaeche, kolbenkraft, luftverbrauch, luftverbrauchQ, normzylinder, ringflaeche, rolle,
  stellungen, steuerVerbindet, zylinderNach, type Plan,
} from '../src/faecher/steuerung/pneumatik/pneu';
import { AUFBAU } from '../src/faecher/steuerung/pneumatik/symbole';

const kap = findeKapitel('steuerung', 'pneumatik')!;
const task = (id: string) => kap.aufgaben.find((a) => a.id === id)!;
const nums = (id: string) => { const t = task(id); return t.asks(probeWerte(t)).map((a) => (a as NumAsk).v); };

describe('Pneumatik: Kolbenkraft (RB S. 96–98, FK S. 562)', () => {
  it('FK S. 562: D = 100 mm, d = 25 mm, 6 bar: aus 4241 N (η 0,9), ein 3755 N (η 0,85)', () => {
    expect(kolbenkraft(6, flaeche(100), 0.9)).toBeCloseTo(4241, 0);
    expect(kolbenkraft(6, ringflaeche(100, 25), 0.85)).toBeCloseTo(3755, 0);
  });
  it('FK S. 560: F = 4 kN auf A = 78,5 cm² → 5,1 bar', () => {
    expect(4000 / 78.5 / 10).toBeCloseTo(5.1, 1);
  });
  it('RB S. 96, Beispiel 1 (hydraulisch): D = 100 mm, 80 bar, η 0,85 → 5340 daN', () => {
    expect(kolbenkraft(80, flaeche(100), 0.85) / 10).toBeCloseTo(5340, -1);
  });
  it('RB S. 97 Nr. 6 a–c: einfachwirkend, η = 0,85', () => {
    expect(kolbenkraft(6, flaeche(70), 0.85)).toBeCloseTo(1962.7, 0);
    expect(kolbenkraft(9, flaeche(50), 0.85)).toBeCloseTo(1502.1, 0);
    expect(kolbenkraft(4, flaeche(25), 0.85)).toBeCloseTo(166.9, 0);
    expect(nums('pn35')[0]).toBeCloseTo(1962.7, 0); // Buchwerte beim ersten Aufruf
  });
  it('RB S. 97 Nr. 8: D 40, d 15, 5,5 bar, η 0,8 → F1 553 N, F2 475 N', () => {
    const [F1, F2] = nums('pn36');
    expect(F1).toBeCloseTo(552.9, 0);
    expect(F2).toBeCloseTo(475.2, 0);
  });
  it('RB S. 98 Nr. 11: D 60, F 1200 N, η 0,83 → 5,11 bar', () => {
    expect(druckFuer(1200, flaeche(60), 0.83)).toBeCloseTo(5.113, 2);
    expect(nums('pn37')[0]).toBeCloseTo(5.113, 2);
  });
  it('RB S. 98 Nr. 9 (hydraulisch): 42,5 kN, 40 bar, η 0,9 → kleinster Normzylinder 125 mm', () => {
    expect(normzylinder(42500, 40, 0.9, [40, 50, 65, 80, 100, 125, 160, 200])).toBe(125);
  });
});

describe('Pneumatik: Tabellenbuch S. 436 (6 bar, η = 0,88)', () => {
  it('Druck- und Zugkraft der doppeltwirkenden Normzylinder stimmen mit der Rechnung (± 2 %)', () => {
    // d = 12 mm ausgenommen: Zugkraft 54 N im Buch passt nicht zur Stange 6 mm (gerechnet 45 N), Druckkraft gerundet (60 statt 58 N)
    for (const z of TB_ZYL.filter((x) => x.d > 12)) {
      expect(Math.abs(kolbenkraft(6, flaeche(z.d), 0.88) - z.druckDW) / z.druckDW).toBeLessThan(0.02);
      expect(Math.abs(kolbenkraft(6, ringflaeche(z.d, z.stange), 0.88) - z.zugDW) / z.zugDW).toBeLessThan(0.02);
    }
  });
  it('Einfachwirkend: Feder abgezogen, darum kleiner als gerechnet', () => {
    for (const z of TB_ZYL) if (z.druckEW) expect(z.druckEW).toBeLessThan(kolbenkraft(6, flaeche(z.d), 0.88));
  });
  it('pn38 Buchwerte: 1500 N Druckkraft → d = 50? nein, 1040 N reicht nicht → 63 mm', () => {
    expect(nums('pn38')[0]).toBe(63);
  });
  it('Luftverbrauch-Beispiel: d = 50, s = 100 mm, 6 bar, n = 120 → 164 934 cm³/min ≈ 165 l/min; Diagramm q = 0,14 → 168 l/min', () => {
    expect(luftverbrauch(flaeche(50), 10, 120, 6) * 1000).toBeCloseTo(164934, -1);
    expect(luftverbrauchQ(0.14, 10, 120)).toBeCloseTo(168, 6);
  });
});

describe('Pneumatik: Luftverbrauch (RB S. 99–100)', () => {
  it('RB S. 99 Beispiel: D 50, s 120, 6 bar, 100/min → 164,9 l/min; mit Tabelle 160,8 l/min', () => {
    expect(luftverbrauch(flaeche(50), 12, 100, 6)).toBeCloseTo(164.93, 1);
    expect(luftverbrauchQ(Q_TABELLE[50][6], 12, 100)).toBeCloseTo(160.8, 6);
    expect(nums('pn40')[0]).toBeCloseTo(164.93, 1);
  });
  it('RB S. 100 Nr. 1 a–c mit q-Tabelle', () => {
    expect(luftverbrauchQ(Q_TABELLE[35][4], 1.5, 30)).toBeCloseTo(2.115, 6);
    expect(luftverbrauchQ(Q_TABELLE[70][4], 9, 15)).toBeCloseTo(25.65, 6);
    expect(luftverbrauchQ(Q_TABELLE[100][8], 8.5, 12)).toBeCloseTo(70.38, 6);
    expect(nums('pn41')[0]).toBeCloseTo(2.115, 6);
  });
  it('RB S. 100 Nr. 2: 10 l/min Leck, ganzes Jahr, 0,04 je m³ → 5256 m³, 210,24', () => {
    const [m3, k] = nums('pn43');
    expect(m3).toBeCloseTo(5256, 6);
    expect(k).toBeCloseTo(210.24, 6);
  });
  it('RB S. 100 Nr. 3: Drehantrieb D 70, 4 bar, s 25, n 35, m 2,5, z 36', () => {
    const [Q, F, M, a] = nums('pn45');
    expect(Q).toBeCloseTo((2 * flaeche(70) * 2.5 * 35 * 5 * 432) / 1e6, 6);
    expect(Q).toBeCloseTo(14.55, 1);
    expect(F).toBeCloseTo(1385.4, 0);
    expect(M).toBeCloseTo(62.34, 1);
    expect(a).toBeCloseTo(31.83, 1);
  });
  it('RB S. 100 Nr. 4: Hubeinrichtung 4,5 bar, 350 Zyklen → 24,4 l pro Zyklus, 8,54 m³', () => {
    const [z, g] = nums('pn42');
    expect(z).toBeCloseTo(24.40, 1);
    expect(g).toBeCloseTo(8.54, 1);
  });
});

describe('Pneumatik: Wegeventile (TB S. 429, FK S. 564)', () => {
  it('Bezeichnung n/m', () => {
    expect([anschluesse('5/2'), stellungen('5/2')]).toEqual([5, 2]);
    expect([anschluesse('3/2'), stellungen('3/2')]).toEqual([3, 2]);
    expect([anschluesse('4/3'), stellungen('4/3')]).toEqual([4, 3]);
  });
  it('Anzahl Rechtecke und Anschlüsse im Schaltzeichen passt zur Bezeichnung', () => {
    for (const [art, a] of Object.entries(AUFBAU)) {
      const typ = art.replace('o', '') as Parameters<typeof anschluesse>[0];
      expect(a.boxen.length).toBe(stellungen(typ));
      expect(Object.keys(a.oben).length + Object.keys(a.unten).length).toBe(anschluesse(typ));
    }
  });
  it('Anschlussrollen und Steueranschlüsse', () => {
    expect([1, 2, 3, 4, 5, 12, 14].map(rolle)).toEqual(['Druck', 'Arbeit', 'Entlüftung', 'Arbeit', 'Entlüftung', 'Steuer', 'Steuer']);
    expect(steuerVerbindet(12)).toEqual([1, 2]);
    expect(steuerVerbindet(14)).toEqual([1, 4]);
  });
  it('5/2: linke Stellung (14) verbindet 1 → 4 und 2 → 3, rechte (12) 1 → 2 und 4 → 5', () => {
    const b = AUFBAU['5/2'].boxen;
    const pfeile = (i: number) => b[i].filter((c) => 'a' in c).map((c) => ('a' in c ? c.a.join('→') : '')).sort();
    expect(pfeile(0)).toEqual(['1→4', '2→3']);
    expect(pfeile(1)).toEqual(['1→2', '4→5']);
  });
});

describe('Pneumatik: Schaltpläne (FK S. 565–566, 574)', () => {
  const S = (n: string, offen = false) => ({ name: n, bet: 'druckknopf' as const, offen });
  it('Wechselventil = ODER, Zweidruckventil = UND', () => {
    const oder: Plan = { zyl: 'dw', stell: '52f', logik: 'ODER', signale: [S('a'), S('b')] };
    const und: Plan = { ...oder, logik: 'UND' };
    expect([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => zylinderNach(oder, { a: a as 0 | 1, b: b as 0 | 1 })).join('')).toBe('0111');
    expect([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => zylinderNach(und, { a: a as 0 | 1, b: b as 0 | 1 })).join('')).toBe('0001');
  });
  it('Durchfluss-Ruhestellung kehrt um, vertauschte Leitungen auch', () => {
    expect(zylinderNach({ zyl: 'dw', stell: '52f', logik: 'keine', signale: [S('a', true)] }, { a: 0 })).toBe(1);
    expect(zylinderNach({ zyl: 'dw', stell: '52f', logik: 'keine', signale: [S('a')], vertauscht: true }, { a: 0 })).toBe(1);
  });
  it('Impulsventil speichert, Signalüberschneidung lässt die Stellung', () => {
    const p: Plan = { zyl: 'dw', stell: '52i', logik: 'keine', signale: [S('a')], ruck: S('b') };
    expect(zylinderNach(p, { a: 1, b: 0 }, 0)).toBe(1);
    expect(zylinderNach(p, { a: 0, b: 0 }, 1)).toBe(1);
    expect(zylinderNach(p, { a: 0, b: 1 }, 1)).toBe(0);
    expect(zylinderNach(p, { a: 1, b: 1 }, 0)).toBe(0);
  });
  it('FK S. 574: 3 Eingänge → 8 Zeilen, nur 1 1 1 ergibt 14 = 1 (Buchwerte pn33)', () => {
    const t = task('pn33'), a = t.asks(probeWerte(t)) as [NumAsk, ChoiceAsk];
    expect(a[0].v).toBe(8);
    expect(a[1].opts[a[1].a]).toMatch(/^14 = 1/);
  });
});

describe('Pneumatik: Aufgaben mit 1000 Zufallsläufen', () => {
  it('alle Aufgaben liefern gültige Werte, Auswahlfragen haben genau eine richtige und verschiedene Antworten', () => {
    for (const t of kap.aufgaben) {
      for (let i = 0; i < 1000; i++) {
        const p = t.gen();
        const asks = t.asks(p);
        expect(asks.length).toBeGreaterThan(0);
        for (const a of asks) {
          if (a.kind === 'choice') {
            const c = a as ChoiceAsk;
            expect(c.a, `${t.id}`).toBeGreaterThanOrEqual(0);
            expect(new Set(c.opts).size, `${t.id} ${c.opts.join('|')}`).toBe(c.opts.length);
            expect(c.opts.length).toBeGreaterThanOrEqual(2);
          } else {
            const n = a as NumAsk;
            expect(Number.isFinite(n.v), `${t.id} ${n.k}`).toBe(true);
          }
        }
        t.text(p); t.tipps(p); t.loesung(p);
      }
    }
  });
});
