// Winkelmesser mit Nonius (FK S. 62) und Gewindeprüfung (FK S. 68–69). Eigene Aufgaben, eigene Bilder.
import { task, type Task } from '../../../core/types';
import { mischen, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { BP, bpBlatt, e, titel } from '../../../core/draw/blueprint';
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const DUNKEL = '#16181c', RAD = Math.PI / 180;
/** Grad und Minuten als Text, z. B. 54°05′. */
export const gm = (min: number) => `${Math.floor(min / 60)}°${String(min % 60).padStart(2, '0')}′`;

/**
 * Ausschnitt des Universalwinkelmessers: aussen Hauptskale (Grad), innen Nonius 5′ nach beiden Seiten.
 * Masse des Nonius wie üblich: 23° in 12 Teile, ein Teil = 1°55′ (2° − 5′). min = Anzeige in Minuten.
 * dir 1 = die Hauptskale zählt nach rechts, −1 = nach links. marken: beide Stellen, an denen sich Striche decken; gilt = nur die richtige.
 */
export function winkelnonius(o: { min: number; dir: 1 | -1; marken?: 'beide' | 'gilt' }): S {
  const s = bpBlatt(330, 'Universalwinkelmesser, Ausschnitt mit Nonius');
  const R = 600, cx = 320, cy = 168 + R, w = o.min / 60, W = Math.floor(w), k = (o.min % 60) / 5;
  const P = (r: number, g: number): [number, number] => [cx + r * Math.sin(g * RAD), cy - r * Math.cos(g * RAD)];
  const ring = (r1: number, r2: number, g: number, fill: string) => {
    const [a, b] = P(r1, -g), [c, d] = P(r1, g), [f, h] = P(r2, g), [i, j] = P(r2, -g);
    s.append(e('path', { d: `M${a},${b} A${r1},${r1} 0 0 1 ${c},${d} L${f},${h} A${r2},${r2} 0 0 0 ${i},${j} Z`, fill, stroke: '#0b1830', 'stroke-width': 1.2 }));
  };
  titel(s, 320, 30, 'Hauptskale in Grad · Nonius 5′', { 'font-size': 20, roh: 1 });
  ring(R + 66, R, 26, '#d5d9de'); ring(R, R - 62, 24.6, '#b9c0c8');
  const strich = (r1: number, r2: number, g: number, b: number) => { const [x1, y1] = P(r1, g), [x2, y2] = P(r2, g); s.append(e('line', { x1, y1, x2, y2, stroke: DUNKEL, 'stroke-width': b })); };
  const zahl = (r: number, g: number, t: string) => {
    const [x, y] = P(r, g);
    const z = titel(s, x, y, t, { fill: DUNKEL, 'font-size': 20, roh: 1 }) as unknown as SVGElement | undefined;
    (z ?? (s.lastElementChild as SVGElement)).setAttribute('transform', `rotate(${g} ${x} ${y})`);
  };
  for (let m = W - 26; m <= W + 27; m++) {
    const g = o.dir * (m - w);
    if (Math.abs(g) > 25.6) continue;
    strich(R, R + (m % 10 === 0 ? 28 : m % 5 === 0 ? 20 : 12), g, m % 5 === 0 ? 1.7 : 1.2);
    if (m % 10 === 0 && Math.abs(g) < 24) { const v = Math.abs(m); zahl(R + 36, g, String(v > 90 ? 180 - v : v)); }
  }
  for (let i = -12; i <= 12; i++) {
    const g = (i * 23) / 12;
    strich(R, R - (i % 3 === 0 ? 22 : 13), g, i % 3 === 0 ? 1.7 : 1.2);
    if (i % 3 === 0) zahl(R - 44, g, String(Math.abs(i) * 5));
  }
  if (o.marken && k > 0) {
    const i = o.dir * k, stellen = o.marken === 'beide' ? [i, i - o.dir * 12] : [i];
    for (const j of stellen) {
      const g = (j * 23) / 12, [x, y] = P(R - 66, g), [x1, y1] = P(R - 84, g - 0.8), [x2, y2] = P(R - 84, g + 0.8);
      s.append(e('path', { d: `M${x},${y} L${x1},${y1} L${x2},${y2} Z`, fill: BP.STRAHL_GELB }));
    }
    titel(s, 320, 312, o.marken === 'beide' ? 'Gelb: Hier decken sich zwei Striche' : 'Gelb: Dieser Strich gilt', { 'font-size': 19, fill: BP.STRAHL_GELB });
  }
  return s;
}

/** Werkstück mit stumpfem Winkel α und dem spitzen Nebenwinkel, den der Winkelmesser anzeigt. */
export function stumpf(o: { alpha: string; anzeige: string; min: number }): S {
  const s = blatt(270, 'Werkstück mit stumpfem Winkel und angezeigtem Nebenwinkel');
  const x = 330, y = 216, b = (180 - o.min / 60) * RAD; // Nebenwinkel rechts
  const l = 165 / Math.sin(b), ex = x + l * Math.cos(b), ey = y - l * Math.sin(b);
  s.append(el('path', { d: `M60,${y} L${x},${y} L${ex},${ey} L60,${ey} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  s.append(el('line', { x1: x, y1: y, x2: 560, y2: y, stroke: C.INK, 'stroke-width': 1 }));
  const bogen = (r: number, von: number, bis: number, t: string, tw: number) => {
    const p = (g: number) => [x + r * Math.cos(g), y - r * Math.sin(g)], [x1, y1] = p(von), [x2, y2] = p(bis);
    s.append(el('path', { d: `M${x1},${y1} A${r},${r} 0 0 0 ${x2},${y2}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
    const [tx, ty] = [x + tw * Math.cos((von + bis) / 2), y - tw * Math.sin((von + bis) / 2)];
    txt(s, tx, ty, t, { 'font-size': 20, fill: C.L, 'text-anchor': tx < x ? 'middle' : 'start' });
  };
  bogen(62, b, Math.PI, o.alpha, 106); bogen(112, 0, b, o.anzeige, 126);
  return s;
}

type Frage = [string, string, [string, string][]];
const REGELN: Frage[] = [
  ['Wie hältst du den Messschenkel zur Prüffläche?', 'rechtwinklig zur Prüffläche', [
    ['leicht gekippt, damit du mehr siehst', 'Gekippt misst du einen falschen Winkel.'],
    ['parallel verschoben neben der Fläche', 'Der Schenkel muss die Fläche berühren, sonst gibt es keinen Messwert.'],
    ['nur mit der Spitze auf der Fläche', 'Der Schenkel muss mit der ganzen Kante anliegen.'],
  ]],
  ['Woran erkennst du, dass der Schenkel richtig anliegt?', 'Es ist kein Lichtspalt sichtbar.', [
    ['Es ist ein feiner Lichtspalt sichtbar.', 'Ein Lichtspalt zeigt: Der Schenkel liegt nicht ganz an.'],
    ['Der Schenkel lässt sich nicht bewegen.', 'Er kann klemmen und trotzdem schief liegen. Prüfe den Lichtspalt.'],
    ['Der Nullstrich steht auf einem Gradstrich.', 'Das hängt nur vom Winkel ab, nicht vom Anliegen.'],
  ]],
  ['Du prüfst den Winkel an einer zweiten Stelle. Was tust du?', 'abheben und neu ansetzen', [
    ['andrücken und weiterschieben', 'Schieben nützt die Messflächen ab. Immer abheben.'],
    ['klemmen und weiterschieben', 'Auch geklemmt nützt Schieben die Messflächen ab.'],
    ['lösen und locker weiterschieben', 'Schieben nützt die Messflächen ab, auch mit wenig Kraft.'],
  ]],
  ['Wo beginnst du beim Ablesen?', 'bei 0° der Hauptskale', [
    ['bei 90° der Hauptskale', 'Die Grade zählt man immer von 0° aus bis zum Nullstrich des Nonius.'],
    ['bei 60′ am Nonius', 'Zuerst kommen die Grade auf der Hauptskale, von 0° aus.'],
    ['beim Strich, der sich deckt', 'Dieser Strich gibt erst am Schluss die Minuten.'],
  ]],
  ['Was kann der Winkelmesser mit Ziffernanzeige besser?', 'leichter ablesen, 1′ statt 5′', [
    ['leichter ablesen, 5′ statt 1′', 'Umgekehrt: Der Nonius zeigt 5′, die Ziffernanzeige 1′ oder 0,01°.'],
    ['ohne Anlegen messen, 1′ statt 5′', 'Anlegen muss man beide Messgeräte.'],
    ['nur Dezimalgrade zeigen, 5′ statt 1′', 'Er zeigt Grad, Minuten oder Dezimalgrade, auf 1′ oder 0,01°.'],
  ]],
];

const PRUEF: { was: string; mit: string; warum: string }[] = [
  { was: 'Steigung', mit: 'Gewindeschablone, Lichtspalt beobachten', warum: 'Die Gewindeschablone prüft die Steigung.' },
  { was: 'Aussen-⌀ der Schraube', mit: 'Bügelmessschraube mit ebenen Messflächen', warum: 'Ebene Messflächen liegen auf den Gewindespitzen auf: Aussen-⌀.' },
  { was: 'Flanken-⌀, einfache Methode', mit: 'Gewindemessschraube mit Kegel und Kimme', warum: 'Kegel und Kimme berühren die Flanken: Flanken-⌀, einfache Methode.' },
  { was: 'Flanken-⌀, genauere Methode', mit: 'Bügelmessschraube mit drei Messdrähten', warum: 'Drei Drähte liegen in den Gewindelücken: Flanken-⌀, genauere Methode.' },
  { was: 'Kern-⌀ der Mutter', mit: 'Innengewinde-Messschraube', warum: 'Sie misst innen: Kern-⌀ der Mutter.' },
  { was: 'alle Formabweichungen vergrössert', mit: 'Profilprojektor mit Mattscheibe', warum: 'Der Projektor zeigt das ganze Profil vergrössert.' },
];

const LEHRE = [
  { gut: 'lässt sich ganz aufschrauben', aus: 'schnäbelt nur an', urteil: 'gut', warum: 'Gutlehre geht, Ausschusslehre geht nicht: Das Gewinde ist gut.' },
  { gut: 'lässt sich ganz aufschrauben', aus: 'lässt sich auch aufschrauben', urteil: 'klein', warum: 'Die Ausschusslehre geht: Der Flanken-⌀ der Schraube ist zu klein. Das lässt sich nicht retten.' },
  { gut: 'klemmt nach einem Gang', aus: 'schnäbelt nur an', urteil: 'gross', warum: 'Die Gutlehre geht nicht: Das Gewinde ist zu gross oder hat Formfehler. Man kann nacharbeiten.' },
] as const;
const URTEIL = { gut: 'Gut, das Gewinde passt.', klein: 'Ausschuss, der Flanken-⌀ ist zu klein.', gross: 'Nacharbeit, das Gewinde ist noch zu gross.' };
const R = (n: number) => [...Array(n)].map(() => mische(6));

export const AUFGABEN_WINKEL: Task[] = [
  task({
    id: 'mq1', karte: 'winkel', stufe: 2, familie: 'bild', title: 'Winkelmesser mit Nonius ablesen', src: 'FK S. 62',
    gen: () => { const W = rng(27, 62, 1), k = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]); return { W, m: 5 * k, min: W * 60 + 5 * k, dir: pick([1, -1] as const) }; },
    draw: (p) => winkelnonius({ min: p.min, dir: p.dir, marken: 'beide' }),
    loesungsbild: (p) => winkelnonius({ min: p.min, dir: p.dir, marken: 'gilt' }),
    text: () => 'Lies den Universalwinkelmesser ab. Der Nonius hat Minuten nach links und nach rechts. Es decken sich immer zwei Stellen (gelb). Nur eine davon gilt.',
    asks: (p) => [
      { k: 'a) Grad', unit: '°', v: p.W, d: 0, exakt: true },
      { k: 'b) Minuten', unit: '′', v: p.m, d: 0, exakt: true },
      { k: 'c) Das Werkstück hat einen stumpfen Winkel. Er ist 180° minus die Anzeige. Ganze Grad', unit: '°', v: 179 - p.W, d: 0, exakt: true },
      { k: 'd) und Minuten', unit: '′', v: 60 - p.m, d: 0, exakt: true },
    ],
    fehler: (p) => [
      { ask: 0, v: p.W + 1, msg: 'Der Nullstrich steht noch vor diesem Strich. Es zählen nur die vollen Grade.' },
      { ask: 1, v: 60 - p.m, msg: 'Falsche Seite. Lies die Minuten in der gleichen Richtung, in der die Grade grösser werden.' },
      { ask: 1, v: p.m / 5, msg: 'Das ist die Nummer des Strichs. Jeder Strich ist 5′.' },
      { ask: 2, v: 180 - p.W, msg: 'Die Minuten fehlen: Ein Grad musst du in 60′ wechseln.' },
    ],
    tipps: () => ['Zuerst die Grade: von 0° her bis zum Nullstrich des Nonius.', 'Dann die Minuten: in der gleichen Richtung weiterlesen. Ein Strich = 5′.', 'Für 180° minus Anzeige: 180° = 179° 60′.'],
    loesung: (p) => [
      'α = 180° − Anzeige',
      `a) Die Grade werden nach ${p.dir > 0 ? 'rechts' : 'links'} grösser. Vor dem Nullstrich liegt ${p.W}°.`,
      `b) In der gleichen Richtung, also ${p.dir > 0 ? 'rechts' : 'links'}, deckt sich der Strich ${p.m}′. Anzeige: ${gm(p.min)}.`,
      `c) und d) 179°60′ − ${gm(p.min)} = ${gm(180 * 60 - p.min)}.`,
    ],
  }),
  task({
    id: 'mq2', karte: 'winkel', stufe: 3, familie: 'umgekehrt', title: 'Stumpfer Winkel: gut oder Ausschuss?', src: 'FK S. 62',
    gen: () => { const soll = rng(112, 138, 1) * 60 + 5 * rng(1, 11, 1), t = pick([10, 15]), ab = pick([-25, -20, -10, -5, 5, 10, 20, 25].filter((x) => (soll + x) % 60 !== 0)); return { soll, t, ab, ist: soll + ab, o: R(1) }; },
    draw: (p) => stumpf({ alpha: gm(p.soll), anzeige: 'Anzeige', min: p.soll }),
    text: (p) => `Der Winkel am Werkstück soll ${gm(p.soll)} ± 0°${p.t}′ sein. Der Universalwinkelmesser mit Nonius zeigt den spitzen Winkel daneben. Er zeigt <b>${gm(10800 - p.ist)}</b>.`,
    asks: (p) => {
      const gut = Math.abs(p.ab) <= p.t, zu = p.ab > 0 ? 'gross' : 'klein', ge = p.ab > 0 ? 'klein' : 'gross', d = Math.abs(p.ab);
      const alle: [string, string][] = [
        [`Gut, ${d}′ zu ${zu}`, 'Vergleiche die Abweichung mit der Toleranz.'], [`Ausschuss, ${d}′ zu ${zu}`, 'Vergleiche die Abweichung mit der Toleranz.'],
        [`Gut, ${d}′ zu ${ge}`, 'Richtung vertauscht: Ist die Anzeige kleiner, so ist der stumpfe Winkel grösser.'], [`Ausschuss, ${d}′ zu ${ge}`, 'Richtung vertauscht: Ist die Anzeige kleiner, so ist der stumpfe Winkel grösser.'],
      ];
      const i = gut ? 0 : 1;
      return [
        { k: 'a) Gemessener Winkel am Werkstück, ganze Grad', unit: '°', v: Math.floor(p.ist / 60), d: 0, exakt: true },
        { k: 'b) und Minuten', unit: '′', v: p.ist % 60, d: 0, exakt: true },
        wahl('c) Urteil', p.o[0], alle[i][0], alle.filter((_, j) => j !== i)),
      ];
    },
    fehler: (p) => [{ ask: 0, v: Math.floor((10800 - p.ist) / 60), msg: 'Das ist die Anzeige. Der stumpfe Winkel ist 180° minus diese Anzeige.' }],
    tipps: () => ['Beide Winkel zusammen geben 180°.', '180° = 179° 60′. So kannst du Grad und Minuten einzeln abziehen.', 'Abweichung = gemessener Winkel − Sollwinkel. Vergleiche mit der Toleranz.'],
    loesung: (p) => [
      'α = 180° − Anzeige',
      `a) und b) α = 180° − ${gm(10800 - p.ist)} = ${gm(p.ist)}.`,
      `c) Abweichung = ${gm(p.ist)} − ${gm(p.soll)} = ${p.ab > 0 ? '+' : '−'}${Math.abs(p.ab)}′. Erlaubt sind ± ${p.t}′: ${Math.abs(p.ab) <= p.t ? 'gut' : 'Ausschuss'}.`,
    ],
  }),
  task({
    id: 'mq3', karte: 'winkel', stufe: 1, familie: 'begruenden', title: 'Richtig messen mit dem Winkelmesser', src: 'FK S. 62',
    gen: () => ({ f: mische(REGELN.length).slice(0, 3), o: R(3) }),
    text: () => 'Du prüfst einen Winkel mit dem Universalwinkelmesser. Wie machst du es richtig?',
    asks: (p) => p.f.map((i, j) => wahl(`${'abc'[j]}) ${REGELN[i][0]}`, p.o[j], REGELN[i][1], REGELN[i][2])),
    tipps: () => ['Der Schenkel muss satt anliegen.', 'Die Messflächen sind empfindlich und sollen nicht reiben.', 'Zuerst Grad, dann Minuten.'],
    loesung: (p) => p.f.map((i, j) => `${'abc'[j]}) <b>${REGELN[i][1]}</b>`),
  }),
  task({
    id: 'mq4', karte: 'gewindepruefung', stufe: 2, familie: 'begruenden', title: 'Gewinde prüfen: Welches Messmittel?', src: 'FK S. 68–69',
    gen: () => {
      const f = mische(PRUEF.length).slice(0, 3);
      return { f, w: f.map((i) => mischen(PRUEF.map((_, j) => j).filter((j) => j !== i)).slice(0, 3)), o: R(4) };
    },
    text: () => 'Ein Gewinde wird geprüft. Welches Messmittel passt zu welcher Grösse?',
    asks: (p) => [
      ...p.f.map((i, j) => wahl(`${'abc'[j]}) ${PRUEF[i].was}`, p.o[j], PRUEF[i].mit, p.w[j].map((x) => [PRUEF[x].mit, PRUEF[x].warum] as [string, string]))),
      wahl('d) Welche Grösse ist für die Passung des Gewindes am wichtigsten?', p.o[3], 'der Flanken-⌀', [
        ['der Aussen-⌀', 'Der Aussen-⌀ hat Spiel. Schraube und Mutter berühren sich an den Flanken.'],
        ['der Kern-⌀', 'Der Kern-⌀ hat Spiel. Schraube und Mutter berühren sich an den Flanken.'],
        ['die Gewindelänge', 'Die Länge sagt nichts darüber, ob die Flanken passen.'],
      ]),
    ],
    tipps: () => ['Überlege: Wo berührt das Messmittel das Gewinde, Spitze, Flanke oder Grund?', 'Kegel und Kimme sowie drei Drähte liegen an den Flanken an.', 'Schraube und Mutter tragen nur an den Flanken.'],
    loesung: (p) => [...p.f.map((i, j) => `${'abc'[j]}) ${PRUEF[i].was}: <b>${PRUEF[i].mit}</b>. ${PRUEF[i].warum}`), 'd) Der Flanken-⌀. Dazu müssen Steigung und Flankenwinkel stimmen.'],
  }),
  task({
    id: 'mq5', karte: 'gewindepruefung', stufe: 2, familie: 'begruenden', title: 'Gewindelehre: gut oder Ausschuss?', src: 'FK S. 69',
    gen: () => ({ l: pick([0, 1, 2]), d: pick(['M8', 'M10', 'M12', 'M16', 'M20']), o: R(3) }),
    text: (p) => `Du prüfst das Aussengewinde ${p.d} einer Schraube mit zwei Lehrringen. Der <b>Gutlehrring</b> ${LEHRE[p.l].gut}. Der <b>Ausschusslehrring</b> ${LEHRE[p.l].aus}.`,
    asks: (p) => {
      const u = LEHRE[p.l].urteil, rest = (Object.keys(URTEIL) as (keyof typeof URTEIL)[]).filter((x) => x !== u);
      return [
        wahl('a) Urteil', p.o[0], URTEIL[u], [...rest.map((x) => [URTEIL[x], LEHRE.find((y) => y.urteil === x)!.warum] as [string, string]), ['Unklar, zuerst die Länge messen.', 'Die zwei Lehrringe reichen für das Urteil.']]),
        wahl('b) Woran erkennst du die Ausschusslehre?', p.o[1], 'rote Farbe und nur wenige Gänge', [
          ['rote Farbe und besonders viele Gänge', 'Viele Gänge hat die Gutlehre. Sie prüft das ganze Gewinde.'],
          ['grüne Farbe und nur wenige Gänge', 'Die Ausschussseite ist rot markiert.'],
          ['keine Farbe und besonders viele Gänge', 'So sieht die Gutlehre aus.'],
        ]),
        wahl('c) Womit lehrst du das passende Innengewinde?', p.o[2], 'mit einem Gewinde-Grenzlehrdorn', [
          ['mit einem Gewinde-Lehrring', 'Der Ring gehört auf das Aussengewinde.'],
          ['mit einer Gewinde-Rachenlehre', 'Die Rachenlehre umfasst ein Aussengewinde.'],
          ['mit einer Gewindeschablone', 'Die Schablone prüft nur die Steigung.'],
        ]),
      ];
    },
    tipps: () => ['Die Gutlehre muss gehen, die Ausschusslehre darf nicht gehen.', 'Anschnäbeln heisst: Sie fasst höchstens am Anfang an.', 'Bei der Schraube heisst «Ausschusslehre geht»: zu wenig Material.'],
    loesung: (p) => [`a) <b>${URTEIL[LEHRE[p.l].urteil]}</b> ${LEHRE[p.l].warum}`, 'b) Rot markiert und nur wenige Gänge. Sie prüft nur den Flanken-⌀.', 'c) Innengewinde: Gewinde-Grenzlehrdorn. Aussengewinde: Lehrringe oder Grenzrachenlehre.'],
  }),
];
