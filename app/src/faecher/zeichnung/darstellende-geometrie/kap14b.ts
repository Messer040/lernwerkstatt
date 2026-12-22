// TopDesign Kap. 14.3–14.4: Formeln, Karten, Begriffe und Aufgaben.
// Durchdringungen am Zylinder (S. 235–236) und Abwicklungen (S. 237–239). Eigene Motive und Werte.
import { task, type Kapitel } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { W, ord } from '../../maschinen/hilfe';
import { bruch, wurzel } from '../../mathe/formelsatz';
import { gg, nurKlar } from '../../mathe/qn';
import { KANTEN, blech, einzug, mantel, stutzen, zapfen, type Kante } from './bilder14b';

const PI = Math.PI;
const KARTE = 'zylinder-mantel';
const rad = (g: number) => (g * PI) / 180;
const mm = (v: number, d = 1) => `${fmt(v, Number.isInteger(v) ? 0 : d)} mm`;
const b = (s: string) => `<b>${s}</b>`;
const rund1 = (v: number) => Math.round(v * 10) / 10;

export const FORMELN: Kapitel['formeln'] = [
  { name: 'Länge der Abwicklung', f: 'L = π · d', g: 'Mantel eines Rohrs flach ausgelegt · d = Durchmesser · dünnes Blech, Blechdicke weggelassen' },
  { name: 'Abstand der Mantellinien', f: `b = ${bruch('π · d', '12')}`, g: 'bei 12 Teilen · b = Bogenlänge aus der Draufsicht, nicht der Abstand aus der Vorderansicht' },
  { name: 'Mantellinie am schrägen Schnitt', f: `h_n = h_0 + ${bruch('r · (1 − cos φ)', 'tan α')}`, g: 'h_0 = kürzeste Linie (Naht) · r = d : 2 · φ = n · 30° ab der Naht · α = Winkel zwischen Schnitt und Achse' },
  { name: 'Durchdringungskante: grösster Einzug', f: `e = R − ${wurzel('R² − r²')}`, g: 'Achsen kreuzen sich rechtwinklig · R = grosser, r = kleiner Radius · bei r = R wird e = R' },
];

export const KARTEN: Kapitel['karten'] = [
  { id: KARTE, title: 'Zylinder: Durchdringung und Abwicklung', ziel: 'Du findest die Durchdringungskante mit Hilfsebenen und zeichnest die Abwicklung eines Rohrs mit Mantellinien.' },
];

export const BEGRIFFE: NonNullable<Kapitel['begriffe']> = [
  { wort: 'Durchdringungskante', erkl: 'Die Linie, in der sich die Oberflächen von zwei Körpern treffen, z. B. Querzapfen und Bolzen.', frage: 'Wie heisst die Linie, in der sich die Oberflächen von zwei Körpern treffen?', merk: 'Kleiner Zylinder in grossem Zylinder: Die Kurve wölbt sich zur Achse des grossen.', bild: () => zapfen(80, 50, { loesung: true }) },
  { wort: 'Hilfsebene', erkl: 'Gedachte Ebene, die beide Körper schneidet. Sie liefert Punkte, die auf beiden Körpern liegen.', frage: 'Welche gedachte Fläche legt man durch zwei Körper, um gemeinsame Punkte zu finden?' },
  { wort: 'Mantellinie', erkl: 'Gerade Linie auf dem Zylindermantel, parallel zur Achse. In der Abwicklung behält sie ihre wahre Länge.', frage: 'Wie heisst eine gerade Linie auf dem Zylinder, die parallel zur Achse liegt?', falle: 'In der Vorderansicht liegen die Linien am Rand eng. In der Abwicklung haben alle den gleichen Abstand b.' },
  { wort: 'Abwicklung', erkl: 'Der Mantel eines Körpers, flach in eine Ebene ausgelegt. Beim Rohr ist sie π · d lang.', frage: 'Wie heisst die flach ausgelegte Mantelfläche eines Körpers?', bsp: 'Blech für ein Rohr: zuerst flach zuschneiden, dann walzen und schweissen.', bild: () => stutzen({ d: 100, h0: 50, alpha: 45 }, { n: 2 }) },
];

