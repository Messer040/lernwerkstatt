// Kapitel «Steuern, Regeln, Logik» (Paket P51, 11.12.2026). Erstes Kapitel im Fach Steuerungstechnik.
// Quellen: Fachkunde Metall S. 547–558, Rechenbuch Metall S. 107–113, Tabellenbuch Metall S. 451–461.
// Alle Ausgänge, Funktionstabellen und Gleichungen kommen aus logik.ts. Antworten einer Frage gleich lang.
import { task, type Ask, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import {
  E, NICHT, ODER, UND, belegungen, flipflop, gatter, gleichung, kombinationen, quer, regeldifferenz, schaltdifferenz, schreibe,
  speicher, speicherAusdruck, speicherZeile, spalte, spalteText, wert,
  type Ausdruck, type Belegung, type Bit, type Dominanz, type Gatter, type Schreib,
} from './logik';

const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;

// ---------- Helfer ----------
const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
const num = (k: string, unit: string, val: number, d = 0): NumAsk => ({ k, unit, v: val, d });
/** Auswahl aus festen Paaren [Text, Erklärung, richtig?]. */
/** Auswahl mit HTML-Optionen (Überstrich für NICHT als CSS, nicht als Unicode-Zeichen). */
function auswahl(k: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk { return { ...wahl(k, o, richtig, falsch), html: true }; }
const sw = (): Schreib => pick(['tb', 'rb'] as const);
const swName = (s: Schreib) => (s === 'tb' ? 'Schreibweise Tabellenbuch: * = UND, + = ODER' : 'Schreibweise Rechenbuch/Fachkunde: ∧ = UND, ∨ = ODER');
const bel = (b: Belegung, namen: string[]) => namen.map((n) => `${n} = ${b[n]}`).join(', ');
const zwei = (a: string, x: Bit, b: string, y: Bit) => `${a} = ${x}, ${b} = ${y}`;
/** Vier Optionen «A1 = 0, A2 = 1» usw. */
function paarFrage(k: string, o: number[], a: string, b: string, x: Bit, y: Bit, why: (x: Bit, y: Bit) => string): ChoiceAsk {
  const alle: [Bit, Bit][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const falsch = alle.filter(([p, q]) => p !== x || q !== y).map(([p, q]) => [zwei(a, p, b, q), why(p, q)] as [string, string]);
  return auswahl(k, o, zwei(a, x, b, y), falsch);
}
const G2: Gatter[] = ['UND', 'ODER', 'NAND', 'NOR', 'XOR'];
const GSPALTE = (g: Gatter) => (g === 'NICHT' ? [gatter(g, 0), gatter(g, 1)] : [gatter(g, 0, 0), gatter(g, 0, 1), gatter(g, 1, 0), gatter(g, 1, 1)]);
const GAUSDRUCK: Record<Gatter, Ausdruck> = {
  UND: UND(E('E1'), E('E2')), ODER: ODER(E('E1'), E('E2')), NICHT: NICHT(E('E1')),
  NAND: { t: 'NAND', a: [E('E1'), E('E2')] }, NOR: { t: 'NOR', a: [E('E1'), E('E2')] }, XOR: { t: 'XOR', a: [E('E1'), E('E2')] },
};
const NAH: Record<Gatter, Gatter[]> = {
  UND: ['NAND', 'ODER', 'XOR'], ODER: ['NOR', 'UND', 'XOR'], NICHT: ['NAND', 'NOR', 'UND'],
  NAND: ['UND', 'NOR', 'ODER'], NOR: ['ODER', 'NAND', 'UND'], XOR: ['ODER', 'UND', 'NOR'],
};
const REGEL: Record<Gatter, string> = {
  UND: 'UND: A = 1 nur, wenn alle Eingänge 1 sind.',
  ODER: 'ODER: A = 1, sobald mindestens ein Eingang 1 ist.',
  NICHT: 'NICHT: A ist immer das Gegenteil von E.',
  NAND: 'UND-NICHT (NAND): wie UND, aber umgekehrt. A = 0 nur, wenn alle Eingänge 1 sind.',
  NOR: 'ODER-NICHT (NOR): wie ODER, aber umgekehrt. A = 1 nur, wenn alle Eingänge 0 sind.',
  XOR: 'Exklusiv-ODER (XOR): A = 1, wenn die Eingänge verschieden sind.',
};
const KURZ: Record<Gatter, string> = { UND: 'UND', ODER: 'ODER', NICHT: 'NICHT', NAND: 'NAND', NOR: 'NOR', XOR: 'XOR' };

// ---------- Netze mit drei Eingängen ----------
const N3 = ['E1', 'E2', 'E3'];
const zufallNetz = (): B.Netz => ({
  g1: pick(['UND', 'ODER'] as const), a: { n: 'E1', neg: Math.random() < 0.25 }, b: { n: 'E2', neg: Math.random() < 0.25 },
  g2: pick(['UND', 'ODER'] as const), c: { n: 'E3', neg: Math.random() < 0.3 },
});
const spN = (n: B.Netz) => spalte(B.netzAusdruck(n), N3);
/** Weitere Netze mit anderen Funktionstabellen (untereinander verschieden). */
function andereNetze(n: B.Netz, k: number): B.Netz[] {
  const r: B.Netz[] = [], seen = new Set([spalteText(spN(n))]);
  for (let i = 0; r.length < k && i < 500; i++) {
    // nahe Verwandte: ein Teil ändern
    const m: B.Netz = JSON.parse(JSON.stringify(n));
    const was = pick([0, 1, 2, 3, 4]);
    if (was === 0) m.g1 = m.g1 === 'UND' ? 'ODER' : 'UND';
    else if (was === 1) m.g2 = m.g2 === 'UND' ? 'ODER' : 'UND';
    else if (was === 2) m.a.neg = !m.a.neg;
    else if (was === 3) m.b.neg = !m.b.neg;
    else m.c.neg = !m.c.neg;
    if (i > 100) Object.assign(m, zufallNetz());
    const t = spalteText(spN(m));
    if (seen.has(t)) continue;
    seen.add(t); r.push(m);
  }
  return r;
}
/** Erste Zeile (1-basiert), in der zwei Spalten verschieden sind. */
const abweichung = (a: Bit[], b: Bit[]) => a.findIndex((x, i) => x !== b[i]) + 1;
const zeileText = (i: number, namen: string[]) => bel(belegungen(namen)[i - 1], namen);

// ---------- Beispiele ----------
const STEUERN_REGELN: [string, boolean][] = [
  ['Ein Härteofen heizt mit fest eingestelltem Strom 20 Minuten lang. Niemand misst die Temperatur.', false],
  ['Ein Härteofen misst die Ist-Temperatur laufend mit einem Fühler und stellt die Heizung nach, bis die Soll-Temperatur erreicht ist.', true],
  ['Der Tempomat im Auto misst die Geschwindigkeit und gibt mehr Gas, sobald es bergauf geht.', true],
  ['Ein Toaster schaltet nach der eingestellten Zeit aus, egal wie braun das Brot ist.', false],
  ['Das Treppenhauslicht geht nach 3 Minuten automatisch aus.', false],
  ['Die Spindeldrehzahl einer CNC-Drehmaschine wird mit einem Tachogenerator gemessen und bei schwankender Schnittkraft nachgestellt.', true],
  ['Beim Laserschneiden wird der Abstand der Düse zum Blech laufend gemessen und nachgeführt.', true],
  ['Ein Maschinentisch fährt aus, bis ein Nocken den Grenztaster betätigt. Eine Abweichung vom Weg wird nicht erfasst.', false],
  ['Der Kühlschrank misst die Innentemperatur und schaltet den Kompressor ein, wenn es zu warm wird.', true],
  ['Eine Baustellenampel schaltet nach festem Zeitplan um, auch wenn kein Auto wartet.', false],
];
const SR_OPT: [string, string][] = [
  ['Steuern: offener Wirkungsweg, ohne Rückmeldung', 'Steuern: Die Ausgangsgrösse wirkt nicht auf die Eingangsgrösse zurück. Nichts wird gemessen und verglichen.'],
  ['Regeln: Istwert messen und mit Sollwert vergleichen', 'Regeln: Die Regelgrösse wird laufend gemessen, mit der Führungsgrösse verglichen und angeglichen (geschlossener Kreis).'],
  ['Steuern: Istwert messen und mit Sollwert vergleichen', 'Messen und Vergleichen mit dem Sollwert gehört zum Regeln, nicht zum Steuern.'],
  ['Regeln: offener Wirkungsweg, ohne Rückmeldung', 'Ein offener Wirkungsweg ohne Rückmeldung ist eine Steuerkette, kein Regelkreis.'],
];

type ArtSt = 'verkn' | 'zeit' | 'prozess';
const ST_NAME: Record<ArtSt, string> = { verkn: 'Verknüpfungssteuerung', zeit: 'zeitabhängige Ablaufsteuerung', prozess: 'prozessabhängige Ablaufsteuerung' };
const ST_WARUM: Record<ArtSt, string> = {
  verkn: 'Verknüpfungssteuerung: Der Ausgang hängt nur davon ab, welche Signale gerade anliegen (UND, ODER, NICHT). Es gibt keine Schritte.',
  zeit: 'Zeitabhängige Ablaufsteuerung: Die Schritte kommen nach der Zeit (Nockenschaltwerk, Zeitrelais, Taktgeber), auch wenn der vorige Schritt nicht fertig ist.',
  prozess: 'Prozessabhängige Ablaufsteuerung: Der nächste Schritt startet erst, wenn ein Signalgeber meldet, dass der vorige fertig ist.',
};
const ST_BSP: [string, ArtSt][] = [
  ['Der Vorschubmotor läuft nur, wenn das Schutzgitter zu ist, der Tisch in Endlage steht und der Taster gedrückt ist.', 'verkn'],
  ['Eine Nockenwalze dreht gleichmässig. Ihre Nocken schalten die Ventile der Reihe nach, jeweils nach einer festen Zeit.', 'zeit'],
  ['Nach dem Start fährt der Tisch in Arbeitsstellung. Erst wenn dort der Grenztaster meldet, startet der Eilgang der Bohreinheit.', 'prozess'],
  ['Eine Presse darf nur schliessen, wenn beide Taster der Zweihandbedienung gleichzeitig gedrückt sind.', 'verkn'],
  ['Ein Taktgeber schaltet eine Waschanlage alle 30 Sekunden einen Schritt weiter.', 'zeit'],
  ['Der Greifer schliesst erst, wenn der Sensor das Werkstück meldet, und hebt erst, wenn der Drucksensor «gespannt» meldet.', 'prozess'],
];

type EvaT = 0 | 1 | 2;
const EVA_NAME = ['Eingabe (Signalgeber)', 'Verarbeitung (Steuerelement)', 'Ausgabe (Antriebselement)'];
const EVA_BSP: [string, EvaT][] = [
  ['Tastschalter', 0], ['Grenztaster', 0], ['Lichtschranke', 0], ['Druckschalter', 0], ['induktiver Sensor', 0],
  ['Relais', 1], ['Zweidruckventil', 1], ['Wechselventil', 1], ['SPS (Programm)', 1],
  ['Pneumatikzylinder', 2], ['Elektromotor', 2], ['Greifer', 2], ['Pumpe', 2],
];
const EVA_WARUM = [
  'Eingabe: Signalgeber wie Schalter, Taster und Sensoren melden einen Zustand an die Steuerung.',
  'Verarbeitung: Steuerelemente verknüpfen, verzögern oder speichern Signale (Relais, Zweidruck- und Wechselventil, SPS).',
  'Ausgabe: Antriebselemente (Aktoren) führen die Bewegung aus: Zylinder, Motor, Greifer, Pumpe.',
];

const SIG_BSP: [string, B.Signalart][] = [
  ['Der Zeiger einer Messuhr dreht sich umso weiter, je weiter der Messbolzen eintaucht.', 'analog'],
  ['Ein Glasmassstab liefert für 10 mm Weg genau 10 000 Impulse.', 'digital'],
  ['Ein Grenztaster meldet nur «betätigt» oder «nicht betätigt».', 'binaer'],
  ['Ein Zählwerk zählt die fertigen Teile: 1, 2, 3, …', 'digital'],
  ['Ein pneumatischer Messtaster gibt einen Druck ab, der sich stufenlos mit dem Mass ändert.', 'analog'],
  ['Eine Lichtschranke meldet «unterbrochen» oder «frei».', 'binaer'],
  ['Ein Thermometer mit Flüssigkeit zeigt jede Temperatur stufenlos an.', 'analog'],
  ['Ein Drehgeber gibt die Winkelstellung in Schritten von 0,1° als Zahl aus.', 'digital'],
];
const SIG_WARUM: Record<B.Signalart, string> = {
  analog: 'Analog (kontinuierlich): Das Signal ändert sich stetig und kann jeden Wert annehmen.',
  digital: 'Digital (diskret): endlich viele gestufte Werte, z. B. Impulse oder Zählwerte.',
  binaer: 'Binär (zweiwertig): nur zwei Zustände, 0 oder 1, AUS oder EIN.',
};
const SIG_OPT: B.Signalart[] = ['analog', 'digital', 'binaer'];
const SIG_LANG: Record<B.Signalart, string> = { analog: 'analoges Signal (stetig)', digital: 'digitales Signal (gestuft)', binaer: 'binäres Signal (zwei Werte)' };

type Schalter = 'tast' | 'stell' | 'notaus' | 'grenz';
const SCH_NAME: Record<Schalter, string> = { tast: 'Tastschalter', stell: 'Stellschalter', notaus: 'NOT-AUS-Schalter', grenz: 'Grenztaster' };
const SCH_TEXT: Record<Schalter, string> = {
  tast: 'Er gibt nur ein Signal, solange man ihn drückt. Lässt man los, ist das Signal weg.',
  stell: 'Er rastet beim Betätigen ein und gibt ein Dauersignal, bis man ihn wieder betätigt.',
  notaus: 'Er hat eine rote Pilzkappe, rastet ein und darf erst nach Behebung der Gefahr entriegelt werden.',
  grenz: 'Ein Nocken am Schlitten betätigt ihn in der Endstellung. Er wird schleifend angefahren.',
};

// Pneumatik und Elektrik
const REAL_P: [string, string][] = [
  ['Zweidruckventil', 'Zweidruckventil: Luft kommt nur durch, wenn an beiden Eingängen Druck ist → UND.'],
  ['Wechselventil', 'Wechselventil: Luft von einem der beiden Eingänge genügt → ODER.'],
  ['3/2-Wegeventil, in Ruhe offen', '3/2-Wegeventil mit Durchgangs-Nullstellung: Signal am Steuereingang sperrt den Durchgang → NICHT.'],
  ['Drosselrückschlagventil', 'Ein Drosselrückschlagventil bremst die Geschwindigkeit. Es verknüpft keine Signale.'],
];
const REAL_E: [string, string][] = [
  ['zwei Schliesser in Reihe', 'Schliesser in Reihe: Strom fliesst nur, wenn beide geschlossen sind → UND.'],
  ['zwei Schliesser parallel', 'Schliesser parallel: Ein geschlossener Kontakt genügt → ODER.'],
  ['ein Öffner (Relaiskontakt)', 'Öffner: Wird das Relais betätigt, öffnet der Kontakt. Aus 1 wird 0 → NICHT.'],
  ['zwei Öffner in Reihe', 'Zwei Öffner in Reihe: Strom nur, wenn keiner betätigt ist → ODER-NICHT (NOR).'],
];

const ALLTAG: [string, Gatter][] = [
  ['Eine Presse schliesst nur, wenn beide Hände gleichzeitig auf den Tastern liegen.', 'UND'],
  ['Die Alarmanlage heult, wenn die Tür oder das Fenster geöffnet wird (oder beide).', 'ODER'],
  ['Das Licht im Kühlschrank brennt, wenn die Tür nicht geschlossen ist (Signal «Tür zu» = 1).', 'NICHT'],
  ['Das Treppenhauslicht hat unten und oben einen Wechselschalter. Jeder Schalter kann das Licht umschalten.', 'XOR'],
  ['Die Hausglocke läutet, wenn jemand vorne oder hinten auf den Klingelknopf drückt.', 'ODER'],
  ['Eine Warnlampe leuchtet, ausser wenn beide Schutztüren gemeldet «zu» sind (Signal «zu» = 1).', 'NAND'],
  ['Der Lüfter läuft nur, wenn weder Fenster 1 noch Fenster 2 offen ist (Signal «offen» = 1).', 'NOR'],
  ['Die Waschmaschine startet nur, wenn die Tür zu ist und die Starttaste gedrückt wird.', 'UND'],
];

// Regelkreis
type RGroesse = 'w' | 'x' | 'y' | 'z' | 'e';
const RG_NAME: Record<RGroesse, string> = { w: 'Führungsgrösse', x: 'Regelgrösse', y: 'Stellgrösse', z: 'Störgrösse', e: 'Regeldifferenz' };
const RG_WARUM: Record<RGroesse, string> = {
  w: 'w = Führungsgrösse: der Sollwert, der vorgegeben wird (z. B. Soll-Temperatur).',
  x: 'x = Regelgrösse: der Istwert, der gemessen und zurückgeführt wird.',
  y: 'y = Stellgrösse: Ausgang des Reglers, wirkt über das Stellglied auf die Strecke (z. B. Strom).',
  z: 'z = Störgrösse: wirkt von aussen auf die Strecke und verändert x ungewollt (z. B. Wärmeverluste).',
  e: 'e = Regeldifferenz (Tabellenbuch), in der Fachkunde Regelabweichung: e = w − x.',
};
const RBSP: { name: string; w: string; x: string; y: string; z: string; quelle: string }[] = [
  { name: 'Härteofen', w: 'eingestellte Soll-Temperatur', x: 'gemessene Ist-Temperatur', y: 'Strom in der Heizwicklung', z: 'Wärmeverluste durch die Wand', quelle: TB('458') },
  { name: 'Drehzahlregelung an der CNC-Drehmaschine', w: 'programmierte Soll-Drehzahl', x: 'gemessene Spindeldrehzahl', y: 'Motorspannung vom Regler', z: 'schwankende Schnittkraft', quelle: FK('549') },
  { name: 'Tempomat im Auto', w: 'eingestellte Geschwindigkeit', x: 'gefahrene Geschwindigkeit', y: 'Stellung der Drosselklappe', z: 'Steigung und Gegenwind', quelle: FK('549') },
  { name: 'Füllstand eines Wasserbehälters', w: 'gewünschte Füllhöhe', x: 'gemessene Füllhöhe', y: 'Stellung des Zulaufventils', z: 'schwankender Wasserzulauf', quelle: FK('550') },
  { name: 'Raumheizung mit Thermostat', w: 'eingestellte Raumtemperatur', x: 'gemessene Raumtemperatur', y: 'Öffnung des Heizungsventils', z: 'offenes Fenster', quelle: 'eigenes Beispiel' },
];

type Regler = 'P' | 'I' | 'PI' | 'D' | 'PID' | 'zwei';
const RE_NAME: Record<Regler, string> = { P: 'P-Regler', I: 'I-Regler', PI: 'PI-Regler', D: 'D-Regler', PID: 'PID-Regler', zwei: 'Zweipunktregler' };
const RE_TEXT: Record<Regler, string> = {
  P: 'Er reagiert schnell und proportional, hat aber eine bleibende Regeldifferenz (Schwimmer mit Hebel am Zulaufventil).',
  I: 'Er ist langsamer, beseitigt die Regeldifferenz aber vollständig. Je grösser e, desto schneller verstellt er.',
  PI: 'Er besteht aus zwei parallel geschalteten Reglern: schnell und ohne bleibende Regeldifferenz (Lageregelung NC-Tisch).',
  D: 'Er wirkt nur, solange sich die Regelabweichung ändert, und kann darum nie allein eingesetzt werden.',
  PID: 'Er verbindet alle drei Anteile, greift sehr schnell ein und hebt die Regeldifferenz völlig auf.',
  zwei: 'Er kennt nur EIN und AUS, z. B. ein Bimetallkontakt in der Ofenheizung.',
};
const RE_WARUM: Record<Regler, string> = {
  P: 'P-Regler: schnell, aber bleibende Regeldifferenz.',
  I: 'I-Regler: langsamer, aber keine bleibende Regeldifferenz.',
  PI: 'PI-Regler: P und I parallel, schnell und ohne bleibende Regeldifferenz.',
  D: 'D-Regler: reagiert nur auf Änderungen, nur zusammen mit P, I oder PI.',
  PID: 'PID-Regler: P, I und D parallel, noch schneller als PI, ohne bleibende Regeldifferenz.',
  zwei: 'Zweipunktregler: unstetig, schaltet nur zwischen EIN und AUS (Schaltdifferenz).',
};
const RE_NAH: Record<Regler, Regler[]> = { P: ['I', 'PI', 'D'], I: ['P', 'PI', 'PID'], PI: ['PID', 'P', 'I'], D: ['P', 'PID', 'I'], PID: ['PI', 'P', 'D'], zwei: ['P', 'I', 'PI'] };

// Aussagen für «Fehler finden»
const WAHR_SH = [
  'Bei der löschdominanten Selbsthaltung liegt der AUS-Taster in Reihe zu allen Setzpfaden.',
  'Bei der setzdominanten Selbsthaltung liegt der EIN-Taster parallel zum Haltepfad mit AUS.',
  'Der AUS-Taster wird als Öffner ausgeführt, damit ein Drahtbruch die Anlage ausschaltet.',
  'Werden EIN und AUS gleichzeitig gedrückt, bleibt die löschdominante Schaltung aus.',
  'Der Schliesser –KF1 parallel zum EIN-Taster hält das Relais nach dem Loslassen.',
  'Beim Flipflop SR im Tabellenbuch ist das Rücksetzen dominant.',
];
const FALSCH_SH = [
  'Bei der löschdominanten Selbsthaltung liegt der AUS-Taster parallel zum EIN-Taster.',
  'Der AUS-Taster wird als Schliesser ausgeführt, damit ein Drahtbruch nicht stört.',
  'Werden EIN und AUS gleichzeitig gedrückt, zieht die löschdominante Schaltung an.',
  'Der Schliesser –KF1 liegt in Reihe zum AUS-Taster und schaltet das Relais aus.',
];
const WAHR_RK = [
  'Beim Regeln wird die Regelgrösse x laufend gemessen und zurückgeführt.',
  'Die Steuerkette hat einen offenen Wirkungsweg ohne Rückführung.',
  'Die Störgrösse z wirkt von aussen auf die Regelstrecke.',
  'Die Regeldifferenz ist e = w − x (Fachkunde: Regelabweichung).',
  'Regler und Stellglied bilden zusammen die Regeleinrichtung.',
  'Ein P-Regler ist schnell, hat aber eine bleibende Regeldifferenz.',
];
const FALSCH_RK = [
  'Beim Steuern wird die Steuergrösse x laufend gemessen und zurückgeführt.',
  'Die Störgrösse z ist der Sollwert, den der Bediener vorgibt.',
  'Die Regeldifferenz ist e = x − w, also Istwert minus Sollwert.',
  'Ein I-Regler ist schnell, hat aber eine bleibende Regeldifferenz.',
];

/** RB S. 110: Aufgaben zu logischen Verknüpfungen. */
const RB110 = [
  { name: 'Hubeinrichtung', text: 'Der Hubzylinder darf nur ausfahren (A = 1), wenn der Kolben in der hinteren Endlage ist (E2 = 1), ein Werkstück vorhanden ist (E3 = 1) und das Startventil gedrückt wird (E1 = 1).', x: UND(E('E1'), E('E2'), E('E3')), n: ['E1', 'E2', 'E3'],
    falsch: [ODER(E('E1'), E('E2'), E('E3')), UND(E('E1'), ODER(E('E2'), E('E3'))), ODER(UND(E('E1'), E('E2')), E('E3'))] },
  { name: 'Tafelschere', text: 'Die Antriebskupplung schaltet nur (A = 1), wenn die Lichtschranke das herabgelassene Schutzgitter meldet (E1 = 1) und beide Taster der Zweihandbedienung gedrückt sind (E2 = 1, E3 = 1).', x: UND(E('E1'), E('E2'), E('E3')), n: ['E1', 'E2', 'E3'],
    falsch: [ODER(E('E1'), UND(E('E2'), E('E3'))), UND(E('E1'), ODER(E('E2'), E('E3'))), ODER(E('E1'), E('E2'), E('E3'))] },
  { name: 'Turbine', text: 'Die Wasserzufuhr wird gesperrt (A1 = 1), wenn die Drehzahl zu hoch ist (E1 = 1) oder ein Lager zu heiss ist (E2 = 1) oder die Schmiermittelpumpe ausfällt (E3 = 1). Gleichzeitig leuchtet eine Warnlampe (A2 = A1).', x: ODER(E('E1'), E('E2'), E('E3')), n: ['E1', 'E2', 'E3'],
    falsch: [UND(E('E1'), E('E2'), E('E3')), ODER(UND(E('E1'), E('E2')), E('E3')), UND(ODER(E('E1'), E('E2')), E('E3'))] },
  { name: 'Schliessanlage', text: 'Ein Tresor öffnet (A = 1) nur mit zwei «Schlüsseln»: einer vom Direktor (E1) oder vom Prokuristen (E2), der andere von einem der drei Angestellten (E3, E4, E5).', x: UND(ODER(E('E1'), E('E2')), ODER(E('E3'), E('E4'), E('E5'))), n: ['E1', 'E2', 'E3', 'E4', 'E5'],
    falsch: [ODER(UND(E('E1'), E('E2')), UND(E('E3'), E('E4'), E('E5'))), UND(E('E1'), E('E2'), ODER(E('E3'), E('E4'), E('E5'))), ODER(E('E1'), E('E2'), E('E3'), E('E4'), E('E5'))] },
];
const einsen = (x: Ausdruck, n: string[]) => spalte(x, n).filter((b) => b === 1).length;

export const SORTIER_A1 = UND(E('E1'), E('E2'), E('E3'));
export const SORTIER_A2 = UND(NICHT(E('E1')), E('E2'), NICHT(E('E3')));
export const ABFUELL = UND(ODER(E('E1'), E('E2')), E('E3'));

export const AUFGABEN: Task[] = [
  // ================= Karte steuern =================
  task({
    id: 'lo1', karte: 'steuern', stufe: 1, familie: 'begruenden', src: `${FK('547, 549')}, ${TB('458')}`,
    title: 'Steuern oder Regeln?',
    gen: () => ({ i: rng(0, STEUERN_REGELN.length - 1, 1), o: mische(4) }),
    draw: (p) => (STEUERN_REGELN[p.i][1] ? B.regelkreis() : B.steuerkette()),
    text: (p) => `${STEUERN_REGELN[p.i][0]} Welche Beschreibung passt?`,
    asks: (p) => {
      const r = STEUERN_REGELN[p.i][1] ? 1 : 0;
      return [auswahl('Art', p.o, SR_OPT[r][0], SR_OPT.filter((_, j) => j !== r))];
    },
    tipps: () => ['Wird ein Istwert gemessen und mit einem Sollwert verglichen?', 'Ja → geschlossener Kreis → Regeln. Nein → offene Kette → Steuern.', 'Eine Zeitschaltung oder ein Grenztaster misst keinen Istwert der Zielgrösse.'],
    loesung: (p) => [STEUERN_REGELN[p.i][1] ? 'Regeln: Der Istwert wird gemessen, mit dem Sollwert verglichen und nachgestellt (geschlossener Wirkungskreis).' : 'Steuern: Es wird nichts gemessen und verglichen. Eine Abweichung wird nicht korrigiert (offene Steuerkette).'],
  }),

  task({
    id: 'lo2', karte: 'steuern', stufe: 1, familie: 'bild', src: TB('458'),
    title: 'Steuerkette: Blöcke und Grössen',
    gen: () => ({ f: pick(['block0', 'block1', 'block2', 'w', 'y', 'z', 'x'] as const), o: mische(4) }),
    draw: (p) => B.steuerkette({ frage: p.f }),
    text: (p) => `Das Bild zeigt den Wirkungsplan einer Steuerkette (Beispiel Härteofen: Taster, Relais, Ofen). Wie heisst ${p.f.startsWith('block') ? 'der markierte Block' : 'die markierte Grösse'}?`,
    asks: (p) => {
      if (p.f.startsWith('block')) {
        const B3: [string, string][] = [
          ['Steuergerät', 'Steuergerät: gibt das Signal vor, z. B. der Taster am Härteofen.'],
          ['Stellglied', 'Stellglied: setzt das Signal in Energie um, z. B. das Relais.'],
          ['Steuerstrecke', 'Steuerstrecke: die beeinflusste Anlage, z. B. der Härteofen.'],
          ['Regler', 'Einen Regler gibt es nur im Regelkreis. Die Steuerkette hat keinen Vergleich.'],
        ];
        const i = Number(p.f.slice(5));
        return [auswahl('Block', p.o, B3[i][0], B3.filter((_, j) => j !== i))];
      }
      const G: Record<string, [string, string]> = {
        w: ['Führungsgrösse w', 'w = Führungsgrösse: Vorgabe am Eingang (Soll-Temperatur).'],
        y: ['Stellgrösse y', 'y = Stellgrösse: Ausgang des Stellglieds (Strom).'],
        z: ['Störgrösse z', 'z = Störgrösse: wirkt von aussen (Wärmeverluste).'],
        x: ['Steuergrösse x', 'x = Steuergrösse: die beeinflusste Grösse am Ausgang (Ist-Temperatur). In der Steuerkette heisst sie nicht Regelgrösse.'],
      };
      const alle = Object.keys(G);
      return [auswahl('Grösse', p.o, G[p.f][0], alle.filter((k) => k !== p.f).map((k) => G[k]))];
    },
    tipps: () => ['Die Steuerkette läuft von links nach rechts: Steuergerät → Stellglied → Steuerstrecke.', 'w kommt hinein, y geht zur Strecke, z stört von oben, x kommt heraus.', 'Im Tabellenbuch heisst x in der Steuerkette «Steuergrösse», im Regelkreis «Regelgrösse».'],
    loesung: () => ['Steuergerät (Taster) → Stellglied (Relais) → Steuerstrecke (Härteofen).', 'w Führungsgrösse, y Stellgrösse, z Störgrösse, x Steuergrösse. x wirkt nicht zurück: offener Wirkungsweg.'],
  }),

  task({
    id: 'lo3', karte: 'steuern', stufe: 2, familie: 'begruenden', src: FK('548'),
    title: 'Steuerungsarten nach der Signalverarbeitung',
    gen: () => ({ i: rng(0, ST_BSP.length - 1, 1), o: mische(3) }),
    draw: () => B.eva(),
    text: (p) => `${ST_BSP[p.i][0]} Welche Steuerungsart ist das?`,
    asks: (p) => {
      const r = ST_BSP[p.i][1], alle: ArtSt[] = ['verkn', 'zeit', 'prozess'];
      return [auswahl('Steuerungsart', p.o, ST_NAME[r], alle.filter((a) => a !== r).map((a) => [ST_NAME[a], ST_WARUM[a]] as [string, string]))];
    },
    tipps: () => ['Gibt es Schritte nacheinander oder nur eine Bedingung?', 'Schritte nach Zeit → zeitabhängig. Schritte nach Rückmeldung → prozessabhängig.', 'Nur eine Bedingung aus mehreren Signalen → Verknüpfungssteuerung.'],
    loesung: (p) => [ST_WARUM[ST_BSP[p.i][1]], 'Prozessabhängige Ablaufsteuerungen sind sicherer als zeitabhängige: Ein fehlerhafter Schritt hält den Ablauf an.'],
  }),

  task({
    id: 'lo4', karte: 'steuern', stufe: 1, familie: 'begruenden', src: FK('547, 554'),
    title: 'EVA-Prinzip: Bauteile zuordnen',
    gen: () => ({ i: rng(0, EVA_BSP.length - 1, 1), o: mische(3) }),
    draw: () => B.eva(),
    text: (p) => `Steuerungen arbeiten nach dem EVA-Prinzip. Wohin gehört das Bauteil «${EVA_BSP[p.i][0]}»?`,
    asks: (p) => {
      const r = EVA_BSP[p.i][1];
      return [auswahl('Teil', p.o, EVA_NAME[r], [0, 1, 2].filter((j) => j !== r).map((j) => [EVA_NAME[j], EVA_WARUM[j]] as [string, string]))];
    },
    tipps: () => ['E = Eingabe, V = Verarbeitung, A = Ausgabe.', 'Meldet das Bauteil etwas, verknüpft es Signale oder bewegt es etwas?', 'Schalter und Sensoren melden, Relais und Ventile verknüpfen, Zylinder und Motoren bewegen.'],
    loesung: (p) => [EVA_WARUM[EVA_BSP[p.i][1]]],
  }),

  task({
    id: 'lo5', karte: 'steuern', stufe: 2, familie: 'begruenden', src: FK('548, 552'),
    title: 'Ablaufsteuerung und Programmierung',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: (p) => (p.q === 0 ? B.eva({ hervor: 1 }) : B.eva({ hervor: 1, titel: 'Verarbeitung: verbunden oder gespeichert' })),
    text: (p) => (p.q === 0
      ? 'Warum sind prozessabhängige Ablaufsteuerungen sicherer als zeitabhängige?'
      : 'Wie unterscheidet sich eine verbindungsprogrammierte Steuerung von einer speicherprogrammierten Steuerung (SPS)?'),
    asks: (p) => (p.q === 0
      ? [auswahl('Grund', p.o, 'Der nächste Schritt startet erst nach der Rückmeldung.', [
        ['Die Schritte laufen nach einer fest eingestellten Zeit ab.', 'Das ist die zeitabhängige Steuerung. Sie macht weiter, auch wenn ein Schritt fehlt.'],
        ['Die Signale werden nur mit UND und ODER verknüpft.', 'Das beschreibt eine Verknüpfungssteuerung, keine Ablaufsteuerung.'],
        ['Die Steuerung misst den Istwert und vergleicht ihn.', 'Messen und Vergleichen ist Regeln, nicht Steuern.'],
      ])]
      : [auswahl('Unterschied', p.o, 'Bei der SPS legt ein Programm den Ablauf fest.', [
        ['Bei der SPS legen Leitungen den Ablauf fest.', 'Umgekehrt: Bei der verbindungsprogrammierten Steuerung bestimmen Bauteile und Leitungen den Ablauf.'],
        ['Bei der SPS ist der Ablauf fest verdrahtet.', 'Fest verdrahtet ist die verbindungsprogrammierte Steuerung. Änderung = neu verlegen.'],
        ['Bei der SPS wird der Istwert zurückgeführt.', 'Eine Rückführung macht eine Regelung aus, nicht die Art der Programmierung.'],
      ])]),
    tipps: (p) => (p.q === 0 ? ['Was passiert, wenn ein Schritt nicht fertig wird?', 'Zeitabhängig: Der nächste Schritt kommt trotzdem.', 'Prozessabhängig: Ein Signalgeber muss zuerst «fertig» melden.'] : ['Wo steckt der Ablauf: in den Leitungen oder im Speicher?', 'Pneumatische Steuerung nach Schaltplan: Leitungen.', 'SPS: Programm im Speicher, Änderung ohne Umverdrahten.']),
    loesung: (p) => [p.q === 0 ? 'Prozessabhängig: Jeder Schritt wartet auf die Rückmeldung des vorigen. Fehlt sie, bleibt die Anlage stehen statt Schaden anzurichten.' : 'Verbindungsprogrammiert: Ablauf durch Bauteile und Leitungen fest vorgegeben, Änderung = neu verdrahten. SPS: Ablauf im Programm, Änderung im Speicher.'],
  }),

  // ================= Karte signale =================
  task({
    id: 'lo6', karte: 'signale', stufe: 1, familie: 'bild', src: FK('554'),
    title: 'Signalart im Diagramm',
    gen: () => ({ a: pick(SIG_OPT), o: mische(3) }),
    draw: (p) => B.signalBild(p.a, { frage: true }),
    text: () => 'Welche Signalart zeigt der Verlauf über der Zeit?',
    asks: (p) => [auswahl('Signal', p.o, SIG_LANG[p.a], SIG_OPT.filter((s) => s !== p.a).map((s) => [SIG_LANG[s], SIG_WARUM[s]] as [string, string]))],
    tipps: () => ['Wie viele verschiedene Werte kann das Signal annehmen?', 'Beliebig viele, stufenlos → analog. Endlich viele Stufen → digital.', 'Nur zwei Werte (0 und 1) → binär.'],
    loesung: (p) => [SIG_WARUM[p.a], 'Bild aus der Fachkunde: analog = Kugel, digital = Würfel, binär = Münze.'],
  }),

  task({
    id: 'lo7', karte: 'signale', stufe: 1, familie: 'begruenden', src: FK('554'),
    title: 'Signalart am Beispiel',
    gen: () => ({ i: rng(0, SIG_BSP.length - 1, 1), o: mische(3) }),
    draw: (p) => B.signalBild(SIG_BSP[p.i][1]),
    text: (p) => `${SIG_BSP[p.i][0]} Welche Signalart ist das?`,
    asks: (p) => { const a = SIG_BSP[p.i][1]; return [auswahl('Signal', p.o, SIG_LANG[a], SIG_OPT.filter((s) => s !== a).map((s) => [SIG_LANG[s], SIG_WARUM[s]] as [string, string]))]; },
    tipps: () => ['Stufenlos, gestuft oder nur zwei Zustände?', 'Zählen und Impulse geben immer gestufte (diskrete) Werte.', 'Schalter, Taster, Lichtschranke: nur EIN oder AUS.'],
    loesung: (p) => [SIG_WARUM[SIG_BSP[p.i][1]]],
  }),

  task({
    id: 'lo8', karte: 'signale', stufe: 1, familie: 'rechnen', src: `${FK('557')}, ${RB('108')}`,
    title: 'Anzahl Kombinationen',
    gen: erst({ n: 3 }, () => ({ n: rng(2, 6, 1) })),
    draw: (p) => (p.n <= 3 ? B.tabelle([...N3.slice(0, p.n), 'A'], belegungen(N3.slice(0, p.n)).map((b) => [...N3.slice(0, p.n).map((k) => b[k]), '?'])) : B.gatterBild('UND', { ein: Array.from({ length: p.n }, (_, i) => ({ n: `E${i + 1}` })) })),
    text: (p) => `Eine Verknüpfung hat ${p.n} Eingänge. Wie viele Zeilen (Kombinationen) hat die vollständige Funktionstabelle?`,
    asks: (p) => [ganz('Zeilen', kombinationen(p.n))],
    fehler: (p) => (2 * p.n === kombinationen(p.n) ? [] : [{ ask: 0, v: 2 * p.n, msg: `Nicht 2 · ${p.n}, sondern 2 hoch ${p.n}: Jeder Eingang verdoppelt die Zahl der Kombinationen.` }]),
    tipps: (p) => ['Jeder Eingang kann 0 oder 1 sein.', 'Ein weiterer Eingang verdoppelt die Anzahl Zeilen.', `Zeilen = 2^n = 2^${p.n}.`],
    loesung: (p) => [eq('Zeilen = 2^n'), eq(`Zeilen = 2^${p.n} = ${kombinationen(p.n)}`), 'Oft schreibt man nur die Zeilen mit A = 1 auf (Kurzform).'],
  }),

  task({
    id: 'lo9', karte: 'signale', stufe: 2, familie: 'umgekehrt', src: FK('557'),
    title: 'Eingänge aus der Tabellenlänge',
    gen: () => ({ n: rng(1, 6, 1) }),
    draw: () => B.tabelle(['E…', 'A'], [['…', '…'], ['…', '…']], { titel: 'Funktionstabelle' }),
    text: (p) => `Die vollständige Funktionstabelle einer Steuerung hat ${kombinationen(p.n)} Zeilen. Wie viele Eingänge hat die Steuerung?`,
    asks: (p) => [ganz('Eingänge', p.n)],
    fehler: (p) => (kombinationen(p.n) / 2 === p.n ? [] : [{ ask: 0, v: kombinationen(p.n) / 2, msg: 'Nicht durch 2 teilen. Gesucht ist n mit 2^n = Anzahl Zeilen.' }]),
    tipps: () => ['Zeilen = 2^n.', 'Wie oft musst du 2 mit sich selbst malnehmen?', '2, 4, 8, 16, 32, 64 → 1, 2, 3, 4, 5, 6 Eingänge.'],
    loesung: (p) => [eq('Zeilen = 2^n'), eq(`2^${p.n} = ${kombinationen(p.n)} → n = ${p.n}`)],
  }),

  task({
    id: 'lo10', karte: 'signale', stufe: 1, familie: 'begruenden', src: FK('555'),
    title: 'Signalgeber: Taster, Stellschalter, NOT-AUS',
    gen: () => ({ s: pick(Object.keys(SCH_NAME) as Schalter[]), o: mische(4) }),
    draw: () => B.kontaktplan('reihe', { titel: 'Signalgeber im Stromlaufplan' }),
    text: (p) => `${SCH_TEXT[p.s]} Welcher Signalgeber ist das?`,
    asks: (p) => [auswahl('Signalgeber', p.o, SCH_NAME[p.s], (Object.keys(SCH_NAME) as Schalter[]).filter((s) => s !== p.s).map((s) => [SCH_NAME[s], `${SCH_NAME[s]}: ${SCH_TEXT[s]}`] as [string, string]))],
    tipps: () => ['Gibt er ein kurzes Signal oder ein Dauersignal?', 'Tastschalter: nur während dem Drücken. Stellschalter: rastet ein.', 'NOT-AUS ist ein Stellschalter mit roter Pilzkappe. Grenztaster werden von Nocken betätigt.'],
    loesung: (p) => [`${SCH_NAME[p.s]}: ${SCH_TEXT[p.s]}`],
  }),

  // ================= Karte grund =================
  task({
    id: 'lo11', karte: 'grund', stufe: 1, familie: 'bild', src: `${TB('455')}, ${RB('107–109')}`,
    title: 'Logiksymbol erkennen',
    gen: () => ({ g: pick(['UND', 'ODER', 'NICHT', 'NAND', 'NOR', 'XOR'] as Gatter[]), o: mische(4) }),
    draw: (p) => B.gatterBild(p.g),
    text: () => 'Welche Grundfunktion zeigt das Symbol im Funktionsplan (Logikplan)?',
    asks: (p) => [auswahl('Funktion', p.o, B.NAME[p.g], NAH[p.g].map((g) => [B.NAME[g], `${B.NAME[g]}: Symbol «${B.SYMBOL[g]}»${['NAND', 'NOR', 'NICHT'].includes(g) ? ' mit Kreis am Ausgang' : ''}.`] as [string, string]))],
    tipps: () => ['Schau auf das Zeichen im Kasten: &, ≥1, 1 oder =1.', 'Ein kleiner Kreis am Ausgang heisst: Ergebnis umkehren (Negation).', '& mit Kreis = NAND, ≥1 mit Kreis = NOR, 1 mit Kreis = NICHT.'],
    loesung: (p) => [`${B.NAME[p.g]}: Symbol «${B.SYMBOL[p.g]}»${['NAND', 'NOR', 'NICHT'].includes(p.g) ? ' mit Negationskreis am Ausgang' : ''}.`, REGEL[p.g]],
  }),

  task({
    id: 'lo12', karte: 'grund', stufe: 1, familie: 'rechnen', src: TB('455'),
    title: 'Ausgang zweier Symbole',
    gen: () => {
      const g1 = pick(G2); let g2 = pick(G2); while (g2 === g1) g2 = pick(G2);
      return { g1, g2, e1: pick([0, 1] as Bit[]), e2: pick([0, 1] as Bit[]), o: mische(4) };
    },
    draw: (p) => B.gatterBild(p.g1, { ein: [{ n: 'E1', v: p.e1 }, { n: 'E2', v: p.e2 }], aus: 'A1 = ?' }),
    text: (p) => `An den Eingängen liegt E1 = ${p.e1} und E2 = ${p.e2}. Das Bild zeigt das ${KURZ[p.g1]}-Symbol mit Ausgang A1. Dieselben Signale gehen auch auf ein ${KURZ[p.g2]}-Symbol mit Ausgang A2. Welche Werte haben A1 und A2?`,
    asks: (p) => [paarFrage('Ausgänge', p.o, 'A1', 'A2', gatter(p.g1, p.e1, p.e2), gatter(p.g2, p.e1, p.e2), (x, y) => `Prüfe nochmals: ${REGEL[p.g1]} ${REGEL[p.g2]}${x === gatter(p.g1, p.e1, p.e2) ? '' : ' A1 stimmt nicht.'}${y === gatter(p.g2, p.e1, p.e2) ? '' : ' A2 stimmt nicht.'}`)],
    tipps: (p) => [REGEL[p.g1], REGEL[p.g2], 'Suche die Zeile E1, E2 in der Funktionstabelle der beiden Symbole.'],
    loesung: (p) => [`${KURZ[p.g1]}: A1 = ${gatter(p.g1, p.e1, p.e2)}. ${REGEL[p.g1]}`, `${KURZ[p.g2]}: A2 = ${gatter(p.g2, p.e1, p.e2)}. ${REGEL[p.g2]}`],
  }),

  task({
    id: 'lo13', karte: 'grund', stufe: 2, familie: 'bild', src: TB('455'),
    title: 'Funktionstabelle zum Symbol',
    gen: () => ({ g: pick(G2), o: mische(4) }),
    draw: (p) => B.gatterBild(p.g),
    text: () => 'Wie lautet die Spalte A der Funktionstabelle für dieses Symbol? Reihenfolge wie im Tabellenbuch: E1 E2 = 0 0, 0 1, 1 0, 1 1.',
    asks: (p) => [auswahl('Spalte A', p.o, spalteText(GSPALTE(p.g)), NAH[p.g].filter((g) => g !== 'NICHT').slice(0, 3).map((g) => [spalteText(GSPALTE(g)), `${spalteText(GSPALTE(g))} gehört zu ${B.NAME[g]}.`] as [string, string]))],
    tipps: (p) => ['Erkenne zuerst das Symbol (&, ≥1, =1, Kreis am Ausgang?).', REGEL[p.g], 'Gehe die vier Zeilen der Reihe nach durch.'],
    loesung: (p) => [`${B.NAME[p.g]}: Spalte A = ${spalteText(GSPALTE(p.g))}.`, REGEL[p.g]],
    loesungsbild: (p) => B.tabelle(['E1', 'E2', 'A'], belegungen(['E1', 'E2']).map((b) => [b.E1, b.E2, gatter(p.g, b.E1, b.E2)])),
  }),

  task({
    id: 'lo14', karte: 'grund', stufe: 2, familie: 'umgekehrt', src: TB('455'),
    title: 'Funktion aus der Funktionstabelle',
    gen: () => ({ g: pick(G2), o: mische(4) }),
    draw: (p) => B.tabelle(['E1', 'E2', 'A'], belegungen(['E1', 'E2']).map((b) => [b.E1, b.E2, gatter(p.g, b.E1, b.E2)])),
    text: () => 'Welche Verknüpfung hat diese Funktionstabelle?',
    asks: (p) => [auswahl('Funktion', p.o, B.NAME[p.g], NAH[p.g].map((g) => [B.NAME[g], `${B.NAME[g]} hätte die Spalte ${spalteText(GSPALTE(g))}.`] as [string, string]))],
    tipps: () => ['Zähle, wie oft A = 1 ist.', 'Nur einmal 1 (unten) → UND. Nur einmal 0 (unten) → NAND. Einmal 1 (oben) → NOR. Einmal 0 (oben) → ODER.', 'Zweimal 1 in der Mitte → XOR (Eingänge verschieden).'],
    loesung: (p) => [`Spalte A = ${spalteText(GSPALTE(p.g))} → ${B.NAME[p.g]}.`, REGEL[p.g]],
  }),

  task({
    id: 'lo15', karte: 'grund', stufe: 2, familie: 'bild', src: `${TB('455')}, ${RB('107–109')}, ${FK('556–558')}`,
    title: 'Stromlaufplan: welche Verknüpfung?',
    gen: () => ({ a: pick(['reihe', 'parallel', 'oeffner', 'oeffnerParallel', 'oeffnerReihe'] as B.Kontaktschaltung[]), o: mische(4) }),
    draw: (p) => B.kontaktplan(p.a),
    text: () => 'Die Taster E1 und E2 schalten die Leuchte A. Welche Verknüpfung verwirklicht die Schaltung? (Schliesser: in Ruhe offen. Öffner: in Ruhe geschlossen.)',
    asks: (p) => {
      const G: Record<B.Kontaktschaltung, Gatter> = { reihe: 'UND', parallel: 'ODER', oeffner: 'NICHT', oeffnerParallel: 'NAND', oeffnerReihe: 'NOR' };
      const g = G[p.a];
      return [auswahl('Funktion', p.o, B.NAME[g], NAH[g].map((x) => [B.NAME[x], `${B.NAME[x]}: ${REGEL[x]}`] as [string, string]))];
    },
    tipps: () => ['Wann fliesst Strom durch die Leuchte?', 'Schliesser in Reihe: alle müssen gedrückt sein. Schliesser parallel: einer genügt.', 'Öffner unterbrechen beim Drücken: Öffner = Umkehrung (NICHT).'],
    loesung: (p) => [({
      reihe: 'Zwei Schliesser in Reihe: Die Leuchte brennt nur, wenn E1 UND E2 gedrückt sind → UND.',
      parallel: 'Zwei Schliesser parallel: Ein gedrückter Taster genügt → ODER.',
      oeffner: 'Ein Öffner: Gedrückt (E = 1) → Kreis offen → A = 0. Losgelassen → A = 1 → NICHT.',
      oeffnerParallel: 'Zwei Öffner parallel: Die Leuchte geht nur aus, wenn beide gedrückt sind → UND-NICHT (NAND).',
      oeffnerReihe: 'Zwei Öffner in Reihe: Die Leuchte brennt nur, wenn keiner gedrückt ist → ODER-NICHT (NOR).',
    } as Record<B.Kontaktschaltung, string>)[p.a]],
  }),

  task({
    id: 'lo16', karte: 'grund', stufe: 2, familie: 'begruenden', src: `${FK('556–558')}, ${RB('107–109')}`,
    title: 'Pneumatisch und elektrisch verwirklichen',
    gen: () => ({ q: rng(0, 5, 1), o: mische(4) }),
    draw: (p) => B.gatterBild((['UND', 'ODER', 'NICHT'] as Gatter[])[p.q % 3]),
    text: (p) => `Mit welchem ${p.q < 3 ? 'pneumatischen Bauteil' : 'elektrischen Aufbau'} verwirklicht man die ${KURZ[(['UND', 'ODER', 'NICHT'] as Gatter[])[p.q % 3]]}-Verknüpfung?`,
    asks: (p) => {
      const L = p.q < 3 ? REAL_P : REAL_E, r = p.q % 3;
      return [auswahl('Bauteil', p.o, L[r][0], L.filter((_, j) => j !== r))];
    },
    tipps: () => ['UND: alle Signale nötig. ODER: eines genügt. NICHT: umkehren.', 'Pneumatik: Zweidruckventil, Wechselventil, 3/2-Wegeventil.', 'Elektrik: Reihe, parallel, Öffner.'],
    loesung: (p) => [(p.q < 3 ? REAL_P : REAL_E)[p.q % 3][1]],
  }),

  task({
    id: 'lo17', karte: 'grund', stufe: 1, familie: 'rechnen', src: `${TB('455')}, ${RB('108–109')}`,
    title: 'Funktionsgleichung der Grundfunktion',
    gen: () => ({ g: pick(['UND', 'ODER', 'NAND', 'NOR'] as Gatter[]), s: sw(), o: mische(4) }),
    draw: (p) => B.gatterBild(p.g),
    text: (p) => `Wie lautet die Funktionsgleichung für ${B.NAME[p.g]}? (${swName(p.s)}, Überstrich = NICHT)`,
    asks: (p) => {
      const andere = (['UND', 'ODER', 'NAND', 'NOR'] as Gatter[]).filter((g) => g !== p.g);
      const pickN = NAH[p.g].filter((g) => g !== 'XOR' && andere.includes(g)).concat(andere).filter((g, i, a) => a.indexOf(g) === i).slice(0, 3);
      return [auswahl('Gleichung', p.o, gleichung(GAUSDRUCK[p.g], p.s, 'html'), pickN.map((g) => [gleichung(GAUSDRUCK[g], p.s, 'html'), `Das ist die Gleichung für ${B.NAME[g]}.`] as [string, string]))];
    },
    tipps: (p) => [p.s === 'tb' ? 'Tabellenbuch: * heisst UND, + heisst ODER.' : 'Rechenbuch: ∧ heisst UND, ∨ heisst ODER.', 'Ein Strich über einem Teil heisst NICHT (umgekehrt).', 'NAND und NOR: Strich über der ganzen Verknüpfung.'],
    loesung: (p) => [`${B.NAME[p.g]}: ${gleichung(GAUSDRUCK[p.g], p.s)}`, `Andere Schreibweise: ${gleichung(GAUSDRUCK[p.g], p.s === 'tb' ? 'rb' : 'tb')}`],
  }),

  // ================= Karte verkn =================
  task({
    id: 'lo18', karte: 'verkn', stufe: 2, familie: 'bild', src: `${RB('109')}, ${FK('558')}`,
    title: 'Logikplan: Zwischensignal und Ausgang',
    gen: () => {
      const n = zufallNetz(), b = belegungen(N3)[rng(0, 7, 1)];
      return { n, b, o: mische(4) };
    },
    draw: (p) => B.logikplan(p.n, { werte: p.b }),
    text: (p) => `Am Logikplan liegen die Signale ${bel(p.b, N3)} (Kreis am Eingang = negiert). Welche Werte haben das Zwischensignal X und der Ausgang A?`,
    asks: (p) => {
      const x = wert(B.netzX(p.n), p.b), a = wert(B.netzAusdruck(p.n), p.b);
      return [paarFrage('Signale', p.o, 'X', 'A', x, a, (xx, aa) => (xx !== x ? 'X stimmt nicht. Rechne zuerst das linke Symbol aus (Kreis = Eingang umkehren).' : `X stimmt, aber A nicht. Verknüpfe X = ${x} mit E3 im rechten Symbol.`))];
    },
    tipps: () => ['Logikpläne liest man von links nach rechts.', 'Ein Kreis am Eingang kehrt das Signal um, bevor es in das Symbol geht.', 'Zuerst X aus E1 und E2, dann A aus X und E3.'],
    loesung: (p) => {
      const x = wert(B.netzX(p.n), p.b), a = wert(B.netzAusdruck(p.n), p.b);
      return [`X = ${schreibe(B.netzX(p.n), 'tb')} = ${x}`, `A = ${schreibe(B.netzAusdruck(p.n), 'tb')} = ${a}`];
    },
  }),

  task({
    id: 'lo19', karte: 'verkn', stufe: 2, familie: 'rechnen', src: `${RB('109')}, ${FK('557–558')}`,
    title: 'Funktionstabelle aus dem Logikplan',
    gen: () => ({ n: zufallNetz(), o: mische(4) }),
    draw: (p) => B.logikplan(p.n),
    text: () => 'Bestimme die Spalte A der Funktionstabelle. Reihenfolge: E1 E2 E3 = 000, 001, 010, 011, 100, 101, 110, 111 (E3 wechselt am schnellsten).',
    asks: (p) => {
      const r = spN(p.n);
      return [auswahl('Spalte A', p.o, spalteText(r), andereNetze(p.n, 3).map((m) => { const s = spN(m); return [spalteText(s), `Zeile ${abweichung(s, r)} (${zeileText(abweichung(s, r), N3)}) stimmt nicht.`] as [string, string]; }))];
    },
    tipps: () => ['Mach eine Tabelle mit 8 Zeilen und rechne für jede Zeile zuerst X, dann A.', 'Kreis am Eingang: Signal umkehren.', 'Kontrolle: Zähle die Einsen. UND gibt wenige, ODER viele.'],
    loesung: (p) => [`A = ${schreibe(B.netzAusdruck(p.n), 'tb')}`, `Spalte A = ${spalteText(spN(p.n))}`],
    loesungsbild: (p) => B.tabelle(['E1', 'E2', 'E3', 'X', 'A'], belegungen(N3).map((b) => [b.E1, b.E2, b.E3, wert(B.netzX(p.n), b), wert(B.netzAusdruck(p.n), b)]), { ausSpalten: 2 }),
  }),

  task({
    id: 'lo20', karte: 'verkn', stufe: 2, familie: 'rechnen', src: `${RB('109')}, ${TB('455')}`,
    title: 'Funktionsgleichung aus dem Logikplan',
    gen: () => ({ n: zufallNetz(), s: sw(), o: mische(4) }),
    draw: (p) => B.logikplan(p.n),
    text: (p) => `Wie lautet die Funktionsgleichung zum Logikplan? (${swName(p.s)}, Überstrich = NICHT)`,
    asks: (p) => [auswahl('Gleichung', p.o, gleichung(B.netzAusdruck(p.n), p.s, 'html'), andereNetze(p.n, 3).map((m) => [gleichung(B.netzAusdruck(m), p.s, 'html'), 'Vergleiche Symbol für Symbol: &, ≥1 und die Kreise an den Eingängen.'] as [string, string]))],
    tipps: () => ['Schreibe zuerst X für das linke Symbol.', 'Dann setze X in das rechte Symbol ein. Klammern um X!', 'Kreis am Eingang = Strich über diesem Eingang.'],
    loesung: (p) => [`X = ${schreibe(B.netzX(p.n), p.s)}`, gleichung(B.netzAusdruck(p.n), p.s)],
  }),

  task({
    id: 'lo21', karte: 'verkn', stufe: 3, familie: 'umgekehrt', src: `${RB('108–109')}, ${FK('557')}`,
    title: 'Funktionsgleichung aus der Tabelle',
    gen: () => ({ n: zufallNetz(), s: sw(), o: mische(4) }),
    draw: (p) => B.tabelle(['E1', 'E2', 'E3', 'A'], belegungen(N3).map((b) => [b.E1, b.E2, b.E3, wert(B.netzAusdruck(p.n), b)])),
    text: (p) => `Welche Funktionsgleichung passt zur Funktionstabelle? (${swName(p.s)}, Überstrich = NICHT)`,
    asks: (p) => {
      const r = spN(p.n);
      return [auswahl('Gleichung', p.o, gleichung(B.netzAusdruck(p.n), p.s, 'html'), andereNetze(p.n, 3).map((m) => { const z = abweichung(spN(m), r); return [gleichung(B.netzAusdruck(m), p.s, 'html'), `Diese Gleichung passt nicht in Zeile ${z} (${zeileText(z, N3)}).`] as [string, string]; }))];
    },
    tipps: () => ['Prüfe jede Gleichung an einzelnen Zeilen, nicht an allen auf einmal.', 'Nimm Zeilen, in denen sich die Gleichungen unterscheiden, z. B. 000 und 111.', 'Eine falsche Zeile genügt, um eine Gleichung auszuschliessen.'],
    loesung: (p) => [gleichung(B.netzAusdruck(p.n), p.s), `Kontrolle: Spalte A = ${spalteText(spN(p.n))}`],
  }),

  task({
    id: 'lo22', karte: 'verkn', stufe: 2, familie: 'umgekehrt', src: RB('108–109'),
    title: 'Welche Kombination schaltet ein?',
    gen: () => {
      for (;;) {
        const n = zufallNetz(), s = spN(n), eins = s.map((b, i) => (b ? i : -1)).filter((i) => i >= 0), null0 = s.map((b, i) => (b ? -1 : i)).filter((i) => i >= 0);
        if (eins.length < 1 || null0.length < 3) continue;
        const r = pick(eins), fx = mische(null0.length).slice(0, 3).map((i) => null0[i]);
        return { n, r, fx, s: sw(), o: mische(4) };
      }
    },
    draw: (p) => B.logikplan(p.n),
    text: (p) => `Für welche Eingangskombination wird A = 1? Gleichung: ${gleichung(B.netzAusdruck(p.n), p.s)}`,
    asks: (p) => [auswahl('Kombination', p.o, zeileText(p.r + 1, N3), p.fx.map((i: number) => [zeileText(i + 1, N3), `Hier wird A = 0. Setze die Werte in die Gleichung ein.`] as [string, string]))],
    tipps: () => ['Setze jede Kombination in die Gleichung ein.', 'Strich = umkehren. Zuerst die Klammer ausrechnen.', 'Bei UND muss jeder Teil 1 sein, bei ODER genügt ein Teil.'],
    loesung: (p) => [`${zeileText(p.r + 1, N3)} → A = 1`, gleichung(B.netzAusdruck(p.n), p.s)],
  }),

  task({
    id: 'lo23', karte: 'verkn', stufe: 2, familie: 'kette', src: `${FK('553, 558')}, ${RB('110')} Nr. 4`,
    title: 'Sortierweiche: lange und kurze Werkstücke',
    gen: erst({ b: { E1: 0, E2: 1, E3: 0 } as Belegung, o: mische(4) }, () => ({ b: belegungen(N3)[rng(0, 7, 1)], o: mische(4) })),
    draw: (p) => B.gatterBild('UND', { ein: [{ n: 'E1', neg: true, v: p.b.E1 }, { n: 'E2', v: p.b.E2 }, { n: 'E3', neg: true, v: p.b.E3 }], aus: 'A2', titel: 'Logikplan für A2 (kurzes Werkstück)' }),
    text: (p) => `Drei Sensoren E1, E2, E3 sitzen am Förderband. Ein langes Werkstück deckt kurz alle drei ab: ${gleichung(SORTIER_A1, 'rb', 'html', 'A1')} (Weiche auf Bahn 1). Ein kurzes deckt nur den mittleren ab: ${gleichung(SORTIER_A2, 'rb', 'html', 'A2')} (Bahn 2). Gerade melden ${bel(p.b, N3)}. Welche Ausgänge sind 1?`,
    asks: (p) => [paarFrage('Ausgänge', p.o, 'A1', 'A2', wert(SORTIER_A1, p.b), wert(SORTIER_A2, p.b), () => 'A1 braucht alle drei Sensoren. A2 braucht nur E2, und E1 und E3 müssen 0 sein.')],
    tipps: () => ['A1: E1 UND E2 UND E3.', 'A2: E2, aber NICHT E1 und NICHT E3.', 'Beide können nie gleichzeitig 1 sein.'],
    loesung: (p) => [`A1 = ${wert(SORTIER_A1, p.b)}: ${gleichung(SORTIER_A1, 'rb', 'html', 'A1')}`, `A2 = ${wert(SORTIER_A2, p.b)}: ${gleichung(SORTIER_A2, 'rb', 'html', 'A2')}`, 'Bei allen anderen Kombinationen bleibt die Weiche, wo sie ist (sie wird gespeichert).'],
  }),

  task({
    id: 'lo24', karte: 'verkn', stufe: 2, familie: 'kette', src: `${RB('109')}, Beispiel Abfüllanlage`,
    title: 'Abfüllanlage am Silo',
    gen: () => ({ s: sw(), o: mische(4) }),
    draw: () => B.logikplan({ g1: 'ODER', a: { n: 'E1' }, b: { n: 'E2' }, g2: 'UND', c: { n: 'E3' } }),
    text: (p) => `Der Schieber eines Silos öffnet (A = 1), wenn der linke Schalter (E1) oder der rechte Schalter (E2) gedrückt ist und der Behälter genau darunter steht (E3). Wie lautet die Funktionsgleichung (${swName(p.s)}), und in wie vielen der 8 Zeilen ist A = 1?`,
    asks: (p) => [
      auswahl('Gleichung', p.o, gleichung(ABFUELL, p.s, 'html'), [
        [gleichung(ODER(E('E1'), UND(E('E2'), E('E3'))), p.s, 'html'), 'So öffnet der linke Schalter auch ohne Behälter. Die Klammer muss um E1 und E2.'],
        [gleichung(UND(E('E1'), E('E2'), E('E3')), p.s, 'html'), 'So müssten beide Schalter gedrückt sein. Gefordert ist E1 ODER E2.'],
        [gleichung(ODER(UND(E('E1'), E('E2')), E('E3')), p.s, 'html'), 'So öffnet der Schieber schon, wenn nur der Behälter darunter steht.'],
      ]),
      ganz('Zeilen mit A = 1', einsen(ABFUELL, N3)),
    ],
    fehler: () => [{ ask: 1, v: 1, msg: 'Nicht nur eine Zeile: E1, E2 oder beide gedrückt, je mit E3 = 1.' }, { ask: 1, v: 7, msg: 'So viele Einsen hätte ein ODER mit drei Eingängen. Hier muss E3 = 1 sein.' }],
    tipps: () => ['ODER vor UND: Die Klammer sorgt dafür, dass E1 ODER E2 zuerst verknüpft wird.', 'A = 1 nur bei E3 = 1. Das sind 4 Zeilen.', 'Von diesen 4 Zeilen fällt die mit E1 = E2 = 0 weg.'],
    loesung: (p) => [eq('Zeilen = 2^n'), eq('Zeilen = 2^3 = 8'), gleichung(ABFUELL, p.s), `Spalte A = ${spalteText(spalte(ABFUELL, N3))}`, `A = 1 in ${einsen(ABFUELL, N3)} Zeilen (E1 E2 E3 = 011, 101, 111).`],
  }),

  task({
    id: 'lo25', karte: 'verkn', stufe: 3, familie: 'kette', src: `${RB('110')}, Nr. 1–3 und 6`,
    title: 'Funktionsgleichung aus dem Auftrag',
    gen: erst({ i: 0, s: 'rb' as Schreib, o: mische(4) }, () => ({ i: rng(0, RB110.length - 1, 1), s: sw(), o: mische(4) })),
    draw: (p) => {
      const a = RB110[p.i];
      if (a.name === 'Schliessanlage') return B.logikplanZwei();
      return B.gatterBild(a.x.t === 'UND' ? 'UND' : 'ODER', { ein: a.n.map((n) => ({ n })), aus: a.name === 'Turbine' ? 'A1' : 'A', ohneSymbol: true });
    },
    text: (p) => `${RB110[p.i].name}: ${RB110[p.i].text} Wie lautet die Funktionsgleichung (${swName(p.s)}), und in wie vielen Zeilen der vollständigen Funktionstabelle ist der Ausgang 1?`,
    asks: (p) => {
      const a = RB110[p.i], aus = a.name === 'Turbine' ? 'A1' : 'A';
      return [
        auswahl('Gleichung', p.o, gleichung(a.x, p.s, 'html', aus), a.falsch.map((f) => [gleichung(f, p.s, 'html', aus), 'Lies den Auftrag Wort für Wort: «und» = UND, «oder» = ODER. Wo steht die Klammer?'] as [string, string])),
        ganz('Zeilen mit 1', einsen(a.x, a.n)),
      ];
    },
    fehler: (p) => { const a = RB110[p.i], z = kombinationen(a.n.length), r = einsen(a.x, a.n); return r === z ? [] : [{ ask: 1, v: z, msg: `${z} ist die Anzahl aller Zeilen. Gesucht sind nur die Zeilen mit Ausgang 1.` }]; },
    tipps: (p) => ['Ordne jedem Signal seinen Namen zu und suche die Wörter «und» und «oder».', 'Mehrere Bedingungen, die alle erfüllt sein müssen → UND. Eine von mehreren genügt → ODER.', `Zeilen insgesamt: 2^${RB110[p.i].n.length} = ${kombinationen(RB110[p.i].n.length)}. Zähle davon die Zeilen mit 1.`],
    loesung: (p) => {
      const a = RB110[p.i], aus = a.name === 'Turbine' ? 'A1' : 'A';
      return [eq('Zeilen = 2^n'), gleichung(a.x, p.s, 'html', aus), eq(`Zeilen = 2^${a.n.length} = ${kombinationen(a.n.length)}`), `Davon mit ${aus} = 1: ${einsen(a.x, a.n)}.`, ...(a.name === 'Schliessanlage' ? ['Direktor oder Prokurist: 3 von 4 Kombinationen. Ein Angestellter: 7 von 8. 3 · 7 = 21.'] : [])];
    },
  }),

  task({
    id: 'lo26', karte: 'verkn', stufe: 2, familie: 'fehler', src: TB('455'),
    title: 'Fehler in der Funktionstabelle',
    gen: () => {
      const drei = Math.random() < 0.5;
      if (!drei) { const g = pick(G2), z = rng(1, 4, 1); return { drei, g, n: zufallNetz(), z, andere: mische(4).map((i) => i + 1).filter((i) => i !== z).slice(0, 3), o: mische(4) }; }
      const z = rng(1, 8, 1);
      return { drei, g: 'UND' as Gatter, n: zufallNetz(), z, andere: mische(8).map((i) => i + 1).filter((i) => i !== z).slice(0, 3), o: mische(4) };
    },
    draw: (p) => {
      const namen = p.drei ? N3 : ['E1', 'E2'], x = p.drei ? B.netzAusdruck(p.n) : GAUSDRUCK[p.g as Gatter];
      return B.tabelle([...namen, 'A'], belegungen(namen).map((b, i) => [...namen.map((k) => b[k]), i + 1 === p.z ? 1 - wert(x, b) : wert(x, b)]), { nr: true });
    },
    text: (p) => `Ein Lernender hat die Funktionstabelle für ${p.drei ? gleichung(B.netzAusdruck(p.n), 'tb') : B.NAME[p.g as Gatter]} aufgeschrieben. In einer Zeile steht ein falscher Wert für A. In welcher?`,
    asks: (p) => [auswahl('Zeile', p.o, `Zeile ${p.z}`, p.andere.map((i: number) => [`Zeile ${i}`, `In Zeile ${i} stimmt A.`] as [string, string]))],
    tipps: () => ['Rechne A für jede Zeile selbst aus.', 'Vergleiche mit der Tabelle Zeile für Zeile.', 'Nr. 1 ist ganz oben (alle Eingänge 0).'],
    loesung: (p) => {
      const namen = p.drei ? N3 : ['E1', 'E2'], x = p.drei ? B.netzAusdruck(p.n) : GAUSDRUCK[p.g as Gatter], b = belegungen(namen)[p.z - 1];
      return [`Zeile ${p.z} (${bel(b, namen)}): richtig ist A = ${wert(x, b)}.`, `Richtige Spalte A = ${spalteText(spalte(x, namen))}`];
    },
  }),

  task({
    id: 'lo27', karte: 'verkn', stufe: 1, familie: 'waswaere', src: 'eigene Alltagsbeispiele',
    title: 'Alltag als Logik',
    gen: () => ({ i: rng(0, ALLTAG.length - 1, 1), o: mische(4) }),
    draw: (p) => B.gatterBild(ALLTAG[p.i][1], { ohneSymbol: true, titel: 'Welches Symbol gehört in den Kasten?' }),
    text: (p) => `${ALLTAG[p.i][0]} Welche Verknüpfung steckt dahinter?`,
    asks: (p) => { const g = ALLTAG[p.i][1]; return [auswahl('Funktion', p.o, B.NAME[g], NAH[g].map((x) => [B.NAME[x], REGEL[x]] as [string, string]))]; },
    tipps: () => ['Übersetze den Satz: «und», «oder», «nicht», «weder … noch», «ausser wenn».', '«weder … noch» = keiner = ODER-NICHT. «ausser wenn beide» = UND-NICHT.', 'Zwei Wechselschalter: Licht an, wenn die Schalter verschieden stehen → XOR.'],
    loesung: (p) => [`${B.NAME[ALLTAG[p.i][1]]}. ${REGEL[ALLTAG[p.i][1]]}`],
  }),

  task({
    id: 'lo28', karte: 'verkn', stufe: 3, familie: 'schaetzen', src: 'Kopfrechnen',
    title: 'Kopfrechnen: Wie viele Einsen?',
    gen: () => { for (;;) { const n = zufallNetz(); if (einsen(B.netzAusdruck(n), N3) > 0) return { n, s: sw() }; } },
    draw: (p) => B.logikplan(p.n),
    text: (p) => `Ohne Tabelle: In wie vielen der 8 Zeilen ist A = 1? ${gleichung(B.netzAusdruck(p.n), p.s)}`,
    asks: (p) => [ganz('Zeilen mit A = 1', einsen(B.netzAusdruck(p.n), N3))],
    fehler: (p) => { const r = einsen(B.netzAusdruck(p.n), N3); return [{ ask: 0, v: 8 - r, msg: 'Das sind die Zeilen mit A = 0. Gesucht sind die Zeilen mit A = 1.' }].filter((f) => f.v > 0 && f.v !== r); },
    tipps: () => ['Ein Eingang ist in 4 von 8 Zeilen 1, eine UND-Verknüpfung zweier Eingänge in 2, ein ODER in 6.', 'Rechne zuerst X (wie viele Einsen bei E1, E2), dann mit E3 weiter.', 'X UND E3: halbiere. X ODER E3: 4 + (Einsen von X) : 2.'],
    loesung: (p) => [eq('Zeilen = 2^n'), eq('Zeilen = 2^3 = 8'), `Spalte A = ${spalteText(spN(p.n))}`, `Also ${einsen(B.netzAusdruck(p.n), N3)} Zeilen mit A = 1.`],
  }),

  // ================= Karte speicher =================
  task({
    id: 'lo29', karte: 'speicher', stufe: 1, familie: 'bild', src: RB('111–112'),
    title: 'Selbsthaltung: setz- oder löschdominant?',
    gen: erst({ d: 'loesch' as Dominanz, o: mische(3) }, () => ({ d: pick(['loesch', 'setz'] as Dominanz[]), o: mische(3) })),
    draw: (p) => B.selbsthaltung(p.d),
    text: () => 'Mit –SF1 (EIN) zieht das Relais –KF1 an, mit –SF2 (AUS, Öffner) fällt es ab. Welche Art Selbsthaltung zeigt der Stromlaufplan?',
    asks: (p) => {
      const O: Record<Dominanz | 'keine', [string, string]> = {
        loesch: ['löschdominant (Rücksetzen vorrangig)', 'Löschdominant: AUS (–SF2) liegt in Reihe vor der Spule, also auch hinter dem EIN-Taster. AUS gewinnt.'],
        setz: ['setzdominant (Setzen vorrangig)', 'Setzdominant: EIN (–SF1) hat einen eigenen Pfad an AUS vorbei. EIN gewinnt.'],
        keine: ['keine Selbsthaltung (Tastbetrieb)', 'Der Schliesser –KF1 parallel zu –SF1 hält das Relais. Das ist eine Selbsthaltung.'],
      };
      const r = O[p.d];
      return [auswahl('Art', p.o, r[0], (['loesch', 'setz', 'keine'] as const).filter((k) => k !== p.d).map((k) => O[k]))];
    },
    tipps: () => ['Was passiert, wenn –SF1 und –SF2 gleichzeitig gedrückt sind?', 'Liegt der Öffner –SF2 auch im Pfad von –SF1, gewinnt AUS.', 'Hat –SF1 einen eigenen Pfad an –SF2 vorbei, gewinnt EIN.'],
    loesung: (p) => [p.d === 'loesch' ? 'Löschdominant: (–SF1 ∥ –KF1) in Reihe mit –SF2. Beide gedrückt → Relais aus (UND mit NICHT E2).' : 'Setzdominant: –SF1 parallel zu (–KF1 in Reihe mit –SF2). Beide gedrückt → Relais an (ODER mit E1).', `Gleichung: ${gleichung(speicherAusdruck(p.d), 'rb', 'html', 'A_n+1')}`.replace(/A_n\+1/g, 'A<sub>n+1</sub>').replace(/A_n/g, 'A<sub>n</sub>')],
  }),

  task({
    id: 'lo30', karte: 'speicher', stufe: 2, familie: 'rechnen', src: `${RB('111–112')}, Tabelle 1`,
    title: 'Selbsthaltung: Funktionstabelle',
    gen: () => {
      const d = pick(['loesch', 'setz'] as Dominanz[]);
      const z = mische(8).map((i) => i + 1).slice(0, 2).sort((a, b) => a - b);
      if (Math.random() < 0.5 && !z.includes(4)) z[0] = 4;
      z.sort((a, b) => a - b);
      return { d, z, o: mische(4) };
    },
    draw: (p) => B.tabelle(['A_n', 'E2', 'E1', 'A_n+1'], Array.from({ length: 8 }, (_, i) => { const r = speicherZeile(i + 1); return [r.an, r.e2, r.e1, p.z.includes(i + 1) ? '?' : speicher(p.d, r.an, r.e1, r.e2)]; }), { nr: true, titel: 'Funktionstabelle Selbsthaltung' }),
    text: (p) => `${p.d === 'loesch' ? 'Löschdominante' : 'Setzdominante'} Selbsthaltung: E1 = EIN-Taster, E2 = AUS-Taster (E2 = 1: gedrückt), A_n = Zustand vorher. Welche Werte hat A_n+1 in den Zeilen ${p.z[0]} und ${p.z[1]}?`.replace(/A_n\+1/g, 'A<sub>n+1</sub>').replace(/A_n/g, 'A<sub>n</sub>'),
    asks: (p) => {
      const r1 = speicherZeile(p.z[0]), r2 = speicherZeile(p.z[1]);
      return [paarFrage('Werte', p.o, `Zeile ${p.z[0]}`, `Zeile ${p.z[1]}`, speicher(p.d, r1.an, r1.e1, r1.e2), speicher(p.d, r2.an, r2.e1, r2.e2), () => (p.d === 'loesch' ? 'Löschdominant: Ist E2 = 1, wird A immer 0. Sonst: A = 1, wenn A_n = 1 oder E1 = 1.' : 'Setzdominant: Ist E1 = 1, wird A immer 1. Sonst: A bleibt A_n, ausser E2 = 1.'))];
    },
    tipps: (p) => [p.d === 'loesch' ? 'Löschdominant: AUS gewinnt immer.' : 'Setzdominant: EIN gewinnt immer.', 'Ohne Taster (E1 = E2 = 0) bleibt der alte Zustand A_n.', 'Unterschied nur in Zeile 4 und 8: beide Taster gedrückt.'],
    loesung: (p) => p.z.map((z: number) => { const r = speicherZeile(z); return `Zeile ${z}: A_n = ${r.an}, E2 = ${r.e2}, E1 = ${r.e1} → A_n+1 = ${speicher(p.d, r.an, r.e1, r.e2)}`.replace(/A_n\+1/g, 'A<sub>n+1</sub>').replace(/A_n/g, 'A<sub>n</sub>'); }),
    loesungsbild: (p) => B.tabelle(['A_n', 'E2', 'E1', 'A_n+1'], Array.from({ length: 8 }, (_, i) => { const r = speicherZeile(i + 1); return [r.an, r.e2, r.e1, speicher(p.d, r.an, r.e1, r.e2)]; }), { nr: true }),
  }),

  task({
    id: 'lo31', karte: 'speicher', stufe: 2, familie: 'umgekehrt', src: RB('111–112'),
    title: 'Gleichung der Selbsthaltung',
    gen: () => ({ d: pick(['loesch', 'setz'] as Dominanz[]), s: sw(), o: mische(4) }),
    draw: (p) => B.speicherPlan(p.d),
    text: (p) => `Der Funktionsplan zeigt eine Selbsthaltung (E1 = EIN, E2 = AUS, Rückführung von A_n+1 auf A_n). Welche Funktionsgleichung gehört dazu? (${swName(p.s)})`.replace(/A_n\+1/g, 'A<sub>n+1</sub>').replace(/A_n/g, 'A<sub>n</sub>'),
    asks: (p) => {
      const g = (x: Ausdruck) => gleichung(x, p.s, 'html', 'A_n+1').replace(/A_n\+1/g, 'A<sub>n+1</sub>').replace(/A_n/g, 'A<sub>n</sub>');
      const andere = p.d === 'loesch' ? 'setz' : 'loesch';
      return [auswahl('Gleichung', p.o, g(speicherAusdruck(p.d)), [
        [g(speicherAusdruck(andere)), `Das ist die ${andere === 'setz' ? 'setzdominante' : 'löschdominante'} Selbsthaltung. Schau, welches Symbol am Ausgang sitzt.`],
        [g(UND(ODER(E('A_n'), NICHT(E('E1'))), E('E2'))), 'Der Kreis (NICHT) sitzt am AUS-Eingang E2, nicht an E1.'],
        [g(ODER(NICHT(E('E1')), UND(E('E2'), E('A_n')))), 'Der Kreis (NICHT) sitzt am AUS-Eingang E2, nicht an E1.'],
      ])];
    },
    tipps: () => ['Welches Symbol liegt am Ausgang: & oder ≥1?', '& am Ausgang mit negiertem E2 → löschdominant. ≥1 am Ausgang mit E1 → setzdominant.', 'Der Kreis am Eingang E2 bedeutet: AUS-Taster nicht gedrückt.'],
    loesung: (p) => [gleichung(speicherAusdruck(p.d), p.s, 'html', 'A_n+1').replace(/A_n\+1/g, 'A<sub>n+1</sub>').replace(/A_n/g, 'A<sub>n</sub>'), p.d === 'loesch' ? 'Löschdominant: UND-Verknüpfung mit NICHT E2 am Schluss.' : 'Setzdominant: ODER-Verknüpfung mit E1 am Schluss.'],
  }),

  task({
    id: 'lo32', karte: 'speicher', stufe: 2, familie: 'begruenden', src: `${RB('111')}, ${FK('555')}`,
    title: 'Warum so verdrahtet?',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: () => B.selbsthaltung('loesch'),
    text: (p) => [
      'Warum wird der AUS-Taster –SF2 als Öffner ausgeführt?',
      'Wozu dient der Schliesser –KF1 im Strompfad 2?',
      'Warum wählt man bei Maschinen meist die löschdominante Selbsthaltung?',
    ][p.q],
    asks: (p) => [[
      auswahl('Grund', p.o, 'Ein Drahtbruch schaltet die Anlage sicher aus.', [
        ['Ein Öffner braucht weniger Strom als ein Schliesser.', 'Der Strom spielt keine Rolle. Es geht um die Sicherheit bei Drahtbruch.'],
        ['Ein Drahtbruch schaltet die Anlage sicher ein.', 'Umgekehrt: Bei einem Drahtbruch soll die Anlage ausgehen, nie einschalten.'],
        ['Ein Öffner hält das Relais nach dem Loslassen.', 'Das macht der Schliesser –KF1 im Haltepfad.'],
      ]),
      auswahl('Zweck', p.o, 'Er hält das Relais nach dem Loslassen von EIN.', [
        ['Er schaltet das Relais beim Drücken von AUS ab.', 'Abschalten macht der Öffner –SF2.'],
        ['Er schaltet die Leuchte –PF1 im Strompfad 3.', 'Das macht ein zweiter Schliesser von –KF1 im Strompfad 3.'],
        ['Er schützt die Spule vor zu grossem Strom.', 'Dafür gibt es Sicherungen oder einen Vorwiderstand, nicht den Haltekontakt.'],
      ]),
      auswahl('Grund', p.o, 'Bei EIN und AUS zugleich bleibt die Maschine aus.', [
        ['Bei EIN und AUS zugleich läuft die Maschine an.', 'Das macht die setzdominante Schaltung. Bei Gefahr unerwünscht.'],
        ['Bei EIN und AUS zugleich bleibt der alte Zustand.', 'Gleichzeitig gedrückt entscheidet die Dominanz, nicht der alte Zustand.'],
        ['Bei EIN und AUS zugleich schaltet die Sicherung.', 'Die Sicherung schützt vor Überstrom, nicht vor Fehlbedienung.'],
      ]),
    ][p.q]],
    tipps: () => ['Denke an Sicherheit: Was soll bei einem Fehler passieren?', 'AUS und STOPP nur über Öffner (drahtbruchsicher).', 'Der Haltekontakt –KF1 liegt parallel zum EIN-Taster.'],
    loesung: (p) => [[
      'AUS über einen Öffner ist drahtbruchsicher: Reisst der Draht, fällt das Relais ab und die Anlage stoppt.',
      'Der Schliesser –KF1 überbrückt –SF1. Nach dem Loslassen fliesst der Strom über –KF1 weiter: Selbsthaltung, «–KF1 ist gesetzt».',
      'Löschdominant: AUS gewinnt. So kann man die Maschine immer anhalten, auch wenn jemand gleichzeitig EIN drückt.',
    ][p.q]],
  }),

  task({
    id: 'lo33', karte: 'speicher', stufe: 2, familie: 'kette', src: `${RB('113')} Nr. 5`,
    title: 'Schützsteuerung eines Drehstrommotors',
    gen: () => ({ o: mische(3), o2: mische(3) }),
    draw: () => B.selbsthaltung('loesch', { titel: 'Steuerstromkreis mit Schütz –QA1', ein: '–SF2', aus: '–SF1', k: '–QA1', p: '–PF1' }),
    text: () => 'Mit Taster –SF2 wird ein Drehstrommotor eingeschaltet. Das Schütz –QA1 hält sich über einen eigenen Schliesser, der parallel zu –SF2 liegt. Der Öffner –SF1 (AUS) liegt in Reihe vor der Spule. a) Welche Art Selbsthaltung liegt vor? b) Was passiert, wenn beide Taster gleichzeitig gedrückt werden?',
    asks: (p) => [
      auswahl('a) Art', p.o, 'löschdominant (Rücksetzen vorrangig)', [
        ['setzdominant (Setzen vorrangig)', 'Der AUS-Taster liegt in Reihe vor der Spule, auch hinter dem EIN-Taster. Also gewinnt AUS.'],
        ['keine Selbsthaltung (Tastbetrieb)', 'Der Schliesser des Schützes parallel zum EIN-Taster ist eine Selbsthaltung.'],
      ]),
      auswahl('b) beide gedrückt', p.o2, 'Das Schütz fällt ab, der Motor steht.', [
        ['Das Schütz zieht an, der Motor läuft.', 'Das wäre setzdominant.'],
        ['Das Schütz bleibt im alten Zustand.', 'Bei gedrücktem AUS ist der Strompfad offen, egal wie es vorher war.'],
      ]),
    ],
    tipps: () => ['Zeichne den Weg des Stroms zur Spule.', 'Muss der Strom immer durch den AUS-Taster?', 'Ja → AUS gewinnt → löschdominant.'],
    loesung: () => ['a) Löschdominant: Der Öffner –SF1 liegt in Reihe zur Spule, also auch zum EIN-Pfad (UND-Verknüpfung).', 'b) Beide gedrückt: Der Öffner unterbricht, das Schütz fällt ab, der Motor bleibt aus.'],
  }),

  task({
    id: 'lo34', karte: 'speicher', stufe: 2, familie: 'rechnen', src: `${TB('452, 455')}`,
    title: 'Speicherglied SR und RS',
    gen: () => ({ typ: pick(['SR', 'RS'] as const), q: pick([0, 1, 1]), s: pick([0, 1] as Bit[]), r: pick([0, 1] as Bit[]), alt: pick([0, 1] as Bit[]), o: mische(3) }),
    draw: (p) => B.flipflopBild(p.typ),
    text: (p) => {
      const S = p.q ? 1 : p.s, R = p.q ? 1 : p.r;
      return `Speicherglied ${p.typ} wie im Tabellenbuch. Vorher ist A = ${p.alt}. Jetzt liegt S = ${S} und R = ${R} an. Welchen Wert hat A?`;
    },
    asks: (p) => {
      const S: Bit = p.q ? 1 : p.s, R: Bit = p.q ? 1 : p.r, q = flipflop(p.typ, p.alt, S, R);
      const O: [string, string][] = [
        ['A = 1', 'A = 1 nur, wenn gesetzt wird oder wenn A vorher 1 war und nichts anliegt.'],
        ['A = 0', 'A = 0 nur, wenn zurückgesetzt wird oder wenn A vorher 0 war und nichts anliegt.'],
        ['A ist unbestimmt', 'Im Tabellenbuch ist der Speicher nie unbestimmt: Bei S = R = 1 entscheidet die Dominanz.'],
      ];
      return [auswahl('Ausgang', p.o, O[q ? 0 : 1][0], [O[q ? 1 : 0], O[2]])];
    },
    tipps: (p) => ['S = 1 setzt (A = 1), R = 1 setzt zurück (A = 0). S = R = 0: A bleibt.', p.typ === 'SR' ? 'SR im Tabellenbuch: R ist dominant.' : 'RS im Tabellenbuch: S ist dominant.', 'Merkhilfe Tabellenbuch: der hintere Buchstabe gewinnt.'],
    loesung: (p) => { const S: Bit = p.q ? 1 : p.s, R: Bit = p.q ? 1 : p.r; return [`S = ${S}, R = ${R}, vorher A = ${p.alt} → A = ${flipflop(p.typ, p.alt, S, R)}`, p.typ === 'SR' ? 'SR: Rücksetzen dominant (Einsatz z. B. Schrittmerker).' : 'RS: Setzen dominant.']; },
  }),

  task({
    id: 'lo35', karte: 'speicher', stufe: 3, familie: 'fehler', src: RB('111–112'),
    title: 'Fehler finden: Aussagen zur Selbsthaltung',
    gen: () => ({ f: rng(0, FALSCH_SH.length - 1, 1), w: mische(WAHR_SH.length).slice(0, 3), o: mische(4) }),
    draw: () => B.speicherPlan('loesch'),
    text: () => 'Drei Aussagen stimmen, eine ist falsch. Welche ist falsch?',
    asks: (p) => [auswahl('falsch ist', p.o, FALSCH_SH[p.f], p.w.map((i: number) => [WAHR_SH[i], 'Diese Aussage stimmt.'] as [string, string]))],
    tipps: () => ['Löschdominant: AUS in Reihe. Setzdominant: EIN an AUS vorbei.', 'AUS immer als Öffner (drahtbruchsicher).', 'Der Haltekontakt liegt parallel zum EIN-Taster.'],
    loesung: (p) => [`Falsch: ${FALSCH_SH[p.f]}`, ['Richtig: Bei der löschdominanten Selbsthaltung liegt AUS in Reihe, nicht parallel.', 'Richtig: AUS als Öffner, damit ein Drahtbruch die Anlage ausschaltet.', 'Richtig: Löschdominant bleibt bei EIN und AUS zugleich aus.', 'Richtig: –KF1 liegt parallel zum EIN-Taster und hält das Relais.'][p.f]],
  }),

  // ================= Karte regeln =================
  task({
    id: 'lo36', karte: 'regeln', stufe: 1, familie: 'bild', src: `${TB('458, 460')}, ${FK('549–551')}`,
    title: 'Regelkreis: Grössen benennen',
    gen: () => ({ g: pick(['w', 'x', 'y', 'z', 'e'] as RGroesse[]), o: mische(5) }),
    draw: (p) => B.regelkreis({ frage: p.g }),
    text: () => 'Wie heisst die markierte Grösse im Regelkreis?',
    asks: (p) => [auswahl('Grösse', p.o, RG_NAME[p.g], (['w', 'x', 'y', 'z', 'e'] as RGroesse[]).filter((g) => g !== p.g).map((g) => [RG_NAME[g], RG_WARUM[g]] as [string, string]))],
    tipps: () => ['Von links: Sollwert hinein, Vergleich, Regler, Strecke, Istwert hinaus und zurück.', 'Was von oben stört, ist z. Was der Regler ausgibt, ist y.', 'Zwischen Vergleichsstelle und Regler steht die Differenz e = w − x.'],
    loesung: (p) => [RG_WARUM[p.g], 'w Führungsgrösse, x Regelgrösse, y Stellgrösse, z Störgrösse, e Regeldifferenz (FK: Regelabweichung).'],
  }),

  task({
    id: 'lo37', karte: 'regeln', stufe: 1, familie: 'bild', src: `${TB('458')}, ${FK('549')}`,
    title: 'Regelkreis: Teile benennen',
    gen: () => ({ f: pick(['regler', 'strecke', 'vergleich'] as const), o: mische(4) }),
    draw: (p) => B.regelkreis({ frage: p.f }),
    text: () => 'Wie heisst der markierte Teil des Regelkreises?',
    asks: (p) => {
      const T: Record<string, [string, string]> = {
        regler: ['Regler', 'Regler: bildet aus e die Stellgrösse y.'],
        strecke: ['Regelstrecke', 'Regelstrecke: der Teil der Anlage, der beeinflusst wird (z. B. Härteofen).'],
        vergleich: ['Vergleichsstelle', 'Vergleichsstelle: vergleicht w mit x und bildet e = w − x.'],
        stell: ['Steuerstrecke', 'Steuerstrecke gibt es in der Steuerkette. Im Regelkreis heisst sie Regelstrecke.'],
      };
      return [auswahl('Teil', p.o, T[p.f][0], Object.keys(T).filter((k) => k !== p.f).map((k) => T[k]))];
    },
    tipps: () => ['Der Kreis mit dem Minus ist der Vergleich.', 'Der erste Block nach dem Vergleich bildet y.', 'Auf den letzten Block wirkt die Störgrösse z.'],
    loesung: () => ['Vergleichsstelle (Kreis) → Regler → Stellglied und Regelstrecke → x wird zurückgeführt.', 'Regler und Stellglied heissen zusammen Regeleinrichtung.'],
  }),

  task({
    id: 'lo38', karte: 'regeln', stufe: 2, familie: 'begruenden', src: `${TB('458')}, ${FK('549–550')}`,
    title: 'Regelkreis-Grössen am Beispiel',
    gen: erst({ i: 0, g: 'z' as 'w' | 'x' | 'y' | 'z', o: mische(4) }, () => ({ i: rng(0, RBSP.length - 1, 1), g: pick(['w', 'x', 'y', 'z'] as const), o: mische(4) })),
    draw: (p) => B.regelkreis({ frage: p.g, strecke: RBSP[p.i].name.split(' ')[0] }),
    text: (p) => `${RBSP[p.i].name}: Was ist die ${RG_NAME[p.g]} ${p.g}?`,
    asks: (p) => {
      const b = RBSP[p.i], alle = ['w', 'x', 'y', 'z'] as const;
      return [auswahl(p.g, p.o, b[p.g], alle.filter((g) => g !== p.g).map((g) => [b[g], `Das ist die ${RG_NAME[g]} ${g}.`] as [string, string]))];
    },
    tipps: () => ['w = Sollwert (vorgegeben), x = Istwert (gemessen).', 'y = womit der Regler eingreift (Strom, Ventil, Gas).', 'z = was von aussen stört.'],
    loesung: (p) => { const b = RBSP[p.i]; return [`${b.name} (${b.quelle}):`, `w: ${b.w}`, `x: ${b.x}`, `y: ${b.y}`, `z: ${b.z}`]; },
  }),

  task({
    id: 'lo39', karte: 'regeln', stufe: 2, familie: 'rechnen', src: `${TB('458')}, ${FK('551')}`,
    title: 'Regeldifferenz berechnen',
    gen: erst({ k: 0, w: 850, x: 838 }, () => {
      const k = pick([0, 1, 2]);
      if (k === 0) { const w = rng(780, 900, 10); return { k, w, x: w - rng(3, 30, 1) }; }
      if (k === 1) { const w = rng(800, 2400, 50); return { k, w, x: w - rng(10, 80, 2) }; }
      const w = rng(19, 23, 1); return { k, w, x: Math.round((w - rng(0.5, 3, 0.5)) * 10) / 10 };
    }),
    draw: (p) => B.regelkreis({ frage: 'e', regler: 'Regler', strecke: ['Härteofen', 'Spindel', 'Raum'][p.k] }),
    text: (p) => [
      `Ein Härteofen soll ${v(`w = ${p.w} °C`)} halten. Der Fühler misst ${l(`x = ${p.x} °C`)}. Wie gross ist die Regeldifferenz e?`,
      `Eine Spindel soll mit ${v(`w = ${fmt(p.w)} 1/min`)} drehen. Der Tachogenerator misst ${l(`x = ${fmt(p.x)} 1/min`)}. Wie gross ist die Regeldifferenz e?`,
      `Der Raumthermostat ist auf ${v(`w = ${p.w} °C`)} eingestellt. Gemessen werden ${l(`x = ${fmt(p.x, 1)} °C`)}. Wie gross ist die Regeldifferenz e?`,
    ][p.k],
    asks: (p) => [num('e', ['K', '1/min', 'K'][p.k], regeldifferenz(p.w, p.x), p.k === 2 ? 1 : 0)],
    fehler: (p) => [{ ask: 0, v: p.w + p.x, msg: 'Nicht addieren: e ist der Unterschied zwischen Sollwert und Istwert, e = w − x.' }],
    tipps: () => ['e = w − x: Sollwert minus Istwert.', 'Ist x kleiner als w, ist e positiv: Der Regler muss mehr geben.', 'Ein Temperaturunterschied wird in K (Kelvin) angegeben.'],
    loesung: (p) => [eq('e = w − x'), eq(`e = ${fmt(p.w)} − ${fmt(p.x, p.k === 2 ? 1 : 0)} = ${fmt(regeldifferenz(p.w, p.x), p.k === 2 ? 1 : 0)} ${['K', '1/min', 'K'][p.k]}`), 'Tabellenbuch: Regeldifferenz. Fachkunde: Regelabweichung. Gleiches Zeichen e.'],
  }),

  task({
    id: 'lo40', karte: 'regeln', stufe: 2, familie: 'umgekehrt', src: TB('458'),
    title: 'Istwert aus der Regeldifferenz',
    gen: () => { const w = rng(400, 1200, 20); return { w, e: rng(4, 40, 2) }; },
    draw: () => B.regelkreis({ frage: 'x', strecke: 'Ofen' }),
    text: (p) => `Ein Anlassofen soll ${v(`w = ${p.w} °C`)} halten. Der Regler zeigt eine Regeldifferenz von ${l(`e = ${p.e} K`)}. Welche Ist-Temperatur x misst der Fühler?`,
    asks: (p) => [ganz('x', p.w - p.e, '°C')],
    fehler: (p) => [{ ask: 0, v: p.w + p.e, msg: 'Falsche Richtung: e = w − x, also x = w − e. Bei positivem e ist der Ofen zu kalt.' }],
    tipps: () => ['e = w − x.', 'Nach x umstellen: x = w − e.', 'Positives e heisst: Istwert unter dem Sollwert.'],
    loesung: (p) => [eq('e = w − x → x = w − e'), eq(`x = ${p.w} °C − ${p.e} K = ${p.w - p.e} °C`)],
  }),

  task({
    id: 'lo41', karte: 'regeln', stufe: 2, familie: 'begruenden', src: `${FK('550–551')}, ${TB('460–461')}`,
    title: 'Reglerarten',
    gen: () => ({ r: pick(Object.keys(RE_NAME) as Regler[]), o: mische(4) }),
    draw: (p) => (p.r === 'zwei' ? B.zweipunkt({ oben: 'oben', unten: 'unten' }) : B.regelkreis({ frage: 'regler' })),
    text: (p) => `${RE_TEXT[p.r]} Welcher Regler ist das?`,
    asks: (p) => [auswahl('Regler', p.o, RE_NAME[p.r], RE_NAH[p.r].map((r) => [RE_NAME[r], RE_WARUM[r]] as [string, string]))],
    tipps: () => ['P = proportional, I = integral, D = differenzierend.', 'Bleibende Regeldifferenz: nur beim P-Regler allein.', 'D wirkt nur bei Änderung, nie allein. Unstetige Regler schalten nur EIN/AUS.'],
    loesung: (p) => [RE_WARUM[p.r]],
  }),

  task({
    id: 'lo42', karte: 'regeln', stufe: 1, familie: 'rechnen', src: FK('550'),
    title: 'Zweipunktregler: Schaltdifferenz',
    gen: () => { const u = rng(160, 240, 5); return { u, oben: u + rng(4, 20, 1) }; },
    draw: (p) => B.zweipunkt({ oben: `${p.oben} °C`, unten: `${p.u} °C` }),
    text: (p) => `Ein Bimetallregler schaltet die Heizung eines Trockenofens bei ${l(`${p.oben} °C`)} aus und bei ${l(`${p.u} °C`)} wieder ein. Wie gross ist die Schaltdifferenz?`,
    asks: (p) => [num('Schaltdifferenz', 'K', schaltdifferenz(p.oben, p.u))],
    fehler: (p) => [{ ask: 0, v: (p.oben + p.u) / 2, msg: 'Das ist der Mittelwert. Die Schaltdifferenz ist der Unterschied: Ausschalt- minus Einschalttemperatur.' }],
    tipps: () => ['Schaltdifferenz = Unterschied zwischen Aus- und Einschalttemperatur.', 'Obere Grenze minus untere Grenze.', 'Die Ofentemperatur pendelt zwischen den beiden Grenzen.'],
    loesung: (p) => [eq('Schaltdifferenz = T_aus − T_ein'), eq(`Schaltdifferenz = ${p.oben} °C − ${p.u} °C = ${schaltdifferenz(p.oben, p.u)} K`)],
  }),

  task({
    id: 'lo43', karte: 'regeln', stufe: 3, familie: 'fehler', src: `${TB('458')}, ${FK('547–551')}`,
    title: 'Fehler finden: Aussagen zum Regelkreis',
    gen: () => ({ f: rng(0, FALSCH_RK.length - 1, 1), w: mische(WAHR_RK.length).slice(0, 3), o: mische(4) }),
    draw: () => B.regelkreis(),
    text: () => 'Drei Aussagen stimmen, eine ist falsch. Welche ist falsch?',
    asks: (p) => [auswahl('falsch ist', p.o, FALSCH_RK[p.f], p.w.map((i: number) => [WAHR_RK[i], 'Diese Aussage stimmt.'] as [string, string]))],
    tipps: () => ['Steuern: offen. Regeln: geschlossen, x wird zurückgeführt.', 'w = Sollwert, z = Störung von aussen.', 'e = w − x. P schnell mit bleibender Differenz, I langsam ohne.'],
    loesung: (p) => [`Falsch: ${FALSCH_RK[p.f]}`, ['Richtig: Beim Steuern wird nichts zurückgeführt (offene Kette).', 'Richtig: Der Sollwert ist die Führungsgrösse w. z ist die Störgrösse.', 'Richtig: e = w − x (Sollwert minus Istwert).', 'Richtig: Der I-Regler ist langsamer, beseitigt die Regeldifferenz aber vollständig.'][p.f]],
  }),
];

/** Für Tests: Antworten einer Auswahl. */
export const optionen = (a: Ask) => (a as ChoiceAsk).opts;
void quer;
