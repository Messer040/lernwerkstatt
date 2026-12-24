// Aufgaben nach Machine World Kap. 3.3 (Kleben), 3.4 (Löten), 3.5 (Schweissen), Buchpaket P59 (13.12.2026).
// Quellen: Machine World (MW) S. 75–106, Tabellenbuch Metall S. 125 (Dichte Glas 2,4 … 2,7 kg/dm³), S. 397–412,
// Fachkunde Metall S. 240–260. Eigene Worte, eigene Werte. Repetitionsfragen von MW als Auswahlaufgaben.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';

const MW = 'nach Machine World S. ';
const o3 = () => [mische(5), mische(5), mische(5)];
const G = 9.81;

/** Klebstoffe nach MW S. 78 (Übersicht physikalisch und chemisch abbindend). */
const KLEBEFALL: { fall: string; art: string; mech: string; abb: 'physikalisch' | 'chemisch' }[] = [
  { fall: 'Ein Fahrradschlauch wird mit Gummilösung geflickt. Beide Flächen bestreichen, kurz ablüften, dann fest aufdrücken.', art: 'Kontaktkleber', mech: 'Lösungsmittel verdunstet, dann verbinden sich die Flächen unter Druck', abb: 'physikalisch' },
  { fall: 'Mit «Alleskleber» werden Holz-, Metall- und Glasteile einseitig bestrichen, angedrückt und noch nachkorrigiert.', art: 'Lösungsmittelkleber', mech: 'Lösungsmittel verdunstet, der gelöste Kunststoff bleibt zurück', abb: 'physikalisch' },
  { fall: 'Mit einer Klebepistole wird ein Klebstift geschmolzen, aufgetragen und einige Minuten zusammengedrückt.', art: 'Schmelzkleber', mech: 'Der geschmolzene Thermoplast erstarrt beim Abkühlen', abb: 'physikalisch' },
  { fall: 'Ein pastenförmiger Binder wird mit Härter verrührt, dünn auf beide Flächen gestrichen und etwa 15 Minuten fixiert.', art: 'Reaktionskleber (Polyaddition)', mech: 'Harz und Härter reagieren: Ketten bilden sich und vernetzen', abb: 'chemisch' },
];
const KLEBEARTEN = KLEBEFALL.map((k) => k.art);

/** Oberflächenbehandlung nach MW S. 79. */
const BEHANDLUNG: [string, string][] = [
  ['Lack, Zunder und Rost entfernen', 'Vorbereitung'],
  ['Mit Lösungsmittel entfetten', 'Vorbereitung'],
  ['Fügefläche entgraten (passend machen)', 'Vorbereitung'],
  ['Fläche schleifen, bürsten oder strahlen', 'Vorbehandlung'],
  ['Fläche in verdünnter Säure beizen', 'Vorbehandlung'],
  ['Primer auftragen gegen Unterwandern', 'Nachbehandlung'],
];
const STUFEN = ['Vorbereitung', 'Vorbehandlung', 'Nachbehandlung'];

/** Erwärmen beim Löten (MW S. 88). */
const LOET_ERW: [string, string][] = [
  ['Eine Kupferleitung der Heizung wird auf der Baustelle verlötet.', 'Flammlöten'],
  ['Ein Kabel wird auf einer Leiterplatte von Hand angelötet.', 'Kolbenlöten'],
  ['Leiterplatten in Serie fahren über eine Lotwelle.', 'Wellenlöten'],
  ['Eine Hartmetallplatte wird mit einer Spule mit Mittelfrequenz-Wechselstrom erwärmt und aufgelötet.', 'Induktionslöten'],
  ['Viele Teile werden in einem Durchlaufofen unter Schutzgas gelötet.', 'Ofenlöten'],
];
const LOET_NAMEN = LOET_ERW.map((x) => x[1]);

/** Schutzgasschweissen (MW S. 97–98, TB S. 397). */
type Sg = 'MIG' | 'MAG' | 'WIG' | 'WP';
const SG: Record<Sg, { gas: 'inert' | 'aktiv'; el: 'abschmelzend' | 'nicht abschmelzend'; name: string; ws: string }> = {
  MIG: { gas: 'inert', el: 'abschmelzend', name: 'Metall-Inertgasschweissen', ws: 'Aluminium, Kupfer und deren Legierungen, hochlegierte Stähle' },
  MAG: { gas: 'aktiv', el: 'abschmelzend', name: 'Metall-Aktivgasschweissen', ws: 'unlegierte und niedriglegierte Stähle' },
  WIG: { gas: 'inert', el: 'nicht abschmelzend', name: 'Wolfram-Inertgasschweissen (TIG)', ws: 'Stähle, Cr-Ni-Stähle, NE-Metalle, Titan, Bleche unter 4 mm' },
  WP: { gas: 'inert', el: 'nicht abschmelzend', name: 'Wolfram-Plasmaschweissen', ws: 'hochwertige Verbindungen 0,01 … 10 mm' },
};

