// Bild-Erklärung: Pressverbindung herstellen und Nieten (pv22–pv40, pv44, pv45).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { zelle } from '../../zeichnung/passungen/erklaerung-bilder';
import * as B from './bilder';
import { BLIND_15977, BLIND_LOCH, BLIND_NORM, WERKSTOFF, aenderung, gesetzt, lochleibung, schaftlaenge, scherNiet } from './daten';
import { aT } from './erklaerung-rechnen';
import { ablauf, einpr, fase, galvanik, gefuegt, nietZug, projektion, reihe, ring, scherKreise, schnapp, skala, wn, wort, zeichen, type Verfahren, type Zeichen } from './erklaerung-bilder';

const R = { resultat: true };
const ST = WERKSTOFF.stahl.a;
const drei = (r: B.Panel[], o: { namen?: boolean } = {}): Bild => () => B.dreiZustaende(r, o);
const KRW: B.Panel[] = ['kalt', 'raum', 'warm'];
const niete = (r: B.NietArt[], namen = false): Bild => () => B.nietArten(r, { namen });
/** Rahmen um ein Teilbild (Spalten der Mehrfachbilder). */
export const feld = (b: Bild, x: number, w: number, h: number): Bild => dazu(b, (s) => { const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); for (const [k, q] of Object.entries({ x, y: 6, width: w, height: h, rx: 8, fill: 'none', stroke: '#e0b400', 'stroke-width': 3.5 })) r.setAttribute(k, String(q)); s.append(r); });
export const panel = (b: Bild, i: number, h = 256) => feld(b, 14 + i * 210, 204, h);
const nietFeld = (b: Bild, i: number, h = 236) => feld(b, 10 + i * 157, 150, h);
const ART: B.NietArt[] = ['halbrund', 'senk', 'blind', 'hohl'];
const MERK: Record<B.NietArt, string> = {
  halbrund: 'zwei gewölbte Köpfe, die auf den Blechen liegen',
  senk: 'kegelige Köpfe, die im Blech versenkt sind. Aussen ist alles flach',
  blind: 'einen langen dünnen Dorn, der oben aus dem Niet schaut',
  hohl: 'einen leeren Schaft. Du siehst in der Mitte durch den Niet',
};
const NAH: Record<B.NietArt, string> = {
  halbrund: 'Der Senkniet hat auch zwei Köpfe und einen vollen Schaft. Seine Köpfe stehen aber nicht vor.',
  senk: 'Der Halbrundniet hat auch zwei Köpfe und einen vollen Schaft. Seine Köpfe stehen aber vor.',
  blind: 'Der Hohlniet hat innen auch ein Loch. In ihm steckt aber kein Dorn.',
  hohl: 'Der Blindniet ist auch hohl. In ihm steckt aber noch der Dorn.',
};
/** Tabelle Verfahren: Vorlochen und Zugang. */
const VT = [['Verfahren', 'Loch vorher?', 'Zugang', 'Nietteil?'], ['Hammerniet', 'ja', 'zwei Seiten', 'ja'], ['Blindniet', 'ja', 'eine Seite', 'ja'], ['Stanzniet', 'nein', 'zwei Seiten', 'ja'], ['Clinchen', 'nein', 'zwei Seiten', 'nein']];
const VB = [160, 150, 160, 130];
export const verfTab = (n = 3): Bild => () => tabelle('Nietverfahren im Vergleich', VT.map((z, i) => z.map((x, j) => (i === 0 || j <= n ? x : '?'))), VB);
export const verfZeile = (r: number, c?: number): Bild => zelle(verfTab(), VB, [r, c]);
const SYS = {
  herk: { n: 'Herkömmliche Niete', w: 'Man schlägt oder bördelt ihn mit Werkzeug von beiden Seiten. Das Loch ist vorher schon da', z: 0 },
  blind: { n: 'Blindniete', w: 'Er wird nur von einer Seite gesetzt', z: 1 },
  stanz: { n: 'Stanzniete', w: 'Er macht sein Loch selbst', z: 2 },
  mutter: { n: 'Nietmuttern und -bolzen', w: 'Danach hat man ein Gewinde im Blech', z: 3 },
} as const;
const vier = (gelb?: number) => reihe([{ v: 'hammer', n: 'herkömmlich' }, { v: 'blind', n: 'Blindniet', ph: 1 }, { v: 'stanz', n: 'Stanzniet', ph: 1 }, { v: 'mutter', n: 'Nietmutter' }], gelb);

