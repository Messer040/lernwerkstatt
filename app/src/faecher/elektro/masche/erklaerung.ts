// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { C, line, ref } from '../../../core/draw/svg';
import { dazu, E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { balken, ersatz, fokus, licht, plan, summe, V, wid } from '../reihenschaltung/erklaerung-bild';
import { schaltung, type Schalt } from './bilder';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const S = (o: Schalt): Bild => () => schaltung(o);
const Rg = (p: P): number => p.r1 + p.r2 + p.r3;
const mA = (u: number, r: number) => `${fmt((u / r) * 1000)} mA`;
const A = (u: number, r: number) => `${fmt(u / r, 4)} A`;
const O = (r: number) => `${fmt(r)} Ω`;
const rs = (p: P) => ({ r1: `${p.r1} Ω`, r2: `${p.r2} Ω`, r3: `${p.r3} Ω` });
/** Schaltung mit zwei Quellen. */
const zwei = (p: P, gleich: boolean, o: Partial<Schalt> = {}): Bild => S({ u01: `U01 = ${p.u1} V`, u02: `U02 = ${p.u2} V`, gleich, ...rs(p), ...o });
const STELLE = { R1: [260, 80, 72, 34], R2: [400, 80, 72, 34], R3: [330, 230, 72, 34], G1: [160, 155, 72, 76], G2: [500, 155, 72, 76] } as const;
/** Bauteile gelb hinterlegen. */
const an = (b: Bild, ...w: (keyof typeof STELLE)[]): Bild => w.reduce<Bild>((x, k) => licht(x, ...(STELLE[k] as unknown as [number, number, number, number])), b);
/** Grüne Strompfeile in der Leitung, einmal im Uhrzeigersinn herum. n = Anzahl Pfeile. */
const strom = (b: Bild, n = 4): Bild => dazu(b, (s) => ([[310, 80, 354, 80], [500, 86, 500, 120], [450, 230, 400, 230], [160, 224, 160, 190]] as const).slice(0, n)
  .forEach(([x1, y1, x2, y2]) => line(s, x1, y1, x2, y2, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') })));
const M = 'Umlaufrichtung M ↻';
const plusR = (p: P) => `${p.r1} Ω + ${p.r2} Ω + ${p.r3} Ω`;
const UU = (p: P) => `${l(`U01 = ${p.u1} V`)}, ${l(`U02 = ${p.u2} V`)}`;
const WW = (p: P) => `R1 = ${p.r1} Ω, R2 = ${p.r2} Ω, R3 = ${p.r3} Ω`;

export const SCHRITTE: SchrittMap = {
  e1: (p) => {
    const R = Rg(p), U = `U01 = ${p.u} V`, mk = (st?: string) => S({ u01: U, ...rs(p), strom: st }), i = mA(p.u, R);
    return E([
      [gegGes(`${l(U)}, ${WW(p)}`, `a) R, b) ${m('I')} in mA`), nurBis(mk('I = ?'), 'bauteil')],
      ['Fahre mit dem Finger der Leitung nach. Es gibt keine Abzweigung. Der Strom muss durch alle drei Widerstände: Reihenschaltung.', strom(mk('I'))],
      [`a) Jeder bremst denselben Strom noch einmal. Darum zählst du alle zusammen: ${eq(`R = ${plusR(p)} = ${O(R)}`)}`, mitZeilen(an(mk('I = ?'), 'R1', 'R2', 'R3'), [`R = ${plusR(p)}`, `R = ${O(R)}`], { resultat: true })],
      ['Zeichne einfacher: Für die Quelle ist es, als hinge nur ein einziger Widerstand R an ihr.', ersatz(O(R), { U, I: 'I = ?' })],
      [`b) ${eq(`${m('I')} = ${l(`${p.u} V`)} : ${O(R)} = ${A(p.u, R)}`)}. In mA mal 1000: ${m(`I = ${i}`)}`, mitZeilen(ersatz(O(R), { U, I: `I = ${i}` }), [`I = ${p.u} V : ${O(R)} = ${A(p.u, R)}`, `I = ${i}`], { resultat: true })],
      [`Kontrolle rückwärts mit den Teilspannungen: ${summe([p.r1, p.r2, p.r3].map((r) => V((r * p.u) / R)), `${p.u} V`)}. Zusammen ist das die Quellenspannung.`, S({ u01: U, ...rs(p), strom: `I = ${i}`, abfall: [V((p.r1 * p.u) / R), V((p.r2 * p.u) / R), V((p.r3 * p.u) / R)] })],
    ]);
  },

  e2: (p) => {
    const U = `U01 = ${p.u} V`, I = `I = ${p.i} mA`, i = `${fmt(p.i / 1000, 3)} A`, mk = (r3: string, ab?: [string, string, string]) => S({ u01: U, r1: `${p.r1} Ω`, r2: `${p.r2} Ω`, r3, strom: I, abfall: ab });
    return E([
      [gegGes(`${l(U)}, ${m(I)}, R1 = ${p.r1} Ω, R2 = ${p.r2} Ω`, 'a) R, b) R3'), nurBis(mk('?'), 'bauteil')],
      ['An R3 kennst du nur den Strom, die Spannung nicht. Für den ganzen Kreis kennst du aber beides. Fange darum mit dem Ganzen an.', an(mk('?'), 'R3')],
      [`Zuerst die Einheit: ${eq(`${p.i} mA : 1000 = ${m(i)}`)}. Mit V und A bekommst du Ω.`, mitZeilen(hebe(mk('?'), I), [`I = ${p.i} mA : 1000 = ${i}`])],
      [`a) ${eq(`R = ${l(`${p.u} V`)} : ${m(i)} = ${O(p.rg)}`)}. So viel haben alle drei zusammen.`, mitZeilen(ersatz(O(p.rg), { U, I }), [`R = ${p.u} V : ${i}`, `R = ${O(p.rg)}`], { resultat: true })],
      [`b) R1 und R2 sind schon ein Teil davon. Zieh sie ab: ${eq(`R3 = ${O(p.rg)} − ${p.r1} Ω − ${p.r2} Ω = ${O(p.r3)}`)}`, mitZeilen(an(mk(O(p.r3)), 'R3'), [`R3 = ${O(p.rg)} − ${p.r1} Ω − ${p.r2} Ω`, `R3 = ${O(p.r3)}`], { resultat: true })],
      [`Kontrolle: Spannungen mit R · I: ${summe([p.r1, p.r2, p.r3].map((r) => V((r * p.i) / 1000)), `${p.u} V`)}. Genau die Quellenspannung.`, mk(O(p.r3), [V((p.r1 * p.i) / 1000), V((p.r2 * p.i) / 1000), V((p.r3 * p.i) / 1000)])],
    ]);
  },

  e3: (p) => {
    const g = p.r1 * 1000, b = plan(wid([`${fmt(p.r1)} kΩ`, `${p.r2} Ω`])), b2 = plan(wid([O(g), `${p.r2} Ω`]));
    return E([
      [gegGes(`${fmt(p.r1)} kΩ und ${p.r2} Ω in Reihe`, 'R ungefähr, nur geschätzt'), b],
      ['Achte auf die Einheiten. Einmal steht kΩ, einmal Ω. Die Zahlen selbst darfst du so nicht vergleichen.', hebe(b, `${fmt(p.r1)} kΩ`, `${p.r2} Ω`)],
      [`Bringe beide auf Ω: ${eq(`${fmt(p.r1)} kΩ = ${O(g)}`)}. Jetzt siehst du es: Der eine ist riesig, der andere winzig.`, balken(b2, [{ a: g, oben: O(g), hell: true }, { a: p.r2, oben: '' }], `lang = ${O(g)}, kurz = ${p.r2} Ω`)],
      [`In Reihe zählst du zusammen. Der kleine macht nur etwa ${fmt((p.r2 / g) * 100, 1)} % vom grossen aus. Das fällt beim Schätzen weg: <b>ca. ${fmt(p.r1)} kΩ</b>.`, mitZeilen(fokus(b2, 2, 0), [`R ≈ ${fmt(p.r1)} kΩ`], { resultat: true })],
      [`Kontrolle, genau gerechnet: ${eq(`${O(g)} + ${p.r2} Ω = ${O(g + p.r2)}`)}. Das ist fast ${O(g)}. Und R ist grösser als der grösste einzelne, wie es in Reihe sein muss.`, mitZeilen(ersatz(O(g + p.r2), {}), [`${O(g + p.r2)} ≈ ${fmt(p.r1)} kΩ`])],
    ]);
  },

  e4: (p) => {
    const g = p.gleich as boolean, x = g ? p.u1 + p.u2 : p.u1 - p.u2, z = g ? '+' : '−', b = S({ u01: `U01 = ${p.u1} V`, u02: `U02 = ${p.u2} V`, gleich: g, r1: '', r2: '', r3: '' });
    return E([
      [gegGes(UU(p), `a) Polung, b) ${l('ΣU0')}`), b],
      ['M ist deine Laufrichtung: im Uhrzeigersinn. Links gehst du also nach oben, rechts nach <b>unten</b>. Das brauchst du gleich.', hebe(b, M)],
      [`Linke Quelle: Der Pfeil zeigt nach oben. Du gehst dort auch nach oben. ${l('U01')} hilft mit und zählt <b>plus</b>.`, mitZeilen(an(b, 'G1'), [`+ ${p.u1} V`])],
      [`Rechte Quelle: Du gehst nach unten. Der Pfeil zeigt nach ${g ? 'unten, also mit dir. U02 zählt auch <b>plus</b>.' : 'oben, also dir entgegen. U02 zählt <b>minus</b>.'}`, mitZeilen(an(b, 'G2'), [`${z} ${p.u2} V`])],
      [`a) ${g ? 'Beide treiben den Strom in dieselbe Richtung: <b>gleich gepolt</b>. Achtung: Auf dem Papier zeigen die Pfeile verschieden. Entscheidend ist aber der Umlauf.' : 'Die Quellen arbeiten gegeneinander: <b>entgegengesetzt gepolt</b>. Achtung: Auf dem Papier zeigen beide Pfeile nach oben. Entscheidend ist aber der Umlauf.'}`, an(b, 'G1', 'G2')],
      [`b) ${eq(`${l('ΣU0')} = ${p.u1} V ${z} ${p.u2} V = ${l(`${x} V`)}`)}`, mitZeilen(an(b, 'G1', 'G2'), [`ΣU0 = ${p.u1} V ${z} ${p.u2} V`, `ΣU0 = ${x} V`], { resultat: true })],
      [`Kontrolle: ${g ? `Quellen, die sich helfen, geben mehr als jede allein. ${x} V ist mehr als ${p.u1} V.` : `Quellen, die sich bremsen, geben weniger als die stärkere allein. ${x} V ist weniger als ${p.u1} V.`} Du könntest beide durch eine Quelle ersetzen.`, S({ u01: `ΣU0 = ${x} V`, r1: '', r2: '', r3: '' })],
    ]);
  },

  e5: (p) => {
    const R = Rg(p), a = p.u1 + p.u2, b = p.u1 - p.u2;
    return E([
      [gegGes(`${UU(p)}, ${WW(p)}`, `${m('I')} in mA, a) gleich gepolt, b) entgegengesetzt`), nurBis(zwei(p, true, { strom: 'I = ?' }), 'bauteil')],
      ['Es gibt nur einen Weg, also nur <b>einen</b> Strom. Er hängt von zwei Dingen ab: was antreibt (ΣU0) und was bremst (R).', strom(zwei(p, true, { strom: 'I' }))],
      [`Das Bremsen ist in a) und b) gleich. Rechne R nur einmal: ${eq(`R = ${plusR(p)} = ${O(R)}`)}`, mitZeilen(an(zwei(p, true, { strom: 'I = ?' }), 'R1', 'R2', 'R3'), [`R = ${plusR(p)} = ${O(R)}`])],
      [`a) Beide Quellen treiben im Uhrzeigersinn: ${eq(`${l('ΣU0')} = ${p.u1} V + ${p.u2} V = ${l(`${a} V`)}`)}`, mitZeilen(an(zwei(p, true, { strom: 'I = ?' }), 'G1', 'G2'), [`ΣU0 = ${p.u1} V + ${p.u2} V = ${a} V`])],
      [`${eq(`${m('I')} = ${a} V : ${O(R)} = ${A(a, R)} = ${m(mA(a, R))}`)}`, mitZeilen(ersatz(O(R), { U: `ΣU0 = ${a} V`, I: `I = ${mA(a, R)}` }), [`I = ${a} V : ${O(R)} = ${A(a, R)}`, `I = ${mA(a, R)}`], { resultat: true })],
      [`b) Jetzt ist U02 umgedreht. Ihr Pfeil zeigt gegen M. Sie bremst: ${eq(`${l('ΣU0')} = ${p.u1} V − ${p.u2} V = ${l(`${b} V`)}`)}`, mitZeilen(an(zwei(p, false, { strom: 'I = ?' }), 'G2'), [`ΣU0 = ${p.u1} V − ${p.u2} V = ${b} V`])],
      [`${eq(`${m('I')} = ${b} V : ${O(R)} = ${A(b, R)} = ${m(mA(b, R))}`)}. Die Richtung gibt die stärkere Quelle U01 vor.`, mitZeilen(ersatz(O(R), { U: `ΣU0 = ${b} V`, I: `I = ${mA(b, R)}` }), [`I = ${b} V : ${O(R)} = ${A(b, R)}`, `I = ${mA(b, R)}`], { resultat: true })],
      [`Kontrolle für b): ${summe([p.r1, p.r2, p.r3].map((r) => V((r * b) / R)), `${b} V`)}. Die Teilspannungen ergeben ΣU0.`, zwei(p, false, { strom: `I = ${mA(b, R)}`, abfall: [V((p.r1 * b) / R), V((p.r2 * b) / R), V((p.r3 * b) / R)] })],
    ]);
  },

  e6: (p) => {
    const R = Rg(p), a = p.u1 + p.u2, b = p.u1 - p.u2;
    return E([
      [gegGes(`${UU(p)}, ${WW(p)}`, `a) was macht ${m('I')} beim Umpolen, b) ${m('I')} nachher`), zwei(p, true, { strom: 'I' })],
      [`Vorher: Beide Pfeile laufen mit M. Die Quellen helfen sich: ${eq(`${l('ΣU0')} = ${p.u1} V + ${p.u2} V = ${a} V`)}`, mitZeilen(an(zwei(p, true, { strom: 'I' }), 'G1', 'G2'), [`vorher: ΣU0 = ${a} V`])],
      [`Umpolen heisst: Plus und Minus von U02 tauschen. Der Pfeil dreht sich um. Jetzt bremst sie: ${eq(`${l('ΣU0')} = ${p.u1} V − ${p.u2} V = ${b} V`)}`, mitZeilen(an(zwei(p, false, { strom: 'I = ?' }), 'G2'), [`nachher: ΣU0 = ${p.u1} V − ${p.u2} V = ${b} V`])],
      [`a) An den Widerständen hat niemand etwas geändert. Weniger Antrieb bei gleichem R: <b>I wird kleiner</b>. Null wäre I nur bei zwei gleich starken Quellen.`, mitZeilen(an(zwei(p, false, { strom: 'I = ?' }), 'R1', 'R2', 'R3'), [`ΣU0: ${a} V → ${b} V, R gleich`, 'I wird kleiner'], { resultat: true })],
      [`b) Für die Zahl brauchst du R: ${eq(`R = ${plusR(p)} = ${O(R)}`)}`, mitZeilen(an(zwei(p, false, { strom: 'I = ?' }), 'R1', 'R2', 'R3'), [`R = ${O(R)}`])],
      [`${eq(`${m('I')} = ${b} V : ${O(R)} = ${A(b, R)} = ${m(mA(b, R))}`)}`, mitZeilen(zwei(p, false, { strom: `I = ${mA(b, R)}` }), [`I = ${b} V : ${O(R)} = ${A(b, R)}`, `I = ${mA(b, R)}`], { resultat: true })],
      [`Kontrolle: Vorher waren es ${a} V : ${O(R)} = ${mA(a, R)}. Nachher sind es ${mA(b, R)}. Wirklich kleiner, das passt zu a).`, balken(null, [{ a: b, oben: `nachher ${b} V`, hell: true }, { a: a - b, oben: 'fehlt' }], `vorher ${a} V`)],
    ]);
  },

  e7: (p) => {
    const R = Rg(p), i = `${fmt(p.i / 1000, 3)} A`, ud = `${fmt(p.ud, 2)} V`, u1 = `${fmt(p.u1, 2)} V`, u2 = `${fmt(p.u2)} V`, t = (r: number) => `${fmt((r * p.i) / 1000, 2)} V`;
    const mk = (b: string, ab?: [string, string, string]) => S({ u01: `U01 = ${u1}`, u02: b, gleich: false, ...rs(p), strom: `I = ${p.i} mA`, abfall: ab });
    return E([
      [gegGes(`${l(`U01 = ${u1}`)}, ${m(`I = ${p.i} mA`)}, ${WW(p)}, entgegengesetzt gepolt`, l('U02')), nurBis(mk('U02 = ?'), 'bauteil')],
      ['U02 steht gegen U01. Was nach dem Abziehen übrig bleibt, treibt den Strom. Diesen Rest kannst du an den Widerständen ausrechnen.', an(mk('U02 = ?'), 'G1', 'G2')],
      [`Alle Widerstände: ${eq(`R = ${plusR(p)} = ${O(R)}`)}`, mitZeilen(an(mk('U02 = ?'), 'R1', 'R2', 'R3'), [`R = ${plusR(p)} = ${O(R)}`])],
      [`Strom in A: ${p.i} mA = ${i}. So viel Spannung brauchen die Widerstände: ${eq(`${l('ΣU0')} = ${i} · ${O(R)} = ${l(ud)}`)}`, mitZeilen(ersatz(O(R), { U: `ΣU0 = ${ud}`, I: `I = ${p.i} mA` }), [`ΣU0 = ${i} · ${O(R)} = ${ud}`])],
      [`U01 liefert mehr als das. Den Unterschied nimmt U02 weg: ${eq(`${l('U02')} = ${l('U01')} − ${l('ΣU0')}`)}`, balken(mk('U02 = ?'), [{ a: p.ud, oben: `ΣU0 = ${ud}` }, { a: p.u2, oben: 'U02 = ?', hell: true }], `U01 = ${u1}`, C.L)],
      [`${eq(`${l('U02')} = ${u1} − ${ud} = ${l(u2)}`)}`, mitZeilen(an(mk(`U02 = ${u2}`), 'G2'), [`U02 = ${u1} − ${ud}`, `U02 = ${u2}`], { resultat: true })],
      [`Kontrolle, einmal herum: Teilspannungen ${t(p.r1)}, ${t(p.r2)} und ${t(p.r3)}. ${summe([t(p.r1), t(p.r2), t(p.r3), u2], u1)}. Das ist U01.`, mk(`U02 = ${u2}`, [t(p.r1), t(p.r2), t(p.r3)])],
    ]);
  },

  e8: (p) => {
    const R = Rg(p), a = p.u1 + p.u2, b = p.u1 - p.u2, ua = V((a / R) * p.r3), ub = V((b / R) * p.r3);
    const mk = (g: boolean, I: string, u3: string) => zwei(p, g, { strom: I, abfall: ['U1', 'U2', u3] });
    return E([
      [gegGes(`${UU(p)}, ${WW(p)}`, `${f('U3')}, a) gleich gepolt, b) entgegengesetzt`), nurBis(mk(true, 'I', 'U3 = ?'), 'bauteil')],
      [`Für ${f('U3')} brauchst du ${eq(`R3 · ${m('I')}`)}. R3 kennst du, der Strom fehlt. Er ist überall gleich. Also rechnest du ihn aus der ganzen Masche.`, an(mk(true, 'I = ?', 'U3 = ?'), 'R3')],
      [`${eq(`R = ${plusR(p)} = ${O(R)}`)}. Dieser Wert gilt für a) und b).`, mitZeilen(an(mk(true, 'I = ?', 'U3 = ?'), 'R1', 'R2', 'R3'), [`R = ${plusR(p)} = ${O(R)}`])],
      [`a) Gleich gepolt, also addieren: ${eq(`${l('ΣU0')} = ${p.u1} + ${p.u2} = ${a} V`)}. Dann ${eq(`${m('I')} = ${a} V : ${O(R)} = ${m(A(a, R))}`)}`, mitZeilen(an(mk(true, `I = ${mA(a, R)}`, 'U3 = ?'), 'G1', 'G2'), [`ΣU0 = ${p.u1} V + ${p.u2} V = ${a} V`, `I = ${a} V : ${O(R)} = ${A(a, R)}`])],
      [`${eq(`${f('U3')} = ${p.r3} Ω · ${A(a, R)} = ${f(ua)}`)}`, mitZeilen(an(mk(true, `I = ${mA(a, R)}`, ua), 'R3'), [`U3 = ${p.r3} Ω · ${A(a, R)} = ${ua}`], { resultat: true })],
      [`b) U02 ist umgedreht, also abziehen: ${eq(`${l('ΣU0')} = ${p.u1} − ${p.u2} = ${b} V`)}. Dann ${eq(`${m('I')} = ${b} V : ${O(R)} = ${m(A(b, R))}`)}`, mitZeilen(an(mk(false, `I = ${mA(b, R)}`, 'U3 = ?'), 'G2'), [`ΣU0 = ${p.u1} V − ${p.u2} V = ${b} V`, `I = ${b} V : ${O(R)} = ${A(b, R)}`])],
      [`${eq(`${f('U3')} = ${p.r3} Ω · ${A(b, R)} = ${f(ub)}`)}`, mitZeilen(an(mk(false, `I = ${mA(b, R)}`, ub), 'R3'), [`U3 = ${p.r3} Ω · ${A(b, R)} = ${ub}`], { resultat: true })],
      [`Kontrolle: R3 hat ${fmt((p.r3 / R) * 100, 1)} % von R. Dann hat er auch so viel von ΣU0: von ${a} V sind das ${ua}, von ${b} V sind es ${ub}. Passt.`, balken(null, [{ a: p.r1, oben: 'R1' }, { a: p.r2, oben: 'R2' }, { a: p.r3, oben: 'R3', unten: ua, hell: true }], `ΣU0 = ${a} V`)],
    ]);
  },

  e9: (p) => {
    const R = Rg(p), s = p.u1 + p.u2, i = A(s, R), w = [p.r1, p.r2, p.r3] as number[], u = w.map((r) => V((s / R) * r)), mk = (n: number, I = `I = ${mA(s, R)}`) => zwei(p, true, { strom: I, abfall: [0, 1, 2].map((k) => (k < n ? u[k] : `U${k + 1} = ?`)) as [string, string, string] });
    return E([
      [gegGes(`${UU(p)}, gleich gepolt, ${WW(p)}`, `${f('U1')}, ${f('U2')}, ${f('U3')} und ihre Summe`), nurBis(mk(0, 'I = ?'), 'bauteil')],
      ['Drei Spannungen gesucht, aber ein einziger Strom fliesst durch alle. Hast du ihn, ist der Rest dreimal dieselbe Rechnung.', strom(mk(0, 'I = ?'))],
      [`Antrieb: ${eq(`${l('ΣU0')} = ${p.u1} V + ${p.u2} V = ${s} V`)}. Bremse: ${eq(`R = ${plusR(p)} = ${O(R)}`)}`, mitZeilen(an(mk(0, 'I = ?'), 'G1', 'G2'), [`ΣU0 = ${p.u1} V + ${p.u2} V = ${s} V`, `R = ${O(R)}`])],
      [`${eq(`${m('I')} = ${s} V : ${O(R)} = ${m(i)}`)}. Lass diesen Wert ungerundet im Rechner stehen.`, mitZeilen(ersatz(O(R), { U: `ΣU0 = ${s} V`, I: `I = ${mA(s, R)}` }), [`I = ${s} V : ${O(R)} = ${i}`])],
      ...w.map((r, k): [string, Bild] => [`${'abc'[k]}) ${eq(`${f(`U${k + 1}`)} = ${r} Ω · ${i} = ${f(u[k])}`)}`, mitZeilen(an(mk(k + 1), (['R1', 'R2', 'R3'] as const)[k]), [`U${k + 1} = ${r} Ω · ${i} = ${u[k]}`], { resultat: true })]),
      [`d) Zusammenzählen: ${summe(u, `${s} V`)}. Das ist genau ${l('ΣU0')}. Was die Quellen liefern, liegt an den Widerständen. Damit ist deine Rechnung auch gleich kontrolliert.`, mitZeilen(balken(null, w.map((r, k) => ({ a: r, oben: `R${k + 1}`, unten: u[k] })), `ΣU0 = ${s} V`), [`U1 + U2 + U3 = ${s} V`], { resultat: true })],
    ]);
  },

  e10: (p) => {
    const R = Rg(p), s = p.u1 + p.u2, x = p.u1 - p.u2;
    return E([
      [`${gegGes(`${UU(p)}, <b>gleich</b> gepolt, ${WW(p)}`, `a) der Fehler, b) der richtige ${m('I')}`)}<br>Zeichne zuerst selbst: links U01, rechts U02, drei Widerstände.`, nurBis(zwei(p, true, { strom: 'I = ?' }), 'bauteil')],
      ['Gleich gepolt heisst: Beide Pfeile laufen in Umlaufrichtung. Links zeigt er nach oben, rechts nach unten.', an(zwei(p, true, { strom: 'I = ?' }), 'G1', 'G2')],
      [`Prüfe jetzt Zeile für Zeile. Sie teilt durch ${O(R)}. ${eq(`${plusR(p)} = ${O(R)}`)}. Das stimmt. Auch I = U : R ist richtig.`, mitZeilen(an(zwei(p, true, { strom: 'I = ?' }), 'R1', 'R2', 'R3'), [`R = ${O(R)}  ✓`, 'I = ΣU0 : R  ✓'])],
      [`a) Bleibt ${l('ΣU0')}. Sie rechnet ${p.u1} V − ${p.u2} V = ${x} V. Das wäre richtig, wenn U02 umgedreht wäre, wie hier im Bild. So ist die Schaltung aber nicht.`, mitZeilen(an(zwei(p, false), 'G2'), [`${p.u1} V − ${p.u2} V gilt nur hier`])],
      [`Richtig: Quellen in derselben Richtung <b>addieren</b>. ${eq(`${l('ΣU0')} = ${p.u1} V + ${p.u2} V = ${l(`${s} V`)}`)}`, mitZeilen(an(zwei(p, true, { strom: 'I = ?' }), 'G1', 'G2'), [`ΣU0 = ${p.u1} V + ${p.u2} V = ${s} V`], { resultat: true })],
      [`b) ${eq(`${m('I')} = ${s} V : ${O(R)} = ${A(s, R)} = ${m(mA(s, R))}`)}`, mitZeilen(zwei(p, true, { strom: `I = ${mA(s, R)}` }), [`I = ${s} V : ${O(R)} = ${A(s, R)}`, `I = ${mA(s, R)}`], { resultat: true })],
      [`Kontrolle: U01 allein gäbe ${mA(p.u1, R)}. Mit Hilfe von U02 muss es mehr sein: ${mA(s, R)}. Die Schülerin hatte ${mA(x, R)}, also weniger. Das kann nicht stimmen.`, ersatz(O(R), { U: `ΣU0 = ${s} V`, I: `I = ${mA(s, R)}` })],
    ]);
  },

  e11: () => {
    const b = S({ u01: 'U01', u02: 'U02', gleich: true, r1: '', r2: '', r3: '', strom: 'I' });
    return E([
      [gegGes('Masche mit zwei Quellen und drei Widerständen', `warum ${m('I')} überall gleich ist`), b],
      ['Folge dem Strom ab der linken Quelle. Er fliesst durch R1. Gibt es danach einen Abzweig? Nein. Also muss alles weiter zu R2.', strom(b, 1)],
      ['Weiter durch die rechte Quelle, durch R3 und zurück. Nirgends ein Punkt, an dem sich die Leitung teilt. <b>Der Strom hat nur einen Weg.</b>', mitZeilen(strom(b), ['keine Verzweigung → ein Strom'], { resultat: true })],
      ['Wird Strom in R1 verbraucht? Nein. Was hineinfliesst, fliesst auch heraus. Kleiner wird nur die übrige Spannung.', an(strom(b), 'R1')],
      ['Müssen die Widerstände gleich sein? Auch nicht. Beispiel: 10 Ω, 20 Ω, 30 Ω an 6 V. Der Strom ist überall 0,1 A. Verschieden sind nur die Spannungen.', S({ u01: 'ΣU0 = 6 V', r1: '10 Ω', r2: '20 Ω', r3: '30 Ω', strom: 'I = 0,1 A', abfall: ['1 V', '2 V', '3 V'] })],
      ['Und die Quellen? Beide liegen im selben Weg. Sie wirken zusammen als ΣU0. Keine bestimmt den Strom allein.', an(b, 'G1', 'G2')],
    ]);
  },

  e12: (p) => {
    const alt = Rg(p), R = alt + p.r3, s = p.u1 + p.u2, r3 = 2 * p.r3, u3 = V((s / R) * r3), u3a = V((s / alt) * p.r3), n = { ...p, r3 };
    return E([
      [gegGes(`${UU(p)}, gleich gepolt, ${WW(p)}, dann R3 verdoppelt`, `neu: a) R, b) ${m('I')}, c) ${f('U3')}`), nurBis(zwei(p, true, { strom: 'I' }), 'bauteil')],
      [`Nur R3 ändert sich: ${eq(`2 · ${p.r3} Ω = ${r3} Ω`)}. R1, R2 und die Quellen bleiben, wie sie sind.`, mitZeilen(an(zwei(n, true, { strom: 'I = ?' }), 'R3'), [`R3 neu = 2 · ${p.r3} Ω = ${r3} Ω`])],
      [`a) ${eq(`R = ${plusR(n)} = ${O(R)}`)}. Nicht das Doppelte vom alten R, denn nur einer ist grösser geworden.`, mitZeilen(an(zwei(n, true, { strom: 'I = ?' }), 'R1', 'R2', 'R3'), [`R = ${plusR(n)}`, `R = ${O(R)}`], { resultat: true })],
      [`Der Antrieb bleibt gleich. Beide Quellen laufen mit M: ${eq(`${l('ΣU0')} = ${p.u1} V + ${p.u2} V = ${l(`${s} V`)}`)}`, mitZeilen(an(zwei(n, true, { strom: 'I = ?' }), 'G1', 'G2'), [`ΣU0 = ${p.u1} V + ${p.u2} V = ${s} V`])],
      [`b) ${eq(`${m('I')} = ${s} V : ${O(R)} = ${A(s, R)} = ${m(mA(s, R))}`)}. Den alten Strom darfst du nicht mehr verwenden.`, mitZeilen(ersatz(O(R), { U: `ΣU0 = ${s} V`, I: `I = ${mA(s, R)}` }), [`I = ${s} V : ${O(R)} = ${A(s, R)}`, `I = ${mA(s, R)}`], { resultat: true })],
      [`c) Neuer Widerstand mal neuer Strom: ${eq(`${f('U3')} = ${r3} Ω · ${A(s, R)} = ${f(u3)}`)}`, mitZeilen(an(zwei(n, true, { strom: `I = ${mA(s, R)}`, abfall: ['U1', 'U2', u3] }), 'R3'), [`U3 = ${r3} Ω · ${A(s, R)} = ${u3}`], { resultat: true })],
      [`Vergleich mit vorher: ${mA(s, alt)} und U3 = ${u3a}. Der Strom sinkt, U3 steigt. Aber nicht aufs Doppelte, weil der Strom kleiner wurde.`, balken(null, [{ a: p.r1, oben: 'R1' }, { a: p.r2, oben: 'R2' }, { a: p.r3, oben: 'R3', unten: u3a, hell: true }], `vorher: ΣU0 = ${s} V`)],
      [`Kontrolle: ${summe([p.r1, p.r2, r3].map((r) => V((s / R) * r)), `${s} V`)}. Zusammen wieder ${l('ΣU0')}.`, balken(null, [{ a: p.r1, oben: 'R1', unten: V((s / R) * p.r1) }, { a: p.r2, oben: 'R2', unten: V((s / R) * p.r2) }, { a: r3, oben: 'R3', unten: u3, hell: true }], `nachher: ΣU0 = ${s} V`)],
    ]);
  },
};
