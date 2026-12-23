// Dioden und Gleichrichter (gl1 bis gl12). Nach Automatiker-Lehrgang B3 (Swissmem) S. 69–82, eigene Worte, Bilder und Werte.
// Buchwerte nachgerechnet in tests/gleichrichter-buch.test.ts. Hinweis: Das Buch nennt den Mittelwert «U_Leff», gemeint ist der arithmetische Mittelwert.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, l, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import { mA, mittelB2, mittelE1, UF } from './rechnen';
import { fertig, verdrahten } from './verdrahten';

export const AL = 'nach Automatiker-Lehrgang S. ';
const LEUCHTET: Record<B.Zweig, string> = {
  v: 'Die Spitze zeigt nach unten, von +24 V nach 0 V. Die Diode leitet.',
  s: 'Die Spitze zeigt nach oben, gegen den Strom. Die Diode sperrt.',
  vv: 'Beide Spitzen zeigen nach unten. Beide Dioden leiten.',
  vs: 'Die untere Diode zeigt gegen den Strom. In Reihe genügt eine gesperrte Diode, dann fliesst nichts.',
  sv: 'Die obere Diode zeigt gegen den Strom. In Reihe genügt eine gesperrte Diode, dann fliesst nichts.',
  par: 'Eine der zwei parallelen Dioden zeigt nach unten. Der Strom nimmt diesen Weg.',
};
export const leuchtText = LEUCHTET;
const TEST: Record<'gut' | 'kurz' | 'offen', { opt: string; why: string }> = {
  gut: { opt: 'in Ordnung', why: 'Ein Weg leitet mit etwa 0,6 V, der andere sperrt (OL). So muss es sein.' },
  kurz: { opt: 'Kurzschluss', why: 'In beiden Richtungen 0,00 V: Die Diode leitet immer und sperrt nie mehr.' },
  offen: { opt: 'unterbrochen', why: 'In beiden Richtungen OL: Es fliesst nie Strom.' },
};
export const testText = TEST;
const KTEXT: Record<B.Kurve, [string, string]> = {
  AC: ['Wechselspannung U_S', 'Die Kurve geht unter die Nulllinie: Das ist noch Wechselspannung.'],
  E1: ['Einwegschaltung E1', 'Jede zweite Halbwelle fehlt, dazwischen ist eine Pause: E1.'],
  B2: ['Brücke B2', 'Beide Halbwellen sind oben, ohne Pause: B2.'],
  C: ['B2 mit Kondensator', 'Die Spannung fällt nicht mehr auf 0 V. Der Kondensator füllt die Täler: B2 mit Glättung.'],
  DC: ['', ''],
};
export const kurvenText = KTEXT;
/** Dioden, die in Halbwelle hw leiten (Index im Bild). */
export const PAAR = { 1: [0, 2], 2: [1, 3] } as const;
const paarName = (n: string[], a: readonly number[]) => a.map((i) => n[i]).sort().join(' und ');

