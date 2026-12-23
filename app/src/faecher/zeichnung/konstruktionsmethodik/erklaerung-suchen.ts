// Bild-Erklärung, Karten «Intuitive Lösungssuche» und «Systematische Lösungssuche» (km16–km29).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, m, v } from '../../../core/text';
import * as B from './bilder';
import { angabe, antwort, baum, dauer, frage, gruppen, karten, kreis635, L, methode, pfeil, roh, statt, type S, zaehlen, zeile, spalteLinks, zu } from './erklaerung-bilder';

const NAMEN = ['Brainstorming', 'Kärtchentechnik', 'Methode 635', 'Morphologischer Kasten', 'Konstruktionskatalog', 'Black-Box'];
/** Methode: Schlüsselwort, was typisch ist, naheliegende falsche Methode, Grund. */
const METH: [string, string, number, string][] = [
  ['«rufen spontan» und «Kritik ist verboten»', 'Die Ideen kommen laut und ungeplant. Jede wird sofort notiert, damit alle darauf aufbauen können.', 1, 'Dort schreibt zuerst jeder still für sich. Hier wird gerufen.'],
  ['«zuerst still» und «danach hängt man sie auf»', 'Es gibt zwei Teile: erst allein notieren, dann gemeinsam anschauen.', 0, 'Dort nennen alle ihre Ideen sofort laut. Hier beginnt es still auf Karten.'],
  ['«sechs Personen», «drei Ideen», «geben es weiter»', 'Die Zahlen im Namen sagen es: 6 Personen, 3 Ideen, 5-mal weitergeben.', 1, 'Auch dort schreibt man still. Karten hängt man aber auf, ein Formular wandert von Hand zu Hand.'],
  ['«Teilfunktionen» und «Tabelle»', 'Die Aufgabe wird zerlegt. Jede Zeile der Tabelle ist eine Teilfunktion.', 4, 'Ein Katalog ist eine fertige Sammlung. Den Kasten füllst du selbst für deine Aufgabe.'],
  ['«geordnete Sammlungen» und «Lösungsprinzipien»', 'Man erfindet nichts Neues, sondern schlägt bewährte Lösungen nach.', 3, 'Den Kasten stellst du selbst auf. Hier suchst du in einer fertigen Sammlung.'],
  ['«als Kasten», «hineingeht», «herauskommt»', 'Das Innere bleibt unbekannt. Es zählen nur Eingang und Ausgang.', 3, 'Das Wort Kasten täuscht. Der morphologische Kasten ist eine Tabelle mit Teilfunktionen.'],
];
const SCHEMA = ['Alle rufen, was ihnen gerade einfällt. Es gibt keine Tabelle und keine feste Einteilung.', 'Jeder schreibt auf Karten, was ihm einfällt. Geordnet wird erst nach dem Aufhängen.', 'Es gibt zwar feste Runden. Was auf das Blatt kommt, ist aber freie Eingebung.', 'Du füllst eine feste Tabelle: Teilfunktionen in die Zeilen, Lösungen in die Spalten.', 'Du suchst in einer Sammlung, die schon nach Regeln geordnet ist.', 'Du gehst nach einem festen Bild vor: Input links, Output rechts, Umwelt unten.'];

const REGEL: Record<string, [string, string, string]> = {
  'jede Idee sofort bewerten': ['Wer eine Kritik erwartet, sagt lieber nichts. Auch aus einer schlechten Idee kann eine gute entstehen.', 'zuerst sammeln, später bewerten', '«Keine Kritik beim Sammeln» ist das Gegenteil davon. Nur eine der beiden Regeln kann stimmen.'],
  'nur realisierbare Ideen nennen': ['Dann prüft jeder seine Idee im Kopf und schweigt oft. Ob sie machbar ist, beurteilt man später.', 'alle Ideen nennen, auch verrückte', '«Auch originelle Ideen zulassen» klingt gewagt, ist aber gewollt. Es zählt die Menge.'],
  'der Chef schreibt alle Ideen': ['Dann kommen nur Ideen von einer Person. Der Sinn der Gruppe geht verloren.', 'alle bringen Ideen ein', '«Ideen für alle sichtbar aufhängen» heisst nicht, dass sie von einer Person kommen. Notieren darf jemand, nennen sollen alle.'],
};
const ZEIT: [string, string, number, string][] = [
  ['Es gibt nur einen Teil: Alle rufen Ideen, jemand notiert.', 'Nach etwa 20 Minuten sind die spontanen Ideen aufgebraucht.', 1, 'So viel braucht die Kärtchentechnik mit ihren zwei Teilen.'],
  ['Es gibt zwei Teile: still notieren, dann aufhängen und kommentieren.', 'Der zweite Teil braucht zusätzlich Zeit. Es dauert mindestens so lange wie ein Brainstorming, oft etwas länger.', 0, '20 Minuten reichen nur knapp. Fürs Kommentieren lässt man bis 30 Minuten zu.'],
  ['Es gibt sechs Runden. Eine Runde dauert 3 bis 5 Minuten.', '6 · 5 min = 30 min nur zum Schreiben. Dazu liest jeder die Ideen der Vorgänger.', 1, '30 Minuten sind hier eher die untere Grenze. Sechs Runden brauchen mehr als zwei Teile.'],
];

