// Bild-Erklärung «Lager im Schnitt: Training»: la84 bis la93.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { B as LB, C, marke, ring, tafel, vergleich, wort } from './erklaerung-bilder';
import * as T from './training-a-bilder';
import type { Dir, LTyp } from './training-a-bilder';
import * as G from './training-b-bilder';
import { mutterWeg, mutterWinkel } from './training-b';

const rund = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
const AB = 'AB', SEITE = { l: 'links', r: 'rechts' } as const, GEGEN: Record<Dir, Dir> = { l: 'r', r: 'l' };
const NAME: Record<LTyp, string> = {
  rille: 'Rillenkugellager', zylinder: 'Zylinderrollenlager', nadel: 'Nadellager', kegel: 'Kegelrollenlager', schraeg: 'Schrägkugellager', axialrille: 'Axial-Rillenkugellager', axialpendel: 'Axial-Pendelrollenlager',
};
/** Erkennen in zwei Blicken, dazu die nächste Verwechslung (gilt für jede Einbaulage). */
const SEHEN: Record<LTyp, [string, string]> = {
  rille: ['Du siehst eine Kugel. Beide Ringe haben auf beiden Seiten eine gleich hohe Schulter.', 'Beim Schrägkugellager fehlte an jedem Ring eine Schulter.'],
  schraeg: ['Du siehst eine Kugel. Jeder Ring hat nur auf einer Seite eine hohe Schulter, schräg gegenüber.', 'Beim Rillenkugellager wären alle Schultern gleich hoch.'],
  zylinder: ['Du siehst eine kurze, dicke Rolle, parallel zur Achse. Ein Ring ist ganz glatt.', 'Eine Nadel wäre viel länger als dick.'],
  nadel: ['Du siehst eine lange, dünne Rolle, parallel zur Achse. Das Lager ist sehr flach.', 'Beim Zylinderrollenlager wäre die Rolle kurz und dick.'],
  kegel: ['Du siehst eine Rolle, die leicht schräg liegt und auf einer Seite dicker ist. Die Ringe liegen um die Achse.', 'Beim Axial-Pendelrollenlager stünde sie etwa unter 45°.'],
  axialrille: ['Du siehst Kugeln zwischen zwei Scheiben. Die Scheiben stehen quer zur Achse.', 'Beim Rillenkugellager läge ein Ring innen und einer aussen.'],
  axialpendel: ['Du siehst Tonnenrollen etwa unter 45°. Die Bahn der Gehäusescheibe ist kugelig.', 'Beim Kegelrollenlager läge die Rolle nur leicht schräg.'],
};
const rollt = (t: LTyp) => t === 'zylinder' || t === 'nadel';

// ---------- la85 (wie FUSS in training-a.ts) ----------
const FUSS: { typ: LTyp; gross: boolean; wort: string; lage: string; grund: string; falsch: string }[] = [
  { typ: 'axialpendel', gross: false, wort: 'Säule', lage: 'Unter Last steht die Säule leicht schief.', grund: 'Hauptlast axial, und es gleicht die Schiefstellung aus', falsch: 'Das Kegelrollenlager braucht eine gerade Achse. Steht sie schief, tragen die Rollen nur an der Kante.' },
  { typ: 'axialpendel', gross: false, wort: 'Turbinenwelle', lage: 'Die lange Welle biegt sich ein wenig.', grund: 'Hauptlast axial, und es gleicht die Durchbiegung aus', falsch: 'Das Kegelrollenlager braucht eine gerade Achse. Biegt sie sich, tragen die Rollen nur an der Kante.' },
  { typ: 'kegel', gross: true, wort: 'Spindel', lage: 'Die kurze, steife Spindel bleibt gerade und muss genau laufen.', grund: 'Radial und axial gross, die Achse wird genau geführt', falsch: 'Das Axial-Pendelrollenlager trägt radial nur wenig. Der lange Pfeil quer zur Achse wäre zu viel.' },
  { typ: 'kegel', gross: true, wort: 'Kegelradwelle', lage: 'Gehäuse und Welle fluchten genau. Nichts steht schief.', grund: 'Radial und axial gross, die Achse wird genau geführt', falsch: 'Das Axial-Pendelrollenlager trägt radial nur wenig. Der lange Pfeil quer zur Achse wäre zu viel.' },
];
const MERK85: Record<string, string> = { axialpendel: 'Rolle etwa 45° schräg, Gehäusescheibe mit kugeliger Laufbahn', kegel: 'Rolle steht steil und nur leicht schräg, Ringe um die Achse' };

// ---------- la87 (wie FALL in training-a.ts) ----------
type Fall = { r: 0 | 1 | 2 | 3; a: 0 | 1 | 2 | 3; beide?: boolean; typ: LTyp; falsch: [LTyp, boolean][]; nah: number; grund: string; brauch: string; zusatz: string };
const FALL: Fall[] = [
  { r: 3, a: 3, typ: 'kegel', falsch: [['kegel', true], ['zylinder', false], ['axialrille', false]], nah: 0, grund: 'Es stützt axial nur die Gegenrichtung', brauch: 'Beide Pfeile sind lang. Das Lager muss radial und axial viel tragen.', zusatz: 'Das zweite Lager sitzt gegengleich und hält die andere Richtung.' },
  { r: 3, a: 0, typ: 'zylinder', falsch: [['rille', false], ['axialrille', false], ['kegel', false]], nah: 0, grund: 'Es hält die Welle axial beidseitig fest', brauch: 'Nur quer zur Achse ist ein Pfeil. Längs darf das Lager gar nichts festhalten, denn die Welle muss sich im Lager dehnen können.', zusatz: 'Bei einem Loslager ist «keine Axialkraft» also ein Vorteil.' },
  { r: 1, a: 3, typ: 'axialpendel', falsch: [['axialpendel', true], ['axialrille', false], ['zylinder', false]], nah: 1, grund: 'Es nimmt überhaupt keine Radialkraft auf', brauch: 'Längs ein langer Pfeil, quer ein kurzer. Dazu biegt sich die Welle. Das Lager muss sich einstellen können.', zusatz: 'Die kugelige Bahn gleicht die leichte Biegung aus.' },
  { r: 0, a: 3, typ: 'axialrille', falsch: [['axialrille', true], ['zylinder', false], ['nadel', false]], nah: 2, grund: 'Es nimmt überhaupt keine Axialkraft auf', brauch: 'Nur längs zur Achse ist ein Pfeil. Radial trägt ein anderes Lager.', zusatz: 'Quer zur Achse stützt es nicht. Hier braucht es das auch nicht.' },
  { r: 2, a: 1, beide: true, typ: 'rille', falsch: [['schraeg', false], ['zylinder', false], ['axialrille', false]], nah: 1, grund: 'Es nimmt überhaupt keine Axialkraft auf', brauch: 'Längs kommen kleine Pfeile von beiden Seiten. Ein einziges Lager muss beide Richtungen halten.', zusatz: 'Die Kugel liegt in tiefen Rillen und stösst auf beiden Seiten an eine Schulter.' },
  { r: 2, a: 2, typ: 'schraeg', falsch: [['schraeg', true], ['zylinder', false], ['axialrille', false]], nah: 0, grund: 'Es stützt axial nur die Gegenrichtung', brauch: 'Beide Pfeile sind mittel. Das Lager muss radial und axial tragen und schnell laufen.', zusatz: 'Das zweite Lager sitzt gegengleich und hält die andere Richtung.' },
];
const F87 = (n: number): [number, number] => [n % 2 ? 330 : 14, n < 2 ? 424 : 660];

