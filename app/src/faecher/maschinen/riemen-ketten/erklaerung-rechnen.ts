// Bild-Erklärung Riemen und Ketten: Rechenaufgaben (rk7, rk10, rk11, rk16, rk19, rk20, rk25, rk26, rk30–rk33, rk37, rk38).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, drehsinn, kraefteplan, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import type { TriebO } from './bilder';
import { rillenscheibe } from './bilder-buch';
import { CB, CW, DAUER, PN, PN_DW, SCHMAL, SYNCHRON, achsabstand, cW, dWirk, rillenwinkel, riemenlaengeNah, zGewaehlt, zRiemen, type SP, type T } from './buch';
import { dreiKeil, dreiKeilBild } from './dreischeiben';
import * as H from './erklaerung-bilder';
import { lagerkraft, umlenkung } from './probetest';

const PI = Math.PI;
const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
const deg = (x: number) => (x * 180) / PI;

export const RECHNEN: SchrittMap = {
  rk7: (p: { d1: number; d2: number; a: number }) => {
    const h = p.a / 2, D = p.d2 - p.d1, q1 = D / (2 * p.a), q2 = D / (2 * h), b1 = deg(Math.asin(q1)), b2 = deg(Math.asin(q2)), b: Bild = () => B.massstab(p.d1, p.d2, p.a, { a1: 'α_1' }), k: Bild = () => B.massstab(p.d1, p.d2, h, { a1: 'α_1' });
    const o1: Bild = () => B.massstab(p.d1, p.d2, p.a), o2: Bild = () => B.massstab(p.d1, p.d2, h);
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, ${l(`a = ${p.a} mm`)}, nachher ${l(`a = ${h} mm`)}`, `${l('α_1')} vorher und nachher`), b],
      [`Verschiebe ein Trum in Gedanken bis zur kleinen Mitte. So entsteht das gelbe Dreieck. ${l('a')} ist die längste Seite. Gegenüber von β liegt der Unterschied der Radien.`, H.hilfsdreieck(o1, p.d1, p.d2, p.a)],
      [`Darum gilt ${eq(`sin β = ((${l('d_2')} − ${l('d_1')}) : 2) : ${l('a')}`)}. Das ist dasselbe wie (d_2 − d_1) : (2 · a). β sagt, wie schräg ein Trum läuft.`, H.massTrume(H.hilfsdreieck(o1, p.d1, p.d2, p.a), p.d1, p.d2, p.a)],
      [`a) ${eq(`sin β = (${p.d2} mm − ${p.d1} mm) : (2 · ${p.a} mm) = ${fmt(q1, 4)}`)}. Mit der Taste sin⁻¹ folgt β = ${l(`${fmt(b1, 2)}°`)}.`, mitZeilen(H.hilfsdreieck(o1, p.d1, p.d2, p.a), [`sin β = ${D} : ${2 * p.a} = ${fmt(q1, 4)}`, `β = ${fmt(b1, 2)}°`])],
      [`Oben und unten läuft je ein Trum schräg. Beide nehmen dem halben Umfang ein Stück weg: ${eq(`${l('α_1')} = 180° − 2 · ${fmt(b1, 2)}° = ${l(`${fmt(180 - 2 * b1, 1)}°`)}`)}`, res(H.massAuflage(b, p.d1, p.d2, p.a, 1), `α_1 = 180° − 2 · ${fmt(b1, 2)}° = ${fmt(180 - 2 * b1, 1)}°`)],
      [`b) Jetzt ist ${l(`a = ${h} mm`)}. Im Nenner steht 2 · ${h} mm = ${2 * h} mm. ${eq(`sin β = ${D} mm : ${2 * h} mm = ${fmt(q2, 4)}`)}, also β = ${l(`${fmt(b2, 2)}°`)}. Das Dreieck ist steiler.`, mitZeilen(H.hilfsdreieck(o2, p.d1, p.d2, h), [`sin β = ${D} : ${2 * h} = ${fmt(q2, 4)}`, `β = ${fmt(b2, 2)}°`])],
      [`Auch hier geht β zweimal weg: ${eq(`${l('α_1')} = 180° − 2 · ${fmt(b2, 2)}° = ${l(`${fmt(180 - 2 * b2, 1)}°`)}`)}`, res(H.massAuflage(k, p.d1, p.d2, h, 1), `α_1 = 180° − 2 · ${fmt(b2, 2)}° = ${fmt(180 - 2 * b2, 1)}°`)],
      [`Kontrolle: Halber Abstand heisst doppelter Sinus. ${eq(`2 · ${fmt(q1, 4)} ≈ ${fmt(q2, 4)}`)}, das passt zu b). Beide Winkel müssen unter 180° liegen, denn wir rechnen an der kleinen Scheibe.`, H.balken('Umschlingungswinkel α_1', [`a = ${p.a} mm`, 180 - 2 * b1, `${fmt(180 - 2 * b1, 1)}°`], [`a = ${h} mm`, 180 - 2 * b2, `${fmt(180 - 2 * b2, 1)}°`])],
      ['c) Es liegt weniger Riemen auf der kleinen Scheibe. Weniger Auflage bringt weniger Reibung. Die übertragbare Kraft <b>wird kleiner</b>.', H.massAuflage(k, p.d1, p.d2, h, 1)],
    ]);
  },

  rk10: (p: { mue: number; FN: number; d: number; M: number; ok: boolean }) => {
    const FR = p.mue * p.FN, Fu = (2000 * p.M) / p.d, Mm = (FR * p.d) / 2000, b: Bild = () => B.reibung();
    const bM = dazu(b, (s) => { drehsinn(s, 280, 160, 58, false, 20, 90); s.lastElementChild!.setAttribute('stroke', C.M); s.lastElementChild!.setAttribute('marker-end', s.lastElementChild!.getAttribute('marker-end')!.replace('V)', 'M)')); txt(s, 366, 214, 'M', { 'font-size': 21, fill: C.M, 'font-weight': 700 }); });
    return E([
      [gegGes(`${f(`F_N = ${p.FN} N`)}, μ = ${fmt(p.mue)}, ${l(`d = ${p.d} mm`)}, ${m(`M = ${fmt(p.M)} N·m`)}`, `${f('F_R')} möglich, ${f('F_u')} nötig, Vergleich`), nurBis(b, 'bauteil')],
      ['Es geht um zwei verschiedene Fragen. Was <b>kann</b> die Reibung höchstens halten? Und was <b>muss</b> sie halten, damit sich die Scheibe unter Last dreht?', hebe(b, 'F_R')],
      [`a) Was die Reibung kann: ${eq(`${f('F_R')} = μ · ${f('F_N')} = ${fmt(p.mue)} · ${p.FN} N = ${f(`${fmt(FR)} N`)}`)}`, res(hebe(b, 'F_N', 'F_R'), `F_R = ${fmt(p.mue)} · ${p.FN} N = ${fmt(FR)} N`)],
      [`b) Das Drehmoment kommt von einer Kraft am Umfang. Ihr Hebelarm ist der Radius, also ${l('d')} : 2. Aus ${eq(`${m('M')} = ${f('F_u')} · ${l('d')} : 2`)} wird ${eq(`${f('F_u')} = 2 · ${m('M')} : ${l('d')}`)}.`, bM],
      [`${m('M')} steht in N·m. Darum rechnest du ${l('d')} in Meter um: ${eq(`${p.d} mm = ${fmt(p.d / 1000, 3)} m`)}.`, mitZeilen(bM, [`d = ${p.d} mm = ${fmt(p.d / 1000, 3)} m`])],
      [`Was nötig ist: ${eq(`${f('F_u')} = 2 · ${fmt(p.M)} N·m : ${fmt(p.d / 1000, 3)} m = ${f(`${fmt(Fu)} N`)}`)}`, res(bM, `F_u = 2 · ${fmt(p.M)} : ${fmt(p.d / 1000, 3)} = ${fmt(Fu)} N`)],
      [p.ok ? `c) Die Reibung kann ${fmt(FR)} N. Gebraucht werden nur ${fmt(Fu)} N. <b>Der Riemen haftet.</b>` : `c) Gebraucht werden ${fmt(Fu)} N. Die Reibung kann aber nur ${fmt(FR)} N. <b>Der Riemen rutscht.</b>`, H.balken('Reicht die Reibung?', ['F_R möglich', FR, `${fmt(FR)} N`], ['F_u nötig', Fu, `${fmt(Fu)} N`])],
      [`Kontrolle über das Moment: Die Reibung schafft ${eq(`${f('F_R')} · ${l('d')} : 2 = ${fmt(FR)} N · ${fmt(p.d / 1000, 3)} m : 2 = ${m(`${fmt(Mm)} N·m`)}`)}. Verlangt sind ${m(`${fmt(p.M)} N·m`)}. ${p.ok ? 'Es reicht also wirklich.' : 'Es reicht also wirklich nicht.'}`, H.balken('Gleicher Vergleich mit M', ['M möglich', Mm, `${fmt(Mm)} N·m`], ['M verlangt', p.M, `${fmt(p.M)} N·m`])],
    ]);
  },

  rk11: (p: { F1: number; F2: number; d: number }) => {
    const F = p.F1 - p.F2, M = (F * p.d) / 2000, x = p.d / 2000, o: TriebO = { r1: 70, r2: 70, x1: 180, x2: 460, beide: true, h: 320, t1: 'treibend', oben: `F_2 = ${p.F2} N`, unten: `F_1 = ${fmt(p.F1)} N` }, b: Bild = () => B.trieb(o);
    const L1 = 300, L2 = Math.max(60, (300 * p.F2) / p.F1), z = { F1: `F_1 = ${fmt(p.F1)} N`, F2: `F_2 = ${p.F2} N`, L1, L2 };
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1)} N`)}, ${f(`F_2 = ${p.F2} N`)}, ${l(`d = ${p.d} mm`)}`, `${f('F_u')}, ${m('M')}, ${f('F_W')}`), b],
      ['Schneide die linke Scheibe in Gedanken frei. Beide Trume ziehen nach rechts, denn ein Riemen kann nur ziehen. Unten ist die Kraft grösser.', H.zweiZuege(z)],
      [`<b>Drehen:</b> ${f('F_1')} unten dreht die Scheibe links herum. ${f('F_2')} oben dreht sie rechts herum. Sie arbeiten gegeneinander. Zum Drehen zählt nur der Unterschied.`, H.zweiZuege({ ...z, dreh: true })],
      [`a) ${eq(`${f('F_u')} = ${f('F_1')} − ${f('F_2')} = ${fmt(p.F1)} N − ${p.F2} N = ${f(`${fmt(F)} N`)}`)}`, res(H.zweiZuege({ ...z, dreh: true }), `F_u = ${fmt(p.F1)} N − ${p.F2} N = ${fmt(F)} N`)],
      [`b) Der Hebelarm ist der Radius: ${eq(`${l('d')} : 2 = ${fmt(p.d / 1000, 3)} m : 2 = ${fmt(x, 3)} m`)}. ${eq(`${m('M')} = ${fmt(F)} N · ${fmt(x, 3)} m = ${m(`${fmt(M, 3)} N·m`)}`)}`, res(H.zweiZuege({ ...z, r: 'd : 2' }), `M = ${fmt(F)} N · ${fmt(x, 3)} m = ${fmt(M, 3)} N·m`)],
      [`<b>Ziehen:</b> An der Welle wirken beide Trume in die gleiche Richtung. Hier helfen sie einander. Darum zählst du zusammen.`, H.zweiZuege({ ...z, fw: 'F_W' })],
      [`c) ${eq(`${f('F_W')} = ${f('F_1')} + ${f('F_2')} = ${fmt(p.F1)} N + ${p.F2} N = ${f(`${fmt(p.F1 + p.F2)} N`)}`)}`, res(H.zweiZuege({ ...z, fw: `F_W = ${fmt(p.F1 + p.F2)} N` }), `F_W = ${fmt(p.F1)} N + ${p.F2} N = ${fmt(p.F1 + p.F2)} N`)],
      [`Kontrolle mit zwei einzelnen Momenten: ${eq(`${fmt(p.F1)} N · ${fmt(x, 3)} m = ${fmt(p.F1 * x, 3)} N·m`)} links herum, ${eq(`${p.F2} N · ${fmt(x, 3)} m = ${fmt(p.F2 * x, 3)} N·m`)} rechts herum. Der Unterschied ist ${m(`${fmt(M, 3)} N·m`)}, wie in b).`, mitZeilen(H.zweiZuege({ ...z, dreh: true, r: 'd : 2' }), [`${fmt(p.F1 * x, 3)} − ${fmt(p.F2 * x, 3)} = ${fmt(M, 3)} N·m`])],
    ]);
  },

  rk16: (p: { F: number; b: number; mue: number }) => {
    const w = p.b / 2, sn = Math.sin((w * PI) / 180), N = p.F / (2 * sn), R = 2 * p.mue * N, Rf = p.mue * p.F, b: Bild = () => B.keilkraft({ F: `F = ${p.F} N`, flach: false }), pl = H.keilPlan({ F: `F = ${p.F} N`, w: `${fmt(w)}°` }), pn = H.keilPlan({ F: `F = ${p.F} N`, w: `${fmt(w)}°`, FN: `F_N2 = ${fmt(N, 1)} N` });
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, β = ${p.b}°, μ = ${fmt(p.mue)}`, `${f('F_N')} je Flanke, ${f('F_R')} beim Keilriemen und beim Flachriemen`), () => B.keilkraft({ F: `F = ${p.F} N`, flach: false, FN: false })],
      [`Der Riemen stützt sich nur an den zwei Flanken ab. Jede Flanke kann nur rechtwinklig drücken. Darum stehen ${f('F_N1')} und ${f('F_N2')} rechtwinklig auf den Flanken.`, H.flanken(b, 320)],
      [`Zusammen müssen beide genau ${f('F')} ergeben. Nimm nur die rechte Hälfte: Im gelben Dreieck liegt ${f('F')} : 2 gegenüber dem Winkel β : 2 = ${fmt(w)}°. ${f('F_N')} ist die längste Seite.`, pl],
      [`Also ${eq(`sin(β : 2) = (${f('F')} : 2) : ${f('F_N')}`)}. Beide Seiten mal ${f('F_N')} und durch den Sinus: ${eq(`${f('F_N')} = ${f('F')} : (2 · sin(β : 2))`)}`, hebe(pl, 'F : 2', `${fmt(w)}°`)],
      [`a) ${eq(`${f('F_N')} = ${p.F} N : (2 · sin ${fmt(w)}°) = ${f(`${fmt(N, 1)} N`)}`)} je Flanke.`, res(pn, `F_N = ${p.F} N : (2 · sin ${fmt(w)}°) = ${fmt(N, 1)} N`)],
      [`b) An <b>zwei</b> Flanken reibt es, darum der Faktor 2: ${eq(`${f('F_R')} = 2 · ${fmt(p.mue)} · ${fmt(N, 1)} N = ${f(`${fmt(R)} N`)}`)}`, res(H.flanken(b, 320), `F_R = 2 · ${fmt(p.mue)} · ${fmt(N, 1)} N = ${fmt(R)} N`)],
      [`c) Der Flachriemen hat nur eine Auflage. Dort ist ${f('F_N')} = ${f('F')}. ${eq(`${f('F_R')} = ${fmt(p.mue)} · ${p.F} N = ${f(`${fmt(Rf)} N`)}`)}`, res(() => B.keilkraft(), `F_R = ${fmt(p.mue)} · ${p.F} N = ${fmt(Rf)} N`)],
      [`Kontrolle: Der Gewinn hängt nur vom Winkel ab. ${eq(`${fmt(R)} N : ${fmt(Rf)} N = ${fmt(R / Rf, 1)}`)} und ${eq(`1 : sin ${fmt(w)}° = ${fmt(1 / sn, 1)}`)}. Beides passt zusammen.`, H.balken('Reibungskraft F_R', ['Keilriemen', R, `${fmt(R)} N`], ['Flachriemen', Rf, `${fmt(Rf)} N`])],
    ]);
  },

  rk19: (p: { d1: number; d2: number; n1: number }) => {
    const i = p.d2 / p.d1, n2 = p.n1 / i, vv = (PI * p.d1 * p.n1) / 60000, o: TriebO = { r1: 45, r2: Math.min(105, 45 * i), t1: `d_1 = ${p.d1} mm`, t2: `d_2 = ${p.d2} mm`, h: 340 }, b: Bild = () => B.trieb(o), z: TriebO = { ...o, beide: true };
    return E([
      [gegGes(`${v(`n_1 = ${p.n1} /min`)}, ${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, ohne Schlupf`, `i, ${v('n_2')}, ${v('v')} des Riemens`), b],
      ['Der Riemen ist überall gleich schnell. Dreht die kleine Scheibe einmal, zieht sie ein Stück Riemen durch. Damit kommt die grosse Scheibe noch nicht ganz herum.', H.lauf(b, o)],
      [`a) Getrieben durch treibend: ${eq(`i = ${l('d_2')} : ${l('d_1')} = ${p.d2} mm : ${p.d1} mm = ${fmt(i)}`)}. Die kleine Scheibe dreht also ${fmt(i)}-mal, bis die grosse einmal herum ist.`, res(hebe(b, `d_1 = ${p.d1} mm`, `d_2 = ${p.d2} mm`), `i = ${p.d2} mm : ${p.d1} mm = ${fmt(i)}`)],
      [`b) Die grosse Scheibe dreht langsamer. Darum teilst du durch i: ${eq(`${v('n_2')} = ${p.n1} /min : ${fmt(i)} = ${v(`${fmt(n2, 1)} /min`)}`)}`, res(() => B.trieb(z), `n_2 = ${p.n1} /min : ${fmt(i)} = ${fmt(n2, 1)} /min`)],
      [`c) Eine Umdrehung zieht den ganzen Umfang ${eq(`π · ${l('d_1')}`)} durch. Für m/s brauchst du ${l('d_1')} in Meter und ${v('n_1')} pro Sekunde: ${eq(`${p.d1} mm = ${fmt(p.d1 / 1000, 3)} m`)}, ${eq(`${p.n1} /min = ${p.n1} : 60 s`)}`, mitZeilen(H.auflage(b, o, 1), [`d_1 = ${fmt(p.d1 / 1000, 3)} m`, `n_1 = ${p.n1} : 60 s`])],
      [`Setze ein. Umfang mal Umdrehungen pro Sekunde gibt Meter pro Sekunde: ${eq(`${v('v')} = π · ${fmt(p.d1 / 1000, 3)} m · ${p.n1} : 60 s = ${v(`${fmt(vv, 2)} m/s`)}`)}`, res(H.lauf(b, o), `v = π · ${fmt(p.d1 / 1000, 3)} m · ${p.n1} : 60 s = ${fmt(vv, 2)} m/s`)],
      [`Kontrolle an der anderen Scheibe: ${eq(`π · ${fmt(p.d2 / 1000, 3)} m · ${fmt(n2, 1)} : 60 s = ${fmt((PI * p.d2 * n2) / 60000, 1)} m/s`)}. Der Riemen ist überall gleich schnell. Das stimmt.`, mitZeilen(H.lauf(H.auflage(() => B.trieb(z), z, 2), o), [`v = π · d_2 · n_2 = ${fmt((PI * p.d2 * n2) / 60000, 1)} m/s`])],
    ]);
  },

  rk20: (p: { d1: number; d2: number; n1: number; n2: number; ok: boolean }) => {
    const nt = (p.n1 * p.d1) / p.d2, q = (nt - p.n2) / nt, o: TriebO = { r1: 45, r2: Math.min(105, (45 * p.d2) / p.d1), beide: true, t1: 'treibend', t2: 'getrieben', h: 340 }, b: Bild = () => B.trieb(o), be: Bild = () => B.trieb({ ...o, t1: `n_1 = ${p.n1} /min`, t2: `n_2 = ${p.n2} /min` });
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, ${v(`n_1 = ${p.n1} /min`)}, gemessen ${v(`n_2 = ${p.n2} /min`)}`, `${v('n_2th')} ohne Schlupf, Schlupf s, Beurteilung`), be],
      ['Schlupf ist ein Vergleich. Wie schnell <b>müsste</b> die grosse Scheibe drehen? Und wie schnell dreht sie <b>wirklich</b>? Zuerst brauchst du also den Sollwert.', hebe(be, `n_2 = ${p.n2} /min`)],
      [`a) Ohne Schlupf gilt überall ${eq(`${v('n')} · ${l('d')}`)} gleich. ${eq(`${v('n_2th')} = ${p.n1} /min · ${p.d1} mm : ${p.d2} mm = ${v(`${fmt(nt)} /min`)}`)}`, res(b, `n_2th = ${p.n1} · ${p.d1} : ${p.d2} = ${fmt(nt)} /min`)],
      [`b) Es fehlen ${eq(`${fmt(nt)} − ${p.n2} = ${fmt(nt - p.n2)} /min`)}. Diesen Verlust vergleichst du mit dem Sollwert, nicht mit dem Messwert.`, H.balken('Soll und Ist', ['n_2th (Soll)', nt, `${fmt(nt)} /min`], ['n_2 (Ist)', p.n2, `${p.n2} /min`])],
      [`Verlust durch Sollwert, dann mal 100 für Prozent: ${eq(`s = ${fmt(nt - p.n2)} /min : ${fmt(nt)} /min = ${fmt(q, 4)} = ${fmt(100 * q, 2)} %`)}`, res(b, `s = ${fmt(nt - p.n2)} : ${fmt(nt)} = ${fmt(q, 4)} = ${fmt(100 * q, 2)} %`)],
      [`Kontrolle rückwärts: Es bleiben ${eq(`1 − ${fmt(q, 4)} = ${fmt(1 - q, 4)}`)} der Drehzahl. ${eq(`${fmt(nt)} /min · ${fmt(1 - q, 4)} = ${fmt(nt * (1 - q), 0)} /min`)}. Das ist der Messwert.`, mitZeilen(hebe(be, `n_2 = ${p.n2} /min`), [`${fmt(nt)} /min · ${fmt(1 - q, 4)} = ${fmt(nt * (1 - q), 0)} /min`])],
      p.ok ? ['c) Bis 2 % oder 3 % ist das ein <b>normaler Dehnungsschlupf</b>. Im Zugtrum ist der Riemen länger gezogen als im Leertrum. Darum läuft die getriebene Scheibe etwas nach.', H.trum(b, o, 'unten')]
        : [`c) Dehnung allein erklärt höchstens 2 % bis 3 %. ${fmt(100 * q, 2)} % sind <b>zu viel, der Riemen rutscht durch</b>. Vorspannung prüfen, Öl und Abnützung suchen.`, H.auflage(b, o, 1)],
    ]);
  },

  rk25: (p: { z: [number, number]; p: number; n1: number }) => {
    const [z1, z2] = p.z, i = z2 / z1, n2 = p.n1 / i, vv = (z1 * p.p * p.n1) / 60000, g = H.kettenLage(), b: Bild = () => B.kettentrieb({ t1: 'z_1', t2: 'z_2' }), w: Bild = () => B.kettentrieb({ t1: `z_1 = ${z1}`, t2: `z_2 = ${z2}` });
    return E([
      [gegGes(`z_1 = ${z1}, z_2 = ${z2}, ${l(`p = ${fmt(p.p, 3)} mm`)}, ${v(`n_1 = ${p.n1} /min`)}`, `i, ${v('n_2')}, ${v('v')} der Kette`), w],
      ['Jeder Zahn schiebt genau ein Kettenglied weiter. Nichts rutscht. Darum darfst du mit Zähnen zählen statt mit Durchmessern.', H.eingriff(b, g, 0)],
      [`a) ${eq(`i = z_2 : z_1 = ${z2} : ${z1} = ${fmt(i)}`)}. Das grosse Rad hat ${fmt(i)}-mal so viele Zähne.`, res(hebe(w, `z_1 = ${z1}`, `z_2 = ${z2}`), `i = ${z2} : ${z1} = ${fmt(i)}`)],
      [`b) Es braucht darum ${fmt(i)}-mal so lange für eine Umdrehung: ${eq(`${v('n_2')} = ${p.n1} /min : ${fmt(i)} = ${v(`${fmt(n2, 1)} /min`)}`)}`, res(H.eingriff(w, g, 1), `n_2 = ${p.n1} /min : ${fmt(i)} = ${fmt(n2, 1)} /min`)],
      [`c) Die Teilung ${l('p')} ist der Abstand von Gelenk zu Gelenk. Eine Umdrehung von Rad 1 zieht z_1 Teilungen durch.`, H.kettenteil(() => B.rollenkette(), 6)],
      [`Der Weg pro Umdrehung ist ${eq(`${z1} · ${fmt(p.p, 3)} mm = ${fmt(z1 * p.p, 3)} mm = ${fmt((z1 * p.p) / 1000, 6)} m`)}. Ein π brauchst du nicht. Du hast den Umfang schon in Zähnen gezählt.`, mitZeilen(H.eingriff(w, g, 0), [`${z1} · ${fmt(p.p, 3)} mm = ${fmt((z1 * p.p) / 1000, 6)} m`])],
      [`Weg pro Umdrehung mal Umdrehungen pro Sekunde: ${eq(`${v('v')} = ${fmt((z1 * p.p) / 1000, 6)} m · ${p.n1} : 60 s = ${v(`${fmt(vv, 2)} m/s`)}`)}`, res(H.kettenLauf(w, g, true), `v = ${fmt((z1 * p.p) / 1000, 6)} m · ${p.n1} : 60 s = ${fmt(vv, 2)} m/s`)],
      [`Kontrolle: Pro Minute gehen an beiden Rädern gleich viele Glieder durch. Rad 1: ${eq(`${z1} · ${p.n1} = ${fmt(z1 * p.n1)}`)}. Rad 2: ${eq(`${z2} · ${fmt(n2, 1)} ${Number(n2.toFixed(1)) === n2 ? '=' : '≈'} ${fmt(z2 * n2)}`)}. Das passt.`, mitZeilen(H.eingriff(H.eingriff(w, g, 0), g, 1), [`${z1} · ${p.n1} ${Number(n2.toFixed(1)) === n2 ? '=' : '≈'} ${z2} · ${fmt(n2, 1)}`])],
    ]);
  },

  rk26: (p: { X: number; a: number; b: number }) => {
    const ua = p.X / p.a, g = H.kettenLage(), k: Bild = () => B.kettentrieb({ t1: 'z_1' }), q = g.R[0], mark = (b: Bild) => H.ring(b, q.x - q.r, q.y, 15);
    const reihe = (z: number, us: number[]): [string, string, boolean][] => us.map((u) => [`${u} Umdr.`, `${u} · ${z} = ${u * z} Glieder = ${fmt((u * z) / p.X, 2)} Umläufe`, (u * z) % p.X === 0]);
    return E([
      [gegGes(`X = ${p.X} Glieder, z_1 = ${p.a} oder ${p.b}`, 'u = Umdrehungen, bis die gleiche Rolle wieder am gleichen Zahn liegt'), k],
      ['Markiere einen Zahn und die Rolle, die gerade darin liegt (gelb). Nach einer Umdrehung ist der Zahn wieder da. Die Rolle aber noch nicht: Die Kette ist viel länger.', mark(k)],
      [`Beide treffen sich erst, wenn die Kette <b>ganze</b> Umläufe gemacht hat. Gesucht ist also die kleinste Zahl u, bei der u · z_1 ein Vielfaches von ${p.X} ist.`, mark(H.kettenLauf(k, g, true))],
      [`a) z_1 = ${p.a}: ${p.a} geht genau in ${p.X} auf. Der grösste gemeinsame Teiler ist ${p.a}. ${eq(`u = ${p.X} : ${p.a} = ${fmt(ua)}`)} Umdrehungen.`, res(mark(k), `ggT(${p.X}; ${p.a}) = ${p.a}`, `u = ${p.X} : ${p.a} = ${ua}`)],
      [`Kontrolle: Nach ${ua} Umdrehungen sind ${ua} · ${p.a} = ${ua * p.a} Glieder durch. Das ist genau ein Umlauf. Vorher geht es nie auf.`, H.tafel(`z_1 = ${p.a}, Kette mit ${p.X} Gliedern`, reihe(p.a, [1, 2, ua]), { gelb: [2], b: 130 })],
      [`b) z_1 = ${p.b}: Suche eine Zahl, die in ${p.b} <b>und</b> in ${p.X} aufgeht. Es gibt nur die 1. Also ${eq(`u = ${p.X} : 1 = ${p.X}`)} Umdrehungen.`, res(mark(k), `ggT(${p.X}; ${p.b}) = 1`, `u = ${p.X} : 1 = ${p.X}`)],
      [`Kontrolle: Nach ${ua} Umdrehungen sind es ${ua * p.b} Glieder. Das sind ${ua * p.b - p.X} zu viel, eine andere Rolle liegt da. Erst nach ${p.X} Umdrehungen geht es auf.`, H.tafel(`z_1 = ${p.b}, Kette mit ${p.X} Gliedern`, reihe(p.b, [1, ua, p.X]), { gelb: [2], b: 130 })],
      [`c) Bei ${p.a} Zähnen trifft jeder Zahn immer nur die gleichen ${ua} Rollen. Bei ${p.b} kommt er an allen ${p.X} vorbei. Besser ist <b>z_1 = ${p.b}, der Verschleiss verteilt sich</b>. Schlupf haben beide nicht.`, H.balken('So viele Rollen trifft ein Zahn', [`z_1 = ${p.a}`, ua, `${ua}`], [`z_1 = ${p.b}`, p.X, `${p.X}`])],
    ]);
  },

  rk30: (p: { P: number; m: number; d: number; beta: number; prof: SP; j: number; n: number }) => {
    const cb = CB[p.m].c[p.d], cw = cW(p.beta), N = PN[p.n][p.prof][p.j], z = zRiemen(p.P, cb, cw, N), zg = zGewaehlt(z), name = CB[p.m].masch.split(',')[0], sch: Bild = () => rillenscheibe({ n: Math.min(zg, 7), zahl: `z = ${zg} Riemen` });
    const o: TriebO = { r1: 45, r2: 90, t1: 'Motor', t2: name, h: 330 }, b: Bild = () => B.trieb(o), je = (p.P * cb * cw) / zg;
    return E([
      [gegGes(`${v(`P = ${fmt(p.P)} kW`)}, ${p.prof} mit ${l(`d_wk = ${PN_DW[p.prof][p.j]} mm`)}, ${v(`P_N = ${fmt(N, 2)} kW`)} je Riemen, ${name}, ${DAUER[p.d]}, Umschlingung ${p.beta}°`, 'c_B, c_W, Anzahl Riemen z'), b],
      [`Ein einzelner Riemen schafft ${fmt(N, 2)} kW. Das gilt aber nur bei ruhigem, kurzem Betrieb und 180° Umschlingung. Für alles andere gibt es zwei Faktoren.`, () => rillenscheibe({ n: 1, zahl: `1 Riemen: ${fmt(N, 2)} kW` })],
      [`a) <b>Betriebsfaktor:</b> Stösse und lange Laufzeit ermüden den Riemen. Zeile «${name}», Spalte «${DAUER[p.d]}»: <b>c_B = ${fmt(cb, 1)}</b>.`, H.tafel(`Betriebsfaktor c_B, Spalte «${DAUER[p.d]}»`, CB.map((q) => [q.masch.split(',')[0], fmt(q.c[p.d], 1)]), { gelb: [p.m], b: 250 })],
      [`b) <b>Winkelfaktor:</b> Liegt weniger Riemen auf, haftet jeder schlechter. Bei ${p.beta}° steht in der Tabelle <b>c_W = ${fmt(cw, 2)}</b>.${p.beta === 180 ? ' Bei 180° gibt es keinen Zuschlag.' : ''}`, H.tafel('Winkelfaktor c_W', CW.slice(0, 5).map(([a, c]) => [`${a}°`, fmt(c, 2)]), { gelb: [CW.findIndex(([a]) => a === p.beta)], b: 250 })],
      [`c) Beide Faktoren vergrössern die Leistung, für die du auslegst. Danach teilst du durch die Leistung eines Riemens: ${eq(`z = P · c_B · c_W : P_N`)}`, mitZeilen(H.auflage(b, o, 1), ['Auslegung: P · c_B · c_W'])],
      [`kW kürzt sich weg, übrig bleibt eine Anzahl: ${eq(`z = ${fmt(p.P)} kW · ${fmt(cb, 1)} · ${fmt(cw, 2)} : ${fmt(N, 2)} kW = ${fmt(z, 2)}`)}`, res(b, `z = ${fmt(p.P)} · ${fmt(cb, 1)} · ${fmt(cw, 2)} : ${fmt(N, 2)} = ${fmt(z, 2)}`)],
      [`d) Halbe Riemen gibt es nicht. ${zg > 1 ? `Mit ${zg - 1} wäre jeder überlastet. Also immer aufrunden` : 'Weniger als einer geht nicht. Also aufrunden'}: <b>z = ${zg}</b>.`, sch],
      [`Kontrolle: Auf jeden der ${zg} Riemen entfallen ${eq(`${fmt(p.P)} · ${fmt(cb, 1)} · ${fmt(cw, 2)} : ${zg} = ${fmt(je, 2)} kW`)}. Erlaubt sind ${fmt(N, 2)} kW. Es reicht.`, H.balken('Leistung je Riemen', ['erlaubt P_N', N, `${fmt(N, 2)} kW`], ['wirklich', je, `${fmt(je, 2)} kW`])],
    ]);
  },

  rk31: (p: { prof: SP; da: number }) => {
    const S = SCHMAL[p.prof], dw = dWirk(p.da, p.prof), a = rillenwinkel(dw, p.prof), ok = dw >= S.dwMin, b: Bild = () => rillenscheibe({ masse: true }), bw: Bild = () => rillenscheibe({ masse: true, alpha: `${a}°` });
    return E([
      [gegGes(`Profil ${p.prof}, ${l(`d_a = ${fmt(p.da, 1)} mm`)}, ${l(`c = ${fmt(S.c, 1)} mm`)}`, `${l('d_w')}, Rillenwinkel α, Urteil`), b],
      [`Biegt sich der Riemen, wird er aussen gedehnt und innen gestaucht. Dazwischen liegt die Wirklinie. Nur dort bleibt er gleich lang. Darum rechnet man mit ${l('d_w')}.`, hebe(b, 'd_w')],
      [`Die Wirklinie liegt um ${l('c')} unter dem Rand. Ein Durchmesser hat <b>zwei</b> Seiten, oben und unten. Darum ziehst du ${l('c')} zweimal ab.`, hebe(b, 'c', 'd_a')],
      [`a) ${eq(`${l('d_w')} = ${fmt(p.da, 1)} mm − 2 · ${fmt(S.c, 1)} mm = ${l(`${fmt(dw, 1)} mm`)}`)}`, res(hebe(b, 'd_w'), `d_w = ${fmt(p.da, 1)} − 2 · ${fmt(S.c, 1)} = ${fmt(dw, 1)} mm`)],
      ['Auf einer kleinen Scheibe biegt sich der Riemen stark. Innen wird er gestaucht und dadurch breiter. Sein Keil wird spitzer. Die Rille muss darum auch spitzer sein.', hebe(b, 'α')],
      [`b) Die Grenze für ${p.prof} ist ${S.grenz34} mm. ${fmt(dw, 1)} mm ist ${dw < S.grenz34 ? 'kleiner' : dw === S.grenz34 ? 'genau die Grenze, sie gehört noch dazu' : 'grösser'}. Also ist der Rillenwinkel <b>α = ${a}°</b>.`, mitZeilen(hebe(bw, `${a}°`), [`d_w ${dw <= S.grenz34 ? '≤' : '>'} ${S.grenz34} mm → α = ${a}°`])],
      [ok ? `c) Mindestens ${S.dwMin} mm sind verlangt. ${fmt(dw, 1)} mm reichen. Die Scheibe ist <b>zulässig, d_w ist gross genug</b>.` : `c) Mindestens ${S.dwMin} mm sind verlangt. ${fmt(dw, 1)} mm sind weniger. Die Scheibe ist <b>zu klein, der Riemen biegt zu stark</b>. Er würde schnell reissen.`, H.balken('Wirkdurchmesser', ['Scheibe', dw, `${fmt(dw, 1)} mm`], ['mindestens', S.dwMin, `${S.dwMin} mm`])],
      [`Kontrolle rückwärts: ${eq(`${fmt(dw, 1)} mm + 2 · ${fmt(S.c, 1)} mm = ${fmt(dw + 2 * S.c, 1)} mm`)}. Das ist wieder ${l('d_a')}. Aussen muss die Scheibe immer grösser sein.`, mitZeilen(hebe(bw, 'd_a', 'd_w'), [`${fmt(dw, 1)} + ${fmt(2 * S.c, 1)} = ${fmt(p.da, 1)} mm`])],
    ]);
  },

  rk32: (p: { t: T; b: number; L: number; z1: number; z2: number; n1: number }) => {
    const t = SYNCHRON[p.t].p, z = p.L / t, i = p.z2 / p.z1, n2 = p.n1 / i, g = H.zahnLage(), b: Bild = () => B.zahnriemen({ t1: `z_1 = ${p.z1}`, t2: `z_2 = ${p.z2}` });
    const T: [string, string][] = [[`${p.b}`, 'Breite in mm'], [p.t, 'Teilung'], ['x', 'mal'], [`${p.L}`, 'Wirklänge in mm']], be = (gelb: number, zeige: number) => H.bezeichnung('Riemen DIN 7721', T, gelb, zeige);
    return E([
      [gegGes(`Riemen DIN 7721 – ${p.b} ${p.t} x ${p.L}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${v(`n_1 = ${p.n1} /min`)}`, `Breite b, Teilung p, Zähne am Riemen, ${v('n_2')}`), b],
      ['Zerlege die Bezeichnung in ihre Teile. Jede Stelle hat eine feste Bedeutung. Lies von links nach rechts.', be(-1, 0)],
      [`a) Die erste Zahl ist die Riemenbreite: ${l(`b = ${p.b} mm`)}. So breit muss auch die Scheibe mindestens sein.`, be(0, 1)],
      [`b) ${p.t} nennt die Teilung: ${l(`p = ${fmt(t, 1)} mm`)}. So weit ist es von einem Zahn zum nächsten.`, be(1, 2)],
      [`e) Die Zahl nach «x» ist <b>die Wirklänge in mm</b>, hier ${p.L} mm. Es ist nicht die Anzahl Zähne. Die Zähne rechnest du erst aus.`, be(3, 4)],
      [`c) Alle ${fmt(t, 1)} mm kommt ein Zahn. Wie oft passt das in die ganze Länge? ${eq(`z = ${p.L} mm : ${fmt(t, 1)} mm = ${fmt(z)}`)} Zähne.`, res(H.trumVon(H.trumVon(H.eingriff(H.eingriff(b, g, 0), g, 1), g, 'oben'), g, 'unten'), `z = ${p.L} mm : ${fmt(t, 1)} mm = ${fmt(z)} Zähne`)],
      [`d) Für die Drehzahl zählen nur die Scheiben: ${eq(`i = ${p.z2} : ${p.z1} = ${fmt(i)}`)}. ${eq(`${v('n_2')} = ${p.n1} /min : ${fmt(i)} = ${v(`${fmt(n2)} /min`)}`)}`, res(hebe(b, `z_1 = ${p.z1}`, `z_2 = ${p.z2}`), `n_2 = ${p.n1} /min : ${fmt(i)} = ${fmt(n2)} /min`)],
      [`Kontrolle: Pro Minute laufen an beiden Scheiben gleich viele Zähne durch. ${eq(`${p.z1} · ${p.n1} = ${fmt(p.z1 * p.n1)}`)} und ${eq(`${p.z2} · ${fmt(n2)} = ${fmt(p.z2 * n2)}`)}. Das passt.`, mitZeilen(H.eingriff(H.eingriff(b, g, 0), g, 1), [`z_1 · n_1 = z_2 · n_2 = ${fmt(p.z1 * p.n1)}`])],
    ]);
  },

  rk33: (p: { d1: number; d2: number; a: number; LR: number }) => {
    const D = p.d2 - p.d1, q = D / (2 * p.a), b = Math.asin(q), t1 = 2 * p.a * Math.cos(b), t2 = (PI * (p.d1 + p.d2)) / 2, t3 = b * D, L = t1 + t2 + t3, dL = p.LR - Math.round(L), da = achsabstand(p.d1, p.d2, p.LR) - p.a, o: Bild = () => B.massstab(p.d1, p.d2, p.a), nah = riemenlaengeNah(p.d1, p.d2, p.a);
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, ${l(`a = ${p.a} mm`)}, neuer Riemen ${l(`L_R = ${p.LR} mm`)}`, `Länge ${l('L')} und Verschiebung ${l('Δa')}`), o],
      ['Fahre dem Riemen einmal nach. Er besteht aus zwei geraden Trumen und zwei Bogen. Diese Stücke zählst du zusammen.', H.massTrume(o, p.d1, p.d2, p.a)],
      [`Zuerst die Schräge der Trume: ${eq(`sin β = ${D} mm : ${2 * p.a} mm = ${fmt(q, 4)}`)}. Das ergibt β = ${fmt(deg(b), 2)}°. Im Bogenmass sind das ${fmt(b, 4)} rad.`, mitZeilen(H.hilfsdreieck(o, p.d1, p.d2, p.a), [`β = ${fmt(deg(b), 2)}° = ${fmt(b, 4)} rad`])],
      [`<b>Zwei Trume:</b> ${eq(`2 · ${p.a} mm · cos ${fmt(deg(b), 2)}° = ${l(`${fmt(t1, 1)} mm`)}`)}. Jedes ist etwas kürzer als der Achsabstand.`, mitZeilen(H.massTrume(o, p.d1, p.d2, p.a), [`2 · a · cos β = ${fmt(t1, 1)} mm`])],
      [`<b>Zwei Bogen:</b> Etwa der halbe Umfang jeder Scheibe: ${eq(`π · ${p.d1 + p.d2} mm : 2 = ${l(`${fmt(t2, 1)} mm`)}`)}. An der grossen Scheibe ist es etwas mehr, an der kleinen weniger. Das gibt noch ${eq(`${fmt(b, 4)} · ${D} mm = ${l(`${fmt(t3, 1)} mm`)}`)} dazu.`, mitZeilen(H.massAuflage(o, p.d1, p.d2, p.a, 1, 2), [`${fmt(t2, 1)} mm + ${fmt(t3, 1)} mm`])],
      [`a) ${eq(`${l('L')} = ${fmt(t1, 1)} mm + ${fmt(t2, 1)} mm + ${fmt(t3, 1)} mm = ${l(`${fmt(Number(t1.toFixed(1)) + Number(t2.toFixed(1)) + Number(t3.toFixed(1)), 1)} mm`)}`)}. Auf ganze Millimeter: ${l(`${fmt(L, 0)} mm`)}.`, res(H.massAuflage(H.massTrume(o, p.d1, p.d2, p.a), p.d1, p.d2, p.a, 1, 2), `L = ${fmt(L, 0)} mm`)],
      [`Kontrolle mit der Näherung aus der Formelkarte: ${eq(`2 · ${p.a} + π · ${p.d1 + p.d2} : 2 + ${D}² : (4 · ${p.a}) = ${fmt(nah, 0)} mm`)}. Sie braucht keinen Winkel und passt.`, mitZeilen(o, [`Näherung: ${fmt(nah, 0)} mm`, `genau: ${fmt(L, 0)} mm`])],
      [`b) Der neue Riemen ist länger: ${eq(`ΔL = ${p.LR} mm − ${fmt(L, 0)} mm = ${fmt(p.LR - Math.round(L), 0)} mm`)}. Die Bogen bleiben fast gleich. Der Zuwachs verteilt sich also auf zwei Trume: ${eq(`Δa ≈ ΔL : 2 = ${fmt(dL / 2, 1)} mm`)}`, res(H.massTrume(o, p.d1, p.d2, p.a), `Δa ≈ ${fmt(p.LR - Math.round(L), 0)} mm : 2 = ${fmt(dL / 2, 1)} mm`)],
      [`${fmt(da, 1) === fmt(dL / 2, 1) ? `Auch die genaue Rechnung mit schrägen Trumen gibt ${l(`${fmt(da, 1)} mm`)}.` : `Ganz genau sind es ${l(`${fmt(da, 1)} mm`)}, weil die Trume schräg laufen.`} c) Der Riemen ist zu lang und läge lose auf. Der Motor wird <b>weiter weg geschoben</b>, bis der Riemen spannt.`, () => B.massstab(p.d1, p.d2, Math.round(p.a + da))],
    ]);
  },

  rk37: (p: { F1: number; F2: number; al: number; be: number }) => {
    const R = PI / 180, x1 = p.F1 * Math.sin(p.al * R), x2 = p.F2 * Math.sin(p.be * R), y1 = p.F1 * Math.cos(p.al * R), y2 = p.F2 * Math.cos(p.be * R), q = lagerkraft(p.F1, p.al, p.F2, p.be), b: Bild = () => umlenkung(p), A = (t: 'keine' | 'x' | 'y') => H.anteile(p.F1, p.al, p.F2, p.be, t);
    const fs = [{ F: p.F1, a: 90 - p.al, lab: 'F_1' }, { F: p.F2, a: 90 + p.be, lab: 'F_2' }], pl = (lab: string): Bild => () => kraefteplan(fs, { h: 340, n: 2, R: lab });
    const e = (x: number) => fmt(x, 1), rx = Number((Number(x1.toFixed(1)) - Number(x2.toFixed(1))).toFixed(1)), ry = Number((Number(y1.toFixed(1)) + Number(y2.toFixed(1))).toFixed(1)), D = (R: string, w?: string) => H.rechtDreieck(rx, ry, R, w);
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1)} N`)} unter α = ${p.al}°, ${f(`F_2 = ${fmt(p.F2)} N`)} unter β = ${p.be}°`, `${f('F_x')}, ${f('F_y')}, ${r('F_R')}, Winkel δ`), b],
      ['Beide Trume ziehen an der gleichen Scheibe. Die Welle gibt alles an das Lager weiter. Verschiebe darum beide Kräfte in Gedanken in einen Punkt.', A('keine')],
      ['Die Winkel sind zur <b>Senkrechten</b> gemessen. Gegenüber vom Winkel liegt darum der waagrechte Anteil. Waagrecht heisst Sinus, senkrecht heisst Kosinus.', A('x')],
      [`a) ${f('F_1x')} zeigt nach rechts, ${f('F_2x')} nach links. Du ziehst ab: ${eq(`${f('F_x')} = ${fmt(p.F1)} N · sin ${p.al}° − ${fmt(p.F2)} N · sin ${p.be}° = ${e(x1)} N − ${e(x2)} N = ${f(`${fmt(rx, 1)} N`)}`)}`, res(A('x'), `F_x = ${e(x1)} − ${e(x2)} = ${fmt(rx, 1)} N`)],
      [`b) Senkrecht ziehen beide nach oben. Du zählst zusammen: ${eq(`${f('F_y')} = ${fmt(p.F1)} N · cos ${p.al}° + ${fmt(p.F2)} N · cos ${p.be}° = ${e(y1)} N + ${e(y2)} N = ${f(`${fmt(ry, 1)} N`)}`)}`, res(A('y'), `F_y = ${e(y1)} + ${e(y2)} = ${fmt(ry, 1)} N`)],
      [`c) ${f('F_x')} und ${f('F_y')} stehen rechtwinklig. Mit Pythagoras: ${eq(`${r('F_R')} = √(${e(rx)}² + ${e(ry)}²) N = ${r(`${fmt(q.R, 0)} N`)}`)}`, res(D('F_R'), `F_R = √(F_x² + F_y²) = ${fmt(q.R, 0)} N`)],
      [`d) ${eq(`tan δ = ${f('F_x')} : ${f('F_y')} = ${e(rx)} : ${e(ry)} = ${fmt(rx / ry, 4)}`)}. Das ergibt δ = ${l(`${fmt(q.w, 1)}°`)} nach rechts, zur Senkrechten gemessen.`, res(D('F_R', 'δ'), `δ = ${fmt(q.w, 1)}°`)],
      [`Kontrolle: ${r('F_R')} muss kleiner sein als ${eq(`${fmt(p.F1)} N + ${fmt(p.F2)} N = ${fmt(p.F1 + p.F2)} N`)}, weil die Kräfte auseinander zeigen. ${fmt(q.R, 0)} N passt. δ liegt näher bei ${f('F_1')}, der grösseren Kraft. Auch das passt.`, pl(`F_R = ${fmt(q.R, 0)} N`)],
      ['e) Vorspannen strafft den ganzen Riemen, also beide Trume. <b>Beide Trumkräfte steigen. Das Lager trägt mehr und lebt weniger lang.</b> Aufheben können sie sich nicht: Beide ziehen nach oben.', hebe(b, `F_1 = ${fmt(p.F1)} N`, `F_2 = ${fmt(p.F2)} N`)],
    ]);
  },

  rk38: (p: { prof: string; c: number; n1: number; da1: number; da2: number; n3: number }) => {
    const q = dreiKeil(p), b: Bild = () => dreiKeilBild(p), w3 = Number(q.dw3.toFixed(1)), voll = tausche(b, ['n_2 = ?', `n_2 = ${fmt(q.n2, 0)} /min`], ['d_w3 = ?', `d_w3 = ${fmt(q.dw3, 1)} mm`]), an = (t: Bild, ...i: number[]) => i.reduce<Bild>((a, k) => { const [x, y, rr] = [[480, 250, 44], [190, 290, 60], [270, 100, 56]][k - 1]; return H.ring(a, x, y, rr + 9); }, t);
    return E([
      [gegGes(`${v(`n_1 = ${fmt(p.n1)} /min`)}, ${l(`d_a1 = ${fmt(p.da1, 1)} mm`)}, ${l(`d_a2 = ${fmt(p.da2, 1)} mm`)}, ${v(`n_3 = ${fmt(p.n3)} /min`)}, ${l(`c = ${fmt(p.c)} mm`)}`, `${l('d_w1')}, ${v('n_2')}, ${l('d_w3')}, ${l('d_a3')}`), b],
      [`Die Bilder nennen Aussendurchmesser. Der Riemen läuft aber auf der Wirklinie, um ${l('c')} weiter innen. Nur mit ${l('d_w')} stimmt die Drehzahl.`, () => rillenscheibe({ masse: true })],
      [`a) ${eq(`${l('d_w1')} = ${fmt(p.da1, 1)} mm − 2 · ${fmt(p.c)} mm = ${l(`${fmt(q.dw1, 1)} mm`)}`)}. Gleich für die Pumpe: ${eq(`${l('d_w2')} = ${fmt(p.da2, 1)} mm − 2 · ${fmt(p.c)} mm = ${l(`${fmt(q.dw2, 1)} mm`)}`)}`, res(an(b, 1, 2), `d_w1 = ${fmt(q.dw1, 1)} mm, d_w2 = ${fmt(q.dw2, 1)} mm`)],
      [`Ein einziger Riemen läuft über alle drei Scheiben. Er ist überall gleich schnell. Darum ist ${eq(`${v('n')} · ${l('d_w')}`)} überall gleich gross. Du kannst jedes Gerät direkt mit dem Motor verrechnen.`, an(b, 1, 2, 3)],
      [`b) ${eq(`${v('n_2')} = ${v('n_1')} · ${l('d_w1')} : ${l('d_w2')} = ${fmt(p.n1)} /min · ${fmt(q.dw1)} mm : ${fmt(q.dw2)} mm = ${v(`${fmt(q.n2, 1)} /min`)}`)}`, res(an(tausche(b, ['n_2 = ?', `n_2 = ${fmt(q.n2, 0)} /min`]), 2), `n_2 = ${fmt(p.n1)} · ${fmt(q.dw1)} : ${fmt(q.dw2)} = ${fmt(q.n2, 1)} /min`)],
      [`c) Gleich mit dem Lüfter, nur nach ${l('d_w3')} umgestellt: ${eq(`${l('d_w3')} = ${fmt(p.n1)} /min · ${fmt(q.dw1)} mm : ${fmt(p.n3)} /min = ${l(`${fmt(q.dw3, 1)} mm`)}`)}`, res(an(voll, 3), `d_w3 = ${fmt(p.n1)} · ${fmt(q.dw1)} : ${fmt(p.n3)} = ${fmt(q.dw3, 1)} mm`)],
      [`d) Gefertigt wird die Scheibe aussen. Jetzt kommt ${l('c')} zweimal dazu: ${eq(`${l('d_a3')} = ${fmt(w3, 1)} mm + 2 · ${fmt(p.c)} mm = ${l(`${fmt(w3 + 2 * p.c, 1)} mm`)}`)}`, res(hebe(() => rillenscheibe({ masse: true }), 'd_a'), `d_a3 = ${fmt(w3, 1)} + ${fmt(2 * p.c, 1)} = ${fmt(w3 + 2 * p.c, 1)} mm`)],
      [`Kontrolle: ${eq(`${v('n')} · ${l('d_w')}`)} beim Motor: ${eq(`${fmt(p.n1)} · ${fmt(q.dw1)} = ${fmt(p.n1 * q.dw1)}`)}. Beim Lüfter: ${eq(`${fmt(p.n3)} · ${fmt(w3, 1)} = ${fmt(p.n3 * w3)}`)}. ${fmt(p.n1 * q.dw1) === fmt(p.n3 * w3) ? 'Das ist gleich viel.' : 'Bis auf das Runden gleich.'}`, mitZeilen(an(voll, 1, 3), [`${fmt(p.n1 * q.dw1)} ${fmt(p.n1 * q.dw1) === fmt(p.n3 * w3) ? '=' : '≈'} ${fmt(p.n3 * w3)}`])],
      ['e) Gleich ist überall <b>die Riemengeschwindigkeit</b>. Die Drehzahl ist verschieden: Die Motorscheibe ist am kleinsten und dreht am schnellsten.', H.tafel('Kleine Scheibe, grosse Drehzahl', [['Motor', `d_w = ${fmt(q.dw1, 1)} mm, n = ${fmt(p.n1)} /min`], ['Pumpe', `d_w = ${fmt(q.dw2, 1)} mm, n = ${fmt(q.n2, 0)} /min`], ['Lüfter', `d_w = ${fmt(q.dw3, 1)} mm, n = ${fmt(p.n3)} /min`]], { gelb: [0], b: 130 })],
    ]);
  },
};
