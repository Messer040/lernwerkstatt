// Bild-Erklärung Probeklausur Federn (fdk1–fdk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import type { ChoiceAsk } from '../../../core/types';
import { fmt } from '../../../core/zahl';
import { FEDER, NACHBAR } from './aufgaben';
import * as B from './bilder';
import type { Art, Ersatz, Form, Laenge } from './bilder';
import { ROLLEN, TXT, richtig, rolleBild, rollenTafel, urteile } from './erklaerung-arten';
import * as H from './erklaerung-bilder';
import { res } from './erklaerung-bilder';
import { FORMSATZ, ZUSTAND, kombiLinie, messung } from './erklaerung-rechnen';
import { KLAUSUR as K } from './klausur';
import { dreiLaengen } from './probetest';

const ABC = 'ABCD';
/** Wie ANWENDUNG in klausur.ts: [Feder, Hinweis im Beispiel, warum]. */
const ANW: [Art, string, string][] = [
  ['blatt', 'Ein Bahnwaggon ist schwer. Die Achse soll federn und trotzdem am Ort bleiben.', 'Der Stapel Blätter trägt viel und führt die Achse in Längsrichtung.'],
  ['dreh', 'Am Kraftgerät drehst du einen Arm um ein Gelenk. Die Feder soll gegen dieses Drehen wirken.', 'Ihre zwei Schenkel liegen am Gestell und am Arm. Drehst du den Arm, wickelt sie sich enger.'],
  ['druck', 'Das Rad drückt von unten, das Motorrad von oben. Dazwischen wird die Feder kürzer.', 'Sie hat Luft zwischen den Windungen und stützt sich auf flachen Enden ab.'],
  ['zug', 'An die Federwaage hängst du etwas an. Die Last zieht nach unten.', 'Nur sie hat Ösen. In eine kommt der Haken mit der Last.'],
];
/** Wie BEL in klausur.ts (gleiche Reihenfolge). */
const BEL: Record<Art, string> = {
  zug: 'Wo Ösen sind, wird gezogen.', druck: 'Wo Luft zwischen den Windungen ist, kann man drücken.', gummi: 'Wo ein Block zwischen zwei Platten sitzt, wird gedrückt.', ring: 'Wo Ringe lose ineinander stecken, darf man nur drücken.',
  drehstab: 'Wo Hebel an einem Stab sitzen, wird gedreht.', spiral: 'Wo innen eine Achse sitzt und aussen alles fest ist, wird gedreht.', dreh: 'Wo Schenkel abstehen, wird gedreht.',
  blatt: 'Zwischen Mitte und Enden ist viel Abstand. Dort biegt es sich.', teller: 'Zwischen Innenrand und Aussenrand ist Abstand. Dort wird der Kegel flach.', membran: 'Innen sind die Zungen, aussen ist der Rand. Dazwischen federt es.', form: 'Wo eine Öffnung ist, wird beim Einbau gespreizt.',
};
/** Wie ROLLE in klausur.ts: je zwei Beispiele. */
const BSP = [
  ['Du ziehst einmal auf. Danach läuft die Uhr stundenlang ohne deine Hilfe.', 'Zuerst drehst du den Schlüssel. Dann fährt das Auto mit der Arbeit aus der Feder.'],
  ['Fährt der Kran zu weit, prallt er an. Der Puffer macht aus dem Schlag ein weiches Bremsen.', 'Der Kompressor zittert dauernd. Der Gummi lässt das Zittern nicht in den Boden.'],
  ['Nimmst du den Fuss weg, geht das Pedal von selbst zurück. Sonst gäbe das Auto weiter Gas.', 'Nach dem Drücken kommt der Knopf von selbst wieder heraus. Das macht die Feder.'],
  ['Zwei Kilo Äpfel dehnen die Feder doppelt so weit wie ein Kilo. Die Skala zeigt es an.', 'Du ziehst am Haken, und der Zeiger zeigt die Kraft in Newton.'],
];
const FEDERFORM: Record<'druck' | 'gummi' | 'saeule', [string, Form, string]> = {
  druck: ['Schraubendruckfeder', 'linear', 'Alle Windungen sind gleich. Jeder Millimeter kostet gleich viel Kraft dazu.'],
  gummi: ['Gummifeder', 'progressiv', 'Der Gummi kann immer weniger ausweichen. Jeder Millimeter kostet mehr Kraft als der vorige.'],
  saeule: ['Tellerfedersäule', 'degressiv', 'Je flacher die Teller schon sind, desto weniger Kraft kostet der nächste Millimeter dazu.'],
};

