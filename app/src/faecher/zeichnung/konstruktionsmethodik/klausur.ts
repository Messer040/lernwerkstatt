// Probeklausur «Konstruktionsmethodik» (30 P). Stoff: TopDesign Kap. 13 (S. 213–230). Ein eigenes Projekt durch alle vier Phasen:
// eine Feststellbremse für einen Werkstattwagen. Eigene Worte und Zahlen. Wertigkeit = Gesamtwert : Idealwert wie Tabelle S. 229.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { feldVon } from './aufgaben';
import * as B from './bilder';

const SRC = 'Probeklausur, Stoff TopDesign Kap. 13';
const ord = (n: number) => [...Array(n)].map(() => mische(6));
const P4 = B.PHASEN;

/** Unterlagen aus dem Projekt: Text, Phase. */
const UNTERLAGE: { t: string; ph: number; g: string }[] = [
  { t: 'Notiz vom Gespräch mit dem Werkstattleiter', ph: 0, g: 'Am Anfang klärt man, was der Kunde will.' },
  { t: 'Liste mit Muss- und Wunschzielen', ph: 0, g: 'Die Ziele ordnet man beim Auswerten vom Pflichtenheft.' },
  { t: 'Kärtchen mit 24 Ideen zum Bremsen', ph: 1, g: 'Ideen sucht man, wenn die Ziele klar sind.' },
  { t: 'Matrix mit Teilfunktionen und Teillösungen', ph: 1, g: 'Das ist der morphologische Kasten. Er gehört zur Lösungssuche.' },
  { t: 'massstäbliche Entwürfe von zwei Varianten', ph: 2, g: 'Aus den Ideen werden massstäbliche Entwürfe.' },
  { t: 'S-Diagramm mit zwei eingetragenen Varianten', ph: 2, g: 'Mit dem S-Diagramm wählt man unter den Entwürfen aus.' },
  { t: 'Detailzeichnung vom Bremshebel mit Toleranzen', ph: 3, g: 'Fertigungszeichnungen macht man nur noch für die gewählte Lösung.' },
  { t: 'Stückliste mit allen Normteilen', ph: 3, g: 'Die Stückliste gehört zu den technischen Unterlagen.' },
];

/** Sätze aus dem Pflichtenheft: muss = Mussziel, pkt = Punkt im Pflichtenheft. */
const ZIEL: { t: string; m: boolean; p: string }[] = [
  { t: 'Die Bremse muss den Wagen mit 300 kg auf 3° Gefälle halten.', m: true, p: 'Funktionen' },
  { t: 'Die Herstellkosten dürfen CHF 18.– nicht übersteigen.', m: true, p: 'Kosten' },
  { t: 'Der Prototyp muss in der Kalenderwoche 14 bereit sein.', m: true, p: 'Termine' },
  { t: 'Die Bremse sollte sich möglichst mit einem Fuss lösen lassen.', m: false, p: 'Funktionen' },
  { t: 'Der Bremsbelag sollte etwa fünf Jahre halten.', m: false, p: 'Qualität' },
  { t: 'Die Teile sollten sich nach Werkstoffen trennen lassen.', m: false, p: 'Umwelt' },
];

/** Protokoll vom Brainstorming: Satz, Regelverstoss?, Grund. */
const PROTOKOLL: [string, boolean, string][] = [
  ['Ein Teilnehmer rechnet bei jeder Idee sofort die Kosten aus.', true, 'Bewertet wird erst später. Sonst stockt die Ideensuche.'],
  ['Der Leiter streicht unrealistische Ideen gleich durch.', true, 'Beim Sammeln gibt es keine Kritik. Auch verrückte Ideen bleiben stehen.'],
  ['Jeder schreibt seine Ideen für sich auf und zeigt sie niemandem.', true, 'Die Ideen müssen für alle sichtbar sein. So entstehen neue Ideen daraus.'],
  ['Alle Ideen stehen gut lesbar an der Wandtafel.', false, 'So ist es richtig: Die Ideen sind für alle sichtbar.'],
  ['Nach etwa 20 Minuten hört die Gruppe auf.', false, 'So ist es richtig: Brainstorming dauert ungefähr 20 Minuten.'],
  ['Eine Teilnehmerin baut auf der Idee vom Nachbarn weiter.', false, 'So ist es richtig: Ideen dürfen weitergeführt werden.'],
];

