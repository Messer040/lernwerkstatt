// Probeklausur «Gestaltungstechnik» (30 P). Block der Teilprüfung, kein eigenes Kapitel in TopDesign. Eigene Bauteile, Werte und Texte.
// Belege: Gussfehler FK S. 103, Formschräge TB S. 175, Freistich NA 2022 S. 68, Gewindeauslauf NA S. 238, Gestaltfestigkeit TB S. 48–50,
// Biegehalbmesser S235JR TB S. 386, Klemmlänge NA S. 248, Schweissen FK S. 249, Spaltkorrosion FK S. 538, Kleben MW S. 77, Montage FK S. 508.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import * as B from './bilder';
import { sigmaGW } from './aufgaben';

const SRC = 'Probeklausur Gestaltungstechnik';
const ord = (n: number) => [...Array(n)].map(() => mische(6));

/** Stellen an der Konsole: Frage, Grund und Verbesserung. Reihenfolge wie in gussKonsole. */
const GUSS: { f: string; g: string; v: string }[] = [
  { f: 'Wo droht ein Lunker?', g: 'Die dicke Ecke erstarrt zuletzt.', v: 'Dicke Ecke weglassen: überall etwa gleiche Wanddicke.' },
  { f: 'Wo reisst das Teil beim Abkühlen am ehesten ein?', g: 'An der scharfen Innenecke entstehen Spannungsspitzen.', v: 'Innenecke runden, wie auf der anderen Seite der Wand.' },
  { f: 'Wo klemmt der Sand beim Abheben der Form?', g: 'Die hohe Wand steht genau parallel zur Abheberichtung.', v: 'Formschräge vorsehen.' },
  { f: 'Wo fräst man unnötig viel?', g: 'Die ganze Unterseite liegt auf und muss bearbeitet werden.', v: 'Nur zwei schmale Arbeitsleisten stehen lassen.' },
];
/** Stellen an der Welle: Problem, richtige Verbesserung. Reihenfolge wie in wellenEntwurf. */
const WELLE: { p: string; v: string; g: string }[] = [
  { p: 'Wellenende links', v: 'Fase anbringen', g: 'Die Fase hilft beim Aufschieben vom Lager. Sie gehört ans scharfkantige Wellenende.' },
  { p: 'Lagersitz am Bund', v: 'Freistich anbringen', g: 'Der Freistich gibt der Schleifscheibe Auslauf. Er gehört in die Ecke vom geschliffenen Sitz.' },
  { p: 'Passfedernut am Bund', v: 'Nut vom Bund wegrücken', g: 'So liegen zwei Kerben nicht an der gleichen Stelle. Das betrifft nur die Passfedernut.' },
  { p: 'Gewinde am Absatz', v: 'Gewinderille anbringen', g: 'Die Rille gibt dem Gewindewerkzeug Auslauf. Sie gehört ans Ende vom Gewinde.' },
];

/** Kleinster Biegehalbmesser für S235JR: Dicke, quer, längs zur Walzrichtung (TB S. 386). */
const BIEG: [number, number, number][] = [[4, 5, 6], [5, 6, 8], [6, 8, 10], [7, 10, 12], [8, 12, 16], [10, 16, 20]];

