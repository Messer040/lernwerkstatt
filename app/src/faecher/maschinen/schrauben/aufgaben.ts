// Kapitel «Schraubenverbindungen» (Buchpaket P35, 11.12.2026).
// Quellen: Rechenbuch Metall (RB) S. 183–186 und 289 Nr. 1; Fachkunde Metall (FK) S. 428–437;
// Tabellenbuch Metall (TB) S. 214, 230–234; Normen-Auszug (NA) S. 244–249.
// Bezeichnungen von Normteilen (ISO 4014 usw. lesen und schreiben) übt das Kapitel «Normbezeichnungen» (Zeichnungstechnik).
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen viele Aufgaben die Buchwerte.
// Regel A5 (12.12.): F_V/M_A nach TB S. 232, Flächenpressung mit p_G nach TB S. 233. Die RB-Tabelle S. 185 nur bei
// RB/FK-Buchaufgaben (Parameter rb = true, im Text als Buchwert gekennzeichnet).
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import {
  DH, DW, FV_HAND, GRAD, KLASSEN, MU_TB, NU_B, PG, RB_GEWINDE, REGEL, TAB, TB_GEWINDE, auflage, dK, fbKupplung, fvAusMA, fvErf,
  gewindeFuerFV, gewindeFuerS, klassenRB, kupplungM, maAusFV, maVDI, mutterKlasse, pMax, pZul, pressung, re, reMin, reibwinkel,
  rm, sP, schiefeEbene, sigmaV, sigmaZ, steigungswinkel, tabQuelle, tabelle, tb232, type Gewinde, type Klasse, type MuTB, type TabGewinde,
} from './rechnen';

