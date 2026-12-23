// Eigene Bild-Erklärungen zum Kapitel «niveausteuerung» (docs/BILD_ERKLAERUNG.md). Kapitelbilder aus bilder.ts, Marken = gelbe Flächen.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import type { Schritt } from '../schaltung/sim';
import * as B from './bilder';
import { ACHSEN, KANAL, KLEMME, LG_QUER, TB_B2_3, VERWEISE, VOLL, XG1, achsabstand, adern, laufen, laufzeit, liter, ref, schein } from './anlage';
import { EREIGNIS, GERAETE, KENN, SP, kontaktId, lage, verlauf } from './lesen';
import { KLEMMFRAGE, LEITER, MENGEN, MESSPUNKTE, MESSUNG, PRUEFUNG, STRECKEN, kleinster, spannungen, summe, tiefe } from './bau';
import { STOERFAELLE, freigabe, fuellen, speicher } from './verdrahten';

const leer = (d: PlanDef) => () => schaltplan(d).basis();
const zust = (d: PlanDef, s: Schritt[]) => () => zustandsbild(d, s);
const G = 'abc';

export const SCHRITTE: SchrittMap = {
  nv1: (p) => {
    const z = lage(p), b = z.b1 ? (z.b2 ? 'beide' : 'nur –BL1') : 'keiner';
    return E([
      ['Vergleiche den Pegel mit den zwei gestrichelten Linien. Liegt der Pegel darüber, schwimmt der Schalter auf und ist betätigt.', () => B.anlage({ pegel: p.pegel })],
      [`Hier ist betätigt: <b>${b}</b>.`, () => B.anlage({ pegel: p.pegel, titel: 'Schwimmer im Tank' })],
      ['Über –BL2 läuft die Pumpe immer, unter –BL1 steht sie immer. Dazwischen entscheidet, was vorher war.', () => B.pegelbild({ punkte: [[0, 0.1], [6, 0.75], [10, 0.25], [14, 0.6]], ende: 14, ein: [[6, 10]] })],
      [`Darum gilt jetzt: Die Pumpe <b>${z.pumpe ? 'läuft' : 'steht'}</b>. Als Nächstes schaltet <b>${z.pumpe ? '–BL1' : '–BL2'}</b>.`, () => B.anlage({ pegel: p.pegel, pumpe: z.pumpe, zeigePumpe: true })],
    ], { falle: 'Beim mittleren Pegel nur auf das Bild schauen. Ohne die Vorgeschichte gibt es dort keine eindeutige Antwort.' });
  },
  nv2: (p) => E([
    ['Der Strom kommt oben über die Klemmen –XD1 (L1, L2, L3, N) und geht nach unten zu den Verbrauchern. Suche die drei Zweige.', () => B.blatt1()],
    ...p.q.map((g: string, i: number): [string, () => SVGSVGElement] => [`${G[i]}) ${GERAETE[g].ist}: ${GERAETE[g].zweck}.`, () => B.blatt1({ marke: [g] })]),
    ['Der erste Buchstabe hilft: Q schaltet, F schützt, T wandelt um, M ist ein Motor. Zwei Geräte mit F schützen zwei verschiedene Zweige.', () => B.blatt1({ marke: p.q })],
  ]),
  nv3: (p) => {
    const q = KENN[p.i], o = { ort: q.ort, b: q.b, nr: q.nr, text: [q.wo, q.name, 'Nummer'] as [string, string, string] };
    return E([
      ['Teile das Kennzeichen an den Vorzeichen auf. Plus fragt «wo?», Minus fragt «was?».', () => B.kennzeichen(o)],
      [`${q.ort} ist der Einbauort: <b>${q.wo}</b>. –${q.b} ist die Art: <b>${q.name}</b>. Die ${q.nr} zählt gleiche Teile.`, () => B.kennzeichen({ ...o, fertig: true })],
      [`Im Lehrgang heisst ein solches Teil ${q.lehr}. Vorne steht das Schemablatt, hier <b>Blatt ${q.lehr[1]}</b>. Der Buchstabe ist einzeln, die alte Schreibweise.`, () => mitZeilen(() => B.kennzeichen({ ...o, fertig: true }), [`im Lehrgang: ${q.lehr}`, `Blatt ${q.lehr[1]} · Art ${q.lb} · Nr. ${q.lehr.slice(-1)}`])()],
    ]);
  },
  nv4: (p) => {
    const e = EREIGNIS[p.i], nach = [...VOLL, ...e.schritte], a = laufen(nach);
    return E([
      ['Ausgangslage: –KF1 und –KF2 halten sich selbst. –KF2 schaltet auf Blatt 3 das Schütz –QA1.', () => B.beide({ a: laufen(VOLL) })],
      [`${e.was} ${e.grund}`, () => B.beide({ a, marke: p.i === 0 ? ['FC1a', 'FC1b'] : p.i === 1 ? ['SF1', 'KF1'] : ['BL1', 'KF2'] })],
      [`Ohne –KF2 öffnet 23–24 auf Blatt 3. –QA1 fällt ab, die Pumpe steht. Die Störungsleuchte ${e.stoerung ? 'leuchtet' : 'bleibt dunkel'}.`, () => B.beide({ a, marke: ['KF2b', 'QA1', 'PF2'] })],
      ...(e.nachher.length ? [[e.selbst ? 'Der Tank füllt sich wieder. Bei –BL2 zieht –KF2 an, ohne dass jemand drückt.' : '–FC1 ist wieder eingeschaltet. –KF1 bleibt trotzdem abgefallen: Es braucht EIN.', () => B.beide({ a: laufen([...nach, ...e.nachher]), marke: ['KF1', 'KF2'] })] as [string, () => SVGSVGElement]] : [['–SF1 ist losgelassen, aber –KF1 bleibt abgefallen. Es braucht wieder EIN.', () => B.beide({ a, marke: ['KF1', 'KF1a'] })] as [string, () => SVGSVGElement]]),
    ]);
  },
  nv5: (p) => {
    const x = VERWEISE[p.i], id = kontaktId(x), fc = x.geraet === '–FC1';
    return E([
      [gegGes(`${x.geraet}, Anschlüsse ${x.nr}`, 'Blatt, Spalte und Aufgabe des Kontakts'), () => B.beide()],
      [fc ? '–FC1 sitzt auf Blatt 1. Neben dem Gerät stehen dort die Orte seiner Hilfskontakte.' : `Suche die Spule ${x.geraet}. Darunter steht der Kontaktspiegel.`, () => (fc ? B.blatt1({ marke: ['–FC1'] }) : B.beide({ marke: [x.geraet.slice(1), `S:${x.geraet}`] }))],
      [`Zeile ${x.nr}: <b>${ref(x)}</b>. Vor dem Punkt steht das Blatt: ${x.blatt}. Nach dem Punkt steht die Spalte: ${x.spalte}.`, () => B.beide({ marke: [id] })],
      [`Folge der Leitung vom Kontakt nach unten. Seine Aufgabe: <b>${x.zweck}</b>.`, () => B.beide({ marke: [id], a: laufen(VOLL) })],
      [`Kontrolle: Am Kontakt steht der Rückverweis ${fc ? '/1.2 auf den Motorschutzschalter' : 'zur Spule'}. Beide Verweise müssen zusammenpassen.`, () => B.beide({ marke: [id, `S:${x.geraet}`] })],
    ]);
  },
  nv6: (p) => {
    const x = SP[p.i], sp = { [`${x.geraet} ${x.nr}`]: p.falsch };
    return E([
      [gegGes('vier Einträge in zwei Kontaktspiegeln', 'der falsche Eintrag und der richtige Ort'), () => B.beide({ spiegel: sp })],
      ['Nimm jeden Eintrag und gehe an den Ort. Dort müssen Name und Anschlusszahlen stimmen.', () => B.beide({ spiegel: sp, marke: ['S:–KF1', 'S:–KF2'] })],
      [`Bei ${x.geraet} ${x.nr} steht ${p.falsch}. An diesem Ort gibt es den Kontakt nicht. Hier ist der Fehler.`, () => B.beide({ spiegel: sp, marke: [`S:${x.geraet}`] })],
      [`Suche den Kontakt ${x.geraet} ${x.nr} auf beiden Blättern. Er steht auf Blatt <b>${x.blatt}</b>, Spalte <b>${x.spalte}</b>.`, () => B.beide({ spiegel: sp, marke: [kontaktId(x)] })],
      [`Richtig ist <b>${ref(x)}</b>. Kontrolle: Jetzt führt jeder Eintrag zu einem Kontakt mit gleichem Namen und gleichen Zahlen.`, () => B.beide({ marke: [`S:${x.geraet}`, kontaktId(x)] })],
    ]);
  },
  nv7: (p) => {
    const b = { punkte: verlauf(p), ende: p.ende, marken: [{ t: p.frage, n: '' }] }, t = p.t2 - p.t1;
    return E([
      [gegGes('Pegelverlauf, –BL2 = EIN, –BL1 = AUS', 'erster Start, Laufzeit, Zustand von –KF2'), () => B.pegelbild({ ...b, marken: [] })],
      ['Steigt die Kurve, läuft nur Kühlschmierstoff zu: Die Pumpe steht. Sinkt sie, läuft die Pumpe.', () => B.pegelbild({ ...b, marken: [{ t: p.t1 / 2, n: 'steht' }, { t: (p.t1 + p.t2) / 2, n: 'läuft' }] })],
      [`Start: Die Kurve trifft die Linie –BL2 bei <b>${p.t1} min</b>. Stopp: Sie trifft –BL1 bei ${p.t2} min.`, () => B.pegelbild({ ...b, marken: [{ t: p.t1, n: 'EIN' }, { t: p.t2, n: 'AUS' }] })],
      [`t_P = ${p.t2} min − ${p.t1} min = <b>${t} min</b>`, () => B.pegelbild({ ...b, marken: [], ein: [[p.t1, p.t2]] })],
      [`Gelber Punkt bei ${fmt(p.frage)} min: Der Pegel ${p.frage < p.t2 ? 'sinkt, –KF2 ist <b>angezogen</b>' : 'steigt, –KF2 ist <b>abgefallen</b>'}.`, () => B.pegelbild({ ...b, ein: [[p.t1, p.t2]] })],
      [`Kontrolle: Der zweite Durchgang von ${p.t3} bis ${p.t4} min dauert auch ${p.t4 - p.t3} min.`, () => B.pegelbild({ ...b, ein: [[p.t1, p.t2], [p.t3, p.t4]] })],
    ]);
  },
  nv8: (p) => {
    const V = liter(p.L, p.b, p.h), t = laufzeit(V, p.Qp, p.Qz), bild = () => B.anlage({ pegel: 0.75, masse: { b: String(p.L), h: String(p.h) } });
    return E([
      [gegGes(`l = ${p.L} mm, b = ${p.b} mm, h = ${p.h} mm, Q_P = ${p.Qp} l/min, Q_Z = ${p.Qz} l/min`, 'V und t'), () => B.anlage({ pegel: 0.75 })],
      ['Gepumpt wird nur zwischen –BL2 und –BL1. Diese Schicht ist ein Quader mit der Höhe h.', () => hebe(bild, String(p.h))()],
      ['Rechne in dm: 100 mm = 1 dm. Dann kommt das Volumen direkt in Litern heraus.', bild],
      [`V = ${fmt(p.L / 100)} dm · ${fmt(p.b / 100)} dm · ${fmt(p.h / 100)} dm = <b>${fmt(V)} l</b>`, mitZeilen(bild, [`V = ${fmt(V)} l`])],
      [`Während die Pumpe läuft, kommen ${p.Qz} l/min nach. Der Tank leert sich nur mit ${p.Qp} − ${p.Qz} = ${p.Qp - p.Qz} l/min.`, mitZeilen(() => B.anlage({ pegel: 0.6, pumpe: true, ein: `Zulauf ${p.Qz} l/min`, aus: `${p.Qp} l/min` }), [`Q_P − Q_Z = ${p.Qp - p.Qz} l/min`])],
      [`t = ${fmt(V)} l : ${p.Qp - p.Qz} l/min = <b>${fmt(t)} min</b>`, mitZeilen(() => B.anlage({ pegel: 0.27, pumpe: true, ein: `Zulauf ${p.Qz} l/min`, aus: `${p.Qp} l/min` }), [`t = ${fmt(t)} min`], { resultat: true })],
      [`Kontrolle: In ${fmt(t)} min fördert die Pumpe ${fmt(p.Qp * t)} l. Zugelaufen sind ${fmt(p.Qz * t)} l. Unterschied: ${fmt(V)} l.`, mitZeilen(bild, [`${fmt(p.Qp * t)} l − ${fmt(p.Qz * t)} l = ${fmt(V)} l`])],
    ]);
  },
  nv9: () => E([
    ['Links die Schwimmer und das Relais –KF2, rechts das Schütz. Die Schwimmer sind Schliesser: zu, wenn der Pegel darüber liegt.', leer(speicher)],
    ['–BL1 und –BL2 in Reihe vor die Spule. Beim Füllen schliesst zuerst –BL1. Noch passiert nichts.', zust(speicher, [{ druecke: ['–BL1'] }])],
    ['Der Pegel erreicht –BL2. Jetzt zieht –KF2 an, und der Kontakt 23–24 schaltet das Schütz.', zust(speicher, [{ druecke: ['–BL1', '–BL2'] }])],
    ['Der Pegel sinkt, –BL2 öffnet. Der Haltekontakt 13–14 überbrückt ihn. Die Pumpe läuft weiter.', zust(speicher, [{ druecke: ['–BL1', '–BL2'] }, { los: ['–BL2'] }])],
    ['Der Pegel fällt unter –BL1. Er liegt in Reihe zu beiden Wegen und löscht den Speicher.', zust(speicher, [{ druecke: ['–BL1', '–BL2'] }, { los: ['–BL2'] }, { los: ['–BL1'] }])],
  ], { falle: 'Den Haltekontakt über beide Schwimmer legen. Dann hört die Pumpe nie auf und läuft trocken.' }),
  nv10: () => E([
    ['Gezeichnet ist: –FC1 aus. Darum ist 13–14 offen und 21–22 zu.', leer(freigabe)],
    ['Der Öffner 21–22 hängt direkt an 24 V. Solange –FC1 aus oder ausgelöst ist, leuchtet –PF2.', zust(freigabe, [])],
    ['–FC1 ist eingeschaltet: Die Leuchte geht aus. 24 V stehen bis zum EIN-Taster –SF2 bereit.', zust(freigabe, [{ druecke: ['–FC1'] }])],
    ['EIN kurz gedrückt: –KF1 zieht an. Der Haltekontakt parallel zu –SF2 hält es.', zust(freigabe, [{ druecke: ['–FC1'] }, { tippe: ['–SF2'] }])],
    ['–FC1 löst aus: Der Weg ist oben unterbrochen, –KF1 fällt ab, –PF2 leuchtet. Zurückstellen allein genügt nicht, es braucht EIN.', zust(freigabe, [{ druecke: ['–FC1'] }, { tippe: ['–SF2'] }, { los: ['–FC1'] }])],
  ]),
  nv11: () => E([
    ['Überlege zuerst den leeren Tank: Kein Schwimmer ist betätigt, aber die Pumpe muss laufen.', leer(fuellen)],
    ['Strom ohne Betätigung heisst Öffner. Also sind beide Schwimmer Öffner, in Reihe vor der Spule.', zust(fuellen, [])],
    ['Der Pegel steigt über –BL1, dieser Öffner geht auf. Der Haltekontakt überbrückt ihn, die Pumpe füllt weiter.', zust(fuellen, [{ druecke: ['–BL1'] }])],
    ['Der Pegel erreicht –BL2. Er liegt vor beiden Wegen und schaltet die Pumpe ab.', zust(fuellen, [{ druecke: ['–BL1'] }, { druecke: ['–BL2'] }])],
    ['Der Pegel sinkt wieder unter –BL2. Die Pumpe wartet, bis auch –BL1 zurückfällt.', zust(fuellen, [{ druecke: ['–BL1'] }, { druecke: ['–BL2'] }, { los: ['–BL2'] }])],
  ]),
  nv12: (p) => {
    const s = STOERFAELLE[p.i];
    return E([
      [`<b>Gegeben:</b> Symptom und Blatt 2.<br><b>Gesucht:</b> Ursache und Spalte.<br>${s.symptom}`, () => B.blatt2()],
      ['So sollte es sein: Ist der Pegel zwischen den Schwimmern gesunken, halten beide Haltekontakte.', () => B.blatt2({ a: laufen([...VOLL, { los: ['–BL2'] }]) })],
      ['So ist es mit dem Defekt. Vergleiche: Wo hören die orangen Leitungen auf, oder wo beginnen sie zu früh?', () => B.blatt2({ a: laufen(s.test.schritte, s.def) })],
      [`${s.warum} <b>${s.ursache}</b>`, () => B.blatt2({ a: laufen(s.test.schritte, s.def), marke: [s.teil] })],
      [`Lies oben am Rand die Spalte ab: <b>${s.spalte}</b>. Dort suchst du mit dem Messgerät weiter.`, () => B.blatt2({ marke: [s.teil] })],
    ]);
  },
  nv13: (p) => {
    const K = p.q.map((i: number) => KLEMMFRAGE[i]);
    return E([
      [gegGes('Blatt 2 und Blatt 3', 'die Klemmennummern auf –XG1'), () => B.beide({ ohneSpiegel: true })],
      ...K.map((k: (typeof KLEMMFRAGE)[number], j: number): [string, () => SVGSVGElement] => [`${G[j]}) ${k.t[0].toUpperCase()}${k.t.slice(1)}: Folge der Leitung bis zum Kreis. Es ist Klemme <b>${k.nr}</b>.`, () => B.beide({ ohneSpiegel: true, marke: [k.stelle, `K${k.nr}`] })]),
      ['Kontrolle im Klemmenplan: Unten steht das Gerät draussen, oben der Anschluss im Schrank.', () => B.klemmenplan({ marke: K.map((k: { nr: number }) => k.nr) })],
    ]);
  },
  nv14: (p) => E([
    ['Frage zuerst: Welcher Stromkreis ist es? Jeder hat seine Farbe. Grün-gelb ist nur für den Schutzleiter erlaubt.', () => B.leiterbild()],
    [`a) ${LEITER[p.i].t}: <b>${LEITER[p.i].farbe}</b>. ${LEITER[p.i].warum}`, () => B.leiterbild({ marke: p.i })],
    [`b) Im Schaltschrank bei ${p.In} A: <b>${fmt(LG_QUER[p.In])} mm²</b>. Die Drähte sind kurz und geben die Wärme gut ab.`, () => mitZeilen(() => B.leiterbild({ marke: 0 }), [`Schrank ${p.In} A: ${fmt(LG_QUER[p.In])} mm²`])()],
    [`c) Im Rohr bei ${p.aussen} A: <b>${fmt(TB_B2_3[p.aussen])} mm²</b> nach Tabellenbuch. Dort staut sich die Wärme.`, () => mitZeilen(() => B.leiterbild({ marke: 0 }), [`Rohr ${p.aussen} A: ${fmt(TB_B2_3[p.aussen])} mm²`])()],
  ]),
  nv15: (p) => {
    const o = p.ort as '+B1' | '+T1', n = adern(o), g = n + p.res, k = [3, 4, 5, 7, 10, 12].find((x) => x >= g)!, z = XG1.filter((x) => x.ziel === o).map((x) => x.nr);
    return E([
      [gegGes(`Klemmenplan, ${p.res} Reserve`, `Adern für ${o} und das Kabel`), () => B.klemmenplan()],
      [`Unten stehen die Geräte draussen. Markiere alle Klemmen, die nach ${o} führen.`, () => B.klemmenplan({ marke: z })],
      [`Zähle sie: Klemmen ${z.join(', ')}. Das sind <b>${n} Adern</b>.`, () => mitZeilen(() => B.klemmenplan({ marke: z }), [`n = ${n}`])()],
      [`Mit Reserve: n_ges = ${n} + ${p.res} = ${g} Adern.`, () => mitZeilen(() => B.klemmenplan({ marke: z }), [`n_ges = ${n} + ${p.res} = ${g}`])()],
      [`Das nächstgrössere Kabel hat <b>${k} Adern</b>. Kontrolle: ${k} − ${n} = ${k - n} Adern bleiben frei.`, () => mitZeilen(() => B.klemmenplan({ marke: z }), [`${k} × 0,5 mm²`], { resultat: true })()],
    ]);
  },
  nv16: (p) => {
    const n = Math.ceil(p.nb * 1.2 - 1e-9), L1 = p.na * KLEMME.gross, L2 = n * KLEMME.klein, L = L1 + L2 + 3 * KLEMME.halter, b = (l = 'L = ?') => () => B.leiste({ L: l, za: '–XD1', zb: '–XG1' });
    return E([
      [gegGes(`n_1 = ${p.na}, b_1 = ${fmt(KLEMME.gross)} mm, ${p.nb} belegte Klemmen zu ${fmt(KLEMME.klein)} mm, 20 % Reserve, b_H = ${KLEMME.halter} mm`, 'n_2 und L'), b()],
      ['Auf der Schiene liegen fünf Teile hintereinander: Halter, –XD1, Halter, –XG1, Halter. Alle Längen zusammen ergeben L.', hebe(b(), '–XD1', '–XG1')],
      [`Reserve: 0,2 · ${p.nb} = ${fmt(p.nb * 0.2)}. Halbe Klemmen gibt es nicht, also aufrunden. n_2 = <b>${n}</b>`, mitZeilen(b(), [`n_2 = ${p.nb} + ${n - p.nb} = ${n}`])],
      [`Klemmen: ${p.na} · ${fmt(KLEMME.gross)} mm = ${fmt(L1, 1)} mm und ${n} · ${fmt(KLEMME.klein)} mm = ${fmt(L2, 1)} mm. Halter: 3 · ${KLEMME.halter} mm = ${3 * KLEMME.halter} mm.`, mitZeilen(b(), [`${fmt(L1, 1)} mm + ${fmt(L2, 1)} mm + ${3 * KLEMME.halter} mm`])],
      [`L = <b>${fmt(L, 1)} mm</b>`, tausche(b(), ['L = ?', `L = ${fmt(L, 1)}`])],
      [`Kontrolle: Grob gerechnet sind ${p.na + n} Klemmen zu etwa 6 mm rund ${(p.na + n) * 6} mm. Die Grössenordnung stimmt.`, mitZeilen(tausche(b(), ['L = ?', `L = ${fmt(L, 1)}`]), [`≈ ${(p.na + n) * 6} mm`])],
    ]);
  },
  nv17: (p) => {
    const u = spannungen(p.i), punkte = ['K1', 'K2', 'K3', 'KF1'];
    return E([
      [gegGes(MESSPUNKTE.map((m, j) => `${m} ${u[j]} V`).join(', '), 'die Unterbrechung'), () => B.blatt2({ ohneSpiegel: true })],
      ['Trage die Messpunkte im Schema ein: drei Klemmen und der Anschluss A1 der Spule. Der Strom kommt von oben.', () => B.blatt2({ ohneSpiegel: true, marke: punkte })],
      [p.i === 3 ? 'Schon an –XG1:1 fehlt die Spannung. Der Fehler liegt also davor, über der ersten Klemme.' : `Bis ${MESSPUNKTE[p.i]} misst du 24 V, danach 0 V. Der Fehler liegt genau zwischen diesen zwei Punkten.`, () => B.blatt2({ ohneSpiegel: true, marke: p.i === 3 ? ['K1'] : [punkte[p.i], punkte[p.i + 1]] })],
      [`Dazwischen liegt: <b>${STRECKEN[p.i].t}</b>.`, () => B.blatt2({ ohneSpiegel: true, marke: [STRECKEN[p.i].stelle] })],
      ['Ohne Strom fällt an der Spule keine Spannung ab. Darum liegen die ganzen <b>24 V</b> über der offenen Stelle und 0 V an der Spule.', () => B.blatt2({ ohneSpiegel: true, marke: [STRECKEN[p.i].stelle, 'KF1'] })],
    ]);
  },
  nv18: (p) => {
    const s = summe(p.g, p.luft), L = s * (1 + p.res / 100), b = (m: string[] = []) => () => B.platte({ schutz: p.g, masse: false, marke: m }), n = p.g.map((x: { n: string }) => x.n);
    return E([
      [gegGes(`${p.g.map((x: { n: string; b: number }) => `${x.n} ${x.b} mm`).join(', ')}, Luft ${p.luft} mm, Reserve ${p.res} %`, 'l_b und L'), b()],
      ['Es geht um die oberste Schiene. Die Geräte stehen nebeneinander, dazwischen ist Luft.', b(n)],
      ['Drei Geräte haben zwei Lücken. Am Rand zählt keine Lücke.', mitZeilen(b(n), [`2 · ${p.luft} mm = ${2 * p.luft} mm`])],
      [`l_b = ${p.g.map((x: { b: number }) => x.b).join(' + ')} + 2 · ${p.luft} = <b>${s} mm</b>`, mitZeilen(b(n), [`l_b = ${s} mm`])],
      [`L = ${s} mm · ${fmt(1 + p.res / 100)} = <b>${fmt(L, 1)} mm</b>`, mitZeilen(b(n), [`L = ${fmt(L, 1)} mm`], { resultat: true })],
      [`Kontrolle: Höchstens 310 mm sind möglich. ${fmt(L, 1)} mm passen, es bleiben ${fmt(310 - L, 1)} mm.`, mitZeilen(b(), [`${fmt(L, 1)} mm < 310 mm`])],
    ]);
  },
  nv19: (p) => {
    const a = achsabstand(KANAL, p.frei, p.h), b = (t = 'a = ?') => () => B.abstandsbild({ kanal: String(KANAL), frei: String(p.frei), h: String(p.h), a: t });
    return E([
      [gegGes(`b_K = ${KANAL} mm, f = ${p.frei} mm, h = ${p.h} mm, Kanalachse ${ACHSEN.kanal1} mm`, 'a und das Mass ab Unterkante'), b()],
      ['Der Abstand a geht von der Mitte des Kanals bis zur Mitte der Schiene. Das sind drei Stücke übereinander.', hebe(b(), 'a = ?')],
      [`Halber Kanal ${KANAL / 2} mm, freier Platz ${p.frei} mm, halbes Gerät ${p.h / 2} mm.`, hebe(b(), String(KANAL), String(p.frei), String(p.h))],
      [`a = ${KANAL / 2} + ${p.frei} + ${p.h / 2} = <b>${a} mm</b>`, b(`a = ${a}`)],
      [`Steigende Bemassung beginnt immer an der Unterkante: y = ${ACHSEN.kanal1} + ${a} = <b>${ACHSEN.kanal1 + a} mm</b>`, mitZeilen(b(`a = ${a}`), [`y = ${ACHSEN.kanal1 + a} mm`], { resultat: true })],
      [`Kontrolle: Unterkante Gerät ${ACHSEN.kanal1 + a - p.h / 2} mm, Oberkante Kanal ${ACHSEN.kanal1 + KANAL / 2} mm. Unterschied ${p.frei} mm, das stimmt.`, mitZeilen(b(`a = ${a}`), [`${ACHSEN.kanal1 + a - p.h / 2} − ${ACHSEN.kanal1 + KANAL / 2} = ${p.frei} mm`])],
    ]);
  },
  nv20: (p) => {
    const t = Math.max(...p.g.map((x: [string, number]) => x[1])), T = tiefe(p), k = kleinster(T), b = (g = 't = ?', TT = 'T = ?') => () => B.tiefenbild({ schiene: fmt(p.schiene), geraet: g, luft: String(p.luft), tuer: String(p.tuer), T: TT });
    return E([
      [gegGes(`s = ${fmt(p.schiene)} mm, Geräte ${p.g.map((x: [string, number]) => x[1]).join(', ')} mm, f = ${p.luft} mm, q = ${p.tuer} mm`, 'Innentiefe T und Schrank'), b()],
      ['Von der Montageplatte bis zur Tür liegen vier Stücke hintereinander: Schiene, Gerät, Luft, Hauptschalter.', hebe(b(), 't = ?')],
      [`Die Geräte sitzen nebeneinander. Nur das tiefste zählt: t = ${t} mm.`, b(String(t))],
      [`T = ${fmt(p.schiene)} + ${t} + ${p.luft} + ${p.tuer} = <b>${fmt(T, 1)} mm</b>`, b(String(t), `T = ${fmt(T, 1)}`)],
      [`Dazu 20 mm für Rückwand, Platte und Tür: ${fmt(T + 20, 1)} mm. Der nächste lieferbare Schrank ist <b>${k} mm</b> tief.`, mitZeilen(b(String(t), `T = ${fmt(T, 1)}`), [`${fmt(T + 20, 1)} mm → ${k} mm`], { resultat: true })],
      [`Kontrolle: ${k} − 20 = ${k - 20} mm innen. Das ist mehr als ${fmt(T, 1)} mm.`, mitZeilen(b(String(t), `T = ${fmt(T, 1)}`), [`${k - 20} mm > ${fmt(T, 1)} mm`])],
    ]);
  },
  nv21: (p) => {
    const liste = (bis: number) => () => B.stueckliste(MENGEN.map((x, i) => ({ pos: i + 1, menge: p.q.indexOf(i) >= bis ? `? ${G[p.q.indexOf(i)]}` : String(x.n * p.n), name: x.name, kz: x.kz, an: bis > 0 && p.q[bis - 1] === i })));
    return E([
      [gegGes(`Stückliste, Bediengerät und Schema${p.n > 1 ? `, z = ${p.n} Stationen` : ''}`, 'drei Mengen'), liste(0)],
      ['Am Bediengerät siehst du zwei Tasten und zwei Leuchten. Relais und Kontaktarten liest du im Schema.', () => B.bediengeraet()],
      ...p.q.map((i: number, j: number): [string, () => SVGSVGElement] => [`${G[j]}) ${MENGEN[i].name}: ${MENGEN[i].wo}. ${p.n > 1 ? `${MENGEN[i].n} · ${p.n} = ` : 'Menge = '}<b>${MENGEN[i].n * p.n}</b>`, liste(j + 1)]),
      ['Kontrolle: Jede Taste braucht genau ein Kontaktelement. Öffner und Schliesser zusammen ergeben die Anzahl Tasten.', liste(3)],
    ]);
  },
  nv22: (p) => E([
    ['Ordne nach Gefahr: Zuerst alles, was ohne Spannung geht. Damit findest du die gefährlichen Fehler.', () => B.pruefkette(PRUEFUNG, { bis: 0 })],
    ['Erst schauen, dann messen: Sichtkontrolle, Schutzleiter, Kurzschluss. Alles spannungsfrei.', () => B.pruefkette(PRUEFUNG, { bis: 3 })],
    ['Jetzt gibt die Fachperson die Spannung frei. Zuerst die Spannungen messen, zuletzt die Funktionen durchspielen.', () => B.pruefkette(PRUEFUNG)],
    [`Nach «${PRUEFUNG[p.i].t}» kommt also <b>«${PRUEFUNG[p.i + 1].t}»</b>.`, () => B.pruefkette(PRUEFUNG, { an: p.i + 1 })],
  ]),
  nv23: (p) => {
    const z = (bis: number) => () => B.messwerte(p.q.map((i: number, j: number) => ({ wo: MESSUNG[i].wo, wert: p.gut[j] ? MESSUNG[i].gut : MESSUNG[i].schlecht, gut: j < bis ? p.gut[j] : undefined })));
    return E([
      ['Überlege bei jeder Zeile zuerst, was du erwartest. Erst dann schaust du auf den Messwert.', z(0)],
      ...p.q.map((i: number, j: number): [string, () => SVGSVGElement] => [`${G[j]}) Erwartet: ${MESSUNG[i].gut}. ${p.gut[j] ? `<b>In Ordnung.</b> ${MESSUNG[i].g}` : `<b>Nicht in Ordnung.</b> ${MESSUNG[i].s}`}`, z(j + 1)]),
    ]);
  },
  nv24: (p) => {
    const S = schein(400, p.I), ok = S > p.P, b = () => B.schild({ P: `${p.P} W`, U: '400 V', I: `${fmt(p.I)} A`, n: '1420 1/min' });
    return E([
      [gegGes(`P = ${p.P} W, U = 400 V, I = ${fmt(p.I)} A`, 'P_max und ob die Angaben möglich sind'), b],
      ['P ist die Leistung an der Welle. Der Motor nimmt immer mehr auf, als er abgibt.', hebe(b, `${p.P} W`)],
      ['cos φ ist höchstens 1. Darum ist √3 · U · I die grösste Leistung, die bei diesem Strom möglich ist.', hebe(b, '400 V', `${fmt(p.I)} A`)],
      [`P_max = √3 · 400 V · ${fmt(p.I)} A = <b>${fmt(S)} W</b>`, mitZeilen(b, [`P_max = ${fmt(S)} W`])],
      [`Vergleich: ${p.P} W ${ok ? 'liegt darunter. Die Angaben sind <b>möglich</b>' : 'liegt darüber. Die Angaben sind <b>unmöglich</b>'}.`, mitZeilen(b, [`${p.P} W ${ok ? '<' : '>'} ${fmt(S)} W`, ok ? 'möglich' : 'unmöglich'], { resultat: true })],
      [`Kontrolle: P : P_max = ${fmt(p.P / S)}. Das wäre cos φ mal Wirkungsgrad, und das muss unter 1 liegen.`, mitZeilen(b, [`${p.P} : ${fmt(S)} = ${fmt(p.P / S)}`])],
    ]);
  },
};
