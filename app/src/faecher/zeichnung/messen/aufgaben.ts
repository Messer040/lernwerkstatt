// Kapitel «Messen und Prüfen»: Bügelmessschraube und Messuhr ablesen, Messregeln (03.12.2026).
// Abgleich mit Fachkunde Metall, 58. Aufl., S. 13–42 (Paket P11, 05.12.2026): Grundbegriffe, Messabweichungen,
// Messunsicherheit und Messmittelfähigkeit, Endmasse und Lehren, Messschieber mit Nonius, Fühlhebel, Feinzeiger,
// pneumatische, induktive und optische Messgeräte, Koordinatenmessgerät. Rechenwege und Buchseiten in `rechnen.ts`.
// Eigene Aufgaben. Bilder im Stil Blueprint aus `../messtechnik.ts` und `./bilder.ts` (Anregung: Videos New Mind, Bilder von Elias).
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { ablesen, luftmessung, messschraube, messuhrVergleich, schaltTaster } from '../messtechnik';
import { alphaText } from '../../maschinen/pressverband/daten';
import { bohrungsAbstand, endmassKombi, fuehlhebel, kmgPlatte, messschieber, summenTaster, unsicherBand } from './bilder';
import {
  ALPHA_ALU, ALPHA_STAHL, NONIUS_L, deckStrich, endmassKombination, faehig, fuehlhebelKorrigiert, korrFaktor, korrektion,
  laengenaenderung, noniusteil, noniuswert, r3, r4, rundheitOval, systAbw, uErweitert, uGeraet, uKombiniert, uZul, urteilMitU,
} from './rechnen';

const r2 = (x: number) => Math.round(x * 100) / 100;
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
const um = (x: number, d = 0) => `${fmt(x, d)} µm`;
const vz = (x: number) => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${fmt(Math.abs(x), 2)}`);
/** Vorzeichen-Zahl in µm, z. B. «+7», «−3». */
const vzu = (x: number) => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${fmt(Math.abs(x), 0)}`);
/** Genau auf 0,01 mm: Toleranz absolut etwa 0,004 mm. */
const genau = (v: number) => 0.004 / v;
/** Genau auf 1 µm bei Angaben in mm: Toleranz absolut 0,0004 mm. */
const aufUm = (v: number) => 0.0004 / Math.abs(v);
const reihen = () => [mische(5), mische(5), mische(5)];
const reihenN = (n: number) => Array.from({ length: n }, () => mische(5));
const abc = 'abcdefg';
/** Zufallszahl ungleich 0 im Bereich ±(a…b). */
const pm = (a: number, b: number) => pick([-1, 1]) * rng(a, b, 1);

/** Messwert der Messschraube 0–15 mm, Trommel nie 0 (sonst fällt «Trommel × 0,1» mit richtig zusammen). */
function messwert(halb?: boolean) {
  for (;;) {
    const ganz = rng(1, 14, 1);
    const h = halb ?? Math.random() < 0.5;
    const tr = rng(3, 47, 1);
    const w = r2(ganz + (h ? 0.5 : 0) + tr / 100);
    if (w <= 14.97) return w;
  }
}

/** Endmass-Stapel: grosses Endmass plus ein kleines mit Kommastelle. Alle Werte gibt es im 46-teiligen Satz (FK S. 25, Tab. 3). */
function stapel() {
  const a = pick([20, 30, 40, 50, 60]);
  const b = pick([1.005, 1.2, 1.5, 1.8, 1.04, 3]);
  return [a, b];
}
const summe = (st: number[]) => r3(st[0] + st[1]);
const abwZufall = (min = 1) => r2(pick([-1, 1]) * rng(min, 9, 1) / 100);

// ================= Karte «grund»: Grundbegriffe (FK S. 15–17, 22) =================
const PRUEFART = {
  subjektiv: { name: 'Subjektives Prüfen', faelle: ['Du fährst mit dem Fingernagel über die Kante: Ist ein Grat da?', 'Du schaust die gedrehte Fläche von Auge an: Hat sie Rattermarken?', 'Du tastest mit dem Finger, ob die Fläche glatt genug ist.'] },
  messen: { name: 'Messen', faelle: ['Du bestimmst den Durchmesser einer Welle mit der Bügelmessschraube.', 'Du misst die Länge eines Bolzens mit dem Messschieber.', 'Du liest an der Messuhr die Abweichung zum Endmass ab.'] },
  lehren: { name: 'Lehren', faelle: ['Du prüfst eine Bohrung mit dem Grenzlehrdorn.', 'Du schiebst eine Grenzrachenlehre über eine Welle.', 'Du schraubst einen Gewindelehrring auf ein Gewinde.'] },
} as const;
type Art = keyof typeof PRUEFART;
const ARTEN: Art[] = ['subjektiv', 'messen', 'lehren'];
const ART_IST: Record<Art, string> = {
  subjektiv: 'Subjektiv heisst: nur mit den Sinnen, ohne Messgerät und ohne Lehre.',
  messen: 'Messen ergibt einen Zahlenwert mit Einheit.',
  lehren: 'Lehren ergibt keinen Zahlenwert, nur Gut oder Ausschuss.',
};
const ART_HIER: Record<Art, string> = {
  subjektiv: 'Hier brauchst du kein Gerät.',
  messen: 'Hier liest du einen Zahlenwert ab.',
  lehren: 'Hier erhältst du nur Gut oder Ausschuss.',
};

/** Messgeräte mit Messbereich und kleinstem Schritt (FK S. 21 Tab. 1, S. 26, 29, 31, 33). */
const GERAETE = [
  { name: 'mechanische Bügelmessschraube', an: 25, en: 50, schritt: 0.01, art: 'Skw' },
  { name: 'mechanische Bügelmessschraube', an: 50, en: 75, schritt: 0.01, art: 'Skw' },
  { name: 'elektronische Bügelmessschraube', an: 0, en: 30, schritt: 0.001, art: 'Zw' },
  { name: 'Taschenmessschieber mit 1/20-Nonius', an: 0, en: 150, schritt: 0.05, art: 'Now' },
  { name: 'mechanische Messuhr', an: 0, en: 10, schritt: 0.01, art: 'Skw' },
  { name: 'Feinmessuhr', an: 0, en: 1, schritt: 0.001, art: 'Skw' },
  { name: 'mechanischer Feinzeiger', an: -0.05, en: 0.05, schritt: 0.001, art: 'Skw' },
] as const;
const SCHRITT_NAME = { Skw: 'Skalenteilungswert (Skw)', Zw: 'Ziffernschrittwert (Zw)', Now: 'Noniuswert (Now)', G: 'Fehlergrenze (G)' } as const;
type SchrittArt = keyof typeof SCHRITT_NAME;
const SCHRITT_WARUM: Record<SchrittArt, string> = {
  Skw: 'Den Skalenteilungswert gibt es bei einer Strichskale (Zeiger oder Trommel).',
  Zw: 'Den Ziffernschrittwert gibt es nur bei einer Ziffernanzeige (digital).',
  Now: 'Den Noniuswert gibt es nur beim Messschieber mit Nonius.',
  G: 'Die Fehlergrenze ist die erlaubte Messabweichung, nicht der kleinste Schritt der Anzeige.',
};

const BEGRIFF_PM = {
  Kalibrieren: { def: 'Kalibrieren heisst: die Abweichung vom richtigen Wert ermitteln, ohne etwas zu verändern.', faelle: ['Die Messschraube wird mit Endmassen verglichen. Die Abweichungen kommen in einen Kalibrierschein.', 'Im Messraum wird die Abweichung der Messuhr vom richtigen Wert ermittelt. Ein Aufkleber zeigt den nächsten Termin.'] },
  Eichen: { def: 'Eichen heisst: Prüfung und Stempel durch eine Eichbehörde, z. B. bei Waagen.', faelle: ['Eine Behörde prüft die Waage im Versand und stempelt sie.'] },
  Justieren: { def: 'Justieren heisst: das Gerät so verändern, dass die Abweichungen möglichst klein werden.', faelle: ['An einer Waage werden Gewichte geändert, damit die Abweichungen kleiner werden.', 'Der Servicetechniker verstellt das Messgerät, bis die Abweichungen möglichst klein sind.'] },
  Einstellen: { def: 'Einstellen heisst: die Anzeige auf einen bestimmten Wert stellen, z. B. auf 0.', faelle: ['Du stellst die Messuhr auf dem Endmass-Stapel auf 0.', 'Du drückst am elektronischen Messschieber die Taste ZERO.'] },
} as const;
type PmBegriff = keyof typeof BEGRIFF_PM;
const PM: PmBegriff[] = ['Kalibrieren', 'Eichen', 'Justieren', 'Einstellen'];

// ================= Karte «abweichung» (FK S. 16–22) =================
const SYS_FAELLE = ['Das Werkstück ist 6 K wärmer als 20 °C. Die Temperatur ist bekannt.', 'Die Messspindel hat eine kleine Steigungsabweichung.', 'Der Radius der Tastkugel wird nicht berücksichtigt.', 'Die Skala ist ungenau geteilt.'];
const ZUF_FAELLE = ['Die Messkraft schwankt von Messung zu Messung, niemand weiss wie.', 'Die Raumtemperatur schwankt unbekannt hin und her.'];
const A_SYS = 'systematisch: macht den Messwert unrichtig, ausgleichbar';
const A_ZUF = 'zufällig: macht den Messwert unsicher, nicht ausgleichbar';
const A_F1 = 'systematisch: macht den Messwert unsicher, nicht ausgleichbar';
const A_F2 = 'zufällig: macht den Messwert unrichtig, ausgleichbar';

const QUELLEN = ['Temperatur', 'Messeinrichtung', 'Prüfer', 'Messverfahren'];
/** Drei Unsicherheitsanteile in µm mit «schöner» Wurzel (zum Kopfrechnen). */
const TRIPEL: [number, number, number][] = [[2, 1, 2], [2, 3, 6], [4, 4, 2], [1, 4, 8], [2, 6, 9], [4, 4, 7], [6, 6, 7], [3, 4, 12]];

/** Geräte für die Messmittelfähigkeit: mechanisch U ≈ 1 Skw, elektronisch U ≈ 3 Zw (FK S. 21). T in mm. */
const FAEHIG_G = [
  { name: 'eine mechanische Bügelmessschraube', s: 0.01, el: false, txt: 'Skw = 0,01 mm', T: [0.02, 0.03, 0.05, 0.1, 0.2, 0.3], bereich: (n: number) => `${Math.floor(n / 25) * 25} … ${Math.floor(n / 25) * 25 + 25} mm` },
  { name: 'einen Messschieber mit Rundskale', s: 0.05, el: false, txt: 'Skw = 0,05 mm', T: [0.1, 0.2, 0.3, 0.5, 0.8, 1], bereich: () => '0 … 150 mm' },
  { name: 'eine mechanische Messuhr, mit Endmassen auf 0 gestellt', s: 0.01, el: false, txt: 'Skw = 0,01 mm', T: [0.03, 0.05, 0.08, 0.1, 0.2, 0.3], bereich: () => '10 mm (Unterschiedsmessung)' },
  { name: 'eine elektronische Bügelmessschraube', s: 0.001, el: true, txt: 'Zw = 0,001 mm', T: [0.01, 0.02, 0.03, 0.05, 0.1], bereich: () => '0 … 30 mm' },
  { name: 'einen mechanischen Feinzeiger, mit Endmassen auf 0 gestellt', s: 0.001, el: false, txt: 'Skw = 0,001 mm', T: [0.006, 0.008, 0.01, 0.013, 0.02], bereich: () => '± 50 µm (Unterschiedsmessung)' },
];
const F_OK = 'fähig: U ist klein genug';
const F_U = 'nicht fähig: U ist zu gross';
const F_MB = 'nicht fähig: Messbereich zu klein';

const U_GUT = 'sicher gut';
const U_AUS = 'sicher Ausschuss';
const U_UNS = 'unsicher';

// ================= Karte «lehren» (FK S. 23–25) =================
const KLASSEN = {
  'Klasse K': 'Bezugsnormal zum Kalibrieren von Endmassen',
  'Klasse 0': 'Einstellen und Kalibrieren von Lehren und Messgeräten im klimatisierten Messraum',
  'Klasse 1': 'meistbenutztes Gebrauchsnormal im Messraum und in der Fertigung',
  'Klasse 2': 'Einstellen und Prüfen von Werkzeugen, Maschinen und Vorrichtungen',
} as const;
type Klasse = keyof typeof KLASSEN;

/** Fragen zu Grenzlehren und Taylor (FK S. 24). [Frage, richtig, falsch mit Erklärung] */
const LEHREN_FRAGEN: [string, string, [string, string][]][] = [
  ['Taylorscher Grundsatz: Was gilt?', 'Gutlehre prüft Mass und Form, Ausschusslehre nur ein Mass', [
    ['Ausschusslehre prüft Mass und Form, Gutlehre nur ein Mass', 'Umgekehrt: Die Gutlehre muss sich mit dem ganzen Werkstück paaren lassen, also Mass und Form prüfen.'],
    ['Gutlehre und Ausschusslehre prüfen beide Mass und Form', 'Die Ausschusslehre ist eine reine Masslehre. Sie prüft nur ein einzelnes Mass, z. B. den Durchmesser.'],
    ['Gutlehre und Ausschusslehre prüfen beide nur ein Mass', 'Die Gutlehre verkörpert Mass und Form, z. B. die Zylinderform einer Bohrung.'],
  ]],
  ['Woran erkennst du die Ausschussseite eines Grenzlehrdorns?', 'rot markiert, kurzer Prüfzylinder', [
    ['grün markiert, langer Prüfzylinder', 'Lang ist die Gutseite. Die Ausschussseite ist rot.'],
    ['rot markiert, langer Prüfzylinder', 'Rot stimmt, aber die Ausschussseite hat einen kurzen Prüfzylinder.'],
    ['ohne Farbe, mit Hartmetallleisten', 'Hartmetallleisten hat oft die Gutseite, weil sie mehr verschleisst.'],
  ]],
  ['Warum verschleisst die Gutseite schneller als die Ausschussseite?', 'Sie geht bei jedem guten Teil ganz durch', [
    ['Sie ist aus weicherem Stahl gemacht', 'Am Werkstoff liegt es nicht. Die Gutseite gleitet bei jedem Gutteil über die Prüfstelle.'],
    ['Sie wird mit mehr Kraft angedrückt', 'Die Gutseite soll durch ihr Eigengewicht gleiten, ohne Kraft.'],
    ['Sie wird öfter gereinigt und gefettet', 'Das Reinigen schadet nicht. Die Ausschussseite schnäbelt nur an, die Gutseite geht ganz durch.'],
  ]],
  ['Warum taugt Lehren nicht zur Qualitätslenkung, z. B. beim Drehen?', 'Es gibt keine Messwerte, nur Gut oder Ausschuss', [
    ['Lehren sind für Drehteile zu ungenau', 'Für übliche Toleranzen sind Lehren genau genug. Es fehlt der Zahlenwert, um zu sehen, wohin die Masse wandern.'],
    ['Lehren dauert länger als Messen', 'Lehren ist meist sogar schneller. Es fehlt aber der Zahlenwert.'],
    ['Lehren gibt es nur für Bohrungen', 'Für Wellen gibt es Grenzrachenlehren und Lehrringe.'],
  ]],
  ['Warum entspricht eine Grenzrachenlehre nicht dem Taylorschen Grundsatz?', 'Ihre Gutseite prüft nur das Mass, nicht die Form', [
    ['Ihre Ausschussseite prüft auch die Form', 'Die Ausschussseite soll nur ein Mass prüfen. Das stimmt bei der Rachenlehre. Das Problem ist die Gutseite.'],
    ['Sie hat gar keine Ausschussseite', 'Die Grenzrachenlehre hat eine Gut- und eine Ausschussseite (rot, angeschrägte Backen).'],
    ['Sie ist nur für Bohrungen gedacht', 'Die Grenzrachenlehre prüft Wellen und Dicken.'],
  ]],
];

