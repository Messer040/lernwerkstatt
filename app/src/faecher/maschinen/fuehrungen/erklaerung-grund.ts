// Bild-Erklärung Führungen: Karten «Grund» und «Gleitführungen» (fu1–fu10, fu19–fu21).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as M from '../mw-lager/bilder';
import { AUFGABEN_MW_FUEHRUNGEN } from '../mw-lager/aufgaben';
import { balken, gl, wort, zeig } from '../uebersetzung/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { AUFLAGE, druck, feder, kante, kontakt, LEISTE, nuten, QUER, QUER_HELL, rahmen, ring, SCHRAEG, spiel, stark } from './erklaerung-bilder';

const w = (id: string, p: unknown) => (k = 0) => wort(AUFGABEN, id, p, k);
const m = (id: string, p: unknown) => (k = 0) => wort(AUFGABEN_MW_FUEHRUNGEN, id, p, k);
const stick = () => B.stickSlip();
const rund: Bild = () => B.fuehrungQuer('rund');

/** Form am Querschnitt erkennen: was man sieht, was es bewirkt, womit man sie verwechselt. */
const FORM: Record<B.Form, { bild: Bild; hell: Bild; seh: string; tut: string; nicht: string; kraft: Bild }> = {
  flach: {
    bild: QUER[0], hell: QUER_HELL[0], seh: 'Der Schlitten liegt auf einer ebenen, waagrechten Fläche.',
    tut: 'Von allein hält diese Fläche nur nach unten. Darum greifen Leisten unter das Bett und an die Seite.',
    nicht: 'Beim Schwalbenschwanz wären die Seiten schräg. Hier stehen sie senkrecht.', kraft: rahmen(QUER[0], [136, 184, 64, 20], [440, 184, 64, 20], [466, 158, 94, 30]),
  },
  prisma: {
    bild: QUER[1], hell: QUER_HELL[1], seh: 'Am Bett steht ein Dach, im Schlitten ist die passende Kerbe. Die zwei schrägen Flächen bilden ein V.',
    tut: 'Das Gewicht drückt den Schlitten auf das Dach. Er rutscht von selbst in die Mitte.',
    nicht: 'Der Schwalbenschwanz hat auch schräge Flächen. Er wird aber nach oben <b>breiter</b>, das Dach wird nach oben schmaler.', kraft: druck(QUER_HELL[1], [320, 14, 320, 66]),
  },
  schwalbe: {
    bild: QUER[2], hell: QUER_HELL[2], seh: 'Die Seiten am Bett sind schräg. Oben ist das Bett breiter als unten, wie ein Schwalbenschwanz.',
    tut: 'Hebst du den Schlitten an, stösst er an die schrägen Flächen. Er kann nicht weg.',
    nicht: 'Bei der Prismenführung wird das Dach nach oben schmaler. Dort könntest du den Schlitten abheben.', kraft: druck(QUER_HELL[2], [320, 118, 320, 40]),
  },
  rund: {
    bild: rund, hell: ring(rund, [220, 170, 31], [420, 170, 31]), seh: 'Der Schlitten sitzt auf zwei runden Stangen.',
    tut: 'Buchsen umfassen die Stangen und gleiten darauf längs.',
    nicht: 'Eben, V-förmig oder schräg ist hier keine Berührfläche. Damit fallen die anderen drei Formen weg.', kraft: druck(ring(rund, [220, 170, 31], [420, 170, 31]), [320, 14, 320, 74]),
  },
};

