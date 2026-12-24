// Bild-Erklärung der Auswahlaufgaben und Tabellenaufgaben: sv1–sv4, sv6, sv22, sv37–sv46.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as G from '../../zeichnung/gewinde/bilder-mw';
import { antrieb, balken, bildVon, einsatz, g, gangSpiel, gelbFeld, gussauflage, leiter, mutterFeld, rahmen, ring, streuung, tab, teile, trennfuge, vierSchrauben, z, zeig, zugkurve } from './erklaerung-bilder';
import * as B from './bilder';
import * as BM from './bilder-mw';
import { DH273, ISO4762, MW_KLASSEN, RING580, ringFuer, scheibeHV } from './aufgaben-mw';
import { mutterKlasse, re, rm, ziffern, type Klasse } from './rechnen';

const R1 = { resultat: true };
type P = [string, Bild];
const V = (art: B.VerbArt, titel = 'Schraubverbindung', o: Parameters<typeof B.verbindung>[0] = {}): Bild => () => B.verbindung({ art, titel, ...o });

// ---------------------------------------------------------------- sv1, sv2
const SV1: P[][] = [
  [
    ['Was steht im Text? Beide Teile sind dünn. Beide haben nur Durchgangslöcher. Ein Gewinde im Teil fehlt also. Woran soll sich die Schraube halten?', zeig(V('durchsteck'), 'spaltL', 'spaltR')],
    ['Hält kein Teil das Gewinde, brauchst du eine Mutter. Die Schraube geht durch beide Teile. Richtig: <b>Durchsteckschraube mit Mutter</b>.', zeig(V('durchsteck'), 'mutter')],
    ['«Kopfschraube (Einziehschraube)» geht hier nicht. Sie braucht ein Innengewinde im unteren Teil. In dünnen Blechen gibt es dafür zu wenig Gänge.', zeig(V('kopf'), 'gewUnten')],
  ],
  [
    ['Zwei Hinweise entscheiden: Das Gehäuse hat ein Innengewinde, und unten ist kein Platz.', zeig(bildVon('sv1', { i: 1 }), 'unten')],
    ['Dann übernimmt das Gehäuse die Arbeit der Mutter. Die Schraube zieht sich darin fest. Richtig: <b>Kopfschraube (Einziehschraube)</b>.', zeig(V('kopf'), 'kopf', 'gewUnten')],
    ['«Durchsteckschraube mit Mutter» scheidet aus. Ihre Mutter sitzt auf der Unterseite. Genau dort kommst du nicht hin.', zeig(V('durchsteck'), 'mutter')],
    ['«Stiftschraube mit Mutter» ginge auch hinein. Sie lohnt sich aber erst, wenn man oft löst. Davon steht hier nichts.', zeig(V('stift'), 'stiftMutter')],
  ],
  [
    ['Das Wort «bei jeder Wartung» ist wichtig. Jedes Drehen nutzt ein Innengewinde etwas ab. Im Gehäuse kannst du es nicht einfach tauschen.', zeig(V('kopf'), 'gewUnten')],
    ['Also soll sich im Gehäuse nichts mehr drehen. Ein Stift bleibt fest darin. Oben löst man nur die Mutter. Richtig: <b>Stiftschraube mit Mutter</b>.', zeig(V('stift'), 'stiftMutter', 'stiftEnde')],
    ['«Kopfschraube (Einziehschraube)» hält gleich gut. Man dreht sie aber jedes Mal aus dem Gehäuse. Dann leidet das teure Gewinde.', zeig(V('kopf'), 'kopf', 'gewUnten')],
  ],
  [
    ['Die Last am Pleuel wechselt dauernd. Verliert die Schraube dabei etwas Spannung, wird sie locker. Gesucht ist also eine Schraube, die nachfedert.', V('durchsteck', 'Pleuelschraube', { FB: 'F_B' })],
    ['Ein dünner, langer Schaft dehnt sich mehr. Er wirkt wie eine weiche Feder und hält die Spannung. Richtig: <b>Dehnschraube</b>.', zeig(V('dehn'), 'dehn')],
    ['«Durchsteckschraube mit Mutter» hat einen dicken Schaft. Er dehnt sich kaum. Schon kleines Setzen kostet viel Vorspannkraft.', zeig(V('durchsteck'), 'schaft')],
  ],
  [
    ['Zwei Aufgaben: Querkraft durch die Form aufnehmen und die Lage genau halten. Dafür darf der Schaft im Loch kein Spiel haben.', zeig(V('durchsteck'), 'spaltL', 'spaltR')],
    ['Hier füllt der geschliffene Schaft die geriebene Bohrung. Nichts kann verrutschen. Richtig: <b>Passschraube</b>.', zeig(V('pass'), 'schaft')],
    ['«Durchsteckschraube mit Mutter» hat rundum Luft. Sie hält Querkraft nur über Reibung, und die Lage ist ungenau.', zeig(V('durchsteck'), 'spaltL', 'spaltR')],
  ],
];
const ARTNAME = ['Durchsteckschraube mit Mutter', 'Kopfschraube (Einziehschraube)', 'Stiftschraube mit Mutter', 'Dehnschraube', 'Passschraube'];
const ARTKEY: B.VerbArt[] = ['durchsteck', 'kopf', 'stift', 'dehn', 'pass'];
const SV2: P[][] = [
  [
    ['Oben sitzt ein Kopf, unten eine Mutter. Einziehschraube und Stiftschraube fallen damit weg.', zeig(V('durchsteck'), 'kopf', 'mutter')],
    ['Jetzt der Schaft. Zwischen Schaft und Loch ist auf beiden Seiten Luft. Er ist auch nicht dünner als das Gewinde.', zeig(V('durchsteck'), 'spaltL', 'spaltR')],
  ],
  [
    ['Oben sitzt ein Kopf. Unten suchst du die Mutter vergeblich. Das Gewinde steckt im unteren Teil.', zeig(V('kopf'), 'kopf', 'gewUnten')],
    ['Im oberen Teil hat der Schaft Luft. So kann der Kopf die Teile zusammenziehen.', zeig(V('kopf'), 'spaltL', 'spaltR')],
  ],
  [
    ['Oben fehlt der Kopf. Dort sitzt eine Mutter, und das Schraubenende schaut heraus.', zeig(V('stift'), 'stiftMutter', 'stiftEnde')],
    ['Unten steckt das andere Gewinde fest im Gehäuse. Es gibt also an beiden Enden ein Gewinde.', zeig(V('stift'), 'gewUnten')],
  ],
  [
    ['Kopf oben und Mutter unten hat auch die Durchsteckschraube. Das genügt noch nicht.', zeig(V('dehn'), 'kopf', 'mutter')],
    ['Der Schaft verrät sie. In der Mitte ist er viel dünner als das Gewinde. Dort soll er sich dehnen.', zeig(V('dehn'), 'dehn')],
  ],
  [
    ['Kopf oben und Mutter unten hat auch die Durchsteckschraube. Das genügt noch nicht.', zeig(V('pass'), 'kopf', 'mutter')],
    ['Schau auf den Rand des Lochs. Der Schaft füllt die Bohrung ganz aus. Es gibt keinen Spalt.', zeig(V('pass'), 'schaft')],
  ],
];
const SV2F: P[] = [
  ['Verwechslung: Bei der «Dehnschraube» wäre die Mitte des Schafts deutlich dünner. Bei der «Passschraube» wäre kein Spalt da.', zeig(V('dehn'), 'dehn')],
  ['Verwechslung: Die «Stiftschraube mit Mutter» steckt auch unten im Gewinde. Oben hätte sie aber eine Mutter statt des Kopfs.', zeig(V('stift'), 'stiftMutter')],
  ['Verwechslung: Die «Kopfschraube (Einziehschraube)» steckt auch unten im Gewinde. Sie hätte oben aber einen festen Kopf.', zeig(V('kopf'), 'kopf')],
  ['Verwechslung: Bei der «Durchsteckschraube mit Mutter» ist der Schaft überall gleich dick wie das Gewinde.', zeig(V('durchsteck'), 'schaft')],
  ['Verwechslung: Bei der «Durchsteckschraube mit Mutter» siehst du links und rechts einen Spalt.', zeig(V('durchsteck'), 'spaltL', 'spaltR')],
];

