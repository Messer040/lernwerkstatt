// Bild-Erklärungen Umfangskraft: Antriebe mit mehreren Stufen (Velo, Presse, Winde, Pkw, Hubwerk, Welle) und die Knobelaufgabe Stirnrad.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, blatt, el, massV, txt } from '../../../core/draw/svg';
import * as B from './bilder';
import * as K from '../knobel-rot/bilder';
import { arm, ergibt, rechne, ring, setz } from '../drehmoment/erklaerung-hilfe';
import { geoW, lab, mlab, winde } from './erklaerung-hilfe';

const g = 9.81;
const GANG = [4.12, 2.85, 1.95, 1.38, 1.09];
/** Hebelarme der Räderwinde: Trommelradius, Kurbel, Ritzelradius. */
const wTrommel = (b: Bild, p: { dT: number; i: number }): Bild => dazu(b, (s) => { const q = geoW(p); arm(s, q.cx, q.cy, q.cx + q.Rt, q.cy); });
const wKurbel = (b: Bild, p: { dT: number; i: number }): Bild => dazu(b, (s) => { const q = geoW(p); arm(s, q.pX - 150, q.pY, q.pX, q.pY); });
const wEingriff = (b: Bild, p: { dT: number; i: number }): Bild => dazu(b, (s) => { const q = geoW(p); arm(s, q.pX, q.pY, q.kX, q.kY); arm(s, q.cx, q.cy, q.kX, q.kY); ring(s, q.kX, q.kY, 11); });

