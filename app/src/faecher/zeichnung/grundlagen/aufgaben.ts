// Kapitel «Zeichnungsgrundlagen» nach Tabellenbuch S. 64–69 und Normen-Auszug S. 8–30, 39–44, 85–86 (Heilige Bibliothek: Buchtreue).
// Prüfungsstil «Klausur 1 Zeichnungstechnik ohne Unterlagen»: viel Wissen, Auswahlfragen, wenig Rechnen.
// Regeln für Antworten (CLAUDE.md): keine Normnummern in den Antworten, gleich lange Antworten, nahe Verwandte als falsche Antworten.
import { task, type Ask, type ErklEigen, type Fehler, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  BAU_REIHE, BAU_TEIL, bauteil, behaelter, blattBild, formatTafel, hinweisBild, linienTafel, massstabBild, schriftfeldBild, schriftRaster, stifte,
  type Ende,
} from './bilder';
import {
  ABSTAND_FAKTOR, ABSTAND_MIN, BEHAELTER, BREITE, ELEMENT, FELDER, FORMATE, GRIECHISCH, H_INDEX, H_MIN, LINIEN, LINIE_NAH, LINIENGRUPPEN, MASSSTAEBE,
  RADIEN, RADIEN_BEVORZUGT, RANG, REIHE, SCHRIFT_B, SCHRIFT_TEILER, SCHRIFTFELD_BREITE, STUFENSPRUNG, formatGruppe, mText, mWert, roemisch,
  type FormatId, type LinieId, type Massstab,
} from './daten';

const reihen = (n = 3) => [...Array(n)].map(() => mische(5));
/** n verschiedene Elemente aus a, zufällig. */
const ziehe = <T>(a: readonly T[], n: number): T[] => mische(a.length).slice(0, n).map((i) => a[i]);
const LN = (id: LinieId) => LINIEN[id].name;
const mm = (x: number) => `${fmt(x, 2)} mm`;
const FMT_A = (n: number) => `A${n}` as FormatId;
const gruppenText = (f: FormatId) => (formatGruppe(f) === 'gross' ? 'A1 und A0' : 'A4, A3 und A2');

/** Linienfrage: richtige Linie und drei nahe Verwandte. */
const linienWahl = (k: string, o: number[], richtig: LinieId, nah = LINIE_NAH[richtig]) =>
  wahl(k, o, LN(richtig), nah.slice(0, 3).map((x) => [LN(x), `${LN(x)} (${LINIEN[x].nr}): z. B. für ${LINIEN[x].anw[0]}.`] as [string, string]));

/** Bild-Erklärung: zuerst das Bild, dann jeder Lösungsschritt mit dem Bild (ohne Schichtaufbau, die blauen Nummern sind keine Masse). */
function mitBild<P>(t: Task<P>): Task<P> {
  if (!t.draw || t.erklaerung) return t;
  const draw = t.draw;
  t.erklaerung = (p: P): ErklEigen => {
    const L = t.loesung(p);
    return {
      schritte: [
        { cap: 'Schau zuerst das Bild an. Was ist gezeigt? Was ist gefragt?', bild: () => draw(p) },
        ...L.map((cap, i) => ({ cap, bild: i === L.length - 1 && t.loesungsbild ? () => t.loesungsbild!(p) : () => draw(p) })),
      ],
    };
  };
  return t;
}

// ================================================================= Normung
const ZIELE = [
  'Technische Handelshemmnisse abbauen',
  'Informationsaustausch einfacher machen',
  'Einheitliche Prüfmethoden schaffen',
  'Sicherheit für Konsumenten und Anwender',
  'Gesetze an die Technik anpassen',
  'Umweltprobleme bewältigen',
];
const KEINE_ZIELE: [string, string][] = [
  ['Handelshemmnisse für Importe aufbauen', 'Genau umgekehrt: Normung baut technische Handelshemmnisse ab.'],
  ['Möglichst viele Varianten pro Bauteil', 'Normung will Vereinheitlichung und Auslese, also weniger Varianten.'],
  ['Eigene Prüfmethoden für jeden Betrieb', 'Normung schafft einheitliche Anforderungen und Prüfmethoden.'],
  ['Einzelne Hersteller vor Konkurrenz schützen', 'Normen sollen den Austausch über Grenzen erleichtern, nicht einzelne Firmen schützen.'],
];

type Bereich = 'E' | 'I' | 'F' | 'V';
const BEREICH: Record<Bereich, { name: string; erkl: string; fall: string[] }> = {
  E: {
    name: 'in der Entwicklung', erkl: 'Entwicklung: genormte Bauteile verwenden, Erfahrung nutzen, keine teure Eigenentwicklung.',
    fall: ['Die Konstrukteurin nimmt eine genormte Passfeder. Sie muss keine eigene entwickeln.', 'Das Team baut Normteile ein und nutzt so die Erfahrung vieler Firmen.'],
  },
  I: {
    name: 'im Informations- und Warenaustausch', erkl: 'Austausch: nationale und internationale Verständigung zwischen Firmen.',
    fall: ['Ein Lieferant in Italien versteht eure Zeichnung ohne Rückfrage.', 'Schrauben aus Japan passen genau in eure Gewinde.'],
  },
  F: {
    name: 'in der Fertigung', erkl: 'Fertigung: wirtschaftliche Genauigkeit, richtige Güte, grösstmögliche Sicherheit.',
    fall: ['Die Werkstatt fertigt die Welle nur so genau, wie die Toleranz es verlangt.', 'Werkstoff und Prüfbedingungen stehen in Normen. So stimmt die Güte.'],
  },
  V: {
    name: 'in der Verwaltung', erkl: 'Verwaltung: Wirtschaftlichkeit von der Datenverarbeitung bis zum Briefpapier, z. B. Formulare.',
    fall: ['Alle Formulare der Firma haben dasselbe Format und denselben Aufbau.', 'Der Ablauf von der Bestellung bis zur Rechnung ist für alle gleich geregelt.'],
  },
};

type Anf = 'eindeutig' | 'vollstaendig' | 'sprache' | 'interpretierbar' | 'rueck';
const ANF: Record<Anf, { name: string; erkl: string; fall: string }> = {
  eindeutig: {
    name: 'eindeutig und klar', erkl: 'Für jede Anforderung darf es nur eine Deutung geben.',
    fall: 'Zwei Mitarbeiter lesen dasselbe Mass. Der eine misst bis zur Fase, der andere bis zur Kante. Beide meinen, sie hätten recht.',
  },
  vollstaendig: {
    name: 'vollständig', erkl: 'Alles, was man zum Herstellen und Prüfen braucht, muss auf der Zeichnung oder in der Dokumentation stehen.',
    fall: 'Auf der Zeichnung fehlt die Länge der Welle. Die Werkstatt kann das Teil weder herstellen noch prüfen.',
  },
  sprache: {
    name: 'sprachunabhängig', erkl: 'Text nur im Schriftfeld oder dort, wo man etwas nicht zeichnen kann.',
    fall: 'Neben der Ansicht steht ein langer Satz, wie die Nut aussehen soll. Gezeichnet ist die Nut nicht.',
  },
  interpretierbar: {
    name: 'interpretierbar', erkl: 'Es gilt die Ausgabe einer Norm, die beim Erstellen der Zeichnung die neueste war.',
    fall: 'Eine Zeichnung von 2015 wird nach einer Normausgabe von 2024 beurteilt. Diese gab es beim Zeichnen noch nicht.',
  },
  rueck: {
    name: 'rückverfolgbar', erkl: 'Freigabe und jede Änderung müssen eindeutig dokumentiert sein.',
    fall: 'Nach der Freigabe ändert jemand ein Mass. Die Änderung ist nirgends festgehalten.',
  },
};
const ANF_IDS = Object.keys(ANF) as Anf[];

const NORMUNG: Task[] = [
  task({
    id: 'zg1', karte: 'normung', stufe: 1, familie: 'begruenden', src: 'nach Normen-Auszug 1.2 und Tabellenbuch (Normen)',
    title: 'DIN, ISO und SNV ausschreiben',
    gen: () => ({ o: reihen(3) }),
    text: () => 'Das kommt in der Klausur ohne Unterlagen oft: Schreibe die Abkürzungen aus.',
    asks: (p) => [
      wahl('a) DIN', p.o[0], 'Deutsches Institut für Normung', [
        ['Deutsches Institut für Normteile', 'Das DIN normt alles, nicht nur Normteile.'],
        ['Deutsches Informationszentrum Normen', 'Das I steht für Institut. Das DIN erarbeitet Normen, es sammelt sie nicht nur.'],
        ['Dachverband Internationaler Normen', 'DIN ist deutsch, nicht international. International ist ISO.'],
      ]),
      wahl('b) ISO', p.o[1], 'Internationale Organisation für Normung', [
        ['Internationale Standard-Ordnung', 'ISO ist eine Organisation, keine Ordnung. Englisch: International Organization for Standardization.'],
        ['Internationales Sekretariat für Normen', 'Das O steht für Organisation. Sitz ist Genf.'],
        ['Institut für Sicherheit und Ordnung', 'ISO steht für die Internationale Organisation für Normung.'],
      ]),
      wahl('c) SNV', p.o[2], 'Schweizerische Normen-Vereinigung', [
        ['Schweizerischer Normen-Verband', 'Fast: Es heisst Vereinigung, nicht Verband.'],
        ['Schweizerische Normteil-Verwaltung', 'Die SNV schafft das ganze Schweizer Normenwerk, nicht nur Normteile.'],
        ['Staatliche Normen-Verwaltung', 'Die SNV ist kein Amt. Sie ist eine Vereinigung mit gegen 700 Mitgliedern.'],
      ]),
    ],
    tipps: () => ['D = deutsch, I = international, S = schweizerisch.', 'Alle drei sind Stellen, die Normen erarbeiten oder betreuen.', 'Institut, Organisation, Vereinigung.'],
    loesung: () => [
      'a) DIN = Deutsches Institut für Normung (Berlin).',
      'b) ISO = Internationale Organisation für Normung (Genf). Im Kürzel sind O und S vertauscht.',
      'c) SNV = Schweizerische Normen-Vereinigung. Sie betreut für die Schweiz die Kontakte zu ISO und CEN.',
    ],
  }),

  task({
    id: 'zg2', karte: 'normung', stufe: 1, familie: 'begruenden', src: 'nach Normen-Auszug 1.2.3 und 1.2.4',
    title: 'Wer normt was?',
    gen: () => ({ o: reihen(3) }),
    text: () => 'Normen kommen von verschiedenen Organisationen: weltweit, europäisch und national.',
    asks: (p) => [
      wahl('a) Wer erarbeitet die Europäischen Normen (EN), z. B. für den Maschinenbau?', p.o[0], 'CEN', [
        ['ISO', 'ISO arbeitet weltweit, nicht europäisch.'],
        ['CENELEC', 'CENELEC ist europäisch, aber für die Elektrotechnik.'],
        ['SNV', 'Die SNV ist national. Sie arbeitet im CEN mit.'],
      ]),
      wahl('b) Wer betreut für die Schweiz die Kontakte zu ISO und CEN?', p.o[1], 'SNV', [
        ['Electrosuisse', 'Electrosuisse betreut IEC und CENELEC (Elektrotechnik).'],
        ['asut', 'Der asut betreut ITU und ETSI (Telekommunikation).'],
        ['DIN', 'Das DIN ist das deutsche Normeninstitut.'],
      ]),
      wahl('c) Wer macht weltweit die Normen der Elektrotechnik?', p.o[2], 'IEC', [
        ['ISO', 'Die ISO normt viele Gebiete. Die Elektrotechnik macht die IEC.'],
        ['CENELEC', 'CENELEC ist nur europäisch.'],
        ['ITU', 'Die ITU ist für die Telekommunikation zuständig.'],
      ]),
    ],
    tipps: () => ['Weltweit: ISO, IEC, ITU. Europäisch: CEN, CENELEC, ETSI.', 'Die Schweiz arbeitet über SNV, Electrosuisse und asut mit.', 'ELEC im Namen heisst Elektrotechnik.'],
    loesung: () => [
      'a) CEN = Europäisches Komitee für Normung. Es erarbeitet die EN.',
      'b) Die SNV betreut ISO und CEN, Electrosuisse betreut IEC und CENELEC, der asut ITU und ETSI.',
      'c) IEC = Internationale Elektrotechnische Kommission.',
    ],
  }),

  task({
    id: 'zg3', karte: 'normung', stufe: 1, familie: 'begruenden', src: 'nach Normen-Auszug 1.2 und 1.2.2',
    title: 'Was ist Normung? Ziele',
    gen: () => { const nein = pick(KEINE_ZIELE); const ja = [...ZIELE].sort((x, y) => Math.abs(x.length - nein[0].length) - Math.abs(y.length - nein[0].length) + (Math.random() - 0.5) * 6).slice(0, 3); return { o: reihen(2), nein, ja }; },
    text: () => 'Zwei Fragen zur Normung allgemein.',
    asks: (p) => [
      wahl('a) Was ist Normung?', p.o[0], 'Einmalige Lösung für einen Vorgang, der sich wiederholt', [
        ['Gesetz des Staates, das jede Zeichnung regelt', 'Normen sind keine Gesetze. Gesetze können aber auf Normen verweisen.'],
        ['Lösung, die für immer unverändert gültig bleibt', 'Normung ist eine zeitlich begrenzte Optimierung. Normen werden überarbeitet.'],
        ['Sammlung aller Patente und Erfindungen eines Landes', 'Patente schützen Erfindungen. Normen vereinheitlichen Lösungen für alle.'],
      ]),
      wahl('b) Welche Aussage ist kein Ziel der Normung?', p.o[1], p.nein[0], p.ja.map((z) => [z, 'Das ist ein Ziel der Normung.'] as [string, string])),
    ],
    tipps: () => ['Normung = Vereinheitlichung und Auslese.', 'Ziele: Handel, Information, Prüfung, Sicherheit, Gesetze, Umwelt.', 'Eine Aussage passt nicht: Sie macht alles uneinheitlicher.'],
    loesung: (p) => [
      'a) Normung ist die einmalige Lösung eines sich wiederholenden technischen oder organisatorischen Vorganges. Sie ist zeitlich begrenzt und dient der Sicherheit und der Qualität.',
      `b) Kein Ziel: «${p.nein[0]}». ${p.nein[1]}`,
      'Ziele der Normung: Handelshemmnisse abbauen, Gesetze an die Technik anpassen, Umweltprobleme bewältigen, Informationsaustausch vereinfachen, einheitliche Anforderungen und Prüfmethoden, Sicherheit für Konsumenten.',
    ],
  }),

  task({
    id: 'zg4', karte: 'normung', stufe: 2, familie: 'begruenden', src: 'nach Normen-Auszug 1.2.1',
    title: 'Normung im Betrieb',
    gen: () => {
      const [a, b] = ziehe(['E', 'I', 'F', 'V'] as Bereich[], 2);
      return { a, b, fa: pick(BEREICH[a].fall), fb: pick(BEREICH[b].fall), o: reihen(2) };
    },
    text: () => 'Normung ist angewandte Rationalisierung. Wo hilft sie in diesen Fällen?',
    asks: (p) => {
      const frage = (k: string, o: number[], r: Bereich) =>
        wahl(k, o, BEREICH[r].name, (['E', 'I', 'F', 'V'] as Bereich[]).filter((x) => x !== r).map((x) => [BEREICH[x].name, `Das passt nicht. ${BEREICH[x].erkl}`] as [string, string]));
      return [frage(`a) ${p.fa}`, p.o[0], p.a), frage(`b) ${p.fb}`, p.o[1], p.b)];
    },
    tipps: () => ['Vier Bereiche: Entwicklung, Austausch, Fertigung, Verwaltung.', 'Wer hat den Nutzen: die Konstruktion, der Handel, die Werkstatt oder das Büro?'],
    loesung: (p) => [`a) ${BEREICH[p.a as Bereich].name}. ${BEREICH[p.a as Bereich].erkl}`, `b) ${BEREICH[p.b as Bereich].name}. ${BEREICH[p.b as Bereich].erkl}`],
  }),

  task({
    id: 'zg5', karte: 'normung', stufe: 2, familie: 'begruenden', src: 'nach Normen-Auszug 1.2.4 und 1.2.5',
    title: 'Normen in der Schweiz',
    gen: () => ({ o: reihen(3) }),
    text: () => 'Die Schweiz ist Mitglied im CEN. Drei Fragen dazu.',
    asks: (p) => [
      wahl('a) Was bedeutet «SN EN ISO» vor einer Normnummer?', p.o[0], 'ISO-Norm, als EN und als SN übernommen', [
        ['Schweizer Norm, später von ISO übernommen', 'Umgekehrt: Die Norm kommt von der ISO. Europa (EN) und die Schweiz (SN) übernehmen sie.'],
        ['Europäische Norm, nur in der Schweiz gültig', 'Eine EN gilt in allen CEN-Ländern. Die Schweiz übernimmt sie als SN EN.'],
      ]),
      wahl('b) Eine Publikation hat normativen Charakter. Sie gilt aber nur beschränkte Zeit. Was ist sie?', p.o[1], 'Schweizer Regel (SNR)', [
        ['Schweizer Norm (SN)', 'Eine SN entsteht im anerkannten Prozess nach internationalen Vorgaben. Die limitierte Gültigkeit gehört zur SNR.'],
        ['Schweizer Guideline (SNG)', 'Eine SNG erklärt nur, wie man Normen erstellt und anwendet. Sie enthält keine normativen Festlegungen.'],
        ['Europäische Norm (EN)', 'Eine EN kommt vom CEN. Die Schweiz übernimmt sie als SN EN.'],
      ]),
      wahl('c) Verlangt die Schweiz das CE-Zeichen auf Produkten?', p.o[2], 'Nein, grundsätzlich nicht', [
        ['Ja, auf jedem Produkt', 'Das CE-Zeichen ist eine Art Reisepass für den EU-Binnenmarkt. In der Schweiz wird es grundsätzlich nicht verlangt.'],
        ['Ja, auf allen Normteilen', 'Das CE-Zeichen hängt nicht davon ab, ob ein Teil genormt ist. In der Schweiz wird es grundsätzlich nicht verlangt.'],
      ]),
    ],
    tipps: () => ['Die Schweiz muss alle EN übernehmen und widersprechende Schweizer Normen zurückziehen.', 'SN = Norm, SNR = Regel, SNG = Guideline.', 'CE ist für den EU-Binnenmarkt.'],
    loesung: () => [
      'a) SN EN ISO: eine ISO-Norm, die als Europäische Norm (EN) und dann als Schweizer Norm (SN) übernommen wurde.',
      'b) Schweizer Regel SNR: normativer Charakter, limitierte Gültigkeitsdauer.',
      'c) Das CE-Zeichen wird in der Schweiz grundsätzlich nicht verlangt.',
    ],
  }),

  task({
    id: 'zg6', karte: 'normung', stufe: 3, familie: 'fehler', src: 'kreativ, nach Normen-Auszug 2.3.1 (S. 39)',
    title: 'Fehler finden: Grundanforderungen an Zeichnungen',
    gen: () => ({ a: pick(ANF_IDS), o: mische(5) }),
    text: (p) => `In der Firma passiert das: <i>${ANF[p.a as Anf].fall}</i><br>Gegen welche Grundanforderung an technische Zeichnungen verstösst das?`,
    asks: (p) => [wahl('Verletzt ist die Anforderung', p.o, ANF[p.a as Anf].name, ANF_IDS.filter((x) => x !== p.a).map((x) => [ANF[x].name, `«${ANF[x].name}» heisst: ${ANF[x].erkl}`] as [string, string]))],
    tipps: () => ['Zeichnungen müssen eindeutig, vollständig, unabhängig, sprachunabhängig, normgerecht, interpretierbar und rückverfolgbar sein.', 'Frag dich: Was genau geht hier schief? Eine Deutung zu viel, eine Angabe zu wenig, zu viel Text, die falsche Normausgabe oder eine Änderung ohne Spur?'],
    loesung: (p) => [`Verletzt: «${ANF[p.a as Anf].name}». ${ANF[p.a as Anf].erkl}`, 'Zur Erinnerung: Bezugstemperatur aller Angaben ist 20 °C, falls nichts anderes steht.'],
  }),
];

