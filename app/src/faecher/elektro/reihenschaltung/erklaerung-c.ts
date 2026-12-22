// Bild-Erklärung Reihenschaltung, Teil 3: Probetest (ptr1–ptr10).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bezugReihe, type Pfeile } from '../parallelschaltung/bilder-abe';
import { balken, ersatz, fokus, O_, plan, produkt, strommesser, stromweg, summe, umlauf, unterbruch, V, wid } from './erklaerung-bild';
import { KLAUSUR } from './klausur';

/** Beispiel mit Zahlen: 10 Ω, 20 Ω, 30 Ω an 60 V. Damit prüfst du jede Aussage. */
const W3 = ['10 Ω', '20 Ω', '30 Ω'], U3 = ['10 V', '20 V', '30 V'];
const bsp: Bild = plan(wid(W3, U3), { U: 'U = 60 V', I: 'I = 1 A' });
const T3 = [{ a: 1, oben: 'R1', unten: '10 V' }, { a: 2, oben: 'R2', unten: '20 V' }, { a: 3, oben: 'R3', unten: '30 V' }];
/** Beweis im Beispiel zu jeder Aussage (gleiche Reihenfolge wie EIGENSCHAFTEN in klausur.ts). */
const BEWEIS: [string, Bild][] = [
  ['Verfolge die grünen Pfeile: Es gibt nur einen Weg. Durch 10 Ω, 20 Ω und 30 Ω fliesst überall 1 A.', stromweg(bsp)],
  ['Zähle die Teilspannungen: 10 V + 20 V + 30 V = 60 V. Das ist genau U.', balken(bsp, T3, 'U = 60 V')],
  ['Im Beispiel ist R = 60 Ω. Der grösste einzelne hat nur 30 Ω. Beim Addieren wird R immer grösser.', mitZeilen(ersatz('60 Ω', { U: 'U = 60 V', I: 'I = 1 A' }), ['R = 10 Ω + 20 Ω + 30 Ω = 60 Ω'])],
  ['Der Strom ist überall 1 A. Also entscheidet der Widerstand: 30 Ω bekommt 30 V, am meisten von allen.', fokus(bsp, 3, 2)],
  ['Unterbrich R2 in Gedanken. Der einzige Weg ist offen. Damit steht der Strom überall still.', unterbruch(plan(wid(['', '', '']), { U: 'U = 60 V', I: 'I = 0' }), 3, 1)],
  ['Schau auf die Pfeile: 10 V, 20 V und 30 V. Das sind drei verschiedene Spannungen. Überall gleich ist hier der Strom.', hebe(bsp, ...U3)],
  ['Nach der Aussage müssten es 3 A sein. Der Strom teilt sich aber nie auf. Es ist immer dasselbe 1 A.', stromweg(bsp)],
  ['R = 60 Ω ist grösser als jeder einzelne. Kleiner als der kleinste wird R nur bei der Parallelschaltung.', mitZeilen(ersatz('60 Ω', { U: 'U = 60 V', I: 'I = 1 A' }), ['60 Ω > 30 Ω > 20 Ω > 10 Ω'])],
  ['Durch 10 Ω fliesst 1 A, durch 30 Ω auch. Der Strom kann sich seinen Weg nicht aussuchen.', fokus(stromweg(bsp), 3, 0)],
  ['Vergleiche den Pfeil vor R1 mit dem Pfeil nach R3: beide 1 A. Kleiner wird nach jedem Widerstand nur die übrige Spannung.', stromweg(bsp)],
];

