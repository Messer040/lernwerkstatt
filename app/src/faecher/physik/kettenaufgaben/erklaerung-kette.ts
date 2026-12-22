// Bild-Erklärungen zu ke1–ke12: Unter jedem Bild wächst die Kette der Zwischenresultate Glied für Glied.
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { C, el } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { eck, ersatz, sinnPfeil, trommel } from '../lagerkraefte/erklaerung-bild';
import * as B from './bilder';
import { kette, rechts, saeule, scheibe, schiefe, wirksam, type Glied } from './erklaerung-bild';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const rad = (a: number) => (a * Math.PI) / 180, z3 = (x: number) => fmt(x, 3);
const teil = (b: Bild) => nurBis(b, 'bauteil');

/** Träger der Konsole freigemacht: Lager A, Last bei a, Stabkraft F_Sy bei l. */
const konsoleTraeger = (p: P, o: { F?: string; Sy?: string; Ay?: string; dreh?: boolean }): Bild => () => ersatz({
  l: p.l, namen: ['A', 'C'], lasten: [{ x: p.a, lab: o.F ?? `F = ${fmt(p.F)} kN` }], A: o.Ay ?? 'F_Ay', B: o.Sy ?? 'F_Sy', P: o.dreh === false ? undefined : 'A', sinn: true,
  arme: o.dreh === false ? undefined : [{ x: p.a, lab: `a = ${p.a} mm` }, { x: p.l, lab: `l = ${p.l} mm` }],
});

/** Schwenkkran mit Drehpunkt U und Drehsinn (Lage wie in bilder.ts). */
const kranM = (p: P, o: object = {}): Bild => dazu(() => B.schwenkkran(p, o), (s) => {
  const yU = 60 + Math.min(190, Math.max(110, p.h * 0.3));
  s.append(el('circle', { cx: 140, cy: yU, r: 13, fill: 'none', stroke: C.M, 'stroke-width': 3 }));
  sinnPfeil(s, 505, 150, true, 13);
  sinnPfeil(s, 172, yU - 34, false, 11);
});

const riemenK = (p: P) => { const Fu = (2000 * p.M) / p.d, FW = 3 * Fu, FB = (FW * (p.l + p.c)) / p.l; return { Fu, F1: 2 * Fu, FW, FB, FA: FB - FW }; };
/** Fliegende Scheibe: Last ausserhalb von B, Lager A hält nach unten. */
const riemenTr = (p: P, FW: string, A: string, B2: string, P2: 'A' | 'B' | null = 'A', c = p.c): Bild => () => ersatz({
  l: p.l, lasten: [{ x: p.l + c, lab: FW }], A, B: B2, Aunten: true, P: P2 ?? undefined, sinn: true,
  arme: P2 === 'A' ? [{ x: p.l, lab: `l = ${p.l} mm` }, { x: p.l + c, lab: `l + c = ${p.l + c} mm` }] : P2 === 'B' ? [{ x: 0, lab: `l = ${p.l} mm` }, { x: p.l + c, lab: `c = ${c} mm` }] : undefined,
});
const zahnK = (p: P) => { const Fu = (2000 * p.M) / p.d, Fr = Fu * Math.tan(rad(20)), Fn = Fu / Math.cos(rad(20)), FB = (Fn * p.a) / p.l; return { Fu, Fr, Fn, FB, FA: Fn - FB }; };
const zahnTr = (p: P, F: string, A: string, B2: string, P2: 'A' | 'B' | null = 'A'): Bild => () => ersatz({
  l: p.l, lasten: [{ x: p.a, lab: F }], A, B: B2, P: P2 ?? undefined, sinn: true,
  arme: P2 ? [{ x: p.a, lab: P2 === 'A' ? `a = ${p.a} mm` : `${p.l - p.a} mm` }, { x: P2 === 'A' ? p.l : 0, lab: `l = ${p.l} mm` }] : undefined,
});
const zahnEck = (k: ReturnType<typeof zahnK>, st: number, R: string): Bild => () => eck({ x: k.Fu, y: k.Fr, X: `F_u = ${fmt(k.Fu)} N`, Y: st > 1 ? `F_r = ${fmt(k.Fr)} N` : 'F_r', R, al: '20°', st: 3, punkt: '' });
const hebelK = (p: P) => { const b = rad(p.be), r1 = p.l1 * Math.sin(b), F2 = (p.F1 * r1) / p.l2, Dx = p.F1 * Math.cos(b), F1y = p.F1 * Math.sin(b); return { r1, M1: (p.F1 * r1) / 1000, F2, Dx, F1y, Dy: F1y + F2, D: Math.hypot(Dx, F1y + F2) }; };