/** Weitere Schweissverfahren (MW S. 96, 99–104). */
const WEITERE: [string, string, string][] = [
  ['Eine Kurbelwelle wird aus zwei runden Teilen gefügt: Ein Teil dreht sich und wird gegen das andere gedrückt.', 'Reibschweissen', 'Die Wärme entsteht durch Reibung, dann wird gestaucht (MW S. 102).'],
  ['Ein dünnes Kunststoffteil wird mit Schwingungen über 20 kHz punktförmig angeschweisst.', 'Ultraschallschweissen', 'Schwingungen erzeugen örtlich Wärme, unter Druck verschweisst es (MW S. 102).'],
  ['Gewindestifte werden stirnseitig auf ein Blech geschweisst. Eine Zündspitze schmilzt und zündet einen kurzen Lichtbogen.', 'Bolzenschweissen', 'Lichtbogen zwischen Bolzen und Blech, dann wird der Bolzen eingetaucht (MW S. 103).'],
  ['Zwei Karosseriebleche werden zwischen Elektroden gepresst. Ein kurzer Stromstoss erwärmt die Stelle linsenförmig.', 'Punktschweissen', 'Widerstandswärme am Kontaktwiderstand, ohne Lichtbogen und ohne Zusatz (MW S. 103).'],
  ['Zwei PE-Rohre werden an einen heissen Spiegel gedrückt, dann wird der Spiegel entfernt und die Rohre zusammengedrückt.', 'Heizelementschweissen', 'Heizelement (Spiegel) plastifiziert die Thermoplast-Enden (MW S. 104).'],
  ['Eine lange Naht am Schiffsrumpf wird automatisch geschweisst. Der Lichtbogen brennt unter einer Pulverschicht.', 'Unterpulverschweissen', 'Grosse Abschmelzleistung für lange, voluminöse Nähte (MW S. 96).'],
];
const WEITERE_NAMEN = WEITERE.map((x) => x[1]);

/** fg44: Glasscheibe. Masse in mm, ρ in kg/dm³. */
const scheibe = (p: { a: number; b: number; s: number; rho: number; sz: number }) => {
  const V = (p.a * p.b * p.s) / 1e6; // dm³
  const m = V * p.rho, F = m * G, A = F / p.sz;
  return { V, m, F, A };
};

