// Probeklausur «Darstellende Geometrie» (30 P). Stoff: TopDesign Kap. 14 (S. 231–239) und Kap. 15 (S. 241–266). Eigene Worte, eigene Teile und Werte.
import { formelZeile, istFormel } from '../../../core/formel';
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  ABW_ARTEN, BLECH_ARTEN, ECK_ARTEN, KLAPP_FEHLER, PH, blechBild, blechFlaeche, blechHoehe, bolzen, bolzenBild, durchstoss, eckBild, eckTiefe, halbeBreite, kegelBild, kegelR, klappBild, klappLaenge,
  pfostenBild, randPunkt, scheitel, staebeBild, stutzenBild, uebLaengen, uebergangBild, wahrIn,
  type AbwArt, type Aus, type Blech, type BlechArt, type Bolzen, type EckArt, type Kegel, type KlappFehler, type Pfosten, type Strecke, type Uebergang, type Wo,
} from './klausur-bilder';

const SRC = 'Probeklausur, Stoff TopDesign';
const ord = (n: number) => [...Array(n)].map(() => mische(4));
const mm = (v: number, d = 1) => `${fmt(v, Number.isInteger(+v.toFixed(d)) ? 0 : d)} mm`;
const b = (t: string) => `<b>${t}</b>`;
const ABCD = ['A', 'B', 'C', 'D'];
/** Bildauswahl A bis D. o = Reihenfolge der Bilder, art = richtiges Bild. */
const bildwahl = <T extends string>(k: string, o: T[], art: T, why: Partial<Record<T, string>>) =>
  ({ kind: 'choice' as const, k, opts: ABCD, a: o.indexOf(art), why: o.map((x) => (x === art ? undefined : why[x])) });
/** Fehlwerte weglassen, die zu nahe bei der richtigen Antwort liegen. */
const klar = (f: { ask: number; v: number; msg: string }[], soll: number[]) => f.filter((x) => x.v > 0 && Math.abs(x.v - soll[x.ask]) > 0.04 * soll[x.ask]);

// ----------------------------------------------------------------- Werte
export const BOLZEN: Bolzen[] = [{ d: 40, lD: 60 }, { d: 50, lD: 70 }, { d: 60, lD: 45 }, { d: 40, lD: 30 }, { d: 50, lD: 35 }, { d: 30, lD: 48 }];
export const STAEBE: Record<Wo, Strecke[]> = {
  V: [[[43, 22, 14], [17, 22, 40]], [[43, 28, 38], [17, 28, 14]]],
  D: [[[43, 12, 24], [17, 40, 24]], [[43, 38, 30], [17, 12, 30]]],
  SL: [[[28, 40, 14], [28, 12, 40]], [[26, 38, 40], [26, 12, 14]]],
  keine: [[[43, 38, 14], [17, 14, 40]], [[43, 14, 38], [17, 40, 14]]],
};
export const SEILE: Strecke[] = [[[70, 50, 10], [20, 30, 55]], [[80, 45, 15], [20, 20, 60]], [[75, 40, 60], [15, 15, 12]], [[60, 50, 55], [20, 20, 15]]];
/** Pfosten (x von/bis, y von/bis) und Seil AB. In gen() steigt oder fällt das Seil und liegt verschieden hoch. */
export const PFOSTEN: Pfosten[] = [
  { x: [40, 100], y: [15, 75], A: [140, 30, 20], B: [10, 95, 85] },
  { x: [40, 100], y: [15, 75], A: [140, 30, 20], B: [20, 60, 80] },
  { x: [40, 100], y: [25, 85], A: [140, 70, 20], B: [10, 5, 85] },
  { x: [40, 90], y: [10, 60], A: [130, 20, 15], B: [10, 80, 75] },
];
export const KEGEL: Kegel[] = [{ D: 120, h: 90, e: 20, z: 30 }, { D: 100, h: 100, e: 15, z: 40 }, { D: 120, h: 120, e: 24, z: 50 }, { D: 80, h: 100, e: 16, z: 25 }, { D: 100, h: 80, e: 20, z: 24 }, { D: 140, h: 105, e: 28, z: 30 }];
export const UEBERGANG: Uebergang[] = [{ D: 140, a: 60, h: 120 }, { D: 140, a: 80, h: 120 }, { D: 160, a: 60, h: 100 }, { D: 120, a: 50, h: 90 }, { D: 200, a: 90, h: 150 }, { D: 180, a: 80, h: 140 }];
export const BLECHE: Blech[] = [{ b: 80, b2: 50, dy: 48, dz: 64 }, { b: 75, b2: 45, dy: 45, dz: 60 }, { b: 80, b2: 40, dy: 50, dz: 70 }, { b: 70, b2: 40, dy: 42, dz: 56 }, { b: 78, b2: 52, dy: 40, dz: 60 }];

