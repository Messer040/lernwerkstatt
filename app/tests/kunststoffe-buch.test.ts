// Kunststoffe und Verbundwerkstoffe: Werte und Rechnungen an den Büchern prüfen (FK S. 369–370, 384–396; TB S. 124, 192–202; NA S. 365–370).
import { describe, expect, it } from 'vitest';
import {
  ALPHA, BRENN, DURO, ELAST, FASER, GEFUELLT, GRUPPE, KD_TAB, KD_TIEFEN, RHO_TB194, SCHWEBE, THERMO, VERBUND, dehnung, fuellMasse, gefuelltName, kugeldruck,
  laengenaenderung, liesGefuellt, masse, rhoVerbund, sorte, spannung, vQuader, PROBE,
} from '../src/faecher/werkstoff/kunststoffe/daten';
import { _intern, AUFGABEN } from '../src/faecher/werkstoff/kunststoffe/aufgaben';

describe('Gruppen und Sorten', () => {
  it('FK S. 386: nur Thermoplaste sind schweissbar', () => {
    expect(GRUPPE.T.bearb).toMatch(/schweissbar/);
    expect(GRUPPE.D.bearb).toMatch(/nicht schweissbar/);
    expect(GRUPPE.E.bearb).toMatch(/nicht schweissbar/);
  });
  it('TB S. 193: Art der Kurzzeichen', () => {
    for (const k of ['PE-HD', 'PP', 'PVC-U', 'PS', 'PC', 'PMMA', 'PA 6', 'POM', 'PTFE', 'ABS', 'PET']) expect(sorte(k).gruppe, k).toBe('T');
    for (const k of ['EP', 'UP', 'PF', 'MF', 'UF']) expect(sorte(k).gruppe, k).toBe('D');
    for (const k of ['NR', 'SBR', 'NBR', 'EPDM', 'FKM', 'CR']) expect(sorte(k).gruppe, k).toBe('E');
  });
  it('FK S. 384: Dichte 0,9 … 1,4 kg/dm³, Ausnahme PTFE 2,2', () => {
    for (const s of THERMO.filter((x) => x.kz !== 'PTFE')) { expect(s.rho[0], s.kz).toBeGreaterThanOrEqual(0.9); expect(s.rho[1], s.kz).toBeLessThanOrEqual(1.44); }
    expect(sorte('PTFE').rho[1]).toBe(2.2);
    expect(RHO_TB194.PTFE).toBe(2.2);
  });
  it('TB S. 194: Dichten aus der Tabelle Unterscheidungsmerkmale', () => {
    expect(RHO_TB194.PE).toBe(0.92); expect(RHO_TB194.PP).toBe(0.91); expect(RHO_TB194.PC).toBe(1.2); expect(RHO_TB194['PVC-U']).toBe(1.38); expect(RHO_TB194.POM).toBe(1.42); expect(RHO_TB194.PMMA).toBe(1.18);
  });
  it('TB S. 194 Schwebeprobe: In Wasser schwimmen nur PE und PP', () => {
    const leicht = Object.entries(RHO_TB194).filter(([, r]) => r < 1).map(([k]) => k).sort();
    expect(leicht).toEqual(['PE', 'PP']);
    expect(SCHWEBE[0].kz).toMatch(/PE.*PP/);
  });
  it('TB S. 196–197: Gebrauchstemperatur und Streckspannung', () => {
    expect(sorte('PVC-U').t).toEqual([-5, 60]); expect(sorte('POM').t).toEqual([-50, 110]); expect(sorte('PTFE').t).toEqual([-200, 260]);
    expect(sorte('PC').sig).toEqual([65, 65]); expect(sorte('PA 66').sig).toEqual([55, 55]); expect(sorte('PP').sig).toEqual([30, 30]);
  });
  it('FK S. 391: hartsteife Kunststoffe (PA, PC, PMMA) liegen bei 50 … 80 N/mm², PE und PP bei 30 … 40 (TB-Werte ± Toleranz)', () => {
    for (const k of ['PC', 'PMMA', 'PA 66']) { expect(sorte(k).sig![0]).toBeGreaterThanOrEqual(45); expect(sorte(k).sig![1]).toBeLessThanOrEqual(80); }
    expect(sorte('PP').sig![1]).toBeLessThanOrEqual(40);
  });
  it('TB S. 195 und 199: Duroplaste und Elastomere', () => {
    expect(DURO.find((d) => d.kz === 'EP')!.t).toEqual([80, 100]);
    expect(ELAST.find((e) => e.kz === 'FKM')!.t).toEqual([-10, 190]);
    expect(ELAST.find((e) => e.kz === 'NBR')!.eig).toMatch(/öl- und benzinbeständig/);
    expect(ELAST.find((e) => e.kz === 'EPDM')!.eig).toMatch(/unbeständig/);
  });
  it('TB S. 194: Brennprobe PVC riecht nach Salzsäure, PA nach Horn', () => {
    expect(BRENN.find((b) => b[0] === 'PVC-U')![1]).toMatch(/Salzsäure/);
    expect(BRENN.find((b) => b[0] === 'PA')![1]).toMatch(/Horn/);
  });
});

