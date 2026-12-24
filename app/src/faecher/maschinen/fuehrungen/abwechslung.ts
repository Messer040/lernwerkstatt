// Abwechslung Runde 2 (22.12.2026): Führung nach Eigenschaftstabelle wählen, Reibungszahlen aus dem Tabellenbuch, Messreihe, Schwalbenschwanz skizzieren.
// Tabellenbuch Metall S. 38, Reibungszahlen (Maschinenführung, Wälzführung). Begriffe nach Machine World 4.7.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as A from './bilder-abwechslung';

const EIGEN = 'eigene Aufgabe', g = 9.81;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- fu34: Führung wählen mit gewichteten Punkten ----------
const NAMEN = ['Gleitführung, geschmiert', 'Hydrostatische Führung', 'Profilschienenführung'], KURZ = ['Gleit', 'Hydro', 'Profil'];
const KRIT: [string, number[]][] = [['wenig<br>Reibung', [1, 5, 4]], ['dämpft<br>Schwingungen', [4, 5, 2]], ['tiefe<br>Kosten', [5, 1, 3]], ['wenig Aufwand<br>im Betrieb', [3, 1, 5]]];
const FALL34 = [
  { t: 'Die Z-Achse eines Bestückungsroboters fährt schnell auf und ab und muss genau anhalten.', g: [5, 1, 2, 3] },
  { t: 'Eine schwere Schleifmaschine braucht Bahnen, die nicht schwingen und nie ruckeln. Der Preis ist fast egal.', g: [4, 5, 1, 1] },
  { t: 'Ein einfacher Anschlagschlitten wird einmal pro Tag von Hand verstellt.', g: [1, 2, 5, 2] },
];
const summe = (i: number, k: number) => KRIT.reduce((a, [, p], j) => a + p[k] * FALL34[i].g[j], 0);
type P34 = { i: number; o: number[][] };
const FU34: Task = task<P34>({
  id: 'fu34', karte: 'grund', stufe: 2, familie: 'umgekehrt', title: 'Führung auswählen mit Punktetabelle', src: EIGEN,
  gen: erst<P34>({ i: 0, o: ord(3, 3) }, () => ({ i: rng(0, 2, 1), o: ord(3, 3) })),
  text: (p) => { const F = FALL34[p.i]; return `${F.t} Die Abteilung hat drei Führungen bewertet: 5 Punkte = sehr gut, 1 Punkt = schlecht. Das Gewicht sagt, wie wichtig ein Punkt für diese Maschine ist. Punkte und Gewichte gelten nur für diese Aufgabe.${tab(['Kriterium', 'Gewicht', ...KURZ], KRIT.map(([n, q], j) => [n, String(F.g[j]), ...q.map(String)]))}Gleit = ${NAMEN[0]}. Hydro = ${NAMEN[1]}. Profil = ${NAMEN[2]}.<br>Rechne Gewicht mal Punkte und zähle pro Führung zusammen. a) bis c) Wie viele Punkte gibt es? d) Welche Führung wählst du? e) Warum hat die hydrostatische Führung bei «wenig Aufwand im Betrieb» nur 1 Punkt?`; },
  asks: (p) => {
    const s = [0, 1, 2].map((k) => summe(p.i, k)), b = s.indexOf(Math.max(...s));
    return [
      ...s.map((x, k) => ({ k: `${'abc'[k]}) ${KURZ[k]}`, unit: 'Punkte', v: x, exakt: true })),
      W('d) Wahl', p.o[0], NAMEN[b], [0, 1, 2].filter((k) => k !== b).map((k): [string, string] => [NAMEN[k], `Sie hat nur ${s[k]} Punkte. ${NAMEN[b]} hat ${s[b]}.`])),
      W('e) Grund', p.o[1], 'Sie braucht dauernd eine Pumpe mit Filter.', [
        ['Sie ruckelt beim langsamen Verschieben stark.', 'Im Gegenteil: Der Ölfilm trägt schon im Stillstand. Sie ruckelt nicht.'], ['Sie verschleisst schneller als alle anderen.', 'Die Flächen berühren sich nicht. Der Verschleiss ist fast null.'],
      ]),
    ];
  },
  fehler: () => [0, 1, 2].map((k) => ({ ask: k, v: KRIT.reduce((a, [, q]) => a + q[k], 0), msg: 'Du hast die Punkte ohne Gewicht zusammengezählt. Zuerst jede Zeile mal Gewicht.' })),
  tipps: () => ['Mach neben jede Spalte eine neue mit «Gewicht · Punkte».', 'Ein grosses Gewicht macht ein Kriterium wichtig. Das kann die Reihenfolge ändern.', 'Hydrostatisch heisst: Eine Pumpe drückt das Öl zwischen die Flächen.'],
  loesung: (p) => {
    const s = [0, 1, 2].map((k) => summe(p.i, k)), b = s.indexOf(Math.max(...s));
    return [
      'Formel ohne Zahlen: Summe = Gewicht₁ · Punkte₁ + Gewicht₂ · Punkte₂ + …',
      ...s.map((x, k) => `${'abc'[k]}) ${KURZ[k]}: ${KRIT.map(([, q], j) => `${FALL34[p.i].g[j]} · ${q[k]}`).join(' + ')} = <b>${x} Punkte</b>`),
      `d) Am meisten Punkte: <b>${NAMEN[b]}</b>.`, 'e) Der Öldruck kommt von aussen: <b>Pumpe und Filter müssen dauernd laufen</b>. Fällt die Pumpe aus, trägt der Ölfilm nicht mehr.',
    ];
  },
  loesungsbild: (p) => A.punkteSaeulen(KURZ, [0, 1, 2].map((k) => summe(p.i, k))),
});

