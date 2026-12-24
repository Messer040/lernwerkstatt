// Bild-Erklärung Karte «Löten»: fg30–fg35, fg46–fg49.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { spalt } from './rechnen';
import { GOLD, R1, bild, box, loetWaerme, loetvorgang, richtig, ring, rohrMuffe, schmelz, spaltSkala, t, tab, tempSkala, tm, zellen, type Waerme } from './erklaerung-bilder';

const LOTE: [number, string][] = [[183, 'S-Sn63Pb37'], [238, 'S-Pb60Sn40'], [325, 'S-Pb98Sn2'], [730, 'B-Ag44CuZn-675/735'], [900, 'B-Cu60Zn(Si)-875/895'], [1030, 'B-Ni92SiB-980/1040']];
/** Löttemperaturbereich (zwischen Arbeitstemperatur und Maximum) und Wirkbereich des Flussmittels. */
const bereiche = (gelb?: 'f' | 'l' | 'a'): Bild => bild(230, 'Wirkbereich des Flussmittels und Löttemperaturbereich', (s) => {
  box(s, 120, 40, 440, 44, gelb === 'f' ? '#ffe98a' : '#cfe9d6'); tm(s, 340, 69, 'Flussmittel wirkt');
  box(s, 230, 104, 190, 44, gelb === 'l' ? '#ffe98a' : '#fbdcc4'); tm(s, 325, 133, 'Löttemperatur');
  s.append(el('line', { x1: 230, y1: 100, x2: 230, y2: 176, stroke: gelb === 'a' ? GOLD : C.INK, 'stroke-width': gelb === 'a' ? 7 : 2 })); s.append(el('line', { x1: 420, y1: 100, x2: 420, y2: 176, stroke: C.INK, 'stroke-width': 2 }));
  t(s, 222, 196, 'Arbeitstemperatur', { 'text-anchor': 'middle' }); tm(s, 460, 196, 'höchste Temperatur'); t(s, 14, 30, 'kälter', { fill: C.L }); t(s, 580, 30, 'heisser', { fill: C.V, 'text-anchor': 'start', x: 566 });
});
/** Lot auf oxidierter und auf sauberer Fläche. */
const oxid = (sauber: boolean): Bild => bild(170, sauber ? 'Lot benetzt die saubere Fläche' : 'Lot perlt auf der Oxidschicht ab', (s) => {
  box(s, 80, 100, 480, 40); if (!sauber) s.append(el('rect', { x: 80, y: 90, width: 480, height: 10, fill: '#6b4a2a' }));
  s.append(el('path', { d: sauber ? 'M200,100 Q320,56 440,100 Z' : 'M436,90 A36 32 0 1 1 484,90 Z', fill: '#d84a3a', stroke: C.INK, 'stroke-width': 1.6 }));
  t(s, 80, 34, sauber ? 'sauber: Lot breitet sich aus' : 'Oxid (braun): Lot perlt ab');
});
const paarSpalt = (gelb: 'eng' | 'breit'): Bild => ring(() => B.kapillar({ namen: true }), gelb === 'eng' ? 183 : 455, 175, 44, 118);
const WAERME: { w: Waerme; hin: string; nah: Waerme; nein: string }[] = [
  { w: 'flamme', hin: 'Auf der Baustelle braucht es ein Werkzeug zum Tragen. Ein dickes Kupferrohr leitet viel Wärme weg. Eine Flamme bringt genug davon.', nah: 'kolben', nein: 'Der Lötkolben ist auch tragbar. Er ist aber zu schwach für ein ganzes Rohr.' },
  { w: 'kolben', hin: 'Eine Leiterplatte ist klein und empfindlich. Von Hand braucht es eine feine, heisse Spitze.', nah: 'flamme', nein: 'Eine Flamme würde die Bauteile daneben verbrennen. Darum nimmt man sie hier nicht.' },
  { w: 'welle', hin: 'Das Stichwort steht im Text: Die Platten fahren über eine Welle aus flüssigem Lot. Alle Stellen werden auf einmal gelötet.', nah: 'kolben', nein: 'Der Kolben macht eine Stelle nach der anderen, von Hand. Für eine Serie ist das zu langsam.' },
  { w: 'spule', hin: 'Das Stichwort ist die Spule mit Wechselstrom. Sie erzeugt Wirbelströme im Metall. Das Teil wird von innen heiss.', nah: 'ofen', nein: 'Ein Ofen erwärmt das ganze Teil. Die Spule erwärmt nur die Stelle, an der sie sitzt.' },
  { w: 'ofen', hin: 'Viele Teile sollen gleichzeitig und unter Schutzgas heiss werden. Das geht nur in einem geschlossenen Raum.', nah: 'spule', nein: 'Die Spule erwärmt ein Teil nach dem anderen. Sie sitzt auch offen, ohne Schutzgas rundum.' },
];
const V46 = [
  ['Am Anfang liegt das Lot nur oben auf dem Metall. Es muss zuerst haften. Dazu darf kein Oxid dazwischen sein.', 'Die Kapillarwirkung kommt erst danach. Lot, das nicht haftet, wird auch nicht in den Spalt gezogen.'],
  ['Das Lot haftet jetzt schon. Als Nächstes muss es zwischen die Teile kommen. Der enge Spalt zieht es von selbst hinein.', 'Die Diffusion kommt erst danach. Zuerst muss das Lot überall im Spalt sein.'],
  ['Das Lot füllt den Spalt jetzt schon. Zum Schluss verbindet es sich mit dem Metall. Atome wandern über die Grenze.', 'Das Benetzen war der erste Vorgang. Ohne Benetzen wäre das Lot gar nicht in den Spalt gekommen.'],
];

