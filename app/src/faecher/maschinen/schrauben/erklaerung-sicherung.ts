// Bild-Erklärung Karte «Schraubensicherung und Gestaltung» (sv30–sv36) und die prüfungsnahen Aufgaben sv47–sv49.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { pressung, abfall, balken, biegen, bildVon, fallFeld, flachDruck, g, halten, rampe, ru, rutschen, setzen, streuung, tab, teile, trum, z, zeig, zugkurve, zugstab } from './erklaerung-bilder';
import * as B from './bilder';
import { SPLINT, spannrolle } from './probetest';
import { REGEL, re, rm, ziffern, type Gewinde, type Klasse } from './rechnen';

const R1 = { resultat: true };
type P = [string, Bild];
const V = (o: Parameters<typeof B.verbindung>[0]): Bild => () => B.verbindung(o);
const FUGE = rutschen(V({ art: 'durchsteck', titel: 'Teile rutschen hin und her' }));
const EL: Bild[] = (['spannscheibe', 'sperrzahn', 'klebstoff', 'kronenmutter', 'draht', 'klemmteil', 'federring', 'zahnscheibe'] as B.Element[]).map((e) => () => B.element(e));

const SV30: P[][] = [
  [
    ['Nach dem Anziehen werden Rauheiten flach. Die Teile rücken näher zusammen, und die Schraube verliert Spannung. Das heisst Setzen.', setzen(true)],
    ['Die Spannscheibe ist gewölbt und sehr steif. Sie federt den kleinen Weg nach. F_V bleibt fast gleich. Richtig: <b>Setzsicherung</b>.', abfall('sicher', 'mit Spannscheibe')],
    ['«Losdrehsicherung» stimmt nicht. Gegen das Drehen durch Querkräfte sperrt die Scheibe nicht. Dafür braucht es Zähne oder Klebstoff.', FUGE],
  ],
  [
    ['Schau unter den Kopf. Dort sind schräge Zähne. In Löserichtung stehen sie steil.', EL[1]],
    ['Beim Lösen müssten sie den Stahl vor sich herschieben. Das ist Formschluss. F_V bleibt gross. Richtig: <b>Losdrehsicherung</b>.', halten(3)],
    ['«Verliersicherung» wäre zu schwach beschrieben. Die lässt etwas Drehen zu. Warnung: In gehärtete Teile können die Zähne nicht eindringen.', halten(2)],
  ],
  [
    ['Der Klebstoff steckt in kleinen Kapseln auf dem Gewinde. Beim Einschrauben platzen sie, und der Spalt füllt sich.', EL[2]],
    ['Ausgehärtet sind beide Gewinde verbunden. Nichts bewegt sich mehr. Richtig: <b>Losdrehsicherung</b>.', halten(3)],
    ['«Setzsicherung» passt nicht. Klebstoff federt nicht nach. Werden die Auflagen flacher, kann er F_V nicht zurückbringen.', setzen(true)],
  ],
  [
    ['Der Splint geht quer durch die Schraube und liegt in einem Schlitz der Krone. Im Schlitz bleibt etwas Luft.', EL[3]],
    ['Die Mutter kann sich ein wenig drehen. F_V sinkt dabei. Aber sie fällt nie ab. Richtig: <b>Verliersicherung</b>.', halten(2)],
    ['«Losdrehsicherung» ist die häufigste Verwechslung. Sie müsste die Vorspannkraft halten. Das kann der Splint nicht.', halten(3)],
  ],
  [
    ['Der Draht läuft durch Löcher in den Köpfen. Will eine Schraube aufgehen, zieht sie die andere fest.', EL[4]],
    ['Der Draht gibt aber etwas nach. Ein Teil von F_V geht verloren, die Schrauben bleiben da. Richtig: <b>Verliersicherung</b>.', halten(2)],
    ['«Losdrehsicherung» wäre zu viel versprochen. Dafür müsste jede kleine Drehung gesperrt sein.', halten(3)],
  ],
  [
    ['Oben in der Mutter sitzt ein Kunststoffring. Das Gewinde drückt sich hinein, und er klemmt.', EL[5]],
    ['Klemmen bremst, es sperrt nicht ganz. Die Mutter löst sich etwas und bleibt dann stehen. Richtig: <b>Verliersicherung</b>.', halten(2)],
    ['Der Name «selbstsichernde Mutter» verleitet zu «Losdrehsicherung». Gesichert ist nur, dass sie nicht abfällt.', halten(3)],
  ],
  [
    ['Der Federring ist an einer Stelle offen und leicht verdreht. Er soll wie eine Feder drücken.', EL[6]],
    ['Eine 8.8-Schraube presst ihn ganz flach. Danach ist er nur noch eine schmale Scheibe. Richtig: <b>unwirksam ab 8.8</b>.', flachDruck('federring')],
    ['«Setzsicherung» wäre sein Zweck. Dafür müsste er bei voller Vorspannkraft noch federn. Das kann nur die steife Spannscheibe.', EL[0]],
  ],
  [
    ['Die Zähne der Scheibe sind leicht verdreht. Sie sollen federn und sich festkrallen.', EL[7]],
    ['Bei einer 8.8-Schraube liegen sie flach. Die Federwirkung ist weg. Richtig: <b>unwirksam ab 8.8</b>.', flachDruck('zahnscheibe')],
    ['Nicht verwechseln: Die Sperrzahnschraube ist eine «Losdrehsicherung». Ihre Zähne sind fest am Kopf und drücken sich ins Teil.', EL[1]],
  ],
];
const SV31: P[][] = [
  [
    ['Suche das Schlüsselwort. Es heisst «Rauheitsspitzen eingeebnet». Vor dem Anziehen sehen die Flächen unter der Lupe so aus.', setzen(false)],
    ['Unter Druck werden die Spitzen flach. Der Kopf rückt etwas nach. Die Schraube wird kürzer und zieht weniger. Das heisst <b>Setzen</b>.', setzen(true)],
    ['«Kriechen» ist verwandt. Dort fliesst aber der ganze Werkstoff, langsam und vor allem bei Wärme. Setzen passiert am Anfang und hört auf.', abfall('setzen', 'fällt kurz, bleibt dann')],
    ['Was hilft? Wenige und glatte Trennfugen. Eine Spannscheibe federt den Weg nach.', EL[0]],
  ],
  [
    ['Zwei Schlüsselwörter: «heiss» und «langsam fliesst». Die Flächen sind dabei nicht das Problem.', V({ art: 'durchsteck', FV: 'F_V', titel: 'heisses Bauteil' })],
    ['Der Werkstoff gibt unter der Pressung dauernd etwas nach. F_V sinkt immer weiter. Das heisst <b>Kriechen</b>.', abfall('kriechen', 'sinkt immer weiter')],
    ['«Setzen» hört nach kurzer Zeit auf. Die Spitzen sind dann flach. Vergleiche die zwei Kurven.', abfall('setzen', 'fällt kurz, bleibt dann')],
    ['Was hilft? Eine grössere Auflage mit weniger Pressung und eine lange Klemmlänge.', V({ art: 'durchsteck', FV: 'F_V', Lk: 'L_k', titel: 'lange Klemmlänge' })],
  ],
  [
    ['Schlüsselwörter: «Querkräfte» und «hin und her». Die Teile rutschen in der Trennfuge.', FUGE],
    ['Bei jedem Rutschen verliert das Gewinde kurz den Halt. Die Mutter dreht ein kleines Stück zurück. Das heisst <b>Losdrehen</b>.', abfall('losdrehen', 'fällt ganz ab')],
    ['Bei «Setzen» und «Kriechen» dreht sich nichts. Dort wird nur der Weg kürzer. Hier dreht die Mutter von selbst.', abfall('setzen', 'Setzen: ohne Drehen')],
    ['Was hilft? Mehr Vorspannkraft gegen das Rutschen, Klebstoff oder Sperrzähne.', halten(3)],
  ],
];
const FALL: { kurz: string; warum: string }[] = [
  { kurz: 'Das Gewinde beginnt gleich unter dem Deckel. Die blaue Klemmlänge ist sehr kurz.', warum: 'Eine kurze Schraube dehnt sich fast nicht. Etwas Setzen, und die Spannung ist weg.' },
  { kurz: 'Das Gewinde beginnt erst tiefer im unteren Teil. Der Schaft ist überall gleich dick.', warum: 'Die Schraube ist länger eingespannt und kann sich mehr dehnen.' },
  { kurz: 'Das Gewinde beginnt tiefer, und der Schaft ist in der Mitte dünner.', warum: 'Der dünne Schaft federt noch besser als ein dicker.' },
  { kurz: 'Zwischen Kopf und Deckel sitzt eine Hülse. Die blaue Klemmlänge ist am grössten.', warum: 'Eine lange Schraube dehnt sich viel. Setzen und Querkräfte machen ihr wenig aus.' },
];
const SV34: P[][] = [
  [
    ['Ein Federring soll nachfedern. Dafür braucht er noch etwas Weg zum Zusammendrücken.', bildVon('sv34', { i: 0 })],
    ['Rechts siehst du die 8.8-Schraube. Der Ring liegt flach, sein Weg ist aufgebraucht. <b>Die grosse Vorspannkraft drückt sie flach, sie federn nicht mehr.</b>', flachDruck('federring')],
    ['«Sie sind zu weich und brechen beim Anziehen sofort» stimmt nicht. Sie bleiben ganz, sie wirken nur nicht. Gegen Setzen nimmt man die Spannscheibe.', EL[0]],
  ],
  [
    ['Beim Drehmomentschlüssel streut F_V stark. Du musst also mit dem kleinsten möglichen Wert rechnen und eine grössere Schraube wählen.', streuung(3)],
    ['Beim Drehwinkel ist der Balken kurz. Der kleinste Wert liegt nahe am Sollwert. <b>Die Streuung ist klein, man muss weniger Reserve einrechnen.</b>', streuung(2)],
    ['Dazu nutzt man R_e fast ganz aus. «Die Schraube wird härter und darum fester» ist falsch. Der Werkstoff bleibt gleich.', zugkurve({ Re: 640, Rm: 800, tRe: 'R_e', ist: { v: 590, t: 'gut ausgenutzt' }, zone: 'elastisch' })],
  ],
  [
    ['Ziehe die Mutter an. Die Schraube wird länger, also gezogen. Die Teile werden dünner, also gedrückt.', () => B.federbild()],
    ['Eine weiche Zugfeder ändert ihre Kraft kaum, wenn sich der Weg wenig ändert. Darum soll die Schraube weich sein, die Teile steif.', V({ art: 'dehn', FV: 'F_V', titel: 'elastische Schraube' })],
    ['Richtig: <b>Schraube wie Zugfeder, Teile wie Druckfeder; die Schraube soll elastischer sein.</b>', bildVon('sv34', { i: 2 })],
    ['Vorsicht beim Schluss: «die Teile sollen elastischer sein» wäre schlecht. Weiche Teile geben nach. Dann nimmt die Schraube mehr von der wechselnden Last F_B auf und ermüdet.', V({ art: 'durchsteck', FV: 'F_V', FB: 'F_B', titel: 'wechselnde Last' })],
  ],
];

