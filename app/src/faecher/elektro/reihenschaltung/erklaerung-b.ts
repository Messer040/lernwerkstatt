// Bild-Erklärung Reihenschaltung, Teil 2: Vorwiderstand, gleiche Bauteile, Brücken, Schalter, Fehlersuche (r11–r18, r20, r21, r24, r27, r28).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { selbsthaltung } from '../relais/bilder';
import { e12ueber, e12unter } from '../relais/aufgaben';
import { vorwid } from './abwechslung';
import { PUNKTE } from './bilder';
import { balken, bisTeil, drahtbruecke, ersatz, fokus, notiz, O_, plan, produkt, quotient, schalterZu, stromweg, summe, umlauf, unterbruch, V, wid, zellen } from './erklaerung-bild';

const d3 = (x: number) => fmt(x, 3);
type P = Parameters<typeof plan>[1];

export const TEIL_B: SchrittMap = {
  r11: (p) => {
    const uv = p.u - p.ul, rv = O_(uv / p.il), I = `${fmt(p.il)} A`, UL = `${fmt(p.ul)} V`;
    const mk = (w: string, u: string) => plan([{ name: 'Rv', wert: w, u }, { name: 'Lampe', typ: 'lampe', wert: `${UL} / ${I}`, u: UL }], { U: `U = ${p.u} V`, I: `I = ${I}` });
    const b = mk('Rv = ?', 'U_v = ?');
    const T = (t: string) => [{ a: uv, oben: 'Rv', unten: t, hell: true }, { a: p.ul, oben: 'Lampe', unten: UL }];
    return E([
      [gegGes(`Lampe ${f(UL)} / ${m(I)}, ${l(`U = ${p.u} V`)}`, `a) ${f('U_v')}, b) Rv`), nurBis(b, 'bauteil')],
      [`Direkt an ${l(`${p.u} V`)} brennt die Lampe durch. Sie verträgt nur ${f(UL)}. Darum kommt ein Widerstand davor. Er übernimmt den Rest.`, balken(b, T('Rest = ?'), `U = ${p.u} V`)],
      [`a) Der Rest: ${eq(`${f('U_v')} = ${p.u} V − ${UL} = ${f(V(uv))}`)}`, mitZeilen(balken(mk('Rv = ?', `U_v = ${V(uv)}`), T(V(uv)), `U = ${p.u} V`), [`U_v = ${p.u} V − ${UL} = ${V(uv)}`], { resultat: true })],
      [`Welcher Strom fliesst durch Rv? In Reihe derselbe wie durch die Lampe. Die Lampe soll normal leuchten, also ihr Nennstrom ${m(I)}.`, hebe(fokus(stromweg(mk('Rv = ?', `U_v = ${V(uv)}`)), 2, 0), `I = ${I}`, `U_v = ${V(uv)}`)],
      [`b) ${eq(`Rv = ${f('U_v')} : ${m('I')} = ${V(uv)} : ${I} = ${rv}`)}. Nimm die Spannung <b>an Rv</b>, nicht die ganze Spannung U.`, mitZeilen(fokus(mk(rv, `U_v = ${V(uv)}`), 2, 0), [`Rv = ${V(uv)} : ${I}`, `Rv = ${rv}`], { resultat: true })],
      [`Kontrolle: Die Lampe hat ${quotient(UL, I, O_(p.ul / p.il))}. Zusammen mit Rv sind das ${O_(p.u / p.il)}. ${quotient(`${p.u} V`, O_(p.u / p.il), I)}. Der Strom passt.`, mitZeilen(ersatz(O_(p.u / p.il), { U: `U = ${p.u} V`, I: `I = ${I}` }), [`I = ${quotient(`${p.u} V`, O_(p.u / p.il), I)}`])],
    ]);
  },

  r12: (p) => {
    const I = p.ul / p.rl, mA = `${fmt(I * 1000)} mA`, i = `${fmt(I, 5)} A`, uv = p.u - p.ul, rv = O_(uv / I);
    const mk = (w: string, u: string, o: P = {}) => plan([{ name: 'Rv', wert: w, u }, { name: 'Kolben', typ: 'spule', wert: `${p.rl} Ω`, u: `U_K = ${p.ul} V` }], { U: `U = ${p.u} V`, I: 'I = ?', ...o });
    const b = mk('Rv = ?', 'U_v = ?');
    return E([
      [gegGes(`Kolben ${p.rl} Ω, ${l(`U = ${p.u} V`)}, in der Pause ${f(`U_K = ${p.ul} V`)}`, `a) ${m('I')} in mA, b) Rv`), nurBis(b, 'bauteil')],
      [`Beim Löten liegt der Kolben allein an ${l(`${p.u} V`)}. In der Pause kommt Rv in Reihe dazu. Dann bleiben am Kolben nur noch ${f(`${p.ul} V`)}.`, balken(b, [{ a: uv, oben: 'Rv', unten: 'U_v = ?' }, { a: p.ul, oben: 'Kolben', unten: `${p.ul} V` }], `U = ${p.u} V`)],
      ['Bei welchem Bauteil kennst du zwei Grössen? Beim Kolben: Widerstand und Spannung. Dort beginnst du.', hebe(fokus(b, 2, 1), `${p.rl} Ω`, `U_K = ${p.ul} V`)],
      [`a) ${eq(`${m('I')} = ${p.ul} V : ${p.rl} Ω = ${i} = ${m(mA)}`)}. Nicht mit ${p.u} V rechnen: Das wäre der Strom beim Löten.`, mitZeilen(fokus(mk('Rv = ?', 'U_v = ?', { I: `I = ${mA}` }), 2, 1), [`I = ${p.ul} V : ${p.rl} Ω = ${i}`, `I = ${mA}`], { resultat: true })],
      [`Jetzt zu Rv. Der Strom ist derselbe. Die Spannung ist der Rest: ${eq(`${f('U_v')} = ${p.u} V − ${p.ul} V = ${f(V(uv))}`)}`, mitZeilen(fokus(stromweg(mk('Rv = ?', `U_v = ${V(uv)}`, { I: `I = ${mA}` })), 2, 0), [`U_v = ${p.u} V − ${p.ul} V = ${V(uv)}`])],
      [`b) ${eq(`Rv = ${V(uv)} : ${i} = ${rv}`)}`, mitZeilen(fokus(mk(rv, `U_v = ${V(uv)}`, { I: `I = ${mA}` }), 2, 0), [`Rv = ${V(uv)} : ${i}`, `Rv = ${rv}`], { resultat: true })],
      [`Kontrolle mit dem Verhältnis: ${uv} V : ${p.ul} V = ${fmt(uv / p.ul)}. Und ${rv} : ${p.rl} Ω = ${fmt(uv / p.ul)}. Spannungen und Widerstände teilen sich gleich auf.`, balken(mk(rv, `U_v = ${V(uv)}`, { I: `I = ${mA}` }), [{ a: uv, oben: rv, unten: V(uv) }, { a: p.ul, oben: `${p.rl} Ω`, unten: `${p.ul} V` }], `U = ${p.u} V`)],
    ]);
  },

  r13: (p) => {
    const ia = `${d3(p.ia / 1000)} A`, ih = `${d3(p.ih / 1000)} A`, Rs = p.u / (p.ia / 1000), Rg = p.u / (p.ih / 1000), Uk = (Rs * p.ih) / 1000, U = `U = ${p.u} V`;
    const an = (Usp = `U_K = ${p.u} V`): Bild => () => selbsthaltung({ s2: true, k1: true, U, I: `I = ${p.ia} mA`, Usp, zustand: 'anziehen' });
    const halt = (Rv: string, Usp: string, hervor?: 'Rv'): Bild => () => selbsthaltung({ k1: true, U, I: `I = ${p.ih} mA`, Rv, Usp, zustand: 'halten', hervor });
    const rk = plan([{ name: 'Rv', wert: 'Rv = ?', u: 'U_v' }, { name: 'Spule', typ: 'spule', wert: O_(Rs), u: 'U_K = ?' }], { U, I: `I = ${p.ih} mA` });
    const voll = plan([{ name: 'Rv', wert: O_(Rg - Rs), u: `U_v = ${V(p.u - Uk)}` }, { name: 'Spule', typ: 'spule', wert: O_(Rs), u: `U_K = ${V(Uk)}` }], { U, I: `I = ${p.ih} mA` });
    return E([
      [gegGes(`${l(U)}, Anzugstrom ${m(`${p.ia} mA`)}, Haltestrom ${m(`${p.ih} mA`)}`, `a) R_Spule, b) Rv, c) ${f('U_K')} beim Halten`), () => selbsthaltung({ U, zustand: 'Ruhe' })],
      [`Zustand 1, S2 gedrückt: Verfolge den grünen Weg. Der Strom geht an Rv vorbei. Die Spule liegt allein an ${l(`${p.u} V`)}.`, an()],
      [`a) Darum gilt beim Anziehen nur die Spule: ${eq(`R_Spule = ${p.u} V : ${ia} = ${O_(Rs)}`)}`, mitZeilen(an(), [`R_Spule = ${p.u} V : ${ia}`, `R_Spule = ${O_(Rs)}`], { resultat: true })],
      ['Zustand 2, S2 losgelassen: Der grüne Weg geht jetzt über K1 und <b>durch Rv</b>. Rv und Spule liegen in Reihe.', halt('Rv = ?', 'U_K = ?', 'Rv')],
      [`So sieht das vereinfacht aus. Für den ganzen Kreis: ${eq(`R_gesamt = ${p.u} V : ${ih} = ${O_(Rg)}`)}`, mitZeilen(rk, [`R_gesamt = ${p.u} V : ${ih} = ${O_(Rg)}`])],
      [`b) Die Spule steckt in R_gesamt. Ziehe sie ab: ${eq(`Rv = ${fmt(Rg)} Ω − ${fmt(Rs)} Ω = ${O_(Rg - Rs)}`)}`, mitZeilen(fokus(plan([{ name: 'Rv', wert: O_(Rg - Rs), u: 'U_v' }, { name: 'Spule', typ: 'spule', wert: O_(Rs), u: 'U_K = ?' }], { U, I: `I = ${p.ih} mA` }), 2, 0), [`Rv = ${fmt(Rg)} Ω − ${fmt(Rs)} Ω`, `Rv = ${O_(Rg - Rs)}`], { resultat: true })],
      [`c) Die Spule hat noch denselben Widerstand, aber weniger Strom: ${eq(`${f('U_K')} = ${O_(Rs)} · ${ih} = ${f(V(Uk))}`)}`, mitZeilen(halt(O_(Rg - Rs), `U_K = ${V(Uk)}`), [`U_K = ${O_(Rs)} · ${ih}`, `U_K = ${V(Uk)}`], { resultat: true })],
      [`Kontrolle: An Rv liegen ${produkt(O_(Rg - Rs), ih, V(p.u - Uk))}. Zusammen: ${summe([V(p.u - Uk), V(Uk)], `${p.u} V`)}.`, voll],
    ]);
  },

  r14: (p) => {
    const S: [number, number][] = [[2, 80], [2.2, 180], [2.4, 300], [2.6, 440]], rv = S.map(([u, i]) => O_((p.u - u) / (i / 1000)));
    const mk = (k: number, w: string, uv = `U_v = ${V(p.u - S[k][0])}`) => plan([{ name: 'Rv', wert: w, u: uv }, { name: '20 LEDs', typ: 'led', wert: 'parallel', u: `U_F = ${fmt(S[k][0])} V` }], { U: `U = ${p.u} V`, I: `I = ${S[k][1]} mA` });
    const b = plan([{ name: 'Rv', wert: 'Rv = ?', u: 'U_v' }, { name: '20 LEDs', typ: 'led', wert: 'parallel', u: 'U_F' }], { U: `U = ${p.u} V`, I: 'I' });
    const st = (k: number, was: string): [string, Bild] => [`Stufe ${k + 1}: ${was} ${eq(`Rv${k + 1} = (${p.u} − ${fmt(S[k][0])}) V : ${fmt(S[k][1] / 1000)} A = ${rv[k]}`)}`, mitZeilen(fokus(mk(k, rv[k]), 2, 0), [`U_v = ${p.u} V − ${fmt(S[k][0])} V = ${V(p.u - S[k][0])}`, `Rv${k + 1} = ${V(p.u - S[k][0])} : ${fmt(S[k][1] / 1000)} A = ${rv[k]}`], { resultat: true })];
    return E([
      [gegGes(`${l(`U = ${p.u} V`)}, vier Stufen mit ${f('U_F')} und ${m('I')}`, 'Rv1, Rv2, Rv3, Rv4'), nurBis(b, 'bauteil')],
      ['Die 20 LEDs liegen parallel. Für dich sind sie <b>ein</b> Block mit U_F und dem ganzen Strom I. Dieser Block liegt in Reihe mit Rv.', fokus(b, 2, 1)],
      [`Der ganze Strom fliesst auch durch Rv. An Rv liegt der Rest der Spannung: ${f('U_v')} = ${l('U')} − ${f('U_F')}.`, stromweg(fokus(b, 2, 0))],
      st(0, `80 mA = 0,08 A.`),
      st(1, 'Die LEDs brauchen etwas mehr Spannung, für Rv bleibt weniger.'),
      st(2, 'Gleich weiter.'),
      st(3, 'Die hellste Stufe.'),
      [`Kontrolle Stufe 4 rückwärts: ${quotient(V(p.u - 2.6), rv[3], '0,44 A')}. Und von Stufe zu Stufe wird Rv kleiner: weniger Widerstand, mehr Strom, mehr Licht.`, mitZeilen(b, [`Rv1 = ${rv[0]}, Rv2 = ${rv[1]}`, `Rv3 = ${rv[2]}, Rv4 = ${rv[3]}`])],
    ]);
  },

  r15: (p) => {
    const u0 = `${fmt(p.u0)} V`, R = `${p.R} Ω`, a = p.n * p.u0, b = (p.n - 2) * p.u0, Ia = `${fmt((a / p.R) * 1000)} mA`, Ib = `${fmt((b / p.R) * 1000)} mA`, x = 1;
    return E([
      [gegGes(`R = ${R}, ${p.n} Zellen mit je ${l(`U01 = ${u0}`)}`, `${m('I')} in mA, a) alle richtig, b) eine Zelle falsch`), zellen(p.n, u0, { R })],
      ['a) Schau auf die blauen Pfeile. Alle zeigen in dieselbe Richtung, von Plus nach Minus. Die Zellen helfen einander. Ihre Spannungen addieren sich.', zellen(p.n, u0, { R, summe: `U = ${p.n} · ${u0} = ?` })],
      [`${eq(`${l('ΣU0')} = ${p.n} · ${u0} = ${l(V(a))}`)}`, mitZeilen(zellen(p.n, u0, { R, summe: `ΣU0 = ${V(a)}` }), [`ΣU0 = ${p.n} · ${u0} = ${V(a)}`])],
      [`Der Motor ist der einzige Widerstand. ${eq(`${m('I')} = ${V(a)} : ${R} = ${fmt(a / p.R, 4)} A = ${m(Ia)}`)}`, mitZeilen(zellen(p.n, u0, { R, summe: `ΣU0 = ${V(a)}`, I: `I = ${Ia}` }), [`I = ${V(a)} : ${R} = ${fmt(a / p.R, 4)} A`, `I = ${Ia}`], { resultat: true })],
      ['b) Jetzt steckt eine Zelle verkehrt drin. Ihr Pfeil zeigt gegen die anderen. Sie drückt den Strom zurück. Ihre Spannung zählt minus.', zellen(p.n, u0, { R, falsch: x })],
      [`${p.n - 1} Zellen plus, eine minus: ${eq(`${l('ΣU0')} = ${p.n - 1} · ${u0} − ${u0} = ${l(V(b))}`)}. Es bleiben also ${p.n - 2} Zellen, nicht ${p.n - 1}.`, mitZeilen(zellen(p.n, u0, { R, falsch: x, summe: `ΣU0 = ${V(b)}` }), [`ΣU0 = ${p.n - 1} · ${u0} − ${u0} = ${V(b)}`])],
      [`${eq(`${m('I')} = ${V(b)} : ${R} = ${fmt(b / p.R, 4)} A = ${m(Ib)}`)}`, mitZeilen(zellen(p.n, u0, { R, falsch: x, summe: `ΣU0 = ${V(b)}`, I: `I = ${Ib}` }), [`I = ${V(b)} : ${R} = ${fmt(b / p.R, 4)} A`, `I = ${Ib}`], { resultat: true })],
      [`Kontrolle: Von ${p.n} Zellen wirken noch ${p.n - 2}. Der Strom muss also auf ${p.n - 2} : ${p.n} sinken. ${produkt(Ia, fmt((p.n - 2) / p.n, 3), Ib)}.`, zellen(p.n, u0, { R, falsch: x, I: `I = ${Ib}` })],
    ]);
  },

  r16: (p) => {
    const a = p.u / p.n, n2 = p.n - p.k, c = p.u / n2, pz = `${fmt((c / a - 1) * 100)} %`, U = `U = ${p.u} V`;
    const mk = (u: string) => plan(['L1', 'L2', '…', `L${p.n}`].map((name) => ({ name, typ: 'lampe' as const, u: u || undefined })), { U, I: 'I', gross: true });
    const br = (u: string) => notiz(drahtbruecke(plan([{ name: 'L1', typ: 'lampe', u: u || undefined }, { name: 'L2', typ: 'lampe', u: '0 V' }, { name: '…', typ: 'lampe', u: u || undefined }, { name: `L${p.n}`, typ: 'lampe', u: u || undefined }], { U, I: 'I', gross: true }), 4, 1), 345, 44, p.k > 1 ? `eine von ${p.k} Brücken` : 'Drahtbrücke', '#2e7d4f');
    return E([
      [gegGes(`${p.n} gleiche Lampen in Reihe, ${l(U)}, ${p.k} ${p.k === 1 ? 'Drahtbrücke' : 'Drahtbrücken'}`, `a) ${f('U_L')} vorher, b) ${f('U_L')} nachher, c) Zunahme in %`), nurBis(mk(''), 'bauteil')],
      ['Alle Lampen sind gleich und haben denselben Strom. Dann hat auch jede dieselbe Spannung. Du darfst U einfach gleichmässig verteilen.', mk('U_L')],
      [`a) Auf ${p.n} Lampen: ${eq(`${f('U_L')} = ${p.u} V : ${p.n} = ${f(V(a))}`)}`, mitZeilen(mk(V(a)), [`U_L = ${p.u} V : ${p.n} = ${V(a)}`], { resultat: true })],
      [`Die Drahtbrücke hat fast keinen Widerstand. Der Strom nimmt den Weg über den Draht. An dieser Stelle liegen 0 V, sie zählt nicht mehr mit.`, br('U_L = ?')],
      [`b) Es bleiben ${p.n} − ${p.k} = ${n2} Lampen für dieselben ${l(`${p.u} V`)}: ${eq(`${f('U_L')} = ${p.u} V : ${n2} = ${f(V(c))}`)}`, mitZeilen(br(V(c)), [`U_L = ${p.u} V : ${n2} = ${V(c)}`], { resultat: true })],
      [`c) Vergleiche nachher mit vorher. Vorher ist 100 %: ${eq(`(${fmt(c, 2)} : ${fmt(a, 2)} − 1) · 100 % = ${pz}`)}`, mitZeilen(br(V(c)), [`(${fmt(c, 2)} : ${fmt(a, 2)} − 1) · 100 %`, `Zunahme = ${pz}`], { resultat: true })],
      [`Kontrolle ohne Volt: Das Verhältnis ist ${p.n} : ${n2} = ${fmt(p.n / n2, 3)}. Das sind wieder ${pz} mehr. Die Lampen sind überlastet und brennen schneller durch.`, mitZeilen(br(V(c)), [`${p.n} : ${n2} = ${fmt(p.n / n2, 3)}`])],
    ]);
  },

  r17: (p) => {
    const q = 1 + p.p / 100, U = (p.r4 * p.i3) / 1000, I = [p.i3 / q ** 3, p.i3 / q ** 2, p.i3 / q, p.i3], R = I.map((i) => U / (i / 1000)), mA = I.map((i) => `${fmt(i)} mA`), Us = `U = ${V(U)}`;
    const R1 = O_(R[0] - R[1]), R2 = O_(R[1] - R[2]), R3 = O_(R[2] - R[3]);
    const mk = (zu: number, o: P = {}): Bild => schalterZu(plan([{ name: 'R1', schalter: 'S1' }, { name: 'R2', schalter: 'S2' }, { name: 'R3', schalter: 'S3' }, { name: 'R4', wert: `${p.r4} Ω` }], { U: 'U = ?', I: mA[zu], gross: true, ...o }), 4, ...[0, 1, 2].slice(0, zu));
    return E([
      [gegGes(`R4 = ${p.r4} Ω, alle Schalter zu: ${m(mA[3])}, pro Schalter ${p.p} % mehr Strom`, `a) ${l('U')}, b) R3, c) R2, d) R1`), nurBis(mk(0), 'bauteil')],
      ['Ein geschlossener Schalter überbrückt seinen Widerstand. Der Strom geht oben durch. Der Widerstand zählt nicht mehr. Hier ist S1 zu.', mk(1, { I: 'I' })],
      [`a) Fange dort an, wo du am meisten weisst: alle Schalter zu. Dann bremst nur noch R4. ${eq(`${l('U')} = ${p.r4} Ω · ${fmt(p.i3 / 1000)} A = ${l(V(U))}`)}`, mitZeilen(fokus(mk(3, { U: Us }), 4, 3), [`U = ${p.r4} Ω · ${fmt(p.i3 / 1000)} A`, Us], { resultat: true })],
      [`Jetzt rückwärts. ${mA[3]} sind ${fmt(100 * q, 0)} % vom Strom davor. Darum <b>durch ${fmt(q)}</b> teilen, nicht ${p.p} % abziehen. ${eq(`${m('I')} = ${fmt(p.i3)} : ${fmt(q)} = ${m(mA[2])}`)}`, mitZeilen(mk(2, { U: Us }), [`S3 offen: I = ${mA[3]} : ${fmt(q)} = ${mA[2]}`])],
      [`Noch zweimal durch ${fmt(q)}: ${eq(`${mA[2]} → ${mA[1]} → ${mA[0]}`)}. Der letzte Wert gilt, wenn alle Schalter offen sind.`, mitZeilen(mk(0, { U: Us }), [`S2 offen: ${mA[1]}`, `S1 offen: ${mA[0]}`])],
      [`Zu jedem Strom gehört ein Gesamtwiderstand R = U : I. ${eq(`${O_(R[3])}, ${O_(R[2])}, ${O_(R[1])}, ${O_(R[0])}`)}. Jedes Mal kommt ein Widerstand dazu.`, mitZeilen(mk(0, { U: Us }), [`alle zu: ${O_(R[3])}`, `S3 offen: ${O_(R[2])}`, `S2 offen: ${O_(R[1])}, S1 offen: ${O_(R[0])}`])],
      [`b) Der Unterschied ist der Widerstand, der dazukommt. S3 öffnen bringt R3: ${eq(`R3 = ${fmt(R[2])} − ${fmt(R[3])} = ${R3}`)}`, mitZeilen(fokus(mk(2, { U: Us }), 4, 2), [`R3 = ${O_(R[2])} − ${O_(R[3])} = ${R3}`], { resultat: true })],
      [`c) ${eq(`R2 = ${fmt(R[1])} − ${fmt(R[2])} = ${R2}`)}. d) ${eq(`R1 = ${fmt(R[0])} − ${fmt(R[1])} = ${R1}`)}`, mitZeilen(fokus(mk(0, { U: Us }), 4, 0, 1), [`R2 = ${O_(R[1])} − ${O_(R[2])} = ${R2}`, `R1 = ${O_(R[0])} − ${O_(R[1])} = ${R1}`])],
      [`Kontrolle: Alle vier zusammen: ${summe([R1, R2, R3, `${p.r4} Ω`], O_(R[0]))}. Das ist der Gesamtwiderstand mit offenen Schaltern.`, mitZeilen(plan(wid([R1, R2, R3, `${p.r4} Ω`]), { U: Us, I: `I = ${fmt(I[0], 1)} mA` }), [`R1 + R2 + R3 + R4 = ${O_(R[0])}`])],
    ]);
  },

  r18: (p) => {
    const U = `U = ${p.u} V`, mk = (u: string[], I?: string) => plan([0, 1, 2].map((i) => ({ name: `L${i + 1}`, typ: 'lampe' as const, u: u[i] || undefined })), { U, I });
    const auf = (u: string[]) => unterbruch(mk(u, 'I = 0'), 3, 1);
    return E([
      [`${gegGes(`${p.n} Lampen in Reihe, ${l(U)}, L2 ist unterbrochen`, `a) andere Lampen, b) ${f('U_L2')}`)}${p.n > 3 ? '<br>Das Bild zeigt drei davon.' : ''}`, nurBis(mk([]), 'bauteil')],
      ['Vorher: Der Strom läuft im Kreis durch alle Lampen. Es gibt nur diesen einen Weg.', stromweg(mk(['', '', ''], 'I'))],
      ['a) Jetzt ist der Draht in L2 gerissen. Der einzige Weg ist offen. Es fliesst nirgends mehr Strom. <b>Alle Lampen gehen aus.</b>', auf([])],
      [`b) Rechne zuerst die ganzen Lampen: ${eq('U = R · I = R · 0 A = 0 V')}. Ohne Strom fällt an ihnen keine Spannung ab.`, mitZeilen(auf(['0 V', 'U_L2 = ?', '0 V']), ['U = R · 0 A = 0 V'])],
      [`Die Quelle liefert aber immer noch ${l(`${p.u} V`)}. In der Masche muss alles aufgehen. Es bleibt nur L2: ${eq(`${f('U_L2')} = ${p.u} V − 0 V = ${f(`${p.u} V`)}`)}`, mitZeilen(umlauf(auf(['0 V', `U_L2 = ${p.u} V`, '0 V'])), [`U_L2 = ${p.u} V`], { resultat: true })],
      [`Kontrolle: ${p.n - 1} · 0 V + ${p.u} V = ${p.u} V. Passt zur Quelle. In der Praxis hilft dir das: Wo du die volle Spannung misst, sitzt der Unterbruch.`, auf(['0 V', `U_L2 = ${p.u} V`, '0 V'])],
    ]);
  },

  r20: (p) => {
    const uv = p.u - p.uf, rv = (uv / p.i) * 1000, lo = e12unter(rv), hi = e12ueber(rv), w = Math.abs(rv - lo) < Math.abs(hi - rv) ? lo : hi, I = (uv / w) * 1000, UF = `U_F = ${fmt(p.uf)} V`, U = `U = ${p.u} V`;
    const mk = (x: string, u: string, i = `I = ${p.i} mA`) => plan([{ name: 'Rv', wert: x, u }, { name: 'LED', typ: 'led', u: UF }], { U, I: i });
    const b = mk('Rv = ?', 'U_v = ?'), uvt = `U_v = ${V(uv)}`;
    return E([
      [gegGes(`${f(UF)}, ${m(`I_F = ${p.i} mA`)}, höchstens ${p.imax} mA, ${l(U)}`, `a) Rv, b) Wert aus E12, c) ${m('I')} damit`), nurBis(b, 'bauteil')],
      [`Die LED hält ihre Spannung fast fest bei ${f(`${fmt(p.uf)} V`)}. Alles andere muss Rv übernehmen: ${eq(`${f('U_v')} = ${p.u} V − ${fmt(p.uf)} V = ${f(V(uv))}`)}`, balken(mk('Rv = ?', uvt), [{ a: uv, oben: 'Rv', unten: V(uv), hell: true }, { a: p.uf, oben: 'LED', unten: `${fmt(p.uf)} V` }], U)],
      [`Durch Rv fliesst derselbe Strom wie durch die LED. In A: ${eq(`${m('I')} = ${p.i} mA : 1000 = ${d3(p.i / 1000)} A`)}`, stromweg(fokus(mk('Rv = ?', uvt), 2, 0))],
      [`a) ${eq(`Rv = ${V(uv)} : ${d3(p.i / 1000)} A = ${O_(rv)}`)}`, mitZeilen(fokus(mk(O_(rv), uvt), 2, 0), [`Rv = ${V(uv)} : ${d3(p.i / 1000)} A`, `Rv = ${O_(rv)}`], { resultat: true })],
      [`b) So einen Widerstand gibt es nicht zu kaufen. In E12 liegen daneben ${O_(lo)} und ${O_(hi)}. Abstand: ${fmt(rv - lo)} Ω und ${fmt(hi - rv)} Ω. Näher ist <b>${O_(w)}</b>.`, mitZeilen(mk(O_(w), uvt), [`${O_(lo)}  ·  ${O_(rv)}  ·  ${O_(hi)}`, `gewählt: ${O_(w)}`], { resultat: true })],
      [`c) Mit dem neuen Wert ändert sich der Strom ein wenig: ${eq(`${m('I')} = ${V(uv)} : ${O_(w)} = ${m(`${fmt(I)} mA`)}`)}`, mitZeilen(mk(O_(w), uvt, `I = ${fmt(I)} mA`), [`I = ${V(uv)} : ${O_(w)}`, `I = ${fmt(I)} mA`], { resultat: true })],
      [`Kontrolle: Rv ist ${w > rv ? 'grösser' : 'kleiner'} als gerechnet. Der Strom muss also ${w > rv ? 'kleiner' : 'grösser'} als ${p.i} mA sein. Und ${fmt(I)} mA liegen unter ${p.imax} mA. Die LED lebt.`, mk(O_(w), uvt, `I = ${fmt(I)} mA`)],
    ]);
  },

  r21: (p) => {
    const U = `U = ${p.u} V`, L = (d = -1) => [0, 1, 2, 3].map((i) => ({ name: `L${i + 1}`, typ: 'lampe' as const, wert: undefined, d })), um = (a: number, z: number) => (p.def >= a && p.def < z ? p.u : 0), e = p.def < 2 ? 0 : 2, links = p.def < 2;
    const px = [0, 1, 2, 3, 4].map((i) => (i === 0 ? 209.9 : i === 4 ? 575 : 205 + i * 93.75));
    const mk = (mess?: [number, number], o: P = {}) => plan(L(), { U, punkte: true, messen: mess, ...o });
    const mit = (a: number, z: number) => notiz(mk([a, z]), (px[a] + px[z]) / 2, 154, `${um(a, z)} V`, '#c2185b');
    const treffer = p.def === e, gut = e + (treffer ? 1 : 0);
    return E([
      [gegGes(`vier Lampen in Reihe, ${l(U)}, alle dunkel, drei Messungen`, 'die unterbrochene Lampe'), mk()],
      [`Merke dir die Regel: Der Kreis ist offen, also ${m('I = 0')}. An ganzen Lampen misst du 0 V. Nur über dem Unterbruch liegt die volle Spannung ${l(`${p.u} V`)}.`, mitZeilen(mk(undefined, { I: 'I = 0' }), ['ganze Lampe: 0 V', `Unterbruch: ${p.u} V`])],
      [`Messung A–C umfasst L1 und L2. Sie zeigt <b>${um(0, 2)} V</b>. ${links ? 'Volle Spannung: Der Fehler liegt hier.' : 'Kein Volt: L1 und L2 sind ganz.'}`, fokus(mit(0, 2), 4, 0, 1)],
      [`Messung C–E umfasst L3 und L4. Sie zeigt <b>${um(2, 4)} V</b>. ${links ? 'L3 und L4 sind also ganz.' : 'Volle Spannung: Der Fehler liegt hier.'}`, fokus(mit(2, 4), 4, 2, 3)],
      [`Jetzt nur noch ${PUNKTE[e]}–${PUNKTE[e + 1]}, also L${e + 1} allein: <b>${um(e, e + 1)} V</b>. ${treffer ? `Volle Spannung an einer einzelnen Lampe. Das ist sie.` : `L${e + 1} ist ganz. In dieser Hälfte bleibt nur L${p.def + 1}.`}`, fokus(mit(e, e + 1), 4, e)],
      [`Defekt ist <b>L${p.def + 1}</b>. Nicht L${gut + 1}: Wäre sie unterbrochen, läge an ihr die volle Spannung und an L${p.def + 1} nichts.`, unterbruch(mk(undefined, { I: 'I = 0' }), 4, p.def, 'defekt')],
    ]);
  },

  r24: (p) => {
    const uv = p.U - p.UL, i = p.IL / 1000, it = fmt(i, Math.max(0, 2 - Math.floor(Math.log10(i)))), rv = O_(uv / i), UL = `U_L = ${fmt(p.UL)} V`, U = `U = ${p.U} V`, I = `I = ${p.IL} mA`;
    const mk = (w: string | undefined, u: string) => plan([{ name: 'Rv', wert: w, u }, { name: 'H1', typ: 'lampe', wert: `${fmt(p.UL)} V / ${p.IL} mA`, u: UL }], { U, I });
    const b = mk('Rv = ?', 'U_Rv = ?');
    return E([
      [gegGes(`${f(UL)}, ${m(I)}, ${l(U)}`, 'a) Name der Schaltung, b) Gesetze, c) Rv'), nurBis(b, 'bauteil')],
      ['a) Fahre dem Strom nach: zuerst Rv, dann die Lampe H1, dann zurück. Beide liegen hintereinander, ohne Abzweigung. Das ist eine <b>Reihenschaltung</b>.', stromweg(b)],
      [`b) Ein Weg, also ist der ${m('Strom überall gleich')}. Die ${l('Gesamtspannung')} teilt sich auf: ${eq(`${l('U')} = ${f('U_Rv')} + ${f('U_L')}`)}`, balken(b, [{ a: uv, oben: 'Rv', unten: 'U_Rv' }, { a: p.UL, oben: 'H1', unten: `${fmt(p.UL)} V` }], U)],
      [`c) Zuerst die Spannung an Rv: ${eq(`${f('U_Rv')} = ${p.U} V − ${fmt(p.UL)} V = ${f(V(uv))}`)}`, mitZeilen(fokus(mk('Rv = ?', `U_Rv = ${V(uv)}`), 2, 0), [`U_Rv = ${p.U} V − ${fmt(p.UL)} V = ${V(uv)}`])],
      [`Einheit anpassen: Für Ω brauchst du V und A. ${eq(`${m('I')} = ${p.IL} mA : 1000 = ${m(`${it} A`)}`)}`, mitZeilen(hebe(mk('Rv = ?', `U_Rv = ${V(uv)}`), I), [`I = ${p.IL} mA : 1000 = ${it} A`])],
      [`Einsetzen: ${eq(`Rv = ${V(uv)} : ${it} A = ${rv}`)}`, mitZeilen(fokus(mk(rv, `U_Rv = ${V(uv)}`), 2, 0), [`Rv = ${V(uv)} : ${it} A`, `Rv = ${rv}`], { resultat: true })],
      [`Kontrolle: Rv bekommt ${fmt(uv / p.UL)}-mal so viel Spannung wie die Lampe. Er muss also auch ${fmt(uv / p.UL)}-mal so gross sein. Lampe: ${O_(p.UL / i)}. ${produkt(O_(p.UL / i), fmt(uv / p.UL), rv)}.`, mk(rv, `U_Rv = ${V(uv)}`)],
    ]);
  },

  r27: (p) => {
    const uv = p.U - p.n * p.uf, rv = (1000 * uv) / p.i, falsch = (1000 * (p.U - p.uf)) / p.i, U = `U = ${p.U} V`, I = `I = ${p.i} mA`, UF = V(p.uf), n = p.n + 1, wort = ['', '', 'zwei', 'drei'][p.n];
    const mk = (w: string, u: string, uf: string, o: P = {}) => plan([{ name: 'Rv', wert: w || undefined, u: u || undefined }, ...Array.from({ length: p.n }, (_, k) => ({ name: `LED ${k + 1}`, typ: 'led' as const, u: uf || undefined }))], { pol: true, gross: true, titel: 'Schaltplan zur Aufgabe', ...o });
    const leer = mk('', '', ''), alle = mk('', 'U_v', 'U_F', { U, I });
    const T = (n0: number, t: string) => [{ a: p.U - n0 * p.uf, oben: 'Rv', unten: t, hell: true }, ...Array.from({ length: n0 }, (_, k) => ({ a: p.uf, oben: n0 > 2 ? `${k + 1}` : `LED ${k + 1}`, unten: UF }))];
    return E([
      [`${gegGes(`${l(U)}, ${p.n} LEDs mit je ${f(`U_F = ${UF}`)}, ${m(I)}`, `a) Mias Fehler, b) ${f('U_v')}, c) Rv`)}<br>Skizze: Quelle, dann der Vorwiderstand.`, bisTeil(leer, n, 1)],
      [`Hinter Rv kommen alle ${wort} LEDs, eine nach der anderen. Dann zurück zum Minuspol.`, leer],
      [`Jetzt an <b>jedes</b> Bauteil einen ${f('Spannungspfeil')}. Zähle: einmal U_v und ${p.n}-mal U_F. Alle zusammen ergeben ${l(U)}.`, alle],
      [`a) Vergleiche mit Mia: «${p.U} V − ${UF}». Sie hat nur <b>eine</b> LED abgezogen. Im Bild sind es aber ${wort}. Das ist der Fehler.`, fokus(alle, n, 1)],
      [`b) Alle LEDs abziehen: ${eq(`${f('U_v')} = ${p.U} V − ${p.n} · ${UF} = ${f(V(uv))}`)}`, mitZeilen(fokus(mk('', V(uv), UF, { U, I }), n, 0), [`U_v = ${p.U} V − ${p.n} · ${UF}`, `U_v = ${V(uv)}`], { resultat: true })],
      [`c) Der Strom ist überall ${m(`${p.i} mA`)}, auch in Rv. Nicht mal ${p.n} rechnen. ${eq(`Rv = ${V(uv)} : ${p.i} mA = ${fmt(uv / p.i, 3)} kΩ = ${O_(rv)}`)}`, mitZeilen(fokus(mk(O_(rv), V(uv), UF, { U, I }), n, 0), [`Rv = ${V(uv)} : ${p.i} mA = ${fmt(uv / p.i, 3)} kΩ`, `Rv = ${O_(rv)}`], { resultat: true })],
      [`Kontrolle: ${eq(summe([V(uv), ...Array(p.n).fill(UF)], `${p.U} V`))}. Mias ${O_(falsch)} wären zu gross. Dann fliesst zu wenig Strom, die LEDs leuchten schwach.`, balken(mk(O_(rv), V(uv), UF, { U, I }), T(p.n, V(uv)), U)],
    ]);
  },

  r28: (p) => {
    const x = vorwid(p.U, p.UG, p.I), I = `${fmt(p.I)} A`, U = `U = ${p.U} V`, REIHE = [1, 2, 5, 10, 25, 50, 100, 200, 300, 500, 1000], nenn = REIHE.find((w) => w >= x.P)!, darunter = REIHE[REIHE.indexOf(nenn) - 1], Pges = p.U * p.I;
    const mk = (w: string, u1: string, u2: string, o: P = {}) => plan([{ name: 'R_V', wert: w || undefined, u: u1 || undefined }, { name: 'Gerät', u: u2 || undefined }], { titel: 'Schaltplan zur Aufgabe', ...o });
    const leer = mk('', '', ''), b = mk('', 'U_V = ?', `U_G = ${p.UG} V`, { U, I: `I = ${I}` }), R = O_(x.R), voll = mk(R, `U_V = ${V(x.Uv)}`, `U_G = ${p.UG} V`, { U, I: `I = ${I}` });
    const T = [{ a: x.P, oben: 'R_V: Wärme', unten: `${fmt(x.P)} W` }, { a: x.PG, oben: 'Gerät', unten: `${fmt(x.PG)} W`, hell: true }];
    return E([
      [`${gegGes(`Gerät ${f(`${p.UG} V`)} / ${m(I)}, ${l(U)}`, `a) R_V, b) ${v('P_V')}, c) Anteil im Gerät in %, d) Belastbarkeit`)}<br>Skizze: Quelle, dann R_V.`, bisTeil(leer, 2, 1)],
      ['Das Gerät kommt hinter R_V, dann geht es zurück zur Quelle. Reihe muss sein: Nur so nimmt R_V dem Gerät Spannung ab.', leer],
      [`Werte eintragen. Durch beide fliessen ${m(I)}. Am Gerät liegen ${f(`${p.UG} V`)}. Der Rest liegt an R_V: ${eq(`${f('U_V')} = ${p.U} V − ${p.UG} V = ${f(V(x.Uv))}`)}`, mitZeilen(fokus(b, 2, 0), [`U_V = ${p.U} V − ${p.UG} V = ${V(x.Uv)}`])],
      [`a) ${eq(`R_V = ${f('U_V')} : ${m('I')} = ${V(x.Uv)} : ${I} = ${R}`)}`, mitZeilen(fokus(voll, 2, 0), [`R_V = ${V(x.Uv)} : ${I} = ${R}`], { resultat: true })],
      [`b) Leistung ist Spannung mal Strom. Für R_V zählt nur seine eigene Spannung: ${eq(`${v('P_V')} = ${V(x.Uv)} · ${I} = ${v(`${fmt(x.P)} W`)}`)}. Das wird alles zu Wärme.`, mitZeilen(fokus(voll, 2, 0), [`P_V = ${V(x.Uv)} · ${I} = ${fmt(x.P)} W`], { resultat: true })],
      [`c) Die Quelle liefert ${eq(`${p.U} V · ${I} = ${fmt(Pges)} W`)}. Im Gerät kommen ${eq(`${p.UG} V · ${I} = ${fmt(x.PG)} W`)} an. Anteil: ${eq(`${fmt(x.PG)} W : ${fmt(Pges)} W · 100 % = ${fmt(100 * x.eta, 1)} %`)}`, mitZeilen(balken(voll, T, `P_gesamt = ${fmt(Pges)} W`, '#c2410c'), [`${fmt(x.PG)} W : ${fmt(Pges)} W · 100 % = ${fmt(100 * x.eta, 1)} %`], { resultat: true })],
      [`d) R_V muss ${v(`${fmt(x.P)} W`)} dauernd aushalten. Suche den kleinsten Nennwert, der mindestens so gross ist: <b>${nenn} W</b>. ${darunter} W sind zu wenig.`, mitZeilen(fokus(voll, 2, 0), [`${darunter} W < ${fmt(x.P)} W ≤ ${nenn} W`, `Belastbarkeit: ${nenn} W`], { resultat: true })],
      [`Kontrolle: Beide Leistungen zusammen: ${summe([`${fmt(x.P)} W`, `${fmt(x.PG)} W`], `${fmt(Pges)} W`)}. Und der Anteil ist gleich wie bei den Spannungen: ${p.UG} V von ${p.U} V.`, balken(voll, T, `P_gesamt = ${fmt(Pges)} W`, '#c2410c')],
    ]);
  },
};
