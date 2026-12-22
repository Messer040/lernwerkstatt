// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, el, gross, line } from '../../../core/draw/svg';
import * as B from './bilder';
import { arm, bildVon, ergibt, rechne, ring, setz } from '../drehmoment/erklaerung-hilfe';
import { geoPaar, geoZ, lab, radRadius, zPaar } from './erklaerung-hilfe';
import { RB } from './rb';
import { SCHRITTE_MEHRSTUFIG } from './erklaerung-mehrstufig';

type S = SVGSVGElement;
/** Beide Hebelarme bis zum Zahneingriff. */
const arme = (b: Bild, q: { r1: number; c1: number; c2: number; cy: number }): Bild => dazu(b, (s) => { arm(s, q.c1, q.cy, q.c1 + q.r1 - 2, q.cy); arm(s, q.c2, q.cy, q.c1 + q.r1 + 2, q.cy); ring(s, q.c1 + q.r1, q.cy, 9); });

export const SCHRITTE: SchrittMap = {
  ...SCHRITTE_MEHRSTUFIG,

  u1: (p) => {
    const Fu = (2000 * p.M) / p.d, d = fmt(p.d / 1000, 3), b = (F = 'F_u = ?'): Bild => () => B.rad(p, { typ: 'riemen', M: `M = ${p.M} N·m`, Fu: F }), w = `F_u = ${fmt(Fu)} N`;
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d = ${p.d} mm`)}`, `${f('Umfangskraft F_u')} in N`), nurBis(b(), 'mass')],
      [`Stell dir das Rad als Hebel vor. Die Achse ist der Drehpunkt. Der Riemen zieht aussen am Rand. Der Hebelarm ist also der ${l('Radius r')}, nicht der ganze Durchmesser.`, radRadius(b(), p.d)],
      [`Drehmoment ist Kraft mal Hebelarm. F_u steht mal d : 2. Zum Umstellen: mal 2, dann durch d.`, mitZeilen(radRadius(b(), p.d), ['F_u · d : 2 = M', 'F_u = 2 · M : d'])],
      rechne(hebe(b(), `d = ${p.d}`), 'M steht in N·m. Darum muss d auch in Meter stehen. Teile durch 1000:', l(`d = ${p.d} mm = ${d} m`)),
      ergibt(b(w), 'Einsetzen, Meter kürzt sich:', `${f('F_u')} = 2 · ${m(`${p.M} N·m`)} : ${l(`${d} m`)} = ${f(`${fmt(Fu)} N`)}`),
      [`Kontrolle: ${fmt(Fu)} N · ${fmt(p.d / 2000, 4)} m ≈ ${fmt((Fu * p.d) / 2000)} N·m. Das ist wieder M. Bei nur ${p.d / 2} mm Hebelarm muss die Kraft so gross sein.`, mitZeilen(radRadius(b(w), p.d), [`F_u · r ≈ ${fmt(p.M)} N·m = M`])],
    ]);
  },

  u2: (p) => {
    const M = (p.Fu * p.d) / 2000, r = fmt(p.d / 2000, 3), b = (t = 'M = ?'): Bild => () => B.rad(p, { typ: 'zahn', M: t, Fu: `F_u = ${p.Fu} N` }), w = `M = ${fmt(M)} N·m`;
    return E([
      [gegGes(`${f(`F_u = ${p.Fu} N`)}, Teilkreis ${l(`d = ${p.d} mm`)}`, `${m('Drehmoment M')} in N·m`), nurBis(b(), 'mass')],
      [`Das Gegenrad drückt am Teilkreis auf den Zahn. Das ist die gestrichelte Linie. Die Kraft steht rechtwinklig zum ${l('Radius')}. Also ist der Radius der Hebelarm.`, radRadius(b(), p.d)],
      rechne(radRadius(b(), p.d), 'Gegeben ist der Durchmesser. Halbiere ihn und rechne in Meter:', `${l('d : 2')} = ${p.d} mm : 2 = ${p.d / 2} mm = ${l(`${r} m`)}`),
      [`Gesucht ist M. Es steht schon allein. Du brauchst nur Kraft mal Hebelarm: ${eq(`${m('M')} = ${f(`${p.Fu} N`)} · ${l(`${r} m`)}`)}`, mitZeilen(b(), [`M = F_u · d : 2`, `M = ${p.Fu} N · ${r} m`])],
      ergibt(b(w), 'Ausrechnen:', m(`M = ${fmt(M)} N·m`)),
      [`Kontrolle rückwärts: 2 · ${fmt(M)} N·m : ${fmt(p.d / 1000, 3)} m ≈ ${p.Fu} N. Das ist wieder F_u. Mit dem ganzen Durchmesser käme doppelt so viel heraus, also falsch.`, mitZeilen(radRadius(b(w), p.d), [`2 · M : d ≈ ${p.Fu} N = F_u`])],
    ]);
  },

  u4: (p) => {
    const M = (p.FG * p.d) / 2000, Fu = (p.FG * p.d) / p.d2, Rz = Math.max(70, Math.min(105, p.d2 * 0.22)), Rt = (Rz * p.d) / p.d2, cx = 270, cy = 135;
    const b = (o: { Fu?: string; M?: string } = {}): Bild => () => B.trommel(p, o), wM = { M: `M = ${fmt(M)} N·m` }, w = { ...wM, Fu: `F_u = ${fmt(Fu)} N` };
    const rT = (q: Bild): Bild => dazu(q, (s) => { arm(s, cx, cy, cx + Rt, cy); }), rZ = (q: Bild): Bild => dazu(q, (s) => { arm(s, cx, cy, cx, cy - Rz); });
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, Trommel ${l(`d_T = ${p.d} mm`)}, Zahnrad ${l(`d = ${p.d2} mm`)}`, `a) ${m('Drehmoment M')}, b) ${f('Umfangskraft F_u')}`), nurBis(b(), 'mass')],
      [`Folge der Kraft: Die Last zieht am Seil. Das Seil dreht die Trommel. Trommel und Zahnrad sitzen fest auf ${m('einer Welle')}. Darum haben beide das gleiche Drehmoment.`, dazu(b(), (s) => ring(s, cx, cy, 14))],
      rechne(rT(b()), 'Das Seil zieht am Rand der Trommel. Hebelarm ist ihr Radius:', `${l('d_T : 2')} = ${p.d} mm : 2 = ${l(`${fmt(p.d / 2000, 3)} m`)}`),
      ergibt(rT(b(wM)), 'a) Kraft mal Hebelarm:', `${m('M')} = ${f(`${p.FG} N`)} · ${l(`${fmt(p.d / 2000, 3)} m`)} = ${m(`${fmt(M)} N·m`)}`),
      [`b) Am Zahnrad hält F_u dagegen. Der Hebelarm ist jetzt der Radius des Zahnrads. Das ist der längere Arm. Umstellen wie immer: mal 2, durch d.`, mitZeilen(rZ(b(wM)), ['F_u · d : 2 = M', 'F_u = 2 · M : d'])],
      ergibt(rZ(b(w)), 'Einsetzen:', `${f('F_u')} = 2 · ${m(`${fmt(M)} N·m`)} : ${l(`${fmt(p.d2 / 1000, 3)} m`)} = ${f(`${fmt(Fu)} N`)}`),
      [`Kontrolle ohne M: Das Zahnrad ist ${fmt(p.d2 / p.d)}-mal so gross wie die Trommel. Die Kraft muss ${fmt(p.d2 / p.d)}-mal kleiner sein: ${p.FG} N : ${fmt(p.d2 / p.d)} ≈ ${fmt(Fu)} N. Passt.`, mitZeilen(rZ(rT(b(w))), [`d : d_T = ${fmt(p.d2 / p.d)}`, `F_G : F_u = ${fmt(p.FG / Fu)}`])],
    ]);
  },

  u18: (p) => {
    const alt = (2000 * p.M) / p.d, neu = (2000 * p.M) / p.dn, M = `M = ${p.M} N·m`;
    const vorher: Bild = () => B.rad({ d: p.d }, { typ: 'riemen', M, Fu: 'F_u', dlab: `d alt = ${p.d}` }), b = (F = 'F_u = ?'): Bild => () => B.rad({ d: p.dn }, { typ: 'riemen', M, Fu: F, dlab: `d neu = ${p.dn}` });
    return E([
      [gegGes(`${m(M)} bleibt gleich, vorher ${l(`d = ${p.d} mm`)}, neu ${l(`d = ${p.dn} mm`)}`, `a) Was macht F_u? b) ${f('F_u neu')}`), nurBis(vorher, 'mass')],
      [`Vorher: Der Riemen zieht mit dem kurzen Hebelarm r. Merke dir seine Länge.`, radRadius(vorher, p.d)],
      [`a) Neu: Der Hebelarm ist ${p.k}-mal so lang. Das Drehmoment ist gleich. Mit einem längeren Hebel brauchst du weniger Kraft. F_u wird ${f('kleiner')}.`, radRadius(b(), p.dn)],
      rechne(hebe(b(), `d neu = ${p.dn}`), 'b) Rechne mit dem neuen Durchmesser, in Meter:', l(`d = ${p.dn} mm = ${fmt(p.dn / 1000, 3)} m`)),
      ergibt(b(`F_u = ${fmt(neu)} N`), 'Umgestellt ist F_u = 2 · M : d. Einsetzen:', `${f('F_u')} = 2 · ${m(`${p.M} N·m`)} : ${l(`${fmt(p.dn / 1000, 3)} m`)} = ${f(`${fmt(neu)} N`)}`),
      [`Kontrolle: Vorher waren es ${fmt(alt)} N. Durch ${p.k} gibt das ${fmt(alt / p.k)} N. ${p.k}-facher Arm, ${p.k}-mal kleinere Kraft. Das passt zu a).`, mitZeilen(radRadius(b(`F_u = ${fmt(neu)} N`), p.dn), [`vorher: ${fmt(alt)} N`, `nachher: ${fmt(neu)} N`])],
    ]);
  },

  u19: (p) => {
    const d = (2000 * p.M) / p.Fmax, b = (t = 'd = ?'): Bild => () => B.rad({ d }, { typ: 'riemen', M: `M = ${p.M} N·m`, Fu: `F_u = ${p.Fmax} N`, dlab: t });
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, höchstens ${f(`F_u = ${p.Fmax} N`)}`, `kleinster ${l('Durchmesser d')} in mm`), nurBis(b(), 'mass')],
      [`Der Riemen darf nicht stärker ziehen. Das Drehmoment ist aber fest. Dann muss der ${l('Hebelarm')} lang genug sein. Gesucht ist die Grenze.`, radRadius(b(), d)],
      [`d steht mal F_u und durch 2. Mach beides rückgängig: mal 2, dann durch F_u.`, mitZeilen(b(), ['F_u · d : 2 = M', 'd = 2 · M : F_u'])],
      rechne(b(), 'Einsetzen, Newton kürzt sich:', `${l('d')} = 2 · ${m(`${p.M} N·m`)} : ${f(`${p.Fmax} N`)} = ${l(`${fmt((2 * p.M) / p.Fmax, 3)} m`)}`),
      ergibt(b(`d = ${fmt(d)}`), 'Gefragt sind mm. Rechne mal 1000:', `${l('d')} = ${l(`${fmt(d)} mm`)}`),
      [`Kontrolle: ${p.Fmax} N · ${fmt(d / 2000, 4)} m ≈ ${fmt((p.Fmax * d) / 2000)} N·m = M. Eine kleinere Scheibe hätte einen kürzeren Arm. Dann wäre die Kraft zu gross für den Riemen.`, mitZeilen(radRadius(b(`d = ${fmt(d)}`), d), [`F_u · d : 2 ≈ ${fmt(p.M)} N·m = M`])],
    ]);
  },

  u3: (p) => {
    const Fu = (2000 * p.M1) / p.d1, M2 = (p.M1 * p.d2) / p.d1, q = geoPaar(p), b = (F = 'F_u = ?', M = 'M_2 = ?'): Bild => () => B.paar(p, { M1: `M_1 = ${p.M1} N·m`, M2: M, Fu: F }), w1 = `F_u = ${fmt(Fu)} N`, w2 = `M_2 = ${fmt(M2)} N·m`;
    return E([
      [gegGes(`${m(`M_1 = ${p.M1} N·m`)}, ${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}`, `a) ${f('Umfangskraft F_u')}, b) ${m('Drehmoment M_2')}`), nurBis(b(), 'mass')],
      [`Folge der Kraft: Rad 1 dreht ↻. Sein Zahn drückt Rad 2 nach unten. Rad 2 drückt gleich stark zurück. Am Zahneingriff gibt es also nur ${f('eine')} Kraft F_u für beide Räder.`, dazu(b(), (s) => ring(s, q.c1 + q.r1, q.cy, 14))],
      [`Verschieden sind nur die Hebelarme: am Rad 1 ${l(`d_1 : 2 = ${p.d1 / 2} mm`)}, am Rad 2 ${l(`d_2 : 2 = ${p.d2 / 2} mm`)}.`, arme(b(), q)],
      ergibt(b(w1), 'a) Beginne beim Rad 1, dort kennst du das Drehmoment. Umgestellt und in Meter:', `${f('F_u')} = 2 · ${m(`${p.M1} N·m`)} : ${l(`${fmt(p.d1 / 1000, 3)} m`)} = ${f(`${fmt(Fu)} N`)}`),
      ergibt(b(w1, w2), 'b) Die gleiche Kraft wirkt am Rad 2 mit dem längeren Arm:', `${m('M_2')} = ${f(`${fmt(Fu)} N`)} · ${l(`${fmt(p.d2 / 2000, 3)} m`)} = ${m(`${fmt(M2)} N·m`)}`),
      [`Kontrolle ohne F_u: Rad 2 ist ${fmt(p.d2 / p.d1)}-mal so gross. Also ${p.M1} N·m · ${fmt(p.d2 / p.d1)} ≈ ${fmt(M2)} N·m. Gleiche Kraft, längerer Arm, grösseres Drehmoment.`, mitZeilen(arme(b(w1, w2), q), [`d_2 : d_1 = ${fmt(p.d2 / p.d1)}`, `M_2 : M_1 = ${fmt(M2 / p.M1)}`])],
    ]);
  },

  u6: (p) => {
    const d1 = p.m * p.z1, Fu = (2000 * p.M1) / d1, M2 = (p.M1 * p.z2) / p.z1, q = geoZ(p), b = (F = 'F_u = ?', M = 'M_2 = ?') => zPaar(p, { Fu: F, M2: M }), w1 = `F_u = ${fmt(Fu)} N`, w2 = `M_2 = ${fmt(M2)} N·m`;
    return E([
      [gegGes(`${m(`M_1 = ${p.M1} N·m`)}, Modul ${l(`m = ${fmt(p.m)} mm`)}, z_1 = ${p.z1}, z_2 = ${p.z2}`, `a) ${f('F_u')} am Ritzel, b) ${m('M_2')}`), nurBis(b(), 'bauteil')],
      [`Rad 1 drückt am Zahneingriff auf Rad 2. Beide spüren die gleiche Kraft ${f('F_u')}. Du kennst M_1, also beginnst du am kleinen Rad.`, dazu(b(), (s) => ring(s, q.c1 + q.r1, q.cy, 13))],
      rechne(dazu(b(), (s) => arm(s, q.c1 - q.r1, q.cy, q.c1 + q.r1, q.cy)), 'Der Durchmesser fehlt. Modul mal Zähnezahl gibt den Teilkreis:', `${l('d_1')} = ${fmt(p.m)} mm · ${p.z1} = ${l(`${fmt(d1)} mm`)}`),
      rechne(b(), 'd_1 ist in mm. Rechne darum auch M_1 in N·mm um, mal 1000:', m(`M_1 = ${p.M1} N·m = ${fmt(p.M1 * 1000)} N·mm`)),
      ergibt(b(w1), 'a) Hebelarm ist d_1 : 2, darum steht oben die 2:', `${f('F_u')} = 2 · ${m(`${fmt(p.M1 * 1000)} N·mm`)} : ${l(`${fmt(d1)} mm`)} = ${f(`${fmt(Fu)} N`)}`),
      ergibt(arme(b(w1, w2), q), 'b) Gleiche Kraft, aber längerer Arm am Rad 2. Die Arme verhalten sich wie die Zähnezahlen:', `${m('M_2')} = ${m(`${p.M1} N·m`)} · ${p.z2} : ${p.z1} = ${m(`${fmt(M2)} N·m`)}`, '', 32),
      [`Kontrolle über F_u: d_2 = ${fmt(p.m)} · ${p.z2} = ${fmt(p.m * p.z2)} mm. ${fmt(Fu)} N · ${fmt((p.m * p.z2) / 2000, 4)} m ≈ ${fmt(M2)} N·m. Passt. Das grosse Rad hat mehr Drehmoment, dreht aber langsamer.`, mitZeilen(b(w1, w2), [`F_u · d_2 : 2 ≈ ${fmt(M2)} N·m = M_2`])],
    ]);
  },

  u7: (p) => {
    const i = p.z2 / p.z1, M2 = p.M1 * i, r1 = p.z1 * 1.6, r2 = p.z2 * 1.9, w = `M_2 = ${fmt(M2)} N·m`;
    const b = (t?: string): Bild => (t ? setz(() => B.zahnriemen(p, { M2: t }), t, { x: 470, y: 120 + r2 + 34, 'text-anchor': 'start' }) : () => B.zahnriemen(p));
    return E([
      [gegGes(`${m(`M_1 = ${p.M1} N·m`)}, z_1 = ${p.z1}, z_2 = ${p.z2}`, `a) Übersetzung i, b) ${m('M_2')}`), nurBis(b(), 'bauteil')],
      [`Der Riemen verbindet beide Scheiben. Er zieht an beiden mit der ${f('gleichen Kraft')}. Die Spannrolle hält ihn nur straff. Sie zählt nicht mit.`, hebe(b(), 'Spannrolle (drückt von aussen)')],
      [`Die grosse Scheibe hat den längeren Hebelarm. Darum bekommt sie mehr Drehmoment. Wie viel mehr, sagt die Übersetzung i: getriebene Zähne durch treibende Zähne.`, dazu(hebe(b(), `z_1 = ${p.z1}`, `z_2 = ${p.z2}`), (s) => { arm(s, 140, 120, 140, 120 - r1); arm(s, 440, 120, 440, 120 - r2); })],
      ergibt(b(), 'a)', `i = z_2 : z_1 = ${p.z2} : ${p.z1} = ${fmt(i, 3)}`, 'Ohne Einheit'),
      ergibt(b(w), 'b) Das Drehmoment wächst mit i:', `${m('M_2')} = ${fmt(i, 3)} · ${m(`${p.M1} N·m`)} = ${m(`${fmt(M2)} N·m`)}`),
      [`Kontrolle: ${fmt(M2)} N·m : ${p.M1} N·m ≈ ${fmt(M2 / p.M1, 3)} = i. Die getriebene Scheibe ist grösser, also muss M_2 grösser als M_1 sein. Stimmt.`, mitZeilen(b(w), [`M_2 : M_1 ≈ ${fmt(i, 3)} = i`])],
    ]);
  },

  u8: (p) => {
    const i = p.z2 / p.z1, n2 = p.n1 / i, M1 = p.M2 / i, b = (n?: string, M = 'M_1 = ?'): Bild => () => gross(B.schnecke(p, { n2: n, M1: M }), 16), wn = `n_2 = ${fmt(n2)}/min`, wM = `M_1 = ${fmt(M1)} N·m`;
    return E([
      [gegGes(`${m(`M_2 = ${p.M2} N·m`)}, z_1 = ${p.z1}, z_2 = ${p.z2}, n_1 = ${p.n1}/min`, `a) Drehzahl n_2, b) ${m('M_1')} am Motor`), nurBis(b(), 'bauteil')],
      [`Der Motor dreht die Schnecke. Bei einer Umdrehung schiebt sie das Schneckenrad um ${p.z1 === 1 ? 'einen Zahn' : 'zwei Zähne'} weiter. Die Gangzahl zählt also wie eine Zähnezahl.`, dazu(hebe(b(), `z_1 = ${p.z1} (Schnecke)`), (s) => ring(s, 360, 192, 15))],
      rechne(hebe(b(), `z_2 = ${p.z2}`), 'Für eine ganze Radumdrehung braucht die Schnecke viele Umdrehungen. Genau das ist i:', `i = z_2 : z_1 = ${p.z2} : ${p.z1} = ${fmt(i)}`),
      ergibt(b(wn), 'a) Das Rad dreht i-mal langsamer. Also teilen:', `n_2 = ${p.n1}/min : ${fmt(i)} = ${fmt(n2)}/min`),
      [`b) Langsam heisst stark: Das Rad hat i-mal mehr Drehmoment als der Motor. Gesucht ist das kleinere. ${eq(`${m('M_2')} = i · ${m('M_1')}`)}, also teilst du durch i.`, mitZeilen(hebe(b(wn), `M_2 = ${p.M2} N·m`), ['i · M_1 = M_2', 'M_1 = M_2 : i'])],
      ergibt(b(wn, wM), 'Einsetzen:', `${m('M_1')} = ${m(`${p.M2} N·m`)} : ${fmt(i)} = ${m(`${fmt(M1, 3)} N·m`)}`),
      [`Kontrolle: M · n muss ohne Verluste auf beiden Seiten gleich sein. Motor ${fmt(M1, 3)} · ${p.n1} ≈ ${fmt(M1 * p.n1)}, Rad ${p.M2} · ${fmt(n2)} ≈ ${fmt(p.M2 * n2)}. Passt. In Wirklichkeit braucht der Motor wegen Reibung mehr.`, mitZeilen(b(wn, wM), [`M_1 · n_1 ≈ ${fmt(M1 * p.n1)}`, `M_2 · n_2 ≈ ${fmt(p.M2 * n2)}`])],
    ]);
  },

  u10: (p) => {
    const F = (2000 * p.M1) / p.d1, M2 = p.M1 * p.i, r = 100 / p.i, w1 = `F = ${fmt(F)} N`, w2 = `M_2 = ${fmt(M2)} N·m`;
    const b = (t = 'F = ?', M = 'M_2 = ?'): Bild => tausche(setz(setz(() => B.verdichter(p), 'M_2 = ?', { x: 24, y: 254 }), 'F = ?', { x: 300, y: 22 }), ['F = ?', t], ['M_2 = ?', M]);
    return E([
      [gegGes(`${m(`M_1 = ${p.M1} N·m`)}, Motorscheibe ${l(`d_w1 = ${p.d1} mm`)}, i = ${fmt(p.i)}`, `a) ${f('Riemenkraft F')}, b) ${m('M_2')} am Kompressor`), nurBis(b(), 'bauteil')],
      [`Der Motor rechts dreht ↻. Der Riemen läuft oben zur kleinen Scheibe hin. Dort wird er gezogen. Diese ${f('Zugkraft F')} dreht links das Schwungrad.`, hebe(b(), 'F = ?')],
      [`Du kennst M_1. Darum beginnst du an der Motorscheibe. F zieht an ihrem Rand, der Hebelarm ist ${l(`d_w1 : 2 = ${p.d1 / 2} mm`)}.`, mitZeilen(dazu(b(), (s) => arm(s, 470, 130, 470, 130 - r)), ['F · d_w1 : 2 = M_1', 'F = 2 · M_1 : d_w1'])],
      rechne(b(), 'd_w1 steht in mm, also M_1 in N·mm:', m(`M_1 = ${p.M1} N·m = ${fmt(p.M1 * 1000)} N·mm`)),
      ergibt(b(w1), 'a)', `${f('F')} = 2 · ${m(`${fmt(p.M1 * 1000)} N·mm`)} : ${l(`${p.d1} mm`)} = ${f(`${fmt(F)} N`)}`),
      ergibt(dazu(b(w1, w2), (s) => arm(s, 170, 130, 170, 30)), 'b) Am Schwungrad zieht der gleiche Riemen, aber mit i-mal längerem Arm:', `${m('M_2')} = ${fmt(p.i)} · ${m(`${p.M1} N·m`)} = ${m(`${fmt(M2)} N·m`)}`),
      [`Kontrolle: Das Schwungrad hat d = ${fmt(p.i)} · ${p.d1} mm = ${fmt(p.i * p.d1)} mm. ${fmt(F)} N · ${fmt((p.i * p.d1) / 2000, 4)} m ≈ ${fmt(M2)} N·m. Stimmt mit b) überein.`, mitZeilen(b(w1, w2), [`F · d_w2 : 2 ≈ ${fmt(M2)} N·m = M_2`])],
    ]);
  },

  u22: (p) => {
    const Fu = (2000 * p.M1) / p.d1, k = p.d2 / p.d1, q = geoPaar(p), b = (F = 'F_u', M = 'M_2 = ?'): Bild => () => B.paar(p, { M1: `M_1 = ${p.M1} N·m`, M2: M, Fu: F });
    return E([
      [`Beginne am Zahneingriff. Dort berühren sich die Räder. Rad 1 drückt auf Rad 2, und Rad 2 drückt gleich stark zurück. Die Umfangskraft ist also ${f('an beiden Rädern gleich gross')}.`, dazu(b(), (s) => ring(s, q.c1 + q.r1, q.cy, 14))],
      ergibt(b(`F_u = ${fmt(Fu)} N`), 'Ausgerechnet am Rad 1:', `${f('F_u')} = 2 · ${m(`${p.M1} N·m`)} : ${l(`${fmt(p.d1 / 1000, 3)} m`)} = ${f(`${fmt(Fu)} N`)}`),
      [`Jetzt die Hebelarme. Rad 2 hat den längeren Radius. Gleiche Kraft mal längerer Arm: ${m('Rad 2 (gross)')} hat das grössere Drehmoment.`, arme(b(`F_u = ${fmt(Fu)} N`), q)],
      ergibt(b(`F_u = ${fmt(Fu)} N`, `M_2 = ${fmt(p.M1 * k)} N·m`), `Der Durchmesser ist ${fmt(k)}-mal so gross, das Drehmoment auch:`, `${m('M_2')} = ${m(`${p.M1} N·m`)} · ${fmt(k)} = ${m(`${fmt(p.M1 * k)} N·m`)}`),
      [`Zur Drehzahl: Am Eingriff läuft an beiden Rädern gleich viel Umfang vorbei. Der grosse Umfang braucht dafür länger. ${m('Rad 2 (gross)')} dreht langsamer. Merke: Mehr Drehmoment kostet Drehzahl.`, mitZeilen(dazu(b('F_u'), (s) => { [[q.c1, q.r1], [q.c2, q.r2]].forEach(([x, r]) => s.append(el('circle', { cx: x, cy: q.cy, r, fill: 'none', stroke: C.V, 'stroke-width': 4 }))); }), [`Rad 1: ${fmt(k)} Umdrehungen`, 'Rad 2: 1 Umdrehung'])],
    ]);
  },

  u20: (p) => {
    const r = p.d1 / 2, k = p.l / r, FK = p.F * k, b = (F = 'F_K = ?'): Bild => tausche(setz(() => B.velo({ ...p, d2: 70, D: 680 }, { nurKette: true }), 'F_K = ?', { x: 296 }), ['F_K = ?', F]);
    return E([
      [`Der Fuss drückt auf die Kurbel. Die Kurbel dreht das Kettenblatt. Beide sitzen auf ${m('derselben Welle')} und haben das gleiche Drehmoment.`, dazu(b(), (s) => ring(s, 215, 170, 13))],
      [`Vergleiche die Hebelarme. Der Fuss hat die lange Kurbel: ${l(`${p.l} mm`)}. Die Kette hat nur den Radius des Kettenblatts: ${l(`${p.d1} mm : 2 = ${r} mm`)}.`, mitZeilen(dazu(b(), (s) => { arm(s, 127, 170, 215, 170); arm(s, 215, 170, 215, 128); }), [`Kurbel: ${p.l} mm`, `Radius: ${r} mm`])],
      [`Im Kopf: ${p.l} : ${r} = ${fmt(k)}. Die Kette hat den ${fmt(k)}-mal kürzeren Arm. Also muss sie ${fmt(k)}-mal so stark ziehen wie der Fuss.`, mitZeilen(b(), ['F_K · r = F · l', `F_K = F · (l : r) = F · ${fmt(k)}`])],
      ergibt(b(`F_K = ${fmt(FK, 0)} N`), 'Resultat:', `${f('F_K')} = ${f(`${p.F} N`)} · ${fmt(k)} = ${f(`${fmt(FK, 0)} N`)}`),
      [`Prüfe die anderen Werte: ${fmt(FK / 10, 0)} N wäre weniger als deine Fusskraft. Das geht nicht bei kürzerem Arm. ${fmt(FK * 10, 0)} N wäre ${fmt(k * 10, 0)}-mal F, so gross ist das Verhältnis nie.`, mitZeilen(b(`F_K = ${fmt(FK, 0)} N`), [`F_K : F = ${fmt(k)}`])],
    ]);
  },

  u15: (p) => {
    const i = p.z2 / p.z1, falsch = i * p.M2, M1 = p.M2 / i, n2 = p.n1 / i, b = (M = 'M_1 = ?', n?: string): Bild => () => gross(B.schnecke(p, { M1: M, n2: n }), 16), wM = `M_1 = ${fmt(M1)} N·m`, wn = `n_2 = ${fmt(n2)}/min`;
    return E([
      [gegGes(`${m(`M_2 = ${p.M2} N·m`)}, z_1 = ${p.z1}, z_2 = ${p.z2}, n_1 = ${p.n1}/min`, `Fehler, richtiges ${m('M_1')}, Drehzahl n_2`), nurBis(b(), 'bauteil')],
      [`Zeile 1 prüfen: i ist getriebene Zähne durch Gangzahl der Schnecke. ${p.z2} : ${p.z1} = ${fmt(i)}. Diese Zeile stimmt.`, mitZeilen(hebe(b(), `z_2 = ${p.z2}`, `z_1 = ${p.z1} (Schnecke)`), [`i = ${p.z2} : ${p.z1} = ${fmt(i)}`])],
      [`Zeile 2 mit Gefühl prüfen: Laut Rechnung hat der kleine Motor ${fmt(falsch)} N·m und die langsame Welle nur ${p.M2} N·m. Das Getriebe macht aber langsam und stark. ${m('Hier steckt der Fehler.')}`, mitZeilen(dazu(b(`M_1 = ${fmt(falsch)} N·m`), (s) => line(s, 66, 268, 190, 268, { stroke: '#c62828', 'stroke-width': 3 })), ['schnell = schwach', 'langsam = stark'])],
      [`Richtig ist: M_2 ist i-mal so gross wie M_1. Gesucht ist das kleine M_1. Also durch i teilen, nicht mal i.`, mitZeilen(b(), ['i · M_1 = M_2', 'M_1 = M_2 : i'])],
      ergibt(b(wM), 'Einsetzen:', `${m('M_1')} = ${m(`${p.M2} N·m`)} : ${fmt(i)} = ${m(`${fmt(M1, 3)} N·m`)}`),
      ergibt(b(wM, wn), 'Bei der Drehzahl ist es ebenso: Das Rad dreht i-mal langsamer.', `n_2 = ${p.n1}/min : ${fmt(i)} = ${fmt(n2)}/min`),
      [`Kontrolle: M · n ist ohne Verluste auf beiden Seiten gleich. ${fmt(M1, 3)} · ${p.n1} ≈ ${fmt(M1 * p.n1)} und ${p.M2} · ${fmt(n2)} ≈ ${fmt(p.M2 * n2)}. Passt.`, mitZeilen(b(wM, wn), [`M_1 · n_1 ≈ ${fmt(M1 * p.n1)}`, `M_2 · n_2 ≈ ${fmt(p.M2 * n2)}`])],
    ]);
  },

  u17: (p) => {
    const P = { z1: p.z1, z2: p.z1 * p.k, M1: p.M1 }, n2 = p.n1 / p.k, M2 = p.M1 * p.k, q = geoZ(P);
    const b = (M?: string, n = 'n_2 = ?'): Bild => dazu(() => gross(B.zahnradpaar(P, { M2: M }), 17), (s) => { lab(s, q.c1 - q.r1 - 14, q.cy + 6, `n_1 = ${p.n1}/min`, { fill: C.INK, 'text-anchor': 'end' }); lab(s, q.c2 + q.r2 + 14, q.cy + 6, n, { fill: C.INK }); });
    const wM = `M_2 = ${M2} N·m`, wn = `n_2 = ${fmt(n2)}/min`;
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${P.z2}, n_1 = ${p.n1}/min, ${m(`M_1 = ${p.M1} N·m`)}`, `n_2 und ${m('M_2')}, im Kopf`), nurBis(b(), 'bauteil')],
      [`Wie oft passt z_1 in z_2? ${P.z2} : ${p.z1} = ${p.k}. Diese Zahl ist i. Mehr brauchst du nicht.`, mitZeilen(hebe(b(), `z_1 = ${p.z1}`, `z_2 = ${P.z2}`), [`i = ${P.z2} : ${p.z1} = ${p.k}`])],
      [`Das Ritzel muss ${p.k}-mal drehen, bis das grosse Rad einmal herum ist. Das grosse Rad ist also ${p.k}-mal langsamer.`, dazu(b(), (s: S) => [[q.c1, q.r1], [q.c2, q.r2]].forEach(([x, r]) => s.append(el('circle', { cx: x, cy: q.cy, r, fill: 'none', stroke: C.V, 'stroke-width': 4 }))))],
      ergibt(b(undefined, wn), 'Drehzahl: teilen.', `n_2 = ${p.n1}/min : ${p.k} = ${fmt(n2)}/min`),
      ergibt(arme(b(wM, wn), q), `Drehmoment: Am Eingriff wirkt die gleiche Kraft, aber mit ${p.k}-mal längerem Arm. Also malnehmen.`, `${m('M_2')} = ${p.k} · ${m(`${p.M1} N·m`)} = ${m(`${M2} N·m`)}`),
      [`Kontrolle: M · n bleibt gleich. ${p.M1} · ${p.n1} = ${fmt(p.M1 * p.n1)} und ${M2} · ${fmt(n2)} = ${fmt(M2 * n2)}. Langsameres Rad, grösseres Drehmoment.`, mitZeilen(b(wM, wn), [`M_1 · n_1 = ${fmt(p.M1 * p.n1)}`, `M_2 · n_2 = ${fmt(M2 * n2)}`])],
    ]);
  },

  u21: (p) => {
    const Fu = (2000 * p.M) / p.d, falsch = Fu / 2, r = fmt(p.d / 2000, 3), b = (F = 'F_u = ?'): Bild => () => B.rad(p, { typ: 'riemen', M: `M = ${p.M} N·m`, Fu: F });
    return E([
      [`Mach zuerst die Probe mit Bens Resultat. Kraft mal Hebelarm muss wieder ${m(`${p.M} N·m`)} geben. Welcher Hebelarm gilt am Rad?`, b(`F_u = ${fmt(falsch)} N`)],
      [`Von der Achse bis zum Riemen ist es nur der ${l('Radius')}. Ben hat mit ${fmt(p.d / 1000, 3)} m gerechnet. Das ist der ganze ${l('Durchmesser')}, also doppelt so lang.`, mitZeilen(radRadius(b(`F_u = ${fmt(falsch)} N`), p.d), [`r = d : 2 = ${r} m`])],
      [`Probe: ${fmt(falsch)} N · ${r} m ≈ ${fmt((falsch * p.d) / 2000)} N·m. Das ist nur die Hälfte von ${p.M} N·m. Bens Kraft ist zu klein.`, mitZeilen(radRadius(b(`F_u = ${fmt(falsch)} N`), p.d), [`Probe: ${fmt((falsch * p.d) / 2000)} N·m statt ${p.M} N·m`])],
      ergibt(radRadius(b(`F_u = ${fmt(Fu)} N`), p.d), 'Richtig mit dem Radius:', `${f('F_u')} = ${m(`${p.M} N·m`)} : ${l(`${r} m`)} = ${f(`${fmt(Fu)} N`)}`),
      [`Neue Probe: ${fmt(Fu)} N · ${r} m ≈ ${fmt((Fu * p.d) / 2000)} N·m. Jetzt stimmt es. Meter und Teilen waren bei Ben richtig. Nur der Hebelarm war falsch.`, mitZeilen(b(`F_u = ${fmt(Fu)} N`), [`F_u · r ≈ ${fmt((Fu * p.d) / 2000)} N·m = M`])],
    ]);
  },

  u23: (p) => {
    const M2 = p.i * p.M1, n2 = p.n1 / p.i, b = (M = 'M_2 = ?', n = 'n_2 = ?'): Bild => () => B.getriebeKasten({ i: `i = ${p.i}`, M1: `M_1 = ${p.M1} N·m`, M2: M, n1: `n_1 = ${p.n1}/min`, n2: n }), wM = `M_2 = ${fmt(M2)} N·m`, wn = `n_2 = ${fmt(n2)}/min`;
    return E([
      [gegGes(`i = ${p.i}, ${m(`M_1 = ${p.M1} N·m`)}, n_1 = ${p.n1}/min, ohne Reibung`, `a) ${m('M_2')} am Abtrieb, b) Drehzahl n_2`), nurBis(b(), 'bauteil')],
      [`Links treibt ein kleines Rad ein grosses an. Am Eingriff wirkt auf beide die gleiche Kraft. Das grosse Rad hat den längeren Hebelarm, also mehr Drehmoment.`, dazu(b(), (s) => { arm(s, 285, 140, 305, 131); arm(s, 349, 112, 306, 131); })],
      [`Wie viel mehr? Das sagt i. Bei i = ${p.i} ist das Drehmoment am Abtrieb ${p.i}-mal so gross. Die Drehzahl ist dafür ${p.i}-mal so klein.`, mitZeilen(hebe(b(), `i = ${p.i}`), ['M_2 = i · M_1', 'n_2 = n_1 : i'])],
      ergibt(b(wM), 'a) Malnehmen:', `${m('M_2')} = ${p.i} · ${m(`${p.M1} N·m`)} = ${m(`${fmt(M2)} N·m`)}`),
      ergibt(b(wM, wn), 'b) Teilen:', `n_2 = ${p.n1}/min : ${p.i} = ${fmt(n2)}/min`),
      [`Kontrolle: M · n muss gleich bleiben. ${p.M1} · ${p.n1} = ${fmt(p.M1 * p.n1)} und ${fmt(M2)} · ${fmt(n2)} ≈ ${fmt(M2 * n2)}. Was du an Drehmoment gewinnst, verlierst du an Drehzahl.`, mitZeilen(b(wM, wn), [`M_1 · n_1 = ${fmt(p.M1 * p.n1)}`, `M_2 · n_2 ≈ ${fmt(M2 * n2)}`])],
    ]);
  },

  u25: (p) => {
    const d1 = p.mm * p.z1, d2 = p.mm * p.z2, M1 = (p.Fu * d1) / 2000, M2 = (M1 * p.z2) / p.z1, q = geoZ(p), auf = bildVon(RB, 'u25').auf(p), b = (x = 'M_1 = ?', y = 'M_2 = ?') => tausche(auf, ['M_1 = ?', x], ['M_2 = ?', y]), w1 = `M_1 = ${fmt(M1)} N·m`, w2 = `M_2 = ${fmt(M2)} N·m`;
    return E([
      [gegGes(`höchstens ${f(`F_u = ${fmt(p.Fu)} N`)}, Modul ${l(`m = ${fmt(p.mm)} mm`)}, z_1 = ${p.z1}, z_2 = ${p.z2}`, `grösstes ${m('M_1')} und ${m('M_2')}`), nurBis(b(), 'bauteil')],
      [`Die Zähne sind die schwächste Stelle. Mehr als F_u halten sie nicht. Diese Kraft wirkt am Eingriff auf beide Räder. Daraus rechnest du die Drehmomente.`, dazu(b(), (s) => ring(s, q.c1 + q.r1, q.cy, 13))],
      rechne(arme(b(), q), 'Für die Hebelarme brauchst du die Teilkreise. Modul mal Zähnezahl:', `${l('d_1')} = ${fmt(p.mm)} mm · ${p.z1} = ${l(`${fmt(d1)} mm`)}`),
      rechne(dazu(b(), (s) => arm(s, q.c1, q.cy, q.c1 + q.r1, q.cy)), 'a) Kraft mal Radius, noch in N·mm:', `${m('M_1')} = ${f(`${fmt(p.Fu)} N`)} · ${l(`${fmt(d1)} mm`)} : 2 = ${m(`${fmt(M1 * 1000)} N·mm`)}`),
      ergibt(b(w1), 'Gefragt sind N·m. Teile durch 1000:', m(`M_1 = ${fmt(M1, 2)} N·m`)),
      ergibt(b(w1, w2), 'b) Rad 2 hat die gleiche Kraft und den längeren Arm. Die Arme verhalten sich wie die Zähnezahlen:', `${m('M_2')} = ${m(`${fmt(M1, 2)} N·m`)} · ${p.z2} : ${p.z1} = ${m(`${fmt(M2, 1)} N·m`)}`, '', 32),
      [`Kontrolle direkt am Rad 2: d_2 = ${fmt(p.mm)} mm · ${p.z2} = ${fmt(d2)} mm. ${fmt(p.Fu)} N · ${fmt(d2 / 2000, 4)} m ≈ ${fmt((p.Fu * d2) / 2000, 1)} N·m. Gleich wie b).`, mitZeilen(arme(b(w1, w2), q), [`F_u · d_2 : 2 ≈ ${fmt((p.Fu * d2) / 2000, 1)} N·m = M_2`])],
    ]);
  },
};

