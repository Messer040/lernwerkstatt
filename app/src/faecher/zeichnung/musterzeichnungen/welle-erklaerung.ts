// Bild-Erklärungen zum Paket «Welle für Motor und Achse» (mzw1 … mzw14).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { hervor } from '../zeichnungen-lesen/bilder';
import * as B from './welle-bilder';
import { BER, DET, FREI, FUNK, NUTD, REIHEN, RINGE, frCode, kette, lauf } from './welle';

const kom = B.komma;
/** Zahl mit Klammer, wenn negativ. */
const n = (x: number) => (x < 0 ? `(−${-x})` : String(x));

export const WELLE_SCHRITTE: SchrittMap = {
  mzw1: (p) => { const w = B.WELLEN[p.i], m = p.m as B.Bereich[]; return E([
    ['Ein Blatt liest man von gross nach klein: zuerst die Hauptansicht und das Schriftfeld, dann die Zusätze rundherum.', () => B.blattBild(w, m)],
    ...m.map((b, i) => [`<b>Bereich ${i + 1}:</b> ${BER[b][0]}. ${BER[b][1]}`, () => B.blattBild(w, m, i)] as [string, () => SVGSVGElement]),
    ['Eine Seitenansicht fehlt mit Absicht. Das ⌀-Zeichen bei jedem Durchmesser zeigt schon, dass die Welle rund ist.', () => B.uebersicht(w)],
  ]); },
  mzw2: (p) => { const w = B.WELLEN[p.i], m = p.m as B.Absatz[], b = (k?: B.Absatz) => () => B.uebersicht(w, { laufend: false, marken: m, rahmen: k ? [k] : [] }); return E([
    ['Jeder Absatz hat eine Aufgabe. Hinweise sind Gewinde, Toleranzklasse, Nut, Schulter und Ringnut.', b()],
    ...m.map((k, i) => [`<b>Absatz ${i + 1}: ${B.NAME[k]}.</b> ${FUNK[k]![1]}`, b(k)] as [string, () => SVGSVGElement]),
    ['Kontrolle: Lagersitze gibt es zwei, links ⌀45 m6 und rechts ⌀40 k6. Zwischen ihnen sitzt das Rad.', () => B.uebersicht(w, { laufend: false, rahmen: ['a', 'l'] })],
  ]); },
  mzw3: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w), G = B.gesamt(w), b = (...r: B.Absatz[]) => () => B.uebersicht(w, { gesamt: '(?)', rahmen: r }); return E([
    [gegGes('laufende Werte ab dem Kreis', 'drei Längen und die Gesamtlänge'), b()],
    ['Der kleine Kreis ist der Ursprung, dort ist 0. Er liegt an der linken Planfläche des Bunds. Jede Zahl ist ein Abstand vom Kreis.', dazu(b(), (s) => hervor(s, B.uebersichtX(w, 4) - 14, B.LAUF_Y - 14, 28, 28))],
    [`a) Beide Enden des Kegelsitzes liegen links vom Kreis. Also abziehen: ${v[1]} mm − ${v[2]} mm = <b>${w.k} mm</b>.`, mitZeilen(b('k'), [`l = ${v[1]} mm − ${v[2]} mm`, `l = ${w.k} mm`], { resultat: true })],
    [`b) Auch der Radsitz liegt ganz auf einer Seite: ${v[6]} mm − ${v[5]} mm = <b>${w.r} mm</b>.`, mitZeilen(b('r'), [`l = ${v[6]} mm − ${v[5]} mm`, `l = ${w.r} mm`], { resultat: true })],
    [`c) Hier liegt der Kreis dazwischen. Also zusammenzählen: ${v[3]} mm + ${v[5]} mm = <b>${w.a + w.b} mm</b>.`, mitZeilen(b('a', 'b'), [`l = ${v[3]} mm + ${v[5]} mm`, `l = ${w.a + w.b} mm`], { resultat: true })],
    [`d) Ganz links und ganz rechts: ${v[0]} mm + ${v[8]} mm = <b>${G} mm</b>.`, () => B.uebersicht(w)],
    [`Kontrolle mit allen Absätzen: ${B.ABSATZ.map((k) => w[k]).join(' + ')} = ${G} mm.`, mitZeilen(() => B.uebersicht(w), [`${B.ABSATZ.map((k) => w[k]).join(' + ')} = ${G}`])],
  ], { falle: 'Nie die Zahl am Pfeil als Absatzlänge nehmen. Nur direkt neben dem Ursprung sind beide gleich.' }); },
  mzw4: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w), st = p.st as number[], b = (k: number) => () => B.uebersicht(w, { dm: false, zahl: (i) => (st.slice(0, k).includes(i) ? String(v[i]) : null) }); return E([
    ['Suche den Kreis: Er liegt an der linken Planfläche des Bunds. Links davon sind vier Absätze, rechts davon auch vier.', dazu(b(0), (s) => hervor(s, B.uebersichtX(w, 4) - 14, B.LAUF_Y - 14, 28, 28))],
    ...st.map((i, k) => [`Vom Kreis nach ${i < 4 ? 'links' : 'rechts'} zusammenzählen: ${kette(w, i)} = <b>${v[i]} mm</b>.`, b(k + 1)] as [string, () => SVGSVGElement]),
    ['Die übrig gebliebene Zahl ist nur die Länge eines Absatzes. Kontrolle: Nach aussen werden die Werte immer grösser.', () => B.uebersicht(w, { dm: false })],
  ]); },
  mzw5: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w), d = B.kegelKlein(40, w.k), a = fmt(B.halberWinkel(), 2); return E([
    [gegGes('D = 40 mm, C = 1:10, laufende Werte', 'L, d und α/2'), () => B.kegelBild(w)],
    [`a) Die Kegellänge liegt zwischen den Werten ${v[1]} und ${v[2]}: L = ${v[1]} mm − ${v[2]} mm = <b>${w.k} mm</b>.`, () => B.kegelBild(w, { laenge: `L = ${w.k}` })],
    ['1:10 heisst: Auf 10 mm Länge wird der Durchmesser um 1 mm kleiner. Die Spitze des Symbols zeigt zum kleinen Ende.', hebe(() => B.kegelBild(w, { laenge: `L = ${w.k}` }), '1:10')],
    [`b) d = 40 mm − ${w.k} mm : 10 = <b>${kom(d)} mm</b>.`, mitZeilen(() => B.kegelBild(w, { klein: `(⌀${kom(d)})`, laenge: `L = ${w.k}` }), [`d = 40 mm − ${w.k} mm : 10`, `d = ${kom(d)} mm`], { resultat: true })],
    [`c) Auf einer Seite ist die Steigung halb so gross: tan(α/2) = 1 : 20 = 0,05. Also α/2 = <b>${a}°</b>, das sind 2°51′45″.`, mitZeilen(() => B.kegelBild(w, { klein: `(⌀${kom(d)})`, dreieck: true }), ['tan(α/2) = 1 : 20 = 0,05', `α/2 = ${a}°`], { resultat: true })],
    ['d) Kasten = theoretisch genau. Wie weit der Mantel abweichen darf, steht im Rahmen: Flächenprofil 0,05 zu A-B und C.', hebe(() => B.kegelBild(w, { klein: `(⌀${kom(d)})` }), '1:10', '⌀40', '0,05')],
    [`e) Klammer = Hilfsmass. Kontrolle: (40 − ${kom(d)}) : ${w.k} = 0,1, also 1:10.`, hebe(() => B.kegelBild(w, { klein: `(⌀${kom(d)})` }), `(⌀${kom(d)})`)],
  ]); },
  mzw6: () => E([
    [gegGes('D = 18 mm, d = 13 mm, α = 60°, Tiefen 8, 20 und 29 mm', 'Tiefe des Kegels, Unterschied der Tiefen'), () => B.zentrierBild()],
    ['a) Genormte Zentrierungen schreibt man kurz an, z. B. ISO 6411-A 4/8,5. Hier gibt es eigene Masse und ein Gewinde M12. Darum ist alles bemasst.', hebe(() => B.zentrierBild(), 'M12', '⌀13', '⌀18')],
    ['b) Betrachte eine Seite: Höhe (18 mm − 13 mm) : 2 = 2,5 mm. Der Winkel zur Achse ist die Hälfte von 60°, also 30°.', () => B.zentrierBild({ dreieck: true })],
    ['t = 2,5 mm : tan 30° = <b>4,33 mm</b>.', mitZeilen(() => B.zentrierBild({ dreieck: true, tiefe: '4,33' }), ['t = 2,5 mm : tan 30°', 't = 4,33 mm'], { resultat: true })],
    ['c) Beide Tiefen zählen ab der Stirnfläche: 29 mm − 20 mm = <b>9 mm</b>. Diesen Auslauf braucht der Gewindebohrer.', hebe(() => B.zentrierBild(), '29', '20 ±1')],
    ['d) Volle Wellen zeichnet man längs ungeschnitten. Die Freihandlinie begrenzt den Teilschnitt rund um die Bohrung.', mitZeilen(() => B.zentrierBild(), ['schraffiert = Teilschnitt'])],
  ]),
  mzw7: (p) => { const l = p.l as number, b = (m?: 'b' | 'h' | 'l') => () => B.nutBild(l, { marke: m }); return E([
    [gegGes(`Nut 14 H9, h = 5,5 +0,2/0, Länge ${l} mm, Welle ⌀50`, 'Tiefe, Restmass, tragende Länge, Höchstspiel'), b()],
    ['Von oben sieht man Breite und runde Enden. In der Ansicht ist der Nutgrund verdeckt, darum die Strichlinie. So bleibt das Bild lesbar.', () => B.nutBild(l, { feder: true })],
    ['a) Grösste Tiefe: 5,5 mm + 0,2 mm = <b>5,7 mm</b>.', mitZeilen(b('h'), ['5,5 mm + 0,2 mm = 5,7 mm'], { resultat: true })],
    ['b) Restmass bis zur Gegenseite: 50 mm − 5,5 mm = <b>44,5 mm</b>. Die Nut ist nur auf einer Seite.', mitZeilen(b('h'), ['50 mm − 5,5 mm = 44,5 mm'], { resultat: true })],
    [`c) Die runden Enden tragen nicht. Zwei Halbkreise zusammen sind 14 mm lang: ${l} mm − 14 mm = <b>${l - NUTD.b} mm</b>.`, mitZeilen(b('l'), [`l_tr = ${l} mm − 14 mm = ${l - NUTD.b} mm`], { resultat: true })],
    ['d) Grösste Nut 14,043 mm, kleinste Feder 13,957 mm. Höchstspiel = 0,086 mm = <b>86 µm</b>.', mitZeilen(b('b'), ['14,043 mm − 13,957 mm = 0,086 mm'], { resultat: true })],
    ['e) Mindestspiel ist 14,000 mm − 14,000 mm = 0. Die Feder lässt sich leicht einlegen. Bei P9 wäre die Nut enger und die Feder fest.', hebe(b(), '14 H9')],
    ['f) Drei Striche = Symmetrie. Die Mittelebene der Nut liegt mittig zur Achse A-B.', hebe(b(), 'A-B', '0,05')],
  ]); },
  mzw8: (p) => { const w = B.WELLEN[p.i]; return E([
    [gegGes('Zylinder ⌀0,03 mm um die Achse A-B', 'Toleranzrahmen und grösster Versatz'), () => B.gpsBild(w, { koax: 'frage' })],
    ['A und B stehen in Verlängerung der Masslinien. Gemeint sind also die Achsen der Lagersitze, nicht die Mantelflächen.', () => B.gpsBild(w, { koax: 'frage', rahmen: 'ab' })],
    ['Beide zusammen geben eine gemeinsame Achse: A-B in einem Feld. Um sie dreht die Welle in den Lagern.', () => B.gpsBild(w, { koax: 'frage', achse: true })],
    ['a) Feld 1: Koaxialität, zwei Kreise ineinander. Feld 2: ⌀0,03, weil die Zone ein Zylinder ist. Feld 3: A-B.', () => B.gpsBild(w, { koax: 'ganz', rahmen: 'koax' })],
    ['b) 0,03 ist der Durchmesser der Zone. Die Achse darf höchstens um den Radius daneben liegen: 0,03 mm : 2 = <b>0,015 mm</b>.', mitZeilen(() => B.gpsBild(w, { koax: 'ganz' }), ['e_max = 0,03 mm : 2 = 0,015 mm'], { resultat: true })],
    ['c) Kontrolle: Der Bezug folgt der Funktion. Die Lager führen die Welle, nicht die Spitzen der Drehmaschine.', () => B.gpsBild(w, { koax: 'ganz', achse: true })],
  ]); },
  mzw9: (p) => { const w = B.WELLEN[p.i], r = REIHEN[p.r], L = lauf(r), mx = Math.max(...r.map((x) => x[1])), mn = Math.min(...r.map((x) => x[0])), b = () => B.gpsBild(w, { gesamtlauf: true }); return E([
    [gegGes('drei Messreihen, t = 0,05 mm = 50 µm', 'einfacher Lauf, Gesamtlauf und Urteil'), b],
    ['Der Rahmen hat einen Doppelpfeil: Gesamtlauf. Die Messuhr wandert über die ganze Fläche, ohne neues Nullstellen. Bei der Koaxialität geht es um die Achse, beim Lauf um die Oberfläche.', () => B.gpsBild(w, { gesamtlauf: true, rahmen: 'gesamtlauf' })],
    [`a) Pro Stelle: grösster minus kleinster Wert. ${r.map(([a, c]) => `${c} − ${n(a)} = ${c - a}`).join('; ')}. Grösster Wert: <b>${L.einfach} µm</b>.`, mitZeilen(b, r.map(([a, c], i) => `Stelle ${i + 1}: ${c - a} µm`))],
    [`b) Alle Stellen zusammen: ${mx} − ${n(mn)} = <b>${L.gesamt} µm</b>.`, mitZeilen(b, [`${mx} − ${n(mn)} = ${L.gesamt} µm`], { resultat: true })],
    [`c) Erlaubt sind 50 µm. ${L.gesamt} µm ${L.gesamt <= 50 ? 'ist nicht grösser: gut' : 'ist grösser: nicht gut'}. Der einfache Lauf allein würde nicht genügen.`, hebe(b, '0,05')],
    ['d) Zwei Hinweislinien, zwei Flächen: Bund ⌀60 und Dichtsitz ⌀48. Beide müssen den Wert einhalten.', dazu(b, (s) => { hervor(s, B.uebersichtX(w, 4) - 3, 102, w.b * 2 + 6, 136); hervor(s, B.uebersichtX(w, 6) - 3, 116, w.e * 2 + 6, 108); })],
  ]); },
  mzw10: (p) => { const r = RINGE[p.i], a = r.B + r.s, t = (r.d - r.d2) / 2, q = r.l - a, ok = q >= r.n; return E([
    [gegGes(`B = ${r.B} mm, s = ${kom(r.s)} mm, d_1 = ${r.d} mm, d_2 = ${kom(r.d2)} mm, l = ${r.l} mm`.replace(/_(\d)/g, '<sub>$1</sub>'), 'a, t, n'), () => B.ringBild(r, { teile: false })],
    ['Folge der Kraft: Die Schulter hält links. Rechts drückt das Lager auf den Ring und der Ring auf die äussere Nutwand.', () => B.ringBild(r, { wand: true })],
    [`a) Zwischen Schulter und dieser Wand liegen Lager und Ring: ${r.B} mm + ${kom(r.s)} mm = <b>${kom(a)} mm</b>.`, mitZeilen(() => B.ringBild(r, { wand: true, a: kom(a) }), [`a = ${r.B} mm + ${kom(r.s)} mm`, `a = ${kom(a)} mm`], { resultat: true })],
    [`b) Die Nut ist rundum gleich tief: (${r.d} mm − ${kom(r.d2)} mm) : 2 = <b>${kom(t)} mm</b>.`, mitZeilen(() => B.ringBild(r, { teile: false, a: kom(a) }), [`t = (${r.d} mm − ${kom(r.d2)} mm) : 2 = ${kom(t)} mm`], { resultat: true })],
    [`c) Der Rest bis zum Wellenende: ${r.l} mm − ${kom(a)} mm = <b>${kom(q)} mm</b>.`, () => B.ringBild(r, { a: kom(a), n: `n = ${kom(q)}` })],
    [`d) Nötig sind ${kom(r.n)} mm. ${kom(q)} mm ${ok ? 'genügt' : 'ist zu wenig: Der Rand kann ausbrechen. Lösung: Lagersitz länger machen'}.`, mitZeilen(() => B.ringBild(r, { a: kom(a), n: `n = ${kom(q)}` }), [`${kom(q)} mm ${ok ? '≥' : '<'} ${kom(r.n)} mm`], { resultat: true })],
    ['e) An der äusseren Nutwand stützt sich der Ring ab. Darum bemasst man bis dorthin und gibt eine kleine Plus-Toleranz.', () => B.ringBild(r, { a: `${kom(a)}`, wand: true, n: `n = ${kom(q)}` })],
  ]); },
  mzw11: (p) => { const w = B.WELLEN[p.i], q = p.q as B.Det[], br = fmt(B.einstichBreite(p.R, p.t), 1), b = (o: object = {}) => () => B.einzelheiten(w, q, { R: p.R, t: p.t, ...o }); return E([
    [gegGes(`R = ${p.R} mm, t = ${kom(p.t)} mm, drei Bilder`, 'Zuordnung und Breite b'), b()],
    ...(['X', 'Y', 'Z'] as B.Det[]).map((d) => [`<b>${d} = Bild ${q.indexOf(d) + 1}:</b> ${DET[d][0]}. ${DET[d][1]}`, b({ hebe: d, namen: true })] as [string, () => SVGSVGElement]),
    [`d) Vom Mittelpunkt bis zur Oberfläche sind es ${p.R} mm − ${kom(p.t)} mm = ${kom(p.R - p.t)} mm. Das ist eine kurze Seite, R ist die lange Seite.`, mitZeilen(b({ namen: true }), [`R − t = ${kom(p.R - p.t)} mm`])],
    [`Halbe Breite: √(${p.R}² − ${kom(p.R - p.t)}²) = ${fmt(B.einstichBreite(p.R, p.t) / 2, 2)} mm. Mal 2 gibt <b>${br} mm</b>.`, b({ namen: true, breite: `(${br})` })],
    [`Kontrolle: ${br} mm ist viel breiter als tief. Das passt zum flachen Einstich im Bild.`, hebe(b({ namen: true, breite: `(${br})` }), `(${br})`, kom(p.t))],
  ]); },
  mzw12: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w), o = B.fehlerOrt(w), f = () => B.fehlerBild(w, true), z = (k: string, b: number, h: number) => dazu(f, (s) => hervor(s, o[k][0] - b / 2, o[k][1] - h / 2, b, h)); return E([
    ['Gehe der Reihe nach: zuerst die Durchmesser, dann die Toleranzrahmen, zuletzt die Längen.', f],
    ['Dichtsitz: H7 mit Grossbuchstabe gehört zu einer Bohrung. Die Welle ist ein Aussenteil, also <b>⌀48 h7</b>.', z('d46', 34, 92)],
    ['Toleranzrahmen: Die Zone um die Achse soll ein Zylinder sein. Dafür braucht es das ⌀-Zeichen: <b>⌀0,03</b>.', z('koax', 44, 38)],
    [`Längen: Nach ${v[6]} kommt ${w.e}. Werte ab dem Ursprung müssen aber wachsen. Richtig: ${kette(w, 7)} = <b>${v[7]} mm</b>.`, z('z7', 28, 48)],
    ['So ist das Blatt richtig. Die Bezüge A und B und die anderen Passungen waren in Ordnung.', () => B.fehlerBild(w, false)],
  ]); },
  mzw13: (p) => { const a = B.ACHSEN[p.i], M = B.achsMasse(a), t = kom((a.D - a.sw) / 2); return E([
    [gegGes(`Gesamtlänge ${M.gesamt}, Mass ${M.mitte} ±0,1, dazu ${M.rechts}, ${a.h}, ${a.r} (mm), D = ${a.D} mm, SW = ${a.sw} mm`, 'drei Längen und die Frästiefe'), () => B.achseBild(a)],
    [`a) Von der Gesamtlänge gehen das mittlere Stück und der rechte Zapfen weg: ${M.gesamt} mm − ${M.mitte} mm − ${a.r} mm = <b>${a.l} mm</b>.`, () => B.achseBild(a, { rahmen: 'l', links: `(${a.l})` })],
    [`b) Bund: ${M.rechts} mm − ${a.h} mm − ${a.r} mm = <b>${a.b} mm</b>.`, mitZeilen(() => B.achseBild(a, { rahmen: 'b', links: `(${a.l})` }), [`${M.rechts} mm − ${a.h} mm − ${a.r} mm = ${a.b} mm`], { resultat: true })],
    [`c) Schlüsselteil: ${M.mitte} mm − ${a.h} mm − ${a.b} mm = <b>${a.s} mm</b>.`, mitZeilen(() => B.achseBild(a, { rahmen: 's', links: `(${a.l})` }), [`${M.mitte} mm − ${a.h} mm − ${a.b} mm = ${a.s} mm`], { resultat: true })],
    [`d) Zwei Flächen sind angefräst. Pro Seite: (${a.D} mm − ${a.sw} mm) : 2 = <b>${t} mm</b>.`, mitZeilen(() => B.achseBild(a, { rahmen: 'sw', links: `(${a.l})` }), [`t = (${a.D} mm − ${a.sw} mm) : 2 = ${t} mm`], { resultat: true })],
    [`e) ${M.mitte} liegt zwischen zwei Schultern, an denen Nachbarteile anliegen. Ein Funktionsmass bemasst man direkt.`, hebe(() => B.achseBild(a, { links: `(${a.l})` }), `${M.mitte} ±0,1`)],
    [`Kontrolle: ${a.l} + ${a.s} + ${a.h} + ${a.b} + ${a.r} = ${M.gesamt} mm.`, mitZeilen(() => B.achseBild(a, { links: `(${a.l})` }), [`${a.l} + ${a.s} + ${a.h} + ${a.b} + ${a.r} = ${M.gesamt}`])],
  ]); },
  mzw14: (p) => { const f = FREI[p.i], F = f.form === 'F', g = kom(f.d - 2 * f.t1), b = (o: object = {}) => () => B.freistichBild(f, o); return E([
    [gegGes(`d = ${f.d} mm, R${kom(f.r)}, Tiefe ${kom(f.t1)} mm`, 'Kurzbezeichnung und Durchmesser im Grund'), b()],
    [F ? 'Der Freistich geht in zwei Flächen hinein: in den Zylinder und in die Planfläche. Das ist <b>Form F</b>.' : 'Der Freistich geht nur in den Zylinder hinein. Die Planfläche bleibt gerade. Das ist <b>Form E</b>.', b({ zyl: true, plan: F })],
    [`a) Nach der Form kommt Radius × Tiefe, also ${kom(f.r)}×${kom(f.t1)}: <b>${frCode(f.form, f.r, f.t1)}</b>.`, hebe(b(), `R${kom(f.r)}`, kom(f.t1))],
    [`b) Die Tiefe zählt auf beiden Seiten: ${f.d} mm − 2 · ${kom(f.t1)} mm = <b>${g} mm</b>.`, mitZeilen(b({ grund: true }), [`${f.d} mm − 2 · ${kom(f.t1)} mm = ${g} mm`], { resultat: true })],
    [F ? 'c) Die Schleifscheibe braucht an beiden Flächen Auslauf. Darum Form F.' : 'c) Nur der Zylinder wird geschliffen. Dafür reicht der Auslauf von Form E.', b({ zyl: true, plan: F, grund: true })],
  ]); },
};