export const SICHERUNG: SchrittMap = {
  sv30: (p: { i: number }) => E([[gegGes('das Bild vom Element, Schrauben der Klasse 8.8', 'Art der Sicherung'), bildVon('sv30', p)], ...SV30[p.i]]),
  sv31: (p: { i: number }) => E([[gegGes('F_V ist kleiner geworden', 'Name der Ursache'), bildVon('sv31', p)], ...SV31[p.i]]),

  sv32: (p: { d: number; t1: number; t2: number }) => {
    const Lk = p.t1 + p.t2, x = Lk / p.d, ok = x >= 5, noe = 5 * p.d, bild = bildVon('sv32', p), b1 = tausche(bild, ['L_k', `L_k = ${Lk}`]);
    return E([
      [gegGes(`M${p.d}, ${l(`t_1 = ${p.t1} mm`)}, ${l(`t_2 = ${p.t2} mm`)}, dynamische Querkräfte`, 'L_k : d und was gilt'), bild],
      ['Die Klemmlänge geht vom Kopf bis zur Mutter. Dazwischen liegen beide Teile. Nur dieses Stück der Schraube wird gedehnt.', zeig(bild, 'schaft')],
      [`Zähle die Dicken zusammen: ${eq(`${l('L_k')} = ${p.t1} mm + ${p.t2} mm = ${l(`${Lk} mm`)}`)}`, mitZeilen(bild, [`L_k = ${p.t1} + ${p.t2} = ${Lk} mm`], R1)],
      [`a) Wie viele Schrauben-⌀ sind das? ${eq(`L_k : d = ${Lk} mm : ${p.d} mm = ${z(x)}`)}. Die Einheit fällt weg.`, balken('Klemmlänge und Durchmesser', [['L_k', Lk, `${Lk} mm`], ['d', p.d, `${p.d} mm`, '#ffd84d']])],
      [`b) Die Grenze ist 5. Eine lange Schraube dehnt sich genug und bleibt gespannt. ${z(x)} ist ${ok ? 'mindestens' : 'kleiner als'} 5. Richtig: <b>${ok ? 'Ohne weitere Massnahmen ausreichend gesichert.' : 'Sicherungsmassnahme nach Tabelle vorsehen.'}</b>`, balken('Vorhandene und nötige Klemmlänge', [['L_k', Lk, `${Lk} mm`, ok ? '#cfe8d8' : '#f0d3d3'], ['5 · d', noe, `${noe} mm`, '#ffd84d']])],
      ['«Ein Federring unter der Mutter genügt» ist immer falsch. Eine hochfeste Schraube drückt ihn flach.', flachDruck('federring')],
      [`Kontrolle rückwärts: Nötig wären ${eq(`5 · ${p.d} mm = ${noe} mm`)}. ${ok ? `Vorhanden sind ${Lk} mm. Das reicht.` : `Es fehlen ${eq(`${noe} mm − ${Lk} mm = ${noe - Lk} mm`)}. Eine Hülse in dieser Länge wäre auch eine Lösung.`}`, mitZeilen(b1, [`5 · ${p.d} = ${noe} mm`])],
    ]);
  },

  sv33: (p: { r: number[]; q: number }) => {
    const ziel = [3, 0, 2, 1][p.q], i = p.r.indexOf(ziel), nah = [2, 1, 1, 2][p.q], j = p.r.indexOf(nah), b = bildVon('sv33', p), AB = 'ABCD';
    const start = ['Losdrehsicher ist, was sich viel dehnen kann. Vergleiche also die blauen Klemmlängen und die Schäfte.', 'Wenig sicher ist, was sich kaum dehnt. Suche also die kürzeste blaue Klemmlänge.', 'Suche zuerst alle Bilder, bei denen das Gewinde erst tiefer beginnt. Schau dann, wo der Schaft dünner wird.', 'Suche zuerst alle Bilder, bei denen das Gewinde erst tiefer beginnt. Streiche dann Hülse und dünnen Schaft.'][p.q];
    return E([
      [gegGes('vier Schraubenstellen A bis D', 'Buchstabe'), b],
      [start, V({ art: 'kopf', Lk: 'L_k', titel: 'Klemmlänge' })],
      [`${FALL[ziel].kurz} Das ist Bild <b>${AB[i]}</b>, ${['die kurze Verschraubung', 'das zurückversetzte Gewindeloch', 'die Ausführung mit Dehnschaft', 'die Ausführung mit Klemmhülse'][ziel]}. ${FALL[ziel].warum}`, fallFeld(b, i)],
      [`Nahe dran ist ${AB[j]}. ${FALL[nah].kurz} Das ist also ein anderer Fall.`, fallFeld(b, j)],
      ['Merke die Reihe: kurz, tieferes Gewinde, dünner Schaft, Hülse. Von Schritt zu Schritt federt die Schraube mehr.', balken('Wie viel die Schraube federt (schematisch)', [['kurz', 1, 'wenig', '#f0d3d3'], ['tieferes Gewinde', 2, 'mehr'], ['mit Dehnschaft', 3.2, 'viel'], ['mit Klemmhülse', 4.6, 'am meisten', '#cfe8d8']])],
    ]);
  },

  sv34: (p: { i: number }) => {
    const [a, ...rest] = SV34[p.i];
    return E([[gegGes(['Federringe und Zahnscheiben ab Klasse 8.8', 'Vorspannkraft wird ganz ausgenützt', 'Vergleich mit Federn'][p.i], 'die richtige Begründung'), p.i === 2 ? V({ art: 'durchsteck', FV: 'F_V', titel: 'Verspannte Teile' }) : bildVon('sv34', p)], a, ...rest]);
  },

  sv35: (p: { FS: number; alpha: number; mu: number }) => {
    const N = p.FS * 1000, a = (p.alpha * Math.PI) / 180, FH = N * Math.sin(a), FN = ru(N * Math.cos(a)), FR = p.mu * FN, ja = FH < FR, bild = bildVon('sv35', p), al = g(p.alpha), t4 = (x: number) => fmt(x, 3);
    return E([
      [gegGes(`${f(`F_S = ${g(p.FS)} kN = ${fmt(N)} N`)}, ${l(`α = ${al}°`)}, μ = ${g(p.mu)}`, 'F_H, F_N, F_R und ob das Gewinde selbsthemmend ist'), bild],
      ['Abgewickelt ist der Gewindegang eine Rampe. Der Klotz ist die Mutter. Die Last drückt senkrecht nach unten. Rutscht der Klotz von selbst?', hebe(bild, `F_S = ${g(p.FS)} kN`)],
      [`a) Ein kleiner Teil der Last zieht den Klotz die Rampe hinunter. Das ist der Sinus-Teil: ${eq(`${f('F_H')} = ${fmt(N)} N · sin ${al}° = ${f(`${z(FH)} N`)}`)}`, rampe(p.alpha, ['H'])],
      [`b) Der grosse Teil presst ihn auf die Rampe. Das ist der Cosinus-Teil: ${eq(`${f('F_N')} = ${fmt(N)} N · cos ${al}° = ${f(`${z(FN)} N`)}`)}`, pressung(p.alpha)],
      [`c) Nur aus dieser Pressung entsteht Reibung: ${eq(`${f('F_R')} = ${g(p.mu)} · ${z(FN)} N = ${f(`${z(FR)} N`)}`)}. Sie bremst, zeigt also die Rampe hinauf.`, rampe(p.alpha, ['R'])],
      [`d) Wer ist stärker? F_H zieht mit ${z(FH)} N, F_R hält mit ${z(FR)} N. Richtig: <b>${ja ? 'Ja, F_H < F_R' : 'Nein, F_H > F_R'}</b>. ${ja ? 'Die Mutter bleibt stehen.' : 'Die Mutter dreht sich von selbst hinunter.'}`, balken('Hangabtrieb und Reibung', [['F_H', FH, `${z(FH)} N`, '#f3b5cc'], ['F_R', FR, `${z(FR)} N`, ja ? '#cfe8d8' : '#f0d3d3']])],
      [`Kontrolle ohne Kräfte: Es genügt, tan α mit μ zu vergleichen. ${eq(`tan ${al}° = ${t4(Math.tan(a))}`)} ist ${ja ? 'kleiner' : 'grösser'} als μ = ${g(p.mu)}. Also ${ja ? 'selbsthemmend' : 'nicht selbsthemmend'}. Die Last spielt dafür keine Rolle.`, mitZeilen(bild, [`tan ${al}° = ${t4(Math.tan(a))}`, `μ = ${g(p.mu)}`])],
    ]);
  },

  sv36: (p: { d: Gewinde }) => {
    const d3 = REGEL[p.d].d3, dT = 0.9 * d3, bild = bildVon('sv36', p), q = (dT / d3) ** 2;
    return E([
      [gegGes(`Dehnschraube M${p.d}, ${l(`d_3 = ${g(d3)} mm`)}`, 'Schaft-⌀ d_T und warum es keine Sicherung braucht'), bild],
      ['Der gelbe Schaft soll sich dehnen, nicht das Gewinde. Darum muss er dünner sein als die dünnste Stelle im Gewinde. Das ist der Kern-⌀ d_3.', zeig(bild, 'dehn')],
      [`a) 90 % sind 0,9: ${eq(`${l('d_T')} = 0,9 · ${g(d3)} mm = ${l(`${z(dT)} mm`)}`)}`, mitZeilen(zeig(bild, 'dehn'), [`d_T = 0,9 · ${g(d3)} = ${z(dT)} mm`], R1)],
      ['b) Die gedehnte Schraube wirkt wie eine lange, weiche Feder. Setzen sich die Teile etwas, zieht sie weiter. <b>Der lange, dünne Schaft dehnt sich elastisch und hält F_V.</b>', abfall('sicher', 'F_V bleibt fast gleich')],
      ['«Der dicke Schaft füllt die Bohrung und sperrt die Querkraft» beschreibt die Passschraube. Die Dehnschraube hat viel Luft im Loch.', V({ art: 'pass', titel: 'Passschraube' })],
      [`Kontrolle: ${eq(`${z(dT)} mm : ${g(d3)} mm = ${fmt(dT / d3, 2)}`)}. Der Schaft ist dünner als der Kern. Seine Fläche ist ${eq(`0,9² = ${fmt(q, 2)}`)}, also etwa 81 % vom Kern. Dort dehnt er sich zuerst.`, balken('Kern-⌀ und Schaft-⌀', [['d_3', d3, `${g(d3)} mm`], ['d_T', dT, `${z(dT)} mm`, '#ffd84d']])],
    ]);
  },

  sv47: (p: { M: number; L: number }) => {
    const b = bildVon('sv47', p), bez = `Sechskantschraube ISO 4017-M${p.M}×${p.L}-8.8`;
    return E([
      [gegGes(`Sechskantschraube M${p.M} × ${p.L}, Gewinde bis zum Kopf, 8.8, anaerober Klebstoff, H317`, 'Bezeichnung, «anaerob», Wirkung und Schutz'), b],
      ['Die Schraube presst die Scheibe gegen die Achse. Die Rolle läuft daneben und rüttelt an ihr. Darum kommt Klebstoff ins Gewinde.', hebe(b, 'Pos. 4', 'mit Klebstoff')],
      [`a) Sechskantkopf mit Gewinde bis zum Kopf heisst ISO 4017. Richtig: <b>${bez}</b>. ISO 4014 hätte einen glatten Schaft.`, teile([['ISO 4017', 'Gewinde bis Kopf'], [`M${p.M}×${p.L}`, 'Gewinde × Länge'], ['8.8', 'Klasse']], 0)],
      ['b) «Aerob» hat mit Luft zu tun, «an» heisst ohne. In der Flasche ist Luft, er bleibt flüssig. Richtig: <b>Er härtet im engen Gewindespalt aus, wenn keine Luft dazukommt.</b> An der Luft mit Feuchtigkeit härtet Sekundenkleber.', () => B.element('klebstoff', { name: false })],
      ['c) Zwischen den Gewinden ist etwas Spiel. Der Klebstoff füllt es und verbindet die Flanken. Richtig: <b>Er füllt das Spiel im Gewinde und verhindert das Losdrehen.</b> Vorspannung gibt nur das Anziehen.', halten(3)],
      ['d) Die erste Ziffer hilft: H2 ist Brand, H3 Gesundheit, H4 Umwelt. H317 betrifft die Haut. Richtig: <b>Er kann allergische Hautreaktionen verursachen: Handschuhe tragen.</b>', tab('H-Sätze', [['H-Satz', 'Gefahr'], ['H2..', 'Brand, Explosion'], ['H3..', 'Gesundheit'], ['H4..', 'Umwelt']], [150, 320], 2)],
    ]);
  },

  sv48: (p: { z: { M: number; d: number; s: number }; L: number }) => {
    const i = SPLINT.findIndex((q) => q.M === p.z.M), bez = `Splint ISO 1234-${g(p.z.d)}×${p.L}-St`, b = bildVon('sv48', p);
    return E([
      [gegGes(`Kronenmutter M${p.z.M}, Schlüsselweite ${p.z.s} mm, Splint aus Stahl, ${l(`${p.L} mm`)} lang`, 'Splint-⌀, Bezeichnung, Art der Sicherung, Wiederverwendung'), b],
      [`Suche in der Tabelle zuerst das Gewinde. Der Splint geht quer durch den Bolzen. Darum hängt seine Dicke von M${p.z.M} ab, nicht von der Schlüsselweite.`, b],
      [`a) In der Zeile M${p.z.M} steht das Nennmass ${l(`${g(p.z.d)} mm`)}.`, tab('Splint nach Gewinde', [['Gewinde', 'Splint d'], ...SPLINT.slice(Math.max(0, i - 1), i + 2).map((q) => [`M${q.M}`, g(q.d)])], [200, 200], Math.min(i, 1) + 1)],
      [`b) Reihenfolge: Norm, Dicke × Länge, Werkstoff. Richtig: <b>${bez}</b>. Vorne steht die Dicke vom Splint, nicht das Gewinde ${p.z.M}.`, teile([['ISO 1234', 'Splint'], [`${g(p.z.d)}×${p.L}`, 'Dicke × Länge'], ['St', 'Stahl']], 1)],
      ['c) Im Schlitz der Krone bleibt etwas Luft. Richtig: <b>Verliersicherung: Die Mutter kann sich etwas drehen, fällt aber nicht ab.</b> Bei einer Losdrehsicherung bliebe F_V erhalten.', halten(2)],
      ['Zum Sichern biegst du die Schenkel um. Sie bleiben gebogen. Das ist eine bleibende Verformung.', biegen(1)],
      ['d) Zum Ausbauen musst du sie gerade biegen. Beim nächsten Mal wäre es das dritte Biegen an derselben Stelle. Richtig: <b>Nein, weil die umgebogenen Schenkel beim zweiten Biegen brechen können.</b>', biegen(2)],
    ]);
  },

  sv49: (p: { FV: number; grad: number; M: Gewinde; kl: Klasse }) => {
    const c = p.FV * Math.cos((p.grad * Math.PI) / 180), F1 = ru(c), FZ = ru(2 * F1), S0 = REGEL[p.M].S, s0 = ru(FZ / S0), Re = re(p.kl), nu = Re / s0, [a, b] = ziffern(p.kl), bild = bildVon('sv49', p);
    return E([
      [gegGes(`${f(`F_V = ${fmt(p.FV)} N`)} je Trum, ${l(`α = ${p.grad}°`)}, M${p.M}, ${p.kl}, S = ${g(S0)} mm²`, 'F_Z, σ_z, Sicherheit ν und Aufgabe der Stange'), bild],
      ['Zwei Riementrume ziehen an der Rolle nach oben. Die Stange hält nach unten dagegen. Schau zuerst, was ein Trum allein macht.', hebe(bild, 'Trum 1', 'Trum 2')],
      [`Zerlege die schräge Kraft. Der Teil längs der Stange liegt am Winkel an, also Cosinus: ${eq(`${fmt(p.FV)} N · cos ${p.grad}° = ${f(`${z(F1)} N`)}`)}`, trum(p.grad, 'F_V', `${z(F1)} N`)],
      [`a) Links und rechts ziehen gleich. Die Querteile heben sich auf, die Längsteile zählen doppelt: ${eq(`${f('F_Z')} = 2 · ${z(F1)} N = ${f(`${z(FZ)} N`)}`)}`, mitZeilen(trum(p.grad, 'F_V', undefined, true), [`F_Z = 2 · ${z(F1)} = ${z(FZ)} N`], R1)],
      [`b) Im Gewinde trägt nur der Spannungsquerschnitt S: ${eq(`σ_z = ${z(FZ)} N : ${g(S0)} mm² = ${z(s0)} N/mm²`)}`, zugstab(`F_Z = ${z(FZ)} N`, `S = ${g(S0)} mm²`, `σ_z = ${z(s0)} N/mm²`)],
      [`c) Aus ${p.kl} folgt ${eq(`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`)}. Die Sicherheit ist ${eq(`ν = ${Re} : ${z(s0)} = ${z(nu)}`)}`, zugkurve({ Re, Rm: rm(p.kl), tRe: `R_e = ${Re}`, ist: { v: s0, t: `σ_z = ${z(s0)}` }, zone: 'elastisch' })],
      ['d) Dreht man die Mutter unten, wandert die Rolle. Ein länger gewordener Riemen wird wieder straff. Richtig: <b>Sie verstellt die Rolle, damit man den Riemen spannen und nachspannen kann.</b> Ein Drehmoment überträgt sie nicht, denn die Rolle dreht frei.', hebe(bild, 'Mutter zum Spannen')],
      [`Kontrolle: Stünden die Trume parallel zur Stange, wäre F_Z = 2 · ${fmt(p.FV)} N = ${fmt(2 * p.FV)} N. Schräg muss es weniger sein. ${z(FZ)} N passt.`, () => spannrolle({ ...p, kraefte: true })],
    ]);
  },
};