export const NIETEN: SchrittMap = {
  pv22: () => E([
    ['Die Achse ist dicker als die Bohrung. Sie muss trotzdem kalt hinein. Überlege bei jeder Frage: Was könnte dabei klemmen oder kratzen?', einpr(true)],
    ['a) Das Ende muss zuerst ins Loch finden. Eine lange, flache Schräge weitet die Bohrung sanft: <b>Fase ≈ 5°, 2 … 3 mm lang</b>.', fase('flach', { mass: true })],
    ['a) Eine Fase mit 45° ist zu kurz und zu steil. Ihre Kante hobelt Werkstoff von der Bohrung ab. Ohne Fase wird es noch schlimmer.', fase('steil')],
    ['b) Unter hohem Druck reiben die Flächen aneinander. Schmutz macht Riefen, trockener Stahl frisst. Darum <b>säubern und einfetten</b>.', fase('flach', { oel: true })],
    ['b) Entfetten klingt sauber, ist hier aber falsch. Der Sitz hält durch das Übermass, nicht durch trockene Flächen.', gefuegt({ druck: true, text: 'Das Übermass presst rundum.' })],
    ['c) Der Druck soll gleichmässig und gerade wirken: <b>langsam (≤ 2 mm/s) und ausgerichtet</b>. Schief angesetzt verkantet die Nabe. Schnell gepresst fressen die Flächen.', einpr()],
  ]),

  pv23: (p) => {
    const kalt = p.fall !== 2;
    return E([
      ['Zwei Dinge klären: Welches Teil verträgt die Temperatur nicht? Und welches passt nicht in Ofen oder Kältebad? Dann bleibt das andere Teil.', drei(KRW, { namen: true })],
      ['Bei Raumtemperatur gibt es kein Spiel. Du kannst die Welle kleiner machen (Bild A) oder das Loch grösser (Bild C). Beides hilft.', panel(panel(drei(KRW, { namen: true }), 0), 2)],
      [[
        'a) Kunststoff schmilzt oder verzieht sich in der Wärme. Die Nabe darf also nicht warm werden. Es bleibt: <b>Innenteil kühlen</b>.',
        'a) Das Aussenteil passt nicht in den Ofen. Das Innenteil ist kleiner und passt ins Kältebad. Also: <b>Innenteil kühlen</b>.',
        'a) Die 3 m lange Welle passt in kein Kältebad. Das Zahnrad aus Stahl verträgt Wärme und passt in den Ofen. Also: <b>Aussenteil erwärmen</b>.',
      ][p.fall], panel(drei(KRW, { namen: true }), kalt ? 0 : 2)],
      ['Beide Teile zu erwärmen bringt nichts. Dann wachsen Loch und Welle gemeinsam. Das Übermass bleibt fast gleich.', panel(drei(KRW, { namen: true }), 1)],
      [p.frage === 0
        ? 'b) Frage dich: Was macht das warme Teil nach dem Fügen? Es kühlt ab und wird kleiner. Darum heisst es <b>Schrumpfen</b>.'
        : 'b) Frage dich: Was macht das kalte Teil nach dem Fügen? Es wird wieder warm und grösser. Darum heisst es <b>Dehnen</b>.', wn({ zustand: p.frage === 0 ? 'erwaermen' : 'kuehlen', tW: p.frage === 0 ? '20 °C' : 'gekühlt', tB: p.frage === 0 ? 'erwärmt' : '20 °C' })],
      [`b) ${p.frage === 0 ? 'Dehnen' : 'Schrumpfen'} ist genau der umgekehrte Weg. Am Schluss sieht beides gleich aus: Die Nabe presst auf die Welle.`, gefuegt({ druck: true, text: p.frage === 0 ? 'nach dem Abkühlen' : 'nach dem Aufwärmen' })],
    ]);
  },

  pv24: (p) => {
    const r = (p.r as number[]).map((i) => KRW[i]), L = (z: number) => 'ABC'[p.r.indexOf(z)], pos = (z: number) => p.r.indexOf(z), b = drei(r);
    return E([
      ['Achte auf die gestrichelten Linien. Sie zeigen das Mass vom anderen Teil oder von vorher. Vergleiche damit Welle und Loch.', b],
      ['In einem Bild ist die Welle links dicker als das Loch rechts. Das ist der normale Zustand bei Raumtemperatur: Übermass.', panel(b, pos(1), 220)],
      [`a) Kälte macht Metall kleiner. In Bild <b>${L(0)}</b> liegt die Welle innerhalb der gestrichelten Linien. Sie ist gekühlt.`, panel(b, pos(0), 220)],
      [`b) Wärme macht das Loch grösser. In Bild <b>${L(2)}</b> liegt die Bohrung ausserhalb der gestrichelten Linien. Die Nabe ist erwärmt.`, panel(b, pos(2), 220)],
      [`c) In Bild <b>${L(1)}</b> passt nichts zusammen. Bei ${L(0)} und ${L(2)} entsteht Fügespiel, dort geht es.`, panel(drei(r, { namen: true }), pos(1))],
    ]);
  },

  pv25: (p) => E([
    ['Schnappen kennst du vom Geräusch: Es klickt. Suche das Teil, das sich beim Zusammenstecken biegt und dann einrastet.', schnapp(1)],
    ['Der Haken ist breiter als das Loch. Beim Eindrücken weicht er aus. Dafür muss der Werkstoff federn, zum Beispiel Kunststoff.', schnapp(2, 2)],
    ['b) Hinter der Kante federt er zurück und hält. Typisch ist also: <b>Ein federnder Haken rastet ein</b>.', schnapp(3, 3)],
    [`a) So hält <b>${p.bsp === 'Kabelbinder' ? 'der Kabelbinder' : 'die Abdeckkappe'}</b>. ${p.bsp === 'Kabelbinder' ? 'Im Kopf sitzt eine kleine Zunge. Sie federt und greift in die Zähne des Bands.' : 'Ihre Beine federn durch das Loch und halten hinter dem Blech.'}`, schnapp(3)],
    ['Der Spannstift federt zwar auch. Er klemmt aber mit Übermass in der Bohrung. Bei ihm rastet nichts hinter einer Kante ein.', gefuegt({ druck: true, text: 'Zum Vergleich: Übermass klemmt nur.' })],
  ]),

  pv26: (p) => {
    const vor = ['Verschiedene Werkstoffe lassen sich fügen', 'Das Gefüge der Teile bleibt unverändert'][p.v], nach = ['Die Nietlöcher schwächen die Bauteile', 'Korrosion an der Kontaktstelle ist möglich'][p.n];
    return E([
      ['Denke den Ablauf durch: Loch bohren, Niet einstecken, Kopf schlagen. Was ist daran gut? Was fehlt danach am Blech?', ablauf('hammer', 1)],
      ['Es wird nichts geschmolzen. Beim Schweissen dagegen wird das Blech sehr heiss. Vergleiche damit.', ablauf('hammer', 3)],
      [`a) Vorteil: <b>${vor}</b>. ${p.v === 0 ? 'Der Niet hält mechanisch. Die Werkstoffe müssen sich nicht verschweissen lassen.' : 'Ohne Schweisswärme bleibt der Werkstoff neben der Verbindung, wie er war.'}`, p.v === 0 ? galvanik('Aluminium', 'Stahl') : ablauf('hammer', 3, 3)],
      ['a) Zerstörungsfrei lösen geht nicht. Der Kopf ist fest geformt. Man muss den Niet ausbohren.', ring(ablauf('hammer', 3), 530, 176, 44, 26)],
      [`b) Nachteil: <b>${nach}</b>. ${p.n === 0 ? 'Im Loch fehlt Werkstoff. Der Rest des Blechs muss mehr tragen.' : 'Verschiedene Metalle und Wasser wirken wie eine kleine Batterie. Das unedlere Metall löst sich auf.'}`, p.n === 0 ? projektion({ d: 'd', s: 's', voll: false, satz: ['Im Loch fehlt Blech.', 'Hier drückt der Schaft.'] }) : galvanik('Aluminium', 'Stahl', { nass: true, rost: 'blech' })],
      ['b) Das veränderte Gefüge ist auch ein bekannter Nachteil. Es gehört aber zum Schweissen und nicht zum Nieten.', ablauf('hammer', 3)],
    ]);
  },

  pv27: () => E([
    ['Drei verschiedene Gedanken: Was passiert später bei Nässe? Was macht der Hammer mit dem Niet? Wie heiss muss Stahl sein, damit er weich wird?', ablauf('hammer', 2)],
    ['a) Zwei verschiedene Metalle und Wasser bilden ein galvanisches Element. Das unedlere Metall wird zerfressen.', galvanik('Aluminium', 'Stahl', { nass: true, rost: 'blech' })],
    ['a) Ist der Niet <b>gleich wie die Bauteile</b>, passiert das nicht. Auch ein edlerer Niet hilft nicht: Dann wird eben das Blech zerfressen.', galvanik('Stahl', 'Stahl', { nass: true })],
    ['b) Aus dem geraden Schaft wird ein Kopf. Der Werkstoff muss fliessen und dann so bleiben: <b>gut plastisch verformbar</b>.', ablauf('hammer', 3, 3)],
    ['b) Elastisch wäre falsch. Dann federt der Kopf zurück in die alte Form. Spröde wäre auch falsch, dann bricht er.', ring(ablauf('hammer', 3), 530, 176, 44, 26)],
    ['c) Stahl lässt sich glühend leicht umformen: <b>etwa 1000 °C</b>. Bei 500 °C ist er noch zu fest. Bei 1500 °C schmilzt er fast.', skala({ von: 20, bis: 1000, tv: '20 °C', tb: '1000 °C', dt: 'warm nieten', marken: [[500, 'noch', 'zu fest'], [1500, 'schmilzt', 'fast']] })],
  ]),

  pv28: (p) => {
    const r = (p.r as number[]).map((i) => ART[i]), b = niete(r), teil = (k: string, i: number): [string, Bild][] => {
      const a = ART[i], j = p.r.indexOf(i);
      return [[`${k}) ${B.NIET_NAME[a]}: Suche ${MERK[a]}. Das zeigt Bild <b>${'ABCD'[j]}</b>.`, nietFeld(b, j)], [`${k}) ${NAH[a]}`, nietFeld(b, p.r.indexOf(({ 0: 1, 1: 0, 2: 3, 3: 2 } as Record<number, number>)[i]))]];
    };
    return E([
      ['Prüfe bei jedem Bild zwei Stellen: Wie sieht der Kopf aus? Und was ist im Schaft, voll, leer oder ein Dorn?', b],
      ...teil('a', p.f1), ...teil('b', p.f2),
      ['Zur Kontrolle alle vier Namen. Jeder kommt genau einmal vor.', niete(r, true)],
    ]);
  },

  pv29: (p) => E([
    ['Stell dir die Nietstelle vor. Kommt auf der Rückseite eine Hand oder ein Werkzeug hin? Das entscheidet.', niete(['blind', 'halbrund', 'senk', 'hohl'])],
    [`${['Das Gehäuse ist geschlossen.', 'Das Vierkantrohr ist innen nicht erreichbar.', 'Der Träger ist geschlossen.', 'Der Hohlträger ist innen nicht erreichbar.'][p.fall]} Beim Hammernieten bräuchte es aber hinten einen Gegenhalter oder den Hammer.`, ablauf('hammer', 2, 2)],
    ['Dieser Niet kommt mit einer Seite aus. Man steckt ihn von vorne ein. Der Dorn hat hinten einen dicken Kopf.', ablauf('blind', 1, 1)],
    ['Die Nietzange zieht den Dorn nach vorne. Sein Kopf staucht die Hülse hinten zum Schliesskopf. Dann reisst der Dorn ab.', ablauf('blind', 3)],
    ['a) Also <b>Blindniet</b>. b) Der Grund: <b>Die Rückseite ist nicht zugänglich.</b>', nietFeld(niete(['blind', 'halbrund', 'senk', 'hohl']), 0)],
    ['Er hält nicht mehr aus als andere Niete. Er braucht auch ein Loch. Der Hohlniet sieht ähnlich aus, wird aber hinten mit Werkzeug umgebördelt.', nietFeld(niete(['blind', 'halbrund', 'senk', 'hohl']), 3)],
  ]),

  pv30: (p) => {
    const nr = (p.r as number[]).map((i) => String(i + 1)) as [string, string, string], T = ['Setzkopf', 'Nietschaft', 'Schliesskopf'], b: Bild = () => B.nietTeile(nr);
    const y = [81, 150, 219], WO = ['Er war schon vor dem Nieten am Niet.', 'Er steckt in der Bohrung.', 'Er entstand erst durch das Schlagen.'];
    const r = (i: number) => ring(b, 270, y[i], 50, 24);
    return E([
      ['Lies genau, was zuerst war: Der Niet kam von oben. Unten wurde geschlagen. Oben und unten ist also nicht dasselbe.', b],
      ['So lief es ab: einstecken, schlagen, fertig. In Bild 1 gibt es erst einen Kopf. Der zweite kommt dazu.', ablauf('hammer', 3)],
      ...[1, 2, 3].map((n): [string, Bild] => { const i = p.r.indexOf(n - 1); return [`${'abc'[n - 1]}) Nummer ${n} ist der <b>${T[i]}</b>. ${WO[i]}`, r(i)]; }),
      ['Merke: Der Setzkopf wird eingesetzt. Der Schliesskopf schliesst die Verbindung am Schluss.', ring(ablauf('hammer', 3), 530, 176, 44, 26)],
      ['d) Die Klemmlänge geht von Blechoberkante bis Blechunterkante: <b>Dicke aller Bleche zusammen</b>. Die Köpfe zählen nicht mit.', hebe(b, 'Klemmlänge')],
    ]);
  },

  pv31: (p) => {
    const A = p.d * p.s, F = p.F * 1000, q = lochleibung(F, p.n, p.d, p.s), b: Bild = () => B.ueberlappung({ F: `F = ${p.F} kN`, angaben: `s = ${p.s} mm, d = ${p.d} mm, ${p.n} Niete` });
    const pr = (a?: string) => projektion({ d: `d = ${p.d} mm`, s: `s = ${p.s} mm`, A: a });
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)}, ${p.n} Niete, ${l(`d = ${p.d} mm`)}, ${l(`s = ${p.s} mm`)}`, 'a) A an einem Niet, b) Flächenpressung p'), b],
      ['Die Bleche ziehen auseinander. Der Schaft steht im Weg. Er drückt in jedem Blech auf eine Seite der Lochwand (magenta).', b],
      ['Die gedrückte Wand ist rund. Gerechnet wird mit dem Rechteck, das du von der Seite siehst. Das ist die Projektionsfläche.', pr()],
      [`a) ${eq(`A = d · s = ${p.d} mm · ${p.s} mm = ${A} mm²`)}. Nimm nicht die Kreisfläche. Sie gehört zum Abscheren.`, pr(`${A} mm²`)],
      [`N/mm² verlangt die Kraft in N: ${eq(`${p.F} kN = ${fmt(F)} N`)}. Sie verteilt sich auf ${p.n} Niete.`, mitZeilen(b, [`ein Niet: ${fmt(F)} N : ${p.n} = ${fmt(F / p.n)} N`])],
      [`b) ${eq(`p = ${fmt(F)} N : (${p.n} · ${A} mm²) = ${fmt(q, 2)} N/mm²`)}`, mitZeilen(pr(`${A} mm²`), [`p = ${fmt(q, 2)} N/mm²`], R)],
      [`Kontrolle rückwärts: Druck mal gesamte Fläche muss die Kraft geben. ${eq(`${fmt(q, 2)} N/mm² · ${p.n * A} mm² ≈ ${fmt(p.F)} kN`)}.`, mitZeilen(b, [`${p.n} · ${A} mm² = ${p.n * A} mm²`])],
    ]);
  },

  pv32: (p) => {
    const dt = p.tn - 20, d = aenderung(ST, p.lk, dt), T = `${p.tn} °C → 20 °C`;
    return E([
      [gegGes(`${l(`l_1 = ${p.lk} mm`)}, geschlagen bei ${v(`${p.tn} °C`)}, kalt ${v('20 °C')}, α_l = ${aT(ST)}`, 'a) Δl des Schafts, b) Wirkung'), nietZug({ temp: T })],
      ['Zwischen den Köpfen liegt der Schaft. Seine Länge ist die Klemmlänge. Nur dieses Stück zählt für das Zusammenziehen.', hebe(nietZug({ temp: T, dl: '' }), 'Klemmlänge')],
      [`${eq(`Δt = ${p.tn} °C − 20 °C = ${dt} K`)}. Der Niet kühlt bis zur Raumtemperatur ab, nicht bis 0 °C.`, skala({ von: p.tn, bis: 20, tv: `${p.tn} °C`, tb: '20 °C', dt: `Δt = ${dt} K` })],
      [`a) ${eq(`Δl = ${aT(ST)} · ${p.lk} mm · ${dt} K = ${fmt(d, 3)} mm`)}. So viel kürzer möchte der Schaft werden.`, mitZeilen(nietZug({ dl: `Δl = ${fmt(d, 3)} mm` }), [`Δl = ${fmt(d, 3)} mm`], R)],
      ['b) Er kann aber nicht. Die Bleche sind im Weg. Der Schaft bleibt gestreckt und steht unter Zug, wie ein gespanntes Gummiband.', nietZug({ zug: true })],
      ['b) Er zieht beide Köpfe gegen die Bleche: <b>Die Köpfe pressen die Bleche zusammen.</b> Abheben könnten sie nur, wenn der Schaft länger würde.', nietZug({ zug: true, druck: true })],
      [`Kontrolle mit der Faustregel: 1,2 µm je mm und 100 K. ${eq(`1,2 µm · ${p.lk} · ${fmt(dt / 100)} ≈ ${fmt((1.2 * p.lk * dt) / 100, 0)} µm`)}. Gerechnet sind ${fmt(d * 1000, 0)} µm.`, nietZug({ zug: true, druck: true, dl: '' })],
    ]);
  },

  pv33: (p) => {
    const s = (k: string, a: [string, keyof typeof SYS]): [string, Bild] => {
      const q = SYS[a[1]], n = a[0];
      const x: Record<string, string> = {
        Hohlniet: 'Er ist zwar hohl, hat aber keinen Dorn. Sein Rand wird hinten umgebördelt.', Rohrniet: 'Er ist ein kurzes Rohr ohne Dorn. Sein Rand wird hinten umgebördelt.',
        Halbrundniet: 'Sein Schliesskopf wird mit dem Döpper geschlagen.', Linsensenkniet: 'Nur die Kopfform ist anders. Geschlagen wird er wie der Halbrundniet.', Flachrundniet: 'Nur die Kopfform ist anders. Geschlagen wird er wie der Halbrundniet.',
        'Gewindeblindniet': 'Der Name täuscht. Wichtig ist das Gewinde, das nach dem Setzen bleibt.', Blindnietmutter: 'Der Name täuscht. Wichtig ist die Mutter, also das Gewinde.', 'Bördelmutter für dünne Bleche': 'Das Wort Mutter verrät das Gewinde.',
        'Halbhohl-Stanzniet': 'Das Wort Stanz sagt es: kein Vorlochen.', 'Voll-Stanzniet': 'Das Wort Stanz sagt es: kein Vorlochen.',
        'Popniet (Universalniet)': 'Er hat einen Dorn mit Sollbruchstelle.', 'Dichtniet (Becherniet)': 'Er ist ein Blindniet mit geschlossener Hülse. So bleibt er dicht.', 'Spreizniet für Typenschilder': 'Hinter ein Typenschild kommt man meist nicht. Er spreizt sich hinten.', 'Aerospace-Niet': 'Er hat einen gesicherten Dorn.',
      };
      return [`${k}) ${n}: ${x[n] ?? ''} ${q.w}: <b>${q.n}</b>.`, vier(q.z)];
    };
    return E([
      ['Nicht die Kopfform entscheidet, sondern wie der Niet gesetzt wird. Stelle vier Fragen: Zwei Seiten? Eine Seite? Eigenes Loch? Gewinde?', () => B.nietArten(['halbrund', 'blind', 'senk', 'hohl'], { namen: true })],
      ['Zu jeder Frage gehört ein System: von zwei Seiten geschlagen, mit Dorn von einer Seite, selbst stanzend, oder mit Gewinde.', vier()],
      s('a', p.a), s('b', p.b),
      ['Verwechslungsgefahr: Hohle Niete gibt es in zwei Systemen. Mit Dorn ist es ein Blindniet. Ohne Dorn ist es ein herkömmlicher Niet.', feld(feld(niete(['halbrund', 'blind', 'senk', 'hohl'], true), 167, 150, 266), 481, 150, 266)],
    ]);
  },

  pv34: (p) => {
    const k = p.frage === 'kalt', i = p.r.indexOf(p.frage), b: Bild = () => B.kaltWarm(p.r), g = feld(b, 6 + i * 316, 312, 276), bn: Bild = feld(() => B.kaltWarm(p.r, { namen: true }), 6 + i * 316, 312, 296);
    return E([
      ['Schau auf die magenta Pfeile. Ziehen sie quer an den Blechen? Oder wirken sie längs im Schaft?', b],
      [k ? `a) Kalt bleibt der Niet, wie er ist. Zu sehen sind die Kräfte an den Blechen und die Scherfuge. Das ist Bild <b>${'AB'[i]}</b>.` : `a) Warm heisst: Der Niet kühlt ab und wird kürzer. Zu sehen sind die Temperatur und der Zug im Schaft. Das ist Bild <b>${'AB'[i]}</b>.`, g],
      [k ? 'b) Die Bleche schieben gegen den Schaft. Er steht im Weg und nimmt sie mit. Das Hindernis ist die Form: <b>vor allem durch Formschluss</b>.' : 'b) Der Schaft zieht die Köpfe zusammen. Die Bleche werden aufeinander gepresst. Es hält die Reibung: <b>durch Kraftschluss (Reibung)</b>.', k ? projektion({ d: 'd', s: 's', voll: false }) : nietZug({ zug: true, druck: true })],
      [k ? 'c) In der Fuge will das obere Blech nach links und das untere nach rechts. Der Schaft würde durchgeschnitten: <b>auf Abscherung</b>.' : 'c) Der Schaft möchte kürzer werden und darf nicht. Er wird in die Länge gezogen: <b>auf Zug</b>.', g],
      [k ? 'Zug im Niet gehört zur Warmnietung. Dort schrumpft der Schaft. Beim kalten Niet schrumpft nichts.' : 'Abscherung gehört zur Kaltnietung. Dort liegt der Schaft an der Lochwand und trägt quer.', bn],
    ]);
  },

  pv35: (p) => {
    const z = { herk: 1, blind: 2, stanz: 3, clinch: 4 }[p.v as 'herk'], vv = { herk: 'hammer', blind: 'blind', stanz: 'stanz', clinch: 'clinch' }[p.v as 'herk'] as Verfahren;
    const ok = { herk: 'vorgelocht, Zugang von beiden Seiten', blind: 'vorgelocht, Zugang von einer Seite', stanz: 'nicht vorgelocht, Zugang von beiden Seiten', clinch: 'nicht vorgelocht, ohne Hilfsbauteil' }[p.v as 'herk'];
    return E([
      ['Gehe den Ablauf im Kopf durch. Wer macht das Loch? Wo setzt das Werkzeug an? Kommt ein Teil dazu?', ablauf(vv, 1)],
      [{ herk: 'Der Niet wird durch ein fertiges Loch gesteckt. Danach hält oben der Gegenhalter, unten formt der Döpper den Kopf.', blind: 'Der Niet wird durch ein fertiges Loch gesteckt. Die Zange zieht den Dorn von derselben Seite.', stanz: 'Am Anfang sind beide Bleche ganz. Der Stempel drückt den Niet hinein. Unten stützt die Matrize.', clinch: 'Am Anfang sind beide Bleche ganz. Der Stempel drückt sie in die Matrize. Ein Niet fehlt.' }[p.v as 'herk'], ablauf(vv, 2, 2)],
      [{ herk: 'Am Schluss sind zwei Köpfe da. Ohne Zugang von hinten geht das nicht.', blind: 'Hinten ist der Schliesskopf entstanden, ohne dass jemand dort war.', stanz: 'Der Niet spreizt sich im unteren Blech und hält beide zusammen.', clinch: 'Unten sind die Bleche breiter als oben. Dieser Hinterschnitt hält sie zusammen.' }[p.v as 'herk'], ablauf(vv, 3, 3)],
      [`Also gilt: <b>${ok}</b>.`, verfZeile(z)],
      [{ herk: 'Der Blindniet braucht auch ein Loch. Ihm genügt aber eine Seite.', blind: 'Der Hammerniet braucht auch ein Loch. Er braucht aber beide Seiten.', stanz: 'Clinchen kommt auch ohne Loch aus. Dort gibt es aber keinen Niet.', clinch: 'Der Stanzniet kommt auch ohne Loch aus. Er ist aber selbst ein Hilfsbauteil.' }[p.v as 'herk'], verfZeile({ herk: 2, blind: 1, stanz: 4, clinch: 3 }[p.v as 'herk'])],
    ]);
  },

  pv36: (p) => {
    const n = BLIND_NORM[p.norm], h = p.w.startsWith('AlA') ? 'Aluminiumlegierung' : 'Stahl', d = p.w.endsWith('St') ? 'Stahl' : 'Aluminiumlegierung', b: Bild = () => B.blindniet({ L: 'L', d1: 'd₁', x: 'x', beispiel: true });
    const T = [['Teil', 'heisst'], [p.norm, 'Bauart und Kopf'], [p.d, 'Nenndurchmesser d₁'], [fmt(p.L), 'Schaftlänge L'], [p.w.split('/')[0], 'Werkstoff Hülse'], [p.w.split('/')[1], 'Werkstoff Dorn']];
    const t = (r?: number): Bild => (r ? zelle(() => tabelle('Bezeichnung zerlegen', T, [200, 340]), [200, 340], [r]) : () => tabelle('Bezeichnung zerlegen', T, [200, 340]));
    const N = [['Norm', 'Bauart', 'Kopf'], ['ISO 15973', 'geschlossen', 'Flachkopf'], ['ISO 15974', 'geschlossen', 'Senkkopf'], ['ISO 15977', 'offen', 'Flachkopf'], ['ISO 15978', 'offen', 'Senkkopf']];
    return E([
      [`<b>Gegeben:</b> Blindniet ${p.norm}-${p.d}×${fmt(p.L)}-${p.w}<br><b>Gesucht:</b> a) d₁, b) L, c) Ausführung, d) Werkstoff der Hülse`, b],
      ['Zerlege die Bezeichnung an den Strichen: Norm, dann Durchmesser × Länge, dann Hülse/Dorn. Die Reihenfolge ist immer gleich.', t()],
      [`a) Die erste Zahl nach der Norm ist der Durchmesser: ${eq(`d₁ = ${p.d} mm`)}.`, mitZeilen(hebe(b, 'd₁'), [`d_1 = ${p.d} mm`])],
      [`b) Die Zahl nach dem × ist die Schaftlänge: ${eq(`L = ${fmt(p.L)} mm`)}. ${n.kopf === 'Flachkopf' ? 'Sie wird ohne Kopf gemessen.' : 'Das Bild ist nur ein Beispiel: offen, mit Flachkopf.'}`, hebe(tausche(b, ['L', `L = ${fmt(p.L)}`]), `L = ${fmt(p.L)}`)],
      [`c) ${p.norm} steht für <b>${n.offen ? 'offen' : 'geschlossen'}, ${n.kopf}</b>. ${n.offen ? 'Offen heisst: Die Hülse hat hinten ein Loch für den Dorn.' : 'Geschlossen heisst: Die Hülse ist hinten zu. Der Niet ist dicht.'}`, zelle(() => tabelle('Blindniet-Normen', N, [200, 200, 180]), [200, 200, 180], [N.findIndex((z) => z[0] === p.norm)])],
      [`d) Vor dem Schrägstrich steht die Hülse: ${p.w.split('/')[0]} heisst <b>${h}</b>. ${p.w.startsWith('AlA') ? 'AlA ist kein reines Aluminium. Das zweite A steht für Legierung (alloy).' : 'St steht für Stahl.'}`, t(4)],
      [`Zur Kontrolle das letzte Teil: ${p.w.split('/')[1]} gehört zum Dorn (${d}). Damit ist jedes Zeichen der Bezeichnung einmal gebraucht.`, t(5)],
    ]);
  },

  pv37: (p) => {
    const x = p.t1 + p.t2, L = schaftlaenge(p.d, x)!, zl = BLIND_15977[p.d].filter(([, b]) => b), h = gesetzt(L, x), lo = BLIND_LOCH[p.d], br = [180, 300], z = zl.findIndex(([q]) => q === L);
    const b = (a = 'x', c = 'L = ?'): Bild => () => B.blindniet({ t1: fmt(p.t1), t2: fmt(p.t2), x: a, L: c, d1: `d₁ = ${p.d}` });
    const t: Bild = () => tabelle(`Klemmbereich für d₁ = ${p.d} mm`, [['L in mm', 'Klemmbereich x in mm'], ...zl.map(([q, w]) => [String(q), `${fmt(w![0])} … ${fmt(w![1])}`])], br);
    const g: Bild = dazu(() => B.blindniet({ x: `x = ${fmt(x)}`, gesetzt: true }), (s) => wort(s, 440, 262, `h = ${fmt(h)} mm`, { fill: C.L, 'font-weight': 600 }));
    return E([
      [gegGes(`Bleche ${l(`${fmt(p.t1)} mm`)} und ${l(`${fmt(p.t2)} mm`)}, ${l(`d₁ = ${p.d} mm`)}, Tabelle Klemmbereich, d₂ = ${fmt(lo[0], 1)} … ${fmt(lo[1], 1)} mm`, 'a) x, b) L, c) h, d) Bohrer'), b()],
      [`a) Der Niet hält beide Bleche. Also zählen beide Dicken: ${eq(`x = ${fmt(p.t1)} mm + ${fmt(p.t2)} mm = ${fmt(x)} mm`)}.`, hebe(b(`x = ${fmt(x)}`), `x = ${fmt(x)}`)],
      ['b) Ein zu kurzer Niet bildet hinten keinen Kopf. Ein zu langer klemmt schlecht. Darum hat jede Länge ihren Klemmbereich.', t],
      [`b) Suche die Zeile, in der ${fmt(x)} mm liegt. Das ist ${fmt(zl[z][1]![0])} … ${fmt(zl[z][1]![1])} mm. Dazu gehört ${eq(`L = ${L} mm`)}.`, zelle(t, br, [z + 1])],
      [`c) Der Kopf braucht Länge. Nach dem Setzen steht hinten noch: ${eq(`h = ${L} mm − ${fmt(x)} mm − 1 mm = ${fmt(h)} mm`)}.`, g],
      [`d) Das Loch muss etwas grösser sein als der Niet, aber nur wenig. Mit dem kleinsten Lochmass: ${eq(`d₂ = ${fmt(lo[0], 1)} mm`)}.`, mitZeilen(b(`x = ${fmt(x)}`, `L = ${L}`), [`Bohrer ⌀${fmt(lo[0], 1)} mm`], R)],
      [`Kontrolle: Klemmlänge plus gesetzte Länge plus 1 mm gibt wieder die Schaftlänge. ${eq(`${fmt(x)} + ${fmt(h)} + 1 = ${L} mm`)}.`, mitZeilen(b(`x = ${fmt(x)}`, `L = ${L}`), [`${fmt(x)} + ${fmt(h)} + 1 = ${L}`])],
    ]);
  },

  pv38: (p) => {
    const S1 = (Math.PI * p.d * p.d) / 4, S = p.n * S1, F = p.F * 1000, t = scherNiet(F, p.n, p.d), zul = fmt((p.tz * Number(S.toFixed(1))) / 1000, 1), ok = t <= p.tz, b: Bild = () => B.ueberlappung({ F: `F = ${p.F} kN`, angaben: `${p.n} Niete, d = ${p.d} mm, einschnittig` });
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)}, ${p.n} Niete, ${l(`d = ${p.d} mm`)}, einschnittig, τ_a zul = ${p.tz} N/mm²`, 'a) S, b) τ_a, c) Hält es?'), b],
      ['Wo würde der Niet reissen? Genau in der Fuge zwischen den Blechen. Einschnittig heisst: Jeder Niet hat nur eine solche Stelle.', ring(b, 320, 140, 34, 14)],
      ['Schneide den Schaft dort in Gedanken durch. Die Schnittfläche ist ein Kreis. Nimm also nicht d · s, das wäre die Lochleibung.', scherKreise(p.n, `⌀${p.d} mm`)],
      [`a) Alle Kreise zusammen: ${eq(`S = ${p.n} · π · (${p.d} mm)² : 4 = ${fmt(S, 1)} mm²`)}.`, mitZeilen(scherKreise(p.n, `⌀${p.d} mm`), [`S = ${fmt(S, 1)} mm²`], R)],
      [`b) Kraft in N umrechnen und auf die Fläche verteilen: ${eq(`τ_a = ${fmt(F)} N : ${fmt(S, 1)} mm² = ${fmt(t)} N/mm²`)}.`, mitZeilen(b, [`τ_a = ${fmt(t)} N/mm²`], R)],
      [`c) Vergleiche mit der erlaubten Spannung: ${fmt(t)} ist ${ok ? 'nicht grösser' : 'grösser'} als ${p.tz}. Also <b>${ok ? 'ja, τ_a ≤ τ_a zul' : 'nein, τ_a > τ_a zul'}</b>. ${ok ? 'Die Verbindung hält.' : 'Es braucht mehr oder dickere Niete.'}`, mitZeilen(b, [`${fmt(t)} ${ok ? '≤' : '>'} ${p.tz} N/mm²`])],
      [`Kontrolle über die erlaubte Kraft: ${eq(`${p.tz} N/mm² · ${fmt(S, 1)} mm² = ${zul} kN`)}. Verlangt sind ${p.F} kN. Das ist ${ok ? 'nicht mehr' : 'mehr'}. Das Urteil stimmt.`, mitZeilen(b, [`erlaubt: ${zul} kN`])],
    ]);
  },

  pv39: () => E([
    ['Blind heisst hier: Man sieht die Rückseite nicht. Überlege, was das für das Werkzeug bedeutet.', () => B.blindniet({ gesetzt: false })],
    ['a) Alles passiert von vorne: einstecken, Dorn ziehen, Dorn reisst ab. Blindniete sind also <b>Niete, die man von einer Seite setzt</b>.', ablauf('blind', 3)],
    ['a) Ein Loch brauchen sie trotzdem. Ohne Bohrung kommt nur der Stanzniet aus.', ablauf('stanz', 2)],
    ['b) Gesucht sind Orte ohne Zugang von hinten: <b>Hohlprofile, Typenschilder, Fahrzeugbau</b>. Dicke Stahlträger sind offen und werden geschweisst oder geschraubt.', ring(ablauf('blind', 3, 3), 530, 176, 44, 26)],
    ['c) Aushärtbare Aluminiumlegierungen bekommen ihre Festigkeit durch eine Wärmebehandlung. Wird die Naht heiss, geht sie dort verloren.', mitZeilen(galvanik('Aluminium', 'Aluminium'), ['kalt genietet: Festigkeit bleibt'])],
    ['c) Darum: <b>Schweisswärme schwächt aushärtbare Al-Legierungen.</b> Schweissen kann man Aluminium schon. Es wäre danach nur zu schwach.', mitZeilen(galvanik('Aluminium', 'Aluminium'), ['kalt genietet: Festigkeit bleibt', 'geschweisst: neben der Naht weicher'])],
  ]),

  pv40: (p) => {
    const V: Verfahren[] = ['mutter', 'clinch', 'stanz', 'thermo', 'ring'], N = ['Blindnietmutter', 'Durchsetzfügen (Clinchen)', 'Stanzniet', 'Thermisches Nieten', 'Klemmniet (Schliessringbolzen)'];
    const T: [string, string, string, string][] = [
      ['Zwei Wörter zählen: Gewinde M6 und Rückseite nicht zugänglich.', 'Die Hülse mit Innengewinde wird von vorne eingesteckt. Beim Ziehen staucht sie sich hinter dem Blech.', 'Danach kann man eine Schraube eindrehen.', 'Ein Blindniet ginge auch von einer Seite. Er lässt aber kein Gewinde zurück.'],
      ['Zwei Wörter zählen: ohne Vorlochen und ohne zusätzliches Teil.', 'Der Stempel drückt beide Bleche in die Matrize. Es kommt kein Niet dazu.', 'Unten sind die Bleche breiter als oben. Sie verhaken sich.', 'Der Stanzniet braucht auch kein Loch. Er ist aber ein zusätzliches Teil.'],
      ['Zwei Dinge zählen: ohne Vorlochen und Zugang von beiden Seiten.', 'Der Stempel drückt den Niet durch das obere Blech. Von unten hält die Matrize dagegen.', 'Der Niet spreizt sich im unteren Blech.', 'Clinchen ginge auch ohne Loch. Es ist aber gefragt, wenn gar kein Teil dazukommen soll, wie bei der Schublade in Serie.'],
      ['Ein Wort zählt: angespritzter Zapfen aus Kunststoff.', 'Der Zapfen steckt im Loch des Blechs. Ein heisser Stempel macht ihn weich und formt ihn.', 'Kalt hält der Kopf das Blech fest. Der Niet ist hier ein Stück des Kunststoffteils.', 'Clinchen verformt Bleche kalt. Ein Kunststoffzapfen braucht Wärme.'],
      ['Drei Wörter zählen: Vibration, hohe Vorspannung, selbstsichernd.', 'Der Bolzen wird kräftig gezogen. Dabei wird der Ring in die Rillen gepresst.', 'Dann reisst der Bolzen ab. Die Spannung bleibt, der Ring kann sich nicht losdrehen.', 'Eine Blindnietmutter mit Schraube könnte sich bei Vibration lösen.'],
    ];
    const t = T[p.i], q = V[p.i];
    return E([
      [`${t[0]} Suche das Verfahren, das genau das kann.`, ablauf(q, 1)],
      [t[1], ablauf(q, 2, 2)],
      [t[2], ablauf(q, 3, 3)],
      [`Das ist: <b>${N[p.i]}</b>.`, mitZeilen(ablauf(q, 3), [N[p.i]], R)],
      [t[3], [ablauf('blind', 3), ablauf('stanz', 3), ablauf('clinch', 3), ablauf('clinch', 3), ablauf('mutter', 3)][p.i]],
    ]);
  },

  pv44: (p) => {
    const Z = { gebot: ['rund, blau, weisses Bild', 'Gebot heisst: Das musst du tun'], warn: ['Dreieck, gelb, schwarzer Rand', 'Warnung heisst: Achtung, Gefahr'], verbot: ['rund, weiss, roter Rand und Balken', 'Verbot heisst: Das darfst du nicht'] }[p.z as Zeichen];
    return E([
      ['Drei kurze Fragen. Bei a) und b) geht es um das erwärmte Aussenteil. Bei c) hilft die Bedeutung: Musst du, darfst du nicht, oder pass auf?', drei(KRW, { namen: true })],
      ['a) Stahl ist aus Körnern aufgebaut. Wird er zu heiss, ändern sie sich. Dann ist er nicht mehr so fest. Also: <b>Gefügeänderungen vermeiden</b>.', panel(drei(KRW, { namen: true }), 2)],
      ['a) Zunder auf der Welle ist hier kein Grund. Die Welle bleibt kalt. Nur die Nabe wird warm.', wn({ zustand: 'erwaermen', tW: '20 °C', tB: 'nicht zu heiss', notiz: 'Nur die Nabe wird erwärmt.' })],
      ['b) Dichtungen sind aus Gummi oder Kunststoff. Die Nabe wird aber weit über 100 °C warm. Darum <b>vorher entfernen</b>. Fett schützt nicht vor Hitze.', skala({ von: 20, bis: 200, tv: '20 °C', tb: 'z. B. 200 °C', dt: 'Nabe im Ofen' })],
      [`c) ${Z[1]}. Schau die drei Formen an.`, zeichen(undefined, { farbe: false })],
      [`c) Das gesuchte Zeichen ist <b>${Z[0]}</b>.`, zeichen(p.z)],
    ]);
  },

  pv45: (p) => {
    const n = ['Längspressverbindung', 'Schrumpfverbindung', 'Dehnverbindung'][p.i], q = p.i > 0;
    const b = p.i === 0 ? einpr() : wn({ zustand: p.i === 1 ? 'erwaermen' : 'kuehlen', tW: p.i === 1 ? '20 °C' : 'Trockeneis', tB: p.i === 1 ? 'Ölbad' : '20 °C' });
    return E([
      ['Achte auf zwei Dinge: Drückt eine Presse? Oder ändert sich die Temperatur?', p.i === 0 ? einpr(true) : wn({ zustand: p.i === 1 ? 'erwaermen' : 'kuehlen' })],
      [q ? 'Hier drückt niemand. Die Temperatur schafft Platz. Danach wächst der Druck quer zur Achse, von aussen nach innen.' : 'Hier bleibt alles bei Raumtemperatur. Die Presse schiebt die Welle längs der Achse hinein.', q ? gefuegt({ druck: true, text: 'Druck quer zur Achse' }) : hebe(b, 'F')],
      [q ? 'a) Darum gehört das zur Gruppe <b>Querpressverbindung</b>. Längspressen würde eine Presse und Kraft in Achsrichtung brauchen.' : 'a) Darum gehört das zur Gruppe <b>Längspressverbindung</b>. Querpressen würde Wärme oder Kälte brauchen.', b],
      [[
        'b) Beim Längspressen gibt es keine weitere Unterteilung. Das Verfahren heisst auch genau so: <b>Längspressverbindung</b>.',
        'b) Welches Teil ist warm? Die Nabe. Sie zieht sich beim Abkühlen zusammen: <b>Schrumpfverbindung</b>.',
        'b) Welches Teil ist kalt? Die Welle. Sie wird beim Aufwärmen wieder grösser: <b>Dehnverbindung</b>.',
      ][p.i], q ? hebe(b, p.i === 1 ? 'Ölbad' : 'Trockeneis') : fase('flach', { v: true })],
      [[
        'Schrumpfen und Dehnen sind Querpressverbindungen. Dort klemmt beim Zusammenstecken nichts.',
        'Dehnen wäre das Gegenstück. Dort würde die Welle gekühlt und nicht die Nabe erwärmt.',
        'Schrumpfen wäre das Gegenstück. Dort würde die Nabe erwärmt und nicht die Welle gekühlt.',
      ][p.i], panel(drei(KRW, { namen: true }), [1, 0, 2][p.i])],
      [`Kontrolle: ${n} und ${q ? 'Querpressen' : 'Längspressen'} passen zusammen. In beiden Gruppen hält am Schluss die Reibung unter Druck.`, gefuegt({ druck: true })],
    ]);
  },
};
