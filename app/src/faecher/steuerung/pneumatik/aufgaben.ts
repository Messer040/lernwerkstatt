// Kapitel «Pneumatik» (Paket P52, 12.12.2026). Fach Steuerungstechnik, 4. Semester.
// Quellen: Fachkunde Metall S. 559–578, Tabellenbuch Metall S. 428–439, Normen-Auszug S. 382–393, Rechenbuch Metall S. 95–100 und 113.
// Alle Zahlen aus pneu.ts, die Logik der Schaltpläne aus logik.ts. Antworten einer Frage gleich lang.
// Druck allgemein, Überdruck, Hydraulik und Gasgesetz: Physik › Druck und Hydraulik (nicht doppelt).
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { zylinder as zylPhysik } from '../../physik/druck/bilder';
import { tabelle } from '../logik/bilder';
import { gatter, kombinationen, type Belegung, type Bit } from '../logik/logik';
import * as B from './bilder';
import {
  NORM_D, Q_D, Q_P, Q_TABELLE, TB_ZYL, anschluesse, druckFuer, flaeche, kolbenkraft, kraftTheorie, luftverbrauch,
  luftverbrauchQ, normzylinder, ringflaeche, stellungen, steuerSignal, zylinderNach, type Bet, type Plan, type Signal, type VentilTyp,
} from './pneu';
import { ANTRIEB_NAME, type Antrieb, type VentilArt } from './symbole';

const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;
const u = (x: number, e: string, d?: number) => `${fmt(x, d)} ${e}`;

