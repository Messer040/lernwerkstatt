// Karte «Fehlerarten erkennen» (sb1–sb5).
import { task, type FehlerbildAsk, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { mischen, pick } from '../../../core/zahl';
import * as B from './bilder';
import { AL, W, folgen } from './hilfe';

type Art1 = 'kurz' | 'leiter' | 'erd' | 'bruch' | 'windung';
const N = B.ARTNAME;
/** Merkmal, Wirkung und Sicherung pro Fehlerart (sb1). */
export const INFO: Record<Art1, { merkmal: string; sicherung: boolean; folge: string; grund: string }> = {
  kurz: { merkmal: 'Der Blitz führt vom Punkt vor der Spule direkt nach 0 V. Im Weg liegt kein Verbraucher.', sicherung: true, folge: 'Sobald –SF1 gedrückt ist, löst –FC1 aus', grund: 'Nur die kleinen Widerstände von Quelle und Leitung begrenzen den Strom. Er wird sehr gross.' },
  leiter: { merkmal: 'Der Blitz verbindet zwei Leitungen. Auf jedem Weg nach 0 V liegt noch eine Spule.', sicherung: false, folge: '–SF1 schaltet beide Relais ein', grund: 'Die Spulen begrenzen den Strom. Es ist eine Fehlfunktion, aber kein Kurzschluss.' },
  erd: { merkmal: 'Der Blitz führt von einem Leiter zum Erdzeichen. 0 V ist hier geerdet, also ist der Kreis geschlossen.', sicherung: true, folge: 'Sobald –SF1 gedrückt ist, löst –FC1 aus', grund: 'Weil 0 V geerdet ist, wirkt der Erdschluss wie ein Kurzschluss. In einem nicht geerdeten Netz würde beim ersten Erdschluss kein grosser Strom fliessen.' },
  bruch: { merkmal: 'Das rote Kreuz trennt die Leitung zwischen Taster und Spule.', sicherung: false, folge: '–KF1 zieht nicht mehr an', grund: 'Ein offener Kreis hat keinen Strom. Ohne Strom löst auch keine Sicherung aus.' },
  windung: { merkmal: 'Der Blitz verbindet Windungen der gleichen Spule. Ein Teil der Wicklung ist überbrückt.', sicherung: false, folge: 'Die Spule nimmt mehr Strom auf und wird heiss', grund: 'Der Rest der Wicklung begrenzt den Strom noch. Meist reicht er nicht, um die Sicherung sofort auszulösen.' },
};
const ALLE1: Art1[] = ['kurz', 'leiter', 'erd', 'bruch', 'windung'];
const WHY1: Record<Art1, string> = {
  kurz: 'Beim Kurzschluss sind die Pole der Quelle ohne Verbraucher verbunden.',
  leiter: 'Beim Leiterschluss sind zwei Leitungen verbunden, ein Verbraucher liegt aber noch im Weg.',
  erd: 'Beim Erdschluss hat ein Leiter Verbindung mit der Erde.',
  bruch: 'Beim Leiterunterbruch ist die Leitung offen.',
  windung: 'Beim Windungsschluss berühren sich Windungen innerhalb einer Spule.',
};
const FOLGE1: Record<Art1, string> = { ...Object.fromEntries(ALLE1.map((a) => [a, INFO[a].folge])) as Record<Art1, string> };

type Fall2 = 'wackel' | 'kontakt' | 'windung' | 'bruch' | 'kurz' | 'leiter';
const NAME2: Record<Fall2, string> = { wackel: 'Wackelkontakt', kontakt: 'Schlechter Kontakt', windung: 'Windungsschluss', bruch: 'Leiterunterbruch', kurz: 'Kurzschluss', leiter: 'Leiterschluss' };
export const FAELLE2: Record<Fall2, { text: string; warum: string }> = {
  wackel: { text: 'Der Sensor sitzt auf einem bewegten Schlitten. Er meldet manchmal nichts. Nach einem Klaps auf das Kabel geht es wieder.', warum: 'Der Fehler kommt und geht. Im bewegten Kabel ist eine Ader gebrochen und berührt sich nur zeitweise.' },
  kontakt: { text: 'Der Motor einer Säge läuft schwächer als früher. Eine Klemme im Schaltkasten ist braun verfärbt und heiss.', warum: 'An der losen Klemme entsteht ein Übergangswiderstand. Dort fällt Spannung ab und es wird heiss.' },
  windung: { text: 'Ein Schütz zieht noch an. Seine Spule nimmt aber deutlich mehr Strom auf als auf dem Typenschild steht und riecht verbrannt.', warum: 'Ein Teil der Windungen ist überbrückt. Der Widerstand der Spule sinkt, der Strom steigt.' },
  bruch: { text: 'Nach dem Umstellen der Maschine zieht ein Relais nie mehr an. Die Sicherung ist in Ordnung. Im Stecker hängt eine Ader frei.', warum: 'Die Ader ist ausgerissen. Der Stromkreis bleibt dauernd offen.' },
  kurz: { text: 'Kaum schaltest du die Steuerung ein, löst der Leitungsschutzschalter aus. Das passiert jedes Mal sofort.', warum: 'Nur ein sehr grosser Strom löst sofort aus. Die Pole sind ohne Verbraucher verbunden.' },
  leiter: { text: 'Drückst du «Pumpe ein», geht auch die Leuchte «Heizung» an. Die Sicherung hält. Zwei Drähte haben blanke Stellen und berühren sich.', warum: 'Zwei Leitungen sind verbunden, aber die Verbraucher liegen noch im Weg.' },
};
const WHY2: Record<Fall2, string> = {
  wackel: 'Beim Wackelkontakt kommt und geht der Fehler.', kontakt: 'Ein schlechter Kontakt zeigt sich durch Wärme und Spannungsverlust an der Klemme.', windung: 'Ein Windungsschluss sitzt in einer Spule.',
  bruch: 'Bei einem Unterbruch geht dauernd nichts.', kurz: 'Bei einem Kurzschluss löst die Sicherung sofort aus.', leiter: 'Bei einem Leiterschluss schaltet etwas, das nicht schalten sollte.',
};
const ALLE2 = Object.keys(NAME2) as Fall2[];
const bild2 = (f: Fall2) => (f === 'wackel' ? 'bruch' : f) as B.Art;

interface P3 { nur: B.Stelle5[]; o: number[][] }

export const ARTEN: Task[] = [
  task<{ art: Art1; o: number[][] }>({
    id: 'sb1', karte: 'arten', stufe: 1, familie: 'bild', src: AL('115–118'), title: 'Welcher Fehler ist eingezeichnet?',
    gen: erst({ art: 'kurz', o: [[1, 0, 2, 3, 4], [2, 1, 0, 3, 4], [1, 0, 2, 3, 4]] }, () => ({ art: pick(ALLE1), o: folgen(4) })),
    draw: (p) => B.fehlerSchema(p.art),
    text: (p) => (p.art === 'windung' ? 'Das Bild zeigt die Spule eines Relais. Sie liegt mit einer Sicherung an 24 V.' : 'Zwei Taster schalten zwei Relais. Die 0-V-Leitung ist geerdet (Erdzeichen).') + ' Rot ist die Fehlerstelle.<br><small>Im Lehrgang heissen die Teile –S1, –K1, –F1. Hier gelten die heutigen Kennzeichen –SF1, –KF1, –FC1.</small>',
    asks: (p) => {
      const i = INFO[p.art], andere = ALLE1.filter((a) => a !== p.art), f = andere.filter((a) => FOLGE1[a] !== i.folge && !(a === 'erd' && i.folge !== FOLGE1.erd));
      return [
        W('a) Fehlerart', p.o[0], N[p.art], andere.slice(0, 3).map((a): [string, string] => [N[a], WHY1[a]])),
        W('b) Sicherung', p.o[1], i.sicherung ? 'löst aus' : 'löst nicht aus', [[i.sicherung ? 'löst nicht aus' : 'löst aus', i.grund]]),
        W('c) Was beobachtest du?', p.o[2], i.folge, f.slice(0, 3).map((a): [string, string] => [FOLGE1[a], `Das passt zu: ${N[a]}.`])),
        ...(p.art === 'erd' ? [W('d) Und wenn 0 V hier nicht geerdet wäre?', p.o[3] ?? p.o[2], 'Beim ersten Erdschluss löst nichts aus', [['Die Sicherung löst trotzdem sofort aus', 'Ohne geerdete 0 V führt über die Erde kein Weg zurück zur Quelle. Der Kreis ist nicht geschlossen.'], ['–KF1 zieht beim Drücken nicht mehr an', 'Die Spule liegt weiter zwischen 24 V und 0 V. Sie arbeitet normal.']])] : []),
      ];
    },
    tipps: () => ['Verfolge den Strom von +24 V durch die Fehlerstelle bis 0 V.', 'Liegt noch ein Verbraucher (Spule, Leuchte) auf diesem Weg?', 'Kein Verbraucher: Kurzschluss, Sicherung löst aus. Verbraucher im Weg: Leiterschluss. Leitung offen: Unterbruch.'],
    loesung: (p) => [`a) ${N[p.art]}. ${INFO[p.art].merkmal}`, `b) Die Sicherung ${INFO[p.art].sicherung ? 'löst aus' : 'löst nicht aus'}. ${INFO[p.art].grund}`, `c) ${INFO[p.art].folge}.`, ...(p.art === 'erd' ? ['d) Nichts löst aus, der Fehler bleibt verborgen. Erst ein zweiter Erdschluss an 0 V schliesst den Kreis. Darum meldet man den ersten und behebt ihn sofort.'] : [])],
    loesungsbild: (p) => B.fehlerSchema(p.art, { weg: true }),
  }),

  task<{ a: Fall2; b: Fall2; o: number[][] }>({
    id: 'sb2', karte: 'arten', stufe: 1, familie: 'begruenden', src: AL('118–120'), title: 'Fehlerart aus der Beschreibung',
    gen: () => { const [a, b] = mischen(ALLE2); return { a, b, o: folgen(3) }; },
    text: (p) => `Zwei Störungen werden gemeldet.<br><b>Störung 1:</b> ${FAELLE2[p.a].text}<br><b>Störung 2:</b> ${FAELLE2[p.b].text}<br>Welche Fehlerart vermutest du?`,
    asks: (p) => {
      const q = (k: string, f: Fall2, o: number[]) => W(k, o, NAME2[f], ALLE2.filter((x) => x !== f).slice(0, 4).map((x): [string, string] => [NAME2[x], WHY2[x]]));
      return [q('a) Störung 1', p.a, p.o[0]), q('b) Störung 2', p.b, p.o[1]),
        W('c) Welcher Fehler ist am schwersten zu messen?', p.o[2], 'der Wackelkontakt', [['der Kurzschluss', 'Er ist dauernd da. Mit dem Ohmmeter findest du 0 Ω.'], ['der Leiterunterbruch', 'Er ist dauernd da. Das Voltmeter zeigt die Stelle klar.'], ['der Leiterschluss', 'Er ist dauernd da. Das falsche Gerät schaltet jedes Mal.']])];
    },
    tipps: () => ['Kommt und geht der Fehler oder ist er dauernd da?', 'Sicherung löst aus: grosser Strom. Es wird heiss: Wärme an einem Widerstand. Nichts geht: kein Strom.', 'Überlege: Welche Stelle ist offen, welche ist zu viel verbunden, welche hat zu viel Widerstand?'],
    loesung: (p) => [`a) ${NAME2[p.a]}. ${FAELLE2[p.a].warum}`, `b) ${NAME2[p.b]}. ${FAELLE2[p.b].warum}`, 'c) Der Wackelkontakt: Beim Messen ist der Fehler oft gerade nicht da. Darum das Kabel beim Messen bewegen.'],
    loesungsbild: (p) => B.fehlerSchema(bild2(p.a)),
  }),

  task<P3>({
    id: 'sb3', karte: 'arten', stufe: 2, familie: 'fehler', src: AL('115–116'), title: 'Welche Blitze lösen die Sicherung aus?',
    gen: () => {
      const nur = pick([[1, 3, 4, 5], [2, 3, 4, 5], [1, 2, 3, 4, 5]] as B.Stelle5[][]);
      return { nur, o: folgen(1) };
    },
    draw: (p) => B.fuenfFehler(p.nur),
    text: () => 'In einem alten Schaltkasten sind Drähte durchgescheuert. Jeder Blitz im Plan ist eine mögliche Fehlerstelle. Stell dir immer nur <b>eine</b> davon vor. –SF1 wird gedrückt, –KF1 zieht an (ausser der Fehler verhindert es). Bei welchen Blitzen löst die Sicherung –FC1 aus?',
    asks: (p) => {
      const f: FehlerbildAsk = {
        kind: 'fehlerbild', k: 'a) Tippe alle Blitze an, bei denen –FC1 auslöst', basis: () => B.fuenfFehler(p.nur), korrigiert: () => B.fuenfFehler(p.nur, { loesung: true, gedrueckt: true }),
        stellen: p.nur.map((n) => { const q = B.STELLEN5[n]; return { id: `b${n}`, name: `Blitz ${n}`, x: q.b.nx!, y: q.b.ny!, auch: [[q.b.x1, q.b.y1, q.b.x2, q.b.y2]], r: 20, fehler: q.kurz, msg: q.msg }; }),
      };
      return [f, W('b) Woran erkennst du den Unterschied?', p.o[0], 'Beim Kurzschluss liegt kein Verbraucher im Stromweg', [
        ['Beim Kurzschluss liegt kein Schalter im Stromweg', 'Auch über einen geschlossenen Schalter gibt es einen Kurzschluss. Entscheidend ist der Verbraucher.'],
        ['Beim Leiterschluss fliesst überhaupt kein Strom', 'Es fliesst Strom, aber durch einen Verbraucher. Darum bleibt er klein.'],
        ['Beim Leiterschluss ist die Spannung immer kleiner', 'Die Spannung bleibt 24 V. Der Unterschied ist der Widerstand im Stromweg.'],
      ])];
    },
    tipps: () => ['Fahre mit dem Finger von +24 V über den Blitz nach 0 V.', 'Spulen, Leuchten und Magnete sind Verbraucher. Kontakte und Leitungen nicht.', 'Triffst du auf dem Weg keinen Verbraucher, ist es ein Kurzschluss.'],
    loesung: (p) => [...p.nur.map((n) => `Blitz ${n}: ${B.STELLEN5[n].msg}`), 'Merke: Kein Verbraucher im Weg = Kurzschluss. Verbraucher im Weg = Leiterschluss.'],
    loesungsbild: (p) => B.fuenfFehler(p.nur, { loesung: true, gedrueckt: true }),
  }),

  task<{ v: B.Umkehr; o: number[][] }>({
    id: 'sb4', karte: 'arten', stufe: 3, familie: 'waswaere', src: AL('116, Aufgabe 8'), title: 'Hubtor: Leiterschluss in der Umkehrsteuerung',
    gen: () => ({ v: pick(['verriegelung', 'taster'] as B.Umkehr[]), o: folgen(3) }),
    draw: (p) => B.umkehr(p.v),
    text: (p) => `Ein Motor öffnet und schliesst ein Hubtor. –QA1 schaltet «auf», –QA2 schaltet «zu». –QA2 vertauscht dafür zwei Aussenleiter des Motors. Der rote Blitz zeigt einen Leiterschluss: Er überbrückt ${p.v === 'verriegelung' ? 'den Öffner von –QA1' : 'den Taster –SF2'} im rechten Strompfad.<br>Was bewirkt der Fehler?`,
    asks: (p) => p.v === 'verriegelung' ? [
      W('a) Das Tor steht. Du tippst nur –SF2.', p.o[0], 'Das Tor schliesst normal, der Fehler bleibt verborgen', [['Das Tor bewegt sich nicht, –QA2 bleibt abgefallen', 'Der Weg über –SF2 ist frei. –QA2 zieht normal an.'], ['Die Sicherung löst aus, sobald –QA2 anzieht', 'Im Steuerstromkreis liegt noch die Spule –QA2. Kein Kurzschluss.'], ['Das Tor öffnet, weil die Schütze vertauscht sind', '–SF2 gehört weiter zu –QA2. Die Richtung stimmt.']]),
      W('b) Das Tor fährt auf. Jemand drückt –SF2.', p.o[1], '–QA2 zieht an, obwohl –QA1 noch angezogen ist', [['–QA2 bleibt aus, weil –QA1 noch verriegelt', 'Genau diese Verriegelung ist überbrückt.'], ['–QA1 fällt zuerst ab, danach zieht –QA2 an', 'Darauf wartet die Schaltung nur mit einer intakten Verriegelung.'], ['Beide Schütze fallen ab und das Tor hält an', '–QA2 bekommt Strom über –SF2 und den Blitz.']]),
      W('c) Folge im Hauptstromkreis', p.o[2], 'Kurzschluss zwischen zwei Aussenleitern', [['Unterbruch in einem der Aussenleiter', 'Beide Schütze sind geschlossen, nichts ist offen.'], ['Erdschluss an einem der Aussenleiter', 'Die Erde ist nicht beteiligt. Die Schütze verbinden zwei Aussenleiter.'], ['Windungsschluss im Motor des Hubtors', 'Der Fehler liegt an den Schützen, nicht in der Wicklung.']]),
    ] : [
      W('a) Die Steuerung wird eingeschaltet, niemand drückt.', p.o[0], 'Das Tor schliesst sofort von selbst', [['Das Tor bleibt stehen, bis –SF2 gedrückt ist', '–SF2 ist überbrückt. Der Strom braucht den Taster nicht mehr.'], ['Die Sicherung löst sofort aus', 'Im Weg liegt noch die Spule –QA2. Der Strom bleibt klein.'], ['Das Tor öffnet sofort von selbst', 'Der Blitz liegt im Pfad «zu» (–QA2).']]),
      W('b) Das Tor schliesst. Du tippst –SF0 kurz an.', p.o[1], 'Es hält, fährt beim Loslassen aber weiter', [['Es hält und bleibt danach stehen', 'Normal wäre das so. Über den Blitz bekommt –QA2 nach dem Loslassen wieder Strom.'], ['Es fährt weiter, –SF0 hat keine Wirkung', '–SF0 liegt vor der Fehlerstelle. Solange er gedrückt ist, fehlt der Strom.'], ['Es fährt beim Loslassen in Richtung auf', '–QA1 braucht dafür –SF1. Nur –QA2 zieht an.']]),
      W('c) Wie gefährlich ist das?', p.o[2], 'Gefährlich, das Tor läuft ohne Befehl an', [['Harmlos, die Sicherung schützt die Person', 'Die Sicherung löst nicht aus. Sie schützt auch nie vor bewegten Teilen.'], ['Harmlos, denn –SF0 hält das Tor sicher an', 'Nach dem Loslassen läuft das Tor wieder an.'], ['Gefährlich, am Taster liegen jetzt 400 V', 'Der Steuerstromkreis hat 24 V. Gefährlich ist die Bewegung.']]),
    ],
    tipps: (p) => ['Suche zuerst: –SF0 ist AUS, –SF1 und –SF2 starten, die parallelen Kontakte halten.', p.v === 'verriegelung' ? 'Wozu dient der Öffner von –QA1 im Pfad von –QA2?' : 'Denk dir den Taster –SF2 als dauernd gedrückt.', p.v === 'verriegelung' ? 'Die Verriegelung verhindert, dass beide Schütze gleichzeitig angezogen sind.' : 'Verfolge den Strom: +24 V, –SF0, Blitz, Öffner –QA1, Spule –QA2, 0 V.'],
    loesung: (p) => p.v === 'verriegelung' ? [
      'a) Mit –SF2 allein ist kein Unterschied zu sehen: –QA2 zieht an, das Tor schliesst. So ein Fehler bleibt oft lange unbemerkt.',
      'b) Normal sperrt der Öffner –QA1 den Pfad von –QA2. Er ist überbrückt. –QA2 zieht an, während –QA1 noch geschlossen ist. Der Öffner –QA2 trennt zwar den Pfad von –QA1. –QA1 fällt aber erst kurz danach ab, also zu spät.',
      'c) –QA2 vertauscht zwei Aussenleiter. Sind beide Schütze zu, sind diese zwei Leiter direkt verbunden: Kurzschluss im Hauptstromkreis.',
      '<b>Warnung:</b> Am Hauptstromkreis liegen 400 V. Lebensgefahr. Hier arbeitet nur die Elektrofachperson, spannungsfrei nach den fünf Sicherheitsregeln (Elektro › Sicherheit).',
    ] : [
      'a) Der Blitz ersetzt den gedrückten Taster. –QA2 zieht beim Einschalten sofort an.',
      'b) –SF0 unterbricht nur, solange er gedrückt ist. Danach führt der Weg wieder über den Blitz.',
      'c) <b>Warnung:</b> Das Tor kann jederzeit von selbst zufahren und jemanden einklemmen. Hauptschalter aus, Tor sperren, erst dann den Fehler beheben.',
      'Die Sicherung hilft hier nicht: Es ist ein Leiterschluss, kein Kurzschluss.',
    ],
    loesungsbild: (p) => (p.v === 'verriegelung' ? B.umkehr(p.v, { an: ['–QA1', '–QA2'], druck: ['–SF2'] }) : B.umkehr(p.v, { an: ['–QA2'] })),
  }),

  task<{ r: boolean; o: number[][] }>({
    id: 'sb5', karte: 'arten', stufe: 2, familie: 'fehler', src: AL('115, Aufgabe 7'), title: 'Schutzdiode am Relais: richtig herum?',
    gen: erst({ r: false, o: [[1, 0, 2, 3, 4], [2, 0, 1, 3, 4], [0, 2, 1, 3, 4]] }, () => ({ r: Math.random() < 0.5, o: folgen(3) })),
    draw: (p) => B.diodeSchema(p.r),
    text: () => 'Parallel zur Relaisspule liegt eine Diode –RA1. Sie soll die Spannungsspitze beim Ausschalten abfangen (Schutzdiode, auch Freilaufdiode). Nach einer Reparatur prüfst du den Einbau.',
    asks: (p) => [
      W('a) Einbau der Diode', p.o[0], p.r ? 'richtig, sie sperrt bei gedrücktem Taster' : 'falsch, sie leitet bei gedrücktem Taster', [[p.r ? 'falsch, sie leitet bei gedrücktem Taster' : 'richtig, sie sperrt bei gedrücktem Taster', 'Die Spitze des Dreiecks zeigt die Richtung, in der die Diode leitet (von + nach −).']]),
      W('b) Du drückst –SF1. Was geschieht?', p.o[1], p.r ? '–KF1 zieht an, die Diode bleibt stromlos' : 'Die Sicherung –FC1 löst aus', [
        p.r ? ['Die Sicherung –FC1 löst aus', 'Die Diode sperrt. Der Strom muss durch die Spule.'] : ['–KF1 zieht an, die Diode bleibt stromlos', 'Die Diode leitet. Fast der ganze Strom geht durch sie.'],
        ['–KF1 zieht an, aber viel langsamer als sonst', 'Die Diode verzögert höchstens das Abfallen, nicht das Anziehen.'],
        ['Es geschieht nichts, der Strom ist unterbrochen', 'Die Spule liegt weiter zwischen Taster und 0 V. Es fliesst Strom.']]),
      W('c) Welcher Fehler entsteht bei verkehrter Diode?', p.o[2], 'Kurzschluss', [['Leiterschluss', 'Der Strom fliesst an der Spule vorbei. Kein Verbraucher bleibt im Weg.'], ['Windungsschluss', 'Die Spule selbst ist heil.'], ['Leiterunterbruch', 'Der Weg ist nicht offen, im Gegenteil.']]),
    ],
    tipps: () => ['Eine Diode leitet nur in einer Richtung: Das Dreieck zeigt sie.', 'Der Strich am Zeichen ist die Kathode. Dort muss + liegen, damit die Diode sperrt.', 'Leitet die Diode, liegt zwischen +24 V und 0 V kein Verbraucher mehr.'],
    loesung: (p) => [p.r ? 'a) Richtig: Der Strich (Kathode) liegt an der Seite von +24 V. Die Diode sperrt.' : 'a) Falsch: Der Strich (Kathode) liegt an 0 V. Die Diode leitet von + nach −.', p.r ? 'b) Der Strom geht nur durch die Spule. –KF1 zieht an. Erst beim Ausschalten leitet die Diode kurz.' : 'b) Der Strom umgeht die Spule. Er wird sehr gross, –FC1 löst aus. Meist ist danach auch die Diode defekt.', 'c) Kurzschluss: Der Weg führt ohne Verbraucher von +24 V nach 0 V.'],
    loesungsbild: (p) => B.diodeSchema(p.r, { gedrueckt: true, strom: true }),
  }),
];
