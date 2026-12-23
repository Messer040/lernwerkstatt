// Eigene Bild-Erklärungen (docs/BILD_ERKLAERUNG.md): Der Plan wird Schritt für Schritt durchgespielt, orange = an 24 V.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { C, el } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { planBild, zustandsbild, type PlanDef } from '../schaltung/plan';
import type { Schritt } from '../schaltung/sim';
import { belegungen, wert } from '../logik/logik';
import { bedienstellen, funktionsdiagramm, hauptkreis, leistungsschild, REIHE, wende } from './bilder';
import * as PL from './plaene';
import { ARTEN, GRUND, RS2, betaetigung, gl, nEin, type Art } from './grund';
import { FOLGEN, REAKTION, grund } from './verriegeln';
import { dauer, dia16, dia19, verschmolzen, verzoegert, type P16, type P19 } from './zeit';
import { I_MAX, STOER, TAUSCH, TEIL, anlaufstrom, nennstrom, type MOTOREN, type Stoer } from './motor';
import type { Teilname } from './bilder';

/* eslint-disable @typescript-eslint/no-explicit-any */
const Z = (d: PlanDef, s: Schritt[] = [], titel?: string, vorZeit = false): Bild => () => zustandsbild(d, s, { titel, vorZeit });
const plan = (d: PlanDef): Bild => () => planBild(d);
/** Rahmen um eine Stelle im Plan */
const rahmen = (b: Bild, ...r: [number, number, number, number][]): Bild => dazu(b, (s) => r.forEach(([x, y, w, h]) => s.append(el('rect', { x, y, width: w, height: h, rx: 10, fill: 'none', stroke: C.L, 'stroke-width': 3, 'stroke-dasharray': '9 6' }))));
const d = (...druecke: string[]): Schritt => ({ druecke });
const t = (...tippe: string[]): Schritt => ({ tippe });

