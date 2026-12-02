// Aufgaben zum Kapitel «Relais und Selbsthaltung».
// Grundlage: Buch 3.7.1 Nr. 14 (Relais mit Anzugstrom, Haltestrom und Vorwiderstand, Bild 4 Selbsthaltung),
// dazu eigene Aufgaben im Stil der QN (geg / ges / Formel / Einsetzen / Resultat / Kontrolle).
// Jede Aufgabe hat eine eigene Bild-Erklärung. Das Bild baut sich Schritt für Schritt auf.
// Farben im Text: Strom grün (st), Gesamtspannung blau (ug), Teilspannung magenta (ut).
import { task, type ErklEigen, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import * as B from './bilder';

const ug = l; // Gesamtspannung
const ut = f; // Teilspannung
const st = m; // Strom

type Bild = () => SVGSVGElement;
/** Bild-Erklärung aus [Text, Bild]-Paaren. */
const E = (...s: [string, Bild][]): ErklEigen => ({ schritte: s.map(([cap, bild]) => ({ cap, bild })) });
const gg = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;

/** Auswahl mit wechselnder Stelle der richtigen Antwort. opts[0] und why[0] gehören zur richtigen Antwort. */
function wahl(k: string, opts: string[], why: string[], pos: number) {
  const n = opts.length, s = pos % n;
  const o = opts.map((_, i) => opts[(i - s + n) % n]);
  const w = why.map((_, i) => why[(i - s + n) % n]);
  return { kind: 'choice' as const, k, opts: o, a: s, why: w.map((x, i) => (i === s ? undefined : x)) };
}
const pos = () => pick([0, 1, 2, 3]);

/** Beim ersten Aufruf die Buchwerte, danach Zufallswerte. */
function erst<P>(b: P, zufall: () => P): () => P {
  let e = true;
  return () => {
    if (e) {
      e = false;
      return b;
    }
    return zufall();
  };
}

const BUCH = 'nach Buch 3.7.1, Nr. 14';
const KREATIV = 'Kreativ';

/** Relaisdaten: Spannung in V, Anzugstrom und Haltestrom in mA. */
interface Rel { u: number; ia: number; ih: number }
const BUCHWERTE: Rel = { u: 48, ia: 29, ih: 22 };
const RELAIS: Rel[] = [
  BUCHWERTE,
  { u: 24, ia: 40, ih: 28 },
  { u: 24, ia: 50, ih: 30 },
  { u: 12, ia: 80, ih: 50 },
  { u: 12, ia: 60, ih: 40 },
  { u: 48, ia: 25, ih: 15 },
  { u: 24, ia: 30, ih: 20 },
];
const rel = () => pick(RELAIS);
/** Spulenwiderstand in Ω (U in V, I in mA). */
const rsp = (r: Rel) => (r.u * 1000) / r.ia;
/** Gesamtwiderstand beim Halten in Ω. */
const rges = (r: Rel) => (r.u * 1000) / r.ih;
const ohm = (x: number) => `${fmt(x)} Ω`;
const mA = (x: number) => `${fmt(x)} mA`;
const A3 = (ma: number) => fmt(ma / 1000, 3);

/** Grösster Wert der Reihe E12, der nicht grösser als x ist. */
const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
export function e12unter(x: number): number {
  const dek = 10 ** Math.floor(Math.log10(x) + 1e-9);
  const m0 = x / dek;
  const w = [...E12].reverse().find((e) => e <= m0 + 1e-9) ?? 1;
  return Math.round(w * dek * 1000) / 1000;
}
/** Kleinster Wert der Reihe E12, der grösser als x ist. */
export function e12ueber(x: number): number {
  const dek = 10 ** Math.floor(Math.log10(x) + 1e-9);
  const m0 = x / dek;
  const w = E12.find((e) => e > m0 + 1e-9);
  return Math.round((w ?? 10) * dek * 1000) / 1000;
}

// Relais-Teile
const TEILE = ['Spule', 'Eisenkern', 'Anker', 'Rückstellfeder', 'Kontakt'];
const ARTIKEL = ['die', 'der', 'der', 'die', 'der'];
const TEIL_WHY = [
  'Die Spule ist die Wicklung aus Kupferdraht. Fliesst Strom, entsteht ein Magnetfeld.',
  'Der Eisenkern steckt in der Spule. Er verstärkt das Magnetfeld.',
  'Der Anker ist das bewegliche Eisenstück. Das Magnetfeld zieht ihn an.',
  'Die Rückstellfeder zieht den Anker zurück, wenn die Spule stromlos ist.',
  'Der Kontakt schaltet den Laststromkreis. Der Anker bewegt ihn.',
];

export const AUFGABEN: Task[] = [
  // ================= Aufbau, Schliesser und Öffner =================

  task({
    id: 're1', karte: 'aufbau', stufe: 1, familie: 'bild', src: KREATIV,
    title: 'Relais: Teile benennen',
    gen: () => ({ nr: pick([1, 2, 3, 4, 5]), p1: pos(), p2: pos() }),
    draw: (p) => B.aufbau({ nummern: true, hervor: p.nr }),
    text: (p) => `Im Bild siehst du ein Relais in Ruhelage. Die Teile sind nummeriert. a) Wie heisst Teil ${p.nr}? b) Was passiert, wenn Strom durch die Spule fliesst?`,
    asks: (p) => {
      const i = p.nr - 1;
      const andere = TEILE.map((_, j) => j).filter((j) => j !== i).slice(0, 3);
      return [
        wahl('a) Teil ' + p.nr, [TEILE[i], ...andere.map((j) => TEILE[j])], ['', ...andere.map((j) => TEIL_WHY[j])], p.p1),
        wahl('b) Strom an', [
          'Der Anker wird zum Kern gezogen, der Kontakt schaltet um',
          'Die Feder zieht den Anker zum Kern, der Kontakt bleibt',
          'Der Eisenkern dreht sich und schaltet den Kontakt um',
          'Die Spule wird heiss und biegt den Kontakt zur Seite',
        ], [
          '',
          'Die Feder zieht den Anker weg vom Kern. Das Magnetfeld zieht ihn zum Kern.',
          'Der Kern ist fest. Nur der Anker bewegt sich.',
          'Das Relais nutzt die magnetische Wirkung, nicht die Wärme.',
        ], p.p2),
      ];
    },
    tipps: (p) => ['Welches Teil ist aus Draht gewickelt, welches bewegt sich, welches zieht zurück?', `Teil ${p.nr} ist orange eingekreist.`, 'Strom in der Spule → Magnetfeld → Anker wird angezogen → Kontakt schaltet.'],
    loesung: (p) => [`a) Teil ${p.nr} ist ${ARTIKEL[p.nr - 1]} ${TEILE[p.nr - 1]}. ${TEIL_WHY[p.nr - 1]}`, 'b) Die Spule wird zum Elektromagneten. Sie zieht den Anker an. Der Anker bewegt den Kontakt: Der Schliesser schliesst, der Öffner öffnet.'],
    loesungsbild: () => B.aufbau({ an: true }),
    erklaerung: (p) => E(
      [gg('Relais in Ruhelage mit Teilen 1 bis 5', `Name von Teil ${p.nr}, Wirkung des Stroms`), () => B.aufbau({ nummern: true, hervor: p.nr })],
      ['So liest du das Bild: Links die Spule mit Eisenkern. Oben der Anker, er kann sich um den Punkt rechts drehen. Rechts die Kontakte.', () => B.aufbau()],
      [`Teil ${p.nr}: ${TEILE[p.nr - 1]}. ${TEIL_WHY[p.nr - 1]}`, () => B.aufbau({ hervor: p.nr })],
      ['Jetzt fliesst Strom durch die Spule. Um die Spule entsteht ein Magnetfeld (orange).', () => B.aufbau({ an: true, hervor: 1 })],
      ['Das Magnetfeld zieht den Anker zum Kern. Die Feder wird gespannt.', () => B.aufbau({ an: true, hervor: 3 })],
      ['Der Anker kippt rechts nach oben. Der Schliesser schliesst, der Öffner öffnet.', () => B.aufbau({ an: true, hervor: 5 })],
      ['Strom weg: Die Feder zieht den Anker zurück. Alles ist wieder in Ruhelage.', () => B.aufbau({ hervor: 4 })],
    ),
  }),

  task({
    id: 're2', karte: 'aufbau', stufe: 1, familie: 'begruenden', src: KREATIV,
    title: 'Wozu braucht man ein Relais?',
    gen: () => ({ p1: pos(), p2: pos() }),
    draw: () => B.aufbau({ an: true }),
    text: () => 'Ein Relais ist ein Schalter, den ein Strom betätigt. a) Welche Wirkung des Stroms nutzt das Relais? b) Warum setzt man es in Maschinen ein?',
    asks: (p) => [
      wahl('a) Wirkung', ['magnetische Wirkung', 'Wärmewirkung', 'chemische Wirkung', 'Lichtwirkung'], [
        '',
        'Wärme nutzt z. B. die Schmelzsicherung. Im Relais zieht ein Magnet den Anker an.',
        'Chemisch wirkt der Strom beim Galvanisieren oder im Akku.',
        'Licht nutzt die LED. Das Relais braucht ein Magnetfeld.',
      ], p.p1),
      wahl('b) Nutzen', [
        'Ein kleiner Steuerstrom schaltet einen grossen Laststrom, die Kreise sind getrennt',
        'Das Relais erhöht die Spannung im Laststromkreis auf den doppelten Wert',
        'Das Relais spart Energie, weil der Laststrom durch die Spule fliesst',
        'Das Relais wandelt den Wechselstrom im Laststromkreis in Gleichstrom um',
      ], [
        '',
        'Ein Relais ist kein Transformator. Es schaltet nur ein oder aus.',
        'Durch die Spule fliesst nur der kleine Steuerstrom. Der Laststrom fliesst über den Kontakt.',
        'Gleichrichten macht eine Diode, kein Relais.',
      ], p.p2),
    ],
    tipps: () => ['Was entsteht um eine Spule, wenn Strom fliesst?', 'Spule und Kontakt haben keine leitende Verbindung.', 'Steuerstromkreis: Spule, kleiner Strom. Laststromkreis: Kontakt, grosser Strom.'],
    loesung: () => ['a) Magnetische Wirkung: Die Spule wird zum Elektromagneten.', 'b) Mit einem kleinen Steuerstrom (z. B. 24 V, 30 mA) schaltet man einen grossen Laststrom (z. B. Motor 400 V, 10 A). Steuer- und Laststromkreis sind elektrisch getrennt. Das schützt die Person am Taster.'],
    erklaerung: () => E(
      [gg('Relais mit Spule und Kontakt', 'genutzte Stromwirkung, Nutzen in der Maschine'), () => B.aufbau()],
      ['Fliesst Strom durch die Spule, entsteht ein Magnetfeld. Das ist die <b>magnetische Wirkung</b> des Stroms.', () => B.aufbau({ an: true, hervor: 1 })],
      ['Der Magnet zieht den Anker an. Der Anker bewegt den Kontakt.', () => B.aufbau({ an: true, hervor: 5 })],
      ['Links: Steuerstromkreis mit kleinem Strom durch die Spule. Rechts: Laststromkreis über den Kontakt.', () => B.aufbau({ an: true })],
      ['Zwischen Spule und Kontakt gibt es keinen Draht, nur die Mechanik. Die zwei Kreise sind getrennt.', () => B.aufbau({ an: true, hervor: 3 })],
      ['Für den Test: Kleiner Steuerstrom schaltet grossen Laststrom. Steuer- und Laststromkreis sind getrennt.', () => B.aufbau({ an: true })],
    ),
  }),

  task({
    id: 're3', karte: 'aufbau', stufe: 1, familie: 'bild', src: KREATIV,
    title: 'Schliesser oder Öffner?',
    gen: () => ({ art: pick(['schliesser', 'oeffner'] as const), p1: pick([0, 1]), p2: pick([0, 1, 2]) }),
    draw: (p) => B.kontaktBild({ art: p.art, zu: p.art === 'oeffner', frage: true }),
    text: () => 'Im Schaltplan ist ein Kontakt des Relais K1 gezeichnet. Kontakte zeichnet man immer in Ruhelage, also mit stromloser Spule. a) Ist es ein Schliesser oder ein Öffner? b) Was macht der Kontakt, wenn die Spule Strom bekommt?',
    asks: (p) => {
      const sch = p.art === 'schliesser';
      return [
        wahl('a) Art', sch ? ['Schliesser', 'Öffner'] : ['Öffner', 'Schliesser'], sch
          ? ['', 'Ein Öffner ist in Ruhelage geschlossen. Dieser Kontakt ist offen gezeichnet.']
          : ['', 'Ein Schliesser ist in Ruhelage offen. Dieser Kontakt ist geschlossen gezeichnet.'], p.p1),
        wahl('b) Spule an', sch ? ['Er schliesst', 'Er öffnet', 'Er bleibt, wie er ist'] : ['Er öffnet', 'Er schliesst', 'Er bleibt, wie er ist'], [
          '',
          sch ? 'Ein Schliesser schliesst, wenn das Relais anzieht.' : 'Ein Öffner öffnet, wenn das Relais anzieht.',
          'Zieht das Relais an, schalten alle seine Kontakte um.',
        ], p.p2),
      ];
    },
    tipps: () => ['Im Schaltplan ist die Spule stromlos (Ruhelage).', 'Offen gezeichnet = Schliesser. Geschlossen gezeichnet (mit Haken) = Öffner.', 'Zieht das Relais an, macht jeder Kontakt das Gegenteil seiner Ruhelage.'],
    loesung: (p) => p.art === 'schliesser'
      ? ['a) Schliesser: in Ruhelage offen, Klemmen 13–14.', 'b) Zieht das Relais an, schliesst der Schliesser.']
      : ['a) Öffner: in Ruhelage geschlossen (Haken am festen Kontakt), Klemmen 11–12.', 'b) Zieht das Relais an, öffnet der Öffner.'],
    loesungsbild: (p) => B.kontaktBild({ art: p.art, zu: p.art === 'schliesser', zustand: 'an', titel: 'Spule bestromt' }),
    erklaerung: (p) => {
      const sch = p.art === 'schliesser';
      return E(
        [gg('Kontakt von K1 im Schaltplan, Spule stromlos', 'Art des Kontakts, Verhalten beim Anziehen'), () => B.kontaktBild({ art: p.art, zu: !sch, frage: true })],
        ['Regel: Im Schaltplan sind alle Kontakte in <b>Ruhelage</b> gezeichnet. Die Spule hat keinen Strom.', () => B.kontaktBild({ art: p.art, zu: !sch, frage: true })],
        [sch ? 'Der Kontakt ist offen gezeichnet. In Ruhe offen heisst: <b>Schliesser</b>.' : 'Der Kontakt ist geschlossen gezeichnet, mit Haken oben. In Ruhe zu heisst: <b>Öffner</b>.', () => B.kontaktBild({ art: p.art, zu: !sch })],
        [sch ? 'Klemmen eines Schliessers enden auf 3 und 4, z. B. 13–14.' : 'Klemmen eines Öffners enden auf 1 und 2, z. B. 11–12.', () => B.kontaktBild({ art: p.art, zu: !sch })],
        [sch ? 'Die Spule bekommt Strom. Das Relais zieht an, der Schliesser <b>schliesst</b>.' : 'Die Spule bekommt Strom. Das Relais zieht an, der Öffner <b>öffnet</b>.', () => B.kontaktBild({ art: p.art, zu: sch, zustand: 'an', titel: 'Spule bestromt' })],
        ['Für den Test: Schliesser in Ruhe offen (13–14). Öffner in Ruhe zu (11–12).', () => B.kontaktBild({ art: p.art, zu: !sch })],
      );
    },
  }),

  // ================= Anzugstrom, Haltestrom, Spule =================

  task({
    id: 're4', karte: 'strom', stufe: 1, familie: 'rechnen', src: BUCH,
    title: 'Widerstand und Leistung der Spule',
    gen: erst(BUCHWERTE, rel),
    draw: (p) => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, I: `I_an = ${p.ia} mA`, hervor: 'Spule', zustand: 'S2 gedrückt' }),
    text: (p) => `Ein Relais liegt an ${ug('U = ' + p.u + ' V')}. Zum sicheren Anziehen braucht es ${st('I_an = ' + p.ia + ' mA')}. Beim Anziehen liegt die Spule allein an U. Berechne a) den Widerstand R_Sp der Spule und b) die Leistung P_an beim Anziehen.`,
    asks: (p) => [
      { k: 'a) R_Sp', unit: 'Ω', v: rsp(p) },
      { k: 'b) P_an', unit: 'W', v: (p.u * p.ia) / 1000, d: 3 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.u / p.ia, msg: 'Du hast mit mA gerechnet. Rechne den Strom zuerst in A um: durch 1000.' },
      { ask: 1, v: p.u * p.ia, msg: 'Das sind mW. In W teilst du durch 1000.' },
    ],
    tipps: () => ['Beim Anziehen gilt das ohmsche Gesetz nur für die Spule.', 'R = U : I, mit I in A.', 'P = U · I, ebenfalls mit I in A.'],
    loesung: (p) => [
      `${eq(st('I_an') + ' = ' + p.ia + ' mA = ' + A3(p.ia) + ' A')}`,
      `a) ${eq('R_Sp = ' + ug('U') + ' : ' + st('I_an') + ' = ' + p.u + ' V : ' + A3(p.ia) + ' A = ' + ohm(rsp(p)))}`,
      `b) ${eq('P_an = ' + ug('U') + ' · ' + st('I_an') + ' = ' + p.u + ' V · ' + A3(p.ia) + ' A = ' + fmt((p.u * p.ia) / 1000, 3) + ' W')}`,
    ],
    erklaerung: (p) => {
      const R = rsp(p), P = (p.u * p.ia) / 1000;
      const b = (e?: string) => () => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, I: `I_an = ${p.ia} mA`, hervor: 'Spule', zustand: 'S2 gedrückt', ergebnis: e });
      return E(
        [gg(`U = ${p.u} V, I_an = ${p.ia} mA`, 'R_Sp in Ω, P_an in W'), b()],
        ['S2 ist gedrückt. Der Strom fliesst über S2 direkt zur Spule. Rv ist überbrückt. Die Spule liegt allein an U.', b()],
        ['Formel: R = U : I. Für die Spule: <b>R_Sp = U : I_an</b>.', b()],
        [`Einheit: I_an = ${p.ia} mA : 1000 = ${A3(p.ia)} A.`, b(`I_an = ${A3(p.ia)} A`)],
        [`a) Einsetzen: R_Sp = ${p.u} V : ${A3(p.ia)} A = ${ohm(R)}`, b(`R_Sp = ${ohm(R)}`)],
        [`b) Leistung: P_an = U · I_an = ${p.u} V · ${A3(p.ia)} A = ${fmt(P, 3)} W`, b(`P_an = ${fmt(P, 3)} W`)],
        [`Kontrolle: V : A = Ω und V · A = W. Rückwärts: ${p.u} V : ${ohm(R)} = ${A3(p.ia)} A. Stimmt.`, b(`R_Sp = ${ohm(R)} · P_an = ${fmt(P, 3)} W`)],
      );
    },
  }),

  task({
    id: 're5', karte: 'strom', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Zieht das Relais an?',
    gen: () => ({ r: pick([400, 600, 800]), ia: pick([25, 30, 36]), u: pick([12, 18, 24]), p1: pick([0, 1]) }),
    draw: (p) => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, I: 'I = ?', hervor: 'Spule', zustand: `R_Sp = ${p.r} Ω` }),
    text: (p) => `Die Spule eines Relais hat ${'R_Sp = ' + p.r + ' Ω'}. Laut Datenblatt zieht es ab ${st('I_an = ' + p.ia + ' mA')} sicher an. Du drückst S2. Die Spule liegt an ${ug('U = ' + p.u + ' V')}. a) Wie gross ist der Strom I? b) Zieht das Relais sicher an?`,
    asks: (p) => {
      const I = (p.u * 1000) / p.r, ja = I >= p.ia;
      return [
        { k: 'a) I', unit: 'mA', v: I },
        wahl('b) Anziehen', ja ? ['Ja, I ist mindestens so gross wie I_an', 'Nein, I ist kleiner als I_an'] : ['Nein, I ist kleiner als I_an', 'Ja, I ist mindestens so gross wie I_an'], [
          '', ja ? `I = ${mA(I)} ist nicht kleiner als ${p.ia} mA.` : `I = ${mA(I)} ist kleiner als ${p.ia} mA. Das Magnetfeld ist zu schwach.`,
        ], p.p1),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.r / p.u, msg: 'Umgekehrt geteilt. Strom = Spannung : Widerstand.' }],
    tipps: () => ['Ohmsches Gesetz: I = U : R.', 'Rechne I in A und dann in mA (mal 1000).', 'Vergleiche I mit I_an.'],
    loesung: (p) => {
      const I = (p.u * 1000) / p.r;
      return [
        `a) ${eq(st('I') + ' = ' + ug('U') + ' : R_Sp = ' + p.u + ' V : ' + p.r + ' Ω = ' + fmt(I / 1000, 4) + ' A = ' + st(mA(I)))}`,
        `b) ${I >= p.ia ? `${mA(I)} ≥ ${p.ia} mA: Das Relais zieht sicher an.` : `${mA(I)} < ${p.ia} mA: Das Relais zieht nicht sicher an. Die Spannung ist zu klein.`}`,
      ];
    },
    erklaerung: (p) => {
      const I = (p.u * 1000) / p.r;
      const b = (e?: string, i = 'I = ?') => () => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, I: i, hervor: 'Spule', zustand: `R_Sp = ${p.r} Ω`, ergebnis: e });
      return E(
        [gg(`R_Sp = ${p.r} Ω, I_an = ${p.ia} mA, U = ${p.u} V`, 'I in mA, zieht das Relais an?'), b()],
        ['S2 gedrückt: Die Spule liegt allein an U. Formel: <b>I = U : R_Sp</b>.', b()],
        [`Einsetzen: I = ${p.u} V : ${p.r} Ω = ${fmt(I / 1000, 4)} A`, b(`I = ${fmt(I / 1000, 4)} A`)],
        [`In mA: ${fmt(I / 1000, 4)} A · 1000 = ${mA(I)}`, b(`I = ${mA(I)}`, `I = ${mA(I)}`)],
        [I >= p.ia ? `Vergleich: ${mA(I)} ≥ ${p.ia} mA. Das Magnetfeld reicht, das Relais zieht an.` : `Vergleich: ${mA(I)} < ${p.ia} mA. Das Magnetfeld ist zu schwach, der Anker bleibt liegen.`, b(I >= p.ia ? 'zieht an' : 'zieht nicht an', `I = ${mA(I)}`)],
        [`Kontrolle: Kleinste Spannung zum Anziehen: U = R_Sp · I_an = ${p.r} Ω · ${A3(p.ia)} A = ${fmt((p.r * p.ia) / 1000)} V.`, b(`U_min = ${fmt((p.r * p.ia) / 1000)} V`, `I = ${mA(I)}`)],
      );
    },
  }),

  task({
    id: 're6', karte: 'strom', stufe: 2, familie: 'bild', src: KREATIV,
    title: 'Stromverlauf deuten',
    gen: erst({ ...BUCHWERTE, p1: 0 }, () => ({ ...rel(), p1: pos() })),
    draw: (p) => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA` }),
    text: () => 'Das Bild zeigt den Spulenstrom einer Selbsthaltung über der Zeit. a) In welchem Abschnitt fliesst der Strom über den Kontakt K1 und den Vorwiderstand Rv? b) Um wie viel Prozent ist der Haltestrom kleiner als der Anzugstrom?',
    asks: (p) => [
      wahl('a) Abschnitt', ['nach dem Loslassen von S2 (halten)', 'beim Drücken von S2 (anziehen)', 'beim Drücken von S1 (abfallen)', 'vor dem Drücken von S2 (aus)'], [
        '', 'Beim Drücken von S2 ist Rv überbrückt. Darum fliesst der grosse Anzugstrom.', 'S1 unterbricht den Kreis. Es fliesst kein Strom.', 'Vorher ist K1 offen. Es fliesst kein Strom.',
      ], p.p1),
      { k: 'b) weniger', unit: '%', v: (1 - p.ih / p.ia) * 100 },
    ],
    fehler: (p) => [{ ask: 1, v: (p.ih / p.ia) * 100, msg: 'Das ist der Haltestrom in Prozent vom Anzugstrom. Gefragt ist, um wie viel er kleiner ist: 100 % minus diesen Wert.' }],
    tipps: () => ['Wo ist der Strom kleiner als beim Anziehen? Dort liegt Rv in Reihe.', 'Unterschied = I_an − I_h.', 'Prozent = Unterschied : I_an · 100 %.'],
    loesung: (p) => {
      const d = p.ia - p.ih;
      return [
        'a) Nach dem Loslassen von S2: Der Strom fliesst über K1 und Rv. Darum ist er kleiner (Haltestrom).',
        `b) ${eq('ΔI = ' + p.ia + ' mA − ' + p.ih + ' mA = ' + d + ' mA')}`,
        `${eq('Anteil = ΔI : I_an · 100 % = ' + d + ' mA : ' + p.ia + ' mA · 100 % = ' + fmt((d / p.ia) * 100, 1) + ' %')}`,
      ];
    },
    erklaerung: (p) => {
      const d = p.ia - p.ih, pr = (d / p.ia) * 100;
      return E(
        [gg(`Stromverlauf mit I_an = ${p.ia} mA und I_h = ${p.ih} mA`, 'Abschnitt mit Rv, Abnahme in %'), () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA` })],
        ['Abschnitt 1: S2 gedrückt. Rv ist überbrückt, die Spule bekommt den vollen Anzugstrom.', () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA`, hervor: 1 })],
        ['Abschnitt 2: S2 losgelassen. Jetzt fliesst der Strom über K1 und Rv. Rv bremst, der Strom sinkt auf den Haltestrom.', () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA`, hervor: 2 })],
        ['Abschnitt 3: S1 gedrückt. Der Kreis ist offen, der Strom ist null. Das Relais fällt ab.', () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA`, hervor: 3 })],
        [`b) Unterschied: ΔI = ${p.ia} mA − ${p.ih} mA = ${d} mA`, () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA`, hervor: 2, ergebnis: `ΔI = ${d} mA` })],
        [`Prozent: ${d} mA : ${p.ia} mA · 100 % = ${fmt(pr, 1)} %`, () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA`, hervor: 2, ergebnis: `${fmt(pr, 1)} % weniger` })],
        [`Kontrolle: ${p.ih} mA sind ${fmt(100 - pr, 1)} % von ${p.ia} mA. ${fmt(100 - pr, 1)} % + ${fmt(pr, 1)} % = 100 %.`, () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA` })],
      );
    },
  }),

  task({
    id: 're7', karte: 'strom', stufe: 1, familie: 'schaetzen', src: KREATIV,
    title: 'Kopfrechnen: Spulenstrom',
    gen: () => pick([{ u: 24, r: 1.2 }, { u: 12, r: 0.4 }, { u: 48, r: 1.6 }, { u: 24, r: 0.8 }, { u: 12, r: 0.24 }, { u: 24, r: 0.6 }]),
    draw: (p) => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, I: 'I = ?', hervor: 'Spule', zustand: `R_Sp = ${fmt(p.r)} kΩ` }),
    text: (p) => `Ohne Taschenrechner: Eine Relaisspule hat ${'R_Sp = ' + fmt(p.r) + ' kΩ'} und liegt an ${ug('U = ' + p.u + ' V')}. Wie viele mA fliessen?`,
    asks: (p) => [{ k: 'I', unit: 'mA', v: p.u / p.r }],
    fehler: (p) => [{ ask: 0, v: (p.r * 1000) / p.u, msg: 'Umgekehrt geteilt. I = U : R, nicht R : U.' }],
    tipps: () => ['Trick: V : kΩ = mA.', 'Du kannst also direkt U : R in kΩ rechnen.', 'Beispiel: 24 V : 1,2 kΩ = 20 mA.'],
    loesung: (p) => [`${eq(st('I') + ' = ' + ug('U') + ' : R_Sp = ' + p.u + ' V : ' + fmt(p.r) + ' kΩ = ' + st(mA(p.u / p.r)))}`, 'Merke: Volt durch Kiloohm gibt Milliampere.'],
    erklaerung: (p) => {
      const I = p.u / p.r;
      const b = (e?: string, i = 'I = ?') => () => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, I: i, hervor: 'Spule', zustand: `R_Sp = ${fmt(p.r)} kΩ`, ergebnis: e });
      return E(
        [gg(`U = ${p.u} V, R_Sp = ${fmt(p.r)} kΩ`, 'I in mA, im Kopf'), b()],
        ['Formel: <b>I = U : R</b>.', b()],
        ['Trick: 1 kΩ = 1000 Ω und 1 mA = 0,001 A. Darum gilt: <b>V : kΩ = mA</b>.', b('V : kΩ = mA')],
        [`Einsetzen: ${p.u} : ${fmt(p.r)} = ${fmt(I)}. Also I = ${mA(I)}.`, b(`I = ${mA(I)}`, `I = ${mA(I)}`)],
        [`Kontrolle: ${fmt(I)} mA · ${fmt(p.r)} kΩ = ${p.u} V. Stimmt.`, b(`I = ${mA(I)}`, `I = ${mA(I)}`)],
      );
    },
  }),

  // ================= Sparwiderstand Rv =================

  task({
    id: 're8', karte: 'sparen', stufe: 2, familie: 'kette', src: BUCH,
    title: 'Relais mit Sparwiderstand (Buch Nr. 14)',
    gen: erst(BUCHWERTE, rel),
    draw: (p) => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: `I_h = ${p.ih} mA`, Rv: 'Rv = ?', Usp: 'U_Sp = ?', zustand: 'halten' }),
    text: (p) => `Ein ${p.u}-V-Relais hat eine Selbsthaltung wie im Bild. Drückst du S2, liegt die Spule allein an ${ug('U = ' + p.u + ' V')}. Sie zieht mit ${st('I_an = ' + p.ia + ' mA')} an. K1 schliesst. Lässt du S2 los, fliesst der Strom über K1 und Rv. Zum Halten genügen ${st('I_h = ' + p.ih + ' mA')}. Berechne a) den Widerstand der Spule R_Sp, b) den Sparwiderstand Rv und c) die Spannung U_Sp an der Spule beim Halten.`,
    asks: (p) => [
      { k: 'a) R_Sp', unit: 'Ω', v: rsp(p) },
      { k: 'b) Rv', unit: 'Ω', v: rges(p) - rsp(p) },
      { k: 'c) U_Sp', unit: 'V', v: (rsp(p) * p.ih) / 1000 },
    ],
    fehler: (p) => [
      { ask: 1, v: rges(p), msg: 'Das ist der Gesamtwiderstand beim Halten. Zieh den Spulenwiderstand ab.' },
      { ask: 2, v: p.u - (rsp(p) * p.ih) / 1000, msg: 'Das ist die Spannung an Rv. Gefragt ist die Spannung an der Spule.' },
    ],
    tipps: () => ['Beim Anziehen liegt nur die Spule an U. Daraus folgt R_Sp.', 'Beim Halten sind Spule und Rv in Reihe: R_ges = U : I_h.', 'Rv = R_ges − R_Sp. U_Sp = R_Sp · I_h.'],
    loesung: (p) => {
      const Rs = rsp(p), Rg = rges(p);
      return [
        `a) ${eq('R_Sp = ' + ug('U') + ' : ' + st('I_an') + ' = ' + p.u + ' V : ' + A3(p.ia) + ' A = ' + ohm(Rs))}`,
        `b) ${eq('R_ges = ' + ug('U') + ' : ' + st('I_h') + ' = ' + p.u + ' V : ' + A3(p.ih) + ' A = ' + ohm(Rg))}`,
        `${eq('Rv = R_ges − R_Sp = ' + ohm(Rg) + ' − ' + ohm(Rs) + ' = ' + ohm(Rg - Rs))}`,
        `c) ${eq(ut('U_Sp') + ' = R_Sp · ' + st('I_h') + ' = ' + ohm(Rs) + ' · ' + A3(p.ih) + ' A = ' + ut(fmt((Rs * p.ih) / 1000) + ' V'))}`,
        'Zum Halten braucht das Relais weniger Strom als zum Anziehen. Der Sparwiderstand senkt den Strom und damit die Wärme in der Spule.',
      ];
    },
    erklaerung: (p) => {
      const Rs = rsp(p), Rg = rges(p), Rv = Rg - Rs, Us = (Rs * p.ih) / 1000;
      const an = (e?: string) => () => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, I: `I_an = ${p.ia} mA`, hervor: 'Spule', zustand: 'S2 gedrückt', ergebnis: e });
      const ha = (o: { e?: string; rv?: string; us?: string; h?: 'Rv' | 'Spule' } = {}) => () => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: `I_h = ${p.ih} mA`, Rv: o.rv ?? 'Rv = ?', Usp: o.us ?? 'U_Sp = ?', hervor: o.h, zustand: 'S2 losgelassen', ergebnis: o.e });
      return E(
        [gg(`U = ${p.u} V, I_an = ${p.ia} mA, I_h = ${p.ih} mA`, 'R_Sp, Rv, U_Sp beim Halten'), ha()],
        ['Zwei Zustände. Zuerst <b>anziehen</b>: S2 gedrückt, Rv überbrückt. Nur die Spule liegt an U.', an()],
        [`a) R_Sp = U : I_an = ${p.u} V : ${A3(p.ia)} A = ${ohm(Rs)}`, an(`R_Sp = ${ohm(Rs)}`)],
        ['Dann <b>halten</b>: S2 losgelassen, K1 zu. Spule und Rv liegen in Reihe. Der Strom ist kleiner.', ha()],
        [`b) Gesamtwiderstand: R_ges = U : I_h = ${p.u} V : ${A3(p.ih)} A = ${ohm(Rg)}`, ha({ e: `R_ges = ${ohm(Rg)}` })],
        [`Reihe: R_ges = R_Sp + Rv. Umstellen: Rv = R_ges − R_Sp = ${ohm(Rg)} − ${ohm(Rs)} = ${ohm(Rv)}`, ha({ e: `Rv = ${ohm(Rv)}`, rv: `${ohm(Rv)}`, h: 'Rv' })],
        [`c) Spannung an der Spule: U_Sp = R_Sp · I_h = ${ohm(Rs)} · ${A3(p.ih)} A = ${fmt(Us)} V`, ha({ e: `U_Sp = ${fmt(Us)} V`, rv: `${ohm(Rv)}`, us: `${fmt(Us)} V`, h: 'Spule' })],
        [`Kontrolle: An Rv liegen ${ohm(Rv)} · ${A3(p.ih)} A = ${fmt(p.u - Us)} V. Zusammen: ${fmt(Us)} V + ${fmt(p.u - Us)} V = ${p.u} V. Stimmt.`, ha({ rv: `${ohm(Rv)}`, us: `${fmt(Us)} V`, e: `${fmt(Us)} V + ${fmt(p.u - Us)} V = ${p.u} V` })],
      );
    },
  }),

  task({
    id: 're9', karte: 'sparen', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: Spule vergessen',
    gen: () => ({ ...rel(), p1: pos() }),
    draw: (p) => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: `I_h = ${p.ih} mA`, Rv: 'Rv = ?', zustand: 'halten' }),
    text: (p) => `Ein Relais: ${ug('U = ' + p.u + ' V')}, ${st('I_an = ' + p.ia + ' mA')}, ${st('I_h = ' + p.ih + ' mA')}. Ein Lernender rechnet den Sparwiderstand so: «Rv = U : I_h = ${p.u} V : ${A3(p.ih)} A = ${ohm(rges(p))}». a) Was ist falsch? b) Wie gross ist Rv richtig?`,
    asks: (p) => [
      wahl('a) Fehler', [
        'Er hat den Widerstand der Spule nicht abgezogen',
        'Er hätte mit dem Anzugstrom rechnen müssen',
        'Er hätte die Spannung durch 1000 teilen müssen',
        'Er hätte die Spannung an der Spule nehmen müssen',
      ], [
        '',
        'Rv wirkt nur beim Halten. Darum gehört der Haltestrom in die Rechnung.',
        'Die Spannung ist schon in V. Nur der Strom muss von mA in A.',
        'Die Spannung an der Spule ist noch unbekannt. Mit U und I_h bekommst du den Gesamtwiderstand.',
      ], p.p1),
      { k: 'b) Rv', unit: 'Ω', v: rges(p) - rsp(p) },
    ],
    fehler: (p) => [{ ask: 1, v: rges(p), msg: 'Das ist genau der Fehler aus der Aufgabe: Das ist R_ges. Zieh R_Sp ab.' }],
    tipps: () => ['U : I_h ergibt den Widerstand des ganzen Kreises beim Halten.', 'Im Kreis liegen Spule und Rv in Reihe.', 'Rv = U : I_h − U : I_an.'],
    loesung: (p) => {
      const Rs = rsp(p), Rg = rges(p);
      return [
        'a) U : I_h ist der Gesamtwiderstand beim Halten. Darin steckt auch die Spule.',
        `b) ${eq('R_Sp = ' + p.u + ' V : ' + A3(p.ia) + ' A = ' + ohm(Rs))}`,
        `${eq('Rv = R_ges − R_Sp = ' + ohm(Rg) + ' − ' + ohm(Rs) + ' = ' + ohm(Rg - Rs))}`,
      ];
    },
    erklaerung: (p) => {
      const Rs = rsp(p), Rg = rges(p);
      const b = (e?: string, h?: 'Rv' | 'Spule', rv = 'Rv = ?') => () => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: `I_h = ${p.ih} mA`, Rv: rv, hervor: h, zustand: 'halten', ergebnis: e });
      return E(
        [gg(`U = ${p.u} V, I_an = ${p.ia} mA, I_h = ${p.ih} mA, falsche Rechnung`, 'Fehler und richtiges Rv'), b()],
        [`Was rechnet U : I_h? Den Widerstand des ganzen Kreises beim Halten: ${ohm(Rg)}.`, b(`R_ges = ${ohm(Rg)}`)],
        ['Der Strom fliesst beim Halten durch Rv <b>und</b> durch die Spule. Beide zusammen sind R_ges.', b(`R_ges = Rv + R_Sp`, 'Spule')],
        [`Spule aus dem Anziehen: R_Sp = U : I_an = ${p.u} V : ${A3(p.ia)} A = ${ohm(Rs)}`, b(`R_Sp = ${ohm(Rs)}`, 'Spule')],
        [`Richtig: Rv = R_ges − R_Sp = ${ohm(Rg)} − ${ohm(Rs)} = ${ohm(Rg - Rs)}`, b(`Rv = ${ohm(Rg - Rs)}`, 'Rv', ohm(Rg - Rs))],
        [`Kontrolle: ${p.u} V : (${ohm(Rs)} + ${ohm(Rg - Rs)}) = ${p.u} V : ${ohm(Rg)} = ${A3(p.ih)} A = ${p.ih} mA. Stimmt.`, b(`I_h = ${p.ih} mA`, undefined, ohm(Rg - Rs))],
      );
    },
  }),

  task({
    id: 're10', karte: 'sparen', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Hält das Relais noch?',
    gen: () => {
      const r = rel(), Rs = rsp(r), Rv0 = rges(r) - Rs;
      const k = pick([0.6, 0.8, 1.3, 1.6]);
      return { ...r, Rs, Rv: Math.round((Rv0 * k) / 10) * 10, p1: pick([0, 1]) };
    },
    draw: (p) => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: 'I = ?', Rv: ohm(p.Rv), zustand: `R_Sp = ${ohm(p.Rs)}` }),
    text: (p) => `Ein Relais für ${ug(p.u + ' V')} hat eine Spule mit ${'R_Sp = ' + ohm(p.Rs)}. Es braucht mindestens ${st('I_h = ' + p.ih + ' mA')} zum Halten. Ein Monteur baut ${'Rv = ' + ohm(p.Rv)} ein. a) Welcher Strom fliesst beim Halten? b) Hält das Relais?`,
    asks: (p) => {
      const I = (p.u * 1000) / (p.Rs + p.Rv), ok = I >= p.ih;
      return [
        { k: 'a) I', unit: 'mA', v: I },
        wahl('b) Halten', ok ? ['Ja, es hält', 'Nein, es fällt ab'] : ['Nein, es fällt ab', 'Ja, es hält'], [
          '', ok ? `${mA(I)} ist nicht kleiner als ${p.ih} mA. Es hält.` : `${mA(I)} ist kleiner als ${p.ih} mA. Rv ist zu gross, das Relais fällt nach dem Loslassen von S2 ab.`,
        ], p.p1),
      ];
    },
    fehler: (p) => [{ ask: 0, v: (p.u * 1000) / p.Rv, msg: 'Du hast nur Rv genommen. Beim Halten fliesst der Strom auch durch die Spule: R_ges = R_Sp + Rv.' }],
    tipps: () => ['Beim Halten liegen Spule und Rv in Reihe.', 'R_ges = R_Sp + Rv, dann I = U : R_ges.', 'Vergleiche I mit dem nötigen Haltestrom.'],
    loesung: (p) => {
      const Rg = p.Rs + p.Rv, I = (p.u * 1000) / Rg;
      return [
        `a) ${eq('R_ges = R_Sp + Rv = ' + ohm(p.Rs) + ' + ' + ohm(p.Rv) + ' = ' + ohm(Rg))}`,
        `${eq(st('I') + ' = ' + ug('U') + ' : R_ges = ' + p.u + ' V : ' + ohm(Rg) + ' = ' + st(mA(I)))}`,
        `b) ${I >= p.ih ? `${mA(I)} ≥ ${p.ih} mA: Das Relais hält.` : `${mA(I)} < ${p.ih} mA: Das Relais fällt ab. Rv ist zu gross.`}`,
      ];
    },
    erklaerung: (p) => {
      const Rg = p.Rs + p.Rv, I = (p.u * 1000) / Rg, ok = I >= p.ih;
      const b = (e?: string, i = 'I = ?', h?: 'Rv' | 'Spule') => () => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: i, Rv: ohm(p.Rv), hervor: h, zustand: `R_Sp = ${ohm(p.Rs)}`, ergebnis: e });
      return E(
        [gg(`U = ${p.u} V, R_Sp = ${ohm(p.Rs)}, Rv = ${ohm(p.Rv)}, I_h = ${p.ih} mA`, 'Strom beim Halten, hält es?'), b()],
        ['Halten: Strom über K1, Rv und Spule. Rv und Spule liegen in Reihe.', b(undefined, 'I = ?', 'Rv')],
        [`Reihe: R_ges = R_Sp + Rv = ${ohm(p.Rs)} + ${ohm(p.Rv)} = ${ohm(Rg)}`, b(`R_ges = ${ohm(Rg)}`)],
        [`Formel: I = U : R_ges = ${p.u} V : ${ohm(Rg)} = ${mA(I)}`, b(`I = ${mA(I)}`, `I = ${mA(I)}`)],
        [ok ? `Vergleich: ${mA(I)} ≥ ${p.ih} mA. Das Relais hält.` : `Vergleich: ${mA(I)} < ${p.ih} mA. Das Magnetfeld ist zu schwach. Das Relais fällt ab, sobald S2 losgelassen wird.`, b(ok ? 'hält' : 'fällt ab', `I = ${mA(I)}`)],
        [`Kontrolle: Grösstes Rv wäre U : I_h − R_Sp = ${ohm(rges(p))} − ${ohm(p.Rs)} = ${ohm(rges(p) - p.Rs)}. ${ok ? 'Rv ist kleiner, also gut.' : 'Rv ist grösser, also zu viel.'}`, b(`Rv_max = ${ohm(rges(p) - p.Rs)}`, `I = ${mA(I)}`, 'Rv')],
      );
    },
  }),

  task({
    id: 're11', karte: 'sparen', stufe: 3, familie: 'kette', src: KREATIV,
    title: 'Sparwiderstand aus der Reihe E12 wählen',
    gen: () => rel(),
    draw: (p) => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: `I ≥ ${p.ih} mA`, Rv: 'Rv = ?', zustand: 'halten' }),
    text: (p) => `Ein Relais an ${ug('U = ' + p.u + ' V')} zieht mit ${st('I_an = ' + p.ia + ' mA')} an. Zum Halten braucht es mindestens ${st('I_h = ' + p.ih + ' mA')}. Rv soll möglichst gross sein (Energie sparen), das Relais muss aber sicher halten. Reihe E12: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 (mal 1, 10, 100 …). Bestimme a) den grösstmöglichen Rv, b) den passenden Wert aus E12 und c) den Haltestrom mit diesem Rv.`,
    asks: (p) => {
      const Rmax = rges(p) - rsp(p), Rw = e12unter(Rmax);
      return [
        { k: 'a) Rv_max', unit: 'Ω', v: Rmax },
        { k: 'b) Rv (E12)', unit: 'Ω', v: Rw, tol: 0.001 },
        { k: 'c) I', unit: 'mA', v: (p.u * 1000) / (rsp(p) + Rw) },
      ];
    },
    fehler: (p) => {
      const Rmax = rges(p) - rsp(p), oben = e12ueber(Rmax);
      return [
        { ask: 0, v: rges(p), msg: 'Das ist R_ges. Zieh den Widerstand der Spule ab.' },
        { ask: 1, v: oben, msg: 'Aufgerundet. Mit dem grösseren Wert wird der Strom zu klein und das Relais fällt ab. Nimm den nächstkleineren Wert.' },
      ];
    },
    tipps: () => ['Grösster Rv: Der Strom ist dann genau I_h.', 'Rv_max = U : I_h − U : I_an. Dann in E12 abrunden (nicht aufrunden!).', 'Mit dem gewählten Rv: I = U : (R_Sp + Rv).'],
    loesung: (p) => {
      const Rs = rsp(p), Rg = rges(p), Rmax = Rg - Rs, Rw = e12unter(Rmax), I = (p.u * 1000) / (Rs + Rw);
      return [
        `${eq('R_Sp = ' + ug('U') + ' : ' + st('I_an') + ' = ' + ohm(Rs))}, ${eq('R_ges = ' + ug('U') + ' : ' + st('I_h') + ' = ' + ohm(Rg))}`,
        `a) ${eq('Rv_max = R_ges − R_Sp = ' + ohm(Rmax))}`,
        `b) In E12 abrunden: ${eq('Rv = ' + ohm(Rw))}. Aufrunden wäre falsch: Dann wird der Strom zu klein.`,
        `c) ${eq(st('I') + ' = ' + ug('U') + ' : (R_Sp + Rv) = ' + p.u + ' V : ' + ohm(Rs + Rw) + ' = ' + st(mA(I)))} ≥ ${p.ih} mA`,
      ];
    },
    erklaerung: (p) => {
      const Rs = rsp(p), Rg = rges(p), Rmax = Rg - Rs, Rw = e12unter(Rmax), I = (p.u * 1000) / (Rs + Rw);
      const b = (e?: string, rv = 'Rv = ?', i = `I ≥ ${p.ih} mA`) => () => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, I: i, Rv: rv, hervor: 'Rv', zustand: 'halten', ergebnis: e });
      return E(
        [gg(`U = ${p.u} V, I_an = ${p.ia} mA, I_h ≥ ${p.ih} mA, Reihe E12`, 'Rv_max, Rv aus E12, Haltestrom'), b()],
        ['Je grösser Rv, desto kleiner der Strom. Am grössten darf Rv sein, wenn genau I_h fliesst.', b()],
        [`Spule: R_Sp = ${p.u} V : ${A3(p.ia)} A = ${ohm(Rs)}`, b(`R_Sp = ${ohm(Rs)}`)],
        [`Kreis beim Halten: R_ges = ${p.u} V : ${A3(p.ih)} A = ${ohm(Rg)}`, b(`R_ges = ${ohm(Rg)}`)],
        [`a) Rv_max = R_ges − R_Sp = ${ohm(Rg)} − ${ohm(Rs)} = ${ohm(Rmax)}`, b(`Rv_max = ${ohm(Rmax)}`)],
        [`b) In E12 <b>abrunden</b>: ${ohm(Rw)}. Ein grösserer Wert gibt zu wenig Strom.`, b(`Rv = ${ohm(Rw)}`, ohm(Rw))],
        [`c) I = U : (R_Sp + Rv) = ${p.u} V : ${ohm(Rs + Rw)} = ${mA(I)}`, b(`I = ${mA(I)}`, ohm(Rw), `I = ${mA(I)}`)],
        [`Kontrolle: ${mA(I)} ≥ ${p.ih} mA. Das Relais hält sicher.`, b(`${mA(I)} ≥ ${p.ih} mA`, ohm(Rw), `I = ${mA(I)}`)],
      );
    },
  }),

  task({
    id: 're12', karte: 'sparen', stufe: 3, familie: 'rechnen', src: BUCH,
    title: 'Wie viel Energie spart Rv?',
    gen: erst(BUCHWERTE, rel),
    draw: (p) => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA` }),
    text: (p) => `Ein Relais mit Selbsthaltung liegt an ${ug('U = ' + p.u + ' V')}. Anzugstrom ${st(p.ia + ' mA')}, Haltestrom ${st(p.ih + ' mA')}. Berechne a) die Leistung P_an beim Anziehen, b) die Leistung P_h beim Halten (ganzer Kreis) und c) um wie viel Prozent die Leistung beim Halten kleiner ist.`,
    asks: (p) => [
      { k: 'a) P_an', unit: 'W', v: (p.u * p.ia) / 1000, d: 3 },
      { k: 'b) P_h', unit: 'W', v: (p.u * p.ih) / 1000, d: 3 },
      { k: 'c) weniger', unit: '%', v: (1 - p.ih / p.ia) * 100 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.u * p.ia, msg: 'Das sind mW. Teile durch 1000 für W.' },
      { ask: 2, v: (p.ih / p.ia) * 100, msg: 'Das ist P_h in Prozent von P_an. Gefragt ist, um wie viel kleiner: 100 % minus diesen Wert.' },
    ],
    tipps: () => ['P = U · I, mit I in A.', 'Beim Halten fliesst I_h durch den ganzen Kreis an U.', 'Ersparnis = (P_an − P_h) : P_an · 100 %.'],
    loesung: (p) => {
      const Pa = (p.u * p.ia) / 1000, Ph = (p.u * p.ih) / 1000;
      return [
        `a) ${eq('P_an = ' + ug('U') + ' · ' + st('I_an') + ' = ' + p.u + ' V · ' + A3(p.ia) + ' A = ' + fmt(Pa, 3) + ' W')}`,
        `b) ${eq('P_h = ' + ug('U') + ' · ' + st('I_h') + ' = ' + p.u + ' V · ' + A3(p.ih) + ' A = ' + fmt(Ph, 3) + ' W')}`,
        `c) ${eq('(P_an − P_h) : P_an · 100 % = ' + fmt(Pa - Ph, 3) + ' W : ' + fmt(Pa, 3) + ' W · 100 % = ' + fmt((1 - Ph / Pa) * 100, 1) + ' %')}`,
        'Ein Teil von P_h wird in Rv zu Wärme. Die Spule selbst bleibt aber kühler als ohne Rv.',
      ];
    },
    erklaerung: (p) => {
      const Pa = (p.u * p.ia) / 1000, Ph = (p.u * p.ih) / 1000, pr = (1 - Ph / Pa) * 100;
      const z = (h?: number, e?: string) => () => B.zeitbild({ Ian: `${p.ia} mA`, Ih: `${p.ih} mA`, hervor: h, ergebnis: e });
      return E(
        [gg(`U = ${p.u} V, I_an = ${p.ia} mA, I_h = ${p.ih} mA`, 'P_an, P_h in W, Ersparnis in %'), z()],
        ['Formel: <b>P = U · I</b>. Die Spannung bleibt gleich, nur der Strom ändert sich.', z()],
        [`a) Anziehen: P_an = ${p.u} V · ${A3(p.ia)} A = ${fmt(Pa, 3)} W`, z(1, `P_an = ${fmt(Pa, 3)} W`)],
        [`b) Halten: P_h = ${p.u} V · ${A3(p.ih)} A = ${fmt(Ph, 3)} W`, z(2, `P_h = ${fmt(Ph, 3)} W`)],
        [`c) Ersparnis: (${fmt(Pa, 3)} − ${fmt(Ph, 3)}) W : ${fmt(Pa, 3)} W · 100 % = ${fmt(pr, 1)} %`, z(2, `${fmt(pr, 1)} % weniger`)],
        [`Kontrolle: Gleiche Spannung, also gleiches Verhältnis wie die Ströme: ${p.ih} : ${p.ia} = ${fmt(Ph / Pa, 3)}. 1 − ${fmt(Ph / Pa, 3)} = ${fmt(pr / 100, 3)}. Stimmt.`, z()],
      );
    },
  }),

  task({
    id: 're13', karte: 'sparen', stufe: 2, familie: 'waswaere', src: KREATIV,
    title: 'Was wäre, wenn Rv nicht stimmt?',
    gen: () => ({ fall: pick(['gross', 'null', 'unterbrochen'] as const), p1: pos() }),
    draw: (p) => B.selbsthaltung({ k1: true, Rv: p.fall === 'gross' ? 'viel zu gross' : p.fall === 'null' ? '0 Ω (Brücke)' : 'unterbrochen', hervor: 'Rv', zustand: 'halten?' }),
    text: (p) => p.fall === 'gross'
      ? 'In einer Selbsthaltung baut jemand einen viel zu grossen Sparwiderstand Rv ein. Was passiert?'
      : p.fall === 'null'
        ? 'In einer Selbsthaltung ersetzt jemand den Sparwiderstand Rv durch eine Drahtbrücke (Rv = 0 Ω). Was passiert?'
        : 'In einer Selbsthaltung ist der Sparwiderstand Rv innen unterbrochen (Draht gerissen). Was passiert?',
    asks: (p) => {
      const opts = [
        'Das Relais zieht an, fällt aber beim Loslassen von S2 wieder ab',
        'Das Relais hält, aber die Spule bekommt dauernd den Anzugstrom und wird warm',
        'Das Relais zieht gar nicht an, auch wenn S2 gedrückt ist',
        'Das Relais lässt sich mit S1 nicht mehr ausschalten',
      ];
      const why = [
        'Beim Drücken von S2 ist Rv überbrückt. Das Relais zieht also an. Nach dem Loslassen fehlt der Haltestrom.',
        'Ohne Rv fliesst beim Halten derselbe Strom wie beim Anziehen.',
        'Beim Drücken von S2 ist Rv überbrückt. Die Spule liegt an U und zieht an.',
        'S1 liegt vor allen Zweigen. Er unterbricht den Kreis immer.',
      ];
      const r = p.fall === 'null' ? 1 : 0;
      const idx = [r, ...[0, 1, 2, 3].filter((i) => i !== r)];
      return [wahl('Folge', idx.map((i) => opts[i]), idx.map((i) => why[i]), p.p1)];
    },
    tipps: () => ['Beim Anziehen ist Rv durch S2 überbrückt. Rv spielt dann keine Rolle.', 'Beim Halten fliesst der Strom durch Rv und Spule.', 'Zu wenig Strom → fällt ab. Zu viel Strom → hält, wird aber warm.'],
    loesung: (p) => [p.fall === 'gross'
      ? 'Rv viel zu gross: Beim Halten ist der Strom kleiner als I_h. Das Relais fällt beim Loslassen von S2 ab. Es funktioniert nur, solange S2 gedrückt ist (Tippbetrieb).'
      : p.fall === 'null'
        ? 'Rv = 0 Ω: Das Relais hält. Aber die Spule bekommt dauernd den Anzugstrom. Sie braucht mehr Energie und wird warm. Der Spareffekt fehlt.'
        : 'Rv unterbrochen: Beim Halten fliesst gar kein Strom. Das Relais fällt beim Loslassen von S2 ab.'],
    erklaerung: (p) => {
      const rv = p.fall === 'gross' ? 'viel zu gross' : p.fall === 'null' ? '0 Ω (Brücke)' : 'unterbrochen';
      const fall = p.fall === 'null';
      return E(
        [gg(`Selbsthaltung, Rv ${rv}`, 'Verhalten beim Anziehen und beim Halten'), () => B.selbsthaltung({ k1: true, Rv: rv, hervor: 'Rv', zustand: 'halten?' })],
        ['Schritt 1, anziehen: S2 gedrückt. Der Strom fliesst über S2, Rv ist überbrückt. Das Relais zieht <b>immer</b> an.', () => B.selbsthaltung({ s2: true, Rv: rv, hervor: 'S2', zustand: 'S2 gedrückt' })],
        ['Schritt 2, halten: S2 los. Jetzt muss der Strom über K1 und Rv.', () => B.selbsthaltung({ k1: true, Rv: rv, hervor: 'Rv', zustand: 'S2 losgelassen', strom: fall })],
        [fall ? 'Rv = 0: Der Strom ist so gross wie beim Anziehen. Das Relais hält, aber die Spule wird warm.' : p.fall === 'gross' ? 'Rv zu gross: Der Strom ist kleiner als I_h. Das Magnetfeld reicht nicht, die Feder zieht den Anker weg.' : 'Rv unterbrochen: Der Weg ist offen, es fliesst kein Strom. Die Feder zieht den Anker weg.', () => B.selbsthaltung({ k1: fall, Rv: rv, hervor: fall ? 'Spule' : 'K1', zustand: fall ? 'hält, warm' : 'fällt ab', strom: fall })],
        [fall ? 'Für den Test: Rv spart Energie beim Halten. Ohne Rv hält das Relais trotzdem, braucht aber mehr Strom.' : 'Für den Test: Ist Rv zu gross oder unterbrochen, geht die Selbsthaltung nicht. Das Relais läuft nur, solange S2 gedrückt ist.', () => B.selbsthaltung({ k1: fall, Rv: rv, strom: fall })],
      );
    },
  }),

  // ================= Selbsthaltung =================

  task({
    id: 're14', karte: 'selbst', stufe: 2, familie: 'bild', src: BUCH,
    title: 'Schaltzustand deuten',
    gen: () => {
      const z = pick([
        { s1: false, s2: true, k1: false }, { s1: false, s2: true, k1: true }, { s1: false, s2: false, k1: true },
        { s1: true, s2: false, k1: true }, { s1: false, s2: false, k1: false },
      ]);
      return { ...z, ...rel(), p1: pick([0, 1, 2]) };
    },
    draw: (p) => B.selbsthaltung({ ...p, strom: false, U: `U = ${p.u} V`, zustand: zText(p) }),
    text: (p) => `Selbsthaltung an ${ug('U = ' + p.u + ' V')}, Anzugstrom ${st(p.ia + ' mA')}, Haltestrom ${st(p.ih + ' mA')}. Der Schaltzustand steht oben rechts im Bild. a) Über welchen Weg fliesst der Strom?` + (B.stromweg(p) !== 'aus' ? ' b) Wie gross ist der Strom?' : ''),
    asks: (p) => {
      const w = B.stromweg(p);
      const opts = ['über S2, Rv ist überbrückt', 'über K1 und Rv', 'Es fliesst kein Strom'];
      const why = [
        'S2 müsste gedrückt sein. Dann wäre Rv überbrückt.',
        'Dafür muss K1 geschlossen und S2 offen sein.',
        'Der Weg über S1 und einen der zwei Zweige ist geschlossen. Also fliesst Strom.',
      ];
      const r = w === 'S2' ? 0 : w === 'Rv' ? 1 : 2;
      const idx = [r, ...[0, 1, 2].filter((i) => i !== r)];
      const a = [wahl('a) Weg', idx.map((i) => opts[i]), ['', ...idx.slice(1).map((i) => (r === 2 && i !== 2 ? 'S1 ist gedrückt oder beide Zweige sind offen. Der Kreis ist unterbrochen.' : why[i]))], p.p1)];
      if (w !== 'aus') return [...a, { k: 'b) I', unit: 'mA', v: w === 'S2' ? p.ia : p.ih }];
      return a;
    },
    tipps: () => ['Zuerst S1: Ist er gedrückt, ist der Kreis offen.', 'Dann: S2 gedrückt? Dann fliesst der Strom über S2 (Rv überbrückt).', 'Sonst: K1 zu? Dann fliesst der Haltestrom über K1 und Rv.'],
    loesung: (p) => {
      const w = B.stromweg(p);
      if (w === 'S2') return [`S1 nicht gedrückt, S2 gedrückt: Der Strom fliesst über S2. Rv ist überbrückt. ${eq(st('I') + ' = I_an = ' + p.ia + ' mA')}`];
      if (w === 'Rv') return [`S1 nicht gedrückt, S2 offen, K1 zu: Der Strom fliesst über K1 und Rv. ${eq(st('I') + ' = I_h = ' + p.ih + ' mA')}`];
      return [p.s1 ? 'S1 ist gedrückt: Der Kreis ist offen. Es fliesst kein Strom, das Relais fällt ab.' : 'S2 offen und K1 offen: Beide Zweige sind unterbrochen. Es fliesst kein Strom.'];
    },
    loesungsbild: (p) => B.selbsthaltung({ ...p, U: `U = ${p.u} V`, zustand: zText(p) }),
    erklaerung: (p) => {
      const w = B.stromweg(p);
      const b = (h?: 'S1' | 'S2' | 'K1', strom = false, e?: string) => () => B.selbsthaltung({ ...p, strom, hervor: h, U: `U = ${p.u} V`, zustand: zText(p), ergebnis: e });
      const s: [string, Bild][] = [
        [gg(`Zustand: ${zText(p)}`, 'Stromweg' + (w !== 'aus' ? ' und Stromstärke' : '')), b()],
        [p.s1 ? 'Zuerst S1 prüfen: S1 ist <b>gedrückt</b>. Der Öffner ist offen, der Kreis ist unterbrochen.' : 'Zuerst S1 prüfen: S1 ist nicht gedrückt. Der Öffner ist zu, Strom kann weiter.', b('S1')],
      ];
      if (!p.s1) s.push([p.s2 ? 'Dann S2: gedrückt. Der linke Zweig ist zu. Er überbrückt K1 und Rv.' : 'Dann S2: nicht gedrückt. Der linke Zweig ist offen.', b('S2')]);
      if (!p.s1 && !p.s2) s.push([p.k1 ? 'Dann K1: Das Relais ist angezogen, K1 ist zu. Der rechte Zweig mit Rv leitet.' : 'Dann K1: Das Relais ist nicht angezogen, K1 ist offen. Auch der rechte Zweig ist offen.', b('K1')]);
      if (w === 'S2') s.push([`Der Strom fliesst über S2 an Rv vorbei. Die Spule liegt allein an U: I = I_an = ${p.ia} mA.`, b(undefined, true, `I = ${p.ia} mA`)]);
      else if (w === 'Rv') s.push([`Der Strom fliesst über K1 und Rv. Rv bremst: I = I_h = ${p.ih} mA.`, b(undefined, true, `I = ${p.ih} mA`)]);
      else s.push(['Kein geschlossener Weg: Es fliesst kein Strom. Die Feder zieht den Anker zurück.', b(undefined, false, 'I = 0')]);
      s.push(['Für den Test: S1 hat Vorrang. Dann S2 (Anzugstrom). Dann K1 mit Rv (Haltestrom).', b(undefined, w !== 'aus')]);
      return E(...s);
    },
  }),

  task({
    id: 're15', karte: 'selbst', stufe: 1, familie: 'begruenden', src: BUCH,
    title: 'Ablauf der Selbsthaltung ordnen',
    gen: () => {
      // zufällige Buchstaben für die Schritte
      const perm = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
      const swaps = [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 3);
      return { perm, swaps, p1: pos() };
    },
    draw: () => B.selbsthaltung({ U: 'U' }),
    text: (p) => `Die Schritte einer Selbsthaltung sind durcheinander:<br>${ABL_TEXT(p.perm)}<br>Welche Reihenfolge stimmt?`,
    asks: (p) => {
      const L = 'ABCDEFG';
      // Buchstabe von Schritt i = L[Stelle von i in perm]
      const bu = (i: number) => L[p.perm.indexOf(i)];
      const folge = (o: number[]) => o.map(bu).join(' – ');
      const richtig = [0, 1, 2, 3, 4, 5, 6];
      const falsch = p.swaps.map((k: number) => {
        const o = [...richtig];
        [o[k - 1], o[k]] = [o[k], o[k - 1]];
        return o;
      });
      return [wahl('Reihenfolge', [folge(richtig), ...falsch.map(folge)], ['', ...p.swaps.map((k: number) => ABL_WHY[k])], p.p1)];
    },
    tipps: () => ['Was muss zuerst passieren, damit das Relais Strom bekommt?', 'K1 kann erst schliessen, wenn die Spule angezogen hat. S2 darf man erst danach loslassen.', 'Ein – anziehen – K1 zu – loslassen – halten – Aus – abfallen.'],
    loesung: (p) => {
      const L = 'ABCDEFG';
      return [`Richtig: ${[0, 1, 2, 3, 4, 5, 6].map((i) => L[p.perm.indexOf(i)]).join(' – ')}`, ABLAUF.map((s, i) => `${i + 1}. ${s}`).join('<br>')];
    },
    erklaerung: () => E(
      [gg('7 Schritte, durcheinander', 'richtige Reihenfolge'), () => B.selbsthaltung({ U: 'U', zustand: 'Ruhelage' })],
      [`1. ${ABLAUF[0]} 2. ${ABLAUF[1]}`, () => B.selbsthaltung({ s2: true, U: 'U', hervor: 'S2', zustand: 'S2 gedrückt' })],
      [`3. ${ABLAUF[2]}`, () => B.selbsthaltung({ s2: true, k1: true, U: 'U', hervor: 'K1', zustand: 'K1 schliesst' })],
      [`4. ${ABLAUF[3]} 5. ${ABLAUF[4]}`, () => B.selbsthaltung({ k1: true, U: 'U', hervor: 'Rv', zustand: 'halten' })],
      [`6. ${ABLAUF[5]} 7. ${ABLAUF[6]}`, () => B.selbsthaltung({ s1: true, U: 'U', hervor: 'S1', zustand: 'S1 gedrückt' })],
      ['Für den Test: Das Relais hält sich selbst über seinen eigenen Kontakt K1. Darum heisst es Selbsthaltung.', () => B.selbsthaltung({ k1: true, U: 'U' })],
    ),
  }),

  task({
    id: 're16', karte: 'selbst', stufe: 2, familie: 'waswaere', src: KREATIV,
    title: 'Was wäre wenn … bei der Selbsthaltung',
    gen: () => ({ fall: pick(['beide', 'ausfall', 'k1'] as const), p1: pos() }),
    draw: (p) => p.fall === 'beide'
      ? B.selbsthaltung({ s1: true, s2: true, k1: false, strom: false, zustand: 'S1 und S2 gedrückt' })
      : p.fall === 'ausfall'
        ? B.selbsthaltung({ k1: false, strom: false, U: 'U kommt zurück', zustand: 'nach Stromausfall' })
        : B.selbsthaltung({ s2: false, k1: false, hervor: 'K1', strom: false, zustand: 'K1 schliesst nie' }),
    text: (p) => p.fall === 'beide'
      ? 'Jemand drückt S1 (Aus) und S2 (Ein) gleichzeitig. Was passiert?'
      : p.fall === 'ausfall'
        ? 'Das Relais hält. Dann fällt die Spannung kurz aus und kommt wieder. Was passiert?'
        : 'Der Kontakt K1 ist defekt und schliesst nie. Was passiert, wenn du S2 drückst und wieder loslässt?',
    asks: (p) => {
      const o = {
        beide: ['Das Relais bleibt aus, Aus hat Vorrang', 'Das Relais zieht an, Ein hat Vorrang', 'Das Relais flattert dauernd ein und aus', 'Die Sicherung brennt durch, es gibt einen Kurzschluss'],
        ausfall: ['Das Relais bleibt aus, bis man S2 wieder drückt', 'Das Relais zieht von selbst wieder an', 'Das Relais zieht an, aber nur mit dem Haltestrom', 'Das Relais lässt sich nicht mehr einschalten'],
        k1: ['Es zieht an und fällt beim Loslassen wieder ab', 'Es zieht an und hält mit dem Haltestrom', 'Es zieht gar nicht an, auch mit gedrücktem S2', 'Es hält, lässt sich aber nicht mehr ausschalten'],
      }[p.fall];
      const w = {
        beide: ['', 'S1 liegt in Reihe vor beiden Zweigen. Ist S1 offen, hilft S2 nichts.', 'Solange S1 gedrückt ist, fliesst gar kein Strom. Es gibt nichts zum Flattern.', 'Es fliesst kein Strom. Ein Kurzschluss braucht einen Weg ohne Widerstand.'],
        ausfall: ['', 'Ohne Spannung fällt das Relais ab und K1 öffnet. Danach ist der Haltezweig offen.', 'K1 ist nach dem Abfallen offen. Über Rv fliesst nichts.', 'Mit S2 lässt es sich ganz normal wieder einschalten.'],
        k1: ['', 'Ohne geschlossenes K1 gibt es keinen Haltezweig.', 'Mit gedrücktem S2 liegt die Spule an U. Sie zieht an.', 'Ohne K1 hält es gar nicht. S1 wird nicht gebraucht.'],
      }[p.fall];
      return [wahl('Folge', o, w, p.p1)];
    },
    tipps: () => ['S1 liegt in Reihe vor allem anderen.', 'Ohne Spannung fällt der Anker ab und K1 öffnet.', 'Die Selbsthaltung braucht den geschlossenen Kontakt K1.'],
    loesung: (p) => [{
      beide: 'S1 ist ein Öffner in Reihe vor beiden Zweigen. Ist er gedrückt, ist der ganze Kreis offen. Aus hat Vorrang. Das ist so gewollt (Sicherheit).',
      ausfall: 'Fällt die Spannung aus, fällt das Relais ab und K1 öffnet. Kommt die Spannung zurück, ist der Haltezweig offen. Die Maschine bleibt aus, bis jemand S2 drückt. Das schützt vor einem gefährlichen Wiederanlauf.',
      k1: 'Mit gedrücktem S2 zieht das Relais an. Lässt du S2 los, fehlt der Haltezweig über K1. Das Relais fällt ab. Es läuft nur, solange S2 gedrückt ist (Tippbetrieb).',
    }[p.fall]],
    erklaerung: (p) => {
      if (p.fall === 'beide') return E(
        [gg('S1 und S2 gleichzeitig gedrückt', 'Verhalten des Relais'), () => B.selbsthaltung({ s1: true, s2: true, strom: false, zustand: 'S1 und S2 gedrückt' })],
        ['S2 schliesst den linken Zweig. Aber der Strom muss zuerst durch S1.', () => B.selbsthaltung({ s1: true, s2: true, strom: false, hervor: 'S2', zustand: 'S1 und S2 gedrückt' })],
        ['S1 ist ein Öffner. Gedrückt ist er offen. Der Kreis ist unterbrochen.', () => B.selbsthaltung({ s1: true, s2: true, strom: false, hervor: 'S1', zustand: 'S1 und S2 gedrückt' })],
        ['Für den Test: Aus hat Vorrang. Darum liegt der Aus-Taster in Reihe vor allem.', () => B.selbsthaltung({ s1: true, s2: true, strom: false })],
      );
      if (p.fall === 'ausfall') return E(
        [gg('Relais hält, Spannung fällt kurz aus', 'Verhalten danach'), () => B.selbsthaltung({ k1: true, U: 'U', zustand: 'hält' })],
        ['Vorher: Das Relais hält über K1 und Rv.', () => B.selbsthaltung({ k1: true, U: 'U', hervor: 'K1', zustand: 'hält' })],
        ['Spannung weg: Kein Strom, kein Magnetfeld. Die Feder zieht den Anker zurück. K1 öffnet.', () => B.selbsthaltung({ k1: false, strom: false, hervor: 'K1', zustand: 'Stromausfall' })],
        ['Spannung zurück: S2 ist offen, K1 ist offen. Kein Weg zur Spule. Das Relais bleibt aus.', () => B.selbsthaltung({ k1: false, U: 'U kommt zurück', zustand: 'bleibt aus' })],
        ['Für den Test: Eine Selbsthaltung läuft nach einem Stromausfall nicht von allein wieder an. Das schützt Menschen an der Maschine.', () => B.selbsthaltung({ U: 'U' })],
      );
      return E(
        [gg('K1 defekt, schliesst nie', 'Verhalten beim Drücken und Loslassen von S2'), () => B.selbsthaltung({ hervor: 'K1', zustand: 'K1 schliesst nie' })],
        ['S2 gedrückt: Die Spule liegt an U und zieht an.', () => B.selbsthaltung({ s2: true, hervor: 'S2', zustand: 'S2 gedrückt' })],
        ['Normal würde jetzt K1 schliessen. Hier bleibt K1 offen.', () => B.selbsthaltung({ s2: true, hervor: 'K1', zustand: 'K1 bleibt offen' })],
        ['S2 los: Kein Weg mehr zur Spule. Das Relais fällt ab.', () => B.selbsthaltung({ strom: false, hervor: 'K1', zustand: 'fällt ab' })],
        ['Für den Test: Ohne K1 keine Selbsthaltung. Das Relais läuft nur, solange S2 gedrückt ist (Tippbetrieb).', () => B.selbsthaltung({})],
      );
    },
  }),

  task({
    id: 're17', karte: 'selbst', stufe: 2, familie: 'begruenden', src: KREATIV,
    title: 'Sicherheit: Warum ist «Aus» ein Öffner?',
    gen: () => ({ p1: pos(), p2: pos() }),
    draw: () => B.selbsthaltung({ k1: true, U: 'U', hervor: 'S1', zustand: 'hält' }),
    text: () => 'In Maschinen ist der Aus-Taster (auch Not-Halt) immer ein Öffner in Reihe. a) Was passiert, wenn die Leitung zum Aus-Taster bricht? b) Warum nimmt man für Maschinen eine Selbsthaltung und keinen einfachen Schalter, der einrastet?',
    asks: (p) => [
      wahl('a) Drahtbruch', [
        'Das Relais fällt ab, die Maschine geht sicher aus',
        'Nichts, die Maschine läuft weiter wie vorher',
        'Die Maschine läuft weiter, lässt sich aber nicht mehr ausschalten',
        'Das Relais zieht mit dem Anzugstrom an und wird warm',
      ], [
        '',
        'Der Bruch unterbricht den Kreis wie ein gedrückter Aus-Taster.',
        'Das passiert bei einem Aus-Taster als Schliesser parallel. Darum nimmt man das nicht.',
        'Ein Bruch unterbricht den Kreis. Es fliesst gar kein Strom mehr.',
      ], p.p1),
      wahl('b) Selbsthaltung', [
        'Nach einem Stromausfall läuft die Maschine nicht von allein wieder an',
        'Eine Selbsthaltung braucht weniger Kabel als ein Schalter',
        'Mit einer Selbsthaltung läuft der Motor schneller an',
        'Ein Schalter, der einrastet, kann man nicht ausschalten',
      ], [
        '',
        'Eine Selbsthaltung braucht sogar mehr Teile. Es geht um Sicherheit.',
        'Die Drehzahl hängt nicht von der Steuerung ab.',
        'Einen Schalter kann man ausschalten. Aber nach einem Stromausfall bleibt er eingeschaltet.',
      ], p.p2),
    ],
    tipps: () => ['Ein Drahtbruch wirkt wie ein offener Kontakt.', 'Ein Öffner in Reihe: offen = aus.', 'Ein eingerasteter Schalter bleibt nach dem Stromausfall «Ein».'],
    loesung: () => ['a) Ein Drahtbruch wirkt wie ein gedrückter Aus-Taster. Der Kreis ist offen, das Relais fällt ab. Die Maschine geht in den sicheren Zustand (Drahtbruchsicherheit).', 'b) Bei einem Stromausfall fällt das Relais ab. Kommt der Strom zurück, bleibt die Maschine aus, bis jemand bewusst «Ein» drückt. Ein eingerasteter Schalter würde die Maschine sofort wieder starten.'],
    erklaerung: () => E(
      [gg('Aus-Taster als Öffner in Reihe', 'Folge eines Drahtbruchs, Grund für Selbsthaltung'), () => B.selbsthaltung({ k1: true, U: 'U', hervor: 'S1', zustand: 'hält' })],
      ['Das Relais hält. Der Strom fliesst über S1, K1, Rv und die Spule.', () => B.selbsthaltung({ k1: true, U: 'U', zustand: 'hält' })],
      ['Ein Draht bei S1 bricht. Das wirkt wie ein gedrückter Aus-Taster: Der Kreis ist offen.', () => B.selbsthaltung({ s1: true, k1: true, strom: false, U: 'U', hervor: 'S1', zustand: 'Drahtbruch' })],
      ['Das Relais fällt ab. Die Maschine geht aus. Ein Fehler führt also zum <b>sicheren</b> Zustand.', () => B.selbsthaltung({ s1: true, U: 'U', zustand: 'aus' })],
      ['b) Stromausfall: Das Relais fällt ab, K1 öffnet. Kommt der Strom zurück, bleibt alles aus.', () => B.selbsthaltung({ U: 'U kommt zurück', zustand: 'bleibt aus' })],
      ['Für den Test: Aus = Öffner in Reihe (Drahtbruch → aus). Selbsthaltung = kein Wiederanlauf von allein.', () => B.selbsthaltung({ U: 'U' })],
    ),
  }),

  task({
    id: 're18', karte: 'selbst', stufe: 3, familie: 'kette', src: KREATIV,
    title: 'Prüfungsaufgabe: Ströme und Spannungen der Selbsthaltung',
    gen: () => {
      const r = pick([{ u: 24, Rs: 600, Rv: 270 }, { u: 24, Rs: 480, Rv: 330 }, { u: 12, Rs: 150, Rv: 82 }, { u: 48, Rs: 1600, Rv: 560 }, { u: 24, Rs: 800, Rv: 390 }]);
      return r;
    },
    draw: (p) => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, Rv: ohm(p.Rv), I: 'I_h = ?', Usp: 'U_Sp = ?', Urv: 'U_v = ?', zustand: `R_Sp = ${ohm(p.Rs)}` }),
    text: (p) => `Selbsthaltung an ${ug('U = ' + p.u + ' V')}. Die Spule hat ${'R_Sp = ' + ohm(p.Rs)}, der Sparwiderstand ${'Rv = ' + ohm(p.Rv)}. Berechne a) den Strom I_an beim Drücken von S2, b) den Haltestrom I_h nach dem Loslassen, c) die Spannung U_Sp an der Spule und d) die Spannung U_v an Rv beim Halten.`,
    asks: (p) => {
      const Ih = (p.u * 1000) / (p.Rs + p.Rv);
      return [
        { k: 'a) I_an', unit: 'mA', v: (p.u * 1000) / p.Rs },
        { k: 'b) I_h', unit: 'mA', v: Ih },
        { k: 'c) U_Sp', unit: 'V', v: (p.Rs * Ih) / 1000 },
        { k: 'd) U_v', unit: 'V', v: (p.Rv * Ih) / 1000 },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: (p.u * 1000) / p.Rv, msg: 'Nur Rv genommen. Beim Halten liegen Spule und Rv in Reihe: R_ges = R_Sp + Rv.' },
      { ask: 2, v: p.u, msg: 'Die ganze Spannung liegt nur beim Anziehen an der Spule. Beim Halten teilt sie sich auf Spule und Rv auf.' },
    ],
    tipps: () => ['a) Beim Anziehen ist Rv überbrückt: I_an = U : R_Sp.', 'b) Beim Halten: I_h = U : (R_Sp + Rv).', 'c) und d): U = R · I für jedes Bauteil. Kontrolle: U_Sp + U_v = U.'],
    loesung: (p) => {
      const Ia = (p.u * 1000) / p.Rs, Rg = p.Rs + p.Rv, Ih = (p.u * 1000) / Rg;
      return [
        `a) ${eq(st('I_an') + ' = ' + ug('U') + ' : R_Sp = ' + p.u + ' V : ' + ohm(p.Rs) + ' = ' + st(mA(Ia)))}`,
        `b) ${eq('R_ges = R_Sp + Rv = ' + ohm(Rg))}, ${eq(st('I_h') + ' = ' + ug('U') + ' : R_ges = ' + p.u + ' V : ' + ohm(Rg) + ' = ' + st(mA(Ih)))}`,
        `c) ${eq(ut('U_Sp') + ' = R_Sp · ' + st('I_h') + ' = ' + ohm(p.Rs) + ' · ' + fmt(Ih / 1000, 4) + ' A = ' + ut(fmt((p.Rs * Ih) / 1000) + ' V'))}`,
        `d) ${eq(ut('U_v') + ' = Rv · ' + st('I_h') + ' = ' + ohm(p.Rv) + ' · ' + fmt(Ih / 1000, 4) + ' A = ' + ut(fmt((p.Rv * Ih) / 1000) + ' V'))}`,
      ];
    },
    erklaerung: (p) => {
      const Ia = (p.u * 1000) / p.Rs, Rg = p.Rs + p.Rv, Ih = (p.u * 1000) / Rg, Us = (p.Rs * Ih) / 1000, Uv = (p.Rv * Ih) / 1000;
      const ha = (o: { e?: string; i?: string; us?: string; uv?: string; h?: 'Rv' | 'Spule' } = {}) => () => B.selbsthaltung({ k1: true, U: `U = ${p.u} V`, Rv: ohm(p.Rv), I: o.i ?? 'I_h = ?', Usp: o.us ?? 'U_Sp = ?', Urv: o.uv ?? 'U_v = ?', hervor: o.h, zustand: 'halten', ergebnis: o.e });
      return E(
        [gg(`U = ${p.u} V, R_Sp = ${ohm(p.Rs)}, Rv = ${ohm(p.Rv)}`, 'I_an, I_h, U_Sp, U_v'), ha()],
        [`a) Anziehen: S2 gedrückt, Rv überbrückt. I_an = U : R_Sp = ${p.u} V : ${ohm(p.Rs)} = ${mA(Ia)}`, () => B.selbsthaltung({ s2: true, U: `U = ${p.u} V`, Rv: ohm(p.Rv), I: `I_an = ${mA(Ia)}`, hervor: 'Spule', zustand: 'S2 gedrückt', ergebnis: `I_an = ${mA(Ia)}` })],
        [`b) Halten: Spule und Rv in Reihe. R_ges = ${ohm(p.Rs)} + ${ohm(p.Rv)} = ${ohm(Rg)}`, ha({ e: `R_ges = ${ohm(Rg)}`, h: 'Rv' })],
        [`I_h = U : R_ges = ${p.u} V : ${ohm(Rg)} = ${mA(Ih)}`, ha({ e: `I_h = ${mA(Ih)}`, i: `I_h = ${mA(Ih)}` })],
        [`c) U_Sp = R_Sp · I_h = ${ohm(p.Rs)} · ${fmt(Ih / 1000, 4)} A = ${fmt(Us)} V`, ha({ e: `U_Sp = ${fmt(Us)} V`, i: `I_h = ${mA(Ih)}`, us: `${fmt(Us)} V`, h: 'Spule' })],
        [`d) U_v = Rv · I_h = ${ohm(p.Rv)} · ${fmt(Ih / 1000, 4)} A = ${fmt(Uv)} V`, ha({ e: `U_v = ${fmt(Uv)} V`, i: `I_h = ${mA(Ih)}`, us: `${fmt(Us)} V`, uv: `${fmt(Uv)} V`, h: 'Rv' })],
        [`Kontrolle (Maschenregel): ${fmt(Us)} V + ${fmt(Uv)} V = ${fmt(Us + Uv)} V = U. Stimmt.`, ha({ e: `${fmt(Us)} V + ${fmt(Uv)} V = ${p.u} V`, i: `I_h = ${mA(Ih)}`, us: `${fmt(Us)} V`, uv: `${fmt(Uv)} V` })],
      );
    },
  }),
];

// Ablauf der Selbsthaltung (richtige Reihenfolge)
const ABLAUF = [
  'S2 (Ein) drücken.',
  'Die Spule bekommt den Anzugstrom und zieht an.',
  'Der Kontakt K1 schliesst.',
  'S2 loslassen.',
  'Der Haltestrom fliesst über K1 und Rv. Das Relais hält.',
  'S1 (Aus) drücken.',
  'Der Kreis ist offen. Das Relais fällt ab, K1 öffnet.',
];
/** Erklärung, warum der Tausch von Schritt k−1 und k falsch ist. */
const ABL_WHY: Record<number, string> = {
  1: 'Die Spule kann erst anziehen, wenn S2 gedrückt ist.',
  2: 'K1 schliesst erst, wenn die Spule angezogen hat. Der Anker bewegt den Kontakt.',
  3: 'Lässt du S2 los, bevor K1 zu ist, fällt das Relais wieder ab.',
  4: 'Der Haltestrom über K1 und Rv fliesst erst, wenn S2 losgelassen ist. Vorher ist Rv überbrückt.',
  5: 'Das Relais hält schon vor dem Drücken von S1. S1 schaltet es aus.',
  6: 'Das Relais fällt erst ab, wenn S1 gedrückt ist.',
};
function ABL_TEXT(perm: number[]): string {
  return 'ABCDEFG'.split('').map((b, i) => `${b}: ${ABLAUF[perm[i]]}`).join('<br>');
}

/** Schaltzustand als kurzer Text. */
function zText(p: { s1?: boolean; s2?: boolean; k1?: boolean }): string {
  const g = [p.s1 && 'S1', p.s2 && 'S2'].filter(Boolean).join(' und ') || 'keiner';
  return `gedrückt: ${g} · K1 ${p.k1 ? 'zu' : 'offen'}`;
}
