// Bild-Erklärung: Sinnbilder, Schnitte, O-Ring-Nut, Normbezeichnungen (di22–di27).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ISO3601, ONUT } from '../../zeichnung/normteile/tabellen';
import * as B from './bilder';
import type { Elf, Sinn } from './bilder';
import { R, elf, frage, mitZeilen, rahmen, ring, wort, type Ort } from './erklaerung-bilder';

const kz = (x: number) => String(x).replace('.', ',');
/** Sinnbild (unten) und Dichtung (oben) umrahmen. */
const paar = (r: Sinn[], i: number, n: number): Bild => rahmen(rahmen(() => B.sinnTafel(r), 8 + i * 157, 204, 151, 188), 8 + (n - 1) * 157, 8, 151, 186);
const SINN: Record<Sinn, string> = {
  linieL: 'Der schräge Strich endet unten links. Dort liegt die Dichtlippe. Oben liegen Feder und Lippe bei Dichtung 1 links.',
  linieR: 'Der schräge Strich endet unten rechts. Dort liegt die Dichtlippe. Oben liegen Feder und Lippe bei Dichtung 2 rechts.',
  kreuzL: 'Der Pfeil zeigt nach unten links. Er zeigt die Dichtrichtung. Bei Dichtung 1 liegen Feder und Lippe links.',
  kreuzR: 'Der Pfeil zeigt nach unten rechts. Er zeigt die Dichtrichtung. Bei Dichtung 2 liegen Feder und Lippe rechts.',
  pack: 'Zwei liegende V hintereinander. Oben bestehen die Ringe von Dichtung 3 aus lauter liegenden V.',
  laby: 'Ein Steg ragt in eine Wanne und berührt sie nicht. Genau so greifen bei Dichtung 4 die Stege ineinander.',
};
const ELFT: Record<Elf, { sieh: string; warum: string; nah: Elf; nahN: string; nahT: string }> = {
  filz: { sieh: 'Der braune Streifen war vorher rechteckig (links). In der schrägen Nut wird er unten breiter und presst auf die Welle.', warum: 'Eine schräge Nut für einen weichen Streifen gehört zum Filz.', nah: 'nutring', nahN: 'Nutring', nahT: 'Er hat zwei Lippen und dazwischen eine offene Nut.' },
  membrane: { sieh: 'Das graue dünne Teil ist links und rechts eingespannt. In der Mitte bewegt sich eine Stange auf und ab.', warum: 'Eine dünne Haut, die zwei Räume trennt und sich durchbiegt: wie das Fell einer Trommel.', nah: 'balg', nahN: 'Faltenbalg', nahT: 'Er hat viele Falten und umhüllt eine Stange.' },
  flach: { sieh: 'Zwischen zwei verschraubten Flächen liegt eine flache Scheibe. Sie geht über die ganze Breite.', warum: 'Der Name beschreibt die Form: flach.', nah: 'membrane', nahN: 'Membrane', nahT: 'Sie ist in der Mitte frei und bewegt sich.' },
  klemm: { sieh: 'Auf dem weichen Rohr (kreuzschraffiert) sitzt ein schräger Ring. Rechts drückt die Überwurfmutter darauf.', warum: 'Die Mutter klemmt den Kegelring auf das Rohr.', nah: 'x', nahN: 'X-Ring', nahT: 'Er ist aus Gummi und liegt in einer Nut.' },
  x: { sieh: 'In der Nut liegt ein Gummiring. Sein Querschnitt hat vier Ecken, die nach aussen stehen.', warum: 'Vier Lippen ergeben die Form eines X.', nah: 'nutring', nahN: 'Nutring', nahT: 'Er hat nur zwei Lippen, und die zeigen zum Druck.' },
  balg: { sieh: 'Eine gefaltete graue Hülle liegt über der Stange. Links ist sie am Gehäuse fest, rechts an der Stange.', warum: 'Sie faltet sich wie eine Handorgel.', nah: 'membrane', nahN: 'Membrane', nahT: 'Sie hat keine Falten und ist nur eine Haut.' },
  nutring: { sieh: 'Der Gummiring hat links eine offene Nut. Darüber und darunter steht je eine Lippe. Links ist das Öl.', warum: 'Der Name beschreibt die Form: ein Ring mit Nut.', nah: 'x', nahN: 'X-Ring', nahT: 'Er hat vier Lippen und keine offene Nut.' },
};
const SP: Ort[] = [[204, 208, 42, 48], [212, 135, 32, 24], [519, 186, 68, 72]];
const NI: Record<'grund' | 'breite' | 'ecke' | 'kante', Ort> = { grund: [325, 92, 78, 14], breite: [325, 196, 88, 16], ecke: [394, 99, 16, 16], kante: [403, 193, 16, 14] };

