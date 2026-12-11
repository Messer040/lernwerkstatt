// Aufgaben zum Kapitel «Qualitätsmanagement» (Paket P24, 11.12.2026).
// Nach Fachkunde Metall 58. Aufl. S. 72–92 und Tabellenbuch Metall 48. Aufl. S. 286–294. Eigene Worte, Werte und Bilder.
// Rechnungen in `rechnen.ts`, Buchbeispiele im Test `tests/qualitaet-buch.test.ts`.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { RF, W, ord } from '../../maschinen/hilfe';
import { mische } from '../../maschinen/getriebearten/aufgaben';
import { rechenweg, type Zeile } from '../../mathe/formelsatz';
import * as B from './bilder';
import * as R from './rechnen';

const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
const TB = (s: string) => `nach Tabellenbuch Metall S. ${s}`;
type X = [string, string];
const abc = 'abcdefgh';
const NB = ' ';
const pz = (v: number, d = 2) => `${fmt(v, d)}${NB}%`;
const mm = (v: number, d = 3) => `${fmt(v, d)}${NB}mm`;
const um = (v: number, d = 1) => `${fmt(v, d)}${NB}µm`;
const chf = (v: number) => `${fmt(v, 0)}${NB}CHF`;
const r = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
/** Fehlwerte: endlich, positiv, klar neben der Lösung, nicht doppelt. */
const klar = (ts: Task[]): Task[] => ts.map((t) => (t.fehler ? {
  ...t,
  fehler: (p) => {
    const a = t.asks(p);
    return t.fehler!(p).filter((e, i, l) => {
      const x = a[e.ask];
      return Number.isFinite(e.v) && e.v > 0 && 'v' in x && Math.abs(e.v - x.v) > 2 * (x.tol ?? 0.015) * Math.abs(x.v)
        && l.findIndex((q) => q.ask === e.ask && Math.abs(q.v - e.v) < 1e-9 + 0.01 * Math.abs(e.v)) === i;
    });
  },
} : t));
/** Toleranz für einen absoluten Spielraum. */
const abs = (spiel: number, v: number) => Math.max(0.0005, spiel / Math.abs(v));
/** n verschiedene Elemente aus einer Liste. */
const ziehe = <T>(l: readonly T[], n: number): T[] => mische(l.length).slice(0, n).map((i) => l[i]);

// ---------- Grundlagen ----------
type Bereich = 'planung' | 'lenkung' | 'sicherung' | 'verbesserung';
const BEREICH: Record<Bereich, { name: string; was: string; faelle: string[] }> = {
  planung: { name: 'Qualitätsplanung', was: 'plant vor der Fertigung Ziele, Abläufe und Mittel', faelle: ['Vor dem Serienstart werden Qualitätsziele, Prüfmittel und Kosten festgelegt.', 'Für ein neues Teil wird bestimmt, welche Abläufe und Mittel nötig sind.'] },
  lenkung: { name: 'Qualitätslenkung', was: 'überwacht die laufende Fertigung und beseitigt Fehlerursachen', faelle: ['Während der Fertigung wird alle 15 min gemessen und die Maschine nachgestellt.', 'Eine Störung in der laufenden Fertigung wird gesucht und ihre Ursache beseitigt.'] },
  sicherung: { name: 'Qualitätssicherung', was: 'weist nach, dass die Forderungen erfüllt sind, und schafft Vertrauen', faelle: ['Dem Kunden wird mit Prüfprotokollen gezeigt, dass alle Forderungen erfüllt sind.', 'Ein Bericht belegt, dass im ganzen Ablauf richtig geprüft und dokumentiert wurde.'] },
  verbesserung: { name: 'Qualitätsverbesserung', was: 'verbessert laufend, damit die Kunden zufriedener werden', faelle: ['Ein Team sucht laufend kleine Verbesserungen, damit die Kunden zufriedener sind.', 'Nach einer Kundenumfrage wird der Ablauf Schritt für Schritt besser gemacht.'] },
};
const BEREICHE = Object.keys(BEREICH) as Bereich[];

const NORM = [
  { n: 'ISO 9000', f: 'Welche Norm beschreibt die Grundsätze und legt die Begriffe des QM fest?', was: 'beschreibt die Grundsätze und legt die Begriffe des Qualitätsmanagements fest.' },
  { n: 'ISO 9001', f: 'Nach welcher Norm wird ein QM-System zertifiziert (Nachweisnorm)?', was: 'legt die Anforderungen an ein QM-System fest. Nach ihr wird zertifiziert (Nachweisnorm).' },
  { n: 'ISO 9004', f: 'Welche Norm ist ein Leitfaden, um das QM-System wirksamer zu machen?', was: 'ist ein Leitfaden für Wirksamkeit, Wirtschaftlichkeit und Verbesserung des QM-Systems.' },
  { n: 'ISO 19011', f: 'Welche Norm ist die Anleitung für Audits von Managementsystemen?', was: 'ist die Anleitung für das Auditieren von Qualitäts- und Umweltmanagementsystemen.' },
];

type Audit = 'produkt' | 'prozess' | 'system';
const AUDIT: Record<Audit, { name: string; fall: string; was: string }> = {
  produkt: { name: 'Produktaudit', fall: 'Fertige Pumpen werden aus Sicht des Kunden auf Funktion, Sicherheit und Zeichnungsmasse untersucht.', was: 'prüft das Produkt gegen Zeichnung, Normen und Kundenforderungen' },
  prozess: { name: 'Prozessaudit', fall: 'Der Ablauf beim Härten wird auf Stabilität, Wirksamkeit und Wirtschaftlichkeit geprüft.', was: 'prüft einen Ablauf auf Stabilität, Effektivität und Effizienz' },
  system: { name: 'Systemaudit', fall: 'Das ganze QM-System der Firma wird auf Wirksamkeit und Schwachstellen beurteilt.', was: 'beurteilt das ganze QM-System einer Firma' },
};
const AUDITS = Object.keys(AUDIT) as Audit[];

const AUSSAGEN: { s: string; w: boolean; g: string }[] = [
  { s: 'Eine gute Endprüfung allein garantiert fehlerfreie Produkte.', w: false, g: 'Prüfen findet Fehler nur. Fehlerfrei wird es erst durch sichere Prozesse (Qualitätslenkung).' },
  { s: 'Fehler vermeiden ist wirtschaftlicher als Fehler beseitigen.', w: true, g: 'Nacharbeit, Ausschuss und Reklamationen kosten viel. Darum: «Mach’s gleich richtig».' },
  { s: 'Für die Qualität ist nur die QS-Abteilung verantwortlich.', w: false, g: 'Jeder Mitarbeiter ist in seinem Arbeitsbereich für die Qualität verantwortlich.' },
  { s: 'Die Zertifizierung ist freiwillig, aber viele Kunden verlangen sie.', w: true, g: 'Sie ist freiwillig. Ohne Zertifikat kommt ein Zulieferer aber kaum zu grossen Kunden.' },
  { s: 'Ein Zertifikat gilt ohne Ablauf, solange die Firma besteht.', w: false, g: 'Ein Zertifikat wird üblicherweise für drei Jahre vergeben.' },
  { s: 'Zur Qualität gehören auch Liefertreue und Kundendienst.', w: true, g: 'Qualität ist mehr als das Teil: auch Termine, Beratung und Service zählen.' },
  { s: 'Qualität heisst: immer das teuerste Material verwenden.', w: false, g: 'Qualität heisst: die festgelegten und die vorausgesetzten Kundenforderungen erfüllen.' },
  { s: 'Eine 100-%-Prüfung ist sicherer, aber teurer als eine Stichprobe.', w: true, g: 'Darum prüft man 100 % nur bei kritischen Teilen.' },
  { s: 'Ein Fehler, den erst der Kunde findet, kostet gleich viel wie in der Entwicklung.', w: false, g: 'Zehnerregel: Die Kosten steigen pro Stufe etwa um das Zehnfache.' },
  { s: 'Beim KVP verbessern alle Mitarbeiter in kleinen Schritten.', w: true, g: 'KVP (Kaizen) setzt auf kleine Schritte, Gruppenarbeit und alle Mitarbeiter.' },
];

// ---------- Merkmale und Fehler ----------
type Merkmal = 'mess' | 'zaehl' | 'attr' | 'ordnung';
const MERKMAL: Record<Merkmal, { name: string; bsp: string[]; was: string }> = {
  mess: { name: 'messbares Merkmal', bsp: ['Durchmesser einer Welle', 'Rautiefe einer Dichtfläche', 'Ebenheit einer Platte', 'Länge eines Bolzens'], was: 'Ein Messwert kann jeden Zahlenwert annehmen.' },
  zaehl: { name: 'zählbares Merkmal', bsp: ['gefertigte Werkstücke je Stunde', 'Umdrehungen bis zum Bruch', 'Anzahl Hübe einer Presse je Minute'], was: 'Ergebnis ist ein Zählwert: eine ganze Zahl.' },
  attr: { name: 'attributives Merkmal', bsp: ['Funktion i. O. oder n. i. O.', 'Gewinde lässt sich einschrauben: ja oder nein', 'Fehler je Prüfeinheit (Fehlersammelkarte)'], was: 'Es betrifft eine Eigenschaft: in Ordnung oder nicht.' },
  ordnung: { name: 'Ordnungsmerkmal', bsp: ['Lackierung der Qualität 1, 2 oder 3', 'Endmass der Toleranzklasse 0, 1 oder 2', 'Bewertung: sehr gut, gut oder schlecht'], was: 'Die Werte haben eine Reihenfolge, wie Noten.' },
};
const MERKMALE = Object.keys(MERKMAL) as Merkmal[];

type FArt = 'kritisch' | 'haupt' | 'neben';
const FEHLERART: Record<FArt, { name: string; bsp: string[]; was: string }> = {
  kritisch: { name: 'kritischer Fehler', bsp: ['Anriss im Bremssattel eines Autos', 'Korrosion am Lenksystem eines Autos', 'Anriss in der Kette eines Hebezeugs'], was: 'Er macht die Lage für Personen gefährlich oder verursacht sehr hohe Folgekosten.' },
  haupt: { name: 'Hauptfehler', bsp: ['Scheibenwischer funktioniert nicht', 'Pumpe fördert nur die halbe Menge', 'Kupplung rutscht schon bei halber Last'], was: 'Er führt zu einem Ausfall oder setzt die Brauchbarkeit stark herab.' },
  neben: { name: 'Nebenfehler', bsp: ['Kratzer im Lack der Abdeckung', 'Fensterheber läuft etwas schwer', 'Typenschild klebt leicht schief'], was: 'Er setzt die Brauchbarkeit nicht wesentlich herab.' },
};
const FARTEN = Object.keys(FEHLERART) as FArt[];
const STUFEN = ['Entwicklung', 'Fertigung', 'Endprüfung', 'beim Kunden'];

// ---------- Werkzeuge ----------
const WERKZEUG: { name: string; fall: string; zweck: string }[] = [
  { name: 'Fehlersammelkarte', fall: 'Du willst während einer Schicht notieren, welche Fehlerarten wie oft vorkommen.', zweck: 'Fehler nach Art und Anzahl zählen' },
  { name: 'Pareto-Diagramm', fall: 'Du willst zeigen, welche wenigen Fehlerarten den grössten Teil aller Fehler ausmachen.', zweck: 'Fehler nach Häufigkeit ordnen' },
  { name: 'Ursache-Wirkungs-Diagramm', fall: 'Ihr sammelt im Team alle möglichen Ursachen eines Problems und ordnet sie nach den M.', zweck: 'Ursachen eines Problems nach den M ordnen' },
  { name: 'Histogramm', fall: 'Du willst sehen, wie 50 gemessene Durchmesser verteilt sind.', zweck: 'die Verteilung von Messwerten zeigen' },
  { name: 'Korrelationsdiagramm', fall: 'Du willst prüfen, ob die Rautiefe mit dem Vorschub zusammenhängt.', zweck: 'den Zusammenhang zweier Grössen zeigen' },
  { name: 'Flussdiagramm', fall: 'Du willst den Ablauf einer Prüfung mit allen Verzweigungen darstellen.', zweck: 'einen Ablauf mit Verzweigungen darstellen' },
  { name: 'Qualitätsregelkarte', fall: 'Du willst den Mittelwert jeder Stichprobe über die Zeit verfolgen und rechtzeitig eingreifen.', zweck: 'Kennwerte über die Zeit verfolgen' },
];

const FEHLERNAMEN = ['Grat', 'Druckstelle', 'Mass zu gross', 'Kratzer', 'Winkelfehler', 'Gewinde fehlt'];