export const AUFGABEN_1: Task[] = sauber([
  task({
    id: 'gl1', karte: 'diode', stufe: 1, familie: 'bild', src: AL + '69',
    title: 'Diode: Anschlüsse und Stromrichtung',
    gen: () => ({ kehr: Math.random() < 0.5, o: ord(2, 3, 3) }),
    draw: (p) => B.symbolBild({ kehr: p.kehr, frage: true }),
    text: () => 'Oben siehst du das Schaltzeichen einer Diode, unten das Bauteil in der gleichen Lage. a) Welcher Anschluss ist die Kathode? b) In welcher Richtung lässt sie den Strom durch? c) Was bedeutet der helle Ring auf dem Bauteil?',
    asks: (p) => {
      const [k, a] = p.kehr ? ['1', '2'] : ['2', '1'];
      return [
        W('a) Kathode', p.o[0], `Anschluss ${k}`, [[`Anschluss ${a}`, 'Dort ist die flache Seite des Dreiecks. Das ist die Anode. Die Kathode ist der Strich.']]),
        W('b) Durchlassrichtung', p.o[1], `von ${a} nach ${k}`, [[`von ${k} nach ${a}`, 'Das ist die Sperrrichtung. Die Spitze des Dreiecks zeigt, wohin der Strom darf.'], ['in beide Richtungen', 'Dann wäre es nur ein Draht. Eine Diode ist ein Ventil für den Strom.']]),
        W('c) Ring', p.o[2], 'Dort ist die Kathode', [['Dort ist die Anode', 'Der Ring entspricht dem Strich im Schaltzeichen. Das ist die Kathode.'], ['Dort muss immer plus hin', 'In Durchlassrichtung liegt plus an der Anode, also gegenüber vom Ring.']]),
      ];
    },
    tipps: () => ['Das Schaltzeichen sieht aus wie ein Pfeil, der gegen eine Wand zeigt.', 'Der Pfeil zeigt die erlaubte Stromrichtung. Die Wand ist die Kathode.', 'Der Ring auf dem Bauteil liegt auf der gleichen Seite wie der Strich.'],
    loesung: (p) => { const [k, a] = p.kehr ? ['1', '2'] : ['2', '1']; return [`a) Der Strich ist die Kathode: Anschluss ${k}. Die flache Dreieckseite ist die Anode: Anschluss ${a}.`, `b) Der Strom fliesst in Richtung der Spitze: von ${a} nach ${k}, also von der Anode zur Kathode.`, 'c) Der Ring markiert die Kathode.']; },
    loesungsbild: (p) => B.symbolBild({ kehr: p.kehr, weg: true }),
  }),

  task({
    id: 'gl2', karte: 'diode', stufe: 1, familie: 'bild', src: AL + '69 (eigene Schaltung)',
    title: 'Welche Leuchten leuchten?',
    gen: () => ({ z: mischen<B.Zweig>(['v', 's', pick<B.Zweig>(['vv', 'par']), pick<B.Zweig>(['vs', 'sv'])]) }),
    draw: (p) => B.lampenBild(p.z),
    text: () => 'Vier Leuchten hängen mit Dioden an 24 V Gleichspannung. Welche leuchten? (Die kleine Spannung an den Dioden spielt hier keine Rolle.)',
    asks: (p) => p.z.map((z: B.Zweig, i: number) => ({
      kind: 'choice' as const, k: `–PF${i + 1}`, opts: ['leuchtet', 'bleibt dunkel'], a: B.leitet(z) ? 0 : 1,
      why: B.leitet(z) ? [undefined, LEUCHTET[z]] : [LEUCHTET[z], undefined],
    })),
    tipps: () => ['Der Strom will von +24 V oben nach 0 V unten.', 'Er kommt nur durch Dioden, deren Spitze nach unten zeigt.', 'In Reihe müssen alle Dioden leiten. Parallel genügt eine.'],
    loesung: (p) => p.z.map((z: B.Zweig, i: number) => `–PF${i + 1} ${B.leitet(z) ? 'leuchtet' : 'bleibt dunkel'}. ${LEUCHTET[z]}`),
    loesungsbild: (p) => B.lampenBild(p.z, { an: true }),
  }),

  task({
    id: 'gl3', karte: 'diode', stufe: 1, familie: 'bild', src: AL + '69',
    title: 'Kennlinie: Bereiche benennen',
    gen: () => ({ o: ord(4, 4, 4, 3) }),
    draw: () => B.bereiche({ nr: true }),
    text: () => 'Das ist die Kennlinie einer Siliziumdiode (nicht massstäblich). Benenne a) Stelle 1, b) Stelle 2 und c) Stelle 4. d) Wie gross ist die Spannung an Stelle 2 etwa?',
    asks: (p) => [
      W('a) Stelle 1', p.o[0], 'Sperrbereich', [['Durchlassbereich', 'Im Durchlassbereich fliesst Strom. Bei 1 liegt die Kurve auf der Nulllinie.'], ['Durchbruch', 'Beim Durchbruch schiesst der Strom nach unten. Bei 1 fliesst fast keiner.'], ['Schleusenspannung', 'Sie liegt rechts von null, wo der Strom zu steigen beginnt.']]),
      W('b) Stelle 2', p.o[1], 'Schleusenspannung', [['Durchbruchspannung', 'Der Durchbruch liegt ganz links, bei hoher Sperrspannung.'], ['Leerlaufspannung', 'Das ist die Spannung einer Quelle ohne Last.'], ['Effektivspannung', 'Das ist ein Wert der Wechselspannung.']]),
      W('c) Stelle 4', p.o[2], 'Durchbruch', [['Sperrbereich', 'Im Sperrbereich fliesst fast kein Strom. Bei 4 steigt er plötzlich stark an.'], ['Durchlassbereich', 'Der Durchlassbereich liegt rechts, bei positiver Spannung.'], ['Schleusenspannung', 'Sie liegt auf der rechten Seite, bei kleiner Spannung.']]),
      W('d) Spannung an Stelle 2', p.o[3], 'etwa 0,7 V', [['etwa 7 V', 'Zehnmal zu viel. Eine Siliziumdiode leitet schon bei weniger als 1 V.'], ['etwa 70 V', 'So gross kann die Spannung in Sperrrichtung werden, nicht beim Leiten.']]),
    ],
    tipps: () => ['Rechts von null: Spannung in Durchlassrichtung. Links von null: Spannung in Sperrrichtung.', 'Wo liegt die Kurve auf der Achse? Dort fliesst fast kein Strom.', 'Die Schleuse «öffnet» rechts bei etwa 0,7 V. Links bricht die Diode erst bei hoher Spannung durch.'],
    loesung: () => ['a) 1 = Sperrbereich: Es fliesst nur ein winziger Sperrstrom.', 'b) 2 = Schleusenspannung (im Lehrgang: Schwellenspannung). Ab hier leitet die Diode.', 'c) 4 = Durchbruch: Die Sperrspannung ist zu gross. Eine normale Diode geht dabei kaputt.', `d) Bei Silizium ${eq(`${l('U_F')} ≈ 0,7 V`)}. 3 ist der Durchlassbereich.`],
    loesungsbild: () => B.bereiche(),
  }),

  task({
    id: 'gl4', karte: 'diode', stufe: 2, familie: 'kette', src: AL + '69 (eigene Kennlinie)',
    title: 'Aus der Kennlinie: Spannung und Wärme',
    gen: () => ({ I: pick([1, 2, 3]), o: ord(3) }),
    draw: (p) => B.kennlinie({ I: p.I, zeig: 0 }),
    text: (p) => `Durch diese Gleichrichterdiode fliessen dauernd ${m(`I_F = ${p.I} A`)}. a) Lies die Durchlassspannung ${l('U_F')} ab. b) Berechne die Verlustleistung ${v('P_V')}. c) Der Strom wird doppelt so gross. Wie ändert sich ${v('P_V')}?`,
    asks: (p) => [
      { k: 'a) U_F', unit: 'V', v: +B.uF(p.I).toFixed(2), tol: 0.025 },
      { k: 'b) P_V', unit: 'W', v: +(B.uF(p.I) * p.I).toFixed(2), tol: 0.03 },
      W('c) Verlustleistung', p.o[0], 'mehr als doppelt so gross', [['genau doppelt so gross', 'Der Strom verdoppelt sich, aber auch U_F steigt noch ein wenig. Zusammen gibt das mehr als das Doppelte.'], ['ungefähr gleich gross', 'P_V = U_F · I_F. Mit doppeltem Strom steigt auch die Wärme.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: 0.6, msg: 'Das ist die Spannung, bei der die Kurve beginnt. Geh beim gegebenen Strom waagrecht bis zur Kurve.' },
      { ask: 1, v: B.uF(p.I) * p.I * p.I, msg: 'Nur einmal mit dem Strom multiplizieren: P_V = U_F · I_F.' },
      { ask: 1, v: B.uF(p.I) / p.I, msg: 'Nicht teilen. Leistung = Spannung mal Strom.' },
    ],
    tipps: () => ['Leistung ist Spannung mal Strom, auch bei der Diode.', 'Suche I_F auf der senkrechten Achse, geh waagrecht zur Kurve, dann senkrecht nach unten.', 'P_V = U_F · I_F.'],
    loesung: (p) => { const u = +B.uF(p.I).toFixed(2); return [
      `a) Bei ${m(`${p.I} A`)} waagrecht zur Kurve, dann nach unten: ${eq(`${l('U_F')} = ${fmt(u, 1)} V`)}`,
      `b) ${eq(`${v('P_V')} = ${l('U_F')} · ${m('I_F')} = ${fmt(u, 1)} V · ${p.I} A = ${v(fmt(u * p.I, 1) + ' W')}`)}. Diese Wärme muss weg, grosse Dioden brauchen dafür einen Kühlkörper.`,
      'c) Der Strom ist doppelt so gross und U_F auch noch etwas grösser. P_V wird mehr als doppelt so gross.',
    ]; },
    loesungsbild: (p) => B.kennlinie({ I: p.I, zeig: 2, pv: 'P_V' }),
  }),

  task<{ r: ('gut' | 'kurz' | 'offen')[]; u: string }>({
    id: 'gl5', karte: 'diode', stufe: 2, familie: 'fehler', src: AL + '69 (eigene Situation)',
    title: 'Diodentest: Welche ist kaputt?',
    gen: () => ({ r: mischen(['gut', 'kurz', 'offen'] as const), u: pick(['0,54', '0,58', '0,61', '0,65']) }),
    draw: (p) => B.testBild(p.r.map((x): [string, string] => (x === 'gut' ? [p.u, 'OL'] : x === 'kurz' ? ['0,00', '0,00'] : ['OL', 'OL']))),
    text: () => 'Du misst drei ausgebaute Dioden mit der Funktion «Diodentest». Das Multimeter zeigt die Durchlassspannung in Volt. OL heisst: Es fliesst kein Strom. In welchem Zustand sind die Dioden A, B und C?',
    asks: (p) => p.r.map((x, i) => {
      const keys = ['gut', 'kurz', 'offen'] as const;
      return { kind: 'choice' as const, k: `Diode ${'ABC'[i]}`, opts: keys.map((k) => TEST[k].opt), a: keys.indexOf(x), why: keys.map((k) => (k === x ? undefined : TEST[x].why)) };
    }),
    tipps: () => ['Eine gute Diode leitet nur in einer Richtung.', 'Vergleiche bei jeder Diode die obere und die untere Anzeige.', 'Zwei gleiche Anzeigen heissen immer: kaputt. 0,00 V = Kurzschluss, OL = unterbrochen.'],
    loesung: (p) => p.r.map((x, i) => `Diode ${'ABC'[i]}: <b>${TEST[x].opt}</b>. ${TEST[x].why}`),
  }),

  // ---------- Gleichrichter ----------
  task<{ hw: 1 | 2; n: string[]; o: number[][] }>({
    id: 'gl6', karte: 'gleichrichter', stufe: 1, familie: 'bild', src: AL + '70, Brückenschaltung B2',
    title: 'Brücke B2: Weg des Stroms',
    gen: () => ({ hw: pick([1, 2] as const), n: mischen(B.NAMEN), o: ord(4, 3, 3) }),
    draw: (p) => B.b2Bild({ namen: p.n, pol: p.hw }),
    text: (p) => `Im Moment ist ${p.hw === 1 ? 'oben' : 'unten'} am Transformator plus. a) Welche zwei Dioden leiten? b) Wie fliesst der Strom durch die Last R_L? c) Was ändert sich in der nächsten Halbwelle?`,
    asks: (p) => {
      const an = PAAR[p.hw], aus = PAAR[p.hw === 1 ? 2 : 1];
      return [
        W('a) Es leiten', p.o[0], paarName(p.n, an), [
          [paarName(p.n, aus), `Diese zwei leiten in der anderen Halbwelle, wenn ${p.hw === 1 ? 'unten' : 'oben'} plus ist.`],
          [paarName(p.n, [0, 1]), 'Diese zwei führen beide zur Plus-Klemme. Für den Rückweg fehlt eine Diode auf der Minus-Seite.'],
          [paarName(p.n, [2, 3]), 'Diese zwei kommen beide von der Minus-Klemme. Für den Hinweg fehlt eine Diode zur Plus-Klemme.'],
        ]),
        W('b) Durch die Last', p.o[1], 'von oben nach unten', [['von unten nach oben', 'Die Dioden zeigen alle zur Plus-Klemme. Der Strom kommt oben an und fliesst durch die Last nach unten.'], ['abwechselnd in beide Richtungen', 'So wäre es ohne Gleichrichter. Die Brücke sorgt dafür, dass die Richtung gleich bleibt.']]),
        W('c) Nächste Halbwelle', p.o[2], 'die anderen zwei Dioden leiten', [['keine der Dioden leitet mehr', 'So ist es bei der Einwegschaltung E1. Die Brücke nutzt beide Halbwellen.'], ['die gleichen zwei Dioden leiten', 'Plus und minus tauschen am Transformator. Diese zwei Dioden sperren dann.']]),
      ];
    },
    tipps: () => ['Fahre mit dem Finger bei plus los. An jeder Verzweigung darfst du nur in Richtung der Spitze weiter.', 'Der Strom muss zur Klemme +, durch die Last, zur Klemme − und zurück zum Transformator.', 'Es leiten immer zwei Dioden, die sich in der Raute gegenüberliegen.'],
    loesung: (p) => [`a) Der Strom geht durch ${p.n[PAAR[p.hw][0]]} zur Klemme + und kommt durch ${p.n[PAAR[p.hw][1]]} zurück. Es leiten ${paarName(p.n, PAAR[p.hw])}.`, 'b) Er fliesst von + nach −, im Bild von oben nach unten durch die Last.', 'c) Plus und minus tauschen. Dann leiten die anderen zwei Dioden. Durch die Last fliesst der Strom gleich wie vorher.'],
    loesungsbild: (p) => B.b2Bild({ namen: p.n, weg: p.hw }),
  }),

  task<{ k: B.Kurve[] }>({
    id: 'gl7', karte: 'gleichrichter', stufe: 1, familie: 'bild', src: AL + '70–71',
    title: 'Welche Kurve gehört zu welcher Schaltung?',
    gen: () => ({ k: mischen(['AC', 'E1', 'B2', 'C'] as B.Kurve[]) }),
    draw: (p) => B.kurvenBild(p.k),
    text: () => 'Mit dem Oszilloskop hast du vier Spannungen aufgenommen. Ordne die Kurven A bis D zu.',
    asks: (p) => (['AC', 'E1', 'B2', 'C'] as B.Kurve[]).map((x) => ({
      kind: 'choice' as const, k: KTEXT[x][0], opts: ['A', 'B', 'C', 'D'], a: p.k.indexOf(x), why: p.k.map((y) => (y === x ? undefined : KTEXT[y][1])),
    })),
    tipps: () => ['Eine gleichgerichtete Spannung geht nie unter null.', 'E1 lässt nur jede zweite Halbwelle durch. B2 klappt die unteren nach oben.', 'Mit Kondensator fällt die Spannung zwischen den Spitzen nur wenig.'],
    loesung: (p) => (['AC', 'E1', 'B2', 'C'] as B.Kurve[]).map((x) => `${KTEXT[x][0]}: Kurve <b>${'ABCD'[p.k.indexOf(x)]}</b>. ${KTEXT[x][1]}`),
  }),

  task({
    id: 'gl8', karte: 'gleichrichter', stufe: 2, familie: 'fehler', src: AL + '70 (eigene Situation)',
    title: 'Brücke löst die Sicherung aus',
    gen: () => ({ f: pick([0, 1, 2, 3]), o: ord(3) }),
    text: () => 'Ein Lernender hat eine Brücke aus vier Einzeldioden gelötet. Beim Einschalten löst sofort die Feinsicherung aus. a) Eine Diode ist verkehrt eingebaut. Tippe sie an. b) Was passiert in dieser Schaltung?',
    asks: (p) => [
      { kind: 'fehlerbild', k: 'a) Verkehrte Diode antippen', basis: () => B.b2Bild({ falsch: p.f, titel: 'Brücke mit einem Fehler' }), korrigiert: () => B.b2Bild(),
        stellen: B.DIODEN.map(([x, y], i) => ({ id: `d${i}`, name: `Diode ${B.NAMEN[i]}`, x, y, fehler: i === p.f, r: 34, msg: i === p.f ? 'Diese Spitze zeigt von der Plus-Klemme weg oder zur Minus-Klemme hin. Richtig zeigen alle Spitzen in Richtung plus.' : 'Diese Diode ist richtig: Ihre Spitze zeigt von minus weg oder zu plus hin.' })) },
      W('b) Folge', p.o[0], 'Kurzschluss in jeder zweiten Halbwelle', [['Kurzschluss in beiden Halbwellen', 'In einer Halbwelle ist der Weg durch die verkehrte Diode gesperrt. Dann fliesst gar kein Strom.'], ['Wechselspannung an der Last', 'Zwei Dioden in Folge überbrücken die Last. Der Strom fliesst an ihr vorbei.']]),
    ],
    tipps: () => ['In einer richtigen Brücke zeigen alle vier Spitzen in Richtung der Plus-Klemme.', 'Vergleiche die vier Dioden: Welche zeigt anders als die anderen?', 'Verfolge dann den Strom: Kommt er durch zwei Dioden zurück zum Transformator, ohne die Last zu treffen?'],
    loesung: (p) => [`a) ${B.NAMEN[p.f]} ist verkehrt. Alle Spitzen müssen von der Minus-Seite zur Plus-Seite zeigen.`, 'b) In einer Halbwelle fliesst der Strom durch zwei Dioden direkt zum Transformator zurück. Das ist ein Kurzschluss, die Sicherung löst aus.', 'In der anderen Halbwelle sperrt die verkehrte Diode. Es fliesst nichts.', 'In der Praxis nimmt man darum oft einen fertigen Brückengleichrichter mit vier Anschlüssen (~ ~ + −).', 'Warnung: Vor dem Transformator liegen 230 V. Berühren kann tödlich sein. Vor jeder Arbeit an der Brücke den Netzstecker ziehen.'],
  }),

  task({
    id: 'gl9', karte: 'gleichrichter', stufe: 2, familie: 'rechnen', src: AL + '70, Mittelwert der Gleichspannung',
    title: 'Mittelwert bei E1 und B2',
    gen: erst({ us: 24, r: 100 }, () => ({ us: pick([6, 10, 12, 15, 18, 24, 30, 48]), r: pick([47, 68, 100, 150, 220]) })),
    draw: (p) => B.e1Bild({ us: `U_S = ${p.us} V`, ul: 'U_d', rl: 'R_L' }),
    text: (p) => `Im Bild siehst du die Einwegschaltung E1. Der Transformator liefert ${l(`U_S = ${p.us} V`)} (Effektivwert). Wie gross ist der Mittelwert ${l('U_d')} der Gleichspannung a) mit E1 und b) mit einer Brücke B2 am gleichen Transformator? c) Welcher Strom I fliesst bei B2 im Mittel durch R_L = ${p.r} Ω? Die Spannung an den Dioden vernachlässigst du.`,
    asks: (p) => [{ k: 'a) U_d bei E1', unit: 'V', v: mittelE1(p.us) }, { k: 'b) U_d bei B2', unit: 'V', v: mittelB2(p.us) }, { k: 'c) I', unit: 'mA', v: mA(mittelB2(p.us), p.r) }],
    fehler: (p) => [
      { ask: 0, v: 0.9 * p.us, msg: '0,9 gilt für die Brücke B2. Bei E1 fehlt jede zweite Halbwelle, darum nur 0,45.' },
      { ask: 0, v: p.us / 2, msg: 'Nicht genau die Hälfte: Faktor 0,45.' },
      { ask: 1, v: 0.45 * p.us, msg: '0,45 gilt für E1. B2 nutzt beide Halbwellen, also doppelt so viel: 0,9.' },
      { ask: 1, v: Math.SQRT2 * p.us, msg: 'Das ist der Scheitelwert. Gefragt ist der Mittelwert über die ganze Zeit.' },
      { ask: 2, v: mA(p.us, p.r), msg: 'Nimm den Mittelwert U_d aus b), nicht U_S.' },
      { ask: 2, v: mittelB2(p.us) / p.r, msg: 'Das ist der Strom in A. Gefragt ist er in mA (mal 1000).' },
    ],
    tipps: () => ['E1 nutzt nur eine Halbwelle, B2 beide. B2 gibt also doppelt so viel.', 'Faktoren: E1 0,45 und B2 0,9, je mal U_S.', 'Strom: I = U_d : R_L, dann mal 1000 für mA.'],
    loesung: (p) => [
      `a) ${eq(`${l('U_d')} = 0,45 · ${l('U_S')} = 0,45 · ${p.us} V = ${l(fmt(mittelE1(p.us)) + ' V')}`)}`,
      `b) ${eq(`${l('U_d')} = 0,9 · ${l('U_S')} = 0,9 · ${p.us} V = ${l(fmt(mittelB2(p.us)) + ' V')}`)}`,
      `c) ${eq(`${m('I')} = ${l('U_d')} : R_L = ${fmt(mittelB2(p.us))} V : ${p.r} Ω = ${m(fmt(mA(mittelB2(p.us), p.r)) + ' mA')}`)}`,
      'Woher kommen die Faktoren? E1: √2 : π = 0,45. B2: 2 · √2 : π = 0,9.',
    ],
    loesungsbild: () => B.verlaufBild('B2', { mittel: 'U_d', dach: 'Û' }),
  }),

  task({
    id: 'gl10', karte: 'gleichrichter', stufe: 3, familie: 'umgekehrt', src: AL + '70 (umgekehrt, eigene Werte)',
    title: 'Welchen Transformator brauchst du?',
    gen: () => ({ ud: pick([12, 18, 20, 24, 36]), o: ord(3) }),
    text: (p) => `Ein Magnet in einer Vorrichtung braucht im Mittel ${l(`${p.ud} V`)} Gleichspannung. Er wird über eine Brücke B2 ohne Kondensator gespeist. a) Welche Wechselspannung ${l('U_S')} muss der Transformator liefern, wenn du die Dioden vernachlässigst? b) Jede leitende Diode braucht 0,7 V. Wie viel Spannung geht an den Dioden zusammen verloren? c) Rechne ${l('U_S')} nochmals, jetzt mit diesem Verlust (vereinfacht: zuerst zum Mittelwert dazuzählen).`,
    asks: (p) => [{ k: 'a) U_S ohne Verlust', unit: 'V', v: p.ud / 0.9 }, { k: 'b) Verlust', unit: 'V', v: 2 * UF, exakt: true }, { k: 'c) U_S mit Verlust', unit: 'V', v: (p.ud + 2 * UF) / 0.9 }],
    fehler: (p) => [
      { ask: 0, v: 0.9 * p.ud, msg: 'Umgekehrt: U_d ist gegeben, U_S gesucht. Also durch 0,9 teilen.' },
      { ask: 0, v: p.ud / 0.45, msg: '0,45 gilt für E1. Hier ist es eine Brücke: 0,9.' },
      { ask: 1, v: 4 * UF, msg: 'Vier Dioden sind eingebaut, aber es leiten immer nur zwei gleichzeitig.' },
      { ask: 1, v: UF, msg: 'Der Strom geht hin und zurück je durch eine Diode, also durch zwei.' },
      { ask: 2, v: p.ud / 0.9 + 2 * UF, msg: 'Zuerst den Verlust zum Mittelwert zählen, dann erst durch 0,9 teilen.' },
      { ask: 2, v: (p.ud - 2 * UF) / 0.9, msg: 'Der Transformator muss mehr liefern, nicht weniger. Verlust dazuzählen.' },
    ],
    tipps: () => ['Bei B2 gilt U_d = 0,9 · U_S. Stelle nach U_S um.', 'Der Strom geht auf dem Hinweg und auf dem Rückweg durch je eine Diode.', 'c) (U_d + 1,4 V) : 0,9.'],
    loesung: (p) => [
      `a) Umstellen: ${eq(`${l('U_S')} = ${l('U_d')} : 0,9 = ${p.ud} V : 0,9 = ${l(fmt(p.ud / 0.9) + ' V')}`)}`,
      `b) Immer zwei Dioden leiten: ${eq('2 · 0,7 V = 1,4 V')}`,
      `c) ${eq(`${l('U_S')} = (${p.ud} V + 1,4 V) : 0,9 = ${l(fmt((p.ud + 1.4) / 0.9) + ' V')}`)}`,
    ],
    loesungsbild: (p) => B.b2Bild({ us: `U_S = ${fmt((p.ud + 1.4) / 0.9)} V`, ul: `${p.ud} V`, weg: 1 }),
  }),

  task({
    id: 'gl11', karte: 'gleichrichter', stufe: 3, familie: 'waswaere', src: AL + '70 (eigene Situation)',
    title: 'Fehlersuche: Nur noch die halbe Spannung',
    gen: () => ({ us: pick([12, 18, 24, 30, 40]), o: ord(3) }),
    draw: (p) => B.b2Bild({ us: `U_S = ${p.us} V`, ul: `${fmt(mittelE1(p.us))} V`, titel: 'Brücke B2 mit zu kleiner Ausgangsspannung' }),
    text: (p) => `An dieser Brücke misst du am Ausgang im Mittel nur ${l(fmt(mittelE1(p.us)) + ' V')}. Der Transformator liefert richtig ${l(`U_S = ${p.us} V`)} bei 50 Hz. a) Wie viel müsste es sein (Dioden vernachlässigt)? b) Welcher Fehler passt dazu? c) Wie viele Halbwellen pro Sekunde kommen im gesunden Zustand an der Last an? d) Wie viele sind es jetzt?`,
    asks: (p) => [
      { k: 'a) Sollwert U_d', unit: 'V', v: mittelB2(p.us) },
      W('b) Fehler', p.o[0], 'eine Diode ist unterbrochen', [['eine Diode hat Kurzschluss', 'Dann wäre der Transformator in einer Halbwelle kurzgeschlossen und die Sicherung würde auslösen.'], ['alle vier Dioden sind verkehrt', 'Dann wären nur plus und minus vertauscht. Die Höhe der Spannung bliebe gleich.']]),
      { k: 'c) gesund', unit: 'pro s', v: 100, exakt: true }, { k: 'd) mit Fehler', unit: 'pro s', v: 50, exakt: true },
    ],
    fehler: (p) => [
      { ask: 0, v: mittelE1(p.us), msg: 'Das ist der gemessene Wert. Für B2 gilt der Faktor 0,9.' },
      { ask: 2, v: 50, msg: '50 Hz heisst 50 ganze Perioden pro Sekunde. Jede hat zwei Halbwellen.' },
      { ask: 2, v: 200, msg: 'Eine Periode hat zwei Halbwellen, nicht vier.' },
      { ask: 3, v: 100, msg: 'Ein Diodenpaar fällt aus. Damit fehlt jede zweite Halbwelle.' },
      { ask: 3, v: 25, msg: 'Es fehlt jede zweite Halbwelle. Von 100 bleiben 50.' },
    ],
    tipps: () => ['Vergleiche Sollwert und Messwert. Wie gross ist das Verhältnis?', 'Fällt eine Diode aus, sperrt ihr ganzes Paar. Die Brücke arbeitet noch wie E1.', '50 Hz: 50 Perioden pro Sekunde, jede mit zwei Halbwellen.'],
    loesung: (p) => [
      `a) ${eq(`${l('U_d')} = 0,9 · ${l('U_S')} = 0,9 · ${p.us} V = ${l(fmt(mittelB2(p.us)) + ' V')}`)}`,
      `b) Gemessen ist genau die Hälfte, also der Wert von E1: ${eq(`0,45 · ${p.us} V = ${fmt(mittelE1(p.us))} V`)}. Eine Diode ist unterbrochen, ihr Paar liefert nichts mehr.`,
      `c) ${eq('2 · 50 = 100')} Halbwellen pro Sekunde.`, 'd) Jede zweite fehlt: noch 50 pro Sekunde.',
    ],
    loesungsbild: (p) => B.b2Bild({ us: `U_S = ${p.us} V`, defekt: 0, weg: 2 }),
  }),

  task({
    id: 'gl12', karte: 'gleichrichter', stufe: 3, familie: 'bild', src: AL + '70, Brückenschaltung B2 (andere Anordnung)',
    title: 'Brücke selbst verdrahten',
    gen: () => ({ kehr: Math.random() < 0.5 }),
    text: (p) => `Vier Dioden sitzen auf einer Platine, die Mitten sind schon verbunden. Verbinde Transformator, Dioden und Last zu einer Brücke B2. Achte auf plus und minus an der Last.${p.kehr ? ' Schau genau hin: Die rechten zwei Dioden sind anders eingelötet als die linken.' : ''}`,
    asks: (p) => [verdrahten(p.kehr)],
    tipps: () => ['Jeder Anschluss des Transformators kommt an die Mitte eines Diodenpaars.', 'Wo zwei Striche (Kathoden) frei sind, entsteht plus. Verbinde sie miteinander.', 'Die zwei freien Dreieckseiten (Anoden) sind minus. Dann plus und minus zur Last führen.'],
    loesung: (p) => ['Der Transformator kommt an die zwei Mittelpunkte.', `Die Kathoden zusammen geben plus: –R1 oben und –${p.kehr ? 'R4 unten' : 'R3 oben'}. Die Anoden zusammen geben minus: –R2 unten und –${p.kehr ? 'R3 oben' : 'R4 unten'}.`, 'Kontrolle: Verfolge den Strom für beide Halbwellen. Er muss jedes Mal bei plus in die Last hinein.'],
    loesungsbild: (p) => fertig(p.kehr),
  }),
]);