// ================================================================= Formate und Schriftfeld
const SF_KURZ: Record<number, string> = {
  1: 'Eigentümer', 2: 'Titel', 3: 'Zusätzlicher Titel', 4: 'Sachnummer', 5: 'Änderungsindex', 6: 'Ausgabedatum', 7: 'Sprachenzeichen',
  8: 'Blatt-Nummer', 9: 'Dokumentenart', 10: 'Dokumentenstatus', 11: 'Verantwortliche Abteilung', 12: 'Technische Referenz',
  13: 'Zeichnungs-Ersteller', 14: 'Genehmigende Person', 15: 'Klassifikation',
};
/** Nahe Verwandte unter den Datenfeldern (für das Bild-Quiz). */
const SF_NAH: Record<number, number[]> = {
  1: [11, 13, 12], 2: [3, 9, 4], 4: [5, 8, 2], 6: [5, 8, 10], 7: [5, 8, 15], 8: [5, 6, 4], 9: [10, 2, 3], 10: [9, 5, 6], 13: [14, 12, 11], 14: [13, 12, 11],
};
const pflicht = (nr: number) => FELDER.find((f) => f.nr === nr)!.pflicht;

/** Vier Formate um n herum (A0 … A6), n ist dabei. */
function fenster(n: number, max = 6): number[] {
  const start = Math.max(0, Math.min(max - 3, n - pick([0, 1, 2, 3])));
  return [start, start + 1, start + 2, start + 3];
}
const formatWahl = (k: string, o: number[], n: number, max = 6, grund: (x: number) => string) =>
  wahl(k, o, FMT_A(n), fenster(n, max).filter((x) => x !== n).map((x) => [FMT_A(x), grund(x)] as [string, string]));

type SfFehler = { t: string; warum: string };
const SF_FALSCH: SfFehler[] = [
  { t: 'Der Titel hat 32 Zeichen.', warum: 'Der Titel darf höchstens 25 Zeichen haben.' },
  { t: 'Die Sachnummer hat 20 Zeichen.', warum: 'Die Sachnummer darf höchstens 16 Zeichen haben.' },
  { t: 'Das Feld «Genehmigende Person» ist leer.', warum: 'Die genehmigende Person ist ein erforderliches Feld.' },
  { t: 'Das Feld «Ausgabedatum» ist leer.', warum: 'Das Ausgabedatum ist ein erforderliches Feld.' },
];
const SF_OK: SfFehler[] = [
  { t: 'Das Feld «Zusätzlicher Titel» ist leer.', warum: 'Der zusätzliche Titel ist freiwillig (optional).' },
  { t: 'Das Sprachenzeichen ist «de».', warum: 'de = deutsch. Das ist richtig.' },
  { t: 'Das Schriftfeld ist 180 mm breit.', warum: 'Das Schriftfeld ist 180 mm breit. Das ist richtig.' },
  { t: 'Das Feld «Klassifikation» ist leer.', warum: 'Klassifikation und Schlüsselwörter sind freiwillig.' },
  { t: 'Der Titel heisst «Lagerbock».', warum: 'Ein Titel mit 9 Zeichen ist erlaubt (höchstens 25).' },
];

