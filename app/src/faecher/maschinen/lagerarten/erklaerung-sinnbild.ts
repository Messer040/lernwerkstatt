// Bild-Erklärung: Sinnbilder (TB S. 124) und Eignungstabelle (TB S. 280), la22 bis la36 und la73.
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import * as Q from './sinnbild';
import { B, N, C, drucklinie, feld, koerper, marke, mitPfeilen, ring, ringeFarbig, stuetze, tafel, wort } from './erklaerung-bilder';
import { KRAFTSATZ, RINGSATZ } from './erklaerung-grund';

type Teil = 'lang' | 'kurz' | 'umriss';
const FARBE: Record<Teil, string> = { lang: '#1f6fc4', kurz: '#d11a75', umriss: '#c98a00' };
const laenge = (e: Element) => (e.nodeName === 'line' ? Math.hypot(...(['x', 'y'] as const).map((a) => Number(e.getAttribute(`${a}2`)) - Number(e.getAttribute(`${a}1`))) as [number, number]) : 999);
/** Elemente eines Sinnbilds einfärben: lange Linien blau, kurze Striche magenta, Umriss gelb. nr = welches Sinnbild der Tafel. */
export const sb = (b: Bild, teile: Teil[], nr?: number): Bild => dazu(b, (s) => {
  [...s.querySelectorAll('g')].forEach((g, i) => {
    if (nr !== undefined && i !== nr) return;
    [...g.children].forEach((e, j) => {
      const t: Teil = j === 0 ? 'umriss' : laenge(e) < 70 ? 'kurz' : 'lang';
      if (teile.includes(t)) { e.setAttribute('stroke', FARBE[t]); e.setAttribute('stroke-width', '6'); }
    });
  });
});
const gross = (a: Q.Sb, o?: Parameters<typeof Q.sinnbildGross>[1]): Bild => () => Q.sinnbildGross(a, o);

// ---------- Was sagt die lange Linie? ----------
const LANG: Partial<Record<Q.Sb, string>> = {
  rille1: 'Die lange Linie ist gerade und liegt <b>waagrecht</b>, also parallel zur Welle. Das heisst: Radiallager ohne Einstellmöglichkeit.',
  nadel1: 'Die lange Linie ist gerade und liegt <b>waagrecht</b>. Das heisst: Radiallager ohne Einstellmöglichkeit.',
  pendel1: 'Die lange Linie ist <b>gebogen</b> und liegt über der Welle. Das heisst: Radiallager, das sich schief einstellen kann (Pendellager).',
  pendel2: 'Die lange Linie ist <b>gebogen</b> und liegt über der Welle. Das heisst: Radiallager, das sich schief einstellen kann (Pendellager).',
  schraeg1: 'Die lange Linie ist gerade und steht <b>schräg</b>. Das heisst: Die Kraft geht schräg durch das Lager.',
  axial1: 'Die lange Linie ist gerade und steht <b>senkrecht</b>, also quer zur Welle. Das heisst: Axiallager.',
  axial2: 'Die langen Linien sind gerade und stehen <b>senkrecht</b>. Das heisst: Axiallager. Es sind zwei Linien.',
  axialpendel: 'Die lange Linie ist <b>gebogen</b> und läuft von unten links nach oben rechts. Das heisst: axial tragend und einstellbar.',
};
const REST: Partial<Record<Q.Sb, string>> = {
  rille1: 'Ein kurzer Strich heisst: eine Reihe. Der Umriss ist fast quadratisch, also ist es kein flaches Nadellager.',
  nadel1: 'Ein kurzer Strich heisst: eine Reihe. Der Umriss ist <b>flach und breit</b>. So sieht nur ein Nadellager aus.',
  pendel1: 'Ein kurzer Strich heisst: eine Reihe Wälzkörper. Einreihig und einstellbar ist das Tonnenlager.',
  pendel2: 'Zwei kurze Striche heissen: zwei Reihen Wälzkörper.',
  schraeg1: 'Ein kurzer Strich heisst: eine Reihe. Kugel oder Kegelrolle sieht man im Sinnbild nicht.',
  axial1: 'Ein kurzer Strich heisst: eine Reihe. Das Lager wirkt also einseitig.',
  axial2: 'Auf jeder langen Linie sitzt ein kurzer Strich: zwei Reihen. Das Lager wirkt nach beiden Seiten.',
  axialpendel: 'Ein kurzer Strich heisst: eine Reihe Wälzkörper.',
};
const NICHT: Partial<Record<Q.Sb, string>> = {
  rille1: 'Beim Nadellager ist die lange Linie gleich. Dort ist aber der Umriss flach und breit.',
  nadel1: 'Beim Radial-Rillenkugellager ist die lange Linie gleich. Dort ist der Umriss aber fast quadratisch.',
  pendel1: 'Das Pendelkugellager hat auch eine gebogene Linie. Es ist aber zweireihig und hat zwei kurze Striche.',
  pendel2: 'Das Tonnenlager hat auch eine gebogene Linie. Es ist aber einreihig und hat nur einen kurzen Strich.',
  schraeg1: 'Beim Radial-Rillenkugellager läge die lange Linie waagrecht. Beim Pendellager wäre sie gebogen.',
  axial1: '«Zweiseitig wirkend» hätte zwei senkrechte Linien. Hier ist es nur eine.',
  axial2: 'Das einfache Axial-Rillenkugellager hat nur eine senkrechte Linie. Hier sind es zwei.',
  axialpendel: 'Beim Schrägkugellager wäre die schräge Linie gerade. Gebogen heisst einstellbar, also Pendellager.',
};
const LISTE: [string, string][] = [['waagrecht', 'Radiallager'], ['senkrecht', 'Axiallager'], ['schräg', 'Kraft geht schräg durch'], ['gebogen', 'kann sich einstellen'], ['kurzer Strich', 'je eine Reihe'], ['Umriss flach', 'Nadellager']];
const zeile = (a: Q.Sb) => (a.startsWith('axialpendel') ? [2, 3] : a.startsWith('pendel') ? [3] : a.startsWith('schraeg') ? [2] : a.startsWith('axial') ? [1] : a.startsWith('nadel') ? [0, 5] : [0]);
const regel = (m?: number | number[]) => tafel('Sinnbild lesen: lange Linie, Striche, Umriss', LISTE, { x2: 230, mark: m });