const RB183 = 'Rechenbuch Metall S. 183';
const RB184 = 'Rechenbuch Metall S. 184';
const RB185 = 'Rechenbuch Metall S. 185';
const RB186 = 'Rechenbuch Metall S. 186';
const RB289 = 'Rechenbuch Metall S. 289';
const FK = (s: number) => `Fachkunde Metall S. ${s}`;
const TB = (s: number) => `Tabellenbuch Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;

// ---------- kleine Helfer ----------
const N = (v: number, d?: number) => fmt(v, d);
const num = (k: string, unit: string, v: number, extra: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v, ...extra });
const ganz = (k: string, unit: string, v: number): NumAsk => ({ k, unit, v, exakt: true });
const gg = (geg: string, ges: string) => `geg: ${geg} · ges: ${ges}`;
const M = (d: number) => `M${d}`;
const sT = (d: Gewinde) => `${M(d)}: S = ${N(REGEL[d].S)} mm²`;

/** Startpunkt eines Fensters von 4 Gewinden um den Index i (zufällig, damit die richtige Antwort wandert). */
function fenster(laenge: number, i: number) {
  const lo = Math.max(0, i - 3), hi = Math.min(i, laenge - 4);
  return rng(lo, Math.max(lo, hi), 1);
}
/** Aussendurchmesser der Kopfauflage: d_k bei der Zylinderschraube, sonst d_w (TB S. 233). */
const dName = (art: 'sechskant' | 'zylinder') => (art === 'zylinder' ? 'd_k' : 'd_w');
/** Auswahl des Gewindes nach dem Spannungsquerschnitt. */
function gewindeWahl(k: string, richtig: Gewinde, liste: Gewinde[], start: number, Serf: number): ChoiceAsk {
  const opts = liste.slice(start, start + 4);
  return {
    kind: 'choice', k, opts: opts.map(M), a: opts.indexOf(richtig),
    why: opts.map((d) =>
      d === richtig ? undefined
        : REGEL[d].S < Serf ? `${sT(d)}. Das ist kleiner als ${N(Serf)} mm²: Die Schraube wäre überlastet.`
          : `${sT(d)}. Das hält, ist aber unnötig gross. Man nimmt das kleinste Gewinde mit S ≥ ${N(Serf)} mm².`),
  };
}
/** Auswahl des Gewindes nach der Vorspannkraft aus der Tabelle (μ = 0,12). */
function fvWahl(k: string, richtig: TabGewinde, kl: '8.8' | '10.9', liste: TabGewinde[], Ferf: number, rb = false): ChoiceAsk {
  const opts = liste;
  return {
    kind: 'choice', k, opts: opts.map(M), a: opts.indexOf(richtig),
    why: opts.map((d) =>
      d === richtig ? undefined
        : tabelle(d, kl, rb).FV < Ferf ? `${M(d)} – ${kl}: F_V = ${N(tabelle(d, kl, rb).FV)} N. Das ist kleiner als ${N(Ferf)} N.`
          : `${M(d)} hält auch, ist aber grösser als nötig. Man nimmt das kleinste Gewinde mit F_V ≥ ${N(Ferf)} N.`),
  };
}
/** true, wenn x nicht knapp (±rel) an einer Tabellengrenze liegt. */
const nichtKnapp = (x: number, grenzen: number[], rel = 0.03) => grenzen.every((g) => Math.abs(x - g) / g > rel);
const S_GRENZEN = TB_GEWINDE.map((d) => REGEL[d].S);
/** Werkstoffe mit Grenzflächenpressung p_G (TB S. 233) für Bauteile unter dem Schraubenkopf. */
const PG_WS = ['S235JR', 'E295', 'C45', 'GJL-250', 'GJS-400', 'AlMgSi1 F31'];
/** Reibungszahlen nach TB S. 232. */
const MU_TEXT: Record<number, string> = { 0.08: 'phosphatiert, MoS₂-geschmiert', 0.12: 'phosphatiert, leicht geölt', 0.16: 'phosphatiert, mit Klebstoff gesichert' };
const RB_HINWEIS = 'Buchaufgabe: gerechnet mit den Buchwerten RB S. 185 / FK S. 436. Im Tabellenbuch S. 232 (VDI 2230) stehen etwas andere Werte; ausserhalb der Buchaufgaben gilt das Tabellenbuch.';

// ---------- Texte zu Schraubenarten ----------
const ARTEN: { art: B.VerbArt; name: string; fall: string; why: string }[] = [
  { art: 'durchsteck', name: 'Durchsteckschraube mit Mutter', fall: 'Zwei Flachstäbe sollen verbunden werden. Beide Teile sind dünn und haben nur Durchgangslöcher.', why: 'Die Schraube geht durch beide Teile, die Mutter presst sie zusammen.' },
  { art: 'kopf', name: 'Kopfschraube (Einziehschraube)', fall: 'Ein Deckel wird auf ein dickes Gehäuse geschraubt. Das Gehäuse hat ein Innengewinde, unten ist kein Platz für eine Mutter.', why: 'Die Schraube zieht sich ins Innengewinde des Werkstücks ein, eine Mutter braucht es nicht.' },
  { art: 'stift', name: 'Stiftschraube mit Mutter', fall: 'Ein Lagerdeckel an einem Turbinengehäuse wird bei jeder Wartung abgenommen. Das Innengewinde im Gehäuse soll geschont werden.', why: 'Der Stift bleibt im Gehäuse. Gelöst wird nur die Mutter, das Innengewinde nutzt sich nicht ab.' },
  { art: 'dehn', name: 'Dehnschraube', fall: 'Ein Pleuel wird stark wechselnd (dynamisch) belastet. Die Verbindung soll ohne Sicherungselement halten.', why: 'Der dünne Schaft dehnt sich elastisch wie eine Feder. Die Vorspannkraft bleibt erhalten, eine Sicherung ist nicht nötig.' },
  { art: 'pass', name: 'Passschraube', fall: 'Eine Verbindung muss Querkräfte formschlüssig aufnehmen und die Lage zweier Teile genau sichern.', why: 'Der geschliffene Schaft sitzt in einer geriebenen Bohrung. Nur Passschrauben dürfen auf Abscherung belastet werden.' },
];

const MUTTERN: { a: B.MutterArt; zweck: string }[] = [
  { a: 'kronen', zweck: 'Die Verbindung soll mit einem Splint gesichert werden.' },
  { a: 'hut', zweck: 'Das Gewindeende soll vor Korrosion geschützt sein, und niemand soll sich daran verletzen.' },
  { a: 'fluegel', zweck: 'Die Verbindung an einer Vorrichtung wird oft ohne Werkzeug gelöst (mit zwei Fingern).' },
  { a: 'nut', zweck: 'Ein Wälzlager soll auf der Welle befestigt und das axiale Spiel eingestellt werden.' },
  { a: 'klemmteil', zweck: 'Die Verbindung wird stark gerüttelt. Ein Kunststoffring in der Mutter soll das Gewinde festklemmen.' },
  { a: 'ring', zweck: 'Eine Maschine soll mit dem Kran angehoben werden. Es braucht eine Öse.' },
  { a: 'ueberwurf', zweck: 'Zwei Rohre sollen mit einer Rohrverschraubung verbunden werden.' },
  { a: 'raendel', zweck: 'Die Verbindung an einer Vorrichtung wird oft von Hand gelöst. Die Mutter ist rund und gerillt.' },
];

type Art = 'setz' | 'losdreh' | 'verlier' | 'unwirksam';
const ART_TEXT: Record<Art, string> = { setz: 'Setzsicherung', losdreh: 'Losdrehsicherung', verlier: 'Verliersicherung', unwirksam: 'unwirksam ab 8.8' };
const ELEMENTE: { e: B.Element; art: Art; why: string }[] = [
  { e: 'spannscheibe', art: 'setz', why: 'Die gewölbte Scheibe federt nach und gleicht Setzbeträge aus (FK S. 434, NA Tab. 247/1).' },
  { e: 'sperrzahn', art: 'losdreh', why: 'Die Zähne drücken sich ins Werkstück und sperren durch Formschluss (FK S. 434). Nicht für gehärtete Teile.' },
  { e: 'klebstoff', art: 'losdreh', why: 'Der Kleber härtet im Gewinde aus und verhindert jede Relativbewegung (FK S. 434, NA 4.1.5.5).' },
  { e: 'kronenmutter', art: 'verlier', why: 'Der Splint lässt ein wenig Losdrehen zu, aber die Mutter fällt nicht ab (FK S. 435, TB S. 234).' },
  { e: 'draht', art: 'verlier', why: 'Der Draht hält die Schrauben zusammen, sie gehen nicht verloren (TB S. 234).' },
  { e: 'klemmteil', art: 'verlier', why: 'Der Kunststoffring klemmt. Ein Rest der Vorspannkraft bleibt, die Mutter fällt nicht ab (NA Tab. 247/1).' },
  { e: 'federring', art: 'unwirksam', why: 'Bei grosser Vorspannkraft liegt der Ring flach und federt nicht mehr (FK S. 434, TB S. 234).' },
  { e: 'zahnscheibe', art: 'unwirksam', why: 'Wie Federringe: ab Festigkeitsklasse 8.8 wird sie flach gedrückt und wirkt nicht mehr (FK S. 434).' },
];

const VERFAHREN = [
  { name: 'Ultraschallgesteuertes Anziehen', frage: 'Bei welchem Anziehverfahren streut die Vorspannkraft am wenigsten? (Ein Sensor auf dem Kopf misst die Laufzeit eines Schallimpulses.)' },
  { name: 'Streckgrenzgesteuertes Anziehen', frage: 'Bei welchem Anziehverfahren wird der Schraubenwerkstoff bis zur Streckgrenze belastet?' },
  { name: 'Drehwinkelgesteuertes Anziehen', frage: 'Bei welchem Anziehverfahren zieht man zuerst mit kleinem Drehmoment an und dreht dann um einen berechneten Winkel weiter?' },
  { name: 'Anziehen mit dem Impulsschrauber', frage: 'Welches Anziehverfahren überträgt tangentiale Drehschläge auf die Schraube?' },
  { name: 'Anziehen mit dem Drehmomentschlüssel', frage: 'Bei welchem Verfahren zieht man auf ein einstellbares Drehmoment an (z. B. mit einem Messschlüssel)?' },
];

/** Anziehdrehmoment in N·m, höchstens etwa der Tabellenwert für 8.8 (TB S. 232, μ = 0,12). */
const maReal = (d: Gewinde) => ({ 8: () => rng(12, 24, 1), 10: () => rng(25, 45, 5), 12: () => rng(45, 80, 5), 16: () => rng(100, 200, 5), 20: () => rng(210, 410, 10) } as Record<number, () => number>)[d]();
/** Für den Vergleich mit dem Feingewinde etwas kleiner: Auch dort bleibt σ_z unter R_e von 8.8. */
const maFein = (d: Gewinde) => ({ 8: () => rng(12, 20, 1), 10: () => rng(25, 40, 5), 12: () => rng(45, 75, 5), 16: () => rng(90, 140, 5), 20: () => rng(160, 250, 10) } as Record<number, () => number>)[d]();
/** Vorspannkraft in kN, höchstens der Tabellenwert für 8.8 (TB S. 232, μ = 0,12). */
const fvReal = (d: Gewinde) => ({ 8: () => rng(9, 18, 1), 10: () => rng(15, 29, 1), 12: () => rng(20, 43, 1), 16: () => rng(40, 80, 5), 20: () => rng(65, 130, 5) } as Record<number, () => number>)[d]();
/** Übliche Schlüssellänge in mm (Maulschlüssel, bei M16 Drehmomentschlüssel). */
const lReal = (d: number) => ({ 8: () => rng(120, 180, 20), 10: () => rng(160, 240, 20), 12: () => rng(200, 320, 20), 16: () => rng(400, 600, 20) } as Record<number, () => number>)[d]();

const FEIN: Record<number, number> = { 8: 1, 10: 1.25, 12: 1.5, 16: 1.5, 20: 1.5 };

export const AUFGABEN: Task[] = [
  // ================= Karte arten =================
  task({
    id: 'sv1', karte: 'arten', stufe: 1, familie: 'begruenden', src: FK(430),
    title: 'Welche Schraubenverbindung passt?',
    gen: erst({ i: 2, o: [[1, 3, 0, 2]] }, () => ({ i: rng(0, 4, 1), o: [mische(4)] })),
    draw: (p) => B.verbindung({ leer: true, art: p.i === 1 || p.i === 2 ? 'kopf' : 'durchsteck', titel: 'Welche Verbindung?', frage: true }), // Innengewinde nur, wo es im Text steht
    text: (p) => `${ARTEN[p.i].fall} Welche Schraubenverbindung wählst du?`,
    asks: (p) => {
      const rest = ARTEN.filter((_, j) => j !== p.i).slice(0, 3);
      return [wahl('Verbindung', p.o[0], ARTEN[p.i].name, rest.map((x) => [x.name, `Nicht ideal. ${x.why}`] as [string, string]))];
    },
    tipps: (p) => ['Durchsteck-, Kopf- (Einzieh-) und Stiftschraube unterscheiden sich darin, wo das Gewinde sitzt.', ARTEN[p.i].art === 'dehn' || ARTEN[p.i].art === 'pass' ? 'Achte auf die Belastung: dynamisch oder quer.' : 'Gibt es eine Mutter? Hat das Bauteil ein Innengewinde?'],
    loesung: (p) => [`${ARTEN[p.i].name}. ${ARTEN[p.i].why}`],
    loesungsbild: (p) => B.verbindung({ art: ARTEN[p.i].art, titel: ARTEN[p.i].name }),
  }),

  task({
    id: 'sv2', karte: 'arten', stufe: 1, familie: 'bild', src: FK(431),
    title: 'Bild deuten: Schraubenart',
    gen: erst({ i: 3, o: [[2, 0, 3, 1, 4]] }, () => ({ i: rng(0, 4, 1), o: [mische(5)] })),
    draw: (p) => B.verbindung({ art: ARTEN[p.i].art, titel: 'Welche Schraube?' }),
    text: () => 'Das Bild zeigt eine Schraubenverbindung im Schnitt. Welche Schraube ist eingebaut?',
    asks: (p) => {
      const rest = ARTEN.filter((_, j) => j !== p.i);
      const hinweis: Record<B.VerbArt, string> = {
        durchsteck: 'Dann gäbe es eine Mutter unten und zwei Teile mit Durchgangsloch.',
        kopf: 'Dann sässe das Gewinde im unteren Teil, ohne Mutter.',
        stift: 'Dann hätte die Schraube keinen Kopf, oben sässe eine Mutter.',
        dehn: 'Dann wäre der Schaft deutlich dünner als das Gewinde.',
        pass: 'Dann füllte der Schaft die Bohrung ganz aus (kein Spalt).',
      };
      return [wahl('Schraube', p.o[0], ARTEN[p.i].name, rest.map((x) => [x.name, hinweis[x.art]] as [string, string]))];
    },
    tipps: () => ['Schau, wo das Gewinde sitzt und ob es eine Mutter gibt.', 'Ist der Schaft dünner als das Gewinde? Füllt er die Bohrung?'],
    loesung: (p) => [`${ARTEN[p.i].name}. ${ARTEN[p.i].why}`],
  }),

  task({
    id: 'sv3', karte: 'arten', stufe: 2, familie: 'bild', src: FK(432),
    title: 'Welche Mutter für welchen Zweck?',
    gen: erst({ r: ['hut', 'kronen', 'nut', 'fluegel'] as B.MutterArt[], z: 1 }, () => {
      const r = mische(MUTTERN.length).slice(0, 4).map((i) => MUTTERN[i].a);
      return { r, z: rng(0, 3, 1) };
    }),
    draw: (p) => B.muttern(p.r),
    text: (p) => `${MUTTERN.find((x) => x.a === p.r[p.z])!.zweck} Welche Mutter im Bild nimmst du?`,
    asks: (p) => [{
      kind: 'choice', k: 'Mutter', opts: ['A', 'B', 'C', 'D'], a: p.z,
      why: p.r.map((a, i) => (i === p.z ? undefined : `${'ABCD'[i]} ist eine ${B.MUTTER_NAME[a]}. ${MUTTERN.find((x) => x.a === a)!.zweck.replace(/\.$/, '')}: dafür ist sie gedacht.`)),
    }],
    tipps: () => ['Jede Mutterform hat einen eigenen Zweck (FK S. 432, Tabelle 1).', 'Splint → Schlitze. Ohne Werkzeug → Flügel oder Rändel. Lager auf der Welle → Nuten am Umfang.'],
    loesung: (p) => [`${'ABCD'[p.z]}: ${B.MUTTER_NAME[p.r[p.z]]}.`, ...p.r.map((a, i) => `${'ABCD'[i]} = ${B.MUTTER_NAME[a]}`)],
  }),

  task({
    id: 'sv4', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${FK(430)}–${432}`,
    title: 'Begründen: Gestaltung der Schraubenstelle',
    gen: erst({ i: 0, o: [[3, 1, 0, 2]] }, () => ({ i: rng(0, 3, 1), o: [mische(4)] })),
    draw: (p) => (p.i === 2 ? B.verbindung({ art: 'kopf', titel: 'Gewinde im Leichtmetall' }) : B.verbindung({ art: 'durchsteck', titel: 'Schraubenstelle' })),
    text: (p) => [
      'An einem Gussgehäuse wird die Auflagefläche für den Schraubenkopf mit einem Flachsenker bearbeitet. Warum?',
      'Warum darf eine normale Schraube (keine Passschraube) nicht auf Abscherung belastet werden, und wie überträgt sie trotzdem Querkräfte?',
      'Ein Innengewinde in einem Aluminiumgehäuse soll grosse Kräfte übertragen. Was machst du?',
      'Warum ist der erste tragende Gang der Mutter am stärksten belastet?',
    ][p.i],
    asks: (p) => {
      const S: [string, [string, string][]][] = [
        ['Die Fläche wird eben, die Schraube wird nicht auf Biegung belastet.', [
          ['Die Schraube kann tiefer sitzen und wird so gegen Lösen gesichert.', 'Eine Senkung sichert nicht gegen Lösen. Es geht um die schräge, raue Gussfläche.'],
          ['Die Flächenpressung wird grösser, die Verbindung hält besser.', 'Eine grössere Pressung ist nicht das Ziel. Sie führt eher zu Setzen.'],
          ['Der Kopf wird kleiner, damit der Schlüssel besser greift.', 'Der Kopf bleibt gleich. Die Auflage soll eben und rechtwinklig sein.'],
        ]],
        ['Der Schaft hat Spiel; die Querkraft geht über Reibung durch die Vorspannkraft.', [
          ['Das Gewinde bricht; die Querkraft geht über die Mutter ins Bauteil.', 'Die Querkraft geht nicht über die Mutter, sondern über Reibung zwischen den Teilen.'],
          ['Der Kopf schert ab; die Querkraft geht über eine Scheibe ins Bauteil.', 'Die Scheibe überträgt keine Querkraft. Entscheidend ist die Reibung in der Trennfuge.'],
          ['Der Schaft biegt sich; die Querkraft geht über den Kopf ins Bauteil.', 'Biegung ist auch verboten. Die Querkraft muss über Reibung gehen.'],
        ]],
        ['Einen Gewindeeinsatz aus profiliertem Draht einsetzen.', [
          ['Ein Feingewinde direkt ins Aluminium schneiden.', 'Feingewinde löst das Problem nicht: Alu hat eine geringe Scherfestigkeit, das Gewinde reisst aus.'],
          ['Eine Schraube mit höherer Festigkeitsklasse nehmen.', 'Die Schraube ist nicht das Problem. Das Innengewinde im Alu reisst aus.'],
          ['Eine Mutter mit Kunststoffring darunter setzen.', 'Das ist eine Verliersicherung. Sie macht das Innengewinde nicht stärker.'],
        ]],
        ['Die Schraube wird gedehnt, die Mutter gestaucht: Die Steigungen passen nicht mehr.', [
          ['Der erste Gang ist am kürzesten geschnitten und darum am schwächsten.', 'Alle Gänge sind gleich geschnitten. Es liegt an Dehnung und Stauchung.'],
          ['Am ersten Gang ist am meisten Schmierfett, darum rutscht er am stärksten.', 'Fett ändert die Lastverteilung nicht. Ursache sind Dehnung und Stauchung.'],
          ['Der erste Gang liegt am weitesten vom Kopf weg und hat den grössten Hebel.', 'Es gibt keinen Hebel. Die Steigungsunterschiede sind die Ursache.'],
        ]],
      ];
      return [wahl('Antwort', p.o[0], S[p.i][0], S[p.i][1])];
    },
    tipps: () => ['Schrauben werden nur auf Zug belastet (FK S. 430).', 'Denke an Biegung, Reibung, Scherfestigkeit und Dehnung.'],
    loesung: (p) => [[
      'Schrauben dürfen nicht auf Biegung belastet werden. Auf einer schrägen oder rauen Gussfläche würde der Kopf einseitig aufliegen. Die Flachsenkung gibt eine ebene Auflage (FK S. 430).',
      'Schrauben dürfen weder auf Abscherung noch auf Biegung belastet werden (Ausnahme Passschraube). Die Vorspannkraft presst die Teile zusammen, die Querkraft geht über Reibung (F_R = μ · F_V).',
      'Aluminium hat eine geringe Scherfestigkeit, Innengewinde reissen aus. Gewindeeinsätze aus profiliertem Draht machen das Gewinde hoch belastbar (FK S. 432).',
      'Beim Anziehen wird die Schraube gedehnt und die Mutter gestaucht. Der erste tragende Gang trägt darum am meisten, die weiteren immer weniger (FK S. 432).',
    ][p.i]],
  }),

  // ================= Karte festigkeit =================
  task({
    id: 'sv5', karte: 'festigkeit', stufe: 1, familie: 'rechnen', src: `${RB183}, 1. Beispiel; ${FK(433)}`,
    title: 'Festigkeitsklasse: R_m und R_e',
    gen: erst({ kl: '8.8' as Klasse }, () => ({ kl: pick(KLASSEN) })),
    draw: (p) => B.kopfKlasse(p.kl, { fragen: ['R_m = ? N/mm²', 'R_e = ? N/mm²'] }),
    text: (p) => `Auf dem Kopf einer Sechskantschraube steht die Festigkeitsklasse ${p.kl}. Berechne a) die Zugfestigkeit R_m und b) die Streckgrenze R_e.`,
    asks: (p) => [ganz('a) R_m', 'N/mm²', rm(p.kl)), ganz('b) R_e', 'N/mm²', re(p.kl))],
    fehler: (p) => {
      const [z1, z2] = p.kl.split('.').map(Number);
      return [
        { ask: 1, v: z1 * z2, msg: 'Noch mal 10 rechnen: R_e = Z_1 · Z_2 · 10.' },
        { ask: 1, v: rm(p.kl), msg: 'Das ist R_m. Die Streckgrenze ist kleiner: R_e = Z_1 · Z_2 · 10.' },
        { ask: 0, v: z1 * 10, msg: 'Die erste Zahl mal 100, nicht mal 10: R_m = Z_1 · 100.' },
      ];
    },
    tipps: (p) => ['Erste Zahl Z_1, zweite Zahl Z_2.', 'R_m = Z_1 · 100, R_e = Z_1 · Z_2 · 10 (in N/mm²).', `Z_1 = ${p.kl.split('.')[0]}, Z_2 = ${p.kl.split('.')[1]}.`],
    loesung: (p) => {
      const [z1, z2] = p.kl.split('.');
      return [
        eq('R_m = Z_1 · 100'), eq('R_e = Z_1 · Z_2 · 10'),
        `a) ${eq(`R_m = ${z1} · 100 = ${rm(p.kl)} N/mm²`)}`,
        `b) ${eq(`R_e = ${z1} · ${z2} · 10 = ${re(p.kl)} N/mm²`)}`,
        `Die zweite Zahl ist das Verhältnis R_e : R_m mal 10: ${re(p.kl)} : ${rm(p.kl)} = 0,${z2}.`,
      ];
    },
  }),

  task({
    id: 'sv6', karte: 'festigkeit', stufe: 1, familie: 'umgekehrt', src: FK(433),
    title: 'Umgekehrt: Klasse aus R_m und R_e',
    gen: erst({ kl: '10.9' as Klasse, o: [[2, 0, 3, 1]] }, () => ({ kl: pick(['4.6', '5.6', '5.8', '6.8', '8.8', '10.9', '12.9'] as Klasse[]), o: [mische(4)] })),
    draw: (p) => B.kopfKlasse('?', { fragen: [`R_m = ${rm(p.kl)} N/mm²`, `R_e = ${re(p.kl)} N/mm²`] }),
    text: (p) => `Ein Schraubenwerkstoff hat die Zugfestigkeit R_m = ${rm(p.kl)} N/mm² und die Streckgrenze R_e = ${re(p.kl)} N/mm². Welche Festigkeitsklasse steht auf dem Kopf?`,
    asks: (p) => {
      const [z1, z2] = p.kl.split('.').map(Number);
      const kand = [`${z2}.${z1}`, `${z1}.${z2 === 8 ? 6 : 8}`, `${z1 + 2}.${z2}`, `${z1 > 5 ? z1 - 2 : z1 + 4}.${z2}`, `${z1}.${z2 === 9 ? 8 : 9}`]
        .filter((k, i, a) => k !== p.kl && a.indexOf(k) === i && Number(k.split('.')[1]) <= 9).slice(0, 3);
      const why = (k: string) => { const [a, b] = k.split('.').map(Number); return `${k} hätte R_m = ${a * 100} N/mm² und R_e = ${a * b * 10} N/mm².`; };
      return [wahl('Festigkeitsklasse', p.o[0], p.kl, kand.map((k) => [k, why(k)] as [string, string]))];
    },
    tipps: () => ['Z_1 = R_m : 100.', 'Z_2 = R_e : (Z_1 · 10) = 10 · R_e : R_m.'],
    loesung: (p) => {
      const [z1, z2] = p.kl.split('.');
      return [eq(`Z_1 = R_m : 100 = ${rm(p.kl)} : 100 = ${z1}`), eq(`Z_2 = R_e : (Z_1 · 10) = ${re(p.kl)} : ${Number(z1) * 10} = ${z2}`), `Festigkeitsklasse ${p.kl}.`];
    },
  }),

  task({
    id: 'sv7', karte: 'festigkeit', stufe: 2, familie: 'rechnen', src: `${RB184}, Beispiel Schneckenwelle`,
    title: 'Schrauben mit Betriebskraft auslegen',
    gen: erst({ Fa: 7500, n: 4, kl: '5.6' as Klasse, w: 0, o: [[1, 3, 0, 2]] }, () => {
      for (;;) {
        const kl = pick(['4.6', '5.6', '5.8'] as Klasse[]), n = pick([2, 3, 4, 6]), Fa = rng(2000, 24000, 500);
        const S = Fa / n / (re(kl) / NU_B);
        if (S > 84.3 || !nichtKnapp(S, S_GRENZEN)) continue;
        const d = gewindeFuerS(S)!;
        return { Fa, n, kl, w: fenster(RB_GEWINDE.length, RB_GEWINDE.indexOf(d)), o: [mische(4)] };
      }
    }),
    draw: (p) => B.verbindung({ art: 'kopf', FB: 'F_B', titel: `${p.n} Schrauben tragen F_a` }),
    text: (p) => `Die Axialkraft ${f(`F_a = ${N(p.Fa / 1000, 2)} kN`)} einer Schneckenwelle wird durch ${p.n} Sechskantschrauben der Festigkeitsklasse ${p.kl} auf das Gehäuse übertragen. Die Schrauben werden ohne Kontrolle des Anziehdrehmoments montiert, Sicherheit ν = 2,5. Bestimme a) die Betriebskraft F_B je Schraube, b) die Streckgrenze R_e, c) die zulässige Spannung σ_zul, d) den Spannungsquerschnitt S und das Gewinde (RB S. 184) und e) die Festigkeitsklasse nach Tabelle (RB S. 183).`,
    asks: (p) => {
      const FB = p.Fa / p.n, sz = re(p.kl) / NU_B, S = FB / sz, d = gewindeFuerS(S)!;
      const kl = klassenRB(d);
      const richtig = kl.length === 1 ? '8.8' : '6.8 oder 8.8';
      return [
        num('a) F_B', 'N', FB), ganz('b) R_e', 'N/mm²', re(p.kl)), num('c) σ_zul', 'N/mm²', sz), num('d) S', 'mm²', S),
        gewindeWahl('d) Gewinde', d, RB_GEWINDE, p.w, S),
        wahl('e) Festigkeitsklasse', p.o[0], richtig, [
          [kl.length === 1 ? '6.8 oder 8.8' : 'nur 8.8', kl.length === 1 ? `Für ${M(d)} ist nach RB-Tabelle nur 8.8 verwendbar (σ_v = 350 N/mm², R_e min = 525 N/mm²).` : `Für ${M(d)} sind 6.8 und 8.8 verwendbar (σ_v = 280 N/mm², R_e min = 420 N/mm²).`],
          [`bleibt ${p.kl}`, `${p.kl} hat R_e = ${re(p.kl)} N/mm². Das ist kleiner als R_e min = 1,5 · σ_v.`],
          ['10.9', 'Nicht nötig. Die Tabelle nennt kleinere Klassen.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.Fa, msg: `Die Kraft teilt sich auf ${p.n} Schrauben auf: F_B = F_a : n.` },
      { ask: 3, v: p.Fa / p.n / re(p.kl), msg: 'Mit R_e statt σ_zul gerechnet. Zuerst σ_zul = R_e : 2,5.' },
    ],
    tipps: () => ['Reihenfolge RB S. 184: F_B → R_e → σ_zul → S → Gewinde → Festigkeitsklasse.', 'σ_zul = R_e : ν mit ν = 2,5. S = F_B : σ_zul.', 'Gewinde: das kleinste mit S ≥ S_erf. Klasse: Tabelle 1 S. 183 (M5, M6: 8.8; M8–M12: 6.8 oder 8.8).'],
    loesung: (p) => {
      const FB = p.Fa / p.n, sz = re(p.kl) / NU_B, S = FB / sz, d = gewindeFuerS(S)!;
      const [z1, z2] = p.kl.split('.');
      return [
        gg(`F_a = ${N(p.Fa)} N, n = ${p.n}, Klasse ${p.kl}, ν = 2,5`, 'F_B, R_e, σ_zul, S, Gewinde'),
        `a) ${eq(`F_B = F_a : n = ${N(p.Fa)} N : ${p.n} = ${N(FB)} N`)}`,
        `b) ${eq(`R_e = Z_1 · Z_2 · 10 = ${z1} · ${z2} · 10 = ${re(p.kl)} N/mm²`)}`,
        `c) ${eq(`σ_zul = R_e : ν = ${re(p.kl)} N/mm² : 2,5 = ${N(sz)} N/mm²`)}`,
        `d) ${eq(`S = F_B : σ_zul = ${N(FB)} N : ${N(sz)} N/mm² = ${N(S)} mm²`)} → ${M(d)} mit S = ${N(REGEL[d].S)} mm²`,
        `e) Tabelle 1 (RB S. 183): ${M(d)} → ${klassenRB(d).join(' oder ')}. ${d <= 6 ? 'Also 8.8.' : 'Gewählt meist 8.8.'}`,
      ];
    },
  }),

  task({
    id: 'sv8', karte: 'festigkeit', stufe: 2, familie: 'kette', src: `${RB186}, Nr. 1`,
    title: 'Druckzylinder: Deckelschrauben',
    gen: erst({ pe: 8, D: 500, n: 6, w: 3 }, () => {
      for (;;) {
        const pe = rng(4, 12, 1), D = rng(100, 400, 20), n = pick([4, 6, 8, 12]);
        const S = (1.5 * pe * 0.1 * Math.PI / 4 * D * D) / n / 256;
        if (S > 353 || S < 8.78 || !nichtKnapp(S, S_GRENZEN)) continue;
        const d = gewindeFuerS(S, TB_GEWINDE)!;
        return { pe, D, n, w: fenster(TB_GEWINDE.length, TB_GEWINDE.indexOf(d)) };
      }
    }),
    draw: (p) => B.deckel({ n: p.n, D: `⌀${p.D}`, pe: `p_e = ${p.pe} bar`, titel: 'Deckel des Druckzylinders' }),
    text: (p) => `Der Deckel eines Druckluftzylinders (Innen-⌀ ${l(`${p.D} mm`)}) wird mit ${p.n} Sechskantschrauben der Festigkeitsklasse 8.8 befestigt. Im Zylinder wirkt p_e = ${p.pe} bar. Gerechnet wird mit der Sicherheit ν = 1,5 gegen Undichtheit (auf die Kraft) und ν = 2,5 bei der Schraube. Bestimme a) die Betriebskraft F_B pro Schraube, b) die zulässige Spannung, c) den Spannungsquerschnitt S und das Gewinde (TB S. 214).`,
    asks: (p) => {
      const F = p.pe * 0.1 * Math.PI / 4 * p.D * p.D, FB = 1.5 * F / p.n, S = FB / 256, d = gewindeFuerS(S, TB_GEWINDE)!;
      return [num('a) F_B', 'N', FB), ganz('b) σ_zul', 'N/mm²', 256), num('c) S', 'mm²', S), gewindeWahl('c) Gewinde', d, TB_GEWINDE, p.w, S)];
    },
    fehler: (p) => {
      const F = p.pe * 0.1 * Math.PI / 4 * p.D * p.D;
      return [
        { ask: 0, v: F / p.n, msg: 'Die Sicherheit 1,5 gegen Undichtheit fehlt: F_B = 1,5 · F : n.' },
        { ask: 0, v: 1.5 * p.pe * Math.PI / 4 * p.D * p.D / p.n, msg: 'bar nicht umgerechnet: 1 bar = 0,1 N/mm².' },
        { ask: 0, v: 1.5 * p.pe * 0.1 * Math.PI * p.D * p.D / p.n, msg: 'Kreisfläche: A = π/4 · D², nicht π · D².' },
      ];
    },
    tipps: (p) => ['Zuerst die Kraft auf den Deckel: F = p_e · A mit A = π/4 · D².', `${p.pe} bar = ${N(p.pe / 10)} N/mm².`, 'F_B = 1,5 · F : n, dann σ_zul = 640 N/mm² : 2,5 und S = F_B : σ_zul.'],
    loesung: (p) => {
      const A = Math.PI / 4 * p.D * p.D, F = p.pe * 0.1 * A, FB = 1.5 * F / p.n, S = FB / 256, d = gewindeFuerS(S, TB_GEWINDE)!;
      return [
        gg(`p_e = ${p.pe} bar = ${N(p.pe / 10)} N/mm², D = ${p.D} mm, n = ${p.n}, 8.8`, 'F_B, σ_zul, S, Gewinde'),
        eq('F = p_e · π/4 · D²'),
        eq(`F = ${N(p.pe / 10)} N/mm² · π/4 · (${p.D} mm)² = ${N(F)} N`),
        `a) ${eq(`F_B = 1,5 · F : n = 1,5 · ${N(F)} N : ${p.n} = ${N(FB)} N`)}`,
        `b) ${eq('σ_zul = R_e : ν = 640 N/mm² : 2,5 = 256 N/mm²')}`,
        `c) ${eq(`S = F_B : σ_zul = ${N(FB)} N : 256 N/mm² = ${N(S)} mm²`)} → ${M(d)} (S = ${N(REGEL[d].S)} mm²)`,
      ];
    },
  }),

  task({
    id: 'sv9', karte: 'festigkeit', stufe: 2, familie: 'rechnen', src: `${FK(433)}, Beispiel Blindflansch`,
    title: 'Blindflansch: Schraubengrösse',
    gen: erst({ Fges: 288, n: 6, kl: '10.9' as Klasse, nu: 1.5, w: 2 }, () => {
      for (;;) {
        const kl = pick(['8.8', '10.9', '12.9'] as Klasse[]), n = pick([4, 6, 8]), nu = pick([1.5, 2, 2.5]), Fges = rng(40, 900, 10);
        const S = (Fges * 1000) / n / (re(kl) / nu);
        if (S > 353 || S < 8.78 || !nichtKnapp(S, S_GRENZEN)) continue;
        const d = gewindeFuerS(S, TB_GEWINDE)!;
        return { Fges, n, kl, nu, w: fenster(TB_GEWINDE.length, TB_GEWINDE.indexOf(d)) };
      }
    }),
    draw: (p) => B.deckel({ n: p.n, F: `F_ges = ${p.Fges} kN`, titel: 'Blindflansch' }),
    text: (p) => `Ein Blindflansch wird mit n = ${p.n} Schrauben der Festigkeitsklasse ${p.kl} abgedichtet. Die Gesamtkraft beträgt ${f(`F_ges = ${p.Fges} kN`)}, die Sicherheitszahl ν = ${N(p.nu)}. Bestimme a) σ_z zul, b) die Kraft F je Schraube, c) den Spannungsquerschnitt A_s (im RB: S) und die Schraubengrösse.`,
    asks: (p) => {
      const sz = re(p.kl) / p.nu, F = p.Fges * 1000 / p.n, A = F / sz, d = gewindeFuerS(A, TB_GEWINDE)!;
      return [num('a) σ_z zul', 'N/mm²', sz), num('b) F', 'N', F), num('c) A_s', 'mm²', A), gewindeWahl('c) Gewinde', d, TB_GEWINDE, p.w, A)];
    },
    fehler: (p) => [{ ask: 0, v: rm(p.kl) / p.nu, msg: 'Mit R_m gerechnet. Die Schraube darf R_e nicht überschreiten: σ_z zul = R_e : ν.' }],
    tipps: () => ['σ_z zul = R_e : ν (FK S. 433).', 'F = F_ges : n, dann A_s = F : σ_z zul.', 'Gewinde mit dem nächstgrösseren A_s aus dem Tabellenbuch.'],
    loesung: (p) => {
      const sz = re(p.kl) / p.nu, F = p.Fges * 1000 / p.n, A = F / sz, d = gewindeFuerS(A, TB_GEWINDE)!;
      return [
        eq('σ_z zul = R_e : ν'),
        `a) ${eq(`σ_z zul = ${re(p.kl)} N/mm² : ${N(p.nu)} = ${N(sz)} N/mm²`)}`,
        `b) ${eq(`F = F_ges : n = ${N(p.Fges * 1000)} N : ${p.n} = ${N(F)} N`)}`,
        `c) ${eq(`A_s = F : σ_z zul = ${N(F)} N : ${N(sz)} N/mm² = ${N(A)} mm²`)} → gewählt ${M(d)} mit A_s = ${N(REGEL[d].S)} mm²`,
      ];
    },
  }),

  task({
    id: 'sv10', karte: 'festigkeit', stufe: 3, familie: 'waswaere', src: `${RB186}, Nr. 2`,
    title: 'Vorschubantrieb: 4 oder 6 Schrauben?',
    gen: erst({ F: 4000, k: 3, n2: 6, w: 0, w2: 0 }, () => {
      for (;;) {
        const F = rng(2000, 8000, 500), k = pick([2, 3, 4]), n2 = pick([6, 8]);
        const S1 = F * k / 4 / 256, S2 = F * k / n2 / 256;
        if (S1 > 84.3 || S2 < 3 || !nichtKnapp(S1, S_GRENZEN) || !nichtKnapp(S2, S_GRENZEN)) continue;
        const d1 = gewindeFuerS(S1, TB_GEWINDE)!, d2 = gewindeFuerS(S2, TB_GEWINDE)!;
        return { F, k, n2, w: fenster(TB_GEWINDE.length, TB_GEWINDE.indexOf(d1)), w2: fenster(TB_GEWINDE.length, TB_GEWINDE.indexOf(d2)) };
      }
    }),
    draw: (p) => B.verbindung({ art: 'kopf', FB: 'F_B', titel: `Lagerbock: Axialkraft bis ${p.k}-fach` }),
    text: (p) => `Die Kugelgewindemutter einer CNC-Fräsmaschine ist mit 4 Zylinderschrauben der Festigkeitsklasse 8.8 am Lagerbock befestigt. Beim Vorschub wirkt an der Spindel die Axialkraft ${f(`${N(p.F)} N`)}. Beim falschen Anfahren kann sie auf das ${p.k}-Fache steigen. Montage ohne Drehmomentkontrolle, ν = 2,5. a) Betriebskraft pro Schraube? b) Spannungsquerschnitt S und Gewinde? c) Welches Gewinde reicht, wenn ${p.n2} Schrauben verwendet werden?`,
    asks: (p) => {
      const FB = p.F * p.k / 4, S1 = FB / 256, S2 = p.F * p.k / p.n2 / 256;
      const d1 = gewindeFuerS(S1, TB_GEWINDE)!, d2 = gewindeFuerS(S2, TB_GEWINDE)!;
      return [num('a) F_B', 'N', FB), num('b) S', 'mm²', S1), gewindeWahl('b) Gewinde', d1, TB_GEWINDE, p.w, S1), gewindeWahl(`c) Gewinde bei ${p.n2} Schrauben`, d2, TB_GEWINDE, p.w2, S2)];
    },
    fehler: (p) => [{ ask: 0, v: p.F / 4, msg: `Die Kraft kann auf das ${p.k}-Fache steigen. Damit rechnen: F_B = ${p.k} · F : 4.` }],
    tipps: (p) => [`Mit der grössten Kraft rechnen: ${p.k} · ${N(p.F)} N.`, 'σ_zul = 640 N/mm² : 2,5 = 256 N/mm².', `Mehr Schrauben: Jede trägt weniger, S wird kleiner (F_B = ${p.k} · F : n).`],
    loesung: (p) => {
      const FB = p.F * p.k / 4, S1 = FB / 256, FB2 = p.F * p.k / p.n2, S2 = FB2 / 256;
      const d1 = gewindeFuerS(S1, TB_GEWINDE)!, d2 = gewindeFuerS(S2, TB_GEWINDE)!;
      return [
        eq('S = F_B : σ_zul'),
        `a) ${eq(`F_B = ${p.k} · ${N(p.F)} N : 4 = ${N(FB)} N`)}`,
        `b) ${eq(`σ_zul = 640 N/mm² : 2,5 = 256 N/mm²`)}; ${eq(`S = ${N(FB)} N : 256 N/mm² = ${N(S1)} mm²`)} → ${M(d1)}`,
        `c) ${eq(`F_B = ${N(p.F * p.k)} N : ${p.n2} = ${N(FB2)} N`)}; ${eq(`S = ${N(S2)} mm²`)} → ${M(d2)}`,
        d2 <= 4 ? 'Hinweis: Die Tabelle im RB S. 184 beginnt bei M5. Das Tabellenbuch S. 214 hat auch M4.' : 'Mehr Schrauben → kleinere Schrauben.',
      ];
    },
  }),

  task({
    id: 'sv11', karte: 'festigkeit', stufe: 1, familie: 'rechnen', src: `${RB183}, 2. Beispiel`,
    title: 'Mindest-Streckgrenze bei Montage von Hand',
    gen: erst({ d: 6 as Gewinde, kl: '6.8' as Klasse, o: [[1, 0]] }, () => ({ d: pick([5, 6, 8, 10, 12] as Gewinde[]), kl: pick(['4.6', '5.6', '6.8', '8.8'] as Klasse[]), o: [mische(2)] })),
    draw: (p) => B.verbindung({ art: 'durchsteck', FV: 'F_V', titel: `${M(p.d)} – ${p.kl}, von Hand angezogen` }),
    text: (p) => `Eine Sechskantschraube ${M(p.d)} der Festigkeitsklasse ${p.kl} wird ohne Kontrolle des Anziehdrehmoments montiert. Bestimme a) die Streckgrenze R_e, b) die Vorspannung σ_v nach Tabelle (RB S. 183), c) die erforderliche Streckgrenze R_e min und d) ob die Festigkeitsklasse reicht.`,
    asks: (p) => {
      const ok = re(p.kl) >= reMin(sigmaV(p.d));
      return [
        ganz('a) R_e', 'N/mm²', re(p.kl)), ganz('b) σ_v', 'N/mm²', sigmaV(p.d)), num('c) R_e min', 'N/mm²', reMin(sigmaV(p.d))),
        { kind: 'choice', k: 'd) Klasse reicht?', opts: p.o[0].map((i) => ['Ja, R_e ≥ R_e min', 'Nein, R_e < R_e min'][i]), a: p.o[0].indexOf(ok ? 0 : 1),
          why: p.o[0].map((i) => (i === (ok ? 0 : 1) ? undefined : `Vergleiche: R_e = ${re(p.kl)} N/mm², R_e min = ${N(reMin(sigmaV(p.d)))} N/mm².`)) },
      ];
    },
    fehler: (p) => [{ ask: 2, v: sigmaV(p.d) / 1.5, msg: 'Mal 1,5, nicht durch 1,5: R_e min = 1,5 · σ_v.' }],
    tipps: () => ['Tabelle 1 (RB S. 183): M5, M6 → σ_v = 350 N/mm², M8 bis M12 → 280 N/mm².', 'R_e min = 1,5 · σ_v', 'Die Klasse reicht, wenn R_e ≥ R_e min.'],
    loesung: (p) => {
      const rmin = reMin(sigmaV(p.d)), ok = re(p.kl) >= rmin;
      return [
        eq('R_e min = 1,5 · σ_v'),
        `a) ${eq(`R_e = ${p.kl.replace('.', ' · ')} · 10 = ${re(p.kl)} N/mm²`)}`,
        `b) ${M(p.d)} → σ_v = ${sigmaV(p.d)} N/mm² (Tabelle 1)`,
        `c) ${eq(`R_e min = 1,5 · ${sigmaV(p.d)} N/mm² = ${N(rmin)} N/mm²`)}`,
        `d) ${ok ? `${re(p.kl)} ≥ ${N(rmin)}: Die Klasse ${p.kl} reicht.` : `${re(p.kl)} < ${N(rmin)}: ${p.kl} reicht nicht. Nimm 8.8 (R_e = 640 N/mm²).`}`,
      ];
    },
  }),

  task({
    id: 'sv12', karte: 'festigkeit', stufe: 2, familie: 'fehler', src: `nach ${RB184}`,
    title: 'Fehler finden: Schraube mit Betriebskraft',
    gen: erst({ F: 9000, n: 3, kl: '8.8' as Klasse, z: 2, o: [[0, 1, 2, 3]] }, () => ({ F: rng(3000, 24000, 1000), n: pick([2, 3, 4, 6]), kl: pick(['5.6', '6.8', '8.8'] as Klasse[]), z: rng(0, 3, 1), o: [[0, 1, 2, 3]] })),
    draw: (p) => B.verbindung({ art: 'kopf', FB: 'F_B', titel: `${p.n} Schrauben, F = ${N(p.F)} N` }),
    text: (p) => {
      const Z = zeilenFehler(p);
      return `Eine Kraft F = ${N(p.F)} N wird von ${p.n} Schrauben der Klasse ${p.kl} getragen (ν = 2,5). Lena rechnet:<br>${Z.map((z, i) => `${i + 1}) ${z.text}`).join('<br>')}<br>a) In welcher Zeile ist der Fehler? b) Wie gross ist S richtig?`;
    },
    asks: (p) => {
      const FB = p.F / p.n, S = FB / (re(p.kl) / 2.5);
      return [{ kind: 'choice', k: 'a) Fehler in', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3', 'Zeile 4'], a: p.z, why: [0, 1, 2, 3].map((i) => (i === p.z ? undefined : 'Diese Zeile ist richtig gerechnet (mit dem Wert der Zeile davor).')) }, num('b) S richtig', 'mm²', S)];
    },
    fehler: (p) => [{ ask: 1, v: zeilenFehler(p)[3].wert, msg: 'Das ist Lenas Resultat mit dem Fehler. Rechne jede Zeile neu.' }],
    tipps: () => ['Prüfe jede Formel: F_B = F : n, R_e = Z_1 · Z_2 · 10, σ_zul = R_e : ν, S = F_B : σ_zul.', 'Ein Fehler zieht sich in die Zeilen danach weiter. Gesucht ist die erste falsche Zeile.'],
    loesung: (p) => {
      const FB = p.F / p.n, Re = re(p.kl), sz = Re / 2.5, S = FB / sz;
      return [
        `Fehler in Zeile ${p.z + 1}: ${['F_B = F : n (nicht mal n).', 'R_e = Z_1 · Z_2 · 10, nicht R_m = Z_1 · 100.', 'σ_zul = R_e : ν (durch, nicht mal).', 'S = F_B : σ_zul (nicht mal).'][p.z]}`,
        eq('S = F_B : σ_zul'),
        eq(`F_B = ${N(p.F)} N : ${p.n} = ${N(FB)} N; R_e = ${Re} N/mm²; σ_zul = ${N(sz)} N/mm²`),
        eq(`S = ${N(FB)} N : ${N(sz)} N/mm² = ${N(S)} mm²`),
      ];
    },
  }),

  task({
    id: 'sv13', karte: 'festigkeit', stufe: 1, familie: 'schaetzen', src: `${FK(433)}, Tabelle 2; FK S. 437 Nr. 5`,
    title: 'Kopfrechnen: passende Mutter',
    gen: erst({ kl: '10.9' as Klasse }, () => ({ kl: pick(['6.8', '8.8', '10.9', '12.9'] as Klasse[]) })),
    draw: (p) => B.kopfKlasse(p.kl, { mutter: '?' }),
    text: (p) => `Ohne Taschenrechner: Zu einer Schraube der Festigkeitsklasse ${p.kl} suchst du die Mutter. a) Welche Festigkeitsklasse muss die Mutter mindestens haben? b) Welche Mindestzugfestigkeit R_m hat sie?`,
    asks: (p) => [ganz('a) Mutter-Klasse', '', mutterKlasse(p.kl)), ganz('b) R_m', 'N/mm²', mutterKlasse(p.kl) * 100)],
    fehler: (p) => [{ ask: 1, v: re(p.kl), msg: 'Das ist R_e der Schraube. Die Mutter hat nur eine Zahl: R_m = Zahl · 100.' }],
    tipps: () => ['Die Mutter hat mindestens die erste Zahl der Schraube (FK S. 433, Tabelle 2).', 'R_m = Zahl · 100 in N/mm².'],
    loesung: (p) => [eq('R_m = Zahl · 100'), `a) Schraube ${p.kl} → Mutter ${mutterKlasse(p.kl)}`, `b) ${eq(`R_m = ${mutterKlasse(p.kl)} · 100 = ${mutterKlasse(p.kl) * 100} N/mm²`)}`, 'Ab Klasse 8 müssen Muttern gekennzeichnet sein.'],
  }),

  // ================= Karte vorspannung =================
  task({
    id: 'sv14', karte: 'vorspannung', stufe: 1, familie: 'rechnen', src: `${FK(436)}, Beispiel a`,
    title: 'Höchste Handkraft am Maulschlüssel',
    gen: erst({ d: 10 as TabGewinde, kl: '8.8' as '8.8' | '10.9', l: 200, mu: 0.12 as MuTB, rb: true }, () => { const d = pick([8, 10, 12, 16] as TabGewinde[]); return { d, kl: pick(['8.8', '10.9'] as const), l: lReal(d), mu: pick([...MU_TB]), rb: false }; }),
    draw: (p) => B.schluessel({ l: `ℓ = ${p.l}`, MA: 'M_A', FH: 'F_H = ?' }),
    text: (p) => `Eine Schraube ${M(p.d)} der Festigkeitsklasse ${p.kl} (${MU_TEXT[p.mu]}, μ = ${N(p.mu)}) wird mit einem Maulschlüssel angezogen. Wirksame Länge ${l(`ℓ = ${p.l} mm`)}. a) Wie gross ist das Anziehdrehmoment M_A nach Tabelle (${p.rb ? 'Buchaufgabe: Tabelle FK S. 436 / RB S. 185' : 'Tabellenbuch S. 232'})? b) Welche Handkraft F_H darf höchstens wirken?`,
    asks: (p) => {
      const MA = p.rb ? tabelle(p.d, p.kl, true).MA : tb232(p.d, p.kl, p.mu).MA;
      return [num('a) M_A', 'N·m', MA, { tol: 0.005 }), num('b) F_H', 'N', MA / (p.l / 1000))];
    },
    fehler: (p) => [{ ask: 1, v: (p.rb ? tabelle(p.d, p.kl, true).MA : tb232(p.d, p.kl, p.mu).MA) / p.l, msg: 'ℓ in Meter einsetzen: N·m geteilt durch m gibt N.' }],
    tipps: (p) => [p.rb ? 'M_A aus der Buchtabelle (FK S. 436 = RB S. 185, μ = 0,12).' : `M_A aus dem Tabellenbuch S. 232, Schaftschraube, Spalte μ = ${N(p.mu)}.`, 'M_A = F_H · ℓ, also F_H = M_A : ℓ.', 'ℓ in m: 200 mm = 0,2 m.'],
    loesung: (p) => {
      const MA = p.rb ? tabelle(p.d, p.kl, true).MA : tb232(p.d, p.kl, p.mu).MA;
      return [eq('F_H = M_A : ℓ'), `a) ${M(p.d)} – ${p.kl}, μ = ${N(p.mu)}: ${m(`M_A = ${N(MA)} N·m`)} (${p.rb ? 'Buchwert FK S. 436 / RB S. 185' : 'TB S. 232'})`, `b) ${eq(`F_H = ${N(MA)} N·m : ${N(p.l / 1000, 3)} m = ${N(MA / (p.l / 1000))} N`)}`, ...(p.rb ? [`Hinweis: Das Tabellenbuch S. 232 gibt für ${M(p.d)} – ${p.kl} M_A = ${N(TAB[p.d][p.kl].MA)} N·m. ${RB_HINWEIS}`] : [])];
    },
  }),

  task({
    id: 'sv15', karte: 'vorspannung', stufe: 2, familie: 'waswaere', src: `${FK(436)}, Beispiel b`,
    title: 'Was wäre, wenn ein Rohr den Schlüssel verlängert?',
    gen: erst({ d: 10 as TabGewinde, l1: 200, l2: 500, o: [[2, 1, 0, 3]], rb: true }, () => ({ d: pick([8, 10, 12, 16] as TabGewinde[]), l1: rng(150, 300, 50), l2: rng(400, 900, 100), o: [mische(4)], rb: false })),
    draw: (p) => B.schluessel({ l: `ℓ = ${p.l2}`, MA: 'M_A', rohr: 'Rohr', FH: 'F_H' }),
    text: (p) => `Mit dem Maulschlüssel (ℓ = ${p.l1} mm) zieht Nico eine Schraube ${M(p.d)} – 8.8 gerade mit dem zulässigen Moment an. Er steckt ein Rohr auf, die wirksame Länge wird ${l(`${p.l2} mm`)}. Er drückt mit der gleichen Handkraft. a) Um welchen Faktor x steigt das Anziehdrehmoment? b) Wie gross wird M_A? c) Was passiert?`,
    asks: (p) => {
      const x = p.l2 / p.l1, MA = tabelle(p.d, '8.8', p.rb).MA;
      return [num('a) x', '', x), num('b) M_A', 'N·m', x * MA), wahl('c) Folge', p.o[0], 'Die Schraube wird überlastet und kann plastisch verformt werden oder brechen.', [
        ['Die Vorspannkraft wird grösser und die Verbindung damit sicherer.', 'Über dem Tabellenwert wird die Schraube bleibend verformt. Das ist nicht sicherer.'],
        ['Nichts, das Anziehdrehmoment hängt nur von der Schraube ab.', 'M_A = F_H · ℓ: Mit dem längeren Hebel steigt M_A.'],
        ['Die Mutter dreht leichter, weil die Reibung kleiner wird.', 'Die Reibung bleibt gleich. Das Moment steigt über den Höchstwert.'],
      ])];
    },
    fehler: (p) => [{ ask: 0, v: p.l1 / p.l2, msg: 'Umgekehrt: x = ℓ_neu : ℓ_alt. Der Hebel wird länger, das Moment grösser.' }],
    tipps: (p) => ['M_A = F_H · ℓ. F_H bleibt gleich.', 'x = ℓ_neu : ℓ_alt', `Die Tabellenwerte sind Höchstwerte (${p.rb ? 'Buchwert FK S. 436' : 'TB S. 232: R_p0,2 zu 90 % ausgenutzt'}).`],
    loesung: (p) => {
      const x = p.l2 / p.l1, MA = tabelle(p.d, '8.8', p.rb).MA;
      return [eq('x = ℓ_neu : ℓ_alt'), `a) ${eq(`x = ${p.l2} mm : ${p.l1} mm = ${N(x)}`)}`, `b) ${eq(`M_A = ${N(x)} · ${N(MA)} N·m = ${N(x * MA)} N·m`)} statt ${N(MA)} N·m (${tabQuelle(p.rb)})`, 'c) Der Höchstwert ist überschritten. Die Schraube wird bleibend verformt oder bricht.'];
    },
  }),

  task({
    id: 'sv16', karte: 'vorspannung', stufe: 2, familie: 'rechnen', src: `${FK(437)}, Beispiel 1`,
    title: 'Vorspannkraft aus dem Anziehdrehmoment',
    gen: erst({ d: 12 as Gewinde, MA: 55, eta: 0.11 }, () => { const d = pick([8, 10, 12, 16, 20] as Gewinde[]); return { d, MA: maReal(d), eta: pick([0.1, 0.11, 0.12, 0.14, 0.15]) }; }),
    draw: (p) => B.verbindung({ art: 'durchsteck', MA: `M_A = ${p.MA} N·m`, FV: 'F_V = ?', titel: `${M(p.d)}, P = ${N(REGEL[p.d].P)} mm` }),
    text: (p) => `Eine Schraube ${M(p.d)} (P = ${N(REGEL[p.d].P)} mm) wird mit ${m(`M_A = ${p.MA} N·m`)} angezogen. Der Wirkungsgrad beträgt η = ${N(p.eta)}. Wie gross ist die Vorspannkraft F_V?`,
    asks: (p) => [num('F_V', 'N', fvAusMA(p.MA * 1000, REGEL[p.d].P, p.eta))],
    fehler: (p) => [
      { ask: 0, v: fvAusMA(p.MA, REGEL[p.d].P, p.eta), msg: 'M_A in N·mm einsetzen (· 1000), weil P in mm ist.' },
      { ask: 0, v: fvAusMA(p.MA * 1000, REGEL[p.d].P, 1), msg: 'Der Wirkungsgrad fehlt. Bis 90 % gehen durch Reibung verloren: · η.' },
    ],
    tipps: () => ['F_V = M_A · 2 · π : P · η (FK S. 437)', 'M_A in N·mm: 1 N·m = 1000 N·mm.', 'Die Reibung frisst den Grossteil: η ist nur etwa 0,1.'],
    loesung: (p) => {
      const P = REGEL[p.d].P, FV = fvAusMA(p.MA * 1000, P, p.eta);
      return [gg(`M_A = ${p.MA} N·m = ${N(p.MA * 1000)} N·mm, P = ${N(P)} mm, η = ${N(p.eta)}`, 'F_V'), eq('F_V = M_A · 2 · π : P · η'), eq(`F_V = ${N(p.MA * 1000)} N·mm · 2 · π : ${N(P)} mm · ${N(p.eta)} = ${N(FV)} N`)];
    },
  }),

  task({
    id: 'sv17', karte: 'vorspannung', stufe: 2, familie: 'umgekehrt', src: `${FK(437)}, Beispiel 2 und Nr. 9`,
    title: 'Umgekehrt: Anziehdrehmoment für F_V',
    gen: erst({ d: 16 as Gewinde, FV: 100, eta: 0.15 }, () => { const d = pick([8, 10, 12, 16, 20] as Gewinde[]); return { d, FV: fvReal(d), eta: pick([0.1, 0.12, 0.14, 0.15]) }; }),
    draw: (p) => B.verbindung({ art: 'durchsteck', MA: 'M_A = ?', FV: `F_V = ${p.FV} kN`, titel: `${M(p.d)}, P = ${N(REGEL[p.d].P)} mm` }),
    text: (p) => `In einer Schraube ${M(p.d)} (P = ${N(REGEL[p.d].P)} mm) soll die Vorspannkraft ${f(`F_V = ${p.FV} kN`)} herrschen. Der Wirkungsgrad beträgt η = ${N(p.eta)}. Wie gross muss das Anziehdrehmoment M_A sein?`,
    asks: (p) => [num('M_A', 'N·m', maAusFV(p.FV * 1000, REGEL[p.d].P, p.eta) / 1000)],
    fehler: (p) => [
      { ask: 0, v: maAusFV(p.FV * 1000, REGEL[p.d].P, 1) / 1000, msg: 'Der Wirkungsgrad fehlt. Wegen der Reibung braucht es viel mehr Moment: durch η teilen.' },
      { ask: 0, v: maAusFV(p.FV * 1000, REGEL[p.d].P, 1) / 1000 * p.eta, msg: 'η steht im Nenner: M_A = F_V · P : (2 · π · η).' },
    ],
    tipps: () => ['M_A = F_V · P : (2 · π · η)', 'Mit N und m rechnen: P = 2 mm = 0,002 m.', 'Kontrolle: Ohne Reibung (η = 1) wäre M_A viel kleiner.'],
    loesung: (p) => {
      const P = REGEL[p.d].P, MA = maAusFV(p.FV * 1000, P, p.eta) / 1000;
      return [eq('M_A = F_V · P : (2 · π · η)'), eq(`M_A = ${N(p.FV * 1000)} N · ${N(P / 1000, 5)} m : (2 · π · ${N(p.eta)}) = ${N(MA)} N·m`)];
    },
  }),

  task({
    id: 'sv18', karte: 'vorspannung', stufe: 2, familie: 'rechnen', src: `${FK(437)}, Nr. 8; ${RB289}, Nr. 1b`,
    title: 'Zugspannung und Sicherheit gegen R_e',
    gen: erst({ d: 16 as Gewinde, kl: '12.9' as Klasse, FV: 110 }, () => {
      const d = pick([8, 10, 12, 16, 20] as Gewinde[]), kl = pick(['8.8', '10.9', '12.9'] as Klasse[]);
      const max = re(kl) * REGEL[d].S / 1000;
      return { d, kl, FV: Math.max(1, Math.round(rng(0.45, 0.85, 0.01) * max)) };
    }),
    draw: (p) => B.verbindung({ art: 'durchsteck', FV: `F_V = ${p.FV} kN`, titel: `${M(p.d)} – ${p.kl}` }),
    text: (p) => `Zwei Platten werden mit einer Zylinderschraube ${M(p.d)} der Festigkeitsklasse ${p.kl} verbunden. Die Vorspannkraft beträgt ${f(`F_V = ${p.FV} kN`)}. a) Welche Zugspannung σ_z entsteht im Spannungsquerschnitt? b) Welche Sicherheit ν gegen R_e ist vorhanden?`,
    asks: (p) => {
      const sz = sigmaZ(p.FV * 1000, REGEL[p.d].S);
      return [num('a) σ_z', 'N/mm²', sz), num('b) ν', '', re(p.kl) / sz)];
    },
    fehler: (p) => [{ ask: 1, v: rm(p.kl) / sigmaZ(p.FV * 1000, REGEL[p.d].S), msg: 'Gegen R_e, nicht gegen R_m: ν = R_e : σ_z.' }],
    tipps: (p) => [`Spannungsquerschnitt ${M(p.d)}: S = ${N(REGEL[p.d].S)} mm² (TB S. 214).`, 'σ_z = F_V : S', 'ν = R_e : σ_z'],
    loesung: (p) => {
      const S = REGEL[p.d].S, sz = sigmaZ(p.FV * 1000, S);
      return [eq('σ_z = F_V : S'), `a) ${eq(`σ_z = ${N(p.FV * 1000)} N : ${N(S)} mm² = ${N(sz)} N/mm²`)}`, `b) ${eq(`ν = R_e : σ_z = ${re(p.kl)} N/mm² : ${N(sz)} N/mm² = ${N(re(p.kl) / sz)}`)}`];
    },
  }),

  task({
    id: 'sv19', karte: 'vorspannung', stufe: 2, familie: 'waswaere', src: `${FK(437)}; ${TB(214)}`,
    title: 'Was wäre, wenn: Feingewinde statt Regelgewinde?',
    gen: erst({ d: 12 as Gewinde, MA: 60, eta: 0.12, o: [[1, 0, 2]] }, () => { const d = pick([8, 10, 12, 16, 20] as Gewinde[]); return { d, MA: maFein(d), eta: pick([0.1, 0.12, 0.15]), o: [mische(3)] }; }),
    draw: (p) => B.ebene({ alpha: 'φ' }),
    text: (p) => `Eine Schraube ${M(p.d)} wird mit ${m(`M_A = ${p.MA} N·m`)} angezogen, η = ${N(p.eta)}. a) Wie gross ist F_V beim Regelgewinde (P = ${N(REGEL[p.d].P)} mm)? b) Wie gross wäre F_V beim Feingewinde ${M(p.d)} × ${N(FEIN[p.d])}? c) Warum?`,
    asks: (p) => [
      num('a) F_V Regel', 'N', fvAusMA(p.MA * 1000, REGEL[p.d].P, p.eta)), num('b) F_V Fein', 'N', fvAusMA(p.MA * 1000, FEIN[p.d], p.eta)),
      wahl('c) Grund', p.o[0], 'Kleinere Steigung, kleinerer Steigungswinkel: grössere Vorspannkraft.', [
        ['Kleinere Steigung, grösserer Steigungswinkel: grössere Vorspannkraft.', 'Kleinere Steigung heisst kleinerer Steigungswinkel (flachere schiefe Ebene).'],
        ['Kleinere Steigung, kleinerer Steigungswinkel: kleinere Vorspannkraft.', 'Umgekehrt: Je flacher die schiefe Ebene, desto grösser die Kraft (FK S. 437).'],
      ]),
    ],
    tipps: () => ['F_V = M_A · 2 · π : P · η', 'Nur P ändert sich. F_V ist umgekehrt proportional zu P.'],
    loesung: (p) => {
      const a = fvAusMA(p.MA * 1000, REGEL[p.d].P, p.eta), b = fvAusMA(p.MA * 1000, FEIN[p.d], p.eta);
      return [eq('F_V = M_A · 2 · π : P · η'), `a) ${eq(`F_V = ${N(p.MA * 1000)} N·mm · 2 · π : ${N(REGEL[p.d].P)} mm · ${N(p.eta)} = ${N(a)} N`)}`, `b) ${eq(`F_V = ${N(p.MA * 1000)} N·mm · 2 · π : ${N(FEIN[p.d])} mm · ${N(p.eta)} = ${N(b)} N`)}`, `c) Das Feingewinde gibt ${N(b / a)}-mal so viel Vorspannkraft. Flacher Steigungswinkel = schiefe Ebene mit kleiner Neigung (FK S. 437).`];
    },
  }),

  task({
    id: 'sv20', karte: 'vorspannung', stufe: 1, familie: 'schaetzen', src: `${TB(230)}, Erfahrungswerte; ${RB183}`,
    title: 'Schätzen: Vorspannkraft beim Anziehen von Hand',
    gen: erst({ d: 10 as Gewinde }, () => ({ d: pick([4, 6, 8, 10, 12, 16, 20] as Gewinde[]) })),
    draw: (p) => B.schluessel({ FH: 'F_H', MA: 'M_A', titel: `${M(p.d)} von Hand angezogen` }),
    text: (p) => `Eine Schraube ${M(p.d)} wird ohne Drehmomentschlüssel von Hand angezogen. Schätze die Vorspannkraft mit dem Erfahrungswert der Vorspannung σ_v: F_v ≈ σ_v · S. (σ_v: M4–M6 350 N/mm², M8–M12 280 N/mm², M16–M20 180 N/mm²)`,
    asks: (p) => [num('F_v', 'N', sigmaV(p.d) * REGEL[p.d].S, { tol: 0.035 })],
    fehler: (p) => [{ ask: 0, v: sigmaV(p.d) * REGEL[p.d].S / 1.5, msg: 'Nicht durch 1,5 teilen. Der Faktor 1,5 gehört zur Mindest-Streckgrenze.' }],
    tipps: (p) => [`S für ${M(p.d)}: ${N(REGEL[p.d].S)} mm² (TB S. 214).`, 'F_v = σ_v · S'],
    loesung: (p) => [eq('F_v = σ_v · S'), eq(`F_v = ${sigmaV(p.d)} N/mm² · ${N(REGEL[p.d].S)} mm² = ${N(sigmaV(p.d) * REGEL[p.d].S)} N`), `Tabellenbuch S. 230: rund ${N(FV_HAND[p.d]!)} N. Das passt.`],
  }),

  task({
    id: 'sv21', karte: 'vorspannung', stufe: 3, familie: 'rechnen', src: `${TB(231)}, Beispiel (VDI 2230)`,
    title: 'Anziehdrehmoment mit Gewinde- und Kopfreibung',
    gen: erst({ d: 12 as Gewinde, FV: 50, muG: 0.16, muK: 0.16 }, () => { const d = pick([8, 10, 12, 16, 20] as Gewinde[]); return { d, FV: fvReal(d), muG: pick([0.1, 0.12, 0.14, 0.16]), muK: pick([0.1, 0.12, 0.14, 0.16]) }; }),
    draw: (p) => B.verbindung({ art: 'durchsteck', MA: 'M_A = ?', FV: `F_V = ${p.FV} kN`, titel: `Sechskantschraube ${M(p.d)}` }),
    text: (p) => {
      const g = REGEL[p.d];
      return `Eine Sechskantschraube ${M(p.d)} (P = ${N(g.P)} mm, d_2 = ${N(g.d2, 2)} mm) soll mit ${f(`F_V = ${p.FV} kN`)} vorgespannt werden. Reibung im Gewinde μ_G = ${N(p.muG)}, an der Kopfauflage μ_K = ${N(p.muK)}, d_K ≈ 1,3 · d. Bestimme a) den Steigungswinkel φ, b) den Reibungswinkel ρ′ (tan ρ′ = μ_G : cos 30°), c) das Anziehdrehmoment M_A.`;
    },
    asks: (p) => {
      const g = REGEL[p.d], ph = steigungswinkel(g.P, g.d2), rh = reibwinkel(p.muG);
      return [num('a) φ', '°', ph, { d: 2 }), num('b) ρ′', '°', rh, { d: 2 }), num('c) M_A', 'N·m', maVDI(p.FV * 1000, g.d2, ph, rh, p.muK, dK(p.d)) / 1000)];
    },
    fehler: (p) => {
      const g = REGEL[p.d], ph = steigungswinkel(g.P, g.d2), rh = reibwinkel(p.muG);
      return [{ ask: 2, v: p.FV * 1000 * 0.5 * g.d2 * Math.tan((ph + rh) / GRAD) / 1000, msg: 'Die Kopfreibung μ_K · d_K fehlt. Sie braucht etwa die Hälfte des Moments.' }];
    },
    tipps: () => ['tan φ = P : (π · d_2)', 'tan ρ′ = μ_G : cos 30°', 'M_A = F_V · ½ · [d_2 · tan(φ + ρ′) + μ_K · d_K]. Rechne in N und mm, dann : 1000.'],
    loesung: (p) => {
      const g = REGEL[p.d], ph = steigungswinkel(g.P, g.d2), rh = reibwinkel(p.muG), MA = maVDI(p.FV * 1000, g.d2, ph, rh, p.muK, dK(p.d));
      return [
        eq('M_A = F_V · ½ · [d_2 · tan(φ + ρ′) + μ_K · d_K]'),
        `a) ${eq(`tan φ = ${N(g.P)} : (π · ${N(g.d2, 2)}) → φ = ${N(ph, 2)}°`)}`,
        `b) ${eq(`tan ρ′ = ${N(p.muG)} : cos 30° → ρ′ = ${N(rh, 2)}°`)}`,
        `c) ${eq(`M_A = ${N(p.FV * 1000)} N · ½ · [${N(g.d2, 2)} mm · tan ${N(ph + rh, 2)}° + ${N(p.muK)} · ${N(dK(p.d), 1)} mm] = ${N(MA / 1000)} N·m`)}`,
      ];
    },
  }),

  task({
    id: 'sv22', karte: 'vorspannung', stufe: 1, familie: 'begruenden', src: FK(435),
    title: 'Anziehverfahren erkennen',
    gen: erst({ i: 0, o: [[2, 0, 3, 1]] }, () => ({ i: rng(0, 4, 1), o: [mische(4)] })),
    draw: () => B.schluessel({ FH: 'F_H', MA: 'M_A', titel: 'Anziehen' }),
    text: (p) => VERFAHREN[p.i].frage,
    asks: (p) => {
      const rest = VERFAHREN.filter((_, j) => j !== p.i).slice(0, 3);
      return [wahl('Verfahren', p.o[0], VERFAHREN[p.i].name, rest.map((v) => [v.name, `Nein. ${v.frage.replace(/^(Bei welchem Anziehverfahren|Bei welchem Verfahren|Welches Anziehverfahren) /, 'Dieses Verfahren: ').replace(/\?.*$/, '.')}`] as [string, string]))];
    },
    tipps: () => ['Drehmoment und Impulsschrauber: Vorspannkraft streut stark (Reibung).', 'Drehwinkel, Streckgrenze und Ultraschall: kleine Streuung, kleinere Schrauben möglich.'],
    loesung: (p) => [`${VERFAHREN[p.i].name} (FK S. 435).`, 'Je kleiner die Streuung der Vorspannkraft, desto kleiner darf die Schraube sein.'],
  }),

  // ================= Karte reibschluss =================
  task({
    id: 'sv23', karte: 'reibschluss', stufe: 3, familie: 'kette', src: `${RB185}, Beispiel Scheibenkupplung; ${TB(232)}–233`,
    title: 'Scheibenkupplung: Pressung und Drehmoment',
    gen: erst({ n: 6, d: 8 as 8 | 10 | 12 | 16, Re: 335, ws: 'S235JR', mu: 0.2, nu: 1.5, LK: 120, rb: true }, () => ({ n: pick([4, 6, 8]), d: pick([8, 10, 12, 16] as const), Re: 0, ws: pick(PG_WS.slice(0, 5)), mu: pick([0.15, 0.2, 0.25]), nu: pick([1.5, 2]), LK: rng(80, 240, 10), rb: false })),
    draw: (p) => B.kupplung({ n: p.n, d: `⌀${p.LK}`, M: 'M = ?', F: 'F_R' }),
    text: (p) => p.rb
      ? `Buchaufgabe (RB S. 185): Die Scheiben einer Kupplung werden mit n = ${p.n} Zylinderschrauben ${M(p.d)} – 8.8 auf dem Lochkreis ${l(`⌀${p.LK} mm`)} kontrolliert angezogen. Durchgangsbohrung «mittel», Scheibe aus Stahl mit R_e = ${p.Re} N/mm², μ = ${N(p.mu)}, Sicherheit gegen Durchrutschen ν = ${N(p.nu)}. Bestimme a) M_A und F_V (Buchtabelle RB S. 185), b) die Flächenpressung p unter dem Kopf, c) p_zul = 1,2 · R_e (RB), d) das übertragbare Drehmoment M.`
      : `Die Scheiben einer Kupplung aus ${p.ws} werden mit n = ${p.n} Zylinderschrauben ${M(p.d)} – 8.8 (leicht geölt, μ = 0,12) auf dem Lochkreis ${l(`⌀${p.LK} mm`)} kontrolliert angezogen. Durchgangsbohrung «mittel», Reibungszahl zwischen den Scheiben μ = ${N(p.mu)}, Sicherheit gegen Durchrutschen ν = ${N(p.nu)}. Bestimme a) M_A und F_V (TB S. 232), b) die Flächenpressung p_vorh unter dem Kopf, c) die Sicherheit S_P = p_G : p_max (TB S. 233), d) das übertragbare Drehmoment M.`,
    asks: (p) => {
      const t = tabelle(p.d, '8.8', p.rb), A = auflage(DW.zylinder[p.d], DH.mittel[p.d]), pp = pressung(t.FV, A);
      return [num('a) M_A', 'N·m', t.MA, { tol: 0.005 }), num('a) F_V', 'N', t.FV, { tol: 0.005 }), num('b) p', 'N/mm²', pp),
        p.rb ? num('c) p_zul', 'N/mm²', pZul(p.Re)) : num('c) S_P', '', sP(PG[p.ws], pMax(t.FV, A))),
        num('d) M', 'N·m', kupplungM(p.n, t.FV, p.mu, p.nu, p.LK / 2000))];
    },
    fehler: (p) => {
      const t = tabelle(p.d, '8.8', p.rb), A = auflage(DW.zylinder[p.d], DH.mittel[p.d]);
      return [
        { ask: 4, v: kupplungM(p.n, t.FV, p.mu, p.nu, p.LK / 1000), msg: 'Mit dem Durchmesser statt dem Radius gerechnet: r = d : 2.' },
        { ask: 4, v: kupplungM(p.n, t.FV, p.mu, 1, p.LK / 2000), msg: 'Die Sicherheit fehlt: durch ν teilen.' },
        { ask: 2, v: t.FV / (Math.PI / 4 * DW.zylinder[p.d] ** 2), msg: 'Die Bohrung fehlt: A = π/4 · (d_k² − d_h²).' },
        ...(p.rb ? [] : [{ ask: 3, v: PG[p.ws] / pressung(t.FV, A), msg: 'Der Faktor 1,4 fehlt: p_max = F_V : A_P · 1,4 (TB S. 233).' }]),
      ];
    },
    tipps: (p) => [`d_k = ${N(DW.zylinder[p.d])} mm (Zylinderschraube, TB S. 224), d_h = ${N(DH.mittel[p.d])} mm («mittel», TB S. 220).`,
      p.rb ? 'p = F_V : A mit A = π/4 · (d_k² − d_h²); p_zul = 1,2 · R_e (Buchwert RB).' : `p_vorh = F_V : A_P mit A_P = π/4 · (d_k² − d_h²); p_max = p_vorh · 1,4; ${p.ws}: p_G = ${PG[p.ws]} N/mm² (TB S. 233).`,
      'M = n · F_V · μ : ν · r, mit r = Lochkreis : 2 in m.'],
    loesung: (p) => {
      const t = tabelle(p.d, '8.8', p.rb), dw = DW.zylinder[p.d], dh = DH.mittel[p.d], A = auflage(dw, dh), pp = pressung(t.FV, A);
      const c = p.rb
        ? (() => { const pz = pZul(p.Re); return `c) ${eq(`p_zul = 1,2 · ${p.Re} N/mm² = ${N(pz)} N/mm²`)} → ${pz >= pp ? 'p_zul ≥ p, in Ordnung.' : 'p_zul < p: zu hoch! Scheibe unter den Kopf legen.'}`; })()
        : (() => { const pm = pMax(t.FV, A), s = sP(PG[p.ws], pm); return `c) ${eq(`p_max = ${N(pp)} N/mm² · 1,4 = ${N(pm)} N/mm²`)}; ${eq(`S_P = ${PG[p.ws]} : ${N(pm)} = ${N(s)}`)} → ${s >= 1 ? 'S_P ≥ 1, in Ordnung.' : 'S_P < 1: Pressung zu hoch! Gehärtete Scheibe unter den Kopf legen.'}`; })();
      return [
        eq('M = n · F_V · μ : ν · r'),
        `a) ${tabQuelle(p.rb)}: ${m(`M_A = ${N(t.MA)} N·m`)}, ${f(`F_V = ${N(t.FV)} N`)}`,
        `b) ${eq(`A_P = π/4 · (${N(dw)}² − ${N(dh)}²) mm² = ${N(A)} mm²`)}; ${eq(`p = ${N(t.FV)} N : ${N(A)} mm² = ${N(pp)} N/mm²`)}`,
        c,
        `d) ${eq(`M = ${p.n} · ${N(t.FV)} N · ${N(p.mu)} : ${N(p.nu)} · ${N(p.LK / 2000, 3)} m = ${N(kupplungM(p.n, t.FV, p.mu, p.nu, p.LK / 2000))} N·m`)}`,
        ...(p.rb ? [`Hinweis: ${RB_HINWEIS} Nach TB S. 233 prüft man mit p_G (S235JR: 490 N/mm²) und p_max = p · 1,4.`] : []),
      ];
    },
  }),

  task({
    id: 'sv24', karte: 'reibschluss', stufe: 3, familie: 'kette', src: `${RB186}, Nr. 3; ${TB(232)}–233`,
    title: 'Flachstäbe: Querkraft nur durch Reibung',
    gen: erst({ FQ: 3.2, n: 2, mu: 0.2, nu: 2, Re: 235, ws: 'S235JR', o: [[0, 1]], rb: true }, () => {
      const grenzen = [8, 10, 12, 16].map((d) => TAB[d as TabGewinde]['8.8'].FV);
      for (;;) {
        const FQ = rng(1, 20, 0.2), n = pick([1, 2, 3]), mu = pick([0.15, 0.2, 0.25]), nu = pick([1.5, 2, 2.5]);
        const Fs = fvErf(FQ * 1000, nu, mu) / n;
        if (Fs > grenzen[3] || !nichtKnapp(Fs, grenzen, 0.02)) continue;
        return { FQ: +FQ.toFixed(1), n, mu, nu, Re: 0, ws: pick(PG_WS), o: [mische(2)], rb: false };
      }
    }),
    draw: (p) => B.flachstaebe({ FQ: `F_Q = ${N(p.FQ)} kN`, FN: 'F_V', n: p.n }),
    text: (p) => p.rb
      ? `Buchaufgabe (RB S. 186): Flachstäbe aus Stahl (R_e = ${p.Re} N/mm²) werden mit ${p.n === 1 ? 'einer Sechskantschraube' : `${p.n} Sechskantschrauben`} der Klasse 8.8 verbunden. Die Querkraft ${f(`F_Q = ${N(p.FQ)} kN`)} wird nur durch Reibung übertragen, μ = ${N(p.mu)}, Sicherheit ν = ${N(p.nu)}. a) Erforderliche Vorspannkraft je Schraube? b) Gewinde nach Buchtabelle (RB S. 185, μ = 0,12) und sein M_A? c) Flächenpressung unter dem Kopf (d_h «mittel»)? d) Wird p_zul = 1,2 · R_e (RB) überschritten?`
      : `Flachstäbe aus ${p.ws} werden mit ${p.n === 1 ? 'einer Sechskantschraube' : `${p.n} Sechskantschrauben`} der Klasse 8.8 (leicht geölt) verbunden. Die Querkraft ${f(`F_Q = ${N(p.FQ)} kN`)} wird nur durch Reibung übertragen, μ = ${N(p.mu)}, Sicherheit ν = ${N(p.nu)}. a) Erforderliche Vorspannkraft je Schraube? b) Gewinde nach Tabellenbuch S. 232 (μ = 0,12) und sein M_A? c) Flächenpressung p_vorh unter dem Kopf (d_h «mittel»)? d) Hält der Werkstoff: S_P = p_G : p_max ≥ 1 (TB S. 233)?`,
    asks: (p) => {
      const Fs = fvErf(p.FQ * 1000, p.nu, p.mu) / p.n, d = gewindeFuerFV(Fs, '8.8', undefined, p.rb)!, t = tabelle(d, '8.8', p.rb);
      const A = auflage(DW.sechskant[d as 8], DH.mittel[d as 8]), pp = pressung(t.FV, A);
      const ueber = p.rb ? pp > pZul(p.Re) : sP(PG[p.ws], pMax(t.FV, A)) < 1;
      const why = p.rb ? `p = ${N(pp)} N/mm², p_zul = ${N(pZul(p.Re))} N/mm².` : `p_max = ${N(pMax(t.FV, A))} N/mm², p_G = ${PG[p.ws]} N/mm², S_P = ${N(sP(PG[p.ws], pMax(t.FV, A)))}.`;
      return [
        num('a) F_V erf', 'N', Fs), fvWahl('b) Gewinde', d, '8.8', [8, 10, 12, 16], Fs, p.rb), num('b) M_A', 'N·m', t.MA, { tol: 0.005 }), num('c) p', 'N/mm²', pp),
        { kind: 'choice', k: p.rb ? 'd) p_zul überschritten?' : 'd) Pressung zu hoch (S_P < 1)?', opts: p.o[0].map((i) => ['Ja, Scheibe nötig', 'Nein, in Ordnung'][i]), a: p.o[0].indexOf(ueber ? 0 : 1),
          why: p.o[0].map((i) => (i === (ueber ? 0 : 1) ? undefined : why)) },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.FQ * 1000 * p.mu * p.nu / p.n, msg: 'Durch μ teilen, nicht mal μ: F_V erf = ν · F_Q : μ. Die Reibung ist viel kleiner als die Normalkraft.' },
      { ask: 0, v: fvErf(p.FQ * 1000, p.nu, p.mu), msg: `Das ist die Kraft aller Schrauben zusammen. Je Schraube: durch ${p.n} teilen.` },
    ].filter((x) => p.n > 1 || !x.msg.startsWith('Das ist die Kraft')),
    tipps: (p) => ['F_R = μ · F_V muss ν · F_Q halten: F_V erf = ν · F_Q : μ (TB S. 230).', `In der Tabelle (${tabQuelle(p.rb)}) das kleinste Gewinde mit F_V ≥ F_V erf.`, `A = π/4 · (d_w² − d_h²) mit d_w (ISO 4014, TB S. 221) und d_h «mittel» (TB S. 220).${p.rb ? '' : ` p_max = p_vorh · 1,4; ${p.ws}: p_G = ${PG[p.ws]} N/mm².`}`],
    loesung: (p) => {
      const F = fvErf(p.FQ * 1000, p.nu, p.mu), Fs = F / p.n, d = gewindeFuerFV(Fs, '8.8', undefined, p.rb)!, t = tabelle(d, '8.8', p.rb);
      const dw = DW.sechskant[d as 8], dh = DH.mittel[d as 8], A = auflage(dw, dh), pp = pressung(t.FV, A);
      const dz = p.rb
        ? `d) ${eq(`p_zul = 1,2 · ${p.Re} = ${N(pZul(p.Re))} N/mm²`)} → ${pp > pZul(p.Re) ? 'überschritten: Unterlegscheibe oder Schraube mit Flansch nehmen.' : 'nicht überschritten.'}`
        : (() => { const pm = pMax(t.FV, A), s = sP(PG[p.ws], pm); return `d) ${eq(`p_max = ${N(pp)} · 1,4 = ${N(pm)} N/mm²`)}; ${eq(`S_P = ${PG[p.ws]} : ${N(pm)} = ${N(s)}`)} → ${s < 1 ? 'zu hoch: gehärtete Scheibe oder Schraube mit Flansch nehmen.' : 'in Ordnung.'}`; })();
      return [
        gg(`F_Q = ${N(p.FQ * 1000)} N, n = ${p.n}, μ = ${N(p.mu)}, ν = ${N(p.nu)}`, 'F_V erf, Gewinde, p'),
        eq('F_V erf = ν · F_Q : μ'),
        `a) ${eq(`F_V erf = ${N(p.nu)} · ${N(p.FQ * 1000)} N : ${N(p.mu)} = ${N(F)} N`)}${p.n > 1 ? `; je Schraube ${N(Fs)} N` : ''}`,
        `b) ${M(d)} – 8.8 (${tabQuelle(p.rb)}): F_V = ${N(t.FV)} N ≥ ${N(Fs)} N, ${m(`M_A = ${N(t.MA)} N·m`)}`,
        `c) ${eq(`A = π/4 · (${N(dw)}² − ${N(dh)}²) = ${N(A)} mm²`)}; ${eq(`p = ${N(t.FV)} N : ${N(A)} mm² = ${N(pp)} N/mm²`)}`,
        dz,
        ...(p.rb ? [`Hinweis: ${RB_HINWEIS}`] : []),
      ];
    },
  }),

  task({
    id: 'sv25', karte: 'reibschluss', stufe: 1, familie: 'rechnen', src: `${RB289}, Nr. 1d; ${TB(233)}`,
    title: 'Flächenpressung an der Kopfauflage',
    gen: erst({ d: 8 as 8 | 10 | 12 | 16, art: 'sechskant' as 'sechskant' | 'zylinder', reihe: 'fein' as 'fein' | 'mittel', kl: '8.8' as '8.8' | '10.9', rb: true }, () => ({ d: pick([8, 10, 12, 16] as const), art: pick(['sechskant', 'zylinder'] as const), reihe: pick(['fein', 'mittel'] as const), kl: pick(['8.8', '10.9'] as const), rb: false })),
    draw: (p) => B.kopfauflage({ dw: `${dName(p.art)} = ${N(DW[p.art][p.d])}`, dh: `d_h = ${N(DH[p.reihe][p.d])}`, FV: 'F_V', art: p.art }),
    text: (p) => `Eine ${p.art === 'sechskant' ? 'Sechskantschraube' : 'Zylinderschraube'} ${M(p.d)} – ${p.kl} ist kontrolliert angezogen (F_V = ${N(tabelle(p.d, p.kl, p.rb).FV)} N, ${tabQuelle(p.rb)}). ${p.art === 'zylinder' ? 'Kopfdurchmesser' : 'Auflagedurchmesser'} ${l(`${dName(p.art)} = ${N(DW[p.art][p.d])} mm`)}, Bohrung ${l(`d_h = ${N(DH[p.reihe][p.d])} mm`)}. Berechne a) die Auflagefläche A und b) die Flächenpressung p.`,
    asks: (p) => {
      const A = auflage(DW[p.art][p.d], DH[p.reihe][p.d]);
      return [num('a) A', 'mm²', A), num('b) p', 'N/mm²', pressung(tabelle(p.d, p.kl, p.rb).FV, A))];
    },
    fehler: (p) => [
      { ask: 0, v: Math.PI / 4 * (DW[p.art][p.d] - DH[p.reihe][p.d]) ** 2, msg: `Erst quadrieren, dann abziehen: ${dName(p.art)}² − d_h², nicht (${dName(p.art)} − d_h)².` },
      { ask: 0, v: Math.PI * (DW[p.art][p.d] ** 2 - DH[p.reihe][p.d] ** 2), msg: 'Kreisfläche mit π/4 · d², nicht π · d².' },
    ],
    tipps: () => ['Die Fläche ist ein Kreisring.', 'A_P = π/4 · (d_w² − d_h²), bei Zylinderschrauben d_k statt d_w (TB S. 233)', 'p_vorh = F_V : A_P'],
    loesung: (p) => {
      const dw = DW[p.art][p.d], dh = DH[p.reihe][p.d], A = auflage(dw, dh), FV = tabelle(p.d, p.kl, p.rb).FV;
      return [eq(`A = π/4 · (${dName(p.art)}² − d_h²)`), `a) ${eq(`A = π/4 · (${N(dw)}² − ${N(dh)}²) mm² = ${N(A)} mm²`)}`, `b) ${eq(`p = F_V : A = ${N(FV)} N : ${N(A)} mm² = ${N(FV / A)} N/mm²`)}`];
    },
  }),

  task({
    id: 'sv26', karte: 'reibschluss', stufe: 2, familie: 'umgekehrt', src: `${TB(230)}, Beispiel Scheibenkupplung`,
    title: 'Kupplung: welches Gewinde?',
    gen: erst({ MK: 256, n: 4, d: 80, mu: 0.2, nu: 2 }, () => {
      const liste = [4, 6, 8, 10, 12, 16, 20].map((g) => FV_HAND[g as Gewinde]!);
      for (;;) {
        const MK = rng(40, 900, 2), n = pick([3, 4, 6]), d = rng(60, 200, 10), mu = pick([0.15, 0.2, 0.25]), nu = pick([1.5, 2]);
        const F = fvErf(fbKupplung(MK, n, d / 1000), nu, mu);
        if (F > 44000 || !nichtKnapp(F, liste, 0.03)) continue;
        return { MK, n, d, mu, nu };
      }
    }),
    draw: (p) => B.kupplung({ n: p.n, d: `⌀${p.d}`, M: `M_K = ${p.MK} N·m`, F: 'F_B' }),
    text: (p) => `Eine Scheibenkupplung überträgt ${m(`M_K = ${p.MK} N·m`)} mit ${p.n} Zylinderschrauben 8.8 auf dem Lochkreis ${l(`d = ${p.d} mm`)}. μ = ${N(p.mu)}, Rutschsicherheit ν = ${N(p.nu)}. Die Schrauben werden von Hand angezogen. a) Umfangskraft F_B je Schraube? b) Erforderliche Vorspannkraft F_V erf? c) Welches Gewinde nach den Erfahrungswerten (TB S. 230: M6 7000 N, M8 10 000 N, M10 16 000 N, M12 23 000 N, M16 28 000 N, M20 44 000 N)?`,
    asks: (p) => {
      const FB = fbKupplung(p.MK, p.n, p.d / 1000), F = fvErf(FB, p.nu, p.mu);
      const L = [6, 8, 10, 12, 16, 20] as Gewinde[];
      const r = L.find((g) => FV_HAND[g]! >= F - 1e-9) ?? 4 as Gewinde;
      const i = Math.max(0, L.indexOf(r));
      const st = Math.min(Math.max(0, i - 1), L.length - 4);
      const opts = L.slice(st, st + 4);
      return [num('a) F_B', 'N', FB), num('b) F_V erf', 'N', F), {
        kind: 'choice', k: 'c) Gewinde', opts: opts.map(M), a: opts.indexOf(r),
        why: opts.map((g) => (g === r ? undefined : FV_HAND[g]! < F ? `${M(g)}: nur ${N(FV_HAND[g]!)} N, zu wenig.` : `${M(g)} hält, ist aber grösser als nötig.`)),
      }];
    },
    fehler: (p) => [{ ask: 0, v: p.MK / (p.n * p.d / 1000), msg: 'Hebelarm ist der Radius: d : 2.' }],
    tipps: () => ['F_B = M_K : (n · d/2)', 'F_V erf = ν · F_B : μ', 'Kleinstes Gewinde, dessen Erfahrungswert ≥ F_V erf ist.'],
    loesung: (p) => {
      const FB = fbKupplung(p.MK, p.n, p.d / 1000), F = fvErf(FB, p.nu, p.mu);
      return [eq('F_V erf = ν · F_B : μ'), `a) ${eq(`F_B = ${p.MK} N·m : (${p.n} · ${N(p.d / 2000, 3)} m) = ${N(FB)} N`)}`, `b) ${eq(`F_V erf = ${N(p.nu)} · ${N(FB)} N : ${N(p.mu)} = ${N(F)} N`)}`, 'c) In der Erfahrungstabelle das erste Gewinde mit F_v ≥ F_V erf wählen.'];
    },
  }),

  task({
    id: 'sv27', karte: 'reibschluss', stufe: 3, familie: 'fehler', src: `nach ${RB185}; Werte ${TB(232)}`,
    title: 'Fehler finden: Drehmoment der Kupplung',
    gen: erst({ n: 6, d: 10 as 8 | 10 | 12 | 16, mu: 0.2, nu: 1.5, LK: 140, z: 3 }, () => ({ n: pick([4, 6, 8]), d: pick([8, 10, 12, 16] as const), mu: pick([0.15, 0.2, 0.25]), nu: pick([1.5, 2]), LK: rng(80, 220, 10), z: rng(0, 3, 1) })),
    draw: (p) => B.kupplung({ n: p.n, d: `⌀${p.LK}`, M: 'M', F: 'F_R' }),
    text: (p) => {
      const Z = kupplungZeilen(p);
      return `Kupplung mit ${p.n} Schrauben ${M(p.d)} – 8.8 (F_V = ${N(TAB[p.d]['8.8'].FV)} N nach TB S. 232), Lochkreis ⌀${p.LK} mm, μ = ${N(p.mu)}, ν = ${N(p.nu)}. Tim rechnet das übertragbare Drehmoment:<br>${Z.map((z, i) => `${i + 1}) ${z.text}`).join('<br>')}<br>a) In welcher Zeile ist der erste Fehler? b) Wie gross ist M richtig?`;
    },
    asks: (p) => [{ kind: 'choice', k: 'a) Fehler in', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3', 'Zeile 4'], a: p.z, why: [0, 1, 2, 3].map((i) => (i === p.z ? undefined : 'Diese Zeile ist richtig (mit dem Wert der Zeile davor).')) }, num('b) M', 'N·m', kupplungM(p.n, TAB[p.d]['8.8'].FV, p.mu, p.nu, p.LK / 2000))],
    fehler: (p) => [{ ask: 1, v: kupplungZeilen(p)[3].wert, msg: 'Das ist Tims Resultat mit dem Fehler.' }],
    tipps: () => ['F_R = μ · F_V je Schraube, dann mal n, dann durch ν.', 'M = F · r mit r = Lochkreis : 2.'],
    loesung: (p) => {
      const FV = TAB[p.d]['8.8'].FV, r = p.LK / 2000;
      return [
        `Fehler in Zeile ${p.z + 1}: ${['F_R = μ · F_V (mal μ, nicht durch μ).', 'Alle Schrauben zählen: mal n.', 'Sicherheit: durch ν teilen, nicht mal ν.', 'Hebelarm ist der Radius r = d : 2.'][p.z]}`,
        eq('M = n · F_V · μ : ν · r'),
        eq(`M = ${p.n} · ${N(FV)} N · ${N(p.mu)} : ${N(p.nu)} · ${N(r, 3)} m = ${N(kupplungM(p.n, FV, p.mu, p.nu, r))} N·m`),
      ];
    },
  }),

  task({
    id: 'sv28', karte: 'reibschluss', stufe: 1, familie: 'schaetzen', src: TB(230),
    title: 'Kopfrechnen: Vorspannkraft für eine Querkraft',
    gen: erst({ FQ: 2, mu: 0.2, nu: 2, n: 2 }, () => ({ FQ: pick([1, 2, 3, 4, 5, 6]), mu: pick([0.1, 0.2, 0.25]), nu: pick([1.5, 2, 3]), n: pick([1, 2, 4]) })),
    draw: (p) => B.flachstaebe({ FQ: `F_Q = ${p.FQ} kN`, FN: 'F_V', n: p.n }),
    text: (p) => `Ohne Taschenrechner: Eine Querkraft ${f(`F_Q = ${p.FQ} kN`)} soll nur über Reibung gehalten werden. μ = ${N(p.mu)}, ν = ${N(p.nu)}, ${p.n === 1 ? 'eine Schraube' : `${p.n} Schrauben`}. Welche Vorspannkraft braucht jede Schraube (in kN)?`,
    asks: (p) => [num('F_V je Schraube', 'kN', p.nu * p.FQ / p.mu / p.n)],
    fehler: (p) => [{ ask: 0, v: p.nu * p.FQ * p.mu / p.n, msg: 'Durch μ teilen: Mit μ = 0,2 braucht es 5-mal so viel Normalkraft wie Reibkraft.' }],
    tipps: (p) => ['F_V erf = ν · F_Q : μ', `Durch ${N(p.mu)} teilen heisst mal ${N(1 / p.mu)}.`],
    loesung: (p) => [eq('F_V = ν · F_Q : μ : n'), eq(`F_V = ${N(p.nu)} · ${p.FQ} kN : ${N(p.mu)} : ${p.n} = ${N(p.nu * p.FQ / p.mu / p.n)} kN`), 'Merke: Reibschluss braucht eine grosse Vorspannkraft.'],
  }),

  task({
    id: 'sv29', karte: 'reibschluss', stufe: 3, familie: 'kette', knobel: true, src: `${RB186}, Nr. 4 (mit Annahmen)`,
    title: 'Spanneisen: reicht die Schraube?',
    gen: erst({ Fc: 6800, nu: 3, mu: 0.15, a: 35, b: 74, o: [[1, 0]], rb: true }, () => ({ Fc: rng(1000, 8000, 200), nu: pick([2, 2.5, 3]), mu: pick([0.1, 0.15, 0.2]), a: rng(25, 50, 5), b: rng(60, 100, 2), o: [mische(2)], rb: false })),
    draw: (p) => B.spanneisen({ a: `${p.a}`, b: `${p.b}`, Fc: `F_c = ${N(p.Fc)} N`, FN: 'F_N', FV: 'F_V' }),
    text: (p) => `Ein Werkstück wird mit zwei Spanneisen auf den Tisch gespannt. Die Schnittkraft ${f(`F_c = ${N(p.Fc)} N`)} muss durch Reibung gehalten werden, Sicherheit ν = ${N(p.nu)}, μ = ${N(p.mu)}. Annahmen: Jedes Spanneisen drückt mit F_N auf das Werkstück. Reibung wirkt oben (2 Spanneisen) und unten am Tisch (Normalkraft 2 · F_N), das Gewicht zählt nicht. Die Schraube sitzt ${p.a} mm vom Werkstück und ${p.b} mm vom Treppenbock. a) Reibungskraft je Spanneisen? b) F_N je Spanneisen? c) Vorspannkraft der Schraube? d) Reicht M10 – 8.8 (F_V = ${N(tabelle(10, '8.8', p.rb).FV)} N, ${tabQuelle(p.rb)})?`,
    asks: (p) => {
      const FR = p.nu * p.Fc / 4, FN = FR / p.mu, FV = FN * (p.a + p.b) / p.b, ok = tabelle(10, '8.8', p.rb).FV >= FV;
      return [num('a) F_R', 'N', FR), num('b) F_N', 'N', FN), num('c) F_V', 'N', FV), {
        kind: 'choice', k: 'd) M10 – 8.8 reicht?', opts: p.o[0].map((i) => ['Ja', 'Nein'][i]), a: p.o[0].indexOf(ok ? 0 : 1),
        why: p.o[0].map((i) => (i === (ok ? 0 : 1) ? undefined : `Vergleiche: nötig ${N(FV)} N, M10 – 8.8 gibt ${N(tabelle(10, '8.8', p.rb).FV)} N.`)),
      }];
    },
    fehler: (p) => [
      { ask: 0, v: p.nu * p.Fc / 2, msg: 'Es gibt 4 Reibstellen: oben 2 Spanneisen, unten der Tisch mit 2 · F_N. F_R = ν · F_c : 4.' },
      { ask: 2, v: p.nu * p.Fc / 4 / p.mu * p.b / (p.a + p.b), msg: 'Hebel verkehrt: Drehpunkt am Treppenbock. F_V · b = F_N · (a + b).' },
    ],
    tipps: () => ['Gesamte Reibkraft: μ · 2 · F_N (oben) + μ · 2 · F_N (unten) = ν · F_c.', 'F_N = F_R : μ', 'Spanneisen als Hebel, Drehpunkt am Treppenbock: F_V · b = F_N · (a + b).'],
    loesung: (p) => {
      const FR = p.nu * p.Fc / 4, FN = FR / p.mu, FV = FN * (p.a + p.b) / p.b;
      return [
        eq('4 · μ · F_N = ν · F_c'),
        `a) ${eq(`F_R = ν · F_c : 4 = ${N(p.nu)} · ${N(p.Fc)} N : 4 = ${N(FR)} N`)}`,
        `b) ${eq(`F_N = F_R : μ = ${N(FR)} N : ${N(p.mu)} = ${N(FN)} N`)}`,
        `c) ${eq(`F_V = F_N · (a + b) : b = ${N(FN)} N · ${p.a + p.b} mm : ${p.b} mm = ${N(FV)} N`)}`,
        (() => { const F10 = tabelle(10, '8.8', p.rb).FV; return `d) ${FV <= F10 ? `Ja, ${N(F10)} N reichen.` : `Nein, ${N(F10)} N reichen nicht. Grössere Schraube (z. B. M12 oder M16) oder Schraube näher ans Werkstück.`}`; })(),
      ];
    },
  }),

  // ================= Karte sicherung =================
  task({
    id: 'sv30', karte: 'sicherung', stufe: 1, familie: 'bild', src: `${FK(434)}–435; ${TB(234)}; ${NA('247')}`,
    title: 'Welche Art von Schraubensicherung?',
    gen: erst({ i: 3, o: [[2, 0, 3, 1]] }, () => ({ i: rng(0, ELEMENTE.length - 1, 1), o: [mische(4)] })),
    draw: (p) => B.element(ELEMENTE[p.i].e),
    text: (p) => `Das Bild zeigt: ${B.ELEMENT_NAME[ELEMENTE[p.i].e]}. Zu welcher Art gehört dieses Element (Schrauben der Klasse 8.8)?`,
    asks: (p) => {
      const arten: Art[] = ['setz', 'losdreh', 'verlier', 'unwirksam'];
      const r = ELEMENTE[p.i].art;
      const erkl: Record<Art, string> = {
        setz: 'Setzsicherungen gleichen Setzbeträge aus (z. B. Spannscheibe).',
        losdreh: 'Losdrehsicherungen verhindern jedes Losdrehen (z. B. Klebstoff, Sperrzähne).',
        verlier: 'Verliersicherungen lassen etwas Losdrehen zu, aber nichts fällt ab (z. B. Splint).',
        unwirksam: 'Unwirksam sind Federringe und Zahnscheiben ab 8.8.',
      };
      return [wahl('Art', p.o[0], ART_TEXT[r], arten.filter((a) => a !== r).map((a) => [ART_TEXT[a], erkl[a]] as [string, string]))];
    },
    tipps: () => ['Drei Gruppen: Setz-, Losdreh-, Verliersicherung. Dazu unwirksame Elemente.', 'Federnde Scheiben sind ab 8.8 flach gedrückt.'],
    loesung: (p) => [`${ART_TEXT[ELEMENTE[p.i].art]}. ${ELEMENTE[p.i].why}`],
  }),

  task({
    id: 'sv31', karte: 'sicherung', stufe: 1, familie: 'begruenden', src: `${NA('246')}; ${FK(434)}`,
    title: 'Lockern oder Losdrehen?',
    gen: erst({ i: 2, o: [[1, 2, 0]] }, () => ({ i: rng(0, 2, 1), o: [mische(3)] })),
    draw: (p) => B.verbindung({ art: 'durchsteck', FB: p.i === 2 ? undefined : 'F_B', FV: 'F_V', titel: 'Vorspannkraft nimmt ab' }),
    text: (p) => [
      'Nach einigen Stunden Betrieb sind die Rauheitsspitzen unter dem Schraubenkopf und im Gewinde eingeebnet. Die Vorspannkraft ist kleiner. Wie heisst das?',
      'Eine Verbindung an einem heissen Bauteil verliert mit der Zeit Vorspannkraft, weil der Werkstoff langsam fliesst. Wie heisst das?',
      'Starke, wechselnde Querkräfte lassen die Teile in der Trennfuge hin und her rutschen. Die Mutter dreht sich von selbst auf. Wie heisst das?',
    ][p.i],
    asks: (p) => {
      const W: [string, string][] = [
        ['Setzen', 'Setzen ist das Einebnen der Rauheiten (Lockern durch axiale Kräfte).'],
        ['Kriechen', 'Kriechen ist das zeitabhängige Fliessen des Werkstoffs (Lockern).'],
        ['Losdrehen', 'Losdrehen kommt von Relativbewegungen durch dynamische Querkräfte.'],
      ];
      const rest = W.filter((_, j) => j !== p.i);
      return [wahl('Ursache', p.o[0], W[p.i][0], rest)];
    },
    tipps: () => ['Lockern (axial): Setzen und Kriechen. Losdrehen: dynamische Querkräfte (NA S. 246).', 'Setzen = Rauheiten, Kriechen = Fliessen mit der Zeit, Losdrehen = Rutschen in der Trennfuge.'],
    loesung: (p) => [[
      'Setzen (Lockern). Abhilfe: wenige Trennfugen, glatte Flächen, Spannscheiben, hohe Vorspannkraft (TB S. 234).',
      'Kriechen (Lockern). Abhilfe: geeigneter Werkstoff, kleinere Flächenpressung, lange Klemmlänge.',
      'Losdrehen. Abhilfe: Losdrehsicherung (Klebstoff, Sperrzahn) oder grössere Klemmlänge L_k ≥ 5 · d.',
    ][p.i]],
  }),

  task({
    id: 'sv32', karte: 'sicherung', stufe: 2, familie: 'rechnen', src: `${NA('246')} und 248`,
    title: 'Klemmlänge und Sicherung',
    gen: erst({ d: 10, t1: 12, t2: 15, o: [[2, 0, 1]] }, () => ({ d: pick([6, 8, 10, 12, 16]), t1: rng(8, 40, 1), t2: rng(9, 60, 1), o: [mische(3)] })), // L_k > d, sonst fällt der Fehlwert d : L_k mit L_k : d zusammen
    draw: (p) => B.verbindung({ art: 'durchsteck', Lk: 'L_k', titel: `${M(p.d)}: Teile ${p.t1} mm und ${p.t2} mm` }),
    text: (p) => `Zwei Teile (${l(`${p.t1} mm`)} und ${l(`${p.t2} mm`)} dick) werden mit einer Durchsteckschraube ${M(p.d)} verbunden. Es wirken dynamische Querkräfte. a) Wie gross ist das Klemmlängenverhältnis L_k : d? b) Was gilt nach dem Normen-Auszug?`,
    asks: (p) => {
      const x = (p.t1 + p.t2) / p.d, genug = x >= 5;
      const opts = ['Ohne weitere Massnahmen ausreichend gesichert.', 'Sicherungsmassnahme nach Tabelle vorsehen.', 'Ein Federring unter der Mutter genügt.'];
      const a = genug ? 0 : 1;
      return [num('a) L_k : d', '', x, { d: 2 }), {
        kind: 'choice', k: 'b) Regel', opts: p.o[0].map((i) => opts[i]), a: p.o[0].indexOf(a),
        why: p.o[0].map((i) => (i === a ? undefined : i === 2 ? 'Federringe sind ab 8.8 unwirksam.' : `L_k : d = ${N(x, 2)}. Grenze: 5.`)),
      }];
    },
    fehler: (p) => [{ ask: 0, v: p.d / (p.t1 + p.t2), msg: 'Umgekehrt: L_k : d, also Klemmlänge durch Durchmesser.' }],
    tipps: () => ['Klemmlänge L_k = Dicke aller verspannten Teile.', 'NA S. 246: L_k ≥ 5 · d mit wenigen Trennfugen gilt ohne weitere Massnahmen als gesichert.'],
    loesung: (p) => {
      const x = (p.t1 + p.t2) / p.d;
      return [eq('L_k = t_1 + t_2'), eq(`L_k = ${p.t1} mm + ${p.t2} mm = ${p.t1 + p.t2} mm`), `a) ${eq(`L_k : d = ${p.t1 + p.t2} : ${p.d} = ${N(x, 2)}`)}`, `b) ${x >= 5 ? 'L_k ≥ 5 · d: ohne weitere Massnahmen ausreichend gesichert.' : 'L_k < 5 · d und dynamische Querkräfte: Sicherung vorsehen (NA Tab. 247/1) oder längere Klemmlänge (Hülse).'}`];
    },
  }),

  task({
    id: 'sv33', karte: 'sicherung', stufe: 2, familie: 'bild', src: `${NA('248')}, Fig. 248/1`,
    title: 'Bild deuten: Gestaltung der Schraubenstelle',
    gen: erst({ r: [2, 0, 3, 1], q: 0 }, () => ({ r: mische(4), q: rng(0, 3, 1) })),
    draw: (p) => B.gestaltung(p.r),
    text: (p) => [
      'Welches Bild zeigt die Gestaltung mit der höchsten Losdrehsicherheit?',
      'Welches Bild zeigt die Gestaltung mit der kleinsten Losdrehsicherheit?',
      'Welches Bild zeigt eine Schraube mit Dehnschaft und zurückversetztem Gewindeloch?',
      'Welches Bild zeigt eine längere Verschraubung mit zurückversetztem Gewindeloch, aber ohne Dehnschaft und Hülse?',
    ][p.q],
    asks: (p) => {
      const ziel = [3, 0, 2, 1][p.q];
      return [{ kind: 'choice', k: 'Bild', opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf(ziel), why: p.r.map((f2, i) => (f2 === ziel ? undefined : `${'ABCD'[i]}: ${B.FALL_NAMEN[f2]} (Fall ${['I', 'II', 'III', 'IV'][f2]}).`)) }];
    },
    tipps: () => ['Fall I bis IV: Losdrehsicherheit steigt (NA S. 248).', 'Je länger die Klemmlänge und je elastischer die Schraube, desto besser.'],
    loesung: (p) => [`Bild ${'ABCD'[p.r.indexOf([3, 0, 2, 1][p.q])]}.`, 'I kurze Verschraubung (L_k < 2d) → II zurückversetztes Gewindeloch → III dazu Dehnschaft → IV Klemmhülse (L_k ≥ 5d).'],
  }),

  task({
    id: 'sv34', karte: 'sicherung', stufe: 2, familie: 'begruenden', src: `${FK(434)}; ${NA('244')}`,
    title: 'Begründen: Federring und Vorspannkraft',
    gen: erst({ i: 0, o: [[1, 3, 2, 0]] }, () => ({ i: rng(0, 2, 1), o: [mische(4)] })),
    draw: (p) => (p.i === 2 ? B.federbild({ FB: true }) : B.element(p.i === 0 ? 'federring' : 'spannscheibe')),
    text: (p) => [
      'Warum sind Federringe und Zahnscheiben bei Schrauben ab Festigkeitsklasse 8.8 unwirksam?',
      'Warum kann man kleinere Schrauben verwenden, wenn die Vorspannkraft ganz ausgenützt wird (z. B. drehwinkelgesteuertes Anziehen)?',
      'Der Normen-Auszug vergleicht die Schraubenverbindung mit Federn. Was gilt?',
    ][p.i],
    asks: (p) => {
      const S: [string, [string, string][]][] = [
        ['Die grosse Vorspannkraft drückt sie flach, sie federn nicht mehr.', [
          ['Sie sind zu weich und brechen beim Anziehen sofort.', 'Sie brechen nicht. Sie werden flach gedrückt und federn nicht mehr.'],
          ['Sie rosten schnell und verlieren darum ihre Wirkung.', 'Korrosion ist nicht der Grund. Die Federwirkung fehlt.'],
          ['Sie passen nicht unter einen Kopf mit Telleransatz.', 'Das ist nicht der Grund. Die Federwirkung fehlt bei grosser Kraft.'],
        ]],
        ['Die Streuung ist klein, man muss weniger Reserve einrechnen.', [
          ['Die Reibung ist kleiner, die Schraube wird weniger belastet.', 'Die Reibung bleibt. Entscheidend ist die kleine Streuung der Vorspannkraft.'],
          ['Die Schraube wird härter und darum fester.', 'Anziehen härtet die Schraube nicht.'],
          ['Die Mutter trägt dann einen Teil der Kraft selbst.', 'Die Kraft geht immer durch Schraube und Mutter.'],
        ]],
        ['Schraube wie Zugfeder, Teile wie Druckfeder; die Schraube soll elastischer sein.', [
          ['Schraube wie Druckfeder, Teile wie Zugfeder; die Teile sollen elastischer sein.', 'Vertauscht: Die Schraube wird gestreckt (Zug), die Teile werden gepresst (Druck).'],
          ['Schraube wie Zugfeder, Teile wie Druckfeder; die Teile sollen elastischer sein.', 'Die Schraube soll elastischer sein als die Teile (NA S. 244).'],
          ['Schraube und Teile wie Zugfedern; beide sollen gleich elastisch sein.', 'Die Teile werden zusammengedrückt, nicht gezogen.'],
        ]],
      ];
      return [wahl('Antwort', p.o[0], S[p.i][0], S[p.i][1])];
    },
    tipps: () => ['Denke an die Grösse der Vorspannkraft.', 'Schraube = gestreckt, Teile = gepresst.'],
    loesung: (p) => [[
      'Ab 8.8 ist die Vorspannkraft so gross, dass Federringe, Zahn- und Fächerscheiben flach liegen und nicht mehr federn (FK S. 434). Setzsicherung: Spannscheibe.',
      'Beim drehwinkel- oder streckgrenzgesteuerten Anziehen streut F_V wenig. So reicht eine kleinere Schraube (FK S. 435).',
      'Die Schraube wird wie eine Zugfeder gestreckt, die Teile wie eine Druckfeder gepresst. Die Schraube soll elastischer sein als die Teile (NA S. 244).',
    ][p.i]],
  }),

  task({
    id: 'sv35', karte: 'sicherung', stufe: 2, familie: 'rechnen', src: `${FK(428)}, Beispiel Tr20x4`,
    title: 'Ist das Gewinde selbsthemmend?',
    gen: erst({ FS: 8, alpha: 3.64, mu: 0.1, o: [[0, 1]] }, () => ({ FS: rng(2, 20, 1), alpha: pick([2.5, 3.64, 4.5, 6, 8, 10, 12, 15]), mu: pick([0.05, 0.1, 0.12, 0.15]), o: [mische(2)] })),
    draw: (p) => B.ebene({ alpha: `α = ${N(p.alpha)}°`, FS: `F_S = ${p.FS} kN`, zeigeTeile: true }),
    text: (p) => `Ein Gewinde mit dem Steigungswinkel ${l(`α = ${N(p.alpha)}°`)} wird in Achsrichtung mit ${f(`F_S = ${p.FS} kN`)} belastet. Reibungszahl μ = ${N(p.mu)}. Berechne a) die Hangabtriebskraft F_H, b) die Normalkraft F_N, c) die Reibungskraft F_R und d) entscheide, ob das Gewinde selbsthemmend ist.`,
    asks: (p) => {
      const e = schiefeEbene(p.FS * 1000, p.alpha, p.mu);
      return [num('a) F_H', 'N', e.FH), num('b) F_N', 'N', e.FN), num('c) F_R', 'N', e.FR), {
        kind: 'choice', k: 'd) selbsthemmend?', opts: p.o[0].map((i) => ['Ja, F_H < F_R', 'Nein, F_H > F_R'][i]), a: p.o[0].indexOf(e.haelt ? 0 : 1),
        why: p.o[0].map((i) => (i === (e.haelt ? 0 : 1) ? undefined : `F_H = ${N(e.FH)} N, F_R = ${N(e.FR)} N.`)),
      }];
    },
    fehler: (p) => {
      const e = schiefeEbene(p.FS * 1000, p.alpha, p.mu);
      return [{ ask: 0, v: e.FN, msg: 'sin und cos vertauscht: F_H = F_S · sin α (klein bei kleinem α).' }];
    },
    tipps: () => ['Die abgewickelte Schraubenlinie ist eine schiefe Ebene.', 'F_H = F_S · sin α, F_N = F_S · cos α, F_R = μ · F_N.', 'Selbsthemmend, wenn F_H kleiner ist als F_R.'],
    loesung: (p) => {
      const e = schiefeEbene(p.FS * 1000, p.alpha, p.mu);
      return [eq('F_H = F_S · sin α'), `a) ${eq(`F_H = ${N(p.FS * 1000)} N · sin ${N(p.alpha)}° = ${N(e.FH)} N`)}`, `b) ${eq(`F_N = ${N(p.FS * 1000)} N · cos ${N(p.alpha)}° = ${N(e.FN)} N`)}`, `c) ${eq(`F_R = ${N(p.mu)} · ${N(e.FN)} N = ${N(e.FR)} N`)}`, `d) ${e.haelt ? 'F_H < F_R: selbsthemmend. Befestigungsgewinde sind immer selbsthemmend.' : 'F_H > F_R: nicht selbsthemmend (wie beim Kugelgewindetrieb). Die Spindel braucht eine Lageregelung.'}`];
    },
  }),

  task({
    id: 'sv36', karte: 'sicherung', stufe: 3, familie: 'rechnen', src: `${FK(431)}; ${TB(214)}`,
    title: 'Dehnschraube: Schaftdurchmesser',
    gen: erst({ d: 12 as Gewinde, o: [[2, 0, 1, 3]] }, () => ({ d: pick([8, 10, 12, 16, 20, 24] as Gewinde[]), o: [mische(4)] })),
    draw: (p) => B.verbindung({ art: 'dehn', FV: 'F_V', Lk: 'L_k', titel: `Dehnschraube ${M(p.d)}` }),
    text: (p) => `Für eine Pleuelstange ist eine Dehnschraube ${M(p.d)} vorgesehen. Kerndurchmesser ${l(`d_3 = ${N(REGEL[p.d].d3, 2)} mm`)} (TB S. 214). a) Wie gross ist der Schaftdurchmesser etwa (90 % von d_3)? b) Warum braucht sie keine Schraubensicherung?`,
    asks: (p) => [num('a) d_T', 'mm', 0.9 * REGEL[p.d].d3, { d: 2 }), wahl('b) Grund', p.o[0], 'Der lange, dünne Schaft dehnt sich elastisch und hält F_V.', [
      ['Der dicke Schaft füllt die Bohrung und sperrt die Querkraft.', 'Das wäre die Passschraube.'],
      ['Das Gewinde ist selbstsichernd, weil es feiner geschnitten ist.', 'Die Dehnschraube hat normales Gewinde. Es geht um den elastischen Schaft.'],
      ['Der Schaft ist gehärtet und kann darum nicht setzen.', 'Härte ist nicht der Grund. Der Schaft wirkt wie eine Feder.'],
    ])],
    fehler: (p) => [{ ask: 0, v: 0.9 * p.d, msg: 'Nicht vom Nenndurchmesser, sondern vom Kerndurchmesser d_3 ausgehen.' }],
    tipps: () => ['FK S. 431: Schaft ≈ 90 % des Kerndurchmessers.', 'd_T ≈ 0,9 · d_3'],
    loesung: (p) => [eq('d_T ≈ 0,9 · d_3'), `a) ${eq(`d_T ≈ 0,9 · ${N(REGEL[p.d].d3, 2)} mm = ${N(0.9 * REGEL[p.d].d3, 2)} mm`)}`, 'b) Der lange, dünne Schaft wird beim Anziehen elastisch gedehnt (wie eine Feder). Setzbeträge ändern F_V kaum. Dehnschrauben müssen mit hoher Vorspannkraft montiert werden.'],
  }),
];

// ---------- Zeilen für «Fehler finden» ----------
function zeilenFehler(p: { F: number; n: number; kl: Klasse; z: number }) {
  const [z1, z2] = p.kl.split('.').map(Number);
  const FB = p.z === 0 ? p.F * p.n : p.F / p.n;
  const Re = p.z === 1 ? z1 * 100 : z1 * z2 * 10;
  const sz = p.z === 2 ? Re * 2.5 : Re / 2.5;
  const S = p.z === 3 ? FB * sz / 1000 : FB / sz;
  return [
    { text: p.z === 0 ? `F_B = F · n = ${N(p.F)} N · ${p.n} = ${N(FB)} N` : `F_B = F : n = ${N(p.F)} N : ${p.n} = ${N(FB)} N`, wert: FB },
    { text: p.z === 1 ? `R_e = ${z1} · 100 = ${Re} N/mm²` : `R_e = ${z1} · ${z2} · 10 = ${Re} N/mm²`, wert: Re },
    { text: p.z === 2 ? `σ_zul = R_e · 2,5 = ${N(sz)} N/mm²` : `σ_zul = R_e : 2,5 = ${N(sz)} N/mm²`, wert: sz },
    { text: p.z === 3 ? `S = F_B · σ_zul : 1000 = ${N(S)} mm²` : `S = F_B : σ_zul = ${N(S)} mm²`, wert: S },
  ];
}
function kupplungZeilen(p: { n: number; d: 8 | 10 | 12 | 16; mu: number; nu: number; LK: number; z: number }) {
  const FV = TAB[p.d]['8.8'].FV;
  const FR = p.z === 0 ? FV / p.mu : p.mu * FV;
  const Fn = p.z === 1 ? FR : p.n * FR;
  const Fs = p.z === 2 ? Fn * p.nu : Fn / p.nu;
  const r = p.z === 3 ? p.LK / 1000 : p.LK / 2000;
  return [
    { text: p.z === 0 ? `F_R = F_V : μ = ${N(FR)} N` : `F_R = μ · F_V = ${N(FR)} N`, wert: FR },
    { text: p.z === 1 ? `alle Schrauben: F = F_R = ${N(Fn)} N` : `alle Schrauben: F = ${p.n} · F_R = ${N(Fn)} N`, wert: Fn },
    { text: p.z === 2 ? `mit Sicherheit: F · ν = ${N(Fs)} N` : `mit Sicherheit: F : ν = ${N(Fs)} N`, wert: Fs },
    { text: `M = ${N(Fs)} N · ${N(r, 3)} m = ${N(Fs * r)} N·m`, wert: Fs * r },
  ];
}
