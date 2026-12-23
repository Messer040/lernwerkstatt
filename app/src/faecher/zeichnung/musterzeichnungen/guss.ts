// Paket «Gussteil: roh und bearbeitet» (ids mzg1 …). Vorlage: Normen-Auszug 2022, Kap. 8. Eigene Motive, nichts 1:1.
// Referenz: K1111/K1112 Support, K1113/K1114 Bohrbuchsenträger, K1115/K1116 Winkelhebel, K1097/K1098 Schwenkhebelgehäuse.
// Buchfehler S. 532 und 535: dort steht «EN 128090-H2», richtig ist EN 12890 (NA und TB). In mzg8 als Suchfehler benutzt.
import { task, type Begriff, type ChoiceAsk, type Formel, type Karte, type NumAsk, type Task } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { fmt, pick } from '../../../core/zahl';
import { eq, l, r } from '../../../core/text';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { gussToleranz } from '../../fertigung/urformen/rechnen';
import * as B from './guss-bilder';

export const GUSS_KARTE: Karte = { id: 'guss', title: 'Gussteil: roh und bearbeitet', ziel: 'Du unterscheidest Rohteil- und Fertigteilzeichnung und liest Formteilung, Formschräge, Zugabe und Bezüge.' };
export const GUSS_FORMELN: Formel[] = [
  { name: 'Rohmass und Fertigmass', f: `${eq('aussen: Roh = Fertig + Zugabe')} &nbsp; ${eq('Bohrung: d_roh = D − 2 · Zugabe')}`, g: 'Nur bearbeitete Seiten zählen. Eine Seite: 1 × Zugabe, zwei Seiten: 2 × Zugabe. Aussen ist das Rohteil grösser, die Bohrung ist kleiner.' },
  { name: 'Formschräge an der Teilungsebene', f: `${eq('TP: D_T = d + 2 · h · tan α')} &nbsp; ${eq('TM: D_T = d')}`, g: 'D_T = ⌀ in der Teilungsebene, d = Nennmass, h = Höhe von der Teilungsebene bis zur Kante. TP: d gilt an der Kante. TM: d gilt in der Teilungsebene (NA 2.15).' },
  { name: 'Kleinste Zugabe je Seite', f: eq('z_min = (R − T/2 − F) : 2'), g: 'R = Rohmass, T = ganze Gusstoleranz (TB, Grad DCTG), F = Fertigmass. Für ein Aussenmass, das beidseitig bearbeitet wird.' },
];
export const GUSS_BEGRIFFE: Begriff[] = [
  { wort: 'Teilungsebene (M)', erkl: 'Ebene, in der sich die beiden Formhälften trennen. In der Ansicht: schmale Volllinie mit Raute und Buchstabe M.', frage: 'Wie heisst die Ebene, in der sich die zwei Hälften der Gussform trennen?', merk: 'M = Form, C = Kern, S = Schieber.', bild: () => B.zapfen({ art: 'TP', d: 60, ho: 35, hu: 35, w: 2 }, { ohneMasse: true }) },
  { wort: 'TP und TM', erkl: 'Angabe bei der Formschräge. TP: Die Schräge kommt zum Nennmass dazu. TM: Die Schräge geht vom Nennmass weg.', frage: 'Welche Kurzzeichen sagen, ob die Formschräge dazukommt oder weggeht?', merk: 'P = plus, M = minus. Bei TM gilt das Nennmass in der Teilungsebene.' },
  { wort: 'DCTG und GCTG', erkl: 'Toleranzgrade für Gussteile nach ISO 8062-3. DCTG: Längenmasse. GCTG: Form und Lage.', frage: 'Wie heissen die zwei Toleranzgrade für Gussteile nach ISO 8062-3?', merk: 'D = dimensional (Mass), G = geometrical (Geometrie).', falle: 'Für die Wanddicke gilt ein Grad höher.' },
];

// ---------------------------------------------------------------- Helfer
const misch = (n = 6) => [...Array(n)].map(() => mische(5));
const zahl = (k: string, v: number, unit = 'mm', d?: number): NumAsk => exaktNum({ k, unit, v, ...(d !== undefined ? { d } : {}) });
/** Wert mit fester Stellenzahl: gerundete Eingabe gilt. */
const gerundet = (k: string, v: number, d: number, unit = 'mm'): NumAsk => ({ k, unit, v: Number(v.toFixed(d)), d, tol: (0.6 * 10 ** -d) / v });
const NA = (s: string) => `nach NA 2022 S. ${s} (eigene Zeichnung)`;
const TBG = 'TB «Gusstoleranzen»';
/** Zahl mit genau 2 Stellen, z. B. 72,10. */
export const z2 = (v: number) => v.toFixed(2).replace('.', ',');
export const z3 = (v: number) => v.toFixed(3).replace('.', ',');
/** Zufällige, zeichenbare Masse des Lagerbocks. */
export const bockMass = (): B.BockMass => ({ H: pick([50, 55, 60]), D: pick([32, 35, 36]), b: pick([40, 42, 44]), zF: pick([2, 3, 4]), zN: pick([2, 3, 4]), zB: pick([2, 3, 4]) });
/** Kleinste Zugabe je Seite für ein beidseitig bearbeitetes Aussenmass. */
export const zMin = (R: number, T: number, F: number) => (R - T / 2 - F) / 2;
/** Obere Abmasse H7 in µm (TB, Grenzabmasse für Bohrungen). */
export const H7: Record<number, number> = { 5: 12, 6: 12, 8: 15, 10: 15, 12: 18, 32: 25, 35: 25, 36: 25 };

