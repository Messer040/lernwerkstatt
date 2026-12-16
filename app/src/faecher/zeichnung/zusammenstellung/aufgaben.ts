// Kapitel «Zusammenstellung lesen»: Maschinenelemente in einer Schnittzeichnung erkennen.
// Nach Buchseite Kegelradgetriebe mit Maschinenelementen (Elias, 02.12.2026). Eigene Bilder.
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mutterDarstellung, oringBild, passfederBild, rwdrSymbol, schraubenDarstellung, sicherungsring } from './normteile';
import { POS, POS_NAME, WELLE_NAME, welle, winkelgetriebe, type Pos, type WellePos } from './bilder';

const reihen = (n = 6) => [...Array(n)].map(() => mische(5));
const ziehe = <T>(a: readonly T[], n: number): T[] => mische(a.length).slice(0, n).map((i) => a[i]);

/** Nahe Verwandte als falsche Namen, mit Erklärung. */
const VERWANDT: Record<Pos, [string, string][]> = {
  gehaeuse: [['Lagerdeckel', 'Der Deckel ist das kleine, anders schraffierte Teil, das mit Schrauben am Gehäuse sitzt.'], ['Kegelrad', 'Das Kegelrad sitzt auf der Welle und hat die Form eines Kegelstumpfs.'], ['Distanzhülse', 'Eine Hülse ist ein kleines Rohrstück auf der Welle.']],
  lager: [['Gleitlager', 'Hier siehst du Wälzkörper (Rollen oder Kugeln). Ein Gleitlager hat keine.'], ['Dichtungsring', 'Der Dichtungsring hat eine Dichtlippe, aber keine Wälzkörper.'], ['Sicherungsring', 'Der Sicherungsring ist ein dünner Ring in einer Nut.']],
  dichtung: [['Sicherungsring', 'Der Sicherungsring hält axial fest. Er hat keine Dichtlippe.'], ['O-Ring', 'Ein O-Ring hat einen runden Querschnitt. Hier siehst du ein Gehäuse mit Lippe.'], ['Wälzlager', 'Ein Wälzlager hat Kugeln oder Rollen.']],
  schraube: [['Gewindestift', 'Ein Gewindestift hat keinen Kopf.'], ['Zylinderstift', 'Ein Stift hat kein Gewinde.'], ['Passfeder', 'Die Passfeder sitzt zwischen Welle und Nabe.']],
  kegelrad: [['Stirnrad', 'Ein Stirnrad ist zylindrisch. Hier zeigen die Zähne zur Kegelspitze.'], ['Schneckenrad', 'Ein Schneckenrad greift in eine Schnecke mit Gewinde.'], ['Kegelrollenlager', 'Das Lager hat Rollen zwischen zwei Ringen. Hier sind Zähne.']],
  passfeder: [['Sicherungsring', 'Der Sicherungsring sitzt quer zur Welle in einer Nut. Die Passfeder liegt längs.'], ['Distanzhülse', 'Eine Hülse umschliesst die Welle ganz.'], ['Dichtungsring', 'Der Dichtungsring sitzt im Deckel, nicht in der Nabe.']],
  sicherungsring: [['Passfeder', 'Die Passfeder liegt längs in der Welle und überträgt Drehmoment.'], ['Dichtungsring', 'Ein Dichtungsring hat eine Lippe und sitzt im Deckel.'], ['Distanzhülse', 'Eine Hülse ist länger und umschliesst die Welle.']],
  welle: [['Achse', 'Eine Achse überträgt kein Drehmoment. Diese Welle treibt das Kegelrad an.'], ['Bolzen', 'Ein Bolzen verbindet Teile gelenkig. Er überträgt kein Drehmoment.'], ['Passfeder', 'Die Passfeder ist das kleine Teil zwischen Welle und Rad.']],
};

/** Funktion jedes Teils, gleich lange Sätze. */
const FUNKTION: Record<Pos, string> = {
  gehaeuse: 'nimmt alle Teile auf und hält das Öl',
  lager: 'führt die Welle drehbar und nimmt die Kräfte auf',
  dichtung: 'hält das Öl drin und den Schmutz draussen',
  schraube: 'befestigt den Deckel lösbar am Gehäuse',
  kegelrad: 'überträgt die Drehung um 90° auf die andere Welle',
  passfeder: 'überträgt das Drehmoment von der Welle auf die Nabe',
  sicherungsring: 'hält das Lager axial auf der Welle fest',
  welle: 'dreht sich und überträgt das Drehmoment',
};

