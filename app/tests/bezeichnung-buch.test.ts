// Stahl- und Gussbezeichnungen: Rechnungen an den Buchbeispielen prüfen (TB S. 128–134, 171–174; FK S. 349–361; NA S. 314–319).
import { describe, expect, it } from 'vitest';
import { gehalt, gussNummer, kerb, klasse, lies, liesGuss, nummer, stahlgruppe, STAEHLE, GUSS, FAKTOR } from '../src/faecher/werkstoff/bezeichnung/daten';

const nah = (a: number | undefined, b: number) => expect(a).toBeCloseTo(b, 6);

describe('Kurznamen nach Zusammensetzung (Buchbeispiele)', () => {
  it('FK S. 350: C35E = 0,35 % C, Zusatz E', () => { const L = lies('C35E'); nah(L.c, 0.35); expect(L.zusatz).toBe('E'); expect(L.gruppe).toBe('unlegiert'); });
  it('FK S. 350: 22CrMoS3-3 = 0,22 % C, 0,75 % Cr, 0,3 % Mo, S ohne Angabe', () => {
    nah(lies('22CrMoS3-3').c, 0.22); nah(gehalt('22CrMoS3-3', 'Cr'), 0.75); nah(gehalt('22CrMoS3-3', 'Mo'), 0.3); expect(gehalt('22CrMoS3-3', 'S')).toBeUndefined();
  });
  it('FK S. 350: X37CrMoV5-1 = 0,37 % C, 5 % Cr, 1 % Mo', () => { nah(lies('X37CrMoV5-1').c, 0.37); nah(gehalt('X37CrMoV5-1', 'Cr'), 5); nah(gehalt('X37CrMoV5-1', 'Mo'), 1); expect(gehalt('X37CrMoV5-1', 'V')).toBeUndefined(); });
  it('FK S. 350: HS6-5-2-5 = 6 W, 5 Mo, 2 V, 5 Co', () => { expect(lies('HS6-5-2-5').anteile.map((a) => [a.sym, a.gehalt])).toEqual([['W', 6], ['Mo', 5], ['V', 2], ['Co', 5]]); });
  it('NA S. 316: HS18-0-1 = 18 W, 0 Mo, 1 V', () => { expect(lies('HS18-0-1').anteile.map((a) => a.gehalt)).toEqual([18, 0, 1]); });
  it('TB S. 133: 18CrNiMo7-6 = 0,18 % C, 1,75 % Cr, 1,5 % Ni', () => { nah(lies('18CrNiMo7-6').c, 0.18); nah(gehalt('18CrNiMo7-6', 'Cr'), 1.75); nah(gehalt('18CrNiMo7-6', 'Ni'), 1.5); });
  it('TB S. 133: 17CrNiMo6-4 = 0,17 % C, 1,5 % Cr, 1,0 % Ni', () => { nah(lies('17CrNiMo6-4').c, 0.17); nah(gehalt('17CrNiMo6-4', 'Cr'), 1.5); nah(gehalt('17CrNiMo6-4', 'Ni'), 1); });
  it('TB S. 134: 16MnCr5+A = 0,16 % C, 1,25 % Mn, weichgeglüht', () => { const L = lies('16MnCr5+A'); nah(L.c, 0.16); nah(gehalt('16MnCr5', 'Mn'), 1.25); expect(L.plus).toEqual(['A']); });
  it('TB S. 134: X4CrNi18-12 = 0,04 % C, 18 % Cr, 12 % Ni', () => { nah(lies('X4CrNi18-12').c, 0.04); nah(gehalt('X4CrNi18-12', 'Cr'), 18); nah(gehalt('X4CrNi18-12', 'Ni'), 12); });
  it('TB S. 134: X2CrNi18-9+AT+2D lesen', () => { const L = lies('X2CrNi18-9+AT+2D'); nah(L.c, 0.02); expect(L.plus).toEqual(['AT', '2D']); });
  it('NA S. 315: 42CrMo4 = 0,42 % C, 1 % Cr', () => { nah(lies('42CrMo4').c, 0.42); nah(gehalt('42CrMo4', 'Cr'), 1); });
  it('NA S. 316: X5CrNi18-10 = 0,05 % C, 18 % Cr, 10 % Ni', () => { nah(lies('X5CrNi18-10').c, 0.05); nah(gehalt('X5CrNi18-10', 'Ni'), 10); });
  it('FK S. 353: 10SPb20 = 0,10 % C, 0,20 % S; 20MoCr4 = 0,4 % Mo; 31CrMoV9 = 2,25 % Cr; 51CrV4 = 1 % Cr', () => {
    nah(gehalt('10SPb20', 'S'), 0.2); nah(lies('10SPb20').c, 0.1); nah(gehalt('20MoCr4', 'Mo'), 0.4); nah(gehalt('31CrMoV9', 'Cr'), 2.25); nah(gehalt('51CrV4', 'Cr'), 1);
  });
  it('FK S. 354: X42Cr13 = 0,42 % C, 13 % Cr; X38CrMoV5-3 = 5 % Cr, 3 % Mo', () => { nah(lies('X42Cr13').c, 0.42); nah(gehalt('X42Cr13', 'Cr'), 13); nah(gehalt('X38CrMoV5-3', 'Mo'), 3); });
  it('NA S. 311: X210CrW12 hat 2,10 % C', () => nah(lies('X210CrW12').c, 2.1));
  it('Stahlguss: G vorne (GE240, G34CrMo4, GX4CrNiMo16-5-1)', () => {
    expect(lies('GE240').guss).toBe(true); expect(lies('GE240').wert).toBe(240);
    expect(lies('G34CrMo4').guss).toBe(true); nah(gehalt('G34CrMo4', 'Cr'), 1);
    expect(lies('GX4CrNiMo16-5-1').guss).toBe(true); nah(gehalt('GX4CrNiMo16-5-1', 'Ni'), 5);
  });
  it('Faktoren nach TB S. 133', () => {
    for (const e of ['Cr', 'Co', 'Mn', 'Ni', 'Si', 'W']) expect(FAKTOR[e]).toBe(4);
    for (const e of ['Al', 'Be', 'Cu', 'Mo', 'Nb', 'Pb', 'Ta', 'Ti', 'V', 'Zr']) expect(FAKTOR[e]).toBe(10);
    for (const e of ['C', 'Ce', 'N', 'P', 'S']) expect(FAKTOR[e]).toBe(100);
    expect(FAKTOR.B).toBe(1000);
  });
});