export const TEIL_C: SchrittMap = {
  ptr1: (p) => {
    const o = p.oben as boolean, re = o ? 'rechts' : 'links', un = o ? 'unten' : 'oben';
    const b = (ok: string[]): Bild => () => bezugReihe(o, Object.fromEntries(['I', 'U', 'U1', 'U2'].map((k) => [k, ok.includes(k) ? 'ok' : '?'])) as Pfeile);
    return E([
      [gegGes(`Quelle mit langem Strich ${o ? 'oben' : 'unten'}, zwei Widerstände in Reihe`, `die Richtung von ${m('I')}, ${l('U')}, ${l('U1')} und ${l('U2')}`), b([])],
      [`Beginne immer bei der Quelle. Der <b>lange</b> Strich ist der Pluspol. Er liegt hier ${o ? 'oben' : 'unten'}.`, hebe(b([]), '+')],
      [`a) Ausserhalb der Quelle fliesst der Strom von Plus nach Minus. Er ${o ? 'geht oben aus der Quelle heraus' : 'geht unten heraus und kommt oben zur Quelle zurück'}. In der oberen Leitung zeigt ${m('I')} also nach <b>${re}</b>.`, b(['I'])],
      [`b) Auch der Spannungspfeil zeigt von Plus nach Minus. Er steht neben der Quelle. ${l('U')} zeigt darum nach <b>${un}</b>.`, b(['I', 'U'])],
      [`c) An einem Widerstand zeigt die Spannung in Stromrichtung. Dort, wo der Strom hineinfliesst, ist Plus. ${l('U1')} zeigt nach <b>${re}</b>.`, b(['I', 'U', 'U1'])],
      [`d) Durch R2 fliesst derselbe Strom in derselben Richtung. ${l('U2')} zeigt also gleich: nach <b>${re}</b>.`, b(['I', 'U', 'U1', 'U2'])],
      [`Kontrolle: Lege den Finger auf Plus und gehe aussen herum nach Minus. ${m('I')}, ${l('U1')} und ${l('U2')} zeigen alle in deine Laufrichtung.`, hebe(b(['I', 'U', 'U1', 'U2']), '+', '−')],
    ]);
  },

  ptr2: () => {
    const b = plan(wid(['', ''], ['U1', 'U2']), { U: 'U', I: 'I' });
    return E([
      [gegGes(`R1 und R2 in Reihe an ${l('U')}`, 'Formel für a) R, b) I, c) U1 : U2'), nurBis(b, 'bauteil')],
      ['Alle drei Formeln kommen aus einem Satz: In Reihe gibt es nur einen Weg, also ist der Strom überall gleich.', stromweg(b)],
      [`a) Der Strom wird zuerst von R1 und dann noch von R2 gebremst. Beides zählt zusammen: ${eq('R = R1 + R2')}. Produkt durch Summe gehört zur Parallelschaltung.`, mitZeilen(fokus(b, 2, 0, 1), ['R = R1 + R2'], { resultat: true })],
      [`b) Die ganze Spannung liegt am ganzen Widerstand. Also ${eq(`${m('I')} = ${l('U')} : (R1 + R2)`)}. Nicht U : R1, denn an R1 allein liegt nur U1.`, mitZeilen(ersatz('R1 + R2', { U: 'U', I: 'I' }), ['I = U : (R1 + R2)'], { resultat: true })],
      [`c) Schreibe beide Spannungen auf: U1 = R1 · I und U2 = R2 · I. Teile sie. Das gleiche I fällt weg: ${eq(`${f('U1')} : ${f('U2')} = R1 : R2`)}`, mitZeilen(b, ['U1 : U2 = (R1 · I) : (R2 · I)', 'U1 : U2 = R1 : R2'], { resultat: true })],
      ['Kontrolle mit Zahlen: 10 Ω und 20 Ω an 30 V. R = 30 Ω, I = 1 A, U1 = 10 V, U2 = 20 V. Dann ist 10 V : 20 V = 10 Ω : 20 Ω. Passt.', plan(wid(['10 Ω', '20 Ω'], ['10 V', '20 V']), { U: 'U = 30 V', I: 'I = 1 A' })],
    ]);
  },

  ptr3: (p) => {
    const b = plan(wid(['', '']), { U: 'U', I: 'I', punkte: true }), k = p.k as number, v = k === 1 ? 'A und B' : 'B und C', mv = plan(wid(['', '']), { U: 'U', I: 'I', punkte: true, messen: k === 1 ? [0, 1] : [1, 2] });
    return E([
      [gegGes('Messpunkte A, B, C', `Anschluss für a) den Strom ${m('I')}, b) die Spannung ${f(`U${k}`)}`), b],
      ['a) Ein Strommesser zählt, was <b>durch ihn</b> fliesst. Er muss also im Stromweg liegen. Dafür trennst du die Leitung auf und setzt ihn in die Lücke.', strommesser(b)],
      ['Wo, ist egal. Der Strom ist überall gleich. Nie parallel anschliessen: Der Strommesser hat fast keinen Widerstand. Das wäre ein Kurzschluss.', stromweg(plan(wid(['', '']), { U: 'U', I: 'I', punkte: true }))],
      [`b) Ein Spannungsmesser vergleicht zwei Punkte. Du suchst die Punkte direkt vor und nach R${k}. Das sind <b>${v}</b>.`, hebe(fokus(b, 2, k - 1), v[0], v[v.length - 1])],
      [`Dort schliesst du ihn parallel zu R${k} an, ohne die Leitung aufzutrennen. Zwischen A und C würdest du R1 und R2 zusammen messen, also U.`, strommesser(fokus(mv, 2, k - 1))],
    ]);
  },

  ptr4: (p) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const asks = KLAUSUR.find((t) => t.id === 'ptr4')!.asks(p) as any[];
    return E([
      [gegGes('drei verschiedene Widerstände in Reihe', 'vier Aussagen: richtig oder falsch?'), plan(wid(['', '', '']), { U: 'U', I: 'I' })],
      [`Trick für die Prüfung: Nimm einfache Zahlen und prüfe daran jede Aussage. 10 Ω, 20 Ω und 30 Ω an 60 V. Dann ist R = 60 Ω und ${m('I = 1 A')}.`, bsp],
      ...p.idx.map((i: number, n: number): [string, Bild] => [`${asks[n].k}<br>${BEWEIS[i][0]} Also <b>${asks[n].a === 0 ? 'richtig' : 'falsch'}</b>.`, mitZeilen(BEWEIS[i][1], [`${'abcd'[n]}) ${asks[n].a === 0 ? 'richtig' : 'falsch'}`], { resultat: true })]),
    ]);
  },

  ptr5: (p) => {
    const g = p.mehr as boolean, zu = 'nimmt zu', ab = 'nimmt ab', neu = g ? 100 : 40, alt = g ? 40 : 100;
    const mk = (I: string, u1: string, u2: string) => plan([{ name: 'R1', wert: 'fest', u: u1 }, { name: 'R2', wert: g ? 'wird grösser' : 'wird kleiner', u: u2 }], { U: 'U = fest', I });
    const z = (r2: number): Bild => { const I = 12 / (20 + r2); return plan(wid(['20 Ω', `${r2} Ω`], [`${fmt(20 * I)} V`, `${fmt(r2 * I)} V`]), { U: 'U = 12 V', I: `I = ${fmt(I)} A` }); };
    return E([
      [gegGes(`${l('U')} fest, R1 fest, R2 wird ${g ? 'grösser' : 'kleiner'}`, `Verhalten von a) ${m('I')}, b) ${f('U1')}, c) ${f('U2')}`), nurBis(mk('I', 'U1', 'U2'), 'bauteil')],
      [`Gehe der Reihe nach: zuerst R, dann I, dann U1, zuletzt U2. R2 wird ${g ? 'grösser' : 'kleiner'}, also wird auch ${eq('R = R1 + R2')} ${g ? 'grösser' : 'kleiner'}.`, mitZeilen(fokus(mk('I = ?', 'U1 = ?', 'U2 = ?'), 2, 1), [`R wird ${g ? 'grösser' : 'kleiner'}`])],
      [`a) U ist fest. ${g ? 'Mehr' : 'Weniger'} Widerstand bei gleicher Spannung: ${eq(`${m('I')} = ${l('U')} : R`)} <b>${g ? ab : zu}</b>.`, mitZeilen(mk('I = ?', 'U1 = ?', 'U2 = ?'), [`I = U : R ${g ? ab : zu}`], { resultat: true })],
      [`b) An R1 hat sich nichts geändert, nur der Strom. ${eq(`${f('U1')} = R1 · ${m('I')}`)} <b>${g ? ab : zu}</b>, genau wie I.`, mitZeilen(fokus(mk(`I ${g ? ab : zu}`, 'U1 = ?', 'U2 = ?'), 2, 0), [`U1 = R1 · I ${g ? ab : zu}`], { resultat: true })],
      [`c) Rechne U2 nicht mit R2 · I, denn dort ändern sich beide. Nimm die Masche: ${eq(`${f('U2')} = ${l('U')} − ${f('U1')}`)}. U1 ${g ? ab : zu}, also U2 <b>${g ? zu : ab}</b>.`, mitZeilen(umlauf(fokus(mk(`I ${g ? ab : zu}`, `U1 ${g ? ab : zu}`, 'U2 = ?'), 2, 1)), [`U2 = U − U1 ${g ? zu : ab}`], { resultat: true })],
      [`Kontrolle mit Zahlen, zuerst vorher: 12 V, R1 = 20 Ω, R2 = ${alt} Ω. ${m(`I = ${fmt(12 / (20 + alt))} A`)}, U1 = ${fmt(240 / (20 + alt))} V, U2 = ${fmt((12 * alt) / (20 + alt))} V.`, z(alt)],
      [`Nachher mit R2 = ${neu} Ω: ${m(`I = ${fmt(12 / (20 + neu))} A`)}, U1 = ${fmt(240 / (20 + neu))} V, U2 = ${fmt((12 * neu) / (20 + neu))} V. I und U1 sind ${g ? 'kleiner, U2 ist grösser' : 'grösser, U2 ist kleiner'}. Stimmt.`, z(neu)],
    ]);
  },

  ptr6: () => {
    const b = plan(wid(['', '', ''], ['U1', 'U2', 'U3']), { U: 'U', titel: 'Masche' });
    return E([
      [gegGes(`${l('U')} an der Quelle, ${f('U1')}, ${f('U2')}, ${f('U3')} an den Widerständen`, 'a) die Maschenregel, b) die Formel zum Bild'), nurBis(b, 'bauteil')],
      ['Eine <b>Masche</b> ist ein geschlossener Weg. Starte an einer Ecke, gehe rundherum und komme wieder am Start an.', umlauf(b)],
      ['a) Vergleiche mit einer Rundwanderung: hinauf und hinunter heben sich auf. Genauso ist in jeder Masche die <b>Summe aller Spannungen gleich 0 V</b>. Von Strömen ist hier keine Rede, die gehören zum Knoten.', mitZeilen(umlauf(b), ['Σ U = 0'], { resultat: true })],
      [`b) Gehe mit: ${f('U1')}, ${f('U2')} und ${f('U3')} liegen in Laufrichtung. ${l('U')} begegnet dir an der Quelle in der Gegenrichtung. Also ${eq('U1 + U2 + U3 − U = 0')}`, mitZeilen(hebe(umlauf(b), 'U1', 'U2', 'U3', 'U'), ['U1 + U2 + U3 − U = 0'])],
      [`U auf die andere Seite bringen: ${eq(`${l('U')} = ${f('U1')} + ${f('U2')} + ${f('U3')}`)}. Was die Quelle liefert, teilen sich die Widerstände.`, mitZeilen(balken(b, [{ a: 1, oben: 'U1' }, { a: 1.4, oben: 'U2' }, { a: 1.8, oben: 'U3' }], 'U'), ['U = U1 + U2 + U3'], { resultat: true })],
    ]);
  },

  ptr7: (p) => {
    const us = [p.u1, p.u2, p.u3], U = V(p.u1 + p.u2 + p.u3), g = us.indexOf(Math.max(...us)), i = `${fmt(p.i / 1000, 3)} A`, r2 = O_((p.u2 / p.i) * 1000);
    const mk = (u2: string, w = '') => plan(wid(['', w, ''], [`U1 = ${V(p.u1)}`, u2, `U3 = ${V(p.u3)}`]), { U: `U = ${U}`, I: `I = ${p.i} mA` });
    const b = mk('U2 = ?'), b2 = mk(`U2 = ${V(p.u2)}`), voll = mk(`U2 = ${V(p.u2)}`, r2), T = us.map((a, k) => ({ a, oben: `R${k + 1}`, unten: V(a), hell: k === g }));
    return E([
      [gegGes(`${l(`U = ${U}`)}, ${f(`U1 = ${V(p.u1)}`)}, ${f(`U3 = ${V(p.u3)}`)}, ${m(`I = ${p.i} mA`)}`, `a) ${f('U2')}, b) der grösste Widerstand, c) R2`), nurBis(b, 'bauteil')],
      ['a) Gehe einmal um die Masche. Von der Gesamtspannung sind zwei Teile gemessen. Der dritte ist der Rest.', hebe(umlauf(b), `U = ${U}`, `U1 = ${V(p.u1)}`, `U3 = ${V(p.u3)}`)],
      [`${eq(`${f('U2')} = ${U} − ${V(p.u1)} − ${V(p.u3)} = ${f(V(p.u2))}`)}`, mitZeilen(b2, [`U2 = ${U} − ${V(p.u1)} − ${V(p.u3)}`, `U2 = ${V(p.u2)}`], { resultat: true })],
      [`b) Ohne Rechnung: Der Strom ist in allen gleich. Wer mehr Spannung hat, hat auch mehr Widerstand. Am längsten ist das Stück von <b>R${g + 1}</b> mit ${V(us[g])}.`, balken(b2, T, `U = ${U}`)],
      [`c) Jetzt nur R2. Strom in A: ${eq(`${p.i} mA : 1000 = ${m(i)}`)}. Dann ${eq(`R2 = ${V(p.u2)} : ${i} = ${r2}`)}`, mitZeilen(fokus(voll, 3, 1), [`R2 = ${V(p.u2)} : ${i}`, `R2 = ${r2}`], { resultat: true })],
      [`Kontrolle: ${summe(us.map(V), U)}. Und ${produkt(r2, i, V(p.u2))}. Beides passt.`, umlauf(voll)],
    ]);
  },

  ptr8: (p) => {
    const uv = p.u - p.un, i = `${fmt(p.i / 1000, 3)} A`, rv = O_((uv / p.i) * 1000), rs = O_((p.un / p.i) * 1000), U = `U = ${p.u} V`, I = `I = ${p.i} mA`;
    const mk = (w: string, u: string, ws?: string) => plan([{ name: 'Rv', wert: w, u }, { name: 'Spule', typ: 'spule', wert: ws, u: `${p.un} V` }], { U, I });
    const T = [{ a: uv, oben: 'Rv', unten: V(uv), hell: true }, { a: p.un, oben: 'Spule', unten: `${p.un} V` }];
    return E([
      [gegGes(`Spule ${f(`${p.un} V`)} / ${m(`${p.i} mA`)}, ${l(U)}`, `a) ${f('U_v')}, b) Rv, c) R_Spule`), nurBis(mk('Rv = ?', 'U_v = ?'), 'bauteil')],
      [`Die Spule darf nur ${f(`${p.un} V`)} bekommen. ${l(`${p.u} V`)} sind da. Was zu viel ist, muss Rv übernehmen.`, hebe(fokus(mk('Rv = ?', 'U_v = ?'), 2, 1), `${p.un} V`, U)],
      [`a) ${eq(`${f('U_v')} = ${p.u} V − ${p.un} V = ${f(V(uv))}`)}`, mitZeilen(balken(mk('Rv = ?', `U_v = ${V(uv)}`), T, U), [`U_v = ${p.u} V − ${p.un} V = ${V(uv)}`], { resultat: true })],
      [`Der Strom ${m(`${p.i} mA`)} fliesst durch beide. Für Ω brauchst du ihn in A: ${eq(`${p.i} mA : 1000 = ${m(i)}`)}`, mitZeilen(stromweg(mk('Rv = ?', `U_v = ${V(uv)}`)), [`I = ${p.i} mA : 1000 = ${i}`])],
      [`b) Spannung an Rv durch Strom: ${eq(`Rv = ${V(uv)} : ${i} = ${rv}`)}`, mitZeilen(fokus(mk(rv, `U_v = ${V(uv)}`), 2, 0), [`Rv = ${V(uv)} : ${i} = ${rv}`], { resultat: true })],
      [`c) Bei der Spule genau gleich, aber mit <b>ihrer</b> Spannung: ${eq(`R_Spule = ${p.un} V : ${i} = ${rs}`)}`, mitZeilen(fokus(mk(rv, `U_v = ${V(uv)}`, rs), 2, 1), [`R_Spule = ${p.un} V : ${i} = ${rs}`], { resultat: true })],
      [`Kontrolle über den ganzen Kreis: ${p.u} V : ${i} = ${O_((p.u / p.i) * 1000)}. Und ${summe([rv, rs], O_((p.u / p.i) * 1000))}. Passt.`, mitZeilen(ersatz(O_((p.u / p.i) * 1000), { U, I }), [`R = ${summe([rv, rs], O_((p.u / p.i) * 1000))}`])],
    ]);
  },

  ptr9: (p) => {
    const R2 = p.r2 * 1000, R = p.r1 + R2, I = p.u / R, i = `${fmt(I, 5)} A`, mA = `${fmt(I * 1000)} mA`, u1 = V(p.r1 * I), u2 = V(R2 * I), U = `U = ${p.u} V`, w = [`${p.r1} Ω`, O_(R2)];
    const b = plan(wid([w[0], `${fmt(p.r2)} kΩ`], ['U1 = ?', 'U2 = ?']), { U, I: 'I = ?' }), b2 = tausche(b, [`${fmt(p.r2)} kΩ`, w[1]]);
    const mk = (a: string, c: string) => plan(wid(w, [a, c]), { U, I: `I = ${mA}` });
    return E([
      [gegGes(`R1 = ${w[0]}, R2 = ${fmt(p.r2)} kΩ, ${l(U)}`, `a) R in Ω, b) ${m('I')} in mA, c) ${f('U1')} und ${f('U2')}`), nurBis(b, 'bauteil')],
      ['Achtung, zwei verschiedene Einheiten: Ω und kΩ. So darfst du sie nicht addieren.', hebe(b, w[0], `${fmt(p.r2)} kΩ`)],
      [`Umrechnen: ${eq(`R2 = ${fmt(p.r2)} kΩ · 1000 = ${w[1]}`)}. Jetzt passt es zusammen.`, mitZeilen(hebe(b2, w[1]), [`R2 = ${fmt(p.r2)} · 1000 Ω = ${w[1]}`])],
      [`a) ${eq(`R = ${w[0]} + ${w[1]} = ${O_(R)}`)}`, mitZeilen(ersatz(O_(R), { U, I: 'I = ?' }), [`R = ${w[0]} + ${w[1]}`, `R = ${O_(R)}`], { resultat: true })],
      [`b) Die ganze Spannung am ganzen Widerstand: ${eq(`${m('I')} = ${p.u} V : ${O_(R)} = ${i} = ${m(mA)}`)}`, mitZeilen(ersatz(O_(R), { U, I: `I = ${mA}` }), [`I = ${p.u} V : ${O_(R)} = ${i}`, `I = ${mA}`], { resultat: true })],
      [`c) Derselbe Strom durch beide. Rechne mit A: ${eq(`${f('U1')} = ${w[0]} · ${i} = ${f(u1)}`)}`, mitZeilen(fokus(mk(`U1 = ${u1}`, 'U2 = ?'), 2, 0), [`U1 = ${w[0]} · ${i} = ${u1}`], { resultat: true })],
      [`${eq(`${f('U2')} = ${w[1]} · ${i} = ${f(u2)}`)}`, mitZeilen(fokus(mk(`U1 = ${u1}`, `U2 = ${u2}`), 2, 1), [`U2 = ${w[1]} · ${i} = ${u2}`], { resultat: true })],
      [`Kontrolle: ${summe([u1, u2], `${p.u} V`)}. Und R2 ist grösser, also muss U2 grösser sein. Beides stimmt.`, balken(mk(`U1 = ${u1}`, `U2 = ${u2}`), [{ a: p.r1, oben: 'U1', unten: u1 }, { a: R2, oben: 'U2', unten: u2 }], U)],
    ]);
  },

  ptr10: (p) => {
    const R = p.u / p.i, r2 = R - p.r1, i = `${fmt(p.i)} A`, u2 = V(r2 * p.i), U = `U = ${p.u} V`, Ia = `${fmt(p.u / p.r1)} A`;
    const vor = plan([{ name: 'R1', wert: `${p.r1} Ω` }], { U, I: `I = ${Ia}`, titel: 'Vorher' }), mk = (w: string, u: string, u1?: string) => plan(wid([`${p.r1} Ω`, w], [u1 ?? '', u]), { U, I: `I = ${i}` });
    return E([
      [gegGes(`R1 = ${p.r1} Ω, ${l(U)}, neuer Strom ${m(i)}`, `a) R2, b) ${f('U2')}`), nurBis(vor, 'bauteil')],
      [`Vorher ist R1 allein. Es fliessen ${m(Ia)}. Das ist zu viel. Mehr Widerstand macht den Strom kleiner.`, vor],
      [`Nachher kommt R2 in Reihe dazu. Jetzt sollen ${m(i)} fliessen, und zwar durch <b>beide</b>.`, stromweg(fokus(mk('R2 = ?', 'U2 = ?'), 2, 1))],
      [`Welchen Widerstand braucht der ganze Kreis für diesen Strom? ${eq(`R = ${p.u} V : ${i} = ${O_(R)}`)}`, mitZeilen(ersatz(O_(R), { U, I: `I = ${i}` }), [`R = ${p.u} V : ${i} = ${O_(R)}`])],
      [`a) R1 ist schon ein Teil davon. Den Rest muss R2 bringen: ${eq(`R2 = ${O_(R)} − ${p.r1} Ω = ${O_(r2)}`)}`, mitZeilen(fokus(mk(O_(r2), 'U2 = ?'), 2, 1), [`R2 = ${O_(R)} − ${p.r1} Ω`, `R2 = ${O_(r2)}`], { resultat: true })],
      [`b) ${eq(`${f('U2')} = R2 · ${m('I')} = ${O_(r2)} · ${i} = ${f(u2)}`)}`, mitZeilen(fokus(mk(O_(r2), `U2 = ${u2}`), 2, 1), [`U2 = ${O_(r2)} · ${i} = ${u2}`], { resultat: true })],
      [`Kontrolle: ${eq(`${f('U1')} = ${produkt(`${p.r1} Ω`, i, V(p.r1 * p.i))}`)}. Zusammen: ${summe([V(p.r1 * p.i), u2], `${p.u} V`)}.`, umlauf(mk(O_(r2), `U2 = ${u2}`, `U1 = ${V(p.r1 * p.i)}`))],
    ]);
  },
};
