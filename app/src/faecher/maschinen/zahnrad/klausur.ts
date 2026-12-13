// Probeklausur «Zahnräder» im Stil der Klausuren Maschinentechnik (3. Sem., Lehrer BBZ BL):
// Wissensfragen («Nennen Sie …», «Erklären Sie …»), dazu Rechnen nach Machine World 4.5. Eigene Worte, eigene Werte.
// Punkte stehen im Aufgabentitel, total 30 P wie eine Klausur von 25–30 Minuten.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { ord, RF, W } from '../hilfe';
import { ART, ARTEN, getriebeUebersicht, type Art } from '../getriebearten/bilder';
import { FEIN } from './aufgaben';
import * as B from './mw/bilder';

const SRC = 'Probeklausur Zahnräder (Stil Klausur, nach Machine World 4.5)';
const PI = Math.PI;
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
type F2 = [string, string][];

/** Name und Wellenlage der vier Grundformen (MW 4.5.1). */
const LAGE_FALSCH: Record<string, F2> = {
  parallel: [['schneiden sich', 'Das gilt für Kegelräder. Ihre Achsen treffen sich in einem Punkt.'], ['kreuzen sich', 'Gekreuzte Wellen haben Schnecken- und Schraubenradgetriebe.']],
  'schneiden sich': [['parallel', 'Parallel liegen die Wellen beim Stirnradgetriebe.'], ['kreuzen sich', 'Kreuzen heisst: Die Achsen gehen aneinander vorbei, ohne sich zu treffen.']],
  'kreuzen sich': [['parallel', 'Parallel liegen die Wellen beim Stirnradgetriebe.'], ['schneiden sich', 'Schneiden heisst: Die Achsen treffen sich. Hier gehen sie aneinander vorbei.']],
};
const NAME_FALSCH = (a: Art): F2 => ARTEN.filter((x) => x !== a).map((x) => [ART[x].name, `Das ${ART[x].name} sieht anders aus: Wellen ${ART[x].kurz}.`]);

/** Definitionen der Grundbegriffe (MW 4.5.1, eigene Worte). */
const DEF = {
  teilkreis: 'gedachter Kreis, auf dem man den Abstand von Zahn zu Zahn misst',
  teilung: 'Abstand von Zahn zu Zahn, auf dem Teilkreis gemessen',
  modul: 'Teilkreisdurchmesser geteilt durch die Zähnezahl',
  kopfspiel: 'Luft zwischen Kopfkreis des einen und Fusskreis des anderen Rades',
  kopfhoehe: 'Abstand vom Teilkreis bis zum Kopfkreis, so gross wie der Modul',
};
type DK = keyof typeof DEF;
const DNAME: Record<DK, string> = { teilkreis: 'Teilkreis d', teilung: 'Teilung p', modul: 'Modul m', kopfspiel: 'Kopfspiel c', kopfhoehe: 'Kopfhöhe h_a' };
const defFrage = (k: DK, o: number[], x: string) => W(`${x}) ${DNAME[k]}`, o, DEF[k], (Object.keys(DEF) as DK[]).filter((y) => y !== k).slice(0, 3).map((y) => [DEF[y], `Das beschreibt ${DNAME[y].replace(/ .*/, '')}.`]));

