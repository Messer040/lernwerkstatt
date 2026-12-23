// Bild-Erklärung «Winkelgrössenmass» (m26–m29, m55, m56) und «Abstände und Radien eindeutig» (m53, m54).
// Regeln: Normen-Auszug 2.5.11, 2.5.12, Tab. 79/1 und 79/2; Swissmem ISO-GPS-Guide S. 40–63.
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { hinweislinie, indikator, tedMass } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { lochPlatte, radiusTeil, winkelSpez } from './bilder14405';
import { zeichnungsblatt } from './bilderGrund';
import { ausgleich, bogenReal, fenster, kreuz, lochReal, lokalGlobal, roh, sektor, streu, stufeZone, tafel, winkelGrenzen, zustand } from './erklaerung2-bilder';

const VIER = (o: { zeig?: number; an?: number }): Bild => tafel(['kegel', 'keil', 'geraden', 'zylinder'], [true, true, true, false], o);
/** Winkelminuten um 30° als «30°04′». */
const w30 = (x: number) => (x < 0 ? `29°${60 + x}′` : `30°${String(x).padStart(2, '0')}′`);

/** Kegelstumpf mit Winkel im Kästchen und Flächenprofil am Mantel (Masse wie winkelSpez). */
const kegelProfil = (a: number): Bild => () => {
  const s = winkelSpez('kegel', a, []), w = (a / 2) * (Math.PI / 180), L = Math.min(210, 80 / Math.tan(w));
  const mx = 230 + L / 2, my = 65 + (L / 2) * Math.tan(w), kx = mx + 42 * Math.sin(w), ky = my - 42 * Math.cos(w);
  tedMass(s, 150, 175, `${a}°`);
  hinweislinie(s, [[470, ky], [kx, ky], [mx, my]]);
  indikator(s, 470, ky - 15, [z('flaechenprofil', '0,1')]);
  return s;
};

type WId = '/15' | 'SCS' | 'F' | 'GG' | 'GC' | 'LG' | 'LC';
const WV: { id: WId; art: 'kegel' | 'keil'; z: string }[] = [
  { id: '/15', art: 'keil', z: '/15' }, { id: 'SCS', art: 'keil', z: 'SCS' }, { id: 'F', art: 'kegel', z: 'Ⓕ' }, { id: 'GG', art: 'kegel', z: 'GG' },
  { id: 'GC', art: 'kegel', z: 'GC' }, { id: 'LG', art: 'keil', z: 'LG' }, { id: 'LC', art: 'kegel', z: 'LC' },
];
const WTOL: [string, number][] = [['±1°', 1], ['±0,5°', 0.5], ['±0°30′', 0.5], ['±2°', 2], ['±0°15′', 0.25]];