const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
const num = (k: string, unit: string, val: number, d?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d } : {}) });
const auswahl = (k: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk => wahl(k, o, richtig, falsch);
/** Auswahl aus einer Liste [Text, Erklärung]; i = richtiger Index, n = Anzahl Optionen (inkl. richtig). */
function ausListe(k: string, o: number[], liste: [string, string][], i: number, n = 4): ChoiceAsk {
  const falsch = liste.filter((_, j) => j !== i);
  return auswahl(k, o, liste[i][0], falsch.slice(0, n - 1));
}
/** Falsche Antworten in zufälliger, aber fester Reihenfolge (aus dem Generator). */
const sortiert = <T>(a: T[], ord: number[]) => ord.filter((j) => j < a.length).map((j) => a[j]);

// ---------- Baugruppen ----------
const GRUPPEN: [string, string][] = [
  ['Drucklufterzeugung', 'Drucklufterzeugung: Verdichter, Kühler, Trockner und Druckluftbehälter (FK S. 559).'],
  ['Druckluftaufbereitung', 'Druckluftaufbereitung: Filter, Druckregelventil, eventuell Öler (Wartungseinheit) und Hauptventil.'],
  ['Pneumatische Steuerung', 'Pneumatische Steuerung: Wege-, Sperr- und Stromventile, Zeitbausteine, Zylinder und Druckluftmotoren.'],
  ['Druckluftverteilung', 'Die Verteilung (Ringleitung) verbindet Erzeugung und Verbraucher. Im Buch keine eigene Baugruppe.'],
];
const TEIL_AUFGABE: { teil: string; aufg: string; warum: string }[] = [
  { teil: 'Filter', aufg: 'reinigt die Luft von Schmutz', warum: 'Der Filter reinigt die Druckluft von restlichen Verunreinigungen (FK S. 561).' },
  { teil: 'Druckregelventil', aufg: 'hält den Arbeitsdruck konstant', warum: 'Das Druckregelventil hält den Druck in der Steuerung konstant, auch wenn der Netzdruck schwankt.' },
  { teil: 'Öler', aufg: 'gibt fein zerstäubtes Öl bei', warum: 'Der Öler schmiert bewegte Teile und schützt vor Korrosion. Bei ölfreier Luft entfällt er.' },
  { teil: 'Druckluftbehälter', aufg: 'speichert und gleicht Druck aus', warum: 'Der Behälter speichert und kühlt die Luft, scheidet Feuchtigkeit ab und gleicht Druckschwankungen aus.' },
  { teil: 'Kühler', aufg: 'kühlt die verdichtete Luft ab', warum: 'Beim Verdichten wird die Luft warm. Im Kühler wird sie gekühlt, Kondenswasser fällt aus.' },
];
const NETZ_WAHR = [
  'Das Druckluftnetz wird als Ringleitung angelegt.',
  'Die Leitungen werden mit Gefälle verlegt.',
  'Der Druckverlust im Netz soll höchstens 0,2 bar sein.',
  'Vor den Zylindern sitzt eine Wartungseinheit.',
  'Manometer zeigen meist den Überdruck an.',
];
const NETZ_FALSCH: [string, string][] = [
  ['Die Leitungen werden ganz waagrecht verlegt.', 'Falsch: Die Leitungen brauchen Gefälle, damit das Kondenswasser abgelassen werden kann.'],
  ['Das Druckluftnetz wird als Stichleitung angelegt.', 'Falsch: Eine Ringleitung versorgt die Anlage auch bei Reparaturen.'],
  ['Der Druckverlust im Netz darf bis 2 bar sein.', 'Falsch: höchstens 0,2 bar. Darum die Querschnitte gross genug wählen.'],
  ['Manometer zeigen meist den absoluten Druck an.', 'Falsch: Manometer zeigen meist den Überdruck p_e an.'],
];
const VORTEIL = [
  'Kräfte und Geschwindigkeiten sind stufenlos einstellbar.',
  'Zylinder und Motoren erreichen hohe Geschwindigkeiten.',
  'Druckluftgeräte sind bis zum Stillstand überlastbar.',
  'Druckluft lässt sich in Behältern speichern.',
];
const NACHTEIL = [
  'Sehr grosse Kolbenkräfte sind nicht erreichbar.',
  'Gleichförmige Kolbengeschwindigkeiten sind nicht möglich.',
  'Genaue Stellungen nur mit festen Anschlägen.',
  'Ausströmende Druckluft verursacht Lärm.',
];

// ---------- Zylinder und Motoren ----------
const ELEMENT: { sit: string; i: number }[] = [
  { sit: 'Ein Werkstück wird gespannt. Zurück muss der Kolben ohne Kraft, eine Feder genügt.', i: 0 },
  { sit: 'Eine Schutztür muss mit Kraft geöffnet und wieder geschlossen werden.', i: 1 },
  { sit: 'Ein Schlitten braucht 1,5 m Hub, die Maschine hat aber kaum Platz in der Länge.', i: 2 },
  { sit: 'Ein Handschrauber soll mit Druckluft drehen.', i: 3 },
];
const ELEMENT_OPT: [string, string][] = [
  ['einfachwirkender Zylinder', 'Einfachwirkend: Luft schiebt nur in eine Richtung, die eingebaute Feder holt den Kolben zurück.'],
  ['doppeltwirkender Zylinder', 'Doppeltwirkend: Der Kolben wird in beide Richtungen durch Druckluft bewegt.'],
  ['kolbenstangenloser Zylinder', 'Kolbenstangenlos: braucht weniger Platz, der Mitnehmer läuft aussen auf dem Rohr (FK S. 562).'],
  ['Druckluft-Lamellenmotor', 'Druckluftmotoren treiben Schrauber und Handschleifer an (FK S. 563).'],
];
const DAEMPF: [string, string][] = [
  ['Ein Zapfen sperrt die Bohrung, die Luft muss durch einen Drosselspalt.', 'Richtig: Der Dämpfungszapfen sperrt die grosse Mittelbohrung. Die Luft baut im engen Spalt Gegendruck auf (FK S. 561).'],
  ['Eine Feder im Deckel fängt den Kolben am Hubende weich auf.', 'Falsch: Es ist ein Luftpolster, keine Feder. Die verdrängte Luft muss durch den Drosselspalt.'],
  ['Ein Gummipuffer am Kolben dämpft den Schlag am Hubende.', 'Falsch: Die einstellbare Endlagendämpfung arbeitet mit Luft und Drosselspalt, nicht mit Gummi.'],
  ['Das Wegeventil schaltet kurz vor dem Hubende auf Mitte.', 'Falsch: Die Dämpfung sitzt im Zylinder selbst, das Wegeventil schaltet nicht.'],
];

// ---------- Wegeventile ----------
const ARTEN: VentilArt[] = ['2/2', '3/2', '3/2o', '4/2', '3/3', '4/3', '5/2', '5/3'];
const ART_NAME: Record<VentilArt, string> = {
  '2/2': '2/2-Wegeventil, Sperr-Ruhestellung', '2/2o': '2/2-Wegeventil, Durchfluss-Ruhestellung',
  '3/2': '3/2-Wegeventil, Sperr-Ruhestellung', '3/2o': '3/2-Wegeventil, Durchfluss-Ruhestellung',
  '3/3': '3/3-Wegeventil, Sperr-Mittelstellung', '4/2': '4/2-Wegeventil, zwei Schaltstellungen',
  '4/3': '4/3-Wegeventil, Sperr-Mittelstellung', '5/2': '5/2-Wegeventil, zwei Schaltstellungen', '5/3': '5/3-Wegeventil, Sperr-Mittelstellung',
};
const ART_NAH: Record<VentilArt, VentilArt[]> = {
  '2/2': ['2/2o', '3/2', '3/2o'], '2/2o': ['2/2', '3/2o', '3/2'], '3/2': ['3/2o', '2/2', '3/3'], '3/2o': ['3/2', '2/2o', '3/3'],
  '3/3': ['3/2', '4/3', '5/3'], '4/2': ['5/2', '4/3', '3/2'], '4/3': ['5/3', '4/2', '3/3'], '5/2': ['4/2', '5/3', '3/2'], '5/3': ['4/3', '5/2', '3/3'],
};
const typVon = (a: VentilArt) => a.replace('o', '') as VentilTyp;
const ANSCHL: { n: string; rolle: string; warum: string }[] = [
  { n: '1', rolle: 'Druckanschluss (Zufluss)', warum: '1 = Zufluss, Druckanschluss (Hydraulik: P).' },
  { n: '2', rolle: 'Arbeitsanschluss', warum: '2, 4, 6 = Arbeitsanschlüsse zum Zylinder (Hydraulik: A, B, C).' },
  { n: '4', rolle: 'Arbeitsanschluss', warum: '2, 4, 6 = Arbeitsanschlüsse (Hydraulik: A, B, C).' },
  { n: '3', rolle: 'Entlüftung (Abfluss)', warum: '3, 5, 7 = Entlüftung, Abfluss (Hydraulik: R, S, T).' },
  { n: '5', rolle: 'Entlüftung (Abfluss)', warum: '3, 5, 7 = Entlüftung, Abfluss (Hydraulik: R, S, T).' },
  { n: '12', rolle: 'Steueranschluss', warum: '12, 14 = Steueranschlüsse (Hydraulik: X, Y, Z).' },
  { n: '14', rolle: 'Steueranschluss', warum: '12, 14 = Steueranschlüsse (Hydraulik: X, Y, Z).' },
];
const ROLLEN = ['Druckanschluss (Zufluss)', 'Arbeitsanschluss', 'Entlüftung (Abfluss)', 'Steueranschluss'];
const ROLLE_WARUM: Record<string, string> = {
  'Druckanschluss (Zufluss)': 'Druckanschluss ist nur die 1 (Hydraulik P).',
  Arbeitsanschluss: 'Arbeitsanschlüsse sind gerade Zahlen 2, 4, 6 (Hydraulik A, B, C).',
  'Entlüftung (Abfluss)': 'Entlüftungen sind ungerade Zahlen 3, 5, 7 (Hydraulik R, S, T).',
  Steueranschluss: 'Steueranschlüsse sind zweistellig: 12, 14 (Hydraulik X, Y, Z).',
};
const HYDR: Record<string, string> = { '1': 'P', '2': 'A', '4': 'B', '3': 'R', '5': 'S', '12': 'X', '14': 'Y' };
const BETS: Bet[] = ['druckknopf', 'hebel', 'pedal', 'rolle', 'rollhebel', 'stoessel'];
const BET_NAH: Record<string, Antrieb[]> = {
  druckknopf: ['stoessel', 'rollhebel', 'pedal'], hebel: ['pedal', 'druckknopf', 'rollhebel'], pedal: ['hebel', 'druckknopf', 'stoessel'],
  rolle: ['rollhebel', 'stoessel', 'druckknopf'], rollhebel: ['rolle', 'hebel', 'stoessel'], stoessel: ['rolle', 'druckknopf', 'pedal'],
  feder: ['pneu', 'stoessel', 'magnet'], pneu: ['magnet', 'feder', 'rolle'], magnet: ['pneu', 'druckknopf', 'feder'],
};
const BET_ART: Record<Antrieb, string> = {
  druckknopf: 'Muskelkraft', hebel: 'Muskelkraft', pedal: 'Muskelkraft', rolle: 'mechanisch', rollhebel: 'mechanisch', stoessel: 'mechanisch',
  feder: 'mechanisch', pneu: 'Druck', magnet: 'elektrisch',
};

// ---------- Sperr-, Strom-, Druckventile ----------
const SONST: B.Zeichen[] = ['wechsel', 'zweidruck', 'rueckschlag', 'drosselRS', 'drossel', 'schnellentl', 'druckbegr', 'druckregel'];
const SONST_NAH: Record<string, B.Zeichen[]> = {
  wechsel: ['zweidruck', 'schnellentl', 'rueckschlag'], zweidruck: ['wechsel', 'schnellentl', 'rueckschlag'], rueckschlag: ['drosselRS', 'wechsel', 'drossel'],
  drosselRS: ['drossel', 'rueckschlag', 'druckregel'], drossel: ['drosselRS', 'rueckschlag', 'druckbegr'], schnellentl: ['drosselRS', 'druckbegr', 'zweidruck'],
  druckbegr: ['druckregel', 'drosselRS', 'rueckschlag'], druckregel: ['druckbegr', 'drossel', 'drosselRS'],
};
const ZEICHEN_WARUM: Record<string, string> = {
  wechsel: 'Wechselventil: Kugel im Kasten, Eingänge links und rechts, Ausgang oben. ODER-Funktion.',
  zweidruck: 'Zweidruckventil: Doppelkolben mit zwei Anschlägen, Ausgang oben. UND-Funktion.',
  rueckschlag: 'Rückschlagventil: Kugel im Sitz, sperrt eine Richtung.',
  drosselRS: 'Drosselrückschlagventil: Drossel und Rückschlagventil parallel in einem Kasten.',
  drossel: 'Drosselventil: zwei Bögen (Engstelle), Schrägpfeil = verstellbar.',
  schnellentl: 'Schnellentlüftungsventil: wie Wechselventil, rechts die Entlüftung ins Freie.',
  druckbegr: 'Druckbegrenzungsventil: in Ruhe geschlossen, Steuerleitung vom Eingang, Feder verstellbar.',
  druckregel: 'Druckregelventil: in Ruhe offen, Steuerleitung vom Ausgang, Feder verstellbar.',
  zylEW: 'Einfachwirkend: Feder im Rohr, nur ein Anschluss.', zylDW: 'Doppeltwirkend: zwei Anschlüsse, keine Feder.',
  zylDaempf: 'Endlagendämpfung: kleine Kästen an beiden Kolbenseiten, Schrägpfeil = einstellbar.', motor: 'Druckluftmotor: Kreis, Dreieck zeigt nach innen, Welle aussen.',
  kompressor: 'Kompressor: Kreis, Dreieck zeigt nach aussen (gibt Luft ab).', wartung: 'Wartungseinheit vereinfacht: Kasten mit Manometer.',
  filter: 'Filter: Raute mit gestrichelter Linie.', oeler: 'Öler: Raute mit kurzem Strich oben.', wasser: 'Wasserabscheider: Raute mit Querstrich unten und Ablass.',
  trockner: 'Lufttrockner: Raute mit zwei Querstrichen.', behaelter: 'Druckbehälter: liegendes Rechteck mit runden Enden.',
};
const STROM: [string, string][] = [
  ['in der Leitung auf der Stangenseite (Abluft)', 'Richtig: Abluftdrosselung. Der Kolben wird «eingespannt» und fährt gleichmässiger aus (FK S. 566).'],
  ['in der Leitung auf der Kolbenseite (Zuluft)', 'Zuluftdrosselung geht auch, der Kolben ruckelt aber eher. Das Buch empfiehlt die Abluft auf der Stangenseite.'],
  ['in der Versorgungsleitung vor dem Ventil', 'Dann werden alle Bewegungen langsam, nicht nur das Ausfahren.'],
  ['im Entlüftungsanschluss 3 des Signalventils', 'Das Signalventil steuert nur. Die Geschwindigkeit des Zylinders ändert sich so nicht.'],
];
const DRUCKV: { frage: string; i: number }[] = [
  { frage: 'Welches Ventil ist in Ruhe geschlossen und öffnet ins Freie, wenn der Druck zu hoch wird?', i: 0 },
  { frage: 'Welches Ventil ist in Ruhe offen und hält den Arbeitsdruck konstant?', i: 1 },
  { frage: 'Welches Ventil leitet die Abluft direkt am Zylinder ins Freie, damit er schneller zurückfährt?', i: 2 },
  { frage: 'Welches Ventil lässt die Luft in einer Richtung frei durch und drosselt die Gegenrichtung?', i: 3 },
];
const DRUCKV_OPT: [string, string][] = [
  ['Druckbegrenzungsventil', 'Druckbegrenzungsventil: sichert gegen zu hohen Druck, in Ruhe geschlossen (FK S. 568).'],
  ['Druckregelventil', 'Druckregelventil: hält den Druck konstant, in Ruhe offen, mit Membrane.'],
  ['Schnellentlüftungsventil', 'Schnellentlüftungsventil: kurzer Weg der Abluft, grössere Rücklaufgeschwindigkeit (FK S. 566).'],
  ['Drosselrückschlagventil', 'Drosselrückschlagventil: frei in einer Richtung, gedrosselt in der anderen.'],
];
const ZEIT: { sit: string; i: number }[] = [
  { sit: 'Das Ausgangssignal kommt erst nach der eingestellten Zeit, geht aber sofort weg.', i: 0 },
  { sit: 'Das Ausgangssignal kommt sofort, geht aber erst nach der eingestellten Zeit weg.', i: 1 },
];
const ZEIT_OPT: [string, string][] = [
  ['Einschaltverzögerung', 'Einschaltverzögerung: Die Luft füllt den Speicher durch die Drossel. Die Zeit ist der Druckaufbau (FK S. 567).'],
  ['Ausschaltverzögerung', 'Ausschaltverzögerung: Die Luft entweicht über die Drossel. Die Zeit ist der Druckabbau.'],
  ['Signalüberschneidung', 'Signalüberschneidung: An beiden Seiten eines Impulsventils steht gleichzeitig ein Signal (FK S. 576).'],
  ['Selbsthaltung', 'Selbsthaltung speichert ein Signal, verzögert aber nicht (Kapitel Logik).'],
];

// ---------- Schaltpläne ----------
const KENN: { k: string; teil: string }[] = [
  { k: 'MM', teil: 'Pneumatikzylinder' }, { k: 'QM', teil: 'Wegeventil (Stellglied)' }, { k: 'SJ', teil: 'handbetätigtes Ventil' },
  { k: 'BG', teil: 'Endschalter, Sensor' }, { k: 'KH', teil: 'UND, ODER, Zeitglied' }, { k: 'AZ', teil: 'Wartungseinheit' },
  { k: 'RZ', teil: 'Drosselrückschlagventil' }, { k: 'GQ', teil: 'Kompressor' }, { k: 'PG', teil: 'Manometer' },
  { k: 'RP', teil: 'Schalldämpfer' }, { k: 'QN', teil: 'Druckregelventil' },
];
const KENN_NAH: Record<string, string[]> = {
  MM: ['QM', 'KH', 'BG'], QM: ['QN', 'MM', 'SJ'], SJ: ['BG', 'QM', 'KH'], BG: ['SJ', 'BP', 'PG'], KH: ['QM', 'SJ', 'RZ'], AZ: ['GQ', 'QN', 'PG'],
  RZ: ['RP', 'QM', 'KH'], GQ: ['AZ', 'GS', 'QN'], PG: ['BG', 'BP', 'AZ'], RP: ['RZ', 'PG', 'QN'], QN: ['QM', 'RZ', 'AZ'],
};
const ZUST: [string, string, string, string] = ['Der Zylinder fährt aus.', 'Der Zylinder fährt ein.', 'Er bleibt ausgefahren.', 'Er bleibt eingefahren.'];
const zustText = (vor: Bit, nach: Bit) => (vor === 0 && nach === 1 ? ZUST[0] : vor === 1 && nach === 0 ? ZUST[1] : nach ? ZUST[2] : ZUST[3]);
function zustFrage(k: string, o: number[], vor: Bit, nach: Bit, warum: string): ChoiceAsk {
  const r = zustText(vor, nach);
  const why: Record<string, string> = {
    [ZUST[0]]: 'Fährt aus nur, wenn Luft neu auf die Kolbenseite kommt.', [ZUST[1]]: 'Fährt ein nur, wenn die Kolbenseite entlüftet wird.',
    [ZUST[2]]: 'Bleibt ausgefahren nur, wenn er vorher schon aus war.', [ZUST[3]]: 'Bleibt eingefahren nur, wenn er vorher schon ein war.',
  };
  return auswahl(k, o, r, ZUST.filter((z) => z !== r).map((z) => [z, `${why[z]} ${warum}`] as [string, string]));
}
const SJ = (n: number, bet: Bet = 'druckknopf', offen = false): Signal => ({ name: `–SJ${n}`, bet, offen });
const BG = (n: number, bet: Bet = 'rolle'): Signal => ({ name: `–BG${n}`, bet });
const nm = (s: Signal) => s.name;
const druecktText = (b: Belegung, sig: Signal[]) => {
  const ja = sig.filter((s) => b[s.name]).map(nm);
  return ja.length === 0 ? 'Niemand betätigt ein Ventil.' : ja.length === 1 ? `Nur ${ja[0]} wird betätigt.` : `${ja.join(' und ')} werden gleichzeitig betätigt.`;
};
const BET_VERB: Record<Bet, string> = { druckknopf: 'Druckknopf', hebel: 'Handhebel', pedal: 'Fusspedal', rolle: 'Rollenstössel', rollhebel: 'Rollenhebel', stoessel: 'Stössel' };

const LOGIK_SIT: { sit: string; i: number }[] = [
  { sit: 'Eine Presse darf nur bei Zweihandbedienung ausfahren (beide Taster gedrückt).', i: 0 },
  { sit: 'Eine Schiebetür soll von zwei verschiedenen Stellen aus geöffnet werden können.', i: 1 },
  { sit: 'Ein Zylinder darf nur ausfahren, wenn das Schutzgitter zu ist und Start gedrückt wird.', i: 0 },
  { sit: 'Eine Warnleuchte soll leuchten, solange ein Taster nicht gedrückt ist.', i: 2 },
  { sit: 'Ein Rücksetzsignal soll vom Bedienpult oder vom Endschalter kommen können.', i: 1 },
];
const LOGIK_OPT: [string, string][] = [
  ['Zweidruckventil (UND)', 'Zweidruckventil: Luft am Ausgang nur, wenn an beiden Eingängen Druck ist → UND (FK S. 566).'],
  ['Wechselventil (ODER)', 'Wechselventil: Luft von einem Eingang genügt → ODER (FK S. 565).'],
  ['3/2-Ventil, in Ruhe offen (NICHT)', '3/2-Wegeventil mit Durchfluss-Ruhestellung: Betätigen sperrt → NICHT.'],
  ['Schnellentlüftung (keine Logik)', 'Das Schnellentlüftungsventil verknüpft keine Signale, es lässt nur Abluft schnell ab.'],
];

const FEHLER: { soll: string; plan: Plan; i: number }[] = [
  { soll: 'Der Zylinder soll nur ausfahren, wenn –SJ1 und –SJ2 gleichzeitig gedrückt sind (Zweihandbedienung).', plan: { zyl: 'dw', stell: '52f', logik: 'ODER', signale: [SJ(1), SJ(2)] }, i: 0 },
  { soll: 'Der Zylinder soll ausfahren, wenn –SJ1 oder –SJ2 gedrückt wird (zwei Bedienstellen).', plan: { zyl: 'dw', stell: '52f', logik: 'UND', signale: [SJ(1), SJ(2)] }, i: 1 },
  { soll: 'Der Zylinder soll in der Grundstellung eingefahren sein und nur bei gedrücktem –SJ1 ausfahren.', plan: { zyl: 'dw', stell: '52f', logik: 'keine', signale: [SJ(1)], vertauscht: true }, i: 2 },
  { soll: 'Der Zylinder soll nur ausfahren, solange –SJ1 gedrückt ist.', plan: { zyl: 'dw', stell: '52f', logik: 'keine', signale: [SJ(1, 'druckknopf', true)] }, i: 3 },
];
const FEHLER_OPT: [string, string][] = [
  ['Wechselventil statt Zweidruckventil eingebaut', 'Das Wechselventil ist ein ODER. Für Zweihandbedienung braucht es ein Zweidruckventil (UND).'],
  ['Zweidruckventil statt Wechselventil eingebaut', 'Das Zweidruckventil ist ein UND. Für zwei Bedienstellen braucht es ein Wechselventil (ODER).'],
  ['Arbeitsleitungen 2 und 4 am Zylinder vertauscht', 'Mit 4 auf der Stangenseite fährt der Zylinder in Ruhe aus und beim Betätigen ein.'],
  ['Signalventil mit Durchfluss-Ruhestellung', 'Ein Ventil, das in Ruhe offen ist, gibt ohne Drücken Luft. Der Zylinder fährt sofort aus.'],
];

const ALLE = (p: Plan) => [...p.signale, ...(p.ruck ? [p.ruck] : [])];
const leer = (p: Plan): Belegung => Object.fromEntries(ALLE(p).map((s) => [s.name, 0]));

// ---------- Rechnen ----------
const ETA = [0.8, 0.85, 0.88, 0.9];
const D_EW = [25, 32, 40, 50, 63, 70, 80, 100];
const STANGE: Record<number, number> = { 25: 10, 32: 12, 40: 16, 50: 20, 63: 20, 70: 20, 80: 25, 100: 25 };

export const LISTE: Task[] = [
  // ===== Baugruppen und Aufbereitung =====
  task({
    id: 'pn1', karte: 'bau', stufe: 1, familie: 'bild', src: FK('559–561'),
    title: 'Drei Baugruppen',
    gen: () => ({ g: pick([0, 1, 2] as const), o: mische(4) }),
    draw: (p) => B.baugruppen({ frage: p.g }),
    text: () => 'Eine Pneumatikanlage wird in drei Baugruppen gegliedert. Wie heisst die Baugruppe mit dem Fragezeichen?',
    asks: (p) => [ausListe('Baugruppe', p.o, GRUPPEN, p.g)],
    tipps: () => ['Die Luft fliesst im Bild von links nach rechts.', 'Zuerst wird Luft verdichtet, dann gereinigt und geregelt, dann genutzt.', 'Erzeugung → Aufbereitung → Steuerung.'],
    loesung: (p) => [GRUPPEN[p.g][1], 'Reihenfolge: Drucklufterzeugung (Verdichter, Kühler, Behälter) → Aufbereitung (Wartungseinheit) → Steuerung (Ventile, Zylinder).'],
  }),
  task({
    id: 'pn2', karte: 'bau', stufe: 1, familie: 'bild', src: `${TB('428, 433')}, ${FK('561')}`,
    title: 'Teile der Wartungseinheit',
    gen: () => ({ i: rng(0, 3, 1), o: mische(4) }),
    draw: (p) => B.wartungAusfuehrlich({ frage: p.i }),
    text: () => 'Das Bild zeigt eine Wartungseinheit –AZ1 ausführlich (strichpunktiert umrahmt). Wie heisst das Teil mit dem Fragezeichen?',
    asks: (p) => {
      const L: [string, string][] = [
        ['Filter mit Ablass', 'Filter: Raute mit gestrichelter Linie, unten der Kondensatablass.'],
        ['Druckregelventil', 'Druckregelventil: Kasten mit Pfeil, verstellbarer Feder und Steuerleitung.'],
        ['Manometer', 'Manometer: Kreis mit Zeigerpfeil, zeigt den Überdruck.'],
        ['Druckluftöler', 'Öler: Raute mit kurzem Strich oben.'],
      ];
      return [ausListe('Teil', p.o, L, p.i)];
    },
    tipps: () => ['Die Luft durchläuft die Wartungseinheit von links nach rechts.', 'Reihenfolge: reinigen, Druck einstellen, Druck anzeigen, ölen.', 'Raute = Aufbereitungsgerät. Kreis mit Pfeil = Messgerät.'],
    loesung: (p) => [`${['Filter', 'Druckregelventil', 'Manometer', 'Öler'][p.i]}.`, 'Die Wartungseinheit besteht aus Filter, Druckregelventil (mit Manometer) und Öler (FK S. 561). Vereinfachtes Zeichen: Kasten mit Manometer.'],
  }),
  task({
    id: 'pn3', karte: 'bau', stufe: 1, familie: 'begruenden', src: FK('560–561'),
    title: 'Wozu dient das Teil?',
    gen: () => ({ i: rng(0, TEIL_AUFGABE.length - 1, 1), o: mische(4), f: mische(4) }),
    draw: () => B.wartungAusfuehrlich({ namen: true }),
    text: (p) => `Welche Aufgabe hat der ${TEIL_AUFGABE[p.i].teil} in der Druckluftanlage?`,
    asks: (p) => {
      const r = TEIL_AUFGABE[p.i];
      const falsch = sortiert(TEIL_AUFGABE.filter((_, j) => j !== p.i), p.f).slice(0, 3).map((t) => [`Er ${t.aufg}.`, t.warum] as [string, string]);
      return [auswahl('Aufgabe', p.o, `Er ${r.aufg}.`, falsch)];
    },
    tipps: () => ['Denke an den Weg der Luft: verdichten, kühlen, speichern, reinigen, regeln, ölen.', 'Der Filter reinigt, der Regler hält den Druck, der Öler schmiert.', 'Der Behälter speichert und gleicht Schwankungen aus.'],
    loesung: (p) => [TEIL_AUFGABE[p.i].warum],
  }),
  task({
    id: 'pn4', karte: 'bau', stufe: 2, familie: 'fehler', src: FK('560–561'),
    title: 'Fehler beim Druckluftnetz',
    gen: () => ({ w: mische(NETZ_WAHR.length).slice(0, 3), fi: rng(0, NETZ_FALSCH.length - 1, 1), o: mische(4) }),
    text: () => 'Ein Lernender schreibt vier Regeln für das Druckluftnetz auf. Welche Regel ist falsch?',
    asks: (p) => {
      const fl = NETZ_FALSCH[p.fi];
      return [auswahl('falsche Regel', p.o, fl[0], p.w.map((i) => [NETZ_WAHR[i], 'Diese Regel stimmt (FK S. 560–561).'] as [string, string]))];
    },
    tipps: () => ['Was passiert bei einer Reparatur an einer Stichleitung?', 'Wohin fliesst das Kondenswasser in einem waagrechten Rohr?', 'Ringleitung, Gefälle, höchstens 0,2 bar Druckverlust.'],
    loesung: (p) => [NETZ_FALSCH[p.fi][1], 'Forderungen: Ringleitung, Gefälle zum Ablassen des Kondenswassers, Druckverlust höchstens 0,2 bar.'],
  }),
  task({
    id: 'pn5', karte: 'bau', stufe: 1, familie: 'begruenden', src: FK('568'),
    title: 'Vorteil oder Nachteil?',
    gen: () => ({ nach: Math.random() < 0.5, i: rng(0, 3, 1), f: mische(4), o: mische(4) }),
    text: (p) => `Welche Aussage ist ein ${p.nach ? 'Nachteil' : 'Vorteil'} der Pneumatik?`,
    asks: (p) => {
      const rl = p.nach ? NACHTEIL : VORTEIL, fl = p.nach ? VORTEIL : NACHTEIL;
      const falsch = sortiert(fl, p.f).slice(0, 3).map((t) => [t, `Das ist ein ${p.nach ? 'Vorteil' : 'Nachteil'} der Pneumatik.`] as [string, string]);
      return [auswahl(p.nach ? 'Nachteil' : 'Vorteil', p.o, rl[p.i], falsch)];
    },
    tipps: () => ['Luft lässt sich zusammendrücken. Was heisst das für eine gleichmässige Bewegung?', 'Der Betriebsdruck ist meist unter 10 bar.', 'Vorteile: einstellbar, schnell, überlastsicher, speicherbar. Nachteile: kleine Kräfte, ungleichförmig, Anschläge nötig, Lärm.'],
    loesung: (p) => [`${p.nach ? 'Nachteil' : 'Vorteil'}: ${(p.nach ? NACHTEIL : VORTEIL)[p.i]}`, 'Fachkunde S. 568: Vorteile und Nachteile der Pneumatik.'],
  }),
  task({
    id: 'pn6', karte: 'bau', stufe: 1, familie: 'schaetzen', src: `${TB('436')}, ${RB('95')}`,
    title: 'Kopfrechnen: Druckeinheiten',
    gen: erst({ p: 6 }, () => ({ p: pick([2, 4, 5, 6, 7, 8, 10]) })),
    text: (p) => `Das Netz hat ${v('p_e = ' + u(p.p, 'bar'))}. Rechne im Kopf um: a) in N/cm², b) in kPa, c) in MPa.`,
    asks: (p) => [ganz('a) p_e', p.p * 10, 'N/cm²'), ganz('b) p_e', p.p * 100, 'kPa'), { ...num('c) p_e', 'MPa', p.p / 10, 1), exakt: true }],
    tipps: () => ['1 bar = 10 N/cm².', '1 bar = 100 kPa = 0,1 MPa.', 'Merke aus dem Tabellenbuch: 6 bar = 600 kPa = 0,6 MPa.'],
    loesung: (p) => [`${eq(`${u(p.p, 'bar')} = ${u(p.p * 10, 'N/cm²')} = ${u(p.p * 100, 'kPa')} = ${u(p.p / 10, 'MPa', 1)}`)}`, 'Mit 1 bar = 10 N/cm² rechnet man die Kolbenkraft direkt mit A in cm².'],
  }),

  // ===== Zylinder und Motoren =====
  task({
    id: 'pn7', karte: 'zyl', stufe: 1, familie: 'bild', src: TB('428'),
    title: 'Welcher Antrieb ist das?',
    gen: () => ({ z: pick(['zylEW', 'zylDW', 'zylDaempf', 'motor'] as const), o: mische(4) }),
    draw: (p) => B.zeichenBild(p.z),
    text: () => 'Wie heisst dieses Schaltzeichen?',
    asks: (p) => {
      const L: B.Zeichen[] = ['zylEW', 'zylDW', 'zylDaempf', 'motor'];
      return [ausListe('Schaltzeichen', p.o, L.map((z) => [B.ZEICHEN_NAME[z], ZEICHEN_WARUM[z]] as [string, string]), L.indexOf(p.z))];
    },
    tipps: () => ['Zähle die Anschlüsse unten am Rohr.', 'Zickzack im Rohr = Feder. Kleine Kästen am Kolben = Dämpfung.', 'Kreis = Energieumformung (Pumpe, Motor).'],
    loesung: (p) => [`${B.ZEICHEN_NAME[p.z]}.`, ZEICHEN_WARUM[p.z]],
  }),
  task({
    id: 'pn8', karte: 'zyl', stufe: 2, familie: 'begruenden', src: FK('561–563'),
    title: 'Das passende Arbeitselement',
    gen: () => ({ i: rng(0, ELEMENT.length - 1, 1), o: mische(4) }),
    text: (p) => `${ELEMENT[p.i].sit} Welches Arbeitselement passt am besten?`,
    asks: (p) => [ausListe('Element', p.o, ELEMENT_OPT, ELEMENT[p.i].i)],
    tipps: () => ['Braucht der Rückweg Kraft? Dann doppeltwirkend.', 'Wenig Platz in der Länge: Die Stange braucht nochmals so viel Platz wie der Hub.', 'Drehende Bewegung: Druckluftmotor.'],
    loesung: (p) => [ELEMENT_OPT[ELEMENT[p.i].i][1]],
  }),
  task({
    id: 'pn9', karte: 'zyl', stufe: 2, familie: 'begruenden', src: FK('561'),
    title: 'Wie wirkt die Endlagendämpfung?',
    gen: () => ({ o: mische(4) }),
    draw: () => B.zeichenBild('zylDaempf'),
    text: () => 'Ein doppeltwirkender Zylinder hat eine einstellbare Endlagendämpfung. Wie bremst sie den Kolben am Hubende?',
    asks: (p) => [ausListe('Wirkung', p.o, DAEMPF, 0)],
    tipps: () => ['Kurz vor dem Ende kann die verdrängte Luft nicht mehr frei ausströmen.', 'Ein Zapfen taucht in die Bohrung ein.', 'Die Luft muss durch einen engen, einstellbaren Spalt: Gegendruck.'],
    loesung: () => ['Der Dämpfungszapfen sperrt die grosse Mittelbohrung. Die Luft muss durch den engen Drosselspalt und baut Gegendruck auf. Der Kolben wird elastisch abgebremst.', 'Mit dem Drosselspalt (Schraube) stellt man die Dämpfung ein. Im Schaltzeichen: Schrägpfeil durch den Kolben.'],
  }),
  task({
    id: 'pn10', karte: 'zyl', stufe: 1, familie: 'begruenden', src: FK('561–562'),
    title: 'Einfach- oder doppeltwirkend?',
    gen: () => ({ i: rng(0, 3, 1), o: mische(3) }),
    draw: (p) => B.zeichenBild(p.i % 2 ? 'zylDW' : 'zylEW'),
    text: (p) => [
      'Bei welchem Zylinder holt eine eingebaute Feder den Kolben zurück?',
      'Bei welchem Zylinder bewegt die Druckluft den Kolben in beide Richtungen?',
      'Welcher Zylinder hat nur einen Druckluftanschluss und eine Entlüftung?',
      'Welcher Zylinder braucht ein 5/2-Wegeventil als Stellglied?',
    ][p.i],
    asks: (p) => {
      const L: [string, string][] = [
        ['einfachwirkender Zylinder', 'Einfachwirkend: ein Anschluss, Rückhub durch die Feder. Stellglied: 3/2-Wegeventil.'],
        ['doppeltwirkender Zylinder', 'Doppeltwirkend: zwei Anschlüsse, Luft in beide Richtungen. Stellglied: 5/2- oder 4/2-Wegeventil.'],
        ['Druckluft-Lamellenmotor', 'Ein Lamellenmotor dreht. Mit zwei Drehrichtungen braucht er ein 4/2-Wegeventil.'],
      ];
      return [ausListe('Zylinder', p.o, L, p.i % 2 === 0 ? 0 : 1, 3)];
    },
    tipps: () => ['Einfachwirkend = Luft wirkt einfach, also nur in eine Richtung.', 'Ein 3/2-Ventil hat nur einen Arbeitsanschluss (2).', 'Ein 5/2-Ventil hat zwei Arbeitsanschlüsse (2 und 4).'],
    loesung: (p) => [p.i % 2 === 0 ? 'Einfachwirkender Zylinder: Feder holt den Kolben zurück, ein Anschluss, Entlüftung auf der Federseite.' : 'Doppeltwirkender Zylinder: zwei Anschlüsse, Luft schiebt hin und zurück, darum 5/2-Ventil (zwei Arbeitsanschlüsse).'],
  }),

  // ===== Wegeventile =====
  task({
    id: 'pn11', karte: 'wege', stufe: 1, familie: 'bild', src: `${TB('429')}, ${FK('564')}`,
    title: 'Ventil bezeichnen: n/m',
    gen: erst({ a: '5/2' as VentilArt }, () => ({ a: pick(ARTEN) })),
    draw: (p) => B.ventilBild({ art: p.a, links: 'hebel', rechts: p.a.includes('/3') ? null : 'feder' }),
    text: () => 'Wegeventile heissen nach Anschlüssen und Schaltstellungen, z. B. «3/2-Wegeventil». Zähle am Schaltzeichen: a) Anzahl Anschlüsse, b) Anzahl Schaltstellungen.',
    asks: (p) => [ganz('a) Anschlüsse', anschluesse(typVon(p.a))), ganz('b) Schaltstellungen', stellungen(typVon(p.a)))],
    fehler: (p) => anschluesse(typVon(p.a)) === stellungen(typVon(p.a)) ? [] : [{ ask: 0, v: stellungen(typVon(p.a)), msg: 'Das ist die Zahl der Rechtecke. Anschlüsse sind die Leitungen an einem Rechteck (ohne Steueranschlüsse).' }],
    tipps: () => ['Jedes Rechteck ist eine Schaltstellung.', 'Zähle die Leitungen oben und unten an einem einzigen Rechteck (dem mit den Stummeln).', 'Erste Zahl = Anschlüsse, zweite Zahl = Stellungen.'],
    loesung: (p) => [`${eq(`${anschluesse(typVon(p.a))} Anschlüsse / ${stellungen(typVon(p.a))} Schaltstellungen`)} → ${ART_NAME[p.a]}.`, 'Steueranschlüsse (12, 14) und Betätigungen zählen nicht als Anschlüsse.'],
  }),
  task({
    id: 'pn12', karte: 'wege', stufe: 2, familie: 'bild', src: TB('429'),
    title: 'Welches Wegeventil?',
    gen: () => ({ a: pick(ARTEN), o: mische(4) }),
    draw: (p) => B.ventilBild({ art: p.a, links: 'druckknopf', rechts: p.a.includes('/3') ? null : 'feder', nummern: true }),
    text: () => 'Wie heisst das Ventil genau? Achte auch auf die Ruhestellung (Rechteck mit den Anschlüssen).',
    asks: (p) => [auswahl('Ventil', p.o, ART_NAME[p.a], ART_NAH[p.a].map((x) => [ART_NAME[x], `Das wäre ${ART_NAME[x]}: andere Zahl der Anschlüsse oder andere Ruhestellung.`] as [string, string]))],
    tipps: () => ['Anschlüsse zählen, Rechtecke zählen.', 'Ruhestellung: Was passiert im Rechteck mit den Anschlüssen zwischen 1 und 2?', 'Pfeil von 1 nach 2 in Ruhe = Durchfluss-Ruhestellung. 1 gesperrt = Sperr-Ruhestellung.'],
    loesung: (p) => [`${ART_NAME[p.a]}.`, 'Die Anschlüsse sitzen am Rechteck der Ruhestellung (bei Feder rechts: rechtes Rechteck, bei 3 Stellungen: Mitte).'],
  }),
  task({
    id: 'pn13', karte: 'wege', stufe: 1, familie: 'rechnen', src: TB('429'),
    title: 'Was bedeutet die Anschlusszahl?',
    gen: () => ({ i: rng(0, ANSCHL.length - 1, 1), o: mische(4), h: Math.random() < 0.5 }),
    draw: () => B.ventilBild({ art: '5/2', links: 'pneu', rechts: 'pneu', nummern: true, steuer: true }),
    text: (p) => `Am 5/2-Wegeventil steht der Anschluss «${ANSCHL[p.i].n}». a) Was ist das für ein Anschluss? b) Wie heisst er in der Hydraulik?`,
    asks: (p) => {
      const r = ANSCHL[p.i];
      const a = auswahl('a) Anschluss', p.o, r.rolle, ROLLEN.filter((x) => x !== r.rolle).map((x) => [x, ROLLE_WARUM[x]] as [string, string]));
      const hy = HYDR[r.n];
      const fal = ['P', 'A', 'B', 'R', 'X', 'L'].filter((x) => x !== hy).slice(0, 3);
      const b = auswahl('b) Hydraulik', p.o, hy, fal.map((x) => [x, `«${x}» steht in der Hydraulik für einen anderen Anschluss (TB S. 429).`] as [string, string]));
      return [a, b];
    },
    tipps: () => ['1 = Druck. Gerade Zahlen = Arbeit. Ungerade (ausser 1) = Entlüftung.', 'Zweistellig = Steueranschluss.', 'Hydraulik: P Druck, A/B Arbeit, R/S/T Abfluss, X/Y/Z Steuer, L Lecköl.'],
    loesung: (p) => [ANSCHL[p.i].warum, `Hydraulik: ${HYDR[ANSCHL[p.i].n]}. Die Buchstabenfolge muss nicht der Zahlenfolge entsprechen (TB S. 429).`],
  }),
  task({
    id: 'pn14', karte: 'wege', stufe: 2, familie: 'umgekehrt', src: TB('429'),
    title: 'Was verbindet das Signal 14?',
    gen: () => ({ st: pick([12, 14] as const), o: mische(4) }),
    draw: () => B.ventilBild({ art: '5/2', links: 'pneu', rechts: 'pneu', nummern: true, steuer: true }),
    text: (p) => `Am Steueranschluss ${p.st} des 5/2-Impulsventils kommt ein Luftsignal an. Welche Anschlüsse werden dadurch verbunden?`,
    asks: (p) => {
      const L: [string, string][] = [['1 → 4 und 2 → 3', ''], ['1 → 2 und 4 → 5', ''], ['1 → 4 und 2 → 5', ''], ['1 → 2 und 4 → 3', '']];
      const i = p.st === 14 ? 0 : 1;
      const w = 'Merkhilfe: Die 1 vorne heisst «von 1», die zweite Ziffer «nach». 12: 1 → 2, 14: 1 → 4. Die andere Arbeitsleitung wird entlüftet: 2 → 3 bzw. 4 → 5.';
      return [auswahl('Verbindung', p.o, L[i][0], L.filter((_, j) => j !== i).map(([t]) => [t, w] as [string, string]))];
    },
    tipps: () => ['Die Steueranschlusszahl besteht aus zwei Ziffern.', 'Erste Ziffer = von, zweite Ziffer = nach.', 'Die andere Arbeitsleitung wird über die Entlüftung daneben entlüftet.'],
    loesung: (p) => [p.st === 14 ? 'Signal an 14: 1 → 4 (Luft zum Zylinder an 4), 2 → 3 (entlüftet).' : 'Signal an 12: 1 → 2 (Luft an 2), 4 → 5 (entlüftet).', 'Tabellenbuch S. 429: Ein Impuls am Steueranschluss 12 verbindet 1 und 2.'],
  }),
  task({
    id: 'pn15', karte: 'wege', stufe: 1, familie: 'bild', src: `${TB('429')}, ${NA('386–387')}`,
    title: 'Betätigungsart erkennen',
    gen: () => ({ b: pick([...BETS, 'magnet', 'pneu'] as Antrieb[]), o: mische(4) }),
    draw: (p) => B.ventilBild({ art: '3/2', links: p.b, rechts: 'feder', frageSeite: 'links' }),
    text: () => 'Wie wird das 3/2-Wegeventil links betätigt (Kreis)?',
    asks: (p) => [auswahl('Betätigung', p.o, ANTRIEB_NAME[p.b], BET_NAH[p.b].map((x) => [ANTRIEB_NAME[x], `${ANTRIEB_NAME[x]} sieht anders aus (TB S. 429).`] as [string, string]))],
    tipps: () => ['Muskelkraft: Druckknopf (Querstrich), Hebel (Kreis oben), Pedal (Fussplatte).', 'Mechanisch: Stössel (rund), Rolle (Kreis mit Punkt), Rollenhebel (Rolle am Hebel).', 'Dreieck = Druckluft, Kasten mit Schrägstrich = Elektromagnet.'],
    loesung: (p) => [`${ANTRIEB_NAME[p.b]} (Betätigung durch ${BET_ART[p.b]}).`, 'Die linke Betätigung schaltet die linke Stellung, die rechte (hier Feder) die rechte Stellung.'],
  }),
  task({
    id: 'pn16', karte: 'wege', stufe: 2, familie: 'bild', src: `${FK('564')}, ${TB('429')}`,
    title: 'Ruhestellung lesen',
    gen: () => ({ a: pick(['3/2', '3/2o', '2/2', '2/2o'] as VentilArt[]), o: mische(4) }),
    draw: (p) => B.ventilBild({ art: p.a, links: 'druckknopf', rechts: 'feder', nummern: true }),
    text: () => 'Niemand drückt den Knopf. Was passiert mit der Druckluft am Anschluss 1?',
    asks: (p) => {
      const offen = p.a.endsWith('o');
      const L: [string, string][] = [
        ['Sie strömt weiter zum Anschluss 2.', 'Durchfluss-Ruhestellung: im rechten Rechteck (Ruhe) Pfeil von 1 nach 2.'],
        ['Sie wird am Anschluss 1 gesperrt.', 'Sperr-Ruhestellung: im rechten Rechteck (Ruhe) ist 1 mit einem Querstrich gesperrt.'],
        ['Sie strömt zur Entlüftung 3.', 'Luft von 1 geht nie direkt zur Entlüftung. In Ruhe ist höchstens 2 mit 3 verbunden.'],
        ['Sie drückt das Ventil um.', 'Das Ventil wird vom Knopf und von der Feder geschaltet, nicht von der Luft an 1.'],
      ];
      return [ausListe('Ruhestellung', p.o, p.a.startsWith('2') ? [L[0], L[1], L[3]] : L, offen ? 0 : 1, p.a.startsWith('2') ? 3 : 4)];
    },
    tipps: () => ['In Ruhe drückt die Feder rechts. Also gilt das rechte Rechteck.', 'Die Anschlüsse sitzen am Rechteck der Ruhestellung.', 'Pfeil = Durchfluss, Querstrich = gesperrt.'],
    loesung: (p) => [p.a.endsWith('o') ? 'Durchfluss-Ruhestellung: In Ruhe strömt die Luft von 1 nach 2. Beim Drücken wird gesperrt (NICHT).' : 'Sperr-Ruhestellung: In Ruhe ist 1 gesperrt. Erst beim Drücken strömt die Luft von 1 nach 2.'],
  }),
  task({
    id: 'pn17', karte: 'wege', stufe: 3, familie: 'umgekehrt', src: FK('568'),
    title: 'Schaltzeichen nach Beschreibung',
    gen: () => ({ r: pick(['5/3', '4/3', '5/2', '3/3'] as VentilArt[]), o: mische(4), w: mische(4) }),
    draw: (p) => B.ventilReihe(sortiert(['5/3', '4/3', '5/2', '3/3'] as VentilArt[], p.w)),
    text: (p) => `Welches Schaltzeichen zeigt ein ${ART_NAME[p.r]}?`,
    asks: (p) => {
      const reihe = sortiert(['5/3', '4/3', '5/2', '3/3'] as VentilArt[], p.w), i = reihe.indexOf(p.r);
      const L = (['A', 'B', 'C', 'D'] as const).map((b, j) => [`Schaltzeichen ${b}`, `${b} ist ein ${ART_NAME[reihe[j]]}.`] as [string, string]);
      return [ausListe('Zeichen', p.o, L, i)];
    },
    tipps: () => ['Zähle die Rechtecke: 3 Rechtecke = 3 Schaltstellungen.', 'Zähle die Anschlüsse am mittleren Rechteck.', 'Sperr-Mittelstellung: In der Mitte sind alle Anschlüsse gesperrt.'],
    loesung: (p) => [`Gesucht: ${ART_NAME[p.r]}. Erste Zahl = Anschlüsse, zweite Zahl = Rechtecke.`, 'Fachkunde S. 568, Frage 7: 5/3-Wegeventil mit gesperrter Mittelstellung, Betätigung durch Hebel.'],
  }),

  // ===== Sperr-, Strom-, Druckventile =====
  task({
    id: 'pn18', karte: 'sperr', stufe: 1, familie: 'bild', src: TB('428'),
    title: 'Welches Ventil ist das?',
    gen: () => ({ z: pick(SONST), o: mische(4) }),
    draw: (p) => B.zeichenBild(p.z),
    text: () => 'Wie heisst dieses Schaltzeichen?',
    asks: (p) => [auswahl('Ventil', p.o, B.ZEICHEN_NAME[p.z], SONST_NAH[p.z].map((x) => [B.ZEICHEN_NAME[x], ZEICHEN_WARUM[x]] as [string, string]))],
    tipps: () => ['Kugel im Sitz = Rückschlag. Zwei Bögen = Drossel.', 'Kasten mit Ausgang oben und zwei Eingängen: Wechsel- oder Zweidruckventil.', 'Druckventile haben eine verstellbare Feder und eine gestrichelte Steuerleitung.'],
    loesung: (p) => [`${B.ZEICHEN_NAME[p.z]}.`, ZEICHEN_WARUM[p.z]],
  }),
  task({
    id: 'pn19', karte: 'sperr', stufe: 2, familie: 'rechnen', src: `${FK('565–566')}, ${TB('455')}`,
    title: 'Wechsel- und Zweidruckventil',
    gen: () => ({ und: Math.random() < 0.5, e1: rng(0, 1, 1) as Bit, e2: rng(0, 1, 1) as Bit, o: mische(2) }),
    draw: (p) => B.zeichenBild(p.und ? 'zweidruck' : 'wechsel'),
    text: (p) => `Am ${p.und ? 'Zweidruckventil' : 'Wechselventil'} liegt links ${p.e1 ? 'Druck (1)' : 'kein Druck (0)'} und rechts ${p.e2 ? 'Druck (1)' : 'kein Druck (0)'} an. Kommt oben Luft heraus?`,
    asks: (p) => { const a = gatter(p.und ? 'UND' : 'ODER', p.e1, p.e2), J = 'Ja, Ausgang = 1', N = 'Nein, Ausgang = 0'; return [auswahl('Ausgang oben', p.o, a ? J : N, [[a ? N : J, p.und ? 'Zweidruckventil = UND: Luft nur, wenn beide Eingänge Druck haben.' : 'Wechselventil = ODER: ein Eingang mit Druck genügt.']])]; },
    tipps: () => ['Wechselventil = ODER: ein Eingang genügt.', 'Zweidruckventil = UND: es braucht beide Eingänge.', 'Funktionstabelle UND: 0 0 0 1, ODER: 0 1 1 1.'],
    loesung: (p) => [`${p.und ? 'Zweidruckventil = UND' : 'Wechselventil = ODER'}: ${eq(`A = ${p.e1} ${p.und ? '∧' : '∨'} ${p.e2} = ${gatter(p.und ? 'UND' : 'ODER', p.e1, p.e2)}`)}`, p.und ? 'Nur ein Eingang: Das Sperrelement sperrt den Weg zum Ausgang.' : 'Die Kugel sperrt den Eingang ohne Druck, die Luft geht nach oben.'],
  }),
  task({
    id: 'pn20', karte: 'sperr', stufe: 2, familie: 'begruenden', src: FK('566'),
    title: 'Wohin mit der Drossel?',
    gen: () => ({ o: mische(4) }),
    draw: () => B.zeichenBild('drosselRS'),
    text: () => 'Ein doppeltwirkender Zylinder soll langsam und gleichmässig ausfahren. Wo baust du das Drosselrückschlagventil ein?',
    asks: (p) => [ausListe('Einbauort', p.o, STROM, 0)],
    tipps: () => ['Beim Ausfahren strömt die Luft auf der Stangenseite hinaus.', 'Wird die Abluft gedrosselt, entsteht Gegendruck.', 'Abluftdrosselung: Der Kolben ist zwischen zwei Luftpolstern «eingespannt».'],
    loesung: () => ['Abluftdrosselung: Drosselrückschlagventil in die Leitung auf der Kolbenstangenseite. Zuluft strömt frei durch das Rückschlagventil, die Abluft wird gedrosselt.', 'Fachkunde S. 566: Der Kolben wird «eingespannt» und fährt gleichmässiger aus.'],
  }),
  task({
    id: 'pn21', karte: 'sperr', stufe: 2, familie: 'begruenden', src: FK('566–568'),
    title: 'Druckventil oder Sperrventil?',
    gen: () => ({ i: rng(0, DRUCKV.length - 1, 1), o: mische(4) }),
    text: (p) => DRUCKV[p.i].frage,
    asks: (p) => [ausListe('Ventil', p.o, DRUCKV_OPT, DRUCKV[p.i].i)],
    tipps: () => ['Druckbegrenzung = Sicherheit gegen zu viel Druck. Druckregelung = immer gleicher Druck.', 'Schnellentlüftung sitzt direkt am Zylinder.', 'Drosselrückschlag: eine Richtung frei, die andere gedrosselt.'],
    loesung: (p) => [DRUCKV_OPT[DRUCKV[p.i].i][1]],
  }),
  task({
    id: 'pn22', karte: 'sperr', stufe: 2, familie: 'begruenden', src: FK('567'),
    title: 'Zeitverzögerungsventil',
    gen: () => ({ i: rng(0, 1, 1), o: mische(4), t: rng(2, 30, 1) }),
    text: (p) => `Ein Zeitverzögerungsventil (3/2-Wegeventil, Drosselrückschlagventil, kleiner Luftspeicher) ist auf ${p.t} s eingestellt. ${ZEIT[p.i].sit} Wie heisst dieses Zeitverhalten?`,
    asks: (p) => [ausListe('Zeitverhalten', p.o, ZEIT_OPT, ZEIT[p.i].i)],
    tipps: () => ['Wird die Zeit beim Füllen oder beim Leeren des Speichers gebraucht?', 'Füllen durch die Drossel: Signal kommt später.', 'Leeren durch die Drossel: Signal geht später weg.'],
    loesung: (p) => [ZEIT_OPT[ZEIT[p.i].i][1], 'Die Zeit stellt man an der Drossel ein. Beispiel FK S. 567: Zylinder fährt aus und nach 20 s selbst zurück.'],
  }),

  // ===== Schaltplan lesen =====
  task({
    id: 'pn23', karte: 'plan', stufe: 1, familie: 'rechnen', src: `${TB('432–433')}, ${FK('569')}`,
    title: 'Kennbuchstaben lesen',
    gen: () => ({ i: rng(0, KENN.length - 1, 1), n: rng(1, 4, 1), o: mische(4) }),
    draw: () => B.planBild({ zyl: 'dw', stell: '52f', logik: 'UND', signale: [SJ(1), BG(1)] }),
    text: (p) => `Im Schaltplan steht «–${KENN[p.i].k}${p.n}». Was für ein Bauteil ist das (DIN EN 81346)?`,
    asks: (p) => {
      const r = KENN[p.i];
      const fal = KENN_NAH[r.k].map((k) => KENN.find((x) => x.k === k)).filter((x): x is { k: string; teil: string } => !!x);
      return [auswahl('Bauteil', p.o, r.teil, fal.slice(0, 3).map((x) => [x.teil, `–${x.k} = ${x.teil}.`] as [string, string]))];
    },
    tipps: () => ['Das Minus heisst «Produkt» (Bauteil), die Zahl zählt nur.', 'M = mechanische Energie (Antrieb), Q = Fluss schalten, S = Handbetätigung, B = Signal aus Lage.', 'K = Signale verarbeiten (UND, ODER), R = begrenzen (Drossel), A = mehrere Zwecke (Wartungseinheit).'],
    loesung: (p) => [`–${KENN[p.i].k}${p.n} = ${KENN[p.i].teil}, Nummer ${p.n}.`, 'Tabellenbuch S. 433: AZ Wartungseinheit, BG Endschalter, KH Verknüpfung, MM Zylinder, QM Wegeventil, RZ Drosselrückschlagventil, SJ handbetätigtes Ventil.'],
  }),
  task({
    id: 'pn24', karte: 'plan', stufe: 1, familie: 'umgekehrt', src: TB('433'),
    title: 'Wie wird es gekennzeichnet?',
    gen: () => ({ i: rng(0, 6, 1), o: mische(4) }),
    text: (p) => `Wie kennzeichnest du das erste Bauteil dieser Art im Schaltplan: ${KENN[p.i].teil}?`,
    asks: (p) => {
      const r = KENN[p.i];
      return [auswahl('Kennzeichen', p.o, `–${r.k}1`, KENN_NAH[r.k].slice(0, 3).map((k) => [`–${k}1`, `–${k} ist ${KENN.find((x) => x.k === k)?.teil ?? 'ein anderes Bauteil'}.`] as [string, string]))];
    },
    tipps: () => ['Zwei Kennbuchstaben: Hauptklasse und Unterklasse.', 'Zylinder MM, Wegeventil QM, Handventil SJ, Endschalter BG.', 'Verknüpfung KH, Wartungseinheit AZ, Drosselrückschlag RZ.'],
    loesung: (p) => [`–${KENN[p.i].k}1. Das Minuszeichen steht für den Produktaspekt (TB S. 431).`],
  }),
  task({
    id: 'pn25', karte: 'plan', stufe: 2, familie: 'bild', src: `${FK('569, 573')}, ${TB('433')}`,
    title: 'Funktionsebenen im Schaltplan',
    gen: () => ({ i: rng(0, 4, 1), o: mische(5) }),
    draw: () => B.planBild({ zyl: 'dw', stell: '52f', logik: 'ODER', signale: [SJ(1), SJ(2)] }),
    text: (p) => `Schaltpläne werden von unten nach oben gezeichnet. Zu welcher Funktionsebene gehört ${['–MM1', '–QM1', '–KH1', '–SJ1', '–AZ1'][p.i]}?`,
    asks: (p) => {
      const L: [string, string][] = [['Antriebsglied', 'Antrieb: Zylinder und Motoren, ganz oben.'], ['Stellglied', 'Stellglied: das Wegeventil direkt unter dem Zylinder.'],
        ['Steuerglied', 'Steuerglied: Verknüpfung (UND, ODER, Zeit).'], ['Signalglied', 'Signalglied: Taster, Endschalter, unten.'], ['Versorgungsglied', 'Versorgung: Quelle und Wartungseinheit, ganz unten.']];
      return [ausListe('Ebene', p.o, L, p.i, 5)];
    },
    tipps: () => ['Der Signalfluss geht von unten nach oben.', 'Versorgung → Signal → Steuer → Stell → Antrieb.', 'Das Stellglied «stellt» den Zylinder, es ist das Ventil direkt darunter.'],
    loesung: (p) => [`${['–MM1: Antriebsglied', '–QM1: Stellglied', '–KH1: Steuerglied', '–SJ1: Signalglied', '–AZ1: Versorgungsglied'][p.i]}.`, 'Reihenfolge von unten: Versorgung, Signalglieder, Steuerglied, Stellglied, Antrieb (TB S. 433).'],
    loesungsbild: () => B.planBild({ zyl: 'dw', stell: '52f', logik: 'ODER', signale: [SJ(1), SJ(2)] }, { ebenen: true }),
  }),
  task({
    id: 'pn26', karte: 'plan', stufe: 1, familie: 'bild', src: FK('565'),
    title: 'Direkte Steuerung: Knopf drücken',
    gen: () => ({ d: rng(0, 1, 1) as Bit, bet: pick(['druckknopf', 'hebel', 'pedal'] as Bet[]), o: mische(4) }),
    draw: (p) => B.planBild({ zyl: 'ew', stell: 'direkt', logik: 'keine', signale: [SJ(1, p.bet)] }),
    text: (p) => `Direkte Steuerung: Das 3/2-Wegeventil –SJ1 mit ${BET_VERB[p.bet]} schaltet den einfachwirkenden Zylinder –MM1. Der Zylinder ist ${p.d ? 'eingefahren' : 'ausgefahren, weil –SJ1 betätigt ist'}. ${p.d ? 'Jetzt wird –SJ1 betätigt und gehalten.' : 'Jetzt wird –SJ1 losgelassen.'} Was passiert?`,
    asks: (p) => {
      const pl: Plan = { zyl: 'ew', stell: 'direkt', logik: 'keine', signale: [SJ(1, p.bet)] };
      const nach = zylinderNach(pl, { '–SJ1': p.d });
      return [zustFrage('Zylinder', p.o, (1 - p.d) as Bit, nach, 'Sperr-Ruhestellung: Luft nur, solange betätigt.')];
    },
    tipps: () => ['In Ruhe ist 1 gesperrt, 2 ist mit 3 (Entlüftung) verbunden.', 'Betätigt: 1 → 2, Luft in den Zylinder.', 'Loslassen: Die Feder im Ventil schaltet zurück, die Feder im Zylinder schiebt den Kolben zurück.'],
    loesung: (p) => [p.d ? '–SJ1 betätigt: 1 → 2, Luft strömt auf die Kolbenseite. Der Zylinder fährt aus.' : '–SJ1 losgelassen: 2 → 3, die Luft entweicht. Die Feder im Zylinder holt den Kolben zurück. Er fährt ein.'],
    loesungsbild: (p) => B.planBild({ zyl: 'ew', stell: 'direkt', logik: 'keine', signale: [SJ(1, p.bet)] }, { b: { '–SJ1': p.d }, druck: true }),
  }),
  task({
    id: 'pn27', karte: 'plan', stufe: 2, familie: 'bild', src: `${FK('565')}, ${TB('433')}`,
    title: 'Indirekte Steuerung lesen',
    gen: () => ({ d: rng(0, 1, 1) as Bit, zyl: pick(['ew', 'dw'] as const), bet: pick(['druckknopf', 'rolle', 'pedal'] as Bet[]), o: mische(4) }),
    draw: (p) => B.planBild({ zyl: p.zyl, stell: p.zyl === 'ew' ? '32' : '52f', logik: 'keine', signale: [SJ(1, p.bet)] }),
    text: (p) => `Grundstellung: Alles in Ruhe, der Zylinder ist eingefahren. ${p.d ? 'Jetzt wird –SJ1 betätigt und gehalten.' : 'Jetzt passiert nichts, niemand betätigt –SJ1.'} Was macht der Zylinder –MM1?`,
    asks: (p) => {
      const pl: Plan = { zyl: p.zyl, stell: p.zyl === 'ew' ? '32' : '52f', logik: 'keine', signale: [SJ(1, p.bet)] };
      return [zustFrage('Zylinder', p.o, 0, zylinderNach(pl, { '–SJ1': p.d }), 'Das Stellglied –QM1 schaltet nur, solange Luft am Steueranschluss ist.')];
    },
    tipps: () => ['–SJ1 gibt nur ein Steuersignal (gestrichelte Leitung) an –QM1.', 'Signal am Steueranschluss: –QM1 schaltet in die linke Stellung.', `5/2: Signal an 14 → 1 → 4, Kolbenseite bekommt Luft.`],
    loesung: (p) => [p.d ? `–SJ1 betätigt: Luft von 1 nach 2 im Signalventil, Steuersignal an ${p.zyl === 'ew' ? '12' : '14'} von –QM1. –QM1 schaltet um, die Kolbenseite bekommt Luft: Der Zylinder fährt aus.` : 'Ohne Signal bleibt –QM1 in Ruhe (Feder). Die Kolbenseite ist entlüftet, der Zylinder bleibt eingefahren.', 'Indirekte Steuerung: Das Signalventil schaltet das grössere Stellglied, nicht den Zylinder selbst (FK S. 565).'],
    loesungsbild: (p) => B.planBild({ zyl: p.zyl, stell: p.zyl === 'ew' ? '32' : '52f', logik: 'keine', signale: [SJ(1, p.bet)] }, { b: { '–SJ1': p.d }, druck: true }),
  }),
  task({
    id: 'pn28', karte: 'plan', stufe: 2, familie: 'bild', src: FK('565–566'),
    title: 'Was passiert bei –SJ1 und –SJ2?',
    gen: () => ({ und: Math.random() < 0.5, b1: rng(0, 1, 1) as Bit, b2: rng(0, 1, 1) as Bit, o: mische(4) }),
    draw: (p) => B.planBild({ zyl: 'dw', stell: '52f', logik: p.und ? 'UND' : 'ODER', signale: [SJ(1), p.und ? BG(1) : SJ(2)] }),
    text: (p) => {
      const s2 = p.und ? BG(1) : SJ(2);
      return `Grundstellung: Zylinder eingefahren. ${druecktText({ '–SJ1': p.b1, [s2.name]: p.b2 }, [SJ(1), s2])} Was macht der Zylinder –MM1?`;
    },
    asks: (p) => {
      const s2 = p.und ? BG(1) : SJ(2);
      const pl: Plan = { zyl: 'dw', stell: '52f', logik: p.und ? 'UND' : 'ODER', signale: [SJ(1), s2] };
      return [zustFrage('Zylinder', p.o, 0, zylinderNach(pl, { '–SJ1': p.b1, [s2.name]: p.b2 }), `–KH1 ist ein ${p.und ? 'Zweidruckventil (UND)' : 'Wechselventil (ODER)'}.`)];
    },
    tipps: () => ['Erkenne zuerst –KH1: Kugel = Wechselventil (ODER), Doppelkolben = Zweidruckventil (UND).', 'Welche Signalventile geben Luft an 2?', 'Nur wenn –KH1 oben Luft abgibt, schaltet –QM1 und der Zylinder fährt aus.'],
    loesung: (p) => {
      const s14 = gatter(p.und ? 'UND' : 'ODER', p.b1, p.b2);
      return [`–KH1 = ${p.und ? 'Zweidruckventil, UND' : 'Wechselventil, ODER'}: ${eq(`14 = ${p.b1} ${p.und ? '∧' : '∨'} ${p.b2} = ${s14}`)}`, s14 ? '–QM1 schaltet: 1 → 4, der Zylinder fährt aus.' : '–QM1 bleibt in Ruhe: 1 → 2, der Zylinder bleibt eingefahren.'];
    },
    loesungsbild: (p) => { const s2 = p.und ? BG(1) : SJ(2); return B.planBild({ zyl: 'dw', stell: '52f', logik: p.und ? 'UND' : 'ODER', signale: [SJ(1), s2] }, { b: { '–SJ1': p.b1, [s2.name]: p.b2 }, druck: true }); },
  }),
  task({
    id: 'pn29', karte: 'plan', stufe: 3, familie: 'kette', src: `${FK('573–574')}, ${TB('429')}`,
    title: 'Impulsventil speichert',
    gen: () => {
      const n = rng(2, 4, 1);
      const ev: [1 | 2, Bit][] = [];
      for (let i = 0; i < n; i++) ev.push([pick([1, 2] as const), 1]);
      return { ev, o: mische(4) };
    },
    draw: () => B.planBild({ zyl: 'dw', stell: '52i', logik: 'keine', signale: [SJ(1)], ruck: SJ(2) }),
    text: (p) => `–QM1 ist ein 5/2-Impulsventil (Signal an 14 und 12, ohne Feder). Grundstellung: Zylinder eingefahren. Nacheinander wird kurz gedrückt und wieder losgelassen: ${p.ev.map(([k]) => `–SJ${k}`).join(', dann ')}. Wie steht der Zylinder am Schluss?`,
    asks: (p) => {
      const pl: Plan = { zyl: 'dw', stell: '52i', logik: 'keine', signale: [SJ(1)], ruck: SJ(2) };
      let z: Bit = 0, vor: Bit = 0;
      for (const [k] of p.ev) { vor = z; z = zylinderNach(pl, { '–SJ1': k === 1 ? 1 : 0, '–SJ2': k === 2 ? 1 : 0 }, z); z = zylinderNach(pl, { '–SJ1': 0, '–SJ2': 0 }, z); }
      const r: [string, string][] = [['ausgefahren', ''], ['eingefahren', '']];
      void vor;
      return [auswahl('Zylinder', p.o.filter((i) => i < 2), z ? r[0][0] : r[1][0], [[z ? r[1][0] : r[0][0], 'Zähle nur das letzte Signal: Das Impulsventil bleibt in der Stellung, die das letzte Signal geschaltet hat.']])];
    },
    tipps: () => ['Ohne Feder bleibt das Impulsventil stehen, wenn man loslässt.', 'Signal an 14 (–SJ1): 1 → 4, ausfahren. Signal an 12 (–SJ2): 1 → 2, einfahren.', 'Nur das letzte Signal zählt.'],
    loesung: (p) => {
      const last = p.ev[p.ev.length - 1][0];
      return [`Das letzte Signal kam von –SJ${last} an ${last === 1 ? '14' : '12'}. Das Impulsventil speichert die Stellung: Der Zylinder ist ${last === 1 ? 'ausgefahren' : 'eingefahren'}.`, 'Impulsventil = Speicher wie ein Flipflop. Stehen 14 und 12 gleichzeitig an, gibt es eine Signalüberschneidung (FK S. 576).'];
    },
    loesungsbild: (p) => {
      const last = p.ev[p.ev.length - 1][0];
      return B.planBild({ zyl: 'dw', stell: '52i', logik: 'keine', signale: [SJ(1)], ruck: SJ(2) }, { b: { '–SJ1': 0, '–SJ2': 0 }, vorher: last === 1 ? 1 : 0, druck: true });
    },
  }),
  task({
    id: 'pn30', karte: 'plan', stufe: 3, familie: 'fehler', src: `${FK('565–566')}, ${TB('429')}`,
    title: 'Fehler im Schaltplan',
    gen: () => ({ i: rng(0, FEHLER.length - 1, 1), o: mische(4) }),
    draw: (p) => B.planBild(FEHLER[p.i].plan),
    text: (p) => `Auftrag: ${FEHLER[p.i].soll} Der Plan ist falsch. Was ist der Fehler?`,
    asks: (p) => [ausListe('Fehler', p.o, FEHLER_OPT, FEHLER[p.i].i)],
    tipps: () => ['Erkenne –KH1: Kugel = Wechselventil, Doppelkolben = Zweidruckventil.', 'Verfolge die Leitungen von 4 und 2 bis zum Zylinder: 4 gehört auf die Kolbenseite.', 'Schau das Signalventil in Ruhe an: Ist 1 gesperrt oder mit 2 verbunden?'],
    loesung: (p) => [FEHLER_OPT[FEHLER[p.i].i][1]],
    loesungsbild: (p) => B.planBild(FEHLER[p.i].plan, { b: leer(FEHLER[p.i].plan), druck: true }),
  }),
  task({
    id: 'pn31', karte: 'plan', stufe: 3, familie: 'waswaere', src: `${TB('429')}, ${RB('107')}`,
    title: 'Was wäre, wenn das Ventil offen ist?',
    gen: () => ({ d: rng(0, 1, 1) as Bit, o: mische(4) }),
    draw: () => B.planBild({ zyl: 'dw', stell: '52f', logik: 'keine', signale: [SJ(1, 'druckknopf', true)] }),
    text: (p) => `Ein Lehrling hat für –SJ1 ein 3/2-Wegeventil mit Durchfluss-Ruhestellung eingebaut. ${p.d ? 'Jetzt drückt er –SJ1 und hält.' : 'Er schaltet die Druckluft ein und drückt nichts.'} Was macht der Zylinder? (Vorher: eingefahren, Luft war aus.)`,
    asks: (p) => {
      const pl: Plan = { zyl: 'dw', stell: '52f', logik: 'keine', signale: [SJ(1, 'druckknopf', true)] };
      const nach = zylinderNach(pl, { '–SJ1': p.d });
      return [zustFrage('Zylinder', p.o, 0, nach, 'In Ruhe offen: Das Signal ist umgekehrt (NICHT).')];
    },
    tipps: () => ['In Ruhe strömt die Luft bei diesem Ventil von 1 nach 2.', 'Drücken sperrt die Luft.', 'Das Signal ist also umgekehrt: NICHT.'],
    loesung: (p) => [p.d ? '–SJ1 gedrückt: Das offene Ventil sperrt, kein Signal an 14. Der Zylinder bleibt eingefahren.' : 'Ohne Drücken gibt das offene Ventil Luft an 14. –QM1 schaltet, der Zylinder fährt sofort aus. Gefährlich!', 'Ein Ventil mit Durchfluss-Ruhestellung bildet die NICHT-Funktion (Kapitel Logik).'],
    loesungsbild: (p) => B.planBild({ zyl: 'dw', stell: '52f', logik: 'keine', signale: [SJ(1, 'druckknopf', true)] }, { b: { '–SJ1': p.d }, druck: true }),
  }),
  task({
    id: 'pn32', karte: 'plan', stufe: 2, familie: 'begruenden', src: FK('565–566, 570'),
    title: 'Welches Bauteil löst den Auftrag?',
    gen: () => ({ i: rng(0, LOGIK_SIT.length - 1, 1), o: mische(4) }),
    text: (p) => `${LOGIK_SIT[p.i].sit} Welches Bauteil brauchst du für die Verknüpfung?`,
    asks: (p) => [ausListe('Bauteil', p.o, LOGIK_OPT, LOGIK_SIT[p.i].i)],
    tipps: () => ['«und», «beide», «nur wenn … und …» → UND.', '«oder», «von zwei Stellen» → ODER.', '«nicht gedrückt» → NICHT.'],
    loesung: (p) => [LOGIK_OPT[LOGIK_SIT[p.i].i][1]],
  }),
  task({
    id: 'pn33', karte: 'plan', stufe: 3, familie: 'kette', src: FK('574'),
    title: 'Verschlussautomat: Funktionstabelle',
    gen: erst({ sj1: 1 as Bit, bg1: 1 as Bit, sj2: 1 as Bit, o: [0, 1] }, () => ({ sj1: rng(0, 1, 1) as Bit, bg1: rng(0, 1, 1) as Bit, sj2: rng(0, 1, 1) as Bit, o: mische(2) })),
    draw: () => tabelle(['–SJ2', '–BG1', '–SJ1', '14'], [[0, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 1, 1, 0], [1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 1, '?']], { titel: 'Funktionstabelle Ausfahren' }),
    text: (p) => `Lagerbuchsen werden aufgepresst (FK S. 574). Der Zylinder fährt aus (Impuls an 14), wenn der Hauptschalter –SJ1 umgelegt ist, der Zylinder hinten –BG1 betätigt und der Fusstaster –SJ2 gedrückt ist. a) Wie viele Zeilen hat die Funktionstabelle? b) Jetzt ist –SJ1 = ${p.sj1}, –BG1 = ${p.bg1}, –SJ2 = ${p.sj2}. Welchen Wert hat 14?`,
    asks: (p) => { const a = p.sj1 & p.bg1 & p.sj2, J = '14 = 1, Zylinder fährt aus', N = '14 = 0, Zylinder bleibt'; return [ganz('a) Zeilen', kombinationen(3)), auswahl('b) Signal 14', p.o, a ? J : N, [[a ? N : J, 'UND: 14 = 1 nur, wenn alle drei Signale 1 sind.']])]; },
    tipps: () => ['3 Eingänge → 2³ Zeilen.', '«und … und» heisst UND: 14 = 1 nur, wenn alle drei 1 sind.', 'Die UND-Verknüpfung baut man mit Zweidruckventilen oder mit Ventilen in Reihe.'],
    loesung: (p) => [`a) ${eq('2³ = 8')} Zeilen.`, `b) ${eq(`14 = –SJ1 ∧ –BG1 ∧ –SJ2 = ${p.sj1} ∧ ${p.bg1} ∧ ${p.sj2} = ${p.sj1 & p.bg1 & p.sj2}`)}`, 'Einfahren (12) analog: –SJ1 ∧ –BG2 ∧ –BP1 (Druckschalter, 5 bar erreicht).'],
  }),
  task({
    id: 'pn34', karte: 'plan', stufe: 2, familie: 'rechnen', src: TB('434'),
    title: 'Kennzeichnung nach ISO 1219-2',
    gen: () => ({ k: rng(1, 4, 1), b: rng(1, 8, 1), a: rng(1, 4, 1), o: mische(4) }),
    text: (p) => `In einem älteren Schaltplan steht im Kasten «${p.a}-P${p.k}.${p.b}» (Kennzeichnung nach ISO 1219-2). a) Welche Schaltkreisnummer hat das Bauteil? b) Welche Bauteilnummer? c) Wofür steht das P?`,
    asks: (p) => [ganz('a) Schaltkreis', p.k), ganz('b) Bauteil', p.b), auswahl('c) P', p.o, 'Medium Pneumatik', [['Medium Hydraulik', 'Hydraulik wäre H (TB S. 434).'], ['Bauteil Pumpe', 'P ist hier der Medienschlüssel, kein Bauteil.'], ['Anschluss Druck', 'Den Druckanschluss gibt es am Ventil (1 bzw. P), nicht in der Kennzeichnung.']])],
    tipps: () => ['Aufbau: Anlage – Medium Schaltkreis . Bauteil.', 'Schaltkreis 0 = Versorgung.', 'Medienschlüssel: H Hydraulik, P Pneumatik, L Schmiermittel.'],
    loesung: (p) => [`${p.a} = Anlage, P = Pneumatik, ${p.k} = Schaltkreis${p.k === 0 ? ' (Versorgung)' : ''}, ${p.b} = Bauteil.`, 'Verkürzt nur Schaltkreis und Bauteil: «' + `${p.k}.${p.b}` + '». Heute meist DIN EN 81346 (–QM1 usw.).'],
  }),

  // ===== Kolbenkraft und Luftverbrauch =====
  task({
    id: 'pn35', karte: 'kraft', stufe: 1, familie: 'rechnen', src: RB('96–97'),
    title: 'Kolbenkraft einfachwirkend',
    gen: erst({ D: 70, pe: 6, eta: 0.85 }, () => ({ D: pick(D_EW), pe: pick([4, 5, 6, 7, 8, 9]), eta: pick(ETA) })),
    draw: (p) => zylPhysik({ D: p.D, d: STANGE[p.D], feder: true, medium: 'luft', masse: [`⌀${p.D}`], tl: `p_e = ${p.pe} bar`, aus: ['F = ?', 1] }),
    text: (p) => `Ein einfachwirkender Pneumatikzylinder hat ${l('D = ' + u(p.D, 'mm'))}. Der Überdruck ist ${v('p_e = ' + u(p.pe, 'bar'))}, der Wirkungsgrad η = ${fmt(p.eta)}. Wie gross ist die wirksame Kolbenkraft? (Feder wie im Rechenbuch nicht abziehen.)`,
    asks: (p) => [num('F', 'N', kolbenkraft(p.pe, flaeche(p.D), p.eta), 0)],
    fehler: (p) => [
      { ask: 0, v: kraftTheorie(p.pe, flaeche(p.D)), msg: 'Das ist die theoretische Kraft. Der Wirkungsgrad η fehlt.' },
      { ask: 0, v: kolbenkraft(p.pe, flaeche(p.D), p.eta) / 10, msg: '1 bar = 10 N/cm². Du hast mit 1 N/cm² gerechnet.' },
      { ask: 0, v: 4 * kolbenkraft(p.pe, flaeche(p.D), p.eta), msg: 'Du hast D als Radius genommen. A = π · D² : 4.' },
    ],
    tipps: () => ['F = p_e · A · η.', 'A = π · D² : 4 in cm² (D in cm).', 'p_e in N/cm²: bar mal 10.'],
    loesung: (p) => { const A = flaeche(p.D); return [
      `${eq(`A = π · (${fmt(p.D / 10)} cm)² : 4 = ${u(A, 'cm²', 2)}`)}`,
      `${eq(`${f('F')} = ${v('p_e')} · A · η = ${u(p.pe * 10, 'N/cm²')} · ${u(A, 'cm²', 2)} · ${fmt(p.eta)} = ${f(u(kolbenkraft(p.pe, A, p.eta), 'N', 0))}`)}`,
      'Tabellenbuch S. 436 zieht beim einfachwirkenden Zylinder die Rückzugskraft der Feder schon ab. Dort ist die Kraft etwas kleiner.',
    ]; },
  }),
  task({
    id: 'pn36', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('97')}, ${FK('562')}`,
    title: 'Ausfahren und Einfahren',
    gen: erst({ D: 40, d: 15, pe: 5.5, e1: 0.8, e2: 0.8 }, () => { const D = pick([32, 40, 50, 63, 80, 100]); const e1 = pick([0.85, 0.88, 0.9]); return { D, d: STANGE[D] ?? 25, pe: pick([4, 5, 6, 7]), e1, e2: pick([e1, e1 - 0.05]) }; }),
    draw: (p) => zylPhysik({ D: p.D, d: p.d, medium: 'luft', masse: [`⌀${p.D}`, `⌀${p.d}`], tl: `p_e = ${fmt(p.pe)} bar`, aus: ['F_1 = ?', flaeche(p.D)], zurueck: ['F_2 = ?', ringflaeche(p.D, p.d)] }),
    text: (p) => `Doppeltwirkender Pneumatikzylinder: ${l('D = ' + u(p.D, 'mm'))}, Kolbenstange ${l('d = ' + u(p.d, 'mm'))}, ${v('p_e = ' + u(p.pe, 'bar'))}. Wirkungsgrad beim Ausfahren η = ${fmt(p.e1)}, beim Einfahren η = ${fmt(p.e2)}. Berechne a) die Kolbenkraft F_1 beim Ausfahren und b) die Rückzugkraft F_2 beim Einfahren.`,
    asks: (p) => [num('a) F_1', 'N', kolbenkraft(p.pe, flaeche(p.D), p.e1), 0), num('b) F_2', 'N', kolbenkraft(p.pe, ringflaeche(p.D, p.d), p.e2), 0)],
    fehler: (p) => [
      { ask: 1, v: kolbenkraft(p.pe, flaeche(p.D), p.e2), msg: 'Beim Einfahren wirkt nur die Ringfläche: A = π · (D² − d²) : 4.' },
      { ask: 1, v: kolbenkraft(p.pe, flaeche(p.D - p.d), p.e2), msg: 'Zuerst quadrieren, dann abziehen: D² − d², nicht (D − d)².' },
      { ask: 1, v: kolbenkraft(p.pe, flaeche(p.d), p.e2), msg: 'Das ist die Fläche der Stange. Gesucht ist der Ring um die Stange.' },
    ],
    tipps: () => ['Ausfahren: volle Kolbenfläche A_1 = π · D² : 4.', 'Einfahren: Ringfläche A_2 = π · (D² − d²) : 4.', 'F = p_e · A · η mit p_e in N/cm².'],
    loesung: (p) => { const A1 = flaeche(p.D), A2 = ringflaeche(p.D, p.d); return [
      `Formel ohne Zahlen: ${eq(`A_1 = π · ${l('D')}² : 4`)}, ${eq(`A_2 = π · (${l('D')}² − ${l('d')}²) : 4`)} und ${eq(`${f('F')} = ${v('p_e')} · A · η`)}`,
      `a) ${eq(`A_1 = π · ${fmt(p.D / 10)}² : 4 = ${u(A1, 'cm²', 2)}`)} &nbsp; ${eq(`${f('F_1')} = ${u(p.pe * 10, 'N/cm²')} · ${u(A1, 'cm²', 2)} · ${fmt(p.e1)} = ${f(u(kolbenkraft(p.pe, A1, p.e1), 'N', 0))}`)}`,
      `b) ${eq(`A_2 = π · (${fmt(p.D / 10)}² − ${fmt(p.d / 10)}²) : 4 = ${u(A2, 'cm²', 2)}`)} &nbsp; ${eq(`${f('F_2')} = ${u(p.pe * 10, 'N/cm²')} · ${u(A2, 'cm²', 2)} · ${fmt(p.e2)} = ${f(u(kolbenkraft(p.pe, A2, p.e2), 'N', 0))}`)}`,
      'Beim Einfahren ist die Kraft kleiner: Die Stange nimmt Fläche weg (FK S. 562). Hydraulik-Beispiele: Physik › Druck und Hydraulik.',
    ]; },
  }),
  task({
    id: 'pn37', karte: 'kraft', stufe: 2, familie: 'umgekehrt', src: RB('98'),
    title: 'Druck am Druckregelventil einstellen',
    gen: erst({ D: 60, F: 1200, eta: 0.83 }, () => ({ D: pick([32, 40, 50, 60, 63, 80]), F: rng(300, 2500, 50), eta: pick([0.8, 0.83, 0.85, 0.88]) })),
    draw: (p) => zylPhysik({ D: p.D, d: p.D * 0.3, medium: 'luft', masse: [`⌀${p.D}`], tl: 'p_e = ?', aus: [`F = ${p.F} N`, 1] }),
    text: (p) => `Ein Druckluftzylinder mit ${l('D = ' + u(p.D, 'mm'))} soll eine Druckkraft von ${f('F = ' + u(p.F, 'N'))} erzeugen. Wirkungsgrad η = ${fmt(p.eta)}. Auf welchen Überdruck musst du das Druckregelventil einstellen?`,
    asks: (p) => [num('p_e', 'bar', druckFuer(p.F, flaeche(p.D), p.eta), 2)],
    fehler: (p) => [{ ask: 0, v: druckFuer(p.F, flaeche(p.D), p.eta) * 10, msg: 'Das sind N/cm². Teile durch 10 für bar.' }, { ask: 0, v: druckFuer(p.F, flaeche(p.D), 1), msg: 'Der Wirkungsgrad fehlt: p_e = F : (A · η).' }],
    tipps: () => ['F = p_e · A · η nach p_e umstellen.', 'p_e = F : (A · η) ergibt N/cm².', '10 N/cm² = 1 bar.'],
    loesung: (p) => { const A = flaeche(p.D), q = p.F / (A * p.eta); return [
      `${eq(`A = π · ${fmt(p.D / 10)}² : 4 = ${u(A, 'cm²', 2)}`)}`,
      `${eq(`${v('p_e')} = ${f('F')} : (A · η) = ${u(p.F, 'N')} : (${u(A, 'cm²', 2)} · ${fmt(p.eta)}) = ${u(q, 'N/cm²', 1)} = ${v(u(q / 10, 'bar', 2))}`)}`,
    ]; },
  }),
  task({
    id: 'pn38', karte: 'kraft', stufe: 2, familie: 'umgekehrt', src: TB('436'),
    title: 'Normzylinder aus dem Tabellenbuch',
    gen: erst({ F: 1500, zug: false }, () => ({ F: rng(200, 9000, 50), zug: Math.random() < 0.4 })),
    draw: () => tabelle(['d mm', 'Druck', 'Zug'], TB_ZYL.slice(3, 11).map((z) => [z.d, z.druckDW, z.zugDW]), { titel: 'Doppeltwirkende Zylinder bei 6 bar, Kräfte in N', ausSpalten: 0 }),
    text: (p) => `Ein doppeltwirkender Zylinder soll beim ${p.zug ? 'Einfahren (Zugkraft)' : 'Ausfahren (Druckkraft)'} mindestens ${f('F = ' + u(p.F, 'N'))} aufbringen. Das Netz hat 6 bar. Welchen Kolbendurchmesser wählst du nach der Tabelle (TB S. 436, Kräfte in N bei η = 0,88)?`,
    asks: (p) => [ganz('d', TB_ZYL.find((z) => (p.zug ? z.zugDW : z.druckDW) >= p.F)!.d, 'mm')],
    tipps: () => ['Suche in der richtigen Zeile (Druckkraft oder Zugkraft) den ersten Wert, der gross genug ist.', 'Nie abrunden: Der Zylinder muss die Kraft sicher schaffen.', 'Die Zugkraft ist kleiner, weil die Stange Fläche wegnimmt.'],
    loesung: (p) => { const z = TB_ZYL.find((x) => (p.zug ? x.zugDW : x.druckDW) >= p.F)!; return [
      `Erster Wert ≥ ${u(p.F, 'N')} in der Zeile «${p.zug ? 'Zugkraft' : 'Druckkraft'}»: ${u(p.zug ? z.zugDW : z.druckDW, 'N')} bei d = ${z.d} mm.`,
      `Kontrolle: ${eq(`F = 60 N/cm² · ${u(p.zug ? ringflaeche(z.d, z.stange) : flaeche(z.d), 'cm²', 2)} · 0,88 = ${u(kolbenkraft(6, p.zug ? ringflaeche(z.d, z.stange) : flaeche(z.d), 0.88), 'N', 0)}`)}`,
    ]; },
  }),
  task({
    id: 'pn39', karte: 'kraft', stufe: 1, familie: 'schaetzen', src: `${FK('562')}, ${TB('436')}`,
    title: 'Kopfrechnen: Kraft abschätzen',
    gen: () => ({ D: pick([40, 50, 63, 80, 100]), pe: pick([5, 6]), o: mische(4) }),
    text: (p) => `Schätze ohne Taschenrechner die theoretische Kolbenkraft F_th = p_e · A für ${l('D = ' + u(p.D, 'mm'))} und ${v('p_e = ' + u(p.pe, 'bar'))}. Tipp: π : 4 ≈ 0,8.`,
    asks: (p) => {
      const F = kraftTheorie(p.pe, flaeche(p.D)), r = (x: number) => `rund ${fmt(Math.round(x / 10) * 10)} N`;
      return [auswahl('F_th', p.o, r(F), [[r(F / 10), 'Faktor 10 vergessen: 1 bar = 10 N/cm².'], [r(F * 10), '1 bar sind 10 N/cm², nicht 100 N/cm².'], [r(F / 4), 'A = 0,8 · D², nicht 0,2 · D².']])];
    },
    tipps: () => ['A ≈ 0,8 · D² mit D in cm.', `p_e in N/cm² = bar mal 10.`, 'Dann A · p_e.'],
    loesung: (p) => [`${eq(`A ≈ 0,8 · ${fmt(p.D / 10)}² ≈ ${u(0.785 * (p.D / 10) ** 2, 'cm²', 1)}`)}`, `${eq(`F_th ≈ ${u(p.pe * 10, 'N/cm²')} · ${u(flaeche(p.D), 'cm²', 1)} ≈ ${u(kraftTheorie(p.pe, flaeche(p.D)), 'N', 0)}`)}`, 'Mit η ≈ 0,88 wird die wirksame Kraft etwa 12 % kleiner (TB S. 436).'],
  }),
  task({
    id: 'pn40', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('99')}, ${TB('436')}`,
    title: 'Luftverbrauch mit der Formel',
    gen: erst({ D: 50, s: 120, pe: 6, n: 100, dw: false }, () => ({ D: pick([25, 32, 40, 50, 63, 80, 100]), s: rng(25, 300, 25), pe: pick([4, 5, 6, 7]), n: rng(10, 120, 10), dw: Math.random() < 0.5 })),
    draw: (p) => zylPhysik({ D: p.D, d: p.D * 0.3, medium: 'luft', feder: !p.dw, masse: [`⌀${p.D}`], tl: `p_e = ${p.pe} bar` }),
    text: (p) => `Ein ${p.dw ? 'doppeltwirkender' : 'einfachwirkender'} Zylinder (${l('D = ' + u(p.D, 'mm'))}, Hub ${l('s = ' + u(p.s, 'mm'))}) wird mit ${v('p_e = ' + u(p.pe, 'bar'))} ${p.n}-mal pro Minute betätigt. Wie viel Liter unverdichtete Luft braucht er pro Minute? (p_amb = 1 bar)`,
    asks: (p) => [num('Q', 'l/min', luftverbrauch(flaeche(p.D), p.s / 10, p.n, p.pe, p.dw))],
    fehler: (p) => [
      { ask: 0, v: luftverbrauch(flaeche(p.D), p.s / 10, p.n, p.pe, !p.dw), msg: p.dw ? 'Doppeltwirkend: rund das Doppelte, weil auch der Rückhub Luft braucht.' : 'Einfachwirkend: nur einmal, der Rückhub geht mit der Feder.' },
      { ask: 0, v: (luftverbrauch(flaeche(p.D), p.s / 10, p.n, p.pe, p.dw) * p.pe) / (p.pe + 1), msg: 'Nimm (p_e + p_amb) : p_amb, nicht nur p_e.' },
      { ask: 0, v: luftverbrauch(flaeche(p.D), p.s / 10, p.n, p.pe, p.dw) / (p.pe + 1), msg: 'Das ist die verdichtete Luft. Angesaugt wird (p_e + p_amb) : p_amb mal so viel.' },
    ],
    tipps: () => ['Q = A · s · n · (p_e + p_amb) : p_amb, doppeltwirkend mal 2.', 'A in cm², s in cm: dann cm³/min.', '1000 cm³ = 1 l.'],
    loesung: (p) => { const A = flaeche(p.D), Q = luftverbrauch(A, p.s / 10, p.n, p.pe, p.dw); return [
      `Formel ohne Zahlen: ${eq(`${v('Q')} ${p.dw ? '≈ 2 · ' : '= '}A · ${l('s')} · n · (${v('p_e')} + ${v('p_amb')}) : ${v('p_amb')}`)}`,
      `${eq(`${v('Q')} = ${p.dw ? '2 · ' : ''}${u(A, 'cm²', 2)} · ${u(p.s / 10, 'cm')} · ${p.n}/min · (${p.pe} + 1) bar : 1 bar = ${u(Q * 1000, 'cm³/min', 0)} = ${v(u(Q, 'l/min', 1))}`)}`,
      'Toträume (Leitungen, Endstellungen) können den wirklichen Verbrauch bis 25 % erhöhen (TB S. 436).',
    ]; },
  }),
  task({
    id: 'pn41', karte: 'kraft', stufe: 1, familie: 'rechnen', src: RB('99–100'),
    title: 'Luftverbrauch mit der q-Tabelle',
    gen: erst({ D: 35, pe: 4, s: 15, n: 30, dw: false }, () => ({ D: pick(Q_D), pe: pick(Q_P), s: rng(10, 200, 5), n: rng(10, 60, 5), dw: Math.random() < 0.3 })),
    draw: () => tabelle(['D in mm', '4 bar', '6 bar', '8 bar'], Q_D.map((d) => [d, ...Q_P.map((pp) => fmt(Q_TABELLE[d][pp], 3))]), { titel: 'q in l je cm Hub', ausSpalten: 3 }),
    text: (p) => `Ein ${p.dw ? 'doppeltwirkender' : 'einfachwirkender'} Zylinder: ${l('D = ' + u(p.D, 'mm'))}, ${v('p_e = ' + u(p.pe, 'bar'))}, Hub ${l('s = ' + u(p.s, 'mm'))}, ${p.n} Hübe pro Minute. Bestimme den Luftverbrauch mit dem spezifischen Luftverbrauch q aus der Tabelle (RB S. 99).`,
    asks: (p) => [num('Q', 'l/min', luftverbrauchQ(Q_TABELLE[p.D][p.pe], p.s / 10, p.n, p.dw), 2)],
    fehler: (p) => [{ ask: 0, v: luftverbrauchQ(Q_TABELLE[p.D][p.pe], p.s, p.n, p.dw), msg: 'q gilt je cm Hub. Der Hub muss in cm eingesetzt werden.' }],
    tipps: () => ['Zeile D, Spalte p_e: q in l je cm Hub.', 'Q = q · s · n mit s in cm.', 'Doppeltwirkend: Q ≈ 2 · q · s · n.'],
    loesung: (p) => [`Formel: ${eq(`${v('Q')} = q · ${l('s')} · n`)}${p.dw ? ` (doppeltwirkend ${eq('Q ≈ 2 · q · s · n')})` : ''}`, `Tabelle: ${eq(`q = ${fmt(Q_TABELLE[p.D][p.pe], 3)} l/cm`)}`, `${eq(`${v('Q')} = ${p.dw ? '2 · ' : ''}${fmt(Q_TABELLE[p.D][p.pe], 3)} l/cm · ${u(p.s / 10, 'cm')} · ${p.n}/min = ${v(u(luftverbrauchQ(Q_TABELLE[p.D][p.pe], p.s / 10, p.n, p.dw), 'l/min', 2))}`)}`],
  }),
  task({
    id: 'pn42', karte: 'kraft', stufe: 3, familie: 'kette', src: RB('100'),
    title: 'Hubeinrichtung: Luft für alle Zyklen',
    gen: erst({ pe: 4.5, z: 350 }, () => ({ pe: pick([4, 4.5, 5, 6]), z: rng(100, 800, 50) })),
    draw: () => tabelle(['', '–MM1', '–MM2', '–MM3'], [['D in mm', 25, 50, 35], ['s in mm', 100, 850, 520]], { titel: 'Doppeltwirkende Zylinder', ausSpalten: 0 }),
    text: (p) => `Eine Hubeinrichtung hat drei doppeltwirkende Zylinder (Tabelle): Sperrzylinder –MM1, Hubzylinder –MM2, Verschiebezylinder –MM3. In einem Zyklus fährt jeder Zylinder einmal aus und ein. Der Druck ist ${v('p_e = ' + u(p.pe, 'bar'))}. Wie viel Luft (angesaugt) brauchen ${p.z} Zyklen? a) pro Zyklus in Liter, b) für alle Zyklen in m³.`,
    asks: (p) => {
      const zyk = [[25, 10], [50, 85], [35, 52]].reduce((a, [D, s]) => a + luftverbrauch(flaeche(D), s, 1, p.pe, true), 0);
      return [num('a) pro Zyklus', 'l', zyk, 2), num('b) gesamt', 'm³', (zyk * p.z) / 1000, 2)];
    },
    tipps: () => ['Pro Zylinder: V ≈ 2 · A · s · (p_e + p_amb) : p_amb (n = 1 Zyklus).', 'Die drei Werte zusammenzählen.', 'Mal Anzahl Zyklen, 1000 l = 1 m³.'],
    loesung: (p) => {
      const t = [[25, 10, '–MM1'], [50, 85, '–MM2'], [35, 52, '–MM3']] as const;
      const z = t.map(([D, s]) => luftverbrauch(flaeche(D), s, 1, p.pe, true));
      const sum = z.reduce((a, b) => a + b, 0);
      return [`Formel: ${eq(`V = 2 · A · ${l('s')} · (${v('p_e')} + ${v('p_amb')}) : ${v('p_amb')}`)} je Zylinder und Zyklus`, ...t.map(([D, s, nm2], i) => `${nm2}: ${eq(`2 · ${u(flaeche(D), 'cm²', 2)} · ${u(s, 'cm')} · ${fmt(p.pe + 1)} = ${u(z[i], 'l', 2)}`)}`),
        `a) ${eq(`${u(sum, 'l', 2)}`)} pro Zyklus`, `b) ${eq(`${u(sum, 'l', 2)} · ${p.z} = ${u(sum * p.z, 'l', 0)} = ${v(u((sum * p.z) / 1000, 'm³', 2))}`)}`];
    },
  }),
  task({
    id: 'pn43', karte: 'kraft', stufe: 2, familie: 'rechnen', src: RB('100'),
    title: 'Leck im Druckluftnetz',
    gen: erst({ q: 10, k: 0.04 }, () => ({ q: pick([5, 8, 10, 15, 20, 30]), k: pick([0.03, 0.04, 0.05]) })),
    text: (p) => `Aus einer kleinen Leckstelle (wie ein Loch mit 0,5 mm Durchmesser) entweichen ${v(u(p.q, 'l/min'))}. Die Leitung steht dauernd unter Druck. 1 m³ Druckluft kostet ${fmt(p.k)} Fr. Wie gross ist a) der Verlust in m³ pro Jahr, b) der Verlust in Franken pro Jahr?`,
    asks: (p) => [num('a) Verlust', 'm³', (p.q * 60 * 24 * 365) / 1000, 0), num('b) Kosten', 'Fr.', ((p.q * 60 * 24 * 365) / 1000) * p.k, 2)],
    tipps: () => ['Minuten pro Jahr: 60 · 24 · 365.', '1000 l = 1 m³.', 'Kosten = m³ · Preis.'],
    loesung: (p) => { const m = (p.q * 525600) / 1000; return [`Formel: ${eq('V = Q · t')} &nbsp; ${eq('Kosten = V · Preis')}`, `${eq(`60 · 24 · 365 = 525 600 min`)}`, `a) ${eq(`${u(p.q, 'l/min')} · 525 600 min = ${u(p.q * 525600, 'l', 0)} = ${u(m, 'm³', 0)}`)}`, `b) ${eq(`${u(m, 'm³', 0)} · ${fmt(p.k)} Fr./m³ = ${u(m * p.k, 'Fr.', 2)}`)}`, 'Rechenbuch S. 100 rechnet in Euro. Lecks sind teuer: Druckluft ist eine teure Energieform.']; },
  }),
  task({
    id: 'pn44', karte: 'kraft', stufe: 3, familie: 'fehler', src: `${RB('96–97')}, Kreativ · Fehler finden`,
    title: 'Finde den Fehler in der Rechnung',
    gen: () => ({ D: pick([40, 50, 63, 80]), d: 0, pe: pick([5, 6]), eta: pick([0.85, 0.9]), z: rng(0, 2, 1), o: mische(3) }),
    text: (p) => {
      const d = STANGE[p.D], A1 = flaeche(p.D), A2 = ringflaeche(p.D, d);
      const z1 = p.z === 0 ? `F_1 = ${fmt(p.pe)} · ${fmt(A1, 2)} · ${fmt(p.eta)} = ${fmt(p.pe * A1 * p.eta, 0)} N` : `F_1 = ${fmt(p.pe * 10)} · ${fmt(A1, 2)} · ${fmt(p.eta)} = ${fmt(kolbenkraft(p.pe, A1, p.eta), 0)} N`;
      const A2f = p.z === 1 ? flaeche(p.D - d) : A2;
      const z2 = p.z === 1 ? `A_2 = π · (${fmt(p.D / 10)} − ${fmt(d / 10)})² : 4 = ${fmt(A2f, 2)} cm²` : `A_2 = π · (${fmt(p.D / 10)}² − ${fmt(d / 10)}²) : 4 = ${fmt(A2, 2)} cm²`;
      const z3 = p.z === 2 ? `F_2 = ${fmt(p.pe * 10)} · ${fmt(A2, 2)} = ${fmt(kraftTheorie(p.pe, A2), 0)} N` : `F_2 = ${fmt(p.pe * 10)} · ${fmt(A2f, 2)} · ${fmt(p.eta)} = ${fmt(kolbenkraft(p.pe, A2f, p.eta), 0)} N`;
      return `Doppeltwirkender Zylinder D = ${p.D} mm, d = ${d} mm, p_e = ${p.pe} bar, η = ${fmt(p.eta)}. Ein Kollege rechnet:<br>Zeile 1: ${eq(z1)}<br>Zeile 2: ${eq(z2)}<br>Zeile 3: ${eq(z3)}<br>In welcher Zeile steckt der Fehler?`;
    },
    asks: (p) => {
      const L: [string, string][] = [['Zeile 1', 'Zeile 1: bar nicht in N/cm² umgerechnet (mal 10 fehlt).'], ['Zeile 2', 'Zeile 2: (D − d)² statt D² − d².'], ['Zeile 3', 'Zeile 3: Wirkungsgrad η fehlt.']];
      return [ausListe('Fehler', p.o, L, p.z, 3)];
    },
    tipps: () => ['Prüfe die Einheiten: bar oder N/cm²?', 'Ringfläche: zuerst quadrieren, dann abziehen.', 'Wirksame Kraft immer mit η.'],
    loesung: (p) => [['Zeile 1: p_e muss in N/cm² stehen (6 bar = 60 N/cm²), sonst wird F zehnmal zu klein.', 'Zeile 2: Ringfläche = π · (D² − d²) : 4, nicht π · (D − d)² : 4.', 'Zeile 3: Der Wirkungsgrad fehlt. Wirksame Kraft F = p_e · A · η.'][p.z]],
  }),
  task({
    id: 'pn45', karte: 'kraft', stufe: 3, familie: 'kette', knobel: true, src: RB('100'),
    title: 'Pneumatischer Drehantrieb',
    gen: erst({ D: 70, pe: 4, s: 25, n: 35, m: 2.5, z: 36, eta: 0.9 }, () => ({ D: pick([50, 63, 70, 80]), pe: pick([4, 5, 6]), s: pick([20, 25, 30, 40]), n: pick([20, 30, 35, 40]), m: pick([2, 2.5, 3]), z: pick([30, 36, 40]), eta: 0.9 })),
    text: (p) => `Ein doppeltwirkender Zylinder (${l('D = ' + u(p.D, 'mm'))}, Hub ${l('s = ' + u(p.s, 'mm'))}, ${v('p_e = ' + u(p.pe, 'bar'))}, ${p.n} Hübe/min) treibt über eine Zahnstange ein Zahnrad (m = ${fmt(p.m)} mm, z = ${p.z}). Berechne a) den Luftverbrauch in einem Arbeitstag von 8 h bei 90 % Nutzung (m³), b) die Kraft F in der Zahnstange (η = ${fmt(p.eta)}), c) das Drehmoment am Zahnrad, d) den Drehwinkel α für einen Hub.`,
    asks: (p) => {
      const Q = luftverbrauch(flaeche(p.D), p.s / 10, p.n, p.pe, true), F = kolbenkraft(p.pe, flaeche(p.D), p.eta), d = p.m * p.z;
      return [num('a) Luft pro Tag', 'm³', (Q * 480 * 0.9) / 1000, 2), num('b) F', 'N', F, 0), num('c) M', 'N·m', (F * d) / 2000, 1), num('d) α', '°', ((p.s / (d / 2)) * 180) / Math.PI, 1)];
    },
    tipps: () => ['a) Q ≈ 2 · A · s · n · (p_e + 1) : 1, mal 8 · 60 · 0,9 Minuten.', 'b) F = p_e · A · η, c) M = F · d : 2 mit d = m · z.', 'd) Bogen = Hub s, α = s : r im Bogenmass, mal 180° : π.'],
    loesung: (p) => {
      const A = flaeche(p.D), Q = luftverbrauch(A, p.s / 10, p.n, p.pe, true), F = kolbenkraft(p.pe, A, p.eta), d = p.m * p.z;
      return [
        `a) ${eq(`Q ≈ 2 · ${u(A, 'cm²', 2)} · ${u(p.s / 10, 'cm')} · ${p.n}/min · ${p.pe + 1} = ${u(Q, 'l/min', 2)}`)} &nbsp; ${eq(`${u(Q, 'l/min', 2)} · 432 min = ${v(u((Q * 432) / 1000, 'm³', 2))}`)}`,
        `b) ${eq(`${f('F')} = ${u(p.pe * 10, 'N/cm²')} · ${u(A, 'cm²', 2)} · ${fmt(p.eta)} = ${f(u(F, 'N', 0))}`)}`,
        `c) ${eq(`d = m · z = ${u(d, 'mm')}`)} &nbsp; ${eq(`M = F · d : 2 = ${u(F, 'N', 0)} · ${u(d / 2000, 'm', 3)} = ${u((F * d) / 2000, 'N·m', 1)}`)}`,
        `d) ${eq(`α = s : r · 180° : π = ${fmt(p.s)} : ${fmt(d / 2)} · 57,3° = ${u(((p.s / (d / 2)) * 180) / Math.PI, '°', 1)}`)}`,
      ];
    },
  }),
];

/** Alle Normzylinder-Durchmesser, damit Tests sie finden. */
export { NORM_D, normzylinder, steuerSignal };
export const AUFGABEN: Task[] = LISTE;