// ---------- la88 (wie THEMA und ANW in training-a.ts) ----------
type Thema = 'anlauf' | 'dreh' | 'wartung' | 'waerme' | 'stoss' | 'last';
const TH: Record<Thema, { b: 'g' | 'r'; kurz: string; warum: string; satz: string; g: string; r: string }> = {
  anlauf: { b: 'r', kurz: 'leichter Anlauf', warum: 'Kugeln rollen sofort, die Buchse startet mit Mischreibung', satz: 'Beim Start liegt die Welle in der Buchse noch auf dem Metall.', g: 'reibt am Anfang', r: 'rollt sofort' },
  dreh: { b: 'r', kurz: 'Drehzahl wechselt', warum: 'Der Ölfilm in der Buchse hängt von der Drehzahl ab', satz: 'Dreht die Welle langsam, reisst der Film ab. Den Kugeln ist die Drehzahl egal.', g: 'braucht Tempo', r: 'immer gleich' },
  wartung: { b: 'r', kurz: 'wenig Wartung', warum: 'Das abgedichtete Lager hat Fett für die ganze Lebensdauer', satz: 'Massive Bronze schmiert sich nicht selbst.', g: 'Fett nachfüllen', r: 'Fett ist drin' },
  waerme: { b: 'r', kurz: 'bleibt kühl', warum: 'Wälzreibung ist kleiner als Gleitreibung', satz: 'Weniger Reibung gibt weniger Wärme.', g: 'mehr Reibung', r: 'wenig Reibung' },
  stoss: { b: 'g', kurz: 'Stösse dämpfen', warum: 'Fläche und Schmierfilm dämpfen, Kugeln geben den Stoss weiter', satz: 'Harte Kugeln können dabei Dellen in die Rille schlagen.', g: 'Film dämpft', r: 'harte Kugeln' },
  last: { b: 'g', kurz: 'grosse Kraft', warum: 'Die Buchse trägt auf der Fläche, eine Kugel fast im Punkt', satz: 'Auf einer grossen Fläche verteilt sich die Kraft.', g: 'ganze Fläche', r: 'kleine Punkte' },
};
const ANW: { wahl: 'g' | 'r'; z: Thema[]; haupt: [Thema, Thema]; satz: string }[] = [
  { wahl: 'r', z: ['anlauf', 'dreh', 'wartung', 'stoss', 'waerme'], haupt: ['anlauf', 'wartung'], satz: 'Im Text steht: Am wichtigsten sind der leichte Anlauf und keine Wartung.' },
  { wahl: 'r', z: ['dreh', 'wartung', 'waerme', 'anlauf', 'stoss'], haupt: ['dreh', 'wartung'], satz: 'Im Text steht: Am wichtigsten sind der Lauf bei jeder Drehzahl und keine Wartung.' },
  { wahl: 'g', z: ['stoss', 'last', 'wartung', 'anlauf', 'waerme'], haupt: ['stoss', 'last'], satz: 'Im Text steht: Am wichtigsten sind harte Stösse und grosse Kraft bei wenig Platz.' },
  { wahl: 'g', z: ['last', 'stoss', 'anlauf', 'dreh', 'wartung'], haupt: ['stoss', 'last'], satz: 'Im Text steht: Am wichtigsten sind harte Stösse und grosse Kraft bei wenig Platz.' },
];
const GR = { g: 'Bronzebuchse', r: 'Rillenkugellager' } as const;

// ---------- la89, la90 ----------
const HALT: Record<G.Aussen, [string, string, string]> = {
  schulter: ['Gehäuseschulter', 'Es ist kein eigenes Teil. Die Schraffur läuft ohne Trennlinie weiter, nur die Bohrung wird enger.', 'Ein Deckel hätte eine andere Schraffur und eine Schraube.'],
  deckel: ['Geschlossener Deckel', 'Eine Schraube hält das Teil am Gehäuse. Es geht bis zur Achse durch. Die Welle endet dahinter.', 'Beim Dichtungsflansch ginge die Welle hindurch.'],
  flansch: ['Dichtungsflansch', 'Eine Schraube hält das Teil am Gehäuse. Die Welle geht hindurch. Im Loch sitzt ein Dichtring (Rechteck mit Kreuz).', 'Ein geschlossener Deckel ginge bis zur Achse durch.'],
  ring: ['Sicherungsring', 'Es ist ein schmales, schwarzes Teil. Es steckt in einer Nut der Gehäusebohrung.', 'Eine Schulter wäre ein Stück vom Gehäuse, ohne Nut.'],
};
const AUS: G.Aussen[] = ['schulter', 'deckel', 'flansch', 'ring'];
const TAB89: [string, string][] = [['Gehäuseschulter', 'gleiche Schraffur, kein Teil'], ['Deckel', 'Schraube, geht bis zur Achse'], ['Dichtungsflansch', 'Schraube, Welle geht durch'], ['Sicherungsring', 'schmal, sitzt in einer Nut']];
const TEIL90 = { mutter: 'Nutmutter mit Sicherungsblech', wring: 'Sicherungsring (Welle)', deckel: 'Deckel', gring: 'Sicherungsring (Bohrung)' };
const SATZ90 = {
  mutter: 'Das Teil ist dick und sitzt auf dem Gewinde der Welle. Daneben liegt ein dünnes Blech.', wring: 'Das Teil ist sehr schmal und steckt in einer Nut der Welle.',
  deckel: 'Das Teil ist aussen angeschraubt. Sein Rand drückt auf den Aussenring.', gring: 'Das Teil ist sehr schmal und steckt in einer Nut der Gehäusebohrung.',
};

