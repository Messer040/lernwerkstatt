// TopDesign Kap. 14.1–14.2 (S. 231–234): Einführung und Zylinderschnitte. Formeln, Karte, Begriffe, Aufgaben dg1–dg4.
// 14.3 Durchdringungen und 14.4 Abwicklungen: kap14b.ts. Kap. 15: kap15.ts.
// α = Winkel zwischen Schnittebene und Zylinderachse (TopDesign S. 233).
import { task, type ErklEigen, type Kapitel, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { breiteBei, dreiSchnitte, langeAchse, projLaenge, schablone, stutzenAufgabe, stutzenLoesung, zapfenLoesung, zapfenWahl, type Drauf, type Lage } from './bilder14';

const TD = (s: string) => `nach TopDesign ${s}`;
const mm = (x: number, d = 1) => `${fmt(x, d)} mm`;
const reihen = (n: number) => [...Array(n)].map(() => mische(5));

/** Bild-Erklärung: zuerst das Bild, dann jeder Lösungsschritt. Der letzte Schritt zeigt das Lösungsbild. */
function mitBild<P>(t: Task<P>): Task<P> {
  t.erklaerung = (p: P): ErklEigen => {
    const L = t.loesung(p);
    return {
      schritte: [
        { cap: 'Schau zuerst das Bild an. Wie liegt die Schnittebene zur Zylinderachse?', bild: () => t.draw!(p) },
        ...L.map((cap, i) => ({ cap, bild: () => (i > 0 && t.loesungsbild ? t.loesungsbild(p) : t.draw!(p)) })),
      ],
    };
  };
  return t;
}

const FORM: Record<Lage, string> = { recht: 'Kreis', parallel: 'Rechteck', schraeg: 'Ellipse' };
const LAGE: Record<Lage, string> = { recht: 'rechtwinklig zur Achse', parallel: 'parallel zur Achse', schraeg: 'schräg zur Achse' };
const formFrage = (k: string, o: number[], l: Lage) => wahl(k, o, FORM[l], [
  ...(['recht', 'parallel', 'schraeg'] as Lage[]).filter((x) => x !== l).map((x) => [FORM[x], `Diese Form entsteht, wenn die Ebene ${LAGE[x]} liegt.`] as [string, string]),
  ['Trapez', 'Ein Trapez entsteht beim Schnitt durch die Achse eines Kegelstumpfs, nicht am Zylinder.'],
]);
const WINKEL = [30, 45, 60] as const;

export const AUFGABEN: Kapitel['aufgaben'] = ([
  task({
    id: 'dg1', karte: 'zylinderschnitt', stufe: 1, familie: 'bild', src: TD('S. 232–233'),
    title: 'Rundstab: drei Schnitte, drei Formen',
    gen: erst({ ord: ['parallel', 'schraeg', 'recht'] as Lage[], o: reihen(4) }, () => ({ ord: mischen(['parallel', 'schraeg', 'recht'] as Lage[]), o: reihen(4) })),
    draw: (p) => dreiSchnitte(p.ord),
    loesungsbild: (p) => dreiSchnitte(p.ord, true),
    text: () => 'Drei gleiche Rundstäbe werden ganz durchgeschnitten. Du siehst jeden Stab in der Vorderansicht. Welche Form hat die Schnittfläche, wenn du rechtwinklig auf sie schaust?',
    asks: (p) => [
      ...p.ord.map((l, i) => formFrage(`${'abc'[i]}) Schnitt ${'ABC'[i]}-${'ABC'[i]}`, p.o[i], l)),
      wahl('d) Welche Schnittfläche siehst du in der Seitenansicht von links in wahrer Grösse?', p.o[3], ((n) => `${n}-${n}`)('ABC'[p.ord.indexOf('recht')]),
        (['parallel', 'schraeg'] as Lage[]).map((l) => { const n = 'ABC'[p.ord.indexOf(l)]; return [`${n}-${n}`, l === 'parallel' ? 'Diese Ebene siehst du von links nur als Strich.' : 'Diese Ebene steht schief zur Blickrichtung. Sie erscheint von links verkürzt.'] as [string, string]; })),
    ],
    tipps: () => ['Schau auf den Winkel zwischen der Schnittlinie und der Mittellinie.', 'Rechtwinklig: Du siehst den Querschnitt. Parallel: Zwei Seiten sind gerade Mantellinien.', 'Schräg zur Achse wird der Kreis in einer Richtung gestreckt.'],
    loesung: (p) => [
      ...p.ord.map((l, i) => `${'abc'[i]}) ${'ABC'[i]}-${'ABC'[i]} liegt ${LAGE[l]}: <b>${FORM[l]}</b>.`),
      `d) In wahrer Grösse siehst du eine Fläche nur, wenn du rechtwinklig auf sie schaust. Von links ist das <b>${'ABC'[p.ord.indexOf('recht')]}-${'ABC'[p.ord.indexOf('recht')]}</b>.`,
    ],
  }),

  task({
    id: 'dg2', karte: 'zylinderschnitt', stufe: 2, familie: 'bild', src: TD('S. 233'),
    title: 'Abgeschrägter Zapfen: Draufsicht wählen',
    gen: erst({ d: 40, al: 45 as number, l: 95, ord: [projLaenge(40, 60), 'gerade', 40, projLaenge(40, 30)] as Drauf[] }, () => {
      const d = pick([30, 40, 50, 60]);
      return { d, al: pick(WINKEL) as number, l: Math.round(d * 2.4), ord: mischen<Drauf>([...WINKEL.map((w) => projLaenge(d, w)), 'gerade']) };
    }),
    draw: (p) => zapfenWahl(p),
    loesungsbild: (p) => zapfenLoesung(p),
    text: (p) => `Ein liegender Zapfen ⌀${p.d} ist links unter <b>${p.al}°</b> zur Achse abgeschrägt. V und SL sind gezeichnet. Unten stehen vier Draufsichten zur Auswahl.`,
    asks: (p) => {
      const pos = p.ord.findIndex((e) => e !== 'gerade' && Math.abs(e - projLaenge(p.d, p.al)) < 1e-6);
      return [
        { kind: 'choice', k: 'a) Welche Draufsicht passt?', opts: ['A', 'B', 'C', 'D'], a: pos,
          why: p.ord.map((e, i) => (i === pos ? undefined : e === 'gerade' ? 'Eine gerade Kante gibt es nur bei einem Absatz. Die Schräge schneidet die runde Mantelfläche in einer Kurve.'
            : e > projLaenge(p.d, p.al) ? 'Diese Ellipse ist zu lang. Lote die Schräge aus V nach unten.' : 'Diese Ellipse ist zu kurz. Lote die Schräge aus V nach unten.')) },
        { k: 'b) Länge der Schnittfläche in der Draufsicht', unit: 'mm', v: projLaenge(p.d, p.al), d: 1 },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: langeAchse(p.d, p.al), msg: 'Das ist die wahre Länge der Schräge (mit sin). In der Draufsicht siehst du sie verkürzt.' },
      ...(p.al === 45 ? [] : [{ ask: 1, v: p.d * Math.tan(p.al * Math.PI / 180), msg: 'Bruch umgekehrt. ⌀ ist die Gegenkathete: Länge = ⌀ : tan α.' }]),
    ],
    tipps: () => ['Die Draufsicht steht senkrecht unter V. Lote den Anfang und das Ende der Schräge nach unten.', 'Quer zur Achse bleibt die Breite immer gleich dem ⌀.', 'Rechtwinkliges Dreieck in V: Der ⌀ ist die Gegenkathete von α. Die gesuchte Länge ist die Ankathete.'],
    loesung: (p) => {
      const e = projLaenge(p.d, p.al), pos = p.ord.findIndex((q) => q !== 'gerade' && Math.abs(q - e) < 1e-6);
      return [
        'Schräg zur Achse geschnitten gibt eine Ellipse. Ihre Breite in der Draufsicht ist gleich dem ⌀.',
        `b) l<sub>D</sub> = d : tan α = ${mm(p.d)} : tan ${p.al}° = <b>${mm(e)}</b>`,
        `a) ${p.al === 45 ? 'Länge und Breite sind gleich. Bei 45° siehst du darum einen <b>Kreis</b>' : `Die Ellipse ist ${e > p.d ? 'länger' : 'kürzer'} als der ⌀`}: Bild <b>${'ABCD'[pos]}</b>.`,
      ];
    },
  }),

  task({
    id: 'dg3', karte: 'zylinderschnitt', stufe: 2, familie: 'kette', src: TD('S. 233–234, Aufgabe 1'),
    title: 'Selbst zeichnen: schräg geschnittener Stopfen',
    gen: erst({ d: 50, al: 40, h: 25, x: 15, o: reihen(1) }, () => { const d = pick([40, 50, 60, 80]); return { d, al: pick([35, 40, 50, 55]), h: Math.round(d / 2), x: Math.round(d * pick([0.3, 0.4])), o: reihen(1) }; }),
    draw: (p) => stutzenAufgabe(p),
    loesungsbild: (p) => stutzenLoesung(p),
    text: (p) => `<b>Nimm Papier und Bleistift.</b> Übernimm V. Zeichne die Seitenansicht von links fertig und dazu die Ansicht auf die Schnittebene. Lege dafür mehrere waagrechte Hilfsebenen durch die Schräge.<br>Kontrolliere deine Zeichnung mit den Zahlen. Eine Hilfsebene schneidet die Schräge in V <b>${p.x} mm rechts</b> von der Achse.`,
    asks: (p) => [
      { k: 'a) Höhe der Ellipse in SL', unit: 'mm', v: projLaenge(p.d, p.al), d: 1 },
      { k: 'b) Breite b der Ellipse auf der Hilfsebene', unit: 'mm', v: breiteBei(p.d, p.x), d: 1 },
      { k: 'c) Wahre Länge der Ellipse', unit: 'mm', v: langeAchse(p.d, p.al), d: 1 },
      wahl('d) Woher nimmst du die Breite b beim Zeichnen?', p.o[0], 'Aus dem Kreis in der Draufsicht', [
        ['Aus der Schräge in der Vorderansicht', 'In V siehst du die Schräge nur als Strich. Die Breite steht rechtwinklig zum Blatt.'],
        ['Aus der Höhe der Seitenansicht', 'Die Höhe sagt, wo die Hilfsebene liegt. Sie sagt nichts über die Breite.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 0, v: langeAchse(p.d, p.al), msg: 'Das ist die wahre Länge. In SL siehst du die Schräge von der Seite verkürzt: d : tan α.' },
      { ask: 1, v: breiteBei(p.d, p.x) / 2, msg: 'Das ist die halbe Breite. Der Punkt liegt vorn und hinten, darum mal 2.' },
      { ask: 1, v: Math.sqrt(p.d ** 2 - p.x ** 2), msg: 'Rechne mit dem Radius, nicht mit dem ⌀.' },
      { ask: 2, v: projLaenge(p.d, p.al), msg: 'Das ist die verkürzte Länge aus SL. Die wahre Länge misst du in V entlang der Schräge: d : sin α.' },
    ].filter((f) => { const v = [projLaenge(p.d, p.al), breiteBei(p.d, p.x), langeAchse(p.d, p.al)][f.ask]; return Math.abs(f.v - v) > 0.03 * v; }),
    tipps: () => [
      'Jede Hilfsebene schneidet den Zylinder in einem Kreis und die Schräge in einer Linie. Wo sich beide treffen, liegen zwei Punkte der Ellipse.',
      'Lote den Punkt aus V in die Draufsicht. Die Sehne im Kreis ist die Breite b. Trage b in SL und in der Ansicht auf die Schnittebene ab.',
      'a) d : tan α, b) b = 2 · √(r² − x²), c) d : sin α',
    ],
    loesung: (p) => { const r = p.d / 2; return [
      `a) Höhe in SL = d : tan α = ${mm(p.d)} : tan ${p.al}° = <b>${mm(projLaenge(p.d, p.al))}</b>`,
      `b) b = 2 · √(r² − x²) = 2 · √((${mm(r)})² − (${mm(p.x)})²) = <b>${mm(breiteBei(p.d, p.x))}</b>`,
      `c) Wahre Länge = d : sin α = ${mm(p.d)} : sin ${p.al}° = <b>${mm(langeAchse(p.d, p.al))}</b>. Die Breite bleibt ${p.d} mm.`,
      'd) b kommt aus dem Kreis in der Draufsicht. Im Bild ist b dreimal blau: gleich gross in D, SL und in der Ansicht auf die Schnittebene.',
      'So machst du es mit weiteren Hilfsebenen. Dann verbindest du die Punkte zu einer glatten Ellipse, ohne Ecken.',
    ]; },
  }),

  task({
    id: 'dg4', karte: 'zylinderschnitt', stufe: 3, familie: 'fehler', knobel: true, src: `Kreativ · ${TD('S. 233')}`,
    title: 'Die Schablone passt nicht aufs Rohr',
    gen: erst({ d: 60, al: 34, o: reihen(1) }, () => ({ d: pick([40, 50, 60, 80]), al: pick([30, 32, 34, 42]), o: reihen(1) })),
    draw: (p) => schablone({ ...p, f: +projLaenge(p.d, p.al).toFixed(1) }),
    loesungsbild: (p) => schablone({ ...p, f: +projLaenge(p.d, p.al).toFixed(1) }, true),
    text: (p) => `Ein Rohr ⌀${p.d} ist unter <b>${p.al}°</b> zur Achse schräg gesägt. Lea schneidet dafür eine Deckplatte aus Karton: <b>${mm(projLaenge(p.d, p.al))} × ${p.d} mm</b>. Die Breite passt. In der Länge ist die Schablone zu kurz.`,
    asks: (p) => [
      wahl('a) Welchen Fehler hat Lea gemacht?', p.o[0], 'Sie hat die Länge aus der Draufsicht genommen.', [
        ['Sie hat den Radius statt den ⌀ genommen.', 'Dann wäre auch die Breite nur halb so gross.'],
        ['Sie hat die Breite und die Länge vertauscht.', 'Die Breite ist gleich dem ⌀ und stimmt.'],
        ['Sie hat den Winkel zur Stirnfläche gemessen.', `Dann wäre ihre Länge d : cos α = ${mm(p.d / Math.cos(p.al * Math.PI / 180))}. Prüfe d : tan α.`],
      ]),
      { k: 'b) Richtige Länge der Deckplatte', unit: 'mm', v: langeAchse(p.d, p.al), d: 1 },
      { k: 'c) Bei welchem Schnittwinkel zur Achse würde Leas Schablone passen?', unit: '°', v: Math.asin(Math.tan(p.al * Math.PI / 180)) * 180 / Math.PI, d: 1 },
    ],
    fehler: (p) => [
      { ask: 1, v: p.d / Math.cos(p.al * Math.PI / 180), msg: 'Mit cos rechnest du den Winkel zur Stirnfläche. Hier ist α der Winkel zur Achse: d : sin α.' },
      { ask: 2, v: p.al, msg: 'Bei diesem Winkel ist die Schablone ja zu kurz. Setze ihre Länge in sin α = d : l ein.' },
    ],
    tipps: () => ['Rechne nach, woher Leas Länge kommt. Probiere d : tan α und d : sin α.', 'In wahrer Grösse siehst du die Schnittfläche nur rechtwinklig von vorn. Ihre Länge ist die schräge Kante in V, also die Hypotenuse.', 'c) Stelle um: sin α = d : l. Setze für l die Länge von Leas Schablone ein.'],
    loesung: (p) => { const f = projLaenge(p.d, p.al), w = Math.asin(p.d / f) * 180 / Math.PI; return [
      `a) d : tan α = ${mm(p.d)} : tan ${p.al}° = ${mm(f)}. Das ist Leas Länge. So lang <b>erscheint</b> die Schnittfläche in der Draufsicht, sie ist dort verkürzt.`,
      `b) l = d : sin α = ${mm(p.d)} : sin ${p.al}° = <b>${mm(langeAchse(p.d, p.al))}</b>`,
      `c) sin α = d : l = ${mm(p.d)} : ${mm(f)} = ${fmt(p.d / +f.toFixed(1), 3)}. α = <b>${fmt(w, 1)}°</b>`,
      'Kontrolle: Je steiler die Ebene zur Achse steht, desto kürzer die Ellipse. Bei 90° ist sie ein Kreis.',
    ]; },
  }),
] as Task[]).map(mitBild);

export const FORMELN: Kapitel['formeln'] = [
  { name: 'Schnittfläche am Zylinder', f: 'rechtwinklig: Kreis · parallel: Rechteck · schräg: Ellipse', g: 'Lage der Schnittebene zur Zylinderachse' },
  { name: 'Ellipse in wahrer Grösse', f: 'l = d : sin α; Breite = d', g: 'α = Winkel zwischen Schnittebene und Achse · Ansicht rechtwinklig auf die Schnittebene' },
  { name: 'Ellipse in der Draufsicht', f: 'l_D = d : tan α; Breite = d', g: 'Achse waagrecht · bei α = 45° gilt l_D = d, man sieht einen Kreis' },
  { name: 'Breite auf der Hilfsebene', f: 'b = 2 · √(r² − x²)', g: 'x = Abstand von der Achse · b ist in Draufsicht, Seitenansicht und wahrer Grösse gleich' },
];

export const KARTEN: Kapitel['karten'] = [
  { id: 'zylinderschnitt', title: 'Zylinderschnitte', ziel: 'Du erkennst die Schnittfläche am Zylinder, konstruierst sie mit Hilfsebenen und findest die wahre Grösse.' },
];

export const BEGRIFFE: NonNullable<Kapitel['begriffe']> = [
  { wort: 'Hilfsebene', erkl: 'Gedachte Ebene durch den Körper. Mit ihr findet man einzelne Punkte einer Schnittkurve. Mehrere liegen meist parallel zueinander.', frage: 'Womit findest du einzelne Punkte einer Schnitt- oder Durchdringungskurve?', merk: 'Genug Punkte bestimmen, dann glatt verbinden.', falle: 'Zu wenige Punkte geben eine ungenaue Kurve.', bild: () => stutzenLoesung({ d: 50, al: 40, h: 25, x: 15 }) },
  { wort: 'Ellipse', erkl: 'Schnittfläche, wenn die Ebene schräg zur Zylinderachse liegt. Die Breite ist gleich dem ⌀.', frage: 'Welche Form hat die Schnittfläche, wenn du einen Zylinder schräg zur Achse schneidest?', merk: 'Je flacher der Winkel zur Achse, desto länger die Form.', bild: () => dreiSchnitte(['recht', 'parallel', 'schraeg'], true) },
  { wort: 'Kreis in der Draufsicht', erkl: 'So erscheint der Schrägschnitt am liegenden Zylinder bei 45°. In wahrer Grösse ist er trotzdem eine Ellipse.', frage: 'Was siehst du von oben, wenn ein liegender Zylinder unter 45° geschnitten ist?', bild: () => zapfenLoesung({ d: 40, l: 95, al: 45 }) },
  { wort: 'Kugelkreisverfahren', erkl: 'Eines von drei Verfahren, um Punkte einer Durchdringung zu finden. Die anderen: parallele Hilfsebenen und Pendelebenen.', frage: 'Wie heisst das dritte Verfahren neben den parallelen Hilfsebenen und den Pendelebenen?', merk: 'Am häufigsten nimmt man parallele Hilfsebenen.' },
];

export const ERKL: Kapitel['erkl'] = {
  lesen: [
    'Schwarz breit: sichtbare Kanten. Schwarz schmal: Masse und Mittellinien.',
    'Grau: Projektionslinien. Sie verbinden denselben Punkt in zwei Ansichten.',
    'Blau: Masszahlen, Buchstaben und die gesuchte Breite.',
    'Die Ansichten stehen nach Projektionsmethode 1. Alle Punkte sind gerechnet und fluchten genau.',
  ],
  alltag: 'Schneide eine Gurke gerade durch: Die Scheibe ist rund. Schneide sie schräg: Die Scheibe wird länglich, aber nicht breiter.',
  falle: 'Eine schräge Fläche erscheint in Draufsicht und Seitenansicht verkürzt. Die wahre Grösse siehst du nur rechtwinklig zur Fläche.',
  test: 'Punkt für Punkt arbeiten: Hilfsebene legen, Punkt in die anderen Ansichten loten, Punkte glatt verbinden.',
};
