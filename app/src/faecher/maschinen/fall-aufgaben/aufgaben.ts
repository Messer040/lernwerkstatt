// Fall-Aufgaben (A13, 21.12.2026): eine Baugruppe durch mehrere Kapitel. Jede Teilfrage baut auf der vorherigen auf.
// Idee: Projektaufgabe der Roloff/Matek Aufgabensammlung (eine Welle vom Drehmoment bis zur Passung durchrechnen).
// Motive, Werte und Texte sind eigene. Tabellenwerte wie in den Einzelkapiteln (siehe rechnen.ts).
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { PASSFEDERN } from '../welle-nabe/rechnen';
import { antriebK, lager62, windeK, MOTOREN, type Antrieb, type Winde } from './rechnen';
import * as B from './bilder';

const TB = 'Tabellenbuch';

/** Auswahlfrage mit fester Reihenfolge `ord` (in gen() gemischt): opts[0] von `alle` ist richtig. */
function wahl(k: string, ord: number[], alle: [string, string?][]): ChoiceAsk {
  const opts = ord.map((i) => alle[i][0]);
  const why = ord.map((i) => (i === 0 ? undefined : alle[i][1]));
  return { kind: 'choice', k, opts, a: ord.indexOf(0), why };
}
const ordnung = (n: number) => mischen([...Array(n).keys()]);

// ---------- Fall 1: Antriebswelle eines Förderbands ----------
type P1 = Antrieb & { o: number[][] };

function genAntrieb(): P1 {
  for (;;) {
    const p = { P: pick([1.1, 1.5, 2.2, 3]), n: pick([45, 60, 75, 90]), d: pick([35, 40, 45]), Re: 295, v: 2.5 };
    const k = antriebK(p);
    if (k.l <= Math.min(k.f.lMax, 2 * p.d) && k.lMin >= k.f.lMin * 0.6) return { ...p, o: [ordnung(4), ordnung(4), ordnung(4)] };
  }
}

/** Passfeder-Auswahl: richtige Zeile und die Nachbarn in der Tabelle. */
function federOpts(d: number): [string, string?][] {
  const i = PASSFEDERN.findIndex((z) => d > z.von && d <= z.bis);
  const t = (j: number) => `${PASSFEDERN[j].b} × ${PASSFEDERN[j].h}`;
  return [
    [t(i)],
    [t(i - 1), `Diese Zeile gilt für ⌀${PASSFEDERN[i - 1].von} bis ${PASSFEDERN[i - 1].bis}. ${d} mm liegt darüber.`],
    [t(i + 1), `Diese Zeile gilt erst über ⌀${PASSFEDERN[i + 1].von}.`],
    [`${PASSFEDERN[i].h} × ${PASSFEDERN[i].b}`, 'Vertauscht: Zuerst kommt die Breite b, dann die Höhe h.'],
  ];
}