// ---------------------------------------------------------------- sv3
const MU = ['kronen', 'hut', 'fluegel', 'nut', 'klemmteil', 'ring', 'ueberwurf', 'raendel'] as B.MutterArt[];
const SUCHE: Partial<Record<B.MutterArt, [string, string]>> = {
  kronen: ['Ein Splint ist ein Draht. Er geht quer durch die Schraube. Die Mutter braucht dafür Schlitze. Suche also Zacken am oberen Rand.', 'Der Splint liegt in zwei Schlitzen der Krone. Die Mutter kann sich nur noch wenig drehen.'],
  hut: ['Kein Ende darf herausschauen. Die Mutter muss oben zu sein. Suche also eine geschlossene Kappe.', 'Die Kappe deckt das Gewinde ab. Wasser kommt nicht hin, und niemand schneidet sich.'],
  fluegel: ['Mit zwei Fingern drehen heisst: Man braucht etwas zum Anfassen. Suche also zwei abstehende Lappen.', 'Die Flügel sind ein langer Hebel für Daumen und Zeigefinger. Ein Schlüssel ist nicht nötig.'],
  nut: ['Die Mutter sitzt auf einer Welle neben dem Lager. Sie ist rund und flach. Suche also Nuten am Umfang für den Hakenschlüssel.', 'Mit dem Hakenschlüssel dreht man sie fein. So stellst du das axiale Spiel vom Lager ein.'],
  klemmteil: ['Der Kunststoffring soll klemmen. Suche also oben an der Mutter einen eingesetzten Ring.', 'Das Gewinde drückt sich in den Kunststoff. Er klemmt und bremst jedes Drehen.'],
  ring: ['Der Kranhaken muss einhängen. Suche also eine grosse Öse.', 'In die Öse passt der Haken. Die Last hängt genau in der Achse vom Gewinde.'],
  ueberwurf: ['Die Mutter muss über ein Rohr passen und es festhalten. Suche also eine Mutter mit Durchgang und Bund.', 'Sie greift über den Bund am Rohr und zieht die zwei Rohre zusammen.'],
  raendel: ['Von Hand drehen heisst: Die Finger dürfen nicht rutschen. Suche also eine runde Mutter mit Rillen.', 'Die Rillen geben den Fingern Halt. Mehr als leichtes Festziehen geht damit nicht.'],
};
const KENN: Record<B.MutterArt, string> = {
  sechskant: 'sechs Flächen für den Schlüssel', kronen: 'Schlitze für den Splint', hut: 'geschlossene Kappe', fluegel: 'zwei Flügel für die Finger', raendel: 'Rillen am Umfang', nut: 'Nuten für den Hakenschlüssel', ueberwurf: 'Bund für das Rohr', ring: 'Öse für den Haken', klemmteil: 'Kunststoffring zum Klemmen',
};

