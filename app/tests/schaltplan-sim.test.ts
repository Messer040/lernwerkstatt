// Simulation der Schaltpläne: typische Fehler müssen auffallen, gleichwertige Lösungen müssen gelten.
import { describe, expect, it } from 'vitest';
import type { Klemme, Leitung } from '../src/core/types';
import { pruefeSchaltplan, trefferKlemme } from '../src/core/schaltplan';
import { arbeitsluft, eingesetzt, leitung, schaltplan, type PlanDef } from '../src/faecher/steuerung/schaltung/plan';
import { Anlage, probelauf, type Schritt } from '../src/faecher/steuerung/schaltung/sim';
import type { TKontakt, TLast, TVentil, Teil } from '../src/faecher/steuerung/schaltung/teile';
import { direkt, zweiStellen } from '../src/faecher/steuerung/pneumatik-baukasten/einstieg';
import { selbsthaltung } from '../src/faecher/steuerung/elektropneumatik/einstieg';

const L = (...x: string[]): Leitung[] => x.map(leitung);
const lauf = (d: PlanDef, l: Leitung[], w: Record<string, string> = {}) => probelauf(eingesetzt(d, w), [...L(...(d.fest ?? [])), ...l], d.faelle);

describe('Schaltplan: Pneumatik', () => {
  it('Reihenfolge und Richtung der Leitungen sind egal', () => {
    expect(pruefeSchaltplan(L('–MM1.A > –SJ1.2', '–SJ1.1 > P'), {}, schaltplan(direkt)).ok).toBe(true);
  });
  it('2 und 4 vertauscht: Zylinder steht in Ruhe aussen', () => {
    const d = zweiStellen(false), l = L('–SJ1.2 > –KH1.l', '–SJ2.2 > –KH1.r', '–KH1.a > –QM1.L', '–QM1.2 > –MM1.A', '–QM1.4 > –MM1.B');
    const r = lauf(d, l, { '–KH1': 'oder' });
    expect(r.ok).toBe(false);
    expect(pruefeSchaltplan(l, { '–KH1': 'oder' }, schaltplan(d)).ok).toBe(false);
  });
  it('Eingänge der Verknüpfung getauscht gilt', () => {
    const u = pruefeSchaltplan(L('–SJ2.2 > –KH1.l', '–SJ1.2 > –KH1.r', '–KH1.a > –QM1.L', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'), { '–KH1': 'und' }, schaltplan(zweiStellen(true)));
    expect(u.ok).toBe(true);
    expect(u.msg).toContain('anders als die Musterlösung');
  });
  it('Zwei Ventile ohne Wechselventil zusammengeschlossen: Luft entweicht', () => {
    const r = lauf(zweiStellen(false), L('–SJ1.2 > –SJ2.2', '–SJ1.2 > –QM1.L', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'), { '–KH1': 'oder' });
    expect(r.ok).toBe(false);
    expect(r.zeilen.map((z) => z.text).join()).toContain('Luftverlust');
  });
  it('Stangenseite nicht angeschlossen: Zylinder kommt nicht zurück', () => {
    expect(lauf(zweiStellen(true), L('–SJ1.2 > –KH1.l', '–SJ2.2 > –KH1.r', '–KH1.a > –QM1.L', '–QM1.4 > –MM1.A'), { '–KH1': 'und' }).ok).toBe(false);
  });
});

describe('Schaltplan: Elektrik', () => {
  const soll = schaltplan(selbsthaltung).soll;
  it('Musterlösung fährt aus und zurück', () => expect(lauf(selbsthaltung, soll).ok).toBe(true));
  it('ohne Haltekontakt: fällt beim Loslassen ab', () => {
    const r = lauf(selbsthaltung, soll.filter((l) => !l.includes('KF1a.u')));
    expect(r.ok).toBe(false);
    expect(r.zeilen[0].text).toMatch(/–SF1 kurz gedrückt/);
  });
  it('Magnet direkt an 24 V: Kurzschluss gibt es nicht, aber der Zylinder bleibt aussen', () => expect(lauf(selbsthaltung, [...soll, leitung('–MB1.o > +')]).ok).toBe(false));
  it('24 V auf 0 V wird als Kurzschluss gemeldet', () => expect(lauf(selbsthaltung, [...soll, leitung('+ > -')]).zeilen[0].text).toContain('Kurzschluss'));
  it('Öffner überbrückt: Zylinder bleibt draussen', () => expect(lauf(selbsthaltung, [...soll, leitung('–BG2.o > –BG2.u')]).ok).toBe(false));
  it('Haltekontakt mit eigener Zuleitung über –SF1 oben gilt', () => {
    const l = L('–SF1.u > –BG2.o', '–BG2.u > –KF1.o', 'KF1a.o > –SF1.o', 'KF1a.u > –BG2.o', 'KF1b.o > KF1a.o', 'KF1b.u > –MB1.o');
    expect(pruefeSchaltplan(l, {}, schaltplan(selbsthaltung)).ok).toBe(true);
  });
});

// ---- Kleine Testpläne: Jeder prüft eine Regel der Simulation ----
const P0 = { x: 0, y: 0 };
const quelle: Teil = { t: 'quelle', x: 0, x2: 100, y: 0 }, netz: Teil = { t: 'netz', x: 0, x2: 100, yo: 0, yu: 100 };
const zyl = (o: object = {}): Teil => ({ t: 'zyl', n: 'Z', ...P0, ...o });
const taste = (n: string): TVentil => ({ t: 'ventil', n, ...P0, art: '3/2', links: 'druckknopf', rechts: 'feder' });
const stell = (rechts: TVentil['rechts'], o: Partial<TVentil> = {}): TVentil => ({ t: 'ventil', n: 'Q', ...P0, art: '5/2', links: 'pneu', rechts, ...o });
const kon = (n: string, art: 's' | 'o' = 's', id = n): TKontakt => ({ t: 'kontakt', n, id, ...P0, art });
const last = (n: string, art: TLast['art'], rueck = false): TLast => ({ t: 'last', n, ...P0, art, rueck });
const HAUPT = ['P > Q.1', 'Q.4 > Z.A', 'Q.2 > Z.B'];
const start = (teile: Teil[], l: string[]) => { const a = new Anlage(teile, L(...l)); return { a, vor: a.laufe(), z: () => a.z.zyl.get('Z'), tu: (s: Schritt) => a.schritt(s), an: (n: string) => a.z.last.has(n) || a.z.relais.has(n) }; };

describe('Schaltplan-Simulation: Pneumatik', () => {
  it('Wechselventil: jedes Signal allein genügt, beide zusammen auch', () => {
    for (const d of [['S1'], ['S2'], ['S1', 'S2']]) {
      const p = start([quelle, zyl(), stell('feder'), { t: 'kh', n: 'K', ...P0, art: 'oder' }, taste('S1'), taste('S2')], [...HAUPT, 'P > S1.1', 'P > S2.1', 'S1.2 > K.l', 'S2.2 > K.r', 'K.a > Q.L']);
      expect(p.z()).toBe(0); expect(p.tu({ druecke: d }).stoerung).toBeUndefined(); expect(p.z()).toBe(1);
      p.tu({ los: d }); expect(p.z()).toBe(0);
    }
  });
  it('Zweidruckventil und Ventile in Reihe: nur beide zusammen, egal welche Taste zuerst losgelassen wird', () => {
    const und = start([quelle, zyl(), stell('feder'), { t: 'kh', n: 'K', ...P0, art: 'und' }, taste('S1'), taste('S2')], [...HAUPT, 'P > S1.1', 'P > S2.1', 'S1.2 > K.l', 'S2.2 > K.r', 'K.a > Q.L']);
    const reihe = start([quelle, zyl(), stell('feder'), taste('S1'), taste('S2')], [...HAUPT, 'P > S1.1', 'S1.2 > S2.1', 'S2.2 > Q.L']);
    for (const p of [und, reihe]) for (const [x, y] of [['S1', 'S2'], ['S2', 'S1']]) {
      p.tu({ druecke: [x] }); expect(p.z()).toBe(0);
      p.tu({ druecke: [y] }); expect(p.z()).toBe(1);
      p.tu({ los: [x] }); expect(p.z()).toBe(0);
      p.tu({ los: [y] }); expect(p.z()).toBe(0);
    }
  });
  it('Druck von hinten auf den Ausgang der Verknüpfung: Luft entweicht rückwärts', () => {
    for (const art of ['und', 'oder'] as const) {
      const p = start([quelle, zyl(), stell('feder'), { t: 'kh', n: 'K', ...P0, art }, taste('S1'), taste('S2')], [...HAUPT, 'P > S1.1', 'P > S2.1', 'S1.2 > K.l', 'S2.2 > K.r', 'K.a > Q.L', 'Z.A > Q.L']);
      expect(p.tu({ druecke: ['S1', 'S2'] }).stoerung).toBeUndefined();
      expect(p.tu({ los: ['S1', 'S2'] }).stoerung).toContain('rückwärts durch K');
    }
  });
  it('Impulsventil: speichert, bei 14 und 12 zusammen bleibt es stehen', () => {
    const p = start([quelle, zyl(), stell('pneu'), taste('S1'), taste('S2')], [...HAUPT, 'P > S1.1', 'P > S2.1', 'S1.2 > Q.L', 'S2.2 > Q.R']);
    p.tu({ tippe: ['S1'] }); expect(p.z()).toBe(1);
    p.tu({ druecke: ['S1'] }); p.tu({ druecke: ['S2'] }); expect(p.z()).toBe(1);
    p.tu({ los: ['S1'] }); expect(p.z()).toBe(0);
    p.tu({ druecke: ['S1'] }); expect(p.z()).toBe(0); // jetzt war 12 zuerst da
  });
  it('Steuerluft bleibt eingesperrt, wenn sie nicht entweichen kann (2/2-Ventil als Signal)', () => {
    const p = start([quelle, zyl(), stell('feder'), { ...taste('S1'), art: '2/2' }], [...HAUPT, 'P > S1.1', 'S1.2 > Q.L']);
    expect(p.z()).toBe(0);
    p.tu({ druecke: ['S1'] }); p.tu({ los: ['S1'] }); expect(p.z()).toBe(1);
  });
  it('einfachwirkend: Feder schiebt zurück, sobald 2 entlüftet ist', () => {
    const p = start([quelle, zyl({ ew: true }), taste('S1')], ['P > S1.1', 'S1.2 > Z.A']);
    p.tu({ druecke: ['S1'] }); expect(p.z()).toBe(1);
    p.tu({ los: ['S1'] }); expect(p.z()).toBe(0);
  });
  it('1 und 2 am Signalventil vertauscht: Luft entweicht über 3', () => {
    expect(start([quelle, zyl({ ew: true }), taste('S1')], ['P > S1.2', 'S1.1 > Z.A']).vor.stoerung).toContain('Luftverlust');
  });
  it('Druck auf beiden Seiten: Der Zylinder fährt aus (Differenzfläche)', () => {
    expect(start([quelle, zyl()], ['P > Z.A', 'P > Z.B']).z()).toBe(1);
  });
  it('Drossel in allen Lagen', () => {
    const wirkung = (seite: 'A' | 'B' | '1', um: boolean, dreh: boolean) => {
      const [o, u] = dreh ? ['D.u', 'D.o'] : ['D.o', 'D.u'];
      const p = start([quelle, zyl(), stell('feder', { links: 'druckknopf' }), { t: 'drossel', n: 'D', ...P0, um }], [
        ...(seite === '1' ? [`P > ${u}`, `${o} > Q.1`] : ['P > Q.1']), ...(seite === 'A' ? [`Q.4 > ${u}`, `${o} > Z.A`] : ['Q.4 > Z.A']), ...(seite === 'B' ? [`Q.2 > ${u}`, `${o} > Z.B`] : ['Q.2 > Z.B'])]);
      return [p.tu({ druecke: ['Q'] }).drossel.get('Z')!['+'], p.tu({ los: ['Q'] }).drossel.get('Z')!['-']];
    };
    expect(wirkung('A', false, false)).toEqual([undefined, 'ab']);
    expect(wirkung('A', true, false)).toEqual(['zu', undefined]);
    expect(wirkung('B', false, false)).toEqual(['ab', undefined]);
    expect(wirkung('B', true, false)).toEqual([undefined, 'zu']);
    expect(wirkung('B', false, true)).toEqual(wirkung('B', true, false)); // verkehrt angeschlossen = umgekehrt eingebaut
    expect(wirkung('1', true, false)).toEqual(['zu', 'zu']);
    expect(wirkung('1', false, false)).toEqual([undefined, undefined]);
  });
  it('Endlage in Reihe mit dem Dauersignal pendelt, ohne Endlage hinten bleibt der Kolben vorne', () => {
    const rolle = (n: string): Teil => ({ ...taste(n), links: 'rolle' });
    const teile = [quelle, zyl({ bg: ['B1', 'B2'] }), stell('pneu'), taste('S1'), rolle('B1'), rolle('B2')];
    const mit = start(teile, [...HAUPT, 'P > S1.1', 'S1.2 > B1.1', 'B1.2 > Q.L', 'P > B2.1', 'B2.2 > Q.R']);
    expect(mit.tu({ druecke: ['S1'] }).dauernd).toBe(true);
    const ohne = start(teile, [...HAUPT, 'P > S1.1', 'S1.2 > Q.L', 'P > B2.1', 'B2.2 > Q.R']);
    ohne.tu({ druecke: ['S1'] }); expect(ohne.z()).toBe(1);
    ohne.tu({ los: ['S1'] }); expect(ohne.z()).toBe(0);
  });
});

describe('Schaltplan-Simulation: Elektrik', () => {
  const RELAIS = [netz, last('K', 'relais'), kon('S1'), kon('S0', 'o'), kon('K', 's', 'Ka')];
  it('Selbsthaltung dominierend löschend und dominierend setzend', () => {
    const loe = start(RELAIS, ['+ > S0.o', 'S0.u > S1.o', 'S0.u > Ka.o', 'S1.u > K.o', 'Ka.u > K.o', 'K.u > -']);
    const setz = start(RELAIS, ['+ > S1.o', '+ > S0.o', 'S0.u > Ka.o', 'Ka.u > K.o', 'S1.u > K.o', 'K.u > -']);
    for (const p of [loe, setz]) { p.tu({ tippe: ['S1'] }); expect(p.an('K')).toBe(true); p.tu({ tippe: ['S0'] }); expect(p.an('K')).toBe(false); }
    loe.tu({ druecke: ['S1', 'S0'] }); expect(loe.an('K')).toBe(false);
    setz.tu({ druecke: ['S1', 'S0'] }); expect(setz.an('K')).toBe(true);
  });
  it('Zeitrelais: anzugverzögert erst nach dauerndem Signal, abfallverzögert hält nach', () => {
    const teile = (r: boolean): Teil[] => [quelle, netz, zyl(), stell('feder', { links: 'magnet', mb: ['M'] }), last('M', 'magnet'), last('K', 'zeit', r), kon('S1'), kon('K', 's', 'Ka')];
    const l = [...HAUPT, '+ > S1.o', 'S1.u > K.o', 'K.u > -', '+ > Ka.o', 'Ka.u > M.o', 'M.u > -'];
    const an = start(teile(false), l);
    expect(an.tu({ tippe: ['S1'] }).weg.get('Z')).toEqual([0]);
    an.tu({ druecke: ['S1'] }); expect(an.z()).toBe(1); an.tu({ los: ['S1'] }); expect(an.z()).toBe(0);
    const ab = start(teile(true), l);
    expect(ab.tu({ tippe: ['S1'] }).weg.get('Z')).toEqual([0, 1, 0]);
    ab.tu({ druecke: ['S1'] }); expect(ab.z()).toBe(1);
  });
  it('Kurzschluss nur im gedrückten Zustand fällt auf', () => {
    const p = start([netz, kon('S1'), last('H', 'leuchte')], ['+ > S1.o', 'S1.u > H.o', 'H.u > -', 'S1.u > -']);
    expect(p.vor.stoerung).toBeUndefined();
    expect(p.tu({ druecke: ['S1'] }).stoerung).toContain('Kurzschluss');
  });
  it('Kriechweg: Strom fliesst auch rückwärts durch Kontakte', () => {
    // H2 soll nur mit S2 leuchten. Der Querkontakt K1 (hier S3) verbindet beide Strompfade.
    const p = start([netz, kon('S1'), kon('S2'), kon('S3'), last('H1', 'leuchte'), last('H2', 'leuchte')], ['+ > S1.o', '+ > S2.o', 'S1.u > H1.o', 'S2.u > H2.o', 'S2.u > S3.o', 'S3.u > H1.o', 'H1.u > -', 'H2.u > -']);
    p.tu({ druecke: ['S1'] }); expect([p.an('H1'), p.an('H2')]).toEqual([true, false]);
    p.tu({ druecke: ['S3'] }); expect(p.an('H2')).toBe(true);
  });
  it('zwei Verbraucher in Reihe: keiner bekommt 24 V', () => {
    const p = start([netz, last('H1', 'leuchte'), last('H2', 'leuchte')], ['+ > H1.o', 'H1.u > H2.o', 'H2.u > -']);
    expect([p.an('H1'), p.an('H2')]).toEqual([false, false]);
  });
  it('gegenseitige Verriegelung, beide zugleich gedrückt: genau eines zieht an, kein Flattern', () => {
    const p = start([netz, kon('S1'), kon('S2'), kon('K2', 'o', 'K2o'), kon('K1', 'o', 'K1o'), last('K1', 'relais'), last('K2', 'relais')], ['+ > S1.o', 'S1.u > K2o.o', 'K2o.u > K1.o', 'K1.u > -', '+ > S2.o', 'S2.u > K1o.o', 'K1o.u > K2.o', 'K2.u > -']);
    expect(p.tu({ druecke: ['S1', 'S2'] }).stoerung).toBeUndefined();
    expect(Number(p.an('K1')) + Number(p.an('K2'))).toBe(1);
  });
  it('Relais über den eigenen Öffner flattert', () => {
    expect(start([netz, last('K', 'relais'), kon('K', 'o', 'Ko')], ['+ > Ko.o', 'Ko.u > K.o', 'K.u > -']).vor.stoerung).toContain('flattert');
  });
});

describe('Schaltplan: Probelauf', () => {
  const teile: Teil[] = [quelle, netz, zyl(), stell('feder', { links: 'magnet', mb: ['M'] }), last('M', 'magnet'), kon('S1'), kon('S2')];
  const parallel = ['+ > S1.o', '+ > S2.o', 'S1.u > M.o', 'S2.u > M.o', 'M.u > -'];
  it('kurzes Zucken gilt nicht als «bleibt eingefahren»', () => {
    const r = probelauf(teile, L(...HAUPT, ...parallel), [{ schritte: [{ tippe: ['S1'], weg: { Z: [0] } }] }]);
    expect(r.ok).toBe(false);
    expect(r.zeilen[0].text).toContain('kehrt vor der Endlage um');
  });
  it('Zittern an der hinteren Endlage gilt nicht als Pendeln', () => {
    const t = teile.map((x) => (x.t === 'zyl' ? { ...x, bg: ['S2', 'B2'] as [string, string] } : x));
    expect(probelauf(t, L(...HAUPT, '+ > S1.o', 'S1.u > S2.o', 'S2.u > M.o', 'M.u > -'), [{ schritte: [{ druecke: ['S1'], weg: { Z: 'dauernd' } }] }]).ok).toBe(false);
  });
  it('Leitung zwischen Strom und Druckluft fällt auf', () => {
    for (const l of ['+ > P', 'P > M.o', 'Z.A > S1.u', 'Q.2 > -']) {
      const r = probelauf(teile, L(...HAUPT, ...parallel, l), [{ schritte: [{ druecke: ['S1'], dann: { Z: 1 } }] }]);
      expect(r.ok, l).toBe(false);
      expect(r.zeilen[0].text).toContain('Luft- und Stromleitung sind verbunden.');
    }
  });
  it('vorZeit prüft den Zustand, bevor das erste Zeitrelais abläuft', () => {
    const t: Teil[] = [netz, kon('S1'), last('K', 'zeit'), kon('K', 's', 'Ka'), last('H', 'leuchte')], l = ['+ > S1.o', 'S1.u > K.o', 'K.u > -', '+ > Ka.o', 'Ka.u > H.o', 'H.u > -'];
    const faelle = (v: 0 | 1) => [{ schritte: [{ druecke: ['S1'], vorZeit: { H: v }, dann: { H: 1 as const } }] }];
    expect(probelauf(t, L(...l), faelle(0)).ok).toBe(true);
    expect(probelauf(t, L(...l), faelle(1)).zeilen[0].text).toContain('Soll: vor Ablauf der Zeit: H ist ein. Ist: H ist aus');
    // Leuchte direkt am Taster: am Schluss ein, aber zu früh
    expect(probelauf(t, L(...l, 'S1.u > H.o'), faelle(0)).ok).toBe(false);
    // Zeitrelais nicht angeschlossen
    expect(probelauf(t, L(...l.filter((x) => x !== 'K.u > -'), 'S1.u > H.o'), faelle(0)).zeilen[0].text).toContain('kein Zeitrelais läuft');
  });
  it('Zylinder fährt schon beim Einschalten aus: falsch, auch wenn kein Fall danach fragt', () => {
    const d: PlanDef = { hoehe: 100, teile, soll: [...HAUPT, '+ > S1.o', 'S1.u > M.o', 'M.u > -'], faelle: [{ schritte: [{ druecke: ['S1'], dann: { Z: 1 } }] }] };
    const a = schaltplan(d);
    expect(a.probe!(a.soll, {}).ok).toBe(true);
    const r = a.probe!([...a.soll, leitung('S1.o > S1.u')], {});
    expect(r.ok).toBe(false);
    expect(r.zeilen[0].text).toContain('Grundstellung');
  });
  it('Kurzschluss beim Halten fällt auf, auch wenn die Fälle ihn nicht zeigen', () => {
    const t: Teil[] = [netz, kon('S1'), kon('S2'), last('H', 'leuchte')];
    const d: PlanDef = { hoehe: 100, teile: t, soll: ['+ > S1.o', 'S1.u > H.o', 'H.u > -', 'S2.o > S1.u', 'S2.u > H.o'], faelle: [{ schritte: [{ druecke: ['S1'], dann: { H: 1 } }] }, { schritte: [{ druecke: ['S2'], dann: { H: 0 } }] }] };
    const a = schaltplan(d);
    expect(a.probe!(a.soll, {}).ok).toBe(true);
    // S2 liegt zwischen 24 V und 0 V, wenn beide gehalten werden
    const r = a.probe!(L('+ > S1.o', 'S1.u > H.o', 'H.u > -', 'S2.o > S1.u', 'S2.u > -'), {});
    expect(r.ok).toBe(false);
    expect(r.zeilen[r.zeilen.length - 1].text).toContain('S1 und S2 gedrückt. Kurzschluss');
  });
});

describe('Anschluss antippen', () => {
  const k: Klemme[] = [{ id: '+', name: '+24 V', x: 20, x2: 300, y: 40, ri: 'u' }, { id: 'S.o', name: '–SF1 oben', x: 100, y: 65, ri: 'o' }, { id: 'S.u', name: '–SF1 unten', x: 100, y: 113, ri: 'u' }];
  it('nimmt den Nachbarn, wenn man knapp neben den gewählten Anschluss tippt', () => {
    expect(trefferKlemme(k, 100, 54, 34)?.id).toBe('S.o');
    expect(trefferKlemme(k, 100, 54, 34, 'S.o')?.id).toBe('+');
  });
  it('hebt die Auswahl auf, wenn man genau darauf tippt oder kein Nachbar nah ist', () => {
    expect(trefferKlemme(k, 102, 63, 34, 'S.o')?.id).toBe('S.o');
    expect(trefferKlemme(k, 115, 113, 34, 'S.u')?.id).toBe('S.u');
  });
});

describe('Luft für den Zylinder', () => {
  const teile: Teil[] = [
    { t: 'zyl', n: '–MM1', x: 200, y: 40 },
    { t: 'ventil', n: '–QM1', x: 200, y: 190, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 60, y: 320, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 40, x2: 400, y: 450 },
  ];
  const l = (...x: string[]) => x.map(leitung), basis = ['P > –SJ1.1', 'P > –QM1.1', '–SJ1.2 > –QM1.L'];
  it('ist gut, wenn sie vom Stellglied kommt', () => {
    expect(arbeitsluft(teile, l(...basis, '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'))).toEqual([]);
  });
  it('meldet den Zylinder an der Steuerleitung und an der Druckquelle', () => {
    expect(arbeitsluft(teile, l(...basis, '–SJ1.2 > –MM1.A', '–QM1.2 > –MM1.B')).map((x) => x.id)).toEqual(['–MM1.A']);
    expect(arbeitsluft(teile, l(...basis, '–QM1.4 > –MM1.A', 'P > –MM1.B')).map((x) => x.id)).toEqual(['–MM1.B']);
  });
});