// ---------- Eignungstabelle ----------
/** Zeile j der Tabelle gelb (Kopf 70 hoch, Zeilen 50). sp = nur diese Spalte bei zwei Lagern. */
const tz = (b: Bild, ...j: number[]): Bild => j.reduce((x, k) => feld(x, 10, 78 + k * 50, 620, 50), b);
const ZCH: Record<Q.Stufe, string> = { 0: '«nicht geeignet»', 1: '«eingeschränkt»', 2: '«normal»', 3: '«gut»', 4: '«sehr gut»' };
const tab = (z: Q.Zeile, name?: string[]): Bild => () => Q.eignungTabelle([{ name: name ?? z.kurz, e: z.e, fn: name ? undefined : z.fn }], { legende: true });
const kurzform = (z: Q.Zeile) => z.kurz.join('').replace(/-(?=[a-zäöü])/g, '');
const nm = (z: Q.Zeile) => z.name;

export const SINNBILD: SchrittMap = {
  la22: (p) => {
    const a = p.a as Q.Sb, b = gross(a);
    return E([
      ['Lies ein Sinnbild immer in der gleichen Reihenfolge: zuerst die <b>lange Linie</b>, dann die <b>kurzen Striche</b>, zuletzt den <b>Umriss</b>. Die Welle liegt waagrecht darunter.', b],
      [LANG[a]!, sb(b, ['lang'])],
      [REST[a]!, sb(b, a === 'nadel1' || a === 'rille1' ? ['kurz', 'umriss'] : ['kurz'])],
      [`Vergleiche mit der Regel. Im Tabellenbuch heisst dieses Sinnbild: <b>${Q.SB_NAME[a]}</b>.`, regel(zeile(a))],
      [NICHT[a]!, sb(b, ['lang', 'kurz', 'umriss'])],
    ]);
  },
  la23: (p) => {
    const a = p.a as Q.Sb, i = p.tafel.indexOf(a), b: Bild = () => Q.sinnbildTafel(p.tafel), ab = 'ABCD'[i];
    const WAS: Partial<Record<Q.Sb, string>> = {
      rille1: 'Radial heisst: lange Linie waagrecht. Nicht einstellbar heisst: gerade. Kein Nadellager heisst: Umriss nicht flach.',
      nadel1: 'Radial heisst: lange Linie waagrecht. Nadeln heisst: Das Lager ist flach, also Umriss flach und breit.',
      pendel1: 'Pendel heisst: einstellbar, also lange Linie gebogen. Tonnenlager heisst: nur eine Reihe, also ein kurzer Strich.',
      pendel2: 'Pendel heisst: einstellbar, also lange Linie gebogen. Hier braucht es zwei Reihen, also zwei kurze Striche.',
      schraeg1: 'Bei beiden Lagern geht die Kraft schräg durch. Also muss die lange Linie gerade und schräg sein.',
      axial1: 'Axial heisst: lange Linie senkrecht. Einseitig heisst: nur eine senkrechte Linie.',
      axial2: 'Axial heisst: lange Linie senkrecht. Zweiseitig wirkend heisst: zwei senkrechte Linien.',
      axialpendel: 'Pendel heisst: gebogen. Axial heisst: Die Linie steigt steil an, statt über der Welle zu liegen.',
    };
    const andere = (p.tafel as Q.Sb[]).filter((x) => x !== a);
    return E([
      ['Übersetze zuerst den <b>Namen</b> in Zeichen, erst danach suchst du im Bild. Sonst rätst du. Drei Fragen: Welche Richtung? Einstellbar? Wie viele Reihen?', b],
      [WAS[a]!, regel(zeile(a))],
      ['Schau jetzt im Bild nur auf die langen Linien (blau). Welche hat die gesuchte Form und Lage?', [0, 1, 2, 3].reduce<Bild>((x, k) => sb(x, ['lang'], k), b)],
      [`Das passt nur bei <b>${ab}</b>: ${Q.SB_MERK[a]}.`, sb(b, ['lang', 'kurz', 'umriss'], i)],
      [`Die anderen: ${andere.map((x) => `${'ABCD'[p.tafel.indexOf(x)]} ist «${Q.SB_NAME[x]}»`).join('. ')}.`, (p.tafel as Q.Sb[]).reduce<Bild>((x, _, k) => marke(x, 35 + (k % 2) * 300, 92 + Math.floor(k / 2) * 230, k === i, 12), b)],
    ]);
  },
  la24: (p) => {
    const e = p.e as Q.Element, b: Bild = () => Q.elementBild(e);
    const X: Record<Q.Element, [string, Bild, string, Bild]> = {
      gerade: ['Hier siehst du die Linie an ihrem Platz. Sie liegt so, wie im echten Lager die Achse des Wälzkörpers liegt.', sb(gross('rille1'), ['lang']), '«Mit Einstellmöglichkeit» wäre falsch: Dafür biegt man die Linie, so wie die Laufbahn im Pendellager gebogen ist.', sb(gross('pendel1'), ['lang'])],
      gebogen: ['Hier siehst du die Linie an ihrem Platz. Sie ist gebogen wie die kugelige Laufbahn im Pendellager. Darin kann sich das Lager schief stellen.', sb(gross('pendel1'), ['lang']), '«Ohne Einstellmöglichkeit» wäre falsch: Dann ist die lange Linie gerade, wie beim Rillenkugellager.', sb(gross('rille1'), ['lang'])],
      kurz: ['Hier siehst du kurze Linien an ihrem Platz. Sie kreuzen die lange Linie dort, wo ein Wälzkörper sitzt. Zwei Striche heissen zwei Reihen.', sb(gross('rille2'), ['kurz']), '«Achse des Wälzelements» wäre falsch: Die Achse zeigt die lange Linie. Der kurze Strich steht quer dazu.', sb(gross('rille2'), ['lang'])],
      kreis: ['Der Kreis kommt nur vor, wenn du von der Stirnseite auf das Lager schaust. Er sitzt zwischen den beiden Ringen.', ring(() => Q.vorderansicht(), 391, 80, 30), '«Lage und Anzahl der Reihen» wäre falsch: Von der Stirnseite liegen die Reihen hintereinander. Man kann sie nicht zählen.', sb(gross('rille2'), ['kurz'])],
    };
    const T: [string, string][] = [['lange gerade Linie', 'Achse, nicht einstellbar'], ['lange gebogene Linie', 'Achse, einstellbar'], ['kurze Linie', 'Lage und Anzahl Reihen'], ['Kreis', 'Wälzelement von vorne']];
    return E([
      ['Ein Element allein sagt wenig. Überlege, <b>wo</b> es in einem ganzen Sinnbild steht und was es dort zeigt.', b],
      [X[e][0], X[e][1]],
      ['Das Tabellenbuch kennt vier Elemente. Lange Linien stehen für die Achse, kurze für die Reihen.', tafel('Die vier Elemente', T, { x2: 290 })],
      [`Darum steht die Form «${Q.ELEMENT_NAME[e]}» für: <b>${Q.ELEMENT_SINN[e]}</b>.`, tafel('Die vier Elemente', T, { x2: 290, mark: Object.keys(Q.ELEMENT_NAME).indexOf(e) })],
      [X[e][2], X[e][3]],
    ]);
  },
  la25: (p) => {
    const a = p.a as Q.Sb, n = Q.SB_REIHEN[a], b = gross(a);
    const L = a === 'axial2' || a === 'axialkug2' || a === 'schraeg2' ? 'zwei lange Linien' : 'nur eine lange Linie';
    return E([
      [gegGes('Sinnbild eines Wälzlagers', 'Anzahl Reihen von Wälzelementen'), b],
      [`Lass dich von den langen Linien nicht täuschen. Sie zeigen die Achse der Wälzelemente. Hier siehst du ${L}.`, sb(b, ['lang'])],
      ['Regel: Jeder <b>kurze Strich</b> steht für eine Reihe. Er sitzt quer auf der langen Linie, genau dort, wo die Reihe liegt.', tafel('Was zeigt was?', [['lange Linie', 'Achse des Wälzelements'], ['kurzer Strich', 'eine Reihe']], { x2: 230, mark: 1 })],
      [`Zähle nur die kurzen Striche: Es ${n > 1 ? `sind <b>${n}</b>. Das Lager hat ${n} Reihen` : 'ist <b>1</b>. Das Lager hat 1 Reihe'}.`, mitZeilen(sb(b, ['kurz']), [n > 1 ? `${n} kurze Striche = ${n} Reihen` : '1 kurzer Strich = 1 Reihe'], { resultat: true })],
      [`Kontrolle mit dem Namen: «${Q.SB_NAME[a]}». ${a === 'axialkug2' ? 'Die zwei Bögen aussen sind keine Reihen. Sie zeigen die kugeligen Gehäusescheiben.' : a === 'axial2' ? 'Zweiseitig wirkend heisst: auf jeder Seite eine Reihe, zusammen 2.' : n === 2 ? 'Das einreihige Gegenstück hätte nur einen kurzen Strich.' : 'Das zweireihige Gegenstück hätte zwei kurze Striche.'}`, sb(b, ['lang', 'kurz'])],
    ]);
  },
  la26: (p) => {
    const b: Bild = p.art === 'vereinfacht' ? gross('allg') : p.art === 'bildlich' ? () => B.lagerSchnitt(p.t) : gross(p.a);
    const T: [string, string][] = [['vereinfacht', 'nur ein Kreuz: Typ unbekannt'], ['detailliert vereinfacht', 'Linien und Striche: Typ erkennbar'], ['bildlich', 'Ringe und Wälzkörper']];
    const i = T.findIndex((x) => x[0] === p.art);
    return E([
      ['Die drei Arten unterscheiden sich darin, wie viel man vom Lager sieht. Frage: Siehst du echte Teile, Linien mit Strichen oder nur ein Kreuz?', b],
      [p.art === 'vereinfacht' ? 'Im Bild ist nur ein Quadrat mit einem Kreuz. Das Kreuz steht frei, es berührt den Rand nicht. Welcher Lagertyp es ist, sieht man nicht.' : p.art === 'bildlich' ? 'Im Bild sind Ringe schraffiert und Wälzkörper gezeichnet. Du siehst die echten Teile im Schnitt.' : 'Im Bild sind keine Ringe und keine Kugeln. Es gibt nur eine lange Linie und kurze Striche. Daraus liest man den Lagertyp.',
        p.art === 'vereinfacht' ? sb(b, ['lang', 'kurz']) : p.art === 'bildlich' ? ringeFarbig(b, p.t) : sb(b, ['lang', 'kurz'])],
      [`Vergleiche mit den drei Arten. Es ist die Darstellung <b>${p.art}</b>.`, tafel('Drei Arten der Darstellung', T, { x2: 280, mark: i })],
      [p.art === 'vereinfacht' ? '«Detailliert vereinfacht» hätte statt des Kreuzes eine lange Linie mit kurzen Strichen. So sieht das aus.' : p.art === 'bildlich' ? '«Detailliert vereinfacht» ersetzt Ringe und Wälzkörper durch Linien. So sieht das aus.' : '«Vereinfacht» wäre nur das freistehende Kreuz. Dann wüsste man nicht, welches Lager gemeint ist.', p.art === 'detailliert vereinfacht' ? gross('allg') : sb(gross('rille1'), ['lang', 'kurz'])],
    ]);
  },
  la27: (p) => {
    const f = p.f as 0 | 1 | 2 | 3, b = gross(p.a, p.opt), r = gross(p.a);
    const X: [string, string, string, string][] = [
      ['Pendelrollenlager heisst: Das Lager kann sich schief <b>einstellen</b>. Welches Zeichen steht dafür?', 'Nina hat die lange Linie gerade gezeichnet. Gerade heisst aber: nicht einstellbar.', 'Die lange Linie muss gebogen sein.', '«Zwei kurze Striche» ist hier nicht der Fehler: Das Tonnenlager ist einreihig. Ein Strich stimmt.'],
      ['Zweireihig heisst: Zwei Reihen Kugeln liegen <b>nebeneinander</b>. Welches Zeichen zeigt die Anzahl Reihen?', 'Nina hat nur einen kurzen Strich gezeichnet. Das wäre ein einreihiges Lager.', 'Es braucht zwei kurze Striche.', '«Die lange Linie muss gebogen sein» stimmt nicht: Ein Rillenkugellager kann sich nicht einstellen. Gerade ist richtig.'],
      ['Axial heisst: Die Kraft wirkt <b>längs</b> zur Welle. Wie muss dafür die lange Linie stehen?', 'Nina hat die lange Linie waagrecht gezeichnet. Waagrecht ist das Zeichen für ein Radiallager.', 'Die lange Linie muss senkrecht sein.', '«Zwei kurze Striche» ist hier nicht der Fehler: Zwei Reihen hätte erst das zweiseitig wirkende Lager.'],
      ['Vereinfacht heisst: nur ein Quadrat oder Rechteck und ein aufrechtes <b>Kreuz</b>. Wie gross darf das Kreuz sein?', 'Ninas Kreuz berührt den Umriss an allen vier Seiten. So sieht es aus wie vier Felder.', 'Das Kreuz muss frei stehen.', 'Lange und kurze Linien für Achse und Reihen fehlen zu Recht. Die gibt es nur in der detailliert vereinfachten Darstellung.'],
    ];
    const t: Teil[] = f === 1 ? ['kurz'] : f === 3 ? ['lang', 'kurz'] : ['lang'];
    return E([
      [X[f][0], b],
      [X[f][1], sb(b, t)],
      [`Der Fehler ist: <b>${X[f][2]}</b> Schau auf die Tabelle der Zeichen.`, f === 3 ? tafel('Vereinfachte Darstellung', [['Umriss', 'Quadrat oder Rechteck'], ['Kreuz', 'aufrecht und freistehend']], { mark: 1, x2: 200 }) : regel([3, 4, 1][f])],
      ['So ist es richtig gezeichnet.', marke(sb(r, t), 560, 60, true)],
      [X[f][3], sb(r, ['lang', 'kurz', 'umriss'])],
    ]);
  },
  la28: (p) => {
    const r = p.r as 0 | 1 | 2 | 3;
    const X: [string, string, string, Q.Sb, Teil[], string, B.Typ | null][] = [
      ['Die Welle steht im Lager leicht schief. Ein starres Lager würde klemmen. Also braucht es ein <b>Pendellager</b>, das sich einstellt.', 'Einstellmöglichkeit zeigt man mit einer gebogenen Linie. Sie erinnert an die kugelige Laufbahn.', 'Eine lange gebogene Linie', 'pendel2', ['lang'], '«Zwei kurze Linien» kommen beim Pendelkugellager auch vor. Es gibt aber einreihige Pendellager. Unbedingt nötig ist nur der Bogen.', 'pendelrolle'],
      ['Die Kegelrolle liegt schräg. Die Kraft geht darum schräg durch das Lager: ein Teil radial, ein Teil <b>axial</b>.', 'Die lange Linie zeigt die Achse des Wälzelements. Liegt die Rolle schräg, liegt auch die Linie schräg.', 'Eine lange schräge Linie', 'schraeg1', ['lang'], '«Eine senkrechte Linie» wäre ein reines Axiallager. Dieses Lager muss aber auch Radialkraft tragen.', 'kegel'],
      ['Hier ist nur die <b>Anzahl</b> verlangt: Zwei Reihen Wälzkörper liegen nebeneinander. Über die Richtung der Kraft steht nichts.', 'Jede Reihe bekommt einen kurzen Strich. Zwei Reihen heisst zwei Striche.', 'Zwei kurze gerade Linien', 'rille2', ['kurz'], '«Gebogen» hiesse einstellbar. Davon steht nichts im Text. Zweireihig sind auch starre Lager.', null],
      ['Die Kraft wirkt nur <b>längs</b> zur Welle. Dafür stehen im Lager zwei Scheiben quer zur Achse.', 'Die Achse des Wälzelements steht dann quer zur Welle. Im Sinnbild ist die lange Linie darum senkrecht.', 'Eine lange senkrechte Linie', 'axial1', ['lang'], '«Eine schräge Linie» hiesse: radial und axial zugleich. Hier gibt es aber nur Kraft längs.', 'axialrille'],
    ];
    const [a, c, l, s, t, n, typ] = X[r];
    return E([
      ['Das Bild zeigt nur «irgendein Wälzlager». Suche im Text das Wort, das den Lagertyp festlegt. Danach suchst du das Zeichen dazu.', gross('allg')],
      [a, typ ? (r === 0 ? stuetze(() => B.lagerSchnitt(typ), typ) : drucklinie(() => B.lagerSchnitt(typ), typ)) : tafel('Forderung aus dem Text', [['zweireihig'], ['Kraftrichtung: nicht genannt']], { mark: 0 })],
      [c, regel([3, 2, 4, 1][r])],
      [`Unbedingt vorkommen muss also: <b>${l}</b>.`, sb(gross(s), t)],
      [n, gross(s)],
    ]);
  },
  la29: () => {
    const b: Bild = () => Q.vorderansicht();
    return E([
      ['Du schaust von der Stirnseite auf das Lager, also in Richtung der Welle. Die zwei grossen Kreise sind die Ringe. Wo liegt der kleine Kreis?', b],
      ['Er liegt <b>zwischen</b> den Ringen, auf der Strichpunktlinie. Dieser Kreis heisst Teilkreis. Auf ihm sitzen alle Wälzkörper.', ring(b, 391, 80, 30)],
      ['Schau von vorne auf eine Kugel, eine Rolle und eine Nadel. Immer siehst du einen Kreis. Die Länge sieht man in dieser Richtung nicht.', tafel('Von der Stirnseite gesehen', [['Kugel', 'Kreis'], ['Zylinderrolle', 'Kreis'], ['Nadel', 'Kreis']])],
      ['Der kleine Kreis zeigt also <b>einen Wälzkörper, die Form ist beliebig</b>. Einer genügt, die anderen zeichnet man nicht.', wort(ring(b, 391, 80, 30), 560, 100, 'Wälzkörper', { fill: C.L })],
      ['Eine Schmierbohrung wäre im Aussenring gezeichnet, eine Befestigungsbohrung im Innenring. Dort ist aber nichts. Und «nur eine Kugel» stimmt nicht: Rollen sehen gleich aus.', marke(ring(b, 320, 36, 18), 320, 36, false, 9)],
    ]);
  },
  la30: (p) => {
    const T: B.Typ[] = ['rille', 'nadel', 'schraeg', 'kegel', 'axialrille', 'axialpendel'], t = T[p.i], k = p.i >> 1, b: Bild = () => B.lagerSchnitt(t);
    const BA = ['radiale Belastung', 'axiale und radiale Belastung', 'axiale Belastung'];
    const R: [string, string][] = [['radial', 'Ringe um die Achse, Bahn gerade'], ['axial und radial', 'Ringe um die Achse, Bahn schräg'], ['axial', 'Scheiben quer zur Achse']];
    const N2: Record<string, string> = {
      rille: 'Achtung: Das Rillenkugellager hält auch wenig Axialkraft. Im Tabellenbuch steht es trotzdem im Ast «radiale Belastung», denn das ist seine Hauptaufgabe.',
      nadel: '«Axiale und radiale Belastung» wäre falsch: Der glatte Innenring rutscht längs weg. Axial geht gar nichts.',
      schraeg: '«Radiale Belastung» wäre zu wenig: Die schräge Drucklinie fängt auch einen grossen Teil Axialkraft auf.',
      kegel: '«Radiale Belastung» wäre zu wenig: Die schräge Rolle fängt auch grosse Axialkräfte auf.',
      axialrille: '«Axiale und radiale Belastung» wäre falsch: Quer zur Achse stützen die Scheiben nicht.',
      axialpendel: 'Achtung: Wegen der schrägen Rollen geht auch wenig Radialkraft. Im Tabellenbuch steht das Lager trotzdem im Ast «axiale Belastung».',
    };
    return E([
      ['Der Baum im Tabellenbuch hat drei Äste. Er fragt: Aus welcher Richtung kommt die <b>Hauptbelastung</b>? Schau dafür auf die Lage der Ringe.', b],
      [RINGSATZ[t], ringeFarbig(b, t)],
      ['Die Drucklinie zeigt den Weg der Kraft. Quer zur Achse heisst radial, schräg heisst beides, längs heisst axial.', drucklinie(b, t)],
      [`Das Lager steht im Ast <b>${BA[k]}</b>.`, tafel('Einteilung nach Belastungsart', R, { x2: 210, mark: k })],
      [N2[t], mitPfeilen(t, 'ra', true)],
    ]);
  },
  la31: (p) => {
    const X: [string, string, number[], string, string][] = [
      ['pendelkugel', '«Fluchtungsfehler» heisst: Welle und Gehäuse stehen leicht schief zueinander. Das Lager muss sich einstellen können.', [0], 'Einstellen können sich nur Pendellager, denn ihre Laufbahn ist kugelig.', 'Das Rillenkugellager ist starr. Bei schiefer Welle klemmen die Kugeln in der Rille.'],
      ['axialrille', '«Sehr hohe Axialkräfte» heisst: Schub längs der Welle. Bohrspindel und Reitstockspitze drücken genau so.', [0, 1], 'Radial steht ein leerer Kreis, axial ein gut gefüllter. Es trägt also nur längs.', 'Das Axial-Zylinderrollenlager trägt axial sogar sehr gut. Es dreht aber schlechter und wird für steife Lagerungen gebraucht.'],
      ['axialpendel', '«Winkelbeweglich» heisst: Es stellt sich ein. «Drucklager» heisst: Es fängt Schub längs der Welle auf.', [1], 'Winkelbeweglich verlangt ein Pendellager, Drucklager verlangt axial. Beides steckt im Namen.', 'Das Axial-Zylinderrollenlager trägt auch sehr viel Schub. Es ist aber steif und verträgt keine schiefe Welle.'],
      ['zylN', '«Sehr grosse radiale Kräfte» heisst: Kraft quer zur Welle. Walzen drücken genau so auf ihre Lager.', [0, 1], 'Radial ist der Kreis ganz schwarz, axial ist er leer. Es trägt also nur quer.', 'Form NUP kann dank einer Bordscheibe auch axial etwas aufnehmen. Hier ist der axiale Kreis aber leer.'],
      ['nadel', '«Geringer Einbauraum» heisst: Das Lager muss flach sein. Trotzdem soll es viel tragen.', [0, 3], 'Flach und stark geht nur mit vielen dünnen, langen Rollen. Das sind Nadeln.', 'Das Zylinderrollenlager Form N trägt radial gleich gut. Seine Rollen sind aber dicker, es braucht mehr Platz.'],
      ['kegel', '«Paarweiser Einbau» heisst: Ein Lager allein hält axial nur eine Richtung. Radlager brauchen radial und axial viel.', [0, 1], 'Radial und axial sind beide Kreise ganz schwarz. Das hat in der Tabelle nur eine Zeile.', 'Das Schrägkugellager baut man auch paarweise ein. Es trägt radial und axial aber nur gut, nicht sehr gut.'],
      ['rille', '«Universallager» heisst: Es passt fast überall, ohne in einer Richtung besonders viel zu tragen.', [2, 4], 'Drehzahl und leiser Lauf sind sehr gut, der Rest ist gut bis normal. Das passt zu einem Allrounder.', 'Das Pendelkugellager ist ein Spezialist für schiefe Wellen. Es läuft weniger leise.'],
      ['vierpunkt', '«Geringster Platzbedarf» meint die Breite: Ein Lager ersetzt zwei. Es hält axial in beide Richtungen.', [1], 'Die Kugel berührt die Ringe an vier Punkten. Darum hält eine einzige Reihe Schub von links und rechts.', 'Das zweireihige Schrägkugellager kann das auch. Es braucht dafür zwei Kugelreihen und ist breiter.'],
    ];
    const [id, was, j, war, ni] = X[p.i], z = Q.ZEILE(id), b = tab(z, ['gesucht ?']);
    return E([
      ['Lies die Anwendung und suche das Stichwort, das den Lagertyp verrät: Kraftrichtung, Platz oder Bewegung.', b],
      [was, tafel('Stichwort', [[`«${z.anw.split(', ')[0]}»`]], { mark: 0 })],
      [`Vergleiche mit den Kreisen: ${j.map((k) => `${Q.SPALTEN[k]} ist «${Q.STUFE_WORT[z.e[k]]}»`).join(', ')}.`, tz(b, ...j)],
      [`${war} Gemeint ist das <b>${nm(z)}</b>.`, tz(tab(z), ...j)],
      [`Naheliegend, aber falsch: ${ni}`, tab(z)],
    ]);
  },
  la32: (p) => {
    const z = Q.ZEILE(p.id), st = z.e[p.j], n = z.fn?.[p.j], b: Bild = () => Q.eignungTabelle([{ name: z.kurz, e: z.e, fn: z.fn }], { mark: p.j, legende: true });
    const viertel = ['gar nichts', 'ein Viertel', 'die Hälfte', 'drei Viertel', 'der ganze Kreis'][st];
    const T = ([4, 3, 2, 1, 0] as Q.Stufe[]).map((x) => [Q.STUFE_WORT[x], ['Kreis leer', 'ein Viertel schwarz', 'halb schwarz', 'drei Viertel schwarz', 'ganz schwarz'][x]] as [string, string]);
    const ne = (st === 4 ? 3 : st === 0 ? 1 : st + 1) as Q.Stufe;
    return E([
      [`Gefragt ist nur <b>eine</b> Eigenschaft: «${Q.SPALTEN[p.j]}». Suche zuerst diese Zeile. Die anderen Kreise ignorierst du.`, b],
      [`Schau den Kreis dieser Zeile an: Schwarz ist ${viertel}.`, ring(tz(b, p.j), 515, 103 + p.j * 50, 26)],
      ['Regel: Je mehr vom Kreis schwarz ist, desto besser eignet sich das Lager. Es gibt fünf Stufen in Vierteln.', tafel('Eignungsstufen', T, { mark: 4 - st })],
      [`${viertel[0].toUpperCase()}${viertel.slice(1)} schwarz heisst: <b>${Q.STUFE_WORT[st]}</b>.${n ? ` Dazu steht die Fussnote ${n}): ${Q.FUSSNOTE[n]}.` : ''}`, mitZeilen(tz(b, p.j), [`${Q.SPALTEN[p.j]}: ${Q.STUFE_WORT[st]}`], { resultat: true })],
      [`«${Q.STUFE_WORT[ne][0].toUpperCase()}${Q.STUFE_WORT[ne].slice(1)}» wäre ${ne > st ? 'ein Viertel mehr' : 'ein Viertel weniger'} schwarz. Zähle die Viertel genau, von oben im Uhrzeigersinn.`, tafel('Eignungsstufen', T, { mark: 4 - ne })],
    ]);
  },
  la33: (p) => {
    const PR: { id: string; e: (Q.Stufe | null)[]; ne: string }[] = [
      { id: 'kegel', e: [4, 4, null, null, null], ne: 'schraeg1' }, { id: 'axialzyl', e: [0, 4, null, null, null], ne: 'axialpendel' }, { id: 'zylN', e: [4, 0, 4, null, null], ne: 'nadel' },
      { id: 'rille', e: [null, null, 4, null, 4], ne: 'schraeg1' }, { id: 'nadel', e: [null, 0, null, 4, null], ne: 'zylN' }, { id: 'axialpendel', e: [1, 4, null, null, null], ne: 'axialzyl' },
    ];
    const q = PR[p.i], z = Q.ZEILE(q.id), ne = Q.ZEILE(q.ne), b: Bild = () => Q.eignungTabelle([{ name: ['gesucht'], e: q.e }], { legende: true });
    const f = q.e.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0), [f1, f2] = f;
    const passt = (n: number) => Q.TABELLE.filter((x) => f.slice(0, n).every((i) => x.e[i] === q.e[i]));
    const bes = f.find((i) => ne.e[i] !== q.e[i])!;
    const li = (n: number) => passt(n).map((x) => [kurzform(x)] as [string]).slice(0, 7);
    return E([
      [`Übersetze den Text in Kreise. Verlangt sind: ${f.map((i) => `${Q.SPALTEN[i]} ${ZCH[q.e[i]!]}`).join(', ')}. Leere Felder sind egal.`, tz(b, ...f)],
      [`Filtere Schritt für Schritt. Erste Bedingung: ${Q.SPALTEN[f1]} ${ZCH[q.e[f1]!]}. In der Tabelle bleiben ${passt(1).length} Lager übrig.`, tafel(`${Q.SPALTEN[f1]}: ${Q.STUFE_WORT[q.e[f1]!]}`, li(1))],
      [`Zweite Bedingung: ${Q.SPALTEN[f2]} ${ZCH[q.e[f2]!]}. ${passt(2).length > 1 ? `Es bleiben ${passt(2).length} Lager. Die dritte Bedingung (${Q.SPALTEN[f[2]]} ${ZCH[q.e[f[2]]!]}) lässt eines übrig.` : 'Jetzt bleibt nur noch eines.'}`, tafel(`dazu ${Q.SPALTEN[f2]}: ${Q.STUFE_WORT[q.e[f2]!]}`, li(1), { mark: li(1).findIndex((x) => x[0] === kurzform(z)) })],
      [`Es passt nur das <b>${nm(z)}</b>. Vergleiche alle verlangten Kreise.`, tz(() => Q.eignungTabelle([{ name: ['gesucht'], e: q.e }, { name: z.kurz, e: z.e }], { legende: true }), ...f)],
      [`Das ${nm(ne)} ist nahe daran. Bei «${Q.SPALTEN[bes]}» hat es aber ${ZCH[ne.e[bes]]} statt ${ZCH[q.e[bes]!]}.`, tz(() => Q.eignungTabelle([{ name: ['gesucht'], e: q.e }, { name: ne.kurz, e: ne.e }], { legende: true }), bes)],
    ]);
  },
  la34: (p) => {
    const b: Bild = () => Q.wellenSitz(p.d), alle = [p.ok, ...p.falsch].map((id: string) => Q.ZEILE(id)).sort((x, y) => x.name.localeCompare(y.name));
    const B2 = (z: Q.Zeile) => `${String(z.d[0]).replace('.', ',')} … ${z.d[1]}`, ok = Q.ZEILE(p.ok), rein = (z: Q.Zeile) => p.d >= z.d[0] && p.d <= z.d[1];
    const T = alle.map((z) => [kurzform(z), `${B2(z)} mm`] as [string, string]), nf = alle.filter((z) => !rein(z)).sort((x, y) => Math.min(Math.abs(x.d[0] - p.d), Math.abs(x.d[1] - p.d)) - Math.min(Math.abs(y.d[0] - p.d), Math.abs(y.d[1] - p.d)))[0];
    return E([
      [`Der Innenring sitzt auf der Welle. Darum ist der Wellendurchmesser gleich dem Innen-Ø des Lagers: <l>d = ${p.d} mm</l>.`, ring(b, 226, 112, 46, 22)],
      ['Die Spalte «Innen-Ø d» nennt für jede Bauart den kleinsten und den grössten Wert. Hier die vier Antworten.', tafel('Innen-Ø d laut Tabelle', T, { x2: 330 })],
      [`Prüfe bei jeder Zeile: Ist ${p.d} mindestens so gross wie die erste Zahl und höchstens so gross wie die zweite?`, tafel('Innen-Ø d laut Tabelle', T, { x2: 330, haken: alle.map(rein) })],
      [`Es passt das <b>${ok.name}</b>: ${B2(ok)} mm. ${p.d} mm liegt darin.`, tafel('Innen-Ø d laut Tabelle', T, { x2: 330, haken: alle.map(rein), mark: alle.indexOf(ok) })],
      [`Am knappsten daneben liegt das ${nf.name}: ${B2(nf)} mm. ${p.d} mm ist ${p.d < nf.d[0] ? `kleiner als ${String(nf.d[0]).replace('.', ',')} mm` : `grösser als ${nf.d[1]} mm`}.`, tafel('Innen-Ø d laut Tabelle', T, { x2: 330, haken: alle.map(rein), mark: alle.indexOf(nf) })],
    ]);
  },
  la35: (p) => {
    const F = ['Ein einreihiges', 'Das Nadellager', 'Das Zylinderrollenlager', 'Das Axial-Rillen', 'Das Kegelrollenlager'].findIndex((x) => p.f.startsWith(x));
    const zz = p.zeilen.map((id: string) => Q.ZEILE(id)) as Q.Zeile[], b: Bild = () => Q.eignungTabelle(zz.map((z) => ({ name: z.kurz, e: z.e, fn: z.fn })), { legende: true });
    const X: [string, number[], string][] = [
      ['Die Kreise allein genügen hier nicht. Beachte die Fussnoten: Bei «hohe Drehzahl» und «hohe Belastbarkeit» steht «bei paarweisem Einbau».', [2, 3], 'Ein Lager allein hält axial nur eine Richtung. Darum baut man zwei gegeneinander ein.'],
      ['Schau beim Nadellager auf «hohe Drehzahl»: Nur ein Viertel ist schwarz, also «eingeschränkt».', [2], 'Ganz schwarz ist beim Nadellager die Belastbarkeit. Bei hoher Drehzahl ist das Zylinderrollenlager Form N sehr gut.'],
      ['Schau bei Form N auf «Axialbelastung»: Der Kreis ist leer, also «nicht geeignet».', [1], 'Erst Form NUP hat eine Bordscheibe. Darum ist dort der Kreis halb schwarz.'],
      ['Schau beim Axial-Rillenkugellager auf «Radialbelastung»: Der Kreis ist leer, also «nicht geeignet».', [0], 'Die Scheiben stehen quer zur Achse. Quer dazu stützen sie nichts.'],
      ['Schau beim Kegelrollenlager auf «geräuscharmer Lauf»: Nur ein Viertel ist schwarz, also «eingeschränkt».', [4], 'Sehr leise läuft das Rillenkugellager. Dort ist der Kreis ganz schwarz.'],
    ];
    return E([
      ['Drei Aussagen stimmen, eine nicht. Prüfe jede Aussage gleich: Welches Lager? Welche Eigenschaft? Dann den Kreis suchen.', b],
      [X[F][0], tz(b, ...X[F][1])],
      [`Falsch ist darum: <b>«${p.f}»</b>`, tafel('Aussage gegen Tabelle', [['Tabelle sagt', p.warum.length > 40 ? ['nur paarweise', 'Drehzahl eingeschränkt', 'Form N axial nicht geeignet', 'radial nicht geeignet', 'leiser Lauf eingeschränkt'][F] : ['nur paarweise', 'Drehzahl eingeschränkt', 'Form N axial nicht geeignet', 'radial nicht geeignet', 'leiser Lauf eingeschränkt'][F]]], { mark: 0, haken: [false], x2: 210 })],
      [X[F][2], tz(b, ...X[F][1])],
      [`Zum Vergleich eine Aussage, die stimmt: «${p.richtige[0]}» Auch sie prüfst du am Kreis oder an der Spalte «Anwendung».`, tafel('Stufen der Tabelle', [['sehr gut', 'ganz schwarz'], ['gut', 'drei Viertel'], ['normal', 'halb'], ['eingeschränkt', 'ein Viertel'], ['nicht geeignet', 'leer']])],
    ]);
  },
  la36: (p) => {
    const z = Q.ZEILE(p.id), k = z.kugel, b = tab(z);
    const X: Record<string, [string, B.Typ | null, string]> = {
      rille: ['Im Namen steckt «kugel».', 'rille', 'Kugel in zwei Rillen'], pendelkugel: ['Im Namen steckt «kugel».', null, 'zwei Reihen Kugeln'], schraeg1: ['Im Namen steckt «kugel».', 'schraeg', 'eine Reihe Kugeln'],
      schraeg2: ['Im Namen steckt «kugel».', null, 'zwei Reihen Kugeln'], axialrille: ['Im Namen steckt «kugel».', 'axialrille', 'Kugeln zwischen zwei Scheiben'],
      vierpunkt: ['Der Name verrät nur: vier Berührungspunkte. Punkte gibt es nur bei einer Kugel.', null, 'Kugel berührt an vier Punkten'],
      zylN: ['Im Namen steckt «rollen».', 'zylinder', 'Zylinderrollen'], zylNUP: ['Im Namen steckt «rollen».', null, 'Zylinderrollen'],
      nadel: ['Der Name nennt eine Nadel. Eine Nadel ist eine lange, dünne Rolle.', 'nadel', 'Nadeln'], kegel: ['Im Namen steckt «rollen».', 'kegel', 'Kegelrollen'],
      axialzyl: ['Im Namen steckt «rollen».', null, 'Zylinderrollen zwischen Scheiben'], axialpendel: ['Im Namen steckt «rollen».', 'axialpendel', 'Tonnenrollen'],
    };
    const [n, t, w] = X[p.id];
    return E([
      ['Die Tabelle ist nach dem <b>Wälzkörper</b> geteilt, nicht nach der Kraftrichtung. Frage also: Was rollt in diesem Lager?', b],
      [`${n} Es rollen: ${w}.`, t ? koerper(() => B.lagerSchnitt(t), t) : tafel(kurzform(z), [['es rollen', w]], { x2: 190 })],
      ['Eine Kugel berührt die Bahn in einem Punkt. Eine Rolle berührt sie auf einer Linie. Darum trägt die Rolle mehr, die Kugel dreht leichter.', tafel('Berührung', [['Kugel', 'Punkt: schnell, weniger Last'], ['Rolle', 'Linie: mehr Last']], { mark: k ? 0 : 1, x2: 160 })],
      [`Das ${nm(z)} steht darum im Teil <b>${k ? 'Kugellager' : 'Rollenlager'}</b>.`, mitZeilen(b, [`Teil: ${k ? 'Kugellager' : 'Rollenlager'}`], { resultat: true })],
      ['Gleitlager kommen in dieser Tabelle nicht vor. Dort gleitet die Welle in einer Buchse, es rollt nichts.', tafel('Drei Familien', [['Kugellager', 'Kugeln'], ['Rollenlager', 'Zylinder, Nadel, Kegel, Tonne'], ['Gleitlager', 'kein Wälzkörper']], { mark: k ? 0 : 1 })],
    ]);
  },
  la73: (p) => {
    const ns = p.a === 'nadelSchraeg', b: Bild = () => N.kombiSinnbild(p.a);
    return E([
      ['Ein kombiniertes Lager besteht aus zwei Lagern in einem Gehäuse. Teile das Sinnbild darum in zwei Hälften und lies jede für sich.', b],
      [ns ? 'Linker Teil: Die lange Linie liegt waagrecht, der Umriss ist flach und breit. Das ist ein <b>Radial-Nadellager</b>.' : 'Rechter Teil: Die lange Linie liegt waagrecht, der Umriss ist flach. Das ist ein <b>Radial-Nadellager</b>.', ns ? ring(b, 266, 78, 82, 30) : ring(b, 392, 140, 88, 26)],
      [ns ? 'Rechter Teil: Die lange Linie ist gerade und steht schräg. Das ist ein <b>Schrägkugellager</b>.' : 'Linker Teil: Die lange Linie steht senkrecht und ist gerade. Das ist ein <b>Axial-Kugellager</b>.', ns ? ring(b, 396, 93, 58, 32) : ring(b, 220, 105, 36, 60)],
      [`a) Zusammen: <b>${ns ? 'Kombiniertes Radial-Nadellager mit Schrägkugellager' : 'Kombiniertes Axial-Kugellager mit Radial-Nadellager'}</b>.`, b],
      [`a) Ein ${ns ? 'Rillenkugellager hätte eine waagrechte Linie' : 'Pendellager hätte eine gebogene Linie'}. Hier ist sie ${ns ? 'schräg' : 'gerade'}.`, regel(ns ? 2 : 1)],
      [`b) Die Axialkraft fängt nur eine Linie auf, die nicht parallel zur Welle liegt: <b>${ns ? 'Der Teil mit der schrägen langen Linie' : 'Der Teil mit der senkrechten langen Linie'}</b>.`, ns ? wort(ring(b, 396, 93, 58, 32), 396, 180, 'axial', { fill: C.F }) : wort(ring(b, 220, 105, 36, 60), 110, 105, 'axial', { fill: C.F })],
      ['b) Der waagrechte Teil trägt nur radial. Nadeln rollen auf einer glatten Bahn. Längs würde die Welle darin durchrutschen.', ns ? wort(ring(b, 266, 78, 82, 30), 266, 180, 'nur radial', { fill: C.F }) : wort(ring(b, 392, 140, 88, 26), 392, 90, 'nur radial', { fill: C.F })],
    ]);
  },
};
export { KRAFTSATZ };
