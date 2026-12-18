// Ergänzungen zu den Kapiteln Wellen, Lager und Führungen nach Machine World 4.1 und 4.2 (Seiten von Elias, 10.12.2026).
// Nur Lücken: Was die Kapitel schon haben, steht dort. Eigene Formulierungen und Bilder.
import { task, type Begriff, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { mische } from '../getriebearten/aufgaben';
import { szene } from '../wellen/bilder';
import { anordnung } from '../lagerarten/bilder';
import { W, buch, ord, sauber } from '../hilfe';
import * as B from './bilder';

const mw = (nr: string) => `nach Machine World, Aufgabe ${nr}`;
const THEORIE = 'nach Machine World, Kap. ';
const K = 'Kreativ · ';
const AE = ['A', 'B', 'C', 'D', 'E'];
/** Buchstabe im Bild als Antwort. */
const bst = (k: string, reihe: readonly string[], richtig: string, why: (x: string) => string) => ({
  kind: 'choice' as const, k, opts: reihe.map((_, i) => AE[i]), a: reihe.indexOf(richtig), why: reihe.map((x) => (x === richtig ? undefined : why(x))),
});

// ================================================================= WELLEN
const KERB_WHY: Record<B.Kerbe, string> = {
  glatt: 'Glatte Welle: Der Kraftfluss läuft ungestört durch. Es gibt keine Spannungsspitze.',
  rund: 'Ausgerundeter Einstich: Der Radius lenkt den Kraftfluss sanft um. Die Spitze ist klein.',
  scharf: 'Einstich mit scharfen Ecken: Die Spitze ist grösser als beim ausgerundeten Einstich, aber kleiner als bei der V-Rille.',
  rille: 'Scharfe V-Rille: Der ganze Kraftfluss drängt sich an einer spitzen Stelle. Nur ein Riss ist noch schärfer.',
  riss: 'Riss: Der Rissgrund ist die schärfste Kerbe, die es gibt. Er wächst weiter.',
};
const BOLZEN: Record<B.BolzenArt, [string, string]> = {
  splint: ['Splint mit Scheibe', 'Splint mit Scheibe: Ein Stift steckt quer im Bolzen, seine Enden sind umgebogen.'],
  ring: ['Sicherungsring in einer Nut', 'Sicherungsring: Ein dünner Ring sitzt in einer Nut des Bolzens.'],
  mutter: ['Gewindezapfen mit Mutter', 'Gewindezapfen mit Mutter: Das Bolzenende ist dünner und hat ein Gewinde.'],
  halter: ['Achshalter in einer Quernut', 'Achshalter: Eine angeschraubte Platte greift in eine Quernut des Bolzens.'],
};
const PROFIL: Record<B.Profil, [string, string]> = {
  keil: ['Keilwelle', 'Keilwelle: wenige breite Keile mit parallelen Flanken am Umfang.'],
  polygon: ['Polygonwelle', 'Polygonwelle: gerundetes Dreieck oder Viereck, ohne Kanten und Nuten.'],
  zahn: ['Verzahnte Welle', 'Verzahnte Welle: viele kleine Zähne rundherum.'],
  hohl: ['Hohlwelle', 'Hohlwelle: innen ein Loch. Das Moment muss zum Beispiel über eine Passfeder in die Nabe.'],
};

export const AUFGABEN_MW_WELLEN: Task[] = sauber([
  task({
    id: 'w23', karte: 'belastung', stufe: 2, familie: 'bild', src: mw('4.1.2'),
    title: 'Drei Kerben, gleiche Tiefe',
    gen: () => ({ r: mische(3).map((i) => (['rille', 'rund', 'scharf'] as B.Kerbe[])[i]), o: ord(3) }),
    draw: (p) => B.kerben(p.r),
    text: () => 'Drei Wellen sind gleich dick, gleich belastet und gleich tief eingestochen. a) Welcher Fall ist der gefährlichste? b) Wo ist die Spannung im Kerbquerschnitt am grössten?',
    asks: (p) => [
      bst('a) gefährlichster Fall', p.r, 'rille', (x) => KERB_WHY[x as B.Kerbe]),
      W('b) grösste Spannung', p.o[0], 'Am Rand, direkt im Kerbgrund', [
        ['In der Mitte, auf der Wellenachse', 'In der Mitte ist die Spannung bei einer Kerbe sogar am kleinsten.'],
        ['Überall gleich gross, weil F gleich ist', 'Das gilt nur für die glatte Welle unter Zug. Eine Kerbe verteilt die Spannung ungleich.'],
      ]),
    ],
    tipps: () => ['Stell dir die Kraft als viele Linien vor, die durch die Welle laufen.', 'An der Kerbe müssen die äusseren Linien ausweichen. Sie drängen sich am Kerbgrund zusammen.', 'Je spitzer der Kerbgrund, desto enger liegen die Linien.'],
    loesung: (p) => [`a) ${AE[p.r.indexOf('rille')]}: Die V-Rille hat den spitzesten Kerbgrund.`, 'b) Im Kerbgrund. Dort liegen die Kraftlinien am dichtesten, die Spannung hat eine Spitze.', 'Alle drei Wellen haben denselben Restquerschnitt. Die Form der Kerbe macht den Unterschied.'],
    loesungsbild: (p) => B.kerben(p.r, { verlauf: true }),
  }),
  task({
    id: 'w24', karte: 'belastung', stufe: 3, familie: 'bild', src: mw('4.1.4'),
    title: 'Fünf Wellen nach Gefahr ordnen',
    gen: () => ({ r: mische(5).map((i) => (['glatt', 'rille', 'scharf', 'rund', 'riss'] as B.Kerbe[])[i]) }),
    draw: (p) => B.kerben(p.r),
    text: () => 'Eine Welle hat feine Risse durch Spannungsrisskorrosion, vier haben eine andere Form. Ordne nach Gefahr: 1 = höchste Gefahr, 5 = keine Gefahr durch Kerbwirkung. Welche Welle bekommt welche Nummer?',
    asks: (p) => ([['Nummer 1', 'riss'], ['Nummer 2', 'rille'], ['Nummer 3', 'scharf'], ['Nummer 4', 'rund']] as [string, B.Kerbe][])
      .map(([k, x]) => bst(k, p.r, x, (y) => KERB_WHY[y as B.Kerbe])),
    tipps: () => ['Zuerst die beiden Enden der Liste: Welche Welle ist beschädigt, welche ist ganz glatt?', 'Vergleiche den Kerbgrund: Riss, Spitze, Ecke oder Radius?', 'Spitz ist schlimmer als eckig, eckig ist schlimmer als rund.'],
    loesung: (p) => [`1 Riss (${AE[p.r.indexOf('riss')]}), 2 scharfe Rille (${AE[p.r.indexOf('rille')]}), 3 scharfe Ecken (${AE[p.r.indexOf('scharf')]}), 4 ausgerundet (${AE[p.r.indexOf('rund')]}), 5 glatte Welle (${AE[p.r.indexOf('glatt')]}).`, 'Im Lösungsbild siehst du den Spannungsverlauf: Bei der glatten Welle ist er gleichmässig, beim Riss ist die Spitze am Rand am grössten.', 'Spannungsrisskorrosion: Zugspannung und ein angreifendes Mittel zusammen erzeugen feine, verästelte Risse.'],
    loesungsbild: (p) => B.kerben(p.r, { verlauf: true }),
  }),
  task({
    id: 'w25', karte: 'grund', stufe: 2, familie: 'bild', src: mw('4.1.3'),
    title: 'Bolzen axial sichern',
    gen: () => ({ a: pick(['splint', 'ring', 'mutter', 'halter'] as B.BolzenArt[]), o: ord(4, 4) }),
    draw: (p) => B.bolzen(p.a),
    text: () => 'Ein Gelenkbolzen verbindet Gabel und Stange. Links hält ihn der Kopf. a) Wie ist er rechts gesichert? b) Welches Teil würde den Bolzen <b>nicht</b> axial sichern?',
    asks: (p) => [
      W('a) Sicherung rechts', p.o[0], BOLZEN[p.a][0], (Object.keys(BOLZEN) as B.BolzenArt[]).filter((x) => x !== p.a).map((x) => [BOLZEN[x][0], BOLZEN[x][1]] as [string, string])),
      W('b) sichert nicht axial', p.o[1], 'Eine Passfeder', [
        ['Ein Stellring mit Gewindestift', 'Der Stellring wird auf dem Bolzen festgeklemmt. Er sichert axial.'],
        ['Eine Sicherungsscheibe in einer Nut', 'Sie wirkt ähnlich wie ein Sicherungsring und sichert axial.'],
        ['Ein Kerbstift quer durch den Bolzen', 'Der Stift verhindert das Herausrutschen. Er sichert axial.'],
      ]),
    ],
    tipps: () => ['Schau, was am rechten Ende quer zum Bolzen steht.', 'Steckt etwas im Bolzen, sitzt es in einer Nut oder auf einem Gewinde?', 'Zu b): Eines der Teile überträgt nur ein Drehmoment.'],
    loesung: (p) => [`a) ${BOLZEN[p.a][1]}`, 'b) Die Passfeder überträgt ein Drehmoment. Axial hält sie nichts.', 'Möglichkeiten für Bolzen: Kopf, Splint mit Scheibe, Sicherungsring, Sicherungsscheibe, Mutter auf Gewindezapfen, Stellring, Stift, Achshalter.'],
  }),
  task({
    id: 'w26', karte: 'zapfen', stufe: 2, familie: 'bild', src: `${THEORIE}4.1.1`,
    title: 'Was hält das Zahnrad axial?',
    gen: () => ({ o: ord(4, 4, 3) }),
    draw: () => B.axialFest(),
    text: () => 'Ein Zahnrad und ein Kugellager sitzen auf einer Welle. a) Wie heisst Teil 1? b) Wie heisst Teil 2? c) Die Mutter 3 wird angezogen. Durch welche Teile läuft die Axialkraft bis zu Teil 1?',
    asks: (p) => [
      W('a) Teil 1', p.o[0], 'Wellenschulter', [['Distanzhülse', 'Die Distanzhülse ist ein aufgestecktes Rohr. Teil 1 ist aus der Welle gedreht.'], ['Sicherungsring', 'Ein Sicherungsring wäre dünn und sässe in einer Nut.'], ['Stellring', 'Ein Stellring wäre aufgesteckt und geklemmt. Teil 1 gehört zur Welle.']]),
      W('b) Teil 2', p.o[1], 'Distanzhülse', [['Wellenschulter', 'Die Wellenschulter gehört zur Welle. Teil 2 ist geschnitten und aufgesteckt.'], ['Lagerbuchse', 'In einer Lagerbuchse dreht eine Welle. Teil 2 dreht mit der Welle mit.'], ['Nutmutter', 'Die Nutmutter ist Teil 3. Sie sitzt auf dem Gewinde.']]),
      W('c) Kraftweg ab Mutter', p.o[2], 'Innenring, Hülse, Radnabe', [['Aussenring, Gehäuse, Radnabe', 'Das Gehäuse steht still. Die Mutter drückt nur auf Teile, die mitdrehen.'], ['Innenring, Hülse, Passfeder', 'Die Passfeder hat axial Luft. Sie überträgt nur das Drehmoment.']]),
    ],
    tipps: () => ['Gehört das Teil zur Welle oder ist es aufgesteckt?', 'Geschnittene Teile sind schraffiert, die Welle nicht.', 'Folge der Kraft von rechts nach links: Welche Teile berühren sich?'],
    loesung: () => ['a) Teil 1 ist die Wellenschulter (Bund).', 'b) Teil 2 ist die Distanzhülse. Sie hält den Abstand zwischen Rad und Lager.', 'c) Nutmutter → Innenring → Distanzhülse → Radnabe → Wellenschulter. So sind Rad und Lager zusammen festgespannt.', 'Das Drehmoment geht dagegen über die Passfeder 4.'],
  }),
  task({
    id: 'w27', karte: 'arten', stufe: 1, familie: 'bild', src: `${THEORIE}4.1.1`,
    title: 'Wellenform im Querschnitt',
    gen: () => ({ a: pick(['keil', 'polygon', 'zahn', 'hohl'] as B.Profil[]), o: ord(4) }),
    draw: (p) => B.profil(p.a),
    text: () => 'Das Bild zeigt eine starre Welle im Querschnitt. Wie heisst diese Form?',
    asks: (p) => [W('Form', p.o[0], PROFIL[p.a][0], (Object.keys(PROFIL) as B.Profil[]).filter((x) => x !== p.a).map((x) => [PROFIL[x][0], PROFIL[x][1]] as [string, string]))],
    tipps: () => ['Schau auf den Umriss: glatt, gerundet oder mit Vorsprüngen?', 'Zähle die Vorsprünge: wenige breite oder viele kleine?', 'Poly heisst viel, gon heisst Ecke.'],
    loesung: (p) => [PROFIL[p.a][1], 'Keil-, Polygon- und verzahnte Welle übertragen das Drehmoment direkt durch ihre Form (Formschluss). Eine Passfeder braucht es nicht.', 'Weitere starre Formen: glatte Welle, abgesetzte Welle, gekröpfte Welle (Kurbelwelle).'],
  }),
  task({
    id: 'w28', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${THEORIE}4.1.1`,
    title: 'Biegsame Welle: Drehrichtung',
    gen: () => ({ o: ord(4, 3) }),
    draw: () => B.biegsam(),
    text: () => 'Eine biegsame Welle besteht aus mehreren Lagen Stahldraht. a) Wie sind die Lagen gewickelt? b) Die Welle überträgt in eine Drehrichtung mehr als in die andere. Warum?',
    asks: (p) => [
      W('a) Wicklung', p.o[0], 'Abwechselnd links und rechts', [['Alle Lagen rechtsgängig', 'Im Bild wechselt die Neigung der Drähte von Lage zu Lage.'], ['Alle Lagen linksgängig', 'Im Bild wechselt die Neigung der Drähte von Lage zu Lage.'], ['Alle Drähte längs zur Achse', 'Längsdrähte liessen sich kaum biegen. Die Drähte sind schraubenförmig gewickelt.']]),
      W('b) Grund', p.o[1], 'Die äussere Lage zieht sich nur in eine Richtung zu', [['Die Lager des Motors halten nur eine Richtung aus', 'Der Motor hat damit nichts zu tun. Es liegt am Aufbau der Welle.'], ['Der Schutzschlauch dreht nur in eine Richtung mit', 'Der Schlauch dreht nie mit. Er führt und schützt die Welle.']]),
    ],
    tipps: () => ['Vergleiche die Neigung der Drähte bei A, B und C.', 'Denk an ein Seil: In eine Richtung verdreht wird es fester, in die andere geht es auf.', 'Aussen ist der Hebelarm am grössten. Diese Lage trägt am meisten.'],
    loesung: () => ['a) Die Lagen sind abwechselnd links- und rechtsgängig. So stützen sie sich gegenseitig.', 'b) In der richtigen Drehrichtung zieht sich die äussere Lage zu und presst auf die inneren. In der anderen Richtung geht sie auf. Dann trägt die Welle weniger.', 'Darum die Drehrichtung beim Einbau beachten. Biegsame Wellen übertragen nur kleine Drehmomente.'],
  }),
  task({
    id: 'w29', karte: 'belastung', stufe: 3, familie: 'kette', src: `${K}zu Machine World, Kap. 4.1.1`,
    title: 'Lastwechsel am Güterwagen',
    gen: buch({ D: 920, s: 100, o: ord(3) }, () => ({ D: pick([840, 920, 1000]), s: pick([50, 80, 120, 200, 250]), o: ord(3) })),
    draw: () => szene('umlauf'),
    text: (p) => `Ein Güterwagen hat Räder mit D = ${p.D} mm. Räder und Achse drehen zusammen. Der Wagen fährt s = ${p.s} km. a) Wie viele Umdrehungen macht die Achse? b) Welcher Belastungsfall liegt bei der Biegung vor?`,
    asks: (p) => [
      { k: 'a) N', unit: 'Umdrehungen', v: (p.s * 1e6) / (Math.PI * p.D), d: 0 },
      W('b) Belastungsfall', p.o[0], 'Fall III, wechselnd', [['Fall I, ruhend', 'Die Last bleibt zwar gleich, aber die Achse dreht unter ihr weg.'], ['Fall II, schwellend', 'Jede Stelle kommt einmal auf die Zugseite und einmal auf die Druckseite. Die Richtung wechselt.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: (p.s * 1e6) / p.D, msg: 'Geteilt wird durch den Umfang: U = π · D, nicht durch den Durchmesser.' },
      { ask: 0, v: (p.s * 1e3) / (Math.PI * p.D), msg: 'Einheiten: 1 km = 1 000 000 mm.' },
      { ask: 0, v: (2 * p.s * 1e6) / (Math.PI * p.D), msg: 'Pro Umdrehung rollt das Rad um π · D ab. Du hast mit dem Radius gerechnet.' },
    ],
    tipps: () => ['Bei einer Umdrehung rollt das Rad um seinen Umfang ab.', 'N = s : (π · D), beide Längen in der gleichen Einheit.', 'Zu b): Stell dir eine Stelle am Rand vor. Nach einer halben Umdrehung ist sie auf der anderen Seite.'],
    loesung: (p) => [
      eq('N = s : (π · D)'),
      `a) ${eq(`N = ${fmt(p.s * 1e6, 0)} mm : (π · ${p.D} mm) = ${fmt((p.s * 1e6) / (Math.PI * p.D), 0)}`)}`,
      'b) Fall III. Bei jeder Umdrehung wird jede Randstelle einmal gezogen und einmal gedrückt.',
      'Darum trägt eine umlaufende Achse weniger als eine gleich dicke feststehende. Die feststehende Achse hat nur Fall I oder II.',
    ],
  }),
  task({
    id: 'w30', karte: 'grund', stufe: 1, familie: 'waswaere', src: `${THEORIE}4.1.1`,
    title: 'Wellen nach ihrer Aufgabe',
    gen: () => {
      const L: [string, string, string][] = [
        ['Sie treibt am Traktor ein angehängtes Gerät an.', 'Zapfwelle', 'Zapfwelle: gibt die Motorleistung am Traktor nach aussen ab.'],
        ['Sie trägt an der Drehmaschine das Spannfutter und dreht das Werkstück.', 'Spindel', 'Spindel: Arbeitswelle einer Werkzeugmaschine, sehr genau gelagert.'],
        ['Sie führt am Lastwagen vom Getriebe zum Hinterachsantrieb.', 'Kardanwelle', 'Kardanwelle: Gelenkwelle im Antrieb eines Fahrzeugs.'],
        ['Sie trägt im Gehäuse mehrere Zahnräder und wandelt Drehzahlen.', 'Getriebewelle', 'Getriebewelle: trägt die Zahnräder im Getriebe.'],
      ];
      return { L, i: pick([0, 1, 2, 3]), o: ord(4) };
    },
    text: (p) => `${p.L[p.i][0]} Wie heisst diese Welle?`,
    asks: (p) => [W('Welle', p.o[0], p.L[p.i][1], p.L.filter((_, j) => j !== p.i).map((x) => [x[1], x[2]] as [string, string]))],
    tipps: () => ['Der Name sagt, was die Welle tut oder wo sie sitzt.', 'Kardan steht für Kreuzgelenke.', 'Eine Werkzeugmaschine dreht mit der Spindel.'],
    loesung: (p) => [p.L[p.i][2], 'Alle vier übertragen ein Drehmoment. Darum sind es Wellen und keine Achsen.'],
  }),
]);

// ================================================================= LAGER
type Pf = B.Pfeil;
const PF: Record<string, [Pf, string]> = {
  nurR: [{ r: 3, links: 0, rechts: 0 }, 'So wäre es bei einem Lager, dessen einer Ring keine Borde hat, z. B. beim Zylinderrollenlager NU.'],
  beide: [{ r: 3, links: 1, rechts: 1 }, 'Axial in beide Richtungen geht nur, wenn die Laufbahnen von beiden Seiten stützen.'],
  nurA: [{ r: 0, links: 3, rechts: 3 }, 'Die Ringe liegen um die Achse. Das ist ein Radiallager, es nimmt vor allem radiale Kräfte auf.'],
  links: [{ r: 3, links: 2, rechts: 0 }, 'Axial nur von links geht, wenn der Aussenring nur rechts eine Schulter hat.'],
  rechts: [{ r: 3, links: 0, rechts: 2 }, 'Schiebt man den Innenring nach links, findet die Kugel im Aussenring keine Schulter.'],
};
const LAGER42: Record<'pendelkugel' | 'tonne' | 'schulter' | 'nu' | 'rille' | 'schraegR', [string, string, string[], string]> = {
  pendelkugel: ['Pendelkugellager', 'beide', ['nurR', 'links', 'nurA'], 'Zwei Kugelreihen laufen in einem kugeligen Aussenring. Das Lager stellt sich schief ein und trägt radial, axial wenig in beide Richtungen.'],
  tonne: ['Tonnenlager', 'beide', ['nurR', 'links', 'nurA'], 'Tonnenrollen laufen in einem kugeligen Aussenring. Das Lager trägt radial viel, axial nur wenig in beide Richtungen.'],
  schulter: ['Schulterkugellager', 'links', ['rechts', 'beide', 'nurR'], 'Der Aussenring hat nur rechts eine Schulter. Axial geht wenig, und nur in eine Richtung. Das Lager ist zerlegbar.'],
  nu: ['Zylinderrollenlager', 'nurR', ['beide', 'links', 'nurA'], 'Der Innenring hat keine Borde. Er kann axial wandern, also geht keine Axialkraft durch.'],
  rille: ['Rillenkugellager', 'beide', ['nurR', 'links', 'nurA'], 'Beide Ringe haben links und rechts eine Schulter. Darum trägt es radial und axial in beide Richtungen, axial aber weniger.'],
  schraegR: ['Schrägkugellager', 'links', ['rechts', 'beide', 'nurR'], 'Die hohe Schulter liegt am Innenring links und am Aussenring rechts. Axial geht nur der Schub nach rechts auf den Innenring.'],
};
const GW: { name: string; w: [string, string][]; frage: string; falsch: string[]; warum: string }[] = [
  { name: 'Sinterbronze', w: [['Gleittempo', '++'], ['hohe Last', '−'], ['Hitze', '−']], frage: 'Die Welle dreht sehr schnell. Die Last ist klein, das Lager bleibt kühl und soll ohne Nachschmieren laufen.', falsch: ['Faserverbund', 'Bronze', 'PTFE/PA'], warum: 'Das Öl in den Poren schmiert von selbst. Hohe Gleitgeschwindigkeit ist seine Stärke, hohe Last nicht.' },
  { name: 'Faserverbund', w: [['Stösse', '++'], ['hohe Last', '++'], ['Gleittempo', '−']], frage: 'Ein langsam schwenkender Baggerarm gibt grosse Last und harte Stösse auf das Lager. Es soll wartungsfrei sein.', falsch: ['Sinterbronze', 'PTFE/PA', 'Bronze'], warum: 'Er trägt viel, steckt Stösse weg und schmiert sich selbst. Für schnelle Wellen passt er nicht, und er ist teuer.' },
  { name: 'PTFE Composite', w: [['Hitze', '++'], ['wartungsfrei', '++'], ['Schmutz', '−']], frage: 'An einem heissen Ofen dreht eine Welle in sauberer Umgebung. Niemand kann das Lager nachschmieren.', falsch: ['Bronze', 'Sinterbronze', 'POM Composite'], warum: 'PTFE verträgt Hitze und gleitet ohne Öl. Schmutz verträgt es schlecht.' },
  { name: 'Gerollte Bronze', w: [['Schmutz', '++'], ['Stösse', '+'], ['selbstschm.', '−']], frage: 'An einer Landmaschine kommt viel Staub ins Lager. Es wird regelmässig nachgeschmiert.', falsch: ['PTFE Composite', 'PTFE/PA', 'PTFE-Stahlfaserverbund'], warum: 'Sie verträgt Schmutz am besten. Sie schmiert sich aber nicht selbst.' },
];
const GW_WHY: Record<string, string> = {
  Faserverbund: 'Faserverbund: stark bei Last und Stössen, aber nicht geeignet für hohe Gleitgeschwindigkeit.',
  Bronze: 'Bronze: nicht selbstschmierend und nicht wartungsfrei.',
  'PTFE/PA': 'PTFE/PA: bei Last und Tempo nur mittel, für Stösse und Schmutz nicht geeignet.',
  Sinterbronze: 'Sinterbronze: nicht geeignet für hohe Last und hohe Temperatur.',
  'POM Composite': 'POM Composite: bei hoher Temperatur nur mittel. PTFE Composite ist dort sehr gut.',
  'PTFE Composite': 'PTFE Composite: nicht geeignet, wenn Schmutz ins Lager kommt.',
  'PTFE-Stahlfaserverbund': 'PTFE-Stahlfaserverbund: nicht geeignet, wenn Schmutz ins Lager kommt.',
};
/** Masse nach Reihe 60, 62, 63, 64: D, B (gängige Katalogwerte). */
const MASSE: Record<number, [number, number][]> = {
  50: [[80, 16], [90, 20], [110, 27], [130, 31]],
  40: [[68, 15], [80, 18], [90, 23], [110, 27]],
  30: [[55, 13], [62, 16], [72, 19], [90, 23]],
  60: [[95, 18], [110, 22], [130, 31], [150, 35]],
};
const REIHEN = ['60', '62', '63', '64'];
const kz = (d: number) => String(d / 5).padStart(2, '0');

export const AUFGABEN_MW_LAGER: Task[] = sauber([
  task({
    id: 'la37', karte: 'gleit', stufe: 1, familie: 'begruenden', src: mw('4.2.1'),
    title: 'PA, POM und PTFE',
    gen: () => ({ o: ord(3, 3, 3) }),
    text: () => 'In Gleitlagern stecken oft Kunststoffe. Wofür stehen die Abkürzungen?',
    asks: (p) => [
      W('PA', p.o[0], 'Polyamid', [['Polyacetal', 'Polyacetal ist ein anderer Name für POM.'], ['Polyacrylat', 'Polyacrylate kennt man z. B. als Acrylglas (PMMA).']]),
      W('POM', p.o[1], 'Polyoxymethylen', [['Polymethylmethacrylat', 'Das ist PMMA, das Acrylglas.'], ['Polypropylen', 'Das ist PP, z. B. für Behälter.']]),
      W('PTFE', p.o[2], 'Polytetrafluorethylen', [['Polyethylenterephthalat', 'Das ist PET, z. B. für Flaschen.'], ['Polyvinylidenfluorid', 'Das ist PVDF, ein anderer Fluorkunststoff.']]),
    ],
    tipps: () => ['P steht immer für Poly. Die anderen Buchstaben stecken im Rest des Namens.', 'PTFE enthält Fluor (F) und viermal etwas (tetra).', 'PA kennst du auch als Nylon, PTFE als Teflon.'],
    loesung: () => ['PA: Polyamid, z. B. Nylon. Zäh und verschleissfest.', 'POM: Polyoxymethylen, auch Polyacetal. Hart, masshaltig, gute Gleiteigenschaften.', 'PTFE: Polytetrafluorethylen, z. B. Teflon. Sehr kleine Reibung, verträgt viel Wärme.'],
  }),
  task({
    id: 'la38', karte: 'gleit', stufe: 3, familie: 'waswaere', src: `${K}zu Machine World, Kap. 4.2.2`,
    title: 'Gleitlager auswählen',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: ord(4) }),
    text: (p) => `${GW[p.i].frage} Welcher Gleitlagerwerkstoff passt am besten?`,
    asks: (p) => [W('Werkstoff', p.o[0], GW[p.i].name, GW[p.i].falsch.map((x) => [x, GW_WHY[x]] as [string, string]))],
    tipps: () => ['Schreib heraus, was verlangt ist: Last, Tempo, Wärme, Schmutz, Wartung.', 'Streiche zuerst, was für eine Anforderung nicht geeignet ist.', 'PTFE gleitet trocken, mag aber keinen Schmutz. Sinterbronze hat Öl in den Poren.'],
    loesung: (p) => [`${GW[p.i].name}. ${GW[p.i].warum}`, `Eignung laut Tabelle im Buch: ${GW[p.i].w.map(([a, b]) => `${a} ${b}`).join(', ')} (++ sehr gut, + gut, 0 geeignet, − nicht geeignet).`],
  }),
  task({
    id: 'la39', karte: 'gleit', stufe: 2, familie: 'bild', src: `${THEORIE}4.2.2`,
    title: 'Wo liegt die Welle im Ölfilm?',
    gen: () => ({ r: mische(3), o: ord(3) }),
    draw: (p) => B.wellenLage(p.r),
    text: () => 'Eine Welle dreht im Uhrzeigersinn in einem Gleitlager mit hydrodynamischer Schmierung. Die Last drückt nach unten. Der rote Punkt ist die Wellenmitte, das Spiel ist stark übertrieben. a) Welches Bild zeigt den Stillstand? b) Welches Bild zeigt die höchste Drehzahl? c) Was hebt die Welle an?',
    asks: (p) => {
      const r = p.r.map(String), why = ['Hier liegt die Welle unten auf der Lagerschale. Das ist der Stillstand.', 'Hier ist der Ölfilm noch dünn und die Welle liegt weit neben der Mitte. Das ist eine kleine Drehzahl.', 'Hier liegt die Welle fast in der Mitte. Das ist die hohe Drehzahl.'];
      return [bst('a) Stillstand', r, '0', (x) => why[+x]), bst('b) höchste Drehzahl', r, '2', (x) => why[+x]),
        W('c) Ursache', p.o[0], 'Der Druck im Öl, das in den Keilspalt gezogen wird', [['Der Druck einer Pumpe, die Öl von unten zuführt', 'Das wäre die hydrostatische Schmierung.'], ['Die Fliehkraft, die die Welle von der Schale wegzieht', 'Eine ausgewuchtete Welle hat keine Fliehkraft, die sie anhebt.']])];
    },
    tipps: () => ['Im Stillstand gibt es keinen Öldruck. Wo liegt die Welle dann?', 'Je schneller die Welle dreht, desto mehr Öl zieht sie in den Spalt.', 'Mehr Druck hebt die Welle weiter zur Mitte.'],
    loesung: (p) => [`a) ${AE[p.r.indexOf(0)]}: Die Welle liegt unten auf.`, `b) ${AE[p.r.indexOf(2)]}: Je höher die Drehzahl, desto näher liegt die Wellenmitte bei der Lagermitte.`, 'c) Die Welle zieht Öl in den enger werdenden Spalt. Dort staut es sich, der Druck steigt und hebt die Welle an.', 'Die Lage der Welle hängt also von der Drehzahl ab. Ganz zentrisch läuft sie mit einem einzigen Schmierkeil nicht.'],
  }),
  task({
    id: 'la40', karte: 'spezial', stufe: 2, familie: 'begruenden', src: `${THEORIE}4.2.2`,
    title: 'Mehrflächenlager',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.mehrflaechen(),
    text: () => 'Das Bild zeigt ein Gleitlager mit drei Lagerflächen. Das Spiel ist stark übertrieben. a) Was bringt diese Bauart bei hoher Drehzahl? b) Die Drehzahl ändert sich oft. Welche Ausführung passt dann?',
    asks: (p) => [
      W('a) Vorteil', p.o[0], 'Mehrere Schmierkeile drücken die Welle in die Mitte', [['Mehrere Pumpen drücken das Öl durch die drei Flächen', 'Der Druck entsteht durch die Drehung. Das Lager arbeitet hydrodynamisch.'], ['Mehrere Flächen tragen die Welle trocken, ohne Öl', 'Ohne Öl gibt es keinen Schmierkeil und keinen Druck.']]),
      W('b) Ausführung', p.o[1], 'Lager mit Kippsegmenten', [['Lager mit Dichtringen', 'Dichtringe halten Öl und Schmutz zurück. Den Schmierkeil ändern sie nicht.'], ['Lager mit dickerer Schale', 'Eine dickere Schale passt den Spalt nicht an.']]),
    ],
    tipps: () => ['Die Pfeile zeigen die Kräfte aus dem Öldruck.', 'Was passiert mit der Welle, wenn von drei Seiten gedrückt wird?', 'Zu b): Der Keilspalt soll sich selbst einstellen. Dafür müssen sich die Flächen neigen können.'],
    loesung: () => ['a) Jede Fläche bildet einen eigenen Schmierkeil. Die Kräfte wirken gegeneinander und halten die Welle in der Mitte.', 'b) Kippsegmente: Jede Fläche kann sich neigen. So stellt sich der Keilspalt bei jeder Drehzahl selbst richtig ein.'],
  }),
  task({
    id: 'la41', karte: 'waelz', stufe: 1, familie: 'bild', src: `${THEORIE}4.2.3`,
    title: 'Aufbau eines Kugellagers',
    gen: () => {
      const T = ['Aussenring', 'Dichtring', 'Innenring', 'Wälzkörper', 'Käfig'];
      const [a, b] = mische(5);
      return { T, a, b, f: [mische(5).filter((x) => x !== a).slice(0, 3), mische(5).filter((x) => x !== b).slice(0, 3)], o: ord(4, 4, 3) };
    },
    draw: () => B.aufbau(),
    text: (p) => `Das Bild zeigt ein abgedichtetes Kugellager im Schnitt. a) Wie heisst Teil ${p.a + 1}? b) Wie heisst Teil ${p.b + 1}? c) Wozu dient der Käfig vor allem?`,
    asks: (p) => {
      const wie = ['Der Aussenring ist Teil 1. Er sitzt im Gehäuse.', 'Der Dichtring ist Teil 2. Er schliesst den Raum zwischen den Ringen ab.', 'Der Innenring ist Teil 3. Er sitzt auf der Welle.', 'Der Wälzkörper ist Teil 4, hier eine Kugel.', 'Der Käfig ist Teil 5. Er liegt zwischen den Kugeln.'];
      const q = (k: string, o: number[], a: number, f: number[]) => W(k, o, p.T[a], f.map((x) => [p.T[x], wie[x]] as [string, string]));
      return [q(`a) Teil ${p.a + 1}`, p.o[0], p.a, p.f[0]), q(`b) Teil ${p.b + 1}`, p.o[1], p.b, p.f[1]),
        W('c) Käfig', p.o[2], 'Er hält die Kugeln auf Abstand', [['Er überträgt die Kraft zwischen den Ringen', 'Die Kraft geht über die Kugeln. Der Käfig trägt keine Last.'], ['Er hält das Fett im Lager zurück', 'Das ist die Aufgabe des Dichtrings.']])];
    },
    tipps: () => ['Die Wellenachse liegt unten. Welcher Ring liegt näher bei der Welle?', 'Schraffierte Teile mit grosser Fläche sind die Ringe.', 'Ohne Käfig würden sich die Kugeln berühren und aneinander reiben.'],
    loesung: (p) => [`a) Teil ${p.a + 1}: ${p.T[p.a]}.`, `b) Teil ${p.b + 1}: ${p.T[p.b]}.`, 'c) Der Käfig verteilt die Wälzkörper gleichmässig und verhindert, dass sie sich berühren. Bei einigen Lagern hält er sie auch zusammen, wenn das Lager offen ist.', 'Werkstoff der Wälzkörper: meist Wälzlagerstahl, z. B. 100CrMo6. Für hohe Drehzahl und Temperatur auch Keramik, z. B. Siliziumnitrid.'],
  }),
  task({
    id: 'la42', karte: 'waelz', stufe: 3, familie: 'bild', src: mw('4.2.2'),
    title: 'Kraftpfeile zum Lager wählen',
    gen: () => {
      const a = pick(['pendelkugel', 'tonne', 'schulter', 'nu', 'rille', 'schraegR'] as (keyof typeof LAGER42)[]);
      const v = [LAGER42[a][1], ...LAGER42[a][2]];
      return { a, r: mische(4).map((i) => v[i]) };
    },
    draw: (p) => B.pfeilTafel(p.a, p.r.map((x) => PF[x][0])),
    text: (p) => `Viermal dasselbe Lager: ein ${LAGER42[p.a][0]}. Die Pfeile zeigen, welche Kräfte es aufnehmen soll. Die axialen Pfeile drücken auf den Innenring, lange Pfeile heissen grosse Kraft. Welches Bild stimmt?`,
    asks: (p) => [bst('Bild', p.r, LAGER42[p.a][1], (x) => PF[x][1])],
    tipps: () => ['Suche an beiden Ringen die Schultern und Borde.', 'Drücke in Gedanken den Innenring nach rechts: Kann er den Wälzkörper mitnehmen, und hält der Aussenring dagegen?', 'Mach dasselbe nach links.'],
    loesung: (p) => [`Bild ${AE[p.r.indexOf(LAGER42[p.a][1])]}. ${LAGER42[p.a][3]}`, 'Grosse Radialkraft: Rollen- und Nadellager (Linienberührung). Grosse Axialkraft: Axial-, Kegelrollen- und Schrägkugellager.'],
  }),
  task({
    id: 'la43', karte: 'lagerung', stufe: 2, familie: 'bild', src: mw('4.2.3'),
    title: 'Festlager oder Loslager?',
    gen: () => ({ o: ord(2, 2, 3) }),
    draw: () => B.zweiStellen(),
    text: () => 'Bei beiden Lagerstellen sind Innenring und Aussenring links und rechts geklemmt. a) Was ist A? b) Was ist B? c) Warum sind sie trotz gleichem Einbau verschieden?',
    asks: (p) => [
      W('a) Lager A', p.o[0], 'Festlager', [['Loslager', 'Die Kugeln stützen beide Ringe in beide Richtungen. Im Lager kann nichts verschieben.']]),
      W('b) Lager B', p.o[1], 'Loslager', [['Festlager', 'Der Innenring hat keine Borde. Er kann mit der Welle zwischen den Rollen wandern.']]),
      W('c) Grund', p.o[2], 'Bei B ist der Innenring ohne Borde, die Rollen lassen ihn wandern', [['Bei B hält die Mutter schwächer, weil sie ein anderes Gewinde hat', 'Beide Muttern klemmen den Innenring fest. Darauf kommt es nicht an.'], ['Bei A sind zwei Kugelreihen vorhanden, darum ist die Reibung grösser', 'Die Reibung hält das Lager nicht. Entscheidend sind die Laufbahnen.']]),
    ],
    tipps: () => ['Prüfe alle acht Berührungsstellen: Welle zu Innenring, Innenring zu Wälzkörper, Wälzkörper zu Aussenring, Aussenring zu Gehäuse, je links und rechts.', 'Kann der Innenring in Achsrichtung an den Wälzkörpern vorbei?', 'Schau die Laufbahn am Innenring an: Rille oder glatt?'],
    loesung: () => ['a) A (Pendelkugellager) ist ein Festlager. An allen acht Stellen ist die Axialrichtung gesperrt.', 'b) B (Zylinderrollenlager, Bauform NU) ist ein Loslager. Die Verschiebung passiert im Lager selbst.', 'c) Der Innenring bei B hat keine Borde. Darum dürfen bei dieser Bauform beide Ringe fest eingebaut sein.'],
  }),
  task({
    id: 'la44', karte: 'lagerung', stufe: 2, familie: 'bild', src: `${THEORIE}4.2.3`,
    title: 'Kurze Welle mit etwas Spiel',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.schwimmend(),
    text: () => 'Beide Innenringe sitzen fest auf der Welle. Zwischen Aussenring und Deckel bleibt auf jeder Seite ein kleiner Spalt s. a) Wie heisst diese Lagerung? b) Für welche Welle passt sie?',
    asks: (p) => [
      W('a) Lagerung', p.o[0], 'Schwimmende Lagerung', [['Fest-/Loslagerung', 'Dann wäre ein Lager auf beiden Seiten axial fest. Hier hat jedes Lager Spiel.'], ['Angestellte Lagerung', 'Dort werden zwei schräg tragende Lager gegeneinander gedrückt, ohne Spalt.']]),
      W('b) passende Welle', p.o[1], 'Kurze Welle, etwas Axialspiel ist erlaubt', [['Lange Welle, die sich stark erwärmt', 'Bei einer langen Welle ist die Dehnung grösser als der Spalt. Hier braucht es Fest- und Loslager.'], ['Arbeitsspindel, die axial genau laufen muss', 'Die Welle kann um das Spiel hin und her wandern. Das ist für eine Spindel zu ungenau.']]),
    ],
    tipps: () => ['Kann sich die Welle mit den Lagern nach links und rechts bewegen?', 'Beide Lager sind gleich eingebaut. Keines hält in beide Richtungen.', 'Überlege, was bei Erwärmung und bei genauer Bearbeitung stört.'],
    loesung: () => ['a) Schwimmende Lagerung: Beide Lager sind Loslager mit kleinem Einbauspiel.', 'b) Sie passt für kurze Wellen, die sich axial leicht bewegen dürfen. Vorteil: schnell montiert und günstig.'],
  }),
  task({
    id: 'la45', karte: 'lagerung', stufe: 3, familie: 'waswaere', src: `${THEORIE}4.2.3`,
    title: 'Angestellt und warm',
    gen: () => ({ art: pick(['O', 'X'] as const), o: ord(3, 3) }),
    draw: (p) => anordnung(p.art, { frage: true }),
    text: () => 'Zwei Kegelrollenlager sind gegeneinander angestellt. Die Welle wird wärmer als das Gehäuse und dehnt sich in der Länge. a) Was passiert dadurch mit dem Lagerspiel? b) Welche Anordnung hat das kleinere Kippspiel?',
    asks: (p) => [
      W('a) Lagerspiel', p.o[0], p.art === 'O' ? 'Es wird grösser' : 'Es wird kleiner', [[p.art === 'O' ? 'Es wird kleiner' : 'Es wird grösser', p.art === 'O' ? 'Die Innenringe wandern nach aussen, weg von den Rollen. Es entsteht Luft.' : 'Die Innenringe wandern nach aussen und drücken auf die Rollen. Die Luft verschwindet.'], ['Es bleibt genau gleich', 'Die Innenringe sitzen auf der Welle und wandern mit ihr nach aussen.']]),
      W('b) kleineres Kippspiel', p.o[1], 'Die O-Anordnung', [['Die X-Anordnung', 'Bei X liegen die Druckpunkte näher beisammen. Die Stützbasis H ist kleiner.'], ['Beide sind gleich', 'Die Stützbasis H ist verschieden gross.']]),
    ],
    tipps: () => ['Die Innenringe sitzen auf der Welle, die Aussenringe im Gehäuse.', 'Dehnt sich die Welle, wandern die Innenringe auseinander.', 'Bewegen sich die Innenringe dabei auf die Rollen zu oder von ihnen weg?'],
    loesung: (p) => [
      `Das Bild zeigt die ${p.art}-Anordnung.`,
      p.art === 'O' ? 'a) Die Innenringe wandern nach aussen, weg von den Rollen: Das Lagerspiel wird grösser. Das ist der Nachteil der O-Anordnung.' : 'a) Die Innenringe wandern nach aussen und drücken auf die Rollen: Das Lagerspiel wird kleiner. Im schlimmsten Fall klemmt das Lager.',
      'b) Die O-Anordnung. Ihre Stützbasis H ist grösser, darum kippt die Welle weniger.',
      'Hier zählt nur die Längsdehnung. Dass die Ringe auch dicker werden, ist nicht berücksichtigt.',
    ],
  }),
  task({
    id: 'la46', karte: 'lagerung', stufe: 2, familie: 'bild', src: mw('4.2.4'),
    title: 'Seilrolle und Laufrad-Achse',
    gen: () => ({ o: ord(2, 2, 3) }),
    draw: () => B.umlauf(),
    text: () => 'A: Eine Seilrolle dreht auf einer festen Achse. B: Die Achse eines Laufrads dreht im festen Gehäuse. Die Kraft F zeigt immer nach unten. Welcher Ring hat a) bei A und b) bei B Umfangslast? c) Was heisst das für den Sitz?',
    asks: (p) => [
      W('a) A, Seilrolle', p.o[0], 'Aussenring', [['Innenring', 'Der Innenring sitzt auf der festen Achse. Die Kraft trifft ihn immer an derselben Stelle: Punktlast.']]),
      W('b) B, Laufrad-Achse', p.o[1], 'Innenring', [['Aussenring', 'Der Aussenring steht im Gehäuse. Die Kraft trifft ihn immer an derselben Stelle: Punktlast.']]),
      W('c) Sitz', p.o[2], 'Der Ring mit Umfangslast sitzt fest', [['Der Ring mit Punktlast sitzt fest', 'Punktlast lässt den Ring nicht wandern. Er darf leicht verschiebbar sein.'], ['Beide Ringe sitzen mit Spiel', 'Der Ring mit Umfangslast würde auf seinem Sitz wandern und ihn ausschleifen.']]),
    ],
    tipps: () => ['Welcher Ring dreht sich mit?', 'Beim mitdrehenden Ring wandert die Laststelle rund um den Umfang.', 'Beim stehenden Ring trifft die Last immer denselben Punkt.'],
    loesung: () => ['a) Bei A dreht der Aussenring mit der Rolle: Umfangslast. Der Innenring hat Punktlast.', 'b) Bei B dreht der Innenring mit der Achse: Umfangslast. Der Aussenring hat Punktlast.', 'c) Umfangslast: leichte Übergangs- oder Übermasspassung. Punktlast: leichte Übergangs- oder Spielpassung.', 'Wechselt die Lastrichtung oft, z. B. bei Elektromotoren, können beide Ringe eine Übergangspassung bekommen.'],
    loesungsbild: () => B.umlauf({ loesung: true }),
  }),
  task({
    id: 'la47', karte: 'lagerung', stufe: 2, familie: 'bild', src: mw('4.2.5'),
    title: 'So entsteht der Ölnebel',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.oelnebel(),
    text: () => 'Das Bild zeigt eine Ölnebelschmierung. a) Warum steigt das Öl im Rohr 2 hoch? b) Wozu dient das Blech 3? c) Was macht die Druckluft im Lager noch?',
    asks: (p) => [
      W('a) Öl steigt', p.o[0], 'In der Engstelle 1 ist der Druck kleiner', [['In der Engstelle 1 ist der Druck grösser', 'Umgekehrt. In der Engstelle strömt die Luft schneller, der Druck sinkt.'], ['Eine Pumpe im Behälter drückt das Öl hoch', 'Im Bild gibt es keine Pumpe. Die strömende Luft saugt das Öl an.']]),
      W('b) Blech 3', p.o[1], 'Es fängt grosse Tropfen ab', [['Es verengt das Rohr weiter', 'Die Engstelle ist Teil 1. Das Blech steht quer im Strom.'], ['Es erwärmt das Öl im Rohr', 'Das Blech ist nicht geheizt. Es trennt Tropfen und Nebel.']]),
      W('c) Druckluft', p.o[2], 'Sie kühlt das Lager', [['Sie reinigt das Öl', 'Reinigen müsste ein Filter.'], ['Sie hebt die Welle an', 'Das wäre ein aerostatisches Luftlager.']]),
    ],
    tipps: () => ['Durch eine enge Stelle muss die gleiche Luft schneller strömen.', 'Schnelle Strömung heisst kleiner Druck. So arbeitet auch ein Zerstäuber.', 'Verfolge, was nach dem Blech weiterfliegt und was zurücktropft.'],
    loesung: () => ['a) In der Venturidüse strömt die Luft schneller, der Druck sinkt. Der Unterdruck saugt Öl durch das Steigrohr an.', 'b) Grosse Tropfen prallen auf das Blech und tropfen in den Behälter zurück. Nur feiner Nebel geht weiter.', 'c) Der Luftstrom kühlt. Darum passt die Ölnebelschmierung zu sehr schnell laufenden Lagern.'],
  }),
  task({
    id: 'la48', karte: 'waelz', stufe: 2, familie: 'umgekehrt', src: mw('4.2.6'),
    title: 'Vom Mass zum Kurzzeichen',
    gen: buch({ d: 50, i: 2, o: ord(4) }, () => ({ d: pick([30, 40, 50, 60]), i: pick([0, 1, 2, 3]), o: ord(4) })),
    draw: (p) => B.massBild(p.d, MASSE[p.d][p.i][0], MASSE[p.d][p.i][1], MASSE[p.d].map(([D, b], j) => [REIHEN[j], D, b])),
    text: (p) => `Gesucht ist ein einreihiges Rillenkugellager mit d = ${p.d} mm, D = ${MASSE[p.d][p.i][0]} mm und B = ${MASSE[p.d][p.i][1]} mm. Die Tabelle zeigt die Lagerreihen für diese Bohrung. Wie heisst das Kurzzeichen?`,
    asks: (p) => {
      const j = p.i === 0 ? 1 : p.i - 1;
      return [W('Kurzzeichen', p.o[0], REIHEN[p.i] + kz(p.d), [
        [REIHEN[j] + kz(p.d), `Die Reihe ${REIHEN[j]} hat bei d = ${p.d} mm den Aussendurchmesser D = ${MASSE[p.d][j][0]} mm.`],
        [REIHEN[p.i] + p.d, `Die letzten zwei Ziffern sind die Bohrungskennzahl, nicht der Durchmesser: ${p.d} : 5 = ${kz(p.d)}.`],
        [kz(p.d) + REIHEN[p.i], 'Zuerst kommt die Lagerreihe, dann die Bohrungskennzahl.'],
      ])];
    },
    tipps: () => ['Suche in der Tabelle die Zeile, in der D und B passen. Das gibt die Lagerreihe.', 'Bohrungskennzahl = d : 5 (ab d = 20 mm), immer zweistellig.', 'Kurzzeichen = Lagerreihe + Bohrungskennzahl.'],
    loesung: (p) => ['Kurzzeichen = Lagerreihe + Bohrungskennzahl', `Lagerreihe: D = ${MASSE[p.d][p.i][0]} mm und B = ${MASSE[p.d][p.i][1]} mm gehören zur Reihe ${REIHEN[p.i]}.`, `Bohrungskennzahl: ${p.d} : 5 = ${kz(p.d)}.`, `Das Lager heisst ${REIHEN[p.i]}${kz(p.d)}.`, 'Die Ziffer 6 steht für das einreihige Rillenkugellager. Die zweite Ziffer ist die Durchmesserreihe: je grösser, desto dicker und breiter das Lager bei gleicher Bohrung.'],
  }),
  task({
    id: 'la49', karte: 'waelz', stufe: 2, familie: 'kette', src: `${THEORIE}4.2.3`,
    title: 'NU-Lager entschlüsseln',
    gen: buch({ m: '22', k: 12, o: ord(3, 3) }, () => ({ m: pick(['2', '22', '3', '23']), k: pick([6, 8, 9, 10, 12, 14, 16]), o: ord(3, 3) })),
    text: (p) => `Auf einem Lager steht NU${p.m}${String(p.k).padStart(2, '0')}. a) Welche Lagerart ist das? b) Welche Bohrung d hat es? c) Ein anderes Lager hat dieselbe Massreihe und dieselbe Bohrungskennzahl. Was ist dann sicher gleich?`,
    asks: (p) => [
      W('a) Lagerart', p.o[0], 'Zylinderrollenlager', [['Nadellager', 'Nadellager haben andere Zeichen. NU steht für ein Zylinderrollenlager, dessen Innenring keine Borde hat.'], ['Kegelrollenlager', 'Kegelrollenlager beginnen mit der Ziffer 3.']]),
      { k: 'b) d', unit: 'mm', v: p.k * 5, d: 0 },
      W('c) gleich sind', p.o[1], 'Bohrung, Aussendurchmesser und Breite', [['Tragzahl, Drehzahl und Reibung', 'Diese Werte hängen von der Lagerart ab. Die Massreihe legt nur die Aussenmasse fest.'], ['Lagerart, Käfig und Schmierung', 'Die Lagerart steht ganz vorne im Kurzzeichen und darf verschieden sein.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.k, msg: 'Das ist die Bohrungskennzahl. Ab 04 gilt: d = Kennzahl · 5.' }],
    tipps: () => ['Von vorne: Lagerart, dann Massreihe, zuletzt zwei Ziffern für die Bohrung.', 'd = Kennzahl · 5 (ab 04)', 'Massreihe: Sie legt Breite und Durchmesser fest.'],
    loesung: (p) => [eq('d = Kennzahl · 5'), 'a) NU ist ein Zylinderrollenlager. Der Innenring hat keine Borde, es ist ein Loslager.', `b) ${eq(`d = ${p.k} · 5 = ${p.k * 5} mm`)}`, `c) Die Massreihe steckt in «${p.m}». Lager mit gleicher Massreihe und Bohrung haben gleiche Aussenmasse. So kann man ein Rillenkugellager gegen ein Zylinderrollenlager tauschen.`],
  }),
  task({
    id: 'la50', karte: 'einteilung', stufe: 2, familie: 'begruenden', src: mw('4.2.12'),
    title: 'Vergleich: drei weitere Punkte',
    gen: () => ({ o: ord(3, 3, 3) }),
    text: () => 'Vergleiche ein Gleitlager mit einem Rillenkugellager. Für welches Lager trifft die Aussage zu?',
    asks: (p) => [
      W('a) Geringere Tragfähigkeit bei gleicher Baugrösse', p.o[0], 'Rillenkugellager', [['Gleitlager', 'Das Gleitlager trägt auf der ganzen Fläche. Es hält bei gleicher Grösse mehr aus.'], ['Für beide gleich', 'Fläche und Punkt tragen nicht gleich viel.']]),
      W('b) Geringe Rundlaufgenauigkeit', p.o[1], 'Gleitlager', [['Rillenkugellager', 'Das Kugellager hat sehr wenig Spiel und führt die Welle genau.'], ['Für beide gleich', 'Das Spiel ist verschieden gross.']]),
      W('c) Axial- und Radialkraft in einem Lager möglich', p.o[2], 'Für beide gleich', [['Nur Rillenkugellager', 'Auch ein Gleitlager kann das: Eine Buchse mit Bund stützt radial und axial.'], ['Nur Gleitlager', 'Auch das Rillenkugellager nimmt neben der Radialkraft etwas Axialkraft auf.']]),
    ],
    tipps: () => ['Kugel: Punktberührung. Gleitlager: ganze Fläche.', 'Wie viel Spiel braucht der Ölfilm im Gleitlager?', 'Denk an eine Gleitbuchse mit Bund.'],
    loesung: () => [
      'a) Rillenkugellager: Die Kugeln berühren die Ringe nur auf kleinen Punkten.',
      'b) Gleitlager: Es braucht Spiel für den Ölfilm. Die Welle liegt nicht genau in der Mitte.',
      'c) Beide: Rillenkugellager von Natur aus, Gleitlager als Buchse mit Bund.',
      'Die ganze Liste. Rillenkugellager: unempfindlich gegen Drehzahländerung, wartungsfrei (abgedichtet), wenig Wärme, reibungsarmes Anfahren. Gleitlager: hoher Anlaufwiderstand.',
      'Für beide vertretbar: hohe Drehzahl, hohe Lebensdauer, preisgünstig. Beim Gleitlager gilt das nur mit gutem Ölfilm und bei wenig Anläufen.',
    ],
  }),
  task({
    id: 'la51', karte: 'lagerung', stufe: 3, familie: 'bild', src: mw('4.2.16'),
    title: 'Sägewelle lesen',
    gen: () => ({ o: ord(3, 3, 3, 3) }),
    draw: () => B.saegewelle(),
    text: () => 'Die Welle einer Kreissäge dreht im festen Gehäuse. Das Sägeblatt sitzt links. Die Zeichnung zeigt keine Ölbohrungen und keine Ölleitung. a) Welches ist das Festlager? b) Welches ist das Loslager? c) Welcher Schmierstoff passt? d) Welche Toleranzen passen an der Stelle B für Welle und Gehäuse?',
    asks: (p) => [
      W('a) Festlager', p.o[0], 'A, zwei Schrägkugellager', [['A, zwei Rillenkugellager', 'Die Schultern der Ringe sind verschieden hoch. Das sind Schrägkugellager.'], ['B, ein Zylinderrollenlager', 'Der Innenring von B hat keine Borde. Er hält die Welle axial nicht.']]),
      W('b) Loslager', p.o[1], 'B, ein Zylinderrollenlager', [['B, ein Nadellager', 'Nadeln wären viel länger als dick. Hier ist die Rolle fast so dick wie lang.'], ['A, zwei Schrägkugellager', 'Die zwei Lager in A halten zusammen beide Axialrichtungen.']]),
      W('c) Schmierstoff', p.o[2], 'Fett, beim Einbau eingefüllt', [['Öl aus einem Ölbad', 'Ein Ölbad bräuchte einen Ölstand im Gehäuse, der bis zu den unteren Wälzkörpern reicht.'], ['Öl aus einem Ölumlauf', 'Ein Ölumlauf bräuchte Bohrungen für Zulauf und Rücklauf.']]),
      W('d) Toleranzen bei B', p.o[3], 'Welle k6, Gehäuse H7', [['Welle f7, Gehäuse H7', 'Mit f7 hat der Innenring Spiel. Er hat Umfangslast und würde auf der Welle wandern.'], ['Welle g6, Gehäuse P7', 'Vertauscht: Der Ring mit Umfangslast (innen) hätte Spiel, der Ring mit Punktlast (aussen) Übermass.']]),
    ],
    tipps: () => ['Welches Lager ist innen und aussen so gestützt, dass die Welle nicht wandern kann?', 'Schau die Wälzkörper und die Schultern an den Ringen genau an.', 'Zu d): Die Welle dreht, die Last steht. Innenring = Umfangslast = fester Sitz.'],
    loesung: () => [
      'a) A ist das Festlager: zwei Schrägkugellager in O-Anordnung. Die Innenringe klemmen zwischen Wellenschulter und Distanzhülse mit Mutter, die Aussenringe zwischen Deckel und Gehäuseschulter.',
      'b) B ist das Loslager: Zylinderrollenlager, Bauform NU. Die Welle dehnt sich im Lager selbst.',
      'c) Fett. Es gibt weder Zulauf noch Rücklauf für Öl.',
      'd) Innenring mit Umfangslast: fester Sitz, z. B. k6. Aussenring mit Punktlast: z. B. H7. Je nach Last und Drehzahl gibt der Lagerkatalog auch andere Werte an, z. B. m5 oder K6.',
    ],
    loesungsbild: () => B.saegewelle({ druck: true }),
  }),
  task({
    id: 'la52', karte: 'lagerung', stufe: 3, familie: 'bild', src: mw('4.2.17 a und c'),
    title: 'Schneckenwelle lagern',
    gen: () => ({ o: ord(3, 3, 4) }),
    draw: () => B.schneckenwelle({ nummern: true }),
    text: () => 'Die Schneckenwelle bekommt durch die Schnecke eine grosse Axialkraft, je nach Drehsinn nach links oder rechts. a) Was ist A? b) Was ist B? c) Welche drei Teile 1, 2, 3 sichern die Lager axial?',
    asks: (p) => [
      W('a) Lager A', p.o[0], 'Festlager, zwei Schrägkugellager', [['Loslager, zwei Schrägkugellager', 'Innen- und Aussenringe sind auf beiden Seiten geklemmt. A hält die Welle fest.'], ['Festlager, zwei Rillenkugellager', 'Die Schultern sind ungleich hoch. Das sind Schrägkugellager.']]),
      W('b) Lager B', p.o[1], 'Loslager, ein Zylinderrollenlager', [['Festlager, ein Zylinderrollenlager', 'Der Innenring hat keine Borde. Er kann mit der Welle wandern.'], ['Loslager, ein Tonnenlager', 'Tonnenrollen sind bauchig und der Aussenring ist kugelig. Hier ist die Rolle gerade.']]),
      W('c) Teile 1, 2, 3', p.o[2], 'Nutmutter, Sicherungsring, Deckel', [['Distanzhülse, Sicherungsring, Deckel', 'Teil 1 sitzt auf einem Gewinde. Es ist eine Mutter.'], ['Nutmutter, Wellendichtring, Deckel', 'Teil 2 sitzt in einer Nut der Welle. Der Dichtring ist das Rechteck mit dem Kreuz.'], ['Nutmutter, Sicherungsring, Gehäuse', 'Teil 3 hat eine andere Schraffur als das Gehäuse. Es ist der angeschraubte Deckel.']]),
    ],
    tipps: () => ['Welche Lagerstelle hält die Axialkraft in beide Richtungen?', 'Vergleiche die Schultern links und rechts der Kugeln.', 'Zu c): Gewinde, Nut in der Welle oder angeschraubt am Gehäuse?'],
    loesung: () => [
      'a) A ist das Festlager: zwei Schrägkugellager, gegeneinander eingebaut (X-Anordnung). Jedes nimmt eine Axialrichtung auf.',
      'b) B ist das Loslager: Zylinderrollenlager, Bauform NU.',
      'c) Festlager: Innenringe zwischen Wellenschulter und Nutmutter (1), Aussenringe zwischen Gehäuseschulter und Deckel.',
      'Loslager: Innenring zwischen Wellenschulter und Sicherungsring (2), Aussenring zwischen Gehäuseschulter und Deckel (3).',
    ],
    loesungsbild: () => B.schneckenwelle({ druck: true }),
  }),
  task({
    id: 'la53', karte: 'lagerung', stufe: 2, familie: 'bild', src: mw('4.2.17 b'),
    title: 'Schneckenradwelle lagern',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.radwelle(),
    text: () => 'Das Schneckenrad sitzt in der Mitte der Welle. a) Was ist A? b) Was ist B? c) Was hält den Innenring von B axial?',
    asks: (p) => [
      W('a) Lager A', p.o[0], 'Loslager, Zylinderrollenlager', [['Festlager, Zylinderrollenlager', 'Der Innenring hat keine Borde. Er kann axial wandern.'], ['Loslager, Rillenkugellager', 'Der Wälzkörper ist ein Rechteck im Schnitt, also eine Rolle.']]),
      W('b) Lager B', p.o[1], 'Festlager, Rillenkugellager', [['Festlager, Schrägkugellager', 'Die Schultern sind links und rechts gleich hoch. Das ist ein Rillenkugellager.'], ['Loslager, Rillenkugellager', 'Beide Ringe sind links und rechts geklemmt. Hier kann nichts verschieben.']]),
      W('c) Innenring von B', p.o[2], 'Distanzhülse und Nutmutter', [['Wellenschulter und Sicherungsring', 'Die Welle hat neben B keine Schulter, und rechts sitzt ein Teil auf einem Gewinde.'], ['Gehäuseschulter und Deckel', 'Diese Teile klemmen den Aussenring.']]),
    ],
    tipps: () => ['Kugel oder Rolle? Schultern gleich hoch oder verschieden?', 'Welche Ringe sind links und rechts geklemmt?', 'Suche direkt neben dem Innenring von B, was ihn links und rechts berührt.'],
    loesung: () => ['a) A ist das Loslager: Zylinderrollenlager, Bauform NU.', 'b) B ist das Festlager: Rillenkugellager. Es hält die Radwelle in beide Richtungen.', 'c) Links die Distanzhülse, rechts die Nutmutter. Der Aussenring klemmt zwischen Gehäuseschulter und Deckel.'],
  }),
  task({
    id: 'la54', karte: 'spezial', stufe: 2, familie: 'bild', src: mw('4.2.9'),
    title: 'Magnetlager',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.magnetlager(),
    text: () => 'Die Welle schwebt zwischen Elektromagneten. a) Die Welle sinkt ein wenig ab. Was macht der Regler? b) Wo passt ein Magnetlager gut? c) Was ist ein Nachteil?',
    asks: (p) => [
      W('a) Regler', p.o[0], 'Er gibt den oberen Magneten mehr Strom', [['Er gibt den unteren Magneten mehr Strom', 'Elektromagnete ziehen den Rotor an. Die unteren würden ihn noch weiter nach unten ziehen.'], ['Er schaltet alle Magnete kurz aus', 'Dann fällt die Welle ganz ab.']]),
      W('b) Anwendung', p.o[1], 'Schnelle Turbo-Vakuumpumpe', [['Radlager an einem Anhänger', 'Das ist zu teuer und braucht dauernd Strom. Hier genügen Wälzlager.'], ['Scharnier an einer Schranktüre', 'Hier genügt ein einfaches Gleitlager.']]),
      W('c) Nachteil', p.o[2], 'Braucht dauernd Strom und Regler', [['Nützt sich im Betrieb schnell ab', 'Die Teile berühren sich nicht. Es gibt keinen Verschleiss.'], ['Braucht viel Öl zum Schmieren', 'Ohne Berührung braucht es keinen Schmierstoff.']]),
    ],
    tipps: () => ['Ein Elektromagnet zieht Stahl nur an. Abstossen kann er ihn nicht.', 'Der Sensor misst die Lage, der Regler stellt den Strom.', 'Kein Kontakt heisst: kein Verschleiss, kein Öl, wenig Reibung.'],
    loesung: () => ['a) Die oberen Magnete bekommen mehr Strom und ziehen die Welle zurück in die Mitte. Das passiert dauernd und sehr schnell.', 'b) Beispiele: Turbo-Vakuumpumpen, schnelle Frässpindeln, Turboverdichter, Zentrifugen. Schwebebahnen nutzen dasselbe Prinzip.', 'c) Das Lager braucht Sensoren, Regler, Verstärker und Strom. Dafür gibt es kaum Reibung, keinen Verschleiss und kein Öl.'],
  }),
  task({
    id: 'la55', karte: 'spezial', stufe: 1, familie: 'waswaere', src: `${THEORIE}4.2.5`,
    title: 'Luftlager: zwei Arten',
    gen: () => {
      const L: [string, 0 | 1, string][] = [
        ['Der Schreibkopf einer Festplatte schwebt über der drehenden Scheibe. Es gibt keine Druckluft.', 0, 'Die drehende Scheibe reisst Luft mit. Der Luftfilm entsteht durch die Bewegung.'],
        ['Eine schnelle Frässpindel schwebt schon im Stillstand auf Druckluft.', 1, 'Die Druckluft erzeugt den Luftspalt. Die Bewegung braucht es dazu nicht.'],
        ['Eine Messmaschine fährt sehr langsam und trotzdem ohne Berührung auf einer Granitplatte.', 1, 'Bei langsamer Bewegung entsteht von selbst kein tragender Film. Es braucht Druckluft.'],
        ['Eine kleine Turbine berührt ihr Lager nur beim Anlaufen und Auslaufen. Danach trägt die Luft.', 0, 'Der Film entsteht erst ab einer gewissen Drehzahl. Das ist aerodynamisch.'],
      ];
      return { L, i: pick([0, 1, 2, 3]), o: ord(2, 3) };
    },
    text: (p) => `${p.L[p.i][0]} a) Welches Luftlager ist das? b) Welche Schmierung bei Öl arbeitet gleich?`,
    asks: (p) => {
      const N = ['Aerodynamisches Luftlager', 'Aerostatisches Luftlager'], H = ['Die hydrodynamische Schmierung', 'Die hydrostatische Schmierung'], a = p.L[p.i][1], w = p.L[p.i][2];
      return [W('a) Luftlager', p.o[0], N[a], [[N[1 - a], w]]), W('b) gleiches Prinzip', p.o[1], H[a], [[H[1 - a], a ? 'Dort erzeugt die Bewegung den Druck. Hier kommt er von aussen.' : 'Dort kommt der Druck von einer Pumpe. Hier erzeugt ihn die Bewegung.'], ['Die Ölnebelschmierung', 'Der Ölnebel schmiert Wälzlager. Er trägt die Welle nicht.']])];
    },
    tipps: () => ['Dynamisch = durch Bewegung. Statisch = auch im Stillstand.', 'Woher kommt der Druck: von der Bewegung oder aus der Leitung?', 'Aero heisst Luft, hydro heisst Flüssigkeit.'],
    loesung: (p) => [`a) ${p.L[p.i][1] ? 'Aerostatisch' : 'Aerodynamisch'}. ${p.L[p.i][2]}`, 'b) Aerodynamisch arbeitet wie hydrodynamisch (Bewegung), aerostatisch wie hydrostatisch (Druck von aussen).', 'Luftlager haben sehr wenig Reibung und keinen Verschleiss. Sie tragen aber weniger als Öllager.'],
  }),
  task({
    id: 'la56', karte: 'gleit', stufe: 3, familie: 'rechnen', src: `${K}zu Machine World, Kap. 4.2.2`,
    title: 'Der Kugelbrunnen',
    gen: buch({ d: 1.0, df: 0.6 }, () => { const d = pick([0.8, 1.0, 1.2, 1.4]); return { d, df: Math.round(d * pick([0.5, 0.55, 0.6]) * 100) / 100 }; }),
    draw: (p) => B.kugelbrunnen(`⌀${fmt(p.d, 1)} m`, `⌀${fmt(p.df, 2)} m`),
    text: (p) => `Eine schwere Granitkugel lässt sich von Hand drehen, weil sie auf einem Wasserfilm schwimmt. Das ist eine hydrostatische Lagerung. Kugel: d = ${fmt(p.d, 1)} m, Dichte ϱ = 2700 kg/m³. Das Wasser trägt auf einer Kreisfläche mit d_F = ${fmt(p.df, 2)} m (von oben gesehen). Annahme: Der Druck ist überall gleich, g = 9,81 N/kg. a) Welche Masse hat die Kugel? b) Wie gross ist ihre Gewichtskraft? c) Welcher Wasserdruck hebt sie?`,
    asks: (p) => {
      const m = 2700 * (Math.PI * p.d ** 3) / 6, F = m * 9.81, q = F / ((Math.PI * p.df ** 2) / 4);
      return [{ k: 'a) m', unit: 'kg', v: m, d: 0 }, { k: 'b) F_G', unit: 'kN', v: F / 1000, d: 2 }, { k: 'c) p', unit: 'bar', v: q / 1e5, d: 2 }];
    },
    fehler: (p) => {
      const m = 2700 * (Math.PI * p.d ** 3) / 6, F = m * 9.81;
      return [
        { ask: 0, v: 8 * m, msg: 'In V = π · d³ : 6 gehört der Durchmesser. Mit 4/3 · π · r³ musst du den Radius nehmen.' },
        { ask: 2, v: F / ((Math.PI * p.d ** 2) / 4) / 1e5, msg: 'Das Wasser trägt nur auf der Kreisfläche mit d_F, nicht auf der ganzen Kugelbreite.' },
        { ask: 2, v: F / (Math.PI * p.df ** 2) / 1e5, msg: 'Kreisfläche: A = π · d_F² : 4. Das Teilen durch 4 fehlt.' },
      ];
    },
    tipps: () => ['m = ϱ · V mit V = π · d³ : 6', 'F_G = m · g, dann in kN umrechnen.', 'p = F_G : A mit A = π · d_F² : 4. 1 bar = 100 000 N/m².'],
    loesung: (p) => {
      const V = (Math.PI * p.d ** 3) / 6, m = 2700 * V, F = m * 9.81, A = (Math.PI * p.df ** 2) / 4;
      return [
        eq('m = ϱ · π · d³ : 6'),
        `a) ${eq(`m = 2700 kg/m³ · ${fmt(V, 4)} m³ = ${fmt(m, 0)} kg`)}`,
        `b) ${eq(`F_G = m · g = ${fmt(m, 0)} kg · 9,81 N/kg = ${fmt(F, 0)} N = ${fmt(F / 1000, 2)} kN`)}`,
        `c) ${eq(`p = F_G : A = ${fmt(F, 0)} N : ${fmt(A, 4)} m² = ${fmt(F / A, 0)} N/m² = ${fmt(F / A / 1e5, 2)} bar`)}`,
        'Ein kleiner Druck genügt, weil die Fläche gross ist. Die Wasserleitung hat mehrere bar. Im Stillstand berühren sich Kugel und Schale nicht, darum gibt es kein Ruckgleiten.',
      ];
    },
  }),
  task({
    id: 'la57', karte: 'lagerung', stufe: 3, familie: 'rechnen', src: `${K}zu Machine World, Aufgabe 4.2.16 c`,
    title: 'Wie fest sitzt der Innenring?',
    gen: buch({ es: 21, ei: 2, t: 'k6', d: 60, tb: 15 }, () => pick([{ es: 21, ei: 2, t: 'k6', d: 60, tb: 15 }, { es: 30, ei: 11, t: 'm6', d: 60, tb: 15 }, { es: 18, ei: 2, t: 'k6', d: 40, tb: 12 }, { es: 25, ei: 9, t: 'm6', d: 40, tb: 12 }])),
    text: (p) => `Ein Wellensitz ⌀${p.d} ${p.t} hat die Abmasse +${p.es} µm und +${p.ei} µm. Die Bohrung des Wälzlagers hat eine eigene Toleranz: 0 µm und −${p.tb} µm. a) Wie gross ist das Höchstübermass? b) Wie gross ist das Mindestübermass?`,
    asks: (p) => [{ k: 'a) Höchstübermass', unit: 'µm', v: p.es + p.tb, d: 0 }, { k: 'b) Mindestübermass', unit: 'µm', v: p.ei, d: 0, tol: 0.04 }],
    fehler: (p) => [
      { ask: 0, v: p.es, msg: 'Das gilt für die Bohrung am Nennmass. Beim Höchstübermass ist die Bohrung am kleinsten, also bei −' + p.tb + ' µm.' },
      { ask: 0, v: p.es - p.tb, msg: 'Das untere Abmass der Bohrung ist negativ. Minus minus gibt plus.' },
      { ask: 1, v: p.ei + p.tb, msg: 'Beim Mindestübermass ist die Bohrung am grössten, also bei 0 µm.' },
    ],
    tipps: () => ['Höchstübermass: grösste Welle und kleinste Bohrung.', 'Mindestübermass: kleinste Welle und grösste Bohrung.', 'Übermass = Abmass der Welle − Abmass der Bohrung'],
    loesung: (p) => [
      eq('Übermass = Abmass der Welle − Abmass der Bohrung'),
      `a) ${eq(`Höchstübermass = ${p.es} µm − (−${p.tb} µm) = ${p.es + p.tb} µm`)}`,
      `b) ${eq(`Mindestübermass = ${p.ei} µm − 0 µm = ${p.ei} µm`)}`,
      `Mit einer Bohrung H7 wäre ${p.t} eine Übergangspassung. Mit dem Wälzlager gibt es immer Übermass, weil die Lagerbohrung unter dem Nennmass liegt. Der Innenring sitzt also sicher fest. Das braucht er bei Umfangslast.`,
    ],
  }),
  task({
    id: 'la83', karte: 'spezial', stufe: 1, familie: 'bild', src: `${THEORIE}4.2.5`,
    title: 'Luftlager im Querschnitt',
    gen: () => ({ a: pick(['statisch', 'dynamisch'] as const), o: ord(2, 3, 3) }),
    draw: (p) => B.luftlager(p.a),
    text: () => 'Ein Luftlager im Querschnitt, der Luftspalt ist stark vergrössert. a) Welches Luftlager ist das? b) Woher kommt der Druck im Spalt? c) Wann trägt der Luftfilm die Welle?',
    asks: (p) => {
      const st = p.a === 'statisch';
      const D = ['Von Druckluft aus einer Leitung', 'Von der Drehung der Welle'], T = ['Schon im Stillstand', 'Erst ab einer gewissen Drehzahl'];
      return [
        W('a) Luftlager', p.o[0], st ? 'Aerostatisches Luftlager' : 'Aerodynamisches Luftlager', [[st ? 'Aerodynamisches Luftlager' : 'Aerostatisches Luftlager', st ? 'Aerodynamisch hiesse: Die Bewegung erzeugt den Film. Hier strömt Luft durch Düsen ein.' : 'Aerostatisch hiesse: Druckluft kommt durch Düsen. Hier gibt es keine Zufuhr.']]),
        W('b) Druck', p.o[1], st ? D[0] : D[1], [[st ? D[1] : D[0], st ? 'Die Welle steht mittig, der Spalt ist rundherum gleich. Der Druck kommt von aussen.' : 'Es gibt keine Bohrung und keine Leitung. Die drehende Welle zieht Luft in den engen Keil.'], ['Von Magneten im Lagerring', 'Das wäre ein Magnetlager mit Sensoren und Regler.']]),
        W('c) trägt', p.o[2], st ? T[0] : T[1], [[st ? T[1] : T[0], st ? 'Die Druckluft ist auch ohne Drehung da.' : 'Ohne Drehung gibt es keinen Luftkeil. Beim Anlaufen und Auslaufen berührt die Welle das Lager.'], ['Nur wenn Öl im Spalt ist', 'Ein Luftlager arbeitet ohne Öl. Das ist ja sein Vorteil.']]),
      ];
    },
    tipps: () => ['Gibt es Bohrungen mit Zufuhr von aussen?', 'Statisch = Druck von aussen, auch im Stillstand. Dynamisch = Druck durch die Bewegung.', 'Gleich wie bei Öl: hydrostatisch und hydrodynamisch.'],
    loesung: (p) => p.a === 'statisch'
      ? ['a) Aerostatisches Luftlager.', 'b) Druckluft strömt durch Düsen in den Spalt und hebt die Welle an.', 'c) Schon im Stillstand, also ohne Verschleiss beim Anlaufen. Beispiel: schnelle Werkzeugspindel, Messmaschine.']
      : ['a) Aerodynamisches Luftlager.', 'b) Die drehende Welle reisst Luft in den enger werdenden Spalt (Luftkeil). Dort steigt der Druck.', 'c) Erst ab einer gewissen Drehzahl. Beispiel: Schreib-Lesekopf einer Festplatte (Luftfilm nur etwa 3 nm).'],
  }),
]);

// ================================================================= FÜHRUNGEN
const ANW: { form: string; a: string; why: string }[] = [
  { form: 'Flachführung', a: 'Tisch einer grossen Pressen- oder Schleifmaschine, schwere Last von oben', why: 'Flachführung: grosse ebene Flächen tragen schwere Lasten.' },
  { form: 'V-Führung (Prismenführung)', a: 'Bett einer Drehmaschine, der Schlitten soll sich selbst zentrieren', why: 'V-Führung: Das Gewicht drückt den Schlitten ins V. Er zentriert sich und stellt sich selbst nach.' },
  { form: 'Schwalbenschwanzführung', a: 'Kleiner Oberschlitten einer Drehmaschine, er darf nicht abheben', why: 'Schwalbenschwanzführung: Die schrägen Flächen verhindern das Abheben. Sie baut niedrig.' },
  { form: 'Rollenführung', a: 'Leichter Wagen in einer Verpackungsmaschine, schnell, kleine Seitenkräfte', why: 'Rollenführung: Profilrollen laufen leicht auf Stangen oder Schienen, tragen seitlich aber nur wenig.' },
];

export const AUFGABEN_MW_FUEHRUNGEN: Task[] = sauber([
  task({
    id: 'fu16', karte: 'waelz', stufe: 2, familie: 'bild', src: mw('4.2.8'),
    title: 'Wie kommen die Kugeln zurück?',
    gen: () => ({ a: pick(['intern', 'extern'] as const), o: ord(2, 3) }),
    draw: (p) => B.kgt(p.a),
    text: () => 'Im Kugelgewindetrieb rollen die Kugeln in der Mutter ab und müssen wieder an den Anfang zurück. a) Welche Kugelrückführung zeigt das Bild? b) Was ist ihr Merkmal?',
    asks: (p) => {
      const i = p.a === 'intern';
      return [
        W('a) Rückführung', p.o[0], i ? 'Interne Kugelrückführung' : 'Externe Kugelrückführung', [[i ? 'Externe Kugelrückführung' : 'Interne Kugelrückführung', i ? 'Extern liefe ein Rohr aussen an der Mutter entlang.' : 'Intern blieben alle Kugeln innerhalb der Mutter.']]),
        W('b) Merkmal', p.o[1], i ? 'Umlenkstücke in der Mutter führen in den Gang daneben zurück' : 'Ein Rohr führt die Kugeln über mehrere Gänge zurück', [
          [i ? 'Ein Rohr führt die Kugeln über mehrere Gänge zurück' : 'Umlenkstücke in der Mutter führen in den Gang daneben zurück', i ? 'Das wäre die externe Rückführung.' : 'Das wäre die interne Rückführung.'],
          ['Die Kugeln fallen heraus und werden von Hand nachgefüllt', 'Die Kugeln laufen immer im Kreis. Keine geht verloren.'],
        ]),
      ];
    },
    tipps: () => ['Verfolge den Weg der Kugeln: Verlassen sie die Mutter?', 'Intern = innen, extern = aussen.', 'Wie viele Gänge überbrückt die Rückführung?'],
    loesung: (p) => [p.a === 'intern' ? 'a) Intern: Die Kugeln bleiben in der Mutter.' : 'a) Extern: Die Kugeln laufen aussen durch ein Rohr zurück.', 'Intern: Umlenkstücke heben die Kugeln über den Gewindegang der Spindel in den Nachbargang zurück. Jeder Gang ist ein eigener Kreislauf. Die Mutter bleibt schlank.', 'Extern: Ein Rohr nimmt die Kugeln am Ende auf und bringt sie über mehrere Gänge an den Anfang. Die Mutter braucht mehr Platz.'],
  }),
  task({
    id: 'fu17', karte: 'waelz', stufe: 2, familie: 'fehler', src: mw('4.2.13'),
    title: 'Kugeln gegen Trapezgewinde',
    gen: () => {
      const R = ['Er hat weniger Reibung und einen besseren Wirkungsgrad.', 'Er läuft auch bei kleiner Geschwindigkeit ohne Ruckeln.', 'Er ist beim Umkehren der Richtung praktisch spielfrei.', 'Er nützt sich weniger ab und bleibt länger genau.'];
      const F: [string, string][] = [
        ['Er hält die Last im Stillstand von selbst fest.', 'Das kann die Trapezgewindespindel: Sie ist meist selbsthemmend. Der Kugelgewindetrieb rollt unter Last zurück, er braucht eine Bremse.'],
        ['Er ist billiger und einfacher herzustellen.', 'Das gilt für die Trapezgewindespindel. Kugelrillen müssen gehärtet und genau bearbeitet sein.'],
      ];
      return { f: pick(F), r: mische(4).slice(0, 3).map((i) => R[i]), o: ord(4) };
    },
    text: () => 'Eine Trapezgewindespindel wird durch einen Kugelgewindetrieb ersetzt. Eine Aussage über den Kugelgewindetrieb ist <b>falsch</b>. Welche?',
    asks: (p) => [W('falsch', p.o[0], p.f[0], p.r.map((x) => [x, 'Das stimmt. Die Kugeln rollen, statt dass Gewindeflanken gleiten.'] as [string, string]))],
    tipps: () => ['Was ändert sich, wenn Rollreibung statt Gleitreibung wirkt?', 'Wenig Reibung hat auch einen Nachteil. Denk an eine senkrechte Achse.', 'Wo braucht es Kugeln, Rückführung und gehärtete Rillen?'],
    loesung: (p) => [`Falsch: «${p.f[0]}»`, p.f[1], 'Vorteile des Kugelgewindetriebs: wenig Reibung, hoher Wirkungsgrad, wenig Wärme, kein Ruckgleiten, spielfrei vorgespannt, hohe Genauigkeit, wenig Verschleiss.', 'Nachteile: teurer und nicht selbsthemmend.'],
  }),
  task({
    id: 'fu18', karte: 'waelz', stufe: 3, familie: 'rechnen', src: `${K}zu Machine World, Aufgabe 4.2.13`,
    title: 'Wie viel Drehmoment sparst du?',
    gen: buch({ F: 4000, P: 5, e1: 0.9, e2: 0.3 }, () => ({ F: pick([2000, 3000, 5000, 6000, 8000]), P: pick([4, 5, 6, 10]), e1: pick([0.85, 0.9, 0.92]), e2: pick([0.25, 0.3, 0.35]) })),
    draw: () => B.kgt('extern'),
    text: (p) => `Ein Maschinentisch braucht die Vorschubkraft F = ${p.F} N. Die Spindel hat die Steigung P = ${p.P} mm. Wirkungsgrad mit Kugelgewinde: η_1 = ${fmt(p.e1, 2)}, mit Trapezgewinde: η_2 = ${fmt(p.e2, 2)}. Welches Drehmoment braucht die Spindel a) mit Kugelgewinde und b) mit Trapezgewinde?`,
    asks: (p) => [p.e1, p.e2].map((e, i) => ({ k: i ? 'b) M_2' : 'a) M_1', unit: 'Nm', v: (p.F * p.P) / (2000 * Math.PI * e), d: 2 })),
    fehler: (p) => [
      { ask: 0, v: (p.F * p.P * p.e1) / (2000 * Math.PI), msg: 'Der Antrieb muss die Verluste zusätzlich liefern. Durch η teilen, nicht mal.' },
      { ask: 1, v: (p.F * p.P * p.e2) / (2000 * Math.PI), msg: 'Der Antrieb muss die Verluste zusätzlich liefern. Durch η teilen, nicht mal.' },
      { ask: 0, v: (p.F * p.P) / (2 * Math.PI * p.e1), msg: 'Das sind Nmm. Durch 1000 teilen gibt Nm.' },
      { ask: 0, v: (p.F * p.P) / (1000 * p.e1), msg: 'Bei einer Umdrehung ist der Drehwinkel 2 · π. Das Teilen durch 2 · π fehlt.' },
    ],
    tipps: () => ['Vergleiche die Arbeit bei einer Umdrehung: Die Mutter fährt P weit gegen F, die Spindel dreht um 2 · π.', 'M · 2 · π · η = F · P', 'M = F · P : (2 · π · η), P in m einsetzen.'],
    loesung: (p) => {
      const M = (e: number) => (p.F * p.P) / (2000 * Math.PI * e);
      return [
        eq('M = F · P : (2 · π · η)'),
        `a) ${eq(`M_1 = ${p.F} N · ${fmt(p.P / 1000, 3)} m : (2 · π · ${fmt(p.e1, 2)}) = ${fmt(M(p.e1), 2)} Nm`)}`,
        `b) ${eq(`M_2 = ${p.F} N · ${fmt(p.P / 1000, 3)} m : (2 · π · ${fmt(p.e2, 2)}) = ${fmt(M(p.e2), 2)} Nm`)}`,
        `Das Trapezgewinde braucht ${fmt(p.e1 / p.e2, 1)}-mal so viel Drehmoment. Mit Kugelgewinde genügt ein kleinerer Motor, und es entsteht weniger Wärme.`,
      ];
    },
  }),
  task({
    id: 'fu19', karte: 'gleit', stufe: 2, familie: 'waswaere', src: mw('4.2.10'),
    title: 'Welche Führung passt?',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: ord(4) }),
    text: (p) => `Anwendung: ${ANW[p.i].a}. Welche Führung passt am besten?`,
    asks: (p) => [W('Führung', p.o[0], ANW[p.i].form, ANW.filter((_, j) => j !== p.i).map((x) => [x.form, x.why] as [string, string]))],
    tipps: () => ['Was ist hier wichtig: grosse Last, Zentrieren, nicht abheben oder leicht laufen?', 'Grosse ebene Flächen tragen viel. Schräge Flächen halten fest.', 'Ein V zentriert von selbst.'],
    loesung: (p) => [ANW[p.i].why, 'Weitere Beispiele. Flachführung: Pressen, Hobelmaschinen. V-Führung: Drehmaschinen, Schleifmaschinen. Schwalbenschwanz: Querschlitten, Kreuztische, Mikroskope. Rollenführung: Handhabungsgeräte, Schiebetüren.'],
  }),
  task({
    id: 'fu20', karte: 'gleit', stufe: 2, familie: 'bild', src: `${THEORIE}4.2.6`,
    title: 'Schlitten auf zwei Stangen',
    gen: () => ({ o: ord(4, 3) }),
    draw: () => B.rollenfuehrung(),
    text: () => 'a) Wie heisst diese Führung? b) Welche Belastung verträgt sie schlecht?',
    asks: (p) => [
      W('a) Führung', p.o[0], 'Rollenführung', [['Rundführung mit Buchsen', 'Dort umschliessen Buchsen die Stangen. Hier rollen Rollen aussen an den Stangen ab.'], ['Schwalbenschwanzführung', 'Dort gleiten schräge Flächen aufeinander.'], ['Kugelgewindetrieb', 'Der Kugelgewindetrieb treibt an. Er führt nicht.']]),
      W('b) schlecht', p.o[1], 'Grosse Kräfte von der Seite', [['Schnelle Bewegung längs der Stangen', 'Rollen laufen leicht und schnell. Das ist ihre Stärke.'], ['Viele kurze Hübe hin und her', 'Auch das geht gut. Die Rollreibung ist klein.']]),
    ],
    tipps: () => ['Was berührt die Stangen: Flächen, Buchsen oder drehbare Teile?', 'Die Teile links und rechts drehen um senkrechte Bolzen.', 'Seitenkräfte gehen über wenige Bolzen und kleine Berührstellen.'],
    loesung: () => ['a) Rollenführung: Profilrollen mit Rille laufen auf zwei Stangen. Die Rille hält den Schlitten auch in der Höhe.', 'b) Grosse Seitenkräfte. Sie biegen die Rollenbolzen und drücken auf eine sehr kleine Fläche.', 'Vorteile: einfach herzustellen und genau. Nachteil: Die Montage ist heikel, die Rollen müssen genau eingestellt sein.', 'Das Buch ordnet sie bei den Gleitführungen ein. Die Rollen rollen aber auf den Stangen ab, darum ist die Reibung klein.'],
  }),
  task({
    id: 'fu21', karte: 'gleit', stufe: 2, familie: 'bild', src: `${THEORIE}4.2.6`,
    title: 'Zwei Leisten, zwei Aufgaben',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.flachUmgriff(),
    text: () => 'Eine Flachführung im Querschnitt. a) Was verhindert Leiste 1? b) Was macht Leiste 2? c) Auf welchen Flächen liegt das Gewicht des Schlittens?',
    asks: (p) => [
      W('a) Leiste 1', p.o[0], 'Dass der Schlitten abhebt', [['Dass der Schlitten seitlich wackelt', 'Das macht Leiste 2 an der Seite.'], ['Dass der Schlitten längs fährt', 'Längs soll der Schlitten fahren können.']]),
      W('b) Leiste 2', p.o[1], 'Sie stellt das seitliche Spiel nach', [['Sie trägt das Gewicht des Schlittens', 'Das Gewicht liegt auf den waagrechten Flächen oben.'], ['Sie klemmt den Schlitten im Betrieb fest', 'Dann könnte er nicht mehr fahren. Sie wird nur leicht angestellt.']]),
      W('c) Gewicht', p.o[2], 'Auf den zwei Flächen oben am Bett', [['Auf den zwei Leisten unten am Schlitten', 'Dort ist im Normalfall ein kleiner Spalt. Sie tragen nur, wenn eine Kraft anhebt.'], ['Auf der Seitenfläche an der Leiste 2', 'Die Seite führt nur. Sie steht senkrecht und trägt kein Gewicht.']]),
    ],
    tipps: () => ['Leiste 1 greift unter das Bett.', 'Leiste 2 wird mit einer Schraube gegen das Bett geschoben.', 'Die Nut in der Mitte oben berührt nicht. Links und rechts davon liegt der Schlitten auf.'],
    loesung: () => ['a) Leiste 1 ist die Umgriffleiste. Sie greift unter das Bett und verhindert das Abheben, z. B. bei Schnittkräften nach oben.', 'b) Leiste 2 ist die Nachstellleiste. Mit der Schraube stellt man das seitliche Spiel ein.', 'c) Auf den beiden waagrechten Flächen links und rechts der Nut.'],
  }),
  task({
    id: 'fu22', karte: 'waelz', stufe: 2, familie: 'bild', src: `${THEORIE}4.2.7`,
    title: 'Kugelbüchse im Querschnitt',
    gen: () => ({ o: ord(4, 3, 3) }),
    draw: () => B.kugelbuechse(),
    text: () => 'Eine Kugelbüchse auf einer Welle. a) Welche Nummer zeigt eine Kugel, die gerade trägt? b) Wozu gibt es die Kugeln bei 4? c) Was bringt dieser Umlauf?',
    asks: (p) => [
      { kind: 'choice' as const, k: 'a) tragende Kugel', opts: ['1', '2', '3', '4'], a: 2, why: ['Teil 1 ist der gehärtete Aussenring.', 'Teil 2 ist der Käfig aus Kunststoff.', undefined, 'Diese Kugel berührt die Welle nicht. Sie läuft zurück.'] },
      W('b) Kugeln bei 4', p.o[1], 'Sie laufen ohne Last zurück', [['Sie sind Ersatz bei einem Defekt', 'Alle Kugeln laufen dauernd um. Es gibt keine Ersatzkugeln.'], ['Sie tragen nur grosse Lasten', 'Sie berühren die Welle nie und tragen nichts.']]),
      W('c) Vorteil', p.o[2], 'Der Hub ist nicht begrenzt', [['Die Welle kann auch treiben', 'Die Kugelbüchse führt nur. Antreiben müsste z. B. ein Gewindetrieb.'], ['Die Büchse hemmt sich selbst', 'Sie läuft sehr leicht. Selbsthemmung gibt es nicht.']]),
    ],
    tipps: () => ['Eine tragende Kugel muss Welle und Aussenring berühren.', 'Schau, welche Kugeln einen Spalt zur Welle haben.', 'Die Kugeln laufen in einer Schlaufe: vorwärts unter Last, rückwärts ohne Last.'],
    loesung: () => ['a) 3: Diese Kugel liegt frei zur Welle und trägt.', 'b) 4: Im geschlossenen Teil des Käfigs laufen die Kugeln ohne Last zurück.', 'c) Weil die Kugeln umlaufen, kann die Büchse beliebig weit fahren.', '1 ist der gehärtete Aussenring, 2 der Kunststoffkäfig. Anwendungen: Scanner, 3D-Messmaschinen, Druck- und Verpackungsmaschinen.'],
  }),
  task({
    id: 'fu23', karte: 'waelz', stufe: 2, familie: 'begruenden', src: mw('4.2.11'),
    title: 'Führungswagen auf der Schiene',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.umlaufwagen(),
    text: () => 'Ein Führungswagen fährt auf einer Schiene. a) In welcher Reihe tragen die Kugeln? b) Warum eignet sich diese Führung für lange Wege? c) Wo wird sie oft eingesetzt?',
    asks: (p) => [
      W('a) tragende Reihe', p.o[0], 'Reihe 2, unten', [['Reihe 1, oben', 'Die obere Reihe läuft im Wagen zurück. Sie berührt die Schiene nicht.'], ['Beide Reihen gleich', 'Nur unten liegen die Kugeln zwischen Wagen und Schiene.']]),
      W('b) lange Wege', p.o[1], 'Die Kugeln laufen im Wagen um', [['Die Kugeln liegen fest in der Schiene', 'Dann bräuchte es Kugeln auf der ganzen Länge. Sie laufen im Wagen mit.'], ['Die Schiene ist besonders weich', 'Die Schiene ist gehärtet, damit sich die Kugeln nicht eindrücken.']]),
      W('c) Einsatz', p.o[2], 'Achsen von CNC-Maschinen', [['Kurbelwellen von Motoren', 'Kurbelwellen drehen. Sie laufen meist in Gleitlagern.'], ['Scharniere von Türen', 'Scharniere schwenken. Hier fährt ein Wagen geradeaus.']]),
    ],
    tipps: () => ['Welche Kugeln berühren Wagen und Schiene zugleich?', 'Verfolge eine Kugel: Was macht sie am Ende des Wagens?', 'Gesucht ist ein Ort mit genauer, gerader Bewegung.'],
    loesung: () => ['a) Reihe 2 trägt. Reihe 1 ist der Rücklauf.', 'b) An den Endplatten werden die Kugeln umgelenkt. So rollen immer neue Kugeln unter den Wagen, der Weg ist nur durch die Schiene begrenzt.', 'c) Werkzeugmaschinen, Messmaschinen, Roboterachsen, 3D-Drucker, Handhabungsgeräte, medizinische Geräte.', 'Bei einer Kugelkette sitzen die Kugeln auf Abstand in einem Band. Sie reiben nicht aneinander und laufen leiser.'],
  }),
  task({
    id: 'fu32', karte: 'waelz', stufe: 2, familie: 'bild', src: 'nach Fachkunde Metall S. 459 und Machine World, Kap. 4.2.7',
    title: 'Profilschienenführung im Querschnitt',
    gen: () => ({ o: ord(4, 3, 3) }),
    draw: () => B.profilschiene({ nummern: true }),
    text: () => 'Eine Profilschienenführung im Querschnitt: Führungswagen auf der Führungsschiene. a) Welche Nummer zeigt eine tragende Kugel? b) Was läuft bei 4? c) Ist das eine offene oder eine geschlossene Führung?',
    asks: (p) => [
      { kind: 'choice' as const, k: 'a) tragende Kugel', opts: ['1', '2', '3', '4'], a: 2, why: ['1 ist die Führungsschiene. Sie ist am Bett angeschraubt.', '2 ist der Führungswagen. Am Wagen ist der Schlitten angeschraubt.', undefined, 'Diese Kugel liegt im Kanal des Wagens. Sie berührt die Schiene nicht.'] },
      W('b) bei 4', p.o[1], 'Kugeln ohne Last im Rücklauf', [['Schmierfett für die Laufbahn', 'Im Kanal liegt eine Kugel. Geschmiert wird über einen Schmiernippel am Wagen.'], ['Eine Schraube für den Schlitten', 'Der Schlitten wird von oben angeschraubt. Bei 4 ist ein runder Kanal mit Kugel.']]),
      W('c) Führung', p.o[2], 'Geschlossen, sie hält in allen Richtungen quer', [['Offen, sie hält nur nach unten', 'Die Kugeln oben und an den Seiten stützen auch gegen Abheben und gegen Seitenkräfte.'], ['Offen, der Wagen kann abheben', 'Die seitlichen Kugelreihen greifen unter die Laufbahnen der Schiene. Abheben geht nicht.']]),
    ],
    tipps: () => ['Eine tragende Kugel berührt Wagen und Schiene zugleich.', 'Nach der Lastzone müssen die Kugeln wieder an den Anfang.', 'Offene Führung: nur in bestimmten Richtungen belastbar. Geschlossene: in allen Richtungen quer zur Bewegung.'],
    loesung: () => [
      'a) 3: Die Kugel liegt zwischen der Laufbahn der Schiene (1) und dem Wagen (2).',
      'b) 4 ist der Rückführkanal: Die Kugeln laufen ohne Last zurück. Darum ist der Weg nur durch die Länge der Schiene begrenzt.',
      'c) Geschlossene Führung: Vier Kugelreihen nehmen Kräfte nach unten, nach oben (Abheben) und zur Seite auf.',
      'Schiene und Wagen sind im Bereich der Laufbahnen gehärtet und geschliffen, wegen der hohen Flächenpressung.',
    ],
    loesungsbild: () => B.profilschiene({ nummern: true, kraefte: true }),
  }),
  task({
    id: 'fu33', karte: 'waelz', stufe: 2, familie: 'fehler', src: 'nach Fachkunde Metall S. 459 und Machine World, Kap. 4.2.7',
    title: 'Profilschienenführung: eine Aussage ist falsch',
    gen: () => {
      const R = [
        'Schiene und Wagen sind an den Laufbahnen gehärtet und geschliffen.',
        'Die Kugeln laufen nach der Lastzone durch einen Kanal zurück.',
        'Sie nimmt Kräfte von oben, von unten und von der Seite auf.',
        'Beim Anfahren gibt es kein Ruckgleiten, weil die Kugeln rollen.',
        'Statt Kugeln können auch Rollen tragen, dann trägt sie mehr.',
      ];
      const F: [string, string][] = [
        ['Sie dämpft Schwingungen besser als eine Gleitführung mit Kunststoffbelag.', 'Wälzführungen haben dieselben Nachteile wie Wälzlager: Sie dämpfen schlecht. Kunststoffbeschichtete Gleitführungen dämpfen gut.'],
        ['Sie braucht eine Nachstellleiste, damit das Spiel stimmt.', 'Wälzführungen sind praktisch spielfrei (vorgespannt). Eine Nachstellleiste braucht die Gleitführung, z. B. die Schwalbenschwanzführung.'],
        ['Die Schiene ist weich, damit sich die Kugeln gut einbetten.', 'Die Flächenpressung an den Kugeln ist sehr hoch. Darum sind die Laufbahnen gehärtet und geschliffen.'],
      ];
      return { f: pick(F), r: mische(5).slice(0, 3).map((i) => R[i]), o: ord(4) };
    },
    draw: () => B.profilschiene(),
    text: () => 'Eine Aussage über die Profilschienenführung ist <b>falsch</b>. Welche?',
    asks: (p) => [W('falsch', p.o[0], p.f[0], p.r.map((x) => [x, 'Das stimmt.'] as [string, string]))],
    tipps: () => ['Eine Wälzführung hat die Vor- und Nachteile eines Wälzlagers.', 'Kugeln drücken auf eine sehr kleine Fläche.', 'Was braucht es bei einer Gleitführung, das hier wegfällt?'],
    loesung: (p) => [`Falsch: «${p.f[0]}»`, p.f[1], 'Vorteile: wenig Reibung, kein Ruckgleiten, praktisch spielfrei, genau, lange Wege durch den Kugelumlauf. Einsatz: Werkzeugmaschinen, Messmaschinen, Roboter, 3D-Drucker.'],
  }),
]);

// ================================================================= KARTEIKARTEN
const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_MW_WELLEN: Begriff[] = [
  q('Welches aufgesteckte Rohr hält auf einer Welle zwei Teile auf Abstand?', 'Distanzhülse', 'Sie leitet die Axialkraft weiter, z. B. vom Lager auf die Radnabe. Die Nutmutter spannt alles gegen die Wellenschulter.', { falle: 'Nicht mit der Lagerbuchse verwechseln: Die Hülse dreht mit der Welle mit.', bild: () => B.axialFest() }),
  q('Welcher Absatz an der Welle dient als axialer Anschlag für Räder und Lager?', 'Wellenschulter', 'Sie ist aus der Welle gedreht. Am Übergang braucht sie einen Radius gegen die Kerbwirkung.', { merk: 'Eine Seite Schulter, andere Seite Mutter oder Sicherungsring.' }),
  q('Welche kurze Achse verbindet zwei Teile beweglich, z. B. Kolben und Pleuel?', 'Gelenkbolzen', 'Beansprucht auf Biegung und Abscherung. Axial gesichert z. B. mit Splint, Sicherungsring oder Achshalter.', { bild: () => B.bolzen('splint') }),
  q('Welche Welle hat als Querschnitt ein gerundetes Dreieck oder Viereck?', 'Polygonwelle', 'Sie überträgt das Drehmoment durch ihre Form. Ohne Nuten und Ecken ist die Kerbwirkung klein.', { bild: () => B.profil('polygon') }),
  q('Welche Welle besteht aus Drahtlagen und lässt sich beim Drehen krümmen?', 'Biegsame Welle', 'Die Lagen sind abwechselnd links- und rechtsgängig gewickelt. Nur für kleine Drehmomente, in eine Drehrichtung stärker belastbar.', { bsp: 'Handschleifer mit stehendem Motor.', bild: () => B.biegsam() }),
  q('Welche feinen Risse entstehen, wenn Zugspannung und ein angreifendes Mittel zusammenkommen?', 'Spannungsrisskorrosion', 'Die Risse sind verästelt und von aussen kaum zu sehen. Sie wirken wie sehr scharfe Kerben.', { merk: 'Gefährlicher als jede Rille.' }),
];

export const BEGRIFFE_MW_LAGER: Begriff[] = [
  q('Welches Teil im Wälzlager hält die Kugeln oder Rollen auf Abstand?', 'Käfig', 'Er verteilt die Wälzkörper gleichmässig. Last trägt er keine.', { bild: () => B.aufbau() }),
  q('Wie heisst die Lagerung, bei der beide Lager ein kleines axiales Spiel haben?', 'Schwimmende Lagerung', 'Für kurze Wellen. Schnell montiert und günstig. Die Welle kann leicht hin und her wandern.', { bild: () => B.schwimmend() }),
  q('Wie heisst die Belastung, wenn die Kraft immer dieselbe Stelle eines Lagerrings trifft?', 'Punktlast', 'Der Ring steht gegenüber der Kraft still. Er darf mit leichter Übergangs- oder Spielpassung sitzen.', { bsp: 'Aussenring im festen Gehäuse bei drehender Welle.', falle: 'Gegenteil ist die Umfangslast.' }),
  q('Welche Schmierung saugt Öl mit Druckluft durch eine Venturidüse an?', 'Ölnebelschmierung', 'In der Engstelle sinkt der Druck, das Öl steigt und wird zerstäubt. Die Luft kühlt das Lager.', { bsp: 'Sehr schnell laufende Spindeln.', bild: () => B.oelnebel() }),
  q('Welches Gleitlager zentriert die Welle mit mehreren Schmierkeilen?', 'Mehrflächenlager', 'Die Drücke wirken gegeneinander und halten die Welle in der Mitte. Mit Kippsegmenten passt sich der Keil der Drehzahl an.', { bild: () => B.mehrflaechen() }),
  q('Welches Lager hält die Welle mit geregelten Elektromagneten in der Schwebe?', 'Magnetlager', 'Sensoren messen die Lage, ein Regler stellt den Strom. Kein Kontakt, kein Verschleiss, kein Öl.', { bsp: 'Turbo-Vakuumpumpe.', bild: () => B.magnetlager() }),
  q('Welches Luftlager schwebt dank Druckluft schon im Stillstand?', 'Aerostatisches Luftlager', 'Beim aerodynamischen Lager entsteht der Luftfilm erst durch die Bewegung, z. B. in der Festplatte.', { merk: 'Statisch = Druck von aussen. Dynamisch = Druck durch Bewegung.', bild: () => B.luftlager('statisch') }),
  q('Welcher Teil des Lagerkurzzeichens legt Aussendurchmesser und Breite zu einer Bohrung fest?', 'Massreihe', 'Sie besteht aus Breitenreihe und Durchmesserreihe. Lager mit gleicher Massreihe und Bohrung haben gleiche Aussenmasse und sind tauschbar.', { bsp: '6310: d = 50 mm, D = 110 mm, B = 27 mm.' }),
];

export const BEGRIFFE_MW_FUEHRUNGEN: Begriff[] = [
  q('Welches Teil einer Flachführung greift unter das Bett und verhindert das Abheben?', 'Umgriffleiste', 'Sie ist unten am Schlitten angeschraubt. Normal hat sie einen kleinen Spalt zum Bett.', { falle: 'Das seitliche Spiel stellt eine andere Leiste ein: die Nachstellleiste.', bild: () => B.flachUmgriff() }),
  q('Welche Führung läuft mit Profilrollen auf zwei Stangen?', 'Rollenführung', 'Einfach herzustellen und genau. Heikel zu montieren, verträgt nur kleine Seitenkräfte.', { bild: () => B.rollenfuehrung() }),
  q('Wie bleiben beim Kugelgewindetrieb die Kugeln in der Mutter, wenn sie in den Nachbargang zurücklaufen?', 'Interne Kugelrückführung', 'Umlenkstücke in der Mutter heben die Kugeln über den Gewindegang. Die Mutter bleibt schlank.', { merk: 'Extern: Ein Rohr führt die Kugeln aussen über mehrere Gänge zurück.', bild: () => B.kgt('intern') }),
  q('Was haben Führungswagen für lange Wege, damit immer neue Kugeln unter den Wagen kommen?', 'Kugelumlauf', 'Unten tragen die Kugeln, oben laufen sie zurück. Der Weg ist nur durch die Schiene begrenzt.', { bild: () => B.umlaufwagen() }),
  q('Was fehlt dem Kugelgewindetrieb gegenüber der Trapezgewindespindel, sodass eine senkrechte Achse eine Bremse braucht?', 'Selbsthemmung', 'Die Rollreibung ist so klein, dass die Last die Spindel zurückdreht.', { merk: 'Leicht laufen und selber halten geht nicht zusammen.' }),
  q('Welche Wälzführung besteht aus einer gehärteten Schiene mit Laufbahnen und einem Wagen mit umlaufenden Kugeln?', 'Profilschienenführung', 'Vier Kugelreihen tragen in allen Richtungen quer zur Bewegung (geschlossene Führung). Die Kugeln laufen durch Kanäle im Wagen zurück.', { bsp: 'Achsen von CNC-Fräsmaschinen, Messmaschinen, 3D-Druckern.', bild: () => B.profilschiene({ nummern: true }) }),
];