type Aus = [string, Bild];
const vb: Bild = () => B.vorspannung(), zu: Bild = () => B.zuordnung(false, false);
/** Gleiche Reihenfolge wie VOR in klausur.ts. */
const VOR: Aus[] = [
  ['Vergleiche die Flächen bis zum gleichen Weg. Unter B liegt zusätzlich ein ganzer Streifen. Mehr Fläche heisst mehr Arbeit.', () => B.vorspannung(true)],
  ['Hart heisst steil. Die gelbe Linie B ist aber genau gleich steil wie A. Sie liegt nur höher.', dazu(vb, (s) => H.halo(s, 'M90,222.5L468,80.75', 16))],
  ['Linie B beginnt am gelben Kreis. Drückst du weniger stark, bewegt sich nichts. Erst darüber gibt die Feder nach.', H.ring(vb, 90, 222.5, 18)],
  ['Im Nullpunkt beginnt nur Linie A. Bei B wirkt schon beim Weg 0 die <b>Vorspannkraft</b>.', H.ring(vb, 90, 290, 18)],
  ['Die lange Feder hat mehr Windungen. Jede gibt ein Stück nach. Das ergibt mehr Weg bei gleicher Kraft, also weicher.', H.feld(zu, [498, 264, 84, 184])],
  ['Wechselsinnig heisst gegeneinander. Die gleiche Kraft geht durch alle Teller, und jeder gibt seinen Weg dazu. Im Diagramm enden alle Linien auf gleicher Höhe.', () => B.tellerReihe(4)],
  ['Gleichsinnig heisst ineinander. Die Teller werden gemeinsam flach, der Weg bleibt gleich. Dafür wird die <b>Kraft</b> grösser.', H.schichten([3])],
  ['Degressiv heisst: Die Linie wird immer flacher. Ein Teller ist gegen Ende fast flach und wehrt sich weniger stark. Eine Gerade ist nur eine Vereinfachung.', H.formGelb(() => B.kennArten('saeule', ['linear', 'progressiv', 'degressiv']), 'degressiv')],
];

