// Bild-Erklärung: Grundlagen, Gummi, Luft und Öl (dm1–dm12, dm21).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import type { ChoiceAsk } from '../../../core/types';
import { kupplungsbild } from '../kupplungen/bilder';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import type { Anord, App, Art, Kenn } from './bilder';
import { ausschlag, bohrungen, energie, feld, funktion, grundflaeche, kraftWeg, kreis, last, ring, type Last } from './erklaerung-bilder';

const R = { resultat: true };
/** Fragen einer Aufgabe mit richtiger Antwort im Wortlaut. */
export const richtig = (a: ChoiceAsk) => String(a.opts[a.a]);
const fragen = (id: string, p: never) => AUFGABEN.find((t) => t.id === id)!.asks(p) as ChoiceAsk[];

// ---------- Dämpfungsarten ----------
export const ART: Record<Art, { name: string; suche: string; wie: string; stelle: (b: Bild) => Bild; nah: string }> = {
  gummi: { name: 'gummielastisch', suche: 'Zwischen den Platten liegt ein dunkler Block mit Kreuzschraffur. Das ist Gummi. Es gibt keinen Raum für Gas und kein Öl.', wie: 'Der Block wird gedrückt und geht zurück. Dabei reibt der Werkstoff in sich selbst und wird warm.', stelle: (b) => ring(b, 320, 165, 124, 60), nah: 'Eine Luftfeder sieht aussen auch nach Gummi aus. Sie ist aber innen hohl und mit Luft gefüllt.' },
  luft: { name: 'pneumatisch', suche: 'Zwischen den Platten liegt ein hellblauer Raum. Hellblau ist Luft. Der dunkle Balg ist nur die dichte Hülle.', wie: 'Die Luft kann nicht hinaus. Fährt die Platte herunter, wird sie auf kleinerem Raum zusammengedrückt.', stelle: (b) => ring(b, 320, 165, 70, 56), nah: 'Der Balg ist zwar aus Gummi. Gedämpft wird hier aber mit dem Gas und nicht mit einem Gummiblock.' },
  oel: { name: 'hydraulisch', suche: 'Im Rohr ist alles gelb. Gelb ist Öl. Darin sitzt ein Kolben mit zwei engen Bohrungen.', wie: 'Bewegt sich der Kolben, muss das Öl durch die Bohrungen. Das bremst. Das Öl wird dabei warm.', stelle: (b) => ring(b, 320, 172, 54, 22), nah: 'Ein Gaspolster arbeitet auch mit einem Kolben. Gas würde aber verdichtet und müsste nicht durch Bohrungen.' },
};
// ---------- Einbau ----------
export const EIN: Record<Anord, { last: Last; sieh: string; urteil: string }> = {
  kloetze: { last: 'druck', sieh: 'Die Platte drückt von oben auf drei Klötze. Sie werden kürzer. Zwischen ihnen ist Luft.', urteil: 'Druck und Platz: Beides stimmt.' },
  ringdruck: { last: 'druck', sieh: 'Die Hülse steht hoch. Die Last schiebt sie nach unten, zum Rohr hin. Der schräge Gummi wird kürzer und verschoben.', urteil: 'Druck mit Schub, oben und unten frei.' },
  schub: { last: 'schub', sieh: 'Die mittlere Platte gleitet zwischen zwei Blöcken nach unten. Die Blöcke werden schief.', urteil: 'Das ist Schub. Oben und unten ist Platz.' },
  schraubegut: { last: 'druck', sieh: 'Fahre vom Blech zur Schraube. Oben, unten und in der Bohrung triffst du immer zuerst auf Gummi.', urteil: 'Das bewegte Blech berührt kein Metall.' },
  ringzug: { last: 'zug', sieh: 'Die Hülse sitzt schon tief. Die Last schiebt sie weiter weg vom oberen Rand. Der schräge Gummi wird länger.', urteil: 'Länger werden heisst Zug. So reisst er ein.' },
  zug: { last: 'zug', sieh: 'Die Last hängt unten am Gummi. Sie zieht ihn in die Länge.', urteil: 'Das ist Zug. Risse gehen auf und die Klebefläche löst sich.' },
  topf: { last: 'zu', sieh: 'Der Gummi füllt den Topf bis an die Wand. Seitlich ist keine Luft.', urteil: 'Gedrückt wird er zwar. Er kann aber nicht ausweichen und wird hart.' },
  schraube: { last: 'druck', sieh: 'Fahre vom oberen Metallteil zum Schraubenkopf und durch die Schraube nach unten. Du triffst nie auf Gummi.', urteil: 'Die Schwingung geht durch die Schraube am Gummi vorbei.' },
};
export const halb = (b: Bild, i: number) => feld(b, i ? 330 : 8, 8, i ? 304 : 308, 294);
// ---------- Anwendungen ----------
export const APP: Record<App, { fk: 'S' | 'D' | 'A'; sieh: string; warum: string; stelle: (b: Bild) => Bild }> = {
  kuehler: { fk: 'S', sieh: 'Der Gummi sitzt unten und seitlich zwischen Kühler und Rahmen. Er ist immer eingespannt.', warum: 'Motor und Strasse rütteln dauernd am Rahmen. Der Gummi hält das vom Kühler fern.', stelle: (b) => ring(ring(b, 236, 271, 34, 24), 404, 271, 34, 24) },
  motor: { fk: 'S', sieh: 'Der Gummi sitzt zwischen den Motorfüssen und dem Boden. Er trägt den Motor dauernd.', warum: 'Der Läufer hat immer eine kleine Unwucht. Der Motor vibriert, solange er läuft.', stelle: (b) => ring(ring(b, 242, 266, 60, 24), 398, 266, 60, 24) },
  fuss: { fk: 'S', sieh: 'Der Gummi liegt zwischen der Metallkappe und dem Boden. Die Maschine steht dauernd darauf.', warum: 'Eine Werkzeugmaschine vibriert beim Arbeiten. Der Gummi trennt sie vom Boden.', stelle: (b) => ring(b, 320, 234, 134, 32) },
  aufhaengung: { fk: 'S', sieh: 'Der Gummi sitzt in den zwei runden Lagern zwischen Apparat und Wand.', warum: 'Der Motor im Apparat läuft und vibriert. Die Lager halten das von der Wand fern.', stelle: (b) => ring(ring(b, 226, 80, 34, 34), 226, 220, 34, 34) },
  puffer: { fk: 'A', sieh: 'Zwischen dem bewegten Teil und dem Gummi ist Luft. Sie berühren sich erst am Ende des Wegs.', warum: 'Es gibt einen einzelnen Stoss. Der Gummi fängt ihn auf.', stelle: (b) => ring(b, 292, 165, 60, 90) },
  spann: { fk: 'D', sieh: 'In den vier Ecken zwischen zwei Vierkantrohren liegen Gummistränge. Der grüne Pfeil zeigt eine Drehung.', warum: 'Verdreht man das äussere Rohr, werden die Stränge gequetscht. Sie drehen den Arm zurück und spannen die Kette.', stelle: (b) => ring(b, 320, 210, 104, 104) },
};
const FKN = { S: 'Schwingungsdämpfung', D: 'Drehmoment elastisch übertragen', A: 'Anschlag, Puffer' };
const FKW = { S: 'Schwingungsdämpfung wäre es, wenn eine Maschine dauernd vibriert.', D: 'Ein Drehmoment wird hier nicht weitergegeben. Nichts dreht am anderen.', A: 'Ein Anschlag wäre nur am Ende einer Bewegung in Kontakt.' };
// ---------- Kennlinien ----------
export const KENN: Record<Kenn, { satz: string; x: number; y: number; rx: number; ry: number }> = {
  ind: { satz: 'Er deckt beim Einfahren Bohrung um Bohrung ab. So bleibt die Kraft fast gleich. Suche die flache, waagrechte Kurve.', x: 200, y: 229, rx: 70, ry: 12 },
  pneu: { satz: 'Luft gibt zuerst leicht nach und wird immer härter. Suche die Kurve, die am Ende steil steigt.', x: 537, y: 88, rx: 20, ry: 48 },
  hyd: { satz: 'Der Kolben ist am Anfang am schnellsten. Dann bremst das Öl am stärksten. Suche die Spitze ganz links.', x: 116, y: 92, rx: 22, ry: 34 },
};
export const kenn = (fo: Kenn[], ...k: Kenn[]): Bild => k.reduce<Bild>((b, x) => ring(b, KENN[x].x, KENN[x].y, KENN[x].rx, KENN[x].ry), () => B.kennlinien(fo));

