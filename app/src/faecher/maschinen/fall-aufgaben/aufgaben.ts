// Fall-Aufgaben (A13, 21.12.2026): eine Baugruppe durch mehrere Kapitel. Jede Teilfrage baut auf der vorherigen auf.
// Idee: Projektaufgabe der Roloff/Matek Aufgabensammlung (eine Welle vom Drehmoment bis zur Passung durchrechnen).
// Motive, Werte und Texte sind eigene. Tabellenwerte wie in den Einzelkapiteln (siehe rechnen.ts).
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { PASSFEDERN } from '../welle-nabe/rechnen';
import { antriebK, getriebeK, kupplungK, lager62, windeK, MOTOREN, type Antrieb, type Getriebe, type Kupplung, type Winde } from './rechnen';
import { TAB, type TabGewinde } from '../schrauben/rechnen';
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
      `d) ${eq(m('M_1') + ' = M_T : (i · η) = ' + fmt(k.MT, 1) + ' : (' + fmt(k.i, 2) + ' · ' + fmt(p.eta) + ') ' + k.z.MM + ' ' + m(fmt(k.MM, 1) + ' N·m'))}, umgestellt aus M_T = M_1 · i · η.`,
      `e) ${eq(v('n_T') + ' = v : (π · d_T) = ' + p.v + ' m/min : (π · ' + fmt(p.dT / 1000, 3) + ' m) = ' + v(fmt(k.nT, 1) + ' 1/min'))}`,
      `f) ${eq(v('n_1') + ' = n_T · i = ' + fmt(k.nT, 1) + ' · ' + fmt(k.i, 2) + ' ' + k.z.nM + ' ' + v(fmt(k.nM, 0) + ' 1/min'))}`,
      `g) ${eq('P_1 = M_1 · 2 · π · n_1 : 60 = ' + fmt(k.MM, 1) + ' · 2 · π · ' + fmt(k.nM, 0) + ' : 60 ≈ ' + fmt(k.PM * 1000, 0) + ' W = ' + fmt(k.PM, 2) + ' kW')}. Kontrolle: F_G · v : η = ${fmt(k.FG, 0)} · ${fmt(p.v / 60, 3)} : ${fmt(p.eta)} = ${fmt(k.P2 / p.eta, 2)} kW ✓`,
      `h) Nächste Normleistung über ${fmt(k.PM, 2)} kW: ${fmt(k.motor)} kW.`,
      'Merke: Das Getriebe gewinnt keine Leistung. Es tauscht Drehmoment gegen Drehzahl. Der Verlust (1 − η) muss der Motor zusätzlich liefern.',
    ];
  },
});



// ---------- Fall 3: Getriebewelle ----------
type P3 = Getriebe & { o: number[] };

function genGetriebe(): P3 {
  const l = pick([200, 240, 280, 320]);
  const a = Math.round((l * pick([0.3, 0.35, 0.65, 0.7])) / 5) * 5;
  return { P: pick([2.2, 3, 4, 5.5]), n: pick([150, 200, 300, 400]), mod: pick([2, 2.5, 3]), z: pick([40, 48, 56, 64]), l, a, o: ordnung(3) };
}