// ---------- fu35: Reibungszahlen aus dem Tabellenbuch ----------
/** Stahl auf Gusseisen (Maschinenführung), geschmiert: Haftreibung; trocken: Haft- und Gleitreibung (TB S. 38). */
export const TB_MU = { haftTrocken: 0.2, haftOel: 0.1, gleitTrocken: 0.18, waelz: 0.003 };
const FU35: Task = task<{ m: number }>({
  id: 'fu35', karte: 'gleit', stufe: 2, familie: 'kette', title: 'Tisch von Hand verschieben: Was bringt Öl, was bringen Kugeln?', src: 'Tabellenbuch, Reibungszahlen',
  gen: erst({ m: 80 }, () => ({ m: rng(40, 200, 10) })),
  text: (p) => `Ein Maschinentisch aus Stahl wiegt mit Werkstück ${p.m} kg. Er liegt waagrecht auf einer Führungsbahn aus Gusseisen. Du schiebst ihn von Hand. g = 9,81 m/s².<br>Mach zuerst eine Skizze mit Gewichtskraft, Normalkraft, Schiebekraft und Reibkraft. Hole die Reibungszahlen aus dem Tabellenbuch, Tabelle «Reibungszahlen», Zeile Stahl / Gusseisen (Anwendung: Maschinenführung). a) Haftreibungszahl trocken? b) Haftreibungszahl geschmiert? c) Kraft zum Losschieben, trocken? d) Kraft zum Losschieben, geschmiert? e) Neu bekommt der Tisch eine Wälzführung. Nimm in der gleichen Tabelle die Zeile Wälzkörper / Stahl und rechne mit dem grössten Wert für μ. Welche Kraft bleibt?`,
  asks: (p) => [
    { k: 'a) μ_0 trocken', unit: '', v: TB_MU.haftTrocken, exakt: true, d: 2 }, { k: 'b) μ_0 geschmiert', unit: '', v: TB_MU.haftOel, exakt: true, d: 2 },
    { k: 'c) F trocken', unit: 'N', v: p.m * g * TB_MU.haftTrocken }, { k: 'd) F geschmiert', unit: 'N', v: p.m * g * TB_MU.haftOel }, { k: 'e) F Wälzführung', unit: 'N', v: p.m * g * TB_MU.waelz, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: TB_MU.gleitTrocken, msg: 'Das ist die Gleitreibungszahl. Zum Losschieben zählt die Haftreibung.' }, { ask: 2, v: p.m * TB_MU.haftTrocken, msg: 'kg ist keine Kraft. Zuerst F_N = m · g.' },
    { ask: 2, v: p.m * g * TB_MU.gleitTrocken, msg: 'Mit dieser Kraft gleitet er weiter, wenn er schon fährt. Zum Losschieben gilt die Haftreibung.' }, { ask: 4, v: p.m * g * 0.001, msg: 'Das ist der kleinste Wert. Rechne mit dem grössten, dann bist du auf der sicheren Seite.' },
  ],
  tipps: () => ['Die Tabelle hat Spalten für Haftreibung und Gleitreibung, je trocken und geschmiert. Der Tisch steht noch still.', 'Waagrecht gilt F_N = m · g. Dann F = μ · F_N.', 'Die Wälzführung steht in der untersten Zeile, in der Spalte Gleitreibung geschmiert. Die Tabelle «Rollreibungszahlen» (f in mm) brauchst du hier nicht.'],
  loesung: (p) => {
    const N = p.m * g;
    return [
      `Formel ohne Zahlen: ${eq(f('F') + ' = μ · ' + f('F_N'))} mit ${eq(f('F_N') + ' = m · g')}`,
      `a) und b) Tabellenbuch, Stahl / Gusseisen, Haftreibung: trocken <b>0,20</b>, geschmiert <b>0,10</b>.`, `${eq(f(`F_N = ${p.m} kg · 9,81 m/s² = ${fmt(N, 1)} N`))}`,
      `c) ${eq(f('F') + ` = 0,20 · ${fmt(N, 1)} N = ` + f(`<b>${fmt(N * 0.2, 1)} N</b>`))}`, `d) ${eq(f('F') + ` = 0,10 · ${fmt(N, 1)} N = ` + f(`<b>${fmt(N * 0.1, 1)} N</b>`))}. Öl halbiert die Kraft.`,
      `e) Wälzkörper / Stahl: 0,003 bis 0,001. ${eq(f('F') + ` = 0,003 · ${fmt(N, 1)} N = ` + f(`<b>${fmt(N * 0.003, 2)} N</b>`))}. Das ist ein Finger statt zwei Hände. (Dichtungen und Vorspannung kommen in Wirklichkeit dazu.)`,
    ];
  },
  loesungsbild: (p) => A.kraftSaeulen(['trocken', 'geschmiert', 'Wälzführung'], [0.2, 0.1, 0.003].map((x) => x * p.m * g), [0.2, 0.1, 0.003].map((x) => `${fmt(x * p.m * g, x < 0.01 ? 2 : 1)} N`)),
});