/** fu4: Was verlangt die Aufgabe, was liefert die Berührstelle? */
const FU4: [string, Bild, string, Bild, string, Bild][] = [
  ['Leicht und schnell heisst: wenig Reibung. Genau heisst: kein Spiel und kein Ruckeln.', stark('Reibung', [['Gleiten (Öl dazwischen)', 0.7], ['Rollen', 0.12]], 1),
    'Beim Rollen gibt es fast keine Reibung. Und vorgespannte Kugeln haben kein Spiel.', kontakt('rollen'), 'Eine Gleitführung braucht mehr Kraft und kann beim langsamen Fahren ruckeln. Die hydrostatische braucht eine Pumpe. Das lohnt sich beim 3D-Drucker nicht.', kontakt('oel')],
  ['Schwere Teile brauchen eine grosse Tragfläche. Stösse dämpft am besten ein Ölfilm zwischen grossen Flächen.', stark('Dämpfung', [['Grosse Gleitfläche mit Öl', 0.85], ['Kugeln auf der Schiene', 0.2]], 0),
    'Hier liegt der Schlitten breit auf. Das Öl dazwischen fängt die Stösse auf.', kontakt('oel'), 'Die Wälzführung passt schlecht: Kugeln tragen nur auf kleinen Stellen und geben Stösse weiter. Eine Pumpe verlangt hier niemand.', kontakt('rollen')],
  ['«Auch beim Anfahren» ist der Schlüssel. Die Flächen dürfen sich nie berühren, nicht einmal im Stillstand.', kontakt('oel'),
    'Die Pumpe presst Öl zwischen die Flächen. Der Schlitten schwimmt schon, bevor er fährt.', kontakt('statisch'), 'Bei der gewöhnlichen Gleitführung liegen die Flächen im Stillstand aufeinander. Beim Anfahren reiben sie. Auch Kugeln berühren die Schiene und nützen sich mit der Zeit ab.', kontakt('trocken')],
  ['Zwei Bedingungen: sehr kleine Kraft und keine Pumpe. Die zweite streicht die hydrostatische Führung sofort.', kontakt('statisch'),
    'Von den übrigen zwei braucht das Rollen viel weniger Kraft.', kontakt('rollen'), 'Die Gleitführung haftet zuerst und springt dann los. So triffst du eine Messposition schlecht.', feder(1)],
];

const ANW: { i: number; was: string; passt: string; nicht: string }[] = [
  { i: 0, was: 'Das wichtigste Wort ist «schwer». Gesucht ist eine Führung mit viel Tragfläche.', passt: 'Eine breite, ebene Fläche verteilt die Last. Der Druck pro Fläche bleibt klein.', nicht: 'Die Rollenführung trägt nur auf wenigen kleinen Stellen. Für eine Presse ist das zu wenig.' },
  { i: 1, was: 'Das Schlüsselwort ist «selbst zentrieren». Der Schlitten soll ohne Hilfe in die Mitte rutschen.', passt: 'Das Gewicht drückt den Schlitten auf die zwei schrägen Flächen. Er liegt immer mittig.', nicht: 'Die Schwalbenschwanzführung ist auch schräg. Sie braucht aber eine Leiste, damit das Spiel stimmt.' },
  { i: 2, was: 'Das Schlüsselwort ist «nicht abheben». Etwas muss den Schlitten unten festhalten.', passt: 'Die schrägen Flächen werden nach oben breiter. Beim Anheben klemmt der Schlitten daran. Zusätzlich baut sie niedrig.', nicht: 'Bei der V-Führung hält nur das Gewicht. Ein kleiner Schlitten könnte abheben.' },
  { i: 3, was: 'Leicht, schnell, kleine Seitenkräfte: Hier zählt der leichte Lauf, nicht die Tragkraft.', passt: 'Rollen laufen mit wenig Reibung auf den Stangen.', nicht: 'Die Flachführung trägt zwar mehr. Sie gleitet aber und braucht mehr Kraft.' },
];