const fall3: Task<P3> = task({
  id: 'fa3', karte: 'getriebe', stufe: 3, familie: 'kette',
  title: 'Getriebewelle: vom Drehmoment zu Lagerkraft und Biegemoment',
  src: 'eigene Aufgabe (Idee: Projektaufgabe Roloff/Matek)',
  gen: erst({ P: 4, n: 200, mod: 2.5, z: 48, l: 240, a: 85, o: [2, 0, 1] }, genGetriebe),
  draw: (p) => B.getriebeWelle({ a: p.a, l: p.l, aT: `${p.a}`, lT: `${p.l}`, d: '⌀d', frage: true }),
  text: (p) =>
    `Auf einer Getriebewelle sitzt ein Stirnrad (Modul ${l('m = ' + fmt(p.mod) + ' mm')}, ${'z = ' + p.z} Zähne) zwischen den Lagern A und B. ` +
    `Die Welle überträgt ${v('P = ' + fmt(p.P) + ' kW')} bei ${v('n = ' + p.n + ' 1/min')}. Lagerabstand ${l('l = ' + p.l + ' mm')}, Abstand Lager A bis Radmitte ${l('a = ' + p.a + ' mm')}. ` +
    `Eingriffswinkel 20°. Die Zahnnormalkraft F_n wirkt quer zur Welle. Das Eigengewicht zählt nicht.<br>` +
    `Berechnen Sie der Reihe nach: a) das Drehmoment ${m('M')}, b) den Teilkreisdurchmesser ${l('d')}, c) die Umfangskraft ${f('F_u')}, ` +
    `d) die Zahnnormalkraft ${f('F_n')}, e) die Lagerkraft ${f('F_B')}, f) die Lagerkraft ${f('F_A')}, ` +
    `g) das grösste Biegemoment ${m('M_b')} (unter dem Rad) und h) welches Lager stärker belastet ist.`,
  asks: (p) => {
    const k = getriebeK(p), naeherA = p.a < p.l / 2;
    return [
      { k: 'a) M', unit: 'N·m', v: k.M },
      { k: 'b) d', unit: 'mm', v: k.d, exakt: true },
      { k: 'c) F_u', unit: 'N', v: k.Fu },
      { k: 'd) F_n', unit: 'N', v: k.Fn },
      { k: 'e) F_B', unit: 'N', v: k.FB },
      { k: 'f) F_A', unit: 'N', v: k.FA },
      { k: 'g) M_b', unit: 'N·m', v: k.Mb },
      wahl('h) stärker belastet', p.o, [
        [naeherA ? 'Lager A' : 'Lager B'],
        [naeherA ? 'Lager B' : 'Lager A', 'Das Lager näher beim Rad trägt mehr. Vergleiche F_A und F_B.'],
        ['beide gleich', `Gleich wären sie nur, wenn das Rad genau in der Mitte sitzt (a = ${p.l / 2} mm).`],
      ]),
    ];
  },
  fehler: (p) => {
    const k = getriebeK(p);
    return [
      { ask: 2, v: (2 * k.M) / k.d, msg: 'M in N·m und d in mm passen nicht zusammen. Rechne M in N·mm (· 1000).' },
      { ask: 3, v: k.Fu * Math.cos((20 * Math.PI) / 180), msg: 'F_n ist grösser als F_u: F_n = F_u : cos 20°, nicht mal cos 20°.' },
      { ask: 4, v: (k.Fn * (p.l - p.a)) / p.l, msg: 'Hebelarm verwechselt. Momente um A: F_B · l = F_n · a. Der Hebelarm von F_n um A ist a.' },
      { ask: 5, v: k.Fn, msg: 'Lager B trägt einen Teil. Gleichgewicht: F_A = F_n − F_B.' },
      { ask: 6, v: (k.FA * p.l) / 1000, msg: 'Das Biegemoment unter dem Rad hat den Hebelarm a, nicht l: M_b = F_A · a.' },
      { ask: 6, v: k.FA * p.a, msg: 'Das ist N·mm. Für N·m durch 1000 teilen.' },
    ];
  },
  tipps: () => [
    'Reihenfolge: Leistung → Moment → Kraft am Zahn → Lagerkräfte → Biegemoment. Jede Antwort brauchst du im nächsten Schritt.',
    'M = 9550 · P : n. d = m · z. F_u = 2 · M : d. F_n = F_u : cos 20°.',
    'Drehpunkt A: ΣM↻ = ΣM↺ → F_B · l = F_n · a. Dann ↑F = ↓F → F_A = F_n − F_B. Unter dem Rad: M_b = F_A · a (Kontrolle: = F_B · (l − a)).',
  ],
  loesung: (p) => {
    const k = getriebeK(p);
    return [
      `a) ${eq(m('M') + ' = 9550 · P : n = 9550 · ' + fmt(p.P) + ' : ' + p.n + ' = ' + m(fmt(k.M, 1) + ' N·m'))}`,
      `b) ${eq(l('d') + ' = m · z = ' + fmt(p.mod) + ' · ' + p.z + ' = ' + l(fmt(k.d) + ' mm'))}`,
      `c) ${eq(f('F_u') + ' = 2 · M : d = 2 · ' + fmt(k.M * 1000, 0) + ' N·mm : ' + fmt(k.d) + ' mm = ' + f(fmt(k.Fu, 0) + ' N'))}`,
      `d) ${eq(f('F_n') + ' = F_u : cos 20° = ' + fmt(k.Fu, 0) + ' : ' + fmt(Math.cos((20 * Math.PI) / 180), 4) + ' ' + k.z.Fn + ' ' + f(fmt(k.Fn, 0) + ' N'))}`,
      `e) Drehpunkt A, ${eq('ΣM↻ = ΣM↺')}: ${eq(f('F_B') + ' · ' + p.l + ' = ' + fmt(k.Fn, 0) + ' · ' + p.a)} → ${eq(f('F_B') + ' ' + k.z.FB + ' ' + f(fmt(k.FB, 0) + ' N'))}`,
      `f) ${eq('↑F = ↓F')}: ${eq(f('F_A') + ' = F_n − F_B = ' + fmt(k.Fn, 0) + ' − ' + fmt(k.FB, 0) + ' ' + k.z.FA + ' ' + f(fmt(k.FA, 0) + ' N'))}`,
      `g) ${eq(m('M_b') + ' = F_A · a = ' + fmt(k.FA, 0) + ' N · ' + fmt(p.a / 1000, 3) + ' m ' + k.z.Mb + ' ' + m(fmt(k.Mb, 1) + ' N·m'))}. Kontrolle: F_B · (l − a) = ${fmt(k.FB, 0)} · ${fmt((p.l - p.a) / 1000, 3)} ${k.z.MbB} ${fmt((k.FB * (p.l - p.a)) / 1000, 1)} N·m ✓`,
      `h) ${p.a < p.l / 2 ? 'Lager A' : 'Lager B'}: Es liegt näher beim Rad (${fmt(Math.max(k.FA, k.FB), 0)} N gegen ${fmt(Math.min(k.FA, k.FB), 0)} N).`,
      'Weiter geht es im Kapitel «Wellen» (Durchmesser aus M_b) und «Lagerarten» (Lager auswählen).',
    ];
  },
});

