// Kapitel «Elektrische Sicherheit» (Buchpaket P32, 11.12.2026).
// Quellen: Fachkunde Metall S. 502–506 (Überstrom-Schutzeinrichtungen, Fehler an elektrischen Anlagen,
// Schutzmassnahmen, IP-Schutzarten, Umgang mit Elektrogeräten), Tabellenbuch Metall S. 465–468
// (Schutzmassnahmen, Kennfarben der Sicherungen, Leitungsquerschnitte, IP-Code, Leiterfarben, Schutzklassen).
// Eigene Aufgaben und eigene Werte. Wenig Rechnen: Körperstrom, Berührungsspannung, FI-Differenzstrom, Sicherung wählen.
import { task, type Task } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import type { Fehlerart } from './bilder';

const sp = l, st = m;
const o3 = () => [mische(5), mische(5), mische(5)];

// ---- Rechnen (im Code, Test: tests/sicherheit-buch.test.ts) ----
/** Körperstrom in mA aus Berührungsspannung U_B (V) und Körperwiderstand R_K (Ω). */
export const koerperstrom = (UB: number, RK: number) => (1000 * UB) / RK;
/** Lebensgefährlich nach Fachkunde S. 503: über 50 mA. */
export const gefaehrlich = (IK_mA: number) => IK_mA > 50;
/** Berührungsspannung am Gehäuse, wenn der Fehlerstrom I_F über den Schutzleiter R_PE abfliesst. */
export const beruehrung = (IF: number, RPE: number) => IF * RPE;
/** Differenzstrom am FI in mA (Zu- und Rückleitung in A). */
export const differenz = (Izu: number, Irueck: number) => Math.round((Izu - Irueck) * 1000 * 1000) / 1000;
/** Strom aller Geräte an einem Stromkreis in A. */
export const strom = (P: number[], U = 230) => P.reduce((a, b) => a + b, 0) / U;

/** IP-Kennziffern in eigenen Worten (Fachkunde S. 505, Tabellenbuch S. 466). */
export const IP1 = [
  'kein besonderer Schutz',
  'Fremdkörper über 50 mm',
  'Fremdkörper über 12,5 mm',
  'Fremdkörper über 2,5 mm',
  'Fremdkörper über 1 mm',
  'staubgeschützt',
  'staubdicht',
];
export const IP2 = [
  'kein besonderer Schutz',
  'senkrecht fallende Tropfen',
  'Tropfen, Gerät 15° geneigt',
  'Sprühwasser bis 60°',
  'Spritzwasser aus allen Richtungen',
  'Strahlwasser aus allen Richtungen',
  'starker Wasserstrahl',
  'zeitweiliges Untertauchen',
  'dauerndes Untertauchen',
];

/** Wählt Falschantworten aus einer Liste: Nachbarn der richtigen zuerst. */
const nachbarn = (liste: string[], i: number, n: number) => {
  const r: string[] = [];
  for (let d = 1; r.length < n && d < liste.length; d++) {
    if (liste[i - d]) r.push(liste[i - d]);
    if (r.length < n && liste[i + d]) r.push(liste[i + d]);
  }
  return r;
};

const FEHLER_TEXT: Record<Fehlerart, string> = {
  kurz: 'Zwei Leiter, die beide unter Spannung stehen, berühren sich ohne Isolation.',
  erd: 'Ein Spannung führender Leiter berührt ein geerdetes Teil, z. B. ein Wasserrohr.',
  leiter: 'Eine schadhafte Brücke überbrückt den Schalter. Das Gerät lässt sich nicht mehr ausschalten.',
  koerper: 'Der Aussenleiter berührt im Gerät das Metallgehäuse.',
};
const FEHLER_WHY: Record<Fehlerart, string> = {
  kurz: 'Kurzschluss: Zwei Spannung führende Leiter berühren sich. Die Sicherung schaltet den grossen Kurzschlussstrom ab.',
  erd: 'Erdschluss: Ein Spannung führender Leiter hat Verbindung zur Erde oder zu geerdeten Teilen.',
  leiter: 'Leiterschluss: Der Schalter ist überbrückt. Man kann die Anlage nicht mehr abschalten.',
  koerper: 'Körperschluss: Das Gehäuse steht unter Spannung. Wer es berührt, kann Strom durch den Körper bekommen.',
};
const ARTEN: Fehlerart[] = ['kurz', 'erd', 'leiter', 'koerper'];
const fehlerWahl = (k: string, o: number[], art: Fehlerart) =>
  wahl(k, o, B.FEHLERNAME[art], ARTEN.filter((a) => a !== art).map((a) => [B.FEHLERNAME[a], FEHLER_WHY[a]] as [string, string]));

const REGELN = [
  'Freischalten',
  'Gegen Wiedereinschalten sichern',
  'Spannungsfreiheit feststellen',
  'Erden und Kurzschliessen',
  'Benachbarte Teile abdecken',
];
const REGEL_ERKL = [
  'Alle nicht geerdeten Leiter abschalten, Sicherungsautomaten aus, Verbotsschild anbringen.',
  'Sicherungen herausnehmen und mitnehmen, Schalter mit Vorhängeschloss abschliessen.',
  'Nur Elektrofachkraft mit geeignetem Messgerät oder Spannungsprüfer.',
  'Zuerst erden, dann kurzschliessen.',
  'Teile, die noch unter Spannung stehen, abdecken oder abschranken. Schutzhelm und Handschuhe.',
];