const AUS: [string, Bild][] = [
  ['Drücke einen Gummi immer weiter zusammen. Jeder Millimeter braucht mehr Kraft als der vorherige. Die Kennlinie wird steiler, also progressiv.', last('druck')],
  ['Der gedrückte Block wird niedriger und dafür breiter. Er weicht nur aus. Sein Volumen bleibt gleich.', grundflaeche({ a: 'a', a1: 'a_1', verh: 0.75 })],
  ['Das zusammengedrückte Gas ist wie eine gespannte Feder. Es speichert die Energie und drückt wieder zurück.', energie(0, ['Gaspolster', 'Öl und Drossel'])],
  ['Öl lässt sich fast nicht zusammendrücken. Es kann darum nichts speichern. Es wird in den Bohrungen warm.', energie(1, ['Gaspolster', 'Öl und Drossel'])],
  ['Steigen Leute ein, wird die Last grösser. Dann braucht es mehr Druck. Den muss ein Kompressor liefern.', () => B.luftfeder()],
  ['Oben Stahl, unten Gummi: Im Stahl reibt fast nichts. Er schwingt lange nach.', ring(() => B.schwingungen(0.89, 0.48), 470, 105, 110, 66)],
  ['Zähle die offenen Bohrungen. Es werden weniger. Der Kolben wird aber auch langsamer. So bleibt der Druck fast gleich.', bohrungen(3)],
  ['Die Feder ist dafür viel zu weich. Sie schiebt den Kolben nach dem Stoss zurück. Die Energie nimmt das Öl auf.', ring(() => B.industrie('nummern'), 130, 150, 66, 26)],
  ['Zug öffnet kleine Risse. Gummi soll man drücken oder schieben.', last('zug')],
  ['Im hydropneumatischen Stossdämpfer ist links Öl und rechts Gas. Beide arbeiten gleichzeitig.', ring(() => B.hydropneu(), 441, 150, 24, 62)],
];