const FORMATE_A: Task[] = [
  task({
    id: 'zg7', karte: 'formate', stufe: 1, familie: 'rechnen', src: 'nach Normen-Auszug Tab. 44/1, Tabellenbuch S. 66',
    title: 'Blattgrösse aus dem Kopf',
    gen: erst({ n: 4 }, () => ({ n: pick([0, 1, 2, 3, 4, 5]) })),
    text: (p) => `Wie gross ist ein beschnittenes Blatt im Format <b>A${p.n}</b>? Gib beide Seiten in mm an.`,
    asks: (p) => {
      const F = FORMATE[FMT_A(p.n)];
      return [{ k: 'a) kurze Seite', unit: 'mm', v: F.k, tol: 0.001, d: 0 }, { k: 'b) lange Seite', unit: 'mm', v: F.l, tol: 0.001, d: 0 }];
    },
    fehler: (p) => {
      const F = FORMATE[FMT_A(p.n)];
      const r = [{ ask: 0, v: F.l, msg: 'Das ist die lange Seite.' }, { ask: 1, v: F.k, msg: 'Das ist die kurze Seite.' }];
      if (p.n < 6) r.push({ ask: 0, v: FORMATE[FMT_A(p.n + 1)].k, msg: `Das ist die kurze Seite von A${p.n + 1}. A${p.n} ist eine Stufe grösser.` });
      if (p.n > 0) r.push({ ask: 1, v: FORMATE[FMT_A(p.n - 1)].l, msg: `Das ist die lange Seite von A${p.n - 1}. A${p.n} ist eine Stufe kleiner.` });
      return r;
    },
    tipps: () => ['Start: A4 = 210 × 297 mm.', 'Eine Stufe grösser: Die lange Seite wird zur kurzen Seite. Die neue lange Seite ist die doppelte alte kurze (A3: 297 × 420).', 'A3 = 297 × 420, A2 = 420 × 594, A1 = 594 × 841, A0 = 841 × 1189, A5 = 148 × 210.'],
    loesung: (p) => {
      const F = FORMATE[FMT_A(p.n)];
      return [
        `A${p.n}: ${F.k} mm × ${F.l} mm (beschnittenes Blatt).`,
        'Halbiert man die lange Seite, entsteht das nächstkleinere Format. Die kurze Seite wird zur neuen langen Seite.',
        'Seitenverhältnis: l = k · √2',
      ];
    },
  }),

  task({
    id: 'zg8', karte: 'formate', stufe: 1, familie: 'umgekehrt', src: 'nach Normen-Auszug Tab. 44/1, Tabellenbuch S. 66',
    title: 'Welches Format ist das?',
    gen: erst({ b: 2, z: 3, o: reihen(2) }, () => ({ b: pick([0, 1, 2, 3, 4, 5, 6]), z: pick([0, 1, 2, 3, 4]), o: reihen(2) })),
    text: (p) => {
      const B = FORMATE[FMT_A(p.b)], Z = FORMATE[FMT_A(p.z)];
      return `a) Ein beschnittenes Blatt misst ${B.k} × ${B.l} mm.<br>b) Eine Zeichenfläche misst ${Z.zk} × ${Z.zl} mm.`;
    },
    asks: (p) => [
      formatWahl('a) Format des Blattes', p.o[0], p.b, 6, (x) => `A${x} misst ${FORMATE[FMT_A(x)].k} × ${FORMATE[FMT_A(x)].l} mm.`),
      formatWahl('b) Format zur Zeichenfläche', p.o[1], p.z, 4, (x) => `Die Zeichenfläche von A${x} misst ${FORMATE[FMT_A(x)].zk} × ${FORMATE[FMT_A(x)].zl} mm.`),
    ],
    tipps: () => ['A4 = 210 × 297. Jedes grössere Format hat die doppelte Fläche.', 'Die Zeichenfläche ist kleiner als das Blatt: 20 bis 30 mm pro Richtung.'],
    loesung: (p) => {
      const B = FORMATE[FMT_A(p.b)], Z = FORMATE[FMT_A(p.z)];
      return [`a) ${B.k} × ${B.l} mm = A${p.b}.`, `b) Zeichenfläche ${Z.zk} × ${Z.zl} mm gehört zu A${p.z} (Blatt ${Z.k} × ${Z.l} mm).`];
    },
  }),

  task({
    id: 'zg9', karte: 'formate', stufe: 2, familie: 'rechnen', src: 'nach Normen-Auszug 2.3.4 (A0 = 1 m², Seiten 1 : √2)',
    title: 'Wie viele Blätter passen in A0?',
    gen: erst({ n: 0, m: 4 }, () => { const n = pick([0, 1, 2]); return { n, m: n + pick([2, 3, 4]) }; }),
    text: (p) => `a) Wie viele Blätter A${p.m} kann man aus einem Blatt A${p.n} schneiden?<br>b) Wie gross ist die Fläche eines Blattes A${p.m} ungefähr?`,
    asks: (p) => [{ k: `a) Anzahl A${p.m}`, unit: 'Stück', v: 2 ** (p.m - p.n), tol: 0.001, d: 0 }, { k: `b) Fläche A${p.m}`, unit: 'm²', v: 1 / 2 ** p.m, d: 4 }],
    fehler: (p) => (2 * (p.m - p.n) !== 2 ** (p.m - p.n) ? [{ ask: 0, v: 2 * (p.m - p.n), msg: 'Jede Teilung verdoppelt die Anzahl. Sie zählt nicht 2 dazu.' }] : []),
    tipps: () => ['A0 hat 1 m². Jede Stufe halbiert die Fläche.', 'Von A0 nach A1: 2 Blätter. Nach A2: 4 Blätter. Nach A3: 8 Blätter.', 'Anzahl = 2 hoch Anzahl Stufen.'],
    loesung: (p) => [
      'N = 2^(m − n)',
      `a) Von A${p.n} bis A${p.m} sind es ${p.m - p.n} Stufen: N = 2^${p.m - p.n} = <b>${2 ** (p.m - p.n)} Blätter</b>.`,
      'A_m = A_0 : 2^m',
      `b) A${p.m} = 1 m² : ${2 ** p.m} = <b>${fmt(1 / 2 ** p.m, 4)} m²</b>. Kontrolle: ${FORMATE[FMT_A(p.m)].k} mm · ${FORMATE[FMT_A(p.m)].l} mm = ${fmt((FORMATE[FMT_A(p.m)].k * FORMATE[FMT_A(p.m)].l) / 1e6, 4)} m².`,
    ],
  }),

  task({
    id: 'zg10', karte: 'formate', stufe: 1, familie: 'begruenden', src: 'nach Normen-Auszug 2.3.4 (S. 44), Tabellenbuch S. 66',
    title: 'Querformat, Hochformat, Faltung',
    gen: () => ({ f: pick([0, 1, 2, 3]), o: reihen(3) }),
    text: (p) => `Drei Regeln zur Lage des Blattes. Nimm für a) und c) das Format <b>A${p.f}</b>.`,
    asks: (p) => [
      wahl(`a) Wie darf ein Blatt A${p.f} liegen?`, p.o[0], 'nur im Querformat', [
        ['nur im Hochformat', 'A0 bis A3 dürfen nur quer liegen.'],
        ['im Quer- oder Hochformat', 'Das gilt nur für A4. A0 bis A3 nur quer.'],
      ]),
      wahl('b) Wie darf ein Blatt A4 liegen?', p.o[1], 'im Quer- oder Hochformat', [
        ['nur im Querformat', 'Das gilt für A0 bis A3. A4 darf auch hoch liegen.'],
        ['nur im Hochformat', 'A4 darf auch quer liegen.'],
      ]),
      wahl(`c) Wo steht bei A${p.f} das Schriftfeld?`, p.o[2], 'rechts unten in der Zeichenfläche', [
        ['links unten in der Zeichenfläche', 'Das Schriftfeld steht rechts unten.'],
        ['rechts oben in der Zeichenfläche', 'Das Schriftfeld steht unten.'],
        ['rechts unten auf dem Blattrand', 'Das Schriftfeld steht in der Zeichenfläche, nicht im Rand.'],
      ]),
    ],
    tipps: () => ['Grosse Formate legt man immer quer.', 'Die Leserichtung der Zeichnung ist die des Schriftfeldes.'],
    loesung: (p) => [
      `a) A${p.f}: nur im Querformat (gilt für A0 bis A3).`,
      'b) A4: quer oder hoch. Das Schriftfeld steht unten in der Zeichenfläche.',
      'c) Schriftfeld rechts unten in der Zeichenfläche. Die Leserichtung der Zeichnung ist die des Schriftfeldes.',
      'Für den Ordner faltet man grosse Zeichnungen auf A4 (Tabellenbuch S. 66).',
    ],
  }),

  task({
    id: 'zg11', karte: 'formate', stufe: 2, familie: 'bild', src: 'nach Normen-Auszug Tab. 44/1 und 2.3.4',
    title: 'Rand und Zeichenfläche',
    gen: erst({ f: 'A4' as 'A3' | 'A4', rand: 'Mittenmarkierungen', o: reihen(1) }, () => ({ f: pick(['A3', 'A4'] as const), rand: pick(['Mittenmarkierungen', 'Feldeinteilungen', 'Schneide-Kennzeichen']), o: reihen(1) })),
    draw: (p) => blattBild({ f: p.f, masse: true }),
    text: (p) => `Das Bild zeigt ein Blatt ${p.f} mit Zeichenfläche (breiter Rahmen) und Schriftfeld. Wie breit ist der Rand insgesamt?`,
    asks: (p) => {
      const F = FORMATE[p.f], quer = p.f === 'A3';
      const bw = quer ? F.l : F.k, bh = quer ? F.k : F.l, zw = quer ? F.zl! : F.zk!, zh = quer ? F.zk! : F.zl!;
      return [
        { k: 'a) Rand in der Breite (links + rechts)', unit: 'mm', v: bw - zw, tol: 0.001, d: 0 },
        { k: 'b) Rand in der Höhe (oben + unten)', unit: 'mm', v: bh - zh, tol: 0.001, d: 0 },
        wahl('c) Was darf man im Randbereich anbringen?', p.o[0], p.rand, [
          ['das Schriftfeld', 'Das Schriftfeld steht in der Zeichenfläche.'],
          ['die Masslinien', 'Masse gehören zur Darstellung in der Zeichenfläche.'],
          ['eine Ansicht', 'Ansichten stehen in der Zeichenfläche.'],
        ]),
      ] as Ask[];
    },
    tipps: () => ['Rand = Blatt − Zeichenfläche.', 'Lies die Masse des Blattes (aussen) und der Zeichenfläche (innen) im Bild ab.'],
    loesung: (p) => {
      const F = FORMATE[p.f], quer = p.f === 'A3';
      const bw = quer ? F.l : F.k, bh = quer ? F.k : F.l, zw = quer ? F.zl! : F.zk!, zh = quer ? F.zk! : F.zl!;
      return [
        'Rand = Blatt − Zeichenfläche',
        `a) ${bw} mm − ${zw} mm = <b>${bw - zw} mm</b>.`,
        `b) ${bh} mm − ${zh} mm = <b>${bh - zh} mm</b>.`,
        'c) Im Randbereich dürfen Feldeinteilungen, Mittenmarkierungen und Schneide-Kennzeichen stehen. Die Randbreiten entsprechen den Erfordernissen der Mikroverfilmung.',
      ];
    },
  }),

  task({
    id: 'zg12', karte: 'formate', stufe: 1, familie: 'bild', src: 'nach Normen-Auszug 2.3.4',
    title: 'A0 teilen',
    gen: () => ({ f: pick([1, 2, 3, 4, 5]), o: reihen(3) }),
    draw: (p) => formatTafel({ frage: FMT_A(p.f) }),
    text: () => 'Das Blatt A0 ist immer wieder in zwei Hälften geteilt.',
    asks: (p) => [
      formatWahl('a) Welches Format hat das Feld mit «?»', p.o[0], p.f, 6, (x) => `A${x} ist ${x < p.f ? 'grösser' : 'kleiner'}. Zähle die Teilungen ab A0.`),
      wahl('b) Wie entsteht das nächstkleinere Format?', p.o[1], 'lange Seite halbieren', [
        ['kurze Seite halbieren', 'Dann wäre das Seitenverhältnis nicht mehr 1 : √2.'],
        ['beide Seiten halbieren', 'Dann bliebe nur ein Viertel der Fläche. Das wären zwei Stufen.'],
      ]),
      wahl('c) Welches Seitenverhältnis haben alle Formate der Reihe A?', p.o[2], '1 : √2', [
        ['1 : 2', 'Bei 1 : 2 wäre die Hälfte ein Quadrat.'],
        ['2 : 3', 'Das ist ein Fotoformat, kein A-Format.'],
        ['3 : 4', 'Das ist ein Bildschirmformat, kein A-Format.'],
      ]),
    ],
    tipps: () => ['A0 halbiert gibt zwei A1. A1 halbiert gibt zwei A2 …', 'Nur das Seitenverhältnis 1 : √2 bleibt beim Halbieren gleich.'],
    loesung: (p) => [`a) Das Feld ist A${p.f}.`, 'b) Lange Seite halbieren. Die Fläche halbiert sich.', 'c) 1 : √2 (≈ 1 : 1,414). Die Fläche von A0 ist 1 m².'],
  }),

  task({
    id: 'zg13', karte: 'formate', stufe: 1, familie: 'begruenden', src: 'nach Tabellenbuch S. 66 (Schriftfelder), Massstab nach Schulvordruck (Elias 12.12.)',
    title: 'Schriftfeld: Breite und Inhalt',
    gen: () => ({ ja: pick(FELDER.filter((f) => f.pflicht && f.nr !== 1).map((f) => f.nr)), nein: ziehe(FELDER.filter((f) => !f.pflicht).map((f) => f.nr), 3), o: reihen(2) }),
    text: () => 'Drei Fragen zum Schriftfeld.',
    asks: (p) => [
      { k: 'a) Breite des Schriftfeldes', unit: 'mm', v: SCHRIFTFELD_BREITE, tol: 0.001, d: 0 },
      wahl('b) Wo gibt man den Massstab der Zeichnung an (Schulvordruck)?', p.o[0], 'in einem Feld im Schriftfeld', [
        ['frei auf der Zeichenfläche', 'Auf der Zeichenfläche steht nur die Darstellung. Ein abweichender Massstab für eine Einzelheit steht in Klammern beim Kennbuchstaben, z. B. Z (5 : 1).'],
        ['nur in der Stückliste', 'Die Stückliste nennt die Teile, nicht den Massstab.'],
        ['nirgends, er ist immer 1 : 1', 'Es gibt viele Massstäbe. Man muss ihn angeben.'],
      ]),
      wahl('c) Welches Datenfeld ist erforderlich?', p.o[1], SF_KURZ[p.ja], p.nein.map((n) => [SF_KURZ[n], `«${SF_KURZ[n]}» ist freiwillig (optional).`] as [string, string])),
    ] as Ask[],
    fehler: () => [{ ask: 0, v: 210, msg: 'Das ist die Breite von A4. Das Schriftfeld ist 180 mm breit, so breit wie die Zeichenfläche von A4 im Hochformat.' }],
    tipps: () => ['Die Zeichenfläche von A4 hoch ist 180 mm breit. Das Schriftfeld passt genau hinein.', 'Im Schulvordruck hat der Massstab ein eigenes Feld im Schriftfeld.', 'Erforderlich: Eigentümer, Titel, Sachnummer, Ausgabedatum, Dokumentenart, Ersteller, genehmigende Person.'],
    loesung: (p) => [
      `a) Das Schriftfeld ist <b>${SCHRIFTFELD_BREITE} mm</b> breit. Die einzelnen Feldmasse sind nicht mehr vorgeschrieben.`,
      'b) Im Schulvordruck steht der Massstab in einem Feld im Schriftfeld. Hinweis: Das Tabellenbuch (S. 66) zählt ihn nicht zu den Datenfeldern des Schriftfelds nach ISO 7200. In der Schule gilt der Vordruck.',
      `c) Erforderlich ist «${SF_KURZ[p.ja]}». Die anderen drei sind freiwillig.`,
    ],
  }),

  task({
    id: 'zg14', karte: 'formate', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 66 (Datenfelder, eigenes Beispiel)',
    title: 'Schriftfeld lesen',
    gen: erst({ nr: 4, o: mische(5) }, () => ({ nr: pick(Object.keys(SF_NAH).map(Number)), o: mische(5) })),
    draw: (p) => schriftfeldBild({ hervor: p.nr }),
    text: () => 'Das Bild zeigt ein ausgefülltes Schriftfeld. Welches Datenfeld ist orange umrahmt?',
    asks: (p) => [wahl('Das Feld ist', p.o, SF_KURZ[p.nr], SF_NAH[p.nr].map((n) => [SF_KURZ[n], `«${SF_KURZ[n]}» steht anderswo im Schriftfeld.`] as [string, string]))],
    tipps: () => ['Lies den Inhalt: ein Name, ein Datum, eine Nummer oder ein Wort?', 'Ersteller und genehmigende Person sind Namen. Die Sachnummer ist die Nummer der Zeichnung.'],
    loesung: (p) => [
      `Das Feld ist «${SF_KURZ[p.nr]}» (Feld ${p.nr}). Es ist ${pflicht(p.nr) ? 'erforderlich' : 'freiwillig (optional)'}.`,
      'Die Aufteilung im Bild ist ein eigenes Beispiel. Die Feldmasse sind nicht vorgeschrieben, nur die Breite von 180 mm.',
    ],
  }),

  task({
    id: 'zg15', karte: 'formate', stufe: 3, familie: 'fehler', src: 'kreativ, nach Tabellenbuch S. 66 (Datenfelder)',
    title: 'Fehler finden: Schriftfeld ausfüllen',
    gen: () => ({ f: pick(SF_FALSCH), ok: ziehe(SF_OK, 3), o: mische(5) }),
    text: () => 'Ein Lernender füllt das Schriftfeld aus. Eine Angabe verstösst gegen die Regeln im Tabellenbuch. Welche?',
    asks: (p) => [wahl('Falsch ist', p.o, p.f.t, p.ok.map((x: SfFehler) => [x.t, x.warum] as [string, string]))],
    tipps: () => ['Erforderliche Felder dürfen nicht leer sein.', 'Jedes Feld hat eine Höchstzahl Zeichen: Titel 25, Sachnummer 16, Datum 10.'],
    loesung: (p) => [`Falsch: «${p.f.t}» ${p.f.warum}`, 'Freiwillig sind z. B. zusätzlicher Titel, Änderungsindex, Sprachenzeichen, Blatt-Nummer und Klassifikation.'],
  }),
];

// ================================================================= Massstäbe
const NICHT_GENORMT = ['1 : 3', '1 : 4', '3 : 1', '4 : 1', '1 : 25', '1 : 15', '25 : 1', '15 : 1'];
const M = (z: number, n: number): Massstab => ({ z, n });
/** Massstäbe für Werkstattteile, mit passenden wirklichen Längen in mm. */
const M_TEIL: { m: Massstab; L: () => number }[] = [
  { m: M(10, 1), L: () => rng(2, 24, 0.5) },
  { m: M(5, 1), L: () => rng(4, 48, 1) },
  { m: M(2, 1), L: () => rng(10, 140, 5) },
  { m: M(1, 2), L: () => rng(60, 480, 10) },
  { m: M(1, 5), L: () => rng(150, 1200, 50) },
  { m: M(1, 10), L: () => rng(300, 2400, 100) },
  { m: M(1, 20), L: () => rng(800, 4800, 100) },
];
const mBruch = (m: Massstab) => (m.n === 1 ? String(m.z) : `1/${m.n}`);
const mArt = (m: Massstab) => (m.z > m.n ? 'Vergrösserungsmassstab' : m.z < m.n ? 'Verkleinerungsmassstab' : 'natürlicher Massstab');
/** Leiter für «passt es aufs Blatt?», vom grössten zum kleinsten. */
const LEITER: Massstab[] = [M(5, 1), M(2, 1), M(1, 1), M(1, 2), M(1, 5), M(1, 10), M(1, 20), M(1, 50)];

