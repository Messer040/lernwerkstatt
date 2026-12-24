// Bild-Erklärung Welle-Nabe, Karten «Stifte» (wn22–wn36) und «Bolzen» (wn37–wn40).
// Werte nach Tabellenbuch S. 247–250, Rechenweg nach Fachkunde S. 438–439, Einteilung nach Machine World Kap. 2.3.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bolzen as scherBild, lasche } from '../../werkstoff/festigkeit/bilder';
import { passung } from '../../zeichnung/passungen/erklaerung-bilder';
import * as B from './bilder';
import * as X from './erklaerung-bilder';
import { genau, stellen } from './erklaerung-passfeder';
import { BOLZEN, FALL_TEXT, H7, H8W, M6, P_ZUL_BOHRUNG, SPANN_S, STIFT_D, TAU_ZUL, bereich, bolzen, dErf, kegelstiftGross, kreis, stiftKraft, stiftPassung, stiftWahl, type Fall } from './rechnen';

const N = (x: number) => `${fmt(x, 0)} N`, P = (x: number) => `${fmt(x, 1)} N/mm²`;
const erg = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const NAME = B.STIFT_NAME;

/** Woran man den Stift erkennt, wie er hält, womit man ihn verwechselt. */
export const STIFT: Record<B.Stift, { form: string; halt: string; nicht: string }> = {
  zylinder: { form: 'Er ist überall gleich dick. Er hat weder Schlitz noch Kerben.', halt: 'Er füllt die geriebene Bohrung genau aus. So legt er die Lage fest.', nicht: 'Der Kegelstift sieht ähnlich aus, ist aber an einem Ende dicker.' },
  kegel: { form: 'Ein Ende ist dicker als das andere. Die Verjüngung ist 1 : 50.', halt: 'Je tiefer man ihn schlägt, desto fester sitzt er. Ein Schlag von der dünnen Seite löst ihn.', nicht: 'Der Zylinderstift ist überall gleich dick. Er klemmt nicht durch Eintreiben.' },
  kerb: { form: 'Zwei lange Linien laufen über den Stift. Das sind die Kerben.', halt: 'Die Wulste neben den Kerben werden beim Einschlagen plattgedrückt. Sie klemmen in der nur gebohrten Bohrung.', nicht: 'Der Spannstift hat einen offenen Schlitz und ist innen hohl. Der Kerbstift ist voll.' },
  spann: { form: 'Ein heller Streifen läuft über den Stift. Das ist ein offener Schlitz. Der Stift ist eine hohle Hülse.', halt: 'Er ist vorher etwas grösser als die Bohrung. Beim Eintreiben federt er zusammen und drückt nach aussen.', nicht: 'Der Kerbstift hat nur Rillen. Er ist aus vollem Material und federt nicht.' },
};
/** Mit diesem Stift verwechselt man ihn. */
const PAAR: Record<B.Stift, B.Stift> = { zylinder: 'kegel', kegel: 'zylinder', kerb: 'spann', spann: 'kerb' };
const tauTab = (fall: Fall): Bild => X.tab(['Fall', 'Belastung', 'τ_a zul'], [['I', 'ruhend', '80 N/mm²'], ['II', 'schwellend', '60 N/mm²'], ['III', 'wechselnd', '40 N/mm²']], [[{ I: 1, II: 2, III: 3 }[fall]]], [1, 2, 2]);
const FALL_BILD: Record<Fall, string> = { I: 'Die Kraft bleibt gleich.', II: 'Die Kraft kommt und geht, immer in eine Richtung.', III: 'Die Kraft wechselt die Richtung. Das ist am härtesten.' };
/** Drei Normdurchmesser: zu dünn, gewählt, dicker als nötig. */
const normTab = (d: number): Bild => {
  const i = STIFT_D.indexOf(d);
  return X.tab(['Norm-⌀', 'Urteil'], [[`${fmt(STIFT_D[i - 1])} mm`, 'zu dünn'], [`${fmt(d)} mm`, 'passt'], [`${fmt(STIFT_D[i + 1])} mm`, 'dicker als nötig']], [[2]], [1, 1.7]);
};
const ZWECKE = [['Passstift', 'sichert die Lage'], ['Befestigungsstift', 'verbindet, überträgt Kraft'], ['Sicherungselement', 'bricht bei Überlast'], ['Bauelement', 'ist selbst ein Bauteil']];
const PS = Object.keys(P_ZUL_BOHRUNG);
const schnitt = (n: 1 | 2, d: string, F = 'F', z = true): Bild => () => scherBild({ schnitte: n, d, F, zeigeSchnitte: z });