type Skizze = { m: B.MotivName; gut: string; fehler: string; fix: string };
const FUEGEN: Skizze[] = [
  { m: 'nahtKreuzung', gut: 'Die Rippe ist freigeschnitten. Die Nähte kreuzen sich nicht.', fehler: 'Im Eck treffen sich mehrere Nähte.', fix: 'Rippe im Eck freischneiden' },
  { m: 'zugaenglich', gut: 'Die Elektrode erreicht die Wurzel.', fehler: 'Im spitzen Winkel erreicht die Elektrode die Wurzel nicht.', fix: 'Winkel für die Elektrode öffnen' },
  { m: 'kleben', gut: 'Die Klebefläche ist gross und wird auf Abscherung belastet.', fehler: 'Die Klebefläche ist klein und wird auf Zug belastet.', fix: 'Teile überlappen und kleben' },
  { m: 'spalt', gut: 'Der Spalt ist geschlossen. Es bleibt kein Wasser stehen.', fehler: 'Im offenen Spalt bleibt Wasser stehen: Korrosion.', fix: 'Spalt auf beiden Seiten zuschweissen' },
];
const MONTAGE: Skizze[] = [
  { m: 'lagerMontage', gut: 'Das Lager klemmt erst auf seinem Sitz.', fehler: 'Das Lager klemmt auf dem ganzen Weg.', fix: 'Welle vor dem Lagersitz absetzen' },
  { m: 'schluessel', gut: 'Der Schlüssel hat Platz zum Drehen.', fehler: 'Der Schlüssel stösst an die Wand.', fix: 'Schraube von der Wand wegrücken' },
  { m: 'verwechslung', gut: 'Der Deckel passt nur in einer Lage.', fehler: 'Der Deckel passt in mehreren Lagen. Man kann ihn verdreht montieren.', fix: 'Lochbild unsymmetrisch machen' },
  { m: 'fase', gut: 'Die Fasen führen den Bolzen ein.', fehler: 'Scharfe Kanten treffen aufeinander. Der Bolzen verkantet.', fix: 'Fasen an beiden Teilen anbringen' },
];
const SPANEND: Skizze[] = [
  { m: 'sackloch', gut: 'Der Grund hat die Form der Bohrspitze.', fehler: 'Ein flacher Grund braucht ein Sonderwerkzeug.', fix: 'Grund mit der Bohrspitze lassen' },
  { m: 'bohreransatz', gut: 'Der Bohrer setzt auf einer ebenen Fläche an.', fehler: 'Auf der schrägen Fläche verläuft der Bohrer.', fix: 'Ebene Ansatzfläche vorsehen' },
  { m: 'innenecke', gut: 'Der Eckradius passt zum runden Fräser.', fehler: 'Ein runder Fräser kann keine scharfe Innenecke herstellen.', fix: 'Innenecken mit Radius zeichnen' },
  { m: 'gleicheHoehe', gut: 'Beide Flächen lassen sich in einem Durchgang fräsen.', fehler: 'Zwei Höhen brauchen zwei Einstellungen.', fix: 'Beide Flächen gleich hoch legen' },
];

