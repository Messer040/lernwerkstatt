// Bild-Erklärung Reihenschaltung, Teil 1: Ersatzwiderstand, Strom, Teilspannungen (r1–r10, r19, r22, r23, r25, r26).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { PUNKTE } from './bilder';
import { balken, bisTeil, ersatz, fokus, kO, notiz, O_, plan, produkt, quotient, stromweg, summe, umlauf, V, wid } from './erklaerung-bild';

const d3 = (x: number) => fmt(x, 3);

export const TEIL_A: SchrittMap = {
  r1: (p) => {
    const R = p.r1 + p.r2 + p.r3, I = p.u / R, i = fmt(I, 5), mA = `${fmt(I * 1000)} mA`;
    const w = [`${p.r1} Ω`, `${p.r2} Ω`, `${p.r3} Ω`], U = `U = ${p.u} V`, us = [p.r1, p.r2, p.r3].map((r) => V(r * I));
    const b = plan(wid(w, ['U1', 'U2', 'U3 = ?']), { U, I: 'I = ?' });
    const b2 = plan(wid(w, ['U1', 'U2', 'U3 = ?']), { U, I: `I = ${mA}` });
    const voll = plan(wid(w, us.map((u, k) => `U${k + 1} = ${u}`)), { U, I: `I = ${mA}` });
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, R3 = ${w[2]}, ${l(U)}`, `a) R in Ω, b) ${m('I')} in mA, c) ${f('U3')} in V`), nurBis(b, 'bauteil')],
      [`Fahre mit dem Finger der Leitung nach. Es gibt keine Abzweigung. Durch R1, R2 und R3 fliesst also ${m('derselbe Strom I')}.`, stromweg(b)],
      [`a) Der Strom muss durch alle drei Widerstände. Jeder bremst ihn. Darum zählst du sie zusammen: ${eq(`R = ${w.join(' + ')} = ${O_(R)}`)}`, mitZeilen(fokus(b, 3, 0, 1, 2), [`R = ${w.join(' + ')}`, `R = ${O_(R)}`], { resultat: true })],
      [`b) Denk dir jetzt einen einzigen Ersatzwiderstand R. An ihm liegt die ganze Spannung ${l('U')}. Darum darfst du hier U durch R teilen.`, hebe(ersatz(O_(R), { U, I: 'I = ?' }), U, O_(R))],
      [`Einsetzen: ${eq(`${m('I')} = ${l(`${p.u} V`)} : ${O_(R)} = ${i} A = ${m(mA)}`)}. Von A nach mA: mal 1000.`, mitZeilen(ersatz(O_(R), { U, I: `I = ${mA}` }), [`I = ${p.u} V : ${O_(R)} = ${i} A`, `I = ${mA}`], { resultat: true })],
      [`c) Zurück zur echten Schaltung. Durch R3 fliesst derselbe Strom. An R3 allein liegt aber nur ${f('U3')}.`, fokus(b2, 3, 2)],
      [`Einsetzen mit I in A: ${eq(`${f('U3')} = R3 · ${m('I')} = ${w[2]} · ${i} A = ${f(us[2])}`)}`, mitZeilen(plan(wid(w, ['U1', 'U2', `U3 = ${us[2]}`]), { U, I: `I = ${mA}` }), [`U3 = ${w[2]} · ${i} A`, `U3 = ${us[2]}`], { resultat: true })],
      [`Kontrolle: Rechne auch U1 und U2 und zähle alle zusammen. ${summe(us, `${p.u} V`)}. Das ist wieder ${l('U')}.`, umlauf(voll)],
    ]);
  },

  r2: (p) => {
    const R = p.r1 + p.r2, I = p.u / R, It = `${fmt(I, I < 1 ? 3 : 2)} A`, i = `${fmt(I, 4)} A`;
    const w = [`${p.r1} Ω`, `${p.r2} Ω`], U = `U = ${p.u} V`, us = [V(p.r1 * I), V(p.r2 * I)];
    const b = plan(wid(w, ['U1 = ?', 'U2 = ?']), { U, I: 'I = ?' }), bI = plan(wid(w, ['U1 = ?', 'U2 = ?']), { U, I: `I = ${It}` });
    const voll = plan(wid(w, [`U1 = ${us[0]}`, `U2 = ${us[1]}`]), { U, I: `I = ${It}` });
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, ${l(U)}`, `a) R, b) ${m('I')}, c) ${f('U1')} und ${f('U2')}`), nurBis(b, 'bauteil')],
      [`Plan: ${l(`${p.u} V`)} liegen an beiden Widerständen zusammen. Für den Strom brauchst du darum zuerst den gemeinsamen Widerstand R.`, hebe(fokus(b, 2, 0, 1), U)],
      [`a) In Reihe zählst du zusammen: ${eq(`R = ${w[0]} + ${w[1]} = ${R} Ω`)}. Das Bild wird einfacher: ein Widerstand statt zwei.`, mitZeilen(ersatz(`${R} Ω`, { U, I: 'I = ?' }), [`R = ${w[0]} + ${w[1]} = ${R} Ω`], { resultat: true })],
      [`b) Einsetzen: ${eq(`${m('I')} = ${l(`${p.u} V`)} : ${R} Ω = ${m(It)}`)}`, mitZeilen(ersatz(`${R} Ω`, { U, I: `I = ${It}` }), [`I = U : R = ${p.u} V : ${R} Ω`, `I = ${It}`], { resultat: true })],
      [`c) Dieser Strom fliesst durch R1 und durch R2. Jeder Widerstand hat aber seine eigene ${f('Teilspannung')}. Mit dem kleineren beginnen wir.`, fokus(stromweg(bI), 2, 0)],
      [`${eq(`${f('U1')} = R1 · ${m('I')} = ${w[0]} · ${i} = ${f(us[0])}`)}`, mitZeilen(fokus(plan(wid(w, [`U1 = ${us[0]}`, 'U2 = ?']), { U, I: `I = ${It}` }), 2, 0), [`U1 = ${w[0]} · ${i} = ${us[0]}`], { resultat: true })],
      [`${eq(`${f('U2')} = R2 · ${m('I')} = ${w[1]} · ${i} = ${f(us[1])}`)}. Mehr Ohm, gleicher Strom: Also ist U2 grösser als U1.`, mitZeilen(fokus(voll, 2, 1), [`U2 = ${w[1]} · ${i} = ${us[1]}`], { resultat: true })],
      [`Kontrolle: Die Teilspannungen müssen zusammen U ergeben. ${summe(us, `${p.u} V`)}. Passt.`, balken(voll, [{ a: p.r1, oben: 'U1', unten: us[0] }, { a: p.r2, oben: 'U2', unten: us[1] }], U)],
    ]);
  },

  r3: (p) => {
    const R = p.r1 + p.r2 + p.r3, I = p.u / R, It = `${d3(I)} mA`, w = [p.r1, p.r2, p.r3].map(kO), U = `U = ${p.u} V`, u3 = V(p.r3 * I);
    const b = plan(wid(w, ['U1', 'U2', 'U3 = ?']), { U, I: 'I = ?' });
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, R3 = ${w[2]}, ${l(U)}`, `a) R in kΩ, b) ${m('I')} in mA, c) ${f('U3')} in V`), nurBis(b, 'bauteil')],
      ['Alle drei Werte stehen in kΩ. Also bleibst du bei kΩ. Umrechnen in Ω ist hier nicht nötig.', hebe(b, ...w)],
      [`a) Der Strom fliesst durch alle drei nacheinander: ${eq(`R = ${fmt(p.r1)} + ${fmt(p.r2)} + ${fmt(p.r3)} = ${kO(R)}`)}`, mitZeilen(ersatz(kO(R), { U, I: 'I = ?' }), [`R = ${w.join(' + ')}`, `R = ${kO(R)}`], { resultat: true })],
      [`b) Einheiten zuerst: Ein k im Nenner macht das Resultat tausendmal kleiner. Darum gibt ${eq('V : kΩ = mA')}. Der Strom kommt direkt in mA heraus.`, mitZeilen(ersatz(kO(R), { U, I: 'I = ?' }), ['V : Ω = A', 'V : kΩ = mA'])],
      [`Einsetzen: ${eq(`${m('I')} = ${l(`${p.u} V`)} : ${kO(R)} = ${m(It)}`)}`, mitZeilen(ersatz(kO(R), { U, I: `I = ${It}` }), [`I = ${p.u} V : ${kO(R)}`, `I = ${It}`], { resultat: true })],
      [`c) An R3 liegt nur ein Teil der Spannung. Auch hier passen die Einheiten: ${eq('kΩ · mA = V')}. Also ${eq(`${f('U3')} = ${w[2]} · ${It} = ${f(u3)}`)}`, mitZeilen(fokus(plan(wid(w, ['U1', 'U2', `U3 = ${u3}`]), { U, I: `I = ${It}` }), 3, 2), [`U3 = ${w[2]} · ${It}`, `U3 = ${u3}`], { resultat: true })],
      [`Kontrolle mit dem Anteil: R3 ist ${w[2]} von ${kO(R)}, das sind ${fmt((100 * p.r3) / R, 0)} %. Auch ${u3} von ${p.u} V sind ${fmt((100 * p.r3) / R, 0)} %. Stimmt.`, balken(plan(wid(w, ['U1', 'U2', `U3 = ${u3}`]), { U, I: `I = ${It}` }), [{ a: p.r1 + p.r2, oben: 'R1 und R2' }, { a: p.r3, oben: 'R3', unten: u3, hell: true }], U)],
    ]);
  },

  r4: (p) => {
    const I = p.u2 / p.r2, R = p.r1 + p.r2 + p.r3, i = `${d3(I)} A`, mA = `${fmt(I * 1000)} mA`, w = [`${p.r1} Ω`, `${p.r2} Ω`, `${p.r3} Ω`];
    const u1 = V(p.r1 * I), u3 = V(p.r3 * I), U = V(R * I), u2 = `U2 = ${p.u2} V`;
    const b = plan(wid(w, ['U1', u2, 'U3']), { U: 'U = ?', I: 'I' }), bI = plan(wid(w, ['U1 = ?', u2, 'U3 = ?']), { U: 'U = ?', I: `I = ${mA}` });
    const bu = plan(wid(w, [`U1 = ${u1}`, u2, `U3 = ${u3}`]), { U: 'U = ?', I: `I = ${mA}` }), voll = plan(wid(w, [`U1 = ${u1}`, u2, `U3 = ${u3}`]), { U: `U = ${U}`, I: `I = ${mA}` });
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, R3 = ${w[2]}, ${f(u2)}`, `a) ${m('I')} in mA, b) ${f('U1')} und ${f('U3')}, c) ${l('U')}, d) R`), nurBis(b, 'bauteil')],
      ['Wo fängst du an? Suche das Bauteil, von dem du <b>zwei</b> Grössen kennst. Das ist R2: Widerstand und Spannung sind bekannt.', hebe(fokus(b, 3, 1), u2, w[1])],
      [`a) Nur R2 rechnen: ${eq(`${m('I')} = ${f('U2')} : R2 = ${p.u2} V : ${w[1]} = ${i} = ${m(mA)}`)}`, mitZeilen(fokus(plan(wid(w, ['U1', u2, 'U3']), { U: 'U = ?', I: `I = ${mA}` }), 3, 1), [`I = ${p.u2} V : ${w[1]} = ${i}`, `I = ${mA}`], { resultat: true })],
      ['Der Strom ist der Schlüssel. Er ist überall gleich. Damit kennst du jetzt auch bei R1 und R3 zwei Grössen.', fokus(stromweg(bI), 3, 0, 2)],
      [`b) ${eq(`${f('U1')} = ${w[0]} · ${i} = ${f(u1)}`)} und ${eq(`${f('U3')} = ${w[2]} · ${i} = ${f(u3)}`)}`, mitZeilen(fokus(bu, 3, 0, 2), [`U1 = ${w[0]} · ${i} = ${u1}`, `U3 = ${w[2]} · ${i} = ${u3}`])],
      [`c) Einmal rundherum gehen: Alle Teilspannungen zusammen sind die Spannung der Quelle. ${eq(`${l('U')} = ${fmt(p.r1 * I)} + ${p.u2} + ${fmt(p.r3 * I)} = ${l(U)}`)}`, mitZeilen(umlauf(voll), ['U = U1 + U2 + U3', `U = ${U}`], { resultat: true })],
      [`d) ${eq(`R = ${p.r1} + ${p.r2} + ${p.r3} = ${R} Ω`)}`, mitZeilen(ersatz(`${R} Ω`, { U: `U = ${U}`, I: `I = ${mA}` }), [`R = ${w.join(' + ')} = ${R} Ω`], { resultat: true })],
      [`Kontrolle über den ganzen Kreis: ${quotient(U, `${R} Ω`, i)}. Das ist derselbe Strom wie bei a).`, mitZeilen(ersatz(`${R} Ω`, { U: `U = ${U}`, I: `I = ${mA}` }), [`I = U : R = ${quotient(U, `${R} Ω`, i)}`])],
    ]);
  },

  r5: (p) => {
    const R = p.r1 + p.r2 + p.r3, w = [`${p.r1} Ω`, `${p.r2} Ω`, `${p.r3} Ω`], b = plan(wid(w), { U: 'U', I: 'I' });
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, R3 = ${w[2]}. Lena schreibt: R = ${R} V`, 'a) der Fehler, b) R richtig'), nurBis(b, 'bauteil')],
      ['Prüfe Lenas Resultat in zwei Teilen: zuerst die Zahl, dann die Einheit.', mitZeilen(b, [`Lena: R = ${R} V`, 'Zahl?   Einheit?'])],
      [`Die Zahl: In Reihe zählst du zusammen. ${eq(`${p.r1} + ${p.r2} + ${p.r3} = ${R}`)}. Die Zahl stimmt also.`, mitZeilen(fokus(b, 3, 0, 1, 2), [`${w.join(' + ')}`, `Zahl ${R}: richtig`])],
      [`Die Einheit: V steht im Bild beim ${l('blauen Pfeil U')}. Volt misst die Spannung. Ein Widerstand hat die Einheit Ω.`, hebe(plan(wid(w), { U: 'U in V', I: 'I in A' }), 'U in V', ...w)],
      [`Darum ist a) die falsche Einheit der Fehler. b) Richtig heisst es: ${eq(`R = ${R} Ω`)}`, mitZeilen(ersatz(`${R} Ω`, { U: 'U', I: 'I' }), [`R = ${w.join(' + ')}`, `R = ${R} Ω`], { resultat: true })],
      [`Kontrolle: Ω + Ω + Ω gibt wieder Ω, nie V. Und ${R} Ω ist grösser als der grösste Einzelwert ${Math.max(p.r1, p.r2, p.r3)} Ω. So muss es in Reihe sein.`, ersatz(`${R} Ω`, { U: 'U', I: 'I' })],
    ]);
  },

  r6: (p) => {
    const r2 = p.R - p.r1, I = `I = ${fmt(p.i)} A`, u1 = V(p.r1 * p.i), u2 = V(r2 * p.i), U = V(p.R * p.i), w = [`${p.r1} Ω`, 'R2 = ?'], v = [`${p.r1} Ω`, `${r2} Ω`];
    const b = plan(wid(w, ['U1 = ?', 'U2 = ?']), { U: 'U = ?', I }), b2 = plan(wid(v, ['U1 = ?', 'U2 = ?']), { U: 'U = ?', I });
    const voll = plan(wid(v, [`U1 = ${u1}`, `U2 = ${u2}`]), { U: `U = ${U}`, I });
    return E([
      [gegGes(`R = ${p.R} Ω, R1 = ${p.r1} Ω, ${m(I)}`, `a) R2, b) ${f('U1')} und ${f('U2')}, c) ${l('U')}`), nurBis(b, 'bauteil')],
      [`Was ist R = ${p.R} Ω? Das ist der <b>Ersatzwiderstand</b>, also R1 und R2 zusammen. R1 steckt schon darin.`, mitZeilen(fokus(b, 2, 0, 1), [`R1 + R2 = R = ${p.R} Ω`])],
      [`a) Umstellen: Auf beiden Seiten R1 abziehen. ${eq(`R2 = R − R1 = ${p.R} Ω − ${p.r1} Ω = ${r2} Ω`)}`, mitZeilen(fokus(b2, 2, 1), [`R2 = ${p.R} Ω − ${p.r1} Ω`, `R2 = ${r2} Ω`], { resultat: true })],
      [`b) Durch beide fliesst ${m(`${fmt(p.i)} A`)}. Jeder Widerstand mal diesen Strom gibt seine ${f('Teilspannung')}.`, stromweg(b2)],
      [`${eq(`${f('U1')} = ${p.r1} Ω · ${fmt(p.i)} A = ${f(u1)}`)} und ${eq(`${f('U2')} = ${r2} Ω · ${fmt(p.i)} A = ${f(u2)}`)}`, mitZeilen(plan(wid(v, [`U1 = ${u1}`, `U2 = ${u2}`]), { U: 'U = ?', I }), [`U1 = ${p.r1} Ω · ${fmt(p.i)} A = ${u1}`, `U2 = ${r2} Ω · ${fmt(p.i)} A = ${u2}`])],
      [`c) Die ganze Spannung liegt am ganzen Widerstand: ${eq(`${l('U')} = R · ${m('I')} = ${p.R} Ω · ${fmt(p.i)} A = ${l(U)}`)}`, mitZeilen(ersatz(`${p.R} Ω`, { U: `U = ${U}`, I }), [`U = ${p.R} Ω · ${fmt(p.i)} A`, `U = ${U}`], { resultat: true })],
      [`Kontrolle auf dem zweiten Weg: ${eq(`U1 + U2 = ${summe([u1, u2], U)}`)}. Beide Wege geben dasselbe.`, umlauf(voll)],
    ]);
  },

  r7: (p) => {
    const i = fmt(p.i), u3 = p.r3 * p.i, u2 = p.u - p.u1 - u3, r1 = O_(p.u1 / p.i), r2 = O_(u2 / p.i), R = O_(p.u / p.i), I = `I = ${i} A`, U = `U = ${p.u} V`, U1 = `U1 = ${p.u1} V`;
    const mk = (w1: string, w2: string, a: string, c: string): Bild => plan(wid([w1, w2, `${p.r3} Ω`], [U1, a, c]), { U, I });
    const b = mk('R1 = ?', 'R2 = ?', 'U2 = ?', 'U3 = ?'), voll = mk(r1, r2, `U2 = ${V(u2)}`, `U3 = ${V(u3)}`);
    return E([
      [gegGes(`${m(I)}, ${f(U1)}, ${l(U)}, R3 = ${p.r3} Ω`, `R1, ${f('U3')}, ${f('U2')}, R und R2`), nurBis(b, 'bauteil')],
      [`Der Strom ${m(I)} gilt für jedes Bauteil. Wo kennst du noch eine zweite Grösse? Bei R1 die Spannung, bei R3 den Widerstand. Dort beginnst du.`, hebe(fokus(stromweg(b), 3, 0, 2), U1, `${p.r3} Ω`)],
      [`R1: Spannung durch Strom. ${eq(`R1 = ${f('U1')} : ${m('I')} = ${p.u1} V : ${i} A = ${r1}`)}`, mitZeilen(fokus(mk(r1, 'R2 = ?', 'U2 = ?', 'U3 = ?'), 3, 0), [`R1 = ${p.u1} V : ${i} A`, `R1 = ${r1}`], { resultat: true })],
      [`R3: Widerstand mal Strom. ${eq(`${f('U3')} = ${p.r3} Ω · ${i} A = ${f(V(u3))}`)}`, mitZeilen(fokus(mk(r1, 'R2 = ?', 'U2 = ?', `U3 = ${V(u3)}`), 3, 2), [`U3 = ${p.r3} Ω · ${i} A`, `U3 = ${V(u3)}`], { resultat: true })],
      [`Bei R2 fehlt noch alles ausser dem Strom. Hier hilft die Masche: Von ${l(`${p.u} V`)} nehmen R1 und R3 ihren Teil weg. Der Rest liegt an R2.`, hebe(umlauf(mk(r1, 'R2 = ?', 'U2 = ?', `U3 = ${V(u3)}`)), U, U1, `U3 = ${V(u3)}`)],
      [`${eq(`${f('U2')} = ${l('U')} − ${f('U1')} − ${f('U3')} = ${p.u} − ${p.u1} − ${fmt(u3)} = ${f(V(u2))}`)}`, mitZeilen(mk(r1, 'R2 = ?', `U2 = ${V(u2)}`, `U3 = ${V(u3)}`), [`U2 = ${p.u} V − ${p.u1} V − ${V(u3)}`, `U2 = ${V(u2)}`], { resultat: true })],
      [`Jetzt R2: ${eq(`R2 = ${V(u2)} : ${i} A = ${r2}`)}. Und der ganze Kreis: ${eq(`R = ${p.u} V : ${i} A = ${R}`)}`, mitZeilen(fokus(voll, 3, 1), [`R2 = ${V(u2)} : ${i} A = ${r2}`, `R = ${p.u} V : ${i} A = ${R}`])],
      [`Kontrolle: Die drei Widerstände müssen zusammen R ergeben. ${summe([r1, r2, `${p.r3} Ω`], R)}. Stimmt.`, mitZeilen(voll, [`R1 + R2 + R3 = ${R}`])],
    ]);
  },

  r8: (p) => {
    const R = p.r.reduce((a: number, b: number) => a + b, 0), I = p.u / R, It = `${d3(I)} mA`, w = p.r.map(kO), U = `U = ${p.u} V`, u = p.r.map((r: number) => r * I);
    const n = ['U1', 'U2', 'U3', 'U4'], b = plan(wid(w, n), { U, I: 'I' }), mit = (us: string[], sp: { von: number; bis: number; text: string }[] = []) => plan(wid(w, us), { U, I: `I = ${fmt(I, 2)} mA`, spannen: sp });
    const U2 = V(u[1]), U23 = V(u[1] + u[2]), U4 = V(u[3]), U123 = V(u[0] + u[1] + u[2]);
    return E([
      [gegGes(`R1 bis R4 = ${w.join(', ')}, ${l(U)}`, `a) ${m('I')} in mA, b) ${f('U2')}, c) ${f('U23')}, d) ${f('U123')}`), nurBis(b, 'bauteil')],
      [`a) Ein Weg, ein Strom. Zuerst alles zusammen: ${eq(`R = ${p.r.map((r: number) => fmt(r)).join(' + ')} = ${kO(R)}`)}`, mitZeilen(fokus(stromweg(b), 4, 0, 1, 2, 3), [`R = ${kO(R)}`], { resultat: true })],
      [`V durch kΩ gibt direkt mA: ${eq(`${m('I')} = ${p.u} V : ${kO(R)} = ${m(It)}`)}`, mitZeilen(ersatz(kO(R), { U, I: `I = ${It}` }), [`I = ${p.u} V : ${kO(R)}`, `I = ${It}`], { resultat: true })],
      [`b) Das Voltmeter liegt nur über R2: ${eq(`${f('U2')} = ${w[1]} · ${It} = ${f(U2)}`)}`, mitZeilen(fokus(mit(['U1', `${U2}`, 'U3', 'U4']), 4, 1), [`U2 = ${w[1]} · ${It} = ${U2}`], { resultat: true })],
      [`c) Der Pfeil ${f('U23')} überspannt R2 <b>und</b> R3. Zwischen den Messpunkten liegen also beide Widerstände. Du zählst sie zuerst zusammen.`, fokus(mit(n, [{ von: 1, bis: 2, text: 'U23 = ?' }]), 4, 1, 2)],
      [`${eq(`${f('U23')} = (${fmt(p.r[1])} + ${fmt(p.r[2])}) kΩ · ${It} = ${f(U23)}`)}`, mitZeilen(fokus(mit(n, [{ von: 1, bis: 2, text: `U23 = ${U23}` }]), 4, 1, 2), [`U23 = ${kO(p.r[1] + p.r[2])} · ${It} = ${U23}`], { resultat: true })],
      [`d) ${f('U123')} ist fast alles. Nur R4 fehlt. Kürzer geht es darum von oben: ganze Spannung minus U4. ${eq(`${f('U4')} = ${w[3]} · ${It} = ${U4}`)}`, fokus(mit(['U1', 'U2', 'U3', U4], [{ von: 0, bis: 2, text: 'U123 = ?' }]), 4, 3)],
      [`${eq(`${f('U123')} = ${l('U')} − ${f('U4')} = ${p.u} − ${fmt(u[3])} = ${f(U123)}`)}`, mitZeilen(mit(['U1', 'U2', 'U3', U4], [{ von: 0, bis: 2, text: `U123 = ${U123}` }]), [`U123 = ${p.u} V − ${U4} = ${U123}`], { resultat: true })],
      [`Kontrolle von d) direkt: R1 + R2 + R3 = ${kO(p.r[0] + p.r[1] + p.r[2])}. ${produkt(kO(p.r[0] + p.r[1] + p.r[2]), It, U123)}. Beide Wege passen zusammen.`, fokus(mit(['U1', 'U2', 'U3', U4], [{ von: 0, bis: 2, text: `U123 = ${U123}` }]), 4, 0, 1, 2)],
    ]);
  },

  r9: (p) => {
    const k = p.u3 / 2.25, I = (1.5 * k) / p.r2, i = `${fmt(I, 4)} A`, mA = `${fmt(I * 1000)} mA`, U = V(8.5 * k), u2 = V(1.5 * k), r1 = O_(k / I), R = O_((8.5 * k) / I), u3 = `U3 = ${p.u3} V`;
    const mk = (us: string[], o: { U?: string; I?: string; r1?: string } = {}) => plan([{ name: 'R1', wert: o.r1, u: us[0] }, { name: 'R2', wert: `${p.r2} Ω`, u: us[1] }, { name: 'R3', u: us[2] }, { name: 'R4', u: us[3] }], { U: o.U ?? 'U = ?', I: o.I ?? 'I = ?', gross: true });
    const b = mk(['U1', 'U2', u3, 'U4']);
    const T = (w: string[], hell = -1) => [1, 1.5, 2.25, 3.75].map((a, j) => ({ a, oben: fmt(a), unten: w[j], hell: j === hell }));
    const alle = [V(k), u2, `${p.u3} V`, V(3.75 * k)];
    return E([
      [gegGes(`U1 : U2 : U3 : U4 = 1 : 1,5 : 2,25 : 3,75, R2 = ${p.r2} Ω, ${f(u3)}`, `a) ${f('U1')}, b) ${l('U')}, c) ${m('I')} in mA, d) R1, e) R`), nurBis(b, 'bauteil')],
      ['Zeichne die Spannungen als Balken. Jedes Stück ist so lang wie seine Verhältniszahl. U1 ist genau <b>1 Anteil</b>.', balken(b, T(['U1', 'U2', 'U3', 'U4'], 0), 'U = 1 + 1,5 + 2,25 + 3,75 = 8,5 Anteile')],
      [`a) Von U3 kennst du die Volt und die Anteile: ${p.u3} V sind 2,25 Anteile. Teilen gibt einen Anteil: ${eq(`${f('U1')} = ${p.u3} V : 2,25 = ${f(V(k))}`)}`, mitZeilen(balken(mk([V(k), 'U2', u3, 'U4']), T([V(k), 'U2', `${p.u3} V`, 'U4'], 2), 'U = 8,5 Anteile'), [`U1 = ${p.u3} V : 2,25 = ${V(k)}`], { resultat: true })],
      [`b) Die ganze Spannung hat 8,5 Anteile: ${eq(`${l('U')} = 8,5 · ${V(k)} = ${l(U)}`)}`, mitZeilen(balken(mk([V(k), u2, u3, V(3.75 * k)], { U: `U = ${U}` }), T(alle), `U = ${U}`), [`U = 8,5 · ${V(k)} = ${U}`], { resultat: true })],
      [`c) Für den Strom brauchst du ein Bauteil mit <b>beiden</b> Grössen. Nur R2 ist bekannt. Seine Spannung: ${eq(`${f('U2')} = 1,5 · ${V(k)} = ${f(u2)}`)}`, hebe(fokus(mk([V(k), u2, u3, V(3.75 * k)], { U: `U = ${U}` }), 4, 1), `${p.r2} Ω`, u2)],
      [`${eq(`${m('I')} = ${f('U2')} : R2 = ${u2} : ${p.r2} Ω = ${i} = ${m(mA)}`)}`, mitZeilen(fokus(mk([V(k), u2, u3, V(3.75 * k)], { U: `U = ${U}`, I: `I = ${mA}` }), 4, 1), [`I = ${u2} : ${p.r2} Ω = ${i}`, `I = ${mA}`], { resultat: true })],
      [`d) Derselbe Strom fliesst durch R1: ${eq(`R1 = ${f('U1')} : ${m('I')} = ${V(k)} : ${i} = ${r1}`)}`, mitZeilen(fokus(mk([V(k), u2, u3, V(3.75 * k)], { U: `U = ${U}`, I: `I = ${mA}`, r1 }), 4, 0), [`R1 = ${V(k)} : ${i}`, `R1 = ${r1}`], { resultat: true })],
      [`e) Und durch den ganzen Kreis: ${eq(`R = ${l('U')} : ${m('I')} = ${U} : ${i} = ${R}`)}`, mitZeilen(ersatz(R, { U: `U = ${U}`, I: `I = ${mA}` }), [`R = ${U} : ${i}`, `R = ${R}`], { resultat: true })],
      [`Kontrolle: Die Widerstände stehen im gleichen Verhältnis wie die Spannungen. ${produkt(r1, '8,5', R)}. Und R2 ist 1,5-mal R1: ${produkt(r1, '1,5', `${p.r2} Ω`)}.`, balken(ersatz(R, { U: `U = ${U}`, I: `I = ${mA}` }), [1, 1.5, 2.25, 3.75].map((a, j) => ({ a, oben: `R${j + 1}`, unten: fmt(a) })), `R = ${R}`)],
    ]);
  },

  r10: (p) => {
    const n = p.f + 1, teil = p.u / n, u2 = V(p.f * teil), w = [`${p.r1} kΩ`, `${p.r1 * p.f} kΩ`], U = `U = ${p.u} V`, b = plan(wid(w, ['U1', 'U2 = ?']), { U });
    const T = (unten: string, erst: string, nr: number[] = []) => Array.from({ length: n }, (_, j) => ({ a: 1, oben: j ? 'R2' : 'R1', unten: j ? unten : erst, hell: nr.includes(j) }));
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, ${l(U)}`, `${f('U2')} im Kopf`), nurBis(b, 'bauteil')],
      [`Vergleiche die Widerstände: R2 ist ${p.f}-mal so gross wie R1. Der Strom ist in beiden gleich. Also ist auch die Spannung an R2 ${p.f}-mal so gross.`, hebe(fokus(b, 2, 0, 1), ...w)],
      [`Teile zählen: R1 ist 1 Teil, R2 sind ${p.f} Teile. Zusammen ${n} gleiche Teile. So teilst du auch ${l(`${p.u} V`)} auf.`, balken(b, T('', ''), `${p.u} V in ${n} gleichen Teilen`)],
      [`Ein Teil: ${eq(`${p.u} V : ${n} = ${V(teil)}`)}`, mitZeilen(balken(b, T(V(teil), V(teil), [0]), `${p.u} V in ${n} gleichen Teilen`), [`${p.u} V : ${n} = ${V(teil)}`])],
      [`R2 bekommt ${p.f} Teile: ${eq(`${f('U2')} = ${p.f} · ${V(teil)} = ${f(u2)}`)}`, mitZeilen(balken(plan(wid(w, ['U1', `U2 = ${u2}`]), { U }), T(V(teil), V(teil), Array.from({ length: p.f }, (_, j) => j + 1)), U), [`U2 = ${p.f} · ${V(teil)} = ${u2}`], { resultat: true })],
      [`Kontrolle: ${eq(`U1 + U2 = ${summe([V(teil), u2], `${p.u} V`)}`)}. Und am grösseren Widerstand liegt die grössere Spannung.`, plan(wid(w, [`U1 = ${V(teil)}`, `U2 = ${u2}`]), { U })],
    ]);
  },

  r19: (p) => {
    const Rg = p.R[0] + p.R[1] + p.R[2], I = p.u / Rg, It = `${d3(I)} mA`, [a, z] = p.paar as [number, number], im = p.R.slice(a, z) as number[], Rm = im.reduce((x, y) => x + y, 0), um = V((p.u * Rm) / Rg), U = `U = ${p.u} V`;
    const w = p.R.map(kO), namen = im.map((_, i) => `R${a + i + 1}`), idx = im.map((_, i) => a + i), A = PUNKTE[a], Z = PUNKTE[z];
    const px = [mitteX(0) - 42, (mitteX(0) + mitteX(1)) / 2, (mitteX(1) + mitteX(2)) / 2, mitteX(2) + 42], xm = (px[a] + px[z]) / 2;
    const b = plan(wid(w), { U, punkte: true, messen: [a, z] }), bI = plan(wid(w), { U, I: `I = ${fmt(I, 2)} mA`, punkte: true, messen: [a, z] });
    const aus = notiz(fokus(bI, 3, ...idx), xm, 152, um, '#c2185b');
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, R3 = ${w[2]}, ${l(U)}, Voltmeter an ${A} und ${Z}`, `${f('U_Messung')}`), plan(wid(w), { punkte: true })],
      [`Setze den Finger auf ${A} und fahre bis ${Z}. Dazwischen liegt ${namen.length > 1 ? `${namen.join(' und ')}. Beide` : `nur ${namen[0]}. Nur dieser`} zähl${namen.length > 1 ? 'en' : 't'} für die Messung.`, fokus(b, 3, ...idx)],
      [`Zuerst der Strom. Er fliesst durch <b>alle</b> Widerstände, auch durch die ausserhalb der Messpunkte. ${eq(`R = ${p.R.map((r: number) => fmt(r)).join(' + ')} = ${kO(Rg)}`)}`, mitZeilen(b, [`R = ${w.join(' + ')}`, `R = ${kO(Rg)}`])],
      [`${eq(`${m('I')} = ${l(`${p.u} V`)} : ${kO(Rg)} = ${m(It)}`)}. V durch kΩ gibt mA.`, mitZeilen(bI, [`I = ${p.u} V : ${kO(Rg)} = ${It}`], { resultat: true })],
      [`Zwischen ${A} und ${Z}: ${eq(`${namen.join(' + ')} = ${kO(Rm)}`)}. Mal Strom: ${eq(`${f('U_Messung')} = ${kO(Rm)} · ${It} = ${f(um)}`)}`, mitZeilen(aus, [`U = ${kO(Rm)} · ${It}`, `U = ${um}`], { resultat: true })],
      [`Kontrolle: Die übrigen ${kO(Rg - Rm)} bekommen den Rest, ${V(((Rg - Rm) * p.u) / Rg)}. Zusammen: ${summe([um, V(((Rg - Rm) * p.u) / Rg)], `${p.u} V`)}.`, balken(aus, [{ a: Rm, oben: namen.join(' + '), unten: um, hell: true }, { a: Rg - Rm, oben: 'Rest', unten: V(((Rg - Rm) * p.u) / Rg) }], U)],
    ]);
  },

  r22: (p) => {
    const n = p.k + 1, teil = p.u / n, w = [kO(p.r1), kO(p.r2)], U = `U = ${p.u} V`, u2 = V(teil * p.k), b = plan(wid(w, ['U1', 'U2 = ?']), { U });
    const T = (t: string, h = false) => Array.from({ length: n }, (_, j) => ({ a: 1, oben: j ? 'R2' : 'R1', unten: t, hell: h && j > 0 }));
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${w[1]}, ${l(U)}`, `${f('U2')} ohne Taschenrechner`), nurBis(b, 'bauteil')],
      [p.k === 1 ? 'Schau auf die Werte: Beide Widerstände sind gleich gross. Dann bekommen beide gleich viel Spannung.' : `Die genauen Werte brauchst du nicht. Wichtig ist nur: Wie oft passt R1 in R2? ${eq(`${w[1]} : ${w[0]} = ${p.k}`)}`, hebe(fokus(b, 2, 0, 1), ...w)],
      [`Verhältnis 1 : ${p.k}. Das sind ${n} gleiche Teile. Schneide den Balken von ${l(`${p.u} V`)} in ${n} Stücke: ${eq(`${p.u} V : ${n} = ${V(teil)}`)}`, mitZeilen(balken(b, T(V(teil)), `${p.u} V in ${n} Teilen`), [`1 Teil = ${p.u} V : ${n} = ${V(teil)}`])],
      [`R2 bekommt ${p.k} ${p.k === 1 ? 'Teil' : 'Teile'}: ${eq(`${f('U2')} = ${p.k} · ${V(teil)} = ${f(u2)}`)}`, mitZeilen(balken(plan(wid(w, ['U1', `U2 = ${u2}`]), { U }), T(V(teil), true), U), [`U2 = ${p.k} · ${V(teil)} = ${u2}`], { resultat: true })],
      [`Kontrolle: U1 ist der Rest: ${p.u} V − ${u2} = ${V(teil)}. ${p.k === 1 ? 'Gleich viel wie U2, weil die Widerstände gleich sind.' : `U2 ist wieder ${p.k}-mal so gross wie U1.`}`, plan(wid(w, [`U1 = ${V(teil)}`, `U2 = ${u2}`]), { U })],
    ]);
  },

  r23: (p) => {
    const g3 = (x: number) => (x === 0 ? '0' : fmt(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x))))));
    const i = (x: number) => (x < 0.1 ? `${fmt(x * 1000)} mA` : `${fmt(x)} A`), r = (x: number) => (x >= 1000 ? `${fmt(x / 1000)} kΩ` : `${fmt(x)} Ω`), R = (k: number) => p.R1[k] + p.R2[k];
    const fertig = [i(p.I[0]), r(p.R2[1]), r(p.R1[2]), `${fmt(p.U[3])} V`];
    /** Tabelle: Zeilen 0 bis n−1 sind gelöst, Zeile z ist gelb. */
    const tab = (n: number, z = -1): Bild => () => {
      const s = versuchsTabelle(['U', 'R1', 'R2', 'I'], [0, 1, 2, 3].map((k) => [k === 3 ? (n > 3 ? fertig[3] : '?') : `${fmt(p.U[k])} V`, k === 2 ? (n > 2 ? fertig[2] : '?') : r(p.R1[k]), k === 1 ? (n > 1 ? fertig[1] : '?') : r(p.R2[k]), k === 0 ? (n > 0 ? fertig[0] : '?') : i(p.I[k])]), 'Versuchsreihe Reihenschaltung');
      if (z >= 0) Array.from(s.querySelectorAll('rect')).filter((e) => e.getAttribute('height') === '42')[z].setAttribute('fill', '#fff3bf');
      return s;
    };
    const A = (k: number) => `${g3(p.I[k])} A`;
    return E([
      [gegGes('zwei Widerstände in Reihe, in jeder Zeile drei Werte', `Zeile 1: ${m('I')}, Zeile 2: R2, Zeile 3: R1, Zeile 4: ${l('U')}`), plan(wid(['', ''], ['U1', 'U2']), { U: 'U', I: 'I' })],
      ['Jede Zeile ist derselbe Schaltplan mit anderen Werten. U und I gehören zum <b>ganzen</b> Kreis. Darum läuft jede Rechnung über den Gesamtwiderstand R.', tab(0)],
      [`Zeile 1: Beide Widerstände sind da. ${eq(`R = ${fmt(p.R1[0])} + ${fmt(p.R2[0])} = ${O_(R(0))}`)}, dann ${eq(`${m('I')} = ${fmt(p.U[0])} V : ${O_(R(0))} = ${m(A(0))}`)}`, mitZeilen(tab(1, 0), [`R = ${O_(p.R1[0])} + ${O_(p.R2[0])} = ${O_(R(0))}`, `I = ${fmt(p.U[0])} V : ${O_(R(0))} = ${A(0)}`], { resultat: true })],
      [`Zeile 2: U und I sind da, also zuerst R. ${eq(`R = ${fmt(p.U[1])} V : ${A(1)} = ${O_(R(1))}`)}. R1 steckt darin, also abziehen: ${eq(`R2 = ${fmt(R(1))} − ${fmt(p.R1[1])} = ${O_(p.R2[1])}`)}`, mitZeilen(tab(2, 1), [`R = ${fmt(p.U[1])} V : ${A(1)} = ${O_(R(1))}`, `R2 = ${O_(R(1))} − ${O_(p.R1[1])} = ${O_(p.R2[1])}`], { resultat: true })],
      [`Zeile 3: Einheiten anpassen: ${eq(`${m('I')} = ${fmt(p.I[2] * 1000)} mA = ${A(2)}`)} und ${eq(`R2 = ${fmt(p.R2[2])} Ω`)}. Dann ${eq(`R = ${fmt(p.U[2])} V : ${A(2)} = ${O_(R(2))}`)}`, mitZeilen(tab(2, 2), [`I = ${fmt(p.I[2] * 1000)} mA = ${A(2)}`, `R = ${fmt(p.U[2])} V : ${A(2)} = ${O_(R(2))}`])],
      [`Diesmal fehlt R1. Du ziehst R2 ab: ${eq(`R1 = ${fmt(R(2))} Ω − ${fmt(p.R2[2])} Ω = ${O_(p.R1[2])}`)}`, mitZeilen(tab(3, 2), [`R1 = ${O_(R(2))} − ${O_(p.R2[2])} = ${O_(p.R1[2])}`], { resultat: true })],
      [`Zeile 4: Zuerst ${eq(`R = ${fmt(p.R1[3])} + ${fmt(p.R2[3])} = ${O_(R(3))}`)}. Dann mal Strom: ${eq(`${l('U')} = ${A(3)} · ${O_(R(3))} = ${l(V(p.U[3]))}`)}`, mitZeilen(tab(4, 3), [`R = ${O_(p.R1[3])} + ${O_(p.R2[3])} = ${O_(R(3))}`, `U = ${A(3)} · ${O_(R(3))} = ${V(p.U[3])}`], { resultat: true })],
      [`Kontrolle Zeile 4 mit Teilspannungen: U1 = ${V(p.I[3] * p.R1[3])}, U2 = ${V(p.I[3] * p.R2[3])}. ${summe([V(p.I[3] * p.R1[3]), V(p.I[3] * p.R2[3])], V(p.U[3]))}.`, plan(wid([O_(p.R1[3]), O_(p.R2[3])], [`U1 = ${V(p.I[3] * p.R1[3])}`, `U2 = ${V(p.I[3] * p.R2[3])}`]), { U: `U = ${V(p.U[3])}`, I: `I = ${i(p.I[3])}` })],
    ]);
  },

  r25: (p) => {
    const A = (x: number) => `${fmt(x, 3)} A`, r1 = 12 / p.i1, r2 = 12 / p.i2, I = 24 / (r1 + r2), u1 = r1 * I, u2 = r2 * I, hell = u1 > u2 ? 1 : 2, dunkel = 3 - hell;
    const mk = (w: string[], u: string[], o: { U?: string; I?: string } = {}) => plan([0, 1].map((k) => ({ name: `Lampe ${k + 1}`, typ: 'lampe' as const, wert: w[k] || undefined, u: u[k] || undefined })), { pol: true, titel: 'Schaltplan zur Aufgabe', ...o });
    const leer = mk(['', ''], ['', '']), pf = mk(['', ''], ['U1', 'U2'], { U: 'U = 24 V', I: 'I' }), W = [O_(r1), O_(r2)];
    const bI = mk(W, ['U1 = ?', 'U2 = ?'], { U: 'U = 24 V', I: `I = ${A(I)}` }), voll = mk(W, [`U1 = ${V(u1)}`, `U2 = ${V(u2)}`], { U: 'U = 24 V', I: `I = ${A(I)}` });
    return E([
      [`${gegGes(`${l('U = 24 V')}, Lampe 1: 12 V / ${A(p.i1)}, Lampe 2: 12 V / ${A(p.i2)}`, `a) R1 und R2, b) ${m('I')}, c) ${f('U1')} und ${f('U2')}, d) die Folge`)}<br>Skizze: Beginne mit der Quelle und der ersten Lampe.`, bisTeil(leer, 2, 1)],
      ['Reihe heisst: Die zweite Lampe kommt direkt hinter die erste. Dann geht die Leitung zurück zum Minuspol. Eine Verzweigung gibt es nicht.', leer],
      [`Pfeile eintragen: ein ${m('Strompfeil')}, denn der Strom ist überall gleich. Dazu ${f('U1')} und ${f('U2')} an den Lampen und ${l('U = 24 V')} über beide. Die 170 A·h brauchst du nicht.`, pf],
      [`a) Die Aufschrift gilt für 12 V. Darum rechnest du mit 12 V, nicht mit 24 V: ${eq(`R1 = 12 V : ${A(p.i1)} = ${W[0]}`)}, ${eq(`R2 = 12 V : ${A(p.i2)} = ${W[1]}`)}`, mitZeilen(mk(W, ['U1', 'U2'], { U: 'U = 24 V', I: 'I = ?' }), [`R1 = 12 V : ${A(p.i1)} = ${W[0]}`, `R2 = 12 V : ${A(p.i2)} = ${W[1]}`])],
      [`b) Jetzt liegen 24 V an beiden zusammen: ${eq(`${m('I')} = 24 V : (${fmt(r1)} + ${fmt(r2)}) Ω = 24 V : ${O_(r1 + r2)} = ${m(A(I))}`)}`, mitZeilen(stromweg(bI), [`R1 + R2 = ${O_(r1 + r2)}`, `I = 24 V : ${O_(r1 + r2)} = ${A(I)}`], { resultat: true })],
      [`c) ${eq(`${f('U1')} = ${W[0]} · ${A(I)} = ${f(V(u1))}`)}, ${eq(`${f('U2')} = ${W[1]} · ${A(I)} = ${f(V(u2))}`)}`, mitZeilen(voll, [`U1 = ${W[0]} · ${A(I)} = ${V(u1)}`, `U2 = ${W[1]} · ${A(I)} = ${V(u2)}`])],
      [`d) Vergleiche mit 12 V. Lampe ${hell} bekommt ${V(Math.max(u1, u2))}: zu hell, sie brennt bald durch. Lampe ${dunkel} bekommt nur ${V(Math.min(u1, u2))}: zu dunkel.`, fokus(voll, 2, hell - 1)],
      [`Kontrolle: ${eq(summe([V(u1), V(u2)], '24 V'))}. Jans Rechnung stimmt nur für zwei gleiche Lampen. Dann bekäme jede 12 V.`, balken(voll, [{ a: u1, oben: 'Lampe 1', unten: V(u1), hell: hell === 1 }, { a: u2, oben: 'Lampe 2', unten: V(u2), hell: hell === 2 }], 'U = 24 V')],
    ]);
  },

  r26: (p) => {
    const [u1, u2, u3] = p.u as number[], U = u1 + u2 + u3, a = u1 + u2, c = u2 + u3, I = `I = ${p.i} mA`, Us = `U = ${V(U)}`;
    const s1 = { von: 0, bis: 1, text: `U12 = ${V(a)}` }, s2 = { von: 1, bis: 2, text: `U23 = ${V(c)}` };
    const mk = (us: string[], sp = [s1, s2], w: string[] = ['', '', '']) => plan(wid(w, us), { U: Us, I, pol: true, spannen: sp, titel: 'Schaltplan zur Aufgabe' });
    const leer = plan(wid(['', '', '']), { pol: true }), F = [`U1 = ${V(u1)}`, `U2 = ${V(u2)}`, `U3 = ${V(u3)}`], k = (x: number) => `${fmt(x / p.i, 3)} kΩ`, r = [u1, u2, u3].map((x) => O_((1000 * x) / p.i));
    return E([
      [`${gegGes(`${l(Us)}, ${m(I)}, ${f(s1.text)}, ${f(s2.text)}`, `a) ${f('U2')}, b) ${f('U1')}, c) ${f('U3')}, d) R2, e) R`)}<br>Skizze: Quelle, dann R1, R2 und R3 hintereinander.`, leer],
      [`Trage den ersten Messpfeil ein: ${f('U12')} beginnt vor R1 und endet nach R2.`, fokus(mk(['U1', 'U2', 'U3'], [s1]), 3, 0, 1)],
      [`Jetzt ${f('U23')}: vor R2 bis nach R3. Schau, wo sich beide Pfeile überdecken: bei R2. <b>U2 steckt also in beiden Messungen.</b>`, fokus(mk(['U1', 'U2', 'U3']), 3, 1)],
      [`a) U12 und U23 zusammen sind darum zu viel. Ziehst du ${l('U')} einmal ab, bleibt das doppelte Stück übrig: ${eq(`${f('U2')} = ${fmt(a)} + ${fmt(c)} − ${fmt(U)} = ${f(V(u2))}`)}`, mitZeilen(fokus(mk(['U1', F[1], 'U3']), 3, 1), [`U2 = ${V(a)} + ${V(c)} − ${V(U)}`, `U2 = ${V(u2)}`], { resultat: true })],
      [`b) Vom Pfeil U12 nimmst du U2 weg. Übrig bleibt R1: ${eq(`${f('U1')} = ${V(a)} − ${V(u2)} = ${f(V(u1))}`)}`, mitZeilen(fokus(mk([F[0], F[1], 'U3']), 3, 0), [`U1 = ${V(a)} − ${V(u2)} = ${V(u1)}`], { resultat: true })],
      [`c) Genau gleich beim Pfeil U23: ${eq(`${f('U3')} = ${V(c)} − ${V(u2)} = ${f(V(u3))}`)}`, mitZeilen(fokus(mk(F), 3, 2), [`U3 = ${V(c)} − ${V(u2)} = ${V(u3)}`], { resultat: true })],
      [`d) An R2 liegt nur U2: ${eq(`R2 = ${V(u2)} : ${p.i} mA = ${k(u2)} = ${r[1]}`)}. V durch mA gibt kΩ, mal 1000 gibt Ω.`, mitZeilen(fokus(mk(F, [s1, s2], ['', r[1], '']), 3, 1), [`R2 = ${V(u2)} : ${p.i} mA = ${k(u2)}`, `R2 = ${r[1]}`], { resultat: true })],
      [`e) Der ganze Kreis: ${eq(`R = ${V(U)} : ${p.i} mA = ${k(U)} = ${O_((1000 * U) / p.i)}`)}`, mitZeilen(ersatz(O_((1000 * U) / p.i), { U: Us, I }), [`R = ${V(U)} : ${p.i} mA = ${k(U)}`, `R = ${O_((1000 * U) / p.i)}`], { resultat: true })],
      [`Kontrolle: ${eq(`U1 + U2 + U3 = ${summe([V(u1), V(u2), V(u3)], V(U))}`)}. Das ist die gegebene Gesamtspannung.`, umlauf(mk(F, [s1, s2], r), 182, 206)],
    ]);
  },
};
/** Bauteilmitte bei drei Widerständen. */
function mitteX(i: number) { return 205 + (i + 0.5) * 125; }
