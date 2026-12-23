// Bild-Erklärungen zum Paket «Schweissgruppe» (docs/BILD_ERKLAERUNG.md).
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen, tausche } from '../../../core/schritte';
import { eq, l as L_ } from '../../../core/text';
import { C, el } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import {
  KANTE, KR, ab13920, flansch, flanschKanten, flanschOrte, fuge, halter, kruemmer, liste, muffe, rippe, rohrbogen, tabelle13920, type TeilId,
} from './schweissen-bilder';
import { PROZ, REIHENFOLGE, TEILNAME, angaben, bogen, einbau, nahtEnde, nahtS, rippeInnen, rippeNaht, stueckAus6m, umfang } from './schweissen';

const O = '#e8890c';
const kreis = (x: number, y: number, r: number) => (s: SVGSVGElement) => { s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: O, 'stroke-width': 3 })); };
const strich = (x1: number, y1: number, x2: number, y2: number) => (s: SVGSVGElement) => { s.append(el('line', { x1, y1, x2, y2, stroke: O, 'stroke-width': 4 })); };

export const SCHWEISSEN_SCHRITTE: SchrittMap = {
  mzs1: (p) => {
    const A = angaben(p.proz, p.druck), b = (z?: string, t?: TeilId) => () => liste({ angaben: A, hervorZeile: z, hervorTeil: t });
    return E([
      ['Beginne bei den Angaben. Sie gelten für das ganze Blatt. Die erste Zeile sagt: Hier wird geschweisst.', b('Schweisssymbole')],
      ['Die Stückliste zählt sechs Positionen auf. Schrauben fehlen. Es ist also die Zeichnung einer Schweissbaugruppe.', b(undefined, 'rippe')],
      ['Die Teile sind nachher untrennbar. Darum verwendet man die fertige Gruppe wie ein Einzelteil. Die Stückliste steht oft direkt auf dem Blatt.', b(undefined, 'rohr')],
      [`ISO 4063 nummeriert die Verfahren. ${p.proz} heisst: ${PROZ[p.proz]}. Die erste Ziffer 1 steht für Lichtbogenschweissen.`, b('Schweissverfahren')],
      [`Im Rohr herrschen später ${p.druck} bar. Die Nähte müssen darum dicht sein und den Druck aushalten.`, b('Betriebsdruck')],
    ], { falle: 'Der Betriebsdruck ist nicht der Druck des Schutzgases.' });
  },
  mzs2: (p) => {
    const b = (hell?: TeilId) => () => kruemmer({ R: p.R, n2: p.n2, nr: p.nr, hell });
    return E([
      [gegGes('Schnitt mit Positionsnummern, Anzahl in Klammern', 'Name und Menge der Teile'), b()],
      [`Folge der Hinweislinie von Position ${p.nr[p.ziel]} bis zum Punkt. Der Punkt liegt in der Fläche des Teils. Es ist: ${TEILNAME[p.ziel as TeilId]}.`, b(p.ziel)],
      [`Rippen: oben 3, rechts ${p.n2}. ${eq(`n = 3 + ${p.n2} = ${3 + p.n2}`)}. In der Stückliste steht nur eine Zeile mit der Summe.`, mitZeilen(b('rippe'), [`n = 3 + ${p.n2} = ${3 + p.n2}`], { resultat: true })],
      ['Flansche: oben einer, rechts einer. Beide sind gleich. Position 2 hat die Menge 2.', b('flansch')],
      [`Alle Teile: 1 Rohrbogen, 2 Flansche, ${3 + p.n2} Rippen, dazu Muffe, Stütze und Fussplatte. ${eq(`1 + 2 + ${3 + p.n2} + 3 = ${9 + p.n2}`)}`, () => liste({ nr: p.nr, n2: p.n2 })],
      ['Gleiche Form, gleiche Masse und gleicher Werkstoff geben die gleiche Nummer. Der Einbauort spielt keine Rolle.', () => liste({ nr: p.nr, n2: p.n2, hervorTeil: 'rippe' })],
    ], { falle: 'Klammern an mehreren Stellen zusammenzählen. Eine Stelle allein ist nicht die Menge.' });
  },
  mzs3: (p) => {
    const L = fmt(umfang(p.D + 1), 0), b = () => flansch({ D: p.D, innen: { mass: `a${p.a}`, l: L }, nummern: true }), { x, y0, r } = flanschOrte(p.D);
    return E([
      ['Lies die Angabe wie ein Wort: Nahtdicke, Symbol, Nahtlänge. Dazu kommen der Kreis und der Pfeil.', b],
      [`Links steht a${p.a}. Der Buchstabe a ist die Nahtdicke, also die Höhe des Dreiecks. Das Dreieck heisst Kehlnaht.`, hebe(b, `a${p.a}`)],
      ['Der Kreis sitzt am Knick von Pfeillinie und Bezugslinie. Er heisst: Die Naht läuft ringsum.', dazu(b, kreis(190, 66, 15))],
      [`Rechts steht ${L}. Das ist die Nahtlänge in mm. Sie ist so gross wie der Umfang der Bohrung ⌀${p.D + 1}.`, hebe(b, L)],
      ['Der Pfeil zeigt in die Bohrung auf das Rohrende. Dort ist der Nahtquerschnitt schwarz gefüllt. Im Schnitt siehst du ihn links und rechts.', dazu(dazu(b, kreis(x(-r) + 3, y0 - 5, 16)), kreis(x(r) - 3, y0 - 5, 16))],
    ]);
  },
  mzs4: (p) => {
    const U = umfang(p.D + 1), G = 4 * U, b = () => flansch({ D: p.D, innen: { mass: 'a3', l: '?' }, aussen: { l: '?' }, dBohrung: `⌀${p.D + 1}` });
    const v = () => flansch({ D: p.D, innen: { mass: 'a3', l: fmt(U, 0) }, aussen: { l: fmt(U, 0) }, dBohrung: `⌀${p.D + 1}` });
    return E([
      [gegGes(`⌀${p.D + 1}, zwei Flansche, Muffe mit Naht ${fmt(umfang(p.dm), 0)} mm, v = ${p.v} cm/min`, 'l, L für beide Flansche, d der Muffe, t'), b],
      ['Der Kreis am Knick heisst ringsum. Die Naht ist ein Kreis. Ihre Länge ist darum der Umfang.', dazu(dazu(b, kreis(190, 66, 15)), kreis(70, 340, 15))],
      [`a) Einsetzen: ${eq(`${L_('l')} = π · ${p.D + 1} mm = ${fmt(U, 0)} mm`)}`, mitZeilen(v, [`l = π · ${p.D + 1} mm = ${fmt(U, 0)} mm`], { resultat: true })],
      [`b) Pro Flansch zwei Nähte, innen und aussen. Bei zwei Flanschen vier Nähte: ${eq(`${L_('L')} = 4 · ${fmt(U, 1)} mm = ${fmt(G, 0)} mm`)}`, mitZeilen(v, [`L = 4 · ${fmt(U, 1)} mm = ${fmt(G, 0)} mm`], { resultat: true })],
      [`c) Bei der Muffe ist die Länge bekannt. Umstellen nach d: ${eq(`${L_('d')} = ${L_('l')} : π = ${fmt(umfang(p.dm), 0)} mm : π = ${p.dm} mm`)}`, () => muffe({ d: Math.min(p.dm, 46), l: fmt(umfang(p.dm), 0), tol: '0,5' })],
      [`d) Zuerst Einheiten: ${p.v} cm/min = ${p.v * 10} mm/min. Dann ${eq(`t = ${fmt(G, 0)} mm : ${p.v * 10} mm/min = ${fmt(G / (p.v * 10), 2)} min`)}`, mitZeilen(v, [`v = ${p.v * 10} mm/min`, `t = L : v = ${fmt(G / (p.v * 10), 2)} min`], { resultat: true })],
      [`Kontrolle für a): 3 · ${p.D + 1} = ${3 * (p.D + 1)} mm. Der Umfang muss etwas grösser sein. Das passt.`, v],
    ], { falle: 'π · d, nicht 2 · π · d. Die Zahl mit ⌀ ist schon der ganze Durchmesser.' });
  },
  mzs5: (p) => {
    const m = (h?: 'bogen' | 'kreis' | 'naht', zone = false) => () => muffe({ d: p.d, l: fmt(umfang(p.d), 0), tol: p.tol, hervor: h, zone });
    return E([
      ['Zwei Angaben sind zu lesen: unten die Schweissangabe, links der Toleranzrahmen.', m()],
      ['Das Symbol hat einen senkrechten und einen schrägen Strich. Das ist die HV-Naht. Nur ein Teil ist angeschrägt.', m('naht')],
      ['Bei der HV-Naht zeigt die Pfeillinie auf das angeschrägte Teil. Sie zeigt auf die Rohrwand. Der Mantel der Muffe bleibt gerade.', dazu(m(), kreis(396, 232 + (p.d / 2) * 2.6 + 9, 24))],
      ['Über dem Symbol steht die Form der Oberfläche. Der Bogen nach oben heisst gewölbt, also konvex.', m('bogen')],
      ['Der Halbkreis auf der anderen Seite der Linie heisst Gegenlage. Innen im Rohr kommt nochmals eine Lage auf die Wurzel.', m('kreis')],
      [`Der Rahmen zeigt einen rechten Winkel, ${p.tol} und A. Der Pfeil steht auf der Stirnfläche. Sie liegt zwischen zwei Ebenen mit ${p.tol} mm Abstand, rechtwinklig zu A.`, m(undefined, true)],
    ], { falle: 'Halbkreis unter der Linie = Gegenlage. Ganzer Kreis am Knick = ringsum.' });
  },
  mzs6: (p) => {
    const s = nahtS(p), b = () => fuge({ art: p.art, t: p.t, c: p.c, reihe: p.reihe }), f = (x: object = {}) => () => fuge({ art: p.art, t: p.t, c: p.c, reihe: p.reihe, ...x });
    const Y = p.art.endsWith('Y'), H = p.art.startsWith('H');
    return E([
      [gegGes(`Blechdicke t = ${p.t} mm${Y ? `, Steg c = ${p.c} mm` : ''}`, 'Symbol und Nahtdicke s'), b],
      [H ? 'Die linke Kante ist gerade, nur die rechte ist schräg. Das Symbol hat einen senkrechten Strich. Es ist eine Halb-Naht.' : 'Beide Kanten sind schräg. Das Symbol hat zwei schräge Striche.', dazu(b, H ? strich(318, 60, 318, 160 - (Y ? (p.c / p.t) * 100 : 0)) : kreis(320, 90, 48))],
      [Y ? 'Unten bleibt ein gerades Stück ohne Naht. Das ist der Steg. Auch das Symbol hat unten einen Steg.' : 'Die Naht geht bis zur Unterseite. Einen Steg gibt es nicht. Auch das Symbol läuft bis zur Linie.', dazu(b, kreis(320, 145, 24))],
      [`Das passende Symbol gehört zur ${p.art === 'V' ? 'V' : p.art === 'HV' ? 'HV' : p.art === 'Y' ? 'Y' : 'HY'}-Naht.`, f({ richtig: p.art })],
      [Y ? `Nahtdicke von der Oberfläche bis zum Steg: ${eq(`s = ${p.t} mm − ${p.c} mm = ${s} mm`)}. Auf der Zeichnung steht diese Zahl links vom Symbol.` : `Die Naht ist so dick wie das Blech: ${eq(`s = t = ${s} mm`)}`, f({ richtig: p.art, zeigeS: `s = ${s}` })],
      ['Fehlt die Zahl links, gilt bei Stumpfnähten: ganz durchschweissen.', mitZeilen(f({ richtig: p.art, zeigeS: `s = ${s}` }), ['keine Zahl links: durchschweissen'])],
    ]);
  },
  mzs7: (p) => {
    const l = p.b - p.c, R = rippeNaht(l), b = () => rippe({ b: p.b, c: p.c }), v = (h?: 'schenkel' | 'ende') => () => rippe({ b: p.b, c: p.c, l: String(l), hervor: h });
    return E([
      [gegGes(`b = ${p.b} mm, c = ${p.c} mm, Blech 10 mm, ${p.n} Rippen`, 'l, Nahtlänge pro Rippe und für alle'), b],
      ['In der inneren Ecke liegt schon die Naht zwischen Rohr und Flansch. Die Schräge an der Rippe macht ihr Platz.', dazu(b, kreis(224, 112, 30))],
      [`Die Rippe liegt erst nach der Schräge an. ${eq(`${L_('l')} = ${p.b} mm − ${p.c} mm = ${l} mm`)}`, mitZeilen(v('schenkel'), [`l = ${p.b} − ${p.c} = ${l} mm`], { resultat: true })],
      [`Das Dreieck steht über und unter der Linie. Die Naht liegt vorn und hinten. Zwei Schenkel geben 4 Nähte: ${eq(`4 · ${l} mm = ${4 * l} mm`)}`, mitZeilen(v('schenkel'), [`2 Schenkel · 2 Seiten · ${l} = ${4 * l} mm`])],
      [`Dazu kommen zwei Stirnnähte über die Blechdicke, je 10 mm. ${eq(`${L_('L')} = ${4 * l} mm + 20 mm = ${R} mm`)}`, mitZeilen(v('ende'), [`L = ${4 * l} + 2 · 10 = ${R} mm`], { resultat: true })],
      [`Alle Rippen: ${eq(`${p.n} · ${R} mm = ${p.n * R} mm = ${fmt((p.n * R) / 1000, 2)} m`)}`, mitZeilen(v(), [`${p.n} · ${R} mm = ${fmt((p.n * R) / 1000, 2)} m`], { resultat: true })],
      [`Kontrolle rückwärts: ${p.n * R} : ${p.n} = ${R}. ${R} − 20 = ${4 * l}. Geteilt durch 4 gibt ${l} mm. Stimmt.`, v('schenkel')],
    ]);
  },
  mzs8: (p) => {
    const B = bogen(p.R, p.alpha), L = B + p.l1 + p.l2, b = () => rohrbogen({ ...p, D: 100, bogen: '(?)' }), v = (h?: 'bogen' | 'gerade') => () => rohrbogen({ ...p, D: 100, bogen: `(${fmt(B, 1)})`, hervor: h }), n = stueckAus6m(L);
    return E([
      [gegGes(`R = ${p.R} mm, α = ${p.alpha}°, l_1 = ${p.l1} mm, l_2 = ${p.l2} mm`, 'Bogenlänge, gestreckte Länge, Stückzahl'), b],
      ['Aussen wird das Rohr gestreckt, innen gestaucht. Auf der Achse bleibt die Länge gleich. Darum rechnest du auf der Strichpunktlinie.', () => rohrbogen({ ...p, D: 100, bogen: '(?)', hervor: 'bogen' })],
      [`Der Bogen ist ein Teil des ganzen Kreises, nämlich ${p.alpha}° von 360°.`, hebe(b, `${p.alpha}°`)],
      [`a) Einsetzen: ${eq(`${L_('L_B')} = 2 · π · ${p.R} mm · ${p.alpha}° : 360° = ${fmt(B, 1)} mm`)}`, mitZeilen(v('bogen'), [`L_B = ${fmt(B, 1)} mm`], { resultat: true })],
      [`b) Gerade Stücke dazu: ${eq(`${L_('L')} = ${p.l1} + ${fmt(B, 1)} + ${p.l2} = ${fmt(L, 1)} mm`)}`, mitZeilen(v('bogen'), [`L = ${p.l1} + ${fmt(B, 1)} + ${p.l2} = ${fmt(L, 1)} mm`], { resultat: true })],
      [`c) Mit Sägeschnitt braucht ein Stück ${fmt(L + 10, 1)} mm. ${eq(`6000 : ${fmt(L + 10, 1)} = ${fmt(6000 / (L + 10), 2)}`)}. Abrunden: ${n} Stück.`, mitZeilen(v(), [`6000 : ${fmt(L + 10, 1)} = ${fmt(6000 / (L + 10), 2)}`, `${n} Stück`], { resultat: true })],
      ['d) R und Winkel legen den Bogen schon fest. Die Bogenlänge ist darum ein Hilfsmass und steht in Klammern.', hebe(v(), `(${fmt(B, 1)})`)],
    ]);
  },
  mzs9: (p) => {
    const H = einbau(p.R), g = { gerade: String(KR.l), e: String(KR.e), r: `R${p.R}` }, b = () => kruemmer({ R: p.R, masse: { senkrecht: '(?)', ...g } }), v = () => kruemmer({ R: p.R, masse: { senkrecht: `(${H})`, ...g } }), r = p.neu - KR.e - KR.l;
    return E([
      [gegGes(`Rücksprung e = ${KR.e} mm, gerades Stück l = ${KR.l} mm, R = ${p.R} mm`, 'H von der Dichtfläche bis zur Achse, R für den Kunden'), b],
      ['Geh der Rohrachse nach. Zuerst kommt der Rücksprung bis zum Rohrende, dann das gerade Stück.', hebe(b, '8', '80')],
      ['Danach folgt der Bogen mit 90°. Er führt die Achse genau um R nach unten.', hebe(b, `R${p.R}`)],
      [`a) Zusammenzählen: ${eq(`H = ${KR.e} + ${KR.l} + ${p.R} = ${H} mm`)}`, mitZeilen(v, [`H = ${KR.e} + ${KR.l} + ${p.R} = ${H} mm`], { resultat: true })],
      ['b) und c) Die drei Masse legen H schon fest. Ohne Klammern wäre die Kette überbestimmt. In Klammern informiert es nur und wird nicht geprüft.', hebe(v, `(${H})`)],
      [`d) Umstellen nach R: Auf beiden Seiten e und l abziehen. ${eq(`${L_('R')} = ${p.neu} − ${KR.e} − ${KR.l} = ${r} mm`)}`, mitZeilen(b, [`R = ${p.neu} − ${KR.e} − ${KR.l} = ${r} mm`], { resultat: true })],
      [`Kontrolle: ${KR.e} + ${KR.l} + ${r} = ${p.neu} mm. Das ist das Mass des Kunden.`, tausche(v, [`(${H})`, `(${p.neu})`], [`R${p.R}`, `R${r}`])],
    ]);
  },
  mzs10: (p) => {
    const H = einbau(p.R), G = ab13920(H, p.kl), g = ab13920(50, p.kl), b = () => kruemmer({ R: p.R, masse: { senkrecht: String(H), muffe: '50' } }), t = (n: number) => () => tabelle13920({ hervor: [p.kl, n] });
    return E([
      [gegGes(`ISO 13920-${p.kl}F, Masse ${H} und 50, gemessen ${fmt(p.ist, 1)} mm`, 'Grenzabmass, Höchstmass, Urteil'), b],
      [`Der erste Buchstabe ${p.kl} gilt für Längen und Winkel. Der zweite Buchstabe F gilt für Geradheit, Ebenheit und Parallelität.`, () => tabelle13920()],
      [`a) ${H} mm liegt über 120 und bis 400 mm. In der Zeile ${p.kl} steht ±${G} mm.`, t(H)],
      [`b) Einsetzen: ${eq(`G_o = ${H} mm + ${G} mm = ${H + G} mm`)}`, mitZeilen(hebe(b, String(H)), [`G_o = ${H} + ${G} = ${H + G} mm`], { resultat: true })],
      [`c) 50 mm liegt über 30 und bis 120 mm. Zeile ${p.kl}: ±${g} mm. Erlaubt sind ${50 - g} bis ${50 + g} mm.`, t(50)],
      [`Gemessen sind ${fmt(p.ist, 1)} mm. ${p.art === 'ok' ? 'Das liegt dazwischen: in Ordnung.' : `Das liegt ausserhalb: zu ${p.art}.`}`, mitZeilen(hebe(b, '50'), [`${50 - g} … ${50 + g} mm, gemessen ${fmt(p.ist, 1)} mm`])],
      ['e) Die Tabelle ist grosszügig, weil Schweissen das Teil verzieht. Für Flächen, die danach bearbeitet werden, gilt sie nicht.', () => tabelle13920()],
    ]);
  },
  mzs11: (p) => {
    const L = fmt(umfang(p.D + 1), 0), { x, yu, r } = flanschOrte(p.D);
    const b = (f: object) => () => flansch({ D: p.D, rippen: true, innen: { mass: 'a3', l: L }, falsch: f });
    return E([
      ['Prüfe der Reihe nach: Schraffur, Nahtquerschnitte, Schweissangabe. Links und rechts müssten gleich aussehen.', b({ schraffur: true, leer: true, tausch: true })],
      ['Die linke Rippe ist schraffiert, die rechte nicht. Rippen, Wellen und Normteile werden längs nicht geschnitten gezeichnet. Die Schraffur ist falsch.', dazu(b({ schraffur: true, leer: true, tausch: true }), kreis(x(-r - 24), yu + 40, 44))],
      ['Rechts aussen ist die Naht nur umrandet. Nahtquerschnitte sind im Schnitt schwarz gefüllt.', dazu(b({ leer: true, tausch: true }), kreis(x(r + 3), yu - 6, 20))],
      [`In der Angabe steht ${L} links und a3 rechts. Richtig ist: Nahtdicke links, Nahtlänge rechts.`, dazu(b({ tausch: true }), kreis(115, 54, 52))],
      ['So ist die Zeichnung richtig.', b({})],
    ]);
  },
  mzs12: () => {
    const { xb, xi, yt, y0, yu } = KANTE, b = () => flanschKanten(false);
    return E([
      ['Der Schnitt nimmt die vordere Hälfte weg. Du schaust in die hintere Hälfte der Bohrung hinein.', b],
      ['Oben endet die Flanschbohrung in der Dichtfläche. Ihren hinteren Rand siehst du als Linie quer über die Bohrung.', dazu(b, strich(320 - xb, yt, 320 + xb, yt))],
      ['Etwas tiefer endet das Rohr. Auch dieser Rand läuft quer hinüber, aber nur über den Innendurchmesser.', dazu(dazu(b, strich(320 - xb, yt, 320 + xb, yt)), strich(320 - xi, y0, 320 + xi, y0))],
      ['Die Unterseite des Flansches liegt aussen am Rohr. Die Rohrwand verdeckt sie. Innen kommt dort keine Linie hin.', dazu(() => flanschKanten(true), (s) => { s.append(el('line', { x1: 320 - xi, y1: yu, x2: 320 + xi, y2: yu, stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '6 6' })); })],
      ['Beide Kanten sind breite Volllinien. Fertig ist der Schnitt.', () => flanschKanten(true)],
    ]);
  },
  mzs13: (p) => {
    const Lr = rippeInnen(p.A), En = nahtEnde(p), b = () => halter(p), v = () => halter({ ...p, zeigeEnde: String(En) }), a = `${p.n}×${p.l} (${p.e})`;
    return E([
      [gegGes(`Aussenmass ${p.A} mm, Blech 3 mm, Spalt 0,5 mm, v = ${p.v} mm, Naht ${a}`, 'Rippenlänge, Nahtende, Rest, geschweisste Länge'), b],
      [`a) Von aussen nach innen: zwei Bleche und zwei Spalte abziehen. ${eq(`${p.A} − 2 · 3 − 2 · 0,5 = ${Lr} mm`)}`, mitZeilen(hebe(b, `(${p.A})`), [`${p.A} − 6 − 1 = ${Lr} mm`], { resultat: true })],
      [`Lies ${a}: ${p.n} Nähte, jede ${p.l} mm lang. In der Klammer steht der Abstand ${p.e} mm.`, hebe(b, a)],
      [`b) Zwischen ${p.n} Nähten ${p.n === 2 ? 'liegt 1 Abstand' : `liegen ${p.n - 1} Abstände`}. ${eq(`${L_('E')} = ${p.v} + ${p.n} · ${p.l} + ${p.n - 1} · ${p.e} = ${En} mm`)}`, mitZeilen(v, [`E = ${p.v} + ${p.n * p.l} + ${(p.n - 1) * p.e} = ${En} mm`], { resultat: true })],
      [`c) Bis zum Rippenende bleiben ${eq(`${Lr} − ${En} = ${Lr - En} mm`)}. Die Naht hat also Platz.`, mitZeilen(v, [`${Lr} − ${En} = ${Lr - En} mm`], { resultat: true })],
      [`d) Geschweisst sind nur die orangen Stücke: ${eq(`${p.n} · ${p.l} mm = ${p.n * p.l} mm`)}`, mitZeilen(v, [`${p.n} · ${p.l} = ${p.n * p.l} mm`], { resultat: true })],
      ['e) und f) Kurze Nähte bringen wenig Wärme ins dünne Blech. Es verzieht sich weniger. Der Spalt (0,5) ergibt sich aus den Teilen und ist ein Hilfsmass.', hebe(b, '(0,5)')],
    ]);
  },
  mzs14: (p) => {
    const { x, yu, y0, r } = flanschOrte(p.D);
    return E([
      ['Frage bei jeder Naht: Komme ich mit dem Brenner noch heran? Und: Was passiert durch die Wärme?', () => flansch({ D: p.D, rippen: true, nummern: true })],
      ['Zuerst Rohr und Flansch ausrichten und heften. Die kurzen Heftpunkte halten die Lage.', () => flansch({ D: p.D, naehte: false })],
      ['Dann die Rohrnähte innen und aussen. Sie laufen ringsum. Ohne Rippen ist alles frei zugänglich.', dazu(() => flansch({ D: p.D }), (s) => { for (const q of [-1, 1]) { kreis(x(q * (r + 3)), yu - 6, 20)(s); kreis(x(q * (r - 2)), y0 - 5, 13)(s); } })],
      ['Jetzt kommen die Rippen. Ihre Schräge lässt Platz für die fertige Rohrnaht. Schweisse abwechselnd gegenüber, dann zieht es das Teil weniger schief.', () => flansch({ D: p.D, rippen: true })],
      ['Am Schluss die Dichtflächen bearbeiten. Erst jetzt verzieht sich nichts mehr durch die Schweisswärme.', dazu(() => flansch({ D: p.D, rippen: true }), (s) => { strich(x(-r - 60), 148, x(-r), 148)(s); strich(x(r), 148, x(r + 60), 148)(s); })],
      [`Die Reihenfolge heisst: ${REIHENFOLGE}.`, () => flansch({ D: p.D, rippen: true, nummern: true })],
    ]);
  },
};