export const LOETEN: SchrittMap = {
  fg30: (p) => {
    const [T, k] = LOTE[p.i], i = T < 450 ? 0 : T <= 900 ? 1 : 2;
    return E([
      ['Das Lötverfahren hängt nur von der Arbeitstemperatur ab. Merk dir zwei Grenzen: 450 °C und 900 °C.', tempSkala()],
      [`Trag ${T} °C auf der Skala ein. ${i === 0 ? 'Der Wert liegt links von 450 °C.' : i === 1 ? `Der Wert liegt über 450 °C${T === 900 ? ' und genau auf 900 °C, also noch nicht darüber' : ' und unter 900 °C'}.` : 'Der Wert liegt rechts von 900 °C.'}`, tempSkala(T)],
      [`a) Das ist <b>${richtig('fg30', p)}</b>.`, tempSkala(T, i)],
      [`b) Es gibt nur zwei Buchstaben: ${i === 0 ? 'S für soldering (weich) und B für brazing (hart). Unter 450 °C gilt S' : 'S für soldering (weich) und B für brazing (hart). Über 450 °C gilt B'}. Also <b>${richtig('fg30', p, 1)}</b>.`, zellen([[k[0], i ? 'hart' : 'weich'], [k.slice(2).split('-')[0], 'Bestandteile'], ...(k.split('-')[2] ? [[k.split('-')[2], 'Schmelzen °C'] as [string, string]] : [])].map((x) => x as [string, string]), [0])],
      [i === 2 ? 'Einen eigenen Buchstaben für Hochtemperatur gibt es nicht. Auch diese Lote beginnen mit B. Das L ist die alte Schreibweise.' : 'Das L stand früher für jedes Lot. Heute sieht man es nur noch auf alten Packungen.', tempSkala(T, i)],
    ]);
  },
  fg31: (p) => {
    const D = p.d + p.dd, s = spalt(D, p.d), w = s < 0.05 ? 0 : s <= 0.2 ? 1 : 2, b = (x: string, g = false) => rohrMuffe(`⌀${p.d}`, `⌀${fmt(D, 2)}`, x, g);
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}; ${l(`D = ${fmt(D, 2)} mm`)}; Richtwert 0,05 … 0,2 mm`, 'Lötspalt s in mm und Beurteilung'), b('s = ?')],
      ['Das Rohr steckt in der Mitte der Muffe. Oben ist ein Spalt und unten ist ein Spalt. Beide zusammen sind der Unterschied der Durchmesser.', b('s = ?', true)],
      [`Unterschied: ${eq(`D − d = ${fmt(D, 2)} mm − ${p.d} mm = ${fmt(p.dd, 2)} mm`)}`, mitZeilen(b('s = ?'), [`D − d = ${fmt(p.dd, 2)} mm`])],
      [`a) Auf zwei Seiten verteilt: ${eq(`s = ${fmt(p.dd, 2)} mm : 2 = ${fmt(s, 3)} mm`)}`, mitZeilen(b(`s = ${fmt(s, 3)}`, true), [`s = ${fmt(s, 3)} mm`], R1)],
      [`b) Trag den Wert auf der Skala ein. Das ist <b>${richtig('fg31', p, 1)}</b>.`, spaltSkala(s, `s = ${fmt(s, 3)} mm`)],
      [['Bei so wenig Platz kommt kein Flussmittel hinein. Das Oxid bleibt, und das Lot fliesst schlecht.', 'In diesem engen Spalt zieht die Kapillarwirkung das Lot von selbst hinein. Auch das Flussmittel hat Platz.', 'Im breiten Spalt ist die Kapillarwirkung zu schwach. Das Lot füllt die Fuge nicht sicher.'][w], w === 0 ? spaltSkala(s, `s = ${fmt(s, 3)} mm`) : paarSpalt(w === 1 ? 'eng' : 'breit')],
      [`Kontrolle: ${p.d} mm + 2 · ${fmt(s, 3)} mm = ${fmt(D, 2)} mm. Das ist die Bohrung. Wer ${fmt(p.dd, 2)} mm als Spalt nimmt, hat das Halbieren vergessen.`, b(`s = ${fmt(s, 3)}`)],
    ]);
  },
  fg32: (p) => {
    const A = p.b * p.l, ta = p.F / A, k = `F = ${fmt(p.F)} N`, b: Bild = () => B.ueberlapp({ art: 'loeten', F: k, F2: 'F′', l: `${p.l}`, b: `${p.b}` });
    return E([
      [gegGes(`${f(k)}; ${l(`b = ${p.b} mm`)}; ${l(`l<sub>ü</sub> = ${p.l} mm`)}`, 'Scherspannung τ in N/mm²'), b],
      ['Die Kräfte ziehen längs zur roten Schicht. Sie wollen das obere Blech vom unteren wegschieben. Die Schicht wird also abgeschert.', hebe(b, k)],
      [`Unten siehst du die Lötfläche von oben. Sie ist ein Rechteck: ${eq(`A = ${p.b} mm · ${p.l} mm = ${fmt(A)} mm²`)}`, mitZeilen(hebe(b, `${p.l}`, `${p.b}`), [`A = b · Länge = ${fmt(A)} mm²`])],
      [`a) Spannung ist Kraft pro Fläche: ${eq(`τ = ${fmt(p.F)} N : ${fmt(A)} mm² = ${fmt(ta)} N/mm²`)}`, mitZeilen(b, [`τ = ${fmt(p.F)} N : ${fmt(A)} mm²`, `τ = ${fmt(ta)} N/mm²`], R1)],
      [`b) Links und rechts steht zwar je ein Pfeil. Der linke hält nur dagegen, sonst fliegt das Teil davon. Man rechnet also <b>${richtig('fg32', p, 1)}</b>.`, tausche(b, ['F′', 'Gegenkraft F′'])],
      [`Kontrolle: Jeder mm² trägt ${fmt(ta)} N. Bei ${fmt(A)} mm² sind das zusammen rund ${fmt(p.F)} N. Mit 2 · F käme fälschlich ${fmt(2 * ta)} N/mm² heraus.`, b],
    ]);
  },
  fg33: (p) => {
    const lu = p.F / (p.b * p.tz), mx = 5 * p.s, ok = lu <= mx, b = (x = 'l_ü = ?'): Bild => () => B.ueberlapp({ art: 'loeten', F: `${fmt(p.F)} N`, l: x, b: `${p.b}`, s: fmt(p.s) });
    const vgl: Bild = bild(150, 'Überlappung im Vergleich mit 5 · s', (s) => {
      const m = Math.max(lu, mx), W = (v: number) => (v / m) * 420;
      box(s, 180, 20, W(lu), 34, '#e58a7f'); box(s, 180, 80, W(mx), 34, '#cfe9d6'); t(s, 10, 44, 'nötig'); t(s, 10, 104, 'höchstens 5 · s');
      t(s, 188, 44, `${fmt(lu)} mm`); t(s, 188, 104, `${fmt(mx)} mm`);
    });
    return E([
      [gegGes(`${f(`F = ${fmt(p.F)} N`)}; ${l(`b = ${p.b} mm`)}; ${l(`s = ${fmt(p.s)} mm`)}; τ_zul = ${p.tz} N/mm²`, 'Überlappung l<sub>ü</sub> in mm und Beurteilung'), b()],
      ['Die Lötfläche muss gross genug sein. Die Breite ist fest. Du kannst nur noch die Überlappung wählen.', hebe(b(), 'l_ü = ?')],
      [`Zuerst die nötige Fläche. Jeder mm² darf ${p.tz} N tragen: ${eq(`A = ${fmt(p.F)} N : ${p.tz} N/mm² = ${fmt(p.F / p.tz, 1)} mm²`)}`, mitZeilen(b(), [`A = ${fmt(p.F)} : ${p.tz} = ${fmt(p.F / p.tz, 1)} mm²`])],
      [`a) Fläche = Breite mal Überlappung. Also durch die Breite teilen: ${eq(`l<sub>ü</sub> = ${fmt(p.F / p.tz, 1)} mm² : ${p.b} mm = ${fmt(lu)} mm`)}`, mitZeilen(b(`${fmt(lu)}`), [`Überlappung = ${fmt(lu)} mm`], R1)],
      [`b) Im langen Spalt füllt das Lot nicht mehr alles. Darum gilt höchstens 5 mal die Blechdicke: ${eq(`5 · ${fmt(p.s)} mm = ${fmt(mx)} mm`)}`, hebe(b(`${fmt(lu)}`), fmt(p.s))],
      [`Vergleiche: nötig ${fmt(lu)} mm, möglich ${fmt(mx)} mm. Antwort: <b>${richtig('fg33', p, 1)}</b>. ${ok ? 'Der Spalt füllt sich sicher.' : 'Besser breiter löten oder einen Falz machen.'}`, vgl],
      [`Kontrolle: ${p.b} mm · ${fmt(lu)} mm · ${p.tz} N/mm² gibt rund ${fmt(p.F)} N. Das ist die verlangte Kraft.`, b(`${fmt(lu)}`)],
    ]);
  },
  fg34: (p) => {
    const T = p.k.slice(2).match(/[A-Z][a-z]\d+/g) as string[], N: Record<string, string> = { Sn: 'Zinn', Pb: 'Blei', Sb: 'Antimon' };
    const Z = (g: number[] = [], alle = true): Bild => zellen([['S', 'weich'], ...T.map((x) => [x, N[x.slice(0, 2)]] as [string, string])], g, alle), i = (e: string) => 1 + T.findIndex((x) => x.startsWith(e)), summe = T.map((x) => Number(x.slice(2)));
    return E([
      [gegGes(`Aufschrift ${p.k}`, 'Anteil Zinn und Blei in %, Art des Lots'), Z([], false)],
      ['Trenn das Zeichen in Teile. Vorne steht die Lotart. Danach folgt immer ein Element mit seinem Anteil in Prozent.', Z()],
      [`a) Zinn heisst im Periodensystem Sn (stannum). Hinter Sn steht ${p.sn}. Also <b>${p.sn} %</b> Zinn.`, Z([i('Sn')])],
      [`b) Blei heisst Pb (plumbum). Hinter Pb steht ${p.pb}. Also <b>${p.pb} %</b> Blei.`, Z([i('Pb')])],
      ['c) Der erste Buchstabe ist S. Das heisst soldering, also <b>Weichlot</b>. Ein Hartlot würde mit B beginnen.', Z([0])],
      [`Kontrolle: Alle Anteile zusammen müssen 100 % geben: ${eq(`${summe.join(' + ')} = ${summe.reduce((x, y) => x + y, 0)}`)}. Stimmt.`, Z(T.map((_, j) => j + 1))],
    ]);
  },
  fg35: () => E([
    ['Stahl wird beim Erwärmen dunkel. Das ist Oxid. Überleg, was das Lot auf dieser Schicht macht.', oxid(false)],
    ['a) Auf Oxid perlt das Lot ab. Das Flussmittel <b>löst Oxide und schützt vor neuen</b>. Danach breitet sich das Lot aus.', oxid(true)],
    ['Den Spalt füllt nicht das Flussmittel, sondern das Lot. Das Lot drückt das Flussmittel vor sich her aus dem Spalt.', paarSpalt('eng')],
    ['b) Das Flussmittel muss fertig sein, bevor das Lot fliesst. Und es muss schützen, bis alles kalt wird. Sein Bereich ist <b>grösser als der Löttemperaturbereich</b>.', bereiche('f')],
    ['c) Die Arbeitstemperatur ist die untere Grenze, hier 710 °C. Sie ist die <b>kleinste Werkstücktemperatur zum Benetzen</b>. Darunter gibt es eine kalte Lötstelle.', bereiche('a')],
    ['Nicht verwechseln: Die höchste Löttemperatur ist die obere Grenze. Darüber verzundert das Werkstück. Geschmolzen wird das Werkstück nie.', bereiche('l')],
  ]),
  fg46: (p) => {
    const z = V46[p.schritt];
    return E([
      ['Stell dir einen Tropfen Lot vor. Was muss er zuerst tun, was danach und was zuletzt? Die Reihenfolge ist logisch.', () => B.kapillar({ namen: true })],
      ['Zuerst haften, dann in den Spalt fliessen, zuletzt mit dem Metall verbinden. Einen anderen Weg gibt es nicht.', loetvorgang()],
      [`${z[0]}`, loetvorgang(p.schritt)],
      [`a) Der gesuchte Vorgang ist: <b>${richtig('fg46', p)}</b>.`, loetvorgang(p.schritt)],
      [z[1], loetvorgang(p.schritt === 0 ? 1 : p.schritt === 1 ? 2 : 0)],
      ['b) Ein enger Spalt zieht das Lot überall hin. Eine grosse Überdeckung gibt viel Fläche zum Tragen. Fest wird es also mit: <b>enger Spalt, grosse Überdeckung</b>.', paarSpalt('eng')],
      ['Ein breiter Spalt schadet auch bei grosser Überdeckung. Er füllt sich nicht ganz. Dann trägt nur ein Teil der Fläche.', paarSpalt('breit')],
    ]);
  },
  fg47: () => E([
    ['Überleg, was die Spitze tun muss. Der Kolben ist heiss, die Lötstelle ist kalt. Die Wärme muss schnell hinüber.', loetWaerme('kolben')],
    ['a) Kupfer <b>leitet die Wärme sehr gut</b>. Hart ist Kupfer nicht, im Gegenteil: Es ist weich und nutzt sich ab.', loetWaerme('kolben', true)],
    ['b) Hartlöten beginnt über 450 °C. Der Kolben bringt nicht so viel Wärme. <b>Er erreicht die nötigen &gt; 450 °C nicht</b>.', tempSkala(undefined, 1)],
    ['Am Flussmittel liegt es nicht. Auch Hartlöten braucht Flussmittel oder Schutzgas. Man nimmt dafür eine Flamme, eine Spule oder einen Ofen.', loetWaerme('flamme', true)],
    ['c) Die Arbeitstemperatur ist erreicht, wenn das Lot wirklich arbeitet. Darum stimmt: <b>Bei der Arbeitstemperatur benetzt, fliesst und legiert das Lot</b>.', loetvorgang()],
    ['0,4 mm Spalt ist zu breit für die Kapillarwirkung. Gut sind 0,05 bis 0,2 mm. Und belastet wird eine Lötung auf Abscheren, nicht auf Zug.', spaltSkala(0.4, '0,4 mm')],
  ]),
  fg48: (p) => {
    const cu = `Cu${p.cu}`, rest = p.k.split('-')[1].slice(cu.length), T = `${p.sol}/${p.liq}`, br = p.liq - p.sol;
    const Z = (...g: number[]): Bild => zellen([['B', 'Lotart'], [cu, 'Kupfer %'], [rest.length > 9 ? 'Zn …' : rest, 'weitere'], [T, 'Schmelzen °C']], g);
    return E([
      [gegGes(`Aufschrift ${p.k}`, 'Kupfer in %, Solidus und Liquidus in °C, Schmelzbereich in K, Lotart'), Z()],
      ['Trenn das Zeichen an den Strichen. Vorne die Lotart, in der Mitte die Bestandteile, hinten die zwei Temperaturen.', Z(0, 1, 2, 3)],
      [`a) Cu ist Kupfer. Die Zahl direkt dahinter ist der Anteil: <b>${p.cu} %</b>.`, Z(1)],
      [`b) Die erste Temperatur ist der Solidus: <b>${p.sol} °C</b>. Darunter ist das Lot ganz fest.`, schmelz(`${p.sol} °C`, 'Liquidus', [0])],
      [`c) Die zweite Temperatur ist der Liquidus: <b>${p.liq} °C</b>. Darüber ist das Lot ganz flüssig.`, schmelz(`${p.sol} °C`, `${p.liq} °C`, [2])],
      [`d) Dazwischen ist das Lot teigig. ${eq(`${p.liq} °C − ${p.sol} °C = ${br} K`)}. Temperaturunterschiede gibt man in Kelvin an.`, mitZeilen(schmelz(`${p.sol} °C`, `${p.liq} °C`, [1], `${br} K`), [`${p.liq} − ${p.sol} = ${br} K`], R1)],
      [`e) B heisst brazing, also <b>Hartlot</b>. Kontrolle: Der Solidus ${p.sol} °C liegt über 450 °C. Ein Weichlot (S) wäre längst flüssig.`, tempSkala(p.sol, 1)],
    ]);
  },
  fg49: (p) => {
    const z = WAERME[p.i];
    return E([
      ['Der Name sagt immer, woher die Wärme kommt. Such im Text das Werkzeug oder den Ort. Überleg auch: Ein Stück oder viele?', () => B.ueberlapp({ art: 'loeten' })],
      [z.hin, loetWaerme(z.w, true)],
      [`Das Verfahren heisst <b>${richtig('fg49', p)}</b>.`, tab([6, 240, 634], ['Verfahren', 'Wärme kommt von'], [['Flammlöten', 'Gasflamme'], ['Kolbenlöten', 'heisser Kupferspitze'], ['Wellenlöten', 'Welle aus flüssigem Lot'], ['Induktionslöten', 'Spule mit Wechselstrom'], ['Ofenlöten', 'Ofen, oft mit Schutzgas']], [p.i])],
      [z.nein, loetWaerme(z.nah, true)],
    ]);
  },
};