// ---------------------------------------------------------------- Aufgaben
const mzg1 = task({
  id: 'mzg1', karte: 'guss', stufe: 1, familie: 'bild', src: NA('532–534'), title: 'Welches Blatt liegt vor dir?',
  gen: () => ({ z: pick(['roh', 'fertig'] as const), o: misch() }),
  draw: (p) => B.bock(p.z, { m: B.MUSTER, ohneMasse: true }),
  loesungsbild: (p) => B.bock(p.z, { m: B.MUSTER, angaben: true }),
  text: () => 'Vom Lagerbock gibt es zwei Blätter: eines für die Giesserei, eines für die mechanische Werkstatt. Hier siehst du <b>eines</b> davon, ohne Masse und ohne Schriftfeld (oben Vorderansicht, unten Draufsicht).',
  asks: (p) => {
    const roh = p.z === 'roh';
    return [
      wahl('a) Welchen Zustand zeigt das Blatt?', p.o[0], roh ? 'Rohteil, gegossen' : 'Fertigteil, bearbeitet', [
        roh ? ['Fertigteil, bearbeitet', 'Beim Fertigteil sind bearbeitete Kanten scharf, und die Schraubenlöcher sind gebohrt.'] : ['Rohteil, gegossen', 'Beim Rohteil hätte jede Kante einen Radius. Löcher für Schrauben giesst man hier nicht mit.'],
        ['Modell, aus Holz', 'Das Modell ist ein Werkzeug der Giesserei. Es hat eine eigene Zeichnung.'],
      ]),
      wahl('b) Woran erkennst du das im Bild?', p.o[1], roh ? 'runde Kanten und Raute mit M' : 'scharfe Kanten und zwei Löcher', [
        roh ? ['runde Nabe und Mittellinien', 'Beides kommt auf beiden Blättern vor.'] : ['runde Nabe und Mittellinien', 'Beides kommt auf beiden Blättern vor.'],
        ['zwei Ansichten ohne Schnitt', 'Die Anzahl Ansichten sagt nichts über den Zustand.'],
        ['verdeckte Kanten der Bohrung', 'Die Bohrung ist hier auch im Rohteil vorhanden, nur kleiner.'],
      ]),
      wahl('c) Welche Angabe steht darum beim Schriftfeld?', p.o[2], roh ? 'ISO 8062-3 DCTG 9' : 'ISO 2768-mK', [
        roh ? ['ISO 2768-mK', 'Das sind Allgemeintoleranzen für spanend gefertigte Teile. Sie stehen beim Fertigteil.'] : ['ISO 8062-3 DCTG 9', 'Das ist der Gusstoleranzgrad. Er steht beim Rohteil.'],
        ['ISO 13920-BF', 'Das sind Allgemeintoleranzen für Schweissteile.'],
      ]),
    ];
  },
  tipps: () => ['Schau auf die Ecken des Fusses in der Vorderansicht, ganz unten.', 'Flüssiges Metall füllt keine scharfen Ecken. Ein Fräser macht scharfe Kanten.', 'Die Teilungsebene interessiert nur die Giesserei.'],
  loesung: (p) => (p.z === 'roh'
    ? ['a) Rohteil: Es kommt so aus der Giesserei.', 'b) Alle Kanten haben Gussradien. Die Raute mit M zeigt die Teilungsebene der Form. Die Schraubenlöcher fehlen noch.', 'c) Guss-Allgemeintoleranzen: ISO 8062-3 mit DCTG und GCTG.']
    : ['a) Fertigteil: Fuss, Nabe und Bohrungen sind bearbeitet.', 'b) Die Fussfläche und die Naben-Stirnseiten haben scharfe Kanten. Die zwei Schraubenlöcher sind gebohrt. Oben am Fuss bleiben Gussradien, dort bleibt das Teil roh.', 'c) Allgemeintoleranzen für die spanende Bearbeitung: ISO 2768-mK.']),
});

export const ANG_TEXT: Record<B.Angabe, [string, string]> = {
  strahl: ['Alle Flächen bleiben roh und werden gestrahlt', 'Kreis im Symbol: kein Abtragen erlaubt. Über der Linie steht das Verfahren.'],
  radius: ['Radien ohne eigenes Mass sind 3 mm gross', 'So muss man nicht jeden Gussradius einzeln bemassen.'],
  schraege: ['Güteklasse für die Formschräge am Modell', 'H2 ist eine Güteklasse nach EN 12890 (H = Modell aus Holz), kein Winkel.'],
  dctg: ['Toleranzgrad für Längenmasse ohne Toleranz', 'D = dimensional: Mass. Grösserer Grad = grössere Toleranz.'],
  gctg: ['Toleranzgrad für Form und Lage am Gussteil', 'G = geometrical: Geometrie.'],
  ds: ['Bezugssystem für die allgemeinen Lagetoleranzen', 'DS = datum system. Die Buchstaben stehen auch an den Bezugsflächen.'],
};
const mzg2 = task({
  id: 'mzg2', karte: 'guss', stufe: 1, familie: 'bild', src: NA('532 und 560'), title: 'Sammelangaben des Rohteils lesen',
  gen: () => ({ a: mische(6).slice(0, 4).map((i) => B.ANGABEN[i]), f: [0, 1, 2, 3].map(() => mische(5)), o: misch() }),
  draw: (p) => B.angabenBild({ marken: p.a }),
  text: () => 'Diese Angaben stehen neben dem Schriftfeld des Gussteils «Lagerbock roh». Was bedeuten die Zeilen 1 bis 4?',
  asks: (p) => p.a.map((a, i): ChoiceAsk => wahl(`Zeile ${i + 1}`, p.o[i], ANG_TEXT[a][0], p.f[i].map((j) => B.ANGABEN.filter((x) => x !== a)[j]).slice(0, 3).map((x) => [ANG_TEXT[x][0], ANG_TEXT[a][1]] as [string, string]))),
  tipps: () => ['Kreis im Oberflächensymbol: Die Fläche wird nicht spanend bearbeitet.', 'D wie dimensional (Mass), G wie geometrical (Form und Lage), DS wie datum system (Bezüge).', 'EN 12890 ist die Norm für Modelle in der Giesserei. H2 ist eine Klasse.'],
  loesung: (p) => p.a.map((a, i) => `${i + 1}: ${r(ANG_TEXT[a][0])}. ${ANG_TEXT[a][1]}`),
});

