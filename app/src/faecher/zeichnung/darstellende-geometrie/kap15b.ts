// TopDesign Kap. 15.6–15.9: Schnitte und Durchdringungen am Kegel, Kegelabwicklung.
// Formelzeichen nach Tabellenbuch Metall: h_s Mantelhöhe, α Winkel des Kreisausschnitts.
import { erst } from '../../../core/erst';
import { eq } from '../../../core/text';
import { task, type ErklEigen, type Kapitel, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { alsHtml } from '../../mathe/formelsatz';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  KURVE, durchdringung, kegelschnitte, rKegel, stumpf, trichter, xPunkt, yRohr, zuschnitt, type Kurve, type Schnitt, type Stumpf, type Stutzen,
} from './bilder15b';

const fo = (t: string) => eq(alsHtml(t));
const mm = (x: number, d = 1) => `${fmt(x, d)} mm`;
const gr = (x: number) => `${fmt(x, 1)}°`;

export const FORMELN: Kapitel['formeln'] = [
  { name: 'Schnitte am Kegel', f: 'rechtwinklig zur Achse: Kreis · schräg zur Achse: Ellipse · parallel zur Mantellinie: Parabel · parallel zur Achse: Hyperbel · durch die Spitze: Dreieck', g: 'Ellipse: Ebene flacher als die Mantellinie · Hyperbel: Ebene steiler als die Mantellinie, neben der Spitze' },
  { name: 'Kegelabwicklung', f: `${fo('α = [360° · r|h_s]')} &nbsp; ${fo('h_s = √[h² + r²]')}`, g: 'α = Winkel des Kreisausschnitts, r = Radius der Grundfläche, h_s = Mantelhöhe = Radius des Zuschnitts' },
  { name: 'Vom Zuschnitt zum Kegel', f: fo('r = [α · h_s|360°]'), g: 'Bogen des Zuschnitts = Umfang der Grundfläche' },
  { name: 'Abwicklung Kegelstumpf', f: `${fo('H = [h · D|D − d]')} &nbsp; ${fo('R_a = √[H² + ([D|2])²]')} &nbsp; ${fo('R_i = [R_a · d|D]')}`, g: 'H = Höhe bis zur gedachten Spitze S, R_a und R_i = Radien des Zuschnitts, α mit D : 2 und R_a' },
  { name: 'Durchdringung am Kegel', f: fo('x = √[r_K² − y²]'), g: 'Waagrechter Hilfsschnitt: Kegel = Kreis mit r_K, liegender Zylinder = Rechteck mit der halben Breite y' },
  { name: 'Durchdringung zweier Zylinder', f: 'gleicher ⌀: Gerade · ungleicher ⌀: Kurve', g: 'So erscheint die Durchdringungskurve in der Ansicht, wenn sich die Achsen rechtwinklig schneiden' },
];

export const KARTEN: Kapitel['karten'] = [
  { id: 'kegelschnitt', title: 'Kegel schneiden und durchdringen', ziel: 'Du erkennst Kreis, Ellipse, Parabel, Hyperbel und Dreieck an der Schnittlage und findest Durchdringungspunkte mit Hilfsschnitten.' },
  { id: 'kegelabwicklung', title: 'Kegel abwickeln', ziel: 'Du rechnest den Zuschnitt für Kegel und Kegelstumpf und schliesst vom Zuschnitt auf den Kegel.' },
];