const MASSSTAB: Task[] = [
  task({
    id: 'zg16', karte: 'massstab', stufe: 1, familie: 'begruenden', src: 'nach Normen-Auszug Tab. 44/2, Tabellenbuch S. 65',
    title: 'Genormte Massstäbe',
    gen: () => { const ja = pick(MASSSTAEBE.filter((m) => m.z !== m.n)); const L = mText(ja).length; const nein = [...NICHT_GENORMT].sort((x, y) => Math.abs(x.length - L) - Math.abs(y.length - L) + (Math.random() - 0.5) * 1.5).slice(0, 3); return { ja, nein, art: pick(MASSSTAEBE), o: reihen(2) }; },
    text: () => 'Zwei Fragen zu den genormten Massstäben.',
    asks: (p) => [
      wahl('a) Welcher Massstab ist genormt?', p.o[0], mText(p.ja), p.nein.map((x: string) => [x, `${x} steht nicht in der Tabelle der genormten Massstäbe.`] as [string, string])),
      wahl(`b) Was für ein Massstab ist ${mText(p.art)}?`, p.o[1], mArt(p.art), ['Vergrösserungsmassstab', 'Verkleinerungsmassstab', 'natürlicher Massstab']
        .filter((x) => x !== mArt(p.art)).map((x) => [x, `Bei ${mText(p.art)} ist die Zeichnung ${p.art.z > p.art.n ? 'grösser als' : p.art.z < p.art.n ? 'kleiner als' : 'gleich gross wie'} das Teil.`] as [string, string])),
    ],
    tipps: () => ['Genormt sind nur Stufen mit 1, 2 und 5 (und mal 10, 100 …).', 'Massstab = Zeichnung : Teil. Steht vorne die grössere Zahl, ist die Zeichnung grösser.'],
    loesung: (p) => [
      `a) ${mText(p.ja)} ist genormt. Vergrösserungen: 50 : 1, 20 : 1, 10 : 1, 5 : 1, 2 : 1. Natürliche Grösse 1 : 1. Verkleinerungen: 1 : 2, 1 : 5, 1 : 10, 1 : 20, 1 : 50, 1 : 100, 1 : 200, 1 : 500, 1 : 1000. Das Tabellenbuch nennt zusätzlich 1 : 2000, 1 : 5000 und 1 : 10 000.`,
      `b) ${mText(p.art)} ist ein ${mArt(p.art)}.`,
      'Für besondere Anwendungen darf man die Massstäbe mit ganzzahligen Vielfachen von 10 erweitern (Tabellenbuch S. 65).',
    ],
  }),

  task({
    id: 'zg17', karte: 'massstab', stufe: 1, familie: 'rechnen', src: 'nach Normen-Auszug Tab. 44/2',
    title: 'Länge auf dem Blatt',
    gen: erst({ m: M(1, 2), L: 240 }, () => { const t = pick(M_TEIL); return { m: t.m, L: t.L() }; }),
    draw: (p) => massstabBild({ m: p.m, L: p.L, frage: 'blatt' }),
    text: (p) => `Ein Teil ist ${mm(p.L)} lang. Du zeichnest es im Massstab <b>${mText(p.m)}</b>. Wie lang wird die Linie auf dem Blatt?`,
    asks: (p) => [{ k: 'l_Z', unit: 'mm', v: p.L * mWert(p.m), d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.L / mWert(p.m), msg: `Falsch herum gerechnet. Bei ${mText(p.m)} ist die Zeichnung ${p.m.z > 1 ? `${p.m.z}-mal grösser` : `${p.m.n}-mal kleiner`} als das Teil.` }],
    tipps: () => ['Massstab = Länge auf der Zeichnung : wirkliche Länge.', 'Bei 1 : n teilst du durch n. Bei n : 1 nimmst du mal n.'],
    loesung: (p) => [
      'l_Z = l_W · M',
      `M = ${mText(p.m)} = ${mBruch(p.m)}`,
      `l_Z = ${mm(p.L)} · ${mBruch(p.m)} = <b>${mm(p.L * mWert(p.m))}</b>`,
      `Die Masszahl auf der Zeichnung bleibt ${fmt(p.L)}: Sie zeigt immer das wirkliche Mass.`,
    ],
  }),

  task({
    id: 'zg18', karte: 'massstab', stufe: 2, familie: 'umgekehrt', src: 'nach Normen-Auszug Tab. 44/2',
    title: 'Wirkliche Länge aus der Zeichnung',
    gen: erst({ m: M(1, 5), lz: 84 }, () => ({ m: pick(M_TEIL).m, lz: rng(20, 240, 2) })),
    draw: (p) => massstabBild({ m: p.m, L: p.lz / mWert(p.m), frage: 'teil' }),
    text: (p) => `Auf einer Zeichnung im Massstab <b>${mText(p.m)}</b> misst du eine Kante mit dem Lineal: ${mm(p.lz)}. Die Masszahl fehlt. Wie lang ist die Kante am Teil wirklich?`,
    asks: (p) => [{ k: 'l_W', unit: 'mm', v: p.lz / mWert(p.m), d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.lz * mWert(p.m), msg: 'Falsch herum gerechnet. Du suchst das Teil, nicht die Zeichnung: durch M teilen.' }],
    tipps: () => ['Umstellen: l_W = l_Z : M.', 'Bei 1 : 5 ist das Teil 5-mal so gross wie die Zeichnung.'],
    loesung: (p) => [
      'l_W = l_Z : M',
      `l_W = ${mm(p.lz)} : ${mBruch(p.m)} = <b>${mm(p.lz / mWert(p.m))}</b>`,
      'Eine fehlende Masszahl darf man nicht einfach herausmessen. Auf der Zeichnung muss jedes nötige Mass stehen (Grundanforderung «vollständig»).',
    ],
  }),

  task({
    id: 'zg19', karte: 'massstab', stufe: 2, familie: 'begruenden', src: 'nach Normen-Auszug 2.5.1.1 (Fertigmasse) und Tab. 44/2',
    title: 'Welche Masszahl schreibst du?',
    gen: erst({ m: M(5, 1), L: 4 }, () => { const t = pick(M_TEIL.slice(0, 3)); return { m: t.m, L: Math.max(2, Math.round(t.L() / 2)) }; }),
    text: (p) => `Ein Zapfen ist ${mm(p.L)} lang. Du zeichnest ihn im Massstab <b>${mText(p.m)}</b>.`,
    asks: (p) => [{ k: 'a) Länge auf dem Blatt', unit: 'mm', v: p.L * mWert(p.m), d: 2 }, { k: 'b) Masszahl', unit: 'mm', v: p.L, d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.L / mWert(p.m), msg: 'Bei einer Vergrösserung wird die Zeichnung grösser: mal M.' },
      { ask: 1, v: p.L * mWert(p.m), msg: 'Das ist die Länge auf dem Blatt. Die Masszahl ist immer das wirkliche Mass.' },
    ],
    tipps: () => ['Zeichnungen enthalten in der Regel Fertigmasse: die Masse des fertigen Teils.', 'Der Massstab ändert nur die Grösse der Zeichnung, nicht die Zahlen.'],
    loesung: (p) => [
      'l_Z = l_W · M',
      `a) ${mm(p.L)} · ${mBruch(p.m)} = <b>${mm(p.L * mWert(p.m))}</b> auf dem Blatt.`,
      `b) Masszahl: <b>${fmt(p.L, 2)}</b>. Die Masszahl ist das wirkliche Mass (Fertigmass), egal in welchem Massstab.`,
    ],
  }),

  task({
    id: 'zg20', karte: 'massstab', stufe: 3, familie: 'kette', src: 'kreativ, nach Normen-Auszug Tab. 44/1 und Tab. 44/2',
    title: 'Kombiniert: Passt die Ansicht aufs Blatt?',
    gen: () => {
      const f = pick(['A4', 'A3', 'A2'] as const), i = pick([1, 2, 3, 4, 5, 6]);
      const W = FORMATE[f].zl!, m = LEITER[i], gr = LEITER[i - 1];
      // Länge so wählen, dass m passt und der nächstgrössere Massstab nicht mehr
      const lo = W / mWert(gr), hi = W / mWert(m), st = hi > 1000 ? 50 : hi > 200 ? 10 : 2;
      const L = rng(Math.ceil((lo + 0.04 * (hi - lo)) / st) * st, Math.floor((hi - 0.04 * (hi - lo)) / st) * st, st);
      return { f, i, L, H: Math.round((L * 0.4) / st) * st, o: mische(5) };
    },
    text: (p) => `Eine Ansicht ist ${mm(p.L)} lang und ${mm(p.H)} hoch. Sie soll auf ein Blatt <b>${p.f} quer</b> (Zeichenfläche ${FORMATE[p.f as FormatId].zl} × ${FORMATE[p.f as FormatId].zk} mm). Platz für Masse und Schriftfeld vergessen wir hier. Welchen genormten Massstab wählst du?`,
    asks: (p) => {
      const W = FORMATE[p.f as FormatId].zl!, m = LEITER[p.i];
      const opts = LEITER.slice(Math.max(0, p.i - 2), Math.min(LEITER.length, p.i + 3)).filter((x) => x !== m);
      return [
        wahl('a) grösster Massstab, der passt', p.o, mText(m), opts.map((x) => [mText(x), x.z / x.n > mWert(m)
          ? `Zu gross: ${mm(p.L)} · ${mBruch(x)} = ${mm(p.L * mWert(x))}. Das ist mehr als ${W} mm.`
          : `Passt, ist aber kleiner als nötig. Ein zu kleiner Massstab bedeutet mehr Zeit für Kleinarbeit und Details.`] as [string, string])),
        { k: 'b) Länge der Ansicht auf dem Blatt', unit: 'mm', v: p.L * mWert(m), d: 1 },
      ] as Ask[];
    },
    tipps: () => ['Rechne für jeden Massstab: Länge · M. Passt das in die Breite der Zeichenfläche?', 'Nimm den grössten Massstab, der noch passt. Die Höhe passt hier immer.'],
    loesung: (p) => {
      const W = FORMATE[p.f as FormatId].zl!, m = LEITER[p.i], gr = LEITER[p.i - 1];
      return [
        'l_Z = l_W · M',
        `Mit ${mText(gr)}: ${mm(p.L)} · ${mBruch(gr)} = ${mm(p.L * mWert(gr))}. Das ist mehr als ${W} mm, passt nicht.`,
        `Mit ${mText(m)}: ${mm(p.L)} · ${mBruch(m)} = <b>${mm(p.L * mWert(m))}</b>. Das passt. Höhe: ${mm(p.H * mWert(m))}.`,
        'Ein zu grosser Massstab kostet Papier und Repro. Ein zu kleiner Massstab kostet Zeit für Kleinarbeit und Details (Normen-Auszug S. 44).',
      ];
    },
  }),

  task({
    id: 'zg21', karte: 'massstab', stufe: 2, familie: 'begruenden', src: 'nach Normen-Auszug 2.3.5 (S. 44)',
    title: 'Massstab zu gross oder zu klein',
    gen: () => ({ o: reihen(2) }),
    text: () => 'Den Massstab wählt man passend zum Teil. Was passiert, wenn er nicht passt?',
    asks: (p) => [
      wahl('a) Der Massstab ist zu gross gewählt. Folge?', p.o[0], 'höhere Papier- und Reprokosten', [
        ['mehr Zeitaufwand für Kleinarbeit', 'Das ist die Folge eines zu kleinen Massstabs.'],
        ['grössere Masszahlen', 'Die Masszahlen sind immer die wirklichen Masse. Der Massstab ändert sie nicht.'],
        ['eine kleinere Schrifthöhe', 'Die Schrifthöhe hängt nicht vom Massstab ab. Sie ist mindestens 3,5 mm.'],
      ]),
      wahl('b) Der Massstab ist zu klein gewählt. Folge?', p.o[1], 'mehr Zeitaufwand für Kleinarbeit', [
        ['höhere Papier- und Reprokosten', 'Das ist die Folge eines zu grossen Massstabs.'],
        ['kleinere Masszahlen', 'Die Masszahlen sind immer die wirklichen Masse.'],
        ['breitere Linien auf dem Blatt', 'Die Linienbreite wählt man nach der Liniengruppe, nicht nach dem Fehler im Massstab.'],
      ]),
    ],
    tipps: () => ['Zu gross: grosses Blatt. Zu klein: Details sind winzig.', 'Kleine Details zeichnet man dann zusätzlich vergrössert heraus.'],
    loesung: () => [
      'a) Zu grosser Massstab: höhere Papier- und Reprokosten.',
      'b) Zu kleiner Massstab: mehr Zeitaufwand für Kleinarbeit und für das Herauszeichnen von Details in grösserem Massstab.',
    ],
  }),
];

// ================================================================= Linien
/** Anwendung → Linie (Tabellenbuch S. 68, Normen-Auszug Tab. 40/1). nah: eigene Liste, wenn eine Standard-Verwandte auch passen könnte. */
const ANW: { a: string; l: LinieId; nah?: LinieId[] }[] = [
  { a: 'sichtbare Kanten', l: '01.2' },
  { a: 'verdeckte Kanten', l: '02.1' },
  { a: 'Mittellinien', l: '04.1' },
  { a: 'Masslinien', l: '01.1' },
  { a: 'Schraffuren', l: '01.1' },
  { a: 'Lochkreise', l: '04.1' },
  { a: 'Teilkreise bei Verzahnungen', l: '04.1' },
  { a: 'Gewindegrund', l: '01.1' },
  { a: 'Gewindespitzen', l: '01.2' },
  { a: 'Umrisse benachbarter Teile', l: '05.1' },
  { a: 'Endstellungen beweglicher Teile', l: '05.1' },
  { a: 'Kennzeichnung von Schnittebenen', l: '04.2', nah: ['04.1', '02.2', '05.1'] },
  { a: 'Hinweis- und Bezugslinien', l: '01.1' },
  { a: 'Schwerlinien', l: '05.1' },
  { a: 'Symmetrielinien', l: '04.1' },
  { a: 'verdeckte Umrisse', l: '02.1' },
  { a: 'Lichtkanten bei Durchdringungen', l: '01.1' },
  { a: 'Bereiche, in denen Wärmebehandlung nicht zulässig ist', l: 'punkt' },
];
/** Diese Anwendungen dürfen nicht als falsche Antwort bei dieser Linie stehen (sie passen teilweise auch). */
const ANW_TEILWEISE: Partial<Record<LinieId, string[]>> = {
  '01.1': ['Mittellinien', 'Symmetrielinien'], // kurze Mittellinien schmal voll
  '01.2': ['Kennzeichnung von Schnittebenen'], // Schnittpfeillinien sind breit voll
};
const ANW_LINIEN: LinieId[] = ['01.1', '01.2', '02.1', '04.1', '04.2', '05.1'];

/** Bauteilbild: Nummer → Linie. */
const BAU_NR: Record<number, { was: string; l: LinieId }> = {
  1: { was: 'Umriss des Lagerbocks', l: '01.2' }, 2: { was: 'verdeckte Bohrung', l: '02.1' }, 3: { was: 'Mittellinie der Lagerbohrung', l: '04.1' },
  4: { was: 'Masslinie', l: '01.1' }, 5: { was: 'Maschinentisch (Nachbarteil)', l: '05.1' }, 6: { was: 'Grenze des Teilschnitts', l: 'freihand' }, 7: { was: 'Schraffur', l: '01.1' },
};

const ENDE_TEXT: Record<Ende, string> = { punkt: 'mit einem Punkt', pfeil: 'mit einem Pfeil', ohne: 'ohne Punkt und Pfeil' };
const ENDE_SOLL: Record<1 | 2 | 3, { ende: Ende; wo: string }> = {
  1: { ende: 'punkt', wo: 'innerhalb der Umrisslinie (in der Fläche)' },
  2: { ende: 'pfeil', wo: 'an der Umrisslinie' },
  3: { ende: 'ohne', wo: 'an der Masslinie' },
};
const NR_VON: Record<Ende, 1 | 2 | 3> = { punkt: 1, pfeil: 2, ohne: 3 };
const RANG_KURZ = ['die sichtbare Kante', 'die verdeckte Kante', 'die Schnittebene', 'die Mittellinie', 'die Schwerpunktlinie', 'die Hilfslinie'];

