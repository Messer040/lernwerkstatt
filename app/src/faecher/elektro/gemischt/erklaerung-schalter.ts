// Bild-Erklärung im Prüfungsstil: Schalter, belasteter Spannungsteiler, Fehlersuche (gm15–gm18, gm20–gm23, gm27, gm29).
import type { SchrittMap } from '../../../core/erklaerung';
import { gegGes, hebe } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { A, EF, V, ma, nz, om, plan, rz, summe } from './erklaerung-hilfe';
import { AM, P, R, S, Sch, par } from './netz';

const mA = (x: number) => `${fmt(x)} mA`;
const leer = { w: '' };

export const SCHALTER: SchrittMap = {
  gm15: () => {
    const o = { U: 'U', I: 'I' };
    const n = (zu: boolean, u1?: string) => S(R('R_1', undefined, { w: '', u: u1 }), R('R_2', undefined, { w: '', sch: 'S_1', schZu: zu }), R('R_3', undefined, leer));
    const z = (zu: boolean) => S(R('R_1', 100, { u: zu ? 'U_1 = 15 V' : 'U_1 = 10 V' }), R('R_2', 100, { sch: 'S_1', schZu: zu }), R('R_3', 100));
    return EF([
      ['Jetzt ist S_1 offen. Über den Schalter fliesst nichts. Der Strom muss durch R_1, R_2 und R_3. Alle drei zählen.', plan(n(false), o)],
      ['Du schliesst S_1. Ein geschlossener Schalter ist ein Draht mit fast 0 Ω. Der Strom nimmt den Weg ohne Widerstand, oben herum. R_2 ist überbrückt.', hebe(plan(n(true), o), 'S_1')],
      ['a) R_2 fällt weg. Statt drei Widerständen bleiben zwei: R = R_1 + R_3. Der Gesamtwiderstand wird kleiner.', nz(plan(S(R('R_1', undefined, leer), R('R_3', undefined, leer)), o), 'vorher: R = R_1 + R_2 + R_3', 'nachher: R = R_1 + R_3')],
      ['b) Die Spannung U der Quelle bleibt. Es gilt I = U : R. Du teilst durch eine kleinere Zahl, also wird der Strom grösser.', nz(hebe(plan(n(true), o), 'I'), 'I = U : R')],
      ['c) Durch R_1 fliesst jetzt mehr Strom. R_1 selbst bleibt gleich. Darum steigt U_1 = I · R_1.', nz(hebe(plan(n(true, 'U_1'), o), 'U_1'), 'U_1 = I · R_1')],
      ['Kontrolle mit einfachen Zahlen: dreimal 100 Ω an 30 V. Offen: I = 30 V : 300 Ω = 0,1 A und U_1 = 10 V.', plan(z(false), { U: 'U = 30 V', I: 'I = 0,1 A' })],
      ['Geschlossen: I = 30 V : 200 Ω = 0,15 A und U_1 = 15 V. Strom und U_1 sind gestiegen. Null wird nur die Spannung an R_2.', plan(z(true), { U: 'U = 30 V', I: 'I = 0,15 A' })],
    ]);
  },

  gm16: (p) => {
    const o = { U: `U = ${p.U} V` };
    const n = (a: boolean, b: boolean, c: boolean) => S(R('R_1', p.r1, { sch: 'S_1', schZu: a }), R('R_2', p.r2, { sch: 'S_2', schZu: b }), R('R_3', p.r3, { sch: 'S_3', schZu: c }), R('R_4', p.r4));
    const I = (r: number) => (1000 * p.U) / (r + p.r4);
    const fall = (b: string, zu: [boolean, boolean, boolean], s: string, name: string, r: number): [string, () => SVGSVGElement][] => [
      [`${b}) ${s} sind zu. Ihre Widerstände sind überbrückt. Offen bleibt nur der Schalter über ${name}. Der Strom fliesst also durch ${name} und R_4.`, plan(n(...zu), o)],
      [`${b}) ${eq(`I = U : (${name} + R_4) = ${p.U} V : ${om(r + p.r4, 1)} = ${mA(I(r))}`)}`, rz(plan(S(R(name, r), R('R_4', p.r4)), { ...o, I: `I = ${mA(I(r))}` }), `I = U : (${name} + R_4)`, `I = ${p.U} V : ${om(r + p.r4, 1)} = ${mA(I(r))}`)],
    ];
    return EF([
      [gegGes(`R_1 = ${om(p.r1)}, R_2 = ${om(p.r2)}, R_3 = ${om(p.r3)}, R_4 = ${om(p.r4)}, U = ${p.U} V`, 'I für drei Schalterstellungen'), plan(n(false, false, false), o)],
      ['Regel: Schalter <b>zu</b> heisst Widerstand <b>weg</b>. Schalter offen heisst Widerstand zählt. R_4 hat keinen Schalter. Er zählt immer.', hebe(plan(n(false, false, false), o), 'R_4')],
      ...fall('a', [true, true, false], 'S_1 und S_2', 'R_3', p.r3),
      ...fall('b', [true, false, true], 'S_1 und S_3', 'R_2', p.r2),
      ...fall('c', [false, true, true], 'S_2 und S_3', 'R_1', p.r1),
      [`Kontrolle: Je kleiner der übrige Widerstand, desto grösser der Strom. Mehr als ${p.U} V : ${om(p.r4)} = ${mA(I(0))} ist nie möglich, denn R_4 bleibt immer drin.`, plan(n(true, true, true), { ...o, I: `I = ${mA(I(0))}` })],
    ]);
  },

  gm17: (p) => {
    const r2l = par(p.r2, p.rl), u20 = (p.U * p.r2) / (p.r1 + p.r2), Rg = p.r1 + r2l, u2 = (p.U * r2l) / Rg, I = p.U / Rg;
    const o = { U: `U = ${p.U} V`, I: 'I' };
    const n = (zu: boolean, hl = false, u?: string) => S(AM, R('R_1', p.r1), { ...P(R('R_2', p.r2, { hl }), S(Sch('S_1', zu), R('R_L', p.rl, { hl }))), u });
    const e = (u?: string) => S(AM, R('R_1', p.r1), R('R_2L', r2l, { typ: 'ersatz', u }));
    return EF([
      [gegGes(`R_1 = ${om(p.r1)}, R_2 = ${om(p.r2)}, R_L = ${om(p.rl)}, U = ${p.U} V`, 'a) U_20 (S_1 offen), b) U_2 und c) I (S_1 zu)'), plan(n(false), o)],
      ['a) S_1 ist offen. Durch R_L fliesst nichts. Du darfst ihn wegdenken. Übrig bleibt eine einfache Reihe aus R_1 und R_2.', plan(S(AM, R('R_1', p.r1), R('R_2', p.r2, { u: 'U_20 = ?' })), o)],
      [`a) In Reihe teilt sich die Spannung wie die Widerstände: ${eq(`U_20 = ${p.U} V · ${om(p.r2)} : ${om(p.r1 + p.r2)} = ${V(u20)}`)}`, rz(plan(S(AM, R('R_1', p.r1), R('R_2', p.r2, { u: `U_20 = ${V(u20)}` })), o), 'U_20 = U · R_2 : (R_1 + R_2)', `U_20 = ${p.U} V · ${om(p.r2)} : ${om(p.r1 + p.r2)} = ${V(u20)}`)],
      ['b) S_1 ist zu. Jetzt hängt R_L an denselben zwei Knoten wie R_2. Der untere Teil des Teilers ist neu eine Parallelgruppe.', plan(n(true, true), o)],
      [`b) Diese Gruppe zuerst: ${eq(`R_2L = ${om(p.r2)} · ${om(p.rl)} : ${om(p.r2 + p.rl)} = ${om(r2l)}`)}. Kleiner als R_2, wie immer bei parallel.`, rz(plan(e(), o), 'R_2L = R_2 · R_L : (R_2 + R_L)', `R_2L = ${om(p.r2)} · ${om(p.rl)} : ${om(p.r2 + p.rl)} = ${om(r2l)}`)],
      [`b) Gleiche Teilerformel, aber mit R_2L statt R_2: ${eq(`U_2 = ${p.U} V · ${om(r2l)} : ${om(Rg)} = ${V(u2)}`)}`, rz(plan(e(`U_2 = ${V(u2)}`), o), 'U_2 = U · R_2L : (R_1 + R_2L)', `U_2 = ${p.U} V · ${om(r2l)} : ${om(Rg)} = ${V(u2)}`)],
      [`c) ${eq(`I = U : (R_1 + R_2L) = ${p.U} V : ${om(Rg)} = ${A(I)}`)}`, rz(plan(e(`U_2 = ${V(u2)}`), { ...o, I: `I = ${A(I)}` }), 'I = U : (R_1 + R_2L)', `I = ${p.U} V : ${om(Rg)} = ${A(I)}`)],
      [`Kontrolle: An R_1 liegen ${A(I)} · ${om(p.r1)} = ${V(I * p.r1)}. Mit U_2 zusammen: ${eq(summe(I * p.r1, u2, 'V'))}. Mit Last ist U_2 kleiner als U_20. Das muss so sein.`, plan(n(true, false, `U_2 = ${V(u2)}`), { ...o, I: `I = ${A(I)}` })],
    ]);
  },

  gm18: (p) => {
    const r23 = par(p.b, p.c), Ro = p.a + r23, Io = p.U / Ro, Iz = p.U / p.a;
    const o = { U: `U = ${p.U} V`, I: 'I' };
    const n = (zu: boolean, u?: string) => S(R('R_1', p.a), { ...P(R('R_2', p.b), R('R_3', p.c), Sch('S_1', zu)), u });
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, U = ${p.U} V`, 'a) I bei offenem S_1, b) I bei geschlossenem S_1, c) Strom durch R_2'), plan(n(false), o)],
      ['a) S_1 ist offen. Dieser Weg ist unterbrochen und fällt weg. Übrig bleiben R_2 und R_3 parallel, dazu R_1 in Reihe.', plan(S(R('R_1', p.a), P(R('R_2', p.b, { hl: true }), R('R_3', p.c, { hl: true }))), o)],
      [`a) ${eq(`R_23 = ${om(p.b)} · ${om(p.c)} : ${om(p.b + p.c)} = ${om(r23)}`)}. Dann ${eq(`R = ${om(p.a)} + ${om(r23)} = ${om(Ro)}`)}.`, rz(plan(S(R('R_1', p.a), R('R_23', r23, { typ: 'ersatz' })), o), 'R = R_1 + R_23', `R = ${om(p.a)} + ${om(r23)} = ${om(Ro)}`)],
      [`a) ${eq(`I = U : R = ${p.U} V : ${om(Ro)} = ${ma(Io)}`)}`, rz(plan(R('R', Ro, { typ: 'ersatz' }), { ...o, I: `I = ${ma(Io)}` }), 'I = U : R', `I = ${p.U} V : ${om(Ro)} = ${ma(Io)}`)],
      ['b) S_1 ist zu. Der Schalter verbindet die zwei Knoten mit fast 0 Ω. Der ganze Strom nimmt diesen Weg. Die Gruppe zählt nicht mehr.', hebe(plan(n(true), o), 'S_1 zu')],
      [`b) Übrig bleibt nur R_1: ${eq(`I = U : R_1 = ${p.U} V : ${om(p.a)} = ${ma(Iz)}`)}`, rz(plan(R('R_1', p.a), { ...o, I: `I = ${ma(Iz)}` }), 'I = U : R_1', `I = ${p.U} V : ${om(p.a)} = ${ma(Iz)}`)],
      ['c) Beide Enden von R_2 sind über den Schalter verbunden. An R_2 liegt darum 0 V. Ohne Spannung fliesst kein Strom, also 0 A.', hebe(plan(n(true, '0 V'), { ...o, I: `I = ${ma(Iz)}` }), '0 V')],
      [`Kontrolle: Weniger Widerstand muss mehr Strom geben. ${ma(Iz)} ist grösser als ${ma(Io)}. An R_1 liegt jetzt alles: ${fmt(Iz, 4)} A · ${om(p.a)} = ${p.U} V.`, plan(n(true, '0 V'), { ...o, I: `I = ${ma(Iz)}` })],
    ]);
  },

  gm20: (p) => {
    const r2l = par(p.b, p.rl), Rg = p.a + r2l, u2 = (p.U * r2l) / Rg, iq = u2 / p.b, il = u2 / p.rl, q = p.rl / p.b;
    const o = { U: `U = ${p.U} V`, I: 'I' };
    const n = (t: { hl?: boolean; q?: string; l?: string; u?: string } = {}) => S(R('R_1', p.a), { ...P(R('R_2', p.b, { hl: t.hl, i: t.q }), R('R_L', p.rl, { hl: t.hl, i: t.l })), u: t.u });
    const e = (u?: string) => S(R('R_1', p.a), R('R_2L', r2l, { typ: 'ersatz', u }));
    const u = `U_2 = ${V(u2)}`;
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_L = ${om(p.rl)}, U = ${p.U} V`, 'a) U_2, b) I_q, c) I_L, d) q'), plan(n({ q: 'I_q', l: 'I_L' }), o)],
      ['Nach R_1 teilt sich der Strom. Der Querstrom I_q fliesst durch R_2, der Laststrom I_L durch die Last. Für beide brauchst du zuerst die Spannung U_2.', hebe(plan(n({ q: 'I_q', l: 'I_L', u: 'U_2 = ?' }), o), 'I_q', 'I_L')],
      [`a) R_2 und R_L hängen an denselben zwei Knoten: ${eq(`R_2L = ${om(p.b)} · ${om(p.rl)} : ${om(p.b + p.rl)} = ${om(r2l)}`)}`, plan(n({ hl: true }), o)],
      [`a) Jetzt ist es ein einfacher Teiler: ${eq(`U_2 = ${p.U} V · ${om(r2l)} : ${om(Rg)} = ${V(u2)}`)}`, rz(plan(e(u), o), 'U_2 = U · R_2L : (R_1 + R_2L)', `U_2 = ${p.U} V · ${om(r2l)} : ${om(Rg)} = ${V(u2)}`)],
      [`b) Klapp die Gruppe auf. An R_2 liegt U_2: ${eq(`I_q = U_2 : R_2 = ${V(u2)} : ${om(p.b)} = ${ma(iq)}`)}`, rz(plan(n({ q: `I_q = ${ma(iq)}`, l: 'I_L', u }), o), 'I_q = U_2 : R_2', `I_q = ${V(u2)} : ${om(p.b)} = ${ma(iq)}`)],
      [`c) An R_L liegt dieselbe Spannung: ${eq(`I_L = U_2 : R_L = ${V(u2)} : ${om(p.rl)} = ${ma(il)}`)}`, rz(plan(n({ q: `I_q = ${ma(iq)}`, l: `I_L = ${ma(il)}`, u }), o), 'I_L = U_2 : R_L', `I_L = ${V(u2)} : ${om(p.rl)} = ${ma(il)}`)],
      [`d) q sagt, wie viel mal grösser der Querstrom ist. Bei gleicher Spannung zählen die Widerstände umgekehrt: ${eq(`q = I_q : I_L = R_L : R_2 = ${om(p.rl)} : ${om(p.b)} = ${fmt(q)}`)}`, rz(plan(n({ q: `I_q = ${ma(iq)}`, l: `I_L = ${ma(il)}`, u }), o), 'q = I_q : I_L = R_L : R_2', `q = ${om(p.rl)} : ${om(p.b)} = ${fmt(q)}`)],
      [`Kontrolle: Durch R_1 fliessen beide Ströme, ${eq(summe(iq * 1000, il * 1000, 'mA'))}. Andersherum: (${p.U} V − ${V(u2)}) : ${om(p.a)} = ${ma((p.U - u2) / p.a)}. Passt.`, plan(n({ q: `I_q = ${ma(iq)}`, l: `I_L = ${ma(il)}`, u }), { ...o, I: `I = ${ma(iq + il)}` })],
    ]);
  },

  gm21: (p) => {
    const il = p.u2 / p.rl, iq = p.q * il, I = il + iq, r2 = p.rl / p.q, r1 = (p.U - p.u2) / I;
    const o = { U: `U = ${p.U} V`, I: 'I' }, oi = { ...o, I: `I = ${ma(I)}` };
    const n = (t: { r1?: string; r2?: string; q?: string; l?: string; u1?: string } = {}) =>
      S(R('R_1', undefined, { w: t.r1 ?? '?', u: t.u1 }), { ...P(R('R_2', undefined, { w: t.r2 ?? '?', i: t.q ?? 'I_q' }), R('R_L', p.rl, { i: t.l ?? 'I_L' })), u: `U_2 = ${p.u2} V` });
    const s1 = { r2: om(r2) }, s2 = { ...s1, l: `I_L = ${ma(il)}`, q: `I_q = ${ma(iq)}` }, s3 = { ...s2, u1: `U_1 = ${p.U - p.u2} V` };
    return EF([
      [gegGes(`R_L = ${om(p.rl)}, U_2 = ${p.u2} V, U = ${p.U} V, q = ${p.q}`, 'a) R_2, b) I durch R_1, c) R_1'), plan(n(), o)],
      [`q = ${p.q} heisst: Der Querstrom I_q ist ${p.q}-mal so gross wie der Laststrom I_L. An R_2 und R_L liegt dieselbe Spannung U_2.`, hebe(plan(n(), o), 'I_q', 'I_L', `U_2 = ${p.u2} V`)],
      [`a) Soll durch R_2 ${p.q}-mal so viel fliessen, muss R_2 ${p.q}-mal kleiner sein als R_L: ${eq(`R_2 = R_L : q = ${om(p.rl)} : ${p.q} = ${om(r2)}`)}`, rz(plan(n(s1), o), 'R_2 = R_L : q', `R_2 = ${om(p.rl)} : ${p.q} = ${om(r2)}`)],
      [`b) Laststrom: ${eq(`I_L = U_2 : R_L = ${p.u2} V : ${om(p.rl)} = ${ma(il)}`)}. Querstrom: ${eq(`I_q = ${p.q} · I_L = ${ma(iq)}`)}`, rz(plan(n(s2), o), `I_L = ${p.u2} V : ${om(p.rl)} = ${ma(il)}`, `I_q = ${p.q} · ${ma(il)} = ${ma(iq)}`)],
      [`b) Durch R_1 müssen <b>beide</b> Ströme: ${eq(`I = I_q + I_L = ${ma(I)}`)}`, rz(plan(n(s2), oi), 'I = I_q + I_L', summe(iq * 1000, il * 1000, 'mA').replace(/^/, 'I = '))],
      [`c) An R_1 liegt nicht U, sondern der Rest: ${eq(`U_1 = U − U_2 = ${p.U} V − ${p.u2} V = ${p.U - p.u2} V`)}`, hebe(plan(n(s3), oi), `U_1 = ${p.U - p.u2} V`)],
      [`c) ${eq(`R_1 = (U − U_2) : I = ${p.U - p.u2} V : ${fmt(I, 4)} A = ${om(r1)}`)}`, rz(plan(n({ ...s3, r1: om(r1) }), oi), 'R_1 = (U − U_2) : I', `R_1 = ${p.U - p.u2} V : ${fmt(I, 4)} A = ${om(r1)}`)],
      [`Kontrolle vorwärts: R_2L = ${om(r2)} · ${om(p.rl)} : ${om(r2 + p.rl)} = ${om(par(r2, p.rl))}. ${eq(`U_2 = ${p.U} V · ${om(par(r2, p.rl))} : ${om(r1 + par(r2, p.rl))} = ${V((p.U * par(r2, p.rl)) / (r1 + par(r2, p.rl)))}`)}. Passt.`, plan(n({ ...s3, r1: om(r1) }), oi)],
    ]);
  },

  gm22: (p) => {
    const o = { U: `U = ${p.U} V`, einheit: 'kΩ' }, k = (x: number, d?: number) => `${fmt(x, d)} kΩ`;
    const n = (w: string, hl = false, u?: string) => S(R('R_1', p.r), { ...P(R('R_2', p.r, { hl }), R('R_L', undefined, { w, hl })), u });
    const e = (r: number, u?: string) => S(R('R_1', p.r), R('R_2L', r, { typ: 'ersatz', w: k(r, 3), u }));
    const a = (2 * p.r) / 3, b = (10 * p.r) / 11, ua = p.U * 0.4, ub = (p.U * 10) / 21, u0 = p.U / 2;
    const teil = (t: string, q: number, r: number, u: number): [string, () => SVGSVGElement][] => [
      [`${t}) q = ${q}: Die Last hat ${q} · ${k(p.r)} = ${k(q * p.r)}. Parallel zu R_2: ${eq(`R_2L = ${k(p.r)} · ${k(q * p.r)} : ${k((q + 1) * p.r)} = ${k(r, 3)}`)}`, plan(n(k(q * p.r), true), o)],
      [`${t}) ${eq(`U_2 = ${p.U} V · ${k(r, 3)} : ${k(p.r + r, 3)} = ${V(u)}`)}`, rz(plan(e(r, `U_2 = ${V(u)}`), o), 'U_2 = U · R_2L : (R_1 + R_2L)', `U_2 = ${p.U} V · ${k(r, 3)} : ${k(p.r + r, 3)} = ${V(u)}`)],
    ];
    return EF([
      [gegGes(`R_1 = R_2 = ${k(p.r)}, U = ${p.U} V, R_L = q · R_2`, 'a) U_2 für q = 2, b) U_2 für q = 10, c) der stabilere Teiler'), plan(n('q · R_2'), o)],
      [`Zuerst ohne Last. Zwei gleiche Widerstände teilen U in zwei Hälften: U_20 = ${V(u0)}. An diesem Wert misst du nachher beide Fälle.`, plan(S(R('R_1', p.r), R('R_2', p.r, { u: `U_20 = ${V(u0)}` })), o)],
      ...teil('a', 2, a, ua),
      ...teil('b', 10, b, ub),
      [`c) Vergleiche mit ${V(u0)}. Mit q = 2 fehlen ${eq(summe(u0, ua, 'V', true))}. Mit q = 10 fehlen nur ${eq(summe(u0, ub, 'V', true))}. Der Teiler mit q = 10 hält besser.`, nz(plan(n('10 · R_2', false, `U_2 = ${V(ub)}`), o), `Leerlauf: ${V(u0)}`, `q = 2: ${V(ua)}`, `q = 10: ${V(ub)}`)],
      ['Kontrolle durch Überlegen: Eine Last mit grossem Widerstand stört den Teiler kaum. R_2L bleibt fast so gross wie R_2. Darum ist grosses q stabiler.', plan(n('10 · R_2', false, `U_2 = ${V(ub)}`), o)],
    ]);
  },

  gm23: (p) => {
    const r2l = par(p.b, p.rl), u2 = (p.U * r2l) / (p.a + r2l), u1 = p.U - u2, I = u1 / p.a, iq = u2 / p.b, il = I - iq;
    const o = { U: `U = ${p.U} V`, I: 'I' }, oi = { ...o, I: `I = ${ma(I)}` };
    const n = (t: { u1?: string; q?: string; l?: string; rl?: string } = {}) => S(R('R_1', p.a, { u: t.u1 }), { ...P(R('R_2', p.b, { i: t.q }), R('R_L', undefined, { w: t.rl ?? '?', i: t.l })), u: `U_2 = ${V(u2)}` });
    const f1 = { u1: `U_1 = ${V(u1)}` }, f2 = { ...f1, q: `I_q = ${ma(iq)}` }, f3 = { ...f2, l: `I_L = ${ma(il)}` };
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, U = ${p.U} V, U_2 = ${V(u2)}`, 'a) I, b) I_q, c) I_L, d) R_L'), plan(n(), o)],
      [`Gemessen ist nur U_2. Damit kennst du aber auch die Spannung an R_1. Es ist der Rest: ${eq(`U_1 = ${p.U} V − ${V(u2)} = ${V(u1)}`)}`, hebe(plan(n(f1), o), `U_1 = ${V(u1)}`)],
      [`a) An R_1 kennst du jetzt Spannung und Widerstand. Durch ihn fliesst der ganze Strom: ${eq(`I = ${V(u1)} : ${om(p.a)} = ${ma(I)}`)}`, rz(plan(n(f1), oi), 'I = (U − U_2) : R_1', `I = ${V(u1)} : ${om(p.a)} = ${ma(I)}`)],
      [`b) An R_2 liegt die gemessene Spannung: ${eq(`I_q = U_2 : R_2 = ${V(u2)} : ${om(p.b)} = ${ma(iq)}`)}`, rz(plan(n(f2), oi), 'I_q = U_2 : R_2', `I_q = ${V(u2)} : ${om(p.b)} = ${ma(iq)}`)],
      [`c) Am Knoten teilt sich I auf. Was nicht durch R_2 fliesst, geht in die Last: ${eq(`I_L = I − I_q = ${summe(I * 1000, iq * 1000, 'mA', true)}`)}`, rz(plan(n(f3), oi), 'I_L = I − I_q', `I_L = ${ma(il)}`)],
      [`d) An der Last liegt auch U_2: ${eq(`R_L = U_2 : I_L = ${V(u2)} : ${fmt(il, 4)} A = ${om(p.rl)}`)}`, rz(plan(n({ ...f3, rl: om(p.rl) }), oi), 'R_L = U_2 : I_L', `R_L = ${V(u2)} : ${fmt(il, 4)} A = ${om(p.rl)}`)],
      [`Kontrolle vorwärts: R_2L = ${om(p.b)} · ${om(p.rl)} : ${om(p.b + p.rl)} = ${om(r2l)}. ${eq(`U_2 = ${p.U} V · ${om(r2l)} : ${om(p.a + r2l)} = ${V(u2)}`)}. Das ist der Messwert.`, plan(S(R('R_1', p.a, { u: `U_1 = ${V(u1)}` }), R('R_2L', r2l, { typ: 'ersatz', u: `U_2 = ${V(u2)}` })), oi)],
    ]);
  },

  gm27: (p) => {
    const r23 = par(p.b, p.c), v = p.a + r23, na = p.a + p.b, uv = (p.U * r23) / v, un = (p.U * p.b) / na;
    const o = { U: `U = ${p.U} V`, I: 'I' };
    const ganz = (hl = false) => S(R('R_1', p.a), P(R('R_2', p.b, { hl }), R('R_3', p.c, { hl })));
    const kaputt = S(R('R_1', p.a), P(R('R_2', p.b, { u: 'U_2' }), R('R_3', p.c, { w: 'durchgebrannt' })));
    const neu = (u: string) => S(R('R_1', p.a), R('R_2', p.b, { u }));
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, U = ${p.U} V, R_3 ist durchgebrannt`, 'a) Änderung von I, b) Änderung von U_2, c) U_2 jetzt'), plan(kaputt, o)],
      [`Vorher, noch ganz: R_2 und R_3 sind parallel. ${eq(`R_23 = ${om(p.b)} · ${om(p.c)} : ${om(p.b + p.c)} = ${om(r23)}`)}, also R = ${om(p.a)} + ${om(r23)} = ${om(v)}.`, plan(ganz(true), o)],
      ['Durchgebrannt heisst Unterbruch. Durch R_3 fliesst nichts mehr. Dieser Weg fällt weg. Übrig bleibt eine Reihe aus R_1 und R_2.', plan(neu('U_2 = ?'), o)],
      [`a) Jetzt gilt R = ${om(p.a)} + ${om(p.b)} = ${om(na)}. Das ist mehr als ${om(v)}. Bei gleicher Spannung U wird der Gesamtstrom I kleiner.`, nz(plan(neu('U_2 = ?'), o), `vorher: R = ${om(v)}`, `nachher: R = ${om(na)}`)],
      ['b) Weniger Strom durch R_1 heisst weniger Spannung an R_1. Von U bleibt mehr für R_2 übrig. Die Spannung an R_2 wird grösser.', hebe(plan(neu('U_2 = ?'), o), 'U_2 = ?')],
      [`c) ${eq(`U_2 = U · R_2 : (R_1 + R_2) = ${p.U} V · ${om(p.b)} : ${om(na)} = ${V(un)}`)}`, rz(plan(neu(`U_2 = ${V(un)}`), o), 'U_2 = U · R_2 : (R_1 + R_2)', `U_2 = ${p.U} V · ${om(p.b)} : ${om(na)} = ${V(un)}`)],
      [`Kontrolle: Vorher lagen ${p.U} V · ${om(r23)} : ${om(v)} = ${V(uv)} an R_2. Jetzt sind es ${V(un)}. Das ist mehr und passt zu b).`, plan(S(R('R_1', p.a), R('R_23', r23, { typ: 'ersatz', u: `vorher ${V(uv)}` })), o)],
    ]);
  },

  gm29: (p) => {
    const u0 = p.i0 * p.rs, ur = p.U - u0, r1 = ur / p.i0, us = u0 - p.du, u1 = p.U - us, i1 = u1 / r1, isp = us / p.rs, i2 = i1 - isp, r2 = us / i2;
    const o = { U: `U = ${p.U} V` };
    const w = (x?: number) => (x === undefined ? '?' : om(x));
    const Sp = (t: { u?: string; i?: string } = {}) => R('R_Sp', p.rs, t);
    const offen = (t: { r?: number; u1?: string; us?: string } = {}) => S(R('R_1', undefined, { w: w(t.r), u: t.u1 }), Sp({ u: t.us }));
    const zu = (t: { u1?: string; isp?: string; i2?: string; r2?: number } = {}) =>
      S(R('R_1', r1, { u: t.u1 }), { ...P(Sp({ i: t.isp }), S(Sch('S_1', true), R('R_2', undefined, { w: w(t.r2), i: t.i2 }))), u: `U_Sp = ${V(us)}` });
    const start = S(R('R_1', undefined, { w: '?' }), P(Sp(), S(Sch('S_1'), R('R_2', undefined, { w: '?' }))));
    const oa = { ...o, I: `I = ${ma(p.i0)}` }, oz = { ...o, I: `I = ${ma(i1)}` };
    return EF([
      [gegGes(`U = ${p.U} V, R_Sp = ${om(p.rs)}, I = ${ma(p.i0)} (S_1 offen), U_Sp sinkt um ${p.du} V (S_1 zu)`, 'a) R_1 und R_2, b) I_Sp mit S_1 zu'), plan(start, oa)],
      [`Zwei Zustände, zwei Bilder. S_1 <b>offen</b>: R_2 ist abgehängt. R_1 und die Spule liegen in Reihe. Durch beide fliessen ${ma(p.i0)}.`, plan(offen(), oa)],
      [`Spulenspannung bei offenem S_1: ${eq(`U_Sp = I · R_Sp = ${A(p.i0)} · ${om(p.rs)} = ${V(u0)}`)}`, rz(plan(offen({ us: `U_Sp = ${V(u0)}` }), oa), 'U_Sp = I · R_Sp', `U_Sp = ${A(p.i0)} · ${om(p.rs)} = ${V(u0)}`)],
      [`a) An R_1 liegt der Rest: ${p.U} V − ${V(u0)} = ${V(ur)}. ${eq(`R_1 = ${V(ur)} : ${A(p.i0)} = ${om(r1)}`)}`, rz(plan(offen({ r: r1, u1: V(ur), us: `U_Sp = ${V(u0)}` }), oa), 'R_1 = (U − U_Sp) : I', `R_1 = ${V(ur)} : ${A(p.i0)} = ${om(r1)}`)],
      [`Jetzt S_1 <b>zu</b>. R_2 liegt neu parallel zur Spule. Die Spule hat noch ${V(u0)} − ${p.du} V = ${V(us)}. An R_1 liegen dann ${p.U} V − ${V(us)} = ${V(u1)}.`, plan(zu({ u1: V(u1) }), { ...o, I: 'I = ?' })],
      [`R_1 kennst du schon. Damit findest du den neuen Gesamtstrom: ${eq(`I = ${V(u1)} : ${om(r1)} = ${ma(i1)}`)}`, rz(plan(zu({ u1: V(u1) }), oz), 'I = (U − U_Sp) : R_1', `I = ${V(u1)} : ${om(r1)} = ${ma(i1)}`)],
      [`b) Strom durch die Spule: ${eq(`I_Sp = U_Sp : R_Sp = ${V(us)} : ${om(p.rs)} = ${ma(isp)}`)}`, rz(plan(zu({ isp: `I_Sp = ${ma(isp)}` }), oz), 'I_Sp = U_Sp : R_Sp', `I_Sp = ${V(us)} : ${om(p.rs)} = ${ma(isp)}`)],
      [`a) Der Rest des Stroms geht durch R_2: ${eq(`I_2 = I − I_Sp = ${summe(i1 * 1000, isp * 1000, 'mA', true)}`)}. An R_2 liegt auch U_Sp: ${eq(`R_2 = ${V(us)} : ${ma(i2)} = ${om(r2)}`)}`, rz(plan(zu({ isp: `I_Sp = ${ma(isp)}`, i2: `I_2 = ${ma(i2)}`, r2 }), oz), 'R_2 = U_Sp : I_2', `R_2 = ${V(us)} : ${ma(i2)} = ${om(r2)}`)],
      [`Kontrolle: Spule parallel R_2 gibt ${om(par(p.rs, r2))}. Mit R_1 zusammen ${om(r1 + par(p.rs, r2))}. ${eq(`I = ${p.U} V : ${om(r1 + par(p.rs, r2))} = ${ma(p.U / (r1 + par(p.rs, r2)))}`)}. Das stimmt.`, plan(zu({ isp: `I_Sp = ${ma(isp)}`, i2: `I_2 = ${ma(i2)}`, r2 }), oz)],
    ]);
  },
};