/** Aussagen zu Gerad- und Schrägverzahnung (MW 4.5.1, Verzahnungsarten bei Stirnrädern). */
const VZ_AUSSAGEN: [string, boolean, string][] = [
  ['Geradverzahnte Stirnräder laufen leiser als schrägverzahnte.', false, 'Umgekehrt. Bei geraden Zähnen greift jeder Zahn auf der ganzen Breite auf einmal ein. Das gibt Stösse und Lärm.'],
  ['Schrägverzahnte Stirnräder erzeugen eine Axialkraft.', true, 'Die schräge Flanke drückt das Rad auch längs zur Achse. Die Lager müssen diese Kraft aufnehmen.'],
  ['Geradverzahnte Stirnräder haben geringe Reibungsverluste.', true, 'Es gibt kein seitliches Gleiten auf der Flanke. Darum ist die Reibung klein.'],
  ['Schrägverzahnte Räder sind empfindlicher gegen Zahnformfehler als gerade.', false, 'Umgekehrt. Bei schrägen Zähnen sind immer mehrere Zähne im Eingriff. Ein Fehler fällt weniger auf.'],
  ['Pfeil- und Doppelschrägverzahnung heben die Axialkraft auf.', true, 'Die zwei Hälften sind entgegengesetzt schräg. Ihre Axialkräfte sind gleich gross und heben sich auf.'],
  ['Schrägverzahnte Räder eignen sich besser für hohe Drehzahlen.', true, 'Mehrere Zähne tragen gleichzeitig, der Eingriff ist weich. Das ist bei hoher Drehzahl wichtig.'],
  ['Bei geradverzahnten Rädern sind stets mehrere Zähne gleichzeitig im Eingriff.', false, 'Das gilt für schräge Zähne. Gerade Zähne greifen einzeln und auf der ganzen Breite ein.'],
  ['Geradverzahnte Räder sind empfindlich gegen Zahnformfehler.', true, 'Jeder Zahn trägt allein. Ein Formfehler gibt sofort einen Stoss.'],
];

/** Aussagen zu Evolvente und Zykloide (MW 4.5.1, Zahnflankenformen). */
const FL_AUSSAGEN: [string, boolean, string][] = [
  ['Die Evolvente entsteht, wenn eine Gerade auf einem Kreis abrollt.', true, 'Ein Punkt der Geraden zeichnet dabei die Evolvente.'],
  ['Die Evolvente entsteht, wenn ein Kreis auf einer Geraden abrollt.', false, 'Das ist die Orthozykloide. Bei der Evolvente rollt die Gerade auf dem Kreis.'],
  ['Im Maschinen- und Fahrzeugbau verwendet man meist die Evolventenverzahnung.', true, 'Die Werkzeuge sind einfach und günstig. Kleine Fehler im Achsabstand stören kaum.'],
  ['Zykloidenverzahnungen findet man vor allem in mechanischen Uhren.', true, 'Die Zykloide wird in der Feinwerktechnik eingesetzt, zum Beispiel in Uhren.'],
  ['Die Flanken einer Zykloidenverzahnung bestehen aus Epi- und Hypozykloide.', true, 'Der Zahnkopf ist eine Epizykloide (aussen abgerollt), der Zahnfuss eine Hypozykloide (innen abgerollt).'],
  ['Die Zahnflanke soll beim Abwälzen viel Reibung erzeugen, damit nichts rutscht.', false, 'Umgekehrt. Wenig Reibung gibt wenig Verschleiss, Wärme und Lärm. Rutschen verhindern die Zähne (Formschluss).'],
];

/** Vier zufällige Aussagen, mindestens eine richtige und eine falsche. */
const vierAus = (a: [string, boolean, string][]) => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, 4);
    const w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < 4) return idx;
  }
};