const WO: Record<Wo, string> = { V: 'Vorderansicht', D: 'Draufsicht', SL: 'Seitenansicht von links', keine: 'in keiner Ansicht' };
const WO_REGEL: Record<Wo, string> = {
  V: 'A′B′ liegt in der Draufsicht parallel zur x-Achse. A und B haben das gleiche y.',
  D: 'A″B″ liegt in der Vorderansicht parallel zur x-Achse. A und B haben das gleiche z.',
  SL: 'A″B″ und A′B′ stehen beide senkrecht. A und B haben das gleiche x.',
  keine: 'Kein x, y oder z ist an beiden Enden gleich. Der Stab ist in jeder Ansicht verkürzt.',
};
const WO_WHY: Record<Wo, string> = {
  V: 'Für die Vorderansicht muss A′B′ in der Draufsicht parallel zur x-Achse liegen.',
  D: 'Für die Draufsicht muss A″B″ in der Vorderansicht parallel zur x-Achse liegen.',
  SL: 'Für die Seitenansicht müssen A″B″ und A′B′ beide senkrecht stehen.',
  keine: 'Doch, eine Ansicht zeigt die wahre Länge. Eine Koordinate ist an beiden Enden gleich.',
};
const KLAPP: Record<KlappFehler, string> = { y: 'Er trägt den Abstand y statt der Höhe z ab.', seiten: 'Er trägt die Höhen nach zwei Seiten ab.', schief: 'Er trägt die Höhen nicht rechtwinklig ab.' };
const KLAPP_GRUND: Record<KlappFehler, string> = {
  y: 'Seine Zahlen sind y_A und y_B. In der Draufsicht braucht es die Höhen z_A und z_B.',
  seiten: 'Seine zwei Linien liegen auf verschiedenen Seiten von A′B′. Beide gehören auf die gleiche Seite.',
  schief: 'Seine Linien liegen parallel zur y-Achse. Sie müssen rechtwinklig zu A′B′ stehen.',
};
const KLAPP_GUT: Record<KlappFehler, string> = {
  y: 'Seine Zahlen sind die Höhen z_A und z_B. Das ist richtig.',
  seiten: 'Beide Linien gehen nach der gleichen Seite. Das ist richtig.',
  schief: 'Seine Linien stehen rechtwinklig zu A′B′. Das ist richtig.',
};
const AUS: Record<Aus, string> = { vorn: 'vordere Fläche', rechts: 'rechte Fläche', hinten: 'hintere Fläche' };

export const AUSSAGEN: { kap: 14 | 15; t: string; w: boolean; g: string }[] = [
  { kap: 14, t: 'Meistens findet man die Punkte einer Kurve mit Pendelebenen.', w: false, g: 'Am häufigsten nimmt man parallele Hilfsebenen.' },
  { kap: 14, t: 'Vor der Abwicklung braucht es oft zuerst die Schnittlinie.', w: true, g: 'Ist die Schnitt- oder Durchdringungslinie ungenau, wird auch die Abwicklung ungenau.' },
  { kap: 14, t: 'Der Schnitt parallel zur Zylinderachse gibt ein Rechteck.', w: true, g: 'Zwei Seiten sind Mantellinien, zwei Seiten liegen in den Stirnflächen.' },
  { kap: 14, t: 'Ein Zylinderschnitt unter 45° hat in Wahrheit die Form eines Kreises.', w: false, g: 'Nur in der Draufsicht erscheint ein Kreis. In wahrer Grösse ist es eine Ellipse.' },
  { kap: 14, t: 'Die Abwicklung vom Rohr konstruiert man mit Mantellinien.', w: true, g: 'Die Mantellinien überträgt man aus der Vorderansicht in das flache Blech.' },
  { kap: 14, t: 'Zwei Punkte genügen für eine genaue Durchdringungskurve.', w: false, g: 'Es braucht genug Punkte. Je mehr Hilfsebenen, desto genauer wird die Kurve.' },
  { kap: 15, t: 'Zwei Zylinder mit gleichem ⌀ schneiden sich rechtwinklig. Du schaust rechtwinklig auf beide Achsen. Dann erscheint die Durchdringungskurve als Gerade.', w: true, g: 'Bei gleichem ⌀ erscheinen gerade Linien. Bei ungleichem ⌀ erscheint eine Kurve.' },
  { kap: 15, t: 'Ein Schnitt rechtwinklig zur Kegelachse gibt eine Ellipse.', w: false, g: 'Rechtwinklig zur Achse gibt es einen Kreis. Die Ellipse entsteht beim schrägen Schnitt.' },
  { kap: 15, t: 'Einen Übergang ohne gemeinsamen Scheitelpunkt S wickelt man mit dem Dreiecksverfahren ab.', w: true, g: 'Beim Übergang geht das Mantellinien-Verfahren nur, wenn sich alle Mantellinien im Punkt S schneiden.' },
  { kap: 15, t: 'Eine Fläche, die zu keiner Bildebene parallel liegt, erscheint in allen Ansichten verkleinert.', w: true, g: 'Darum muss man ihre wahre Grösse zuerst ermitteln, z. B. durch Paralleldrehen.' },
  { kap: 15, t: 'Ein waagrechter Schnitt durch einen liegenden Zylinder gibt einen Kreis.', w: false, g: 'Der Schnitt liegt parallel zur Zylinderachse. Das gibt ein Rechteck.' },
  { kap: 15, t: 'Beim Dreiecksverfahren nimmt man die Dreiecke direkt aus der Draufsicht.', w: false, g: 'Dort sind sie verkürzt. Jedes Dreieck zeichnet man in wahrer Grösse.' },
];

/** Bild-Erklärung: erster Satz und ab welchem Lösungsschritt das Lösungsbild steht. Der automatische Aufbau nach Farben (Masse, Resultierende, Energie) passt zu diesen Bildern nicht. */
const START: Record<string, [string, number]> = {
  dgk1: ['Oben ist die Vorderansicht, darunter die Draufsicht. Die Schräge in V ist die Schnittfläche, von der Kante her gesehen.', 0],
  dgk2: ['Schau zuerst in die Draufsicht: Eine Ecke vom Zapfen zeigt nach vorn. In der Seitenansicht siehst du, wie tief diese Ecke auf den Zylinder trifft.', 1],
  dgk3: ['Fahre in V dem Bogen von links nach rechts nach. Links ist der Rand am tiefsten, rechts am höchsten.', 1],
  dgk4: ['Bei jedem Stab steht oben die Vorderansicht, unten die Draufsicht. Suche die Linien, die waagrecht oder senkrecht liegen.', 0],
  dgk5: ['Violett ist die Konstruktion von Nils. Prüfe die Zahlen, den Winkel zu A′B′ und die Seite.', 1],
  dgk6: ['In der Vorderansicht siehst du das Blech als Trapez. In der Seitenansicht ist es nur eine schräge Linie.', 1],
  dgk7: ['Folge dem Seil in der Draufsicht von A′ nach B′. Wo trifft es den Umriss vom Pfosten zum ersten und wo zum zweiten Mal?', 0],
  dgk8: ['In V ist die Schnittfläche eine senkrechte Linie. In der Seitenansicht schaust du genau darauf und siehst ihre wahre Form.', 0],
  dgk9: ['Blau ist die Kante EP. Sie geht von der Ecke oben zum Kreis unten und liegt in beiden Ansichten schräg.', 1],
};
const mitStart = (t: Task): Task => {
  const st = START[t.id];
  return st ? { ...t, erklaerung: (p: unknown) => ({ schritte: [{ cap: st[0], bild: () => t.draw!(p) }, ...t.loesung(p).map((cap, i) => ({ cap: istFormel(cap) ? formelZeile([cap]) : cap, bild: () => (i < st[1] ? t.draw!(p) : t.loesungsbild!(p)) }))] }) } : t;
};