type K = { fkt: string[]; loes: string[][] };
/** Gleiche Kästen in gleicher Reihenfolge wie KASTEN in aufgaben.ts (dort nicht exportiert). */
const KAST: Record<string, K> = {
  Stapel: { fkt: ['Energie bereitstellen', 'Energie speichern', 'Bewegung erzeugen', 'Takt regeln'], loes: [['Muskelkraft', 'Schwerkraft', 'Druckluft', 'Elektromotor'], ['Feder', 'Gewicht', 'Druckspeicher', 'Akku'], ['Schieben', 'Rollbahn', 'Zylinder', 'Förderband'], ['von Hand', 'Neigung', 'Ventil', 'Elektronik']] },
  Drehgelenk: { fkt: ['Befestigung am Sockel', 'Drehung lagern', 'Lage festhalten', 'Kabel führen'], loes: [['Schraube', 'Bajonett', 'Klemmung', 'Schnapphaken'], ['Gleitlager', 'Kugellager', 'PA-Buchse'], ['Reibung', 'Rastung', 'Klemmschraube'], ['innen hohl', 'Clip aussen', 'Spiralkabel']] },
  Velohalter: { fkt: ['Befestigung an der Wand', 'Rad halten', 'Schutz vor Kratzern', 'Schutz vor Diebstahl'], loes: [['Dübel', 'Klebeplatte', 'Schiene'], ['Haken', 'Bügel', 'Klemmbacke', 'Mulde'], ['Gummi', 'Filz', 'PE-Kappe'], ['Öse', 'Bügelschloss']] },
  Spannvorrichtung: { fkt: ['Werkstück ausrichten', 'Kraft erzeugen', 'Kraft übertragen', 'Spannung lösen'], loes: [['Anschlag', 'Prisma', 'Bolzen', 'Nut'], ['Hand', 'Druckluft', 'Hydraulik', 'Feder'], ['Schraube', 'Hebel', 'Keil', 'Exzenter'], ['Hand', 'Feder', 'Zylinder']] },
};
const KAST_REIHE = ['Stapel', 'Drehgelenk', 'Velohalter', 'Spannvorrichtung'].map((k) => KAST[k]);
const prod = (a: number[]) => a.reduce((x, y) => x * y, 1);

const SCHRITT_K = ['Aufgabe definieren', 'Teilfunktionen bestimmen', 'Morphologischen Kasten erstellen', 'Lösungsmöglichkeiten suchen', 'Teillösungen mit Linien kombinieren'];
const SCHRITT_G: [string, string, number, string][] = [
  ['Ganz am Anfang ist das Blatt leer. Du musst wissen, was das Produkt tun soll.', 'Erst dann kannst du die Aufgabe zerlegen.', 1, 'Zerlegen kannst du nur eine Aufgabe, die schon klar ist.'],
  ['Die Aufgabe ist klar, aber noch zu gross für eine Idee.', 'Darum zerlegst du sie in kleine Teile. Das werden die Zeilen.', 2, 'Ohne Teilfunktionen weisst du nicht, welche Zeilen die Tabelle braucht.'],
  ['Die Teilfunktionen stehen fest. Es fehlt der Ort, wo man alles einträgt.', 'Du zeichnest die leere Tabelle: links die Teilfunktionen, rechts Platz für Lösungen.', 3, 'Lösungen suchst du danach. Zuerst brauchst du die Felder, die du füllst.'],
  ['Die Tabelle steht, aber die Felder sind leer.', 'Du suchst zu jeder Zeile mehrere Lösungen und trägst sie ein.', 4, 'Verbinden kannst du erst, wenn in jeder Zeile etwas steht.'],
  ['Alle Felder sind gefüllt. Einzelne Teillösungen sind aber noch kein Produkt.', 'Du verbindest sinnvolle Teillösungen mit einer Linie. Jede Linie ist eine Variante.', 3, 'Beim Suchen füllst du nur die Felder. Zusammengesetzt wird erst am Schluss.'],
];
/** Kasten wächst mit den fünf Schritten (Beispiel Bremse für einen Rollwagen). */
const kastenBau = (n: number): Bild => () => {
  const f = ['Kraft einleiten', 'Kraft übertragen', 'Rad festhalten'], x = [['Pedal', 'Hebel', 'Knopf'], ['Seilzug', 'Gestänge', 'Keil'], ['Klotz', 'Stift', 'Band']];
  if (n === 0) return karten('Beispiel', [{ k: 'Aufgabe: Rollwagen bremsen', t: 'Was soll das Produkt tun?', mark: true }], 1);
  if (n === 1) return karten('Aufgabe: Rollwagen bremsen', f.map((k) => ({ k, t: 'Teilfunktion', mark: true })), 3);
  return B.morphKasten(f, n === 2 ? x.map((z) => z.map(() => '')) : x, n === 4 ? { weg: [0, 1, 0] } : {});
};

/** Katalog: Schlüsselwort, Grund, naheliegend falsch, Grund dagegen. */
const KAT: Record<string, [string, string, number, string]> = {
  'Tabelle mit Dichte': ['«Dichte und E-Modul» sind Eigenschaften von Werkstoffen.', 'Man erfährt, wie ein Stoff ist. Das gilt für jede Aufgabe gleich.', 1, 'Ein Verfahren würde Arbeitsschritte nennen. Hier stehen nur Werte.'],
  'Formeln für Oberfläche': ['«Oberfläche und Volumen» beschreiben einen Körper.', 'Es sind allgemeine Sachverhalte aus der Geometrie.', 1, 'Eine Formel sieht nach Rechenverfahren aus. Sie beschreibt hier aber nur den Körper.'],
  'Anleitung zur Festigkeitsberechnung': ['«Anleitung zur Berechnung» sagt, wie man vorgeht.', 'Man folgt den Schritten und löst damit eine bestimmte Aufgabe.', 0, 'Festigkeitswerte allein wären ein Objektkatalog. Hier steht der Rechenweg.'],
  'Vorgehen zum Erarbeiten': ['«Vorgehen» heisst: Schritt für Schritt etwas erarbeiten.', 'Der Katalog umschreibt, wie man die Aufgabe löst.', 2, 'Ein Lösungskatalog zeigt fertige Prinzipien. Hier lernst du den Weg dorthin.'],
  'Sammlung von Prinzipien zur Funktion «Druck': ['«Prinzipien zur Funktion Druck regeln»: Zu einer Funktion gibt es mehrere Lösungen.', 'Zum Beispiel Feder, Membran oder Kolben. Du wählst daraus.', 1, 'Ein Operationskatalog beschreibt einen Ablauf. Hier stehen Lösungen nebeneinander zur Wahl.'],
  'Sammlung von Prinzipien zur Funktion «Kraft': ['«Prinzipien zur Funktion Kraft erzeugen»: Zu einer Funktion gibt es mehrere Lösungen.', 'Zum Beispiel Feder, Gewicht oder Druckluft. Du wählst daraus.', 0, 'Dort stünde nur, was eine Kraft ist. Hier stehen Wege, sie zu erzeugen.'],
};
const KATN: [string, string][] = [['Objektkatalog', 'Was ist es? Werte und Sachverhalte'], ['Operationskatalog', 'Wie geht es? Verfahren und Abläufe'], ['Lösungskatalog', 'Welche Prinzipien gibt es für diese Funktion?']];

