// Aufgaben zum Kapitel Federn, nach Machine World Kap. 4.8 (Seiten von Elias, 10.12.2026). Eigene Worte und Bilder.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { f, eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { buch, ord, RF, sauber, W } from '../hilfe';
import * as B from './bilder';
import type { Art, Ersatz, Form, Laenge, Paket } from './bilder';

const MW = 'nach Machine World, Aufgabe ';
const ABC = 'ABCDE';

/** Name, Merkmal, Belastung. */
export const FEDER: Record<Art, [string, string, string]> = {
  zug: ['Schraubenzugfeder', 'Windungen liegen eng an, an beiden Enden eine Öse', 'Zwei Kräfte ziehen an den Ösen nach aussen.'],
  druck: ['Schraubendruckfeder', 'Abstand zwischen den Windungen, Enden plan geschliffen', 'Zwei Kräfte drücken die Enden zusammen.'],
  drehstab: ['Drehstabfeder', 'ein gerader Stab mit einem Hebel an jedem Ende', 'Zwei entgegengesetzte Drehmomente verdrehen den Stab.'],
  spiral: ['Spiralfeder', 'ein flaches Band, in einer Ebene aufgerollt', 'Ein Drehmoment an der Mitte zieht sie auf. Das äussere Ende ist fest.'],
  dreh: ['Drehfeder (Torsionsfeder)', 'gewickelter Draht mit zwei abstehenden Schenkeln', 'Die Kräfte an den Schenkeln bilden ein Drehmoment und drehen die Wicklung enger.'],
  blatt: ['Blattfeder', 'gebogene Blätter liegen geschichtet aufeinander', 'Die Last wirkt in der Mitte, die Gegenkräfte an den zwei Enden.'],
  teller: ['Tellerfeder', 'eine kegelige Ringscheibe', 'Eine Kraft drückt auf den Innenrand, die Gegenkraft auf den Aussenrand.'],
  form: ['Formfeder (Sicherungsscheibe)', 'ein gestanztes Blech, unten offen', 'Beim Einbau wird die Scheibe gespreizt: zwei Kräfte nach aussen.'],
  membran: ['Membranfeder', 'eine kegelige Scheibe mit Schlitzen und Federzungen', 'Eine Kraft drückt in der Mitte auf die Zungen, der Aussenrand stützt sich ab.'],
  gummi: ['Gummifeder', 'ein Gummiblock zwischen zwei Metallplatten', 'Zwei Kräfte drücken den Block zusammen.'],
  ring: ['Ringfeder', 'Aussen- und Innenringe mit kegeligen Flächen', 'Zwei Kräfte drücken die Säule zusammen. Die Aussenringe werden gedehnt, die Innenringe gestaucht.'],
};
/** Erklärung zu den zwei falschen Pfeilbildern. */
const FALSCH: Record<Art, [string, string]> = {
  zug: ['Die Windungen liegen schon aneinander. Zusammendrücken geht nicht.', 'Eine Schraubenzugfeder wird gezogen, nicht verdreht.'],
  druck: ['An den geschliffenen Enden kann man nicht ziehen. Es fehlen Ösen.', 'Quer zur Achse würde die Feder nur verbogen und knicken.'],
  drehstab: ['Beide Momente drehen gleich herum. Dann dreht der Stab als Ganzes mit, ohne Gegenmoment.', 'Längs gezogen gibt ein Stahlstab kaum nach.'],
  spiral: ['Eine Querkraft verschiebt die Achse. Aufgezogen wird die Feder durch Drehen.', 'Von aussen gedrückt verbiegt sich nur der Rand.'],
  dreh: ['Ein Zug längs der Schenkel dreht die Wicklung nicht auf oder zu.', 'Quer gedrückt wird die Wicklung nur oval. Die Schenkel bleiben dabei unbelastet.'],
  blatt: ['Ein Zug an den Augen streckt die Blätter nur. Die Last der Achse wirkt quer.', 'Alle Kräfte zeigen nach unten. Ohne Gegenkraft ist die Feder nicht im Gleichgewicht.'],
  teller: ['Von der Seite gedrückt federt der Teller nicht. Er muss flach gedrückt werden.', 'Beide Kräfte wirken am gleichen Rand. Der Teller wird geklemmt, nicht flach gedrückt.'],
  form: ['Zusammengedrückt wird die Öffnung enger. Die Scheibe geht nicht über die Welle.', 'Von oben und unten gedrückt öffnet sich die Scheibe nicht.'],
  membran: ['Radial nach aussen gezogen federt die Scheibe nicht. Sie wird axial belastet.', 'Beide Kräfte wirken am Aussenrand. Er wird geklemmt, die Zungen bleiben frei.'],
  gummi: ['Auf Zug reisst der Gummi leicht von den Metallplatten ab.', 'So würde der Puffer verdreht. Er ist für Druck gebaut.'],
  ring: ['Auf Zug fallen die Ringe auseinander. Sie sind nur ineinander gesteckt.', 'Quer zur Achse gibt die Ringsäule nicht nach.'],
};
export const NACHBAR: Record<Art, Art[]> = {
  zug: ['druck', 'dreh', 'spiral'], druck: ['zug', 'dreh', 'ring'], drehstab: ['dreh', 'blatt', 'spiral'], spiral: ['dreh', 'membran', 'drehstab'],
  dreh: ['drehstab', 'zug', 'spiral'], blatt: ['teller', 'drehstab', 'form'], teller: ['membran', 'ring', 'blatt'], form: ['teller', 'spiral', 'membran'],
  membran: ['teller', 'form', 'spiral'], gummi: ['ring', 'druck', 'membran'], ring: ['druck', 'gummi', 'teller'],
};

// Einsatz: [Situation, richtige Feder, drei andere, Begründung]
const EINSATZ: [string, Art, Art[], string][] = [
  ['Spannvorrichtung: sehr grosse Kraft, kleiner Weg, wenig Platz in der Höhe', 'teller', ['druck', 'zug', 'spiral'], 'Tellerfedern tragen viel und bauen flach.'],
  ['Alter Bahnwagen: Die Achse soll gefedert und zugleich geführt werden', 'blatt', ['spiral', 'teller', 'zug'], 'Die Blattfeder verbindet Achse und Rahmen. Sie federt und führt.'],
  ['Uhrwerk: viele Umdrehungen speichern, sehr flach gebaut', 'spiral', ['druck', 'blatt', 'drehstab'], 'Das aufgerollte Band speichert viele Umdrehungen in einer Ebene.'],
  ['Autokupplung: Druckplatte anpressen, Ausrücklager drückt auf die Mitte', 'membran', ['zug', 'dreh', 'blatt'], 'Die Membranfeder ist Feder und Hebel in einem Teil.'],
  ['Wäscheklammer: zwei Backen drehen um einen Punkt und klemmen', 'dreh', ['druck', 'teller', 'ring'], 'Die Schenkel der Drehfeder drücken die Backen zusammen.'],
  ['Stabilisator im Auto: Verdrehung zwischen linkem und rechtem Rad', 'drehstab', ['spiral', 'zug', 'ring'], 'Der Stab wird verdreht, wenn nur ein Rad einfedert.'],
  ['Elektromotor: Schwingungen und Lärm vom Gestell fernhalten', 'gummi', ['blatt', 'zug', 'drehstab'], 'Gummi federt, dämpft und isoliert den Schall.'],
  ['Kleines Rad axial auf einem Bolzen mit Nut sichern', 'form', ['druck', 'spiral', 'drehstab'], 'Die Sicherungsscheibe schnappt in die Nut und hält von selbst.'],
];

// Aufgabe 4.8.2
const ROLLE = ['Arbeitsspeicher', 'Stoss- und Schwingungsdämpfer', 'Rückführelement', 'Kraftmesser'];
const ROLLE_TXT = [
  'Arbeitsspeicher: Man spannt die Feder, sie gibt die Arbeit später ab.',
  'Dämpfer: Die Feder fängt Stösse auf und macht sie weich.',
  'Rückführelement: Die Feder bringt ein Teil in die Ausgangslage zurück.',
  'Kraftmesser: Der Federweg zeigt die Kraft an.',
];
const BEISPIEL = [
  ['aufgezogenes Uhrwerk', 'gespannte Armbrust', 'Spielzeugauto mit Rückzug'],
  ['Puffer am Bahnwagen', 'Federbein am Motorrad', 'Gummilager unter der Presse'],
  ['Ventilfeder im Motor', 'Feder am Bremspedal', 'Feder im Drucktaster'],
  ['Federwaage am Haken', 'Zugkraftmesser im Labor', 'Drehmomentschlüssel mit Zeiger'],
];