const mzg3 = task({
  id: 'mzg3', karte: 'guss', stufe: 2, familie: 'bild', src: NA('538/539'), title: 'Masse auf die zwei Blätter verteilen',
  gen: () => ({ m: bockMass() }),
  text: () => 'Links ist der Lagerbock roh, rechts bearbeitet (Schnitt durch die Nabe). Setze jedes Mass auf das richtige Blatt an den richtigen Ort. Ein Ort bleibt leer.',
  asks: (p) => {
    const g = B.vergleichLage(p.m), m = p.m;
    const o = (id: string, z: 'roh' | 'fertig', v: 'H' | 'b' | 'D' | 'h', msg: string) => {
      const q = g[z];
      const lage = v === 'H' ? { art: 'v' as const, y1: q.ya, y2: q.yu, x: q.xH, xa: q.xm - q.T } : v === 'D' ? { art: 'v' as const, y1: q.ya - q.D / 2, y2: q.ya + q.D / 2, x: q.xD, xa: q.xm + q.b / 2 }
        : v === 'h' ? { art: 'v' as const, y1: q.yh, y2: q.yu, x: q.xh, xa: q.xm + q.T } : { art: 'h' as const, x1: q.xm - q.b / 2, x2: q.xm + q.b / 2, y: q.yb, ya: q.yo };
      return { id, lage, msg };
    };
    return [{
      kind: 'masse' as const, k: 'Masse setzen', punkte: 7, basis: () => B.vergleich(m),
      orte: [
        o('rH', 'roh', 'H', 'Hier steht die Achshöhe des Rohteils. Unten liegt noch die Zugabe.'), o('fH', 'fertig', 'H', 'Hier steht die Achshöhe des Fertigteils, ohne Zugabe.'),
        o('rb', 'roh', 'b', 'Hier steht die rohe Nabenbreite, mit Zugabe auf beiden Seiten.'), o('fb', 'fertig', 'b', 'Hier steht die fertige Nabenbreite.'),
        o('rD', 'roh', 'D', 'Hier steht die gegossene Bohrung. Sie ist kleiner als die fertige.'), o('fD', 'fertig', 'D', 'Hier steht die fertige Bohrung mit Passung.'),
        o('rh', 'roh', 'h', 'Hier steht die Fussdicke des Rohteils.'), o('fh', 'fertig', 'h', 'Hier steht die Fussdicke des Fertigteils.'),
      ],
      masse: [
        { id: 'a', label: String(B.rohH(m)), richtig: ['rH'], warum: `Achshöhe roh: ${m.H} + ${m.zF} Zugabe am Fuss.` },
        { id: 'b', label: String(m.H), richtig: ['fH'], warum: 'Achshöhe nach dem Fräsen der Fussfläche.' },
        { id: 'c', label: String(B.rohB(m)), richtig: ['rb'], warum: `Nabenbreite roh: ${m.b} + 2 · ${m.zN}, beide Stirnseiten werden bearbeitet.` },
        { id: 'd', label: String(m.b), richtig: ['fb'], warum: 'Nabenbreite fertig.' },
        { id: 'e', label: `⌀${B.rohD(m)}`, richtig: ['rD'], warum: 'Gegossene Bohrung: kleiner, damit beim Ausdrehen Werkstoff da ist.' },
        { id: 'f', label: `⌀${m.D} H7`, richtig: ['fD'], warum: 'Eine Passung H7 gibt es nur an der bearbeiteten Bohrung.' },
        { id: 'g', label: String(B.FUSS.h + m.zF), richtig: ['rh'], warum: `Fussdicke roh: ${B.FUSS.h} + ${m.zF}. Rechts wären es ${B.FUSS.h}.` },
      ],
    }];
  },
  tipps: () => ['Aussenmasse: Das Rohteil ist grösser.', 'Bohrungen: Das Rohteil ist kleiner. Es fehlt noch der Abtrag.', 'Masse mit Passung gehören immer zum Fertigteil.'],
  loesung: (p) => [`Roh (Blatt 1): Achshöhe ${B.rohH(p.m)}, Nabenbreite ${B.rohB(p.m)}, Bohrung ⌀${B.rohD(p.m)}, Fussdicke ${B.FUSS.h + p.m.zF}.`, `Bearbeitet (Blatt 2): Achshöhe ${p.m.H}, Nabenbreite ${p.m.b}, Bohrung ⌀${p.m.D} H7.`, 'Leer bleibt die Fussdicke auf Blatt 2.'],
});

const alleMasse = (m: B.BockMass) => ({ roh: { H: String(B.rohH(m)), b: String(B.rohB(m)), D: `⌀${B.rohD(m)}` }, fertig: { H: String(m.H), b: String(m.b), D: `⌀${m.D} H7` } });
export { alleMasse };
const mzg4 = task({
  id: 'mzg4', karte: 'guss', stufe: 2, familie: 'rechnen', src: NA('532/534'), title: 'Bearbeitungszugabe aus zwei Blättern',
  gen: () => ({ m: bockMass() }),
  draw: (p) => B.vergleich(p.m, alleMasse(p.m)),
  loesungsbild: (p) => B.vergleich(p.m, { ...alleMasse(p.m), nur: 'fertig', kontur: true }),
  text: () => 'Beide Blätter zeigen denselben Lagerbock im Schnitt. Wie viel Werkstoff nimmt die Werkstatt weg?<br>ges.: a) an der Fussfläche, b) an <b>jeder</b> Stirnseite der Nabe, c) in der Bohrung <b>je Seite</b>.',
  asks: (p) => [zahl('a) Fussfläche', p.m.zF), zahl('b) je Stirnseite', p.m.zN), zahl('c) Bohrung je Seite', p.m.zB)],
  fehler: (p) => [{ ask: 1, v: 2 * p.m.zN, msg: 'Das ist der Unterschied der ganzen Breite. Er verteilt sich auf zwei Stirnseiten.' }, { ask: 2, v: 2 * p.m.zB, msg: 'Das ist der Unterschied der Durchmesser. Je Seite ist es die Hälfte.' }],
  tipps: () => ['Nimm immer dasselbe Mass vom Blatt 1 und vom Blatt 2.', 'Die Achshöhe hat nur unten eine bearbeitete Fläche. Oben bei der Achse liegt keine Fläche.', 'Breite und Durchmesser werden auf zwei Seiten kleiner oder grösser: Unterschied halbieren.'],
  loesung: ({ m }) => [`a) ${eq(`${B.rohH(m)} mm − ${m.H} mm = ${m.zF} mm`)}`, `b) ${eq(`(${B.rohB(m)} mm − ${m.b} mm) : 2 = ${m.zN} mm`)}`, `c) ${eq(`(${m.D} mm − ${B.rohD(m)} mm) : 2 = ${m.zB} mm`)}`],
});

const mzg5 = task({
  id: 'mzg5', karte: 'guss', stufe: 2, familie: 'bild', src: NA('532 und 538'), title: 'Raute, Dreieck und TP oder TM',
  gen: () => ({ art: pick(['TP', 'TM'] as const), d: pick([50, 60, 70]), o: misch() }),
  draw: (p) => B.zapfen({ art: p.art, d: p.d, ho: 35, hu: 35, w: 2 }),
  loesungsbild: (p) => B.zapfen({ art: p.art, d: p.d, ho: 35, hu: 35, w: 2 }, { bedeutung: true, lbl: p.art === 'TP' ? { u: `⌀${p.d}` } : { t: `⌀${p.d}` } }),
  text: (p) => `Ausschnitt aus einer Rohteilzeichnung: ein gegossener Zapfen ⌀${p.d}, stehend gezeichnet.`,
  asks: (p) => {
    const TP = p.art === 'TP';
    return [
      wahl('a) Was zeigt die Linie mit Raute und M?', p.o[0], 'die Teilungsebene der Gussform', [
        ['die Mittelebene des Werkstücks', 'Sie kann in der Mitte liegen, muss aber nicht. Eine Mittelebene hätte eine Strichpunktlinie.'],
        ['die Schnittebene für den Schnitt', 'Eine Schnittebene hat Pfeile und Buchstaben, keine Raute.'],
        ['die Trennfuge beim Schweissen', 'Der Zapfen ist aus einem Stück gegossen.'],
      ]),
      wahl(`b) Wo ist der Zapfen genau ⌀${p.d}?`, p.o[1], TP ? 'an der oberen und unteren Kante' : 'in der Ebene mit der Raute', [
        TP ? ['in der Ebene mit der Raute', 'Das wäre bei TM so. TP heisst: Die Schräge kommt zum Nennmass dazu.'] : ['an der oberen und unteren Kante', 'Das wäre bei TP so. TM heisst: Die Schräge geht vom Nennmass weg.'],
        ['auf der ganzen Höhe gleich', 'Mit einer Formschräge ist der Zapfen nirgends zylindrisch.'],
        ['auf halber Höhe jeder Seite', 'Eine solche Regel gibt es bei TP und TM nicht.'],
      ]),
      wahl('c) Wo ist der Zapfen am dicksten?', p.o[2], 'in der Teilungsebene', [
        ['an der oberen Kante', 'Dann würde der Zapfen in der oberen Formhälfte klemmen.'],
        ['an der unteren Kante', 'Dann würde der Zapfen in der unteren Formhälfte klemmen.'],
      ]),
    ];
  },
  tipps: () => ['Die Form besteht aus zwei Hälften. Beide müssen sich vom Zapfen lösen.', 'P steht für plus, M nach dem T für minus.', 'Von der Teilungsebene weg wird der Zapfen dünner, bei TP und bei TM.'],
  loesung: (p) => ['a) Raute und M auf einer schmalen Volllinie: Teilungsebene der Form (NA 2.15).', p.art === 'TP' ? `b) TP: Die Schräge kommt dazu. ⌀${p.d} gilt an den Kanten. In der Teilungsebene ist der Zapfen dicker. (Beide Hälften sind hier gleich hoch, darum gilt es oben und unten.)` : `b) TM: Die Schräge geht weg. ⌀${p.d} gilt in der Teilungsebene. An den Kanten ist der Zapfen dünner.`, 'c) In der Teilungsebene. So lösen sich beide Formhälften.'],
});

