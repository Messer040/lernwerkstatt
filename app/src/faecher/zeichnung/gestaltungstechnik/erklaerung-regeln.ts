// Bild-Erklärung Karte «Grundregeln»: gt39–gt41. Reihenfolge der Texte wie AUSSAGE und ART_REGEL in aufgaben.ts.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, type Bild } from '../../../core/schritte';
import type { MotivName } from './bilder';
import { FARBE, M, R, WERKZEUG, achse, bild, dopp, linie, ring, solo, strich, weg, wort } from './erklaerung-bilder';
import { PAAR, regel, type PaarName } from './erklaerung-paare';
import { vor } from './erklaerung-vorgang';

const R3 = ['einfach', 'eindeutig', 'sicher'];
/** [Regel, Bild (Paar oder Motiv), ohne, mit, Gegenprobe] */
const AUS: [number, { p: PaarName } | { m: MotivName }, string, string, string][] = [
  [0, { p: 'normteil' }, 'Ein eigenes Teil musst du zeichnen, bestellen und herstellen lassen. Ersatz gibt es nicht im Laden.', 'Ein Normteil steht im Katalog. Es ist billig, sofort da und überall gleich.', 'Eindeutig geht es um klare Funktion und Lage. Ein Sonderteil kann das auch. Es macht nur mehr Arbeit.'],
  [0, { p: 'einzelteile' }, 'Drei Teile heisst: dreimal zuschneiden, ausrichten und zweimal schweissen.', 'Ein gebogenes Blech erledigt das Gleiche. Zuschneiden, biegen, fertig.', 'Sicher wäre auch das geschweisste Teil. Gespart wird hier Arbeit.'],
  [0, { m: 'gleicheFreistiche' }, 'Drei Radien brauchen drei Werkzeuge. Dazwischen wird jedes Mal gewechselt.', 'Mit gleichen Radien reicht ein Werkzeug. Auch die Kontrolle geht schneller.', 'Eindeutig wären auch verschiedene Radien. Jeder ist ja bemasst. Es ist nur mehr Aufwand.'],
  [1, { m: 'passstifte' }, 'Drei Stifte wollen die gleiche Lage bestimmen. Passt einer nicht genau, streiten sie sich. Die Platte verspannt.', 'Zwei Stifte lassen genau eine Lage zu. Kein Stift ist zu viel, keiner fehlt.', 'Einfacher wird es nebenbei auch. Der Kern ist aber die klare, einzige Lage.'],
  [1, { m: 'verwechslung' }, 'Dieser Deckel passt auch verdreht. Wer ihn montiert, muss raten oder nachschauen.', 'Dieser Deckel passt nur in einer Lage. Es gibt keine Frage mehr, wie er gehört.', 'Sicher meint Schutz und genügend Festigkeit. Hier geht es darum, dass man nichts verwechseln kann.'],
  [1, { m: 'rippe' }, 'Die Kraft muss einen weiten Umweg über Biegung machen. Das Bauteil verformt sich stark.', 'Über die Rippe geht die Kraft direkt in die Wand. Man sieht sofort, welches Teil was trägt.', 'Sicher ist die Folge davon. Die Regel selbst verlangt einen klaren Kraftfluss.'],
  [2, { p: 'schutz' }, 'Offene, drehende Teile ziehen Finger, Haare oder Ärmel hinein.', 'Mit dem Gitter kommt niemand mehr an die Gefahrenstelle.', 'Einfacher wird die Maschine damit nicht. Es kommt sogar ein Teil dazu. Der Schutz ist es wert.'],
  [2, { p: 'losdrehen' }, 'Durch Rütteln kann sich eine Mutter losdrehen. Das Teil fällt ab.', 'Die Sicherung sperrt gegen Losdrehen. Die Verbindung hält auch bei Erschütterung.', 'Eindeutig ist die Verbindung auch ohne Sicherung. Sie hält nur nicht zuverlässig.'],
  [2, { p: 'kante' }, 'Eine scharfe Kante oder ein Grat schneidet wie ein Messer. Das passiert beim Anfassen.', 'Gebrochene Kanten schneiden niemanden. Eine kleine Fase genügt.', 'Einfacher ist es nicht. Entgraten ist ein Arbeitsgang mehr. Er schützt die Hände.'],
];
const FRAGE3 = 'Stell drei Fragen. Spart die Massnahme Arbeit oder Teile? Macht sie klar, wie etwas gehört oder wirkt? Oder schützt sie vor Bruch und Verletzung?';
/** [Motiv, ohne, mit, naheliegende falsche Art und warum nicht] */
const ART = ['gussgerecht', 'umformgerecht', 'spanungsgerecht', 'schweissgerecht', 'montagegerecht', 'prüfgerecht'], VERF = ['Giessen', 'Umformen', 'Spanen', 'Schweissen', 'Montieren', 'Prüfen'];
const REG: [number, MotivName | null, string, string, string][] = [
  [0, 'wanddicke', 'Dicke Stellen erstarren später als dünne. Das Metall schwindet dort ohne Nachschub. Es droht ein Lunker.', 'Gleiche Wände erstarren fast gleichzeitig. So entsteht kein Hohlraum.', 'Beim Umformen wird nichts flüssig. Dort gibt es keine Lunker.'],
  [0, 'formschraege', 'Eine senkrechte Wand reibt beim Ausformen am Sand. Die Form bricht aus.', 'Eine leicht schräge Wand löst sich sofort vom Sand.', 'Montagegerecht klingt ähnlich. Aber hier trennen sich Modell und Form, nicht zwei fertige Teile.'],
  [0, 'knoten', 'Im Kreuz liegt viel Metall beisammen. Es erstarrt zuletzt und bekommt einen Lunker.', 'Versetzt entstehen kleinere Knoten. Sie kühlen schneller ab.', 'Rippen gibt es auch beim Schweissen. Dort heisst die Regel aber: Nähte nicht kreuzen.'],
  [1, 'walzrichtung', 'Liegt die Biegelinie längs zur Walzrichtung, reisst das Blech aussen leichter auf.', 'Quer dazu müssen die Fasern sich nur strecken. Sie werden nicht auseinandergezogen.', 'Beim Giessen gibt es keine Walzrichtung. Sie entsteht erst beim Walzen von Blech.'],
  [1, 'biegeradius', 'Ein zu kleiner Radius streckt die Aussenseite zu stark. Sie reisst.', 'Ein grösserer Radius verteilt die Streckung auf einen langen Bogen.', 'Radien gibt es auch beim Giessen. Hier aber wird festes Blech gebogen.'],
  [1, 'bohrungBiege', 'In der Biegezone wird das Blech gestreckt. Eine Bohrung dort wird mitgezogen und unrund.', 'Ausserhalb bleibt das Blech, wie es ist. Die Bohrung bleibt rund.', 'Es kommt zwar eine Bohrung vor. Das Problem macht aber das Biegen, nicht das Bohren.'],
  [2, 'freistich', 'Die Schleifscheibe hat eine runde Kante. In der scharfen Ecke bleibt ein Rest stehen.', 'Im Freistich läuft die Scheibe frei aus. Der Sitz wird bis zum Ende sauber.', 'Dem Lager hilft das beim Montieren auch. Der Grund ist aber der Auslauf für die Scheibe.'],
  [2, 'bohreransatz', 'Auf einer Schräge fasst nur eine Seite vom Bohrer. Er wird weggedrückt und verläuft.', 'Auf einer ebenen Fläche fassen beide Schneiden gleichzeitig.', 'Prüfen kommt erst später. Das Problem entsteht schon beim Bohren.'],
  [2, 'innenecke', 'Ein runder Fräser kommt nie ganz in eine scharfe Ecke. Es bleibt Werkstoff stehen.', 'Ist der Eckradius gross genug, fährt der Fräser einfach durch.', 'Rundungen gibt es auch beim Giessen. Das Wort Fräser zeigt dir aber das Verfahren.'],
  [3, 'nahtUebergang', 'Am Sprung der Dicke ist die Spannung schon hoch. Die Naht kommt dort noch dazu.', 'Mit der Schräge liegt die Naht zwischen gleich dicken Blechen.', 'Dicke Stellen stören auch beim Giessen. Hier geht es aber um den Ort der Naht.'],
  [3, 'nahtKreuzung', 'Drei Nähte im gleichen Eck schrumpfen gegeneinander. Es gibt Spannungen und Risse.', 'Mit dem Freischnitt bleiben die Nähte getrennt.', 'Rippen gibt es auch am Gussteil. Dort versetzt man sie. Hier werden Nähte getrennt.'],
  [3, 'zugaenglich', 'Im engen Winkel bleibt die Elektrode stecken. Die Wurzel wird nicht verschweisst.', 'Im offenen Winkel erreicht sie die Ecke.', 'Platz braucht auch der Schraubenschlüssel beim Montieren. Hier ist das Werkzeug aber die Elektrode.'],
  [4, 'lagerMontage', 'Das Lager klemmt auf der ganzen Länge. Man muss es mühsam aufpressen.', 'Es gleitet lose bis zum Sitz und klemmt nur dort.', 'Die Welle wird zwar gedreht. Der Absatz ist aber für das Aufschieben da.'],
  [4, 'fase', 'Scharfe Kanten stossen aufeinander. Der Bolzen geht nicht hinein oder verkantet.', 'Die Schrägen führen den Bolzen in die Mitte.', 'Fasen macht man auf der Drehmaschine. Ihr Zweck liegt aber beim Zusammenbauen.'],
  [4, 'schluessel', 'Der Schlüssel stösst an die Wand. Die Schraube lässt sich nicht richtig anziehen.', 'Rundherum ist Platz. Ansetzen und Drehen geht gut.', 'Prüfgerecht wäre Platz für ein Messmittel. Hier brauchst du Platz für ein Montagewerkzeug.'],
  [5, 'pruefmass', 'Den gedachten Eckpunkt gibt es am Teil nicht. Der Messschieber findet dort nichts.', 'Echte Flächen kann man antasten und direkt messen.', 'Für die Fertigung ist die Fase kein Problem. Schwierig wird es erst beim Messen.'],
  [5, null, 'Vom Bezug aus wird gemessen. Ist er klein oder versteckt, liegt das Teil nicht sicher auf.', 'Eine grosse, freie Bezugsfläche legst du direkt auf die Messplatte.', 'Beim Montieren gibt es auch Auflageflächen. Bezüge braucht man aber zuerst zum Messen.'],
];
const liste = (i: number | null): Bild => bild(196, 'Sechs Gestaltungsarten', (s) => VERF.forEach((t, k) => {
  const x = 20 + (k % 3) * 204, y = 16 + Math.floor(k / 3) * 88, h = k === i;
  s.append(el('rect', { x, y, width: 192, height: 74, rx: 8, fill: h ? '#d5ecdb' : '#fff', stroke: h ? FARBE.gut : C.INK, 'stroke-width': h ? 5 : 1.6 }));
  txt(s, x + 96, y + 32, t, { ...M, 'font-size': 21, 'font-weight': 700 }); txt(s, x + 96, y + 58, ART[k], { ...M, 'font-size': 18, fill: h ? FARBE.gut : C.GRAU });
}));
// ---------- gt40: Lagersitz ----------
const sitz = (n: 0 | 1 | 2 | 3): Bild => bild(230, 'Welle mit Lagersitz', (s) => {
  achse(s, 40, 120, 610, 120);
  weg(s, 'M80,70 H330 V170 H80 Z M338,88 H532 L542,98 V142 L532,152 H338 Z M330,94 H338 V146 H330 Z', { fill: '#fff' }); achse(s, 40, 120, 610, 120); linie(s, 532, 88, 532, 152, 2.4);
  if (n === 1) { for (const y of [50, 152]) { s.append(el('rect', { x: 338, y, width: 90, height: 38, fill: WERKZEUG, stroke: C.INK, 'stroke-width': 2 })); } strich(s, 'M338,88 H428 M338,152 H428', 'gut', 5); wort(s, 446, 60, 'Lager sitzt fest', 'gut'); }
  if (n === 2) { ring(s, 334, 90, 17, 'gut'); ring(s, 538, 92, 17, 'gut'); wort(s, 350, 62, 'Freistich', 'gut', R); wort(s, 538, 62, 'Fase', 'gut', M); }
  if (n === 3) { linie(s, 338, 156, 338, 206, 1.1); linie(s, 542, 146, 542, 206, 1.1); dopp(s, 338, 200, 542, 200); wort(s, 440, 194, 'messbar', 'gut', M); }
  if (n === 0) wort(s, 440, 66, 'Lagersitz', 'blau', M);
});
const rang: Bild = bild(210, 'Rangfolge der Anforderungen', (s) => (['1  funktionsgerecht', '2  fertigungsgerecht', '3  prüfgerecht'] as const).forEach((t, i) => {
  s.append(el('rect', { x: 60 + i * 40, y: 18 + i * 62, width: 520 - i * 80, height: 50, rx: 6, fill: i ? '#fff' : '#d5ecdb', stroke: i ? C.INK : FARBE.gut, 'stroke-width': i ? 1.6 : 4 })); txt(s, 320, 51 + i * 62, t, { ...M, 'font-size': 23, 'font-weight': i ? 500 : 700 });
}));