// Werkstoffwahl: [Einsatz, richtig, falsch[]]
const STOFF: [string, string, [string, string][]][] = [
  ['Schraubendruckfeder im Auto, normale Umgebung', 'vergüteter Federstahl 51CrV4', [['Kupferlegierung CuSn6', 'Teurer und weniger fest. Man nimmt sie für Kontakte oder gegen Rost.'], ['Baustahl S235JR', 'Seine Streckgrenze ist zu tief. Die Feder bleibt verbogen.']]],
  ['Kontaktfeder in einem Schalter, sie muss Strom leiten', 'Kupferlegierung CuSn6', [['vergüteter Federstahl 51CrV4', 'Stahl leitet den Strom viel schlechter und rostet.'], ['Elastomer (Gummi)', 'Gummi leitet keinen Strom.']]],
  ['Feder in einer Anlage mit Wasser und Säure', 'korrosionsbeständiger Stahl', [['Federstahl 38Si7, blank', 'Er rostet. Rostnarben wirken als Kerben, und die Feder bricht.'], ['Baustahl S235JR', 'Er rostet und ist nicht elastisch genug.']]],
  ['Feder an einem heissen Abgasteil', 'warmfester Stahl', [['Federstahl 38Si7', 'Bei grosser Hitze verliert er Festigkeit, und die Feder setzt sich.'], ['Elastomer (Gummi)', 'Gummi wird bei Hitze hart und spröde.']]],
];

const FORMEN: Form[] = ['linear', 'progressiv', 'degressiv'];
const KENN = {
  druck: { name: 'zylindrische Schraubendruckfeder', form: 'linear' as Form },
  gummi: { name: 'Gummifeder', form: 'progressiv' as Form },
  saeule: { name: 'Tellerfedersäule', form: 'degressiv' as Form },
};
const FORM_TXT: Record<Form, string> = {
  linear: 'Linear: Die Kraft wächst im gleichen Mass wie der Weg. Das ergibt eine Gerade.',
  progressiv: 'Progressiv: Die Kurve wird immer steiler. Die Feder wird mit dem Weg härter.',
  degressiv: 'Degressiv: Die Kurve wird immer flacher. Die Feder wird mit dem Weg weicher.',
};

const LNAME: Record<Laenge, [string, string]> = {
  L0: ['ungespannte Länge L_0', 'L_0: Es wirkt keine Kraft.'],
  L1: ['Länge L_1 bei der Kraft F_1', 'L_1: Die Feder ist erst wenig gespannt.'],
  Ln: ['kleinste zulässige Länge L_n', 'L_n: Zwischen den Windungen ist noch ein kleiner Spalt.'],
  Lc: ['Blocklänge L_c', 'L_c: Alle Windungen liegen aufeinander.'],
};

/** Welches Paket macht was (Aufgabe 4.8.8). */
const PAKET_TXT = ['Ein einzelner Teller: Kraft 1, Weg 1.', 'Vier Teller wechselsinnig: vierfacher Weg, gleiche Kraft.', 'Drei Teller gleichsinnig: dreifache Kraft, gleicher Weg.', 'Ein einzelner Teller und zwei Doppelschichten: zuerst weich, dann härter.', 'Zwei Dreierschichten gegeneinander: dreifache Kraft, doppelter Weg.'];
const PAKET_FKT = ['gleicher Weg und gleiche Kraft wie ein Teller', 'vierfacher Weg bei gleicher Kraft', 'dreifache Kraft bei gleichem Weg', 'zuerst weich, nach dem Knick härter', 'dreifache Kraft und doppelter Weg'];
const linieText = (p: Paket) => B.paketLinie(p).map(([s, F]) => `(${fmt(s)} | ${fmt(F)})`).join(' → ');
const ZIELE: Paket[] = [[3, 3], [2, 2, 2], [2, 2], [3, 3, 3]];

