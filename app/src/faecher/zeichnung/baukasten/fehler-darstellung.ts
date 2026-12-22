// Karte «Fehler antippen: Darstellung»: aus einem Vorrat von 5–7 Fehlern werden jedes Mal 3 gezogen. Bilder: bilder-fehler-darstellung.ts.
// Normstellen: NA = Normen-Auszug 2018, TB = Tabellenbuch Metall 48. Aufl. Seite steht bei jeder Aufgabe.
import { task, type Stufe, type Task, type TippStelle } from '../../../core/types';
import { mischen } from '../../../core/zahl';
import { buchse, dreiAnsichten, huelse, innengewinde, konsole, lagerung, schnittverlauf, schraube, winkelblockRaum, type Fehler } from './bilder-fehler-darstellung';

interface Pv { f: string[]; m: boolean }

/** Stelle im Vorrat. Mit `grund` und `falsch` kann hier ein Fehler stecken, sonst ist sie immer richtig. */
interface St {
  id: string;
  name: string;
  /** [x, y] oder [x, y, x2, y2], bei anderer Lage je nach Fehlern eine Funktion */
  pos: number[] | ((f: Fehler) => number[]);
  /** Weitere Orte für dieselbe Stelle, gleiche Schreibweise wie pos */
  auch?: number[][] | ((f: Fehler) => number[][]);
  ok: string;
  grund?: number;
  falsch?: string;
  /** Fangradius, Standard 26. Grösser bei Flächen, kleiner bei Linien neben einer Fläche. */
  r?: number;
  /** Stelle nur anbieten, wenn diese Bedingung stimmt */
  nur?: (f: Fehler) => boolean;
}

interface Bau {
  id: string; stufe: Stufe; title: string; teil: string; gruende: string[]; stellen: St[];
  bild: (f: Fehler, spiegel: boolean) => SVGSVGElement;
  /** Fehler, die nicht zusammen vorkommen */
  nichtMit?: [string, string][];
  spiegeln?: boolean;
  tipps: string[];
  draw?: () => SVGSVGElement;
}

/** 3 Fehler ziehen: höchstens 2 mit dem gleichen Grund, keine Paare aus `nichtMit`. */
function ziehe(b: Bau): string[] {
  const f: St[] = [];
  for (const s of mischen(b.stellen.filter((x) => x.falsch))) {
    if (f.length === 3) break;
    if (f.filter((x) => x.grund === s.grund).length >= 2) continue;
    if (b.nichtMit?.some(([p, q]) => (p === s.id && f.some((x) => x.id === q)) || (q === s.id && f.some((x) => x.id === p)))) continue;
    f.push(s);
  }
  return f.map((s) => s.id);
}

function bau(b: Bau): Task {
  const stellen = (p: Pv): TippStelle[] => {
    const f = new Set(p.f), X = (x: number) => (p.m ? 640 - x : x);
    return b.stellen.filter((s) => !s.nur || s.nur(f)).map((s) => {
      const [x, y, x2, y2] = typeof s.pos === 'function' ? s.pos(f) : s.pos;
      const da = f.has(s.id), weitere = typeof s.auch === 'function' ? s.auch(f) : s.auch;
      const auch = weitere?.map((q) => (q.length > 2 ? [X(q[0]), q[1], X(q[2]), q[3]] : [X(q[0]), q[1]]) as [number, number] | [number, number, number, number]);
      return { id: s.id, name: s.name, x: X(x), y, ...(x2 === undefined ? {} : { x2: X(x2), y2 }), ...(auch?.length ? { auch } : {}), ...(s.r ? { r: s.r } : {}), ...(da ? { fehler: true, grund: s.grund, msg: s.falsch! } : { msg: s.ok }) };
    });
  };
  return task<Pv>({
    id: b.id, karte: 'fehler-bild', stufe: b.stufe, familie: 'fehler', title: b.title,
    gen: () => ({ f: ziehe(b), m: !!b.spiegeln && Math.random() < 0.5 }),
    ...(b.draw ? { draw: b.draw } : {}),
    text: () => `${b.teil} In der Zeichnung stecken <b>3 Fehler</b>. Tippe sie an und wähle den Grund.`,
    asks: (p) => [{
      kind: 'fehlerbild' as const, k: 'Fehler antippen', gruende: b.gruende, stellen: stellen(p),
      basis: () => b.bild(new Set(p.f), p.m), korrigiert: () => b.bild(new Set(), p.m),
    }],
    tipps: () => b.tipps,
    loesung: (p) => p.f.map((id) => { const s = b.stellen.find((x) => x.id === id)!; return `<b>${s.name}:</b> ${s.falsch}`; }),
  });
}

