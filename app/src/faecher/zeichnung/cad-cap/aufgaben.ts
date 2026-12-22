// Kapitel «CAD-Systemtechnik und Arbeitsplanung (CAP)» (22.12.2026). Quelle: TopDesign (Swissmem, 5. Aufl. 2021) Kap. 11 und 12, S. 189–211.
// Eigene Worte, eigene Teile und Werte. Schnittwerte aus dem Tabellenbuch Metall S. 326, 337; Auftragszeit S. 302.
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { l, v } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import * as B from './bilder';

const TD = (s: string) => `TopDesign S. ${s}`;
export const ganz = (k: string, val: number, unit = 'mm'): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
const ord = (n: number) => [...Array(n)].map(() => mische(6));
/** Auswahl mit fester Reihenfolge der Antworten (z. B. Namen im Bild). */
export const fest = (k: string, opts: readonly string[], a: number, why: string | ((i: number) => string)): ChoiceAsk => ({
  kind: 'choice', k, opts: [...opts], a, why: opts.map((_, i) => (i === a ? undefined : typeof why === 'string' ? why : why(i))),
});

// ===================== CAD-System =====================
/** Beispiel, Zweig (Index in B.ZWEIGE), Grund */
const BEISPIEL: [string, number, string][] = [
  ['Prozessor', 0, 'Er rechnet und steckt im Computer selbst.'], ['Grafikkarte', 0, 'Sie steckt im Computer und berechnet das Bild.'], ['Festplatte', 0, 'Sie steckt im Computer und speichert die Daten.'],
  ['Drucker', 1, 'Er ist ein Gerät, das man an den Computer anschliesst.'], ['3D-Maus', 1, 'Sie ist ein Eingabegerät, das man anschliesst.'], ['Tastatur', 1, 'Sie ist ein Eingabegerät, das man anschliesst.'],
  ['Linux', 2, 'Es verwaltet den Rechner und startet die Programme.'], ['macOS', 2, 'Es verwaltet den Rechner und startet die Programme.'],
  ['SolidWorks', 3, 'Damit arbeitet die Fachperson: Es ist ein CAD-Programm.'], ['AutoCAD', 3, 'Damit arbeitet die Fachperson: Es ist ein CAD-Programm.'],
];
export const SYSTEME = ['CAD', 'CAP', 'CAM', 'CAQ', 'PPS'] as const;
const SYS_TUT = [
  'CAD: konstruieren, berechnen, Zeichnungen und Modelle erstellen.', 'CAP: Arbeit vorbereiten, Arbeitspläne und NC-Programme erstellen.',
  'CAM: fertigen mit NC-Maschinen und Robotern.', 'CAQ: Qualität planen, prüfen und auswerten.', 'PPS: Aufträge, Mengen und Termine planen und steuern.',
];
const ARBEIT: [string, number][] = [
  ['Lea ändert im Modell den Durchmesser eines Zapfens.', 0], ['Noah berechnet am Modell die Festigkeit eines Hebels.', 0],
  ['Mia legt fest, welche Maschine welchen Schritt ausführt.', 1], ['Jan schreibt den Arbeitsplan und das NC-Programm.', 1],
  ['Die Fräsmaschine fräst eine Tasche mit dem geladenen Programm.', 2], ['Ein Roboter setzt Rohteile in die Drehmaschine.', 2],
  ['Die Messwerte einer Serie werden gesammelt und ausgewertet.', 3], ['Ein System meldet: Der Durchmesser läuft aus der Toleranz.', 3],
  ['Ein Auftrag über 200 Stück bekommt Termin und Nummer.', 4], ['Aus der Stückliste wird der Bedarf an Schrauben berechnet.', 4],
];
const EB_WAS = [
  'Körperkanten: alle sichtbaren Kanten und Umrisse des Teils.', 'Mittellinie: die Achse des Drehteils.', 'Bemassung: Masslinien, Masshilfslinien und Masszahlen.',
  'Schraffur: die geschnittene Fläche.', 'Zeichnungsrahmen: Rand und Schriftfeld.',
];
const EB_FRAGE: [string, string, [string, string][]][] = [
  ['Du brauchst die Kontur für die Fräsmaschine. Was machst du?', 'nur die Ebene «Körperkanten» übergeben', [['nur die Ebene «Bemassung» übergeben', 'Masslinien und Zahlen sind keine Kontur. Die Maschine braucht die Kanten.'], ['alle fünf Ebenen zusammen übergeben', 'Dann gelten auch Masslinien und Rahmen als Kontur.'], ['nur die Ebene «Zeichnungsrahmen» übergeben', 'Der Rahmen gehört zum Blatt, nicht zum Teil.']]],
  ['Die Schnittfläche ist auf dem Bildschirm unruhig. Was blendest du aus?', 'die Ebene mit der Schraffur', [['die Ebene mit den Körperkanten', 'Dann ist das ganze Teil weg.'], ['die Ebene mit der Mittellinie', 'Die Mittellinie ist nur ein Strich auf der Achse.'], ['die Ebene mit dem Rahmen', 'Der Rahmen liegt aussen herum, nicht in der Schnittfläche.']]],
  ['Du setzt drei Einzelteile zu einer Gesamtzeichnung zusammen. Was lässt du bei den Einzelteilen weg?', 'Bemassung und Zeichnungsrahmen', [['Körperkanten und Mittellinien', 'Ohne Kanten sieht man die Teile nicht mehr.'], ['Körperkanten und Zeichnungsrahmen', 'Ohne Kanten sieht man die Teile nicht mehr.'], ['Mittellinien und Körperkanten', 'Beides braucht man auch in der Gesamtzeichnung.']]],
];

