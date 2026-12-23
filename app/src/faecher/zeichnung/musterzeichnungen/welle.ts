// Paket «Welle für Motor und Achse» (ids mzw1 …). Vorlage: Normen-Auszug 2022, Kap. 8. Eigene Motive, nichts 1:1.
// Referenz: K1109 (Welle für Motor, S. 529), K1099 (Kalanderachse, S. 562), Schneckenwelle S. 525 (Freistich als Einzelheit).
// Zahlenwerte: Passfeder TB S. 253, Sicherungsring TB S. 279, Freistich TB S. 93, Abmasse ISO 286-2 (TB S. 108–111).
import { task, type Begriff, type Formel, type Karte, type MassOrt, type NumAsk, type Task } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { fmt, mischen, pick } from '../../../core/zahl';
import { eq, l as len } from '../../../core/text';
import { z } from '../../../core/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { um } from '../passungen/aufgaben';
import * as B from './welle-bilder';

const S529 = 'nach NA 2022 S. 529 (eigene Zeichnung)', S562 = 'nach NA 2022 S. 562 (eigene Zeichnung)', S525 = 'nach NA 2022 S. 525 und 562 (eigene Zeichnung)';
const reihen = (n = 6) => [...Array(n)].map(() => mische(5));
const zahl = (k: string, v: number, d?: number): NumAsk => exaktNum({ k, unit: 'mm', v: +v.toFixed(3), ...(d !== undefined ? { d } : {}) });
const kom = B.komma;
type O = { o: number[][] };
type Fa = [string, string][];

export const WELLE_KARTE: Karte = { id: 'welle', title: 'Welle für Motor und Achse', ziel: 'Du liest eine komplette Wellenzeichnung: steigende Bemassung, Kegel, Nuten, Freistich, Bezüge und Lagersitze.' };
export const WELLE_FORMELN: Formel[] = [
  { name: 'Absatzlänge aus laufender Bemassung', f: eq(`${len('l')} = ${len('x_a')} ± ${len('x_i')}`), g: 'x_a äusserer, x_i innerer Wert ab dem Ursprung in mm. Gleiche Seite vom Ursprung: abziehen. Verschiedene Seiten: zusammenzählen.' },
  { name: 'Lage der Ringnut (Nennmass)', f: eq(`${len('a')} = ${len('B')} + ${len('s')}`), g: 'a von der Wellenschulter bis zur äusseren Nutwand, B Lagerbreite, s Ringdicke, alles in mm.' },
];
export const WELLE_BEGRIFFE: Begriff[] = [
  { wort: 'Laufende Bemassung', erkl: 'Alle Masse einer Richtung starten am gleichen Punkt und liegen auf einer Masslinie. Im Tabellenbuch heisst sie steigende Bemassung.', frage: 'Wie heisst die Masseintragung mit nur einer Masslinie und gemeinsamem Startpunkt?', merk: 'Jede Zahl zählt ab dem Kreis, nie ab dem letzten Pfeil.', falle: 'Der Abstand zweier Pfeile steht nicht da. Du musst ihn rechnen.' },
  { wort: 'Ursprungskreis', erkl: 'Kleiner Kreis auf der Masslinie. Er zeigt, wo die laufende Bemassung mit 0 beginnt.', frage: 'Welches Zeichen steht bei der laufenden Bemassung am Nullpunkt?', merk: 'Durchmesser etwa 0,8 × Schrifthöhe.' },
  { wort: 'Gemeinsamer Bezug', erkl: 'Zwei Elemente bilden zusammen einen einzigen Bezug, z. B. A-B: die gemeinsame Achse von zwei Lagersitzen.', frage: 'Wie heisst ein Eintrag wie A-B in einem einzigen Feld des Toleranzrahmens?', merk: 'Bindestrich in einem Feld = zusammen. Zwei Felder = Reihenfolge.' },
];

// ----------------------------------------------------------------- 1 Blatt
export const BER: Record<B.Bereich, [string, string]> = {
  ansicht: ['Hauptansicht mit Bemassung', 'Hier liegt die ganze Welle waagrecht, darunter die laufende Bemassung.'],
  nuten: ['Passfedernuten, einzeln gezeichnet', 'Die zwei Langlöcher sind die Nuten, von oben gesehen.'],
  einzel: ['Einzelheiten, vergrössert gezeichnet', 'Die drei kleinen Ausschnitte mit Bruchlinie zeigen Freistich, Einstich und Ringnut.'],
  angaben: ['Allgemeine Angaben zu Oberfläche und Kanten', 'Die Sinnbilder nahe beim Schriftfeld gelten für alle Flächen und Kanten ohne eigene Angabe.'],
  feld: ['Schriftfeld mit Werkstoff und Massstab', 'Die Tabelle unten rechts nennt Teil, Werkstoff, Massstab und Nummer.'],
};
const mzw1 = task<{ m: B.Bereich[]; i: number } & O>({
  id: 'mzw1', karte: 'welle', stufe: 1, familie: 'bild', src: S529, title: 'Das Blatt einer Welle überblicken',
  gen: () => ({ m: mischen(Object.keys(BER) as B.Bereich[]).slice(0, 3), i: pick([0, 1, 2]), o: reihen() }),
  draw: (p) => B.blattBild(B.WELLEN[p.i], p.m),
  text: () => 'Das Bild zeigt das Zeichnungsblatt einer Gebläsewelle als Skizze, ohne Schrift. Was steht in den Bereichen 1 bis 3? Und warum ist das Blatt so aufgebaut?',
  asks: (p) => [
    ...p.m.map((m, i) => wahl(`${'abc'[i]}) Bereich ${i + 1}`, p.o[i], BER[m][0], mischenFest(Object.keys(BER) as B.Bereich[], m).map((x) => [BER[x][0], BER[m][1]] as [string, string]))),
    wahl('d) Warum hat die Welle keine Seitenansicht?', p.o[4], 'Das ⌀-Zeichen zeigt schon, dass sie rund ist.', [
      ['Das ⌀-Zeichen zeigt schon, dass sie voll ist.', 'Voll oder hohl zeigt erst ein Schnitt. Das ⌀-Zeichen sagt nur: rund.'],
      ['Die Nuten zeigen schon, dass sie rund ist.', 'Nuten gibt es auch in eckigen Teilen. Rund sagt das ⌀-Zeichen.'],
      ['Die Mittellinie zeigt schon, dass sie voll ist.', 'Eine Mittellinie haben auch hohle und symmetrische Teile.'],
    ] as Fa),
  ],
  tipps: () => ['Schau zuerst, wo die grösste Zeichnung liegt und wo eine Tabelle ist.', 'Kleine Ausschnitte mit Freihandlinie sind vergrösserte Stellen.'],
  loesung: (p) => [...p.m.map((m, i) => `${i + 1}: ${BER[m][0]}. ${BER[m][1]}`), 'd) Das ⌀-Zeichen vor der Masszahl sagt: Der Querschnitt ist rund. Eine Seitenansicht zeigt nichts Neues.'],
});
/** drei andere Einträge, feste Reihenfolge (gemischt wird in wahl) */
function mischenFest<T>(alle: T[], ohne: T): T[] { return alle.filter((x) => x !== ohne).slice(0, 3); }