export const REGELN: SchrittMap = {
  gt39: (p) => {
    const [r, b, ohne, mit, gegen] = AUS[p.i], s = 'p' in b ? PAAR[b.p](true) : vor(b.m, false), g = 'p' in b ? PAAR[b.p]() : vor(b.m, true);
    return E([[FRAGE3, regel(null)], [`Zuerst ohne die Massnahme: ${ohne}`, s], [`Jetzt mit der Massnahme: ${mit}`, g], [`Am besten passt <b>${R3[r]}</b>. ${gegen}`, regel(r)]]);
  },
  gt40: () => E([
    ['Nimm als Beispiel eine Welle mit Lagersitz. Die Zeichnung muss drei Leute bedienen: den Konstrukteur, die Werkstatt und die Kontrolle. Wer hat Vorrang?', sitz(0)],
    ['Funktion: Das Lager muss fest sitzen und genau laufen. Daraus folgen Durchmesser, Toleranz und Oberfläche. Stimmt das nicht, ist die Welle Ausschuss, egal wie günstig sie war.', sitz(1)],
    ['Fertigung: Freistich und Fase machen das Schleifen und Montieren leicht. Das senkt die Kosten. An der Aufgabe der Welle ändert es nichts.', sitz(2)],
    ['Prüfung: Die Masse gehen zu Flächen, die man messen kann. Geprüft wird aber genau das, was die Funktion verlangt. Auch hier gibt die Funktion den Takt an.', sitz(3)],
    ['Am wichtigsten ist also <b>funktionsgerecht</b>. Fertigungsgerecht kommt danach: Ein billiges Teil, das nicht funktioniert, nützt niemandem. Normgerecht muss jede Zeichnung sowieso sein.', rang],
  ]),
  gt41: (p) => {
    const [a, m, ohne, mit, nein] = REG[p.i];
    return E([
      ['Frag dich: Bei welcher Arbeit entsteht das Problem, das die Regel verhindern will? Das ist die gesuchte Gestaltungsart.', m ? solo(m, false) : PAAR.bezug(true)],
      [`Ohne die Regel: ${ohne}`, m ? vor(m, false) : PAAR.bezug(true)],
      [`Mit der Regel: ${mit}`, m ? vor(m, true) : PAAR.bezug()],
      [`Das Problem entsteht beim ${VERF[a]}. Die Regel ist also <b>${ART[a]}</b>. ${nein}`, liste(a)],
    ]);
  },
};