export const GRUND: SchrittMap = {
  fu1: (p) => E([
    ['Lies genau: Gesucht ist, was man <b>nicht</b> will. Frage bei jeder Eigenschaft: Fährt der Schlitten damit genauer und länger?', spiel(false)],
    ['Wenig Reibung spart Kraft. Wenig Verschleiss hält die Führung lange genau. Beides ist erwünscht.', kontakt('oel')],
    [`Jetzt das Spiel: Ist seitlich viel Luft, steht der Schlitten schief und wackelt. Nicht erwünscht ist also ${w('fu1', p)()}.`, spiel(true)],
    ['Verwechsle das nicht mit «Spiel nachstellbar». Das ist gut: Mit der Leiste (gelb) machst du zu grosses Spiel wieder klein.', rahmen(QUER[0], [462, 154, 100, 38])],
  ]),
  fu2: (p) => E([
    ['Ein Antrieb zieht den Schlitten über eine Feder. Der Antrieb fährt ganz gleichmässig. Schau, was der Schlitten macht.', feder(0)],
    ['Er bleibt zuerst haften. Die Feder wird länger, die Kraft steigt. In der Kurve ist das die lange Schräge.', kante(stick, [84, 266, 176, 174])],
    [`Bei F_H reisst er los. Zum Gleiten braucht es aber nur noch F_G. Die Kraft ist plötzlich zu gross. a) ${w('fu2', p)(0)}.`, ring(stick, [180, 170, 15])],
    ['Der Schlitten springt vor, die Feder wird kurz und zieht nur noch schwach. Er bleibt wieder hängen. So ruckelt er weiter.', feder(2)],
    [`b) Der Unterschied zwischen Haften und Gleiten muss weg. Beim Rollen gibt es ihn kaum. Darum: ${w('fu2', p)(1)}.`, kontakt('rollen')],
    ['«Noch langsamer ziehen» macht es schlimmer. Der Schlitten hat dann mehr Zeit, wieder zu haften.', feder(1)],
  ]),
  fu3: (p) => {
    const FN = p.m * 9.81, N = zeig(FN, 1), FH = p.mh * FN, FG = p.mg * FN, d = FH - FG, H = fmt(FH, 1), G = fmt(FG, 1), D = fmt(d, 1);
    const werte: Bild = () => B.stickSlip({ werte: { FH: 'F_H', FG: 'F_G' } });
    return E([
      [gegGes(`m = ${p.m} kg, μ_H = ${fmt(p.mh, 2)}, μ_G = ${fmt(p.mg, 2)}, g = 9,81 N/kg`, f('F_H, F_G, ΔF')), werte],
      [`Reibung hängt davon ab, wie fest der Schlitten auf das Bett drückt. Er liegt waagrecht, also mit dem ganzen Gewicht: ${eq(`${f('F_N')} = ${p.m} · 9,81 ${gl(FN, FN, 1)} <b>${fmt(FN, 1)} N</b>`)}`, mitZeilen(druck(QUER_HELL[0], [320, 16, 320, 86]), [`F_N = ${p.m} · 9,81 = ${fmt(FN, 1)} N`])],
      [`a) Losreissen heisst: Die Haftreibung überwinden. Das ist die Spitze. ${eq(`${f('F_H')} = ${fmt(p.mh, 2)} · ${fmt(FN, 1)} ${gl(p.mh * N, FH, 1)} ${f(`${H} N`)}`)}`, mitZeilen(ring(werte, [180, 170, 15]), [`F_H = ${fmt(p.mh, 2)} · ${fmt(FN, 1)} ${gl(p.mh * N, FH, 1)} ${H} N`], { resultat: true })],
      [`b) Gleitet er, gilt die kleinere Zahl μ_G. Das ist die untere Linie. ${eq(`${f('F_G')} = ${fmt(p.mg, 2)} · ${fmt(FN, 1)} ${gl(p.mg * N, FG, 1)} ${f(`${G} N`)}`)}`, mitZeilen(kante(werte, [84, 220, 556, 220]), [`F_G = ${fmt(p.mg, 2)} · ${fmt(FN, 1)} ${gl(p.mg * N, FG, 1)} ${G} N`], { resultat: true })],
      [`c) Der Abfall ist der Unterschied der beiden: ${eq(`${f('ΔF')} = ${H} − ${G} ${gl(zeig(FH, 1) - zeig(FG, 1), d, 1)} ${f(`${D} N`)}`)}`, mitZeilen(kante(werte, [181, 174, 191, 216]), [`ΔF = ${H} − ${G} ${gl(zeig(FH, 1) - zeig(FG, 1), d, 1)} ${D} N`], { resultat: true })],
      [`Kontrolle direkt mit dem Unterschied der Reibungszahlen: ${eq(`(${fmt(p.mh, 2)} − ${fmt(p.mg, 2)}) · ${fmt(FN, 1)} ${gl((p.mh - p.mg) * N, d, 1)} ${D} N`)}. Passt. Um so viel zieht die Feder beim Losreissen zu stark. Darum der Sprung.`, balken('Zugkraft', [['zum Losreissen', FH, `${H} N`, C.F], ['zum Weitergleiten', FG, `${G} N`, C.F]])],
    ]);
  },
  fu4: (p) => {
    const [t1, b1, t2, b2, t3, b3] = FU4[p.i];
    return E([
      ['Drei Führungen stehen zur Wahl. Der Unterschied liegt an der Berührstelle: rollen, auf Öl gleiten oder auf Drucköl schwimmen. Suche im Text, was verlangt ist.', kontakt('oel')],
      [t1, b1], [`${t2} Es passt am besten: ${w('fu4', p)()}.`, b2], [t3, b3],
    ]);
  },
  fu5: (p) => {
    const z = FORM[p.f as B.Form], b: Bild = p.f === 'schwalbe' || p.f === 'flach' ? () => B.fuehrungQuer(p.f, { leiste: true }) : z.bild;
    return E([
      ['Den Namen gibt die <b>Berührfläche</b> zwischen Schlitten und Bett. Fahre im Bild mit dem Finger dieser Grenze nach.', b],
      [z.seh, z.hell], [`${z.tut} Das ist die ${w('fu5', p)()}.`, z.kraft], [z.nicht, z.hell],
    ]);
  },
  fu6: (p) => {
    const b: Bild = () => B.fuehrungQuer('schwalbe', { kraefte: true, name: true }), q = QUER[2];
    return E([
      ['Drei Dinge sind wichtig: die waagrechten Flächen, die schrägen Flächen und die gelbe Leiste. Jedes hat eine eigene Aufgabe.', b],
      ['Das Gewicht F drückt nach unten. Es liegt auf den waagrechten Flächen oben am Bett. Die Leiste trägt nichts davon.', druck(kante(q, ...AUFLAGE), [320, 14, 320, 66])],
      ['Mit der Zeit nützen sich die Flächen ab. Es entsteht Luft, der Schlitten wackelt.', spiel(true)],
      [`a) Drehst du die Schraube hinein, drückt sie die Leiste gegen das Bett. Die Luft ist weg. Die Leiste dient also dazu: ${w('fu6', p)(0)}. Festklemmen soll sie nicht, sonst fährt der Schlitten nicht mehr.`, kante(q, ...LEISTE, [474, 168, 540, 168])],
      [`b) Hebe den Schlitten in Gedanken an. Er stösst an die schrägen Flächen. Sie verhindern ${w('fu6', p)(1)}. Längs fahren kann er weiterhin.`, druck(kante(q, ...SCHRAEG), [320, 118, 320, 40])],
    ]);
  },
  fu7: (p) => {
    const b: Bild = () => B.fuehrungQuer('prisma', { kraefte: true, name: true });
    return E([
      ['Eine Leiste braucht es, wenn durch Verschleiss Luft entsteht. Frage dich: Was passiert beim V, wenn die Flächen dünner werden?', b],
      ['Zum Vergleich die Flachführung: Seitlich drückt nichts. Nützt sich die Seite ab, bleibt die Luft. Darum braucht sie dort eine Leiste.', rahmen(QUER[0], [462, 154, 100, 38])],
      [`Beim V sinkt der Schlitten einfach etwas tiefer. Er liegt wieder auf beiden Seiten an. Der Grund: ${w('fu7', p)()}.`, druck(QUER_HELL[1], [320, 14, 320, 66])],
      ['«Sie nützt sich nie ab» ist falsch. Das V nützt sich auch ab, gleicht es aber selbst aus.', QUER_HELL[1]],
      ['Der Haken: Von oben hält nur das Gewicht. Zieht eine Kraft nach oben, hebt der Schlitten ab.', druck(QUER[1], [320, 112, 320, 36])],
    ]);
  },
  fu8: (p) => E([
    ['Stark vergrössert sind Gleitflächen rau. Ohne Schmierstoff reiben die Spitzen aneinander. Das gibt Reibung und Verschleiss.', kontakt('trocken')],
    ['Ein dünner Film trennt die Spitzen. Er muss aber zwischen zwei Flächen gelangen, die satt aufeinander liegen.', nuten(false)],
    [`Darum hat die Fläche Rillen. Sie bringen den Schmierstoff überall hin. Richtig ist: ${w('fu8', p)()}.`, nuten(true)],
    ['«Nur beim Einbau einmal» reicht nicht. Bei jeder Fahrt geht etwas Schmierstoff verloren. Er muss laufend nachkommen.', kontakt('oel')],
  ]),
  fu9: (p) => {
    const b = () => B.schmierkeil();
    return E([
      ['Im Bild steht der Gleitschuh, die Bahn fährt nach rechts. Achte auf die Form des Spalts dazwischen.', b],
      ['Links ist der Spalt hoch, rechts niedrig. Öl klebt an der Bahn und wird nach rechts mitgenommen.', ring(b, [190, 170, 25], [452, 182, 15])],
      [`Rechts hat nicht mehr alles Öl Platz. Es staut sich, der Druck steigt. Der Druck kommt also daher: ${w('fu9', p)()}.`, rahmen(b, [174, 144, 292, 50])],
      ['Dieser Druck hebt den Gleitschuh an. Die Flächen berühren sich nicht mehr.', () => B.schmierkeil({ druck: true })],
      ['Eine Pumpe gibt es hier nicht. Mit Pumpe wäre es die hydro<b>statische</b> Schmierung. «Dynamisch» heisst: durch Bewegung. Steht die Bahn, fehlt der Druck.', kontakt('statisch')],
    ]);
  },
  fu10: (p) => E([
    ['«Statisch» heisst: Der Druck ist schon im Stillstand da. Überlege, woher er kommt.', kontakt('statisch')],
    ['Zuerst die Vorteile: Das Öl trennt die Flächen immer. Also kein Verschleiss, kein Ruckeln, und das Öl dämpft.', rahmen(kontakt('statisch'), [54, 134, 412, 46])],
    [`Der Preis dafür: Eine Pumpe muss dauernd sauberes Öl liefern. Der Nachteil lautet ${w('fu10', p)()}.`, ring(kontakt('statisch'), [560, 250, 30])],
    ['«Starker Stick-Slip beim Anfahren» klingt nach Gleitführung. Es passt aber nicht: Ohne Berührung gibt es kein Haften. Ruckeln kann nur eine Führung, deren Flächen aufliegen.', feder(1)],
  ]),
  fu19: (p) => {
    const z = ANW[p.i], n = [2, 0, 1, 0][p.i];
    const vgl = p.i === 0 ? QUER_HELL[3] : QUER_HELL[n];
    return E([
      ['Unterstreiche in der Anwendung das wichtigste Wort. Überlege dann, was die Führung dafür können muss.', spiel(false)],
      [z.was, [stark('Gewicht des Tischs', [['Presse, Schleifmaschine', 0.95], ['Verpackungsmaschine', 0.12]], 0), spiel(false), druck(QUER[2], [320, 118, 320, 40]), stark('Reibung', [['Gleiten', 0.8], ['Rollen', 0.15]], 1)][z.i]],
      [`${z.passt} Es passt am besten: ${m('fu19', p)()}.`, p.i === 0 ? druck(QUER_HELL[0], [230, 16, 230, 86], [410, 16, 410, 86]) : p.i === 1 ? druck(QUER_HELL[1], [320, 14, 320, 66]) : QUER_HELL[p.i]],
      [z.nicht, vgl],
    ]);
  },
  fu20: (p) => E([
    ['Schau, was die zwei Stangen berührt. Sind es Flächen, Buchsen oder drehbare Teile?', QUER[3]],
    [`a) Aussen an den Stangen liegen Teile mit einer Rille. Sie drehen um senkrechte Bolzen. Es sind Rollen, also: ${m('fu20', p)(0)}. Bei einer Rundführung würden Buchsen die Stangen umfassen.`, rahmen(QUER[3], [142, 130, 116, 60], [382, 130, 116, 60])],
    ['b) Jetzt eine Kraft von der Seite. Sie geht über eine Rolle auf den Bolzen. Er ist oben eingespannt und wird gebogen.', druck(QUER[3], [36, 160, 136, 160])],
    [`Dazu berühren sich Rolle und Stange nur auf einer kleinen Stelle. Schlecht verträgt sie darum: ${m('fu20', p)(1)}.`, QUER_HELL[3]],
    ['«Schnelle Bewegung längs der Stangen» ist kein Problem. Rollen laufen leicht, das ist ihre Stärke.', stark('Reibung', [['Gleiten', 0.8], ['Rollen', 0.15]], 1)],
  ]),
  fu21: (p) => {
    const b = () => M.flachUmgriff();
    return E([
      ['Überlege, wohin der Schlitten sich falsch bewegen könnte: nach oben oder zur Seite. Suche dann die Leiste, die genau dort im Weg steht.', b],
      [`a) Leiste 1 ist am Schlitten angeschraubt und greift unter das Bett. Zieht etwas nach oben, stösst sie an. Sie verhindert: ${m('fu21', p)(0)}.`, druck(rahmen(b, [116, 190, 142, 34], [382, 190, 142, 34]), [320, 118, 320, 24])],
      [`b) Leiste 2 steht seitlich zwischen Schlitten und Bett. Mit der Schraube schiebst du sie nach links: ${m('fu21', p)(1)}. Tragen kann sie nicht, sie steht senkrecht.`, rahmen(b, [434, 128, 140, 64])],
      [`c) Das Gewicht drückt nach unten. Es braucht waagrechte Flächen. In der Mitte ist eine Nut, dort liegt nichts auf. Bleibt: ${m('fu21', p)(2)}.`, kante(b, [194, 130, 286, 130], [354, 130, 434, 130])],
      ['Auf den Leisten unten liegt das Gewicht nicht. Dort ist ein kleiner Spalt. Sie arbeiten erst, wenn der Schlitten abheben will.', kante(b, [194, 192, 250, 192], [390, 192, 434, 192])],
    ]);
  },
};
