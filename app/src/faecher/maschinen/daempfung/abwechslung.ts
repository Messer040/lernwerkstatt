// Abwechslung Runde 2 (22.12.2026): Ausschwingkurve ablesen, Messwerttabelle, Einbau aus dem Text skizzieren, Fallgewicht, Elastomer aus dem Tabellenbuch.
// Tabellenbuch Metall S. 199, Elastomere (Kautschuke): Anwendungstemperatur und Beständigkeit. Begriffe nach Machine World 4.9.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as A from './bilder-abwechslung';

const EIGEN = 'eigene Aufgabe', g = 9.81;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- dm22: Ausschwingkurve ablesen ----------
type P22 = { A0: number; q: number; T: number };
const DM22: Task = task<P22>({
  id: 'dm22', karte: 'grund', stufe: 2, familie: 'bild', title: 'Ausschwingkurve ablesen', src: EIGEN,
  gen: erst<P22>({ A0: 16, q: 0.75, T: 0.2 }, () => { const [A0, q] = pick([[16, 0.75], [20, 0.5], [20, 0.8], [20, 0.7], [16, 0.5], [18, 2 / 3]]); return { A0, q, T: pick([0.2, 0.4, 0.5, 0.8]) }; }),
  draw: (p) => A.ausschwingen(p),
  text: () => 'Eine Maschine auf Gummifüssen wurde angestossen. Der Sensor zeigt den Ausschlag y über der Zeit t. Lies aus dem Diagramm. a) Wie lange dauert eine volle Schwingung? b) Wie viele Schwingungen sind das pro Sekunde? c) Auf welchen Anteil sinkt der Ausschlag nach einer Schwingung (q = A₁ : A₀, als Zahl)? d) Der Anteil bleibt gleich. Wie gross ist der Ausschlag nach 6 Schwingungen?',
  asks: (p) => [{ k: 'a) T', unit: 's', v: p.T, d: 1 }, { k: 'b) f', unit: '1/s', v: 1 / p.T }, { k: 'c) q', unit: '', v: p.q, tol: 0.04 }, { k: 'd) A₆', unit: 'mm', v: p.A0 * p.q ** 6, tol: 0.2 }],
  fehler: (p) => [
    { ask: 0, v: p.T / 2, msg: 'Von oben nach unten ist nur eine halbe Schwingung. Miss von Berg zu Berg.' },
    { ask: 0, v: 4 * p.T, msg: 'Das ist die Zeit für alle vier Schwingungen im Bild.' },
    { ask: 1, v: p.T, msg: 'Das ist die Dauer. Schwingungen pro Sekunde: f = 1 : T.' },
    { ask: 2, v: 1 - p.q, msg: 'Das ist der Anteil, der verloren geht. Gefragt ist, was bleibt.' },
    { ask: 3, v: p.A0 * p.q * 6, msg: 'Jede Schwingung nimmt nochmals den gleichen Anteil weg. Also q hoch 6, nicht mal 6.' },
  ],
  tipps: () => ['Ein kleines Kästchen in y ist 2 mm. Der erste Berg ist bei t = 0.', 'Suche den nächsten Berg. Senkrecht nach unten liest du die Zeit, waagrecht nach links den Ausschlag.', 'q = A₁ : A₀ und A₆ = A₀ · q⁶.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('f = 1 : T')}, ${eq('q = ' + l('A_1') + ' : ' + l('A_0'))}, ${eq(l('A_n') + ' = ' + l('A_0') + ' · qⁿ')}`,
    `a) Vom ersten zum zweiten Berg: <b>T = ${fmt(p.T, 1)} s</b>.`, `b) ${eq(`f = 1 : ${fmt(p.T, 1)} s = <b>${fmt(1 / p.T, 2)} 1/s</b>`)}`,
    `c) Abgelesen: A₀ = ${p.A0} mm, A₁ ≈ ${fmt(p.A0 * p.q, 1)} mm. ${eq(`q = ${fmt(p.A0 * p.q, 1)} : ${p.A0} = <b>${fmt(p.q, 2)}</b>`)}`,
    `d) ${eq(l('A_6') + ` = ${p.A0} mm · ${fmt(p.q, 2)}⁶ = ` + l(`<b>${fmt(p.A0 * p.q ** 6, 1)} mm</b>`))} (kleine Ablesefehler sind erlaubt)`,
    'Prüfe dich mit dem dritten Berg: Er muss wieder um den gleichen Anteil kleiner sein.',
  ],
  loesungsbild: (p) => A.ausschwingen({ ...p, hilfe: true }),
});