// ===================== Modelle =====================
export const MO: B.Modell[] = ['2D', 'draht', 'flaeche', 'volumen'];
export const MO_NAME = MO.map((m) => B.MODELLE[m]);
export const MO_WARUM = [
  '2D-Kantenmodell: einzelne Ansichten in einer Ebene, wie auf Papier.', '3D-Kantenmodell (Drahtmodell): nur Kanten, auch die verdeckten sind sichtbar.',
  '3D-Flächenmodell: Flächen verdecken die hinteren Kanten, innen ist das Modell leer.', '3D-Volumenmodell: Das System weiss, wo Material ist. Der Schnitt ist gefüllt.',
];
const MO_EIG = [
  'Eine Änderung muss in jeder Ansicht einzeln gemacht werden.', 'Es dient als Grundgeflecht und für die Bewegungsanalyse.',
  'Ein Schnitt ist möglich, aber ohne Schraffur.', 'Es enthält die vollständige Geometrie des Bauteils.',
];
/** Situation, Modell (Index in MO), Grund */
const LAGE: [string, number, string][] = [
  ['Jan ändert die Länge in der Vorderansicht. Die Draufsicht zeigt noch die alte Länge.', 0, 'Beim 2D-Kantenmodell hängen die Ansichten nicht zusammen.'],
  ['Das Programm zeigt den Würfel mit allen 12 Kanten, auch mit den hinteren.', 1, 'Beim Drahtmodell bleiben die verdeckten Kanten sichtbar.'],
  ['Mia will nur prüfen, wie sich ein Hebel bewegt. Ein Gerüst aus Linien reicht ihr.', 1, 'Das 3D-Kantenmodell nimmt man für die Bewegungsanalyse.'],
  ['Der Rumpf aus dünnem Blech wird abgewickelt. Material im Innern gibt es im Modell nicht.', 2, 'Flächenabwicklungen und Durchdringungskurven kann das 3D-Flächenmodell.'],
  ['Der Schnitt durch das Gehäuse zeigt nur die Umrisse. Schraffieren geht nicht.', 2, 'Das Flächenmodell kennt kein Material. Darum gibt es keine Schraffur.'],
  ['Aus 14 Einzelteilen entsteht eine Explosionszeichnung für die Montageanleitung.', 3, 'Zusammenstellungen und Explosionszeichnungen macht man aus Volumenmodellen.'],
  ['Der Schnitt durch das Gehäuse zeigt sofort, wo Material ist und wo Luft.', 3, 'Nur das Volumenmodell weiss, wo Material vorhanden ist.'],
];
const TOL: { B: [number, number, number]; N: [number, number, number]; H: [number, number, number] }[] = [
  { B: [60, 0, -0.1], N: [20, 0.1, 0], H: [40, 0.05, -0.05] }, { B: [80, -0.02, -0.06], N: [24, 0.2, 0], H: [45, 0.1, -0.1] },
  { B: [70, 0, -0.2], N: [25, 0.05, 0.01], H: [36, 0.1, -0.1] }, { B: [90, 0, -0.06], N: [30, 0.08, 0.02], H: [50, 0.2, -0.2] },
];
const ab = (x: number) => (x > 0 ? `+${fmt(x)}` : fmt(x).replace('-', '−'));
export const tolText = ([n, o, u]: number[]) => (o === -u ? `${n} ±${fmt(o)}` : `${n} ${ab(o)}/${ab(u)}`);
export const mitteTol = ([n, o, u]: number[]) => +(n + (o + u) / 2).toFixed(3);

// ===================== Arbeitsplanung =====================
/** Tätigkeit, Schritt (Index in B.ABLAUF) */
const PLAN_TUT: [string, number][] = [
  ['Masse, Oberflächen und Werkstoff aus der Teilzeichnung lesen', 0], ['nachsehen, welche Form das Teil hat', 0],
  ['Zugaben für die Bearbeitung festlegen', 1], ['Zugabe für das Einspannen dazurechnen', 1],
  ['Bezugsflächen auswählen', 2], ['Anreissverfahren wählen', 2],
  ['Schnittgeschwindigkeit und Drehzahl festlegen', 3], ['Umspannen und Werkzeugwechsel einplanen', 3], ['Spannmittel und Maschine wählen', 3],
  ['Messzeuge für das fertige Werkstück wählen', 4],
];
const PLAN_WAS = [
  'Analysieren: Masse, Form, Oberfläche und Werkstoff aus der Zeichnung entnehmen.', 'Rohteil: Rohmasse mit Zugaben für Bearbeitung und Einspannung.', 'Vorbereiten: Bezugsflächen und Anreissverfahren wählen.',
  'Fertigungsschritte: Maschinen, Werkzeuge, Schnittdaten, Reihenfolge, Umspannen.', 'Kontrolle: Messzeuge und Hilfsmittel für das fertige Werkstück.',
];
/** Richtiger Arbeitsplan der Lagerplatte: Schritt, Mittel. TB S. 347: Reibzugabe 0,2 mm bis ⌀20. */
const PLATTE: [string, string][] = [
  ['Rohmasse prüfen', 'Messschieber'], ['Aussenform fräsen', 'Schaftfräser'], ['Kanten entgraten', 'Feile'], ['Loch zentrieren', 'NC-Anbohrer'],
  ['Loch ⌀7,8 bohren', 'Spiralbohrer'], ['Loch ansenken', 'Kegelsenker'], ['Loch ⌀8 H7 reiben', 'Reibahle'], ['Loch prüfen', 'Grenzlehrdorn'],
];
/** Zwei vertauschte Schritte [früher, später] (richtige Nummern ab 0), Folge. */
const TAUSCH: { a: number; b: number; k: string; g: string }[] = [
  { a: 0, b: 1, k: 'Ein zu kleines Rohteil fällt erst nach dem Fräsen auf.', g: 'Zuerst die Rohmasse prüfen. Sonst arbeitet man vielleicht an einem zu kleinen Rohteil.' },
  { a: 3, b: 4, k: 'Der Bohrer verläuft, weil die Zentrierung noch fehlt.', g: 'Zentrieren kommt vor dem Bohren. Die Zentrierung führt die Bohrerspitze.' },
  { a: 4, b: 6, k: 'Die Reibahle findet noch kein vorgebohrtes Loch.', g: 'Reiben ist Feinbearbeitung. Zuerst mit Reibzugabe vorbohren (⌀7,8), dann reiben.' },
  { a: 6, b: 7, k: 'Das Loch wird geprüft, bevor es die H7-Grösse hat.', g: 'Prüfen kann man das Passmass erst nach dem Reiben.' },
];
export const planTausch = (i: number) => { const p = PLATTE.map((_, j) => j), { a, b } = TAUSCH[i]; [p[a], p[b]] = [p[b], p[a]]; return p; };
/** HSS-Schaftfräser beschichtet, Baustahl bis 500 N/mm², Schruppen (TB S. 337): v_c 70–75–80 m/min, f_z bei ⌀12 0,037, bei ⌀20 0,060 mm. */
const FRAES = [{ d: 12, fz: 0.037, n: [1300, 2000, 2800] }, { d: 20, fz: 0.06, n: [800, 1200, 1700] }];
export const vc = (d: number, n: number) => (Math.PI * d * n) / 1000;

