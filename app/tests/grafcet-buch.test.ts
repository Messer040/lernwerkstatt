// Grafcet: Simulation gegen Buchbeispiele prüfen (Paket P53, 12.12.2026).
// Quellen: Tabellenbuch Metall S. 435 (Biegewerkzeug, Funktionsdiagramm), S. 440 (Förderband), S. 441 (Zeit-Transition 4s/X8, Transition 1),
// S. 442 (Aktionen mit Zeit), S. 443 (Schiebetür, gespeichert), S. 444 (parallele Verzweigung Rührwerk), S. 445 (alternative Verzweigung);
// Fachkunde Metall S. 571–575 (Hubeinrichtung, Förderanlage).
import { describe, expect, it } from 'vitest';
import { E, NICHT, ODER, UND } from '../src/faecher/steuerung/logik/logik';
import {
  ALT, EINS, PAR, S, T, aktivListe, ausgaenge, baue, bedText, bx, bz, dauerAn, einAus, ereignis, grafcetAus, k, kurz, setze, simuliere,
  start, stellungen, warte, type Ablauf,
} from '../src/faecher/steuerung/grafcet/grafcet';

const ab = (s: string): Ablauf => s.split(' ').map((g) => g.split(',') as Ablauf[number]);

describe('Grafcet: lineare Ablaufkette', () => {
  it('TB S. 440 Förderband: Transitionen (1) –SJ1*–BG1*–BG3, (2) –BG2, (3) –BG1, (4) –BG4, (5) –BG3', () => {
    const g = grafcetAus(ab('1+ 1- 2+ 2-'));
    expect(g.trans.map((t) => bedText(t.bed, 'tb', false))).toEqual(['–SJ1*–BG1*–BG3', '–BG2', '–BG1', '–BG4', '–BG3']);
    expect(g.schritte.map((s) => s.akt.map((a) => a.v).join())).toEqual(['', '–QM1-14', '–QM1-12', '–QM2-14', '–QM2-12']);
    expect(g.trans[4].nach).toEqual(['1']);
  });
  it('Schrittentwicklung: nur freigegebene Transitionen schalten', () => {
    const g = grafcetAus(ab('1+ 1- 2+ 2-'));
    const z = start(g);
    expect(aktivListe(z)).toEqual(['1']);
    ereignis(g, z, { '–BG1': 1, '–BG3': 1, '–BG2': 1 }); // ohne Start
    expect(aktivListe(z)).toEqual(['1']);
    ereignis(g, z, { '–SJ1': 1, '–BG1': 1, '–BG3': 1 });
    expect(aktivListe(z)).toEqual(['2']);
    ereignis(g, z, { '–BG4': 1 }); // nicht freigegeben
    expect(aktivListe(z)).toEqual(['2']);
    ereignis(g, z, { '–BG2': 1, '–BG3': 1 });
    expect(aktivListe(z)).toEqual(['3']);
  });
  it('FK S. 571–573 Hubeinrichtung –MM1+ –MM2+ –MM1– –MM2–: (2) –BG2, (3) –BG4, (4) –BG1, (5) –BG3', () => {
    const g = grafcetAus(ab('1+ 2+ 1- 2-'));
    expect(g.trans.slice(1).map((t) => bedText(t.bed, 'tb', false))).toEqual(['–BG2', '–BG4', '–BG1', '–BG3']);
    expect(kurz(ab('1+ 2+ 1- 2-'))).toBe('–MM1+ –MM2+ –MM1– –MM2–');
  });
  it('FK S. 571: Fachkunde schreibt UND mit «·»', () => {
    expect(bedText(bx(UND(E('–SJ2'), E('–SJ1'), E('–BG1'), E('–BG3'))), 'fk', false)).toBe('–SJ2 · –SJ1 · –BG1 · –BG3');
  });
});

describe('Grafcet: Weg-Schritt-Diagramm (TB S. 435)', () => {
  it('Biegewerkzeug –MM1+ –MM2+ –MM2– –MM1–: Stellungen an den Linien 1 … 5=1', () => {
    const st = stellungen(ab('1+ 2+ 2- 1-'));
    expect(st[1]).toEqual([0, 1, 1, 1, 0]);
    expect(st[2]).toEqual([0, 0, 1, 0, 0]);
  });
  it('Simulation der Anlage ergibt dieselben Stellungen und die Zykluszeit (Fahrzeit 1 s, Verweilen 2 s)', () => {
    const a = ab('1+ 2+ 2- 1-');
    const g = grafcetAus(a, { warten: { 1: 2 } });
    expect(bedText(g.trans[2].bed, 'tb', false)).toBe('2s/–BG4');
    const sp = simuliere(g, [1, 2], () => 1);
    expect(sp.stellung[1]).toEqual([0, 1, 1, 1, 0]);
    expect(sp.stellung[2]).toEqual([0, 0, 1, 0, 0]);
    expect(sp.zyklus).toBeCloseTo(6, 1);
  });
  it('gleichzeitige Bewegungen (TB S. 445, Schritt 5): eine Gruppe, Bedingung –BG1*–BG5', () => {
    const g = grafcetAus(ab('1+ 3+ 1-,3-'));
    expect(bedText(g.trans[3].bed, 'tb', false)).toBe('–BG1*–BG5');
    const sp = simuliere(g, [1, 3], (b) => (b.startsWith('3') ? 2 : 1));
    expect(sp.zyklus).toBeCloseTo(5, 1);
  });
});