const mzg6 = task({
  id: 'mzg6', karte: 'guss', stufe: 3, familie: 'rechnen', src: NA('532'), title: 'Durchmesser mit Formschräge rechnen', knobel: true,
  gen: () => { const [ho, hu] = pick([[40, 25], [45, 20], [30, 40], [50, 30], [25, 45]]); return { art: pick(['TP', 'TM'] as const), d: pick([50, 60, 70, 80]), ho, hu, w: pick([1, 2, 3]) }; },
  draw: (p) => B.zapfen(p),
  loesungsbild: (p) => { const q = B.zapfenD(p); return B.zapfen(p, { bedeutung: true, lbl: { o: `⌀${z2(q.o)}`, t: `⌀${z2(q.t)}`, u: `⌀${z2(q.u)}` } }); },
  text: (p) => `Gegossener Zapfen ⌀${p.d}, Formschräge ${p.w}°${p.art}. Die Angabe steht oberhalb der Linie, also gilt sie für die obere Kante. Die untere Hälfte beginnt in der Teilungsebene mit demselben Durchmesser.<br>ges.: a) ⌀ ${p.art === 'TP' ? 'in der Teilungsebene' : 'an der oberen Kante'}, b) ⌀ an der unteren Kante (je 2 Stellen).`,
  asks: (p) => { const q = B.zapfenD(p); return [gerundet(p.art === 'TP' ? 'a) ⌀ Teilungsebene' : 'a) ⌀ obere Kante', p.art === 'TP' ? q.t : q.o, 2), { ...gerundet('b) ⌀ untere Kante', q.u, 2), tol: 0.0125 / q.u }]; },
  fehler: (p) => { const t = Math.tan((p.w * Math.PI) / 180) * p.ho; return [{ ask: 0, v: Number((p.d + (p.art === 'TP' ? t : -t)).toFixed(2)), msg: 'Die Schräge ist links und rechts. Am Durchmesser zählt sie zweimal.' }]; },
  tipps: (p) => ['Zeichne auf einer Seite ein Dreieck: Höhe h, Winkel α. Gesucht ist die kurze Seite.', 'Kurze Seite = h · tan α. Am Durchmesser zählt sie zweimal.', p.art === 'TP' ? 'TP: Von der oberen Kante bis zur Teilungsebene wird der Zapfen dicker, danach wieder dünner.' : 'TM: Von der Teilungsebene weg wird der Zapfen nach oben und nach unten dünner.'],
  loesung: (p) => {
    const q = B.zapfenD(p), T = z2(q.t);
    return [p.art === 'TP' ? `a) ${eq(`D_T = ${p.d} mm + 2 · ${p.ho} mm · tan ${p.w}° = ${T} mm`)}` : `a) In der Teilungsebene gilt ⌀${p.d}. ${eq(`d_o = ${p.d} mm − 2 · ${p.ho} mm · tan ${p.w}° = ${z2(q.o)} mm`)}`,
      `b) ${eq(`d_u = ${T} mm − 2 · ${p.hu} mm · tan ${p.w}° = ${z2(q.u)} mm`)}`, 'Gleiche Formel wie im Normen-Auszug: D = d + 2 · tan α · L.'];
  },
});

const mzg7 = task({
  id: 'mzg7', karte: 'guss', stufe: 2, familie: 'rechnen', src: `${NA('532')}, ${TBG}`, title: 'Toleranz eines Gussmasses bestimmen',
  gen: () => ({ m: bockMass(), g: pick([8, 9, 10]) }),
  draw: (p) => B.bock('roh', { m: p.m, angaben: true, grad: p.g }),
  text: (p) => `Beim Rohteil steht «ISO 8062-3 DCTG ${p.g}». Die Masse haben keine eigene Toleranz. Nimm die Tabelle ${TBG}. Gusstoleranzen liegen symmetrisch zum Nennmass.<br>ges.: a) ganze Toleranz T der Achshöhe ${l(`${B.rohH(p.m)} mm`)}, b) ihr Höchstmass, c) ganze Toleranz T der Fussdicke ${l(`${B.FUSS.h + p.m.zF} mm`)}. Der Fuss zählt als Wanddicke.`,
  asks: (p) => { const T = gussToleranz(B.rohH(p.m), p.g); return [zahl('a) T Achshöhe', T, 'mm', 1), zahl('b) Höchstmass', Number((B.rohH(p.m) + T / 2).toFixed(2)), 'mm', 2), zahl('c) T Fussdicke', gussToleranz(B.FUSS.h + p.m.zF, p.g + 1), 'mm', 1)]; },
  fehler: (p) => { const R = B.rohH(p.m), T = gussToleranz(R, p.g); return [{ ask: 1, v: Number((R + T).toFixed(2)), msg: 'T ist die ganze Toleranz. Nach oben geht nur die Hälfte.' }, { ask: 2, v: gussToleranz(B.FUSS.h + p.m.zF, p.g), msg: 'Für Wanddicken gilt der nächsthöhere Grad.' }]; },
  tipps: (p) => ['Zeile = Nennmass des Rohteils, Spalte = Toleranzgrad.', 'Symmetrisch heisst: ± T/2.', `Wanddicke: ein Grad höher, also DCTG ${p.g + 1}.`],
  loesung: (p) => { const R = B.rohH(p.m), T = gussToleranz(R, p.g), h = B.FUSS.h + p.m.zF; return [`a) Nennmass ${R} mm, DCTG ${p.g}: ${eq(`T = ${fmt(T, 1)} mm`)}`, `b) ${eq(`${R} mm + ${fmt(T, 1)} mm : 2 = ${fmt(R + T / 2, 2)} mm`)}`, `c) Wanddicke ${h} mm, darum DCTG ${p.g + 1}: ${eq(`T = ${fmt(gussToleranz(h, p.g + 1), 1)} mm`)}`]; },
});