export const AUFGABEN: Task[] = [
  // ---------- CAD-System und Arbeitstechniken ----------
  task({
    id: 'cc1', karte: 'system', stufe: 1, familie: 'begruenden', src: `${TD('191')}, eigene Beispiele`,
    title: 'Hardware oder Software?',
    gen: () => ({ z: mischen([0, 1, 2, 3]).slice(0, 3).map((i) => pick(BEISPIEL.map((_, j) => j).filter((j) => BEISPIEL[j][1] === i))) }),
    draw: () => B.systembaum(),
    text: () => 'Ein CAD-System besteht aus Hardware und Software. Ordne die drei Beispiele dem richtigen Kasten zu.',
    asks: (p) => p.z.map((x, n) => fest(`${'abc'[n]}) ${BEISPIEL[x][0]}`, B.ZWEIGE, BEISPIEL[x][1], BEISPIEL[x][2])),
    tipps: () => ['Kann man es anfassen? Dann ist es Hardware.', 'Hardware: Steckt es im Computer oder schliesst man es an?', 'Software: Verwaltet sie den Computer oder zeichnet man damit?'],
    loesung: (p) => p.z.map((x, n) => `${'abc'[n]}) ${BEISPIEL[x][0]}: ${B.ZWEIGE[BEISPIEL[x][1]]} (${BEISPIEL[x][1] < 2 ? 'Hardware' : 'Software'}). ${BEISPIEL[x][2]}`),
    loesungsbild: (p) => B.systembaum(B.ZWEIGE.map((_, i) => p.z.filter((x) => BEISPIEL[x][1] === i).map((x) => BEISPIEL[x][0]))),
  }),
  task({
    id: 'cc2', karte: 'system', stufe: 1, familie: 'bild', src: `${TD('192–193, 201')}, eigene Beispiele`,
    title: 'Wer macht was in der Produktion?',
    gen: () => { const m = mischen([0, 1, 2, 3, 4]); return { q: m[0], t: m.slice(0, 3).map((i) => pick(ARBEIT.map((_, j) => j).filter((j) => ARBEIT[j][1] === i))) }; },
    draw: (p) => B.verbund({ leer: SYSTEME[p.q] }),
    text: (p) => `Das Bild zeigt fünf Teilsysteme. Eines ist verdeckt. Es macht diese Arbeit: <b>${ARBEIT[p.t[0]][0]}</b>`,
    asks: (p) => p.t.map((x, n) => fest(n ? `${'abc'[n]}) ${ARBEIT[x][0]}` : 'a) Verdecktes Teilsystem', SYSTEME, ARBEIT[x][1], (i) => `Passt nicht. ${SYS_TUT[i]}`)),
    tipps: () => ['D steht für Design, P für Planning, M für Manufacturing, Q für Quality.', 'Frage dich: Wird konstruiert, geplant, gefertigt oder geprüft?', 'Aufträge, Mengen und Termine gehören zu PPS.'],
    loesung: (p) => p.t.map((x, n) => `${'abc'[n]}) ${SYS_TUT[ARBEIT[x][1]]}`),
    loesungsbild: () => B.verbund(),
  }),
  task({
    id: 'cc3', karte: 'system', stufe: 1, familie: 'bild', src: `${TD('196')}, eigenes Teil`,
    title: 'Nur eine Ebene ist eingeschaltet',
    gen: () => ({ e: rng(0, 4, 1), teil: pick([0, 1]) as 0 | 1, q: rng(0, EB_FRAGE.length - 1, 1), o: ord(1) }),
    draw: (p) => B.ebenen([p.e], p.teil),
    text: () => 'Die Zeichnung einer Buchse liegt auf fünf Ebenen (Layern). Im Bild ist nur <b>eine</b> Ebene eingeschaltet.',
    asks: (p) => [fest('a) Welche Ebene siehst du?', B.EBENEN, p.e, (i) => `Hier nicht zu sehen. ${EB_WAS[i]}`), wahl(`b) ${EB_FRAGE[p.q][0]}`, p.o[0], EB_FRAGE[p.q][1], EB_FRAGE[p.q][2])],
    tipps: () => ['Stell dir fünf durchsichtige Folien vor, die übereinander liegen.', 'Auf jeder Folie liegt nur eine Sorte: Kanten, Mittellinie, Masse, Schraffur oder Rahmen.', 'Für b) überlege: Was braucht der nächste Arbeitsschritt wirklich?'],
    loesung: (p) => [`a) ${EB_WAS[p.e]}`, `b) ${EB_FRAGE[p.q][1]}.`, 'Zusammen geben die fünf Ebenen die ganze Zeichnung.'],
    loesungsbild: (p) => B.ebenen([0, 1, 2, 3, 4], p.teil),
  }),
  task({
    id: 'cc4', karte: 'system', stufe: 2, familie: 'rechnen', src: `${TD('197')}, eigene Werte`,
    title: 'Variante aus der Grundform',
    gen: () => { const L1 = rng(20, 50, 5), L2 = rng(20, 40, 5), L3 = rng(15, 30, 5), D3 = rng(12, 20, 2), D2 = D3 + rng(8, 14, 2), D1 = D2 + rng(8, 16, 2), F = pick([1, 1.5, 2]); return { D1, D2, D3, L1, L2, L3, F }; },
    draw: () => B.bolzen(),
    text: (p) => `Im Katalog liegt die Grundform eines Bolzens. Du gibst nur die Masse ein, das System zeichnet die Variante.<br>geg.: D1 = ${p.D1}, D2 = ${p.D2}, D3 = ${p.D3}, L1 = ${p.L1}, L2 = ${p.L2}, F = ${fmt(p.F)} × 45° (alles in mm). Die Variante soll total ${l(`L = ${p.L1 + p.L2 + p.L3} mm`)} lang werden.<br>ges.: a) Eingabe für L3, b) ⌀ der Stirnfläche ganz rechts nach der Fase, c) Höhe des Absatzes zwischen D1 und D2`,
    asks: (p) => [ganz('a) L3', p.L3), { k: 'b) ⌀ der Stirnfläche', unit: 'mm', v: p.D3 - 2 * p.F, exakt: true }, ganz('c) Absatzhöhe', (p.D1 - p.D2) / 2)],
    fehler: (p) => [{ ask: 1, v: p.D3 - p.F, msg: 'Die Fase nimmt auf beiden Seiten etwas weg. Zieh 2 · F ab.' }, { ask: 2, v: p.D1 - p.D2, msg: 'Das ist der Unterschied der Durchmesser. Der Absatz ist halb so hoch.' }],
    tipps: () => ['L1, L2 und L3 liegen hintereinander. Zusammen geben sie die ganze Länge.', 'Bei 45° ist die Fase gleich breit wie hoch. Sie ist oben und unten.', 'Durchmesser zählen immer beide Seiten. Eine Seite ist die Hälfte.'],
    loesung: (p) => ['L3 = L − L1 − L2', `a) L3 = ${p.L1 + p.L2 + p.L3} − ${p.L1} − ${p.L2} = <b>${p.L3} mm</b>`, `b) d = D3 − 2 · F = ${p.D3} − 2 · ${fmt(p.F)} = <b>${fmt(p.D3 - 2 * p.F)} mm</b>`, `c) h = (D1 − D2) : 2 = (${p.D1} − ${p.D2}) : 2 = <b>${(p.D1 - p.D2) / 2} mm</b>`],
    loesungsbild: (p) => B.bolzen(p, { gesamt: `${p.L1 + p.L2 + p.L3}` }),
  }),
  task({
    id: 'cc5', karte: 'system', stufe: 3, familie: 'rechnen', src: `${TD('197')}, eigene Aufgabe`,
    title: 'Makro einfügen: Wo endet die Schraube?',
    gen: () => ({ x: rng(20, 30, 5), y: rng(20, 30, 5), w: pick([30, 45, 60]), l: rng(30, 45, 5), o: ord(1) }),
    draw: (p) => B.makro(p),
    text: (p) => `Du holst eine Schraube M10 × ${p.l} als Makro aus der Bibliothek. Das System legt den <b>Basispunkt</b> des Makros auf den <b>Einfügepunkt</b> E (${p.x} | ${p.y}) und dreht die Schraube um ${v(`${p.w}°`)}.<br>ges.: a) und b) Koordinaten vom Schraubenende, c) Was passiert, wenn der Basispunkt am Schraubenende statt unter dem Kopf liegt?`,
    asks: (p) => { const a = (p.w * Math.PI) / 180; return [
      { k: 'a) X', unit: 'mm', v: p.x + p.l * Math.cos(a), d: 1 }, { k: 'b) Y', unit: 'mm', v: p.y + p.l * Math.sin(a), d: 1 },
      wahl('c) Falscher Basispunkt', p.o[0], 'Das Schraubenende liegt auf E, der Kopf liegt zu weit unten links.', [
        ['Die Schraube liegt genau gleich, nur die Drehung ist umgekehrt.', 'Der Winkel bleibt gleich. Verschoben ist die ganze Schraube.'],
        ['Der Kopf liegt auf E, das Schraubenende liegt zu weit oben rechts.', 'So liegt die Schraube mit dem richtigen Basispunkt.'],
        ['Die Schraube wird kürzer, weil der Kopf nicht mehr mitzählt.', 'Der Basispunkt ändert nur die Lage, nie die Grösse.']]),
    ]; },
    fehler: (p) => { const a = (p.w * Math.PI) / 180, X = p.x + p.l * Math.cos(a), Y = p.y + p.l * Math.sin(a); return [
      ...(p.w === 45 ? [] : [{ ask: 0, v: p.x + p.l * Math.sin(a), msg: 'Der waagrechte Teil liegt am Winkel an: Nimm den Kosinus.' }, { ask: 1, v: p.y + p.l * Math.cos(a), msg: 'Der senkrechte Teil liegt dem Winkel gegenüber: Nimm den Sinus.' }].filter((f, i) => Math.abs(f.v - (i ? Y : X)) > 1.5)),
      { ask: 0, v: +(p.l * Math.cos(a)).toFixed(3), msg: 'Das ist nur der Weg ab E. Zähle die X-Koordinate von E dazu.' }]; },
    tipps: () => ['Die Länge der Schraube zählt ab der Auflage unter dem Kopf. Dort liegt auch der Basispunkt.', 'Zeichne ein rechtwinkliges Dreieck: Die Schraube ist die Hypotenuse.', 'Zum Schluss die Koordinaten von E dazuzählen.'],
    loesung: (p) => { const a = (p.w * Math.PI) / 180; return ['X = x_E + l · cos α', `a) X = ${p.x} + ${p.l} · cos ${p.w}° = <b>${fmt(p.x + p.l * Math.cos(a), 1)} mm</b>`, 'Y = y_E + l · sin α', `b) Y = ${p.y} + ${p.l} · sin ${p.w}° = <b>${fmt(p.y + p.l * Math.sin(a), 1)} mm</b>`, 'c) Das System legt immer den Basispunkt auf E. Liegt er am Schraubenende, kommt das Ende auf E.']; },
    loesungsbild: (p) => B.makro(p, true),
  }),

  // ---------- Modelle und Datentransfer ----------
  task({
    id: 'cc6', karte: 'modelle', stufe: 1, familie: 'bild', src: `${TD('199–200')}, eigener Körper`,
    title: 'Welches Rechnermodell ist das?',
    gen: () => ({ m: rng(0, 3, 1), o: ord(1) }),
    draw: (p) => B.modell(MO[p.m]),
    text: (p) => `Ein Klotz mit Stufe und Bohrung ist im Computer gespeichert.${p.m > 1 ? ' Das linke Ende ist weggeschnitten, damit du hineinsiehst.' : ''}`,
    asks: (p) => [
      fest('a) Modellart', MO_NAME, p.m, (i) => `So sieht es hier nicht aus. ${MO_WARUM[i]}`),
      wahl('b) Was gilt für dieses Modell?', p.o[0], MO_EIG[p.m], MO_EIG.map((e, i): [string, string] => [e, `Das gilt für das ${MO_NAME[i]}.`]).filter((_, i) => i !== p.m)),
    ],
    tipps: () => ['Flach oder räumlich?', 'Siehst du die hinteren Kanten? Dann ist nichts da, was sie verdeckt.', 'Schau die Schnittfläche an: Ist sie leer oder gefüllt?'],
    loesung: (p) => [`a) ${MO_WARUM[p.m]}`, `b) ${MO_EIG[p.m]}`],
  }),
  task({
    id: 'cc7', karte: 'modelle', stufe: 2, familie: 'waswaere', src: `${TD('199–200')}, eigene Beispiele`,
    title: 'Aus der Situation auf das Modell schliessen',
    gen: () => ({ s: mischen([0, 1, 2, 3]).slice(0, 3).map((i) => pick(LAGE.map((_, j) => j).filter((j) => LAGE[j][1] === i))) }),
    draw: () => B.modelle3(['draht', 'flaeche', 'volumen']),
    text: (p) => `Drei Lernende erzählen von ihrem CAD-Modell. Das Bild zeigt drei räumliche Modellarten. Welche Modellart passt zu jeder Situation? (Auch 2D ist möglich.)${p.s.map((x, n) => `<br><b>${'abc'[n]})</b> ${LAGE[x][0]}`).join('')}`,
    asks: (p) => p.s.map((x, n) => fest(`${'abc'[n]}) Modellart`, MO_NAME, LAGE[x][1], (i) => `Passt nicht. ${MO_WARUM[i]}`)),
    tipps: () => ['Hängen die Ansichten zusammen? Sonst ist es 2D.', 'Nur Linien: Kantenmodell. Dünne Haut: Flächenmodell. Volles Material: Volumenmodell.', 'Der Schnitt verrät es: ohne Schraffur kein Material.'],
    loesung: (p) => p.s.map((x, n) => `${'abc'[n]}) ${MO_NAME[LAGE[x][1]]}. ${LAGE[x][2]}`),
  }),
  task({
    id: 'cc8', karte: 'modelle', stufe: 2, familie: 'kette', src: `${TD('200')}, eigener Körper`,
    title: 'Volumen mit der Subtraktionsmethode',
    gen: () => ({ L: pick([60, 70, 80]), T: pick([30, 40]), H: pick([40, 50]), a: pick([30, 40]), c: pick([10, 20]), d: pick([16, 20]) }),
    draw: (p) => B.subtraktion(p),
    text: (p) => `Das System nimmt einen Quader und zieht zwei Körper ab: zuerst einen Zylinder ⌀${p.d}, dann einen kleinen Quader. Alle Masse in mm.<br>ges.: a) Volumen vom grossen Quader, b) Volumen vom fertigen Körper, c) Du baust denselben Körper mit der <b>Additionsmethode</b>: links ein Quader mit ${p.a} mm Länge, rechts ein zweiter. Wie lang wird der zweite?`,
    asks: (p) => { const V1 = (p.L * p.T * p.H) / 1000, V = V1 - (Math.PI * p.d ** 2 * (p.H - p.c)) / 4000 - (p.a * p.T * p.c) / 1000; return [{ k: 'a) V_1', unit: 'cm³', v: V1, exakt: true }, { k: 'b) V', unit: 'cm³', v: V, d: 1 }, ganz('c) Länge', p.L - p.a)]; },
    fehler: (p) => [{ ask: 1, v: (p.L * p.T * p.H - p.a * p.T * p.c) / 1000, msg: 'Die Bohrung fehlt noch. Zieh auch den Zylinder ab.' }],
    tipps: () => ['Rechne in cm³: 1 cm³ = 1000 mm³. Im Kopf geht es mit Zentimetern leichter.', 'Der Zylinder ist nur so hoch wie der Klotz an der tiefen Stelle.', 'Zusammen müssen die zwei Quader wieder die ganze Länge geben.'],
    loesung: (p) => { const V1 = (p.L * p.T * p.H) / 1000, V2 = (Math.PI * p.d ** 2 * (p.H - p.c)) / 4000, V3 = (p.a * p.T * p.c) / 1000; return ['V = V_1 − V_2 − V_3', `a) V_1 = ${p.L / 10} · ${p.T / 10} · ${p.H / 10} = <b>${fmt(V1)} cm³</b>`, `Zylinder: V_2 = π · ${fmt(p.d / 10)}² : 4 · ${(p.H - p.c) / 10} = ${fmt(V2, 2)} cm³`, `Kleiner Quader: V_3 = ${p.a / 10} · ${p.T / 10} · ${p.c / 10} = ${fmt(V3)} cm³`, `b) V = ${fmt(V1)} − ${fmt(V2, 2)} − ${fmt(V3)} = <b>${fmt(V1 - V2 - V3, 1)} cm³</b>`, `c) ${p.L} − ${p.a} = <b>${p.L - p.a} mm</b>. Beide Wege geben denselben Körper.`]; },
  }),
  task({
    id: 'cc9', karte: 'modelle', stufe: 3, familie: 'fehler', src: `${TD('200–201')}, eigene Aufgabe`,
    title: 'Die Bohrung geht nicht durch',
    gen: () => ({ f: rng(0, 1, 1), l: pick([50, 60]), t: pick([12, 15]), D: pick([30, 34]), h: pick([18, 25]), d: pick([12, 16]), o: ord(2) }),
    draw: (p) => B.zapfenplatte(p),
    text: (p) => `So soll das Teil aussehen: eine Platte (${l(`${p.t} mm`)} dick) mit einem Zapfen (${l(`${p.h} mm`)} hoch) und einer Bohrung ⌀${p.d} durch <b>beides</b>. Eine Lernende baut es so auf:<br>${p.f
      ? `1. Platte (+)<br>2. Zapfen auf die Platte (+)<br>3. Bohrung von oben, ${p.h} mm tief (−)`
      : '1. Platte (+)<br>2. Bohrung durch die Platte (−)<br>3. Zapfen als voller Zylinder auf die Platte (+)'}<br>Die Bohrung geht nicht durch das ganze Teil.`,
    asks: (p) => {
      const F: [string, string][] = [['Die Bohrung endet auf der Platte.', 'Dafür müsste sie von oben kommen und nur so tief sein wie der Zapfen.'], ['Die Bohrung endet unter dem Zapfen.', 'Dafür müsste der volle Zapfen erst nach der Bohrung dazukommen.']];
      const N: [string, string][] = [['Den Zapfen vor der Bohrung aufsetzen', 'Das ist hier schon so. Die Tiefe stimmt nicht.'], ['Die Bohrung bis unten durch führen', 'Die Bohrung geht schon ganz durch die Platte. Der volle Zapfen kommt aber erst danach.']];
      return [
        wahl('a) Was ist passiert?', p.o[0], F[p.f ? 0 : 1][0], [F[p.f ? 1 : 0], ['Die Bohrung fehlt im ganzen Teil.', 'Ein Stück der Bohrung ist da. Überlege, in welchem Teil.'], ['Die Bohrung hat zu viel Durchmesser.', 'Der Durchmesser stimmt. Es geht um Tiefe und Reihenfolge.']]),
        wahl('b) Was änderst du?', p.o[1], N[p.f ? 1 : 0][0], [N[p.f ? 0 : 1], ['Die Platte als letztes Teil anfügen', 'Dann wäre die Bohrung in der Platte wieder gefüllt.'], ['Den Zapfen mit Minus verknüpfen', 'Minus nimmt Material weg. Der Zapfen soll aber stehen.']]),
        ganz('c) Tiefe der Bohrung von oben', p.t + p.h),
      ];
    },
    fehler: (p) => [{ ask: 2, v: p.h, msg: 'So tief ist nur der Zapfen. Die Bohrung muss auch durch die Platte.' }],
    tipps: () => ['Das System arbeitet die Liste von oben nach unten ab.', 'Plus füllt Material auf, auch dort, wo vorher ein Loch war.', 'Eine Durchgangsbohrung muss durch Zapfen und Platte.'],
    loesung: (p) => [p.f ? `a) Die Bohrung ist nur ${p.h} mm tief. Sie endet auf der Platte.` : 'a) Der volle Zapfen kommt nach der Bohrung. Er deckt das Loch oben zu.', p.f ? 'b) Die Bohrung muss bis unten durch gehen.' : 'b) Zuerst Platte und Zapfen (+), dann die Bohrung (−).', 't = h_Zapfen + h_Platte', `c) t = ${p.h} + ${p.t} = <b>${p.h + p.t} mm</b>`],
    loesungsbild: (p) => B.zapfenSchnitt(p, p.f),
  }),
  task({
    id: 'cc10', karte: 'modelle', stufe: 2, familie: 'rechnen', src: `${TD('202')}, eigene Werte`,
    title: 'Kontur auf die Mitte der Toleranz legen',
    gen: () => ({ i: rng(0, TOL.length - 1, 1), o: ord(1) }),
    draw: (p) => { const t = TOL[p.i]; return B.kontur({ B: tolText(t.B), N: tolText(t.N), H: tolText(t.H) }); },
    text: () => 'Das CAD übergibt diese Kontur direkt an die CNC-Fräsmaschine. Mit welchen Massen zeichnest du sie, damit sie in der <b>Mitte der Toleranzwerte</b> liegt?<br>ges.: a) Breite, b) Nut, c) Höhe, d) Warum macht man das?',
    asks: (p) => { const t = TOL[p.i], z = (k: string, a: number[]): NumAsk => ({ k, unit: 'mm', v: mitteTol(a), exakt: true, d: Math.max(1, (String(mitteTol(a)).split('.')[1] ?? '').length) }); return [z('a) Breite', t.B), z('b) Nut', t.N), z('c) Höhe', t.H),
      wahl('d) Warum die Mitte?', p.o[0], 'Abweichungen sind nach beiden Seiten erlaubt.', [['Die Maschine kann nur die Mitte anfahren.', 'Sie fährt jedes Mass an, das programmiert ist.'], ['Der Fräser wird dadurch weniger abgenützt.', 'Der Verschleiss hängt nicht von der Lage der Kontur ab.'], ['Auf der Zeichnung stehen dann kürzere Zahlen.', 'Die Zahlen werden sogar länger, zum Beispiel 59,95.']])]; },
    fehler: (p) => { const t = TOL[p.i]; return [{ ask: 0, v: t.B[0], msg: 'Das Nennmass liegt am Rand oder ausserhalb der Toleranz. Nimm die Mitte.' }, { ask: 1, v: t.N[0], msg: 'Das Nennmass liegt am Rand oder ausserhalb der Toleranz. Nimm die Mitte.' }]; },
    tipps: () => ['Rechne Höchstmass und Mindestmass aus. Die Mitte liegt genau dazwischen.', 'Kürzer: die beiden Abmasse zusammenzählen, halbieren und zum Nennmass zählen.', 'Bei ± liegt die Mitte genau auf dem Nennmass.'],
    loesung: (p) => { const t = TOL[p.i], z = (n: string, a: number[]) => `${n}) ${tolText(a)}: Mitte = (${fmt(a[0] + a[1])} + ${fmt(a[0] + a[2])}) : 2 = <b>${fmt(mitteTol(a), Math.max(1, (String(mitteTol(a)).split('.')[1] ?? '').length))} mm</b>`; return ['M = (G_o + G_u) : 2', z('a', t.B), z('b', t.N), z('c', t.H), 'd) Die Maschine arbeitet nie ganz genau. Von der Mitte aus ist auf beiden Seiten gleich viel Platz.']; },
    loesungsbild: (p) => { const t = TOL[p.i], z = (a: number[]) => fmt(mitteTol(a)); return B.kontur({ B: z(t.B), N: z(t.N), H: z(t.H) }); },
  }),
  task({
    id: 'cc11', karte: 'modelle', stufe: 2, familie: 'fehler', src: `${TD('196, 202')}, eigene Aufgabe`,
    title: 'Der Laser schneidet die Masslinien mit',
    gen: () => ({ k: rng(6, 14, 1), m: rng(8, 20, 1), u: rng(2, 6, 1), r: pick([4, 9]), o: ord(2) }),
    draw: (p) => B.tabelle('Übergebene Datei «Deckblech»', [{ t: 'Ebene', w: 110 }, { t: 'Inhalt', w: 300, l: true }, { t: 'Elemente', w: 120 }], [['1', 'Kontur', `${p.k}`], ['2', 'Masslinien, Masshilfslinien', `${p.m}`], ['3', 'Mittellinien, Gewinde', `${p.u}`], ['4', 'Rahmen, Schriftfeld', `${p.r}`]]),
    text: () => 'Ein Deckblech wird mit dem Laser geschnitten. Die Maschine schneidet auch entlang der Masslinien und des Rahmens. Die Tabelle zeigt, was in der übergebenen Datei steckt.<br>ges.: a) Wie viele Elemente braucht der Laser? b) Wie viele sind zu viel? c) Was war der Fehler? d) Was ist beim Zeichnen die Voraussetzung, damit die Übergabe klappt?',
    asks: (p) => [
      ganz('a) nötig', p.k, 'Elemente'), ganz('b) zu viel', p.m + p.u + p.r, 'Elemente'),
      wahl('c) Fehler', p.o[0], 'Es wurden alle Ebenen übergeben statt nur die Kontur.', [['Es wurde ein 3D-Modell übergeben statt einer Zeichnung.', 'In der Tabelle stehen die Ebenen einer Zeichnung.'], ['Es wurde die Kontur auf eine eigene Ebene gelegt.', 'Genau das ist richtig. Es hilft beim Übergeben.'], ['Es wurde die Kontur in der Toleranzmitte gezeichnet.', 'Das ist richtig und hat mit den Masslinien nichts zu tun.']]),
      wahl('d) Voraussetzung', p.o[1], 'Die Kontur hat eine eigene Ebene.', [['Die Bemassung liegt über der Kontur.', 'Dann bekommt man die beiden nicht getrennt.'], ['Alle Linien haben die gleiche Farbe.', 'Die Farbe allein trennt nichts. Es braucht Ebenen.'], ['Der Rahmen gehört zur Kontur.', 'Der Rahmen gehört zum Blatt und auf eine andere Ebene.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.k + p.m + p.u + p.r, msg: 'Das sind alle Elemente. Der Laser soll aber nur die Kontur fahren.' }],
    tipps: () => ['Welche Linien gibt es am echten Blech, welche nur auf der Zeichnung?', 'Der Laser weiss nicht, was eine Masslinie ist. Er fährt alles ab.', 'Zähle alle Ebenen zusammen, die nicht zum Blech gehören.'],
    loesung: (p) => ['n_zuviel = n_2 + n_3 + n_4', `a) Nur Ebene 1: <b>${p.k} Elemente</b>`, `b) ${p.m} + ${p.u} + ${p.r} = <b>${p.m + p.u + p.r} Elemente</b> zu viel`, 'c) Alle Ebenen wurden übergeben. Richtig ist nur die Kontur.', 'd) Kontur auf eine eigene Ebene, alles andere auf andere Ebenen. Dazu müssen die Daten exakt und vollständig sein.'],
    loesungsbild: (p) => B.tabelle('Richtige Übergabe', [{ t: 'Ebene', w: 110 }, { t: 'Inhalt', w: 300, l: true }, { t: 'Elemente', w: 120 }], [['1', 'Kontur', `${p.k}`]], { hl: [0] }),
  }),

  // ---------- Arbeitsplanung ----------
  task({
    id: 'cc12', karte: 'cap', stufe: 1, familie: 'bild', src: TD('207'),
    title: 'Ablauf der Arbeitsplanung',
    gen: () => { const m = mischen([0, 1, 2, 3, 4]); const t = (i: number) => pick(PLAN_TUT.map((_, j) => j).filter((j) => PLAN_TUT[j][1] === i)); return { q: m[0], t: [t(m[1]), t(m[2])] }; },
    draw: (p) => B.ablauf(p.q),
    text: () => 'Vom Auftrag bis zur Fertigung plant die Arbeitsvorbereitung fünf Schritte. Ein Schritt ist verdeckt.',
    asks: (p) => [
      fest('a) Verdeckter Schritt', B.ABLAUF, p.q, 'Dieser Schritt steht schon im Bild.'),
      ...p.t.map((x, n) => fest(`${'bc'[n]}) ${PLAN_TUT[x][0]}`, B.ABLAUF, PLAN_TUT[x][1], (i) => `Passt nicht. ${PLAN_WAS[i]}`)),
    ],
    tipps: () => ['Lies den Ablauf von oben nach unten. Was fehlt dazwischen?', 'Zuerst Zeichnung lesen, dann Rohteil, dann Vorbereiten, dann Fertigen, dann Kontrollieren.', 'Schnittdaten und Werkzeuge gehören zu den Fertigungsschritten.'],
    loesung: (p) => [`a) ${B.ABLAUF[p.q]}. ${PLAN_WAS[p.q]}`, ...p.t.map((x, n) => `${'bc'[n]}) ${B.ABLAUF[PLAN_TUT[x][1]]}.`)],
    loesungsbild: () => B.ablauf(),
  }),
  task({
    id: 'cc13', karte: 'cap', stufe: 2, familie: 'fehler', src: `${TD('207–208')}, eigenes Teil; Tabellenbuch Metall S. 347`,
    title: 'Fehler im Arbeitsplan der Lagerplatte',
    gen: () => ({ i: rng(0, TAUSCH.length - 1, 1), o: ord(3) }),
    draw: (p) => B.tabelle('Arbeitsplan Lagerplatte, Fl 60 × 12 × 82', [{ t: 'Nr.', w: 60 }, { t: 'Arbeitsschritt', w: 300, l: true }, { t: 'Werkzeug, Prüfmittel', w: 250, l: true }], planTausch(p.i).map((x, j) => [`${j + 1}`, ...PLATTE[x]])),
    text: () => 'Die Lagerplatte bekommt eine Bohrung ⌀8 H7. Im Arbeitsplan sind <b>zwei Schritte vertauscht</b>.<br>ges.: a) Nummer vom Schritt, der zu früh kommt, b) Nummer vom Schritt, der zu spät kommt, c) Was geht schief?',
    asks: (p) => { const t = TAUSCH[p.i]; const nr = (k: string, r: number, w: number, o: number[]) => wahl(k, o, `Nr. ${r + 1}`, [[`Nr. ${w + 1}`, 'Fast: Dieser Schritt gehört zum Tausch. Gefragt ist der andere.'], ...PLATTE.map((_, j) => j).filter((j) => j !== r && j !== w).slice(-3).map((j): [string, string] => [`Nr. ${j + 1}`, 'Dieser Schritt steht am richtigen Platz. Prüfe, was vorher fertig sein muss.'])]);
      return [nr('a) zu früh', t.a, t.b, p.o[0]), nr('b) zu spät', t.b, t.a, p.o[1]), wahl('c) Folge', p.o[2], t.k, TAUSCH.filter((x) => x !== t).map((x): [string, string] => [x.k, `Schau die Reihenfolge nochmals an. ${x.g} Das stimmt hier.`]))]; },
    tipps: () => ['Frage bei jedem Schritt: Was muss vorher schon fertig sein?', 'Vor dem Bearbeiten: Rohmasse prüfen. Bei der Bohrung: vom Groben zum Feinen.', 'Das Passmass entsteht beim Reiben. Erst danach kann man es prüfen.'],
    loesung: (p) => { const t = TAUSCH[p.i]; return ['Richtige Reihenfolge der Bohrung: zentrieren, vorbohren, ansenken, reiben, prüfen.', `a) Zu früh: Nr. <b>${t.a + 1}</b> (${PLATTE[t.b][0]})`, `b) Zu spät: Nr. <b>${t.b + 1}</b> (${PLATTE[t.a][0]})`, `c) ${t.k} ${t.g}`]; },
    loesungsbild: (p) => B.tabelle('Arbeitsplan richtig', [{ t: 'Nr.', w: 60 }, { t: 'Arbeitsschritt', w: 300, l: true }, { t: 'Werkzeug, Prüfmittel', w: 250, l: true }], PLATTE.map((x, j) => [`${j + 1}`, ...x]), { hl: [TAUSCH[p.i].a, TAUSCH[p.i].b] }),
  }),
  task({
    id: 'cc14', karte: 'cap', stufe: 3, familie: 'umgekehrt', src: `${TD('207')}; Tabellenbuch Metall S. 337`,
    title: 'Einstellwerte im Arbeitsplan kontrollieren',
    gen: () => ({ w: rng(0, 1, 1), u: rng(0, 2, 1), o: ord(1) }),
    draw: (p) => { const f = FRAES[p.w], n = f.n[p.u]; return B.tabelle('Arbeitsplan, Schritt «Tasche fräsen»', [{ t: 'Angabe', w: 310, l: true }, { t: 'Wert', w: 290 }], [['HSS-Schaftfräser, beschichtet', `⌀${f.d}, z = 4`], ['Werkstoff', 'Baustahl, R_m ≤ 500 N/mm²'], ['Drehzahl n', `${n} 1/min`], ['Vorschubgeschw. v_f', `${Math.round(n * 4 * f.fz)} mm/min`]]); },
    text: () => 'Im Arbeitsplan stehen nur Drehzahl und Vorschubgeschwindigkeit. Du kontrollierst sie mit dem Tabellenbuch. Richtwert zum Schruppen: v_c = 70 … 80 m/min.<br>ges.: a) Schnittgeschwindigkeit v_c, b) Vorschub je Schneide f_z, c) Dein Urteil zur Drehzahl',
    asks: (p) => { const f = FRAES[p.w], n = f.n[p.u]; return [{ k: 'a) v_c', unit: 'm/min', v: vc(f.d, n), d: 1 }, { k: 'b) f_z', unit: 'mm', v: Math.round(n * 4 * f.fz) / (n * 4), d: 3, tol: 0.02 },
      fest('c) Drehzahl', ['zu klein', 'passt', 'zu gross'], p.u, `v_c = ${fmt(vc(f.d, n), 0)} m/min. Vergleiche mit 70 … 80 m/min.`)]; },
    fehler: (p) => { const f = FRAES[p.w], n = f.n[p.u]; return [{ ask: 0, v: +(Math.PI * f.d * n).toFixed(0), msg: 'Der Durchmesser ist in mm. Teile durch 1000, damit es Meter werden.' }, { ask: 1, v: +(Math.round(n * 4 * f.fz) / n).toFixed(4), msg: 'Das ist der Vorschub je Umdrehung. Der Fräser hat 4 Schneiden.' }]; },
    tipps: () => ['Es sind die gleichen Formeln wie sonst, nur rückwärts.', 'v_c = π · d · n. Achte auf mm und m.', 'v_f = n · z · f_z. Stelle nach f_z um.'],
    loesung: (p) => { const f = FRAES[p.w], n = f.n[p.u], vf = Math.round(n * 4 * f.fz); return ['v_c = π · d · n', `a) v_c = π · ${fmt(f.d / 1000)} m · ${n} 1/min = <b>${fmt(vc(f.d, n), 1)} m/min</b>`, 'f_z = v_f : (n · z)', `b) f_z = ${vf} : (${n} · 4) = <b>${fmt(vf / (n * 4), 3)} mm</b>`, `c) Der Richtwert ist 70 … 80 m/min. Die Drehzahl ${['ist <b>zu klein</b>. Der Fräser arbeitet zu langsam.', '<b>passt</b>.', 'ist <b>zu gross</b>. Der Fräser nützt sich schnell ab.'][p.u]}`]; },
  }),
  task({
    id: 'cc15', karte: 'cap', stufe: 3, familie: 'rechnen', src: 'Tabellenbuch Metall S. 302, eigene Werte; Arbeitsplan TopDesign S. 207',
    title: 'Auftragszeit: Lohnt sich die grosse Serie?',
    gen: () => ({ tr: rng(30, 60, 10), te: rng(3, 8, 1), m: pick([10, 20]), k: pick([5, 10]), o: ord(1) }),
    draw: (p) => B.zeitband(`t_r = ${p.tr} min`, `t_e`, p.m),
    text: (p) => `Ein Auftrag über ${p.m} Lagerplatten wird geplant. Die Maschine wird einmal gerüstet.<br>geg.: Rüstzeit t_r = ${p.tr} min, Zeit je Einheit t_e = ${p.te} min, Auftragsmenge m = ${p.m}<br>ges.: a) Ausführungszeit t_a, b) Auftragszeit T, c) Zeit pro Stück mit Rüsten, d) dieselbe Zeit bei ${p.m * p.k} Stück`,
    asks: (p) => [ganz('a) t_a', p.m * p.te, 'min'), ganz('b) T', p.tr + p.m * p.te, 'min'), { k: 'c) pro Stück', unit: 'min', v: p.te + p.tr / p.m, d: 2 }, { k: `d) bei ${p.m * p.k} Stück`, unit: 'min', v: p.te + p.tr / (p.m * p.k), d: 2 }],
    fehler: (p) => [{ ask: 1, v: p.m * (p.tr + p.te), msg: 'Gerüstet wird nur einmal, nicht für jedes Stück.' }, { ask: 2, v: p.te, msg: 'Hier fehlt der Anteil vom Rüsten.' }],
    tipps: () => ['Im Zeitband steht die Rüstzeit einmal, die Zeit je Einheit für jedes Stück.', 'Die ganze Auftragszeit durch die Stückzahl teilen.', 'Bei mehr Stück verteilt sich das Rüsten auf mehr Teile.'],
    loesung: (p) => { const T = p.tr + p.m * p.te, M = p.m * p.k; return ['T = t_r + m · t_e', `a) t_a = m · t_e = ${p.m} · ${p.te} = <b>${p.m * p.te} min</b>`, `b) T = ${p.tr} + ${p.m * p.te} = <b>${T} min</b>`, `c) T : m = ${T} : ${p.m} = <b>${fmt(T / p.m, 2)} min</b>`, `d) (${p.tr} + ${M} · ${p.te}) : ${M} = <b>${fmt((p.tr + M * p.te) / M, 2)} min</b>`, `Der Rüstanteil sinkt von ${fmt(p.tr / p.m, 2)} auf ${fmt(p.tr / M, 2)} min pro Stück. Kürzer als t_e wird es nie.`]; },
  }),
];