// ---------- dm23: Drei Maschinenfüsse im Versuch ----------
type Fuss = { A0: number; q: number };
type P23 = { f: Fuss[]; o: number[][] };
const best23 = (p: P23) => p.f.reduce((b, x, i) => (x.q < p.f[b].q ? i : b), 0), schl23 = (p: P23) => p.f.reduce((b, x, i) => (x.q > p.f[b].q ? i : b), 0), mitt23 = (p: P23) => 3 - best23(p) - schl23(p);
const unter1 = (x: Fuss) => { let n = 0; while (x.A0 * x.q ** n >= 1) n++; return n; };
const DM23: Task = task<P23>({
  id: 'dm23', karte: 'grund', stufe: 3, familie: 'umgekehrt', title: 'Drei Maschinenfüsse im Versuch: Welcher dämpft am besten?', src: EIGEN,
  gen: erst<P23>({ f: [{ A0: 10, q: 0.6 }, { A0: 12, q: 0.4 }, { A0: 5, q: 0.9 }], o: ord(3) }, () => { const a = [{ A0: 10, q: pick([0.6, 0.7]) }, { A0: 12, q: pick([0.4, 0.5]) }, { A0: pick([4, 5]), q: pick([0.9, 0.95]) }]; return { f: ord(3)[0].map((i) => a[i]), o: ord(3) }; }),
  text: (p) => `Drei Maschinenfüsse A, B und C wurden angestossen. Notiert ist der grösste Ausschlag jeder Schwingung in mm. Der Stoss war nicht bei allen gleich stark.${tab(['Schwingung', '0', '1', '2', '3'], p.f.map((x, i) => [`Fuss ${'ABC'[i]}`, ...[0, 1, 2, 3].map((n) => fmt(x.A0 * x.q ** n, 2))]))}a) bis c) Berechne für jeden Fuss q = Ausschlag : vorheriger Ausschlag. d) Welcher Fuss dämpft am besten? e) Nach wie vielen vollen Schwingungen ist der Ausschlag bei Fuss ${'ABC'[mitt23(p)]} zum ersten Mal kleiner als 1 mm?`,
  asks: (p) => {
    const b = best23(p), s = schl23(p), m = mitt23(p);
    return [
      ...p.f.map((x, i) => ({ k: `${'abc'[i]}) q Fuss ${'ABC'[i]}`, unit: '', v: x.q, d: 2 })),
      W('d) Beste Dämpfung', p.o[0], `Fuss ${'ABC'[b]}`, [
        [`Fuss ${'ABC'[s]}`, 'Er hat nur am Anfang den kleinsten Ausschlag. Pro Schwingung geht am wenigsten verloren.'],
        [`Fuss ${'ABC'[m]}`, `Fuss ${'ABC'[b]} hat ein kleineres q. Er kommt schneller zur Ruhe.`],
      ]),
      { k: 'e) Schwingungen', unit: '', v: unter1(p.f[m]), exakt: true },
    ];
  },
  fehler: (p) => [
    ...p.f.map((x, i) => ({ ask: i, v: 1 / x.q, msg: 'Umgekehrt geteilt. q ist kleiner als 1, weil der Ausschlag abnimmt.' })),
    { ask: 4, v: unter1(p.f[mitt23(p)]) - 1, msg: 'Dann ist er noch über 1 mm. Rechne eine Schwingung weiter.' },
  ],
  tipps: () => ['Vergleiche nicht die Ausschläge, sondern wie stark sie abnehmen.', 'Teile zum Beispiel den Wert bei 1 durch den Wert bei 0. Kleines q = gute Dämpfung.', 'e) Multipliziere immer weiter mit q, bis du unter 1 mm bist.'],
  loesung: (p) => {
    const m = p.f[mitt23(p)], n = unter1(m);
    return [
      `Formel ohne Zahlen: ${eq('q = ' + l('A_1') + ' : ' + l('A_0'))} und ${eq(l('A_n') + ' = ' + l('A_0') + ' · qⁿ')}`,
      ...p.f.map((x, i) => `${'abc'[i]}) ${eq(`q = ${fmt(x.A0 * x.q, 2)} : ${fmt(x.A0, 0)} = <b>${fmt(x.q, 2)}</b>`)}`),
      `d) Kleinstes q: <b>Fuss ${'ABC'[best23(p)]}</b>. Fuss ${'ABC'[schl23(p)]} beginnt klein, schwingt aber am längsten nach (wie eine Stahlfeder).`,
      `e) ${Array.from({ length: n - 2 }, (_, i) => `nach ${i + 3}: ${fmt(m.A0 * m.q ** (i + 3), 2)} mm`).join(', ')}. Also nach <b>${n} Schwingungen</b>.`,
    ];
  },
  loesungsbild: (p) => A.abklingen(p.f.map((x, i) => ({ n: 'ABC'[i], ...x }))),
});

