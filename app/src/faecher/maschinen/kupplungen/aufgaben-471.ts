// Fachwörter am Bild zu Aufgabe 4.7.1: alle 8 Kupplungen mit Positionsnummern (eigene Zeichnungen).
// ku38–ku45: je eine Kupplung, ku46: gemischt ohne Namen. Namen der Teile wie in den Beschriftungen aus dem Unterricht (16.12.2026).
import { task, type Task } from '../../../core/types';
import { mischen, pick } from '../../../core/zahl';
import { ord, W } from '../hilfe';
import * as B from './bilder';
import { ACHT, POS, code } from './l471';

type X = [string, string];
const teile = (i: number) => POS[ACHT[i].a]!;
/** Nahe verwandte Fachwörter, die es in dieser Kupplung nicht gibt. */
const FREMD: X[][] = [
  [['Kegelhülse', 'Eine Kegelhülse hat nur die Schalenkupplung mit Kegelhülse.'], ['Zapfenkreuz', 'Ein Zapfenkreuz hat das Kreuzgelenk.']],
  [['Brechbolzen', 'Ein Brechbolzen hat eine Kerbe und schert bei Überlast ab. Hier bleibt der Bolzen ganz.'], ['Zentrierring', 'Der Zentrierring gehört zur Scheibenkupplung.'], ['Gummiwulst', 'Ein Wulst wäre ein Reifen aussen um beide Naben.']],
  [['Kugelschale', 'Die Kugelschale gehört zum Topfgelenk.'], ['Kugelstern', 'Der Kugelstern gehört zum Topfgelenk. Hier gibt es Zähne, keine Kugeln.'], ['Klemmring', 'Hier klemmt nichts. Die Zähne greifen ineinander.']],
  [['Kupplungsnabe mit Bogenzähnen', 'Bogenzähne hat die Bogenzahnkupplung. Hier übertragen Kugeln.']],
  [['Anpressfeder', 'Die Anpressfeder gehört zur Rutschkupplung. Dort presst sie den Reibbelag an.'], ['Gummihülse', 'Hier ist kein Gummi. Darum verträgt die Kupplung auch Hitze.'], ['Membranfeder', 'Die Membranfeder gehört zur Einscheibenkupplung im Auto.']],
  [['Zentrierring', 'Der Zentrierring gehört zur Scheibenkupplung.'], ['Passfeder', 'Hier gibt es keine Passfeder. Die Hülse hält nur durch Reibung.']],
  [['Kugelkäfig', 'Der Kugelkäfig gehört zum Topfgelenk.']],
  [['Gummiwulst', 'Der gewellte Teil ist aus Metall, nicht aus Gummi.'], ['Schiebestück', 'Das Schiebestück gehört zur Gelenkwelle.'], ['Kegelhülse', 'Die Kegelhülse reicht über beide Wellenenden. Hier hat jede Welle ihren eigenen Ring.']],
];
/** Namensfrage für Teil t: Falsch sind andere Teile der gleichen Kupplung und fremde Wörter. */
const namen = (i: number, t: number, k: string, o: number[]) => {
  const eigene = teile(i).map((x, j): [X, number] => [[x[0], `Das ist Nummer ${j + 1}: Es ${x[1]}.`], j]).filter(([, j]) => j !== t);
  return W(k, o, teile(i)[t][0], [...eigene.map(([x]) => x), ...FREMD[i]].slice(0, 3));
};
const zusatz = ['Suche zuerst, was die zwei Hälften verbindet.', 'Blau ist die treibende, grün die getriebene Seite. Gelb liegt dazwischen.'];
const BILD: Record<string, string> = {
  kegelhuelse: ' Die Hülse ist längs geschlitzt. Das sieht man in diesem Schnitt nicht.',
  balg: ' Die Spannringe sind längs geschlitzt. Das sieht man in diesem Schnitt nicht.',
};