const FKT = ['Kraft einleiten', 'Kraft übertragen', 'Rad festhalten', 'Bremse lösen'];
const LOES = [['Fusspedal', 'Handhebel', 'Drehknopf'], ['Seilzug', 'Gestänge', 'Öldruck', 'Keil'], ['Gummiklotz', 'Stift im Rad', 'Bremsband'], ['Feder', 'zweites Pedal']];

/** Black-Box: richtige Seiten und die Angabe, die man vertauscht (Index im Output). */
const BOX: { titel: string; ein: string[]; aus: string[]; rand: string[]; sig: string; grund: string[] }[] = [
  { titel: 'Akkuschrauber', ein: ['Strom', 'Tastendruck'], aus: ['Drehmoment', 'Wärme', 'Lärm'], rand: ['Gewicht', 'Staub'], sig: 'Tastendruck', grund: ['Das Drehmoment ist das Ergebnis. Die Maschine gibt es ab.', 'Die Wärme entsteht in der Maschine und geht nach aussen.', 'Der Lärm entsteht in der Maschine und geht nach aussen.'] },
  { titel: 'Werkstattkompressor', ein: ['Strom', 'Luft', 'Startsignal'], aus: ['Druckluft', 'Abwärme', 'Kondensat'], rand: ['Lärmgrenze', 'Raumtemp.'], sig: 'Startsignal', grund: ['Die Druckluft ist das Ergebnis. Die Maschine gibt sie ab.', 'Die Abwärme entsteht beim Verdichten und geht nach aussen.', 'Das Kondensat entsteht beim Abkühlen der Luft und wird abgelassen.'] },
  { titel: 'Bandsäge', ein: ['Strom', 'Stange', 'Längenmass'], aus: ['Abschnitt', 'Späne', 'Lärm'], rand: ['Platz', 'Schutz'], sig: 'Längenmass', grund: ['Der Abschnitt ist das Ergebnis vom Sägen.', 'Die Späne entstehen erst beim Sägen.', 'Der Lärm entsteht erst beim Sägen.'] },
];

const KRIT: [string, number][] = [['sichere Bremswirkung', 5], ['leicht zu bedienen', 3], ['wenig Verschleiss', 4], ['geringes Gewicht', 2]];
const SG = KRIT.reduce((a, [, g]) => a + g, 0);
const FELDTEXT = ['technisch und wirtschaftlich gut', 'technisch gut, wirtschaftlich unbefriedigend', 'technisch unbefriedigend, wirtschaftlich gut', 'technisch und wirtschaftlich unbefriedigend'];
const MASSNAHME = ['weiter ausarbeiten', 'Kosten senken', 'Technik verbessern', 'verwerfen oder neu entwerfen'];
interface Wert { n: number[]; sy: number; gy: number; o: number[][] }
const wert = (p: Wert) => { const sx = KRIT.reduce((a, [, g], i) => a + g * p.n[i], 0); return { sx, x: sx / (5 * SG), y: p.sy / (5 * p.gy) }; };

const DOKU: { t: string; i: number }[] = [
  { t: 'Pflichtenheft der Bremse', i: 2 }, { t: 'Ideenkärtchen zur Bremse', i: 3 }, { t: 'Bewertung der zwei Varianten', i: 4 },
  { t: 'Detailzeichnung vom Bremshebel', i: 5 }, { t: 'Rückblick: Was würden wir anders machen?', i: 6 },
];