const AUFGABEN: Task[] = [
  task<{ p: Bolzen; o: number[][] }>({
    id: 'dgk1', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: `${SRC} Kap. 14.2 (S. 232–233)`,
    title: 'Klausur 1: Schnittwinkel am Bolzen gesucht (4 P)',
    gen: () => ({ p: pick(BOLZEN), o: ord(1) }),
    draw: ({ p }) => bolzenBild(p),
    loesungsbild: ({ p }) => bolzenBild(p, true),
    text: ({ p }) => `Ein liegender Bolzen ⌀${p.d} ist rechts schräg geschnitten. In der Draufsicht ist die Schnittfläche ${p.lD} mm lang. α ist der Winkel zwischen der Schnittebene und der Zylinderachse.`,
    asks: ({ p, o }) => { const q = bolzen(p); return [
      { k: 'a) Winkel α', unit: '°', v: q.al, d: 1 },
      { k: 'b) Wahre Länge der Schnittfläche', unit: 'mm', v: q.w, d: 1 },
      { k: 'c) Winkel α, damit die Schnittfläche in der Draufsicht als Kreis erscheint', unit: '°', v: 45, d: 0, exakt: true },
      wahl('d) Aus welcher Richtung siehst du die wahre Schnittfläche?', o[0], 'rechtwinklig zur Schnittebene', [
        ['rechtwinklig zur Zylinderachse', 'So schaust du in V oder D auf den Bolzen. Dort siehst du nur eine Linie oder eine verkürzte Fläche.'],
        ['parallel zur Zylinderachse', 'So schaust du in der Seitenansicht. Dort ist die Fläche auf die Form vom Kreis verkürzt.'],
        ['parallel zur Schnittebene', 'Dann siehst du die Schnittfläche nur als Linie, wie in V.'],
      ]),
    ]; },
    fehler: ({ p }) => { const q = bolzen(p); return klar([
      { ask: 0, v: 90 - q.al, msg: 'Das ist der Winkel zur Stirnfläche. Der ⌀ ist die Gegenkathete von α.' },
      ...(p.d < p.lD ? [{ ask: 0, v: Math.asin(p.d / p.lD) * 180 / Math.PI, msg: `${p.lD} mm ist die waagrechte Seite, also die Ankathete. Nimm tan.` }] : []),
      { ask: 1, v: p.lD, msg: 'Das ist die verkürzte Länge aus der Draufsicht. Die wahre Länge misst du in V an der Schräge.' },
      { ask: 1, v: p.d + p.lD, msg: 'Zusammenzählen geht nicht. Die Schräge ist die Hypotenuse.' },
    ], [q.al, q.w, 45]); },
    tipps: () => ['In V steckt ein rechtwinkliges Dreieck: Schräge, ⌀ und die Länge aus der Draufsicht.', 'Der ⌀ liegt α gegenüber. Die Länge aus der Draufsicht liegt an α an.', 'Ein Kreis in der Draufsicht heisst: Länge und Breite sind gleich gross.'],
    loesung: ({ p }) => { const q = bolzen(p); return [
      'tan α = d : l_D', `a) tan α = ${mm(p.d)} : ${mm(p.lD)} = ${fmt(p.d / p.lD, 3)}, also α = ${b(`${fmt(q.al, 1)}°`)}`,
      `b) l = √(d² + l_D²) = √((${mm(p.d)})² + (${mm(p.lD)})²) = ${b(mm(q.w))}`,
      `c) Kreis: l_D = d. Dann ist tan α = 1 und α = ${b('45°')}.`,
      `d) Wahr ist die Fläche nur, wenn du ${b('rechtwinklig auf die Schnittebene')} schaust. Im Lösungsbild ist das die Ellipse oben.`,
    ]; },
  }),
  task<{ D: number; e: number; w: EckArt[]; o: number[][] }>({
    id: 'dgk2', karte: 'klausur', stufe: 3, familie: 'bild', src: `${SRC} Kap. 14.3 (S. 235–236)`,
    title: 'Klausur 2: Vierkantzapfen über Eck (3 P)',
    gen: () => { const D = pick([50, 60, 80, 100, 120]); return { D, e: Math.round(0.8 * D), w: mischen(ECK_ARTEN), o: ord(1) }; },
    draw: (p) => eckBild(p, { wahl: p.w }),
    loesungsbild: (p) => eckBild(p, { loes: true }),
    text: (p) => `Auf einem liegenden Zylinder ⌀${p.D} steht ein Vierkantzapfen über Eck. Eine Ecke zeigt also nach vorn. Das Eckmass ist ${p.e} mm. In der Vorderansicht fehlt beim «?» die Durchdringungskante. Unten stehen vier Vorschläge (nur die obere Hälfte vom Zylinder).`,
    asks: (p) => [
      bildwahl('a) Welche Vorderansicht stimmt?', p.w, 'spitz', {
        rund: 'Dieser Bogen gehört zu einem runden Zapfen. Der Vierkant hat vorn eine Ecke. Darum hat die Kante dort eine Spitze.',
        gerade: 'Gerade Linien gäbe es an einer ebenen Fläche. Der Zylinder ist aber rund: Die Kante ist aussen fast flach und wird nach innen steiler.',
        flach: 'Waagrecht wäre die Kante nur auf der obersten Mantellinie. Die vordere Ecke vom Zapfen trifft den Zylinder tiefer.',
      }),
      { k: 'b) Tiefe t: Abstand vom tiefsten Punkt der Kante bis zur obersten Mantellinie vom Zylinder', unit: 'mm', v: eckTiefe(p), d: 1 },
      wahl('c) Eine Hilfsebene liegt parallel zur Vorderansicht. Welche Fläche schneidet sie aus dem Zylinder?', p.o[0], 'Rechteck', [
        ['Kreis', 'Ein Kreis entsteht nur, wenn die Ebene rechtwinklig zur Zylinderachse liegt.'],
        ['Ellipse', 'Eine Ellipse entsteht nur, wenn die Ebene schräg zur Zylinderachse liegt.'],
        ['Trapez', 'Die beiden Mantellinien sind gleich lang und parallel. Die Ecken sind rechtwinklig.'],
      ]),
    ],
    fehler: (p) => klar([
      { ask: 1, v: Math.sqrt((p.D / 2) ** 2 - (p.e / 2) ** 2), msg: 'Das ist die Höhe über der Zylinderachse. Zieh diesen Wert vom Radius ab.' },
      { ask: 1, v: p.D - Math.sqrt(p.D ** 2 - p.e ** 2), msg: 'Rechne mit den halben Massen: Radius und halbes Eckmass.' },
      { ask: 1, v: p.D / 2 - p.e / 2, msg: 'Nur abziehen geht nicht. In der Seitenansicht liegt ein rechtwinkliges Dreieck mit R als Hypotenuse.' },
    ], [0, eckTiefe(p), 0]),
    tipps: () => ['Lies in der Seitenansicht ab, wo die vordere Kante vom Zapfen den Kreis trifft.', 'Links und rechts liegt eine Zapfenecke genau auf der obersten Mantellinie.', 'Dreieck in der Seitenansicht: R ist die Hypotenuse, das halbe Eckmass ist eine Kathete.'],
    loesung: (p) => { const R = p.D / 2, r = p.e / 2, y = Math.sqrt(R * R - r * r); return [
      `a) Richtig ist ${b(ABCD[p.w.indexOf('spitz')])}. Aussen beginnt die Kante auf der obersten Mantellinie. In der Mitte trifft die vordere Zapfenkante den Zylinder am tiefsten.`,
      't = R − √(R² − (e : 2)²)', `b) t = ${mm(R)} − √((${mm(R)})² − (${mm(r)})²) = ${mm(R)} − ${mm(y)} = ${b(mm(R - y))}`,
      `c) Die Ebene liegt parallel zur Zylinderachse. Sie schneidet ein ${b('Rechteck')} aus. Seine obere Kante trifft den Zapfen in zwei Punkten der Durchdringungskante (blaue Punkte).`,
    ]; },
  }),
  task<{ d: number; h0: number; w: AbwArt[] }>({
    id: 'dgk3', karte: 'klausur', stufe: 3, familie: 'bild', src: `${SRC} Kap. 14.4 (S. 237, 239)`,
    title: 'Klausur 3: Abwicklung mit gebogenem Rand (3 P)',
    gen: () => { const d = pick([80, 100, 120, 160]); return { d, h0: Math.round(pick([0.4, 0.5, 0.6]) * d), w: mischen(ABW_ARTEN) }; },
    draw: (p) => stutzenBild(p, { wahl: p.w }),
    loesungsbild: (p) => stutzenBild(p),
    text: (p) => `Ein Stutzen aus dünnem Blech hat ⌀${p.d}. Der obere Rand ist in der Vorderansicht ein Viertelkreis mit R${p.d}. Die Schweissnaht liegt links, an der kürzesten Mantellinie (${p.h0} mm). Du teilst den Umfang in 12 Teile. Linie 0 ist die Naht. Die Blechdicke lässt du weg.`,
    asks: (p) => [
      bildwahl('a) Welche Abwicklung passt?', p.w, 'bogen', {
        gerade: 'Hier steigt der Rand gleichmässig. In V steigt der Bogen links steil und wird dann immer flacher.',
        welle: 'Diese Welle gehört zu einem ebenen, schrägen Schnitt. Sie beginnt flach. Der Bogen beginnt aber steil.',
        naht: 'Hier liegt die Naht an der längsten Mantellinie. Das Blech muss links und rechts am Rand kurz sein.',
      }),
      { k: 'b) Länge L der Abwicklung', unit: 'mm', v: Math.PI * p.d, d: 1 },
      { k: 'c) Länge der Mantellinie 3', unit: 'mm', v: randPunkt(p, Math.PI / 2)[2], d: 1 },
    ],
    fehler: (p) => klar([
      { ask: 1, v: (Math.PI * p.d) / 2, msg: 'Das ist erst der halbe Umfang. Rechne π mal ⌀.' },
      { ask: 2, v: p.h0 + p.d / 2, msg: 'So hoch wäre ein gerader, schräger Schnitt. Der Rand ist aber ein Bogen und liegt höher.' },
      { ask: 2, v: randPunkt(p, Math.PI / 2)[2] - p.h0, msg: 'Der gerade Teil unter dem Bogen fehlt noch.' },
      { ask: 2, v: p.h0 + p.d, msg: 'So lang ist die längste Mantellinie, also Linie 6.' },
    ], [0, Math.PI * p.d, randPunkt(p, Math.PI / 2)[2]]),
    tipps: () => ['Folge dem Rand in V von links nach rechts. Wo steigt er stark, wo kaum noch?', 'Linie 3 liegt vorn in der Mitte. In V siehst du sie auf der Achse.', 'Dreieck in V: Mittelpunkt vom Bogen, Achse, Punkt auf dem Bogen. Die Hypotenuse ist R.'],
    loesung: (p) => { const r = p.d / 2, k = Math.sqrt(p.d ** 2 - r ** 2); return [
      `a) Richtig ist ${b(ABCD[p.w.indexOf('bogen')])}. Links und rechts ist das Blech kurz (Naht). Der Rand steigt zuerst steil und wird in der Mitte (Linie 6) flach.`,
      'L = π · d', `b) L = π · ${mm(p.d)} = ${b(mm(Math.PI * p.d))}`,
      `c) Linie 3 liegt in V auf der Achse, also ${mm(r)} neben dem Mittelpunkt vom Bogen.`,
      `h_3 = h_0 + √(R² − r²) = ${mm(p.h0)} + √((${mm(p.d)})² − (${mm(r)})²) = ${mm(p.h0)} + ${mm(k)} = ${b(mm(p.h0 + k))}`,
    ]; },
  }),
  task<{ st: Strecke[] }>({
    id: 'dgk4', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} Kap. 15.3 (S. 244)`,
    title: 'Klausur 4: Wo sieht man die wahre Länge? (3 P)',
    gen: () => ({ st: mischen(['V', 'D', 'SL', 'keine'] as Wo[]).slice(0, 3).map((a) => pick(STAEBE[a])) }),
    draw: (p) => staebeBild(p.st),
    loesungsbild: (p) => staebeBild(p.st, true),
    text: () => 'Du siehst drei Stäbe AB je in der Vorderansicht (A″B″) und in der Draufsicht (A′B′). In welcher Ansicht erscheint der Stab in wahrer Länge?',
    asks: (p) => p.st.map((s, i) => { const w = wahrIn(s), alle = Object.keys(WO) as Wo[]; return { kind: 'choice' as const, k: `${'abc'[i]}) Stab ${i + 1}`, opts: alle.map((x) => WO[x]), a: alle.indexOf(w), why: alle.map((x) => (x === w ? undefined : WO_WHY[x])) }; }),
    tipps: () => ['Eine Gerade zeigt ihre wahre Länge nur in der Bildebene, zu der sie parallel liegt.', 'Suche die Koordinate, die bei A und B gleich ist: x, y oder z.', 'Gleiches y: Vorderansicht. Gleiches z: Draufsicht. Gleiches x: Seitenansicht.'],
    loesung: (p) => p.st.map((s, i) => { const w = wahrIn(s); return `${'abc'[i]}) Stab ${i + 1}: ${WO_REGEL[w]} Wahre Länge: ${b(WO[w])}.`; }),
  }),
  task<{ st: Strecke; f: KlappFehler; o: number[][] }>({
    id: 'dgk5', karte: 'klausur', stufe: 3, familie: 'fehler', src: `${SRC} Kap. 15.3 (S. 245)`,
    title: 'Klausur 5: Falsch umgeklappt (2 P)',
    gen: () => ({ st: pick(SEILE), f: pick(KLAPP_FEHLER), o: ord(1) }),
    draw: (p) => klappBild(p.st, p.f),
    loesungsbild: (p) => klappBild(p.st, p.f, true),
    text: ({ st: [A, B], st, f }) => `Ein Seil geht von A (${A.join('/')}) nach B (${B.join('/')}), Masse x/y/z in mm. Nils klappt die Strecke in der Draufsicht um (violett). Er misst ${mm(klappLaenge(st, f))}. Das ist nicht die wahre Länge.`,
    asks: (p) => [
      wahl('a) Was macht Nils falsch?', p.o[0], KLAPP[p.f], [
        ...KLAPP_FEHLER.filter((x) => x !== p.f).map((x) => [KLAPP[x], KLAPP_GUT[x]] as [string, string]),
        ['Er vertauscht die Höhen von A und B.', 'Bei A′ steht die Zahl von A, bei B′ die Zahl von B. Das ist richtig.'],
      ]),
      { k: 'b) Wahre Länge w_L', unit: 'mm', v: klappLaenge(p.st, null), d: 1 },
    ],
    fehler: ({ st: [A, B], st, f }) => klar([
      { ask: 1, v: klappLaenge(st, f), msg: 'Das ist die falsche Länge von Nils.' },
      { ask: 1, v: Math.hypot(A[0] - B[0], A[1] - B[1]), msg: 'Das ist erst die Länge in der Draufsicht. Der Höhenunterschied fehlt noch.' },
      { ask: 1, v: Math.hypot(A[0] - B[0], A[2] - B[2]), msg: 'Das ist die Länge in der Vorderansicht. Der Unterschied in y fehlt noch.' },
    ], [0, klappLaenge(st, null)]),
    tipps: () => ['Beim Umklappen in der Draufsicht trägst du an jedem Ende die Höhe z ab.', 'Prüfe drei Dinge: die Zahlen, den rechten Winkel und die Seite.', 'Rechne mit dem Höhenunterschied und der Länge A′B′.'],
    loesung: ({ st: [A, B], st, f }) => { const [x, y, z] = [0, 1, 2].map((i) => Math.abs(A[i] - B[i])), l = Math.hypot(x, y); return [
      `a) ${b(KLAPP[f])} ${KLAPP_GRUND[f]}`, 'w_L = √(l_D² + Δz²)',
      `b) l_D = √(Δx² + Δy²) = √((${mm(x)})² + (${mm(y)})²) = ${mm(l)}`, `w_L = √((${mm(l)})² + (${mm(z)})²) = ${b(mm(klappLaenge(st, null)))}`,
      'Zeichnerisch: z_A und z_B rechtwinklig zu A′B′ auf der gleichen Seite abtragen und verbinden.',
    ]; },
  }),
  task<{ p: Blech; w: BlechArt[] }>({
    id: 'dgk6', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} Kap. 15.4 (S. 247–249)`,
    title: 'Klausur 6: Wahre Fläche vom Deckblech (3 P)',
    gen: () => ({ p: pick(BLECHE), w: mischen(BLECH_ARTEN) }),
    draw: ({ p, w }) => blechBild(p, { wahl: w }),
    loesungsbild: ({ p }) => blechBild(p),
    text: () => 'Ein schräges Deckblech ist in der Vorderansicht und in der Seitenansicht von links gezeichnet. Unten stehen vier Zuschnitte im gleichen Massstab. Sie sind alle gleich breit, nur die Höhe ist verschieden. Die Blechdicke lässt du weg.',
    asks: ({ p, w }) => [
      bildwahl('a) Welcher Zuschnitt zeigt die wahre Fläche?', w, 'wahr', {
        V: 'So sieht das Blech in der Vorderansicht aus. Dort ist es verkürzt.',
        D: 'So sieht das Blech in der Draufsicht aus. Dort ist es verkürzt.',
        summe: 'Dieses Blech ist zu lang. Hier sind die beiden Masse aus der Seitenansicht zusammengezählt.',
      }),
      { k: 'b) Wahre Länge w_L der schrägen Linie in der Seitenansicht', unit: 'mm', v: blechHoehe(p, 'wahr'), d: 1 },
      { k: 'c) Wahre Fläche', unit: 'cm²', v: blechFlaeche(p), d: 1 },
    ],
    fehler: ({ p }) => klar([
      { ask: 1, v: p.dy + p.dz, msg: 'Zusammenzählen geht nicht. Die Schräge ist die Hypotenuse.' },
      { ask: 2, v: ((p.b + p.b2) / 2) * p.dz / 100, msg: 'Das ist die verkürzte Fläche aus der Vorderansicht. Nimm die wahre Länge.' },
      { ask: 2, v: (p.b * blechHoehe(p, 'wahr')) / 100, msg: 'Das Blech ist ein Trapez. Nimm die mittlere Breite.' },
      { ask: 2, v: blechFlaeche(p) * 100, msg: 'Das sind mm². 1 cm² = 100 mm².' },
      { ask: 2, v: blechFlaeche(p) * 10, msg: 'Umrechnung prüfen: 1 cm² = 100 mm².' },
    ], [0, blechHoehe(p, 'wahr'), blechFlaeche(p)]),
    tipps: () => ['In der Seitenansicht erscheint das Blech als Linie. Dort misst du seine wahre Länge.', 'Die Breiten liegen parallel zur x-Achse. Sie sind in der Vorderansicht wahr.', 'Trapezfläche: mittlere Breite mal Höhe. Die Höhe ist hier w_L.'],
    loesung: ({ p, w }) => { const l = blechHoehe(p, 'wahr'); return [
      `a) Richtig ist ${b(ABCD[w.indexOf('wahr')])}. Die Breiten stimmen in der Vorderansicht. Nur die Höhe muss man durch die wahre Länge ersetzen.`,
      'w_L = √(Δy² + Δz²)', `b) w_L = √((${mm(p.dy)})² + (${mm(p.dz)})²) = ${mm(l, 2) === mm(l) ? '' : `${mm(l, 2)} ≈ `}${b(mm(l))}`,
      `c) A = (b_1 + b_2) : 2 · w_L = (${mm(p.b)} + ${mm(p.b2)}) : 2 · ${mm(l, 2)} = ${fmt(blechFlaeche(p) * 100, 0)} mm² = ${b(`${fmt(blechFlaeche(p), 1)} cm²`)}`,
      'Zeichnerisch: Die Linie in der Seitenansicht senkrecht drehen (Paralleldrehen) und die Höhe waagrecht in die Vorderansicht übertragen.',
    ]; },
  }),
  task<{ p: Pfosten; o: number[][] }>({
    id: 'dgk7', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} Kap. 15.5 (S. 250, 253)`,
    title: 'Klausur 7: Seil durch den Holzpfosten (3 P)',
    gen: () => {
      const q = pick(PFOSTEN), s = pick([0, 5, 10]), steigt = pick([true, false]), f = (z: number) => (steigt ? z : q.A[2] + q.B[2] - z) + s;
      return { p: { ...q, A: [q.A[0], q.A[1], f(q.A[2])], B: [q.B[0], q.B[1], f(q.B[2])] }, o: ord(1) };
    },
    draw: ({ p }) => pfostenBild(p),
    loesungsbild: ({ p }) => pfostenBild(p, true),
    text: ({ p }) => `Ein gerades Seil geht von A (${p.A.join('/')}) nach B (${p.B.join('/')}) durch einen Holzpfosten. Masse x/y/z in mm. Der Pfosten ist ${PH} mm hoch. Links tritt das Seil in den Pfosten ein. Im Bild ist das Seil als durchgehende Linie gezeichnet, auch dort, wo es im Holz steckt oder verdeckt ist.`,
    asks: ({ p, o }) => { const q = durchstoss(p); return [
      wahl('a) Durch welche Fläche tritt das Seil wieder aus?', o[0], AUS[q.aus], [
        ...(['vorn', 'rechts', 'hinten'] as Aus[]).filter((x) => x !== q.aus).map((x) => [AUS[x], 'Folge A′B′ in der Draufsicht von links nach rechts. Das Seil verlässt den Pfosten vorher durch eine andere Fläche.'] as [string, string]),
        ['obere Fläche', `Das Seil ist im Pfosten höchstens ${mm(Math.max(q.G[2], q.H[2]))} hoch. Der Pfosten ist höher.`],
      ]),
      { k: 'b) Höhe z vom Eintrittspunkt G', unit: 'mm', v: q.G[2], d: 1 },
      { k: 'c) Höhe z vom Austrittspunkt H', unit: 'mm', v: q.H[2], d: 1 },
    ]; },
    fehler: ({ p }) => { const q = durchstoss(p), re = (p.A[0] - p.x[0]) / (p.A[0] - p.B[0]); return klar([
      { ask: 1, v: q.H[2], msg: 'Das ist der Austritt. Das Seil beginnt links bei A.' },
      { ask: 2, v: q.G[2], msg: 'Das ist der Eintritt. Gesucht ist der zweite Durchstosspunkt.' },
      ...(q.aus === 'rechts' ? [] : [{ ask: 2, v: p.A[2] + (p.B[2] - p.A[2]) * re, msg: 'Du hast mit der rechten Fläche gerechnet. In der Draufsicht verlässt das Seil den Pfosten schon vorher.' }]),
      { ask: 2, v: (q.G[2] + q.H[2]) / 2, msg: 'Das ist die Mitte zwischen den zwei Durchstosspunkten.' },
    ], [0, q.G[2], q.H[2]]); },
    tipps: () => ['Beginne in der Draufsicht. Dort erscheinen alle vier Seitenflächen als Linien.', 'Lote die zwei Schnittpunkte nach oben auf A″B″. Dort liest du die Höhe ab.', 'Rechnen: Welcher Anteil vom ganzen Weg A bis B liegt vor dem Punkt? Die Höhe ändert sich im gleichen Anteil.'],
    loesung: ({ p }) => { const q = durchstoss(p), dz = p.B[2] - p.A[2], vz = dz < 0 ? '−' : '+', yw = q.aus === 'vorn' ? p.y[1] : p.y[0]; return [
      `a) In der Draufsicht verlässt A′B′ den Pfosten durch die ${b(AUS[q.aus])}.`,
      'z_G = z_A + k · (z_B − z_A)',
      `b) Bis x = ${p.x[1]} mm ist der Anteil k = (${p.A[0]} − ${p.x[1]}) : (${p.A[0]} − ${p.B[0]}) = ${fmt(q.tG, 3)}. z_G = ${p.A[2]} ${vz} ${fmt(q.tG, 3)} · ${Math.abs(dz)} = ${b(mm(q.G[2]))}`,
      q.aus === 'rechts' ? `c) Bis x = ${p.x[0]} mm ist k = (${p.A[0]} − ${p.x[0]}) : (${p.A[0]} − ${p.B[0]}) = ${fmt(q.tH, 3)}. z_H = ${p.A[2]} ${vz} ${fmt(q.tH, 3)} · ${Math.abs(dz)} = ${b(mm(q.H[2]))}`
        : `c) Bis y = ${yw} mm ist k = ${Math.abs(yw - p.A[1])} : ${Math.abs(p.B[1] - p.A[1])} = ${fmt(q.tH, 3)}. z_H = ${p.A[2]} ${vz} ${fmt(q.tH, 3)} · ${Math.abs(dz)} = ${b(mm(q.H[2]))}`,
      'Die Hilfsebene steht senkrecht zur Draufsicht und geht durch das Seil. Sie schneidet aus dem Pfosten ein Rechteck (blau). An seinen senkrechten Kanten liegen G″ und H″. Im Holz ist das Seil verdeckt, darum gestrichelt.',
    ]; },
  }),
  task<{ p: Kegel; o: number[][] }>({
    id: 'dgk8', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} Kap. 15.6 (S. 254–255)`,
    title: 'Klausur 8: Kegel mit gerader Fläche (3 P)',
    gen: () => ({ p: pick(KEGEL), o: ord(1) }),
    draw: ({ p }) => kegelBild(p),
    loesungsbild: ({ p }) => kegelBild(p, true),
    text: ({ p }) => `Ein Kegel ⌀${p.D}, ${p.h} mm hoch, ist links parallel zur Achse abgefräst. Die Fläche liegt ${p.e} mm neben der Achse. In der Seitenansicht von links fehlt die Schnittfläche. Ein waagrechter Hilfsschnitt (blau) liegt ${p.z} mm über dem Boden.`,
    asks: ({ p, o }) => [
      { k: 'a) Höhe vom höchsten Punkt der Schnittfläche über dem Boden', unit: 'mm', v: scheitel(p), d: 1 },
      { k: 'b) Breite der Schnittfläche auf dem Hilfsschnitt', unit: 'mm', v: 2 * halbeBreite(p, p.z), d: 1 },
      wahl('c) Die Schnittebene wird gekippt, bis sie parallel zu einer Mantellinie liegt. Welche Kurve entsteht?', o[0], 'Parabel', [
        ['Hyperbel', 'Die Hyperbel gehört zum Schnitt parallel zur Achse. Hier liegt die Ebene parallel zur Mantellinie.'],
        ['Ellipse', 'Für eine Ellipse geht die schräge Ebene ganz durch den Kegel, von einer Seite zur anderen.'],
        ['Kreis', 'Einen Kreis gibt es nur bei einem Schnitt rechtwinklig zur Achse.'],
      ]),
    ],
    fehler: ({ p }) => klar([
      { ask: 0, v: (p.h * 2 * p.e) / p.D, msg: 'Das ist der Abstand bis zur Spitze. Gesucht ist die Höhe über dem Boden.' },
      { ask: 0, v: p.h, msg: 'So hoch ist nur die Spitze. Die Fläche liegt neben der Achse.' },
      { ask: 1, v: halbeBreite(p, p.z), msg: 'Das ist die halbe Breite. Der Punkt liegt vorn und hinten.' },
      { ask: 1, v: 2 * kegelR(p, p.z), msg: 'Das ist der ⌀ vom Hilfsschnitt. Die Fläche liegt aber neben der Achse und ist schmaler.' },
      { ask: 1, v: 2 * halbeBreite(p, 0), msg: 'So breit ist die Fläche am Boden. Der Kegel wird nach oben schmaler.' },
    ], [scheitel(p), 2 * halbeBreite(p, p.z)]),
    tipps: () => ['a) In V siehst du die Fläche als senkrechte Linie. Wo trifft sie die Mantellinie? Der Radius ist dort gleich dem Abstand zur Achse.', 'Der Hilfsschnitt gibt in der Draufsicht einen Kreis. Sein Radius nimmt nach oben gleichmässig ab.', 'Halbe Breite in der Draufsicht: Dreieck mit r als Hypotenuse und dem Abstand zur Achse als Kathete.'],
    loesung: ({ p }) => { const R = p.D / 2, r = kegelR(p, p.z), y = halbeBreite(p, p.z); return [
      'h_S = h · (R − e) : R', `a) h_S = ${mm(p.h)} · (${mm(R)} − ${mm(p.e)}) : ${mm(R)} = ${b(mm(scheitel(p)))}`,
      `b) Radius vom Hilfsschnitt: r = R · (h − z) : h = ${mm(R)} · ${mm(p.h - p.z)} : ${mm(p.h)} = ${mm(r)}`,
      `Breite = 2 · √(r² − e²) = 2 · √((${mm(r)})² − (${mm(p.e)})²) = 2 · ${mm(y, 2)} = ${b(mm(2 * y))}`,
      `c) Parallel zu einer Mantellinie: ${b('Parabel')}. Parallel zur Achse wie im Bild: Hyperbel.`,
    ]; },
  }),
  task<{ p: Uebergang; o: number[][] }>({
    id: 'dgk9', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} Kap. 15.9 (S. 262–266)`,
    title: 'Klausur 9: Lüftungsrohr von rund auf eckig (3 P)',
    gen: () => ({ p: pick(UEBERGANG), o: ord(1) }),
    draw: ({ p }) => uebergangBild(p),
    loesungsbild: ({ p }) => uebergangBild(p, true),
    text: ({ p }) => `Ein Übergang aus Blech verbindet ein Rundrohr ⌀${p.D} (unten) mit einem quadratischen Kanal ${p.a} × ${p.a} mm (oben). Er ist ${p.h} mm hoch. Für die Abwicklung brauchst du die Kante EP. E ist die linke vordere Ecke oben, P liegt auf dem Kreis ganz vorn.`,
    asks: ({ p, o }) => { const q = uebLaengen(p); return [
      wahl('a) Mit welchem Verfahren konstruierst du die Abwicklung?', o[0], 'Dreiecksverfahren', [
        ['Mantellinien-Verfahren', 'Dafür müssten sich alle Mantellinien in einem Punkt S schneiden. Das ist hier nicht so.'],
        ['Kugelkreisverfahren', 'Damit sucht man Punkte einer Durchdringungslinie, keine Abwicklung.'],
        ['Schnittpunktverfahren', 'Damit konstruiert man Durchdringungskanten in der Vorderansicht, keine Abwicklung.'],
      ]),
      { k: 'b) Länge E′P′ in der Draufsicht', unit: 'mm', v: q.l, d: 1 },
      { k: 'c) Wahre Länge der Kante EP', unit: 'mm', v: q.w, d: 1 },
    ]; },
    fehler: ({ p }) => { const q = uebLaengen(p); return klar([
      { ask: 1, v: p.D / 2 - p.a / 2, msg: 'Das ist nur der Abstand nach vorn. E liegt auch seitlich neben P.' },
      { ask: 1, v: Math.hypot(p.D / 2, p.a / 2), msg: 'Die Ecke E liegt nicht auf der Mittellinie. Zieh vom Radius die halbe Kanalseite ab.' },
      { ask: 2, v: p.h, msg: 'Das ist die senkrechte Höhe. Die Kante liegt schräg und ist länger.' },
      { ask: 2, v: Math.hypot(p.h, p.a / 2), msg: 'Das ist die Länge E″P″ in der Vorderansicht. Sie ist verkürzt.' },
    ], [0, q.l, q.w]); },
    tipps: () => ['Schneiden sich die Kanten vom Mantel in einem einzigen Punkt?', 'Von E nach P gehst du in der Draufsicht seitlich und nach vorn. Das gibt ein rechtwinkliges Dreieck.', 'Für die wahre Länge brauchst du die Länge in der Draufsicht und die Höhe.'],
    loesung: ({ p }) => { const q = uebLaengen(p), s = p.a / 2, v = p.D / 2 - p.a / 2; return [
      `a) ${b('Dreiecksverfahren')}: Der Mantel wird in Dreiecke geteilt. Jedes Dreieck zeichnet man in wahrer Grösse an das nächste.`,
      'w_L = √(l_D² + h²)', `b) seitlich ${mm(s)}, nach vorn ${mm(p.D / 2)} − ${mm(p.a / 2)} = ${mm(v)}. l_D = √((${mm(s)})² + (${mm(v)})²) = ${b(mm(q.l))}`,
      `c) w_L = √((${mm(q.l)})² + (${mm(p.h)})²) = ${b(mm(q.w))}`, 'Zeichnerisch: Höhe h senkrecht, l_D waagrecht daneben. Die schräge Verbindung ist die wahre Länge.',
    ]; },
  }),
  task<{ i: number[] }>({
    id: 'dgk10', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} Kap. 14 und 15 (S. 232–265)`,
    title: 'Klausur 10: Regeln der Darstellenden Geometrie (3 P)',
    gen: () => { for (;;) { const n = mischen([...AUSSAGEN.keys()]), i = mischen([14, 15].flatMap((k) => n.filter((x) => AUSSAGEN[x].kap === k).slice(0, 2))), w = i.filter((x) => AUSSAGEN[x].w).length; if (w > 0 && w < 4) return { i }; } },
    text: () => 'Richtig oder falsch?',
    asks: (p) => p.i.map((x, n) => { const { t, w, g } = AUSSAGEN[x]; return { kind: 'choice' as const, k: `${'abcd'[n]}) ${t}`, opts: ['richtig', 'falsch'], a: w ? 0 : 1, why: w ? [undefined, g] : [g, undefined] }; }),
    tipps: () => ['Unterscheide: So sieht es in einer Ansicht aus. So ist es in Wahrheit.', 'Achte auf die Lage der Ebene: rechtwinklig, parallel oder schräg zur Achse.', 'Für jedes Verfahren: Was braucht es, damit es funktioniert?'],
    loesung: (p) => p.i.map((x, n) => `${'abcd'[n]}) ${b(AUSSAGEN[x].w ? 'Richtig' : 'Falsch')}. ${AUSSAGEN[x].g}`),
  }),
];
export const KLAUSUR: Task[] = AUFGABEN.map(mitStart);