export const SCHRITTE: SchrittMap = {
  rs1: (p: { g: PL.Grund }) => {
    const pl = PL.grundschaltung(p.g);
    return E([
      [`Verlangt: <b>${GRUND[p.g].fkt}</b>. Überlege zuerst, was in Ruhe passieren soll.`, plan(pl)],
      [`${GRUND[p.g].regel}`, rahmen(plan(pl), p.g === 'und' ? [150, 66, 120, 172] : p.g === 'oder' ? [90, 66, 250, 78] : [150, 66, 120, 78])],
      p.g === 'nicht' ? ['Niemand drückt: Der Öffner ist zu, –KF1 ist angezogen, –PF1 brennt.', Z(pl)] : p.g === 'und' ? ['Nur ein Taster gedrückt: Der Weg ist noch unterbrochen.', Z(pl, [d('–SF1')])] : ['Nur –SF1 gedrückt: Das genügt schon.', Z(pl, [d('–SF1')])],
      p.g === 'nicht' ? ['Gedrückt: Der Öffner unterbricht, –KF1 fällt ab, –PF1 geht aus.', Z(pl, [d('–SF1')])] : p.g === 'und' ? ['Beide gedrückt: –KF1 zieht an, der Schliesser 13–14 schaltet –PF1 ein.', Z(pl, [d('–SF1', '–SF2')])] : ['Auch –SF2 allein genügt. Der Strom nimmt den anderen Weg.', Z(pl, [d('–SF2')])],
    ]);
  },
  rs2: () => E([
    ['Zwei Schaltungen, eine Funktion. Links sitzt der Öffner beim Taster, rechts beim Relais.', rahmen(plan(PL.zweiNicht), [55, 64, 100, 80], [485, 64, 118, 80])],
    [`In Ruhe brennen beide Leuchten. Welches Relais ist angezogen? ${RS2.linksAn}`, Z(PL.zweiNicht)],
    ['Beide Taster gedrückt: Links fällt –KF1 ab, rechts zieht –KF2 an. Beide Leuchten gehen aus.', Z(PL.zweiNicht, [d('–SF1', '–SF2')])],
    ['Drahtbruch an beiden Spulen: Kein Relais kann mehr anziehen. Links fehlt der Schliesser, rechts bleibt der Öffner zu.', Z({ ...PL.zweiNicht, fest: PL.zweiNicht.fest!.filter((x) => !/F[12]\.u > –KF/.test(x)) })],
    [`Darum gilt: ${RS2.linksBruch}`, Z({ ...PL.zweiNicht, fest: PL.zweiNicht.fest!.filter((x) => !/F[12]\.u > –KF/.test(x)) }, [], 'Beide Spulendrähte fehlen')],
  ]),
  rs3: (p: { k: 'a' | 'b' }) => {
    const pl = PL.kombi(p.k), a = p.k === 'a';
    return E([
      [`Die Gleichung: –PF1 = <b>${PL.WORTE[p.k]}</b>. Beginne mit der Klammer.`, rahmen(plan(pl), a ? [90, 66, 118, 172] : [90, 66, 250, 78])],
      [a ? '–SF1 und –SF2 zusammen schliessen den linken Weg.' : '–SF1 allein genügt, denn –SF3 ist in Ruhe geschlossen.', Z(pl, [a ? d('–SF1', '–SF2') : d('–SF1')])],
      [a ? '–SF3 allein geht am linken Weg vorbei. Das ist das «oder».' : '–SF3 gedrückt: Der Öffner unterbricht beide Wege. Das ist «und nicht».', Z(pl, [a ? d('–SF3') : d('–SF1', '–SF3')])],
      [a ? 'Kontrolle: Nur –SF1 gedrückt darf nicht reichen. Der Weg endet vor –SF2.' : 'Kontrolle: –SF3 allein schaltet nichts ein.', Z(pl, [a ? d('–SF1') : d('–SF3')])],
    ]);
  },
  rs4: (p: { k: PL.Kombi }) => {
    const pl = PL.kombi(p.k), f = PL.FORMEL[p.k], alle = belegungen(['S1', 'S2', 'S3']), ein = alle.filter((b) => wert(f, b)), n = nEin(f);
    const druck = (b: Record<string, number>) => [d(...['1', '2', '3'].filter((i) => b[`S${i}`]).map((i) => `–SF${i}`))];
    const zeig = (b: Record<string, number>) => `S1 S2 S3 = ${b.S1} ${b.S2} ${b.S3}`;
    return E([
      ['Gesucht sind die Gleichung und die Anzahl Fälle mit Licht. Lies den Plan von oben nach unten.', plan(pl)],
      ['In Reihe heisst ∧ (und), parallel heisst ∨ (oder). Ein Öffner bekommt einen Überstrich.', rahmen(plan(pl), [90, 66, 250, 172])],
      [`Der Strom kommt zur Spule bei: ${PL.WORTE[p.k]}. Also: ${gl(f)}`, Z(pl, druck(ein[0]))],
      [`Jetzt alle 8 Fälle durchgehen. Mit Licht: ${ein.map((b) => `${b.S1}${b.S2}${b.S3}`).join(', ')}.`, mitZeilen(Z(pl, druck(ein[ein.length - 1])), [`${zeig(ein[ein.length - 1])} → Licht`])],
      [`Das sind <b>${n}</b> von 8 Fällen.`, mitZeilen(Z(pl, druck(ein[0])), [`mit Licht: ${n} von 8`], { resultat: true })],
      [`Kontrolle: ${8 - n} Fälle bleiben dunkel, ${n} + ${8 - n} = 8.`, mitZeilen(Z(pl, druck(alle.find((b) => !wert(f, b))!)), [`${zeig(alle.find((b) => !wert(f, b))!)} → dunkel`])],
    ]);
  },
  rs5: () => E([
    ['«Genau einer ein» hat zwei Fälle: nur –SF1 oder nur –SF2. Jeder Fall bekommt einen eigenen Weg.', rahmen(plan(PL.zweiEnden), [316, 64, 112, 176], [446, 64, 114, 176])],
    ['Nur –SF1 ein: –KF1 ist angezogen, –KF2 nicht. Weg 1 leitet, das Licht brennt.', Z(PL.zweiEnden, [d('–SF1')])],
    ['Am anderen Ende schaltest du –SF2 auch ein: In beiden Wegen ist ein Öffner offen. Das Licht geht aus.', Z(PL.zweiEnden, [d('–SF1', '–SF2')])],
    ['Nur –SF2 ein: Jetzt leitet Weg 2.', Z(PL.zweiEnden, [d('–SF2')])],
    ['Kontrolle: Beide aus, beide Wege sind durch einen Schliesser unterbrochen. Es bleibt dunkel.', Z(PL.zweiEnden)],
  ]),
  rs6: (p: { a: Art }) => {
    const b = betaetigung(p.a), bild: Bild = () => funktionsdiagramm(b);
    return E([
      ['Zuerst nur die Hand anschauen: Wann wird gedrückt und losgelassen?', () => funktionsdiagramm(betaetigung(p.a, false))],
      ['Jetzt die Leuchte dazu. Vergleiche Anfang und Ende der Bänder.', () => funktionsdiagramm({ ...b, hilfe: [1, 2] })],
      [`Was macht der zweite Druck? ${ARTEN[p.a].grund}`, () => funktionsdiagramm({ ...b, hilfe: [4, 5] })],
      [`Das ist: <b>${ARTEN[p.a].name}</b>.`, hebe(bild, '–PF1')],
      [`Nach einem Stromausfall: ${ARTEN[p.a].netz} ${ARTEN[p.a].netzwarum}`, bild],
    ]);
  },
  rs7: () => E([
    ['Zwei Stellen, vier Taster. Jeder AUS-Taster soll allein stoppen, jeder EIN-Taster allein starten.', () => bedienstellen()],
    ['AUS: zwei Öffner in Reihe. Jeder allein kann den Weg unterbrechen.', rahmen(plan(PL.zweiStellen), [68, 66, 118, 170])],
    ['EIN: zwei Schliesser parallel. Daneben liegt der Haltekontakt 13–14.', rahmen(plan(PL.zweiStellen), [68, 256, 336, 80])],
    ['–SF4 kurz gedrückt und losgelassen: Der Strom fliesst jetzt durch 13–14. Das Relais hält sich.', Z(PL.zweiStellen, [t('–SF4')])],
    ['–SF1 gedrückt: Der Weg ist oben offen. Das Relais fällt ab, auch wenn im Büro eingeschaltet wurde.', Z(PL.zweiStellen, [t('–SF4'), d('–SF1')])],
  ]),
  rs8: (p: { n: number }) => E([
    [gegGes(`Plan mit –SF1 und –SF3 nebeneinander, später ${p.n} Bedienstellen`, 'Verhalten bei –SF1, richtiger Anschluss, Anzahl Schliesser'), rahmen(plan(PL.ausParallel), [68, 66, 248, 80])],
    ['Die Absaugung läuft. Der Strom kommt durch beide Öffner.', Z(PL.ausParallel, [t('–SF2')])],
    ['Nur –SF1 gedrückt: Der Strom geht durch –SF3 weiter. Sie läuft weiter!', Z(PL.ausParallel, [t('–SF2'), d('–SF1')])],
    ['Erst beide zusammen stoppen. Das ist im Notfall unbrauchbar.', Z(PL.ausParallel, [t('–SF2'), d('–SF1', '–SF3')])],
    ['Richtig: Beide Öffner in Reihe. Jetzt genügt einer.', Z(PL.zweiStellen, [t('–SF2'), d('–SF1')])],
    [`Parallel liegen nur Schliesser: ${p.n} EIN-Taster und 1 Haltekontakt. ${p.n} + 1 = <b>${p.n + 1}</b>.`, mitZeilen(rahmen(plan(PL.zweiStellen), [68, 256, 336, 80]), [`${p.n} + 1 = ${p.n + 1} Schliesser`], { resultat: true })],
    ['Kontrolle mit dem Bild: 2 Stellen brauchen 2 + 1 = 3 Schliesser. Genau so viele sind gezeichnet.', rahmen(plan(PL.zweiStellen), [68, 256, 108, 80], [182, 256, 106, 80], [294, 256, 110, 80])],
  ]),
  rs9: () => E([
    ['Platz 1 ist fertig. –SF3 liegt oben und muss beide Zweige unterbrechen.', rahmen(plan(PL.frei), [48, 66, 118, 78])],
    ['Beide Plätze frei: Beide Öffner im Leuchtenpfad sind zu, –PF1 brennt.', Z(PL.frei)],
    ['Platz 2 besetzt: –KF2 hält sich selbst. Sein Öffner 21–22 unterbricht die Leuchte.', Z(PL.frei, [t('–SF2')])],
    ['Beide besetzt: Beide Öffner sind offen. Die Leuchte bleibt aus.', Z(PL.frei, [t('–SF1'), t('–SF2')])],
    ['–SF3 gedrückt: Beide Relais fallen ab, die Leuchte brennt wieder.', Z(PL.frei, [t('–SF1'), t('–SF2'), d('–SF3')])],
  ]),
  rs10: () => E([
    ['Gesucht sind zwei Sperrkontakte. Sie liegen direkt vor den Spulen.', rahmen(plan(PL.tor), [36, 256, 120, 80], [226, 256, 120, 80])],
    ['In Ruhe sind beide Öffner geschlossen. Jedes Schütz könnte anziehen.', Z(PL.tor)],
    ['–SF2 getippt: –QA1 zieht an. Sein Öffner vor der Spule –QA2 ist jetzt offen.', Z(PL.tor, [t('–SF2')])],
    ['–SF3 dazu gedrückt: Der Strom kommt nur bis zum offenen Kontakt. –QA2 bleibt abgefallen.', Z(PL.tor, [t('–SF2'), d('–SF3')])],
    ['Erst nach HALT kann das Tor in die andere Richtung fahren.', Z(PL.tor, [t('–SF2'), t('–SF1'), t('–SF3')])],
  ]),
  rs11: (p: { i: number }) => {
    const f = FOLGEN[p.i], r = PL.protokoll(PL.verriegelt(), f);
    return E([
      ['Am Anfang sind beide Relais abgefallen. Spiele jetzt Schritt für Schritt durch.', Z(PL.verriegelt())],
      ...f.map((x, k): [string, Bild] => [`<b>Zeile ${k + 1}, ${x}:</b> ${REAKTION[r[k]]} ${grund(x, r[k], r.slice(0, k))}`, Z(PL.verriegelt(), f.slice(0, k + 1).map((y) => t(y)))]),
    ]);
  },
  rs12: () => E([
    ['Der EIN-Taster führt direkt zur Spule. Der Öffner des anderen Relais liegt im Haltepfad.', rahmen(plan(PL.umschalten), [128, 152, 116, 186], [322, 152, 116, 186])],
    ['–SF2 getippt: –KF1 hält sich über 13–14 und den Öffner von –KF2.', Z(PL.umschalten, [t('–SF2')])],
    ['–SF3 getippt: –KF2 zieht an, sein Öffner reisst die Selbsthaltung von –KF1 ab.', Z(PL.umschalten, [t('–SF2'), t('–SF3')])],
    ['Zurück geht es genauso: –SF2 getippt, –KF1 löst –KF2 ab.', Z(PL.umschalten, [t('–SF2'), t('–SF3'), d('–SF2')])],
    ['–SF1 liegt vor allem. Er schaltet jede Betriebsart aus.', Z(PL.umschalten, [t('–SF2'), d('–SF1')])],
  ]),
  rs13: () => E([
    ['Schau, was zwischen Taster und Spule liegt: nichts. Die Öffner liegen nur im Haltepfad.', rahmen(plan(PL.umschalten), [128, 252, 116, 86], [322, 252, 116, 86])],
    ['Beide Taster gedrückt: Beide Spulen haben Strom, beide Relais ziehen an.', Z(PL.umschalten, [d('–SF2', '–SF3')])],
    ['Beim Motor wären beide Schütze zu. Zwei Aussenleiter sind direkt verbunden: Kurzschluss.', () => wende(TAUSCH[0].an, 'beide')],
    ['Mit der Verriegelung liegt der Öffner vor der Spule. Das zweite Schütz bleibt gesperrt.', Z(PL.tor, [t('–SF2'), d('–SF3')])],
  ]),
  rs14: () => E([
    ['Schau die Namen der zwei Öffner vor den Spulen an. Vor –KF1 liegt ein Kontakt von –KF1 selbst.', rahmen(plan(PL.verriegelt(true)), [36, 256, 120, 80], [226, 256, 120, 80])],
    ['Drückst du –SF2, zieht –KF1 an. Damit öffnet es den eigenen Kontakt.', hebe(plan(PL.verriegelt(true)), '–KF1')],
    ['Die Spule verliert den Strom, –KF1 fällt ab, der Kontakt schliesst. Alles beginnt von vorn: Es rattert.', plan(PL.verriegelt(true))],
    ['Richtig ist der Öffner des anderen Relais. Er bewegt sich nicht, wenn –KF1 anzieht.', Z(PL.verriegelt(), [t('–SF2')])],
  ]),
  rs15: (p: { t: number }) => E([
    [`Verlangt: Leuchte sofort, Band ${p.t} s später. Der Kontakt muss also <b>später schliessen</b>.`, plan(PL.anlaufwarnung)],
    ['Schalter ein: Spule –KF1 und Leuchte –PF1 liegen parallel. Beide haben sofort Strom.', Z(PL.anlaufwarnung, [d('–SF1')], undefined, true)],
    [`Nach ${p.t} s zieht das Zeitrelais an. 17–18 schliesst, –QA1 startet das Band.`, Z(PL.anlaufwarnung, [d('–SF1')])],
    ['Schalter aus: Alles geht sofort aus. Beim nächsten Start läuft die Zeit wieder ganz ab.', Z(PL.anlaufwarnung, [d('–SF1'), { los: ['–SF1'] }])],
  ]),
  rs16: (p: P16) => {
    const v = verzoegert(p.an, p.tv, p.abfall), n = v.length === 1 ? 'einmal' : 'zweimal', D: Bild = () => funktionsdiagramm(dia16(p)), F: Bild = () => funktionsdiagramm(dia16(p, true));
    const eins: Bild = () => funktionsdiagramm({ ...dia16({ ...p, an: [p.an[0]] }, true), baender: [{ n: '–SF1', an: p.an }, { n: '–PF1', an: p.an }, { n: '–PF2', an: verzoegert([p.an[0]], p.tv, p.abfall) }], hilfe: v[0] ? [p.abfall ? p.an[0][1] : p.an[0][0], p.abfall ? p.an[0][1] + p.tv : p.an[0][0] + p.tv] : p.an[0] });
    const len = p.an.map(([a, b]) => b - a), pause = p.an[1][0] - p.an[0][1];
    const satz = (i: number) => (p.abfall ? `${len[i]} s + ${p.tv} s = ${len[i] + p.tv} s` : len[i] > p.tv ? `${len[i]} s − ${p.tv} s = ${len[i] - p.tv} s` : `${len[i]} s ist kürzer als ${p.tv} s, also 0 s`);
    return E([
      [gegGes(`${p.abfall ? 'abfallverzögert' : 'anzugverzögert'}, t_V = ${p.tv} s, Signale ${len.join(' s und ')} s`, 'Leuchtdauer t_A von –PF2 und wie oft sie angeht'), D],
      [p.abfall ? 'Abfallverzögert: –PF2 geht mit dem Schalter an, aber erst t_V nach dem Ausschalten aus.' : 'Anzugverzögert: –PF2 geht erst t_V nach dem Einschalten an, aber mit dem Schalter aus.', hebe(D, '–PF2')],
      [`Erstes Signal: ${satz(0)}.`, eins],
      verschmolzen(p) ? [`Achtung Pause: ${pause} s sind kürzer als ${p.tv} s. Das Relais fällt nicht ab, beide Bänder werden eins.`, F] : [`Zweites Signal: ${satz(1)}.`, F],
      [verschmolzen(p) ? `Von ${v[0][0]} s bis ${v[0][1]} s: ${v[0][1]} s − ${v[0][0]} s = <b>${dauer(v)} s</b>. –PF2 geht ${n} an.` : `Zusammen: <b>${dauer(v)} s</b>. –PF2 geht ${n} an.`, mitZeilen(F, [`t_A = ${dauer(v)} s, ${n} an`], { resultat: true })],
      [`Kontrolle: Zähle die gefüllten Sekunden im Band. Es sind ${dauer(v)} s.`, () => funktionsdiagramm({ ...dia16(p, true), hilfe: v.flat() })],
    ]);
  },
  rs17: (p: { t: number }) => E([
    ['Das Licht kommt sofort und geht später. Also muss das Relais <b>später abfallen</b>.', plan(PL.treppenlicht)],
    ['Beide Taster liegen parallel vor der Spule, beide Leuchten parallel hinter dem Kontakt.', rahmen(plan(PL.treppenlicht), [66, 66, 236, 80], [326, 256, 234, 78])],
    ['–SF2 gedrückt: Das Relais zieht sofort an, beide Leuchten brennen.', Z(PL.treppenlicht, [d('–SF2')])],
    ['Losgelassen: Die Spule hat keinen Strom mehr, der Kontakt bleibt noch zu. Die Zeit läuft.', Z(PL.treppenlicht, [t('–SF2')], undefined, true)],
    [`Nach ${p.t} s fällt das Relais ab. Beide Leuchten gehen aus.`, Z(PL.treppenlicht, [t('–SF2')])],
  ]),
  rs18: (p: { t: number }) => E([
    ['–KF1 speichert den kurzen Druck. –KF2 soll diese Selbsthaltung nach der Zeit löschen.', rahmen(plan(PL.zeitlicht), [56, 256, 124, 80])],
    ['Kurz getippt: –KF1 hält sich, das Licht brennt. Gleichzeitig zählt –KF2.', Z(PL.zeitlicht, [t('–SF1')], undefined, true)],
    [`Nach ${p.t} s öffnet 15–16. –KF1 fällt ab, die Selbsthaltung ist weg, das Licht ist aus.`, Z(PL.zeitlicht, [t('–SF1')])],
    ['Klemmt der Taster, bleibt –KF2 angezogen. 15–16 bleibt offen, das Licht bleibt aus.', Z(PL.zeitlicht, [d('–SF1')])],
    ['–SF2 liegt vor allem. Er löscht das Licht auch früher.', Z(PL.zeitlicht, [t('–SF1'), d('–SF2')], undefined, true)],
  ]),
  rs19: (p: P19) => E([
    [gegGes(`t_V = ${p.tv} s, –SF2 nach t_1 = ${p.t1} s`, 'Leuchtdauer von –PF1 und –PF2, zweiter Versuch'), plan(PL.nacheinander)],
    ['–SF1 getippt: –KF1 hält sich, –PF1 brennt sofort. –KF2 hat auch Strom und zählt.', Z(PL.nacheinander, [t('–SF1')], undefined, true)],
    [`Nach ${p.tv} s schliesst 17–18. Jetzt brennt auch –PF2.`, Z(PL.nacheinander, [t('–SF1')])],
    [`–SF2 nach ${p.t1} s: Beide Spulen verlieren den Strom. –PF1 brannte von 0 bis ${p.t1} s, also <b>${p.t1} s</b>.`, Z(PL.nacheinander, [t('–SF1'), d('–SF2')])],
    [`–PF2 begann erst bei ${p.tv} s: ${p.t1} s − ${p.tv} s = <b>${p.t1 - p.tv} s</b>.`, mitZeilen(() => funktionsdiagramm(dia19(p)), [`–PF2: ${p.t1} s − ${p.tv} s = ${p.t1 - p.tv} s`], { resultat: true })],
    [`Zweiter Versuch: ${p.t2} s sind kürzer als ${p.tv} s. Die Zeit wird abgebrochen, –PF2 bleibt dunkel.`, () => funktionsdiagramm({ ...dia19(p), hilfe: [1, 1 + p.t2], baender: [{ n: '–SF1', an: [[1, 1.4]] }, { n: '–SF2', an: [[1 + p.t2, 1.4 + p.t2]] }, { n: '–PF1', an: [[1, 1 + p.t2]] }, { n: '–PF2', an: [] }] })],
    [`Kontrolle: Wartezeit und Leuchtdauer von –PF2 geben zusammen –PF1: ${p.tv} s + ${p.t1 - p.tv} s = ${p.t1} s.`, () => funktionsdiagramm({ ...dia19(p), hilfe: [1, 1 + p.tv, 1 + p.t1] })],
  ]),
  rs20: (p: { a: Teilname; b: Teilname }) => E([
    ['Lies von oben nach unten. Drei Aussenleiter gehen durch vier Bauteile, PE geht direkt an das Gehäuse.', () => hauptkreis({ nummern: true })],
    ...REIHE.map((x, i): [string, Bild] => [`${i + 1} = –${x}, ${TEIL[x].name}. ${TEIL[x].aufgabe}`, () => hauptkreis({ zeige: x })]),
    [`Antworten: a) ${TEIL[p.a].name}. b) ${TEIL[p.b].aufgabe}`, () => hauptkreis({ zeige: p.b, nummern: true })],
    ['N fehlt am Motor: Alle drei Leiter sind gleich belastet, die Ströme heben sich auf.', () => hauptkreis({ ein: true })],
  ]),
  rs21: () => E([
    ['Das Schütz schaltet den Motor. Im Steuerstromkreis entscheidest du, wann es Strom bekommt.', () => hauptkreis({ zeige: 'QA1' })],
    ['Abschalten: 95–96 und –SF1 sind Öffner in Reihe. Jeder allein stoppt.', rahmen(plan(PL.direktanlauf()), [92, 66, 120, 172])],
    ['EIN kurz gedrückt: –QA1 zieht an und hält sich über 13–14. –PF1 meldet «läuft».', Z(PL.direktanlauf(), [t('–SF2')])],
    ['Überlast: 95–96 öffnet, –QA1 fällt ab. Motor und Leuchte sind aus.', Z(PL.direktanlauf(), [t('–SF2'), d('–FC2')])],
    ['Motorschutz zurückgestellt: 95–96 ist wieder zu, aber die Selbsthaltung ist weg. Der Motor bleibt stehen.', Z(PL.direktanlauf(), [t('–SF2'), d('–FC2'), { los: ['–FC2'] }], 'Zurückgestellt: Der Motor wartet auf EIN')],
  ]),
  rs22: (p: { m: (typeof MOTOREN)[number] }) => {
    const P1 = (p.m.P * 1000) / p.m.e, I = nennstrom(p.m), A = anlaufstrom(p.m), M = (x?: Teilname): Bild => () => hauptkreis({ zeige: x }), ok = A <= I_MAX;
    return E([
      [gegGes(`P_2 = ${fmt(p.m.P)} kW, U = 400 V, η = ${fmt(p.m.e)}, cos φ = ${fmt(p.m.c)}, I_A = 6 · I_N`, 'I_N, I_A und die Art des Anlaufs'), () => leistungsschild(fmt(p.m.P), fmt(p.m.e), fmt(p.m.c))],
      ['P_2 gilt an der Welle. Aus dem Netz kommt mehr, darum zuerst durch η teilen.', M('MA1')],
      [`P_1 = ${fmt(p.m.P * 1000)} W : ${fmt(p.m.e)} = ${fmt(P1, 0)} W`, mitZeilen(M('MA1'), [`P_1 = ${fmt(P1, 0)} W`])],
      [`Drehstrom, darum √3: I_N = ${fmt(P1, 0)} W : (√3 · 400 V · ${fmt(p.m.c)}) = <b>${fmt(I)} A</b>`, mitZeilen(() => hauptkreis({ ein: true }), [`I_N = ${fmt(I)} A`], { resultat: true })],
      [`Beim Start steht der Motor noch. Darum fliesst kurz viel mehr: I_A = 6 · ${fmt(I)} A = <b>${fmt(A)} A</b>`, mitZeilen(() => hauptkreis({ ein: true }), [`I_N = ${fmt(I)} A`, `I_A = 6 · I_N = ${fmt(A)} A`], { resultat: true })],
      [ok ? `${fmt(A)} A sind weniger als ${I_MAX} A. Der Motor darf direkt starten.` : `${fmt(A)} A sind mehr als ${I_MAX} A. Er braucht Stern-Dreieck oder einen Sanftanlauf.`, mitZeilen(M('QA1'), [`${fmt(A)} A ${ok ? '<' : '>'} ${I_MAX} A`], { resultat: true })],
      [`Kontrolle: Als Faustregel braucht ein 400-V-Motor etwa 2 A pro kW. ${fmt(p.m.P)} kW · 2 A = ${fmt(p.m.P * 2)} A. Das passt zu ${fmt(I)} A.`, M('MA1')],
    ]);
  },
  rs23: () => E([
    ['Normaler Betrieb: EIN getippt, –QA1 hält sich, die Leuchte brennt. Alles sieht gut aus.', Z(PL.direktanlauf(true), [t('–SF2')])],
    ['Aber wo hängt die Leuchte? Direkt hinter –SF2, noch vor AUS und Motorschutz.', rahmen(plan(PL.direktanlauf(true)), [340, 352, 122, 76])],
    ['–FC2 hat ausgelöst und jemand drückt –SF2: Die Spule hat keinen Strom, die Leuchte schon.', Z(PL.direktanlauf(true), [d('–FC2', '–SF2')])],
    ['Richtig: Die Leuchte hängt an einem eigenen Schliesser 23–24 von –QA1. Bei gleichem Fehler bleibt sie dunkel.', Z(PL.direktanlauf(), [d('–FC2', '–SF2')])],
    ['Der Schliesser 97–98 von –FC2 schliesst beim Auslösen. Er passt für eine Leuchte «Störung».', () => hauptkreis({ zeige: 'FC2' })],
  ]),
  rs24: (p: { i: number }) => {
    const x = TAUSCH[p.i];
    return E([
      ['Zuerst –QA1: Jeder Leiter geht gerade hinunter. U1 an L1, V1 an L2, W1 an L3.', () => wende(x.an, 'QA1')],
      [`Jetzt –QA2: U1 an L${x.an[0] + 1}, V1 an L${x.an[1] + 1}, W1 an L${x.an[2] + 1}. Vertauscht sind <b>${x.paar}</b>.`, () => wende(x.an, 'QA2')],
      ['Zwei vertauschte Aussenleiter kehren das Drehfeld um. Der Motor dreht in die andere Richtung.', hebe(() => wende(x.an, 'QA2'), '3 ~')],
      [`Beide geschlossen: ${x.paar} treffen sich an der gleichen Motorklemme. Das ist ein Kurzschluss.`, () => wende(x.an, 'beide')],
      ['Darum sperrt im Steuerstromkreis jedes Schütz das andere mit einem Öffner.', Z(PL.tor, [t('–SF2'), d('–SF3')])],
    ]);
  },
  rs25: (p: { s: Stoer }) => {
    const s = STOER[p.s], h = s.kreis === 'Hauptstromkreis';
    return E([
      [`Lies die Meldung genau: ${s.sicht}`, () => hauptkreis()],
      [h ? 'Erste Frage: Zieht das Schütz an? Ja. Dann arbeitet der Steuerstromkreis.' : 'Erste Frage: Zieht das Schütz an und bleibt es angezogen? Nein. Dann liegt der Fehler vor der Spule.', Z(PL.direktanlauf(), h ? [t('–SF2')] : [])],
      [`Also suchst du im <b>${s.kreis}</b>.`, h ? () => hauptkreis({ ein: true }) : rahmen(plan(PL.direktanlauf()), [76, 64, 280, 364])],
      [`${s.ursache} ${s.grund}`, p.s === 'phase' ? () => hauptkreis({ ein: true, fehlt: 1 }) : p.s === 'haupt' ? () => hauptkreis({ zeige: 'FC1' }) : p.s === 'thermo' ? Z(PL.direktanlauf(), [d('–FC2', '–SF2')]) : rahmen(plan(PL.direktanlauf()), [226, 256, 124, 80])],
      ['Merke: Schütz zieht an → Hauptstromkreis. Schütz zieht nicht an → Steuerstromkreis.', () => hauptkreis({ zeige: 'QA1' })],
    ]);
  },
};
