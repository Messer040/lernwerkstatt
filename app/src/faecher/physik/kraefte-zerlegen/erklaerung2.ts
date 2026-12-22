// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { el, txt } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ebene } from '../reibung/bilder';
import * as A from './bilder-ap';
import * as B from './bilder';
import * as Z from './erklaerung-bilder';
import { RB } from './rb';
import { knotenA, seilkraft } from './abgleich-ap';

const rad = (a: number) => (a * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;
const sin = (a: number) => Math.sin(rad(a)), cos = (a: number) => Math.cos(rad(a)), tan = (a: number) => Math.tan(rad(a));
const rbBild = (id: string, p: unknown): Bild => () => RB.find((t) => t.id === id)!.draw!(p as never);
const FN = f('F_N'), FG = f('F_G');

export const SCHRITTE: SchrittMap = {
  // ───────── rechtwinklig ─────────
  z13: (p) => {
    const Fu = fmt(p.FN * cos(p.be)), Fa = fmt(p.FN * sin(p.be)), n = `F_N = ${p.FN} N`;
    const b = (st: 0 | 1 | 2 | 3, o = {}) => Z.schraegstirn(p.be, st, { FN: n, ...o });
    const fertig = b(3, { Fu: `F_u = ${Fu} N`, Fa: `F_a = ${Fa} N` });
    return E([
      [gegGes(`${f(n)}, β = ${p.be}°`, `${f('Umfangskraft F_u')} und ${f('Axialkraft F_a')} in N`), b(0)],
      [`${FN} drückt rechtwinklig auf die schräge Zahnflanke. Darum steht ${FN} um β = ${p.be}° schräg zur Umfangsrichtung (gestrichelt).`, b(1)],
      [`${f('F_u')} zeigt in Umfangsrichtung. Nur sie dreht das Rad. ${f('F_u')} berührt den Winkel β: Ankathete, also cos.`, b(2)],
      [`${f('F_a')} zeigt in Achsrichtung und schliesst das Dreieck. Sie liegt β gegenüber: Gegenkathete, also sin.`, b(3)],
      [`Einsetzen: ${eq(`${f('F_u')} = ${p.FN} N · cos ${p.be}° = ${f(`${Fu} N`)}`)}`, mitZeilen(b(3, { Fu: `F_u = ${Fu} N` }), [`F_u = ${p.FN} N · cos ${p.be}°`, `F_u = ${Fu} N`], { resultat: true })],
      [`Einsetzen: ${eq(`${f('F_a')} = ${p.FN} N · sin ${p.be}° = ${f(`${Fa} N`)}`)}`, mitZeilen(fertig, [`F_a = ${p.FN} N · sin ${p.be}°`, `F_a = ${Fa} N`], { resultat: true })],
      [`Kontrolle mit Pythagoras: √(${Fu}² + ${Fa}²) ≈ ${fmt(p.FN)} N. Das ist wieder ${FN}. Und: ${f('F_a')} schiebt die Welle längs. Darum braucht es ein Axiallager.`, fertig],
    ], { falle: 'sin und cos vertauschen. β ist klein, darum muss F_u gross und F_a klein sein.' });
  },
  z18: (p) => {
    const F = fmt(p.F / cos(p.al), 2), falsch = fmt(p.F * cos(p.al), 2);
    const fs = [{ F: p.F / cos(p.al), a: -90 + p.al, lab: 'F_P' }, { F: p.F * tan(p.al), a: 180, lab: 'F_N' }];
    const b = () => B.diesel(p);
    const d = (o: { H?: string; G?: string }) => Z.dreieck(p.al, { A: `F = ${p.F} kN`, w: `α = ${p.al}°`, ...o }, { art: 'v' });
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)}, α = ${p.al}°. Der Lernende hat ${falsch} kN.`, `der Fehler und die richtige ${f('Pleuelkraft F_P')}`), nurBis(b, 'bauteil')],
      [`Prüfe zuerst: ${f('F')} drückt senkrecht. Die Pleuelstange nimmt ${f('F')} schräg auf. Kann sie dann weniger tragen als ${f('F')}? Nein.`, Z.weg(b, 'F_N = ?')],
      [`Zeichne das Kräftedreieck. ${f('F_P')} liegt in Richtung Pleuelstange. ${FN} ist waagrecht. Zusammen ergeben sie ${f('F')} (violett).`, Z.plan(fs, { R: 'F' })],
      [`${f('F')} berührt den Winkel α: Ankathete. ${f('F_P')} liegt dem rechten Winkel gegenüber: Hypotenuse, die längste Seite.`, d({ H: 'F_P = ?', G: 'F_N' })],
      [`Hier steckt der Fehler: Es gilt cos α = ${f('F')} : ${f('F_P')}. Nach ${f('F_P')} umgestellt heisst das <b>geteilt durch</b> cos α. Der Lernende hat multipliziert.`, mitZeilen(d({ H: 'F_P = ?', G: 'F_N' }), ['falsch: F_P = F · cos α', 'richtig: F_P = F : cos α'], { resultat: true })],
      [`Einsetzen: ${eq(`${f('F_P')} = ${p.F} kN : cos ${p.al}° = ${f(`${F} kN`)}`)}`, mitZeilen(d({ H: `F_P = ${F} kN`, G: 'F_N' }), [`F_P = ${p.F} kN : ${fmt(cos(p.al), 3)}`, `F_P = ${F} kN`], { resultat: true })],
      [`Kontrolle: ${F} kN · cos ${p.al}° = ${p.F} kN. Und ${F} kN ist grösser als ${p.F} kN, wie es bei der Hypotenuse sein muss.`, tausche(b, ['F_P = ?', `F_P = ${F} kN`], ['F_N = ?', 'F_N'])],
    ], { falle: 'Die gegebene Kraft ist hier die Kathete, nicht die Hypotenuse. Dann wird geteilt.' });
  },
  z17: (p) => {
    const F = (2 * p.M * 1000) / p.d, N = F / cos(p.be), a = F * tan(p.be), Fu = fmt(F), FNt = fmt(N), Fa = fmt(a);
    const rm = (o: { r?: string; Fu?: string }) => Z.radMoment({ M: `M = ${p.M} N·m`, ...o });
    const b = (st: 1 | 2 | 3, o = {}) => Z.schraegstirn(p.be, st, { FN: 'F_N = ?', Fu: `F_u = ${Fu} N`, ...o });
    const fertig = b(3, { FN: `F_N = ${FNt} N`, Fa: `F_a = ${Fa} N` });
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d = ${p.d} mm`)}, β = ${p.be}°`, `a) ${f('F_u')}, b) ${FN}, c) ${f('F_a')} in N`), rm({})],
      [`a) Das ${m('Drehmoment')} wirkt am Zahn mit dem Hebelarm ${l(`r = d : 2 = ${p.d / 2} mm`)}. Nicht mit dem ganzen Durchmesser.`, rm({ r: `r = ${p.d / 2} mm`, Fu: 'F_u = ?' })],
      [`Einheit anpassen: d steht in mm. Also auch ${m('M')} in N·mm: ${p.M} N·m · 1000 = ${m(`${fmt(p.M * 1000)} N·mm`)}.`, mitZeilen(rm({ r: `r = ${p.d / 2} mm`, Fu: 'F_u = ?' }), [`M = ${p.M} N·m · 1000 = ${fmt(p.M * 1000)} N·mm`])],
      [`Einsetzen: ${eq(`${f('F_u')} = 2 · ${m(`${fmt(p.M * 1000)} N·mm`)} : ${l(`${p.d} mm`)} = ${f(`${Fu} N`)}`)}`, mitZeilen(rm({ r: `r = ${p.d / 2} mm`, Fu: `F_u = ${Fu} N` }), [`F_u = 2 · ${fmt(p.M * 1000)} N·mm : ${p.d} mm`, `F_u = ${Fu} N`], { resultat: true })],
      [`b) Jetzt auf den Radumfang schauen. ${FN} steht rechtwinklig auf der schrägen Flanke. ${f('F_u')} ist ihr Anteil in Umfangsrichtung: Ankathete zu β.`, b(2)],
      [`${FN} ist die Hypotenuse. cos β = ${f('F_u')} : ${FN}, also teilen: ${eq(`${FN} = ${Fu} N : cos ${p.be}° = ${f(`${FNt} N`)}`)}`, mitZeilen(b(2, { FN: `F_N = ${FNt} N` }), [`F_N = ${Fu} N : cos ${p.be}°`, `F_N = ${FNt} N`], { resultat: true })],
      [`c) ${f('F_a')} liegt β gegenüber, ${f('F_u')} liegt an: tan. ${eq(`${f('F_a')} = ${Fu} N · tan ${p.be}° = ${f(`${Fa} N`)}`)}`, mitZeilen(fertig, [`F_a = ${Fu} N · tan ${p.be}°`, `F_a = ${Fa} N`], { resultat: true })],
      [`Kontrolle: √(${Fu}² + ${Fa}²) ≈ ${FNt} N. Das ist ${FN}. ${m('M')} rückwärts: ${Fu} N · ${fmt(p.d / 2000, 3)} m ≈ ${p.M} N·m.`, fertig],
    ], { falle: 'Den Durchmesser als Hebelarm nehmen. Dann wird F_u nur halb so gross.' });
  },
  z24: (p) => {
    const N = p.FG * cos(p.al), H = p.FG * sin(p.al), Nt = fmt(N, 1), Ht = fmt(H, 1), lt = fmt(N / 10, 1);
    const b = (comp: boolean, o: { FN?: string; FH?: string } = {}): Bild => () => ebene({ al: p.al }, { FG: `F_G = ${p.FG} N`, al: `α = ${p.al}°`, ...(comp ? { comp: [78 * sin(p.al), 78 * cos(p.al)] as [number, number] } : {}), ...o });
    const fs = [{ F: N, a: -90 + p.al, lab: 'F_N' }, { F: H, a: 180 + p.al, lab: 'F_H' }];
    const plan = (a: string, c: string, n?: number, Mk?: number) => Z.plan([{ ...fs[0], lab: a }, { ...fs[1], lab: c }], { R: 'F_G', n, Mk, winkel: n ? [] : [[0, 'α']], titel: 'Krafteck' });
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, α = ${p.al}°, M_k = 10 N/mm`, `a) ${FN}, b) ${f('F_H')}, c) ${l('Pfeillänge l_1')} von ${FN}`), b(false)],
      [`Der Körper drückt rechtwinklig auf die Ebene (${FN}) und will hinunterrutschen (${f('F_H')}, parallel zur Ebene). Beides kommt von ${FG}.`, b(true)],
      [`Krafteck: Zuerst ${FN} zeichnen, rechtwinklig zur Ebene.`, plan('F_N', 'F_H', 1)],
      [`${f('F_H')} anhängen, parallel zur Ebene. ${FG} schliesst ab (violett). Zwischen ${FG} und ${FN} liegt α, gleich gross wie die Neigung.`, plan('F_N', 'F_H')],
      [`a) ${FN} berührt α: Ankathete, also cos. ${eq(`${FN} = ${p.FG} N · cos ${p.al}° = ${f(`${Nt} N`)}`)}`, mitZeilen(b(true, { FN: `F_N = ${Nt} N` }), [`F_N = ${p.FG} N · cos ${p.al}°`, `F_N = ${Nt} N`], { resultat: true })],
      [`b) ${f('F_H')} liegt α gegenüber, also sin. ${eq(`${f('F_H')} = ${p.FG} N · sin ${p.al}° = ${f(`${Ht} N`)}`)}`, mitZeilen(b(true, { FN: `F_N = ${Nt} N`, FH: `F_H = ${Ht} N` }), [`F_H = ${p.FG} N · sin ${p.al}°`, `F_H = ${Ht} N`], { resultat: true })],
      [`c) 1 mm Pfeil bedeutet 10 N. ${eq(`${l('l_1')} = ${Nt} N : 10 N/mm = ${l(`${lt} mm`)}`)}`, mitZeilen(plan(`F_N: ${lt} mm`, 'F_H', undefined, 10), [`l_1 = ${Nt} N : 10 N/mm`, `l_1 = ${lt} mm`], { resultat: true })],
      [`Kontrolle: √(${Nt}² + ${Ht}²) ≈ ${p.FG} N. Das ist ${FG}. Bei α unter 45° muss ${FN} grösser sein als ${f('F_H')}. Stimmt.`, plan(`F_N = ${Nt} N`, `F_H = ${Ht} N`)],
    ]);
  },
  z29: (p) => {
    const S = fmt(p.FG * tan(p.al)), N = fmt(p.FG / cos(p.al)), Sp = fmt(p.FG * sin(p.al)), q = A.fassLage(p.al);
    const b = (n: number, par = false): Bild => dazu(() => A.fassRampe(p.al), (s) => {
      s.setAttribute('viewBox', '0 0 640 412'); s.dataset.blatt = '640 412'; // Platz für die Winkelangabe unten
      const g = el('g'); s.append(g);
      if (n > 0) A.pfeil(g, q.M[0], q.M[1], -90, 110, 'F_G');
      if (n > 1) A.pfeil(g, q.P[0], q.P[1], 90 + p.al, 135, 'F_N', -40, -4);
      if (n > 2 && !par) A.pfeil(g, q.Q[0], q.Q[1], 0, 75, 'F_S', -36, -12);
    });
    const fs = (a: string, c: string, d: string) => [{ F: p.FG, a: -90, lab: a }, { F: p.FG * tan(p.al), a: 0, lab: c }, { F: p.FG / cos(p.al), a: 90 + p.al, lab: d }];
    const par = [{ F: p.FG, a: -90, lab: `F_G = ${p.FG} N` }, { F: p.FG * sin(p.al), a: p.al, lab: `F_S = ${Sp} N` }, { F: p.FG * cos(p.al), a: 90 + p.al, lab: 'F_N' }];
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, α = ${p.al}°, Rampe glatt, Seil waagrecht`, `a) alle Kräfte, b) ${f('F_S')}, c) ${FN}, d) ${f('F_S')} bei Seil parallel zur Rampe`), b(0)],
      [`a) Frage: Welcher Körper wirkt auf das Fass? Erstens die Erde. ${FG} zeigt immer senkrecht nach unten.`, b(1)],
      [`Zweitens die Rampe. Sie ist glatt. Darum drückt sie nur rechtwinklig zur Fläche: ${FN}.`, b(2)],
      [`Drittens das Seil. Es kann nur ziehen, und zwar in Seilrichtung: ${f('F_S')} waagrecht nach rechts.`, b(3)],
      [`Das Fass ist in Ruhe. Die drei Pfeile geben ein geschlossenes Dreieck. ${FG} und ${f('F_S')} stehen rechtwinklig. Zwischen ${FG} und ${FN} liegt α.`, Z.plan(fs('F_G', 'F_S', 'F_N'), { winkel: [[0, 'α']] })],
      [`b) ${f('F_S')} liegt α gegenüber, ${FG} liegt an: tan. ${eq(`${f('F_S')} = ${p.FG} N · tan ${p.al}° = ${f(`${S} N`)}`)}`, mitZeilen(Z.plan(fs(`F_G = ${p.FG} N`, `F_S = ${S} N`, 'F_N'), { winkel: [[0, 'α']] }), [`F_S = ${p.FG} N · tan ${p.al}°`, `F_S = ${S} N`], { resultat: true })],
      [`c) ${FN} ist die Hypotenuse, also teilen: ${eq(`${FN} = ${p.FG} N : cos ${p.al}° = ${f(`${N} N`)}`)}. Das Seil drückt das Fass zusätzlich an die Rampe.`, mitZeilen(Z.plan(fs(`F_G = ${p.FG} N`, `F_S = ${S} N`, `F_N = ${N} N`)), [`F_N = ${p.FG} N : cos ${p.al}°`, `F_N = ${N} N`], { resultat: true })],
      [`d) Zieht das Seil parallel zur Rampe, steht ${f('F_S')} rechtwinklig auf ${FN}. Jetzt ist ${FG} die Hypotenuse: ${eq(`${f('F_S')} = ${p.FG} N · sin ${p.al}° = ${f(`${Sp} N`)}`)}`, mitZeilen(Z.plan(par, { winkel: [[0, 'α']] }), [`F_S = ${p.FG} N · sin ${p.al}°`, `F_S = ${Sp} N`], { resultat: true })],
      [`Kontrolle b) und c): √(${N}² − ${S}²) ≈ ${p.FG} N = ${FG}. Und d): Parallel braucht es weniger Kraft, ${Sp} N statt ${S} N.`, Z.plan(fs(`F_G = ${p.FG} N`, `F_S = ${S} N`, `F_N = ${N} N`), { winkel: [[0, 'α']] })],
    ], { falle: 'Die Formeln F_H = F_G · sin α und F_N = F_G · cos α sind hier falsch. Sie gelten nur ohne waagrechte Kraft.' });
  },
  z31: (p) => {
    const G = p.m * 9.81, y = G - p.FN, F = y / sin(p.al), Gt = fmt(G, 1), yt = fmt(y, 1), Ft = fmt(F), xt = fmt(F * cos(p.al));
    const h = (o = {}) => Z.handwagen(p.al, o), n = `F_N = ${p.FN} N`, gt = `F_G = ${Gt} N`;
    const d = (t: { A?: string; G?: string; H?: string }) => Z.dreieck(p.al, { ...t, w: `${p.al}°` }, { hell: ['A', 'G'] });
    return E([
      [gegGes(`m = ${p.m} kg, ${f(n)}, α = ${p.al}°, g = 9,81 m/s²`, `a) ${f('F_y')}, b) ${f('F')}, c) ${f('F_x')} in N`), h()],
      [`Skizze: ${FG} zieht nach unten. Die Waage drückt mit ${FN} nach oben. Die Deichsel zieht mit ${f('F')} schräg nach oben.`, h({ FG: 'F_G', FN: n, F: 'F = ?' })],
      [`Gewichtskraft zuerst: ${eq(`${FG} = ${p.m} kg · 9,81 m/s² = ${f(`${Gt} N`)}`)}. Die Waage zeigt weniger. Den Rest trägt die Deichsel.`, mitZeilen(h({ FG: gt, FN: n, F: 'F = ?' }), [`F_G = ${p.m} kg · 9,81 m/s² = ${Gt} N`])],
      [`a) Senkrecht ist Gleichgewicht: ${FN} + ${f('F_y')} = ${FG}. ${eq(`${f('F_y')} = ${Gt} N − ${p.FN} N = ${f(`${yt} N`)}`)}`, mitZeilen(Z.waage(G, [{ F: p.FN, lab: n }, { F: y, lab: `F_y = ${yt} N` }], gt), [`F_y = ${Gt} N − ${p.FN} N`, `F_y = ${yt} N`], { resultat: true })],
      [`b) ${f('F_y')} liegt dem Winkel gegenüber: Gegenkathete. ${f('F')} ist die Hypotenuse. sin α = ${f('F_y')} : ${f('F')}, also teilen.`, d({ A: 'F_x', G: `F_y = ${yt} N`, H: 'F = ?' })],
      [`Einsetzen: ${eq(`${f('F')} = ${yt} N : sin ${p.al}° = ${f(`${Ft} N`)}`)}`, mitZeilen(d({ A: 'F_x', G: `F_y = ${yt} N`, H: `F = ${Ft} N` }), [`F = ${yt} N : sin ${p.al}°`, `F = ${Ft} N`], { resultat: true })],
      [`c) Vorwärts zieht nur die waagrechte Teilkraft. Sie berührt den Winkel: cos. ${eq(`${f('F_x')} = ${Ft} N · cos ${p.al}° = ${f(`${xt} N`)}`)}`, mitZeilen(d({ A: `F_x = ${xt} N`, G: `F_y = ${yt} N`, H: `F = ${Ft} N` }), [`F_x = ${Ft} N · cos ${p.al}°`, `F_x = ${xt} N`], { resultat: true })],
      [`Kontrolle: √(${xt}² + ${yt}²) ≈ ${Ft} N. Das ist ${f('F')}. Senkrecht: ${p.FN} N + ${yt} N = ${Gt} N. Stimmt.`, h({ FG: 'F_G', FN: 'F_N', F: `F = ${Ft} N` })],
    ], { falle: 'F_N für die Zugkraft halten. Die Waage zeigt nur, was die Deichsel nicht trägt.' });
  },

  // ───────── symmetrisch ─────────
  z12: (p) => {
    const h = p.w / 2, N = p.F / (2 * sin(h)), Nt = fmt(N, 3), Ft = fmt(p.F), b = () => B.vFuehrung(p);
    const fs = [{ F: p.F, a: -90, lab: `F = ${Ft} kN` }, { F: N, a: h, lab: 'F_N1' }, { F: N, a: 180 - h, lab: 'F_N2' }];
    const fertig = tausche(b, ['F_N1 = ?', `F_N1 = ${Nt} kN`], ['F_N2 = ?', `F_N2 = ${Nt} kN`]);
    const d = (H: string) => Z.dreieck(h, { G: `F : 2 = ${fmt(p.F / 2)} kN`, A: 'waagrecht', H, w: `${h}°` }, { hell: ['A'] });
    return E([
      [gegGes(`${f(`F = ${Ft} kN`)}, Öffnungswinkel ${p.w}°`, `${f('F_N1')} und ${f('F_N2')} in kN`), nurBis(b, 'bauteil')],
      [`Der Schlitten drückt mit ${f('F')} nach unten. Er liegt nur auf den zwei schrägen Flächen auf. Dort drückt das Bett zurück.`, Z.weg(b, 'F_N1 = ?', 'F_N2 = ?')],
      [`Jede ${f('Normalkraft')} steht rechtwinklig auf ihrer Fläche. Links und rechts ist alles gleich. Darum gilt ${f('F_N1')} = ${f('F_N2')}.`, b],
      [`Krafteck: ${f('F')} nach unten, dann ${f('F_N1')} schräg nach oben anhängen.`, Z.plan(fs, { n: 2 })],
      [`${f('F_N2')} schliesst das Dreieck. Beide zusammen heben ${f('F')} auf.`, Z.plan(fs)],
      [`Die Fläche steht ${h}° zur Senkrechten. Darum steht ihre Normalkraft ${h}° zur Waagrechten. Der senkrechte Anteil ist die Gegenkathete: F_N · sin ${h}°.`, d('F_N = ?')],
      [`Jeder senkrechte Anteil trägt die halbe Kraft: ${eq(`${f('F_N1')} = ${f('F_N2')} = ${Ft} kN : (2 · sin ${h}°) = ${f(`${Nt} kN`)}`)}`, mitZeilen(d(`F_N = ${Nt} kN`), [`F_N = ${Ft} kN : (2 · sin ${h}°)`, `F_N = ${Nt} kN`], { resultat: true })],
      [`Kontrolle: 2 · ${Nt} kN · sin ${h}° ≈ ${Ft} kN. Das ist wieder ${f('F')}. Die Normalkräfte zusammen sind grösser als ${f('F')}. Darum reibt eine V-Führung stärker als eine flache.`, fertig],
    ], { falle: `F einfach halbieren (${fmt(p.F / 2)} kN). Das stimmt nur, wenn die Normalkräfte senkrecht stehen.` });
  },
  z26: (p) => {
    const G = p.m * 9.81, h = p.g / 2, F = G / (2 * cos(h)), Gt = fmt(G, 2), Ft = fmt(F, 2), ht = fmt(h, 1), b = rbBild('z26', p);
    const fs = [{ F: G, a: -90, lab: 'F_G' }, { F, a: 90 - h, lab: 'F' }, { F, a: 90 + h, lab: 'F' }];
    const mS = tausche(b, ['F_S = ?', `F_S = ${Gt} kN`]);
    const d = (H: string) => Z.dreieck(h, { A: `F_G : 2 = ${fmt(G / 2, 2)} kN`, G: 'waagrecht', H, w: `${ht}°` }, { art: 'auf', hell: ['G'] });
    return E([
      [gegGes(`m = ${fmt(p.m)} t, γ = ${p.g}°, g = 9,81 m/s²`, `a) ${f('F_S')} im Baggerseil, b) ${f('F')} je Kettenstrang in kN`), nurBis(b, 'bauteil')],
      [`a) Das Baggerseil trägt alles allein. Es ist senkrecht. Darum gilt ${f('F_S')} = ${FG} = m · g.`, Z.weg(b, 'F = ?')],
      [`Einheit anpassen: ${fmt(p.m)} t = ${fmt(p.m * 1000)} kg. ${eq(`${f('F_S')} = ${fmt(p.m * 1000)} kg · 9,81 m/s² = ${fmt(G * 1000)} N = ${f(`${Gt} kN`)}`)}`, mitZeilen(Z.weg(mS, 'F = ?'), [`F_S = ${fmt(p.m * 1000)} kg · 9,81 m/s²`, `F_S = ${Gt} kN`], { resultat: true })],
      [`b) Am Rohr ziehen zwei gleiche Stränge schräg nach oben. Krafteck: ${FG} nach unten, dann die zwei Kräfte ${f('F')} in Strangrichtung.`, Z.plan(fs)],
      [`Jeder Strang steht nur γ : 2 = ${ht}° zur Senkrechten. Er trägt mit seinem senkrechten Anteil die halbe Last. Das ist die Ankathete: cos.`, d('F = ?')],
      [`Umstellen: ${f('F')} · cos ${ht}° = ${FG} : 2. Auf beiden Seiten durch cos ${ht}° teilen.`, mitZeilen(d('F = ?'), ['F · cos(γ : 2) = F_G : 2', 'F = F_G : (2 · cos(γ : 2))'])],
      [`Einsetzen: ${eq(`${f('F')} = ${Gt} kN : (2 · cos ${ht}°) = ${f(`${Ft} kN`)}`)}`, mitZeilen(d(`F = ${Ft} kN`), [`F = ${Gt} kN : (2 · cos ${ht}°)`, `F = ${Ft} kN`], { resultat: true })],
      [`Kontrolle: 2 · ${Ft} kN · cos ${ht}° ≈ ${Gt} kN. Jeder Strang trägt mehr als die halbe Last (${fmt(G / 2, 2)} kN), weil er schräg zieht.`, tausche(mS, ['F = ?', `F = ${Ft} kN`])],
    ]);
  },
  z27: (p) => {
    const h = p.a / 2, F1 = p.Fr / (2 * cos(h)), Ft = fmt(F1, 2), b = rbBild('z27', p);
    const d = (H: string) => Z.dreieck(h, { A: `F_r : 2 = ${fmt(p.Fr / 2)} kN`, G: 'waagrecht', H, w: `α : 2 = ${h}°` }, { art: 'v', hell: ['G'] });
    const fs = [{ F: p.Fr, a: 90, lab: `F_r = ${p.Fr} kN` }, { F: F1, a: -90 + h, lab: 'F_1' }, { F: F1, a: -90 - h, lab: 'F_1' }];
    return E([
      [gegGes(`${f(`F_r = ${p.Fr} kN`)}, α = ${p.a}°`, `a) der richtige Ansatz, b) ${f('F_1')} in kN`), Z.weg(b, 'F_1 = ?')],
      [`Schau auf den Haken. Oben zieht ${f('F_r')}. Unten ziehen zwei gleiche Stränge mit ${f('F_1')} schräg nach unten.`, Z.plan(fs, { titel: 'Krafteck am Haken' })],
      [`Der ganze Winkel α liegt zwischen den Strängen. Ein Strang steht nur α : 2 = ${h}° zur Senkrechten. Darum fällt jeder Ansatz mit ${p.a}° weg.`, hebe(b, `${p.a}°`)],
      [`a) Der senkrechte Anteil berührt den Winkel ${h}°. Das ist die Ankathete, also cos und nicht sin. Er trägt die Hälfte von ${f('F_r')}.`, d('F_1 = ?')],
      [`Umstellen: ${f('F_1')} · cos ${h}° = ${f('F_r')} : 2. Durch cos teilen gibt den Ansatz ${eq(`${f('F_1')} = ${f('F_r')} : (2 · cos ${h}°)`)}`, mitZeilen(d('F_1 = ?'), [`F_1 · cos ${h}° = F_r : 2`, `F_1 = F_r : (2 · cos ${h}°)`], { resultat: true })],
      [`b) Einsetzen: ${eq(`${f('F_1')} = ${p.Fr} kN : (2 · cos ${h}°) = ${f(`${Ft} kN`)}`)}`, mitZeilen(d(`F_1 = ${Ft} kN`), [`F_1 = ${p.Fr} kN : (2 · cos ${h}°)`, `F_1 = ${Ft} kN`], { resultat: true })],
      [`Kontrolle: 2 · ${Ft} kN · cos ${h}° ≈ ${p.Fr} kN. ${p.a === 120 ? 'Bei 120° ist jede Strangkraft so gross wie F_r.' : 'Jeder Strang zieht mehr als die Hälfte von F_r.'}`, tausche(b, ['F_1 = ?', `F_1 = ${Ft} kN`])],
    ], { falle: 'Den Ansatz nur nach dem Aussehen wählen. Zeichne das kleine Dreieck, dann siehst du cos oder sin.' });
  },
  z28: (p) => {
    const g = `F_G = ${p.F} N`, s = (a: number, t = true) => Z.schnuere(a, { FG: g, FS: t ? `F_S = ${fmt(a ? seilkraft(p.F, a) : p.F / 2, 2)} N` : undefined });
    const d = Z.dreieck(30, { A: 'F_G : 2', G: 'waagrecht', H: 'F_S', w: 'α : 2' }, { art: 'auf', hell: ['G'] });
    const r = (a: number) => fmt(seilkraft(p.F, a), 2);
    const z = (a: number) => mitZeilen(s(a), [`F_S = ${p.F} N : (2 · cos ${a / 2}°) = ${r(a)} N`], { resultat: true });
    return E([
      [gegGes(`${f(g)}, α = 60°, 90°, 120° und 170°`, `die Anzeige ${f('F_S')} je Kraftmesser in N und was auffällt`), s(0)],
      [`Bei 0° hängen beide Schnüre senkrecht. Jede trägt einfach die Hälfte: ${fmt(p.F / 2)} N.`, mitZeilen(s(0), [`F_S = ${p.F} N : 2 = ${fmt(p.F / 2)} N`])],
      [`Ziehst du die Schnüre auseinander, stehen sie α : 2 schräg. Nur der senkrechte Anteil trägt. Das ist die Ankathete: ${f('F_S')} · cos(α : 2) = ${FG} : 2.`, d],
      [`α = 60°, also α : 2 = 30°: ${eq(`${f('F_S')} = ${p.F} N : (2 · cos 30°) = ${f(`${r(60)} N`)}`)}`, z(60)],
      [`α = 90°, also α : 2 = 45°: ${eq(`${f('F_S')} = ${p.F} N : (2 · cos 45°) = ${f(`${r(90)} N`)}`)}`, z(90)],
      [`α = 120°, also α : 2 = 60°: cos 60° = 0,5. ${eq(`${f('F_S')} = ${p.F} N : (2 · 0,5) = ${f(`${r(120)} N`)}`)}. Das ist genau die ganze Last.`, z(120)],
      [`α = 170°, also α : 2 = 85°: ${eq(`${f('F_S')} = ${p.F} N : (2 · cos 85°) = ${f(`${r(170)} N`)}`)}`, z(170)],
      ['Trage die Werte auf. Zuerst steigt die Kurve kaum, gegen 180° sehr steil. Sie wächst also nicht gleichmässig.', () => A.kurve(p.F, [0, 60, 90, 120])],
      ['Das fällt auf: Bei 120° zeigt jeder Kraftmesser die ganze Last. Über 120° zeigt jeder mehr als die ganze Last.', hebe(() => A.kurve(p.F, [0, 60, 90, 120]), 'ganze Last')],
    ], { falle: 'Den ganzen Winkel α in den Kosinus einsetzen. Eine Schnur steht nur um α : 2 schräg.' });
  },

  // ───────── flach ─────────
  z15: (p) => {
    const F1 = (a: number) => fmt(p.F / (2 * sin(a)), 2), Fs = (a: number) => fmt(p.F / (2 * tan(a)), 2);
    const b = (a: number): Bild => dazu(Z.weg(() => B.kniehebel({ F: p.F, al: a }), 'α'), (s) => { txt(s, 320, 84, `α = ${a}°`, { 'font-size': 18, 'text-anchor': 'middle' }); Z.gross(s, 17); });
    const N = p.F / (2 * sin(10));
    const fs = [{ F: p.F, a: 90, lab: 'F' }, { F: N, a: -10, lab: 'F_1 (Hebel 1)' }, { F: N, a: 190, lab: 'F_1 (Hebel 2)' }];
    const d = (t: { H: string; A: string }, w = 'α') => Z.dreieck(10, { G: 'F : 2', ...t, w }, {});
    const fall = (a: number): [string, Bild] => [
      `α = ${a}°: ${eq(`${f('F₁')} = ${p.F} kN : (2 · sin ${a}°) = ${f(`${F1(a)} kN`)}`)} und ${eq(`${f('F_s')} = ${F1(a)} kN · cos ${a}° = ${f(`${Fs(a)} kN`)}`)}`,
      mitZeilen(tausche(b(a), ['F_s = ?', 'F_s']), [`F_1 = ${p.F} kN : (2 · sin ${a}°) = ${F1(a)} kN`, `F_s = ${F1(a)} kN · cos ${a}° = ${Fs(a)} kN`], { resultat: true }),
    ];
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)}, α = 10°, 5° und 2°`, `${f('F₁')} in den Kniehebeln und ${f('Schliesskraft F_s')} in kN`), nurBis(b(10), 'bauteil')],
      [`Der Kolben drückt das Gelenk mit ${f('F')} nach oben. Die zwei Hebel sperren sich dagegen. Beide werden gedrückt.`, Z.weg(b(10), 'F_s = ?')],
      [`Gelenk freimachen: ${f('F')} nach oben. Jeder Hebel drückt mit ${f('F₁')} fast waagrecht zurück. Das Dreieck ist sehr flach, darum ist ${f('F₁')} viel grösser als ${f('F')}.`, Z.plan(fs, { titel: 'Krafteck am Gelenk (α = 10°)' })],
      [`Ein Hebel allein: Er nimmt senkrecht ${f('F')} : 2 auf. Das liegt α gegenüber, also sin: ${f('F₁')} · sin α = ${f('F')} : 2.`, d({ H: 'F_1 = ?', A: 'F_s = ?' })],
      [`Der waagrechte Anteil schiebt das Werkzeug zu. Er liegt an α an, also cos: ${f('F_s')} = ${f('F₁')} · cos α.`, hebe(b(10), 'F_s = ?')],
      fall(10), fall(5), fall(2),
      [`Kontrolle rückwärts für 10°: 2 · ${Fs(10)} kN · tan 10° ≈ ${p.F} kN = ${f('F')}. Und: Von 10° auf 5° verdoppelt sich ${f('F_s')} etwa. Je flacher, desto grösser.`, mitZeilen(tausche(b(10), ['F_s = ?', 'F_s']), [`2 · ${Fs(10)} kN · tan 10° ≈ ${p.F} kN`])],
    ], { falle: 'cos statt sin für F₁ nehmen. Dann wird F₁ kleiner als F. Bei einem flachen Hebel muss F₁ riesig sein.' });
  },
  z20: (p) => {
    const w = deg(Math.asin(p.FG / (2 * p.Fmax))), wt = fmt(w, 1), q = fmt(p.FG / (2 * p.Fmax), 3);
    const b = () => B.leine({ al: w }, { FG: `F_G = ${p.FG} N`, FS: `F_max = ${p.Fmax} N`, alTxt: 'α = ?' });
    const fs = [{ F: p.FG, a: -90, lab: `F_G` }, { F: p.Fmax, a: w, lab: 'F_max' }, { F: p.Fmax, a: 180 - w, lab: 'F_max' }];
    const d = (t: string) => Z.dreieck(w, { G: `F_G : 2 = ${p.FG / 2} N`, A: 'waagrecht', H: `F_max = ${p.Fmax} N`, w: t }, { hell: ['A'] });
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, ${f(`F_max = ${p.Fmax} N`)}`, 'der kleinste Winkel α, bei dem die Leine noch hält'), Z.weg(b, `F_max = ${p.Fmax} N`)],
      [`Umgekehrte Frage: Die Seilkraft ist bekannt, der Winkel fehlt. Die Leine darf höchstens mit ${f('F_max')} ziehen. Das ist der Grenzfall.`, hebe(b, `F_max = ${p.Fmax} N`)],
      [`Am Knoten ziehen beide Hälften schräg nach oben. Krafteck: ${FG} nach unten, dann zweimal ${f('F_max')}.`, Z.plan(fs)],
      [`Eine Hälfte trägt senkrecht ${FG} : 2 = ${p.FG / 2} N. Das liegt α gegenüber. ${f('F_max')} ist die Hypotenuse. Also sin α.`, d('α = ?')],
      [`Umstellen: ${f('F_max')} · sin α = ${FG} : 2. Durch ${f('F_max')} teilen, dann steht sin α allein.`, mitZeilen(d('α = ?'), ['F_max · sin α = F_G : 2', 'sin α = F_G : (2 · F_max)'])],
      [`Einsetzen: ${eq(`sin α = ${p.FG} N : (2 · ${p.Fmax} N) = ${q}`)}`, mitZeilen(d('α = ?'), [`sin α = ${p.FG} N : ${2 * p.Fmax} N = ${q}`])],
      [`Mit sin⁻¹ am Taschenrechner: ${eq(`α = <b>${wt}°</b>`)}`, mitZeilen(tausche(b, ['α = ?', `α = ${wt}°`]), [`α = sin⁻¹(${q})`, `α = ${wt}°`], { resultat: true })],
      [`Kontrolle: 2 · ${p.Fmax} N · sin ${wt}° ≈ ${p.FG} N = ${FG}. Hängt die Leine weniger durch als ${wt}°, wird ${f('F_max')} überschritten.`, tausche(b, ['α = ?', `α = ${wt}°`])],
    ], { falle: 'Den Faktor 2 vergessen. Zwei Leinenhälften teilen sich die Last.' });
  },
  z21: (p) => {
    const S = (a: number) => fmt(p.FG / (2 * sin(a))), b = (a: number, t: string): Bild => () => B.leine({ al: a, FG: p.FG }, { FS: t });
    const F = (a: number) => p.FG / (2 * sin(a)), fs = (a: number) => [{ F: p.FG, a: -90, lab: 'F_G' }, { F: F(a), a, lab: 'F_S' }, { F: F(a), a: 180 - a, lab: 'F_S' }];
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, vorher α = ${p.a1}°, nachher α = ${p.a2}°`, `a) wie sich ${f('F_S')} ändert, b) ${f('F_S')} nachher in N`), Z.weg(b(p.a1, 'F_S = ?'), 'F_S = ?')],
      [`Was bleibt gleich? Die Last ${FG}. Was ändert sich? Nur der Winkel. Er liegt zwischen Leine und Waagrechter.`, b(p.a1, 'F_S = ?')],
      [`Vorher: Das Krafteck ist sehr flach. ${FG} ist kurz, die Seilkräfte sind lang. ${eq(`${f('F_S')} = ${p.FG} N : (2 · sin ${p.a1}°) = ${S(p.a1)} N`)}`, mitZeilen(Z.plan(fs(p.a1), { titel: `Krafteck vorher (${p.a1}°)` }), [`F_S = ${p.FG} N : (2 · sin ${p.a1}°) = ${S(p.a1)} N`])],
      [`Nach dem Lockern hängt die Leine tiefer. Sie zieht steiler nach oben. So trägt sie die Last mit weniger Kraft.`, b(p.a2, 'F_S = ?')],
      [`b) Nachher: ${eq(`${f('F_S')} = ${p.FG} N : (2 · sin ${p.a2}°) = ${f(`${S(p.a2)} N`)}`)}`, mitZeilen(Z.plan(fs(p.a2), { titel: `Krafteck nachher (${p.a2}°)` }), [`F_S = ${p.FG} N : (2 · sin ${p.a2}°)`, `F_S = ${S(p.a2)} N`], { resultat: true })],
      [`a) Vergleichen: ${S(p.a2)} N : ${S(p.a1)} N ≈ ${fmt(F(p.a2) / F(p.a1), 2)}. Die Kraft wird also etwa halb so gross.`, b(p.a2, `F_S = ${S(p.a2)} N`)],
      [`Kontrolle: Bei kleinen Winkeln verdoppelt sich sin α fast genau, wenn sich α verdoppelt: ${fmt(sin(p.a1), 3)} wird ${fmt(sin(p.a2), 3)}. sin α steht im Nenner, also halbiert sich ${f('F_S')}.`, mitZeilen(b(p.a2, `F_S = ${S(p.a2)} N`), [`sin ${p.a1}° = ${fmt(sin(p.a1), 3)}, sin ${p.a2}° = ${fmt(sin(p.a2), 3)}`])],
    ], { falle: 'Denken: mehr Durchhang gibt mehr Kraft. Es ist umgekehrt. Straff gespannt ist gefährlich.' });
  },

  // ───────── streben ─────────
  z14: (p) => {
    const t = tan(p.al), NA = fmt(p.FG * t, 2), NB = fmt(p.FG / cos(p.al), 2), g = `F_G = ${p.FG} kN`;
    const fb = (a: string, b: string, c: string) => [{ F: p.FG, a: -90, lab: a }, { F: p.FG * t, a: 0, lab: b }, { F: p.FG / cos(p.al), a: 90 + p.al, lab: c }];
    const fk = [{ F: p.FG / cos(p.al), a: -90 + p.al, lab: `F_NB = ${NB} kN` }, { F: p.FG, a: 90, lab: 'F_NC' }, { F: p.FG * t, a: 180, lab: 'F' }];
    const b = () => B.keil(p);
    return E([
      [gegGes(`${f(g)}, α = ${p.al}°, keine Reibung`, `a) ${f('F_NA')} und ${f('F_NB')}, b) ${f('F_NC')} und ${f('F')} in kN`), nurBis(b, 'bauteil')],
      [`Es sind zwei Körper. Mache einen nach dem andern frei. Zuerst die Baugruppe, denn dort ist ${FG} bekannt.`, Z.keilFrei(p.al, 'bau', [g])],
      [`Der Keil drückt von unten: ${f('F_NB')} rechtwinklig zur Keilfläche. Die Fläche ist um α geneigt. Darum steht ${f('F_NB')} um α schräg zur Senkrechten.`, Z.keilFrei(p.al, 'bau', [g, 'F_NB'])],
      [`${f('F_NB')} drückt auch etwas nach links. Die Führung hält waagrecht dagegen: ${f('F_NA')} nach rechts.`, Z.keilFrei(p.al, 'bau', [g, 'F_NB', 'F_NA'])],
      [`Krafteck der Baugruppe: ${FG} und ${f('F_NA')} stehen rechtwinklig. ${f('F_NB')} schliesst ab und ist die Hypotenuse. α liegt zwischen ${FG} und ${f('F_NB')}.`, Z.plan(fb('F_G', 'F_NA', 'F_NB'), { winkel: [[0, 'α']] })],
      [`a) ${eq(`${f('F_NB')} = ${p.FG} kN : cos ${p.al}° = ${f(`${NB} kN`)}`)} und ${eq(`${f('F_NA')} = ${p.FG} kN · tan ${p.al}° = ${f(`${NA} kN`)}`)}`, mitZeilen(Z.plan(fb(g, `F_NA = ${NA} kN`, `F_NB = ${NB} kN`), { winkel: [[0, 'α']] }), [`F_NB = ${p.FG} kN : cos ${p.al}° = ${NB} kN`, `F_NA = ${p.FG} kN · tan ${p.al}° = ${NA} kN`], { resultat: true })],
      [`b) Jetzt der Keil. Von oben drückt die Baugruppe mit ${f('F_NB')} zurück, gleich gross, aber umgekehrt. Unten trägt der Boden (${f('F_NC')}). Die Schraube zieht mit ${f('F')} nach links.`, Z.keilFrei(p.al, 'keil', [`F_NB = ${NB} kN`, 'F_NC = ?', 'F = ?'])],
      [`Senkrecht: ${eq(`${f('F_NC')} = ${NB} kN · cos ${p.al}° = ${f(`${p.FG} kN`)}`)}. Waagrecht: ${eq(`${f('F')} = ${NB} kN · sin ${p.al}° = ${f(`${NA} kN`)}`)}`, mitZeilen(Z.plan(fk, { titel: 'Krafteck am Keil' }), [`F_NC = ${NB} kN · cos ${p.al}° = ${p.FG} kN`, `F = ${NB} kN · sin ${p.al}° = ${NA} kN`], { resultat: true })],
      [`Kontrolle am Ganzen: Von oben kommt ${FG} = ${p.FG} kN, unten trägt ${f('F_NC')} = ${p.FG} kN. Waagrecht sind ${f('F_NA')} und die Schraubenkraft ${f('F')} gleich gross.`, tausche(b, ['F_NC', `F_NC = ${p.FG} kN`])],
    ], { falle: 'Beide Körper auf einmal freimachen. F_NB wirkt auf die Baugruppe nach oben, auf den Keil nach unten.' });
  },
  z25: (p) => {
    const a = deg(Math.atan(p.h / p.b)), Fz = p.F / sin(a), Fd = p.F / tan(a), at = fmt(a, 1), a2 = fmt(a, 2), zt = fmt(Fz), dt = fmt(Fd), lt = fmt(p.F / p.Mk, 1), F = fmt(p.F);
    const b = () => B.kran(p, { FG: `F = ${F} N`, F1: 'Zugstab', F2: 'Druckstab' });
    const fs = (x: string, y: string, z: string) => [{ F: p.F, a: -90, lab: x }, { F: Fz, a: 180 - a, lab: y }, { F: Fd, a: 0, lab: z }];
    const g = (w: string) => Z.dreieck(a, { A: `b = ${p.b} mm`, G: `h = ${p.h} mm`, H: 'Zugstab', w }, { geo: true, links: true, titel: 'Lageplan' });
    return E([
      [gegGes(`${f(`F = ${F} N`)}, ${l(`h = ${p.h} mm`)}, ${l(`b = ${p.b} mm`)}, M_k = ${p.Mk} N/mm`, `a) ${l('Pfeillänge l')}, b) α, c) ${f('Zugkraft F_z')}, d) ${f('Druckkraft F_d')}`), nurBis(b, 'mass')],
      [`a) 1 mm Pfeil bedeutet ${p.Mk} N. ${eq(`${l('l')} = ${F} N : ${p.Mk} N/mm = ${l(`${lt} mm`)}`)}`, mitZeilen(Z.plan(fs(`F: ${lt} mm`, '', ''), { n: 1, titel: 'Krafteck: zuerst F' }), [`l = ${F} N : ${p.Mk} N/mm`, `l = ${lt} mm`], { resultat: true })],
      [`b) α liegt zwischen den Stäben. ${l('h')} liegt gegenüber, ${l('b')} liegt an: tan. ${eq(`tan α = ${p.h} mm : ${p.b} mm = ${fmt(p.h / p.b, 3)}`)}, also ${eq(`α = <b>${at}°</b>`)}`, mitZeilen(g(at + '°'), [`tan α = ${p.h} mm : ${p.b} mm = ${fmt(p.h / p.b, 3)}`, `α = ${at}°`], { resultat: true })],
      [`Kräfte laufen in Stabrichtung. Hänge ${f('F_z')} an ${f('F')} an: parallel zum Zugstab, nach links oben.`, Z.plan(fs('F', 'F_z', 'F_d'), { n: 2 })],
      [`${f('F_d')} schliesst das Dreieck waagrecht. Das Krafteck hat dieselbe Form wie der Lageplan, also auch den Winkel α.`, Z.plan(fs('F', 'F_z', 'F_d'), { winkel: [[2, 'α']] })],
      [`c) ${f('F')} liegt α gegenüber, ${f('F_z')} ist die Hypotenuse. sin α = ${f('F')} : ${f('F_z')}. ${eq(`${f('F_z')} = ${F} N : sin ${a2}° = ${f(`${zt} N`)}`)}`, mitZeilen(Z.plan(fs(`F = ${F} N`, `F_z = ${zt} N`, 'F_d'), { winkel: [[2, 'α']] }), [`F_z = ${F} N : sin ${a2}°`, `F_z = ${zt} N`], { resultat: true })],
      [`d) ${f('F_d')} liegt an α an. tan α = ${f('F')} : ${f('F_d')}. ${eq(`${f('F_d')} = ${F} N : tan ${a2}° = ${f(`${dt} N`)}`)}`, mitZeilen(Z.plan(fs(`F = ${F} N`, `F_z = ${zt} N`, `F_d = ${dt} N`), { winkel: [[2, 'α']] }), [`F_d = ${F} N : tan ${a2}°`, `F_d = ${dt} N`], { resultat: true })],
      [`Kontrolle: √(${F}² + ${dt}²) ≈ ${zt} N. Das ist ${f('F_z')}, die längste Seite. Der obere Stab wird gezogen, der untere gedrückt.`, () => B.kran(p, { FG: `F = ${F} N`, F1: `F_z = ${zt} N`, F2: `F_d = ${dt} N` })],
    ], { falle: 'F · sin α rechnen. Die Last ist nur eine Kathete, die Stabkraft ist grösser.' });
  },
  z30: (p) => {
    const q = knotenA(p), d = p.al - p.be, It = fmt(q.I, 2), IIt = fmt(q.II, 2), Ft = fmt(p.FA), bt = fmt(p.be), dt = fmt(d, 1), b = () => A.dachbinder(p);
    const fs = (x: string, y: string, z: string) => [{ F: p.FA, a: 90, lab: x }, { F: q.II, a: p.be, lab: y }, { F: q.I, a: 180 + p.al, lab: z }];
    const fr = `F_A = ${Ft} kN`;
    return E([
      [gegGes(`${f(fr)}, α = ${p.al}°, β = ${bt}°`, `a) Zug oder Druck, b) ${f('F_I')}, c) ${f('F_II')} in kN`), b],
      ['Schneide den Knoten A in Gedanken heraus. Dort treffen sich nur drei Kräfte. Ein Gelenkstab kann nur in Stabrichtung ziehen oder drücken.', hebe(b, fr)],
      [`Krafteck: zuerst die bekannte Kraft ${f('F_A')} nach oben.`, Z.plan(fs('F_A', 'F_II', 'F_I'), { n: 1 })],
      [`Hänge die Richtung von Stab II an. Von der Spitze aus geht es nach rechts oben. Nur so führt Stab I zurück zum Anfang.`, Z.plan(fs('F_A', 'F_II', 'F_I'), { n: 2 })],
      [`${f('F_I')} schliesst das Dreieck und zeigt nach links unten. Das Dreieck ist nicht rechtwinklig. Also brauchst du den Sinussatz.`, Z.plan(fs('F_A', 'F_II', 'F_I'))],
      [`a) ${f('F_I')} zeigt zum Knoten A hin: Stab I drückt, Druckstab. ${f('F_II')} zeigt vom Knoten weg: Stab II zieht, Zugstab.`, mitZeilen(b, ['Stab I: Druck, Stab II: Zug'], { resultat: true })],
      [`Winkel im Dreieck: Gegenüber von ${f('F_A')} liegt α − β = ${dt}°. Gegenüber von ${f('F_II')} liegt 90° − α = ${90 - p.al}°. Gegenüber von ${f('F_I')} liegt 90° + β = ${fmt(90 + p.be, 1)}°.`, Z.plan(fs('F_A', 'F_II', 'F_I'), { winkel: [[0, `${90 - p.al}°`], [1, `${fmt(90 + p.be, 1)}°`], [2, `${dt}°`]] })],
      [`b) ${eq(`${f('F_I')} = ${Ft} kN · sin ${fmt(90 + p.be, 1)}° : sin ${dt}° = ${f(`${It} kN`)}`)}`, mitZeilen(Z.plan(fs(fr, 'F_II', `F_I = ${It} kN`)), [`F_I = ${Ft} kN · sin ${fmt(90 + p.be, 1)}° : sin ${dt}°`, `F_I = ${It} kN`], { resultat: true })],
      [`c) ${eq(`${f('F_II')} = ${Ft} kN · sin ${90 - p.al}° : sin ${dt}° = ${f(`${IIt} kN`)}`)}`, mitZeilen(Z.plan(fs(fr, `F_II = ${IIt} kN`, `F_I = ${It} kN`)), [`F_II = ${Ft} kN · sin ${90 - p.al}° : sin ${dt}°`, `F_II = ${IIt} kN`], { resultat: true })],
      [`Kontrolle waagrecht: ${It} · cos ${p.al}° = ${fmt(q.I * cos(p.al), 2)} kN nach links. ${IIt} · cos ${bt}° = ${fmt(q.II * cos(p.be), 2)} kN nach rechts. Beide sind gleich, der Knoten bleibt stehen.`, Z.plan(fs(fr, `F_II = ${IIt} kN`, `F_I = ${It} kN`), { titel: 'Geschlossen: Gleichgewicht' })],
    ], { falle: 'F_A : sin α rechnen. Das gilt nur, wenn Stab II waagrecht liegt.' });
  },

  // ───────── ungleich ─────────
  z8: (p) => {
    const b1 = p.al / 2 + p.de, b2 = p.al / 2 - p.de, sa = sin(p.al), F1 = (p.FG * sin(b2)) / sa, F2 = (p.FG * sin(b1)) / sa, t1 = fmt(F1), t2 = fmt(F2), g = `F_G = ${p.FG} N`;
    const b = () => B.leiterSchief(p, { FG: g });
    const mitB = Z.leiterWinkel(b, p), frei = Z.weg(mitB, 'Teil 1', 'Teil 2');
    const fs = (x: string, y: string, z: string) => [{ F: p.FG, a: -90, lab: x }, { F: F1, a: 90 - b1, lab: y }, { F: F2, a: 90 + b2, lab: z }];
    return E([
      [gegGes(`${f(g)}, α = ${p.al}°, δ = ${p.de}°`, `a) β₁, b) β₂, c) ${f('F₁')}, d) ${f('F₂')}`), nurBis(b, 'bauteil')],
      [`Auf ebenem Boden stünde jedes Teil α : 2 = ${p.al / 2}° zur Senkrechten. Der Boden kippt die ganze Leiter um δ = ${p.de}°. Teil 1 wird flacher, Teil 2 steiler.`, hebe(b, 'β_1', 'β_2')],
      [`a) ${eq(`β₁ = ${p.al / 2}° + ${p.de}° = <b>${b1}°</b>`)} und b) ${eq(`β₂ = ${p.al / 2}° − ${p.de}° = <b>${b2}°</b>`)}. Zusammen wieder α = ${p.al}°.`, mitZeilen(mitB, [`β_1 = ${p.al / 2}° + ${p.de}° = ${b1}°`, `β_2 = ${p.al / 2}° − ${p.de}° = ${b2}°`], { resultat: true })],
      [`Oben am Gelenk: ${FG} drückt nach unten. Beide Teile drücken in ihrer Richtung dagegen.`, dazu(frei, (s) => Z.leiterKraefte(s, p, ['F_1', 'F_2']))],
      [`Krafteck: ${FG} nach unten. ${f('F₁')} anhängen, ${b1}° zur Senkrechten.`, Z.plan(fs('F_G', 'F_1', 'F_2'), { n: 2 })],
      [`${f('F₂')} schliesst das Dreieck. Gegenüber von ${f('F₁')} liegt β₂, gegenüber von ${f('F₂')} liegt β₁. Gegenüber von ${FG} liegt 180° − α. Der Sinus davon ist gleich sin α.`, Z.plan(fs('F_G', 'F_1', 'F_2'), { winkel: [[0, `${b2}°`], [1, `${b1}°`]] })],
      [`c) Sinussatz: ${eq(`${f('F₁')} = ${p.FG} N · sin ${b2}° : sin ${p.al}° = ${f(`${t1} N`)}`)}`, mitZeilen(Z.plan(fs(g, `F_1 = ${t1} N`, 'F_2'), { winkel: [[0, `${b2}°`]] }), [`F_1 = ${p.FG} N · sin ${b2}° : sin ${p.al}°`, `F_1 = ${t1} N`], { resultat: true })],
      [`d) Ebenso: ${eq(`${f('F₂')} = ${p.FG} N · sin ${b1}° : sin ${p.al}° = ${f(`${t2} N`)}`)}`, mitZeilen(Z.plan(fs(g, `F_1 = ${t1} N`, `F_2 = ${t2} N`), { winkel: [[1, `${b1}°`]] }), [`F_2 = ${p.FG} N · sin ${b1}° : sin ${p.al}°`, `F_2 = ${t2} N`], { resultat: true })],
      [`Kontrolle senkrecht: ${t1} · cos ${b1}° + ${t2} · cos ${b2}° = ${fmt(F1 * cos(b1))} + ${fmt(F2 * cos(b2))} ≈ ${p.FG} N = ${FG}. Das steilere Teil 2 trägt mehr.`, dazu(frei, (s) => Z.leiterKraefte(s, p, [`F_1 = ${t1} N`, `F_2 = ${t2} N`]))],
    ], { falle: 'Zu F₁ den eigenen Winkel β₁ nehmen. Im Sinussatz zählt der Winkel gegenüber.' });
  },
  z9: (p) => {
    const x1 = Math.sqrt(p.l1 ** 2 - p.d ** 2), x2 = p.w - x1, t1 = deg(Math.atan2(x1, p.d)), t2 = deg(Math.atan2(x2, p.d)), si = sin(t1 + t2);
    const F1 = (p.FG * sin(t2)) / si, F2 = (p.FG * sin(t1)) / si, a = fmt(F1), b = fmt(F2), g = `F_G = ${p.FG} N`;
    const X1 = fmt(x1), X2 = fmt(x2), D = fmt(p.d), T1 = fmt(t1, 1), T2 = fmt(t2, 1), TS = fmt(t1 + t2, 1);
    const xs: [string, string] = [`x_1 = ${X1} m`, `x_2 = ${X2} m`], th: [string, string] = [`${T1}°`, `${T2}°`];
    const fs = (x: string, y: string, z: string) => [{ F: p.FG, a: -90, lab: x }, { F: F2, a: 90 - t2, lab: y }, { F: F1, a: 90 + t1, lab: z }];
    return E([
      [gegGes(`${f(g)}, ${l(`l₁ = ${p.l1} m`)}, ${l(`l₂ = ${p.l2} m`)}, ${l(`w = ${p.w} m`)}, ${l(`H = ${p.H} m`)}`, `a) Hakenhöhe, b) ${f('F₁')}, c) ${f('F₂')}`), Z.leuchte(p)],
      [`Zuerst die Form. Eine Senkrechte durch die Leuchte gibt zwei rechtwinklige Dreiecke. Beide haben dieselbe Höhe ${l('d')}. Und ${l('x₁')} + ${l('x₂')} = ${p.w} m.`, Z.leuchte(p, { x: ['x_1', 'x_2'], d: 'd' })],
      [`Pythagoras zweimal: d² = l₁² − x₁² und d² = l₂² − x₂². Gleichsetzen: ${eq(`x₂ − x₁ = (${p.l2}² − ${p.l1}²) : ${p.w} = ${fmt(x2 - x1)} m`)}`, mitZeilen(Z.leuchte(p, { x: ['x_1', 'x_2'], d: 'd' }), ['x_2 − x_1 = (l_2² − l_1²) : w', `x_2 − x_1 = ${fmt(x2 - x1)} m`])],
      [`Summe ${p.w} m, Unterschied ${fmt(x2 - x1)} m: ${eq(`${l('x₁')} = (${p.w} − ${fmt(x2 - x1)}) : 2 = ${l(`${X1} m`)}`)} und ${eq(`${l('x₂')} = ${l(`${X2} m`)}`)}`, Z.leuchte(p, { x: xs, d: 'd' })],
      [`a) ${eq(`${l('d')} = √(${p.l1}² − ${X1}²) = ${l(`${D} m`)}`)}. Die Haken liegen um ${l('d')} über der Leuchte: ${eq(`${p.H} m + ${D} m = <b>${fmt(p.H + p.d)} m</b>`)}`, mitZeilen(Z.leuchte(p, { x: xs, d: `d = ${D} m`, hoehe: `${fmt(p.H + p.d)} m` }), [`d = √(${p.l1}² − ${X1}²) m = ${D} m`, `Hakenhöhe = ${p.H} m + ${D} m = ${fmt(p.H + p.d)} m`], { resultat: true })],
      [`Winkel zur Senkrechten: tan θ = x : d. θ₁ = ${T1}° und θ₂ = ${T2}°. Zusammen ${TS}°.`, Z.leuchte(p, { x: xs, th, FG: 'F_G' })],
      [`Krafteck: ${FG} nach unten, dann ${f('F₂')} und ${f('F₁')} in Seilrichtung. Gegenüber von ${f('F₁')} liegt θ₂, gegenüber von ${f('F₂')} liegt θ₁.`, Z.plan(fs('F_G', 'F_2', 'F_1'), { winkel: [[0, `${T1}°`], [1, `${T2}°`]] })],
      [`b) Sinussatz: ${eq(`${f('F₁')} = ${p.FG} N · sin ${T2}° : sin ${TS}° = ${f(`${a} N`)}`)}`, mitZeilen(Z.plan(fs(g, 'F_2', `F_1 = ${a} N`), { winkel: [[1, `${T2}°`]] }), [`F_1 = ${p.FG} N · sin ${T2}° : sin ${TS}°`, `F_1 = ${a} N`], { resultat: true })],
      [`c) ${eq(`${f('F₂')} = ${p.FG} N · sin ${T1}° : sin ${TS}° = ${f(`${b} N`)}`)}`, mitZeilen(Z.plan(fs(g, `F_2 = ${b} N`, `F_1 = ${a} N`), { winkel: [[0, `${T1}°`]] }), [`F_2 = ${p.FG} N · sin ${T1}° : sin ${TS}°`, `F_2 = ${b} N`], { resultat: true })],
      [`Kontrolle senkrecht: ${a} · cos ${T1}° + ${b} · cos ${T2}° = ${fmt(F1 * cos(t1))} + ${fmt(F2 * cos(t2))} ≈ ${p.FG} N = ${FG}. Das kürzere, steilere Seil trägt mehr.`, Z.leuchte(p, { F: [`F_1 = ${a} N`, `F_2 = ${b} N`], FG: g })],
    ], { falle: 'Die Last halbieren. Das geht nur bei gleich langen Seilen.' });
  },
  z10: (p) => {
    const dx = (p.A - p.s) / 2, dy = p.B / 2, L = Math.hypot(dx, dy, p.h), Lt = fmt(L, 3), v = (p.F * p.h) / L, w = (p.F * dx) / L;
    const X = `dx = ${fmt(dx)} m`, Y = `dy = ${fmt(dy)} m`, H = `h = ${fmt(p.h)} m`, b = () => B.reck(p);
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)} je Seil, ${l(`A = ${fmt(p.A)} m, B = ${fmt(p.B)} m, s = ${fmt(p.s)} m, h = ${fmt(p.h)} m`)}`, `a) Seillänge, b) ${f('F₁')} auf den Pfosten, c) Zugkraft in der Stange`), nurBis(b, 'mass')],
      [`Nimm nur ein Seil. Es geht vom Pfostenkopf zum Bodenanker. Dabei überbrückt es drei Strecken: längs, quer und in der Höhe.`, Z.reckSeil({ dx: 'dx', dy: 'dy', h: 'h' })],
      [`Längs: ${eq(`${l('dx')} = (${fmt(p.A)} − ${fmt(p.s)}) m : 2 = ${l(`${fmt(dx)} m`)}`)}. Quer: ${eq(`${l('dy')} = ${fmt(p.B)} m : 2 = ${l(`${fmt(dy)} m`)}`)}. Höhe: ${l(H)}.`, Z.reckSeil({ dx: X, dy: Y, h: H })],
      [`a) Pythagoras mit drei Strecken: ${eq(`${l('l_S')} = √(${fmt(dx)}² + ${fmt(dy)}² + ${fmt(p.h)}²) = ${l(`${Lt} m`)}`)}`, mitZeilen(Z.reckSeil({ dx: X, dy: Y, h: H, L: `l_S = ${Lt} m` }), [`l_S = √(${fmt(dx)}² + ${fmt(dy)}² + ${fmt(p.h)}²)`, `l_S = ${Lt} m`], { resultat: true })],
      [`Die ${f('Seilkraft')} zeigt genau in Seilrichtung. Darum teilt sie sich im gleichen Verhältnis auf wie die Strecken. Anteil = F · Strecke : Seillänge.`, Z.reckSeil({ dx: X, dy: Y, h: H, F: `F = ${p.F} kN` })],
      [`b) Senkrecht je Seil: ${eq(`${p.F} kN · ${fmt(p.h)} : ${Lt} = ${f(`${fmt(v)} kN`)}`)}. An jedem Pfosten ziehen zwei Seile nach unten.`, Z.reckKopf({ senk: `${fmt(v)} kN` })],
      [`Zwei Seile zusammen: ${eq(`${f('F₁')} = 2 · ${fmt(v)} kN = ${f(`${fmt(2 * v)} kN`)}`)}. So stark wird der Pfosten auf den Boden gedrückt.`, mitZeilen(Z.reckKopf({ summeS: `F_1 = ${fmt(2 * v)} kN` }), [`F_1 = 2 · ${p.F} kN · ${fmt(p.h)} : ${Lt}`, `F_1 = ${fmt(2 * v)} kN`], { resultat: true })],
      ['c) Von oben gesehen: Quer zieht ein Seil nach vorne, das andere nach hinten. Diese Anteile heben sich auf. Längs ziehen beide in die gleiche Richtung.', Z.reckOben({ dx, dy }, 2)],
      [`Längs je Seil: ${p.F} kN · ${fmt(dx)} : ${Lt} = ${fmt(w)} kN. Zwei Seile: ${eq(`2 · ${fmt(w)} kN = ${f(`${fmt(2 * w)} kN`)}`)}. Die Stange hält als Zugstab dagegen.`, mitZeilen(Z.reckKopf({ summeL: `${fmt(2 * w)} kN` }), [`2 · ${p.F} kN · ${fmt(dx)} : ${Lt}`, `F_Stange = ${fmt(2 * w)} kN`], { resultat: true })],
      [`Kontrolle eines Seils: Die drei Anteile ${fmt(w)}, ${fmt((p.F * dy) / L)} und ${fmt(v)} kN geben wieder √(${fmt(w)}² + ${fmt((p.F * dy) / L)}² + ${fmt(v)}²) ≈ ${p.F} kN.`, Z.reckKopf({ summeS: `F_1 = ${fmt(2 * v)} kN`, summeL: `${fmt(2 * w)} kN` })],
    ], { falle: 'Nur ein Seil rechnen. An jedem Pfosten ziehen zwei.' });
  },
};