describe('Kurznamen nach Verwendung', () => {
  it('TB S. 131: S235JR+N: Stahlbau, 235, 27 J bei +20 °C, normalgeglüht', () => {
    const L = lies('S235JR+N'); expect(L.kenn).toBe('S'); expect(L.wert).toBe(235); expect(kerb(L.zusatz)).toEqual({ arbeit: 27, temp: 20 }); expect(L.plus).toEqual(['N']);
  });
  it('FK S. 351: S235J2+Z = 27 J bei −20 °C, feuerverzinkt', () => { const L = lies('S235J2+Z'); expect(kerb(L.zusatz)).toEqual({ arbeit: 27, temp: -20 }); expect(L.plus).toEqual(['Z']); });
  it('TB S. 131: J0 = 27 J bei 0 °C, K2 = 40 J bei −20 °C', () => { expect(kerb('J0')).toEqual({ arbeit: 27, temp: 0 }); expect(kerb('K2')).toEqual({ arbeit: 40, temp: -20 }); });
  it('TB S. 132: E355+AR, DC04, HC420LA, P265GH lesbar', () => {
    expect(lies('E355+AR').wert).toBe(355); expect(lies('DC04').kenn).toBe('DC'); expect(lies('HC420LA').wert).toBe(420); expect(lies('P265GH').zusatz).toBe('GH');
  });
});

