// Bild-Erklärung Materialbedingung Ⓜ (mx1–mx5): Rechnen und Prüfen, Schritt für Schritt.
import type { SchrittMap } from '../../../core/erklaerung';
import { indikator } from '../../../core/draw/gps';
import { C } from '../../../core/draw/svg';
import { z } from '../../../core/gps';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { bild, bolzen, dorn, feld, loch, lochVersatz, loseSchraube, merk, tafel, teilung } from './erklaerung-bilder';

/** Bild der Aufgabe. */
export const vonAufgabe = (id: string, p: unknown): Bild => () => AUFGABEN.find((t) => t.id === id)!.draw!(p as never) as SVGSVGElement;
/** Richtige Antwort der Teilfrage i, fett in «…», ohne Schlusspunkt. */
export const R = (id: string, p: unknown, i: number) => {
  const a = AUFGABEN.find((t) => t.id === id)!.asks(p as never)[i] as { opts: string[]; a: number };
  return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`;
};
export const f2 = (n: number) => (n / 100).toFixed(2).replace('.', ',');
export const k2 = (n: number) => String(n / 100).replace('.', ',');
/** Resultat blau, mit mm. */
export const mm = (t: string) => l(`${t} mm`);

interface P1 { d: number; T: number; t: number; k: number }
interface P2 { d: number; S0: number; tB: number; tW: number }
interface P3 { m: number; D: number; s: number }
interface P4 { D: number; T: number; t: number; p: number }
type Art = 'A' | 'B' | 'C' | 'D';
interface P5 { D: number; T: number; t: number; teile: { art: Art; k: number; f: number }[]; falsch: Art; nr: number }

export const PFLICHT: SchrittMap = {
  mx1: (p: P1) => {
    const b = vonAufgabe('mx1', p), M = p.d * 100, V = M + p.t, ist = M - p.k, L = M - p.T;
    const dia = (pt: B.DiagPunkt[]): Bild => () => B.toleranzDiagramm({ innen: false, mms: p.d, lms: L / 100, t: p.t / 100, stellen: 2, achse: 'Istmass des Bolzens in mm', punkte: pt });
    return E([
      [gegGes(`Bolzen ${l(`⌀${p.d} 0/−${k2(p.T)}`)}, Rechtwinkligkeit ${v(`⌀${k2(p.t)} Ⓜ`)} zu A`, 'MMS, MMVS, erlaubte Abweichung, Urteil'), b],
      [`a) Maximum-Material heisst: am meisten Stahl. Am meisten Stahl hat der <b>dickste</b> Bolzen. Das obere Abmass ist 0, also MMS = ${mm(f2(M))}.`, merk(hebe(b, `⌀${p.d} 0/−${k2(p.T)}`), `MMS = Höchstmass = ${f2(M)} mm`)],
      [`b) Ein schiefer Bolzen braucht mehr Platz als ein gerader. Zum dicksten Bolzen kommt die Schieflage dazu: ${eq(`${f2(M)} + ${f2(p.t)} = ${mm(f2(V))}`)}.`, merk(bolzen({ r: 52, grenze: 'MMVS', dick: `MMS ⌀${f2(M)}`, f: `t = ${f2(p.t)}` }), `MMVS = ${f2(M)} + ${f2(p.t)} = ${f2(V)} mm`)],
      [`c) Die Grenze ⌀${f2(V)} bleibt fest stehen. Dieser Bolzen ist dünner, darum darf er schiefer stehen: ${eq(`${f2(V)} − ${f2(ist)} = ${mm(f2(V - ist))}`)}.`, merk(bolzen({ r: 42, grenze: `MMVS ⌀${f2(V)}`, dick: `Istmass ⌀${f2(ist)}`, f: `erlaubt ${f2(V - ist)}` }), `t_zul = ${f2(V)} − ${f2(ist)} = ${f2(V - ist)} mm`)],
      [`Im Diagramm: ${v(`${f2(p.t)} mm`)} stehen im Rahmen, ${v(`${f2(p.k)} mm`)} schenkt dir der dünnere Bolzen. Zusammen ${f2(p.t)} + ${f2(p.k)} = ${f2(p.t + p.k)} mm. Das stimmt mit c) überein.`, dia([{ d: ist / 100, f: (p.t + p.k) / 100, lab: 'c)', ok: true }])],
      [`d) Am meisten geschenkt bekommt der dünnste erlaubte Bolzen: ${f2(M)} − ${f2(p.T)} = ${f2(L)} mm. ${eq(`${f2(V)} − ${f2(L)} = ${mm(f2(p.t + p.T))}`)}.`, merk(dia([{ d: L / 100, f: (p.t + p.T) / 100, lab: 'd)', ok: true }]), `t_max = ${f2(V)} − ${f2(L)} = ${f2(p.t + p.T)} mm`)],
      [`e) Der letzte Bolzen misst ${f2(L - 3)} mm. Das ist kleiner als ${f2(L)} mm. Er ist zwar gerade, aber: ${R('mx1', p, 4)}.`, mitZeilen(bolzen({ r: 34, gerade: true, dick: `⌀${f2(L - 3)}: zu dünn` }), [`${f2(L - 3)} < ${f2(L)}: Ausschuss`])],
      ['«Gut, denn Ⓜ erlaubt dünnere Bolzen» ist die Falle. Ⓜ lockert nur die Rechtwinkligkeit. Die Masstoleranz bleibt, wie sie ist.', hebe(b, `⌀${p.d} 0/−${k2(p.T)}`)],
    ]);
  },
  mx2: (p: P2) => {
    const b = vonAufgabe('mx2', p), Bo = p.d * 100 + p.S0, W = p.d * 100, vb = Bo - p.tB, vw = W + p.tW, S = vb - vw, sz = S < 0 ? '−' : '';
    const db = `⌀${k2(Bo)} +0,1/0`, dw = `⌀${p.d} 0/−0,1`;
    const vgl: Bild = () => B.grenzenVergleich({ mmsB: f2(Bo), mmvsB: f2(vb), mmsW: f2(W), mmvsW: f2(vw), spiel: S, spielText: S > 0 ? `Es bleiben ${f2(S)} mm Spiel.` : `Es fehlen ${f2(-S)} mm.` });
    return E([
      [gegGes(`Bohrung ${l(db)} mit ${v(`⌀${k2(p.tB)} Ⓜ`)}, Bolzen ${l(dw)} mit ${v(`⌀${k2(p.tW)} Ⓜ`)}.`, 'Mindestspiel, beide wirksamen Masse, Entscheid'), b],
      ['Suche den schlimmsten Fall. Am engsten wird es mit der <b>kleinsten</b> Bohrung und dem <b>dicksten</b> Bolzen. Das sind beide Male die Maximum-Material-Masse.', hebe(b, db, dw)],
      [`a) Zuerst stehen beide gerade: ${eq(`${f2(Bo)} − ${f2(W)} = ${mm(f2(p.S0))}`)}. Mindestspiel.`, mitZeilen(loch({ k: 0, dick: `kleinste Bohrung ⌀${f2(Bo)}` }), [`S = ${f2(Bo)} − ${f2(W)} = ${f2(p.S0)} mm`])],
      [`b) Steht die Bohrung schief, bleibt innen weniger gerader Raum frei. Darum minus: ${eq(`${f2(Bo)} − ${f2(p.tB)} = ${mm(f2(vb))}`)}.`, merk(loch({ k: 36, dick: `MMS ⌀${f2(Bo)}`, frei: `frei ⌀${f2(vb)}` }), `MMVS_B = ${f2(Bo)} − ${f2(p.tB)} = ${f2(vb)} mm`)],
      [`c) Steht der Bolzen schief, braucht er mehr Raum. Darum plus: ${eq(`${f2(W)} + ${f2(p.tW)} = ${mm(f2(vw))}`)}.`, merk(bolzen({ r: 48, grenze: `braucht ⌀${f2(vw)}`, dick: `MMS ⌀${f2(W)}`, f: `t = ${f2(p.tW)}` }), `MMVS_W = ${f2(W)} + ${f2(p.tW)} = ${f2(vw)} mm`)],
      [`d) Freier Raum minus Platzbedarf: ${eq(`${f2(vb)} − ${f2(vw)} = ${mm(`${sz}${f2(Math.abs(S))}`)}`)}. ${S > 0 ? 'Das Resultat ist positiv: Es bleibt Luft.' : 'Das Minus bedeutet Übermass: Der Bolzen braucht mehr Raum, als frei ist.'}`, vgl],
      [`Kontrolle direkt mit dem Spiel aus a): ${f2(p.S0)} − ${f2(p.tB)} − ${f2(p.tW)} = ${sz}${f2(Math.abs(S))} mm. Beide Schieflagen fressen vom Spiel.`, mitZeilen(vgl, [`${f2(p.S0)} − ${f2(p.tB)} − ${f2(p.tW)} = ${sz}${f2(Math.abs(S))} mm`])],
      [`e) ${R('mx2', p, 4)}. ${S > 0 ? '«Einzelne gute Paare klemmen» kann nicht sein: Der schlimmste Fall passt, also passen alle anderen auch.' : '«Jedes gute Paar geht zusammen» stimmt nur bei geraden Teilen. «Kein einziges Paar» wäre übertrieben, denn die meisten Teile liegen nicht an der Grenze.'}`, merk(vgl, S > 0 ? 'schlimmster Fall passt: alle passen' : 'schlimmster Fall klemmt')],
    ]);
  },
  mx3: (p: P3) => {
    const d = p.m * 100, luft = p.D - d, ges = luft - p.s, t = ges / 2, V = p.D - t;
    const sk = (m: string): Bild => () => B.versatzSkizze({ d: k2(p.D), dw: String(p.m), mmvs: m, mitSpiel: true });
    const st = (a: number[], w = false): Bild => teilung(`Bohrung ⌀${f2(p.D)}`, [[5, `Schraube ${f2(d)}`, C.INK], [2, w ? f2(t) : 't', C.V], [2, w ? f2(t) : 't', C.V], [2, `s ${f2(p.s)}`, C.M]], a);
    return E([
      [gegGes(`Bohrung ${l(`⌀${k2(p.D)} +0,2/0`)}, Schraube höchstens ${l(`⌀${p.m} mm`)}, Restspiel ${l(`${k2(p.s)} mm`)}.`, `Positionstoleranz t für beide Teile, MMVS, Rahmen`), sk('?')],
      ['Deine Skizze zeigt den schlimmsten Fall: Die Bohrung sitzt ganz rechts, die Schraube ganz links. Dazu ist die Bohrung am kleinsten und die Schraube am dicksten.', hebe(sk('?'), 'ganz nach rechts', 'ganz nach links')],
      ['Teile den Durchmesser der Bohrung in Stücke. Ein Stück braucht die Schraube, je ein Stück brauchen die zwei Lagefehler. Ein Stück bleibt als Spiel.', st([])],
      [`a) Zuerst die ganze Luft: ${f2(p.D)} − ${f2(d)} = ${f2(luft)} mm. Davon bleibt das Restspiel weg: ${eq(`2 · t = ${f2(luft)} − ${f2(p.s)} = ${mm(f2(ges))}`)}.`, merk(st([1, 2]), `2 · t = ${f2(p.D)} − ${f2(d)} − ${f2(p.s)} = ${f2(ges)} mm`)],
      [`b) Deckel und Gehäuse teilen sich das gerecht: ${eq(`${f2(ges)} : 2 = ${mm(f2(t))}`)}. Schreibe also ⌀${k2(t)} in beide Rahmen.`, merk(st([1, 2], true), `t = ${f2(ges)} : 2 = ${f2(t)} mm`)],
      [`c) In der verschobenen Bohrung bleibt immer frei: ${eq(`${f2(p.D)} − ${f2(t)} = ${mm(f2(V))}`)}. Kontrolle: Die Schraube braucht ${f2(d)} + ${f2(t)} = ${f2(d + t)} mm. Es bleiben ${f2(V)} − ${f2(d + t)} = ${f2(p.s)} mm Spiel.`, merk(hebe(sk(k2(V)), `MMVS ⌀${k2(V)}`), `MMVS = ${f2(p.D)} − ${f2(t)} = ${f2(V)} mm`)],
      [`d) Zeichen Position, dann ${v(`⌀${k2(t)} Ⓜ`)}, dann A, B und C. Das ⌀ steht da, weil die Zone einer Achse rund ist. Ⓜ passt, weil es nur ums Fügen geht.`, bild(130, 'Toleranzrahmen der Deckelbohrungen', (s) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g') as unknown as SVGSVGElement; g.setAttribute('transform', 'translate(130 36) scale(1.7)'); g.setAttribute('data-mid', s.getAttribute('data-mid') ?? ''); s.append(g); const r = z('position', k2(t), ['A', 'B', 'C'], { zone: '⌀', mod: ['M'] }); indikator(g, 0, 0, [{ ...r, wert: `${r.wert}\u2009` }]); })],
      [`e) Eine lose Schraube steckt nirgends fest. Sie rutscht dorthin, wo Platz ist. Ein eigener Lagefehler fällt weg.`, loseSchraube(`⌀${p.m}`)],
      [`Jede Bohrung muss nur ⌀${f2(d)} freilassen: ${eq(`t = ${f2(p.D)} − ${f2(d)} = ${mm(f2(luft))}`)}. Durch 2 teilst du hier nicht. Lose Schrauben erlauben darum gröbere Toleranzen.`, merk(teilung(`Bohrung ⌀${f2(p.D)}`, [[5, `Schraube ${f2(d)}`, C.INK], [3, 't', C.V]], [1]), `t = ${f2(p.D)} − ${f2(d)} = ${f2(luft)} mm`)],
    ]);
  },
  mx4: (p: P4) => {
    const b = vonAufgabe('mx4', p), M = p.D * 100, V = M - p.t, L = M + p.T, ls: Bild = () => B.funktionslehre({ d: `⌀${p.D} +${k2(p.T)}/0`, t: k2(p.t), p: p.p, stift: f2(V), loesung: true });
    return E([
      [gegGes(`2 Bohrungen ${l(`⌀${p.D} +${k2(p.T)}/0`)}, Position ${v(`⌀${k2(p.t)} CZ Ⓜ`)}, Abstand ${l(`${p.p} mm`)}.`, '⌀ der Prüfstifte, Gut- und Ausschussseite, Urteil'), b],
      ['Die Lehre spielt das Gegenstück. Ihre Stifte müssen in jede gute Platte passen, auch in die ungünstigste: Bohrung am kleinsten und so weit daneben wie erlaubt.', lochVersatz({ d: `⌀${f2(M)}`, t: f2(p.t) })],
      [`a) Egal, ob die Bohrung links oder rechts sitzt: In der Mitte bleibt ein Kreis frei. ${eq(`${f2(M)} − ${f2(p.t)} = ${mm(f2(V))}`)}. So dick ist der Stift.`, merk(lochVersatz({ d: `⌀${f2(M)}`, t: f2(p.t), frei: `⌀${f2(V)}`, stift: true }), `MMVS = ${f2(M)} − ${f2(p.t)} = ${f2(V)} mm`)],
      [`b) Der Grenzlehrdorn prüft nur das Mass, nicht die Lage. Die Gutseite hat das Mindestmass: ${mm(f2(M))}. Sie muss hineingehen.`, feld(dorn(`⌀${f2(M)}`, '?'), [34, 60, 202, 80])],
      [`c) Die Ausschussseite hat das Höchstmass: ${eq(`${p.D} + ${f2(p.T)} = ${mm(f2(L))}`)}. Geht sie hinein, ist die Bohrung zu gross.`, merk(feld(dorn(`⌀${f2(M)}`, `⌀${f2(L)}`), [424, 56, 112, 88]), `Höchstmass = ${f2(M)} + ${f2(p.T)} = ${f2(L)} mm`)],
      [`d) Der Lagefehler steckt schon im dünneren Stift. Am Abstand änderst du nichts mehr: ${R('mx4', p, 3)}. «${k2(p.p * 100 - p.t)} mm» würde die Toleranz zweimal abziehen.`, hebe(ls, String(p.p))],
      [`e) Funktionslehre gut heisst nur: Die Teile lassen sich fügen. Die Ausschussseite sagt aber: grösser als ${f2(L)} mm. ${R('mx4', p, 4)}.`, mitZeilen(dorn(`⌀${f2(M)}`, `⌀${f2(L)}`), ['Ausschussseite geht hinein: zu gross'])],
      [`Kontrolle zu a): Die Bohrung mit ${f2(M)} mm hat ${f2(M)} − ${f2(V)} = ${f2(p.t)} mm mehr als der Stift. Das ist genau die Positionstoleranz.`, mitZeilen(ls, [`${f2(M)} − ${f2(V)} = ${f2(p.t)} mm`])],
    ]);
  },
  mx5: (p: P5) => {
    const b = vonAufgabe('mx5', p), M = p.D * 100, Hm = M + p.T, gut = (a: Art) => a === 'A' || a === 'B', ix = p.teile.findIndex((x) => x.art === p.falsch), nr = p.teile[p.nr], fa = p.teile[ix], nA = p.teile.filter((x) => x.art === 'A').length;
    const erl = (x: P5['teile'][0]) => (x.art === 'D' ? '–' : f2(p.t + x.k));
    const lern = (i: number) => (gut(p.teile[i].art) !== (i === ix) ? 'gut' : 'Ausschuss');
    const taf = (n: number, an: number[] = []): Bild => tafel(['Teil', 'Ist-⌀', 'erlaubt', 'gemessen', 'Urteil'].slice(0, 4 + (n > 1 ? 1 : 0)), p.teile.map((x, i) => [String(i + 1), f2(M + x.k), n > 0 || i === p.nr ? erl(x) : '', f2(x.f), ...(n > 1 ? [gut(x.art) ? 'gut' : 'Ausschuss'] : [])]), an);
    const dia = (i: number[]): Bild => () => B.toleranzDiagramm({ innen: true, mms: p.D, lms: Hm / 100, t: p.t / 100, stellen: 2, achse: 'Istmass der Bohrung in mm (grün = gut, magenta = Ausschuss)', punkte: i.map((j) => ({ d: p.D + p.teile[j].k / 100, f: p.teile[j].f / 100, lab: String(j + 1), ok: gut(p.teile[j].art) })) });
    const WARUM: Record<string, string> = {
      B: `Der Lernende verglich ${f2(fa.f)} mm nur mit ${f2(p.t)} mm. Die ${f2(fa.k)} mm von der grösseren Bohrung liess er weg.`,
      C: `Der Lernende rechnete ${f2(p.t)} + ${f2(p.T)} = ${f2(p.t + p.T)} mm. So viel gilt nur bei der grössten Bohrung. Hier sind es ${f2(p.t)} + ${f2(fa.k)} = ${f2(p.t + fa.k)} mm.`,
      D: `Die Lage ist gut, darum schrieb der Lernende «gut». Das Istmass ${f2(M + fa.k)} mm liegt aber über ${f2(Hm)} mm.`,
    };
    const DENK: Record<string, string> = { B: 'Die Zusatztoleranz wurde vergessen', C: 'Die volle Masstoleranz wurde addiert', D: 'Das Höchstmass wurde nicht geprüft' };
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.D} +${k2(p.T)}/0`)}, Position ${v(`⌀${k2(p.t)} Ⓜ`)}, fünf gemessene Teile`, `erlaubte Abweichung bei Teil ${p.nr + 1}, falsches Urteil, Denkfehler`), b],
      [`a) Teil ${p.nr + 1} hat ⌀${f2(M + nr.k)}. Das sind ${f2(M + nr.k)} − ${f2(M)} = ${f2(nr.k)} mm mehr als die kleinste Bohrung. Dieses Stück kommt zur Toleranz dazu: ${eq(`${f2(p.t)} + ${f2(nr.k)} = ${mm(f2(p.t + nr.k))}`)}.`, merk(taf(0, [p.nr]), `t_zul = ${f2(p.t)} + ${f2(nr.k)} = ${f2(p.t + nr.k)} mm`)],
      [`b) Prüfe zuerst nur das Mass. Erlaubt ist ${f2(M)} bis ${f2(Hm)} mm. Teil ${p.teile.findIndex((x) => x.art === 'D') + 1} ist grösser: Ausschuss, egal wie gut die Lage ist. Die Lage musst du dort nicht mehr rechnen.`, dia([p.teile.findIndex((x) => x.art === 'D')])],
      [`Rechne die erlaubte Abweichung für die anderen Teile gleich wie in a) und vergleiche: ${p.teile.map((x, i) => (x.art === 'D' ? '' : `<br>Teil ${i + 1}: ${f2(x.f)} ${x.f <= p.t + x.k ? '≤' : '>'} ${f2(p.t + x.k)}, ${gut(x.art) ? 'gut' : 'Ausschuss'}`)).join('')}`, taf(2)],
      [`Vergleiche mit dem Blatt des Lernenden. Bei Teil ${ix + 1} steht dort «${lern(ix)}», richtig ist «${gut(fa.art) ? 'gut' : 'Ausschuss'}». Falsch ist also <b>Teil ${ix + 1}</b>.`, taf(2, [ix])],
      [`c) ${WARUM[p.falsch]} Der Denkfehler: <b>«${DENK[p.falsch]}»</b>.`, dia([ix])],
      [`d) Ohne Ⓜ gilt für alle Teile die gleiche Grenze ${f2(p.t)} mm (blaue Linie). Darunter und im Mass ${nA === 1 ? 'liegt nur Teil' : 'liegen nur die Teile'} ${p.teile.map((x, i) => (x.art === 'A' ? i + 1 : 0)).filter(Boolean).join(' und ')}: <b>${nA} ${nA === 1 ? 'Teil' : 'Teile'}</b>.`, dia([0, 1, 2, 3, 4])],
      [`Kontrolle: Mit Ⓜ sind ${p.teile.filter((x) => gut(x.art)).length} Teile gut, ohne nur ${nA}. Den Unterschied machen Teile mit grosser Bohrung im orangen Feld. Sie lassen sich trotzdem fügen.`, taf(2, p.teile.map((x, i) => (x.art === 'B' ? i : -1)).filter((i) => i >= 0))],
    ]);
  },
};