// ---------- fu36: Messreihe Reibkraft über Geschwindigkeit ----------
const V36 = [0, 50, 100, 200, 400, 600, 800, 1000];
type P36 = { F: number; k: number; w: number; o: number[][] };
const gleit36 = (p: P36) => { const q = [[1, 0.8, 0.65, 0.5, 0.4, 0.45, 0.5, 0.55], [1, 0.75, 0.6, 0.45, 0.5, 0.55, 0.6, 0.65], [1, 0.9, 0.75, 0.6, 0.5, 0.4, 0.45, 0.5]][p.k]; return q.map((x) => Math.round(x * p.F)); };
const waelz36 = (p: P36) => V36.map((_, i) => p.w + (i > 5 ? 2 : i > 3 ? 1 : 0));
const FU36: Task = task<P36>({
  id: 'fu36', karte: 'grund', stufe: 3, familie: 'bild', title: 'Messreihe: Ab wann läuft der Schlitten ruhig?', src: EIGEN,
  gen: erst<P36>({ F: 300, k: 0, w: 10, o: ord(3, 3) }, () => ({ F: pick([200, 300, 400, 500]), k: rng(0, 2, 1), w: pick([8, 10, 12]), o: ord(3, 3) })),
  text: (p) => `An einem Schlitten wurde die Reibkraft bei verschiedenen Vorschüben gemessen, zuerst mit einer geschmierten Gleitführung, dann mit einer Wälzführung.${tab(['v in mm/min', 'F_R Gleit in N', 'F_R Wälz in N'], V36.map((x, i) => [String(x), String(gleit36(p)[i]), String(waelz36(p)[i])]))}Bei v = 0 steht die Kraft kurz vor dem Losfahren. Skizziere zuerst beide Kurven in ein Diagramm. a) Bei welchem Vorschub ist die Reibkraft der Gleitführung am kleinsten? b) Um wie viel Prozent liegt sie dort unter dem Wert bei v = 0? c) In welchem Bereich kann die Gleitführung ruckeln (Stick-Slip)? d) Eine Zustellachse fährt mit 50 mm/min. Welche Führung passt?`,
  asks: (p) => {
    const G = gleit36(p), i = G.indexOf(Math.min(...G)), x = V36[i];
    return [
      { k: 'a) v', unit: 'mm/min', v: x, exakt: true }, { k: 'b) Abnahme', unit: '%', v: (1 - G[i] / G[0]) * 100 },
      W('c) Ruckeln', p.o[0], `unter ${x} mm/min`, [[`über ${x} mm/min`, 'Dort steigt die Reibkraft mit dem Tempo. Wird der Schlitten schneller, bremst es ihn mehr. Das ist stabil.'], [`genau bei ${x} mm/min`, 'Das ist nur die Grenze. Ruckeln entsteht, wo die Kraft mit mehr Tempo abnimmt.']]),
      W('d) Zustellachse', p.o[1], 'Wälzführung, die Kraft bleibt fast gleich', [['Gleitführung, die Kraft nimmt stark ab', 'Genau das ist das Problem: Losreissen, schnell rutschen, wieder hängen bleiben.'], ['Gleitführung, sie dämpft das Ruckeln weg', 'Gleitführungen dämpfen Schwingungen zwar gut. Das Ruckeln entsteht aber gerade durch ihre Reibung.']]),
    ];
  },
  fehler: (p) => {
    const G = gleit36(p), m = Math.min(...G);
    return [{ ask: 1, v: (m / G[0]) * 100, msg: 'So viel bleibt übrig. Gefragt ist, wie viel weniger es ist.' }, { ask: 0, v: 1000, msg: 'Lies in der Spalte F_R die kleinste Zahl, nicht das grösste Tempo.' }, { ask: 1, v: G[0] - m, msg: 'Das ist die Abnahme in Newton. Teile durch den Wert bei v = 0.' }];
  },
  tipps: () => ['Suche die kleinste Zahl in der mittleren Spalte.', 'Abnahme in % = (Wert bei 0 − kleinster Wert) : Wert bei 0 · 100 %.', 'Ruckeln: Der Schlitten reisst sich los, die Reibung wird plötzlich kleiner, er springt vor. In welchem Teil der Kurve fällt die Kraft?'],
  loesung: (p) => {
    const G = gleit36(p), i = G.indexOf(Math.min(...G)), x = V36[i];
    return [
      `Formel ohne Zahlen: Abnahme = (${f('F_0')} − ${f('F_min')}) : ${f('F_0')} · 100 %`,
      `a) Kleinste Reibkraft ${G[i]} N bei <b>${x} mm/min</b>.`, `b) ${eq(`(${G[0]} N − ${G[i]} N) : ${G[0]} N · 100 % = <b>${fmt((1 - G[i] / G[0]) * 100, 0)} %</b>`)}`,
      `c) <b>Unter ${x} mm/min</b> fällt die Kraft, wenn der Schlitten schneller wird. Er springt vor, bleibt stehen, springt wieder. Darüber trägt der Ölfilm.`,
      `d) Bei 50 mm/min liegt die Gleitführung mitten im Ruckelbereich. Bei der <b>Wälzführung</b> sind Anfahren und Fahren fast gleich (${waelz36(p)[0]} bis ${waelz36(p)[7]} N).`,
    ];
  },
  loesungsbild: (p) => A.reibkurve(V36, gleit36(p), waelz36(p)),
});

