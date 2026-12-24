// Aufgaben g36–g47 (10.12.2026, nach Fachkunde-Seiten von Elias): stufenlose Getriebe, Hauptspindel-Kennlinie,
// Kupplungsarten, Schieberad-Getriebe mit Leistung (Buch Aufgabe 6) und Anzahl Stufen beim Getriebemotor.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { eq, l, m, v } from '../../../core/text';
import { schema } from '../uebersetzung/bilder';
import { mische, wahl } from './aufgaben';
import { kupplung, schieberad, type Stufe3 } from './schaltgetriebe';
import { breitkeil, getriebeBlock, kennlinieP, reibrad, spindelantrieb, type Kenn } from './stufenlos';

/** Erster Aufruf mit Buchwerten, danach Zufallswerte. */
function buch<P>(b: P, zufall: () => P): () => P {
  let erst = true;
  return () => {
    if (erst) { erst = false; return b; }
    return zufall();
  };
}
const MOTOREN = [960, 1450, 2800];

// ---------- Stufenlose Getriebe ----------
const BEREICH: [number, number][] = [[80, 160], [80, 200], [100, 200], [90, 180]]; // kleinster und grösster wirksamer Durchmesser

export const STUFENLOS: Task[] = [
  task({
    id: 'g36', karte: 'stufenlos', stufe: 1, familie: 'bild', src: 'nach Fachkunde, Breitkeilriemen-Getriebe',
    title: 'Breitkeilriemen-Getriebe: Stellung deuten',
    gen: () => ({ lang: Math.random() < 0.5, ord: [mische(3), mische(4)] }),
    draw: (p) => (p.lang ? breitkeil(80, 190) : breitkeil(190, 80)),
    text: () => 'Das Bild zeigt eine Grenzstellung. Unten ist der Antrieb, oben der Abtrieb.',
    asks: (p) => [
      wahl('a) Wie übersetzt das Getriebe hier?', p.ord[0], p.lang ? ['ins Langsame', 'ins Schnelle', 'gar nicht (i = 1)'] : ['ins Schnelle', 'ins Langsame', 'gar nicht (i = 1)'], [undefined,
        'Vergleiche d_1 und d_2. Die Scheibe mit dem grösseren wirksamen Durchmesser dreht langsamer.',
        'i = 1 gibt es nur, wenn der Riemen auf beiden Scheiben gleich weit aussen läuft.']),
      wahl('b) Was wurde verstellt, um hierher zu kommen?', p.ord[1],
        ['der Abstand der Kegelscheiben', 'der Abstand der zwei Wellen', 'die Länge des Breitkeilriemens', 'die Drehzahl des Antriebsmotors'], [undefined,
          'Die Wellen bleiben an ihrem Platz. Nur die Scheiben eines Paars rücken zusammen oder auseinander.',
          'Der Riemen ist immer gleich lang. Darum wird ein Laufdurchmesser grösser und der andere kleiner.',
          'Die Antriebsdrehzahl bleibt gleich. Das Getriebe ändert nur die Abtriebsdrehzahl.']),
    ],
    tipps: () => ['Die blau gestrichelten Kreise zeigen, wo der Riemen läuft.', 'Antrieb klein, Abtrieb gross: Der Abtrieb dreht langsamer.', 'Scheiben eng zusammen: Der Riemen wandert nach aussen.'],
    loesung: (p) => [
      p.lang ? 'a) d_2 ist grösser als d_1. Der Abtrieb dreht langsamer: ins Langsame.' : 'a) d_2 ist kleiner als d_1. Der Abtrieb dreht schneller: ins Schnelle.',
      'b) Der Scheibenabstand. Rücken die Scheiben am Antrieb zusammen, steigt der Riemen nach aussen. Am Abtrieb gehen die Scheiben gleichzeitig auseinander.',
    ],
    erklaerung: () => ({
      schritte: [
        { cap: 'Antriebsscheiben weit auseinander: Der Riemen läuft unten nahe an der Welle, oben weit aussen. Ins Langsame.', bild: () => breitkeil(80, 190) },
        { cap: 'Die Antriebsscheiben rücken zusammen. Der Riemen steigt unten nach aussen und sinkt oben nach innen. Jetzt ist i = 1.', bild: () => breitkeil(135, 135) },
        { cap: 'Noch enger: Unten läuft der Riemen ganz aussen, oben ganz innen. Ins Schnelle.', bild: () => breitkeil(190, 80) },
      ],
      lesen: ['Links: Schnitt durch die Kegelscheiben. Rechts: Ansicht von vorne.', 'Braun: Breitkeilriemen.', 'Blau gestrichelt: wirksamer Durchmesser.'],
      alltag: 'Wie die Gangschaltung am Velo, aber ohne feste Gänge: Die Kette könnte auf jedem Durchmesser laufen.',
      falle: 'Den Aussendurchmesser der Scheibe nehmen. Es zählt der wirksame Durchmesser, also dort, wo der Riemen läuft.',
      test: 'Scheiben eng: Riemen läuft aussen, d gross. Antrieb klein und Abtrieb gross: ins Langsame.',
    }),
  }),

  task({
    id: 'g37', karte: 'stufenlos', stufe: 2, familie: 'rechnen',
    title: 'Breitkeilriemen: Drehzahlbereich berechnen',
    gen: () => ({ b: pick(BEREICH), n1: pick(MOTOREN) }),
    draw: (p) => breitkeil(p.b[0], p.b[1], { masse: true }),
    text: (p) => `Beide Kegelscheibenpaare lassen sich von ${l('d = ' + p.b[0] + ' mm')} bis ${l('d = ' + p.b[1] + ' mm')} verstellen. Ist eines am kleinsten, ist das andere am grössten. Der Antrieb dreht mit ${v('n_1 = ' + p.n1 + ' /min')}. Wie gross sind a) die kleinste und b) die grösste Drehzahl am Abtrieb? Schlupf vernachlässigen.`,
    asks: (p) => [{ k: 'a) n_2,min', unit: '1/min', v: (p.n1 * p.b[0]) / p.b[1] }, { k: 'b) n_2,max', unit: '1/min', v: (p.n1 * p.b[1]) / p.b[0] }],
    fehler: (p) => [
      { ask: 0, v: (p.n1 * p.b[1]) / p.b[0], msg: 'Das ist die grösste Drehzahl. Am langsamsten ist der Abtrieb, wenn d_2 gross und d_1 klein ist.' },
      { ask: 1, v: (p.n1 * p.b[0]) / p.b[1], msg: 'Das ist die kleinste Drehzahl. Am schnellsten ist der Abtrieb, wenn d_1 gross und d_2 klein ist.' },
    ],
    tipps: () => ['Der Riemen hat überall dieselbe Geschwindigkeit: n_1 · d_1 = n_2 · d_2.', 'n_2 = n_1 · d_1 : d_2', 'Kleinste Drehzahl: d_1 klein, d_2 gross. Grösste Drehzahl: umgekehrt.'],
    loesung: (p) => [
      `a) ${eq(v('n_2,min') + ' = ' + p.n1 + ' /min · ' + p.b[0] + ' : ' + p.b[1] + ' = ' + v(fmt((p.n1 * p.b[0]) / p.b[1]) + ' /min'))}`,
      `b) ${eq(v('n_2,max') + ' = ' + p.n1 + ' /min · ' + p.b[1] + ' : ' + p.b[0] + ' = ' + v(fmt((p.n1 * p.b[1]) / p.b[0]) + ' /min'))}`,
      'Dazwischen ist jede Drehzahl möglich. Das Getriebe kann ins Langsame und ins Schnelle übersetzen.',
    ],
    loesungsbild: (p) => breitkeil(p.b[1], p.b[0], { masse: true }),
  }),

  task({
    id: 'g38', karte: 'stufenlos', stufe: 2, familie: 'rechnen', src: 'nach Fachkunde, Reibrad-Getriebe',
    title: 'Reibrad-Getriebe: Drehzahlbereich berechnen',
    gen: () => ({ a: pick([80, 90, 100]), b: pick([200, 220, 240]), d2: pick([150, 180]), n1: pick(MOTOREN) }),
    draw: (p) => reibrad(p.b, p.d2, { geist: [p.a, p.b] }),
    text: (p) => `Der Motor mit der kegeligen Antriebsscheibe wird verschoben. Ihr wirksamer Durchmesser geht von ${l('d_1 = ' + p.a + ' mm')} bis ${l('d_1 = ' + p.b + ' mm')}. Der Reibring am Abtrieb hat immer ${l('d_2 = ' + p.d2 + ' mm')}. Der Motor dreht mit ${v('n_1 = ' + p.n1 + ' /min')}. Berechne a) die kleinste und b) die grösste Abtriebsdrehzahl. Schlupf vernachlässigen.`,
    asks: (p) => [{ k: 'a) n_2,min', unit: '1/min', v: (p.n1 * p.a) / p.d2 }, { k: 'b) n_2,max', unit: '1/min', v: (p.n1 * p.b) / p.d2 }],
    fehler: (p) => [
      { ask: 0, v: (p.n1 * p.d2) / p.a, msg: 'Verhältnis umgekehrt. Es gilt n_1 · d_1 = n_2 · d_2, also n_2 = n_1 · d_1 : d_2.' },
      { ask: 1, v: (p.n1 * p.d2) / p.b, msg: 'Verhältnis umgekehrt. Es gilt n_1 · d_1 = n_2 · d_2, also n_2 = n_1 · d_1 : d_2.' },
    ],
    tipps: () => ['An der Berührstelle haben beide Teile dieselbe Umfangsgeschwindigkeit.', 'n_2 = n_1 · d_1 : d_2. Nur d_1 ändert sich.', 'Kleines d_1 gibt die kleine Drehzahl, grosses d_1 die grosse.'],
    loesung: (p) => [
      `a) ${eq(v('n_2,min') + ' = ' + p.n1 + ' /min · ' + p.a + ' : ' + p.d2 + ' = ' + v(fmt((p.n1 * p.a) / p.d2) + ' /min'))}`,
      `b) ${eq(v('n_2,max') + ' = ' + p.n1 + ' /min · ' + p.b + ' : ' + p.d2 + ' = ' + v(fmt((p.n1 * p.b) / p.d2) + ' /min'))}`,
    ],
    erklaerung: (p) => ({
      schritte: [
        { cap: `Formel ohne Zahlen: ${eq('n_2 = n_1 · d_1 : d_2')}. Nur d_1 ändert sich.` },
        { cap: 'Der Reibring läuft nahe an der Mitte der Antriebsscheibe: d_1 ist klein, der Abtrieb dreht langsam.', bild: () => reibrad(p.a, p.d2, { masse: true, geist: [p.a, p.b] }) },
        { cap: 'Motor verschoben, bis d_1 = d_2 ist: i = 1, beide drehen gleich schnell.', bild: () => reibrad(p.d2, p.d2, { masse: true, geist: [p.a, p.b] }) },
        { cap: 'Der Reibring läuft weit aussen auf der Antriebsscheibe: d_1 ist gross, der Abtrieb dreht schnell.', bild: () => reibrad(p.b, p.d2, { masse: true, geist: [p.a, p.b] }) },
      ],
      lesen: ['Blau: wirksamer Durchmesser d_1 der Antriebsscheibe und Verstellweg.', 'Braun: Reibring am Abtrieb, d_2 bleibt gleich.', 'Magenta Punkt: Berührstelle.'],
      alltag: 'Wie ein Rädchen auf einem drehenden Plattenteller: Aussen dreht es schnell, nahe der Mitte langsam.',
      falle: 'd_1 und d_2 vertauschen. Grosses d_1 heisst schneller Abtrieb.',
      test: 'Reibrad-Getriebe: d_1 verstellbar, d_2 fest, n_2 = n_1 · d_1 : d_2. Kraftschluss, rutscht bei Überlast.',
    }),
  }),

  task({
    id: 'g39', karte: 'stufenlos', stufe: 3, familie: 'umgekehrt',
    title: 'Reibrad-Getriebe richtig einstellen',
    gen: () => ({ d1: pick([90, 105, 120, 135, 165, 210]), d2: 150, n1: pick([1000, 1500, 2800]) }),
    draw: (p) => reibrad(p.d2, p.d2, { geist: [80, 240] }),
    text: (p) => `Der Abtrieb soll mit ${v('n_2 = ' + fmt((p.n1 * p.d1) / p.d2) + ' /min')} drehen. Der Motor macht ${v('n_1 = ' + p.n1 + ' /min')}, der Reibring hat ${l('d_2 = ' + p.d2 + ' mm')}. a) Auf welchen wirksamen Durchmesser d_1 stellst du die Antriebsscheibe ein? b) Wie gross ist die Übersetzung i? Schlupf vernachlässigen.`,
    asks: (p) => [{ k: 'a) d_1', unit: 'mm', v: p.d1 }, { k: 'b) i', unit: '', v: p.d2 / p.d1 }],
    fehler: (p) => [
      { ask: 0, v: (p.d2 * p.d2) / p.d1, msg: 'Verhältnis umgekehrt. d_1 = d_2 · n_2 : n_1.' },
      { ask: 1, v: p.d1 / p.d2, msg: 'i = n_1 : n_2 = d_2 : d_1. Das getriebene Teil steht bei den Durchmessern oben.' },
    ],
    tipps: () => ['Gleiche Umfangsgeschwindigkeit an der Berührstelle: n_1 · d_1 = n_2 · d_2.', 'Nach d_1 umstellen: d_1 = n_2 · d_2 : n_1.', 'i = n_1 : n_2'],
    loesung: (p) => {
      const n2 = (p.n1 * p.d1) / p.d2;
      return [
        `a) ${eq(l('d_1') + ' = ' + fmt(n2) + ' · ' + p.d2 + ' mm : ' + p.n1 + ' = ' + l(p.d1 + ' mm'))}`,
        `b) ${eq('i = ' + p.n1 + ' : ' + fmt(n2) + ' = ' + fmt(p.d2 / p.d1))}. ${p.d1 < p.d2 ? 'Das Getriebe übersetzt ins Langsame.' : 'Das Getriebe übersetzt ins Schnelle.'}`,
      ];
    },
    loesungsbild: (p) => reibrad(p.d1, p.d2, { masse: true }),
  }),

  task({
    id: 'g40', karte: 'stufenlos', stufe: 1, familie: 'begruenden', src: 'nach Buch, Wiederholung Aufgabe 4',
    title: 'Wozu stufenlos? Warum ein Breitkeilriemen?',
    gen: () => ({ ord: [mische(4), mische(4)] }),
    draw: () => breitkeil(135, 135),
    text: () => 'Ein Antrieb bekommt ein stufenloses Getriebe mit Breitkeilriemen.',
    asks: (p) => [
      wahl('a) Was ist der Hauptvorteil stufenloser Getriebe?', p.ord[0],
        ['Im Bereich ist jede Abtriebsdrehzahl einstellbar.', 'Die Übersetzung bleibt auch bei Überlast genau.', 'Das Drehmoment wird ganz ohne Verlust übertragen.', 'Der Motor braucht dafür mehrere feste Drehzahlen.'], [undefined,
          'Der Breitkeilriemen arbeitet mit Kraftschluss. Bei Überlast rutscht er.',
          'Verluste gibt es immer. Reibung und Schlupf kosten Leistung.',
          'Der Motor läuft mit konstanter Drehzahl. Verstellt wird das Getriebe.']),
      wahl('b) Warum nimmt man einen breiten statt eines normalen Keilriemens?', p.ord[1],
        ['Er erlaubt grössere Verstellwege der Scheiben.', 'Er überträgt die Kraft formschlüssig mit Zähnen.', 'Er braucht keine Spannung gegen das Rutschen.', 'Er macht beide Scheibendurchmesser gleich gross.'], [undefined,
          'Formschlüssig ist der Zahnriemen. Der Breitkeilriemen arbeitet mit Reibung.',
          'Auch er muss gespannt sein. Dafür sorgt eine Feder an einem Scheibenpaar.',
          'Die wirksamen Durchmesser ändern sich gegenläufig. Nur bei i = 1 sind sie gleich.']),
    ],
    tipps: () => ['Vergleiche mit einem Schieberad-Getriebe: Dort gibt es nur feste Stufen.', 'Die Scheiben rücken auseinander. Ein schmaler Riemen würde dabei nach innen durchfallen.', 'Grösserer Verstellweg = grösserer Übersetzungsbereich.'],
    loesung: () => ['a) Man kann jede Drehzahl zwischen n_min und n_max einstellen. So passt die Drehzahl immer zur Arbeit.', 'b) Die Scheiben können weiter auseinander. Der Übersetzungsbereich wird grösser. Dazu läuft der Riemen ruhig und dämpft Schwingungen.'],
  }),

  task({
    id: 'g41', karte: 'stufenlos', stufe: 2, familie: 'waswaere',
    title: 'Was wäre, wenn …? Reibrad-Getriebe',
    gen: () => ({ ord: [mische(4), mische(3)] }),
    draw: () => reibrad(120, 180),
    text: () => 'Das Reibrad-Getriebe läuft. Der Reibring und die Kegelscheibe werden nur durch eine Anpresskraft zusammengehalten.',
    asks: (p) => [
      wahl('a) Der Abtrieb blockiert plötzlich. Was passiert?', p.ord[0],
        ['Der Reibring rutscht auf der Scheibe durch.', 'Die Zähne am Reibring brechen sofort ab.', 'Die Übersetzung stellt sich von selbst auf 1.', 'Der Abtrieb dreht ab jetzt in Gegenrichtung.'], [undefined,
          'Es gibt keine Zähne. Die Kraft geht über Reibung (Kraftschluss).',
          'Die Übersetzung ändert sich nur, wenn der Motor verschoben wird.',
          'Ein blockierter Abtrieb steht still.']),
      wahl('b) Der Motor wird verschoben, d_1 wird grösser. Was macht n_2?', p.ord[1],
        ['n_2 wird grösser', 'n_2 wird kleiner', 'n_2 bleibt gleich'], [undefined,
          'n_2 = n_1 · d_1 : d_2. Wird d_1 grösser, wird auch n_2 grösser.',
          'd_2 und n_1 bleiben gleich, aber d_1 ändert sich. Dann ändert sich n_2.']),
    ],
    tipps: () => ['Kraftschluss heisst: Nur die Reibung hält.', 'Weiter aussen auf der Scheibe ist die Umfangsgeschwindigkeit grösser.', 'n_2 = n_1 · d_1 : d_2'],
    loesung: () => ['a) Der Reibring rutscht durch. Das schützt vor Überlast, aber der Ring wird heiss und nützt sich ab.', 'b) n_2 wird grösser. Die Berührstelle liegt weiter aussen, dort läuft die Scheibe schneller.'],
  }),
];

