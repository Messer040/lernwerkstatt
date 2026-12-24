// Aufgaben zum Kapitel Dämpfungselemente, nach Machine World Kap. 4.9 (Seiten von Elias, 10.12.2026). Eigene Worte und Bilder.
import { task, type Task } from '../../../core/types';
import { f, eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, RF, sauber, W } from '../hilfe';
import * as B from './bilder';
import type { Anord, App, Art, Kenn, VArt } from './bilder';
import { kupplungsbild } from '../kupplungen/bilder';

const MW = 'nach Machine World, Aufgabe ';
const PI = Math.PI;

const ARTEN: Record<Art, { name: string; wie: string; falsch: string; bsp: string[] }> = {
  gummi: { name: 'gummielastisch', wie: 'Innere Reibung im verformten Werkstoff', falsch: 'Das gilt für ein gummielastisches Element. Dafür muss ein Gummikörper verformt werden.', bsp: ['Sohle eines Laufschuhs', 'Motorlager im Auto'] },
  luft: { name: 'pneumatisch', wie: 'Ein eingeschlossenes Gas wird verdichtet', falsch: 'Das gilt für ein pneumatisches Element. Dafür braucht es eine geschlossene Gaskammer.', bsp: ['Sitz eines Lastwagenfahrers', 'Luftfeder im Bus'] },
  oel: { name: 'hydraulisch', wie: 'Öl strömt durch enge Bohrungen', falsch: 'Das gilt für ein hydraulisches Element. Dafür braucht es einen Kolben in Öl.', bsp: ['Stossdämpfer am Motorrad', 'Stossdämpfer im Auto'] },
};
const AK = ['gummi', 'luft', 'oel'] as const;

// 4.9.1
const FKT = {
  S: ['Dämpfen von Schwingungen', 'Dabei läuft oder vibriert eine Maschine dauernd, und das Element hält die Schwingung von der Umgebung fern.'],
  D: ['Elastisches Bindeglied', 'Ein Bindeglied verbindet zwei Teile und gibt Kraft oder Drehmoment nachgiebig weiter.'],
  A: ['Federnder Anschlag', 'Ein Anschlag wird nur am Ende einer Bewegung getroffen und fängt den Stoss auf.'],
} as const;
type Fk = keyof typeof FKT;
const BEISPIELE: [string, Fk][] = [
  ['Gummifüsse unter einer Waschmaschine', 'S'], ['Gummilager unter einem Verbrennungsmotor', 'S'], ['Matte unter einem Kompressor', 'S'],
  ['Gummikupplung zwischen Motor und Pumpe', 'D'], ['Gummigelenk in einer Gelenkwelle', 'D'], ['Torsionselement mit Gummisträngen im Arm eines Kettenspanners', 'D'],
  ['Puffer am Ende einer Kranbahn', 'A'], ['Gummipuffer an einem Türstopper', 'A'], ['Puffer am Eisenbahnwagen', 'A'],
];

// 4.9.3
const ANORD: Record<Anord, { typ: number; text: string }> = {
  kloetze: { typ: 0, text: 'Die Klötze werden gedrückt. Zwischen ihnen ist Luft, dort können sie ausbauchen.' },
  ringdruck: { typ: 0, text: 'Die Hülse steht hoch. Unter der Last wird der schräge Gummi zusammengeschoben: Druck und Schub. Oben und unten hat er Platz.' },
  schub: { typ: 0, text: 'Die mittlere Platte schiebt sich zwischen den Gummiblöcken nach unten: reiner Schub. Oben und unten sind die Blöcke frei.' },
  schraubegut: { typ: 0, text: 'Das bewegte Blech liegt oben, unten und in der Bohrung in Gummi. Es berührt weder Schraube noch Hülse.' },
  ringzug: { typ: 1, text: 'Die Hülse sitzt tief. Die Last schiebt sie weiter nach unten, weg vom oberen Rand des Aussenrohrs. Der schräge Gummi wird in die Länge gezogen.' },
  zug: { typ: 1, text: 'Die Last hängt am Gummi und zieht ihn auseinander. Kleine Risse öffnen sich, und die Klebefläche löst sich.' },
  topf: { typ: 2, text: 'Der Gummi füllt den Topf ganz aus. Er kann kaum ausweichen und wird darum sehr hart.' },
  schraube: { typ: 3, text: 'Kopf und Mutter liegen direkt auf den Metallteilen. Die Schraube leitet die Schwingung am Gummi vorbei.' },
  };
const BEFUND: [string, string][] = [
  ['richtig eingebaut', 'Prüfe nochmals: Wird der Gummi gedrückt oder geschoben, hat er Platz, und berührt kein Metall das andere?'],
  ['falsch: Gummi auf Zug beansprucht', 'Zug heisst: Die Last zieht den Gummi in die Länge. Das geschieht hier nicht.'],
  ['falsch: Gummi ganz eingeschlossen', 'Hier hat der Gummi freie Flächen und kann sich verformen.'],
  ['falsch: Gummi starr überbrückt', 'Hier gibt es keine Verbindung von Metall zu Metall, die am Gummi vorbeiführt.'],
];
const GUT: Anord[] = ['kloetze', 'ringdruck', 'schub', 'schraubegut'], SCHLECHT: Anord[] = ['ringzug', 'zug', 'topf', 'schraube'];

// 4.9.5
const APPS: Record<App, { titel: string; text: string; r: [string, string]; grund: string; auch: string }> = {
  kuehler: { titel: 'Autokühler', text: 'Der Kühler steht unten auf Gummifüssen. Auch seitlich sitzt Gummi zwischen Kühler und Rahmen.', r: ['Schwingungsdämpfung', ''], grund: 'Motor und Strasse rütteln am Rahmen. Der Gummi hält das vom dünnwandigen Kühler fern.', auch: 'Nebenbei klappert nichts (Geräuschdämpfung).' },
  motor: { titel: 'Elektromotor', text: 'Der Motor steht mit Gummielementen auf dem Boden.', r: ['Schwingungsdämpfung', ''], grund: 'Eine kleine Unwucht des Läufers erzeugt Schwingungen. Sie gehen nicht in den Boden.', auch: 'Nebenbei wird der Körperschall kleiner (Geräuschdämpfung).' },
  fuss: { titel: 'Maschinenfuss', text: 'Auf dem einstellbaren Fuss steht eine Werkzeugmaschine.', r: ['Schwingungsdämpfung', ''], grund: 'Der Gummi trennt Maschine und Boden. Mit der Schraube richtet man die Maschine aus.', auch: 'Nebenbei wird weniger Lärm in den Boden geleitet.' },
  aufhaengung: { titel: 'Apparate-Aufhängung', text: 'Ein Apparat mit laufendem Motor hängt mit zwei Gummilagern an der Wand. Die Lager sind auf den Schwerpunkt S gerichtet.', r: ['Schwingungsdämpfung', ''], grund: 'Der Motor vibriert. Die Lager halten die Schwingung von der Wand fern.', auch: 'Nebenbei überträgt die Wand weniger Lärm (Geräuschdämpfung).' },
  puffer: { titel: 'Gummikörper an einer Maschine', text: 'Ein Maschinenteil fährt am Ende seines Wegs auf den Gummi.', r: ['Anschlag, Puffer', ''], grund: 'Der Gummi fängt den Stoss am Ende der Bewegung auf.', auch: 'Metall trifft nicht auf Metall. Das ist auch leiser.' },
  spann: { titel: 'Ketten-Spannelement', text: 'Das innere Vierkantrohr ist festgeschraubt. Der Arm mit der Spannrolle sitzt am äusseren Rohr. In den vier Ecken liegen Gummistränge.', r: ['Drehmoment elastisch übertragen', ''], grund: 'Verdreht man die Rohre gegeneinander, werden die Gummistränge gequetscht. Sie drehen den Arm zurück und halten die Kette gespannt.', auch: 'Nebenbei dämpft das Element die Schwingungen der Kette.' },
};
const F_ANSCHLAG: [string, string] = ['Anschlag, Puffer', 'Ein Anschlag wird nur am Ende einer Bewegung getroffen. Hier ist der Gummi dauernd eingespannt.'];
const F_DREH: [string, string] = ['Drehmoment elastisch übertragen', 'Hier wird kein Drehmoment von einem Teil auf ein anderes übertragen.'];
const F_SCHW: [string, string] = ['Schwingungsdämpfung', 'Es gibt hier keine dauernde Schwingung. Es geht um einen einzelnen Stoss.'];