const alle = (w: Schnitt[]) => kegelschnitte(w, 65, { loes: true });
export const BEGRIFFE: NonNullable<Kapitel['begriffe']> = [
  { wort: 'Parabel', erkl: 'Schnittkurve am Kegel, wenn die Ebene parallel zu einer Mantellinie liegt.', frage: 'Welche Kurve entsteht, wenn die Schnittebene am Kegel parallel zu einer Mantellinie liegt?', merk: 'Gleiche Neigung wie die Mantellinie.', falle: 'Mit der Hyperbel verwechseln. Dort ist die Ebene steiler.', bild: () => alle([{ art: 'ellipse', w: 35 }, { art: 'parabel', w: 65 }, { art: 'hyperbel', w: 90 }]) },
  { wort: 'Hyperbel', erkl: 'Schnittkurve am Kegel, wenn die Ebene parallel zur Achse liegt. Allgemein: wenn sie steiler ist als die Mantellinie und nicht durch die Spitze geht.', frage: 'Welche Kurve entsteht, wenn man einen Kegel parallel zur Achse schneidet, aber neben der Spitze?', bsp: 'Fase an einer Sechskantmutter: Die flachen Seiten schneiden den Kegel der Fase.' },
  { wort: 'Mantellinie', erkl: 'Gerade Linie auf dem Mantel. Beim Kegel läuft sie vom Rand der Grundfläche bis zur Spitze S.', frage: 'Wie heisst eine gerade Linie auf dem Kegel vom Rand bis zur Spitze?', merk: 'Beim geraden Kegel sind alle gleich lang: h_s.' },
  { wort: 'Mantellinien-Verfahren', erkl: 'Verfahren für die Abwicklung. Man trägt die wahren Längen vom Scheitelpunkt S aus ab. Alle Linien des Mantels müssen sich in S treffen.', frage: 'Mit welchem Verfahren wickelt man einen Kegel ab, dessen gerade Linien sich alle in S schneiden?' },
  { wort: 'Dreiecksverfahren', erkl: 'Verfahren für die Abwicklung von Übergangskörpern, z. B. von rund auf eckig. Der Mantel wird in Dreiecke geteilt. Jedes Dreieck zeichnet man in wahrer Grösse an das nächste.', frage: 'Mit welchem Verfahren wickelt man einen Übergang von rund auf eckig ab?', bsp: 'Lüftungskanal: Übergang vom Vierkantrohr auf ein Rundrohr.' },
];

/** Bild-Erklärung: Bild, dann jeder Lösungsschritt, am Schluss das Lösungsbild. ab = erster Schritt mit Lösungsbild. */
function mitBild<P>(t: Task<P>, ab: number): Task<P> {
  t.erklaerung = (p: P): ErklEigen => ({
    schritte: [
      { cap: 'Schau zuerst das Bild an. Was ist gegeben? Was ist gesucht?', bild: () => t.draw!(p) },
      ...t.loesung(p).map((cap, i) => ({ cap, bild: () => (i >= ab ? t.loesungsbild!(p) : t.draw!(p)) })),
    ],
  });
  return t;
}

// ================================================================= dg12 Kurve wählen
interface P12 { basis: number; cs: Schnitt[]; o: number[][] }
const ARTEN: Kurve[] = ['kreis', 'ellipse', 'parabel', 'hyperbel', 'dreieck'];
const winkel = (art: Kurve, basis: number, steil: boolean) =>
  ({ kreis: 0, ellipse: basis === 65 ? 35 : 30, parabel: basis, hyperbel: steil ? 90 : 78, dreieck: 78 })[art];