const LINIEN_A: Task[] = [
  task({
    id: 'zg22', karte: 'linien', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 68',
    title: 'Linienarten erkennen',
    gen: () => {
      const ids = ['01.1', '01.2', ...ziehe(['02.1', '04.1', '04.2', '05.1', 'freihand', 'zickzack', 'punkt'] as LinieId[], 3)];
      const ord = mische(5).map((i) => ids[i] as LinieId);
      return { ids: ord, q: ziehe([0, 1, 2, 3, 4], 2), o: reihen(2) };
    },
    draw: (p) => linienTafel({ ids: p.ids, namen: false, nummern: true }),
    text: () => 'Das Bild zeigt fünf Linienarten, vergrössert. Wie heissen die Linien?',
    asks: (p) => p.q.map((i: number, j: number) => linienWahl(`${'ab'[j]}) Linie ${i + 1}`, p.o[j], p.ids[i])),
    tipps: () => ['Zuerst: voll, Strich, Strich-Punkt oder Strich-Zweipunkt?', 'Dann: breit oder schmal? Vergleiche mit den anderen Linien im Bild.', 'Eine gewellte Linie ist die Freihandlinie, eine mit Zacken die Zickzacklinie, eine aus Punkten die Punktlinie.'],
    loesung: (p) => p.q.map((i: number, j: number) => `${'ab'[j]}) Linie ${i + 1}: ${LN(p.ids[i])} (${LINIEN[p.ids[i] as LinieId].nr}), z. B. für ${LINIEN[p.ids[i] as LinieId].anw[0]}.`),
  }),

  task({
    id: 'zg23', karte: 'linien', stufe: 1, familie: 'begruenden', src: 'nach Tabellenbuch S. 68, Normen-Auszug Tab. 40/1',
    title: 'Welche Linie für …?',
    gen: () => {
      const r: typeof ANW = [];
      for (const i of mische(ANW.length)) if (r.length < 3 && !r.some((x) => x.l === ANW[i].l)) r.push(ANW[i]);
      return { w: r, o: reihen(3) };
    },
    text: () => 'Mit welcher Linie zeichnest du …',
    asks: (p) => p.w.map((x: (typeof ANW)[number], j: number) => linienWahl(`${'abc'[j]}) ${x.a}?`, p.o[j], x.l, x.nah)),
    tipps: () => ['Was man sieht: breite Volllinie. Was verdeckt ist: Strichlinie.', 'Mitten und Kreise durch Mitten: schmale Strichpunktlinie. Nachbarteile und Endlagen: Strich-Zweipunktlinie.', 'Alles zum Bemassen und Beschriften: schmale Volllinie.'],
    loesung: (p) => p.w.map((x: (typeof ANW)[number], j: number) => `${'abc'[j]}) ${x.a}: ${LN(x.l)} (${LINIEN[x.l].nr}).`),
  }),

  task({
    id: 'zg24', karte: 'linien', stufe: 2, familie: 'umgekehrt', src: 'nach Tabellenbuch S. 68',
    title: 'Wofür ist diese Linie?',
    gen: () => {
      const l = pick(ANW_LINIEN);
      const richtig = pick(ANW.filter((x) => x.l === l));
      const sperre = ANW_TEILWEISE[l] ?? [];
      const nah = LINIE_NAH[l];
      const kand = ANW.filter((x) => x.l !== l && !sperre.includes(x.a)).sort((a, b) => (nah.includes(a.l) ? 0 : 1) - (nah.includes(b.l) ? 0 : 1) || Math.random() - 0.5);
      const falsch: typeof ANW = [];
      for (const k of kand) if (falsch.length < 3 && !falsch.some((f) => f.l === k.l)) falsch.push(k);
      return { l, r: richtig, f: falsch, o: mische(5) };
    },
    text: (p) => `Wofür nimmst du die <b>${LN(p.l)}</b> (${LINIEN[p.l as LinieId].nr})?`,
    asks: (p) => [wahl('Anwendung', p.o, p.r.a, p.f.map((x: (typeof ANW)[number]) => [x.a, `${x.a}: ${LN(x.l)} (${LINIEN[x.l].nr}).`] as [string, string]))],
    tipps: () => ['Breit = was man sieht. Schmal = Hilfslinien, Mitten, Verdecktes.', 'Strich-Punkt = Mitten und Kreise. Strich-Zweipunkt = Nachbarteile und Endlagen.'],
    loesung: (p) => [`${LN(p.l)} (${LINIEN[p.l as LinieId].nr}): ${LINIEN[p.l as LinieId].anw.slice(0, 4).join(', ')}.`, `Richtig ist also «${p.r.a}».`],
  }),

  task({
    id: 'zg25', karte: 'linien', stufe: 1, familie: 'rechnen', src: 'nach Normen-Auszug Tab. 40/1',
    title: 'Linienbreiten nach Format',
    gen: erst({ n: 3 }, () => ({ n: pick([0, 1, 2, 3, 4]) })),
    text: (p) => `Du zeichnest auf ein Blatt <b>A${p.n}</b>. Welche Linienbreiten nimmst du nach Normen-Auszug?`,
    asks: (p) => {
      const g = formatGruppe(FMT_A(p.n));
      return [{ k: 'a) breite Linie', unit: 'mm', v: BREITE.breit[g], tol: 0.01, d: 2 }, { k: 'b) schmale Linie', unit: 'mm', v: BREITE.schmal[g], tol: 0.01, d: 2 }];
    },
    fehler: (p) => {
      const g = formatGruppe(FMT_A(p.n)), a = g === 'gross' ? 'klein' : 'gross';
      const andere = a === 'gross' ? 'A1 und A0' : 'A4, A3 und A2';
      return [
        { ask: 0, v: BREITE.breit[a], msg: `Das gilt für ${andere}.` },
        { ask: 0, v: BREITE.schmal[g], msg: 'Das ist die schmale Linie.' },
        { ask: 1, v: BREITE.schmal[a], msg: `Das gilt für ${andere}.` },
        { ask: 1, v: BREITE.breit[g], msg: 'Das ist die breite Linie.' },
      ];
    },
    tipps: () => ['Zwei Gruppen: A4, A3, A2 und A1, A0.', 'Kleine Formate: 0,5 und 0,25 mm. Grosse Formate: 0,7 und 0,35 mm.', 'Die schmale Linie ist halb so breit wie die breite.'],
    loesung: (p) => {
      const f = FMT_A(p.n), g = formatGruppe(f);
      return [
        `A${p.n} gehört zur Gruppe ${gruppenText(f)}: breit <b>${fmt(BREITE.breit[g], 2)} mm</b>, schmal <b>${fmt(BREITE.schmal[g], 2)} mm</b>.`,
        'd_schmal = d_breit : 2',
        'Pro Zeichnung nimmt man in der Regel nur zwei Linienbreiten.',
      ];
    },
  }),

  task({
    id: 'zg26', karte: 'linien', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 69 (Liniengruppen)',
    title: 'Liniengruppe',
    gen: erst({ i: 2 }, () => ({ i: pick([0, 1, 2, 3, 4, 5, 6]) })),
    text: (p) => `Die Zeichnung hat die Liniengruppe <b>${fmt(LINIENGRUPPEN[p.i].g, 2)}</b>: Die breiten Linien sind ${mm(LINIENGRUPPEN[p.i].breit)} breit. Wie breit sind die anderen Linien nach Tabellenbuch?`,
    asks: (p) => [
      { k: 'a) schmale Linien', unit: 'mm', v: LINIENGRUPPEN[p.i].schmal, tol: 0.04, d: 2 },
      { k: 'b) Mass- und Toleranzangaben, grafische Sinnbilder', unit: 'mm', v: LINIENGRUPPEN[p.i].mass, tol: 0.04, d: 2 },
    ],
    fehler: (p) => [
      { ask: 0, v: LINIENGRUPPEN[p.i].mass, msg: 'Das ist die Breite für Mass- und Toleranzangaben und Sinnbilder.' },
      { ask: 1, v: LINIENGRUPPEN[p.i].schmal, msg: 'Das ist die schmale Linie. Für Mass- und Toleranzangaben ist sie eine Stufe breiter.' },
    ],
    tipps: () => ['Breit und schmal stehen im Verhältnis 2 : 1.', 'Die Gruppen sind im Verhältnis 1 : √2 (≈ 1,4) gestuft.', 'Für Mass- und Toleranzangaben nimmt man die schmale Linie der nächstgrösseren Gruppe.'],
    loesung: (p) => {
      const G = LINIENGRUPPEN[p.i];
      return [
        'd_schmal = d_breit : 2',
        `a) ${mm(G.breit)} : 2 ≈ <b>${mm(G.schmal)}</b> (Tabellenwert).`,
        `b) Mass- und Toleranzangaben, Sinnbilder: <b>${mm(G.mass)}</b> (Tabellenbuch S. 69). Das ist etwa d_breit : √2.`,
      ];
    },
  }),

  task({
    id: 'zg27', karte: 'linien', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 68 (Linienelemente)',
    title: 'Wie lang sind Strich und Lücke?',
    gen: erst({ d: 0.35 }, () => ({ d: pick([0.25, 0.35, 0.5]) })),
    draw: () => linienTafel({ ids: ['02.1', '04.1'] }),
    text: (p) => `Die schmalen Linien sind d = ${mm(p.d)} breit. Wie lang sind …`,
    asks: (p) => [
      { k: 'a) einen Strich der Strichlinie', unit: 'mm', v: ELEMENT.strich * p.d, d: 2 },
      { k: 'b) eine Lücke', unit: 'mm', v: ELEMENT.luecke * p.d, d: 2 },
      { k: 'c) einen langen Strich der Strichpunktlinie', unit: 'mm', v: ELEMENT.langerStrich * p.d, d: 2 },
    ],
    fehler: (p) => [
      { ask: 0, v: ELEMENT.langerStrich * p.d, msg: 'Das ist der lange Strich der Strichpunktlinie.' },
      { ask: 2, v: ELEMENT.strich * p.d, msg: 'Das ist der Strich der Strichlinie. Der lange Strich ist doppelt so lang.' },
    ],
    tipps: () => ['Alle Längen sind Vielfache der Linienbreite d.', 'Strich 12 · d, Lücke 3 · d, langer Strich 24 · d, Punkt kürzer als 0,5 · d.'],
    loesung: (p) => [
      `a) Strich = 12 · ${fmt(p.d, 2)} mm = <b>${mm(ELEMENT.strich * p.d)}</b>`,
      `b) Lücke = 3 · ${fmt(p.d, 2)} mm = <b>${mm(ELEMENT.luecke * p.d)}</b>`,
      `c) langer Strich = 24 · ${fmt(p.d, 2)} mm = <b>${mm(ELEMENT.langerStrich * p.d)}</b>`,
      'Das Bild zeigt die Linien vergrössert, genau in diesen Verhältnissen.',
    ],
  }),

  task({
    id: 'zg28', karte: 'linien', stufe: 3, familie: 'kette', src: 'kreativ, nach Normen-Auszug Tab. 40/1 und S. 40',
    title: 'Kombiniert: Abstand paralleler Linien',
    gen: () => ({ n: pick([0, 1, 2, 3, 4]), breit: pick([true, false]) }),
    text: (p) => `Auf einem Blatt <b>A${p.n}</b> zeichnest du zwei parallele ${p.breit ? 'sichtbare Kanten (breite Volllinien)' : 'Schraffurlinien (schmale Volllinien)'}. Welchen Abstand müssen sie mindestens haben?`,
    asks: (p) => {
      const d = p.breit ? BREITE.breit[formatGruppe(FMT_A(p.n))] : BREITE.schmal[formatGruppe(FMT_A(p.n))];
      return [{ k: 'a) Linienbreite d', unit: 'mm', v: d, tol: 0.01, d: 2 }, { k: 'b) kleinster Linienabstand', unit: 'mm', v: Math.max(ABSTAND_FAKTOR * d, ABSTAND_MIN), tol: 0.01, d: 2 }];
    },
    fehler: (p) => {
      const d = p.breit ? BREITE.breit[formatGruppe(FMT_A(p.n))] : BREITE.schmal[formatGruppe(FMT_A(p.n))];
      const r: Fehler[] = [{ ask: 1, v: d, msg: 'Das ist nur die Linienbreite. Der Abstand ist mindestens 2 · d.' }];
      if (ABSTAND_FAKTOR * d < ABSTAND_MIN) r.push({ ask: 1, v: ABSTAND_FAKTOR * d, msg: '2 · d stimmt im Prinzip. Aber der Abstand ist mindestens 0,7 mm.' });
      return r;
    },
    tipps: () => ['Zuerst die Linienbreite für dieses Format (Tab. 40/1).', 'Abstand = 2 · Linienbreite, aber mindestens 0,7 mm.'],
    loesung: (p) => {
      const f = FMT_A(p.n), d = p.breit ? BREITE.breit[formatGruppe(f)] : BREITE.schmal[formatGruppe(f)];
      const a = Math.max(ABSTAND_FAKTOR * d, ABSTAND_MIN);
      return [
        `a) A${p.n} (${gruppenText(f)}): ${p.breit ? 'breite' : 'schmale'} Linie <b>${mm(d)}</b>.`,
        'a_min = 2 · d',
        `b) 2 · ${mm(d)} = ${mm(2 * d)}${2 * d < ABSTAND_MIN ? ' ist kleiner als 0,7 mm. Also gilt' : '. Das ist mindestens 0,7 mm. Also'} <b>${mm(a)}</b>.`,
        'Grund: Bei Mikrofilm und Kopien sollen Linien nicht zusammenlaufen.',
      ];
    },
  }),

  task({
    id: 'zg29', karte: 'linien', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 68 (eigenes Bauteil)',
    title: 'Linien am Lagerbock',
    gen: () => ({ q: ziehe([1, 2, 3, 4, 5, 6, 7], 3).sort((a, b) => a - b), o: reihen(3) }),
    draw: () => bauteil({ nummern: true, mitFreihand: true }),
    text: () => 'Ein Lagerbock steht auf dem Maschinentisch. Links ist er im Teilschnitt gezeichnet. Mit welcher Linie ist das Element gezeichnet?',
    asks: (p) => p.q.map((n: number, j: number) => linienWahl(`${'abc'[j]}) ${n}: ${BAU_NR[n].was}`, p.o[j], BAU_NR[n].l)),
    tipps: () => ['Was man am Lagerbock sieht, ist breit.', 'Hinter der Fläche liegt die rechte Bohrung: verdeckt.', 'Der Tisch gehört nicht zum Teil: Nachbarteil.'],
    loesung: (p) => p.q.map((n: number, j: number) => `${'abc'[j]}) ${n} ${BAU_NR[n].was}: ${LN(BAU_NR[n].l)} (${LINIEN[BAU_NR[n].l].nr}).`),
  }),

  task({
    id: 'zg30', karte: 'linien', stufe: 3, familie: 'fehler', src: 'kreativ, nach Tabellenbuch S. 68 (eigenes Bauteil)',
    title: 'Fehler finden: Lagerbock',
    gen: () => ({ f: pick(BAU_REIHE), o: reihen(2) }),
    draw: (p) => bauteil({ nummern: true, fehler: p.f }),
    text: () => 'In dieser Zeichnung ist genau ein Element mit der falschen Linie gezeichnet.',
    asks: (p) => {
      const nr = BAU_REIHE.indexOf(p.f) + 1;
      return [
        wahl('a) Falsch gezeichnet ist', p.o[0], `${nr}: ${BAU_TEIL[p.f].was}`, BAU_REIHE.filter((x) => x !== p.f).map((x) => [`${BAU_REIHE.indexOf(x) + 1}: ${BAU_TEIL[x].was}`, `Das ist richtig gezeichnet: ${LN(BAU_TEIL[x].l)}.`] as [string, string])),
        linienWahl('b) Mit welcher Linie wäre es richtig?', p.o[1], BAU_TEIL[p.f].l),
      ];
    },
    tipps: () => ['Prüfe jede Nummer: Welche Linie gehört dahin, welche ist gezeichnet?', 'Achte auf breit und schmal, auf Striche und Punkte.'],
    loesung: (p) => [`a) ${BAU_REIHE.indexOf(p.f) + 1}: ${BAU_TEIL[p.f].was} ist als ${LN(BAU_TEIL[p.f].falsch)} gezeichnet.`, `b) Richtig: ${LN(BAU_TEIL[p.f].l)} (${LINIEN[BAU_TEIL[p.f].l].nr}).`],
    loesungsbild: () => bauteil({ nummern: true }),
  }),

  task({
    id: 'zg31', karte: 'linien', stufe: 2, familie: 'begruenden', src: 'nach Normen-Auszug S. 41 (Rangordnung)',
    title: 'Zwei Linien fallen zusammen',
    gen: () => {
      const paar = () => { const [a, b] = ziehe([0, 1, 2, 3, 4, 5], 2); return a < b ? [a, b] : [b, a]; };
      const p1 = paar(); let p2 = paar();
      while (p2[0] === p1[0] && p2[1] === p1[1]) p2 = paar();
      // Reihenfolge im Fragetext zufällig, sonst wäre die zuerst genannte Linie immer richtig
      return { p1, p2, o: reihen(2), dreh: [pick([true, false]), pick([true, false])] };
    },
    text: () => 'Überdecken sich zwei Linien verschiedener Art, zeichnet man nur eine. Welche?',
    asks: (p) => [p.p1, p.p2].map(([a, b]: number[], j: number) =>
      wahl(`${'ab'[j]}) «${RANG[p.dreh[j] ? b : a].was}» und «${RANG[p.dreh[j] ? a : b].was}»`, p.o[j], RANG_KURZ[a], [
        [RANG_KURZ[b], `Diese Linie hat in der Rangordnung Platz ${b + 1}, die andere Platz ${a + 1}.`],
        ['beide leicht versetzt', 'Man versetzt nichts. Es gilt die Rangordnung.'],
      ])),
    tipps: () => ['Rangordnung: sichtbar, verdeckt, Schnittebene, Mittellinie, Schwerpunktlinie, Hilfslinie.', 'Was man sieht, gewinnt immer.'],
    loesung: (p) => [
      ...[p.p1, p.p2].map(([a, b]: number[], j: number) => `${'ab'[j]}) Man zeichnet ${RANG_KURZ[a]} (Platz ${a + 1}), nicht ${RANG_KURZ[b]} (Platz ${b + 1}).`),
      'Rangordnung: 1 sichtbare Kanten (A, 01.2), 2 verdeckte Kanten (F, 02.1), 3 Schnittebenen (H, 04.2), 4 Mittel- und Symmetrielinien (G, 04.1), 5 Schwerpunktlinien (J, 05.1), 6 Hilfslinien (B, 01.1).',
    ],
  }),

  task({
    id: 'zg32', karte: 'linien', stufe: 1, familie: 'bild', src: 'nach Normen-Auszug S. 41 (Hinweislinien)',
    title: 'Hinweislinien begrenzen',
    gen: () => ({ o: reihen(3) }),
    draw: () => hinweisBild({ leer: true }),
    text: () => 'Drei Hinweislinien mit Bezugslinie. Die Enden fehlen noch. Wie begrenzt du sie?',
    asks: (p) => ([1, 2, 3] as const).map((n, j) =>
      wahl(`${'abc'[j]}) Linie ${n} endet ${ENDE_SOLL[n].wo}`, p.o[j], ENDE_TEXT[ENDE_SOLL[n].ende],
        (['punkt', 'pfeil', 'ohne'] as Ende[]).filter((e) => e !== ENDE_SOLL[n].ende).map((e) => [ENDE_TEXT[e], `${ENDE_TEXT[e][0].toUpperCase()}${ENDE_TEXT[e].slice(1)} endet eine Hinweislinie ${ENDE_SOLL[NR_VON[e]].wo}.`] as [string, string]))),
    tipps: () => ['Wo endet die Linie: in der Fläche, an der Umrisslinie oder an einer Masslinie?', 'In der Fläche: Punkt. Am Umriss: Pfeil. An der Masslinie: nichts.'],
    loesung: () => ['a) Linie 1 endet in der Fläche: mit einem Punkt.', 'b) Linie 2 endet an der Umrisslinie: mit einem Pfeil.', 'c) Linie 3 endet an der Masslinie: ohne Punkt und Pfeil.', 'Auf der Bezugslinie steht die Anforderung. Sie gilt nur für das bezeichnete Element.'],
    loesungsbild: () => hinweisBild(),
  }),

  task({
    id: 'zg33', karte: 'linien', stufe: 2, familie: 'fehler', src: 'nach Normen-Auszug S. 41 (Hinweislinien)',
    title: 'Fehler finden: Hinweislinien',
    gen: () => {
      const nr = pick([1, 2, 3] as const);
      return { nr, ende: pick((['punkt', 'pfeil', 'ohne'] as Ende[]).filter((e) => e !== ENDE_SOLL[nr].ende)), o: reihen(2) };
    },
    draw: (p) => hinweisBild({ falsch: { nr: p.nr, ende: p.ende } }),
    text: () => 'Eine der drei Hinweislinien ist falsch begrenzt.',
    asks: (p) => [
      wahl('a) Falsch ist', p.o[0], `Hinweislinie ${p.nr}`, ([1, 2, 3] as const).filter((n) => n !== p.nr).map((n) => [`Hinweislinie ${n}`, `Linie ${n} endet ${ENDE_SOLL[n].wo}: ${ENDE_TEXT[ENDE_SOLL[n].ende]}. Das stimmt.`] as [string, string])),
      wahl('b) Wie wäre sie richtig?', p.o[1], ENDE_TEXT[ENDE_SOLL[p.nr].ende], (['punkt', 'pfeil', 'ohne'] as Ende[]).filter((e) => e !== ENDE_SOLL[p.nr].ende).map((e) => [ENDE_TEXT[e], e === p.ende ? 'So ist sie jetzt gezeichnet. Das ist der Fehler.' : `Linie ${p.nr} endet ${ENDE_SOLL[p.nr].wo}.`] as [string, string])),
    ],
    tipps: () => ['Wo endet jede Linie: in der Fläche, am Umriss oder an der Masslinie?', 'Punkt, Pfeil oder nichts.'],
    loesung: (p) => [`a) Hinweislinie ${p.nr} endet ${ENDE_SOLL[p.nr].wo}. Gezeichnet ist sie ${ENDE_TEXT[p.ende]}.`, `b) Richtig: ${ENDE_TEXT[ENDE_SOLL[p.nr].ende]}.`],
    loesungsbild: () => hinweisBild(),
  }),
];

