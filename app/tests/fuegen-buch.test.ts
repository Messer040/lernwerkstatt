// Fügen: Rechnungen und Tabellenwerte an Buchbeispielen geprüft (Buchpaket P45).
// Rechenbuch Metall S. 257–259, 289; Fachkunde Metall S. 236, 247, 250, 256; Tabellenbuch Metall S. 400, 406–407, 410–411.
import { describe, expect, it } from 'vitest';
import * as R from '../src/faecher/maschinen/fuegen/rechnen';
import { AUFGABEN } from '../src/faecher/maschinen/fuegen/aufgaben';

describe('Nahtquerschnitt und Elektrodenbedarf (Rechenbuch S. 257)', () => {
  it('1. Beispiel: Kehlnaht a = 8, beidseitig 625 mm, Elektrode 5 × 450', () => {
    const A = R.aKehl(8);
    expect(A).toBeCloseTo(64, 9);
    const VS = R.vNaht(A, 625, 2);
    expect(VS).toBeCloseTo(80000, 6);
    expect(R.lE(450)).toBe(420);
    expect(R.vE(5, 450)).toBeCloseTo(8247, 0);
    expect(R.zRoh(VS, R.vE(5, 450))).toBeCloseTo(9.7, 1);
    expect(R.aufrunden(R.zRoh(VS, R.vE(5, 450)))).toBe(10);
  });
  it('2. Beispiel: V-Naht a = 10, α = 60°, s = 2, L = 780, Elektrode 4 × 450', () => {
    const A = R.aV(10, 60, 2);
    expect(A).toBeCloseTo(77.7, 1);
    // Buch rechnet mit 77,7 mm² → 60 606 mm³; ungerundet 60 633 mm³
    expect(R.vNaht(77.7, 780)).toBeCloseTo(60606, 0);
    expect(R.vNaht(A, 780)).toBeCloseTo(60633, 0);
    expect(R.vE(4, 450)).toBeCloseTo(5278, 0);
    expect(R.zRoh(60606, R.vE(4, 450))).toBeCloseTo(11.48, 2);
    expect(R.aufrunden(R.zRoh(R.vNaht(A, 780), R.vE(4, 450)))).toBe(12);
  });
  it('Beispiel S. 258: V-Naht 10 mm, 0,78 m nach Tabelle → 4 / 4 / 5 Elektroden', () => {
    const z = R.VNAHT.find((r) => r.a === 10)!;
    expect(z.lagen.map((g) => R.aufrunden(R.zTab(0.78, g.zs)))).toEqual([4, 4, 5]);
    expect(R.zTab(0.78, 4)).toBeCloseTo(3.12, 9);
    expect(R.zTab(0.78, 6.2)).toBeCloseTo(4.836, 9);
    expect(z.mGes).toBe(675);
  });
  it('Tabelle S. 258: Nahtmassen je Lage ergeben die Summe', () => {
    for (const z of [...R.KEHL, ...R.VNAHT]) expect(z.lagen.reduce((s, g) => s + g.m, 0)).toBe(z.mGes);
  });
  it('Aufgabe 1 S. 259: I-Naht 2,5 × 3, 970 mm', () => {
    expect(R.vNaht(R.aI(2.5, 3), 970)).toBeCloseTo(7275, 9);
  });
  it('Aufgabe 5 S. 259: Kreisring 250/150, innen und aussen', () => {
    expect(Math.PI * (250 + 150)).toBeCloseTo(1256.6, 1);
  });
  it('Aufgabe 6 S. 259: Absperrgitter 16 m → 88 Stäbe, 17,6 m Naht, 2,464 kg', () => {
    const n = (16000 - 300 + 140) / 180;
    expect(n).toBe(88);
    expect((n * 200) / 1000).toBeCloseTo(17.6, 9);
    expect(17.6 * 0.14).toBeCloseTo(2.464, 9);
  });
  it('X-Naht: zwei Hälften plus Spalt', () => {
    expect(R.aX(20, 60, 2)).toBeCloseTo(2 * 100 * Math.tan(Math.PI / 6) + 40, 9);
    expect(R.aX(20, 60, 2)).toBeLessThan(R.aV(20, 60, 2));
  });
  it('Aufrunden: kleine Rundungsreste zählen nicht', () => {
    expect(R.aufrunden(3.0000000001)).toBe(3);
    expect(R.aufrunden(3.01)).toBe(4);
  });
});

describe('Fügen allgemein, Löten, Kleben', () => {
  it('Fachkunde S. 236: 25 kN, μ = 0,1, 2 Reibflächen → 5000 N', () => {
    expect(R.reibkraft(0.1, 25000, 2)).toBeCloseTo(5000, 9);
  });
  it('Fachkunde S. 247: 0,2 mm Durchmesserunterschied → 0,1 mm Lötspalt', () => {
    expect(R.spalt(12.2, 12)).toBeCloseTo(0.1, 9);
  });
  it('Rechenbuch S. 289 Nr. 4: 5000 N auf 10 × 15 mm → 33,3 N/mm²', () => {
    expect(R.tau(5000, 10, 15)).toBeCloseTo(33.33, 2);
  });
  it('Grenzen Lötverfahren 450 °C und 900 °C', () => {
    expect(R.lotArt(183)).toBe('Weichlöten');
    expect(R.lotArt(730)).toBe('Hartlöten');
    expect(R.lotArt(1030)).toBe('Hochtemperaturlöten');
  });
  it('Tabellenbuch S. 410: l_ü max ≈ 5 · s', () => {
    expect(R.lUeMax(2)).toBe(10);
  });
  it('Kleben: Bruchkraft und nötige Überlappung passen zusammen', () => {
    const F = R.bruchkraft(20, 25, 30);
    expect(F).toBe(15000);
    expect(R.lNoetig(F / 2, 2, 20, 25)).toBeCloseTo(30, 9);
  });
  it('Tabellenbuch S. 411: Polyesterharz 60 N/mm², Phenolharz 140 °C, Cyanacrylat 40 s', () => {
    const k = (n: string) => R.KLEBSTOFFE.find((x) => x.name === n)!;
    expect(k('Polyesterharz').tauMax).toBe(60);
    expect(k('Polyesterharz').Tmax).toBe(170);
    expect(k('Phenolharz').Tmax).toBe(140);
    expect(k('Cyanacrylat').zeit).toBe('40 s');
    expect(k('Polychloropren').Tmax).toBe(110);
    expect(k('Schmelzklebstoff').Tmax).toBe(50);
  });
});

