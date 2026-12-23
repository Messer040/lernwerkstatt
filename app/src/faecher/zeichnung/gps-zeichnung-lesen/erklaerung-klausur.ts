// Bild-Erklärung «Probeklausur GPS»: gpk1 bis gpk10.
import type { SchrittMap } from '../../../core/erklaerung';
import { ARTEN, SYMBOLE, z, type Art, type SymId } from '../../../core/gps';
import { E, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { nr, paar, ring } from '../bemassung/erklaerung-bilder';
import { aufnahme321, freiheitsgrade, type FG } from '../bezuege/bilder';
import { mmvs, tZulM } from '../gps-material/aufgaben';
import { einfacherLauf, gesamtLauf, neigungsAbweichung, spann, zulWinkelfehler } from '../gps-richtung-ort/rechnen';
import {
  C, FL, achse, achseOderFlaeche, antworten, aufgabe, bild, bolzenHuelle, czSz, el, flaechenZone, groesseOderStufe, hoehenZone, kante, linie, masslinie, mitte, posBild, rahmenGross, rahmenPaar, stapel, strahl, strich, symPaar, symReihe, tab, winkelFehler, wort,
  type Bild,
} from './erklaerung-bilder';
import { massSchritt } from './erklaerung-lesen';

const h = (n: number) => fmt(n / 100, 3);
const f2 = (n: number) => (n / 100).toFixed(2).replace('.', ',');
const hs = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + f2(Math.abs(n));
const grund = (id: string) => (p: unknown): Bild => () => aufgabe(id).draw!(p as never);
const loesung = (id: string) => (p: unknown): Bild => () => aufgabe(id).loesungsbild!(p as never);

/** Merksatz zum Zeichen, ähnlichstes Zeichen und der Unterschied. */
const ZEICHEN: Record<SymId, [string, SymId, string]> = {
  geradheit: ['Du siehst eine einzelne gerade Linie. Genau das wird geprüft', 'ebenheit', 'prüft eine ganze Fläche, darum ein Viereck'],
  ebenheit: ['Du siehst eine schräg gezeichnete Fläche. Geprüft wird, ob sie eben ist', 'geradheit', 'prüft nur eine Linie, darum ein Strich'],
  rundheit: ['Du siehst einen Kreis ohne etwas daneben. Geprüft wird jeder einzelne Querschnitt', 'zylinderform', 'hat zwei Striche dazu und prüft den ganzen Mantel'],
  zylinderform: ['Du siehst einen Kreis zwischen zwei Strichen, wie ein liegendes Rohr. Geprüft wird der ganze Mantel', 'rundheit', 'ist nur der Kreis und prüft einzelne Querschnitte'],
  linienprofil: ['Du siehst einen offenen Bogen, also eine Linie. Geprüft wird eine geschwungene Linie', 'flaechenprofil', 'ist unten geschlossen und prüft die ganze Fläche'],
  flaechenprofil: ['Du siehst einen geschlossenen Bogen, also eine Fläche. Geprüft wird eine geschwungene Fläche', 'linienprofil', 'ist unten offen und prüft nur eine Linie'],
  parallelitaet: ['Du siehst zwei Striche in gleicher Richtung. Geprüft wird, ob etwas parallel zum Bezug läuft', 'rechtwinkligkeit', 'hat einen Strich, der auf dem anderen steht'],
  rechtwinkligkeit: ['Du siehst einen Strich, der senkrecht auf einem anderen steht. Geprüft werden 90° zum Bezug', 'neigung', 'zeigt einen spitzen Winkel und gilt für andere Winkel'],
  neigung: ['Du siehst einen spitzen Winkel. Geprüft wird ein Winkel, der nicht 0° oder 90° ist', 'rechtwinkligkeit', 'steht genau senkrecht und gilt nur für 90°'],
  position: ['Du siehst ein Fadenkreuz wie beim Zielen. Geprüft wird, ob etwas am genauen Ort sitzt', 'koaxialitaet', 'hat zwei Kreise und verlangt die gleiche Achse'],
  koaxialitaet: ['Du siehst zwei Kreise mit gleicher Mitte. Geprüft wird, ob zwei Achsen aufeinander liegen', 'position', 'hat ein Kreuz und meint einen Ort aus Massen'],
  symmetrie: ['Du siehst drei Striche, der mittlere liegt genau zwischen den anderen. Geprüft wird die Mitte', 'parallelitaet', 'hat nur zwei Striche und meint die Richtung'],
  lauf: ['Du siehst einen Pfeil, wie der Zeiger der Messuhr. Geprüft wird jede Messstelle einzeln', 'gesamtlauf', 'hat zwei Pfeile und nimmt alle Stellen zusammen'],
  gesamtlauf: ['Du siehst zwei Pfeile: Drehen und Verschieben. Geprüft wird die ganze Fläche', 'lauf', 'hat nur einen Pfeil und prüft jede Stelle einzeln'],
};
const KURZ: Partial<Record<SymId, string>> = { zylinderform: 'Zylindrizität', rechtwinkligkeit: 'Rechtw.', neigung: 'Neigungsw.' };
const ART_SATZ: Record<Art, string> = {
  form: 'Sie schaut nur auf das Element selbst: Ist es gerade, eben oder rund?', profil: 'Sie vergleicht eine geschwungene Form mit der idealen Form.', richtung: 'Sie fragt nach einem Winkel zum Bezug, nicht nach dem Ort.',
  ort: 'Sie fragt, wo das Element liegt, nicht nur wie es steht.', lauf: 'Das Teil dreht sich, die Messuhr zeigt den Ausschlag.',
};

/** Tabelle der Messuhr mit gelben Feldern. */
const mess = (w: number[][], gelb: [number, number][] = []): Bild => tab([120, 120, 120, 120, 120], [['Stelle', '0°', '90°', '180°', '270°'], ...w.map((r, i) => [String(i + 1), ...r.map(hs)])], gelb);
/** Keil im Schnitt: Grenze an einem Masswert t zeigen. */
const vergleich = (wert: string, a: number, grenze: string, b: number): Bild => bild(150, 'Vergleich mit der Toleranz', (s) => {
  const k = 440 / Math.max(a, b), gut = a <= b + 1e-9;
  s.append(el('rect', { x: 40, y: 20, width: b * k, height: 34, fill: '#cfe4f7', stroke: C.L }), el('rect', { x: 40, y: 76, width: a * k, height: 34, fill: gut ? C.M : '#d32f2f', 'fill-opacity': 0.6 }));
  wort(s, 50, 43, `erlaubt ${grenze}`, { fill: C.INK, 'font-weight': 600 }); wort(s, 50, 136, `gemessen ${wert}`, { fill: C.INK, 'font-weight': 600 });
  linie(s, 40 + b * k, 12, 40 + b * k, 118, 2.4);
});

// ---------- Bilder zu «Richtig oder falsch» ----------
const verwechsel: Bild = tab([150, 220], [['Buchstabe', 'sieht aus wie'], ['I', '1'], ['O', '0'], ['Q', 'O oder 0'], ['X', 'Kreuz oder mal']]);
const abc: Bild = bild(110, 'Bezugsbuchstaben', (s) => 'ABCDEFGH'.split('').forEach((b, i) => { s.append(el('rect', { x: 32 + i * 74, y: 26, width: 50, height: 50, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 })); mitte(s, 57 + i * 74, 60, b, { 'font-size': 26 }); }));
const maulweite: Bild = paar(
  { t: 'Grössenmass', gut: true, z: (s) => { kante(s, 'M100,40 H280 V120 H100 Z'); achse(s, 86, 80, 294, 80); linie(s, 97, 40, 52, 40); linie(s, 97, 120, 52, 120); masslinie(s, 60, 40, 60, 120); wort(s, 12, 86, '⌀', { fill: C.L, 'font-size': 26 }); } },
  { t: 'Stufe', gut: false, z: (s) => { kante(s, 'M40,120 V70 H150 V30 H270 V120 Z'); linie(s, 40, 124, 40, 156); linie(s, 150, 124, 150, 156); masslinie(s, 40, 148, 150, 148); mitte(s, 95, 142, 'keine Hülle', { fill: C.L }); } }, 165);
const zonen: Bild = paar(
  { t: 'mit ⌀', z: (s) => { s.append(el('path', { d: 'M60,50 H240 A14 36 0 0 1 240,122 H60 Z', fill: '#f8d9c4', stroke: C.V, 'stroke-width': 2 }), el('ellipse', { cx: 60, cy: 86, rx: 14, ry: 36, fill: '#fff', stroke: C.V, 'stroke-width': 2 })); achse(s, 36, 86, 276, 86); mitte(s, 152, 154, 'Zylinder', { fill: C.V }); } },
  { t: 'ohne ⌀', z: (s) => { for (const y of [48, 104]) s.append(el('polygon', { points: `40,${y + 20} 200,${y + 20} 262,${y - 10} 102,${y - 10}`, fill: '#f8d9c4', stroke: C.V, 'stroke-width': 2 })); mitte(s, 152, 154, 'zwei Ebenen', { fill: C.V }); } }, 165);
const ted: Bild = paar(
  { t: 'normales Mass', z: (s) => { linie(s, 60, 50, 60, 120); linie(s, 250, 50, 250, 120); masslinie(s, 60, 100, 250, 100); mitte(s, 155, 90, '40', { fill: C.L, 'font-size': 24 }); mitte(s, 155, 140, '±0,3 aus der Tabelle'); } },
  { t: 'im Rechteck', z: (s) => { linie(s, 60, 50, 60, 120); linie(s, 250, 50, 250, 120); masslinie(s, 60, 100, 250, 100); s.append(el('rect', { x: 132, y: 82, width: 46, height: 34, fill: '#fff', stroke: C.INK })); mitte(s, 155, 107, '40', { fill: C.INK, 'font-size': 24 }); mitte(s, 155, 148, 'kein ±'); } }, 165);
const laufVergleich = [0, 1, 2, 4, 5];

const AUSSAGE: { t: string; b: Bild; u: string; ub: Bild }[] = [
  { t: 'Ein Buchstabe im Bezugskästchen muss klar lesbar sein. Schau, womit man I, O, Q und X verwechseln kann.', b: verwechsel, u: 'Diese vier lässt man darum weg. A, B, C und so weiter sind eindeutig.', ub: abc },
  { t: 'Das ganze Element muss zwischen den zwei Ebenen liegen. Ist es krumm, stösst es an. Die Zone begrenzt also Richtung und Form.', b: flaechenZone('parallel', '0,1'), u: 'Eine Fläche mit Parallelität 0,1 kann höchstens 0,1 uneben sein. Eine zusätzliche Ebenheit braucht es nur, wenn sie feiner sein soll.', ub: rahmenGross(z('parallelitaet', '0,1', ['A']), ['Richtung', 'und Form', 'Bezug']) },
  { t: 'Die Hülle ist ein perfekter Zylinder oder ein perfekter Spalt. Den gibt es nur, wo du ein Mass von beiden Seiten fassen kannst.', b: maulweite, u: 'Bei einer Stufe schauen beide Flächen auf die gleiche Seite. Dort gibt es keine Hülle, also auch kein Ⓔ.', ub: groesseOderStufe },
  { t: 'Das ⌀ vor dem Wert beschreibt die Form der Zone, nicht die Bohrung. Rund heisst hier Zylinder.', b: zonen, u: 'Fehlt das ⌀, wird aus dem Zylinder eine flache Zone. Bei der Koaxialität darf das ⌀ darum nie fehlen.', ub: rahmenPaar(z('koaxialitaet', '0,03', ['A']), z('koaxialitaet', '0,03', ['A'], { zone: '⌀' })) },
  { t: 'Ein Mass ohne ± bekommt die Allgemeintoleranz. Das Rechteck sagt aber: Dieses Mass ist perfekt genau gemeint.', b: ted, u: 'Ein perfektes Mass hat kein ±. Wie weit das Teil abweichen darf, steht im Toleranzrahmen daneben.', ub: rahmenGross(z('position', '0,1', ['A', 'B'], { zone: '⌀' }), ['', 'das gilt', '', '']) },
  { t: 'Ⓜ gibt einen Bonus: Ist der Bolzen dünner, darf er schiefer stehen. Dünner als das Mindestmass darf er trotzdem nie sein.', b: bolzenHuelle('dünn', 'fest', true), u: 'Der Bonus geht nur an die Geometrie. «Auch die Masstoleranz» stimmt also nicht.', ub: stapel([[10, 't im Rahmen'], [8, 'Bonus vom Mass']], 'erlaubte Abweichung der Achse') },
  { t: 'Prüfst du eine Platte auf Ebenheit, brauchst du nur diese eine Fläche. Es gibt keinen Partner zum Vergleichen.', b: symReihe(['geradheit', 'ebenheit', 'rundheit', 'zylinderform'], ['Geradheit', 'Ebenheit', 'Rundheit', 'Zylindrizität'], 'ebenheit', 'Formtoleranzen'), u: 'Das Wort «immer» ist falsch. Bei Form gilt: nie ein Bezug.', ub: rahmenPaar(z('ebenheit', '0,05', ['A']), z('ebenheit', '0,05')) },
  { t: 'Der Einfache Lauf nimmt jede Messstelle allein. Der Gesamtlauf nimmt alle Werte zusammen, vom kleinsten bis zum grössten.', b: strahl(laufVergleich, 'Gesamtlauf: alle Stellen'), u: 'Mit mehr Werten kann der Abstand nur gleich bleiben oder wachsen. Es ist also genau umgekehrt.', ub: strahl(laufVergleich.slice(0, 3), 'Einfacher Lauf: eine Stelle') },
];

const SPERRT: FG[][] = [['tz', 'rx', 'ry'], ['ty', 'rz'], ['tx']];

export const KLAUSUR_SCHRITTE: SchrittMap = {
  gpk1: (p) => {
    const s = p.s as SymId, S0 = SYMBOLE[s], a = antworten('gpk1', p), [satz, nah, diff] = ZEICHEN[s], reihe = (Object.keys(SYMBOLE) as SymId[]).filter((x) => SYMBOLE[x].art === S0.art), kurz = (x: SymId) => KURZ[x] ?? SYMBOLE[x].n;
    const bz = S0.bezug, r = z(s, '0,1', bz === 'nie' ? [] : ['A'], s === 'koaxialitaet' ? { zone: '⌀' } : {});
    return E([
      ['Die Zeichen sind kleine Bilder. Frag dich: Sehe ich eine Linie, eine Fläche, einen Kreis, einen Winkel oder einen Pfeil?', grund('gpk1')(p)],
      [`a) ${satz}: ${a[0]}. Das ähnliche Zeichen ${SYMBOLE[nah].n} ${diff}.`, symPaar(s, kurz(s), nah, kurz(nah))],
      [`b) ${ART_SATZ[S0.art]} Das ist eine ${a[1]}. Im Bild siehst du alle Zeichen dieser Art.`, symReihe(reihe, reihe.map(kurz), s, `${ARTEN[S0.art]}en`)],
      [`c) Braucht es einen Partner zum Vergleichen? ${bz === 'nie' ? 'Nein. Du prüfst nur das Element selbst.' : bz === 'immer' ? 'Ja. Ohne Bezug wüsste man nicht, wozu es passen muss.' : 'Nicht zwingend. Mit Bezug ist auch die Lage zum Bezug festgelegt.'} Also: ${a[2]}.`,
        rahmenGross(r, ['Symbol', 'Wert', bz === 'frei' ? 'möglich' : 'Bezug'])],
    ]);
  },
  gpk2: (p) => {
    const b = grund('gpk2')(p), a = antworten('gpk2', p);
    return E([
      ['Folge bei jeder Angabe zuerst dem Pfeil bis zu seinem Ende. In der Masslinie heisst Achse, daneben heisst Fläche.', achseOderFlaeche],
      [`a) Angabe 2: Der Pfeil läuft von oben genau in die Masslinie von ⌀70 g6. Also ist es ${a[0]}. Die Mantelfläche wäre es nur, wenn der Pfeil daneben stünde.`, nr(strich(b, ...FL.achse, [458, 87, 458, 178]), 2)],
      [`b) Angabe 3: Im letzten Feld steht B. Such das Dreieck B. Es steht in der Masslinie von ⌀70. Koaxial ist die Lagerbohrung also ${a[1]}, nicht zur Mantelfläche.`, nr(strich(ring(ring(b, 144, 184, 18, 20), 458, 440, 24, 44), ...FL.achse), 3)],
      [`c) Angabe 4: CZ heisst ${a[2]}. Stell dir vier Zonen auf einer starren Platte vor. Bei SZ hätte jede Bohrung ihre eigene.`, czSz],
      ['Kontrolle: Der Rahmen 4 steht bei «4× ⌀9». Ein Deckel mit vier Schrauben passt nur, wenn alle vier Löcher zusammen stimmen. Darum ergibt CZ hier Sinn.', nr(hebe(strich(b, ...FL.bohrungen), '4× ⌀9'), 4)],
    ]);
  },
  gpk3: (p) => {
    const b = grund('gpk3')(p), a = antworten('gpk3', p);
    return E([
      ['Prüfe zuerst die Schreibweise. Rechteck heisst theoretisch genau. Runde Klammern heissen nur Information. Ohne Zeichen schaust du die zwei Flächen an.', tab([240, 340], [['Zeichen', 'was tun?'], ['im Rechteck', 'sofort klar'], ['in Klammern', 'sofort klar'], ['ohne Zeichen', 'Flächen prüfen']])],
      ['Probe mit dem Messschieber: Kannst du beide Flächen gleichzeitig fassen, ist es ein Grössenmass. Schauen beide auf die gleiche Seite, ist es eine Stufe.', groesseOderStufe],
      ...(p.r as number[]).map((m, i) => massSchritt(b, m, `${'abc'[i]})`, a[i])),
    ]);
  },
  gpk4: (p) => {
    const t = h(p.tP), H = h(p.tP / 2), H0 = p.h as number, min = fmt(H0 - p.tP / 200, 3), max = fmt(H0 + p.tP / 200, 3), a = antworten('gpk4', p);
    return E([
      [gegGes(`Sollhöhe ${H0} über A, Position ${t} ohne ⌀`, 'a) Form der Zone, b) tiefste und c) höchste Lage'), nr(grund('gpk4')(p), 1)],
      [`a) Ohne ⌀ ist die Zone kein Zylinder. Die Höhe misst man ab A. Also liegt die Zone flach auf dieser Höhe: ${a[0]}.`, hoehenZone(H0, t)],
      [`${t} ist der ganze Abstand der Ebenen. Die Sollhöhe liegt in der Mitte. Nach jeder Seite bleibt die Hälfte: ${t} : 2 = ${H} mm.`, hoehenZone(H0, t, { halb: H })],
      [`b) Tiefste Lage: ${H0} − ${H} = <b>${min} mm</b>.`, mitZeilen(hoehenZone(H0, t, { halb: H, min }), [`${H0} − ${H} = ${min} mm`], { resultat: true })],
      [`c) Höchste Lage: ${H0} + ${H} = <b>${max} mm</b>.`, mitZeilen(hoehenZone(H0, t, { halb: H, max }), [`${H0} + ${H} = ${max} mm`], { resultat: true })],
      [`Kontrolle: ${max} − ${min} = ${t} mm. Das ist genau der Wert im Rahmen. Hättest du nicht halbiert, käme das Doppelte heraus.`, loesung('gpk4')(p)],
    ]);
  },
  gpk5: (p) => {
    const d = p.d as number, D = d * 100, T = p.T as number, t = p.t as number, ist = D - p.k, M = f2(mmvs(false, D, t)), zul = f2(tZulM(D, t, ist)), a = antworten('gpk5', p), b = grund('gpk5')(p), dd = f2(D - T - 3);
    return E([
      [gegGes(`⌀${d} 0/−${h(T)}; Rechtwinkligkeit ⌀${h(t)} Ⓜ zu A`, `a) wirksames Mass, b) erlaubte Abweichung bei ${f2(ist)}, c) grösste erlaubte, d) Urteil bei ${dd}`), b],
      [`Such das Maximum-Material-Mass. Beim Bolzen ist am meisten Material dran, wenn er am dicksten ist. Oberes Abmass 0, also MMS = ${d} mm. Mindestmass: ${d} − ${h(T)} = ${f2(D - T)} mm.`, tab([190, 190, 190], [['', 'Mass', 'Material'], ['dickster', `${f2(D)}`, 'am meisten'], ['dünnster', `${f2(D - T)}`, 'am wenigsten']], [[1, 0], [1, 1], [1, 2]])],
      [`a) Der dickste Bolzen darf noch ${h(t)} schief stehen. Er braucht dann mehr Platz: ${d} + ${h(t)} = <b>${M} mm</b>. So gross muss das Gegenloch mindestens sein.`, mitZeilen(bolzenHuelle(f2(D), M), [`MMVS = ${d} + ${h(t)} = ${M} mm`], { resultat: true })],
      [`b) Dieser Bolzen ist dünner. Er hat in der gleichen Hülle mehr Luft. Bonus: ${d} − ${f2(ist)} = ${h(p.k)}. Erlaubt: ${h(t)} + ${h(p.k)} = <b>${zul} mm</b>.`, mitZeilen(bolzenHuelle(f2(ist), M, true), [`Bonus = ${d} − ${f2(ist)} = ${h(p.k)} mm`, `${h(t)} + ${h(p.k)} = ${zul} mm`], { resultat: true })],
      [`c) Am meisten Bonus gibt der dünnste erlaubte Bolzen, ${f2(D - T)}. Der Bonus ist dann die ganze Masstoleranz: ${h(t)} + ${h(T)} = <b>${f2(t + T)} mm</b>.`, mitZeilen(stapel([[t, `t = ${h(t)}`], [T, `Bonus ${h(T)}`]], f2(t + T)), [`${h(t)} + ${h(T)} = ${f2(t + T)} mm`], { resultat: true })],
      [`Kontrolle: Istmass plus erlaubte Abweichung gibt immer die gleiche Hülle. ${f2(ist)} + ${zul} = ${M} und ${f2(D - T)} + ${f2(t + T)} = ${M}. Stimmt.`, tab([190, 190, 190], [['Istmass', 'erlaubt', 'zusammen'], [f2(D), f2(t), M], [f2(ist), zul, M], [f2(D - T), f2(t + T), M]], [[1, 2], [2, 2], [3, 2]])],
      [`d) Prüfe zuerst das Mass, dann erst die Achse. ${dd} ist kleiner als ${f2(D - T)}. ${a[3]} Ⓜ schenkt nur der Achse etwas, nicht dem Mass.`, bild(170, 'Istmass unter dem Mindestmass', (s) => {
        linie(s, 60, 90, 600, 90, 1.6); s.append(el('rect', { x: 260, y: 66, width: 240, height: 24, fill: C.M, 'fill-opacity': 0.4 }));
        for (const [x, q] of [[260, f2(D - T)], [500, f2(D)]] as const) { linie(s, x, 60, x, 100, 2.4); mitte(s, x, 124, q, { fill: C.L, 'font-weight': 600 }); }
        mitte(s, 380, 52, 'erlaubte Masse', { fill: C.M }); s.append(el('circle', { cx: 160, cy: 90, r: 9, fill: '#d32f2f' })); mitte(s, 160, 124, dd, { fill: '#b3261e', 'font-weight': 600 }); mitte(s, 160, 62, 'zu dünn', { fill: '#b3261e' });
      })],
    ]);
  },
  gpk6: (p) => {
    const L = p.L as number, m = p.m as number, t = p.t as number, f = neigungsAbweichung(L, m / 60), g = fmt(m / 60, 5), F = fmt(f, 3), gut = f <= t / 100, zG = zulWinkelfehler(t / 100, L), zM = fmt(zG * 60, 2);
    // so viele Stellen, dass die Rechnung mit der angezeigten Zahl aufgeht
    const vier = Math.round(zG * 1e4) / 1e4, zT = fmt(zG, fmt(vier * 60, 2) === zM ? 4 : 5);
    return E([
      [gegGes(`Sollwinkel ${p.w}°; gemessen ${p.w}° ${m}′; L = ${L} mm; Neigungstoleranz ${h(t)} zu A`, 'a) Abweichung f in mm, b) Urteil, c) grösster Winkelfehler in ′'), grund('gpk6')(p)],
      [`Der Rahmen verlangt Millimeter, gemessen ist ein Winkel. Falsch ist nur der Teil über ${p.w}°, also Δα = ${m}′. Je länger die Fläche, desto mehr macht er aus.`, winkelFehler(`L = ${L}`, `${m}′`, 'f = ?')],
      [`Rechne in Grad um. 1° hat 60 Minuten: ${m} : 60 = ${g}°.`, winkelFehler(`L = ${L}`, `${g}°`, 'f = ?')],
      [`a) f liegt gegenüber dem Winkel, L daneben. Das ist der Tangens: f = ${L} · tan ${g}° = <b>${F} mm</b>.`, mitZeilen(winkelFehler(`L = ${L}`, `${g}°`, F), [`f = ${L} · tan ${g}° = ${F} mm`], { resultat: true })],
      [`b) Vergleiche mit dem Rahmen: ${F} ist ${gut ? 'kleiner' : 'grösser'} als ${h(t)}. Urteil: <b>${gut ? 'Gut' : 'Ausschuss'}</b>.`, vergleich(`f = ${F}`, f, `t = ${h(t)}`, t / 100)],
      [`c) Jetzt rückwärts. Die Abweichung darf ${h(t)} sein: tan Δα = ${h(t)} : ${L}. Das gibt ${zT}°. Mal 60 sind das <b>${zM}′</b>.`, mitZeilen(winkelFehler(`L = ${L}`, 'Δα = ?', h(t)), [`Δα = arctan (${h(t)} : ${L}) = ${zT}°`, `${zT} · 60 = ${zM}′`], { resultat: true })],
      [`Kontrolle: Vergleiche die Winkel. Gemessen ${m}′, erlaubt ${zM}′. Das ist ${gut ? 'weniger' : 'mehr'} als erlaubt. Gleiches Urteil wie in b).`, vergleich(`${m}′`, m, `${zM}′`, zG * 60)],
    ]);
  },
  gpk7: (p) => {
    const n = p.n as [string, string, string], a = antworten('gpk7', p), b: Bild = () => aufnahme321({ namen: n, zahlen: true }), F = (i: number): Bild => () => freiheitsgrade(SPERRT.slice(0, i).flat(), `Gesperrt nach ${n.slice(0, i).join(', ')}`);
    return E([
      [gegGes('Bild mit Berührpunkten auf drei Flächen', 'a) Reihenfolge der Bezüge, b) Freiheitsgrade der Auflage, c) Bezug für die letzte Verschiebung'), b],
      [`Zähle die grünen Punkte pro Fläche. Der Name hilft nicht, die Buchstaben sind gemischt. ${n[0]} hat 3 Punkte, ${n[1]} hat 2, ${n[2]} hat 1.`, hebe(b, `${n[0]}1`, `${n[0]}2`, `${n[0]}3`)],
      [`a) Die Fläche mit den meisten Punkten kommt zuerst, denn dort liegt das Teil auf. Ergibt ${a[0]}. Alphabetisch ordnen wäre falsch, es zählt die Reihenfolge beim Ausrichten.`, rahmenGross(z('position', '0,1', n, { zone: '⌀' }), ['', '', '3 P.', '2 P.', '1 P.'])],
      [`b) Leg das Teil auf ${n[0]}. Es kann nicht mehr nach unten und nicht mehr kippen, weder nach vorn noch zur Seite. Das sind 1 + 2 = <b>3 Freiheitsgrade</b>.`, F(1)],
      [`Schieb es an ${n[1]}. Jetzt kann es sich auch nicht mehr drehen und nicht mehr nach hinten. Das sind 2 weitere.`, F(2)],
      [`c) Noch frei ist eine einzige Verschiebung, zur Seite. Die stoppt der letzte Punkt an ${a[2]}.`, F(3)],
      ['Kontrolle: 3 + 2 + 1 = 6. Ein Körper hat genau 6 Freiheitsgrade. Also ist das Teil ganz bestimmt, und kein Punkt ist zu viel.', mitZeilen(b, ['3 + 2 + 1 = 6'])],
    ]);
  },
  gpk8: (p) => {
    const w = p.w as number[][], tg = p.tg as number, e = einfacherLauf(w), g = gesamtLauf(w), alle = w.flat(), hi = Math.max(...alle), lo = Math.min(...alle), S0 = w.map(spann), schl = S0.indexOf(e), gut = g <= tg, minus = (x: number) => (x < 0 ? `(${hs(x)})` : hs(x).replace('+', '')), vorn = (x: number) => hs(x).replace('+', '');
    const ex = (i: number, q: number): [number, number] => [i + 1, w[i].indexOf(q) + 1], r = w[schl], wo = (q: number): [number, number] => { const i = w.findIndex((x) => x.includes(q)); return ex(i, q); };
    return E([
      [gegGes(`Messuhr an 3 Stellen; erlaubt: Gesamtlauf ${h(tg)} mm zu A`, 'a) Einfacher Lauf, b) Gesamtlauf, c) Urteil'), grund('gpk8')(p)],
      ['Die Welle dreht, die Uhr steht still. Wichtig ist nicht ein einzelner Wert. Es zählt, wie weit der Zeiger wandert: vom kleinsten bis zum grössten Wert.', strahl(r, 'Ausschlag')],
      [`Einfacher Lauf: Nimm jede Zeile für sich. Stelle 1 gibt ${f2(S0[0])}, Stelle 2 gibt ${f2(S0[1])}, Stelle 3 gibt ${f2(S0[2])} mm.`, tab([130, 150, 150, 150], [['Stelle', 'grösster', 'kleinster', 'Ausschlag'], ...w.map((x, i) => [String(i + 1), hs(Math.max(...x)), hs(Math.min(...x)), f2(S0[i])])], [[1, 3], [2, 3], [3, 3]])],
      [`a) Es zählt die schlechteste Stelle, zum Beispiel Stelle ${schl + 1}: ${vorn(Math.max(...r))} − ${minus(Math.min(...r))} = <b>${f2(e)} mm</b>.${Math.min(...r) < 0 ? ' Minus eine Minuszahl gibt Plus.' : ''}`, mitZeilen(mess(w, [ex(schl, Math.max(...r)), ex(schl, Math.min(...r))]), [`Einfacher Lauf = ${f2(e)} mm`], { resultat: true })],
      [`b) Beim Gesamtlauf gehören alle zwölf Werte zusammen. Such den grössten und den kleinsten der ganzen Tabelle: ${vorn(hi)} − ${minus(lo)} = <b>${f2(g)} mm</b>.`, mitZeilen(mess(w, [wo(hi), wo(lo)]), [`Gesamtlauf = ${f2(g)} mm`], { resultat: true })],
      [`c) Im Rahmen steht Gesamtlauf, also zählt b). ${f2(g)} ist ${gut ? 'nicht grösser' : 'grösser'} als ${f2(tg)}. Urteil: <b>${gut ? 'Gut' : 'Ausschuss'}</b>.`, strahl(alle, `Gesamtlauf ${f2(g)}`, [tg, `erlaubt ${f2(tg)}`])],
      [`Kontrolle: Der Gesamtlauf kann nie kleiner sein als der Einfache Lauf, denn er enthält alle Zeilen. ${f2(g)} ≥ ${f2(e)}. Das stimmt.`, tab([200, 200], [['Einfacher Lauf', 'Gesamtlauf'], [f2(e), f2(g)]], [[1, 1]])],
    ]);
  },
  gpk9: (p) => {
    const [dx, dy] = p.d as [number, number], t = p.t as number, R = Math.hypot(dx, dy), f = 2 * R, gut = f <= t + 0.5, r4 = fmt(R / 1000, 4), F = fmt(f / 1000, 3), T = fmt(t / 1000, 2), sx = [20, 50, 80, 110][p.i as number], v = (n: number) => (n < 0 ? '−' : '+') + (Math.abs(n) / 1000).toFixed(3).replace('.', ','), a = antworten('gpk9', p), b3 = (n: number) => fmt(Math.abs(n) / 1000, 3);
    return E([
      [gegGes(`Bohrung ${p.i + 1}: Soll x ${sx}, y 30; Ist x ${fmt(sx + dx / 1000, 3)}, y ${fmt(30 + dy / 1000, 3)}; Toleranz ⌀${T}`, 'a) Positionsabweichung f, b) Urteil, c) Form der Zone'), grund('gpk9')(p)],
      [`Rechne für beide Richtungen Ist minus Soll. Δx = ${v(dx)} mm und Δy = ${v(dy)} mm. Das Vorzeichen zeigt nur die Seite, für den Abstand ist es egal.`, posBild(dx, dy, t, { dreieck: true })],
      [`Δx und Δy stehen rechtwinklig. Der direkte Weg ist die lange Seite im Dreieck: r = √(${b3(dx)}² + ${b3(dy)}²) = ${r4} mm. Zusammenzählen wäre ein Umweg um die Ecke.`, posBild(dx, dy, t, { dreieck: true, r: r4 })],
      [`a) Die Toleranz ist ein Durchmesser, r nur ein Radius. Darum mal 2: f = 2 · ${r4} = <b>${F} mm</b>.`, mitZeilen(posBild(dx, dy, t, { r: r4 }), [`f = 2 · ${r4} = ${F} mm`], { resultat: true })],
      [`b) Vergleiche f mit t: ${F} ist ${Math.abs(f - t) < 0.5 ? 'gleich gross wie' : gut ? 'kleiner als' : 'grösser als'} ${T}. Urteil: <b>${gut ? 'Gut' : 'Ausschuss'}</b>.${Math.abs(f - t) < 0.5 ? ' Genau an der Grenze ist noch gut.' : ''}`, vergleich(`f = ${F}`, f, `t = ${T}`, gut ? Math.max(t, f) : t)],
      [`c) Vor dem Wert steht ⌀, im Bild also ein Kreis. Seine Mitte ist der perfekte Ort: ${a[2]}. Er wandert nicht mit der Bohrung mit.`, posBild(dx, dy, t, { zone: `Zone ⌀${T}` })],
      [`Kontrolle: Vergleiche auch die Radien. Der Kreis hat den Radius ${T} : 2 = ${fmt(t / 2000, 3)}. Der rote Punkt ist ${r4} weg. Er liegt ${gut ? (Math.abs(f - t) < 0.5 ? 'genau auf dem Rand' : 'innerhalb') : 'ausserhalb'}. Gleiches Urteil.`, posBild(dx, dy, t, { zone: `Zone ⌀${T}`, r: r4 })],
    ]);
  },
  gpk10: (p) => {
    const i = p.i as number[], a = antworten('gpk10', p);
    return E(i.flatMap((n, j): [string, Bild][] => {
      const q = AUSSAGE[n];
      return [[`${'ab'[j]}) ${q.t}`, q.b], [`${'ab'[j]}) ${q.u} Die Aussage ist ${a[j]}.`, q.ub]];
    }));
  },
};