export const WINKEL: SchrittMap = {
  m26: () => {
    const b = roh('m26', {});
    return E([
      ['Hier ist ein Winkel direkt am Teil bemasst: 40° ±1°. Frage dich: Welche anderen Formen haben auch von sich aus einen Winkel?', hebe(b, '40° ±1°')],
      ['Ein Kegel hat einen Öffnungswinkel. Er gehört zur Form selbst, egal wo du misst. Das ist ein Winkelgrössenmass.', VIER({ zeig: 1, an: 0 })],
      ['Beim Keil schliessen zwei schräge Ebenen einen Winkel ein. Im Schnitt siehst du zwei Geraden, die sich schneiden würden.', VIER({ zeig: 3, an: 1 })],
      ['Also: <b>Kegel, Keil und zwei sich schneidende Geraden.</b> Auch abgeschnittene Kegel und Keile gehören dazu.', VIER({ zeig: 3 })],
      ['Zylinder und parallele Ebenen haben nur einen Abstand, keinen Winkel. Sie sind <b>lineare</b> Grössenmasselemente.', VIER({ zeig: 4, an: 3 })],
      ['Auch eine einzelne ebene Fläche genügt nicht. Für einen Winkel brauchst du immer zwei Seiten, die nicht parallel sind.', winkelGrenzen(40, { n: '40°', o: '', u: '' }, 0)],
    ]);
  },

  m27: (p: unknown) => {
    const b = roh('m27', p), mitD: Bild = () => zeichnungsblatt({ teil: 'kegel', benennung: 'Benennung: Kegel', spez: ['⌀40 ±0,1'], kopf: [['Winkelgrössenmasse ISO 14405-3', '(GG)']] });
    return E([
      ['Suche den Eintrag zuerst im Bild. Er steht nicht an einem Winkel, sondern beim Schriftfeld. Was bedeutet dieser Ort?', b],
      ['Ein Eintrag beim Schriftfeld gilt für die ganze Zeichnung. Lies ihn genau: Er spricht nur von Winkelgrössenmassen.', hebe(b, 'Winkelgrössenmasse ISO 14405-3')],
      ['Ohne Eintrag gilt bei Winkeln der Standard LC: In einem Schnitt werden zwei Linien angelegt. Der Winkel zwischen ihnen zählt.', lokalGlobal('L', 'kegel', 'bisher: zwei Linien in einem Schnitt')],
      ['GG nimmt die ganze Mantelfläche auf einmal. Ein idealer Kegel wird mit den kleinsten Abweichungsquadraten hineingelegt.', lokalGlobal('G', 'kegel', 'neu: der ganze Kegel')],
      ['Also: <b>Der Standard aller Winkelgrössenmasse der Zeichnung wechselt zu diesem globalen Merkmal.</b> Nicht nur der des nächsten Winkels.', hebe(b, 'Winkelgrössenmasse ISO 14405-3', 'GG')],
      ['Ein Durchmesser auf der gleichen Zeichnung ist nicht betroffen. Er ist ein lineares Grössenmass und behält den Standard LP.', hebe(mitD, '⌀40 ±0,1')],
    ]);
  },

  m28: () => {
    const b = roh('m28', {});
    return E([
      ['Lies von links nach rechts: 30° ist der Winkel des Kegels, ±1° die Toleranz. Am Schluss steht /40°. Zwei Winkel, aber mit verschiedener Bedeutung.', b],
      ['Der Kegelwinkel ist 30°. Du siehst ihn in der Seitenansicht. Die 40° können also nicht der Öffnungswinkel sein.', sektor(40, [], '30° = Öffnungswinkel', { spitze: '30°' })],
      ['Der Schrägstrich heisst auch hier: nur ein Teilbereich. Beim Kegel misst man seine Grösse als Winkel um die Achse. Du siehst ihn in der Stirnansicht.', sektor(40, [90], 'Teilbereich: 40° um die Achse', { mass: true })],
      ['Eine feste Lage steht nicht dabei. Der Bereich darf rund um den Kegel überall liegen.', sektor(40, [90, 20, 160, 235, 305], 'überall möglich')],
      ['Also: <b>Es gilt in jedem beliebigen Teilbereich mit Winkelabstand 40°.</b> In jedem davon muss der Kegelwinkel zwischen 29° und 31° liegen.', mitZeilen(sektor(40, [90, 20, 160, 235, 305], 'überall möglich'), ['30° − 1° = 29° und 30° + 1° = 31°'])],
      ['Beim Keil gibt es keine Achse zum Drehen. Dort steht darum eine Länge, zum Beispiel /15 für ein Stück von 15 mm.', fenster({ teil: 60, lagen: [80, 230, 440], len: '15', unten: 'Keil von oben: Stück mit 15 mm Länge' })],
    ]);
  },

  m29: (p: unknown) => {
    const w = [4, -2, 1, -5, 6, 0, -3, 3, -1], b = roh('m29', p), s = [...w].sort((x, y) => x - y), sek = Math.round((w.reduce((x, y) => x + y, 0) / 9) * 60);
    return E([
      ['Neun Winkel statt neun Durchmesser. Frage dich: Muss man anders vorgehen, um den grössten Wert oder die Mitte zu finden?', b],
      ['Trage die Winkel als Punkte auf, genau wie bei Längen. Achte auf 60′ = 1°: Nach 29°59′ kommt 30°00′.', streu(w, { titel: 'Messwert, Winkel', mark: [0, 3], wert: w30 })],
      [`SX und SN findest du gleich wie immer: höchster und tiefster Punkt. ${eq(`${v('SX')} = ${w30(6)}`)}, ${eq(`${l('SN')} = ${w30(-5)}`)}`, streu(w, { titel: 'Messwert, Winkel', linien: [{ v: 6, t: `SX = ${w30(6)}`, farbe: C.V }, { v: -5, t: `SN = ${w30(-5)}` }] })],
      [`Auch SR und SM gehen gleich. SR = ${w30(6)} − ${w30(-5)} = ${m('11′')}. Sortiert ist der 5. Wert die Mitte: SM = ${w30(s[4])}.`, streu(w, { titel: 'Messwert, Winkel', linien: [{ v: 0, t: `SM = ${w30(0)}`, farbe: C.M }], mark: [5], wert: w30 })],
      [`SA ist die Summe durch 9: ${eq(`30°00′${sek}″`)}. Also stimmt: <b>Die Rechenregeln sind dieselben wie bei linearen Grössenmassen.</b>`, streu(w, { titel: 'Messwert, Winkel', linien: [{ v: w.reduce((x, y) => x + y, 0) / 9, t: 'SA', farbe: C.R }], abw: w.reduce((x, y) => x + y, 0) / 9 })],
      ['«Sie stehen allein» ist falsch. Zuerst braucht es viele örtliche Winkel wie LC. Erst daraus bildest du SX, SN oder SA.', lokalGlobal('L', 'kegel', 'örtliches Winkelmass, viele Male gemessen')],
    ]);
  },

  m55: (p: { i: number; a: number; tt: number }) => {
    const { id, art, z } = WV[p.i], [T, d] = WTOL[p.tt], b = roh('m55', p), N = `${p.a}°`, D = fmt(d, 2), O = `${fmt(p.a + d, 2)}°`, U = `${fmt(p.a - d, 2)}°`, tx = { n: N, o: O, u: U };
    const C1: [string, Bild] = ['Der zweite Buchstabe ist C, das heisst Minimax: Die Gerade liegt in der Mitte zwischen den zwei äussersten Punkten. Die grösste Abweichung wird so klein wie möglich.', ausgleich('C', { unten: 'C: gleich weit zu beiden Seiten' })];
    const G1: [string, Bild] = ['Der zweite Buchstabe ist G, das heisst kleinste Abweichungsquadrate. Alle Punkte zählen mit. Ein einzelner Ausreisser verschiebt die Gerade nur wenig.', ausgleich('G', { unten: 'G: alle Abweichungen zählen' })];
    const L0: [string, Bild] = ['Der erste Buchstabe ist L. Das heisst: In einem Schnitt werden zwei Linien betrachtet. Das Mass ist örtlich.', lokalGlobal('L', art, 'L: zwei Linien in einem Schnitt')];
    const G0: [string, Bild] = ['Der erste Buchstabe ist G. Das heisst global: Das ganze Element zählt auf einmal, nicht nur zwei Linien.', lokalGlobal('G', art, 'G: das ganze Element')];
    const teil: Record<WId, [string, Bild][]> = {
      '/15': [
        ['a) Der Schrägstrich nennt die Grösse eines Teilbereichs. Beim Keil ist das eine Länge, hier 15 mm.', fenster({ teil: 60, lagen: [80], len: '15', unten: 'Keil von oben: Stück mit 15 mm Länge' })],
        ['Eine feste Lage steht nicht dabei. Also: <b>Gilt in jedem beliebigen Teilstück von 15 mm.</b> SCS wäre ein einziger festgelegter Querschnitt.', fenster({ teil: 60, lagen: [80, 200, 350, 490], len: '15', unten: 'überall möglich' })],
      ],
      SCS: [
        ['a) S = «specific», bestimmt. CS = «cross section», Querschnitt. Es zählt nur eine Stelle.', fenster({ teil: 4, lagen: [250], unten: 'Keil von oben: ein einziger Schnitt' })],
        ['Also: <b>Gilt nur in einem festgelegten Querschnitt.</b> Wo dieser liegt, legt ein Mass im Kästchen fest.', fenster({ teil: 4, lagen: [250], unten: 'nur dieser Schnitt zählt' })],
        ['Das Teilstück mit Länge wäre /15. Es dürfte überall liegen, und der Winkel müsste in jedem Stück stimmen.', fenster({ teil: 60, lagen: [80, 200, 350, 490], len: '15', farbe: C.GRAU, unten: 'zum Vergleich: /15' })],
      ],
      F: [
        ['a) F steht für «free state», freier Zustand. Spannkräfte könnten ein dünnes Teil verformen und damit den Winkel ändern.', zustand({ frei: false, oben: 'gespannt', unten: 'Spannkräfte verformen das Teil' })],
        ['Also: <b>Gilt im freien Zustand, ohne Einspannkräfte.</b> Das Teil wird nur hingelegt und dann gemessen.', zustand({ frei: true, oben: 'freier Zustand', unten: 'gemessen ohne Spannkräfte' })],
      ],
      GG: [[`a) ${G0[0]}`, G0[1]], G1, ['Zusammen: <b>Globales Winkelmass, kleinste Abweichungsquadrate.</b> LG hätte die gleiche Ausgleichsregel, aber nur für zwei Linien.', hebe(b, 'GG')]],
      GC: [[`a) ${G0[0]}`, G0[1]], C1, ['Zusammen: <b>Globales Winkelmass, Minimax-Kriterium.</b> LC hätte die gleiche Regel, aber nur für zwei Linien.', hebe(b, 'GC')]],
      LG: [[`a) ${L0[0]}`, L0[1]], G1, ['Zusammen: <b>Zwei-Linien-Winkelmass, kleinste Abweichungsquadrate.</b> GG wäre das gleiche Kriterium für das ganze Element.', hebe(b, 'LG')]],
      LC: [[`a) ${L0[0]}`, L0[1]], C1, ['Zusammen: <b>Zwei-Linien-Winkelmass, Minimax-Kriterium.</b> Das ist auch der Standard, wenn gar kein Zeichen steht.', hebe(b, 'LC')]],
    };
    const min = T.includes('′') ? Math.round(d * 60) : 0;
    return E([
      [gegGes(`Winkelgrössenmass ${l(`${N} ${T}`)} mit dem Zusatz «${z}»`, 'Bedeutung des Zusatzes, Höchstwinkel, Mindestwinkel'), b],
      ...teil[id],
      min
        ? [`b) Die Toleranz steht in Minuten. 60′ sind 1°, also teilst du durch 60: ${eq(`${min}′ : 60 = ${l(`${D}°`)}`)}`, mitZeilen(winkelGrenzen(p.a, tx, 0), [`${min} : 60 = ${D}°`])]
        : [`b) Die Toleranz ${T} gilt nach oben und nach unten. Das Abmass ist also je ${l(`${D}°`)}, nicht das ganze Feld von ${fmt(2 * d, 2)}°.`, winkelGrenzen(p.a, tx, 0)],
      [`Der Höchstwinkel liegt weiter offen als der Nennwinkel: ${eq(`${N} + ${D}° = ${v(O)}`)}`, mitZeilen(winkelGrenzen(p.a, tx, 1), [`${N} + ${D}° = ${O}`], { resultat: true })],
      [`c) Der Mindestwinkel ist enger: ${eq(`${N} − ${D}° = ${m(U)}`)}`, mitZeilen(winkelGrenzen(p.a, tx, 2), [`${N} − ${D}° = ${U}`], { resultat: true })],
      [`Kontrolle: Der Unterschied der Grenzwinkel ist ${fmt(p.a + d, 2)}° − ${fmt(p.a - d, 2)}° = ${fmt(2 * d, 2)}°. Das ist zweimal das Abmass ${D}°.`, mitZeilen(winkelGrenzen(p.a, tx, 2), [`2 · ${D}° = ${fmt(2 * d, 2)}°`])],
    ], { falle: min ? `Minuten als Dezimalstellen lesen. ${min}′ sind nicht 0,${min}°, sondern ${D}°.` : 'Das ganze Toleranzfeld zum Nennwinkel zählen. Nach oben geht nur das obere Abmass.' });
  },

  m56: (p: { a: number }) => {
    const b = roh('m56', p);
    return E([
      [`Am Kegel steht ${p.a}° ±1° und dahinter Ⓔ. Frage dich zuerst: Zu welcher Art Mass gehört Ⓔ?`, hebe(b, 'E')],
      ['Ⓔ legt eine Hülle mit dem Maximum-Material-Mass um das Teil. Dafür brauchst du ein festes Längenmass, zum Beispiel ⌀20,1 mm.', tafel(['zylinder', 'platte', 'kegel', 'keil'], [true, true, false, false], { zeig: 2 })],
      ['Ein Winkel gibt kein solches Mass. Der Kegel ist überall verschieden dick. Welches Mass sollte die Hülle also haben?', tafel(['zylinder', 'platte', 'kegel', 'keil'], [true, true, false, false], { zeig: 4, an: 2 })],
      ['a) Der Fehler ist: <b>Die Hüllbedingung gilt nicht für Winkelgrössenmasse.</b> Am Ort des Zeichens liegt es nicht, und ± ist bei Winkeln erlaubt.', dazu(b, (s) => kreuz(s, 90, 80, 1.8))],
      ['b) Streiche das Ⓔ. Dann steht kein Zeichen mehr da und es gilt der Standard. Bei Winkeln ist das LC: L = zwei Linien in einem Schnitt.', lokalGlobal('L', 'kegel', 'L: zwei Linien in einem Schnitt')],
      ['C = Minimax. Zusammen: <b>Zwei-Linien-Winkelmass, Minimax-Kriterium.</b> Mit G statt C wären es die kleinsten Abweichungsquadrate.', ausgleich('CG', { unten: 'C und G legen die Gerade verschieden' })],
      ['Der Kollege will, dass der Kegel gut passt. Dafür nimmt man eine geometrische Tolerierung, zum Beispiel ein Flächenprofil für den Kegelmantel. Der Winkel steht dann im Kästchen.', kegelProfil(p.a)],
    ]);
  },

  m53: (p: { m: string }) => {
    const b = roh('m53', p), N = p.m.split(' ')[0];
    return E([
      ['Suche im linken Bild die zwei Flächen, zwischen denen das Mass steht. In welche Richtung zeigen sie?', hebe(b, p.m)],
      ['Bei einer Platte liegen sich die zwei Flächen gegenüber. Du kannst sie zwischen die Messschnäbel nehmen. Das ist ein Grössenmass.', tafel(['zylinder', 'platte', 'stufe', 'radius'], [true, true, false, false], { zeig: 2, an: 1 })],
      ['a) An der Stufe zeigen beide Flächen nach links. Also: <b>Nein, die Flächen liegen sich nicht gegenüber.</b> Eine ±-Toleranz ändert daran nichts.', tafel(['zylinder', 'platte', 'stufe', 'radius'], [true, true, false, false], { zeig: 3, an: 2 })],
      ['b) Schau das reale Teil an. Die linke Fläche ist schief. Oben misst du a, unten misst du b, und b ist grösser.', hebe(b, 'a', 'b', 'a ≠ b')],
      ['Welcher Wert zählt? Das sagt die Angabe nicht. Also: <b>Je nach Messstelle ergibt sich ein anderer Abstand.</b> Eine kleinere Toleranz löst das nicht.', mitZeilen(hebe(b, 'a ≠ b'), ['a oder b? Nicht festgelegt.'])],
      ['c) Lege zuerst fest, von wo aus gemessen wird. Eine Fläche wird Bezug A. An ihr liegt eine ideale Ebene an.', stufeZone(N, 1, 'Bezug A: ideale Ebene (violett)')],
      [`Dann kommt der Abstand ${N} ins Kästchen. Er ist theoretisch genau, also ohne ±.`, stufeZone(N, 2, `${N} genau, ab Bezug A`)],
      ['Die Toleranz steckt jetzt in einer Zone für die andere Fläche. Also: <b>Mass im Kästchen, Fläche mit Positionstoleranz zum Bezug.</b> Ⓔ ginge nicht, denn die Stufe ist kein Grössenmasselement.', stufeZone(N, 3, 'Die ganze Fläche muss in der Zone liegen')],
    ]);
  },

  m54: (p: { art: 'loch' | 'radius'; l1: number; l2: number; d: number; r: number }) => {
    const b = roh('m54', p);
    if (p.art === 'loch') return E([
      [`Die Bohrung ist von zwei Kanten aus bemasst: ${p.l1} ±0,1 und ${p.l2} ±0,1. Frage dich: Wo genau an der Kante legst du an?`, hebe(b, `${p.l1} ±0,1`, `${p.l2} ±0,1`)],
      ['Eine reale Kante ist nie ganz gerade und nie genau rechtwinklig. Hier ist sie übertrieben schief gezeichnet. Oben misst du a, unten b.', lochReal('schief', 'a und b sind verschieden')],
      ['a) Also: <b>Die Kanten sind nicht ideal, der Messort ist offen.</b> Die Toleranz ±0,1 ist nicht das Problem. Auch mit ±0,05 bliebe die Frage gleich.', mitZeilen(lochReal('schief', 'a und b sind verschieden'), ['a oder b? Nicht festgelegt.'])],
      [`b) Mach die Kanten zu Bezügen A und B. Dann sind ${p.l1} und ${p.l2} genaue Masse ab diesen idealen Ebenen.`, lochReal('zone', 'Bezüge A und B, genaue Lage, Zone')],
      ['Um die genaue Lage liegt eine runde Toleranzzone. Die Achse der realen Bohrung muss darin liegen.', mitZeilen(lochReal('zone', 'Punkt = reale Achse, liegt in der Zone'), ['Zone ⌀0,2 um die genaue Lage'])],
      ['Auf der Zeichnung: <b>Masse im Kästchen und Positionstoleranz mit Bezügen.</b> Ⓔ ginge nicht, denn die Abstände sind keine Grössenmasse.', () => lochPlatte({ l1: p.l1, l2: p.l2, d: p.d, t: '±0,1', pos: '0,2' }, true)],
    ]);
    return E([
      [`Der Bogen ist mit R${p.r} ±0,2 bemasst. Es ist nur ein Viertelkreis. Frage dich: Was misst du an einem Bogen, der nicht ganz rund ist?`, hebe(b, `R${p.r} ±0,2`)],
      ['Der reale Bogen ist wellig, hier übertrieben. Legst du aussen einen Kreis an, bekommst du einen anderen Radius als innen. Auch der Mittelpunkt ist nicht festgelegt.', bogenReal('offen', 'zwei Kreise, zwei Radien')],
      ['a) Also: <b>Der reale Bogen ist nicht ideal, welcher Radius gilt, ist offen.</b> Die Grösse der Toleranz ist nicht das Problem.', mitZeilen(bogenReal('offen', 'zwei Kreise, zwei Radien'), ['Welcher Radius gilt? Nicht festgelegt.'])],
      [`b) Setze R${p.r} ins Kästchen. Das ist jetzt der genaue Sollbogen. Die Toleranz wird eine Zone um diesen Bogen.`, bogenReal('zone', 'violett: genauer Sollbogen', { aussen: '0,2 nach aussen', innen: '0,2 nach innen' })],
      ['Die Zone ist 0,2 + 0,2 = 0,4 mm breit. Der ganze reale Bogen muss darin liegen. Damit gibt es nur noch eine Deutung.', mitZeilen(bogenReal('zone', 'Der reale Bogen liegt ganz in der Zone', { aussen: '0,2 nach aussen', innen: '0,2 nach innen' }), ['0,2 + 0,2 = 0,4 mm'], { resultat: true })],
      ['Auf der Zeichnung: <b>Radius im Kästchen und Flächenprofil-Toleranz.</b> Rundheit neben R ±0,2 hilft nicht, denn die ±-Angabe bliebe mehrdeutig.', () => radiusTeil(p.r, '0,4', true)],
    ]);
  },
};
