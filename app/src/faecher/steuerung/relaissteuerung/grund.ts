// Karten «UND, ODER, NICHT mit Relais» (rs1–rs5) und «Tippen, Dauerkontakt, Selbsthaltung» (rs6–rs9).
// Referenz: Automatiker-Lehrgang s084-1 bis s086-2, s088-1. Gleiches Werkzeug mit Zylindern: Elektropneumatik (ep1–ep45).
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { planBild, schaltplan, zustandsbild } from '../schaltung/plan';
import { belegungen, schreibe, wert, type Ausdruck } from '../logik/logik';
import { bedienstellen, funktionsdiagramm, type Dia } from './bilder';
import * as PL from './plaene';

export const AL = (s: string) => `nach Automatiker-Lehrgang S. ${s}`;
export const anzahl = (k: string, v: number, unit = ''): NumAsk => ({ k, unit, v, exakt: true, d: 0 });
const wahlHtml = (k: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk => ({ ...wahl(k, o, richtig, falsch), html: true });
export const gl = (x: Ausdruck) => `<span style="line-height:1.9">P1 = ${schreibe(x, 'rb')}</span>`;

const G: Record<PL.Grund, { auftrag: string; fkt: string; tipp: string; regel: string }> = {
  und: { auftrag: 'Eine Stanze zeigt mit –PF1 «bereit», wenn die Schutztür zu ist (–SF1 gedrückt) <b>und</b> ein Blech anliegt (–SF2 gedrückt).', fkt: '–PF1 = –SF1 und –SF2', tipp: 'Muss der Strom durch beide Taster hindurch oder genügt ein Weg?', regel: 'UND = Reihenschaltung (auch Serieschaltung): Der Strom muss durch beide Kontakte.' },
  oder: { auftrag: 'Eine Werkstatt hat zwei Türen. An jeder Tür sitzt ein Klingeltaster. Im Büro leuchtet –PF1, wenn jemand –SF1 <b>oder</b> –SF2 drückt.', fkt: '–PF1 = –SF1 oder –SF2', tipp: 'Muss der Strom durch beide Taster hindurch oder genügt ein Weg?', regel: 'ODER = Parallelschaltung: Jeder Taster gibt dem Strom einen eigenen Weg.' },
  nicht: { auftrag: 'Ein Regal hat vorne einen Kontakt –SF1. Eine Kiste drückt ihn. –PF1 leuchtet, wenn <b>keine</b> Kiste da ist.', fkt: '–PF1 = nicht –SF1', tipp: 'Was muss der Taster in Ruhe machen: Strom durchlassen oder sperren?', regel: 'NICHT = Öffner: In Ruhe geschlossen, gedrückt offen.' },
};
export const GRUND = G;

// ---------- rs6: Betätigungsart ----------
export type Art = 'tast' | 'rast' | 'halt';
export const PULSE: [number, number][] = [[1, 2], [4, 5], [7, 8]];
export const betaetigung = (a: Art, zeige = true): Dia => ({
  titel: 'Funktionsdiagramm: Hand am Taster und Leuchte', max: 10,
  baender: [
    { n: 'Hand', an: a === 'halt' ? PULSE.slice(0, 2) : PULSE }, ...(a === 'halt' ? [{ n: 'AUS', an: [PULSE[2]] }] : []),
    { n: '–PF1', an: !zeige ? [] : a === 'tast' ? PULSE : a === 'rast' ? [[1, 4], [7, 10]] : [[1, 7]], frage: !zeige },
  ],
});
export const ARTEN: Record<Art, { name: string; grund: string; netz: string; netzwarum: string }> = {
  tast: { name: 'Tippbetrieb mit Taster', grund: 'Die Leuchte brennt genau so lange, wie die Hand drückt.', netz: 'Sie bleibt dunkel, bis wieder jemand drückt.', netzwarum: 'Niemand drückt, also ist der Taster offen.' },
  rast: { name: 'Dauerkontakt mit rastendem Schalter', grund: 'Jeder Druck wechselt den Zustand: ein, aus, ein. Der Schalter merkt sich die Stellung mechanisch.', netz: 'Sie leuchtet sofort wieder, ohne dass jemand drückt.', netzwarum: 'Der Schalter ist noch eingerastet und geschlossen.' },
  halt: { name: 'Impulskontakt mit Selbsthaltung', grund: 'Ein Druck schaltet ein, ein zweiter ändert nichts. Erst AUS löscht.', netz: 'Sie bleibt dunkel, bis wieder jemand EIN drückt.', netzwarum: 'Ohne Strom fällt das Relais ab, die Selbsthaltung ist gelöscht.' },
};
export const RS2 = {
  linksAn: 'Nur –KF1. Seine Spule bekommt über den Öffner Strom.', linksBruch: 'Links wird es dunkel, rechts leuchtet es dauernd.',
};
export const nEin = (w: Ausdruck) => belegungen(['S1', 'S2', 'S3']).filter((b) => wert(w, b)).length;

export const AUFGABEN: Task[] = [
  task<{ g: PL.Grund }>({
    id: 'rs1', karte: 'grund', stufe: 1, familie: 'bild', src: AL('84'),
    title: 'Grundschaltungen mit Relais und Leuchte',
    gen: erst({ g: 'und' as PL.Grund }, () => ({ g: pick<PL.Grund>(['und', 'oder', 'nicht']) })),
    text: (p) => `${G[p.g].auftrag} Der Taster schaltet die Leuchte nicht direkt, sondern über das Relais –KF1. Verlangt ist: <b>${G[p.g].fkt}</b>. Verdrahte den Stromlaufplan.`,
    asks: (p) => [schaltplan(PL.grundschaltung(p.g))],
    tipps: (p) => [G[p.g].tipp, 'Strompfad links: +24 V → Taster → Spule –KF1 → 0 V.', 'Strompfad rechts: +24 V → Schliesser 13–14 → Leuchte → 0 V.'],
    loesung: (p) => [G[p.g].regel, 'Die Taster schalten nur die Spule –KF1 (Steuern).', 'Der Schliesser 13–14 schaltet die Leuchte. Er gehört zum gleichen Relais, darum der gleiche Name.', 'Im Lehrgang heissen die Teile –S1, –K1 und –P1. Das Tabellenbuch schreibt –SF1, –KF1 und –PF1.'],
    loesungsbild: (p) => zustandsbild(PL.grundschaltung(p.g), p.g === 'nicht' ? [] : [{ druecke: p.g === 'und' ? ['–SF1', '–SF2'] : ['–SF2'] }], { titel: 'Fertiger Plan, die Leuchte brennt' }),
  }),
  task<{ o: number[]; o2: number[]; o3: number[] }>({
    id: 'rs2', karte: 'grund', stufe: 2, familie: 'waswaere', src: `${AL('84')} (erweitert)`,
    title: 'NICHT auf zwei Arten',
    gen: () => ({ o: mische(4), o2: mische(4), o3: mische(3) }),
    draw: () => planBild(PL.zweiNicht, 'Zwei Schaltungen für NICHT'),
    text: () => 'Links und rechts steht je eine NICHT-Schaltung. Links kehrt der Taster das Signal um, rechts der Relaiskontakt. Der Plan ist in Ruhe gezeichnet, aber jetzt liegen 24 V an.<br>a) Welche Leuchte brennt, wenn niemand drückt?<br>b) Welches Relais zieht in Ruhe dauernd Strom?<br>c) Die Drähte zu <b>beiden</b> Spulen brechen. Was siehst du?',
    asks: (p) => [
      wahl('a) In Ruhe leuchtet', p.o, '–PF1 und –PF2', [['nur –PF1', 'Rechts ist der Öffner 21–22 in Ruhe geschlossen. Auch –PF2 brennt.'], ['nur –PF2', 'Links ist –KF1 über den Öffner –SF1 angezogen. Darum ist 13–14 zu.'], ['keine Leuchte', 'NICHT heisst: Ohne Signal am Eingang ist der Ausgang ein.']]),
      wahl('b) Dauernd Strom zieht', p.o2, '–KF1', [['–KF2', '–SF2 ist ein Schliesser. Ohne Drücken ist seine Spule stromlos.'], ['beide', 'Rechts ist der Taster in Ruhe offen.'], ['keines', 'Links ist der Öffner –SF1 in Ruhe geschlossen, die Spule hat Strom.']]),
      wahl('c) Nach dem Drahtbruch', p.o3, RS2.linksBruch, [['Links leuchtet es dauernd, rechts wird es dunkel.', 'Umgekehrt: –KF1 fällt ab und öffnet. –KF2 kann nicht mehr anziehen, sein Öffner bleibt zu.'], ['Links und rechts wird es dunkel.', 'Der Öffner 21–22 rechts braucht kein angezogenes Relais. Er bleibt geschlossen.']]),
    ],
    tipps: () => ['Suche zuerst die Kontakte, die in Ruhe geschlossen sind.', 'Links: Öffner –SF1 zu → Spule hat Strom → 13–14 zu.', 'Drahtbruch heisst: Die Spule bekommt nie mehr Strom, das Relais bleibt abgefallen.'],
    loesung: () => ['a) Beide Schaltungen erfüllen NICHT. In Ruhe brennen –PF1 und –PF2.', `b) ${RS2.linksAn} Das braucht dauernd etwas Leistung.`, 'c) Beide Relais sind abgefallen. Links ist 13–14 offen: dunkel. Rechts ist 21–22 geschlossen: Die Leuchte brennt immer und lässt sich nicht mehr ausschalten.', 'Merke: Beide Schaltungen haben die gleiche Funktion, aber im Fehlerfall verhalten sie sich verschieden.'],
    loesungsbild: () => zustandsbild(PL.zweiNicht, [], { titel: 'In Ruhe: –KF1 ist angezogen, –KF2 nicht' }),
  }),
  task<{ k: 'a' | 'b' }>({
    id: 'rs3', karte: 'grund', stufe: 2, familie: 'umgekehrt', src: AL('85'),
    title: 'Von der Gleichung zum Stromlaufplan',
    gen: erst({ k: 'a' as 'a' | 'b' }, () => ({ k: pick(['a', 'b'] as const) })),
    text: (p) => `${p.k === 'a' ? 'Eine Hebebühne meldet «Absenken erlaubt», wenn beide Bediener drücken. Der Chef kann mit –SF3 auch allein freigeben.' : 'An einem Prüfstand gibt es zwei Alarmtaster –SF1 und –SF2. Solange der Meister –SF3 drückt, bleibt die Leuchte aus.'}<br><b>–PF1 = ${PL.WORTE[p.k]}</b><br>Verdrahte den linken Teil. Der Leuchtenpfad ist schon fertig.`,
    asks: (p) => [schaltplan(PL.kombi(p.k))],
    tipps: () => ['Beginne mit der Klammer. Sie ist eine eigene kleine Schaltung.', '«und» = in Reihe, «oder» = parallel, «nicht» = Öffner.', 'Baue die Klammer fertig und hänge dann den dritten Taster an.'],
    loesung: (p) => (p.k === 'a' ? ['Klammer: –SF1 und –SF2 in Reihe.', '«oder –SF3»: –SF3 liegt parallel zur ganzen Reihe.', 'Beide Wege treffen sich vor der Spule –KF1.'] : ['Klammer: –SF1 und –SF2 parallel.', '«und nicht –SF3»: Öffner –SF3 in Reihe hinter der Gruppe.', '–SF3 unterbricht beide Wege.']),
    loesungsbild: (p) => zustandsbild(PL.kombi(p.k), [{ druecke: p.k === 'a' ? ['–SF1', '–SF2'] : ['–SF2'] }], { titel: 'Fertiger Plan, die Leuchte brennt' }),
  }),
  task<{ k: PL.Kombi; o: number[] }>({
    id: 'rs4', karte: 'grund', stufe: 2, familie: 'bild', src: AL('85'),
    title: 'Vom Stromlaufplan zur Gleichung',
    gen: erst({ k: 'b' as PL.Kombi, o: [1, 0, 3, 2] }, () => ({ k: pick<PL.Kombi>(['a', 'b', 'c', 'd']), o: mische(4) })),
    draw: (p) => planBild(PL.kombi(p.k)),
    text: () => 'Ein Kollege gibt dir diesen Plan ohne Beschreibung. In der Gleichung steht S1 für «–SF1 ist gedrückt», ein Überstrich heisst «nicht». Zeichen: ∧ = und, ∨ = oder.<br>a) Welche Gleichung gehört zum Plan?<br>b) Drei Taster lassen sich auf 8 Arten drücken (auch «keiner»). Bei wie vielen davon leuchtet –PF1?',
    asks: (p) => [
      wahlHtml('a) Gleichung', p.o, gl(PL.FORMEL[p.k]), (['a', 'b', 'c', 'd'] as const).filter((x) => x !== p.k).map((x) => [gl(PL.FORMEL[x]), `Das wäre: ${PL.WORTE[x]}. Folge dem Strom von +24 V zur Spule.`])),
      anzahl('b) Anzahl', nEin(PL.FORMEL[p.k])),
    ],
    fehler: (p) => [{ ask: 1, v: 8 - nEin(PL.FORMEL[p.k]), msg: 'So oft bleibt sie dunkel. Gefragt ist, wie oft sie leuchtet.' }].filter((f) => f.v !== nEin(PL.FORMEL[p.k])),
    tipps: () => ['Öffner oder Schliesser? Ein Öffner gibt den Überstrich.', 'Kontakte nebeneinander = ∨, untereinander = ∧.', 'Für b) schreibe alle 8 Fälle auf: 000, 001, 010, 011, 100, 101, 110, 111.'],
    loesung: (p) => {
      const f = PL.FORMEL[p.k], ein = belegungen(['S1', 'S2', 'S3']).filter((b) => wert(f, b)).map((b) => `${b.S1}${b.S2}${b.S3}`);
      return [`a) Der Strom fliesst zur Spule bei: ${PL.WORTE[p.k]}.`, `Als Gleichung: ${gl(f)}`, `b) Fälle S1 S2 S3 mit Licht: ${ein.join(', ')}.`, `Das sind ${ein.length} von 8 Fällen.`];
    },
    loesungsbild: (p) => zustandsbild(PL.kombi(p.k), [{ druecke: p.k === 'a' ? ['–SF3'] : p.k === 'c' ? ['–SF1', '–SF3'] : ['–SF1'] }], { titel: 'Ein Fall, in dem die Leuchte brennt' }),
  }),
  task({
    id: 'rs5', karte: 'grund', stufe: 3, familie: 'bild', knobel: true, src: `${AL('84–85')} (eigene Idee)`,
    title: 'Licht von zwei Enden schalten',
    gen: () => ({}),
    text: () => 'Ein langer Lagergang hat an jedem Ende einen <b>rastenden</b> Schalter. Von beiden Enden soll man das Licht –PF1 ein- und ausschalten können. Das Licht brennt, wenn <b>genau einer</b> der beiden Schalter ein ist. Jeder Schalter hat ein eigenes Relais (schon verbunden). Verdrahte den Leuchtenteil.',
    asks: () => [schaltplan(PL.zweiEnden)],
    tipps: () => ['«Genau einer» heisst: 1 ein und 2 aus, oder 1 aus und 2 ein.', 'Jeder dieser zwei Fälle ist ein eigener Weg mit zwei Kontakten in Reihe.', 'Weg 1: Schliesser –KF1, Öffner –KF2. Weg 2: Öffner –KF1, Schliesser –KF2. Beide Wege parallel zur Leuchte.'],
    loesung: () => ['Weg 1: 13–14 von –KF1 und 21–22 von –KF2 in Reihe. Er leitet, wenn nur –SF1 ein ist.', 'Weg 2: 21–22 von –KF1 und 13–14 von –KF2 in Reihe. Er leitet, wenn nur –SF2 ein ist.', 'Beide Wege liegen parallel (ODER). Sind beide Schalter ein oder beide aus, ist kein Weg geschlossen.', 'Im Haus heisst diese Funktion Wechselschaltung. In der Logik heisst sie Exklusiv-ODER (XOR).'],
    loesungsbild: () => zustandsbild(PL.zweiEnden, [{ druecke: ['–SF1'] }], { titel: 'Nur –SF1 ist ein: Weg 1 leitet' }),
  }),

  // ---------- Karte Selbsthaltung ----------
  task<{ a: Art; o: number[]; o2: number[] }>({
    id: 'rs6', karte: 'haltung', stufe: 1, familie: 'bild', src: AL('85'),
    title: 'Tippen, rasten oder halten?',
    gen: erst({ a: 'rast' as Art, o: [1, 0, 2], o2: [0, 1, 2] }, () => ({ a: pick<Art>(['tast', 'rast', 'halt']), o: mische(3), o2: mische(3) })),
    draw: (p) => funktionsdiagramm(betaetigung(p.a)),
    text: (p) => `Das Diagramm zeigt, wann eine Hand auf den EIN-Knopf drückt${p.a === 'halt' ? ', wann jemand AUS drückt' : ''} und wann die Leuchte –PF1 brennt. Ein gefülltes Band heisst «gedrückt» oder «leuchtet».<br>a) Welche Betätigungsart ist das?<br>b) Die Leuchte brennt gerade. Der Strom fällt aus${p.a === 'tast' ? ' und die Hand lässt los. Danach kommt der Strom wieder.' : ' und kommt wieder. Niemand berührt etwas.'} Was macht –PF1?`,
    asks: (p) => {
      const andere = (Object.keys(ARTEN) as Art[]).filter((x) => x !== p.a);
      const netz: [string, string][] = p.a === 'rast'
        ? [[ARTEN.tast.netz, ARTEN.rast.netzwarum], ['Sie leuchtet erst nach einer kurzen Wartezeit.', 'Hier gibt es kein Zeitrelais.']]
        : [[ARTEN.rast.netz, ARTEN[p.a].netzwarum], ['Sie leuchtet erst nach einer kurzen Wartezeit.', 'Hier gibt es kein Zeitrelais.']];
      return [wahl('a) Betätigungsart', p.o, ARTEN[p.a].name, andere.map((x) => [ARTEN[x].name, `Nein. So wäre es: ${ARTEN[x].grund}`])), wahl('b) Nach dem Stromausfall', p.o2, ARTEN[p.a].netz, netz)];
    },
    tipps: () => ['Vergleiche die Länge der Bänder: Ist das Licht gleich lang wie der Druck?', 'Schau den zweiten Druck an: Ändert er etwas?', 'Zu b): Wer merkt sich «ein»? Ein eingerasteter Schalter braucht dafür keinen Strom, ein Relais schon.'],
    loesung: (p) => [`a) ${ARTEN[p.a].name}. ${ARTEN[p.a].grund}`, `b) ${ARTEN[p.a].netz} ${ARTEN[p.a].netzwarum}`, 'Warnung: Eine Maschine mit rastendem Schalter läuft nach einem Stromausfall von selbst wieder an. Das kann Personen verletzen. Darum braucht sie eine Selbsthaltung.'],
  }),
  task({
    id: 'rs7', karte: 'haltung', stufe: 2, familie: 'bild', src: AL('86'),
    title: 'Absaugung von zwei Bedienstellen',
    gen: () => ({}),
    draw: () => bedienstellen(),
    text: () => 'Eine Absaugung lässt sich von der Halle und vom Büro aus bedienen. Jede Stelle hat AUS und EIN. Ein kurzer Druck genügt. <b>Jeder AUS-Taster hat Vorrang.</b> –PF1 zeigt «Absaugung läuft». Verdrahte die Selbsthaltung.',
    asks: () => [schaltplan(PL.zweiStellen)],
    tipps: () => ['Jeder EIN-Taster allein soll genügen: UND oder ODER?', 'Jeder AUS-Taster allein muss unterbrechen. Darum liegen die Öffner in Reihe.', 'Der Haltekontakt 13–14 liegt parallel zu den EIN-Tastern, hinter den AUS-Tastern.'],
    loesung: () => ['AUS: –SF1 und –SF3 sind Öffner in Reihe. Jeder allein unterbricht.', 'EIN: –SF2 und –SF4 sind Schliesser, parallel. Jeder allein schaltet ein.', 'Der Schliesser 13–14 liegt parallel zu beiden EIN-Tastern und hält das Relais.', 'So lassen sich beliebig viele Stellen ergänzen: AUS immer in Reihe, EIN immer parallel.'],
    loesungsbild: () => zustandsbild(PL.zweiStellen, [{ tippe: ['–SF4'] }], { titel: 'Im Büro kurz EIN gedrückt: Das Relais hält sich' }),
  }),
  task<{ n: number; o: number[]; o2: number[] }>({
    id: 'rs8', karte: 'haltung', stufe: 3, familie: 'fehler', src: `${AL('86')} (Fehler eingebaut)`,
    title: 'Die Absaugung lässt sich nicht stoppen',
    gen: () => ({ n: pick([3, 4, 5]), o: mische(4), o2: mische(3) }),
    draw: () => planBild(PL.ausParallel, 'So wurde die zweite Bedienstelle angeschlossen'),
    text: (p) => `Ein Lernender hat die zweite Bedienstelle selbst ergänzt. –SF1 und –SF3 sind AUS, –SF2 und –SF4 sind EIN. Einschalten geht von beiden Stellen. Die Absaugung läuft.<br>a) Was passiert, wenn du nur –SF1 drückst?<br>b) Wie muss man die AUS-Taster anschliessen?<br>c) Später gibt es ${p.n} Bedienstellen. Wie viele Schliesser liegen dann insgesamt parallel (EIN-Taster <b>und</b> Haltekontakt)?`,
    asks: (p) => [
      wahl('a) Nur –SF1 gedrückt', p.o, 'Sie läuft weiter.', [['Sie stoppt sofort.', 'Der Strom findet einen zweiten Weg durch –SF3.'], ['Sie stoppt, läuft aber beim Loslassen wieder an.', 'Das Relais fällt gar nie ab, weil –SF3 noch leitet.'], ['Die Sicherung löst aus.', 'Es gibt keine direkte Verbindung von +24 V zu 0 V.']]),
      wahl('b) Richtig ist', p.o2, 'Beide Öffner in Reihe', [['Beide Schliesser in Reihe', 'Schliesser sind in Ruhe offen. Das Relais könnte nie anziehen.'], ['Beide Schliesser parallel', 'So müsste man AUS halten, damit etwas läuft.']]),
      anzahl('c) Anzahl Schliesser', p.n + 1),
    ],
    fehler: (p) => [{ ask: 2, v: p.n, msg: 'Der Haltekontakt des Relais fehlt noch.' }, { ask: 2, v: 2 * p.n, msg: 'Die AUS-Taster sind Öffner und liegen in Reihe. Sie zählen hier nicht.' }],
    tipps: () => ['Fahre mit dem Finger von +24 V nach unten. Welche Wege gibt es?', 'Bei zwei Öffnern nebeneinander muss man beide gleichzeitig drücken.', 'Zu c): pro Stelle ein EIN-Taster, dazu einmal der Haltekontakt.'],
    loesung: (p) => ['a) Sie läuft weiter. Der Strom fliesst durch –SF3 zur Selbsthaltung. Erst beide AUS zugleich stoppen.', 'b) Beide Öffner in Reihe. Dann unterbricht jeder allein.', `c) ${p.n} EIN-Taster und 1 Haltekontakt: ${p.n} + 1 = ${p.n + 1} Schliesser.`, 'Warnung: Ein AUS, das nicht wirkt, ist gefährlich. Prüfe nach jedem Umbau jeden AUS-Taster einzeln.'],
    loesungsbild: () => zustandsbild(PL.ausParallel, [{ tippe: ['–SF2'] }, { druecke: ['–SF1'] }], { titel: '–SF1 ist gedrückt, der Strom geht durch –SF3' }),
  }),
  task({
    id: 'rs9', karte: 'haltung', stufe: 3, familie: 'bild', src: AL('88'),
    title: 'Leuchte «Messraum frei»',
    gen: () => ({}),
    text: () => 'Im Messraum gibt es zwei Plätze. Wer kommt, tippt am Platz 1 auf –SF1 oder am Platz 2 auf –SF2. Das Relais –KF1 bzw. –KF2 merkt sich «besetzt». Am Abend löscht –SF3 <b>beide</b> Relais. Vor der Tür leuchtet –PF1, <b>wenn keiner der beiden Plätze besetzt ist</b>. Platz 1 ist fertig verdrahtet. Ergänze Platz 2 und die Leuchte.',
    asks: () => [schaltplan(PL.frei)],
    tipps: () => ['Schau, wie Platz 1 gebaut ist. Platz 2 geht gleich.', '–SF3 muss beide Zweige unterbrechen. Wo beginnt also Platz 2?', '«Keines der beiden Relais» = nicht –KF1 und nicht –KF2 = zwei Öffner in Reihe.'],
    loesung: () => ['Platz 2: –SF2 und der Haltekontakt 13–14 liegen parallel, beide hinter –SF3.', 'Leuchte: Öffner 21–22 von –KF1 und von –KF2 in Reihe.', 'Zieht nur eines an, ist der Weg schon unterbrochen. Die Leuchte geht aus.', 'Nicht verwechseln: Zwei Öffner parallel würden erst bei zwei besetzten Plätzen löschen.'],
    loesungsbild: () => zustandsbild(PL.frei, [{ tippe: ['–SF2'] }], { titel: 'Platz 2 ist besetzt: Die Leuchte ist aus' }),
  }),
];