const LISTE: Task[] = [
  // ---------- Federarten ----------
  task({
    id: 'fe1', karte: 'arten', stufe: 1, familie: 'bild', title: 'Federart am Bild benennen', src: MW + '4.8.1',
    gen: () => ({ a: pick(B.ARTEN), o: ord(4) }),
    draw: (p) => B.federbild(p.a),
    text: () => 'Wie heisst diese Federart?',
    asks: (p) => [W('Federart', p.o[0], FEDER[p.a][0], NACHBAR[p.a].map((x) => [FEDER[x][0], `${FEDER[x][0]}: ${FEDER[x][1]}.`] as [string, string]))],
    tipps: () => ['Schau zuerst auf die Form: Draht gewickelt, Band, Stab, Scheibe, Ring oder Block?', 'Dann auf die Enden: Ösen, Schenkel, geschliffen, Hebel?', 'Der Name sagt meist die Form (Teller, Blatt, Ring) oder die Belastung (Zug, Druck, Dreh).'],
    loesung: (p) => [`Das ist die <b>${FEDER[p.a][0]}</b>.`, `Merkmal: ${FEDER[p.a][1]}.`, FEDER[p.a][2]],
    loesungsbild: (p) => B.federbild(p.a, true),
  }),
  task({
    id: 'fe2', karte: 'arten', stufe: 2, familie: 'bild', title: 'Wie wird die Feder belastet?', src: MW + '4.8.1',
    gen: () => ({ a: pick(B.ARTEN), r: ord(3)[0] }),
    draw: (p) => B.belastung(p.a, p.r),
    text: (p) => `Das Bild zeigt dreimal die gleiche Feder: ${FEDER[p.a][0]}. Magenta Pfeile sind Kräfte, grüne Bogen sind Drehmomente. Welches Bild zeigt die richtige Belastung?`,
    asks: (p): ChoiceAsk[] => [{ kind: 'choice', k: 'Richtig ist', opts: ['Bild A', 'Bild B', 'Bild C'], a: p.r.indexOf(0), why: p.r.map((x) => (x ? FALSCH[p.a][x - 1] : undefined)) }],
    tipps: () => ['Überlege, wie die Feder eingebaut ist. Wo berührt sie andere Teile?', 'Die Kräfte oder Momente müssen im Gleichgewicht sein.', 'Die Belastung muss die Feder in ihrer weichen Richtung verformen.'],
    loesung: (p) => [`Richtig ist Bild ${ABC[p.r.indexOf(0)]}.`, FEDER[p.a][2], 'Zu jeder Kraft gehört eine Gegenkraft, zu jedem Moment ein Gegenmoment.'],
    loesungsbild: (p) => B.federbild(p.a, true),
  }),
  task({
    id: 'fe3', karte: 'arten', stufe: 2, familie: 'begruenden', title: 'Welche Feder passt zum Einsatz?', src: 'Kreativ · Auswählen und begründen',
    gen: () => ({ i: ord(EINSATZ.length)[0][0], r: ord(4)[0] }),
    draw: (p) => { const e = EINSATZ[p.i], a = [e[1], ...e[2]]; return B.tafel(p.r.map((x) => a[x])); },
    text: (p) => `<b>${EINSATZ[p.i][0]}.</b> Welche Feder aus dem Bild passt am besten?`,
    asks: (p): ChoiceAsk[] => { const e = EINSATZ[p.i], a = [e[1], ...e[2]]; return [{ kind: 'choice', k: 'Passende Feder', opts: ['Feder A', 'Feder B', 'Feder C', 'Feder D'], a: p.r.indexOf(0), why: p.r.map((x) => (x ? `Das ist die ${FEDER[a[x]][0]}. ${FEDER[a[x]][2]} Das passt hier nicht.` : undefined)) }]; },
    tipps: () => ['Benenne zuerst alle vier Federn.', 'Was verlangt der Einsatz: drücken, ziehen, verdrehen, dämpfen oder sichern?', 'Dann zählt der Platz: lang und dünn, flach oder rund?'],
    loesung: (p) => [`Passend ist Feder ${ABC[p.r.indexOf(0)]}, die <b>${FEDER[EINSATZ[p.i][1]][0]}</b>.`, EINSATZ[p.i][3]],
    loesungsbild: (p) => B.federbild(EINSATZ[p.i][1], true),
  }),

  // ---------- Verwendung und Werkstoff ----------
  task({
    id: 'fe4', karte: 'einsatz', stufe: 1, familie: 'begruenden', title: 'Wozu dient die Feder?', src: MW + '4.8.2',
    gen: () => { const [a, b] = ord(4)[0]; return { a, b, i: pick([0, 1, 2]), j: pick([0, 1, 2]), o: ord(4, 4) }; },
    text: (p) => `Federn haben vier Aufgaben: ${ROLLE.join(', ')}. Ordne zu.`,
    asks: (p) => [
      W(`a) ${BEISPIEL[p.a][p.i]}`, p.o[0], ROLLE[p.a], [0, 1, 2, 3].filter((x) => x !== p.a).map((x) => [ROLLE[x], ROLLE_TXT[x]] as [string, string])),
      W(`b) Beispiel für: ${ROLLE[p.b]}`, p.o[1], BEISPIEL[p.b][p.j], [0, 1, 2, 3].filter((x) => x !== p.b).map((x) => [BEISPIEL[x][p.j], `Hier ist die Feder ein ${ROLLE[x]}.`] as [string, string])),
    ],
    tipps: () => ['Was würde ohne die Feder fehlen?', 'Gespannt und später gebraucht = Arbeitsspeicher. Teil geht zurück = Rückführelement.', 'Wird der Weg abgelesen, dann misst die Feder eine Kraft.'],
    loesung: (p) => [`a) ${BEISPIEL[p.a][p.i]}: <b>${ROLLE[p.a]}</b>. ${ROLLE_TXT[p.a]}`, `b) ${ROLLE[p.b]}: <b>${BEISPIEL[p.b][p.j]}</b>. ${ROLLE_TXT[p.b]}`, ...ROLLE.map((r, i) => `${r}: ${BEISPIEL[i].join(', ')}.`)],
  }),
  task({
    id: 'fe5', karte: 'einsatz', stufe: 2, familie: 'bild', title: 'Anforderungen an den Federwerkstoff', src: MW + '4.8.3',
    gen: () => ({ r: ord(3)[0], i: pick([0, 1, 2, 3]), o: ord(4, 3) }),
    draw: (p) => B.werkstoffe(p.r),
    text: () => 'Das Diagramm zeigt drei Werkstoffe im Zugversuch: Federstahl, Baustahl und Grauguss.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Für eine Feder eignet sich', opts: ['Kurve A', 'Kurve B', 'Kurve C'], a: p.r.indexOf(0), why: p.r.map((w) => [undefined, 'Das ist Baustahl. Er verformt sich schon bei kleiner Spannung bleibend.', 'Das ist Grauguss. Er bricht früh und ohne Vorwarnung.'][w]) } as ChoiceAsk,
      W('b) Wichtigste Anforderung', p.o[0], 'hohe Elastizitätsgrenze und hohe Dauerfestigkeit', [
        ['hohe Bruchdehnung und gute Verformbarkeit', 'Gut zum Tiefziehen. Eine Feder darf sich aber nicht bleibend verformen.'],
        ['hohe Wärmeleitung und geringe Dichte', 'Das ist wichtig für Kühlkörper, nicht für Federn.'],
        ['grosse Härte und geringe Zähigkeit', 'Ohne Zähigkeit bricht die Feder beim ersten Stoss.'],
      ]),
      W(`c) ${STOFF[p.i][0]}`, p.o[1], STOFF[p.i][1], STOFF[p.i][2]),
    ],
    tipps: () => ['Eine Feder muss nach jeder Entlastung wieder gleich lang sein.', 'Elastisch ist nur der gerade Teil am Anfang der Kurve. Wo ist er am längsten?', 'Viele Lastwechsel verlangen Dauerfestigkeit. Stösse verlangen Zähigkeit.'],
    loesung: (p) => [`a) Kurve ${ABC[p.r.indexOf(0)]}: Der elastische Teil reicht am weitesten hinauf. Das ist der Federstahl.`, 'b) Gefordert sind: hohe Elastizitätsgrenze, hohe Zug- und Dauerfestigkeit, genügend Zähigkeit. Je nach Einsatz auch rostfrei, warmfest oder leitend.', `c) ${STOFF[p.i][0]}: <b>${STOFF[p.i][1]}</b>.`, 'Federstahl bekommt seine Eigenschaften durch Härten, Vergüten oder Kaltverformen. Beispiele: 38Si7, 55Cr3, 61SiCr7, 51CrV4.'],
  }),

  // ---------- Federrate und Kennlinie ----------
  task({
    id: 'fe6', karte: 'kenn', stufe: 1, familie: 'rechnen', title: 'Kraft zum Zusammendrücken', src: MW + '4.8.4',
    gen: buch({ R: 40, s: 5 }, () => ({ R: rng(10, 80, 5), s: rng(4, 18, 1) })),
    draw: (p) => B.gedrueckt(`s = ${p.s}`),
    text: (p) => `Eine Schraubendruckfeder hat die Federkonstante c = R = ${p.R} N/mm. Sie wird um ${l('s = ' + p.s + ' mm')} zusammengedrückt. Welche Kraft braucht es?`,
    asks: (p) => [{ k: 'F', unit: 'N', v: p.R * p.s }],
    fehler: (p) => [{ ask: 0, v: p.R / p.s, msg: 'Du hast geteilt. R sagt, wie viele Newton jeder Millimeter braucht. Also mal s.' }, { ask: 0, v: (p.R * p.s) / 2, msg: 'Der Faktor 1/2 gehört zur Federarbeit, nicht zur Kraft.' }],
    tipps: () => ['c und R sind zwei Namen für dieselbe Grösse.', 'R = F : s. Stelle nach F um.', 'F = R · s. N/mm mal mm ergibt N.'],
    loesung: (p) => [eq(`${f('F')} = R · ${l('s')}`), eq(`${f('F')} = ${p.R} N/mm · ${p.s} mm = ${f(fmt(p.R * p.s) + ' N')}`)],
  }),
  task({
    id: 'fe7', karte: 'kenn', stufe: 2, familie: 'bild', title: 'Harte und weiche Feder', src: 'nach Machine World, 4.8 Federkonstante',
    gen: () => ({ R: ((x: number[]) => ord(3)[0].map((i) => x[i]))([pick([25, 50]), pick([12, 16]), pick([4, 8])]) }),
    draw: (p) => B.hartWeich(p.R),
    text: () => 'Das Diagramm zeigt die Kennlinien von drei Federn.',
    asks: (p) => {
      const w = Math.min(...p.R), h = Math.max(...p.R);
      return [
        { kind: 'choice', k: 'a) Die weichste Feder ist', opts: ['Feder A', 'Feder B', 'Feder C'], a: p.R.indexOf(w), why: p.R.map((r) => (r === w ? undefined : 'Diese Linie ist steiler. Sie braucht für den gleichen Weg mehr Kraft.')) } as ChoiceAsk,
        { k: 'b) R der härtesten Feder', unit: 'N/mm', v: h, tol: 0.03 },
        { k: 'c) R der weichsten Feder', unit: 'N/mm', v: w, tol: 0.03 },
      ];
    },
    fehler: (p) => { const w = Math.min(...p.R), h = Math.max(...p.R); return [{ ask: 1, v: 1 / h, msg: 'Kehrwert: R = F : s, nicht s : F.' }, { ask: 2, v: 1 / w, msg: 'Kehrwert: R = F : s, nicht s : F.' }]; },
    tipps: () => ['Steil = hart, flach = weich.', 'Suche auf der Linie einen Punkt, der genau auf einer Gitterkreuzung liegt, oder nimm den Endpunkt.', 'R = F : s an diesem Punkt.'],
    loesung: (p) => { const w = Math.min(...p.R), h = Math.max(...p.R), sh = 200 / h; return [`a) Feder ${ABC[p.R.indexOf(w)]}: Sie hat die flachste Linie.`, `b) ${eq(`R = ${f('F')} : ${l('s')}`)}`, eq(`R = 200 N : ${fmt(sh)} mm = ${h} N/mm`), `c) ${eq(`R = ${w * 10} N : 10 mm = ${w} N/mm`)}`]; },
  }),
  task({
    id: 'fe8', karte: 'kenn', stufe: 2, familie: 'bild', title: 'Kennlinie und Federarbeit zuordnen', src: MW + '4.8.5',
    gen: () => ({ a: pick(['druck', 'gummi', 'saeule'] as const), r: ord(3)[0].map((i) => FORMEN[i]), o: ord(3, 3) }),
    draw: (p) => B.kennArten(p.a, p.r),
    text: (p) => `Links wird eine ${KENN[p.a].name} zusammengedrückt. Rechts stehen drei Kennlinien.`,
    asks: (p) => {
      const g = KENN[p.a].form;
      return [
        { kind: 'choice', k: 'a) Zu dieser Feder gehört', opts: ['Kennlinie A', 'Kennlinie B', 'Kennlinie C'], a: p.r.indexOf(g), why: p.r.map((x) => (x === g ? undefined : FORM_TXT[x])) } as ChoiceAsk,
        W('b) So heisst der Verlauf', p.o[0], g, FORMEN.filter((x) => x !== g).map((x) => [x, FORM_TXT[x]] as [string, string])),
        W('c) Die Federarbeit W ist', p.o[1], 'die Fläche unter der Kennlinie', [['die Steigung der Kennlinie', 'Die Steigung ist die Federrate R.'], ['der höchste Punkt der Kennlinie', 'Dort liest man die grösste Kraft ab.']]),
      ];
    },
    tipps: () => ['Gleicher Draht, gleiche Windungen: Die Kraft wächst gleichmässig.', 'Gummi weicht zuerst leicht aus, dann wird er immer steifer.', 'Ein Teller wird flacher. Die Kraft wächst gegen Ende immer weniger.'],
    loesung: (p) => [`a) Kennlinie ${ABC[p.r.indexOf(KENN[p.a].form)]}, b) <b>${KENN[p.a].form}</b>. ${FORM_TXT[KENN[p.a].form]}`, 'c) Arbeit ist Kraft mal Weg. Im Diagramm ist das die Fläche unter der Linie.', 'Schraubendruckfeder: linear. Gummifeder: progressiv. Tellerfedersäule: degressiv.'],
    loesungsbild: (p) => B.kennArten(p.a, p.r, KENN[p.a].form),
  }),
  task({
    id: 'fe9', karte: 'kenn', stufe: 3, familie: 'waswaere', title: 'Welche Feder speichert mehr?', src: 'Kreativ · Was wäre wenn',
    gen: () => ({ r: ord(3)[0].map((i) => FORMEN[i]), F: rng(400, 1200, 100), s: rng(10, 30, 5) }),
    draw: (p) => B.gleicherEndpunkt(p.r, p.s, p.F),
    text: (p) => `Drei Federn erreichen bei ${l('s = ' + p.s + ' mm')} die gleiche Kraft ${f('F = ' + p.F + ' N')}. Der Verlauf ist verschieden.`,
    asks: (p) => [
      { kind: 'choice', k: 'a) Am meisten Arbeit speichert', opts: ['Feder A', 'Feder B', 'Feder C'], a: p.r.indexOf('degressiv'), why: p.r.map((x) => (x === 'degressiv' ? undefined : 'Die Fläche unter dieser Linie ist kleiner.')) } as ChoiceAsk,
      { kind: 'choice', k: 'b) Beim Start am weichsten ist', opts: ['Feder A', 'Feder B', 'Feder C'], a: p.r.indexOf('progressiv'), why: p.r.map((x) => (x === 'progressiv' ? undefined : 'Diese Linie steigt am Anfang steiler.')) } as ChoiceAsk,
      { k: 'c) W der linearen Feder', unit: 'J', v: (p.F * p.s) / 2000 },
    ],
    fehler: (p) => [{ ask: 2, v: (p.F * p.s) / 1000, msg: 'Unter der Geraden liegt ein Dreieck. Es fehlt der Faktor 1/2.' }, { ask: 2, v: (p.F * p.s) / 2, msg: 'Das sind N·mm. Für Joule durch 1000 teilen.' }],
    tipps: () => ['Federarbeit = Fläche unter der Kennlinie.', 'Die oberste Linie hat die grösste Fläche.', 'Dreieck: W = F · s : 2. Den Weg in Metern einsetzen.'],
    loesung: (p) => [`a) Feder ${ABC[p.r.indexOf('degressiv')]} (degressiv). Ihre Linie liegt überall am höchsten.`, `b) Feder ${ABC[p.r.indexOf('progressiv')]} (progressiv). Sie beginnt flach: weich bei kleiner Last, hart bei grosser Last.`, `c) ${eq(`${v('W')} = ${f('F')} · ${l('s')} : 2`)}`, eq(`${v('W')} = ${p.F} N · ${fmt(p.s / 1000, 3)} m : 2 = ${v(fmt((p.F * p.s) / 2000) + ' J')}`)],
    loesungsbild: (p) => B.gleicherEndpunkt(p.r, p.s, p.F, 'degressiv'),
  }),
  task({
    id: 'fe10', karte: 'kenn', stufe: 2, familie: 'kette', title: 'Zugfeder ausmessen', src: MW + '4.8.6',
    gen: buch({ F: 1, ds: 20, sa: 30, sb: 50 }, () => { const ds = pick([10, 20, 40]), sa = ds * pick([0.5, 1, 1.5]); return { F: pick([0.5, 2, 4, 6]), ds, sa, sb: sa + ds }; }),
    draw: (p) => B.zugMessung(p),
    text: (p) => `Eine Zugfeder wird mit drei Kräften gezogen. Das Bild zeigt, wie weit sie sich dehnt. Später arbeitet sie zwischen ${l(`s_1 = ${fmt(p.sa)} mm`)} und ${l(`s_2 = ${fmt(p.sb)} mm`)}.`,
    asks: (p) => { const R = p.F / p.ds; return [{ k: 'a) c', unit: 'N/mm', v: R, d: 4 }, { k: 'b) F_1', unit: 'N', v: R * p.sa }, { k: 'c) F_2', unit: 'N', v: R * p.sb }, { k: 'd) W von s_1 bis s_2', unit: 'N·mm', v: (R * (p.sb ** 2 - p.sa ** 2)) / 2 }]; },
    fehler: (p) => { const R = p.F / p.ds; return [
      { ask: 0, v: 1 / R, msg: 'Kehrwert: c = F : s, nicht s : F.' },
      { ask: 3, v: R * p.sb * (p.sb - p.sa), msg: 'Die Kraft ist nicht überall F_2. Nimm den Mittelwert von F_1 und F_2.' },
      { ask: 3, v: (R * (p.sb - p.sa) ** 2) / 2, msg: 'Die Feder ist bei s_1 schon gespannt. Unter der Linie liegt ein Trapez, kein Dreieck.' },
    ]; },
    tipps: () => ['Lies ein Wertepaar ab: Kraft über der Öse, Weg auf dem Massstab.', 'c = F : s. Dann F_1 = c · s_1 und F_2 = c · s_2.', 'Arbeit im Arbeitsbereich = Trapez: W = (F_1 + F_2) : 2 · (s_2 − s_1).'],
    loesung: (p) => { const R = p.F / p.ds, a = R * p.sa, b = R * p.sb; return [
      `a) ${eq(`c = ${f('F')} : ${l('s')}`)}`, eq(`c = ${fmt(p.F)} N : ${p.ds} mm = ${fmt(R, 4)} N/mm`),
      `b) ${eq(`${f('F_1')} = c · ${l('s_1')} = ${fmt(R, 4)} N/mm · ${fmt(p.sa)} mm = ${f(fmt(a) + ' N')}`)}`, `c) ${eq(`${f('F_2')} = c · ${l('s_2')} = ${fmt(R, 4)} N/mm · ${fmt(p.sb)} mm = ${f(fmt(b) + ' N')}`)}`,
      `d) ${eq(`${v('W')} = (${f('F_1')} + ${f('F_2')}) : 2 · (${l('s_2')} − ${l('s_1')})`)}`, eq(`${v('W')} = (${fmt(a)} N + ${fmt(b)} N) : 2 · ${fmt(p.sb - p.sa)} mm = ${v(fmt((R * (p.sb ** 2 - p.sa ** 2)) / 2) + ' N·mm')}`),
    ]; },
    loesungsbild: (p) => B.zugKennlinie(p),
  }),
  task({
    id: 'fe11', karte: 'kenn', stufe: 2, familie: 'bild', title: 'Vorspannung und Federlänge im Diagramm', src: MW + '4.8.8',
    gen: () => ({ l: Math.random() < 0.5, r: Math.random() < 0.5, o: ord(3) }),
    draw: (p) => B.zuordnung(p.l, p.r),
    text: () => 'Links gehören die Kennlinien A und B zu zwei Zugfedern, eine mit und eine ohne Vorspannung. Rechts gehören C und D zu zwei Druckfedern. Draht und Durchmesser sind gleich, nur die Länge ist verschieden.',
    asks: (p): ChoiceAsk[] => [
      { kind: 'choice', k: 'a) Zugfeder mit Vorspannung', opts: ['Kennlinie A', 'Kennlinie B'], a: p.l ? 1 : 0, why: p.l ? ['Diese Linie beginnt bei null. Die Feder gibt schon bei der kleinsten Kraft nach.', undefined] : [undefined, 'Diese Linie beginnt bei null. Die Feder gibt schon bei der kleinsten Kraft nach.'] },
      { kind: 'choice', k: 'b) Lange Druckfeder', opts: ['Kennlinie C', 'Kennlinie D'], a: p.r ? 0 : 1, why: p.r ? [undefined, 'Diese Linie ist steiler. Sie gehört zur härteren, kurzen Feder.'] : ['Diese Linie ist steiler. Sie gehört zur härteren, kurzen Feder.', undefined] },
      W('c) Warum ist die lange Feder weicher?', p.o[0], 'mehr Windungen geben je ein Stück nach', [['die Kraft verteilt sich auf mehr Windungen', 'Nein. Durch jede Windung geht die ganze Kraft F.'], ['der Draht ist in der langen Feder weicher', 'Der Werkstoff ist der gleiche. Es zählt nur die Zahl der Windungen.']]) as ChoiceAsk,
    ],
    tipps: () => ['Mit Vorspannung braucht es zuerst eine Kraft, bevor sich die Feder bewegt.', 'Diese Kraft liest man ab, wo s = 0 ist.', 'Eine lange Feder ist wie zwei kurze hintereinander: gleiche Kraft, mehr Weg.'],
    loesung: (p) => [`a) Kennlinie ${p.l ? 'B' : 'A'}: Sie beginnt über null bei der Vorspannkraft. Beide Linien sind gleich steil.`, `b) Kennlinie ${p.r ? 'C' : 'D'}: Sie ist flacher, die Feder ist weicher.`, 'c) Jede Windung trägt die ganze Kraft und gibt ein Stück nach. Mehr Windungen ergeben mehr Weg.', 'Umgekehrt: Halbiert man eine Feder, wird jede Hälfte doppelt so hart.'],
  }),

  // ---------- Längen und Vorspannung ----------
  task({
    id: 'fe12', karte: 'laenge', stufe: 1, familie: 'bild', title: 'Federlängen benennen', src: 'nach Machine World, 4.8 Kräfte und Federlängen',
    gen: () => ({ L: pick(B.LAENGEN), o: ord(4, 3) }),
    draw: (p) => B.laengen(p.L),
    text: () => 'Die gleiche Druckfeder in vier Zuständen a bis d. Die Kraft nimmt von links nach rechts zu. Im Betrieb soll zwischen den Windungen immer etwas Luft bleiben.',
    asks: (p) => [
      W('a) Das Mass mit dem Fragezeichen ist die', p.o[0], LNAME[p.L][0], B.LAENGEN.filter((x) => x !== p.L).map((x) => LNAME[x])),
      W('b) Mit etwas Luft darf man die Feder höchstens bis', p.o[1], 'zur Länge L_n zusammengedrückt werden', [['zur Länge L_c zusammengedrückt werden', 'Bei L_c liegen die Windungen auf. Luft bleibt dort keine. Das ist die äusserste Grenze, nicht der Betrieb.'], ['zur Länge L_1 zusammengedrückt werden', 'L_1 ist nur der erste Arbeitspunkt. Es hat noch Reserve bis L_n.']]),
    ],
    tipps: () => ['0 = ohne Kraft, 1 = erste Kraft, n = grösste zulässige Kraft, c = auf Block.', 'Schau auf die Spalte zwischen den Windungen.', 'Je grösser die Kraft, desto kürzer die Feder.'],
    loesung: (p) => [`a) Gesucht ist die <b>${LNAME[p.L][0]}</b>. ${LNAME[p.L][1]}`, 'b) L_n ist die kleinste zulässige Länge. Dort bleibt noch etwas Luft. Die äusserste Grenze ist L_c: Dann liegen die Windungen auf, und die Luft ist weg.', `Für jeden Zustand gilt: ${eq(`${l('s')} = ${l('L_0')} − ${l('L')}`)} und ${eq(`${f('F')} = R · ${l('s')}`)}`],
    loesungsbild: () => B.laengen(),
  }),
  task({
    id: 'fe13', karte: 'laenge', stufe: 2, familie: 'rechnen', title: 'Ventilfeder', src: 'Kreativ · Rechnen',
    gen: () => { const L1 = rng(36, 42, 1), hub = rng(8, 11, 1); return { L1, hub, L0: L1 + rng(7, 11, 1), R: rng(18, 36, 2), Lc: L1 - hub - rng(2, 4, 1) }; },
    draw: () => B.ventil(),
    text: (p) => `Ventilfeder im Motor: ${l(`L_0 = ${p.L0} mm`)}, R = ${p.R} N/mm, Blocklänge ${l(`L_c = ${p.Lc} mm`)}. Bei geschlossenem Ventil ist die Feder ${l(`L_1 = ${p.L1} mm`)} lang. Der Nocken drückt das Ventil um den Hub ${l(`h = ${p.hub} mm`)} auf.`,
    asks: (p) => [{ k: 'a) F_1 (Ventil zu)', unit: 'N', v: p.R * (p.L0 - p.L1) }, { k: 'b) F_2 (Ventil offen)', unit: 'N', v: p.R * (p.L0 - p.L1 + p.hub) }, { k: 'c) Abstand bis zur Blocklänge', unit: 'mm', v: p.L1 - p.hub - p.Lc, d: 0 }],
    fehler: (p) => [
      { ask: 0, v: p.R * p.L1, msg: 'Nicht die Länge einsetzen, sondern den Federweg s_1 = L_0 − L_1.' },
      { ask: 1, v: p.R * p.hub, msg: 'Die Feder ist schon vorgespannt. s_2 = s_1 + Hub.' },
      { ask: 2, v: p.L1 - p.Lc, msg: 'Das ist der Abstand bei geschlossenem Ventil. Offen ist die Feder um den Hub kürzer.' },
    ],
    tipps: () => ['Der Federweg zählt immer ab L_0.', 's_1 = L_0 − L_1 und s_2 = s_1 + h.', 'Offen ist die Feder L_2 = L_1 − h lang. Vergleiche mit L_c.'],
    loesung: (p) => { const s1 = p.L0 - p.L1, s2 = s1 + p.hub; return [
      `a) ${eq(`${f('F_1')} = R · (${l('L_0')} − ${l('L_1')})`)}`, eq(`${f('F_1')} = ${p.R} N/mm · (${p.L0} − ${p.L1}) mm = ${f(fmt(p.R * s1) + ' N')}`),
      `b) ${eq(`${f('F_2')} = R · (${l('s_1')} + ${l('h')})`)}`, eq(`${f('F_2')} = ${p.R} N/mm · ${s2} mm = ${f(fmt(p.R * s2) + ' N')}`),
      `c) ${eq(`${l('L_2')} = ${l('L_1')} − ${l('h')} = ${p.L1} mm − ${p.hub} mm = ${p.L1 - p.hub} mm`)}. Es bleiben ${l(fmt(p.L1 - p.hub - p.Lc) + ' mm')} bis zur Blocklänge.`,
      'Die Vorspannung F_1 hält das Ventil sicher zu.',
    ]; },
  }),
  task({
    id: 'fe14', karte: 'laenge', stufe: 3, familie: 'fehler', title: 'Reicht der Federweg?', src: 'Kreativ · Fehler finden',
    gen: () => { const d = pick([3, 4, 5]), n = pick([7, 8, 9]), sc = rng(20, 32, 2), geht = Math.random() < 0.4; return { d, n, L0: n * d + sc, R: rng(8, 20, 2), s: geht ? sc - 5 : sc + 4 }; },
    draw: (p) => B.block(p),
    text: (p) => `Eine Druckfeder hat ${p.n} Windungen (mit den Endwindungen) aus Draht ${l(`d = ${p.d} mm`)}. Die Enden sind geschliffen. ${l(`L_0 = ${p.L0} mm`)}, R = ${p.R} N/mm. Ein Kollege will sie um ${l(`s = ${p.s} mm`)} zusammendrücken. Rechne die Blocklänge mit ${eq(`${l('L_c')} = n_t · ${l('d')}`)}`,
    asks: (p) => { const Lc = p.n * p.d, sc = p.L0 - Lc, geht = p.s < sc; return [
      { k: 'a) L_c', unit: 'mm', v: Lc, d: 0 }, { k: 'b) Weg bis zum Block s_c', unit: 'mm', v: sc, d: 0 },
      { kind: 'choice', k: 'c) Geht der Plan des Kollegen?', opts: ['ja, es bleibt noch Luft', 'nein, sie liegt vorher auf'], a: geht ? 0 : 1, why: geht ? [undefined, 's ist kleiner als s_c. Die Windungen berühren sich noch nicht.'] : ['s ist grösser als s_c. Die Windungen liegen schon vorher aufeinander.', undefined] },
    ]; },
    fehler: (p) => [{ ask: 1, v: p.L0 - p.s, msg: 'Das wäre die Länge nach dem Plan. Gesucht ist der Weg bis zum Block: L_0 − L_c.' }],
    tipps: () => ['Auf Block liegt Draht auf Draht.', 'n_t Drähte übereinander: L_c = n_t · d.', 's_c = L_0 − L_c. Vergleiche mit dem gewünschten Weg s.'],
    loesung: (p) => { const Lc = p.n * p.d, sc = p.L0 - Lc; return [
      `a) ${eq(`${l('L_c')} = n_t · ${l('d')}`)}`, eq(`${l('L_c')} = ${p.n} · ${p.d} mm = ${l(Lc + ' mm')}`),
      `b) ${eq(`${l('s_c')} = ${l('L_0')} − ${l('L_c')}`)}`, eq(`${l('s_c')} = ${p.L0} mm − ${Lc} mm = ${l(sc + ' mm')}`),
      p.s < sc ? `c) Ja. ${p.s} mm ist kleiner als ${sc} mm. Es bleiben ${sc - p.s} mm Reserve.` : `c) Nein. ${p.s} mm ist mehr als ${sc} mm. Die Feder liegt vorher auf Block. Er braucht eine längere Feder oder dünneren Draht.`,
      'Im Betrieb lässt man immer einen Abstand zum Block.',
    ]; },
  }),
  task({
    id: 'fe15', karte: 'laenge', stufe: 2, familie: 'waswaere', title: 'Was bringt Vorspannen?', src: 'nach Machine World, 4.8 Vorgespannte Feder',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.vorspannung(),
    text: () => 'Die gleiche Feder wird einmal ohne Vorspannung (A) und einmal mit Vorspannung (B) eingebaut. s ist der Weg ab Einbaulage.',
    asks: (p) => [
      W('a) Die Feder B ist', p.o[0], 'gleich hart wie Feder A', [['deutlich härter als Feder A', 'Beide Linien sind gleich steil. Also ist die Federrate gleich.'], ['deutlich weicher als Feder A', 'Beide Linien sind gleich steil. Also ist die Federrate gleich.']]),
      W('b) Damit sich Feder B bewegt, braucht es', p.o[1], 'mehr Kraft als die Vorspannkraft', [['die kleinste Kraft, wie bei A', 'Die Linie B beginnt über null. Bis zur Vorspannkraft passiert nichts.'], ['das Doppelte der Federrate R', 'R ist keine Kraft. Der Startwert im Diagramm ist die Vorspannkraft.']]),
      W('c) Für den gleichen Weg s ist die Arbeit bei B', p.o[2], 'grösser, die Fläche ist höher', [['gleich, die Steigung ist gleich', 'Die Steigung ist R. Die Arbeit ist die Fläche, und die ist bei B grösser.'], ['kleiner, der Weg ist verbraucht', 'Es geht um den Weg ab Einbaulage. Die Kraft ist überall höher.']]),
    ],
    tipps: () => ['Härte = Steigung der Kennlinie.', 'Wo schneidet Linie B die F-Achse?', 'Arbeit = Fläche unter der Linie. Vergleiche Dreieck und Trapez.'],
    loesung: () => ['a) Vorspannen ändert die Federrate nicht. Die Linie wird nur nach oben verschoben.', 'b) Erst über der Vorspannkraft bewegt sich die Feder.', 'c) Bei B liegt unter der Linie ein Trapez. Es ist grösser als das Dreieck bei A.'],
    loesungsbild: () => B.vorspannung(true),
  }),
  task({
    id: 'fe16', karte: 'laenge', stufe: 3, familie: 'kette', title: 'Federbein am Motorrad', src: 'Kreativ · Kette',
    gen: () => ({ R: rng(60, 120, 10), sv: rng(8, 20, 2), ds: rng(30, 60, 5) }),
    draw: () => B.federbein(),
    text: (p) => `Die Feder eines Federbeins hat R = ${p.R} N/mm. Mit dem Federteller wird sie um ${l(`s_0 = ${p.sv} mm`)} vorgespannt. Beim Fahren über ein Loch federt das Federbein zusätzlich um ${l(`Δs = ${p.ds} mm`)} ein. Berechne die Vorspannkraft F_0, die grösste Kraft F_1 und die Arbeit W, welche die Feder beim Einfedern aufnimmt.`,
    asks: (p) => { const a = p.R * p.sv, b = p.R * (p.sv + p.ds); return [{ k: 'a) F_0', unit: 'N', v: a }, { k: 'b) F_1', unit: 'N', v: b }, { k: 'c) W', unit: 'J', v: ((a + b) / 2) * p.ds / 1000 }]; },
    fehler: (p) => { const a = p.R * p.sv, b = p.R * (p.sv + p.ds); return [
      { ask: 1, v: p.R * p.ds, msg: 'Die Vorspannung kommt dazu: F_1 = R · (s_0 + Δs).' },
      { ask: 2, v: (p.R * p.ds ** 2) / 2000, msg: 'Das gilt ohne Vorspannung. Hier beginnt die Kraft bei F_0.' },
      { ask: 2, v: (p.R * (p.sv + p.ds) ** 2) / 2000, msg: 'Darin steckt auch die Arbeit vom Vorspannen. Gefragt ist nur das Einfedern um Δs.' },
      { ask: 2, v: (b * p.ds) / 1000, msg: 'F_1 wirkt nur am Schluss. Nimm den Mittelwert von F_0 und F_1.' },
      { ask: 2, v: ((a + b) / 2) * p.ds, msg: 'Das sind N·mm. Für Joule durch 1000 teilen.' },
    ]; },
    tipps: () => ['Die Feder ist schon vor dem Loch um s_0 gedrückt.', 'F_0 = R · s_0 und F_1 = R · (s_0 + Δs).', 'W = (F_0 + F_1) : 2 · Δs. Das ist ein Trapez.'],
    loesung: (p) => { const a = p.R * p.sv, b = p.R * (p.sv + p.ds), w = ((a + b) / 2) * p.ds / 1000, w0 = (p.R * p.ds ** 2) / 2000; return [
      `a) ${eq(`${f('F_0')} = R · ${l('s_0')}`)}`, eq(`${f('F_0')} = ${p.R} N/mm · ${p.sv} mm = ${f(fmt(a) + ' N')}`),
      `b) ${eq(`${f('F_1')} = R · (${l('s_0')} + ${l('Δs')})`)}`, eq(`${f('F_1')} = ${p.R} N/mm · ${p.sv + p.ds} mm = ${f(fmt(b) + ' N')}`),
      `c) ${eq(`${v('W')} = (${f('F_0')} + ${f('F_1')}) : 2 · ${l('Δs')}`)}`, eq(`${v('W')} = (${fmt(a)} N + ${fmt(b)} N) : 2 · ${fmt(p.ds / 1000, 3)} m = ${v(fmt(w) + ' J')}`),
      `Ohne Vorspannung wären es bei gleichem Δs nur ${fmt(w0)} J.`,
    ]; },
    loesungsbild: (p) => B.trapez({ sv: p.sv, ds: p.ds, F0: 'F_0', F1: 'F_1' }),
  }),

  // ---------- Federn kombinieren ----------
  task({
    id: 'fe17', karte: 'kombi', stufe: 2, familie: 'bild', title: 'Ersatzkennlinie finden', src: MW + '4.8.7',
    gen: () => ({ a: pick(['reihe', 'parallel'] as const), r: ord(3)[0].map((i) => (['parallel', 'mittel', 'reihe'] as Ersatz[])[i]), o: ord(3, 3) }),
    draw: (p) => B.kombi(p.a, p.r),
    text: (p) => `Die Federn 1 und 2 sind ${p.a === 'reihe' ? 'hintereinander' : 'ineinander'} eingebaut und wirken zusammen. Die Linien 1 und 2 gehören zu den einzelnen Federn. Eine gestrichelte Linie gehört zu beiden zusammen (Ersatzkennlinie 3).`,
    asks: (p) => {
      const R = p.a === 'reihe', T: Record<Ersatz, string> = {
        parallel: 'Diese Linie ist steiler als beide Federn. Das gilt für Federn nebeneinander (parallel).',
        mittel: 'Diese Linie liegt zwischen den Federn. Es gibt keinen Mittelwert: Entweder addieren sich die Wege oder die Kräfte.',
        reihe: 'Diese Linie ist flacher als beide Federn. Das gilt für Federn hintereinander (Reihe).',
      };
      return [
        { kind: 'choice', k: 'a) Ersatzkennlinie 3', opts: ['Linie A', 'Linie B', 'Linie C'], a: p.r.indexOf(p.a), why: p.r.map((x) => (x === p.a ? undefined : T[x])) } as ChoiceAsk,
        W('b) Es gilt', p.o[0], R ? 's_3 = s_1 + s_2 bei gleicher Kraft' : 'F_3 = F_1 + F_2 bei gleichem Weg', [
          [R ? 'F_3 = F_1 + F_2 bei gleichem Weg' : 's_3 = s_1 + s_2 bei gleicher Kraft', R ? 'Das gilt für die Parallelschaltung.' : 'Das gilt für die Reihenschaltung.'],
          [R ? 's_3 = s_1 − s_2 bei gleicher Kraft' : 'F_3 = F_1 − F_2 bei gleichem Weg', 'Beide Federn wirken in die gleiche Richtung. Die Werte addieren sich.'],
        ]),
        W('c) Zusammen sind die Federn', p.o[1], R ? 'weicher als jede einzelne' : 'härter als jede einzelne', [
          [R ? 'härter als jede einzelne' : 'weicher als jede einzelne', R ? 'Beide geben nach. Bei gleicher Kraft wird der Weg grösser.' : 'Beide tragen mit. Für den gleichen Weg braucht es mehr Kraft.'],
          ['so hart wie der Mittelwert', 'Ein Mittelwert kommt hier nicht vor.'],
        ]),
      ];
    },
    tipps: () => ['Verfolge die Kraft: Geht sie durch beide Federn nacheinander, oder teilt sie sich auf?', 'Hintereinander (Reihe): gleiche Kraft, Wege addieren.', 'Nebeneinander oder ineinander (parallel): gleicher Weg, Kräfte addieren.'],
    loesung: (p) => p.a === 'reihe'
      ? [`a) Linie ${ABC[p.r.indexOf('reihe')]}. Bei einer festen Kraft die Wege s_1 und s_2 nebeneinander abtragen.`, `b) Reihenschaltung: ${eq(`${l('s_3')} = ${l('s_1')} + ${l('s_2')}`)}, die Kraft ist überall F.`, `c) Weicher: ${eq('1 : R_3 = 1 : R_1 + 1 : R_2')}`]
      : [`a) Linie ${ABC[p.r.indexOf('parallel')]}. Bei einem festen Weg die Kräfte F_1 und F_2 übereinander abtragen.`, `b) Parallelschaltung: ${eq(`${f('F_3')} = ${f('F_1')} + ${f('F_2')}`)}, der Weg ist gleich.`, `c) Härter: ${eq('R_3 = R_1 + R_2')}`],
    loesungsbild: (p) => B.kombi(p.a, p.r, true),
  }),
  task({
    id: 'fe18', karte: 'kombi', stufe: 3, familie: 'umgekehrt', title: 'Innenfeder dazu auslegen', src: 'Kreativ · Umgekehrt',
    gen: () => { const R2 = rng(16, 30, 2); return { R2, R1: rng(6, 14, 2), s: rng(8, 20, 2) }; },
    draw: (p) => B.schaltung('parallel', [`R_2 = ${p.R2} N/mm`, 'R_1 = ?', `F = ${(p.R1 + p.R2) * p.s} N`, `bei s = ${p.s} mm`]),
    text: (p) => `Die Aussenfeder 2 hat R_2 = ${p.R2} N/mm. Sie ist allein zu weich. Mit einer Innenfeder 1 soll das Paar bei ${l(`s = ${p.s} mm`)} die Kraft ${f(`F = ${(p.R1 + p.R2) * p.s} N`)} aufbringen. Beide Federn sind ungespannt gleich lang.`,
    asks: (p) => [{ k: 'a) R_ges des Paars', unit: 'N/mm', v: p.R1 + p.R2 }, { k: 'b) R_1', unit: 'N/mm', v: p.R1 }, { k: 'c) Kraft F_1 der Innenfeder', unit: 'N', v: p.R1 * p.s }],
    fehler: (p) => [
      { ask: 1, v: p.R1 + 2 * p.R2, msg: 'Du hast addiert. R_1 = R_ges − R_2.' },
      { ask: 2, v: ((p.R1 + p.R2) * p.s) / 2, msg: 'Die Kraft teilt sich nicht halb-halb. Die härtere Feder trägt mehr.' },
    ],
    tipps: () => ['Ineinander = parallel: gleicher Weg, Kräfte addieren sich.', 'R_ges = F : s. Dann R_1 = R_ges − R_2.', 'F_1 = R_1 · s.'],
    loesung: (p) => { const R = p.R1 + p.R2; return [
      `a) ${eq(`R_ges = ${f('F')} : ${l('s')}`)}`, eq(`R_ges = ${R * p.s} N : ${p.s} mm = ${R} N/mm`),
      `b) ${eq('R_1 = R_ges − R_2')}`, eq(`R_1 = ${R} N/mm − ${p.R2} N/mm = ${p.R1} N/mm`),
      `c) ${eq(`${f('F_1')} = R_1 · ${l('s')}`)}`, eq(`${f('F_1')} = ${p.R1} N/mm · ${p.s} mm = ${f(fmt(p.R1 * p.s) + ' N')}`),
      `Probe: F_2 = ${p.R2} · ${p.s} = ${p.R2 * p.s} N. Zusammen ${R * p.s} N.`,
    ]; },
  }),
  task({
    id: 'fe19', karte: 'kombi', stufe: 2, familie: 'rechnen', title: 'Zwei Federn hintereinander', src: 'Kreativ · Rechnen',
    gen: () => { const [R1, R2] = pick([[10, 15], [20, 30], [12, 24], [10, 40], [15, 30], [20, 80]]); return { R1, R2, F: pick([120, 180, 240, 360]) }; },
    draw: (p) => B.schaltung('reihe', [`F = ${p.F} N`, `R_1 = ${p.R1} N/mm`, `R_2 = ${p.R2} N/mm`]),
    text: (p) => `Zwei Druckfedern stehen übereinander. Feder 1 hat R_1 = ${p.R1} N/mm, Feder 2 hat R_2 = ${p.R2} N/mm. Oben drückt ${f(`F = ${p.F} N`)}.`,
    asks: (p) => { const s = p.F / p.R1 + p.F / p.R2; return [{ k: 'a) s_1', unit: 'mm', v: p.F / p.R1 }, { k: 'b) s_2', unit: 'mm', v: p.F / p.R2 }, { k: 'c) s_ges', unit: 'mm', v: s }, { k: 'd) R_ges', unit: 'N/mm', v: p.F / s }]; },
    fehler: (p) => [
      { ask: 0, v: p.F / 2 / p.R1, msg: 'Die Kraft teilt sich nicht auf. In der Reihe trägt jede Feder die ganze Kraft F.' },
      { ask: 1, v: p.F / 2 / p.R2, msg: 'Die Kraft teilt sich nicht auf. In der Reihe trägt jede Feder die ganze Kraft F.' },
      { ask: 2, v: p.F / (p.R1 + p.R2), msg: 'Das wäre die Parallelschaltung. Hier addieren sich die Wege.' },
      { ask: 3, v: p.R1 + p.R2, msg: 'Federraten addiert man nur bei der Parallelschaltung.' },
      { ask: 3, v: (p.R1 + p.R2) / 2, msg: 'Der Mittelwert stimmt nicht. Das Paar ist weicher als jede einzelne Feder.' },
    ],
    tipps: () => ['Die Kraft F geht durch Feder 1 und dann durch Feder 2.', 's_1 = F : R_1 und s_2 = F : R_2.', 's_ges = s_1 + s_2 und R_ges = F : s_ges. Das Resultat muss kleiner sein als die kleinere Federrate.'],
    loesung: (p) => { const a = p.F / p.R1, b = p.F / p.R2; return [
      `a) ${eq(`${l('s_1')} = ${f('F')} : R_1`)}`, eq(`${l('s_1')} = ${p.F} N : ${p.R1} N/mm = ${l(fmt(a) + ' mm')}`),
      `b) ${eq(`${l('s_2')} = ${f('F')} : R_2 = ${p.F} N : ${p.R2} N/mm = ${l(fmt(b) + ' mm')}`)}`,
      `c) ${eq(`${l('s_ges')} = ${l('s_1')} + ${l('s_2')} = ${l(fmt(a + b) + ' mm')}`)}`,
      `d) ${eq(`R_ges = ${f('F')} : ${l('s_ges')} = ${p.F} N : ${fmt(a + b)} mm = ${fmt(p.F / (a + b))} N/mm`)}`,
      `Das Paar ist weicher als die weichere Feder (${Math.min(p.R1, p.R2)} N/mm).`,
    ]; },
  }),

  // ---------- Tellerfedern schichten ----------
  task({
    id: 'fe20', karte: 'teller', stufe: 2, familie: 'bild', title: 'Tellerpaket und Kennlinie', src: MW + '4.8.8',
    gen: () => ({ i: pick([0, 1, 2, 3]), n: ord(5)[0].map((x) => ABC[x]), o: ord(4) }),
    draw: (p) => B.tellerDiagramm(p.n, p.i),
    text: () => 'Im Diagramm stehen fünf Kennlinien. Ein einzelner Teller ist bei der Kraft 1 und dem Weg 1 flach gedrückt. Die Linien sind vereinfacht gerade gezeichnet.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Zum Paket links gehört', opts: [...ABC].map((x) => `Kennlinie ${x}`), a: ABC.indexOf(p.n[p.i]), why: [...ABC].map((x) => { const j = p.n.indexOf(x); return j === p.i ? undefined : PAKET_TXT[j]; }) } as ChoiceAsk,
      W('b) Das Paket verhält sich so', p.o[0], PAKET_FKT[p.i], [0, 1, 2, 3, 4].filter((x) => x !== p.i).slice(0, 3).map((x) => [PAKET_FKT[x], `Das gilt für: ${PAKET_TXT[x]}`] as [string, string])),
    ],
    tipps: () => ['Gleichsinnig (ineinander): Die Kräfte addieren sich.', 'Wechselsinnig (gegeneinander): Die Wege addieren sich.', 'Zähle: Wie viele Schichten liegen gegeneinander (Weg)? Wie viele Teller hat jede Schicht (Kraft)?'],
    loesung: (p) => [`a) Kennlinie ${p.n[p.i]}. ${PAKET_TXT[p.i]}`, `Punkte (s | F): ${linieText(B.PAKETE[p.i])}.`,
      p.i === 3 ? 'b) Bis F = 1 federn alle drei Schichten: Weg 1 + 0,5 + 0,5 = 2. Dann ist der einzelne Teller flach. Nur die Doppelschichten federn weiter, darum wird die Linie steiler.' : `b) Also: ${PAKET_FKT[p.i]}.`,
      'Merke: Schichten gegeneinander geben Weg, Teller ineinander geben Kraft.'],
    loesungsbild: (p) => B.tellerDiagramm(p.n, p.i, true),
  }),
  task({
    id: 'fe21', karte: 'teller', stufe: 3, familie: 'umgekehrt', title: 'Tellerpaket zur Kennlinie finden', src: MW + '4.8.8 (Paket 5)',
    gen: buch<{ z: number; r: number[] }>({ z: 0, r: ord(4)[0] }, () => ({ z: pick([0, 1, 2, 3]), r: ord(4)[0] })),
    draw: (p) => B.paketWahl(ZIELE[p.z], p.r.map((i) => ZIELE[i])),
    text: () => 'Die violette Kennlinie ist gewünscht. Ein einzelner Teller ist bei der Kraft 1 und dem Weg 1 flach. Welches Paket hat diese Kennlinie?',
    asks: (p) => {
      const z = ZIELE[p.z];
      return [
        { kind: 'choice', k: 'a) Richtig ist', opts: ['Paket A', 'Paket B', 'Paket C', 'Paket D'], a: p.r.indexOf(p.z), why: p.r.map((i) => (i === p.z ? undefined : `Dieses Paket endet bei Weg ${ZIELE[i].length} und Kraft ${ZIELE[i][0]}.`)) } as ChoiceAsk,
        { k: 'b) Anzahl Teller im Paket', unit: '', v: z.length * z[0], d: 0 },
      ];
    },
    fehler: (p) => { const z = ZIELE[p.z]; return [{ ask: 1, v: z.length + z[0], msg: 'Nicht addieren: Anzahl Schichten mal Teller pro Schicht.' }]; },
    tipps: () => ['Lies den Endpunkt ab: Weg und Kraft.', 'Kraft = Anzahl Teller pro Schicht (gleichsinnig).', 'Weg = Anzahl Schichten (wechselsinnig).'],
    loesung: (p) => { const z = ZIELE[p.z]; return [`a) Endpunkt: Weg ${z.length}, Kraft ${z[0]}. Es braucht ${z.length} Schichten gegeneinander mit je ${z[0]} Tellern ineinander: Paket ${ABC[p.r.indexOf(p.z)]}.`, `b) Formel: ${eq('N = i · n')}`, eq(`N = ${z.length} · ${z[0]} = ${z.length * z[0]} Teller`), `Kontrolle (s | F): ${linieText(z)}.`]; },
  }),
  task({
    id: 'fe22', karte: 'teller', stufe: 2, familie: 'begruenden', title: 'Mehr Weg bei gleicher Kraft', src: MW + '4.8.9',
    gen: () => ({ i: rng(3, 8, 1), s: pick([0.4, 0.5, 0.6, 0.8]), F: pick([1200, 2000, 2800, 4500]), o: ord(4) }),
    draw: () => B.einTeller(),
    text: (p) => `Eine Tellerfeder braucht ${f(`F = ${p.F} N`)} für den Weg ${l(`s = ${fmt(p.s)} mm`)}. Der Weg ist zu klein. Die Kraft soll gleich bleiben.`,
    asks: (p) => [
      W('a) Was macht man?', p.o[0], 'mehrere Teller wechselsinnig schichten', [
        ['mehrere Teller gleichsinnig schichten', 'Das vervielfacht die Kraft. Der Weg bleibt gleich.'],
        ['einen Teller aus dickerem Blech nehmen', 'Er wird härter. Für den gleichen Weg braucht es mehr Kraft.'],
        ['den Teller mit mehr Vorspannung einbauen', 'Ein Teil des Wegs ist dann schon verbraucht.'],
      ]),
      { k: `b) Weg von ${p.i} solchen Tellern`, unit: 'mm', v: p.i * p.s, d: 2 },
      { k: 'c) Kraft dabei', unit: 'N', v: p.F },
    ],
    fehler: (p) => [{ ask: 1, v: p.s, msg: 'Der Weg bleibt nur bei gleichsinniger Schichtung gleich.' }, { ask: 2, v: p.i * p.F, msg: 'Die gleiche Kraft geht durch alle Teller. Sie wird nicht grösser.' }],
    tipps: () => ['Wechselsinnig heisst: immer gegeneinander, wie ( ) ( ).', 'Das ist eine Reihenschaltung. Die Wege addieren sich.', 's_ges = i · s, F bleibt gleich.'],
    loesung: (p) => ['a) Teller wechselsinnig schichten. Jeder Teller gibt seinen Weg dazu.', `b) ${eq(`${l('s_ges')} = i · ${l('s')}`)}`, eq(`${l('s_ges')} = ${p.i} · ${fmt(p.s)} mm = ${l(fmt(p.i * p.s) + ' mm')}`), `c) ${eq(`${f('F_ges')} = ${f('F')} = ${f(p.F + ' N')}`)}`, 'Im Diagramm: Die Linien enden auf gleicher Höhe, werden aber immer flacher.'],
    loesungsbild: () => B.tellerReihe(4),
  }),
  task({
    id: 'fe23', karte: 'teller', stufe: 3, familie: 'kette', knobel: true, title: 'Tellerpaket auslegen', src: 'Kreativ · Auslegen',
    gen: () => { const F1 = pick([2, 2.5, 3, 4, 5]), s1 = pick([0.5, 0.6, 0.8, 1]), n = pick([2, 3]), i = pick([4, 5, 6, 8]); return { F1, s1, n, i, F: +(F1 * (n - pick([0.2, 0.4]))).toFixed(1), s: +(s1 * (i - pick([0.25, 0.5]))).toFixed(2) }; },
    draw: () => B.einTeller(),
    text: (p) => `Eine Spannvorrichtung braucht mindestens ${f(`F = ${fmt(p.F)} kN`)} und mindestens ${l(`s = ${fmt(p.s)} mm`)} Weg. Ein Teller darf höchstens ${f(`F_T = ${fmt(p.F1)} kN`)} tragen und federt dabei ${l(`s_T = ${fmt(p.s1)} mm`)}. Rechne ohne Reibung.`,
    asks: (p) => [
      { k: 'a) Teller pro Schicht n (gleichsinnig)', unit: '', v: p.n, d: 0 }, { k: 'b) Schichten i (wechselsinnig)', unit: '', v: p.i, d: 0 },
      { k: 'c) Teller im Ganzen', unit: '', v: p.n * p.i, d: 0 }, { k: 'd) grösste Kraft des Pakets', unit: 'kN', v: p.n * p.F1 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.n - 1, msg: 'Immer aufrunden. Mit einem Teller weniger ist die Kraft zu klein.' },
      { ask: 1, v: p.i - 1, msg: 'Immer aufrunden. Mit einer Schicht weniger ist der Weg zu klein.' },
      { ask: 2, v: p.n + p.i, msg: 'Multiplizieren: In jeder der i Schichten liegen n Teller.' },
      { ask: 3, v: p.n * p.i * p.F1, msg: 'Wechselsinnige Schichten geben nur mehr Weg, nicht mehr Kraft.' },
    ],
    tipps: () => ['Kraft und Weg getrennt behandeln.', 'n = F : F_T, aufrunden. i = s : s_T, aufrunden.', 'N = n · i. Grösste Kraft des Pakets: F_P = n · F_T.'],
    loesung: (p) => [
      `a) ${eq(`n = ${f('F')} : ${f('F_T')}`)}`, eq(`n = ${fmt(p.F)} kN : ${fmt(p.F1)} kN = ${fmt(p.F / p.F1, 2)}`) + ` → aufrunden: n = ${p.n}`,
      `b) ${eq(`i = ${l('s')} : ${l('s_T')}`)}`, eq(`i = ${fmt(p.s)} mm : ${fmt(p.s1)} mm = ${fmt(p.s / p.s1, 2)}`) + ` → aufrunden: i = ${p.i}`,
      `c) ${eq(`N = n · i = ${p.n} · ${p.i} = ${p.n * p.i}`)} Teller`, `d) ${eq(`${f('F_P')} = n · ${f('F_T')} = ${p.n} · ${fmt(p.F1)} kN = ${f(fmt(p.n * p.F1) + ' kN')}`)}, Weg bis ${fmt(p.i * p.s1)} mm.`,
      'Das Paket braucht einen Bolzen oder eine Hülse als Führung.',
    ],
    loesungsbild: (p) => B.auslegung(p.n, p.i),
  }),
  task({
    id: 'fe24', karte: 'einsatz', stufe: 2, familie: 'fehler', title: 'Federn: richtig oder falsch', src: 'Kreativ · Richtig oder falsch',
    gen: () => ({ x: ord(AUSSAGEN.length)[0].slice(0, 3) }),
    text: () => 'Beurteile die Aussagen.',
    asks: (p) => p.x.map((i, n) => RF(`${'abc'[n]}) ${AUSSAGEN[i][0]}`, AUSSAGEN[i][1], AUSSAGEN[i][2])),
    tipps: () => ['Trenne: Kraft, Weg, Federrate und Arbeit.', 'Zeichne im Kopf die Kennlinie: Was ist steiler, was höher?', 'Reihe = gleiche Kraft. Parallel = gleicher Weg.'],
    loesung: (p) => p.x.map((i, n) => `${'abc'[n]}) ${AUSSAGEN[i][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[i][2]}`),
  }),
];