/** Fragen zum Messen mit dem Messschieber (FK S. 27). */
const SCHIEBER_FRAGEN: [string, string, [string, string][]][] = [
  ['Aussenmessung: Wie setzt du die Messschenkel an?', 'möglichst weit über das Werkstück', [
    ['nur mit den äussersten Spitzen', 'An den Spitzen kippt der Schieber leichter (Kippfehler). Schenkel möglichst weit über das Werkstück.'],
    ['mit den Messschneiden', 'Die Messschneiden sind nur für schmale Nuten und Einstiche.'],
    ['leicht schräg, damit sie greifen', 'Schräges Ansetzen gibt eine Messabweichung.'],
  ]],
  ['Innenmessung in einer Bohrung: Was legst du zuerst an?', 'den festen Messschenkel', [
    ['den beweglichen Messschenkel', 'Zuerst den festen Schenkel anlegen, dann den beweglichen nachführen.'],
    ['die Tiefenmessstange', 'Die Tiefenmessstange ist für Tiefen, nicht für Durchmesser.'],
    ['beide gleichzeitig mit viel Kraft', 'Viel Kraft gibt einen Kippfehler. Zuerst den festen Schenkel anlegen.'],
  ]],
  ['Die Ablesung an der Messstelle ist schwierig. Was tust du?', 'Schieber festklemmen und vorsichtig abziehen', [
    ['schräg von der Seite ablesen', 'Schräg ablesen gibt eine Messabweichung durch Parallaxe.'],
    ['den Wert ungefähr schätzen', 'Schätzen ist kein Messen. Festklemmen und abziehen.'],
    ['fester andrücken, damit nichts rutscht', 'Zu viel Messkraft gibt einen Kippfehler.'],
  ]],
  ['Tiefe einer abgesetzten Bohrung messen: Was hilft?', 'eine Tiefenmessbrücke', [
    ['die Messschneiden', 'Die Messschneiden sind für schmale Nuten und Einstiche.'],
    ['den Messschieber schräg ansetzen', 'Schräg ansetzen gibt eine Messabweichung. Die Brücke hält ihn senkrecht.'],
    ['die Kreuzschnäbel', 'Die Kreuzschnäbel sind für Innenmessungen, nicht für Tiefen.'],
  ]],
];

/** Fragen zu Messuhr, Feinmessuhr und Feinzeiger (FK S. 31–33). */
const UHR_FRAGEN: [string, string, [string, string][]][] = [
  ['Warum misst man mit der Messuhr nur in einer Bewegungsrichtung des Messbolzens?', 'Sonst kommt die Messwertumkehrspanne dazu', [
    ['Sonst springt der Zeiger über die 0', 'Der Zeiger darf über 0 gehen. Das Problem ist der Unterschied zwischen hinein und heraus.'],
    ['Sonst stimmt der Skalenteilungswert nicht', 'Der Skalenteilungswert bleibt gleich. Es geht um die Umkehr der Bewegung.'],
    ['Sonst muss man die Uhr neu kalibrieren', 'Kalibrieren ist nicht nötig. Nur eine Richtung messen genügt.'],
  ]],
  ['Woher kommt die Messwertumkehrspanne bei der mechanischen Messuhr?', 'Reibung des Messbolzens ändert die Messkraft', [
    ['Handwärme dehnt den Messbolzen', 'Wärme ist eine andere Ursache. Die Umkehrspanne kommt von der Reibung des Bolzens.'],
    ['Der Zeiger ist zu schwer', 'Am Zeiger liegt es nicht. Reibung erhöht die Messkraft beim Hineingehen und senkt sie beim Herausgehen.'],
    ['Die Skala ist ungenau geteilt', 'Eine ungenaue Skala ist eine andere systematische Abweichung.'],
  ]],
  ['Welches Gerät hat die kleinste Messwertumkehrspanne (für Rundlauf und Planlauf)?', 'Feinzeiger (f_u höchstens 0,5 µm)', [
    ['Feinmessuhr (f_u = 1 µm)', 'Gut, aber der Feinzeiger ist noch besser.'],
    ['elektronische Messuhr (f_u = 2 µm)', 'Gut geeignet, aber nicht das Beste.'],
    ['mechanische Messuhr (f_u = 3 µm)', 'Die mechanische Messuhr hat die grösste Umkehrspanne.'],
  ]],
  ['Darf man den Messbolzen einer Messuhr ölen?', 'Nein, weder ölen noch fetten', [
    ['Ja, damit er leichter läuft', 'Messbolzen dürfen weder geölt noch gefettet werden.'],
    ['Ja, mit säurefreier Vaseline', 'Vaseline ist für Endmasse nach dem Gebrauch, nicht für Messbolzen.'],
    ['Nur bei elektronischen Messuhren', 'Gilt für alle Messuhren: nicht ölen, nicht fetten.'],
  ]],
  ['Was passt zum mechanischen Feinzeiger?', 'Skw 1 µm, Messbereich 50 µm oder 100 µm', [
    ['Skw 1 µm, Messbereich 1 mm', 'Das ist die Feinmessuhr.'],
    ['Skw 0,01 mm, Messbereich 10 mm', 'Das ist die mechanische Messuhr.'],
    ['Skw 0,05 mm, Messbereich 150 mm', 'Das ist der Messschieber.'],
  ]],
];

/** Optoelektronische Messgeräte (FK S. 37–38, 42). */
const OPTO = {
  Laserscanner: { fall: 'Ein Draht läuft durch die Fertigungslinie. Sein Durchmesser soll laufend überwacht werden.', warum: 'Der Laserscanner überwacht Durchmesser und Breiten in Fertigungslinien, auch durchlaufende Drähte.' },
  'Laser-Interferometer': { fall: 'Die Positioniergenauigkeit der X-Achse einer Fräsmaschine soll geprüft werden.', warum: 'Das Laser-Interferometer misst Verfahrwege und Positionen von Werkzeug- und Messmaschinen.' },
  'Laser-Abstandssensor': { fall: 'Ein Formmodell aus Hartschaum soll berührungslos abgetastet werden.', warum: 'Der Laser-Abstandssensor misst auf streuend reflektierenden Flächen wie Hartschaum oder Plastilin.' },
  Wellenmessgerät: { fall: 'Eine Welle wird gedreht und der Länge nach abgefahren. Gesucht sind Kontur, Geradheit und Rundlauf.', warum: 'Das Wellenmessgerät erfasst das Schattenbild von Rundteilen, mit Drehung auch Rundlauf und Geradheit.' },
  Autofokussensor: { fall: 'Die Ebenheit einer spiegelnden Trägerplatte für Schaltkreise soll gemessen werden.', warum: 'Der Autofokussensor misst glatte, spiegelnde Flächen. Die Nachführung der Linse ist die Ebenheitsabweichung.' },
} as const;
type Opto = keyof typeof OPTO;

/** Fragen zum KMG (FK S. 39–42). */
const KMG_FRAGEN: [string, string, [string, string][]][] = [
  ['Was macht ein schaltendes Tastsystem?', 'Es nimmt bei Berührung einen Punkt auf', [
    ['Es misst die Wege laufend in drei Achsen', 'Das macht das messende Tastsystem (induktive Wegaufnehmer).'],
    ['Es tastet ohne Berührung mit Licht an', 'Das macht der optische Messkopf.'],
    ['Es misst nur in der Z-Achse', 'Es übernimmt die Messwerte in X, Y und Z.'],
  ]],
  ['Mit welchem Koordinatensystem vergleicht die Software Soll und Ist?', 'Werkstückkoordinatensystem', [
    ['Gerätekoordinatensystem', 'Darin werden die Punkte erfasst. Für den Vergleich mit der Zeichnung rechnet die Software sie ins Werkstückkoordinatensystem um.'],
    ['Steuerkoordinatensystem', 'Das braucht man nur, damit der Taster nirgends anstösst.'],
  ]],
  ['Wofür dient das Steuerkoordinatensystem?', 'für die kollisionsfreie Steuerung', [
    ['für den Soll-Ist-Vergleich', 'Der Vergleich mit der Zeichnung geht im Werkstückkoordinatensystem.'],
    ['für das Kalibrieren der Glasmassstäbe', 'Kalibrieren ist etwas anderes. Das Steuerkoordinatensystem hält den Taster vom Werkstück fern.'],
    ['für das Ausdrucken des Messprotokolls', 'Das Protokoll kommt aus der Auswertung im Werkstückkoordinatensystem.'],
  ]],
  ['Optischer Messkopf: Wie misst du Durchmesser und Bohrungsabstände am besten?', 'bei Durchlicht', [
    ['bei Auflicht', 'Auflicht ist besser für Nuten. Durchmesser und Bohrungsabstände am besten bei Durchlicht.'],
    ['mit dem Laser-Abstandssensor', 'Der Abstandssensor ist für streuende Flächen wie Hartschaum.'],
  ]],
  ['Warum ist die kleine Messkraft des schaltenden Tasters ein Vorteil?', 'Kunststoffteile verformen sich kaum', [
    ['Der Taster wird dadurch schneller', 'Es geht um das Werkstück. Kleine Kraft verformt weiche Teile nicht.'],
    ['Man braucht dann keinen Messtisch', 'Der Messtisch bleibt nötig.'],
    ['Die Rubinkugel nutzt sich gar nicht ab', 'Nicht der Grund im Buch. Wichtig ist: Kunststoffteile werden nicht verformt.'],
  ]],
  ['Welchen Vorteil hat das Scannen gegenüber einzelnen Punkten?', 'mehr Punkte, genauere Formprüfung', [
    ['weniger Punkte, schnellere Auswertung', 'Beim Scannen gibt es viel mehr Punkte, nicht weniger.'],
    ['es braucht keinen Taster', 'Scannen geht berührend (messendes Tastsystem) oder optisch.'],
    ['es misst ohne Koordinaten', 'Auch beim Scannen ist jeder Punkt eine Koordinate.'],
  ]],
  ['Vorteil von Messtastern direkt in der CNC-Maschine?', 'kürzere Rüstzeit durch Antasten statt Ausrichten', [
    ['bessere Umgebung als im Messraum', 'Im Bearbeitungsraum ist die Umgebung schwierig (Späne, Wärme). Der Vorteil ist die kürzere Rüstzeit.'],
    ['kein CNC-Programm mehr nötig', 'Das Programm wird an die gemessene Bauteillage angepasst, nicht weggelassen.'],
    ['das Werkstück muss nie mehr geprüft werden', 'Kontrollmessungen gehören weiterhin dazu.'],
  ]],
];

