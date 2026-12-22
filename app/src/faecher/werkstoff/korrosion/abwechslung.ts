// Abwechslung Runde 2 (22.12.2026): Spannungsreihe als Zahlenstrahl, Wägeversuch auswerten, Verschraubung skizzieren.
// Basis: Normalpotenziale TB S. 210, Dichte TB S. 124–125. Massen und Dicken sind Werte der Aufgabe.
import { task, type Task } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm, type Pkt } from '../fe-c/bilder-abwechslung';
import * as B from './bilder';
import { anode, katode, metall, spannung } from './daten';
import { isoliert } from './bilder-abwechslung';

const vz = (e: number) => (e > 0 ? '+' : '−') + fmt(Math.abs(e), 2);

type P32 = { a: string; b: string; o: number[][] };
const K32: Task = task<P32>({
  id: 'k32', karte: 'element', stufe: 2, familie: 'umgekehrt', title: 'Spannungsreihe als Zahlenstrahl zeichnen', src: 'Werte nach TB S. 210',
  gen: erst<P32>({ a: 'Al', b: 'Cu', o: [[1, 0, 2]] }, () => { const [a, b] = pick([['Al', 'Cu'], ['Zn', 'Cu'], ['Fe', 'Cu'], ['Al', 'Fe'], ['Zn', 'Fe'], ['Mg', 'Fe'], ['Fe', 'Ag']]); return { a, b, o: ord(3) }; }),
  text: (p) => { const A = metall(p.a), K = metall(p.b); return `In einer feuchten Maschinenhalle berühren sich ein Teil aus ${A.name} und eines aus ${K.name}. Hol die beiden Normalpotenziale im Tabellenbuch (Bild «Spannungsreihe der Metalle»). Zeichne einen waagrechten Zahlenstrahl von −2,5 V bis +1 V, <b>4 cm für 1 V</b>. Zeichne 0 V und beide Metalle ein. a) Potenzial von ${A.name}? b) Potenzial von ${K.name}? (Vorzeichen eingeben) c) Wie viele Zentimeter liegen die Punkte auseinander? d) Welches Metall wird zerstört?`; },
  asks: (p) => {
    const A = metall(p.a), K = metall(p.b);
    return [
      { k: `a) ${A.name}`, unit: 'V', v: A.e, exakt: true, d: 2, neg: true },
      { k: `b) ${K.name}`, unit: 'V', v: K.e, exakt: true, d: 2, neg: true },
      { k: 'c) Abstand', unit: 'cm', v: spannung(p.a, p.b) * 4, tol: 0.03, d: 1 },
      W('d) zerstört wird', p.o[0], metall(anode(p.a, p.b)).name, [
        [metall(katode(p.a, p.b)).name, 'Es liegt weiter rechts, ist also edler. Zerstört wird das unedlere Metall links.'],
        ['keines von beiden', 'Zwei verschiedene Metalle, Kontakt und Feuchtigkeit: Das ist ein galvanisches Element.'],
      ]),
    ];
  },
  fehler: (p) => {
    const a = metall(p.a).e, b = metall(p.b).e, U = spannung(p.a, p.b);
    return [
      { ask: 0, v: -a, msg: 'Vorzeichen prüfen: Unedle Metalle liegen links von 0 V.' },
      { ask: 2, v: U, msg: 'Das ist die Spannung in Volt. Der Massstab ist 4 cm für 1 V.' },
      { ask: 2, v: Math.abs(a + b) * 4, msg: 'Der Abstand ist der Unterschied der Potenziale. Minus minus ergibt plus.' },
    ];
  },
  tipps: () => ['Links von 0 V stehen die unedlen Metalle (minus), rechts die edlen (plus).', 'Abstand in Volt = rechter Wert − linker Wert. Achte auf die Vorzeichen.', 'Mal 4 gibt Zentimeter. Miss auf deinem Zahlenstrahl nach.'],
  loesung: (p) => {
    const a = metall(p.a), b = metall(p.b), U = spannung(p.a, p.b);
    return [
      `Formel ohne Zahlen: ${eq('U = E_edler − E_unedler')} und ${eq('Abstand = U · Massstab')}`,
      `a) ${a.name}: <b>${vz(a.e)} V</b>. b) ${b.name}: <b>${vz(b.e)} V</b>.`,
      `c) ${eq(`U = ${vz(b.e)} V − (${vz(a.e)} V) = ${fmt(U, 2)} V`)}, ${eq(`${fmt(U, 2)} V · 4 cm/V = <b>${fmt(U * 4, 1)} cm</b>`)}`,
      `d) <b>${metall(anode(p.a, p.b)).name}</b> liegt links, ist unedler und geht in Lösung. Je weiter die Punkte auseinander liegen, desto grösser ist die Spannung und desto grösser die Gefahr.`,
    ];
  },
  loesungsbild: (p) => B.spannungsreihe({ hervor: [p.a, p.b] }),
});