export const AUFGABEN: Task[] = [
  task({
    id: 'zs1', karte: 'teile', stufe: 1, familie: 'bild', src: 'nach Buchseite Kegelradgetriebe mit Maschinenelementen',
    title: 'Teile in der Zusammenstellung benennen',
    gen: () => ({ pos: ziehe(POS, 4), o: reihen() }),
    draw: (p) => winkelgetriebe(p.pos),
    text: () => 'Das Kegelradgetriebe ist im Schnitt gezeichnet. Benenne die Positionen 1 bis 4.',
    asks: (p) => (p.pos as Pos[]).map((ps, i) => wahl(`Position ${i + 1}`, p.o[i], POS_NAME[ps], VERWANDT[ps])),
    tipps: () => ['Schraffiert = geschnitten. Wellen, Schrauben, Passfedern und Kugeln sind nicht schraffiert.', 'Wälzlager erkennst du an Kugeln oder Rollen zwischen zwei Ringen.', 'Das Gehäuse ist das grösste schraffierte Teil.'],
    loesung: (p) => (p.pos as Pos[]).map((ps, i) => `${i + 1}: ${POS_NAME[ps]}, ${FUNKTION[ps]}.`),
    loesungsbild: () => winkelgetriebe(POS),
  }),

  task({
    id: 'zs2', karte: 'teile', stufe: 1, familie: 'begruenden',
    title: 'Wozu dient dieses Teil?',
    gen: () => ({ pos: ziehe(POS, 3), o: reihen() }),
    draw: (p) => winkelgetriebe(p.pos),
    text: () => 'Welche Aufgabe haben die Teile 1 bis 3?',
    asks: (p) => (p.pos as Pos[]).map((ps, i) => {
      const andere = ziehe(POS.filter((x) => x !== ps), 3);
      return wahl(`Teil ${i + 1}: ${POS_NAME[ps]}`, p.o[i], 'Es ' + FUNKTION[ps] + '.', andere.map((x) => ['Es ' + FUNKTION[x] + '.', `Das ist die Aufgabe von: ${POS_NAME[x]}.`] as [string, string]));
    }),
    tipps: () => ['Frag dich: Was würde ohne dieses Teil passieren?', 'Ohne Dichtung läuft Öl aus. Ohne Passfeder dreht die Welle im Rad durch.', 'Ohne Sicherungsring wandert das Lager auf der Welle.'],
    loesung: (p) => (p.pos as Pos[]).map((ps) => `${POS_NAME[ps]}: ${FUNKTION[ps]}.`),
  }),

  task({
    id: 'zs3', karte: 'welle', stufe: 1, familie: 'bild', src: 'nach Buchseite Kegelradgetriebe (Welle)',
    title: 'Formelemente an der Welle',
    gen: () => ({ o: reihen() }),
    draw: () => welle(),
    text: () => 'Benenne die Formelemente 1 bis 4 an der Welle.',
    asks: (p) => {
      const ALLE: WellePos[] = ['freistich', 'nut', 'zentrier', 'absatz'];
      const W: Record<WellePos, string> = {
        freistich: 'Die kleine Rille direkt am Absatz ist der Freistich.',
        nut: 'Die längliche Vertiefung mit runden Enden ist die Passfedernut.',
        zentrier: 'Die kegelige Bohrung in der Stirnfläche ist die Zentrierbohrung.',
        absatz: 'Die Stufe, an der der Durchmesser wechselt, ist der Wellenabsatz.',
      };
      return ALLE.map((w, i) => wahl(`Position ${i + 1}`, p.o[i], WELLE_NAME[w], ALLE.filter((x) => x !== w).map((x) => [WELLE_NAME[x], W[w]] as [string, string])));
    },
    tipps: () => ['Eine Nut für die Passfeder ist länglich mit runden Enden.', 'Der Freistich ist eine kleine Rille am Übergang zum grösseren Durchmesser.', 'Die Zentrierbohrung sitzt in der Mitte der Stirnfläche.'],
    loesung: () => ['1 Freistich, 2 Passfedernut, 3 Zentrierbohrung, 4 Wellenabsatz (Schulter).'],
  }),

  task({
    id: 'zs4', karte: 'welle', stufe: 2, familie: 'begruenden',
    title: 'Wozu Freistich und Zentrierbohrung?',
    gen: () => ({ o: reihen() }),
    draw: () => welle(['freistich', 'zentrier']),
    text: () => 'Warum hat die Welle einen Freistich (1) und eine Zentrierbohrung (2)?',
    asks: (p) => [
      wahl('a) Freistich', p.o[0], 'Auslauf fürs Werkzeug, das Lager liegt plan an der Schulter', [
        ['spart Gewicht, die Welle wird dadurch leichter', 'Die Rille ist viel zu klein, um Gewicht zu sparen.'],
        ['Nut für den Sicherungsring, hält das Lager fest', 'Die Nut für den Sicherungsring liegt nicht direkt an der Schulter.'],
        ['Ölrille, die das Lager mit Schmierstoff versorgt', 'Wälzlager werden nicht über eine Rille in der Welle geschmiert.'],
      ]),
      wahl('b) Zentrierbohrung', p.o[1], 'Aufnahme für die Spitze beim Drehen und Schleifen', [
        ['Gewinde zum Befestigen eines Deckels', 'Ein Gewinde wäre als Gewindebohrung gezeichnet.'],
        ['Entlüftung der Welle beim Härten', 'Eine Welle braucht keine Entlüftung.'],
        ['Markierung für die Lage der Passfeder', 'Die Lage der Passfeder zeigt die Nut selbst.'],
      ]),
    ],
    tipps: () => ['Eine Schleifscheibe hat eine runde Kante. Sie kommt nicht ganz in die Ecke.', 'Ohne Freistich bleibt in der Ecke ein kleiner Radius. Ein Lager stösst dann daran an.', 'Beim Drehen zwischen Spitzen braucht die Welle an beiden Enden einen Halt.'],
    loesung: () => ['a) Der Freistich gibt dem Werkzeug (z. B. der Schleifscheibe) Auslauf. So liegt das Lager satt an der Schulter an.', 'b) In die Zentrierbohrung greift die Spitze der Drehmaschine oder Schleifmaschine. Die Welle läuft so genau rund.'],
  }),

  task({
    id: 'zs5', karte: 'schnitt', stufe: 2, familie: 'begruenden',
    title: 'Was wird im Schnitt nicht schraffiert?',
    gen: () => ({ o: reihen() }),
    draw: () => winkelgetriebe(['welle', 'passfeder', 'schraube', 'lager']),
    text: () => 'In der Schnittzeichnung sind Welle (1), Passfeder (2), Schraube (3) und die Kugeln und Rollen im Lager (4) nicht schraffiert.',
    asks: (p) => [
      wahl('a) Warum?', p.o[0], 'Volle Teile ohne Hohlraum werden längs nicht geschnitten.', [
        ['Diese Teile sind aus einem weicheren Werkstoff.', 'Der Werkstoff spielt keine Rolle. Es geht um die Form.'],
        ['Diese Teile kauft man ein, darum zeigt man sie nicht.', 'Auch Normteile werden gezeichnet, nur eben ungeschnitten.'],
        ['Diese Teile drehen sich, darum schraffiert man sie nicht.', 'Auch die Schraube ist ungeschnitten, und sie dreht nicht.'],
      ]),
      wahl('b) Welches Teil wird trotzdem geschnitten gezeichnet?', p.o[1], 'Lagerring', [
        ['Welle', 'Die Welle ist voll. Ein Längsschnitt zeigt nichts Neues.'],
        ['Passfeder', 'Die Passfeder ist voll. Sie bleibt ungeschnitten.'],
        ['Kugel', 'Kugeln und Rollen werden nie geschnitten.'],
      ]),
    ],
    tipps: () => ['Was würde ein Schnitt durch eine volle Welle zeigen? Nur eine schraffierte Fläche.', 'Geschnitten werden Teile, deren Inneres man sehen muss.', 'Ein Lagerring hat innen eine Laufbahn. Die sieht man im Schnitt.'],
    loesung: () => ['a) Wellen, Bolzen, Schrauben, Stifte, Passfedern sowie Kugeln und Rollen sind voll. Längs geschnitten zeigen sie nichts Neues. Darum zeichnet man sie ungeschnitten.', 'b) Die Lagerringe werden geschnitten und schraffiert.'],
  }),

  task({
    id: 'zs6', karte: 'schnitt', stufe: 2, familie: 'bild',
    title: 'Schraffur angrenzender Teile',
    gen: () => ({ o: reihen() }),
    draw: () => winkelgetriebe(['gehaeuse', 'kegelrad']),
    text: () => 'Gehäuse (1) und Deckel sind verschieden schraffiert. Das Kegelrad (2) ist enger schraffiert.',
    asks: (p) => [
      wahl('a) Warum schraffiert man angrenzende Teile verschieden?', p.o[0], 'Damit man sieht, wo ein Teil aufhört und das nächste beginnt.', [
        ['Damit man sieht, welches Teil aus Guss und welches aus Stahl ist.', 'Die Schraffur unterscheidet hier Teile, nicht Werkstoffe.'],
        ['Damit man sieht, welches Teil schwerer und welches leichter ist.', 'Die Schraffur sagt nichts über das Gewicht.'],
        ['Damit man sieht, in welcher Reihenfolge man die Teile montiert.', 'Die Reihenfolge steht in der Montageanleitung, nicht in der Schraffur.'],
      ]),
      wahl('b) Was darf man ändern, um Teile zu unterscheiden?', p.o[1], 'Richtung oder Abstand der Schraffurlinien', [
        ['Farbe der Schraffurlinien', 'Technische Zeichnungen sind schwarz-weiss.'],
        ['Linienbreite der Körperkanten', 'Sichtbare Kanten haben immer die gleiche breite Linie.'],
        ['Art der Mittellinie', 'Die Mittellinie ist immer eine schmale Strichpunktlinie.'],
      ]),
    ],
    tipps: () => ['Stell dir zwei Teile ohne Fuge vor. Wo ist die Grenze?', 'Gleiche Schraffur über zwei Teile sieht aus wie ein Teil.', 'Gleiches Teil, gleiche Schraffur, auch wenn es mehrmals vorkommt.'],
    loesung: () => ['a) Verschiedene Schraffur zeigt die Grenze zwischen zwei Teilen.', 'b) Man ändert die Richtung (45° nach links oder rechts) oder den Abstand der Linien. Ein Teil behält überall dieselbe Schraffur.'],
  }),

  task({
    id: 'zs7', karte: 'teile', stufe: 2, familie: 'kette',
    title: 'Der Weg des Drehmoments',
    gen: () => ({ o: reihen() }),
    draw: () => winkelgetriebe(['welle', 'passfeder', 'kegelrad']),
    text: () => 'Das Drehmoment kommt über die waagrechte Antriebswelle (1) herein und geht über die senkrechte Welle hinaus.',
    asks: (p) => [
      wahl('a) Welches Teil verbindet Welle und Kegelrad formschlüssig?', p.o[0], 'Passfeder', [
        ['Sicherungsring', 'Der Sicherungsring hält nur axial. Er überträgt kein Drehmoment.'],
        ['Wälzlager', 'Das Lager lässt die Welle drehen. Es soll gerade kein Drehmoment übertragen.'],
        ['Dichtungsring', 'Der Dichtungsring dichtet nur ab.'],
      ]),
      wahl('b) Wie liegen die beiden Wellen zueinander?', p.o[1], 'Sie schneiden sich unter 90°.', [
        ['Sie liegen parallel nebeneinander.', 'Parallel wäre ein Stirnradgetriebe.'],
        ['Sie kreuzen sich in zwei Ebenen.', 'Kreuzen wäre ein Schneckengetriebe. Hier treffen sich die Achsen.'],
        ['Sie fluchten auf einer Achse.', 'Fluchten wäre eine Kupplung.'],
      ]),
    ],
    tipps: () => ['Formschlüssig heisst: Ein Teil greift in eine Nut des anderen.', 'Verlängere die Mittellinien der beiden Wellen.', 'Die Kegelspitzen beider Räder liegen im Schnittpunkt der Achsen.'],
    loesung: () => ['a) Antriebswelle → Passfeder → Ritzel → Kegelrad → Passfeder → Abtriebswelle.', 'b) Die Achsen schneiden sich unter 90°. Darum Kegelräder.'],
  }),

  task({
    id: 'zs8', karte: 'teile', stufe: 2, familie: 'fehler',
    title: 'Fehler in der Stückliste finden',
    gen: () => ({ o: reihen(), f: pick(['dichtung', 'sicherungsring', 'passfeder'] as Pos[]) }),
    draw: (p) => winkelgetriebe([p.f]),
    text: (p) => {
      const F: Record<string, string> = {
        dichtung: '«Pos. 1: Sicherungsring, sichert das Lager axial.»',
        sicherungsring: '«Pos. 1: Dichtungsring, dichtet die Welle ab.»',
        passfeder: '«Pos. 1: Sicherungsring, hält das Kegelrad axial.»',
      };
      return `Ein Lehrling schreibt in die Stückliste: ${F[p.f]} Was stimmt?`;
    },
    asks: (p) => [wahl('Bewertung', p.o[0], 'Falsch: Name und Aufgabe passen beide nicht.', [
      ['Richtig: Name und Aufgabe stimmen beide.', 'Schau dir Lage und Form von Pos. 1 noch einmal an.'],
      ['Halb richtig: Der Name stimmt, die Aufgabe nicht.', 'Der Name ist schon falsch.'],
      ['Halb richtig: Die Aufgabe stimmt, der Name nicht.', 'Auch die Aufgabe passt nicht zu diesem Teil.'],
    ])],
    tipps: () => ['Wo sitzt Pos. 1: im Deckel, in einer Nut quer zur Welle oder längs zwischen Welle und Nabe?', 'Dichtungsring: im Deckel, mit Lippe. Sicherungsring: dünn, quer in einer Nut.', 'Passfeder: längs zwischen Welle und Nabe.'],
    loesung: (p) => [`Pos. 1 ist: ${POS_NAME[p.f as Pos]}. Aufgabe: ${FUNKTION[p.f as Pos]}.`],
  }),
];