// ----------------------------------------------------------------- 2 Absätze und Funktion
export const FUNK: Partial<Record<B.Absatz, [string, string]>> = {
  g: ['Mutter aufschrauben und Nabe festziehen', 'M24×2 ist ein Feingewinde. Die Mutter zieht die Nabe auf den Kegel.'],
  k: ['Nabe zentrieren und spielfrei klemmen', 'Der Kegel 1:10 zentriert die Nabe und klemmt sie beim Anziehen.'],
  a: ['Innenring vom Wälzlager aufnehmen', '⌀45 m6 mit einer Schulter daneben: Das ist ein Lagersitz.'],
  b: ['Lager und Rad seitlich anschlagen lassen', 'Der Bund ⌀60 ist der grösste Absatz. Er hält links das Lager und rechts das Rad.'],
  r: ['Radnabe fest tragen und mitdrehen', '⌀50 s6 mit Passfedernut: Hier sitzt das Rad mit Übermass.'],
};
const mzw2 = task<{ m: B.Absatz[]; i: number } & O>({
  id: 'mzw2', karte: 'welle', stufe: 1, familie: 'begruenden', src: S529, title: 'Wozu dient welcher Absatz?',
  gen: () => ({ m: mischen(Object.keys(FUNK) as B.Absatz[]).slice(0, 3), i: pick([0, 1, 2]), o: reihen() }),
  draw: (p) => B.uebersicht(B.WELLEN[p.i], { laufend: false, marken: p.m }),
  text: () => 'Die Gebläsewelle trägt links eine Kupplungsnabe, in der Mitte ein Lüfterrad und zwei Wälzlager. Wozu dienen die Absätze 1 bis 3?',
  asks: (p) => p.m.map((m, i) => wahl(`${'abc'[i]}) Absatz ${i + 1}`, p.o[i], FUNK[m]![0], mischenFest(Object.keys(FUNK) as B.Absatz[], m).map((x) => [FUNK[x]![0], FUNK[m]![1]] as [string, string]))),
  tipps: () => ['Lies das Mass am Absatz: Gewinde, Toleranzklasse, Kasten?', 'Suche Nachbarn: Nut, Schulter, Ringnut. Sie verraten, was dort sitzt.'],
  loesung: (p) => p.m.map((m, i) => `${i + 1}: ${B.NAME[m]}. ${FUNK[m]![1]}`),
});

// ----------------------------------------------------------------- 3 Laufende Bemassung rechnen
const mzw3 = task<{ i: number }>({
  id: 'mzw3', karte: 'welle', stufe: 2, familie: 'rechnen', src: S529, title: 'Absatzlängen aus der steigenden Bemassung',
  gen: () => ({ i: pick([0, 1, 2]) }),
  draw: (p) => B.uebersicht(B.WELLEN[p.i], { gesamt: '(?)' }),
  text: () => 'Alle Längen starten am kleinen Kreis (Ursprung) auf der Masslinie. Bestimme:<br>a) Länge des Kegelsitzes, b) Länge des Radsitzes ⌀50 s6, c) Abstand vom linken Ende des Lagersitzes A (⌀45 m6) bis zum rechten Ende des Bunds ⌀60, d) Gesamtlänge.',
  asks: (p) => { const w = B.WELLEN[p.i]; return [zahl('a) Kegelsitz', w.k), zahl('b) Radsitz', w.r), zahl('c) Abstand', w.a + w.b), zahl('d) Gesamtlänge', B.gesamt(w))]; },
  fehler: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w); return [
    { ask: 0, v: v[1], msg: 'Das ist der Abstand vom Ursprung bis zum linken Ende des Kegels. Ziehe den Wert am rechten Ende ab.' },
    { ask: 1, v: v[6], msg: 'Dieser Wert zählt ab dem Ursprung. Ziehe die Breite des Bunds ab.' },
    { ask: 2, v: w.a - w.b, msg: 'Die beiden Werte liegen auf verschiedenen Seiten vom Ursprung. Zähle sie zusammen.' },
    { ask: 3, v: v[0] - v[8], msg: 'Links und rechts vom Ursprung: zusammenzählen, nicht abziehen.' },
  ].filter((f) => f.v > 0); },
  tipps: () => ['Suche zuerst den Kreis. Dort ist 0.', 'Gleiche Seite vom Ursprung: grosser Wert minus kleiner Wert.', 'Verschiedene Seiten: beide Werte zusammenzählen.'],
  loesung: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w); return [
    'Gleiche Seite: l = x_a − x_i', 'Verschiedene Seiten: l = x_a + x_i',
    `a) ${v[1]} mm − ${v[2]} mm = ${w.k} mm`, `b) ${v[6]} mm − ${v[5]} mm = ${w.r} mm`, `c) ${v[3]} mm + ${v[5]} mm = ${w.a + w.b} mm`, `d) ${v[0]} mm + ${v[8]} mm = ${B.gesamt(w)} mm. Auf dem Blatt steht sie in Klammern, weil sie nur ein Hilfsmass ist.`,
    'Im Normen-Auszug stehen die Werte links vom Ursprung ohne Vorzeichen. Nach Tabellenbuch bekommen sie ein Minus. Der Normen-Auszug geht vor.',
  ]; },
});

// ----------------------------------------------------------------- 4 Laufende Werte setzen
const mzw4 = task<{ i: number; st: number[] }>({
  id: 'mzw4', karte: 'welle', stufe: 2, familie: 'umgekehrt', src: S529, title: 'Steigende Bemassung selbst eintragen',
  gen: () => ({ i: pick([0, 1, 2]), st: pick([[1, 2, 6, 8], [0, 2, 5, 7], [1, 3, 6, 7]]) }),
  text: (p) => { const w = B.WELLEN[p.i]; return `Die Absätze sind von links nach rechts ${B.ABSATZ.map((k) => w[k]).join(' – ')} mm lang. Setze die Werte an die Pfeile. Der Kreis ist der Ursprung. <b>Ein Wert ist überflüssig.</b> Lass ihn weg.`; },
  asks: (p) => {
    const w = B.WELLEN[p.i], v = B.laufend(w);
    const orte: MassOrt[] = [0, 1, 2, 3, 5, 6, 7, 8].map((i) => { const [x, y] = B.laufOrt(w, i); return {
      id: `s${i}`, tipp: [x, y + 28] as [number, number], lage: { art: 'frei' as const, x, y: y + 28, zeichne: (s: SVGSVGElement, t: string) => B.laufZahl(s, x, y, t, i === 2) },
      msg: `Dieser Pfeil liegt ${v[i]} mm vom Ursprung entfernt.`,
    }; });
    // Falle: Absatzlänge, die nicht zugleich ein laufender Wert ist
    const falle = p.st.includes(6) ? w.r : w.k;
    return [{ kind: 'masse' as const, k: 'Werte setzen', orte, basis: () => B.uebersicht(w, { zahl: () => null, dm: false, gesamt: `(${B.gesamt(w)})` }),
      masse: [...p.st.map((i) => ({ id: `m${i}`, label: String(v[i]), richtig: [0, 1, 2, 3, 5, 6, 7, 8].filter((j) => v[j] === v[i]).map((j) => `s${j}`), warum: `Abstand vom Ursprung: ${kette(w, i)} = ${v[i]} mm.` })),
        { id: 'zuviel', label: String(falle), richtig: [], warum: `${falle} ist nur die Länge eines Absatzes. An der laufenden Bemassung stehen Abstände vom Ursprung.` }].sort((a, b) => Number(a.label) - Number(b.label)) }];
  },
  tipps: () => ['Der Ursprung liegt an der linken Planfläche des Bunds, zwischen dem vierten und fünften Absatz.', 'Zähle vom Kreis aus nach links und nach rechts die Absatzlängen zusammen.'],
  loesung: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w); return p.st.map((i) => `Station ${i + 1} von links (${i < 4 ? 'links' : 'rechts'} vom Ursprung): ${kette(w, i)} = ${v[i]} mm`); },
});
/** Summe der Absätze vom Ursprung bis Station i als Text. */
export const kette = (w: B.W, i: number) => (i < 4 ? B.ABSATZ.slice(i, 4).reverse() : B.ABSATZ.slice(4, i)).map((k) => w[k]).join(' + ');