// ---------- dm24: Gummi-Befestigungen aus dem Text skizzieren ----------
const BEF: Record<A.Beanspr, string> = {
  zug: 'Eine Stahlplatte ist unter der Decke angeschraubt. An ihrer Unterseite klebt ein Gummiklotz. Unten am Gummi klebt eine zweite Platte. An dieser hängt das Gerät.',
  druck: 'Ein Träger hat eine Bohrung. Oben auf dem Träger liegt ein Gummiring, darauf eine Scheibe. Ein Bolzen steckt durch alle Teile. Sein Kopf liegt oben auf der Scheibe. Unten am Bolzen hängt das Gerät, ohne den Träger zu berühren.',
  schub: 'Zwei senkrechte Platten sind fest mit dem Rahmen verschraubt. Dazwischen steht eine dritte senkrechte Platte. Links und rechts davon klebt je ein Gummiblock zwischen den Platten. Das Gerät hängt an der mittleren Platte.',
};
const BN: Record<A.Beanspr, string> = { zug: 'Zug', druck: 'Druck', schub: 'Schub' };
const BW: Record<A.Beanspr, string> = {
  zug: 'Zug heisst: Die zwei Platten am Gummi bewegen sich auseinander.', druck: 'Druck heisst: Die zwei Teile am Gummi bewegen sich aufeinander zu.', schub: 'Schub heisst: Die zwei Platten am Gummi gleiten seitlich aneinander vorbei.',
};
type P24 = { r: A.Beanspr[]; m: number; o: number[][] };
const DM24: Task = task<P24>({
  id: 'dm24', karte: 'gummi', stufe: 2, familie: 'fehler', title: 'Drei Aufhängungen skizzieren und beurteilen', src: `${EIGEN} zu Machine World 4.9`,
  gen: erst<P24>({ r: ['druck', 'zug', 'schub'], m: 40, o: ord(3, 3, 3, 3) }, () => ({ r: ord(3)[0].map((i) => (['zug', 'druck', 'schub'] as const)[i]), m: rng(20, 80, 10), o: ord(3, 3, 3, 3) })),
  text: (p) => `Ein Lüftungsgerät (${p.m} kg) soll schwingungsgedämpft aufgehängt werden. Es gibt drei Vorschläge:<br>${p.r.map((a, i) => `<b>Vorschlag ${i + 1}:</b> ${BEF[a]}`).join('<br>')}<br>Skizziere jeden Vorschlag im Schnitt und zeichne die Gewichtskraft ein. a) bis c) Wie wird der Gummi beansprucht? d) Welcher Vorschlag ist falsch?`,
  asks: (p) => [
    ...p.r.map((a, i) => W(`${'abc'[i]}) Vorschlag ${i + 1}`, p.o[i], BN[a], (['zug', 'druck', 'schub'] as const).filter((x) => x !== a).map((x): [string, string] => [BN[x], BW[x]]))),
    W('d) Falsch ist', p.o[3], `Vorschlag ${p.r.indexOf('zug') + 1}`, p.r.map((a, i) => [a, i] as const).filter(([a]) => a !== 'zug').map(([a, i]): [string, string] => [`Vorschlag ${i + 1}`, `Hier wirkt ${BN[a]}. Das verträgt Gummi gut.`])),
  ],
  tipps: () => ['Zeichne zuerst das feste Teil, dann den Gummi, dann das Teil am Gerät. Trage F nach unten ein.', 'Stell dir vor, das Gerät senkt sich um 5 mm. Wird der Gummi länger, kürzer oder schief?', 'Gummi verträgt Druck und Schub. Auf Zug reisst er ein oder löst sich vom Metall.'],
  loesung: (p) => [
    ...p.r.map((a, i) => `${'abc'[i]}) Vorschlag ${i + 1}: ${{ zug: 'Das Gerät zieht den Gummi in die Länge', druck: 'Der Bolzenkopf drückt den Gummi auf den Träger, obwohl das Gerät hängt', schub: 'Die mittlere Platte gleitet nach unten, die äusseren bleiben stehen' }[a]}: <b>${BN[a]}</b>.`),
    `d) <b>Vorschlag ${p.r.indexOf('zug') + 1}</b> ist falsch. Auf Zug öffnen sich Risse. Reisst der Gummi oder die Klebung, fällt das Gerät herunter.`,
    'Merke: Auch ein hängendes Gerät kann den Gummi auf Druck belasten. Man muss den Gummi nur über das feste Teil legen.',
  ],
  loesungsbild: (p) => A.dreiGummi(p.r),
});