// ================================================================= dg5 Durchdringung
const WARUM: Record<Kante, string> = {
  kurve: 'Ein Bogen entsteht, wenn der Zapfen dünner ist als der Bolzen. Hier sind beide Durchmesser gleich.',
  gegen: 'Der Bogen geht in die falsche Richtung. Oben und unten trifft der Zapfen die äusserste Mantellinie. In der Mitte liegt der Bolzen weiter hinten, nicht weiter vorne.',
  gerade: 'Gerade wäre die Kante nur an einer ebenen Fläche. Der Bolzen ist aber rund.',
  spitz: 'Zwei gerade Linien bis zur Achse gibt es nur bei gleichen Durchmessern.',
};
interface P5 { D: number; d: number; o: Kante[] }
const e5 = (p: P5) => einzug(p.D / 2, p.d / 2);
const recht5 = (p: P5): Kante => (p.d === p.D ? 'spitz' : 'kurve');
const dg5 = task<P5>({
  id: 'dg5', karte: KARTE, stufe: 2, familie: 'bild', title: 'Bolzen mit Querzapfen: Welche Kante stimmt?', src: 'nach TopDesign 14.3, S. 235',
  gen: erst({ D: 80, d: 60, o: ['gerade', 'gegen', 'kurve', 'spitz'] }, () => {
    const D = pick([60, 80, 100, 120]);
    return { D, d: pick([D, Math.round(D * 0.07) * 10, Math.round(D * 0.08) * 10]), o: mischen(KANTEN) };
  }),
  draw: (p) => zapfen(p.D, p.d, { auswahl: p.o }),
  text: (p) => `Ein stehender Bolzen hat links einen runden Querzapfen. Beide sind aus Vollmaterial, die Achsen kreuzen sich rechtwinklig. In der Vorderansicht fehlt beim «?» die Durchdringungskante.<br>${gg(`D = ${mm(p.D)}, d = ${mm(p.d)}`, 'a) richtige Kante (A–D), b) Einzug e in mm')}<br>e = grösster Abstand der Kante von der linken Mantellinie des Bolzens, waagrecht gemessen.`,
  asks: (p) => [
    { kind: 'choice', k: 'a) Welche Vorderansicht stimmt?', opts: ['A', 'B', 'C', 'D'], a: p.o.indexOf(recht5(p)), why: p.o.map((k) => (k === recht5(p) ? undefined : WARUM[k])) },
    { k: 'b) e', unit: 'mm', v: e5(p), d: 1 },
  ],
  fehler: (p) => {
    const R = p.D / 2, r = p.d / 2;
    return nurKlar([
      { ask: 1, v: R - r, msg: 'Du hast nur die Radien abgezogen. Du brauchst das rechtwinklige Dreieck in der Draufsicht: R ist schräg, r ist eine Kathete.' },
      { ask: 1, v: Math.sqrt(R * R - r * r), msg: 'Das ist der Abstand der Kante von der Achse. Gesucht ist der Rest bis zur Mantellinie: R minus diesen Wert.' },
      { ask: 1, v: p.D - Math.sqrt(p.D ** 2 - p.d ** 2), msg: 'Du hast mit den Durchmessern gerechnet. Im Dreieck stehen die Radien.' },
    ], [0, e5(p)]);
  },
  tipps: (p) => [
    'Schau in die Draufsicht: Wo trifft der Zapfen den Kreis? Vorne und hinten weiter rechts als in der Mitte.',
    'Lege eine waagrechte Hilfsebene durch die Zapfenachse. Dort ist der Zapfen am breitesten.',
    `In der Draufsicht: rechtwinkliges Dreieck mit R = ${mm(p.D / 2)} (schräg) und r = ${mm(p.d / 2)}. Die dritte Seite ist der Abstand der Kante von der Achse.`,
  ],
  loesung: (p) => {
    const R = p.D / 2, r = p.d / 2, x = Math.sqrt(R * R - r * r);
    return [
      `a) Richtig ist ${b('ABCD'[p.o.indexOf(recht5(p))])}. ${p.d === p.D ? 'Gleiche Durchmesser: Die Kante erscheint als zwei gerade Linien, die sich auf der Achse treffen.' : 'Oben und unten beginnt die Kante an der Mantellinie. In der Mitte wölbt sie sich zur Achse des Bolzens.'}`,
      'So findest du einen Punkt: 1 = Hilfsebene schneidet den Zapfenkreis (Seitenansicht). 2 = über die 45°-Linie zum Bolzenkreis (Draufsicht). 3 = senkrecht hinauf und waagrecht hinüber (Vorderansicht).',
      eq(`e = R − ${wurzel('R² − r²')}`),
      `b) ${eq(`e = ${mm(R)} − ${wurzel(`(${mm(R)})² − (${mm(r)})²`)} = ${mm(R)} − ${mm(x)} = ${b(mm(e5(p)))}`)}`,
    ];
  },
  loesungsbild: (p) => zapfen(p.D, p.d, { loesung: true, e: `e = ${fmt(e5(p), Number.isInteger(e5(p)) ? 0 : 1)}` }),
});