// ----------------------------------------------------------------- 5 Kegel (Prüfungsstil)
const mzw5 = task<{ i: number } & O>({
  id: 'mzw5', karte: 'welle', stufe: 3, familie: 'kette', src: S529, title: 'Kegelsitz 1:10 lesen und nachrechnen',
  gen: () => ({ i: pick([0, 1, 2]), o: reihen() }),
  draw: (p) => B.kegelBild(B.WELLEN[p.i]),
  text: () => 'Ausschnitt mit dem Kegelsitz. Der Ursprung der laufenden Bemassung liegt weiter rechts am Bund. Bezug C ist die Planfläche des Bunds beim Ursprung.<br>ges.: a) Kegellänge L, b) kleiner Durchmesser d, c) halber Kegelwinkel α/2 in Grad (2 Stellen), d) Bedeutung der Kästen, e) Bedeutung der Klammer.',
  asks: (p) => { const w = B.WELLEN[p.i]; return [
    zahl('a) L', w.k), zahl('b) d', B.kegelKlein(40, w.k), 1), { k: 'c) α/2', unit: '°', v: +B.halberWinkel().toFixed(2), d: 2, tol: 0.003 },
    wahl('d) Warum stehen 1:10 und ⌀40 im Kasten?', p.o[0], 'Theoretisch genau, die Toleranz steht im Rahmen', [
      ['Theoretisch genau, die Toleranz ist hier null', 'Null gibt es nicht. Der Toleranzrahmen mit Flächenprofil 0,05 begrenzt die Abweichung.'],
      ['Besonders wichtig, die Prüfung ist hier Pflicht', 'Prüfmasse stehen in einem Rahmen mit runden Enden. Ein Kasten heisst theoretisch genau.'],
      ['Nur zur Hilfe, die Toleranz ist hier unwichtig', 'Hilfsmasse stehen in Klammern, nicht im Kasten.'],
    ]),
    wahl('e) Warum steht der kleine Durchmesser in Klammern?', p.o[1], 'Er folgt schon aus ⌀40, 1:10 und der Länge.', [
      ['Er gilt schon nach der Allgemeintoleranz m.', 'Für Hilfsmasse gelten keine Allgemeintoleranzen.'],
      ['Er entsteht erst nach dem Fräsen der Nut.', 'Die Nut ändert den Durchmesser am Kegelende nicht.'],
      ['Er wird erst mit der Nabe zusammen gemessen.', 'Die Klammer sagt nichts über das Messen mit der Nabe. Sie bezeichnet ein Hilfsmass.'],
    ]),
  ]; },
  fehler: (p) => { const w = B.WELLEN[p.i]; return [
    { ask: 0, v: B.laufend(w)[1], msg: 'Das ist der Abstand vom Ursprung. L ist die Differenz der Werte an beiden Kegelenden.' },
    { ask: 1, v: 40 - w.k / 5, msg: '1:10 gilt für den Durchmesser, nicht für jede Seite. Ziehe L : 10 nur einmal ab.' },
    { ask: 1, v: 40 - w.k / 20, msg: 'L : 20 ist die Abnahme auf einer Seite. Der Durchmesser nimmt um L : 10 ab.' },
    { ask: 2, v: 5.71, msg: 'tan(α/2) = C : 2. Du hast mit C statt mit C : 2 gerechnet.' },
  ]; },
  tipps: () => ['Länge: Differenz der zwei laufenden Werte.', '1:10 heisst: Auf 10 mm Länge nimmt der Durchmesser um 1 mm ab.', 'Auf jeder Seite ist es halb so viel: tan(α/2) = 1 : 20.'],
  loesung: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w), d = B.kegelKlein(40, w.k); return [
    'd = D − C · L', 'tan(α/2) = C : 2',
    `a) L = ${v[1]} mm − ${v[2]} mm = ${w.k} mm`, `b) d = 40 mm − ${w.k} mm : 10 = ${kom(d)} mm`, `c) tan(α/2) = 1 : 20 = 0,05 → α/2 = ${fmt(B.halberWinkel(), 2)}° (2°51′45″)`,
    'd) Kasten: theoretisch genaues Mass. Wie weit der Mantel abweichen darf, sagt das Flächenprofil 0,05 zu A-B und C.', 'e) Klammer: Hilfsmass. Es ist schon durch die anderen Masse bestimmt.',
  ]; },
});