// ---------------------------------------------------------------- sv4, sv22
const SV4: P[][] = [
  [
    ['Schau, wie der Kopf auf rohem Guss liegt. Die Fläche ist schräg. Nur eine Ecke berührt sie. Der Schaft muss sich verbiegen.', gussauflage(false)],
    ['Der Flachsenker macht die Stelle rechtwinklig zur Bohrung. Jetzt trägt der ganze Rand. <b>Die Fläche wird eben, die Schraube wird nicht auf Biegung belastet.</b>', gussauflage(true)],
    ['«Die Flächenpressung wird grösser, die Verbindung hält besser» ist falsch. Die Kraft verteilt sich auf mehr Fläche. Die Pressung wird also kleiner.', balken('Pressung unter dem Kopf (schematisch)', [['nur eine Ecke trägt', 5, 'gross', '#f0d3d3'], ['ganzer Rand trägt', 1, 'klein', '#cfe8d8']])],
  ],
  [
    ['Rund um den Schaft ist Luft. Schiebt eine Querkraft, müsste das Teil zuerst rutschen, bis es am Schaft ansteht.', zeig(V('durchsteck'), 'spaltL', 'spaltR')],
    ['So weit soll es nie kommen. Die Vorspannkraft presst die Teile zusammen. In der Trennfuge entsteht Reibung und hält.', trennfuge(() => B.flachstaebe({ FQ: 'F_Q', FN: 'F_V', n: 1 }))],
    ['Richtig: <b>Der Schaft hat Spiel; die Querkraft geht über Reibung durch die Vorspannkraft.</b> Als Formel: F_R = μ · F_V.', V('durchsteck', 'Vorspannkraft', { FV: 'F_V' })],
    ['«Der Schaft biegt sich; die Querkraft geht über den Kopf ins Bauteil» ist falsch. Biegung ist auch verboten. Ohne Spiel sitzt nur die Passschraube.', zeig(V('pass'), 'schaft')],
  ],
  [
    ['Zieht die Schraube stark, gibt der schwächere Teil nach. Das ist hier das weiche Aluminium. Die Gänge reissen entlang der roten Linie aus.', einsatz(false)],
    ['Ein Einsatz aus Stahldraht liegt zwischen beiden. Aussen greift er auf einem grösseren ⌀ ins Alu. Richtig: <b>Einen Gewindeeinsatz aus profiliertem Draht einsetzen.</b>', einsatz(true)],
    ['«Eine Schraube mit höherer Festigkeitsklasse nehmen» hilft nicht. Die Schraube war schon stärker. Das Alu bleibt gleich weich.', balken('Was hält wie viel? (schematisch)', [['Schraube', 5, 'stark'], ['Gewinde im Alu', 1.4, 'schwach', '#f0d3d3']])],
  ],
  [
    ['Zieh in Gedanken an der Schraube. Sie wird länger. Die Mutter wird dabei zusammengedrückt.', V('durchsteck', 'Schraube wird gedehnt', { FV: 'F_V' })],
    ['Die Gänge der Schraube rücken auseinander, die der Mutter zusammen. Nur an der Auflage liegen sie noch voll an.', gangSpiel()],
    ['Richtig: <b>Die Schraube wird gedehnt, die Mutter gestaucht: Die Steigungen passen nicht mehr.</b> Darum trägt Gang 1 am meisten.', () => BM.kraftverteilung()],
    ['«Der erste Gang ist am kürzesten geschnitten und darum am schwächsten» ist falsch. Alle Gänge sind gleich geschnitten. Er ist nicht schwächer, er bekommt mehr Last.', gelbFeld(() => BM.kraftverteilung(), [328, 226, 560, 250])],
  ],
];
const SV22: P[][] = [
  [
    ['Der Hinweis steht in der Klammer: Ein Schallimpuls läuft durch die Schraube. Wird sie gedehnt, braucht er länger.', V('durchsteck', 'Gedehnte Schraube', { FV: 'F_V' })],
    ['So misst man die Dehnung direkt. Die Reibung stört nicht. Richtig: <b>Ultraschallgesteuertes Anziehen</b>. Der Balken ist am kürzesten.', streuung(0)],
    ['«Streckgrenzgesteuertes Anziehen» streut auch wenig. Der Wert hängt aber noch vom Werkstoff ab. Darum ist sein Balken etwas länger.', streuung(1)],
  ],
  [
    ['Lies «bis zur Streckgrenze» im Bild. Bis R_e ist die Linie gerade. Danach wird sie flacher.', zugkurve({ Re: 640, Rm: 800, tRe: 'R_e', tRm: 'R_m', zone: 'elastisch' })],
    ['Der Schrauber merkt den Knick: Das Drehmoment steigt nicht mehr so stark. Dort hört er auf. Richtig: <b>Streckgrenzgesteuertes Anziehen</b>.', zugkurve({ Re: 640, Rm: 800, ist: { v: 640, t: 'hier stoppen' } })],
    ['«Drehwinkelgesteuertes Anziehen» stoppt nach einem berechneten Winkel, nicht am Knick. Beide streuen ähnlich wenig.', streuung(1)],
  ],
  [
    ['Zwei Schritte stehen in der Frage. Zuerst ein kleines Drehmoment. Damit liegen alle Teile satt an.', V('durchsteck', 'Teile liegen an', { FV: 'F_V' })],
    ['Danach zählt nur noch der Winkel. Winkel und Steigung geben den Weg der Mutter, also die Dehnung. Richtig: <b>Drehwinkelgesteuertes Anziehen</b>.', () => B.ebene({ alpha: 'φ' })],
    ['Beim «Anziehen mit dem Drehmomentschlüssel» misst man nur M_A. Dort verfälscht die Reibung das Ergebnis. Beim Winkel stört sie kaum.', streuung(2)],
  ],
  [
    ['Tangential heisst: am Umfang. Die Schläge wirken in Drehrichtung, nicht auf den Kopf wie ein Hammer.', hebe(bildVon('sv22', {}), 'M_A')],
    ['Jeder Schlag dreht die Schraube ein Stück weiter. Schläge heissen auch Impulse. Richtig: <b>Anziehen mit dem Impulsschrauber</b>.', bildVon('sv22', {})],
    ['Das geht schnell, ist aber ungenau. «Ultraschallgesteuertes Anziehen» ist das Gegenteil: Es misst nur und streut am wenigsten.', streuung(4)],
  ],
  [
    ['Der Messschlüssel zeigt ein Drehmoment an. Man stellt M_A ein und dreht, bis es erreicht ist.', hebe(bildVon('sv22', {}), 'M_A')],
    ['Das Verfahren heisst wie sein Messwert. Richtig: <b>Anziehen mit dem Drehmomentschlüssel</b>.', bildVon('sv22', {})],
    ['Achtung: Ein grosser Teil von M_A geht in die Reibung. Ist sie anders als gedacht, stimmt F_V nicht. Darum streut es stark. «Drehwinkelgesteuertes Anziehen» streut weniger.', streuung(3)],
  ],
];