interface SP { i: number[]; g: boolean[]; o: number[][] }
/** Drei Skizzen beurteilen und eine ungünstige verbessern. */
const serienTask = (id: string, title: string, src: string, liste: Skizze[], tipps: string[]): Task => task<SP>({
  id, karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC}; ${src}`, title,
  gen: () => { let g: boolean[]; do g = [0, 1, 2].map(() => pick([true, false])); while (g.every((x) => x === g[0])); return { i: mischen([0, 1, 2, 3]).slice(0, 3), g, o: ord(1) }; },
  draw: (p) => B.serie(p.i.map((x, n) => [liste[x].m, p.g[n]])),
  loesungsbild: (p) => B.serie(p.i.map((x) => [liste[x].m, true]), true, 'Alle drei Skizzen günstig gestaltet'),
  text: (p) => `Drei Entwürfe: A, B und C. a) bis c) Sind sie günstig gestaltet? d) Wie verbesserst du Skizze ${'ABC'[p.g.indexOf(false)]}?`,
  asks: (p) => {
    const n = p.g.indexOf(false), s = liste[p.i[n]];
    return [
      ...p.i.map((x, j) => ({ kind: 'choice' as const, k: `${'abc'[j]}) Skizze ${'ABC'[j]}`, opts: ['günstig', 'ungünstig'], a: p.g[j] ? 0 : 1, why: p.g[j] ? [undefined, liste[x].gut] : [liste[x].fehler, undefined] })),
      wahl(`d) Skizze ${'ABC'[n]} verbessern`, p.o[0], s.fix, liste.filter((x) => x !== s).map((x): [string, string] => [x.fix, `Das hilft hier nicht. Das Problem ist: ${s.fehler}`])),
    ];
  },
  tipps: () => tipps,
  loesung: (p) => [
    ...p.i.map((x, j) => `${'abc'[j]}) ${'ABC'[j]} ist ${p.g[j] ? 'günstig' : 'ungünstig'}. ${p.g[j] ? liste[x].gut : liste[x].fehler}`),
    `d) ${liste[p.i[p.g.indexOf(false)]].fix}.`,
  ],
});

/** Massnahmen zu den drei Grundregeln. */
const REGELN: { t: string; r: 0 | 1 | 2 }[] = [
  { t: 'Zwei Halter gleich bauen, statt einen linken und einen rechten.', r: 0 },
  { t: 'Ein gebogenes Blech nehmen, statt drei Teile zu verschweissen.', r: 0 },
  { t: 'Eine Welle mit einem Festlager und einem Loslager führen.', r: 1 },
  { t: 'Ein Moment mit der Passfeder übertragen und nicht zusätzlich mit einem Stift.', r: 1 },
  { t: 'Den Kettentrieb mit einem Gitter abdecken.', r: 2 },
  { t: 'Einen Scherstift einbauen, der bei Überlast zuerst bricht.', r: 2 },
];
const R3 = ['einfach', 'eindeutig', 'sicher'];
const R3W = ['Einfach heisst: wenige und günstige Teile.', 'Eindeutig heisst: Jede Aufgabe hat genau einen klaren Weg.', 'Sicher heisst: Mensch und Maschine sind geschützt.'];

/** Funktion und passendes Maschinenelement. */
const FUNKTION: { t: string; r: string; x: [string, string][] }[] = [
  { t: 'Ein Deckel wird auf ein Gehäuse geschraubt. Zwischen den Flächen darf kein Öl austreten. Nichts dreht sich.', r: 'O-Ring', x: [['Wellendichtring', 'Er dichtet eine drehende Welle. Hier stehen beide Teile still.'], ['Sicherungsring', 'Er hält Teile axial fest. Er dichtet nicht.']] },
  { t: 'Eine drehende Welle geht durch die Gehäusewand. Das Öl muss im Gehäuse bleiben.', r: 'Wellendichtring', x: [['O-Ring', 'Ein O-Ring in der Nut dichtet vor allem ruhende Teile. An der drehenden Welle nützt er sich ab.'], ['Distanzring', 'Er hält nur den Abstand. Er dichtet nicht.']] },
  { t: 'Ein Zahnrad soll ein Drehmoment von der Welle übernehmen. Man will es wieder abziehen können.', r: 'Passfeder', x: [['Sicherungsring', 'Er hält nur axial. Ein Drehmoment überträgt er nicht.'], ['Schweissnaht', 'Sie überträgt das Moment, aber man kann das Rad nicht mehr abziehen.']] },
  { t: 'Zwei Platten müssen nach jeder Demontage wieder genau gleich zueinander liegen.', r: 'Zylinderstifte', x: [['Sechskantschrauben', 'Im Durchgangsloch haben sie Spiel. Sie klemmen, aber sie zentrieren nicht.'], ['Distanzhülsen', 'Sie halten nur den Abstand. Seitlich legen sie nichts genau fest.']] },
  { t: 'Ein Lager darf auf dem Wellenende nicht nach aussen wandern. Es ist wenig Platz und die Axialkraft ist klein.', r: 'Sicherungsring', x: [['Passfeder', 'Sie überträgt ein Drehmoment. Axial hält sie nicht.'], ['Wellendichtring', 'Er dichtet ab. Er hält kein Lager.']] },
];

const W = (d: number) => (Math.PI * d ** 3) / 32;
interface KB { d: number; M: number; b1: number; b2: number; bk: number; o: number[][] }
const kb = (p: KB) => { const gw = sigmaGW(235, p.b1, p.b2, p.bk), sb = (p.M * 1000) / W(p.d); return { gw, sb, nu: gw / sb }; };

export const KLAUSUR: Task[] = [
  task({
    id: 'gtk1', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC}; Fachkunde S. 103; Tabellenbuch S. 175`,
    title: 'Klausur 1: Gegossene Konsole beurteilen (4 P)',
    gen: () => ({ nr: mischen([1, 2, 3, 4]), f: mischen([0, 1, 2, 3]) }),
    draw: (p) => B.gussKonsole(p.nr),
    loesungsbild: () => B.gussKonsole(null, true),
    text: () => 'Die Konsole ist gegossen und im Schnitt gezeichnet. Vier Stellen sind ungünstig. Ordne zu.',
    asks: (p) => p.f.map((x, n) => ({
      kind: 'choice' as const, k: `${'abcd'[n]}) ${GUSS[x].f}`, opts: ['Stelle 1', 'Stelle 2', 'Stelle 3', 'Stelle 4'], a: p.nr[x] - 1,
      why: [1, 2, 3, 4].map((q) => { const y = p.nr.indexOf(q); return y === x ? undefined : `An dieser Stelle gilt: ${GUSS[y].g}`; }),
    })),
    tipps: () => ['Wo ist am meisten Werkstoff an einem Ort?', 'Vergleiche die zwei Ecken links und rechts von der Wand.', 'Der Sand wird mit der Form nach oben vom Modell abgehoben. Welche Fläche reibt dabei am Sand?'],
    loesung: (p) => p.f.map((x, n) => `${'abcd'[n]}) Stelle ${p.nr[x]}: ${GUSS[x].g} ${GUSS[x].v}`),
  }),
  task({
    id: 'gtk2', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC}; Normen-Auszug S. 238, Ausgabe 2022 S. 68; Tabellenbuch S. 49`,
    title: 'Klausur 2: Wellenentwurf verbessern (4 P)',
    gen: () => ({ nr: mischen([1, 2, 3, 4]), o: ord(4) }),
    draw: (p) => B.wellenEntwurf(p.nr),
    loesungsbild: () => B.wellenEntwurf(null, true),
    text: () => 'Ein Wellenentwurf hat vier ungünstige Stellen. Was verbesserst du an jeder Stelle?',
    asks: (p) => [1, 2, 3, 4].map((q) => { const y = p.nr.indexOf(q); return wahl(`Stelle ${q}`, p.o[q - 1], WELLE[y].v, WELLE.filter((_, j) => j !== y).map((x): [string, string] => [x.v, x.g])); }),
    tipps: () => ['Überlege zuerst, was an der Stelle passiert: montieren, schleifen, Kraft übertragen oder Gewinde schneiden.', 'Schleifscheibe und Gewindewerkzeug brauchen Platz zum Auslaufen.', 'Zwei Kerben an der gleichen Stelle verstärken sich.'],
    loesung: (p) => [1, 2, 3, 4].map((q) => { const x = WELLE[p.nr.indexOf(q)]; return `Stelle ${q} (${x.p}): ${x.v}. ${x.g}`; }),
  }),
  task<KB>({
    id: 'gtk3', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC}; Tabellenbuch S. 48–50`,
    title: 'Klausur 3: Hält die Achse auf Dauer? (4 P)',
    gen: () => {
      for (;;) {
        const p: KB = { d: pick([25, 30, 35, 40]), M: rng(60, 480, 20), b1: pick([0.85, 0.88, 0.9]), b2: pick([0.82, 0.85, 0.88]), bk: pick([1.6, 1.8, 2, 2.4]), o: ord(1) };
        const n = kb(p).nu;
        if (n > 1.05 && n < 2.3 && Math.abs(n - 1.5) > 0.1) return p;
      }
    },
    draw: (p) => B.achseBiegung(`⌀${p.d}`),
    loesungsbild: (p) => B.achseBiegung(`⌀${p.d}`, true),
    text: (p) => `Eine umlaufende Achse ⌀${p.d} mm aus E295 wird an einem Absatz mit M_b = ${p.M} N·m gebogen. σ_bW = 235 N/mm², b_1 = ${fmt(p.b1)}, b_2 = ${fmt(p.b2)}, β_k = ${fmt(p.bk, 1)}. Verlangt ist eine Sicherheit von mindestens 1,5 gegen Dauerbruch.`,
    asks: (p) => { const r = kb(p), ok = r.nu >= 1.5; return [
      { k: 'a) Biegespannung σ_b', unit: 'N/mm²', v: r.sb, d: 1, tol: 0.015 },
      { k: 'b) Gestaltwechselfestigkeit σ_GW', unit: 'N/mm²', v: r.gw, d: 1, tol: 0.015 },
      { k: 'c) Vorhandene Sicherheit ν_D', unit: '', v: r.nu, d: 2, tol: 0.02 },
      wahl('d) Urteil und Massnahme', p.o[0], ok ? 'Sie hält. Ein grösserer Radius gäbe noch mehr Reserve.' : 'Sie hält nicht. Ein grösserer Radius senkt die Kerbwirkung.', [
        [ok ? 'Sie hält nicht. Ein grösserer Radius senkt die Kerbwirkung.' : 'Sie hält. Ein grösserer Radius gäbe noch mehr Reserve.', ok ? 'Die vorhandene Sicherheit ist grösser als 1,5. Also genügt die Achse.' : 'Die vorhandene Sicherheit ist kleiner als 1,5. Also genügt die Achse nicht.'],
        [ok ? 'Sie hält. Ein kleinerer Radius gäbe noch mehr Reserve.' : 'Sie hält nicht. Ein kleinerer Radius senkt die Kerbwirkung.', 'Ein kleinerer Radius macht die Kerbe schärfer. β_k wird grösser, die Achse wird schwächer.'],
      ]),
    ]; },
    fehler: (p) => { const r = kb(p); return [
      { ask: 0, v: r.sb / 2, msg: 'Das W für Biegung hat die Zahl 32 im Nenner. Mit 16 rechnet man Torsion.' },
      { ask: 1, v: 235 * p.b1 * p.b2 * p.bk, msg: 'Durch β_k teilen. Die Kerbe macht die Achse schwächer.' },
      { ask: 2, v: 235 / r.sb, msg: 'Hier fehlen Oberfläche, Grösse und Kerbe. Nimm σ_GW statt σ_bW.' },
    ]; },
    tipps: () => ['Zuerst M_b in N·mm umrechnen. Dann W = π · d³ : 32.', 'σ_GW ist kleiner als σ_bW: Oberfläche, Grösse und Kerbe schwächen.', 'Sicherheit: Was hält es aus, geteilt durch das, was wirkt.'],
    loesung: (p) => { const r = kb(p); return [
      'σ_b = M_b : W', `a) W = π · ${p.d}³ : 32 = ${fmt(W(p.d), 0)} mm³, σ_b = ${p.M * 1000} N·mm : ${fmt(W(p.d), 0)} mm³ = ${fmt(r.sb, 1)} N/mm²`,
      `b) σ_GW = σ_bW · b_1 · b_2 : β_k = 235 · ${fmt(p.b1)} · ${fmt(p.b2)} : ${fmt(p.bk, 1)} = ${fmt(r.gw, 1)} N/mm²`,
      'ν_D = σ_GW : σ_b', `c) ν_D = ${fmt(r.gw, 1)} : ${fmt(r.sb, 1)} = ${fmt(r.nu, 2)}`,
      `d) ${fmt(r.nu, 2)} ist ${r.nu >= 1.5 ? 'grösser' : 'kleiner'} als 1,5: Die Achse hält ${r.nu >= 1.5 ? 'auf Dauer' : 'nicht sicher auf Dauer'}. Ein grösserer Radius senkt β_k.`,
    ]; },
  }),
  task({
    id: 'gtk4', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC}; Tabellenbuch S. 386`,
    title: 'Klausur 4: Blechwinkel und Walzrichtung (2 P)',
    gen: () => ({ b: pick(BIEG), o: ord(1) }),
    draw: () => B.einzeln(B.MOTIVE.walzrichtung, false, false, 'Biegelinie längs zur Walzrichtung'),
    loesungsbild: () => B.einzeln(B.MOTIVE.walzrichtung, true, false, 'Biegelinie quer zur Walzrichtung'),
    text: (p) => `Ein Winkel aus S235JR ist ${p.b[0]} mm dick und wird um 90° kalt gebogen. Die Biegelinie liegt längs zur Walzrichtung. Auf der Zeichnung steht R${p.b[1]}. Tabelle für diese Dicke: kleinster Biegehalbmesser quer ${p.b[1]} mm, längs ${p.b[2]} mm.`,
    asks: (p) => [
      { k: 'a) Kleinster erlaubter Radius in dieser Lage', unit: 'mm', v: p.b[2], d: 0, exakt: true },
      wahl(`b) Die Funktion verlangt R${p.b[1]}. Was änderst du?`, p.o[0], 'den Zuschnitt um 90° gedreht aus dem Blech schneiden', [
        ['den Zuschnitt um 180° gedreht aus dem Blech schneiden', 'Nach 180° liegt die Biegelinie wieder längs zur Walzrichtung.'],
        ['den Zuschnitt mit mehr Zugabe aus dem Blech schneiden', 'Die Grösse ändert nichts an der Walzrichtung. Es reisst trotzdem.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: p.b[1], msg: 'Das gilt quer zur Walzrichtung. Hier liegt die Biegelinie längs.' }],
    tipps: () => ['Längs zur Walzrichtung reisst das Blech leichter.', 'Lies die Tabelle in der Zeile «längs».', 'Man kann das Teil anders auf der Blechtafel anordnen.'],
    loesung: (p) => ['r_vorhanden = r_längs (Grenzfall)', `a) Längs gilt mindestens R${p.b[2]}. R${p.b[1]} ist zu klein: Aussen gibt es Risse.`, `b) Dreht man den Zuschnitt um 90°, liegt die Biegelinie quer zur Walzrichtung. Dann genügt R${p.b[1]}.`],
  }),
  task({
    id: 'gtk5', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC}; Normen-Auszug S. 248`,
    title: 'Klausur 5: Hülse unter dem Schraubenkopf (3 P)',
    gen: () => { const d = pick([8, 10, 12, 16]); return { d, h: pick([1.5, 2, 2.5]) * d, o: ord(1) }; },
    draw: () => B.einzeln(B.MOTIVE.klemmlaenge, false, false, 'Deckel mit kurzer Schraube'),
    loesungsbild: () => B.einzeln(B.klemmHuelse, true, false, 'Längere Schraube mit Hülse'),
    text: (p) => `Ein Deckel (${fmt(p.h, 0)} mm dick) wird mit einer Schraube M${p.d} befestigt. Die Verbindung wird stark gerüttelt. Die Klemmlänge soll darum mindestens 5 · d sein. Eine Hülse unter dem Kopf verlängert die Klemmlänge.`,
    asks: (p) => [
      { k: 'a) Verlangte Klemmlänge L_k', unit: 'mm', v: 5 * p.d, d: 0, exakt: true },
      { k: 'b) Länge der Hülse', unit: 'mm', v: 5 * p.d - p.h, d: 0, exakt: true },
      wahl('c) Warum hilft die lange Schraube?', p.o[0], 'Sie federt mehr und behält beim Setzen mehr Vorspannkraft.', [
        ['Sie federt weniger und behält beim Setzen mehr Vorspannkraft.', 'Eine lange Schraube ist weicher, nicht steifer. Gerade das hilft.'],
        ['Sie trägt auf mehr Gewindegängen und hält darum mehr aus.', 'Die Einschraubtiefe bleibt gleich. Länger wird nur der freie Teil.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: 5 * p.d, msg: 'Der Deckel gehört auch zur Klemmlänge. Zieh seine Dicke ab.' }],
    tipps: () => ['Klemmlänge: alles zwischen Kopf und erstem tragendem Gewindegang.', 'Deckel und Hülse liegen hintereinander.', 'Denke an ein Gummiband: Welches verliert mehr Kraft, wenn es etwas nachgibt, ein kurzes oder ein langes?'],
    loesung: (p) => [`a) L_k = 5 · ${p.d} mm = ${5 * p.d} mm`, 'l_Hülse = L_k − h', `b) ${5 * p.d} mm − ${fmt(p.h, 0)} mm = ${fmt(5 * p.d - p.h, 0)} mm`, 'c) Setzen sich die Flächen um wenige µm, verliert eine lange, weiche Schraube nur wenig Vorspannkraft.'],
  }),
  serienTask('gtk6', 'Klausur 6: Schweissen und Kleben beurteilen (3 P)', 'Fachkunde S. 249, 538; Machine World S. 77', FUEGEN,
    ['Schweissen: Kommt man überall hin? Treffen sich Nähte?', 'Klebstoff hält Abscherung gut, Zug und Schälen schlecht.', 'Denke auch an Regen: Wo bleibt Wasser stehen?']),
  serienTask('gtk7', 'Klausur 7: Montage beurteilen (3 P)', 'Fachkunde S. 508', MONTAGE,
    ['Stell dir vor, du montierst das Teil selbst.', 'Wie weit muss man mit Kraft schieben? Wo braucht das Werkzeug Platz?', 'Kann man das Teil falsch einbauen?']),
  serienTask('gtk8', 'Klausur 8: Bohren und Fräsen beurteilen (3 P)', 'eigene Beispiele', SPANEND,
    ['Welche Form hat das Werkzeug? Diese Form bleibt im Werkstück zurück.', 'Ein Bohrer braucht eine Fläche, die senkrecht zu ihm steht.', 'Jede neue Einstellung an der Maschine kostet Zeit.']),
  task({
    id: 'gtk9', karte: 'klausur', stufe: 1, familie: 'begruenden', src: `${SRC}; Grundregeln der Gestaltung`,
    title: 'Klausur 9: Drei Grundregeln anwenden (2 P)',
    gen: () => ({ i: mischen([0, 1, 2].map((r) => pick(REGELN.map((_, n) => n).filter((n) => REGELN[n].r === r)))) }),
    draw: () => B.grundregeln(),
    text: () => 'Jede Massnahme passt am besten zu einer Grundregel. Jede Regel kommt genau einmal vor.',
    asks: (p) => p.i.map((x, n) => ({ kind: 'choice' as const, k: `${'abc'[n]}) ${REGELN[x].t}`, opts: R3, a: REGELN[x].r, why: R3W.map((w, r) => (r === REGELN[x].r ? undefined : w)) })),
    tipps: () => ['Spart die Massnahme Teile oder Arbeit?', 'Ist klar, welches Teil welche Aufgabe übernimmt?', 'Schützt die Massnahme vor einem Schaden oder Unfall?'],
    loesung: (p) => p.i.map((x, n) => `${'abc'[n]}) ${R3[REGELN[x].r]}. ${R3W[REGELN[x].r]}`),
  }),
  task({
    id: 'gtk10', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: `${SRC}; Maschinenelemente nach Funktion`,
    title: 'Klausur 10: Maschinenelement zur Funktion (2 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3, 4]).slice(0, 2), o: ord(2) }),
    text: (p) => `Welches Teil wählst du? a) ${FUNKTION[p.i[0]].t} b) ${FUNKTION[p.i[1]].t}`,
    asks: (p) => p.i.map((x, n) => wahl(`${'ab'[n]}) Teil`, p.o[n], FUNKTION[x].r, FUNKTION[x].x)),
    tipps: () => ['Schreibe zuerst die Funktion in einem Wort auf: dichten, halten, zentrieren oder Moment übertragen.', 'Dreht sich etwas gegeneinander oder steht alles still?', 'Muss man die Teile wieder trennen können?'],
    loesung: (p) => p.i.map((x, n) => `${'ab'[n]}) ${FUNKTION[x].r}. ${FUNKTION[x].x.map((y) => `${y[0]}: ${y[1]}`).join(' ')}`),
  }),
];