export const AUFGABEN: Task[] = [
  // ---------------- Grundbegriffe ----------------
  task({
    id: 'mg1', karte: 'grund', stufe: 1, familie: 'begruenden', title: 'Subjektiv prüfen, messen oder lehren?', src: 'FK S. 15',
    gen: () => {
      const arten = mische(3).map((i) => ARTEN[i]);
      return { arten, faelle: arten.map((a) => pick(PRUEFART[a].faelle)), o: reihenN(3) };
    },
    text: () => 'Prüfen heisst: vorhandene Merkmale mit den geforderten vergleichen. Welche Prüfart ist das jeweils?',
    asks: (p) => p.arten.map((a, i) => wahl(`${abc[i]}) ${p.faelle[i]}`, p.o[i], PRUEFART[a].name,
      ARTEN.filter((x) => x !== a).map((x) => [PRUEFART[x].name, `${ART_IST[x]} ${ART_HIER[a]}`] as [string, string]))),
    tipps: () => ['Subjektiv: nur mit den Sinnen. Objektiv: mit Messgerät oder Lehre.', 'Messen gibt eine Zahl mit Einheit.', 'Lehren gibt nur Gut oder Ausschuss.'],
    loesung: (p) => [...p.arten.map((a, i) => `${abc[i]}) <b>${PRUEFART[a].name}</b>: ${ART_IST[a]}`), 'Messen und Lehren sind objektives Prüfen (mit Messgeräten und Hilfsmitteln).'],
  }),

  task({
    id: 'mg2', karte: 'grund', stufe: 1, familie: 'rechnen', title: 'Messspanne und kleinster Schritt', src: 'FK S. 16–17',
    gen: () => ({ g: pick(GERAETE), o: reihen() }),
    text: (p) => {
      const b = p.g.an < 0 ? `−0,05 … +0,05 mm (± 50 µm)` : `${fmt(p.g.an)} … ${fmt(p.g.en)} mm`;
      return `Ein Gerät: <b>${p.g.name}</b>, Messbereich ${b}. Der kleinste Schritt der Anzeige ist ${mm(p.g.schritt, 3)}. a) Wie gross ist die Messspanne? b) Wie heisst der kleinste Schritt bei diesem Gerät?`;
    },
    asks: (p) => {
      const R = SCHRITT_NAME[p.g.art];
      return [
        { k: 'a) Messspanne', unit: 'mm', v: r3(p.g.en - p.g.an), d: 2 },
        wahl('b) Name', p.o[0], R, (Object.keys(SCHRITT_NAME) as SchrittArt[]).filter((x) => x !== p.g.art).map((x) => [SCHRITT_NAME[x], SCHRITT_WARUM[x]] as [string, string])),
      ];
    },
    fehler: (p) => (p.g.an === 0 ? [] : [{ ask: 0, v: p.g.en, msg: p.g.an < 0 ? 'Der Messbereich geht von −0,05 bis +0,05 mm. Messspanne = Endwert − Anfangswert = 0,1 mm.' : 'Messspanne = Endwert − Anfangswert, nicht nur der Endwert.' }]),
    tipps: () => ['Messbereich: von welchem bis zu welchem Wert die Fehlergrenzen eingehalten werden.', 'Messspanne = Endwert − Anfangswert.', 'Strichskale: Skalenteilungswert. Ziffernanzeige: Ziffernschrittwert. Nonius: Noniuswert.'],
    loesung: (p) => [
      `a) Messspanne = Endwert − Anfangswert = ${fmt(p.g.en, 2)} − ${p.g.an < 0 ? '(' + vz(p.g.an) + ')' : fmt(p.g.an, 2)} = <b>${mm(p.g.en - p.g.an)}</b>`,
      `b) <b>${SCHRITT_NAME[p.g.art]}</b> = ${mm(p.g.schritt, 3)}. ${SCHRITT_WARUM[p.g.art as SchrittArt]}`,
    ],
  }),

  task({
    id: 'mg3', karte: 'grund', stufe: 2, familie: 'begruenden', title: 'Kalibrieren, Eichen, Justieren oder Einstellen?', src: 'FK S. 22',
    gen: () => {
      const b = mische(4).slice(0, 3).map((i) => PM[i]);
      return { b, faelle: b.map((x) => pick(BEGRIFF_PM[x].faelle)), o: reihenN(3) };
    },
    text: () => 'Wie heisst, was hier mit dem Messgerät passiert?',
    asks: (p) => p.b.map((x, i) => wahl(`${abc[i]}) ${p.faelle[i]}`, p.o[i], x, PM.filter((y) => y !== x).map((y) => [y, BEGRIFF_PM[y].def] as [string, string]))),
    tipps: () => ['Wird nur festgestellt oder auch verändert?', 'Eine Behörde mit Stempel: Eichen.', 'Anzeige auf 0 stellen: Einstellen.'],
    loesung: (p) => p.b.map((x, i) => `${abc[i]}) <b>${x}</b>. ${BEGRIFF_PM[x].def}`),
  }),

  // ---------------- Messabweichungen und Messunsicherheit ----------------
  task({
    id: 'ma1', karte: 'abweichung', stufe: 1, familie: 'begruenden', title: 'Systematisch oder zufällig?', src: 'FK S. 18, 20',
    gen: () => {
      const f = [{ t: pick(SYS_FAELLE), sys: true }, { t: pick(ZUF_FAELLE), sys: false }];
      if (Math.random() < 0.5) f.reverse();
      return { f, o: reihenN(3) };
    },
    text: () => 'Welche Art von Messabweichung ist das, und was macht sie mit dem Messwert?',
    asks: (p) => [
      ...p.f.map((x, i) => (x.sys
        ? wahl(`${abc[i]}) ${x.t}`, p.o[i], A_SYS, [
          [A_ZUF, 'Die Ursache ist bekannt und bleibt gleich. Das ist systematisch.'],
          [A_F1, 'Systematisch stimmt. Sie macht den Wert aber unrichtig, und man kann sie ausgleichen.'],
          [A_F2, 'Die Ursache ist bekannt und gleichbleibend, also nicht zufällig.'],
        ])
        : wahl(`${abc[i]}) ${x.t}`, p.o[i], A_ZUF, [
          [A_SYS, 'Die Schwankung ist unbekannt. Das ist zufällig.'],
          [A_F1, 'Unbekannte Schwankungen sind zufällig, nicht systematisch.'],
          [A_F2, 'Zufällig stimmt. Sie macht den Wert aber unsicher und ist nicht ausgleichbar.'],
        ]))),
      wahl('c) Wie stellst du systematische Abweichungen fest?', p.o[2], 'mit einer Vergleichsmessung (Endmass oder genaueres Gerät)', [
        ['mit Wiederholmessungen unter gleichen Bedingungen', 'Damit findest du die zufällige Streuung, nicht eine gleichbleibende Abweichung.'],
        ['durch genaues Ablesen von vorne', 'Das vermeidet die Parallaxe, zeigt aber keine Abweichung des Geräts.'],
        ['durch schnelleres Messen', 'Schnell messen ändert nichts. Du brauchst den Vergleich mit einem richtigen Wert.'],
      ]),
    ],
    tipps: () => ['Bekannt und gleichbleibend: systematisch. Unbekannt schwankend: zufällig.', 'Systematisch macht unrichtig, zufällig macht unsicher.', 'Systematische Abweichung = Vergleich mit einem Endmass. Zufällige Streuung = Wiederholmessungen.'],
    loesung: (p) => [
      ...p.f.map((x, i) => `${abc[i]}) <b>${x.sys ? A_SYS : A_ZUF}</b>`),
      'c) Systematische Abweichungen stellt man mit einer <b>Vergleichsmessung</b> fest (Endmass, genaueres Gerät). Zufällige mit Wiederholmessungen.',
    ],
  }),

  task({
    id: 'ma2', karte: 'abweichung', stufe: 2, familie: 'kette', title: 'Messschraube prüfen: A_s, K und y', src: 'FK S. 16, 20',
    gen: () => {
      const xr = pick([5, 6, 8, 9, 10, 20]);
      const As = pm(1, 4); // µm
      const dx = pm(5, 40); // µm, Werkstück nahe beim Endmass
      return { xr, xa: r3(xr + As / 1000), x: r3(xr + dx / 1000) };
    },
    text: (p) => `Du prüfst eine elektronische Bügelmessschraube (Zw = 0,001 mm) mit einem Parallelendmass ${mm(p.xr, 0)}. Die Aufschrift gilt als richtiger Wert x_r. Die Messschraube zeigt x_a = ${mm(p.xa, 3)}. a) Wie gross ist die systematische Messabweichung A_s in µm? b) Wie gross ist der Korrektionswert K in µm? c) An derselben Stelle des Messbereichs misst du ein Werkstück: x = ${mm(p.x, 3)}. Wie gross ist das berichtigte Messergebnis y?`,
    asks: (p) => {
      const As = Math.round(systAbw(p.xa, p.xr) * 1000), K = korrektion(As);
      return [
        { k: 'a) A_s', unit: 'µm', v: As, d: 0, tol: 0.4 / Math.abs(As), neg: true },
        { k: 'b) K', unit: 'µm', v: K, d: 0, tol: 0.4 / Math.abs(K), neg: true },
        { k: 'c) y', unit: 'mm', v: r3(p.x + K / 1000), d: 3, tol: aufUm(p.x) },
      ];
    },
    fehler: (p) => {
      const As = Math.round((p.xa - p.xr) * 1000);
      return [
        { ask: 0, v: -As, msg: 'A_s = x_a − x_r: angezeigter Wert minus richtiger Wert.' },
        { ask: 1, v: As, msg: 'Der Korrektionswert hat das umgekehrte Vorzeichen: K = −A_s.' },
        { ask: 2, v: r3(p.x + As / 1000), msg: 'Vorzeichen: y = x + K, und K = −A_s.' },
        { ask: 2, v: p.x, msg: 'Das ist noch das unberichtigte Messergebnis. K fehlt.' },
      ];
    },
    tipps: () => ['Die Aufschrift des Endmasses ist der richtige Wert x_r.', 'A_s = x_a − x_r. K = −A_s.', 'y = x + K (K in mm umrechnen: 1 µm = 0,001 mm).'],
    loesung: (p) => {
      const As = Math.round((p.xa - p.xr) * 1000), K = -As;
      return [
        `a) A_s = x_a − x_r = ${fmt(p.xa, 3)} mm − ${fmt(p.xr, 3)} mm = ${As > 0 ? '+' : '−'}${fmt(Math.abs(As) / 1000, 3)} mm = <b>${vzu(As)} µm</b>`,
        `b) K = −A_s = <b>${vzu(K)} µm</b>`,
        `c) y = x + K = ${fmt(p.x, 3)} mm ${K > 0 ? '+' : '−'} ${fmt(Math.abs(K) / 1000, 3)} mm = <b>${mm(p.x + K / 1000, 3)}</b>`,
        'Die Messschraube zeigt um A_s zu viel (oder zu wenig). Der Korrektionswert gleicht das aus.',
      ];
    },
  }),

  task({
    id: 'ma3', karte: 'abweichung', stufe: 2, familie: 'rechnen', title: 'Mittelwert und vollständiges Messergebnis', src: 'FK S. 16',
    gen: () => {
      const N = pick([12, 16, 20, 25, 30]);
      const b = rng(-30, 10, 1);
      let off: number[];
      do {
        off = Array.from({ length: 4 }, () => rng(-3, 3, 1));
        const s = off.reduce((a, c) => a + c, 0);
        const r = ((-s % 5) + 5) % 5; // fünfter Wert, damit die Summe durch 5 teilbar ist
        off.push(r > 3 ? r - 5 : r);
      } while (off.every((v) => v === off[0]) || Math.max(...off) > 3 || Math.min(...off) < -3);
      return { N, x: off.map((o) => r3(N + (b + o) / 1000)), K: pm(1, 3), U: rng(2, 5, 1) };
    },
    text: (p) => `Du misst einen Wellendurchmesser fünfmal hintereinander mit der elektronischen Bügelmessschraube: ${p.x.map((v) => fmt(v, 3)).join(' · ')} mm. Aus dem Kalibrierschein kennst du den Korrektionswert K = ${vzu(p.K)} µm. Die erweiterte Messunsicherheit ist U = ${p.U} µm. a) Mittelwert x̄? b) Berichtigtes Messergebnis y? c) und d) In welchem Bereich erwartest du den wahren Wert (vollständiges Messergebnis Y)?`,
    asks: (p) => {
      const xm = r3(p.x.reduce((a, b) => a + b, 0) / 5), y = r3(xm + p.K / 1000);
      return [
        { k: 'a) x̄', unit: 'mm', v: xm, d: 3, tol: aufUm(xm) },
        { k: 'b) y', unit: 'mm', v: y, d: 3, tol: aufUm(y) },
        { k: 'c) Y von', unit: 'mm', v: r3(y - p.U / 1000), d: 3, tol: aufUm(y) },
        { k: 'd) Y bis', unit: 'mm', v: r3(y + p.U / 1000), d: 3, tol: aufUm(y) },
      ];
    },
    fehler: (p) => {
      const xm = r3(p.x.reduce((a, b) => a + b, 0) / 5);
      return [
        { ask: 1, v: r3(xm - p.K / 1000), msg: `Vorzeichen: y = x̄ + K. K = ${vzu(p.K)} µm.` },
        { ask: 2, v: r3(xm - p.U / 1000), msg: 'Zuerst mit K berichtigen (y = x̄ + K), dann ± U.' },
        { ask: 3, v: r3(xm + p.U / 1000), msg: 'Zuerst mit K berichtigen (y = x̄ + K), dann ± U.' },
      ];
    },
    tipps: () => ['Mittelwert = Summe der fünf Werte : 5.', 'y = x̄ + K (µm in mm umrechnen).', 'Y = y ± U: unten y − U, oben y + U.'],
    loesung: (p) => {
      const sum = p.x.reduce((a, b) => a + b, 0), xm = r3(sum / 5), y = r3(xm + p.K / 1000);
      return [
        `a) x̄ = (${p.x.map((v) => fmt(v, 3)).join(' + ')}) : 5 = ${fmt(sum, 3)} : 5 = <b>${mm(xm, 3)}</b>`,
        `b) y = x̄ + K = ${fmt(xm, 3)} ${p.K > 0 ? '+' : '−'} ${fmt(Math.abs(p.K) / 1000, 3)} = <b>${mm(y, 3)}</b>`,
        `c), d) Y = y ± U = ${fmt(y, 3)} ± ${fmt(p.U / 1000, 3)} mm → <b>${mm(y - p.U / 1000, 3)}</b> bis <b>${mm(y + p.U / 1000, 3)}</b>`,
      ];
    },
  }),

  task({
    id: 'ma4', karte: 'abweichung', stufe: 2, familie: 'rechnen', title: 'Erweiterte Messunsicherheit U', src: 'FK S. 16, 21',
    gen: () => {
      const t = pick(TRIPEL);
      const u = mische(3).map((i) => t[i]);
      return { u, q: mische(4).slice(0, 3).map((i) => QUELLEN[i]) };
    },
    text: (p) => `Drei Ursachen streuen die Messwerte (Standardunsicherheiten): ${p.q.map((q, i) => `${q} u_${i + 1} = ${p.u[i]} µm`).join(', ')}. a) Wie gross ist die kombinierte Standardunsicherheit u_c? b) Wie gross ist die erweiterte Messunsicherheit U (Vertrauensniveau 95 %)? c) Wie gross muss die Werkstücktoleranz T mindestens sein, damit das Messverfahren fähig ist?`,
    asks: (p) => {
      const uc = uKombiniert(p.u), U = uErweitert(uc);
      return [
        { k: 'a) u_c', unit: 'µm', v: uc, d: 1 },
        { k: 'b) U', unit: 'µm', v: U, d: 1 },
        { k: 'c) T mindestens', unit: 'µm', v: 10 * U, d: 0 },
      ];
    },
    fehler: (p) => {
      const uc = uKombiniert(p.u), U = 2 * uc;
      return [
        { ask: 0, v: p.u[0] + p.u[1] + p.u[2], msg: 'Die Anteile nicht einfach addieren: quadrieren, addieren, dann die Wurzel ziehen.' },
        { ask: 1, v: uc, msg: 'U = 2 · u_c. Der Faktor 2 gibt das Vertrauensniveau 95 %.' },
        { ask: 2, v: U, msg: 'U darf höchstens 10 % der Toleranz sein. T = 10 · U.' },
      ];
    },
    tipps: () => ['u_c = √(u_1² + u_2² + u_3²)', 'U = 2 · u_c', 'Fähig: U ≤ 0,1 · T, also T ≥ 10 · U.'],
    loesung: (p) => {
      const q = p.u.map((x) => x * x), uc = uKombiniert(p.u), U = 2 * uc;
      return [
        `a) u_c = √(${p.u.map((x) => `${x}²`).join(' + ')}) = √(${q.join(' + ')}) = √${q.reduce((a, b) => a + b, 0)} = <b>${um(uc, 1)}</b>`,
        `b) U = 2 · u_c = 2 · ${fmt(uc, 1)} µm = <b>${um(U, 1)}</b>`,
        `c) U ≤ 0,1 · T → T ≥ 10 · U = <b>${um(10 * U)}</b> = ${mm(10 * U / 1000, 3)}`,
      ];
    },
  }),

  task({
    id: 'ma5', karte: 'abweichung', stufe: 2, familie: 'kette', title: 'Ist das Messmittel fähig?', src: 'FK S. 21–22, Beispiel S. 22',
    gen: erst({ g: 0, gu: 20.4, go: 20.45, o: reihen() }, () => {
      const g = rng(0, FAEHIG_G.length - 1, 1);
      const N = g === 3 ? pick([12, 16, 20]) : pick([12, 16, 20, 30, 36, 40, 45, 60]);
      const gu = r3(N + pick([-0.05, -0.02, 0, 0.02, 0.1, 0.4]));
      return { g, gu, go: r3(gu + pick(FAEHIG_G[g].T)), o: reihen() };
    }),
    text: (p) => {
      const G = FAEHIG_G[p.g];
      return `Ein Durchmesser hat die Grenzmasse ${mm(p.gu, 3)} und ${mm(p.go, 3)}. Du willst ${G.name} nehmen (${G.txt}, Messbereich ${G.bereich((p.gu + p.go) / 2)}). Werkstatt-Regel: Messunsicherheit U ≈ 1 Skw bei mechanischen, U ≈ 3 Zw bei elektronischen Handmessgeräten. a) Toleranz T? b) Zulässige Messunsicherheit U_zul? c) Messunsicherheit U des Geräts? d) Urteil?`;
    },
    asks: (p) => {
      const G = FAEHIG_G[p.g], T = r3(p.go - p.gu), U = r3(uGeraet(G.s, G.el));
      const ok = faehig(U, T);
      return [
        { k: 'a) T', unit: 'mm', v: T, d: 3, tol: aufUm(T) / 4 },
        { k: 'b) U_zul', unit: 'mm', v: r4(uZul(T)), d: 4 },
        { k: 'c) U', unit: 'mm', v: U, d: 3 },
        wahl('d) Urteil', p.o[0], ok ? F_OK : F_U, [
          [ok ? F_U : F_OK, ok ? `U = ${mm(U, 3)} ist nicht grösser als U_zul = ${mm(uZul(T), 4)}.` : `U = ${mm(U, 3)} ist grösser als U_zul = ${mm(uZul(T), 4)}.`],
          [F_MB, `Der Messbereich (${G.bereich((p.gu + p.go) / 2)}) reicht. Entscheidend ist U.`],
        ]),
      ];
    },
    fehler: (p) => {
      const G = FAEHIG_G[p.g], T = r3(p.go - p.gu);
      return [
        { ask: 1, v: T, msg: 'U_zul ist nur 10 % der Toleranz: U_zul = 0,1 · T.' },
        ...(G.el ? [{ ask: 2, v: G.s, msg: 'Bei elektronischen Geräten ist U etwa 3 Ziffernschrittwerte: U ≈ 3 · Zw.' }] : []),
      ];
    },
    tipps: () => ['T = Höchstmass − Mindestmass.', 'U_zul = 0,1 · T.', 'Mechanisch U ≈ 1 Skw, elektronisch U ≈ 3 Zw. Fähig, wenn U ≤ U_zul.'],
    loesung: (p) => {
      const G = FAEHIG_G[p.g], T = r3(p.go - p.gu), U = r3(uGeraet(G.s, G.el)), ok = faehig(U, T);
      return [
        `a) T = Höchstmass − Mindestmass = ${fmt(p.go, 3)} − ${fmt(p.gu, 3)} = <b>${mm(T, 3)}</b>`,
        `b) U_zul = 0,1 · T = 0,1 · ${fmt(T, 3)} mm = <b>${mm(uZul(T), 4)}</b>`,
        `c) U ≈ ${G.el ? '3 · Zw = 3 · 0,001 mm' : `1 Skw = ${mm(G.s, 3)}`} = <b>${mm(U, 3)}</b>`,
        `d) ${ok ? `U ≤ U_zul: <b>fähig</b>.` : `U > U_zul: <b>nicht fähig</b>. Ein genaueres Gerät nehmen (z. B. elektronische Messuhr oder Feinzeiger).`}`,
      ];
    },
  }),

  task({
    id: 'ma6', karte: 'abweichung', stufe: 3, familie: 'kette', title: 'Gut, Ausschuss oder unsicher?', src: 'FK S. 21, Bild 2',
    gen: () => {
      const N = pick([12, 15, 20, 25, 30]);
      const gu = r3(N + pick([0, 0.01, 0.02, -0.02, -0.04]));
      const T = pick([20, 25, 30, 35, 40, 50]);
      const U = Math.max(2, Math.round(pick([0.1, 0.2]) * T));
      const zone = pick(['gut', 'unsicher', 'aus'] as const);
      let x: number;
      if (zone === 'gut') x = rng(U + 1, T - U - 1, 1);
      else if (zone === 'unsicher') x = (Math.random() < 0.5 ? 0 : T) + rng(-U + 1, U - 1, 1);
      else x = Math.random() < 0.5 ? -U - rng(1, 6, 1) : T + U + rng(1, 6, 1);
      return { gu, T, U, x: r3(gu + x / 1000), o: reihen() };
    },
    draw: (p) => unsicherBand({ gu: p.gu, go: r3(p.gu + p.T / 1000), U: p.U / 1000 }),
    loesungsbild: (p) => unsicherBand({ gu: p.gu, go: r3(p.gu + p.T / 1000), U: p.U / 1000, x: p.x }),
    text: (p) => `Eine Welle darf ${mm(p.gu, 3)} bis ${mm(p.gu + p.T / 1000, 3)} messen. Das Messverfahren hat die Messunsicherheit U = ${p.U} µm. Angezeigt wird ${mm(p.x, 3)}. a) Wie gross dürfte U höchstens sein (U_zul)? b) Wie beurteilst du die Welle?`,
    asks: (p) => {
      const go = p.gu + p.T / 1000;
      const lage = urteilMitU(Math.round((p.x - p.gu) * 1000), 0, p.T, p.U);
      const R = lage === 'gut' ? U_GUT : lage === 'aus' ? U_AUS : U_UNS;
      const W: Record<string, string> = {
        [U_GUT]: `Sicher gut ist nur der Bereich ${mm(p.gu + p.U / 1000, 3)} bis ${mm(go - p.U / 1000, 3)}.`,
        [U_AUS]: `Sicher Ausschuss ist erst unter ${mm(p.gu - p.U / 1000, 3)} oder über ${mm(go + p.U / 1000, 3)}.`,
        [U_UNS]: `Unsicher ist nur der Bereich ± U um eine Grenze. ${mm(p.x, 3)} liegt nicht darin.`,
      };
      return [
        { k: 'a) U_zul', unit: 'µm', v: Math.round(uZul(p.T) * 10) / 10, d: 1 },
        wahl('b) Urteil', p.o[0], R, [U_GUT, U_AUS, U_UNS].filter((x) => x !== R).map((x) => [x, W[x]] as [string, string])),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.T, msg: 'U_zul = 0,1 · T, also nur 10 % der Toleranz.' }],
    tipps: () => ['U_zul = 0,1 · T.', 'Sicher gut: zwischen Mindestmass + U und Höchstmass − U.', 'Sicher Ausschuss: unter Mindestmass − U oder über Höchstmass + U. Dazwischen: unsicher.'],
    loesung: (p) => {
      const go = p.gu + p.T / 1000, lage = urteilMitU(Math.round((p.x - p.gu) * 1000), 0, p.T, p.U);
      return [
        `a) U_zul = 0,1 · T = 0,1 · ${p.T} µm = <b>${um(uZul(p.T), 1)}</b>. ${p.U <= uZul(p.T) ? 'U ist klein genug: Das Messmittel ist fähig.' : `U = ${p.U} µm ist grösser: Das Messmittel ist nicht fähig. Darum gibt es viele unsichere Fälle.`}`,
        `Sicher gut: ${fmt(p.gu + p.U / 1000, 3)} bis ${fmt(go - p.U / 1000, 3)} mm. Unsicher: ${fmt(p.gu - p.U / 1000, 3)} bis ${fmt(p.gu + p.U / 1000, 3)} mm und ${fmt(go - p.U / 1000, 3)} bis ${fmt(go + p.U / 1000, 3)} mm.`,
        `b) ${mm(p.x, 3)}: <b>${lage === 'gut' ? U_GUT : lage === 'aus' ? U_AUS : U_UNS}</b>${lage === 'unsicher' ? '. Ein genaueres Messmittel nehmen.' : '.'}`,
      ];
    },
  }),

  // ---------------- Endmasse und Lehren ----------------
  task({
    id: 'ml1', karte: 'lehren', stufe: 2, familie: 'rechnen', title: 'Endmasskombination zusammenstellen', src: 'FK S. 25, S. 29 Nr. 1',
    gen: erst({ ziel: 97.634 }, () => {
      const r1 = rng(1, 9, 1), r2 = Math.random() < 0.25 ? 0 : rng(1, 9, 1), r3_ = Math.random() < 0.25 ? 0 : rng(1, 9, 1);
      const r4 = Math.random() < 0.2 ? 0 : rng(1, 9, 1), r5 = rng(10, 90, 10);
      const um_ = 1000 + r1 + (r2 ? 1000 + 10 * r2 : 0) + (r3_ ? 1000 + 100 * r3_ : 0) + 1000 * (r4 + r5);
      return { ziel: um_ / 1000 };
    }),
    draw: (p) => endmassKombi({ ziel: mm(p.ziel, 3), werte: endmassKombination(p.ziel).map(() => '?') }),
    loesungsbild: (p) => endmassKombi({ ziel: mm(p.ziel, 3), werte: endmassKombination(p.ziel).reverse().map((b) => fmt(b, 3)) }),
    text: (p) => `Stelle das Mass <b>${mm(p.ziel, 3)}</b> mit möglichst wenigen Parallelendmassen aus dem 46-teiligen Satz zusammen. Beginne mit dem kleinsten Endmass: Es nimmt die letzte Kommastelle weg. Gib die Endmasse in der Reihenfolge an, in der du sie wählst.`,
    asks: (p) => endmassKombination(p.ziel).map((b, i) => {
      const u = Math.round(b * 1000);
      return { k: `${i + 1}. Endmass`, unit: 'mm', v: b, d: u % 10 ? 3 : u % 100 ? 2 : u % 1000 ? 1 : 0, tol: 0.0004 / b };
    }),
    fehler: (p) => {
      const z = Math.round(p.ziel * 1000) % 10;
      return [
        { ask: 0, v: 1 + z / 10, msg: `Für die letzte Stelle (Tausendstel) brauchst du ein Endmass aus der Reihe 1,001 … 1,009 mm, also 1,00${z} mm.` },
        { ask: 0, v: z / 1000, msg: 'Endmasse unter 1 mm gibt es im Satz nicht. Die Reihe beginnt bei 1,001 mm.' },
      ];
    },
    tipps: () => ['Satz: 1,001 … 1,009 · 1,01 … 1,09 · 1,1 … 1,9 · 1 … 9 · 10 … 100 mm.', 'Zuerst die Tausendstel wegnehmen (1,00x), dann die Hundertstel (1,0x), dann die Zehntel (1,x).', 'Der Rest sind ganze mm: Einer (1 … 9) und Zehner (10 … 100).'],
    loesung: (p) => {
      const bl = endmassKombination(p.ziel);
      let rest = Math.round(p.ziel * 1000);
      const z = bl.map((b) => {
        const vor = rest;
        rest -= Math.round(b * 1000);
        return `${fmt(vor / 1000, 3)} − ${fmt(b, 3)} = ${fmt(rest / 1000, 3)}`;
      });
      return [
        ...z.map((x, i) => `${i + 1}. Endmass <b>${mm(bl[i], 3)}</b>: ${x}`),
        `Kontrolle: ${bl.map((b) => fmt(b, 3)).join(' + ')} = ${mm(p.ziel, 3)} (${bl.length} Endmasse)`,
        'Wenige Endmasse, weil jedes eine eigene Abweichung mitbringt.',
      ];
    },
  }),

  task({
    id: 'ml2', karte: 'lehren', stufe: 1, familie: 'begruenden', title: 'Endmasse richtig behandeln', src: 'FK S. 25',
    gen: () => ({ kl: pick(Object.keys(KLASSEN) as Klasse[]), o: reihenN(4) }),
    text: () => 'Parallelendmasse sind die genauesten Massverkörperungen. Was stimmt?',
    asks: (p) => [
      wahl('a) Warum kombinierst du möglichst wenige Endmasse?', p.o[0], 'Jedes Endmass bringt eine Abweichung mit', [
        ['Mehr Endmasse halten schlecht zusammen', 'Saubere Endmasse haften gut. Der Grund ist die Gesamtabweichung.'],
        ['Beim Ansprengen werden sie kürzer', 'Sie werden nicht kürzer. Jedes Endmass hat aber eine kleine Abweichung, die sich addiert.'],
        ['Sonst ist der Satz schneller leer', 'Das ist nicht der Grund. Es geht um die Gesamtabweichung.'],
      ]),
      wahl('b) Wie lange dürfen Stahlendmasse angesprengt bleiben?', p.o[1], 'höchstens 8 Stunden, sonst verschweissen sie kalt', [
        ['höchstens 8 Minuten, sonst rosten sie', 'Einige Stunden sind kein Problem. Nach etwa 8 Stunden droht Kaltverschweissen.'],
        ['höchstens 8 Tage, sonst haften sie nicht mehr', 'Viel zu lang. Nach etwa 8 Stunden verschweissen Stahlendmasse kalt.'],
        ['beliebig lange, wenn sie gefettet sind', 'Nach dem Gebrauch trennen, reinigen und mit säurefreier Vaseline einfetten.'],
      ]),
      wahl(`c) Welche Toleranzklasse? «${KLASSEN[p.kl]}»`, p.o[2], p.kl, (Object.keys(KLASSEN) as Klasse[]).filter((k) => k !== p.kl).map((k) => [k, `${k}: ${KLASSEN[k]}.`] as [string, string])),
      wahl('d) Nachteil von Endmassen aus Hartmetall?', p.o[3], 'nur halb so grosse Wärmedehnung wie Stahl', [
        ['sie verschleissen schneller als Stahl', 'Hartmetall ist etwa 10-mal verschleissfester als Stahl.'],
        ['sie haften beim Ansprengen schlecht', 'Hartmetall hat die besten Hafteigenschaften.'],
      ]),
    ],
    tipps: () => ['Jedes Endmass hat eine kleine Abweichung.', 'Stahlendmasse nach Gebrauch trennen (Kaltverschweissen).', 'K: Kalibrieren von Endmassen. 0: Messraum. 1: meistbenutzt. 2: Werkzeuge und Maschinen.'],
    loesung: (p) => [
      'a) Möglichst wenige Endmasse, weil sich die Abweichungen addieren (Gesamtabweichung).',
      'b) Stahlendmasse höchstens 8 Stunden angesprengt lassen, sonst verschweissen sie kalt. Danach reinigen und mit säurefreier Vaseline einfetten.',
      `c) <b>${p.kl}</b>: ${KLASSEN[p.kl]}.`,
      'd) Hartmetall: 10-mal verschleissfester, haftet am besten, aber nur halb so grosse Wärmedehnung wie Stahl. Bei Stahlwerkstücken gibt das Messabweichungen, wenn es nicht genau 20 °C ist.',
    ],
  }),

  task({
    id: 'ml3', karte: 'lehren', stufe: 2, familie: 'begruenden', title: 'Grenzlehren und Taylorscher Grundsatz', src: 'FK S. 23–24',
    gen: () => ({ f: mische(LEHREN_FRAGEN.length).slice(0, 3), o: reihenN(3) }),
    text: () => 'Grenzlehren verkörpern das Höchstmass und das Mindestmass. Beantworte die drei Fragen.',
    asks: (p) => p.f.map((i, j) => wahl(`${abc[j]}) ${LEHREN_FRAGEN[i][0]}`, p.o[j], LEHREN_FRAGEN[i][1], LEHREN_FRAGEN[i][2])),
    tipps: () => ['Taylor: Die Gutlehre muss sich mit dem ganzen Werkstück paaren lassen.', 'Gutseite: gleitet durch Eigengewicht durch. Ausschussseite: darf nur anschnäbeln, rot.', 'Welche Masse die Seiten haben, übst du im Kapitel «Masstoleranzen und Passungen» (pa7).'],
    loesung: (p) => p.f.map((i, j) => `${abc[j]}) <b>${LEHREN_FRAGEN[i][1]}</b>`),
  }),

  // ---------------- Messschieber ----------------
  task({
    id: 'mn1', karte: 'schieber', stufe: 1, familie: 'bild', title: 'Messschieber mit Nonius ablesen', src: 'FK S. 26',
    gen: () => {
      const n = pick([20, 50] as const);
      const W = rng(6, 95, 1), k = rng(1, n - 1, 1);
      return { n, W, k, wert: r2(W + k / n), cm: Math.random() < 0.35 };
    },
    draw: (p) => messschieber({ wert: p.wert, teile: p.n, cm: p.cm }),
    text: (p) => `Lies den Messschieber ab (Nonius 1/${p.n}). Die gelbe Marke zeigt die Stelle, wo sich ein Noniusstrich mit einem Strich der Hauptteilung deckt.${p.cm ? ' Die Hauptteilung trägt cm-Zahlen wie viele echte Messschieber: 1 = 10 mm, 2 = 20 mm.' : ''}`,
    asks: (p) => [{ k: 'Messwert', unit: 'mm', v: p.wert, d: 2, tol: genau(p.wert) }],
    fehler: (p) => [
      ...(p.cm ? [{ ask: 0, v: r2(p.wert / 10), msg: 'Gefragt ist der Messwert in mm. Die Zahl 1 auf der Hauptteilung heisst 10 mm.' }] : []),
      { ask: 0, v: r2(p.W + p.k / 10), msg: `Ein Noniusstrich ist ${mm(1 / p.n)}, nicht 0,1 mm. Die Zahlen am Nonius zeigen Zehntel, nicht die Anzahl Striche.` },
      { ask: 0, v: deckStrich(p.W, p.k, p.n), msg: 'Das ist der Strich der Hauptteilung, mit dem sich der Nonius deckt. Die ganzen mm liest du links vom Nullstrich des Nonius ab.' },
    ],
    tipps: (p) => [p.cm ? 'Die Zahlen der Hauptteilung sind cm: 1 = 10 mm. Jeder kleine Strich ist 1 mm.' : 'Der Nullstrich des Nonius ist das Komma.', 'Links vom Nullstrich: volle mm auf der Hauptteilung.', `Dann die Striche des Nonius bis zur Marke zählen. Jeder Strich = 1/${p.n} mm = ${mm(1 / p.n)}.`],
    loesung: (p) => [
      `Der Nullstrich des Nonius steht zwischen ${p.W} und ${p.W + 1} mm → volle mm: <b>${p.W} mm</b>`,
      `Der ${p.k}. Noniusstrich deckt sich → ${p.k} · ${fmt(1 / p.n, 2)} mm = ${mm(p.k / p.n)}`,
      `Messwert = ${p.W} + ${fmt(p.k / p.n, 2)} = <b>${mm(p.wert)}</b>`,
    ],
  }),

  task({
    id: 'mn2', karte: 'schieber', stufe: 1, familie: 'rechnen', title: 'Noniuswert berechnen', src: 'FK S. 26',
    gen: erst({ L: 39, n: 20 }, () => pick([{ L: 39, n: 20 }, { L: 49, n: 50 }, { L: 19, n: 20 }, { L: 9, n: 10 }])),
    text: (p) => `Bei einem Nonius sind ${p.L} mm in ${p.n} gleiche Teile geteilt. Die Hauptteilung hat Striche im Abstand 1 mm. a) Wie lang ist ein Noniusteil? b) Wie gross ist der Noniuswert (Unterschied zwischen ${Math.round(p.L / p.n)} mm auf der Hauptteilung und einem Noniusteil)?`,
    asks: (p) => [
      { k: 'a) Noniusteil', unit: 'mm', v: noniusteil(p.L, p.n), d: 3 },
      { k: 'b) Noniuswert', unit: 'mm', v: r3(noniuswert(p.L, p.n)), d: 2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.n / p.L, msg: 'Umgekehrt geteilt: Noniuslänge : Anzahl Teile.' },
      { ask: 1, v: noniusteil(p.L, p.n), msg: 'Das ist die Länge eines Noniusteils. Gesucht ist der Unterschied zur Hauptteilung.' },
    ],
    tipps: (p) => ['Ein Noniusteil = Noniuslänge : Anzahl Teile.', `Vergleiche mit ${Math.round(p.L / p.n)} mm auf der Hauptteilung.`, 'Kurz: Noniuswert = 1 mm : Anzahl Teile.'],
    loesung: (p) => [
      `a) Noniusteil = ${p.L} mm : ${p.n} = <b>${mm(noniusteil(p.L, p.n), 3)}</b>`,
      `b) Noniuswert = ${Math.round(p.L / p.n)} mm − ${fmt(noniusteil(p.L, p.n), 3)} mm = <b>${mm(noniuswert(p.L, p.n))}</b> (= 1 mm : ${p.n})`,
      `So zeigt der Nonius 1/${p.n} mm an. ${p.n === 50 ? 'Beim 1/50-Nonius ist die Grenze des Auges erreicht: Ablesefehler sind häufig.' : ''}`.trim(),
    ],
  }),

  task({
    id: 'mn3', karte: 'schieber', stufe: 2, familie: 'umgekehrt', title: 'So muss der Nonius stehen', src: 'FK S. 26',
    gen: () => {
      const n = pick([20, 50] as const);
      const W = rng(6, 95, 1), k = rng(1, n - 1, 1);
      return { n, W, k, wert: r2(W + k / n) };
    },
    loesungsbild: (p) => messschieber({ wert: p.wert, teile: p.n }),
    text: (p) => `Ein Messschieber mit 1/${p.n}-Nonius (${NONIUS_L[p.n]} mm in ${p.n} Teile) zeigt ${mm(p.wert)}. a) Welche vollen mm stehen links vom Nullstrich des Nonius? b) Der wievielte Noniusstrich deckt sich (Nullstrich = 0)? c) Bei welchem mm-Strich der Hauptteilung liegt dieser Noniusstrich?`,
    asks: (p) => [
      { k: 'a) volle mm', unit: 'mm', v: p.W, d: 0, tol: 0.001 },
      { k: 'b) Noniusstrich', unit: 'Strich', v: p.k, d: 0, tol: 0.001 },
      { k: 'c) Hauptteilung', unit: 'mm', v: deckStrich(p.W, p.k, p.n), d: 0, tol: 0.001 },
    ],
    fehler: (p) => [
      { ask: 1, v: Math.round((p.wert - p.W) * 100), msg: `Ein Strich ist ${mm(1 / p.n)}. ${fmt(p.wert - p.W, 2)} mm : ${fmt(1 / p.n, 2)} mm = ${p.k} Striche.` },
      ...(p.n === 20 ? [{ ask: 2, v: p.W + p.k, msg: 'Ein Noniusteil ist 1,95 mm lang, nicht 1 mm. Rechne: Wert + Strichnummer · 1,95 mm.' }] : []),
    ],
    tipps: (p) => ['Die vollen mm stehen vor dem Komma.', `Nachkommastellen : ${fmt(1 / p.n, 2)} mm = Strichnummer.`, `Lage des Strichs = Messwert + Strichnummer · ${fmt(NONIUS_L[p.n] / p.n, 2)} mm.`],
    loesung: (p) => [
      `a) ${mm(p.wert)} → volle mm: <b>${p.W} mm</b>`,
      `b) ${fmt(p.wert - p.W, 2)} mm : ${fmt(1 / p.n, 2)} mm = <b>Strich ${p.k}</b>`,
      `c) ${fmt(p.wert, 2)} + ${p.k} · ${fmt(NONIUS_L[p.n] / p.n, 2)} = <b>${deckStrich(p.W, p.k, p.n)} mm</b> (genau auf einem Strich der Hauptteilung)`,
    ],
  }),

  task({
    id: 'mn4', karte: 'schieber', stufe: 2, familie: 'rechnen', title: 'Elektronischer Messschieber: Achsabstand', src: 'FK S. 28, Tab. 1',
    gen: () => {
      const d = rng(600, 2000, 5) / 100;
      const a = r2(rng(Math.ceil(3 * d * 100), 9000, 5) / 100);
      return { d, a, L: r2(a + d) };
    },
    draw: (p) => bohrungsAbstand({ d: p.d, a: p.a }),
    text: (p) => `Zwei Bohrungen haben beide ⌀d = ${mm(p.d)}. Du misst mit dem elektronischen Messschieber zuerst eine Bohrung (Innenmessung) und drückst ZERO. Dann misst du den grössten Abstand über beide Bohrungen: Ohne ZERO würde der Messschieber L_max = ${mm(p.L)} zeigen. a) Was zeigt er nach ZERO? Das ist der Achsabstand a. b) Wie breit ist der Steg s zwischen den Bohrungen?`,
    asks: (p) => [
      { k: 'a) a', unit: 'mm', v: p.a, d: 2, tol: genau(p.a) },
      { k: 'b) s', unit: 'mm', v: r2(p.a - p.d), d: 2, tol: genau(p.a - p.d) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.L, msg: 'Das wäre die Anzeige ohne ZERO. Nach ZERO zieht der Messschieber d schon ab.' },
      { ask: 0, v: r2(p.L - p.d / 2), msg: 'Von jeder Bohrung fällt ein Radius weg, zusammen ein ganzer Durchmesser: a = L_max − d.' },
      { ask: 1, v: p.a, msg: 'Das ist der Achsabstand. Der Steg ist um einen Durchmesser kleiner: s = a − d.' },
    ],
    tipps: () => ['ZERO setzt die Anzeige bei d auf 0. Danach zeigt der Messschieber L_max − d.', 'Von Mitte zu Mitte fehlt links und rechts je ein Radius.', 's = a − d'],
    loesung: (p) => [
      `a) a = L_max − d = ${fmt(p.L, 2)} − ${fmt(p.d, 2)} = <b>${mm(p.a)}</b> (das zeigt der Messschieber nach ZERO direkt an)`,
      `b) s = a − d = ${fmt(p.a, 2)} − ${fmt(p.d, 2)} = <b>${mm(p.a - p.d)}</b>`,
    ],
  }),

  task({
    id: 'mn5', karte: 'schieber', stufe: 1, familie: 'begruenden', title: 'Richtig messen mit dem Messschieber', src: 'FK S. 27',
    gen: () => ({ f: mische(SCHIEBER_FRAGEN.length).slice(0, 3), o: reihenN(3) }),
    text: () => 'Der Messschieber ist das meistverbreitete Messgerät in der Werkstatt. So misst du richtig:',
    asks: (p) => p.f.map((i, j) => wahl(`${abc[j]}) ${SCHIEBER_FRAGEN[i][0]}`, p.o[j], SCHIEBER_FRAGEN[i][1], SCHIEBER_FRAGEN[i][2])),
    tipps: () => ['Messflächen sauber und gratfrei.', 'Kippfehler vermeiden: wenig Kraft, Schenkel weit über das Werkstück.', 'Senkrecht ansetzen, von vorne ablesen.'],
    loesung: (p) => [...p.f.map((i, j) => `${abc[j]}) <b>${SCHIEBER_FRAGEN[i][1]}</b>`), 'Fehlergrenzen gelten ohne Richtungswechsel der Messkraft. Aussen- und Innenmessung am selben Teil erhöhen die Abweichungen.'],
  }),

  // ---------------- Bügelmessschraube ----------------
  task({
    id: 'ms1', karte: 'schraube', stufe: 1, familie: 'bild', title: 'Bügelmessschraube ablesen',
    gen: () => ({ w: messwert() }),
    draw: (p) => messschraube({ wert: p.w }),
    text: () => 'Lies die Bügelmessschraube ab. Hülse oben: ganze mm. Hülse unten: halbe mm. Trommel: 50 Teilstriche, ein Strich = 0,01 mm. Welcher Strich der Trommel steht auf der Längslinie?',
    asks: (p) => [{ k: 'Messwert', unit: 'mm', v: p.w, d: 2, tol: genau(p.w) }],
    fehler: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      const f = [{ ask: 0, v: r2(huelse + trommel / 10), msg: 'Ein Trommelstrich ist 0,01 mm, nicht 0,1 mm. 38 Striche = 0,38 mm.' }];
      if (huelse % 1) {
        f.push({ ask: 0, v: r2(huelse - 0.5 + trommel / 100), msg: 'Du hast den halben mm unten auf der Hülse vergessen. Er ist sichtbar, also + 0,5 mm.' });
      } else {
        f.push({ ask: 0, v: r2(huelse + 0.5 + trommel / 100), msg: 'Unten auf der Hülse ist nach dem letzten ganzen mm noch kein halber Strich sichtbar. Also kein + 0,5 mm.' });
      }
      return f;
    },
    tipps: () => ['Zuerst die Hülse, dann die Trommel.', 'Hülse: letzter sichtbarer Strich vor der Trommelkante. Unten ein Strich mehr = + 0,5 mm.', 'Messwert = Hülse + Trommelstrich · 0,01 mm'],
    loesung: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [
        `Hülse: ${mm(Math.floor(huelse), 0)}${huelse % 1 ? ' + 0,5 mm (halber Strich unten sichtbar)' : ' (unten kein halber Strich sichtbar)'} = ${mm(huelse, 1)}`,
        `Trommel: Strich ${trommel} steht auf der Längslinie → ${trommel} · 0,01 mm = ${mm(trommel / 100)}`,
        `Messwert = ${fmt(huelse, 1)} + ${fmt(trommel / 100, 2)} = <b>${mm(p.w)}</b>`,
      ];
    },
  }),

  task({
    id: 'ms2', karte: 'schraube', stufe: 1, familie: 'rechnen', title: 'Skalenteilungswert der Messschraube', src: 'FK S. 29',
    gen: erst({ P: 0.5, n: 50 }, () => pick([{ P: 0.5, n: 50 }, { P: 1, n: 100 }, { P: 0.5, n: 25 }, { P: 1, n: 50 }])),
    text: (p) => `Eine Messschraube hat ein Feingewinde mit der Steigung P = ${mm(p.P, 1)}. Die Skalentrommel ist in ${p.n} Teilstriche geteilt. Wie gross ist der Skalenteilungswert Skw (Weg pro Teilstrich)?`,
    asks: (p) => [{ k: 'Skw', unit: 'mm', v: p.P / p.n, d: 3, tol: 0.001 }],
    fehler: (p) => [{ ask: 0, v: p.n / p.P, msg: 'Umgekehrt geteilt. Der Weg einer Umdrehung (P) verteilt sich auf alle Striche: P : n.' }],
    tipps: () => ['Eine ganze Trommelumdrehung schiebt die Spindel um die Steigung P vor.', 'Diesen Weg teilst du auf alle Striche auf.', 'Skw = P : n'],
    loesung: (p) => ['Eine Umdrehung = P. Sie ist in n Striche geteilt.', `Skw = P : n = ${fmt(p.P, 1)} mm : ${p.n} = <b>${mm(p.P / p.n, 3)}</b>`],
  }),

  task({
    id: 'ms3', karte: 'schraube', stufe: 2, familie: 'umgekehrt', title: 'So muss die Skala stehen',
    gen: () => ({ w: messwert(true) }),
    draw: (p) => messschraube({ wert: p.w, zeigeWert: true }),
    text: (p) => `Eine Welle misst ${mm(p.w)}. Was zeigt die Bügelmessschraube? a) Letzter sichtbarer Wert auf der Hülse (mit halbem mm). b) Welcher Trommelstrich steht auf der Längslinie?`,
    asks: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [{ k: 'a) Hülse', unit: 'mm', v: huelse, d: 1, tol: 0.001 }, { k: 'b) Trommel', unit: 'Strich', v: trommel, d: 0, tol: 0.001 }];
    },
    fehler: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [
        { ask: 0, v: Math.floor(huelse), msg: 'Der halbe mm ist auf der Hülse unten sichtbar. Die Hülse zeigt also schon x,5 mm.' },
        { ask: 1, v: trommel + 50, msg: 'Die Trommel hat nur 50 Striche (0 bis 49). Die 0,5 mm stehen schon auf der Hülse, darum bleibt für die Trommel nur der Rest.' },
      ];
    },
    tipps: () => ['Eine Trommelumdrehung = 0,5 mm. Mehr als 0,49 mm kann die Trommel nicht zeigen.', 'Zerlege den Wert: ganze mm + 0,5 mm + Rest.', 'Rest : 0,01 mm = Trommelstrich.'],
    loesung: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [`${mm(p.w)} = ${fmt(Math.floor(huelse), 0)} + 0,5 + ${fmt(trommel / 100, 2)}`, `a) Hülse: <b>${mm(huelse, 1)}</b> (unten der halbe Strich sichtbar)`, `b) Trommel: ${fmt(trommel / 100, 2)} mm : 0,01 mm = <b>Strich ${trommel}</b>`];
    },
  }),

  task({
    id: 'ms4', karte: 'schraube', stufe: 2, familie: 'fehler', title: 'Fehler finden: falsch abgelesen',
    gen: () => {
      const w = messwert();
      const { huelse } = ablesen(w);
      const art = pick(['halb', 'zehntel'] as const);
      const t = ablesen(w).trommel;
      const falsch = art === 'halb' ? r2(huelse % 1 ? w - 0.5 : w + 0.5) : r2(huelse + t / 10);
      return { w, art, falsch, o: reihen() };
    },
    draw: (p) => messschraube({ wert: p.w }),
    text: (p) => `Lena liest ab und schreibt <b>${mm(p.falsch)}</b> ins Prüfprotokoll. Was hat sie falsch gemacht?`,
    asks: (p) => {
      const halb = ablesen(p.w).huelse % 1 !== 0;
      const R = p.art === 'zehntel'
        ? 'Trommelstriche als 0,1 mm gezählt'
        : halb ? 'halben mm auf der Hülse übersehen' : 'halben mm gezählt, der nicht sichtbar ist';
      const alle: [string, string][] = [
        ['Trommelstriche als 0,1 mm gezählt', 'Prüfe: Ihr Trommelanteil passt zu 0,01 mm pro Strich.'],
        [halb ? 'halben mm auf der Hülse übersehen' : 'halben mm gezählt, der nicht sichtbar ist', 'Prüfe die Hülse unten: Ihr halber mm stimmt.'],
        ['Nullpunkt nicht kontrolliert', 'Ein Nullpunktfehler wäre ein kleiner, fester Versatz, kein so grosser Sprung.'],
        ['Messkraft zu gross (Ratsche nicht benützt)', 'Zu viel Kraft verfälscht um wenige µm, nicht um so viel.'],
      ];
      return [wahl('Fehler', p.o[0], R, alle.filter((a) => a[0] !== R))];
    },
    tipps: () => ['Lies selber ab und vergleiche mit Lenas Wert.', 'Wie gross ist der Unterschied? 0,5 mm oder ein Zehnerfehler bei der Trommel?', 'Unterschied genau 0,5 mm → Hülse unten. Trommelanteil 10× zu gross → 0,1 statt 0,01.'],
    loesung: (p) => [`Richtig abgelesen: ${mm(p.w)}. Lena: ${mm(p.falsch)}.`, p.art === 'zehntel' ? 'Sie hat die Trommelstriche mit 0,1 mm statt 0,01 mm gerechnet.' : `Unterschied 0,5 mm: Sie hat den halben mm auf der Hülse ${ablesen(p.w).huelse % 1 ? 'übersehen' : 'gezählt, obwohl er noch nicht sichtbar ist'}.`],
  }),

  task({
    id: 'ms5', karte: 'schraube', stufe: 1, familie: 'begruenden', title: 'Wozu die Ratsche?',
    gen: () => ({ o: reihen() }),
    draw: () => messschraube({ wert: 6.5, kraft: true }),
    text: () => 'Warum dreht man die Bügelmessschraube zum Schluss nur an der Ratsche?',
    asks: (p) => [wahl('Grund', p.o[0], 'Sie begrenzt die Messkraft', [
      ['Sie macht die Messung schneller', 'Schneller wird es nicht. Es geht um die Kraft beim Antasten.'],
      ['Sie stellt den Nullpunkt ein', 'Der Nullpunkt wird mit geschlossenen Messflächen oder einem Einstellmass kontrolliert.'],
      ['Sie klemmt die Spindel fest', 'Das macht die Feststellschraube (Klemmhebel).'],
    ])],
    tipps: () => ['Was passiert mit dem Bügel, wenn du fest zudrehst?', 'Der Bügel federt auf, das Werkstück wird leicht gedrückt.', 'Die Ratsche rutscht bei einer bestimmten Kraft durch.'],
    loesung: () => ['Die Messspindel vergrössert nicht nur die Anzeige, sondern auch die Kraft. Zu viel Kraft biegt den Bügel auf und drückt das Werkstück zusammen. Der Messwert wird zu klein.', 'Die Ratsche (Kupplung) rutscht durch und begrenzt die Messkraft auf 5 N bis 10 N, wenn man langsam dreht. So misst jede Person mit derselben Messkraft.'],
  }),

  task({
    id: 'ms6', karte: 'schraube', stufe: 3, familie: 'waswaere', title: 'Messschraube 25–50 mm',
    gen: () => ({ w: messwert(), b: pick([25, 50, 75]) }),
    text: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return `Du misst mit einer Bügelmessschraube mit Messbereich ${p.b}–${p.b + 25} mm. Die Hülse zeigt ${mm(huelse, 1)}, auf der Trommel steht Strich ${trommel} auf der Längslinie. Wie gross ist der Messwert?`;
    },
    asks: (p) => [{ k: 'Messwert', unit: 'mm', v: r2(p.b + p.w), d: 2, tol: genau(p.b + p.w) }],
    fehler: (p) => [{ ask: 0, v: p.w, msg: `Die Skala beginnt bei ${p.b} mm, nicht bei 0. Zähle den Messbereichsanfang dazu.` }],
    tipps: () => ['Bei grossen Messschrauben ist der Bügel grösser. Die Skala geht trotzdem nur über 25 mm.', 'Die Hülse zeigt den Weg ab dem Anfang des Messbereichs.', 'Messwert = Anfang + Hülse + Trommel'],
    loesung: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [`Skala: ${fmt(huelse, 1)} + ${trommel} · 0,01 = ${mm(p.w)}`, `Messwert = ${p.b} + ${fmt(p.w, 2)} = <b>${mm(p.b + p.w)}</b>`, 'Kontrolle: Den Nullpunkt solcher Messschrauben stellt man mit einem Einstellmass (z. B. 25 mm) ein.'];
    },
  }),

  task({
    id: 'ms7', karte: 'schraube', stufe: 2, familie: 'begruenden', title: 'Messabweichungen an der Messschraube', src: 'FK S. 29',
    gen: () => ({ o: reihen() }),
    draw: () => messschraube({ wert: 9.5, kraft: true }),
    text: () => 'Die Messspindel ist das wichtigste Teil der Bügelmessschraube. Was stimmt?',
    asks: (p) => [
      wahl('a) Warum drehst du die Spindel langsam an das Werkstück?', p.o[0], 'Sonst wird die Messkraft trotz Ratsche zu gross', [
        ['Sonst springt die Trommel um 0,5 mm weiter', 'Die Trommel springt nicht. Schwung erhöht die Messkraft.'],
        ['Sonst nutzt sich die Ratsche ab', 'Es geht um die Messkraft: Die Kupplung begrenzt sie nur bei langsamem Drehen.'],
        ['Sonst verstellt sich der Nullpunkt', 'Der Nullpunkt bleibt. Zu schnell gedreht wird die Messkraft zu gross.'],
      ]),
      wahl('b) Auf welche Messkraft begrenzt die Ratsche (Kupplung)?', p.o[1], '5 N bis 10 N', [
        ['0,5 N bis 1 N', 'So klein ist die Kraft beim messenden Tastsystem eines KMG, nicht bei der Messschraube.'],
        ['50 N bis 100 N', 'Viel zu gross. Der Bügel würde stark aufbiegen.'],
        ['500 N bis 1000 N', 'Viel zu gross.'],
      ]),
      wahl('c) Womit prüfst du Parallelität und Ebenheit der Messflächen?', p.o[2], 'mit einem planparallelen Prüfglas', [
        ['mit einem geschliffenen Haarlineal', 'Das Haarlineal prüft eine einzelne Fläche. Für beide Messflächen zusammen nimmt man ein planparalleles Prüfglas.'],
        ['mit einer dünnen Fühlerlehre', 'Die Fühlerlehre misst Spalte, nicht die Ebenheit der Messflächen.'],
        ['mit einem passenden Lehrring', 'Der Lehrring prüft Wellen, nicht die Messflächen.'],
      ]),
    ],
    tipps: () => ['Die Ratsche begrenzt die Kraft nur, wenn du langsam drehst.', 'Einflüsse: Steigung der Spindel, Parallelität und Ebenheit der Messflächen, Aufbiegen des Bügels, Temperatur, zu schnelles Drehen.', 'Messflächen prüft man mit Licht durch ein planparalleles Glas.'],
    loesung: () => [
      'a) Zu schnell gedreht, bringt der Schwung mehr Kraft. Der Bügel biegt auf, der Wert wird zu klein.',
      'b) Die Ratsche (Kupplung) begrenzt die Messkraft auf <b>5 N bis 10 N</b>.',
      'c) Parallelität und Ebenheit der Messflächen prüft man mit einem <b>planparallelen Prüfglas</b>.',
    ],
  }),

  // ---------------- Messuhr, Fühlhebel, Feinzeiger ----------------
  task({
    id: 'mu1', karte: 'uhr', stufe: 1, familie: 'rechnen', title: 'Unterschiedsmessung mit Endmassen',
    gen: () => ({ st: stapel(), abw: abwZufall() }),
    draw: (p) => messuhrVergleich({ stapel: p.st, abw: p.abw }),
    text: (p) => `Du stellst die Messuhr auf einem Endmass-Stapel ${fmt(p.st[0])} mm + ${fmt(p.st[1], 3)} mm auf 0. Beim Werkstück zeigt sie <b>${vz(p.abw)} mm</b>. Wie gross ist das Istmass?`,
    asks: (p) => [{ k: 'Istmass', unit: 'mm', v: r3(summe(p.st) + p.abw), d: 3, tol: 0.003 / summe(p.st) }],
    fehler: (p) => [
      { ask: 0, v: r3(summe(p.st) - p.abw), msg: 'Vorzeichen falsch. Zeigt die Uhr Plus, ist das Werkstück grösser als der Stapel.' },
      { ask: 0, v: summe(p.st), msg: 'Das ist nur der Stapel (Sollmass). Die Anzeige der Uhr kommt noch dazu.' },
    ],
    tipps: () => ['Die Messuhr misst nur den Unterschied zum Stapel.', 'Zuerst den Stapel zusammenzählen.', 'Istmass = Stapel + Anzeige (mit Vorzeichen)'],
    loesung: (p) => [`Stapel = ${fmt(p.st[0])} + ${fmt(p.st[1], 3)} = ${mm(summe(p.st), 3)}`, `Istmass = ${fmt(summe(p.st), 3)} ${p.abw > 0 ? '+' : '−'} ${fmt(Math.abs(p.abw), 2)} = <b>${mm(summe(p.st) + p.abw, 3)}</b>`],
  }),

  task({
    id: 'mu2', karte: 'uhr', stufe: 2, familie: 'bild', title: 'Messuhr ablesen: Plus oder Minus?',
    gen: () => ({ st: stapel(), abw: abwZufall(2) }),
    draw: (p) => messuhrVergleich({ stapel: p.st, abw: p.abw, frage: true }),
    text: (p) => `Die Messuhr ist auf dem Stapel (${mm(summe(p.st), 3)}) auf 0 gestellt. Ein Teilstrich = 0,01 mm. Lies den Zeiger ab: Dreht er im Uhrzeigersinn (Plus) oder dagegen (Minus)? Wie gross ist das Istmass?`,
    asks: (p) => [
      { k: 'a) Anzeige', unit: 'mm', v: p.abw, d: 2, tol: 0.001, neg: true },
      { k: 'b) Istmass', unit: 'mm', v: r3(summe(p.st) + p.abw), d: 3, tol: 0.003 / summe(p.st) },
    ],
    fehler: (p) => [
      { ask: 0, v: r2(p.abw < 0 ? 1 + p.abw : p.abw - 1), msg: p.abw < 0 ? 'Der Zeiger steht kurz vor der 0, also links davon. Das ist Minus, nicht fast 1 mm.' : 'Der Zeiger ist im Uhrzeigersinn gedreht: Plus.' },
      { ask: 1, v: r3(summe(p.st) - p.abw), msg: 'Vorzeichen falsch. Zeiger links von 0 = Werkstück kleiner, rechts von 0 = grösser.' },
      ...(p.abw < 0 ? [{ ask: 1, v: r3(summe(p.st) + 1 + p.abw), msg: 'Der Zeiger steht links von 0. Das ist Minus, nicht fast 1 mm.' }] : []),
    ],
    tipps: () => ['Steht der Zeiger rechts von 0, ist das Werkstück grösser. Links von 0: kleiner.', 'Zähle die Striche ab 0. Steht er bei 97, sind das 3 Striche links: −0,03 mm.', 'Istmass = Stapel + Anzeige'],
    loesung: (p) => [`Zeiger ${Math.round(Math.abs(p.abw) * 100)} Striche ${p.abw > 0 ? 'rechts' : 'links'} von 0 → a) <b>${vz(p.abw)} mm</b>`, `b) Istmass = ${fmt(summe(p.st), 3)} ${p.abw > 0 ? '+' : '−'} ${fmt(Math.abs(p.abw), 2)} = <b>${mm(summe(p.st) + p.abw, 3)}</b>`],
  }),

  task({
    id: 'mu3', karte: 'uhr', stufe: 2, familie: 'umgekehrt', title: 'Was zeigt die Messuhr?',
    gen: () => ({ st: stapel(), abw: abwZufall() }),
    text: (p) => `Ein Werkstück misst ${mm(summe(p.st) + p.abw, 3)}. Du stellst die Messuhr auf einem Stapel ${fmt(p.st[0])} + ${fmt(p.st[1], 3)} mm auf 0. Was zeigt die Uhr beim Werkstück? Minus mit «−» eingeben.`,
    asks: (p) => [{ k: 'Anzeige', unit: 'mm', v: p.abw, d: 2, tol: 0.001, neg: true }],
    fehler: (p) => [{ ask: 0, v: -p.abw, msg: 'Vorzeichen falsch. Anzeige = Werkstück − Stapel.' }],
    tipps: () => ['Die Uhr zeigt den Unterschied zum Stapel.', 'Zuerst den Stapel zusammenzählen.', 'Anzeige = Werkstück − Stapel'],
    loesung: (p) => [`Stapel = ${mm(summe(p.st), 3)}`, `Anzeige = ${fmt(summe(p.st) + p.abw, 3)} − ${fmt(summe(p.st), 3)} = <b>${vz(p.abw)} mm</b>`],
  }),

  task({
    id: 'mu4', karte: 'uhr', stufe: 3, familie: 'kette', title: 'Gut oder Ausschuss?',
    gen: () => {
      const st = stapel();
      const es = pick([0, 0.02, 0.03]), ei = r2(es - pick([0.03, 0.04, 0.05]));
      const abw = pick([r2(ei - 0.01), r2(es + 0.01), r2((es + ei) / 2), r2(es - 0.01)]);
      return { st, es, ei, abw: abw === 0 ? 0.01 : abw, o: reihen() };
    },
    draw: (p) => messuhrVergleich({ stapel: p.st, abw: p.abw }),
    text: (p) => `Ein Bolzen soll ${fmt(summe(p.st), 3)} mm messen, Abmasse ${vz(p.es)} / ${vz(p.ei)} mm. Die Messuhr ist auf dem Stapel ${fmt(summe(p.st), 3)} mm auf 0 gestellt und zeigt beim Bolzen ${vz(p.abw)} mm. a) Istmass? b) Ist der Bolzen gut?`,
    asks: (p) => {
      const ist = r3(summe(p.st) + p.abw);
      const R = p.abw > p.es ? 'Ausschuss: zu gross' : p.abw < p.ei ? 'Ausschuss: zu klein' : 'gut';
      const W: Record<string, string> = {
        gut: `Prüfe die Grenzen: ${vz(p.abw)} liegt ${p.abw > p.es ? 'über dem oberen' : 'unter dem unteren'} Abmass.`,
        'Ausschuss: zu gross': p.abw <= p.es ? `${vz(p.abw)} ist nicht grösser als das obere Abmass ${vz(p.es)}.` : '',
        'Ausschuss: zu klein': p.abw >= p.ei ? `${vz(p.abw)} ist nicht kleiner als das untere Abmass ${vz(p.ei)}.` : '',
      };
      const alle = ['gut', 'Ausschuss: zu gross', 'Ausschuss: zu klein'];
      return [
        { k: 'a) Istmass', unit: 'mm', v: ist, d: 3, tol: 0.003 / ist },
        wahl('b) Urteil', p.o[0].filter((i) => i < 3), R, alle.filter((a) => a !== R).map((a) => [a, W[a]] as [string, string])),
      ];
    },
    fehler: (p) => [{ ask: 0, v: r3(summe(p.st) - p.abw), msg: 'Vorzeichen falsch. Plus an der Uhr heisst grösser als der Stapel.' }],
    tipps: () => ['Die Anzeige der Uhr ist direkt die Abweichung vom Nennmass.', 'Vergleiche die Anzeige mit dem oberen und unteren Abmass.', 'Zu gross bei einer Welle: nacharbeiten möglich. Zu klein: Ausschuss.'],
    loesung: (p) => {
      const ist = summe(p.st) + p.abw;
      return [
        `a) Istmass = ${fmt(summe(p.st), 3)} ${p.abw > 0 ? '+' : '−'} ${fmt(Math.abs(p.abw), 2)} = <b>${mm(ist, 3)}</b>`,
        `Grenzen: ${mm(summe(p.st) + p.ei, 3)} bis ${mm(summe(p.st) + p.es, 3)}`,
        `b) ${p.abw > p.es ? '<b>zu gross</b>: Ausschuss, Welle kann man nacharbeiten' : p.abw < p.ei ? '<b>zu klein</b>: Ausschuss' : '<b>gut</b>: liegt zwischen den Grenzen'}`,
      ];
    },
  }),

  task({
    id: 'mu5', karte: 'uhr', stufe: 2, familie: 'rechnen', title: 'Fühlhebel schräg: Messwert korrigieren', src: 'FK S. 32, Beispiel',
    gen: erst({ alpha: 30, a: 0.35 }, () => ({ alpha: pick([15, 20, 25, 30, 35, 40, 50, 60]), a: rng(10, 80, 1) / 100 })),
    draw: (p) => fuehlhebel({ alpha: p.alpha, anzeige: mm(p.a) }),
    text: (p) => `Ein Fühlhebelmessgerät zeigt ${mm(p.a)}. Sein Taster steht nicht parallel zur Prüffläche, sondern im Anstellwinkel α = ${p.alpha}°. Dadurch ändert sich die wirksame Hebellänge. Den Korrekturfaktor rechnest du mit cos α. a) Korrekturfaktor? b) Korrigierter Messwert?`,
    asks: (p) => [
      { k: 'a) Faktor', unit: '', v: r2(korrFaktor(p.alpha)), d: 2, tol: 0.006 / korrFaktor(p.alpha) },
      { k: 'b) korrigiert', unit: 'mm', v: fuehlhebelKorrigiert(p.a, p.alpha), d: 3 },
    ],
    fehler: (p) => [
      { ask: 0, v: r2(Math.sin((p.alpha * Math.PI) / 180)), msg: 'Der Faktor ist cos α, nicht sin α.' },
      { ask: 1, v: p.a / korrFaktor(p.alpha), msg: 'Nicht teilen: Der angezeigte Wert ist zu gross. Korrigiert = Anzeige · cos α.' },
      { ask: 1, v: p.a, msg: 'Das ist noch der angezeigte Wert. Er muss mit dem Faktor korrigiert werden.' },
    ],
    tipps: () => ['Steht der Taster parallel zur Prüffläche, stimmt die Anzeige ohne Korrektur.', 'Korrekturfaktor = cos α (Taschenrechner auf DEG).', 'Korrigierter Messwert = Anzeige · Korrekturfaktor.'],
    loesung: (p) => [
      `a) Korrekturfaktor = cos ${p.alpha}° = <b>${fmt(korrFaktor(p.alpha), 2)}</b>`,
      `b) korrigiert = ${fmt(p.a, 2)} mm · ${fmt(korrFaktor(p.alpha), 3)} = <b>${mm(fuehlhebelKorrigiert(p.a, p.alpha), 3)}</b>`,
      'Darum: Taster möglichst parallel zur Prüffläche stellen.',
    ],
  }),

  task({
    id: 'mu6', karte: 'uhr', stufe: 2, familie: 'begruenden', title: 'Messuhr, Feinmessuhr, Feinzeiger', src: 'FK S. 31–33',
    gen: () => ({ f: mische(UHR_FRAGEN.length).slice(0, 3), o: reihenN(3) }),
    text: () => 'Messuhren, Fühlhebel und Feinzeiger braucht man meist für Unterschiedsmessungen. Was stimmt?',
    asks: (p) => p.f.map((i, j) => wahl(`${abc[j]}) ${UHR_FRAGEN[i][0]}`, p.o[j], UHR_FRAGEN[i][1], UHR_FRAGEN[i][2])),
    tipps: () => ['Messwertumkehrspanne f_u: Unterschied zwischen hineingehendem und herausgehendem Messbolzen.', 'Feinzeiger: Skw 1 µm, Messbereich 50 oder 100 µm, f_u höchstens 0,5 µm.', 'Messbolzen nie ölen oder fetten.'],
    loesung: (p) => p.f.map((i, j) => `${abc[j]}) <b>${UHR_FRAGEN[i][1]}</b>`),
  }),

  // ---------------- Pneumatisch, elektronisch, optisch ----------------
  task({
    id: 'mw1', karte: 'weitere', stufe: 2, familie: 'rechnen', title: 'Luftmessdorn: Rundheit und Paarung', src: 'FK S. 34–35',
    gen: () => {
      const b = rng(-5, 8, 1), A = rng(2, 7, 1), s = rng(0, 3, 1);
      const w = [b + A, b, b - A, b];
      return { w: [...w.slice(s), ...w.slice(0, s)], paar: pm(1, 9), o: reihen() };
    },
    draw: () => luftmessung(),
    text: (p) => `Ein Düsenmessdorn (zwei Düsen, 180° versetzt) ist mit einem Einstellring auf 0 gestellt. Du drehst ihn in der Bohrung und liest bei 0°, 45°, 90° und 135° ab: ${p.w.map((v) => `${vzu(v)} µm`).join(', ')}. a) Wie gross ist d_max − d_min? b) Wie gross ist die ovale Rundheitsabweichung? c) Paarungsmessen: Die Anzeige ist bei spielfreier Paarung auf 0 gestellt. Jetzt zeigt sie ${vzu(p.paar)} µm. Was bedeutet das?`,
    asks: (p) => {
      const R = p.paar > 0 ? 'Spiel' : 'Übermass';
      return [
        { k: 'a) d_max − d_min', unit: 'µm', v: Math.max(...p.w) - Math.min(...p.w), d: 0 },
        { k: 'b) Rundheitsabweichung', unit: 'µm', v: rundheitOval(p.w), d: 1 },
        wahl('c) Bedeutung', p.o[0], R, [
          [p.paar > 0 ? 'Übermass' : 'Spiel', 'Anzeige grösser als 0 heisst Spiel, kleiner als 0 heisst Übermass.'],
          ['spielfrei', 'Spielfrei wäre die Anzeige 0.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: Math.max(...p.w) - Math.min(...p.w), msg: 'Die ovale Rundheitsabweichung ist nur die Hälfte: (d_max − d_min) : 2.' }],
    tipps: () => ['d_max: grösste Anzeige, d_min: kleinste Anzeige.', 'Ovale Rundheitsabweichung = (d_max − d_min) : 2.', 'Paarungsmessen: über 0 = Spiel, unter 0 = Übermass.'],
    loesung: (p) => {
      const mx = Math.max(...p.w), mn = Math.min(...p.w);
      return [
        `a) d_max − d_min = ${vzu(mx)} − (${vzu(mn)}) = <b>${um(mx - mn)}</b>`,
        `b) Rundheitsabweichung = (d_max − d_min) : 2 = ${mx - mn} µm : 2 = <b>${um(rundheitOval(p.w), 1)}</b>`,
        `c) ${vzu(p.paar)} µm: <b>${p.paar > 0 ? 'Spiel' : 'Übermass'}</b>. Über 0 heisst Spiel, unter 0 Übermass.`,
        'Achtung: Eine Dreibogen-Form (Gleichdick) sieht die Zweipunktmessung nicht.',
      ];
    },
  }),

  task({
    id: 'mw2', karte: 'weitere', stufe: 3, familie: 'waswaere', title: 'Zwei Messtaster: Summenmessung', src: 'FK S. 36, S. 42 Nr. 2',
    gen: () => {
      for (;;) {
        const t = pm(1, 9), h = pm(1, 9);
        if (h + t !== 0) return { t, h, o: reihen() };
      }
    },
    draw: (p) => summenTaster({ A: `A = ${vzu(p.h + p.t)} µm`, B: `B = ${vzu(-p.h)} µm` }),
    text: (p) => `Eine Platte liegt zwischen zwei induktiven Messtastern: A tastet von oben, B von unten. Beide sind mit einem Einstellnormal auf 0 gestellt und zeigen Plus, wenn ihr Messbolzen hineingeht. Jetzt zeigen sie A = ${vzu(p.h + p.t)} µm und B = ${vzu(-p.h)} µm. a) Um wie viel weicht die Dicke der Platte vom Einstellnormal ab (Summenmessung)? b) Um wie viel liegt die Platte höher (+) oder tiefer (−) als das Einstellnormal? c) Warum stört die Lage der Platte die Dickenmessung nicht?`,
    asks: (p) => [
      { k: 'a) Dicke', unit: 'µm', v: p.t, d: 0, tol: 0.4 / Math.abs(p.t), neg: true },
      { k: 'b) Lage', unit: 'µm', v: p.h, d: 0, tol: 0.4 / Math.abs(p.h), neg: true },
      wahl('c) Grund', p.o[0], 'A und B ändern sich gegengleich', [
        ['Die Taster messen berührungslos', 'Induktive Messtaster berühren die Messstelle.'],
        ['Die Platte ist immer festgeklemmt', 'Sie muss nicht geklemmt sein. Die Summe A + B hebt die Lage auf.'],
        ['Die Elektronik mittelt viele Messungen', 'Es geht nicht um Mittelwerte. Die Summe A + B hebt die Lage auf.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 0, v: 2 * p.h + p.t, msg: 'Das ist die Differenzmessung (A − B). Für die Dicke werden beide Signale addiert.' },
      { ask: 0, v: p.h + p.t, msg: 'A allein enthält auch die Lage der Platte. Erst A + B gibt die Dicke.' },
      { ask: 1, v: -p.h, msg: 'B zeigt Minus, wenn die Unterseite vom Taster B weggeht, also wenn die Platte höher liegt. Lage = −B.' },
    ],
    tipps: () => ['Liegt die Platte höher, geht A hinein (+) und B heraus (−), beide gleich viel.', 'Summenmessung: Anzeige = A + B = Dickenabweichung.', 'Die Lage siehst du an B allein: Lage = −B.'],
    loesung: (p) => [
      `a) Dicke = A + B = ${vzu(p.h + p.t)} + (${vzu(-p.h)}) = <b>${vzu(p.t)} µm</b> (Platte ${p.t > 0 ? 'dicker' : 'dünner'} als das Einstellnormal)`,
      `b) Lage = −B = <b>${vzu(p.h)} µm</b> (Platte liegt ${p.h > 0 ? 'höher' : 'tiefer'})`,
      'c) Hebt sich die Platte, geht A gleich viel hinein, wie B herausgeht. In der Summe hebt sich das auf. Darum wirken sich Form- und Auflageabweichungen nicht aus.',
    ],
  }),

  task({
    id: 'mw3', karte: 'weitere', stufe: 1, familie: 'begruenden', title: 'Welches optische Messgerät?', src: 'FK S. 37–38, 42',
    gen: () => {
      const alle = Object.keys(OPTO) as Opto[];
      const f = mische(alle.length).slice(0, 2).map((i) => alle[i]);
      return { f, o: reihen() };
    },
    text: () => 'Bei der optoelektronischen Längenmessung wird berührungslos mit Licht angetastet. Welches Gerät passt?',
    asks: (p) => p.f.map((g, j) => wahl(`${abc[j]}) ${OPTO[g].fall}`, p.o[j], g, (Object.keys(OPTO) as Opto[]).filter((x) => x !== g).map((x) => [x, OPTO[x].warum] as [string, string]))),
    tipps: () => ['Laufende Drähte, Folien, Bänder: Laserscanner.', 'Position einer Maschinenachse: Laser-Interferometer.', 'Hartschaum: Abstandssensor. Spiegelnde Flächen: Autofokus. Rundteile im Schattenbild: Wellenmessgerät.'],
    loesung: (p) => p.f.map((g, j) => `${abc[j]}) <b>${g}</b>: ${OPTO[g].warum}`),
  }),

  // ---------------- Koordinatenmessgerät ----------------
  task({
    id: 'mk1', karte: 'kmg', stufe: 2, familie: 'rechnen', title: 'KMG: Werkstückkoordinaten und Bohrungsabstand', src: 'FK S. 39–40',
    gen: () => {
      const X0 = rng(40000, 90000, 1) / 1000, Y0 = rng(25000, 55000, 1) / 1000;
      const b1: [number, number] = [rng(20000, 60000, 1) / 1000, rng(20000, 80000, 1) / 1000];
      const b2: [number, number] = [rng(90000, 140000, 1) / 1000, rng(20000, 80000, 1) / 1000];
      return { X0, Y0, b: [b1, b2] as [number, number][] };
    },
    draw: (p) => kmgPlatte({ X0: p.X0, Y0: p.Y0, b: p.b }),
    loesungsbild: (p) => kmgPlatte({ X0: p.X0, Y0: p.Y0, b: p.b, l: true }),
    text: (p) => {
      const G = p.b.map(([x, y]) => [r3(p.X0 + x), r3(p.Y0 + y)]);
      return `Eine Platte liegt parallel zu den Achsen auf dem Messtisch. Ihre Ecke (Werkstücknullpunkt) liegt bei X_0 = ${mm(p.X0, 3)}, Y_0 = ${mm(p.Y0, 3)} (Gerätekoordinaten). Das KMG misst die Bohrungsmitten: B1 (X = ${fmt(G[0][0], 3)} | Y = ${fmt(G[0][1], 3)}), B2 (X = ${fmt(G[1][0], 3)} | Y = ${fmt(G[1][1], 3)}) mm. a) x von B1 im Werkstückkoordinatensystem? b) y von B1? c) Abstand l der Bohrungsmitten?`;
    },
    asks: (p) => {
      const [[x1, y1], [x2, y2]] = p.b, l = Math.hypot(x2 - x1, y2 - y1);
      return [
        { k: 'a) x₁', unit: 'mm', v: x1, d: 3, tol: aufUm(x1) },
        { k: 'b) y₁', unit: 'mm', v: y1, d: 3, tol: aufUm(y1) },
        { k: 'c) l', unit: 'mm', v: r3(l), d: 3, tol: 0.0015 / l },
      ];
    },
    fehler: (p) => {
      const [[x1, y1], [x2, y2]] = p.b;
      return [
        { ask: 0, v: r3(2 * p.X0 + x1), msg: 'Werkstückkoordinate = Gerätekoordinate − Lage des Nullpunkts: x = X − X_0.' },
        { ask: 1, v: r3(2 * p.Y0 + y1), msg: 'y = Y − Y_0. Die Lage des Nullpunkts abziehen, nicht dazuzählen.' },
        { ask: 2, v: r3(Math.abs(x2 - x1) + Math.abs(y2 - y1)), msg: 'Δx und Δy stehen rechtwinklig zueinander. Abstand mit Pythagoras: l = √(Δx² + Δy²).' },
      ];
    },
    tipps: () => ['Werkstückkoordinate = Gerätekoordinate − Lage des Werkstücknullpunkts.', 'Δx = x₂ − x₁, Δy = y₂ − y₁ (geht auch mit Gerätekoordinaten).', 'l = √(Δx² + Δy²)'],
    loesung: (p) => {
      const [[x1, y1], [x2, y2]] = p.b, dx = x2 - x1, dy = y2 - y1;
      return [
        `a) x₁ = X − X_0 = ${fmt(p.X0 + x1, 3)} − ${fmt(p.X0, 3)} = <b>${mm(x1, 3)}</b>`,
        `b) y₁ = Y − Y_0 = ${fmt(p.Y0 + y1, 3)} − ${fmt(p.Y0, 3)} = <b>${mm(y1, 3)}</b>`,
        `c) Δx = ${fmt(dx, 3).replace('-', '−')} mm, Δy = ${fmt(dy, 3).replace('-', '−')} mm → l = √(Δx² + Δy²) = √(${fmt(Math.abs(dx), 3)}² + ${fmt(Math.abs(dy), 3)}²) = <b>${mm(Math.hypot(dx, dy), 3)}</b>`,
        'Den Abstand kann man auch direkt mit den Gerätekoordinaten rechnen: Er ändert sich beim Verschieben nicht.',
      ];
    },
  }),

  task({
    id: 'mk2', karte: 'kmg', stufe: 1, familie: 'begruenden', title: 'KMG: Tastsysteme und Koordinatensysteme', src: 'FK S. 39–42',
    gen: () => ({ f: mische(KMG_FRAGEN.length).slice(0, 3), o: reihenN(3) }),
    draw: () => schaltTaster(),
    text: () => 'Bei der Koordinatenmesstechnik werden Punkte der Werkstückoberfläche als räumliche Koordinaten erfasst. Was stimmt?',
    asks: (p) => p.f.map((i, j) => wahl(`${abc[j]}) ${KMG_FRAGEN[i][0]}`, p.o[j], KMG_FRAGEN[i][1], KMG_FRAGEN[i][2])),
    tipps: () => ['Schaltend: ein Punkt bei Berührung. Messend: Wege laufend in drei Achsen, darum Scannen möglich.', 'Gerätekoordinaten → Werkstückkoordinaten (Soll-Ist-Vergleich). Steuerkoordinaten nur gegen Kollisionen.', 'Optisch: Durchlicht für Durchmesser und Bohrungsabstände, Auflicht für Nuten.'],
    loesung: (p) => p.f.map((i, j) => `${abc[j]}) <b>${KMG_FRAGEN[i][1]}</b>`),
  }),

  // ---------------- Messregeln ----------------
  task({
    id: 'mr1', karte: 'regeln', stufe: 2, familie: 'rechnen', title: 'Warmes Werkstück messen',
    gen: () => ({ l: pick([100, 150, 200, 250, 400, 500]), T: rng(26, 45, 1) }),
    text: (p) => `Eine Welle aus unlegiertem Stahl (l_1 = ${p.l} mm) kommt warm von der Drehmaschine. Sie hat ${p.T} °C. Die Masse der Zeichnung gelten bei der Bezugstemperatur 20 °C. α_l = ${alphaText(ALPHA_STAHL)} 1/K. Um wie viel ist die Welle jetzt zu lang?`,
    asks: (p) => { const v = r3(laengenaenderung(ALPHA_STAHL, p.l, p.T - 20)); return [{ k: 'Δl', unit: 'mm', v, d: 3, tol: 0.0006 / v }]; },
    fehler: (p) => [{ ask: 0, v: laengenaenderung(ALPHA_STAHL, p.l, p.T), msg: `Δt ist der Unterschied zu 20 °C: ${p.T} − 20 = ${p.T - 20} K, nicht ${p.T} K.` }],
    tipps: () => ['Längenänderung durch Wärme: Δl = α_l · l_1 · Δt', 'Δt = gemessene Temperatur − 20 °C', 'l_1 in mm einsetzen, dann kommt Δl in mm heraus.'],
    loesung: (p) => [`Δt = ${p.T} − 20 = ${p.T - 20} K`, `Δl = α_l · l_1 · Δt = ${alphaText(ALPHA_STAHL)} 1/K · ${p.l} mm · ${p.T - 20} K = <b>${mm(laengenaenderung(ALPHA_STAHL, p.l, p.T - 20), 3)}</b>`, 'Bei engen Toleranzen ist das schnell ein grosser Teil der Toleranz. Darum: abkühlen lassen, dann messen.'],
  }),

  task({
    id: 'mr2', karte: 'regeln', stufe: 1, familie: 'schaetzen', title: 'Welches Messmittel?', src: 'FK S. 21',
    gen: () => ({
      ...pick([
        { t: 'Länge eines Rohteils, 120 ± 0,5 mm (T = 1 mm)', T: 1, r: 0 },
        { t: 'Dicke einer Platte, 8 ± 0,1 mm (T = 0,2 mm)', T: 0.2, r: 1 },
        { t: 'Wellenzapfen ⌀20 k6 (T = 13 µm)', T: 0.013, r: 2 },
        { t: '50 gleiche Bolzen ⌀30 h7 in Serie (T = 21 µm)', T: 0.021, r: 2 },
      ]),
      o: mische(4),
    }),
    text: (p) => `Was nimmst du für diese Messung? <b>${p.t}</b>`,
    asks: (p) => {
      // Werkstatt: U ≈ 1 Skw (FK S. 21). Richtig ist das günstigste fähige Messmittel.
      const MM = [{ n: 'Messschieber (Skw 0,05 mm)', U: 0.05 }, { n: 'Bügelmessschraube (Skw 0,01 mm)', U: 0.01 }, { n: 'Feinzeiger (Skw 0,001 mm)', U: 0.001 }, { n: 'Stahlmassstab (Skw 1 mm)', U: 1 }];
      const W = MM.map((m, i) => (i === p.r ? undefined : faehig(m.U, p.T)
        ? 'Fähig, aber unnötig genau und teurer. Ein einfacheres Messmittel reicht.'
        : `U ≈ 1 Skw = ${fmt(m.U, 3)} mm ist grösser als 10 % von T (${fmt(uZul(p.T), 4)} mm). Nicht fähig.`));
      const o = p.o;
      return [{ kind: 'choice' as const, k: 'Messmittel', opts: o.map((i) => MM[i].n), a: o.indexOf(p.r), why: o.map((i) => W[i]) }];
    },
    tipps: () => ['Fähig ist ein Messmittel, wenn U höchstens 10 % der Toleranz ist: U ≤ 0,1 · T.', 'Werkstatt: U ≈ 1 Skalenteilungswert (Messschieber 0,05 mm, Messschraube 0,01 mm, Feinzeiger 1 µm).', 'Nimm das einfachste Messmittel, das noch fähig ist.'],
    loesung: (p) => {
      const n = ['Messschieber (Skw 0,05 mm)', 'Bügelmessschraube (Skw 0,01 mm)', 'Feinzeiger mit Endmassen (Skw 0,001 mm)'][p.r];
      return [`U_zul = 0,1 · T = 0,1 · ${fmt(p.T, 3)} mm = ${mm(uZul(p.T), 4)}`, `<b>${n}</b>: das einfachste Messmittel mit U ≤ U_zul.`];
    },
  }),

  task({
    id: 'mr3', karte: 'regeln', stufe: 2, familie: 'begruenden', title: 'Messregeln in der Werkstatt',
    gen: () => ({ o: reihen() }),
    text: () => 'Welche Regel stimmt?',
    asks: (p) => [
      wahl('a) Temperatur', p.o[0], 'Werkstück und Messmittel sollen beide etwa 20 °C haben', [
        ['Warm messen ist genauer, weil Stahl dann weicher ist', 'Warm ist das Werkstück länger. Die Zeichnung gilt bei 20 °C.'],
        ['Die Temperatur spielt erst ab 100 °C eine Rolle', 'Schon wenige Grad machen bei engen Toleranzen µm aus.'],
        ['Nur das Messmittel muss 20 °C haben', 'Beide dehnen sich. Am besten haben beide dieselbe Temperatur.'],
      ]),
      wahl('b) Vor dem Messen', p.o[1], 'Nullpunkt kontrollieren und Messflächen sauber wischen', [
        ['Messmittel einölen, damit es leicht läuft', 'Öl auf den Messflächen verfälscht den Wert.'],
        ['Werkstück mit Druckluft warm blasen', 'Druckluft kann Späne in die Augen blasen und ändert die Temperatur.'],
        ['Messschraube ganz fest zudrehen und dann nullen', 'Mit zu viel Kraft stimmt der Nullpunkt nicht. Ratsche benützen.'],
      ]),
    ],
    tipps: () => ['Alle Masse einer Zeichnung gelten bei 20 °C.', 'Schmutz und Öl liegen zwischen Messfläche und Werkstück.', 'Ein falscher Nullpunkt macht jeden Wert falsch.'],
    loesung: () => ['a) Werkstück und Messmittel bei etwa 20 °C, gleiche Temperatur.', 'b) Nullpunkt prüfen, Messflächen sauber und trocken.'],
  }),

  task({
    id: 'mr4', karte: 'regeln', stufe: 3, familie: 'waswaere', title: 'Aluteil mit Stahl-Messschieber messen', src: 'FK S. 18, S. 22 Nr. 8',
    gen: () => ({ l: pick([80, 100, 120, 150]), t: rng(24, 32, 1), o: reihen() }),
    text: (p) => `Ein Werkstück aus Aluminium (l_1 = ${p.l} mm bei 20 °C) und der Messschieber aus Stahl haben beide ${p.t} °C. α_l Aluminium = ${alphaText(ALPHA_ALU)} 1/K, Stahl = ${alphaText(ALPHA_STAHL)} 1/K. a) Um wie viel µm ist das Werkstück länger geworden? b) Um wie viel µm hat sich die Skala des Messschiebers auf dieser Länge gedehnt? c) Um wie viel µm zeigt der Messschieber zu viel? d) Was wäre, wenn das Werkstück aus Stahl wäre?`,
    asks: (p) => {
      const dW = laengenaenderung(ALPHA_ALU, p.l, p.t - 20) * 1000, dM = laengenaenderung(ALPHA_STAHL, p.l, p.t - 20) * 1000;
      return [
        { k: 'a) Δl Werkstück', unit: 'µm', v: dW, d: 1 },
        { k: 'b) Δl Skala', unit: 'µm', v: dM, d: 1 },
        { k: 'c) Messabweichung', unit: 'µm', v: dW - dM, d: 1 },
        wahl('d) Werkstück aus Stahl', p.o[0], 'praktisch keine Abweichung', [
          ['doppelt so grosse Abweichung', 'Gleicher Werkstoff, gleiche Temperatur: Werkstück und Skala dehnen sich gleich.'],
          ['halb so grosse Abweichung', 'Nicht halb: Bei gleichem Werkstoff und gleicher Temperatur hebt es sich auf.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 2, v: laengenaenderung(ALPHA_ALU, p.l, p.t - 20) * 1000, msg: 'Die Skala des Messschiebers dehnt sich auch. Nur der Unterschied verfälscht den Messwert.' }],
    tipps: () => ['Δl = α_l · l_1 · Δt, mit Δt = Temperatur − 20 °C.', 'Werkstück und Skala dehnen sich beide, nur verschieden stark.', 'Messabweichung = Δl Werkstück − Δl Skala.'],
    loesung: (p) => {
      const dt = p.t - 20, dW = laengenaenderung(ALPHA_ALU, p.l, dt) * 1000, dM = laengenaenderung(ALPHA_STAHL, p.l, dt) * 1000;
      return [
        `Δt = ${p.t} − 20 = ${dt} K`,
        `a) Δl = α_l · l_1 · Δt = ${alphaText(ALPHA_ALU)} · ${p.l} mm · ${dt} K = ${mm(dW / 1000, 4)} = <b>${um(dW, 1)}</b>`,
        `b) Δl = ${alphaText(ALPHA_STAHL)} · ${p.l} mm · ${dt} K = ${mm(dM / 1000, 4)} = <b>${um(dM, 1)}</b>`,
        `c) Messabweichung = ${fmt(dW, 2)} − ${fmt(dM, 2)} = <b>${um(dW - dM, 2)}</b> ≈ ${fmt(dW - dM, 1)} µm zu viel`,
        'd) Gleicher Werkstoff und gleiche Temperatur: Beide dehnen sich gleich, die Abweichung hebt sich auf. Aluminium dehnt sich etwa doppelt so stark wie Stahl. Darum ist es beim Messen besonders heikel.',
      ];
    },
  }),
];