// ---------- dm25: Fallgewicht auf Stossdämpfer, nur Text ----------
type P25 = { m: number; h: number; s: number; s2: number };
const DM25: Task = task<P25>({
  id: 'dm25', karte: 'rechnen', stufe: 3, familie: 'kette', title: 'Fallgewicht: Der Dämpferhub zählt auch', src: EIGEN,
  gen: erst<P25>({ m: 40, h: 250, s: 50, s2: 5 }, () => ({ m: rng(10, 80, 5), h: rng(150, 500, 50), s: pick([25, 40, 50, 60, 75]), s2: pick([2, 4, 5]) })),
  text: (p) => `In einer Prüfanlage fällt ein Gewicht von ${p.m} kg senkrecht auf einen Industrie-Stossdämpfer. Vor dem Fall sind zwischen Gewicht und Anschlagkappe ${p.h} mm Luft. Dann drückt das Gewicht den Dämpfer um seinen Hub von ${p.s} mm zusammen und steht still. Reibung vernachlässigen, g = 9,81 m/s².<br>Mach zuerst eine Skizze mit Anfangs- und Endlage. a) Wie gross ist der ganze Höhenunterschied? b) Wie viel Energie nimmt der Dämpfer auf? c) Wie gross ist die mittlere Bremskraft des Dämpfers? d) Ohne Dämpfer schlägt das Gewicht auf einen harten Anschlag. Dieser gibt nur ${p.s2} mm nach. Mittlere Kraft jetzt?<br>Warnung: Nie unter ein angehobenes Gewicht greifen.`,
  asks: (p) => [
    { k: 'a) Höhe', unit: 'mm', v: p.h + p.s, exakt: true }, { k: 'b) W', unit: 'J', v: (p.m * g * (p.h + p.s)) / 1000 },
    { k: 'c) F Dämpfer', unit: 'N', v: (p.m * g * (p.h + p.s)) / p.s }, { k: 'd) F Anschlag', unit: 'N', v: (p.m * g * (p.h + p.s2)) / p.s2 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.h, msg: 'Während der Dämpfer bremst, sinkt das Gewicht noch weiter. Der Hub gehört dazu.' },
    { ask: 1, v: (p.m * g * p.h) / 1000, msg: 'Du hast nur den freien Fall gezählt. Auch auf dem Bremsweg gibt das Gewicht Energie ab.' },
    { ask: 2, v: (p.m * g * p.h) / p.s, msg: 'In der Energie fehlt der Hub: h + s.' },
    { ask: 2, v: (p.m * g * (p.h + p.s)) / (p.h + p.s), msg: 'Das ist nur die Gewichtskraft. Gebremst wird nur auf dem Hub s.' },
    { ask: 3, v: (p.m * g * (p.h + p.s)) / p.s2, msg: 'Am harten Anschlag ist der Bremsweg kleiner. Auch der Höhenunterschied ist jetzt nur h plus dieser kleine Weg.' },
  ],
  tipps: () => ['Energie am Anfang = Lageenergie bis zur tiefsten Stelle.', 'W = m · g · (h + s). Längen in Meter umrechnen.', 'Bremskraft = Energie : Bremsweg. Beim harten Anschlag den neuen Weg überall einsetzen.'],
  loesung: (p) => {
    const w = (p.m * g * (p.h + p.s)) / 1000, w2 = (p.m * g * (p.h + p.s2)) / 1000;
    return [
      `Formel ohne Zahlen: ${eq(v('W') + ' = m · g · (' + l('h') + ' + ' + l('s') + ')')} und ${eq(f('F') + ' = ' + v('W') + ' : ' + l('s'))}`,
      `a) ${eq(`${p.h} mm + ${p.s} mm = ` + l(`<b>${p.h + p.s} mm</b>`))}`, `b) ${eq(v('W') + ` = ${p.m} kg · 9,81 m/s² · ${fmt((p.h + p.s) / 1000, 3)} m ≈ ` + v(`<b>${fmt(w, 1)} J</b>`))}`,
      `c) Mit dem Produkt aus b) rechnen, dann rundest du nur einmal. Beide Wege in mm: ${eq(f('F') + ` = ${p.m} · 9,81 · ${p.h + p.s} : ${p.s} ≈ ` + f(`<b>${fmt(w / (p.s / 1000), 0)} N</b>`))}`,
      `d) Höhe jetzt ${eq(`${p.h} + ${p.s2} = ${p.h + p.s2} mm`)}: ${eq(f('F') + ` = ${p.m} · 9,81 · ${p.h + p.s2} : ${p.s2} ≈ ` + f(`<b>${fmt(w2 / (p.s2 / 1000), 0)} N</b>`))}`,
      `Der harte Anschlag bekommt rund ${fmt(w2 / p.s2 / (w / p.s), 0)}-mal so viel Kraft. Nicht die Energie macht den Unterschied, sondern der Bremsweg.`,
    ];
  },
  loesungsbild: (p) => A.fallgewicht({ h: `h = ${p.h}`, s: `s = ${p.s}`, m: `${p.m} kg` }),
});

