// Bild-Erklärung d21–d26 (Rechenbuch-Aufgaben). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, line } from '../../../core/draw/svg';
import { RB, type Reihe } from './rb';
import { arm, bildVon, bogen, ergibt, rechne, ring } from './erklaerung-hilfe';

const bild = (id: string, p: unknown) => bildVon(RB, id).auf(p);

export const SCHRITTE_RB: SchrittMap = {
  d21: (p) => {
    const r = p.d / 2, rm = fmt(r / 1000, 3), F = (p.M * 1000) / r;
    const b = bild('d21', p), a = dazu(b, (s) => { arm(s, 220, 160, 220, 65); ring(s, 220, 62, 10); });
    const fertig = tausche(b, ['F = ?', `F = ${fmt(F)} N`]);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d = ${p.d} mm`)}`, `${f('Zugkraft F')} in der Kette`), nurBis(b, 'bauteil')],
      [`Die Kette läuft oben am Teilkreis entlang. Ihre Kraft steht rechtwinklig zum ${l('Radius')}. Darum ist der Radius der Hebelarm.`, a],
      rechne(a, 'Gegeben ist aber der Durchmesser. Zuerst halbieren, dann in Meter:', l(`r = ${p.d} mm : 2 = ${fmt(r)} mm = ${rm} m`)),
      [`Umstellen: M ist F mal r. Teile beide Seiten durch r: ${eq(`${f('F')} = ${m('M')} : ${l('r')}`)}`, mitZeilen(hebe(b, `M = ${p.M} N·m`), ['F · r = M', 'F = M : r'])],
      rechne(b, 'Einsetzen:', `${f('F')} = ${m(`${p.M} N·m`)} : ${l(`${rm} m`)}`),
      ergibt(fertig, 'Resultat:', f(`F = ${fmt(F)} N`)),
      [`Kontrolle rückwärts: ${fmt(F)} N · ${rm} m ≈ ${p.M} N·m. Das ist das gegebene Moment. Ein kleineres Rad bräuchte eine grössere Zugkraft.`, mitZeilen(fertig, [`F · r ≈ ${p.M} N·m = M`])],
    ]);
  },

  d22: (p) => {
    const M = (p.F1 * p.l1) / 1000, F2 = (p.F1 * p.l1) / p.l2, c1 = fmt(p.l1 / 10), c2 = fmt(p.l2 / 10);
    const b = bild('d22', p), d1 = dazu(b, (s) => bogen(s, 250, 130, 62, -70, -20, 'Hand ↻', 288, 72));
    const fertig = tausche(d1, ['F_2 = ?', `F_2 = ${fmt(F2, 1)} N`]);
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${l(`l_1 = ${c1} cm`)}, ${l(`l_2 = ${c2} cm`)}`, `a) ${m('Moment M')} der Hand, b) ${f('F_2')} an der Schneide`), nurBis(b, 'bauteil')],
      [`Die Schenkel drehen um das Gelenk ${m('D')}. Es liegt zwischen Hand und Draht. Die Zange ist also ein zweiseitiger Hebel.`, dazu(b, (s) => ring(s, 250, 130))],
      [`Die Hand drückt weit weg vom Gelenk. Ihr Hebelarm ist ${l('l_1')}, waagrecht gemessen bis D. Für N·m brauchst du ihn in Meter: ${l(`${c1} cm = ${fmt(p.l1 / 1000)} m`)}.`, dazu(hebe(d1, `l_1 = ${c1} cm`), (s) => arm(s, 250, 230, 550, 230))],
      ergibt(d1, 'a)', `${m('M')} = ${f(`${p.F1} N`)} · ${l(`${fmt(p.l1 / 1000)} m`)} = ${m(`${fmt(M, 2)} N·m`)}`),
      [`An der Schneide wirkt das gleiche Moment, aber am kurzen Arm ${l('l_2')}. Umstellen: ${eq(`${f('F_2')} = ${f('F_1')} · ${l('l_1')} : ${l('l_2')}`)}`, mitZeilen(hebe(d1, `l_2 = ${c2} cm`), ['F_2 · l_2 = F_1 · l_1', 'F_2 = F_1 · l_1 : l_2'])],
      ergibt(fertig, 'b) cm kürzt sich:', `${f('F_2')} = ${f(`${p.F1} N`)} · ${l(`${c1} cm`)} : ${l(`${c2} cm`)} = ${f(`${fmt(F2, 1)} N`)}`),
      [`Kontrolle mit a): ${fmt(M, 2)} N·m : ${fmt(p.l2 / 1000)} m = ${fmt(F2, 1)} N. Gleiches Resultat. Die Schneide drückt ${fmt(p.l1 / p.l2)}-mal stärker als die Hand.`, mitZeilen(fertig, [`F_2 = M : l_2 = ${fmt(M, 2)} N·m : ${fmt(p.l2 / 1000)} m`])],
    ]);
  },

  d23: (p) => {
    const F2 = (p.F1 * p.l1) / p.l2, c1 = fmt(p.l1 / 10), c2 = fmt(p.l2 / 10);
    const b = bild('d23', p);
    const d = dazu(b, (s) => bogen(s, 90, 140, 100, -42, -14, 'Hand ↻', 150, 60, { 'text-anchor': 'end' }));
    const arme = dazu(hebe(b, `l_1 = ${c1} cm`, `l_2 = ${c2} cm`), (s) => { arm(s, 90, 226, 260, 226); arm(s, 90, 260, 500, 260); });
    const fertig = tausche(d, ['F_2 = ?', `F_2 = ${fmt(F2, 1)} N`]);
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${l(`l_1 = ${c1} cm`)}, ${l(`l_2 = ${c2} cm`)}`, `a) Hebelart, b) ${f('Kraft F_2')} auf die Nuss`), nurBis(b, 'bauteil')],
      [`a) Such zuerst den Drehpunkt. Das Gelenk ${m('D')} sitzt ganz links am Ende, nicht in der Mitte.`, dazu(nurBis(b, 'bauteil'), (s) => ring(s, 90, 140, 18))],
      [`Hand und Nuss liegen beide rechts von D, also auf der gleichen Seite. Darum: ${m('einseitiger Hebel')}. Bei einer Zange läge D dazwischen. Einen Winkel hat der Hebel auch nicht.`, dazu(b, (s) => ring(s, 90, 140, 18))],
      [`b) Miss beide Arme ab dem Gelenk. ${l('l_1')} geht bis zur Hand, ${l('l_2')} nur bis zur Nuss. Der Abstand Nuss–Hand zählt nicht.`, arme],
      [`Die Hand dreht ${m('↻')}, die Nuss drückt nach oben zurück ${m('↺')}. Beide Momente sind gleich. Umstellen: ${eq(`${f('F_2')} = ${f('F_1')} · ${l('l_1')} : ${l('l_2')}`)}`, mitZeilen(d, ['F_2 · l_2 = F_1 · l_1', 'F_2 = F_1 · l_1 : l_2'])],
      ergibt(fertig, 'b)', `${f('F_2')} = ${f(`${p.F1} N`)} · ${l(`${c1} cm`)} : ${l(`${c2} cm`)} = ${f(`${fmt(F2, 1)} N`)}`),
      [`Kontrolle: Die Hand hat den ${fmt(p.l1 / p.l2)}-mal längeren Arm. Also drückt es die Nuss ${fmt(p.l1 / p.l2)}-mal stärker: ${fmt(p.l1 / p.l2)} · ${p.F1} N ≈ ${fmt(F2, 1)} N.`, mitZeilen(fertig, [`l_1 : l_2 = ${fmt(p.l1 / p.l2)}`, `F_2 : F_1 = ${fmt(F2 / p.F1)}`])],
    ]);
  },

  d24: (p: Reihe) => {
    const W: Record<Reihe['typ'], number> = { F1: p.F1, l1: p.l1, F2: (p.F1 * p.l1) / p.l2, l2: p.l2 };
    const v = W[p.typ], kraft = p.typ[0] === 'F', E1 = kraft ? 'N' : 'cm', n = p.typ.replace(/(\d)/, '_$1'), fa = kraft ? f : l;
    // Seite der gesuchten Grösse und die andere, vollständig bekannte Seite
    const nr = p.typ[1], an = nr === '1' ? '2' : '1', Fa = an === '1' ? W.F1 : W.F2, la = an === '1' ? p.l1 : p.l2;
    const part = kraft ? (nr === '1' ? p.l1 : p.l2) : (nr === '1' ? p.F1 : W.F2), pn = kraft ? `l_${nr}` : `F_${nr}`, pa = kraft ? l : f, pE = kraft ? 'cm' : 'N';
    const M = Fa * la;
    const b = bild('d24', p), xD = 90 + (p.l1 * 460) / (p.l1 + p.l2);
    const dreh = (li: boolean, re: boolean): Bild => dazu(b, (s) => {
      if (li) bogen(s, xD, 150, 34, -100, -165, 'M_1 ↺', xD - 12, 100, { 'text-anchor': 'end' });
      if (re) bogen(s, xD, 150, 34, -80, -15, 'M_2 ↻', xD + 12, 100);
    });
    const d = dreh(true, true), fertig = tausche(d, [`${n} = ?`, `${n} = ${fmt(v, 2)} ${E1}`]);
    const geg = [p.typ !== 'F1' && f(`F_1 = ${fmt(p.F1, 2)} N`), p.typ !== 'l1' && l(`l_1 = ${fmt(p.l1)} cm`), p.typ !== 'F2' && f(`F_2 = ${fmt(W.F2, 2)} N`), p.typ !== 'l2' && l(`l_2 = ${fmt(p.l2)} cm`)].filter(Boolean).join(', ');
    return E([
      [gegGes(geg, `${fa(n)} in ${E1}`), nurBis(b, 'bauteil')],
      [`F_1 zieht links nach unten und dreht ${m('↺')}. F_2 zieht rechts nach unten und dreht ${m('↻')}. Der Hebel steht waagrecht still. Also sind beide Momente gleich gross.`, d],
      rechne(hebe(dreh(an === '1', an === '2'), `F_${an} = ${fmt(Fa, 2)} N`, `l_${an} = ${fmt(la)} cm`), `Auf der ${an === '1' ? 'linken' : 'rechten'} Seite kennst du beides, Kraft und Hebelarm. Rechne dort das Moment:`, `${m(`M_${an}`)} = ${f(`${fmt(Fa, 2)} N`)} · ${l(`${fmt(la)} cm`)} = ${m(`${fmt(M)} N·cm`)}`),
      [`Auf der anderen Seite muss das gleiche Moment entstehen. Dort kennst du ${pa(pn)}. Teile das Moment durch ${pa(pn)}: ${eq(`${fa(n)} = ${m(`M_${an}`)} : ${pa(pn)}`)}`, mitZeilen(hebe(d, `${n} = ?`), [`${n} · ${pn} = M_${an}`, `${n} = M_${an} : ${pn}`])],
      rechne(d, 'Einsetzen:', `${fa(n)} = ${m(`${fmt(M)} N·cm`)} : ${pa(`${fmt(part, 2)} ${pE}`)}`),
      ergibt(fertig, 'Resultat:', fa(`${n} = ${fmt(v, 2)} ${E1}`)),
      [`Kontrolle: links ${fmt(p.F1, 2)} N · ${fmt(p.l1)} cm = ${fmt(p.F1 * p.l1)} N·cm, rechts ${fmt(W.F2, 2)} N · ${fmt(p.l2)} cm = ${fmt(W.F2 * p.l2)} N·cm. Beide Momente sind gleich.`, mitZeilen(fertig, [`↺ ${fmt(p.F1 * p.l1)} N·cm`, `↻ ${fmt(W.F2 * p.l2)} N·cm`])],
    ]);
  },

  d25: (p) => {
    const M = (p.F1 * p.l1) / 1000, F2 = (p.F1 * p.l1) / p.l2;
    const b = bild('d25', p);
    const a1 = dazu(hebe(b, `l_1 = ${p.l1}`), (s) => arm(s, 178, 220, 300, 220));
    const lageB = dazu(b, (s) => { ring(s, 500, 250, 15); line(s, 500, 120, 500, 290, { stroke: C.F, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }); });
    const c1 = dazu(hebe(b, 'F_2', `l_2 = ${p.l2}`), (s) => { arm(s, 170, 212, 170, 110); bogen(s, 170, 220, 34, -108, -165, '↺', 122, 196, { 'text-anchor': 'end' }); });
    const fertig = tausche(c1, ['F_2', `F_2 = ${fmt(F2, 1)} N`]);
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${l(`l_1 = ${p.l1} mm`)}, ${l(`l_2 = ${p.l2} mm`)}`, `a) ${m('M')} in Lage a, b) ${m('M')} in Lage b, c) ${f('F_2')} in Lage a`), nurBis(b, 'bauteil')],
      [`Frage dich in jeder Lage: Wie weit läuft die Wirkungslinie von F_1 am Drehpunkt vorbei? In Lage a ist das der ganze waagrechte Arm ${l('l_1')}.`, a1],
      ergibt(a1, 'a)', `${m('M')} = ${f(`${p.F1} N`)} · ${l(`${fmt(p.l1 / 1000, 3)} m`)} = ${m(`${fmt(M, 2)} N·m`)}`),
      [`b) In Lage b steht der Arm senkrecht. Die gestrichelte Wirkungslinie geht mitten durch den Drehpunkt. Der Abstand ist 0 mm, also ${m('M = 0 N·m')}. F_1 drückt nur aufs Lager.`, mitZeilen(lageB, [`M = ${p.F1} N · 0 m = 0 N·m`])],
      [`c) Zurück zu Lage a. F_2 zieht waagrecht nach links und dreht ${m('↺')}. Ihr Hebelarm ist der senkrechte Arm ${l('l_2')}.`, c1],
      [`Gleichgewicht: beide Momente gleich gross. Umstellen: Teile durch l_2: ${eq(`${f('F_2')} = ${f('F_1')} · ${l('l_1')} : ${l('l_2')}`)}`, mitZeilen(c1, ['F_2 · l_2 = F_1 · l_1', 'F_2 = F_1 · l_1 : l_2'])],
      ergibt(fertig, 'c)', `${f('F_2')} = ${f(`${p.F1} N`)} · ${l(`${p.l1} mm`)} : ${l(`${p.l2} mm`)} = ${f(`${fmt(F2, 1)} N`)}`),
      [`Kontrolle: ${fmt(F2, 1)} N · ${fmt(p.l2 / 1000, 3)} m ≈ ${fmt(M, 2)} N·m. Das ist das Moment aus a), also Gleichgewicht.`, mitZeilen(fertig, [`M_1 = ${fmt(M, 2)} N·m`, `M_2 = ${fmt((F2 * p.l2) / 1000, 2)} N·m`])],
    ]);
  },

  d26: (p) => {
    const F2 = (p.F1 * p.b) / p.d;
    const Dx = 330, Dy = 250, ph = (p.phi * Math.PI) / 180, Px = Dx - 200 * Math.cos(ph), Py = Dy - 200 * Math.sin(ph);
    const b = bild('d26', p);
    const w1: Bild = dazu(hebe(b, 'F_1'), (s) => line(s, Px, Py, 470, Py, { stroke: C.F, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
    const w2 = dazu(hebe(w1, 'b'), (s) => arm(s, Dx, Dy, Dx, Py));
    const w3 = dazu(hebe(w2, 'd'), (s) => { line(s, Dx + 120, Dy - 70, Dx + 120, Dy + 50, { stroke: C.F, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }); arm(s, Dx, Dy, Dx + 120, Dy); });
    const fertig = tausche(w3, ['F_2', `F_2 = ${fmt(F2)} N`]);
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}, ${l(`c = ${p.c} mm`)}, ${l(`d = ${p.d} mm`)}`, `a) richtiger Ansatz, b) ${f('F_2')} in N`), nurBis(b, 'bauteil')],
      [`Vier Längen, aber nur zwei brauchst du. Der wirksame Hebelarm steht immer rechtwinklig zur Kraft. Zeichne darum zuerst die Wirkungslinie von F_1. Sie ist waagrecht.`, w1],
      [`Von D rechtwinklig auf diese Linie: Das geht senkrecht nach oben. Es ist das Mass ${l('b')}. Die Armlänge a ist schräg, c liegt parallel zu F_1. Beide sind falsch.`, w2],
      [`Gleich bei F_2: Ihre Wirkungslinie ist senkrecht. Der Abstand zu D ist waagrecht, also ${l('d')}.`, w3],
      [`a) Jede Kraft mal ihren eigenen Arm: ${eq(`${f('F_1')} · ${l('b')} = ${f('F_2')} · ${l('d')}`)}. Teile durch d: ${eq(`${f('F_2')} = ${f('F_1')} · ${l('b')} : ${l('d')}`)}. Das ist der richtige Ansatz.`, mitZeilen(w3, ['F_1 · b = F_2 · d', 'F_2 = F_1 · b : d'])],
      ergibt(fertig, 'b)', `${f('F_2')} = ${f(`${p.F1} N`)} · ${l(`${p.b} mm`)} : ${l(`${p.d} mm`)} = ${f(`${fmt(F2)} N`)}`),
      [`Kontrolle: ${p.F1} N · ${fmt(p.b / 1000, 3)} m = ${fmt((p.F1 * p.b) / 1000)} N·m und ${fmt(F2)} N · ${fmt(p.d / 1000, 3)} m ≈ ${fmt((F2 * p.d) / 1000)} N·m. b ist länger als d, also ist F_2 grösser als F_1.`, mitZeilen(fertig, [`M_1 = ${fmt((p.F1 * p.b) / 1000)} N·m`, `M_2 = ${fmt((F2 * p.d) / 1000)} N·m`])],
    ]);
  },
};