// ---------- Schaltgetriebe: Buch Aufgabe 6 und Kupplungsarten ----------
interface P42 { zs: [number, number][]; P: number; n1: number; eta: number }
const werte42 = (p: P42) => {
  const i = p.zs.map(([a, b]) => b / a), iG = Math.max(...i), st = (i.indexOf(iG) + 1) as Stufe3;
  const n2 = p.n1 / iG, P2 = p.P * p.eta;
  return { i, iG, st, n2, P2, M2: (P2 * 1000) / (2 * Math.PI * (n2 / 60)) };
};
/** Zähnesumme in jeder Stufe gleich (gleicher Achsabstand). Erster Satz = Buchwerte. */
const ZS42: [number, number][][] = [
  [[34, 54], [44, 44], [25, 63]],
  [[30, 60], [45, 45], [20, 70]],
  [[36, 48], [42, 42], [24, 60]],
  [[40, 56], [48, 48], [30, 66]],
];

export const SCHALT2: Task[] = [
  task({
    id: 'g42', karte: 'schalt', stufe: 3, familie: 'kette', src: 'nach Buch, Wiederholung Aufgabe 6',
    title: 'Schieberad-Getriebe: Leistung und Drehmoment',
    gen: buch<P42>({ zs: ZS42[0], P: 40, n1: 910, eta: 0.92 }, () => ({ zs: pick(ZS42), P: pick([15, 22, 30, 40]), n1: pick([910, 960, 1450]), eta: pick([0.9, 0.92, 0.94]) })),
    draw: (p) => schieberad(2, { zs: p.zs, zahlen: true, fluss: false }),
    text: (p) => `Das Getriebe wird mit ${v('P_1 = ' + p.P + ' kW')} bei ${v('n_1 = ' + p.n1 + ' /min')} angetrieben. Zähnezahlen: ${p.zs.map(([a, b], i) => `z_${2 * i + 1} = ${a}, z_${2 * i + 2} = ${b}`).join('; ')}. Wirkungsgrad η = ${fmt(p.eta * 100)} %. a) Berechne die Übersetzungen der drei Stufen. Wie gross sind b) Drehzahl, c) Leistung und d) Drehmoment am Abtrieb bei der grössten Übersetzung?`,
    asks: (p) => {
      const w = werte42(p);
      return [
        ...w.i.map((x, k) => ({ k: `a) i_${k + 1}`, unit: '', v: x })),
        { k: 'b) n_2', unit: '1/min', v: w.n2 },
        { k: 'c) P_2', unit: 'kW', v: w.P2 },
        { k: 'd) M_2', unit: 'N·m', v: w.M2 },
      ];
    },
    fehler: (p) => {
      const w = werte42(p);
      return [
        { ask: 0, v: 1 / w.i[0], msg: 'i = z_getrieben : z_treibend. Das getriebene Rad sitzt unten auf der Abtriebswelle.' },
        { ask: 2, v: 1 / w.i[2], msg: 'i = z_getrieben : z_treibend. Das getriebene Rad sitzt unten auf der Abtriebswelle.' },
        { ask: 3, v: p.n1 * w.iG, msg: 'Du hast mit i multipliziert. Ins Langsame gilt n_2 = n_1 : i.' },
        { ask: 4, v: p.P / p.eta, msg: 'Am Abtrieb kommt weniger an, als hineingeht: P_2 = P_1 · η.' },
        { ask: 5, v: w.M2 / p.eta, msg: 'Der Wirkungsgrad fehlt. Rechne mit P_2, nicht mit P_1.' },
        { ask: 5, v: w.M2 / 60, msg: 'Drehzahl in 1/s einsetzen: n in 1/min durch 60 teilen.' },
      ];
    },
    tipps: () => ['Für jede Stufe: i = z_unten : z_oben. Die grösste Zahl ist die grösste Übersetzung.', 'n_2 = n_1 : i und P_2 = P_1 · η. Die Leistung hängt nicht von i ab.', 'M_2 = P_2 : (2 · π · n_2), P in W und n in 1/s.'],
    loesung: (p) => {
      const w = werte42(p);
      return [
        `a) ${p.zs.map(([a, b], k) => eq(`i_${k + 1} = ${b} : ${a} = ${fmt(w.i[k])}`)).join(', ')}. Die grösste Übersetzung hat Stufe ${w.st}.`,
        `b) ${eq(v('n_2') + ' = ' + p.n1 + ' /min : ' + fmt(w.iG) + ' = ' + v(fmt(w.n2, 2) + ' /min'))}`,
        `c) ${eq(v('P_2') + ' = ' + p.P + ' kW · ' + fmt(p.eta) + ' = ' + v(fmt(w.P2) + ' kW'))}`,
        `d) ${eq(m('M_2') + ' = ' + fmt(w.P2 * 1000) + ' W : (2 · π · ' + fmt(w.n2, 2) + ' : 60 1/s) = ' + m(fmt(w.M2) + ' N·m'))}`,
        `Kontrolle: ${eq('M_1 = ' + fmt((p.P * 1000) / (2 * Math.PI * (p.n1 / 60))) + ' N·m')}. Mal i und mal η gibt dasselbe.`,
      ];
    },
    loesungsbild: (p) => schieberad(werte42(p).st, { zs: p.zs, zahlen: true }),
  }),

  task({
    id: 'g43', karte: 'schalt', stufe: 2, familie: 'begruenden', src: 'nach Fachkunde S. 473',
    title: 'Schalten im Lauf: Welche Kupplung kann das?',
    gen: () => ({ ord: [mische(3), mische(4), mische(4)] }),
    draw: () => kupplung(2),
    text: () => 'In ein Kupplungs-Getriebe kann man verschiedene Kupplungen einbauen: Lamellenkupplungen (reibschlüssig) oder Zahnkupplungen (formschlüssig).',
    asks: (p) => [
      wahl('a) Womit lässt sich unter Last schalten?', p.ord[0], ['mit Lamellenkupplungen', 'mit Zahnkupplungen', 'mit beiden gleich gut'], [undefined,
        'Zähne greifen nur bei gleicher Drehzahl oder im Stillstand ineinander.',
        'Nur reibschlüssige Kupplungen dürfen kurz rutschen und so die Drehzahlen angleichen.']),
      wahl('b) Wann schaltet man eine Zahnkupplung ohne Synchronisierung?', p.ord[1],
        ['im Stillstand der beteiligten Räder', 'bei voller Drehzahl und voller Last', 'nur bei halber Drehzahl des Motors', 'zu jeder Zeit, auch beim Anlaufen'], [undefined,
          'Die Zähne würden aufeinanderprallen.',
          'Auch bei halber Drehzahl haben Rad und Welle meist verschiedene Drehzahlen.',
          'Beim Anlaufen sind die Drehzahlen verschieden. Die Zähne würden aufeinanderprallen.']),
      wahl('c) Was macht die Sperrsynchronisierung im Autogetriebe?', p.ord[2],
        ['Sie sperrt, bis Rad und Schaltmuffe gleich schnell drehen.', 'Sie sperrt, bis der Motor und alle Wellen ganz stillstehen.', 'Sie trennt Motor und Getriebe beim Druck auf das Pedal.', 'Sie verteilt das Drehmoment auf die beiden Antriebsräder.'], [undefined,
          'Im Auto wird während der Fahrt geschaltet. Nichts muss stillstehen.',
          'Das macht die Fahrzeugkupplung zwischen Motor und Getriebe.',
          'Das macht das Differentialgetriebe.']),
    ],
    tipps: () => ['Reibschluss darf kurz rutschen. Formschluss nicht.', 'Zwei Zahnkränze greifen nur sauber ineinander, wenn sie gleich schnell drehen oder stehen.', '«Synchron» heisst: gleichzeitig, hier gleich schnell.'],
    loesung: () => ['a) Mit Lamellenkupplungen. Sie rutschen beim Schalten kurz und gleichen die Drehzahlen an.', 'b) Im Stillstand, gleich wie beim Schieberad-Getriebe.', 'c) Sie bringt Rad und Schaltmuffe auf gleiche Drehzahl. Vorher lässt sich die Muffe nicht verschieben. So schaltet man im Auto auch im Lauf.'],
  }),
];

