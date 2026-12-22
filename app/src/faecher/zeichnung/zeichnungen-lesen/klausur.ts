// Probeklausur «Zeichnungslesen» (30 P). Stoff: TopDesign Kap. 10 (S. 175–188). Eigene Worte, eigene Baugruppe (Riemenspannrolle).
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { abmass, passung } from './daten';
import { SR, halterWahl, liste, spannrolle, zeilen, type Fehlt } from './klausur-bilder';

const SRC = 'Probeklausur, Stoff TopDesign Kap. 10';
const ord = (n: number) => [...Array(n)].map(() => mische(6));
const ALLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const ABC = 'abcdef';
const NAME = zeilen(4, 5).map((z) => z[1]);

/** Aufgabe eines Teils, nach der man die Positionsnummer sucht. */
const ZWECK: [number, string, string][] = [
  [1, 'trägt die ganze Baugruppe', 'Das schraffierte Teil links mit der Bruchlinie unten: Dort geht die Maschine weiter.'],
  [2, 'trägt beide Lager und ist nicht geschnitten', 'Das lange weisse Teil auf der Mittellinie. Volle Teile schneidet man nicht längs.'],
  [4, 'hält die zwei Innenringe auf Abstand', 'Das kleine Rohr zwischen den Lagern, direkt auf der Achse.'],
  [5, 'hält den rechten Aussenring fest', 'Das Teil rechts aussen. Sein Ansatz reicht bis an den Aussenring.'],
  [6, 'trennt drehende und stehende Teile', 'Zwei Ringe mit Kugeln dazwischen: Hier rollt es.'],
  [7, 'hält den rechten Innenring auf der Achse', 'Das schmale schwarze Teil in der Nut der Achse.'],
  [8, 'verbindet den Deckel mit der Rolle', 'Kopf rechts aussen, Gewinde in der Rolle.'],
  [9, 'klemmt die Achse am Halter fest', 'Das Sechskantteil auf dem Gewinde links.'],
  [10, 'verteilt die Klemmkraft über das Langloch', 'Das dünne Teil zwischen Mutter und Halter.'],
];
const DREHT: [string, boolean, string][] = [
  ['Deckel', true, 'Er ist mit der Rolle verschraubt.'], ['Zylinderschraube', true, 'Sie sitzt in der Rolle und läuft mit ihr im Kreis.'], ['Aussenring vom Lager', true, 'Er sitzt fest in der Rolle.'],
  ['Innenring vom Lager', false, 'Er sitzt auf der Achse. Die Achse ist am Halter geklemmt.'], ['Distanzhülse', false, 'Sie sitzt auf der Achse zwischen den Innenringen.'], ['Sicherungsring', false, 'Er sitzt in der Nut der Achse.'], ['Achse', false, 'Die Mutter klemmt sie am Halter fest.'],
];
const SCHRITTE: [string, string][] = [
  ['Lager links in die Rolle pressen, bis zur Schulter', 'Dieses Lager liegt am tiefsten in der Rolle.'],
  ['Distanzhülse in die Rolle einlegen', 'Sie liegt zwischen den Lagern. Später kommt man nicht mehr hin.'],
  ['Lager rechts in die Rolle pressen', 'Es schliesst die Hülse ein.'],
  ['Rolle mit den Lagern auf die Achse schieben', 'Danach liegt der linke Innenring an der Schulter der Achse.'],
  ['Sicherungsring in die Nut der Achse setzen', 'Die Nut ist erst frei, wenn beide Lager ganz auf der Achse sind.'],
  ['Deckel an die Rolle schrauben', 'Der Deckel verdeckt den Sicherungsring. Darum kommt er am Schluss.'],
];
const FEHLT: Record<Fehlt, { t: string; f: string; g: string }> = {
  huelse: { t: 'die Distanzhülse', f: 'Der linke Innenring kann auf der Achse nach rechts rutschen.', g: 'Zwischen den Innenringen ist nichts mehr, was sie abstützt.' },
  ring: { t: 'der Sicherungsring', f: 'Die Rolle kann mit den Lagern von der Achse rutschen.', g: 'Die Nut in der Achse ist leer. Nichts hält den rechten Innenring.' },
  scheibe: { t: 'die Scheibe', f: 'Die Mutter liegt nur auf den zwei Rändern vom Langloch auf.', g: 'Die Mutter liegt direkt am Halter. Die Flächenpressung wird zu gross.' },
  schraube: { t: 'die Zylinderschraube', f: 'Der Deckel kann sich lösen und hält den Aussenring nicht mehr.', g: 'Die Löcher in Deckel und Rolle sind leer.' },
};
const FKT = ['Energie bereitstellen', 'Energie übertragen', 'Stützen und tragen', 'Teile verbinden', 'Sicherheit gewährleisten'];
const FKT_WAS = ['Das macht ein Motor oder eine Kurbel. Hier ist kein Antrieb gezeichnet.', 'Das machen Teile wie Riemen, Zahnräder und Wellen, die Drehung und Kraft weitergeben.', 'Das machen Gestelle, Lager und Führungen.', 'Das machen Schrauben, Muttern und Stifte.', 'Das machen Verkleidungen und Notfallschalter. Sie schützen Menschen.'];
const FTEIL: [string, number, string][][] = [
  [['Halter (Pos. 1)', 2, 'Er trägt die ganze Baugruppe.'], ['Rillenkugellager (Pos. 6)', 2, 'Es stützt die Rolle auf der Achse ab.']],
  [['Zylinderschraube (Pos. 8)', 3, 'Sie verbindet Deckel und Rolle.'], ['Sechskantmutter (Pos. 9)', 3, 'Sie verbindet Achse und Halter.']],
  [['Riemen', 1, 'Er bringt die Drehbewegung vom Motor zur Maschine.']],
];
const HALTER: string[] = ['', 'Bei einem runden Loch wäre über und unter der Achse fast kein Platz.', 'Ein waagrechtes Langloch ist im Schnitt oben und unten nur so hoch wie ein rundes Loch.', 'Bei einem offenen Schlitz gäbe es über der Achse keine Schnittfläche.'];