// ---------------------------------------------------------------- sv38, sv39, sv45
const TEILE: Record<BM.Teil, { n: string; t: string; feld: [number, number, number, number] }> = {
  kopf: { n: 'Kopfform: Zylinderkopf', t: 'Die Kopfform ist die äussere Gestalt am linken Ende. Hier ist sie ein Zylinder.', feld: [90, 75, 160, 165] },
  antrieb: { n: 'Antrieb innen: Innensechskant', t: 'Der Antrieb ist dort, wo das Werkzeug greift. Hier ist er innen im Kopf, darum gestrichelt.', feld: [89, 104, 119, 136] },
  schaft: { n: 'Schaft', t: 'Der Schaft ist das glatte Stück zwischen Kopf und Gewinde.', feld: [160, 90, 360, 150] },
  ende: { n: 'Schraubenende: Kegelkuppe', t: 'Das Schraubenende ist ganz rechts. Der kleine Kegel hilft beim Einsetzen.', feld: [530, 90, 550, 150] },
};
/** Reihenfolge der Fragen in sv38. */
const TEIL: BM.Teil[] = ['kopf', 'antrieb', 'schaft', 'ende'];
const SV39: P[][] = [
  [
    ['Gesucht ist die übliche Schraube mit Mutter. Man zieht sie aussen mit dem Schlüssel an. Also ein Sechskantkopf. Es bleiben die oberen zwei.', gelbZwei()],
    ['Bei der Flanschverbindung ist die Klemmlänge gross. Dort genügt ein kurzes Gewinde für die Mutter. Richtig: <b>Sechskantschraube mit Schaft</b>.', vierSchrauben(0)],
    ['Bei «Sechskantschraube mit Gewinde bis zum Kopf» fehlt der glatte Schaft. Sie ist für kurze Klemmlängen.', vierSchrauben(1)],
  ],
  [
    ['Lies «bis unter den Kopf». Schau nur, wo das Gewinde beginnt. Bei drei Schrauben liegt ein glatter Schaft dazwischen.', vierSchrauben()],
    ['Bei kurzer Klemmlänge würde die Mutter auf dem Schaft anstehen. Darum läuft das Gewinde durch. Richtig: <b>Sechskantschraube mit Gewinde bis zum Kopf</b>.', vierSchrauben(1)],
    ['«Sechskantschraube mit Schaft» hat den gleichen Kopf. Ihr Gewinde hört aber vorher auf.', vierSchrauben(0)],
  ],
  [
    ['Enge Stelle heisst: Aussen hat kein Schlüssel Platz. Der Antrieb muss innen sein. Es bleiben die unteren zwei.', gelbUnten()],
    ['Der Kopf verschwindet in einer runden Senkung. Dafür muss er ein Zylinder sein. Richtig: <b>Zylinderschraube mit Innensechskant</b>.', vierSchrauben(2)],
    ['«Senkschraube mit Innensechskant» hat einen Kegel als Kopf. In der Werkstatt heisst «Inbusschraube» aber die mit dem Zylinderkopf.', vierSchrauben(3)],
  ],
  [
    ['Zwei Hinweise: Das Bauteil ist dünn, und der Kopf soll sich selbst zentrieren. Suche einen flachen Kopf mit Kegel.', vierSchrauben()],
    ['Der Kegel rutscht von selbst in die Mitte der Senkung und schliesst bündig ab. Richtig: <b>Senkschraube mit Innensechskant</b>.', vierSchrauben(3)],
    ['«Zylinderschraube mit Innensechskant» lässt sich auch versenken. Ihr Kopf ist aber so hoch wie d. Ein dünnes Teil hat dafür keinen Platz.', vierSchrauben(2)],
  ],
];
function gelbZwei(): Bild { return rahmen(vierSchrauben(), 14, 8, 626, 212); }
function gelbUnten(): Bild { return rahmen(vierSchrauben(), 14, 216, 626, 424); }
const ISO = ['4014', '4017', '4762', '10642'], SV39N = ['Sechskantschraube mit Schaft', 'Sechskantschraube mit Gewinde bis zum Kopf', 'Zylinderschraube mit Innensechskant', 'Senkschraube mit Innensechskant'];
const aussage = (t: string): P => {
  if (t.startsWith('Schraubverb')) return ['Lösbar heisst: Man kann trennen, ohne etwas zu zerstören. Du drehst die Mutter ab, und beide Teile bleiben ganz. Also <b>richtig</b>. «Falsch» gälte für Schweissen oder Nieten.', zeig(V('durchsteck'), 'mutter')];
  if (t.startsWith('Schrauben dürfen')) return ['Abscherung heisst: Die Teile schneiden quer durch den Schaft. Eine normale Schraube soll nur gezogen werden. Also <b>falsch</b>. Nur die Passschraube darf das. Sie füllt das Loch aus.', zeig(V('pass'), 'schaft')];
  if (t.startsWith('Mit einer')) return ['Wickle das Gewinde ab, und du siehst eine Rampe. Eine Umdrehung schiebt die Mutter um P weiter. Aus Drehen wird Schieben, also <b>richtig</b>. Beispiel: die Spindel im Schraubstock.', () => G.schraubenlinie({ P: 'P' })];
  if (t.startsWith('Schrauben unter')) return ['Vergleiche die vier. Alle haben das gleiche metrische Gewinde. Verschieden ist der Kopf. Danach bekommen sie auch ihren Namen. Also <b>falsch</b>.', vierSchrauben()];
  if (t.startsWith('Bei der Durch')) return ['Beide Teile haben nur ein glattes Loch. Ohne Mutter fiele die Schraube wieder heraus. Also <b>richtig</b>.', zeig(V('durchsteck'), 'mutter')];
  return ['Hier sitzt das Gewinde im unteren Teil. Es ersetzt die Mutter. Also <b>falsch</b>. Das Wort «immer» macht dich zu Recht misstrauisch.', zeig(V('kopf'), 'gewUnten')];
};