// ---------- Hauptspindel-Antrieb: Buch Aufgabe 7 ----------
/** Drehmoment in N·m aus P in kW und n in 1/min. */
const moment = (P: number, n: number) => (P * 1000) / (2 * Math.PI * (n / 60));
const kenn = (P: number, nE: number): Kenn => ({ P, nE, nM: 4 * nE, nX: 8 * nE });
const kennZufall = () => kenn(pick([15, 18.5, 22, 30]), pick([400, 500, 600]));

export const HAUPT: Task[] = [
  task({
    id: 'g44', karte: 'haupt', stufe: 1, familie: 'bild', src: 'nach Buch, Wiederholung Aufgabe 7, Kennlinie',
    title: 'Kennlinie eines Hauptspindelmotors lesen',
    gen: () => ({ k: kennZufall(), ord: [mische(3), mische(3), mische(3)] }),
    draw: (p) => kennlinieP(p.k),
    text: (p) => `Das Bild zeigt die Leistung eines Hauptspindelmotors über der Drehzahl. Bis ${v(p.k.nE + ' /min')} steigt sie gleichmässig an, danach bleibt sie gleich.`,
    asks: (p) => [
      wahl(`a) Was bleibt von 0 bis ${p.k.nE} /min gleich?`, p.ord[0], ['das Drehmoment', 'die Leistung', 'die Drehzahl'], [undefined,
        'Die Leistungslinie steigt hier an.', 'Die Drehzahl steht auf der waagrechten Achse und nimmt zu.']),
      wahl(`b) Was bleibt von ${p.k.nE} bis ${p.k.nX} /min gleich?`, p.ord[1], ['die Leistung', 'das Drehmoment', 'die Drehzahl'], [undefined,
        'P = 2 · π · n · M. Bleibt P gleich und steigt n, muss M sinken.', 'Die Drehzahl nimmt nach rechts zu.']),
      wahl(`c) Die Drehzahl steigt von ${p.k.nM} auf ${p.k.nX} /min. Was macht das Drehmoment?`, p.ord[2], ['Es halbiert sich.', 'Es verdoppelt sich.', 'Es bleibt gleich.'], [undefined,
        'Bei gleicher Leistung gilt: doppelte Drehzahl, halbes Drehmoment.', 'Gleich bleibt hier die Leistung, nicht das Drehmoment.']),
    ],
    tipps: () => ['P = 2 · π · n · M.', 'Steigt P gleichmässig mit n, dann ist M konstant.', 'Bleibt P gleich, dann gilt: n mal 2 heisst M durch 2.'],
    loesung: () => ['a) Das Drehmoment. P wächst im gleichen Mass wie n.', 'b) Die Leistung. Das zeigt die waagrechte Linie.', 'c) Es halbiert sich, weil P = 2 · π · n · M gleich bleibt.'],
    loesungsbild: (p) => kennlinieP(p.k, { moment: true }),
  }),

  task({
    id: 'g45', karte: 'haupt', stufe: 2, familie: 'rechnen', src: 'nach Buch, Wiederholung Aufgabe 7a',
    title: 'Drehmoment des Motors bei drei Drehzahlen',
    gen: buch(kenn(25, 500), kennZufall),
    draw: (p) => kennlinieP(p, { mitte: true }),
    text: (p) => `Ein Hauptspindelmotor arbeitet nach dieser Kennlinie. Wie gross ist das Drehmoment bei a) ${v(p.nE + ' /min')}, b) ${v(p.nM + ' /min')} und c) ${v(p.nX + ' /min')}?`,
    asks: (p) => [p.nE, p.nM, p.nX].map((n, i) => ({ k: `${'abc'[i]}) M`, unit: 'N·m', v: moment(p.P, n) })),
    fehler: (p) => [
      { ask: 0, v: moment(p.P, p.nE) / 60, msg: 'Drehzahl in 1/s einsetzen: n in 1/min durch 60 teilen.' },
      { ask: 0, v: moment(p.P, p.nE) * 2 * Math.PI, msg: 'Der Faktor 2 · π fehlt: M = P : (2 · π · n).' },
      { ask: 1, v: moment(p.P, p.nE) * 4, msg: 'Bei gleicher Leistung sinkt das Drehmoment, wenn die Drehzahl steigt.' },
    ],
    tipps: () => ['Bei allen drei Drehzahlen gibt der Motor dieselbe Leistung ab.', 'P = 2 · π · n · M nach M umstellen.', 'P in W (kW · 1000), n in 1/s (1/min : 60).'],
    loesung: (p) => [
      ...[p.nE, p.nM, p.nX].map((n, i) => `${'abc'[i]}) ${eq(m('M') + ' = ' + fmt(p.P * 1000) + ' W : (2 · π · ' + n + ' : 60 1/s) = ' + m(fmt(moment(p.P, n)) + ' N·m'))}`),
      'Kopfkontrolle: vierfache Drehzahl, ein Viertel Drehmoment.',
    ],
    loesungsbild: (p) => kennlinieP(p, { mitte: true, moment: true }),
  }),

  task({
    id: 'g46', karte: 'haupt', stufe: 3, familie: 'kette', src: 'nach Buch, Wiederholung Aufgabe 7b',
    title: 'Zahnriemen zur Hauptspindel: Was ändert sich?',
    gen: buch({ k: kenn(25, 500), i: 2.5 }, () => ({ k: kennZufall(), i: pick([2, 2.5, 3]) })),
    draw: (p) => spindelantrieb(p.i),
    text: (p) => `Der Motor gibt von ${v(p.k.nE + ' /min')} bis ${v(p.k.nX + ' /min')} immer ${v('P = ' + fmt(p.k.P) + ' kW')} ab. Ein Zahnriemen mit i = ${fmt(p.i)} treibt die Hauptspindel. Berechne an der Spindel a) die Drehzahl und b) das Drehmoment bei ${p.k.nE} /min am Motor, c) die Drehzahl und d) das Drehmoment bei ${p.k.nX} /min am Motor. Verluste vernachlässigen.`,
    asks: (p) => [
      { k: 'a) n_S', unit: '1/min', v: p.k.nE / p.i },
      { k: 'b) M_S', unit: 'N·m', v: moment(p.k.P, p.k.nE) * p.i },
      { k: 'c) n_S', unit: '1/min', v: p.k.nX / p.i },
      { k: 'd) M_S', unit: 'N·m', v: moment(p.k.P, p.k.nX) * p.i },
    ],
    fehler: (p) => [
      { ask: 0, v: p.k.nE * p.i, msg: 'i > 1 heisst ins Langsame: n_S = n_M : i.' },
      { ask: 1, v: moment(p.k.P, p.k.nE) / p.i, msg: 'Ins Langsame wird das Drehmoment grösser: M_S = M_M · i.' },
      { ask: 1, v: moment(p.k.P, p.k.nE), msg: 'Das ist das Drehmoment am Motor. An der Spindel kommt noch i dazu.' },
      { ask: 2, v: p.k.nX * p.i, msg: 'i > 1 heisst ins Langsame: n_S = n_M : i.' },
      { ask: 3, v: moment(p.k.P, p.k.nX) / p.i, msg: 'Ins Langsame wird das Drehmoment grösser: M_S = M_M · i.' },
    ],
    tipps: () => ['Zuerst das Motormoment: M_M = P : (2 · π · n_M).', 'Die Drehzahl wird durch i geteilt, das Drehmoment mit i multipliziert.', 'Die Leistung bleibt gleich, weil Verluste vernachlässigt werden.'],
    loesung: (p) => [
      `a) ${eq(v('n_S') + ' = ' + p.k.nE + ' : ' + fmt(p.i) + ' = ' + v(fmt(p.k.nE / p.i) + ' /min'))}`,
      `b) ${eq(m('M_M') + ' = ' + fmt(p.k.P * 1000) + ' W : (2 · π · ' + p.k.nE + ' : 60 1/s) = ' + fmt(moment(p.k.P, p.k.nE), 2) + ' N·m')}, ${eq(m('M_S') + ' = ' + fmt(moment(p.k.P, p.k.nE), 2) + ' N·m · ' + fmt(p.i) + ' = ' + m(fmt(moment(p.k.P, p.k.nE) * p.i) + ' N·m'))}`,
      `c) ${eq(v('n_S') + ' = ' + p.k.nX + ' : ' + fmt(p.i) + ' = ' + v(fmt(p.k.nX / p.i) + ' /min'))}`,
      `d) ${eq(m('M_M') + ' = ' + fmt(moment(p.k.P, p.k.nX), 2) + ' N·m')}, ${eq(m('M_S') + ' = ' + fmt(moment(p.k.P, p.k.nX), 2) + ' N·m · ' + fmt(p.i) + ' = ' + m(fmt(moment(p.k.P, p.k.nX) * p.i, 1) + ' N·m'))}`,
      'Die Spindel dreht langsamer, hat aber mehr Drehmoment. Das hilft beim Schruppen grosser Durchmesser.',
    ],
  }),
];

