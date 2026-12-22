// Bild-Erklärung im Prüfungsstil: Probetest «Gemischte Schaltungen» (ptg1–ptg10).
import type { SchrittMap } from '../../../core/erklaerung';
import { gegGes, hebe, type Bild } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { EF, V, ma, nz, om, plan, rz, summe, zus, type Zeile } from './erklaerung-hilfe';
import { P, R, S, Sch, par, vereinfache } from './netz';

const leer = { w: '' };
const La = (n: string, o: { i?: string; w?: string; u?: string } = {}) => R(n, undefined, { typ: 'lampe', w: '', ...o });

/** ptg2: Bild und Begründung zu jeder Aussage. Gleiche Reihenfolge wie AUSSAGEN in klausur.ts (p.idx). */
const SCHAU: { bild: (n: typeof ptg2) => Bild; cap: string }[] = [
  { bild: (n) => hebe(plan(n({ i1: 'I_1 = I' }), { U: 'U', I: 'I' }), 'I_1 = I'), cap: '«Durch R_1 fliesst der Gesamtstrom.» Vor R_1 gibt es keinen Abzweig. Der ganze Strom muss hindurch. <b>Richtig.</b>' },
  { bild: (n) => hebe(plan(n({ u2: 'U_2 = U_3' }), { U: 'U', I: 'I' }), 'U_2 = U_3'), cap: '«An R_2 und R_3 liegt dieselbe Spannung.» Beide beginnen am linken Knoten und enden am rechten Knoten. <b>Richtig.</b>' },
  { bild: (n) => nz(hebe(plan(n({ i1: 'I_1' }), { U: 'U', I: 'I' }), 'I_1', 'I_2', 'I_3'), 'I_1 = I_2 + I_3'), cap: '«I_1 ist so gross wie I_2 und I_3 zusammen.» Was in den Knoten hineinfliesst, fliesst auch wieder hinaus. <b>Richtig.</b>' },
  { bild: () => nz(plan(S(R('R_1', undefined, leer), R('R_23', undefined, { typ: 'ersatz', w: '' })), { U: 'U', I: 'I' }), 'R = R_1 + R_23'), cap: '«Der Gesamtwiderstand ist grösser als R_1.» Fasse R_2 und R_3 zu R_23 zusammen. Dann kommt zu R_1 noch etwas dazu. <b>Richtig.</b>' },
  { bild: (n) => nz(hebe(plan(n({ u1: 'U_1', u2: 'U_2' }), { U: 'U', I: 'I' }), 'U_1', 'U_2'), 'U = U_1 + U_2'), cap: '«An R_1 und R_2 liegt immer dieselbe Spannung.» Sie haben nur einen Knoten gemeinsam. Sie teilen sich U. <b>Falsch.</b>' },
  { bild: (n) => hebe(plan(n({ i1: 'I_1' }), { U: 'U', I: 'I' }), 'I_1', 'I_2'), cap: '«R_1 und R_2 liegen in Reihe.» In Reihe heisst: überall derselbe Strom. Hier zweigt dazwischen I_3 ab. I_1 und I_2 sind verschieden. <b>Falsch.</b>' },
  { bild: () => nz(plan(S(R('R_1', undefined, leer), P(R('R_2', undefined, { w: '', hl: true }), R('R_3', undefined, { w: '', hl: true }))), { U: 'U', I: 'I' }), 'R_23 = R_2 · R_3 : (R_2 + R_3)', 'R = R_1 + R_23'), cap: '«R ist die Summe R_1 + R_2 + R_3.» Das gälte nur, wenn alle in Reihe liegen. R_2 und R_3 sind aber parallel. <b>Falsch.</b>' },
  { bild: () => plan(S(R('R_1', undefined, leer), R('R_2', undefined, { w: '', i: 'I_2' })), { U: 'U', I: 'I' }), cap: '«Ohne R_3 fliesst durch R_1 kein Strom mehr.» Zeichne die Schaltung ohne R_3. Der Weg über R_2 ist noch geschlossen. Es fliesst Strom, nur weniger. <b>Falsch.</b>' },
];
function ptg2(t: { i1?: string; u1?: string; u2?: string } = {}) {
  return S(R('R_1', undefined, { w: '', i: t.i1, u: t.u1 }), { ...P(R('R_2', undefined, { w: '', i: 'I_2' }), R('R_3', undefined, { w: '', i: 'I_3' })), u: t.u2 });
}

