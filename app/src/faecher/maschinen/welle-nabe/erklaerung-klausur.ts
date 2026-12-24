// Bild-Erklärung Welle-Nabe, Karten «Probetest» (wn47–wn50) und «Probeklausur» (wnk1–wnk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bolzen as scherBild } from '../../werkstoff/festigkeit/bilder';
import { passung } from '../../zeichnung/passungen/erklaerung-bilder';
import * as B from './bilder';
import { AUSSAGEN, VERB, zuAussage } from './erklaerung-arten';
import * as X from './erklaerung-bilder';
import { genau } from './erklaerung-passfeder';
import { SPANNSATZ, SPANNSTIFT_F, spannMoment } from './probetest';
import { H7, M6, bereich, bolzen, feder, fu, kreis, pvorh, stiftKraft } from './rechnen';

const N = (x: number) => `${fmt(x, 0)} N`, P = (x: number) => `${fmt(x, 1)} N/mm²`, ABC = 'abcde';
const erg = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
type NT = 'splint' | 'bolzen' | 'spann';

export const KLAUSUREN: SchrittMap = {
  // ---------- Probetest ----------
  wn47: (p: { t: number[] }) => {
    const b = X.roh('wn47', p), T: [string, string, [number, number, number, number?][]][] = [
      ['Ohne Lager fiele die Welle herunter. Es trägt sie, und sie dreht trotzdem leicht. Es treibt aber nichts an.', 'Lager', [[110, 170, 34, 68], [400, 170, 34, 68]]],
      ['Ohne Schraube löst sich der Lagerbock vom Gestell. Sie hält zwei Teile zusammen.', 'Schraube', [[77, 302, 24, 28]]],
      ['Ohne Riemen steht die Welle still. Er bringt Bewegung vom Motor. Er hält keine Teile fest.', 'Riemen', [[495, 116, 40, 106]]],
      ['Ohne Stift dreht die Scheibe leer auf der Welle. Er hält beide aneinander fest. Der Riemen bringt das Moment, der Stift befestigt.', 'Spannstift', [[461, 170, 22, 50]]],
      ['Ohne Seil bleibt die Last unten. Es leitet die Zugkraft weiter. Tragen heisst hier: eine Welle oder Achse abstützen.', 'Seil', [[265, 312, 26, 80]]],
    ];
    return E([
      ['Nimm jedes Teil in Gedanken weg. Was passiert dann? Etwas löst sich: Verbinden. Etwas fällt herunter: Tragen. Etwas steht still: Übertragen.', b],
      ...p.t.map((i, n): [string, Bild] => [`${ABC[n]}) Pos. ${i + 1}, ${T[i][1]}: ${T[i][0]} Also: <b>${X.richtig('wn47', p, n)}</b>.`, X.ring(b, ...T[i][2])]),
      [`d) Baue es zusammen: Ein Lager ist ein Element. Mit Bock und Schrauben wird es eine Gruppe. Alles zusammen ist die Winde. Also: «${X.richtig('wn47', p, 3)}».`, X.kette([['Element', 'Lager'], ['Gruppe', 'Lagerbock'], ['Einrichtung', 'Winde'], ['System', 'Krananlage']])],
      [`e) Ein Kugellager hat Ringe und Kugeln. Trotzdem kaufst und tauschst du es als ein Stück. Es gilt: «${X.richtig('wn47', p, 4)}»`, X.ring(b, [110, 137, 28, 22], [110, 203, 28, 22])],
      ['Ob ein Teil genormt ist oder sich dreht, spielt keine Rolle. Die Schraube dreht im Betrieb nicht und ist auch ein Maschinenelement.', X.ring(b, [77, 302, 24, 28])],
    ]);
  },
  wn48: (p: { z: { d: number; D: number; Fax: number; TA: number }; M: number }) => {
    const { d, D, Fax, TA } = p.z, T = spannMoment(Fax, d), v = T / p.M, b = X.roh('wn48', p), r = SPANNSATZ.findIndex((z) => z.d === d), y = 226 + 36 * (r + 1);
    const F = `F_ax = ${fmt(Fax)} kN`;
    return E([
      [gegGes(`Spannsatz ${l(`${d} × ${D}`)}, ${m(`M = ${fmt(p.M)} Nm`)}, Tabelle`, 'a) T, b) Sicherheit ν, c) T_A, d) Vorteil, e) richtig anziehen'), X.feld(b, [40, y, 570, 36])],
      ['Ziehst du die Schraube an, schieben sich die Kegelringe übereinander. Sie pressen nach innen auf die Welle und nach aussen in die Scheibe. Nur Reibung hält.', X.spann('ringfeder')],
      ['Wo rutscht es zuerst? Innen an der Welle. Dort ist der Hebelarm am kleinsten. Darum rechnest du mit d und nicht mit D.', X.ring(b, [285, 144, 54, 20])],
      [`a) Der Hebelarm ist ${l('d : 2')}. ${eq(`T = ${fmt(Fax)} kN · ${d} mm : 2 = ${m(`${fmt(T)} Nm`)}`)}. Praktisch: kN mal mm gibt direkt Nm.`, erg(X.hebel({ M: 'T = ?', r: `d : 2 = ${fmt(d / 2)} mm`, F }), `T = ${fmt(Fax)} kN · ${d} mm : 2 = ${fmt(T)} Nm`)],
      [`b) Wie viel mal reicht das? ${eq(`ν = T : M = ${fmt(T)} : ${fmt(p.M)} = <b>${fmt(v, 2)}</b>`)}. Über 1 heisst: Er rutscht nicht.`, erg(X.balken('Drehmoment', [{ t: 'M im Betrieb', v: p.M, w: `${fmt(p.M)} Nm` }, { t: 'T übertragbar', v: T, w: `${fmt(T)} Nm`, f: 'M' }]), `ν = ${fmt(T)} : ${fmt(p.M)} = ${fmt(v, 2)}`)],
      [`c) T_A liest du nur ab: Zeile ${d} × ${D}, letzte Spalte: ${m(`T_A = ${TA} Nm`)}. Das ist das Moment am Schraubenschlüssel, nicht an der Welle.`, X.feld(b, [480, y, 130, 36])],
      [`d) Vergleiche mit der Passfeder: Ihre Nut schwächt die Welle, und sie kann schlagen. Beim Spannsatz gilt: «${X.richtig('wn48', p, 3)}»`, X.nut({ kerbe: true })],
      [`e) Ziehst du eine Schraube sofort ganz an, stehen die Ringe schief. Darum: «${X.richtig('wn48', p, 4)}» Die Zahlen zeigen die Reihenfolge.`, X.kreuz],
    ]);
  },
  wn49: (p: { zeilen: number[]; d: number; dW: number; M: number }) => {
    const F = stiftKraft(p.M, p.dW), Fm = SPANNSTIFT_F[p.d], v = (Fm * 1000) / F, L = Math.ceil((p.dW + 10) / 5) * 5, b = X.roh('wn49', p), r = p.zeilen.indexOf(p.d), kt = genau(F / 1000, (q) => Fm / q, 2, 2);
    return E([
      [gegGes(`Spannstift ${l(`d = ${p.d} mm`)}, Länge ${l(`${L} mm`)}, Welle ${l(`⌀${fmt(p.dW)} mm`)}, ${m(`M = ${p.M} Nm`)}`, 'a) Bezeichnung, b) «420 bis 560 HV», c) Kraft F, d) Sicherheit ν'), b],
      [`a) Reihenfolge wie bei allen Normteilen: Name, Norm, Durchmesser × Länge, Werkstoff. Also <b>${X.richtig('wn49', p, 0)}</b>. Die kleinere Zahl ist hier der Durchmesser.`, X.tab(['Teil', 'Bedeutung'], [['ISO 8752', 'Spannstift, schwer'], [String(p.d), 'Durchmesser d'], [`×${L}`, 'Länge l'], ['St', 'Stahl']], [[2], [3]])],
      ['b) HV heisst Härte nach Vickers. Es ist keine Festigkeit. Vergütet heisst zuerst gehärtet, dann angelassen: hart, aber noch federnd. Das braucht der Stift.', X.bohrung('spann')],
      ['Jetzt die Kraft. Der Stift wird dort abgeschert, wo die Welle in der Nabe steckt. Das ist am Umfang der Welle, oben und unten.', X.ring(b, [155, 124, 30, 20], [155, 216, 30, 20])],
      [`c) Hebelarm ist ${l(`${fmt(p.dW)} mm : 2`)}. ${eq(`F = 2 · ${fmt(p.M * 1000)} Nmm : ${fmt(p.dW)} mm = ${f(N(F))}`)} = <b>${kt} kN</b>.`, erg(X.hebel({ M: `M = ${p.M} Nm`, r: `${fmt(p.dW)} mm : 2`, F: 'F = ?' }), `F = 2 · ${fmt(p.M * 1000)} : ${fmt(p.dW)} = ${N(F)}`)],
      [`Die Tabelle sagt, was der Stift aushält: Zeile d = ${p.d}: ${f(`F_min = ${fmt(Fm, 2)} kN`)}. «Zweischnittig» heisst: Beide Flächen sind schon dabei. Nicht verdoppeln!`, X.feld(b, [350, 52 + 36 * (r + 1), 270, 36])],
      [`d) ${eq(`ν = ${fmt(Fm, 2)} kN : ${kt} kN = <b>${fmt(v, 2)}</b>`)}`, erg(X.balken('Kraft am Stift', [{ t: 'F vorhanden', v: F / 1000, w: `${kt} kN` }, { t: 'F_min laut Tabelle', v: Fm, w: `${fmt(Fm, 2)} kN`, f: 'M' }]), `ν = ${fmt(Fm, 2)} : ${kt} = ${fmt(v, 2)}`)],
      [`Kontrolle: Welches Moment würde ihn abscheren? ${eq(`${fmt(Fm, 2)} kN · ${fmt(p.dW)} mm : 2 ≈ ${fmt((Fm * p.dW) / 2, 0)} Nm`)}. Das ist etwa ${fmt(v, 1)}-mal so viel wie ${p.M} Nm. Stimmt.`, X.balken('Drehmoment', [{ t: 'im Betrieb', v: p.M, w: `${p.M} Nm` }, { t: 'beim Abscheren', v: (Fm * p.dW) / 2, w: `${fmt((Fm * p.dW) / 2, 0)} Nm`, f: 'M' }])],
    ]);
  },
  wn50: (p: { r: NT[]; d: number }) => {
    const b = X.roh('wn50', p), y = (t: NT) => 80 + p.r.indexOf(t) * 140;
    const T: Record<NT, [string, (() => [number, number, number, number?])]> = {
      splint: [`Links ist eine Öse, rechts sind zwei Schenkel zum Umbiegen. Das ist ein Splint. Seine erste Zahl ist ${fmt(bolzen(p.d).d1)}: so gross ist das Splintloch.`, () => [170, y('splint'), 46]],
      bolzen: [`Links ein Kopf, rechts ein Loch quer durch. Das ist ein Bolzen mit Kopf, Form B. B heisst mit Splintloch. ${p.d} ist sein Durchmesser.`, () => [452, y('bolzen'), 30, 46]],
      spann: ['Ein Schlitz über die ganze Länge, von vorne ein offener Ring. Das ist ein Spannstift. Er federt.', () => [560, y('spann'), 42]],
    };
    return E([
      ['Suche bei jedem Teil ein Merkmal, das nur dieses Teil hat: Öse, Kopf mit Loch oder Längsschlitz. Dann erst lies die Bezeichnungen.', b],
      ...p.r.map((t, i): [string, Bild] => [`${ABC[i]}) Teil ${'ABC'[i]}: ${T[t][0]} <b>${X.richtig('wn50', p, i)}</b>.`, X.ring(b, T[t][1]())]),
      [`d) Der Kopf hält den Bolzen links. Rechts könnte er herausrutschen. Dort kommt der Splint ins Loch: «${X.richtig('wn50', p, 3)}»`, () => B.bolzenVerbindung({ namen: true })],
      ['Der Spannstift gehört nicht dazu. Er klemmt in einer eigenen Bohrung. Im Splintloch könnte man ihn nicht umbiegen.', X.bohrung('spann')],
    ]);
  },

  // ---------- Probeklausur ----------
  wnk1: (p: { i: number[] }) => {
    const wegZu: Record<string, X.Weg> = { 'formschlüssig': 'form', 'vorgespannt formschlüssig': 'vor', 'kraftschlüssig': 'kraft' };
    return E([
      ['Es gibt nur drei Gruppen. Frage zuerst: Greift etwas ineinander? Wenn nein, ist es Kraftschluss. Wenn ja: Ist es zusätzlich fest verspannt?', X.wege([], ['form', 'vor', 'kraft'])],
      ...p.i.map((_, n): [string, Bild] => { const name = X.fragen('wnk1', p)[n].k.slice(3), v = VERB[name]; return [`${ABC[n]}) <b>${name}:</b> ${v[1]} Also: <b>${X.richtig('wnk1', p, n)}</b>.`, v[2]]; }),
      [(() => { const n = p.i.findIndex((_, k) => X.richtig('wnk1', p, k).startsWith('vor')), name = X.fragen('wnk1', p)[n].k.slice(3); return `Die Falle ist der ${name}. Er sitzt in einer Nut wie die Passfeder, wird aber mit seiner Neigung verspannt. Darum bekommt er eine eigene Gruppe.`; })(), X.wege([wegZu['vorgespannt formschlüssig']], ['form', 'vor', 'kraft'])],
    ]);
  },
  wnk2: (p: { d: number }) => {
    const z = feder(p.d), sp = z.t1 + z.t2 - z.h;
    return E([
      [gegGes(l(`d_1 = ${p.d} mm`), 'a) Breite b, b) Höhe h, c) tragende Flächen'), hebe(X.roh('wnk2', p), `d_1 = ${p.d}`)],
      [`Suche ${p.d} mm in der Spalte «d_1 über … bis». ${p.d === z.bis ? `Aufgepasst: ${p.d} steht zweimal. «bis ${z.bis}» gilt, «über ${z.bis}» nicht.` : `${p.d} liegt zwischen ${z.von} und ${z.bis}.`}`, X.federTab(p.d, [0])],
      [`a) ${l(`b = ${z.b} mm`)} und b) ${l(`h = ${z.h} mm`)}. In der Bezeichnung stehen sie in derselben Reihenfolge: ${z.b} × ${z.h}.`, X.federTab(p.d, [1, 2])],
      [`So sitzt sie in der Nut: ${z.b} mm breit, ${z.h} mm hoch.`, X.nut({ b: `b = ${z.b}`, h: `h = ${z.h}` })],
      [`c) Die Nuten sind zusammen ${fmt(z.t1)} + ${fmt(z.t2)} = ${fmt(z.t1 + z.t2)} mm tief. Die Feder ist nur ${z.h} mm hoch. Oben bleiben ${fmt(sp)} mm Luft.`, X.nut({ t1: `t_1 = ${fmt(z.t1)}`, t2: `t_2 = ${fmt(z.t2)}`, spiel: `${fmt(sp)} mm` })],
      ['Wo Luft ist, kann nichts drücken. Die Kraft geht seitlich durch: «mit den Seitenflächen, oben hat sie Spiel».', X.nut({ F: 'F_u', nabe: true, welle: true, spiel: true })],
      ['Oben und unten trägt der <b>Keil</b>. Er hat dafür seitlich Spiel. Das wird an Prüfungen gern vertauscht.', X.nut({ keil: true, nabe: true })],
    ]);
  },
  wnk3: (p: { i: 0 | 1 }) => {
    const fest = p.i === 0;
    return E([
      [fest ? 'Stichwörter: «sitzt fest» und «auf dem Wellenende». Die Nabe muss nur ein kurzes Stück aufgeschoben werden.' : 'Stichwörter: «lange Welle» und «leicht montieren». Die Nabe muss einen langen Weg zurücklegen.', fest ? hebe(X.roh('wnk3', p), 'b') : X.langeWelle],
      [`a) ${fest ? 'Darum darf die Feder klemmen.' : 'Darum soll die Feder möglichst nicht klemmen.'} Also: <b>${X.richtig('wnk3', p, 0)}</b>. Ein Gleitsitz wäre für Räder, die sich im Betrieb verschieben.`, fest ? X.nut({ F: 'F_u', nabe: true, welle: true }) : X.schieberad],
      [`b) <b>${X.richtig('wnk3', p, 1)}</b>. ${fest ? 'P9 liegt unter der Nulllinie. Beide Nuten sind enger als 8 mm.' : 'N9 und JS9 liegen höher als P9. Es klemmt weniger.'} Das Bild zeigt es für b = 8 mm.`, fest ? X.sitz('P9', 'P9') : X.sitz('N9', 'JS9')],
      [`Zum Vergleich der andere Sitz: ${fest ? 'Bei N9 / JS9 bleibt öfter etwas Spiel. Das hilft beim Schieben, hält aber weniger fest.' : 'Bei P9 / P9 müsstest du die Nabe den ganzen Weg mit Kraft schieben.'} H7 und m6 sind für Stifte, nicht für Nuten.`, fest ? X.sitz('N9', 'JS9') : X.sitz('P9', 'P9')],
      ['c) Die Feder trägt nur auf zwei schmalen Seiten. Schläge drücken sie platt. Sie ist nicht geeignet «für stossartige Last und häufigen Wechsel der Drehrichtung».', X.nut({ nabe: true, welle: true })],
    ]);
  },
  wnk4: (p: { d: number; L: number; M: number; pz: number }) => {
    const z = feder(p.d), F = fu(p.M, p.d), lt = p.L - z.b, h = z.h - z.t1, A = h * lt, q = pvorh(F, h, lt), v = p.pz / q, Ft = genau(F, (x) => x / A, 1), qt = genau(q, (x) => p.pz / x, 2, 1), A2 = `${fmt(A, 1)} mm²`;
    return E([
      [gegGes(`${l(`d_1 = ${p.d} mm`)}, ${m(`M_t = ${fmt(p.M)} N·m`)}, Feder A ${z.b}×${z.h}×${p.L}, erlaubt ${p.pz} N/mm²`, 'a) F_u, b) l_tr, c) p an der Nabe, d) Sicherheit ν'), X.roh('wnk4', p)],
      ['Teile die Punkte ein: Jede Teilfrage braucht das Resultat der vorherigen. Zuerst Kraft, dann Fläche, dann Druck, dann Vergleich.', X.nut({ F: 'F_u', nabe: true, welle: true })],
      [`a) Radius ist ${l('d_1 : 2')}: ${eq(`F_u = 2 · ${fmt(p.M * 1000)} N·mm : ${p.d} mm = ${f(N(F))}`)}.`, erg(X.hebel({ M: `M_t = ${fmt(p.M)} N·m`, r: `${p.d} mm : 2`, F: 'F_u = ?', feder: true }), `F_u = 2 · ${fmt(p.M * 1000)} : ${p.d} = ${N(F)}`)],
      [`b) A heisst runde Enden. Ziehe einmal die Breite ab: ${eq(`l_tr = ${p.L} mm − ${z.b} mm = ${l(`${lt} mm`)}`)}.`, erg(X.oben({ form: 'A', l: `l = ${p.L}`, b: `b = ${z.b}`, ltr: 'l_tr', enden: true }), `l_tr = l − b = ${p.L} − ${z.b} = ${lt} mm`)],
      [`Für c) fehlt die Höhe in der Nabe. t_1 aus der Tabelle: ${eq(`h − t_1 = ${z.h} − ${fmt(z.t1)} = ${l(`${fmt(h)} mm`)}`)}.`, X.nut({ h: `h = ${z.h}`, t1: `t_1 = ${fmt(z.t1)}`, htr: `h − t_1 = ${fmt(h)}`, nabe: true })],
      [`c) ${eq(`p = ${Ft} N : (${fmt(h)} mm · ${lt} mm) = <b>${P(q)}</b>`)}`, erg(X.druck({ l: `l_tr = ${lt} mm`, h: `${fmt(h)} mm`, A: `A = ${A2}`, F: `${Ft} N` }), `p = ${Ft} N : ${A2} = ${P(q)}`)],
      [`d) Erlaubt durch vorhanden: ${eq(`ν = ${p.pz} : ${qt} = <b>${fmt(v, 2)}</b>`)}.`, erg(X.balken('Flächenpressung', [{ t: 'p vorhanden', v: q, w: P(q) }, { t: 'p erlaubt', v: p.pz, w: `${p.pz} N/mm²`, f: 'M' }], p.pz), `ν = ${p.pz} : ${qt} = ${fmt(v, 2)}`)],
      [`Kontrolle: ν ist grösser als 1, also muss p kleiner als ${p.pz} sein. Und ${fmt(v, 2)} · ${fmt(q, 1)} ≈ ${fmt(v * q, 0)}. Beides passt.`, X.druck({ l: `${lt} mm`, h: `${fmt(h)} mm`, A: `erlaubt: ${N(Math.floor((p.pz * A) / 10) * 10)}`, F: N(F) })],
    ]);
  },
  wnk5: () => {
    const b = X.roh('wnk5', {});
    return E([
      ['Ein Brecher zerschlägt Steine. Das gibt harte Stösse bei kleiner Drehzahl. Behalte dieses Bild im Kopf, dann findest du die Antworten.', b],
      ['a) Der Keil klemmt oben und unten. Nichts hat Luft, nichts kann schlagen oder wandern: «Er verträgt Stösse und hält die Nabe auch axial fest.»', X.nut({ keil: true, nabe: true })],
      ['Die Passfeder hat oben Spiel und trägt nur seitlich. Stösse schlagen ihre Nut aus. Die Nabe braucht zusätzlich eine axiale Sicherung.', X.nut({ nabe: true, welle: true, spiel: 'Spiel' })],
      ['b) Der Keil drückt nur von einer Seite. Die Nabe rückt weg: «Die Nabe sitzt nicht genau zentrisch. Das gibt eine Unwucht.» Bei wenig Drehzahl stört das kaum.', X.unwucht],
      ['c) Einen Keil ohne Nase schlägt man von der anderen Seite heraus. Kommt man dort nicht hin, setzt man an der Nase an: «zum Austreiben, wenn man nur von einer Seite herankommt».', X.ring(b, [191, 180, 30, 46])],
      ['Die Nase begrenzt nichts und wuchtet nichts aus. Sie ist nur ein Griff für das Werkzeug.', b],
    ]);
  },
  wnk6: (p: { i: number[]; a: B.Profil }) => E([
    ['Suche in jeder Aussage das Wort, von dem alles abhängt: «Nut», «Innenzentrierung», «nachträglich», «erst». Dann prüfe es am Bild.', X.roh('wnk6', p)],
    ...p.i.map((_, n): [string, Bild] => { const t = X.fragen('wnk6', p)[n].k.replace(/^\S\) /, ''), z = zuAussage(t, AUSSAGEN); return [`${ABC[n]}) «${t}» ${z[1]} Also: <b>${X.richtig('wnk6', p, n)}</b>.`, z[2]]; }),
  ]),
  wnk7: (p: { i: number[] }) => {
    const S: [RegExp, string, Bild][] = [
      [/Zylinderstift muss man/, 'Der volle Stift gibt nicht nach. Er passt nur, wenn die Bohrung auf wenige µm genau ist. Bohren allein ist zu ungenau.', () => B.stiftLoch({ bohrung: '⌀d H7', stift: '⌀d m6' })],
      [/Spannstift muss man/, 'Die Hülse federt zusammen und passt sich an. Eine einfache Bohrung genügt.', X.bohrung('spann')],
      [/Rütteln sicher/, 'Er hält nur mit wenig Übermass. Nichts federt nach. Beim Rütteln kann er herauswandern.', X.bohrung('zylinder')],
      [/Kegelstift/, 'Wird die Bohrung mit der Zeit weiter, rutscht der Kegel einfach etwas tiefer und sitzt wieder fest.', X.bohrung('kegel')],
      [/Kerbstift/, 'Zähle im Bild: drei Kerben, neben jeder zwei Wulste. In der Bohrung werden sie plattgedrückt.', X.bohrung('kerb')],
      [/Abscherstift/, 'Lieber bricht ein Stift für wenig Geld als ein Getriebe. Darum hat er eine schwache Stelle.', X.zweck('sicher')],
      [/Passstifte/, 'Symmetrisch passt der Deckel auch verdreht. Unsymmetrisch merkst du den Fehler sofort.', X.deckel(false)],
      [/Sackloch/, 'Das Loch ist unten zu. Von dort kommst du nicht an den Stift.', () => B.sackloch({ art: 'innen' })],
    ];
    return E([
      ['Teile die Stifte in zwei Gruppen. Voll und glatt: Zylinder- und Kegelstift. Verformbar: Kerb- und Spannstift. Fast jede Aussage folgt daraus.', X.roh('wnk7', p)],
      ...p.i.map((_, n): [string, Bild] => { const t = X.fragen('wnk7', p)[n].k.replace(/^\S\) /, ''), z = zuAussage(t, S); return [`${ABC[n]}) «${t}» ${z[1]} Also: <b>${X.richtig('wnk7', p, n)}</b>.`, z[2]]; }),
    ]);
  },
  wnk8: (p: { d: number }) => {
    const k = bereich(p.d), pas = passung({ N: `${p.d} mm`, bn: 'H7', B: H7[k], wn: 'm6', W: M6[k] });
    return E([
      ['Die Passungsart siehst du sofort, wenn du beide Toleranzfelder zeichnest. Grossbuchstabe H = Bohrung, Kleinbuchstabe m = Stift.', X.roh('wnk8', p)],
      [`H7 geht bei ⌀${p.d} von 0 bis +${H7[k][1]} µm. m6 geht von +${M6[k][0]} bis +${M6[k][1]} µm. Die Felder liegen teilweise nebeneinander.`, pas({ sicht: 2 })],
      ['a) Grosse Bohrung und kleiner Stift: Spiel. Kleine Bohrung und grosser Stift: Übermass. Beides ist möglich, also <b>Übergangspassung</b>.', pas({ g: 1, k: 1 })],
      [`Eine reine Spielpassung wäre es mit h8. Dann läge der Stift ganz unter der Nulllinie.`, passung({ N: `${p.d} mm`, bn: 'H7', B: H7[k], wn: 'h8', W: k === '3-6' ? [-18, 0] : k === '6-10' ? [-22, 0] : [-27, 0] })({ sicht: 2 })],
      ['b) Nimm den Deckel ab. Wären beide Bohrungen weit, fiele der Stift heraus. Ist eine eng, gilt: «Der Stift bleibt beim Zerlegen in einem Teil stecken und geht nicht verloren.»', X.einstecken],
    ]);
  },
  wnk9: (p: { n: 1 | 2; d: number; t: number }) => {
    const S1 = kreis(p.d), S = p.n * S1, F = Math.round((p.t * S) / 50) * 50, t = F / S, zwei = p.n === 2, s1 = zwei ? genau(S1, (v) => 2 * v, 1, 1) : fmt(S1, 1), St = genau(S, (v) => F / v, 1, 1);
    const b = (z: boolean): Bild => () => scherBild({ schnitte: p.n, d: `d = ${p.d}`, F: 'F', zeigeSchnitte: z });
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, ${f(`F = ${fmt(F)} N`)}`, 'a) ganze Querschnittsfläche S, b) Scherspannung τ_a'), X.roh('wnk9', p)],
      [zwei ? 'Das mittlere Teil zieht nach rechts, die Gabel hält oben <b>und</b> unten. Der Stift würde an zwei Fugen durchgeschnitten: n = 2.' : 'Das obere Teil zieht nach links, das untere nach rechts. Dazwischen liegt nur eine Fuge: n = 1.', b(true)],
      [`Eine Fläche ist ein Kreis: ${eq(`π · (${p.d} mm)² : 4 = ${s1} mm²`)}. Vergiss das «: 4» nicht, sonst wird es viermal zu viel.`, X.flaeche({ d: `d = ${p.d}`, n: 1, t: `${s1} mm²` })],
      [`a) ${zwei ? `Zwei Flächen teilen sich die Kraft: ${eq(`S = 2 · ${s1} = <b>${fmt(S, 1)} mm²</b>`)}` : `Es zählt nur diese eine Fläche: ${eq(`S = <b>${fmt(S, 1)} mm²</b>`)}`}.`, erg(X.flaeche({ d: `d = ${p.d}`, n: p.n }), `S = ${p.n} · ${s1} = ${fmt(S, 1)} mm²`)],
      [`b) ${eq(`τ_a = ${fmt(F)} N : ${St} mm² = <b>${P(t)}</b>`)}`, erg(b(true), `τ_a = F : S = ${fmt(F)} : ${St} = ${P(t)}`)],
      [zwei ? `Kontrolle: Jede Fläche trägt die halbe Kraft: ${fmt(F / 2)} N : ${fmt(S1, 2)} mm² ≈ ${fmt(t, 1)} N/mm². Gleiches Resultat.` : `Kontrolle: Mit zwei Schnitten wäre die Spannung nur halb so gross, etwa ${fmt(t / 2, 0)} N/mm². Hier gibt es aber nur einen.`, X.balken('Scherspannung τ_a', zwei ? [{ t: 'nur eine Fläche gezählt (falsch)', v: 2 * t, w: P(2 * t), f: 'L' }, { t: 'zwei Flächen', v: t, w: P(t) }] : [{ t: 'eine Fläche', v: t, w: P(t) }, { t: 'zwei Flächen gezählt (falsch)', v: t / 2, w: P(t / 2), f: 'L' }])],
    ]);
  },
  wnk10: () => {
    const b = X.roh('wnk10', {});
    return E([
      ['Schau auf die Lasche in der Mitte. Soll sie fest sitzen oder sich drehen können? Und was hält den Bolzen an seinem Platz?', b],
      ['Die Gabel und die Lasche bilden ein Gelenk. Zwischen Bolzen und Bohrung ist Spiel. Die Teile bleiben beweglich.', X.ring(b, [317, 190, 118, 40])],
      ['Wegen des Spiels könnte er längs herausrutschen. Darum Kopf links, Scheibe und Splint rechts. Also: «Er verbindet Teile beweglich und muss axial gesichert werden.»', X.ring(b, [178, 190, 42, 62], [446, 190, 48, 72])],
      ['Ein Stift sitzt dagegen fest in seiner Bohrung, oft mit Übermass. Er braucht keine Sicherung, erlaubt aber auch keine Bewegung.', () => B.stiftLoch({ bohrung: '⌀d H7', stift: '⌀d m6' })],
      ['Und ein Drehmoment? Das überträgt der Querstift zwischen Welle und Nabe. Der Bolzen kann das nicht, weil sich alles um ihn drehen darf.', () => B.querstift({ M: 'M', F: 'F : 2', schnitte: true })],
    ]);
  },
};