/** Warum ist es diese Kurve? */
function grund(c: Schnitt, basis: number): string {
  if (c.art === 'kreis') return 'Die Ebene liegt parallel zur Grundfläche, also rechtwinklig zur Achse. Das gibt einen Kreis.';
  if (c.art === 'ellipse') return `Die Ebene liegt schräg und ist mit ${c.w}° flacher als die Mantellinie (${basis}°). Sie schneidet beide Seiten des Kegels. Das gibt eine Ellipse.`;
  if (c.art === 'parabel') return `Die Ebene hat ${c.w}°, genau wie die Mantellinie. Sie liegt parallel zur linken Mantellinie. Das gibt eine Parabel.`;
  if (c.art === 'dreieck') return 'Die Ebene geht durch die Spitze. Sie schneidet den Mantel in zwei geraden Linien. Das gibt ein Dreieck.';
  return c.w === 90 ? 'Die Ebene liegt parallel zur Achse, aber neben der Spitze. Das gibt eine Hyperbel.'
    : `Die Ebene ist mit ${c.w}° steiler als die Mantellinie (${basis}°) und geht neben der Spitze durch. Das gibt eine Hyperbel.`;
}
const NICHT: Record<Kurve, string> = {
  kreis: 'Ein Kreis entsteht nur, wenn die Ebene rechtwinklig zur Achse liegt (0°).',
  ellipse: 'Für eine Ellipse muss die Ebene schräg liegen und flacher sein als die Mantellinie.',
  parabel: 'Für eine Parabel muss die Ebene genau gleich geneigt sein wie die Mantellinie.',
  hyperbel: 'Für eine Hyperbel muss die Ebene steiler sein als die Mantellinie und neben der Spitze durchgehen.',
  dreieck: 'Ein Dreieck entsteht nur, wenn die Ebene genau durch die Spitze geht.',
};
const dg12 = mitBild(task<P12>({
  id: 'dg12', karte: 'kegelschnitt', stufe: 1, familie: 'bild', src: 'nach TopDesign S. 254 (eigene Zeichnung)',
  title: 'Kegel geschnitten: welche Kurve?',
  gen: erst({ basis: 65, cs: [{ art: 'ellipse', w: 35 }, { art: 'hyperbel', w: 90 }, { art: 'parabel', w: 65 }], o: [mische(5), mische(5), mische(5)] }, () => {
    const basis = pick([60, 65]), steil = pick([true, false]);
    return { basis, cs: mische(5).slice(0, 3).map((i) => ({ art: ARTEN[i], w: winkel(ARTEN[i], basis, steil) })), o: [mische(5), mische(5), mische(5)] };
  }),
  draw: (p) => kegelschnitte(p.cs, p.basis),
  text: (p) => `Drei gleiche Kegel werden je durch eine Ebene geschnitten (blaue Strich-Punktlinie). Alle Winkel sind zur Grundfläche gemessen. Die Mantellinie hat ${p.basis}°. Welche Form hat die Schnittfläche, wenn du rechtwinklig auf sie schaust?`,
  asks: (p) => p.cs.map((c, i) => wahl(`Kegel ${'ABC'[i]}`, p.o[i], KURVE[c.art], ARTEN.filter((a) => a !== c.art).map((a) => [KURVE[a], NICHT[a]] as [string, string]))),
  tipps: () => ['Geht die Ebene durch die Spitze? Dann sind die Schnittlinien gerade.', 'Sonst vergleichst du zwei Winkel: Ebene und Mantellinie.', 'Ebene flacher: Ellipse. Gleich steil: Parabel. Steiler: Hyperbel.'],
  loesung: (p) => [
    ...p.cs.map((c, i) => `${'ABC'[i]}: ${grund(c, p.basis)}`),
    'Im Lösungsbild liegt unter jedem Kegel die wahre Schnittfläche. Parabel und Hyperbel sehen ähnlich aus. Entscheide darum immer mit den Winkeln.',
  ],
  loesungsbild: (p) => kegelschnitte(p.cs, p.basis, { loes: true }),
}), 3);