const fall1: Task<P1> = task({
  id: 'fa1', karte: 'antrieb', stufe: 2, familie: 'kette',
  title: 'Förderband: von der Motorleistung bis zur Passung',
  src: 'eigene Aufgabe (Idee: Projektaufgabe Roloff/Matek)',
  gen: erst({ P: 2.2, n: 60, d: 40, Re: 295, v: 2.5, o: [[0, 1, 2, 3], [2, 0, 3, 1], [1, 3, 0, 2]] }, genAntrieb),
  draw: (p) => B.antrieb({ P: `P = ${fmt(p.P)} kW`, n: `n = ${p.n} 1/min`, d: `⌀${p.d}` }),
  text: (p) =>
    `Ein Getriebemotor treibt über eine Kupplung die Antriebswelle eines Förderbands an. Er gibt ${v('P = ' + fmt(p.P) + ' kW')} bei ${v('n = ' + p.n + ' 1/min')} ab. ` +
    `Auf der Welle (${l('⌀' + p.d)}) sitzt ein Kettenrad mit einer Passfeder Form A. Die Nabe ist aus E295 (${'R_e = ' + p.Re} N/mm²), Sicherheitszahl v = ${fmt(p.v)}. ` +
    `Die Welle läuft in zwei Rillenkugellagern A und B der Reihe 62. Der Kettenzug zeigt immer in dieselbe Richtung.<br>` +
    `Berechnen bzw. bestimmen Sie der Reihe nach: a) das Drehmoment ${m('M')}, b) die Umfangskraft ${f('F_u')} an der Passfeder, ` +
    `c) die Passfeder aus dem ${TB} (b × h), d) die zulässige Flächenpressung p_zul, e) die nötige tragende Länge ${l('l_tr')}, ` +
    `f) die Nennlänge ${l('l')} der Passfeder, g) das Lager für ⌀${p.d} und h) die Toleranz der Welle am Lagersitz.`,
  asks: (p) => {
    const k = antriebK(p);
    return [
      { k: 'a) M', unit: 'N·m', v: k.M },
      { k: 'b) F_u', unit: 'N', v: k.Fu },
      wahl('c) Passfeder b × h', p.o[0], federOpts(p.d)),
      { k: 'd) p_zul', unit: 'N/mm²', v: k.pz },
      { k: 'e) l_tr', unit: 'mm', v: k.ltr },
      { k: 'f) l', unit: 'mm', v: k.l, exakt: true },
      wahl('g) Lager', p.o[1], [
        [k.lager],
        [lager62(p.d - 5), `Kennzahl ${String((p.d - 5) / 5).padStart(2, '0')} · 5 = ${p.d - 5} mm. Das Lager passt nicht auf ⌀${p.d}.`],
        [lager62(p.d + 5), `Kennzahl ${String((p.d + 5) / 5).padStart(2, '0')} · 5 = ${p.d + 5} mm. Die Bohrung ist zu gross.`],
        [`62${p.d}`, `Die letzten zwei Ziffern sind die Kennzahl, nicht der Durchmesser: ${p.d} · 5 = ${p.d * 5} mm.`],
      ]),
      wahl('h) Welle am Lagersitz', p.o[2], [
        [`⌀${p.d} k6`],
        [`⌀${p.d} g6`, 'g6 gibt Spiel. Der Innenring hat Umfangslast und würde auf der Welle wandern.'],
        [`⌀${p.d} f7`, 'f7 gibt noch mehr Spiel. Der Innenring braucht einen festen Sitz.'],
        [`⌀${p.d} h11`, 'h11 ist eine grobe Toleranz für Bolzen, nicht für einen Lagersitz.'],
      ]),
    ];
  },
  fehler: (p) => {
    const k = antriebK(p);
    return [
      { ask: 0, v: (9550 * p.P * 1000) / p.n, msg: 'P ist schon in kW eingesetzt. M = 9550 · P : n mit P in kW gibt direkt N·m.' },
      { ask: 0, v: (p.P * 1000) / p.n, msg: 'Der Faktor 9550 fehlt. Er kommt aus 60 : (2 · π) · 1000.' },
      { ask: 1, v: (k.M * 1000) / p.d, msg: 'Das ist M : d. Die Kraft greift am Radius an: F_u = M : (d : 2) = 2 · M : d.' },
      { ask: 1, v: (2 * k.M) / p.d, msg: 'M in N·m und d in mm passen nicht zusammen. Rechne M in N·mm (· 1000).' },
      { ask: 3, v: p.Re * p.v, msg: 'Die Sicherheit macht p_zul kleiner, nicht grösser: p_zul = R_e : v.' },
      { ask: 4, v: k.Fu / (k.pz * k.f.h), msg: 'In der Nabe trägt nur h − t_1. Der Rest der Passfeder steckt in der Welle.' },
      { ask: 4, v: k.Fu / (k.pz * k.f.t1), msg: 'Das ist die Höhe in der Welle (t_1). Kritisch ist die Nabe: h − t_1.' },
      { ask: 5, v: Math.ceil(k.ltr), msg: 'Das ist nur die tragende Länge. Form A hat runde Enden: l = l_tr + b, dann die nächste Nennlänge.' },
    ];
  },
  tipps: (p) => [
    'Arbeite von vorne nach hinten: Leistung → Drehmoment → Kraft → Passfeder → Lager → Passung. Jede Antwort brauchst du im nächsten Schritt.',
    `M = 9550 · P : n. F_u = 2 · M : d (M in N·mm). Passfeder: ${TB}, Zeile «über … bis» für ⌀${p.d}.`,
    'p_zul = R_e : v. l_tr = F_u : (p_zul · (h − t_1)). Form A: l = l_tr + b, aufrunden auf die Nennlänge. Lager 62xx: xx · 5 = d. Innenring dreht mit der Welle, die Last steht: Umfangslast → fester Sitz.',
  ],
  loesung: (p) => {
    const k = antriebK(p), F = k.f;
    return [
      `a) ${eq(m('M') + ' = 9550 · P : n = 9550 · ' + fmt(p.P) + ' : ' + p.n + ' = ' + m(fmt(k.M, 1) + ' N·m'))}`,
      `b) ${eq(f('F_u') + ' = 2 · M : d = 2 · ' + fmt(k.M * 1000, 0) + ' N·mm : ' + p.d + ' mm = ' + f(fmt(k.Fu, 0) + ' N'))}`,
      `c) ${TB}, Passfeder DIN 6885-1, Zeile über ${F.von} bis ${F.bis}: ${l('b × h = ' + F.b + ' × ' + F.h)}, ${l('t_1 = ' + fmt(F.t1))} mm.`,
      `d) ${eq('p_zul = R_e : v = ' + p.Re + ' : ' + fmt(p.v) + ' = ' + fmt(k.pz, 1) + ' N/mm²')}`,
      `e) Tragende Höhe in der Nabe: ${eq(l('h_tr') + ' = h − t_1 = ' + F.h + ' − ' + fmt(F.t1) + ' = ' + fmt(k.htr) + ' mm')}. ${eq(l('l_tr') + ' = F_u : (p_zul · h_tr) = ' + fmt(k.Fu, 0) + ' : (' + fmt(k.pz, 1) + ' · ' + fmt(k.htr) + ') = ' + l(fmt(k.ltr, 1) + ' mm'))}`,
      `f) Form A: ${eq(l('l') + ' = l_tr + b = ' + fmt(k.ltr, 1) + ' + ' + F.b + ' = ' + fmt(k.lMin, 1) + ' mm')} → nächste Nennlänge ${l('l = ' + k.l + ' mm')}${k.l === F.lMin && k.lMin < F.lMin ? ` (kürzeste Länge dieser Passfeder: ${F.lMin} mm)` : ''}. Bezeichnung: Passfeder DIN 6885-A ${F.b} × ${F.h} × ${k.l}.`,
      `g) Bohrungskennzahl ${String(p.d / 5).padStart(2, '0')} · 5 = ${p.d} mm → Rillenkugellager ${k.lager}.`,
      `h) Die Welle dreht, der Kettenzug steht still. Der Innenring hat Umfangslast und braucht einen festen Sitz: ⌀${p.d} k6. Der Aussenring hat Punktlast: Gehäuse z. B. H7.`,
      'Kontrolle: Die Passfeder darf nicht länger als die Nabe sein. Ist sie es, braucht es eine längere Nabe, zwei Passfedern oder einen grösseren Wellendurchmesser.',
    ];
  },
});