export const PROBE: SchrittMap = {
  ptg1: (p) => {
    const [a, b, c, d] = (p.n as number[]).map((x) => `R_${x}`);
    const r = (n: string, o: { hl?: boolean; i?: string } = {}) => R(n, undefined, { w: '', ...o });
    const n = (h: string[] = []) => S(r(a, { hl: h.includes(a) }), P(S(r(b, { hl: h.includes(b) }), r(c, { hl: h.includes(c) })), r(d, { hl: h.includes(d) })));
    const bc = 'R_' + [...(p.n as number[]).slice(1, 3)].sort().join('');
    return EF([
      ['Nicht auf die Lage im Bild achten, sondern auf die Knoten. Frag dich bei jedem Paar: Kommt dazwischen ein Knoten? Hängen beide an denselben zwei Knoten?', plan(n())],
      [`a) Geh von ${b} zu ${c}. Dazwischen ist kein Knoten. Der Strom kann nirgends weg. Durch beide fliesst derselbe Strom: <b>in Reihe</b>.`, plan(n([b, c]))],
      [`b) Fass ${b} und ${c} in Gedanken zu einem Widerstand zusammen. Diese Gruppe und ${d} beginnen am selben Knoten und enden am selben Knoten: <b>parallel</b>.`, plan(S(r(a), P(R(bc, undefined, { typ: 'ersatz', w: '' }), r(d, { hl: true }))))],
      [`c) Geh von ${a} zu ${d}. Dazwischen liegt ein Knoten, dort zweigt Strom ab. Also nicht in Reihe.`, plan(S(r(a, { i: 'I' }), P(S(r(b, { i: b.replace('R', 'I') }), r(c)), r(d, { i: d.replace('R', 'I') }))))],
      [`c) Parallel sind sie auch nicht. Sie berühren sich nur an <b>einem</b> Knoten, es bräuchte zwei. Darum ist «weder noch» richtig.`, plan(n([a, d]))],
      [`Merke: ${a} liegt in Reihe zur <b>ganzen</b> Parallelgruppe, nicht zu einem einzelnen Widerstand darin.`, plan(S(r(a), R('R_' + [...(p.n as number[]).slice(1)].sort().join(''), undefined, { typ: 'ersatz', w: '' })))],
    ]);
  },

  ptg2: (p) => EF([
    ['Fahr mit dem Finger von plus nach minus. Zuerst kommt R_1. Dann teilt sich der Weg auf R_2 und R_3. Danach treffen sich die Wege wieder.', plan(ptg2(), { U: 'U', I: 'I' })],
    ...(p.idx as number[]).map((i, n): Zeile => [`${'abcd'[n]}) ${SCHAU[i].cap}`, SCHAU[i].bild(ptg2)]),
    ['Trick: Prüfe jede Aussage mit zwei Regeln. In Reihe ist der <b>Strom</b> gleich. Parallel ist die <b>Spannung</b> gleich.', nz(plan(ptg2(), { U: 'U', I: 'I' }), 'Reihe: I gleich', 'parallel: U gleich')],
  ]),

  ptg3: (p) => {
    const x = p.a + p.b, y = p.c + p.e, g = par(x, y);
    const n = P(S(R('R_1', p.a), R('R_2', p.b)), S(R('R_3', p.c), R('R_4', p.e)));
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}`, 'a) R_12, b) R_34, c) R'), plan(n)],
      ...zus(n, [
        'Beginne innen. Im oberen Zweig ist zwischen R_1 und R_2 kein Knoten. Sie liegen in Reihe. R_1 und R_3 darfst du noch nicht zusammenfassen: Sie haben nur einen Knoten gemeinsam.',
        'Im unteren Zweig ist es gleich. Auch zwischen R_3 und R_4 zweigt nichts ab: in Reihe.',
        'Jetzt hängen R_12 und R_34 an denselben zwei Knoten. Das ist parallel: Produkt durch Summe.',
      ], {}, ['a) ', 'b) ', 'c) ']),
      [`Kontrolle: R muss kleiner sein als der kleinste Zweig (${om(Math.min(x, y))}), aber grösser als dessen Hälfte (${om(Math.min(x, y) / 2)}). ${om(g)} passt.`, plan(n)],
    ]);
  },

  ptg4: (p) => {
    const g = par(p.a, p.b), re = g + p.c, i = p.U / re, u3 = i * p.c, u12 = p.U - u3, i1 = u12 / p.a, i2 = u12 / p.b;
    const o = { U: `U = ${p.U} V`, I: 'I = ?' }, oi = { ...o, I: `I = ${ma(i)}` };
    const n = (t: { hl?: boolean; i1?: string; i2?: string; u3?: string; u12?: string } = {}) =>
      S({ ...P(R('R_1', p.a, { hl: t.hl, i: t.i1 }), R('R_2', p.b, { hl: t.hl, i: t.i2 })), u: t.u12 }, R('R_3', p.c, { u: t.u3 }));
    const e = (a?: string, b?: string) => S(R('R_12', g, { typ: 'ersatz', u: a }), R('R_3', p.c, { u: b }));
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, U = ${p.U} V`, 'a) R, b) I, c) U_3, d) I_1'), plan(n({ i1: 'I_1 = ?', u3: 'U_3 = ?' }), o)],
      ['a) R_1 und R_2 hängen an denselben zwei Knoten: parallel. Danach treffen sich die Wege, und alles fliesst durch R_3.', plan(n({ hl: true }), o)],
      [`a) ${eq(`R_12 = ${om(p.a)} · ${om(p.b)} : ${om(p.a + p.b)} = ${om(g)}`)}. R_3 kommt in Reihe dazu: ${eq(`R = ${om(g)} + ${om(p.c)} = ${om(re)}`)}`, rz(plan(e(), o), `R_12 = ${om(p.a)} · ${om(p.b)} : ${om(p.a + p.b)} = ${om(g)}`, `R = ${om(g)} + ${om(p.c)} = ${om(re)}`)],
      [`b) Ohmsches Gesetz für die ganze Schaltung: ${eq(`I = U : R = ${p.U} V : ${om(re)} = ${fmt(i, 4)} A = ${ma(i)}`)}`, rz(plan(R('R', re, { typ: 'ersatz' }), oi), 'I = U : R', `I = ${p.U} V : ${om(re)} = ${ma(i)}`)],
      [`c) Jetzt rückwärts. Durch R_3 fliesst der ganze Strom: ${eq(`U_3 = R_3 · I = ${om(p.c)} · ${fmt(i, 4)} A = ${V(u3)}`)}`, rz(plan(e(undefined, `U_3 = ${V(u3)}`), oi), 'U_3 = R_3 · I', `U_3 = ${om(p.c)} · ${fmt(i, 4)} A = ${V(u3)}`)],
      [`d) Für I_1 brauchst du die Spannung an R_1. Es ist der Rest: ${eq(`U_12 = ${p.U} V − ${V(u3)} = ${V(u12)}`)}`, rz(plan(n({ u12: `U_12 = ${V(u12)}`, u3: `U_3 = ${V(u3)}` }), oi), 'U_12 = U − U_3', `U_12 = ${p.U} V − ${V(u3)} = ${V(u12)}`)],
      [`d) ${eq(`I_1 = U_12 : R_1 = ${V(u12)} : ${om(p.a)} = ${ma(i1)}`)}`, rz(plan(n({ i1: `I_1 = ${ma(i1)}`, u12: `U_12 = ${V(u12)}`, u3: `U_3 = ${V(u3)}` }), oi), 'I_1 = U_12 : R_1', `I_1 = ${V(u12)} : ${om(p.a)} = ${ma(i1)}`)],
      [`Kontrolle am Knoten: I_2 = ${V(u12)} : ${om(p.b)} = ${ma(i2)}. Zusammen: ${eq(summe(i1 * 1000, i2 * 1000, 'mA'))}. Das ist der Gesamtstrom.`, plan(n({ i1: `I_1 = ${ma(i1)}`, i2: `I_2 = ${ma(i2)}`, u12: `U_12 = ${V(u12)}`, u3: `U_3 = ${V(u3)}` }), oi)],
    ]);
  },

  ptg5: (p) => {
    const o = { U: 'U', I: 'I' }, ein = p.ein as boolean;
    const n = (zu: boolean, u1 = 'U_1', u2 = 'U_2') => S(R('R_1', undefined, { w: '', u: u1 }), P(R('R_2', undefined, { w: '', u: u2 }), S(Sch('S_1', zu), R('R_3', undefined, leer))));
    const zahl = (zu: boolean) => S(R('R_1', 10, { u: zu ? 'U_1 = 20 V' : 'U_1 = 15 V' }), P(R('R_2', 10, { u: zu ? 'U_2 = 10 V' : 'U_2 = 15 V' }), S(Sch('S_1', zu), R('R_3', 10))));
    const [mehr, weniger] = ein ? ['nimmt zu', 'nimmt ab'] : ['nimmt ab', 'nimmt zu'];
    const satz = (zu: boolean) => (zu ? 'S_1 zu: Gruppe 5 Ω, R = 15 Ω, I = 30 V : 15 Ω = 2 A. U_1 = 20 V, U_2 = 10 V.' : 'S_1 offen: R = 20 Ω, I = 30 V : 20 Ω = 1,5 A. U_1 = 15 V, U_2 = 15 V.');
    return EF([
      [`Im Bild ist S_1 ${ein ? 'offen. Durch R_3 fliesst nichts' : 'zu. R_2 und R_3 liegen parallel'}. Fest ist nur die Spannung U der Quelle. Geh immer in dieser Reihenfolge: R, dann I, dann U_1, dann U_2.`, plan(n(!ein), o)],
      [ein ? 'S_1 wird geschlossen. Neu liegt R_3 parallel zu R_2. Der Strom hat einen Weg mehr. Der Gesamtwiderstand wird kleiner.' : 'S_1 wird geöffnet. R_3 fällt weg. Der Strom hat einen Weg weniger. Der Gesamtwiderstand wird grösser.', plan(n(ein), o)],
      [`a) I = U : R. U bleibt gleich, R wird ${ein ? 'kleiner' : 'grösser'}. Also: Der Gesamtstrom I <b>${mehr}</b>.`, nz(hebe(plan(n(ein), o), 'I'), 'I = U : R')],
      [`b) Durch R_1 fliesst der Gesamtstrom. R_1 bleibt gleich. U_1 = R_1 · I geht mit dem Strom mit: U_1 <b>${mehr}</b>.`, nz(hebe(plan(n(ein), o), 'U_1'), 'U_1 = R_1 · I')],
      [`c) U_1 und U_2 geben zusammen immer U. Wenn U_1 ${ein ? 'mehr' : 'weniger'} nimmt, bleibt für die Gruppe ${ein ? 'weniger' : 'mehr'}: U_2 <b>${weniger}</b>.`, nz(hebe(plan(n(ein), o), 'U_2'), 'U_2 = U − U_1')],
      [`Kontrolle mit Zahlen: alle 10 Ω an 30 V. Vorher, ${satz(!ein)}`, plan(zahl(!ein), { U: 'U = 30 V', I: ein ? 'I = 1,5 A' : 'I = 2 A' })],
      [`Nachher, ${satz(ein)} Das passt zu a), b) und c).`, plan(zahl(ein), { U: 'U = 30 V', I: ein ? 'I = 2 A' : 'I = 1,5 A' })],
    ]);
  },

  ptg6: () => {
    const n = (o: { hz?: boolean } = {}) => S({ ...P(R('R_1', undefined, { w: '', i: 'I_1' }), R('R_2', undefined, { w: '', i: 'I_2' })), u: 'U_12' }, R('R_3', undefined, { w: '', i: o.hz ? undefined : 'I_3', u: 'U_3' }));
    const z = S({ ...P(R('R_1', undefined, { w: '', i: 'I_1 = 2 A' }), R('R_2', undefined, { w: '', i: 'I_2 = 1 A' })), u: 'U_12 = 4 V' }, R('R_3', undefined, { w: '', i: 'I_3 = 3 A', u: 'U_3 = 8 V' }));
    return EF([
      ['Zwei Regeln, zwei Farben. Die Knotenpunktregel gehört zu den Strömen (grün). Die Maschenregel gehört zu den Spannungen (blau).', plan(n(), { U: 'U' })],
      ['a) Such den Knoten rechts von der Gruppe. Von links kommen I_1 und I_2 an. Nach rechts geht nur I_3 weg.', hebe(plan(n(), { U: 'U' }), 'I_1', 'I_2', 'I_3')],
      ['a) Was ankommt, muss weg. Darum gilt I_3 = I_1 + I_2. I_3 ist der grösste Strom, nicht I_1.', nz(plan(n(), { U: 'U' }), 'I_3 = I_1 + I_2')],
      ['b) Geh einmal rundherum, von plus nach minus. Zuerst kommst du an der Gruppe vorbei (U_12), dann an R_3 (U_3).', hebe(plan(n(), { U: 'U' }), 'U_12', 'U_3', 'U')],
      ['b) Die Quelle liefert U. Auf dem Weg wird alles verbraucht: U = U_12 + U_3. Allein stehen muss die grösste Spannung.', nz(plan(n(), { U: 'U' }), 'U = U_12 + U_3')],
      ['Probe mit Zahlen: 2 A und 1 A geben 3 A. 4 V und 8 V geben 12 V. Bei «I_3 = I_1 = I_2» wären alle Ströme gleich. Das gilt nur in reiner Reihe.', plan(z, { U: 'U = 12 V' })],
    ]);
  },

  ptg7: (p) => {
    const i = p.i2 + p.i3, u2 = p.r2 * p.i2, U = u2 + p.r1 * i, u1 = U - u2;
    const o = { U: `U = ${V(U)}`, I: `I = ${fmt(i)} A` };
    const n = (t: { r1?: string; i3?: string; r3?: string; u1?: string; u2?: string } = {}) =>
      S(R('R_1', undefined, { w: t.r1 ?? '?', u: t.u1 }), { ...P(R('R_2', p.r2, { i: `I_2 = ${fmt(p.i2)} A` }), R('R_3', undefined, { w: t.r3 ?? '', i: t.i3 ?? 'I_3 = ?' })), u: t.u2 });
    const f1 = { i3: `I_3 = ${fmt(p.i3)} A` }, f2 = { ...f1, u2: `U_2 = ${V(u2)}` }, f3 = { ...f2, u1: `U_1 = ${V(u1)}` };
    const r3 = u2 / p.i3, g = par(p.r2, r3);
    return EF([
      [gegGes(`U = ${V(U)}, I = ${fmt(i)} A, I_2 = ${fmt(p.i2)} A, R_2 = ${om(p.r2)}`, 'a) I_3, b) U_2, c) R_1'), plan(n(), o)],
      ['a) Zwei von drei Strömen am Knoten sind gemessen. I kommt an, I_2 und I_3 gehen weg. I_3 ist also das, was von I übrig bleibt.', hebe(plan(n(), o), `I = ${fmt(i)} A`, `I_2 = ${fmt(p.i2)} A`)],
      [`a) ${eq(`I_3 = I − I_2 = ${fmt(i)} A − ${fmt(p.i2)} A = ${fmt(p.i3)} A`)}`, rz(plan(n(f1), o), 'I_3 = I − I_2', `I_3 = ${fmt(i)} A − ${fmt(p.i2)} A = ${fmt(p.i3)} A`)],
      [`b) An R_2 kennst du Widerstand und eigenen Strom. Nimm I_2, nicht I: ${eq(`U_2 = R_2 · I_2 = ${om(p.r2)} · ${fmt(p.i2)} A = ${V(u2)}`)}`, rz(plan(n(f2), o), 'U_2 = R_2 · I_2', `U_2 = ${om(p.r2)} · ${fmt(p.i2)} A = ${V(u2)}`)],
      [`c) An R_1 liegt der Rest der Spannung: ${eq(`U_1 = ${V(U)} − ${V(u2)} = ${V(u1)}`)}. Durch R_1 fliesst der ganze Strom I.`, hebe(plan(n(f3), o), `U_1 = ${V(u1)}`, `I = ${fmt(i)} A`)],
      [`c) ${eq(`R_1 = (U − U_2) : I = ${V(u1)} : ${fmt(i)} A = ${om(p.r1)}`)}`, rz(plan(n({ ...f3, r1: om(p.r1) }), o), 'R_1 = (U − U_2) : I', `R_1 = ${V(u1)} : ${fmt(i)} A = ${om(p.r1)}`)],
      [`Kontrolle: R_3 = ${V(u2)} : ${fmt(p.i3)} A = ${om(r3)}. Mit R_2 parallel ${om(g)}, mit R_1 ${om(p.r1 + g)}. ${eq(`I = ${V(U)} : ${om(p.r1 + g)} = ${fmt(U / (p.r1 + g))} A`)}. Das ist der Messwert.`, plan(n({ ...f3, r1: om(p.r1), r3: om(r3) }), o)],
    ]);
  },

  ptg8: (p) => {
    const y = 5 - p.x, L = `L_${y}`;
    const n = (t: { a?: string; b?: string } = {}) => S(La('L_1', { i: t.a }), P(La('L_2', { i: t.b }), La('L_3', { i: t.b })));
    return EF([
      ['Gleiche Lampen: Mehr Strom heisst heller. Verfolge den Strom von plus nach minus.', plan(n(), { U: 'U' })],
      ['a) Durch L_1 fliesst der ganze Strom. Danach kommt der Knoten. L_2 und L_3 sind gleich, also bekommt jede die Hälfte. L_1 leuchtet am hellsten.', plan(n({ a: 'I (alles)', b: 'I : 2 (halb)' }), { U: 'U' })],
      [`b) Rechne mit einfachen Zahlen: jede Lampe 10 Ω an 30 V. Vorher ist die Gruppe 10 Ω : 2 = 5 Ω. R = 10 Ω + 5 Ω = 15 Ω und I = 30 V : 15 Ω = 2 A.`, plan(S(La('L_1', { i: 'I = 2 A' }), P(La('L_2', { i: 'I_2 = 1 A' }), La('L_3', { i: 'I_3 = 1 A' }))), { U: 'U = 30 V' })],
      [`b) Durch ${L} fliesst vorher also 1 A. Jetzt schraubst du L_${p.x} heraus. Ihr Weg ist unterbrochen. L_1 und ${L} liegen nur noch in Reihe.`, plan(S(La('L_1'), La(L)), { U: 'U = 30 V' })],
      [`b) Nachher: R = 10 Ω + 10 Ω = 20 Ω und I = 30 V : 20 Ω = 1,5 A. Durch ${L} fliessen 1,5 A statt 1 A. Sie leuchtet heller.`, nz(plan(S(La('L_1', { i: '1,5 A' }), La(L, { i: '1,5 A' })), { U: 'U = 30 V' }), `${L} vorher: 1 A`, `${L} nachher: 1,5 A`)],
      [`Achtung, Falle: Der Gesamtstrom sinkt von 2 A auf 1,5 A. Darum leuchtet L_1 schwächer. ${L} muss aber nicht mehr teilen und gewinnt.`, plan(S(La('L_1', { i: '1,5 A' }), La(L, { i: '1,5 A' })), { U: 'U = 30 V' })],
    ]);
  },

  ptg9: (p) => {
    const i = 3 * p.i, uv = p.u - p.un, rv = uv / i, rl = p.un / i, r1 = p.un / p.i;
    const o = { U: `U = ${p.u} V`, I: 'I = ?' }, oi = { ...o, I: `I = ${fmt(i)} A` };
    const n = (t: { rv?: string; uv?: string; il?: boolean } = {}) =>
      S(R('R_v', undefined, { w: t.rv ?? '?', u: t.uv }), { ...P(...[1, 2, 3].map((k) => La(`L_${k}`, t.il ? { i: `je ${fmt(p.i)} A` } : {}))), u: `${p.un} V` });
    const e = S(R('R_v', rv, { u: V(uv) }), R('R_123', rl, { typ: 'ersatz', u: `${p.un} V` }));
    return EF([
      [gegGes(`3 Lampen parallel, je ${p.un} V und ${fmt(p.i)} A, U = ${p.u} V`, 'a) I, b) U_v am Vorwiderstand, c) R_v, d) Ersatzwiderstand der Lampen'), plan(n(), o)],
      [`Die Lampen brauchen nur ${p.un} V, die Quelle liefert ${p.u} V. Der Vorwiderstand muss den Rest wegnehmen. Er liegt in Reihe, also fliesst durch ihn der Strom aller drei Lampen.`, hebe(plan(n({ il: true }), o), 'R_v')],
      [`a) Am Knoten kommen drei gleiche Ströme zusammen: ${eq(`I = 3 · ${fmt(p.i)} A = ${fmt(i)} A`)}`, rz(plan(n({ il: true }), oi), 'I = 3 · I_L', `I = 3 · ${fmt(p.i)} A = ${fmt(i)} A`)],
      [`b) Parallel zählt die Lampenspannung nur einmal: ${eq(`U_v = U − U_L = ${p.u} V − ${p.un} V = ${uv} V`)}`, rz(plan(n({ uv: `U_v = ${uv} V` }), oi), 'U_v = U − U_L', `U_v = ${p.u} V − ${p.un} V = ${uv} V`)],
      [`c) Eigene Spannung durch eigenen Strom: ${eq(`R_v = U_v : I = ${uv} V : ${fmt(i)} A = ${om(rv)}`)}`, rz(plan(n({ uv: `U_v = ${uv} V`, rv: om(rv) }), oi), 'R_v = U_v : I', `R_v = ${uv} V : ${fmt(i)} A = ${om(rv)}`)],
      [`d) Die Gruppe als ein Widerstand: An ihr liegen ${p.un} V, durch sie fliesst I. ${eq(`R_123 = ${p.un} V : ${fmt(i)} A = ${om(rl)}`)}`, rz(plan(e, oi), 'R_123 = U_L : I', `R_123 = ${p.un} V : ${fmt(i)} A = ${om(rl)}`)],
      [`Kontrolle: Eine Lampe hat ${p.un} V : ${fmt(p.i)} A = ${om(r1)}. Drei gleiche parallel: ${om(r1)} : 3 = ${om(rl)}. Und R_v + R_123 = ${om(rv + rl)}, also I = ${p.u} V : ${om(rv + rl)} = ${fmt(p.u / (rv + rl))} A.`, plan(e, oi)],
    ]);
  },

  ptg10: (p) => {
    const r23 = p.b + p.x, g = par(p.a, r23), q = om(g, 2), nenner = p.a - g;
    const n = (w: string) => P(R('R_1', p.a), S(R('R_2', p.b), R('R_3', undefined, { w })));
    const e = (w: string) => P(R('R_1', p.a), R('R_23', undefined, { typ: 'ersatz', w }));
    const v = vereinfache(P(R('R_1', p.a), S(R('R_2', p.b), R('R_3', p.x))));
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R = ${q} (gemessen)`, 'a) R_23, der ganze untere Zweig, b) R_3'), plan(n('?'))],
      ['Fass den unteren Zweig zu einem Widerstand R_23 zusammen. Dann sind nur noch zwei Widerstände parallel. Einer davon ist unbekannt.', hebe(plan(e('?')), '?')],
      ['a) Parallel gilt: 1 : R = 1 : R_1 + 1 : R_23. Zieh 1 : R_1 auf beiden Seiten ab. Du darfst nur Kehrwerte abziehen, nicht die Ohm-Werte selbst.', nz(plan(e('?')), '1 : R_23 = 1 : R − 1 : R_1', 'R_23 = R · R_1 : (R_1 − R)')],
      [`a) ${eq(`R_23 = R · R_1 : (R_1 − R) = ${q} · ${om(p.a)} : ${om(nenner, 2)} = ${om(r23)}`)}`, rz(plan(e(om(r23))), 'R_23 = R · R_1 : (R_1 − R)', `R_23 = ${q} · ${om(p.a)} : ${om(nenner, 2)} = ${om(r23)}`)],
      ['b) Klapp den Zweig wieder auf. R_2 und R_3 liegen in Reihe, zusammen R_23. Hier darfst du einfach abziehen.', plan(P(R('R_1', p.a), S(R('R_2', p.b, { hl: true }), R('R_3', undefined, { w: '?', hl: true }))))],
      [`b) ${eq(`R_3 = R_23 − R_2 = ${om(r23)} − ${om(p.b)} = ${om(p.x)}`)}`, rz(plan(n(om(p.x))), 'R_3 = R_23 − R_2', `R_3 = ${om(r23)} − ${om(p.b)} = ${om(p.x)}`)],
      [`Kontrolle vorwärts: ${eq(`R = ${om(p.a)} · ${om(r23)} : ${om(p.a + r23)} = ${q}`)}. Das ist der Messwert.`, plan(v[1].nachher)],
    ]);
  },
};
