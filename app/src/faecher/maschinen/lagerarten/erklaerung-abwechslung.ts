// Bild-Erklärung «Abwechslung» (la94–la97): Lagerung skizzieren, Einbaumasse, Lebensdauer, Stützbasis.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, geschw, gross, kraft } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import type { ChoiceAsk } from '../../../core/types';
import { fmt, parseZahl } from '../../../core/zahl';
import { tafel } from '../getriebearten/erklaerung-bilder';
import { balken } from '../uebersetzung/erklaerung-bilder';
import { ABWECHSLUNG, L10h, TB_C, TB_RILLE } from './abwechslung';
import * as N from './bilder-abgleich';
import * as A from './bilder-abwechslung';
import * as B from './bilder';
import { amLager, feld, type Stelle } from './erklaerung-bilder';

const res = { resultat: true };
const ge = (x: number, d?: number) => (Math.abs(x - parseZahl(fmt(x, d))) < 1e-9 ? '=' : '≈');
const gr = (b: Bild): Bild => () => gross(b(), 20);
/** Richtige Antwort der k-ten Frage im Wortlaut. */
const R = (id: string, p: unknown, k: number) => { const a = ABWECHSLUNG.find((t) => t.id === id)!.asks(p)[k] as ChoiceAsk; return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`; };
const TB_DB: Record<number, [number, number][]> = { 30: [[55, 13], [62, 16], [72, 19]], 40: [[68, 15], [80, 18], [90, 23]], 50: [[80, 16], [90, 20], [110, 27]], 60: [[95, 18], [110, 22], [130, 31]] };

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  la94: (p: { links: boolean; innen: 'mutter' | 'ring'; aussen: 'deckel' | 'ring'; nachLinks: boolean }) => {
    const [Fe, Lo] = p.links ? ['A', 'B'] : ['B', 'A'], iF = p.links ? 0 : 1, iL = 1 - iF, aussen = p.links === p.nachLinks, seite = p.links ? 'rechts' : 'links';
    const mutter = p.innen === 'mutter' ? 'Nutmutter' : 'Sicherungsring', deckel = p.aussen === 'deckel' ? 'Lagerdeckel' : 'Sicherungsring in der Bohrung';
    const S: Bild = () => N.lagerung({ fest: p.links ? 'links' : 'rechts', innen: p.innen, aussen: p.aussen, marken: 'AB' });
    const weg: Stelle[] = aussen ? ['bund', 'koerper', 'deckel'] : ['mutter', 'koerper', 'schulter'];
    const F: Bild = dazu(S, (s) => { const [a, b] = p.nachLinks ? [370, 270] : [270, 370]; kraft(s, a, 370, b, 370, 'F', 320, 358, { 'font-size': 24, 'text-anchor': 'middle' }); });
    const z = (n: string, i: string, a: string) => [n, i, a];
    return E([
      [gegGes('zwei gleiche Rillenkugellager, A links und B rechts, dazu im Text, was jeden Ring hält', `a) Festlager, b) Anzahl Haltestellen, c) Weg der Kraft nach ${p.nachLinks ? 'links' : 'rechts'} ins Gehäuse, d) was sich bei Wärme bewegt`), tafel([['Ring', 'innere Seite', 'äussere Seite'], z(`${Fe}, Innenring`, 'Wellenbund', mutter), z(`${Fe}, Aussenring`, 'Gehäuseschulter', p.aussen === 'deckel' ? 'Lagerdeckel' : 'Sicherungsring'), z(`${Lo}, Innenring`, 'Wellenbund', 'Sicherungsring'), z(`${Lo}, Aussenring`, 'Luft', 'Luft')], [200, 200, 200])],
      ['Formel ohne Zahlen: Haltestellen = Summe aller Ringseiten, an denen etwas anliegt. Geh Ring für Ring durch und schau links und rechts.', tafel([['Ring', 'innere Seite', 'äussere Seite'], z(`${Fe}, Innenring`, '?', '?'), z(`${Fe}, Aussenring`, '?', '?'), z(`${Lo}, Innenring`, '?', '?'), z(`${Lo}, Aussenring`, '?', '?')], [200, 200, 200])],
      ['So wird die Skizze: zuerst Mittellinie und Welle mit Bund, dann zwei Lager. Zeichne danach Satz für Satz ein, was einen Ring berührt. Wo nichts steht, bleibt Luft.', S],
      [`a) Ein Festlager hält die Welle in beide Richtungen. Dafür müssen beide Ringe auf beiden Seiten gehalten sein. Das trifft nur bei ${Fe} zu: ${R('la94', p, 0)}. Bei ${Lo} hat der Aussenring Luft.`, amLager(S, iF, 'schulter', 'deckel', 'bund', 'mutter')],
      [`b) Am Lager ${Fe}: Innenring 2 und Aussenring 2, zusammen 4. Am Lager ${Lo}: nur der Innenring, also 2. ${eq('4 + 2 = <b>6</b>')} Haltestellen.`, mitZeilen(amLager(amLager(S, iF, 'schulter', 'deckel', 'bund', 'mutter'), iL, 'bund', 'mutter'), ['4 + 2 = 6 Haltestellen'], res)],
      [`c) Die Welle drückt nach ${p.nachLinks ? 'links' : 'rechts'}. ${aussen ? 'Der Wellenbund schiebt' : `${mutter === 'Nutmutter' ? 'Die Nutmutter' : 'Der Sicherungsring'} nimmt`} den Innenring mit. Von dort geht es über die Kugeln in den Aussenring.`, amLager(F, iF, weg[0], weg[1])],
      [`Der Aussenring stützt sich dort ab, wohin die Kraft zeigt. Das ist ${aussen ? `aussen beim ${deckel}` : 'innen an der Gehäuseschulter'}: ${R('la94', p, 2)}. Lager ${Lo} trägt nichts davon, sein Aussenring gleitet.`, amLager(F, iF, weg[1], weg[2])],
      [`d) Bei ${Fe} ist die Welle festgehalten. Sie kann also nur nach ${seite} wachsen. Dabei nimmt sie Lager ${Lo} mit. Es bewegt sich: ${R('la94', p, 3)}.`, dazu(amLager(S, iL, 'aussen'), (s) => { const x = iL ? 460 : 180, q = iL ? 1 : -1; geschw(s, x - q * 45, 62, x + q * 45, 62); })],
      [`Kontrolle: Drück die Welle in Gedanken in beide Richtungen. Nach links und nach rechts muss jedes Mal das Lager ${Fe} halten. Bei ${Lo} darf nie etwas halten, sonst klemmt die warme Welle.`, () => N.lagerung({ fest: p.links ? 'links' : 'rechts', innen: p.innen, aussen: p.aussen, marken: 'namen', loesung: true })],
    ], { falle: 'Das Loslager ganz ohne Halt zeichnen. Sein Innenring muss trotzdem auf der Welle gesichert sein.' });
  },

  la95: (p: { i: number }) => {
    const [kz, d, D, b, h] = TB_RILLE[p.i], bu = +(d + 2 * h).toFixed(1), sc = +(D - 2 * h).toFixed(1), H = fmt(h, 1);
    const M = (o: { D?: string; B?: string; bund?: string; schulter?: string } = {}): Bild => () => A.lagerMasse({ d: `d = ${d}`, D: `D = ${D}`, B: `B = ${b}`, bund: 'Bund ⌀?', schulter: 'Schulter ⌀?', ...o });
    const bund = (x: Bild) => feld(feld(x, 326, 121, 128, 26), 326, 263, 128, 26), schulter = (x: Bild) => feld(feld(x, 326, 73, 78, 26), 326, 311, 78, 26);
    return E([
      [gegGes(`Rillenkugellager ${kz}, Innenring am Wellenbund, Aussenring an der Gehäuseschulter`, 'a) D, b) B, c) h min, d) kleinster Bund ⌀, e) grösste Schulterbohrung ⌀'), M({ D: 'D = ?', B: 'B = ?' })],
      [`Zuerst die Zeile finden: Die letzten zwei Ziffern mal 5 geben die Bohrung. ${eq(`${kz.slice(2)} · 5 = ${l(`d = ${d} mm`)}`)}. Die ersten zwei Ziffern sagen die Lagerreihe: ${kz.slice(0, 2)}.`, M({ D: 'D = ?', B: 'B = ?' })],
      [`a) bis c) Tabellenbuch, «Rillenkugellager (Auswahl)», Zeile d = ${d} mm, Reihe ${kz.slice(0, 2)}: ${l(`D = ${D} mm`)}, ${l(`B = ${b} mm`)}, ${l(`h min = ${H} mm`)}.`, tafel([['Lager', 'd', 'D', 'B', 'h min'], [kz, String(d), String(D), String(b), H]], [120, 110, 110, 110, 130], [1])],
      ['Warum braucht es h? Bund und Schulter halten den Ring in Längsrichtung. Stehen sie zu wenig vor, liegt der Ring nur am Rand an. Die Kraft hat dann zu wenig Fläche.', schulter(bund(M()))],
      [`d) Der Bund steht rundherum um h vor. Ein Durchmesser geht durch die ganze Welle, darum zählt h oben und unten: ${eq(`${d} mm + 2 · ${H} mm = ${l(`${fmt(bu, 1)} mm`)}`)}.`, mitZeilen(bund(M({ bund: `Bund ⌀${fmt(bu, 1)}` })), [`⌀Bund = ${d} + 2 · ${H} = ${fmt(bu, 1)} mm`], res)],
      [`e) Die Gehäuseschulter ragt von aussen nach innen. Ihre Bohrung ist darum kleiner als D: ${eq(`${D} mm − 2 · ${H} mm = ${l(`${fmt(sc, 1)} mm`)}`)}.`, mitZeilen(schulter(M({ bund: `Bund ⌀${fmt(bu, 1)}`, schulter: `Schulter ⌀${fmt(sc, 1)}` })), [`⌀Schulter = ${D} − 2 · ${H} = ${fmt(sc, 1)} mm`], res)],
      [`Kontrolle: Der Bund liegt über ${d} mm, die Schulterbohrung unter ${D} mm. Dazwischen bleiben ${eq(`(${fmt(sc, 1)} − ${fmt(bu, 1)}) mm : 2 = ${fmt((sc - bu) / 2, 1)} mm`)} Luft. So berührt der Bund den Aussenring nicht und die Schulter den Innenring nicht.`, M({ bund: `Bund ⌀${fmt(bu, 1)}`, schulter: `Schulter ⌀${fmt(sc, 1)}` })],
    ], { falle: 'h nur einmal rechnen. Mindestens heisst beim Bund grösser, höchstens heisst bei der Bohrung kleiner.' });
  },

  la96: (p: { d: number; P: number; n: number; soll: number }) => {
    const c = TB_C[p.d], L = c.map((x) => L10h(x, p.P, p.n)), nm = [0, 2, 3].map((q) => `6${q}${String(p.d / 5).padStart(2, '0')}`), w = L.findIndex((x) => x >= p.soll), P = fmt(p.P, 1);
    const q3 = (i: number) => { const q = (c[i] / p.P) ** 3; return fmt(q, q < 10 ? 3 : q < 100 ? 2 : 1); };
    const tab = (g: number[] = []): Bild => tafel([['Lager', 'D in mm', 'B in mm', 'C in kN'], ...nm.map((t, i) => [t, String(TB_DB[p.d][i][0]), String(TB_DB[p.d][i][1]), fmt(c[i], 1)])], [140, 140, 140, 140], g);
    const rech = (i: number) => mitZeilen(tab([i + 1]), [`(${fmt(c[i], 1)} : ${P})³ ${ge((c[i] / p.P) ** 3, 3)} ${q3(i)}`, `L_10h = ${q3(i)} · 10⁶ : ${fmt(60 * p.n)}`, `L_10h ≈ ${fmt(L[i], 0)} h`], res);
    return E([
      [gegGes(`drei Lager für ⌀${p.d} mm, ${f(`P = ${P} kN`)}, ${eq(`n = ${p.n} 1/min`)}, verlangt ${fmt(p.soll, 0)} h`, `a) und b) Lebensdauer von ${nm[0]} und ${nm[1]}, c) kleinstes Lager, das reicht, d) Lebensdauer bei doppelter Kraft`), tab()],
      [`Was sagt C? Bei dieser Kraft hält ein Lager 1 Million Umdrehungen. Ist die Kraft P kleiner als C, hält es viel länger. Das Verhältnis C : P zählt hoch 3. D und B brauchst du nicht in der Formel.`, balken('Kraft in kN', [['Kraft am Lager P', p.P, `${P} kN`, C.F], ...nm.map((t, i): [string, number, string, string] => [`C von ${t}`, c[i], `${fmt(c[i], 1)} kN`, C.GRAU])], 0)],
      [`Warum 60 · n? n gilt pro Minute, gefragt sind Stunden: ${eq(`60 · ${p.n} = ${fmt(60 * p.n)}`)} Umdrehungen pro Stunde. Durch diese Zahl teilst du die Umdrehungen.`, tafel([['Zeit', 'Umdrehungen'], ['1 Minute', fmt(p.n)], ['1 Stunde', fmt(60 * p.n)]], [260, 260], [2])],
      [`a) ${nm[0]}: Zuerst ${eq(`${fmt(c[0], 1)} : ${P}`)}, dann hoch 3, dann mal 1 000 000, dann durch ${fmt(60 * p.n)}. ${eq(`L_10h ≈ <b>${fmt(L[0], 0)} h</b>`)}.`, rech(0)],
      [`b) ${nm[1]}: Gleicher Weg mit C = ${fmt(c[1], 1)} kN. ${eq(`L_10h ≈ <b>${fmt(L[1], 0)} h</b>`)}.`, rech(1)],
      [`c) Verlangt sind ${fmt(p.soll, 0)} h. ${w === 1 ? `${nm[0]} hält zu wenig lang, ${nm[1]} reicht. ${nm[2]} wäre nur grösser und teurer.` : `${nm[0]} und ${nm[1]} halten zu wenig lang. Rechne darum auch ${nm[2]}: ${eq(`L_10h ≈ ${fmt(L[2], 0)} h`)}, das reicht.`} Also ${R('la96', p, 2)}.`, () => A.lebensdauerSaeulen(nm, L, p.soll)],
      [`d) P steht unter dem Bruchstrich. Doppelte Kraft halbiert C : P. Hoch 3 heisst: ${eq('½ · ½ · ½ = ⅛')}. Es bleibt ${R('la96', p, 3)}, nicht die Hälfte.`, balken('Lebensdauer', [['Kraft P', 8, '100 %', C.M], ['Kraft 2 · P', 1, '12,5 %', C.F]], 1)],
      [`Kontrolle über das Verhältnis: ${eq(`(${fmt(c[1], 1)} : ${fmt(c[0], 1)})³ ≈ ${fmt((c[1] / c[0]) ** 3, 2)}`)}. So viel länger muss ${nm[1]} halten: ${eq(`${fmt(L[1], 0)} h : ${fmt(L[0], 0)} h ≈ ${fmt(L[1] / L[0], 2)}`)}. Stimmt.`, tafel([['Lager', 'C in kN', 'L_10h in h'], [nm[0], fmt(c[0], 1), fmt(L[0], 0)], [nm[1], fmt(c[1], 1), fmt(L[1], 0)]], [160, 180, 200])],
    ]);
  },

  la97: (p: { L: number; a: number; O: boolean }) => {
    const h = (O: boolean) => (O ? p.L + 2 * p.a : p.L - 2 * p.a), art = p.O ? 'O' : 'X', um = p.O ? 'X' : 'O', q = (O: boolean) => (O ? '+' : '−');
    const S = (O: boolean, H = 'H = ?', zahl = true): Bild => () => A.stuetzbasis(O ? 'O' : 'X', { L: zahl ? `L = ${p.L}` : 'L', a: zahl ? `a = ${p.a}` : 'a', H });
    return E([
      [gegGes(`Lagerabstand ${l(`L = ${p.L} mm`)}, Versatz ${l(`a = ${p.a} mm`)}, dicke Enden der Rollen nach ${p.O ? 'aussen' : 'innen'}`, 'a) Anordnung, b) Stützbasis H, c) H mit umgedrehten Lagern, d) besser für die Radnabe'), tafel([['Grösse', 'Wert'], ['Lagermitte bis Lagermitte', `L = ${p.L} mm`], ['Treffpunkt neben der Lagermitte', `a = ${p.a} mm`], ['dickes Ende der Rollen', p.O ? 'nach aussen' : 'nach innen']], [380, 220])],
      [`Zeichne die Mittellinie und oben zwei schräge Rollen. Das dicke Ende liegt weiter weg von der Achse als das dünne. Hier zeigt es bei beiden Lagern nach ${p.O ? 'aussen' : 'innen'}.`, gr(() => B.anordnung(art, { nurLager: true }))],
      [`a) Zeichne jetzt die Drucklinien: senkrecht zur Rolle bis zur Achse. Sie treffen die Achse ${p.O ? 'ausserhalb der Lager, wie ein O' : 'zwischen den Lagern, sie bilden ein X'}. Das ist die ${R('la97', p, 0)}.`, gr(() => B.anordnung(art, { nurLager: true, drucklinien: true }))],
      [`Die Stützbasis H geht von Treffpunkt zu Treffpunkt. ${p.O ? 'Beide liegen um a weiter aussen als die Lagermitte. Also kommt a zweimal dazu.' : 'Beide liegen um a weiter innen als die Lagermitte. Also fällt a zweimal weg.'}`, S(p.O, 'H', false)],
      [`b) ${eq(`H = ${p.L} mm ${q(p.O)} 2 · ${p.a} mm = ${l(`${h(p.O)} mm`)}`)}.`, mitZeilen(S(p.O, `H = ${h(p.O)}`), [`H = ${p.L} ${q(p.O)} 2 · ${p.a} = ${h(p.O)} mm`], res)],
      [`c) Umgedreht zeigen die dicken Enden nach ${p.O ? 'innen' : 'aussen'}. Jetzt ist es eine ${um}-Anordnung, und a wirkt umgekehrt: ${eq(`H = ${p.L} mm ${q(!p.O)} 2 · ${p.a} mm = ${l(`${h(!p.O)} mm`)}`)}.`, mitZeilen(S(!p.O, `H = ${h(!p.O)}`), [`H = ${p.L} ${q(!p.O)} 2 · ${p.a} = ${h(!p.O)} mm`], res)],
      [`d) Die Kurvenkraft will die Nabe kippen. Wer die Füsse weit auseinander stellt, steht sicherer. Darum zählt das grössere H: ${R('la97', p, 3)}. Bei X stehen die «Füsse» enger.`, balken('Stützbasis H in mm', [['O-Anordnung', h(true), `${h(true)} mm`, C.L], ['X-Anordnung', h(false), `${h(false)} mm`, C.L]], 0)],
      [`Kontrolle: Der Lagerabstand liegt genau in der Mitte der zwei Werte. ${eq(`(${h(true)} mm + ${h(false)} mm) : 2 = ${p.L} mm`)}. Das ist wieder L.`, balken('Länge in mm', [['H bei O', h(true), `${h(true)}`, C.L], ['Lagerabstand L', p.L, `${p.L}`, C.GRAU], ['H bei X', h(false), `${h(false)}`, C.L]])],
    ], { falle: 'a nur einmal rechnen. Jedes der zwei Lager verschiebt seinen Treffpunkt.' });
  },
};