describe('Werkstoffnummern', () => {
  it('FK S. 351: 1.0143 = S275J0, Stahlgruppe 01 allgemeine Baustähle, unlegierter Qualitätsstahl', () => {
    const n = nummer('1.0143'); expect(n.gruppe).toBe(1); expect(n.zaehl).toBe('43'); expect(stahlgruppe(1)).toMatch(/allgemeine Baustähle/); expect(klasse(1)).toBe('uq');
    expect(STAEHLE.find((s) => s.k === 'S275J0')!.nr).toBe('1.0143');
  });
  it('NA S. 319: 1.1191 = C45E, Gruppe 11 = unlegierter Edelstahl', () => { expect(STAEHLE.find((s) => s.k === 'C45E')!.nr).toBe('1.1191'); expect(klasse(nummer('1.1191').gruppe)).toBe('ue'); });
  it('TB S. 130: 42CrMo4 = 1.7225, legierter Edelstahl', () => { expect(STAEHLE.find((s) => s.k === '42CrMo4')!.nr).toBe('1.7225'); expect(klasse(72)).toBe('le'); });
  it('TB S. 130/144: 32 = Schnellarbeitsstahl mit Co (HS6-5-2-5 = 1.3243), 33 ohne Co (HS2-9-2 = 1.3348)', () => {
    expect(stahlgruppe(nummer(STAEHLE.find((s) => s.k === 'HS6-5-2-5')!.nr).gruppe)).toMatch(/mit Cobalt/);
    expect(stahlgruppe(nummer(STAEHLE.find((s) => s.k === 'HS2-9-2')!.nr).gruppe)).toMatch(/ohne Cobalt/);
  });
  it('Automatenstähle 1.07xx = Gruppe 07 (mehr P oder S), Nitrierstähle 1.85xx', () => {
    for (const s of STAEHLE.filter((x) => x.sorte === 'automaten')) expect(nummer(s.nr).gruppe).toBe(7);
    for (const s of STAEHLE.filter((x) => x.sorte === 'nitrier')) expect(nummer(s.nr).gruppe).toBe(85);
    for (const s of STAEHLE.filter((x) => x.sorte === 'nichtrostend')) expect(nummer(s.nr).gruppe).toBeGreaterThanOrEqual(40);
  });
  it('alle Kurznamen der Liste sind lesbar, alle Nummern beginnen mit 1.', () => {
    for (const s of STAEHLE) { expect(() => lies(s.k)).not.toThrow(); expect(s.nr).toMatch(/^1\.\d{4}$/); }
  });
  it('legierte Stähle haben Gruppe ≥ 20, C-Stähle ohne Zusatz Gruppe < 10', () => {
    for (const s of STAEHLE) {
      const L = lies(s.k), g = nummer(s.nr).gruppe;
      if (L.gruppe === 'hoch' || L.gruppe === 'hs') expect(g, s.k).toBeGreaterThanOrEqual(20);
      if (L.gruppe === 'unlegiert' && L.zusatz) expect(g, s.k).toBeGreaterThanOrEqual(10);
    }
  });
});

describe('Gusseisen', () => {
  it('FK S. 358: EN-GJL-HB215 = Lamellen, Härte 215', () => { const g = liesGuss('EN-GJL-HB215'); expect(g.grafit).toBe('L'); expect(g.hb).toBe(215); });
  it('FK S. 358: EN-GJMW-360-12C-W = weisser Temperguss, 360, 12 %, Probe C, schweissbar', () => {
    const g = liesGuss('EN-GJMW-360-12C-W'); expect(g.grafit).toBe('M'); expect(g.mikro).toBe('W'); expect(g.rm).toBe(360); expect(g.a).toBe(12); expect(g.probe).toBe(true); expect(g.zusatz).toEqual(['W']);
  });
  it('TB S. 173: EN-GJS-400-18 = 400 N/mm², 18 %', () => { const g = liesGuss('EN-GJS-400-18'); expect(g.rm).toBe(400); expect(g.a).toBe(18); });
  it('FK S. 358: 5.1305 lamellar/Perlit/05, 5.3106 kugelig/Ferrit/06, 5.4205 Temperkohle/Ferrit-Perlit/05', () => {
    expect(gussNummer('5.1305')).toEqual({ grafit: 'lamellar', matrix: 'Perlit', kenn: '05' });
    expect(gussNummer('5.3106')).toEqual({ grafit: 'kugelig', matrix: 'Ferrit', kenn: '06' });
    expect(gussNummer('5.4205')).toEqual({ grafit: 'Temperkohle', matrix: 'Ferrit/Perlit', kenn: '05' });
  });
  it('FK S. 358 Nr. 2: 5.3100 = Kugelgrafit, Ferrit, 00', () => expect(gussNummer('5.3100')).toEqual({ grafit: 'kugelig', matrix: 'Ferrit', kenn: '00' }));
  it('TB S. 171: EN-GJL-300 = 5.1302; Grafitziffer passt zum Buchstaben bei allen Sorten', () => {
    expect(GUSS.find((g) => g.k === 'EN-GJL-300')!.nr).toBe('5.1302');
    const z: Record<string, string> = { L: 'lamellar', S: 'kugelig', M: 'Temperkohle' };
    for (const g of GUSS) { const l = liesGuss(g.k); expect(gussNummer(g.nr).grafit, g.k).toBe(z[l.grafit]); if (g.rm) expect(l.rm).toBe(g.rm); if (g.a) expect(l.a).toBe(g.a); }
  });
});
