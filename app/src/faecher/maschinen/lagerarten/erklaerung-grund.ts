// Bild-Erklärung: Einteilung, Gleitlager, Lager im Schnitt, Lagerung (la1 bis la21).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { wellenLage } from '../mw-lager/bilder';
import {
  B, N, C, amLager, axialLager, drucklinie, koerper, lastBild, marke, mitPfeilen, paar, ring, ringeFarbig, schmier, SCHMIER, stuetze, tafel, vergleich, wort, zerlegt, type Schmier,
} from './erklaerung-bilder';

const schnitt = (t: B.Typ, name = false): Bild => () => B.lagerSchnitt(t, { name });

// ---------- Bausteine je Lagerart (auch für die anderen Dateien) ----------
/** Was für ein Wälzkörper und wie liegt er? */
export const KOERPERSATZ: Record<B.Typ, string> = {
  rille: 'Der Wälzkörper ist im Schnitt ein Kreis: eine Kugel. Es gibt nur eine Reihe.',
  zylinder: 'Der Wälzkörper ist im Schnitt ein Rechteck, parallel zur Achse. Das ist eine Zylinderrolle.',
  nadel: 'Der Wälzkörper ist ein langes, sehr dünnes Rechteck. Er ist viel länger als dick: eine Nadel.',
  kegel: 'Der Wälzkörper liegt leicht schräg. Links ist er dünner als rechts: eine Kegelrolle.',
  schraeg: 'Der Wälzkörper ist im Schnitt ein Kreis: eine Kugel. Es gibt nur eine Reihe.',
  pendelrolle: 'Es gibt zwei Reihen. Die Rollen sind in der Mitte dicker: Tonnenrollen.',
  axialrille: 'Der Wälzkörper ist im Schnitt ein Kreis: eine Kugel.',
  axialpendel: 'Der Wälzkörper ist eine bauchige Rolle. Sie steht stark schräg, etwa unter 45°.',
};
/** Wie liegen die Ringe, was stützen sie? */
export const RINGSATZ: Record<B.Typ, string> = {
  rille: 'Innenring und Aussenring liegen um die Achse. Die Kugel liegt in beiden Ringen in einer Rille. Links und rechts davon steht je eine gleich hohe Schulter.',
  zylinder: 'Innenring und Aussenring liegen um die Achse. Der Aussenring hat links und rechts eine Borde. Der Innenring ist glatt.',
  nadel: 'Innenring und Aussenring liegen um die Achse und sind dünn. Nur der Aussenring hat Borde. Der Innenring ist glatt.',
  kegel: 'Innenring und Aussenring liegen um die Achse. Ihre Laufbahnen steigen beide nach rechts an.',
  schraeg: 'Innenring und Aussenring liegen um die Achse. Die hohe Schulter steht aussen links und innen rechts. Sie liegen sich schräg gegenüber.',
  pendelrolle: 'Beide Ringe liegen um die Achse. Die Laufbahn im Aussenring ist innen kugelig. So kann sich das Lager schief einstellen.',
  axialrille: 'Es gibt keinen Ring um die Achse herum. Zwei Scheiben stehen quer zur Achse, die Kugel liegt dazwischen.',
  axialpendel: 'Die Teile sind Scheiben. Die eine sitzt auf der Welle, die andere im Gehäuse. Die Bahn der Gehäusescheibe ist kugelig.',
};
/** Folgerung für die Kräfte. */
export const KRAFTSATZ: Record<B.Typ, string> = {
  rille: 'Die Drucklinie steht quer zur Achse: vor allem radial. Die Schultern stützen dazu links und rechts, aber sie sind niedrig. Axial geht wenig, in beide Richtungen.',
  zylinder: 'Die Rolle trägt auf ihrer ganzen Länge: radial sehr viel. Schiebt man die Welle längs, rutscht der glatte Innenring unter der Rolle weg. Axial geht nichts.',
  nadel: 'Die lange Nadel trägt auf ihrer ganzen Länge: radial sehr viel. Der glatte Innenring rutscht längs weg. Axial geht nichts.',
  kegel: 'Die Drucklinie geht schräg durch die Rolle. Darum trägt das Lager radial und axial. Axial hält es nur, wenn der Innenring nach links in die Schräge gedrückt wird.',
  schraeg: 'Die Drucklinie geht schräg von einer Schulter zur anderen. Darum trägt das Lager radial und axial. Axial geht es nur in eine Richtung, hier nach links.',
  pendelrolle: 'Zwei Rollenreihen tragen radial sehr viel. Ihre Drucklinien neigen sich gegeneinander. Darum hält das Lager axial in beide Richtungen, aber weniger als radial.',
  axialrille: 'Die Drucklinie liegt parallel zur Achse. Die Scheiben stützen nur längs, und nur beim Zusammendrücken. Quer zur Achse stützt nichts.',
  axialpendel: 'Die Drucklinie steht etwa unter 45°. Die Scheiben fangen den grossen Schub längs auf. Radial geht nur wenig, axial nur eine Richtung.',
};
/** Warum es nicht das ähnlichste andere Lager ist. */
export const NICHTSATZ: Record<B.Typ, string> = {
  rille: 'Nicht das Schrägkugellager: Dort fehlt an jedem Ring auf einer Seite die Schulter. Hier sind alle vier Schultern gleich hoch.',
  zylinder: 'Nicht das Nadellager: Dort ist die Rolle viel länger als dick und das Lager ist flach. Hier ist die Rolle kurz und dick.',
  nadel: 'Nicht das Zylinderrollenlager: Dort ist die Rolle kurz und dick. Hier ist das Lager flach und die Rolle dünn.',
  kegel: 'Nicht das Axial-Pendelrollenlager: Dort steht die Rolle etwa unter 45° zwischen Scheiben. Hier ist sie nur leicht schräg und liegt zwischen Ringen um die Achse.',
  schraeg: 'Nicht das Rillenkugellager: Dort wären links und rechts gleich hohe Schultern. Hier fehlt aussen die rechte und innen die linke.',
  pendelrolle: 'Nicht das Kegelrollenlager: Dort gibt es nur eine Reihe und gerade Laufbahnen. Hier sind es zwei Reihen in einer kugeligen Bahn.',
  axialrille: 'Nicht das Rillenkugellager: Dort liegt ein Ring über der Kugel und einer darunter. Hier liegen die Teile links und rechts der Kugel.',
  axialpendel: 'Nicht das Kegelrollenlager: Dort ist die Rolle nur leicht schräg und die Ringe liegen um die Achse. Hier steht sie etwa unter 45° zwischen Scheiben.',
};
export const KOERPERWORT: Record<B.Typ, string> = { rille: 'Kugel', zylinder: 'Rolle', nadel: 'Nadel', kegel: 'Rolle', schraeg: 'Kugel', pendelrolle: 'Rollen', axialrille: 'Kugel', axialpendel: 'Rolle' };
const KR = { nurRadial: 'Nur radiale Kräfte', nurAxial: 'Nur axiale Kräfte, keine radialen', beides1: 'Radial und axial, axial nur in eine Richtung', beides2: 'Radial und axial, axial in beide Richtungen' };
const klasse = (t: B.Typ): keyof typeof KR => { const k = B.KRAFT[t]; return k.a === 0 ? 'nurRadial' : k.r === 0 ? 'nurAxial' : k.beide ? 'beides2' : 'beides1'; };