export const AUFGABEN: Task[] = [
  // Umlaufkanten: TB S. 75. Schraffur 45°, gleiches Teil gleich: NA S. 53, TB S. 74.
  bau({
    id: 'bg1', stufe: 1, title: 'Buchse im Vollschnitt', spiegeln: true, bild: buchse,
    teil: 'Eine Buchse mit Bund, ganz geschnitten. Die Bohrung hat zwei Durchmesser. Alles ist rund.',
    gruende: ['Kante fehlt', 'Kante zu viel', 'Hohlraum schraffiert', 'Mittellinie fehlt', 'Schraffurwinkel falsch', 'Verdeckte Kante gezeichnet'],
    nichtMit: [['hohl', 'achse']],
    stellen: [
      { id: 'hohl', name: 'Grosse Bohrung', pos: [365, 160, 415, 160], nur: (f) => f.has('hohl'), ok: 'Die Bohrung ist leer.', grund: 2, falsch: 'In der Bohrung ist kein Werkstoff. Nur geschnittener Werkstoff wird schraffiert.' },
      { id: 'stufe', name: 'Stufe in der Bohrung', pos: [330, 116, 330, 204], ok: 'Hinter dem Schnitt sieht man die Stufe als breite Volllinie: richtig.', grund: 0, falsch: 'Hinter dem Schnitt sieht man die Stufe. Sie gibt eine breite Volllinie quer über die Bohrung.' },
      { id: 'stirn', name: 'Stirnseite bei der grossen Bohrung', pos: [450, 116, 450, 204], ok: 'Der Rand der Bohrung ist als Linie sichtbar: richtig.', grund: 0, falsch: 'Den hinteren Rand der Bohrung sieht man von der Seite als Linie. Die Stirnseite geht darum ganz durch.' },
      { id: 'achse', name: 'Mittellinie', pos: (f) => (f.has('hohl') ? [170, 160, 290, 160] : [180, 160, 285, 160]), auch: (f) => (f.has('hohl') ? [] : [[375, 160, 410, 160]]), ok: 'Strichpunktlinie schmal, ragt über das Teil hinaus: richtig.', grund: 3, falsch: 'Jedes runde Teil braucht eine Mittellinie: Strichpunktlinie schmal.' },
      { id: 'bund', name: 'Übergang Bund–Schaft in der Schnittfläche', pos: [190, 96, 190, 126], ok: 'Bund und Schaft sind ein Teil. In der Schnittfläche gibt es keine Kante: richtig.', grund: 1, falsch: 'Bund und Schaft sind ein Teil. Die Schnittfläche geht ohne Linie durch.' },
      { id: 'winkel', name: 'Untere Schnittfläche', pos: [170, 215, 430, 218], auch: [[160, 215, 160, 240]], ok: 'Schraffur schmal und unter 45°, gleich wie oben: richtig.', grund: 4, falsch: 'Die Schraffur liegt unter 45° zur Mittellinie. Im gleichen Teil ist sie überall gleich.' },
      { id: 'oben', name: 'Obere Schnittfläche', pos: [240, 110, 290, 110], auch: [[158, 85, 158, 112]], ok: 'Schraffur schmal und unter 45°: richtig.' },
      { id: 'klein', name: 'Rand der kleinen Bohrung', pos: [215, 188, 285, 188], ok: 'Hier trifft der Schnitt auf die Bohrung: breite Volllinie, richtig.' },
      { id: 'links', name: 'Stirnseite beim Bund', pos: [130, 130, 130, 190], ok: 'Die Stirnseite geht als breite Volllinie ganz durch: richtig.' },
      { id: 'mantel', name: 'Umriss des Schafts', pos: [340, 88, 420, 88], ok: 'Sichtbarer Umriss als breite Volllinie: richtig.' },
    ],
    tipps: ['Wo ist Werkstoff geschnitten und wo ist Luft?', 'Stell dir vor, du schaust in die halbe Buchse. Welche Ränder siehst du hinten?'],
  }),
  // Halbschnitt: NA S. 50 (Trennung durch Mittellinie), S. 51 (keine verdeckten Kanten), TB S. 74/75.
  bau({
    id: 'bg2', stufe: 2, title: 'Hülse im Halbschnitt', spiegeln: true, bild: huelse,
    teil: 'Eine Hülse mit Bund. Oben ist die Ansicht, unten der Schnitt.',
    gruende: ['Falsche Linienart', 'Kante fehlt', 'Verdeckte Kanten zu viel', 'Ansicht schraffiert', 'Schraffur fehlt', 'Spiel fehlt'],
    stellen: [
      { id: 'trenn', name: 'Trennung zwischen Ansicht und Schnitt', pos: [222, 170, 292, 170], auch: [[160, 170, 175, 170], [348, 170, 405, 170]], ok: 'Ansicht und Schnitt sind durch die Mittellinie getrennt: richtig.', grund: 0, falsch: 'Ansicht und Schnitt trennt die Mittellinie, nicht eine Volllinie. Das Teil ist ja nicht wirklich zersägt.' },
      { id: 'verdeckt', name: 'Bohrung in der Ansichtshälfte', pos: [235, 132, 405, 118], auch: (f) => (f.has('verdeckt') ? [[145, 132, 180, 132], [320, 118, 320, 145]] : []), ok: 'Die Ansichtshälfte zeigt keine verdeckten Kanten: richtig.', grund: 2, falsch: 'Im Halbschnitt zeichnet man keine verdeckten Kanten. Die Schnitthälfte zeigt die Bohrung schon.' },
      { id: 'absatz', name: 'Absatz am Bund in der Ansicht', pos: [200, 86, 200, 142], ok: 'Absatzkante als breite Volllinie bis zur Mittellinie: richtig.', grund: 1, falsch: 'Am Absatz liegt eine Ringfläche. In der Ansicht gibt sie eine breite Volllinie bis zur Mittellinie.' },
      { id: 'stufe', name: 'Stufe in der Bohrung', pos: [320, 186, 320, 226], ok: 'Die Kante hinter dem Schnitt geht bis zur Mittellinie: richtig.', grund: 1, falsch: 'Hinter dem Schnitt sieht man die Stufe. Die Kante geht bis zur Mittellinie.' },
      { id: 'ansicht', name: 'Bund in der Ansicht', pos: (f) => [165, 80, 165, f.has('verdeckt') ? 100 : 130], ok: 'In der Ansicht ist nichts geschnitten, also keine Schraffur: richtig.', grund: 3, falsch: 'In der oberen Hälfte ist nichts geschnitten. Schraffur gehört nur in die Schnitthälfte.' },
      { id: 'leer', name: 'Bund im Schnitt', pos: [165, 235, 165, 262], ok: 'Geschnittener Werkstoff ist schraffiert: richtig.', grund: 4, falsch: 'Auch der Bund ist geschnitten. Alle Schnittflächen eines Teils werden gleich schraffiert.' },
      { id: 'wand', name: 'Wand im Schnitt', pos: [235, 232, 295, 232], ok: 'Schraffur schmal unter 45°: richtig.' },
      { id: 'ende', name: 'Stirnseite am Schaft', pos: [430, 185, 430, 235], ok: 'Breite Volllinie über die ganze Höhe: richtig.' },
      { id: 'mantel', name: 'Umriss des Schafts in der Ansicht', pos: [265, 86, 375, 86], ok: 'Sichtbarer Umriss als breite Volllinie: richtig.' },
    ],
    tipps: ['Prüfe zuerst nur die obere Hälfte: Was sieht man von aussen?', 'Prüfe dann die untere Hälfte. Ist jede Schnittfläche und jede Stufe gezeichnet?'],
  }),
  // Schraube nicht längs geschnitten: NA S. 51, TB S. 75. Aussengewinde verdeckt Innengewinde: NA S. 83. Nachbarteile: NA S. 53.
  bau({
    id: 'bg3', stufe: 2, title: 'Schraube im Schnitt', bild: schraube, nichtMit: [['spiel', 'kern']],
    teil: 'Eine Zylinderschraube hält einen Deckel auf einer Platte. Der Deckel hat ein Durchgangsloch, die Platte ein Gewinde. (Der Innensechskant ist weggelassen.)',
    gruende: ['Nicht längs schneiden', 'Gleiche Schraffur', 'Spiel fehlt', 'Kante fehlt', 'Kante zu viel', 'Falsche Linienart'],
    stellen: [
      { id: 'voll', name: 'Schraube', pos: [300, 72, 300, 116], auch: [[300, 232, 300, 280]], ok: 'Die Schraube ist nicht geschnitten: richtig.', grund: 0, falsch: 'Schrauben werden in Längsrichtung nicht geschnitten. Also keine Schraffur.' },
      { id: 'gleich', name: 'Schraffur von Deckel und Platte', pos: [205, 150, 205, 250], auch: [[240, 130, 240, 175], [395, 130, 395, 165], [170, 245, 240, 340], [370, 245, 430, 340]], ok: 'Zwei Teile, zwei Richtungen: richtig.', grund: 1, falsch: 'Deckel und Platte sind zwei Teile. Sie brauchen verschiedene Richtungen oder Abstände.' },
      { id: 'spiel', name: 'Rechter Rand des Durchgangslochs', pos: (f) => (f.has('spiel') ? [334, 128, 334, 184] : [342, 122, 342, 142]), ok: 'Zwischen Schraube und Deckel ist Luft: richtig.', grund: 2, falsch: 'Das Durchgangsloch ist grösser als die Schraube. Zwischen beiden sieht man einen Spalt.' },
      { id: 'ende', name: 'Ende des Gewindes am Schaft', pos: [288, 150, 304, 150], ok: 'Ende der nutzbaren Gewindelänge als breite Volllinie: richtig.', grund: 3, falsch: 'Das Ende der nutzbaren Gewindelänge ist eine breite Volllinie quer über den Schaft.' },
      { id: 'fuge', name: 'Schraube auf Höhe der Trennfuge', pos: [284, 200, 302, 200], ok: 'Die Schraube liegt vor der Trennfuge: keine Linie, richtig.', grund: 4, falsch: 'Die Schraube verdeckt die Trennfuge. Die Linie hört an der Schraube auf.' },
      { id: 'kern', name: 'Rechte Kernlinie der Schraube', r: 16, pos: (f) => (f.has('spiel') ? [322, 222, 322, 285] : [322, 176, 322, 285]), ok: 'Aussengewinde: Kern als schmale Volllinie, richtig.', grund: 5, falsch: 'Beim Aussengewinde ist der Kerndurchmesser eine schmale Volllinie. Das gilt auch im Gewindeloch.' },
      { id: 'frei', name: 'Ende des Innengewindes in der Platte', pos: [282, 324, 318, 324], ok: 'Ende der nutzbaren Gewindelänge als breite Volllinie: richtig.' },
      { id: 'trenn', name: 'Trennfuge neben der Schraube', pos: [385, 200, 440, 200], ok: 'Zwischen zwei Teilen liegt eine breite Volllinie: richtig.' },
      { id: 'achse', name: 'Mittellinie', pos: [300, 24, 300, 36], ok: 'Strichpunktlinie schmal: richtig.' },
    ],
    tipps: ['Welche Teile werden längs nie geschnitten?', 'Was liegt vorne, die Schraube oder das Loch?', 'Vergleiche die linke und die rechte Seite der Schraube.'],
  }),
  // Innengewinde: NA S. 82 mit Fig. 82/3. Bezugspfeile: NA S. 50. Umlaufkante am Bohrkegel: TB S. 74/75.
  bau({
    id: 'bg4', stufe: 2, title: 'Grundgewinde: Schnitt und Ansicht', bild: innengewinde,
    teil: 'Ein Block mit einem Innengewinde, das nicht durchgeht. Links ist der Schnitt A–A, rechts die Ansicht auf das Gewindeloch.',
    gruende: ['Breit und schmal vertauscht', 'Schraffur endet falsch', 'Kante fehlt', '¾-Kreis nicht offen', 'Pfeil zeigt falsch', 'Kante zu viel'],
    nichtMit: [['kreis', 'tausch']],
    stellen: [
      { id: 'linien', name: 'Obere Gewindelinien im Schnitt', pos: [152, 127, 208, 127], ok: 'Innengewinde: Kern breit, Aussendurchmesser schmal, richtig.', grund: 0, falsch: 'Beim Innengewinde ist der Kern breit und der Gewindeaussendurchmesser schmal. Der Bohrer macht den Kern, das ist die echte Kante.' },
      { id: 'schraffur', name: 'Schraffur unter dem Gewinde', pos: [152, 216, 208, 216], ok: 'Die Schraffur geht über die schmale Linie bis zur breiten Kernlinie: richtig.', grund: 1, falsch: 'Die Schraffur geht über die schmale Linie bis zur breiten Kernlinie.' },
      { id: 'ende', name: 'Ende des Gewindes im Schnitt', pos: [235, 140, 235, 200], ok: 'Ende der nutzbaren Gewindelänge als breite Volllinie: richtig.', grund: 2, falsch: 'Das Ende der nutzbaren Gewindelänge ist eine breite Volllinie bis zum Gewindeaussendurchmesser.' },
      { id: 'kegel', name: 'Übergang zum Bohrkegel', pos: [272, 145, 272, 195], ok: 'Die Kante am Übergang zum Kegel ist gezeichnet: richtig.', grund: 2, falsch: 'Wo der Zylinder in den Kegel übergeht, sieht man hinten eine Kante. Sie geht quer über das Loch.' },
      { id: 'kreis', name: 'Äusserer Gewindekreis', pos: [507, 138], nur: (f) => !f.has('tausch'), auch: (f) => (f.has('kreis') ? [[441, 136], [441, 204], [509, 204], [475, 122], [475, 218], [427, 170], [523, 170]] : []), ok: 'Hier ist der ¾-Kreis offen: richtig.', grund: 3, falsch: 'Beim Innengewinde ist der äussere Kreis nur ein ¾-Kreis. Ein Viertel bleibt offen.' },
      { id: 'tausch', name: 'Breite und schmale Kreislinie', pos: [444, 201], nur: (f) => !f.has('kreis'), auch: (f) => (f.has('tausch') ? [[441, 136], [509, 138], [509, 204], [475, 122], [475, 218], [427, 170], [523, 170]] : [[441, 136], [509, 204]]), ok: 'Kern breit, aussen schmal: richtig.', grund: 0, falsch: 'Innen gehört der breite volle Kreis (Kern), aussen der schmale ¾-Kreis.' },
      { id: 'pfeil', name: 'Unterer Schnittpfeil', pos: (f) => (f.has('pfeil') ? [447, 290] : [503, 290]), ok: 'Er zeigt die gleiche Blickrichtung wie der obere Pfeil: richtig.', grund: 4, falsch: 'Beide Pfeile zeigen die gleiche Blickrichtung. Der untere Pfeil muss wie der obere nach links zeigen.' },
      { id: 'pfeilO', name: 'Oberer Schnittpfeil', pos: [503, 50], ok: 'Der Schnitt steht links, der Pfeil zeigt nach links: richtig.' },
      { id: 'name', name: 'Bezeichnung über dem Schnitt', pos: [230, 42], ok: 'Zwei gleiche Grossbuchstaben mit Strich: richtig.' },
      { id: 'umriss', name: 'Umriss des Blocks im Schnitt', pos: [330, 110, 330, 230], ok: 'Breite Volllinie: richtig.' },
    ],
    tipps: ['Beim Gewinde gilt: Die Kante, die man mit dem Finger fühlt, ist breit.', 'Vergleiche den Schnitt oben und unten.', 'Vergleiche die beiden Schnittpfeile.'],
  }),
  // Projektionsmethode 1: NA S. 45, Sinnbild TB S. 71. Linienarten: NA S. 40.
  bau({
    id: 'bg5', stufe: 1, title: 'Drei Ansichten eines Winkelblocks', bild: dreiAnsichten, draw: winkelblockRaum,
    teil: 'Der Winkelblock hat eine Bohrung, die durchgeht. Die Zeichnung zeigt Vorderansicht, Seitenansicht von links und Draufsicht nach <b>Projektionsmethode 1</b>.',
    gruende: ['Falsche Linienart', 'Kante fehlt', 'Mittellinie fehlt', 'Sinnbild falsch', 'Ansicht am falschen Ort', 'Kante zu viel'],
    nichtMit: [['sinn', 'lage']],
    stellen: (() => {
      const k = 1.3, d = (f: Fehler) => (f.has('lage') ? 185 : 0), dd = (f: Fehler) => (f.has('lage') ? -198 : 0);
      const st = (x1: number, y1: number, x2: number, y2: number, v: (f: Fehler) => number) => (f: Fehler) => [x1, y1 + v(f), x2, y2 + v(f)];
      const x = (a: number) => 110 + a * k;
      return [
        { id: 'bohrung', name: 'Bohrung in der Vorderansicht', pos: st(x(107), 155, x(143), 155, d), ok: 'Verdeckte Kanten als Strichlinie: richtig.', grund: 0, falsch: 'Die Bohrung liegt im Innern. Verdeckte Kanten sind schmale Strichlinien.' },
        { id: 'absatz', name: 'Waagrechte Linie in der Seitenansicht', pos: st(378, 118, 498, 118, d), ok: 'Der tiefere Absatz liegt hinter dem hohen Teil: Strichlinie, richtig.', grund: 0, falsch: 'Von links steht der hohe Teil vorne. Der Absatz liegt dahinter und ist verdeckt: Strichlinie.' },
        { id: 'stufe', name: 'Stufe in der Draufsicht', pos: st(x(90), 260, x(90), 345, dd), ok: 'Die Stufe ist von oben sichtbar: breite Volllinie, richtig.', grund: 1, falsch: 'Von oben sieht man die Stufe zwischen hoher und tiefer Fläche. Dort gehört eine breite Volllinie hin.' },
        { id: 'mitte', name: 'Mitte der Bohrung in der Draufsicht', pos: (f: Fehler) => [x(125), 303 + dd(f)], ok: 'Der Kreis hat ein Mittellinienkreuz: richtig.', grund: 2, falsch: 'Jede Bohrung braucht in der Kreisansicht zwei Mittellinien, die sich in der Mitte kreuzen.' },
        { id: 'sinn', name: 'Sinnbild der Projektionsmethode', pos: (f: Fehler) => (f.has('lage') ? [434, 105, 474, 105] : [434, 325, 474, 325]), ok: 'Links der Kegelstumpf, rechts die Kreise: Methode 1, richtig.', grund: 3, falsch: 'Das ist das Sinnbild der Methode 3. Bei Methode 1 steht der Kegelstumpf links und die Kreise rechts.' },
        { id: 'lage', name: 'Draufsicht', pos: (f: Fehler) => [165, 303 + dd(f)], auch: (f: Fehler) => [[135, 275 + dd(f), 195, 275 + dd(f)], [135, 330 + dd(f), 195, 330 + dd(f)]], ok: 'Die Draufsicht steht unter der Vorderansicht: bei Methode 1 richtig.', grund: 4, falsch: 'Bei Methode 1 steht die Draufsicht unter der Vorderansicht. Oben steht sie bei Methode 3.' },
        { id: 'umriss', name: 'Umriss der Seitenansicht', pos: st(385, 40, 490, 40, d), ok: 'Sichtbarer Umriss, gleich hoch wie die Vorderansicht: richtig.' },
        { id: 'treppe', name: 'Absatz in der Vorderansicht', pos: st(x(90), 55, x(90), 95, d), ok: 'Sichtbare Kante als breite Volllinie: richtig.' },
        { id: 'saAchse', name: 'Bohrung in der Seitenansicht', pos: st(415, 160, 461, 160, d), ok: 'Verdeckte Kanten als Strichlinie, dazu die Mittellinie: richtig.' },
      ];
    })(),
    tipps: ['Nimm das Raumbild und schau nacheinander von vorne, von links und von oben.', 'Was siehst du direkt, was liegt dahinter?', 'Prüfe auch, wo die Ansichten stehen und welches Sinnbild dabei ist.'],
  }),
  // Rippe nicht längs geschnitten: NA S. 51, TB S. 75. Umlaufkanten: TB S. 75. Linien: NA S. 40.
  bau({
    id: 'bg6', stufe: 3, title: 'Konsole mit Rippe', bild: konsole,
    teil: 'Eine Konsole aus einem Stück: Wand mit Querbohrung, Grundplatte mit Bohrung und dazwischen eine Rippe. Der Schnitt A–A geht längs durch die Rippe. Unten ist die Draufsicht.',
    gruende: ['Nicht längs schneiden', 'Kante fehlt', 'Kante zu viel', 'Hohlraum schraffiert', 'Falsche Linienart', 'Mittellinie fehlt'],
    stellen: [
      { id: 'rippe', name: 'Rippe im Schnitt', r: 34, pos: [228, 210, 280, 218], auch: [[222, 190, 222, 222]], ok: 'Die Rippe ist längs getroffen und bleibt ohne Schraffur: richtig.', grund: 0, falsch: 'Rippen werden in Längsrichtung nicht geschnitten. Sonst sieht das Teil massiv aus.' },
      { id: 'stirn', name: 'Rand der Querbohrung an der linken Wandseite', pos: [150, 98, 150, 146], ok: 'Der Rand der Bohrung ist als Linie sichtbar: richtig.', grund: 1, falsch: 'Den hinteren Rand der Bohrung sieht man als Linie. Die Kante geht ganz durch.' },
      { id: 'fuge', name: 'Ecke zwischen Wand und Grundplatte', pos: [200, 256, 200, 278], ok: 'Ein Stück, keine Linie in der Schnittfläche: richtig.', grund: 2, falsch: 'Die Konsole ist ein Stück. In der Schnittfläche gibt es keine Linie zwischen Wand und Platte.' },
      { id: 'loch', name: 'Bohrung in der Grundplatte im Schnitt', pos: [415, 252, 415, 270], ok: 'Die Bohrung ist leer: richtig.', grund: 3, falsch: 'In der Bohrung ist kein Werkstoff, also keine Schraffur.' },
      { id: 'quer', name: 'Querbohrung in der Draufsicht', pos: [172, 388, 172, 432], ok: 'Von oben verdeckt: Strichlinien, richtig.', grund: 4, falsch: 'Von oben liegt die Querbohrung im Innern der Wand. Verdeckte Kanten sind schmale Strichlinien.' },
      { id: 'mitte', name: 'Mitte der Bohrung in der Draufsicht', pos: [415, 410], ok: 'Der Kreis hat ein Mittellinienkreuz: richtig.', grund: 5, falsch: 'Jeder Kreis einer Bohrung braucht zwei Mittellinien, die sich in der Mitte kreuzen.' },
      { id: 'platte', name: 'Schnittfläche von Wand und Grundplatte', pos: [270, 262, 350, 262], auch: [[175, 165, 175, 230]], ok: 'Geschnitten und schraffiert: richtig.' },
      { id: 'rippeD', name: 'Rippe in der Draufsicht', pos: [250, 410, 330, 410], ok: 'Zwei sichtbare Kanten als breite Volllinien: richtig.' },
      { id: 'pfeil', name: 'Linker Schnittpfeil', pos: [123, 432], ok: 'Blick von vorne auf den Schnitt: richtig.' },
      { id: 'pfeilR', name: 'Rechter Schnittpfeil', pos: [477, 432], ok: 'Gleiche Blickrichtung wie links: richtig.' },
    ],
    tipps: ['Nicht alles, was die Schnittebene trifft, wird schraffiert.', 'Die Konsole besteht aus nur einem Stück. Wo dürfen dann keine Linien sein?', 'Prüfe in der Draufsicht: Was sieht man von oben, was liegt innen?'],
  }),
  // Schnittverlauf: NA S. 50 mit Fig. 50/1, TB S. 74. Gleiche Schraffur im gleichen Teil: NA S. 53.
  bau({
    id: 'bg7', stufe: 3, title: 'Schnittverlauf durch eine Platte', bild: schnittverlauf,
    teil: 'Eine Platte mit einer Senkung und einer Bohrung. Der Schnitt A–A läuft durch zwei parallele Ebenen. Er steht unter der Vorderansicht (Projektionsmethode 1, Blick von oben).',
    gruende: ['Kante zu viel', 'Kante fehlt', 'Pfeil zeigt falsch', 'Umlenkung fehlt', 'Falsche Buchstaben', 'Schraffur ungleich'],
    stellen: [
      { id: 'ebene', name: 'Wechsel der Schnittebene im Schnitt', pos: [320, 340, 320, 382], ok: 'Am Wechsel der Ebene gibt es keine Kante: richtig.', grund: 0, falsch: 'Der Wechsel der Ebene ist nur gedacht. Am Werkstück ist dort keine Kante, also auch keine Linie.' },
      { id: 'senkung', name: 'Absatz der Senkung im Schnitt', pos: [218, 366, 252, 366], ok: 'Die Kante läuft quer über das Loch: richtig.', grund: 1, falsch: 'Hinter dem Schnitt sieht man den Absatz der Senkung. Die Kante läuft quer über das Loch.' },
      { id: 'pfeil', name: 'Rechter Schnittpfeil', pos: (f) => (f.has('pfeil') ? [495, 222] : [495, 160]), ok: 'Er zeigt nach unten wie der linke: richtig.', grund: 2, falsch: 'Beide Pfeile zeigen in die gleiche Richtung. Hier schaut man von oben, also nach unten.' },
      { id: 'knick', name: 'Umlenkung des Schnittverlaufs', pos: [320, 128, 320, 178], ok: 'Die Umlenkstellen sind kurze breite Volllinien: richtig.', grund: 3, falsch: 'Wo die Ebene die Richtung ändert, stehen kurze breite Volllinien. Sonst weiss niemand, wo der Schnitt umlenkt.' },
      { id: 'name', name: 'Bezeichnung über dem Schnitt', pos: [306, 304, 334, 304], ok: 'Gleiche Buchstaben wie an der Schnittlinie: richtig.', grund: 4, falsch: 'An der Schnittlinie steht zweimal A. Über dem Schnitt steht darum A–A.' },
      { id: 'schraffur', name: 'Schnittfläche rechts aussen', pos: [446, 345, 446, 375], ok: 'Gleiche Richtung wie im Rest der Platte: richtig.', grund: 5, falsch: 'Es ist nur ein Teil. Alle seine Schnittflächen sind in gleicher Richtung schraffiert.' },
      { id: 'pfeilL', name: 'Linker Schnittpfeil', pos: [145, 88], ok: 'Blick von oben, der Schnitt steht unten: bei Methode 1 richtig.' },
      { id: 'links', name: 'Schnittfläche links aussen', pos: [186, 345, 186, 375], ok: 'Schraffur schmal unter 45°: richtig.' },
      { id: 'loch', name: 'Bohrung im Schnitt', pos: [400, 345, 400, 375], ok: 'Leer, mit Mittellinie: richtig.' },
      { id: 'kreis', name: 'Senkung in der Vorderansicht', pos: [235, 115], ok: 'Zwei breite Kreise mit Mittellinienkreuz: richtig.' },
    ],
    tipps: ['Folge der Schnittlinie von links nach rechts. Sind alle Zeichen da?', 'Gibt es jede Linie im Schnitt auch am echten Werkstück?', 'Vergleiche immer zwei Seiten miteinander: Pfeile, Buchstaben, Schraffur.'],
  }),
  // Wellen und Wälzkörper nicht geschnitten: NA S. 51, TB S. 75 und S. 124. Nachbarteile: NA S. 53. Umlaufkanten: TB S. 75.
  bau({
    id: 'bg8', stufe: 3, title: 'Kugellager auf einer Welle', spiegeln: true, bild: lagerung,
    teil: 'Ein Rillenkugellager sitzt auf einer abgesetzten Welle in einem Gehäuse. Das Bild ist ein Schnitt. Die Passfedernut liegt vorne. (Deckel und Sicherung des Lagers sind weggelassen.)',
    gruende: ['Nicht schneiden', 'Gleiche Schraffur', 'Kante fehlt', 'Kante zu viel', 'Falsche Linienart', 'Mittellinie fehlt'],
    stellen: [
      { id: 'kugel', name: 'Obere Kugel', pos: [227.5, 117], ok: 'Wälzkörper werden nicht geschnitten: richtig.', grund: 0, falsch: 'Kugeln haben keinen Hohlraum. Wälzkörper werden nicht geschnitten und nicht schraffiert.' },
      { id: 'welle', name: 'Welle beim Bund', r: 45, pos: [150, 152, 180, 152], auch: [[158, 225, 182, 225], [270, 160, 270, 220], [310, 163, 450, 163], [310, 217, 450, 217]], ok: 'Wellen werden längs nicht geschnitten: richtig.', grund: 0, falsch: 'Wellen werden in Längsrichtung nicht geschnitten. Also keine Schraffur.' },
      { id: 'gleich', name: 'Schraffur von Gehäuse und Aussenring', pos: [227.5, 62, 227.5, 92], auch: [[200, 62, 280, 62], [200, 318, 280, 318], [227.5, 288, 227.5, 318]], ok: 'Zwei Teile, zwei Richtungen: richtig.', grund: 1, falsch: 'Gehäuse und Aussenring sind zwei Teile. Sie brauchen verschiedene Richtungen oder Abstände.' },
      { id: 'absatz', name: 'Wellenabsatz nach dem Lager', r: 16, pos: [290, 156, 290, 224], ok: 'Absatzkante als breite Volllinie: richtig.', grund: 2, falsch: 'Am Absatz liegt eine Ringfläche. In der Ansicht gibt sie eine breite Volllinie über den ganzen grösseren Durchmesser.' },
      { id: 'rand', name: 'Oberer Rand der grossen Gehäusebohrung', pos: [300, 96, 300, 124], ok: 'Der hintere Rand der Bohrung ist sichtbar: richtig.', grund: 2, falsch: 'Den hinteren Rand der Gehäusebohrung sieht man als Linie. Sie geht bis zur Welle.' },
      { id: 'durch', name: 'Welle an der Seite des Lagers', r: 16, pos: [250, 156, 250, 224], ok: 'Die Welle liegt vor dem Lager: keine Linie, richtig.', grund: 3, falsch: 'Die Welle verdeckt das Lager dahinter. Die Lagerkante hört an der Welle auf.' },
      { id: 'nut', name: 'Passfedernut', r: 16, pos: [360, 190, 425, 190], ok: 'Von vorne sichtbar: breite Volllinie, richtig.', grund: 4, falsch: 'Die Nut liegt vorne und ist sichtbar. Sichtbare Kanten sind breite Volllinien.' },
      { id: 'kugelU', name: 'Untere Kugel', pos: [227.5, 263], ok: 'Nicht schraffiert, mit Mittellinienkreuz: richtig.' },
      { id: 'bruch', name: 'Ende der abgebrochenen Welle', r: 14, pos: [123, 160, 137, 220], ok: 'Bruchlinie von Hand als schmale Volllinie: richtig.' },
      { id: 'schulter', name: 'Wellenschulter vor dem Lager', r: 16, pos: [205, 165, 205, 215], ok: 'Absatzkante als breite Volllinie: richtig.' },
    ],
    tipps: ['Welche Teile haben keinen Hohlraum? Sie werden längs nicht geschnitten.', 'Vergleiche oben und unten: Wo ist etwas anders?', 'Die Welle liegt vorne. Was verdeckt sie?'],
  }),
];