describe('Kurzzeichen', () => {
  it('NA S. 367: PA 66-GF30; TB S. 198: «PA 66 GF 30» wird gleich gelesen', () => {
    expect(liesGefuellt('PA 66-GF30')).toEqual({ basis: 'PA 66', mat: 'G', form: 'F', anteil: 30 });
    expect(liesGefuellt('PA 66 GF 30')).toEqual(liesGefuellt('PA 66-GF30'));
    expect(liesGefuellt('POM GF 25').anteil).toBe(25);
    for (const g of GEFUELLT) expect(liesGefuellt(gefuelltName(g))).toEqual(g);
  });
  it('NA S. 368: Füllstoff als Massenanteil: 80 g PA 66-GF30 → 24 g Glasfasern', () => expect(fuellMasse(80, 30)).toBe(24));
});

describe('Rechnungen', () => {
  it('m = ρ · V: 1 dm³ POM = 1,42 kg', () => expect(masse(1.42, vQuader(100, 100, 100)) / 1000).toBeCloseTo(1.42, 6));
  it('TB S. 202: Probe 1A S₀ = 40 mm²; σ = F : S₀; ε = ΔL : L₀ · 100 %', () => {
    const P = PROBE['1A'];
    expect(P.b * P.h).toBe(40);
    expect(spannung(2600, 40)).toBe(65);
    expect(dehnung(3, 75)).toBe(4);
  });
  it('TB S. 202: Kugeldruckhärte H 132 → 30 N/mm² (Tabelle bei h = 0,28 mm); Tabelle fällt mit der Tiefe', () => {
    expect(kugeldruck(132, 0.28)).toBe(30);
    expect(kugeldruck(961, 0.16)).toBe(430);
    for (const r of Object.values(KD_TAB)) { expect(r.length).toBe(KD_TIEFEN.length); for (let i = 1; i < r.length; i++) expect(r[i]).toBeLessThanOrEqual(r[i - 1]); }
  });
  it('Kugeldruck nach ISO 2039-1 nachgerechnet: H = 0,21 · F : (π · 5 · 0,25 · (h − 0,04)) liegt nahe am Tabellenwert', () => {
    for (const [F, r] of Object.entries(KD_TAB)) r.forEach((H, i) => {
      const h = KD_TIEFEN[i], Hr = (0.21 * Number(F)) / (Math.PI * 5 * 0.25 * (h - 0.04));
      expect(Math.abs(Hr - H) / H, `${F} N, h ${h}`).toBeLessThan(0.08);
    });
  });
  it('Wärmedehnung: PS (TB S. 124) dehnt sich rund 6-mal mehr als Stahl (RB S. 131)', () => {
    expect(ALPHA.PS / ALPHA.Stahl).toBeCloseTo(5.9, 1);
    expect(laengenaenderung(ALPHA.PS, 1000, 40)).toBeCloseTo(2.8, 6);
  });
  it('FK S. 393: GFK/CFK nur 20 … 25 % der Stahldichte (gerundet: 19 … 26 %)', () => {
    expect(VERBUND.CFK.rho / VERBUND.Stahl.rho).toBeCloseTo(0.19, 2);
    expect(VERBUND.GFK.rho / VERBUND.Stahl.rho).toBeCloseTo(0.26, 2);
  });
  it('Mischungsregel passt zu FK S. 393: GFK rund 2,0, CFK rund 1,5 kg/dm³', () => {
    expect(rhoVerbund(0.55, FASER.GF.rho[0], 1.2)).toBeCloseTo(1.93, 2);
    expect(rhoVerbund(0.5, 1.8, 1.2)).toBeCloseTo(1.5, 6);
  });
});

describe('Antworten', () => {
  it('Werkstoff-Wahl: richtige Antwort nie unter den falschen', () => {
    for (const [t, [w]] of Object.entries(_intern.WAHL)) expect(_intern.WAHL_FALSCH[t as keyof typeof _intern.WAHL], t).not.toContain(w);
  });
  it('Antworten einer Auswahlfrage sind ähnlich lang (höchstens 2,4-mal)', () => {
    for (const t of AUFGABEN) for (let n = 0; n < 30; n++) {
      const p = t.gen();
      for (const a of t.asks(p)) {
        if (!('opts' in a) || !a.opts) continue;
        const L = a.opts.map((o: string) => o.length);
        if (Math.max(...L) <= 8) continue; // Kurzzeichen
        expect(Math.max(...L) / Math.min(...L), `${t.id}: ${a.opts.join(' | ')}`).toBeLessThanOrEqual(2.4);
      }
    }
  });
});