export const AUFGABEN_471: Task[] = [
  ...ACHT.map((z, i) => task({
    id: `ku${38 + i}`, karte: 'nicht', stufe: 1, familie: 'bild', title: `Fachwörter am Bild: ${z.name}`, src: 'nach Machine World, Aufgabe 4.7.1 (Beschriftung aus dem Unterricht)',
    gen: () => ({ o: ord(...teile(i).map(() => 4)), t: pick(teile(i).map((_, j) => j)), f: ord(3)[0] }),
    draw: () => B.nummeriert(z.a),
    text: () => `Das Bild zeigt eine Kupplung aus Aufgabe 4.7.1: <b>${z.name}</b>.${BILD[z.a] ?? ''} Benenne die Teile mit den Nummern.`,
    asks: (p) => {
      const T = teile(i), andere = T.map((_, j) => j).filter((j) => j !== p.t).slice(0, 2);
      return [
        ...T.map((_, t) => namen(i, t, `Nummer ${t + 1}`, p.o[t])),
        W(`Was stimmt für Nummer ${p.t + 1}?`, p.f, `Es ${T[p.t][1]}.`, andere.map((j) => [`Es ${T[j][1]}.`, `Das stimmt für Nummer ${j + 1}: ${T[j][0]}.`] as X)),
      ];
    },
    tipps: () => [...zusatz, `Diese Wörter kommen vor: ${[...teile(i).map((x) => x[0])].sort().join(', ')}.`],
    loesung: () => [...teile(i).map((x, j) => `${j + 1} = <b>${x[0]}</b>: Es ${x[1]}.`), `${z.name} = ${code(z)}. ${z.grund}`],
  })),
  task({
    id: 'ku46', karte: 'nicht', stufe: 2, familie: 'bild', title: 'Kupplung erkennen und Teile finden', src: 'nach Machine World, Aufgabe 4.7.1 (Beschriftung aus dem Unterricht)',
    gen: () => { const i = pick(ACHT.map((_, j) => j)); return { i, f: mischen(ACHT.map((_, j) => j).filter((j) => j !== i)).slice(0, 3), t: mischen(teile(i).map((_, j) => j)).slice(0, 2), o: ord(4, 4) }; },
    draw: (p) => B.nummeriert(ACHT[p.i].a),
    text: () => 'Das Bild zeigt eine der 8 Kupplungen aus Aufgabe 4.7.1. Wie heisst sie? Welche Nummer hat das gesuchte Teil?',
    asks: (p) => {
      const z = ACHT[p.i], T = teile(p.i);
      return [
        W('a) Name der Kupplung', p.o[0], z.name, p.f.map((j) => [ACHT[j].name, `${ACHT[j].name}: ${ACHT[j].text}`] as X)),
        ...p.t.map((t, n) => ({
          kind: 'choice' as const, k: `${'bc'[n]}) Welches Teil ${T[t][1]}?`, opts: T.map((_, j) => `Nummer ${j + 1}`), a: t,
          why: T.map((x, j) => (j === t ? undefined : `Nummer ${j + 1} ist: ${x[0]}. Es ${x[1]}.`)),
        })),
        W('d) Lösung nach 4.7.1', p.o[1], code(z), ['S, F, T', 'D, F, T', 'E, F, V', 'S, K, T', 'E, F, V, T'].filter((c) => c !== code(z)).slice(0, 3).map((c) => [c, z.grund] as X)),
      ];
    },
    tipps: () => [...zusatz, 'd) S starr, D drehstarr, E elastisch. F formschlüssig, K kraftschlüssig. V dämpft, T für höhere Temperaturen.'],
    loesung: (p) => { const z = ACHT[p.i]; return [`a) <b>${z.name}</b>: ${z.text}`, ...teile(p.i).map((x, j) => `${j + 1} = ${x[0]}: Es ${x[1]}.`), `d) ${code(z)}. ${z.grund}`]; },
  }),
];
