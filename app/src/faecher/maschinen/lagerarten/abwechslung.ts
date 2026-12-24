// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Wert aus dem Tabellenbuch, Tabelle, umgekehrt gefragt.
// Tabellenbuch Metall: Rillenkugellager (Masse D, B, Schulterhöhe h) S. 275, Tragzahl C und Lebensdauer L10h S. 274.
// Lagerung und Anordnung nach Machine World 4.2.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as AB from './bilder-abgleich';
import * as A from './bilder-abwechslung';

const EIGEN = 'eigene Aufgabe';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- la94: Fest- und Loslager nur aus dem Text skizzieren ----------
type P94 = { links: boolean; innen: 'mutter' | 'ring'; aussen: 'deckel' | 'ring'; nachLinks: boolean; o: number[][] };
const LA94: Task = task<P94>({
  id: 'la94', karte: 'lagerung', stufe: 2, familie: 'begruenden', title: 'Lagerung selbst skizzieren: Wohin geht die Kraft?', src: `${EIGEN} zu Machine World 4.2`,
  gen: erst<P94>({ links: true, innen: 'mutter', aussen: 'deckel', nachLinks: false, o: ord(4, 4, 4) }, () => ({ links: pick([true, false]), innen: pick(['mutter', 'ring']), aussen: pick(['deckel', 'ring']), nachLinks: pick([true, false]), o: ord(4, 4, 4) })),
  text: (p) => {
    const F = p.links ? 'A' : 'B', L = p.links ? 'B' : 'A';
    return `Eine Getriebewelle liegt waagrecht in zwei gleichen Rillenkugellagern: A links, B rechts. Zwischen den Lagern ist die Welle dicker. So entsteht bei jedem Lager ein Wellenbund auf der inneren Seite.<br>
<b>Lager ${F}:</b> Der Innenring liegt innen am Wellenbund an. Aussen hält ihn ${p.innen === 'mutter' ? 'eine Nutmutter mit Sicherungsblech' : 'ein Sicherungsring auf der Welle'}. Der Aussenring liegt innen an einer Gehäuseschulter an. Aussen hält ihn ${p.aussen === 'deckel' ? 'der Ansatz des Lagerdeckels' : 'ein Sicherungsring in der Gehäusebohrung'}.<br>
<b>Lager ${L}:</b> Der Innenring liegt innen am Wellenbund an. Aussen hält ihn ein Sicherungsring auf der Welle. Der Aussenring hat auf beiden Seiten Luft.<br>
Mach zuerst eine Skizze (Halbschnitt, obere Hälfte genügt). Zeichne jeden Ring und alles, was ihn axial hält. a) Welches ist das Festlager? b) Zähle in deiner Skizze: An wie vielen Ringseiten liegt etwas an, das den Ring axial hält (beide Lager zusammen)? c) Eine Axialkraft drückt die Welle nach ${p.nachLinks ? 'links' : 'rechts'}. Über welches Teil geht sie ins Gehäuse? d) Die Welle wird länger, weil sie warm wird. Was bewegt sich?`;
  },
  asks: (p) => {
    const Fe = p.links ? 'A' : 'B', Lo = p.links ? 'B' : 'A';
    const nachAussen = p.links === p.nachLinks; // Kraft zeigt vom Festlager nach aussen
    const deckel = p.aussen === 'deckel' ? 'über den Lagerdeckel' : 'über den Sicherungsring der Bohrung';
    const seite = p.links ? 'rechts' : 'links', gegen = p.links ? 'links' : 'rechts';
    return [
      W('a) Festlager', p.o[0], `nur Lager ${Fe}`, [
        [`nur Lager ${Lo}`, `Beim Lager ${Lo} hat der Aussenring auf beiden Seiten Luft. Es kann keine Axialkraft aufnehmen.`],
        ['Lager A und Lager B', `Beim Lager ${Lo} ist nur der Innenring gehalten. Der Aussenring ist frei, also ist es ein Loslager.`],
        ['weder A noch B', `Beim Lager ${Fe} sind Innenring und Aussenring auf beiden Seiten gehalten. Das ist ein Festlager.`],
      ]),
      { k: 'b) Haltestellen', unit: '', v: 6, exakt: true },
      W('c) Kraft ins Gehäuse', p.o[1], nachAussen ? `${deckel} bei ${Fe}` : `über die Gehäuseschulter bei ${Fe}`, [
        [nachAussen ? `über die Gehäuseschulter bei ${Fe}` : `${deckel} bei ${Fe}`, nachAussen ? 'Die Schulter liegt auf der inneren Seite. Sie hält gegen Kraft in die andere Richtung.' : 'Dieses Teil liegt auf der äusseren Seite. Es hält gegen Kraft in die andere Richtung.'],
        [`über die Gehäuseschulter bei ${Lo}`, `Der Aussenring von ${Lo} berührt die Schulter nicht. Dort ist Luft.`],
        [`über den Lagerdeckel bei ${Lo}`, `Der Aussenring von ${Lo} berührt den Deckel nicht. Dort ist Luft.`],
      ]),
      W('d) Es bewegt sich', p.o[2], `Aussenring von ${Lo}, nach ${seite}`, [
        [`Aussenring von ${Lo}, nach ${gegen}`, `Das Festlager ${Fe} hält die Welle fest. Sie wächst von dort weg, also nach ${seite}.`],
        [`Aussenring von ${Fe}, nach ${gegen}`, `${Fe} ist das Festlager. Sein Aussenring ist auf beiden Seiten gehalten.`],
        [`Innenring von ${Fe}, nach ${seite}`, `${Fe} ist das Festlager. Sein Innenring ist auf der Welle und über den Aussenring im Gehäuse gehalten.`],
      ]),
    ];
  },
  fehler: () => [
    { ask: 1, v: 4, msg: 'Das sind nur die Haltestellen am Festlager. Am Loslager ist der Innenring auch auf zwei Seiten gehalten.' },
    { ask: 1, v: 8, msg: 'Dann wären beide Lager Festlager. Der Aussenring des Loslagers hat auf beiden Seiten Luft.' },
    { ask: 1, v: 5, msg: 'Zähle bei jedem Ring links und rechts. Der Innenring des Loslagers hat zwei Haltestellen: Bund und Sicherungsring.' },
  ],
  tipps: () => [
    'Zeichne zuerst Mittellinie, Welle mit Bund und zwei Lager. Trage dann Satz für Satz ein, was den Ring hält.',
    'Festlager: beide Ringe sind auf beiden Seiten gehalten. Loslager: Ein Ring kann sich axial verschieben.',
    'Kraftweg: Welle → Innenring → Kugeln → Aussenring → Teil am Gehäuse. Das letzte Teil liegt dort, wohin die Kraft zeigt.',
  ],
  loesung: (p) => {
    const Fe = p.links ? 'A' : 'B', Lo = p.links ? 'B' : 'A', nachAussen = p.links === p.nachLinks;
    const deckel = p.aussen === 'deckel' ? 'Lagerdeckel' : 'Sicherungsring in der Bohrung', mutter = p.innen === 'mutter' ? 'Nutmutter' : 'Sicherungsring auf der Welle';
    return [
      'Formel ohne Zahlen: Haltestellen = Summe aller Ringseiten, an denen etwas anliegt',
      `a) <b>Lager ${Fe} ist das Festlager</b>: Innenring und Aussenring sind auf beiden Seiten gehalten. ${Lo} ist das Loslager.`,
      'b) Festlager: 2 Ringe · 2 Seiten = 4. Loslager: 1 Ring · 2 Seiten = 2. Zusammen 4 + 2 = <b>6 Haltestellen</b>. Der Aussenring des Loslagers hat keine.',
      `c) Kraft nach ${p.nachLinks ? 'links' : 'rechts'}: ${nachAussen ? 'Wellenbund' : mutter} → Innenring → Kugeln → Aussenring → <b>${nachAussen ? deckel : 'Gehäuseschulter'} bei ${Fe}</b>. Das Loslager trägt davon nichts.`,
      `d) Die Welle ist bei ${Fe} festgehalten und wächst nach ${p.links ? 'rechts' : 'links'}. Darum rutscht der <b>Aussenring von ${Lo} nach ${p.links ? 'rechts' : 'links'}</b> in der Gehäusebohrung.`,
      'Vergleiche deine Skizze mit dem Bild: Bund, Schulter, Deckel und Luft am Loslager vorhanden?',
    ];
  },
  loesungsbild: (p) => AB.lagerung({ fest: p.links ? 'links' : 'rechts', innen: p.innen, aussen: p.aussen, marken: 'namen', loesung: true }),
});