// ================================================================= Normschrift
const GR_TECHNIK: { g: string; nah: string[] }[] = [
  { g: 'α', nah: ['Lambda', 'Delta', 'Omega'] }, { g: 'β', nah: ['Theta', 'Zeta', 'Rho'] }, { g: 'γ', nah: ['Ypsilon', 'Lambda', 'Tau'] },
  { g: 'δ', nah: ['Theta', 'Sigma', 'Zeta'] }, { g: 'ε', nah: ['Eta', 'Zeta', 'Sigma'] }, { g: 'η', nah: ['Nü', 'Mü', 'Epsilon'] },
  { g: 'λ', nah: ['Gamma', 'Alpha', 'Ypsilon'] }, { g: 'μ', nah: ['Nü', 'Eta', 'Rho'] }, { g: 'ρ', nah: ['Phi', 'Pi', 'Beta'] },
  { g: 'σ', nah: ['Omikron', 'Delta', 'Theta'] }, { g: 'τ', nah: ['Ypsilon', 'Gamma', 'Jota'] }, { g: 'φ', nah: ['Psi', 'Chi', 'Rho'] },
  { g: 'ω', nah: ['Psi', 'Ypsilon', 'Omikron'] }, { g: 'π', nah: ['Phi', 'Tau', 'Ksi'] }, { g: 'Δ', nah: ['Lambda', 'Alpha', 'Omega'] },
  { g: 'Σ', nah: ['Epsilon', 'Ksi', 'Zeta'] },
];
const grName = (g: string) => GRIECHISCH.find((x) => x.g === g || x.k === g)!.name;
const ROEM_BUCH = [1687, 1999, 2017]; // Beispiele Tabellenbuch S. 64