export const NORM: SchrittMap = {
  di22: (p) => { const r = (p.r as [Sinn, number][]).map((x) => x[0]), t: Bild = () => B.sinnTafel(r), lp: [string, Bild][] = (p.r as [Sinn, number][]).map(([s, n], i) => [`${'abcd'[i]}) ${SINN[s]} Es gehört zu ${R('di22', p, i)}.`, paar(r, i, n)]); return E([
    ['Beginne mit den einfachen: Welches Sinnbild zeigt liegende V, welches zwei Teile, die ineinander greifen?', t],
    ...lp,
    ['1 und 2 sind der gleiche Ring, nur gespiegelt. Darum zählt die Seite: Suche oben den kleinen Kreis, die Feder. Unten zeigt der Strich oder Pfeil zur gleichen Seite.', ring(t, [59, 109, 20, 20], [255, 109, 20, 20])],
  ]); },
  di23: (p) => { const a = p.a as Elf, z = ELFT[a]; return E([
    [a === 'klemm' ? 'Vorsicht: Hier ist das Rohr weich, nicht die Dichtung. Suche das schräge Teil darüber und beschreibe seine Form.' : 'Suche das weiche oder dünne Teil. Beschreibe seine Form, bevor du an Namen denkst.', () => B.elf(a)],
    [z.sieh, elf(a)],
    [`${z.warum} Das ist: ${R('di23', p, 0)}.`, mitZeilen(elf(a), [frage('di23', p, 0).opts[frage('di23', p, 0).a]], { resultat: true })],
    [`Zum Vergleich eine falsche Antwort: <b>${z.nahN}</b>. ${z.nahT}`, elf(z.nah)],
  ]); },
  di24: (p) => { const n = ONUT.find((x) => x.d2 === p.r.d2)!, D = p.d + 2 * n.h, b0: Bild = () => B.nutInnen({ d: `⌀${p.d}` }), fertig: Bild = () => B.nutInnen({ d: `⌀${p.d}`, D: `⌀${fmt(D, 1)}`, b: `b = ${fmt(n.bRad)}`, r: `r_1 = ${n.r1}`, f: 'f = 0,1 … 0,3', ring: true }), mitD: Bild = () => B.nutInnen({ d: `⌀${p.d}`, D: `D = ${fmt(D, 1)}` }), mitB: Bild = () => B.nutInnen({ d: `⌀${p.d}`, D: `D = ${fmt(D, 1)}`, b: `b = ${fmt(n.bRad)}` }); return E([
    [gegGes(`Achse ${l(`d = ${p.d} mm`)}, Schnur ${l(`${kz(p.r.d2)} mm`)}, Nuttiefe ${l(`h = ${fmt(n.h)} mm`)}`, `a) O-Ring, b) Nutgrund ${l('D')}, c) Breite ${l('b')}, d) Radius r_1, e) Kante f`), b0],
    [`a) Innen muss der Ring kleiner sein als ${p.d} mm, aber so wenig wie möglich. ${kz(p.b.d1)} mm ist zu gross, ${kz(p.a.d1)} mm unnötig eng. Es passt ${kz(p.r.d1)} mm.`, mitZeilen(b0, [`${kz(p.a.d1)}  <  ${kz(p.r.d1)}  <  ${p.d}  <  ${kz(p.b.d1)}`])],
    [`Bezeichnung: Grösse ${p.r.g}, Klasse B, dann <b>innen × Schnur</b>: ${R('di24', p, 0)}.`, mitZeilen(b0, [frage('di24', p, 0).opts[frage('di24', p, 0).a]], { resultat: true })],
    [`b) Die Nut liegt im Gehäuse, über und unter der Achse. Die Tiefe zählt zweimal: ${eq(`${l('D')} = ${p.d} mm + 2 · ${fmt(n.h)} mm = ${l(`${fmt(D, 1)} mm`)}`)}`, mitZeilen(ring(mitD, NI.grund), [`D = ${p.d} + 2 · ${fmt(n.h)}`, `D = ${fmt(D, 1)} mm`], { resultat: true })],
    [`c) Der Ring wird zwischen Achse und Nutgrund gedrückt, also radial. Nimm die Spalte «b radial»: ${eq(`${l('b')} = ${l(`${fmt(n.bRad)} mm`)}`)}. Axial wären es ${fmt(n.bFl)} mm.`, ring(mitB, NI.breite)],
    [`d) Im Nutgrund stehen die Ecken innen. Scharf würden sie einreissen. Tabelle: r_1 = ${R('di24', p, 3)}.`, ring(mitB, NI.ecke)],
    [`e) Über die Kante f rutscht der Ring beim Einbau. Sie darf nicht schneiden: ${R('di24', p, 4)}.`, ring(mitB, NI.kante)],
    [`Kontrolle: Zwischen Achse und Nutgrund bleiben (${fmt(D, 1)} − ${p.d}) : 2 = ${fmt((D - p.d) / 2)} mm. Die Schnur hat ${kz(p.r.d2)} mm. Sie wird also gepresst und dichtet.`, fertig],
  ], { falle: 'Nur einmal h dazuzählen. D ist ein Durchmesser, die Nut liegt auf beiden Seiten.' }); },
  di25: (p) => { const q = ISO3601.find((x) => x.g === '332')!, dehn = ((62 - q.d1) / q.d1) * 100; return E([
    ['Drei Dichtungen, drei Aufgaben. Suche 1, 2 und 3 und frage: Dreht dort etwas? Berührt sich etwas?', () => B.spindel()],
    [`Dichtung 1 hat Lippe und Feder: ein Radial-Wellendichtring. Er sitzt auf der Welle ⌀30 in der Bohrung ⌀${p.D}.`, ring(() => B.spindel(), SP[0])],
    [`a) Reihenfolge der Zahlen: Welle × aussen × Breite: ${R('di25', p, 0)}. ⌀62 gehört zum Lager, nicht zum Dichtring.`, mitZeilen(ring(() => B.spindel(), SP[0]), [frage('di25', p, 0).opts[frage('di25', p, 0).a]], { resultat: true })],
    [`b) Dichtung 2 ruht auf dem Deckelrand ⌀62. Innen muss der Ring etwas kleiner sein: 59,69 mm. 62,87 mm läge lose, 56,52 mm wäre zu eng.`, ring(() => B.spindel(), SP[1])],
    [`Also ${R('di25', p, 1)}. Kontrolle: (62 − 59,69) : 59,69 · 100 % = ${fmt(dehn)} % Dehnung. Das ist wenig.`, mitZeilen(ring(() => B.spindel(), SP[1]), [frage('di25', p, 1).opts[frage('di25', p, 1).a]], { resultat: true })],
    [`c) Bei 3 greifen dicke Stege ineinander. Überall bleibt ein Spalt: ${R('di25', p, 2)}. Bei der Gleitringdichtung würden sich zwei Ringe berühren.`, ring(() => B.spindel(), SP[2])],
  ]); },
  di26: (p) => { const zu = p.zu as boolean, dl = zu ? 78 : 20, dr = zu ? 78 : 164, v = zu ? 18 : 0, b0: Bild = () => B.schnell(zu, { nummern: true });
    const sitz: Ort[] = [[203 + dl - v / 2, 175, 26, 54], [281 + dr + v / 2, 175, 26, 54]], T: Ort[] = [[118 + dl, 175, 62, 36], [264 + dl, 97, 24, 24], [296 + dl, zu ? 247 : 245, 22, 20]];
    const TT = ['Nummer 1 ist eine Zickzacklinie. So zeichnet man eine Feder, die drückt', 'Nummer 2 ist rund und ohne Schraffur. Sie sitzt in einer Bohrung und verriegelt die Hälften', 'Nummer 3 ist klein, kreuzschraffiert und liegt in einer Nut. Kreuzschraffur heisst Gummi'];
    return E([
      ['Schau in die Mitte. Berühren sich die zwei grauen Zapfen? Und liegen die Kegel an ihren Sitzen an?', b0],
      zu ? [`a) Zwischen Kegel und Sitz ist Luft. Der Weg ist frei. Das Öl ${R('di26', p, 0)}.`, () => B.schnell(true, { nummern: true, fluss: true })] : [`a) Beide Kegel liegen satt auf ihren Sitzen. Der Weg ist zu. Das Öl ${R('di26', p, 0)}.`, ring(b0, ...sitz)],
      zu ? [`b) In der Mitte stossen die Zapfen aneinander. Keiner kann ausweichen, also gehen beide Kegel zurück. ${R('di26', p, 1)}.`, ring(b0, [320, 175, 34, 26])] : [`b) Die Zapfen berühren sich nicht. Es bleiben nur die Federn. ${R('di26', p, 1)}.`, ring(b0, T[0], [484 - 118 + dr, 175, 62, 36])],
      [`c) ${TT[p.t]}: ${R('di26', p, 2)}.`, ring(b0, T[p.t])],
      [`d) Reihenfolge: Grösse ${p.r.g}, Klasse B, innen × Schnur, Sorte N. Also ${R('di26', p, 3)}.`, mitZeilen(ring(b0, T[2]), [frage('di26', p, 3).opts[frage('di26', p, 3).a]], { resultat: true })],
      [zu ? 'Zieht man die Hälften auseinander, sieht es so aus: Die Federn schliessen beide Kegel. Kein Öl läuft aus.' : 'Steckt man die Hälften zusammen, sieht es so aus: Die Zapfen stossen sich auf, das Öl fliesst.', () => B.schnell(!zu, { nummern: true, fluss: !zu })],
    ]); },
  di27: (p) => { const d3 = p.D - 2 * p.h, ver = ((p.r.d2 - p.h) / p.r.d2) * 100, de = ((d3 - p.r.d1) / p.r.d1) * 100, h = fmt(p.h), b0: Bild = () => B.nutAussen({ D: `D = ⌀${p.D}`, d3: 'd_3 = ?', h: `h = ${h}` }), b1: Bild = () => B.nutAussen({ D: `D = ⌀${p.D}`, d3: `d_3 = ${fmt(d3, 1)}`, h: `h = ${h}` }); return E([
    [gegGes(`O-Ring ${l(`d_1 = ${kz(p.r.d1)} mm`)}, ${l(`d_2 = ${kz(p.r.d2)} mm`)}, Bohrung ${l(`D = ${p.D} mm`)}, ${l(`h = ${h} mm`)}`, `a) Nutgrund ${l('d_3')}, b) Verpressung in %, c) Dehnung in %, d) Einbaukante`), b0],
    [`a) Du siehst nur die obere Hälfte. Die Nut ist oben und unten h tief: ${eq(`${l('d_3')} = ${p.D} mm − 2 · ${h} mm = ${l(`${fmt(d3, 1)} mm`)}`)}`, mitZeilen(b1, [`d_3 = ${p.D} − 2 · ${h}`, `d_3 = ${fmt(d3, 1)} mm`], { resultat: true })],
    [`b) Die Schnur ist ${kz(p.r.d2)} mm dick, hat aber nur ${h} mm Platz. Sie verliert ${eq(`${kz(p.r.d2)} − ${h} = ${fmt(p.r.d2 - p.h, 2)} mm`)}.`, ring(b1, [330, 125, 62, 50])],
    [`Prozent heisst: Verlust durch ursprüngliche Dicke. ${eq(`${fmt(p.r.d2 - p.h, 2)} : ${kz(p.r.d2)} · 100 % = <b>${fmt(ver)} %</b>`)}`, mitZeilen(b1, [`${fmt(p.r.d2 - p.h, 2)} : ${kz(p.r.d2)} · 100 %`, `Verpressung = ${fmt(ver)} %`], { resultat: true })],
    [`c) Innen war der Ring ${kz(p.r.d1)} mm. Auf dem Nutgrund misst er ${fmt(d3, 1)} mm: ${eq(`(${fmt(d3, 1)} − ${kz(p.r.d1)}) : ${kz(p.r.d1)} · 100 % = <b>${fmt(de)} %</b>`)}`, mitZeilen(ring(b1, [330, 166, 62, 13]), [`(${fmt(d3, 1)} − ${kz(p.r.d1)}) : ${kz(p.r.d1)} · 100 %`, `Dehnung = ${fmt(de)} %`], { resultat: true })],
    [`d) Beim Einschieben trifft der Ring auf die Kante der Bohrung. Sie soll ihn sanft zusammendrücken: ${R('di27', p, 3)}. 60° wäre zu steil.`, wort(b1, 500, 60, 'Kante mit Fase', '#1a1a1a')],
    [`Kontrolle: ${fmt(d3, 1)} mm + 2 · ${h} mm = ${p.D} mm. Und beide Prozentwerte sind positiv. Der Ring sitzt also straff und wird gepresst.`, mitZeilen(b1, [`${fmt(d3, 1)} + 2 · ${h} = ${p.D}`])],
  ], { falle: 'Durch h statt durch d_2 teilen. Prozent rechnet man immer vom Anfangswert.' }); },
};