const KENN: Record<Kenn, { name: string; merk: string }> = {
  ind: { name: 'Industrie-Stossdämpfer', merk: 'Die Kraft ist über fast den ganzen Hub gleich gross.' },
  pneu: { name: 'pneumatische Dämpfung', merk: 'Die Kraft ist am Anfang klein und steigt gegen das Ende immer stärker.' },
  hyd: { name: 'hydraulischer Bremszylinder', merk: 'Die Kraft ist am Anfang sehr gross und fällt dann ab.' },
};
const KK = ['ind', 'pneu', 'hyd'] as const;

const IND_TIPP = ['Feder: Draht als Kreise.', 'Stange: nicht schraffiert.', 'Schraube: oben am Gehäuse.', 'Ventil: eine Kugel.', 'Kolben: bewegt sich im Rohr.', 'Bohrungen: quer durch die Rohrwand.', 'Rohr: darin läuft der Kolben.', 'Speicher: Ringraum ganz aussen.', 'Kappe: wird vom Schlitten getroffen.'];

const V_TEXT: Record<VArt, string> = {
  wurzel: '',
  konst: 'Hier bremst der Dämpfer fast nicht. Am Ende schlägt der Kolben ungebremst an.',
  steigt: 'Hier wird der Kolben schneller. Er soll aber bremsen.',
  kriecht: 'So fällt v bei einer Drossel, die immer gleich gross bleibt: am Anfang ein harter Schlag, danach kriecht der Kolben.',
};