const mzg8 = task({
  id: 'mzg8', karte: 'guss', stufe: 2, familie: 'fehler', src: NA('532 und 535'), title: 'Drei Fehler im Rohteil-Blatt',
  gen: () => ({}),
  text: () => 'Dieses Blatt ist für die Giesserei: «Lagerbock roh». Es enthält <b>3 Fehler</b>. Tippe sie an und wähle den Grund.',
  asks: () => {
    const m = B.MUSTER, y = B.BOCK.yAng + 45, bild = (falsch: boolean) => () => B.bock('roh', { m, angaben: true, falsch });
    return [{
      kind: 'fehlerbild' as const, k: 'Fehler antippen', basis: bild(true), korrigiert: bild(false),
      gruende: ['Norm-Nummer ist falsch', 'Passung gehört zum Fertigteil', 'Toleranz für spanende Teile', 'Bezug steht am falschen Ort', 'Teilungsebene ist falsch'],
      stellen: [
        { id: 'D', name: 'Mass der Bohrung', x: 468, y: 76, fehler: true, grund: 1, msg: 'Eine gegossene Bohrung erreicht nie H7. Am Rohteil steht nur ⌀30. Die Passung kommt auf das Blatt «bearbeitet».' },
        { id: 'n', name: 'Zeile Formschräge', x: 90, y: y + 100, x2: 230, y2: y + 100, fehler: true, grund: 0, msg: 'Die Modellnorm heisst EN 12890, fünf Ziffern. Diesen Fehler gibt es auch im Normen-Auszug 2022, S. 532 und 535.' },
        { id: 'a', name: 'Zeile unter «Allgemeintoleranzen»', x: 335, y: y + 36, x2: 400, y2: y + 36, fehler: true, grund: 2, msg: 'ISO 2768 gilt für spanend gefertigte Teile. Beim Guss steht ISO 8062-3 mit einem DCTG-Grad.' },
        { id: 'H', name: 'Mass 63', x: 112, y: 192, msg: 'Achshöhe roh: 60 + 3 Zugabe. Richtig.' },
        { id: 'm', name: 'Raute mit M', x: 146, y: B.BOCK.yt, msg: 'Die Teilungsebene liegt in der Mitte der Dicke. So lösen sich beide Formhälften. Richtig.' },
        { id: 't', name: 'Angabe 2°TP', x: 500, y: B.BOCK.yt - 10, msg: 'Formschräge 2°, sie kommt zum Nennmass dazu. Richtig.' },
        { id: 'A', name: 'Bezug A', x: 146, y: 312, msg: 'Bezug A liegt an der Fussfläche. Richtig.' },
        { id: 'r', name: 'Zeile Radien', x: 90, y: y + 68, x2: 230, y2: y + 68, msg: 'Üblich beim Guss: ein gemeinsamer Radius für alle Kanten ohne Mass. Richtig.' },
        { id: 'g', name: 'Zeile GCTG 5', x: 350, y: y + 68, x2: 450, y2: y + 68, msg: 'Toleranzgrad für Form und Lage am Gussteil. Richtig.' },
      ],
    }];
  },
  tipps: () => ['Welche Genauigkeit schafft ein Sandguss, und was macht erst die Werkstatt?', 'Vergleiche die Norm der Allgemeintoleranzen in den Zeilen rechts unten.', 'Prüfe jede Norm-Nummer Ziffer für Ziffer.'],
  loesung: () => ['Bohrung: ⌀30 statt ⌀30 H7. Eine Passung braucht spanende Bearbeitung.', 'Formschräge: EN 12890-H2 statt EN 128090-H2.', 'Allgemeintoleranzen: ISO 8062-3 DCTG 9 statt ISO 2768-mK.'],
});

const BEARB: B.Flaeche[] = ['unten', 'bohrung', 'stirn', 'loch'], ROH: B.Flaeche[] = ['fussoben', 'mantel', 'fussseite'];
export const FL_NAME: Record<B.Flaeche, string> = { unten: 'Fussfläche', bohrung: 'Bohrung', stirn: 'Naben-Stirnseite', loch: 'Schraubenloch', fussoben: 'Oberseite des Fusses', mantel: 'Mantel der Nabe', fussseite: 'Seite des Fusses' };
const paar = (a: number[]) => a.map((i) => i + 1).join(' und ');
const mzg9 = task({
  id: 'mzg9', karte: 'guss', stufe: 2, familie: 'bild', src: NA('534 und 539'), title: 'Welche Flächen bleiben roh?',
  gen: () => {
    const f = [...mische(4).slice(0, 2).map((i) => BEARB[i]), ...mische(3).slice(0, 2).map((i) => ROH[i])], ord = mische(4);
    return { f: ord.map((i) => f[i]), o: misch() };
  },
  draw: (p) => B.bock('fertig', { m: B.MUSTER, nurRa: true, angaben: true, flaechen: p.f }),
  text: () => 'Lagerbock bearbeitet. Eingetragen sind nur die Oberflächen, dazu die Angaben beim Schriftfeld.',
  asks: (p) => {
    const roh = [0, 1, 2, 3].filter((i) => ROH.includes(p.f[i])), alle = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter((a) => paar(a) !== paar(roh));
    const falsch = p.o[2].slice(0, 3).map((i) => alle[i]);
    return [
      wahl('a) Was heisst das Symbol mit Kreis und (√) unten?', p.o[0], 'Ohne eigenes Symbol bleibt die Fläche roh.', [
        ['Ohne eigenes Symbol wird die Fläche gefräst.', 'Der Kreis im Symbol verbietet das Abtragen.'],
        ['Alle Flächen des Teils bleiben roh.', 'Die Klammer sagt: Es gibt Ausnahmen. Sie sind in der Ansicht eingetragen.'],
        ['Alle Flächen des Teils werden gestrahlt.', 'Dafür müsste «sandgestrahlt» über der Linie stehen.'],
      ]),
      wahl('b) Welche zwei Flächen bleiben roh?', p.o[1], paar(roh), falsch.map((a) => { const i = a.find((x) => !roh.includes(x))!; return [paar(a), `Fläche ${i + 1} (${FL_NAME[p.f[i]]}) hat ein eigenes Symbol mit Ra-Wert. Sie wird bearbeitet.`]; })),
      wahl('c) Warum bearbeitet man nicht alles?', p.o[3], 'Freie Flächen brauchen keine Genauigkeit.', [
        ['Gusseisen lässt sich nicht gut zerspanen.', 'Gusseisen lässt sich gut zerspanen. Es geht um Zeit und Kosten.'],
        ['Rohe Flächen sind immer genauer.', 'Umgekehrt: Bearbeitete Flächen sind genauer.'],
      ]),
    ];
  },
  tipps: () => ['Das Symbol vor der Klammer gilt für alle Flächen ohne eigenen Eintrag.', 'Suche bei jeder Nummer ein Symbol mit Ra-Wert an derselben Fläche.', 'Bearbeitet wird dort, wo ein anderes Teil anliegt oder hineinpasst.'],
  loesung: (p) => ['a) Kreis = nicht abtragen. (√) = ausser dort, wo ein eigenes Symbol steht.', `b) ${p.f.map((f, i) => `${i + 1} ${FL_NAME[f]}: ${ROH.includes(f) ? r('roh') : 'bearbeitet'}`).join(', ')}.`, 'c) Bearbeiten kostet Zeit. Man bearbeitet nur Auflage, Bohrungen und Stirnseiten.'],
});

