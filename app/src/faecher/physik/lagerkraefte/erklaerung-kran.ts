// Bild-Erklärungen zu «Wandernde Last und Kombiniertes» (l30–l32, l37, l42).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import { kranlinie } from './bilder-abwechslung';
import { eck, ersatz, traegerErkl, trommel, type Tr } from './erklaerung-bild';
import { KRAN } from './kran';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const T = Object.fromEntries([...KRAN, ...ABWECHSLUNG].map((t) => [t.id, t]));
const D = (id: string, p: P): Bild => () => T[id].draw!(p);
const teil = (id: string, p: P) => nurBis(D(id, p), 'bauteil');

export const S_KRAN: SchrittMap = {
  l30: (p) => {
    const G = p.F1 + p.F3, S = G + p.F2, B2 = (G * p.x2 + p.F2 * p.xg) / p.L, z = (x: number) => fmt(x, 3);
    const t: Tr = { l: p.L, u: 'kN', ul: 'm', P: 'A', d: 3, lasten: [{ n: '(F_1 + F_3)', F: G, x: p.x1, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: p.xg, arm: 'l_2' }] };
    const e = traegerErkl(t, {
      geg: `${f(`F_1 = ${p.F1} kN`)}, ${f(`F_2 = ${p.F2} kN`)}, ${f(`F_3 = ${p.F3} kN`)}, ${l(`l = ${p.L} m`)}, Katze bei ${l(`${fmt(p.x1)} m`)} und ${l(`${fmt(p.x2)} m`)}`, ges: `${f('F_A')} und ${f('F_B')} für a) und b)`, start: teil('l30', p),
      lesen: [`Laufkatze und Last hängen an derselben Stelle. Fasse sie zusammen: ${eq(`${p.F1} kN + ${p.F3} kN = ${f(`${G} kN`)}`)}. So bleiben zwei Lasten statt drei.`, D('l30', p)],
      frei: `a) Katze bei ${l(`${fmt(p.x1)} m`)}.`, dreh: `${m('Drehpunkt')} in A. Alle Abstände sind ab A gegeben, und ${f('F_A')} fällt weg.`, kurz: true,
    });
    const b = (FA: string, FB: string, arme = true): Bild => () => ersatz({ l: p.L, lasten: [{ x: p.x2, lab: `F_1 + F_3 = ${G} kN` }, { x: p.xg, lab: `F_2 = ${p.F2} kN` }], A: FA, B: FB, P: arme ? 'A' : undefined, sinn: true, arme: arme ? [{ x: p.x2, lab: `${fmt(p.x2)} m` }, { x: p.xg, lab: `${fmt(p.xg)} m` }, { x: p.L, lab: `l = ${p.L} m` }] : undefined });
    e.schritte.push(
      { cap: `b) Jetzt fährt die Katze nach ${l(`${fmt(p.x2)} m`)}. Nur ihr Hebelarm ändert sich. Die Kranbrücke bleibt, wo sie ist.`, bild: hebe(b('F_A', 'F_B'), `${fmt(p.x2)} m`) },
      { cap: `Gleicher Ansatz: ${eq(`${f('F_B')} = (${G} · ${fmt(p.x2)} + ${p.F2} · ${fmt(p.xg)}) kN·m : ${p.L} m = ${f(`${z(B2)} kN`)}`)}`, bild: mitZeilen(b('F_A', `F_B = ${z(B2)} kN`), [`F_B = ${fmt(G * p.x2 + p.F2 * p.xg)} kN·m : ${p.L} m`, `F_B = ${z(B2)} kN`], { resultat: true }) },
      { cap: `${eq(`${f('F_A')} = ${S} kN − ${z(B2)} kN = ${f(`${z(S - B2)} kN`)}`)}`, bild: mitZeilen(b(`F_A = ${z(S - B2)} kN`, `F_B = ${z(B2)} kN`, false), [`F_A = ${S} kN − ${z(B2)} kN`, `F_A = ${z(S - B2)} kN`], { resultat: true }) },
      { cap: `Kontrolle: Die Katze ist ${l(`${fmt(p.x2 - p.x1)} m`)} weiter. B bekommt darum ${eq(`${G} kN · ${fmt(p.x2 - p.x1)} : ${p.L} = ${f(`${z((G * (p.x2 - p.x1)) / p.L)} kN`)}`)} mehr. Genau um so viel ist ${f('F_B')} gestiegen und ${f('F_A')} gesunken.`, bild: b(`F_A = ${z(S - B2)} kN`, `F_B = ${z(B2)} kN`) },
    );
    return { ...e, falle: 'Die Laufkatze vergessen. Sie fährt immer mit der Last mit.' };
  },

  l31: (p) => {
    const K = p.F1 + p.F3, FA = K + p.F2 - p.FBm, M = p.FBm * p.L, M2 = p.F2 * p.xg, x = fmt(p.x1, 2);
    const b = (lab: string, A = 'F_A', arme = true): Bild => () => ersatz({ l: p.L, lasten: [{ x: p.xg, lab: `F_2 = ${p.F2} kN` }, { x: p.x1, lab: `F_1 + F_3 = ${K} kN` }], A, B: `F_B = ${p.FBm} kN`, P: arme ? 'A' : undefined, sinn: true, arme: arme ? [{ x: p.xg, lab: `l_2 = ${fmt(p.xg)} m` }, { x: p.x1, lab }, { x: p.L, lab: `l = ${p.L} m` }] : undefined });
    return E([
      [gegGes(`${f(`F_B,max = ${p.FBm} kN`)}, ${f(`F_1 = ${p.F1} kN`)}, ${f(`F_2 = ${p.F2} kN`)} in der Mitte, ${f(`F_3 = ${p.F3} kN`)}, ${l(`l = ${p.L} m`)}`, `a) ${l('x')} höchstens in m, b) ${f('F_A')} in kN`), teil('l31', p)],
      [`Je weiter die Katze nach rechts fährt, desto mehr trägt B. Bei ${f(`${p.FBm} kN`)} ist Schluss. Diese Grenze ist gegeben. Gesucht ist die Stellung ${l('x')}.`, D('l31', p)],
      [`Ersatzbild: Katze und Last fährst du zusammen, ${eq(`${p.F1} + ${p.F3} = ${f(`${K} kN`)}`)}. Die Brücke wirkt in der Mitte: ${eq(l(`l_2 = ${p.L} m : 2 = ${fmt(p.xg)} m`))}. ${m('Drehpunkt')} in A.`, b('x = ?')],
      [`Ansatz um A: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_2')} · ${l('l_2')} + (${f('F_1')} + ${f('F_3')}) · ${l('x')}`)}. Links steht alles, was B aufbringen darf.`, hebe(b('x = ?'), 'x = ?')],
      [`Stell nach ${l('x')} um: zuerst das Moment der Brücke abziehen, dann durch ${f('F_1 + F_3')} teilen.`, mitZeilen(b('x = ?'), ['x = (F_B · l − F_2 · l_2) : (F_1 + F_3)'])],
      [`a) Einsetzen: ${eq(`${l('x')} = (${m(fmt(M))} − ${m(fmt(M2))}) kN·m : ${f(`${K} kN`)} = ${l(`${x} m`)}`)}`, mitZeilen(b(`x = ${x} m`), [`x = ${fmt(M - M2)} kN·m : ${K} kN`, `x = ${x} m`], { resultat: true })],
      [`b) ↑F = ↓F: ${eq(`${f('F_A')} = ${p.F2} kN + ${K} kN − ${p.FBm} kN = ${f(`${fmt(FA)} kN`)}`)}`, mitZeilen(b(`x = ${x} m`, `F_A = ${fmt(FA)} kN`, false), [`F_A = ${p.F2 + K} kN − ${p.FBm} kN`, `F_A = ${fmt(FA)} kN`], { resultat: true })],
      [`Kontrolle vorwärts: ${eq(`(${p.F2} · ${fmt(p.xg)} + ${K} · ${x}) : ${p.L} = ${f(`${fmt((M2 + K * +p.x1.toFixed(2)) / p.L)} kN`)}`)}. Das ist die erlaubte Kraft. Warnung: Weiter rechts wäre die Kranbahn B überlastet.`, () => B.hallenkran(p, { x1lab: `x = ${x} m`, FB: `F_B = ${p.FBm} kN`, FA: `F_A = ${fmt(FA)} kN` })],
    ], { falle: 'Das Gewicht der Kranbrücke vergessen. Es belastet B schon, bevor die Katze losfährt.' });
  },

  l32: (p) => {
    const F = p.m * 9.81, M = (F * p.d) / 2000, FB = (F * p.a) / p.l, FA = F - FB, Fl = `F_G = ${fmt(F)} N`, r = fmt(p.d / 2000, 3);
    const e = (A: string, B2: string, P2: 'A' | 'B' | null = 'A'): Bild => () => ersatz({ l: p.l, lasten: [{ x: p.a, lab: Fl }], A, B: B2, P: P2 ?? undefined, sinn: true, arme: P2 ? [{ x: p.a, lab: P2 === 'A' ? `a = ${p.a} mm` : `${p.l - p.a} mm` }, { x: P2 === 'A' ? p.l : 0, lab: `l = ${p.l} mm` }] : undefined });
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`d = ${p.d} mm`)}, ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}, g = 9,81 m/s²`, `a) ${f('F_G')}, b) ${m('M')}, c) ${f('F_A')} und ${f('F_B')}`), teil('l32', p)],
      [`Verfolge die Last durch die Winde: Sie zieht am Seil. Das Seil dreht die Trommel. Und die Welle drückt auf die zwei Lager. In dieser Reihenfolge rechnest du.`, D('l32', p)],
      [`a) Masse in Kraft umrechnen: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(F)} N`)}`)}`, mitZeilen(D('l32', p), [`F_G = ${p.m} kg · 9,81 m/s²`, Fl], { resultat: true })],
      [`b) Schau die Trommel von der Seite an. Das Seil zieht aussen am Umfang. Der Hebelarm geht von der Mitte bis zum Seil: ${eq(l(`d : 2 = ${p.d} mm : 2 = ${p.d / 2} mm = ${r} m`))}`, () => trommel({ F: Fl, r: `d : 2 = ${r} m` })],
      [`Drehmoment = Kraft mal Hebelarm: ${eq(`${m('M')} = ${f(`${fmt(F)} N`)} · ${l(`${r} m`)} = ${m(`${fmt(M)} N·m`)}`)}. So stark muss der Motor drehen.`, mitZeilen(() => trommel({ F: Fl, r: `${r} m`, M: 'Motor' }), [`M = ${fmt(F)} N · ${r} m`, `M = ${fmt(M)} N·m`], { resultat: true })],
      [`c) Für die Lager zählt nur, <b>wo</b> das Seil abläuft. Der Durchmesser spielt keine Rolle mehr. ${m('Drehpunkt')} in A: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_G')} · ${l('a')}`)}`, e('F_A', 'F_B')],
      [`Einsetzen: ${eq(`${f('F_B')} = ${fmt(F)} N · ${p.a} mm : ${p.l} mm = ${f(`${fmt(FB)} N`)}`)}`, mitZeilen(e('F_A', `F_B = ${fmt(FB)} N`), [`F_B = ${fmt(F)} N · ${p.a} mm : ${p.l} mm`, `F_B = ${fmt(FB)} N`], { resultat: true })],
      [`↑F = ↓F: ${eq(`${f('F_A')} = ${fmt(F)} N − ${fmt(FB)} N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(e(`F_A = ${fmt(FA)} N`, `F_B = ${fmt(FB)} N`, null), [`F_A = ${fmt(F)} N − ${fmt(FB)} N`, `F_A = ${fmt(FA)} N`], { resultat: true })],
      [`Kontrolle um B: ${eq(`${fmt(F)} N · ${p.l - p.a} mm : ${p.l} mm = ${f(`${fmt(FA)} N`)}`)}. Gleicher Wert. Das Seil läuft näher bei A ab, darum trägt A mehr.`, e(`F_A = ${fmt(FA)} N`, `F_B = ${fmt(FB)} N`, 'B')],
    ], { falle: 'Beim Drehmoment den ganzen Durchmesser nehmen. Der Hebelarm ist der Radius.' });
  },

  l37: (p) => {
    const a1 = p.l - p.a, G = [p.G1, p.G2, p.G3].map((x: number) => x * 10), sG = G[0] + G[1] + G[2], sF = p.F1 + p.F2, h = p.l / 2;
    const Ay = (G[0] * a1 + G[1] * p.c + G[2] * h) / p.l, Ax = (p.F1 * a1 + p.F2 * p.c) / p.l, By = sG - Ay, Bx = sF - Ax, FA = Math.hypot(Ax, Ay), FB = Math.hypot(Bx, By), z = (x: number) => fmt(x, 1);
    const vorn = (A: string, B2: string, dreh = true): Bild => () => ersatz({ l: p.l, lasten: [{ x: p.a, lab: `F_G1 = ${G[0]} N` }, { x: h, lab: `F_G3 = ${G[2]} N` }, { x: p.l - p.c, lab: `F_G2 = ${G[1]} N` }], A, B: B2, P: dreh ? 'B' : undefined, sinn: true, arme: dreh ? [{ x: p.a, lab: `${a1} mm` }, { x: h, lab: `${h} mm` }, { x: p.l - p.c, lab: `${p.c} mm` }, { x: 0, lab: `l = ${p.l} mm` }] : undefined });
    const oben = (A: string, B2: string, dreh = true): Bild => () => ersatz({ l: p.l, lasten: [{ x: p.a, lab: `F_1 = ${p.F1} N` }, { x: p.l - p.c, lab: `F_2 = ${p.F2} N` }], A, B: B2, P: dreh ? 'B' : undefined, sinn: true, arme: dreh ? [{ x: p.a, lab: `${a1} mm` }, { x: p.l - p.c, lab: `${p.c} mm` }, { x: 0, lab: `l = ${p.l} mm` }] : undefined });
    const ek = (n: string, X: number, Y: number, R: string): Bild => () => eck({ x: X, y: Y, hoch: true, X: `F_${n}x = ${fmt(X)} N`, Y: `F_${n}y = ${z(Y)} N`, R, punkt: n });
    return E([
      [gegGes(`${f(`F_G1 = ${p.G1} daN`)}, ${f(`F_G2 = ${p.G2} daN`)}, ${f(`F_G3 = ${p.G3} daN`)}, ${f(`F_1 = ${p.F1} N`)}, ${f(`F_2 = ${p.F2} N`)}, ${l(`l = ${p.l} mm`)}`, `a) ${f('F_Ay')}, b) ${f('F_Ax')}, c) ${f('F_A')}, d) ${f('F_B')} in N`), teil('l37', p)],
      [`Die Kräfte wirken in zwei Richtungen: Gewichte nach unten, Riemen waagrecht. Teile die Aufgabe in <b>zwei Bilder</b>: einmal von vorn, einmal von oben. Jedes ist ein gewöhnlicher Träger.`, D('l37', p)],
      [`a) Von vorn, nur die Gewichte. Zuerst daN in N: mal 10. ${m('Drehpunkt')} in B, denn ${f('F_Ay')} ist gesucht. Hebelarm der Scheibe I: ${eq(l(`${p.l} − ${p.a} = ${a1} mm`))}`, vorn('F_Ay', 'F_By')],
      [`${eq(`${f('F_Ay')} = (${G[0]} · ${a1} + ${G[2]} · ${h} + ${G[1]} · ${p.c}) N·mm : ${p.l} mm = ${f(`${z(Ay)} N`)}`)}`, mitZeilen(vorn(`F_Ay = ${z(Ay)} N`, 'F_By'), [`F_Ay = ${fmt(Ay * p.l)} N·mm : ${p.l} mm`, `F_Ay = ${z(Ay)} N`], { resultat: true })],
      [`b) Von oben, nur die Riemen. Gleiche Welle, gleicher ${m('Drehpunkt')}, gleiche Hebelarme. Die Gewichte siehst du hier nicht, sie zeigen vom Auge weg.`, oben('F_Ax', 'F_Bx')],
      [`${eq(`${f('F_Ax')} = (${p.F1} · ${a1} + ${p.F2} · ${p.c}) N·mm : ${p.l} mm = ${f(`${fmt(Ax)} N`)}`)}`, mitZeilen(oben(`F_Ax = ${fmt(Ax)} N`, 'F_Bx'), [`F_Ax = ${fmt(Ax * p.l)} N·mm : ${p.l} mm`, `F_Ax = ${fmt(Ax)} N`], { resultat: true })],
      [`c) Im Lager A wirken beide Teile gleichzeitig, im rechten Winkel. Also Pythagoras: ${eq(`${f('F_A')} = √(${fmt(Ax)}² + ${z(Ay)}²) N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(ek('A', Ax, Ay, `F_A = ${fmt(FA)} N`), [`F_A = √(${fmt(Ax)}² + ${z(Ay)}²) N`, `F_A = ${fmt(FA)} N`], { resultat: true })],
      [`d) B trägt in jedem Bild den Rest. Von vorn: ${eq(`${f('F_By')} = ${sG} N − ${z(Ay)} N = ${f(`${z(By)} N`)}`)}`, mitZeilen(vorn(`F_Ay = ${z(Ay)} N`, `F_By = ${z(By)} N`, false), [`F_By = ${sG} N − ${z(Ay)} N = ${z(By)} N`])],
      [`Von oben: ${eq(`${f('F_Bx')} = ${sF} N − ${fmt(Ax)} N = ${f(`${fmt(Bx)} N`)}`)}`, mitZeilen(oben(`F_Ax = ${fmt(Ax)} N`, `F_Bx = ${fmt(Bx)} N`, false), [`F_Bx = ${sF} N − ${fmt(Ax)} N = ${fmt(Bx)} N`])],
      [`Wieder Pythagoras: ${eq(`${f('F_B')} = √(${fmt(Bx)}² + ${z(By)}²) N = ${f(`${fmt(FB)} N`)}`)}`, mitZeilen(ek('B', Bx, By, `F_B = ${fmt(FB)} N`), [`F_B = √(${fmt(Bx)}² + ${z(By)}²) N`, `F_B = ${fmt(FB)} N`], { resultat: true })],
      [`Kontrolle um A, von oben: ${eq(`(${p.F1} · ${p.a} + ${p.F2} · ${p.l - p.c}) : ${p.l} = ${f(`${fmt(Bx)} N`)}`)}. Stimmt. Und du siehst: Das Gewicht macht wenig aus, der Riemenzug bestimmt das Lager.`, ek('B', Bx, By, `F_B = ${fmt(FB)} N`)],
    ], { falle: 'Gewichte und Riemenzug in eine einzige Momentenrechnung stecken. Sie wirken in verschiedenen Ebenen.' });
  },

  l42: (p) => {
    const K = p.F1 + p.F3, S = p.F2 + K, r = (x: number) => { const FB = (p.F2 * p.xg + K * x) / p.L; return { FB, FA: S - FB }; }, q = p.x.map(r), z = (v: number) => fmt(v, 2), A0 = r(0), AL = r(p.L);
    const b = (i: number, A: string, B2: string, arme = false): Bild => () => ersatz({ l: p.L, lasten: [{ x: p.xg, lab: `F_2 = ${p.F2} kN` }, { x: p.x[i], lab: `F_1 + F_3 = ${fmt(K)} kN` }], A, B: B2, P: arme ? 'A' : undefined, sinn: arme, arme: arme ? [{ x: p.xg, lab: `${fmt(p.xg)} m` }, { x: p.x[i], lab: `x = ${fmt(p.x[i])} m` }, { x: p.L, lab: `l = ${p.L} m` }] : undefined });
    const linie: Bild = () => kranlinie({ L: p.L, A0: A0.FA, AL: AL.FA, B0: A0.FB, BL: AL.FB, x: p.x });
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1)} kN`)}, ${f(`F_2 = ${p.F2} kN`)}, ${f(`F_3 = ${p.F3} kN`)}, ${l(`l = ${p.L} m`)}, ${l(`${fmt(p.xg)} m`)} bis zur Brückenmitte`, 'die leeren Felder a) bis d), e) Zunahme pro m, f) was gleich bleibt'), teil('l42', p)],
      [`f) Such zuerst, was in jeder Zeile gleich bleibt. Die Lasten ändern sich nie, nur die Stellung. Also bleibt die <b>Summe</b> gleich: ${eq(`${f('F_A')} + ${f('F_B')} = ${p.F2} + ${p.F3} + ${fmt(p.F1)} = ${f(`${fmt(S)} kN`)}`)}`, D('l42', p)],
      [`a) In dieser Zeile steht ${f('F_B')} schon. Du brauchst keine Momente: ${eq(`${f('F_A')} = ${fmt(S)} kN − ${z(q[0].FB)} kN = ${f(`${z(q[0].FA)} kN`)}`)}`, mitZeilen(b(0, `F_A = ${z(q[0].FA)} kN`, `F_B = ${z(q[0].FB)} kN`), [`F_A = ${fmt(S)} kN − ${z(q[0].FB)} kN`, `F_A = ${z(q[0].FA)} kN`], { resultat: true })],
      [`c) Bei ${l(`x = ${fmt(p.x[2])} m`)} fehlen beide Werte. Jetzt brauchst du Momente. ${m('Drehpunkt')} in A: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_2')} · ${l(`${fmt(p.xg)} m`)} + (${f('F_1 + F_3')}) · ${l('x')}`)}`, b(2, 'F_A', 'F_B', true)],
      [`${eq(`${f('F_B')} = (${p.F2} · ${fmt(p.xg)} + ${fmt(K)} · ${fmt(p.x[2])}) kN·m : ${p.L} m = ${f(`${z(q[2].FB)} kN`)}`)}`, mitZeilen(b(2, 'F_A', `F_B = ${z(q[2].FB)} kN`, true), [`F_B = ${fmt(p.F2 * p.xg + K * p.x[2])} kN·m : ${p.L} m`, `F_B = ${z(q[2].FB)} kN`], { resultat: true })],
      [`b) Der Rest gehört A: ${eq(`${f('F_A')} = ${fmt(S)} kN − ${z(q[2].FB)} kN = ${f(`${z(q[2].FA)} kN`)}`)}`, mitZeilen(b(2, `F_A = ${z(q[2].FA)} kN`, `F_B = ${z(q[2].FB)} kN`), [`F_A = ${fmt(S)} kN − ${z(q[2].FB)} kN`, `F_A = ${z(q[2].FA)} kN`], { resultat: true })],
      [`d) Hier steht ${f('F_A')} schon, also wieder die Summe: ${eq(`${f('F_B')} = ${fmt(S)} kN − ${z(q[3].FA)} kN = ${f(`${z(q[3].FB)} kN`)}`)}`, mitZeilen(b(3, `F_A = ${z(q[3].FA)} kN`, `F_B = ${z(q[3].FB)} kN`), [`F_B = ${fmt(S)} kN − ${z(q[3].FA)} kN`, `F_B = ${z(q[3].FB)} kN`], { resultat: true })],
      [`e) 1 m weiter heisst: ${f(`${fmt(K)} kN`)} haben 1 m mehr Hebelarm. Geteilt durch ${l('l')}: ${eq(`${fmt(K)} kN · 1 m : ${p.L} m = ${f(`${z(K / p.L)} kN`)}`)}. Im Diagramm ist das die Steigung von ${f('F_B')}.`, linie],
      [`Kontrolle mit der Tabelle: Von ${fmt(p.x[2])} m bis ${fmt(p.x[3])} m sind es ${fmt(p.x[3] - p.x[2])} m. ${eq(`${z(q[2].FB)} + ${fmt(p.x[3] - p.x[2])} · ${fmt(K / p.L, 3)} = ${f(`${z(q[3].FB)} kN`)}`)}. Das passt zu d).`, mitZeilen(linie, [`${fmt(p.x[2])} m: F_B = ${z(q[2].FB)} kN`, `${fmt(p.x[3])} m: F_B = ${z(q[3].FB)} kN`])],
    ], { test: 'Bei Tabellen zuerst die Regel suchen, die in jeder Zeile gilt. Das spart viel Rechnen.' });
  },
};