// ================================================================= dg6 Abwicklung zurückrechnen
interface P6 { L: number; h0: number; h6: number; n: number }
const z6 = (p: P6) => { const d = p.L / PI, alpha = (Math.atan(d / (p.h6 - p.h0)) * 180) / PI; return { d, alpha, h: mantel(d, p.h0, alpha, p.n) }; };
const dg6 = task<P6>({
  id: 'dg6', karte: KARTE, stufe: 2, familie: 'umgekehrt', title: 'Vom Blech zurück zum Rohr', src: 'nach TopDesign 14.4, S. 237 (umgekehrt)',
  gen: erst({ L: 314.2, h0: 60, h6: 160, n: 2 }, () => {
    const d = rng(80, 160, 10), h0 = rng(40, 80, 5);
    return { L: rund1(PI * d), h0, h6: h0 + Math.round(d / Math.tan(rad(pick([35, 40, 45, 50, 55, 60])))), n: pick([1, 2, 4, 5]) };
  }),
  draw: (p) => blech({ d: z6(p).d, h0: p.h0, alpha: z6(p).alpha }, { L: fmt(p.L, 1), min: fmt(p.h0), max: fmt(p.h6) }, p.n),
  text: (p) => `Im Lager liegt dieses Blech. Es ist die Abwicklung für einen Ansaugstutzen: ein Rohrstück mit einem ebenen, schrägen Schnitt. Es hat 12 Teile, die Naht liegt bei 0 und 12. Die Blechdicke lässt du weg.<br>${gg('Masse im Bild (mm)', `a) Rohrdurchmesser d, b) Winkel α zwischen Schnitt und Rohrachse, c) Länge h_${p.n} der Mantellinie ${p.n}`)}`,
  asks: (p) => { const z = z6(p); return [
    { k: 'a) d', unit: 'mm', v: z.d, d: 1 },
    { k: 'b) α', unit: '°', v: z.alpha, d: 1 },
    { k: `c) h_${p.n}`, unit: 'mm', v: z.h, d: 1, tol: 0.02 },
  ]; },
  fehler: (p) => { const z = z6(p); return nurKlar([
    { ask: 0, v: p.L / PI / 2, msg: 'Das ist der Radius. Gesucht ist der Durchmesser.' },
    { ask: 0, v: p.L / 12, msg: 'Das ist der Abstand b von zwei Mantellinien.' },
    { ask: 1, v: 90 - z.alpha, msg: 'Das ist der Winkel zur Waagrechten. Gesucht ist der Winkel zur Rohrachse.' },
    { ask: 1, v: (Math.atan(z.d / p.h6) * 180) / PI, msg: 'Zieh zuerst die kürzeste Linie ab. Das Dreieck beginnt erst dort, wo der Schnitt beginnt.' },
    { ask: 2, v: p.h0 + ((p.h6 - p.h0) * p.n) / 6, msg: 'So würde der Rand gerade steigen. Er ist aber eine Kurve: Nimm den Abstand aus der Vorderansicht, r · (1 − cos φ).' },
  ], [z.d, z.alpha, z.h], 0.02); },
  tipps: (p) => [
    'Rolle das Blech in Gedanken zusammen. Die Länge L wird zum Umfang.',
    'In der Vorderansicht entsteht ein rechtwinkliges Dreieck: waagrecht d, senkrecht der Unterschied zwischen längster und kürzester Linie.',
    `Linie ${p.n} liegt ${p.n} · 30° = ${p.n * 30}° neben der Naht. In der Vorderansicht ist sie r · (1 − cos φ) von der Naht entfernt.`,
  ],
  loesung: (p) => { const z = z6(p), r = z.d / 2, w = r * (1 - Math.cos(rad(30 * p.n))); return [
    eq(`d = ${bruch('L', 'π')}`),
    `a) ${eq(`d = ${bruch(mm(p.L), 'π')} = ${b(mm(z.d))}`)}`,
    `b) ${eq(`tan α = ${bruch('d', 'h_6 − h_0')} = ${bruch(mm(z.d), `${mm(p.h6)} − ${mm(p.h0)}`)} = ${fmt(z.d / (p.h6 - p.h0), 3)}`)} also ${b(`α = ${fmt(z.alpha, 1)}°`)}`,
    `c) Abstand von der Naht in der Vorderansicht: ${eq(`x = r · (1 − cos φ) = ${mm(r)} · (1 − cos ${p.n * 30}°) = ${mm(w)}`)}`,
    eq(`h_${p.n} = h_0 + ${bruch('x', 'tan α')} = ${mm(p.h0)} + ${bruch(mm(w), fmt(z.d / (p.h6 - p.h0), 3))} = ${b(mm(z.h))}`),
    'Kontrolle im Bild: Die Linie hat in der Vorderansicht und in der Abwicklung die gleiche Höhe.',
  ]; },
  loesungsbild: (p) => stutzen({ d: z6(p).d, h0: p.h0, alpha: z6(p).alpha }, { n: p.n, h0: fmt(p.h0), hn: `h_${p.n}` }),
});

