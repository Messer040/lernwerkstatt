// Fe-C-Diagramm: Punkte, Linien und Gefüge an den Buchwerten prüfen (FK S. 371–373, 376; TB S. 165–166).
import { describe, expect, it } from 'vitest';
import {
  C_E, C_S, FELD, PUNKT, T_PSK, cAufGS, eutektoid, feld, gefuegeRaum, gs, gsk, haertetemp, liquidus, se, solidus, werkstoff,
} from '../src/faecher/werkstoff/fe-c/diagramm';

const name = (c: number, t: number) => FELD[feld(c, t)].name;

describe('Punkte nach FK S. 372 und TB S. 165', () => {
  it('A 1536 °C, G 911 °C, P/S/K 723 °C', () => {
    expect(PUNKT.A).toMatchObject({ c: 0, t: 1536 });
    expect(PUNKT.G).toMatchObject({ c: 0, t: 911 });
    expect(PUNKT.S).toMatchObject({ c: 0.8, t: 723 });
    expect(PUNKT.K).toMatchObject({ c: 6.67, t: 723 });
    expect(PUNKT.P.t).toBe(723);
  });
  it('E 2,06 %, C 4,3 %, beide auf der Linie E–C–F (rund 1150 °C)', () => {
    expect(PUNKT.E.c).toBe(2.06); expect(PUNKT.C.c).toBe(4.3);
    expect(Math.abs(PUNKT.E.t - 1150)).toBeLessThan(5); expect(PUNKT.C.t).toBe(PUNKT.E.t);
  });
  it('Linien gehen durch die Punkte', () => {
    expect(gs(0)).toBe(911); expect(gs(0.8)).toBe(723); expect(se(0.8)).toBe(723); expect(se(2.06)).toBe(PUNKT.E.t);
    expect(liquidus(0)).toBe(1536); expect(liquidus(4.3)).toBe(PUNKT.C.t); expect(solidus(2.06)).toBe(PUNKT.E.t);
  });
  it('G–S fällt, S–E steigt', () => {
    for (let c = 0.05; c <= 0.8; c += 0.05) expect(gs(c)).toBeLessThan(gs(c - 0.05));
    for (let c = 0.85; c <= 2.06; c += 0.05) expect(se(c)).toBeGreaterThan(se(c - 0.05));
  });
});

describe('Buchbeispiele', () => {
  it('FK S. 372: 0,5 % C bei Raumtemperatur Ferrit-Perlit, 1,2 % C Perlit-Korngrenzenzementit, 0,8 % Perlit', () => {
    expect(gefuegeRaum(0.5)).toBe('Ferrit + Perlit');
    expect(gefuegeRaum(1.2)).toBe('Perlit + Korngrenzenzementit');
    expect(gefuegeRaum(0.8)).toBe('Perlit');
  });
  it('FK S. 372: Schmelze 0,8 % C: ab 1480 °C Austenitkristalle, unter 1380 °C fest, bei 723 °C Perlit', () => {
    expect(liquidus(0.8)).toBe(1480);
    expect(Math.abs(solidus(0.8) - 1380)).toBeLessThan(10);
    expect(name(0.8, 1500)).toBe('Eisenschmelze');
    expect(name(0.8, 1430)).toBe('Eisenschmelze + Austenitkristalle');
    expect(name(0.8, 1000)).toBe('Austenit');
    expect(name(0.8, 724)).toBe('Austenit');
    expect(name(0.8, 700)).toBe('Perlit');
  });
  it('FK S. 373 Nr. 1: 0,8 % C über 723 °C Austenit, darunter Perlit', () => {
    expect(name(0.8, 750)).toBe('Austenit'); expect(name(0.8, 600)).toBe('Perlit');
  });
  it('FK S. 373 Nr. 4/5: 0,4 % C zwischen P–S und G–S Austenit + Ferrit; 1 % C von 20 auf 1000 °C', () => {
    expect(name(0.4, 760)).toBe('Austenit + Ferrit'); expect(name(0.4, 900)).toBe('Austenit');
    expect(name(1.0, 20)).toBe('Perlit + Korngrenzenzementit');
    expect(name(1.0, 750)).toBe('Austenit + Korngrenzenzementit');
    expect(name(1.0, 1000)).toBe('Austenit');
  });
  it('FK S. 372 Bild 1: Gusseisen-Felder', () => {
    expect(name(3, 900)).toBe('Austenit + Korngrenzenzementit + Ledeburit');
    expect(name(3, 600)).toBe('Perlit + Korngrenzenzementit + Ledeburit');
    expect(name(5.5, 900)).toBe('Ledeburit + Zementit');
    expect(name(5.5, 1250)).toBe('Eisenschmelze + Zementit');
    expect(name(4.3, 1000)).toBe('Ledeburit');
    expect(name(1.5, 1300)).toBe('Eisenschmelze + Austenitkristalle');
    expect(name(0.01, 600)).toBe('Ferrit');
  });
  it('Stahl bis 2,06 % C, eutektoid bei 0,8 %', () => {
    expect(werkstoff(2.06)).toBe('Stahl'); expect(werkstoff(2.5)).toBe('Gusseisen');
    expect(eutektoid(0.45)).toBe('untereutektoid'); expect(eutektoid(C_S)).toBe('eutektoid'); expect(eutektoid(1.2)).toBe('übereutektoid');
    expect(C_E).toBe(2.06);
  });
});

describe('Ablesewerte Stahlecke TB S. 166 (±10 °C)', () => {
  it('G–S bei 0,2 / 0,4 / 0,6 % C', () => {
    expect(Math.abs(gs(0.2) - 838)).toBeLessThanOrEqual(10);
    expect(Math.abs(gs(0.4) - 788)).toBeLessThanOrEqual(10);
    expect(Math.abs(gs(0.6) - 749)).toBeLessThanOrEqual(10);
  });
  it('S–E bei 1,0 / 1,4 / 2,0 % C', () => {
    expect(Math.abs(se(1.0) - 810)).toBeLessThanOrEqual(10);
    expect(Math.abs(se(1.4) - 955)).toBeLessThanOrEqual(10);
    expect(Math.abs(se(2.0) - 1135)).toBeLessThanOrEqual(10);
  });
  it('Umkehrung G–S', () => { expect(cAufGS(gs(0.35))).toBeCloseTo(0.35, 6); });
});

describe('Härtetemperatur FK S. 376: etwa 40 °C über G–S–K', () => {
  it('unter 0,8 % C über G–S, ab 0,8 % C über S–K = 723 °C', () => {
    expect(gsk(1.2)).toBe(T_PSK);
    expect(haertetemp(1.2)).toBe(763);
    expect(haertetemp(0.8)).toBe(763);
    expect(haertetemp(0.45)).toBe(Math.round(gs(0.45)) + 40);
    expect(haertetemp(0.45)).toBeGreaterThan(800); expect(haertetemp(0.45)).toBeLessThan(830);
  });
});