const AUSSAGEN: [string, boolean, string][] = [
  ['Vorspannen macht eine Feder härter.', false, 'Die Federrate bleibt gleich. Nur die Anfangskraft steigt.'],
  ['Federn arbeiten im elastischen Bereich.', true, 'Nur so sind sie nach der Entlastung wieder gleich lang.'],
  ['Federkonstante c und Federrate R sind dasselbe.', true, 'Zwei Namen für F : s, Einheit N/mm.'],
  ['Halbiert man eine Druckfeder, ist jede Hälfte doppelt so hart.', true, 'Die Hälfte der Windungen gibt bei gleicher Kraft nur halb so weit nach.'],
  ['Zwei Federn hintereinander sind härter als eine allein.', false, 'Die Wege addieren sich. Das Paar ist weicher.'],
  ['Eine Gummifeder hat eine lineare Kennlinie.', false, 'Sie ist progressiv: Je weiter man drückt, desto steifer wird sie.'],
  ['Eine Druckfeder soll im Betrieb bis auf Block gehen.', false, 'Auf Block liegen die Windungen auf. Dann federt nichts mehr, und es gibt harte Schläge.'],
  ['Eine Drehstabfeder wird mit zwei entgegengesetzten Momenten belastet.', true, 'Ein Moment an jedem Ende, sonst würde der Stab nur mitdrehen.'],
  ['Gleichsinnig geschichtete Tellerfedern ergeben mehr Weg.', false, 'Gleichsinnig ergibt mehr Kraft. Mehr Weg gibt es wechselsinnig.'],
  ['Eine Feder gibt die gespeicherte Arbeit beim Entlasten wieder ab.', true, 'Ein kleiner Teil wird durch Reibung zu Wärme, bei Gummi und Ringfedern ein grösserer.'],
];

export const AUFGABEN: Task[] = sauber(LISTE);
