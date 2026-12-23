// Eigene Schritte zum Paket «Gruppenzeichnung» (docs/BILD_ERKLAERUNG.md).
import { E, dazu, gegGes, hebe, tausche } from '../../../core/schritte';
import type { SchrittMap } from '../../../core/erklaerung';
import { fmt } from '../../../core/zahl';
import * as B from './gruppen-bilder';
import { ACHSEN, ANTRIEB, AUSZUG, KURZ, NADEL, NU2, RINGE, TAUSCH, WEG, falscheNummern, groesstesNU, lagerImAuszug } from './gruppen';

const L = (t: string | number) => `<span class="l">${t}</span>`;
type R = B.RTeil;

export const GRUPPEN_SCHRITTE: SchrittMap = {
  mzl1: () => {
    const mit = () => B.vorderansicht({ schnitt: true, masse: { b: '(48)', h: '(64)' } });
    return E([
      ['Zuerst zählen: Gehäuse, zwei Wellen, Hebel und Koppel sind zusammengebaut. Mehrere Teile auf einem Bild: eine <b>Gruppenzeichnung</b>.', () => B.vorderansicht({ nummern: [1, 4, 5, 6, 7, 8] })],
      ['Die Masse stehen in runden Klammern. Das sind <b>Hilfsmasse</b>. Sie helfen beim Verstehen und werden nicht geprüft.', hebe(mit, '(48)', '(64)')],
      ['Gefertigt wird jedes Teil nach seiner eigenen Zeichnung. Die Toleranz der Lagerbohrung steht darum auf der <b>Zeichnung des Gehäuses</b>.', () => B.vorderansicht({ nummern: [1] })],
      ['Jetzt die Linie A-A verfolgen. Kurze breite Striche mit Knick liegen in der Mitte beider Wellen: <b>zweimal geknickt, durch beide Wellen</b>.', () => B.vorderansicht({ schnitt: true })],
    ]);
  },
  mzl2: (p) => {
    const o = { bx: ACHSEN[p.i][0], hy: ACHSEN[p.i][1] };
    return E([
      ['Beginne bei A oben und fahre der Linie nach. Bei jedem breiten Knick ändert die Richtung.', () => B.vorderansicht({ ...o, schnitt: true })],
      ['Auf der Linie liegen der Reihe nach <b>P – Q – R – T</b>. Das Gelenk <b>U</b> liegt daneben. Es erscheint nicht im Schnitt.', () => B.vorderansicht({ ...o, schnitt: true, punkte: true })],
      ['Jetzt die drei Stücke zu einer geraden Linie aufklappen. Oben die Nabe mit der Schwingwelle 8, unten die Exzenterwelle 4 mit der Koppel 5.', () => B.schnittAA({ nummern: [8, 4, 5] })],
      ['Das schräge Stück bleibt dabei in seiner <b>wahren Länge</b>. Das heisst «gestreckt gezeichnet».', () => B.schnittAA({ achse: 'a' })],
      ['Merke zur Darstellung: Enden und Knicke sind <b>kurze breite Volllinien</b>. Dazwischen läuft eine schmale Strichpunktlinie.', () => B.vorderansicht({ ...o, schnitt: true })],
    ]);
  },
  mzl3: (p) => {
    const [b, h, a] = ACHSEN[p.i], bild = (m: { b?: string; h?: string; a?: string }) => () => B.vorderansicht({ bx: b, hy: h, masse: m });
    return E([
      [gegGes(`b = ${L(`${b} mm`)}, h = ${L(`${h} mm`)}`, 'a) Achsabstand a, b) Unterschied zu h'), bild({ b: `(${b})`, h: `(${h})` })],
      ['b liegt waagrecht, h senkrecht. Zusammen mit der Linie von Achse zu Achse entsteht ein rechtwinkliges Dreieck. a ist die längste Seite.', bild({ b: `(${b})`, h: `(${h})`, a: 'a = ?' })],
      [`Einsetzen: a = √(${b}² + ${h}²) = √(${b * b} + ${h * h}) = √${b * b + h * h}`, bild({ b: `(${b})`, h: `(${h})`, a: 'a = ?' })],
      [`a) a = ${L(`${a} mm`)}. Dieses Mass erscheint im gestreckten Schnitt.`, () => B.schnittAA({ a, achse: `(${a})` })],
      [`b) ${a} mm − ${h} mm = ${L(`${a - h} mm`)}. So viel tiefer liegt die untere Achse im Schnitt als in der Vorderansicht.`, bild({ h: `(${h})`, a: `${a}` })],
      [`Kontrolle: a ist grösser als ${Math.max(b, h)} mm und kleiner als b + h = ${b + h} mm. Das passt.`, bild({ b: `(${b})`, h: `(${h})`, a: `${a}` })],
    ], { falle: 'Im gestreckten Schnitt nie die Höhe aus der Vorderansicht übernehmen.' });
  },
  mzl4: (p) => {
    const [b, h, a] = ACHSEN[p.i], max = 2 * (a - 36), [r, D] = groesstesNU(max), va = (m: { b?: string; h?: string; a?: string }) => () => B.vorderansicht({ bx: b, hy: h, masse: m }), aa = (n: B.APos[] = [11, 12]) => () => B.schnittAA({ a, achse: `(${a})`, nummern: n });
    return E([
      [gegGes(`a = ${L(`${a} mm`)}, b = ${L(`${b} mm`)}, D_1 = 52 mm, D_2 = 80 mm, Wand mindestens 10 mm`, 'h, Wand s, grösstes D, Lager'), aa()],
      ['Der gestreckte Schnitt zeigt den wahren Abstand a. In der Vorderansicht ist a die schräge Seite des Dreiecks. h ist eine kurze Seite.', va({ b: `(${b})`, h: 'h = ?', a: `${a}` })],
      [`a) Umstellen: h = √(a² − b²) = √(${a * a} − ${b * b}) = ${L(`${h} mm`)}`, va({ b: `(${b})`, h: `h = ${h}`, a: `${a}` })],
      [`b) Von Achse zu Achse liegen: 26 mm Lager oben, die Wand, 40 mm Lager unten. s = ${a} − 26 − 40 = ${L(`${a - 66} mm`)}`, aa([11, 12, 2])],
      [`c) Mit 10 mm Wand bleibt für den Radius: ${a} − 26 − 10 = ${a - 36} mm. Der Durchmesser ist doppelt so gross: D = ${L(`${max} mm`)}`, aa([11])],
      [`d) In der Tabelle das grösste D suchen, das höchstens ${max} mm ist: <b>${r}</b> mit D = ${D} mm.`, () => B.lagerungExzenter({ nummern: [11, 2, 4] })],
      [`Kontrolle: Mit ${r} bleibt die Wand ${a} − 26 − ${fmt(D / 2)} = ${fmt(a - 26 - D / 2)} mm. Das nächste Lager (${NU2[NU2.findIndex(([n]) => n === r) + 1][0]}) liesse weniger als 10 mm.`, aa([12, 11, 2])],
    ]);
  },
  mzl5: (p) => {
    const n = p.n as B.APos[];
    return E([
      ['Zuerst grob: Wellen sind weiss, denn man schneidet sie nicht längs. Oben liegt die Schwingwelle 8, unten die Exzenterwelle 4.', () => B.schnittAA({ nummern: [4, 8] })],
      ...n.map((x) => [`Position ${x}: <b>${KURZ[x][0]}</b>. ${KURZ[x][1]}`, () => B.schnittAA({ nummern: [x] })] as [string, () => SVGSVGElement]),
      ['19 und 20 sitzen in Trapeznuten und berühren die Welle. Filzringe <b>halten Fett im Getriebe und Staub draussen</b>.', () => B.schnittAA({ nummern: [19, 20] })],
    ]);
  },
  mzl6: (p) => {
    const k = p.k as 'l' | 'r';
    return E([
      ['Vergleiche die zwei Lager. Bei 11 liegt eine Rolle auf einem glatten Innenring. Bei 13 sitzt eine Kugel in Rillen.', () => B.lagerungExzenter({ nummern: [11, 13] })],
      ['Rillen halten auch axial. Die Ringe von Lager 13 sind auf beiden Seiten gehalten. <b>Lager 13 ist das Festlager</b>.', () => B.lagerungExzenter({ nummern: [13, 16, 17, 3] })],
      [k === 'l' ? 'Die Kraft zieht nach links. Der Ring 17 sitzt in der Wellennut und nimmt den Innenring mit.' : 'Die Kraft zieht nach rechts. Die Schulter der Welle drückt auf den Innenring.', () => B.lagerungExzenter({ kraft: k, nummern: [4, 17] })],
      [`Weiter über Kugel und Aussenring: <b>${WEG[k]}</b>.`, () => B.lagerungExzenter({ kraft: k, weg: true, nummern: [16, 17, 3] })],
      ['Ohne Ring 17 fehlt der Halt auf der rechten Seite des Innenrings. Dann kann <b>die Welle nach links wandern</b>.', () => B.lagerungExzenter({ kraft: 'l', nummern: [17] })],
      ['Lager 11 ist das Loslager. Es gleicht <b>die Längenänderung der Welle</b> aus: Der Innenring rutscht unter den Rollen mit.', () => B.lagerungExzenter({ nummern: [11, 4] })],
    ]);
  },
  mzl7: (p) => {
    const k = p.k as 'l' | 'r', ja = k === 'r' ? 'B' : 'A';
    return E([
      ['Schau auf die Innenringe. Auf der Seite der Nabe 6 steht ein kleiner Bord vor. <b>NJ hat innen einen Bord</b>, NU keinen.', () => B.lagerungSchwing({ nummern: [6] })],
      [`F_a zeigt nach ${k === 'r' ? 'rechts' : 'links'}. Die Nabe drückt auf den Innenring von Lager ${ja}.`, () => B.lagerungSchwing({ kraft: k, nummern: [6, 8] })],
      [`Der Bord drückt gegen die Rollen, die Rollen gegen den Aussenring. <b>Lager ${ja}</b> nimmt F_a auf.`, () => B.lagerungSchwing({ kraft: k, weg: true })],
      ['In der anderen Richtung macht das andere Lager dasselbe. Je Lager eine Richtung heisst <b>gegenseitige Führung</b>.', () => B.lagerungSchwing({ kraft: k === 'r' ? 'l' : 'r', weg: true })],
      ['Keines der Lager gleicht Wärmedehnung aus. Das geht nur, weil <b>die Welle kurz ist und sich kaum dehnt</b>.', () => B.lagerungSchwing({ nummern: [8] })],
    ]);
  },
  mzl8: (p) => {
    const r = RINGE[p.i];
    return E([
      [gegGes(`Ring 16: DIN 472-${r.D}×${fmt(r.sb)}, Ring 17: DIN 471-${r.d}×${fmt(r.sw)}`, 'd, D und Kurzzeichen von Lager 13'), () => B.lagerungExzenter({ nummern: [13, 16, 17] })],
      ['Ring 17 sitzt in einer Nut der Welle. Er hält den Innenring. Ringe für Wellen sind DIN 471.', () => B.lagerungExzenter({ nummern: [17, 4] })],
      [`a) Der Nenndurchmesser ist der Wellendurchmesser. Das Lager steckt auf derselben Welle: d = ${L(`${r.d} mm`)}`, () => B.lagerungExzenter({ nummern: [13, 17] })],
      [`b) Ring 16 sitzt in der Bohrung und hält den Aussenring. Er ist DIN 472. Also D = ${L(`${r.D} mm`)}`, () => B.lagerungExzenter({ nummern: [13, 16] })],
      [`c) In der Tabelle müssen beide Masse stimmen: ${r.d} × ${r.D} ist das Lager <b>${r.kz}</b>. Die anderen passen höchstens in einem Mass.`, () => B.lagerungExzenter({ nummern: [13, 16, 17, 2] })],
      [`d) ${fmt(r.sw)} und ${fmt(r.sb)} sind die <b>Dicken der Ringe</b> in mm.`, () => B.lagerungExzenter({ nummern: [16, 17] })],
    ], { test: 'Der Ring auf der Welle hat immer die kleinere Zahl als der Ring in der Bohrung.' });
  },
  mzl9: (p) => {
    const [n, d, F] = NADEL[p.i], bild = (a?: string, b?: string) => () => B.schnittBB({ stellen: true, masse: { d: a, F: b } });
    return E([
      [gegGes(`NA ${n} und RNA ${n}, d = ${L(`${d} mm`)}, F = ${L(`${F} mm`)}`, 'Lagerart bei B, Bolzen und Zapfen'), bild('⌀?', '⌀?')],
      ['Gehe von der Koppel nach innen. Bei A: Aussenring, Nadeln, Innenring, Bolzen. Bei B: Aussenring, Nadeln, dann sofort der Zapfen.', bild()],
      [`a) B hat keinen Innenring: <b>RNA ${n}</b>. A ist das vollständige Lager NA ${n}.`, () => B.schnittBB({ nummern: true })],
      [`b) Bei A steckt der Bolzen im Innenring. Es zählt dessen Bohrung: d = ${L(`${d} mm`)}`, bild(`⌀${d}`, '⌀?')],
      [`c) Bei B laufen die Nadeln auf dem Zapfen. Es zählt das Mass unter den Nadeln: F = ${L(`${F} mm`)}`, bild(`⌀${d}`, `⌀${F}`)],
      [`Kontrolle: Der Unterschied ${F} − ${d} = ${F - d} mm ist zweimal die Dicke des Innenrings. Das Loch in der Koppel ist bei beiden Lagern gleich gross.`, bild(`⌀${d}`, `⌀${F}`)],
      ['d) Der Zapfen ist selbst die Laufbahn. Darum muss er <b>gehärtet und geschliffen</b> sein.', () => B.schnittBB({ stellen: true, masse: { F: `⌀${F}` } })],
    ]);
  },
  mzl10: (p) => {
    const a = ANTRIEB[p.i], n2 = (a.n1 * a.d1) / a.d2;
    const bild = (x: { endlagen?: boolean; hub?: string; e?: boolean } = {}) => () => B.schema({ d1: `⌀${a.d1}`, n1: `${fmt(a.n1)}/min`, d2: `⌀${a.d2}`, e: x.e === false ? undefined : `e = ${a.e} mm`, endlagen: x.endlagen, hub: x.hub });
    return E([
      [gegGes(`n_1 = ${fmt(a.n1)}/min, d_1 = ${L(`${a.d1} mm`)}, d_2 = ${L(`${a.d2} mm`)}, e = ${L(`${a.e} mm`)}`, 'n_2, Bewegungen pro Minute, Unterschied der Abstände'), bild({ e: false })],
      ['Der Riemen läuft über beide Scheiben gleich schnell. Darum gilt: n_1 · d_1 = n_2 · d_2. Umgestellt: n_2 = n_1 · d_1 / d_2', hebe(bild(), `⌀${a.d1}`, `⌀${a.d2}`)],
      [`a) n_2 = ${fmt(a.n1)}/min · ${a.d1} mm / ${a.d2} mm = <b>${fmt(n2)}/min</b>. Die grosse Scheibe dreht langsamer.`, bild()],
      [`b) Eine Umdrehung schiebt den Hebel einmal hin und zieht ihn einmal her. Das sind <b>${fmt(n2)}</b> Bewegungen pro Minute.`, bild({ endlagen: true })],
      [`c) Der Zapfen steht einmal um e näher beim Gelenk, einmal um e weiter weg: 2 · ${a.e} mm = ${L(`${2 * a.e} mm`)}`, tausche(bild({ endlagen: true, hub: '?' }), ['?', String(2 * a.e)])],
      ['d) Der Weg der Bewegung: <b>Passfeder – Exzenterwelle – Koppel – Schwinghebel</b>. Danach nimmt die Schwingwelle den Siebarm mit.', () => B.schnittAA({ nummern: [10, 18, 4, 5, 6, 8, 9] })],
      ['e) Der Hebel kehrt in jeder Endlage um. Darum <b>dreht die Schwingwelle nur hin und her</b>.', bild({ endlagen: true, e: false })],
      [`Kontrolle: Übersetzung ${a.d2} : ${a.d1} = ${fmt(a.d2 / a.d1)}. Und ${fmt(n2)} · ${fmt(a.d2 / a.d1)} gibt wieder ${fmt(a.n1)}.`, bild()],
    ]);
  },
  mzl11: (p) => {
    const z = AUSZUG[p.i].map(B.zeile), e = z.filter((x) => !x.norm), LG = lagerImAuszug(p.i), l = LG.reduce((s, x) => s + x.menge, 0);
    const bild = (rahmen?: number[]) => () => B.stueckliste(z, { kreuz: p.kr, rahmen, kopf: p.kr === 1 ? 'Schwinggetriebe|310 100|Blatt 2 von 2' : 'Schwinggetriebe|310 200|Blatt 1 von 1' });
    return E([
      [gegGes(`Stückliste für 1 Getriebe, ${p.g} Getriebe bauen`, 'Eigenteile, Wälzlager, Ort der Stückliste'), bild()],
      [`a) Eine Sachnummer haben alle Teile. Bei Eigenteilen steht in der Benennung keine Norm. Das sind <b>${e.length}</b> Positionen.`, bild(e.map((x) => x.pos))],
      [`b) Alle Zeilen mit «lager DIN» suchen und die Menge lesen: ${LG.map((x) => x.menge).join(' + ')} = ${l} Lager für ein Getriebe.`, bild(LG.map((x) => x.pos))],
      [`Für ${p.g} Getriebe: ${l} · ${p.g} = <b>${l * p.g} Stück</b>`, bild(LG.map((x) => x.pos))],
      [p.kr === 1 ? 'c) Das Kreuz steht bei «gleicher Nr.». Die Nummer 310 100 ist dieselbe wie bei der Zeichnung: <b>eigenes Blatt, gleiche Nummer</b>.' : 'c) Das Kreuz steht bei «anderer Nr.». Die Stückliste heisst 310 200, die Zeichnung 310 100: <b>eigenes Blatt, andere Nummer</b>.', hebe(bild(), /Zeichnungs-Nr/)],
      ['d) Der Kopf steht unten, die kleinste Nummer gleich darüber. Neue Teile schreibt man <b>oben</b> an, ohne die alten zu verschieben.', bild([Math.min(...z.map((x) => x.pos))])],
      [`e) Normteile kauft man nach der Bezeichnung. Position ${z.find((x) => x.norm)!.pos} braucht kein eigenes Blatt.`, bild([z.find((x) => x.norm)!.pos])],
    ]);
  },
  mzl12: () => E([
    ['Vergleiche Stift 22 und Schraube 23. Der Stift liegt überall an. Um die Schraube ist im Deckel ein Spalt.', () => B.stiftDetail({ text: false })],
    ['Schrauben pressen nur zusammen. Wegen des Spiels könnte sich der Deckel verschieben. <b>Die Stifte legen seine Lage fest.</b>', dazu(() => B.stiftDetail({ text: false }), (s) => { B.pos(s, 440, 355, 'Spiel', 440, 270, B.ORANGE); })],
    ['Die Angabe nennt zwei Positionen: 1 und 2 werden <b>gemeinsam gebohrt</b>. Nur so fluchten die Löcher genau.', () => B.stiftDetail({ nummern: false })],
    ['Reihenfolge: <b>ausrichten, verschrauben, bohren, ausreiben</b>. Dann den Stift eintreiben.', () => B.stiftDetail()],
    ['Darum steht das auf der Gruppenzeichnung. In den Einzelteilen gibt es diese Löcher noch nicht.', () => B.vorderansicht({ nummern: [1] })],
  ]),
  mzl13: (p) => {
    const t = p.t as R[], tx = (n: number) => Object.fromEntries(t.map((x, i) => [x, i < n ? String(B.RTEIL[x].pos) : 'ABCD'[i]]));
    return E([
      ['Zuerst die Stückliste lesen: 1 bis 4 sind Eigenteile, 5 bis 9 Normteile. Dann jedes Teil im Bild ansehen.', () => B.laufrolle({ texte: tx(0), farbe: B.ORANGE, rahmen: [5, 6, 7, 8, 9] })],
      ...t.map((x, i) => [`${'ABCD'[i]}: ${B.RTEIL[x].merk} Das ist die Position <b>${B.RTEIL[x].pos}</b>, ${B.RTEIL[x].name}.`, () => B.laufrolle({ texte: tx(i + 1), hebe: [x], rahmen: [B.RTEIL[x].pos] })] as [string, () => SVGSVGElement]),
      ['Kontrolle: Stimmt auch die Menge? Nur das Rillenkugellager kommt zweimal vor.', () => B.laufrolle({ texte: Object.fromEntries(B.RTEILE.map((x) => [x, String(B.RTEIL[x].pos)])) })],
    ]);
  },
  mzl14: (p) => {
    const m = falscheNummern(p.i), k = TAUSCH[p.i];
    const tx = (n: number) => Object.fromEntries(B.RTEILE.map((x) => { const j = k.indexOf(x); return [x, String(j >= 0 && j < n ? B.RTEIL[x].pos : m[x])]; }));
    return E([
      ['Geh Nummer für Nummer durch. Frage immer: Was zeigt das Bild? Was steht in der Stückliste?', () => B.laufrolle({ texte: tx(0) })],
      ...k.map((x, i) => [`Die ${m[x]} zeigt auf ein anderes Teil: ${B.RTEIL[x].merk} Das Teil heisst ${B.RTEIL[x].name}. Richtig ist Position <b>${B.RTEIL[x].pos}</b>.`, () => B.laufrolle({ texte: tx(i + 1), hebe: [x], rahmen: [B.RTEIL[x].pos] })] as [string, () => SVGSVGElement]),
      [`b) Position 5 hat die Menge 2. Für ${p.n} Laufrollen: 2 · ${p.n} = <b>${2 * p.n} Stück</b>`, () => B.laufrolle({ texte: tx(3), hebe: ['lager'], rahmen: [5] })],
      ['c) Den Fehler melden und das Blatt ändern lassen. Die Positionsnummer verbindet Bild und Stückliste.', () => B.laufrolle({ texte: tx(3) })],
    ]);
  },
};
