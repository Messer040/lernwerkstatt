// NE-Metalle und Sinterwerkstoffe: Rechnungen und Bezeichnungen an den Buchbeispielen prüfen (FK S. 362–368, TB S. 124–125, 177–191, NA S. 346–364).
import { describe, expect, it } from 'vitest';
import {
  AC_GRUPPE, AL_GUSS, AL_KNET, CU, FAM_BUCHST, SERIE, STOFF, S_KLASSE, alGehalt, cuFamAus, istLeicht, liesAl, liesCu, liesCuNr, liesCuZustand, liesSint, masse, porenraum, rhoSinter, rmAusF, vQuader,
} from '../src/faecher/werkstoff/ne-metalle/daten';

describe('Dichte und Einteilung', () => {
  it('FK S. 362: Al 2,7, Mg 1,7, Ti 4,5 sind Leichtmetalle; Cu, Ni Schwermetalle', () => {
    expect(STOFF.Al.rho).toBe(2.7); expect(STOFF.Ti.rho).toBe(4.5);
    for (const m of ['Mg', 'Al', 'Ti'] as const) expect(istLeicht(STOFF[m].rho)).toBe(true);
    for (const m of ['Cu', 'Ni', 'Zn', 'Pb'] as const) expect(istLeicht(STOFF[m].rho)).toBe(false);
  });
  it('FK S. 362: Al ≈ 1/3 der Dichte von Stahl; FK S. 363: Ti rund 40 % leichter', () => {
    expect(STOFF.Al.rho / STOFF.St.rho).toBeCloseTo(1 / 3, 1);
    expect(1 - STOFF.Ti.rho / STOFF.St.rho).toBeCloseTo(0.43, 2);
  });
  it('m = ρ · V: 1 dm³ Aluminium = 2,7 kg', () => expect(masse(2.7, vQuader(100, 100, 100)) / 1000).toBeCloseTo(2.7, 6));
});

describe('Aluminium', () => {
  it('FK S. 362: EN AW-Al Mg3 = 3 % Mg; Al Cu4Mg1 = 4 % Cu, 1 % Mg', () => {
    expect(alGehalt('EN AW-Al Mg3', 'Mg')).toBe(3);
    expect(alGehalt('Al Cu4Mg1', 'Cu')).toBe(4); expect(alGehalt('Al Cu4Mg1', 'Mg')).toBe(1);
  });
  it('FK S. 363: EN AW-Al Mg4,5Mn0,7-H111 = 4,5 % Mg, 0,7 % Mn, Zustand H111', () => {
    const L = liesAl('EN AW-Al Mg4,5Mn0,7-H111');
    expect(L.anteile).toEqual([{ sym: 'Mg', gehalt: 4.5 }, { sym: 'Mn', gehalt: 0.7 }]); expect(L.zustand).toBe('H111'); expect(L.art).toBe('knet');
  });
  it('FK S. 363: Al Zn5Mg3Cu: 5 % Zn, 3 % Mg, wenig Cu', () => { const L = liesAl('Al Zn5Mg3Cu'); expect(L.anteile.map((a) => a.gehalt)).toEqual([5, 3, undefined]); });
  it('NA S. 355: Al 99,5 = Reinheit; ohne Abstand (AlMg3) gleich gelesen', () => {
    expect(liesAl('EN AW-Al 99,5').rein).toBe(99.5);
    expect(liesAl('EN AW-AlMg3').anteile).toEqual(liesAl('EN AW-Al Mg3').anteile);
  });
  it('TB S. 178, NA Tab. 354/1: Serie aus der ersten Ziffer, passt zum Kurznamen', () => {
    const haupt: Record<number, string> = { 2: 'Cu', 3: 'Mn', 5: 'Mg', 7: 'Zn' };
    for (const a of AL_KNET) {
      const d = Number(a.nr[0]);
      if (haupt[d]) expect(liesAl(a.k).anteile[0].sym, a.k).toBe(haupt[d]);
      if (d === 6) expect(liesAl(a.k).anteile.map((x) => x.sym), a.k).toEqual(expect.arrayContaining(['Mg', 'Si']));
      if (d === 1) expect(liesAl(a.k).rein, a.k).toBeGreaterThanOrEqual(99);
    }
    expect(SERIE[6].aush).toBe('ja'); expect(SERIE[5].aush).toBe('nein');
  });
  it('NA S. 357: EN AC-42000 = Gruppe Al Si7Mg; Gussnummern passen zur Gruppe', () => {
    expect(AC_GRUPPE['42']).toBe('Al Si7Mg');
    for (const g of AL_GUSS) {
      const s = AC_GRUPPE[g.nr.slice(0, 2)].replace('Al ', '');
      expect(liesAl(g.k).anteile[0].sym, g.k).toBe(s.match(/^[A-Z][a-z]?/)![0]);
    }
    expect(liesAl('EN AC-Al Si12').art).toBe('guss');
  });
  it('TB S. 185: Mg-Knet F20 → R_m = 200 N/mm²', () => expect(rmAusF(20)).toBe(200));
});