export const SCHRITTE_MEHRSTUFIG: SchrittMap = {
  u5: (p) => {
    const M1 = (p.F * p.l) / 1000, FK = (2000 * M1) / p.d1, M2 = (FK * p.d2) / 2000, FA = (2000 * M2) / p.D;
    const b = (K2 = 'F_K = ?', A = 'F_A = ?', x = '', y = ''): Bild => dazu(tausche(setz(() => B.velo(p), 'F_K = ?', { x: 296 }), ['F_K = ?', K2], ['F_A = ?', A]), (s) => { if (x) mlab(s, 250, y0, x, { 'text-anchor': 'end' }); if (y) mlab(s, 445, 132, y, { 'text-anchor': 'middle' }); }), y0 = 70;
    const w1 = `M_1 = ${fmt(M1)} N·m`, wK = `F_K = ${fmt(FK)} N`, w2 = `M_2 = ${fmt(M2)} N·m`, wA = `F_A = ${fmt(FA)} N`;
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`l = ${p.l} mm`)}, ${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, ${l(`D = ${p.D} mm`)}`, `a) ${m('M_1')}, b) ${f('F_K')}, c) ${m('M_2')}, d) ${f('F_A')}`), nurBis(b(), 'bauteil')],
      [`Folge der Kraft: Pedal, Kurbel, Kettenblatt, Kette, Ritzel, Hinterrad, Strasse. An jeder Welle bleibt das ${m('Drehmoment')} gleich. In der Kette bleibt die ${f('Kraft')} gleich.`, dazu(b(), (s) => { ring(s, 215, 170, 13); ring(s, 445, 170, 13); })],
      ergibt(dazu(b(undefined, undefined, w1), (s) => arm(s, 127, 170, 215, 170)), 'a) Der Fuss drückt mit der ganzen Kurbel als Hebelarm:', `${m('M_1')} = ${f(`${p.F} N`)} · ${l(`${fmt(p.l / 1000, 3)} m`)} = ${m(`${fmt(M1)} N·m`)}`),
      ergibt(dazu(b(wK, undefined, w1), (s) => arm(s, 215, 170, 215, 128)), 'b) Das Kettenblatt hat das gleiche M_1. Die Kette zieht an seinem Radius:', `${f('F_K')} = 2 · ${m(`${fmt(M1)} N·m`)} : ${l(`${fmt(p.d1 / 1000, 3)} m`)} = ${f(`${fmt(FK)} N`)}`),
      ergibt(dazu(b(wK, undefined, w1, w2), (s) => arm(s, 445, 170, 445, 152)), 'c) Hinten zieht die Kette am kleinen Ritzel. Gleiche Kraft, kurzer Arm:', `${m('M_2')} = ${f(`${fmt(FK)} N`)} · ${l(`${fmt(p.d2 / 2000, 3)} m`)} = ${m(`${fmt(M2)} N·m`)}`),
      ergibt(dazu(b(wK, wA, w1, w2), (s) => arm(s, 445, 170, 445, 280)), 'd) Ritzel und Hinterrad drehen zusammen. Das Hinterrad hat aber einen langen Arm bis zur Strasse:', `${f('F_A')} = 2 · ${m(`${fmt(M2)} N·m`)} : ${l(`${fmt(p.D / 1000, 3)} m`)} = ${f(`${fmt(FA)} N`)}`),
      [`Kontrolle in einem Zug: ${p.F} N · ${p.l} · 2 : ${p.d1} · ${p.d2} : ${p.D} ≈ ${fmt((((p.F * p.l * 2) / p.d1) * p.d2) / p.D)} N. Passt. Vorne kurz und hinten lang: Darum ist F_A viel kleiner als deine Tretkraft.`, mitZeilen(b(wK, wA, w1, w2), [`F : F_A = ${fmt(p.F / FA)}`])],
    ]);
  },

  u9: (p) => {
    const F = p.F * 1000, M2 = (F * p.d) / 2000, z2 = p.d / p.mm, M1 = (M2 * p.z1) / z2, R = (p.d / 2) * 1.1, r1 = (p.z1 * p.mm * 1.1) / 2, c2 = 162 + R, c1x = c2 + (R + r1) * 0.75, c1y = 120 + (R + r1) * 0.66, a = Math.atan2(0.66, 0.75), ex = c2 + R * Math.cos(a), ey = 120 + R * Math.sin(a);
    const b = (x = 'M_2 = ?', y = 'M_1 = ?'): Bild => tausche(() => B.presse(p), ['M_2 = ?', x], ['M_1 = ?', y]), w2 = `M_2 = ${fmt(M2)} N·m`, w1 = `M_1 = ${fmt(M1)} N·m`;
    return E([
      [gegGes(`${f(`F = ${fmt(p.F)} kN`)}, grosses Rad ${l(`d = ${p.d} mm`)}, z_1 = ${p.z1}, Modul ${l(`m = ${fmt(p.mm)} mm`)}`, `a) ${m('M_2')} am grossen Rad, b) ${m('M_1')} am Antriebsrad`), nurBis(b(), 'bauteil')],
      [`Die Pinole ist eine Zahnstange. Das grosse Rad schiebt sie nach unten. Beim Pressen drückt das Werkstück mit ${f('F')} zurück. Diese Kraft kommt links am Rand des grossen Rades an.`, dazu(b(), (s) => ring(s, 160, 120, 13))],
      rechne(dazu(b(), (s) => arm(s, 162, 120, c2, 120)), 'Der Hebelarm ist der Radius des grossen Rades. Rechne auch F in N um:', `${f(`F = ${fmt(F)} N`)}, ${l(`d : 2 = ${fmt(p.d / 2000, 3)} m`)}`),
      ergibt(b(w2), 'a) Kraft mal Hebelarm:', `${m('M_2')} = ${f(`${fmt(F)} N`)} · ${l(`${fmt(p.d / 2000, 3)} m`)} = ${m(`${fmt(M2)} N·m`)}`),
      rechne(hebe(b(w2), `z_1 = ${p.z1}, m = ${fmt(p.mm)} mm`), 'b) Räder im Eingriff haben den gleichen Modul. Daraus folgt die Zähnezahl des grossen Rades:', `z_2 = d : m = ${p.d} mm : ${fmt(p.mm)} mm = ${fmt(z2)}`),
      ergibt(dazu(b(w2, w1), (s) => { arm(s, c2, 120, ex, ey); arm(s, c1x, c1y, ex, ey); ring(s, ex, ey, 10); }), 'Am Eingriff wirkt auf beide die gleiche Kraft. Das kleine Rad hat den kürzeren Arm, also weniger Drehmoment:', `${m('M_1')} = ${m(`${fmt(M2)} N·m`)} · ${p.z1} : ${fmt(z2)} = ${m(`${fmt(M1)} N·m`)}`),
      [`Kontrolle direkt: Am Antriebsrad wirkt auch ${fmt(F)} N. Sein Durchmesser ist ${fmt(p.mm)} · ${p.z1} = ${fmt(p.mm * p.z1)} mm. ${fmt(F)} N · ${fmt((p.mm * p.z1) / 2000, 4)} m ≈ ${fmt((F * p.mm * p.z1) / 2000)} N·m. Passt.`, mitZeilen(b(w2, w1), [`F · d_1 : 2 ≈ ${fmt((F * p.mm * p.z1) / 2000)} N·m = M_1`])],
    ]);
  },

  u11: (p) => {
    const M2 = (p.FG * p.dT) / 2, M1 = M2 / p.i, d1 = p.mm * p.z1, Fu = (2000 * M1) / d1, F1 = (M1 * 1000) / p.l1;
    const b = (y?: string, x?: string, F = 'F_1 = ?') => winde(p, { F1: F, FG: `F_G = ${fmt(p.FG)} kN`, M1: x, M2: y }), w2 = `M_2 = ${fmt(M2)} N·m`, w1 = `M_1 = ${fmt(M1)} N·m`;
    return E([
      [gegGes(`${f(`F_G = ${fmt(p.FG)} kN`)}, ${l(`d_T = ${p.dT} mm`)}, i = ${fmt(p.i)}, ${l(`m = ${p.mm} mm`)}, z_1 = ${p.z1}, ${l(`l_1 = ${p.l1} mm`)}`, `a) ${m('M_2')}, b) ${m('M_1')}, c) ${f('F_u')}, d) ${f('F_1')}`), nurBis(b(), 'bauteil')],
      [`Bekannt ist nur die Last. Darum gehst du rückwärts: Last, Trommel, grosses Zahnrad, Ritzel, Kurbel. An jeder Stelle fragst du: Welche Kraft, welcher Hebelarm?`, hebe(b(), `F_G = ${fmt(p.FG)} kN`)],
      ergibt(wTrommel(b(w2), p), 'a) Das Seil zieht am Radius der Trommel:', `${m('M_2')} = ${f(`${fmt(p.FG * 1000)} N`)} · ${l(`${fmt(p.dT / 2000, 3)} m`)} = ${m(`${fmt(M2)} N·m`)}`),
      ergibt(b(w2, w1), 'b) Das kleine Ritzel treibt das grosse Rad. Vor dem Getriebe ist das Drehmoment i-mal kleiner:', `${m('M_1')} = ${m(`${fmt(M2)} N·m`)} : ${fmt(p.i)} = ${m(`${fmt(M1)} N·m`)}`),
      rechne(wEingriff(b(w2, w1), p), 'c) Die Zahnflanken drücken am Teilkreis des Ritzels. Sein Durchmesser:', `${l('d_1')} = ${p.mm} mm · ${p.z1} = ${l(`${d1} mm`)}`),
      ergibt(wEingriff(b(w2, w1), p), 'Hebelarm ist die Hälfte davon. M_1 in N·mm:', `${f('F_u')} = 2 · ${m(`${fmt(M1 * 1000)} N·mm`)} : ${l(`${d1} mm`)} = ${f(`${fmt(Fu)} N`)}`),
      ergibt(wKurbel(b(w2, w1, `F_1 = ${fmt(F1)} N`), p), 'd) Die Kurbel sitzt auf der Ritzelwelle, also gleiches M_1. Ihr ganzer Arm zählt, da wird nichts halbiert:', `${f('F_1')} = ${m(`${fmt(M1 * 1000)} N·mm`)} : ${l(`${p.l1} mm`)} = ${f(`${fmt(F1)} N`)}`),
      [`Kontrolle vorwärts: ${fmt(F1)} N · ${fmt(p.l1 / 1000, 3)} m · ${fmt(p.i)} ≈ ${fmt(((F1 * p.l1) / 1000) * p.i)} N·m = M_2. Von Hand genügen ${fmt(F1)} N für ${fmt(p.FG * 1000)} N Last.`, mitZeilen(b(w2, w1, `F_1 = ${fmt(F1)} N`), [`F_1 · l_1 · i ≈ ${fmt(M2)} N·m = M_2`])],
    ]);
  },

  u12: (p) => {
    const G = GANG.map((x) => x * p.iA), r = p.rR / 1000, Fu = (i: number) => (p.M * G[i]) / 2 / r, nR = p.nmax / G[4], vm = Math.PI * 2 * r * nR, vk = vm * 0.06, b: Bild = () => B.pkw(p);
    const mit = (t: string): Bild => () => B.pkw(p, { Fu: t });
    /** Balken für die Gesamtübersetzung pro Gang. n = so viele Werte sind schon gerechnet. */
    const gaenge = (n: number): Bild => () => {
      const s = blatt(250, 'Gesamtübersetzung in jedem Gang');
      G.forEach((x, i) => {
        const y = 14 + i * 47, br = (x / G[0]) * 250;
        txt(s, 20, y + 23, `${i + 1}. Gang: ${fmt(GANG[i])} · ${fmt(p.iA)}`, { 'font-size': 18 });
        s.append(el('rect', { x: 240, y, width: br, height: 32, rx: 4, fill: i < n ? '#cfe0f3' : '#eef0f3', stroke: C.STAHLRAND }));
        if (i < n) txt(s, 250 + br, y + 23, `i_ges = ${fmt(x, 2)}`, { 'font-size': 18, 'font-weight': 700 });
      });
      return s;
    };
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, fünf Gänge, i_A = ${fmt(p.iA)}, ${l(`r_R = ${p.rR} mm`)}, n = ${p.nmax}/min`, `a) i_ges je Gang, b) ${f('F_u')} im 1. und 5. Gang, c) ${w('v')} im 5. Gang`), nurBis(b, 'bauteil')],
      [`Folge dem Drehmoment: Motor, Schaltgetriebe, Kardanwelle, Ausgleichsgetriebe, zwei Hinterräder. Zwei Getriebe sitzen hintereinander. Jedes vergrössert das Drehmoment. Darum werden die Übersetzungen ${m('malgenommen')}.`, dazu(b, (s) => { ring(s, 150, 157, 24); ring(s, 460, 190, 18); })],
      [`a) 1. Gang: ${eq(`i_ges = 4,12 · ${fmt(p.iA)} = ${fmt(G[0], 2)}`)}. Das ist die grösste Übersetzung: viel Kraft, wenig Tempo.`, gaenge(1)],
      [`Die anderen Gänge gehen gleich. 2. Gang: ${fmt(G[1], 2)}. 3. Gang: ${fmt(G[2], 2)}. 4. Gang: ${fmt(G[3], 2)}. 5. Gang: ${fmt(G[4], 2)}.`, gaenge(5)],
      rechne(dazu(b, (s) => { ring(s, 460, 190, 45); }), 'b) Das Ausgleichsgetriebe teilt das Drehmoment auf zwei Räder. Darum durch 2. Im 1. Gang bekommt ein Rad:', `${m('M_Rad')} = ${p.M} N·m · ${fmt(G[0], 3)} : 2 = ${m(`${fmt((p.M * G[0]) / 2)} N·m`)}`),
      ergibt(dazu(mit(`F_u = ${fmt(Fu(0))} N`), (s) => arm(s, 460, 190, 460, 228)), 'Das Rad drückt unten auf die Strasse. Hebelarm ist direkt der Radius r_R:', `${f('F_u')} = ${m(`${fmt((p.M * G[0]) / 2)} N·m`)} : ${l(`${fmt(r, 3)} m`)} = ${f(`${fmt(Fu(0))} N`)}`),
      ergibt(dazu(mit(`F_u = ${fmt(Fu(4))} N`), (s) => arm(s, 460, 190, 460, 228)), 'Im 5. Gang gleich, nur mit der kleineren Übersetzung:', `${f('F_u')} = ${p.M} N·m · ${fmt(G[4], 3)} : 2 : ${l(`${fmt(r, 3)} m`)} = ${f(`${fmt(Fu(4))} N`)}`),
      rechne(b, 'c) Das Rad dreht i_ges-mal langsamer als der Motor:', `n_Rad = ${p.nmax}/min : ${fmt(G[4], 3)} = ${fmt(nR)}/min`),
      ergibt(dazu(b, (s) => s.append(el('circle', { cx: 480, cy: 190, r: 40, fill: 'none', stroke: C.V, 'stroke-width': 5 }))), `Bei jeder Umdrehung rollt das Rad einen Umfang π · d weit. In einer Minute sind das ${fmt(vm)} m. Mal 60 durch 1000 gibt km/h:`, `${w('v')} = π · ${l(`${fmt(2 * r, 2)} m`)} · ${fmt(nR)}/min = ${w(`${fmt(vk)} km/h`)}`),
      [`Kontrolle: F_u im 1. Gang ist ${fmt(Fu(0) / Fu(4))}-mal so gross wie im 5. Gang. Das passt zu 4,12 : 1,09 = ${fmt(4.12 / 1.09)}. Rund ${fmt(vk)} km/h ist für ein Auto möglich.`, mitZeilen(gaenge(5), [`F_u: ${fmt(Fu(0))} N : ${fmt(Fu(4))} N = ${fmt(Fu(0) / Fu(4))}`])],
    ]);
  },

  u13: (p) => {
    const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3, i = i1 * i2, nT = p.n / i, v = (Math.PI * p.dT * nT) / 1000, MT = (p.FG * p.dT) / 2, MM = MT / i;
    const k = 0.9, y3 = 84, y2 = y3 + (p.z3 + p.z4) * k, y1 = y2 + (p.z1 + p.z2) * k, rT = Math.min(58, (p.dT / 2) * 0.4);
    const b = (o: { n?: string; v?: string; T?: string; M?: string } = {}): Bild => dazu(tausche(setz(() => B.hubwerk(p), 'M_T = ?', { x: 124, y: y3 + rT + 32 }), ['v = ?', o.v ?? 'v = ?'], ['M_T = ?', o.T ?? 'M_T = ?']), (s) => {
      if (o.n) lab(s, 176, 68, o.n, { fill: C.INK, 'font-size': 17 });
      if (o.M) mlab(s, 610, y1 + 52, o.M, { 'text-anchor': 'end' });
    });
    const n = `n_T = ${fmt(nT)}/min`, vv = `v = ${fmt(v)} m/min`, T = `M_T = ${fmt(MT)} N·m`, M = `M_Mot = ${fmt(MM)} N·m`;
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}, n = ${p.n}/min, ${f(`F_G = ${fmt(p.FG)} kN`)}, ${l(`d_T = ${p.dT} mm`)}`, `a) n_T, b) ${w('v')}, c) ${m('M_T')}, d) ${m('M_Mot')}`), nurBis(b(), 'bauteil')],
      [`Folge der Bewegung vom Motor zur Trommel. Zuerst treibt z_1 das Rad z_2. Auf der gleichen Welle sitzt z_3. Dieses treibt z_4 an der Trommel. Das sind zwei Stufen hintereinander.`, dazu(b(), (s) => { ring(s, 430, y1 - p.z1 * k, 14); ring(s, 330, y3 + p.z4 * k, 14); })],
      rechne(hebe(b(), `z_1 = ${p.z1}`, `z_2 = ${p.z2}`, `z_3 = ${p.z3}`, `z_4 = ${p.z4}`), 'Jede Stufe macht langsamer. Die zwei Übersetzungen werden malgenommen:', `i = ${p.z2}:${p.z1} · ${p.z4}:${p.z3} = ${fmt(i1, 3)} · ${fmt(i2, 3)} = ${fmt(i, 3)}`),
      ergibt(b({ n }), 'a) Die Trommel dreht i-mal langsamer als der Motor:', `n_T = ${p.n}/min : ${fmt(i, 3)} = ${fmt(nT)}/min`),
      ergibt(dazu(b({ n, v: vv }), (s) => s.append(el('rect', { x: 60, y: y3 - rT, width: 110, height: 2 * rT, rx: 4, fill: 'none', stroke: C.V, 'stroke-width': 4 }))), 'b) Bei jeder Umdrehung wickelt die Trommel einen Umfang Seil auf. d in Meter:', `${w('v')} = π · ${l(`${fmt(p.dT / 1000, 3)} m`)} · ${fmt(nT)}/min = ${w(`${fmt(v)} m/min`)}`),
      ergibt(dazu(b({ n, v: vv, T }), (s) => arm(s, 80, y3, 80, y3 + rT)), 'c) Jetzt die Kraft. Die Last zieht am Radius der Trommel:', `${m('M_T')} = ${f(`${fmt(p.FG * 1000)} N`)} · ${l(`${fmt(p.dT / 2000, 3)} m`)} = ${m(`${fmt(MT)} N·m`)}`),
      ergibt(b({ n, v: vv, T, M }), 'd) Der Motor dreht i-mal schneller. Er braucht dafür i-mal weniger Drehmoment:', `${m('M_Mot')} = ${m(`${fmt(MT)} N·m`)} : ${fmt(i, 3)} = ${m(`${fmt(MM)} N·m`)}`),
      [`Kontrolle: M · n muss gleich sein. Motor ${fmt(MM)} · ${p.n} ≈ ${fmt(MM * p.n)}, Trommel ${fmt(MT)} · ${fmt(nT)} ≈ ${fmt(MT * nT)}. ${fmt(MM * p.n) === fmt(MT * nT) ? 'Passt.' : 'Passt bis auf Rundung.'} Der Motor ist schnell und schwach, die Trommel langsam und stark.`, mitZeilen(b({ n, v: vv, T, M }), [`M_Mot · n ≈ ${fmt(MM * p.n)}`, `M_T · n_T ≈ ${fmt(MT * nT)}`])],
    ]);
  },

  u14: (p) => {
    const M1 = (p.F1 * p.l1) / 1000, M2 = M1 * p.i, FG = M2 / (p.dT / 2000), mk = FG / g;
    const b = (x?: string, y?: string, F = 'F_G = ?') => winde(p, { F1: `F_1 = ${p.F1} N`, FG: F, M1: x, M2: y }), w1 = `M_1 = ${fmt(M1)} N·m`, w2 = `M_2 = ${fmt(M2)} N·m`, wG = `F_G = ${fmt(FG)} N`;
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${l(`l_1 = ${p.l1} mm`)}, i = ${fmt(p.i)}, Trommel ${l(`d_T = ${p.dT} mm`)}`, `grösste Last ${f('F_G')} und Masse m`), nurBis(b(), 'bauteil')],
      [`Diesmal kennst du die Hand, nicht die Last. Also gehst du vorwärts: Kurbel, Ritzel, grosses Zahnrad, Trommel, Last.`, hebe(b(), `F_1 = ${p.F1} N`)],
      rechne(wKurbel(b(w1), p), 'An der Kurbel ist der ganze Arm l_1 der Hebelarm:', `${m('M_1')} = ${f(`${p.F1} N`)} · ${l(`${fmt(p.l1 / 1000, 3)} m`)} = ${m(`${fmt(M1)} N·m`)}`),
      rechne(wEingriff(b(w1, w2), p), 'Das Ritzel treibt das grosse Rad. Langsamer heisst stärker, also mal i:', `${m('M_2')} = ${fmt(p.i)} · ${m(`${fmt(M1)} N·m`)} = ${m(`${fmt(M2)} N·m`)}`),
      [`Die Trommel sitzt auf der Welle des grossen Rades. Das Seil zieht an ihrem Radius ${l(`d_T : 2 = ${fmt(p.dT / 2000, 3)} m`)}. Gesucht ist die Kraft, also teilst du durch diesen Hebelarm.`, mitZeilen(wTrommel(b(w1, w2), p), ['F_G · d_T : 2 = M_2', 'F_G = M_2 : (d_T : 2)'])],
      ergibt(b(w1, w2, wG), 'Einsetzen:', `${f('F_G')} = ${m(`${fmt(M2)} N·m`)} : ${l(`${fmt(p.dT / 2000, 3)} m`)} = ${f(`${fmt(FG)} N`)}`),
      ergibt(hebe(b(w1, w2, wG), wG), 'Das ist eine Kraft. Für die Masse teilst du durch g:', `m = ${f(`${fmt(FG)} N`)} : 9,81 m/s² = ${fmt(mk)} kg`),
      [`Kontrolle über die Hebel: Kurbel zu Trommelradius ist ${p.l1} : ${p.dT / 2} = ${fmt(p.l1 / (p.dT / 2))}. Mal i = ${fmt(p.i)} gibt ${fmt(FG / p.F1)}. Also ${p.F1} N · ${fmt(FG / p.F1)} ≈ ${fmt(FG)} N. Passt.`, mitZeilen(b(w1, w2, wG), [`F_G : F_1 = ${fmt(FG / p.F1)}`])],
    ]);
  },

  u16: (p) => {
    const Fu = (2000 * p.M) / p.d, FB = (Fu * p.a) / p.l, FA = Fu - FB, k = 380 / p.l, xZ = 170 + p.a * k, R = Math.min(80, p.d * 0.5);
    const b = (o: { Fu?: string; RA?: string; RB?: string } = {}): Bild => () => B.welle(p, o), wu = { Fu: `F_u = ${fmt(Fu)} N` }, wB = { ...wu, RB: `F_B = ${fmt(FB)} N` }, wA = { ...wB, RA: `F_A = ${fmt(FA)} N` };
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d = ${p.d} mm`)}, ${l(`l = ${p.l} mm`)}, ${l(`a = ${p.a} mm`)}`, `a) ${f('F_u')}, b) Lagerkräfte ${f('F_A')} und ${f('F_B')}`), nurBis(b(), 'bauteil')],
      [`Zwei Aufgaben in einer. Zuerst das Zahnrad: Aus dem Drehmoment kommt die Umfangskraft ${f('F_u')}. Dann die Welle: F_u drückt auf sie wie eine Last auf einen Balken.`, hebe(b(), 'F_u = ?')],
      ergibt(dazu(b(wu), (s) => arm(s, xZ, 170, xZ, 170 - R)), 'a) F_u greift am Rand an, der Hebelarm ist d : 2. M in N·mm, weil d in mm steht:', `${f('F_u')} = 2 · ${m(`${fmt(p.M * 1000)} N·mm`)} : ${l(`${p.d} mm`)} = ${f(`${fmt(Fu)} N`)}`),
      [`b) Jetzt nur die Welle ansehen. Zwei Kräfte sind unbekannt. Lege den Drehpunkt ins Lager ${m('A')}. Dann fällt F_A weg. F_u hat den Arm ${l('a')}, F_B den Arm ${l('l')}.`, dazu(hebe(b(wu), `a = ${p.a}`, `l = ${p.l}`), (s) => ring(s, 170, 170, 21))],
      [`Gleichgewicht um A: F_u dreht ↻, F_B dreht ↺. F_B steht mal l, also durch l teilen.`, mitZeilen(dazu(b(wu), (s) => ring(s, 170, 170, 21)), ['F_B · l = F_u · a', 'F_B = F_u · a : l'])],
      ergibt(b(wB), 'Einsetzen, Millimeter kürzt sich:', `${f('F_B')} = ${f(`${fmt(Fu)} N`)} · ${l(`${p.a} mm`)} : ${l(`${p.l} mm`)} = ${f(`${fmt(FB)} N`)}`),
      ergibt(b(wA), 'Beide Lager zusammen tragen F_u. Der Rest ist also für A:', `${f('F_A')} = ${f(`${fmt(Fu)} N`)} − ${f(`${fmt(FB)} N`)} = ${f(`${fmt(FA)} N`)}`),
      [`Kontrolle mit Drehpunkt B: ${fmt(FA)} N · ${p.l} mm ≈ ${fmt(FA * p.l)} N·mm und ${fmt(Fu)} N · ${p.l - p.a} mm = ${fmt(Fu * (p.l - p.a))} N·mm. Gleich. Das Rad sitzt näher bei A, darum trägt A mehr.`, mitZeilen(b(wA), ['um B: F_A · l = F_u · (l − a)'])],
    ]);
  },

  u24: (p) => {
    const nT = p.v / ((Math.PI * p.dT) / 1000), i = p.z2 / p.z1, nK = nT * i, FG = p.m * g, MT = (FG * p.dT) / 2000, MK = MT / i, F = MK / (p.lK / 1000), P = { dT: p.dT, i, l1: p.lK }, q = geoW(P);
    const b = (o: { T?: string; K?: string; F?: string; n?: string } = {}): Bild => dazu(winde(P, { F1: o.F ?? 'F = ?', FG: `m = ${p.m} kg`, M1: o.K ?? 'M_K = ?', M2: o.T ?? 'M_T = ?' }), (s) => { if (o.n) lab(s, 20, 250, o.n, { fill: C.INK, 'font-size': 17 }); });
    const n = `n_K = ${fmt(nK, 1)}/min`, T = `M_T = ${fmt(MT, 1)} N·m`, KK = `M_K = ${fmt(MK, 2)} N·m`;
    return E([
      [gegGes(`m = ${p.m} kg, ${w(`v = ${p.v} m/min`)}, ${l(`d = ${p.dT} mm`)}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${l(`l = ${p.lK} mm`)}`, `a) Kurbeldrehzahl n_K, b) ${m('M_T')}, c) ${f('Handkraft F')}`), nurBis(b(), 'bauteil')],
      [`Es geht zweimal den gleichen Weg: Last, Trommel, Zahnräder, Kurbel. Zuerst mit der ${w('Bewegung')}, dann mit der ${f('Kraft')}.`, dazu(b(), (s) => { ring(s, q.cx, q.cy, 14); ring(s, q.pX, q.pY, 14); })],
      rechne(dazu(b(), (s) => s.append(el('circle', { cx: q.cx, cy: q.cy, r: q.Rt, fill: 'none', stroke: C.V, 'stroke-width': 5 }))), 'a) Pro Umdrehung wickelt die Trommel π · d Seil auf. Wie oft steckt das in v?', `n_T = ${w(`${p.v} m/min`)} : (π · ${l(`${fmt(p.dT / 1000, 3)} m`)}) = ${fmt(nT, 2)}/min`),
      ergibt(wEingriff(b({ n }), P), 'Das kleine Ritzel muss öfter drehen als das grosse Rad. Also mal z_2 : z_1. Die Kurbel dreht mit dem Ritzel:', `n_K = ${fmt(nT, 2)}/min · ${p.z2} : ${p.z1} = ${fmt(nK, 1)}/min`),
      rechne(hebe(b({ n }), `m = ${p.m} kg`), 'b) Gegeben ist eine Masse. Zuerst die Gewichtskraft:', `${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG, 1)} N`)}`),
      ergibt(wTrommel(b({ n, T }), P), 'Das Seil zieht am Radius der Trommel:', `${m('M_T')} = ${f(`${fmt(FG, 1)} N`)} · ${l(`${fmt(p.dT / 2000, 4)} m`)} = ${m(`${fmt(MT, 1)} N·m`)}`),
      rechne(wEingriff(b({ n, T, K: KK }), P), 'c) Am Ritzel ist das Drehmoment kleiner. Es dreht dafür schneller:', `${m('M_K')} = ${m(`${fmt(MT, 1)} N·m`)} · ${p.z1} : ${p.z2} = ${m(`${fmt(MK, 2)} N·m`)}`),
      ergibt(wKurbel(b({ n, T, K: KK, F: `F = ${fmt(F, 1)} N` }), P), 'An der Kurbel zählt der ganze Arm l:', `${f('F')} = ${m(`${fmt(MK, 2)} N·m`)} : ${l(`${fmt(p.lK / 1000, 3)} m`)} = ${f(`${fmt(F, 1)} N`)}`),
      [`Kontrolle über die Arbeit pro Minute. Last: ${fmt(FG, 1)} N · ${p.v} m ≈ ${fmt(FG * p.v)} N·m. Hand: ${fmt(F, 1)} N · Kurbelweg ${fmt(2 * Math.PI * (p.lK / 1000) * nK)} m ≈ ${fmt(F * 2 * Math.PI * (p.lK / 1000) * nK)} N·m. Kleine Kraft, langer Weg. Passt.`, mitZeilen(b({ n, T, K: KK, F: `F = ${fmt(F, 1)} N` }), ['Kraft · Weg ist auf beiden Seiten gleich'])],
    ]);
  },

  // Knobelaufgabe aus knobel-rot, erscheint in diesem Kapitel
  'kn-umf2': (p) => {
    const d = p.mod * p.z, V = (Math.PI * d * d * p.b) / 4e6, mk = V * 7.85, Fu = (2000 * p.M) / d, A = (Math.PI * (d / 100) ** 2) / 4;
    const k = (t = 'd = m · z'): Bild => () => K.koerper('zylinder', 'Stahl', { d: t, L: `b = ${p.b}` }, `Stirnrad m = ${p.mod}, z = ${p.z}`), wd = `d = ${d}`;
    /** Ansicht von vorne: Scheibe mit Umfangskraft am Teilkreis. */
    const vorne = (F = 'F_u = ?', r = false): Bild => () => { const s = B.rad({ d }, { typ: 'zahn', M: `M = ${p.M} N·m`, Fu: F }); if (r) { const R = Math.max(45, Math.min(105, d * 0.4)); arm(s, 330, 150, 330, 150 - R); lab(s, 339, 152 - R / 2, 'r'); } return s; };
    const grund: Bild = () => { const s = blatt(250, 'Grundfläche der Scheibe'); s.append(el('circle', { cx: 300, cy: 125, r: 95, fill: '#a9cbee', stroke: C.STAHLRAND, 'stroke-width': 2 })); massV(s, 30, 220, 160, wd, 296); txt(s, 300, 132, 'A', { 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle' }); return s; };
    return E([
      [gegGes(`Modul ${l(`m = ${p.mod} mm`)}, z = ${p.z}, ${l(`b = ${p.b} mm`)}, ${m(`M = ${p.M} N·m`)}, ρ = 7,85 kg/dm³`, `a) ${l('Teilkreis d')}, b) Masse, c) ${f('Umfangskraft F_u')}`), k()],
      ergibt(hebe(k(wd), wd), 'a) Ohne Durchmesser geht nichts weiter. Jeder Zahn braucht am Teilkreis Platz. Modul mal Zähnezahl:', `${l('d')} = ${p.mod} mm · ${p.z} = ${l(`${d} mm`)}`),
      rechne(grund, 'b) Masse ist Volumen mal Dichte. Die Dichte gilt pro dm³. Rechne darum in dm (100 mm = 1 dm). Zuerst die Kreisfläche:', `A = π · (${l(`${fmt(d / 100)} dm`)})² : 4 = ${fmt(A, 3)} dm²`),
      rechne(hebe(k(wd), `b = ${p.b}`), 'Fläche mal Breite gibt das Volumen:', `V = ${fmt(A, 3)} dm² · ${l(`${fmt(p.b / 100)} dm`)} = ${fmt(V, 3)} dm³`),
      ergibt(k(wd), 'Mal Dichte, dm³ kürzt sich:', `m = ${fmt(V, 3)} dm³ · 7,85 kg/dm³ = ${fmt(mk)} kg`),
      [`c) Jetzt von vorne schauen. Die Masse spielt hier keine Rolle. F_u wirkt am Teilkreis, der Hebelarm ist der ${l('Radius d : 2')}. Umstellen: mal 2, durch d.`, mitZeilen(vorne(undefined, true), ['F_u · d : 2 = M', 'F_u = 2 · M : d'])],
      ergibt(vorne(`F_u = ${fmt(Fu)} N`), 'd in Meter einsetzen:', `${f('F_u')} = 2 · ${m(`${p.M} N·m`)} : ${l(`${fmt(d / 1000, 3)} m`)} = ${f(`${fmt(Fu)} N`)}`),
      [`Kontrolle: ${fmt(Fu)} N · ${fmt(d / 2000, 3)} m ≈ ${fmt((Fu * d) / 2000)} N·m = M. Und die Masse: Ein Würfel von 1 dm Stahl wiegt 7,85 kg. Bei ${fmt(V, 3)} dm³ sind ${fmt(mk)} kg richtig.`, mitZeilen(vorne(`F_u = ${fmt(Fu)} N`, true), [`F_u · d : 2 ≈ ${fmt((Fu * d) / 2000)} N·m = M`])],
    ]);
  },
};