// ---------- fu37: Schwalbenschwanz aus dem Text ----------
type P37 = { b: number; h: number; s: number; o: number[][] };
const fuss = (p: P37) => p.b - (2 * p.h) / Math.tan(Math.PI / 3);
const FU37: Task = task<P37>({
  id: 'fu37', karte: 'gleit', stufe: 3, familie: 'kette', title: 'Schwalbenschwanz skizzieren und nachstellen', src: EIGEN,
  gen: erst<P37>({ b: 60, h: 15, s: 0.05, o: ord(3, 3) }, () => { const [b, h] = pick([[60, 15], [80, 20], [100, 25], [50, 12], [120, 30], [70, 18]]); return { b, h, s: pick([0.04, 0.05, 0.08, 0.1, 0.12]), o: ord(3, 3) }; }),
  text: (p) => `Eine Führungsbahn hat im Querschnitt die Form eines Schwalbenschwanzes. Oben ist die Bahn am breitesten: ${p.b} mm. Sie ist ${p.h} mm hoch und wird nach unten schmaler. Die schrägen Seiten stehen unter 60° zur Grundfläche. Der Schlitten liegt von oben auf und umfasst die Bahn auf beiden Seiten.<br>Mach zuerst eine Skizze vom Querschnitt mit allen Massen. a) Wie breit ist die Bahn unten am Fuss? b) Welche Flächen tragen das Gewicht des Schlittens? c) Welche Flächen verhindern, dass der Schlitten abhebt? d) Auf einer Seite sitzt eine Keilleiste mit der Neigung 1 : 100. Nach einem Jahr hat sie ${fmt(p.s, 2)} mm Spiel (senkrecht zur Leiste gemessen). Wie weit musst du die Leiste längs verschieben?`,
  asks: (p) => [
    { k: 'a) Breite unten', unit: 'mm', v: fuss(p), tol: 0.01, d: 1 },
    W('b) Gewicht', p.o[0], 'die waagrechten Flächen', [['die schrägen Flächen', 'Sie liegen unter dem Überhang. Das Gewicht drückt den Schlitten von ihnen weg.'], ['alle Flächen gleich stark', 'An den schrägen Flächen ist immer etwas Spiel. Das Gewicht liegt waagrecht auf.']]),
    W('c) Abheben', p.o[1], 'die schrägen Flächen', [['die waagrechten Flächen', 'Von ihnen kann man den Schlitten einfach abheben.'], ['die Stirnflächen der Bahn', 'Die Stirnflächen sind am Anfang und am Ende der Bahn. Sie halten nichts nach oben.']]),
    { k: 'd) Verschiebung', unit: 'mm', v: p.s * 100 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.b - p.h / Math.tan(Math.PI / 3), msg: 'Die Bahn wird auf beiden Seiten schmaler. Zweimal abziehen.' }, { ask: 0, v: p.b - 2 * p.h * Math.tan(Math.PI / 3), msg: 'Der Winkel liegt an der Grundfläche. Seitliches Stück = Höhe : tan 60°.' },
    { ask: 0, v: p.b + (2 * p.h) / Math.tan(Math.PI / 3), msg: 'Unten ist die Bahn schmaler, nicht breiter. Sonst könnte man den Schlitten abheben.' }, { ask: 3, v: p.s / 100, msg: '1 : 100 heisst: 100 mm verschieben gibt 1 mm Dicke. Der Weg ist grösser als das Spiel.' },
  ],
  tipps: () => ['Die Form gleicht einem Trapez, das auf der kurzen Seite steht.', 'Zeichne links ein rechtwinkliges Dreieck: Höhe h, Winkel 60°. Das seitliche Stück ist h : tan 60°.', 'Neigung 1 : 100: Auf 100 mm Länge wird die Leiste 1 mm dicker.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('tan α = ' + l('h') + ' : ' + l('x'))} (x = seitliches Stück auf einer Seite) und Neigung = Dickenunterschied : Länge`,
    `a) Seitliches Stück: ${eq(`${p.h} mm : tan 60° = ${fmt(p.h / Math.tan(Math.PI / 3), 2)} mm`)}. ${eq(l('b_unten') + ` = ${p.b} − 2 · ${fmt(p.h / Math.tan(Math.PI / 3), 2)} = ` + l(`<b>${fmt(fuss(p), 1)} mm</b>`))}`,
    'b) Das Gewicht liegt auf den <b>waagrechten Flächen</b>.', 'c) Die <b>schrägen Flächen</b> greifen unter den Überhang. Darum hebt der Schlitten nicht ab.',
    `d) ${eq(`${fmt(p.s, 2)} mm · 100 = ` + l(`<b>${fmt(p.s * 100, 0)} mm</b>`))}. So stellt man feinfühlig nach: Ein grosser Weg gibt eine kleine Änderung.`,
  ],
  loesungsbild: (p) => A.schwalbe({ bo: String(p.b), bu: fmt(fuss(p), 1), h: String(p.h) }),
});