// ---------- Fall 4: Scheibenkupplung ----------
type P4 = Kupplung & { o: number[][] };
const KUPPL_G: TabGewinde[] = [8, 10, 12, 16];

function genKupplung(): P4 {
  for (;;) {
    const p = { P: pick([3, 4, 5.5, 7.5]), n: pick([100, 150, 200, 300]), DL: pick([100, 120, 140, 160]), zS: pick([4, 6]), mu: pick([0.15, 0.2]), nu: pick([1.5, 2]) };
    const k = kupplungK(p);
    if (k.g && KUPPL_G.includes(k.g)) return { ...p, o: [ordnung(4), ordnung(4)] };
  }
}

function gewindeOpts(p: P4): [string, string?][] {
  const k = kupplungK(p), g = k.g!;
  return [[`M${g}`], ...KUPPL_G.filter((x) => x !== g).map((x): [string, string] => [
    `M${x}`,
    TAB[x]['8.8'].FV < k.FVje
      ? `M${x} – 8.8 hält nur F_V = ${fmt(TAB[x]['8.8'].FV, 0)} N. Nötig sind ${fmt(k.FVje, 0)} N je Schraube.`
      : `M${x} reicht auch, ist aber grösser als nötig. Man nimmt das kleinste Gewinde, das reicht.`,
  ])];
}