const SCHRIFT: Task[] = [
  task({
    id: 'zg34', karte: 'schrift', stufe: 1, familie: 'begruenden', src: 'nach Normen-Auszug 2.3.3 (S. 42), Tabellenbuch S. 64',
    title: 'Normschrift: die Grundregeln',
    gen: () => ({ o: reihen(2) }),
    text: () => 'In der Klausur schreibst du Namen und Adresse in Normschrift, senkrecht und schräg. Drei Regeln dazu.',
    asks: (p) => [
      wahl('a) Welche Schriftform empfiehlt der Normen-Auszug?', p.o[0], 'Schriftform B, d = h/10', [
        ['Schriftform A, d = h/14', 'Form A ist die schmale Schrift. Empfohlen ist Form B.'],
        ['Schriftform B, d = h/14', 'Bei Form B ist d = h/10. h/14 gehört zu Form A.'],
        ['Schriftform A, d = h/10', 'Bei Form A ist d = h/14.'],
      ]),
      wahl('b) Wie ist die schräge Normschrift geneigt?', p.o[1], '15° nach rechts', [
        ['15° nach links', 'Die Normschrift neigt sich nach rechts.'],
        ['30° nach rechts', 'Die Neigung ist 15° gegen die Senkrechte.'],
        ['45° nach rechts', 'Die Neigung ist 15° gegen die Senkrechte.'],
      ]),
      { k: 'c) kleinste Schrifthöhe h auf Zeichnungen', unit: 'mm', v: H_MIN, tol: 0.001, d: 1 },
    ] as Ask[],
    fehler: () => [
      { ask: 2, v: H_INDEX, msg: '2,5 mm sind nur für besondere Anwendungen erlaubt, z. B. für Indexangaben.' },
      { ask: 2, v: 1.8, msg: '1,8 mm ist die kleinste Höhe der Reihe. Auf Zeichnungen gilt aber mindestens 3,5 mm.' },
    ],
    tipps: () => ['Form B ist die normale Schrift, Form A die schmale.', 'Schräg heisst: 15° gegen die Senkrechte, nach rechts.', 'Die Zeichnung wird oft verkleinert. Darum darf die Schrift nicht zu klein sein.'],
    loesung: () => [
      'a) Schriftform B mit d = h/10 (Form A: d = h/14).',
      'b) Senkrecht oder 15° nach rechts geneigt.',
      `c) Mindestens <b>${fmt(H_MIN, 1)} mm</b>. Für Indexangaben ${fmt(H_INDEX, 1)} mm. Grund: Die Zeichnung wird oft um 1 bis 3 Formatsprünge verkleinert.`,
    ],
  }),

  task({
    id: 'zg35', karte: 'schrift', stufe: 2, familie: 'rechnen', src: 'nach Normen-Auszug Tab. 42/1, Tabellenbuch S. 64',
    title: 'Masse der Normschrift',
    gen: erst({ i: 1 }, () => ({ i: pick([0, 1, 2, 3, 4, 5, 6]) })),
    draw: () => schriftRaster({ masse: true }),
    text: (p) => `Du schreibst in Schriftform B mit der Schrifthöhe h = ${mm(SCHRIFT_B[p.i].h)}. Berechne:`,
    asks: (p) => {
      const S = SCHRIFT_B[p.i];
      return [
        { k: 'a) Linienbreite d', unit: 'mm', v: S.d, d: 2 },
        { k: 'b) Buchstabenabstand a', unit: 'mm', v: S.a, d: 2 },
        { k: 'c) Höhe c der Kleinbuchstaben', unit: 'mm', v: S.c, tol: 0.03, d: 2 },
      ];
    },
    fehler: (p) => {
      const S = SCHRIFT_B[p.i];
      return [
        { ask: 0, v: S.h / SCHRIFT_TEILER.A, msg: 'Das ist Form A (h/14). Für Form B gilt d = h/10.' },
        { ask: 1, v: S.d, msg: 'Das ist der halbierte Abstand (z. B. bei LA). Normal ist a = 2 · d.' },
        { ask: 2, v: S.h / 2, msg: 'Die Kleinbuchstaben sind etwa 0,7 · h hoch, nicht h/2.' },
      ];
    },
    tipps: () => ['Form B: d = h/10.', 'Buchstabenabstand a = 2 · d.', 'Kleinbuchstaben c ≈ 0,7 · h (Tabelle 42/1).'],
    loesung: (p) => {
      const S = SCHRIFT_B[p.i];
      return [
        `a) d = h : 10 = ${mm(S.h)} : 10 = <b>${mm(S.d)}</b>`,
        `b) a = 2 · d = 2 · ${mm(S.d)} = <b>${mm(S.a)}</b>`,
        `c) c ≈ 0,7 · h = 0,7 · ${mm(S.h)} ≈ <b>${mm(S.c)}</b> (Tabelle 42/1)`,
        `Zeilenabstand mindestens ${mm(S.b)} (Tabelle 42/1).`,
      ];
    },
  }),

  task({
    id: 'zg36', karte: 'schrift', stufe: 2, familie: 'umgekehrt', src: 'nach Normen-Auszug 2.3.3, Tabellenbuch S. 64',
    title: 'Schrifthöhe aus der Linienbreite',
    gen: erst({ form: 'B' as 'A' | 'B', d: 0.5 }, () => (Math.random() < 0.6 ? { form: 'B' as const, d: pick([0.25, 0.35, 0.5, 0.7, 1]) } : { form: 'A' as const, d: pick([0.25, 0.5, 1]) })),
    text: (p) => `Eine Schrift in <b>Schriftform ${p.form}</b> hat die Linienbreite d = ${mm(p.d)}. Wie gross ist die Schrifthöhe h?`,
    asks: (p) => [{ k: 'h', unit: 'mm', v: SCHRIFT_TEILER[p.form as 'A' | 'B'] * p.d, d: 2 }],
    fehler: (p) => [{ ask: 0, v: SCHRIFT_TEILER[p.form === 'A' ? 'B' : 'A'] * p.d, msg: `Das wäre Schriftform ${p.form === 'A' ? 'B (d = h/10)' : 'A (d = h/14)'}.` }],
    tipps: () => ['Form B: d = h/10. Form A: d = h/14.', 'Umstellen: h = 10 · d oder h = 14 · d.'],
    loesung: (p) => {
      const t = SCHRIFT_TEILER[p.form as 'A' | 'B'];
      return [`Form ${p.form}: d = h/${t}, also h = ${t} · d.`, `h = ${t} · ${mm(p.d)} = <b>${mm(t * p.d)}</b>. Das ist eine Schrifthöhe aus der Reihe.`];
    },
  }),

  task({
    id: 'zg37', karte: 'schrift', stufe: 3, familie: 'waswaere', src: 'kreativ, nach Normen-Auszug 2.3.3 (Verkleinerung um Formatsprünge)',
    title: 'Was wäre, wenn die Zeichnung verkleinert wird?',
    gen: erst({ von: 1, n: 2, h: 5, o: reihen(1) }, () => { const von = pick([0, 1, 2]); return { von, n: pick([1, 2, 3].filter((k) => von + k <= 4)), h: pick([3.5, 5, 7]), o: reihen(1) }; }),
    text: (p) => `Eine Zeichnung A${p.von} wird auf A${p.von + p.n} verkleinert kopiert. Die Schrift war h = ${mm(p.h)} hoch.`,
    asks: (p) => [
      { k: 'a) Schrifthöhe nach dem Verkleinern', unit: 'mm', v: p.h / Math.SQRT2 ** p.n, d: 2 },
      wahl('b) Warum ist die kleinste Schrifthöhe 3,5 mm?', p.o[0], 'Sie bleibt nach dem Verkleinern lesbar', [
        ['Schablonen gibt es nicht kleiner', 'Der Grund ist die Verkleinerung um 1 bis 3 Formatsprünge.'],
        ['Die Linien würden sonst zu breit', 'Die Linienbreite d = h/10 wird mit h kleiner, nicht breiter.'],
        ['CAD kann keine kleinere Schrift', 'CAD kann jede Grösse. Der Grund ist die Lesbarkeit nach dem Verkleinern.'],
      ]),
    ] as Ask[],
    fehler: (p) => [{ ask: 0, v: p.h / 2 ** p.n, msg: 'Pro Formatsprung halbiert sich die Fläche. Die Längen werden nur durch √2 geteilt.' }],
    tipps: () => ['Ein Formatsprung (z. B. A3 → A4) halbiert die Fläche.', 'Die Längen werden dabei durch √2 ≈ 1,41 geteilt.', 'Bei n Formatsprüngen: n-mal durch √2.'],
    loesung: (p) => [
      'h_neu = h : (√2)^n',
      `A${p.von} → A${p.von + p.n}: n = ${p.n} ${p.n === 1 ? 'Formatsprung' : 'Formatsprünge'}. h_neu = ${mm(p.h)} : ${fmt(Math.SQRT2 ** p.n, 4)} ${p.n === 2 ? '=' : '≈'} <b>${mm(p.h / Math.SQRT2 ** p.n)}</b>`,
      'b) Darum verlangt der Normen-Auszug mindestens 3,5 mm: Nach dem Verkleinern bleibt die Schrift lesbar.',
    ],
  }),

  task({
    id: 'zg38', karte: 'schrift', stufe: 1, familie: 'bild', src: 'nach Normen-Auszug Tab. 42/1, Tabellenbuch S. 64',
    title: 'Masse am Schriftraster',
    gen: () => ({ f: pick(['h', 'c', 'a'] as const), o: reihen(2) }),
    draw: (p) => schriftRaster({ masse: true, frage: p.f }),
    text: () => 'Das Bild zeigt Normschrift Form B im Raster. Ein Mass heisst «?».',
    asks: (p) => {
      const N = { h: 'Schrifthöhe h', c: 'Höhe c der Kleinbuchstaben', a: 'Buchstabenabstand a', d: 'Linienbreite d' } as const;
      const W = { h: 'h ist die Höhe der Grossbuchstaben.', c: 'c ist die Höhe der Kleinbuchstaben ohne Ober- und Unterlänge.', a: 'a ist der Abstand zwischen zwei Zeichen.', d: 'd ist die Breite des Strichs.' } as const;
      return [
        wahl('a) Das Mass «?» heisst', p.o[0], N[p.f as 'h' | 'c' | 'a'], (['h', 'c', 'a', 'd'] as const).filter((x) => x !== p.f).map((x) => [N[x], W[x]] as [string, string])),
        wahl('b) Warum ist der Abstand bei «LA» kleiner?', p.o[1], 'Bei LA, TV darf man a auf d halbieren', [
          ['Bei Grossbuchstaben ist a immer kleiner', 'H und b zeigen: Auch dort gilt a = 2 · d.'],
          ['Bei schräger Schrift ist a immer kleiner', 'Die Schrift im Bild ist senkrecht.'],
          ['Am Ende eines Wortes ist a kleiner', 'Der Abstand hängt vom Buchstabenpaar ab, nicht von der Stelle im Wort.'],
        ]),
      ];
    },
    tipps: () => ['Die gestrichelten Linien zeigen die Höhe c und die Schrifthöhe h.', 'Bei L und A stehen die Striche schräg zueinander. Der Abstand wirkt grösser, als er ist.'],
    loesung: (p) => [
      `a) «?» ist ${{ h: 'die Schrifthöhe h (Grossbuchstaben)', c: 'die Höhe c der Kleinbuchstaben (≈ 0,7 · h)', a: 'der Buchstabenabstand a (= 2 · d)' }[p.f as 'h' | 'c' | 'a']}.`,
      'b) Bei Paaren wie LA, TV darf man den Abstand auf eine Linienbreite d halbieren. So wirkt das Schriftbild gleichmässig.',
    ],
  }),

  task({
    id: 'zg39', karte: 'schrift', stufe: 2, familie: 'begruenden', src: 'nach Tabellenbuch S. 64 (Römische Ziffern)',
    title: 'Römische Zahlen',
    gen: erst({ n: 1999, m: 1687, o: reihen(1) }, () => ({ n: pick([...ROEM_BUCH, rng(1900, 2030, 1)]), m: pick([...ROEM_BUCH, rng(1, 3000, 1)]), o: reihen(1) })),
    text: (p) => `a) Wie schreibt man ${p.n} mit römischen Ziffern?<br>b) Welche Zahl ist <b>${roemisch(p.m)}</b>?`,
    asks: (p) => {
      const nah = [...new Set([p.n + 1, p.n - 1, p.n + 10, p.n - 10, p.n + 100].filter((x) => x > 0))].filter((x) => roemisch(x) !== roemisch(p.n));
      const lang = nah.filter((x) => Math.abs(roemisch(x).length - roemisch(p.n).length) <= 2);
      const falsch = ziehe(lang.length >= 3 ? lang : nah, 3);
      return [
        wahl('a) römisch', p.o[0], roemisch(p.n), falsch.map((x) => [roemisch(x), `${roemisch(x)} = ${x}.`] as [string, string])),
        { k: 'b) Zahl', unit: '', v: p.m, tol: 0.0001, d: 0 },
      ] as Ask[];
    },
    tipps: () => ['I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.', 'Steht ein kleineres Zeichen vor einem grösseren, zieht man es ab: IV = 4, IX = 9, XC = 90, CM = 900.'],
    loesung: (p) => [`a) ${p.n} = <b>${roemisch(p.n)}</b>`, `b) ${roemisch(p.m)} = <b>${p.m}</b>`, 'Beispiele im Tabellenbuch: MDCLXXXVII = 1687, MCMXCIX = 1999, MMXVII = 2017.'],
  }),

  task({
    id: 'zg40', karte: 'schrift', stufe: 1, familie: 'begruenden', src: 'nach Tabellenbuch S. 64 (Griechisches Alphabet)',
    title: 'Griechische Buchstaben',
    gen: () => ({ b: ziehe(GR_TECHNIK, 2), o: reihen(2) }),
    text: (p) => `In Formeln kommen griechische Buchstaben vor. Wie heissen sie?<br><span style="font-size:2em">${p.b[0].g}</span> &nbsp; und &nbsp; <span style="font-size:2em">${p.b[1].g}</span>`,
    asks: (p) => p.b.map((x: (typeof GR_TECHNIK)[number], j: number) => wahl(`${'ab'[j]}) ${x.g}`, p.o[j], grName(x.g), x.nah.map((n) => [n, `${n} schreibt man ${GRIECHISCH.find((y) => y.name === n)!.k} (gross ${GRIECHISCH.find((y) => y.name === n)!.g}).`] as [string, string]))),
    tipps: () => ['Viele Namen kennst du aus der Physik: α Winkel, ρ Dichte, σ Spannung, η Wirkungsgrad.', 'Δ heisst «Differenz», z. B. Δl.'],
    loesung: (p) => p.b.map((x: (typeof GR_TECHNIK)[number], j: number) => `${'ab'[j]}) ${x.g} = ${grName(x.g)}`),
  }),
];

// ================================================================= Normzahlen
const NICHT_RADIUS = [3.5, 7, 14, 15, 35, 0.7, 2.2, 4.5, 9, 30];
const RADIEN_ZWEITE = RADIEN.filter((r) => !RADIEN_BEVORZUGT.includes(r));
const rText = (r: number) => `R ${fmt(r, 1)}`;

