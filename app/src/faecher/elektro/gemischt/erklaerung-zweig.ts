// Bild-Erklärung im Prüfungsstil: Ströme und Spannungen pro Zweig (gm10–gm14, gm25, gm26, gm30, gm32).
// Muster: zusammenfassen, Gesamtstrom, dann rückwärts aufklappen und Werte ins Bild eintragen.
import type { SchrittMap } from '../../../core/erklaerung';
import { gegGes, hebe } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { rueck } from './abwechslung';
import { A, EF, V, ma, nz, om, plan, rz, summe } from './erklaerung-hilfe';
import { AM, P, R, S, par } from './netz';

export const ZWEIG: SchrittMap = {
  gm10: (p) => {
    const r12 = par(p.a, p.b), r123 = p.c + r12, i4 = p.U / p.e, i3 = p.U / r123, u12 = i3 * r12, i1 = u12 / p.a, i2 = u12 / p.b;
    const o = { U: `U = ${p.U} V`, I: 'I' };
    const n = (t: { i3?: string; i1?: string; i2?: string; i4?: string; hl?: boolean } = {}) =>
      P(S(R('R_3', p.c, { i: t.i3 }), P(R('R_1', p.a, { i: t.i1, hl: t.hl }), R('R_2', p.b, { i: t.i2, hl: t.hl }))), R('R_4', p.e, { i: t.i4 }));
    const zw = (u?: string, i?: string) => P(S(R('R_3', p.c, { i }), R('R_12', r12, { typ: 'ersatz', u })), R('R_4', p.e, { i: `I_4 = ${ma(i4)}` }));
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}, U = ${p.U} V`, 'a) I_4, b) I_3, c) U_12, d) I_1'), plan(n(), o)],
      ['a) Fahr mit dem Finger von plus nach minus. Am ersten Knoten gibt es zwei Wege. Unten liegt nur R_4. Beide Wege enden am selben Knoten: An beiden liegt die ganze Spannung U.', hebe(plan(n({ i3: 'I_3', i4: 'I_4' }), o), 'R_4', 'I_4', `U = ${p.U} V`)],
      [`a) ${eq(`I_4 = U : R_4 = ${p.U} V : ${om(p.e)} = ${ma(i4)}`)}`, rz(plan(n({ i4: `I_4 = ${ma(i4)}` }), o), 'I_4 = U : R_4', `I_4 = ${p.U} V : ${om(p.e)} = ${ma(i4)}`)],
      ['b) Im oberen Weg steckt noch eine Gruppe. R_1 und R_2 hängen an denselben zwei Knoten. Fasse sie zuerst zusammen, sonst kennst du den Widerstand des Wegs nicht.', plan(n({ i4: `I_4 = ${ma(i4)}`, hl: true }), o)],
      [`b) ${eq(`R_12 = ${om(p.a)} · ${om(p.b)} : ${om(p.a + p.b)} = ${om(r12)}`)}. Mit R_3 in Reihe: ${eq(`R_123 = ${om(p.c)} + ${om(r12)} = ${om(r123)}`)}`, rz(plan(zw(), o), `R_12 = ${om(p.a)} · ${om(p.b)} : ${om(p.a + p.b)} = ${om(r12)}`, `R_123 = ${om(p.c)} + ${om(r12)} = ${om(r123)}`)],
      [`b) Der obere Weg liegt an U. Durch R_3 fliesst sein ganzer Strom: ${eq(`I_3 = U : R_123 = ${p.U} V : ${om(r123)} = ${ma(i3)}`)}`, rz(plan(zw(undefined, `I_3 = ${ma(i3)}`), o), 'I_3 = U : R_123', `I_3 = ${p.U} V : ${om(r123)} = ${ma(i3)}`)],
      [`c) Derselbe Strom fliesst auch durch die Gruppe R_12. ${eq(`U_12 = I_3 · R_12 = ${fmt(i3, 4)} A · ${om(r12)} = ${V(u12)}`)}`, rz(plan(zw(`U_12 = ${V(u12)}`, `I_3 = ${ma(i3)}`), o), 'U_12 = I_3 · R_12', `U_12 = ${fmt(i3, 4)} A · ${om(r12)} = ${V(u12)}`)],
      [`d) Klapp die Gruppe auf. An R_1 und R_2 liegt je U_12. ${eq(`I_1 = U_12 : R_1 = ${V(u12)} : ${om(p.a)} = ${ma(i1)}`)}`, rz(plan(n({ i3: `I_3 = ${ma(i3)}`, i1: `I_1 = ${ma(i1)}`, i4: `I_4 = ${ma(i4)}` }), o), 'I_1 = U_12 : R_1', `I_1 = ${V(u12)} : ${om(p.a)} = ${ma(i1)}`)],
      [`Kontrolle mit der Knotenregel: I_2 = ${V(u12)} : ${om(p.b)} = ${ma(i2)}. Zusammen muss es I_3 geben: ${eq(summe(i1 * 1000, i2 * 1000, 'mA'))}. Passt.`, plan(n({ i3: `I_3 = ${ma(i3)}`, i1: `I_1 = ${ma(i1)}`, i2: `I_2 = ${ma(i2)}`, i4: `I_4 = ${ma(i4)}` }), o)],
    ]);
  },

  gm11: (p) => {
    const u1 = p.I * p.a, u2 = p.U - u1, i2 = u2 / p.b, i3 = p.I - i2, r3 = u2 / i3;
    const o = { U: `U = ${p.U} V`, I: `I = ${fmt(p.I)} A` };
    const n = (t: { u1?: string; u2?: string; i2?: string; i3?: string; w?: string } = {}) =>
      S(R('R_1', p.a, { u: t.u1 }), { ...P(R('R_2', p.b, { i: t.i2 }), R('R_3', undefined, { w: t.w ?? '?', i: t.i3 })), u: t.u2 });
    const f1 = { u1: `U_1 = ${V(u1)}` }, f2 = { ...f1, u2: `U_2 = ${V(u2)}` }, f3 = { ...f2, i2: `I_2 = ${A(i2)}`, i3: `I_3 = ${A(i3)}` };
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, U = ${p.U} V, I = ${fmt(p.I)} A`, 'a) U_1, b) U_2, c) I_3, d) R_3'), plan(n(), o)],
      ['Von R_3 weisst du noch nichts. Fang dort an, wo du <b>zwei</b> Werte kennst: Durch R_1 fliesst der ganze Strom I, und R_1 ist bekannt.', hebe(plan(n(), o), 'R_1', om(p.a), `I = ${fmt(p.I)} A`)],
      [`a) ${eq(`U_1 = I · R_1 = ${fmt(p.I)} A · ${om(p.a)} = ${V(u1)}`)}`, rz(plan(n(f1), o), 'U_1 = I · R_1', `U_1 = ${fmt(p.I)} A · ${om(p.a)} = ${V(u1)}`)],
      [`b) Der Rest der Spannung bleibt für die Gruppe: ${eq(`U_2 = U − U_1 = ${p.U} V − ${V(u1)} = ${V(u2)}`)}`, rz(plan(n(f2), o), 'U_2 = U − U_1', `U_2 = ${p.U} V − ${V(u1)} = ${V(u2)}`)],
      [`c) U_2 liegt an R_2 <b>und</b> an R_3. Von R_2 kennst du den Widerstand, also zuerst: ${eq(`I_2 = U_2 : R_2 = ${V(u2)} : ${om(p.b)} = ${A(i2)}`)}`, rz(plan(n({ ...f2, i2: `I_2 = ${A(i2)}`, i3: 'I_3 = ?' }), o), 'I_2 = U_2 : R_2', `I_2 = ${V(u2)} : ${om(p.b)} = ${A(i2)}`)],
      [`c) Am Knoten teilt sich I auf. Was nicht durch R_2 fliesst, fliesst durch R_3: ${eq(`I_3 = I − I_2 = ${fmt(p.I)} A − ${A(i2)} = ${A(i3)}`)}`, rz(plan(n(f3), o), 'I_3 = I − I_2', `I_3 = ${fmt(p.I)} A − ${A(i2)} = ${A(i3)}`)],
      [`d) Jetzt kennst du an R_3 Spannung und Strom: ${eq(`R_3 = U_2 : I_3 = ${V(u2)} : ${A(i3)} = ${om(r3)}`)}`, rz(plan(n({ ...f3, w: om(r3) }), o), 'R_3 = U_2 : I_3', `R_3 = ${V(u2)} : ${A(i3)} = ${om(r3)}`)],
      [`Kontrolle vorwärts: R_23 = ${om(p.b)} · ${om(r3)} : ${om(p.b + r3)} = ${om(par(p.b, r3))}. R = ${om(p.a)} + ${om(par(p.b, r3))} = ${om(p.a + par(p.b, r3))}. I = ${p.U} V : ${om(p.a + par(p.b, r3))} = ${fmt(p.I)} A. Das ist der Messwert.`, plan(n({ ...f3, w: om(r3) }), o)],
    ]);
  },

  gm12: (p) => {
    const n = (t: { i2?: string; i3?: string; i1?: string; u1?: string; u2?: string } = {}) =>
      S(R('R_1', p.a, { i: t.i1, u: t.u1 }), { ...P(R('R_2', p.b, { i: t.i2 }), R('R_3', p.c, { i: t.i3 })), u: t.u2 });
    const o = { U: 'U', I: 'I' };
    return EF([
      ['Fahr mit dem Finger den Stromweg ab. Achte nur auf zwei Dinge: Wo ist ein Knoten? Und welche Teile hängen an denselben zwei Knoten?', plan(n(), o)],
      ['a) Vor R_1 gibt es keinen Abzweig. Der ganze Strom I muss durch R_1. Erst nach R_1 kommt der Knoten.', hebe(plan(n({ i1: 'I_1 = I' }), o), 'R_1', 'I_1 = I')],
      ['a) Am Knoten teilt sich der Strom auf. R_2 und R_3 bekommen je nur einen Teil. Darum führt nur R_1 den ganzen Strom.', hebe(plan(n({ i1: 'I_1 = I', i2: 'I_2', i3: 'I_3' }), o), 'I_2', 'I_3')],
      [`b) An R_2 und R_3 liegt dieselbe Spannung. Der kleinere Widerstand lässt mehr Strom durch. ${om(p.c)} ist kleiner als ${om(p.b)}. Also führt R_3 den grösseren Teilstrom.`, nz(hebe(plan(n({ i1: 'I_1 = I', i2: 'I_2', i3: 'I_3' }), o), om(p.c), 'I_3'), 'I_2 : I_3 = R_3 : R_2')],
      ['c) R_2 und R_3 beginnen am selben Knoten und enden am selben Knoten. Darum haben sie die gleiche Spannung: U_2 = U_3.', hebe(plan(n({ u2: 'U_2 = U_3' }), o), 'U_2 = U_3', 'R_2', 'R_3')],
      ['Warum nicht R_1 und R_2? Sie liegen hintereinander. R_1 nimmt seinen Teil U_1 weg, der Rest bleibt für die Gruppe: U = U_1 + U_2.', nz(plan(n({ u1: 'U_1', u2: 'U_2 = U_3' }), o), 'U = U_1 + U_2')],
    ]);
  },

  gm13: (p) => {
    const rab = par(p.ra, p.rb), Rg = rab + 2 * p.rl, I = p.U / Rg, ua = 2 * I * p.rl, uv = p.U - ua;
    const L = (u?: string) => R('R_Ltg', p.rl, { u });
    const n = (hl = false, uv0?: string) => S(L(), { ...P(R('R_a', p.ra, { hl }), R('R_b', p.rb, { hl })), u: uv0 }, L());
    const e = (u?: string, ul?: string) => S(L(ul), R('R_ab', rab, { typ: 'ersatz', u }), L(ul));
    const o = { U: `U = ${p.U} V`, I: 'I = ?' }, oi = { ...o, I: `I = ${fmt(I)} A` };
    return EF([
      [gegGes(`R_a = ${om(p.ra)}, R_b = ${om(p.rb)}, je Leitung R_Ltg = ${om(p.rl)}, U = ${p.U} V`, 'a) R_ab, b) I, c) U_a in der Leitung, d) U_v an den Geräten'), plan(n(), o)],
      ['Auch die Leitung hat Widerstand. Der Strom fliesst zuerst hin, dann durch die Geräte, dann zurück. Hin- und Rückleitung liegen <b>in Reihe</b> zu den Geräten.', hebe(plan(n(), o), 'R_Ltg')],
      [`a) Die Geräte hängen an denselben zwei Knoten: parallel. ${eq(`R_ab = ${om(p.ra)} · ${om(p.rb)} : ${om(p.ra + p.rb)} = ${om(rab)}`)}`, plan(n(true), o)],
      [`b) Jetzt ist alles eine Reihe. Die Leitung zählt zweimal: ${eq(`R = 2 · ${om(p.rl)} + ${om(rab)} = ${om(Rg)}`)}`, rz(plan(e(), o), 'R = 2 · R_Ltg + R_ab', `R = 2 · ${om(p.rl)} + ${om(rab)} = ${om(Rg)}`)],
      [`b) ${eq(`I = U : R = ${p.U} V : ${om(Rg)} = ${fmt(I)} A`)}`, rz(plan(e(), oi), 'I = U : R', `I = ${p.U} V : ${om(Rg)} = ${fmt(I)} A`)],
      [`c) Dieser Strom braucht in jeder Leitung Spannung: hin ${V(I * p.rl)} und zurück nochmals ${V(I * p.rl)}. Zusammen: ${eq(`U_a = 2 · I · R_Ltg = 2 · ${fmt(I)} A · ${om(p.rl)} = ${V(ua)}`)}`, rz(plan(e(undefined, V(I * p.rl)), oi), 'U_a = 2 · I · R_Ltg', `U_a = 2 · ${fmt(I)} A · ${om(p.rl)} = ${V(ua)}`)],
      [`d) Was übrig bleibt, kommt bei den Geräten an: ${eq(`U_v = U − U_a = ${p.U} V − ${V(ua)} = ${V(uv)}`)}`, rz(plan(e(`U_v = ${V(uv)}`, V(I * p.rl)), oi), 'U_v = U − U_a', `U_v = ${p.U} V − ${V(ua)} = ${V(uv)}`)],
      [`Kontrolle: Der Strom durch die Geräte muss gleich sein. ${eq(`I = U_v : R_ab = ${V(uv)} : ${om(rab)} = ${fmt(uv / rab)} A`)}. Passt.`, plan(n(false, `U_v = ${V(uv)}`), oi)],
    ], { falle: 'Die Rückleitung nicht vergessen. Der Strom fliesst durch beide Leitungen, darum 2 · R_Ltg.' });
  },

  gm14: () => {
    const La = (n: string, i?: string) => R(n, undefined, { typ: 'lampe', w: '', i });
    const r = (n: string, i?: string) => R(n, undefined, { w: '', i });
    const n = (t: { i1?: string; i2?: string; i3?: string } = {}) => S(La('L_1', t.i1), P(r('R_2', t.i2), S(La('L_2'), r('R_4', t.i3))));
    const o = { U: 'U' };
    return EF([
      ['Gleiche Lampen: Wie hell eine Lampe leuchtet, hängt nur vom Strom durch sie ab. Suche also den Strom, nicht den Platz im Bild.', plan(n(), o)],
      ['a) L_1 liegt in der Zuleitung. Durch sie fliesst der ganze Strom I. Danach teilt er sich am Knoten auf.', hebe(plan(n({ i1: 'I' }), o), 'L_1', 'I')],
      ['a) L_2 bekommt nur einen Teil von I. Der andere Teil fliesst durch R_2. Darum leuchtet L_1 heller.', hebe(plan(n({ i1: 'I', i2: 'I_2', i3: 'I_L2' }), o), 'I_L2')],
      ['b) Der Strommesser misst nur den Strom, der <b>durch</b> ihn fliesst. Er muss also in denselben Zweig wie L_2: in Reihe direkt vor L_2.', hebe(plan(S(La('L_1'), P(r('R_2'), S(AM, La('L_2'), r('R_4')))), o), 'A')],
      ['b) Parallel zu L_2 wäre falsch. Ein Strommesser hat fast keinen Widerstand. Er würde L_2 überbrücken.', plan(S(La('L_1'), P(r('R_2'), S(AM, La('L_2'), r('R_4')))), o)],
      ['c) L_2 wird heller, wenn mehr Strom durch ihren Zweig fliesst. In diesem Zweig bremst auch R_4. Mach R_4 kleiner, dann fliesst mehr durch L_2.', hebe(plan(n({ i1: 'I', i2: 'I_2', i3: 'I_L2' }), o), 'R_4')],
      ['Warum nicht R_2 kleiner? Dann nimmt R_2 mehr Strom weg. Auch an L_1 fällt mehr Spannung ab. Für L_2 bleibt weniger.', hebe(plan(n({ i1: 'I', i2: 'I_2', i3: 'I_L2' }), o), 'R_2')],
    ]);
  },

  gm25: (p) => {
    const r23 = par(p.b, p.c), R0 = p.a + r23, I = p.U / R0, u1 = I * p.a, u2 = p.U - u1, i3 = u2 / p.c, i2 = u2 / p.b;
    const o = { U: `U = ${p.U} V` }, oi = { ...o, I: `I = ${A(I)}` };
    const n = (t: { hl?: boolean; u1?: string; u2?: string; i2?: string; i3?: string } = {}) =>
      S(R('R_1', p.a, { u: t.u1 }), { ...P(R('R_2', p.b, { hl: t.hl, i: t.i2 }), R('R_3', p.c, { hl: t.hl, i: t.i3 })), u: t.u2 });
    const e = (a?: string, b?: string) => S(R('R_1', p.a, { u: a }), R('R_23', r23, { typ: 'ersatz', u: b }));
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, U = ${p.U} V`, 'a) U_1, b) U_2, c) I_3'), plan(n(), o)],
      ['Für U_1 brauchst du den Strom durch R_1. Das ist der Gesamtstrom I. Und für I brauchst du zuerst den Gesamtwiderstand R.', plan(n({ u1: 'U_1 = ?', u2: 'U_2 = ?', i3: 'I_3 = ?' }), o)],
      ['R_2 und R_3 hängen an denselben zwei Knoten: parallel. Diese zwei zuerst. R_1 darfst du noch nicht nehmen, denn danach kommt ein Knoten.', plan(n({ hl: true }), o)],
      [`${eq(`R_23 = ${om(p.b)} · ${om(p.c)} : ${om(p.b + p.c)} = ${om(r23)}`)}. Jetzt ist es eine Reihe: ${eq(`R = ${om(p.a)} + ${om(r23)} = ${om(R0)}`)}`, rz(plan(e(), o), `R_23 = ${om(p.b)} · ${om(p.c)} : ${om(p.b + p.c)} = ${om(r23)}`, `R = ${om(p.a)} + ${om(r23)} = ${om(R0)}`)],
      [`Gesamtstrom: ${eq(`I = U : R = ${p.U} V : ${om(R0)} = ${fmt(I, 4)} A`)}`, rz(plan(e(), oi), 'I = U : R', `I = ${p.U} V : ${om(R0)} = ${fmt(I, 4)} A`)],
      [`a) ${eq(`U_1 = I · R_1 = ${fmt(I, 4)} A · ${om(p.a)} = ${V(u1)}`)}`, rz(plan(e(`U_1 = ${V(u1)}`), oi), 'U_1 = I · R_1', `U_1 = ${fmt(I, 4)} A · ${om(p.a)} = ${V(u1)}`)],
      [`b) Der Rest liegt am Parallelzweig: ${eq(`U_2 = U − U_1 = ${p.U} V − ${V(u1)} = ${V(u2)}`)}`, rz(plan(e(`U_1 = ${V(u1)}`, `U_2 = ${V(u2)}`), oi), 'U_2 = U − U_1', `U_2 = ${p.U} V − ${V(u1)} = ${V(u2)}`)],
      [`c) Klapp die Gruppe auf. U_2 liegt auch an R_3: ${eq(`I_3 = U_2 : R_3 = ${V(u2)} : ${om(p.c)} = ${A(i3)}`)}`, rz(plan(n({ u1: `U_1 = ${V(u1)}`, u2: `U_2 = ${V(u2)}`, i3: `I_3 = ${A(i3)}` }), oi), 'I_3 = U_2 : R_3', `I_3 = ${V(u2)} : ${om(p.c)} = ${A(i3)}`)],
      [`Kontrolle am Knoten: I_2 = ${V(u2)} : ${om(p.b)} = ${A(i2)}. Zusammen: ${eq(summe(i2, i3, 'A'))}. Das ist der Gesamtstrom I.`, plan(n({ u1: `U_1 = ${V(u1)}`, u2: `U_2 = ${V(u2)}`, i2: `I_2 = ${A(i2)}`, i3: `I_3 = ${A(i3)}` }), oi)],
    ]);
  },

  gm26: (p) => {
    const r12 = par(p.a, p.b), r34 = par(p.c, p.e), R0 = r12 + r34, I = p.U / R0, u12 = I * r12, u34 = p.U - u12, i3 = u34 / p.c, i4 = u34 / p.e;
    const o = { U: `U = ${p.U} V`, I: 'I = ?' }, oi = { ...o, I: `I = ${ma(I)}` };
    const n = (t: { a?: boolean; b?: boolean; u12?: string; u34?: string; i3?: string; i4?: string } = {}) =>
      S({ ...P(R('R_1', p.a, { hl: t.a }), R('R_2', p.b, { hl: t.a })), u: t.u12 }, { ...P(R('R_3', p.c, { hl: t.b, i: t.i3 }), R('R_4', p.e, { hl: t.b, i: t.i4 })), u: t.u34 });
    const e = (a?: string, b?: string) => S(R('R_12', r12, { typ: 'ersatz', u: a }), R('R_34', r34, { typ: 'ersatz', u: b }));
    const halb = S(R('R_12', r12, { typ: 'ersatz' }), P(R('R_3', p.c, { hl: true }), R('R_4', p.e, { hl: true })));
    const gl = p.c === p.e;
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}, U = ${p.U} V`, 'a) R, b) U_12, c) I_3'), plan(n(), o)],
      ['Zwischen den Gruppen treffen sich alle Wege wieder in einem Draht. Darum darfst du jede Gruppe für sich rechnen. Beginne links mit R_1 und R_2.', plan(n({ a: true }), o)],
      [`a) ${eq(`R_12 = ${om(p.a)} · ${om(p.b)} : ${om(p.a + p.b)} = ${om(r12)}`)}. Jetzt die rechte Gruppe, auch parallel.`, rz(plan(halb, o), 'R_12 = R_1 · R_2 : (R_1 + R_2)', `R_12 = ${om(p.a)} · ${om(p.b)} : ${om(p.a + p.b)} = ${om(r12)}`)],
      [`a) ${eq(`R_34 = ${om(p.c)} · ${om(p.e)} : ${om(p.c + p.e)} = ${om(r34)}`)}. Beide liegen in Reihe: ${eq(`R = R_12 + R_34 = ${om(r12)} + ${om(r34)} = ${om(R0)}`)}`, rz(plan(e(), o), `R_34 = ${om(p.c)} · ${om(p.e)} : ${om(p.c + p.e)} = ${om(r34)}`, `R = ${om(r12)} + ${om(r34)} = ${om(R0)}`)],
      [`b) ${eq(`I = U : R = ${p.U} V : ${om(R0)} = ${fmt(I, 4)} A`)}. Dieser Strom fliesst durch beide Ersatzwiderstände.`, rz(plan(e(), oi), 'I = U : R', `I = ${p.U} V : ${om(R0)} = ${fmt(I, 4)} A`)],
      [`b) ${eq(`U_12 = I · R_12 = ${fmt(I, 4)} A · ${om(r12)} = ${V(u12)}`)}`, rz(plan(e(`U_12 = ${V(u12)}`), oi), 'U_12 = I · R_12', `U_12 = ${fmt(I, 4)} A · ${om(r12)} = ${V(u12)}`)],
      [`c) Der Rest liegt an der rechten Gruppe: ${eq(`U_34 = ${p.U} V − ${V(u12)} = ${V(u34)}`)}`, rz(plan(e(`U_12 = ${V(u12)}`, `U_34 = ${V(u34)}`), oi), 'U_34 = U − U_12', `U_34 = ${p.U} V − ${V(u12)} = ${V(u34)}`)],
      [`c) Klapp die rechte Gruppe auf. An R_3 liegt U_34: ${eq(`I_3 = U_34 : R_3 = ${V(u34)} : ${om(p.c)} = ${ma(i3)}`)}`, rz(plan(n({ u12: `U_12 = ${V(u12)}`, u34: `U_34 = ${V(u34)}`, i3: `I_3 = ${ma(i3)}` }), oi), 'I_3 = U_34 : R_3', `I_3 = ${V(u34)} : ${om(p.c)} = ${ma(i3)}`)],
      [gl ? `Kontrolle: R_3 und R_4 sind gleich gross. Jeder bekommt die Hälfte von I: ${ma(I)} : 2 = ${ma(I / 2)}. Passt.`
        : `Kontrolle am Knoten: I_4 = ${V(u34)} : ${om(p.e)} = ${ma(i4)}. Zusammen: ${eq(summe(i3 * 1000, i4 * 1000, 'mA'))}. Das ist I.`, plan(n({ u34: `U_34 = ${V(u34)}`, i3: `I_3 = ${ma(i3)}`, i4: `I_4 = ${ma(i4)}` }), oi)],
    ]);
  },

  gm30: (p) => {
    const r12 = par(p.r1, p.r2), U = p.I * (r12 + p.r3), U3 = p.I * p.r3, U12 = p.I * r12, i1 = U12 / p.r1, i2 = U12 / p.r2;
    const o = { U: `U = ${V(U)}` };
    const n = (t: { u12?: string; u3?: string; i1?: string; i2?: string } = {}) =>
      S({ ...P(R('R_1', p.r1, { i: t.i1 }), R('R_2', p.r2, { i: t.i2 })), u: t.u12 }, R('R_3', p.r3, { u: t.u3 }));
    const u3 = `U_3 = ${V(U3)}`, u12 = `U_12 = ${V(U12)}`, oi = { ...o, I: `I = ${A(p.I)}` };
    return EF([
      [gegGes(`R_1 = ${om(p.r1)}, R_2 = ${om(p.r2)}, R_3 = ${om(p.r3)}, U = ${V(U)}, U_3 = ${V(U3)}`, 'Schaltplan, a) U_12, b) I, c) I_1, d) I_2, e) R'), plan(P(R('R_1', p.r1), R('R_2', p.r2)))],
      ['Übersetze Satz für Satz in ein Bild. «R_1 und R_2 parallel»: übereinander, links und rechts verbunden. «R_3 in Reihe zur Gruppe»: dahinter in dieselbe Leitung.', plan(n(), o)],
      ['Jetzt die Pfeile. Strom grün: I vor dem Knoten, I_1 und I_2 in den Zweigen. Spannung blau: U_12 an der Gruppe, U_3 an R_3.', plan(n({ u12: 'U_12', u3, i1: 'I_1', i2: 'I_2' }), { ...o, I: 'I' })],
      [`a) Einmal rundherum: U teilt sich auf die Gruppe und R_3 auf. ${eq(`U_12 = U − U_3 = ${V(U)} − ${V(U3)} = ${V(U12)}`)}`, rz(plan(n({ u12, u3 }), o), 'U_12 = U − U_3', `U_12 = ${V(U)} − ${V(U3)} = ${V(U12)}`)],
      [`b) An R_3 kennst du Spannung und Widerstand. Durch R_3 fliesst der ganze Strom: ${eq(`I = U_3 : R_3 = ${V(U3)} : ${om(p.r3)} = ${A(p.I)}`)}`, rz(hebe(plan(n({ u12, u3 }), oi), u3, om(p.r3)), 'I = U_3 : R_3', `I = ${V(U3)} : ${om(p.r3)} = ${A(p.I)}`)],
      [`c) An R_1 liegt nur U_12, nicht U: ${eq(`I_1 = U_12 : R_1 = ${V(U12)} : ${om(p.r1)} = ${A(i1)}`)}`, rz(plan(n({ u12, u3, i1: `I_1 = ${A(i1)}` }), oi), 'I_1 = U_12 : R_1', `I_1 = ${V(U12)} : ${om(p.r1)} = ${A(i1)}`)],
      [`d) An R_2 liegt dieselbe Spannung: ${eq(`I_2 = ${V(U12)} : ${om(p.r2)} = ${A(i2)}`)}. Kontrolle: ${eq(summe(i1, i2, 'A'))}. Das ist I.`, rz(plan(n({ u12, u3, i1: `I_1 = ${A(i1)}`, i2: `I_2 = ${A(i2)}` }), oi), 'I_2 = U_12 : R_2', `I_2 = ${V(U12)} : ${om(p.r2)} = ${A(i2)}`)],
      [`e) Aus den Widerständen: ${eq(`R_12 = ${om(p.r1)} · ${om(p.r2)} : ${om(p.r1 + p.r2)} = ${om(r12)}`)}, ${eq(`R = ${om(r12)} + ${om(p.r3)} = ${om(r12 + p.r3)}`)}`, rz(plan(S(R('R_12', r12, { typ: 'ersatz' }), R('R_3', p.r3)), o), `R_12 = ${om(p.r1)} · ${om(p.r2)} : ${om(p.r1 + p.r2)} = ${om(r12)}`, `R = ${om(r12)} + ${om(p.r3)} = ${om(r12 + p.r3)}`)],
      [`Kontrolle auf dem zweiten Weg: ${eq(`R = U : I = ${V(U)} : ${A(p.I)} = ${om(U / p.I)}`)}. Beide Wege geben dasselbe.`, plan(R('R', r12 + p.r3, { typ: 'ersatz' }), oi)],
    ]);
  },

  gm32: (p) => {
    const x = rueck(p), r12 = p.R1 + p.R2, u1 = x.I1 * p.R1;
    const n = (t: { i?: string; u1?: string; u3?: string; i3?: string; u4?: string } = {}) =>
      S({ ...P(S(R('R_1', p.R1, { u: t.u1 }), R('R_2', p.R2, { u: `${p.U2} V`, i: t.i })), R('R_3', p.R3, { i: t.i3 })), u: t.u3 }, R('R_4', p.R4, { u: t.u4 }));
    const o = { U: 'U = ?', I: 'I = ?' }, oi = { ...o, I: `I = ${A(x.I)}` };
    const f1 = { i: `I_2 = ${A(x.I1)}` }, f2 = { ...f1, u3: `U_3 = ${V(x.U3)}` }, f3 = { ...f2, i3: `I_3 = ${A(x.I3)}` };
    const rg = par(r12, p.R3) + p.R4;
    return EF([
      [gegGes(`R_1 = ${om(p.R1)}, R_2 = ${om(p.R2)}, R_3 = ${om(p.R3)}, R_4 = ${om(p.R4)}, U_2 = ${p.U2} V`, 'a) I_2, b) U_3, c) I, d) U'), plan(n(), o)],
      ['Weder U noch I ist bekannt. Such das Bauteil, von dem du <b>zwei</b> Werte kennst. Das ist R_2: Spannung und Widerstand. Dort fängst du an.', hebe(plan(n(), o), 'R_2', om(p.R2), `${p.U2} V`)],
      [`a) ${eq(`I_2 = U_2 : R_2 = ${p.U2} V : ${om(p.R2)} = ${A(x.I1)}`)}`, rz(plan(n(f1), o), 'I_2 = U_2 : R_2', `I_2 = ${p.U2} V : ${om(p.R2)} = ${A(x.I1)}`)],
      [`b) R_1 liegt in Reihe zu R_2. Durch ihn fliesst derselbe Strom. An R_1 liegen also ${A(x.I1)} · ${om(p.R1)} = ${V(u1)}.`, hebe(plan(n({ ...f1, u1: V(u1) }), o), 'R_1', V(u1))],
      [`b) R_3 liegt parallel zum <b>ganzen</b> oberen Zweig. Darum zählen beide Spannungen: ${eq(`U_3 = ${V(u1)} + ${p.U2} V = ${V(x.U3)}`)}`, rz(plan(n({ ...f2, u1: V(u1) }), o), 'U_3 = I_2 · (R_1 + R_2)', `U_3 = ${A(x.I1)} · ${om(r12)} = ${V(x.U3)}`)],
      [`c) Zweiter Zweig: ${eq(`I_3 = U_3 : R_3 = ${V(x.U3)} : ${om(p.R3)} = ${A(x.I3)}`)}. Am Knoten kommen beide zusammen: ${eq(`I = I_2 + I_3 = ${summe(x.I1, x.I3, 'A')}`)}`, rz(plan(n(f3), oi), `I_3 = ${V(x.U3)} : ${om(p.R3)} = ${A(x.I3)}`, `I = ${A(x.I1)} + ${A(x.I3)} = ${A(x.I)}`)],
      [`d) Durch R_4 fliesst der ganze Strom: ${eq(`U_4 = I · R_4 = ${A(x.I)} · ${om(p.R4)} = ${V(x.U4)}`)}`, rz(plan(n({ ...f3, u4: `U_4 = ${V(x.U4)}` }), oi), 'U_4 = I · R_4', `U_4 = ${A(x.I)} · ${om(p.R4)} = ${V(x.U4)}`)],
      [`d) Einmal rundherum: ${eq(`U = U_3 + U_4 = ${V(x.U3)} + ${V(x.U4)} = ${V(x.U)}`)}`, rz(plan(n({ ...f3, u4: `U_4 = ${V(x.U4)}` }), { ...oi, U: `U = ${V(x.U)}` }), 'U = U_3 + U_4', `U = ${V(x.U3)} + ${V(x.U4)} = ${V(x.U)}`)],
      [`Kontrolle mit dem Gesamtwiderstand: R = ${om(r12)} · ${om(p.R3)} : ${om(r12 + p.R3)} + ${om(p.R4)} = ${om(rg)}. ${eq(`I = U : R = ${V(x.U)} : ${om(rg)} = ${A(x.U / rg)}`)}. Passt.`, plan(R('R', rg, { typ: 'ersatz' }), { U: `U = ${V(x.U)}`, I: `I = ${A(x.I)}` })],
    ]);
  },
};
