// Bild-Erklärung Probeklausur gtk1–gtk10. Reihenfolge der Texte wie GUSS, WELLE, FUEGEN, MONTAGE, SPANEND, REGELN, FUNKTION in klausur.ts.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { sigmaGW } from './aufgaben';
import * as B from './bilder';
import type { MotivName } from './bilder';
import { FARBE, M, R, WARM, WERKZEUG, achse, bild, dopp, gelb, linie, lunker, oval, pf, ring, riss, saeulen, solo, strich, ton, weg, wort, type S } from './erklaerung-bilder';
import { feder } from './erklaerung-elemente';
import { PAAR, regel, type PaarName } from './erklaerung-paare';
import { vor } from './erklaerung-vorgang';

type KP = { nr: number[]; f: number[] };
// ---------- gtk1 ----------
const GUSS: [string, (g: S) => void][] = [
  ['Ein Lunker entsteht, wo das Metall zuletzt erstarrt. Such den grössten Kreis, der ins Metall passt. In der Ecke rechts ist er viel grösser als in der Wand.', (g) => { oval(g, 472, 206, 40, 40, WARM, 0.8, { stroke: FARBE.weg, 'stroke-width': 3 }); lunker(g, 472, 206, 18); oval(g, 307, 130, 21, 21, FARBE.blau, 0.3, { stroke: FARBE.blau, 'stroke-width': 2.4 }); wort(g, 424, 118, 'zuletzt fest', 'weg'); }],
  ['Beim Abkühlen zieht sich das Teil zusammen. In einer scharfen Innenecke drängen sich die Spannungen. Rechts von der Wand ist gerundet, links nicht.', (g) => { ring(g, 284, 222, 18, 'weg'); riss(g, 'M286,224 L296,232 L292,240 L303,250'); ring(g, 338, 214, 20, 'gut'); wort(g, 262, 250, 'scharf', 'weg', R); wort(g, 352, 200, 'rund', 'gut'); }],
  ['Der Sand gleitet beim Abheben an den Wänden vom Modell vorbei. Such die hohe Wand, die genau parallel zum Pfeil steht. Sie reibt auf der ganzen Höhe.', (g) => { strich(g, 'M332,66 V200 M282,66 V216', 'weg', 6); wort(g, 346, 150, 'reibt', 'weg'); }],
  ['Blau ist gefräst. Der Fräser muss über die ganze Unterseite. Für einen sicheren Stand würden zwei schmale Streifen genügen.', (g) => { strich(g, 'M120,275 H526', 'weg', 8); wort(g, 320, 262, 'alles fräsen', 'weg', M); }],
];
const FRAGE1 = ['Lunker', 'Riss', 'Klemmen beim Abheben', 'unnötig viel Fräsen'], GEGEN = ['Dicke Ecke weglassen.', 'Innenecke runden.', 'Formschräge vorsehen.', 'Nur zwei Arbeitsleisten stehen lassen.'];
// ---------- gtk2 ----------
const WELLE: [string, string, (g: S) => void][] = [
  ['Fase anbringen', 'Hier ist das Wellenende. Das Lager wird von da aufgeschoben. An der scharfen Kante hakt es ein.', (g) => { ring(g, 90, 114, 19, 'weg'); pf(g, 24, 104, 72, 104, 'blau'); }],
  ['Freistich anbringen', 'Hier endet der geschliffene Lagersitz am Bund. Die Scheibe hat eine runde Kante. In der Ecke bleibt ein Rest stehen.', (g) => { weg(g, 'M132,64 H208 V100 Q208,112 196,112 H132 Z', { fill: WERKZEUG, stroke: C.GRAU, 'stroke-width': 1.8 }); ton(g, 'M208,96 Q210,112 194,114 H209 Z', FARBE.weg, 1); ring(g, 206, 110, 17, 'weg'); }],
  ['Nut vom Bund wegrücken', 'Hier beginnt die Passfedernut direkt am Bund. Absatz und Nut sind zwei Kerben. Am gleichen Ort verstärken sie sich.', (g) => { ring(g, 256, 150, 22, 'weg', 58); wort(g, 290, 86, 'zwei Kerben', 'weg'); }],
  ['Gewinderille anbringen', 'Hier geht das Gewinde bis an den Absatz. Der Gewindestahl kann am Ende nicht aus dem Werkstoff heraus.', (g) => { weg(g, 'M432,72 H460 V104 L446,120 L432,104 Z', { fill: WERKZEUG, stroke: C.GRAU, 'stroke-width': 1.8 }); ring(g, 434, 116, 17, 'weg'); pf(g, 520, 88, 468, 88, 'weg'); }],
];
// ---------- gtk3 ----------
const W = (d: number) => (Math.PI * d ** 3) / 32;
const quer = (d: number, wert?: string): Bild => bild(250, 'Kreisquerschnitt unter Biegung', (s) => {
  s.append(el('circle', { cx: 160, cy: 120, r: 80, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 })); achse(s, 60, 120, 260, 120); achse(s, 160, 20, 160, 220);
  linie(s, 160, 40, 34, 40, 1.1); linie(s, 160, 200, 34, 200, 1.1); dopp(s, 40, 40, 40, 200); wort(s, 52, 80, `⌀${d}`, 'blau');
  linie(s, 420, 40, 420, 200, 2.4); weg(s, 'M420,40 H520 L320,200 H420 Z', { fill: 'none', stroke: C.F });
  for (const y of [40, 66, 92]) pf(s, 420, y, 420 + ((120 - y) / 80) * 100 - 1, y, 'kraft', 2); for (const y of [148, 174, 200]) pf(s, 420, y, 420 - ((y - 120) / 80) * 100 + 1, y, 'kraft', 2);
  wort(s, 530, 46, 'Rand: am', 'kraft'); wort(s, 530, 70, 'grössten', 'kraft'); if (wert) wort(s, 420, 236, wert, 'kraft', M);
});
// ---------- gtk4 ----------
const BIEG: [number, number, number][] = [[4, 5, 6], [5, 6, 8], [6, 8, 10], [7, 10, 12], [8, 12, 16], [10, 16, 20]];
const tabelle = (t: number, zeile: 'quer' | 'längs' | null): Bild => bild(190, 'Kleinster Biegehalbmesser S235JR', (s) => {
  const X = (k: number) => 130 + k * 84; txt(s, 16, 46, 'Dicke mm', { 'font-size': 18 });
  (['quer', 'längs'] as const).forEach((n, r) => { if (n === zeile) s.append(el('rect', { x: 10, y: 66 + r * 50, width: 618, height: 44, fill: '#fff3c4' })); txt(s, 16, 96 + r * 50, n, { 'font-size': 20, 'font-weight': 600 }); });
  BIEG.forEach(([d, q, l], k) => { const h = d === t; if (h) s.append(el('rect', { x: X(k) - 34, y: 18, width: 68, height: 144, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })); [d, q, l].forEach((v, r) => txt(s, X(k), 46 + r * 50, String(v), { ...M, 'font-size': 21, 'font-weight': h && (r === 0 || (r === 1 && zeile === 'quer') || (r === 2 && zeile === 'längs')) ? 800 : 400 })); });
  linie(s, 10, 62, 628, 62, 1.6);
});
const tafel = (w: 0 | 90 | 180): Bild => bild(236, 'Zuschnitt auf der Blechtafel', (s) => {
  s.append(el('rect', { x: 40, y: 40, width: 560, height: 180, fill: '#f4f6f9', stroke: C.INK, 'stroke-width': 2.4 })); for (let y = 58; y < 216; y += 16) linie(s, 46, y, 594, y, 1, { stroke: '#b9c2cc' });
  pf(s, 200, 24, 290, 24, 'blau', 2.4); wort(s, 40, 30, 'Walzrichtung', 'blau');
  const g = el('g', { transform: `rotate(${w} 320 130)` }) as unknown as S; s.append(g);
  g.append(el('path', { d: 'M230,90 H410 V170 H230 Z', fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }), el('line', { x1: 220, y1: 130, x2: 420, y2: 130, stroke: w === 90 ? FARBE.gut : FARBE.weg, 'stroke-width': 4, 'stroke-dasharray': '14 5 3 5' }), el('circle', { cx: 390, cy: 108, r: 7, fill: C.INK }));
  wort(s, 460, 116, w === 90 ? 'Biegelinie quer' : 'Biegelinie', w === 90 ? 'gut' : 'weg', { 'font-size': 18 }); if (w !== 90) wort(s, 460, 140, 'wieder längs', 'weg', { 'font-size': 18 });
});
// ---------- gtk6 bis gtk8 ----------
const TX: Partial<Record<MotivName, { s: string; g: string; fix: string; nein: string }>> = {
  nahtKreuzung: { s: 'Im Eck kommen drei Nähte zusammen. Beim Abkühlen ziehen alle am gleichen Punkt.', g: 'Die Ecke der Rippe ist weggeschnitten. Die Nähte bleiben getrennt, die Halsnaht läuft durch.', fix: 'Rippe im Eck freischneiden', nein: 'Mehr Schweissgut im Eck würde die Spannungen nur erhöhen.' },
  zugaenglich: { s: 'Der Winkel ist zu eng. Die Elektrode bleibt vorn stecken. Die Wurzel wird nicht verbunden.', g: 'Der Winkel ist offen. Die Elektrode kommt bis in die Ecke.', fix: 'Winkel für die Elektrode öffnen', nein: 'Eine dickere Naht aussen hilft nicht. Hinten bliebe sie leer.' },
  kleben: { s: 'Die Bleche stossen stumpf zusammen. Die Klebefläche ist klein, und F reisst sie auf Zug auseinander.', g: 'Die Bleche überlappen. Die Klebefläche ist gross und wird auf Abscherung belastet.', fix: 'Teile überlappen und kleben', nein: 'Mehr Klebstoff im Stoss bringt nichts. Die Fläche bleibt klein.' },
  spalt: { s: 'Rechts ist der Spalt offen. Wasser zieht hinein und trocknet nicht. Es rostet im Verborgenen.', g: 'Beide Seiten sind zugeschweisst. Es kommt kein Wasser hinein.', fix: 'Spalt auf beiden Seiten zuschweissen', nein: 'Farbe aussen genügt nicht. Sie kommt nicht in den engen Spalt.' },
  lagerMontage: { s: 'Die Welle ist überall gleich dick. Das Lager klemmt auf dem ganzen Weg.', g: 'Die Welle ist rechts dünner. Das Lager gleitet lose und klemmt erst auf seinem Sitz.', fix: 'Welle vor dem Lagersitz absetzen', nein: 'Eine Fase allein genügt nicht. Sie hilft nur am Anfang, der lange Weg bleibt.' },
  schluessel: { s: 'Der Schlüsselraum ragt in die Wand. Man kann nicht richtig ansetzen und drehen.', g: 'Der Schlüsselraum ist rundherum frei.', fix: 'Schraube von der Wand wegrücken', nein: 'Ein kürzerer Schlüssel hilft nicht. Der Kopf stösst an, nicht der Griff.' },
  verwechslung: { s: 'Das Lochbild ist symmetrisch. Der Deckel passt auch verdreht, und die Ölbohrung sitzt falsch.', g: 'Ein Loch ist versetzt. Verdreht passt der Deckel nicht.', fix: 'Lochbild unsymmetrisch machen', nein: 'Mehr Schrauben im gleichen Muster ändern nichts. Er passt weiterhin verdreht.' },
  fase: { s: 'Beide Teile haben scharfe Kanten. Kante stösst auf Kante, der Bolzen verkantet.', g: 'Beide Teile haben eine Fase. Die Schrägen führen den Bolzen in die Mitte.', fix: 'Fasen an beiden Teilen anbringen', nein: 'Mehr Kraft wäre falsch. Dann entsteht Grat, und die Bohrung leidet.' },
  sackloch: { s: 'Der Grund ist flach. Ein Spiralbohrer hat aber eine Spitze. Es braucht ein zweites Werkzeug.', g: 'Der Grund hat die Kegelform der Bohrspitze. Ein Werkzeug genügt.', fix: 'Grund mit der Bohrspitze lassen', nein: 'Tiefer bohren hilft nicht. Der flache Grund bräuchte trotzdem ein anderes Werkzeug.' },
  bohreransatz: { s: 'Die Fläche ist schräg. Der Bohrer fasst nur auf einer Seite und wird weggedrückt.', g: 'Die Fläche ist eben. Beide Schneiden fassen gleichzeitig.', fix: 'Ebene Ansatzfläche vorsehen', nein: 'Langsamer bohren ändert die schräge Fläche nicht. Die Seitenkraft bleibt.' },
  innenecke: { s: 'Die Tasche hat scharfe Ecken. Der runde Fräser kommt nicht ganz hinein. Es bleibt ein Rest.', g: 'Die Ecken sind gerundet. Der Fräser füllt sie ganz aus.', fix: 'Innenecken mit Radius zeichnen', nein: 'Ein dünnerer Fräser macht den Rest nur kleiner. Scharf wird es nie.' },
  gleicheHoehe: { s: 'Die Flächen liegen verschieden hoch. Der Fräser muss zweimal eingestellt werden.', g: 'Die Flächen liegen gleich hoch. Ein Durchgang genügt für beide.', fix: 'Beide Flächen gleich hoch legen', nein: 'Ein breiterer Fräser trifft die tiefere Fläche trotzdem nicht.' },
};
const drei = (liste: MotivName[], blick: string) => (p: { i: number[]; g: boolean[] }) => {
  const n = p.g.indexOf(false), ms = p.i.map((x) => liste[x]), t = TX[ms[n]]!;
  return E([
    [blick, () => B.serie(ms.map((m, j) => [m, p.g[j]]))],
    ...ms.map((m, j): [string, Bild] => [`${'abc'[j]}) Skizze ${'ABC'[j]}: ${p.g[j] ? TX[m]!.g : TX[m]!.s} Also <b>${p.g[j] ? 'günstig' : 'ungünstig'}</b>.`, vor(m, p.g[j], 'ABC'[j])]),
    [`d) Skizze ${'ABC'[n]} verbessern: <b>${t.fix}</b>. ${t.nein}`, vor(ms[n], true, 'ABC'[n])],
  ]);
};
// ---------- gtk9 ----------
const RG: [number, PaarName, string][] = [
  [0, 'halter', 'Links und rechts verschieden heisst: zwei Zeichnungen, zwei Programme, zwei Lagerplätze. Zwei gleiche Halter halbieren das. Gespart wird Arbeit'],
  [0, 'einzelteile', 'Drei Teile muss man zuschneiden, ausrichten und schweissen. Ein gebogenes Blech ersetzt alle drei. Gespart werden Teile und Arbeit'],
  [1, 'festlos', 'Das Festlager hält die Welle axial fest. Das Loslager lässt sie wachsen, wenn sie warm wird. Jedes Lager hat genau eine klare Aufgabe'],
  [1, 'passfeder', 'Mit Passfeder und Stift weiss niemand, welches Teil wie viel vom Moment trägt. Mit nur einer Passfeder ist der Weg der Kraft klar'],
  [2, 'schutz', 'Eine offene Kette zieht Finger oder Ärmel hinein. Das Gitter hält Menschen davon fern. Es schützt vor Unfällen'],
  [2, 'scherstift', 'Bei Überlast bricht zuerst der billige Stift. Die teure Welle bleibt ganz. Er schützt die Maschine'],
];
const R3 = ['einfach', 'eindeutig', 'sicher'];
const NICHT = ['Eindeutig wäre auch die teurere Lösung.', 'Um Schutz oder ums Sparen geht es hier nicht zuerst.', 'Einfacher wird es nicht: Es kommt ein Teil dazu.'];
// ---------- gtk10 ----------
const WORT4 = ['dichten', 'axial halten', 'genau zentrieren', 'Moment übertragen'];
const aufgabe = (i: number | null): Bild => bild(170, 'Vier mögliche Aufgaben', (s) => WORT4.forEach((t, k) => {
  const x = 20 + (k % 2) * 306, y = 14 + Math.floor(k / 2) * 76, h = k === i; s.append(el('rect', { x, y, width: 294, height: 62, rx: 8, fill: h ? '#d5ecdb' : '#fff', stroke: h ? FARBE.gut : C.INK, 'stroke-width': h ? 5 : 1.6 })); txt(s, x + 147, y + 39, t, { ...M, 'font-size': 23, 'font-weight': h ? 700 : 500 });
}));
const FK: [number, string, string, string, Bild][] = [
  [0, 'Öl darf nicht heraus. Das ist <b>dichten</b>. Wichtig: Nichts dreht sich, beide Teile liegen still.', 'O-Ring', 'Er liegt in einer Nut und wird beim Festschrauben gepresst. Der Wellendichtring wäre für eine drehende Welle.', solo('oringNut', true, { z: (g) => strich(g, 'M300,60 H360 M300,126 H360', 'gut', 6) })],
  [0, 'Öl muss drinnen bleiben. Das ist <b>dichten</b>. Wichtig: Die Welle dreht sich.', 'Wellendichtring', 'Nur seine schmale Lippe berührt die drehende Welle. Ein O-Ring läge fest gepresst an und wäre bald abgenützt.', solo('rwdr', true, { z: (g) => ring(g, 394, 122, 20, 'gut') })],
  [3, 'Das Zahnrad soll sich mit der Welle drehen. Das ist <b>Moment übertragen</b>. Und es muss wieder abziehbar sein.', 'Passfeder', 'Sie steckt halb in der Welle und halb in der Nabe. Eine Schweissnaht hält auch, lässt sich aber nicht mehr lösen.', PAAR.passfeder()],
  [2, 'Die Platten sollen immer wieder genau gleich liegen. Das ist <b>genau zentrieren</b>.', 'Zylinderstifte', 'Zwei Stifte sitzen ohne Spiel in beiden Platten. Schrauben haben im Durchgangsloch Spiel. Sie klemmen nur.', solo('passstifte', true, { z: (g) => { ring(g, 260, 62, 18, 'gut'); ring(g, 440, 154, 18, 'gut'); } })],
  [1, 'Das Lager soll nicht nach aussen wandern. Das ist <b>axial halten</b>. Platz und Kraft sind klein.', 'Sicherungsring', 'Er sitzt in einer schmalen Nut und braucht kaum Platz. Eine Passfeder hält gegen Verdrehen, nicht gegen Wandern.', solo('ringRand', true, { z: (g) => ring(g, 471, 50, 24, 'gut') })],
];