// ---------- la95: Lagermasse und Schulterhöhe aus dem Tabellenbuch ----------
/** Kurzzeichen, d, D, B, h min (TB S. 275, Rillenkugellager DIN 625-1). */
export const TB_RILLE: [string, number, number, number, number][] = [
  ['6208', 40, 80, 18, 3.5], ['6206', 30, 62, 16, 2.8], ['6205', 25, 52, 15, 2.8], ['6210', 50, 90, 20, 3.5], ['6305', 25, 62, 17, 3.5],
  ['6306', 30, 72, 19, 3.5], ['6308', 40, 90, 23, 4.5], ['6008', 40, 68, 15, 2.3], ['6010', 50, 80, 16, 2.3], ['6212', 60, 110, 22, 4.5],
];
const LA95: Task = task<{ i: number }>({
  id: 'la95', karte: 'lagerung', stufe: 2, familie: 'kette', title: 'Wie hoch müssen Bund und Schulter sein?', src: 'Tabellenbuch, Rillenkugellager, Einbaumasse',
  gen: erst({ i: 0 }, () => ({ i: rng(0, TB_RILLE.length - 1, 1) })),
  text: (p) => `Du konstruierst eine Lagerstelle für das Rillenkugellager <b>${TB_RILLE[p.i][0]}</b>. Der Innenring liegt rechts an einem Wellenbund an. Der Aussenring liegt rechts an einer Gehäuseschulter an. Mach zuerst eine Skizze im Schnitt.<br>Die Masse stehen im Tabellenbuch, Tabelle «Rillenkugellager (Auswahl)». Dort findest du auch h, die kleinste Schulterhöhe. Sie gilt für den Wellenbund und für die Gehäuseschulter. a) Aussendurchmesser D? b) Breite B? c) Schulterhöhe h min? d) Wie gross muss der Durchmesser des Wellenbunds mindestens sein? e) Wie gross darf die Bohrung in der Gehäuseschulter höchstens sein?`,
  asks: (p) => {
    const [, d, D, b, h] = TB_RILLE[p.i];
    return [
      { k: 'a) D', unit: 'mm', v: D, exakt: true }, { k: 'b) B', unit: 'mm', v: b, exakt: true }, { k: 'c) h min', unit: 'mm', v: h, exakt: true, d: 1 },
      { k: 'd) Bund ⌀ min', unit: 'mm', v: +(d + 2 * h).toFixed(1), exakt: true, d: 1 }, { k: 'e) Schulter ⌀ max', unit: 'mm', v: +(D - 2 * h).toFixed(1), exakt: true, d: 1 },
    ];
  },
  fehler: (p) => {
    const [, d, D, , h] = TB_RILLE[p.i];
    return [
      { ask: 0, v: d, msg: 'Das ist die Bohrung d. Gefragt ist der Aussendurchmesser D.' },
      { ask: 3, v: +(d + h).toFixed(1), msg: 'Die Schulter steht oben und unten vor. Darum zweimal h.' },
      { ask: 4, v: +(D - h).toFixed(1), msg: 'Die Schulter steht oben und unten vor. Darum zweimal h abziehen.' },
      { ask: 4, v: +(D + 2 * h).toFixed(1), msg: 'Die Schulter ragt nach innen zum Lager. Die Bohrung ist kleiner als D.' },
    ];
  },
  tipps: (p) => [
    `Die letzten zwei Ziffern (${TB_RILLE[p.i][0].slice(2)}) mal 5 ergeben die Bohrung d. In dieser Zeile und in der Spalte der Lagerreihe ${TB_RILLE[p.i][0].slice(0, 2)} suchst du.`,
    'h ist die Höhe auf einer Seite. Ein Durchmesser hat zwei Seiten.',
    'Bund ⌀ = d + 2 · h. Schulterbohrung ⌀ = D − 2 · h.',
  ],
  loesung: (p) => {
    const [kz, d, D, b, h] = TB_RILLE[p.i];
    return [
      `Formel ohne Zahlen: ${eq(l('⌀Bund') + ' = d + 2 · h')} und ${eq(l('⌀Schulter') + ' = D − 2 · h')}`,
      `a) bis c) Tabellenbuch, Zeile d = ${d} mm (${kz.slice(2)} · 5), Lagerreihe ${kz.slice(0, 2)}: <b>D = ${D} mm</b>, <b>B = ${b} mm</b>, <b>h = ${fmt(h, 1)} mm</b>.`,
      `d) ${eq(l('⌀Bund') + ` = ${d} mm + 2 · ${fmt(h, 1)} mm = <b>${fmt(d + 2 * h, 1)} mm</b>`)} (mindestens)`,
      `e) ${eq(l('⌀Schulter') + ` = ${D} mm − 2 · ${fmt(h, 1)} mm = <b>${fmt(D - 2 * h, 1)} mm</b>`)} (höchstens)`,
      'Warum nicht viel höher? Sonst kommt man mit dem Abzieher nicht mehr an den Ring, oder die Schulter streift am anderen Ring.',
    ];
  },
  loesungsbild: (p) => {
    const [, d, D, b, h] = TB_RILLE[p.i];
    return A.lagerMasse({ d: `d = ${d}`, D: `D = ${D}`, B: `B = ${b}`, bund: `Bund ⌀${fmt(d + 2 * h, 1)}`, schulter: `Schulter ⌀${fmt(D - 2 * h, 1)}` });
  },
});