export const S_KETTE: SchrittMap = {
  ke1: (p) => {
    const a = rad(p.al), Sy = (p.F * p.a) / p.l, S = Sy / Math.sin(a), Sx = S * Math.cos(a), Ay = p.F - Sy, FA = Math.hypot(Sx, Ay), h = p.l * Math.tan(a);
    const g: Glied[] = [['h', `${fmt(h)} mm`], ['F_Sy', `${z3(Sy)} kN`], ['F_S', `${z3(S)} kN`], ['F_Sx', `${z3(Sx)} kN`], ['F_Ay', `${z3(Ay)} kN`], ['F_A', `${z3(FA)} kN`]];
    const b = rechts(() => B.konsole(p), 34);
    const stab = (o: { X?: string; Y: string; R?: string }): Bild => () => eck({ links: true, hoch: true, punkt: 'C', x: Sx, y: Sy, X: o.X ?? 'F_Sx', Y: o.Y, R: o.R ?? 'F_S', al: `α = ${p.al}°` });
    const lagerE = (R: string): Bild => () => eck({ hoch: true, x: Sx, y: Ay, X: `F_Ax = ${z3(Sx)} kN`, Y: `F_Ay = ${z3(Ay)} kN`, R });
    return E([
      [gegGes(`${l(`l = ${p.l} mm`)}, ${l(`a = ${p.a} mm`)}, α = ${p.al}°, ${f(`F = ${fmt(p.F)} kN`)}`, `a) ${l('h')}, b) ${f('F_Sy')}, c) ${f('F_S')}, d) ${f('F_Sx')}, e) ${f('F_Ax')}, ${f('F_Ay')}, f) ${f('F_A')}`), teil(b)],
      [`Das wird eine Kette: Jedes Resultat brauchst du für das nächste. Unter dem Bild siehst du die Glieder. Schreib sie dir auch so auf.`, kette(b, g, 0)],
      [`a) Träger, Wand und Stab bilden ein rechtwinkliges Dreieck. ${l('h')} liegt α gegenüber, ${l('l')} liegt daneben. Also Tangens: ${eq(`${l('h')} = ${p.l} mm · tan ${p.al}° = ${l(`${fmt(h)} mm`)}`)}`, kette(hebe(b, `l = ${p.l}`, `α = ${p.al}°`), g, 1, [`h = ${p.l} mm · tan ${p.al}°`])],
      [`b) Jetzt der Träger allein. ${m('Drehpunkt')} in A. Der Stab zieht zwar schräg, aber nur sein senkrechter Teil ${f('F_Sy')} dreht: ${eq(`${f('F_Sy')} · ${l('l')} = ${f('F')} · ${l('a')}`)}`, kette(konsoleTraeger(p, {}), g, 1)],
      [`Durch ${l('l')} teilen: ${eq(`${f('F_Sy')} = ${fmt(p.F)} kN · ${p.a} mm : ${p.l} mm = ${f(`${z3(Sy)} kN`)}`)}`, kette(konsoleTraeger(p, { Sy: `F_Sy = ${z3(Sy)} kN` }), g, 2, [`F_Sy = ${fmt(p.F)} kN · ${p.a} mm : ${p.l} mm`])],
      [`c) Zerlege die Stabkraft. ${f('F_Sy')} liegt α gegenüber, ${f('F_S')} ist die lange Seite. Also Sinus: ${eq(`${f('F_S')} = ${z3(Sy)} kN : sin ${p.al}° = ${f(`${z3(S)} kN`)}`)}`, kette(stab({ Y: `F_Sy = ${z3(Sy)} kN`, R: `F_S = ${z3(S)} kN` }), g, 3, [`F_S = ${z3(Sy)} kN : sin ${p.al}°`])],
      [`d) ${f('F_Sx')} liegt am Winkel an. Also Kosinus: ${eq(`${f('F_Sx')} = ${z3(S)} kN · cos ${p.al}° = ${f(`${z3(Sx)} kN`)}`)}`, kette(stab({ X: `F_Sx = ${z3(Sx)} kN`, Y: `F_Sy = ${z3(Sy)} kN`, R: `F_S = ${z3(S)} kN` }), g, 4, [`F_Sx = ${z3(S)} kN · cos ${p.al}°`])],
      [`e) Waagrecht drückt der Stab den Träger an die Wand. Die Wand hält gleich stark dagegen: ${eq(`${f('F_Ax')} = ${f('F_Sx')} = ${f(`${z3(Sx)} kN`)}`)}. Senkrecht bleibt der Rest der Last: ${eq(`${f('F_Ay')} = ${fmt(p.F)} kN − ${z3(Sy)} kN = ${f(`${z3(Ay)} kN`)}`)}`, kette(konsoleTraeger(p, { Sy: `F_Sy = ${z3(Sy)} kN`, Ay: `F_Ay = ${z3(Ay)} kN`, dreh: false }), g, 5, [`F_Ay = ${fmt(p.F)} kN − ${z3(Sy)} kN`])],
      [`f) ${f('F_Ax')} und ${f('F_Ay')} stehen rechtwinklig. Also Pythagoras: ${eq(`${f('F_A')} = √(${z3(Sx)}² + ${z3(Ay)}²) kN = ${f(`${z3(FA)} kN`)}`)}`, kette(lagerE(`F_A = ${z3(FA)} kN`), g, 6, [`F_A = √(${z3(Sx)}² + ${z3(Ay)}²) kN`])],
      [`Kontrolle um C: ${eq(`${f('F_Ay')} · ${l('l')} = ${z3(Ay)} · ${p.l} = ${m(`${fmt(+z3(Ay).replace(',', '.') * p.l)} kN·mm`)}`)} und ${eq(`${f('F')} · ${l(`${p.l - p.a} mm`)} = ${m(`${fmt(p.F * (p.l - p.a))} kN·mm`)}`)}. Stimmt. Ist der Stab flacher, wird ${f('F_S')} viel grösser.`, () => B.konsole(p, { res: true, S: `F_S = ${z3(S)} kN` })],
    ], { falle: 'F_Sy mit der Last gleichsetzen. Die Wand trägt bei A auch einen Teil.' });
  },

  ke2: (p) => {
    const M = (p.F * p.a + p.G * p.e) / 1000, h = p.h / 1000, FO = M / h, Uy = p.F + p.G, FU = Math.hypot(FO, Uy), z = (x: number) => fmt(x, 2);
    const g: Glied[] = [['M', `${z3(M)} kN·m`], ['F_O', `${z(FO)} kN`], ['je Schr.', `${z(FO / p.n)} kN`], ['F_Uy', `${fmt(Uy)} kN`], ['F_U', `${z(FU)} kN`]];
    const b: Bild = () => B.schwenkkran(p);
    const uE = (R: string): Bild => () => eck({ hoch: true, punkt: 'U', x: FO, y: Uy, X: `F_Ux = ${z(FO)} kN`, Y: `F_Uy = ${fmt(Uy)} kN`, R });
    return E([
      [gegGes(`${f(`F = ${fmt(p.F)} kN`)} bei ${l(`${p.a} mm`)}, ${f(`G = ${fmt(p.G)} kN`)} bei ${l(`${p.e} mm`)}, ${l(`h = ${p.h} mm`)}, ${p.n} Schrauben`, `a) ${m('M')}, b) ${f('F_O')}, c) Zug je Schraube, d) ${f('F_Ux')}, ${f('F_Uy')}, e) ${f('F_U')}`), teil(b)],
      [`Stell dir den Kran ohne das obere Lager vor. Er würde um U von der Wand wegkippen. ${m('Drehpunkt')} ist also U. Last und Ausleger kippen, nur ${f('F_O')} hält.`, kette(kranM(p, { FO: 'F_O' }), g, 0)],
      [`a) Beide Gewichte haben ihren eigenen Hebelarm. In m rechnen: ${eq(`${m('M')} = ${fmt(p.F)} kN · ${fmt(p.a / 1000)} m + ${fmt(p.G)} kN · ${fmt(p.e / 1000)} m = ${m(`${z3(M)} kN·m`)}`)}`, kette(kranM(p, { FO: 'F_O' }), g, 1, [`M = ${fmt((p.F * p.a) / 1000)} + ${fmt((p.G * p.e) / 1000)} = ${z3(M)} kN·m`])],
      [`b) ${f('F_O')} hat den kurzen Hebelarm ${l(`h = ${fmt(h)} m`)}. Sie muss das ganze Moment halten: ${eq(`${f('F_O')} = ${z3(M)} kN·m : ${fmt(h)} m = ${f(`${z(FO)} kN`)}`)}`, kette(kranM(p, { FO: `F_O = ${z(FO)} kN` }), g, 2, [`F_O = ${z3(M)} kN·m : ${fmt(h)} m`])],
      [`c) Die ${p.n} Schrauben am Lager O teilen sich diese Zugkraft: ${eq(`${z(FO)} kN : ${p.n} = ${f(`${z(FO / p.n)} kN`)}`)} je Schraube.`, kette(hebe(() => B.schwenkkran(p, { FO: `F_O = ${z(FO)} kN` }), `${p.n} Schrauben am Lager O`), g, 3, [`F = ${z(FO)} kN : ${p.n} Schrauben`])],
      [`d) Waagrecht gibt es nur ${f('F_O')} und ${f('F_Ux')}. Sie müssen gleich gross sein: ${eq(`${f('F_Ux')} = ${f(`${z(FO)} kN`)}`)}. Oben zieht der Kran, unten drückt er gegen die Wand.`, () => saeule({ O: `F_O = ${z(FO)} kN`, U: `F_Ux = ${z(FO)} kN`, h: `h = ${p.h} mm` })],
      [`Senkrecht trägt nur U, denn O nimmt nur waagrechte Kräfte auf: ${eq(`${f('F_Uy')} = ${fmt(p.F)} kN + ${fmt(p.G)} kN = ${f(`${fmt(Uy)} kN`)}`)}`, kette(uE('F_U'), g, 4, [`F_Uy = ${fmt(p.F)} kN + ${fmt(p.G)} kN`])],
      [`e) Rechter Winkel, also Pythagoras: ${eq(`${f('F_U')} = √(${z(FO)}² + ${fmt(Uy)}²) kN = ${f(`${z(FU)} kN`)}`)}`, kette(uE(`F_U = ${z(FU)} kN`), g, 5, [`F_U = √(${z(FO)}² + ${fmt(Uy)}²) kN`])],
      [`Kontrolle: Die Ausladung ist ${fmt(p.a / p.h)}-mal so lang wie ${l('h')}. Die Last allein gibt also schon ${eq(`${fmt(p.a / p.h)} · ${fmt(p.F)} = ${f(`${fmt((p.a / p.h) * p.F)} kN`)}`)}. Mit dem Ausleger etwas mehr: ${z(FO)} kN passt. Warnung: Zu schwache Dübel reissen aus.`, () => B.schwenkkran(p, { FO: `F_O = ${z(FO)} kN` })],
    ], { falle: 'Das Gewicht des Auslegers vergessen oder mm und m mischen.' });
  },

  ke3: (p) => {
    const k = zahnK(p), n = (x: number) => `${fmt(x)} N`, g: Glied[] = [['F_u', n(k.Fu)], ['F_r', n(k.Fr)], ['F_n', n(k.Fn)], ['F_B', n(k.FB)], ['F_A', n(k.FA)]];
    const b: Bild = () => B.zahnradwelle(p);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d = ${p.d} mm`)}, Eingriffswinkel 20°, ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}`, `a) ${f('F_u')}, b) ${f('F_r')}, c) ${f('F_n')}, d) ${f('F_A')} und ${f('F_B')} in N`), teil(b)],
      [`Verfolge die Kraft: Der Motor dreht die Welle. Am Zahn wird daraus eine Kraft. Diese Kraft drückt die Welle in die Lager. Genau so läuft die Kette.`, kette(b, g, 0)],
      [`a) Zahnrad von der Seite: ${f('F_u')} wirkt am Umfang, Hebelarm ist ${l('d : 2')}. Aus ${eq(`${m('M')} = ${f('F_u')} · ${l('d : 2')}`)} folgt ${eq(`${f('F_u')} = 2 · ${m('M')} : ${l('d')}`)}`, kette(() => trommel({ F: 'F_u', r: `d : 2 = ${p.d / 2} mm`, M: `M = ${p.M} N·m`, seil: false }), g, 0)],
      [`Einheiten: ${eq(`${p.M} N·m = ${m(`${fmt(p.M * 1000, 0)} N·mm`)}`)}. Einsetzen: ${eq(`${f('F_u')} = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.d} mm = ${f(n(k.Fu))}`)}`, kette(() => trommel({ F: `F_u = ${n(k.Fu)}`, r: `${p.d / 2} mm`, M: `M = ${p.M} N·m`, seil: false }), g, 1, [`F_u = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.d} mm`])],
      [`b) Die Zahnflanke steht schräg. Darum drückt der Zahn auch nach innen, zur Welle. ${f('F_r')} liegt dem Winkel gegenüber: ${eq(`${f('F_r')} = ${n(k.Fu)} · tan 20° = ${f(n(k.Fr))}`)}`, kette(zahnEck(k, 2, 'F_n'), g, 2, [`F_r = ${n(k.Fu)} · tan 20°`])],
      [`c) Die ganze Kraft am Zahn ist die lange Seite ${f('F_n')}. ${f('F_u')} liegt am Winkel an, also Kosinus: ${eq(`${f('F_n')} = ${n(k.Fu)} : cos 20° = ${f(n(k.Fn))}`)}`, kette(zahnEck(k, 2, `F_n = ${n(k.Fn)}`), g, 3, [`F_n = ${n(k.Fu)} : cos 20°`])],
      [`d) Jetzt ist es ein gewöhnlicher Träger mit der Last ${f('F_n')}. ${m('Drehpunkt')} in A: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_n')} · ${l('a')}`)}, also ${eq(`${f('F_B')} = ${n(k.Fn)} · ${p.a} mm : ${p.l} mm = ${f(n(k.FB))}`)}`, kette(zahnTr(p, `F_n = ${n(k.Fn)}`, 'F_A', `F_B = ${n(k.FB)}`), g, 4, [`F_B = ${n(k.Fn)} · ${p.a} mm : ${p.l} mm`])],
      [`A trägt den Rest: ${eq(`${f('F_A')} = ${n(k.Fn)} − ${n(k.FB)} = ${f(n(k.FA))}`)}`, kette(zahnTr(p, `F_n = ${n(k.Fn)}`, `F_A = ${n(k.FA)}`, `F_B = ${n(k.FB)}`, null), g, 5, [`F_A = ${n(k.Fn)} − ${n(k.FB)}`])],
      [`Kontrolle: Pythagoras ${eq(`√(${fmt(k.Fu)}² + ${fmt(k.Fr)}²) = ${f(n(Math.hypot(k.Fu, k.Fr)))}`)} gibt wieder ${f('F_n')}. Und um B: ${eq(`${fmt(k.Fn)} · ${p.l - p.a} : ${p.l} = ${f(n(k.FA))}`)}. Beides stimmt.`, zahnTr(p, `F_n = ${n(k.Fn)}`, `F_A = ${n(k.FA)}`, `F_B = ${n(k.FB)}`, 'B')],
    ], { falle: 'Mit F_u statt mit F_n in die Lagerrechnung gehen. Die Welle spürt die ganze Zahnkraft.' });
  },

  ke4: (p) => {
    const k = riemenK(p), n = (x: number) => `${fmt(x)} N`, W = `F_W = ${n(k.FW)}`, g: Glied[] = [['F_u', n(k.Fu)], ['F_2', n(k.Fu)], ['F_1', n(k.F1)], ['F_W', n(k.FW)], ['F_B', n(k.FB)], ['F_A', n(k.FA)]];
    const b: Bild = () => B.riemenscheibe(p);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d = ${p.d} mm`)}, ${l(`c = ${p.c} mm`)}, ${l(`l = ${p.l} mm`)}, ${f('F_1 = 2 · F_2')}`, `a) ${f('F_u')}, b) ${f('F_2')}, ${f('F_1')}, c) ${f('F_W')}, d) ${f('F_B')}, e) ${f('F_A')} in N`), teil(b)],
      [`Die Scheibe sitzt rechts von B, also ausserhalb der Lager. Zuerst rechnest du an der Scheibe (Riemenkräfte), dann an der Welle (Lager).`, kette(b, g, 0)],
      [`a) Scheibe von der Seite: ${f('F_1')} zieht oben stark, ${f('F_2')} unten schwach. Nur der <b>Unterschied</b> dreht. ${eq(`${f('F_u')} = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.d} mm = ${f(n(k.Fu))}`)}`, kette(() => scheibe({ F1: 'F_1', F2: 'F_2', r: 'd : 2', Fu: true }), g, 1, [`F_u = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.d} mm`])],
      [`b) Setz ${eq(f('F_1 = 2 · F_2'))} in ${eq(f('F_1 − F_2 = F_u'))} ein: ${eq(`2 · ${f('F_2')} − ${f('F_2')} = ${f('F_u')}`)}. Es bleibt ein ${f('F_2')} übrig, also ${eq(`${f('F_2')} = ${f(n(k.Fu))}`)}`, kette(() => scheibe({ F1: '2 · F_2', F2: `F_2 = ${n(k.Fu)}`, Fu: true }), g, 2, ['2 · F_2 − F_2 = F_u'])],
      [`${eq(`${f('F_1')} = 2 · ${n(k.Fu)} = ${f(n(k.F1))}`)}`, kette(() => scheibe({ F1: `F_1 = ${n(k.F1)}`, F2: `F_2 = ${n(k.Fu)}`, Fu: true }), g, 3, [`F_1 = 2 · ${n(k.Fu)}`])],
      [`c) Für die Welle zählt nicht das Drehen, sondern das Ziehen. Beide Trume ziehen in <b>dieselbe</b> Richtung. Also addieren: ${eq(`${f('F_W')} = ${n(k.F1)} + ${n(k.Fu)} = ${f(n(k.FW))}`)}`, kette(() => scheibe({ F1: `F_1 = ${n(k.F1)}`, F2: `F_2 = ${n(k.Fu)}`, FW: W }), g, 4, [`F_W = ${n(k.F1)} + ${n(k.Fu)}`])],
      [`d) Welle freimachen. ${f('F_W')} zieht ausserhalb von B. Die Welle will um B kippen, A muss dagegenhalten. ${m('Drehpunkt')} in A: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_W')} · ${l('(l + c)')}`)}`, kette(riemenTr(p, W, 'F_A', 'F_B'), g, 4)],
      [`${eq(`${f('F_B')} = ${n(k.FW)} · ${p.l + p.c} mm : ${p.l} mm = ${f(n(k.FB))}`)}`, kette(riemenTr(p, W, 'F_A', `F_B = ${n(k.FB)}`), g, 5, [`F_B = ${n(k.FW)} · ${p.l + p.c} mm : ${p.l} mm`])],
      [`e) ${f('F_B')} allein muss ${f('F_W')} und ${f('F_A')} aufheben: ${eq(`${f('F_A')} = ${n(k.FB)} − ${n(k.FW)} = ${f(n(k.FA))}`)}. A wirkt in Richtung von ${f('F_W')}, also gegen ${f('F_B')}.`, kette(riemenTr(p, W, `F_A = ${n(k.FA)}`, `F_B = ${n(k.FB)}`, null), g, 6, [`F_A = ${n(k.FB)} − ${n(k.FW)}`])],
      [`Kontrolle um B: ${eq(`${f('F_A')} = ${n(k.FW)} · ${p.c} mm : ${p.l} mm = ${f(n(k.FA))}`)}. Stimmt. Das Lager neben der Scheibe trägt mehr als die ganze Riemenkraft.`, riemenTr(p, W, `F_A = ${n(k.FA)}`, `F_B = ${n(k.FB)}`, 'B')],
    ], { test: 'Differenz der Trume = dreht. Summe der Trume = belastet die Lager.' });
  },

  ke5: (p) => {
    const G = p.m * 9.81, a = rad(p.al), FH = G * Math.sin(a), FN = G * Math.cos(a), FR = p.mu * FN, S = FH + FR, M = (S * p.d) / 2000, FB = (S * p.a) / p.l, FA = S - FB, n = (x: number) => `${fmt(x)} N`, r = fmt(p.d / 2000, 3);
    const g: Glied[] = [['F_G', n(G)], ['F_H', n(FH)], ['F_R', n(FR)], ['F_S', n(S)], ['M', `${fmt(M)} N·m`], ['F_B', n(FB)], ['F_A', n(FA)]];
    const b = rechts(() => B.rampeWinde(p), 56), t = (A: string, B2: string, P2: 'A' | 'B' | null = 'A') => zahnTr(p, `F_S = ${n(S)}`, A, B2, P2);
    return E([
      [gegGes(`m = ${p.m} kg, α = ${p.al}°, μ = ${fmt(p.mu)}, ${l(`d = ${p.d} mm`)}, ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}`, `a) ${f('F_G')}, b) ${f('F_S')}, c) ${m('M')}, d) ${f('F_A')} und ${f('F_B')}`), b],
      [`Drei Orte, eine Kette: die Kiste auf der Rampe, die Trommel, die Welle in den Lagern. Das Seil verbindet sie. Fang bei der Kiste an.`, kette(b, g, 0)],
      [`a) Masse in Gewichtskraft: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(n(G))}`)}`, kette(() => schiefe({ al: p.al, FG: `F_G = ${n(G)}` }), g, 1, [`F_G = ${p.m} kg · 9,81 m/s²`])],
      [`b) Auf der Rampe zieht nur ein Teil von ${f('F_G')} hangabwärts: ${eq(`${f('F_H')} = ${n(G)} · sin ${p.al}° = ${f(n(FH))}`)}. Der andere Teil drückt auf die Rampe.`, kette(() => schiefe({ al: p.al, FG: 'F_G', FH: `F_H = ${n(FH)}`, FN: 'drückt' }), g, 2, [`F_H = ${n(G)} · sin ${p.al}°`])],
      [`Die Reibung kommt vom Druck auf die Rampe: ${eq(`${f('F_R')} = ${fmt(p.mu)} · ${n(G)} · cos ${p.al}° = ${f(n(FR))}`)}. Die Kiste fährt hinauf, also bremst ${f('F_R')} nach unten.`, kette(() => schiefe({ al: p.al, FG: 'F_G', FH: 'F_H', FN: n(FN), FR: 'F_R' }), g, 3, [`F_R = ${fmt(p.mu)} · ${n(G)} · cos ${p.al}°`])],
      [`Das Seil muss beides überwinden: ${eq(`${f('F_S')} = ${n(FH)} + ${n(FR)} = ${f(n(S))}`)}`, kette(() => schiefe({ al: p.al, FG: 'F_G', FH: 'F_H', FN: ' ', FR: 'F_R', FS: `F_S = ${n(S)}` }), g, 4, [`F_S = ${n(FH)} + ${n(FR)}`])],
      [`c) Weiter zur Trommel. Dieselbe Seilkraft zieht am Umfang. Hebelarm ist der Radius ${l(`${r} m`)}: ${eq(`${m('M')} = ${n(S)} · ${r} m = ${m(`${fmt(M)} N·m`)}`)}`, kette(() => trommel({ F: `F_S = ${n(S)}`, r: `d : 2 = ${r} m`, M: 'M' }), g, 5, [`M = ${n(S)} · ${r} m`])],
      [`d) Zuletzt die Welle. Auf sie drückt die Seilkraft, nicht das Moment. ${m('Drehpunkt')} in A: ${eq(`${f('F_B')} = ${n(S)} · ${p.a} mm : ${p.l} mm = ${f(n(FB))}`)}`, kette(t('F_A', `F_B = ${n(FB)}`), g, 6, [`F_B = ${n(S)} · ${p.a} mm : ${p.l} mm`])],
      [`A trägt den Rest: ${eq(`${f('F_A')} = ${n(S)} − ${n(FB)} = ${f(n(FA))}`)}`, kette(t(`F_A = ${n(FA)}`, `F_B = ${n(FB)}`, null), g, 7, [`F_A = ${n(S)} − ${n(FB)}`])],
      [`Kontrolle: ${f('F_S')} muss zwischen ${f('F_H')} (${n(FH)}) und ${f('F_G')} (${n(G)}) liegen. ${n(S)} passt. Um B: ${eq(`${fmt(S)} · ${p.l - p.a} : ${p.l} = ${f(n(FA))}`)}. Auch gut.`, t(`F_A = ${n(FA)}`, `F_B = ${n(FB)}`, 'B')],
    ], { falle: 'Das Drehmoment in die Lagerrechnung stecken. Für die Lager zählt die Kraft am Seil.' });
  },

  ke6: (p) => {
    const k = hebelK(p), n = (x: number) => `${fmt(x)} N`, F1 = `F_1 = ${p.F1} N`, L = `l_1 = ${p.l1}`;
    const g: Glied[] = [['r_1', `${fmt(k.r1)} mm`], ['M_1', `${fmt(k.M1)} N·m`], ['F_2', n(k.F2)], ['F_Dx', n(k.Dx)], ['F_Dy', n(k.Dy)], ['F_D', n(k.D)]];
    const b = rechts(() => B.hebelSchraeg(p), 14);
    const e1 = (X: string, Y: string): Bild => () => eck({ links: true, x: k.Dx, y: k.F1y, X, Y, R: F1, al: `β = ${p.be}°`, punkt: '' });
    const eD = (R: string): Bild => rechts(() => eck({ hoch: true, punkt: 'D', x: k.Dx, y: k.Dy, X: `F_Dx = ${n(k.Dx)}`, Y: `F_Dy = ${n(k.Dy)}`, R }), 24), e1z = (x: number) => fmt(x, 1);
    return E([
      [gegGes(`${f(F1)} unter β = ${p.be}°, ${l(`l_1 = ${p.l1} mm`)}, ${l(`l_2 = ${p.l2} mm`)}`, `a) ${l('r_1')}, b) ${m('M_1')}, c) ${f('F_2')}, d) ${f('F_Dx')}, ${f('F_Dy')}, ${f('F_D')}`), nurBis(b, 'kraft')],
      [`${f('F_1')} zieht schräg. Dann ist ${l('l_1')} nicht der Hebelarm. Verlängere zuerst den Kraftpfeil zu einer Linie. Das ist die Wirkungslinie.`, kette(b, g, 0)],
      [`a) Der wirksame Hebelarm geht von D <b>rechtwinklig</b> auf diese Linie. Im Dreieck liegt ${l('r_1')} dem Winkel β gegenüber: ${eq(`${l('r_1')} = ${p.l1} mm · sin ${p.be}° = ${l(`${fmt(k.r1)} mm`)}`)}`, kette(() => wirksam({ be: p.be, F: F1, l: L, r: `r_1 = ${fmt(k.r1)}` }), g, 1, [`r_1 = ${p.l1} mm · sin ${p.be}°`])],
      [`b) Moment = Kraft mal wirksamer Hebelarm, in m: ${eq(`${m('M_1')} = ${p.F1} N · ${fmt(k.r1 / 1000, 4)} m = ${m(`${fmt(k.M1)} N·m`)}`)}`, kette(() => wirksam({ be: p.be, F: F1, l: L, r: `r_1 = ${fmt(k.r1)}`, sinn: true }), g, 2, [`M_1 = ${p.F1} N · ${fmt(k.r1 / 1000, 4)} m`])],
      [`c) Rechts muss ${f('F_2')} das gleiche Moment machen. Sie hängt senkrecht, ihr Arm ist ganz ${l('l_2')}: ${eq(`${f('F_2')} = ${p.F1} N · ${fmt(k.r1)} mm : ${p.l2} mm = ${f(n(k.F2))}`)}`, kette(rechts(() => B.hebelSchraeg(p, { F2: `F_2 = ${n(k.F2)}` }), 2), g, 3, [`F_2 = ${p.F1} N · ${fmt(k.r1)} mm : ${p.l2} mm`])],
      [`d) Für das Lager zerlegst du ${f('F_1')}: längs zum Hebel ${eq(`${p.F1} N · cos ${p.be}° = ${f(n(k.Dx))}`)}, quer dazu ${eq(`${p.F1} N · sin ${p.be}° = ${f(n(k.F1y))}`)}.`, e1(`${n(k.Dx)}`, `${n(k.F1y)}`)],
      [`Waagrecht zieht nur ${f('F_1')}. D hält gleich stark dagegen: ${eq(`${f('F_Dx')} = ${f(n(k.Dx))}`)}`, kette(e1(`${n(k.Dx)}`, `${n(k.F1y)}`), g, 4, [`F_Dx = ${p.F1} N · cos ${p.be}°`])],
      [`Senkrecht ziehen <b>beide</b> nach unten, links und rechts. D hält beide: ${eq(`${f('F_Dy')} = ${e1z(k.F1y)} N + ${e1z(k.F2)} N = ${f(n(k.Dy))}`)}`, kette(eD('F_D'), g, 5, [`F_Dy = ${e1z(k.F1y)} N + ${e1z(k.F2)} N`])],
      [`Rechter Winkel, also Pythagoras: ${eq(`${f('F_D')} = √(${fmt(k.Dx)}² + ${fmt(k.Dy)}²) N = ${f(n(k.D))}`)}`, kette(eD(`F_D = ${n(k.D)}`), g, 6, [`F_D = √(${fmt(k.Dx)}² + ${fmt(k.Dy)}²) N`])],
      [`Kontrolle auf dem anderen Weg: Der Queranteil ${n(k.F1y)} am vollen Hebel ${l(`${p.l1} mm`)} gibt ${eq(m(`${fmt((k.F1y * p.l1) / 1000)} N·m`))}. Rechts: ${eq(`${n(k.F2)} · ${p.l2} mm = ${m(`${fmt((k.F2 * p.l2) / 1000)} N·m`)}`)}. Gleich.`, () => B.hebelSchraeg(p, { F2: `F_2 = ${n(k.F2)}` })],
    ], { falle: 'l_1 statt r_1 einsetzen. Eine schräge Kraft dreht schwächer.', alltag: 'Ziehst du schräg am Schraubenschlüssel, geht ein Teil deiner Kraft verloren.' });
  },

  ke7: (p) => {
    const k = p.a / p.h, q = { h: p.h, a: p.a, F: p.F, G: 0, e: 0, n: 0, u: ' m' };
    return E([
      [`Die Frage: Wie stark zieht das obere Lager? Der Kran will um U nach rechts kippen. Nur ${f('F_O')} hält ihn.`, kranM(q, { FO: 'F_O = ?' })],
      [`Vergleiche die Hebelarme: Die Last hat ${l(`a = ${p.a} m`)}, das Lager nur ${l(`h = ${p.h} m`)}. Die Last ist also ${eq(`${p.a} : ${p.h} = ${fmt(k)}`)}-mal so weit weg.`, hebe(kranM(q, { FO: 'F_O = ?' }), `a = ${p.a} m`, `h = ${p.h} m`)],
      [`Kurzer Hebel heisst grosse Kraft. ${f('F_O')} muss ${fmt(k)}-mal so gross sein wie die Last: ${eq(`${fmt(k)} · ${p.F} kN = ${f(`${fmt(p.v)} kN`)}`)}. Das ist die Antwort.`, mitZeilen(kranM(q, { FO: `F_O = ${fmt(p.v)} kN` }), [`F_O = ${p.F} kN · ${p.a} : ${p.h}`, `F_O = ${fmt(p.v)} kN`], { resultat: true })],
      [`Probe mit Momenten: ${eq(`${fmt(p.v)} kN · ${p.h} m = ${m(`${fmt(p.v * p.h)} kN·m`)}`)} und ${eq(`${p.F} kN · ${p.a} m = ${m(`${fmt(p.F * p.a)} kN·m`)}`)}. Gleich. Mit ${p.F} kN am Lager würde der Kran ${k > 1 ? 'abreissen' : 'zu stark gehalten'}.`, kranM(q, { FO: `F_O = ${fmt(p.v)} kN` })],
    ], { test: 'Im Kopf: Verhältnis der Hebelarme bilden, dann mal die Last.' });
  },

  ke8: (p) => {
    const Sy = p.S * Math.sin(rad(p.al)), Sx = p.S * Math.cos(rad(p.al)), g: Glied[] = [['F_S', `${fmt(p.S)} kN`], ['F_Sy', `${z3(Sy)} kN`], ['F', `${z3(p.F)} kN`]];
    const b = rechts(() => B.konsole(p, { F: 'F = ?', S: `F_S,max = ${fmt(p.S)} kN` }), 34);
    const e = (Y: string): Bild => () => eck({ links: true, hoch: true, punkt: 'C', x: Sx, y: Sy, X: 'F_Sx', Y, R: `F_S = ${fmt(p.S)} kN`, al: `α = ${p.al}°` });
    return E([
      [gegGes(`${f(`F_S = ${fmt(p.S)} kN`)} höchstens, α = ${p.al}°, ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}`, `${f('F')} höchstens in kN`), teil(b)],
      [`Die Kette läuft rückwärts. Bekannt ist das Ende: was der Stab aushält. Gesucht ist der Anfang: die Last. Also Stab → senkrechter Teil → Last.`, kette(b, g, 1)],
      [`Der Stab zieht schräg. Tragen hilft nur sein senkrechter Teil. Er liegt α gegenüber: ${eq(`${f('F_Sy')} = ${fmt(p.S)} kN · sin ${p.al}° = ${f(`${z3(Sy)} kN`)}`)}`, kette(e(`F_Sy = ${z3(Sy)} kN`), g, 2, [`F_Sy = ${fmt(p.S)} kN · sin ${p.al}°`])],
      [`Jetzt der Träger mit ${m('Drehpunkt')} A. Die Last dreht ${m('↻')}, der Stab hält ${m('↺')}: ${eq(`${f('F')} · ${l('a')} = ${f('F_Sy')} · ${l('l')}`)}`, kette(konsoleTraeger(p, { F: 'F = ?', Sy: `F_Sy = ${z3(Sy)} kN` }), g, 2)],
      [`Gesucht ist ${f('F')}, also durch ${l('a')} teilen: ${eq(`${f('F')} = ${z3(Sy)} kN · ${p.l} mm : ${p.a} mm = ${f(`${z3(p.F)} kN`)}`)}`, kette(konsoleTraeger(p, { F: `F = ${z3(p.F)} kN`, Sy: `F_Sy = ${z3(Sy)} kN` }), g, 3, [`F = ${z3(Sy)} kN · ${p.l} mm : ${p.a} mm`])],
      [`Kontrolle vorwärts: ${eq(`${z3(p.F)} · ${p.a} : ${p.l} = ${z3(Sy)} kN`)}, dann ${eq(`${z3(Sy)} : sin ${p.al}° = ${f(`${fmt(p.S)} kN`)}`)}. Das ist genau die erlaubte Stabkraft.`, () => B.konsole(p, { F: `F = ${z3(p.F)} kN`, S: `F_S = ${fmt(p.S)} kN` })],
    ], { falle: 'Durch l teilen wie vorher. Gesucht ist hier die Last, und ihr Hebelarm ist a.' });
  },

  ke9: (p) => {
    const k = riemenK(p), n = (x: number) => `${fmt(x)} N`, neu = (k.FW * p.c2) / p.l, W = `F_W = ${n(k.FW)}`, g: Glied[] = [['F_u', n(k.Fu)], ['F_W', n(k.FW)], ['F_A alt', n(k.FA)], ['F_A neu', n(neu)]];
    const t = (A: string, c: number, P2: 'A' | 'B' = 'B') => riemenTr(p, W, A, 'F_B', P2, c);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d = ${p.d} mm`)}, ${l(`l = ${p.l} mm`)}, ${l('c')} von ${l(`${p.c} mm`)} auf ${l(`${p.c2} mm`)}`, `a) Was passiert mit ${f('F_A')}? b) ${f('F_A')} neu in N`), teil(() => B.riemenscheibe({ M: p.M, d: p.d, l: p.l, c: p.c2 }))],
      [`Was bleibt gleich? Motor und Scheibe sind dieselben. ${eq(`${f('F_u')} = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.d} mm = ${f(n(k.Fu))}`)}. Beide Trume zusammen ziehen dreimal so stark: ${eq(f(W))}`, kette(() => scheibe({ F1: `F_1 = ${n(k.F1)}`, F2: `F_2 = ${n(k.Fu)}`, FW: W }), g, 2, [`F_W = 3 · ${n(k.Fu)}`])],
      [`Was ändert sich? Nur der Überstand ${l('c')}. Leg den ${m('Drehpunkt')} in B, dann fällt ${f('F_B')} weg: ${eq(`${f('F_A')} · ${l('l')} = ${f('F_W')} · ${l('c')}`)}`, kette(t('F_A', p.c), g, 2)],
      [`Vorher: ${eq(`${f('F_A')} = ${n(k.FW)} · ${p.c} mm : ${p.l} mm = ${f(n(k.FA))}`)}`, kette(t(`F_A = ${n(k.FA)}`, p.c), g, 3, [`F_A = ${n(k.FW)} · ${p.c} mm : ${p.l} mm`])],
      [`a) Jetzt ist ${l('c')} doppelt so lang. Links in der Gleichung ist ${l('l')} gleich geblieben. Also wird ${f('F_A')} <b>doppelt so gross</b>.`, hebe(kette(t('F_A', p.c2), g, 3), `c = ${p.c2} mm`)],
      [`b) ${eq(`${f('F_A')} = ${n(k.FW)} · ${p.c2} mm : ${p.l} mm = ${f(n(neu))}`)}`, kette(t(`F_A = ${n(neu)}`, p.c2), g, 4, [`F_A = ${n(k.FW)} · ${p.c2} mm : ${p.l} mm`])],
      [`Kontrolle: ${eq(`2 · ${n(k.FA)} ≈ ${n(neu)}`)}. Passt zu a). In der Praxis setzt man die Scheibe darum so nah wie möglich ans Lager.`, t(`F_A = ${n(neu)}`, p.c2)],
    ]);
  },

  ke10: (p) => {
    const k = zahnK(p), n = (x: number) => `${fmt(x)} N`, fb = (k.Fu * p.a) / p.l, g: Glied[] = [['F_u', n(k.Fu)], ['F_n', n(k.Fn)], ['F_B', n(k.FB)]];
    return E([
      [`Die Frage: Bens Hebelarm und seine Formel sehen gut aus. Prüf darum die Kette: Mit welcher <b>Kraft</b> geht er in die Lagerrechnung?`, tausche(() => B.zahnradwelle(p), ['F_n = ?', 'welche Kraft?'])],
      [`${f(`F_u = ${n(k.Fu)}`)} stimmt. Sie zeigt aber nur in Umfangsrichtung. Die Zahnflanke steht 20° schräg und drückt auch zur Welle hin.`, kette(zahnEck(k, 2, 'F_n'), g, 1)],
      [`Die Welle spürt beides zusammen, also die lange Seite: ${eq(`${f('F_n')} = ${n(k.Fu)} : cos 20° = ${f(n(k.Fn))}`)}. Dieses Glied hat Ben übersprungen.`, kette(zahnEck(k, 2, `F_n = ${n(k.Fn)}`), g, 2, [`F_n = ${n(k.Fu)} : cos 20°`])],
      [`Richtig: ${eq(`${f('F_B')} = ${n(k.Fn)} · ${p.a} mm : ${p.l} mm = ${f(n(k.FB))}`)}. Ben hat nur ${n(fb)}, also zu wenig.`, kette(zahnTr(p, `F_n = ${n(k.Fn)}`, 'F_A', `F_B = ${n(k.FB)}`), g, 3, [`F_B = ${n(k.Fn)} · ${p.a} mm : ${p.l} mm`])],
      [`Der Hebelarm ${l('a')} ist richtig, er beginnt bei A. Durch 2 teilen wäre falsch: Wie sich die Kraft aufteilt, steckt schon in ${l('a : l')}.`, zahnTr(p, `F_n = ${n(k.Fn)}`, `F_A = ${n(k.FA)}`, `F_B = ${n(k.FB)}`)],
    ], { test: 'Vor jedem Glied fragen: Ist das die ganze Kraft oder nur ein Teil davon?' });
  },

  ke11: (p) => {
    const k = riemenK(p), n = (x: number) => `${fmt(x)} N`, F = { F1: `F_1 = ${n(k.F1)}`, F2: `F_2 = ${n(k.Fu)}` };
    return E([
      [`Die Frage: Darf Ben ${f(n(k.F1))} und ${f(n(k.Fu))} voneinander abziehen? Schau, wohin die zwei Trume ziehen.`, () => scheibe(F)],
      [`Zum Drehen gilt die Differenz. Oben dreht ${f('F_1')} die Scheibe ${m('↻')}, unten bremst ${f('F_2')}. Übrig bleibt ${eq(`${f('F_u')} = ${n(k.F1)} − ${n(k.Fu)} = ${f(n(k.Fu))}`)}. Das hat Ben gerechnet.`, () => scheibe({ ...F, r: 'd : 2', Fu: true })],
      [`Gefragt ist aber, wie stark die Welle <b>gezogen</b> wird. Beide Trume ziehen nach rechts, in dieselbe Richtung. Also zusammenzählen: ${eq(`${f('F_W')} = ${n(k.F1)} + ${n(k.Fu)} = ${f(n(k.FW))}`)}`, mitZeilen(() => scheibe({ ...F, FW: `F_W = ${n(k.FW)}` }), [`F_W = ${n(k.F1)} + ${n(k.Fu)}`, `F_W = ${n(k.FW)}`], { resultat: true })],
      [`Bens Wert ist dreimal zu klein. Mit ihm wären die Lager viel zu schwach. Auch nur ${f('F_1')} wäre falsch, denn der Leertrum ist ebenfalls gespannt.`, riemenTr(p, `F_W = ${n(k.FW)}`, 'F_A', 'F_B', null)],
    ], { alltag: 'Zwei Leute ziehen nebeneinander am gleichen Wagen. Der Wagen spürt beide zusammen, nicht den Unterschied.' });
  },

  ke12: (p) => {
    const k = hebelK(p), fF = (p.F1 * p.l1) / p.l2, n = (x: number) => `${fmt(x)} N`, F1 = `F_1 = ${p.F1} N`, L = `l_1 = ${p.l1}`, g: Glied[] = [['r_1', `${fmt(k.r1)} mm`], ['M_1', `${fmt(k.M1)} N·m`], ['F_2', n(k.F2)]];
    return E([
      [`Die Frage: Ben erhält ${n(fF)} statt ${n(k.F2)}. Sein Wert ist zu gross. Such den Fehler im ersten Schritt, beim Hebelarm.`, () => wirksam({ be: p.be, F: F1, l: L })],
      [`${l('l_1')} wäre nur dann der Hebelarm, wenn ${f('F_1')} rechtwinklig zieht. Hier zieht sie unter ${p.be}°. Der Hebelarm geht rechtwinklig von D zur Wirkungslinie: ${eq(`${l('r_1')} = ${p.l1} mm · sin ${p.be}° = ${l(`${fmt(k.r1)} mm`)}`)}`, kette(() => wirksam({ be: p.be, F: F1, l: L, r: `r_1 = ${fmt(k.r1)}` }), g, 1, [`r_1 = ${p.l1} mm · sin ${p.be}°`])],
      [`Damit stimmt die Kette: ${eq(`${m('M_1')} = ${p.F1} N · ${fmt(k.r1 / 1000, 4)} m = ${m(`${fmt(k.M1)} N·m`)}`)} und ${eq(`${f('F_2')} = ${fmt(k.M1 * 1000)} N·mm : ${p.l2} mm = ${f(n(k.F2))}`)}`, kette(rechts(() => B.hebelSchraeg(p, { F2: `F_2 = ${n(k.F2)}` }), 2), g, 3, [`F_2 = ${fmt(k.M1 * 1000)} N·mm : ${p.l2} mm`])],
      [`Bens Fehler: Er nimmt den vollen Hebel ${l('l_1')}. Die anderen Schritte stimmen: ${l('l_2')} gehört zu ${f('F_2')}, und die Einheiten passen. Ein Fehler am Anfang zieht sich aber durch.`, () => wirksam({ be: p.be, F: F1, l: L, r: 'r_1 zählt', sinn: true })],
    ], { test: 'Bens Wert mal sin β gibt den richtigen Wert. So erkennst du diesen Fehler.' });
  },
};