export const KLAUSUR: SchrittMap = {
  gtk1: (p: KP) => E([
    ['Geh nicht nach den Nummern, sondern nach den Fragen. Überlege bei jeder: Was passiert beim Giessen, Abkühlen, Ausformen oder Fräsen? Such dann die Stelle dazu.', () => B.gussKonsole(p.nr)],
    ...p.f.map((x, n): [string, Bild] => [`${'abcd'[n]}) ${FRAGE1[x]}: ${GUSS[x][0]} Das ist <b>Stelle ${p.nr[x]}</b>.`, dazu(() => B.gussKonsole(p.nr), GUSS[x][1])]),
    [`So wird die Konsole gut: ${GEGEN.join(' ')} Kontrolle: Jede Nummer von 1 bis 4 kommt genau einmal vor.`, () => B.gussKonsole(null, true)],
  ]),
  gtk2: (p: { nr: number[] }) => E([
    ['Geh die Welle Stelle für Stelle durch. Frag jedes Mal: Was geschieht hier? Montieren, schleifen, Kraft übertragen oder Gewinde schneiden?', () => B.wellenEntwurf(p.nr)],
    ...[1, 2, 3, 4].map((q): [string, Bild] => { const y = WELLE[p.nr.indexOf(q)]; return [`Stelle ${q}: ${y[1]} Lösung: <b>${y[0]}</b>.`, dazu(() => B.wellenEntwurf(p.nr), y[2])]; }),
    ['So sieht die verbesserte Welle aus. Freistich und Gewinderille sind beides Rillen für ein Werkzeug. Verwechsle sie nicht: Freistich beim Schleifen, Rille beim Gewinde.', dazu(() => B.wellenEntwurf(null, true), (g) => { for (const [x, y] of [[93, 116], [203, 116], [290, 150], [440, 124]]) ring(g, x, y, 17, 'gut'); })],
  ]),
  gtk3: (p: { d: number; M: number; b1: number; b2: number; bk: number }) => {
    const w = W(p.d), sb = (p.M * 1000) / w, gw = sigmaGW(235, p.b1, p.b2, p.bk), nu = gw / sb, ok = nu >= 1.5, u = 'N/mm²';
    const st = [1, 2, 3].find((k) => fmt(+gw.toFixed(k) / +sb.toFixed(k), 2) === fmt(nu, 2)) ?? 3, a = fmt(sb, st), g = fmt(gw, st), bv = 'β<sub>k</sub>', nD = 'ν<sub>D</sub>';
    const max = Math.max(gw, sb * 1.5);
    const s3 = (n: number) => saeulen('Wirkt und hält aus', [{ t: 'wirkt|σ_b', v: sb, w: fmt(sb, 1), art: 'kraft' as const }, { t: 'verlangt|1,5 · σ_b', v: sb * 1.5, w: fmt(1.5 * +sb.toFixed(1), 2), art: 'grau' as const }, { t: 'hält aus|σ_GW', v: gw, w: fmt(gw, 1), art: ok ? 'gut' as const : 'weg' as const }].slice(0, n), { max, plaetze: 3 });
    return E([
      [gegGes(`⌀${p.d} mm, M_b = ${p.M} N·m, σ_bW = 235 ${u}, b₁ = ${fmt(p.b1)}, b₂ = ${fmt(p.b2)}, ${bv} = ${fmt(p.bk, 1)}, verlangt ${nD} ≥ 1,5`, `σ_b, σ_GW, ${nD}, Urteil`), () => B.achseBiegung(`⌀${p.d}`)],
      [`Zuerst die Einheiten: ${eq(`M_b = ${p.M} N·m · 1000 = ${p.M * 1000} N·mm`)}. Dann passt es zu mm und N/mm².`, () => B.achseBiegung(`⌀${p.d}`)],
      [`Beim Biegen ist die Spannung am Rand am grössten. Dafür gibt es das Widerstandsmoment: ${eq(`W = π · d³ : 32 = π · (${p.d} mm)³ : 32 = ${fmt(w, 0)} mm³`)}.`, quer(p.d)],
      [`a) ${eq(`σ_b = ${p.M * 1000} N·mm : ${fmt(w, 0)} mm³ = ${a} ${u}`)}. Das wirkt am Rand der Achse.`, quer(p.d, `σ_b = ${fmt(sb, 1)} N/mm²`)],
      [`b) Oberfläche, Grösse und Kerbe schwächen die Achse: ${eq(`σ_GW = 235 ${u} · ${fmt(p.b1)} · ${fmt(p.b2)} : ${fmt(p.bk, 1)} = ${g} ${u}`)}. So viel hält sie auf Dauer aus.`, saeulen('Festigkeit nach und nach', [{ t: 'Probe|σ_bW', v: 235, w: '235' }, { t: '· b_1 · b_2', v: 235 * p.b1 * p.b2, w: fmt(235 * p.b1 * p.b2, 1) }, { t: ': β_k|σ_GW', v: gw, w: fmt(gw, 1), art: 'weg' }], { max: 235 })],
      [`c) Aushalten geteilt durch wirken: ${eq(`${nD} = ${g} ${u} : ${a} ${u} = ${fmt(nu, 2)}`)}.`, mitZeilen(s3(3), [`ν_D = ${fmt(nu, 2)}`], { resultat: true })],
      [`d) ${fmt(nu, 2)} ist ${ok ? 'grösser' : 'kleiner'} als 1,5. <b>${ok ? 'Sie hält. Ein grösserer Radius gäbe noch mehr Reserve.' : 'Sie hält nicht. Ein grösserer Radius senkt die Kerbwirkung.'}</b> Ein kleinerer Radius wäre falsch: Die Kerbe wird schärfer, ${bv} steigt.`, () => B.achseBiegung(`⌀${p.d}`, true)],
      [`Kontrolle: Für 1,5-fache Sicherheit müsste σ_GW mindestens ${eq(`1,5 · ${fmt(sb, 1)} = ${fmt(1.5 * +sb.toFixed(1), 2)} ${u}`)} sein. Vorhanden sind ${fmt(gw, 1)} ${u}. Das ist ${ok ? 'mehr. Die Achse genügt' : 'weniger. Die Achse genügt nicht'}.`, s3(3)],
    ]);
  },
  gtk4: (p: { b: [number, number, number] }) => {
    const [t, q, l] = p.b;
    return E([
      [gegGes(`S235JR, Dicke ${t} mm, Biegelinie längs, gezeichnet R${q}`, 'a) kleinster Radius, b) Änderung für ' + `R${q}`), solo('walzrichtung', false)],
      ['Beim Walzen wird das Blech gestreckt. Es bekommt Fasern wie Holz. Längs zur Faser gebogen reisst es aussen leichter auf. Darum gibt es zwei Tabellenzeilen.', solo('walzrichtung', false, { u: true, zeigen: true })],
      [`Such in der Tabelle die Spalte für ${t} mm Dicke. Deine Biegelinie liegt längs. Also zählt die Zeile «längs», nicht «quer».`, tabelle(t, 'längs')],
      [`a) In dieser Lage ist der kleinste erlaubte Radius ${eq(`R = ${l} mm`)}. Gezeichnet ist R${q}. Das sind ${eq(`${l} mm − ${q} mm = ${l - q} mm`)} zu wenig. Es gäbe Risse.`, mitZeilen(tabelle(t, 'längs'), [`längs: R mindestens ${l} mm`], { resultat: true })],
      [`b) Die Funktion verlangt R${q}. In der Zeile «quer» ist genau ${q} mm erlaubt. Die Biegelinie muss also quer zur Walzrichtung liegen.`, tabelle(t, 'quer')],
      ['Darum: <b>den Zuschnitt um 90° gedreht aus dem Blech schneiden</b>. Das Teil bleibt gleich, nur die Fasern laufen anders.', tafel(90)],
      ['Kontrolle: Um 180° gedreht läge die Biegelinie wieder längs. Das bringt nichts. Auch ein grösserer Zuschnitt ändert die Faserrichtung nicht.', tafel(180)],
    ]);
  },
  gtk5: (p: { d: number; h: number }) => {
    const L = 5 * p.d, hu = L - p.h;
    const stapel = (n: number): Bild => bild(250, 'Klemmlänge aus Deckel und Hülse', (s) => {
      const k = 170 / L, y = (v: number) => 220 - v * k, block = (a: number, b: number, t: string, f: string) => { s.append(el('rect', { x: 180, y: y(b), width: 200, height: (b - a) * k, fill: f, stroke: C.INK, 'stroke-width': 2 })); txt(s, 280, y((a + b) / 2) + 7, t, { ...M, 'font-size': 20 }); };
      block(0, p.h, `Deckel ${fmt(p.h)} mm`, '#e3e8ee'); if (n > 1) block(p.h, L, n > 2 ? `Hülse ${fmt(hu)} mm` : 'Hülse ?', '#d5ecdb');
      linie(s, 384, 220, 470, 220, 1.1); linie(s, 384, 50, 470, 50, 1.1); dopp(s, 460, 50, 460, 220); wort(s, 474, 142, `L_k = ${L} mm`, 'blau');
    });
    return E([
      [gegGes(`Schraube M${p.d}, Deckel h = ${fmt(p.h)} mm, L_k mindestens 5 · d`, 'L_k in mm, Länge der Hülse in mm, Grund'), solo('klemmlaenge', false)],
      [`a) Der Nenndurchmesser ist ${p.d} mm. ${eq(`L_k = 5 · ${p.d} mm = ${L} mm`)}.`, mitZeilen(solo('klemmlaenge', false, { z: (g) => gelb(g, 'M330,76 V98', 14) }), [`verlangt: L_k = ${L} mm`])],
      [`Zur Klemmlänge gehört alles zwischen Schraubenkopf und Gewinde. Der Deckel liefert schon ${fmt(p.h)} mm. Den Rest muss die Hülse bringen.`, stapel(2)],
      [`b) ${eq(`l_Hü = L_k − h = ${L} mm − ${fmt(p.h)} mm = ${fmt(hu)} mm`)}.`, mitZeilen(stapel(3), [`Hülse: ${fmt(hu)} mm`], { resultat: true })],
      ['c) Eine Schraube ist eine Feder. Beim Rütteln setzen sich die Flächen um wenige Mikrometer. Die kurze, steife Schraube verliert dabei viel Kraft. Die lange kaum.', feder(true)],
      ['Also: <b>Sie federt mehr und behält beim Setzen mehr Vorspannkraft.</b> Mehr tragende Gewindegänge hat sie nicht. Die Einschraubtiefe bleibt gleich.', () => B.einzeln(B.klemmHuelse, true)],
      [`Kontrolle: Deckel und Hülse zusammen: ${eq(`${fmt(p.h)} mm + ${fmt(hu)} mm = ${L} mm`)}. Geteilt durch d: ${L} : ${p.d} = 5. Das ist genau 5d.`, stapel(3)],
    ]);
  },
  gtk6: drei(['nahtKreuzung', 'zugaenglich', 'kleben', 'spalt'], 'Geh Skizze für Skizze vor. Frag dich: Wo treffen sich Nähte? Kommt die Elektrode hin? Wie zieht die Kraft am Klebstoff? Wo bleibt Wasser stehen?'),
  gtk7: drei(['lagerMontage', 'schluessel', 'verwechslung', 'fase'], 'Montiere jedes Teil im Kopf selbst. Wie weit musst du drücken? Hat das Werkzeug Platz? Kannst du etwas falsch herum einbauen? Findet das Teil von selbst die Mitte?'),
  gtk8: drei(['sackloch', 'bohreransatz', 'innenecke', 'gleicheHoehe'], 'Denk bei jeder Skizze an das Werkzeug. Welche Form hat es vorne? Steht es senkrecht auf der Fläche? Wie oft muss man es neu einstellen?'),
  gtk9: (p: { i: number[] }) => E([
    ['Einfach spart Teile oder Arbeit. Eindeutig heisst: Jede Aufgabe hat genau einen klaren Weg. Sicher schützt Mensch und Maschine. Prüfe jede Massnahme damit.', regel(null)],
    ...p.i.map((x, n): [string, Bild] => [`${'abc'[n]}) ${RG[x][2]}: <b>${R3[RG[x][0]]}</b>. ${NICHT[RG[x][0]]}`, PAAR[RG[x][1]]()]),
    [`Kontrolle: Jede Regel kommt genau einmal vor. ${p.i.map((x, n) => `${'abc'[n]}) ${R3[RG[x][0]]}`).join(', ')}. Das geht auf.`, regel(null)],
  ]),
  gtk10: (p: { i: number[] }) => E([
    ['Übersetze jede Beschreibung zuerst in ein Wort: Was muss das Teil tun? Danach fällt die Wahl leicht.', aufgabe(null)],
    ...p.i.flatMap((x, n): [string, Bild][] => { const [a, w, t, g, b] = FK[x]; return [[`${'ab'[n]}) ${w}`, aufgabe(a)], [`${'ab'[n]}) Du wählst: <b>${t}</b>. ${g}`, b]]; }),
  ]),
};