// ---------- fu38: Kugelgewindetrieb umgekehrt auslegen ----------
type P38 = { P: number; n: number; imp: number; s: number; m: number };
const FU38: Task = task<P38>({
  id: 'fu38', karte: 'waelz', stufe: 3, familie: 'umgekehrt', title: 'Welche Steigung braucht die Achse?', src: EIGEN,
  gen: erst<P38>({ P: 10, n: 3000, imp: 2000, s: 450, m: 120 }, () => ({ P: pick([5, 10, 20]), n: pick([1500, 2000, 3000]), imp: pick([1000, 2000, 4000]), s: rng(200, 900, 50), m: rng(60, 200, 20) })),
  text: (p) => `Eine Fräsmaschine soll im Eilgang mit ${fmt((p.P * p.n) / 1000, 1)} m/min fahren. Der Tisch hat eine Masse von ${p.m} kg. Der Motor sitzt direkt auf der Spindel eines Kugelgewindetriebs und dreht höchstens mit ${p.n} 1/min. Die Spindel ist ⌀32 mm und eingängig. a) Welche Steigung P muss die Spindel haben? b) Wie viele Umdrehungen braucht es für einen Weg von ${p.s} mm? c) Wie viele Sekunden dauert dieser Weg im Eilgang (Beschleunigen weglassen)? d) Der Drehgeber am Motor gibt ${p.imp} Impulse pro Umdrehung. Welchem Weg entspricht ein Impuls, in µm?`,
  asks: (p) => [{ k: 'a) P', unit: 'mm', v: p.P, exakt: true }, { k: 'b) Umdrehungen', unit: '', v: p.s / p.P }, { k: 'c) t', unit: 's', v: (p.s / (p.P * p.n)) * 60, d: 2 }, { k: 'd) Weg pro Impuls', unit: 'µm', v: (p.P / p.imp) * 1000, d: 2 }],
  fehler: (p) => [
    { ask: 0, v: p.P / 1000, msg: 'Das ist in Metern. 1 m = 1000 mm.' }, { ask: 2, v: p.s / (p.P * p.n), msg: 'Das sind Minuten, weil n pro Minute gilt. Mal 60.' },
    { ask: 3, v: p.P / p.imp, msg: 'Das ist in mm. 1 mm = 1000 µm.' }, { ask: 3, v: p.imp / p.P, msg: 'Das sind Impulse pro mm. Gefragt ist der Weg pro Impuls.' },
  ],
  tipps: () => ['Eine Umdrehung schiebt die Mutter um eine Steigung P weiter. Masse und Spindeldurchmesser brauchst du hier nicht.', 'v = n · P. Stelle nach P um. Achte auf m und mm.', 'Weg pro Impuls = P : Anzahl Impulse.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(v('v') + ' = n · ' + l('P'))}, umgestellt ${eq(l('P') + ' = ' + v('v') + ' : n')}`,
    `a) ${eq(l('P') + ` = ${fmt(p.P * p.n, 0)} mm/min : ${p.n} 1/min = ` + l(`<b>${p.P} mm</b>`))}`, `b) ${eq(`${p.s} mm : ${p.P} mm = <b>${fmt(p.s / p.P, 1)} Umdrehungen</b>`)}`,
    `c) ${eq(`t = ${p.s} mm : ${fmt(p.P * p.n, 0)} mm/min · 60 s/min = <b>${fmt((p.s / (p.P * p.n)) * 60, 2)} s</b>`)}`, `d) ${eq(`${p.P} mm : ${p.imp} = ${fmt(p.P / p.imp, 5)} mm = ` + l(`<b>${fmt((p.P / p.imp) * 1000, 2)} µm</b>`))}`,
    'Grosse Steigung = schnell, aber grober. Kleine Steigung = feiner, aber langsamer.',
  ],
  loesungsbild: (p) => A.steigung({ P: `P = ${p.P}`, s: `${p.s} mm = ${fmt(p.s / p.P, 1)} Umdrehungen` }),
});

export const ABWECHSLUNG: Task[] = sauber([FU34, FU35, FU36, FU37, FU38]);