const NORMZAHLEN: Task[] = [
  task({
    id: 'zg41', karte: 'normzahlen', stufe: 1, familie: 'begruenden', src: 'nach Tabellenbuch S. 65, Normen-Auszug 2.7',
    title: 'Wozu Normzahlen?',
    gen: () => ({ o: reihen(3) }),
    text: () => 'Drei Fragen zu den Normzahlen.',
    asks: (p) => [
      wahl('a) Was sind Normzahlen?', p.o[0], 'Vorzugszahlen, z. B. für Längen und Radien', [
        ['Nummern der Normen, z. B. 128 oder 5455', 'Das sind Normnummern. Normzahlen sind Zahlenwerte für Grössen.'],
        ['Toleranzen, z. B. für Wellen und Bohrungen', 'Toleranzen regeln Abweichungen. Normzahlen sind Stufen von Grössen.'],
        ['Seitenzahlen im Normen-Auszug und Buch', 'Normzahlen sind Vorzugszahlen für Grössen.'],
      ]),
      wahl('b) Welche Grundreihe zieht man allen anderen vor?', p.o[1], 'R5', [
        ['R10', 'R5 ist R10 vorzuziehen.'], ['R20', 'R5 vor R10 vor R20.'], ['R40', 'R40 ist die feinste Reihe. Man nimmt sie zuletzt.'],
      ]),
      wahl('c) Was erreicht man mit Normzahlen?', p.o[2], 'Willkürliche Abstufungen werden vermieden', [
        ['Die Teile werden genauer gefertigt', 'Die Genauigkeit regeln Toleranzen, nicht Normzahlen.'],
        ['Jede Grösse wird eine ganze Zahl', 'Nein: 1,6 oder 3,15 sind keine ganzen Zahlen.'],
        ['Man braucht keine Masse mehr', 'Masse braucht es immer. Normzahlen helfen, sie zu wählen.'],
      ]),
    ],
    tipps: () => ['Normzahlen stufen Grössen wie Längen, Leistungen, Drehzahlen, Gefässinhalte.', 'Gröbere Reihe zuerst.'],
    loesung: () => [
      'a) Normzahlen sind Vorzugszahlen, z. B. für Längenmasse und Radien.',
      'b) R5 vor R10, R10 vor R20, R20 vor R40.',
      'c) Willkürliche Abstufungen werden vermieden. Benachbarte Werte unterscheiden sich ungefähr im gleichen Verhältnis.',
    ],
  }),

  task({
    id: 'zg42', karte: 'normzahlen', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 65, Normen-Auszug 2.7',
    title: 'Stufensprung',
    gen: erst({ r: 10 as 5 | 10 | 20 | 40, i: 4 }, () => { const r = pick([5, 10, 20, 40] as const); return { r, i: pick(REIHE[r].slice(0, -1).map((_, i) => i)) }; }),
    text: (p) => `Grundreihe <b>R${p.r}</b>.<br>a) Wie gross ist der Stufensprung q?<br>b) In wie viele Stufen teilt R${p.r} das Intervall von 1 bis 10?<br>c) Welche Normzahl folgt in R${p.r} auf ${fmt(REIHE[p.r as 5][p.i], 2)}?`,
    asks: (p) => [
      { k: 'a) q', unit: '', v: STUFENSPRUNG[p.r as 5], d: 2 },
      { k: 'b) Stufen', unit: '', v: p.r, tol: 0.001, d: 0 },
      { k: 'c) nächste Normzahl', unit: '', v: REIHE[p.r as 5][p.i + 1], tol: 0.02, d: 2 },
    ],
    tipps: () => ['q ist die r-te Wurzel aus 10.', 'Nach r Stufen ist man von 1 bei 10.', 'Die Werte sind gerundet. Nimm den Wert aus der Reihe.'],
    loesung: (p) => {
      const r = p.r as 5 | 10 | 20 | 40;
      return [
        `a) q = ${r}. Wurzel aus 10 = 10^(1/${r}) = ${fmt(10 ** (1 / r), 3)} ≈ <b>${fmt(STUFENSPRUNG[r], 2)}</b>`,
        `b) R${r} teilt 1 bis 10 in <b>${r}</b> verhältnisgleiche Stufen.`,
        `c) ${fmt(REIHE[r][p.i], 2)} · ${fmt(STUFENSPRUNG[r], 2)} = ${fmt(REIHE[r][p.i] * STUFENSPRUNG[r], 4)}. Wert in der Reihe: <b>${fmt(REIHE[r][p.i + 1], 2)}</b>`,
        `R${r}: ${REIHE[r].map((x) => fmt(x, 2)).join(' · ')}`,
      ];
    },
  }),

  task({
    id: 'zg43', karte: 'normzahlen', stufe: 2, familie: 'umgekehrt', src: 'nach Tabellenbuch S. 65',
    title: 'Welche Reihe ist das?',
    gen: erst({ r: 5 as 5 | 10 | 20 | 40, s: 1, k: 0, o: mische(5) }, () => {
      const r = pick([5, 10, 20, 40] as const);
      return { r, s: pick([...Array(REIHE[r].length - 4).keys()]), k: pick([0, 1, 2]), o: mische(5) };
    }),
    text: (p) => {
      const v = REIHE[p.r as 5].slice(p.s, p.s + 4).map((x) => fmt(x * 10 ** p.k, 2));
      return `Ein Hersteller bietet diese Grössen an: <b>${v.join(' · ')} …</b><br>Es sind aufeinanderfolgende Normzahlen.`;
    },
    asks: (p) => [
      wahl('a) Aus welcher Grundreihe?', p.o, `R${p.r}`, [5, 10, 20, 40].filter((x) => x !== p.r).map((x) => [`R${x}`, x > p.r ? `R${x} ist feiner. Es fehlen Zwischenwerte.` : `R${x} ist gröber. Einige Werte kommen dort nicht vor.`] as [string, string])),
      { k: 'b) nächste Grösse', unit: '', v: REIHE[p.r as 5][p.s + 4] * 10 ** p.k, tol: 0.02, d: 2 },
    ] as Ask[],
    tipps: () => ['Teile zwei Nachbarn: Der Quotient ist der Stufensprung.', 'R5 ≈ 1,6, R10 ≈ 1,25, R20 ≈ 1,12, R40 ≈ 1,06.'],
    loesung: (p) => {
      const R = REIHE[p.r as 5], a = R[p.s] * 10 ** p.k, b = R[p.s + 1] * 10 ** p.k;
      return [
        `a) ${fmt(b, 2)} : ${fmt(a, 2)} ≈ ${fmt(b / a, 2)}. Das ist der Stufensprung von <b>R${p.r}</b> (≈ ${fmt(STUFENSPRUNG[p.r as 5], 2)}).`,
        `b) Nächste Normzahl: <b>${fmt(R[p.s + 4] * 10 ** p.k, 2)}</b>.`,
        'Normzahlen darf man mit 10, 100, 1000 malnehmen oder teilen.',
      ];
    },
  }),

  task({
    id: 'zg44', karte: 'normzahlen', stufe: 2, familie: 'rechnen', src: 'nach Normen-Auszug Tab. 85/1 (Buchbeispiel)',
    title: 'Behälter nach Normzahlen',
    gen: erst({ i: 0, o: reihen(2) }, () => ({ i: pick([0, 1, 2, 3]), o: reihen(2) })),
    draw: (p) => behaelter({ d: BEHAELTER[p.i].d, h: BEHAELTER[p.i].h, frage: true }),
    text: (p) => `Ein zylindrischer Behälter hat d = ${BEHAELTER[p.i].d} mm und h = ${BEHAELTER[p.i].h} mm. Beide Masse sind Normzahlen.`,
    asks: (p) => {
      const B = BEHAELTER[p.i];
      return [
        { k: 'a) Inhalt V', unit: 'L', v: (Math.PI / 4) * B.d ** 2 * B.h / 1e6, tol: 0.03, d: 2 },
        wahl('b) Was ist die gröbste Grundreihe, in der d und h stehen?', p.o[0], 'R10', [['R5', B.d <= 125 ? 'R5 hat nach 100 gleich 160. 125 fehlt.' : 'R5 hat nach 160 gleich 250. 200 fehlt.'], ['R20', 'R20 ist feiner. Beide Werte stehen schon in R10.'], ['R40', 'R40 ist viel feiner. Beide Werte stehen schon in R10.']]),
        wahl('c) Die Inhalte 1, 2, 4, 8 L bilden die Reihe', p.o[1], 'R10/3', [['R5', 'In R5 folgt auf 1 die 1,6, nicht die 2.'], ['R10/2', 'Jedes zweite Glied von R10 ist 1, 1,6, 2,5 … Das sind nicht die Inhalte.'], ['R20/3', 'Jedes dritte Glied von R20 ist 1, 1,4, 2, 2,8 … Das sind nicht die Inhalte.'], ['R10', 'R10 hat zwischen 1 und 2 noch 1,25 und 1,6.']]),
      ] as Ask[];
    },
    fehler: (p) => [{ ask: 0, v: Math.PI * BEHAELTER[p.i].d ** 2 * BEHAELTER[p.i].h / 1e6, msg: 'Du hast d² nicht durch 4 geteilt. Kreisfläche = π · d² : 4.' }],
    tipps: () => ['Volumen Zylinder = Kreisfläche · Höhe.', '1 L = 1 dm³ = 1 000 000 mm³. Oder gleich in dm rechnen.', 'R10/3: nur jedes dritte Glied von R10.'],
    loesung: (p) => {
      const B = BEHAELTER[p.i], V = (Math.PI / 4) * B.d ** 2 * B.h;
      return [
        'V = π · d² : 4 · h',
        `a) V = π · (${B.d} mm)² : 4 · ${B.h} mm = ${fmt(V, 0)} mm³ = <b>${fmt(V / 1e6, 2)} L</b>. Im Buch: ca. ${B.V} L.`,
        'b) d und h stammen aus R10 (100, 125, 160, 200, 250 …).',
        'c) Die Inhalte 1, 2, 4, 8 L sind wieder Normzahlen, aus der Reihe R10/3 (jedes dritte Glied von R10).',
      ];
    },
  }),

  task({
    id: 'zg45', karte: 'normzahlen', stufe: 2, familie: 'begruenden', src: 'nach Tabellenbuch S. 65 (Radien)',
    title: 'Radien nach Normzahlen',
    gen: () => ({ nein: pick(NICHT_RADIUS), ja: ziehe(RADIEN, 3), bev: pick(RADIEN_BEVORZUGT), zweit: ziehe(RADIEN_ZWEITE, 3), o: reihen(2) }),
    text: () => 'Radien wählt man aus einer Normzahlreihe. Die fett gedruckten Werte im Tabellenbuch sind zu bevorzugen.',
    asks: (p) => [
      wahl('a) Welcher Radius ist kein Normwert?', p.o[0], rText(p.nein), p.ja.map((r: number) => [rText(r), `${rText(r)} steht in der Radienreihe.`] as [string, string])),
      wahl('b) Welcher Radius ist ein bevorzugter Wert (fett)?', p.o[1], rText(p.bev), p.zweit.map((r: number) => [rText(r), `${rText(r)} ist ein Normwert, aber nicht fett (2. Wahl).`] as [string, string])),
    ],
    tipps: () => ['Bevorzugt: 0,2 0,4 0,6 1 1,6 2,5 4 6 10 16 20 25 32 40 50 63 80 100 …', 'Dazwischen liegen die Werte 2. Wahl, z. B. 0,3 0,5 0,8 1,2 2 3 5 8 12 18 …'],
    loesung: (p) => [
      `a) ${rText(p.nein)} kommt in der Radienreihe nicht vor.`,
      `b) ${rText(p.bev)} ist fett gedruckt, also bevorzugt.`,
      `Radien: ${RADIEN.map((r) => (RADIEN_BEVORZUGT.includes(r) ? `<b>${fmt(r, 1)}</b>` : fmt(r, 1))).join(' ')}`,
    ],
  }),

  task({
    id: 'zg46', karte: 'normzahlen', stufe: 3, familie: 'begruenden', src: 'nach Normen-Auszug 2.7 (Fig. 85/1 und 85/2)',
    title: 'Arithmetisch oder geometrisch gestuft?',
    gen: () => ({ b1: pick([80, 90]), o: reihen(1) }),
    draw: () => stifte('arith'),
    text: (p) => `Flache Stifte sind arithmetisch gestuft: 10, 20, 30 … 100 mm. Um wie viel Prozent wird der Stift länger …<br>a) von 10 auf 20 mm?<br>b) von ${p.b1} auf ${p.b1 + 10} mm?`,
    asks: (p) => [
      { k: 'a) Zuwachs', unit: '%', v: 100, d: 1 },
      { k: 'b) Zuwachs', unit: '%', v: (10 / p.b1) * 100, d: 1 },
      wahl('c) Warum ist eine Stufung nach Normzahlen besser?', p.o[0], 'Kleine Längen sind feiner gestuft', [
        ['Alle Stufen sind in mm gleich gross', 'Das ist die arithmetische Stufung wie im Bild.'],
        ['Lange Stifte sind feiner gestuft', 'Umgekehrt: Bei Normzahlen ist der kleine Bereich fein gestuft.'],
        ['Alle Längen sind ganze Zahlen', 'Nein, z. B. 12,5 oder 31,5 mm.'],
      ]),
    ] as Ask[],
    fehler: (p) => [{ ask: 1, v: 10, msg: 'Das ist der Zuwachs in mm. Gefragt ist der Zuwachs in Prozent.' }],
    tipps: () => ['Zuwachs in % = Zuwachs : alte Länge · 100.', 'Gleich viele mm sind bei kurzen Stiften viel, bei langen wenig.'],
    loesung: (p) => [
      'Zuwachs = (l_2 − l_1) : l_1',
      `a) (20 − 10) : 10 = 1 = <b>100 %</b>`,
      `b) (${p.b1 + 10} − ${p.b1}) : ${p.b1} = ${fmt(10 / p.b1, 3)} = <b>${fmt((10 / p.b1) * 100, 1)} %</b>`,
      'c) Arithmetisch: im kleinen Längenbereich zu grosse Abstufungen. Geometrisch (gleicher Stufensprung): kleine Längen fein, grosse grob. Das entspricht den Bedürfnissen besser.',
    ],
    loesungsbild: () => stifte('geom'),
  }),
];

// Linienbuchstaben A–K nach Normen-Auszug, gedruckte Ausgabe Tab. 22/1 (Foto Elias 11.12.). Kein E.
const MIT_BUCHSTABE = (Object.keys(LINIEN) as LinieId[]).filter((id) => LINIEN[id].na);
const BU = (id: LinieId) => LINIEN[id].na!;
/** Drei falsche Buchstaben: zuerst die der nahen Verwandten, dann die Nachbarn im Alphabet. */
function falscheBuchstaben(id: LinieId): LinieId[] {
  const r: LinieId[] = LINIE_NAH[id].filter((x) => LINIEN[x].na && x !== id);
  const abc = MIT_BUCHSTABE.slice().sort((a, b) => Math.abs(BU(a).charCodeAt(0) - BU(id).charCodeAt(0)) - Math.abs(BU(b).charCodeAt(0) - BU(id).charCodeAt(0)));
  for (const x of abc) if (r.length < 3 && x !== id && !r.includes(x)) r.push(x);
  return r.slice(0, 3);
}

const LINIEN_B: Task[] = [
  task({
    id: 'zg47', karte: 'linien', stufe: 2, familie: 'bild', src: 'nach Normen-Auszug Tab. 22/1 (gedruckte Ausgabe)',
    title: 'Linienbuchstaben A bis K',
    gen: erst({ id: 'punkt' as LinieId, o: reihen(2) }, () => ({ id: pick(MIT_BUCHSTABE), o: reihen(2) })),
    draw: (p) => linienTafel({ ids: [p.id, p.id === '01.1' ? '01.2' : '01.1'], namen: false, nummern: true }),
    text: (p) => `Der Normen-Auszug bezeichnet die Linienarten mit Grossbuchstaben (Tabelle «Linienarten»). Gesucht ist Linie 1 im Bild (vergrössert). Linie 2 ist eine ${p.id === '01.1' ? 'breite' : 'schmale'} Volllinie. Sie dient nur zum Vergleich der Breite.`,
    asks: (p) => [
      linienWahl('a) Wie heisst Linie 1?', p.o[0], p.id),
      wahl('b) Welchen Buchstaben hat sie im Normen-Auszug?', p.o[1], `Linie ${BU(p.id)}`,
        falscheBuchstaben(p.id).map((x) => [`Linie ${BU(x)}`, `Linie ${BU(x)} ist die ${LN(x)}.`] as [string, string])),
    ] as Ask[],
    tipps: () => [
      'Reihenfolge im Buch: zuerst die Volllinien (A breit, B schmal), dann Freihand (C) und Zickzack (D).',
      'Danach F Strichlinie, G und H Strichpunktlinien, J Strich-Zweipunktlinie, K Punktlinie. Ein E gibt es nicht.',
    ],
    loesung: (p) => [
      `a) ${LN(p.id)} (ISO Nr. ${LINIEN[p.id as LinieId].nr}). b) Linie ${BU(p.id)}.`,
      `Anwendung: ${LINIEN[p.id as LinieId].anw[0]}.`,
      'Alle Buchstaben: A Volllinie breit, B Volllinie schmal, C Freihandlinie schmal, D Zickzacklinie schmal (für maschinenerstellte Zeichnungen), F Strichlinie schmal, G Strichpunktlinie schmal, H Strichpunktlinie breit, J Strich-Zweipunktlinie schmal, K Punktlinie breit. Das Tabellenbuch schreibt «Strich-Punktlinie» statt «Strichpunktlinie».',
    ],
  }),

  task({
    id: 'zg48', karte: 'linien', stufe: 2, familie: 'begruenden', src: 'nach Normen-Auszug Tab. 22/1 (gedruckte Ausgabe)',
    title: 'Bruchlinie: Freihand oder Zickzack?',
    gen: () => ({ cad: pick([true, false]), o: reihen(2) }),
    draw: () => linienTafel({ ids: ['freihand', 'zickzack'], nummern: true, namen: false }),
    text: (p) => `Du begrenzt einen Teilschnitt mit einer Bruchlinie. Die Zeichnung entsteht ${p.cad ? 'am CAD (maschinenerstellt)' : 'von Hand'}.`,
    asks: (p) => [
      wahl('a) Welche Linie nimmst du?', p.o[0], p.cad ? 'Linie 2, schmal' : 'Linie 1, schmal', [
        [p.cad ? 'Linie 1, schmal' : 'Linie 2, schmal', p.cad ? 'Linie 1 ist die Freihandlinie (C). Sie ist für Zeichnungen von Hand.' : 'Linie 2 ist die Zickzacklinie (D). Sie ist für maschinenerstellte Zeichnungen vorgesehen.'],
        [p.cad ? 'Linie 2, breit' : 'Linie 1, breit', 'Beide Bruchlinien sind schmal.'],
        [p.cad ? 'Linie 1, breit' : 'Linie 2, breit', 'Beide Bruchlinien sind schmal.'],
      ]),
      wahl('b) Wann nimmt man keine Bruchlinie?', p.o[1], 'Wenn die Begrenzung eine Mittellinie ist', [
        ['Wenn der Schnitt sehr klein ist', 'Die Grösse spielt keine Rolle. Ausnahme ist nur die Mittellinie.'],
        ['Wenn das Teil aus Kunststoff ist', 'Der Werkstoff spielt keine Rolle.'],
        ['Wenn die Zeichnung 1 : 1 ist', 'Der Massstab spielt keine Rolle.'],
      ]),
    ] as Ask[],
    tipps: () => ['Beide Linien sind schmal und begrenzen abgebrochene Ansichten und Schnitte.', 'Fussnote im Normen-Auszug: Die Zickzacklinie ist für maschinenerstellte Zeichnungen vorgesehen.'],
    loesung: (p) => [
      `a) ${p.cad ? 'Linie 2: Zickzacklinie schmal (D), weil maschinenerstellt.' : 'Linie 1: Freihandlinie schmal (C), weil von Hand gezeichnet.'}`,
      'b) Bruchlinien begrenzen abgebrochene oder unterbrochen dargestellte Ansichten und Schnitte, wenn die Begrenzung keine Mittellinie ist.',
    ],
  }),
];

export const AUFGABEN: Task[] = [...NORMUNG, ...FORMATE_A, ...MASSSTAB, ...LINIEN_A, ...LINIEN_B, ...SCHRIFT, ...NORMZAHLEN].map(mitBild);