export const KLAUSUR: SchrittMap = {
  fdk1: (p: { i: number; t: Art[] }) => {
    const [a, wo, warum] = ANW[p.i], b: Bild = () => B.tafel(p.t), n = NACHBAR[a][0], zyk: Bild = () => dreiLaengen(200, [{ name: 'vorher', L: 200, zeichen: 'L_0' }, { name: 'belastet', L: 130, zeichen: 'L', F: 'F' }, { name: 'nachher', L: 200, zeichen: 'L_0' }]);
    return E([
      ['Drücke in Gedanken auf eine Feder und lass wieder los. Zwei Fragen: Wird sie wieder gleich lang? Und wo bleibt die Arbeit, die du hineingesteckt hast?', b],
      [`a) Nachher ist sie genau so lang wie vorher. Das heisst elastisch. Beim Loslassen drückt sie zurück, also war die Arbeit gespeichert. <b>${richtig(K, 'fdk1', p, 0)}</b>`, zyk],
      ['«Plastisch» wäre das Gegenteil: Die Form bleibt verändert, wie bei Knete. Und Wärme entsteht vor allem in einem Dämpfer, nicht in der Feder.', H.tafel('Zwei ähnliche Wörter', [['elastisch', 'geht ganz zurück', true], ['plastisch', 'bleibt verformt', false]], { gelb: [0] })],
      [`b) ${wo} Benenne nun alle vier Federn.`, H.namen(p.t)],
      [`Hier sitzt <b>Feder ${ABC[p.t.indexOf(a)]}</b>, die ${FEDER[a][0]}. ${warum}`, H.zelle(b, p.t.indexOf(a))],
      [`Die ${FEDER[n][0]}, Feder ${ABC[p.t.indexOf(n)]}, passt nicht. So wird sie belastet: ${FEDER[n][2]}`, H.zelle(b, p.t.indexOf(n))],
    ]);
  },
  fdk2: (p: { t: Art[] }) => {
    const [x, y, z] = p.t, b: Bild = () => B.tafel(p.t);
    return E([
      ['Schau bei jeder Feder zuerst auf das Material: Draht, Band, Stab, Scheibe oder Block? Und dann auf die Enden. Die Enden verraten auch, wie sie belastet wird.', b],
      [`a) Feder A ist die <b>${FEDER[x][0]}</b>. ${TXT[x].merk}`, H.merk(x)],
      [`Verwechsle sie nicht mit der ${FEDER[NACHBAR[x][0]][0]}. ${TXT[x].nb}`, H.merk(NACHBAR[x][0])],
      [`b) Feder B ist die <b>${FEDER[y][0]}</b>. ${TXT[y].merk}`, H.merk(y)],
      [`c) Feder C ist die ${FEDER[z][0]}. ${BEL[z]}`, H.merk(z)],
      [`Also: <b>${richtig(K, 'fdk2', p, 2)}</b> ${TXT[z].wirkt}`, () => B.federbild(z, true)],
    ]);
  },
  fdk3: (p: { a: number; b: number; i: number; j: number }) => {
    const as = K.find((t) => t.id === 'fdk3')!.asks(p as never) as ChoiceAsk[], x = [1, 0, 3, 2][p.a];
    const nicht = ['Gefragt ist nicht ein Vorrat für später.', 'Ein Stoss wird hier nicht aufgefangen.', 'Es geht nicht darum, ein Teil zurückzuholen.', 'Abgelesen wird hier nichts.'][x];
    return E([
      ['Merke dir zu jeder Verwendung eine Frage. Dann musst du nichts auswendig aufsagen.', rollenTafel()],
      [`a) Es sind: <b>${richtig(K, 'fdk3', p, 0)}</b>. Achte auf kleine Fallen: Eine Feder führt nicht, erzeugt keine Energie und misst keine Drehzahl.`, rollenTafel([0, 1, 2, 3])],
      [`b) «${as[1].k.slice(3)}»: ${BSP[p.a][p.i]}`, rollenTafel([p.a])],
      [`Das ist ein <b>${ROLLEN[p.a]}</b>. ${ROLLEN[x]} passt nicht: ${nicht}`, rolleBild(p.a, p.a === 1 && p.i === 1)],
      [`c) «${as[2].k.slice(3)}»: ${BSP[p.b][p.j]} Das ist ein <b>${ROLLEN[p.b]}</b>.`, rolleBild(p.b, p.b === 1 && p.j === 1)],
    ]);
  },
  fdk4: (p: { r: number[] }) => {
    const b: Bild = () => B.werkstoffe(p.r), k = (w: number) => ABC[p.r.indexOf(w)];
    return E([
      ['Die Probe wird gezogen, bis sie reisst. Für eine Feder zählt nur der Anfang: Wie hoch kommt die Spannung, bevor sich etwas bleibend verformt?', b],
      [`a) Der gerade Anfang geht bei <b>Kurve ${k(0)}</b> am höchsten hinauf. Das ist Federstahl.`, H.stoffKurve(b, 0, true)],
      [`Kurve ${k(1)} ist Baustahl. Er fliesst früh und wird lang. Kurve ${k(2)} ist Grauguss. Er reisst, bevor er richtig nachgibt. Beide taugen nicht als Feder.`, H.stoffKurve(H.stoffKurve(b, 1), 2)],
      [`b) Gehe durch, was eine Feder erlebt. Daraus folgt: <b>${richtig(K, 'fdk4', p, 1)}</b>.`, H.tafel('Was erlebt eine Feder?', [['grosse Kraft', 'hohe Elastizitätsgrenze'], ['viele Lastwechsel', 'hohe Dauerfestigkeit'], ['Stösse', 'genügend Zähigkeit']])],
      ['«Kleine Zähigkeit» wäre schlimm: Beim ersten harten Stoss bricht die Feder wie Glas. Und «hohe Bruchdehnung» nützt nichts, denn das ist bleibende Dehnung.', H.stoffKurve(b, 2)],
      [`c) Federstahl muss hart und fest werden: <b>${richtig(K, 'fdk4', p, 2)}</b>. Glühen macht ihn weich. Einsatzhärten ändert nur die Randschicht.`, H.tafel('Was macht den Stahl federhart?', [['Härten, Vergüten', 'wird fest und zäh', true], ['Kaltverformen', 'Draht wird beim Ziehen fester', true], ['Glühen', 'wird weich', false], ['Einsatzhärten', 'nur aussen hart', false]], { gelb: [0, 1] })],
    ]);
  },
  fdk5: (p: { c: number; s: number }) => {
    const F = p.c * p.s, b: Bild = () => B.gedrueckt(`s = ${p.s}`), n = p.s * 1.25, D = H.dg({ sm: n, Fm: p.c * n, tx: [[p.s, `${p.s}`]], ty: [[F, fmt(F)]], lin: [[[[0, 0], [n, p.c * n]]]] });
    return E([
      [gegGes(`c = ${p.c} N/mm, ${l(`s = ${p.s} mm`)}`, `Bedeutung von c, ${f('F')}`), b],
      [`a) Die Einheit verrät die Antwort. N/mm heisst Newton pro Millimeter, also Kraft durch Weg: <b>${richtig(K, 'fdk5', p, 0)}</b>. Weg durch Kraft hätte die Einheit mm/N.`, H.bezeichnung('Einheit von c', [['N', 'Kraft F'], [':', 'durch'], ['mm', 'Weg s']], 0)],
      [`b) Gesucht ist die Kraft. Löse nach ${f('F')} auf: ${eq(`${f('F')} = c · ${l('s')}`)}. Der Weg ist schon in mm. So bleibt am Schluss nur N stehen.`, hebe(b, 'F', `s = ${p.s}`)],
      [`${eq(`${f('F')} = ${p.c} N/mm · ${p.s} mm = ${f(`${fmt(F)} N`)}`)}`, res(() => B.gedrueckt(`s = ${p.s}`, `F = ${fmt(F)} N`), `F = ${p.c} N/mm · ${p.s} mm = ${fmt(F)} N`)],
      [`Kontrolle rückwärts: Kraft durch Weg muss wieder c geben. ${eq(`${fmt(F)} N : ${p.s} mm = ${fmt(F / p.s)} N/mm`)}. Das stimmt. Im Diagramm liegt der Punkt auf der Geraden.`, D],
      [`c) Denk an zwei Federn mit gleichem Weg. Wer das grössere c hat, braucht mehr Kraft. Das heisst: <b>${richtig(K, 'fdk5', p, 2)}</b>. Im Diagramm ist diese Linie steil.`, dazu(() => B.hartWeich([50, 16, 4]), (s) => { H.halo(s, 'M90,290L274,60', 18); s.append(el('circle', { cx: 90, cy: 290, r: 4, fill: C.INK })); })],
    ]);
  },
  fdk6: (p: { a: 'druck' | 'gummi' | 'saeule'; b: 'druck' | 'gummi' | 'saeule'; r: Form[] }) => {
    const [, g, w] = FEDERFORM[p.a], [n, h, w2] = FEDERFORM[p.b], b: Bild = () => B.kennArten(p.a, p.r), x = (['linear', 'progressiv', 'degressiv'] as Form[]).find((q) => q !== g && q !== h)!;
    return E([
      ['Teile den Weg in gleiche Stücke. Frage bei jedem Stück: Brauche ich mehr, weniger oder gleich viel Kraft dazu? Das bestimmt die Form der Linie.', b],
      [`a) Zur Feder im Bild: ${w}`, H.stufen(g)],
      [`Die Linie ist also ${g}. Das ist <b>Kennlinie ${ABC[p.r.indexOf(g)]}</b>.`, H.formGelb(b, g)],
      [`b) Nun die ${n}: ${w2} Sie hat eine <b>${richtig(K, 'fdk6', p, 1)}</b>.`, H.stufen(h)],
      [`Übrig bleibt Kennlinie ${ABC[p.r.indexOf(x)]}. Dort kostet jedes Wegstück ${FORMSATZ[x]} Kraft dazu. Das passt zu keiner der beiden Federn.`, H.formGelb(b, x)],
      [`c) Die Fläche ist Höhe mal Breite, hier Kraft mal Weg. Das ist <b>${richtig(K, 'fdk6', p, 2)}</b>. Die Federrate wäre die Steigung.`, () => B.kennArten(p.a, p.r, g)],
    ]);
  },
  fdk7: (p: { F: number; ds: number; sa: number; sb: number }) => {
    const M = messung(p), { cc, a, b, D, s1, s2, f1, f2 } = M, d = p.sb - p.sa;
    return E([
      [gegGes(`Messung im Bild, Arbeitsbereich ${l(`${fmt(p.sa)} mm`)} bis ${l(`${fmt(p.sb)} mm`)}`, `c, ${f('F_1')}, ${f('F_2')}`), () => B.zugMessung(p)],
      [`Nimm die erste Messung: Bei ${f(`${fmt(p.F)} N`)} steht die Öse auf ${l(`${p.ds} mm`)}. Die Marken haben gleiche Abstände. Darum ist es egal, welche du nimmst.`, M.lesen],
      [`a) Kraft durch Weg: ${eq(`c = ${fmt(p.F)} N : ${p.ds} mm = ${cc} N/mm`)}. Ein so kleiner Wert heisst: sehr weiche Feder.`, res(M.lesen, `c = ${fmt(p.F)} N : ${p.ds} mm = ${cc} N/mm`)],
      [`Der Arbeitsbereich beginnt nicht bei 0. Die Wege ${l('s_1')} und ${l('s_2')} zählen aber trotzdem ab 0, vom Anfang der Skala.`, D([s1, s2], [])],
      [`b) ${eq(`${f('F_1')} = c · ${l('s_1')} = ${cc} N/mm · ${fmt(p.sa)} mm = ${f(`${a} N`)}`)}`, res(D([s1], [f1]), `F_1 = ${cc} · ${fmt(p.sa)} = ${a} N`)],
      [`c) ${eq(`${f('F_2')} = c · ${l('s_2')} = ${cc} N/mm · ${fmt(p.sb)} mm = ${f(`${b} N`)}`)}`, res(D([s1, s2], [f1, f2]), `F_2 = ${cc} · ${fmt(p.sb)} = ${b} N`)],
      [`Kontrolle: Der Bereich ist ${fmt(d)} mm breit, so viel wie ein Messschritt. Also muss die Kraft um ${fmt(p.F)} N steigen: ${eq(`${b} N − ${a} N = ${fmt(M.F2 - M.F1)} N`)}. Stimmt.`, D([s1, s2], [f1, f2], [[[p.sa, M.F1], [p.sb, M.F2], [p.sb, M.F1]]])],
    ]);
  },
  fdk8: (p: { a: 'reihe' | 'parallel'; k: number; r: Ersatz[] }) => {
    const R = p.a === 'reihe', R1 = p.k, R2 = 0.6 * p.k, R3 = R ? 0.375 * p.k : 1.6 * p.k, r2 = fmt(R2), r3 = fmt(R3, 3), b: Bild = () => B.kombi(p.a, p.r), q = (e: Ersatz) => ABC[p.r.indexOf(e)], sch: Bild = () => B.schaltung(p.a, [`R_1 = ${R1} N/mm`, `R_2 = ${r2} N/mm`]), F = R ? 3 * p.k : 16 * p.k;
    return E([
      [gegGes(`R_1 = ${R1} N/mm, R_2 = ${r2} N/mm, ${R ? 'hintereinander' : 'ineinander'}`, 'Linie 3, Erkenntnis, R_3'), b],
      [R ? 'Lege in Gedanken den Finger zwischen die Federn. Dort wirkt die gleiche Kraft wie ganz oben. Beide geben nach, also zählen die Wege zusammen.' : 'Drücke in Gedanken die obere Platte. Sie berührt beide Federn. Beide werden gleich viel kürzer, also zählen die Kräfte zusammen.', sch],
      [`a) Zusammen ${R ? 'gibt es mehr Weg. Die Linie muss flacher sein als 1 und als 2' : 'gibt es mehr Kraft. Die Linie muss steiler sein als 1 und als 2'}. Das ist <b>Linie ${q(p.a)}</b>.`, kombiLinie(b, p.a)],
      [`Linie ${q('mittel')} liegt zwischen den Federn. Sie wäre ein Durchschnitt. Den gibt es bei Federn nie.`, kombiLinie(b, 'mittel')],
      [`b) Erkenntnis: <b>${richtig(K, 'fdk8', p, 1)}</b>.`, () => B.kombi(p.a, p.r, true)],
      ...(R ? [
        [`c) Hier zählen die Kehrwerte zusammen: ${eq('1 : R_3 = 1 : R_1 + 1 : R_2')}. Auf einen Bruch gebracht ist das ${eq('R_3 = R_1 · R_2 : (R_1 + R_2)')}.`, mitZeilen(sch, ['1 : R_3 = 1 : R_1 + 1 : R_2', 'R_3 = R_1 · R_2 : (R_1 + R_2)'])] as Aus,
        [`${eq(`R_3 = ${R1} · ${r2} : (${R1} + ${r2}) = ${fmt(R1 * R2)} : ${fmt(R1 + R2)} = ${r3} N/mm`)}`, res(sch, `R_3 = ${fmt(R1 * R2)} : ${fmt(R1 + R2)} = ${r3} N/mm`)] as Aus,
        [`Kontrolle mit ${f(`F = ${F} N`)}: Feder 1 gibt ${eq(`${F} : ${R1} = 3 mm`)} nach, Feder 2 ${eq(`${F} : ${r2} = 5 mm`)}. Zusammen 8 mm. ${eq(`${F} N : 8 mm = ${r3} N/mm`)}. Stimmt.`, H.balken(`Wege bei F = ${F} N`, ['Feder 1', 3, '3 mm'], ['Feder 2', 5, '5 mm'])] as Aus,
      ] : [
        [`c) Für jeden Millimeter braucht Feder 1 schon ${R1} N und Feder 2 noch ${r2} N dazu: ${eq(`R_3 = ${R1} + ${r2} = ${r3} N/mm`)}`, res(sch, `R_3 = ${R1} + ${r2} = ${r3} N/mm`)] as Aus,
        [`Kontrolle mit ${l('s = 10 mm')}: Feder 1 trägt ${10 * R1} N, Feder 2 trägt ${fmt(10 * R2)} N. Zusammen ${F} N. ${eq(`${F} N : 10 mm = ${r3} N/mm`)}. Stimmt.`, H.balken('Kräfte bei s = 10 mm', ['Feder 1', 10 * R1, `${10 * R1} N`], ['Feder 2', 10 * R2, `${fmt(10 * R2)} N`])] as Aus,
      ]),
    ]);
  },
  fdk9: (p: { L: Laenge }) => {
    const [i, t] = ZUSTAND[p.L], b: Bild = () => B.laengen(p.L);
    return E([
      ['Es ist viermal die gleiche Feder. Nur die Kraft ändert sich. Schau auf den Pfeil oben und auf die Luft zwischen den Windungen.', b],
      [`a) Das Fragezeichen steht bei ${'abcd'[i]}. ${t}`, H.spalte(b, i)],
      [`Diese Länge heisst <b>${richtig(K, 'fdk9', p, 0)}</b>. So sitzen alle vier Namen in der Reihe.`, H.spalte(() => B.laengen(), i)],
      [`b) Bei d ist die Luft weg. Drückst du noch stärker, bewegt sich nichts mehr. Die äusserste Grenze geht also bis <b>${richtig(K, 'fdk9', p, 1)}</b>. Im Betrieb hört man schon bei c auf, bei L_n. Dort bleibt etwas Luft.`, H.spalte(() => B.laengen(), 3)],
      [`c) Der Federweg ist das Stück, das der Feder fehlt. Zieh bei L_0 eine Linie durch alle Bilder. Von dort misst du nach unten: <b>${richtig(K, 'fdk9', p, 2)}</b>`, H.wegImBild],
      [`Kontrolle: Ohne Kraft ist L = L_0. Dann ergibt die Formel ${eq(`${l('s')} = 0`)}. Das muss so sein. Mit «L − L_c» käme bei der freien Feder schon ein Weg heraus.`, H.spalte(() => B.laengen(), 0)],
    ]);
  },
  fdk10: (p: { i: number[] }) => urteile(K.find((t) => t.id === 'fdk10')!.asks(p as never) as ChoiceAsk[], p.i, VOR, ['Lies aus dem Bild zuerst zwei Dinge ab: Die Linien sind gleich steil, aber B beginnt weiter oben. Damit kannst du viele Sätze schon beurteilen.', vb]),
};