export const KLAUSUR: Task[] = [
  // 1) Grundformen (4 P)
  task({
    id: 'zk1', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 1: Grundformen der Zahnradgetriebe (4 P)',
    gen: () => {
      const r = mischen(ARTEN);
      return { r, f: [rng(0, 3, 1), rng(0, 3, 1)], o: ord(4, 3, 4, 3) };
    },
    draw: (p) => getriebeUebersicht(p.r),
    text: () => 'Benennen Sie die Zahnradgetriebe 1 bis 4 und geben Sie die Lage der Wellen zueinander an. Hier fragen wir zwei davon ab, je 1 P für Name und Lage.',
    asks: (p) => {
      const a = p.r[p.f[0]];
      const b0 = p.f[1] === p.f[0] ? (p.f[0] + 1) % 4 : p.f[1];
      const b = p.r[b0];
      return [
        W(`a) Name von Getriebe ${p.f[0] + 1}`, p.o[0], ART[a].name, NAME_FALSCH(a)),
        W(`b) Lage der Wellen bei Getriebe ${p.f[0] + 1}`, p.o[1], ART[a].kurz, LAGE_FALSCH[ART[a].kurz]),
        W(`c) Name von Getriebe ${b0 + 1}`, p.o[2], ART[b].name, NAME_FALSCH(b)),
        W(`d) Lage der Wellen bei Getriebe ${b0 + 1}`, p.o[3], ART[b].kurz, LAGE_FALSCH[ART[b].kurz]),
      ];
    },
    tipps: () => ['Schau, wie die zwei Wellen zueinander stehen.', 'Parallel = Stirnräder. Achsen treffen sich = Kegelräder.', 'Achsen gehen aneinander vorbei = Schnecke oder Schraubenräder. Die Schnecke sieht aus wie eine Schraube.'],
    loesung: (p) => [
      ...p.r.map((a, i) => `${i + 1}: ${ART[a].name}, Wellen ${ART[a].kurz}.`),
      'In der Klausur: alle vier mit Name und Wellenlage hinschreiben.',
    ],
  }),

  // 2) Begriffe (3 P)
  task({
    id: 'zk2', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 2: Begriffe am Zahnrad erklären (3 P)',
    gen: () => ({ k: mischen(Object.keys(DEF) as DK[]).slice(0, 3), o: ord(4, 4, 4) }),
    draw: () => B.eingriff({ d: 'd', p: 'p', c: 'c', ha: 'h_a' }),
    text: () => 'Erklären Sie die folgenden Begriffe in einem Satz.',
    asks: (p) => p.k.map((k, i) => defFrage(k, p.o[i], 'abc'[i])),
    tipps: () => ['Teilkreis und Teilung gehören zusammen: Auf dem Teilkreis misst man die Teilung.', 'Der Modul ist eine Länge in mm: d : z.', 'Das Kopfspiel ist Luft am Zahngrund des Gegenrades.'],
    loesung: () => [
      ...(Object.keys(DEF) as DK[]).map((k) => `${DNAME[k]}: ${DEF[k]}.`),
      'Merke: Räder im Eingriff haben den gleichen Modul. Sonst passt die Teilung nicht.',
    ],
  }),

  // 3) Gleicher Modul, Kopfspiel (2 P)
  task({
    id: 'zk3', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 3: Warum gleicher Modul? Wozu Kopfspiel? (2 P)',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.eingriff({ c: 'c' }),
    text: () => 'a) Warum müssen zwei Zahnräder im Eingriff den gleichen Modul haben? b) Welchen Wert wählt man für das Kopfspiel c?',
    asks: (p) => [
      W('a) Grund', p.o[0], 'Nur dann ist die Teilung gleich, und die Zähne passen in die Lücken.', [
        ['Nur dann haben beide Räder die gleiche Zähnezahl.', 'Die Zähnezahlen dürfen verschieden sein. Sonst gäbe es keine Übersetzung.'],
        ['Nur dann ist der Achsabstand ein genormter Wert.', 'Der Achsabstand folgt aus m und den Zähnezahlen. Genormt ist der Modul.'],
        ['Nur dann drehen beide Räder gleich schnell.', 'Die Drehzahlen hängen vom Verhältnis der Zähnezahlen ab, nicht vom Modul.'],
      ]),
      W('b) Kopfspiel c', p.o[1], 'c = 0,1 · m bis 0,3 · m, oft 0,25 · m', [
        ['c = 1 · m, gleich wie die Kopfhöhe', 'Dann wäre die Lücke doppelt so tief wie nötig. Der Zahn würde schwach.'],
        ['c = 0, die Zähne sollen satt aufliegen', 'Ohne Luft am Zahngrund klemmt das Getriebe. Öl und Schmutz brauchen Platz.'],
        ['c = 2,25 · m, gleich wie die Zahnhöhe', 'Das ist die ganze Zahnhöhe h, nicht das Kopfspiel.'],
      ]),
    ],
    tipps: () => ['p = π · m. Gleicher Modul gibt gleiche Teilung.', 'Das Kopfspiel ist ein kleiner Bruchteil des Moduls.'],
    loesung: () => [
      'a) Die Teilung p = π · m hängt nur vom Modul ab. Nur bei gleichem Modul passt Zahn in Lücke.',
      'b) Kopfspiel c = 0,1 … 0,3 · m. Im Unterricht rechnen wir mit c = 0,25 · m. Daraus: h_f = 1,25 · m, h = 2,25 · m.',
    ],
  }),

  // 4) Gerade vs. schräg (4 P)
  task({
    id: 'zk4', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 4: Gerad- oder schrägverzahnt? Richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(VZ_AUSSAGEN) }),
    draw: () => B.zweiRaeder(['gerade', 'schraeg']),
    text: () => 'Beurteilen Sie die Aussagen zu geradverzahnten und schrägverzahnten Stirnrädern mit «richtig» oder «falsch».',
    asks: (p) => p.i.map((i, n) => RF(`${'abcd'[n]}) ${VZ_AUSSAGEN[i][0]}`, VZ_AUSSAGEN[i][1], VZ_AUSSAGEN[i][2])),
    tipps: () => ['Gerade: wenig Reibung, aber laut und empfindlich gegen Formfehler.', 'Schräg: leise, für hohe Drehzahlen, mehrere Zähne im Eingriff, aber Axialkraft.', 'Pfeil- und Doppelschrägverzahnung heben die Axialkraft auf.'],
    loesung: (p) => p.i.map((i) => `${VZ_AUSSAGEN[i][1] ? 'Richtig' : 'Falsch'}: ${VZ_AUSSAGEN[i][0]} ${VZ_AUSSAGEN[i][2]}`),
  }),

  // 5) Laufruhe / Rückwärtsgang (2 P)
  task({
    id: 'zk5', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 5: Rückwärtsgang und Laufruhe erklären (2 P)',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.verzahnung('schraeg', { kraefte: true, fa: 'F_A', fu: 'F_u' }),
    text: () => 'a) Die Räder des Rückwärtsgangs im Auto sind oft geradverzahnt. Woran merkt man das beim Fahren? b) Warum laufen schrägverzahnte Stirnräder ruhiger?',
    asks: (p) => [
      W('a) Man merkt es …', p.o[0], 'am Heulen: Der Rückwärtsgang ist lauter als die Vorwärtsgänge.', [
        ['am Rucken: Das Auto fährt rückwärts nur stossweise.', 'Die Übersetzung bleibt formschlüssig gleich. Es ruckt nicht, es ist nur laut.'],
        ['am Rutschen: Beim Anfahren dreht der Motor hoch.', 'Zahnräder rutschen nicht. Das wäre die Kupplung.'],
        ['an der Wärme: Das Getriebe wird rückwärts heiss.', 'Gerade Zähne haben eher weniger Reibung. Auffällig ist der Lärm.'],
      ]),
      W('b) Grund', p.o[1], 'Es sind stets mehrere Zähne gleichzeitig im Eingriff.', [
        ['Schräge Zähne haben weniger Reibung als gerade.', 'Falsch. Gerade Zähne haben die kleineren Reibungsverluste.'],
        ['Schräge Zähne erzeugen eine Axialkraft, die dämpft.', 'Die Axialkraft dämpft nicht. Sie belastet die Lager zusätzlich.'],
        ['Schräge Zähne haben einen grösseren Modul.', 'Der Modul hat mit der Laufruhe nichts zu tun.'],
      ]),
    ],
    tipps: () => ['Ein gerader Zahn greift auf der ganzen Breite auf einmal ein.', 'Ein schräger Zahn kommt allmählich in den Eingriff. Der nächste ist schon dran, bevor der erste fertig ist.'],
    loesung: () => [
      'a) Der Rückwärtsgang heult hörbar. Gerade Zähne geben bei jedem Eingriff einen kleinen Stoss.',
      'b) Bei schrägen Zähnen sind immer mehrere Zähne im Eingriff. Die Last geht weich von Zahn zu Zahn. Das gibt höhere Laufruhe.',
      'Für die Klausur genügt je ein vollständiger Satz mit Grund.',
    ],
  }),

  // 6) Flankenformen (2 P)
  task({
    id: 'zk6', karte: 'klausur', stufe: 1, familie: 'fehler', src: SRC,
    title: 'Klausur 6: Evolvente und Zykloide (2 P)',
    gen: () => ({ i: vierAus(FL_AUSSAGEN) }),
    draw: () => B.kurve('evolvente'),
    text: () => 'Zahnflanken haben die Form einer Evolvente oder einer Zykloide. Beurteilen Sie die Aussagen mit «richtig» oder «falsch» (je 0,5 P).',
    asks: (p) => p.i.map((i, n) => RF(`${'abcd'[n]}) ${FL_AUSSAGEN[i][0]}`, FL_AUSSAGEN[i][1], FL_AUSSAGEN[i][2])),
    tipps: () => ['Evolvente: Gerade rollt auf Kreis. Zykloide: Kreis rollt ab (auf Gerade, aussen oder innen auf Kreis).', 'Evolvente im Maschinenbau, Zykloide in Uhren.'],
    loesung: (p) => [
      ...p.i.map((i) => `${FL_AUSSAGEN[i][1] ? 'Richtig' : 'Falsch'}: ${FL_AUSSAGEN[i][0]} ${FL_AUSSAGEN[i][2]}`),
      'Anforderung an die Flanke: wenig Reibung (wenig Verschleiss, Wärme, Lärm) und einfache, günstige Werkzeuge.',
    ],
  }),

  // 7) Rad aus Modul und Teilkreis (4 P), Stil MW 4.5.7
  task({
    id: 'zk7', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 7: Zahnrad aus Modul und Teilkreis (4 P)',
    gen: () => { const m = pick([0.75, 1, 1.25, 1.5, 2, 2.5]); return { m, z: rng(21, 64, 1) }; },
    draw: (p) => B.eingriff({ d: 'd', da: 'd_a', df: 'd_f', p: 'p' }),
    text: (p) => `Der Teilkreisdurchmesser eines geradverzahnten Stirnrads mit Modul ${eq('m = ' + mm(p.m))} beträgt ${l('d = ' + mm(p.m * p.z))}. Kopfspiel ${eq('c = 0,25 · m')}. Berechnen Sie a) die Zähnezahl z, b) die Teilung p, c) den Kopfkreisdurchmesser d_a, d) den Fusskreisdurchmesser d_f. Je 1 P.`,
    asks: (p) => [
      { k: 'a) z', unit: '', v: p.z, exakt: true },
      { k: 'b) p', unit: 'mm', v: PI * p.m, d: 3 },
      { k: 'c) d_a', unit: 'mm', v: p.m * (p.z + 2), d: 2, tol: FEIN },
      { k: 'd) d_f', unit: 'mm', v: p.m * (p.z - 2.5), d: 2, tol: FEIN },
    ],
    fehler: (p) => [
      { ask: 1, v: p.m / PI, msg: 'Verkehrt: p = π · m, nicht m : π.' },
      { ask: 2, v: p.m * (p.z + 1), msg: 'Die Kopfhöhe zählt auf beiden Seiten: d_a = d + 2 · m.' },
      { ask: 3, v: p.m * (p.z - 2), msg: 'Das Kopfspiel fehlt: h_f = m + c = 1,25 · m.' },
      { ask: 3, v: p.m * (p.z - 1.25), msg: 'Die Fusshöhe zählt auf beiden Seiten: d_f = d − 2 · h_f.' },
    ],
    tipps: () => ['d = m · z, also z = d : m.', 'p = π · m.', 'd_a = d + 2 · m. d_f = d − 2 · 1,25 · m.'],
    loesung: (p) => {
      const d = p.m * p.z;
      return [
        `geg: m = ${mm(p.m)}, d = ${mm(d)}, c = 0,25 · m · ges: z, p, d_a, d_f`,
        `a) ${eq('z = ' + l('d') + ' : m = ' + mm(d) + ' : ' + mm(p.m) + ' = ' + p.z)}`,
        `b) ${eq(l('p') + ' = π · m = π · ' + mm(p.m) + ' = ' + mm(PI * p.m, 3))}`,
        `c) ${eq(l('d_a') + ' = d + 2 · m = ' + mm(d) + ' + 2 · ' + mm(p.m) + ' = ' + mm(d + 2 * p.m))}`,
        `d) ${eq(l('d_f') + ' = d − 2 · 1,25 · m = ' + mm(d) + ' − ' + mm(2.5 * p.m) + ' = ' + mm(d - 2.5 * p.m))}`,
      ];
    },
  }),

  // 8) Achsabstand und Gegenrad (4 P), Stil MW 4.5.8 / 4.5.9
  task({
    id: 'zk8', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: SRC,
    title: 'Klausur 8: Achsabstand und Zähnezahl des Gegenrads (4 P)',
    gen: () => {
      const m = pick([1.5, 2, 2.5, 3, 4]), z1 = rng(15, 30, 1), z2 = rng(40, 90, 1);
      const m2 = pick([1.5, 2, 2.5, 3]), za = rng(18, 40, 1), zb = rng(45, 100, 1);
      return { m, z1, z2, m2, za, zb, a2: (m2 * (za + zb)) / 2 };
    },
    draw: (p) => B.eingriff(),
    text: (p) => `a) Zwei geradverzahnte Stirnräder mit Modul ${eq('m = ' + mm(p.m))} und den Zähnezahlen ${eq('z_1 = ' + p.z1)} und ${eq('z_2 = ' + p.z2)} sind im Eingriff. Berechnen Sie den Achsabstand a (2 P).<br>b) Bei einem anderen Radpaar ist der Achsabstand ${l('a = ' + mm(p.a2))}. Das erste Rad hat ${eq('z_1 = ' + p.za)} Zähne und den Modul ${eq('m = ' + mm(p.m2))}. Berechnen Sie die Zähnezahl z_2 des zweiten Rads (2 P).`,
    asks: (p) => [
      { k: 'a) a', unit: 'mm', v: (p.m * (p.z1 + p.z2)) / 2, d: 2 },
      { k: 'b) z_2', unit: '', v: p.zb, exakt: true },
    ],
    fehler: (p) => [
      { ask: 0, v: p.m * (p.z1 + p.z2), msg: 'Der Achsabstand ist die Summe der Radien, nicht der Durchmesser: durch 2 teilen.' },
      { ask: 1, v: p.a2 / p.m2 - p.za, msg: 'a ist die halbe Summe der Teilkreise: z_1 + z_2 = 2 · a : m.' },
    ],
    tipps: () => ['a = (d_1 + d_2) : 2 = m · (z_1 + z_2) : 2.', 'Umgestellt: z_1 + z_2 = 2 · a : m.', 'Dann z_2 = 2 · a : m − z_1.'],
    loesung: (p) => [
      `a) ${eq(l('a') + ' = m · (z_1 + z_2) : 2 = ' + mm(p.m) + ' · (' + p.z1 + ' + ' + p.z2 + ') : 2 = ' + mm((p.m * (p.z1 + p.z2)) / 2))}`,
      `b) ${eq('z_1 + z_2 = 2 · ' + l('a') + ' : m = 2 · ' + mm(p.a2) + ' : ' + mm(p.m2) + ' = ' + (p.za + p.zb))}`,
      `${eq('z_2 = ' + (p.za + p.zb) + ' − ' + p.za + ' = ' + p.zb)}. Kontrolle: Die Zähnezahl muss ganz sein.`,
    ],
  }),

  // 9) Beschädigtes Rad, Stil MW 4.5.3 (3 P)
  task({
    id: 'zk9', karte: 'klausur', stufe: 3, familie: 'kette', src: SRC,
    title: 'Klausur 9: Ersatz für ein beschädigtes Rad (3 P)',
    gen: () => ({ m: pick([1.25, 1.5, 2, 2.5, 3]), z: rng(28, 70, 1) }),
    draw: (p) => B.eingriff({ da: 'd_a', d: 'd', df: 'd_f' }),
    text: (p) => `Von einem beschädigten Zahnrad kennt man die Zähnezahl ${eq('z = ' + p.z)} und den gemessenen Kopfkreisdurchmesser ${l('d_a = ' + mm(p.m * (p.z + 2)))}. Kopfspiel ${eq('c = 0,25 · m')}. Berechnen Sie a) den Modul m, b) den Teilkreisdurchmesser d, c) den Fusskreisdurchmesser d_f. Je 1 P.`,
    asks: (p) => [
      { k: 'a) m', unit: 'mm', v: p.m, d: 2 },
      { k: 'b) d', unit: 'mm', v: p.m * p.z, d: 2 },
      { k: 'c) d_f', unit: 'mm', v: p.m * (p.z - 2.5), d: 2, tol: FEIN },
    ],
    fehler: (p) => [
      { ask: 0, v: (p.m * (p.z + 2)) / p.z, msg: 'Gemessen ist der Kopfkreis: m = d_a : (z + 2), nicht d_a : z.' },
      { ask: 2, v: p.m * (p.z - 2), msg: 'Das Kopfspiel fehlt: d_f = d − 2,5 · m.' },
    ],
    tipps: () => ['d_a = m · (z + 2).', 'Also m = d_a : (z + 2). Der Modul muss ein Normwert sein.', 'd = m · z, d_f = d − 2,5 · m.'],
    loesung: (p) => [
      `a) ${eq('m = ' + l('d_a') + ' : (z + 2) = ' + mm(p.m * (p.z + 2)) + ' : ' + (p.z + 2) + ' = ' + mm(p.m))} (Normwert, also stimmt die Messung)`,
      `b) ${eq(l('d') + ' = m · z = ' + mm(p.m) + ' · ' + p.z + ' = ' + mm(p.m * p.z))}`,
      `c) ${eq(l('d_f') + ' = d − 2,5 · m = ' + mm(p.m * p.z) + ' − ' + mm(2.5 * p.m) + ' = ' + mm(p.m * (p.z - 2.5)))}`,
    ],
  }),

  // 10) Vor- und Nachteile, Formschluss (2 P)
  task({
    id: 'zk10', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 10: Eigenschaften von Zahnrädern (2 P)',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.eingriff(),
    text: () => `a) Wie wird die Drehbewegung bei Zahnrädern übertragen? b) Was ändert ein Zahnradpaar neben der Übertragung meistens?`,
    asks: (p) => [
      W('a) Übertragung', p.o[0], 'formschlüssig, darum ohne Schlupf', [
        ['kraftschlüssig, darum ohne Schlupf', 'Kraftschluss (Reibung) hat immer etwas Schlupf. Zahnräder greifen formschlüssig.'],
        ['kraftschlüssig, mit wenig Schlupf', 'So arbeitet ein Riemen oder ein Reibrad.'],
        ['stoffschlüssig, ohne Schlupf', 'Stoffschluss ist Schweissen, Löten, Kleben. Das ist keine Übertragung von Drehbewegung.'],
      ]),
      W('b) Meist geändert', p.o[1], 'Drehzahl, Drehmoment oder Drehrichtung', [
        ['Leistung, Frequenz oder Spannung', 'Die Leistung bleibt (bis auf Verluste) gleich. Frequenz und Spannung sind Elektrotechnik.'],
        ['Modul, Teilung oder Kopfspiel', 'Das sind Masse der Räder, keine Grössen der Bewegung.'],
        ['Werkstoff, Härte oder Schmierung', 'Das sind Eigenschaften der Räder selbst.'],
      ]),
    ],
    tipps: () => ['Formschluss: Teile greifen ineinander. Kraftschluss: Reibung.', 'Merksatz MW: Drehzahl, Drehmoment, Drehrichtung.'],
    loesung: () => [
      'a) Die Zähne greifen ineinander. Die Übertragung ist formschlüssig und ohne Schlupf.',
      'b) Meist ändern sich Drehzahl, Drehmoment oder Drehrichtung.',
      'Vorteile: kein Schlupf, grosse Drehmomente, wenig Platz, hoher Wirkungsgrad. Nachteile: laut, braucht Schmierung, Stösse gehen hart durch, teure Fertigung.',
    ],
  }),
];