type M5 = 'Mensch' | 'Maschine' | 'Material' | 'Methode' | 'Mitwelt';
const M5S: M5[] = ['Mensch', 'Maschine', 'Material', 'Methode', 'Mitwelt'];
/** Ursachen je Hauptast: [kurz fürs Bild, lang für die Frage]. */
const URSACHE: Record<M5, [string, string][]> = {
  Mensch: [['nicht geschult', 'Der neue Bediener wurde nicht eingeschult.'], ['müde', 'Der Bediener ist nach der Nachtschicht müde.'], ['Zeitdruck', 'Der Bediener arbeitet unter grossem Zeitdruck.']],
  Maschine: [['Lager defekt', 'Das Spindellager hat Spiel.'], ['Futter spannt schief', 'Das Spannfutter spannt das Teil schief.'], ['Wärmeverzug', 'Die Spindel dehnt sich beim Warmlaufen.']],
  Material: [['Härte schwankt', 'Die Härte der Rohteile schwankt.'], ['andere Charge', 'Eine neue Charge hat eine andere Festigkeit.'], ['Spannungen', 'Die Rohteile haben innere Spannungen vom Walzen.']],
  Methode: [['Schnittdaten', 'Die Schnittgeschwindigkeit ist falsch gewählt.'], ['Arbeitsfolge', 'Die Arbeitsfolge ist ungünstig.'], ['Prüfverfahren', 'Das Prüfverfahren ist für das Merkmal ungeeignet.']],
  Mitwelt: [['Halle zu warm', 'In der Halle ist es am Nachmittag 30 °C warm.'], ['Erschütterung', 'Die Presse nebenan erschüttert den Boden.'], ['Staub', 'Schleifstaub liegt auf den Messflächen.']],
};
const WIRKUNG: [string, string][] = [['Bohrung', 'zu gross'], ['Rautiefe', 'zu gross'], ['Zahnflanken', 'verschleissen'], ['Welle', 'nicht rund']];

// ---------- Histogramm deuten ----------
type Histo = 'gut' | 'verschoben' | 'breit' | 'misch';
const HISTO: Record<Histo, { name: string; tun: string; warum: string }> = {
  gut: { name: 'mittig, schmal, eine Glocke', tun: 'weiter fertigen und beobachten', warum: 'Die Werte liegen mittig und weit weg von den Grenzen.' },
  verschoben: { name: 'zu nahe an einer Grenze', tun: 'Maschine auf die Mitte nachstellen', warum: 'Die Streuung ist klein, aber die Lage ist verschoben.' },
  breit: { name: 'mittig, aber zu breit', tun: 'Ursachen der Streuung suchen', warum: 'Die Lage stimmt, die Streuung ist für die Toleranz zu gross.' },
  misch: { name: 'zwei Gipfel: Mischverteilung', tun: 'Teile trennen, einzeln auswerten', warum: 'Zwei Gipfel: Teile von zwei Maschinen, Serien oder Werkstoffen gemischt.' },
};
const HISTOS = Object.keys(HISTO) as Histo[];
const phi = (z: number) => {
  // Normalverteilung, Näherung nach Abramowitz/Stegun
  const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
};
function histoDaten(art: Histo, j: number) {
  const g = Array.from({ length: 13 }, (_, i) => r(24.94 + i * 0.01, 2));
  const anteil = (mu: number, sd: number) => (a: number, b: number) => phi((b - mu) / sd) - phi((a - mu) / sd);
  const fs = {
    gut: [anteil(25 + j, 0.009)],
    verschoben: [anteil(25.026 + j, 0.008)],
    breit: [anteil(25 + j, 0.022)],
    misch: [anteil(24.982 + j, 0.006), anteil(25.02 + j, 0.006)],
  }[art];
  const n = g.slice(0, -1).map((a, i) => Math.round((80 / fs.length) * fs.reduce((s, f) => s + f(a, g[i + 1]), 0)));
  return { g, n };
}

// ---------- Prozessverläufe ----------
const VERLAUF: Record<R.Verlauf, { name: string; tun: string; erkl: string }> = {
  natuerlich: { name: 'natürlicher Verlauf', tun: 'ohne Eingriff weiter fertigen und beobachten', erkl: 'Etwa 2/3 der Werte liegen innerhalb ± s, alle innerhalb der Eingriffsgrenzen.' },
  ueber: { name: 'Überschreiten der Eingriffsgrenze', tun: 'eingreifen, Teile seit letzter Probe 100 % prüfen', erkl: 'Ein Wert liegt ausserhalb der Eingriffsgrenze.' },
  run: { name: 'Run', tun: 'unterbrechen, Lage ergründen und nachstellen', erkl: '7 oder mehr Werte in Folge liegen auf einer Seite der Mittellinie.' },
  trend: { name: 'Trend', tun: 'unterbrechen, Verschleiss an Werkzeug suchen', erkl: '7 oder mehr Werte in Folge steigen oder fallen.' },
  middle: { name: 'Middle Third', tun: 'prüfen, was besser wurde oder ob beschönigt', erkl: 'Mindestens 15 Werte in Folge liegen innerhalb ± s.' },
  perioden: { name: 'Perioden', tun: 'Einflüsse wie mehrere Messgeräte untersuchen', erkl: 'Die Werte wechseln regelmässig um die Mittellinie.' },
};
const VERLAEUFE = Object.keys(VERLAUF) as R.Verlauf[];

type Lage = 'innen' | 'warn' | 'aussen' | 'sklein';
const LAGE: Record<Lage, { fall: string; tun: string; warum: string }> = {
  innen: { fall: 'liegt innerhalb der Warngrenzen', tun: 'weiter fertigen, Prozess ist beherrscht', warum: 'Innerhalb der Warngrenzen ist der Prozess beherrscht.' },
  warn: { fall: 'liegt zwischen Warn- und Eingriffsgrenze', tun: 'weiter fertigen, Prüfintervall verkürzen', warum: 'Es droht eine systematische Veränderung. Darum öfter prüfen.' },
  aussen: { fall: 'liegt über der oberen Eingriffsgrenze', tun: 'stoppen, Teile 100 % prüfen, Ursache weg', warum: 'Ausserhalb der Eingriffsgrenze: Produktion stoppen, aussortieren, Ursache beseitigen.' },
  sklein: { fall: 'liegt in der s-Spur unter der unteren Eingriffsgrenze', tun: 'Streuung wurde kleiner: Grund festhalten', warum: 'Eine kleinere Streuung ist eine Verbesserung. Man klärt, woher sie kommt.' },
};
const LAGEN = Object.keys(LAGE) as Lage[];

const KARTE = [
  { name: 'Urwertkarte', fall: 'Es liegen erst wenige Werte vor. Du trägst alle Einzelwerte ein, als Vorstufe.' },
  { name: 'x̃-R-Karte', fall: 'Du führst die Karte von Hand an der Maschine, auch in rauer Umgebung.' },
  { name: 'x̄-s-Karte', fall: 'Ein Rechner wertet aus. Lage und Streuung sollen sehr empfindlich überwacht werden.' },
];

// ---------- Fehler finden ----------
type Ff = 'sechs' | 'mitte' | 'gross';
interface P22 { art: Ff; nenn: number; a: number; x: number; s: number }
const ugw22 = (p: P22) => r(p.nenn - p.a, 3), ogw22 = (p: P22) => r(p.nenn + p.a, 3);
const dk22 = (p: P22) => R.dkrit(p.x, ugw22(p), ogw22(p));
function weg22(p: P22): Zeile[] {
  const u = ugw22(p), o = ogw22(p), dk = dk22(p), gross = Math.max(p.x - u, o - p.x);
  const dWert = p.art === 'mitte' ? p.a : p.art === 'gross' ? gross : dk;
  const n = p.art === 'sechs' ? 6 : 3;
  return [
    { nr: '1)', l: 'T', r: `${fmt(o, 3)} mm − ${fmt(u, 3)} mm = ${fmt(o - u, 3)} mm` },
    { nr: '2)', l: 'Δkrit', r: `${fmt(dWert, 3)} mm` },
    { nr: '3)', l: 'C_mk', r: `[Δkrit|${n} · s]` },
    { nr: '4)', l: 'C_mk', r: fmt(dWert / (n * p.s), 2) },
  ];
}
const FF_ZEILE: Record<Ff, number> = { sechs: 3, mitte: 2, gross: 2 };
const FF_WARUM: Record<Ff, string> = {
  sechs: 'In Zeile 3 steht 6 · s. Bei C_mk rechnet man mit 3 · s, denn Δkrit ist nur eine Seite der Verteilung.',
  mitte: 'In Zeile 2 steht die halbe Toleranz. Δkrit ist der Abstand vom Mittelwert x̄ zur näheren Grenze, nicht von der Toleranzmitte.',
  gross: 'In Zeile 2 steht der grössere Abstand. Δkrit ist der kleinere Abstand vom Mittelwert zur Grenze.',
};

const verlaufP = (art: R.Verlauf) => ({ art, w: R.verlauf(art), f: ziehe([0, 1, 2, 3, 4], 3), o: ord(4, 4) });
function lageP(l: Lage, int: number, takt: number) {
  const w = R.verlauf('natuerlich', 10);
  w[9] = { innen: 1.1, warn: 2.25, aussen: 2.9, sklein: -2.85 }[l];
  return { l, w, int, takt, o: ord(4) };
}