const mzg10 = task({
  id: 'mzg10', karte: 'guss', stufe: 3, familie: 'begruenden', src: NA('532/534'), title: 'Bezüge: vom Rohteil zum Fertigteil',
  gen: () => ({ o: misch() }),
  draw: () => B.bock('fertig', { m: B.MUSTER }),
  loesungsbild: () => B.bock('roh', { m: B.MUSTER, angaben: true }),
  text: () => 'Lagerbock bearbeitet. Auf dem Rohteil-Blatt steht «ISO 8062-3 DS A|B|C». Vergleiche, was die Bezüge auf den zwei Blättern bedeuten.',
  asks: (p) => [
    wahl('a) Bezug A im Bild ist …', p.o[0], 'die gefräste Fussfläche', [
      ['die gegossene Fussfläche', 'An dieser Fläche steht ein Symbol mit Querstrich und Ra 3,2. Sie ist bearbeitet.'],
      ['die Achse der Bohrung', 'Dann stünde das Dreieck in der Verlängerung der Masslinie der Bohrung.'],
      ['die Oberseite des Fusses', 'Das Dreieck sitzt an der Verlängerung der Unterkante.'],
    ]),
    wahl('b) Bezug B sitzt an der Masslinie (120). Er ist …', p.o[1], 'die Mittelebene der Fusslänge', [
      ['die rechte Fläche des Fusses', 'Dafür müsste das Dreieck neben der Masslinie sitzen, mindestens 4 mm versetzt.'],
      ['die Achse der grossen Bohrung', 'Die Bohrung wird erst nach B ausgerichtet. Sie ist nicht der Bezug.'],
      ['die Mittelebene der Fussbreite', 'Das ist Bezug C an der Masslinie (60).'],
    ]),
    wahl('c) Warum nimmt man für B und C rohe Flächen?', p.o[2], 'So sitzt die Bohrung mittig im Gusskörper.', [
      ['So werden die rohen Flächen genauer.', 'Ein Bezug macht keine Fläche genauer. Er sagt nur, wovon aus gemessen wird.'],
      ['So braucht das Rohteil keine Zugabe.', 'Die Zugabe an Fuss, Nabe und Bohrung bleibt nötig.'],
      ['So muss man das Teil nie spannen.', 'Spannen muss man immer.'],
    ]),
    wahl('d) Wofür braucht das Rohteil ein eigenes Bezugssystem?', p.o[3], 'für die Lagetoleranzen nach GCTG', [
      ['für die Längenmasse nach DCTG', 'Längenmasse brauchen keinen Bezug.'],
      ['für die Radien ohne eigenes Mass', 'Radien brauchen keinen Bezug.'],
      ['für die Güteklasse nach EN 12890', 'Die Güteklasse betrifft das Modell.'],
    ]),
  ],
  tipps: () => ['Dreieck in der Verlängerung der Masslinie: Achse oder Mittelebene. Versetzt: die Fläche.', 'Stell dir vor, die Bohrung sitzt schief in der gegossenen Nabe. Was passiert mit der Wanddicke?', 'Allgemeine Lagetoleranzen am Gussteil gibt GCTG an. Lage heisst immer: Lage wozu?'],
  loesung: () => ['a) A = gefräste Fussfläche. Auf ihr steht der Lagerbock später.', 'b) B = Mittelebene, weil das Dreieck an der Masslinie (120) sitzt.', 'c) B und C verbinden die Bearbeitung mit dem Guss. So ist die Wand um die Bohrung überall etwa gleich dick.', 'd) Für allgemeine Lagetoleranzen (GCTG) verlangt ISO 8062-3 ein Bezugssystem (DS). Am Rohteil sind A, B und C gegossene Flächen.'],
});

const mzg11 = task({
  id: 'mzg11', karte: 'guss', stufe: 3, familie: 'kette', src: NA('535'), title: 'Flächenprofil ringsum am Gussteil',
  gen: () => { const [R, q] = pick([[22, 14], [24, 15], [20, 12], [25, 16]]); return { h: { R, r: q, a: pick([55, 60, 65]), t: pick([1, 1.2, 1.6]) }, o: misch() }; },
  draw: (p) => B.kipphebel(p.h),
  loesungsbild: (p) => B.kipphebel(p.h, { zone: true, laenge: `${fmt(p.h.R + p.h.r + p.h.a - p.h.t, 1)} … ${fmt(p.h.R + p.h.r + p.h.a + p.h.t, 1)}` }),
  text: () => 'Kipphebel roh, Vorderansicht und Seitenansicht. Der Umfang hat eine Flächenprofiltoleranz. Die Zone liegt symmetrisch zur theoretisch genauen Kontur.',
  asks: (p) => {
    const L = p.h.R + p.h.r + p.h.a, t = p.h.t;
    return [
      wahl('a) UF bedeutet:', p.o[0], 'Alle Teilstücke gelten als eine Kontur.', [
        ['Jedes Teilstück hat eine eigene Zone.', 'Das wäre SZ (separate zones).'],
        ['Die Kontur wird im freien Zustand geprüft.', 'Dafür gibt es das Zeichen Ⓕ.'],
      ]),
      wahl('b) Der Kreis am Knick der Hinweislinie bedeutet:', p.o[1], 'Die Toleranz gilt ringsum.', [
        ['Die Kontur ist kreisförmig.', 'Die Kontur besteht aus zwei Bögen und zwei Geraden.'],
        ['Die Toleranz gilt nur am Pfeil.', 'Ohne Kreis und UF würde sie nur für das Stück am Pfeil gelten.'],
      ]),
      wahl('c) «∥ A» rechts am Rahmen bedeutet:', p.o[2], 'Die Kontur liegt in Ebenen parallel zu A.', [
        ['Die Kontur ist parallel zu A toleriert.', 'Eine Parallelitätstoleranz hätte einen eigenen Rahmen mit Wert.'],
        ['Die Auflage A muss parallel zur Kontur sein.', 'A ist der Bezug. Er wird hier nicht toleriert.'],
      ]),
      zahl('d) grösste Gesamtlänge', Number((L + t).toFixed(1)), 'mm', 1), zahl('e) kleinste Gesamtlänge', Number((L - t).toFixed(1)), 'mm', 1),
    ];
  },
  fehler: (p) => { const L = p.h.R + p.h.r + p.h.a, t = p.h.t; return [{ ask: 3, v: Number((L + t / 2).toFixed(1)), msg: 'An jedem Ende ragt die Zone um t/2 hinaus. Es gibt zwei Enden.' }, { ask: 3, v: Number((L + 2 * t).toFixed(1)), msg: 'Die Zone ist t breit. Sie liegt je zur Hälfte innen und aussen.' }]; },
  tipps: () => ['UF = united feature, vereinigtes Geometrieelement.', 'Die Zone ist ein Band der Breite t, je zur Hälfte innen und aussen.', 'Gesamtlänge genau = R + Abstand + r. Links und rechts kommt je t/2 dazu oder weg.'],
  loesung: ({ h }) => { const L = h.R + h.r + h.a; return ['a) UF: Bögen und Geraden bilden eine einzige Kontur. b) Kreis: ringsum. c) ∥A: Man betrachtet die Kontur in Ebenen parallel zur Auflage A.', `Genaue Länge: ${eq(`${h.R} + ${h.a} + ${h.r} = ${L} mm`)}`, `d) ${eq(`${L} mm + 2 · ${fmt(h.t / 2, 1)} mm = ${fmt(L + h.t, 1)} mm`)}`, `e) ${eq(`${L} mm − 2 · ${fmt(h.t / 2, 1)} mm = ${fmt(L - h.t, 1)} mm`)}`]; },
});

