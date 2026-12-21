// Lernkarte «Leitung bemessen» (Niveau-Check N13, 21.12.2026).
// Aufgabenlogik nach Arbeitsbuch Physik 130/19–20 (Mindestquerschnitt aus zulässigem Spannungsfall) und 133/22
// (Leistungsverlust in % → Querschnitt). Eigene Werte und Situationen.
// Formeln und Formelzeichen nach Tabellenbuch Metall (S. 53–54: R = ρ · l : A, U_a = 2 · I · R_Ltg, U_v = U − U_a).
// ρ steht nie im Text: Elias holt ρ_20 aus dem TB, Tabelle «Stoffwerte von festen Stoffen» (Ausgabe 2022 S. 124:
// Kupfer 0,0179, Aluminium 0,028 Ω · mm²/m). Normquerschnitte aus der TB-Tabelle «Leitungsschutzsicherungen und
// Leitungsquerschnitte» (Ausgabe 2022 S. 465): 1,5 – 2,5 – 4 – 6 – 10 – 16 mm².
// Das Arbeitsbuch schreibt «Spannungsfall ΔU», das Tabellenbuch «Spannungsabfall U_a». Gerechnet wird nach TB.
import { task, type Task } from '../../../core/types';
import { eq, f as te, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { leitung } from './bilder';

const AP = 'nach Arbeitsbuch Physik ';
/** ρ_20 in Ω · mm²/m nach Tabellenbuch Metall, Stoffwerte von festen Stoffen. */
export const RHO_TB = { Cu: 0.0179, Al: 0.028 } as const;
type Mat = keyof typeof RHO_TB;
const NAME: Record<Mat, string> = { Cu: 'Kupfer', Al: 'Aluminium' };
/** Normquerschnitte in mm² (TB, Leitungsschutzsicherungen und Leitungsquerschnitte). */
export const NQ = [1.5, 2.5, 4, 6, 10, 16];
const TB_RHO = 'ρ_20 steht im Tabellenbuch, Tabelle «Stoffwerte von festen Stoffen», Spalte «Spezif. Widerstand» (Ausgabe 2022: S. 124).';
const TB_NQ = 'Normquerschnitte: Tabellenbuch, Tabelle «Leitungsschutzsicherungen und Leitungsquerschnitte»: 1,5 – 2,5 – 4 – 6 – 10 – 16 mm².';

const rhoT = (mat: Mat) => fmt(RHO_TB[mat], 4);
/** Mindestquerschnitt A = 2 · l · ρ · I : U_a in mm². */
export const aMin = (L: number, I: number, Ua: number, mat: Mat = 'Cu') => (2 * L * RHO_TB[mat] * I) / Ua;
/** Kleinster Normquerschnitt, der mindestens A hat. */
export const norm = (A: number) => NQ.find((q) => q >= A - 1e-9) ?? NaN;
/** A liegt deutlich zwischen zwei Normwerten (sonst ist Auf- oder Abrunden unklar). */
const gutA = (A: number) => {
  if (!(A >= 0.9 && A <= 15.5)) return false;
  const i = NQ.indexOf(norm(A));
  return A / NQ[i] <= 0.96 && (i === 0 || A / NQ[i - 1] >= 1.04);
};
const mm2 = (A: number) => `${fmt(A)} mm²`;

/** Auswahl Normquerschnitt: richtig = kleinster passender, dazu der nächstkleinere und zwei grössere bzw. Nachbarn. */
function nqWahl(k: string, o: number[], A: number) {
  const i = NQ.indexOf(norm(A));
  const andere = [i - 1, i + 1, i + 2, i - 2, i + 3, i - 3].filter((j) => j >= 0 && j < NQ.length).slice(0, 3);
  return W(k, o, mm2(NQ[i]), andere.map((j) => [mm2(NQ[j]), j < i
    ? `${mm2(NQ[j])} ist kleiner als A_min = ${fmt(A, 2)} mm². Dann wird der Spannungsabfall grösser als erlaubt. Immer auf den nächsten Normwert aufrunden.`
    : `${mm2(NQ[j])} geht auch, ist aber nicht der kleinste passende Normquerschnitt. Er ist teurer und schwerer als nötig.`] as [string, string]));
}

// ---------- lq1: Mindestquerschnitt aus dem zulässigen Spannungsabfall ----------
type P1 = { L: number; I: number; U: number; Ua: number; last: string; o: number[] };
/** Verbraucher mit unbestimmtem Artikel. */
const VERBRAUCHER: [string, string][] = [['Eine', 'Pumpe'], ['Ein', 'Lüfter'], ['Ein', 'Motor'], ['Eine', 'Heizung'], ['Eine', 'Leuchte']];
const artikel = (wer: string) => (VERBRAUCHER.find((v) => v[1] === wer) ?? ART2.find((v) => v[1] === wer) ?? ['Ein'])[0];
const LQ1: Task = task({
  id: 'lq1', karte: 'leitung', stufe: 2, familie: 'rechnen', title: 'Welcher Querschnitt reicht für die Zuleitung?', src: `${AP}130/19–20 (eigene Werte); Formeln: Tabellenbuch Metall, S. 53–54`,
  gen: erst<P1>({ L: 12, I: 8, U: 24, Ua: 1.2, last: 'Pumpe', o: ord(4)[0] }, () => {
    for (;;) {
      const U = pick([12, 24, 24, 230]);
      const Ua = (U * pick([2, 3, 5])) / 100;
      const p = { L: pick([5, 8, 10, 12, 15, 20, 25, 30, 40]), I: pick([3, 4, 5, 6, 8, 10, 12, 16]), U, Ua, last: pick(VERBRAUCHER)[1], o: ord(4)[0] };
      if (gutA(aMin(p.L, p.I, p.Ua))) return p;
    }
  }),
  draw: (p) => leitung({ l: `${p.L} m`, A: '?', I: `I = ${p.I} A`, last: p.last, quelle: `${p.U} V` }),
  text: (p) => `${artikel(p.last)} ${p.last} wird über eine zweiadrige Kupferleitung an ${l('U = ' + p.U + ' V')} angeschlossen. Die Leitung ist ${l('l = ' + p.L + ' m')} lang (einfache Länge), es fliessen ${m('I = ' + p.I + ' A')}. In Hin- und Rückleitung zusammen dürfen höchstens ${te('U_a = ' + fmt(p.Ua, 2) + ' V')} verloren gehen. Den spezifischen Widerstand holst du aus dem Tabellenbuch. a) Wie gross darf R_Ltg eines Leiters höchstens sein? b) Mindestquerschnitt A? c) Welchen Normquerschnitt wählst du?`,
  asks: (p) => {
    const A = aMin(p.L, p.I, p.Ua);
    return [
      { k: 'a) R_Ltg', unit: 'Ω', v: p.Ua / (2 * p.I), d: 4 },
      { k: 'b) A_min', unit: 'mm²', v: A, d: 2 },
      nqWahl('c) Normquerschnitt', p.o, A),
    ];
  },
  fehler: (p) => {
    const A = aMin(p.L, p.I, p.Ua);
    return [
      { ask: 0, v: p.Ua / p.I, msg: 'U_a gilt für beide Leiter zusammen. Ein Leiter: R_Ltg = U_a : (2 · I).' },
      { ask: 1, v: A / 2, msg: 'Der Strom fliesst hin und zurück: Die Drahtlänge ist 2 · l.' },
      { ask: 1, v: aMin(p.L, p.I, p.Ua, 'Al'), msg: 'Das ist ρ von Aluminium. Die Leitung ist aus Kupfer.' },
      { ask: 1, v: (2 * p.L * RHO_TB.Cu * p.I) / p.U, msg: 'Nicht durch die ganze Spannung U teilen, sondern durch den erlaubten Spannungsabfall U_a.' },
    ];
  },
  tipps: () => [
    'Zuerst skizzieren: Quelle, Hinleiter, Verbraucher, Rückleiter. Beide Leiter zusammen nehmen U_a auf.',
    `U_a = 2 · I · R_Ltg und R_Ltg = ρ · l : A. ${TB_RHO}`,
    `Zusammen: A = 2 · l · ρ · I : U_a. Dann auf den nächsten Normquerschnitt aufrunden. ${TB_NQ}`,
  ],
  loesung: (p) => {
    const A = aMin(p.L, p.I, p.Ua), R = p.Ua / (2 * p.I);
    return [
      `<b>Gegeben:</b> l = ${p.L} m, I = ${p.I} A, U_a ≤ ${fmt(p.Ua, 2)} V, Kupfer: ρ_20 = ${rhoT('Cu')} Ω · mm²/m (Tabellenbuch). <b>Gesucht:</b> R_Ltg, A_min, Normquerschnitt.`,
      `a) ${eq(`R_Ltg = U_a : (2 · ${m('I')}) = ${fmt(p.Ua, 2)} V : (2 · ${p.I} A) = ${fmt(R, 4)} Ω`)}`,
      `b) ${eq(`A = ρ · ${l('l')} : R_Ltg = ${rhoT('Cu')} Ω · mm²/m · ${p.L} m : ${fmt(R, 4)} Ω = ${fmt(A, 2)} mm²`)}. In einem Schritt: ${eq('A = 2 · l · ρ · I : U_a')}`,
      `c) Aufrunden: <b>${mm2(norm(A))}</b>. Mit dem kleineren Normwert wäre der Spannungsabfall zu gross.`,
      `Kontrolle mit ${mm2(norm(A))}: ${eq(`U_a = 2 · ${p.I} A · ${rhoT('Cu')} Ω · mm²/m · ${p.L} m : ${fmt(norm(A))} mm² = ${fmt((2 * p.I * RHO_TB.Cu * p.L) / norm(A), 2)} V`)} ≤ ${fmt(p.Ua, 2)} V.`,
    ];
  },
});

// ---------- lq2: umgekehrt, wie lang darf die Leitung sein? (ohne Bild) ----------
type P2 = { mat: Mat; A: number; U: number; I: number; pr: number; last: string };
const ART2: [string, string][] = [['Ein', 'Heizlüfter'], ['Eine', 'Kreissäge'], ['Ein', 'Kompressor'], ['Ein', 'Ventilblock'], ['Ein', 'Förderband'], ['Eine', 'Hydraulikpumpe'], ['Ein', 'Baustromverteiler'], ['Eine', 'Unterverteilung']];
const LQ2: Task = task({
  id: 'lq2', karte: 'leitung', stufe: 2, familie: 'umgekehrt', title: 'Wie lang darf die Leitung höchstens sein?', src: `${AP}130/19–20 (umgekehrt, eigene Werte)`,
  gen: erst<P2>({ mat: 'Cu', A: 1.5, U: 230, I: 10, pr: 3, last: 'Heizlüfter' }, () => {
    const mat: Mat = pick(['Cu', 'Cu', 'Al']);
    if (mat === 'Al') return { mat, A: pick([10, 16]), U: 230, I: pick([20, 25, 32]), pr: pick([2, 3]), last: pick(['Baustromverteiler', 'Unterverteilung']) };
    const U = pick([24, 230]);
    return U === 24
      ? { mat, A: pick([1.5, 2.5, 4]), U, I: pick([3, 4, 5, 6, 8]), pr: pick([3, 5]), last: pick(['Ventilblock', 'Förderband', 'Hydraulikpumpe']) }
      : { mat, A: pick([1.5, 2.5, 4]), U, I: pick([6, 10, 13, 16]), pr: pick([2, 3, 4]), last: pick(['Heizlüfter', 'Kreissäge', 'Kompressor']) };
  }),
  text: (p) => `${artikel(p.last)} ${p.last} an ${l('U = ' + p.U + ' V')} braucht ${m('I = ' + p.I + ' A')}. Die Zuleitung ist aus ${NAME[p.mat]} und hat den Querschnitt A = ${mm2(p.A)}. In Hin- und Rückleitung zusammen dürfen höchstens ${p.pr} % der Spannung verloren gehen. Zeichne zuerst eine Skizze mit Quelle, Hinleiter, Verbraucher und Rückleiter und trage alle Werte ein. ρ holst du aus dem Tabellenbuch. a) Erlaubter Spannungsabfall U_a? b) Grösster Widerstand R_Ltg eines Leiters? c) Wie lang darf die Leitung (einfache Länge) höchstens sein?`,
  asks: (p) => {
    const Ua = (p.pr / 100) * p.U, R = Ua / (2 * p.I);
    return [
      { k: 'a) U_a', unit: 'V', v: Ua, d: 2 },
      { k: 'b) R_Ltg', unit: 'Ω', v: R, d: 4 },
      { k: 'c) l_max', unit: 'm', v: (R * p.A) / RHO_TB[p.mat], d: 1 },
    ];
  },
  fehler: (p) => {
    const Ua = (p.pr / 100) * p.U, R = Ua / (2 * p.I), L = (R * p.A) / RHO_TB[p.mat];
    const ander: Mat = p.mat === 'Cu' ? 'Al' : 'Cu';
    return [
      { ask: 1, v: Ua / p.I, msg: 'U_a verteilt sich auf zwei Leiter. Ein Leiter: R_Ltg = U_a : (2 · I).' },
      { ask: 2, v: 2 * L, msg: 'Das wäre die ganze Drahtlänge (hin und zurück). Gefragt ist die einfache Länge l.' },
      { ask: 2, v: (R * p.A) / RHO_TB[ander], msg: `Das ist ρ von ${NAME[ander]}. Die Leitung ist aus ${NAME[p.mat]}.` },
      { ask: 2, v: (R * RHO_TB[p.mat]) / p.A, msg: 'Falsch umgestellt. Aus R_Ltg = ρ · l : A folgt l = R_Ltg · A : ρ.' },
    ];
  },
  tipps: (p) => [
    'Skizze: Der Strom fliesst durch Hinleiter und Rückleiter. Beide liegen in Reihe mit dem Verbraucher.',
    `U_a = ${p.pr} % von U. Dann R_Ltg = U_a : (2 · I). ${TB_RHO}`,
    'R_Ltg = ρ · l : A nach l umstellen: l = R_Ltg · A : ρ.',
  ],
  loesung: (p) => {
    const Ua = (p.pr / 100) * p.U, R = Ua / (2 * p.I), L = (R * p.A) / RHO_TB[p.mat];
    return [
      `<b>Gegeben:</b> U = ${p.U} V, I = ${p.I} A, A = ${mm2(p.A)}, ${NAME[p.mat]}: ρ_20 = ${rhoT(p.mat)} Ω · mm²/m (Tabellenbuch), U_a ≤ ${p.pr} % von U. <b>Gesucht:</b> U_a, R_Ltg, l_max.`,
      `a) ${eq(`U_a = ${fmt(p.pr / 100, 2)} · ${p.U} V = ${fmt(Ua, 2)} V`)}`,
      `b) ${eq(`R_Ltg = U_a : (2 · ${m('I')}) = ${fmt(Ua, 2)} V : (2 · ${p.I} A) = ${fmt(R, 4)} Ω`)}`,
      `c) ${eq(`${l('l')} = R_Ltg · A : ρ = ${fmt(R, 4)} Ω · ${fmt(p.A)} mm² : ${rhoT(p.mat)} Ω · mm²/m = ${l(fmt(L, 1) + ' m')}`)}`,
      'Ist die Leitung länger, braucht es den nächsten grösseren Normquerschnitt.',
    ];
  },
  loesungsbild: (p) => {
    const Ua = (p.pr / 100) * p.U, L = (Ua / (2 * p.I) * p.A) / RHO_TB[p.mat];
    return leitung({ l: `${fmt(L, 1)} m`, A: mm2(p.A), I: `I = ${p.I} A`, last: p.last.length > 10 ? 'Gerät' : p.last, quelle: `${p.U} V` });
  },
});

// ---------- lq3: Fehler finden in einer Querschnitts-Rechnung ----------
type P3 = { k: 0 | 1 | 2; mat: Mat; L: number; I: number; Ua: number; o: number[][] };
const FEHLER3 = [
  'Sie hat nur mit einem Leiter gerechnet (Faktor 2 fehlt).',
  'Sie hat auf den kleineren Normquerschnitt abgerundet.',
  'Sie hat den spezifischen Widerstand von Kupfer genommen.',
  'Sie hat U_a mit I multipliziert statt durch I geteilt.',
];
const lena = (p: P3) => {
  const rho = p.k === 2 ? RHO_TB.Cu : RHO_TB[p.mat];
  const A = (p.k === 0 ? 1 : 2) * p.L * rho * p.I / p.Ua;
  const wahl = p.k === 1 ? NQ[NQ.indexOf(norm(A)) - 1] : norm(A);
  return { rho, A, wahl, faktor: p.k === 0 ? '' : '2 · ' };
};
const LQ3: Task = task({
  id: 'lq3', karte: 'leitung', stufe: 2, familie: 'fehler', title: 'Lenas Leitung ist zu dünn', src: `${AP}130/19–20 (Fehler finden, eigene Werte)`,
  gen: () => {
    for (;;) {
      const k = pick([0, 1, 2] as const);
      const mat: Mat = k === 2 ? 'Al' : pick(['Cu', 'Al']);
      const p: P3 = { k, mat, L: pick([10, 15, 20, 25, 30, 40, 50]), I: pick([6, 8, 10, 13, 16, 20]), Ua: pick([1.2, 2, 3, 4.6, 6.9]), o: ord(4, 4) };
      const A = aMin(p.L, p.I, p.Ua, mat), le = lena(p);
      if (gutA(A) && NQ.indexOf(norm(A)) > 0 && gutA(le.A) && le.wahl < norm(A)) return p;
    }
  },
  text: (p) => {
    const le = lena(p);
    return `Eine Leitung aus ${NAME[p.mat]} ist ${l('l = ' + p.L + ' m')} lang (einfach). Es fliessen ${m('I = ' + p.I + ' A')}, der Spannungsabfall in Hin- und Rückleitung darf höchstens ${te('U_a = ' + fmt(p.Ua, 1) + ' V')} sein. Lena rechnet:<br>`
      + `${eq(`A = ${le.faktor}l · ρ · I : U_a = ${le.faktor}${p.L} m · ${rhoT(p.k === 2 ? 'Cu' : p.mat)} Ω · mm²/m · ${p.I} A : ${fmt(p.Ua, 1)} V = ${fmt(le.A, 2)} mm²`)}<br>`
      + `Sie wählt ${mm2(le.wahl)}. Mit dem Tabellenbuch prüfst du ihre Rechnung. a) Was hat Lena falsch gemacht? b) Wie gross ist der Mindestquerschnitt richtig? c) Welchen Normquerschnitt muss sie wählen?`;
  },
  asks: (p) => {
    const A = aMin(p.L, p.I, p.Ua, p.mat);
    return [
      W('a) Fehler', p.o[0], FEHLER3[p.k], [0, 1, 2, 3].filter((i) => i !== p.k).map((i): [string, string] => [FEHLER3[i], [
        'Lena hat 2 · l eingesetzt. Der Faktor 2 stimmt.',
        `Lenas Wahl ist der nächste Normwert über ihrem Ergebnis ${fmt(lena(p).A, 2)} mm². Das Runden stimmt.`,
        `Lena hat ρ = ${rhoT(p.mat)} Ω · mm²/m für ${NAME[p.mat]} genommen. Das stimmt.`,
        'Lena hat I im Zähler und U_a im Nenner. Das ist richtig.',
      ][i]])),
      { k: 'b) A_min', unit: 'mm²', v: A, d: 2 },
      nqWahl('c) Normquerschnitt', p.o[1], A),
    ];
  },
  fehler: (p) => [{ ask: 1, v: lena(p).A, msg: 'Das ist Lenas Ergebnis. Suche zuerst ihren Fehler.' }],
  tipps: (p) => [
    'Prüfe jeden Teil: Formel, Faktor 2, ρ, Einheiten, Runden.',
    `Richtige Formel: A = 2 · l · ρ · I : U_a. ${TB_RHO}`,
    `Normquerschnitt immer aufrunden. ${p.k === 2 ? 'Welcher Werkstoff ist die Leitung?' : TB_NQ}`,
  ],
  loesung: (p) => {
    const A = aMin(p.L, p.I, p.Ua, p.mat);
    return [
      `Formel ohne Zahlen: ${eq('A = 2 · l · ρ · I : U_a')}`,
      `a) ${FEHLER3[p.k]} ${['Der Strom fliesst hin und zurück: Drahtlänge 2 · l.', 'Ein kleinerer Querschnitt gibt einen zu grossen Spannungsabfall.', `Die Leitung ist aus ${NAME[p.mat]}: ρ_20 = ${rhoT(p.mat)} Ω · mm²/m (Tabellenbuch).`][p.k]}`,
      `b) ${eq(`A = 2 · ${p.L} m · ${rhoT(p.mat)} Ω · mm²/m · ${p.I} A : ${fmt(p.Ua, 1)} V = ${fmt(A, 2)} mm²`)}`,
      `c) Aufrunden: <b>${mm2(norm(A))}</b> statt ${mm2(lena(p).wahl)}.`,
    ];
  },
});

// ---------- lq4: Leistungsverlust in % → Querschnitt (rot, ohne Bild, überflüssige Angabe) ----------
type P4 = { L: number; I: number; pr: number; zu: number; o: number[][] };
const UEBERFLUSS = ['Die Maschine läuft pro Tag 6 Stunden.', 'Die Leitung ist grau isoliert.', 'Die Leitung wiegt 0,25 kg pro Meter.'];
const UEBER_KURZ = ['die Laufzeit pro Tag', 'die Farbe der Isolation', 'die Masse pro Meter'];
const LQ4: Task = task({
  id: 'lq4', karte: 'leitung', stufe: 3, familie: 'kette', knobel: true, title: 'Höchstens 1 % Verlust in der Zuleitung', src: `${AP}133/22 (eigene Werte)`,
  gen: erst<P4>({ L: 20, I: 16, pr: 1, zu: 0, o: ord(4, 4) }, () => {
    for (;;) {
      const p = { L: pick([10, 15, 20, 25, 30, 40, 50]), I: pick([10, 13, 16, 20, 25, 32]), pr: pick([0.5, 1, 1.5, 2]), zu: pick([0, 1, 2]), o: ord(4, 4) };
      if (gutA(aMin(p.L, p.I, (p.pr / 100) * 230))) return p;
    }
  }),
  text: (p) => `Eine Werkzeugmaschine in der Werkstatt nimmt an ${l('U = 230 V')} den Strom ${m('I = ' + p.I + ' A')} auf. Die Kupferleitung vom Verteiler ist ${l('l = ' + p.L + ' m')} lang (einfache Länge). ${UEBERFLUSS[p.zu]} In der Leitung dürfen höchstens ${fmt(p.pr, 1)} % der aufgenommenen Leistung verloren gehen. Mach zuerst eine Skizze. Berechne a) die aufgenommene Leistung P, b) den Leistungsverlust P_v, c) den Spannungsabfall U_a in der Leitung, d) den Mindestquerschnitt A. e) Welchen Normquerschnitt wählst du? f) Welche Angabe brauchst du nicht?`,
  asks: (p) => {
    const P = 230 * p.I, Pv = (p.pr / 100) * P, Ua = Pv / p.I, A = aMin(p.L, p.I, Ua);
    return [
      { k: 'a) P', unit: 'W', v: P, d: 0 },
      { k: 'b) P_v', unit: 'W', v: Pv, d: 1 },
      { k: 'c) U_a', unit: 'V', v: Ua, d: 2 },
      { k: 'd) A_min', unit: 'mm²', v: A, d: 2 },
      nqWahl('e) Normquerschnitt', p.o[0], A),
      W('f) Nicht gebraucht wird', p.o[1], UEBER_KURZ[p.zu], [
        ['die Länge der Leitung', 'Die Länge steht in der Formel A = 2 · l · ρ · I : U_a.'],
        ['die Stromstärke', 'Den Strom brauchst du für P = U · I und für den Querschnitt.'],
        ['die Netzspannung', 'Mit U rechnest du P = U · I und daraus P_v und U_a.'],
      ]),
    ];
  },
  fehler: (p) => {
    const P = 230 * p.I, Pv = (p.pr / 100) * P, Ua = Pv / p.I, A = aMin(p.L, p.I, Ua);
    return [
      { ask: 1, v: p.pr * P, msg: 'Prozent in eine Zahl umrechnen: 1 % = 0,01.' },
      { ask: 2, v: Pv / 230, msg: 'P_v entsteht in der Leitung: U_a = P_v : I, nicht P_v : U.' },
      { ask: 3, v: A / 2, msg: 'Hin- und Rückleitung: Drahtlänge 2 · l.' },
      { ask: 3, v: aMin(p.L, p.I, Ua, 'Al'), msg: 'Das ist ρ von Aluminium. Die Leitung ist aus Kupfer.' },
    ];
  },
  tipps: () => [
    'Skizze: Verteiler, Hinleiter, Maschine, Rückleiter. Der Verlust entsteht in den zwei Leitern.',
    'P = U · I, P_v = Prozentsatz · P. Der gleiche Strom fliesst durch die Leitung: U_a = P_v : I.',
    `A = 2 · l · ρ · I : U_a, dann aufrunden. ${TB_RHO}`,
  ],
  loesung: (p) => {
    const P = 230 * p.I, Pv = (p.pr / 100) * P, Ua = Pv / p.I, A = aMin(p.L, p.I, Ua);
    return [
      `<b>Gegeben:</b> U = 230 V, I = ${p.I} A, l = ${p.L} m, P_v ≤ ${fmt(p.pr, 1)} % von P, Kupfer: ρ_20 = ${rhoT('Cu')} Ω · mm²/m (Tabellenbuch). <b>Gesucht:</b> P, P_v, U_a, A. Nicht gebraucht: ${UEBER_KURZ[p.zu]}.`,
      `a) ${eq(`P = U · I = 230 V · ${p.I} A = ${fmt(P, 0)} W`)}`,
      `b) ${eq(`P_v = ${fmt(p.pr / 100, 3)} · ${fmt(P, 0)} W = ${fmt(Pv, 1)} W`)}`,
      `c) ${eq(`U_a = P_v : I = ${fmt(Pv, 1)} W : ${p.I} A = ${fmt(Ua, 2)} V`)} (das sind auch ${fmt(p.pr, 1)} % von 230 V)`,
      `d) ${eq(`A = 2 · ${l('l')} · ρ · ${m('I')} : U_a = 2 · ${p.L} m · ${rhoT('Cu')} Ω · mm²/m · ${p.I} A : ${fmt(Ua, 2)} V = ${fmt(A, 2)} mm²`)}`,
      `e) Aufrunden: <b>${mm2(norm(A))}</b>.`,
      `f) Nicht gebraucht: ${UEBER_KURZ[p.zu]}. Prüfe immer, welche Angaben in deiner Formel vorkommen.`,
    ];
  },
});

export const AUFGABEN_LEITUNG: Task[] = sauber([LQ1, LQ2, LQ3, LQ4]);