// ----------------------------------------------------------------- 6 Zentrierungen
const mzw6 = task<O>({
  id: 'mzw6', karte: 'welle', stufe: 2, familie: 'bild', src: S529, title: 'Zentrierung mit Gewinde im Teilschnitt',
  gen: () => ({ o: reihen() }),
  draw: () => B.zentrierBild(),
  text: () => 'Am linken Wellenende steht nur eine Hinweislinie mit «ISO 6411-A 4/8,5». Am rechten Ende ist die Zentrierung gezeichnet und voll bemasst (Bild).',
  asks: (p) => [
    wahl('a) Warum ist sie rechts ganz bemasst?', p.o[0], 'Sie hat eigene Masse und ein Gewinde.', [
      ['Sie muss am fertigen Teil weg sein.', 'Dafür gibt es ein eigenes Zeichen: Winkel mit Querstrich. Hier wird M12 später gebraucht.'],
      ['Sie wird erst nach dem Drehen gebohrt.', 'Die Zentrierung braucht man schon beim Drehen.'],
      ['Sie liegt im Schnitt und nicht aussen.', 'Der Schnitt ist nur die Folge. Entscheidend ist: keine genormte Form nach ISO 6411.'],
    ]),
    zahl('b) Tiefe des 60°-Kegels', +B.kegelTiefe(B.ZEN.D, B.ZEN.d).toFixed(2), 2),
    zahl('c) Kernloch tiefer als Gewinde (Nennmass)', B.ZEN.kern - B.ZEN.gew),
    wahl('d) Warum nur ein Teilschnitt?', p.o[1], 'Volle Wellen schneidet man nicht längs.', [
      ['Volle Wellen schneidet man nicht quer.', 'Quer darf man schneiden, z. B. durch eine Passfedernut.'],
      ['Gehärtete Wellen schneidet man nie auf.', 'Der Schnitt ist nur gedacht. Mit Härten hat das nichts zu tun.'],
      ['Lange Wellen kürzt man nur mit Bruch.', 'Eine Bruchlinie kürzt lange Teile. Hier zeigt sie den Rand des Teilschnitts.'],
    ]),
  ].map((a) => ('v' in a && a.k.startsWith('b') ? { ...a, exakt: undefined, tol: 0.012 } as NumAsk : a)),
  fehler: () => [
    { ask: 1, v: 8.66, msg: 'Der Durchmesser nimmt auf beiden Seiten ab. Rechne pro Seite mit der halben Differenz.' },
    { ask: 1, v: 1.44, msg: 'Teile durch tan 30°, nicht malnehmen.' },
    { ask: 2, v: 21, msg: 'Die 8 mm gehören nicht dazu. Alle Tiefen zählen ab der Stirnfläche.' },
  ],
  tipps: () => ['60° ist der ganze Winkel. Zur Achse sind es 30°.', 'Pro Seite: halbe Differenz der Durchmesser ⌀18 und ⌀13.', 'Tiefe = halbe Differenz : tan 30°.'],
  loesung: () => ['t = (D − d) : (2 · tan(α : 2))', 'a) ISO 6411 kennt nur die genormten Formen R, A und B. Diese Zentrierung ist ein Funktionselement mit Gewinde, also braucht sie alle Masse.', 'b) t = (18 mm − 13 mm) : (2 · tan 30°) = 4,33 mm', 'c) 29 mm − 20 mm = 9 mm. Der Gewindebohrer braucht Auslauf (Tabellenbuch: bei M12 mindestens 8,3 mm).', 'd) Wellen zeichnet man längs ungeschnitten. Die Bohrung zeigt man mit einem Teilschnitt.'],
});