const mzg12 = task({
  id: 'mzg12', karte: 'guss', stufe: 3, familie: 'rechnen', src: NA('534 und 536'), title: 'Stiftlöcher mit Position ⌀0 Ⓜ',
  gen: () => { const d = pick([5, 6, 8, 10, 12]), T = H7[d]; return { d, a: pick([60, 70, 80]), e: pick([4, 6, 8, 10].filter((x) => x < T)), o: misch() }; },
  draw: (p) => B.deckel(p, { ist: `Ist: ⌀${z3(p.d + p.e / 1000)}` }),
  loesungsbild: (p) => B.deckel(p, { ist: `Ist: ⌀${z3(p.d + p.e / 1000)}`, zone: true }),
  text: (p) => `Im Gehäuse stecken zwei Zylinderstifte ⌀${p.d} h8. Der Gussdeckel wird darauf gesteckt. Am linken Loch misst du ⌀${z3(p.d + p.e / 1000)}. ⌀${p.d} H7 = +${H7[p.d]} µm / 0.`,
  asks: (p) => [
    wahl(`a) Ein Loch ist genau ⌀${p.d},000. Wie gross ist die Positionstoleranz?`, p.o[0], '0 mm, die Lage muss genau stimmen', [
      ['beliebig, weil im Rahmen eine 0 steht', '0 heisst nicht «keine Vorschrift». 0 heisst: keine Abweichung.'],
      [`${fmt(H7[p.d] / 1000, 3)} mm, so viel wie H7 erlaubt`, 'So gross ist sie erst beim grössten Loch.'],
    ]),
    zahl('b) Positionstoleranz am gemessenen Loch', p.e, 'µm', 0), zahl('c) So weit darf seine Achse verschoben sein', p.e / 2, 'µm', 0), zahl('d) grösste mögliche Positionstoleranz', H7[p.d], 'µm', 0),
    wahl('e) Was bringt ⌀0 Ⓜ hier?', p.o[1], 'Der Stift passt sicher, H7 wird ganz genutzt.', [
      ['Der Stift klemmt sicher, H7 wird kleiner.', 'H7 bleibt gleich. Ob der Stift klemmt, bestimmt seine Toleranz.'],
      ['Das Loch wird sicher rund und glatt.', 'Dafür gibt es Rundheit und die Oberflächenangabe.'],
    ]),
  ],
  fehler: (p) => [{ ask: 2, v: p.e, msg: 'Die Zone ist ein Kreis mit diesem Durchmesser. Die Achse darf um den Radius weg.' }],
  tipps: () => ['Ⓜ = Maximum-Material-Bedingung. Beim Loch ist am meisten Material da, wenn es am kleinsten ist.', 'h8 heisst: Der Stift ist nie dicker als das Nennmass. Je grösser das Loch, desto mehr darf es verschoben sein: Zusatz = Istmass − kleinstes Loch.', 'Die Toleranzzone ist ein Kreis. Gemessen vom genauen Ort zählt der Radius.'],
  loesung: (p) => [`a) Kleinstes Loch = Maximum-Material. Toleranz ${eq('0 mm')}.`, `b) ${eq(`${z3(p.d + p.e / 1000)} mm − ${p.d} mm = ${p.e} µm`)}`, `c) ${eq(`${p.e} µm : 2 = ${fmt(p.e / 2)} µm`)}`, `d) Grösstes Loch: ${eq(`⌀${p.d} + ${H7[p.d]} µm`)}, also ${H7[p.d]} µm.`, 'e) Ein grosses Loch darf mehr verschoben sein, ein kleines nicht. Der Stift h8 ist nie dicker als das Nennmass. Er passt immer, und die Werkstatt hat die ganze H7-Toleranz.'],
});