export const AUFGABEN: Task[] = [
  // ======================= Strom und Mensch =======================
  task({
    id: 'si1', karte: 'mensch', stufe: 1, familie: 'rechnen', title: 'Körperstrom berechnen',
    gen: () => ({ UB: pick([230, 120, 50, 24]), RK: pick([1000, 1500, 2000]), o: o3() }),
    draw: (p) => B.anlage({ fehler: 'koerper', mensch: true, pe: false, UB: true, IK: true, info: `U_B = ${p.UB} V · R_K = ${fmt(p.RK)} Ω` }),
    text: (p) => `Ein Gerät hat Körperschluss, der Schutzleiter ist unterbrochen. Eine Person berührt das Gehäuse. Am Körper liegt die Berührungsspannung ${sp('U_B = ' + p.UB + ' V')}. Annahme: Körperwiderstand R_K = ${fmt(p.RK)} Ω (Hand – Füsse). a) Wie gross ist der Körperstrom ${st('I_K')}? b) Ist das lebensgefährlich?`,
    asks: (p) => {
      const ik = koerperstrom(p.UB, p.RK);
      return [
        { k: 'a) I_K', unit: 'mA', v: ik },
        gefaehrlich(ik)
          ? wahl('b) Beurteilung', p.o[0], 'ja, über 50 mA', [['nein, unter 50 mA', `${fmt(ik)} mA ist mehr als 50 mA.`], ['nur bei Gleichspannung', 'Gerade Wechselstrom ist gefährlich. Die Grenze 50 mA gilt hier.']])
          : wahl('b) Beurteilung', p.o[0], 'nein, unter 50 mA', [['ja, über 50 mA', `${fmt(ik)} mA ist weniger als 50 mA. Spürbar ist er trotzdem.`], ['nur bei Gleichspannung', 'Die Grenze nach Buch ist 50 mA, egal welche Stromart hier.']]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.UB / p.RK, msg: 'Das ist der Strom in A. Gefragt ist mA: mal 1000.' }],
    tipps: () => ['Der Körper ist ein Widerstand. Es gilt das ohmsche Gesetz.', 'I_K = U_B : R_K', 'V : Ω = A, mal 1000 = mA. Lebensgefahr ab 50 mA.'],
    loesung: (p) => {
      const ik = koerperstrom(p.UB, p.RK);
      return [
        eq(`${st('I_K')} = ${sp('U_B')} : R_K = ${p.UB} V : ${fmt(p.RK)} Ω = ${fmt(ik / 1000, 3)} A = ${st(fmt(ik) + ' mA')}`),
        gefaehrlich(ik) ? `${fmt(ik)} mA > 50 mA: lebensgefährlich (Herzkammerflimmern, Atemstillstand möglich).` : `${fmt(ik)} mA < 50 mA: nach Buch nicht lebensgefährlich, aber spürbar und gefährlich (Schreck, Sturz, Verkrampfung).`,
        'Nasse Haut oder ein gut geerdeter Standort machen R_K kleiner. Dann steigt der Strom.',
      ];
    },
  }),

  task({
    id: 'si2', karte: 'mensch', stufe: 1, familie: 'bild', title: 'Grenzwerte nach Buch',
    gen: () => ({ o: o3() }),
    draw: () => B.wirkung({}),
    text: () => 'Das Buch nennt zwei Grenzwerte, ab denen es für den Menschen lebensgefährlich wird.',
    asks: (p) => [
      wahl('a) Strom durch den Körper über …', p.o[0], '50 mA', [['5 mA', 'Ab etwa 0,5 mA spürt man den Strom. 5 mA ist noch nicht die Lebensgefahr-Grenze.'], ['500 mA', 'Viel zu hoch. Schon ab 50 mA droht Herzkammerflimmern.'], ['5 A', 'Das ist ein Strom für Geräte, nicht für den Menschen.']]),
      wahl('b) Wechselspannung über …', p.o[1], '50 V', [['12 V', '12 V ist Kleinspannung (Spielzeug, Auto).'], ['230 V', '230 V ist gefährlich, aber die Grenze liegt tiefer.'], ['400 V', 'Die Grenze liegt viel tiefer.']]),
    ],
    tipps: () => ['Beide Grenzen haben dieselbe Zahl.', 'Ab dieser Wechselspannung braucht es Schutzmassnahmen.', '50 mA und 50 V.'],
    loesung: () => ['Ströme über <b>50 mA</b> und Wechselspannungen über <b>50 V</b> sind lebensgefährlich (Fachkunde S. 503).', 'Darum braucht jede Anlage über 50 V Wechselspannung bzw. 120 V Gleichspannung Schutzmassnahmen (Fachkunde S. 504).'],
  }),

  task({
    id: 'si3', karte: 'mensch', stufe: 2, familie: 'umgekehrt', title: 'Welche Spannung gibt 50 mA?',
    gen: () => ({ RK: pick([800, 1000, 1200, 1500, 2000]) }),
    draw: (p) => B.wirkung({ IK: 50 }),
    text: (p) => `Annahme: Körperwiderstand R_K = ${fmt(p.RK)} Ω. Ab welcher Berührungsspannung ${sp('U_B')} fliessen 50 mA durch den Körper?`,
    asks: (p) => [{ k: 'U_B', unit: 'V', v: 0.05 * p.RK }],
    fehler: (p) => [{ ask: 0, v: 50 * p.RK, msg: '50 mA sind 0,05 A, nicht 50 A.' }, { ask: 0, v: p.RK / 50, msg: 'Umgestellt falsch: U = I · R, nicht R : I.' }],
    tipps: () => ['Ohmsches Gesetz umstellen.', 'U_B = I_K · R_K', '50 mA = 0,05 A'],
    loesung: (p) => [eq(`${sp('U_B')} = ${st('I_K')} · R_K = 0,05 A · ${fmt(p.RK)} Ω = ${sp(fmt(0.05 * p.RK) + ' V')}`), 'Mit etwa 1000 Ω passen die beiden Buchgrenzen zusammen: 50 V : 1000 Ω = 50 mA.'],
  }),

  task({
    id: 'si4', karte: 'mensch', stufe: 2, familie: 'waswaere', title: 'Was wäre mit nassen Händen?',
    gen: () => ({ UB: pick([50, 120, 230]), RK: pick([2000, 3000]), nass: pick([500, 600, 800]) }),
    draw: (p) => B.anlage({ fehler: 'koerper', mensch: true, pe: false, UB: true, IK: true, info: `U_B = ${p.UB} V · trocken ${fmt(p.RK)} Ω · nass ${p.nass} Ω` }),
    text: (p) => `Gleiche Berührungsspannung ${sp('U_B = ' + p.UB + ' V')}. Annahme: Mit trockener Haut ist R_K = ${fmt(p.RK)} Ω, mit nassen Händen nur ${p.nass} Ω. Berechne ${st('I_K')} a) trocken, b) nass, c) wie viel Mal grösser ist der Strom nass?`,
    asks: (p) => [
      { k: 'a) I_K trocken', unit: 'mA', v: koerperstrom(p.UB, p.RK) },
      { k: 'b) I_K nass', unit: 'mA', v: koerperstrom(p.UB, p.nass) },
      { k: 'c) Faktor', unit: '', v: p.RK / p.nass },
    ],
    fehler: (p) => [{ ask: 2, v: p.nass / p.RK, msg: 'Umgekehrt: Der Strom wird grösser, der Faktor ist grösser als 1.' }],
    tipps: () => ['Zweimal I_K = U_B : R_K.', 'Kleinerer Widerstand, grösserer Strom.', 'Faktor = I_nass : I_trocken = R_trocken : R_nass'],
    loesung: (p) => [
      `a) ${eq(`${st('I_K')} = ${p.UB} V : ${fmt(p.RK)} Ω = ${st(fmt(koerperstrom(p.UB, p.RK)) + ' mA')}`)}`,
      `b) ${eq(`${st('I_K')} = ${p.UB} V : ${p.nass} Ω = ${st(fmt(koerperstrom(p.UB, p.nass)) + ' mA')}`)}`,
      `c) ${eq(`${fmt(p.RK)} : ${p.nass} = ${fmt(p.RK / p.nass)}`)}`,
      'Darum gelten in Nassräumen und im Freien strengere Regeln (FI-Schutzschalter vorgeschrieben).',
    ],
  }),

  task({
    id: 'si5', karte: 'mensch', stufe: 3, familie: 'kette', title: 'Schutzleiter teilt den Strom',
    gen: () => ({ IF: pick([20, 30, 40, 50]), RPE: pick([0.2, 0.4, 0.5, 0.8]), RK: 1000 }),
    draw: (p) => B.anlage({ fehler: 'koerper', mensch: true, UB: true, IK: true, info: `I_F = ${p.IF} A über PE · R_PE = ${fmt(p.RPE)} Ω · R_K = 1000 Ω` }),
    text: (p) => `Körperschluss, der Schutzleiter PE ist in Ordnung. Der Fehlerstrom ${st('I_F = ' + p.IF + ' A')} fliesst über den Schutzleiter mit R_PE = ${fmt(p.RPE)} Ω ab. Eine Person (R_K = 1000 Ω) berührt das Gehäuse. Vereinfachtes Modell, eigene Werte. Berechne a) die Berührungsspannung ${sp('U_B')} am Gehäuse, b) den Körperstrom ${st('I_K')}.`,
    asks: (p) => {
      const ub = beruehrung(p.IF, p.RPE);
      return [{ k: 'a) U_B', unit: 'V', v: ub }, { k: 'b) I_K', unit: 'mA', v: koerperstrom(ub, p.RK) }];
    },
    fehler: (p) => [{ ask: 1, v: koerperstrom(230, p.RK), msg: 'Das wäre ohne Schutzleiter. Mit PE liegt am Gehäuse nur U_B = I_F · R_PE.' }],
    tipps: () => ['Mensch und Schutzleiter liegen parallel zwischen Gehäuse und Erde.', 'U_B = I_F · R_PE (kleiner Widerstand, kleine Spannung).', 'Dann I_K = U_B : R_K.'],
    loesung: (p) => {
      const ub = beruehrung(p.IF, p.RPE);
      return [
        `a) ${eq(`${sp('U_B')} = ${st('I_F')} · R_PE = ${p.IF} A · ${fmt(p.RPE)} Ω = ${sp(fmt(ub) + ' V')}`)}`,
        `b) ${eq(`${st('I_K')} = ${sp('U_B')} : R_K = ${fmt(ub)} V : 1000 Ω = ${st(fmt(koerperstrom(ub, p.RK)) + ' mA')}`)}`,
        `Ohne Schutzleiter wären es 230 V und 230 mA. Der Schutzleiter mit seinem kleinen Widerstand nimmt den Grossteil des Stroms (Fachkunde S. 504). Zusätzlich löst die Sicherung oder der FI aus.`,
      ];
    },
  }),

  // ======================= Fehlerarten =======================
  task({
    id: 'si6', karte: 'fehler', stufe: 1, familie: 'bild', title: 'Fehlerstelle im Bild benennen',
    gen: () => ({ art: pick(ARTEN), o: o3() }),
    draw: (p) => B.anlage({ fehler: p.art }),
    text: () => 'Die rote Zickzack-Linie zeigt eine Fehlerstelle an der Anlage. Wie heisst dieser Fehler?',
    asks: (p) => [fehlerWahl('Fehler', p.o[0], p.art)],
    tipps: () => ['Welche zwei Teile verbindet die rote Linie?', 'L mit N, L mit Erde, über den Schalter oder L mit dem Gehäuse?', 'Kurzschluss, Erdschluss, Leiterschluss, Körperschluss.'],
    loesung: (p) => [FEHLER_WHY[p.art]],
    loesungsbild: (p) => B.anlage({ fehler: p.art, namen: true }),
  }),

  task({
    id: 'si7', karte: 'fehler', stufe: 1, familie: 'begruenden', title: 'Fehler aus der Beschreibung',
    gen: () => ({ art: pick(ARTEN), o: o3() }),
    draw: () => B.anlage({}),
    text: (p) => `${FEHLER_TEXT[p.art]} Wie heisst dieser Fehler?`,
    asks: (p) => [fehlerWahl('Fehler', p.o[0], p.art)],
    tipps: () => ['Alle vier Fehler entstehen durch schadhafte Isolation.', 'Schau, was mit was Verbindung bekommt.', 'Gehäuse = Körper, Erde = Erdschluss, zwei Leiter = Kurzschluss, Schalter überbrückt = Leiterschluss.'],
    loesung: (p) => [FEHLER_WHY[p.art]],
    loesungsbild: (p) => B.anlage({ fehler: p.art, namen: true }),
  }),

  task({
    id: 'si8', karte: 'fehler', stufe: 2, familie: 'waswaere', title: 'Körperschluss ohne Schutzleiter',
    gen: () => ({ o: o3() }),
    draw: () => B.anlage({ fehler: 'koerper', mensch: true, pe: false, IK: true }),
    text: () => 'Ein Gerät hat Körperschluss. Der Schutzleiter ist abgerissen. Eine Person fasst das Gehäuse an und hält mit der anderen Hand ein Heizungsrohr.',
    asks: (p) => [
      wahl('a) Was passiert?', p.o[0], 'Strom fliesst durch die Person', [['Die Sicherung schaltet sofort ab', 'Ohne Schutzleiter gibt es keinen grossen Fehlerstrom. Die Sicherung merkt nichts.'], ['Das Gerät schaltet sich selber ab', 'Das Gerät läuft normal weiter. Der Fehler ist nur am Gehäuse.'], ['Nichts, weil Rohre nicht leiten', 'Metallrohre leiten gut und sind geerdet.']]),
      wahl('b) Warum ist das Heizungsrohr schlimm?', p.o[1], 'Es ist gut geerdet', [['Es ist warm', 'Die Wärme spielt keine Rolle.'], ['Es ist lackiert', 'Lack isoliert kaum. Entscheidend ist die gute Verbindung zur Erde.'], ['Es ist aus Kunststoff', 'Ein Heizungsrohr ist meist aus Metall.']]),
    ],
    tipps: () => ['Der Fehlerstrom sucht einen Weg zur Erde.', 'Ohne PE bleibt nur der Mensch.', 'Gut geerdete Teile (Wasser-, Gas-, Heizleitung) machen den Strom gross.'],
    loesung: () => ['a) Das Gehäuse steht unter Spannung. Der einzige Weg zur Erde führt durch den Menschen.', 'b) Die Grösse des Stroms hängt vom Körperwiderstand und von der Erdverbindung ab. Ein Heizungsrohr ist sehr gut geerdet: gefährlich starker Strom (Fachkunde S. 503).'],
  }),

  task({
    id: 'si9', karte: 'fehler', stufe: 2, familie: 'fehler', title: 'Fehler finden: «Körperschluss ist harmlos»',
    gen: () => ({ o: o3() }),
    draw: () => B.anlage({ fehler: 'koerper', mensch: true, pe: false }),
    text: () => 'Lena sagt: «Bei einem Körperschluss brennt doch immer die Sicherung durch. Also kann nichts passieren.» Was ist falsch?',
    asks: (p) => [wahl('Fehler', p.o[0], 'Ohne Schutzleiter bleibt der Strom klein', [['Sicherungen lösen nur bei Gleichstrom aus', 'Sicherungen lösen bei jeder Stromart aus, wenn der Strom zu gross ist.'], ['Körperschluss gibt es nur bei Drehstrom', 'Körperschluss gibt es bei jeder Stromart.'], ['Die Sicherung sitzt im Gerät, nicht im Netz', 'Die Sicherung sitzt in der Zuleitung (Verteilung), nicht im Gehäuse.']])],
    tipps: () => ['Wann löst eine Sicherung aus?', 'Nur bei zu grossem Strom.', 'Fehlt der Schutzleiter, ist der Fehlerstrom klein, das Gehäuse bleibt unter Spannung.'],
    loesung: () => ['Die Sicherung löst nur aus, wenn ein grosser Strom fliesst. Mit Schutzleiter fliesst der Fehlerstrom über PE: Die Sicherung löst aus.', 'Ohne Schutzleiter (oder mit schlechter Erdung) bleibt der Strom klein. Das Gehäuse bleibt unter Spannung, bis jemand es berührt. Darum: Schutzleiter prüfen und FI-Schutzschalter.'],
  }),

  // ======================= Überstrom-Schutzeinrichtungen =======================
  task({
    id: 'si10', karte: 'sicherung', stufe: 1, familie: 'bild', title: 'Kennfarbe der Schmelzsicherung',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), richtung: pick(['farbe', 'strom'] as const), o: o3() }),
    draw: (p) => (p.richtung === 'farbe' ? B.sicherung({ In: B.KENNFARBE[p.i].In }) : B.sicherung({ In: B.KENNFARBE[p.i].In, zeigeStrom: true, zeigeFarbe: false })),
    text: (p) => (p.richtung === 'farbe'
      ? `Der Kennmelder des Schmelzeinsatzes ist <b>${B.KENNFARBE[p.i].farbe}</b>. Welcher Nennstrom steht darauf? (Tabellenbuch, Leitungsschutzsicherungen)`
      : `Ein Schmelzeinsatz hat den Nennstrom <b>${B.KENNFARBE[p.i].In} A</b>. Welche Kennfarbe hat sein Kennmelder?`),
    asks: (p) => {
      const k = B.KENNFARBE[p.i];
      const andere = B.KENNFARBE.filter((_, j) => j !== p.i).sort((a, b) => Math.abs(a.In - k.In) - Math.abs(b.In - k.In)).slice(0, 3);
      return p.richtung === 'farbe'
        ? [wahl('Nennstrom', p.o[0], `${k.In} A`, andere.map((a) => [`${a.In} A`, `${a.In} A hat die Kennfarbe ${a.farbe}.`] as [string, string]))]
        : [wahl('Kennfarbe', p.o[0], k.farbe, andere.map((a) => [a.farbe, `${a.farbe} gehört zu ${a.In} A.`] as [string, string]))];
    },
    tipps: () => ['Tabellenbuch: Leitungsschutzsicherungen, Spalte Kennfarbe.', 'Die Reihe beginnt bei 10 A rot.', '10 rot, 16 grau, 20 blau, 25 gelb, 35 schwarz, 50 weiss.'],
    loesung: (p) => [`${B.KENNFARBE[p.i].In} A = ${B.KENNFARBE[p.i].farbe}.`, 'Merkhilfe für die Reihe: 10 rot, 16 grau, 20 blau, 25 gelb, 35 schwarz, 50 weiss.', 'Der Fusskontakt ist für grössere Ströme dicker. Darum passt ein grosser Einsatz nicht in den Sockel eines kleinen.'],
  }),

  task({
    id: 'si11', karte: 'sicherung', stufe: 2, familie: 'rechnen', title: 'Löst die Sicherung aus?',
    gen: () => {
      const g = pick([
        [['Wasserkocher', 2000], ['Toaster', 900]],
        [['Heizlüfter', 2000], ['Bohrmaschine', 800]],
        [['Kreissäge', 1800], ['Staubsauger', 1200], ['Lampe', 60]],
        [['Mikrowelle', 1200], ['Kaffeemaschine', 1400]],
        [['Lötstation', 80], ['Bohrmaschine', 600], ['Lampe', 100]],
      ] as [string, number][][]);
      return { g, In: pick([10, 16, 20]), o: o3() };
    },
    draw: (p) => B.sicherung({ In: p.In, zeigeStrom: true }),
    text: (p) => `An einem Stromkreis mit 230 V und einer ${p.In}-A-Sicherung laufen gleichzeitig: ${p.g.map(([n, w]) => `${n} ${fmt(w)} W`).join(', ')}. a) Wie gross ist der Strom ${st('I')}? b) Hält die Sicherung auf Dauer?`,
    asks: (p) => {
      const I = strom(p.g.map((x) => x[1]));
      return [
        { k: 'a) I', unit: 'A', v: I },
        I <= p.In
          ? wahl('b) Sicherung', p.o[0], 'hält, Strom unter Nennstrom', [['löst aus, Strom zu gross', `${fmt(I)} A ist kleiner als ${p.In} A.`], ['löst aus wegen Kurzschluss', 'Es gibt keinen Kurzschluss, nur normale Geräte.']])
          : wahl('b) Sicherung', p.o[0], 'löst aus, Strom zu gross', [['hält, Strom unter Nennstrom', `${fmt(I)} A ist grösser als ${p.In} A: Überlast.`], ['löst aus wegen Kurzschluss', 'Kein Kurzschluss, sondern Überlast: zu viele Geräte.']]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.g.reduce((a, x) => a + x[1], 0), msg: 'Das ist die Leistung in W. Strom: I = P : U.' }],
    tipps: () => ['Parallel am Netz: Die Leistungen addieren sich.', 'I = P : U', 'Vergleiche I mit dem Nennstrom der Sicherung.'],
    loesung: (p) => {
      const P = p.g.reduce((a, x) => a + x[1], 0), I = strom(p.g.map((x) => x[1]));
      return [
        eq(`P = ${p.g.map((x) => fmt(x[1])).join(' + ')} = ${fmt(P)} W`),
        `a) ${eq(`${st('I')} = P : ${sp('U')} = ${fmt(P)} W : 230 V = ${st(fmt(I) + ' A')}`)}`,
        I <= p.In ? `b) ${fmt(I)} A ≤ ${p.In} A: Die Sicherung hält.` : `b) ${fmt(I)} A > ${p.In} A: Überlast. Die Sicherung (bzw. das Bimetall im LS-Schalter) löst nach einer Weile aus.`,
      ];
    },
  }),

  task({
    id: 'si12', karte: 'sicherung', stufe: 1, familie: 'bild', title: 'LS-Schalter: zwei Auslöser',
    gen: () => ({ fall: pick(['kurz', 'ueber'] as const), o: o3() }),
    draw: () => B.lsSchalter({}),
    text: (p) => (p.fall === 'kurz'
      ? 'Im Kabel einer Lampe entsteht ein <b>Kurzschluss</b>. Welcher Teil des Leitungsschutzschalters unterbricht den Stromkreis?'
      : 'An einer Steckdosenleiste hängen zu viele Geräte: <b>Überlast</b> über längere Zeit. Welcher Teil des Leitungsschutzschalters unterbricht den Stromkreis?'),
    asks: (p) => [p.fall === 'kurz'
      ? wahl('Auslöser', p.o[0], 'die Spule, sofort', [['das Bimetall, sofort', 'Das Bimetall muss sich zuerst erwärmen. Das dauert.'], ['das Bimetall, verzögert', 'Das Bimetall ist für Überlast. Beim Kurzschluss ist die Spule schneller.'], ['die Spule, verzögert', 'Die Spule wirkt magnetisch und damit sofort.']])
      : wahl('Auslöser', p.o[0], 'das Bimetall, verzögert', [['die Spule, sofort', 'Die Spule reagiert auf sehr hohe Ströme (Kurzschluss).'], ['das Bimetall, sofort', 'Das Bimetall braucht Zeit, bis es warm wird.'], ['die Spule, verzögert', 'Die Spule wirkt sofort, nicht verzögert.']])],
    tipps: () => ['Der LS-Schalter hat einen Sofort- und einen Langzeit-Auslöser.', 'Bimetall = Wärme = braucht Zeit. Spule = Magnet = sofort.', 'Kurzschluss: sehr grosser Strom. Überlast: etwas zu grosser Strom, lange.'],
    loesung: (p) => [p.fall === 'kurz' ? 'Kurzschluss: Der sehr grosse Strom macht die Spule zum starken Magneten. Sie schlägt den Kontakt sofort auf.' : 'Überlast: Der Strom erwärmt das Bimetall. Es biegt sich langsam und löst den Kontakt aus.', 'Motorschutzschalter arbeiten gleich: thermischer Auslöser für lange Überlast, elektromagnetischer für kurze, hohe Ströme (Fachkunde S. 502).'],
    loesungsbild: (p) => B.lsSchalter({ hervor: p.fall === 'kurz' ? 'spule' : 'bimetall' }),
  }),

  task({
    id: 'si13', karte: 'sicherung', stufe: 2, familie: 'begruenden', title: 'Feinsicherung: flink oder träge?',
    gen: () => ({ fall: pick(['motor', 'mess'] as const), o: o3() }),
    draw: (p) => B.feinsicherung({ kennung: '?' }),
    loesungsbild: (p) => B.feinsicherung({ kennung: p.fall === 'motor' ? 'T' : 'FF' }),
    text: (p) => (p.fall === 'motor'
      ? 'Ein kleiner Motor in einem Gerät braucht beim Einschalten kurz einen viel grösseren Strom (Anlaufstrom). Welche Feinsicherung passt?'
      : 'Ein empfindliches Messgerät soll schon bei kurzem Überstrom geschützt sein. Welche Feinsicherung passt?'),
    asks: (p) => [p.fall === 'motor'
      ? wahl('Feinsicherung', p.o[0], 'träge (T)', [['flink (F)', 'Flink löst schon beim kurzen Anlaufstrom aus.'], ['superflink (FF)', 'Noch schneller als flink. Würde bei jedem Einschalten auslösen.'], ['mittelträge (M)', 'Liegt dazwischen. Für hohe Anlaufströme nimmt man träge.']])
      : wahl('Feinsicherung', p.o[0], 'superflink (FF)', [['träge (T)', 'Träge lässt kurze Überströme durch. Das Messgerät wäre schon kaputt.'], ['superträge (TT)', 'Die langsamste Sorte. Passt nicht.'], ['mittelträge (M)', 'Zu langsam für empfindliche Elektronik.']])],
    tipps: () => ['Auslöseverhalten von schnell bis langsam: FF, F, M, T, TT.', 'Kurzer hoher Strom beim Einschalten: Die Sicherung soll warten.', 'Empfindliche Elektronik: Die Sicherung soll sofort auslösen.'],
    loesung: (p) => [p.fall === 'motor' ? 'Träge (T): Sie lässt den kurzen Anlaufstrom durch und löst erst bei länger dauerndem Überstrom aus.' : 'Superflink (FF): Sie schmilzt schon bei kurzem Überstrom.', 'Reihe nach Fachkunde S. 502: superflink FF, flink F, mittelträge M, träge T, superträge TT. Beim Ersetzen immer dieselbe Sorte und denselben Strom einsetzen.'],
  }),

  task({
    id: 'si14', karte: 'sicherung', stufe: 2, familie: 'fehler', title: 'Fehler finden: Sicherung «verbessert»',
    gen: () => ({ fall: pick(['gross', 'flick'] as const), o: o3() }),
    draw: (p) => (p.fall === 'gross' ? B.sicherung({ In: 25, zeigeStrom: true }) : B.feinsicherung({ kennung: 'F' })),
    text: (p) => (p.fall === 'gross'
      ? 'Die 10-A-Sicherung der Werkstatt löst immer wieder aus. Max schraubt einen grösseren Einsatz (25 A) ein, «damit Ruhe ist». Was ist das Problem?'
      : 'Die Feinsicherung eines Ladegeräts ist durchgebrannt. Max überbrückt sie mit einem Stück Draht. Was ist das Problem?'),
    asks: (p) => [p.fall === 'gross'
      ? wahl('Problem', p.o[0], 'Die Leitung wird nicht mehr geschützt', [['Die Lampen leuchten dann heller', 'Die Spannung bleibt 230 V. Die Helligkeit ändert sich nicht.'], ['Grössere Einsätze gehen schneller kaputt', 'Das ist nicht das Problem. Es geht um Brandgefahr.'], ['Der FI-Schalter löst dann dauernd aus', 'Der FI misst den Differenzstrom, nicht den Nennstrom.']])
      : wahl('Problem', p.o[0], 'Bei Überstrom unterbricht nichts mehr', [['Der Draht hat zu viel Widerstand', 'Ein Draht hat sehr wenig Widerstand. Genau darum schützt er nicht.'], ['Das Gerät lädt dann langsamer', 'Das Laden ändert sich nicht. Es fehlt der Schutz.'], ['Der Draht wird zum Schmelzleiter', 'Ein dicker Draht schmilzt erst bei sehr hohem Strom. Vorher brennt das Gerät.']])],
    tipps: () => ['Wofür ist die Sicherung da?', 'Sie schützt Leitung und Gerät vor Überlast und Kurzschluss.', 'Sicherungen nie flicken oder überbrücken, immer den vorgeschriebenen Nennstrom einsetzen.'],
    loesung: (p) => [p.fall === 'gross' ? 'Die Leitung ist für 10 A gebaut (z. B. 1,5 mm²). Mit 25 A kann sie überhitzen: Brandgefahr. Die Ursache (zu viele Geräte oder ein Defekt) muss gesucht werden.' : 'Ein Draht unterbricht bei Überstrom nicht. Das Gerät kann überhitzen und brennen.', 'Regel (Fachkunde S. 502): Sicherungen dürfen nicht geflickt oder überbrückt werden. Beim Wechseln den Nennstrom des Herstellers nehmen. Bei Schraubsicherungen verhindert der dickere Fusskontakt grosser Einsätze das Verwechseln.'],
  }),

  task({
    id: 'si15', karte: 'sicherung', stufe: 3, familie: 'begruenden', title: 'Leitungsquerschnitt nachschlagen',
    src: 'nach Tabellenbuch S. 465',
    gen: () => ({ fall: pick(['A1', 'C'] as const), o: o3() }),
    draw: () => B.sicherung({ In: 16, zeigeStrom: true }),
    text: (p) => (p.fall === 'A1'
      ? 'Ein Stromkreis mit 16-A-Sicherung. Die Kupferleitung (2 belastete Adern) liegt als Aderleitung im Installationsrohr in einer <b>wärmegedämmten Wand</b> (Verlegeart A1). Welchen Mindestquerschnitt verlangt das Tabellenbuch?'
      : 'Ein Stromkreis mit 16-A-Sicherung. Die mehradrige Kupferleitung (2 belastete Adern) ist <b>direkt auf der Wand</b> verlegt (Verlegeart C). Welchen Mindestquerschnitt verlangt das Tabellenbuch?'),
    asks: (p) => [p.fall === 'A1'
      ? wahl('Mindestquerschnitt', p.o[0], '2,5 mm²', [['1,5 mm²', 'In der gedämmten Wand kann die Leitung die Wärme schlecht abgeben. 1,5 mm² reicht nur bis 10 A.'], ['4 mm²', '4 mm² braucht es bei A1 erst ab 20 A.'], ['6 mm²', 'Zu gross für 16 A.']])
      : wahl('Mindestquerschnitt', p.o[0], '1,5 mm²', [['2,5 mm²', 'Auf der Wand wird die Wärme gut abgegeben. 1,5 mm² reicht bei Verlegeart C für 16 A.'], ['4 mm²', 'Viel zu gross für 16 A auf der Wand.'], ['1,0 mm²', '1,0 mm² steht in der Tabelle nicht. Der kleinste Wert ist 1,5 mm².']])],
    tipps: () => ['Tabellenbuch: Leitungsschutzsicherungen und Leitungsquerschnitte.', 'Zeile 16 A, Spalte Verlegeart, 2 belastete Adern.', 'Schlechte Kühlung (gedämmte Wand) braucht einen grösseren Querschnitt.'],
    loesung: (p) => [p.fall === 'A1' ? 'Zeile 16 A (grau), Verlegeart A1, 2 Adern: 2,5 mm².' : 'Zeile 16 A (grau), Verlegeart C, 2 Adern: 1,5 mm².', 'Je schlechter die Leitung ihre Wärme abgeben kann, desto grösser muss der Querschnitt sein. Die Sicherung schützt die Leitung vor Überhitzung.'],
  }),

  // ======================= Schutzmassnahmen und Schutzklassen =======================
  task({
    id: 'si16', karte: 'schutz', stufe: 1, familie: 'bild', title: 'Zeichen der Schutzklasse',
    gen: () => ({ k: pick([1, 2, 3] as const), o: o3() }),
    draw: (p) => B.schutzklassen({ nur: p.k }),
    text: () => 'Dieses Zeichen steht auf dem Typenschild eines Geräts. Welche Schutzklasse und welche Schutzmassnahme?',
    asks: (p) => {
      const N = ['Schutzklasse I, Schutzleiter', 'Schutzklasse II, Schutzisolierung', 'Schutzklasse III, Schutzkleinspannung'];
      const W = ['Zeichen: Kreis mit Erdungszeichen. Das Gehäuse ist am Schutzleiter.', 'Zeichen: zwei Quadrate ineinander. Doppelte oder verstärkte Isolierung, kein Schutzleiter.', 'Zeichen: Raute mit III. Kleine, ungefährliche Spannung.'];
      return [wahl('Schutzklasse', p.o[0], N[p.k - 1], [0, 1, 2].filter((i) => i !== p.k - 1).map((i) => [N[i], W[i]] as [string, string]).concat([['Schutzklasse 0, Schutztrennung', 'Schutztrennung ist eine Schutzmassnahme mit Transformator, keine Schutzklasse mit eigenem Zeichen.']]))];
    },
    tipps: () => ['Drei Zeichen: Erdung, zwei Quadrate, Raute.', 'Erdungszeichen = Schutzleiter.', 'I Schutzleiter, II Schutzisolierung, III Schutzkleinspannung.'],
    loesung: (p) => [['Schutzklasse I: Schutzleiter. Geräte mit Metallgehäuse, z. B. Elektromotoren.', 'Schutzklasse II: Schutzisolierung. Kein Anschluss für den Schutzleiter. Z. B. Handbohrmaschine mit Kunststoffgehäuse.', 'Schutzklasse III: Schutzkleinspannung bis AC 50 V bzw. DC 120 V. Z. B. Akku-Geräte, Kleingeräte am Sicherheitstrafo.'][p.k - 1]],
    loesungsbild: () => B.schutzklassen({}),
  }),

  task({
    id: 'si17', karte: 'schutz', stufe: 1, familie: 'begruenden', title: 'Welche Schutzklasse hat das Gerät?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), o: o3() }),
    draw: () => B.schutzklassen({ namen: false }),
    text: (p) => {
      const G = ['Drehstrommotor mit Graugussgehäuse und gelb-grünem Leiter im Klemmkasten', 'Handbohrmaschine mit Kunststoffgehäuse und zweiadrigem Kabel ohne Schutzleiter', 'Kleiner Ventilator, der an einem Sicherheitstransformator mit 12 V läuft', 'Standbohrmaschine mit Metallständer und Schukostecker', 'Netzbetriebener Rasierapparat, alle Metallteile isoliert', 'Klingelanlage mit 8 V aus einem Klingeltrafo'];
      return `${G[p.i]}. Welche Schutzklasse passt?`;
    },
    asks: (p) => {
      const k = [1, 2, 3, 1, 2, 3][p.i];
      const N = ['Schutzklasse I', 'Schutzklasse II', 'Schutzklasse III'];
      const W = ['Schutzklasse I hat einen Schutzleiter am Metallgehäuse.', 'Schutzklasse II ist schutzisoliert und hat keinen Schutzleiter.', 'Schutzklasse III arbeitet mit Kleinspannung bis AC 50 V.'];
      return [wahl('Schutzklasse', p.o[0], N[k - 1], [0, 1, 2].filter((i) => i !== k - 1).map((i) => [N[i], W[i]] as [string, string]))];
    },
    tipps: () => ['Hat es einen Schutzleiter (gelb-grün, Schukostecker)?', 'Ist alles isoliert, ohne Schutzleiter?', 'Läuft es mit Kleinspannung?'],
    loesung: (p) => [['Metallgehäuse mit Schutzleiter: Schutzklasse I.', 'Kunststoffgehäuse, kein Schutzleiter: Schutzklasse II (Schutzisolierung).', '12 V vom Sicherheitstrafo: Schutzklasse III (Schutzkleinspannung).', 'Metallständer, Schukostecker mit Schutzkontakt: Schutzklasse I.', 'Alle Metallteile isoliert: Schutzklasse II (Fachkunde nennt Rasierapparate als Beispiel).', '8 V: Schutzkleinspannung, Schutzklasse III. Klingelanlagen höchstens 25 V.'][p.i]],
    loesungsbild: () => B.schutzklassen({}),
  }),

  task({
    id: 'si18', karte: 'schutz', stufe: 2, familie: 'rechnen', title: 'FI-Schutzschalter: Differenzstrom',
    gen: () => {
      const Izu = pick([2.5, 4, 6.5, 8, 10]);
      const d = pick([5, 12, 18, 35, 60, 120]); // mA
      return { Izu, Ir: Math.round((Izu - d / 1000) * 1000) / 1000, o: o3() };
    },
    draw: (p) => B.fiSchalter({ Izu: `${fmt(p.Izu, 3)} A`, Irueck: `${fmt(p.Ir, 3)} A`, fehler: true }),
    text: (p) => `Am FI-Schutzschalter (Bemessungsfehlerstrom 30 mA) misst man in der Zuleitung L ${st(fmt(p.Izu, 3) + ' A')} und in der Rückleitung N ${st(fmt(p.Ir, 3) + ' A')}. a) Wie gross ist der Differenzstrom ${st('ΔI')} in mA? b) Löst der FI aus?`,
    asks: (p) => {
      const d = differenz(p.Izu, p.Ir);
      return [
        { k: 'a) ΔI', unit: 'mA', v: d },
        d >= 30
          ? wahl('b) FI', p.o[0], 'löst aus, ΔI ab 30 mA', [['löst nicht aus, ΔI zu klein', `${fmt(d)} mA ist mehr als 30 mA.`], ['löst nur bei Kurzschluss aus', 'Der FI misst den Unterschied, nicht die Grösse des Stroms.']])
          : wahl('b) FI', p.o[0], 'löst nicht aus, ΔI zu klein', [['löst aus, ΔI ab 30 mA', `${fmt(d)} mA ist weniger als 30 mA.`], ['löst nur bei Kurzschluss aus', 'Der FI misst den Unterschied zwischen Hin- und Rückstrom.']]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.Izu - p.Ir, msg: 'Das ist der Unterschied in A. In mA: mal 1000.' }],
    tipps: () => ['Im Normalfall ist der Strom in L und N gleich gross.', 'ΔI = I_zu − I_rück', 'Der Rest fliesst über Erde ab (Fehlerstrom). Ab 30 mA schaltet der FI ab.'],
    loesung: (p) => {
      const d = differenz(p.Izu, p.Ir);
      return [
        `a) ${eq(`${st('ΔI')} = ${fmt(p.Izu, 3)} A − ${fmt(p.Ir, 3)} A = ${fmt(d / 1000, 3)} A = ${st(fmt(d) + ' mA')}`)}`,
        d >= 30 ? `b) ${fmt(d)} mA ≥ 30 mA: Der FI schaltet innerhalb von 0,2 s ab.` : `b) ${fmt(d)} mA < 30 mA: Der FI bleibt ein. Ein kleiner Ableitstrom ist normal.`,
        'Mit der Prüftaste T simuliert man einen Fehlerstrom. Der FI muss dann auslösen.',
      ];
    },
  }),

  task({
    id: 'si19', karte: 'schutz', stufe: 2, familie: 'begruenden', title: 'Welche Schutzmassnahme passt?',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: o3() }),
    draw: (p) => (p.i === 2 ? B.fiSchalter({}) : B.schutzklassen({})),
    text: (p) => [
      'Auf der Baustelle arbeitet ein Betonrüttler im nassen Beton. Zwischen Netz und Gerät schaltet man einen Transformator, an dem nur dieses eine Gerät hängt. Wie heisst diese Schutzmassnahme?',
      'Bei einer Bohrmaschine sind Gehäuse und Schalter isoliert. Ein Kunststoffzahnrad trennt die Bohrspindel elektrisch vom Motor. Wie heisst diese Schutzmassnahme?',
      'Im Badezimmer und im Garten müssen die Steckdosen zusätzlich so geschützt sein, dass schon ein kleiner Fehlerstrom abschaltet. Was baut man ein?',
      'Ein Schweissgerät für Arbeiten in einem engen Kessel darf höchstens 50 V führen. Wie heisst diese Schutzmassnahme?',
    ][p.i],
    asks: (p) => {
      const N = ['Schutztrennung', 'Schutzisolierung', 'FI-Schutzschalter', 'Kleinspannung'];
      const W = ['Schutztrennung: Transformator, nur ein Verbraucher pro Ausgang.', 'Schutzisolierung: alle Metallteile, die Spannung bekommen könnten, sind isoliert.', 'FI-Schutzschalter: misst den Unterschied zwischen Hin- und Rückstrom.', 'Kleinspannung: so tiefe Spannung, dass Berühren ungefährlich ist.'];
      return [wahl('Schutzmassnahme', p.o[0], N[p.i], [0, 1, 2, 3].filter((j) => j !== p.i).map((j) => [N[j], W[j]] as [string, string]))];
    },
    tipps: () => ['Transformator mit einem Gerät, alles isoliert, Differenzstrom messen oder kleine Spannung?', 'Lies im Text das Schlüsselwort.', 'Schutztrennung, Schutzisolierung, FI-Schutzschalter, Kleinspannung.'],
    loesung: (p) => [[
      'Schutztrennung (Fachkunde S. 504): Der Transformator trennt das Gerät vom Netz. An seinem Ausgang darf nur ein Verbraucher hängen. Beispiele: Betonrüttler, Nassschleifmaschine, Rasiersteckdose.',
      'Schutzisolierung (Schutzklasse II): Alle Metallteile sind zusätzlich isoliert. Kein Schutzleiter nötig.',
      'FI-Schutzschalter: Für Nassräume und Aussenanlagen vorgeschrieben. Er schaltet bei Fehlerstrom innerhalb von 0,2 s ab.',
      'Kleinspannung: Schweissgeräte in Kesseln und engen Räumen höchstens 50 V, Klingelanlagen und Spielzeug höchstens 25 V.',
    ][p.i]],
  }),

  task({
    id: 'si20', karte: 'schutz', stufe: 1, familie: 'bild', title: 'Farbe der Leiter',
    gen: () => ({ fall: pick(['PE', 'N'] as const), o: o3() }),
    draw: () => B.kabel({}),
    loesungsbild: () => B.kabel({ farbig: true }),
    text: (p) => (p.fall === 'PE' ? 'Welche Farbe hat der Schutzleiter PE in Kabeln und Leitungen?' : 'Welche Farbe hat der Neutralleiter N?'),
    asks: (p) => [p.fall === 'PE'
      ? wahl('Farbe', p.o[0], 'grün-gelb', [['hellblau', 'Hellblau ist der Neutralleiter N.'], ['schwarz', 'Schwarz (oder braun) ist ein Aussenleiter L.'], ['grau', 'Grau ist ein Aussenleiter.']])
      : wahl('Farbe', p.o[0], 'hellblau', [['grün-gelb', 'Grün-gelb ist nur für den Schutzleiter PE (und PEN).'], ['schwarz', 'Schwarz ist ein Aussenleiter.'], ['braun', 'Braun ist ein Aussenleiter.']])],
    tipps: () => ['Tabellenbuch: Kennzeichnung von Leitern.', 'Der Schutzleiter hat als einziger zwei Farben.', 'L schwarz/braun, N hellblau, PE grün-gelb.'],
    loesung: () => ['Aussenleiter L1, L2, L3: schwarz empfohlen, zur Unterscheidung braun. Neutralleiter N: hellblau. Schutzleiter PE: grün-gelb (Tabellenbuch S. 468).', 'Grün-gelb darf für nichts anderes verwendet werden. Der PEN-Leiter ist grün-gelb und an den Enden zusätzlich hellblau markiert.'],
  }),

  task({
    id: 'si21', karte: 'schutz', stufe: 3, familie: 'fehler', title: 'Fehler finden: Verlängerung ohne Schutzleiter',
    gen: () => ({ o: o3() }),
    draw: () => B.anlage({ fehler: 'koerper', pe: false, mensch: true }),
    text: () => 'Tim braucht für die Standbohrmaschine (Metallgehäuse, Schukostecker) eine Verlängerung. Er baut sie aus einem alten zweiadrigen Kabel und einer Kupplung. «Die Maschine läuft ja», sagt er. Was ist gefährlich?',
    asks: (p) => [wahl('Gefahr', p.o[0], 'Das Gehäuse hat keinen Schutzleiter mehr', [['Die Maschine bekommt zu wenig Spannung', 'Die Spannung bleibt gleich. Die Maschine läuft normal.'], ['Die Sicherung löst bei jedem Start aus', 'Die Sicherung merkt davon nichts.'], ['Das Kabel hat zu viele Adern für Schuko', 'Es fehlt eine Ader, nämlich der Schutzleiter.']])],
    tipps: () => ['Wie viele Adern braucht ein Gerät der Schutzklasse I?', 'Zu- und Rückleitung und den Schutzleiter.', 'Bei Körperschluss bleibt das Gehäuse sonst unter Spannung.'],
    loesung: () => ['Ein Gerät der Schutzklasse I braucht drei Adern: L, N und den gelb-grünen Schutzleiter. Mit zwei Adern ist das Metallgehäuse nicht mehr geerdet.', 'Bei einem Körperschluss löst dann nichts aus. Wer die Maschine anfasst, bekommt den Strom. Ausserdem: Leitungen dürfen nicht geflickt oder selbst verlängert werden (Fachkunde S. 506).'],
  }),

  task({
    id: 'si22', karte: 'schutz', stufe: 2, familie: 'umgekehrt', title: 'Kleinspannung erlaubt?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), o: o3() }),
    draw: () => B.schutzklassen({ nur: 3 }),
    text: (p) => {
      const F = ['Spielzeugeisenbahn mit 18 V', 'Spielzeugroboter mit 36 V', 'Klingelanlage mit 12 V', 'Schweissgerät im Kessel mit 42 V', 'Schweissgerät im Kessel mit 65 V', 'Klingelanlage mit 40 V'];
      return `${F[p.i]}. Ist diese Spannung nach Buch erlaubt?`;
    },
    asks: (p) => {
      const ok = [true, false, true, true, false, false][p.i];
      const grenze = [25, 25, 25, 50, 50, 25][p.i];
      return [ok
        ? wahl('Beurteilung', p.o[0], `ja, unter ${grenze} V`, [[`nein, über ${grenze} V`, 'Lies die Spannung im Text nochmals.'], [`nein, nur bis ${grenze === 25 ? 12 : 24} V`, `Die Grenze ist ${grenze} V.`]])
        : wahl('Beurteilung', p.o[0], `nein, über ${grenze} V`, [[`ja, unter ${grenze} V`, 'Die Spannung im Text ist höher.'], [`ja, bis ${grenze === 25 ? 50 : 120} V`, `Für diese Anwendung gilt ${grenze} V.`]])];
    },
    tipps: () => ['Zwei Grenzen im Buch.', 'Spielzeug und Klingel: höchstens 25 V.', 'Schweissen in Kesseln und engen Räumen: höchstens 50 V.'],
    loesung: (p) => [[
      '18 V ≤ 25 V: erlaubt für Spielzeug.', '36 V > 25 V: für Spielzeug nicht erlaubt.', '12 V ≤ 25 V: erlaubt für Klingelanlagen.',
      '42 V ≤ 50 V: erlaubt für Schweissen in Kesseln.', '65 V > 50 V: im Kessel nicht erlaubt.', '40 V > 25 V: für Klingelanlagen nicht erlaubt.',
    ][p.i], 'Schutzklasse III allgemein: Kleingeräte bis AC 50 V oder DC 120 V (Fachkunde S. 504).'],
  }),

  // ======================= IP-Schutzarten =======================
  task({
    id: 'si23', karte: 'ip', stufe: 1, familie: 'bild', title: 'IP-Code lesen',
    gen: () => ({ a: pick([2, 3, 4, 5, 6]), b: pick([0, 1, 3, 4, 5, 7, 8]), o: o3() }),
    draw: (p) => B.ipSchild({ code: `IP${p.a}${p.b}` }),
    text: (p) => `Auf dem Typenschild steht <b>IP${p.a}${p.b}</b>. Was bedeuten die zwei Kennziffern?`,
    asks: (p) => [
      wahl(`a) 1. Ziffer ${p.a}`, p.o[0], IP1[p.a], nachbarn(IP1, p.a, 3).map((t) => [t, `Das ist die 1. Kennziffer ${IP1.indexOf(t)}.`] as [string, string])),
      wahl(`b) 2. Ziffer ${p.b}`, p.o[1], IP2[p.b], nachbarn(IP2, p.b, 3).map((t) => [t, `Das ist die 2. Kennziffer ${IP2.indexOf(t)}.`] as [string, string])),
    ],
    tipps: () => ['IP = International Protection.', '1. Ziffer: Berührung und Fremdkörper (0 bis 6). 2. Ziffer: Wasser (0 bis 8).', 'Je grösser die Ziffer, desto besser der Schutz.'],
    loesung: (p) => [`IP${p.a}${p.b}: 1. Ziffer ${p.a} = ${IP1[p.a]}, 2. Ziffer ${p.b} = ${IP2[p.b]}.`, 'Beispiel aus der Fachkunde: IP44 = Fremdkörper über 1 mm und Spritzwasser aus allen Richtungen. Bei Ziffer 2 nennt die Fachkunde 12 mm, das Tabellenbuch 12,5 mm (Finger).'],
  }),

  task({
    id: 'si24', karte: 'ip', stufe: 2, familie: 'umgekehrt', title: 'IP-Code aus den Anforderungen',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: o3() }),
    draw: (p) => B.ipSchild({ code: 'IP??', erkl: true }),
    text: (p) => {
      const F = ['staubdicht und gegen dauerndes Untertauchen', 'staubdicht und gegen zeitweiliges Untertauchen', 'staubgeschützt und gegen Strahlwasser', 'gegen Fremdkörper über 1 mm und gegen Spritzwasser', 'gegen Fremdkörper über 12,5 mm und ohne Wasserschutz'];
      return `Ein Gerät soll ${F[p.i]} geschützt sein. Welcher IP-Code passt genau?`;
    },
    asks: (p) => {
      const R = ['IP68', 'IP67', 'IP55', 'IP44', 'IP20'];
      const F: [string, string][][] = [
        [['IP86', 'Vertauscht: zuerst Fremdkörper (6), dann Wasser (8).'], ['IP67', '7 ist nur zeitweiliges Untertauchen.'], ['IP58', '5 ist nur staubgeschützt, nicht staubdicht.']],
        [['IP76', 'Vertauscht. Die 1. Ziffer geht nur bis 6.'], ['IP68', '8 ist dauerndes Untertauchen.'], ['IP57', '5 ist staubgeschützt, nicht staubdicht.']],
        [['IP65', '6 ist staubdicht. Verlangt ist nur staubgeschützt (5).'], ['IP54', '4 ist Spritzwasser, nicht Strahlwasser.'], ['IP56', '6 ist starker Wasserstrahl.']],
        [['IP43', '3 ist Sprühwasser bis 60°.'], ['IP34', '3 ist Fremdkörper über 2,5 mm.'], ['IP54', '5 ist staubgeschützt.']],
        [['IP02', 'Vertauscht.'], ['IP21', '1 bei Wasser: senkrechte Tropfen.'], ['IP30', '3 ist Fremdkörper über 2,5 mm.']],
      ];
      return [wahl('IP-Code', p.o[0], R[p.i], F[p.i])];
    },
    tipps: () => ['Zuerst Fremdkörper, dann Wasser.', 'Staubgeschützt 5, staubdicht 6. Spritzwasser 4, Strahlwasser 5.', 'Zeitweilig untertauchen 7, dauernd 8.'],
    loesung: (p) => [`${['IP68', 'IP67', 'IP55', 'IP44', 'IP20'][p.i]}: ${['staubdicht (6), dauerndes Untertauchen (8)', 'staubdicht (6), zeitweiliges Untertauchen (7)', 'staubgeschützt (5), Strahlwasser (5)', 'über 1 mm (4), Spritzwasser (4)', 'über 12,5 mm (2), kein Wasserschutz (0)'][p.i]}.`, 'Bildzeichen nach Fachkunde: IP67 wasserdicht, IP68 druckwasserdicht, IP55 strahlwassergeschützt, IP54 spritzwassergeschützt.'],
  }),

  task({
    id: 'si25', karte: 'ip', stufe: 2, familie: 'fehler', title: 'Fehler finden: IP-Code falsch gelesen',
    gen: () => ({ fall: pick(['X', 'bar', 'mm'] as const), o: o3() }),
    draw: (p) => B.ipSchild({ code: p.fall === 'X' ? 'IPX4' : 'IP54' }),
    text: (p) => ({
      X: 'Auf einer Lampe steht IPX4. Nina sagt: «X heisst, sie hat keinen Schutz gegen Fremdkörper.» Was ist falsch?',
      bar: 'Auf einem Motor steht IP54. Jonas sagt: «Der hält Wasser bis 4 bar aus.» Was ist falsch?',
      mm: 'Auf einem Motor steht IP54. Sara sagt: «Die 5 heisst: Fremdkörper bis 5 mm kommen nicht hinein.» Was ist falsch?',
    })[p.fall],
    asks: (p) => [({
      X: wahl('Fehler', p.o[0], 'X heisst: Ziffer nicht angegeben', [['X heisst: geprüft wie Ziffer 0', 'X ist nicht 0. Die Ziffer wurde einfach nicht angegeben.'], ['X heisst: explosionsgeschützt', 'Explosionsschutz hat ein eigenes Zeichen (Ex).'], ['X heisst: Ziffer grösser als 6', 'Die 1. Ziffer geht nur bis 6.']]),
      bar: wahl('Fehler', p.o[0], '4 heisst Spritzwasser, kein Druck', [['4 heisst 4 Minuten unter Wasser', 'Untertauchen ist erst die 7 oder 8.'], ['4 heisst Wasser bis 4 m Tiefe', 'Die Ziffer ist eine Stufe, keine Tiefe.'], ['4 heisst Strahlwasser aus 4 Düsen', 'Strahlwasser ist die 5.']]),
      mm: wahl('Fehler', p.o[0], '5 heisst staubgeschützt', [['5 heisst Fremdkörper über 1 mm', 'Das ist die 4.'], ['5 heisst Fremdkörper über 2,5 mm', 'Das ist die 3.'], ['5 heisst staubdicht', 'Staubdicht ist die 6.']]),
    })[p.fall]],
    tipps: () => ['Die Ziffern sind Stufen aus einer Tabelle, keine Masse.', 'Tabelle: 1. Ziffer 0 bis 6, 2. Ziffer 0 bis 8.', 'Fehlt eine Ziffer, steht dort ein X.'],
    loesung: (p) => [({
      X: 'IPX4: Die 1. Ziffer ist nicht angegeben (X), die 2. Ziffer 4 = Spritzwasser aus allen Richtungen. Über Fremdkörper sagt der Code nichts.',
      bar: 'IP54: 5 = staubgeschützt, 4 = Spritzwasser aus allen Richtungen. Die Ziffer ist eine Schutzstufe, keine Angabe in bar.',
      mm: 'IP54: 5 = staubgeschützt, vollständiger Berührungsschutz. Die Ziffer ist eine Stufe, kein Durchmesser.',
    })[p.fall]],
  }),

  task({
    id: 'si26', karte: 'ip', stufe: 3, familie: 'waswaere', title: 'Situation beurteilen: Gerät für den Waschplatz',
    gen: () => ({ o: o3() }),
    draw: () => B.ipSchild({ code: 'IP??' }),
    text: () => 'Am Waschplatz der Werkstatt spritzt man Teile mit dem Wasserschlauch ab. Der Strahl kann aus allen Richtungen auf die neue Pumpe treffen, Staub gibt es auch. Welche Pumpe wählst du?',
    asks: (p) => [wahl('Pumpe', p.o[0], 'Pumpe mit IP55', [['Pumpe mit IP44', 'Spritzwasser (4) reicht nicht für einen Wasserstrahl.'], ['Pumpe mit IP33', '3 ist nur Sprühwasser bis 60°.'], ['Pumpe mit IP20', 'Kein Wasserschutz.']])],
    tipps: () => ['Was braucht es beim Wasser: Spritzwasser oder Strahlwasser?', 'Strahlwasser aus allen Richtungen ist die 2. Ziffer 5.', 'Staub: 1. Ziffer 5 (staubgeschützt).'],
    loesung: () => ['IP55 = staubgeschützt und Strahlwasser aus allen Richtungen (Bildzeichen «strahlwassergeschützt»). IP44 hält nur Spritzwasser aus.', 'Weichen Teile eines Geräts ab, nennt man beide, z. B. Motor IP21, Klemmenkasten IP54 (Fachkunde S. 505).'],
  }),

  // ======================= Umgang und Sicherheitsregeln =======================
  task({
    id: 'si27', karte: 'umgang', stufe: 1, familie: 'kette', title: 'Die fünf Sicherheitsregeln',
    gen: () => ({ n: pick([1, 2, 3, 4, 5]), o: o3() }),
    draw: (p) => B.hauptschalter({ schloss: p.n >= 2 }),
    text: (p) => `Vor Arbeiten an einer Maschine gelten fünf Sicherheitsregeln in fester Reihenfolge. Welches ist Regel <b>${p.n}</b>?`,
    asks: (p) => {
      const falsch = REGELN.map((r, i) => [r, `Das ist Regel ${i + 1}.`] as [string, string]).filter((_, i) => i !== p.n - 1);
      return [wahl(`Regel ${p.n}`, p.o[0], REGELN[p.n - 1], falsch)];
    },
    tipps: () => ['Zuerst Strom weg, dann sichern, dann prüfen.', 'Erst wenn sicher keine Spannung mehr da ist: erden und kurzschliessen.', '1 Freischalten, 2 Sichern, 3 Prüfen, 4 Erden und Kurzschliessen, 5 Abdecken.'],
    loesung: (p) => [`Regel ${p.n}: <b>${REGELN[p.n - 1]}</b>. ${REGEL_ERKL[p.n - 1]}`, 'Die Reihenfolge muss unbedingt eingehalten werden (Fachkunde S. 503).'],
  }),

  task({
    id: 'si28', karte: 'umgang', stufe: 2, familie: 'fehler', title: 'Fehler finden: falsche Reihenfolge',
    gen: () => ({ f: pick([0, 1, 2] as const), o: o3() }),
    draw: () => B.hauptschalter({}),
    text: (p) => {
      const R = [
        ['Freischalten', 'Spannungsfreiheit feststellen', 'Gegen Wiedereinschalten sichern', 'Erden und Kurzschliessen', 'Benachbarte Teile abdecken'],
        ['Freischalten', 'Gegen Wiedereinschalten sichern', 'Erden und Kurzschliessen', 'Spannungsfreiheit feststellen', 'Benachbarte Teile abdecken'],
        ['Gegen Wiedereinschalten sichern', 'Freischalten', 'Spannungsfreiheit feststellen', 'Erden und Kurzschliessen', 'Benachbarte Teile abdecken'],
      ][p.f];
      return `Ein Lernender schreibt die Sicherheitsregeln so auf: ${R.map((r, i) => `${i + 1}. ${r}`).join(', ')}. Was ist falsch?`;
    },
    asks: (p) => {
      const opts: [string, string][] = [
        ['Prüfen kommt vor dem Sichern', 'Zuerst sichern (Schloss), dann prüfen. Sonst kann jemand während dem Prüfen wieder einschalten.'],
        ['Erden kommt vor dem Prüfen', 'Erden, bevor die Spannungsfreiheit festgestellt ist, ist gefährlich: Lichtbogen, Kurzschluss.'],
        ['Sichern kommt vor dem Freischalten', 'Erst ausschalten, dann gegen Wiedereinschalten sichern.'],
        ['Abdecken kommt zu spät', 'Abdecken ist richtig die Regel 5.'],
      ];
      const r = opts[p.f];
      return [wahl('Fehler', p.o[0], r[0], opts.filter((_, i) => i !== p.f))];
    },
    tipps: () => ['Vergleiche mit der richtigen Reihenfolge.', '1 Freischalten, 2 Sichern, 3 Prüfen, 4 Erden und Kurzschliessen, 5 Abdecken.', 'Welche zwei Regeln sind vertauscht?'],
    loesung: (p) => [[
      'Regeln 2 und 3 sind vertauscht. Zuerst gegen Wiedereinschalten sichern, dann die Spannungsfreiheit feststellen.',
      'Regeln 3 und 4 sind vertauscht. Erst wenn sicher keine Spannung mehr da ist, darf man erden und kurzschliessen.',
      'Regeln 1 und 2 sind vertauscht. Zuerst freischalten, dann sichern.',
    ][p.f], 'Richtig: 1 Freischalten, 2 Gegen Wiedereinschalten sichern, 3 Spannungsfreiheit feststellen, 4 Erden und Kurzschliessen, 5 Benachbarte, unter Spannung stehende Teile abdecken.'],
  }),

  task({
    id: 'si29', karte: 'umgang', stufe: 2, familie: 'begruenden', title: 'Situation: Kabel beschädigt',
    gen: () => ({ fall: pick(['kabel', 'maschine'] as const), o: o3() }),
    draw: (p) => (p.fall === 'kabel' ? B.kabel({ farbig: true, schaden: true }) : B.hauptschalter({ schloss: false })),
    text: (p) => (p.fall === 'kabel'
      ? 'Du merkst, dass das Kabel der Handbohrmaschine angescheuert ist. Man sieht die Adern. Was tust du?'
      : 'An der Drehmaschine riecht es plötzlich verbrannt, und der Motor brummt laut. Was tust du zuerst?'),
    asks: (p) => [p.fall === 'kabel'
      ? wahl('Vorgehen', p.o[0], 'ausstecken, melden, nicht mehr benutzen', [['mit Isolierband flicken, weiterarbeiten', 'Leitungen dürfen nicht geflickt werden.'], ['Kabel kürzen und selbst neu anschliessen', 'Reparatur nur durch eine Elektrofachkraft.'], ['vorsichtig fertig bohren, dann melden', 'Schadhafte Leitungen sofort spannungsfrei stellen.']])
      : wahl('Vorgehen', p.o[0], 'mit NOT-AUS oder Hauptschalter abschalten', [['Gehäuse anfassen, ob es heiss ist', 'Nie ein schadhaftes Gerät anfassen: Körperschluss möglich.'], ['Klemmkasten öffnen und nachsehen', 'Nur die Elektrofachkraft darf den Motoranschluss öffnen.'], ['weiterdrehen, bis das Teil fertig ist', 'Schadhafte Maschinen sofort ausser Betrieb setzen.']])],
    tipps: () => ['Zuerst muss die Gefahr weg.', 'Spannungsfrei machen, nicht selbst reparieren.', 'Reparatur und Änderung nur durch die Elektrofachkraft.'],
    loesung: (p) => [p.fall === 'kabel' ? 'Stecker ziehen (spannungsfrei), Gerät kennzeichnen und melden. Leitungen dürfen nicht geflickt werden.' : 'Sofort mit NOT-AUS oder dem Hauptschalter ausser Betrieb setzen, dann melden.', 'Fachkunde S. 506: Die meisten tödlichen Elektrounfälle kommen von schadhaften Steckverbindungen und Leitungen.'],
  }),

  task({
    id: 'si30', karte: 'umgang', stufe: 1, familie: 'begruenden', title: 'Was ist erlaubt?',
    gen: () => ({ fall: pick(['stecker', 'kran'] as const), o: o3() }),
    draw: (p) => (p.fall === 'kran' ? B.freileitung() : B.kabel({ farbig: true })),
    text: (p) => (p.fall === 'stecker'
      ? 'In der Werkstatt soll ein fahrbares Trocknungsgerät mit grosser Leistung angeschlossen werden. Was ist richtig?'
      : 'Ein Lastwagen mit Kran soll neben einer Freileitung abladen. Was gilt?'),
    asks: (p) => [p.fall === 'stecker'
      ? wahl('Richtig', p.o[0], 'CEE-Rundsteckverbindung verwenden', [['Dreifachstecker an der Schukodose', 'Doppel- und Dreifachstecker sind verboten.'], ['Kabel direkt in die Dose klemmen', 'Behelfsmässige Anschlüsse sind verboten.'], ['zwei Schukokabel zusammendrehen', 'Leitungen nicht zusammenwürgen oder flicken.']])
      : wahl('Gilt', p.o[0], 'auch mit dem Kran nie berühren', [['mit dem Kran darf man sie streifen', 'Auch mittelbar (Werkzeug, Eisenstange, Kranausleger) ist das lebensgefährlich.'], ['isolierte Leitungen darf man berühren', 'Auch umhüllte Leitungen dürfen nicht berührt werden.'], ['mit Handschuhen ist es erlaubt', 'Handschuhe schützen nicht gegen Hochspannung.']])],
    tipps: () => ['Fachkunde: Hinweise für den Umgang mit Elektrogeräten.', 'Grosse Leistung: Industrie-Steckverbindung.', 'Spannung führende Leitungen nie berühren, auch nicht über Werkzeuge oder Maschinen.'],
    loesung: (p) => [p.fall === 'stecker' ? 'Leistungsstarke Geräte schliesst man mit CEE-Rundsteckverbindungen an. Nut/Feder und ein dickerer Schutzkontaktstift verhindern das Verwechseln.' : 'Freileitungen dürfen weder direkt noch mittelbar (Werkzeug, Eisenstange, Kranausleger) berührt werden. Genug Abstand halten.'],
  }),
];