export const STIFTE: SchrittMap = {
  wn22: (p: { r: B.Stift[]; a: number; b: number }) => {
    const A = 'ABCD', S = p.r[p.a], T = p.r[p.b];
    return E([
      ['Gehe die vier Stifte mit drei Fragen durch: Ist er überall gleich dick? Siehst du Rillen? Siehst du einen offenen Schlitz?', X.roh('wn22', p)],
      [`a) Der ${NAME[S]}: ${STIFT[S].form} Das ist <b>${A[p.a]}</b>.`, X.stifte(p.r, [p.a], false)],
      [`Darum hat er diese Form: ${STIFT[S].halt}`, X.bohrung(S)],
      [`b) Der ${NAME[T]}: ${STIFT[T].form} Das ist <b>${A[p.b]}</b>.`, X.stifte(p.r, [p.b], false)],
      [`So hält er: ${STIFT[T].halt}`, X.bohrung(T)],
      [`Nicht verwechseln: ${STIFT[S].nicht}`, X.stifte(p.r, [p.a, p.r.indexOf(PAAR[S])], true)],
    ]);
  },
  wn23: (p: { i: number; z: number }) => {
    const art = (['kegel', 'kerb', 'zylinder', 'spann'] as const)[p.i];
    const s = { kegel: ['«Verjüngung 1 : 50»', 'Verjüngung heisst: Er wird dünner. Das kann nur ein Kegel sein.'], kerb: ['«Drei Längskerben»', 'Die Kerben gleichen kleine Fehler der Bohrung aus. Darum genügt Bohren.'], zylinder: ['«Passstift … m6 oder h8»', 'm6 und h8 sind enge Toleranzen. Sie nützen nur in einer genauen, geriebenen Bohrung.'], spann: ['«Geschlitzte Hülse»', 'Der Schlitz lässt die Hülse federn. Darum ist die grobe Bohrung H12 gut genug.'] }[art];
    const z = ([
      ['«wieder genau gleich zusammenpassen»', 'Es geht um die Lage, nicht um Kraft.', 'Ein Befestigungsstift hält Teile zusammen. Hier halten Schrauben, der Stift richtet nur aus.', 'lage'],
      ['«mitgenommen werden»', 'Der Stift muss Kraft von der Welle ins Rad bringen.', 'Ein Passstift überträgt keine Kraft, er richtet nur aus.', 'fest'],
      ['«bei Überlast … brechen»', 'Er ist absichtlich die schwächste Stelle. Er schützt das teure Getriebe.', 'Ein Befestigungsstift soll gerade nicht brechen.', 'sicher'],
    ] as const)[p.z];
    return E([
      ['Zwei verschiedene Fragen: a) fragt nach der <b>Form</b> des Stifts, b) nach seiner <b>Aufgabe</b>. Suche in jedem Satz ein Stichwort.', X.roh('wn23', p)],
      [`a) Stichwort ${s[0]}. ${s[1]} Also: <b>${X.richtig('wn23', p, 0)}</b>.`, X.stifte(X.REIHE, [X.REIHE.indexOf(art)])],
      [`Verwechslung: ${STIFT[art].nicht}`, X.stifte(X.REIHE, [X.REIHE.indexOf(art), X.REIHE.indexOf(PAAR[art])])],
      [`b) Stichwort ${z[0]}. ${z[1]} Also: <b>${X.richtig('wn23', p, 1)}</b>.`, X.zweck(z[3])],
      [z[2], X.tab(['Zweck', 'Aufgabe'], [['Passstift', 'Lage sichern'], ['Befestigungsstift', 'Kraft übertragen'], ['Abscherstift', 'bei Überlast brechen']], [[p.z + 1]], [1, 1.3])],
    ]);
  },
  wn24: (p: { d: number; w: 'm6' | 'h8' }) => {
    const k = bereich(p.d), W = (p.w === 'm6' ? M6 : H8W)[k], q = H7[k], r = stiftPassung(p.d, p.w), g = (x: number) => fmt(x, 3).replace('-', '−'), m6 = p.w === 'm6';
    const pas = passung({ N: `${p.d} mm`, bn: 'H7', B: q, wn: p.w, W });
    return E([
      [gegGes(`Bohrung ${l(`${p.d} H7`)} (0 / +${q[1]} µm), Stift ${l(`${p.d} ${p.w}`)} (${W[0] > 0 ? '+' : '−'}${Math.abs(W[0])} / ${W[1] ? `+${W[1]}` : 0} µm)`, `a) Höchstspiel, b) ${m6 ? 'Höchstübermass' : 'Mindestspiel'}, c) Passungsart`), X.roh('wn24', p)],
      ['Zeichne die Toleranzfelder. Die Nulllinie ist das Nennmass. Zuerst die Bohrung: H7 beginnt an der Nulllinie und geht nach oben.', pas({ sicht: 1 })],
      [m6 ? 'Dann der Stift: m6 liegt über der Nulllinie. Er ist immer etwas dicker als das Nennmass. Die Felder überlappen sich.' : 'Dann der Stift: h8 liegt unter der Nulllinie. Er ist höchstens so dick wie das Nennmass. Die Felder berühren sich nur.', pas({ sicht: 2 })],
      [`a) Am meisten Luft gibt es bei der grössten Bohrung und dem kleinsten Stift: ${eq(`P_SH = ${g(r.GoB)} − ${g(r.GuW)} = <b>${g(r.PSH)} mm</b>`)}.`, erg(pas({ g: 2 }), `P_SH = G_oB − G_uW = ${g(r.PSH)} mm`)],
      [m6 ? `b) Am engsten ist es bei der kleinsten Bohrung und dem dicksten Stift: ${eq(`P<sub>ÜH</sub> = ${g(r.GuB)} − ${g(r.GoW)} = <b>${g(r.PUH)} mm</b>`)}. Das Minus heisst Übermass.` : `b) Am engsten ist es bei der kleinsten Bohrung und dem dicksten Stift: ${eq(`P_SM = ${g(r.GuB)} − ${g(r.GoW)}`)} = <b>0 µm</b>. Beide sind dann genau gleich gross.`, erg(pas({ g: 2, k: 2 }), m6 ? `Übermass = G_uB − G_oW = ${g(r.PUH)} mm` : 'P_SM = G_uB − G_oW = 0 mm')],
      [m6 ? 'c) Je nach Stück gibt es Spiel oder Übermass. Beides ist möglich, also <b>Übergangspassung</b>.' : 'c) Der Stift ist nie dicker als die Bohrung. Immer Spiel oder 0, also <b>Spielpassung</b>.', pas({ g: 1, k: 1 })],
      [m6 ? `Kontrolle: Spiel und Übermass zusammen sind ${fmt(r.PSH * 1000, 0)} + ${fmt(-r.PUH * 1000, 0)} = ${q[1] + W[1] - W[0]} µm. Beide Toleranzen zusammen: ${q[1]} + ${W[1] - W[0]} = ${q[1] + W[1] - W[0]} µm. Stimmt.` : `Kontrolle: Das Höchstspiel muss so gross sein wie beide Toleranzen zusammen: ${q[1]} + ${-W[0]} = ${q[1] - W[0]} µm. Stimmt mit ${g(r.PSH)} mm überein.`, X.balken('Toleranzen in µm', [{ t: 'Bohrung H7', v: q[1], w: `${q[1]} µm`, f: 'L' }, { t: `Stift ${p.w}`, v: W[1] - W[0], w: `${W[1] - W[0]} µm`, f: 'M' }, { t: 'zusammen', v: q[1] + W[1] - W[0], w: `${q[1] + W[1] - W[0]} µm` }])],
    ]);
  },
  wn25: (p: { M: number; dW: number; fall: Fall }) => {
    const F = stiftKraft(p.M, p.dW), tz = TAU_ZUL[p.fall], S = F / (2 * tz), d = dErf(F, tz, 2), dn = stiftWahl(d), St = genau(S, (v) => Math.sqrt((4 * v) / Math.PI), 2, 1), Ft = genau(F, (v) => v / (2 * tz), stellen(St)), b = X.roh('wn25', p);
    const t = F / (2 * kreis(dn));
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d_W = ${p.dW} mm`)}, Belastung ${FALL_TEXT[p.fall]}, n = 2`, 'a) F, b) S_erf, c) d, d) Normdurchmesser'), b],
      ['Wo würde der Stift brechen? Genau zwischen Welle und Nabe. Das ist links und rechts, also an <b>zwei</b> Stellen (orange).', X.ring(b, [250, 215, 26, 36], [390, 215, 26, 36])],
      [`a) Diese Stellen liegen im Abstand ${l('d_W : 2')} von der Mitte. ${eq(`F = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.dW} mm = ${f(N(F))}`)}. N·m zuerst in N·mm umrechnen (× 1000).`, erg(X.hebel({ M: `M = ${p.M} N·m`, r: 'd_W : 2', F: 'F = ?' }), `F = 2 · ${fmt(p.M * 1000, 0)} N·mm : ${p.dW} mm = ${N(F)}`)],
      [`Was hält der Stift aus? ${FALL_TEXT[p.fall][0].toUpperCase()}${FALL_TEXT[p.fall].slice(1)} heisst: ${FALL_BILD[p.fall]} Also τ_a zul = ${tz} N/mm².`, tauTab(p.fall)],
      [`b) Die Kraft verteilt sich auf zwei Kreise: ${eq(`S_erf = ${Ft} N : (${tz} N/mm² · 2) = <b>${St} mm²</b>`)}. So gross muss jeder sein.`, erg(X.flaeche({ d: 'd = ?', n: 2 }), `S_erf = ${Ft} : (${tz} · 2) = ${St} mm²`)],
      [`c) Aus der Kreisfläche den Durchmesser: ${eq(`d = √(4 · ${St} : π) = ${l(`${fmt(d, 2)} mm`)}`)}. Zuerst alles unter der Wurzel rechnen.`, mitZeilen(X.flaeche({ d: `d = ${fmt(d, 2)}`, n: 1 }), ['S = π · d² : 4', `d = √(4 · ${St} : π) = ${fmt(d, 2)} mm`], { resultat: true })],
      [`d) Diesen Stift gibt es nicht zu kaufen. Nimm den nächstgrösseren: ${l(`d = ${fmt(dn)} mm`)}. Kleiner wäre zu schwach.`, normTab(dn)],
      [`Kontrolle mit ${fmt(dn)} mm: ${eq(`τ_a = ${N(F)} : (2 · ${fmt(kreis(dn), 1)} mm²) ≈ ${P(t)}`)}. Das liegt unter ${tz} N/mm². Gut.`, X.balken('Kontrolle', [{ t: 'τ_a vorhanden', v: t, w: P(t) }, { t: 'τ_a zul', v: tz, w: `${tz} N/mm²`, f: 'M' }], tz)],
    ]);
  },
  wn26: (p: { F: number; r: number; dW: number; d: number; tz: number }) => {
    const M = p.F * p.r, Fs = M / p.dW, S = kreis(p.d), t = Fs / S, ok = t <= p.tz, b = X.roh('wn26', p);
    const Ft = genau(Fs, (v) => v / S, 1), St = genau(S, (v) => Number(Ft.replace(/['’]/g, '').replace(',', '.')) / v, 1, 2);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)} am Radius ${l(`${p.r} mm`)}, Welle ${l(`⌀${p.dW} mm`)}, Stift ${l(`⌀${fmt(p.d)} mm`)}, τ_a zul = ${p.tz} N/mm²`, 'a) M, b) F_s, c) τ_a, d) reicht der Stift?'), b],
      [`a) Deine Hand zieht weit aussen. ${eq(`M = ${p.F} N · ${p.r} mm = ${m(`${fmt(M, 0)} N·mm`)}`)}. Nimm den Radius bis zum Griff.`, erg(X.hebel({ M: 'M = ?', r: `r = ${p.r} mm`, F: `F = ${p.F} N` }), `M = ${p.F} N · ${p.r} mm = ${fmt(M, 0)} N·mm`)],
      ['Dasselbe Moment muss durch den Stift. Er wirkt aber ganz nahe an der Mitte. Darum ist die Kraft dort viel grösser.', X.hebel({ M: 'gleiches Moment', r: `${p.dW} mm : 2`, F: 'im Stift: gross', r2: `r = ${p.r} mm`, F2: `F = ${p.F} N` })],
      [`b) Zwei Schnitte wirken als Kräftepaar im Abstand d_W: ${eq(`F_s = ${fmt(M, 0)} N·mm : ${p.dW} mm = ${f(N(Fs))}`)}. Das ist schon die Kraft in <b>einem</b> Schnitt.`, erg(() => B.querstift({ dW: `d_W = ${p.dW}`, F: 'F_s', schnitte: true }), `F_s = ${fmt(M, 0)} : ${p.dW} = ${N(Fs)}`)],
      [`Ein Schnitt ist ein Kreis: ${eq(`S = π · (${fmt(p.d)} mm)² : 4 = ${St} mm²`)}.`, X.flaeche({ d: `d = ${fmt(p.d)}`, n: 1, t: `S = ${St} mm²` })],
      [`c) ${eq(`τ_a = F_s : S = ${Ft} N : ${St} mm² = <b>${P(t)}</b>`)}. Nicht nochmals durch 2 teilen. F_s gilt schon für einen Schnitt.`, erg(X.flaeche({ d: `d = ${fmt(p.d)}`, n: 1 }), `τ_a = ${Ft} N : ${St} mm² = ${P(t)}`)],
      [`d) ${P(t)} ${ok ? 'ist kleiner als' : 'ist grösser als'} ${p.tz} N/mm². <b>${X.richtig('wn26', p, 3)}</b>`, X.balken('Scherspannung', [{ t: 'τ_a vorhanden', v: t, w: P(t) }, { t: 'τ_a zul', v: p.tz, w: `${p.tz} N/mm²`, f: 'M' }], p.tz)],
      [`Kontrolle: Die Hand hat ${fmt(p.r / (p.dW / 2), 1)}-mal so viel Hebelarm wie der Stift. Beide Schnitte zusammen tragen ${N(2 * Fs)}. Und ${p.F} N · ${fmt(p.r / (p.dW / 2), 1)} ≈ ${N(p.F * Math.round((p.r / (p.dW / 2)) * 10) / 10)}.`, X.balken('Kraft', [{ t: 'an der Hand', v: p.F, w: N(p.F), f: 'L' }, { t: 'am Stift, beide Schnitte', v: 2 * Fs, w: N(2 * Fs) }])],
    ]);
  },
  wn27: (p: { d: number; dW: number; fall: Fall }) => {
    const tz = TAU_ZUL[p.fall], S = kreis(p.d), F = tz * 2 * S, M = (F * p.dW) / 2000, St = genau(S, (v) => v * 2 * tz, 0, 2), Ft = genau(F, (v) => (v * p.dW) / 2, 0), Mm = fmt((F * p.dW) / 2, 0), b = X.roh('wn27', p);
    const Ma = Math.floor(M * 10) / 10, Fk = stiftKraft(Ma, p.dW), tk = Fk / (2 * S);
    return E([
      [gegGes(`Stift ${l(`d = ${p.d} mm`)}, Welle ${l(`d_W = ${p.dW} mm`)}, n = 2, Belastung ${FALL_TEXT[p.fall]}`, 'a) τ_a zul, b) F, c) M'), b],
      ['Sonst suchst du den Stift zum Moment. Hier gehst du rückwärts: Stift → Kraft, die er aushält → Moment.', X.ring(b, [250, 215, 26, 36], [390, 215, 26, 36])],
      [`a) ${FALL_BILD[p.fall]} Das ist Fall ${p.fall}: <b>τ_a zul = ${tz} N/mm²</b>.`, tauTab(p.fall)],
      [`Ein Schnitt hat ${eq(`S = π · (${p.d} mm)² : 4 = ${St} mm²`)}. Es sind zwei davon.`, X.flaeche({ d: `d = ${p.d}`, n: 2, t: `je ${St} mm²` })],
      [`b) Jeder mm² darf ${tz} N tragen: ${eq(`F = ${tz} · 2 · ${St} = ${f(N(F))}`)}.`, erg(X.flaeche({ d: `d = ${p.d}`, n: 2 }), 'F = τ_a zul · n · S', `= ${tz} · 2 · ${St} = ${N(F)}`)],
      [`c) Diese Kraft wirkt am Radius der Welle: ${eq(`M = ${Ft} N · ${p.dW} mm : 2 = ${Mm} N·mm = ${m(`${fmt(M, 2)} N·m`)}`)}.`, erg(X.hebel({ M: 'M = ?', r: `${p.dW} mm : 2`, F: `F = ${N(F)}` }), `M = ${Ft} N · ${p.dW} mm : 2`, `= ${Mm} N·mm = ${fmt(M, 2)} N·m`)],
      [`Kontrolle vorwärts mit ${fmt(Ma, 1)} N·m: ${eq(`F = 2 · ${fmt(Ma * 1000, 0)} : ${p.dW} ≈ ${N(Fk)}`)}. Geteilt durch beide Flächen gibt das etwa ${P(tk)}. Das ist knapp unter ${tz}. Stimmt.`, X.balken('Kontrolle', [{ t: 'τ_a', v: tk, w: P(tk) }, { t: 'τ_a zul', v: tz, w: `${tz} N/mm²`, f: 'M' }], tz)],
    ]);
  },
  wn28: (p: { d: number; l: number }) => {
    const D = kegelstiftGross(p.d, p.l), z = p.l / 50, b = (t: string): Bild => tausche(X.roh('wn28', p), ['D = ?', t]);
    return E([
      [gegGes(`Nenndurchmesser ${l(`d = ${p.d} mm`)}, ${l(`l = ${p.l} mm`)}, Verjüngung 1 : 50`, 'Durchmesser D am dicken Ende'), hebe(X.roh('wn28', p), 'D = ?')],
      ['Achtung: Beim Kegelstift ist der Nenndurchmesser das <b>dünne</b> Ende. Das dicke Ende musst du also grösser rechnen.', hebe(X.roh('wn28', p), `d = ${p.d}`)],
      ['1 : 50 heisst: Auf 50 mm Länge wird der Durchmesser um 1 mm grösser. Es ist der ganze Durchmesser, nicht nur eine Seite.', X.tab(['Länge', 'Zunahme'], [['50 mm', '1 mm'], ['100 mm', '2 mm'], ['10 mm', '0,2 mm']], [[1]])],
      [`Zunahme: ${eq(`${p.l} mm : 50 = ${l(`${fmt(z, 2)} mm`)}`)}. Kopfrechentrick: mal 2, dann durch 100. ${p.l} · 2 = ${p.l * 2}, also ${fmt(z, 2)}.`, erg(X.roh('wn28', p), `Zunahme = ${p.l} mm : 50 = ${fmt(z, 2)} mm`)],
      [`Dazuzählen: ${eq(`D = ${p.d} mm + ${fmt(z, 2)} mm = ${l(`${fmt(D, 2)} mm`)}`)}.`, erg(b(`D = ${fmt(D, 2)}`), `D = ${p.d} + ${fmt(z, 2)} = ${fmt(D, 2)} mm`)],
      [`Kontrolle rückwärts: Vom dicken Ende ${fmt(z, 2)} mm abziehen: ${fmt(D, 2)} − ${fmt(z, 2)} = ${p.d} mm. Beim Keil wäre es nur halb so viel, dort gilt 1 : 100.`, b(`D = ${fmt(D, 2)}`)],
    ]);
  },
  wn29: (p: { M: number; dW: number; fall: Fall; f: 'n' | 'r' | 'wurzel' }) => {
    const tz = TAU_ZUL[p.fall], F = stiftKraft(p.M, p.dW), S = F / (2 * tz), d = dErf(F, tz, 2), St = genau(S, (v) => Math.sqrt((4 * v) / Math.PI), 2, 1), Ft = genau(F, (v) => v / (2 * tz), stellen(St));
    const leon = p.f === 'n' ? dErf(F, tz, 1) : p.f === 'r' ? dErf(F / 2, tz, 2) : Math.sqrt(S);
    const u = (k: string, falsch: string, gut: string) => (p.f === k ? `<b>Hier ist der Fehler.</b> ${falsch}` : gut);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`d_W = ${p.dW} mm`)}, τ_a zul = ${tz} N/mm², zwei Querschnitte`, 'a) Fehler in Leons Rechnung, b) richtiger Mindestdurchmesser'), X.roh('wn29', p)],
      [`Zeile 1 prüfen: Kraft = Moment : Radius. Der Radius ist d_W : 2, darum steht «2 ·» davor. ${u('r', 'Leon hat durch den ganzen Durchmesser geteilt.', `${N(F)} stimmt.`)}`, X.hebel({ M: `M = ${p.M} N·m`, r: `${p.dW} mm : 2`, F: `F = ${N(F)}` })],
      [`Zeile 2 prüfen: Wie oft wird der Stift durchgeschnitten? Links und rechts, also n = 2. ${u('n', 'Leon hat nur einen Schnitt gezählt.', 'Leon hat zwei genommen, gut.')}`, () => B.querstift({ dW: `d_W = ${p.dW}`, F: 'F : 2', schnitte: true })],
      [`Zeile 3 prüfen: Der Stift ist rund. Aus S = π · d² : 4 folgt d = √(4 · S : π). ${u('wurzel', '√S ist die Seite eines Quadrats, nicht der Durchmesser eines Kreises.', 'Diese Formel hat Leon richtig.')}`, X.flaeche({ d: 'd', n: 1, t: 'S = π · d² : 4' })],
      [`a) Antwort: <b>${X.richtig('wn29', p, 0)}</b>. Nun mit richtigen Werten: ${eq(`S_erf = ${Ft} N : (${tz} · 2) = ${St} mm²`)}.`, erg(X.flaeche({ d: 'd = ?', n: 2 }), `S_erf = ${Ft} : (${tz} · 2) = ${St} mm²`)],
      [`b) ${eq(`d = √(4 · ${St} : π) = ${l(`${fmt(d, 2)} mm`)}`)}`, erg(X.flaeche({ d: `d = ${fmt(d, 2)}`, n: 1 }), `d = √(4 · ${St} : π) = ${fmt(d, 2)} mm`)],
      [leon < d ? `Kontrolle: Leon kam auf ${fmt(leon, 2)} mm. Das ist zu dünn. Der Stift könnte brechen.` : `Kontrolle: Leon kam auf ${fmt(leon, 2)} mm. Das hält zwar, ist aber dicker als nötig und schwächt die Welle mehr.`, X.balken('Durchmesser d', [{ t: 'Leon', v: leon, w: `${fmt(leon, 2)} mm`, f: 'L' }, { t: 'richtig', v: d, w: `${fmt(d, 2)} mm` }])],
    ]);
  },
  wn30: (p: { d: number; s: number; F: number; w: string }) => {
    const A = p.d * p.s, pv = p.F / A, pz = P_ZUL_BOHRUNG[p.w], ok = pv <= pz, b = X.roh('wn30', p), hell: Bild = () => lasche({ s: `s = ${p.s}`, d: `d = ${p.d}`, F: `F = ${N(p.F)}`, namen: ['Lasche', p.w.length > 8 ? 'Platte' : p.w], hervor: true });
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, ${l(`s = ${p.s} mm`)}, ${f(`F = ${N(p.F)}`)}, ${p.w}: p_zul = ${pz} N/mm²`, 'a) projizierte Fläche A, b) p, c) hält die Bohrung?'), b],
      ['Hier geht es nicht ums Abscheren. Der Stift drückt seitlich gegen die Wand der Bohrung. Die Bohrung könnte länglich werden (orange).', hell],
      ['Die Wand ist rund. Trotzdem rechnet man mit einem Rechteck: so gross, wie du den Stift von der Seite siehst. Das ist die projizierte Fläche.', X.druck({ l: `s = ${p.s} mm`, h: `${p.d} mm`, A: 'A = d · s' })],
      [`a) ${eq(`A = ${p.d} mm · ${p.s} mm = ${l(`${A} mm²`)}`)}. Kein π, denn es ist ein Rechteck.`, erg(X.druck({ l: `s = ${p.s} mm`, h: `${p.d} mm`, A: `A = ${A} mm²` }), `A = d · s = ${p.d} · ${p.s} = ${A} mm²`)],
      [`b) ${eq(`p = ${N(p.F)} : ${A} mm² = <b>${P(pv)}</b>`)}`, erg(X.druck({ l: `s = ${p.s} mm`, h: `${p.d} mm`, A: `A = ${A} mm²`, F: N(p.F) }), `p = ${N(p.F)} : ${A} mm² = ${P(pv)}`)],
      [`c) ${P(pv)} ${ok ? 'ist höchstens so gross wie' : 'ist grösser als'} ${pz} N/mm². <b>${X.richtig('wn30', p, 2)}</b>`, X.balken('Nachweis Bohrung', [{ t: 'p vorhanden', v: pv, w: P(pv) }, { t: `p_zul ${p.w}`, v: pz, w: `${pz} N/mm²`, f: 'M' }], pz)],
      [`Kontrolle: Welche Dicke bräuchte es genau? ${eq(`s = ${N(p.F)} : (${p.d} mm · ${pz} N/mm²) ≈ ${fmt(p.F / (p.d * pz), 1)} mm`)}. Vorhanden sind ${p.s} mm. ${ok ? 'Das genügt.' : 'Das ist zu wenig.'}`, X.tab(['Werkstoff', 'p_zul in N/mm²'], PS.map((w) => [w, String(P_ZUL_BOHRUNG[w])]), [[PS.indexOf(p.w) + 1]])],
    ]);
  },
  wn31: (p: { i: number; l: number }) => {
    const Z = [['ISO 2338', '6 h8', 'Bei der ungehärteten Norm gibt es mehrere Toleranzen. Darum steht h8 direkt in der Bezeichnung.', 'Gehärtete Stifte haben eine andere Norm, zum Beispiel ISO 8734.'], ['ISO 8734', '6', 'In der Bezeichnung steht keine Toleranz. Das heisst: Es gibt nur eine, und die ist m6.', 'Ein Innengewinde hätte er nur nach ISO 8735.'], ['ISO 8735', '6', 'In der Bezeichnung steht keine Toleranz. Gehärtete Zylinderstifte haben immer m6.', 'Ohne Innengewinde wäre es ISO 8734.']][p.i];
    const a = X.richtig('wn31', p, 0), t = X.richtig('wn31', p, 1), z = (v: boolean) => [[Z[0], v ? a : '?'], [Z[1], v ? `Durchmesser 6 mm, ${t}` : 'Durchmesser, Toleranz ?'], [`×${p.l}`, v ? `Länge ${p.l} mm` : '?'], ['St', 'Stahl']];
    const tab = (h: number[], v = true) => X.tab(['Teil', 'Bedeutung'], z(v), h.map((x): [number] => [x]), [1, 1.8]);
    return E([
      ['Lies die Bezeichnung von links nach rechts. Jeder Teil hat eine Bedeutung: Norm, Durchmesser, Länge, Werkstoff.', tab([], false)],
      [`a) Die Normnummer sagt die Ausführung. ${Z[0]}: <b>${a}</b>. ${Z[3]}`, tab([1])],
      [`b) Toleranz: <b>${t}</b>. ${Z[2]}`, tab([2])],
      [t === 'm6' ? 'm6 liegt über der Nulllinie. Der Stift sitzt in der Bohrung H7 eng, oft mit etwas Übermass.' : 'h8 liegt unter der Nulllinie. Der Stift lässt sich in die Bohrung H7 leicht einschieben.', passung({ N: '6 mm', bn: 'H7', B: H7['3-6'], wn: t, W: t === 'm6' ? M6['3-6'] : H8W['3-6'] })({ sicht: 2 })],
      [`c) Nach dem «×» steht die Länge: ${l(`l = ${p.l} mm`)}. Die 6 davor ist der Durchmesser.`, tab([3])],
      [`Kontrolle am Bild: ⌀6 quer über den Stift, ${p.l} mm längs. h11 passt nicht: Damit wäre der Stift viel zu lose, um eine Lage zu sichern.`, X.roh('wn31', p)],
    ]);
  },
  wn32: (p: { w: number[]; r: 'zyl' | 'kgl' | 'kerb' | 'spann' }) => {
    const K = { zyl: 'zylinder', kgl: 'kegel', kerb: 'kerb', spann: 'spann' } as const, A: [string, string, Bild][] = [
      ['Mehrfach verwenden kann man nur, was zurückfedert.', '«Kerbstift» passt nicht: Seine Wulste sind nach dem Einschlagen platt.', X.bohrung('spann')],
      ['«Wulst» kommt nur vor, wo vorher eine Kerbe eingedrückt wurde.', '«Spannstift» wäre auch rüttelfest, hat aber einen Schlitz statt Wulste.', X.bohrung('kerb')],
      ['«Kegelig ausreiben» passt nur zu einem kegeligen Stift. Ein Schlag von hinten löst ihn sofort.', '«Zylinderstift» passt nicht: Er weitet die Bohrung mit jedem Ausbau etwas auf.', X.bohrung('kegel')],
      ['m6 und h8 sind enge Toleranzen für eine genaue Lage.', '«Kegelstift» passt nicht: Seine Bohrung ist kegelig, H7 gibt es dort nicht.', () => B.stiftLoch({ bohrung: '⌀d H7', stift: '⌀d m6' })],
      ['«Kurze Achse» und «beweglich»: Das ist ein Gelenk. Stifte sitzen fest.', '«Zylinderstift» passt nicht: Er ist eingepresst und braucht keine Sicherung.', () => B.bolzenVerbindung({ namen: true })],
      ['Ein Kegel sitzt immer ohne Spiel, auch wenn die Bohrung etwas grösser ist.', '«Zylinderstift» selbst ist nur so genau wie seine Passung.', X.bohrung('kegel')],
    ];
    const ruett = p.r === 'kerb' || p.r === 'spann';
    return E([
      ['Stelle dir bei jeder Aussage vor, wie der Stift in der Bohrung sitzt: genau passend, geklemmt durch Kegel, plattgedrückt oder federnd.', X.roh('wn32', p)],
      ...p.w.map((i, n): [string, Bild] => [`${'ab'[n]}) ${A[i][0]} Das ist: <b>${X.richtig('wn32', p, n)}</b>. ${A[i][1]}`, A[i][2]]),
      [ruett ? `c) ${p.r === 'kerb' ? 'Die plattgedrückten Wulste pressen dauernd' : 'Die Feder drückt dauernd'} gegen die Bohrung. Erschütterungen lockern ihn nicht: <b>${X.richtig('wn32', p, 2)}</b>.` : `c) ${p.r === 'zyl' ? 'Er steckt nur mit wenig Übermass in der Bohrung' : 'Ein Kegel löst sich schon nach einem kleinen Weg'}. Nichts federt nach: <b>${X.richtig('wn32', p, 2)}</b>.`, X.bohrung(K[p.r])],
      ['Merke zwei Gruppen: In der <b>nur gebohrten</b> Bohrung halten Kerbstift und Spannstift. Sie sind rüttelfest. Zylinder- und Kegelstift brauchen Reiben und sind es nicht.', X.stifte(X.REIHE, [2, 3])],
    ]);
  },
  wn33: (p: { i: number }) => {
    const a = X.richtig('wn33', p, 0), r = ZWECKE.findIndex((z) => z[0] === a), F: [string, string, Bild][] = [
      ['«genau gleich zusammenpassen» heisst: gleiche Lage.', 'Befestigungsstift wäre falsch. Zusammengehalten werden die Hälften von Schrauben.', X.zweck('lage')],
      ['Der Hebel wird «festgemacht» und dreht die Welle. Der Stift überträgt also Kraft.', 'Passstift wäre falsch. Er richtet nur aus und trägt keine grosse Kraft.', X.zweck('fest')],
      ['Das Schild soll einfach halten. Kerbnägel werden eingeschlagen und bleiben.', 'Passstift wäre falsch. Auf Hundertstel genau muss ein Schild nicht sitzen.', X.bohrung('kerb')],
      ['Der Stift soll «bei Überlast» brechen. Die Eindrehung ist absichtlich die schwächste Stelle.', 'Befestigungsstift ist nicht ganz falsch, aber der Zweck ist der Schutz der Maschine.', X.zweck('sicher')],
      ['Der Stift verbindet hier nichts. Er ist einfach der Haken für die Feder.', 'Befestigungsstift wäre falsch. Er hält keine zwei Teile zusammen.', X.zweck('bau')],
    ];
    const T = (h: number[]) => X.tab(['Art', 'Aufgabe'], ZWECKE, h.map((x): [number] => [x]), [1, 1.3]);
    return E([
      ['Achte nicht auf die Form des Stifts. Frage: <b>Was ginge schief, wenn er fehlt?</b> Die Antwort führt dich zu einer dieser vier Aufgaben.', T([])],
      [`a) ${F[p.i][0]}`, F[p.i][2]],
      [`Das ist ein <b>${a}</b>. ${F[p.i][1]}`, T([r + 1])],
      ['b) Sitzen zwei Stifte symmetrisch, passt der Deckel auch verdreht. Dann liegen vielleicht Bohrungen oder Kanäle falsch.', X.deckel(true)],
      ['Unsymmetrisch gesetzt treffen die Stifte verdreht nicht in die Löcher. «Der Deckel passt nur in einer Lage.» Mehr Kraft tragen sie dadurch nicht.', X.deckel(false)],
    ]);
  },
  wn34: () => E([
    ['Stell dir vor, du schlägst den Stift von oben hinein. Was ist unter ihm? Und wie bekommst du ihn später wieder heraus?', X.roh('wn34', {})],
    ['a) Der Stift passt genau und dichtet ab. Die Luft darunter wird zusammengepresst. «Die Luft kann nicht entweichen. Der Stift lässt sich nicht austreiben.»', X.ring(X.roh('wn34', {}), [320, 238, 29, 34])],
    ['b) Lösung eins: das Loch ganz durchbohren. Die Luft entweicht, und du schlägst den Stift von unten heraus.', () => B.sackloch({ art: 'durch' })],
    ['Lösung zwei: ein Stift mit Innengewinde. Du drehst eine Schraube ein und ziehst ihn nach oben. Also: «Durchgangsloch oder Zylinderstift mit Innengewinde».', () => B.sackloch({ art: 'innen' })],
    ['Tiefer bohren hilft nicht. Es bleibt unten zu. Die Luft ist weiter gefangen, und von unten kommst du immer noch nicht an den Stift.', X.ring(X.roh('wn34', {}), [320, 272, 29, 24])],
    ['c) In jedem Teil genügt eine Länge von «etwa d». Kürzer kippt der Stift. Länger musst du unnötig viel reiben.', X.einstecken],
  ]),
  wn35: (p: { d: number; l: number; n: 1 | 2 }) => {
    const S1 = kreis(p.d), S = p.n * S1, St = p.n === 1 ? fmt(S1, 2) : genau(S1, (v) => 2 * v, 2, 2), zwei = p.n === 2;
    return E([
      [gegGes(`Zylinderstift ${l(`d = ${p.d} mm`)}, ${l(`l = ${p.l} mm`)}, ${zwei ? 'quer durch Hebel und Welle' : 'zwischen zwei Platten'}`, 'wirksame Querschnittsfläche S'), X.roh('wn35', p)],
      ['Wirksam ist nur die Fläche, an der der Stift durchgeschnitten würde. Folge der Fuge zwischen den Teilen. Wo kreuzt sie den Stift?', zwei ? () => B.querstift({ d: `d = ${p.d}`, M: 'M', schnitte: true }) : schnitt(1, `d = ${p.d}`)],
      [zwei ? 'Die Welle steckt im Hebel. Der Stift geht auf beiden Seiten durch die Fuge. Es sind zwei Schnitte: <b>n = 2</b>.' : 'Zwei Platten haben nur eine Fuge. Der Stift wird einmal durchgeschnitten: <b>n = 1</b>.', zwei ? () => B.querstift({ F: 'F : 2', schnitte: true }) : X.flaeche({ d: `d = ${p.d}`, n: 1 })],
      [`Eine Schnittfläche ist ein Kreis: ${eq(`π · (${p.d} mm)² : 4 = ${St} mm²`)}. Quadriere nur d, nicht π.`, erg(X.flaeche({ d: `d = ${p.d}`, n: 1 }), `π · d² : 4 = π · ${p.d}² : 4 = ${St} mm²`)],
      [zwei ? `Mal zwei: ${eq(`S = 2 · ${St} mm² = <b>${fmt(S, 2)} mm²</b>`)}` : `Mal eins: ${eq(`S = <b>${fmt(S, 2)} mm²</b>`)}`, erg(X.flaeche({ d: `d = ${p.d}`, n: p.n }), zwei ? `S = 2 · ${St} = ${fmt(S, 2)} mm²` : `S = 1 · ${St} = ${fmt(S, 2)} mm²`)],
      [`Kontrolle: Ein Quadrat um den Kreis hätte ${p.d} · ${p.d} = ${p.d * p.d} mm². Der Kreis ist rund drei Viertel davon, also etwa ${fmt(0.785 * p.d * p.d, 0)} mm². Das passt. Die Länge ${p.l} mm brauchst du hier nicht.`, X.balken('Eine Fläche', [{ t: 'Quadrat d · d', v: p.d * p.d, w: `${p.d * p.d} mm²`, f: 'L' }, { t: 'Kreis', v: S1, w: `${fmt(S1, 2)} mm²` }])],
    ]);
  },
  wn36: (p: { d: number; schwer: boolean }) => {
    const q = p.schwer ? 0.2 : 0.1, s = q * p.d, tb = SPANN_S[p.d][p.schwer ? 'schwer' : 'leicht'], D = Object.keys(SPANN_S).map(Number).sort((a, b) => a - b), i = Math.max(1, Math.min(D.length - 2, D.indexOf(p.d))), z = D.slice(i - 1, i + 2);
    return E([
      [gegGes(`Spannstift ${l(`d = ${p.d} mm`)}, ${p.schwer ? 'schwere' : 'leichte'} Ausführung`, 'a) s geschätzt, b) s aus dem Tabellenbuch, c) Bohrung'), X.roh('wn36', p)],
      ['Der Spannstift ist ein aufgeschlitztes Rohr. s ist die Dicke der Wand. Je dicker die Wand, desto mehr Kraft trägt er.', X.wand(`d = ${p.d}`, 's = ?', q)],
      [`Faustregel: schwer = ein Fünftel von d (0,2 · d), leicht = ein Zehntel von d (0,1 · d). Hier gilt ${p.schwer ? 'schwer' : 'leicht'}.`, X.tab(['Ausführung', 'Faustregel'], [['schwer', 's ≈ 0,2 · d'], ['leicht', 's ≈ 0,1 · d']], [[p.schwer ? 1 : 2]])],
      [`a) ${eq(`s ≈ ${fmt(q)} · ${p.d} mm = ${l(`${fmt(s, 2)} mm`)}`)}`, erg(X.wand(`d = ${p.d}`, `s ≈ ${fmt(s, 2)}`, q), `s ≈ ${fmt(q)} · ${p.d} mm = ${fmt(s, 2)} mm`)],
      [`b) Im Tabellenbuch: Zeile d = ${p.d}, Spalte ${p.schwer ? 'schwer' : 'leicht'}: ${l(`s = ${fmt(tb, 2)} mm`)}. Dieser Wert gilt.`, X.tab(['d in mm', 's schwer', 's leicht'], z.map((x) => [String(x), fmt(SPANN_S[x].schwer, 2), fmt(SPANN_S[x].leicht, 2)]), [[z.indexOf(p.d) + 1, 0], [z.indexOf(p.d) + 1, p.schwer ? 1 : 2]])],
      [`Kontrolle: Schätzung ${fmt(s, 2)} mm, Tabelle ${fmt(tb, 2)} mm. ${Math.abs(s - tb) < 1e-9 ? 'Genau gleich.' : `Der Unterschied ist ${fmt(Math.abs(s - tb), 2)} mm. Für eine Schätzung ist das gut.`}`, X.balken('Wanddicke s', [{ t: 'Faustregel', v: s, w: `${fmt(s, 2)} mm`, f: 'L' }, { t: 'Tabellenbuch', v: tb, w: `${fmt(tb, 2)} mm`, f: 'M' }])],
      [`c) Der Stift ist vorher etwas grösser als d und federt beim Einschlagen zusammen. Darum genügt «${X.richtig('wn36', p, 2)}». Reiben wäre verlorene Arbeit.`, X.bohrung('spann')],
    ]);
  },

  // ---------- Bolzen ----------
  wn37: () => {
    const b = X.roh('wn37', {}), pas = passung({ N: '16 mm', bn: 'H11', B: [0, 110], wn: 'h11', W: [-110, 0] });
    return E([
      ['Ein Bolzen ist wie das Scharnier einer Türe. Die Lasche soll sich um ihn drehen können. Aus dieser Idee folgen alle vier Antworten.', b],
      ['a) Die Lasche dreht sich lose um den Bolzen. Er kann sie nicht mitnehmen. Er überträgt also nicht: «ein Drehmoment». Eine Querkraft trägt er sehr wohl.', schnitt(2, 'Bolzen')],
      ['b) Er muss nicht genau zentrieren. Eine grobe Toleranz genügt: <b>h11</b>. m6 wäre ein Stift, der festsitzt. H7 ist eine Bohrung, erkennbar am Grossbuchstaben.', pas({ sicht: 2 })],
      ['c) Zum Drehen braucht es Spiel. «H11, H8 oder D10» sind Bohrungen, die nie kleiner sind als der Bolzen. Bei P9 oder N9 würde er klemmen.', pas({ g: 1, k: 1 })],
      ['d) Weil er lose steckt, könnte er längs herauswandern. Links hält der Kopf. Rechts braucht es den Splint: «Der Bolzen muss axial gesichert werden.»', X.ring(b, [455, 190, 36, 66])],
      ['Der Splint überträgt keine Kraft von Gabel zu Lasche. Er ist nur ein Riegel. Die Querkraft geht durch den Bolzen selbst.', X.ring(b, [317, 190, 118, 40])],
    ]);
  },
  wn38: (p: { f: 'scheibe' | 'splint' | 'nichts' }) => {
    const b = X.roh('wn38', p), voll: Bild = () => B.bolzenVerbindung({ namen: true });
    return E([
      ['Gehe den Bolzen von links nach rechts ab. Du brauchst: Kopf, Gabel mit Lasche, Scheibe, Splint. Hake ab, was du siehst.', b],
      ['Links ist der Kopf. Er verhindert, dass der Bolzen nach rechts durchrutscht. Dort braucht es sonst nichts.', X.ring(b, [178, 190, 42, 62])],
      [{ scheibe: 'Rechts steckt der Splint. Aber zwischen Gabel und Splint ist eine Lücke.', splint: 'Rechts siehst du die Scheibe. Aber das Splintloch ist leer.', nichts: 'Rechts siehst du die Scheibe und den Splint im Loch.' }[p.f] + ` a) <b>${X.richtig('wn38', p, 0)}</b>`, X.ring(b, [446, 190, 48, 72])],
      ['So sieht die vollständige Verbindung aus. Vergleiche Teil für Teil.', voll],
      ['b) Der dünne Splint würde an der Gabel reiben. Die Scheibe liegt dazwischen und schützt. Darum sitzt sie «nur auf der Splintseite».', X.ring(voll, [430, 190, 26, 58])],
      ['Unter dem Kopf braucht es keine. Der Kopf hat selbst eine grosse, glatte Fläche.', X.ring(voll, [178, 190, 42, 62])],
    ]);
  },
  wn39: (p: { d: number; l: number }) => {
    const z = bolzen(p.d), i = Math.max(1, Math.min(BOLZEN.length - 2, BOLZEN.indexOf(z))), T = BOLZEN.slice(i - 1, i + 2), r = T.indexOf(z) + 1;
    const t = (sp?: number[]) => X.tab(['d', 'd₁', 'd_k', 'k', 'l_e'], T.map((x) => [x.d, x.d1, x.dk, x.k, x.le].map((v) => fmt(v))), sp ? sp.map((c): [number, number] => [r, c]) : [[r]]);
    const M = (o: Partial<Parameters<typeof B.bolzenMasse>[0]>): Bild => () => B.bolzenMasse({ kopf: true, ...o });
    return E([
      [gegGes(`Bolzen ISO 2341-B-${p.d}×${p.l}-St`, 'd₁, d_k, k und l_e'), X.roh('wn39', p)],
      [`Lies die Bezeichnung: ISO 2341 = mit Kopf, B = mit Splintloch, ${l(`d = ${p.d} mm`)}, ${l(`l = ${p.l} mm`)}. In der Tabelle zählt nur d.`, M({ d: `d = ${p.d}`, l: `l = ${p.l}` })],
      [`Suche d = ${p.d}. Alle vier Werte stehen in dieser Zeile. Die Länge ${p.l} mm ändert an ihnen nichts.`, t()],
      [`a) Splintloch: ${l(`d₁ = ${fmt(z.d1)} mm`)}. d) Seine Mitte liegt ${l(`l_e = ${fmt(z.le)} mm`)} vom Ende weg.`, M({ d1: `⌀${fmt(z.d1)}`, le: `l_e = ${fmt(z.le)}` })],
      [`b) Kopf: ${l(`d_k = ${fmt(z.dk)} mm`)} im Durchmesser. c) Er ist ${l(`k = ${fmt(z.k)} mm`)} hoch.`, M({ dk: `d_k = ${fmt(z.dk)}`, k: `k = ${fmt(z.k)}` })],
      [`Kontrolle: Der Kopf muss dicker sein als der Schaft: ${fmt(z.dk)} > ${p.d}. Und hinter dem Loch muss Material bleiben: ${fmt(z.le)} − ${fmt(z.d1)} : 2 = ${fmt(z.le - z.d1 / 2)} mm. Beides stimmt.`, t([1, 2, 3, 4])],
    ]);
  },
  wn40: (p: { kopf: boolean; form: 'A' | 'B'; d: number; l: number }) => {
    const loch = p.form === 'B', b = (h?: 'kopf' | 'loch', ms = false) => X.bolzenForm(p.kopf, loch, h, ms ? [`d = ${p.d}`, `l = ${p.l}`] : undefined);
    return E([
      ['Zerlege die Bezeichnung an den Strichen. Zuerst die Norm, dann die Form, dann Durchmesser × Länge, am Schluss der Werkstoff.', X.tab(['Teil', 'Frage dazu'], [[`ISO ${p.kopf ? 2341 : 2340}`, 'mit oder ohne Kopf?'], [p.form, 'Splintloch?'], [`${p.d}×${p.l}`, 'd × l in mm'], ['St', 'Werkstoff?']], [], [1, 1.5])],
      [`a) Zwei Normen liegen nebeneinander: 2340 ohne Kopf, 2341 mit Kopf. Hier steht ${p.kopf ? 2341 : 2340}: <b>${X.richtig('wn40', p, 0).split(' (')[0]}</b>. ${p.kopf ? 'Der Kopf ersetzt auf einer Seite die Sicherung.' : 'Er ist beidseitig glatt.'}`, p.kopf ? b('kopf') : b()],
      [`b) A = ohne, B = mit Splintloch. Hier ${p.form}: <b>${X.richtig('wn40', p, 1)}</b>. ${loch ? (p.kopf ? 'Ein Loch genügt. Auf der anderen Seite hält der Kopf.' : 'Ohne Kopf braucht es an beiden Enden ein Loch.') : 'Man sichert ihn dann anders, zum Beispiel mit Sicherungsringen.'}`, b('loch')],
      [`${p.d}×${p.l} heisst: ${p.d} mm dick und ${p.l} mm lang.${p.kopf ? ' Die Länge misst man ohne Kopf.' : ''}`, b(undefined, true)],
      ['c) St steht hier für <b>Automatenstahl</b>. Er lässt sich gut drehen. Nichtrostender Stahl hätte ein anderes Kurzzeichen, zum Beispiel A1.', X.tab(['Kurzzeichen', 'Werkstoff'], [['St', 'Automatenstahl'], ['A1', 'nichtrostender Stahl']], [[1]])],
    ]);
  },
};