// ---------- la92 (wie FALL in training-b.ts) ----------
const FOLGE = { reibt: 'Ein drehendes und ein stehendes Teil reiben', wandert: 'Die Welle kann axial hin und her wandern' };
const F92: Record<G.FehlerB, { was: string; sieh: string; f: keyof typeof FOLGE; warum: string; hilfe: string; nicht: string; ort: [number, number, number, number]; neu?: [number, number, number, number] }> = {
  ohneBlech: { was: 'Die Nutmutter ist nicht gegen Lösen gesichert', sieh: 'Die Mutter liegt direkt am Innenring. Das dünne Blech mit der umgebogenen Lasche fehlt.', f: 'wandert', warum: 'Schwingungen drehen die Mutter langsam los. Dann hält auf dieser Seite nichts mehr.', hilfe: 'Sicherungsblech unter die Mutter legen, Lasche umbiegen', nicht: 'Eine breitere Mutter hilft nicht. Auch sie kann sich losdrehen.', ort: [388, 252, 30, 34] },
  deckelInnen: { was: 'Der Deckel drückt auf den falschen Lagerring', sieh: 'Der Rand des Deckels liegt am Innenring an. Der Aussenring ist auf dieser Seite frei.', f: 'reibt', warum: 'Der Innenring dreht, der Deckel steht. Wo sie sich berühren, reibt es und wird heiss.', hilfe: 'Rand des Deckels grösser machen, bis er am Aussenring anliegt', nicht: 'Den Deckel fester anziehen macht es schlimmer. Er drückt dann noch stärker auf den drehenden Ring.', ort: [388, 243, 32, 26], neu: [388, 160, 28, 28] },
  bundHoch: { was: 'Der Wellenbund berührt auch den Aussenring', sieh: 'Der Bund ist sehr hoch. Er liegt am Innenring und am Aussenring an.', f: 'reibt', warum: 'Der Bund dreht mit der Welle, der Aussenring steht im Gehäuse. Wo sie sich berühren, reibt es.', hilfe: 'Bund kleiner drehen, er darf nur den Innenring stützen', nicht: 'Den Bund ganz weglassen geht nicht. Dann fehlt dem Innenring die Stütze.', ort: [264, 172, 26, 26], neu: [264, 254, 26, 24] },
  schulterHoch: { was: 'Die Gehäuseschulter berührt auch den Innenring', sieh: 'Die Schulter reicht weit nach innen. Sie liegt am Aussenring und am Innenring an.', f: 'reibt', warum: 'Die Schulter steht still, der Innenring dreht mit der Welle. Wo sie sich berühren, reibt es.', hilfe: 'Bohrung der Schulter grösser machen, nur der Aussenring liegt an', nicht: 'Die Schulter ganz weglassen geht nicht. Dann ist der Aussenring nur auf einer Seite gehalten.', ort: [264, 242, 26, 24], neu: [264, 160, 26, 26] },
  nutWeit: { was: 'Die Nut auf der Welle liegt zu weit aussen', sieh: 'Zwischen Innenring und Sicherungsring bleibt ein Spalt.', f: 'wandert', warum: 'Wechselt die Axialkraft die Richtung, rutscht die Welle um diesen Spalt hin und her.', hilfe: 'Nut näher ans Lager setzen, der Ring muss anliegen', nicht: 'Die Nut tiefer drehen hilft nicht. Falsch ist die Lage der Nut, nicht ihre Tiefe.', ort: [384, 262, 26, 24] },
};
const bild92 = (f: G.FehlerB, flip: boolean, gut = false): Bild => () => G.lagerstelle({
  bund: 'schulter', gegen: f === 'ohneBlech' || f === 'nutWeit' ? 'ring' : 'deckel', innen: f === 'ohneBlech' || f === 'bundHoch' ? 'mutter' : 'ring', flip, ...(gut ? { titel: 'So ist es richtig' } : { fehler: f }),
});

// ---------- la93 ----------
const EIG: Record<string, [string, string]> = {
  weich: ['Weicher als die Welle', 'Das weichere Teil nützt sich ab. Das soll die billige Buchse sein, nicht die teure Welle.'],
  verschleiss: ['Verschleissfest', 'Es geht um eine lange Laufzeit. Das Mass und damit das Spiel sollen lange gleich bleiben.'],
  notlauf: ['Gute Notlaufeigenschaften', 'Kurze Zeit fehlt das Öl. Das Lager muss das überstehen, ohne dass die Flächen verschweissen (fressen).'],
  korr: ['Korrosionsbeständig', 'Nässe lässt manche Metalle rosten oder zerfressen. Die Buchse muss das aushalten.'],
  daempf: ['Schwingungsdämpfend', 'Es rüttelt oder schlägt. Die Buchse soll die Stösse schlucken und nicht ans Gehäuse weitergeben.'],
};
const EK = ['weich', 'verschleiss', 'notlauf', 'korr', 'daempf'];
const EIGT: [string, string][] = [['weicher als Welle', 'Buchse nützt sich ab'], ['verschleissfest', 'Mass bleibt lange gleich'], ['Notlauf', 'hält kurz ohne Öl'], ['korrosionsbeständig', 'verträgt Nässe'], ['dämpfend', 'schluckt Stösse']];
const eigT = (m?: number | number[], haken?: (boolean | null)[]) => tafel('Was die Buchse können soll', EIGT, { mark: m, haken, x2: 290 });
const SCHADEN: Record<G.Schaden, { ort: [number, number, number, number]; sieh: string; e: string; folgt: string }> = {
  riefen: { ort: [402, 160, 98, 74], sieh: 'Die Buchse ist glatt. Die Welle hat rundherum Riefen. Das falsche Teil ist kaputt.', e: 'weich', folgt: 'Die Buchse war härter als die Welle und hat sie zerkratzt.' },
  spiel: { ort: [140, 226, 104, 28], sieh: 'Die Welle ist in Ordnung. Die Bohrung der Buchse ist unten ausgelaufen, die gestrichelte Linie zeigt den Neuzustand.', e: 'verschleiss', folgt: 'Öl war immer da, trotzdem war die Buchse nach wenigen Wochen abgenützt.' },
  rost: { ort: [140, 160, 96, 66], sieh: 'Die Masse stimmen noch. In der Bohrung sind aber braune Flecken.', e: 'korr', folgt: 'Im Stillstand hat Feuchtigkeit die Buchse angegriffen.' },
};