// Gestaltvariation: v wie in B.gestalt (0 / 1). gleich, anders, naheliegend falsch, Grund.
const GEST: Record<string, [string, string, B.Gestalt, string][]> = {
  Form: [
    ['Die Grösse ist etwa gleich, der Werkstoff auch, und es ist weiterhin ein Teil.', 'Vorher hat der Block vier Ecken, nachher sechs.', 'Abmessung', 'Bei einer anderen Abmessung bliebe es ein Quadrat, nur grösser oder kleiner.'],
    ['Länge und Breite sind gleich, der Werkstoff auch.', 'Vorher sind die Enden eckig, nachher rund.', 'Abmessung', 'Länge und Breite sind gleich geblieben. Nur der Umriss ist anders.'],
  ],
  Zahl: [
    ['Flansch, Lochkreis und Lochgrösse sind gleich.', 'Vorher zählst du 3 kleine Bohrungen, nachher 8.', 'Lage', 'Bei einer anderen Lage wären es weiterhin 3 Bohrungen, nur an anderen Stellen.'],
    ['Flansch, Lochkreis und Lochgrösse sind gleich.', 'Vorher zählst du 4 kleine Bohrungen, nachher 6.', 'Lage', 'Bei einer anderen Lage wären es weiterhin 4 Bohrungen, nur an anderen Stellen.'],
  ],
  Lage: [
    ['Es bleibt eine Bohrung, gleich gross, in der gleichen Platte.', 'Vorher sitzt sie links, nachher rechts.', 'Form', 'Die Platte und die Bohrung sehen gleich aus. Nur der Ort der Bohrung ist neu.'],
    ['Es bleiben vier gleich grosse Bohrungen auf dem gleichen Lochkreis.', 'Der Lochkreis ist um 45° gedreht.', 'Zahl', 'Zähle nach: vorher 4, nachher 4. Die Anzahl ist gleich.'],
  ],
  Abmessung: [
    ['Es bleibt ein Rechteck mit gleicher Länge und gleichem Werkstoff.', 'Die Leiste ist nachher dicker.', 'Form', 'Ein Rechteck bleibt ein Rechteck. Neu ist nur ein Mass.'],
    ['Es bleiben vier runde Bohrungen an den gleichen Stellen.', 'Ihr Durchmesser ist nachher grösser.', 'Zahl', 'Zähle nach: vorher 4, nachher 4. Nur der Durchmesser ist neu.'],
  ],
  Werkstoff: [
    ['Länge, Breite und Umriss sind genau gleich.', 'Vorher steht «Stahl», nachher «Kunststoff PA6».', 'Form', 'Lege die Umrisse übereinander: Sie decken sich. Die Geometrie ist nicht verändert.'],
    ['Länge, Breite und Umriss sind genau gleich.', 'Vorher steht «S235JR» (Stahl), nachher «EN AW-6060» (Aluminium).', 'Form', 'Lege die Umrisse übereinander: Sie decken sich. Die Geometrie ist nicht verändert.'],
  ],
};
const MERK: [string, string][] = [['Form', 'anderer Umriss'], ['Zahl', 'mehr oder weniger Elemente'], ['Lage', 'andere Stelle'], ['Abmessung', 'grösser, kleiner'], ['Werkstoff', 'anderes Material']];
/** Änderung im Bild einkreisen. */
const kringel = (bild: Bild, a: string, n: number): Bild => dazu(bild, (s: S) => {
  const G = '#e0b400', kr = (x: number, y: number, r: number) => s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: G, 'stroke-width': 5 }));
  const ring = (cx: number, k: number, a0: number, r = 17) => { for (let i = 0; i < k; i++) { const w = a0 + (i * 2 * Math.PI) / k; kr(cx + 58 * Math.cos(w), 135 + 58 * Math.sin(w), r); } };
  if (a === 'Form') { if (n) for (const x of [150, 490]) { kr(x - 82, 103, 18); kr(x + 82, 103, 18); kr(x - 82, 167, 18); kr(x + 82, 167, 18); } else { for (const [x, y] of [[80, 65], [220, 65], [80, 205], [220, 205]]) kr(x, y, 14); for (let i = 0; i < 6; i++) kr(490 + 80 * Math.cos((i * Math.PI) / 3), 135 + 80 * Math.sin((i * Math.PI) / 3), 14); } }
  else if (a === 'Zahl') { ring(150, n ? 4 : 3, Math.PI / 4); ring(490, n ? 6 : 8, Math.PI / 4); }
  else if (a === 'Lage') { if (n) { ring(150, 4, 0); ring(490, 4, Math.PI / 4); } else { kr(100, 135, 25); kr(540, 135, 25); } }
  else if (a === 'Abmessung') { if (n) { ring(150, 4, 0, 15); ring(490, 4, 0, 23); } else for (const [x, o, u] of [[150, 115, 155], [490, 100, 170]]) { L(s, x, o, x, u, { stroke: C.L, 'stroke-width': 2 }); pfeil(s, x, (o + u) / 2, x, o, C.L, 2); pfeil(s, x, (o + u) / 2, x, u, C.L, 2); } }
  else for (const x of [150, 490]) s.append(el('rect', { x: x - 78, y: 116, width: 156, height: 36, fill: 'none', stroke: G, 'stroke-width': 4, rx: 6 }));
});