// ---------- Getriebemotor: Anzahl Stufen ----------
const STUFEN47: [number, number, number][] = [[16, 2, 4], [25, 2, 5], [64, 3, 4], [125, 3, 5]]; // i_ges, Stufen, i pro Stufe
const RITZEL: Record<number, [number, number]> = { 4: [17, 68], 5: [17, 85] };

export const WAHL2: Task[] = [
  task({
    id: 'g47', karte: 'wahl', stufe: 2, familie: 'umgekehrt', src: 'nach Fachkunde, Getriebemotor',
    title: 'Getriebemotor: Wie viele Stufen braucht es?',
    gen: () => ({ s: pick(STUFEN47), n1: pick([1400, 1450, 2800]) }),
    draw: (p) => getriebeBlock(p.n1, p.s[0]),
    text: (p) => `Ein Getriebemotor mit Stirnrädern soll ${eq('i_ges = ' + p.s[0])} haben. Pro Zahnradstufe ist höchstens etwa i = 6 sinnvoll, sonst hat das Ritzel zu wenig Zähne. Der Motor dreht mit ${v('n_1 = ' + p.n1 + ' /min')}. a) Wie viele Stufen braucht es mindestens? b) Wie gross ist i pro Stufe, wenn alle Stufen gleich sind? c) Wie schnell dreht der Abtrieb?`,
    asks: (p) => [{ k: 'a) Stufen', unit: '', v: p.s[1] }, { k: 'b) i pro Stufe', unit: '', v: p.s[2] }, { k: 'c) n_2', unit: '1/min', v: p.n1 / p.s[0] }],
    fehler: (p) => [
      { ask: 1, v: p.s[0] / p.s[1], msg: 'Stufen werden multipliziert, nicht addiert. Du brauchst die Wurzel, nicht die Division.' },
      { ask: 2, v: p.n1 / p.s[2], msg: 'Das ist die Drehzahl nach der ersten Stufe. Am Abtrieb zählt i_ges.' },
    ],
    tipps: () => ['Eine Stufe schafft 6, zwei Stufen 6 · 6 = 36, drei Stufen 6 · 6 · 6 = 216.', 'Bei gleichen Stufen: i hoch Anzahl Stufen = i_ges.', 'n_2 = n_1 : i_ges'],
    loesung: (p) => [
      `a) ${p.s[1]} Stufen. ${p.s[1] === 2 ? 'Eine Stufe schafft nur etwa 6, zwei schaffen bis 36.' : 'Zwei Stufen schaffen nur etwa 36, drei schaffen bis 216.'}`,
      `b) ${eq('i = ' + p.s[2])}, denn ${eq(Array(p.s[1]).fill(p.s[2]).join(' · ') + ' = ' + p.s[0])}`,
      `c) ${eq(v('n_2') + ' = ' + p.n1 + ' /min : ' + p.s[0] + ' = ' + v(fmt(p.n1 / p.s[0]) + ' /min'))}`,
    ],
    loesungsbild: (p) => schema({ stufen: Array(p.s[1]).fill(RITZEL[p.s[2]]) }),
  }),
];