// ---------- la96: Tabelle auswerten, Lebensdauer L10h ----------
/** Tragzahl C in kN für die Reihen 60, 62, 63 (TB S. 274). */
export const TB_C: Record<number, [number, number, number]> = { 30: [12.7, 19.3, 29], 40: [17, 29, 42.5], 50: [20.8, 36.5, 62], 60: [29, 52, 81.5] };
const TB_DB: Record<number, [number, number][]> = { 30: [[55, 13], [62, 16], [72, 19]], 40: [[68, 15], [80, 18], [90, 23]], 50: [[80, 16], [90, 20], [110, 27]], 60: [[95, 18], [110, 22], [130, 31]] };
type P96 = { d: number; P: number; n: number; soll: number; o: number[][] };
export const L10h = (c: number, P: number, n: number) => ((c / P) ** 3 * 1e6) / (60 * n);
const kz96 = (d: number, i: number) => `6${[0, 2, 3][i]}${String(d / 5).padStart(2, '0')}`;
const wahl96 = (p: P96) => TB_C[p.d].findIndex((c) => L10h(c, p.P, p.n) >= p.soll);
const zufall96 = (): P96 => {
  for (;;) {
    const p = { d: pick([30, 40, 50, 60]), P: rng(1.5, 8, 0.5), n: pick([500, 750, 1000, 1500, 3000]), soll: pick([5000, 8000, 10000, 12000]), o: ord(3, 4) };
    const L = TB_C[p.d].map((c) => L10h(c, p.P, p.n));
    if (L[0] < p.soll * 0.8 && L[2] > p.soll * 1.2 && Math.abs(L[1] / p.soll - 1) > 0.15 && L[0] > 300 && L[2] < 90000) return p;
  }
};
const LA96: Task = task<P96>({
  id: 'la96', karte: 'auswahl', stufe: 3, familie: 'umgekehrt', title: 'Drei Lager im Vergleich: Welches hält lange genug?', src: 'Tabellenbuch, Rillenkugellager, Tragfähigkeit und Lebensdauer',
  gen: erst<P96>({ d: 40, P: 3.5, n: 1000, soll: 8000, o: ord(3, 4) }, zufall96),
  text: (p) => `Eine Getriebewelle mit geradverzahnten Rädern hat am Lagersitz ⌀${p.d} mm. Drei Rillenkugellager passen darauf. C ist die dynamische Tragzahl aus dem Tabellenbuch.${tab(['Lager', 'D in mm', 'B in mm', 'C in kN'], [0, 1, 2].map((i) => [kz96(p.d, i), String(TB_DB[p.d][i][0]), String(TB_DB[p.d][i][1]), fmt(TB_C[p.d][i], 1)]))}Auf das Lager wirkt nur eine Radialkraft: P = F_r = ${fmt(p.P, 1)} kN. Drehzahl n = ${p.n} 1/min. Verlangt sind mindestens ${fmt(p.soll, 0)} Betriebsstunden.<br>Formel aus dem Tabellenbuch: L<sub>10h</sub> = (C : P)³ · 10⁶ : (60 · n), mit n in 1/min. a) Lebensdauer ${kz96(p.d, 0)}? b) Lebensdauer ${kz96(p.d, 1)}? c) Welches ist das kleinste Lager, das reicht? d) Die Kraft wird doppelt so gross. Was passiert mit der Lebensdauer?`,
  asks: (p) => {
    const w = wahl96(p), C3 = TB_C[p.d];
    const namen = [0, 1, 2].map((i) => kz96(p.d, i)), rest = [0, 1, 2].filter((i) => i !== w);
    return [
      { k: `a) L_10h (${namen[0]})`, unit: 'h', v: L10h(C3[0], p.P, p.n) },
      { k: `b) L_10h (${namen[1]})`, unit: 'h', v: L10h(C3[1], p.P, p.n) },
      W('c) Kleinstes passendes Lager', p.o[0], namen[w], rest.map((i): [string, string] => [namen[i], i < w ? `Es hält nur ${fmt(Math.round(L10h(C3[i], p.P, p.n) / 10) * 10, 0)} h. Das ist zu wenig.` : `Es hält lange genug. Aber ${namen[w]} ist kleiner und reicht auch schon.`])),
      W('d) Neue Lebensdauer', p.o[1], 'ein Achtel', [
        ['die Hälfte', 'P steht in der Formel hoch 3. Doppelte Kraft: 2³ = 8.'],
        ['ein Viertel', 'Das wäre hoch 2. In der Formel für Kugellager steht hoch 3.'],
        ['ein Sechstel', '2³ heisst 2 · 2 · 2 = 8, nicht 2 · 3 = 6.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: ((TB_C[p.d][0] / p.P) * 1e6) / (60 * p.n), msg: 'Du hast «hoch 3» vergessen: (C : P)³.' },
    { ask: 0, v: L10h(TB_C[p.d][0], p.P, p.n) * 60, msg: 'Eine Stunde hat 60 Minuten. Teile durch 60 · n.' },
    { ask: 1, v: ((TB_C[p.d][1] / p.P) ** 2 * 1e6) / (60 * p.n), msg: 'Das ist hoch 2. Bei Kugellagern gilt hoch 3.' },
  ],
  tipps: () => [
    'C und P haben die gleiche Einheit (kN). Sie kürzt sich weg. D und B brauchst du nur zum Vergleichen der Grösse.',
    'Rechne zuerst C : P, dann hoch 3, dann mal 1 000 000, dann durch (60 · n).',
    'Bei c) nimmst du das kleinste Lager, dessen Lebensdauer über der verlangten liegt. Rechne wenn nötig auch das dritte.',
  ],
  loesung: (p) => {
    const w = wahl96(p), C3 = TB_C[p.d], z = (i: number) => `(${fmt(C3[i], 1)} kN : ${fmt(p.P, 1)} kN)³ · 10⁶ : (60 · ${p.n}) = <b>${fmt(L10h(C3[i], p.P, p.n), 0)} h</b>`;
    return [
      `Formel ohne Zahlen: ${eq('L_10h = (C : P)³ · 10⁶ : (60 · n)')}`,
      `a) ${eq('L_10h = ' + z(0))}`, `b) ${eq('L_10h = ' + z(1))}`,
      `c) Verlangt sind ${fmt(p.soll, 0)} h. ${w === 1 ? `${kz96(p.d, 0)} ist zu schwach, ${kz96(p.d, 1)} reicht.` : `${kz96(p.d, 0)} und ${kz96(p.d, 1)} sind zu schwach. ${kz96(p.d, 2)} hält ${fmt(L10h(C3[2], p.P, p.n), 0)} h.`} Also <b>${kz96(p.d, w)}</b>.`,
      'd) P steht unter dem Bruchstrich und hoch 3: 1 : 2³ = <b>1 : 8</b>. Wenig mehr Kraft kostet viel Lebensdauer.',
      'L_10h heisst: 90 % der Lager laufen mindestens so lange.',
    ];
  },
  loesungsbild: (p) => A.lebensdauerSaeulen([0, 1, 2].map((i) => kz96(p.d, i)), TB_C[p.d].map((c) => L10h(c, p.P, p.n)), p.soll),
});

// ---------- la97: O oder X, nur aus dem Text, mit Stützbasis ----------
type P97 = { L: number; a: number; O: boolean; o: number[][] };
const LA97: Task = task<P97>({
  id: 'la97', karte: 'lagerung', stufe: 3, familie: 'waswaere', title: 'Kegelrollenlager drehen: Stützbasis rechnen', src: `${EIGEN} zu Machine World 4.2`,
  gen: erst<P97>({ L: 120, a: 18, O: true, o: ord(3, 4) }, () => ({ L: rng(100, 180, 10), a: rng(14, 24, 2), O: pick([true, false]), o: ord(3, 4) })),
  text: (p) => `Die Nabe eines Anhängerrads läuft auf zwei gleichen Kegelrollenlagern. Von Lagermitte zu Lagermitte sind es ${p.L} mm. Die <b>dicken Enden</b> der Kegelrollen zeigen bei beiden Lagern <b>nach ${p.O ? 'aussen' : 'innen'}</b>, also ${p.O ? 'vom anderen Lager weg' : 'zum anderen Lager hin'}.<br>Mach zuerst eine Skizze: Mittellinie, obere Hälfte der zwei Lager, Drucklinien. Die Drucklinie steht senkrecht auf der Rolle. Sie trifft die Achse auf der Seite des dicken Endes, ${p.a} mm neben der Lagermitte. a) Welche Anordnung ist das? b) Wie gross ist die Stützbasis H (Abstand der zwei Treffpunkte auf der Achse)? c) Beide Lager werden umgedreht. Wie gross ist H jetzt? d) Das Rad fährt um Kurven, die Kraft am Reifen will die Nabe kippen. Was ist besser?`,
  asks: (p) => [
    W('a) Anordnung', p.o[0], p.O ? 'O-Anordnung' : 'X-Anordnung', [
      [p.O ? 'X-Anordnung' : 'O-Anordnung', p.O ? 'Bei X kreuzen sich die Drucklinien zwischen den Lagern. Hier laufen sie auseinander.' : 'Bei O laufen die Drucklinien nach aussen auseinander. Hier treffen sie die Achse zwischen den Lagern.'],
      ['Fest-Los-Lagerung', 'Zwei Kegelrollenlager gegeneinander sind eine angestellte Lagerung. Jedes hält eine Richtung.'],
    ]),
    { k: 'b) H', unit: 'mm', v: p.O ? p.L + 2 * p.a : p.L - 2 * p.a, exakt: true },
    { k: 'c) H umgedreht', unit: 'mm', v: p.O ? p.L - 2 * p.a : p.L + 2 * p.a, exakt: true },
    W('d) Für die Radnabe', p.o[1], 'O, weil H grösser ist', [
      ['X, weil H kleiner ist', 'Eine kleine Stützbasis kippt leichter. Denk an schmal oder breit gestellte Füsse.'],
      ['X, weil H grösser ist', 'Vergleiche b) und c): Bei X ist H kleiner als der Lagerabstand.'],
      ['O, weil H kleiner ist', 'O stimmt, aber die Begründung nicht. Bei O ist H grösser als der Lagerabstand.'],
    ]),
  ],
  fehler: (p) => {
    const s = p.O ? 1 : -1;
    return [
      { ask: 1, v: p.L + s * p.a, msg: 'Jedes der zwei Lager verschiebt seinen Treffpunkt. Also zweimal rechnen.' },
      { ask: 1, v: p.L - s * 2 * p.a, msg: p.O ? 'Die dicken Enden zeigen nach aussen. Die Treffpunkte liegen ausserhalb: dazuzählen.' : 'Die dicken Enden zeigen nach innen. Die Treffpunkte liegen zwischen den Lagern: abziehen.' },
      { ask: 2, v: p.L, msg: 'Der Lagerabstand ist nicht die Stützbasis. Gemessen wird zwischen den Treffpunkten der Drucklinien.' },
    ];
  },
  tipps: () => [
    'Zeichne die Kegelrollen schräg: Das dicke Ende liegt weiter von der Achse weg als das dünne.',
    'Zeichne die Drucklinie senkrecht zur Rolle bis zur Achse. Sie trifft auf der Seite des dicken Endes.',
    'O: H = Lagerabstand + 2 · Versatz. X: H = Lagerabstand − 2 · Versatz.',
  ],
  loesung: (p) => {
    const gr = p.L + 2 * p.a, kl = p.L - 2 * p.a, n = (O: boolean) => `${p.L} mm ${O ? '+' : '−'} 2 · ${p.a} mm = <b>${O ? gr : kl} mm</b>`;
    return [
      `Formel ohne Zahlen: O-Anordnung ${eq(l('H') + ' = L + 2 · a')}, X-Anordnung ${eq(l('H') + ' = L − 2 · a')}`,
      `a) Die dicken Enden zeigen nach ${p.O ? 'aussen, die Drucklinien laufen auseinander' : 'innen, die Drucklinien treffen die Achse zwischen den Lagern'}: <b>${p.O ? 'O' : 'X'}-Anordnung</b>.`,
      `b) ${eq(l('H') + ' = ' + n(p.O))}`, `c) ${eq(l('H') + ' = ' + n(!p.O))} (jetzt ${p.O ? 'X' : 'O'}-Anordnung)`,
      `d) <b>O, weil H grösser ist.</b> Die Kippkraft wirkt mit einem langen Hebel. Mit grosser Stützbasis werden die Lagerkräfte ${f('F')} kleiner und die Nabe steht steifer.`,
      'Gleicher Platz, gleiche Lager: Nur durch Umdrehen ändert sich die Kippsteifigkeit.',
    ];
  },
  loesungsbild: (p) => A.stuetzbasis(p.O ? 'O' : 'X', { L: `L = ${p.L}`, a: `a = ${p.a}`, H: `H = ${p.O ? p.L + 2 * p.a : p.L - 2 * p.a}` }),
});

export const ABWECHSLUNG: Task[] = sauber([LA94, LA95, LA96, LA97]);