// ---------- Fall 2: Seilwinde ----------
type P2 = Winde & { o: number[] };

function genWinde(): P2 {
  return {
    m: pick([200, 250, 300, 400, 500]), dT: pick([160, 200, 250]), v: pick([12, 15, 18, 20]),
    z1: pick([17, 19, 21]), z2: pick([76, 85, 95]), eta: pick([0.94, 0.95, 0.96]), o: ordnung(4),
  };
}

function motorOpts(k: ReturnType<typeof windeK>): [string, string?][] {
  const i = MOTOREN.indexOf(k.motor);
  const kl = MOTOREN[i - 1], gr = MOTOREN[i + 1], gr2 = MOTOREN[i + 2];
  return [
    [`${fmt(k.motor)} kW`],
    [`${fmt(kl)} kW`, `Zu klein: Der Motor muss mindestens ${fmt(k.PM, 2)} kW abgeben.`],
    [`${fmt(gr)} kW`, 'Reicht auch, ist aber grösser als nötig. Man nimmt die nächste Normleistung über dem Bedarf.'],
    [`${fmt(gr2)} kW`, 'Viel zu gross: teurer und schlechterer Wirkungsgrad im Teillastbetrieb.'],
  ];
}

const fall2: Task<P2> = task({
  id: 'fa2', karte: 'winde', stufe: 2, familie: 'kette',
  title: 'Seilwinde: von der Last bis zum Motor',
  src: 'eigene Aufgabe (Idee: Projektaufgabe Roloff/Matek)',
  gen: erst({ m: 400, dT: 200, v: 15, z1: 19, z2: 95, eta: 0.95, o: [1, 0, 2, 3] }, genWinde),
  draw: (p) => B.winde({ z1: `z_1 = ${p.z1}`, z2: `z_2 = ${p.z2}`, dT: `⌀${p.dT}`, m: `${p.m} kg`, v: `v`, eta: `η = ${fmt(p.eta)}` }),
  text: (p) =>
    `Eine Seilwinde hebt eine Last von ${p.m} kg mit ${v('v = ' + p.v + ' m/min')}. Das Seil läuft auf einer Trommel mit ${l('d_T = ' + p.dT + ' mm')} (bis Seilmitte). ` +
    `Ein Getriebemotor treibt das Ritzel ${'z_1 = ' + p.z1} an. Es kämmt mit dem Rad ${'z_2 = ' + p.z2} auf der Trommelwelle. Wirkungsgrad der Zahnradstufe η = ${fmt(p.eta)}, g = 9,81 m/s².<br>` +
    `Berechnen Sie der Reihe nach: a) die Gewichtskraft ${f('F_G')}, b) das Drehmoment an der Trommel ${m('M_T')}, c) die Übersetzung i, ` +
    `d) das Drehmoment am Ritzel ${m('M_1')}, e) die Drehzahl der Trommel ${v('n_T')}, f) die Drehzahl des Ritzels ${v('n_1')}, ` +
    `g) die nötige Motorleistung P_1 und h) den Normmotor.`,
  asks: (p) => {
    const k = windeK(p);
    return [
      { k: 'a) F_G', unit: 'N', v: k.FG },
      { k: 'b) M_T', unit: 'N·m', v: k.MT },
      { k: 'c) i', unit: '', v: k.i },
      { k: 'd) M_1', unit: 'N·m', v: k.MM },
      { k: 'e) n_T', unit: '1/min', v: k.nT },
      { k: 'f) n_1', unit: '1/min', v: k.nM },
      { k: 'g) P_1', unit: 'kW', v: k.PM },
      wahl('h) Normmotor', p.o, motorOpts(k)),
    ];
  },
  fehler: (p) => {
    const k = windeK(p);
    return [
      { ask: 0, v: p.m, msg: 'Das ist die Masse in kg. Die Kraft ist F_G = m · g.' },
      { ask: 1, v: (k.FG * p.dT) / 1000, msg: 'Das Seil greift am Radius an, nicht am Durchmesser: M_T = F_G · d_T : 2.' },
      { ask: 1, v: (k.FG * p.dT) / 2, msg: 'd_T ist in mm. Für N·m durch 1000 teilen.' },
      { ask: 2, v: p.z1 / p.z2, msg: 'Umgekehrt: i = z_2 : z_1 (getriebenes Rad durch treibendes Rad).' },
      { ask: 3, v: k.MT / k.i, msg: 'Der Wirkungsgrad fehlt. Verluste muss der Motor zusätzlich liefern: M_1 = M_T : (i · η).' },
      { ask: 3, v: (k.MT / k.i) * p.eta, msg: 'Der Motor muss mehr liefern, nicht weniger: durch η teilen, nicht mal η.' },
      { ask: 4, v: p.v / (Math.PI * p.dT), msg: 'd_T in m einsetzen: n = v : (π · d), mit v in m/min und d in m.' },
      { ask: 5, v: k.nT / k.i, msg: 'Das Ritzel ist kleiner und dreht schneller: n_1 = n_T · i.' },
      { ask: 6, v: k.P2, msg: 'Das ist die Hubleistung F_G · v. Der Motor muss die Verluste im Getriebe mitliefern: durch η teilen.' },
    ];
  },
  tipps: () => [
    'Fang bei der Last an und arbeite dich zum Motor vor: Kraft → Moment an der Trommel → Moment am Ritzel. Dann die Drehzahlen, dann die Leistung.',
    'F_G = m · g. M_T = F_G · d_T : 2. i = z_2 : z_1. M_1 = M_T : (i · η). n_T = v : (π · d_T).',
    'n_1 = n_T · i. P_1 = M_1 · 2 · π · n_1 : 60. Kontrolle: P_1 = F_G · v : η. Normmotor: nächste Normleistung darüber.',
  ],
  loesung: (p) => {
    const k = windeK(p);
    return [
      `a) ${eq(f('F_G') + ' = m · g = ' + p.m + ' kg · 9,81 m/s² = ' + f(fmt(k.FG, 0) + ' N'))}`,
      `b) ${eq(m('M_T') + ' = F_G · d_T : 2 = ' + fmt(k.FG, 0) + ' N · ' + fmt(p.dT / 1000, 3) + ' m : 2 = ' + m(fmt(k.MT, 1) + ' N·m'))}`,
      `c) ${eq('i = z_2 : z_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(k.i, 2))}`,
      `d) Aus M_T = M_1 · i · η folgt ${eq(m('M_1') + ' = M_T : (i · η) = ' + fmt(k.MT, 1) + ' : (' + fmt(k.i, 2) + ' · ' + fmt(p.eta) + ') = ' + m(fmt(k.MM, 1) + ' N·m'))}`,
      `e) ${eq(v('n_T') + ' = v : (π · d_T) = ' + p.v + ' m/min : (π · ' + fmt(p.dT / 1000, 3) + ' m) = ' + v(fmt(k.nT, 1) + ' 1/min'))}`,
      `f) ${eq(v('n_1') + ' = n_T · i = ' + fmt(k.nT, 1) + ' · ' + fmt(k.i, 2) + ' = ' + v(fmt(k.nM, 0) + ' 1/min'))}`,
      `g) ${eq('P_1 = M_1 · 2 · π · n_1 : 60 = ' + fmt(k.MM, 1) + ' · 2 · π · ' + fmt(k.nM, 0) + ' : 60 = ' + fmt(k.PM * 1000, 0) + ' W = ' + fmt(k.PM, 2) + ' kW')}. Kontrolle: F_G · v : η = ${fmt(k.FG, 0)} · ${fmt(p.v / 60, 3)} : ${fmt(p.eta)} = ${fmt(k.P2 / p.eta, 2)} kW ✓`,
      `h) Nächste Normleistung über ${fmt(k.PM, 2)} kW: ${fmt(k.motor)} kW.`,
      'Merke: Das Getriebe gewinnt keine Leistung. Es tauscht Drehmoment gegen Drehzahl. Der Verlust (1 − η) muss der Motor zusätzlich liefern.',
    ];
  },
});

export const AUFGABEN: Task[] = [fall1, fall2];