export const BEGRIFFE: SchrittMap = {
  sv1: (p: { i: number }) => E([[gegGes('die Einbausituation im Text', 'passende Schraubenverbindung'), bildVon('sv1', p)], ...SV1[p.i]]),
  sv2: (p: { i: number }) => {
    const b = bildVon('sv2', p);
    return E([
      [gegGes('das Schnittbild', 'Art der Schraube'), b],
      ['Prüfe immer gleich, von oben nach unten: Kopf oder Mutter oben? Mutter oder Gewinde unten? Spalt neben dem Schaft? Schaft dünn oder dick?', ring(b, [300, 95, 74, 34], [300, 150, 52, 30], [300, 240, 74, 32])],
      ...SV2[p.i],
      [`Damit ist es klar: <b>${ARTNAME[p.i]}</b>. ${['Die Mutter presst beide Teile zusammen.', 'Das Innengewinde ersetzt die Mutter.', 'Zum Lösen dreht man nur die Mutter ab.', 'Der dünne Schaft wirkt wie eine Feder.', 'Sie darf auch Querkräfte aufnehmen.'][p.i]}`, V(ARTKEY[p.i])],
      SV2F[p.i],
    ]);
  },
  sv3: (p: { r: B.MutterArt[]; z: number }) => {
    const a = p.r[p.z], AB = 'ABCD', j = (p.z + 1) % 4, b = bildVon('sv3', p), [such, grund] = SUCHE[a] ?? SUCHE[MU[0]]!;
    return E([
      [gegGes('Zweck im Text und vier Muttern im Bild', 'Buchstabe der passenden Mutter'), b],
      [such, () => B.verbindung({ art: 'durchsteck', titel: 'Hier sitzt die Mutter' })],
      [`Das passt zu Bild ${AB[p.z]}: ${KENN[a]}. Richtig: <b>${AB[p.z]}</b>, die ${B.MUTTER_NAME[a]}. ${grund}`, mutterFeld(b, p.z)],
      [`Bild ${AB[j]} passt nicht. Dort siehst du: ${KENN[p.r[j]]}. Das ist die ${B.MUTTER_NAME[p.r[j]]}. Sie hat eine andere Aufgabe.`, mutterFeld(b, j)],
    ]);
  },
  sv4: (p: { i: number }) => E([[gegGes(['Guss mit Flachsenkung', 'normale Schraube und Querkraft', 'Innengewinde in Aluminium', 'Mutter mit mehreren Gängen'][p.i], 'die richtige Begründung'), bildVon('sv4', p)], ...SV4[p.i]]),
  sv6: (p: { kl: Klasse }) => {
    const [a, b] = ziffern(p.kl), Rm = rm(p.kl), Re = re(p.kl), bild = bildVon('sv6', p);
    return E([
      [gegGes(`R_m = ${Rm} N/mm² und R_e = ${Re} N/mm²`, 'Festigkeitsklasse'), bild],
      [`Rechne die Kennzahlen rückwärts. Die erste Zahl kommt allein aus R_m: ${eq(`${Rm} : 100 = ${a}`)}`, hebe(bild, `R_m = ${Rm} N/mm²`)],
      [`Die zweite Zahl sagt, wie nahe R_e an R_m liegt: ${eq(`${Re} : ${Rm} = 0,${b}`)}. Davon nimmst du die ${b}.`, balken('Streckgrenze im Vergleich zur Zugfestigkeit', [['R_m', Rm, `${Rm} N/mm²`], ['R_e', Re, `${Re} N/mm²`, '#ffd84d']])],
      [`Zusammen mit dem Punkt: <b>${p.kl}</b>. So steht es auf dem Schraubenkopf.`, () => B.kopfKlasse(p.kl)],
      [`Kontrolle vorwärts: ${eq(`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`)}. Bei der Klasse ${a}.${b === 9 ? 8 : 9} wäre R_e = ${a * (b === 9 ? 8 : 9) * 10} N/mm². R_m wäre gleich. Darum musst du immer beide Zahlen prüfen.`, mitZeilen(() => B.kopfKlasse(p.kl), [`${a} · 100 = ${Rm}`, `${a} · ${b} · 10 = ${Re}`])],
    ]);
  },
  sv22: (p: { i: number }) => E([[gegGes('Beschreibung vom Anziehen', 'Name des Verfahrens'), bildVon('sv22', p)], ...SV22[p.i]]),

  sv37: (p: { FV: number }) => {
    const b: Bild = () => BM.kraftverteilung({ werte: true }), F1 = 0.32 * p.FV, F2 = 0.25 * p.FV, q1: [number, number, number, number] = [328, 226, 560, 250], q2: [number, number, number, number] = [328, 201, 560, 226];
    return E([
      [gegGes(`${f(`F_V = ${g(p.FV)} kN`)}, Gang 1 trägt 32 %, Gang 2 trägt 25 %`, 'F_1, F_1 + F_2, Rest in % und das Teil unter der Mutter'), bildVon('sv37', p)],
      ['Gang 1 liegt direkt an der Auflage. Er bekommt am meisten. Nach oben wird jeder Balken kürzer.', gelbFeld(b, q1)],
      [`a) 32 % sind 0,32. ${eq(`${f('F_1')} = 0,32 · ${g(p.FV)} kN = ${f(`${g(F1)} kN`)}`)}`, mitZeilen(gelbFeld(b, q1), [`F_1 = 0,32 · ${g(p.FV)} = ${g(F1)} kN`], R1)],
      [`b) Zähle zuerst die Anteile zusammen: 32 % + 25 % = 57 %. ${eq(`${f('F_1 + F_2')} = 0,57 · ${g(p.FV)} kN = ${f(`${g(0.57 * p.FV)} kN`)}`)}`, mitZeilen(gelbFeld(b, q1, q2), [`F_1 + F_2 = 0,57 · ${g(p.FV)} = ${g(0.57 * p.FV)} kN`], R1)],
      [`c) Alles zusammen ist 100 %. Für die übrigen Gänge bleibt ${eq('100 % − 57 % = 43 %')}. Das ist weniger, als die zwei ersten tragen.`, mitZeilen(gelbFeld(b, [328, 100, 560, 201]), ['100 % − 57 % = 43 %'], R1)],
      ['d) Unter der Mutter drückt die ganze Kraft auf einen schmalen Ring. <b>Eine Unterlegscheibe</b> ist breiter und verteilt sie. «Eine höhere Mutter» hilft wenig, denn die obersten Gänge tragen fast nichts.', gelbFeld(b, [70, 246, 270, 258])],
      [`Kontrolle: Gang 1 mit ${g(F1)} kN, Gang 2 mit ${g(F2)} kN und der Rest mit ${g(0.43 * p.FV)} kN geben zusammen ${g(p.FV)} kN.`, balken('Anteile der Vorspannkraft', [['Gang 1', F1, `${g(F1)} kN`, '#ffd84d'], ['Gang 2', F2, `${g(F2)} kN`], ['übrige Gänge', 0.43 * p.FV, `${g(0.43 * p.FV)} kN`]])],
    ]);
  },

  sv38: (p: { r: BM.Teil[]; q: number }) => {
    const b = bildVon('sv38', p), AB = 'ABCD', ask = TEIL[p.q], i = p.r.indexOf(ask), j = (i + 1) % 4;
    return E([
      [gegGes('Bild mit den Stellen A bis D', 'Buchstabe zum Begriff und der Vorteil von Innensechsrund'), b],
      ['Lies die Schraube von links nach rechts: Kopf, Schaft, Gewinde, Ende. Der Antrieb steckt im Kopf.', gelbFeld(b, [360, 90, 530, 150])],
      [`a) ${TEILE[ask].t} Dorthin zeigt <b>${AB[i]}</b>.`, gelbFeld(b, TEILE[ask].feld)],
      [`${AB[j]} zeigt etwas anderes: ${TEILE[p.r[j]].n}.`, gelbFeld(b, TEILE[p.r[j]].feld)],
      ['b) Innensechsrund hat runde Ausbuchtungen. Das Werkzeug sitzt satt und rutscht nicht heraus. Darum: <b>Kopf wird nicht beschädigt, gut für Roboter</b>.', antrieb(1)],
      ['«Torx braucht mehr Axialkraft beim Drehen» ist gerade verkehrt. Drücken musst du beim Kreuzschlitz, weil seine Flanken schräg sind.', antrieb(2)],
    ]);
  },

  sv39: (p: { i: number; d: number; l: number; k: Klasse }) => {
    const w = p.i < 2 ? 1 - p.i : 5 - p.i, bez = `ISO ${ISO[p.i]}-M${p.d}×${p.l}-${p.k}`;
    return E([
      [gegGes(`die Anforderung, M${p.d}, ${l(`Länge ${p.l} mm`)}, Klasse ${p.k}`, 'Schraubenart und Normbezeichnung'), vierSchrauben()],
      ...SV39[p.i].map(([t, b], n): P => [n === 0 ? `a) ${t}` : t, b]),
      [`b) Baue den Namen in fester Reihenfolge auf: Norm, Gewinde × Länge, Festigkeitsklasse. Richtig: <b>${bez}</b>.`, teile([[`ISO ${ISO[p.i]}`, 'Schraubenart'], [`M${p.d}×${p.l}`, 'Gewinde × Länge'], [p.k, 'Klasse']], 0)],
      [`Nur die Normnummer unterscheidet die Antworten. ISO ${ISO[w]} gehört zur ${SV39N[w]}. Lerne die vier Nummern mit dem Kopfbild zusammen.`, tab('Vier Normen', [['Norm', 'Schraube'], ...ISO.map((n, i) => [`ISO ${n}`, ['Sechskant, mit Schaft', 'Sechskant, Gewinde bis Kopf', 'Zylinderkopf, Innensechskant', 'Senkkopf, Innensechskant'][i]])], [170, 400], p.i + 1)],
    ]);
  },

  sv40: (p: { d: number; l: number }) => {
    const t = ISO4762[p.d], n = [4, 5, 6, 8, 10, 12, 16, 20].filter((q) => ISO4762[q]), i = n.indexOf(p.d), a = Math.max(0, Math.min(i - 1, n.length - 3)), L = n.slice(a, a + 3);
    const T = (sp: number): Bild => tab('Zylinderschrauben ISO 4762', [['Gewinde', 'b', 'k', 's', 'd_k'], ...L.map((q) => { const y = ISO4762[q]; return [`M${q}`, g(y.b), g(y.k), g(y.s), g(y.dk)]; })], [150, 110, 110, 110, 110], sp ? [L.indexOf(p.d) + 1, sp] : L.indexOf(p.d) + 1);
    const Z = (w: Parameters<typeof BM.zylinderschraube>[0]): Bild => () => BM.zylinderschraube(w);
    return E([
      [gegGes(`ISO 4762-M${p.d}×${p.l}-8.8`, 'b, k, s und d_k'), bildVon('sv40', p)],
      [`Lies den Namen: M${p.d} ist das Gewinde, ${p.l} ist die Länge ohne Kopf. In der Tabelle brauchst du nur die Zeile M${p.d}.`, T(0)],
      [`a) Die Gewindelänge steht unter b: ${l(`b = ${t.b} mm`)}. Sie gilt, weil die Schraube länger als ${t.lb} mm ist. Kürzere haben Gewinde fast bis zum Kopf.`, hebe(Z({ werte: { b: `b = ${t.b}` } }), `b = ${t.b}`)],
      [`b) Kopfhöhe ${l(`k = ${t.k} mm`)}. Das ist gleich viel wie das Gewinde M${p.d}. So prüfst du dich ohne Tabelle.`, hebe(Z({ werte: { k: `k = ${t.k}` } }), `k = ${t.k}`)],
      [`c) Schlüsselweite ${l(`s = ${t.s} mm`)}. So gross ist der Stiftschlüssel. Er passt in den Kopf, also muss s kleiner sein als d_k.`, hebe(Z({ werte: { s: `s = ${t.s}` } }), `s = ${t.s}`)],
      [`d) Kopfdurchmesser ${l(`d_k = ${g(t.dk)} mm`)}. So gross muss mindestens die Senkung sein.`, hebe(Z({ werte: { dk: g(t.dk) } }), g(t.dk))],
      [`Kontrolle: Der glatte Schaft ist ${eq(`${p.l} mm − ${t.b} mm = ${p.l - t.b} mm`)} lang. Es bleibt also ein Schaft übrig, b passt. Und d_k = ${g(t.dk)} ist grösser als ${p.d}, der Kopf liegt auf.`, Z({ werte: { d: `M${p.d}`, L: String(p.l), b: String(t.b), k: String(t.k), s: String(t.s), dk: g(t.dk) } })],
    ]);
  },

  sv41: (p: { i: number }) => {
    const x = MW_KLASSEN[p.i], [a, b] = ziffern(x.k), Rm = rm(x.k), Re = re(x.k), n = x.k === '6.8' ? 'R_e' : 'R_p0,2', bild = bildVon('sv41', p), w = p.i === 0 ? 1 : p.i - 1;
    return E([
      [gegGes(`Schrauben der Klasse ${x.k}`, `R_m, ${n}, Klasse der Mutter, Beanspruchung und der Grund`), bild],
      [`Der Punkt trennt zwei Zahlen. ${a} führt zum Bruch. ${b} sagt, wie nahe das bleibende Dehnen am Bruch liegt.`, teile([[String(a), 'Zugfestigkeit'], ['.', 'trennt'], [String(b), 'bleibend dehnen']], 0, 2)],
      [`a) Erste Zahl mal 100: ${eq(`R_m = ${a} · 100 = ${Rm} N/mm²`)}`, zugkurve({ Re, Rm, tRm: `R_m = ${Rm}` })],
      [`b) Beide Zahlen mal 10: ${eq(`${n} = ${a} · ${b} · 10 = ${Re} N/mm²`)}. ${p.i ? 'Ab 8.8 sieht man keinen klaren Knick. Darum misst man bei 0,2 % bleibender Dehnung.' : 'Bei 6.8 heisst der Wert Streckgrenze.'}`, zugkurve({ Re, Rm, tRe: `${n} = ${Re}`, tRm: `R_m = ${Rm}` })],
      [`c) Die Mutter bekommt die erste Zahl der Schraube: Klasse <b>${mutterKlasse(x.k)}</b>. Damit ist sie gleich zugfest.`, tausche(bild, ['?', String(a)])],
      [`d) Höhere Klasse, höhere Last. ${x.k} gehört zu <b>${x.last}</b>. «${MW_KLASSEN[w].last}» gehört zu ${MW_KLASSEN[w].k}.`, tab('Beanspruchung nach Klasse', [['Klasse', 'Beanspruchung', 'Fügeteile'], ...MW_KLASSEN.map((q) => [q.k, q.last, q.teile])], [110, 180, 290], p.i + 1)],
      ['e) Schraube und Mutter tragen dieselbe Kraft. Ist die Mutter weicher, geben ihre Gänge zuerst nach: <b>Sonst reisst das Muttergewinde aus</b>. «Sonst bricht der Schraubenkopf ab» stimmt nicht, denn die Kraft im Kopf bleibt gleich.', zeig(V('durchsteck', 'Mutter', { FV: 'F_V' }), 'mutter')],
      [`Kontrolle: ${eq(`${Re} : ${Rm} = 0,${b}`)}. Das ist die zweite Zahl der Klasse ${x.k}.`, balken('R_m und ' + n, [['R_m', Rm, `${Rm} N/mm²`], [n, Re, `${Re} N/mm²`, '#ffd84d']])],
    ]);
  },

  sv42: (p: { m: number }) => {
    const d = ringFuer(p.m)!, i = RING580.findIndex((q) => q[0] === d), F = p.m * 9.81, kg = fmt(p.m * 1000), t = RING580[i][1], bild = bildVon('sv42', p), last = (s: string): Bild => () => BM.ringschraube({ last: s, masse: `m = ${g(p.m)} t` });
    return E([
      [gegGes(`Masse m = ${g(p.m)} t, senkrecht angehoben, g = 9,81 m/s²`, 'Gewichtskraft F_G und Ringschraube'), bild],
      ['Eine einzige Schraube trägt alles. Der Haken zieht so stark nach oben, wie die Maschine schwer ist: F = F_G. Der Zug geht genau durch die Achse. Nur dann gilt die Spalte «senkrecht».', bild],
      [`Rechne die Masse in Kilogramm um: ${eq(`${g(p.m)} · 1000 kg = ${kg} kg`)}. Eine Tonne sind 1000 kg.`, tab('Tonnen und Kilogramm', [['Tonnen', 'Kilogramm'], ['1', '1000'], [g(p.m), kg]], [200, 200], 2)],
      [`a) Masse mal Fallbeschleunigung: ${eq(`${f('F_G')} = ${kg} kg · 9,81 m/s² = ${fmt(p.m * 9810)} N = ${f(`${z(F)} kN`)}`)}`, mitZeilen(last(`F = F_G = ${z(F)} kN`), [`F_G = ${kg} · 9,81 = ${fmt(p.m * 9810)} N`], R1)],
      [`b) Die Tabelle nennt Tonnen. Vergleiche also mit m, nicht mit F_G. ${i > 0 ? `M${RING580[i - 1][0]} trägt nur ${g(RING580[i - 1][1])} t, das ist zu wenig.` : ''} Richtig: <b>M${d}</b> mit ${g(t)} t.`, leiter('Tragfähigkeit der Ringschrauben', 'Gewinde und Tragfähigkeit senkrecht', RING580.map(([q, v]) => [`M${q}`, v, `${g(v)} t`]), { v: p.m, t: `${g(p.m)} t` }, i)],
      [`Kontrolle: M${d} darf ${eq(`${fmt(t * 1000)} kg · 9,81 m/s² = ${fmt(t * 9810)} N`)} tragen. Das ist mehr als F_G. ${i + 1 < RING580.length ? `M${RING580[i + 1][0]} hielte auch, ist aber unnötig gross.` : ''}`, balken('Erlaubte und vorhandene Last', [[`M${d}`, t * 9.81, `${z(t * 9.81)} kN`, '#cfe8d8'], ['F_G', F, `${z(F)} kN`, '#f3b5cc']])],
      ['Warnung: Bei schrägem Seil gilt das nicht mehr. Dann biegt der Ring, und er trägt viel weniger. Dafür gibt es eine eigene Spalte.', () => BM.ringschraube({ schraeg: true })],
    ]);
  },

  sv43: (p: { d: number; l: number; k: Klasse; r: number }) => {
    const [fe, mi, gr] = DH273[p.d], w = DH273[p.d][p.r], hv = scheibeHV(p.k), m = mutterKlasse(p.k), R = ['fein', 'mittel', 'grob'], bez = `ISO 4032-M${p.d}-${m}`;
    const v = V('durchsteck', 'Sechskantschraube mit Scheibe und Mutter', { scheibe: true });
    return E([
      [gegGes(`Sechskantschraube ISO 4014-M${p.d}×${p.l}-${p.k}, Durchgangsloch «${R[p.r]}»`, 'Loch-⌀, Klasse der Mutter, Scheibe und Bezeichnung der Mutter'), bildVon('sv43', p)],
      [`Alles hängt am Namen der Schraube. M${p.d} bestimmt Loch und Mutter. ${p.k} bestimmt die Festigkeit von Mutter und Scheibe.`, teile([['ISO 4014', 'Schraubenart'], [`M${p.d}`, 'Gewinde'], [`×${p.l}`, 'Länge'], [p.k, 'Festigkeit']], 1, 3)],
      ['Das Loch muss grösser sein als die Schraube. Der gelbe Spalt gibt Luft, damit beide Löcher zusammenpassen.', zeig(v, 'spaltL', 'spaltR')],
      [`a) Zeile M${p.d}, Spalte «${R[p.r]}»: ${l(`⌀${g(w)} mm`)}.`, tab('Durchgangslöcher', [['Gewinde', ...R], [`M${p.d}`, g(fe), g(mi), g(gr)]], [160, 130, 130, 130], [1, p.r + 1])],
      [`b) Die Mutter nimmt die erste Zahl von ${p.k}. Also Klasse <b>${m}</b>. So reisst ihr Gewinde nicht vor der Schraube.`, gelbFeld(v, [260, 233, 340, 263])],
      [`c) Je stärker die Schraube, desto härter muss die Scheibe sein. Sonst drückt sich die Mutter ein. Für ${p.k}: <b>${hv} HV</b>. ${hv === 200 ? '300 HV brauchst du erst bei 10.9.' : '200 HV genügt nur bis 8.8.'}`, tab('Härte der Scheibe', [['Schraube', 'Scheibe'], ['bis 8.8', '200 HV'], ['bis 10.9', '300 HV']], [220, 220], hv === 200 ? 1 : 2)],
      [`d) Name der Mutter: Norm, Gewinde, Klasse. Richtig: <b>${bez}</b>. Eine Länge gehört nicht hinein, die hat nur die Schraube.`, teile([['ISO 4032', 'Sechskantmutter'], [`M${p.d}`, 'Gewinde'], [String(m), 'Klasse']])],
      [`Kontrolle: Das Loch ist ${eq(`${g(w)} mm − ${p.d} mm = ${g(w - p.d)} mm`)} grösser als die Schraube. Sie geht also hinein, und der Kopf liegt trotzdem auf.`, mitZeilen(zeig(v, 'spaltL', 'spaltR'), [`${g(w)} − ${p.d} = ${g(w - p.d)} mm Spiel`])],
    ]);
  },

  sv44: () => E([
    [gegGes('Gehäuse aus Aluminiumguss, grosse Belastung, oft gelöst', 'Schutz gegen Ausreissen und die passende Schraube'), bildVon('sv44', {})],
    ['Die Schraube ist aus Stahl, das Gehäuse aus weichem Alu. Das schwächste Glied sind die Gänge im Alu. Dort musst du ansetzen.', einsatz(false)],
    ['a) Richtig: <b>Gewindeeinsatz aus Draht (Drahtgewinde)</b>. Der Stahldraht greift weiter aussen ins Alu. Dort trägt mehr Fläche. Innen reibt Stahl auf Stahl.', einsatz(true)],
    ['«Schraube mit höherer Festigkeitsklasse» hilft nicht. Die Schraube reisst ja nicht. Das Alu bleibt gleich weich.', balken('Was hält wie viel? (schematisch)', [['Schraube', 5, 'stark'], ['Gewinde im Alu', 1.4, 'schwach', '#f0d3d3']])],
    ['b) Jedes Lösen reibt am Innengewinde. Also soll dort nichts mehr drehen. Richtig: <b>Stiftschraube mit Mutter</b>. Der Stift bleibt stecken, man löst nur die Mutter.', zeig(V('stift'), 'stiftMutter')],
    ['Die «Kopfschraube (Einziehschraube)» dreht man bei jeder Wartung aus dem Alu. Genau das nutzt die Gänge ab.', zeig(V('kopf'), 'gewUnten')],
  ]),

  sv45: (p: { s: { t: string; w: boolean }[] }) => E([
    [gegGes('vier Aussagen', 'richtig oder falsch'), bildVon('sv45', p)],
    ...p.s.map((x, i): P => { const [t, b] = aussage(x.t); return [`${'abcd'[i]}) «${x.t}» ${t}`, b]; }),
  ]),

  sv46: (p: { r: ('geschnitten' | 'gerollt')[] }) => {
    const b = bildVon('sv46', p), i = p.r.indexOf('gerollt'), j = 1 - i, F = (k: number): Bild => rahmen(b, 22 + k * 310, 14, 308 + k * 310, 212);
    return E([
      [gegGes('Faserverlauf der Schrauben A und B', 'die gerollte Schraube und ihr Vorteil'), b],
      ['Die grauen Linien sind Fasern im Stahl, wie bei Holz. Frage dich: Laufen sie durch, oder sind sie abgeschnitten?', ring(b, [165, 105, 60, 40], [475, 105, 60, 40])],
      [`a) Bei ${'AB'[j]} enden die Fasern an der Flanke. Ein Werkzeug hat Späne weggenommen. Diese Schraube ist geschnitten.`, F(j)],
      [`Bei ${'AB'[i]} folgen die Fasern der Zahnform. Der Stahl wurde nur verdrängt. Gerollt ist also <b>${'AB'[i]}</b>.`, F(i)],
      ['b) Durchgehende Fasern und ein glatter, verfestigter Grund bremsen Risse. Bei wechselnder Last hält die Schraube länger. Richtig: <b>höhere Dauerfestigkeit</b>.', () => G.faser(['gerollt'], { namen: true })],
      ['«grösserer Kerndurchmesser» ist falsch. Die Masse vom Gewinde stehen in der Norm. Sie sind gleich, egal ob gerollt oder geschnitten.', () => G.faser(['geschnitten', 'gerollt'], { namen: true })],
    ]);
  },
};