export const TRAINING: SchrittMap = {
  la84: (p) => {
    const bohr = p.art === 'bohr', b: Bild = () => T.spindel(p), nadel = p.typen[2] === 'nadel', k = bohr ? 1.3 : 1.22;
    const P = (x: number, r: number): [number, number] => (bohr ? [250 + r * k, 14 + x * k] : [14 + x * k, 262 - r * k]);
    const orte: [number, number, number, number][] = [[64, 59, 44, 38], [231, 77, 46, 44], [290 + (nadel ? 42 : 33), nadel ? 64 : 75, nadel ? 58 : 48, nadel ? 26 : 38]];
    const um = (q: Bild, i: number) => { const [x, r, a, c] = orte[i], [px, py] = P(x, r); return bohr ? ring(q, px, py, c * k, a * k) : ring(q, px, py, a * k, c * k); };
    const [bx, by] = P(275, 58), kraftTeil = (q: Bild) => (bohr ? ring(q, bx, by, 28, 24) : ring(q, bx, by, 24, 28)), ax = p.nr[1], t0 = p.typen[0] as LTyp, t2 = p.typen[2] as LTyp;
    return E([
      [`Gehe Lager für Lager durch. Zwei Fragen: Welcher Wälzkörper? Liegen die Ringe um die Achse, oder stehen Scheiben quer dazu? Die Achse läuft hier ${bohr ? 'senkrecht' : 'waagrecht'}.`, b],
      ...[1, 2, 3].map((n): [string, Bild] => { const i = p.nr.indexOf(n), t = p.typen[i] as LTyp; return [`${'abc'[n - 1]}) Lager ${n}: ${SEHEN[t][0]} Das ist ein <b>${NAME[t]}</b>. ${SEHEN[t][1]}`, um(b, i)]; }),
      [`d) Folge der Kraft <f>F</f>: Sie schiebt die Welle ${bohr ? 'nach oben' : 'nach links'}. Die Welle hat einen dicken Bund. Er stösst an das Lager daneben.`, kraftTeil(b)],
      [`d) Der Bund drückt auf die Wellenscheibe, dann folgen Wälzkörper, Gehäusescheibe und Gehäuse. Die Kraft trägt <b>Lager ${ax}</b>.`, um(kraftTeil(b), 1)],
      [`Lager ${p.nr[2]} kann es nicht: ${NAME[t2]} heisst glatter Ring, die Welle rutscht längs durch.`, marke(b, ...P(orte[2][0], bohr ? -75 : -75), false)],
      [`Auch Lager ${p.nr[0]} (${NAME[t0]}) hilft nicht: Zwischen Aussenring und Deckel ist ein Spalt. In Richtung von <f>F</f> liegt nichts an.`, um(b, 0)],
      ['Kontrolle: Jede Kraft braucht ein Lager. Quer tragen die beiden Lager am Ende der Welle, längs trägt das Axiallager.', () => T.spindel({ ...p, legende: [1, 2, 3].map((n) => `${n}  ${NAME[p.typen[p.nr.indexOf(n)] as LTyp]}`) })],
    ]);
  },
  la85: (p) => {
    const f = FUSS[p.i], t = p.t as [LTyp, LTyp], r = t.indexOf(f.typ), b: Bild = () => T.fusslager(t, f.gross), um = (i: number) => { const cx = i ? 484 : 160; return ring(ring(b, cx - 78, 213, 44, 52), cx + 78, 213, 44, 52); };
    const pf = (q: Bild, i: number): Bild => { const cx = i ? 484 : 160; return ring(q, cx + 62 + (f.gross ? 40 : 34), 100, f.gross ? 52 : 40, 28); };
    return E([
      ['Lies zuerst nur die Lager. Die Achse steht senkrecht. Vergleiche, wie schräg die Rollen stehen und welche Form die Bahnen haben.', b],
      [`a) Lager A: ${SEHEN[t[0]][0]} Das ist das <b>${NAME[t[0]]}</b>.`, um(0)],
      [`b) Lager B: ${SEHEN[t[1]][0]} Das ist das <b>${NAME[t[1]]}</b>.`, um(1)],
      [`c) Das Merkmal von A ist: <b>${MERK85[t[0]]}</b>. Das andere Merkmal gehört zu B.`, um(0)],
      [`d) Jetzt die Kräfte: ${f.gross ? 'Beide Pfeile sind lang. Quer und längs wirkt viel Kraft.' : 'Der Pfeil längs ist lang, der Pfeil quer ist kurz. Die Hauptlast geht nach unten.'}`, pf(pf(b, 0), 1)],
      [`d) Und die Lage der Achse: ${f.lage} ${f.typ === 'kegel' ? 'Das Lager darf nicht nachgeben.' : 'Das Lager muss sich mitneigen können.'}`, tafel('Forderungen', [['längs zur Achse', 'grosse Kraft'], ['quer zur Achse', f.gross ? 'grosse Kraft' : 'kleine Kraft'], ['Achse', f.typ === 'kegel' ? 'gerade und genau' : 'kann schief stehen']])],
      [`d) Es passt <b>Lager ${AB[r]}</b>. e) Grund: <b>${f.grund}</b>.`, () => T.fusslager(t, f.gross, [NAME[t[0]], NAME[t[1]]], r)],
      [`Gegenprobe mit Lager ${AB[1 - r]}: ${f.falsch}`, marke(b, r ? 160 : 484, 190, false, 26)],
    ]);
  },
  la86: (p) => {
    const t = p.t as [LTyp, LTyp], art = p.art as 'offen' | 'quer' | 'gleich', fa = p.fa as Dir, i = p.i as number, X = AB[i], Y = AB[1 - i], s = SEITE[fa];
    const dirs: [Dir, Dir] = art === 'gleich' ? [GEGEN[fa], GEGEN[fa]] : ['l', 'r'], b: Bild = () => T.radwelle({ typen: t, dirs, fa });
    const um = (q: Bild, j: number): Bild => { const n = t[j] === 'nadel', br = n ? 92 : t[j] === 'kegel' ? 86 : t[j] === 'axialrille' ? 60 : 72, ra = n ? 74 : 106; return ring(q, (j ? 456 : 184) + (j ? 1 : -1) * br / 2, 196 - (36 + ra) / 2, br / 2 + 12, (ra - 36) / 2 + 12); };
    const FR = ring(b, 330, 40, 40, 40), FA = ring(b, fa === 'r' ? 246 : 394, 112, 56, 32);
    const geg = `Zwei Kräfte wirken auf die Welle: <f>F_r = ${fmt(p.Fr)} kN</f> quer und <f>F_a = ${fmt(p.Fa)} kN</f> längs. Jede braucht ein Lager, das dagegenhält.`;
    if (art === 'offen') {
      const neu: [LTyp, LTyp] = [t[0], t[1]]; neu[i] = 'rille';
      const g: Bild = () => T.radwelle({ typen: neu, dirs: ['l', 'r'], fa, unter: i ? ['trägt F_r', 'trägt F_r und F_a'] : ['trägt F_r und F_a', 'trägt F_r'] });
      return E([
        [geg, b],
        [`Quer: Lager A ist ein ${NAME[t[0]]}, Lager B ein ${NAME[t[1]]}. Beide tragen quer sehr gut. <f>F_r</f> ist gehalten.`, um(um(b, 0), 1)],
        [`Längs: Schiebe die Welle in Gedanken nach ${s}. Die Innenringe gehen mit. Sie sind glatt und rutschen unter den Rollen durch. Nichts stösst an.`, FA],
        ['a) Nicht gehalten ist: <b>Die Axialkraft auf die Welle</b>. «Beide Lager genügen» stimmt nur für die Radialkraft.', marke(FA, 320, 330, false, 20)],
        [`b) Was macht ein Teil, das niemand hält? Es bewegt sich. <b>Die Welle wandert nach ${s}</b>, bis das Rad am Gehäuse streift.`, wort(FA, 320, 360, fa === 'r' ? 'Welle wandert →' : '← Welle wandert', { fill: C.F })],
        [`c) Ein Lager muss auch längs halten, ohne die Radialkraft zu verlieren. <b>Lager ${X} durch ein Rillenkugellager ersetzen</b>. Es wird das Festlager.`, g],
        [`Kontrolle: ${X} trägt jetzt quer und längs, ${Y} bleibt das Loslager. Ein Axiallager bei ${X} wäre falsch. Dann trüge dort niemand mehr <f>F_r</f>.`, tafel('Wer hält was?', [['F_r', 'Lager A und B'], ['F_a', `Lager ${X}`], ['Wärmedehnung', `Lager ${Y} gibt nach`]], { haken: [true, true, true] })],
      ]);
    }
    if (art === 'quer') return E([
      [geg, b],
      [`Lager ${Y} ist ein ${NAME[t[1 - i]]}. Der glatte Innenring rutscht längs. Quer trägt es aber sehr gut.`, um(b, 1 - i)],
      [`Lager ${X} besteht aus zwei Scheiben quer zur Achse. Es ist ein Axial-Rillenkugellager. Es hält die Welle nach ${s}, also <f>F_a</f>.`, um(b, i)],
      [`a) Und quer bei ${X}? Die Scheiben liegen links und rechts der Kugel. Quer hält nichts. Nicht gehalten ist: <b>Die Radialkraft am Lager ${X}</b>.`, marke(um(b, i), i ? 560 : 80, 60, false, 18)],
      [`b) Die Riemenkraft zieht die Welle quer. Bei ${Y} bleibt sie in der Mitte. <b>Die Welle weicht bei Lager ${X} quer aus</b>. Die Kugeln laufen aus der Rille.`, FR],
      [`c) Das Axiallager bleibt, es wird ja gebraucht. Dazu kommt ein Lager für quer: <b>Neben Lager ${X} ein Nadellager dazu einbauen</b>.`, () => LB.zweiLager('axialrille', 'nadel', { name: true })],
      [`Kontrolle: Das Axiallager nur <b>ersetzen</b> wäre falsch. Dann hielte niemand mehr <f>F_a</f>. Jede Kraft braucht ihr Lager.`, tafel(`Lager an der Stelle ${X}`, [['Axial-Rillenkugellager', 'trägt F_a'], ['Nadellager', 'trägt F_r']], { haken: [true, true], x2: 310 })],
    ]);
    const o = SEITE[GEGEN[fa]];
    return E([
      [geg, b],
      ['Quer: Beide Lager haben kräftige Rollen. Sie tragen <f>F_r</f> ohne Mühe.', um(um(b, 0), 1)],
      [`Längs hält ein Kegelrollenlager nur in eine Richtung. Vergleiche A und B: Beide Rollen neigen sich gleich. Beide stützen nur nach ${o}.`, um(um(b, 0), 1)],
      [`a) <f>F_a</f> zeigt aber nach ${s}. Dort hält keines dagegen. Nicht gehalten ist: <b>Die Axialkraft auf die Welle</b>.`, FA],
      [`b) Die Welle nimmt die Innenringe nach ${s} mit, weg von den Aussenringen. <b>Die Rollen heben von einer Laufbahn ab</b>. Zu stark gedrückt werden sie also nicht.`, wort(FA, 320, 360, fa === 'r' ? 'Innenringe →' : '← Innenringe', { fill: C.F })],
      ['c) Jede Richtung braucht ein Lager. <b>Ein Kegelrollenlager umdrehen, sodass sie gegengleich sitzen</b>.', () => T.radwelle({ typen: ['kegel', 'kegel'], dirs: ['l', 'r'], fa, unter: ['F_r und F_a nach links', 'F_r und F_a nach rechts'] })],
      ['Kontrolle: Beide umdrehen reicht nicht. Dann ist die andere Richtung offen, und <f>F_a</f> wechselt mit dem Drehsinn.', tafel('Richtung der Stützung', [['beide gleich herum', 'nur eine Richtung'], ['gegengleich', 'beide Richtungen']], { haken: [false, true], x2: 290 })],
    ]);
  },
  la87: (p) => {
    const f = FALL[p.i], d = p.d as Dir, r = p.r as number[], felder: T.Feld[] = [{ typ: f.typ, dir: d }, ...f.falsch.map(([typ, g]): T.Feld => ({ typ, dir: g ? GEGEN[d] : d }))];
    const reihe = r.map((n) => felder[n]), R = r.indexOf(0), N = r.indexOf(f.nah + 1), k = { r: f.r, a: f.a, ri: f.beide ? 'b' as const : d };
    const b: Bild = () => T.kraftUndSchnitte(k, reihe), um = (q: Bild, ...n: number[]): Bild => n.reduce((x, j) => { const [x0, y] = F87(j); return ring(x, x0 + 170, y - (reihe[j].typ === 'nadel' ? 67 : 93), 76, reihe[j].typ === 'nadel' ? 36 : 62); }, q);
    const zeichen = (q: Bild, j: number, g: boolean) => { const [x0, y] = F87(j); return marke(q, x0 + 24, y - 104, g, 13); };
    const urteil = (j: number): string => {
      const n = r[j], t = reihe[j].typ, L = `${'ABCD'[j]}: ${NAME[t]}.`;
      if (n === 0) return `${L} Es hält genau, was die Pfeile verlangen.`;
      if (f.falsch[n - 1][1]) return `${L} Die Bauart stimmt, es sitzt aber spiegelverkehrt. Es hält längs nur die andere Richtung.`;
      if (rollt(t)) return `${L} Der glatte Ring rutscht längs. Die Axialkraft hält es nicht.`;
      if (t === 'axialrille') return `${L} Zwei Scheiben, sie stützen nur längs. Die Radialkraft hält es nicht.`;
      if (t === 'schraeg') return `${L} Es hält längs nur eine Richtung. Hier kommen Kräfte von beiden Seiten.`;
      return `${L} Seine Ringe halten einander längs fest. Die Welle kann sich nicht dehnen.`;
    };
    const w = [0, 1, 2, 3].reduce((q, j) => zeichen(q, j, j === R), b);
    return E([
      [`Lies zuerst nur die Pfeile oben. ${f.brauch}`, ring(b, 320, 104, 240, 98)],
      [`${urteil(0)}`, zeichen(um(b, 0), 0, R === 0)],
      [`${urteil(1)}`, zeichen(um(b, 1), 1, R === 1)],
      [`${urteil(2)}`, zeichen(um(b, 2), 2, R === 2)],
      [`${urteil(3)}`, zeichen(um(b, 3), 3, R === 3)],
      [`a) Es passt <b>Lager ${'ABCD'[R]}</b>. b) Es heisst <b>${NAME[f.typ]}</b>. ${f.zusatz}`, () => T.kraftUndSchnitte(k, reihe, R)],
      [`c) Zurück zu Lager ${'ABCD'[N]}, dem ${NAME[reihe[N].typ]}. Warum passt es nicht? <b>${f.grund}</b>.`, um(b, N)],
      ['Kontrolle: Hinter jedem Pfeil muss beim gewählten Lager eine Fläche stehen, die dagegenhält. Bei den anderen drei fehlt sie oder sie klemmt am falschen Ort.', w],
    ]);
  },
  la88: (p) => {
    const a = ANW[p.i], th = a.z[p.r[p.f]], h = TH[th], and = { g: 'r', r: 'g' } as const, wahr = p.r.map((j: number, n: number): [string, string] => [`${n + 1}  ${TH[a.z[j]].kurz}`, GR[TH[a.z[j]].b]]);
    const nico = p.r.map((j: number, n: number): [string, string] => { const x = TH[a.z[j]].b; return [`${n + 1}  ${TH[a.z[j]].kurz}`, GR[n === p.f ? and[x] : x]]; });
    const W = a.wahl;
    return E([
      ['Merke dir zu jedem Lager ein Bild. Buchse: Die Welle liegt auf einer Fläche mit Schmierfilm. Kugellager: Harte Kugeln rollen, das Fett ist drin.', () => T.buchseOderKugel()],
      ['Daraus folgt fast alles: Fläche und Film sind gut für Stösse und grosse Kraft. Rollen ist gut für Anlauf, Drehzahl, Wärme und Wartung.', vergleich({ g: ['Stösse', 'grosse Kraft'], w: ['Anlauf, Drehzahl', 'Wärme, Wartung'] })],
      ['Prüfe jede Zeile von Nico mit dieser Regel. Vier Zeilen stimmen, eine passt nicht.', tafel('Nico: besser ist', nico, { x2: 330 })],
      [`a) Falsch ist <b>Zeile ${p.f + 1}</b>. Hier geht es um «${h.kurz}». Nico schreibt ${GR[and[h.b]]}, besser ist aber ${GR[h.b]}.`, tafel('Nico: besser ist', nico, { x2: 330, haken: nico.map((_: unknown, n: number) => n !== p.f) })],
      [`b) Grund: <b>${h.warum}</b>. ${h.satz}`, vergleich({ g: [h.g], w: [h.r], mark: h.b === 'g' ? 'g' : 'w' })],
      [`c) Zähle nicht die Zeilen. ${a.satz} Beides kann die ${W === 'g' ? 'Buchse' : 'Kugel'} besser. Also: <b>${GR[W]}</b>.`, tafel('Richtige Tabelle', wahr, { x2: 330, mark: p.r.map((j: number, n: number) => (a.haupt.includes(a.z[j]) ? n : -1)).filter((n: number) => n >= 0) })],
      [W === 'r' ? 'd) Kein Lager kann alles. Der Preis hier: <b>Stösse werden schlecht gedämpft</b>. Nachschmieren muss man nicht, das Fett ist schon drin.' : 'd) Kein Lager kann alles. Der Preis hier: <b>Man muss regelmässig nachschmieren</b>. Mehr Platz braucht die dünne Buchse nicht.', vergleich({ g: [W === 'r' ? 'dämpft gut' : 'braucht Fett'], w: [W === 'r' ? 'dämpft schlecht' : 'Fett ist drin'], mark: W === 'r' ? 'w' : 'g' })],
    ]);
  },
  la89: (p) => {
    const o = { bund: p.p[0], gegen: p.p[1], innen: p.innen, flip: p.flip, kraft: p.k, nummern: true } as G.StelleOpt, b: Bild = () => G.lagerstelle(o), l: Bild = () => G.lagerstelle({ ...o, fluss: true });
    const [L, R] = (p.flip ? [p.p[1], p.p[0]] : p.p) as G.Aussen[], re = p.k === 'r', t = re ? R : L, n = re ? 2 : 1;
    const um = (q: Bild, rechts: boolean) => { const a = rechts ? R : L, dx = a === 'ring' ? 58 : a === 'schulter' ? 96 : 118; return ring(q, 320 + (rechts ? 1 : -1) * (a === 'ring' ? 62 : dx), 150, a === 'ring' ? 26 : a === 'schulter' ? 58 : 86, 48); };
    return E([
      ['Gefragt sind nur Teile am <b>Aussenring</b>, also Teile, die am Gehäuse sitzen. Die Teile auf der Welle halten den Innenring und zählen hier nicht.', b],
      [`a) Teil 1: ${HALT[L][1]}`, um(b, false)],
      [`a) Das ist: <b>${HALT[L][0]}</b>. ${HALT[L][2]}`, tafel('So erkennst du das Teil', TAB89, { mark: AUS.indexOf(L), x2: 230 })],
      [`b) Teil 2: ${HALT[R][1]} Das ist: <b>${HALT[R][0]}</b>.`, um(b, true)],
      [`c) Folge der Kraft: Die Welle schiebt den Innenring nach ${re ? 'rechts' : 'links'}. Der Innenring drückt auf die Kugel, die Kugel auf den Aussenring.`, l],
      [`c) Der Aussenring will nach ${re ? 'rechts' : 'links'}. Dort steht Teil ${n}. Dagegen hält: <b>Nur Teil ${n}</b>. Von Teil ${3 - n} drückt der Ring weg.`, um(l, re)],
      [`Kontrolle: Drehst du <f>F_a</f> um, muss das andere Teil halten. Darum braucht der Aussenring beide Teile. ${t === 'schulter' ? 'Eine Schulter hält am meisten aus, sie ist Teil des Gehäuses.' : t === 'ring' ? 'Beim Sicherungsring muss der Rand der Nut die Kraft aushalten.' : 'Hier müssen auch die Schrauben die Kraft aushalten.'}`, tafel('Wer hält?', [['F_a nach links', `Teil 1: ${HALT[L][0]}`], ['F_a nach rechts', `Teil 2: ${HALT[R][0]}`]], { mark: re ? 1 : 0 })],
    ]);
  },
  la90: (p) => {
    const b: Bild = () => G.achtStellen(p), X = (x: number) => (p.flip ? 640 - x : x), nr = p.nr as number[], I = p.innen === 'mutter' ? 'mutter' : 'wring', A = p.aussen === 'deckel' ? 'deckel' : 'gring', nu = p.los === 'nu';
    const paar = (i: number, j: number) => [nr[i], nr[j]].sort((x, y) => x - y).join(' und ');
    return E([
      ['Ordne zuerst nach der Höhe. Die Stellen nahe an der <b>Welle</b> gehören zum Innenring. Die Stellen weiter oben im <b>Gehäuse</b> gehören zum Aussenring.', b],
      [`Festlager, Innenring: Stelle ${nr[1]} liegt zur Wellenmitte hin. Dort ist die Welle dicker. Das ist der <b>Wellenbund</b>.`, ring(b, X(210), 270, 20, 22)],
      [`Stelle ${nr[0]} liegt auf der anderen Seite des Innenrings. ${SATZ90[I]} Das ist: <b>${TEIL90[I]}</b>.`, ring(b, X(112), 268, 26, 30)],
      [`Festlager, Aussenring: Stelle ${nr[3]} liegt zur Mitte hin. Das Gehäuse wird hier enger, ohne eigenes Teil. Das ist die <b>Gehäuseschulter</b>.`, ring(b, X(212), 167, 22, 20)],
      [`Stelle ${nr[2]} liegt aussen. ${SATZ90[A]} Das ist: <b>${TEIL90[A]}</b>.`, ring(b, X(112), 167, 26, 26)],
      [nu ? 'Loslager: Suche einen Spalt. Du findest keinen. Dann schau in das Lager: Eine Rolle liegt auf einem glatten Innenring.' : `Loslager: Suche einen Spalt. Am Innenring liegt beides an. Neben dem Aussenring ist links und rechts Luft: Stellen ${paar(6, 7)}.`, nu ? ring(b, X(476), 222, 48, 48) : ring(ring(b, X(431), 167, 20, 22), X(521), 167, 20, 22)],
      [nu ? 'Antwort: <b>An keiner Stelle</b>. Die Welle dehnt sich im Lager selbst. Der glatte Ring wandert unter den Rollen.' : `Antwort: <b>Stellen ${paar(6, 7)}</b>. Der Innenring (Stellen ${paar(4, 5)}) bekommt keine Luft. Er sitzt fest und wandert mit der Welle.`, () => G.achtStellen({ ...p, loesung: true })],
      ['Kontrolle: Zähle am Festlager vier Teile. Zwei gehören zur Welle, zwei zum Gehäuse. Fehlt eines, ist der Ring auf einer Seite frei.', tafel('Festlager: vier Stellen', [[`${nr[0]} Innenring`, TEIL90[I]], [`${nr[1]} Innenring`, 'Wellenbund'], [`${nr[2]} Aussenring`, TEIL90[A]], [`${nr[3]} Aussenring`, 'Gehäuseschulter']], { x2: 220, haken: [true, true, true, true] })],
    ]);
  },
  la91: (p) => {
    const b: Bild = () => G.kegelLagerung(p), X = (x: number) => (p.flip ? 640 - x : x), P = p.m.P as number, PT = fmt(P), KM = `KM${p.m.nr}`;
    const w = p.rueck ? rund(mutterWinkel(P, p.s), 1) : p.w, s = p.rueck ? p.s : rund(mutterWeg(P, p.w), 3), S = fmt(s, 3), Wi = fmt(w, 1);
    const teile = (a: string, c: string) => (p.tausch ? `1 ${c}, 2 ${a}` : `1 ${a}, 2 ${c}`), v = (weg: string, wi: string): Bild => () => G.mutterVorn({ name: KM, zurueck: !p.rueck, winkel: wi, weg });
    const d = p.heiss ? 'Zu wenig Spiel: Mutter etwas lösen' : 'Zu viel Spiel: Mutter mehr anziehen';
    return E([
      [gegGes(`Nutmutter ${KM}, ${p.rueck ? `<l>s = ${S} mm</l>` : `<m>α = ${Wi}°</m>`}`, `Teile 1 und 2, Reihenfolge, ${p.rueck ? '<m>α</m> in °' : '<l>s</l> in mm'}, Verhalten beim Probelauf`), b],
      [`a) Zwei Teile sitzen aussen auf der Welle. Das dicke sitzt auf dem Gewinde, das dünne liegt dazwischen und hat eine Lasche: <b>${teile('Nutmutter', 'Sicherungsblech')}</b>.`, ring(b, X(488), 250, 40, 50)],
      ['b) Überlege, was das Drehen verhindert: die umgebogene Lasche. Sie kommt darum ganz am Schluss. Das Blech liegt unter der Mutter, also kommt es zuerst.', v('?', 'α')],
      ['b) Also: <b>Blech auflegen, Mutter anziehen, Spiel einstellen, Lasche biegen</b>. Biegst du die Lasche früher, lässt sich die Mutter nicht mehr drehen.', tafel('Reihenfolge', [['1', 'Blech auflegen'], ['2', 'Mutter anziehen'], ['3', 'Spiel einstellen'], ['4', 'Lasche biegen']], { x2: 90 })],
      [`c) Bei einer ganzen Umdrehung (360°) wandert eine Mutter um die Steigung P. Tabelle: ${KM} hat das Gewinde M${p.m.d} × ${PT}. Die zweite Zahl ist <l>P = ${PT} mm</l>.`, v(p.rueck ? `${S} mm` : '?', p.rueck ? 'α = ?' : `α = ${Wi}°`)],
      p.rueck
        ? [`c) Welcher Teil einer Umdrehung ist nötig? ${S} mm von ${PT} mm. Mal 360°: <m>α = ${S} mm : ${PT} mm · 360° = ${Wi}°</m>.`, mitZeilen(v(`${S} mm`, `α = ${Wi}°`), ['α = s : P · 360°', `α = ${S} mm : ${PT} mm · 360°`, `α = ${Wi}°`], { resultat: true })]
        : [`c) Welcher Teil einer Umdrehung ist es? ${Wi}° von 360°. Mal P: <l>s = ${PT} mm · ${Wi}° : 360° = ${S} mm</l>.`, mitZeilen(v(`${S} mm`, `α = ${Wi}°`), ['s = P · α : 360°', `s = ${PT} mm · ${Wi}° : 360°`, `s = ${S} mm`], { resultat: true })],
      [`Kontrolle: ${Wi}° sind weniger als eine Viertelumdrehung (90°). Der Weg muss kleiner sein als ein Viertel von P, also kleiner als ${fmt(P / 4, 3)} mm. ${S} mm passt.`, tafel('Probe', [['90°', `${fmt(P / 4, 3)} mm`], [`${Wi}°`, `${S} mm`]], { haken: [null, true] })],
      [p.heiss ? 'd) Schwer drehbar und heiss heisst: Die Rollen sind eingeklemmt. Das Spiel ist zu klein.' : 'd) Die Welle lässt sich hin und her schieben. Die Rollen liegen nicht satt an. Das Spiel ist zu gross.', ring(b, X(420), 209, 54, 60)],
      [`d) Darum: <b>${d}</b>. ${p.heiss ? 'Mehr anziehen drückt noch stärker.' : 'Lösen macht den Spalt noch grösser.'} Die Lasche vorher aufbiegen und nachher wieder umbiegen.`, tafel('Probelauf', [['heiss, dreht schwer', 'Mutter lösen'], ['wackelt, unruhig', 'Mutter anziehen']], { mark: p.heiss ? 0 : 1, x2: 310 })],
    ]);
  },
  la92: (p) => {
    const f = p.f as G.FehlerB, F = F92[f], b = bild92(f, p.flip), g = bild92(f, p.flip, true), um = (q: Bild, o = F.ort): Bild => ring(q, p.flip ? 640 - o[0] : o[0], o[1], o[2], o[3]);
    return E([
      ['Teile die Teile in zwei Gruppen. <b>Drehend:</b> Welle, Bund, Mutter, Innenring. <b>Stehend:</b> Gehäuse, Schulter, Deckel, Aussenring.', b],
      ['Prüfe dann drei Fragen: Berührt etwas Drehendes etwas Stehendes? Liegt an allen vier Stellen etwas an? Ist die Mutter gesichert?', tafel('Kontrolle Festlager', [['1', 'Dreht etwas gegen etwas Stehendes?'], ['2', 'Liegt an vier Stellen etwas an?'], ['3', 'Ist die Mutter gesichert?']], { x2: 60, mark: F.f === 'reibt' ? 0 : f === 'nutWeit' ? 1 : 2 })],
      [`a) ${F.sieh}`, um(b)],
      [`a) Der Fehler heisst: <b>${F.was}</b>.`, marke(um(b), p.flip ? 60 : 580, 60, false, 18)],
      [`b) ${F.warum} Folge: <b>${FOLGE[F.f]}</b>.`, F.f === 'reibt' ? tafel('Berührung', [['dreht', f === 'bundHoch' ? 'Wellenbund' : 'Innenring'], ['steht', f === 'deckelInnen' ? 'Deckel' : f === 'bundHoch' ? 'Aussenring' : 'Gehäuseschulter'], ['zusammen', 'reibt, wird heiss']], { mark: 2 }) : tafel('Innenring gehalten?', [['Seite zum Bund', 'Wellenbund liegt an'], ['andere Seite', f === 'nutWeit' ? 'Spalt zum Ring' : 'Mutter löst sich']], { haken: [true, false], x2: 230 })],
      [`c) Änderung: <b>${F.hilfe}</b>. ${F.nicht}`, um(g, F.neu ?? F.ort)],
      ['Kontrolle am neuen Bild: Die zwei Teile auf der Welle stützen nur den Innenring. Die zwei Teile am Gehäuse stützen nur den Aussenring.', g],
    ]);
  },
  la93: (p) => {
    const s = SCHADEN[p.s as G.Schaden], b: Bild = () => G.buchse(p.s), n = (e: string) => EK.indexOf(e);
    return E([
      ['Eine Buchse muss fünf Dinge können. Suche in jeder Situation das Stichwort und ordne es zu.', eigT()],
      [`a) Schau, welches Teil gelitten hat. ${s.sieh}`, ring(b, ...s.ort)],
      [`a) ${s.folgt} Gefehlt hat: <b>${EIG[s.e][0]}</b>.`, eigT(n(s.e))],
      [`b) «${p.tb}» ${EIG[p.b][1]} Gefragt ist: <b>${EIG[p.b][0]}</b>.`, eigT(n(p.b))],
      [`c) «${p.tc}» ${EIG[p.c][1]} Gefragt ist: <b>${EIG[p.c][0]}</b>.`, eigT(n(p.c))],
      ['d) «Weicher als die Welle» ist nur einer der fünf Punkte. Es fehlen vier: <b>verschleissfest, notlauffähig, korrosionsbeständig, dämpfend</b>.', eigT([1, 2, 3, 4])],
      ['Kontrolle der falschen Antworten: «gehärtet» widerspricht «weicher als die Welle». «Wärmedämmend» wäre schlecht, die Wärme muss weg. «Spröde» bricht bei Stössen.', tafel('Passt nicht zur Buchse', [['gehärtet', 'härter als die Welle'], ['wärmedämmend', 'Wärme bleibt im Lager'], ['spröde', 'bricht bei Stössen']], { haken: [false, false, false] })],
    ]);
  },
};