// ----------------------------------------------------------------- 7 Passfedernut
const NB = { b: 14, h: 9, t1: 5.5, H9: 43 }; // ⌀50: TB S. 253; H9 und h9 bei 10–18: 43 µm
export const NUTD = NB;
const mzw7 = task<{ l: number } & O>({
  id: 'mzw7', karte: 'welle', stufe: 3, familie: 'kette', src: S529, title: 'Herausgezeichnete Passfedernut prüfen',
  gen: () => ({ l: pick([36, 45]), o: reihen() }),
  draw: (p) => B.nutBild(p.l),
  text: () => 'Die Nut im Radsitz ⌀50 ist oben einzeln herausgezeichnet. In ihr liegt eine Passfeder DIN 6885 Form A, Breite 14 h9 (Abmasse 0 / −43 µm). Für 14 H9 gilt: +43 / 0 µm.<br>ges.: a) grösste Nuttiefe, b) Restmass bei Nenntiefe (Nutgrund bis Gegenseite), c) tragende Länge der Passfeder, d) Höchstspiel und e) Bedeutung für die Passfeder.',
  asks: (p) => [
    zahl('a) grösste Nuttiefe', NB.t1 + 0.2, 1), zahl('b) Restmass', 50 - NB.t1, 1), zahl('c) l_tr', p.l - NB.b), um('d) Höchstspiel', 2 * NB.H9),
    wahl('e) Was heisst H9 statt P9 für die Feder?', p.o[0], 'Sie lässt sich leicht einlegen und hat Spiel.', [
      ['Sie lässt sich nur einpressen und sitzt fest.', 'Fest wäre P9. H9 liegt über dem Nennmass, die Feder h9 darunter.'],
      ['Sie lässt sich leicht einlegen und sitzt fest.', 'Mindestspiel 0, Höchstspiel 86 µm: Fest sitzt sie nicht.'],
      ['Sie lässt sich nur einpressen und hat Spiel.', 'Was Spiel hat, muss man nicht einpressen.'],
    ]),
    wahl('f) Was fordert der Toleranzrahmen?', p.o[1], 'Die Nut liegt mittig zur Lagerachse.', [
      ['Die Nut liegt parallel zur Lagerachse.', 'Parallelität hätte zwei schräge Striche. Hier sind es drei waagrechte Striche: Symmetrie.'],
      ['Die Nut liegt mittig zum Radsitz ⌀50.', 'Der Bezug ist A-B, die gemeinsame Achse der Lagersitze.'],
      ['Die Nut liegt mittig zur Länge des Rads.', 'Die Lage in der Länge bestimmt das Mass 14 ab dem Bund.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: 5.5, msg: 'Das ist die kleinste Tiefe. Rechne das obere Abmass dazu.' },
    { ask: 1, v: 39, msg: 'Die Nut ist nur auf einer Seite. Ziehe die Tiefe einmal ab.' },
    { ask: 2, v: p.l, msg: 'Form A hat runde Enden. Dort trägt die Feder nicht. Ziehe die Breite ab.' },
    { ask: 3, v: 43, msg: 'Höchstspiel = grösste Nut minus kleinste Feder. Beide Toleranzen zählen.' },
  ],
  tipps: () => ['h = Nuttiefe. Die Zahlen daneben sind die Abmasse.', 'Form A: beide Enden sind Halbkreise mit Radius b/2.', 'Höchstspiel: grösste Nut minus kleinste Feder.'],
  loesung: (p) => ['l_tr = l − b', `a) 5,5 mm + 0,2 mm = 5,7 mm`, `b) 50 mm − 5,5 mm = 44,5 mm`, `c) l_tr = ${p.l} mm − 14 mm = ${p.l - 14} mm (mit der Nutlänge gleich Federlänge)`, 'd) +43 µm − (−43 µm) = 86 µm', 'e) Das Mindestspiel ist 0. Die Feder geht leicht hinein. P9 sitzt fest und ist bei wechselnder Drehrichtung besser.', 'f) Symmetrie 0,05 zu A-B: Die Mittelebene der Nut liegt mittig zur gemeinsamen Achse der Lagersitze.'],
});

// ----------------------------------------------------------------- 8 Koaxialität
const mzw8 = task<{ i: number } & O>({
  id: 'mzw8', karte: 'welle', stufe: 2, familie: 'umgekehrt', src: S529, title: 'Koaxialität am Radsitz eintragen',
  gen: () => ({ i: pick([0, 1, 2]), o: reihen() }),
  draw: (p) => B.gpsBild(B.WELLEN[p.i], { koax: 'frage' }),
  loesungsbild: (p) => B.gpsBild(B.WELLEN[p.i], { koax: 'ganz', rahmen: 'koax' }),
  text: () => 'Der Radsitz ⌀50 s6 soll genau in der Achse der beiden Lager liegen: Seine Achse muss in einem <b>Zylinder mit 0,03 mm Durchmesser</b> um die gemeinsame Achse der Lagersitze A und B bleiben. Fülle den Toleranzrahmen aus.',
  asks: (p) => [
    { kind: 'rahmen' as const, k: 'a) Toleranzrahmen', soll: [z('koaxialitaet', '0,03', ['A-B'], { zone: '⌀' })] },
    { k: 'b) grösster Versatz der Achse', unit: 'mm', v: 0.015, d: 3, exakt: true },
    wahl('c) Warum sind beide Lagersitze zusammen der Bezug?', p.o[0], 'Die Welle dreht im Betrieb um diese Achse.', [
      ['Die Welle hat dort ihre grössten Durchmesser.', 'Der grösste Durchmesser ist der Bund. Entscheidend ist, wo die Welle gelagert ist.'],
      ['Die Welle wird dort beim Drehen eingespannt.', 'Gespannt wird sie zwischen den Spitzen. Der Bezug richtet sich nach der Funktion.'],
      ['Die Welle hat dort ihre feinste Oberfläche.', 'Die Oberfläche bestimmt den Bezug nicht.'],
    ]),
  ],
  fehler: () => [{ ask: 1, v: 0.03, msg: '0,03 ist der Durchmesser des Zylinders. Der Versatz ist höchstens der Radius.' }],
  tipps: () => ['Gleiche Achse: zwei Kreise ineinander.', 'Zylinder als Toleranzzone: ⌀ vor dem Wert.', 'Ein gemeinsamer Bezug steht mit Bindestrich in einem Feld.'],
  loesung: () => ['e_max = t : 2', 'a) Koaxialität | ⌀0,03 | A-B. Der Pfeil steht in Verlängerung der Masslinie, also ist die Achse gemeint.', 'b) e_max = 0,03 mm : 2 = 0,015 mm', 'c) Funktion bestimmt den Bezug: Die Lager führen die Welle. Darum gilt ihre gemeinsame Achse.'],
});

// ----------------------------------------------------------------- 9 Gesamtlauf
/** Messreihen in µm: je Stelle [kleinster, grösster] Zeigerwert. */
export const REIHEN: [number, number][][] = [
  [[-12, 14], [2, 30], [18, 44]], [[-10, 12], [-4, 20], [6, 32]], [[-20, 8], [-6, 22], [4, 36]], [[-15, 9], [-8, 18], [0, 27]],
];
export const lauf = (r: [number, number][]) => ({ einfach: Math.max(...r.map(([a, b]) => b - a)), gesamt: Math.max(...r.map((x) => x[1])) - Math.min(...r.map((x) => x[0])) });
const mzw9 = task<{ i: number; r: number } & O>({
  id: 'mzw9', karte: 'welle', stufe: 3, familie: 'rechnen', src: S529, title: 'Gesamtlauf am Dichtsitz auswerten',
  gen: () => ({ i: pick([0, 1, 2]), r: pick([0, 1, 2, 3]), o: reihen() }),
  draw: (p) => B.gpsBild(B.WELLEN[p.i], { gesamtlauf: true }),
  text: (p) => `Die Welle liegt mit A und B in zwei Prismen. Am Dichtsitz ⌀48 misst man an drei Stellen bei je einer Umdrehung. Die Messuhr wird dazwischen <b>nicht</b> neu auf 0 gestellt.<br>${B.REIHE_TEXT(REIHEN[p.r])}<br>ges.: a) grösster einfacher Lauf, b) Gesamtlauf, c) Urteil.`,
  asks: (p) => { const L = lauf(REIHEN[p.r]), gut = L.gesamt <= 50; return [
    um('a) einfacher Lauf', L.einfach), um('b) Gesamtlauf', L.gesamt),
    wahl('c) Urteil zum Toleranzrahmen', p.o[0], gut ? 'gut, Gesamtlauf höchstens 50 µm' : 'nicht gut, Gesamtlauf über 50 µm', [
      [gut ? 'nicht gut, Gesamtlauf über 50 µm' : 'gut, Gesamtlauf höchstens 50 µm', `Der Gesamtlauf ist ${L.gesamt} µm, erlaubt sind 50 µm.`],
      ['gut, einfacher Lauf höchstens 50 µm', 'Der Rahmen hat einen Doppelpfeil. Es zählt der Gesamtlauf, nicht der einfache Lauf.'],
    ]),
    wahl('d) Welche Flächen betrifft der Rahmen?', p.o[1], 'Bund ⌀60 und Dichtsitz ⌀48', [
      ['Radsitz ⌀50 und Dichtsitz ⌀48', 'Folge der Hinweislinie links: Der Pfeil endet am Bund ⌀60.'],
      ['Lagersitz ⌀45 und Lagersitz ⌀40', 'Das sind die Bezüge A und B. Die Pfeile enden an anderen Flächen.'],
      ['Bund ⌀60 und Lagersitz ⌀40', 'Folge der Hinweislinie rechts: Der Pfeil endet am Dichtsitz ⌀48.'],
    ]),
  ]; },
  fehler: (p) => { const L = lauf(REIHEN[p.r]); return [
    { ask: 0, v: L.gesamt, msg: 'Das ist der Unterschied über alle Stellen. Der einfache Lauf gilt pro Stelle.' },
    { ask: 1, v: L.einfach, msg: 'Das ist nur eine Stelle. Der Gesamtlauf vergleicht den grössten und den kleinsten Wert aller Stellen.' },
  ]; },
  tipps: () => ['Einfacher Lauf: für jede Stelle grösster minus kleinster Wert.', 'Gesamtlauf: grösster Wert von allen minus kleinster Wert von allen.', '0,05 mm = 50 µm.'],
  loesung: (p) => { const r = REIHEN[p.r], L = lauf(r), n = (x: number) => (x < 0 ? `(−${-x})` : String(x)); return [
    't = z_max − z_min', `a) ${r.map(([a, b], i) => `Stelle ${i + 1}: ${b} − ${n(a)} = ${b - a} µm`).join('; ')}. Grösster Wert: ${L.einfach} µm`,
    `b) ${Math.max(...r.map((x) => x[1]))} − ${n(Math.min(...r.map((x) => x[0])))} = ${L.gesamt} µm`, `c) Erlaubt sind 0,05 mm = 50 µm. ${L.gesamt} µm ${L.gesamt <= 50 ? '≤' : '>'} 50 µm: ${L.gesamt <= 50 ? 'gut' : 'nicht gut'}.`, 'd) Ein Rahmen mit zwei Hinweislinien gilt für zwei Flächen, hier Bund ⌀60 und Dichtsitz ⌀48.',
    'Unterschied: Koaxialität begrenzt die Lage der <b>Achse</b>. Einfacher Lauf (Rundlauf) begrenzt die <b>Oberfläche</b> an jeder Stelle einzeln, Gesamtlauf die ganze Fläche zusammen.',
  ]; },
});

// ----------------------------------------------------------------- 10 Ringnut
/** Lagerbreiten 6206/6207/6208, Ring und Nut nach TB S. 279. */
export const RINGE: B.Rn[] = [
  { d: 40, kl: 'k6', lager: '6208', B: 18, s: 1.75, d2: 37.5, m: 1.85, n: 3.8, l: 25 }, { d: 40, kl: 'k6', lager: '6208', B: 18, s: 1.75, d2: 37.5, m: 1.85, n: 3.8, l: 23 },
  { d: 35, kl: 'k6', lager: '6207', B: 17, s: 1.5, d2: 33, m: 1.6, n: 3, l: 24 }, { d: 35, kl: 'k6', lager: '6207', B: 17, s: 1.5, d2: 33, m: 1.6, n: 3, l: 21 },
  { d: 30, kl: 'k6', lager: '6206', B: 16, s: 1.5, d2: 28.6, m: 1.6, n: 2.1, l: 22 },
];
const mzw10 = task<{ i: number } & O>({
  id: 'mzw10', karte: 'welle', stufe: 3, familie: 'kette', src: S529, title: 'Ringnut: Lage und Rand nachrechnen',
  gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: reihen() }),
  draw: (p) => B.ringBild(RINGE[p.i]),
  text: (p) => { const r = RINGE[p.i]; return `Der Sicherungsring DIN 471-${r.d}×${kom(r.s)} hält das Lager ${r.lager} (${r.B} mm breit) an der Wellenschulter. Der Lagersitz ist ${r.l} mm lang. Tabellenbuch: Randbreite n mindestens ${kom(r.n)} mm. Rechne mit Nennmassen.<br>ges.: a) Lagemass a, b) Nuttiefe t, c) vorhandene Randbreite n, d) Urteil, e) Grund für das Mass a.`; },
  asks: (p) => { const r = RINGE[p.i], a = r.B + r.s, n = r.l - a, ok = n >= r.n; return [
    zahl('a) a', a, 2), zahl('b) t', (r.d - r.d2) / 2, 2), zahl('c) n', n, 2),
    wahl('d) Randbreite', p.o[0], ok ? 'genügt, der Rand hält die Kraft' : 'zu schmal, der Rand kann ausbrechen', [
      [ok ? 'zu schmal, der Rand kann ausbrechen' : 'genügt, der Rand hält die Kraft', `n = ${kom(n)} mm, nötig sind mindestens ${kom(r.n)} mm.`],
      [ok ? 'zu breit, der Ring kann wandern' : 'zu breit, der Ring kann verrutschen', 'n ist ein Mindestmass. Breiter darf der Rand immer sein.'],
    ]),
    wahl('e) Warum geht a bis zur äusseren Nutwand?', p.o[1], 'Dort stützt sich der Ring axial ab.', [
      ['Dort beginnt der Drehmeissel die Nut.', 'Die Fertigung ist hier nicht entscheidend. Die Funktion bestimmt das Mass.'],
      ['Dort liegt das Lager direkt an.', 'Das Lager liegt am Ring an, nicht an der Nutwand.'],
      ['Dort ist die Nut am tiefsten.', 'Der Nutgrund ist überall gleich tief.'],
    ]),
  ]; },
  fehler: (p) => { const r = RINGE[p.i]; return [
    { ask: 0, v: r.B, msg: 'Das ist nur das Lager. Zwischen Lager und Nutwand liegt noch der Ring.' },
    { ask: 0, v: +(r.B + r.m).toFixed(2), msg: 'm ist die Nutbreite. Im Weg der Kraft liegt der Ring mit seiner Dicke s.' },
    { ask: 1, v: +(r.d - r.d2).toFixed(2), msg: 'Das ist der Unterschied der Durchmesser. Die Tiefe ist die Hälfte davon.' },
    { ask: 2, v: r.l - r.B, msg: 'Ziehe auch die Ringdicke ab: n beginnt an der äusseren Nutwand.' },
  ]; },
  tipps: () => ['Folge der Kraft: Schulter, Lager, Ring, Nutwand.', 'Nuttiefe: halbe Differenz der Durchmesser.', 'n = Länge des Lagersitzes minus a.'],
  loesung: (p) => { const r = RINGE[p.i], a = r.B + r.s, n = r.l - a; return [
    'a = B + s', 't = (d_1 − d_2) : 2', 'n = l − a',
    `a) a = ${r.B} mm + ${kom(r.s)} mm = ${kom(a)} mm. Auf der Zeichnung bekommt a eine Plus-Toleranz, z. B. +0,1/0. So passt der Ring sicher hinein.`,
    `b) t = (${r.d} mm − ${kom(r.d2)} mm) : 2 = ${kom((r.d - r.d2) / 2)} mm`, `c) n = ${r.l} mm − ${kom(a)} mm = ${kom(n)} mm`,
    `d) ${kom(n)} mm ${n >= r.n ? '≥' : '<'} ${kom(r.n)} mm: ${n >= r.n ? 'genügt' : 'zu schmal'}.`, 'e) Der Ring drückt gegen die äussere Nutwand. Darum ist a ein Funktionsmass.',
  ]; },
});

// ----------------------------------------------------------------- 11 Einzelheiten
export const DET: Record<B.Det, [string, string]> = {
  X: ['Freistich am Absatz', 'X liegt an einer Schulter. Dort braucht es einen Freistich mit Rundung und schrägem Auslauf.'],
  Y: ['flacher Einstich mit Radius', 'Y liegt auf der glatten Fläche des Radsitzes, nicht an einer Schulter. Der Einstich ist auf beiden Seiten gleich.'],
  Z: ['Ringnut mit geraden Wänden', 'Z liegt nahe am Wellenende neben dem Lagersitz. Dort sitzt der Sicherungsring.'],
};
const mzw11 = task<{ i: number; q: B.Det[]; R: number; t: number } & O>({
  id: 'mzw11', karte: 'welle', stufe: 2, familie: 'bild', src: S529, title: 'Einzelheiten X, Y und Z zuordnen',
  gen: () => ({ i: pick([0, 1, 2]), q: mischen(['X', 'Y', 'Z'] as B.Det[]), ...pick([{ R: 5, t: 0.2 }, { R: 4, t: 0.25 }, { R: 6, t: 0.25 }]), o: reihen() }),
  draw: (p) => B.einzelheiten(B.WELLEN[p.i], p.q, { R: p.R, t: p.t }),
  text: () => 'Auf der Welle sind Stellen mit X, Y und Z eingekreist. X kommt zweimal vor. Darunter siehst du die Einzelheiten, aber ohne Buchstaben. Welche gehört wohin? Und wie breit ist der flache Einstich bei «(?)»?',
  asks: (p) => [
    ...(['X', 'Y', 'Z'] as B.Det[]).map((d, i) => wahl(`${'abc'[i]}) Einzelheit ${d}`, p.o[i], `Bild ${p.q.indexOf(d) + 1}`, [1, 2, 3].filter((n) => n !== p.q.indexOf(d) + 1).map((n) => [`Bild ${n}`, `Bild ${n} zeigt: ${DET[p.q[n - 1]][0]}. ${DET[d][1]}`] as [string, string]))),
    { k: 'd) Breite des Einstichs', unit: 'mm', v: +B.einstichBreite(p.R, p.t).toFixed(1), d: 1, tol: 0.015 },
  ],
  fehler: (p) => [
    { ask: 3, v: +(B.einstichBreite(p.R, p.t) / 2).toFixed(2), msg: 'Das ist die halbe Breite. Nimm sie mal 2.' },
    { ask: 3, v: 2 * p.R, msg: 'Das ist der ganze Durchmesser. Der Einstich ist nur ein flaches Stück vom Kreis.' },
  ],
  tipps: () => ['Wo liegt der Kreis: an einer Schulter, auf einer glatten Fläche oder am Ende?', 'Für d): rechtwinkliges Dreieck mit R als langer Seite und R − t als kurzer Seite.', 'Halbe Breite = √(R² − (R − t)²).'],
  loesung: (p) => ['b = 2 · √(R² − (R − t)²)', ...(['X', 'Y', 'Z'] as B.Det[]).map((d, i) => `${'abc'[i]}) ${d} = Bild ${p.q.indexOf(d) + 1}: ${DET[d][0]}. ${DET[d][1]}`), `d) b = 2 · √((${p.R} mm)² − (${kom(p.R - p.t)} mm)²) = ${fmt(B.einstichBreite(p.R, p.t), 1)} mm. Auf dem Blatt steht sie als Hilfsmass in Klammern.`],
});

// ----------------------------------------------------------------- 12 Fehler antippen
const mzw12 = task<{ i: number }>({
  id: 'mzw12', karte: 'welle', stufe: 3, familie: 'fehler', src: S529, title: 'Fehler in der Wellenzeichnung antippen',
  gen: () => ({ i: pick([0, 1, 2]) }),
  text: (p) => { const w = B.WELLEN[p.i]; return `Kontrolliere die Gebläsewelle vor der Freigabe. Es stecken <b>3 Fehler</b> darin. Tippe sie an und wähle den Grund. Zum Vergleich: Die drei Absätze rechts vom Bund sind ${w.r}, ${w.e} und ${w.l} mm lang. Die Achse des Radsitzes braucht eine zylindrische Toleranzzone. Masse für Kegel, Nuten und Einzelheiten fehlen hier mit Absicht, das zählt nicht als Fehler.`; },
  asks: (p) => {
    const w = B.WELLEN[p.i], v = B.laufend(w), o = B.fehlerOrt(w), at = (k: string) => ({ x: o[k][0], y: o[k][1] });
    return [{
      kind: 'fehlerbild' as const, k: 'Fehler antippen', basis: () => B.fehlerBild(w, true), korrigiert: () => B.fehlerBild(w, false),
      gruende: ['Klasse gehört zu einer Bohrung', '⌀ vor dem Toleranzwert fehlt', 'Wert zählt nicht ab Ursprung', 'Bezug sitzt am falschen Absatz', 'Passung ist für ein Lager zu lose'],
      stellen: [
        { id: 'd46', name: 'Mass am Dichtsitz', ...at('d46'), fehler: true, grund: 0, msg: 'H7 mit Grossbuchstabe gilt für Bohrungen. Am Wellenabsatz heisst es ⌀48 h7.' },
        { id: 'koax', name: 'Toleranzrahmen am Radsitz', ...at('koax'), fehler: true, grund: 1, msg: 'Die Toleranzzone der Achse ist ein Zylinder. Richtig: ⌀0,03.' },
        { id: 'z7', name: 'Wert am Beginn von Lagersitz B', ...at('z7'), fehler: true, grund: 2, msg: `${w.e} ist die Länge des Dichtsitzes. Ab dem Ursprung sind es ${v[7]} mm.` },
        { id: 'A', name: 'Bezug A', ...at('A'), msg: 'Bezug A steht in Verlängerung der Masslinie am Lagersitz: richtig.' },
        { id: 'B', name: 'Bezug B', ...at('B'), msg: 'Bezug B steht in Verlängerung der Masslinie am Lagersitz: richtig.' },
        { id: 'd45', name: 'Mass am Lagersitz A', ...at('d45'), msg: '⌀45 m6: Kleinbuchstabe und fester Sitz für den Innenring, richtig.' },
        { id: 'd50', name: 'Mass am Radsitz', ...at('d50'), msg: '⌀50 s6: Kleinbuchstabe, Übermass für das Rad, richtig.' },
        { id: 'd40', name: 'Mass am Lagersitz B', ...at('d40'), msg: '⌀40 k6: Kleinbuchstabe, üblicher Lagersitz, richtig.' },
        { id: 'kreis', name: 'Kreis auf der Masslinie', ...at('kreis'), msg: 'Der Ursprungskreis steht am Startpunkt aller Längen: richtig.' },
        { id: 'z0', name: 'Wert am linken Wellenende', ...at('z0'), msg: `${v[0]} mm ab dem Ursprung nach links: richtig.` },
        { id: 'z8', name: 'Wert am rechten Wellenende', ...at('z8'), msg: `${v[8]} mm ab dem Ursprung nach rechts: richtig.` },
      ],
    }];
  },
  tipps: () => ['Gross- oder Kleinbuchstabe? Die Welle ist ein Aussenteil.', 'Die Werte ab dem Ursprung müssen nach aussen immer grösser werden.', 'Vergleiche den Toleranzrahmen mit der verlangten Form der Toleranzzone.'],
  loesung: (p) => { const w = B.WELLEN[p.i], v = B.laufend(w); return ['⌀48 H7 → ⌀48 h7. Grossbuchstaben gelten für Bohrungen. Der gleiche Fehler steht vermutlich im Normen-Auszug auf S. 529 (⌀70 H7).', 'Koaxialität 0,03 → ⌀0,03. Ohne ⌀ ist die Zone kein Zylinder.', `Laufender Wert ${w.e} → ${v[7]}. Rechnung: ${kette(w, 7)} = ${v[7]} mm.`]; },
});

// ----------------------------------------------------------------- 13 Achse
const mzw13 = task<{ i: number } & O>({
  id: 'mzw13', karte: 'welle', stufe: 3, familie: 'kette', src: S562, title: 'Rollenachse: Masskette und Schlüsselflächen',
  gen: () => ({ i: pick([0, 1, 2]), o: reihen() }),
  draw: (p) => B.achseBild(B.ACHSEN[p.i]),
  text: () => 'Die Achse steht still, die Rolle dreht sich auf ihr. Links die Vorderansicht, rechts die Seitenansicht.<br>ges.: a) Hilfsmass «(?)», b) Breite des Bunds zwischen Hals und rechtem Zapfen, c) Länge des Teils mit den Schlüsselflächen, d) Frästiefe pro Schlüsselfläche, e) Grund für ±0,1.',
  asks: (p) => { const a = B.ACHSEN[p.i], M = B.achsMasse(a); return [
    zahl('a) Hilfsmass', a.l), zahl('b) Bund', a.b), zahl('c) Schlüsselteil', a.s), zahl('d) Frästiefe', (a.D - a.sw) / 2, 1),
    wahl(`e) Warum hat nur ${M.mitte} die Toleranz ±0,1?`, p.o[0], 'Es ist ein Funktionsmass zwischen zwei Anlageflächen.', [
      ['Es ist ein Hilfsmass zwischen zwei Anlageflächen.', 'Hilfsmasse stehen in Klammern und haben nie eine Toleranz.'],
      ['Es ist ein Prüfmass zwischen zwei Schlüsselflächen.', 'Die Masslinie geht vom linken Zapfen bis zum rechten Zapfen, nicht zu den Schlüsselflächen.'],
      ['Es ist ein Rohmass zwischen zwei Sägeflächen.', 'Beide Flächen sind Schultern im Innern des Teils. Gesägt werden nur die Enden.'],
    ]),
  ]; },
  fehler: (p) => { const a = B.ACHSEN[p.i], M = B.achsMasse(a); return [
    { ask: 0, v: M.gesamt - M.mitte, msg: 'Es fehlt noch der rechte Zapfen. Er gehört auch zur Gesamtlänge.' },
    { ask: 1, v: M.rechts - a.h, msg: 'Darin steckt noch der rechte Zapfen. Ziehe ihn auch ab.' },
    { ask: 2, v: M.mitte - a.h, msg: 'Darin steckt noch der Bund. Ziehe ihn auch ab.' },
    { ask: 3, v: a.D - a.sw, msg: 'Es gibt zwei Schlüsselflächen. Pro Seite ist es die Hälfte.' },
  ]; },
  tipps: () => ['Schreibe die Absätze von links nach rechts auf und trage ein, was du kennst.', 'Beginne rechts: Dort kennst du drei Masse.', 'Schlüsselweite in der Seitenansicht mit dem Durchmesser vergleichen.'],
  loesung: (p) => { const a = B.ACHSEN[p.i], M = B.achsMasse(a); return [
    't = (D − SW) : 2',
    `a) ${M.gesamt} mm − ${M.mitte} mm − ${a.r} mm = ${a.l} mm`, `b) ${M.rechts} mm − ${a.h} mm − ${a.r} mm = ${a.b} mm`, `c) ${M.mitte} mm − ${a.h} mm − ${a.b} mm = ${a.s} mm`, `d) t = (${a.D} mm − ${a.sw} mm) : 2 = ${kom((a.D - a.sw) / 2)} mm`,
    `e) Die Schultern links und rechts liegen an Nachbarteilen an. Darum ist ${M.mitte} direkt bemasst und toleriert.`,
  ]; },
});

// ----------------------------------------------------------------- 14 Freistich
/** Freistiche nach TB S. 93 (r, t₁, t₂, f, g) mit passendem Zapfen. */
export const FREI: B.Fr[] = [
  { form: 'F', r: 0.4, t1: 0.2, t2: 0.1, f: 2, g: 1.1, d: 16, kl: 'h6' }, { form: 'E', r: 0.4, t1: 0.2, t2: 0.1, f: 2, g: 1.1, d: 15, kl: 'h6' },
  { form: 'F', r: 0.8, t1: 0.3, t2: 0.2, f: 2.5, g: 2.3, d: 40, kl: 'k6' }, { form: 'E', r: 0.8, t1: 0.3, t2: 0.2, f: 2.5, g: 2.3, d: 45, kl: 'm6' },
];
export const frCode = (form: string, r: number, t: number) => `ISO 18388-${form} ${kom(r)}×${kom(t)}`;
const mzw14 = task<{ i: number } & O>({
  id: 'mzw14', karte: 'welle', stufe: 2, familie: 'umgekehrt', src: S525, title: 'Von der Einzelheit zur Freistich-Bezeichnung',
  gen: () => ({ i: pick([0, 1, 2, 3]), o: reihen() }),
  draw: (p) => B.freistichBild(FREI[p.i]),
  text: () => 'Auf manchen Zeichnungen ist der Freistich als Einzelheit gezeichnet und bemasst. Auf anderen steht nur die Kurzbezeichnung an einer Hinweislinie. Wie heisst die Kurzbezeichnung für diese Einzelheit?',
  asks: (p) => { const f = FREI[p.i], F = f.form === 'F', a = F ? 'E' : 'F'; return [
    wahl('a) Kurzbezeichnung', p.o[0], frCode(f.form, f.r, f.t1), [
      [frCode(a, f.r, f.t1), F ? 'Form E geht nur in die Zylinderfläche. Hier ist auch die Planfläche vertieft.' : 'Form F geht auch in die Planfläche. Hier ist nur die Zylinderfläche vertieft.'],
      [frCode(f.form, f.t1, f.r), 'Zuerst kommt der Radius r, dann die Tiefe t₁.'],
      [frCode(a, f.t1, f.r), 'Form und Reihenfolge stimmen nicht. Zuerst der Radius r, dann die Tiefe t₁.'],
    ]),
    zahl(`b) Durchmesser im Grund (Nennmass)`, f.d - 2 * f.t1, 1),
    wahl('c) Wofür ist diese Form gedacht?', p.o[1], F ? 'Zylinder und Planfläche werden geschliffen.' : 'Nur der Zylinder wird geschliffen.', [
      [F ? 'Nur der Zylinder wird geschliffen.' : 'Zylinder und Planfläche werden geschliffen.', F ? 'Dafür genügt Form E. Form F gibt auch an der Planfläche Auslauf.' : 'Dafür braucht es Form F mit Auslauf in beide Flächen.'],
      ['Nur die Planfläche wird geschliffen.', F ? 'Der Freistich geht auch in den Zylinder hinein.' : 'Der Freistich geht nur in den Zylinder hinein, nicht in die Planfläche.'],
    ]),
  ]; },
  fehler: (p) => { const f = FREI[p.i]; return [{ ask: 1, v: +(f.d - f.t1).toFixed(2), msg: 'Der Freistich geht rundum. Die Tiefe zählt auf beiden Seiten.' }, { ask: 1, v: +(f.d + 2 * f.t1).toFixed(2), msg: 'Der Freistich nimmt Material weg. Der Durchmesser wird kleiner.' }]; },
  tipps: () => ['Schau, ob der Freistich in eine oder in zwei Flächen hineingeht.', 'Aufbau: Form, dann Radius × Tiefe.', 'Durchmesser im Grund = Zapfen minus 2 × Tiefe.'],
  loesung: (p) => { const f = FREI[p.i]; return ['d_g = d − 2 · t_1', `a) ${frCode(f.form, f.r, f.t1)}: Form ${f.form}, Radius ${kom(f.r)} mm, Tiefe t₁ = ${kom(f.t1)} mm.`, `b) d_g = ${f.d} mm − 2 · ${kom(f.t1)} mm = ${kom(f.d - 2 * f.t1)} mm`, f.form === 'F' ? 'c) Form F gibt der Schleifscheibe an beiden Flächen Auslauf.' : 'c) Form E gibt der Schleifscheibe nur am Zylinder Auslauf.', 'Der Normen-Auszug 2022 schreibt ISO 18388. In der Ausgabe 2018 und im Tabellenbuch steht noch DIN 509.']; },
});

export const WELLE_TASKS: Task[] = [mzw1, mzw2, mzw3, mzw4, mzw5, mzw6, mzw7, mzw8, mzw9, mzw10, mzw11, mzw12, mzw13, mzw14];