export const KLAUSUR: Task[] = [
  task({
    id: 'kmk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: `${SRC} (S. 214–230)`,
    title: 'Klausur 1: Unterlagen den Phasen zuordnen (3 P)',
    gen: () => ({ u: mischen([0, 1, 2, 3]).slice(0, 3).map((ph) => pick(UNTERLAGE.map((_, i) => i).filter((i) => UNTERLAGE[i].ph === ph))) }),
    draw: () => B.phasen({ inhalt: false }),
    text: () => 'Projekt: Ein Werkstattwagen bekommt eine Feststellbremse. Im Projektordner liegen drei Unterlagen. In welcher Phase sind sie entstanden?',
    asks: (p) => p.u.map((x, n) => ({ kind: 'choice' as const, k: `${'abc'[n]}) ${UNTERLAGE[x].t}`, opts: P4, a: UNTERLAGE[x].ph, why: P4.map((_, i) => (i === UNTERLAGE[x].ph ? undefined : UNTERLAGE[x].g)) })),
    tipps: () => ['Zuerst Ziele, dann Ideen, dann Entwürfe, dann Fertigungsunterlagen.', 'Gibt es schon eine gewählte Lösung? Dann ist man ganz am Schluss.', 'Ideen und Entwürfe sind nicht das Gleiche: Entwürfe sind massstäblich.'],
    loesung: (p) => p.u.map((x, n) => `${'abc'[n]}) Phase ${UNTERLAGE[x].ph + 1}, ${P4[UNTERLAGE[x].ph]}. ${UNTERLAGE[x].g}`),
  }),
  task({
    id: 'kmk2', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 216–217)`,
    title: 'Klausur 2: Pflichtenheft auswerten (3 P)',
    gen: () => { const i = mischen([pick([0, 1, 2]), ...mischen([3, 4, 5]).slice(0, 1), pick([0, 1, 2, 3, 4, 5])]); return new Set(i).size === 3 ? { i, o: ord(1) } : { i: mischen([1, 3, 4]), o: ord(1) }; },
    draw: () => B.pflichtenheft(),
    text: (p) => `Aus dem Pflichtenheft der Bremse: ${p.i.map((x, n) => `${'abc'[n]}) ${ZIEL[x].t}`).join(' ')} Sind das Mussziele oder Wunschziele? d) Zu welchem Punkt im Pflichtenheft gehört der Satz a)?`,
    asks: (p) => [
      ...p.i.map((x, n) => ({ kind: 'choice' as const, k: `${'abc'[n]})`, opts: ['Mussziel', 'Wunschziel'], a: ZIEL[x].m ? 0 : 1, why: ZIEL[x].m ? [undefined, 'Hier steht eine feste Grenze: «muss» oder «dürfen nicht». Wird sie verletzt, ist die Lösung unbrauchbar.'] : ['Hier steht «sollte». Die Lösung ist auch ohne brauchbar, nur weniger gut.', undefined] })),
      wahl('d) Punkt für Satz a)', p.o[0], ZIEL[p.i[0]].p, B.PH_PUNKTE.filter((x) => x !== ZIEL[p.i[0]].p && x !== 'Fertigung' && x !== 'Markt').slice(0, 3).map((x): [string, string] => [x, `Der Satz handelt nicht von ${x}. Überlege, welche Grösse darin vorkommt.`])),
    ],
    tipps: () => ['Achte auf die Wörter «muss», «dürfen nicht» und «sollte».', 'Frage dich: Ist die Lösung ohne diesen Punkt noch brauchbar?', 'Franken, Datum, Kräfte oder Lebensdauer zeigen den Punkt im Pflichtenheft.'],
    loesung: (p) => [...p.i.map((x, n) => `${'abc'[n]}) ${ZIEL[x].m ? 'Mussziel: feste Grenze' : 'Wunschziel: «sollte»'}.`), `d) ${ZIEL[p.i[0]].p}.`],
  }),
  task({
    id: 'kmk3', karte: 'klausur', stufe: 3, familie: 'waswaere', src: `${SRC} (S. 218)`,
    title: 'Klausur 3: Verspätung im Zeitplan (3 P)',
    gen: () => { const a = rng(2, 3, 1), b = rng(3, 4, 1), e = rng(5, 6, 1), r = rng(1, 3, 1), c = rng(3, 4, 1); return { a, b, e, r, c, z: r + rng(1, 3, 1) }; },
    draw: (p) => { const s = p.a + p.b; return B.zeitplan([
      { name: 'Planen', soll: [1, p.a] }, { name: 'Konzipieren', soll: [p.a + 1, s] }, { name: 'Entwerfen', soll: [s + 1, s + p.e] },
      { name: 'Kaufteile holen', soll: [s + 1, s + p.e - p.r] }, { name: 'Ausarbeiten', soll: [s + p.e + 1, s + p.e + p.c] }], 20, { titel: 'Bremse: Zeitplan in Arbeitstagen' }); },
    text: (p) => `«Ausarbeiten» beginnt erst, wenn «Entwerfen» und «Kaufteile holen» fertig sind. Geplant: Entwerfen ${p.e} Tage, Kaufteile ${p.e - p.r} Tage, Ende am Tag ${p.a + p.b + p.e + p.c}. Der Lieferant meldet: Die Kaufteile brauchen ${p.z} Tage länger.`,
    asks: (p) => [
      { k: 'a) Reserve bei den Kaufteilen', unit: 'Tage', v: p.r, d: 0, exakt: true },
      { k: 'b) Verspätung vom ganzen Projekt', unit: 'Tage', v: p.z - p.r, d: 0, exakt: true },
      { k: 'c) Neues Ende am Tag', unit: '', v: p.a + p.b + p.e + p.c + p.z - p.r, d: 0, exakt: true },
    ],
    fehler: (p) => [
      { ask: 1, v: p.z, msg: 'Ein Teil der Verspätung verschwindet in der Reserve. Die Kaufteile waren früher fertig als der Entwurf.' },
      { ask: 2, v: p.a + p.b + p.e + p.c + p.z, msg: 'Die Reserve fehlt. Ziehe sie von der Verspätung ab.' },
    ],
    tipps: () => ['Die zwei mittleren Balken laufen gleichzeitig.', 'Reserve: Wie viele Tage ist der kürzere Balken früher fertig?', 'Nur was über die Reserve hinausgeht, verschiebt das Projekt.'],
    loesung: (p) => [
      'Reserve = Entwerfen − Kaufteile', `a) ${p.e} − ${p.e - p.r} = ${p.r} Tage`,
      'Verspätung = Verlängerung − Reserve', `b) ${p.z} − ${p.r} = ${p.z - p.r} Tage`,
      `c) ${p.a + p.b + p.e + p.c} + ${p.z - p.r} = Tag ${p.a + p.b + p.e + p.c + p.z - p.r}. Den Zeitplan passt man bei jedem Meilenstein an.`,
    ],
  }),
  task({
    id: 'kmk4', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 219)`,
    title: 'Klausur 4: Fräsen oder giessen? (3 P)',
    gen: () => { const n = pick([200, 300, 400, 500, 600]), dk = pick([2, 3, 4, 5]), fa = pick([150, 200, 300]), kb = pick([4, 5, 6]); return { n, dk, fa, kb, N: n + pick([-100, 200, 400]), o: ord(1) }; },
    text: (p) => `Der Bremshebel lässt sich auf zwei Arten herstellen. Fräsen: CHF ${p.fa}.– einmalig für die Vorrichtung und CHF ${p.kb + p.dk}.– pro Stück. Giessen: CHF ${p.fa + p.n * p.dk}.– einmalig für das Modell und CHF ${p.kb}.– pro Stück. Geplant sind ${p.N} Stück.`,
    asks: (p) => [
      { k: 'a) Bei dieser Stückzahl kosten beide gleich viel', unit: 'Stk.', v: p.n, d: 0, exakt: true },
      { k: 'b) Gesamtkosten Fräsen für die geplante Stückzahl', unit: 'CHF', v: p.fa + p.N * (p.kb + p.dk), d: 0, exakt: true },
      wahl('c) Entscheid', p.o[0], p.N > p.n ? 'Giessen, weil die Stückzahl über der Grenze liegt' : 'Fräsen, weil die Stückzahl unter der Grenze liegt', [
        [p.N > p.n ? 'Fräsen, weil die Stückzahl über der Grenze liegt' : 'Giessen, weil die Stückzahl unter der Grenze liegt', 'Bei vielen Stücken lohnen sich hohe einmalige Kosten, bei wenigen nicht.'],
        [p.N > p.n ? 'Fräsen, weil die einmaligen Kosten kleiner sind' : 'Giessen, weil die Kosten pro Stück kleiner sind', 'Es zählen einmalige Kosten und Stückkosten zusammen.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: p.N * (p.kb + p.dk), msg: 'Die einmaligen Kosten für die Vorrichtung fehlen.' }],
    tipps: () => ['Wie viel teurer ist das Modell? Wie viel spart man damit pro Stück?', 'Grenzstückzahl: Mehrkosten geteilt durch Ersparnis pro Stück.', 'Gesamtkosten: einmalige Kosten plus Stückzahl mal Stückkosten.'],
    loesung: (p) => [
      'Grenzstückzahl = Mehrkosten : Ersparnis', `a) (${p.fa + p.n * p.dk} − ${p.fa}) : (${p.kb + p.dk} − ${p.kb}) = ${p.n * p.dk} : ${p.dk} = ${p.n} Stück`,
      'Gesamtkosten = Einmalkosten + Stückzahl · Stückkosten', `b) ${p.fa} + ${p.N} · ${p.kb + p.dk} = CHF ${p.fa + p.N * (p.kb + p.dk)}.–`,
      `c) Giessen kostet CHF ${p.fa + p.n * p.dk + p.N * p.kb}.–. Also ist ${p.N > p.n ? 'Giessen' : 'Fräsen'} günstiger.`,
    ],
  }),
  task({
    id: 'kmk5', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} (S. 220)`,
    title: 'Klausur 5: Protokoll vom Brainstorming (3 P)',
    gen: () => ({ f: rng(0, 2, 1), g: mischen([3, 4, 5]).slice(0, 2), r: mische(3), o: ord(1) }),
    draw: () => B.pinnwand('Ideen zum Befestigen'),
    text: () => 'Die Gruppe sammelt Ideen, wie man den Bremsbelag befestigt. a) Welche Notiz im Protokoll verletzt eine Regel? b) Wann beurteilt man die Ideen?',
    asks: (p) => [
      wahl('a) Regelverstoss', p.r, PROTOKOLL[p.f][0], p.g.map((x): [string, string] => [PROTOKOLL[x][0], PROTOKOLL[x][2]])),
      wahl('b) Beurteilung', p.o[0], 'nach der Sitzung, in drei Gruppen', [['während der Sitzung, nach jeder Idee', 'Kritik bremst die Teilnehmer. Es kommen weniger Ideen.'], ['vor der Sitzung, durch den Leiter', 'Vorher gibt es noch keine Ideen zum Beurteilen.']]),
    ],
    tipps: () => ['Beim Sammeln zählt die Menge.', 'Wer Angst vor Kritik hat, sagt nichts mehr.', 'Nachher ordnet man: sofort ausarbeiten, später aufgreifen oder nicht geeignet.'],
    loesung: (p) => [`a) «${PROTOKOLL[p.f][0]}» ${PROTOKOLL[p.f][2]}`, 'b) Nach der Sitzung ordnet man die Ideen: sofort ausarbeiten, später aufgreifen, nicht geeignet.'],
  }),
  task({
    id: 'kmk6', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC} (S. 221)`,
    title: 'Klausur 6: Methode 635 in kleiner Gruppe (2 P)',
    gen: () => ({ n: pick([4, 5]), m: pick([4, 5]) }),
    draw: (p) => B.blatt635(p.n, 3, 1),
    text: (p) => `Nur ${p.n} Personen sind da. Sie arbeiten sonst genau wie bei der Methode 635: 3 Ideen pro Runde, jedes Blatt geht einmal durch alle Hände. Eine Runde dauert ${p.m} Minuten.`,
    asks: (p) => [{ k: 'a) Anzahl Ideen am Schluss', unit: '', v: p.n * 3 * p.n, d: 0, exakt: true }, { k: 'b) Dauer', unit: 'min', v: p.n * p.m, d: 0, exakt: true }],
    fehler: (p) => [
      { ask: 0, v: p.n * 3 * 6, msg: 'Sechs Runden gibt es nur bei sechs Personen. Hier gibt es so viele Runden wie Personen.' },
      { ask: 0, v: p.n * 3, msg: 'Das ist erst die erste Runde.' },
      { ask: 1, v: (p.n - 1) * p.m, msg: 'Die erste Runde fehlt. Sie braucht auch Zeit, obwohl noch nichts weitergegeben wurde.' },
    ],
    tipps: () => ['Wie viele Blätter sind unterwegs? Wie viele Runden gibt es?', 'Jedes Blatt kommt einmal zu jeder Person.', 'Die Runden laufen für alle gleichzeitig.'],
    loesung: (p) => ['Ideen = Personen · Ideen pro Runde · Runden', `a) ${p.n} · 3 · ${p.n} = ${p.n * 3 * p.n}`, 'Dauer = Runden · Zeit pro Runde', `b) ${p.n} · ${p.m} min = ${p.n * p.m} min`],
  }),
  task({
    id: 'kmk7', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 222, 226)`,
    title: 'Klausur 7: Kasten mit unverträglichen Teilen (3 P)',
    gen: () => ({ a: rng(0, 2, 1), b: rng(0, 3, 1), o: ord(1) }),
    draw: () => B.morphKasten(FKT, LOES),
    text: (p) => `Das ist der morphologische Kasten für die Bremse. «${LOES[0][p.a]}» und «${LOES[1][p.b]}» lassen sich nicht zusammen einbauen.`,
    asks: (p) => [
      { k: 'a) Mögliche Kombinationen ohne diese Einschränkung', unit: '', v: 72, d: 0, exakt: true },
      { k: 'b) Davon fallen weg', unit: '', v: 6, d: 0, exakt: true },
      wahl('c) Was steht in der linken Spalte?', p.o[0], 'die Teilfunktionen', [['die Teillösungen', 'Die Teillösungen stehen rechts in den Zeilen.'], ['die Bewertungskriterien', 'Bewertet wird erst später, zum Beispiel mit dem S-Diagramm.']]),
    ],
    fehler: () => [
      { ask: 0, v: 12, msg: 'Das ist die Summe. Jede Teillösung lässt sich mit jeder anderen verbinden: malnehmen.' },
      { ask: 1, v: 1, msg: 'Das Paar kommt mehrmals vor, mit jeder Wahl aus den zwei unteren Zeilen.' },
    ],
    tipps: () => ['Aus jeder Zeile wählt man genau eine Teillösung.', 'Zähle die Teillösungen pro Zeile und nimm sie mal.', 'Halte die zwei unverträglichen Teile fest. Wie viele Möglichkeiten bleiben in den anderen Zeilen?'],
    loesung: () => ['N = m_1 · m_2 · m_3 · m_4', 'a) 3 · 4 · 3 · 2 = 72', 'b) Das Paar ist fest. Übrig bleiben die unteren zwei Zeilen: 3 · 2 = 6. Es bleiben 66 Kombinationen.', 'c) Links stehen die Teilfunktionen, rechts die Teillösungen.'],
  }),
  task({
    id: 'kmk8', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} (S. 224)`,
    title: 'Klausur 8: Fehler in der Black-Box (3 P)',
    gen: () => ({ k: rng(0, 2, 1), f: rng(0, 2, 1), o: ord(3) }),
    draw: (p) => { const b = BOX[p.k]; return B.blackBox({ titel: b.titel, ein: [...b.ein, b.aus[p.f]], aus: b.aus.filter((_, i) => i !== p.f), rand: b.rand }); },
    loesungsbild: (p) => B.blackBox(BOX[p.k]),
    text: () => 'Eine Angabe steht auf der falschen Seite. a) Welche? b) Welche Angabe ist ein Signal und kein Stoff und keine Energie? c) Was lässt man bei der Black-Box zuerst weg?',
    asks: (p) => { const b = BOX[p.k], x = b.aus[p.f]; return [
      wahl('a) Falsche Seite', p.o[0], x, [[b.ein[0], 'Das braucht die Maschine zum Arbeiten. Es geht hinein.'], [b.aus[(p.f + 1) % 3], 'Das kommt heraus. Es steht schon richtig beim Output.']]),
      wahl('b) Signal', p.o[1], b.sig, [[b.ein[0], 'Strom ist Energie.'], [b.aus.filter((_, i) => i !== p.f)[0], 'Das ist ein Ergebnis der Maschine. Ein Signal sagt der Maschine, was sie tun soll.']]),
      wahl('c) Vorerst weglassen', p.o[2], 'den inneren Aufbau', [['die Ein- und Ausgänge', 'Genau diese interessieren zuerst.'], ['den Einfluss der Umwelt', 'Die Umwelt gehört dazu: Sie gibt die Randbedingungen.']]),
    ]; },
    tipps: () => ['Was muss da sein, bevor die Maschine läuft?', 'Was entsteht erst durch die Maschine?', 'Ein Signal ist eine Information, zum Beispiel ein Befehl oder ein Mass.'],
    loesung: (p) => { const b = BOX[p.k]; return [`a) ${b.aus[p.f]} gehört zum Output. ${b.grund[p.f]}`, `b) ${b.sig} ist eine Information für die Maschine.`, 'c) Der innere Aufbau bleibt zuerst unbekannt. Es zählen Input, Output und Umwelt.']; },
  }),
  task<Wert>({
    id: 'kmk9', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 227–229)`,
    title: 'Klausur 9: Variante bewerten und entscheiden (5 P)',
    gen: () => {
      for (;;) {
        const gy = pick([8, 9, 10, 12]), p: Wert = { n: KRIT.map(() => rng(2, 5, 1)), gy, sy: rng(2 * gy, 5 * gy - 2, 1), o: ord(2) }, w = wert(p);
        if (Math.abs(w.x - 0.7) > 0.04 && Math.abs(w.y - 0.7) > 0.04 && w.y > 0.45 && w.y < 0.8 && Math.abs(w.x - w.y) > 0.04) return p;
      }
    },
    draw: (p) => B.bewertung('Variante A, Fusspedal mit Seilzug: technisch', KRIT.map(([krit, g], i) => ({ krit, g, n: p.n[i] }))),
    loesungsbild: (p) => { const w = wert(p); return B.sDiagramm([{ x: w.x, y: w.y, name: 'A' }]); },
    text: (p) => `Die Tabelle zeigt die technische Bewertung (g Gewichtung, n Punkte von 1 bis 5). Die wirtschaftliche Bewertung ergab den Gesamtwert ${p.sy} bei einer Summe der Gewichtungen von ${p.gy}. Die Grenze im S-Diagramm ist 0,7.`,
    asks: (p) => { const w = wert(p), f = feldVon(w.x, w.y); return [
      { k: 'a) Technischer Gesamtwert', unit: 'Punkte', v: w.sx, d: 0, exakt: true },
      { k: 'b) Technische Wertigkeit x', unit: '', v: w.x, d: 2, tol: 0.012 },
      { k: 'c) Wirtschaftliche Wertigkeit y', unit: '', v: w.y, d: 2, tol: 0.012 },
      wahl('d) Feld im S-Diagramm', p.o[0], FELDTEXT[f], FELDTEXT.filter((_, i) => i !== f).map((t): [string, string] => [t, 'Vergleiche x und y einzeln mit 0,7. x steht für die Technik, y für die Wirtschaft.'])),
      wahl('e) Nächster Schritt', p.o[1], MASSNAHME[f], MASSNAHME.filter((_, i) => i !== f).map((t): [string, string] => [t, 'Das passt zu einem anderen Feld. Überlege, welcher Wert unter der Grenze liegt.'])),
    ]; },
    fehler: (p) => { const w = wert(p); return [
      { ask: 0, v: p.n.reduce((a, b) => a + b, 0), msg: 'Die Gewichtung fehlt. Rechne in jeder Zeile g · n.' },
      { ask: 1, v: w.sx / SG, msg: 'Teile durch den Idealwert. Er ist fünfmal so gross wie die Summe der Gewichtungen.' },
      { ask: 2, v: p.sy / p.gy, msg: 'Teile durch den Idealwert. Er ist fünfmal so gross wie die Summe der Gewichtungen.' },
    ]; },
    tipps: () => ['Zuerst in jeder Zeile g · n, dann zusammenzählen.', 'Ideal heisst: überall 5 Punkte.', 'Wertigkeit: Gesamtwert geteilt durch Idealwert. Sie ist nie grösser als 1.'],
    loesung: (p) => { const w = wert(p), f = feldVon(w.x, w.y); return [
      `a) ${KRIT.map(([, g], i) => `${g} · ${p.n[i]}`).join(' + ')} = ${w.sx}`,
      'x = Gesamtwert : Idealwert', `b) x = ${w.sx} : (5 · ${SG}) = ${w.sx} : ${5 * SG} = ${fmt(w.x, 2)}`,
      `c) y = ${p.sy} : (5 · ${p.gy}) = ${p.sy} : ${5 * p.gy} = ${fmt(w.y, 2)}`,
      `d) Feld ${f + 1}: ${FELDTEXT[f]}. e) ${MASSNAHME[f]}.`,
    ]; },
  }),
  task({
    id: 'kmk10', karte: 'klausur', stufe: 1, familie: 'begruenden', src: `${SRC} (S. 230)`,
    title: 'Klausur 10: Dokumentation ordnen (2 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3, 4]).slice(0, 2), o: ord(2) }),
    draw: () => B.doku(),
    text: () => 'Das Projekt ist fertig. In welchen Teil der Dokumentation gehören diese Unterlagen?',
    asks: (p) => p.i.map((x, n) => { const r = DOKU[x].i; return wahl(`${'ab'[n]}) ${DOKU[x].t}`, p.o[n], B.DOKU[r], [2, 3, 4, 5, 6].filter((i) => i !== r).slice(0, 3).map((i): [string, string] => [B.DOKU[i], `Überlege, in welcher Phase diese Unterlage entstanden ist. Sie gehört nicht zu «${B.DOKU[i]}».`])); }),
    tipps: () => ['Die Teile der Dokumentation folgen den vier Phasen.', 'Ideen gehören zum Konzipieren, Bewertungen zum Entwerfen.', 'Ganz am Schluss schaut man auf die Arbeit zurück.'],
    loesung: (p) => p.i.map((x, n) => `${'ab'[n]}) ${DOKU[x].t}: ${B.DOKU[DOKU[x].i]}.`),
  }),
];
