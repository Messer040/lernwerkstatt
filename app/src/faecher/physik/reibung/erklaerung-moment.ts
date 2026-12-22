// Bild-Erklärung im Prüfungsstil: Karten «moment», «durchdrehen» und «rollen». Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { waage } from '../kraefte-zerlegen/erklaerung-bilder';
import * as A from './bilder-abwechslung';
import * as B from './bilder';
import * as Z from './erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';
import { scheibenbremse } from './bilder-ap';

const g = 9.81;
const FN = f('F_N'), FR = f('F_R'), M_ = m('M');
const bild = (id: string, p: unknown): Bild => () => [...AUFGABEN, ...RB].find((t) => t.id === id)!.draw!(p as never);

export const SCHRITTE_MOMENT: SchrittMap = {
  // ───────── Reibungsmoment ─────────
  r5: (p) => {
    const R = p.mu * p.FN, Rt = `F_R = ${fmt(R)} N`, r = fmt(p.d / 2000, 3), M = `M = ${fmt((R * p.d) / 2000)} N·m`, b = (o = {}): Bild => () => B.bremse(p, o);
    return E([
      [gegGes(`${f(`F_N = ${p.FN} N`)}, ${l(`d = ${p.d} mm`)}, μ = ${fmt(p.mu, 2)}`, `a) ${FR} am Umfang, b) ${m('Bremsmoment M')}`), b()],
      [`Die Backe drückt mit ${FN} zur Mitte. Das allein bremst nicht. Erst die Reibung am Umfang wirkt gegen die Drehung.`, hebe(b(), 'F_R = ?')],
      [`a) ${eq(`${FR} = ${fmt(p.mu, 2)} · ${p.FN} N = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(b({ FR: Rt }), [`F_R = ${fmt(p.mu, 2)} · ${p.FN} N`, Rt], { resultat: true })],
      [`${FR} greift am Rand an. Der Hebelarm reicht von der Achse bis zum Rand: ${eq(`${l('r')} = ${p.d} mm : 2 = ${l(`${r} m`)}`)}`, Z.scheibe({ FR: Rt, r: `r = ${r} m`, belag: false })],
      [`b) ${eq(`${M_} = ${fmt(R)} N · ${r} m = ${m(`${fmt((R * p.d) / 2000)} N·m`)}`)}`, mitZeilen(b({ FR: Rt, M }), [`M = ${fmt(R)} N · ${r} m`, M], { resultat: true })],
      [`Kontrolle rückwärts: ${fmt((R * p.d) / 2000)} N·m : ${r} m ≈ ${fmt(R)} N. Und ${FR} ist kleiner als ${FN}, weil μ kleiner als 1 ist.`, b({ FR: Rt, M })],
    ], { falle: 'Mit dem ganzen Durchmesser rechnen oder mm stehen lassen.' });
  },
  rbx1: (p) => {
    const N = p.FN * 1000, R = p.mu * N, r = fmt(p.d / 2000, 3), M = fmt((2 * R * p.d) / 2000), b = () => B.rutschkupplung(p);
    return E([
      [gegGes(`${f(`F_N = ${fmt(p.FN)} kN = ${fmt(N)} N`)}, μ = ${fmt(p.mu)}, ${l(`d = ${p.d} mm`)}, 2 Reibflächen`, `a) ${FR}, b) ${m('Drehmoment M')}`), b],
      ['Die Tellerfedern pressen die Beläge an das Kettenrad. Die Reibung nimmt das Kettenrad mit. Es wird links und rechts geklemmt: zwei Reibflächen.', hebe(b, '2 Reibflächen (Kupplungsbeläge)', 'Tellerfedern')],
      [`a) Eine Fläche: ${eq(`${FR} = ${fmt(p.mu)} · ${fmt(N)} N = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(b, [`F_R = ${fmt(p.mu)} · ${fmt(N)} N`, `F_R = ${fmt(R)} N`], { resultat: true })],
      [`Blick auf den Belag: ${FR} wirkt am mittleren Reibradius ${eq(`${l('r')} = ${p.d} mm : 2 = ${l(`${r} m`)}`)}`, Z.scheibe({ FR: 'F_R', r: `r = ${r} m`, z: 'eine von zwei Reibflächen' })],
      [`b) Zwei Flächen geben das doppelte Moment: ${eq(`${M_} = 2 · ${fmt(R)} N · ${r} m = ${m(`${M} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: 'r', M: 'M', z: '2 Reibflächen' }), [`M = 2 · ${fmt(R)} N · ${r} m`, `M = ${M} N·m`], { resultat: true })],
      [`Kontrolle: Eine Fläche schafft ${fmt((R * p.d) / 2000)} N·m, zwei schaffen ${M} N·m. Wird mehr verlangt, rutscht die Kupplung und schützt die Maschine.`, b],
    ], { falle: 'Eine Reibfläche vergessen. Und der Hebelarm ist r, nicht d.' });
  },
  rb2: (p) => {
    const R = p.mu * p.FN, r = fmt(p.d / 2000, 4), M = fmt((R * p.d) / 2000, 3), b = () => B.luefter(p);
    return E([
      [gegGes(`${f(`F_N = ${p.FN} N`)}, μ = ${fmt(p.mu)}, ${l(`d = ${p.d} mm`)}, 1 Reibfläche`, `a) ${FR}, b) ${m('Reibungsmoment M_R')}`), b],
      ['Fliesst Strom, zieht der Magnet die Scheibe an den Belag. Nur dort berühren sie sich: eine einzige Reibfläche.', hebe(b, 'Ringmagnet', 'Kupplungsbelag (1 Reibfläche)')],
      [`a) ${eq(`${FR} = ${fmt(p.mu)} · ${p.FN} N = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(b, [`F_R = ${fmt(p.mu)} · ${p.FN} N`, `F_R = ${fmt(R)} N`], { resultat: true })],
      [`Von vorne gesehen: ${FR} greift am Belag an. Hebelarm: ${eq(`${l('r')} = ${p.d} mm : 2 = ${l(`${r} m`)}`)}`, Z.scheibe({ FR: `F_R = ${fmt(R)} N`, r: `r = ${r} m` })],
      [`b) ${eq(`${m('M_R')} = ${fmt(R)} N · ${r} m = ${m(`${M} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: 'r', M: 'M_R' }), [`M_R = ${fmt(R)} N · ${r} m`, `M_R = ${M} N·m`], { resultat: true })],
      [`Kontrolle in mm: ${fmt(R)} N · ${fmt(p.d / 2)} mm = ${fmt((R * p.d) / 2, 0)} N·mm. Durch 1000 gibt ${M} N·m. Kleine Kraft, kleiner Radius: Das reicht nur für einen Lüfter.`, b],
    ], { falle: 'Den Radius in mm einsetzen und N·m hinschreiben.' });
  },
  cr3: (p) => {
    const R = p.mu * p.FN * 1000, r = fmt(p.d / 2000, 3), M1 = fmt((R * p.d) / 2000), M = fmt((R * p.d) / 1000), b = () => B.rutschkupplung(p);
    return E([
      [gegGes(`${f(`F_R = ${fmt(R)} N`)} (Zeile 1), ${l(`d = ${p.d} mm`)}, 2 Reibflächen`, `die zwei Fehler, ${m('M_R')} je Fläche und ${m('M')} gesamt`), b],
      [`Zeile 1 prüfen: ${eq(`${fmt(p.mu)} · ${fmt(p.FN * 1000)} N = ${fmt(R)} N`)}. Das stimmt. Es ist die Reibungskraft an einer Fläche.`, mitZeilen(b, [`F_R = ${fmt(p.mu)} · ${fmt(p.FN * 1000)} N = ${fmt(R)} N`])],
      [`Zeile 2, erster Fehler: Der Hebelarm geht von der Achse bis zur Kraft. Das ist der Radius ${l(`${r} m`)}, nicht der Durchmesser ${fmt(p.d / 1000, 2)} m.`, Z.scheibe({ FR: 'F_R', r: `r = ${r} m` })],
      ['Zeile 2, zweiter Fehler: Es wird nur eine Reibfläche gezählt. Die Kupplung klemmt aber links und rechts.', hebe(b, '2 Reibflächen (Kupplungsbeläge)')],
      [`Richtig je Fläche: ${eq(`${m('M_R')} = ${fmt(R)} N · ${r} m = ${m(`${M1} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: 'r', M: 'M_R', z: 'eine Reibfläche' }), [`M_R = ${fmt(R)} N · ${r} m`, `M_R = ${M1} N·m`], { resultat: true })],
      [`Beide Flächen: ${eq(`${M_} = 2 · ${M1} N·m = ${m(`${M} N·m`)}`)}`, mitZeilen(b, [`M = 2 · ${M1} N·m`, `M = ${M} N·m`], { resultat: true })],
      ['Kontrolle: Gleiches Resultat wie in Zeile 2. Der doppelte Hebelarm ersetzt zufällig die zweite Fläche. Bei nur einer Reibfläche wäre Zeile 2 doppelt zu gross.', Z.scheibe({ FR: 'F_R', r: 'r', M: 'M', z: '2 Reibflächen' })],
    ]);
  },
  rb7: (p) => {
    const L2 = p.a + p.b, B_ = (p.F1 * p.a + p.F2 * L2) / p.l, A_ = p.F1 + p.F2 - B_, RA = p.mu * A_ * 1000, RBf = p.mu * B_ * 1000, ma = (RA * p.dA) / 2000, mb = (RBf * p.dB) / 2000, At = `F_A = ${fmt(A_, 2)} kN`, Bt = `F_B = ${fmt(B_, 2)} kN`;
    const b = (o = {}): Bild => () => B.getriebewelle(p, o), ls = (mit: boolean) => [{ x: p.a, lab: `${fmt(p.F1)} kN`, arm: mit ? `${p.a} mm` : undefined }, { x: L2, lab: `${fmt(p.F2)} kN`, arm: mit ? `${L2} mm` : undefined }];
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1)} kN`)}, ${f(`F_2 = ${fmt(p.F2)} kN`)}, ø${p.dA} (A), ø${p.dB} (B), μ = ${fmt(p.mu)}`, `a) ${f('F_A, F_B')}, b) ${f('F_RA, F_RB')}, c) ${m('M_R')}`), b()],
      ['Drei Themen nacheinander: Lagerkräfte, dann Reibung, dann Moment. Drehpunkt in A. Hebelarme immer ab A messen.', Z.hebel(p.l, ls(true), { FB: 'F_B = ?', arm: `${p.l} mm` })],
      [`a) ${eq(`${f('F_B')} = (${fmt(p.F1)} · ${p.a} + ${fmt(p.F2)} · ${L2}) : ${p.l} = ${f(`${fmt(B_, 2)} kN`)}`)}`, mitZeilen(Z.hebel(p.l, ls(false), { FB: Bt }), [`F_B = (${fmt(p.F1)}·${p.a} + ${fmt(p.F2)}·${L2}) : ${p.l}`, Bt], { resultat: true })],
      [`Senkrecht muss es aufgehen: ${eq(`${f('F_A')} = ${fmt(p.F1 + p.F2)} kN − ${fmt(B_, 2)} kN = ${f(`${fmt(A_, 2)} kN`)}`)}`, mitZeilen(waage(p.F1 + p.F2, [{ F: B_, lab: Bt }, { F: A_, lab: At }], `${fmt(p.F1 + p.F2)} kN`), [`F_A = ${fmt(p.F1 + p.F2)} kN − ${fmt(B_, 2)} kN`, At], { resultat: true })],
      [`b) Die Lagerkraft ist im Lager die Normalkraft. ${eq(`${f('F_RA')} = ${fmt(p.mu)} · ${fmt(A_ * 1000)} N = ${f(`${fmt(RA)} N`)}`)} und ${eq(`${f('F_RB')} = ${fmt(p.mu)} · ${fmt(B_ * 1000)} N = ${f(`${fmt(RBf)} N`)}`)}`, mitZeilen(() => B.gleitlager({}, { FN: 'Lagerkraft', FR: 'F_R', M: 'M_R' }), [`F_RA = ${fmt(p.mu)} · ${fmt(A_ * 1000)} N = ${fmt(RA)} N`, `F_RB = ${fmt(p.mu)} · ${fmt(B_ * 1000)} N = ${fmt(RBf)} N`], { resultat: true })],
      [`c) Jedes Lager mit seinem eigenen Radius: A ${fmt(RA)} N · ${fmt(p.dA / 2000, 4)} m = ${fmt(ma)} N·m, B ${fmt(RBf)} N · ${fmt(p.dB / 2000, 4)} m = ${fmt(mb)} N·m.`, mitZeilen(Z.scheibe({ FR: 'F_R', r: 'r = d : 2', M: 'M_R', belag: false }), [`A: ${fmt(RA)} N · ${fmt(p.dA / 2000, 4)} m = ${fmt(ma)} N·m`, `B: ${fmt(RBf)} N · ${fmt(p.dB / 2000, 4)} m = ${fmt(mb)} N·m`])],
      [`Zusammen: ${eq(`${m('M_R')} = ${fmt(ma)} N·m + ${fmt(mb)} N·m = ${m(`${fmt(ma + mb)} N·m`)}`)}`, mitZeilen(b({ FA: At, FB: Bt }), [`M_R = ${fmt(ma)} N·m + ${fmt(mb)} N·m`, `M_R = ${fmt(ma + mb)} N·m`], { resultat: true })],
      [`Kontrolle mit Drehpunkt B: (${fmt(p.F1)} · ${p.l - p.a} + ${fmt(p.F2)} · ${p.l - L2}) : ${p.l} = ${fmt((p.F1 * (p.l - p.a) + p.F2 * (p.l - L2)) / p.l, 2)} kN = ${f('F_A')}. Stimmt.`, b({ FA: At, FB: Bt })],
    ], { falle: 'Den gleichen Radius für beide Zapfen nehmen, oder kN nicht in N umrechnen.' });
  },
  rt2: (p) => {
    const R = p.mu * p.FN * 1000, r = fmt(p.d / 2000, 3), M = fmt((R * p.d) / 2000), b = (t: string, u: string): Bild => () => B.gleitlager(p, { FN: `F_N = ${p.FN} kN`, FR: t, M: u, paar: `μ = ${fmt(p.mu)}` });
    return E([
      [gegGes(`${f(`F_N = ${p.FN} kN = ${fmt(p.FN * 1000)} N`)}, μ = ${fmt(p.mu)}, ${l(`d = ${p.d} mm`)}`, `a) ${FR}, b) ${m('Reibungsmoment M_R')}`), b('F_R = ?', 'M_R = ?')],
      [`Die Welle wird unten in die Buchse gedrückt. Dort entsteht ${FR}. Sie liegt am Umfang an, nicht in der Mitte.`, hebe(b('F_R = ?', 'M_R = ?'), 'F_R = ?')],
      [`a) ${eq(`${FR} = ${fmt(p.mu)} · ${fmt(p.FN * 1000)} N = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(b(`F_R = ${fmt(R)} N`, 'M_R = ?'), [`F_R = ${fmt(p.mu)} · ${fmt(p.FN * 1000)} N`, `F_R = ${fmt(R)} N`], { resultat: true })],
      [`Der Hebelarm ist der Wellenradius: ${eq(`${l('r')} = ${p.d} mm : 2 = ${l(`${r} m`)}`)}`, Z.scheibe({ FR: 'F_R', r: `r = ${r} m`, belag: false })],
      [`b) ${eq(`${m('M_R')} = ${fmt(R)} N · ${r} m = ${m(`${M} N·m`)}`)}`, mitZeilen(b(`F_R = ${fmt(R)} N`, 'M_R'), [`M_R = ${fmt(R)} N · ${r} m`, `M_R = ${M} N·m`], { resultat: true })],
      [`Kontrolle: ${M} N·m : ${r} m ≈ ${fmt(R)} N. Dieses Moment muss der Motor zusätzlich liefern. Im Lager wird es zu Wärme.`, b(`F_R = ${fmt(R)} N`, `${M} N·m`)],
    ], { falle: 'F_N in kN lassen. Dann ist das Moment 1000-mal zu klein.' });
  },
  r9: (p) => {
    const r = p.d / 2, R = (p.M * 1000) / (p.n * r), N = R / p.mu, b = bild('r9', p);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, μ = ${fmt(p.mu)}, ${l(`d = ${p.d} mm`)}, ${p.n} Reibflächen`, `${f('Normalkraft F_N')} der Tellerfedern`), b],
      [`Umgekehrte Reihenfolge: vom Moment zur Reibungskraft, dann zur Normalkraft. Passe zuerst die Einheiten an: ${eq(`${p.M} N·m = ${fmt(p.M * 1000)} N·mm`)}, ${l(`r = ${r} mm`)}.`, Z.scheibe({ FR: 'F_R = ?', r: `r = ${r} mm`, M: 'M' })],
      [`Jede der ${p.n} Flächen überträgt einen gleichen Teil: ${fmt(p.M * 1000)} N·mm : ${p.n} = ${fmt((p.M * 1000) / p.n)} N·mm.`, mitZeilen(hebe(b, '2 Reibflächen (Kupplungsbeläge)'), [`je Fläche: ${fmt((p.M * 1000) / p.n)} N·mm`])],
      [`Reibungskraft = Moment : Hebelarm: ${eq(`${FR} = ${fmt((p.M * 1000) / p.n)} N·mm : ${r} mm = ${fmt(R)} N`)}`, mitZeilen(Z.scheibe({ FR: `F_R = ${fmt(R)} N`, r: `r = ${r} mm` }), [`F_R = ${fmt((p.M * 1000) / p.n)} N·mm : ${r} mm = ${fmt(R)} N`])],
      [`Diese Reibung muss die Feder erzeugen: ${eq(`${FN} = ${fmt(R)} N : ${fmt(p.mu)} = ${f(`${fmt(N)} N`)}`)}`, mitZeilen(tausche(b, ['F_N = ?', 'F_N']), [`F_N = ${fmt(R)} N : ${fmt(p.mu)}`, `F_N = ${fmt(N)} N`], { resultat: true })],
      [`Kontrolle vorwärts: ${p.n} · ${fmt(p.mu)} · ${fmt(N)} N · ${fmt(r / 1000, 3)} m ≈ ${p.M} N·m. Und ${FN} ist grösser als ${FR}, wie immer bei μ unter 1.`, Z.vergleich([{ t: 'Feder drückt', v: N, lab: `F_N = ${fmt(N)} N` }, { t: 'Reibung je Fläche', v: R, lab: `F_R = ${fmt(R)} N` }])],
    ], { falle: 'N·m und mm mischen. Entweder alles in mm oder alles in m.' });
  },
  r16: (p) => {
    const N = p.FR / 2 / p.mu, M = fmt(p.FR * p.r), ab = (1 - 0.2 / p.mu) * 100, b = (t: string): Bild => () => scheibenbremse({ FN: t, r: `r_m = ${p.r} mm` }), Nt = `F_N = ${fmt(N)} kN`;
    return E([
      [gegGes(`${f(`F_R = ${fmt(p.FR)} kN`)} zusammen, μ = ${fmt(p.mu)} trocken, ${l(`r_m = ${p.r} mm`)}`, `a) ${FN} je Belag, b) ${m('Bremsmoment M')}, c) Abnahme mit Öl in %`), b('F_N = ?')],
      [`Zwei Beläge klemmen die Scheibe. Jeder reibt auf seiner Seite. Jede Seite macht die Hälfte: ${eq(`${fmt(p.FR)} kN : 2 = ${fmt(p.FR / 2)} kN`)}`, hebe(b('F_N = ?'), 'Bremsbelag')],
      [`a) Rückwärts durch μ teilen: ${eq(`${FN} = ${fmt(p.FR / 2)} kN : ${fmt(p.mu)} = ${f(`${fmt(N)} kN`)}`)}`, mitZeilen(b(Nt), [`F_N = ${fmt(p.FR / 2)} kN : ${fmt(p.mu)}`, Nt], { resultat: true })],
      [`Von der Seite gesehen: Beide Reibungskräfte zusammen ziehen am Reibradius ${l(`${fmt(p.r / 1000)} m`)} gegen die Drehung.`, Z.scheibe({ FR: `F_R = ${fmt(p.FR)} kN`, r: `r_m = ${p.r} mm` })],
      [`b) ${eq(`${M_} = ${fmt(p.FR * 1000)} N · ${fmt(p.r / 1000)} m = ${m(`${M} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: 'r_m', M: 'M' }), [`M = ${fmt(p.FR * 1000)} N · ${fmt(p.r / 1000)} m`, `M = ${M} N·m`], { resultat: true })],
      [`c) Tabellenbuch S. 38, Stahl/Reibbelag, Gleiten geschmiert: 0,3 … 0,2. Verlangt ist der kleinere, also μ = 0,2. ${FN} bleibt, darum sinkt ${FR} genau wie μ.`, Z.vergleich([{ t: 'trocken', v: p.mu, lab: `μ = ${fmt(p.mu)}` }, { t: 'mit Öl', v: 0.2, lab: 'μ = 0,2' }])],
      [`${eq(`(${fmt(p.mu)} − 0,2) : ${fmt(p.mu)} · 100 % = <b>${fmt(ab, 1)} %</b>`)} weniger Bremskraft.`, mitZeilen(Z.vergleich([{ t: 'trocken', v: p.mu, lab: '100 %' }, { t: 'mit Öl', v: 0.2, lab: `${fmt(100 - ab, 1)} %` }]), [`(${fmt(p.mu)} − 0,2) : ${fmt(p.mu)} · 100 %`, `Abnahme = ${fmt(ab, 1)} %`], { resultat: true })],
      [`Kontrolle: Mit Öl bleiben 2 · 0,2 · ${fmt(N)} kN = ${fmt(0.4 * N)} kN statt ${fmt(p.FR)} kN. Warnung: Verölte Beläge müssen ersetzt werden.`, b(Nt)],
    ], { falle: 'Bei c) den Rest angeben statt die Abnahme. Gefragt ist, wie viel fehlt.' });
  },

  // ───────── Lamellenkupplung und Durchdrehen ─────────
  rd1: (p) => {
    const F1 = p.mu * p.FN, z = 2 * p.n, R = z * F1, r = fmt(p.d / 2000, 4), M = fmt((R * p.d) / 2000), n = `F_N = ${p.FN} N`;
    return E([
      [gegGes(`${f(n)}, ${p.n} Innenlamellen, ${l(`d_m = ${p.d} mm`)}, μ = ${fmt(p.mu, 2)}`, `a) ${f('F_R1')}, b) Anzahl Reibflächen z, c) ${FR}, d) ${m('M_R')}`), bild0(p)],
      [`Die Feder presst das ganze Paket zusammen. Die Kraft geht von Lamelle zu Lamelle weiter. Jede Fläche wird mit den vollen ${p.FN} N gedrückt.`, hebe(bild0(p), n)],
      [`a) Eine Fläche: ${eq(`${f('F_R1')} = ${fmt(p.mu, 2)} · ${p.FN} N = ${f(`${fmt(F1)} N`)}`)}`, mitZeilen(Z.lamellenZahl(p.n, { FN: n, bis: 1 }), [`F_R1 = ${fmt(p.mu, 2)} · ${p.FN} N`, `F_R1 = ${fmt(F1)} N`], { resultat: true })],
      [`b) Zähle die Fugen im Bild. Jede Innenlamelle reibt links und rechts: ${eq(`z = ${p.n} · 2 = <b>${z}</b>`)}`, mitZeilen(Z.lamellenZahl(p.n, { FN: n }), [`z = ${p.n} · 2`, `z = ${z} Reibflächen`], { resultat: true })],
      [`c) Alle Flächen zusammen: ${eq(`${FR} = ${z} · ${fmt(F1)} N = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(Z.vergleich([{ t: 'eine Reibfläche', v: F1, lab: `${fmt(F1)} N` }, { t: `${z} Reibflächen`, v: R, lab: `${fmt(R)} N` }]), [`F_R = ${z} · ${fmt(F1)} N`, `F_R = ${fmt(R)} N`], { resultat: true })],
      [`d) Hebelarm ist der Radius: ${p.d} mm : 2 = ${l(`${r} m`)}. ${eq(`${m('M_R')} = ${fmt(R)} N · ${r} m = ${m(`${M} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: `r = ${r} m`, M: 'M_R' }), [`M_R = ${fmt(R)} N · ${r} m`, `M_R = ${M} N·m`], { resultat: true })],
      [`Kontrolle: Eine Fläche gibt ${fmt(F1)} N · ${r} m = ${fmt((F1 * p.d) / 2000)} N·m. Mal ${z} sind ${M} N·m. Viele Lamellen, kleiner Durchmesser: So baut man schlank.`, Z.lamellenZahl(p.n, { FN: n, d: `ø${p.d}` })],
    ], { falle: 'Die Federkraft auf die Lamellen aufteilen. Sie wirkt überall voll.' });
  },
  rd2: (p) => {
    const F1 = p.mu * p.FN, z = 2 * p.n, R = z * F1, r = fmt(p.d / 2000, 4), M = fmt((R * p.d) / 2000);
    return E([
      [gegGes(`${f(`F_N = ${p.FN} N`)}, ${p.n} Innenlamellen, ${l(`d = ${p.d} mm`)}, μ = ${fmt(p.mu, 2)}, drei Zeilen`, `a) falsche Zeile, b) richtiges ${m('M_R')}, c) Faktor`), Z.lamellenZahl(p.n, { bis: 0, d: `ø${p.d}` })],
      [`Zeile 1 prüfen: ${eq(`${fmt(p.mu, 2)} · ${p.FN} N = ${fmt(F1)} N`)}. Richtig. Jede Fläche spürt die volle Federkraft.`, mitZeilen(Z.lamellenZahl(p.n, { bis: 1 }), [`Zeile 1 stimmt: F_R1 = ${fmt(F1)} N`])],
      [`Zeile 2 prüfen: Zähle die Fugen. ${p.n} Innenlamellen mal 2 Seiten sind ${z}. ${eq(`${z} · ${fmt(F1)} N = ${fmt(R)} N`)}. Auch richtig.`, mitZeilen(Z.lamellenZahl(p.n), [`Zeile 2 stimmt: F_R = ${fmt(R)} N`])],
      [`a) <b>Zeile 3</b>: Dort steht «r», eingesetzt sind aber ${fmt(p.d / 1000, 3)} m. Das ist der ganze Durchmesser. Der Hebelarm geht nur von der Achse bis zur Kraft.`, Z.scheibe({ FR: 'F_R', r: `r = ${r} m` })],
      [`b) ${eq(`${l('r')} = ${p.d} mm : 2 = ${l(`${r} m`)}`)}, also ${eq(`${m('M_R')} = ${fmt(R)} N · ${r} m = ${m(`${M} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: `r = ${r} m`, M: 'M_R' }), [`M_R = ${fmt(R)} N · ${r} m`, `M_R = ${M} N·m`], { resultat: true })],
      [`c) Kontrolle: ${fmt((R * p.d) / 1000)} N·m : ${M} N·m ≈ 2. Das falsche Resultat ist <b>doppelt so gross</b>, weil d = 2 · r.`, mitZeilen(Z.scheibe({ FR: 'F_R', r: 'r = d : 2', M: 'M_R' }), ['mit d: doppelt so gross'])],
    ], { falle: 'Dem gedruckten Weg blind glauben. Prüfe bei jedem Moment: Ist das wirklich der Radius?' });
  },
  rd3: (p) => {
    const M1 = (p.mu * p.FN * p.d) / 2000, z = p.M / M1, n = Math.ceil(z / 2), r = fmt(p.d / 2000, 3), n0 = Math.min(n, 5);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${f(`F_N = ${fmt(p.FN / 1000, 1)} kN`)}, ${l(`d = ${p.d} mm`)}, μ = ${fmt(p.mu, 2)}`, `a) ${m('M_R1')} einer Fläche, b) Anzahl z, c) Innenlamellen`), Z.lamellenZahl(4, { bis: 0, FN: 'F_N' })],
      ['Umgekehrt gefragt: Wie viele Flächen braucht es? Rechne zuerst, was eine einzige schafft. Dann teilst du.', Z.lamellenZahl(4, { bis: 1 })],
      [`a) Eine Fläche: ${eq(`${m('M_R1')} = ${fmt(p.mu, 2)} · ${p.FN} N · ${r} m = ${m(`${fmt(M1)} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R1', r: `r = ${r} m`, M: 'M_R1', z: 'eine Reibfläche' }), [`M_R1 = ${fmt(p.mu, 2)} · ${p.FN} N · ${r} m`, `M_R1 = ${fmt(M1)} N·m`], { resultat: true })],
      [`b) Wie oft passt das in ${p.M} N·m? ${eq(`z = ${p.M} N·m : ${fmt(M1)} N·m = <b>${fmt(z, 2)}</b>`)}`, mitZeilen(Z.vergleich([{ t: 'verlangt', v: p.M, lab: `${p.M} N·m` }, { t: 'eine Reibfläche', v: M1, lab: `${fmt(M1)} N·m` }]), [`z = ${p.M} N·m : ${fmt(M1)} N·m`, `z = ${fmt(z, 2)}`], { resultat: true })],
      [`c) Jede Innenlamelle bringt 2 Flächen: ${fmt(z, 2)} : 2 = ${fmt(z / 2, 2)}. Halbe Lamellen gibt es nicht. Aufrunden: <b>${n} Innenlamellen</b>.`, mitZeilen(Z.lamellenZahl(n0), [`${fmt(z, 2)} : 2 = ${fmt(z / 2, 2)}`, `${n} Innenlamellen${n > n0 ? ' (hier 5 gezeichnet)' : ''}`], { resultat: true })],
      [`Kontrolle: ${n} Lamellen haben ${2 * n} Flächen. ${2 * n} · ${fmt(M1)} N·m = ${fmt(2 * n * M1)} N·m, das reicht für ${p.M} N·m. Mit ${n - 1} wären es nur ${fmt(2 * (n - 1) * M1)} N·m.`, Z.vergleich([{ t: `${n} Innenlamellen`, v: 2 * n * M1, lab: `${fmt(2 * n * M1)} N·m` }, { t: 'verlangt', v: p.M, lab: `${p.M} N·m` }, { t: `${n - 1} Innenlamellen`, v: 2 * (n - 1) * M1, lab: `${fmt(2 * (n - 1) * M1)} N·m` }])],
    ], { falle: 'Abrunden. Dann rutscht die Kupplung. Bei Sicherheit immer aufrunden.' });
  },
  rd4: (p) => {
    const R = 0.5 * p.FN, r1 = fmt(p.d1 / 2000, 3), r2 = fmt(p.d2 / 2000, 3), M1 = fmt((R * p.d1) / 2000), M2 = fmt((R * p.d2) / 2000), b = (o: Parameters<typeof B.reibrad>[0] = {}): Bild => () => B.reibrad({ FN: `F_N = ${p.FN} N`, d1: `ø${p.d1}`, d2: `ø${p.d2}`, ...o });
    return E([
      [gegGes(`${f(`F_N = ${p.FN} N`)}, ø${p.d1} und ø${p.d2} mm, Gummi/Gusseisen, trocken`, `a) μ, b) ${FR}, c) ${m('M_1')}, d) ${m('M_2')}`), b()],
      ['a) Das Rad rollt ab, ohne zu rutschen. An der Berührstelle haften die Flächen. Also Haftreibung, nicht Gleitreibung. Tabellenbuch S. 38, Gummi/Gusseisen: <b>μ = 0,50</b>.', Z.vergleich([{ t: 'Haften, trocken', v: 0.5, lab: '0,50 passt' }, { t: 'Gleiten, trocken', v: 0.45, lab: '0,45 erst beim Rutschen' }])],
      [`b) Grösste Kraft am Umfang: ${eq(`${FR} = 0,50 · ${p.FN} N = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(b({ FR: `F_R = ${fmt(R)} N` }), [`F_R = 0,50 · ${p.FN} N`, `F_R = ${fmt(R)} N`], { resultat: true })],
      [`c) Kleines Rad: Hebelarm ${p.d1} mm : 2 = ${l(`${r1} m`)}. ${eq(`${m('M_1')} = ${fmt(R)} N · ${r1} m = ${m(`${M1} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: `r_1 = ${r1} m`, M: 'M_1', belag: false, z: 'kleines Reibrad' }), [`M_1 = ${fmt(R)} N · ${r1} m`, `M_1 = ${M1} N·m`], { resultat: true })],
      [`d) Grosse Scheibe: gleiche Kraft, aber Hebelarm ${l(`${r2} m`)}. ${eq(`${m('M_2')} = ${fmt(R)} N · ${r2} m = ${m(`${M2} N·m`)}`)}`, mitZeilen(Z.scheibe({ FR: 'F_R', r: `r_2 = ${r2} m`, M: 'M_2', belag: false, z: 'grosse Scheibe' }), [`M_2 = ${fmt(R)} N · ${r2} m`, `M_2 = ${M2} N·m`], { resultat: true })],
      [`Kontrolle: ${M2} : ${M1} ≈ ${fmt(p.d2 / p.d1, 2)}, und ${p.d2} : ${p.d1} = ${fmt(p.d2 / p.d1, 2)}. Das Moment wächst wie der Durchmesser.`, b({ FR: 'F_R' })],
    ], { falle: 'μ für Gleiten nehmen, weil sich etwas dreht. Rollen ohne Rutschen heisst haften.' });
  },
  rd5: (p) => {
    const N = p.FA / 2, R = p.mu * N, M = fmt((R * 1000 * p.d) / 200, 0), a = fmt((2 * R * 1000) / p.m, 2), Nt = `F_N = ${fmt(N, 3)} kN`, Rt = `F_R0 = ${fmt(R, 3)} kN`, r = fmt(p.d / 200, 2);
    const b = (o: Parameters<typeof B.antriebsrad>[0]): Bild => () => B.antriebsrad({ m: `m = ${fmt(p.m / 1000, 1)} t`, d: `ø${p.d} cm`, ...o });
    return E([
      [gegGes(`m = ${fmt(p.m / 1000, 1)} t, Antriebsachse ${f(`${fmt(p.FA, 1)} kN`)}, ${l(`d = ${p.d} cm`)}, μ_H = ${fmt(p.mu, 2)}`, `a) ${FN} je Rad, b) ${f('F_R0')}, c) ${M_}, d) ${v('a_max')}`), b({ achse: `Antriebsachse: ${fmt(p.FA, 1)} kN` })],
      [`a) Zwei Räder teilen sich die Achslast: ${eq(`${FN} = ${fmt(p.FA, 1)} kN : 2 = ${f(`${fmt(N, 3)} kN`)}`)}`, mitZeilen(b({ FN: Nt }), [`F_N = ${fmt(p.FA, 1)} kN : 2`, Nt], { resultat: true })],
      ['Das Rad will den Boden nach hinten wegschieben. Der Boden hält dagegen und schiebt das Rad nach vorne. Diese Haftreibkraft treibt das Auto an.', b({ FN: 'F_N', FR: 'F_R0', M: 'M' })],
      [`b) Mehr als das kann der Boden nicht halten: ${eq(`${f('F_R0')} = ${fmt(p.mu, 2)} · ${fmt(N, 3)} kN = ${f(`${fmt(R, 3)} kN`)}`)}`, mitZeilen(b({ FN: 'F_N', FR: 'F_R0' }), [`F_R0 = ${fmt(p.mu, 2)} · ${fmt(N, 3)} kN`, Rt], { resultat: true })],
      [`c) ${f('F_R0')} wirkt am Radius ${p.d} cm : 2 = ${l(`${r} m`)}: ${eq(`${M_} = ${fmt(R * 1000, 0)} N · ${r} m = ${m(`${M} N·m`)}`)}. Mit mehr Moment dreht das Rad durch.`, mitZeilen(b({ FR: 'F_R0', M: 'M' }), [`M = ${fmt(R * 1000, 0)} N · ${r} m`, `M = ${M} N·m`], { resultat: true })],
      [`d) Beide Antriebsräder schieben das ganze Auto: ${eq(`${f('F')} = 2 · ${fmt(R * 1000, 0)} N = ${fmt(2 * R * 1000, 0)} N`)}. Dann ${eq(`${v('a')} = ${fmt(2 * R * 1000, 0)} N : ${p.m} kg = ${v(`${a} m/s²`)}`)}`, mitZeilen(Z.vergleich([{ t: 'ein Rad', v: R, lab: `${fmt(R * 1000, 0)} N` }, { t: 'beide Räder', v: 2 * R, lab: `${fmt(2 * R * 1000, 0)} N` }]), [`a = ${fmt(2 * R * 1000, 0)} N : ${p.m} kg`, `a = ${a} m/s²`], { resultat: true })],
      [`Kontrolle: ${a} m/s² · ${p.m} kg ≈ ${fmt(2 * R * 1000, 0)} N. Mit allen vier Rädern angetrieben gäbe es höchstens μ_H · g = ${fmt(p.mu * g, 2)} m/s². Unser Wert liegt darunter.`, b({ FN: 'F_N', FR: 'F_R0', M: 'M' })],
    ], { falle: 'Bei c) mit der ganzen Achse rechnen oder bei d) nur mit einem Rad.' });
  },
  rd6: (p) => {
    const G = p.mL * 1000 * g, Gk = fmt(G / 1000, 1), F1 = fmt((0.25 * G) / 1000, 1), F2 = fmt((0.1 * G) / 1000, 1), mg = (p.mL + p.mW) * 1000, a = fmt((0.1 * G) / mg, 3), L = `${p.mL} t`, W = `Wagen ${p.mW} t`, T = ['0,25', '0,10', '0,15', '0,10 … 0,05'];
    return E([
      [gegGes(`Lok ${p.mL} t, alle Achsen angetrieben, Wagen ${p.mW} t, Stahl auf Stahl`, `a) μ_H, b) ${f('F_max')} trocken, c) ${f('F_max')} mit Laub, d) ${v('a_max')}`), Z.lok({ mL: L, mW: W })],
      ['a) Die Räder sollen rollen und nicht rutschen. Also Haftreibung. Tabellenbuch S. 38, Stahl/Stahl, trocken: <b>μ_H = 0,25</b>.', Z.muTafel('Stahl / Stahl (TB S. 38)', T, 0)],
      [`Alle Achsen treiben. Darum zählt das ganze Gewicht der Lok: ${eq(`${FN} = ${p.mL * 1000} kg · 9,81 m/s² = ${fmt(G, 0)} N = ${Gk} kN`)}. Die Wagen helfen nicht.`, mitZeilen(Z.lok({ mL: L, mW: W, FG: `F_G = ${Gk} kN` }), [`F_N = F_G = ${Gk} kN`])],
      [`b) ${eq(`${f('F_max')} = 0,25 · ${Gk} kN = ${f(`${F1} kN`)}`)}. Die Schiene schiebt die Lok mit dieser Kraft vorwärts.`, mitZeilen(Z.lok({ mL: L, mW: W, F: 'F_max' }), [`F_max = 0,25 · ${Gk} kN`, `F_max = ${F1} kN`], { resultat: true })],
      [`c) Nasses Laub schmiert: Haften, geschmiert, μ = 0,10. ${eq(`${f('F_max')} = 0,10 · ${Gk} kN = ${f(`${F2} kN`)}`)}`, mitZeilen(Z.lok({ mL: L, mW: W, F: 'F_max', laub: true }), [`F_max = 0,10 · ${Gk} kN`, `F_max = ${F2} kN`], { resultat: true })],
      [`d) Beschleunigt wird der ganze Zug: ${p.mL} t + ${p.mW} t = ${p.mL + p.mW} t. ${eq(`${v('a')} = ${fmt(0.1 * G, 0)} N : ${mg} kg = ${v(`${a} m/s²`)}`)}`, mitZeilen(Z.lok({ mL: L, mW: W, a: 'a', laub: true }), [`a = ${fmt(0.1 * G, 0)} N : ${mg} kg`, `a = ${a} m/s²`], { resultat: true })],
      [`Kontrolle: ${F2} kN : ${F1} kN ≈ 0,4, und 0,10 : 0,25 = 0,4. Mit Laub bleiben nur 40 % der Zugkraft. Darum streut die Lok Sand.`, Z.vergleich([{ t: 'trocken', v: 0.25, lab: `${F1} kN` }, { t: 'mit Laub', v: 0.1, lab: `${F2} kN` }])],
    ], { falle: 'Bei der Zugkraft die Wagen mitrechnen, oder bei der Beschleunigung die Lok vergessen.' });
  },
  rd7: () => {
    const b = (o: Parameters<typeof B.antriebsrad>[0]): Bild => () => B.antriebsrad(o), alles = b({ FN: 'F_N', FR: 'F_R0', M: 'M', d: 'd' });
    return E([
      [`<b>Gegeben:</b> ${eq(`${M_} = μ_H · ${FN} · d : 2`)} und a = Summe der Haftreibkräfte : m<br><b>Gesucht:</b> Was ändert sich bei a) doppeltem d, b) halbem μ_H, c) Ladung über der Antriebsachse?`, alles],
      [`Der Schlüssel ist die Kraft am Boden: ${eq(`${f('F_R0')} = μ_H · ${FN}`)}. Sie schiebt das Auto und bestimmt a. Das Moment ist diese Kraft mal Radius.`, hebe(b({ FN: 'F_N', FR: 'F_R0' }), 'F_R0')],
      [`a) Doppeltes d: ${f('F_R0')} bleibt gleich, denn d kommt darin nicht vor. Nur der Hebelarm wird doppelt so lang. Also <b>M bis Durchdrehen doppelt, a_max gleich</b>.`, mitZeilen(b({ FR: 'F_R0', M: 'M', d: '2 · d' }), ['M: mal 2', 'a_max: gleich'], { resultat: true })],
      [`b) Halbes μ_H: ${f('F_R0')} wird halb so gross. M und a hängen beide direkt davon ab. Also <b>M halb, a_max halb</b>.`, mitZeilen(b({ FN: 'F_N', FR: 'F_R0 : 2', M: 'M : 2' }), ['M: halb', 'a_max: halb'], { resultat: true })],
      [`c) Mehr Last über der Antriebsachse: ${FN} wächst, also auch ${f('F_R0')}. Der Boden hält mehr aus. Das Rad <b>dreht später durch</b>.`, hebe(b({ achse: 'Ladung hier vorne', FN: 'F_N grösser', FR: 'F_R0', M: 'M' }), 'F_N grösser')],
      ['Gegenprobe mit Zahlen: μ_H = 0,5 und F_N = 4 kN geben F_R0 = 2 kN. Mit μ_H = 0,25 nur 1 kN, mit F_N = 6 kN sind es 3 kN. Der Durchmesser ändert daran nichts.', Z.vergleich([{ t: 'Ausgang', v: 2, lab: '2 kN' }, { t: 'halbes μ_H', v: 1, lab: '1 kN' }, { t: 'mehr Last', v: 3, lab: '3 kN' }])],
    ], { falle: 'Meinen, ein grosses Rad beschleunige besser. Die Kraft am Boden bleibt gleich.' });
  },

  // ───────── Rollreibung ─────────
  rbx3: (p) => {
    const N = p.FN * 1000, r = p.d / 2, R = fmt((p.f * N) / r), b = (t: string): Bild => () => B.laufrad(p, { FR: t });
    return E([
      [gegGes(`${f(`F_N = ${p.FN} kN = ${fmt(N)} N`)}, ${l(`d = ${p.d} mm`)}, f = ${fmt(p.f)} mm`, `${f('Rollreibungskraft F_R')}`), b('F_R = ?')],
      [`Warum bremst ein rollendes Rad? Es drückt die Schiene ein wenig ein. Die Schiene stützt darum nicht genau unter der Achse, sondern um ${l('f')} weiter vorne.`, Z.rollen({ FN: `F_N = ${p.FN} kN`, f: 'f' })],
      [`Zwei Hebel halten sich die Waage: ${FR} mit dem langen Arm ${l('r')}, ${FN} mit dem kleinen Arm ${l('f')}. Also ${eq(`${FR} · ${l('r')} = ${FN} · ${l('f')}`)}`, mitZeilen(Z.rollen({ FN: 'F_N', FR: 'F_R', F: 'F', r: 'r', f: 'f' }), ['F_R · r = F_N · f'])],
      [`Der Radius ist ${eq(`${l('r')} = ${p.d} mm : 2 = ${l(`${r} mm`)}`)}. ${l('f')} steht auch in mm, das passt zusammen.`, hebe(b('F_R = ?'), `r = ${r}`)],
      [`${eq(`${FR} = ${fmt(p.f)} mm · ${fmt(N)} N : ${r} mm = ${f(`${R} N`)}`)}`, mitZeilen(b(`F_R = ${R} N`), [`F_R = ${fmt(p.f)} mm · ${fmt(N)} N : ${r} mm`, `F_R = ${R} N`], { resultat: true })],
      [`Kontrolle: ${R} N von ${fmt(N)} N ist nur ein winziger Teil. Beim Gleiten mit μ = 0,1 wären es ${fmt(0.1 * N)} N. Rollen ist viel leichter.`, Z.vergleich([{ t: 'Gleiten mit μ = 0,1', v: 0.1 * N, lab: `${fmt(0.1 * N)} N` }, { t: 'Rollen', v: (p.f * N) / r, lab: `${R} N` }])],
    ], { falle: 'f wie μ behandeln. f ist eine Länge in mm und muss noch durch r geteilt werden.' });
  },
  rb3: (p) => {
    const L = p.a + p.b, FB = (p.FG * p.a) / L, FA = p.FG - FB, F1 = p.mu * p.FG, F2 = p.mu2 * p.FG, b = (o = {}): Bild => () => B.schlitten(p, o), At = `F_A = ${fmt(FA)} N`, Bt = `F_B = ${fmt(FB)} N`;
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, Abstände ${p.a} und ${p.b} mm, μ = ${fmt(p.mu, 3)} (Wälzen), μ = ${fmt(p.mu2)} (Gleiten)`, `a) ${f('F_A, F_B')}, b) und c) ${f('Verschiebekraft')}, d) Faktor`), b()],
      [`a) Drehpunkt in A. Dann fällt ${f('F_A')} weg. ${f('F_G')} hat den Hebelarm ${p.a} mm, ${f('F_B')} den ganzen Abstand ${L} mm.`, Z.hebel(L, [{ x: p.a, lab: `${p.FG} N`, arm: `${p.a} mm` }], { FB: 'F_B = ?', arm: `${L} mm` })],
      [`${eq(`${f('F_B')} = ${p.FG} N · ${p.a} mm : ${L} mm = ${f(`${fmt(FB)} N`)}`)}, Rest: ${eq(`${f('F_A')} = ${p.FG} N − ${fmt(FB)} N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(b({ FA: At, FB: Bt }), [`F_B = ${p.FG} N · ${p.a} : ${L} = ${fmt(FB)} N`, `F_A = ${p.FG} N − ${fmt(FB)} N = ${fmt(FA)} N`], { resultat: true })],
      [`b) Zum Verschieben zählt die Summe beider Lager, und das ist wieder ${f('F_G')}: ${eq(`${f('F')} = ${fmt(p.mu, 3)} · ${p.FG} N = ${f(`${fmt(F1, 3)} N`)}`)}`, mitZeilen(b({ FA: At, FB: Bt }), [`F = ${fmt(p.mu, 3)} · ${p.FG} N`, `F = ${fmt(F1, 3)} N`], { resultat: true })],
      [`c) Gleiche Last auf einer Gleitführung: ${eq(`${f('F')} = ${fmt(p.mu2)} · ${p.FG} N = ${f(`${fmt(F2)} N`)}`)}`, mitZeilen(() => B.kisteBoden({ F: `F = ${fmt(F2)} N`, FN: `F_N = ${p.FG} N`, FR: 'F_R', mu: `μ = ${fmt(p.mu2)}` }), [`F = ${fmt(p.mu2)} · ${p.FG} N`, `F = ${fmt(F2)} N`], { resultat: true })],
      [`d) Vergleichen: ${eq(`${fmt(p.mu2)} : ${fmt(p.mu, 3)} = <b>${fmt(p.mu2 / p.mu)}</b>`)}. So viel Mal leichter läuft die Wälzführung.`, mitZeilen(Z.vergleich([{ t: 'Gleitführung', v: F2, lab: `${fmt(F2)} N` }, { t: 'Wälzführung', v: F1, lab: `${fmt(F1, 3)} N` }]), [`Faktor = ${fmt(p.mu2)} : ${fmt(p.mu, 3)}`, `Faktor = ${fmt(p.mu2 / p.mu)}`], { resultat: true })],
      [`Kontrolle: ${fmt(F2)} N : ${fmt(F1, 3)} N ≈ ${fmt(p.mu2 / p.mu)}. Und ${f('F_A')} ist grösser als ${f('F_B')}, weil der Schwerpunkt näher bei A liegt.`, b({ FA: At, FB: Bt })],
    ]);
  },
  rb4: (p) => {
    const N = p.FN * 1000, fm = p.f * 10, r = p.d / 2, R = (fm * N) / r, M = fmt((2 * R * p.d) / 2000), b = (o = {}): Bild => () => B.schweiss(p, o);
    return E([
      [gegGes(`${f(`F_N = ${fmt(p.FN)} kN = ${fmt(N)} N`)}, ${l(`d = ${p.d} mm`)}, f = ${fmt(p.f)} cm`, `a) ${FR} je Rolle, b) ${m('Antriebsmoment M')} unten`), b()],
      [`Achtung Einheit: f steht in cm. Rechne in mm um: ${eq(`f = ${fmt(p.f)} cm · 10 = ${l(`${fmt(fm)} mm`)}`)}. Der Radius ist ${l(`${r} mm`)}.`, hebe(b(), `f = ${fmt(p.f)} cm`)],
      [`Die Rolle drückt das weiche, heisse Blech ein. Das Blech stützt um ${l('f')} versetzt. ${FR} hält am Radius dagegen.`, Z.rollen({ FN: 'F_N', FR: 'F_R', r: 'r', f: 'f' })],
      [`a) ${eq(`${FR} = ${fmt(fm)} mm · ${fmt(N)} N : ${r} mm = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(Z.rollen({ FN: 'F_N', FR: `${fmt(R)} N`, r: `${r} mm`, f: 'f' }), [`F_R = ${fmt(fm)} mm · ${fmt(N)} N : ${r} mm`, `F_R = ${fmt(R)} N`], { resultat: true })],
      ['b) Nur die untere Rolle hat einen Antrieb. Die obere wird vom Blech mitgenommen. Der Antrieb überwindet also zwei Rollreibungen.', hebe(b(), 'M = ?')],
      [`${eq(`${M_} = 2 · ${fmt(R)} N · ${fmt(p.d / 2000, 3)} m = ${m(`${M} N·m`)}`)}`, mitZeilen(b({ M: 'M' }), [`M = 2 · ${fmt(R)} N · ${fmt(p.d / 2000, 3)} m`, `M = ${M} N·m`], { resultat: true })],
      [`Kontrolle: ${eq(`2 · ${FN} · f = 2 · ${fmt(N)} N · ${fmt(fm / 1000, 3)} m = ${M} N·m`)}. Gleiches Resultat, der Radius kürzt sich weg.`, b({ M: 'M' })],
    ], { falle: 'f in cm einsetzen und r in mm. Dann ist F_R zehnmal zu klein.' });
  },
  cr4: (p) => {
    const L = p.b - p.a, x = p.xs - p.a, FB = (p.FG * x) / L, FA = p.FG - FB, r = p.d / 2, R = (q: number) => (p.f * q) / r, F = fmt((p.f * p.FG) / r), b = () => B.tor(p), At = `F_A = ${fmt(FA)} N`, Bt = `F_B = ${fmt(FB)} N`;
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, ${l(`${fmt(x)} m`)} neben A, Rollenabstand ${l(`${fmt(L)} m`)}, d = ${p.d} mm, f = ${fmt(p.f)} mm`, `a) ${f('F_A, F_B')}, b) ${f('F_R,A, F_R,B')}, c) ${f('F')}`), b],
      ['Das Tor ist ein Balken auf zwei Stützen. Drehpunkt in A, Hebelarme ab A.', Z.hebel(L, [{ x, lab: `F_G = ${p.FG} N`, arm: `${fmt(x)} m` }], { FB: 'F_B = ?', arm: `${fmt(L)} m` })],
      [`a) ${eq(`${f('F_B')} = ${p.FG} N · ${fmt(x)} m : ${fmt(L)} m = ${f(`${fmt(FB)} N`)}`)}, Rest: ${eq(`${f('F_A')} = ${p.FG} N − ${fmt(FB)} N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(Z.hebel(L, [{ x, lab: `F_G = ${p.FG} N` }], { FA: `${fmt(FA)} N`, FB: `${fmt(FB)} N` }), [`F_B = ${p.FG} N · ${fmt(x)} : ${fmt(L)} = ${fmt(FB)} N`, `F_A = ${p.FG} N − ${fmt(FB)} N = ${fmt(FA)} N`], { resultat: true })],
      [`b) Jede Rolle hat ihre eigene Normalkraft. Der Radius ist ${p.d} mm : 2 = ${l(`${r} mm`)}, f steht auch in mm.`, Z.rollen({ FN: 'F_A oder F_B', FR: 'F_R', r: `r = ${r} mm`, f: 'f' })],
      [`${eq(`${f('F_R,A')} = ${fmt(p.f)} · ${fmt(FA)} N : ${r} = ${f(`${fmt(R(FA))} N`)}`)} und ${eq(`${f('F_R,B')} = ${fmt(p.f)} · ${fmt(FB)} N : ${r} = ${f(`${fmt(R(FB))} N`)}`)}`, mitZeilen(Z.rollen({ FN: 'F_N', FR: 'F_R', r: 'r', f: 'f' }), [`F_R,A = ${fmt(p.f)} · ${fmt(FA)} N : ${r} = ${fmt(R(FA))} N`, `F_R,B = ${fmt(p.f)} · ${fmt(FB)} N : ${r} = ${fmt(R(FB))} N`], { resultat: true })],
      [`c) Beim Schieben musst du beide überwinden: ${eq(`${f('F')} = ${fmt(R(FA))} N + ${fmt(R(FB))} N = ${f(`${F} N`)}`)}`, mitZeilen(tausche(b, ['F = ?', `F = ${F} N`]), [`F = ${fmt(R(FA))} N + ${fmt(R(FB))} N`, `F = ${F} N`], { resultat: true })],
      [`Kontrolle direkt mit dem ganzen Gewicht: ${fmt(p.f)} mm · ${p.FG} N : ${r} mm = ${F} N. Gleich. ${p.FG} N schwer, aber mit wenig Kraft zu schieben.`, waage(p.FG, [{ F: FB, lab: Bt }, { F: FA, lab: At }], `F_G = ${p.FG} N`)],
    ], { falle: `Den Hebelarm ab dem Torrand messen. Drehpunkt ist die Rolle A.` });
  },
  rt3: (p) => {
    const N = p.FN * 1000, r = p.d / 2, R = (0.5 * N) / r, G = 0.15 * N, b = (t: string, u = 'f = 0,5 mm'): Bild => () => B.laufrad({ d: p.d, FN: p.FN, f: 0.5 }, { FR: t, fLab: u });
    return E([
      [gegGes(`${f(`F_N = ${p.FN} kN = ${fmt(N)} N`)}, ${l(`d = ${p.d} mm`)}, f = 0,5 mm, μ = 0,15`, `a) ${FR} beim Rollen, b) ${FR} beim Rutschen, c) Faktor`), b('F_R = ?')],
      [`Beim Rollen drückt das Rad die Schiene nur etwas ein. ${FN} stützt um f = 0,5 mm versetzt. Dieser kleine Arm steht gegen den grossen Radius ${l(`${r} mm`)}.`, Z.rollen({ FN: 'F_N', FR: 'F_R', F: 'F', r: `r = ${r} mm`, f: 'f' })],
      [`a) ${eq(`${FR} = 0,5 mm · ${fmt(N)} N : ${r} mm = ${f(`${fmt(R, 1)} N`)}`)}`, mitZeilen(b(`F_R = ${fmt(R, 1)} N`), [`F_R = 0,5 mm · ${fmt(N)} N : ${r} mm`, `F_R = ${fmt(R, 1)} N`], { resultat: true })],
      [`b) Blockiert dreht es nicht mehr, es schleift. Jetzt gilt die Formel fürs Gleiten: ${eq(`${FR} = 0,15 · ${fmt(N)} N = ${f(`${fmt(G)} N`)}`)}`, mitZeilen(b(`F_R = ${fmt(G)} N`, 'blockiert: μ = 0,15'), [`F_R = 0,15 · ${fmt(N)} N`, `F_R = ${fmt(G)} N`], { resultat: true })],
      [`c) ${eq(`${fmt(G)} N : ${fmt(R, 1)} N = <b>${fmt(G / R, 1)}</b>`)}`, mitZeilen(Z.vergleich([{ t: 'Gleiten', v: G, lab: `${fmt(G)} N` }, { t: 'Rollen', v: R, lab: `${fmt(R, 1)} N` }]), [`Faktor = ${fmt(G)} N : ${fmt(R, 1)} N`, `Faktor = ${fmt(G / R, 1)}`], { resultat: true })],
      [`Kontrolle ohne Last: 0,15 · ${r} mm : 0,5 mm = ${fmt((0.15 * r) / 0.5, 1)}. ${FN} kürzt sich weg. Je grösser das Rad, desto mehr lohnt sich das Rollen.`, b(`F_R = ${fmt(R, 1)} N`)],
    ], { falle: 'μ und f verwechseln. μ hat keine Einheit, f ist eine Länge in mm.' });
  },
  r8: (p) => {
    const N = p.FN * 1000, r = p.d / 2, fz = fmt((p.FR * r) / N, 3), H = fmt(p.FR / 2, 1), b = (u: string): Bild => () => B.laufrad({ d: p.d, FN: p.FN, f: 0 }, { FR: `F_R = ${p.FR} N`, fLab: u });
    return E([
      [gegGes(`${f(`F_N = ${p.FN} kN = ${fmt(N)} N`)}, ${f(`F_R = ${p.FR} N`)}, ${l(`d = ${p.d} mm`)}`, `a) Rollreibungszahl f, b) ${FR} bei doppeltem Durchmesser`), b('f = ?')],
      [`Im Bild ist f der kleine Abstand, um den ${FN} vor der Achse stützt. Gemessen hast du ${FR}. Zurückrechnen geht über die zwei Hebel.`, mitZeilen(Z.rollen({ FN: 'F_N', FR: 'F_R', F: 'F', r: 'r', f: 'f = ?' }), ['F_N · f = F_R · r'])],
      [`Nach f umstellen: ${eq(`f = ${FR} · ${l('r')} : ${FN}`)}. Radius: ${p.d} mm : 2 = ${l(`${r} mm`)}. Beide Kräfte in N.`, hebe(b('f = ?'), `r = ${r}`)],
      [`a) ${eq(`f = ${p.FR} N · ${r} mm : ${fmt(N)} N = <b>${fz} mm</b>`)}`, mitZeilen(b(`f = ${fz} mm`), [`f = ${p.FR} N · ${r} mm : ${fmt(N)} N`, `f = ${fz} mm`], { resultat: true })],
      [`b) Beim doppelten Rad ist auch der Arm ${l('r')} doppelt so lang. Dann reicht die halbe Kraft: ${eq(`${FR} = ${p.FR} N : 2 = ${f(`${H} N`)}`)}`, mitZeilen(Z.vergleich([{ t: `r = ${r} mm`, v: p.FR, lab: `${p.FR} N` }, { t: `r = ${2 * r} mm`, v: p.FR / 2, lab: `${H} N` }]), [`F_R = ${p.FR} N : 2`, `F_R = ${H} N`], { resultat: true })],
      [`Kontrolle: ${fz} mm · ${fmt(N)} N : ${2 * r} mm ≈ ${H} N. Und f liegt um 0,5 mm, wie bei Stahl auf Stahl im Tabellenbuch.`, b(`f = ${fz} mm`)],
    ], { falle: 'Den Durchmesser statt den Radius einsetzen. Dann ist f doppelt so gross.' });
  },
  r10: (p) => {
    const N = p.F / p.mu, mm = N / g, F2 = fmt(p.F + p.mu * p.mz * g, 0), b = (o = {}): Bild => () => A.autoSchieben({ F: 'F', FG: 'F_G', FN: 'F_N', FR: 'F_R', ...o });
    return E([
      [gegGes(`${f(`F = ${fmt(p.F / 1000, 2)} kN`)}, μ = ${fmt(p.mu, 3)}, ${p.v} km/h gleichmässig, später + ${p.mz} kg`, `a) ${FN}, b) Masse m, c) neue ${f('Schiebekraft')}`), b()],
      [`«Gleichmässig» ist der Schlüssel: Schieben und Reibung heben sich auf. ${eq(`${FR} = ${f('F')} = ${p.F} N`)}. Die ${p.v} km/h brauchst du nicht.`, hebe(b({ F: `${p.F} N` }), 'v = konst.')],
      [`a) Rückwärts: ${eq(`${FN} = ${FR} : μ = ${p.F} N : ${fmt(p.mu, 3)} = ${f(`${fmt(N, 0)} N`)}`)}`, mitZeilen(b(), [`F_N = ${p.F} N : ${fmt(p.mu, 3)}`, `F_N = ${fmt(N, 0)} N`], { resultat: true })],
      [`b) Die Strasse ist waagrecht, also ${f('F_G')} = ${FN}. ${eq(`m = ${fmt(N, 0)} N : 9,81 m/s² = <b>${fmt(mm, 0)} kg</b>`)}`, mitZeilen(hebe(b(), 'F_G', 'F_N'), [`m = ${fmt(N, 0)} N : 9,81 m/s²`, `m = ${fmt(mm, 0)} kg`], { resultat: true })],
      [`c) Mehr Masse, mehr ${FN}, mehr Reibung. Neue Masse: ${fmt(mm, 0)} kg + ${p.mz} kg = ${fmt(mm + p.mz, 0)} kg. ${eq(`${f('F')} = ${fmt(p.mu, 3)} · ${fmt(mm + p.mz, 0)} kg · 9,81 m/s² = ${f(`${F2} N`)}`)}`, mitZeilen(b(), [`F = ${fmt(p.mu, 3)} · ${fmt(mm + p.mz, 0)} kg · 9,81 m/s²`, `F = ${F2} N`], { resultat: true })],
      [`Kontrolle: Die Leute allein machen ${fmt(p.mu, 3)} · ${p.mz} kg · 9,81 m/s² = ${fmt(p.mu * p.mz * g, 1)} N mehr. ${p.F} N + ${fmt(p.mu * p.mz * g, 1)} N ≈ ${F2} N. Und ${fmt(mm, 0)} kg passt zu einem Auto.`, Z.vergleich([{ t: 'leer', v: p.F, lab: `${p.F} N` }, { t: `mit ${p.mz} kg Leuten`, v: p.F + p.mu * p.mz * g, lab: `${F2} N` }])],
    ], { falle: 'Mit km/h rechnen wollen. Nicht jede Zahl im Text wird gebraucht.' });
  },
  r12: (p) => {
    const T = [['Cu-Sn-Legierung', 0.06], ['Pb-Sn-Legierung', 0.05], ['Polyamid', 0.12]] as [string, number][], [paar, von] = T[p.i], m1 = p.hoch ? von : 0.03, m2 = p.hoch ? 0.003 : 0.001, N = p.FN * 1000, F1 = m1 * N, F2 = m2 * N, e = fmt((1 - m2 / m1) * 100, 1), wie = p.hoch ? 'grössere' : 'kleinere';
    const b = (a = 'Gleitlager, geschmiert', c = 'Wälzlager'): Bild => () => A.lagerVergleich({ FN: `F_N = ${fmt(p.FN, 1)} kN`, links: a, rechts: c });
    return E([
      [gegGes(`${f(`F_N = ${fmt(p.FN, 1)} kN = ${fmt(N, 0)} N`)}, Stahl/${paar}, je der ${wie} Wert, ø${p.d} mm`, `a) und b) μ, c) und d) ${FR}, e) Ersparnis in %`), b()],
      ['Links gleitet der ganze Zapfen in der Buchse. Rechts rollen Kugeln dazwischen. Darum stehen im Tabellenbuch S. 38 zwei verschiedene Zeilen.', hebe(b(), 'Gleitlager, geschmiert', 'Wälzlager')],
      [`a) Zeile Stahl/${paar}, Gleiten geschmiert: ${fmt(von, 2)} … 0,03. Der ${wie} ist <b>${fmt(m1, 2)}</b>. b) Zeile Wälzkörper/Stahl: 0,003 … 0,001. Der ${wie} ist <b>${fmt(m2, 3)}</b>.`, mitZeilen(b(`μ = ${fmt(m1, 2)}`, `μ = ${fmt(m2, 3)}`), [`Gleitlager: μ = ${fmt(m1, 2)}`, `Wälzlager: μ = ${fmt(m2, 3)}`], { resultat: true })],
      [`c) ${eq(`${FR} = ${fmt(m1, 2)} · ${fmt(N, 0)} N = ${f(`${fmt(F1, 0)} N`)}`)} im Gleitlager`, mitZeilen(b(`F_R = ${fmt(F1, 0)} N`, 'F_R = ?'), [`F_R = ${fmt(m1, 2)} · ${fmt(N, 0)} N`, `F_R = ${fmt(F1, 0)} N`], { resultat: true })],
      [`d) ${eq(`${FR} = ${fmt(m2, 3)} · ${fmt(N, 0)} N = ${f(`${fmt(F2, 1)} N`)}`)} im Wälzlager`, mitZeilen(b(`F_R = ${fmt(F1, 0)} N`, `F_R = ${fmt(F2, 1)} N`), [`F_R = ${fmt(m2, 3)} · ${fmt(N, 0)} N`, `F_R = ${fmt(F2, 1)} N`], { resultat: true })],
      [`e) Gespart wird der Unterschied. Das Gleitlager ist 100 %: ${eq(`(${fmt(F1, 0)} − ${fmt(F2, 1)}) N : ${fmt(F1, 0)} N · 100 % = <b>${e} %</b>`)}`, mitZeilen(Z.vergleich([{ t: 'Gleitlager', v: F1, lab: `${fmt(F1, 0)} N = 100 %` }, { t: 'Wälzlager', v: F2, lab: `${fmt(F2, 1)} N` }]), [`(${fmt(F1, 0)} − ${fmt(F2, 1)}) : ${fmt(F1, 0)} · 100 %`, `Ersparnis = ${e} %`], { resultat: true })],
      [`Kontrolle nur mit μ: 1 − ${fmt(m2, 3)} : ${fmt(m1, 2)} = ${fmt(1 - m2 / m1, 3)}, also ${e} %. Last und Durchmesser spielen für die Ersparnis keine Rolle.`, b(`μ = ${fmt(m1, 2)}`, `μ = ${fmt(m2, 3)}`)],
    ], { falle: 'Beim Bereich den falschen Wert nehmen. Der Text sagt, welcher verlangt ist.' });
  },
};

function bild0(p: { n: number; FN: number; d: number; mu: number }): Bild {
  return () => B.lamellen({ n: p.n, FN: `F_N = ${p.FN} N`, d: `ø${p.d}`, mu: `μ = ${fmt(p.mu, 2)} (im Öl)` });
}