export const MW_AUFGABEN: Task[] = [
  // =====================================================================
  // Kleben nach Machine World 3.3
  // =====================================================================
  task({
    id: 'fg42', karte: 'kleben', stufe: 2, familie: 'begruenden', title: 'Klebstoffart und Abbinden', src: MW + '78, 81 (Aufgabe 3.3.6)',
    gen: () => ({ i: pick([0, 1, 2, 3]), r: mische(4), o: o3() }),
    text: (p) => `${KLEBEFALL[p.i].fall} a) Welche Klebstoffart ist das? b) Wie bindet der Klebstoff ab? c) Physikalisch oder chemisch abbindend?`,
    asks: (p) => {
      const k = KLEBEFALL[p.i];
      return [
        { kind: 'choice' as const, k: 'a) Klebstoffart', opts: p.r.map((j) => KLEBEARTEN[j]), a: p.r.indexOf(p.i), why: p.r.map((j) => (j === p.i ? undefined : `${KLEBEARTEN[j]}: ${KLEBEFALL[j].mech}.`)) },
        wahl('b) Abbinden', p.o[0], k.mech, KLEBEFALL.filter((_, j) => j !== p.i).map((x) => [x.mech, `So bindet der ${x.art} ab.`] as [string, string])),
        wahl('c) Abbindeart', p.o[1], k.abb === 'chemisch' ? 'chemisch abbindend (Reaktionskleber)' : 'physikalisch abbindend', [[k.abb === 'chemisch' ? 'physikalisch abbindend' : 'chemisch abbindend (Reaktionskleber)', k.abb === 'chemisch' ? 'Harz und Härter reagieren chemisch miteinander.' : 'Hier reagiert nichts chemisch: Es verdunstet ein Lösungsmittel oder der Kleber erstarrt.']]),
      ];
    },
    tipps: () => ['Verdunstet etwas, erstarrt etwas, oder reagieren zwei Komponenten?', 'Beidseitig bestreichen und ablüften: Kontaktkleber. Klebepistole: Schmelzkleber. Binder und Härter: Reaktionskleber.'],
    loesung: (p) => [`${KLEBEFALL[p.i].art}: ${KLEBEFALL[p.i].mech}. ${KLEBEFALL[p.i].abb === 'chemisch' ? 'Chemisch abbindend.' : 'Physikalisch abbindend.'}`, 'Nicht verklebbar sind PE, PP, PTFE und Silikone (MW S. 78).'],
  }),

  task({
    id: 'fg43', karte: 'kleben', stufe: 1, familie: 'begruenden', title: 'Klebeflächen behandeln: Adhäsion und Kohäsion', src: MW + '76, 79',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), w: pick([0, 1]), o: o3() }),
    draw: () => B.ueberlapp({ art: 'kleben' }),
    text: (p) => `a) Zu welcher Stufe der Oberflächenbehandlung gehört der Schritt «${BEHANDLUNG[p.i][0]}»? b) ${p.w === 0 ? 'Was nimmt zu, wenn die Werkstücke richtig vorbehandelt werden?' : 'Was nimmt zu, wenn man eine dünne Klebschicht aufträgt?'} c) Welcher Kunststoff lässt sich nicht verkleben?`,
    asks: (p) => [
      wahl('a) Stufe', p.o[0], BEHANDLUNG[p.i][1], STUFEN.filter((x) => x !== BEHANDLUNG[p.i][1]).map((x) => [x, x === 'Vorbereitung' ? 'Vorbereitung: reinigen, entfetten, passend machen.' : x === 'Vorbehandlung' ? 'Vorbehandlung: mechanisch (schleifen, bürsten, strahlen) oder chemisch (beizen).' : 'Nachbehandlung: Primer.'] as [string, string])),
      wahl('b) Zunahme', p.o[1], p.w === 0 ? 'Adhäsion' : 'Kohäsion', [[p.w === 0 ? 'Kohäsion' : 'Adhäsion', p.w === 0 ? 'Kohäsion ist der Zusammenhalt im Klebstoff. Sie wächst mit dünnen Schichten.' : 'Adhäsion ist die Haftung am Werkstück. Sie wächst mit guter Vorbehandlung.'], ['Kapillarwirkung', 'Die Kapillarwirkung zieht das Lot in den Lötspalt. Beim Kleben geht es um Adhäsion und Kohäsion.']]),
      wahl('c) Nicht verklebbar', p.o[2], 'Polyethylen (PE)', [['Polyvinylchlorid (PVC)', 'PVC lässt sich gut kleben, z. B. mit Lösungsmittelkleber.'], ['Polyamid (PA)', 'Polyamid lässt sich kleben.'], ['Polycarbonat (PC)', 'Polycarbonat lässt sich kleben.']]),
    ],
    tipps: () => ['Vorbereitung = sauber machen. Vorbehandlung = Oberfläche aufrauen oder beizen. Nachbehandlung = Primer.', 'Adhäsion = Haften am Werkstück, Kohäsion = Zusammenhalt im Klebstoff.'],
    loesung: (p) => [
      `a) ${BEHANDLUNG[p.i][0]}: ${BEHANDLUNG[p.i][1]}.`,
      'b) Gute Vorbehandlung erhöht die Adhäsion (Haftung am Werkstück). Dünne Klebschichten erhöhen die Kohäsion (Zusammenhalt im Klebstoff).',
      'c) Nicht verklebbar: PE, PP, PTFE und Silikone (MW S. 78).',
      'Schon Fingerabdrücke schwächen eine Klebung: Entfetten ist immer nötig.',
    ],
  }),

  task({
    id: 'fg44', karte: 'kleben', stufe: 3, familie: 'kette', title: 'Griffe auf eine Glasscheibe kleben', src: MW + '82 (Aufgabe 3.3.8), Tabellenbuch S. 125',
    gen: erst({ a: 500, b: 400, s: 8, rho: 2.7, sz: 0.25 }, () => ({ a: pick([400, 500, 600, 800]), b: pick([300, 400, 500]), s: pick([5, 6, 8, 10]), rho: 2.7, sz: pick([0.2, 0.25, 0.3]) })),
    draw: (p) => B.glasScheibe({ a: `${p.a}`, b: `${p.b}`, s: `${p.s}`, F: 'F', kleber: 'Kleber gelb' }),
    text: (p) => `Zwei Griffe werden mit Epoxidharzkleber auf eine Glasscheibe ${l(p.a + ' × ' + p.b + ' × ' + p.s + ' mm')} geklebt. Dichte Glas ρ = ${fmt(p.rho)} kg/dm³ (Tabellenbuch: 2,4 … 2,7 kg/dm³). Ungünstigster Fall: Die Scheibe liegt und wird an einem einzigen Griff angehoben. Die Kraft zieht dann senkrecht zur Klebefläche. Die Zugspannung im Kleber darf höchstens ${fmt(p.sz, 2)} N/mm² sein. a) Masse m der Scheibe? b) Gewichtskraft ${f('F_G')} (g = 9,81 m/s²)? c) Wie viele mm² Klebefläche braucht ein Griff mindestens?`,
    asks: (p) => {
      const r = scheibe(p);
      return [{ k: 'a) m', unit: 'kg', v: r.m, d: 2 }, { k: 'b) F_G', unit: 'N', v: r.F, d: 1 }, { k: 'c) A', unit: 'mm²', v: r.A, d: 0 }];
    },
    fehler: (p) => {
      const r = scheibe(p);
      return [
        { ask: 0, v: r.V * 1000 * p.rho, msg: 'Volumen in dm³ rechnen: mm³ durch 1 000 000.' },
        { ask: 2, v: r.A / 2, msg: 'Im ungünstigsten Fall trägt ein Griff allein die ganze Scheibe.' },
        { ask: 2, v: r.m / p.sz, msg: 'Mit der Masse statt mit der Gewichtskraft gerechnet. Zuerst F_G = m · g.' },
      ];
    },
    tipps: () => ['V = a · b · s, in dm³ umrechnen.', 'm = V · ρ, F_G = m · g.', 'A = F_G : σ_zul (ein Griff trägt alles).'],
    loesung: (p) => {
      const r = scheibe(p);
      return [
        eq('A = F_G : σ_zul'),
        `a) ${eq(`V = ${p.a} mm · ${p.b} mm · ${p.s} mm = ${fmt(r.V, 3)} dm³`)} → ${eq(`m = V · ρ = ${fmt(r.V, 3)} dm³ · ${fmt(p.rho)} kg/dm³ = ${fmt(r.m, 2)} kg`)}`,
        `b) ${eq(`F_G = m · g = ${fmt(r.m, 2)} kg · 9,81 m/s² = ${fmt(r.F, 1)} N`)}`,
        `c) ${eq(`A = ${fmt(r.F, 1)} N : ${fmt(p.sz, 2)} N/mm² = ${fmt(r.A, 0)} mm²`)}`,
        'Arbeitsplan: Flächen reinigen und entfetten, aufrauen, Kleber nach Herstellerangabe mischen (Ablaufdatum prüfen), dünn auftragen, Griff fixieren, aushärten lassen.',
        'Achtung: So wird der Kleber auf Zug beansprucht. Klebungen besser auf Abscherung oder Druck auslegen (MW S. 77).',
      ];
    },
  }),

  task({
    id: 'fg45', karte: 'kleben', stufe: 2, familie: 'begruenden', title: 'Kleben statt Nieten', src: MW + '80 (Aufgaben 3.3.2–3.3.5)',
    gen: () => ({ o: o3() }),
    draw: () => B.ueberlapp({ art: 'kleben', l: 'l_ü', b: 'b' }),
    text: () => 'a) Warum ist eine Klebung bei der Spannungsverteilung besser als eine Nietung? b) Warum ist die Grösse der Klebefläche so wichtig? c) Warum klebt man in der Luft- und Raumfahrt oft?',
    asks: (p) => [
      wahl('a) Spannung', p.o[0], 'Die Kraft verteilt sich auf die ganze Fläche', [
        ['Die Kraft sammelt sich an wenigen Punkten', 'Das ist die Nietung: Spannungsspitzen an jedem Nietloch.'],
        ['Die Klebschicht ist fester als Stahl', 'Klebstoffe sind meist weniger fest als die Bauteile (MW S. 76).'],
        ['Die Klebung nimmt Schälkräfte gut auf', 'Schälkräfte sind für Klebungen gerade schlecht.'],
      ]),
      wahl('b) Fläche', p.o[1], 'Der Klebstoff ist weniger fest als das Bauteil', [
        ['Mehr Fläche braucht weniger Klebstoff', 'Mehr Fläche braucht mehr Klebstoff, aber die Spannung sinkt.'],
        ['Eine kleine Fläche härtet schneller aus', 'Die Aushärtezeit hängt vom Klebstoff ab, nicht von der Fläche.'],
        ['Die Fläche bestimmt die Farbe der Naht', 'Es geht um die Festigkeit, nicht um das Aussehen.'],
      ]),
      wahl('c) Luftfahrt', p.o[2], 'leicht, ohne Wärme, auch für Sandwich-Platten', [
        ['billiger als jedes andere Fügeverfahren', 'Der Preis ist nicht der Hauptgrund.'],
        ['hält auch über 500 °C ohne Probleme', 'Klebstoffe haben eine geringe Wärmebeständigkeit.'],
        ['ist ohne Vorbereitung sofort belastbar', 'Kleben braucht gute Vorbereitung und Aushärtezeit.'],
      ]),
    ],
    tipps: () => ['Vergleiche eine Fläche mit einzelnen Löchern.', 'τ = F : A: Je kleiner die Festigkeit, desto grösser muss A sein.'],
    loesung: () => [
      'a) Die Klebung überträgt die Kraft über die ganze Fläche. Die Nietung hat Spannungsspitzen an jedem Loch, und die Löcher schwächen das Blech.',
      'b) Klebstoffe sind meist weniger fest als die Bauteile. Nur eine genügend grosse Klebefläche überträgt die Kraft (τ = F : A).',
      'c) Kleben verbindet leicht und ohne Wärmeeinfluss, auch verschiedene Werkstoffe und Sandwich-Platten (Wabenfüllung mit Deckblechen). Dazu dicht und ohne Löcher.',
    ],
  }),

  // =====================================================================
  // Löten nach Machine World 3.4
  // =====================================================================
  task({
    id: 'fg46', karte: 'loeten', stufe: 1, familie: 'begruenden', title: 'Wie hält das Lot am Grundwerkstoff?', src: MW + '84, 89 (Aufgabe 3.4.2)',
    gen: () => ({ schritt: pick([0, 1, 2]), o: o3() }),
    draw: () => B.kapillar({ namen: true }),
    text: (p) => `Machine World teilt den Lötvorgang in drei Vorgänge. Was geschieht im ${['ersten', 'zweiten', 'dritten'][p.schritt]} Vorgang? b) Wann ist die Lötverbindung am festesten?`,
    asks: (p) => {
      const V = ['Das flüssige Lot benetzt die oxidfreie Oberfläche', 'Die Kapillarwirkung zieht das Lot in den Lötspalt', 'Atome wandern: Es bildet sich eine Diffusionszone'];
      return [
        wahl('a) Vorgang', p.o[0], V[p.schritt], [...V.filter((_, j) => j !== p.schritt).map((x) => [x, 'Das ist ein anderer der drei Vorgänge. Reihenfolge: Benetzen, Kapillarwirkung, Diffusion.'] as [string, string]), ['Der Grundwerkstoff schmilzt an', 'Beim Löten schmilzt nur das Lot, der Grundwerkstoff nicht. Sonst wäre es Schweissen.']]),
        wahl('b) Festigkeit', p.o[1], 'enger Spalt, grosse Überdeckung', [['breiter Spalt, grosse Überdeckung', 'Ein breiter Spalt füllt sich schlecht und ist schwächer.'], ['enger Spalt, kleine Überdeckung', 'Die Fügefläche muss genügend gross sein.'], ['breiter Spalt, kleine Überdeckung', 'Beides macht die Verbindung schwächer.']]),
      ];
    },
    tipps: () => ['Zuerst muss das Lot haften, dann in den Spalt fliessen, dann sich mit dem Grundwerkstoff verbinden.', 'Merksatz MW: Die Festigkeit steigt mit abnehmender Lötspaltbreite und zunehmender Fügeflächenüberdeckung.'],
    loesung: () => [
      '1. Benetzung: Das flüssige Lot breitet sich auf der oxidfreien Oberfläche aus.',
      '2. Kapillarwirkung: Das Lot dringt in den Lötspalt und verdrängt das Flussmittel.',
      '3. Diffusion: Bei genügend hoher Temperatur wandern Atome. Es entsteht eine Diffusions- bzw. Legierungszone.',
      'b) Enger Lötspalt (optimal etwa 0,05 … 0,2 mm, TB S. 410) und grosse Fügeflächenüberdeckung. Machine World nennt die Spaltbreite b, das Tabellenbuch die Lötspaltbreite s.',
    ],
  }),

  task({
    id: 'fg47', karte: 'loeten', stufe: 2, familie: 'begruenden', title: 'Lötkolben, Hartlöten und Löten statt Kleben', src: MW + '89–90 (Aufgaben 3.4.1, 3.4.3, 3.4.5)',
    gen: () => ({ o: o3() }),
    draw: () => B.ueberlapp({ art: 'loeten', l: 'l_ü', b: 'b' }),
    text: () => 'a) Warum ist die Spitze des Lötkolbens aus Kupfer? b) Warum kann man mit dem Lötkolben nicht hartlöten? c) Welche Aussage zum Löten stimmt?',
    asks: (p) => [
      wahl('a) Kupfer', p.o[0], 'leitet die Wärme sehr gut', [['ist sehr hart und verschleissfest', 'Kupfer ist weich. Es wird wegen der Wärmeleitung genommen.'], ['schmilzt erst über 2000 °C', 'Kupfer schmilzt bei 1083 °C (TB). Der Grund ist die Wärmeleitung.'], ['nimmt kein Lot an', 'Kupfer wird vom Lot gut benetzt.']]),
      wahl('b) Hartlöten', p.o[1], 'Er erreicht die nötigen > 450 °C nicht', [['Hartlot braucht kein Flussmittel', 'Auch Hartlöten braucht Flussmittel (Borax) oder Vakuum/Schutzgas.'], ['Hartlot ist nicht leitend', 'Hartlote sind Metalle und leiten.'], ['Er wird dabei zu schnell zu heiss', 'Umgekehrt: Der Kolben bringt zu wenig Wärme.']]),
      wahl('c) Aussage', p.o[2], 'Bei der Arbeitstemperatur benetzt, fliesst und legiert das Lot', [
        ['Bei 0,4 mm Spalt ist die Kapillarwirkung am grössten', 'Am besten wirkt sie bei engem Spalt (0,05 … 0,2 mm).'],
        ['Lötverbindungen belastet man am besten auf Zug', 'Lötverbindungen belastet man auf Scherung, Zug und Schälen vermeiden.'],
        ['Das Flussmittel wirkt, wo das Lot schmilzt', 'Der Wirktemperaturbereich des Flussmittels ist nicht der Schmelzbereich des Lots.'],
      ]),
    ],
    tipps: () => ['Was muss die Kolbenspitze tun: die Wärme zur Lötstelle bringen.', 'Weichlöten unter 450 °C, Hartlöten über 450 °C.'],
    loesung: () => [
      'a) Kupfer leitet die Wärme sehr gut. Die Spitze bringt die Wärme schnell an die Lötstelle.',
      'b) Hartlöten braucht über 450 °C. Ein Lötkolben bringt nicht genug Wärme an die Stelle. Man nimmt eine Flamme, Induktion oder einen Ofen.',
      'c) Richtig: Bei der Arbeitstemperatur benetzt, fliesst und legiert das Lot.',
      'Vorteile Löten gegenüber Kleben: elektrisch leitend, höhere Temperatur- und Alterungsbeständigkeit, schnell belastbar.',
    ],
  }),

  task({
    id: 'fg48', karte: 'loeten', stufe: 2, familie: 'rechnen', title: 'Hartlot: Schmelzbereich lesen', src: MW + '86, 89 (Aufgabe 3.4.4), Normen-Auszug S. 194',
    gen: erst({ k: 'B-Cu60Zn(Si)(Mn)-870/890', cu: 60, sol: 870, liq: 890, o: o3() }, () => ({ ...pick([
      { k: 'B-Cu60Zn(Si)(Mn)-870/890', cu: 60, sol: 870, liq: 890 },
      { k: 'B-Cu95Zn-850/885', cu: 95, sol: 850, liq: 885 },
      { k: 'B-Cu92PAg-645/825', cu: 92, sol: 645, liq: 825 },
      { k: 'B-Cu36AgZnSn-630/730', cu: 36, sol: 630, liq: 730 },
    ]), o: o3() })),
    draw: () => B.kapillar({ namen: true }),
    text: (p) => `Auf einem Lotstab steht <b>${p.k}</b>. a) Wie viel Prozent Kupfer enthält das Lot? b) Solidustemperatur? c) Liquidustemperatur? d) Wie breit ist der Schmelzbereich? e) Welche Lotart ist es?`,
    asks: (p) => [
      { k: 'a) Cu', unit: '%', v: p.cu, d: 0, exakt: true },
      { k: 'b) Solidus', unit: '°C', v: p.sol, d: 0, exakt: true },
      { k: 'c) Liquidus', unit: '°C', v: p.liq, d: 0, exakt: true },
      { k: 'd) Schmelzbereich', unit: 'K', v: p.liq - p.sol, d: 0, exakt: true },
      wahl('e) Lotart', p.o[0], 'Hartlot', [['Weichlot', 'Weichlote beginnen mit S und schmelzen unter 450 °C.'], ['Flussmittel', 'Das ist ein Lot, kein Flussmittel.']]),
    ],
    fehler: (p) => [{ ask: 3, v: p.liq + p.sol, msg: 'Schmelzbereich = Liquidus − Solidus, nicht die Summe.' }],
    tipps: () => ['B = Hartlot (brazing). Die erste Zahl nach Cu ist der Kupferanteil in Gewichtsprozent.', 'Am Schluss: Solidus/Liquidus in °C. Unter Solidus fest, über Liquidus ganz flüssig.'],
    loesung: (p) => [
      eq('Schmelzbereich = Liquidus − Solidus'),
      `${p.k}: Hartlot (B), ${p.cu} % Kupfer, Solidus ${p.sol} °C, Liquidus ${p.liq} °C.`,
      `${eq(`${p.liq} °C − ${p.sol} °C = ${p.liq - p.sol} K`)}`,
      'Weichlote (S-…) mit nur einer Temperatur, z. B. S-Sn63Pb37 bei 183 °C, schmelzen eutektisch (MW S. 86).',
    ],
  }),

  task({
    id: 'fg49', karte: 'loeten', stufe: 1, familie: 'bild', title: 'Wie wird die Lötstelle erwärmt?', src: MW + '88',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), r: mische(5) }),
    draw: () => B.ueberlapp({ art: 'loeten' }),
    text: (p) => `${LOET_ERW[p.i][0]} Welches Lötverfahren ist das?`,
    asks: (p) => [{ kind: 'choice' as const, k: 'Verfahren', opts: p.r.map((j) => LOET_NAMEN[j]), a: p.r.indexOf(p.i), why: p.r.map((j) => (j === p.i ? undefined : `${LOET_NAMEN[j]}: ${LOET_ERW[j][0]}`)) }],
    tipps: () => ['Womit wird erwärmt: Flamme, Kolben, Spule, Lotwelle oder Ofen?', 'Das Verfahren heisst nach der Wärmequelle.'],
    loesung: (p) => [`${LOET_ERW[p.i][1]}.`, 'Arbeitsschritte (MW): Flächen reinigen, Flussmittel auftragen, gleichmässig erwärmen, Lot zuführen, Flussmittelreste entfernen.'],
  }),

  // =====================================================================
  // Schweissen nach Machine World 3.5
  // =====================================================================
  task({
    id: 'fg50', karte: 'schweissen', stufe: 2, familie: 'begruenden', title: 'Schutzgas und Elektrode: MIG, MAG, WIG, WP', src: MW + '97–101 (Aufgaben 3.5.2–3.5.4)',
    gen: () => ({ v: pick(['MIG', 'MAG', 'WIG', 'WP'] as Sg[]), o: o3() }),
    draw: (p) => B.brenner({ art: p.v === 'MAG' || p.v === 'MIG' ? 'MAG' : 'WIG' }),
    text: (p) => `Verfahren <b>${p.v}</b>. a) Ist das Schutzgas inert oder aktiv? b) Ist die Elektrode abschmelzend? c) Welche Aufgabe hat das Schutzgas?`,
    asks: (p) => [
      wahl('a) Schutzgas', p.o[0], SG[p.v].gas === 'inert' ? 'inert (z. B. Argon)' : 'aktiv (z. B. CO₂, Mischgas)', [[SG[p.v].gas === 'inert' ? 'aktiv (z. B. CO₂, Mischgas)' : 'inert (z. B. Argon)', `${p.v} = ${SG[p.v].name}.`]]),
      wahl('b) Elektrode', p.o[1], SG[p.v].el === 'abschmelzend' ? 'abschmelzender Draht' : 'nicht abschmelzend (Wolfram)', [[SG[p.v].el === 'abschmelzend' ? 'nicht abschmelzend (Wolfram)' : 'abschmelzender Draht', p.v.startsWith('W') ? 'W steht für Wolfram: Die Elektrode schmilzt nicht ab.' : 'M steht für Metall: Der Draht schmilzt ab und ist der Zusatzwerkstoff.']]),
      wahl('c) Aufgabe', p.o[2], 'schirmt Schmelzbad und Lichtbogen von der Luft ab', [['kühlt die Naht schnell ab', 'Das Schutzgas kühlt nicht, es schützt vor Luft.'], ['liefert den Zusatzwerkstoff', 'Den Zusatz liefert der Draht oder Stab.'], ['zündet den Lichtbogen', 'Gezündet wird elektrisch.']]),
    ],
    tipps: () => ['Erster Buchstabe: M = Metall (Draht schmilzt ab), W = Wolfram (schmilzt nicht ab).', 'Zweiter Teil: I = Inertgas (reaktionsträg, Argon), A = Aktivgas (CO₂, reagiert).'],
    loesung: (p) => [
      `${p.v} = ${SG[p.v].name}: Schutzgas ${SG[p.v].gas}, Elektrode ${SG[p.v].el}.`,
      `Werkstoffe (MW): ${SG[p.v].ws}.`,
      'Inerte Gase (Argon, Helium) reagieren nicht mit dem Schweissgut. Aktive Gase (CO₂, Mischgas Ar + CO₂) reagieren chemisch.',
      'Tabelle MW 3.5.4: MIG inert/abschmelzend, MAG aktiv/abschmelzend, WIG inert/nicht abschmelzend.',
    ],
  }),

  task({
    id: 'fg51', karte: 'schweissen', stufe: 2, familie: 'waswaere', title: 'Welches Schweissverfahren passt?', src: MW + '96, 99–104',
    gen: () => {
      const i = pick([0, 1, 2, 3, 4, 5]);
      const rest = mische(6).filter((j) => j !== i).slice(0, 3);
      const alle = [i, ...rest];
      return { i, r: mische(4).map((j) => alle[j]), o: o3() };
    },
    text: (p) => `${WEITERE[p.i][0]} a) Welches Verfahren ist das? b) Welche Aussage zum Laserstrahlschweissen stimmt?`,
    asks: (p) => {
      const ord = p.r;
      return [
        { kind: 'choice' as const, k: 'a) Verfahren', opts: ord.map((j) => WEITERE_NAMEN[j]), a: ord.indexOf(p.i), why: ord.map((j) => (j === p.i ? undefined : `${WEITERE_NAMEN[j]}: ${WEITERE[j][2]}`)) },
        wahl('b) Laser', p.o[1], 'Das Werkstück verzieht sich nur wenig', [
          ['Es sind nur kleine Vorschübe möglich', 'Laser schweisst sehr schnell, mehrere Meter pro Minute.'],
          ['Es geht nur für Nicht-Eisen-Metalle', 'Auch unlegierte und legierte Stähle lassen sich laserschweissen.'],
          ['Als Elektrode dient ein Wolframstab', 'Laser braucht keine Elektrode. Das ist WIG.'],
        ]),
      ];
    },
    tipps: () => ['Woher kommt die Wärme: Reibung, Schwingung, Lichtbogen, Strom durch Kontaktwiderstand, Heizelement?', 'Laser: gebündeltes Licht, schmale Naht, wenig Wärme ins Werkstück.'],
    loesung: (p) => [`a) ${WEITERE[p.i][1]}: ${WEITERE[p.i][2]}`, 'b) Laserstrahlschweissen: sehr schnell, gezielte Wärme, geringer Verzug, meist ohne Zusatz, Spalt höchstens 0,1 mm (MW S. 99).'],
  }),

  task({
    id: 'fg52', karte: 'schweissen', stufe: 2, familie: 'bild', title: 'Verzug nach dem Schweissen', src: MW + '105 (Aufgabe 3.5.9)',
    gen: () => {
      const r = mische(3).map((i) => (['innen', 'aussen', 'gerade'] as const)[i]);
      return { r, o: o3() };
    },
    draw: (p) => B.verzug({ reihe: p.r }),
    loesungsbild: (p) => B.verzug({ reihe: p.r, namen: true }),
    text: () => 'Zwei Bleche werden mit einer V-Naht von oben verschweisst. Die Naht ist noch glühend. Welches Bild zeigt die Bleche nach dem Abkühlen? Warum?',
    asks: (p) => [
      { kind: 'choice' as const, k: 'Bild', opts: ['A', 'B', 'C'], a: p.r.indexOf('innen'), why: p.r.map((v) => (v === 'innen' ? undefined : v === 'aussen' ? 'Die Naht schrumpft oben am meisten. Darum ziehen die Enden nach oben, nicht nach unten.' : 'Die Naht schrumpft beim Abkühlen. Die Bleche bleiben nicht gerade.')) },
      wahl('Grund', p.o[0], 'Die breite Naht oben schrumpft am meisten', [['Die Wurzel unten dehnt sich beim Abkühlen', 'Beim Abkühlen schrumpft alles. Oben ist mehr Schweissgut, dort schrumpft es mehr.'], ['Die Schwerkraft zieht die Enden nach unten', 'Die Bleche liegen auf. Der Verzug kommt vom Schrumpfen.']]),
    ],
    tipps: () => ['Warmes Metall dehnt sich aus, beim Abkühlen schrumpft es.', 'Wo ist mehr Schweissgut: oben (breit) oder unten (schmal)?'],
    loesung: (p) => [
      `Bild ${'ABC'[p.r.indexOf('innen')]}: Die Enden heben sich zur Nahtseite hin (Winkelverzug).`,
      'Die V-Naht ist oben breit und unten schmal. Oben schrumpft mehr Schweissgut. Darum klappen die Bleche nach oben.',
      'Gegenmassnahmen: vorspannen oder vorbiegen, X-Naht (beidseitig, weniger Schweissgut), wenig Wärme (z. B. Laser).',
    ],
  }),
];