// ---------- dm26: Elastomer aus dem Tabellenbuch ----------
/** Kurzzeichen: Anwendungstemperatur von/bis in °C, Ölbeständigkeit (TB S. 199). */
export const TB_GUMMI: Record<string, { von: number; bis: number; oel: string; gut: boolean }> = {
  NR: { von: -60, bis: 70, oel: 'wenig ölbeständig', gut: false }, NBR: { von: -20, bis: 110, oel: 'öl- und benzinbeständig', gut: true }, SBR: { von: -30, bis: 80, oel: 'wenig öl- und benzinbeständig', gut: false },
  EPDM: { von: -50, bis: 120, oel: 'gegen Öl und Benzin unbeständig', gut: false }, CO: { von: -30, bis: 120, oel: 'öl- und benzinbeständig', gut: true },
};
const FALL26 = [
  { t: 'Ein Gummilager sitzt am Motor eines Baggers. Dort spritzt Öl hin.', T: [112, 115, 118], ok: 'CO', nicht: ['NR', 'NBR', 'EPDM'], oel: true, kalt: false },
  { t: 'Ein Maschinenfuss steht in einem Tiefkühllager. Öl kommt nicht vor.', T: [-40, -45, -55], ok: 'NR', nicht: ['NBR', 'SBR', 'CO'], oel: false, kalt: true },
  { t: 'Ein Gummipuffer sitzt in einem Getriebegehäuse, mitten im Ölnebel. NR ist an Lager, alles andere müsste man bestellen.', T: [90, 95, 100], ok: 'NBR', nicht: ['NR', 'SBR', 'EPDM'], oel: true, kalt: false },
];
const grad = (x: number) => (x < 0 ? `−${-x}` : `+${x}`);
type P26 = { i: number; T: number; o: number[][] };
const DM26: Task = task<P26>({
  id: 'dm26', karte: 'gummi', stufe: 2, familie: 'begruenden', title: 'Welcher Gummi hält das aus?', src: 'Tabellenbuch, Elastomere (Kautschuke)',
  gen: erst<P26>({ i: 0, T: 115, o: ord(4) }, () => { const i = rng(0, 2, 1); return { i, T: pick(FALL26[i].T), o: ord(4) }; }),
  text: (p) => { const F = FALL26[p.i], w = F.kalt ? 'tiefste' : 'höchste'; return `${F.t} Die Temperatur geht im Betrieb bis ${grad(p.T)} °C.<br>Suche im Tabellenbuch die Tabelle «Elastomere (Kautschuke)». Schau auf die Spalte Anwendungstemperatur und auf die Eigenschaften. a) ${w} Anwendungstemperatur von NR? b) ${w} Anwendungstemperatur von NBR? c) Welcher Werkstoff aus der Auswahl unten passt?`; },
  asks: (p) => {
    const F = FALL26[p.i], wert = (k: string) => (F.kalt ? TB_GUMMI[k].von : TB_GUMMI[k].bis);
    return [
      { k: 'a) NR', unit: '°C', v: wert('NR'), exakt: true, neg: F.kalt }, { k: 'b) NBR', unit: '°C', v: wert('NBR'), exakt: true, neg: F.kalt },
      W('c) Werkstoff', p.o[0], F.ok, F.nicht.map((k): [string, string] => {
        const g1 = TB_GUMMI[k], temp = F.kalt ? p.T < g1.von : p.T > g1.bis;
        const nass = F.oel && !g1.gut;
        return [k, `${temp ? `Er ist nur von ${grad(g1.von)} bis ${grad(g1.bis)} °C zugelassen.` : 'Die Temperatur würde passen.'}${nass ? ` ${temp ? 'Dazu ist er' : 'Aber er ist'} ${g1.oel}.` : ''}`];
      })),
    ];
  },
  fehler: (p) => { const F = FALL26[p.i]; return [
    { ask: 0, v: F.kalt ? TB_GUMMI.NR.bis : TB_GUMMI.NR.von, msg: 'Das ist das andere Ende des Temperaturbereichs.' }, { ask: 1, v: F.kalt ? TB_GUMMI.NBR.bis : TB_GUMMI.NBR.von, msg: 'Das ist das andere Ende des Temperaturbereichs.' },
    { ask: 0, v: F.kalt ? TB_GUMMI.NBR.von : TB_GUMMI.NBR.bis, msg: 'Das ist die Zeile NBR. NR ist Naturkautschuk.' },
  ]; },
  tipps: () => ['NR = Naturkautschuk. NBR = Acrylnitril-Butadien-Kautschuk. Lies genau in der Zeile.', 'Prüfe zuerst die Temperatur. Streiche alles, was nicht reicht.', 'Prüfe dann bei den übrigen: Kommt Öl vor, und ist der Gummi ölbeständig?'],
  loesung: (p) => {
    const F = FALL26[p.i], w = (k: string) => (F.kalt ? TB_GUMMI[k].von : TB_GUMMI[k].bis), z = TB_GUMMI[F.ok];
    return [
      `Formel ohne Zahlen: Betriebstemperatur ${F.kalt ? '≥ tiefste' : '≤ höchste'} Anwendungstemperatur`,
      `a) NR: <b>${grad(w('NR'))} °C</b> (Bereich ${grad(TB_GUMMI.NR.von)} … ${grad(TB_GUMMI.NR.bis)} °C, ${TB_GUMMI.NR.oel}).`, `b) NBR: <b>${grad(w('NBR'))} °C</b> (Bereich ${grad(TB_GUMMI.NBR.von)} … ${grad(TB_GUMMI.NBR.bis)} °C, ${TB_GUMMI.NBR.oel}).`,
      `c) <b>${F.ok}</b>: Bereich ${grad(z.von)} … ${grad(z.bis)} °C${F.oel ? `, ${z.oel}` : '. Öl spielt hier keine Rolle'}.`,
      ...F.nicht.map((k) => `${k} fällt weg: ${(F.kalt ? p.T < TB_GUMMI[k].von : p.T > TB_GUMMI[k].bis) ? `nur ${grad(TB_GUMMI[k].von)} … ${grad(TB_GUMMI[k].bis)} °C` : TB_GUMMI[k].oel}.`),
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([DM22, DM23, DM24, DM25, DM26]);