/** Vergleich der zwei Gusseisen aus den Vorlagen (TB: Bezeichnung der Gusseisen). */
export const GUSSEISEN = {
  'EN-GJL-200': 'GJL = Lamellengrafit, Zugfestigkeit mindestens 200 N/mm². Zum Vergleich: EN-GJS-400-18 hat Kugelgrafit, ist fester und zäher (Zugfestigkeit 400 N/mm², Bruchdehnung 18 %).',
  'EN-GJS-400-18': 'GJS = Kugelgrafit, Zugfestigkeit mindestens 400 N/mm², Bruchdehnung 18 %. Zum Vergleich: EN-GJL-200 hat Lamellengrafit und ist spröde (Zugfestigkeit 200 N/mm²).',
} as const;
const mzg13 = task({
  id: 'mzg13', karte: 'guss', stufe: 3, familie: 'umgekehrt', src: `${NA('532/534')}, ${TBG}`, title: 'Prüfung: Rohteil aus dem Fertigteil ableiten', knobel: true,
  gen: () => ({ m: bockMass(), g: pick([8, 9, 10]), o: misch(), w: pick(['EN-GJL-200', 'EN-GJS-400-18'] as const) }),
  draw: (p) => B.bock('fertig', { m: p.m }),
  loesungsbild: (p) => B.bock('roh', { m: p.m, angaben: true, grad: p.g }),
  text: ({ m, g, w }) => `Du hast nur das Blatt «bearbeitet». Leite daraus das Rohteil ab.<br><b>Zugaben:</b> Fussfläche ${m.zF} mm, jede Naben-Stirnseite ${m.zN} mm, Bohrung ${m.zB} mm je Seite. <b>Guss:</b> DCTG ${g} (${TBG}), Toleranz symmetrisch, Zugabe auf beide Stirnseiten gleich verteilt. <b>Werkstoff:</b> ${w}.`,
  asks: ({ m, g, o, w }) => {
    const R = B.rohB(m), T = gussToleranz(R, g);
    return [
      zahl('a) Achshöhe roh', B.rohH(m)), zahl('b) Nabenbreite roh', R), zahl('c) Bohrung roh ⌀', B.rohD(m)),
      zahl('d) ganze Gusstoleranz T der Nabenbreite', T, 'mm', 1),
      zahl('e) kleinste Zugabe je Stirnseite', Number(zMin(R, T, m.b).toFixed(2)), 'mm', 2),
      w === 'EN-GJL-200' ? wahl('f) Was sagt der Werkstoff EN-GJL-200?', o[0], 'Lamellengrafit, Zugfestigkeit 200 N/mm²', [
        ['Kugelgrafit, Zugfestigkeit 200 N/mm²', 'Kugelgrafit heisst GJS, zum Beispiel EN-GJS-400-18.'],
        ['Lamellengrafit, Streckgrenze 200 N/mm²', 'Die Zahl bei Gusseisen ist die Mindestzugfestigkeit.'],
        ['Lamellengrafit, Brinellhärte 200 HB', 'Bei der Härte steht HB im Namen, zum Beispiel EN-GJL-HB195.'],
      ]) : wahl('f) Was sagt der Werkstoff EN-GJS-400-18?', o[0], 'Kugelgrafit, Zugfestigkeit 400 N/mm², Dehnung 18 %', [
        ['Lamellengrafit, Zugfestigkeit 400 N/mm², Dehnung 18 %', 'Lamellengrafit heisst GJL, zum Beispiel EN-GJL-200.'],
        ['Kugelgrafit, Streckgrenze 400 N/mm², Dehnung 18 %', 'Die erste Zahl ist die Mindestzugfestigkeit, nicht die Streckgrenze.'],
        ['Kugelgrafit, Zugfestigkeit 400 N/mm², Härte 18 HRC', 'Die zweite Zahl ist die Bruchdehnung in Prozent.'],
      ]),
    ];
  },
  fehler: ({ m, g }) => { const R = B.rohB(m), T = gussToleranz(R, g); return [
    { ask: 0, v: m.H + 2 * m.zF, msg: 'Nur unten liegt eine bearbeitete Fläche. Die Zugabe zählt einmal.' }, { ask: 1, v: m.b + m.zN, msg: 'Beide Stirnseiten werden bearbeitet.' }, { ask: 2, v: m.D + 2 * m.zB, msg: 'Eine Bohrung ist roh kleiner, nicht grösser.' }, { ask: 2, v: m.D - m.zB, msg: 'Die Zugabe zählt am Durchmesser zweimal.' },
    { ask: 4, v: Number((m.zN - T / 2).toFixed(2)), msg: 'T/2 fehlt an der ganzen Breite. Je Stirnseite ist es die Hälfte davon.' },
  ].filter((f) => f.v > 0); },
  tipps: () => ['Skizziere das Fertigteil und zeichne die Zugabe aussen dazu, in der Bohrung innen.', 'T: Zeile nach dem Rohmass der Nabenbreite, Spalte nach DCTG.', 'Schlechtester Fall: Die Nabe kommt mit dem Mindestmass aus der Giesserei.'],
  loesung: ({ m, g, w }) => { const R = B.rohB(m), T = gussToleranz(R, g); return [`a) ${eq(`${m.H} + ${m.zF} = ${B.rohH(m)} mm`)}`, `b) ${eq(`${m.b} + 2 · ${m.zN} = ${R} mm`)}`, `c) ${eq(`${m.D} − 2 · ${m.zB} = ${B.rohD(m)} mm`)}`, `d) Nennmass ${R} mm, DCTG ${g}: ${eq(`T = ${fmt(T, 1)} mm`)}`, `e) Mindestmass ${fmt(R - T / 2, 2)} mm. ${eq(`(${fmt(R - T / 2, 2)} − ${m.b}) : 2 = ${fmt(zMin(R, T, m.b), 2)} mm`)}`, `f) ${GUSSEISEN[w]}`]; },
});

const mzg14 = task({
  id: 'mzg14', karte: 'guss', stufe: 3, familie: 'kette', src: NA('534 und 561'), title: 'Prüfung: Fertigteil ganz lesen',
  gen: () => ({ m: bockMass(), o: misch() }),
  draw: (p) => B.bock('fertig', { m: p.m, rohkontur: true, angaben: true }),
  text: () => 'Zeichnung «Lagerbock bearbeitet». Beantworte alle Fragen aus dem Blatt.',
  asks: ({ m, o }) => [
    wahl('a) Was zeigt die Strich-Zweipunktlinie unter dem Fuss?', o[0], 'die Kontur des Rohteils', [
      ['die Kontur der Unterlage', 'Ein angrenzendes Teil zeichnet man auch so. Hier steht aber das Hilfsmass der Zugabe dabei.'],
      ['die Lage der Teilungsebene', 'Die Teilungsebene ist eine schmale Volllinie mit Raute.'],
      ['die verdeckte Fusskante', 'Verdeckte Kanten sind Strichlinien.'],
    ]),
    zahl('b) Dicke des Fusses vor dem Fräsen', B.FUSS.h + m.zF),
    zahl('c) Höchstmass der grossen Bohrung', m.D + H7[m.D] / 1000, 'mm', 3),
    zahl('d) So weit darf ihre Achse vom genauen Ort weg sein', 0.05, 'mm', 2),
    wahl('e) Warum stehen 120 und 60 in Klammern?', o[1], 'Sie sind schon auf dem Rohteil-Blatt bemasst.', [
      ['Sie werden erst bei der Montage gemessen.', 'Fuss und Breite sind gegossen. Bei der Montage ändert sich nichts.'],
      ['Sie sind theoretisch genau und ohne Toleranz.', 'Theoretisch genaue Masse stehen in einem Rahmen, nicht in Klammern.'],
      ['Sie dürfen beliebig gross ausfallen.', 'Für sie gilt die Gusstoleranz vom Rohteil-Blatt.'],
    ]),
    zahl('f) Abstand einer Lochachse von der Mittelebene B', B.FUSS.a / 2),
  ],
  fehler: ({ m }) => [{ ask: 1, v: B.FUSS.h - m.zF, msg: 'Vor dem Fräsen ist mehr Werkstoff da, nicht weniger.' }, { ask: 3, v: 0.1, msg: '⌀0,1 ist der Durchmesser der Zone. Vom genauen Ort aus zählt der Radius.' }],
  tipps: ({ m }) => ['Suche beim Fuss rechts das Mass in Klammern.', `TB, Bohrung H7: Zeile «über 30 bis 50» für ⌀${m.D}.`, 'Runde Toleranzzone: Abweichung nach jeder Seite höchstens der halbe Durchmesser.'],
  loesung: ({ m }) => ['a) Rohkontur. Die Zahl in Klammern ist die Zugabe.', `b) ${eq(`${B.FUSS.h} + ${m.zF} = ${B.FUSS.h + m.zF} mm`)}`, `c) H7 = +${fmt(H7[m.D] / 1000, 3)} / 0: ${eq(`${m.D} + ${fmt(H7[m.D] / 1000, 3)} = ${fmt(m.D + H7[m.D] / 1000, 3)} mm`)}`, `d) ${eq('⌀0,1 : 2 = 0,05 mm')}`, 'e) Hilfsmasse: Die Flächen sind gegossen und auf dem Rohteil-Blatt bemasst.', `f) ${eq(`${B.FUSS.a} : 2 = ${B.FUSS.a / 2} mm`)}. Die Löcher liegen symmetrisch zu B.`],
});

export const GUSS_TASKS: Task[] = [mzg1, mzg2, mzg3, mzg4, mzg5, mzg6, mzg7, mzg8, mzg9, mzg10, mzg11, mzg12, mzg13, mzg14];