const LISTE: Task[] = [
  // ---------- Grundlagen ----------
  task({
    id: 'dm1', karte: 'grund', stufe: 1, familie: 'bild', title: 'Dämpfungsart erkennen', src: 'nach Machine World, 4.9.1 Einteilung',
    gen: () => ({ a: pick(AK), i: pick([0, 1]), o: ord(3, 3, 3) }),
    draw: (p) => B.arten(p.a),
    text: () => 'Das Bild zeigt ein Dämpfungselement im Schnitt. Die obere Seite schwingt auf und ab.',
    asks: (p) => {
      const r = ARTEN[p.a], x = AK.filter((a) => a !== p.a);
      return [
        W('a) Dämpfungsart', p.o[0], r.name, x.map((a) => [ARTEN[a].name, ARTEN[a].falsch] as [string, string])),
        W('b) So wird gedämpft', p.o[1], r.wie, x.map((a) => [ARTEN[a].wie, ARTEN[a].falsch] as [string, string])),
        W('c) Passendes Beispiel', p.o[2], r.bsp[p.i], x.map((a) => [ARTEN[a].bsp[p.i], `Das ist ein Beispiel für ${ARTEN[a].name}.`] as [string, string])),
      ];
    },
    tipps: () => ['Dunkel mit Kreuzschraffur = Gummi, hellblau = Luft, gelb = Öl.', 'Frage dich: Was wird verformt, verdichtet oder verdrängt?', 'Gummi reibt innen, Luft wird verdichtet, Öl strömt durch Bohrungen.'],
    loesung: (p) => [`a) ${ARTEN[p.a].name}, b) ${ARTEN[p.a].wie}.`, `c) Beispiele: ${ARTEN[p.a].bsp.join(', ')}.`, 'Man kann auch zwei oder drei Arten kombinieren, z. B. Öl und Gas im hydropneumatischen Stossdämpfer.'],
  }),
  task({
    id: 'dm2', karte: 'grund', stufe: 1, familie: 'begruenden', title: 'Wozu wird hier gedämpft?', src: MW + '4.9.1',
    gen: () => { const j = ord(3, 3, 3); return { x: ord(3)[0].map((k, i) => 3 * k + j[i][0]), o: ord(3, 3, 3) }; },
    text: () => 'Dämpfungselemente haben drei Aufgaben. Ordne jedem Beispiel die Hauptaufgabe zu.',
    asks: (p) => p.x.map((i, n) => {
      const [b, k] = BEISPIELE[i];
      return W(`${'abc'[n]}) ${b}`, p.o[n], FKT[k][0], (Object.keys(FKT) as Fk[]).filter((y) => y !== k).map((y) => [FKT[y][0], FKT[y][1] + ' Das passt hier nicht.'] as [string, string]));
    }),
    tipps: () => ['Schwingung: Die Maschine läuft dauernd und vibriert.', 'Bindeglied: verbindet zwei Teile und überträgt Kraft oder Drehmoment.', 'Anschlag: fängt einen Stoss am Ende eines Wegs auf.'],
    loesung: (p) => [...p.x.map((i, n) => `${'abc'[n]}) ${BEISPIELE[i][0]}: ${FKT[BEISPIELE[i][1]][0]}.`), ...(Object.keys(FKT) as Fk[]).map((k) => `${FKT[k][0]}: z. B. ${BEISPIELE.filter((b) => b[1] === k).map((b) => b[0]).join(', ')}.`)],
  }),
  task({
    id: 'dm3', karte: 'grund', stufe: 2, familie: 'bild', title: 'Stahlfeder oder Gummi?', src: MW + '4.9.2',
    gen: () => ({ oben: Math.random() < 0.5, st: pick([0.86, 0.89, 0.92]), gu: pick([0.42, 0.48, 0.54]), o: ord(4) }),
    draw: (p) => (p.oben ? B.schwingungen(p.st, p.gu) : B.schwingungen(p.gu, p.st)),
    text: () => 'Eine Masse hängt einmal an einer Stahlfeder und einmal an einem Gummielement. Beide werden gleich weit ausgelenkt und losgelassen. Die Diagramme zeigen den Ausschlag y über der Zeit t.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Zur Stahlfeder gehört', opts: ['Diagramm A', 'Diagramm B'], a: p.oben ? 0 : 1, why: [0, 1].map((i) => ((i === 0) === p.oben ? undefined : 'Hier klingt die Schwingung schnell ab. Das passt zum Gummi.')) },
      W('b) Warum klingt die Schwingung am Gummi anders ab?', p.o[0], 'Gummi hat eine grosse innere Reibung', [
        ['Gummi hat eine viel kleinere Masse', 'Es schwingt vor allem die angehängte Masse, und die ist bei beiden gleich.'],
        ['Gummi hat eine gerade Kennlinie', 'Die Kennlinie von Gummi ist progressiv. Sie sagt auch nichts über die Reibung.'],
        ['Gummi speichert die Energie länger', 'Gummi verliert die Energie schneller. Sie wird zu Wärme.'],
      ]),
    ],
    tipps: () => ['Die gestrichelte Linie ist die Hüllkurve. Sie zeigt, wie schnell die Ausschläge kleiner werden.', 'Im Stahl reibt fast nichts. Im Gummi reiben lange Molekülketten aneinander.', 'Viel Reibung heisst: Die Schwingung ist schnell vorbei.'],
    loesung: (p) => [`a) Stahlfeder: Diagramm ${p.oben ? 'A' : 'B'}. Die Schwingung klingt langsam ab. Gummi: Diagramm ${p.oben ? 'B' : 'A'}.`, 'b) Im Gummi ist die innere Reibung gross. Sie macht aus Bewegungsenergie Wärme. Der Ausschlag wird schnell kleiner.', 'Darum ist Gummi ein Dämpfungselement und eine Stahlfeder vor allem ein Energiespeicher.'],
  }),
  task({
    id: 'dm4', karte: 'grund', stufe: 2, familie: 'rechnen', title: 'Wie schnell klingt die Schwingung ab?', src: 'Kreativ · Rechnen',
    gen: () => ({ q: pick([0.5, 0.6, 0.7, 0.8]), A: pick([8, 10, 12, 15, 20]), n: pick([3, 4]) }),
    draw: (p) => B.amplituden(p.q),
    text: (p) => `Eine Maschine auf Gummifüssen schwingt nach einem Stoss. Der erste Ausschlag ist ${l('A_0 = ' + p.A + ' mm')}. Nach jeder vollen Schwingung ist der Ausschlag noch ${fmt(p.q * 100)} % des vorherigen. a) Wie gross ist der Ausschlag nach ${p.n} Schwingungen? b) Nach wie vielen ganzen Schwingungen liegt er zum ersten Mal unter ${fmt(p.A / 10, 1)} mm?`,
    asks: (p) => [{ k: `a) A_${p.n}`, unit: 'mm', v: p.A * p.q ** p.n, d: 2, tol: 0.02 }, { k: 'b) n', unit: '', v: Math.ceil(Math.log(0.1) / Math.log(p.q)), d: 0 }],
    fehler: (p) => [
      { ask: 0, v: p.A * p.q, msg: 'Das ist der Ausschlag nach einer Schwingung. Rechne weiter, jedes Mal mit dem neuen Wert.' },
      { ask: 0, v: p.A * p.q * p.n, msg: 'Der Faktor q wird nicht mit n multipliziert. Er kommt n-mal hintereinander vor: qⁿ.' },
      { ask: 0, v: p.A * (1 - p.q) ** p.n, msg: 'Du hast mit dem Verlust gerechnet. Gefragt ist, was übrig bleibt.' },
      { ask: 1, v: Math.ceil(Math.log(0.1) / Math.log(p.q)) - 1, msg: 'Dann liegt der Ausschlag noch knapp über der Grenze. Eine Schwingung mehr.' },
    ],
    tipps: (p) => [`Nach einer Schwingung bleibt ${l('A_1')} = q · ${l('A_0')} mit q = ${fmt(p.q)}.`, 'Jede weitere Schwingung bringt nochmals den Faktor q. Also A_n = A_0 · qⁿ.', 'b) Rechne q, q², q³ … bis der Wert unter 0,1 fällt. 0,1 ist die Grenze geteilt durch A_0.'],
    loesung: (p) => { const n = Math.ceil(Math.log(0.1) / Math.log(p.q)); return [`a) ${eq(l('A_n') + ' = ' + l('A_0') + ' · qⁿ')}`, eq(l('A_' + p.n) + ' = ' + p.A + ' mm · ' + fmt(p.q) + '<sup>' + p.n + '</sup> = ' + l(fmt(p.A * p.q ** p.n, 2) + ' mm')), `b) Gesucht ist das kleinste n mit qⁿ unter 0,1. ${fmt(p.q)}<sup>${n - 1}</sup> = ${fmt(p.q ** (n - 1), 3)}, ${fmt(p.q)}<sup>${n}</sup> = ${fmt(p.q ** n, 3)}.`, `Nach <b>${n}</b> Schwingungen ist der Ausschlag unter einem Zehntel.`]; },
  }),

  // ---------- Gummi ----------
  task({
    id: 'dm5', karte: 'gummi', stufe: 2, familie: 'fehler', title: 'Ist der Gummi richtig eingebaut?', src: MW + '4.9.3',
    gen: () => {
      const a = pick(SCHLECHT), b = Math.random() < 0.65 ? pick(GUT) : pick(SCHLECHT.filter((x) => x !== a));
      return { x: (Math.random() < 0.5 ? [a, b] : [b, a]) as [Anord, Anord], o: ord(4, 4) };
    },
    draw: (p) => B.einbau(p.x[0], p.x[1]),
    text: () => 'Zwei Anordnungen im Schnitt. Dunkel mit Kreuzschraffur ist Gummi. Er ist mit den Metallflächen fest verbunden, wo er sie berührt. F ist die Last, der orange Doppelpfeil eine Schwingung. Beurteile beide.',
    asks: (p) => p.x.map((a, i) => W(`${'ab'[i]}) Anordnung ${i + 1}`, p.o[i], BEFUND[ANORD[a].typ][0], BEFUND.filter((_, k) => k !== ANORD[a].typ).map((b) => (b === BEFUND[0] ? [b[0], ANORD[a].text] : b) as [string, string]))),
    tipps: () => ['Drei Regeln: auf Druck oder Schub beanspruchen, Platz zum Ausweichen lassen, keine Verbindung von Metall zu Metall.', 'Denk dir die Last etwas stärker. Wird der Gummi kürzer (Druck), schief (Schub) oder länger (Zug)?', 'Fahre mit dem Finger von einem Metallteil zum anderen. Geht es ohne Gummi, ist er überbrückt.'],
    loesung: (p) => [...p.x.map((a, i) => `${i + 1}: <b>${BEFUND[ANORD[a].typ][0]}</b>. ${ANORD[a].text}`), 'Das Bild zeigt, wie man eine Schraube richtig einbaut: Gummi oben und unten, dazwischen eine Hülse. Das bewegte Blech berührt kein Metall.'],
    loesungsbild: () => B.einbau('schraubegut'),
  }),
  task({
    id: 'dm6', karte: 'gummi', stufe: 2, familie: 'rechnen', title: 'Gummi braucht Platz', src: 'Kreativ · Rechnen',
    gen: () => ({ a: pick([30, 40, 50, 60]), h: pick([20, 25, 30]), z: pick([10, 15, 20, 25]) }),
    draw: (p) => B.volumen(1 - p.z / 100),
    text: (p) => `Ein Gummiklotz hat eine quadratische Grundfläche mit ${l('a = ' + p.a + ' mm')} und die Höhe ${l('h = ' + p.h + ' mm')}. Die Last drückt ihn um ${p.z} % zusammen. Das Volumen von Gummi bleibt praktisch gleich. Vereinfacht bleiben die Seiten gerade. a) Wie gross ist das Volumen? b) Wie lang ist die Seite a_1 unter der Last?`,
    asks: (p) => [{ k: 'a) V', unit: 'cm³', v: (p.a * p.a * p.h) / 1000, d: 2 }, { k: 'b) a_1', unit: 'mm', v: p.a / Math.sqrt(1 - p.z / 100), tol: 0.005, d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.a * p.a * p.h, msg: 'Das sind mm³. Für cm³ durch 1000 teilen.' },
      { ask: 1, v: p.a / (1 - p.z / 100), msg: 'Der Gummi weicht in zwei Richtungen aus. Rechne zuerst die neue Fläche, dann die Wurzel.' },
      { ask: 1, v: p.a, msg: 'So lang war die Seite vorher. Das Volumen bleibt gleich, also muss die Fläche grösser werden.' },
    ],
    tipps: () => ['V = a² · h, vorher und nachher gleich gross.', 'Neue Höhe h_1 ausrechnen, dann die neue Fläche V : h_1.', 'Die Seite ist die Wurzel aus der Fläche.'],
    loesung: (p) => { const h1 = p.h * (1 - p.z / 100), V = p.a * p.a * p.h, a1 = p.a / Math.sqrt(1 - p.z / 100); return [`a) ${eq('V = ' + l('a') + '² · ' + l('h'))}`, eq('V = (' + p.a + ' mm)² · ' + p.h + ' mm = ' + fmt(V) + ' mm³ = ' + fmt(V / 1000, 2) + ' cm³'), `b) ${eq('V = ' + l('a_1') + '² · ' + l('h_1'))} &nbsp; ${eq(l('a_1') + ' = √(V : ' + l('h_1') + ')')}`, eq(l('a_1') + ' = √(' + fmt(V) + ' mm³ : ' + fmt(h1, 2) + ' mm) = ' + l(fmt(a1, 2) + ' mm')), 'Hat der Gummi diesen Platz nicht, lässt er sich kaum zusammendrücken. Dann dämpft er nicht mehr.']; },
  }),
  task({
    id: 'dm7', karte: 'gummi', stufe: 2, familie: 'bild', title: 'Hauptfunktion und Prinzip', src: MW + '4.9.5 (Bauteile)',
    gen: () => ({ a: pick(Object.keys(APPS) as (App)[]), o: ord(3, 3) }),
    draw: (p) => B.anwendung(p.a),
    text: (p) => `${APPS[p.a].titel}: ${APPS[p.a].text}`,
    asks: (p) => {
      const r = APPS[p.a].r[0];
      const spann: [string, string] = ['Geräuschdämpfung', 'Die Kette läuft zwar etwas ruhiger. Die Hauptaufgabe ist aber, den Arm gegen die Kette zu drehen.'];
      const falsch = r === F_ANSCHLAG[0] ? [F_SCHW, F_DREH] : r === F_DREH[0] ? [F_ANSCHLAG, spann] : [F_ANSCHLAG, F_DREH];
      return [
        W('a) Hauptfunktion', p.o[0], r, falsch),
        W('b) Dämpfungsprinzip', p.o[1], 'gummielastisch (GE)', [['hydraulisch (H)', 'Hydraulisch heisst: Öl strömt durch Bohrungen. Im Bild gibt es kein Öl.'], ['pneumatisch (P)', 'Pneumatisch heisst: Luft oder Gas wird verdichtet. Im Bild gibt es keinen Gasraum.']]),
      ];
    },
    tipps: () => ['Suche zuerst das dunkle Teil mit Kreuzschraffur.', 'Schwingt hier dauernd etwas, trifft etwas auf, oder wird etwas verdreht?', 'Prinzip: Gummi = GE, Öl = H, Luft oder Gas = P.'],
    loesung: (p) => [`a) <b>${APPS[p.a].r[0]}</b>. ${APPS[p.a].grund} ${APPS[p.a].auch}`, 'b) <b>GE</b>: Gummi wird verformt und dämpft durch innere Reibung.', 'Übersicht: S haben Kühler, Elektromotor, Maschinenfuss und Apparate-Aufhängung. D haben Kupplung und Ketten-Spannelement. A hat der Anschlag. Alle sind GE.'],
  }),
  task({
    id: 'dm8', karte: 'gummi', stufe: 1, familie: 'waswaere', title: 'Elastische Kupplung', src: MW + '4.9.5 (Kupplung)',
    gen: () => ({ o: ord(3, 4) }),
    draw: () => kupplungsbild('wulst'),
    text: () => 'Zwischen den beiden Naben sitzt ein Gummikörper (dunkel). Links treibt der Motor, rechts hängt eine Pumpe mit stossweisem Lauf.',
    asks: (p) => [
      W('a) Hauptfunktion des Gummis', p.o[0], 'Drehmoment elastisch übertragen', [['als Anschlag den Weg begrenzen', 'Die Kupplung dreht ohne Ende. Es gibt keinen Weg, der begrenzt wird.'], ['nur das Geräusch der Pumpe dämpfen', 'Leiser wird es auch. Aber ohne Gummi gäbe es gar keine Verbindung.']]),
      W('b) Was wäre, wenn man den Gummi durch Stahl ersetzt?', p.o[1], 'Stösse gehen ungedämpft zum Motor', [
        ['Das Drehmoment wird doppelt so gross', 'Das Drehmoment bestimmt die Pumpe, nicht der Werkstoff der Kupplung.'],
        ['Die Pumpe dreht langsamer als der Motor', 'Ohne Schlupf drehen beide Wellen gleich schnell.'],
        ['Die Wellen dürfen schief zueinander liegen', 'Im Gegenteil: Eine starre Kupplung verlangt fluchtende Wellen.'],
      ]),
    ],
    tipps: () => ['Was fliesst vom Motor zur Pumpe?', 'Gummi gibt beim Verdrehen etwas nach.', 'Stahl gibt fast nicht nach und hat wenig innere Reibung.'],
    loesung: () => ['a) D, gummielastisch: Der Gummi überträgt das Drehmoment und gibt dabei nach.', 'b) Aus Stahl wäre die Kupplung starr. Stösse gingen voll auf Motor und Lager, und die Wellen müssten genau fluchten.'],
  }),

  // ---------- Luft und Öl ----------
  task({
    id: 'dm9', karte: 'fluid', stufe: 2, familie: 'bild', title: 'Drei Kennlinien zuordnen', src: 'nach Machine World, 4.9.3 bis 4.9.5',
    gen: () => { const o = ord(3)[0].map((i) => KK[i]); return { f: o, x: ord(3)[0].slice(0, 2).map((i) => KK[i]), o: ord(4) }; },
    draw: (p) => B.kennlinien(p.f),
    text: () => 'Drei Dämpfer bremsen die gleiche Masse aus der gleichen Geschwindigkeit, alle mit dem gleichen Hub. Das Diagramm zeigt die Bremskraft F über dem Weg s.',
    asks: (p) => [
      ...p.x.map((k, n) => ({ kind: 'choice' as const, k: `${'ab'[n]}) ${KENN[k].name}`, opts: ['Kurve A', 'Kurve B', 'Kurve C'], a: p.f.indexOf(k), why: p.f.map((y) => (y === k ? undefined : `${KENN[y].merk} Das passt zu: ${KENN[y].name}.`)) })),
      W('c) Was ist bei allen drei Kurven gleich gross?', p.o[0], 'die Fläche unter der Kurve', [
        ['die grösste Kraft im Diagramm', 'Die Spitzen sind verschieden hoch. Der Industrie-Stossdämpfer hat die kleinste.'],
        ['die Kraft nach dem halben Hub', 'Lies in der Mitte ab: Die Werte sind verschieden.'],
        ['die Steigung am Anfang', 'Öl bremst sofort stark, Luft zuerst fast nicht.'],
      ]),
    ],
    tipps: () => ['Luft lässt sich zuerst leicht zusammendrücken, am Schluss kaum mehr.', 'Öl gibt am Anfang viel Widerstand, weil der Kolben dann am schnellsten ist.', 'Fläche unter der Kurve = Kraft mal Weg = Energie.'],
    loesung: (p) => [...KK.map((k) => `Kurve ${'ABC'[p.f.indexOf(k)]}: ${KENN[k].name}. ${KENN[k].merk}`), 'c) Die Fläche ist die aufgenommene Energie. Sie ist gleich gross, weil Masse und Geschwindigkeit gleich sind.', 'Der Industrie-Stossdämpfer braucht die kleinste Höchstkraft. Das schont die Maschine.'],
    loesungsbild: () => B.kennlinien(['ind', 'pneu', 'hyd'], true),
  }),
  task({
    id: 'dm10', karte: 'fluid', stufe: 2, familie: 'waswaere', title: 'Hydropneumatischer Stossdämpfer', src: 'nach Machine World, 4.9.5 Hydropneumatische Stossdämpfer',
    gen: buch({ d: 12, s: 60, o: ord(4, 4) }, () => ({ d: pick([10, 12, 14, 16]), s: pick([40, 50, 60, 80]), o: ord(4, 4) })),
    draw: () => B.hydropneu(),
    text: (p) => `Im gelben Raum ist Öl, im hellblauen Raum Gas mit 20 bis 30 bar. Die Kolbenstange (1) hat ${l('d = ' + p.d + ' mm')} und fährt um ${l('s = ' + p.s + ' mm')} ein.`,
    asks: (p) => [
      W('a) Aufgabe von Teil 3', p.o[0], 'trennt Öl und Gas und verschiebt sich', [
        ['drosselt das Öl mit seinen Bohrungen', 'Das macht der Kolben (2). Teil 3 hat keine Bohrungen.'],
        ['führt die Kolbenstange im Rohr', 'Die Stange endet am Kolben (2). Sie erreicht Teil 3 nicht.'],
        ['drückt die Stange wie eine Feder zurück', 'Druck macht das Gas (4). Teil 3 ist nur die bewegliche Wand.'],
      ]),
      W('b) Was wäre, wenn auch Raum 4 voll Öl wäre?', p.o[1], 'Die Stange liesse sich kaum einschieben', [
        ['Die Stange liesse sich leichter einschieben', 'Öl lässt sich fast nicht zusammendrücken. Es gäbe keinen Platz für die Stange.'],
        ['Der Kolben würde ohne Dämpfung laufen', 'Der Kolben könnte sich fast gar nicht bewegen.'],
        ['Das Öl würde nicht mehr warm werden', 'Es würde nicht mehr strömen, weil sich nichts mehr bewegt.'],
      ]),
      { k: 'c) Volumen, das die Stange verdrängt', unit: 'cm³', v: (PI * p.d * p.d * p.s) / 4000, d: 2 },
    ],
    fehler: (p) => { const V = (PI * p.d * p.d * p.s) / 4000; return [{ ask: 2, v: 4 * V, msg: 'Du hast d² · π gerechnet. Die Kreisfläche ist d² · π : 4.' }, { ask: 2, v: 1000 * V, msg: 'Das sind mm³. Für cm³ durch 1000 teilen.' }]; },
    tipps: () => ['1 Kolbenstange, 2 Kolben mit Bohrungen, 3 schwimmender Kolben, 4 Gas.', 'Die einfahrende Stange braucht Platz im Rohr. Öl gibt nicht nach, Gas schon.', 'Volumen eines Zylinders: V = π · d² : 4 · s.'],
    loesung: (p) => ['a) Der Trennkolben schwimmt zwischen Öl und Gas. Er gleicht Druck und Volumen aus.', 'b) Öl ist fast nicht zusammendrückbar. Das Gas gibt nach und macht Platz für die Stange.', `c) ${eq('V = π · ' + l('d') + '² : 4 · ' + l('s'))}`, eq('V = π · (' + p.d + ' mm)² : 4 · ' + p.s + ' mm = ' + fmt((PI * p.d * p.d * p.s) / 4) + ' mm³ = ' + fmt((PI * p.d * p.d * p.s) / 4000, 2) + ' cm³'), 'Um genau so viel wird der Gasraum kleiner. Der Gasdruck steigt.'],
  }),
  task({
    id: 'dm11', karte: 'fluid', stufe: 1, familie: 'bild', title: 'Federbein mit Luftfeder', src: MW + '4.9.5 (Federbein)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.federbein(),
    text: () => 'In diesem Federbein sind alle drei Dämpfungsarten kombiniert. Raum 1 liegt zwischen Kolben und Trennkolben. Raum 2 liegt unter dem Trennkolben. Teil 3 sitzt im unteren Auge.',
    asks: (p) => {
      const T: [string, string, string][] = [['1', 'hydraulisch (H)', 'Öl'], ['2', 'pneumatisch (P)', 'Gas'], ['3', 'gummielastisch (GE)', 'Gummi']];
      return T.map(([n, name, was], i) => W(`${'abc'[i]}) Stelle ${n}`, p.o[i], name, T.filter((x) => x[0] !== n).map((x) => [x[1], `An der Stelle ${n} ist ${was}, nicht ${x[2]}.`] as [string, string])));
    },
    tipps: () => ['Achte auf die Farben: gelb, hellblau, dunkel.', 'Der Kolben mit Bohrungen bewegt sich in Raum 1.', 'Öl = hydraulisch, Gas = pneumatisch, Gummi = gummielastisch.'],
    loesung: () => ['1 Öl: hydraulisch (H). Der Kolben drückt es durch Bohrungen und dämpft.', '2 Gas: pneumatisch (P). Es gibt nach, wenn die Stange einfährt.', '3 Gummilager: gummielastisch (GE). Es hält Schwingungen und Geräusche fern.', 'Die Druckluft im Rollbalg trägt das Auto. Mit mehr oder weniger Luft bleibt die Höhe gleich (Niveauregelung).'],
  }),
  task({
    id: 'dm12', karte: 'fluid', stufe: 2, familie: 'rechnen', title: 'Luftfeder mit Niveauregelung', src: 'Kreativ · Rechnen',
    gen: () => ({ d: pick([160, 180, 200, 220, 250]), p: pick([3, 4, 5]), z: pick([20, 25, 40, 50]) }),
    draw: () => B.luftfeder(),
    text: (p) => `Die Luftfeder eines Busses hat den wirksamen Durchmesser ${l('d = ' + p.d + ' mm')}. Der Überdruck beträgt ${v('p = ' + p.p + ' bar')}. a) Welche Last F trägt sie? b) Leute steigen ein, die Last steigt um ${p.z} %. Welchen Druck stellt die Regelung ein, damit der Bus gleich hoch bleibt?`,
    asks: (p) => { const A = (PI * (p.d / 10) ** 2) / 4; return [{ k: 'a) F', unit: 'kN', v: (p.p * 10 * A) / 1000, d: 2 }, { k: 'b) p_1', unit: 'bar', v: p.p * (1 + p.z / 100), d: 2 }]; },
    fehler: (p) => { const F = (p.p * 10 * PI * (p.d / 10) ** 2) / 4000; return [{ ask: 0, v: F / 10, msg: '1 bar sind 10 N/cm². Der Faktor 10 fehlt.' }, { ask: 0, v: 4 * F, msg: 'Die Kreisfläche ist π · d² : 4. Du hast nicht durch 4 geteilt.' }, { ask: 0, v: 1000 * F, msg: 'Das sind N. Für kN durch 1000 teilen.' }, { ask: 1, v: (p.p * p.z) / 100, msg: 'Das ist nur die Zunahme. Zähl den alten Druck dazu.' }]; },
    tipps: () => ['F = p · A, mit 1 bar = 10 N/cm².', 'd in cm einsetzen: A = π · d² : 4.', 'Bei gleicher Fläche steigt der Druck im gleichen Verhältnis wie die Last.'],
    loesung: (p) => { const A = (PI * (p.d / 10) ** 2) / 4, F = p.p * 10 * A; return [`a) ${eq(f('F') + ' = ' + v('p') + ' · A')} &nbsp; ${eq('A = π · ' + l('d') + '² : 4')}`, eq('A = π · (' + p.d / 10 + ' cm)² : 4 = ' + fmt(A, 1) + ' cm²'), eq(f('F') + ' = ' + p.p * 10 + ' N/cm² · ' + fmt(A, 1) + ' cm² = ' + fmt(F) + ' N = ' + f(fmt(F / 1000, 2) + ' kN')), `b) ${eq(v('p_1') + ' = ' + v('p') + ' · ' + f('F_1') + ' : ' + f('F') + ' = ' + p.p + ' bar · ' + fmt(1 + p.z / 100) + ' = ' + v(fmt(p.p * (1 + p.z / 100), 2) + ' bar'))}`, 'Dafür braucht es einen Kompressor und Ventile. Das ist der Nachteil der Luftfeder.']; },
  }),

  // ---------- Stossdämpfer ----------
  task({
    id: 'dm13', karte: 'stoss', stufe: 2, familie: 'bild', title: 'Teile des Industrie-Stossdämpfers', src: MW + '4.9.4 (Teile)',
    gen: () => ({ a: ord(9)[0].slice(0, 3), o: ord(4, 4, 4) }),
    draw: () => B.industrie('nummern'),
    text: () => 'Schnitt durch einen einstellbaren Industrie-Stossdämpfer. Gelb ist Öl. Die bewegte Masse kommt von links. Benenne die Teile.',
    asks: (p) => p.a.map((t, i) => W(`${'abc'[i]}) Teil ${t + 1}`, p.o[i], B.IND_TEILE[t], [1, 4, 6].map((d) => (t + d) % 9).map((x) => [B.IND_TEILE[x], `Das ist Teil ${x + 1}. ${IND_TIPP[x]}`] as [string, string]))),
    tipps: () => ['Fang links an: Dort trifft die Masse auf. Dahinter kommen Feder und Stange.', 'Die Kugel ist ein Ventil. Sie lässt Öl nur in eine Richtung durch.', 'Die kleinen Löcher in der Rohrwand bremsen das Öl.'],
    loesung: () => [B.IND_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.', 'Die Anschlagkappe ist gehärtet, die Kolbenstange hartverchromt, das Dämpfungsrohr fein gehont: wenig Verschleiss und gute Abdichtung.'],
  }),
  task({
    id: 'dm14', karte: 'stoss', stufe: 2, familie: 'kette', title: 'Wo ist das Öl, und was macht es?', src: MW + '4.9.4',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => B.industrie('raeume'),
    text: () => 'In diesem Stossdämpfer ist das Öl nicht eingefärbt. A bis E zeigen auf fünf Stellen. Die Masse drückt die Kolbenstange nach rechts.',
    asks: (p) => [
      W('a) Öl ist an den Stellen', p.o[0], 'A, B und E', [
        ['A, B und D', 'D liegt ausserhalb der Dichtung. Dort sind Feder und Luft.'],
        ['A, C und E', 'C ist die Kolbenstange aus Stahl.'],
        ['A, D und E', 'D liegt ausserhalb der Dichtung. Das Öl aus A fliesst durch die Bohrungen nach B.'],
      ]),
      W('b) Beim Einfahren wird die Anzahl offener Drosselbohrungen', p.o[1], 'kleiner, weil der Kolben sie überfährt', [
        ['grösser, weil der Kolben sie freigibt', 'Der Kolben bewegt sich nach rechts und deckt eine Bohrung nach der anderen ab.'],
        ['nicht verändert, weil das Rohr fest steht', 'Das Rohr steht fest, aber der Kolben läuft an den Bohrungen vorbei.'],
        ['null, weil die Kugel sofort schliesst', 'Die Kugel schliesst nur den Weg durch den Kolben. Die Bohrungen im Rohr bleiben offen.'],
      ]),
      W('c) Nach der Entlastung', p.o[2], 'schiebt die Feder zurück, die Kugel öffnet', [
        ['schiebt das Gas zurück, die Kugel schliesst', 'Zurück schiebt vor allem die Rückstellfeder. Die Kugel muss offen sein, damit Öl zurück nach A kommt.'],
        ['zieht die Schraube zurück, die Kugel öffnet', 'Mit der Schraube stellt man nur die Dämpfung ein.'],
        ['bleibt der Kolben stehen, bis man ihn zieht', 'Dafür ist die Rückstellfeder da.'],
      ]),
    ],
    tipps: () => ['Öl ist überall innerhalb der Dichtungen: vor dem Kolben, hinter dem Kolben und im Ringraum.', 'Verfolge das Öl: Aus A muss es durch die kleinen Bohrungen hinaus.', 'Ein Rückschlagventil ist beim Bremsen zu und beim Zurückfahren offen.'],
    loesung: () => ['a) A Raum vor dem Kolben, B Ringraum mit Gasspeicher, E Raum hinter dem Kolben.', 'b) Der Kolben überfährt die Bohrungen. Der Drosselquerschnitt wird kleiner, der Kolben langsamer. So bleibt der Druck vor dem Kolben fast gleich, und damit auch die Bremskraft.', 'c) Die Rückstellfeder schiebt den Kolben zurück. Das Öl drückt die Kugel auf und fliesst schnell durch den Kolben nach A.', 'Der Gasspeicher wird beim Einfahren zusammengedrückt. Er macht Platz für die Kolbenstange.'],
    loesungsbild: () => B.industrie('fluss'),
  }),
  task({
    id: 'dm15', karte: 'stoss', stufe: 3, familie: 'bild', title: 'Zweirohr-Schwingungsdämpfer', src: MW + '4.9.6',
    gen: () => ({ a: ord(10)[0].slice(0, 2), ein: Math.random() < 0.5, o: ord(4, 4, 4) }),
    draw: () => B.zweirohr(),
    text: (p) => `Schwingungsdämpfer eines Autos im Schnitt. Gelb ist Öl, hellblau Luft. Benenne zwei Teile. Danach: Das Rad federt ${p.ein ? 'ein. Die Stange fährt hinein.' : 'aus. Die Stange fährt heraus.'}`,
    asks: (p) => [
      ...p.a.map((t, i) => W(`${'ab'[i]}) Teil ${t + 1}`, p.o[i], B.ZWEI_TEILE[t], [1, 3, 7].map((d) => (t + d) % 10).map((x) => [B.ZWEI_TEILE[x], `Das ist Teil ${x + 1}.`] as [string, string]))),
      W('c) Weg des Öls', p.o[2], p.ein ? 'durch den Kolben nach oben, ein Rest unten in den Ausgleichsraum' : 'durch den Kolben nach unten, ein Rest kommt vom Ausgleichsraum zurück', [
        [p.ein ? 'durch den Kolben nach unten, ein Rest kommt vom Ausgleichsraum zurück' : 'durch den Kolben nach oben, ein Rest unten in den Ausgleichsraum', p.ein ? 'So ist es beim Ausfedern. Beim Einfedern wird der Raum unter dem Kolben kleiner.' : 'So ist es beim Einfedern. Beim Ausfedern wird der Raum über dem Kolben kleiner.'],
        [p.ein ? 'nur durch den Kolben nach oben, der Ausgleichsraum bleibt gleich voll' : 'nur durch den Kolben nach unten, der Ausgleichsraum bleibt gleich voll', 'Oben ist die Stange im Weg. Oben und unten ändert sich das Volumen darum nicht gleich. Der Unterschied geht über das Bodenventil.'],
        ['durch die Stangendichtung in das Schutzrohr und langsam wieder zurück', 'Die Dichtung hält das Öl im Dämpfer. Im Schutzrohr ist Luft.'],
      ]),
    ],
    tipps: () => ['Innen: Kolben und Stange im Arbeitsraum. Aussen darum: der Ausgleichsraum mit Öl und Luft.', 'Welcher Raum wird kleiner, wenn sich der Kolben bewegt? Von dort fliesst das Öl weg.', 'Die Stange braucht Platz. Das Öl, das sie verdrängt, geht durch das Bodenventil nach aussen.'],
    loesung: (p) => [B.ZWEI_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.', 'Einfedern: Der Kolben fährt nach unten. Öl strömt durch die Kolbenventile nach oben. Das Öl, das die Stange verdrängt, geht durch das Bodenventil in den Ausgleichsraum.', 'Ausfedern: Der Kolben fährt nach oben. Öl strömt durch die Kolbenventile nach unten. Das fehlende Öl kommt durch das Bodenventil zurück.', 'Die engen Ventile bremsen das Öl. Aus der Schwingung wird Wärme.', `Das Bild zeigt den Ölweg beim ${p.ein ? 'Einfedern' : 'Ausfedern'}.`],
    loesungsbild: (p) => B.zweirohr(p.ein ? 'ein' : 'aus', false),
  }),
  task({
    id: 'dm16', karte: 'stoss', stufe: 2, familie: 'bild', title: 'Wie schnell ist der Kolben wo?', src: MW + '4.9.7',
    gen: () => ({ f: ord(4)[0].map((i) => (['wurzel', 'konst', 'steigt', 'kriecht'] as const)[i]), o: ord(3) }),
    draw: (p) => B.vWahl(p.f),
    text: () => 'Ein Kolben wird in einem Zylinder mit Öl gebremst. Er überfährt eine Bohrung nach der anderen. Durch die offenen Bohrungen fliesst das Öl in den Ausgleichsraum. Gegen das Ende liegen die Bohrungen enger beieinander, so dass die Bremskraft über den ganzen Hub etwa gleich bleibt.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Richtiger Geschwindigkeitsverlauf', opts: ['Diagramm A', 'Diagramm B', 'Diagramm C', 'Diagramm D'], a: p.f.indexOf('wurzel'), why: p.f.map((k) => V_TEXT[k] || undefined) },
      W('b) Grund', p.o[0], 'Die offene Bohrungsfläche wird immer kleiner', [
        ['Das Öl wird beim Bremsen immer dünner', 'Warmes Öl wird zwar dünner. Dann würde es aber leichter abfliessen und weniger bremsen.'],
        ['Der Kolben wird beim Bremsen immer schwerer', 'Die Masse bleibt gleich.'],
      ]),
    ],
    tipps: () => ['Am Anfang hat der Kolben die grösste Geschwindigkeit, am Ende steht er.', 'Weniger offene Bohrungen heisst: Das Öl kann nicht mehr so schnell weg.', 'Gleiche Bremskraft heisst gleiche Verzögerung. Auf dem letzten Wegstück fällt v dann am stärksten.'],
    loesung: (p) => [`a) Diagramm <b>${'ABCD'[p.f.indexOf('wurzel')]}</b>. Der Kolben beginnt mit der grössten Geschwindigkeit und kommt am Hubende ohne Schlag auf null.`, 'b) Der Kolben deckt Bohrung um Bohrung ab. Durch die kleinere Fläche fliesst weniger Öl, der Kolben wird langsamer.', `Bei gleicher Bremskraft gilt ${eq(v('v') + ' = ' + v('v_0') + ' · √(1 − ' + l('s') + ' : ' + l('s_H') + ')')}`],
    loesungsbild: () => B.bohrungszylinder(),
  }),

  // ---------- Rechnen ----------
  task({
    id: 'dm17', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Schlitten bremsen: Dämpfer oder fester Anschlag', src: 'Kreativ · Rechnen',
    gen: () => ({ m: pick([80, 120, 150, 200, 250]), v: pick([0.8, 1, 1.2, 1.5, 2]), s: pick([25, 40, 50, 75]), s2: pick([1, 2]) }),
    draw: () => B.schlitten(),
    text: (p) => `Ein Schlitten mit ${fmt(p.m)} kg fährt waagrecht mit ${v('v = ' + fmt(p.v) + ' m/s')} an. Der Antrieb ist aus, Reibung vernachlässigen. a) Wie gross ist die Bewegungsenergie? b) Ein Industrie-Stossdämpfer bremst ihn auf dem Hub ${l('s = ' + p.s + ' mm')} mit gleichbleibender Kraft. Wie gross ist die Bremskraft? c) Ohne Dämpfer trifft er auf einen festen Anschlag, der nur ${l(p.s2 + ' mm')} nachgibt. Wie gross ist die mittlere Kraft dann?`,
    asks: (p) => { const E = (p.m * p.v ** 2) / 2; return [{ k: 'a) W', unit: 'J', v: E, d: 1 }, { k: 'b) F', unit: 'N', v: E / (p.s / 1000) }, { k: 'c) F_1', unit: 'kN', v: E / p.s2, d: 1, tol: 0.02 }]; },
    fehler: (p) => { const E = (p.m * p.v ** 2) / 2; return [{ ask: 0, v: 2 * E, msg: 'Es fehlt die Hälfte: W = m · v² : 2.' }, { ask: 0, v: (p.m * p.v) / 2, msg: 'Die Geschwindigkeit muss im Quadrat stehen.' }, { ask: 1, v: E / p.s, msg: 'Der Hub muss in Metern stehen. J : mm gibt kN.' }, { ask: 2, v: (1000 * E) / p.s2, msg: 'Das sind N. Für kN durch 1000 teilen.' }]; },
    tipps: () => ['Bewegungsenergie: W = m · v² : 2, mit kg und m/s.', 'Der Dämpfer nimmt diese Energie auf: W = F · s. Also F = W : s mit s in Metern.', 'Beim festen Anschlag ist nur der Weg kürzer. Die Energie ist gleich.'],
    loesung: (p) => { const E = (p.m * p.v ** 2) / 2, F = E / (p.s / 1000); return [`a) ${eq(v('W') + ' = m · ' + v('v') + '² : 2')}`, eq(v('W') + ' = ' + p.m + ' kg · (' + fmt(p.v) + ' m/s)² : 2 = ' + v(fmt(E, 2) + ' J')), `b) ${eq(f('F') + ' = ' + v('W') + ' : ' + l('s'))}`, eq(f('F') + ' = ' + fmt(E, 2) + ' N·m : ' + fmt(p.s / 1000, 3) + ' m = ' + f(fmt(F) + ' N')), `c) ${eq(f('F_1') + ' = ' + fmt(E, 2) + ' N·m : ' + fmt(p.s2 / 1000, 3) + ' m = ' + fmt(E / (p.s2 / 1000)) + ' N = ' + f(fmt(E / p.s2, 1) + ' kN'))}`, `Der feste Anschlag macht die Kraft ${fmt(p.s / p.s2)}-mal so gross. Schiebt der Antrieb beim Bremsen weiter, kommt seine Arbeit noch dazu.`]; },
    loesungsbild: () => B.schlitten({ starr: true }),
  }),
  task({
    id: 'dm18', karte: 'rechnen', stufe: 2, familie: 'kette', title: 'Wie warm wird der Dämpfer?', src: 'Kreativ · Rechnen',
    gen: () => ({ m: pick([40, 60, 80, 100]), v: pick([1, 1.5, 2]), n: pick([300, 450, 600, 900]) }),
    draw: () => B.schlitten(),
    text: (p) => `Ein Stossdämpfer bremst pro Stunde ${p.n}-mal einen Schlitten mit ${p.m} kg aus ${v('v = ' + fmt(p.v) + ' m/s')}. Die ganze Energie wird zu Wärme. a) Wie viel Wärme entsteht pro Stunde? b) Welche mittlere Leistung ist das?`,
    asks: (p) => { const E = (p.m * p.v ** 2) / 2; return [{ k: 'a) Q', unit: 'kJ', v: (E * p.n) / 1000, d: 1 }, { k: 'b) P', unit: 'W', v: (E * p.n) / 3600, d: 1, tol: 0.02 }]; },
    fehler: (p) => { const E = (p.m * p.v ** 2) / 2; return [{ ask: 0, v: E * p.n, msg: 'Das sind J. Für kJ durch 1000 teilen.' }, { ask: 0, v: (2 * E * p.n) / 1000, msg: 'Die Hälfte fehlt: W = m · v² : 2.' }, { ask: 1, v: (E * p.n) / 60, msg: 'Eine Stunde hat 3600 Sekunden, nicht 60.' }, { ask: 1, v: E, msg: 'Das ist die Energie von einem Hub in J, keine Leistung.' }]; },
    tipps: () => ['Zuerst die Energie pro Hub: W = m · v² : 2.', 'Pro Stunde: Q = W · n.', 'Leistung = Energie durch Zeit. Eine Stunde = 3600 s, 1 J/s = 1 W.'],
    loesung: (p) => { const E = (p.m * p.v ** 2) / 2, Q = E * p.n; return [eq(v('W') + ' = m · ' + v('v') + '² : 2'), eq(v('W') + ' = ' + p.m + ' kg · (' + fmt(p.v) + ' m/s)² : 2 = ' + v(fmt(E, 1) + ' J')) + ' pro Hub', `a) ${eq(v('Q') + ' = ' + v('W') + ' · n = ' + fmt(E, 1) + ' J · ' + p.n + ' = ' + fmt(Q) + ' J = ' + v(fmt(Q / 1000, 1) + ' kJ'))}`, `b) ${eq(v('P') + ' = ' + v('Q') + ' : t = ' + fmt(Q) + ' J : 3600 s = ' + v(fmt(Q / 3600, 1) + ' W'))}`, 'Darum prüft man bei der Auswahl die Energie pro Hub und die Energie pro Stunde.']; },
  }),
  task({
    id: 'dm19', karte: 'rechnen', stufe: 3, familie: 'fehler', title: 'Fehler in der Berechnung', src: 'Kreativ · Fehler finden',
    gen: () => ({ m: pick([50, 100, 150, 200]), v: pick([1.2, 1.5, 1.8, 2.4]), s: pick([30, 40, 50, 60]), e: pick([0, 1, 2]), o: ord(3) }),
    draw: () => B.schlitten(),
    text: (p) => {
      const E = (p.m * p.v ** 2) / 2, W1 = p.e === 1 ? 2 * E : E, vk = p.v * 3.6;
      const v1 = p.e === 0 ? vk * 3.6 : p.v, W2 = p.e === 0 ? (p.m * v1 ** 2) / 2 : W1;
      const F = p.e === 2 ? W2 / (p.s / 100) : W2 / (p.s / 1000);
      return `Gegeben: m = ${p.m} kg, v = ${fmt(vk, 2)} km/h, s = ${p.s} mm. Gesucht ist die Bremskraft des Industrie-Stossdämpfers. Ein Kollege rechnet:<br>① v = ${fmt(v1, 2)} m/s<br>② W = ${p.e === 1 ? 'm · v²' : 'm · v² : 2'} = ${fmt(W2, 2)} J<br>③ F = W : s = ${fmt(W2, 2)} N·m : ${fmt(p.e === 2 ? p.s / 100 : p.s / 1000, 3)} m = ${fmt(F)} N<br>Genau eine Zeile enthält einen Denkfehler. Finde ihn und rechne richtig.`;
    },
    asks: (p) => {
      const ok = ['Die Umrechnung stimmt: km/h durch 3,6 gibt m/s.', 'Formel und Rechnung stimmen mit dem Wert aus Zeile ①.', 'Formel und Rechnung stimmen mit dem Wert aus Zeile ②. Auch der Weg ist richtig umgerechnet.'];
      return [{ kind: 'choice', k: 'a) Fehler in', opts: ['Zeile ①', 'Zeile ②', 'Zeile ③'], a: p.e, why: ok.map((t, i) => (i === p.e ? undefined : t)) }, { k: 'b) richtig: F', unit: 'N', v: (p.m * p.v ** 2) / 2 / (p.s / 1000) }];
    },
    fehler: (p) => { const F = (p.m * p.v ** 2) / 2 / (p.s / 1000); return [{ ask: 1, v: F * 3.6 ** 2, msg: 'Du hast mit km/h gerechnet. Zuerst durch 3,6 teilen.' }, { ask: 1, v: 2 * F, msg: 'Bei der Energie fehlt die Hälfte.' }, { ask: 1, v: F / 10, msg: 'Der Hub ist falsch umgerechnet. 1000 mm = 1 m.' }]; },
    tipps: () => ['Prüfe jede Zeile für sich: Umrechnung, Formel, Einheit.', 'km/h → m/s: durch 3,6. mm → m: durch 1000.', 'W = m · v² : 2 und F = W : s.'],
    loesung: (p) => { const E = (p.m * p.v ** 2) / 2, w = ['Der Kollege hat mit 3,6 multipliziert statt dividiert.', 'In der Formel fehlt «: 2».', 'Der Kollege hat mm durch 100 statt durch 1000 geteilt.'][p.e]; return [`Fehler in Zeile ${'①②③'[p.e]}: ${w}`, `${eq(f('F') + ' = m · ' + v('v') + '² : (2 · ' + l('s') + ')')}`, eq(v('v') + ' = ' + fmt(p.v * 3.6, 2) + ' : 3,6 = ' + v(fmt(p.v, 2) + ' m/s')), eq(v('W') + ' = ' + p.m + ' kg · (' + fmt(p.v, 2) + ' m/s)² : 2 = ' + v(fmt(E, 2) + ' J')), eq(f('F') + ' = ' + fmt(E, 2) + ' N·m : ' + fmt(p.s / 1000, 3) + ' m = ' + f(fmt(E / (p.s / 1000)) + ' N'))]; },
  }),
  task({
    id: 'dm20', karte: 'rechnen', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Geschwindigkeit unterwegs im Hub', src: 'Kreativ · Knobel',
    gen: () => ({ v0: pick([1, 1.5, 2, 2.5]), s: pick([40, 50, 80, 100]), x: pick([0.3, 0.4, 0.5, 0.6]), q: pick([0.5, 0.4, 0.2]) }),
    draw: (p) => B.vVerlauf(p.x),
    text: (p) => `Ein Industrie-Stossdämpfer bremst mit gleichbleibender Kraft auf dem Hub ${l('s_H = ' + p.s + ' mm')} bis zum Stillstand. Am Anfang ist ${v('v_0 = ' + fmt(p.v0) + ' m/s')}. a) Wie schnell ist der Kolben nach ${l('s_1 = ' + fmt(p.s * p.x) + ' mm')}? b) Nach welchem Weg ist die Geschwindigkeit auf ${fmt(p.q * 100)} % gesunken?`,
    asks: (p) => [{ k: 'a) v_1', unit: 'm/s', v: p.v0 * Math.sqrt(1 - p.x), d: 2 }, { k: 'b) s', unit: 'mm', v: p.s * (1 - p.q ** 2), d: 1 }],
    fehler: (p) => [
      { ask: 0, v: p.v0 * (1 - p.x), msg: 'Die Energie nimmt mit dem Weg gleichmässig ab, nicht die Geschwindigkeit. Es fehlt die Wurzel.' },
      { ask: 0, v: p.v0 * Math.sqrt(p.x), msg: 'Du hast den zurückgelegten Weg genommen. Es zählt der Rest des Wegs.' },
      { ask: 1, v: p.s * (1 - p.q), msg: 'Die Energie hängt von v² ab. Quadriere zuerst das Verhältnis.' },
      { ask: 1, v: p.s * p.q ** 2, msg: 'Das ist der Weg, der noch übrig ist. Zieh ihn vom Hub ab.' },
    ],
    tipps: () => ['Bei gleicher Kraft nimmt die Energie mit dem Weg gleichmässig ab.', 'Nach dem Weg s ist noch der Anteil 1 − s : s_H der Energie da. Und W hängt von v² ab.', 'v = v_0 · √(1 − s : s_H). Für b) nach s umstellen.'],
    loesung: (p) => [`Energie: ${eq('m · ' + v('v') + '² : 2 = ' + f('F') + ' · (' + l('s_H') + ' − ' + l('s') + ')')}`, `a) ${eq(v('v') + ' = ' + v('v_0') + ' · √(1 − ' + l('s') + ' : ' + l('s_H') + ')')}`, eq(v('v_1') + ' = ' + fmt(p.v0) + ' m/s · √(1 − ' + fmt(p.s * p.x) + ' mm : ' + p.s + ' mm) = ' + v(fmt(p.v0 * Math.sqrt(1 - p.x), 2) + ' m/s')), `b) ${eq(l('s') + ' = ' + l('s_H') + ' · (1 − (' + v('v') + ' : ' + v('v_0') + ')²)')}`, eq(l('s') + ' = ' + p.s + ' mm · (1 − ' + fmt(p.q) + '²) = ' + l(fmt(p.s * (1 - p.q ** 2), 1) + ' mm')), 'Der Kolben wird zuerst nur langsam langsamer und am Schluss sehr schnell. Das ist die Kurve aus Aufgabe 4.9.7.'],
  }),
  task({
    id: 'dm21', karte: 'fluid', stufe: 2, familie: 'begruenden', title: 'Dämpfung: richtig oder falsch', src: 'Kreativ · Richtig oder falsch',
    gen: () => ({ x: ord(10)[0].slice(0, 3) }),
    text: () => 'Beurteile die Aussagen.',
    asks: (p) => p.x.map((i, n) => { const a = AUSSAGEN[i]; return RF(`${'abc'[n]}) ${a[0]}`, a[1], a[2]); }),
    tipps: () => ['Trenne: Energie speichern (Feder, Gas) und Energie in Wärme wandeln (Reibung, Drossel).', 'Gas lässt sich zusammendrücken, Öl und Gummi fast nicht.', 'Progressiv heisst: Je weiter man drückt, desto steiler steigt die Kraft.'],
    loesung: (p) => p.x.map((i, n) => `${'abc'[n]}) ${AUSSAGEN[i][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[i][2]}`),
  }),
];

