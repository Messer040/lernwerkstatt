// Kapitel «Lochbilder und Position» (GPS-Paket G3, A15, 21.12.2026).
// Quellen privat (ISO-GPS-Guide, Swissmem 2024): s087-2, s088-1, s101-1, s102-1, s102-3, s120-2, s122-1 … s122-3, s123-1, s123-2, s124-1.
// Begriffe nach Normen-Auszug (NA S. 127 Einteilung, S. 132 CZ, S. 134 SZ, S. 138 TED «theoretisch genaues Mass», S. 141 Position).
// SIM steht nur im GPS-Guide (ISO 5458), nicht im NA. Eigene Teile, eigene Werte. Alle Resultate werden hier gerechnet.
import { task, type Ask, type ChoiceAsk } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { z, type GtZeile } from '../../../core/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';

const SRC = 'nach ISO-GPS-Guide';
/** Hundertstel mm → Text, z. B. 10 → «0,1» */
const h = (n: number) => fmt(n / 100, 3);
/** Tausendstel (µm) → Text mit 3 Stellen, z. B. 113 → «0,113» */
const um3 = (n: number) => (n / 1000).toFixed(3).replace('.', ',');
const reihen = (n: number) => Array.from({ length: n }, () => mische(5));

// ---------- Karte «lesen»: Lochbild mit n× und TED lesen ----------
interface P1 { n: number; a: number; p: number; hh: number; d: number; t: number; frage: number; o: number[][] }
const po1 = task<P1>({
  id: 'po1', karte: 'lesen', stufe: 1, familie: 'bild', title: 'Lochplatte: n× und theoretisch genaue Masse', src: `${SRC} S. 87, 120; NA S. 138`,
  gen() {
    const n = pick([3, 4]);
    const p = pick([25, 30]);
    const a = pick([15, 20, 25].filter((x) => x + (n - 1) * p <= 115));
    return { n, a, p, hh: pick([25, 30, 35]), d: pick([9, 11]), t: pick([10, 20]), frage: 2 + Math.floor(Math.random() * (n - 1)), o: reihen(3) };
  },
  draw: (p) => B.lochplatte({ n: p.n, a: p.a, p: p.p, h: p.hh, d: p.d, t: h(p.t), frage: p.frage }),
  text: (p) =>
    `Die Lochplatte hat ${p.n} gleiche Bohrungen ⌀${p.d}. Die Masse im Rechteck sind <b>theoretisch genaue Masse</b> (TED). Bezüge: A = Rückseite, B = Unterkante, C = linke Kante. Die <span class="cV">orange</span> Bohrung ist die Bohrung Nr. ${p.frage} von links.`,
  asks: (p) => [
    { k: 'a) Für wie viele Bohrungen gilt der Toleranzindikator?', unit: 'Bohrungen', v: p.n, exakt: true },
    { k: `b) Sollabstand der Achse von Bohrung ${p.frage} zur Kante C`, unit: 'mm', v: p.a + (p.frage - 1) * p.p, exakt: true },
    wahl(`c) Wie weit darf das Mass ${p.p} im Rechteck abweichen?`, p.o[0], 'Es hat keine eigene Toleranz.', [
      ['Es gilt die Allgemeintoleranz.', 'Masse im Rechteck sind von der Allgemeintoleranz ausgenommen (NA S. 138).'],
      [`Es gilt ±${h(p.t / 2)} mm in x und y.`, 'Ein ± gibt es hier nicht. Die Lage begrenzt allein die zylindrische Zone im Indikator.'],
      [`Es gilt ±${h(p.t)} mm wie im Indikator.`, `${h(p.t)} ist der Durchmesser der Zone, kein ± für das Mass ${p.p}.`],
    ]),
    wahl('d) Wie sieht die Toleranzzone einer Bohrung aus?', p.o[1], `Zylinder ⌀${h(p.t)} um die Sollage`, [
      [`Zylinder ⌀${h(p.t)} um die Ist-Achse`, 'Die Zone sitzt am theoretisch genauen Ort (Sollage), nicht an der gemessenen Achse.'],
      [`Zwei Ebenen im Abstand ${h(p.t)}`, 'Zwei Ebenen gäbe es ohne ⌀ vor dem Wert. Hier steht ⌀: Zylinder.'],
      [`Quadrat ${h(p.t)} × ${h(p.t)} um die Sollage`, 'Ein Quadrat entsteht aus ± in x und y. Das ⌀ macht die Zone rund.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: (p.frage - 1) * p.p, msg: `Du hast nur die Abstände ${p.p} gezählt. Die Kette beginnt an der Kante C mit ${p.a}.` },
    { ask: 1, v: p.a + p.frage * p.p, msg: `Ein Abstand ${p.p} zu viel. Bis zur Bohrung ${p.frage} sind es ${p.frage - 1} Abstände.` },
  ],
  tipps: (p) => [
    '«n×» über dem Indikator sagt, für wie viele gleiche Elemente er gilt.',
    `Die Kette unten beginnt an der Kante C: zuerst ${p.a}, dann je ${p.p}.`,
    `x = a + (k − 1) · p = ${p.a} + ${p.frage - 1} · ${p.p}. TED haben keine Toleranz. ⌀ vor dem Wert = Zylinder.`,
  ],
  loesung: (p) => [
    `a) «${p.n}× ⌀${p.d}»: Der Indikator gilt für alle ${p.n} Bohrungen. Jede bekommt ihre eigene Zone.`,
    'x = a + (k − 1) · p',
    `b) x = ${p.a} + ${p.frage - 1} · ${p.p} = ${p.a + (p.frage - 1) * p.p} mm (theoretisch genau).`,
    `c) TED-Masse haben keine Toleranz. Die Achse darf nur so weit vom Sollort weg, wie die Zone ⌀${h(p.t)} erlaubt.`,
    `d) Zylinder ⌀${h(p.t)}, seine Achse liegt am theoretisch genauen Ort (Bezüge A, B, C).`,
  ],
});

// ---------- Karte «zone»: ± gegen Position ----------
interface P2 { a: number; x: number; y: number }
const po2 = task<P2>({
  id: 'po2', karte: 'zone', stufe: 2, familie: 'rechnen', title: 'Lochabstand mit ± oder mit Position?', src: `${SRC} S. 42; NA S. 141`,
  gen: () => ({ a: pick([5, 10, 15, 20]), x: pick([30, 40, 45]), y: pick([20, 25, 30]) }),
  draw: (p) => B.zonenVergleich({ a: h(p.a), seite: '?', dUm: '?' }),
  text: (p) =>
    `Eine alte Zeichnung bemasst eine Bohrung mit ${p.x} ±${h(p.a)} von der Kante C und ${p.y} ±${h(p.a)} von der Kante B. Die Achse darf also in einem <b>Quadrat</b> liegen (Bild, stark vergrössert). Neu soll die Bohrung eine Positionstoleranz bekommen. Die grösste erlaubte Abweichung soll gleich bleiben.`,
  asks: (p) => [
    { k: 'a) Seitenlänge des Quadrats', unit: 'mm', v: (2 * p.a) / 100 },
    { k: 'b) grösste Abweichung der Achse von der Sollage (in der Ecke)', unit: 'mm', v: (p.a * Math.SQRT2) / 100, d: 3 },
    { k: 'c) ⌀ der Positionszone durch die vier Ecken', unit: 'mm', v: (2 * p.a * Math.SQRT2) / 100, d: 3 },
    { k: 'd) Um wie viel ist die Kreisfläche grösser als das Quadrat?', unit: '%', v: (Math.PI / 2 - 1) * 100, d: 0 },
  ],
  fehler: (p) => [
    { ask: 1, v: p.a / 100, msg: `${h(p.a)} gilt nur geradeaus in x oder y. In der Ecke kommen beide zusammen: a · √2.` },
    { ask: 2, v: (2 * p.a) / 100, msg: 'Das ist der Kreis im Quadrat (eingeschrieben). Er schneidet die Ecken ab. Gesucht ist der Kreis durch die Ecken: Diagonale.' },
    { ask: 3, v: (Math.SQRT2 - 1) * 100, msg: 'Du hast die Durchmesser verglichen. Gefragt sind die Flächen: π/4 · D² gegen Seite².' },
  ],
  tipps: (p) => [
    `±${h(p.a)} heisst: ${h(p.a)} nach links und ${h(p.a)} nach rechts. Das gibt die Seite des Quadrats.`,
    'Die grösste Abweichung liegt in der Ecke: halbe Diagonale = a · √2 (Pythagoras).',
    'D = 2 · a · √2 ≈ 2,83 · a. Flächen: Kreis π/4 · D², Quadrat (2a)². Verhältnis π/2 ≈ 1,57.',
  ],
  loesung: (p) => {
    const e = (p.a * Math.SQRT2) / 100;
    return [
      's = 2 · a',
      `a) s = 2 · ${h(p.a)} = ${h(2 * p.a)} mm.`,
      'e = a · √2',
      `b) e = ${h(p.a)} · 1,414 = ${fmt(e, 3)} mm (halbe Diagonale).`,
      'D = 2 · a · √2',
      `c) D = 2 · ${fmt(e, 3)} = ${fmt(2 * e, 3)} mm, also Position ⌀${fmt(2 * e, 2)}. Diese Zone schliesst das ganze alte Quadrat ein.`,
      `d) A_Kreis : A_Quadrat = π/4 · (2a√2)² : (2a)² = π/2 = 1,571. Die Kreisfläche ist 57 % grösser. Die Werkstatt hat mehr Spielraum, die Funktion (Schraube passt) bleibt gleich.`,
    ];
  },
  loesungsbild: (p) => B.zonenVergleich({ a: h(p.a), seite: h(2 * p.a), dUm: fmt((2 * p.a * Math.SQRT2) / 100, 2), dEin: h(2 * p.a) }),
});

interface P3 { t: number; dx: number; o: number[][] }
const po3 = task<P3>({
  id: 'po3', karte: 'zone', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: Welches ± passt in ⌀t?', src: `${SRC} S. 87; NA S. 141`,
  gen() {
    const t = pick([50, 100, 200, 300]); // µm
    return { t, dx: Math.floor(t * 0.45), o: reihen(1) };
  },
  draw: (p) => B.zonenVergleich({ a: '?', seite: '?', dUm: fmt(p.t / 1000, 2) }),
  text: (p) =>
    `Die Zeichnung verlangt für eine Bohrung Position ⌀${fmt(p.t / 1000, 2)}. Die Werkstatt prüft mit Koordinaten: Sie misst die Abweichung in x und in y einzeln. Welches ± in x und y ist <b>sicher</b>, also liegt mit seinen Ecken noch im Kreis?`,
  asks: (p) => [
    { k: 'a) Radius der zylindrischen Zone', unit: 'mm', v: p.t / 2000, d: 3 },
    { k: 'b) sicheres ± in x und in y (Quadrat im Kreis)', unit: 'mm', v: p.t / (2000 * Math.SQRT2), d: 4 },
    wahl(`c) Ein Teil hat Δx = ${um3(p.dx)} mm und Δy = 0. Urteil?`, p.o[0], 'Gut, die Achse liegt noch im Kreis.', [
      ['Ausschuss, Δx ist grösser als das ±.', `Das ± aus b) ist nur die sichere Grenze in der Ecke. Geradeaus darf die Achse bis zum Radius ${um3(p.t / 2)} mm wandern.`],
      ['Grenzfall, die Achse liegt am Rand.', `Der Rand liegt bei ${um3(p.t / 2)} mm. ${um3(p.dx)} mm ist noch innen.`],
      ['Nicht zu sagen, Δy fehlt im Protokoll.', 'Δy = 0 steht da. Damit ist der Abstand zur Sollage genau Δx.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.t / 2000, msg: 'Mit dem Radius als ± ragen die Ecken des Quadrats aus dem Kreis. Teile in der Ecke wären Ausschuss.' },
    { ask: 0, v: p.t / 1000, msg: 'Das ist der Durchmesser. Der Radius ist die Hälfte.' },
  ],
  tipps: () => [
    'Die Zone ist ein Kreis (Zylinder). Das Quadrat der Koordinaten muss ganz hinein.',
    'Die Ecke des Quadrats liegt auf dem Kreis: halbe Diagonale = Radius.',
    '± = r : √2 = t : (2 · √2) ≈ 0,35 · t.',
  ],
  loesung: (p) => [
    'r = t : 2',
    `a) r = ${fmt(p.t / 1000, 2)} : 2 = ${um3(p.t / 2)} mm.`,
    'e = t : (2 · √2)',
    `b) e = ${um3(p.t / 2)} : 1,414 = ${fmt(p.t / (2000 * Math.SQRT2), 4)} mm. Mit ±${fmt(p.t / (2000 * Math.SQRT2), 4)} in x und y bleibt jede Ecke im Kreis.`,
    `c) Gut: Abstand zur Sollage = ${um3(p.dx)} mm < r = ${um3(p.t / 2)} mm. Das ± aus b) ist strenger als nötig. Es verschenkt Toleranz.`,
  ],
  loesungsbild: (p) => B.zonenVergleich({ a: fmt(p.t / (2000 * Math.SQRT2), 3), seite: fmt(p.t / (1000 * Math.SQRT2), 3), dUm: fmt(p.t / 1000, 2), ist: [p.dx / (p.t / 2), 0] }),
});

// Messprotokoll: Sollwerte aus der Lochplatte, Istwerte gemessen
interface P4 { t: number; d: [number, number][]; ecke: number; grenz: number; o: number[][] }
const SOLL_X = [20, 50, 80, 110];
const SOLL_Y = 30;
const po4 = task<P4>({
  id: 'po4', karte: 'zone', stufe: 3, familie: 'rechnen', title: 'Messprotokoll: Position von vier Bohrungen', src: `${SRC} S. 87; NA S. 141`,
  gen() {
    const t = pick([100, 200]); // µm
    const s = t / 100; // Faktor: 1 bei ⌀0,1, 2 bei ⌀0,2
    const vz = () => (Math.random() < 0.5 ? -1 : 1);
    const reihe = mische(4);
    const ecke = reihe[0], grenz = reihe[1];
    const d: [number, number][] = [[0, 0], [0, 0], [0, 0], [0, 0]];
    d[ecke] = [vz() * 40 * s, vz() * 40 * s];
    const [g1, g2] = Math.random() < 0.5 ? [30, 40] : [40, 30];
    d[grenz] = [vz() * g1 * s, vz() * g2 * s];
    for (const i of reihe.slice(2)) d[i] = [vz() * pick([0, 10, 20]) * s, vz() * pick([10, 20]) * s];
    return { t, d, ecke, grenz, o: reihen(3) };
  },
  draw: (p) => B.lochplatte({ n: 4, a: 20, p: 30, h: SOLL_Y, d: 9, t: fmt(p.t / 1000, 1) }),
  text: (p) =>
    `Die Lochplatte aus dem Bild hat Position ⌀${fmt(p.t / 1000, 1)} zu A, B, C. Die Messmaschine hat die Achsen in der Mitte der Platte gemessen (Werte in mm, x ab Kante C, y ab Kante B):` +
    tabelle(['Bohrung', 'x Soll', 'x Ist', 'y Soll', 'y Ist'], SOLL_X.map((x, i) => [i + 1, x, um3(x * 1000 + p.d[i][0]), SOLL_Y, um3(SOLL_Y * 1000 + p.d[i][1])])),
  asks: (p) => {
    const nr = (i: number) => `Bohrung ${i + 1}`;
    const ausschuss: ChoiceAsk = {
      kind: 'choice', k: 'c) Welche Bohrung ist Ausschuss?', opts: [0, 1, 2, 3].map(nr), a: p.ecke,
      why: [0, 1, 2, 3].map((i) => (i === p.ecke ? undefined : `Bohrung ${i + 1}: f = ${um3(2 * Math.hypot(...p.d[i]))} mm ≤ ${fmt(p.t / 1000, 1)} mm, gut.`)),
    };
    return [
      { k: `a) Positionsabweichung f von Bohrung ${p.grenz + 1}`, unit: 'mm', v: (2 * Math.hypot(...p.d[p.grenz])) / 1000, d: 3 },
      wahl(`b) Urteil für Bohrung ${p.grenz + 1}`, p.o[0], 'Gut, genau an der Grenze.', [
        ['Ausschuss, über der Toleranz.', `f = ${fmt(p.t / 1000, 1)} mm ist nicht grösser als t. Genau an der Grenze ist noch gut.`],
        ['Gut, weit innerhalb.', `f ist genau ${fmt(p.t / 1000, 1)} mm, also an der Grenze, nicht weit innen.`],
        ['Ausschuss, Δy ist zu gross.', 'x und y einzeln zählen nicht. Es zählt der Abstand zur Sollage.'],
      ]),
      ausschuss,
      wahl(`d) Bei Bohrung ${p.ecke + 1} sind Δx und Δy kleiner als t : 2. Warum trotzdem Ausschuss?`, p.o[1], 'Schräg addiert: r = √(Δx² + Δy²) ist zu gross.', [
        ['Δx und Δy werden einfach zusammengezählt.', 'Die Abweichungen stehen rechtwinklig. Es gilt Pythagoras, nicht die Summe.'],
        ['Die Zone ist ein Quadrat mit Seite t : 2.', 'Mit ⌀ ist die Zone ein Zylinder (Kreis), kein Quadrat.'],
        ['Die Messmaschine misst schräg zu ungenau.', 'Die Messwerte sind gültig. Die Ecke liegt ausserhalb des Kreises.'],
      ]),
    ] as Ask[];
  },
  fehler: (p) => [
    { ask: 0, v: Math.hypot(...p.d[p.grenz]) / 1000, msg: 'Das ist der Abstand r zur Sollage. Die Toleranz ist ein Durchmesser: f = 2 · r.' },
    { ask: 0, v: (2 * (Math.abs(p.d[p.grenz][0]) + Math.abs(p.d[p.grenz][1]))) / 1000, msg: 'Δx und Δy stehen rechtwinklig. Nicht addieren, sondern Pythagoras: √(Δx² + Δy²).' },
  ],
  tipps: () => [
    'Pro Bohrung: Δx = x Ist − x Soll, Δy = y Ist − y Soll.',
    'Abstand zur Sollage r = √(Δx² + Δy²). Die Zone hat den Durchmesser t, also Radius t : 2.',
    'f = 2 · √(Δx² + Δy²). Gut, wenn f ≤ t.',
  ],
  loesung: (p) => {
    const z = (i: number) => {
      const [dx, dy] = p.d[i];
      return `Bohrung ${i + 1}: Δx = ${um3(dx)}, Δy = ${um3(dy)} → f = 2 · √(${um3(dx)}² + ${um3(dy)}²) = ${um3(2 * Math.hypot(dx, dy))} mm`;
    };
    return [
      'f = 2 · √(Δx² + Δy²)',
      `a) ${z(p.grenz)}.`,
      `b) f = t = ${fmt(p.t / 1000, 1)} mm: gut, genau an der Grenze (3-4-5-Dreieck).`,
      `c) ${z(p.ecke)} > ${fmt(p.t / 1000, 1)} mm: Ausschuss.`,
      `d) In der Ecke addieren sich Δx und Δy schräg. Mit ±${fmt(p.t / 2000, 2)} in x und y wäre die Bohrung gut gewesen. Die zylindrische Zone ist in der Ecke strenger, geradeaus grosszügiger.`,
    ];
  },
});

interface P5 { t1: number; t2: number; o: number[][] }
const po5 = task<P5>({
  id: 'po5', karte: 'zone', stufe: 3, familie: 'bild', title: 'Position ohne ⌀: rechteckige Zone', src: `${SRC} S. 88`,
  gen: () => ({ t1: pick([8, 10, 12]), t2: pick([4, 5, 6]), o: reihen(2) }),
  draw: (p) => B.lagerwand({ t1: h(p.t1), t2: h(p.t2), a: 30, p: 70, h: 45 }),
  text: () =>
    'Die Lagerwand hat zwei Bohrungen für eine Welle. Zwei Toleranzindikatoren stehen untereinander, beide <b>ohne ⌀</b>. Das spitze Kästchen rechts daneben heisst Orientierungsebenen-Indikator (GPS-Guide). Es sagt, wie die zwei Ebenen der Zone liegen: ∥ A = parallel zu A, ⊥ A = rechtwinklig zu A.',
  asks: (p) => [
    wahl('a) Welche Zone gibt die obere Zeile einer Bohrung?', p.o[0], `zwei waagrechte Ebenen, Abstand ${h(p.t1)}`, [
      [`zwei senkrechte Ebenen, Abstand ${h(p.t1)}`, '∥ A: Die Ebenen liegen parallel zur Unterseite A, also waagrecht. Sie begrenzen die Höhe.'],
      [`ein Zylinder ⌀${h(p.t1)} um die Sollage`, 'Für einen Zylinder müsste ⌀ vor dem Wert stehen.'],
      [`ein Quadrat ${h(p.t1)} × ${h(p.t1)} um die Sollage`, 'Eine Zeile gibt nur ein Ebenenpaar. Erst beide Zeilen zusammen ergeben ein Rechteck.'],
    ]),
    { k: 'b) grösste Abweichung der Achse nach oben', unit: 'mm', v: p.t1 / 200, d: 3 },
    { k: 'c) grösste Abweichung der Achse nach rechts', unit: 'mm', v: p.t2 / 200, d: 3 },
    { k: 'd) grösste Abweichung schräg in der Ecke der Zone', unit: 'mm', v: Math.hypot(p.t1, p.t2) / 200, d: 3 },
    wahl('e) Was bewirkt CZ in der oberen Zeile?', p.o[1], 'Beide Bohrungen haben eine gemeinsame Höhenzone.', [
      ['Jede Bohrung hat ihre eigene Höhenzone.', 'Das wäre SZ oder ohne Zusatz. CZ verbindet die Zonen: Beide Achsen fluchten in der Höhe.'],
      ['Die Höhenzone wird zu einem Zylinder.', 'CZ ändert die Form nicht. Es bindet die Zonen der zwei Bohrungen zusammen.'],
      ['Die Höhenzone gilt nur für die linke Bohrung.', '«2×» steht über dem Indikator: beide Bohrungen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.t1 / 100, msg: `${h(p.t1)} ist die ganze Breite. Die Zone liegt symmetrisch zur Sollage: die Hälfte nach oben, die Hälfte nach unten.` },
    { ask: 2, v: p.t2 / 100, msg: `${h(p.t2)} ist die ganze Breite der Zone. Nach rechts geht nur die Hälfte.` },
    { ask: 3, v: (p.t1 + p.t2) / 200, msg: 'Die Abweichungen stehen rechtwinklig: Pythagoras, nicht addieren.' },
  ],
  tipps: (p) => [
    'Ohne ⌀: Die Zone sind zwei parallele Ebenen. Ihre Lage sagt das Kästchen ∥ A oder ⊥ A.',
    `Die Ebenen liegen symmetrisch zur Sollage: ± ${h(p.t1)} : 2 in der Höhe, ± ${h(p.t2)} : 2 seitlich.`,
    'Beide Zeilen zusammen: Rechteck t₂ × t₁. Ecke: √((t₁/2)² + (t₂/2)²).',
  ],
  loesung: (p) => [
    `a) Obere Zeile, ∥ A: zwei waagrechte Ebenen im Abstand ${h(p.t1)} mm. Sie begrenzen die Höhe der Achse (zu A).`,
    'e = t : 2',
    `b) e = ${h(p.t1)} : 2 = ${fmt(p.t1 / 200, 3)} mm. c) e = ${h(p.t2)} : 2 = ${fmt(p.t2 / 200, 3)} mm (untere Zeile, ⊥ A, Lage zu C).`,
    'e_max = √((t₁/2)² + (t₂/2)²)',
    `d) e_max = √(${fmt(p.t1 / 200, 3)}² + ${fmt(p.t2 / 200, 3)}²) = ${fmt(Math.hypot(p.t1, p.t2) / 200, 3)} mm. Zusammen ergibt sich eine rechteckige Zone ${h(p.t2)} × ${h(p.t1)}.`,
    'e) CZ: Die zwei Höhenzonen sind verbunden. Beide Achsen liegen in derselben Höhenzone, die Welle passt durch beide Bohrungen.',
  ],
  loesungsbild: (p) => B.rechteckZone(h(p.t1), h(p.t2), p.t2 * 12, p.t1 * 12),
});

// ---------- Karte «gruppe»: CZ, SZ, SIM ----------
interface P6 { n: number; lk: number; d: number; t: string; mod: 'SZ' | 'CZ'; o: number[][] }
const po6 = task<P6>({
  id: 'po6', karte: 'gruppe', stufe: 2, familie: 'bild', title: 'Flansch: Lochkreis mit SZ oder CZ', src: `${SRC} S. 123; NA S. 132, 134`,
  gen: () => ({ n: pick([3, 4, 6]), lk: pick([80, 90, 100]), d: pick([9, 11]), t: pick(['0,2', '0,3']), mod: pick(['SZ', 'CZ'] as const), o: reihen(3) }),
  draw: (p) => B.flansch({ n: p.n, lk: p.lk, d: p.d, t: p.t, mod: p.mod }),
  text: (p) =>
    `Der Flansch hat ${p.n} Bohrungen auf einem Lochkreis. Bezug A ist die Achse der Mittelbohrung ⌀40 H7. Im Indikator steht <b>${p.mod}</b>. Lochkreis und Teilungswinkel stehen im Rechteck (theoretisch genau).`,
  asks: (p) => {
    const cz = p.mod === 'CZ';
    const opts: [string, string][] = [
      ['Abstand zu A und Winkel zueinander', 'Abstand zu A und die Winkel zueinander legt CZ fest. Mit SZ ist jede Zone nur für sich an A gebunden.'],
      ['nur den Abstand jeder Bohrung zu A', 'Mit CZ sind die Zonen auch zueinander fest: Die Teilungswinkel gelten.'],
      ['Abstand zu A, Winkel und Drehlage', 'Die Drehlage um A ist nur mit einem zweiten Bezug fest. Hier gibt es nur A.'],
      ['nur die Winkel, nicht den Abstand zu A', 'Der Bezug A steht im Indikator. Der Abstand zu A (halber Lochkreis) ist immer fest.'],
    ];
    const richtig = cz ? 0 : 1;
    return [
      { k: 'a) theoretisch genauer Abstand jeder Bohrungsachse zur Achse A', unit: 'mm', v: p.lk / 2, exakt: true },
      { k: 'b) theoretisch genauer Abstand zweier benachbarter Bohrungen (Sehne)', unit: 'mm', v: p.lk * Math.sin(Math.PI / p.n), d: 2 },
      wahl(`c) Was legt «${p.mod}» für die Zonen fest?`, p.o[0], opts[richtig][0], opts.filter((_, i) => i !== richtig).map(([o, w], i) => [o, i === 0 && !cz ? 'Das gilt erst mit CZ. Mit SZ sind die Zonen zueinander nicht gebunden, die Winkel sind frei.' : w] as [string, string])),
      wahl('d) Was bleibt auch mit CZ und Bezug A frei?', p.o[1], 'die Drehlage des Lochbilds um A', [
        ['der Abstand der Bohrungen zu A', 'Der Abstand zu A ist durch den Lochkreis (TED) und den Bezug A fest.'],
        ['die Winkel zwischen den Bohrungen', 'Mit CZ sind die Winkel zueinander fest (TED-Winkel).'],
        ['nichts, alles ist festgelegt', 'Ein einziger Bezug (Achse) sperrt das Drehen um sich selbst nicht.'],
      ]),
    ] as Ask[];
  },
  fehler: (p) => [
    { ask: 0, v: p.lk, msg: 'Das ist der Durchmesser des Lochkreises. Bis zur Achse ist es der Radius.' },
    { ask: 1, v: (p.lk * Math.PI) / p.n, msg: 'Das ist der Bogen auf dem Lochkreis. Gesucht ist der gerade Abstand (Sehne).' },
  ],
  tipps: (p) => [
    'SZ = getrennte Zonen: jede Zone für sich zum Bezug. CZ = kombinierte Zone: die Zonen sind auch zueinander fest.',
    `Teilungswinkel 360° : ${p.n} = ${360 / p.n}°. Halber Winkel: ${180 / p.n}°.`,
    `Sehne s = D_LK · sin(180° : n) = ${p.lk} · sin ${180 / p.n}°.`,
  ],
  loesung: (p) => [
    `a) Radius des Lochkreises: ${p.lk} : 2 = ${p.lk / 2} mm.`,
    's = D_LK · sin(180° : n)',
    `b) s = ${p.lk} · sin ${fmt(180 / p.n, 0)}° = ${fmt(p.lk * Math.sin(Math.PI / p.n), 2)} mm (theoretisch genau, kein eigenes Mass auf der Zeichnung).`,
    p.mod === 'CZ'
      ? 'c) CZ: Die Zonen bilden eine Gruppe. Abstand zu A (extern) und Winkel zueinander (intern) sind fest.'
      : 'c) SZ: Jede Zone liegt nur im Abstand des Lochkreisradius zu A. Die Winkel zwischen den Bohrungen sind nicht gebunden.',
    'd) Mit nur einem Bezug (Achse A) darf sich das ganze Lochbild um A drehen. Erst ein zweiter Bezug (z. B. eine Nut) legt die Drehlage fest.',
  ],
});

interface P7 { ax: number; ay: number; ap: number; o: number[][] }
const po7 = task<P7>({
  id: 'po7', karte: 'gruppe', stufe: 3, familie: 'begruenden', title: 'Deckel mit zwei Lochbildern: SIM', src: `${SRC} S. 122 (ISO 5458)`,
  gen: () => ({ ax: pick([90, 96]), ay: pick([50, 56]), ap: pick([60, 70]), o: reihen(3) }),
  draw: (p) => B.deckel({ sim: true, tS: '0,2', tP: '0,05', ax: p.ax, ay: p.ay, ap: p.ap }),
  text: () =>
    'Der Deckel wird mit 2 Passstiften ausgerichtet und mit 4 Schrauben befestigt. Beide Lochbilder haben einen eigenen Indikator mit CZ, ohne Bezug. Rechts neben beiden steht <b>SIM</b> (simultane Anforderung, GPS-Guide).',
  asks: (p) => [
    { k: 'a) Wie viele zylindrische Toleranzzonen gibt es insgesamt?', unit: 'Zonen', v: 6, exakt: true },
    wahl('b) Was bewirkt SIM?', p.o[0], 'Beide Lochbilder bilden zusammen eine Gruppe.', [
      ['Jedes Lochbild wird für sich allein geprüft.', 'Das gilt ohne SIM. SIM verbindet die zwei Angaben zu einer Anforderung.'],
      ['Die Toleranz 0,2 gilt auch für die Stifte.', 'Jede Zeile behält ihren eigenen Wert. SIM bindet nur die Lage zusammen.'],
      ['Alle Bohrungen werden gleichzeitig gebohrt.', 'SIM sagt nichts über die Fertigung. Es ist eine Regel für die Lage beim Prüfen.'],
    ]),
    wahl('c) Ohne SIM: Was dürfte dann passieren?', p.o[1], 'Die Stiftlöcher sind gegen die Schraubenlöcher verschoben.', [
      ['Die Schraubenlöcher liegen zueinander ganz frei.', 'CZ hält die vier Schraubenlöcher auch ohne SIM zueinander fest.'],
      ['Beide Lochbilder müssen an der Plattenkante liegen.', 'Es gibt keinen Bezug zur Kante. Die Kante spielt keine Rolle.'],
      ['Die Toleranzen verdoppeln sich für alle Bohrungen.', 'Die Werte bleiben. Nur die Bindung zwischen den zwei Lochbildern fällt weg.'],
    ]),
    wahl('d) Warum braucht hier kein Indikator einen Bezug?', p.o[2], 'Es zählt nur die Lage der Bohrungen zueinander.', [
      ['Positionstoleranzen haben nie einen Bezug.', 'Meist hat Position einen Bezug (A|B|C). Ohne Bezug ist sie nur als Gruppe (CZ) sinnvoll.'],
      ['Mit CZ ist ein Bezug nicht erlaubt.', 'CZ geht auch mit Bezug, z. B. CZ|A an einem Flansch.'],
      ['Die Plattenkante ist von selbst der Bezug.', 'Ein Bezug gilt nur, wenn er im Indikator steht.'],
    ]),
    { k: 'e) theoretisch genauer Abstand Stiftloch – nächstes Schraubenloch', unit: 'mm', v: Math.hypot((p.ax - p.ap) / 2, p.ay / 2), d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: 2, msg: 'Pro Bohrung gibt es eine Zone: 4 Schraubenlöcher und 2 Stiftlöcher.' },
    { ask: 4, v: (p.ax - p.ap) / 2 + p.ay / 2, msg: 'x und y stehen rechtwinklig: Pythagoras, nicht addieren.' },
  ],
  tipps: (p) => [
    'Jede Bohrung hat ihre eigene Zone. CZ bindet die Zonen eines Lochbilds, SIM bindet die zwei Lochbilder.',
    'Ohne Bezug: Das Lochbild darf auf der Platte wandern, nur die Lage untereinander zählt.',
    `e) x = (${p.ax} − ${p.ap}) : 2, y = ${p.ay} : 2, dann Pythagoras.`,
  ],
  loesung: (p) => {
    const x = (p.ax - p.ap) / 2, y = p.ay / 2;
    return [
      'a) 4 + 2 = 6 Zonen (je ein Zylinder pro Bohrung).',
      'b) SIM macht aus zwei Angaben eine kombinierte Anforderung: Beide Lochbilder werden zusammen als ein Muster geprüft. Die TED zwischen Stiften und Schrauben gelten.',
      'c) Ohne SIM wäre jedes Lochbild für sich gut, auch wenn die Stifte gegen die Schrauben verschoben sind. Dann passt der Deckel nicht.',
      'd) Der Deckel richtet sich an den Stiften aus. Wichtig ist nur, dass die Bohrungen zueinander stimmen. Darum ohne Bezug, aber mit CZ und SIM.',
      'e = √(x² + y²)',
      `e) x = ${fmt(x, 1)} mm, y = ${fmt(y, 1)} mm → e = √(${fmt(x, 1)}² + ${fmt(y, 1)}²) = ${fmt(Math.hypot(x, y), 2)} mm.`,
    ];
  },
  loesungsbild: (p) => B.deckel({ sim: false, tS: '0,2', tP: '0,05', ax: p.ax, ay: p.ay, ap: p.ap }),
});

// ---------- Fehler finden ----------
type FT = Exclude<B.PlattenFehler, ''>;
const FEHLER: Record<FT, { was: string; folge: string; fix: string }> = {
  tedPlus: { was: 'Ein theoretisch genaues Mass hat eine Toleranz.', folge: 'Die Lage wäre doppelt und widersprüchlich toleriert.', fix: 'Das ± im Rechteck streichen. TED haben nie eine Toleranz.' },
  ohneRechteck: { was: 'Ein Lagemass steht ohne Rechteck in der Kette.', folge: 'Für dieses Mass gälte zusätzlich die Allgemeintoleranz.', fix: 'Das Mass in ein Rechteck setzen (TED).' },
  ohneAnzahl: { was: 'Über dem Indikator fehlt die Anzahl der Bohrungen.', folge: 'Der Indikator gälte nur für eine einzige Bohrung.', fix: '«n×» vor das Bohrungsmass über dem Indikator schreiben.' },
  ohneDurchmesser: { was: 'Vor dem Toleranzwert fehlt das Zeichen ⌀.', folge: 'Die Zone wären zwei Ebenen statt ein Zylinder.', fix: '⌀ vor den Toleranzwert setzen.' },
};
const FT_ALLE = Object.keys(FEHLER) as FT[];
interface P8 { f: FT; n: number; t: number; o: number[][] }
const po8 = task<P8>({
  id: 'po8', karte: 'lesen', stufe: 2, familie: 'fehler', title: 'Fehler finden: Lochplatte mit Position', src: `${SRC} S. 120; NA S. 138`,
  gen: () => ({ f: pick(FT_ALLE), n: pick([3, 4]), t: pick([10, 20]), o: reihen(2) }),
  draw: (p) => B.lochplatte({ n: p.n, a: 20, p: 30, h: 30, d: 9, t: h(p.t), fehler: p.f }),
  text: () => 'In der Zeichnung der Lochplatte steckt <b>genau ein Fehler</b>. Alle Bohrungen sollen mit derselben zylindrischen Zone zu A, B, C toleriert sein.',
  asks: (p) => {
    const ord = p.o[0].filter((i) => i < 4);
    const was: ChoiceAsk = {
      kind: 'choice', k: 'a) Was ist falsch?', opts: ord.map((i) => FEHLER[FT_ALLE[i]].was), a: ord.indexOf(FT_ALLE.indexOf(p.f)),
      why: ord.map((i) => (FT_ALLE[i] === p.f ? undefined : 'Schau nochmals genau hin: Das stimmt in diesem Bild.')),
    };
    const ord2 = p.o[1].filter((i) => i < 4);
    const folge: ChoiceAsk = {
      kind: 'choice', k: 'b) Was wäre die Folge dieses Fehlers?', opts: ord2.map((i) => FEHLER[FT_ALLE[i]].folge), a: ord2.indexOf(FT_ALLE.indexOf(p.f)),
      why: ord2.map((i) => (FT_ALLE[i] === p.f ? undefined : 'Das ist die Folge eines anderen Fehlers.')),
    };
    const soll = [z('position', h(p.t), ['A', 'B', 'C'], { zone: '⌀' })];
    const start: GtZeile[] | undefined = p.f === 'ohneDurchmesser' ? [z('position', h(p.t), ['A', 'B', 'C'])] : undefined;
    return [was, folge, { kind: 'rahmen', k: 'c) Fülle den richtigen Toleranzindikator aus.', soll, ...(start ? { start } : {}) }] as Ask[];
  },
  tipps: () => [
    'Prüfe der Reihe nach: Anzahl «n×», ⌀ vor dem Wert, alle Lagemasse im Rechteck, kein ± im Rechteck.',
    'Masse im Rechteck sind theoretisch genau: ohne Toleranz.',
    'Achse einer Bohrung → zylindrische Zone → ⌀ vor dem Wert.',
  ],
  loesung: (p) => [
    `a) ${FEHLER[p.f].was}`,
    `b) ${FEHLER[p.f].folge}`,
    `c) Richtig: ${FEHLER[p.f].fix} Indikator: Position | ⌀${h(p.t)} | A | B | C, darüber «${p.n}× ⌀9».`,
  ],
  loesungsbild: (p) => B.lochplatte({ n: p.n, a: 20, p: 30, h: 30, d: 9, t: h(p.t) }),
});

// ---------- Umgekehrt: Situation → Indikator ----------
const VARIANTEN: { zeile: GtZeile; situation: string; bedeutet: string }[] = [
  { zeile: z('position', '0,2', ['A', 'B', 'C'], { zone: '⌀' }), situation: 'Jede Bohrung muss fest zur Auflage A und zu den Kanten B und C liegen.', bedeutet: 'bindet jede Bohrung an A, B und C (Bezugssystem).' },
  { zeile: z('position', '0,2 CZ', ['A'], { zone: '⌀' }), situation: 'Das Lochbild muss mittig zum Zentrierbund A sitzen und zueinander stimmen, die Drehlage ist egal.', bedeutet: 'hält das Lochbild als Gruppe mittig zu A, Drehlage frei.' },
  { zeile: z('position', '0,2 SZ', ['A'], { zone: '⌀' }), situation: 'Jede Bohrung braucht nur den richtigen Abstand zur Achse A, die Winkel zueinander sind egal.', bedeutet: 'gibt jeder Bohrung nur den Abstand zu A, Winkel frei.' },
  { zeile: z('position', '0,2 CZ', [], { zone: '⌀' }), situation: 'Nur die Lage der Bohrungen zueinander zählt, die Lage auf dem Teil ist egal.', bedeutet: 'hält nur die Bohrungen zueinander fest, ohne Bezug.' },
];
interface P9 { reihe: number[]; frage: number[]; o: number[][] }
const po9 = task<P9>({
  id: 'po9', karte: 'gruppe', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: Welcher Indikator passt zur Funktion?', src: `${SRC} S. 122–123`,
  gen: () => ({ reihe: mische(4), frage: mische(4).slice(0, 3), o: reihen(1) }),
  draw: (p) => B.indikatorTafel(p.reihe.map((i) => [VARIANTEN[i].zeile])),
  text: () => 'Vier Bauteile haben je 4 Bohrungen ⌀9. Ordne jeder Funktion den passenden Indikator 1–4 aus dem Bild zu.',
  asks: (p) => [
    ...p.frage.map((v, j): ChoiceAsk => ({
      kind: 'choice', k: `${'abc'[j]}) ${VARIANTEN[v].situation}`, opts: ['Indikator 1', 'Indikator 2', 'Indikator 3', 'Indikator 4'], a: p.reihe.indexOf(v),
      why: p.reihe.map((i) => (i === v ? undefined : `Dieser Indikator ${VARIANTEN[i].bedeutet}`)),
    })),
    { kind: 'rahmen', k: 'd) Eine andere Platte hat eine Bohrung: Achse in einem Zylinder ⌀0,1 zu A, dann B, dann C. Fülle den Indikator aus.', soll: [z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀' })] },
  ] as Ask[],
  tipps: () => [
    'Ohne Zusatz oder mit SZ: Jede Zone ist nur an den Bezug gebunden. CZ: Die Zonen sind auch untereinander fest.',
    'Ein Bezug (Achse A) lässt das Drehen um A frei. Drei Bezüge A|B|C legen alles fest.',
    'Ohne Bezug ist nur die Lage untereinander festgelegt (CZ).',
  ],
  loesung: (p) => [
    ...p.frage.map((v, j) => `${'abc'[j]}) Indikator ${p.reihe.indexOf(v) + 1}: ${VARIANTEN[v].bedeutet}`),
    'd) Position | ⌀0,1 | A | B | C. ⌀, weil die Achse in einem Zylinder liegen muss.',
  ],
});

// ---------- Position zweier Flächen ----------
interface P10 { L: number; t: number; o: number[][] }
const po10 = task<P10>({
  id: 'po10', karte: 'gruppe', stufe: 3, familie: 'waswaere', title: 'Position von zwei Flächen statt ±-Mass', src: `${SRC} S. 124`,
  gen: () => ({ L: pick([20, 25, 30, 35]), t: pick([4, 5, 6, 10]), o: reihen(2) }),
  draw: (p) => B.anschlag({ t: h(p.t), L: p.L }),
  text: (p) =>
    `Die Anschlagleiste hat eine Stufe. Die zwei senkrechten Flächen haben die Positionstoleranz ${h(p.t)} CZ, ohne Bezug. Ihr Abstand ${p.L} ist theoretisch genau. Jede Fläche liegt in einer eigenen Zone (zwei parallele Ebenen, Abstand ${h(p.t)}), CZ hält die zwei Zonen im Abstand ${p.L} zueinander.`,
  asks: (p) => [
    { k: 'a) grösster erlaubter Abstand der Flächen an einer Stelle', unit: 'mm', v: p.L + p.t / 100, d: 2, exakt: true },
    { k: 'b) kleinster erlaubter Abstand an einer Stelle', unit: 'mm', v: p.L - p.t / 100, d: 2, exakt: true },
    wahl('c) Welches ±-Mass gibt dieselben Grenzen für den Abstand?', p.o[0], `${p.L} ±${h(p.t)}`, [
      [`${p.L} ±${h(p.t / 2)}`, `Jede Fläche darf ±${h(p.t / 2)} wandern. Beide zusammen geben ±${h(p.t)}.`],
      [`${p.L} ±${h(2 * p.t)}`, 'Zu gross: Jede Fläche darf nur die halbe Zonenbreite wandern.'],
      [`${p.L} +${h(p.t)}/0`, 'Die Zonen liegen symmetrisch zur Sollage. Der Abstand darf auch kleiner werden.'],
    ]),
    wahl('d) Was begrenzt die Position mit CZ zusätzlich, ein ±-Mass aber nicht?', p.o[1], 'die Parallelität der zwei Flächen', [
      ['die Rauheit der zwei Flächen', 'Rauheit ist eine Oberflächenangabe. Die Position begrenzt Ort, Richtung und Form.'],
      ['die Lage der Flächen zur Unterseite', 'Es gibt keinen Bezug. Die Lage zum Rest des Teils ist frei.'],
      ['die Länge der ganzen Leiste', 'Die Leistenlänge hat ein eigenes Mass. Toleriert sind nur die zwei Stufenflächen.'],
    ]),
  ],
  tipps: (p) => [
    `Jede Zone ist ${h(p.t)} breit und liegt symmetrisch zur Sollfläche: ±${h(p.t / 2)}.`,
    'Grösster Abstand: linke Fläche ganz links, rechte Fläche ganz rechts.',
    `L_max = L + t, L_min = L − t. Zusätzlich müssen beide Flächen parallel und eben in ihrer Zone liegen.`,
  ],
  loesung: (p) => [
    'L_max = L + t',
    `a) L_max = ${p.L} + ${h(p.t)} = ${fmt(p.L + p.t / 100, 2)} mm (jede Fläche ${h(p.t / 2)} nach aussen).`,
    'L_min = L − t',
    `b) L_min = ${p.L} − ${h(p.t)} = ${fmt(p.L - p.t / 100, 2)} mm.`,
    `c) ${p.L} ±${h(p.t)} gibt dieselben Grenzen für das örtliche Mass.`,
    'd) Die Zonen sind zueinander parallel (implizit 0°). Darum begrenzt die Position auch Parallelität und Ebenheit der Flächen. Ein ±-Mass misst nur Zweipunktabstände.',
  ],
  loesungsbild: (p) => B.anschlag({ t: h(p.t), L: p.L, plusMinus: `±${h(p.t)}` }),
});

export const AUFGABEN = [po1, po8, po2, po3, po4, po5, po6, po9, po7, po10];