const rad = () => B.lagerSchnitt('rille', { pfeile: { r: true } }), axi = () => B.lagerSchnitt('rille', { pfeile: { a: true } });
const leer = schnitt('rille');

export const GRUND: SchrittMap = {
  la1: () => E([
    ['Gefragt ist die Einteilung nach der <b>Richtung der Kraft</b>. Also nicht: Wie ist das Lager gebaut? Sondern: Woher drückt die Welle? Suche zuerst die Wellenachse (Strichpunktlinie).', ring(leer, 320, 150, 190, 20)],
    ['Drückt die Welle <b>quer zur Achse</b>, heisst die Kraft radial. Ein Lager dafür ist ein Radiallager.', hebe(rad, 'F_1')],
    ['Drückt die Welle <b>längs zur Achse</b>, heisst die Kraft axial. Ein Lager dafür ist ein Axiallager.', hebe(axi, 'F_2')],
    ['Manche Lager nehmen beides auf. Beispiel: Kegelrollenlager. Mehr Richtungen gibt es nicht. Darum: <b>Radiallager, Axiallager, Radial-Axiallager</b>.', mitPfeilen('kegel', 'ra')],
    ['«Kugellager, Rollenlager, Nadellager» teilt nach dem <b>Wälzkörper</b> ein. «Festlager, Loslager» nennt die <b>Aufgabe</b> an der Welle. Beides sagt nichts über die Kraftrichtung.', tafel('Wonach wird eingeteilt?', [['Kraftrichtung', 'Radial-, Axial-, Radial-Axiallager'], ['Wälzkörper', 'Kugel-, Rollen-, Nadellager'], ['Aufgabe', 'Festlager, Loslager'], ['Bauart', 'Gleit-, Wälz-, Magnetlager']], { mark: 0, x2: 200 })],
  ]),
  la2: (p) => {
    const b = p.rad ? rad : axi, f = p.rad ? 'F_1' : 'F_2';
    return E([
      [`Der Name der Kraft hängt nur von ihrer Lage zur <b>Wellenachse</b> ab. Suche darum zuerst die Strichpunktlinie. Den Pfeil ${f} brauchst du erst danach.`, ring(leer, 320, 150, 190, 20)],
      [`Vergleiche jetzt den Pfeil <f>${f}</f> mit der Achse. Er steht ${p.rad ? '<b>quer</b> zur Achse, im rechten Winkel' : '<b>längs</b>, also parallel zur Achse'}.`, hebe(b, f)],
      ['Regel: quer zur Achse heisst <b>radial</b> (in Richtung Radius). Längs zur Achse heisst <b>axial</b> (in Richtung Achse).', tafel('Lage der Kraft zur Achse', [['quer', 'radial, in Richtung Radius'], ['längs', 'axial, in Richtung Achse'], ['am Umfang entlang', 'tangential (Umfangskraft)']], { x2: 250, mark: p.rad ? 0 : 1 })],
      [`Darum ist ${f} eine <b>${p.rad ? 'Radialkraft' : 'Axialkraft'}</b>. ${p.rad ? 'Sie drückt die Welle gegen den Ring. Beispiel: Gewicht der Welle.' : 'Sie schiebt die Welle durch das Lager. Beispiel: Schub einer Bohrspindel.'}`, mitZeilen(b, [`${f}: ${p.rad ? 'Radialkraft' : 'Axialkraft'}`], { resultat: true })],
      [`Eine ${p.rad ? 'Axialkraft' : 'Radialkraft'} wäre dieser Pfeil: ${p.rad ? 'Er liegt längs zur Achse' : 'Er steht quer zur Achse'}. Eine Umfangskraft gibt es am Zahnrad oder Riemen, nicht am Lager.`, wort(p.rad ? axi : rad, 500, 60, p.rad ? 'zum Vergleich: axial' : 'zum Vergleich: radial', { fill: C.GRAU })],
    ]);
  },
  la3: (p) => {
    const k = p.k as B.Koerper, b = () => B.waelzkoerper(k), T: Record<B.Koerper, [string, string, string]> = {
      kugel: ['Der Umriss ist ein Kreis, egal wie du den Körper drehst. Er hat keine Achse und keine Kante.', 'rund in alle Richtungen', 'Alle anderen Wälzkörper haben zwei flache Enden. Hier gibt es keine.'],
      zylinder: ['Die Mantellinien sind gerade und parallel. Der Körper ist nur wenig länger als dick.', 'gerade, kurz und dick', 'Eine Nadel hat dieselbe Form. Sie ist aber viel länger als dick.'],
      nadel: ['Die Mantellinien sind gerade und parallel. Der Körper ist viel länger als dick.', 'gerade, lang und dünn', 'Eine Zylinderrolle hat dieselbe Form. Sie ist aber kurz und dick.'],
      kegel: ['Die Mantellinien sind gerade, aber nicht parallel. Links ist der Körper dünner als rechts.', 'wird zu einer Seite dünner', 'Eine Tonnenrolle ist an beiden Enden gleich dick. Hier sind die Enden verschieden.'],
      tonne: ['Die Mantellinien sind gebogen. In der Mitte ist der Körper am dicksten.', 'in der Mitte dicker', 'Eine Kegelrolle hat gerade Linien und verschieden dicke Enden. Hier sind beide Enden gleich.'],
    };
    const R = Object.keys(B.KOERPER_NAME) as B.Koerper[], i = R.indexOf(k);
    const zeilen = R.map((q) => [B.KOERPER_NAME[q], T[q][1]] as [string, string]);
    const L: Record<B.Koerper, [number, number, number, number][]> = {
      kugel: [[320, 110, 84, 84]], zylinder: [[320, 50, 90, 14], [320, 170, 90, 14]], nadel: [[320, 92, 165, 12], [320, 128, 165, 12]],
      kegel: [[238, 110, 22, 54], [404, 110, 26, 76]], tonne: [[320, 48, 70, 16], [320, 172, 70, 16]],
    };
    return E([
      ['Schau auf zwei Dinge: den <b>Umriss</b> (rund, gerade, schräg, bauchig) und das <b>Verhältnis Länge zu Dicke</b>.', b],
      [T[k][0], L[k].reduce<Bild>((x, q) => ring(x, ...q), b)],
      ['Vergleiche das Merkmal mit den fünf Wälzkörpern. Jeder hat genau ein eigenes Kennzeichen.', tafel('Die fünf Wälzkörper', zeilen)],
      [`Das Merkmal «${T[k][1]}» passt nur zu einem: Es ist eine <b>${B.KOERPER_NAME[k]}</b>.`, tafel('Die fünf Wälzkörper', zeilen, { mark: i })],
      [T[k][2], mitZeilen(b, [B.KOERPER_NAME[k]], { resultat: true })],
    ]);
  },
  la4: (p) => {
    const F: [string, string, string, string][] = [
      ['Stösse dämpfen', 'Ölfilm federt', 'steif, laut', 'Ein Wälzlager gibt den Stoss hart weiter: Kugel und Ring sind aus Stahl und berühren sich nur in einem Punkt.'],
      ['leicht anlaufen', 'Mischreibung', 'Kugeln rollen', 'Im Gleitlager liegt die Welle im Stillstand auf der Schale. Bei jedem Start reibt sie. Das kostet Kraft und Werkstoff.'],
      ['geteilt einbauen', 'zwei Halbschalen', 'Ringe sind ganz', 'Ein normales Wälzlager schiebt man über das Wellenende. Über die Kröpfungen der Kurbelwelle kommt es nicht.'],
      ['Normteil, billig', 'oft Einzelteil', 'Normteil', 'Eine Buchse muss zu Welle und Schmierung passen. Das Wälzlager bestellst du mit dem Kurzzeichen.'],
      ['kaum Wartung, kühl', 'braucht Öl', 'Fett auf Dauer', 'Das Gleitlager braucht laufend Schmierstoff und wird durch das Gleiten wärmer.'],
      ['schnell, leise', 'Öl trägt', 'rollt laut', 'Im Wälzlager rollen viele Kugeln über die Bahn. Das macht Geräusche und nützt die Bahn ab.'],
    ];
    const [was, g, w, nicht] = F[p.i], gl = p.L[p.i][1] as boolean, nm = gl ? 'Gleitlager' : 'Wälzlager';
    return E([
      [`Suche im Text die <b>wichtigste Forderung</b>. Hier heisst sie: «${was}». Alles andere ist Nebensache.`, tafel('Forderung aus dem Text', [[was]], { mark: 0 })],
      ['Vergleiche den Aufbau: Im Gleitlager trennt nur ein Ölfilm Welle und Buchse. Im Wälzlager rollen Kugeln zwischen zwei Ringen.', vergleich({ platz: 1 })],
      [`Prüfe die Forderung an beiden. Gleitlager: ${g}. Wälzlager: ${w}.`, vergleich({ g: [g], w: [w] })],
      [`Darum: <b>${nm}</b>. ${p.L[p.i][2]}`, vergleich({ g: [g], w: [w], mark: gl ? 'g' : 'w' })],
      [`Warum nicht das ${gl ? 'Wälzlager' : 'Gleitlager'}? ${nicht}`, marke(vergleich({ g: [g], w: [w], mark: gl ? 'g' : 'w' }), gl ? 612 : 296, 26, false)],
    ]);
  },
  la5: (p) => {
    const [aus, w, why] = p.L[p.i] as [string, 'g' | 'w', string], nm = w === 'g' ? 'Bronze-Gleitlager' : 'Rillenkugellager';
    const K: [string, string][] = [['reibt zuerst', 'rollt sofort'], ['gleitet: wärmer', 'rollt: kühler'], ['Film braucht Tempo', 'rollt immer gleich'], ['reibt zuerst', 'rollt sofort'], ['braucht Öl', 'Fett ist drin'], ['Film federt', 'steif, hart']];
    return E([
      [`Die Aussage heisst: «${aus}». Frage dich: Was passiert dabei in jedem der beiden Lager?`, vergleich({ platz: 1 })],
      ['Bronze-Gleitlager: Die Welle <b>gleitet</b> in der Buchse. Rillenkugellager: Die Kugeln <b>rollen</b> zwischen den Ringen.', vergleich({ g: ['Welle gleitet'], w: ['Kugeln rollen'] })],
      [`Auf die Aussage angewendet: links «${K[p.i][0]}», rechts «${K[p.i][1]}».`, vergleich({ g: [K[p.i][0]], w: [K[p.i][1]] })],
      [`Darum trifft die Aussage nur für das <b>${nm}</b> zu. ${why}`, vergleich({ g: [K[p.i][0]], w: [K[p.i][1]], mark: w })],
      ['«Für beide gleich» geht nicht, weil Gleiten und Rollen sich hier gerade unterscheiden. Zum Merken: Nur zwei der sechs Zeilen gehören zum Bronze-Gleitlager.', tafel('Wer kann was?', [['Bronze-Gleitlager', 'hoher Anlaufwiderstand'], ['', 'dämpft Stösse gut'], ['Rillenkugellager', 'reibungsarm, wenig Wärme'], ['', 'egal bei welcher Drehzahl'], ['', 'wartungsfrei']], { mark: w === 'g' ? [0, 1] : [2, 3, 4] })],
    ]);
  },
  la6: () => {
    const z = nurBis(() => N.zapfen({ d: '', l: '', f: '' }), 'bauteil');
    const T: [string, string][] = [['Zinnbronze', 'weicher als Stahl'], ['Sintermetall', 'Öl in den Poren'], ['PTFE, PA', 'gleitet fast ohne Öl'], ['Grauguss', 'Graphit schmiert'], ['Werkzeugstahl, gehärtet', 'härter als die Welle']];
    return E([
      ['Welle und Lagerbuchse reiben aneinander. Gesucht ist der Werkstoff, der als Buchse <b>schadet</b>. Frage: Welches Teil soll sich abnützen?', z],
      ['Die Buchse ist billig und schnell ersetzt, die Welle ist teuer. Also soll die <b>Buchse</b> verschleissen. Darum muss sie weicher sein als die Welle.', ring(ring(z, 340, 114, 98, 13), 340, 216, 98, 13)],
      ['Geh die Werkstoffe durch. Bronze, Sintermetall, Kunststoff und Grauguss sind weicher als die Welle oder schmieren selbst ein wenig.', tafel('Als Buchse geeignet?', T, { x2: 300, haken: [true, true, true, true, null] })],
      ['Es bleibt: <b>Gehärteter Werkzeugstahl</b>. Er ist härter als die Welle und hat keine Notlaufeigenschaften. Er würde die Welle anfressen.', tafel('Als Buchse geeignet?', T, { x2: 300, haken: [true, true, true, true, false], mark: 4 })],
      ['Grauguss wirkt auch hart. Er enthält aber Graphit. Der schmiert ein wenig, darum ist Grauguss für einfache Lager brauchbar.', tafel('Als Buchse geeignet?', T, { x2: 300, haken: [true, true, true, true, false], mark: 3 })],
    ]);
  },
  la7: () => {
    const z = nurBis(() => N.zapfen({ d: '', l: '', f: '' }), 'bauteil'), buchse = ring(ring(z, 340, 114, 98, 13), 340, 216, 98, 13);
    const T: [string, string][] = [['verschleissfest', 'hält lange'], ['Notlauf', 'kurz ohne Öl'], ['korrosionsbeständig', 'rostet nicht'], ['schwingungsdämpfend', 'nimmt Stösse auf'], ['härter als die Welle', 'zerstört die Welle']];
    return E([
      ['Stell dir die Buchse im Betrieb vor: Die Welle gleitet darin, Stösse kommen, manchmal fehlt kurz das Öl. Was muss der Werkstoff aushalten?', buchse],
      ['a) Prüfe jede Eigenschaft: Hilft sie dem Lager oder schadet sie der Welle? Vier davon helfen.', tafel('Was hilft dem Gleitlager?', T, { x2: 290, haken: [true, true, true, true, null] })],
      ['a) Nicht dazu gehört: <b>Härter als die Welle</b>. Der Lagerwerkstoff ist weicher. So nützt sich das billige Lager ab, nicht die teure Welle.', tafel('Was hilft dem Gleitlager?', T, { x2: 290, haken: [true, true, true, true, false], mark: 4 })],
      ['b) «Notlauf» meint die Schmierung. Fehlt kurz das Öl, berühren sich die Flächen. Ein schlechter Werkstoff schweisst sich dann an: Das Lager frisst.', () => N.reibung('fest')],
      ['b) Gute Notlaufeigenschaften heissen: <b>Läuft bei kurzem Ölmangel weiter, ohne zu fressen</b>.', mitZeilen(() => N.reibung('misch'), ['kurz zu wenig Öl: läuft weiter'], { resultat: true })],
      ['b) «Hält bei Überlast an» ist falsch. Ein Lager ist keine Sicherung. Und ein Lager, das anhält, hat schon gefressen.', marke(() => N.reibung('fest'), 590, 90, false)],
    ]);
  },
  la8: () => E([
    ['Zwei Fragen entscheiden: Hält der Werkstoff die <b>Hitze</b> aus? Und woher kommt die <b>Schmierung</b>, wenn es heiss ist?', tafel('Heisses Gleitlager: zwei Fragen', [['Hitze', '?'], ['Schmierung', '?']])],
    ['Hitze: PTFE ist zwar ein Kunststoff, aber ein besonderer. Es ist bis etwa 250 °C beständig. Darum beschichtet man damit Bratpfannen.', tafel('Heisses Gleitlager: zwei Fragen', [['Hitze', 'bis etwa 250 °C beständig'], ['Schmierung', '?']], { mark: 0, haken: [true, null] })],
    ['Schmierung: PTFE ist selbstschmierend. Es braucht kein Öl, das bei Hitze dünn wird oder verdampft.', tafel('Heisses Gleitlager: zwei Fragen', [['Hitze', 'bis etwa 250 °C beständig'], ['Schmierung', 'gleitet ohne Öl']], { mark: 1, haken: [true, true] })],
    ['Beide Fragen sind mit Ja beantwortet. Darum: <b>Gut: PTFE ist bis etwa 250 °C beständig und gleitet ohne Öl</b>.', tafel('Heisses Gleitlager: zwei Fragen', [['Hitze', 'bis etwa 250 °C beständig'], ['Schmierung', 'gleitet ohne Öl'], ['Eignung', 'gut']], { mark: 2, haken: [true, true, true] })],
    ['«Kunststoff schmilzt schon bei 80 °C» stimmt für PTFE nicht. Und es wird bei Hitze auch nicht härter. Es bleibt weich und gleitfähig.', tafel('Aussagen prüfen', [['schmilzt bei 80 °C', 'nein, hält viel mehr aus'], ['braucht Öl', 'nein, selbstschmierend'], ['wird härter', 'nein, bleibt weich']], { haken: [false, false, false] })],
  ]),
  la9: () => {
    const z = nurBis(() => N.zapfen({ d: '', l: '', f: '' }), 'bauteil');
    return E([
      ['Hohe Gleitgeschwindigkeit heisst: Die Welle reibt schnell über die Buchse. Überlege, was dabei entsteht und wer es wegbringt.', z],
      ['Reibung mal Geschwindigkeit gibt <b>Wärme</b>. Je schneller die Welle, desto mehr Wärme entsteht in jeder Sekunde.', wort(ring(ring(z, 340, 114, 98, 13), 340, 216, 98, 13), 340, 290, 'hier wird es heiss', { fill: C.V })],
      ['Bronze schmiert sich nicht selbst. Ohne Öl berühren sich die Flächen. Das Lager wird heiss und frisst.', () => N.reibung('fest')],
      ['Mit guter Ölschmierung trennt ein Film die Flächen, und das Öl trägt die Wärme fort. Darum: <b>Nur bedingt: es braucht dann eine gute Ölschmierung</b>.', () => N.reibung('fluessig')],
      ['«Bronze braucht nie Schmierung» stimmt nur fast für Sinterbronze: Sie hat Öl in den Poren. Machine World ist strenger und nennt massive Bronze hier «nicht geeignet».', tafel('Hohe Gleitgeschwindigkeit', [['Bronze ohne Öl', 'wird heiss, frisst'], ['Bronze mit viel Öl', 'geht'], ['Sinterbronze', 'Öl in den Poren: sehr gut']], { haken: [false, true, true], mark: 1 })],
    ]);
  },
  la10: () => {
    const w = (r: number[]) => () => wellenLage(r);
    return E([
      ['Hydrodynamisch heisst: Die <b>Bewegung</b> der Welle erzeugt den Öldruck. Überlege darum: Wie viel Druck ist beim Start schon da?', w([0, 1, 2])],
      ['A: Im Stillstand liegt die Welle auf der Schale. B: Beim Anlaufen zieht sie erst wenig Öl in den Spalt. C: Erst mit genug Drehzahl schwimmt sie.', ring(w([0, 1, 2]), 110, 200, 34, 18)],
      ['a) In den ersten Umdrehungen ist der Film zu dünn. Einzelne Spitzen berühren sich noch. Das ist <b>Mischreibung: die Flächen berühren sich noch teilweise</b>.', () => N.reibung('misch')],
      ['a) «Flüssigkeitsreibung» gilt erst später: Dann trennt der Film die Flächen ganz. Rollreibung gibt es nur im Wälzlager.', () => N.reibung('fluessig')],
      ['b) Der Druck muss also schon <b>vor</b> der Drehung da sein. Die Welle kann ihn dann noch nicht liefern. Das muss ein anderes Teil tun.', ring(w([0, 1, 2]), 110, 120, 100)],
      ['b) Darum: <b>Vor dem Anlauf Öl mit einer Pumpe einpressen</b>. Die Welle wird angehoben, bevor sie dreht. Das heisst hydrostatische Schmierung.', mitZeilen(() => N.reibung('fluessig'), ['Pumpe hebt die Welle vor dem Start'], { resultat: true })],
      ['b) «Schneller anfahren» verkürzt die Mischreibung nur. Ein paar Umdrehungen mit Verschleiss bleiben bei jedem Start.', marke(() => N.reibung('misch'), 590, 90, false)],
    ]);
  },
  la11: (p) => {
    const t = p.t as B.Typ, b = schnitt(t);
    return E([
      ['Lies jedes Lager in der gleichen Reihenfolge: 1. Welcher Wälzkörper? 2. Wie liegen die Ringe zur Achse? Die Strichpunktlinie ist die Achse.', b],
      [KOERPERSATZ[t], koerper(b, t)],
      [RINGSATZ[t], ringeFarbig(b, t)],
      [`Zusammen gibt das: <b>${B.NAME[t]}</b>. Kennzeichen: ${B.MERKMAL[t]}.`, schnitt(t, true)],
      [NICHTSATZ[t], stuetze(schnitt(t, true), t)],
    ]);
  },
  la12: (p) => {
    const t = p.t as B.Typ, b = schnitt(t, true), k = klasse(t);
    return E([
      [`Der Name steht im Bild: ${B.NAME[t]}. Prüfe zwei Fälle: Die Welle drückt quer zur Achse. Und: Die Welle schiebt längs. Was hält sie jeweils?`, b],
      [RINGSATZ[t], ringeFarbig(b, t)],
      [KRAFTSATZ[t], drucklinie(schnitt(t), t)],
      [`Darum gilt: <b>${KR[k]}</b>. Die Länge der Pfeile zeigt, wie gross die Kraft sein darf.`, mitPfeilen(t, 'ra', true)],
      [k === 'nurRadial' ? '«Radial und axial» wäre falsch: Dafür müssten beide Ringe Borde haben. Genau weil einer glatt ist, dient das Lager als Loslager.'
        : k === 'nurAxial' ? '«Radial und axial» wäre falsch: Drückt die Welle quer, rutschen die Scheiben aneinander vorbei. Für Radialkräfte braucht es ein zweites Lager.'
          : k === 'beides1' ? '«In beide Richtungen» wäre falsch: In der Gegenrichtung zieht man den Innenteil von der Laufbahn weg. Darum baut man solche Lager meist paarweise ein.'
            : '«Nur in eine Richtung» gilt für Lager mit einseitiger Stütze, z. B. das Schrägkugellager. Hier ist die Stütze auf beiden Seiten gleich.', stuetze(mitPfeilen(t, 'a', true), t)],
    ]);
  },
  la13: (p) => {
    const t = p.t as B.Typ, ax = t === 'axialrille', b = () => B.lagerSchnitt(t, { name: true, pfeile: { r: true, a: true } }), o = schnitt(t, true);
    return E([
      ['Zwei Pfeile sind eingezeichnet, einer davon ist falsch. Prüfe jeden für sich: Welches Teil fängt diese Kraft auf?', b],
      [RINGSATZ[t], ringeFarbig(o, t)],
      [ax ? 'F_2 drückt längs. Die eine Scheibe drückt über die Kugeln auf die andere. Diese Kraft geht gut durch.' : 'F_1 drückt quer. Der Innenring drückt über die Rolle auf den Aussenring. Diese Kraft geht gut durch.', hebe(b, ax ? 'F_2' : 'F_1')],
      [ax ? 'F_1 drückt quer. Zwischen den Scheiben stützt nichts in diese Richtung. Falsch ist <b>F_1, die radiale Kraft</b>.' : 'F_2 schiebt längs. Der glatte Innenring rutscht unter der Rolle weg. Falsch ist <b>F_2, die axiale Kraft</b>.', ax ? marke(b, 370, 168, false) : marke(b, 224, 146, false)],
      [ax ? 'Richtig gezeichnet: nur ein Pfeil längs zur Achse. Für eine Radialkraft baut man zusätzlich ein Radiallager ein.' : 'Richtig gezeichnet: nur der Pfeil quer zur Achse. Weil die Welle längs wandern darf, passt das Lager gut als Loslager.', mitPfeilen(t, 'ra', true)],
    ]);
  },
  la14: (p) => {
    const k = String(p.k).padStart(2, '0'), d = p.k <= 3 ? [10, 12, 15, 17][p.k] : p.k * 5, kzz = `${p.reihe}${k}`;
    const Z: [string, string[]][] = [[p.reihe, ['Lagerreihe']], [k, ['Bohrungs-', 'kennzahl']]];
    const tab: [string, string][] = [['00', '10 mm'], ['01', '12 mm'], ['02', '15 mm'], ['03', '17 mm'], ['ab 04', 'Kennzahl · 5']], i = Math.min(p.k, 4);
    const welle = () => { const s = B.lagerSchnitt('rille'); return s; };
    return E([
      [gegGes(`Kurzzeichen ${kzz}`, 'Bohrungsdurchmesser <l>d</l> in mm'), () => N.lagerKennung(kzz)],
      [`Teile das Kurzzeichen von hinten. Die letzten zwei Ziffern sind die Bohrungskennzahl: <b>${k}</b>. Die Lagerreihe ${p.reihe} brauchst du für d nicht.`, zerlegt(Z, { mark: 1 })],
      [`Prüfe die Kennzahl: Ist sie 04 oder grösser? ${p.k <= 3 ? `Nein, ${k} ist kleiner. Also gilt die Tabelle mit den Sonderwerten.` : `Ja, ${k}. Also gilt die Regel mal 5.`}`, tafel('Bohrungskennzahl → d', tab, { mark: i, x2: 200 })],
      [p.k <= 3 ? `Ablesen in der Zeile ${k}: <l>d = ${d} mm</l>. Hier rechnet man nichts.` : `Einsetzen: d = Kennzahl · 5 = ${p.k} · 5 = <l>${d} mm</l>.`, mitZeilen(tafel('Bohrungskennzahl → d', tab, { mark: i, x2: 200 }), [`d = ${d} mm`], { resultat: true })],
      [p.k <= 3 ? `Kontrolle: Mit «mal 5» käme ${p.k * 5} mm heraus. Das ${p.k * 5 < 10 ? 'wäre für ein Lager dieser Reihe zu klein' : 'passt nicht zur Tabelle'}. Die Regel gilt eben erst ab 04 (4 · 5 = 20 mm, mehr als 17 mm).` : `Kontrolle rückwärts: ${d} mm : 5 = ${p.k}. Das gibt wieder die Kennzahl ${k}. d ist der Wellendurchmesser am Lagersitz.`, wort(ring(welle, 270, 150, 14, 46), 170, 60, `d = ${d} mm`, { fill: C.L })],
    ]);
  },
  la15: (p) => {
    const t = p.L[p.i][1] as B.Typ;
    const X: [string, string, B.Typ, string][] = [
      ['Winkelfehler, dazu grosse Radialkraft', 'Das Lager muss sich schief stellen können. Das geht nur mit einer kugeligen Laufbahn.', 'zylinder', 'Das Zylinderrollenlager trägt radial auch viel. Seine gerade Rolle würde bei Winkelfehlern aber nur an der Kante tragen.'],
      ['wenig Platz radial, grosse Radialkraft', 'Das Lager muss flach sein. Viel Kraft auf wenig Höhe geht nur mit dünnen, langen Rollen.', 'zylinder', 'Das Zylinderrollenlager trägt radial auch viel. Seine Rollen sind aber dick, darum braucht es mehr Höhe.'],
      ['nur Kraft längs der Welle, fluchtet genau', 'Die Kraft geht nur axial. Also genügen zwei Scheiben quer zur Achse mit Kugeln dazwischen.', 'axialpendel', 'Das Axial-Pendelrollenlager trägt axial noch mehr und gleicht Winkelfehler aus. Beides braucht es hier nicht.'],
      ['sehr grosse Radial- und Axialkraft', 'Radial und axial zugleich verlangt eine schräge Drucklinie. Sehr gross verlangt Rollen statt Kugeln.', 'schraeg', 'Das Schrägkugellager hat auch eine schräge Drucklinie. Eine Kugel berührt aber nur in einem Punkt und trägt weniger als eine Rolle.'],
      ['grosse Radialkraft, Innenring darf wandern', 'Die Welle wird länger und nimmt den Innenring mit. Einer der Ringe muss darum glatt sein, ohne Borde.', 'rille', 'Beim Rillenkugellager sitzt die Kugel in beiden Ringen in einer Rille. Der Innenring kann im Lager nicht wandern.'],
      ['billig, radial und ein wenig axial', 'Verlangt ist nichts Besonderes, nur ein günstiges Lager für kleine Kräfte aus allen Richtungen.', 'schraeg', 'Das Schrägkugellager hält axial nur in eine Richtung. Man bräuchte zwei Stück, das wird teurer.'],
    ];
    const [f, g, ne, nw] = X[p.i];
    return E([
      ['Der Text beschreibt eine Lagerstelle. Unterstreiche, was <b>besonders</b> ist. Danach suchst du das Lager mit genau dieser Stärke.', tafel('Forderung aus dem Text', [[f]], { mark: 0 })],
      [g, tafel('Welches Lager kann was besonders?', [['kugelige Bahn', 'gleicht Winkelfehler aus'], ['dünne Nadeln', 'flach'], ['Scheiben quer', 'nur axial'], ['schräge Rollen', 'radial und axial, sehr viel'], ['ein Ring glatt', 'Welle darf wandern'], ['Kugel in Rillen', 'günstig, von allem etwas']], { mark: p.i, x2: 230 })],
      [`Das passende Lager ist das <b>${B.NAME[t]}</b>. ${p.L[p.i][2]}`, stuetze(schnitt(t, true), t)],
      [`Kontrolle an den Kräften: radial ${['nichts', 'wenig', 'mittel', 'viel'][B.KRAFT[t].r]}, axial ${['nichts', 'wenig', 'mittel', 'viel'][B.KRAFT[t].a]}. Das passt zur Forderung «${f}».`, mitPfeilen(t, 'ra', true)],
      [`Warum nicht das ${B.NAME[ne]}? ${nw}`, paar(t, ne, 0)],
    ]);
  },
  la16: () => {
    const b = () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'AB' }), l = () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'namen', loesung: true });
    return E([
      ['Beide Lager sind gleiche Rillenkugellager. Der Unterschied liegt also nicht im Lager, sondern im <b>Einbau</b>. Schau, was links und rechts an den Ringen anliegt.', b],
      ['Innenringe auf der Welle: Bei A und bei B liegt innen der Wellenbund an. Aussen hält ein Sicherungsring (A) oder eine Nutmutter (B). Beide sitzen fest.', amLager(amLager(b, 0, 'bund', 'mutter'), 1, 'bund', 'mutter')],
      ['Aussenring bei B: Innen liegt die Gehäuseschulter an, aussen der Deckel. Er ist eingeklemmt.', amLager(b, 1, 'schulter', 'deckel')],
      ['a) Bei B sind beide Ringe auf beiden Seiten gehalten. Die Welle kann dort nicht wandern. <b>B</b> ist das Festlager.', ring(b, 460, 24, 26, 20)],
      ['Aussenring bei A: Zur Schulter und zum Deckel bleibt je ein Spalt. Das ist Absicht: Die warme Welle wird länger und schiebt das Lager nach aussen.', amLager(b, 0, 'schulter', 'deckel')],
      ['b) Das Loslager erkennst du so: <b>Der Aussenring hat seitlich Luft</b>. Es trägt darum nur radial.', l],
      ['b) «Der Innenring hat seitlich Luft» ist falsch. Er dreht mit der Welle und sitzt fest zwischen Wellenbund und Sicherungsring.', amLager(l, 0, 'bund', 'mutter')],
    ]);
  },
  la17: () => {
    const b = () => B.festLosLagerung({ nummern: true });
    return E([
      ['Frage bei jedem Teil zuerst: Sitzt es auf der <b>Welle</b> oder im <b>Gehäuse</b>? Teile auf der Welle halten den Innenring, Teile im Gehäuse den Aussenring.', b],
      ['Teil 4 sitzt auf der Welle, rechts am Innenring des Festlagers. Es ist dick und breit. Ein so breites Teil wird aufgeschraubt.', ring(b, 379, 207, 17, 15)],
      ['a) Teil 4 ist eine <b>Nutmutter</b>. Sie drückt den Innenring gegen den Wellenabsatz. Ein Sicherungsblech verhindert, dass sie sich löst.', ring(ring(b, 379, 207, 17, 15), 379, 133, 17, 15)],
      ['a) Der Deckel ist Teil 3. Er sitzt am Gehäuse und klemmt den Aussenring. Die Nutmutter hält den Innenring. Nicht verwechseln.', ring(b, 406, 246, 16, 44)],
      ['Teil 1 sitzt auch auf der Welle, links am Loslager. Es ist sehr schmal und steckt in einer Nut.', ring(b, 106, 201, 13, 15)],
      ['b) Teil 1 ist ein <b>Sicherungsring</b>. Er hält den Innenring axial. Eine Distanzhülse wäre ein langes Rohr und keine schmale Scheibe.', ring(ring(b, 106, 201, 13, 15), 106, 139, 13, 15)],
      ['Zur vollständigen Antwort gehören immer beide Ringe. Beim Festlager: innen Absatz und Nutmutter (4), aussen Schulter und Deckel (3).', tafel('Festlager axial gesichert', [['Innenring', 'Wellenabsatz + Nutmutter (4)'], ['Aussenring', 'Gehäuseschulter + Deckel (3)']], { x2: 180 })],
    ]);
  },
  la18: () => {
    const eins = drucklinie(schnitt('kegel'), 'kegel'), o = () => B.anordnung('O'), oP = () => { const s = B.anordnung('O', { nurLager: true, drucklinien: true }); B.ANORDNUNG_RI.O.forEach((r, i) => B.wellenPfeile(s, s, B.ANORDNUNG_X[i], null, r, 190)); return s; };
    return E([
      ['Ein Kegelrollenlager allein: Die Drucklinie steht schräg. Überlege, was passiert, wenn die Welle einmal nach links und einmal nach rechts schiebt.', eins],
      ['Schub nach links drückt den Innenring in die Schräge: Das hält. Schub nach rechts zieht ihn heraus: Dort hält nichts.', mitPfeilen('kegel', 'a')],
      ['a) Für die zweite Richtung braucht es ein zweites Lager, spiegelbildlich eingebaut. Darum: <b>Zwei Lager paarweise gegeneinander (O- oder X-Anordnung)</b>.', oP],
      ['a) «In gleicher Richtung hintereinander» hilft nicht. Beide stützen dann auf dieselbe Seite. Die andere Richtung bleibt frei.', marke(() => B.zweiLager('kegel', 'kegel', { kraefte: true }), 320, 30, false)],
      ['b) Schiebt man den Innenring weiter in die Schräge, wird das Spiel kleiner. Man stellt es also beim Einbau axial ein. Dafür braucht es ein Teil, das sich fein verschieben lässt.', o],
      ['b) Darum: <b>Mit einer Nutmutter anstellen und mit Sicherungsblech sichern</b>. Das Gewinde verschiebt den Ring fein. Das Blech hält die Mutter fest.', amLager(() => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'keine' }), 1, 'mutter')],
      ['b) Ein Sicherungsring kann das nicht: Seine Nut liegt fest. Er hält nur, er stellt nichts ein.', tafel('Lagerspiel einstellen', [['Nutmutter', 'dreht sich fein weiter'], ['Passscheiben', 'Dicke wählbar'], ['Sicherungsring', 'Nut liegt fest']], { haken: [true, true, false] })],
    ]);
  },
  la19: (p) => {
    const b = () => B.anordnung(p.art, { frage: true }), l = () => B.anordnung(p.art), an = p.art === 'O' ? 'X' : 'O', a2 = () => B.anordnung(an as 'O' | 'X');
    return E([
      ['Schau nicht auf die Rollen, sondern auf die gestrichelten <f>Drucklinien</f>. Folge jeder bis zur Wellenachse. Dort sitzt ein Punkt.', b],
      [p.art === 'O' ? 'Die Drucklinien laufen nach unten auseinander. Die beiden Punkte liegen <b>ausserhalb</b> der Lager.' : 'Die Drucklinien laufen nach unten zueinander. Die beiden Punkte liegen <b>zwischen</b> den Lagern.', p.art === 'O' ? ring(ring(b, 157, 150, 18), 483, 150, 18) : ring(ring(b, 223, 150, 18), 417, 150, 18)],
      [`a) ${p.art === 'O' ? 'Mit der unteren Hälfte zusammen bilden die Linien einen grossen Kreis, ein O.' : 'Mit der unteren Hälfte zusammen kreuzen sich die Linien wie bei einem X.'} Es ist die <b>${p.art}-Anordnung</b>.`, l],
      ['b) Der Abstand der Punkte heisst Stützbasis <l>H</l>. Denk an einen Menschen: Mit breiten Beinen steht er sicherer. Grosses H heisst steif gegen Kippen.', hebe(l, 'H')],
      [`Vergleiche mit der ${an}-Anordnung bei gleichem Lagerabstand: Dort ist H ${p.art === 'O' ? 'kleiner' : 'grösser'}.`, hebe(a2, 'H')],
      ['b) Steifer ist die <b>O-Anordnung, weil die Stützbasis H grösser ist</b>. «Beide gleich» stimmt nicht: Es zählt der Abstand der Druckpunkte, nicht die Lagergrösse.', () => B.anordnung('O')],
    ]);
  },
  la20: (p) => {
    const a = p.L[p.i][1] as Schmier;
    const F: Record<Schmier, [string, string, Schmier]> = {
      Fettschmierung: ['jahrelang ohne Wartung', 'Ölnebel braucht Druckluft und Öl von aussen. Für einen kleinen Motor ist das viel zu aufwendig.', 'Ölnebelschmierung'],
      Ölnebelschmierung: ['sehr hohe Drehzahl', 'Im Ölbad müssten die Kugeln schnell durch das Öl pflügen. Das bremst und macht das Öl heiss.', 'Ölbadschmierung'],
      Ölbadschmierung: ['Öl ist unten schon da', 'Ein Ölumlauf braucht Pumpe und Leitungen. Hier genügt das Öl, das im Getriebe schon steht.', 'Ölumlaufschmierung'],
      Ölumlaufschmierung: ['kühlen und filtern', 'Im Ölbad bleibt immer dasselbe Öl. Es wird heiss und schmutzig, niemand kühlt oder filtert es.', 'Ölbadschmierung'],
    };
    const T: [string, string][] = [['Fett', 'bleibt im Lager, wenig Wartung'], ['Ölbad', 'Lager taucht unten ein'], ['Ölumlauf', 'Pumpe, Filter, Kühler'], ['Ölnebel', 'für sehr hohe Drehzahl']];
    return E([
      [`Suche das Stichwort im Text. Hier ist es: «${F[a][0]}».`, schmier(null)],
      ['Vier Schmierarten gibt es für Wälzlager. Jede hat eine besondere Stärke.', tafel('Schmierung von Wälzlagern', T, { x2: 170 })],
      [`Das Stichwort «${F[a][0]}» passt zu einer Zeile.`, tafel('Schmierung von Wälzlagern', T, { x2: 170, mark: SCHMIER.indexOf(a) })],
      [`Darum: <b>${a}</b>. ${p.L[p.i][2]}`, schmier(a)],
      [`Warum nicht ${F[a][2]}? ${F[a][1]}`, marke(schmier(F[a][2]), 612, 258, false)],
    ]);
  },
  la21: () => E([
    ['Die Welle dreht, das Gehäuse steht. Die Last <f>F</f> zeigt immer nach unten. Frage für jeden Ring: Trifft die Last immer die gleiche Stelle oder wandert sie?', lastBild('innen')],
    ['Innenring: Er dreht mit der Welle unter der Last durch. Nach einer Umdrehung war jede Stelle einmal unten. Das heisst <b>Umfangslast</b>.', lastBild('innen', { treffer: 'innen', text: ['Innenring dreht:', 'Umfangslast'] })],
    ['Aussenring: Er steht still. Die Last drückt immer auf dieselbe Stelle unten. Das heisst <b>Punktlast</b>.', lastBild('innen', { treffer: 'aussen', text: ['Aussenring steht:', 'Punktlast'] })],
    ['Was macht ein lockerer Ring? Bei Umfangslast wälzt er sich auf dem Sitz ab und wandert langsam. Er schleift den Sitz aus. Darum: Umfangslast braucht einen festen Sitz.', tafel('Last und Sitz', [['Umfangslast', 'fester Sitz (Übermass)'], ['Punktlast', 'lockerer Sitz möglich']], { mark: 0 })],
    ['Antwort: <b>Der Innenring: er hat Umfangslast</b>.', lastBild('innen', { treffer: 'beide', text: ['innen: Umfangslast,', 'fest', 'aussen: Punktlast,', 'locker möglich'] })],
    ['Der Aussenring hat keine Umfangslast, denn er dreht nicht. Er darf leicht verschiebbar sein. Genau das braucht das Loslager.', amLager(() => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'namen', loesung: true }), 0, 'schulter', 'deckel')],
  ]),
};
export { axialLager };