// ---------- Normteile in der Stückliste ----------

const PF: [number, number][] = [[5, 5], [6, 6], [8, 7], [10, 8], [12, 8], [14, 9]];
const PFL = [18, 20, 25, 28, 32, 36, 40, 45, 50];
const SCHR: [number, number][] = [[6, 30], [8, 40], [10, 60], [12, 50], [16, 80], [10, 45]];
const RW: [number, number, number][] = [[20, 35, 7], [25, 40, 7], [30, 47, 7], [35, 52, 7], [40, 62, 8]];

export const NORMTEILE: Task[] = [
  task({
    id: 'zs9', karte: 'stueckliste', stufe: 1, familie: 'bild', src: 'nach Buchseite Sechskantschraube',
    title: 'Ausführlich oder vereinfacht?',
    gen: () => ({ o: reihen() }),
    draw: () => schraubenDarstellung(true),
    text: () => 'Die Sechskantschraube ist zweimal gezeichnet: A und B.',
    asks: (p) => [
      wahl('a) Welche Darstellung ist vereinfacht?', p.o[0], 'B', [['A', 'A zeigt Fasen und Bögen am Kopf. Das ist ausführlich.'], ['beide gleich', 'Schau dir Kopf und Gewindeende genau an.']]),
      wahl('b) Was lässt die vereinfachte Darstellung weg?', p.o[1], 'Fasen und Kantenbögen an Kopf und Gewindeende', [
        ['die Kernlinien des Gewindes im Schaft', 'Die schmalen Gewindelinien bleiben auch vereinfacht.'],
        ['die Mittellinie durch den Schaft', 'Die Mittellinie wird immer gezeichnet.'],
        ['die Kanten des Sechskants am Kopf', 'Die Kanten des Sechskants bleiben sichtbar.'],
      ]),
    ],
    tipps: () => ['Vergleiche den Kopf oben.', 'Vergleiche das Ende des Gewindes unten.', 'Vereinfacht heisst: nur das Nötigste, die Bezeichnung steht in der Stückliste.'],
    loesung: () => ['a) B ist vereinfacht.', 'b) Ohne Fasen, Kantenbögen und Gewindeauslauf. Die genaue Form sagt die Normbezeichnung in der Stückliste.'],
  }),

  task({
    id: 'zs21', karte: 'stueckliste', stufe: 2, familie: 'bild', src: 'Darstellung nach NA S. 82 (eigene Zeichnung)',
    title: 'Sechskantmutter im Halbschnitt',
    gen: () => ({ o: reihen() }),
    draw: () => mutterDarstellung({ raten: true, marken: true }),
    loesungsbild: () => mutterDarstellung(),
    text: () => 'Eine Sechskantmutter, zweimal gezeichnet. Links der Achse siehst du die Ansicht, rechts den Schnitt.',
    asks: (p) => [
      wahl('a) Linie 1', p.o[0], 'Kante des Sechskants', [
        ['Kernlinie des Gewindes', 'Links ist die Ansicht. Das Gewinde liegt innen und ist dort nicht sichtbar.'],
        ['Grenze des Schnitts', 'Zwischen Ansicht und Schnitt liegt die Mittellinie.'],
        ['Trennfuge zweier Teile', 'Die Mutter ist ein einziges Teil.'],
      ]),
      wahl('b) Linie 2 (breit)', p.o[1], 'Kerndurchmesser', [
        ['Nenndurchmesser', 'Der Nenndurchmesser ist beim Innengewinde die schmale Linie (3).'],
        ['Flankendurchmesser', 'Den Flankendurchmesser zeichnet man nicht.'],
        ['Schlüsselweite', 'Die Schlüsselweite misst man aussen über die Flächen.'],
      ]),
      wahl('c) Linie 3 (schmal)', p.o[2], 'Nenndurchmesser', [
        ['Kerndurchmesser', 'Der Kerndurchmesser ist beim Innengewinde die breite Linie (2).'],
        ['Flankendurchmesser', 'Den Flankendurchmesser zeichnet man nicht.'],
        ['Schlüsselweite', 'Die Schlüsselweite misst man aussen über die Flächen.'],
      ]),
      wahl('d) Was lässt die vereinfachte Mutter B weg?', p.o[3], 'Fasen und Kantenbögen', [
        ['Gewindelinien im Schnitt', 'Beide Gewindelinien sind auch in B gezeichnet.'],
        ['Schraffur der Schnittfläche', 'Auch vereinfacht wird die Schnittfläche schraffiert.'],
        ['Kanten des Sechskants', 'Die senkrechte Kante ist auch in B da.'],
      ]),
    ],
    tipps: () => ['Innengewinde: Was beim Bohren entsteht, ist breit. Das Gewinde dahinter ist schmal.', 'Die Schraffur geht bis zur breiten Linie.', 'Vergleiche die Ecken und Ränder von A und B.'],
    loesung: () => ['a) Sichtbare Körperkante des Sechskants, breite Volllinie.', 'b) Kerndurchmesser: breite Volllinie, c) Nenndurchmesser: schmale Volllinie. Beim Aussengewinde ist es umgekehrt.', 'Die Schraffur geht über die schmale Linie bis zur breiten Linie.', 'd) Ohne Fasen und Kantenbögen. Die genaue Form sagt die Normbezeichnung, z. B. 6kt-Mu ISO 4032-M10-8.'],
  }),

  task({
    id: 'zs10', karte: 'stueckliste', stufe: 1, familie: 'rechnen',
    title: 'Schraubenbezeichnung lesen',
    gen: () => ({ s: pick(SCHR), o: reihen() }),
    draw: () => schraubenDarstellung(),
    text: (p) => `In der Stückliste steht: <b>Sechskantschraube ISO 4017-M${p.s[0]}×${p.s[1]}-8.8</b>. Lies die Angaben heraus.`,
    asks: (p) => [
      { k: 'a) Gewinde-Nenndurchmesser d', unit: 'mm', v: p.s[0] },
      { k: 'b) Länge l', unit: 'mm', v: p.s[1] },
      wahl('c) Was bedeutet 8.8?', p.o[0], 'Festigkeitsklasse der Schraube', [
        ['Steigung des Gewindes in mm', 'Die Steigung steht nicht in dieser Bezeichnung. M ohne Zusatz = Regelgewinde.'],
        ['Länge des Gewindes in mm', 'Die Gewindelänge folgt aus der Norm, sie steht nicht hier.'],
        ['Schlüsselweite des Kopfs in mm', 'Die Schlüsselweite steht in der Normtabelle.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: p.s[1] + 7, msg: 'Die Länge l zählt ohne den Kopf, von der Auflagefläche bis zum Ende.' }],
    tipps: () => ['M10 heisst metrisches Gewinde mit 10 mm Nenndurchmesser.', 'Die Zahl nach dem × ist die Länge ohne Kopf.', 'Die Zahl ganz hinten ist die Festigkeitsklasse.'],
    loesung: (p) => [`a) d = ${p.s[0]} mm (M${p.s[0]}), b) l = ${p.s[1]} mm (ohne Kopf), c) 8.8 = Festigkeitsklasse.`, `Abgekürzt: 6kt-Schr ISO 4017-M${p.s[0]}×${p.s[1]}-8.8. Passende Mutter: 6kt-Mu ISO 4032-M${p.s[0]}-8.`],
  }),

  task({
    id: 'zs11', karte: 'stueckliste', stufe: 1, familie: 'umgekehrt',
    title: 'Abkürzung in der Stückliste',
    gen: () => ({ t: pick([0, 1, 2, 3, 4, 5]), o: reihen() }),
    draw: () => schraubenDarstellung(),
    text: (p) => `Wie kürzt man <b>${['Sechskantschraube', 'Sechskantmutter', 'Sicherungsscheibe', 'Sicherungsring', 'Radial-Wellendichtring', 'Passfeder'][p.t]}</b> in der Stückliste ab?`,
    asks: (p) => {
      const A = ['6kt-Schr', '6kt-Mu', 'Si-Sch', 'Si-Ring', 'RWDR', 'keine Abkürzung vorgesehen'];
      const andere = ziehe(A.filter((_, i) => i !== p.t), 3);
      return [wahl('Abkürzung', p.o[0], A[p.t], andere.map((x) => [x, `«${x}» gehört zu einem anderen Teil.`] as [string, string]))];
    },
    tipps: () => ['6kt = Sechskant, Schr = Schraube, Mu = Mutter.', 'Si = Sicherung.', 'Passfeder, Keil und O-Ring haben keine Abkürzung.'],
    loesung: () => ['6kt-Schr = Sechskantschraube, 6kt-Mu = Sechskantmutter, Si-Sch = Sicherungsscheibe, Si-Ring = Sicherungsring, RWDR = Radial-Wellendichtring. Passfeder, Keil und O-Ring: keine Abkürzung.'],
  }),

  task({
    id: 'zs12', karte: 'stueckliste', stufe: 2, familie: 'bild', src: 'nach Buchseite Sicherungsringe',
    title: 'Sicherungsring für Welle oder Bohrung?',
    gen: () => ({ art: pick(['welle', 'bohrung'] as const), d: pick([20, 25, 30, 40, 50]), o: reihen() }),
    draw: (p) => sicherungsring(p.art),
    text: (p) => `Der Ring soll ein Lager ${p.art === 'welle' ? 'auf einer Welle ⌀' + p.d : 'in einer Bohrung ⌀' + p.d} axial sichern.`,
    asks: (p) => {
      const s = p.d >= 40 ? 2 : p.d >= 30 ? 1.5 : 1.2;
      const sTxt = String(s).replace('.', ',');
      const [r, f] = p.art === 'welle' ? ['471', '472'] : ['472', '471'];
      return [
        wahl('a) Welcher Ring ist gezeichnet?', p.o[0], p.art === 'welle' ? 'Sicherungsring für Wellen' : 'Sicherungsring für Bohrungen', [
          [p.art === 'welle' ? 'Sicherungsring für Bohrungen' : 'Sicherungsring für Wellen', p.art === 'welle' ? 'Der Ring umschliesst die Welle von aussen, die Ösen liegen aussen.' : 'Der Ring sitzt in der Bohrung und drückt nach aussen.'],
          ['Sicherungsscheibe', 'Eine Sicherungsscheibe wird seitlich aufgeschoben und hat drei Lappen innen.'],
        ]),
        wahl('b) Bezeichnung in der Stückliste', p.o[1], `Sicherungsring DIN ${r}-${p.d}×${sTxt}`, [
          [`Sicherungsring DIN ${f}-${p.d}×${sTxt}`, 'DIN 471 = für Wellen, DIN 472 = für Bohrungen.'],
          [`Sicherungsring DIN ${r}-${sTxt}×${p.d}`, 'Zuerst kommt der Durchmesser, dann die Dicke s.'],
          [`Sicherungsscheibe DIN 6799-${p.d}`, 'DIN 6799 ist die Sicherungsscheibe, kein Sicherungsring.'],
        ]),
      ];
    },
    tipps: () => ['Sitzt der Ring aussen auf der Welle oder innen in der Bohrung?', 'Für Wellen: DIN 471. Für Bohrungen: DIN 472.', 'Bezeichnung: Norm − Durchmesser × Dicke.'],
    loesung: (p) => [`a) Sicherungsring für ${p.art === 'welle' ? 'Wellen' : 'Bohrungen'}.`, `b) DIN ${p.art === 'welle' ? '471' : '472'}, zuerst der ${p.art === 'welle' ? 'Wellendurchmesser' : 'Bohrungsdurchmesser'} ${p.d}, dann die Dicke s. Abgekürzt: Si-Ring.`],
  }),

  task({
    id: 'zs13', karte: 'stueckliste', stufe: 2, familie: 'rechnen', src: 'nach Buchseite Passfeder und Keil',
    title: 'Passfederbezeichnung lesen',
    gen: () => ({ bh: pick(PF), L: pick(PFL), o: reihen() }),
    draw: () => passfederBild(),
    text: (p) => `In der Stückliste steht: <b>Passfeder DIN 6885-A ${p.bh[0]}×${p.bh[1]}×${p.L}</b>.`,
    asks: (p) => [
      { k: 'a) Breite b', unit: 'mm', v: p.bh[0] },
      { k: 'b) Höhe h', unit: 'mm', v: p.bh[1] },
      { k: 'c) Länge L', unit: 'mm', v: p.L },
      wahl('d) Was bedeutet «A»?', p.o[0], 'Form A: beide Enden rund (rundstirnig)', [
        ['Form A: beide Enden gerade (geradstirnig)', 'Geradstirnig ist Form B.'],
        ['Form A: mit Anzug 1:100 auf der Oberseite', 'Einen Anzug hat der Keil, nicht die Passfeder.'],
        ['Form A: mit Gewindebohrung zum Abdrücken', 'Das A sagt nur, wie die Enden geformt sind.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: p.L, msg: 'Die Reihenfolge ist b × h × L. Die Länge kommt zuletzt.' }],
    tipps: () => ['Reihenfolge: Breite × Höhe × Länge.', 'Breite und Höhe hängen vom Wellendurchmesser ab (Tabellenbuch).', 'Form A ist rundstirnig wie im Bild.'],
    loesung: (p) => [`a) b = ${p.bh[0]} mm, b) h = ${p.bh[1]} mm, c) L = ${p.L} mm, d) Form A = rundstirnig.`, 'Für die Passfeder ist keine Abkürzung vorgesehen.'],
  }),

  task({
    id: 'zs14', karte: 'stueckliste', stufe: 2, familie: 'begruenden',
    title: 'Passfeder oder Keil?',
    gen: () => ({ o: reihen() }),
    draw: () => passfederBild(true),
    text: () => 'Dieses Teil hat auf der Oberseite einen Anzug 1:100.',
    asks: (p) => [
      wahl('a) Was ist es?', p.o[0], 'Keil', [['Passfeder', 'Die Passfeder hat keinen Anzug. Oben und unten sind parallel.'], ['Scheibenfeder', 'Eine Scheibenfeder hat die Form eines Kreisabschnitts.']]),
      wahl('b) Wie überträgt dieses Teil das Drehmoment?', p.o[1], 'Es verspannt Welle und Nabe über Ober- und Unterseite.', [
        ['Es drückt nur mit den Seitenflächen gegen die Nut.', 'So arbeitet die Passfeder. Sie hat oben Spiel.'],
        ['Es hält die Nabe nur axial auf der Welle fest.', 'Axial sichert ein Sicherungsring. Der Keil überträgt auch Drehmoment.'],
        ['Es zentriert die Nabe genau auf der Welle.', 'Der Keil drückt die Nabe einseitig weg, er zentriert nicht.'],
      ]),
    ],
    tipps: () => ['Anzug 1:100 heisst: Auf 100 mm Länge wird das Teil 1 mm höher.', 'Ein Teil mit Anzug schlägt man ein, es klemmt.', 'Die Passfeder sitzt nur seitlich satt, oben hat sie Spiel.'],
    loesung: () => ['a) Keil (z. B. Keil DIN 6886-A 14×9×50).', 'b) Der Keil wird eingetrieben und verspannt Welle und Nabe. Die Passfeder überträgt das Moment nur über die Seitenflächen (Formschluss).'],
  }),

  task({
    id: 'zs15', karte: 'stueckliste', stufe: 2, familie: 'bild', src: 'nach Buchseite Radial-Wellendichtring',
    title: 'Radial-Wellendichtring lesen',
    gen: () => ({ r: pick(RW), pf: pick([true, false]), o: reihen() }),
    draw: (p) => rwdrSymbol(p.pf),
    text: (p) => `Bezeichnung: <b>RWDR DIN 3760-A ${p.r[0]}×${p.r[1]}×${p.r[2]}-NBR</b>. Rechts das vereinfachte Symbol${p.pf ? ' mit Pfeil' : ''}.`,
    asks: (p) => [
      { k: 'a) Wellendurchmesser', unit: 'mm', v: p.r[0] },
      { k: 'b) Aussendurchmesser (Bohrung)', unit: 'mm', v: p.r[1] },
      wahl('c) Was zeigt ein Pfeil im Symbol?', p.o[0], 'die Dichtrichtung', [
        ['die Drehrichtung der Welle', 'Die Drehrichtung zeigt man nicht im Dichtungssymbol.'],
        ['die Einbaurichtung beim Einpressen', 'Der Pfeil sagt, wohin die Dichtung dichtet.'],
        ['die Lage der Feder in der Lippe', 'Die Feder zeigt nur die ausführliche Darstellung.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: p.r[1], msg: 'Zuerst kommt der Innendurchmesser = Wellendurchmesser, dann der Aussendurchmesser.' }],
    tipps: () => ['Reihenfolge: Welle × Aussendurchmesser × Breite.', 'Der Ring sitzt aussen in einer Passbohrung, innen läuft die Welle.', 'NBR ist der Werkstoff der Dichtlippe.'],
    loesung: (p) => [`a) ${p.r[0]} mm, b) ${p.r[1]} mm, Breite ${p.r[2]} mm, NBR = Werkstoff.`, 'c) Der Pfeil zeigt die Dichtrichtung. Die federbelastete Dichtlippe zeigt zur abzudichtenden Seite (meist zum Öl).'],
  }),

  task({
    id: 'zs16', karte: 'stueckliste', stufe: 2, familie: 'begruenden', src: 'nach Buch 9.3.7 Dichtungen',
    title: 'O-Ring: statisch oder dynamisch?',
    gen: () => ({ o: reihen() }),
    draw: () => oringBild(),
    text: () => 'Bezeichnung: <b>O-Ring ISO 3601-1-016B-15,60x1,78-N-NBR70</b>.',
    asks: (p) => [
      wahl('a) Was bedeutet 15,60 x 1,78?', p.o[0], 'Innendurchmesser 15,6 mm und Schnurstärke 1,78 mm', [
        ['Aussendurchmesser 15,6 mm und Nuttiefe 1,78 mm', 'Der erste Wert ist der Innendurchmesser.'],
        ['Wellendurchmesser 15,6 mm und Nutbreite 1,78 mm', 'Die Werte beschreiben den Ring selbst, nicht die Nut.'],
        ['Innendurchmesser 15,6 mm und Härte 1,78 Shore', 'Die Härte steckt in NBR70.'],
      ]),
      wahl('b) Wann ist eine Dichtung dynamisch?', p.o[1], 'Die abgedichteten Teile bewegen sich gegeneinander.', [
        ['Die Dichtung wird nur einmal eingebaut und nie gewechselt.', 'Das hat mit statisch oder dynamisch nichts zu tun.'],
        ['Die Teile stehen still, zum Beispiel bei einem Deckel.', 'Das ist eine statische Dichtung.'],
        ['Die Dichtung ist aus einem besonders weichen Gummi.', 'Es geht um die Bewegung, nicht um den Werkstoff.'],
      ]),
      wahl('c) Wie wird der O-Ring im Schnitt schraffiert?', p.o[2], 'mit Kunststoff-Schraffur (Kreuzschraffur)', [
        ['mit der gleichen Schraffur wie Stahl', 'Gummi und Kunststoff haben eine eigene Schraffur.'],
        ['gar nicht, weil er voll ist', 'Nicht geschnitten werden Wellen, Schrauben und Wälzkörper. Den O-Ring zeichnet man im Vollschnitt.'],
        ['ganz schwarz ausgefüllt', 'Schwarz füllt man nur sehr dünne Querschnitte.'],
      ]),
    ],
    tipps: () => ['O-Ringe gibt es für statische und für dynamische Abdichtung.', 'Ein Deckel bewegt sich nicht, ein Kolben schon.', 'Die Kreuzschraffur steht für Kunststoff und Gummi.'],
    loesung: () => ['a) Innendurchmesser d1 = 15,6 mm, Schnurstärke d2 = 1,78 mm, NBR70 = Werkstoff.', 'b) Dynamisch: Die Teile bewegen sich gegeneinander (Welle, Kolben). Statisch: Sie stehen still (Deckel, Flansch).', 'c) Im Vollschnitt mit Kunststoff-Schraffur. Für den O-Ring ist keine Abkürzung vorgesehen.'],
  }),
];