const fall4: Task<P4> = task({
  id: 'fa4', karte: 'kupplung', stufe: 3, familie: 'kette',
  title: 'Scheibenkupplung: vom Drehmoment zur Schraube',
  src: 'eigene Aufgabe (Idee: Projektaufgabe Roloff/Matek)',
  gen: erst({ P: 5.5, n: 150, DL: 140, zS: 4, mu: 0.2, nu: 1.5, o: [[1, 0, 2, 3], [2, 1, 0, 3]] }, genKupplung),
  draw: (p) => B.scheibenkupplung({ DL: `⌀${p.DL}`, zS: p.zS }),
  text: (p) =>
    `Eine Scheibenkupplung verbindet zwei Wellen. Sie überträgt ${v('P = ' + fmt(p.P) + ' kW')} bei ${v('n = ' + p.n + ' 1/min')}. ` +
    `${p.zS} Sechskantschrauben (Festigkeitsklasse 8.8) sitzen mit Spiel in den Bohrungen auf dem Lochkreis ${l('D_L = ' + p.DL + ' mm')}. ` +
    `Das Drehmoment wird nur durch Reibung in der Trennfuge übertragen: Reibungszahl μ = ${fmt(p.mu)}, Sicherheit gegen Durchrutschen ν = ${fmt(p.nu)}. ` +
    `Die Schrauben werden kontrolliert angezogen (leicht geölt, μ_G = 0,12).<br>` +
    `Bestimmen Sie der Reihe nach: a) das Drehmoment ${m('M')}, b) die Querkraft ${f('F_Q')} am Lochkreis (alle Schrauben zusammen), ` +
    `c) die erforderliche Vorspannkraft aller Schrauben ${f('F_V erf')}, d) die Vorspannkraft je Schraube, e) das kleinste Gewinde (${TB} S. 232), ` +
    `f) das Anziehdrehmoment ${m('M_A')} und g) wie das Drehmoment übertragen wird.`,
  asks: (p) => {
    const k = kupplungK(p);
    return [
      { k: 'a) M', unit: 'N·m', v: k.M },
      { k: 'b) F_Q', unit: 'N', v: k.FQ },
      { k: 'c) F_V erf', unit: 'N', v: k.FVges },
      { k: 'd) F_V je Schraube', unit: 'N', v: k.FVje },
      wahl('e) Gewinde (8.8)', p.o[0], gewindeOpts(p)),
      { k: 'f) M_A', unit: 'N·m', v: k.MA, tol: 0.005 },
      wahl('g) Übertragung', p.o[1], [
        ['Reibung in der Trennfuge, Schrauben nur auf Zug'],
        ['Abscherung der Schrauben in der Trennfuge', 'Die Schrauben sitzen mit Spiel. Auf Abscherung rechnet man nur bei Passschrauben.'],
        ['Formschluss der Schraubenköpfe am Flansch', 'Die Köpfe drücken nur axial. Sie nehmen kein Drehmoment mit.'],
        ['Flächenpressung der Schrauben in den Bohrungen', 'Das gilt für Passschrauben ohne Spiel. Hier haben die Bohrungen Spiel.'],
      ]),
    ];
  },
  fehler: (p) => {
    const k = kupplungK(p);
    return [
      { ask: 1, v: (k.M * 1000) / p.DL, msg: 'Die Schrauben sitzen auf dem Radius D_L : 2. F_Q = M : (D_L : 2) = 2 · M : D_L.' },
      { ask: 2, v: k.FQ / p.mu, msg: 'Die Sicherheit ν fehlt: F_V erf = ν · F_Q : μ.' },
      { ask: 2, v: k.FQ * p.mu * p.nu, msg: 'Durch μ teilen, nicht mal μ: Nur ein Teil (μ) der Normalkraft wird zur Reibkraft.' },
      { ask: 3, v: k.FVges, msg: 'Das ist für alle Schrauben zusammen. Teile durch die Anzahl der Schrauben.' },
    ];
  },
  tipps: () => [
    'Reihenfolge: Moment → Kraft am Lochkreis → nötige Klemmkraft → Kraft je Schraube → Tabelle.',
    'M = 9550 · P : n. F_Q = 2 · M : D_L. Reibung: F_R = μ · F_N. Mit Sicherheit: F_V erf = ν · F_Q : μ.',
    `F_V je Schraube = F_V erf : Anzahl. Im ${TB} (S. 232, μ_G = 0,12) das kleinste Gewinde mit F_V ≥ diesem Wert suchen und M_A ablesen.`,
  ],
  loesung: (p) => {
    const k = kupplungK(p);
    return [
      `a) ${eq(m('M') + ' = 9550 · P : n = 9550 · ' + fmt(p.P) + ' : ' + p.n + ' = ' + m(fmt(k.M, 1) + ' N·m'))}`,
      `b) ${eq(f('F_Q') + ' = 2 · M : D_L = 2 · ' + fmt(k.M * 1000, 0) + ' N·mm : ' + p.DL + ' mm = ' + f(fmt(k.FQ, 0) + ' N'))}`,
      `c) ${eq(f('F_V erf') + ' = ν · F_Q : μ = ' + fmt(p.nu) + ' · ' + fmt(k.FQ, 0) + ' : ' + fmt(p.mu) + ' ' + k.z.FVges + ' ' + f(fmt(k.FVges, 0) + ' N'))}`,
      `d) ${eq('F_V je Schraube = ' + fmt(k.FVges, 0) + ' : ' + p.zS + ' ' + k.z.FVje + ' ' + f(fmt(k.FVje, 0) + ' N'))}`,
      `e) ${TB} S. 232, 8.8, μ_G = 0,12: M${k.g} hat F_V = ${fmt(k.FV, 0)} N ≥ ${fmt(k.FVje, 0)} N. Das nächstkleinere Gewinde reicht nicht.`,
      `f) Aus derselben Zeile: ${eq(m('M_A') + ' = ' + m(fmt(k.MA) + ' N·m'))}`,
      'g) Die Schrauben pressen die Flansche zusammen. Die Reibung in der Trennfuge nimmt das Drehmoment mit. Die Schrauben selbst sind nur auf Zug belastet.',
    ];
  },
});

export const AUFGABEN: Task[] = [fall1, fall2, fall3, fall4];