// ================================================================= dg13 Trichter abwickeln
const dg13 = mitBild(task<Stumpf>({
  id: 'dg13', karte: 'kegelabwicklung', stufe: 2, familie: 'rechnen', src: 'nach TopDesign S. 262–263 (eigene Aufgabe)',
  title: 'Zuschnitt für eine Abzugshaube',
  gen: erst({ D: 300, d: 120, h: 120 }, () => pick<Stumpf>([
    { D: 300, d: 120, h: 120 }, { D: 200, d: 50, h: 180 }, { D: 160, d: 48, h: 105 }, { D: 140, d: 35, h: 180 }, { D: 240, d: 80, h: 200 }, { D: 180, d: 60, h: 80 },
  ])),
  draw: (p) => trichter(p, { Ra: 'R_a = ?', Ri: 'R_i = ?', a: 'α = ?' }),
  text: (p) => `Eine Abzugshaube aus Blech ist ein Kegelstumpf: unten ⌀${p.D} mm, oben ⌀${p.d} mm, ${p.h} mm hoch. Der Mantel wird aus einem flachen Blech gerollt. Die Blechdicke lässt du weg. Wie gross sind die Masse des Zuschnitts?`,
  asks: (p) => { const q = stumpf(p); return [{ k: 'a) Aussenradius R_a', unit: 'mm', v: q.Ra, d: 1 }, { k: 'b) Innenradius R_i', unit: 'mm', v: q.Ri, d: 1 }, { k: 'c) Winkel α', unit: '°', v: q.a, d: 1 }]; },
  fehler: (p) => {
    const q = stumpf(p), s = Math.hypot(p.h, (p.D - p.d) / 2);
    return [
      { ask: 0, v: s, msg: 'Das ist nur die Schräge des Blechs. R_a geht von der gedachten Spitze S bis zum unteren Rand.' },
      { ask: 0, v: q.H, msg: 'Das ist die senkrechte Höhe bis S. R_a ist die schräge Länge.' },
      { ask: 1, v: p.d / 2, msg: 'Das ist der Radius der oberen Öffnung. R_i misst man schräg, von S bis zum oberen Rand.' },
      { ask: 2, v: 2 * q.a, msg: 'Du hast D statt D : 2 eingesetzt.' },
      { ask: 2, v: 360 - q.a, msg: 'Das ist der Winkel der Lücke. Gesucht ist der Winkel des Blechs.' },
    ].filter((f) => Math.abs(f.v - [q.Ra, q.Ri, q.a][f.ask]) > 0.03 * [q.Ra, q.Ri, q.a][f.ask]);
  },
  tipps: () => ['Verlängere die schrägen Kanten bis zur Spitze S. Dann hast du einen ganzen Kegel.', 'Die Höhe H bis S findest du mit dem Verhältnis: H zu h wie D zu D − d.', 'Der äussere Bogen des Zuschnitts ist so lang wie der Umfang mit D.'],
  loesung: (p) => {
    const q = stumpf(p);
    return [
      `Höhe bis zur Spitze S: ${fo('H = [h · D|D − d]')} = ${mm(p.h)} · ${mm(p.D)} : (${mm(p.D)} − ${mm(p.d)}) = ${mm(q.H)}`,
      `a) ${fo('R_a = √[H² + ([D|2])²]')} = √((${mm(q.H)})² + (${mm(p.D / 2)})²) = <b>${mm(q.Ra)}</b>`,
      `b) ${fo('R_i = [R_a · d|D]')} = ${mm(q.Ra)} · ${mm(p.d)} : ${mm(p.D)} = <b>${mm(q.Ri)}</b>`,
      `c) ${fo('α = [360° · D|2 · R_a]')} = 360° · ${mm(p.D)} : (2 · ${mm(q.Ra)}) = <b>${gr(q.a)}</b>`,
      `Kontrolle: Der äussere Bogen ist 2 · π · R_a · α : 360° = ${mm((2 * Math.PI * q.Ra * q.a) / 360)}. Der Umfang unten ist π · ${mm(p.D)} = ${mm(Math.PI * p.D)}. Das stimmt überein.`,
    ];
  },
  loesungsbild: (p) => { const q = stumpf(p); return trichter(p, { Ra: `R_a = ${fmt(q.Ra, 1)}`, Ri: `R_i = ${fmt(q.Ri, 1)}`, a: gr(q.a) }, 'Zuschnitt mit Massen'); },
}), 4);