/** Massen einer Probe 100 × 50 × 4 mm zu Beginn und nach 1, 2, 3 Jahren in g. */
export const PROBEN: number[][] = [[157, 152.3, 148.8, 146], [157, 153.4, 150.7, 148.6], [157, 151, 146.6, 143.1]];
const RHO = 7.85, A33 = 100;
const s33 = (z: number[]) => ((z[0] - z[3]) / (RHO * A33)) * 10;
type P33 = { i: number; o: number[][] };
const K33: Task = task<P33>({
  id: 'k33', karte: 'ursachen', stufe: 3, familie: 'kette', title: 'Drei Jahre im Regen: Wie viel Stahl ist weg?', src: 'Dichte nach TB S. 124–125',
  gen: erst<P33>({ i: 0, o: [[1, 0, 2]] }, () => ({ i: pick([0, 1, 2]), o: ord(3) })),
  text: (p) => `Ein Blech aus unlegiertem Stahl, 100 × 50 × 4 mm, hängt ungeschützt im Freien. Jedes Jahr wird der Rost entfernt, gewogen und das Blech wieder aufgehängt:<table class="tabelle"><tr><th>Jahr</th><th>Masse in g</th></tr>${PROBEN[p.i].map((x, i) => `<tr><td>${i}</td><td>${fmt(x, 1)}</td></tr>`).join('')}</table>Annahme: Das Blech rostet auf beiden grossen Flächen gleich stark. Die schmalen Kanten vernachlässigst du. a) Hol die Dichte von unlegiertem Stahl im Tabellenbuch (Stoffwerte von festen Stoffen). b) Wie viel Stahl ist in drei Jahren weggerostet? c) Wie dick ist die verlorene Schicht auf jeder Seite? d) Wie verläuft der Verlust von Jahr zu Jahr?`,
  asks: (p) => {
    const z = PROBEN[p.i];
    return [
      { k: 'a) ρ', unit: 'kg/dm³', v: RHO, exakt: true, d: 2 },
      { k: 'b) Δm', unit: 'g', v: +(z[0] - z[3]).toFixed(1), tol: 0.005, d: 1 },
      { k: 'c) Schicht pro Seite', unit: 'mm', v: s33(z), tol: 0.03, d: 3 },
      W('d) Verlust pro Jahr', p.o[0], 'Er wird jedes Jahr kleiner.', [
        ['Er wird jedes Jahr grösser.', 'Rechne die Unterschiede von Zeile zu Zeile aus: Sie nehmen ab.'],
        ['Er bleibt jedes Jahr gleich.', 'Dann müsste die Masse jedes Jahr um gleich viel sinken.'],
      ]),
    ];
  },
  fehler: (p) => {
    const z = PROBEN[p.i], s = s33(z);
    return [
      { ask: 1, v: +(z[0] - z[1]).toFixed(1), msg: 'Das ist nur der Verlust im ersten Jahr. Gefragt sind alle drei Jahre.' },
      { ask: 2, v: 2 * s, msg: 'Das Blech rostet auf zwei Flächen. Rechne mit beiden zusammen: 2 · 100 mm · 50 mm.' },
      { ask: 2, v: s / 10, msg: 'Das sind Zentimeter. Für Millimeter mal 10.' },
    ];
  },
  tipps: () => ['Skizziere das Blech mit einer dünnen Schicht oben und einer unten.', 'Verlorenes Volumen = Δm : ρ. Es ist auch: beide Flächen zusammen mal Schichtdicke.', '7,85 kg/dm³ = 7,85 g/cm³. Rechne alles in cm, am Schluss in mm.'],
  loesung: (p) => {
    const z = PROBEN[p.i], d = z[0] - z[3], n = [0, 1, 2].map((i) => fmt(z[i] - z[i + 1], 1));
    return [
      `Formel ohne Zahlen: ${eq('Δm = ρ · A · s')}, also ${eq('s = Δm : (ρ · A)')}`,
      `a) ${m('ρ = <b>7,85 kg/dm³</b>')} = 7,85 g/cm³.`,
      `b) ${eq(`Δm = ${fmt(z[0], 1)} g − ${fmt(z[3], 1)} g = <b>${fmt(d, 1)} g</b>`)}`,
      `c) ${l('A = 2 · 10 cm · 5 cm = 100 cm²')}, ${eq(`s = ${fmt(d, 1)} g : (7,85 g/cm³ · 100 cm²) = ${fmt(s33(z) / 10, 4)} cm = <b>${fmt(s33(z), 3)} mm</b>`)}`,
      `d) Verlust: ${n.join(' g, ')} g. <b>Er wird jedes Jahr kleiner.</b> Bei dieser Probe wurde die Oberfläche mit der Zeit etwas träger. Ganz aufhören tut das Rosten nicht.`,
    ];
  },
  loesungsbild: (p) => { const z = PROBEN[p.i]; return diagramm({ titel: 'Masse des Blechs über drei Jahre', x: { von: 0, bis: 3, schritt: 1, text: 't in Jahren' }, y: { von: 140, bis: 160, schritt: 5, text: 'm in g' }, serien: [{ pts: z.map((x, i): Pkt => [i, x]), punkte: true }], marken: [{ x: 3, y: z[3], t: `−${fmt(z[0] - z[3], 1)} g in 3 Jahren`, dx: -8, dy: 28, anker: 'end', punkt: false }] }); },
});

