// Bild-Erklärung d31–d38 (Abwechslung, Schwerpunkt). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, blatt, boden, el, line, ref, txt } from '../../../core/draw/svg';
import * as B from './bilder-abwechslung';
import { ABWECHSLUNG } from './abwechslung';
import { HOF, arm, bogen, ergibt, rechne, ring } from './erklaerung-hilfe';

const g = 9.81;
type S = SVGSVGElement;
/** Teilschwerpunkt: gefüllter Punkt mit Namen. */
const punkt = (s: S, x: number, y: number, lab: string, dx = 9, dy = -8, o: Record<string, string | number> = {}) => {
  s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.L, stroke: '#fff', 'stroke-width': 1.5 }));
  txt(s, x + dx, y + dy, lab, { fill: C.L, 'font-weight': 700, 'font-size': 18, ...HOF, ...o });
};
/** Ergebnisse der Aufgabe (damit Tabellenwerte nicht doppelt gepflegt werden). */
const soll = (id: string, p: unknown) => ABWECHSLUNG.find((t) => t.id === id)!.asks(p).map((a) => ('v' in a ? a.v : NaN));

export const SCHRITTE_ABWECHSLUNG: SchrittMap = {
  d31: (p) => {
    const F1 = p.F1 * 1000, r1 = (p.F2 * p.l) / F1, d = 2 * r1 - p.ds, M = (p.F2 * p.l) / 1000;
    const bild = (o: { D?: string; r1?: string } = {}): Bild => () => B.seilwinde({ D: o.D ?? 'd = ?', ds: `Seil ⌀ ${p.ds}`, l: `l = ${p.l}`, F1: `F_1 = ${fmt(p.F1)} kN`, F2: `F_2 = ${p.F2} N`, r1: o.r1 });
    const b = bild(), mr = bild({ r1: 'r_1 = ?' });
    const dreh = (x: Bild): Bild => dazu(x, (s) => {
      bogen(s, 230, 166, 100, -48, -12, 'Hand ↻', 330, 108);
      bogen(s, 230, 166, 100, -132, -168, 'Last ↺', 134, 96, { 'text-anchor': 'end' });
    });
    const a = bild({ r1: `r_1 = ${fmt(r1, 1)}` }), fertig = bild({ r1: `r_1 = ${fmt(r1, 1)}`, D: `d = ${fmt(d, 1)}` });
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1)} kN`)}, höchstens ${f(`F_2 = ${p.F2} N`)}, ${l(`l = ${p.l} mm`)}, Seil ${l(`⌀ ${p.ds} mm`)}`, `a) ${l('Hebelarm r_1')}, b) ${l('Trommel-⌀ d')}`), nurBis(b, 'bauteil')],
      [`Drehpunkt ist die Wellenmitte ${m('D')}. Die Last zieht links nach unten: ${m('↺')}. Die Hand drückt rechts nach unten: ${m('↻')}. Beide Momente halten sich im Gleichgewicht.`, dreh(b)],
      [`Wo wirkt die Seilkraft? In der ${l('Mitte des Seils')}. Darum geht r_1 von D bis zur Seilmitte und nicht nur bis zum Rand der Trommel.`, dazu(hebe(mr, 'r_1 = ?'), (s) => arm(s, 160, 166, 230, 166))],
      [`Umstellen: r_1 steht mal F_1. Teile durch F_1: ${eq(`${l('r_1')} = ${f('F_2')} · ${l('l')} : ${f('F_1')}`)}`, mitZeilen(mr, ['F_1 · r_1 = F_2 · l', 'r_1 = F_2 · l : F_1'])],
      rechne(hebe(mr, `F_1 = ${fmt(p.F1)} kN`), 'Einheit anpassen: Beide Kräfte in N.', f(`F_1 = ${fmt(p.F1)} kN · 1000 = ${fmt(F1)} N`)),
      ergibt(a, 'a)', `${l('r_1')} = ${f(`${p.F2} N`)} · ${l(`${p.l} mm`)} : ${f(`${fmt(F1)} N`)} = ${l(`${fmt(r1, 1)} mm`)}`),
      [`b) Zweimal r_1 reicht von Seilmitte zu Seilmitte. Auf jeder Seite steht noch ein halbes Seil über den Trommelrand. Zusammen ist das einmal die ${l('Seildicke')}, die du abziehst.`, mitZeilen(hebe(a, 'd = ?', `Seil ⌀ ${p.ds}`), ['d = 2 · r_1 − d_Seil'])],
      ergibt(fertig, 'b)', l(`d = 2 · ${fmt(r1, 1)} mm − ${p.ds} mm = ${fmt(d, 1)} mm`)),
      [`Kontrolle: Hebelarm aus d zurückrechnen: (${fmt(d, 1)} + ${p.ds}) : 2 = ${fmt(r1, 1)} mm. Last ${fmt((F1 * r1) / 1000)} N·m, Hand ${fmt(M)} N·m. Beide gleich.`, mitZeilen(dreh(fertig), [`Last ↺: ${fmt((F1 * r1) / 1000)} N·m`, `Hand ↻: ${fmt(M)} N·m`])],
    ]);
  },

  d32: (p) => {
    const M = p.M * 1000, Mt = fmt(M), Fa = M / p.la, Fb = M / p.lb, Fc = p.m * g;
    const b = (ll = 'Ausladung l', F = 'F_G = m · g'): Bild => () => B.kran({ l: ll, F, M: `M_zul = ${Mt} kN·m` });
    const start: Bild = () => B.kran({ l: 'Ausladung l', F: 'F_G = m · g', M: 'M_zul' });
    return E([
      [gegGes(`${m(`M_zul = ${fmt(p.M)} MN·m`)}, ${l(`${p.la} m`)}, ${l(`${p.lb} m`)}, ${p.m} t, g = 9,81 m/s²`, `a) m bei ${p.la} m, b) m bei ${p.lb} m, c) l bei ${p.m} t, d) Regel`), nurBis(start, 'bauteil')],
      [`Die Last will den Kran um ${m('D')} kippen. Ihr Moment ist Kraft mal Ausladung. Es darf in jeder Zeile der Tabelle höchstens ${m('M_zul')} sein.`, dazu(start, (s) => ring(s, 150, 90))],
      rechne(b(), 'Einheiten passend machen. Tonnen mal 9,81 gibt kN, also auch das Moment in kN·m:', m(`M_zul = ${fmt(p.M)} MN·m · 1000 = ${Mt} kN·m`)),
      [`Umstellen in zwei Stufen. Zuerst die erlaubte Kraft: ${eq(`${f('F_G')} = ${m('M_zul')} : ${l('l')}`)}. Dann die Masse: ${eq(`m = ${f('F_G')} : g`)}. Eine Kraft in kN ist noch keine Masse in t!`, mitZeilen(b(), ['F_G = M_zul : l', 'm = F_G : g'])],
      rechne(b(`l = ${p.la} m`, 'F_G = ?'), 'a) Erlaubte Kraft:', `${f('F_G')} = ${m(`${Mt} kN·m`)} : ${l(`${p.la} m`)} = ${f(`${fmt(Fa, 1)} kN`)}`),
      ergibt(b(`l = ${p.la} m`, `F_G = ${fmt(Fa, 1)} kN`), 'a) Masse dazu:', `m = ${f(`${fmt(Fa, 1)} kN`)} : 9,81 m/s² = ${fmt(Fa / g, 2)} t`),
      [`b) Gleicher Weg mit ${l(`${p.lb} m`)}: ${eq(`${f('F_G')} = ${Mt} kN·m : ${p.lb} m = ${f(`${fmt(Fb, 1)} kN`)}`)}, dann ${eq(`m = ${fmt(Fb, 1)} kN : 9,81 m/s² = ${fmt(Fb / g, 2)} t`)}`, mitZeilen(b(`l = ${p.lb} m`, `F_G = ${fmt(Fb, 1)} kN`), [`F_G = ${Mt} kN·m : ${p.lb} m = ${fmt(Fb, 1)} kN`, `m = ${fmt(Fb / g, 2)} t`], { resultat: true })],
      [`c) Hier ist die Masse bekannt. Zuerst zur Kraft: ${eq(`${f('F_G')} = ${p.m} t · 9,81 m/s² = ${f(`${fmt(Fc, 1)} kN`)}`)}. Dann ${eq(`${l('l')} = ${m(`${Mt} kN·m`)} : ${f(`${fmt(Fc, 1)} kN`)} = ${l(`${fmt(M / Fc, 2)} m`)}`)}`, mitZeilen(b('l = ?', `F_G = ${fmt(Fc, 1)} kN`), [`F_G = ${p.m} t · 9,81 m/s² = ${fmt(Fc, 1)} kN`, `l = ${fmt(M / Fc, 2)} m`], { resultat: true })],
      [`d) F_G mal l bleibt immer ${Mt} kN·m. Wird l doppelt so gross, muss F_G ${f('halb so gross')} werden. Sonst wäre das Moment zu gross und der Kran könnte kippen.`, mitZeilen(b('doppelte Ausladung', 'halbe Last'), ['F_G · l = immer gleich', '(F_G : 2) · (2 · l) = F_G · l'])],
      [`Kontrolle an der gedruckten Zeile: ${Mt} kN·m : ${p.lg} m : 9,81 m/s² = ${fmt(M / p.lg / g, 1)} t. Genau das steht in der Tabelle. Dein Rechenweg stimmt also.`, mitZeilen(b(`l = ${p.lg} m`), [`m = ${fmt(M / p.lg / g, 1)} t bei l = ${p.lg} m`])],
    ]);
  },

  d33: (p) => {
    const FG = (p.m * g) / 1000, u = (p.L - p.a) / 2, l1 = p.a / 2, l2 = (p.L + p.a) / 2, F = (FG * l1) / l2;
    const k = 470 / p.L, xD = 80 + u * k, xE = 550, xM = 315;
    const b = (o: { F?: string; FG?: string; lG?: string; lF?: string } = {}): Bild => () => B.wagen(p, { F: o.F ?? 'F = ?', FG: o.FG ?? 'F_G', lG: o.lG ?? 'l_1', lF: o.lF ?? 'l_2 = ?' });
    const L1 = `l_1 = ${fmt(l1)} m`, L2 = `l_2 = ${fmt(l2)} m`, G = `F_G = ${fmt(FG, 1)} kN`;
    return E([
      [gegGes(`Länge ${l(`${p.L} m`)}, Achsabstand ${l(`${p.a} m`)}, m = ${p.m} kg, g = 9,81 m/s²`, `a) Drehpunkt, b) ${l('Hebelarm l_2')}, c) ${f('Hubkraft F')}`), nurBis(b(), 'bauteil')],
      [`a) Stell dir vor, was passiert: Der Bock hebt rechts. Die rechte Achse verliert den Boden. Der Wagen steht nur noch auf der linken Achse. Sie ist der ${m('Drehpunkt D')}, weiter weg vom Bock.`, dazu(nurBis(b(), 'bauteil'), (s) => { ring(s, xD, 174, 26); bogen(s, xD, 174, xE - xD - 6, -1, -9, 'hebt ↺', xE - 14, 58, { 'text-anchor': 'end' }); })],
      [`Zwei Kräfte zählen. ${f('F_G')} zieht in der Wagenmitte nach unten ${m('↻')}. ${f('F')} hebt am Ende nach oben ${m('↺')}. Beide auf der gleichen Seite von D: einseitiger Hebel.`, b()],
      rechne(b(), 'b) Wie viel steht rechts über die Achse hinaus? Die Achsen liegen gleich weit von der Mitte, also:', l(`Überhang = (${p.L} m − ${p.a} m) : 2 = ${fmt(u)} m`)),
      ergibt(dazu(hebe(b({ lF: L2 }), L2), (s) => arm(s, xD, 268, xE, 268)), 'b) Hebelarm von D bis zum Bock:', l(`l_2 = ${p.a} m + ${fmt(u)} m = ${fmt(l2)} m`)),
      [`Der Schwerpunkt liegt in der Mitte. Von D bis dorthin ist es der halbe Achsabstand: ${l(L1)}. Gewicht: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG, 2)} kN`)}`)}`, mitZeilen(dazu(hebe(b({ lF: L2, lG: L1, FG: G }), L1), (s) => arm(s, xD, 236, xM, 236)), [`l_1 = ${p.a} m : 2 = ${fmt(l1)} m`, `F_G = ${fmt(FG, 2)} kN`])],
      [`c) Gleichgewicht um D. Teile durch l_2: ${eq(`${f('F')} = ${f('F_G')} · ${l('l_1')} : ${l('l_2')}`)}`, mitZeilen(b({ lF: L2, lG: L1, FG: G }), ['F · l_2 = F_G · l_1', 'F = F_G · l_1 : l_2'])],
      ergibt(b({ lF: L2, lG: L1, FG: G, F: `F = ${fmt(F, 2)} kN` }), 'c)', `${f('F')} = ${f(`${fmt(FG, 2)} kN`)} · ${l(`${fmt(l1)} m`)} : ${l(`${fmt(l2)} m`)} = ${f(`${fmt(F, 2)} kN`)}`),
      [`Kontrolle: Stünde der Drehpunkt ganz am linken Ende, bräuchte es das halbe Gewicht (${fmt(FG / 2, 1)} kN). D liegt näher am Schwerpunkt, also muss F kleiner sein. ${fmt(F, 2)} kN passt.`, mitZeilen(b({ lF: L2, lG: L1, FG: G, F: `F = ${fmt(F, 2)} kN` }), [`Last: ${fmt(FG * l1)} kN·m ↻`, `Bock: ${fmt(F * l2)} kN·m ↺`])],
    ]);
  },

  d34: (p) => {
    const M = soll('d34', p)[0], F = (M * 1000) / p.l, l3 = (M * 1000) / p.FH, lm = fmt(p.l / 1000, 3);
    const [d, kl, lg] = [['M10', '8.8', 50], ['M12', '8.8', 60], ['M16', '8.8', 80], ['M10', '10.9', 45], ['M12', '10.9', 70]][p.i];
    const mu = ['0,08', '0,12', '0,16'][p.s], sch = ['mit MoS₂ geschmiert', 'leicht geölt', 'mit Klebstoff gesichert'][p.s];
    const b = (MA = 'M_A = ?', FF = 'F = ?', ll = `l = ${p.l} mm`): Bild => () => B.anziehen({ M: MA, F: FF, l: ll }), A = `M_A = ${fmt(M)} N·m`;
    return E([
      [gegGes(`Schraube ${d} × ${lg} – ${kl}, ${sch}, ${l(`l = ${p.l} mm`)}, für c) ${f(`F = ${p.FH} N`)}`, `a) ${m('M_A')} aus dem Tabellenbuch, b) ${f('F')}, c) ${l('Schlüssellänge')}`), nurBis(b(), 'bauteil')],
      [`Skizze: Der Schlüssel dreht um die Schraubenmitte. Du ziehst rechtwinklig am Ende. So ist ${l('l')} direkt der Hebelarm.`, dazu(b(), (s) => arm(s, 150, 150, 520, 150))],
      [`a) Im Tabellenbuch zuerst die Reibung suchen. Über der Tabelle steht, welche Schmierung zu welchem µ gehört. ${sch[0].toUpperCase()}${sch.slice(1)} heisst µ = ${mu}. Das ist deine Spalte.`, mitZeilen(b(), [`Spalte: µ = ${mu}`])],
      ergibt(b(A), `Zeile: Schaftschraube, ${d}, Klasse ${kl}. Die Länge ${lg} mm steht dort nicht, du brauchst sie auch nicht. Ablesen:`, m(A)),
      [`b) Umstellen: ${eq(`${f('F')} = ${m('M_A')} : ${l('l')}`)}. M_A steht in N·m, also l in Meter: ${l(`${p.l} mm = ${lm} m`)}.`, mitZeilen(hebe(b(A), `l = ${p.l} mm`), ['F · l = M_A', 'F = M_A : l'])],
      ergibt(b(A, `F = ${fmt(F)} N`), 'b)', `${f('F')} = ${m(`${fmt(M)} N·m`)} : ${l(`${lm} m`)} = ${f(`${fmt(F)} N`)}`),
      [`c) Jetzt ist die Kraft fest und die Länge gesucht. M_A bleibt gleich, denn die Schraube ist die gleiche. Umstellen: ${eq(`${l('l')} = ${m('M_A')} : ${f('F')}`)}`, mitZeilen(hebe(b(A, `F = ${p.FH} N`, 'l = ?'), 'l = ?'), ['F · l = M_A', 'l = M_A : F'])],
      ergibt(b(A, `F = ${p.FH} N`, `l = ${fmt(l3)} mm`), 'c)', `${l('l')} = ${m(`${fmt(M)} N·m`)} : ${f(`${p.FH} N`)} = ${l(`${fmt(M / p.FH, 3)} m = ${fmt(l3)} mm`)}`),
      [`Kontrolle: ${fmt(F)} N mit ${p.l} mm und ${p.FH} N mit ${fmt(l3)} mm müssen das gleiche Moment geben. ${fmt(F)} · ${lm} ≈ ${fmt(M)} und ${p.FH} · ${fmt(l3 / 1000, 3)} ≈ ${fmt(M)} N·m. Stimmt.`, mitZeilen(b(A, `F = ${p.FH} N`, `l = ${fmt(l3)} mm`), [`F · l = ${fmt(M)} N·m, beide Male`])],
    ]);
  },

  d35: (p) => {
    const l1 = p.h1 + p.h2, a = p.F1 * l1, c = p.F2 * p.h2, M = a + c, falsch = p.F1 * p.h1 + c;
    const o = { h1: `${fmt(p.h1)} m`, h2: `${fmt(p.h2)} m`, F1: `F_1 = ${p.F1} N`, F2: `F_2 = ${p.F2} N`, M: 'M = ?' };
    const b = () => B.mast(o), ges = () => B.mast({ ...o, h2: `l_2 = ${fmt(p.h2)} m`, ges: `l_1 = ${fmt(l1)} m` }), fertig = () => B.mast({ ...o, h2: `l_2 = ${fmt(p.h2)} m`, ges: `l_1 = ${fmt(l1)} m`, M: `M = ${fmt(M)} N·m` });
    const x = 330;
    return E([
      [`Der Mast steckt unten fest. Bricht er, dann bei ${m('E')}. Darum muss jeder Hebelarm bei E beginnen. Mit dieser Regel prüfst du Mias Zeilen.`, dazu(nurBis(b, 'mass'), (s) => ring(s, x, 340))],
      [`Zeile 2: F_2 drückt auf die untere Antenne. Von E bis dorthin sind es ${l(`${fmt(p.h2)} m`)}. Das hat Mia richtig.`, dazu(hebe(b, `F_2 = ${p.F2} N`, `${fmt(p.h2)} m`), (s) => arm(s, x, 334, x, 160))],
      [`Zeile 1: Mia nimmt für F_1 nur ${l(`${fmt(p.h1)} m`)}. Dieses Mass geht aber nur von Antenne zu Antenne. Es beginnt nicht bei E. Hier liegt der Fehler: Der Hebelarm ist zu kurz.`, dazu(hebe(b, `F_1 = ${p.F1} N`, `${fmt(p.h1)} m`), (s) => arm(s, x, 160, x, 60))],
      rechne(dazu(hebe(ges, `l_1 = ${fmt(l1)} m`), (s) => arm(s, x, 334, x, 60)), 'a) Richtig ist der Weg von E bis ganz oben:', l(`l_1 = ${fmt(p.h1)} m + ${fmt(p.h2)} m = ${fmt(l1)} m`)),
      [`b) Beide Momente neu: ${eq(`${m('M_1')} = ${p.F1} N · ${fmt(l1)} m = ${m(`${fmt(a)} N·m`)}`)} und ${eq(`${m('M_2')} = ${p.F2} N · ${fmt(p.h2)} m = ${m(`${fmt(c)} N·m`)}`)}`, mitZeilen(ges, [`M_1 = ${p.F1} N · ${fmt(l1)} m = ${fmt(a)} N·m`, `M_2 = ${p.F2} N · ${fmt(p.h2)} m = ${fmt(c)} N·m`])],
      ergibt(fertig, 'Der Wind drückt beide Antennen nach rechts. Beide drehen ↻, also zusammenzählen:', `${m('M')} = ${fmt(a)} N·m + ${fmt(c)} N·m = ${m(`${fmt(M)} N·m`)}`),
      [`c) Vergleichen: ${fmt(M)} N·m ist mehr als ${m(`M_zul = ${p.Mz} N·m`)}. ${m('Nein')}, so darf man nicht bauen.`, mitZeilen(fertig, [`${fmt(M)} N·m > ${p.Mz} N·m`])],
      [`Kontrolle: Mia hat für F_1 genau ${fmt(p.h2)} m vergessen. Das sind ${p.F1} N · ${fmt(p.h2)} m = ${fmt(p.F1 * p.h2)} N·m. Ihr Wert ${fmt(falsch)} plus ${fmt(p.F1 * p.h2)} gibt ${fmt(M)} N·m. Stimmt.`, mitZeilen(fertig, [`${fmt(falsch)} + ${fmt(p.F1 * p.h2)} = ${fmt(M)} N·m`])],
    ]);
  },

  d36: (p) => {
    const A1 = p.b * p.t, h2 = p.h - p.t, A2 = h2 * p.t, x1 = p.b / 2, y1 = p.t / 2, x2 = p.t / 2, y2 = p.t + h2 / 2, A = A1 + A2;
    const xs = (A1 * x1 + A2 * x2) / A, ys = (A1 * y1 + A2 * y2) / A;
    const k = Math.min(330 / p.b, 230 / p.h), X = (v: number) => 190 + v * k, Y = (v: number) => 310 - v * k;
    const b = () => B.winkel(p);
    // S_1 rechts neben A_1 anschreiben, S_2 rechts neben dem Steg
    const teile: Bild = dazu(b, (s) => { punkt(s, X(x1), Y(y1), 'S_1', -12, -Math.max(16, (p.t * k) / 2 + 8), { 'text-anchor': 'middle' }); punkt(s, X(x2), Y(y2), 'S_2', (p.t * k) / 2 + 8, 6); });
    const fertig: Bild = () => B.winkel(p, { s: { x: xs, y: ys, lx: `x_s = ${fmt(xs, 1)} mm`, ly: `y_s = ${fmt(ys, 1)} mm` } });
    const quer = (s: S, y: number, x: number) => arm(s, X(0), y, X(x), y);
    return E([
      [gegGes(`Winkel ${l(`${p.b} × ${p.h} × ${p.t} mm`)}, geteilt in A_1 und A_2`, `a) Fläche A_2, b) ${r('x_s')}, c) ${r('y_s')}`), nurBis(b, 'bauteil')],
      [`a) Pass auf die Ecke auf: Sie gehört schon zu A_1. Darum beginnt A_2 erst auf der Höhe ${l(`${p.t} mm`)}. A_2 ist nur noch ${l(`${p.h} − ${p.t} = ${h2} mm`)} hoch.`, dazu(b, (s) => arm(s, X(0) - 4, Y(p.t), X(0) - 4, Y(p.h)))],
      ergibt(b, 'a)', `A_2 = ${l(`${h2} mm`)} · ${l(`${p.t} mm`)} = ${A2} mm²`, `Und A_1 = ${p.b} mm · ${p.t} mm = ${A1} mm².`),
      [`Jedes Rechteck hat seinen Schwerpunkt in der Mitte. Waagrecht ab der y-Achse: ${l(`x_1 = ${p.b} : 2 = ${fmt(x1)} mm`)}, ${l(`x_2 = ${p.t} : 2 = ${fmt(x2)} mm`)}.`, dazu(teile, (s) => { quer(s, Y(y1), x1); quer(s, Y(y2), x2); })],
      [`Senkrecht ab der x-Achse: ${l(`y_1 = ${p.t} : 2 = ${fmt(y1)} mm`)}. Bei A_2 kommt der Fuss dazu: ${l(`y_2 = ${p.t} + ${h2} : 2 = ${fmt(y2)} mm`)}.`, dazu(teile, (s) => { arm(s, X(x1), Y(0), X(x1), Y(y1)); arm(s, X(x2), Y(0), X(x2), Y(y2)); })],
      [`Die Idee ist ein Hebel: Jede Fläche zieht mit ihrem Abstand. Die grosse Fläche zieht stärker. Darum zählst du Fläche mal Abstand zusammen und teilst durch die ganze Fläche ${A} mm².`, mitZeilen(teile, ['x_s = (A_1 · x_1 + A_2 · x_2) : (A_1 + A_2)'])],
      ergibt(teile, 'b)', `${r('x_s')} = (${A1} · ${fmt(x1)} + ${A2} · ${fmt(x2)}) mm³ : ${A} mm² = ${r(`${fmt(xs, 1)} mm`)}`),
      ergibt(fertig, 'c) Gleich mit den y-Abständen:', `${r('y_s')} = (${A1} · ${fmt(y1)} + ${A2} · ${fmt(y2)}) mm³ : ${A} mm² = ${r(`${fmt(ys, 1)} mm`)}`),
      [`Kontrolle: S muss auf der Linie zwischen S_1 und S_2 liegen, näher bei der grösseren Fläche. ${A1 > A2 ? `A_1 ist grösser, S liegt näher bei S_1.` : `Beide sind fast gleich, S liegt etwa in der Mitte.`} S darf neben dem Material liegen.`, dazu(fertig, (s) => { line(s, X(x1), Y(y1), X(x2), Y(y2), { stroke: C.L, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' }); punkt(s, X(x1), Y(y1), '', 0, 0); punkt(s, X(x2), Y(y2), '', 0, 0); })],
    ]);
  },

  d37: (p) => {
    const A1 = p.L * p.b, A2 = p.ln * p.bn, A3 = (Math.PI * p.d ** 2) / 4, x1 = p.L / 2, x2 = p.xn + p.ln / 2, A = A1 - A2 - A3;
    const Z = A1 * x1 - A2 * x2 - A3 * p.xd, xs = Z / A;
    const k = 440 / p.L, X = (v: number) => 110 + v * k, y = 160, hb = (p.b * k) / 2;
    const b = () => B.blech(p), fertig = () => B.blech(p, { xs, lab: `x_s = ${fmt(xs, 1)}` });
    const loch = (q: Bild, wo: 1 | 2 | 3): Bild => dazu(q, (s) => {
      const R = (x: number, yy: number, w: number, h: number) => s.append(el('rect', { x, y: yy, width: w, height: h, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }));
      if (wo === 1) R(X(0), y - hb, p.L * k, 2 * hb);
      if (wo === 2 || wo === 3) R(X(p.xn), y - (p.bn * k) / 2, p.ln * k, p.bn * k);
      if (wo === 3) ring(s, X(p.xd), y, (p.d * k) / 2);
    });
    const mL = A2 * (x1 - x2), mR = A3 * (p.xd - x1);
    const wohin = [['nach links', 'Die grössere Bohrung nimmt rechts Material weg. Die linke Seite wird schwerer.'], ['nach rechts', 'Die gefüllte Bohrung bringt rechts Material dazu. Die rechte Seite wird schwerer.'], ['nach rechts', 'Der höhere Durchbruch nimmt links Material weg. Die rechte Seite wird schwerer.']][p.v];
    const re = wohin[0] === 'nach rechts';
    return E([
      [gegGes(`Blech ${l(`${p.L} × ${p.b} mm`)}, Durchbruch ${l(`${p.ln} × ${p.bn} mm`)}, Bohrung ${l(`⌀ ${p.d} mm`)}, Abstände im Bild`, `a) Restfläche A, b) ${r('x_s')}, c) Richtung, in die S wandert`), nurBis(b, 'bauteil')],
      rechne(loch(b, 1), 'Trick: Tu zuerst so, als wäre das Blech voll. Dann ist es ein einfaches Rechteck.', `A_1 = ${p.L} mm · ${p.b} mm = ${fmt(A1)} mm²`),
      [`Was fehlt, ziehst du ab. Durchbruch: ${eq(`A_2 = ${p.ln} mm · ${p.bn} mm = ${fmt(A2)} mm²`)}. Bohrung: ${eq(`A_3 = π · (${p.d} mm)² : 4 = ${fmt(A3, 1)} mm²`)}`, mitZeilen(loch(b, 3), [`A_2 = ${fmt(A2)} mm²`, `A_3 = ${fmt(A3, 1)} mm²`])],
      ergibt(b, 'a)', `A = ${fmt(A1)} − ${fmt(A2)} − ${fmt(A3, 1)} = ${fmt(A, 1)} mm²`),
      [`Abstände vom linken Rand bis zur Mitte jeder Fläche: ${l(`x_1 = ${p.L} : 2 = ${fmt(x1)} mm`)}, ${l(`x_2 = ${p.xn} + ${p.ln} : 2 = ${fmt(x2)} mm`)}, ${l(`x_3 = ${p.xd} mm`)}.`, dazu(b, (s) => { punkt(s, X(x1), y, '1', -5, 24); punkt(s, X(x2), y, '2', -5, (p.bn * k) / 2 + 20); punkt(s, X(p.xd), y, '3', -5, 22); })],
      rechne(b, 'b) Fläche mal Abstand. Die Löcher zählen negativ:', `${fmt(A1)} · ${fmt(x1)} − ${fmt(A2)} · ${fmt(x2)} − ${fmt(A3, 1)} · ${p.xd} = ${fmt(Z)} mm³`),
      ergibt(fertig, 'Durch die Restfläche teilen, nicht durch die volle Fläche:', `${r('x_s')} = ${fmt(Z)} mm³ : ${fmt(A, 1)} mm² = ${r(`${fmt(xs, 1)} mm`)}`),
      [`Kontrolle: Die Blechmitte liegt bei ${fmt(x1)} mm. ${mL > mR ? 'Der Durchbruch links zählt mehr als die Bohrung rechts. Links fehlt also mehr, S muss rechts der Mitte liegen.' : 'Die Bohrung rechts zählt mehr als der Durchbruch links. Rechts fehlt also mehr, S muss links der Mitte liegen.'} ${fmt(xs, 1)} mm passt.`, dazu(fertig, (s) => line(s, X(x1), y - hb - 8, X(x1), y + hb + 8, { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 4' }))],
      [`c) ${wohin[1]} S wandert immer zur schwereren Seite, hier ${r(wohin[0])}. Nach oben geht es nicht, alles liegt auf der Mittellinie.`, dazu(fertig, (s) => { const x = X(xs) + (re ? 8 : -8); line(s, x, y + 14, x + (re ? 46 : -46), y + 14, { stroke: C.R, 'stroke-width': 4, 'marker-end': ref(s, 'R') }); if (p.v === 2) loch(() => s, 2)(); else ring(s, X(p.xd), y, (p.d * k) / 2 + 4); })],
    ]);
  },

  d38: (p) => {
    const cx = (art: B.Lage) => 115 + p.r.indexOf(art) * 205, y = 120, nr = (art: B.Lage) => p.r.indexOf(art) + 1;
    const ZIEL: Record<B.Lage, [number, number, string]> = { stabil: [47, -44, 'S steigt'], labil: [77, 0, 'S sinkt'], indifferent: [58, -27, 'S bleibt gleich hoch'] };
    const stoss = (q: Bild, ...arten: B.Lage[]): Bild => dazu(q, (s) => arten.forEach((art) => {
      const c = cx(art), [dx, dy, t] = ZIEL[art];
      s.append(el('circle', { cx: c + dx, cy: y + dy, r: 26, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }));
      line(s, c, y - 27, c + dx, y + dy, { stroke: C.R, 'stroke-width': 3, 'marker-end': ref(s, 'R') });
      txt(s, c, 190, t, { fill: C.R, 'font-weight': 700, 'font-size': 17, 'text-anchor': 'middle' });
    }));
    const b: Bild = () => { const s = B.kugeln(p.r); s.setAttribute('viewBox', '0 0 640 206'); s.dataset.blatt = '640 206'; return s; };
    const kipp: Bild = () => {
      const s = blatt(270, 'Standfestigkeit: breiter und tiefer steht besser');
      boden(s, 40, 220, 560, 14);
      const m1 = (x: number, w: number, ys: number, t: string) => {
        s.append(el('rect', { x: x - w / 2, y: 204, width: w, height: 16, fill: C.GESTELL, stroke: '#555', 'stroke-width': 2 }));
        s.append(el('rect', { x: x - 10, y: 70, width: 20, height: 134, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
        s.append(el('rect', { x: x - 32, y: ys - 24, width: 64, height: 48, rx: 5, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
        s.append(el('circle', { cx: x, cy: ys, r: 5, fill: '#fff', stroke: C.R, 'stroke-width': 2 }));
        txt(s, x + 10, ys - 8, 'S', { fill: C.R, 'font-weight': 700, 'font-size': 18 });
        line(s, x, ys + 6, x + w / 2, 220, { stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
        txt(s, x, 256, t, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18 });
      };
      m1(170, 80, 80, 'kippt leicht');
      m1(450, 200, 150, 'steht gut');
      return s;
    };
    return E([
      [`Drei Kugeln liegen ruhig. Der Unterschied zeigt sich erst beim Anstossen. Schau auf den ${r('Schwerpunkt')}: Geht er hoch, runter oder bleibt er gleich hoch?`, b],
      [`a) In der Mulde (Bild ${nr('stabil')}) muss die Kugel bergauf. Ihr Schwerpunkt steigt. Sie rollt von selbst zurück. Das ist ${r('stabil')}, also Bild ${nr('stabil')}.`, stoss(b, 'stabil')],
      [`b) Auf der Kuppe (Bild ${nr('labil')}) geht es sofort bergab. Der Schwerpunkt ${r('sinkt')}. Die Kugel kommt nicht zurück. Das ist labil.`, stoss(b, 'stabil', 'labil')],
      [`Auf der Ebene (Bild ${nr('indifferent')}) bleibt der Schwerpunkt gleich hoch. Die Kugel bleibt am neuen Ort liegen: indifferent. Darum passt «bleibt gleich hoch» nicht zu labil.`, stoss(b, 'stabil', 'labil', 'indifferent')],
      [`c) Eine Maschine kippt, wenn ihr Schwerpunkt über die Fusskante hinaus kommt. Mit ${r('breitem Fuss und tiefem Schwerpunkt')} muss man sie dafür weit neigen. Schmal und hoch kippt schnell.`, kipp],
    ]);
  },
};