describe('Kupfer', () => {
  it('FK S. 364: CuZn36Pb3 = 36 % Zn, 3 % Pb, Rest 61 % Cu', () => { const L = liesCu('CuZn36Pb3'); expect(L.anteile.map((a) => a.gehalt)).toEqual([36, 3]); expect(L.rest).toBe(61); });
  it('FK S. 364: CuZn38Mn1Al = 38 % Zn, 1 % Mn, wenig Al (kein Rest berechenbar)', () => { const L = liesCu('CuZn38Mn1Al'); expect(L.anteile[0].gehalt).toBe(38); expect(L.rest).toBeUndefined(); });
  it('NA S. 346: CuAl10Fe2-C ist Guss; Cu-ETP unlegiert', () => { expect(liesCu('CuAl10Fe2-C').guss).toBe(true); expect(liesCu('Cu-ETP').unlegiert).toBe('ETP'); });
  it('NA S. 347: CW617N = Knet, Zählnummer 617, Kupfer-Zink-Blei', () => {
    const N = liesCuNr('CW617N'); expect(N.form).toBe('W'); expect(N.zahl).toBe(617); expect(N.gruppe.name).toMatch(/Zink-Blei/);
    expect(CU.find((c) => c.nr === 'CW617N')!.k).toBe('CuZn40Pb2');
  });
  it('TB S. 187: Zählnummer liegt im Bereich der Gruppe, Knet-Buchstabe passt zur Zusammensetzung', () => {
    for (const c of CU) {
      const N = liesCuNr(c.nr);
      expect(N.zahl, c.k).toBeGreaterThanOrEqual(N.gruppe.von); expect(N.zahl, c.k).toBeLessThanOrEqual(N.gruppe.bis);
      expect(N.form, c.k).toBe(c.art === 'guss' ? 'C' : 'W');
      if (c.art === 'knet') expect(FAM_BUCHST[cuFamAus(c.k)], c.k).toContain(N.b);
    }
  });
  it('NA Tab. 348/1: R500 = Mindestzugfestigkeit 500 N/mm²; A007 = 7 %', () => {
    expect(liesCuZustand('R500')).toMatchObject({ b: 'R', wert: 500, unit: 'N/mm²' });
    expect(liesCuZustand('A007').wert).toBe(7);
  });
});

describe('Sinterwerkstoffe', () => {
  it('TB S. 191: Sint-A 10 = Klasse A, Ziffer 1 = Sinterstahl mit 1–5 % Cu', () => { const S = liesSint('Sint-A 10'); expect(S.klasse).toBe('A'); expect(S.z1).toBe(1); expect(S.rx).toBe(75); expect(S.gruppe).toMatch(/1 bis 5 % Cu/); });
  it('NA S. 362: SINT-D10 gleich gelesen wie Sint-D 10', () => expect(liesSint('SINT-D10')).toEqual(liesSint('Sint-D 10')));
  it('NA Tab. 363/1: Porenraum = 100 − R_x (A 25, B 20, C 15, D 10, E 6)', () => {
    for (const [k, p] of [['A', 25], ['B', 20], ['C', 15], ['D', 10], ['E', 6]] as const) expect(porenraum(S_KLASSE[k].rx)).toBe(p);
  });
  it('NA Tab. 364/2: Sint-D 10 hat 6,8 … 7,2 g/cm³, Sint-C 00 6,4 … 6,8 g/cm³', () => {
    const d = rhoSinter(S_KLASSE.D.rx, 7.85); expect(d).toBeGreaterThanOrEqual(6.8); expect(d).toBeLessThanOrEqual(7.2);
    const c = rhoSinter(S_KLASSE.C.rx, 7.87); expect(c).toBeGreaterThanOrEqual(6.4); expect(c).toBeLessThanOrEqual(6.8);
  });
  it('FK S. 367: Sinterstahl etwa 25 % unter der Schmelztemperatur liegt in 1000 … 1300 °C', () => { const t = 0.75 * STOFF.St.schmelz!; expect(t).toBeGreaterThanOrEqual(1000); expect(t).toBeLessThanOrEqual(1300); });
});