describe('Grafcet: Zeit (TB S. 441–442)', () => {
  it('Transition 4s/X8: Schritt 9 erst nach 4 s', () => {
    const g = baue([S(8, [k('–MM1', 'Zyl. ausf.')], true), T(bz(4, 'X8')), S(9), T(EINS)]);
    const z = start(g);
    warte(g, z, {}, 3.9);
    expect(aktivListe(z)).toEqual(['8']);
    warte(g, z, {}, 0.1);
    expect(aktivListe(z)).toEqual(['8']); // 9 wird aktiv und schaltet mit «1» sofort zurück auf 8
    expect(z.geschaltet).toEqual(['1', '2']);
  });
  it('Aktion mit Verzögerung 4s/X9 und Zeitbegrenzung 4s/X11', () => {
    expect(dauerAn('verz', 4, 10)).toBe(6);
    expect(dauerAn('begr', 4, 10)).toBe(4);
    expect(dauerAn('begr', 4, 3)).toBe(3);
    const g = baue([S(9, [{ v: '–MB1', art: 'verz', t: 4 }, { v: '–MB2', art: 'begr', t: 4 }], true), T(bx(E('–SF1')))]);
    const z = start(g);
    expect(ausgaenge(g, z)).toMatchObject({ '–MB1': 0, '–MB2': 1 });
    warte(g, z, {}, 5);
    expect(ausgaenge(g, z)).toMatchObject({ '–MB1': 1, '–MB2': 0 });
  });
  it('Rührwerk 2s/–BG7/5s: Signal von 3 s bis 6 s → Motor von 5 s bis 11 s', () => {
    expect(einAus(2, 5, 3, 6, 20)).toEqual([5, 11]);
    expect(einAus(2, 0, 3, 6, 20)).toEqual([5, 6]);
    expect(einAus(2, 5, 3, 4, 20)).toBeNull();
  });
});

describe('Grafcet: gespeichert und Verzweigungen', () => {
  it('TB S. 443 Schiebetür: –MB1:=1 in Schritt 2, –MB1:=0 in Schritt 3, Transition 1 zurück', () => {
    const g = baue([
      S(1, [], true), T(bx(UND(E('–BG1'), E('–BG5'), ODER(E('–SF2'), E('–SF4'))))),
      S(2, [setze('–MB1', 1)]), T(bx(UND(E('–BG2'), E('–BG5'), ODER(E('–SF1'), E('–SF3'))))),
      S(3, [setze('–MB1', 0)]), T(EINS),
    ]);
    const z = start(g);
    ereignis(g, z, { '–BG1': 1, '–BG5': 1, '–SF2': 1 });
    expect(aktivListe(z)).toEqual(['2']);
    expect(ausgaenge(g, z)['–MB1']).toBe(1);
    ereignis(g, z, { '–BG2': 1, '–BG5': 1, '–SF3': 1 });
    expect(aktivListe(z)).toEqual(['1']); // 3 nur durchlaufen
    expect(ausgaenge(g, z)['–MB1']).toBe(0);
  });
  it('TB S. 444 parallele Verzweigung: nach –BG1 sind 3A und 3B aktiv, nach –BG2 Schritt 4', () => {
    const g = baue([
      S(1, [], true), T(bx(E('–SF1'))), S(2, [setze('–QM1', 1)]), T(bx(E('–BG1'))),
      PAR([S('3A', [setze('–MA1', 1)])], [S('3B', [setze('–QM1', 0), setze('–QM2', 1)])]),
      T(bx(E('–BG2'))), S(4, [setze('–MA1', 0), setze('–QM2', 0)]), T(EINS),
    ]);
    const z = start(g);
    ereignis(g, z, { '–SF1': 1 });
    ereignis(g, z, { '–BG1': 1 });
    expect(aktivListe(z)).toEqual(['3A', '3B']);
    expect(ausgaenge(g, z)).toMatchObject({ '–MA1': 1, '–QM1': 0, '–QM2': 1 });
    ereignis(g, z, { '–BG1': 1, '–BG2': 1 });
    expect(aktivListe(z)).toEqual(['1']);
    expect(ausgaenge(g, z)).toMatchObject({ '–MA1': 0, '–QM2': 0 });
  });
  it('TB S. 445 alternative Verzweigung: –BG8 dünn → 3A, –BG9 dick → 3B', () => {
    const mk = () => baue([
      S(1, [], true), T(bx(E('–SF1'))), S(2, [k('–MB1')]),
      ALT([T(bx(UND(E('–BG2'), E('–BG8')))), S('3A', [k('–MB4')]), T(bx(E('–BG3')))],
        [T(bx(UND(E('–BG2'), E('–BG9')))), S('3B', [k('–MB3')]), T(bx(E('–BG4')))]),
      S(4, [k('–MB5')]), T(bx(E('–BG6'))), S(5, [k('–MB2')]), T(bx(UND(E('–BG1'), E('–BG5')))),
    ]);
    for (const [sig, soll] of [['–BG8', '3A'], ['–BG9', '3B']]) {
      const g = mk(), z = start(g);
      ereignis(g, z, { '–SF1': 1 });
      ereignis(g, z, { '–BG2': 1, [sig]: 1 });
      expect(aktivListe(z)).toEqual([soll]);
    }
    expect(mk().trans.map((t) => t.n)).toEqual(['1', '2', '3', '4', '5', '6', '7']);
  });
  it('Zähler C:=C+1 bei jeder Aktivierung', () => {
    const g = baue([S(1, [], true), T(bx(E('–BG1'))), S(2, [setze('C', '+1')]), T(bx(NICHT(E('–BG1'))))]);
    const z = start(g);
    for (let i = 0; i < 3; i++) { ereignis(g, z, { '–BG1': 1 }); ereignis(g, z, { '–BG1': 0 }); }
    expect(z.sp.C).toBe(3);
  });
});