type P34 = { t: number; h: number; o: number[][] };
const U34 = 1.6;
const K34: Task = task<P34>({
  id: 'k34', karte: 'schutz', stufe: 2, familie: 'begruenden', title: 'Alublech auf Stahlträger: richtig trennen',
  gen: erst<P34>({ t: 4, h: 8, o: [[1, 0, 2]] }, () => ({ t: pick([3, 4, 5]), h: pick([6, 8, 10]), o: ord(3) })),
  text: (p) => `Aussen an einer Maschine wird ein Aluminiumblech (${p.t} mm dick) auf einen Stahlträger (${p.h} mm dick) geschraubt. Schraube M8, Scheibe unter dem Kopf (${fmt(U34, 1)} mm) und Mutter sind aus Stahl. Die Mutter liegt direkt am Träger an. Skizziere die Verschraubung im Schnitt. a) An wie vielen Stellen kann Aluminium ohne Schutz Stahl berühren? Zähle Scheibe, Schaft und Träger je einmal. b) Neu kommen dazu: eine Isolierfolie unter das Blech, eine Isolierscheibe unter die Stahlscheibe und eine Isolierhülse um den Schaft, alle 1 mm dick. Welchen Durchmesser braucht die Bohrung im Alublech mindestens? c) Wie gross wird die Klemmlänge (von der Kopfauflage bis zur Mutter)? d) Was würde ohne Isolierung zerstört?`,
  asks: (p) => [
    { k: 'a) Kontaktstellen', unit: '', v: 3, exakt: true, d: 0 },
    { k: 'b) Bohrung ⌀', unit: 'mm', v: 10, exakt: true, d: 0 },
    { k: 'c) Klemmlänge', unit: 'mm', v: +(U34 + 1 + p.t + 1 + p.h).toFixed(1), tol: 0.003, d: 1 },
    W('d) zerstört', p.o[0], 'das Aluminiumblech an der Schraube', [
      ['die Stahlschraube am Aluminiumblech', 'Stahl ist edler als Aluminium. Zerstört wird immer das unedlere Metall.'],
      ['der Stahlträger am Aluminiumblech', 'Der Träger ist aus Stahl, also edler. Aluminium schützt ihn sogar und opfert sich.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: 2, msg: 'Geh den Schnitt durch: oben die Scheibe, in der Bohrung der Schaft, unten der Träger.' },
    { ask: 1, v: 9, msg: 'Die Hülse liegt links und rechts vom Schaft. Die Wanddicke zählt zweimal.' },
    { ask: 2, v: +(U34 + p.t + p.h).toFixed(1), msg: 'Die Isolierscheibe und die Folie fehlen noch, je 1 mm.' },
    { ask: 2, v: p.t + p.h, msg: 'Es fehlen Stahlscheibe, Isolierscheibe und Folie.' },
  ],
  tipps: () => ['Zeichne von oben nach unten: Kopf, Scheibe, Blech, Träger, Mutter.', 'Bohrung = Schaft + 2 · Wanddicke der Hülse. Rechne mit Schaft 8 mm und ohne Spiel.', 'Klemmlänge = alle Dicken zwischen Kopf und Mutter zusammenzählen.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('d_Bohrung = d + 2 · s_Hülse')} und ${eq('l = Summe aller Dicken')}`,
    'a) Scheibe–Blech, Schaft–Bohrungswand, Träger–Blech: <b>3 Stellen</b>. Bleibt eine davon offen, nützen die anderen Isolierungen nichts.',
    `b) ${l('d = 8 mm + 2 · 1 mm = <b>10 mm</b>')} (dazu in der Praxis etwas Spiel)`,
    `c) ${l(`l = ${fmt(U34, 1)} + 1 + ${p.t} + 1 + ${p.h} = <b>${fmt(U34 + 2 + p.t + p.h, 1)} mm</b>`)}`,
    'd) <b>Das Aluminiumblech.</b> Aluminium ist unedler als Eisen. Mit Regenwasser entsteht ein galvanisches Element (Kontaktkorrosion).',
  ],
  loesungsbild: (p) => isoliert(p.t, p.h, U34),
});

export const ABWECHSLUNG: Task[] = sauber([K32, K33, K34]);