describe('Gasflaschen (Tabellenbuch S. 400, 406–407)', () => {
  it('Schulterfarben nach DIN EN 1089-3', () => {
    expect(R.GASE.sauerstoff.schulter).toBe('weiss');
    expect(R.GASE.sauerstoff.bisher).toBe('blau');
    expect(R.GASE.acetylen.schulter).toBe('kastanienbraun');
    expect(R.GASE.acetylen.bisher).toBe('gelb');
    expect(R.GASE.wasserstoff.schulter).toBe('rot');
    expect(R.GASE.argon.schulter).toBe('dunkelgrün');
    expect(R.GASE.helium.schulter).toBe('braun');
    expect(R.GASE.arco2.schulter).toBe('leuchtend grün');
    expect(R.GASE.co2.schulter).toBe('grau');
    expect(R.GASE.stickstoff.schulter).toBe('schwarz');
    expect(R.GASE.stickstoff.bisher).toBe('dunkelgrün');
  });
  it('Füllmenge ≈ Volumen · Fülldruck: 50 l · 200 bar = 10 m³, 10 l · 200 bar = 2 m³', () => {
    expect(R.gasVorrat(50, 200)).toBe(10000);
    expect(R.gasVorrat(10, 200)).toBe(2000);
    expect(R.gasVorrat(40, 150)).toBe(6000);
    for (const g of ['sauerstoff', 'argon', 'helium', 'arco2', 'stickstoff', 'wasserstoff'] as R.GasId[]) {
      const G = R.GASE[g];
      G.V.forEach((V, i) => expect(`${R.gasVorrat(V, G.p[i]) / 1000} m³`).toBe(G.menge[i]));
    }
  });
  it('Kennzeichenregel: gelb giftig, rot entzündbar, hellblau oxidierend, leuchtend grün inert', () => {
    expect(R.REGEL.map((r) => r.farbe)).toEqual(['gelb', 'rot', 'hellblau', 'leuchtend grün']);
  });
  it('Arbeitsdrücke Fachkunde S. 256 und Leerlaufspannungen S. 250', () => {
    expect(R.ARBEITSDRUCK.sauerstoff).toBe(2.5);
    expect(R.LEERLAUF.eng.ac).toBe(42);
    expect(R.LEERLAUF.normal.dc).toBe(113);
  });
});

describe('Aufgaben mit Buchwerten beim ersten Aufruf', () => {
  const t = (id: string) => AUFGABEN.find((a) => a.id === id)!;
  it('fg14 Kehlnaht Beispiel 1, fg15 V-Naht Beispiel 2, fg16 Elektroden, fg32 Lötnaht', () => {
    const a14 = t('fg14').asks(t('fg14').gen()) as { v: number }[];
    expect(a14[0].v).toBeCloseTo(64, 9);
    expect(a14[1].v).toBeCloseTo(80000, 6);
    const a15 = t('fg15').asks(t('fg15').gen()) as { v: number }[];
    expect(a15[0].v).toBeCloseTo(77.735, 3);
    const a16 = t('fg16').asks(t('fg16').gen()) as { v: number }[];
    expect(a16[2].v).toBe(10);
    const a32 = t('fg32').asks(t('fg32').gen()) as { v: number }[];
    expect(a32[0].v).toBeCloseTo(33.33, 2);
  });
});

describe('Fügen nach Machine World 3.3–3.5 (P59)', async () => {
  const { MW_AUFGABEN } = await import('../src/faecher/maschinen/fuegen/mw');
  const num = (id: string) => {
    const t = MW_AUFGABEN.find((a) => a.id === id)!;
    return (t.asks(t.gen()) as { kind?: string; v: number }[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
  };
  it('MW 3.3.8 (eigene Masse 500 × 400 × 8, ρ 2,7): m 4,32 kg, F_G 42,38 N, A 169,5 mm²', () => {
    const [m, F, A] = num('fg44');
    expect(m).toBeCloseTo(4.32, 6);
    expect(F).toBeCloseTo(42.379, 2);
    expect(A).toBeCloseTo(169.52, 1);
  });
  it('MW 3.4.4: B-Cu60Zn(Si)(Mn)-870/890 → 60 % Cu, Solidus 870 °C, Liquidus 890 °C, Bereich 20 K', () => {
    expect(num('fg48')).toEqual([60, 870, 890, 20]);
  });
  it('TB S. 402: V-Naht mit t und b rechnet wie RB S. 257 (t = 10, α = 60°, b = 2 → 77,7 mm²)', () => {
    expect(R.aV(10, 60, 2)).toBeCloseTo(77.735, 2);
  });
});