/** Gewähltes Feld gelb hervorheben, nur in Zeile z (gleiche Wörter stehen auch in anderen Zeilen: «Hand», «Feder», «Bügel»). */
const hebeFeld = (bild: Bild, z: number, wort: string): Bild => dazu(bild, (s) => {
  for (const t of Array.from(s.querySelectorAll('text'))) {
    const y = Number(t.getAttribute('y')) - 50 - z * 56, x = Number(t.getAttribute('x')), w = t.textContent ?? '';
    if (y > 0 && y < 56 && x > 175 && w && (w === wort || wort.split(' ').some((q) => q === w) || (wort.includes(' ') && wort.includes(w)))) for (const [k, w2] of [['stroke', '#ffd84d'], ['stroke-width', '7'], ['stroke-linejoin', 'round'], ['paint-order', 'stroke']]) t.setAttribute(k, w2);
  }
});

type BB = { titel: string; ein: string[]; aus: string[]; rand: string[] };
/** Gleiche Beispiele in gleicher Reihenfolge wie BBOX in aufgaben.ts (dort nicht exportiert). */
const BOX: BB[] = [
  { titel: 'Trinkfertigen Kaffee herstellen', ein: ['Kaffee, Wasser', 'Tastendruck', 'Strom'], aus: ['Kaffee', 'Kaffeesatz'], rand: ['max. 20 s', '40 Tassen'] },
  { titel: 'Loch in ein Werkstück bohren', ein: ['Werkstück', 'Schalter EIN', 'Strom 230 V'], aus: ['Teil mit Loch', 'Späne', 'Wärme'], rand: ['max. 2 kg', 'max. 85 dB'] },
  { titel: 'Hände trocknen', ein: ['nasse Hände', 'Sensor: Hand', 'Strom'], aus: ['trockene Hände', 'warme Luft'], rand: ['max. 15 s', 'leise'] },
  { titel: 'Getränkedose ausgeben', ein: ['Dosen', 'Münze erkannt', 'Strom'], aus: ['Dose', 'Wechselgeld'], rand: ['max. 5 s', 'Kühlung 6 °C'] },
];
const WARUM_BB: Record<string, string> = {
  'Kaffee, Wasser': 'Bohnen und Wasser füllst du ein, bevor die Maschine arbeitet.', Tastendruck: 'Du drückst die Taste. Das löst den Vorgang erst aus.', Strom: 'Ohne Strom läuft nichts. Er kommt von aussen aus der Steckdose.',
  'Strom 230 V': 'Ohne Strom dreht der Motor nicht. Er kommt von aussen aus der Steckdose.', Kaffeesatz: 'Der Satz entsteht erst beim Brühen und muss hinaus.', Kaffee: 'Der fertige Kaffee ist das Ziel der Maschine. Er läuft heraus.', 'max. 20 s': 'Zwanzig Sekunden fliessen nirgends hinein oder heraus. Sie setzen eine Grenze.', '40 Tassen': 'Das ist eine Vorgabe für den Betrieb. Sie fliesst nicht durch die Maschine.',
  Werkstück: 'Das Werkstück spannst du ohne Loch ein.', 'Schalter EIN': 'Du schaltest ein. Das löst den Vorgang erst aus.', 'Teil mit Loch': 'Das Loch gibt es erst nach dem Bohren. Es ist das Ziel.', Späne: 'Späne entstehen erst beim Bohren und fallen heraus.', Wärme: 'Wärme entsteht erst durch die Reibung beim Bohren.', 'max. 2 kg': 'Das Gewicht der Maschine fliesst nirgends durch. Es ist eine Vorgabe.', 'max. 85 dB': 'Der erlaubte Lärm ist eine Grenze von aussen, zum Schutz der Leute.',
  'nasse Hände': 'Die nassen Hände hältst du hinein.', 'Sensor: Hand': 'Der Sensor meldet: Es ist eine Hand da. Das löst den Vorgang aus.', 'trockene Hände': 'Trocken sind die Hände erst am Schluss. Das ist das Ziel.', 'warme Luft': 'Das Gerät bläst die warme Luft hinaus.', 'max. 15 s': 'Fünfzehn Sekunden fliessen nirgends hinein oder heraus. Sie setzen eine Grenze.', leise: 'Leise ist eine Vorgabe vom Ort, an dem das Gerät hängt.',
  Dosen: 'Jemand füllt die Dosen in den Automaten ein.', 'Münze erkannt': 'Der Automat erfährt: Es ist bezahlt. Das löst die Ausgabe aus.', Dose: 'Die einzelne Dose kommt unten heraus. Das ist das Ziel.', Wechselgeld: 'Das Rückgeld fällt heraus.', 'max. 5 s': 'Fünf Sekunden fliessen nirgends hinein oder heraus. Sie setzen eine Grenze.', 'Kühlung 6 °C': 'Die Temperatur ist eine Vorgabe an den Automaten. Sie fliesst nicht hindurch.',
};
/** Art der Grösse: Probe für diesen Eintrag. */
const ART_BB: Record<string, string> = {
  'Kaffee, Wasser': 'Bohnen und Wasser kannst du anfassen und wägen.', Tastendruck: 'Der Druck auf die Taste sagt nur: jetzt starten.', Strom: 'Strom kannst du nicht wägen. Er treibt das Gerät an.', Kaffee: 'Den Kaffee kannst du in eine Tasse füllen und wägen.', Kaffeesatz: 'Den Satz kannst du anfassen und wägen.',
  Werkstück: 'Das Werkstück kannst du anfassen und wägen.', 'Schalter EIN': 'Der Schalter sagt nur: ein oder aus.', 'Strom 230 V': 'Strom kannst du nicht wägen. Er treibt den Motor an.', 'Teil mit Loch': 'Das Teil kannst du anfassen und wägen.', Späne: 'Späne kannst du zusammenwischen und wägen.', Wärme: 'Wärme hat kein Gewicht. Sie erwärmt Teil und Bohrer.',
  'nasse Hände': 'Hände und Wasser kannst du anfassen.', 'Sensor: Hand': 'Der Sensor meldet nur: Hand da oder nicht da.', 'trockene Hände': 'Hände kannst du anfassen.', 'warme Luft': 'Hier zählt die Wärme und die Bewegung der Luft. Sie bringt das Wasser zum Verdunsten.', Dosen: 'Dosen kannst du anfassen und wägen.', 'Münze erkannt': '«Erkannt» ist eine Meldung: bezahlt, ja oder nein.', Dose: 'Die Dose kannst du anfassen und wägen.', Wechselgeld: 'Münzen kannst du anfassen und wägen.',
};
const TYPT: [string, string, string][] = [['Stoff', 'anfassen, wägen', '#dbe7f5'], ['Energie', 'treibt an, wärmt', '#fdebd8'], ['Signal', 'sagt nur «jetzt» oder «ja/nein»', '#e3f1e6']];
const TYP_NICHT: Record<string, [string, string]> = {
  Stoff: ['Energie', 'Energie hat kein Gewicht. Sie treibt an oder wärmt.'], Energie: ['Stoff', 'Einen Stoff kannst du anfassen und wägen. Hier zählt die Wirkung: Antrieb oder Wärme.'], Signal: ['Energie', 'Für den Befehl braucht es fast keine Energie. Wichtig ist nur die Meldung.'],
};
const rolleBild = (b: BB, r?: number, fr?: string): Bild => dazu(() => B.blackBox(b, fr), (s) => {
  if (r === undefined) return;
  const q = [[4, 41, 244, 181], [392, 41, 244, 181], [60, 230, 520, 142]][r];
  s.append(el('rect', { x: q[0], y: q[1], width: q[2], height: q[3], fill: 'none', stroke: '#e0b400', 'stroke-width': 5, rx: 8 }));
});