// ================================================================= dg14 Fehler finden, umgekehrt rechnen
interface K14 { d: number; h: number; hs: number }
interface P14 { k: K14; f: 'h' | 'd'; o: number[] }
const q14 = (p: P14) => {
  const a = (360 * p.k.d) / 2 / p.k.hs, af = p.f === 'h' ? (360 * p.k.d) / 2 / p.k.h : (360 * p.k.d) / p.k.hs;
  return { a, af, df: (2 * af * p.k.hs) / 360 };
};
const K14_H: K14[] = [{ d: 120, h: 80, hs: 100 }, { d: 90, h: 60, hs: 75 }, { d: 180, h: 120, hs: 150 }, { d: 160, h: 150, hs: 170 }];
const K14_D: K14[] = [{ d: 100, h: 120, hs: 130 }, { d: 70, h: 120, hs: 125 }, { d: 96, h: 140, hs: 148 }];
const dg14 = mitBild(task<P14>({
  id: 'dg14', karte: 'kegelabwicklung', stufe: 2, familie: 'fehler', src: 'nach TopDesign S. 262 (eigene Aufgabe)',
  title: 'Der Kegel wird zu weit',
  gen: erst({ k: K14_H[0], f: 'h', o: mische(4) }, () => { const f = pick(['h', 'd'] as const); return { f, k: pick(f === 'h' ? K14_H : K14_D), o: mische(4) }; }),
  draw: (p) => zuschnitt(p.k, q14(p).a, q14(p).af),
  text: (p) => `Nino soll einen spitzen Kegel aus Blech biegen: ⌀${p.k.d} mm, ${p.k.h} mm hoch. Er rechnet:<br>`
    + `1) h_s = √((${p.k.h} mm)² + (${p.k.d / 2} mm)²) = ${p.k.hs} mm<br>`
    + `2) α = 360° · ${p.f === 'h' ? `${p.k.d / 2} mm : ${p.k.h} mm` : `${p.k.d} mm : ${p.k.hs} mm`} = ${gr(q14(p).af)}<br>`
    + 'Rechts ist sein Zuschnitt. Der fertige Kegel wird unten zu weit.',
  asks: (p) => [
    wahl('a) Was ist falsch?', p.o, p.f === 'h' ? 'Zeile 2: h statt h_s eingesetzt' : 'Zeile 2: d statt r eingesetzt', [
      [p.f === 'h' ? 'Zeile 2: r statt d eingesetzt' : 'Zeile 2: h_s statt h eingesetzt', p.f === 'h' ? 'Mit 360° gehört der Radius r in die Formel. Das ist richtig.' : 'h_s gehört in die Formel. Es ist der Radius des Zuschnitts.'],
      ['Zeile 1: d statt r eingesetzt', `Nino hat ${p.k.d / 2} mm eingesetzt. Das ist der Radius. Zeile 1 stimmt.`],
      ['Zeile 1: minus statt plus nötig', 'h_s ist die längste Seite im rechtwinkligen Dreieck. Plus ist richtig.'],
    ]),
    { k: 'b) richtiger Winkel α', unit: '°', v: q14(p).a, d: 1 },
    { k: 'c) ⌀ von Ninos Kegel', unit: 'mm', v: q14(p).df, d: 1 },
  ],
  fehler: (p) => [
    { ask: 1, v: 360 - q14(p).af, msg: 'Das ist die Lücke in Ninos Zuschnitt. Rechne α neu mit r und h_s.' },
    { ask: 1, v: q14(p).af, msg: 'Das ist Ninos falscher Winkel.' },
    { ask: 2, v: q14(p).df / 2, msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
    { ask: 2, v: p.k.d, msg: 'So gross sollte er werden. Rechne mit Ninos Winkel zurück.' },
  ].filter((f) => { const v = f.ask === 1 ? q14(p).a : q14(p).df; return Math.abs(f.v - v) > 0.03 * v; }),
  tipps: () => ['Der Radius des Zuschnitts ist die Mantelhöhe h_s.', 'Der Bogen des Zuschnitts wird zum Umfang der Grundfläche: h_s · α = r · 360°.', 'Für c) nimmst du Ninos Winkel und löst nach r auf. Dann mal 2.'],
  loesung: (p) => {
    const q = q14(p), k = p.k;
    return [
      p.f === 'h' ? 'a) Zeile 2 ist falsch. Nino teilt durch die Höhe h. Der Zuschnitt hat aber den Radius h_s.' : 'a) Zeile 2 ist falsch. Nino setzt den Durchmesser d ein. Mit 360° gehört der Radius r in die Formel.',
      `b) ${fo('α = [360° · r|h_s]')} = 360° · ${mm(k.d / 2)} : ${mm(k.hs)} = <b>${gr(q.a)}</b>`,
      `c) umgekehrt: ${fo('r = [α · h_s|360°]')} = ${gr(q.af)} · ${mm(k.hs)} : 360° = ${mm(q.df / 2)}`,
      `${fo('d = 2 · r')} = 2 · ${mm(q.df / 2)} = <b>${mm(q.df)}</b>. Der Kegel wird ${mm(q.df - k.d)} zu weit und dafür zu flach.`,
      `Im Lösungsbild ist der richtige Zuschnitt blau. Der violette Teil von ${gr(q.af - q.a)} muss weg.`,
    ];
  },
  loesungsbild: (p) => zuschnitt(p.k, q14(p).a, q14(p).af, true),
}), 4);

// ================================================================= dg15 Durchdringung skizzieren
interface P15 { t: Stutzen; o: number[] }
const T15: Stutzen[] = [
  { D: 150, d: 30, h: 120, zc: 65, a: 25, dz: 15 }, { D: 180, d: 60, h: 120, zc: 70, a: 25, dz: -15 },
  { D: 160, d: 40, h: 150, zc: 80, a: 20, dz: 12 }, { D: 150, d: 30, h: 120, zc: 66, a: 25, dz: -15 },
];
const dg15 = mitBild(task<P15>({
  id: 'dg15', karte: 'kegelschnitt', stufe: 3, familie: 'kette', knobel: true, src: 'nach TopDesign S. 259–260 (eigene Zeichnung)',
  title: 'Rohr trifft Trichter: Kurve skizzieren',
  gen: erst({ t: T15[0], o: mische(4) }, () => ({ t: pick(T15), o: mische(4) })),
  draw: (p) => durchdringung(p.t),
  text: ({ t }) => `Ein Rohrstutzen ⌀${2 * t.a} mm trifft waagrecht auf einen Auslauftrichter. Links ist die Vorderansicht, rechts die Seitenansicht von links. Die blaue Linie ist ein waagrechter Hilfsschnitt, ${t.zc + t.dz} mm über dem unteren Rand.<br>`
    + '<b>Skizziere</b> die Durchdringungskurve beim «?» in der Vorderansicht. Rechne dazu den Punkt auf dem Hilfsschnitt. Alle Masse gelten aussen. Vergleiche am Schluss mit dem Lösungsbild.',
  asks: ({ t, o }) => {
    const z = t.zc + t.dz;
    return [
      wahl('a) Was schneidet der Hilfsschnitt aus?', o, 'Trichter: Kreis, Rohr: Rechteck', [
        ['Trichter: Kreis, Rohr: Ellipse', 'Eine Ellipse gäbe es bei einem schrägen Schnitt durch das Rohr. Hier liegt der Schnitt parallel zur Rohrachse.'],
        ['Trichter: Ellipse, Rohr: Kreis', 'Der Schnitt liegt rechtwinklig zur Trichterachse und parallel zur Rohrachse. Es ist gerade umgekehrt.'],
        ['Trichter: Dreieck, Rohr: Rechteck', 'Ein Dreieck gäbe es nur bei einem Schnitt durch die Kegelspitze.'],
      ]),
      { k: 'b) Radius r_K im Trichter', unit: 'mm', v: rKegel(t, z), d: 1 },
      { k: 'c) halbe Breite y im Rohr', unit: 'mm', v: yRohr(t, z), d: 1 },
      { k: 'd) Abstand x des Punkts von der Trichterachse', unit: 'mm', v: xPunkt(t, z), d: 1 },
    ];
  },
  fehler: ({ t }) => {
    const z = t.zc + t.dz, r = rKegel(t, z), y = yRohr(t, z), x = xPunkt(t, z);
    return [
      { ask: 1, v: 2 * r, msg: 'Das ist der Durchmesser. Gesucht ist der Radius.' },
      { ask: 1, v: r - t.d / 2, msg: `Der Trichter ist unten schon ⌀${t.d} mm gross. Dieser Radius kommt dazu.` },
      { ask: 2, v: 2 * y, msg: 'Das ist die ganze Breite des Rechtecks. Gesucht ist die halbe Breite.' },
      { ask: 2, v: t.a, msg: 'So breit ist das Rohr nur auf der Höhe der Rohrachse.' },
      { ask: 3, v: r - y, msg: 'Nicht einfach abziehen. r_K, x und y bilden ein rechtwinkliges Dreieck.' },
      { ask: 3, v: Math.hypot(r, y), msg: 'r_K ist die Hypotenuse. Für x rechnest du minus.' },
    ].filter((f) => { const v = [0, r, y, x][f.ask]; return Math.abs(f.v - v) > 0.03 * v; });
  },
  tipps: () => [
    'Punkt 1 (ganz oben) und Punkt 5 (ganz unten) kennst du schon: Dort trifft die Rohrkante auf die Trichterkante.',
    'Stell dir den Hilfsschnitt von oben vor: ein Kreis und ein Rechteck. Wo sie sich schneiden, liegt der Punkt.',
    'r_K wächst gleichmässig mit der Höhe. Für y und x hilft zweimal der Pythagoras.',
  ],
  loesung: ({ t }) => {
    const z = t.zc + t.dz, r = rKegel(t, z), y = yRohr(t, z), x = xPunkt(t, z), r3 = rKegel(t, t.zc), dz = Math.abs(t.dz);
    return [
      'a) Der Schnitt liegt rechtwinklig zur Trichterachse: Kreis. Er liegt parallel zur Rohrachse: Rechteck.',
      `b) ${fo('r_K = [d|2] + [D − d|2] · [z|h]')} = ${mm(t.d / 2)} + ${mm((t.D - t.d) / 2)} · ${mm(z)} : ${mm(t.h)} = <b>${mm(r)}</b>`,
      `c) Der Schnitt liegt e = ${mm(dz)} ${t.dz > 0 ? 'über' : 'unter'} der Rohrachse, r_R = ${mm(t.a)}: ${fo('y = √[r_R² − e²]')} = √((${mm(t.a)})² − (${mm(dz)})²) = <b>${mm(y)}</b>`,
      `d) ${fo('x = √[r_K² − y²]')} = √((${mm(r)})² − (${mm(y)})²) = <b>${mm(x)}</b>`,
      `Weitere Punkte gleich: Auf der Rohrachse (Punkt 3) ist r_K = ${mm(r3)} und y = ${mm(t.a)}, also x = ${mm(xPunkt(t, t.zc))}. Punkt ${t.dz > 0 ? 4 : 2} liegt ${mm(dz)} auf der anderen Seite der Rohrachse: x = ${mm(xPunkt(t, t.zc - t.dz))}.`,
      'Verbinde die Punkte 1 bis 5 mit einer runden Linie. Die Kurve liegt näher bei der Achse als die Trichterkante. Mehr Hilfsschnitte machen sie genauer.',
    ];
  },
  loesungsbild: (p) => durchdringung(p.t, { loes: true }),
}), 3);

export const AUFGABEN: Kapitel['aufgaben'] = [dg12, dg13, dg14, dg15];