export const KLAUSUR: Task[] = [
  task({
    id: 'zlk1', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} (S. 179, 183)`,
    title: 'Klausur 1: Vom Zweck zur Positionsnummer (4 P)',
    gen: () => ({ z: mischen([...ZWECK.keys()]).slice(0, 4) }),
    draw: () => spannrolle({ nummern: ALLE }),
    text: () => 'Die Rolle spannt einen Riemen. Sie ist im Schnitt gezeichnet. Welche Position hat das Teil mit dieser Aufgabe?',
    asks: (p) => p.z.map((z, i) => ({ k: `${ABC[i]}) Dieses Teil ${ZWECK[z][1]}: Pos.`, unit: '', v: ZWECK[z][0], d: 0, exakt: true })),
    tipps: () => ['Gleiche Schraffur heisst gleiches Teil.', 'Welche Teile berühren sich? Geh von der Achse nach aussen.', 'Schwarz ausgefüllt sind sehr schmale Schnittflächen.'],
    loesung: (p) => p.z.map((z, i) => `${ABC[i]}) Pos. ${ZWECK[z][0]}, ${NAME[ZWECK[z][0] - 1]}. ${ZWECK[z][2]}`),
  }),
  task({
    id: 'zlk2', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 179, 184, 186)`,
    title: 'Klausur 2: Hauptaufgabe und Kraftfluss (3 P)',
    gen: () => ({ o: ord(3) }),
    draw: () => spannrolle({ nummern: [1, 2, 3, 4, 5, 6, 7, 9] }),
    text: () => 'Der Riemen läuft oben über die Rolle und drückt sie nach unten.',
    asks: (p) => [
      wahl('a) Hauptaufgabe der Baugruppe', p.o[0], 'den Riemen führen und spannen', [['den Riemen antreiben und bremsen', 'Die Achse steht still. Es gibt keinen Antrieb und keine Bremse.'], ['den Riemen auf eine Welle kuppeln', 'Es gibt keine drehende Welle, die man kuppeln könnte.'], ['den Riemen vor Schmutz schützen', 'Der Riemen liegt aussen frei auf der Rolle.']]),
      wahl('b) Weg der Kraft vom Riemen bis zum Halter', p.o[1], '3 → 6 → 2 → 1', [['3 → 5 → 7 → 2 → 1', 'Deckel und Sicherungsring halten nur axial. Die Riemenkraft wirkt radial und geht durch die Lager.'], ['3 → 6 → 4 → 2 → 1', 'Die Innenringe sitzen direkt auf der Achse. Die Hülse liegt nur dazwischen.'], ['3 → 6 → 2 → 9', 'Die Mutter klemmt nur. Am Schluss trägt der Halter die Kraft.']]),
      wahl('c) Warum rutscht die Achse im Langloch nicht nach unten?', p.o[2], 'Die Mutter klemmt, die Reibung hält.', [['Die Scheibe sperrt, die Form hält.', 'Die Scheibe ist flach und hat keine Nase. Sie kann nicht sperren.'], ['Das Loch ist eng, der Sitz hält.', 'Das Langloch hat über und unter der Achse viel Platz.'], ['Der Riemen zieht, die Spannung hält.', 'Der Riemen drückt die Rolle nach unten. Er hält sie nicht oben.']]),
    ],
    tipps: () => ['Dreht sich die Achse mit?', 'Suche Teile, die sich senkrecht zur Achse berühren: von aussen nach innen.', 'Ober- und unterhalb der Achse ist im Halter Luft. Was hält dann?'],
    loesung: () => ['a) Die Rolle führt und spannt den Riemen. Angetrieben wird hier nichts.', 'b) Riemen → Rolle (3) → Rillenkugellager (6) → Achse (2) → Halter (1). Die Achse wird dabei auf Biegung beansprucht.', 'c) Mutter und Bund klemmen den Halter ein. Die Reibung hält die Achse. Das ist Kraftschluss.'],
  }),
  task({
    id: 'zlk3', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} (S. 179, 186)`,
    title: 'Klausur 3: Was dreht sich, was steht? (3 P)',
    gen: () => { for (;;) { const i = mischen([...DREHT.keys()]).slice(0, 4), w = i.filter((x) => DREHT[x][1]).length; if (w > 0 && w < 4) return { i }; } },
    draw: () => spannrolle({ nummern: ALLE }),
    text: () => 'Der Riemen läuft. Die Mutter (Pos. 9) ist angezogen.',
    asks: (p) => p.i.map((x, n) => { const [t, w, g] = DREHT[x]; return { kind: 'choice' as const, k: `${ABC[n]}) ${t}`, opts: ['dreht sich mit', 'steht still'], a: w ? 0 : 1, why: w ? [undefined, g] : [g, undefined] }; }),
    tipps: () => ['Der Halter steht still. Was ist fest mit ihm verbunden?', 'Der Riemen dreht die Rolle. Was ist fest mit ihr verbunden?', 'Die Grenze liegt bei den Kugeln.'],
    loesung: (p) => p.i.map((x, n) => `${ABC[n]}) ${DREHT[x][0]}: ${DREHT[x][1] ? 'dreht sich mit' : 'steht still'}. ${DREHT[x][2]}`),
  }),
  task({
    id: 'zlk4', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 179, 186)`,
    title: 'Klausur 4: Montage planen (3 P)',
    gen: () => { let b = mischen([0, 1, 2, 3, 4, 5]); while (b.every((x, i) => x === i)) b = mischen(b); return { b, q: mischen([1, 2, 3, 4, 5]).slice(0, 3).sort((x, y) => x - y), o: ord(3) }; },
    draw: () => spannrolle({ nummern: [2, 3, 4, 5, 6, 7, 8] }),
    text: (p) => `Die Achse liegt bereit, die Rolle ist noch leer. Zuerst kommen beide Lager in die Rolle, erst danach kommt die Achse dazu. Bringe die Schritte in die richtige Reihenfolge.<br>${p.b.map((x, i) => `<b>${'ABCDEF'[i]}</b> ${SCHRITTE[x][0]}`).join('<br>')}`,
    asks: (p) => p.q.map((q, n) => {
      const bu = (x: number) => 'ABCDEF'[p.b.indexOf(x)];
      return wahl(`${ABC[n]}) Schritt ${q + 1}`, p.o[n], bu(q), [1, 2, 3].map((d) => (q + d + (d > 1 ? 1 : 0)) % 6).map((x): [string, string] => [bu(x), `Das ist ${x < q ? 'früher' : 'später'} dran. ${SCHRITTE[x][1]}`]));
    }),
    tipps: () => ['Die Rolle hat nur links eine Schulter. Von welcher Seite kommen die Teile hinein?', 'Welches Teil verdeckt am Schluss die anderen?', 'Der Sicherungsring braucht eine freie Nut.'],
    loesung: (p) => SCHRITTE.map(([t, g], i) => `${i + 1}. ${'ABCDEF'[p.b.indexOf(i)]}: ${t}. ${g}`),
  }),
  task({
    id: 'zlk5', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 179); Tabellenbuch Metall S. 275, 279`,
    title: 'Klausur 5: Lage der Ringnut (3 P)',
    gen: () => ({ L: pick([10, 12, 14, 16]), sp: pick([0.1, 0.2]) }),
    draw: (p) => spannrolle({ L: p.L, nummern: [2, 4, 6, 7] }),
    text: (p) => `Beide Innenringe und die Hülse liegen zwischen der Schulter der Achse und dem Sicherungsring.<br>geg.: Lager 6004 mit B = ${SR.B} mm, Hülse (Pos. 4) L = ${p.L} mm, Ring 20×1,2 mit s = 1,2 mm, Nutgrund d<sub>2</sub> = ${SR.d2} mm, Achse ⌀${SR.d}. Das axiale Spiel soll ${fmt(p.sp, 1)} mm sein.<br>ges.: a) Länge von Lager, Hülse und Lager zusammen, b) Abstand von der Schulter bis zur rechten Nutwand, c) Tiefe der Nut.`,
    asks: (p) => [
      { k: 'a) Länge zusammen', unit: 'mm', v: 2 * SR.B + p.L, d: 0, exakt: true },
      { k: 'b) Schulter bis rechte Nutwand', unit: 'mm', v: 2 * SR.B + p.L + SR.s + p.sp, d: 1, tol: 0.0005 },
      { k: 'c) Nuttiefe', unit: 'mm', v: (SR.d - SR.d2) / 2, d: 1, exakt: true },
    ],
    fehler: (p) => [{ ask: 0, v: SR.B + p.L, msg: 'Zähle die Lager im Schnitt: Links und rechts der Hülse sitzt je eines.' }, { ask: 1, v: 2 * SR.B + p.L + SR.s, msg: 'So bleibt kein Spiel. Rechne das axiale Spiel dazu.' }, { ask: 1, v: 2 * SR.B + p.L + p.sp, msg: 'Der Ring braucht auch Platz. Rechne seine Dicke dazu.' }, { ask: 2, v: SR.d - SR.d2, msg: 'Das ist der Unterschied der Durchmesser. Die Nut ist auf jeder Seite nur halb so tief.' }],
    tipps: () => ['Zähle von der Schulter nach rechts, was nebeneinander liegt.', 'Der Ring stützt sich an der rechten Nutwand ab.', 'Durchmesser zählen immer beide Seiten.'],
    loesung: (p) => ['a = 2 · B + L + s + Spiel', `a) 2 · ${SR.B} + ${p.L} = ${2 * SR.B + p.L} mm`, `b) ${2 * SR.B + p.L} + 1,2 + ${fmt(p.sp, 1)} = ${fmt(2 * SR.B + p.L + SR.s + p.sp, 1)} mm`, `c) (${SR.d} − ${SR.d2}) : 2 = 0,5 mm`],
  }),
  task({
    id: 'zlk6', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC} (S. 179); Normen-Auszug Tab. 106/1 und 107/1`,
    title: 'Klausur 6: Hülse auf der Achse (3 P)',
    gen: () => ({ q: pick([['H7', 'g6'], ['H7', 'f7'], ['F7', 'h6']] as [string, string][]), o: ord(1) }),
    draw: () => spannrolle({ nummern: [2, 4] }),
    text: (p) => { const [EI, ES] = abmass(20, p.q[0]), [ei, es] = abmass(20, p.q[1]), v = (x: number) => (x > 0 ? `+${x}` : fmt(x, 0)); return `Die Distanzhülse (Pos. 4) sitzt mit ⌀20 ${p.q[0]}/${p.q[1]} auf der Achse (Pos. 2).<br>Abmasse in µm: ${p.q[0]}: ${v(ES)} / ${v(EI)}, ${p.q[1]}: ${v(es)} / ${v(ei)}.`; },
    asks: (p) => { const r = passung(20, p.q[0], p.q[1]); return [
      { k: 'a) Höchstspiel', unit: 'µm', v: r.psh, d: 0, exakt: true }, { k: 'b) Mindestspiel', unit: 'µm', v: r.psm, d: 0, exakt: true },
      wahl('c) Warum hat die Hülse Spiel?', p.o[0], 'Sie lässt sich leicht über die Achse schieben.', [['Sie kann sich im Betrieb auf der Achse drehen.', 'Die Hülse steht still wie die Achse und die Innenringe.'], ['Sie kann das Drehmoment besser übertragen.', 'Hier wird kein Drehmoment übertragen. Mit Spiel ginge das auch nicht.'], ['Sie kann sich im Betrieb axial verschieben.', 'Axial darf sie sich nicht bewegen. Die Innenringe halten sie auf beiden Seiten.']]),
    ]; },
    fehler: (p) => { const [, ES] = abmass(20, p.q[0]), [, es] = abmass(20, p.q[1]); return ES - es === passung(20, p.q[0], p.q[1]).psh ? [] : [{ ask: 0, v: ES - es, msg: 'Für das Höchstspiel brauchst du die kleinste Achse.' }]; },
    tipps: () => ['Grossbuchstabe: Bohrung der Hülse. Kleinbuchstabe: Achse.', 'Am meisten Spiel: grösste Bohrung und kleinste Achse.', 'Am wenigsten Spiel: kleinste Bohrung und grösste Achse.'],
    loesung: (p) => { const [EI, ES] = abmass(20, p.q[0]), [ei, es] = abmass(20, p.q[1]), v = (x: number) => (x < 0 ? `(${fmt(x, 0)})` : fmt(x, 0)); return ['P_SH = ES − ei &nbsp;·&nbsp; P_SM = EI − es', `a) ${ES} − ${v(ei)} = ${ES - ei} µm`, `b) ${EI} − ${v(es)} = ${EI - es} µm`, 'c) Die Hülse muss nur Abstand halten. Mit Spiel geht die Montage leicht.']; },
  }),
  task({
    id: 'zlk7', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC} (S. 179, 181, 183)`,
    title: 'Klausur 7: Stückliste auswerten (3 P)',
    gen: () => ({ n: pick([4, 6, 8]), t: pick([4, 5, 6]) }),
    draw: (p) => liste(p.n, p.t),
    loesungsbild: (p) => spannrolle({ t: p.t, nummern: [3, 5, 8] }),
    text: () => 'Das ist die Stückliste der Riemenspannrolle. Der Kopf der Zylinderschraube liegt aussen auf dem Deckel auf.',
    asks: (p) => [
      { k: 'a) Wie viele Teile liegen für eine Baugruppe bereit?', unit: '', v: 10 + p.n, d: 0, exakt: true },
      { k: 'b) Wie viele davon sind Normteile?', unit: '', v: 5 + p.n, d: 0, exakt: true },
      { k: 'c) Wie tief ragt die Schraube in die Rolle?', unit: 'mm', v: SR.schraube - p.t, d: 0, exakt: true },
    ],
    fehler: () => [{ ask: 0, v: 10, msg: 'Das sind die Positionen. Zähle die Stückzahlen zusammen.' }, { ask: 1, v: 5, msg: 'Das sind die Zeilen mit Normteilen. Zähle ihre Stückzahlen.' }, { ask: 2, v: SR.schraube, msg: 'Das ist die ganze Schraubenlänge. Ein Stück davon steckt im Deckel.' }],
    tipps: () => ['Die Spalte «Stk.» zählt, nicht die Spalte «Pos.».', 'Normteile erkennst du an der Normbezeichnung.', 'In M5×16 ist 16 die Länge ohne Kopf.'],
    loesung: (p) => ['l_e = l − t', `a) ${zeilen(p.n, p.t).map((z) => z[0]).reverse().join(' + ')} = ${10 + p.n} Teile`, `b) 2 Lager + 1 Ring + ${p.n} Schrauben + 1 Mutter + 1 Scheibe = ${5 + p.n} Normteile`, `c) 16 − ${p.t} = ${SR.schraube - p.t} mm. Nötig sind für 8.8 in S355 mindestens 1,2 · 5 = 6 mm (Tabellenbuch S. 220).`],
  }),
  task({
    id: 'zlk8', karte: 'klausur', stufe: 3, familie: 'bild', src: `${SRC} (S. 182, 185)`,
    title: 'Klausur 8: Welcher Halter passt? (3 P)',
    gen: () => ({ b: mischen([0, 1, 2, 3]), l: pick([42, 46, 50]), o: ord(2) }),
    draw: (p) => halterWahl(p.b, p.l),
    loesungsbild: (p) => halterWahl(p.b, p.l, true),
    text: (p) => `Oben: Schnitt durch die Baugruppe. Unten: vier Halter von links gesehen. Der Schaft der Achse im Halter hat ⌀${SR.schaft}. Das Langloch ist ${p.l} mm lang (ganzes Mass, mit beiden Rundungen).`,
    asks: (p) => [
      wahl('a) Halter Pos. 1', p.o[0], 'ABCD'[p.b.indexOf(0)], [1, 2, 3].map((x): [string, string] => ['ABCD'[p.b.indexOf(x)], HALTER[x]])),
      { k: 'b) Weg, den man die Achse verschieben kann', unit: 'mm', v: p.l - SR.schaft, d: 0, exakt: true },
      wahl('c) Wozu das Langloch?', p.o[1], 'Damit man die Riemenspannung einstellt.', [['Damit man die Scheibe weglassen kann.', 'Gerade beim Langloch braucht es eine Scheibe. Sonst liegt die Mutter schlecht auf.'], ['Damit die Achse im Betrieb federn kann.', 'Im Betrieb ist die Achse fest geklemmt.'], ['Damit man die Rolle ohne Achse wechselt.', 'Die Rolle löst man auf der anderen Seite, beim Deckel.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.l, msg: 'Die Achse braucht selbst Platz. Zieh ihren Durchmesser ab.' }, { ask: 1, v: (p.l - SR.schaft) / 2, msg: 'Das ist nur der Weg von der Mitte aus. Gefragt ist der ganze Weg.' }],
    tipps: () => ['Im Schnitt ist die Luft über und unter der Achse gleich gross.', 'Achte auch darauf, wo oben schraffiert ist.', 'Schiebe die Achse in Gedanken ganz nach unten und dann ganz nach oben.'],
    loesung: (p) => ['Weg = l − d', `a) ${'ABCD'[p.b.indexOf(0)]}: Das Langloch steht senkrecht und ist oben geschlossen.`, `b) ${p.l} − ${SR.schaft} = ${p.l - SR.schaft} mm`, 'c) Mutter lösen, Rolle gegen den Riemen schieben, Mutter anziehen: So stellt man die Riemenspannung ein.'],
  }),
  task({
    id: 'zlk9', karte: 'klausur', stufe: 3, familie: 'fehler', src: `${SRC} (S. 179, 184)`,
    title: 'Klausur 9: Ein Teil wurde vergessen (2 P)',
    gen: () => ({ f: pick(['huelse', 'ring', 'scheibe', 'schraube'] as Fehlt[]), o: ord(2) }),
    draw: (p) => spannrolle({ fehlt: p.f }),
    loesungsbild: () => spannrolle({ nummern: ALLE }),
    text: () => 'In dieser Zeichnung fehlt ein Teil, das für die Funktion wichtig ist.',
    asks: (p) => { const x = Object.keys(FEHLT) as Fehlt[], a = x.filter((y) => y !== p.f); return [
      wahl('a) Es fehlt', p.o[0], FEHLT[p.f].t, a.map((y): [string, string] => [FEHLT[y].t, `Dieses Teil ist gezeichnet. Schau genau: ${FEHLT[p.f].g}`])),
      wahl('b) Folge', p.o[1], FEHLT[p.f].f, a.map((y): [string, string] => [FEHLT[y].f, `Das passiert, wenn ein anderes Teil fehlt: ${FEHLT[y].t}.`])),
    ]; },
    tipps: () => ['Geh die Teile der Reihe nach durch: links beginnen, rechts aufhören.', 'Gibt es ein leeres Loch, eine leere Nut oder eine Lücke?', 'Frage dich dann: Was hätte dieses Teil gehalten?'],
    loesung: (p) => [`a) Es fehlt ${FEHLT[p.f].t}. ${FEHLT[p.f].g}`, `b) ${FEHLT[p.f].f}`],
  }),
  task({
    id: 'zlk10', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 177, 178, 183)`,
    title: 'Klausur 10: Funktionen zuordnen (3 P)',
    gen: () => ({ t: mischen(FTEIL.map((x) => pick(x))), o: ord(3) }),
    draw: () => spannrolle({ nummern: [1, 6, 8, 9] }),
    text: () => 'Teile kann man nach ihrer Funktion ordnen. Welche Funktion passt am besten?',
    asks: (p) => p.t.map(([t, f], i) => wahl(`${ABC[i]}) ${t}`, p.o[i], FKT[f], FKT.map((x, n): [string, string] => [x, FKT_WAS[n]]).filter((_, n) => n !== f))),
    tipps: () => ['Was würde passieren, wenn das Teil fehlt?', 'Energie bereitstellen ist nicht dasselbe wie Energie übertragen.', 'Lager gehören zur gleichen Gruppe wie Gestelle und Führungen.'],
    loesung: (p) => p.t.map(([t, f, g], i) => `${ABC[i]}) ${t}: ${FKT[f]}. ${g}`),
  }),
];