export const SUCHEN: SchrittMap = {
  km16: (p: { i: number }) => {
    const [wort, typ, fa, nicht] = METH[p.i], t = angabe('km16', p), intuitiv = p.i < 3;
    return E([
      ['Lies den Text und achte auf drei Dinge. Wird gerufen oder geschrieben? Wandert ein Blatt? Gibt es ein festes Schema?', () => karten('Diese Methode erkennen', [{ k: t }], 1)],
      [`Grenze zuerst ein: ${intuitiv ? 'Hier zählen freie Einfälle einer Gruppe. Das ist intuitiv, es bleiben drei Methoden.' : 'Hier gibt es ein festes Schema. Das ist systematisch, es bleiben drei Methoden.'}`, () => gruppen(undefined, intuitiv ? 0 : 1)],
      [`Schlüsselwörter: ${wort}. ${typ}`, () => methode(p.i)],
      [`Das ist: <b>${NAMEN[p.i]}</b>.`, () => gruppen(NAMEN[p.i], intuitiv ? 0 : 1)],
      [`Warum nicht ${NAMEN[fa]}? ${nicht}`, statt(NAMEN[p.i], typ, NAMEN[fa], nicht)],
    ]);
  },
  km17: (p: { i: number }) => {
    const g = p.i < 3 ? 0 : 1, a = antwort('km17', p);
    return E([
      [`Frage dich: Gibt ein festes Schema vor, was du wohin schreibst? Oder zählt der freie Einfall?`, () => karten('', [{ k: 'freier Einfall?' }, { k: 'festes Schema?' }])],
      [`So läuft es ab: ${SCHEMA[p.i]}`, () => methode(p.i)],
      [g ? 'Das Schema führt dich. Auch jemand ohne spontane Idee kommt damit voran.' : 'Niemand gibt eine Einteilung vor. Die Ideen kommen aus Eingebung und Erfahrung.', () => gruppen(NAMEN[p.i])],
      [`«${NAMEN[p.i]}» ist also <b>${a}</b>.`, () => gruppen(NAMEN[p.i], g)],
      [g ? 'Nicht intuitiv: Dort sammelt man ungeordnet, was gerade in den Sinn kommt.' : `Nicht systematisch: ${p.i === 2 ? 'Die Runden regeln nur, wer wann schreibt. Den Inhalt gibt niemand vor.' : 'Regeln wie «keine Kritik» ordnen das Verhalten, nicht die Ideen.'}`, statt(a, g ? 'Das Schema führt.' : 'Der Einfall führt.', g ? 'intuitiv' : 'systematisch', g ? 'Der Einfall führt.' : 'Das Schema führt.')],
    ]);
  },
  km18: (p: { n: number; i: number }) => {
    const r1 = p.n * p.i, N = r1 * p.n, fb = p.n * p.i;
    return E([
      [gegGes(`${p.n} Personen, je ${p.i} Ideen pro Runde, jedes Formular geht einmal durch alle Hände`, 'Anzahl Runden, Anzahl Ideen'), () => kreis635(p.n, 0, { pfeile: false })],
      [`In der ersten Runde schreibt jede Person auf ihr eigenes Blatt. Das gibt ${eq(`${p.n} · ${p.i} = ${r1} Ideen`)}.`, () => kreis635(p.n, 1, { pfeile: false, text: `Runde 1|${r1} Ideen` })],
      [`Danach wandern alle Blätter um einen Platz. Nach ${p.n - 1} Weitergaben war jedes Blatt überall. Beim nächsten Mal käme es zum Start zurück.`, () => kreis635(p.n, 2, { text: `Runde 2|weitergeben` })],
      [`a) Die erste Runde zählt mit: ${eq(`1 + ${p.n - 1} = ${m(`${p.n} Runden`)}`)}. Es gibt also so viele Runden wie Personen.`, () => kreis635(p.n, p.n, { pfeile: false, text: `${p.n} Runden|Blätter voll` })],
      [`b) In jeder Runde entstehen wieder ${r1} Ideen: ${eq(`${r1} · ${p.n} = ${v(`${N} Ideen`)}`)}`, mitZeilen(() => kreis635(p.n, p.n, { pfeile: false, text: `${p.n} Runden|je ${r1} Ideen` }), [`N = ${p.n} · ${p.i} · ${p.n} = ${N} Ideen`], { resultat: true })],
      [`Kontrolle über die Blätter: Ein volles Formular hat ${p.n} Zeilen zu ${p.i} Ideen, also ${fb}. Es gibt ${p.n} Formulare: ${p.n} · ${fb} = ${N}.`, mitZeilen(() => B.blatt635(p.n, p.i, p.n), [`${p.n} Formulare · ${fb} Ideen = ${N}`])],
    ]);
  },
  km19: (p: { n: number; i: number; was: number }) => {
    const N = p.n * p.i * p.n, F = p.i * p.n;
    return p.was ? E([
      [gegGes(`${p.n} Personen, am Schluss ${N} Ideen`, 'Ideen pro Person und Runde'), () => kreis635(p.n, p.n, { pfeile: false, text: `${N} Ideen|alle Blätter` })],
      [`Gehe rückwärts. Die Runden stehen nicht da, aber du kennst sie: Bei ${p.n} Personen gibt es ${p.n} Runden.`, () => kreis635(p.n, p.n, { text: `${p.n} Personen|${p.n} Runden` })],
      [`Verteile zuerst auf die Runden: ${eq(`${N} : ${p.n} = ${N / p.n}`)} Ideen in einer Runde.`, () => kreis635(p.n, 1, { pfeile: false, text: `eine Runde|${N / p.n} Ideen` })],
      [`Verteile dann auf die Personen: ${eq(`${N / p.n} : ${p.n} = ${v(`${p.i} Ideen`)}`)} pro Person und Runde.`, mitZeilen(() => B.blatt635(p.n, p.i, 1), [`${N} : (${p.n} · ${p.n}) = ${p.i}`], { resultat: true })],
      [`Kontrolle vorwärts: ${eq(`${p.n} · ${p.i} · ${p.n} = ${N}`)}. Das ist die gegebene Zahl.`, mitZeilen(() => B.blatt635(p.n, p.i, p.n), [`${p.n} · ${p.i} · ${p.n} = ${N} Ideen`])],
    ]) : E([
      [gegGes(`${p.n} Personen, je ${p.i} Ideen pro Runde, Formular am Schluss voll`, 'Ideen auf einem Formular'), () => B.blatt635(p.n, p.i, 0)],
      ['Verfolge nur ein Blatt. In jeder Runde liegt es bei einer anderen Person. Sie füllt eine Zeile.', () => kreis635(p.n, 1, { einBlatt: true, text: 'nur dieses|eine Blatt' })],
      [`Bei ${p.n} Personen kommt es an ${p.n} Plätze. Also hat es am Schluss ${p.n} gefüllte Zeilen.`, () => B.blatt635(p.n, p.i, Math.ceil(p.n / 2))],
      [`Jede Zeile hat ${p.i} Ideen: ${eq(`${p.i} · ${p.n} = ${v(`${F} Ideen`)}`)} auf einem Formular.`, mitZeilen(() => B.blatt635(p.n, p.i, p.n), [`${p.i} · ${p.n} = ${F} Ideen`], { resultat: true })],
      [`Kontrolle über alle Blätter: ${p.n} Formulare zu ${F} Ideen sind ${p.n * F}. Direkt gerechnet: ${p.n} · ${p.i} · ${p.n} = ${N}. Das passt.`, mitZeilen(() => kreis635(p.n, p.n, { pfeile: false, text: `${p.n} Blätter|je ${F} Ideen` }), [`${p.n} · ${F} = ${N}`])],
      [`Nicht verwechseln: ${N} ist die Zahl aller Ideen. Gefragt war nur ein einziges Formular.`, () => karten('', [{ k: `1 Formular: ${F} Ideen`, ok: true, mark: true }, { k: `alle Formulare: ${N} Ideen`, ok: false }])],
    ]);
  },
  km20: (p) => {
    const q = frage('km20', p), a = q.opts[q.a], [grund, besser, nah] = REGEL[a] ?? zu(REGEL, a), rest = q.opts.filter((_, i) => i !== q.a);
    return E([
      ['Prüfe jede Regel mit einer Frage: Kommen dadurch mehr Ideen oder weniger?', () => methode(0)],
      ['Das Ziel vom Brainstorming ist die Menge. Alles, was jemanden zum Schweigen bringt, schadet.', () => karten('Mehr Ideen oder weniger?', q.opts.map((k) => ({ k })), 1)],
      ['Diese drei Regeln helfen. Niemand wird gebremst, und eine Idee kann die nächste wecken.', () => karten('Diese Regeln helfen', rest.map((k) => ({ k, ok: true })), 1)],
      [`Falsch ist: <b>«${a}»</b>. ${grund}`, () => karten('Berichtigt', [{ k: a, ok: false }, { k: besser, ok: true, mark: true }], 1)],
      [nah, () => karten('Zwei getrennte Schritte', [{ k: '1. Sammeln', t: 'alle, frei, ohne Kritik', farbe: '#e3f1e6' }, { k: '2. Bewerten', t: 'erst nach der Sitzung', farbe: '#dbe7f5' }])],
    ]);
  },
  km21: (p: { i: number }) => {
    const [teile, grund, fa, nicht] = ZEIT[p.i], D = ['ca. 20 min', 'ca. 20 bis 30 min', 'ca. 30 bis 40 min'];
    return E([
      ['Schätze zuerst: Aus wie vielen Teilen oder Runden besteht die Sitzung?', () => methode(p.i)],
      [teile, () => dauer(0)],
      [grund, () => dauer(0, p.i)],
      [`Für «${NAMEN[p.i]}» rechnest du mit <b>${antwort('km21', p)}</b>.`, () => dauer(3, p.i)],
      [`Warum nicht «${D[fa]}»? ${nicht}`, statt(`${NAMEN[p.i]}: ${D[p.i]}`, '', `${NAMEN[fa]}: ${D[fa]}`, '')],
    ]);
  },

  km22: (p: { k: number }) => {
    const k = KAST_REIHE[p.k], n = k.loes.map((z) => z.length), N = prod(n), z12 = n[0] * n[1], su = n.reduce((a, b) => a + b);
    return E([
      [gegGes(`Kasten mit vier Teilfunktionen und ihren Teillösungen`, 'Anzahl möglicher Gesamtlösungen'), roh('km22', p)],
      [`Zähle die Teillösungen in jeder Zeile: ${n.join(', ')}. Aus jeder Zeile brauchst du genau eine.`, () => zaehlen(k.fkt, n, 4)],
      [`Fange mit zwei Zeilen an. Zu «${k.loes[0][0]}» passen alle ${n[1]} Lösungen der zweiten Zeile. Das gilt für jede Wahl oben: ${eq(`${n[0]} · ${n[1]} = ${z12}`)} Wege.`, () => baum(k.loes[0], k.loes[1])],
      [`Jeder dieser ${z12} Wege teilt sich in Zeile 3 nochmals in ${n[2]} auf: ${eq(`${z12} · ${n[2]} = ${z12 * n[2]}`)}.`, mitZeilen(() => zaehlen(k.fkt, n, 3), [`${n[0]} · ${n[1]} · ${n[2]} = ${z12 * n[2]}`])],
      [`Zeile 4 gibt noch einmal ${n[3]} Möglichkeiten: ${eq(`${z12 * n[2]} · ${n[3]} = ${v(String(N))}`)} Kombinationen.`, mitZeilen(() => zaehlen(k.fkt, n, 4), [`N = ${n.join(' · ')} = ${N}`], { resultat: true })],
      [`Kontrolle: Rechne in zwei Paaren. Oben ${n[0]} · ${n[1]} = ${z12}, unten ${n[2]} · ${n[3]} = ${n[2] * n[3]}. Dann ${z12} · ${n[2] * n[3]} = ${N}.`, mitZeilen(() => zaehlen(k.fkt, n, 4), [`${z12} · ${n[2] * n[3]} = ${N}`])],
      [`Zusammenzählen gäbe nur ${su}. Das ist die Anzahl Felder im Kasten, nicht die Anzahl Wege hindurch. Ein Weg nimmt aus jeder Zeile ein Feld.`, () => B.morphKasten(k.fkt, k.loes, { weg: [0, 1, 0, 1] })],
    ]);
  },
  km23: (p: { k: number; z: number }) => {
    const k = KAST_REIHE[p.k], n = k.loes.map((z) => z.length), N = prod(n), r = n.filter((_, i) => i !== p.z), R = prod(r), x = n[p.z];
    return E([
      [gegGes(`${N} Kombinationen, drei Zeilen sind gefüllt`, `Anzahl Teillösungen in der Zeile «${k.fkt[p.z]}»`), zeile(roh('km23', p), p.z)],
      [`Zähle die drei bekannten Zeilen: ${r.join(', ')}. Die gesuchte Zeile heisst m_${p.z + 1}.`, () => zaehlen(k.fkt, n, 4, { x: p.z })],
      [`Die drei bekannten Zeilen geben zusammen ${eq(`${r.join(' · ')} = ${R}`)} Wege.`, mitZeilen(() => zaehlen(k.fkt, n, 4, { x: p.z }), [`${r.join(' · ')} = ${R}`])],
      [`Die leere Zeile vervielfacht diese ${R} Wege auf ${N}. Also gilt ${eq(`${R} · m_${p.z + 1} = ${N}`)}. Teile beide Seiten durch ${R}.`, mitZeilen(() => zaehlen(k.fkt, n, 4, { x: p.z }), [`${R} · m_${p.z + 1} = ${N}`])],
      [`${eq(`m_${p.z + 1} = ${N} : ${R} = ${v(String(x))}`)}. In der leeren Zeile stehen ${x} Teillösungen.`, mitZeilen(() => zaehlen(k.fkt, n, 4, { x: p.z, zahl: true }), [`m_${p.z + 1} = ${N} : ${R} = ${x}`], { resultat: true })],
      [`Kontrolle mit dem vollen Kasten: ${eq(`${n.join(' · ')} = ${N}`)}. Das stimmt mit der Angabe überein.`, mitZeilen(zeile(() => B.morphKasten(k.fkt, k.loes), p.z), [`${n.join(' · ')} = ${N}`])],
    ]);
  },
  km24: (p: { k: number; weg: number[]; z: number }) => {
    const k = KAST_REIHE[p.k], a = antwort('km24', p), q = frage('km24', p), fa = q.opts.find((_, i) => i !== q.a)!, bild = roh('km24', p);
    return E([
      [`Suche links in der Spalte die Teilfunktion «${k.fkt[p.z]}». Jede Zeile gehört zu genau einer Teilfunktion.`, spalteLinks(() => B.morphKasten(k.fkt, k.loes), 4)],
      ['Bleib in dieser Zeile und fahre nach rechts. Hier stehen alle Lösungen, die zur Wahl stehen.', zeile(() => B.morphKasten(k.fkt, k.loes), p.z)],
      ['Jetzt kommt die gestrichelte Linie dazu. In jeder Zeile geht sie durch ein orange umrandetes Feld.', zeile(bild, p.z)],
      [`In der Zeile «${k.fkt[p.z]}» ist es <b>${a}</b>.`, hebeFeld(zeile(bild, p.z), p.z, a)],
      [`«${fa}» steht in der gleichen Zeile, aber ohne Rahmen. Diese Variante benutzt es nicht. Eine andere Variante dürfte es wählen.`, () => karten('Ganze Variante', k.loes.map((z, i) => ({ k: z[p.weg[i]], t: k.fkt[i], mark: i === p.z })))],
    ]);
  },
  km25: (p: { i: number }) => {
    const [stand, tun, fa, nicht] = SCHRITT_G[p.i], a = antwort('km25', p);
    const liste = (bis: number, mark?: number): Bild => () => karten('Vorgehen', SCHRITT_K.map((k, i) => ({ k: i < bis || i === mark ? `${i + 1}. ${k}` : `${i + 1}. ?`, mark: i === mark })), 1);
    return E([
      [`${p.i ? `Schritt ${p.i} ist gemacht.` : 'Du fängst neu an.'} Stelle dir das Blatt vor: Was steht schon da, was fehlt noch?`, liste(p.i)],
      [stand, p.i ? kastenBau(p.i - 1) : () => karten('Leeres Blatt', [{ k: '?', t: 'Noch steht nichts fest.' }], 1)],
      [tun, kastenBau(p.i)],
      [`An ${p.i + 1}. Stelle kommt also: <b>${a}</b>.`, liste(5, p.i)],
      [`Warum nicht «${SCHRITT_K[fa]}»? ${nicht}`, statt(`${p.i + 1}. ${a}`, '', `${fa + 1}. ${SCHRITT_K[fa]}`, '')],
    ]);
  },
  km26: (p) => {
    const t = angabe('km26', p), [wort, grund, fa, nicht] = zu(KAT, t), a = antwort('km26', p), i = KATN.findIndex(([k]) => k === a);
    return E([
      ['Frage dich, was du nach dem Nachschlagen weisst: einen Wert, einen Ablauf oder mehrere Lösungen?', () => karten('Wo findest du das?', [{ k: t }], 1)],
      ['Jeder der drei Kataloge beantwortet eine andere Frage.', () => methode(4)],
      [`${wort} ${grund}`, () => karten('Das findest du dort', [{ k: t, t: KATN[i][1], mark: true }], 1)],
      [`Das steht im <b>${a}</b>.`, () => karten('Drei Kataloge', KATN.map(([k, q], j) => ({ k, t: q, mark: j === i })), 1)],
      [`Warum nicht ${KATN[fa][0]}? ${nicht}`, statt(a, KATN[i][1], KATN[fa][0], KATN[fa][1])],
    ]);
  },
  km27: (p: { a: number; v: number }) => {
    const g = B.GESTALT[p.a], [gleich, anders, fa, nicht] = GEST[g][p.v], bild = roh('km27', p);
    return E([
      ['Vergleiche die zwei Bilder wie bei einem Suchrätsel. Suche zuerst, was gleich geblieben ist.', bild],
      [`Gleich geblieben: ${gleich}`, () => karten('Fünf Merkmale abfragen', MERK.map(([k, t]) => ({ k, t })))],
      [`Anders ist: ${anders}`, kringel(bild, g, p.v)],
      [`Variiert wurde das Merkmal <b>${g}</b>.`, () => karten('Fünf Merkmale abfragen', MERK.map(([k, t], j) => ({ k, t, mark: j === p.a })))],
      [`Warum nicht ${fa}? ${nicht}`, dazu(mitZeilen(kringel(bild, g, p.v), [`${g} statt ${fa}`]), () => undefined)],
    ]);
  },
  km28: (p: { b: number; j: number }) => {
    const x = BOX[p.b], alle = [...x.ein, ...x.aus, ...x.rand], t = alle[p.j], r = p.j < x.ein.length ? 0 : p.j < x.ein.length + x.aus.length ? 1 : 2;
    const RO = ['Input', 'Output', 'Randbedingung'], OBEN = ['Der Pfeil liegt links und zeigt in den Kasten hinein.', 'Der Pfeil liegt rechts und zeigt aus dem Kasten heraus.', 'Der Pfeil kommt von unten, aus dem Bereich der Umwelt.'];
    const nicht = [['Output', 'Es ist schon da, bevor das System arbeitet. Ein Output entsteht erst durch das System.'], ['Input', 'Vor dem Start gibt es das noch nicht in dieser Form. Es ist ein Ergebnis.'], ['Input', 'Das System verarbeitet diese Angabe nicht. Es muss sie nur einhalten.']][r];
    return E([
      ['Suche das Fragezeichen. Auf welcher Seite steht es, und wohin zeigt der Pfeil?', roh('km28', p)],
      [OBEN[r], rolleBild(x, r, t)],
      [`Prüfe am Inhalt nach. ${WARUM_BB[t]}`, hebe(rolleBild(x, undefined), t)],
      [`Es ist also: <b>${RO[r]}</b>.`, hebe(rolleBild(x, r), t)],
      [`Warum nicht ${nicht[0]}? ${nicht[1]}`, statt(RO[r], ['geht hinein', 'kommt heraus', 'Vorgabe von aussen'][r], nicht[0], r === 0 ? 'kommt heraus' : 'geht hinein')],
    ]);
  },
  km29: (p: { b: number; j: number }) => {
    const x = BOX[p.b], t = [...x.ein, ...x.aus][p.j], a = antwort('km29', p), i = TYPT.findIndex(([k]) => k === a), [fa, nicht] = TYP_NICHT[a];
    return E([
      [`Suche «${t}» im Bild. Ob es hinein- oder herausfliesst, spielt hier keine Rolle. Gefragt ist nur die Art.`, hebe(roh('km29', p), t)],
      ['Drei Proben helfen: Kann ich es wägen? Treibt oder wärmt es etwas? Oder meldet es nur etwas?', () => karten('Drei Proben', TYPT.map(([k, q, farbe]) => ({ k, t: q, farbe })), 3)],
      [`${ART_BB[t]}`, () => karten(t, TYPT.map(([, q], j) => ({ k: q, ok: j === i })), 3)],
      [`«${t}» ist also: <b>${a}</b>.`, () => karten('Drei Proben', TYPT.map(([k, q], j) => ({ k, t: q, mark: j === i })), 3)],
      [`Warum nicht ${fa}? ${nicht}`, statt(a, TYPT[i][1], fa, TYPT.find(([k]) => k === fa)![1])],
    ]);
  },
};