export const GRUND: SchrittMap = {
  dm1: (p) => {
    const a = ART[p.a as Art], q = fragen('dm1', p as never), b: Bild = () => B.arten(p.a);
    return E([
      ['Schau, was zwischen dem oberen und dem unteren Teil liegt. Dunkel mit Kreuzen ist Gummi, hellblau ist Gas, gelb ist Öl.', b],
      [`a) ${a.suche} Das Element dämpft <b>${richtig(q[0])}</b>.`, a.stelle(b)],
      [`b) ${a.wie} Also: <b>${richtig(q[1])}</b>.`, p.a === 'luft' ? energie(0, ['Gaspolster', 'Reibung']) : energie(1, ['Gaspolster', p.a === 'gummi' ? 'Gummi' : 'Öl und Drossel'])],
      [`c) Suche das Beispiel mit dem gleichen Stoff innen: <b>${richtig(q[2])}</b>. ${{ gummi: 'Dort wird ein voller Gummikörper gedrückt.', luft: 'Dort trägt ein Luftpolster.', oel: 'Dort läuft ein Kolben in Öl.' }[p.a as Art]}`, a.stelle(b)],
      [`Verwechslungsgefahr: ${a.nah}`, () => B.arten(p.a === 'gummi' ? 'luft' : p.a === 'luft' ? 'gummi' : 'luft')],
    ]);
  },

  dm2: (p) => {
    const q = fragen('dm2', p as never);
    const W: [string, string][] = [
      ['Die Trommel dreht mit Unwucht. Das rüttelt, solange sie läuft.', 'S'], ['Die Zylinder zünden dauernd. Der Motor zittert.', 'S'], ['Der Kolben im Kompressor geht dauernd hin und her.', 'S'],
      ['Der Gummi gibt das Drehmoment vom Motor an die Pumpe weiter. Ohne ihn stünde die Pumpe still.', 'D'], ['Das Gelenk verbindet zwei Stücke der Welle und gibt das Drehmoment weiter.', 'D'], ['Die Gummistränge verbinden Rohr und Arm und geben ein Drehmoment weiter.', 'D'],
      ['Der Kran fährt erst am Ende der Bahn auf den Puffer.', 'A'], ['Die Tür trifft den Gummi nur ganz am Schluss.', 'A'], ['Die Wagen stossen beim Kuppeln und Bremsen kurz zusammen.', 'A'],
    ];
    return E([
      ['Stelle dir bei jedem Beispiel eine Frage: Rüttelt es dauernd? Hängen zwei Teile daran? Oder kracht am Ende etwas dagegen?', funktion()],
      ...(p.x as number[]).map((i, n): [string, Bild] => [`${'abc'[n]}) ${W[i][0]} Hauptaufgabe: <b>${richtig(q[n])}</b>.`, funktion(W[i][1] as 'S')]),
      ['Leiser wird es fast immer auch. Gefragt ist aber die Hauptaufgabe. Prüfe: Was würde ohne den Gummi zuerst schiefgehen?', funktion()],
    ]);
  },

  dm3: (p) => {
    const b: Bild = () => (p.oben ? B.schwingungen(p.st, p.gu) : B.schwingungen(p.gu, p.st)), yS = p.oben ? 105 : 300, yG = 405 - yS;
    return E([
      ['Beide starten gleich weit ausgelenkt. Schau nicht auf den Anfang. Schau, wie gross der Ausschlag rechts noch ist.', ring(ring(b, 480, 105, 110, 70), 480, 300, 110, 70)],
      [`In Diagramm ${p.oben ? 'B' : 'A'} ist rechts fast eine gerade Linie. Die Schwingung ist vorbei. Hier geht viel Energie verloren.`, ring(b, 480, yG, 110, 60)],
      [`a) In Diagramm ${p.oben ? 'A' : 'B'} schwingt es rechts noch deutlich. Im Stahl reibt fast nichts. Zur Stahlfeder gehört <b>Diagramm ${p.oben ? 'A' : 'B'}</b>.`, ring(b, 480, yS, 110, 70)],
      ['b) Wohin geht die Energie? Die Stahlfeder speichert sie und gibt sie zurück. Der Gummi macht daraus Wärme.', energie(1, ['Stahlfeder', 'Gummi'])],
      ['b) Also: <b>Gummi hat eine grosse innere Reibung</b>. Die Masse ist an beiden gleich. Die Kennlinie sagt nichts über die Reibung.', energie(undefined, ['Stahlfeder', 'Gummi'])],
    ]);
  },

  dm4: (p) => {
    const N = Math.ceil(Math.log(0.1) / Math.log(p.q)), w = Array.from({ length: Math.max(N, p.n) + 1 }, (_, i) => p.A * p.q ** i), An = fmt(w[p.n], 2), G = fmt(p.A / 10, 1), b: Bild = () => B.amplituden(p.q);
    const kette = w.slice(1, p.n + 1).map((x, i) => `${fmt(w[i], 3)} · ${fmt(p.q)} = ${fmt(x, 3)}`);
    return E([
      [gegGes(`${l(`A_0 = ${p.A} mm`)}, nach jeder Schwingung noch ${fmt(p.q * 100)} %`, `a) ${l(`A_${p.n}`)} in mm, b) n für weniger als ${G} mm`), b],
      [`${fmt(p.q * 100)} % heisst mal ${fmt(p.q)}. Das ist der Faktor q. Er zeigt, was übrig bleibt. Verloren gehen ${fmt(100 - p.q * 100)} %.`, hebe(b, 'A_0', 'A_1')],
      [`Die Prozent beziehen sich immer auf den letzten Ausschlag, nicht auf A_0. Schritt für Schritt in mm: ${eq(kette.join('; '))}.`, ausschlag(w, { n: p.n, zeig: [[0, fmt(p.A)], [p.n, '?']] })],
      [`a) Kurz geschrieben kommt q genau ${p.n}-mal vor: ${eq(`${l(`A_${p.n}`)} = ${p.A} mm · ${fmt(p.q)}<sup>${p.n}</sup> = ${l(`${An} mm`)}`)}.`, mitZeilen(ausschlag(w, { n: p.n, gelb: p.n, zeig: [[0, fmt(p.A)], [p.n, An]] }), [`A_${p.n} = ${An} mm`], R)],
      [`b) ${G} mm sind ein Zehntel von ${p.A} mm. Du suchst also das erste n, bei dem qⁿ unter 0,1 liegt.`, ausschlag(w, { zeig: [[0, fmt(p.A)]], grenze: `Grenze ${G} mm` })],
      [`b) Rechne weiter mal ${fmt(p.q)}. ${eq(`${fmt(p.q)}<sup>${N - 1}</sup> = ${fmt(p.q ** (N - 1), 3)}`)} liegt noch darüber. ${eq(`${fmt(p.q)}<sup>${N}</sup> = ${fmt(p.q ** N, 3)}`)} liegt darunter. Also ${eq(`n = ${N}`)}.`, ausschlag(w, { zeig: [[0, fmt(p.A)]], grenze: `Grenze ${G} mm`, gelb: N })],
      [`Kontrolle in mm: Nach ${N - 1} Schwingungen sind es ${fmt(w[N - 1], 2)} mm, nach ${N} noch ${fmt(w[N], 2)} mm. Dazwischen liegt die Grenze von ${G} mm.`, ausschlag(w, { zeig: [[N, fmt(w[N], 2)]], grenze: `Grenze ${G} mm`, gelb: N })],
    ]);
  },

  dm5: (p) => {
    const b: Bild = () => B.einbau(p.x[0], p.x[1]), q = fragen('dm5', p as never);
    const teil = (i: number): [string, Bild][] => {
      const e = EIN[p.x[i] as Anord], br = p.x[i] === 'schraube' || p.x[i] === 'schraubegut';
      return [[`${'ab'[i]}) Anordnung ${i + 1}: ${e.sieh}`, halb(b, i)], [`${'ab'[i]}) ${e.urteil} Befund: <b>${richtig(q[i])}</b>.`, br ? ring(b, i ? 480 : 165, 172, 30, 88) : last(e.last)]];
    };
    return E([
      ['Prüfe drei Dinge: Wird der Gummi gedrückt, geschoben oder gezogen? Hat er Platz? Gibt es einen Weg nur durch Metall?', b],
      ['So sehen die Fälle aus. Gestrichelt ist der Gummi ohne Last. Denke dir die Last F etwas stärker und vergleiche.', last(undefined)],
      ...teil(0), ...teil(1),
    ]);
  },

  dm6: (p) => {
    const k = 1 - p.z / 100, h1 = p.h * k, V = p.a * p.a * p.h, A1 = V / h1, a1 = Math.sqrt(A1), b: Bild = () => B.volumen(k), H1 = fmt(h1, 2);
    return E([
      [gegGes(`${l(`a = ${p.a} mm`)}, ${l(`h = ${p.h} mm`)}, um ${p.z} % zusammengedrückt, Volumen bleibt gleich`, `a) V in cm³, b) ${l('a_1')} in mm`), b],
      ['Die Höhe wird kleiner. Der Gummi verschwindet aber nicht. Er weicht zur Seite aus. Darum wird die Grundfläche grösser.', grundflaeche({ a: 'a', a1: 'a_1', verh: k })],
      [`a) Grundfläche mal Höhe: ${eq(`V = (${p.a} mm)² · ${p.h} mm = ${fmt(V)} mm³`)}. 1 cm³ hat 1000 mm³: ${eq(`V = ${fmt(V / 1000, 2)} cm³`)}.`, mitZeilen(tausche(b, ['a', `${p.a}`], ['h', `${p.h}`]), [`V = ${fmt(V / 1000, 2)} cm³`], R)],
      [`b) Um ${p.z} % kleiner heisst: ${fmt(k * 100)} % bleiben. ${eq(`${l('h_1')} = ${p.h} mm · ${fmt(k)} = ${H1} mm`)}.`, tausche(b, ['a', `${p.a}`], ['h', `${p.h}`], ['h_1', H1])],
      [`b) Gleiches Volumen auf kleinere Höhe verteilt: ${eq(`A_1 = ${fmt(V)} mm³ : ${H1} mm = ${fmt(A1, 1)} mm²`)}.`, grundflaeche({ a: `${p.a} mm`, A: `${fmt(p.a * p.a)} mm²`, a1: 'a_1 = ?', A1: `${fmt(A1, 0)} mm²`, verh: k })],
      [`b) Aus der Fläche zur Seite führt die Wurzel: ${eq(`${l('a_1')} = √(${fmt(A1, 1)} mm²) = ${l(`${fmt(a1, 2)} mm`)}`)}.`, mitZeilen(grundflaeche({ a: `${p.a} mm`, A: `${fmt(p.a * p.a)} mm²`, a1: `${fmt(a1, 2)} mm`, A1: `${fmt(A1, 0)} mm²`, verh: k }), [`a_1 = ${fmt(a1, 2)} mm`], R)],
      [`Kontrolle: Das neue Volumen muss gleich sein. ${eq(`(${fmt(a1, 2)} mm)² · ${H1} mm ≈ ${fmt(V / 1000, 1)} cm³`)}. Ohne Platz am Rand könnte der Gummi das nicht. Dann wäre er hart.`, tausche(b, ['a', `${p.a}`], ['h', `${p.h}`], ['h_1', H1], ['a_1', fmt(a1, 2)])],
    ]);
  },

  dm7: (p) => {
    const a = APP[p.a as App], b: Bild = () => B.anwendung(p.a), nah = a.fk === 'A' ? 'S' : 'A';
    return E([
      ['Suche zuerst den Gummi: dunkel mit Kreuzschraffur. Frage dann: Was drückt, schiebt oder dreht an ihm?', b],
      [a.sieh, a.stelle(b)],
      [`a) ${a.warum} Hauptfunktion: <b>${FKN[a.fk]}</b>.`, funktion(a.fk)],
      [`a) ${FKW[nah]} Das ist hier nicht so.${p.a === 'spann' ? ' Leiser wird die Kette nur nebenbei.' : ''}`, funktion(nah)],
      ['b) Es gibt weder Öl noch einen Gasraum. Der volle Gummi wird verformt und reibt innen: <b>gummielastisch (GE)</b>.', a.stelle(b)],
    ]);
  },

  dm8: () => {
    const b: Bild = () => kupplungsbild('wulst');
    return E([
      ['Verfolge die Kraft von links nach rechts: Welle, Nabe, dann der Gummi, dann die andere Nabe. Berühren sich die Naben direkt?', b],
      ['Zwischen den Naben ist ein Spalt. Der einzige Weg führt durch den Gummi oben und unten.', ring(ring(b, 320, 72, 74, 44), 320, 258, 74, 44)],
      ['a) Der Motor dreht, der Gummi gibt das Drehmoment weiter und verdreht sich ein wenig: <b>Drehmoment elastisch übertragen</b>.', funktion('D')],
      ['a) Leiser wird es auch. Das ist aber nur ein Nebeneffekt. Ohne Gummi würde die Pumpe gar nicht drehen.', ring(ring(b, 320, 72, 74, 44), 320, 258, 74, 44)],
      ['b) Stahl gibt fast nicht nach und reibt innen kaum. Jeder Stoss der Pumpe läuft sofort weiter: <b>Stösse gehen ungedämpft zum Motor</b>.', energie(0, ['aus Stahl', 'mit Gummi'])],
      ['b) Das Drehmoment ändert sich dadurch nicht. Das bestimmt die Pumpe. Auch die Drehzahl bleibt gleich.', funktion('D')],
    ]);
  },

  dm9: (p) => {
    const fo = p.f as Kenn[], nm: Record<Kenn, string> = { ind: 'Der Industrie-Stossdämpfer', pneu: 'Die pneumatische Dämpfung', hyd: 'Der hydraulische Bremszylinder' };
    return E([
      ['Lies jede Kurve von links nach rechts: Wann ist die Bremskraft gross? Am Anfang, am Ende oder überall gleich?', kenn(fo)],
      ...(p.x as Kenn[]).map((k, n): [string, Bild] => [`${'ab'[n]}) ${nm[k]}: ${KENN[k].satz} Das ist <b>Kurve ${'ABC'[fo.indexOf(k)]}</b>.`, kenn(fo, k)]),
      ['c) Kraft mal Weg gibt Energie. Im Diagramm ist das die Fläche unter der Kurve.', kraftWeg({ s: 's', F: 'F', W: 'Fläche = Energie' })],
      ['c) Alle drei bremsen die gleiche Masse aus der gleichen Geschwindigkeit. Sie nehmen gleich viel Energie auf. Gleich ist <b>die Fläche unter der Kurve</b>.', kenn(fo)],
      ['c) Die grösste Kraft ist verschieden: Vergleiche die Höhen der Spitzen. Die flache Kurve kommt mit der kleinsten Kraft aus.', kenn(fo, 'ind', 'pneu', 'hyd')],
    ]);
  },

  dm10: (p) => {
    const A = (Math.PI * p.d * p.d) / 4, V = A * p.s, b: Bild = () => B.hydropneu();
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, ${l(`s = ${p.s} mm`)}. Gelb ist Öl, hellblau ist Gas`, 'a) Teil 3, b) Raum 4 voll Öl?, c) V in cm³'), b],
      ['a) Links von Teil 3 ist es gelb, rechts hellblau. Teil 3 hat keine Bohrungen und ist nirgends fest: <b>trennt Öl und Gas und verschiebt sich</b>.', ring(b, 441, 150, 24, 62)],
      ['a) Gedrosselt wird im Kolben 2. Nur dort sind Bohrungen, durch die das Öl fliesst.', ring(b, 303, 150, 28, 62)],
      ['b) Fährt die Stange ein, braucht sie im Rohr Platz. Öl gibt nicht nach. Nur das Gas kann kleiner werden.', ring(ring(b, 200, 150, 100, 24), 491, 150, 44, 60)],
      ['b) Mit Öl statt Gas gäbe es keinen Platz mehr: <b>Die Stange liesse sich kaum einschieben</b>.', ring(b, 491, 150, 44, 60)],
      [`c) Verdrängt wird das Stück Stange, das neu im Rohr ist. Es ist ein Zylinder: ${eq(`A = π · (${p.d} mm)² : 4 = ${fmt(A, 2)} mm²`)}.`, kreis({ d: `d = ${p.d} mm`, A: `${fmt(A, 2)} mm²`, s: `s = ${p.s} mm` })],
      [`c) ${eq(`V = ${fmt(A, 2)} mm² · ${p.s} mm = ${fmt(V)} mm³ = ${fmt(V / 1000, 2)} cm³`)}. 1 cm³ hat 1000 mm³.`, mitZeilen(kreis({ d: `d = ${p.d} mm`, A: `${fmt(A, 2)} mm²`, s: `s = ${p.s} mm` }), [`V = ${fmt(V / 1000, 2)} cm³`], R)],
      [`Kontrolle: Ein Vierkant mit ${p.d} mm Seite hätte ${eq(`${p.d} · ${p.d} · ${p.s} = ${fmt((p.d * p.d * p.s) / 1000, 2)} cm³`)}. Der runde Stab hat davon etwa 79 %. Das passt.`, mitZeilen(b, [`Gasraum wird ${fmt(V / 1000, 2)} cm³ kleiner`])],
    ]);
  },

  dm11: () => {
    const b: Bild = () => B.federbein();
    return E([
      ['Jede Stelle hat einen anderen Stoff. Achte auf die Farbe: gelb ist Öl, hellblau ist Gas, dunkel mit Kreuzen ist Gummi.', b],
      ['a) Raum 1 ist gelb. Darin bewegt sich ein Kolben mit Bohrungen. Das Öl muss hindurch: <b>hydraulisch (H)</b>.', ring(b, 300, 350, 48, 76)],
      ['b) Raum 2 ist hellblau und liegt unter dem Trennkolben. Das Gas wird kleiner, wenn die Stange einfährt: <b>pneumatisch (P)</b>.', ring(b, 300, 467, 48, 28)],
      ['c) Teil 3 ist dunkel mit Kreuzen. Der Gummi wird im Auge verformt: <b>gummielastisch (GE)</b>.', ring(b, 300, 531, 62, 38)],
      ['Verwechsle Raum 1 und Raum 2 nicht. Nur Öl fliesst durch Bohrungen. Das Gas bleibt eingeschlossen und federt.', ring(b, 300, 435, 48, 18)],
    ]);
  },

  dm12: (p) => {
    const A = (Math.PI * (p.d / 10) ** 2) / 4, F = p.p * 10 * A, p1 = p.p * (1 + p.z / 100), b: Bild = () => B.luftfeder(), FK = fmt(F / 1000, 2);
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, ${v(`p = ${p.p} bar`)}, Last steigt um ${p.z} %`, `a) ${f('F')} in kN, b) ${v('p_1')} in bar`), nurBis(b, 'bauteil')],
      ['Die Luft drückt auf die ganze Platte. Jeder cm² trägt mit. Darum gilt Kraft gleich Druck mal Fläche.', hebe(b, 'p', 'F')],
      [`Damit die Einheiten passen: ${eq(`${p.p} bar = ${p.p * 10} N/cm²`)} und ${eq(`d = ${p.d} mm = ${fmt(p.d / 10)} cm`)}.`, mitZeilen(tausche(b, ['d', `${fmt(p.d / 10)} cm`]), [`p = ${p.p * 10} N/cm²`])],
      [`a) ${eq(`A = π · (${fmt(p.d / 10)} cm)² : 4 = ${fmt(A, 1)} cm²`)}`, kreis({ d: `d = ${fmt(p.d / 10)} cm`, A: `${fmt(A, 1)} cm²` })],
      [`a) ${eq(`${f('F')} = ${p.p * 10} N/cm² · ${fmt(A, 1)} cm² = ${fmt(F)} N = ${f(`${FK} kN`)}`)}`, mitZeilen(tausche(b, ['F', `${FK} kN`]), [`F = ${FK} kN`], R)],
      [`b) Die Fläche bleibt gleich. ${p.z} % mehr Last braucht ${p.z} % mehr Druck: ${eq(`${v('p_1')} = ${p.p} bar · ${fmt(1 + p.z / 100)} = ${v(`${fmt(p1, 2)} bar`)}`)}.`, mitZeilen(hebe(b, 'p'), [`p_1 = ${fmt(p1, 2)} bar`], R)],
      [`Kontrolle: Neuer Druck mal Fläche gibt ${eq(`${fmt(p1 * 10, 1)} N/cm² · ${fmt(A, 1)} cm² = ${fmt((p1 * 10 * A) / 1000, 2)} kN`)}. Die neue Last ist ${eq(`${FK} kN · ${fmt(1 + p.z / 100)} = ${fmt((F / 1000) * (1 + p.z / 100), 2)} kN`)}. Beides stimmt überein.`, tausche(b, ['F', `${fmt((p1 * 10 * A) / 1000, 2)} kN`])],
    ]);
  },

  dm21: (p) => {
    const q = fragen('dm21', p as never);
    return E([
      ['Halte zwei Dinge auseinander: Speichern heisst, die Energie kommt zurück. Dämpfen heisst, sie wird zu Wärme.', energie(undefined, ['Feder oder Gas', 'Gummi oder Öl'])],
      ...(p.x as number[]).map((i, n): [string, Bild] => [`${'abc'[n]}) «${q[n].k.slice(3)}» ${AUS[i][0]} Die Aussage ist <b>${richtig(q[n]).toLowerCase()}</b>.`, AUS[i][1]]),
    ]);
  },
};