// ================================================================= dg7 Selbst skizzieren
/** Falsche Vorgehen eines Kollegen: [Aussage, richtige Korrektur, Grund wenn es nicht passt]. */
export const KOLLEGE: [string, string, string][] = [
  ['Ich übernehme die Abstände der Mantellinien aus der Vorderansicht.', 'Er muss die Bogenlänge b nehmen.', 'Vom Abstand b spricht er nicht. Lies seinen Satz nochmals.'],
  ['Ich beginne links aussen mit der längsten Mantellinie.', 'Er muss bei der Naht beginnen.', 'Vom Anfang am linken Rand spricht er nicht. Lies seinen Satz nochmals.'],
  ['Ich messe nur die Linien 0 und 3 und verbinde sie gerade.', 'Er muss auch 1 und 2 übertragen.', 'Von Punkten zwischen 0 und 3 spricht er nicht. Lies seinen Satz nochmals.'],
];
interface P7 { d: number; h0: number; alpha: number; n: number; k: number; o: number[] }
const z7 = (p: P7) => ({ L: PI * p.d, b: (PI * p.d) / 12, h3: mantel(p.d, p.h0, p.alpha, 3, 'knick'), h: mantel(p.d, p.h0, p.alpha, p.n, 'knick') });
const dg7 = task<P7>({
  id: 'dg7', karte: KARTE, stufe: 3, familie: 'kette', knobel: true, title: 'Auswurfrohr mit Knick: Abwicklung skizzieren', src: 'nach TopDesign 14.4, S. 238',
  gen: erst({ d: 120, h0: 60, alpha: 45, n: 2, k: 0, o: [1, 0, 2] }, () => ({ d: rng(80, 160, 10), h0: rng(40, 80, 5), alpha: pick([30, 40, 45, 50, 60]), n: pick([1, 2, 10, 11]), k: rng(0, 2, 1), o: ord(3)[0] })),
  draw: (p) => stutzen({ d: p.d, h0: p.h0, alpha: p.alpha, form: 'knick' }, { leer: true, h0: fmt(p.h0) }),
  text: (p) => `Ein Auswurfrohr aus dünnem Blech ist links schräg geschnitten, ab der Achse waagrecht. Die Naht liegt links bei 0. Die Blechdicke lässt du weg.<br><b>Zuerst auf Papier:</b> Skizziere die Abwicklung mit 12 Mantellinien. Dann rechne und vergleiche mit dem Lösungsbild.<br>${gg(`d = ${mm(p.d)}, h_0 = ${mm(p.h0)}, α = ${p.alpha}°`, `a) Länge L, b) längste Mantellinie h_3, c) Mantellinie h_${p.n}, d) Fehler des Kollegen`)}<br>Ein Kollege sagt: «${KOLLEGE[p.k][0]}»`,
  asks: (p) => { const z = z7(p), [x, y] = [0, 1, 2].filter((i) => i !== p.k); return [
    { k: 'a) L', unit: 'mm', v: z.L, d: 1 },
    { k: 'b) h_3', unit: 'mm', v: z.h3, d: 1 },
    { k: `c) h_${p.n}`, unit: 'mm', v: z.h, d: 1 },
    W('d) Was muss der Kollege ändern?', p.o, KOLLEGE[p.k][1], [[KOLLEGE[x][1], KOLLEGE[x][2]], [KOLLEGE[y][1], KOLLEGE[y][2]]]),
  ]; },
  fehler: (p) => { const z = z7(p), r = p.d / 2, t = Math.tan(rad(p.alpha)), n = Math.min(p.n, 12 - p.n); return nurKlar([
    { ask: 0, v: (PI * p.d) / 2, msg: 'Du hast den Radius genommen. Der Umfang ist π mal Durchmesser.' },
    { ask: 0, v: (PI * p.d * p.d) / 4, msg: 'Das ist die Kreisfläche. Gesucht ist der Umfang.' },
    { ask: 1, v: p.h0 + p.d / t, msg: 'Der schräge Schnitt geht nur bis zur Achse. Nimm r statt d.' },
    { ask: 1, v: r / t, msg: 'Die Höhe h_0 unter dem Schnitt fehlt noch.' },
    { ask: 1, v: p.h0 + r * t, msg: 'tan α vertauscht: α liegt an der Achse. Der Höhenunterschied ist r : tan α.' },
    { ask: 2, v: p.h0 + ((z.h3 - p.h0) * n) / 3, msg: 'So steigt der Rand gerade. Die Mantellinien liegen in der Vorderansicht aber nicht gleichmässig: Nimm r · (1 − cos φ).' },
    { ask: 2, v: p.h0 + (r * Math.sin(rad(30 * n))) / t, msg: 'Du hast den Sinus genommen. Der Abstand ab der Naht ist r · (1 − cos φ).' },
  ], [z.L, z.h3, z.h, 0]); },
  tipps: (p) => [
    'Teile den Kreis in der Draufsicht in 12 Teile. Loten in die Vorderansicht: Dort liest du die Höhen ab.',
    'Im Blech haben alle Mantellinien den gleichen Abstand b. Die Höhen überträgst du waagrecht aus der Vorderansicht. Zwischen 3 und 9 sind alle gleich lang.',
    p.n > 6
      ? `Das Rohr ist vorne und hinten gleich. Linie ${p.n} ist also so lang wie Linie ${12 - p.n}. Abstand ab der Naht: r · (1 − cos ${(12 - p.n) * 30}°).`
      : `Linie ${p.n} liegt ${p.n * 30}° neben der Naht. Abstand ab der Naht in der Vorderansicht: r · (1 − cos ${p.n * 30}°).`,
  ],
  loesung: (p) => { const z = z7(p), r = p.d / 2, n = Math.min(p.n, 12 - p.n), w = r * (1 - Math.cos(rad(30 * n))); return [
    eq('L = π · d'),
    `a) ${eq(`L = π · ${mm(p.d)} = ${b(mm(z.L))}`)}. Abstand der Mantellinien: ${eq(`b = ${bruch('L', '12')} = ${mm(z.b)}`)}`,
    `b) Der Schnitt steigt bis zur Achse, also über r = ${mm(r)}: ${eq(`h_3 = h_0 + ${bruch('r', 'tan α')} = ${mm(p.h0)} + ${bruch(mm(r), `tan ${p.alpha}°`)} = ${b(mm(z.h3))}`)}`,
    `c) ${p.n > 6 ? `Linie ${p.n} ist so lang wie Linie ${n}. ` : ''}Abstand ab der Naht: ${eq(`x = r · (1 − cos φ) = ${mm(r)} · (1 − cos ${n * 30}°) = ${mm(w)}`)}`,
    eq(`h_${p.n} = h_0 + ${bruch('x', 'tan α')} = ${mm(p.h0)} + ${bruch(mm(w), `tan ${p.alpha}°`)} = ${b(mm(z.h))}`),
    `d) ${b(KOLLEGE[p.k][1])} ${['Am Rand liegen die Linien in der Vorderansicht enger. Wahr ist der Abstand nur in der Draufsicht.', 'Die Naht liegt an der kürzesten Linie. Dort öffnet man das Rohr, dort beginnt und endet das Blech.', 'Zwischen 0 und 3 ist der Rand eine Kurve. Je mehr Punkte, desto genauer.'][p.k]}`,
    'Kontrolle deiner Skizze: links und rechts gleich, Kurve von 0 bis 3, gerade von 3 bis 9, Kurve von 9 bis 12. Bei 3 und 9 ist ein Knick.',
  ]; },
  loesungsbild: (p) => stutzen({ d: p.d, h0: p.h0, alpha: p.alpha, form: 'knick' }, { n: p.n > 6 ? 12 - p.n : p.n, h0: fmt(p.h0), hn: `h_${p.n > 6 ? 12 - p.n : p.n}`, b: `b = ${mm(z7(p).b)}` }),
});

export const AUFGABEN: Kapitel['aufgaben'] = [dg5, dg6, dg7];