const LISTE: Task[] = [
  // ================= Grundlagen =================
  task({
    id: 'qm1', karte: 'grundlagen', stufe: 1, familie: 'begruenden', title: 'Arbeitsbereiche des QM zuordnen', src: FK('72'),
    gen: () => { const b = ziehe(BEREICHE, 3); return { b, f: b.map((x) => pick(BEREICH[x].faelle)), o: ord(4, 4, 4) }; },
    draw: () => B.bereiche(),
    text: () => 'Das Qualitätsmanagement hat vier Arbeitsbereiche. Zu welchem Bereich gehört die Tätigkeit?',
    asks: (p) => p.b.map((x, i) => W(`${abc[i]}) ${p.f[i]}`, p.o[i], BEREICH[x].name, BEREICHE.filter((y) => y !== x).map((y): X => [BEREICH[y].name, `Die ${BEREICH[y].name} ${BEREICH[y].was}.`]))),
    tipps: () => ['Frage dich: vor, während oder nach der Fertigung? Oder geht es um laufendes Besserwerden?', 'Planung = vorher. Lenkung = während, Ursachen beseitigen. Sicherung = Nachweis.', 'Verbesserung = kontinuierlich, Kundenzufriedenheit steigern.'],
    loesung: (p) => [...p.b.map((x, i) => `${abc[i]}) <b>${BEREICH[x].name}</b>: Sie ${BEREICH[x].was}.`), 'Für die Qualität in seinem Bereich ist jeder Mitarbeiter verantwortlich.'],
  }),
  task({
    id: 'qm2', karte: 'grundlagen', stufe: 1, familie: 'begruenden', title: 'Die Normenreihe ISO 9000', src: FK('73') + ' · ' + TB('286'),
    gen: () => ({ q: ziehe([0, 1, 2, 3], 2), o: ord(4, 4), wahr: pick([true, false]) }),
    text: () => 'Die Normen der ISO-9000-Familie helfen beim Aufbau und bei der Zertifizierung von QM-Systemen. Welche Norm passt?',
    asks: (p) => [
      ...p.q.map((qi, i) => W(`${abc[i]}) ${NORM[qi].f}`, p.o[i], NORM[qi].n,
        NORM.filter((_, j) => j !== qi).map((x): X => [x.n, `${x.n} ${x.was}`]))),
      RF(`c) ${p.wahr ? 'Nach ISO 9004 allein kann man sich nicht zertifizieren lassen.' : 'ISO 9004 ist die Nachweisnorm für die Zertifizierung.'}`, p.wahr, p.wahr ? 'Doch: ISO 9004 ist ein Leitfaden, keine Zertifizierungsgrundlage.' : 'Nachweisnorm ist ISO 9001. ISO 9004 ist ein Leitfaden zur Verbesserung.'),
    ],
    tipps: () => ['9000 = Grundlagen und Begriffe.', '9001 = Anforderungen, danach wird zertifiziert.', '9004 = Leitfaden Verbesserung, 19011 = Audits.'],
    loesung: (p) => [...p.q.map((qi, i) => `${abc[i]}) <b>${NORM[qi].n}</b> ${NORM[qi].was}`), `c) ${p.wahr ? 'Richtig' : 'Falsch'}: Zertifiziert wird nach ISO 9001. ISO 9004 ist ein Leitfaden.`, 'Ganz heissen sie DIN EN ISO 9000, 9001 und 9004 sowie (DIN EN) ISO 19011.'],
  }),
  task({
    id: 'qm3', karte: 'grundlagen', stufe: 2, familie: 'begruenden', title: 'Audit, Zertifikat und KVP', src: FK('90–91'),
    gen: () => ({ a: pick(AUDITS), b: pick([0, 1]), c: pick([0, 1]), o: ord(3, 4, 4) }),
    text: (p) => `a) ${AUDIT[p.a].fall} Welches Audit ist das?`,
    asks: (p) => [
      W('a) Auditart', p.o[0], AUDIT[p.a].name, AUDITS.filter((x) => x !== p.a).map((x): X => [AUDIT[x].name, `Das ${AUDIT[x].name} ${AUDIT[x].was}.`])),
      p.b === 0
        ? W('b) Was passt zum KVP (Kaizen)?', p.o[1], 'kleine Schritte, alle Mitarbeiter, Gruppenarbeit', [
          ['grosse Sprünge, hohe Investitionen, Spezialisten', 'Das ist eine Innovation, kein KVP.'],
          ['viel Prüfen am Ende, Aussortieren, Nacharbeit', 'Nacharbeit ist beim KVP Verschwendung.'],
          ['ein Projekt pro Jahr, danach ist es fertig', 'KVP endet nie: Es ist ein kontinuierlicher Prozess.']])
        : W('b) Was gilt beim KVP als Verschwendung?', p.o[1], 'Wartezeiten und unnötige Transporte', [
          ['Gruppenarbeit und Schulung im Team', 'Das braucht der KVP: Teams und Schulung.'],
          ['Prüfen gleich nach der Fertigung', 'Früh prüfen hilft, Fehler früh zu finden.'],
          ['kleine Verbesserungen im Alltag', 'Das ist genau der KVP.']]),
      p.c === 0
        ? W('c) Wer zertifiziert ein QM-System?', p.o[2], 'eine unabhängige, anerkannte Stelle', [
          ['die eigene QS-Abteilung der Firma', 'Das wäre ein internes Audit, keine Zertifizierung.'],
          ['der wichtigste Kunde der Firma', 'Ein Kunde macht ein Lieferantenaudit, kein Zertifikat.'],
          ['das Messlabor der eigenen Firma', 'Das Messlabor prüft Teile, nicht das QM-System.']])
        : W('c) Wie lange gilt ein Zertifikat üblicherweise?', p.o[2], '3 Jahre', [['1 Jahr', 'Üblich sind drei Jahre.'], ['10 Jahre', 'Üblich sind drei Jahre.'], ['unbefristet', 'Es läuft ab. Üblich sind drei Jahre.']]),
    ],
    tipps: () => ['Produkt, Prozess oder ganzes System: Was wird angeschaut?', 'KVP = Kaizen: kleine Schritte, alle machen mit. Verschwendung = alles ohne Wertsteigerung.', 'Zertifiziert wird von einer unabhängigen, akkreditierten Gesellschaft, meist für drei Jahre.'],
    loesung: (p) => [
      `a) <b>${AUDIT[p.a].name}</b>: Es ${AUDIT[p.a].was}.`,
      p.b === 0 ? 'b) <b>Kleine Schritte, alle Mitarbeiter, Gruppenarbeit.</b> Grosse Sprünge mit hohen Investitionen sind Innovationen.' : 'b) <b>Wartezeiten und unnötige Transporte</b> steigern den Wert nicht. Weitere: Überproduktion, Bestände, Nacharbeit, unnötige Wege.',
      p.c === 0 ? 'c) <b>Eine unabhängige, akkreditierte Zertifizierungsgesellschaft</b> (z. B. SQS, TÜV, DQS).' : 'c) Üblich sind <b>3 Jahre</b>. Dazwischen gibt es Überwachungsaudits.',
    ],
  }),
  task({
    id: 'qm4', karte: 'grundlagen', stufe: 2, familie: 'fehler', title: 'Stimmt das? Sprüche aus der Werkstatt', src: 'Kreativ · ' + FK('72–91'),
    gen: () => {
      for (;;) { const a = ziehe(AUSSAGEN, 4); if (a.some((x) => x.w) && a.some((x) => !x.w)) return { a }; }
    },
    text: () => 'In der Pause wird über Qualität diskutiert. Welche Aussagen stimmen?',
    asks: (p) => p.a.map((x, i) => RF(`${abc[i]}) ${x.s}`, x.w, x.g)),
    tipps: () => ['Qualität = Kundenforderungen erfüllen, nicht «am teuersten».', 'Fehler vermeiden ist billiger als Fehler finden.', 'Jeder ist für seine Qualität verantwortlich.'],
    loesung: (p) => p.a.map((x, i) => `${abc[i]}) <b>${x.w ? 'richtig' : 'falsch'}</b>: ${x.g}`),
  }),

  // ================= Merkmale und Fehler =================
  task({
    id: 'qm5', karte: 'merkmale', stufe: 1, familie: 'begruenden', title: 'Welche Art Qualitätsmerkmal?', src: FK('74'),
    gen: () => { const m = ziehe(MERKMALE, 3); return { m, b: m.map((x) => pick(MERKMAL[x].bsp)), o: ord(4, 4, 4, 3) }; },
    text: () => 'Ordne jedes Merkmal einer Art zu.',
    asks: (p) => [
      ...p.m.map((x, i) => W(`${abc[i]}) ${p.b[i]}`, p.o[i], MERKMAL[x].name, MERKMALE.filter((y) => y !== x).map((y): X => [MERKMAL[y].name, `${MERKMAL[y].name[0].toUpperCase()}${MERKMAL[y].name.slice(1)}: ${MERKMAL[y].was}`]))),
      W('d) Messbare und zählbare Merkmale sind zusammen', p.o[3], 'quantitative Merkmale', [['qualitative Merkmale', 'Qualitativ sind attributive Merkmale und Ordnungsmerkmale.'], ['attributive Merkmale', 'Attributiv heisst: Eigenschaft, i. O. oder n. i. O.']]),
    ],
    tipps: () => ['Gibt es eine Zahl mit Einheit? Dann messbar.', 'Ganze Zahl durch Zählen? Zählbar. Nur i. O. / n. i. O.? Attributiv.', 'Stufen wie Noten (1, 2, 3)? Ordnungsmerkmal.'],
    loesung: (p) => [...p.m.map((x, i) => `${abc[i]}) <b>${MERKMAL[x].name}</b>. ${MERKMAL[x].was}`), 'd) Messbar und zählbar = <b>quantitativ</b>. Attributiv und Ordnung = qualitativ.'],
  }),
  task({
    id: 'qm6', karte: 'merkmale', stufe: 1, familie: 'begruenden', title: 'Kritisch, Haupt- oder Nebenfehler?', src: FK('74'),
    gen: () => { const f = ziehe(FARTEN, 3); return { f, b: f.map((x) => pick(FEHLERART[x].bsp)), o: ord(3, 3, 3) }; },
    text: () => 'Fehler am fertigen Produkt teilt man nach Sicherheit und Brauchbarkeit ein. Welche Fehlerart ist das?',
    asks: (p) => p.f.map((x, i) => W(`${abc[i]}) ${p.b[i]}`, p.o[i], FEHLERART[x].name, FARTEN.filter((y) => y !== x).map((y): X => [FEHLERART[y].name, `${FEHLERART[y].name}: ${FEHLERART[y].was}`]))),
    tipps: () => ['Sind Personen in Gefahr? Dann kritisch.', 'Fällt die Funktion aus oder ist sie stark eingeschränkt? Hauptfehler.', 'Nur ein Schönheitsfehler oder kleine Einschränkung? Nebenfehler.'],
    loesung: (p) => p.f.map((x, i) => `${abc[i]}) <b>${FEHLERART[x].name}</b>: ${FEHLERART[x].was}`),
  }),
  task({
    id: 'qm7', karte: 'merkmale', stufe: 2, familie: 'rechnen', title: 'Zehnerregel der Fehlerkosten', src: FK('74') + ' · ' + TB('288'),
    gen: erst({ k0: 5, i: 3 }, () => ({ k0: pick([2, 4, 5, 8, 12, 20]), i: pick([2, 3]) })),
    draw: (p) => B.zehnerregel(STUFEN, p.k0, false),
    text: (p) => `Ein Zeichnungsfehler an einem Teil wird in der Entwicklung entdeckt. Ihn zu beheben kostet ${chf(p.k0)}. Nach der Zehnerregel steigen die Kosten von Stufe zu Stufe etwa um den Faktor 10 (Stufen im Bild).<br>a) Was kostet der gleiche Fehler, wenn er erst ${STUFEN[p.i] === 'beim Kunden' ? 'beim Kunden' : `bei der ${STUFEN[p.i]}`} gefunden wird?<br>b) Um welchen Faktor ist das teurer als in der Entwicklung?`,
    asks: (p) => [{ k: 'a) Kosten', unit: 'CHF', v: R.zehner(p.k0, p.i), d: 0 }, { k: 'b) Faktor', unit: '', v: 10 ** p.i, d: 0 }],
    fehler: (p) => [
      { ask: 0, v: p.k0 * 10 * p.i, msg: 'Du hast 10 · Stufen gerechnet. Pro Stufe wird mit 10 multipliziert: 10 · 10 · …' },
      { ask: 0, v: R.zehner(p.k0, p.i - 1), msg: 'Eine Stufe zu wenig. Zähle die Schritte ab der Entwicklung.' },
      { ask: 0, v: R.zehner(p.k0, p.i + 1), msg: 'Eine Stufe zu viel. Die Entwicklung selbst zählt nicht als Schritt.' },
      { ask: 1, v: 10 * p.i, msg: 'Nicht 10 · Stufen, sondern 10 hoch Stufen.' },
    ],
    tipps: () => ['Jede Stufe weiter: Kosten × 10.', `Zähle die Schritte von der Entwicklung bis zur gesuchten Stufe.`, 'Kosten = Kosten in der Entwicklung · 10^Schritte.'],
    loesung: (p) => [
      `Schritte von der Entwicklung bis «${STUFEN[p.i]}»: ${p.i}`,
      `a) Kosten = ${chf(p.k0)} · 10^${p.i} = <b>${chf(R.zehner(p.k0, p.i))}</b>`,
      `b) Faktor 10^${p.i} = <b>${fmt(10 ** p.i, 0)}</b>`,
      'Darum: Fehler früh finden oder gar nicht machen. «Mach’s gleich richtig.»',
    ],
    loesungsbild: (p) => B.zehnerregel(STUFEN, p.k0),
  }),
  task({
    id: 'qm8', karte: 'merkmale', stufe: 2, familie: 'rechnen', title: 'Null-Fehler-Strategie: 99 % reicht nicht', src: FK('74'),
    gen: erst({ n: 100, q: 99 }, () => ({ n: pick([10, 20, 30, 50, 80]), q: pick([98, 99, 99.5]) })),
    text: (p) => `An einer Fertigungslinie arbeiten ${p.n} Mitarbeiter nacheinander. Jeder macht seinen Schritt zu ${pz(p.q, 1)} fehlerfrei. Fehlerhafte Teile werden einfach weitergegeben.<br>a) Wie viel Prozent der Fertigteile sind am Ende fehlerfrei?<br>b) Wie viel Prozent haben mindestens einen Fehler?`,
    asks: (p) => { const a = R.fehlerfrei(p.q / 100, p.n); return [{ k: 'a) fehlerfrei', unit: '%', v: a, d: 1 }, { k: 'b) mit Fehler', unit: '%', v: 100 - a, d: 1 }]; },
    fehler: (p) => [
      { ask: 0, v: 100 - p.n * (100 - p.q), msg: 'Die Fehler darf man nicht einfach abziehen. Jeder Schritt multipliziert: q · q · q …' },
      { ask: 0, v: p.q, msg: 'Das ist nur ein einzelner Schritt. Es sind viele Schritte nacheinander.' },
      { ask: 1, v: 100 - p.q, msg: 'Das gilt nur für einen Schritt. Rechne zuerst a).' },
    ],
    tipps: () => ['Jeder Schritt lässt nur einen Teil der guten Teile gut.', `Anteil fehlerfrei = q^n (q als Dezimalzahl, z. B. 0,99).`, 'Mit Fehler = 100 % − fehlerfrei.'],
    loesung: (p) => {
      const a = R.fehlerfrei(p.q / 100, p.n);
      return [`a) Anteil fehlerfrei = q^n = ${fmt(p.q / 100, 3)}^${p.n} · 100 % = <b>${pz(a, 1)}</b>`, `b) mit Fehler = 100 % − ${pz(a, 1)} = <b>${pz(100 - a, 1)}</b>`, 'Kleine Fehler in jedem Schritt summieren sich. Ziel ist darum: null Fehler in jedem Schritt.'];
    },
  }),
  task({
    id: 'qm9', karte: 'merkmale', stufe: 1, familie: 'rechnen', title: 'Wahrscheinlichkeit und Stichprobe hochrechnen', src: TB('288') + ' · ' + FK('82'),
    gen: erst({ m: 400, g: 10, N: 2400, n: 80, f: 2 }, () => { const n = pick([50, 80, 125, 200]); return { m: pick([200, 250, 400, 500, 800]), g: rng(3, 16, 1), N: n * pick([12, 16, 20, 24, 30, 40]), n, f: rng(1, 4, 1) }; }),
    text: (p) => `a) In einer Kiste liegen m = ${p.m} Werkstücke. g = ${p.g} davon haben einen Massfehler. Wie gross ist die Wahrscheinlichkeit P, ein fehlerhaftes Teil zu greifen?<br>b) Aus einem Los mit N = ${fmt(p.N, 0)} Bolzen prüfst du eine zufällige Stichprobe mit n = ${p.n} Stück. ${p.f} ${p.f === 1 ? 'Bolzen ist' : 'Bolzen sind'} zu weich. Mit wie vielen fehlerhaften Bolzen im ganzen Los musst du rechnen?`,
    asks: (p) => [{ k: 'a) P', unit: '%', v: R.wahrscheinlichkeit(p.g, p.m), d: 2 }, { k: 'b) fehlerhaft im Los', unit: 'Stück', v: R.hochrechnen(p.f, p.n, p.N), d: 0 }],
    fehler: (p) => [
      { ask: 0, v: p.g / p.m, msg: 'Das ist der Anteil als Dezimalzahl. Mal 100 %.' },
      { ask: 0, v: (p.m / p.g), msg: 'Umgekehrt: fehlerhafte Teile durch alle Teile.' },
      { ask: 1, v: (p.f / p.N) * p.n, msg: 'Umgekehrt: Anteil in der Stichprobe (f : n) mal das ganze Los N.' },
    ],
    tipps: () => ['P = g : m · 100 %', 'Die Stichprobe ist repräsentativ: Der Anteil ist im Los gleich gross.', 'Fehlerhafte im Los = f : n · N'],
    loesung: (p) => [`a) P = g : m · 100 % = ${p.g} : ${p.m} · 100 % = <b>${pz(R.wahrscheinlichkeit(p.g, p.m))}</b>`, `b) Anteil in der Stichprobe = ${p.f} : ${p.n} = ${pz((p.f / p.n) * 100)}`, `fehlerhaft im Los = f : n · N = ${p.f} : ${p.n} · ${fmt(p.N, 0)} = <b>${fmt(R.hochrechnen(p.f, p.n, p.N), 0)} Stück</b>`, 'Das gilt nur, wenn die Stichprobe repräsentativ ist: zufällig aus dem ganzen Los gezogen.'],
  }),
  task({
    id: 'qm10', karte: 'merkmale', stufe: 2, familie: 'bild', title: 'Prüfplan lesen', src: FK('79'),
    gen: erst({ n2: 5, int: 15, q: 0, o: ord(3, 3, 4) }, () => ({ n2: pick([3, 5]), int: pick([10, 15, 20, 30]), q: pick([0, 1]), o: ord(3, 3, 4) })),
    draw: (p) => B.pruefplan([
      { merkmal: 'Länge 40 h11', mittel: 'Messschieber', n: '1', methode: '1/V', zeit: 'jede Stunde' },
      { merkmal: '⌀ 25 E6 innen', mittel: 'Innenmessgerät', n: String(p.n2), methode: '1/V', zeit: `alle ${p.int} min` },
      { merkmal: 'gratfrei', mittel: 'Sichtprüfung', n: String(p.n2), methode: '1/A', zeit: `alle ${p.int} min` },
      { merkmal: 'Koaxialität', mittel: 'Formmessgerät', n: '1', methode: '3/V', zeit: 'jede Schicht' },
    ]),
    text: (p) => `Prüfmethode im Plan: 1 = Prüfung durch Mitarbeiter, 2 = durch QS-Abteilung, 3 = durch Messlabor. V = variabel (messend), A = attributiv (Eigenschaft). n = Stichprobenumfang.<br>a) Wer prüft die Koaxialität?<br>b) Wie wird «gratfrei» geprüft?<br>c) Wie viele Teile werden für den Innendurchmesser pro Stunde gemessen?<br>d) ${p.q === 0 ? 'Die Rohre für die Buchse kommen von einem Zulieferer. Welche Prüfung kommt vor ihrer Freigabe?' : 'Vor dem Versand prüfst du Funktion und Anschlussmasse. Wie heisst diese Prüfung?'}`,
    asks: (p) => [
      W('a) Koaxialität', p.o[0], 'das Messlabor', [['der Mitarbeiter', 'Methode 3 heisst: Messlabor.'], ['die QS-Abteilung', 'Die QS-Abteilung hätte die Ziffer 2.']]),
      W('b) gratfrei', p.o[1], 'attributiv: i. O. oder n. i. O.', [['variabel: mit Messwert in mm', 'V wäre messend. Hier steht A.'], ['gar nicht, nur bei Reklamation', 'Es steht im Prüfplan, also wird es geprüft.']]),
      { k: 'c) Teile pro Stunde', unit: 'Stück', v: (p.n2 * 60) / p.int, d: 0 },
      W('d) Prüfung', p.o[2], p.q === 0 ? 'Wareneingangsprüfung' : 'Endprüfung', [[p.q === 0 ? 'Endprüfung' : 'Wareneingangsprüfung', p.q === 0 ? 'Die Endprüfung kommt vor dem Versand.' : 'Die Wareneingangsprüfung ist für zugelieferte Teile.'], ['Zwischenprüfung', 'Zwischenprüfungen finden im Arbeitsablauf statt.'], ['Produktaudit', 'Ein Audit ist eine Untersuchung des Systems, keine laufende Prüfung.']]),
    ],
    fehler: (p) => [{ ask: 2, v: p.n2, msg: `Das ist eine Stichprobe. In einer Stunde gibt es ${60 / p.int} Stichproben.` }, { ask: 2, v: 60 / p.int, msg: `Das ist die Zahl der Stichproben. Jede hat ${p.n2} Teile.` }],
    tipps: () => ['Lies die Ziffer vor dem Schrägstrich: wer prüft. Danach: V oder A.', 'Teile pro Stunde = n · Stichproben pro Stunde.', 'Wareneingang → Zwischenprüfungen → Endprüfung.'],
    loesung: (p) => ['a) 3/V: <b>das Messlabor</b>, messend.', 'b) 1/A: Mitarbeiter, <b>attributiv</b> (Eigenschaft i. O. / n. i. O.).', `c) ${60 / p.int} Stichproben pro Stunde · ${p.n2} Teile = <b>${fmt((p.n2 * 60) / p.int, 0)} Teile</b>`, `d) <b>${p.q === 0 ? 'Wareneingangsprüfung' : 'Endprüfung'}</b>. ${p.q === 0 ? 'Zugelieferte Teile dürfen erst nach der Freigabe verwendet werden.' : 'Fehlerhafte Teile werden gesperrt oder nachgearbeitet.'}`],
  }),

  // ================= Werkzeuge =================
  task({
    id: 'qm11', karte: 'werkzeuge', stufe: 1, familie: 'begruenden', title: 'Welches Qualitätswerkzeug passt?', src: FK('75–77'),
    gen: () => { const w = ziehe(WERKZEUG.map((_, i) => i), 3); return { w, falsch: w.map((i) => ziehe(WERKZEUG.map((_, j) => j).filter((j) => j !== i), 3)), o: ord(4, 4, 4) }; },
    text: () => 'Wähle für jede Aufgabe das passende Qualitätswerkzeug.',
    asks: (p) => p.w.map((wi, i) => W(`${abc[i]}) ${WERKZEUG[wi].fall}`, p.o[i], WERKZEUG[wi].name, p.falsch[i].map((j): X => [WERKZEUG[j].name, `${WERKZEUG[j].name}: ${WERKZEUG[j].zweck}. Das passt hier nicht.`]))),
    tipps: () => ['Fehler zählen: Fehlersammelkarte. Wichtigste Fehler zeigen: Pareto.', 'Ursachen suchen: Ursache-Wirkungs-Diagramm (Fischgräte).', 'Verteilung: Histogramm. Zusammenhang zweier Grössen: Korrelationsdiagramm. Ablauf: Flussdiagramm.'],
    loesung: (p) => p.w.map((wi, i) => `${abc[i]}) <b>${WERKZEUG[wi].name}</b>`),
  }),
  task({
    id: 'qm12', karte: 'werkzeuge', stufe: 2, familie: 'rechnen', title: 'Fehlersammelkarte auswerten', src: TB('294'),
    gen: erst({ n: 50, k: [[0, 1, 0, 2, 0, 1, 0, 0, 1], [1, 2, 0, 1, 3, 1, 2, 0, 1], [0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 0, 1, 0, 0, 0, 1, 0, 0]], namen: [0, 1, 2, 3], f: 2 }, () => {
      const m = rng(5, 8, 1);
      for (;;) {
        const k = Array.from({ length: 4 }, (_, i) => Array.from({ length: m }, () => rng(0, i === 1 ? 3 : 2, 1))), f = rng(0, 3, 1);
        if (k[f].some((c) => c > 0)) return { n: pick([20, 25, 32, 50]), k, namen: ziehe([0, 1, 2, 3, 4, 5], 4), f };
      }
    }),
    draw: (p) => B.fehlersammelkarte({ n: p.n, arten: p.k.map((c, i) => ({ k: `F${i + 1}`, name: FEHLERNAMEN[p.namen[i]], n: c })) }),
    text: (p) => `Aus der Fertigung wurden ${p.k[0].length} Stichproben mit je n = ${p.n} Teilen geprüft und die Fehler in die Karte eingetragen.<br>a) Wie viele Teile wurden insgesamt geprüft?<br>b) Wie viel Prozent der geprüften Teile haben den Fehler F${p.f + 1} (${FEHLERNAMEN[p.namen[p.f]]})?<br>c) Wie viel Prozent macht F${p.f + 1} an allen gefundenen Fehlern aus?`,
    asks: (p) => {
      const m = p.k[0].length, sf = p.k[p.f].reduce((a, b) => a + b, 0), ges = p.k.flat().reduce((a, b) => a + b, 0);
      return [{ k: 'a) geprüft', unit: 'Stück', v: m * p.n, d: 0 }, { k: `b) F${p.f + 1}`, unit: '%', v: R.fehlerProzent(sf, p.n, m), d: 2 }, { k: `c) Anteil F${p.f + 1}`, unit: '%', v: R.anteil(sf, ges), d: 1 }];
    },
    fehler: (p) => {
      const m = p.k[0].length, sf = p.k[p.f].reduce((a, b) => a + b, 0), ges = p.k.flat().reduce((a, b) => a + b, 0);
      return [
        { ask: 1, v: (sf / p.n) * 100, msg: 'Du hast nur durch n geteilt. Geprüft wurden n · m Teile.' },
        { ask: 1, v: (sf / m) * 100, msg: 'Du hast durch die Zahl der Stichproben geteilt. Geprüft wurden n · m Teile.' },
        { ask: 1, v: R.anteil(sf, ges), msg: 'Das ist der Anteil an allen Fehlern. Gefragt ist der Anteil an allen geprüften Teilen.' },
        { ask: 2, v: R.fehlerProzent(sf, p.n, m), msg: 'Das ist der Anteil an den geprüften Teilen. Gefragt ist der Anteil an allen Fehlern.' },
      ];
    },
    tipps: () => ['Geprüft = n · m.', 'Fehler in % = Σ Fehler dieser Art : (n · m) · 100 %', 'Anteil an allen Fehlern = Σ dieser Art : Σ aller Fehler · 100 %'],
    loesung: (p) => {
      const m = p.k[0].length, sf = p.k[p.f].reduce((a, b) => a + b, 0), ges = p.k.flat().reduce((a, b) => a + b, 0);
      return [`a) n · m = ${p.n} · ${m} = <b>${m * p.n} Teile</b>`, `b) Fehler in % = Σ : (n · m) · 100 % = ${sf} : ${m * p.n} · 100 % = <b>${pz(R.fehlerProzent(sf, p.n, m))}</b>`, `c) Anteil = ${sf} : ${ges} · 100 % = <b>${pz(R.anteil(sf, ges), 1)}</b>`, 'Die Fehlersammelkarte ist oft die Grundlage für ein Pareto-Diagramm.'];
    },
  }),
  task({
    id: 'qm13', karte: 'werkzeuge', stufe: 2, familie: 'bild', title: 'Pareto-Diagramm lesen', src: TB('294') + ' · ' + FK('75'),
    gen: erst({ rows: [{ k: 'F2', n: 14 }, { k: 'F6', n: 12 }, { k: 'F1', n: 4 }, { k: 'F3', n: 3 }, { k: 'F4', n: 1 }, { k: 'F5', n: 1 }], o: ord(4) }, () => {
      const z = ziehe([1, 2, 3, 4, 5, 6], 6);
      const a = rng(14, 30, 1), b = rng(Math.round(a * 0.5), a - 2, 1), c = rng(3, Math.min(8, b - 1), 1), d = rng(2, c, 1), e = rng(1, d, 1), f = rng(1, e, 1);
      return { rows: [a, b, c, d, e, f].map((n, i) => ({ k: `F${z[i]}`, n })), o: ord(4) };
    }),
    draw: (p) => B.pareto({ rows: p.rows }),
    text: (p) => `Die Fehler einer Bauteilzuführung sind nach Häufigkeit geordnet (insgesamt ${p.rows.reduce((a, x) => a + x.n, 0)} Fehler).<br>a) Wie viel Prozent aller Fehler sind ${p.rows[0].k}?<br>b) Wie viel Prozent machen ${p.rows[0].k} und ${p.rows[1].k} zusammen aus?<br>c) Wo setzt du zuerst an?`,
    asks: (p) => {
      const g = p.rows.reduce((a, x) => a + x.n, 0);
      return [{ k: `a) ${p.rows[0].k}`, unit: '%', v: R.anteil(p.rows[0].n, g), d: 1 }, { k: `b) ${p.rows[0].k} + ${p.rows[1].k}`, unit: '%', v: R.anteil(p.rows[0].n + p.rows[1].n, g), d: 1 },
        W('c) Zuerst', p.o[0], `${p.rows[0].k} und ${p.rows[1].k} beheben`, [[`${p.rows[4].k} und ${p.rows[5].k} beheben`, 'Das sind die seltensten Fehler. Ihr Beheben bringt wenig.'], [`${p.rows[2].k} und ${p.rows[3].k} beheben`, 'Diese sind mittel. Die zwei grössten Balken bringen mehr.'], ['alle zugleich beheben', 'Pareto heisst: die wenigen wichtigen Fehler zuerst.']])];
    },
    fehler: (p) => {
      const g = p.rows.reduce((a, x) => a + x.n, 0);
      return [{ ask: 0, v: p.rows[0].n, msg: 'Das ist die Anzahl. Teile durch alle Fehler und rechne mal 100 %.' }, { ask: 1, v: R.anteil(p.rows[1].n, g), msg: `Das ist nur ${p.rows[1].k}. Zähle ${p.rows[0].k} dazu.` }];
    },
    tipps: () => ['Zuerst alle Fehler zusammenzählen.', 'Anteil = Anzahl : Summe · 100 %.', 'Pareto: Wenige Fehler machen den grössten Teil aus. Dort lohnt sich die Arbeit.'],
    loesung: (p) => {
      const g = p.rows.reduce((a, x) => a + x.n, 0);
      return [`Summe aller Fehler = ${g}`, `a) ${p.rows[0].n} : ${g} · 100 % = <b>${pz(R.anteil(p.rows[0].n, g), 1)}</b>`, `b) (${p.rows[0].n} + ${p.rows[1].n}) : ${g} · 100 % = <b>${pz(R.anteil(p.rows[0].n + p.rows[1].n, g), 1)}</b>`, `c) <b>${p.rows[0].k} und ${p.rows[1].k}</b>: Die zwei grössten Balken bringen die grösste Verbesserung. Die Summenlinie (violett) zeigt den Anteil.`];
    },
    loesungsbild: (p) => B.pareto({ rows: p.rows, summe: true, hervor: [0, 1] }),
  }),
  task({
    id: 'qm14', karte: 'werkzeuge', stufe: 1, familie: 'bild', title: 'Fischgräte: Ursache dem richtigen Ast zuordnen', src: FK('76') + ' · ' + TB('288'),
    gen: () => {
      const w = pick(WIRKUNG), q = ziehe(M5S, 3), bild = M5S.map((m) => mische(3)[0]);
      const frage = q.map((m) => { const i = mische(3).find((j) => j !== bild[M5S.indexOf(m)])!; return URSACHE[m][i][1]; });
      return { w, bild, q, frage, o: ord(5, 5, 5) };
    },
    draw: (p) => B.ishikawa({ wirkung: p.w, aeste: M5S.map((m, i) => ({ name: m, u: [URSACHE[m][p.bild[i]][0]] })) }),
    text: (p) => `Das Team sucht Ursachen für «${p.w.join(' ')}». An welchen Hauptast gehört die neue Ursache?`,
    asks: (p) => p.q.map((m, i) => W(`${abc[i]}) ${p.frage[i]}`, p.o[i], m, M5S.filter((x) => x !== m).map((x): X => [x, `Zu ${x} gehören z. B. ${URSACHE[x].map((u) => u[0]).slice(0, 2).join(' und ')}.`]))),
    tipps: () => ['5 M: Mensch, Maschine, Material, Methode, Mitwelt.', 'Mensch = Bediener. Maschine = Maschine, Spannmittel. Material = Rohteil.', 'Methode = Verfahren, Schnittdaten, Prüfverfahren. Mitwelt = Umgebung: Temperatur, Erschütterung.'],
    loesung: (p) => [...p.q.map((m, i) => `${abc[i]}) <b>${m}</b>: ${p.frage[i]}`), 'Die Ursachen werden zuerst im Team gesammelt (Brainstorming), dann an die Hauptäste gehängt.'],
  }),
  task({
    id: 'qm15', karte: 'werkzeuge', stufe: 2, familie: 'rechnen', title: 'Strichliste: Klassen und Klassenweite', src: TB('289') + ' · ' + FK('84'),
    gen: erst({ n: 40, R: 0.11, e: 'mm' }, () => (Math.random() < 0.5 ? { n: pick([25, 36, 50, 64, 80, 100]), R: rng(0.06, 0.2, 0.01), e: 'mm' } : { n: pick([50, 56, 64, 80]), R: rng(12, 30, 1), e: 'µm' })),
    text: (p) => `Du hast n = ${p.n} Teile gemessen. Der grösste minus der kleinste Messwert ergibt die Spannweite R = ${p.e === 'mm' ? mm(p.R, 2) : um(p.R, 0)}. Du willst die Werte in einer Strichliste in Klassen einteilen.<br>a) Wie viele Klassen k nimmst du (k ≈ √n, gerundet)?<br>b) Wie gross ist die Klassenweite w?`,
    asks: (p) => { const k = R.klassen(p.n); return [{ k: 'a) k', unit: '', v: k, d: 0, tol: 0.001 }, { k: 'b) w', unit: p.e, v: R.klassenweite(p.R, k), d: p.e === 'mm' ? 4 : 2, tol: 0.02 }]; },
    fehler: (p) => [{ ask: 0, v: p.n / 2, msg: 'Nicht n halbieren. k ist etwa die Wurzel aus n.' }, { ask: 1, v: p.R / p.n, msg: 'Du hast durch n geteilt. Teile die Spannweite durch die Zahl der Klassen k.' }, { ask: 1, v: p.R * R.klassen(p.n), msg: 'Teilen, nicht multiplizieren: w = R : k.' }],
    tipps: () => ['k ≈ √n und auf eine ganze Zahl runden.', 'w = R : k', 'Praktisch rundet man w auf einen bequemen Wert auf, z. B. 0,018 mm → 0,02 mm.'],
    loesung: (p) => {
      const k = R.klassen(p.n), w = R.klassenweite(p.R, k);
      return [`a) k ≈ √n = √${p.n} = ${fmt(Math.sqrt(p.n), 2)} → <b>k = ${k}</b>`, `b) w = R : k = ${p.e === 'mm' ? mm(p.R, 2) : um(p.R, 0)} : ${k} = <b>${p.e === 'mm' ? mm(w, 4) : um(w, 2)}</b>`, 'In der Strichliste rundet man w auf einen bequemen Wert. Dann zählt man pro Klasse die Striche (n_j), rechnet h_j in % und die Summe F_j.'];
    },
  }),
  task({
    id: 'qm16', karte: 'werkzeuge', stufe: 2, familie: 'bild', title: 'Histogramm mit Toleranzgrenzen deuten', src: 'Kreativ · ' + FK('77, 80'),
    gen: erst({ art: 'verschoben' as Histo, j: 0, o: ord(4, 4) }, () => ({ art: pick(HISTOS), j: rng(-0.002, 0.002, 0.001), o: ord(4, 4) })),
    draw: (p) => { const h = histoDaten(p.art, p.j); return B.histogramm({ grenzen: h.g, n: h.n, ugw: 24.96, ogw: 25.04, einheit: 'mm' }); },
    text: () => 'Bolzen ⌀ 25 ± 0,04 mm. 80 Teile aus der Serie wurden gemessen und als Histogramm dargestellt.',
    asks: (p) => [
      W('a) Was zeigt das Histogramm?', p.o[0], HISTO[p.art].name, HISTOS.filter((x) => x !== p.art).map((x): X => [HISTO[x].name, `So sähe das aus: ${HISTO[x].warum}`])),
      W('b) Was tust du?', p.o[1], HISTO[p.art].tun, HISTOS.filter((x) => x !== p.art).map((x): X => [HISTO[x].tun, `Das passt, wenn das Bild so aussieht: ${HISTO[x].name}.`])),
    ],
    tipps: () => ['Schau zuerst die Lage: Liegt der Gipfel bei M (Toleranzmitte)?', 'Dann die Breite: Bleiben die Balken innerhalb UGW und OGW mit Abstand?', 'Zwei Gipfel = zwei Verteilungen gemischt. Diese darf man nicht als Normalverteilung auswerten.'],
    loesung: (p) => [`a) <b>${HISTO[p.art].name}</b>. ${HISTO[p.art].warum}`, `b) <b>${HISTO[p.art].tun}</b>.`, 'Lage ändert man meist durch Nachstellen. Streuung kommt von den 5 M: Mensch, Maschine, Material, Methode, Mitwelt.'],
    loesungsbild: (p) => { const h = histoDaten(p.art, p.j); return B.histogramm({ grenzen: h.g, n: h.n, ugw: 24.96, ogw: 25.04, einheit: 'mm', kurve: true }); },
  }),

  // ================= Statistik und Fähigkeit =================
  task({
    id: 'qm17', karte: 'statistik', stufe: 2, familie: 'rechnen', title: 'Kennwerte einer Stichprobe', src: FK('81') + ' · ' + TB('290'),
    gen: erst({ xs: [80.44, 80.31, 80.52, 80.42, 80.46] }, () => {
      const b = pick([20, 32, 45, 63, 80]);
      for (;;) { const xs = Array.from({ length: 5 }, () => r(b + rng(-0.12, 0.12, 0.01), 2)); if (new Set(xs).size === 5) return { xs }; }
    }),
    text: (p) => `Stichprobe eines Wellendurchmessers, Werte in mm, in der Reihenfolge der Messung:<br><b>${p.xs.map((x) => fmt(x, 2)).join(' · ')}</b><br>Bestimme a) den Mittelwert x̄, b) den Medianwert x̃, c) die Spannweite R, d) die Standardabweichung s.`,
    asks: (p) => {
      const x = R.mittel(p.xs), md = R.median(p.xs), sp = R.spannweite(p.xs), s = R.stdAbw(p.xs);
      return [{ k: 'a) x̄', unit: 'mm', v: x, d: 3, tol: abs(0.0015, x) }, { k: 'b) x̃', unit: 'mm', v: md, d: 2, tol: abs(0.0004, md) }, { k: 'c) R', unit: 'mm', v: sp, d: 2, tol: 0.02 }, { k: 'd) s', unit: 'mm', v: s, d: 3, tol: 0.025 }];
    },
    fehler: (p) => {
      const s = R.stdAbw(p.xs);
      return [
        { ask: 1, v: p.xs[2], msg: 'Für den Median zuerst die Werte der Grösse nach ordnen. Dann den mittleren nehmen.' },
        { ask: 2, v: Math.abs(p.xs[p.xs.length - 1] - p.xs[0]), msg: 'R = grösster minus kleinster Wert, nicht letzter minus erster.' },
        { ask: 3, v: s * Math.sqrt(4 / 5), msg: 'Im Nenner steht n − 1 = 4, nicht n. (Taschenrechner: σ_n−1 oder s_x.)' },
        { ask: 3, v: s * s, msg: 'Am Schluss fehlt die Wurzel.' },
        { ask: 0, v: p.xs.reduce((a, v) => a + v, 0) / 4, msg: 'Durch n = 5 teilen, nicht durch n − 1.' },
      ];
    },
    tipps: () => ['x̄ = Summe : n. Für x̃ die Werte zuerst ordnen.', 'R = x_max − x_min', 's = √( Σ(x_i − x̄)² : (n − 1) ). Taschenrechner: Statistik-Modus, σ_n−1.'],
    loesung: (p) => {
      const so = [...p.xs].sort((a, b) => a - b), x = R.mittel(p.xs);
      return [
        `Geordnet: ${so.map((v) => fmt(v, 2)).join(' · ')}`,
        `a) x̄ = (${p.xs.map((v) => fmt(v, 2)).join(' + ')}) : 5 = <b>${mm(x, 3)}</b>`,
        `b) x̃ = mittlerer Wert der geordneten Reihe = <b>${mm(R.median(p.xs), 2)}</b>`,
        `c) R = ${fmt(so[4], 2)} − ${fmt(so[0], 2)} = <b>${mm(R.spannweite(p.xs), 2)}</b>`,
        `d) s = √( Σ(x_i − x̄)² : (n − 1) ) = √( ${fmt(p.xs.reduce((a, v) => a + (v - x) ** 2, 0), 5)} mm² : 4 ) = <b>${mm(R.stdAbw(p.xs), 3)}</b>`,
        'x̄ und x̃ beschreiben die Lage, R und s die Streuung.',
      ];
    },
  }),
  task({
    id: 'qm18', karte: 'statistik', stufe: 1, familie: 'rechnen', title: 'Normalverteilung: wie viele liegen draussen?', src: FK('80') + ' · ' + TB('290'),
    gen: erst({ k: 2, N: 10000, o: ord(3) }, () => ({ k: pick([1, 2]), N: pick([2000, 5000, 10000, 20000]), o: ord(3) })),
    draw: () => B.normalverteilung(false),
    text: (p) => `Die Durchmesser einer Serie sind normalverteilt mit dem Mittelwert x̄ und der Standardabweichung s.<br>a) Wie viel Prozent der Teile liegen zwischen x̄ − ${p.k}s und x̄ + ${p.k}s?<br>b) Von ${fmt(p.N, 0)} Teilen: Wie viele liegen ausserhalb von x̄ ± 3s?<br>c) Wann darf man das Modell der Normalverteilung anwenden?`,
    asks: (p) => [
      { k: 'a) Anteil', unit: '%', v: R.NORMAL[p.k], d: 2, tol: 0.002 },
      { k: 'b) ausserhalb', unit: 'Stück', v: (p.N * (100 - R.NORMAL[3])) / 100, d: 1, tol: 0.02 },
      W('c) Normalverteilung', p.o[0], 'wenn viele zufällige Einflüsse wirken', [['wenn Teile zweier Maschinen gemischt sind', 'Das gibt eine Mischverteilung. Dort gilt das Modell nicht.'], ['wenn das Werkzeug stark verschleisst', 'Verschleiss ist ein systematischer Einfluss. Er verhindert die Normalverteilung.']]),
    ],
    fehler: (p) => [{ ask: 0, v: R.NORMAL[p.k === 1 ? 2 : 1], msg: 'Verwechselt: ±1s → 68,27 %, ±2s → 95,45 %, ±3s → 99,73 %.' }, { ask: 1, v: (p.N * R.NORMAL[3]) / 100, msg: 'Das sind die Teile innerhalb. Gefragt ist der Rest: 100 % − 99,73 %.' }],
    tipps: () => ['Merkzahlen: ±1s 68,27 %, ±2s 95,45 %, ±3s 99,73 %.', 'Ausserhalb ±3s: 100 % − 99,73 % = 0,27 %.', 'Anzahl = N · 0,27 %.'],
    loesung: (p) => [`a) Zwischen x̄ ± ${p.k}s liegen <b>${pz(R.NORMAL[p.k])}</b>.`, `b) ausserhalb ±3s: 100 % − 99,73 % = 0,27 %. ${fmt(p.N, 0)} · 0,27 % = <b>${fmt((p.N * 0.27) / 100, 1)} Teile</b>`, 'c) Nur wenn <b>viele zufällige Einflüsse</b> wirken. Systematische Einflüsse (Verschleiss, Mischung) geben eine Mischverteilung.'],
    loesungsbild: () => B.normalverteilung(true),
  }),
  task({
    id: 'qm19', karte: 'statistik', stufe: 2, familie: 'rechnen', title: 'Maschinenfähigkeit C_m und C_mk', src: TB('291') + ' · ' + FK('83'),
    gen: erst({ nenn: 80, a: 0.05, s: 0.009, x: 79.997, o: ord(3) }, () => {
      for (;;) {
        const nenn = pick([20, 30, 40, 50, 80]), a = pick([0.02, 0.03, 0.05]), s = r(a * rng(0.08, 0.17, 0.01), 4), x = r(nenn + a * rng(-0.5, 0.5, 0.02), 4);
        const c1 = R.cm(2 * a, s), c2 = R.cmk(x, s, nenn - a, nenn + a);
        if (Math.abs(c1 - R.MIN_CM) > 0.05 && Math.abs(c2 - R.MIN_CM) > 0.05 && c2 > 0.3) return { nenn, a, s, x, o: ord(3) };
      }
    }),
    draw: (p) => B.faehigkeit({ ugw: p.nenn - p.a, ogw: p.nenn + p.a, x: p.x, s: p.s, einheit: 'mm', ohneZahlen: true }),
    text: (p) => `Maschinenfähigkeitsuntersuchung (MFU) für das Mass ${fmt(p.nenn, 0)} ± ${fmt(p.a, 2)} mm. Aus 50 Teilen: x̄ = ${mm(p.x, 3)}, s = ${mm(p.s, 4)}. Gefordert: C_m ≥ 1,67 und C_mk ≥ 1,67.<br>a) C_m? b) C_mk? c) Ist die Maschine fähig?`,
    asks: (p) => {
      const u = p.nenn - p.a, o = p.nenn + p.a, c1 = R.cm(2 * p.a, p.s), c2 = R.cmk(p.x, p.s, u, o);
      const i = c1 < R.MIN_CM ? 1 : c2 < R.MIN_CM ? 2 : 0;
      const t = ['ja, beide Werte ≥ 1,67', 'nein, die Streuung ist zu gross', 'nein, die Lage ist nicht mittig'];
      const w = ['Dann müssten C_m und C_mk beide mindestens 1,67 sein.', 'Dann wäre schon C_m kleiner als 1,67.', 'Dann wäre C_m gross genug, aber C_mk kleiner als 1,67.'];
      return [{ k: 'a) C_m', unit: '', v: c1, d: 2 }, { k: 'b) C_mk', unit: '', v: c2, d: 2 }, W('c) fähig?', p.o[0], t[i], [0, 1, 2].filter((j) => j !== i).map((j): X => [t[j], w[j]]))];
    },
    fehler: (p) => {
      const u = p.nenn - p.a, o = p.nenn + p.a;
      return [
        { ask: 0, v: (2 * p.a) / (3 * p.s), msg: 'Bei C_m steht 6 · s im Nenner: die ganze Streubreite.' },
        { ask: 0, v: p.a / (6 * p.s), msg: 'T ist die ganze Toleranz: OGW − UGW, nicht nur das Abmass.' },
        { ask: 1, v: R.dkrit(p.x, u, o) / (6 * p.s), msg: 'Bei C_mk steht 3 · s im Nenner: Δkrit ist nur eine Seite.' },
        { ask: 1, v: p.a / (3 * p.s), msg: 'Δkrit ist der Abstand vom Mittelwert x̄ zur näheren Grenze, nicht von der Toleranzmitte.' },
      ];
    },
    tipps: () => ['T = OGW − UGW. Δkrit = kleinerer Abstand von x̄ zu UGW oder OGW.', 'C_m = T : (6 · s). C_mk = Δkrit : (3 · s).', 'Fähig, wenn beide Werte mindestens 1,67 sind.'],
    loesung: (p) => {
      const u = p.nenn - p.a, o = p.nenn + p.a, dk = R.dkrit(p.x, u, o), c1 = R.cm(2 * p.a, p.s), c2 = R.cmk(p.x, p.s, u, o);
      return [
        `T = ${mm(o, 3)} − ${mm(u, 3)} = ${mm(2 * p.a, 3)}`,
        `a) C_m = T : (6 · s) = ${fmt(2 * p.a, 3)} mm : (6 · ${fmt(p.s, 4)} mm) = <b>${fmt(c1, 2)}</b>`,
        `Δkrit = ${p.x - u < o - p.x ? `x̄ − UGW = ${fmt(p.x, 3)} − ${fmt(u, 3)}` : `OGW − x̄ = ${fmt(o, 3)} − ${fmt(p.x, 3)}`} = ${mm(dk, 3)}`,
        `b) C_mk = Δkrit : (3 · s) = ${fmt(dk, 3)} mm : (3 · ${fmt(p.s, 4)} mm) = <b>${fmt(c2, 2)}</b>`,
        `c) ${c1 >= R.MIN_CM && c2 >= R.MIN_CM ? '<b>Fähig</b>: Beide Werte sind ≥ 1,67.' : c1 < R.MIN_CM ? '<b>Nicht fähig</b>: C_m < 1,67, die Streuung ist zu gross für die Toleranz.' : '<b>Nicht fähig</b>: C_m reicht, aber C_mk < 1,67. Die Maschine muss besser zentriert werden.'}`,
      ];
    },
    loesungsbild: (p) => B.faehigkeit({ ugw: p.nenn - p.a, ogw: p.nenn + p.a, x: p.x, s: p.s, einheit: 'mm' }),
  }),
  task({
    id: 'qm20', karte: 'statistik', stufe: 2, familie: 'rechnen', title: 'Prozessfähigkeit C_p und C_pk', src: TB('291') + ' · ' + FK('86'),
    gen: erst({ u: 30, o: 30.021, mu: 30.012, sig: 0.0018, oo: ord(3) }, () => {
      for (;;) {
        const T = pick([0.021, 0.025, 0.03, 0.039, 0.046]), u = pick([20, 25, 30, 40]), sig = r(T * rng(0.08, 0.2, 0.01), 4), mu = r(u + T * rng(0.25, 0.75, 0.05), 4);
        const a = R.cp(T, sig), b = R.cpk(mu, sig, u, u + T);
        if (Math.abs(a - R.MIN_CP) > 0.05 && Math.abs(b - R.MIN_CP) > 0.05 && b > 0.3) return { u, o: r(u + T, 3), mu, sig, oo: ord(3) };
      }
    }),
    draw: (p) => B.faehigkeit({ ugw: p.u, ogw: p.o, x: p.mu, s: p.sig, einheit: 'mm', ohneZahlen: true }),
    text: (p) => `Bohrungen ${fmt(p.u, 0)} mm, Grenzwerte UGW = ${mm(p.u, 3)}, OGW = ${mm(p.o, 3)}. Aus 25 Stichproben zu je 5 Teilen über drei Wochen: geschätzter Prozessmittelwert µ̂ = ${mm(p.mu, 4)}, geschätzte Prozessstandardabweichung σ̂ = ${mm(p.sig, 4)}. Gefordert: C_p ≥ 1,33 und C_pk ≥ 1,33.<br>a) C_p? b) C_pk? c) Ist der Prozess fähig?`,
    asks: (p) => {
      const T = p.o - p.u, a = R.cp(T, p.sig), b = R.cpk(p.mu, p.sig, p.u, p.o);
      const i = a < R.MIN_CP ? 1 : b < R.MIN_CP ? 2 : 0;
      const t = ['ja, beide Werte ≥ 1,33', 'nein, die Streuung ist zu gross', 'nein, die Lage ist nicht mittig'];
      const w = ['Dann müssten C_p und C_pk beide mindestens 1,33 sein.', 'Dann wäre schon C_p kleiner als 1,33.', 'Dann wäre C_p gross genug, aber C_pk kleiner als 1,33.'];
      return [{ k: 'a) C_p', unit: '', v: a, d: 2 }, { k: 'b) C_pk', unit: '', v: b, d: 2 }, W('c) fähig?', p.oo[0], t[i], [0, 1, 2].filter((j) => j !== i).map((j): X => [t[j], w[j]]))];
    },
    fehler: (p) => [{ ask: 0, v: (p.o - p.u) / (3 * p.sig), msg: 'Bei C_p steht 6 · σ̂ im Nenner.' }, { ask: 1, v: R.dkrit(p.mu, p.u, p.o) / (6 * p.sig), msg: 'Bei C_pk steht 3 · σ̂ im Nenner.' }, { ask: 1, v: Math.max(p.mu - p.u, p.o - p.mu) / (3 * p.sig), msg: 'Δkrit ist der kleinere Abstand zur Grenze, nicht der grössere.' }],
    tipps: () => ['Gleiche Formeln wie bei der Maschine, aber mit µ̂ und σ̂ aus der Langzeituntersuchung.', 'C_p = T : (6 · σ̂). C_pk = Δkrit : (3 · σ̂).', 'Prozess: Forderung meist 1,33 (Maschine: 1,67).'],
    loesung: (p) => {
      const T = p.o - p.u, dk = R.dkrit(p.mu, p.u, p.o), a = R.cp(T, p.sig), b = R.cpk(p.mu, p.sig, p.u, p.o);
      return [`T = ${mm(T, 3)}, Δkrit = ${mm(dk, 4)}`, `a) C_p = T : (6 · σ̂) = ${fmt(T, 3)} mm : (6 · ${fmt(p.sig, 4)} mm) = <b>${fmt(a, 2)}</b>`, `b) C_pk = Δkrit : (3 · σ̂) = ${fmt(dk, 4)} mm : (3 · ${fmt(p.sig, 4)} mm) = <b>${fmt(b, 2)}</b>`,
        `c) ${a >= R.MIN_CP && b >= R.MIN_CP ? '<b>Fähig</b>: beide ≥ 1,33.' : a < R.MIN_CP ? '<b>Nicht fähig</b>: Die Streuung ist zu gross.' : '<b>Nicht fähig</b>: Die Lage muss zur Toleranzmitte.'} Sind C_p und C_pk gleich, liegt µ̂ genau in der Toleranzmitte.`];
    },
    loesungsbild: (p) => B.faehigkeit({ ugw: p.u, ogw: p.o, x: p.mu, s: p.sig, einheit: 'mm', d: 4 }),
  }),
  task({
    id: 'qm21', karte: 'statistik', stufe: 3, familie: 'umgekehrt', title: 'Wie stark darf die Maschine streuen?', src: 'Kreativ · umgekehrt · ' + FK('83'),
    gen: erst({ a: 0.05, s: 0.006 }, () => { const a = pick([0.01, 0.015, 0.02, 0.025, 0.03, 0.05]); return { a, s: r((2 * a) / rng(11, 16, 1), 4) }; }),
    text: (p) => {
      const s = p.s;
      return `Eine neue Drehmaschine soll Wellen mit ± ${fmt(p.a, 3)} mm fertigen. Der Kunde verlangt C_m ≥ 1,67 und C_mk ≥ 1,67.<br>a) Wie gross darf die Standardabweichung s höchstens sein?<br>b) Die Maschine erreicht s = ${mm(s, 4)}. Wie weit muss der Mittelwert x̄ mindestens von jeder Toleranzgrenze entfernt sein?`;
    },
    asks: (p) => { const s = p.s; return [{ k: 'a) s_max', unit: 'mm', v: (2 * p.a) / (6 * R.MIN_CM), d: 4, tol: 0.012 }, { k: 'b) Δkrit min', unit: 'mm', v: 3 * R.MIN_CM * s, d: 4, tol: 0.012 }]; },
    fehler: (p) => { const s = p.s; return [{ ask: 0, v: p.a / (6 * R.MIN_CM), msg: 'T ist die ganze Toleranz, hier 2 · Abmass.' }, { ask: 0, v: (2 * p.a) / (3 * R.MIN_CM), msg: 'Bei C_m steht 6 · s im Nenner.' }, { ask: 1, v: 6 * R.MIN_CM * s, msg: 'Bei C_mk steht 3 · s im Nenner, nicht 6 · s.' }]; },
    tipps: () => ['C_m = T : (6 · s) nach s umstellen.', 's_max = T : (6 · 1,67) ≈ T : 10. Merke: Die Toleranz muss mindestens 10 · s sein.', 'C_mk = Δkrit : (3 · s) → Δkrit = 1,67 · 3 · s ≈ 5 · s.'],
    loesung: (p) => {
      const s = p.s, T = 2 * p.a;
      return [`T = 2 · ${fmt(p.a, 3)} mm = ${mm(T, 3)}`, `a) C_m = T : (6 · s) → s = T : (6 · C_m) = ${fmt(T, 3)} mm : (6 · 1,67) = <b>${mm(T / (6 * R.MIN_CM), 4)}</b>`, `b) C_mk = Δkrit : (3 · s) → Δkrit = C_mk · 3 · s = 1,67 · 3 · ${fmt(s, 4)} mm = <b>${mm(3 * R.MIN_CM * s, 4)}</b>`, 'Faustregel: Toleranz ≥ 10 · s, und x̄ mindestens 5 · s von jeder Grenze.'];
    },
  }),
  task({
    id: 'qm22', karte: 'statistik', stufe: 3, familie: 'fehler', title: 'C_mk: Wo steckt der Fehler?', src: 'Kreativ · Fehler finden',
    gen: erst({ art: 'mitte' as Ff, nenn: 50, a: 0.04, x: 50.012, s: 0.005, o: ord(4) } as P22 & { o: number[][] }, () => {
      for (;;) {
        const a = pick([0.02, 0.03, 0.04, 0.05]), p = { art: pick(['sechs', 'mitte', 'gross'] as const), nenn: pick([20, 35, 50, 60]), a, x: 0, s: r(a / rng(6, 9, 1), 4), o: ord(4) };
        p.x = r(p.nenn + pick([-1, 1]) * a * rng(0.2, 0.45, 0.05), 3);
        if (R.cmk(p.x, p.s, p.nenn - a, p.nenn + a) > 0.3) return p;
      }
    }),
    draw: (p) => rechenweg(weg22(p), { titel: 'Rechenweg mit einem Fehler' }),
    text: (p) => `Mass ${fmt(p.nenn, 0)} ± ${fmt(p.a, 2)} mm. Aus der MFU: x̄ = ${mm(p.x, 3)}, s = ${mm(p.s, 4)}. Ein Kollege rechnet C_mk wie im Bild.`,
    asks: (p) => {
      const z = FF_ZEILE[p.art], nicht: Record<number, string> = { 1: 'Zeile 1 stimmt: T = OGW − UGW.', 2: 'Zeile 2 stimmt: Δkrit ist der kleinere Abstand von x̄ zur Grenze.', 3: 'Zeile 3 stimmt: C_mk = Δkrit : (3 · s).', 4: 'Zeile 4 ist nur eine Folge. Der erste Fehler steht weiter oben.' };
      return [W('a) In welcher Zeile steckt der erste Fehler?', p.o[0], `Zeile ${z}`, [1, 2, 3, 4].filter((i) => i !== z).map((i): X => [`Zeile ${i}`, nicht[i]])), { k: 'b) richtiges C_mk', unit: '', v: R.cmk(p.x, p.s, ugw22(p), ogw22(p)), d: 2 }];
    },
    fehler: (p) => [{ ask: 1, v: dk22(p) / (6 * p.s), msg: 'Bei C_mk steht 3 · s im Nenner.' }, { ask: 1, v: p.a / (3 * p.s), msg: 'Δkrit ist der Abstand von x̄ zur näheren Grenze, nicht die halbe Toleranz.' }],
    tipps: () => ['Prüfe Zeile für Zeile: Stimmt der Wert? Stimmt die Formel?', 'Δkrit = kleinerer Abstand von x̄ zu UGW oder OGW.', 'C_mk = Δkrit : (3 · s).'],
    loesung: (p) => [`a) <b>Zeile ${FF_ZEILE[p.art]}</b>. ${FF_WARUM[p.art]}`, `Δkrit = ${p.x - ugw22(p) < ogw22(p) - p.x ? `x̄ − UGW = ${fmt(p.x, 3)} − ${fmt(ugw22(p), 3)}` : `OGW − x̄ = ${fmt(ogw22(p), 3)} − ${fmt(p.x, 3)}`} = ${mm(dk22(p), 3)}`, `b) C_mk = Δkrit : (3 · s) = ${fmt(dk22(p), 3)} mm : (3 · ${fmt(p.s, 4)} mm) = <b>${fmt(R.cmk(p.x, p.s, ugw22(p), ogw22(p)), 2)}</b>`],
  }),
  task({
    id: 'qm23', karte: 'statistik', stufe: 3, familie: 'waswaere', title: 'Lackierroboter: fähig nach dem Zentrieren?', src: FK('84–85'),
    gen: erst({ soll: 100, a: 20, x: 107, sechs: 22, o: ord(3) }, () => {
      for (;;) {
        const soll = pick([60, 80, 100, 120]), a = pick([15, 20, 25]), sechs = rng(Math.round(a * 0.8), Math.round(a * 1.15), 1), x = soll + pick([-1, 1]) * rng(4, Math.round(a * 0.45), 1);
        const c1 = R.cm(2 * a, sechs / 6), c2 = R.cmk(x, sechs / 6, soll - a, soll + a);
        if (c1 > R.MIN_CM + 0.05 && c2 < R.MIN_CM - 0.05 && c2 > 0.4) return { soll, a, x, sechs, o: ord(3) };
      }
    }),
    draw: (p) => B.faehigkeit({ ugw: p.soll - p.a, ogw: p.soll + p.a, x: p.x, s: p.sechs / 6, einheit: 'µm', d: 0 }),
    text: (p) => `Ein Roboter lackiert Felgen. Schichtdicke ${p.soll} µm ± ${p.a} µm. Die MFU mit 56 Teilen gibt im Wahrscheinlichkeitsnetz: x̄ ≈ ${p.x} µm, Fertigungsstreuung 6 · s ≈ ${p.sechs} µm (Bild).<br>a) C_m? b) C_mk? c) Der Roboter wird so eingestellt, dass x̄ genau auf ${p.soll} µm liegt. Die Streuung bleibt. Wie gross ist C_mk dann?<br>d) Was ist die richtige Massnahme?`,
    asks: (p) => {
      const s = p.sechs / 6, T = 2 * p.a;
      return [{ k: 'a) C_m', unit: '', v: R.cm(T, s), d: 2 }, { k: 'b) C_mk', unit: '', v: R.cmk(p.x, s, p.soll - p.a, p.soll + p.a), d: 2 }, { k: 'c) C_mk neu', unit: '', v: R.cmk(p.soll, s, p.soll - p.a, p.soll + p.a), d: 2 },
        W('d) Massnahme', p.o[0], 'Lage auf die Toleranzmitte stellen', [['Streuung des Roboters verkleinern', 'C_m ist schon gross genug. Nur die Lage stimmt nicht.'], ['Toleranz beim Kunden erweitern', 'Nicht nötig: Zentriert ist der Roboter fähig.']])];
    },
    fehler: (p) => { const s = p.sechs / 6; return [{ ask: 0, v: p.a / (6 * s), msg: 'T ist die ganze Toleranz: 2 · Abmass.' }, { ask: 1, v: R.dkrit(p.x, p.soll - p.a, p.soll + p.a) / (6 * s), msg: 'Bei C_mk steht 3 · s im Nenner.' }, { ask: 2, v: R.cmk(p.x, s, p.soll - p.a, p.soll + p.a), msg: 'Das ist C_mk vorher. Nach dem Zentrieren ist Δkrit = halbe Toleranz.' }]; },
    tipps: () => ['s = (6 · s) : 6. T = 2 · Abmass.', 'Δkrit = Abstand von x̄ zur näheren Grenze.', 'Liegt x̄ genau in der Mitte, ist Δkrit = T : 2 und C_mk = C_m.'],
    loesung: (p) => {
      const s = p.sechs / 6, T = 2 * p.a, dk = R.dkrit(p.x, p.soll - p.a, p.soll + p.a);
      return [`s = ${p.sechs} µm : 6 = ${um(s, 2)}; T = ${T} µm; Δkrit = ${um(dk, 0)}`, `a) C_m = T : (6 · s) = ${T} µm : ${p.sechs} µm = <b>${fmt(R.cm(T, s), 2)}</b> ≥ 1,67`, `b) C_mk = Δkrit : (3 · s) = ${fmt(dk, 0)} µm : ${fmt(3 * s, 1)} µm = <b>${fmt(R.cmk(p.x, s, p.soll - p.a, p.soll + p.a), 2)}</b> < 1,67 → nicht fähig`, `c) zentriert: Δkrit = ${p.a} µm → C_mk = ${p.a} µm : ${fmt(3 * s, 1)} µm = <b>${fmt(R.cmk(p.soll, s, p.soll - p.a, p.soll + p.a), 2)}</b> = C_m`, 'd) <b>Lage auf die Toleranzmitte stellen.</b> Dann ist der Roboter fähig.'];
    },
    loesungsbild: (p) => B.faehigkeit({ ugw: p.soll - p.a, ogw: p.soll + p.a, x: p.soll, s: p.sechs / 6, einheit: 'µm', d: 0 }),
  }),

  // ================= Regelkarte und Stichprobe =================
  task({
    id: 'qm24', karte: 'regelkarte', stufe: 1, familie: 'bild', title: 'Aufbau einer Qualitätsregelkarte', src: FK('87–88') + ' · ' + TB('292–293'),
    gen: () => ({ w: R.verlauf('natuerlich', 14), k: pick([0, 1, 2]), o: ord(4, 4, 4, 3) }),
    draw: (p) => B.regelkarte({ werte: p.w, namen: 'buchstaben' }),
    text: (p) => `Die Mittelwertkarte (x̄-Spur) hat drei Arten Linien: A (breite Volllinie), B (Strich-Punkt) und C (gestrichelt).<br>d) ${KARTE[p.k].fall} Welche Karte nimmst du?`,
    asks: (p) => [
      W('a) Linie A ist die', p.o[0], 'obere Eingriffsgrenze OEG', [['obere Warngrenze OWG', 'Die Warngrenze ist gestrichelt (C).'], ['oberer Grenzwert OGW', 'Der Grenzwert ist die Toleranzgrenze, nicht die Regelgrenze.'], ['Mittellinie M (Mittenmass)', 'Die Mittellinie ist strichpunktiert (B).']]),
      W('b) Linie C ist die', p.o[1], 'obere Warngrenze OWG', [['obere Eingriffsgrenze OEG', 'Die Eingriffsgrenze ist eine breite Volllinie (A).'], ['oberer Grenzwert OGW', 'Der Grenzwert ist die Toleranzgrenze.'], ['Mittellinie M (Mittenmass)', 'Die Mittellinie ist strichpunktiert (B).']]),
      W('c) Bei ungestörter Fertigung liegen innerhalb der Eingriffsgrenzen etwa', p.o[2], '99 % der Werte', [['95 % der Werte', '95 % gilt für die Warngrenzen.'], ['68 % der Werte', '68 % liegen innerhalb ± s.'], ['100 % der Werte', 'Auch im ungestörten Prozess liegt etwa 1 % draussen.']]),
      W('d) Karte', p.o[3], KARTE[p.k].name, KARTE.filter((_, i) => i !== p.k).map((x): X => [x.name, `Die ${x.name} passt zu: ${x.fall}`])),
    ],
    tipps: () => ['Breite Volllinie = Eingriffsgrenze, gestrichelt = Warngrenze, Strich-Punkt = Mittellinie.', 'Warngrenzen ≈ 95 %, Eingriffsgrenzen ≈ 99 %.', 'Von Hand: x̃-R-Karte. Mit Rechner: x̄-s-Karte. Wenige Werte: Urwertkarte.'],
    loesung: (p) => ['a) A = <b>obere Eingriffsgrenze OEG</b> (breite Volllinie).', 'b) C = <b>obere Warngrenze OWG</b> (gestrichelt). B = Mittellinie M (Strich-Punkt).', 'c) Etwa <b>99 %</b>. Wird eine Eingriffsgrenze überschritten, muss man eingreifen, noch bevor Ausschuss entsteht.', `d) <b>${KARTE[p.k].name}</b>.`],
    loesungsbild: (p) => B.regelkarte({ werte: p.w }),
  }),
  task({
    id: 'qm25', karte: 'regelkarte', stufe: 2, familie: 'bild', title: 'Prozessverlauf in der Regelkarte erkennen', src: TB('293') + ' · ' + FK('89'),
    gen: erst(verlaufP('trend'), () => verlaufP(pick(VERLAEUFE))),
    draw: (p) => B.regelkarte({ werte: p.w, sLinien: true }),
    text: () => 'Die Mittelwertkarte zeigt die letzten 20 Stichproben. Die grüne Fläche ist der Bereich ± s um die Mittellinie.',
    asks: (p) => {
      const andere = VERLAEUFE.filter((x) => x !== p.art), f = p.f.map((i) => andere[i]);
      return [
        W('a) Verlauf', p.o[0], VERLAUF[p.art].name, f.map((x): X => [VERLAUF[x].name, `${VERLAUF[x].name}: ${VERLAUF[x].erkl}`])),
        W('b) Massnahme', p.o[1], VERLAUF[p.art].tun, f.map((x): X => [VERLAUF[x].tun, `Das passt zu: ${VERLAUF[x].name}.`])),
      ];
    },
    tipps: () => ['Zuerst: Liegt ein Punkt ausserhalb der Eingriffsgrenzen?', '7 in Folge auf einer Seite = Run. 7 in Folge steigend oder fallend = Trend.', '15 in Folge in der grünen Fläche (± s) = Middle Third. Regelmässiges Auf und Ab = Perioden.'],
    loesung: (p) => [`a) <b>${VERLAUF[p.art].name}</b>: ${VERLAUF[p.art].erkl}`, `b) <b>${VERLAUF[p.art].tun}</b>.`, 'Regeln nach Tabellenbuch: Run und Trend ab 7 Werten, Middle Third ab 15 Werten.'],
  }),
  task({
    id: 'qm26', karte: 'regelkarte', stufe: 2, familie: 'begruenden', title: 'Werkstatt: Musst du eingreifen?', src: 'Kreativ · ' + FK('87, 89'),
    gen: erst(lageP('aussen', 30, 45), () => lageP(pick(LAGEN), pick([15, 20, 30, 60]), pick([20, 30, 36, 45, 60]))),
    draw: (p) => B.regelkarte({ werte: p.w, hervor: 9, spur: p.l === 'sklein' ? 's-Spur' : 'x̄-Spur' }),
    text: (p) => `Du fertigst Bolzen im Takt von ${p.takt} s. Alle ${p.int} min nimmst du eine Stichprobe mit 5 Teilen. Der Kennwert der letzten Stichprobe (violett) ${LAGE[p.l].fall}.<br>a) Was tust du?<br>b) Wie viele Bolzen wurden seit der letzten Stichprobe gefertigt (falls sie geprüft werden müssen)?`,
    asks: (p) => [W('a) Massnahme', p.o[0], LAGE[p.l].tun, LAGEN.filter((x) => x !== p.l).map((x): X => [LAGE[x].tun, `Das gilt, wenn der Wert ${LAGE[x].fall}.`])), { k: 'b) Bolzen', unit: 'Stück', v: (p.int * 60) / p.takt, d: 0 }],
    fehler: (p) => [{ ask: 1, v: p.int / p.takt, msg: 'Minuten und Sekunden gemischt. Rechne die Minuten zuerst in Sekunden um.' }, { ask: 1, v: (p.int * 60) / p.takt - 5, msg: 'Die Stichprobe zählt mit: Alle Teile seit der letzten Stichprobe werden geprüft.' }],
    tipps: () => ['Innerhalb Warngrenzen: weiter. Zwischen Warn- und Eingriffsgrenze: öfter prüfen.', 'Ausserhalb Eingriffsgrenze: stoppen, alle Teile seit der letzten Stichprobe 100 % prüfen, Ursache beseitigen.', `Teile = Zeit zwischen den Stichproben : Taktzeit (beide in s).`],
    loesung: (p) => [`a) <b>${LAGE[p.l].tun}</b>. ${LAGE[p.l].warum}`, `b) ${p.int} min = ${p.int * 60} s. ${p.int * 60} s : ${p.takt} s = <b>${fmt((p.int * 60) / p.takt, 0)} Bolzen</b>`, p.l === 'aussen' ? 'Diese Bolzen werden alle geprüft, denn der Fehler kann gleich nach der letzten Stichprobe entstanden sein.' : 'Diese Zahl brauchst du nur, wenn eine Eingriffsgrenze überschritten wird.'],
  }),
  task({
    id: 'qm27', karte: 'regelkarte', stufe: 3, familie: 'rechnen', title: 'Regelgrenzen berechnen', src: TB('293'),
    gen: erst({ art: 's' as 's' | 'x', n: 5, sig: 1.6, sq: 0, mu: 0 }, () => (Math.random() < 0.5
      ? { art: 's' as const, n: pick([3, 4, 5, 6, 8]), sig: rng(1.2, 4.5, 0.1), sq: 0, mu: 0 }
      : { art: 'x' as const, n: pick([3, 4, 5, 6]), sig: 0, sq: rng(1.5, 5, 0.1), mu: r(pick([20, 25, 32, 40]) + rng(0.005, 0.03, 0.001), 3) })),
    text: (p) => {
      const f = R.FAKTOREN[p.n];
      return p.art === 's'
        ? `s-Spur einer x̄-s-Karte. Aus 20 Stichproben mit n = ${p.n} wurde σ̂ = ${um(p.sig, 1)} geschätzt. Faktoren für n = ${p.n}: a_n = ${fmt(f.an, 3)}, B_OEG = ${fmt(f.BOEG, 3)}, B_UEG = ${fmt(f.BUEG, 3)}.<br>Berechne a) die Mittellinie M, b) OEG, c) UEG der s-Spur.`
        : `x̄-Spur einer x̄-s-Karte. Aus 25 Stichproben mit n = ${p.n}: Mittel der Mittelwerte µ̂ = ${mm(p.mu, 3)}, Mittel der Standardabweichungen s̄ = ${um(p.sq, 1)}. Faktoren für n = ${p.n}: a_n = ${fmt(f.an, 3)}, A_E = ${fmt(f.AE, 3)}.<br>Berechne a) σ̂ = s̄ : a_n in µm, b) OEG und c) UEG der x̄-Spur in mm.`;
    },
    asks: (p) => {
      if (p.art === 's') { const g = R.sGrenzen(p.sig, p.n); return [{ k: 'a) M', unit: 'µm', v: g.M, d: 2 }, { k: 'b) OEG', unit: 'µm', v: g.OEG, d: 2 }, { k: 'c) UEG', unit: 'µm', v: g.UEG, d: 3, tol: 0.03 }]; }
      const sig = R.sigmaAusS(p.sq, p.n), g = R.xGrenzen(p.mu, sig / 1000, p.n);
      return [{ k: 'a) σ̂', unit: 'µm', v: sig, d: 2 }, { k: 'b) OEG', unit: 'mm', v: g.OEG, d: 4, tol: abs(0.0002, g.OEG) }, { k: 'c) UEG', unit: 'mm', v: g.UEG, d: 4, tol: abs(0.0002, g.UEG) }];
    },
    fehler: (p) => {
      const f = R.FAKTOREN[p.n];
      if (p.art === 's') return [{ ask: 0, v: p.sig, msg: 'M ist nicht σ̂ selbst, sondern a_n · σ̂.' }, { ask: 1, v: p.sig / f.BOEG, msg: 'Multiplizieren, nicht teilen: OEG = B_OEG · σ̂.' }];
      const sig = R.sigmaAusS(p.sq, p.n);
      return [{ ask: 0, v: p.sq * f.an, msg: 'Teilen, nicht multiplizieren: σ̂ = s̄ : a_n.' }, { ask: 1, v: p.mu + (f.AE * sig) / 100, msg: 'Einheiten: σ̂ ist in µm. 1 µm = 0,001 mm.' }];
    },
    tipps: (p) => (p.art === 's' ? ['Alle Grenzen der s-Spur sind Faktor · σ̂.', 'M = a_n · σ̂, OEG = B_OEG · σ̂, UEG = B_UEG · σ̂.', 'Werte aus der Faktorentabelle für den richtigen Stichprobenumfang n.'] : ['Zuerst σ̂ = s̄ : a_n.', 'OEG = µ̂ + A_E · σ̂, UEG = µ̂ − A_E · σ̂.', 'σ̂ von µm in mm umrechnen: : 1000.']),
    loesung: (p) => {
      const f = R.FAKTOREN[p.n];
      if (p.art === 's') { const g = R.sGrenzen(p.sig, p.n); return [`a) M = a_n · σ̂ = ${fmt(f.an, 3)} · ${um(p.sig, 1)} = <b>${um(g.M, 2)}</b>`, `b) OEG = B_OEG · σ̂ = ${fmt(f.BOEG, 3)} · ${um(p.sig, 1)} = <b>${um(g.OEG, 2)}</b>`, `c) UEG = B_UEG · σ̂ = ${fmt(f.BUEG, 3)} · ${um(p.sig, 1)} = <b>${um(g.UEG, 3)}</b>`, 'Liegt ein s unter UEG, ist die Streuung kleiner geworden: eine Verbesserung.']; }
      const sig = R.sigmaAusS(p.sq, p.n), g = R.xGrenzen(p.mu, sig / 1000, p.n);
      return [`a) σ̂ = s̄ : a_n = ${um(p.sq, 1)} : ${fmt(f.an, 3)} = <b>${um(sig, 2)}</b> = ${mm(sig / 1000, 5)}`, `A_E · σ̂ = ${fmt(f.AE, 3)} · ${mm(sig / 1000, 5)} = ${mm((f.AE * sig) / 1000, 5)}`, `b) OEG = µ̂ + A_E · σ̂ = <b>${mm(g.OEG, 4)}</b>`, `c) UEG = µ̂ − A_E · σ̂ = <b>${mm(g.UEG, 4)}</b>`];
    },
  }),
  task({
    id: 'qm28', karte: 'regelkarte', stufe: 2, familie: 'bild', title: 'Annahmestichprobe mit AQL', src: TB('294'),
    gen: erst({ N: 400, aql: 1.0, f: 2, o: ord(4, 2) }, () => {
      for (;;) {
        const N = pick([60, 80, 120, 150, 200, 250, 300, 450, 600, 800, 1000]), aql = pick([0.4, 0.65, 1.0, 1.5, 2.5]), pl = R.stichprobenplan(N, aql);
        const f = Math.max(0, pl.ac + pick([-1, 0, 1, 1, 2]));
        if (pl.ac <= 3) return { N, aql, f, o: ord(4, 2) };
      }
    }),
    draw: (p) => {
      const z0 = R.losZeile(p.N), sp = R.AQL.indexOf(p.aql as (typeof R.AQL)[number]);
      let z = z0; while (!R.LEITTABELLE[z][sp]) z++;
      const zeilen = [Math.max(3, z0 - 1), z0, z0 + 1, z0 + 2].filter((x, i, l) => x <= 8 && l.indexOf(x) === i);
      if (!zeilen.includes(z)) zeilen.push(z);
      return B.aqlTabelle({ zeilen, spalten: [5, 6, 7, 8, 9], mark: undefined });
    },
    text: (p) => `Ein Los mit N = ${p.N} Schrauben kommt an. Vereinbart: AQL ${fmt(p.aql, 2)}, Einfach-Stichprobenprüfung, normale Prüfung. In der Stichprobe findest du ${p.f} fehlerhafte ${p.f === 1 ? 'Schraube' : 'Schrauben'}.<br>a) Wie viele Schrauben prüfst du?<br>b) Wie gross ist die Annahmezahl Ac?<br>c) Wie entscheidest du?`,
    asks: (p) => {
      const pl = R.stichprobenplan(p.N, p.aql), an = R.annehmen(p.f, pl.ac);
      return [{ k: 'a) n', unit: 'Stück', v: pl.n, d: 0, tol: 0.001 }, W('b) Ac', p.o[0], String(pl.ac), [0, 1, 2, 3, 4].filter((x) => x !== pl.ac).slice(0, 3).map((x): X => [String(x), `Lies im Feld der Leittabelle die zweite Zahl: Ac = ${pl.ac}.`])),
        W('c) Entscheid', p.o[1], an ? 'Los annehmen' : 'Los zurückweisen', [[an ? 'Los zurückweisen' : 'Los annehmen', an ? `${p.f} ≤ Ac = ${pl.ac}: Das Los wird angenommen.` : `${p.f} > Ac = ${pl.ac}: Das Los wird zurückgewiesen.`]])];
    },
    tipps: () => ['Zeile: Losgrösse suchen. Spalte: AQL-Wert.', 'Steht ein Pfeil, gilt das erste Feld darunter in derselben Spalte.', 'Erste Zahl = Stichprobenumfang n, zweite Zahl = Annahmezahl Ac. Höchstens Ac fehlerhafte: annehmen.'],
    loesung: (p) => {
      const pl = R.stichprobenplan(p.N, p.aql), z = R.losZeile(p.N), [a, b] = R.LOSE[z], eig = R.LEITTABELLE[z][R.AQL.indexOf(p.aql as (typeof R.AQL)[number])];
      return [`Zeile ${a} … ${b}, Spalte AQL ${fmt(p.aql, 2)}${eig ? '' : ': Pfeil, also das erste Feld darunter'}.`, `a) <b>n = ${pl.n}</b> Schrauben`, `b) <b>Ac = ${pl.ac}</b>`, `c) ${p.f} fehlerhafte ${p.f <= pl.ac ? `≤ ${pl.ac}: <b>Los annehmen</b>` : `> ${pl.ac}: <b>Los zurückweisen</b>`}.`, 'AQL = annehmbare Qualitätsgrenzlage: der Fehleranteil, bei dem Lose meistens noch angenommen werden.'];
    },
    loesungsbild: (p) => {
      const z0 = R.losZeile(p.N), sp = R.AQL.indexOf(p.aql as (typeof R.AQL)[number]);
      let z = z0; while (!R.LEITTABELLE[z][sp]) z++;
      const zeilen = [Math.max(3, z0 - 1), z0, z0 + 1, z0 + 2].filter((x, i, l) => x <= 8 && l.indexOf(x) === i);
      if (!zeilen.includes(z)) zeilen.push(z);
      return B.aqlTabelle({ zeilen, spalten: [5, 6, 7, 8, 9], mark: [z, sp] });
    },
  }),
];

export const AUFGABEN: Task[] = klar(LISTE);