const AUSSAGEN: [string, boolean, string][] = [
  ['Gummi hat eine progressive Federkennlinie.', true, 'Je weiter man Gummi zusammendrückt, desto steiler steigt die Kraft.'],
  ['Gummi lässt sich auf ein kleineres Volumen zusammendrücken.', false, 'Das Volumen bleibt praktisch gleich. Gummi weicht nur aus.'],
  ['Ein reines Luftpolster federt nach dem Stoss zurück.', true, 'Das verdichtete Gas speichert die Energie und gibt sie wieder ab.'],
  ['Beim hydraulischen Dämpfer wird die Energie im Öl gespeichert.', false, 'Das Öl wird durch die Drosselstellen warm. Die Energie kommt nicht zurück.'],
  ['Eine Luftfeder im Bus braucht eine Anlage, die Druckluft erzeugt.', true, 'Der Druck muss sich der Last anpassen. Dazu braucht es einen Kompressor.'],
  ['Eine Stahlfeder dämpft Schwingungen schneller als Gummi.', false, 'Stahl hat wenig innere Reibung. Die Schwingung klingt langsam ab.'],
  ['Der Industrie-Stossdämpfer bremst mit fast gleichbleibender Kraft.', true, 'Beim Einfahren werden immer weniger Drosselbohrungen wirksam. So bleibt der Druck fast gleich.'],
  ['Die Druckfeder am Industrie-Stossdämpfer nimmt den grössten Teil des Stosses auf.', false, 'Den Stoss nimmt das Öl auf. Die Feder stellt vor allem den Kolben zurück.'],
  ['Gummi soll man möglichst auf Zug beanspruchen.', false, 'Gummi soll auf Druck oder Schub beansprucht werden. Bei Zug reisst er leicht ein.'],
  ['Ein Schwingungsdämpfer darf gleichzeitig mit Öl und mit Gas arbeiten.', true, 'Das macht der hydropneumatische Stossdämpfer. Man darf die Arten kombinieren.'],
];

export const AUFGABEN: Task[] = sauber(LISTE);
