// Lücken aus dem Abgleich mit dem Arbeitsbuch Physik (P64, 22.12.2026): Bereich und Toleranz, Kennlinien mit log. Achse,
// Glühlampe kalt/heiss, Rundspule, Formel herleiten, Vorsätze, Ω · cm, Vorzeichen des Stroms.
// Eigene Situationen und Bilder. Stoffwerte aus dem Tabellenbuch Metall (ρ über stoffwerte.ts).
// Nachgerechnet in tests/elektro-ap-buch.test.ts mit den Werten aus dem Arbeitsbuch.
import { task, type Task } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { exaktNum } from '../../../core/pruefen';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { ringe, versuchsTabelle } from './bilder';
import { kennR, ladeDiagramm, logKennlinie, rundspule, spannungsBereich, type Kenn } from './bilder-abwechslung';
import { RHO_CU, RHO_TB } from './stoffwerte';

const AP = 'nach Arbeitsbuch Physik ';
const TB_RHO = 'ρ_20 steht im Tabellenbuch, Tabelle «Stoffwerte von festen Stoffen», Spalte «Spezif. Widerstand».';
const kreis = (d: number) => (Math.PI * d * d) / 4;
const grad = (t: number) => `${String(t).replace('-', '−')} °C`;

// ---------- g40: Farbcode, Strombereich ----------
/** Strom in mA bei Nennwert R (kΩ) und Abweichung ± in %. U in V. */
export const stromBereich = (R: number, U: number, plus: number, minus: number) => {
  const nenn = U / R, max = U / (R * (1 - minus / 100)), min = U / (R * (1 + plus / 100));
  return { nenn, max, min, hoch: (max / nenn - 1) * 100, tief: (min / nenn - 1) * 100 };
};
type G40 = { fa: string[]; R: number; t: number; U: number };
const FARB: [string[], number][] = [
  [['Gelb', 'Violett', 'Orange'], 47], [['Grün', 'Blau', 'Rot'], 5.6], [['Rot', 'Rot', 'Rot'], 2.2], [['Orange', 'Orange', 'Rot'], 3.3],
  [['Braun', 'Schwarz', 'Orange'], 10], [['Braun', 'Grün', 'Rot'], 1.5], [['Blau', 'Grau', 'Braun'], 0.68], [['Rot', 'Violett', 'Orange'], 27],
];
const G40: Task = task({
  id: 'g40', karte: 'farbcode', stufe: 3, familie: 'kette', title: 'Wie stark schwankt der Strom?', src: `${AP}129/11–12`,
  gen: erst<G40>({ fa: ['Gelb', 'Violett', 'Orange', 'Gold'], R: 47, t: 5, U: 9 }, () => {
    const [fa, R] = pick(FARB), t = pick([5, 10]);
    return { fa: [...fa, t === 5 ? 'Gold' : 'Silber'], R, t, U: pick([5, 9, 12, 24]) };
  }),
  draw: (p) => ringe(p.fa),
  text: (p) => `Du baust viele Widerstände mit diesen Farbringen ein. An jedem liegen genau ${l('U = ' + p.U + ' V')}. Lies zuerst Wert und Toleranz ab. Berechne a) den Nennstrom, b) den kleinsten und c) den grössten möglichen Strom in mA. d) Um wie viel Prozent liegt der grösste Strom über dem Nennstrom?`,
  asks: (p) => {
    const i = stromBereich(p.R, p.U, p.t, p.t);
    return [
      { k: 'a) I_nenn', unit: 'mA', v: i.nenn, d: 3 }, { k: 'b) I_min', unit: 'mA', v: i.min, d: 3 },
      { k: 'c) I_max', unit: 'mA', v: i.max, d: 3 }, { k: 'd) Abweichung', unit: '%', v: i.hoch, d: 2 },
    ];
  },
  fehler: (p) => {
    const i = stromBereich(p.R, p.U, p.t, p.t);
    return [
      { ask: 1, v: i.max, msg: 'Umgekehrt: Der kleinste Strom fliesst beim grössten Widerstand.' },
      { ask: 2, v: i.min, msg: 'Umgekehrt: Der grösste Strom fliesst beim kleinsten Widerstand.' },
      { ask: 3, v: p.t, msg: `Nicht genau ${p.t} %. Der Strom ändert sich mit 1 : R. Rechne (I_max − I_nenn) : I_nenn.` },
      { ask: 3, v: i.max / i.nenn, msg: 'Das ist das Verhältnis. Zieh 1 ab und nimm mal 100 %.' },
    ];
  },
  tipps: (p) => ['Drei Ringe geben den Wert (zwei Ziffern und Multiplikator), der vierte die Toleranz.', `R_max = R · ${fmt(1 + p.t / 100)} und R_min = R · ${fmt(1 - p.t / 100)}.`, 'Kleiner Widerstand gibt grossen Strom: I_max = U : R_min. Abweichung = (I_max − I_nenn) : I_nenn · 100 %.'],
  loesung: (p) => {
    const i = stromBereich(p.R, p.U, p.t, p.t), k = (x: number) => `${fmt(x, 3)} kΩ`;
    return [
      `Abgelesen: R = ${k(p.R)} ± ${p.t} %. ${eq(`R_max = ${k(p.R * (1 + p.t / 100))}`)}, ${eq(`R_min = ${k(p.R * (1 - p.t / 100))}`)}`,
      `a) ${eq(`${m('I_nenn')} = ${l('U')} : R = ${p.U} V : ${k(p.R)} = ${m(fmt(i.nenn, 3) + ' mA')}`)}`,
      `b) ${eq(`${m('I_min')} = ${l('U')} : R_max = ${m(fmt(i.min, 3) + ' mA')}`)}`,
      `c) ${eq(`${m('I_max')} = ${l('U')} : R_min = ${m(fmt(i.max, 3) + ' mA')}`)}`,
      `d) ${eq(`(I_max − I_nenn) : I_nenn · 100 % = ${fmt(i.hoch, 2)} %`)}. Nach unten sind es nur ${fmt(-i.tief, 2)} %. Die Abweichung ist nach oben grösser als nach unten.`,
    ];
  },
});

// ---------- g41: Relaisspule, zulässiger Spannungsbereich ----------
type G41 = { R: number; i1: number; i2: number; netz: number[]; ok: number; o: number[][] };
const RELAIS: Omit<G41, 'o'>[] = [
  { R: 50, i1: 28, i2: 100, netz: [1.2, 3.3, 9, 12], ok: 3.3 },
  { R: 120, i1: 60, i2: 150, netz: [5, 12, 24, 48], ok: 12 },
  { R: 360, i1: 50, i2: 90, netz: [5, 12, 24, 48], ok: 24 },
  { R: 62, i1: 55, i2: 110, netz: [3.3, 5, 9, 12], ok: 5 },
  { R: 270, i1: 24, i2: 50, netz: [3.3, 5, 12, 24], ok: 12 },
];
/** U = R · I für Ansprechstrom und Höchststrom, Ströme in mA. */
export const spulenBereich = (R: number, i1: number, i2: number) => [(R * i1) / 1000, (R * i2) / 1000];
const G41: Task = task({
  id: 'g41', karte: 'ohm', stufe: 2, familie: 'umgekehrt', title: 'Welches Netzteil passt zum Relais?', src: `${AP}129/8–9`,
  gen: erst<G41>({ ...RELAIS[0], o: ord(4) }, () => ({ ...pick(RELAIS), o: ord(4) })),
  text: (p) => `Die Spule eines Relais hat R = ${p.R} Ω. Sie zieht erst ab ${m(p.i1 + ' mA')} an. Mehr als ${m(p.i2 + ' mA')} darf nie fliessen, sonst wird sie zu heiss. In welchem Bereich muss die Spannung liegen? Berechne a) ${l('U_min')} und b) ${l('U_max')}. c) Im Lager liegen vier Netzteile. Welches passt?`,
  asks: (p) => {
    const [a, b] = spulenBereich(p.R, p.i1, p.i2);
    return [
      { k: 'a) U_min', unit: 'V', v: a, d: 2 }, { k: 'b) U_max', unit: 'V', v: b, d: 2 },
      W('c) Netzteil', p.o[0], `${fmt(p.ok)} V`, p.netz.filter((u) => u !== p.ok).map((u): [string, string] => [`${fmt(u)} V`, u < a
        ? `Bei ${fmt(u)} V fliessen nur ${fmt((1000 * u) / p.R, 0)} mA. Das Relais zieht nicht an.`
        : `Bei ${fmt(u)} V fliessen ${fmt((1000 * u) / p.R, 0)} mA. Die Spule wird zu heiss.`])),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.R * p.i1, msg: 'Strom zuerst in A umrechnen: mA : 1000.' }, { ask: 1, v: p.R * p.i2, msg: 'Strom zuerst in A umrechnen: mA : 1000.' },
    { ask: 0, v: p.i1 / p.R, msg: 'Falsch umgestellt. Aus I = U : R folgt U = R · I.' }, { ask: 1, v: p.i2 / p.R, msg: 'Falsch umgestellt. Aus I = U : R folgt U = R · I.' },
  ],
  tipps: () => ['Zwei Grenzen, zweimal dieselbe Formel.', 'U = R · I, einmal mit dem Ansprechstrom, einmal mit dem Höchststrom. I in A.', 'Das Netzteil muss zwischen U_min und U_max liegen.'],
  loesung: (p) => {
    const [a, b] = spulenBereich(p.R, p.i1, p.i2);
    return [
      `Formel ohne Zahlen: ${eq('U = R · I')}`,
      `a) ${eq(`${l('U_min')} = ${p.R} Ω · ${fmt(p.i1 / 1000, 3)} A = ${l(fmt(a, 2) + ' V')}`)}`,
      `b) ${eq(`${l('U_max')} = ${p.R} Ω · ${fmt(p.i2 / 1000, 3)} A = ${l(fmt(b, 2) + ' V')}`)}`,
      `c) Nur ${fmt(p.ok)} V liegt zwischen ${fmt(a, 2)} V und ${fmt(b, 2)} V.`,
    ];
  },
  loesungsbild: (p) => { const [a, b] = spulenBereich(p.R, p.i1, p.i2); return spannungsBereich(`${fmt(a, 2)} V`, `${fmt(b, 2)} V`); },
});

// ---------- g42 und g43: Kennlinien ablesen ----------
type G42 = { art: Kenn; t: number; ziel: number; o: number[][] };
/** Ziel-Temperatur: Kaltleiter 10-facher Wert, Heissleiter ein Hundertstel des Werts bei 20 °C. */
const ZIEL: Record<Kenn, number> = { ptc: 70, ntc: 130 };
/** «Auf das Wievielfache»: R warm geteilt durch R bei 20 °C. */
export const vielfach = (r20: number, r: number) => r / r20;
const G42: Task = task({
  id: 'g42', karte: 'temp', stufe: 2, familie: 'bild', title: 'Kennlinie mit logarithmischer Achse lesen', src: `${AP}128/5–8`,
  gen: () => { const art = pick(['ptc', 'ntc'] as const); return { art, t: pick(art === 'ptc' ? [60, 80, 90] : [-20, 50, 80]), ziel: ZIEL[art], o: ord(3) } as G42; },
  draw: (p) => logKennlinie(p.art),
  text: (p) => `Das Bild zeigt die Kennlinie eines Temperaturfühlers. Achtung: Die R-Achse ist nicht gleichmässig geteilt. a) Welches Bauteil ist es? Lies R ab b) bei 20 °C und c) bei ${grad(p.t)}. d) Auf das Wievielfache ändert sich R von 20 °C auf ${grad(p.t)}? (Kleiner als 1 heisst: R sinkt.) e) Bei welcher Temperatur ist R ${p.art === 'ptc' ? 'zehnmal so gross wie' : 'nur noch ein Hundertstel von R'} bei 20 °C?`,
  asks: (p) => {
    const a = kennR(p.art, 20), b = kennR(p.art, p.t);
    return [
      W('a) Bauteil', p.o[0], p.art === 'ptc' ? 'Kaltleiter (PTC)' : 'Heissleiter (NTC)', [
        [p.art === 'ptc' ? 'Heissleiter (NTC)' : 'Kaltleiter (PTC)', p.art === 'ptc' ? 'Ein Heissleiter leitet heiss gut: Sein R sinkt. Hier steigt R.' : 'Ein Kaltleiter leitet kalt gut: Sein R steigt mit der Temperatur. Hier sinkt R.'],
        ['Festwiderstand (Konstantan)', 'Dann wäre die Kennlinie fast waagrecht.'],
      ]),
      { k: 'b) R bei 20 °C', unit: 'Ω', v: a, tol: 0.06, d: 0 }, { k: `c) R bei ${grad(p.t)}`, unit: 'Ω', v: b, tol: 0.06, d: 0 },
      { k: 'd) Vielfaches', unit: '', v: vielfach(a, b), tol: 0.1, d: 3 }, { k: 'e) t', unit: '°C', v: p.ziel, tol: 0.03, d: 0 },
    ];
  },
  fehler: (p) => {
    const a = kennR(p.art, 20), b = kennR(p.art, p.t);
    return [
      { ask: 3, v: a / b, msg: 'Verkehrt herum geteilt. Neuer Wert durch Wert bei 20 °C.' },
      { ask: 3, v: b - a, msg: 'Das ist der Unterschied in Ω. «Auf das Wievielfache» heisst teilen.' },
    ];
  },
  tipps: (p) => ['Lies die Zahlen an der R-Achse. Von 10 zu 100 zu 1000 ist der Abstand immer gleich gross: jedes Mal mal 10.', 'Gehe von der Temperatur senkrecht zur Kurve, dann waagrecht zur R-Achse.', p.art === 'ptc' ? 'Zehnmal R bei 20 °C: Rechne den Wert aus, suche ihn auf der R-Achse und gehe zur Kurve.' : 'Ein Hundertstel von R bei 20 °C: Rechne den Wert aus, suche ihn auf der R-Achse und gehe zur Kurve.'],
  loesung: (p) => {
    const a = kennR(p.art, 20), b = kennR(p.art, p.t), z = kennR(p.art, p.ziel);
    return [
      p.art === 'ptc' ? 'a) R steigt mit der Temperatur: Kaltleiter (PTC). Er leitet kalt gut.' : 'a) R sinkt mit der Temperatur: Heissleiter (NTC). Er leitet heiss gut.',
      `b) Abgelesen: R_20 = ${fmt(a, 0)} Ω`, `c) Abgelesen: R_t = ${fmt(b, 0)} Ω`,
      `d) ${eq('Vielfaches = R_t : R_20')} = ${fmt(b, 0)} Ω : ${fmt(a, 0)} Ω = ${fmt(vielfach(a, b), 3)}`,
      `e) Gesucht ist R = ${p.art === 'ptc' ? `10 · ${fmt(a, 0)} Ω` : `${fmt(a, 0)} Ω : 100`} = ${fmt(z, 0)} Ω. Die Kurve hat diesen Wert bei ${grad(p.ziel)}.`,
    ];
  },
  loesungsbild: (p) => logKennlinie(p.art, { ablesen: [20, p.t, p.ziel] }),
});

type G43 = { U: number; t: number; o: number[][] };
const G43: Task = task({
  id: 'g43', karte: 'temp', stufe: 3, familie: 'kette', title: 'Heizelement, das sich selbst bremst', src: `${AP}132/17–18 (eigene Kennlinie)`,
  gen: erst<G43>({ U: 12, t: 80, o: ord(4) }, () => ({ U: pick([12, 24]), t: pick([60, 70, 80]), o: ord(4) })),
  draw: () => logKennlinie('ptc'),
  text: (p) => `Ein Kaltleiter heizt einen Aussenspiegel. Er liegt fest an ${l('U = ' + p.U + ' V')}. Lies die Widerstände aus der Kennlinie. Wie gross ist die Leistung a) beim Einschalten bei 20 °C und b) bei ${p.t} °C? c) Warum braucht dieses Heizelement keinen Thermostat?`,
  asks: (p) => {
    const P = (t: number) => (p.U * p.U) / kennR('ptc', t);
    return [
      { k: 'a) P bei 20 °C', unit: 'W', v: P(20), tol: 0.06, d: 2 }, { k: `b) P bei ${p.t} °C`, unit: 'W', v: P(p.t), tol: 0.06, d: 3 },
      W('c) Begründung', p.o[0], 'Wird er heiss, steigt R und die Leistung sinkt', [
        ['Wird er heiss, sinkt R und die Leistung sinkt', 'Beim Kaltleiter steigt R mit der Temperatur. Schau auf die Kennlinie.'],
        ['Wird er heiss, steigt R und die Leistung steigt', 'U ist fest. In P = U² : R steht R unten: Grösseres R gibt kleinere Leistung.'],
        ['Wird er heiss, sinkt die Spannung am Heizelement', 'Die Spannung bleibt fest. Nur R ändert sich.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.U / 50, msg: 'Das ist der Strom U : R. Für die Leistung: P = U² : R.' },
    { ask: 1, v: p.U / kennR('ptc', p.t), msg: 'Das ist der Strom U : R. Für die Leistung: P = U² : R.' },
    { ask: 1, v: (p.U * p.U * kennR('ptc', p.t)) / 1000, msg: 'P = U² : R, nicht U² · R.' },
  ],
  tipps: () => ['Lies zuerst R bei beiden Temperaturen ab. Achtung, die R-Achse ist logarithmisch.', 'U ist fest, R kennst du: P = U² : R.', 'Vergleiche die zwei Leistungen: Was passiert, wenn das Element wärmer wird?'],
  loesung: (p) => {
    const a = kennR('ptc', 20), b = kennR('ptc', p.t);
    return [
      `Formel ohne Zahlen: ${eq('P = U² : R')}`,
      `a) R = ${fmt(a, 0)} Ω: ${eq(`P = (${p.U} V)² : ${fmt(a, 0)} Ω = ${fmt((p.U * p.U) / a, 2)} W`)}`,
      `b) R = ${fmt(b, 0)} Ω: ${eq(`P = (${p.U} V)² : ${fmt(b, 0)} Ω = ${fmt((p.U * p.U) / b, 3)} W`)}`,
      'c) Je wärmer, desto grösser R und desto kleiner die Leistung. Das Element regelt sich selbst.',
    ];
  },
  loesungsbild: (p) => logKennlinie('ptc', { ablesen: [20, p.t] }),
});

// ---------- g44: Glühlampe kalt und heiss ----------
type G44 = { u1: number; i1: number; u2: number; i2: number; t: number };
export const lampe = (p: G44) => {
  const rk = p.u1 / (p.i1 / 1000), rh = p.u2 / p.i2;
  return { rk, rh, v: rh / rk, a: (rh - rk) / (rk * (p.t - 20)), ein: p.u2 / rk };
};
const G44: Task = task({
  id: 'g44', karte: 'temp', stufe: 3, familie: 'kette', knobel: true, title: 'Glühlampe: kalt und heiss gemessen', src: `${AP}130/15`,
  gen: erst<G44>({ u1: 1, i1: 12.5, u2: 230, i2: 0.26, t: 2700 }, () => pick<G44>([
    { u1: 0.1, i1: 200, u2: 12, i2: 1.75, t: 2600 }, { u1: 0.1, i1: 250, u2: 12, i2: 2.5, t: 2700 }, { u1: 1, i1: 9, u2: 230, i2: 0.18, t: 2500 }, { u1: 0.2, i1: 100, u2: 24, i2: 0.9, t: 2600 },
  ])),
  draw: (p) => versuchsTabelle(['Messung', 'U', 'I', 'Faden'], [['kalt', `${fmt(p.u1)} V`, `${fmt(p.i1)} mA`, '20 °C'], ['heiss', `${p.u2} V`, `${fmt(p.i2)} A`, `${p.t} °C`]], 'Zwei Messungen an einer Glühlampe'),
  text: () => 'Eine Glühlampe wurde zweimal gemessen: mit ganz kleiner Spannung (der Faden bleibt kalt) und im Betrieb. Berechne a) R_kalt, b) R_heiss, c) das Verhältnis R_heiss : R_kalt und d) den mittleren Temperaturkoeffizienten α. e) Wie gross ist der Strom im ersten Moment, wenn man die kalte Lampe an die Betriebsspannung schaltet?',
  asks: (p) => {
    const r = lampe(p);
    return [
      { k: 'a) R_kalt', unit: 'Ω', v: r.rk }, { k: 'b) R_heiss', unit: 'Ω', v: r.rh }, { k: 'c) Verhältnis', unit: '', v: r.v, d: 1, tol: 0.02 },
      { k: 'd) α', unit: '1/K', v: r.a, d: 5, tol: 0.02 }, { k: 'e) I beim Einschalten', unit: 'A', v: r.ein, d: 2 },
    ];
  },
  fehler: (p) => {
    const r = lampe(p);
    return [
      { ask: 0, v: p.u1 / p.i1, msg: 'I in A einsetzen: mA : 1000.' },
      { ask: 2, v: 1 / r.v, msg: 'Verkehrt herum: R_heiss geteilt durch R_kalt.' },
      { ask: 3, v: r.rh / (r.rk * (p.t - 20)), msg: 'In die Formel gehört die Änderung ΔR = R_heiss − R_kalt, nicht R_heiss.' },
      { ask: 3, v: (r.rh - r.rk) / (r.rh * (p.t - 20)), msg: 'Bezugswert ist R_20, also R_kalt.' },
      { ask: 4, v: p.i2, msg: 'Das ist der Betriebsstrom. Beim Einschalten ist der Faden noch kalt: U : R_kalt.' },
    ];
  },
  tipps: () => ['Zweimal Ohmsches Gesetz: R = U : I. Strom in A.', 'ΔR = α · R_20 · Δt umstellen: α = ΔR : (R_20 · Δt). R_20 ist R_kalt.', 'Im ersten Moment gilt noch R_kalt, aber schon die volle Spannung.'],
  loesung: (p) => {
    const r = lampe(p), dt = p.t - 20;
    return [
      `a) ${eq(`R_kalt = U : I = ${fmt(p.u1)} V : ${fmt(p.i1 / 1000, 4)} A = ${fmt(r.rk)} Ω`)}`,
      `b) ${eq(`R_heiss = ${p.u2} V : ${fmt(p.i2)} A = ${fmt(r.rh)} Ω`)}`,
      `c) ${eq(`R_heiss : R_kalt = ${fmt(r.v, 1)}`)}. Der heisse Faden hat rund ${fmt(r.v, 0)}-mal mehr Widerstand.`,
      `d) ${eq('α = (R_heiss − R_kalt) : (R_kalt · Δt)')} = ${fmt(r.rh - r.rk)} Ω : (${fmt(r.rk)} Ω · ${dt} K) = ${fmt(r.a, 5)} 1/K`,
      `e) ${eq(`${m('I')} = ${l('U')} : R_kalt = ${p.u2} V : ${fmt(r.rk)} Ω = ${m(fmt(r.ein) + ' A')}`)}. Darum brennen Glühlampen meist beim Einschalten durch.`,
    ];
  },
});

// ---------- g45: R_20 rückwärts, Erwärmung für x % ----------
type G45 = { R: number; t: number; pr: number };
const A_CU = 0.0039;
export const r20Aus = (R: number, t: number, a: number) => R / (1 + a * (t - 20));
/** Erwärmung in K, bei der R um pr % steigt. */
export const dtProzent = (pr: number, a: number) => pr / 100 / a;
const G45: Task = task({
  id: 'g45', karte: 'temp', stufe: 2, familie: 'umgekehrt', title: 'Nur warm gemessen', src: `${AP}128/9–12 (eigene Werte)`,
  gen: erst<G45>({ R: 58, t: 70, pr: 5 }, () => ({ R: pick([24, 36, 58, 86, 120, 145]), t: pick([60, 70, 80, 90, 100]), pr: pick([5, 8, 10, 15, 20]) })),
  text: (p) => `Ein Motor läuft seit Stunden. Seine Kupferwicklung ist ${p.t} °C warm und hat jetzt R_t = ${p.R} Ω. Den Temperaturkoeffizienten α von Kupfer holst du aus dem Tabellenbuch. a) Welchen Widerstand R_20 hat die Wicklung bei 20 °C? b) Der Motorschutz soll auslösen, wenn der Widerstand ${p.pr} % grösser ist als R_20. Bei welcher Erwärmung Δt passiert das? c) Welche Temperatur t hat die Wicklung dann?`,
  asks: (p) => { const dt = dtProzent(p.pr, A_CU); return [{ k: 'a) R_20', unit: 'Ω', v: r20Aus(p.R, p.t, A_CU) }, { k: 'b) Δt', unit: 'K', v: dt, d: 1 }, { k: 'c) t', unit: '°C', v: dt + 20, d: 1 }]; },
  fehler: (p) => {
    const dt = dtProzent(p.pr, A_CU);
    return [
      { ask: 0, v: p.R * (1 + A_CU * (p.t - 20)), msg: 'Du hast vorwärts gerechnet. Kalt ist R kleiner: durch die Klammer teilen.' },
      { ask: 0, v: p.R * (1 - A_CU * (p.t - 20)), msg: 'α bezieht sich auf R_20, nicht auf den warmen Wert. Teile durch (1 + α · Δt).' },
      { ask: 0, v: p.R / (1 + A_CU * p.t), msg: 'Δt ist die Temperatur minus 20 °C.' },
      { ask: 1, v: p.pr / A_CU, msg: `${p.pr} % heisst ${fmt(p.pr / 100)}.` },
      { ask: 2, v: dt, msg: 'Das ist die Erwärmung. Die Temperatur ist 20 °C mehr.' },
    ];
  },
  tipps: () => ['R_t = R_20 · (1 + α · Δt). Gesucht ist zuerst R_20.', 'R_20 = R_t : (1 + α · Δt), Δt ab 20 °C. Für b) brauchst du R_20 nicht: ΔR : R_20 = α · Δt.', 'α von Kupfer: Tabellenbuch, Tabelle «Temperaturkoeffizient» beim Widerstand (0,0039 1/K).'],
  loesung: (p) => {
    const r = r20Aus(p.R, p.t, A_CU), dt = dtProzent(p.pr, A_CU);
    return [
      `<b>Gegeben:</b> R_t = ${p.R} Ω, t = ${p.t} °C, α = 0,0039 1/K (Tabellenbuch, Kupfer). <b>Gesucht:</b> R_20, Δt, t.`,
      `a) ${eq('R_20 = R_t : (1 + α · Δt)')} = ${p.R} Ω : (1 + 0,0039 1/K · ${p.t - 20} K) = ${fmt(r)} Ω`,
      `b) ${eq('Δt = (ΔR : R_20) : α')} = ${fmt(p.pr / 100)} : 0,0039 1/K = ${fmt(dt, 1)} K. Das gilt für jede Kupferspule, egal wie gross R_20 ist.`,
      `c) ${eq(`t = 20 °C + ${fmt(dt, 1)} K = ${fmt(dt + 20, 1)} °C`)}`,
    ];
  },
});

// ---------- g46: Rundspule ----------
type G46 = { d: number; b: number; z: number; d2: number; lack: number };
/** d Körper, b Breite, h Wickelhöhe, d2 Draht mit Lack, lack Dicke der Schicht (alles mm). */
export const spule = (d: number, b: number, h: number, d2: number, lack: number, rho = RHO_TB.Cu as number) => {
  const z = Math.floor(h / d2 + 1e-9), n1 = Math.floor(b / d2 + 1e-9), dm = d + h, L = (Math.PI * dm * z * n1) / 1000, dcu = d2 - 2 * lack, A = kreis(dcu);
  return { z, n1, dm, L, dcu, A, R: (rho * L) / A };
};
const G46: Task = task({
  id: 'g46', karte: 'widerstand', stufe: 3, familie: 'kette', knobel: true, title: 'Relaisspule: Wie viel Draht, wie viel Ohm?', src: `${AP}127/13–14 (eigene Werte)`,
  gen: erst<G46>({ d: 12, b: 32, z: 20, d2: 0.4, lack: 0.02 }, () => {
    const [d2, lack] = pick([[0.25, 0.015], [0.4, 0.02], [0.5, 0.025], [0.8, 0.03], [1, 0.04]]);
    return { d: pick([8, 10, 12, 16, 20]), b: pick([30, 32, 36, 40, 50]), z: pick([8, 10, 12, 16, 20]), d2, lack };
  }),
  draw: (p) => rundspule({ b: `b = ${p.b} mm`, d: `⌀ d = ${p.d} mm`, h: `h = ${fmt(p.z * p.d2)} mm`, d2: `d_2 = ${fmt(p.d2)} mm`, lack: `${fmt(p.lack, 3)} mm` }),
  text: (p) => `Du konstruierst eine Relaisspule. Der Spulenkörper ist ganz mit lackiertem Kupferdraht bewickelt (${l(`d_2 = ${fmt(p.d2)} mm`)} mit Lack). Lies die Masse im Bild. ρ von Kupfer holst du aus dem Tabellenbuch. Berechne a) die Anzahl Lagen z, b) die Windungen pro Lage N_1, c) den mittleren Windungsdurchmesser d_m, d) die Drahtlänge l und e) den Widerstand R bei 20 °C.`,
  asks: (p) => {
    const s = spule(p.d, p.b, p.z * p.d2, p.d2, p.lack);
    return [exaktNum({ k: 'a) z', unit: 'Lagen', v: s.z }), exaktNum({ k: 'b) N_1', unit: 'Windungen', v: s.n1 }), { k: 'c) d_m', unit: 'mm', v: s.dm, d: 1 }, { k: 'd) l', unit: 'm', v: s.L, d: 1 }, { k: 'e) R', unit: 'Ω', v: s.R, d: 2 }];
  },
  fehler: (p) => {
    const h = p.z * p.d2, s = spule(p.d, p.b, h, p.d2, p.lack), N = s.z * s.n1;
    return [
      { ask: 2, v: p.d + 2 * h, msg: 'Das ist der Aussendurchmesser D. Der mittlere liegt zwischen d und D: d_m = d + h.' },
      { ask: 3, v: (Math.PI * p.d * N) / 1000, msg: 'Nur die innerste Lage hat den Durchmesser d. Nimm den mittleren Durchmesser d_m.' },
      { ask: 3, v: (Math.PI * s.dm * s.n1) / 1000, msg: 'Das ist nur eine Lage. Mal Anzahl Lagen z.' },
      { ask: 3, v: Math.PI * s.dm * N, msg: 'Das sind mm. In m: durch 1000.' },
      { ask: 4, v: (RHO_TB.Cu * s.L) / kreis(p.d2), msg: 'Der Lack leitet nicht. Kupferdurchmesser = d_2 minus zweimal die Lackschicht.' },
      { ask: 4, v: (RHO_TB.Cu * s.L) / kreis(p.d2 - p.lack), msg: 'Der Lack ist auf beiden Seiten: zweimal abziehen.' },
    ];
  },
  tipps: () => ['Lagen: Wie oft passt der Draht in die Höhe h? Windungen pro Lage: Wie oft passt er in die Breite b? Nur ganze Windungen zählen.', 'Mittlerer Durchmesser d_m = d + h. Eine Windung ist im Mittel π · d_m lang. Also l = π · d_m · z · N_1.', `Für R zählt nur das Kupfer: d_Cu = d_2 − 2 · Lack. Dann R = ρ · l : A. ${TB_RHO}`],
  loesung: (p) => {
    const h = p.z * p.d2, s = spule(p.d, p.b, h, p.d2, p.lack);
    return [
      `a) ${eq(`z = h : d_2 = ${fmt(h)} mm : ${fmt(p.d2)} mm = ${s.z}`)}`,
      `b) ${eq(`N_1 = b : d_2 = ${p.b} mm : ${fmt(p.d2)} mm = ${fmt(p.b / p.d2, 1)}`)}${Number.isInteger(+(p.b / p.d2).toFixed(6)) ? '' : ` → ${s.n1} ganze Windungen`}`,
      `c) ${eq(`d_m = d + h = ${p.d} mm + ${fmt(h)} mm = ${fmt(s.dm, 1)} mm`)}`,
      `d) ${eq('l = π · d_m · z · N_1')} = π · ${fmt(s.dm, 1)} mm · ${s.z} · ${s.n1} = ${fmt(s.L * 1000, 0)} mm = ${fmt(s.L, 1)} m`,
      `e) ${eq(`d_Cu = d_2 − 2 · Lack = ${fmt(s.dcu, 3)} mm`)}, ${eq(`A = π · d_Cu² : 4 = ${fmt(s.A, 4)} mm²`)}, ${eq(`R = ρ · l : A = ${RHO_CU} Ω · mm²/m · ${fmt(s.L, 1)} m : ${fmt(s.A, 4)} mm² = ${fmt(s.R)} Ω`)}`,
    ];
  },
  loesungsbild: (p) => rundspule({ b: `b = ${p.b} mm`, d: `⌀ d = ${p.d} mm`, h: `h = ${fmt(p.z * p.d2)} mm`, d2: `d_2 = ${fmt(p.d2)} mm`, lack: `${fmt(p.lack, 3)} mm`, dm: `d_m = ${fmt(p.d + p.z * p.d2, 1)}` }),
});

// ---------- g47: Formel herleiten ----------
type G47 = { L: number; R: number; o: number[][] };
/** Widerstand eines runden Drahts direkt aus dem Durchmesser. */
export const rAusD = (rho: number, L: number, d: number) => (4 * rho * L) / (Math.PI * d * d);
export const dAusR = (rho: number, L: number, R: number) => Math.sqrt((4 * rho * L) / (Math.PI * R));
const G47: Task = task({
  id: 'g47', karte: 'widerstand', stufe: 2, familie: 'umgekehrt', title: 'Formel herleiten: R direkt aus dem Durchmesser', src: `${AP}127/17–20`,
  gen: erst<G47>({ L: 50, R: 0.8, o: ord(5, 4) }, () => ({ L: pick([20, 30, 50, 80, 100, 120]), R: pick([0.2, 0.4, 0.5, 0.8, 1.2, 2]), o: ord(5, 4) })),
  text: (p) => `Du kennst ${eq('R = ρ · l : A')} und ${eq('A = π · d² : 4')}. Setze die zweite Formel in die erste ein und fasse zusammen. Mach es zuerst auf einem Blatt. a) Welche Formel für R stimmt? b) Wie lautet die Formel für den Leitwert G? c) Probe: Ein Kupferdraht von ${l(p.L + ' m')} soll genau R = ${fmt(p.R)} Ω haben. Stelle deine Formel nach d um und berechne d. ρ holst du aus dem Tabellenbuch.`,
  asks: (p) => [
    W('a) R =', p.o[0], '4 · ρ · l : (π · d²)', [
      ['π · ρ · l · d² : 4', 'Durch einen Bruch teilt man, indem man mit dem Kehrwert malnimmt. π · d² muss unten stehen.'],
      ['ρ · l : (4 · π · d²)', 'Die 4 steht bei A unten. Beim Teilen durch A kommt sie nach oben.'],
      ['4 · ρ · l : (π · d)', 'In A steht d², nicht d.'],
      ['4 · π · ρ · l : d²', 'π steht bei A oben. Beim Teilen durch A kommt es nach unten.'],
    ]),
    W('b) G =', p.o[1], 'A : (ρ · l)', [
      ['ρ · l : A', 'Das ist R. G ist der Kehrwert.'],
      ['ρ · A : l', 'Kehrwert heisst: Zähler und Nenner ganz tauschen. ρ und l kommen nach unten.'],
      ['l : (ρ · A)', 'Ein langer Draht leitet schlechter. l muss unten stehen.'],
    ]),
    { k: 'c) d', unit: 'mm', v: dAusR(RHO_TB.Cu, p.L, p.R), d: 3 },
  ],
  fehler: (p) => {
    const d = dAusR(RHO_TB.Cu, p.L, p.R);
    return [
      { ask: 2, v: d * d, msg: 'Das ist d². Zieh noch die Wurzel.' },
      { ask: 2, v: (RHO_TB.Cu * p.L) / p.R, msg: 'Das ist der Querschnitt A in mm². Gefragt ist der Durchmesser.' },
      { ask: 2, v: d / 2, msg: 'Die 4 gehört nach oben: d = √(4 · ρ · l : (π · R)).' },
    ];
  },
  tipps: () => ['Schreibe R = ρ · l : (π · d² : 4). Teilen durch einen Bruch: mal Kehrwert.', 'R = ρ · l · 4 : (π · d²). Und G = 1 : R.', `Umstellen: d² = 4 · ρ · l : (π · R), dann Wurzel. ${TB_RHO}`],
  loesung: (p) => [
    `a) ${eq('R = ρ · l : (π · d² : 4) = 4 · ρ · l : (π · d²)')}`,
    `b) ${eq('G = 1 : R = A : (ρ · l)')}`,
    `c) ${eq('d = √(4 · ρ · l : (π · R))')} = √(4 · ${RHO_CU} Ω · mm²/m · ${p.L} m : (π · ${fmt(p.R)} Ω)) = ${fmt(dAusR(RHO_TB.Cu, p.L, p.R), 3)} mm`,
    `Kontrolle: ${eq(`A = ρ · l : R = ${fmt((RHO_TB.Cu * p.L) / p.R, 3)} mm²`)} gibt den gleichen Durchmesser.`,
  ],
});

// ---------- g48: Vorsätze von Femto bis Mega ----------
type G48 = { a: number; b: number; c: number; u: number; r: number; f: number; o: number[][] };
/** Strom in µA aus kV und MΩ. */
export const tastkopf = (kV: number, MO: number) => (1000 * kV) / MO;
const G48: Task = task({
  id: 'g48', karte: 'strom', stufe: 2, familie: 'rechnen', title: 'Vorsätze: von Femto bis Mega', src: `${AP}124/5–6, 125/3–4, 129/3`,
  gen: erst<G48>({ a: 200, b: 400, c: 400, u: 25, r: 200, f: 20, o: ord(5) }, () => ({ a: pick([12, 50, 120, 200]), b: pick([16, 110, 220, 380]), c: pick([50, 250, 400, 750]), u: pick([10, 15, 25, 30]), r: pick([100, 200, 500]), f: pick([5, 20, 60]), o: ord(5) })),
  draw: (p) => versuchsTabelle(['Wo?', 'Wert', 'gesucht in'], [['Schmelzofen', `${p.a} kA`, 'A'], ['Fernleitung', `${p.b} kV`, 'V'], ['Antenne', `${p.c} µV`, 'mV'], ['Verstärker', `${p.f} fA`, 'A']], 'Elektrische Grössen mit Vorsätzen'),
  text: (p) => `Rechne die Werte aus der Tabelle um: a) Strom im Schmelzofen in A, b) Spannung der Fernleitung in V, c) Antennenspannung in mV. d) Wie schreibst du ${p.f} fA in A? e) Ein Tastkopf für Hochspannung hat ${p.r} MΩ und liegt an ${p.u} kV. Wie viele µA fliessen?`,
  asks: (p) => [
    exaktNum({ k: 'a) I', unit: 'A', v: p.a * 1000 }), exaktNum({ k: 'b) U', unit: 'V', v: p.b * 1000 }), exaktNum({ k: 'c) U', unit: 'mV', v: p.c / 1000, d: 3 }),
    W(`d) ${p.f} fA =`, p.o[0], `${p.f} · 10⁻¹⁵ A`, [
      [`${p.f} · 10⁻¹² A`, '10⁻¹² ist Piko (p). Femto ist noch eine Stufe kleiner.'],
      [`${p.f} · 10⁻⁹ A`, '10⁻⁹ ist Nano (n).'],
      [`${p.f} · 10⁻⁶ A`, '10⁻⁶ ist Mikro (µ).'],
      [`${p.f} · 10¹⁵ A`, 'Femto macht die Zahl winzig. Der Exponent muss negativ sein.'],
    ]),
    { k: 'e) I', unit: 'µA', v: tastkopf(p.u, p.r), d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.a / 1000, msg: 'Kilo heisst mal 1000. In A wird die Zahl grösser.' }, { ask: 1, v: p.b / 1000, msg: 'Kilo heisst mal 1000. In V wird die Zahl grösser.' },
    { ask: 2, v: p.c * 1000, msg: 'mV ist die grössere Einheit. Die Zahl wird kleiner: durch 1000.' },
    { ask: 4, v: p.u / p.r, msg: 'kV : MΩ gibt mA. In µA noch mal 1000.' },
  ],
  tipps: () => ['Die Treppe: M (10⁶), k (10³), 1, m (10⁻³), µ (10⁻⁶), n (10⁻⁹), p (10⁻¹²), f (10⁻¹⁵). Jede Stufe ist Faktor 1000.', 'Zur kleineren Einheit: Zahl mal 1000. Zur grösseren: Zahl durch 1000.', 'I = U : R. kV durch MΩ gibt mA, mal 1000 gibt µA.'],
  loesung: (p) => [
    `a) ${eq(`${p.a} kA = ${p.a} · 1000 A = ${fmt(p.a * 1000)} A`)}`, `b) ${eq(`${p.b} kV = ${p.b} · 1000 V = ${fmt(p.b * 1000)} V`)}`,
    `c) ${eq(`${p.c} µV = ${p.c} : 1000 mV = ${fmt(p.c / 1000, 3)} mV`)}`, `d) Femto (f) = 10⁻¹⁵: ${p.f} fA = ${p.f} · 10⁻¹⁵ A`,
    `e) ${eq(`${m('I')} = ${l('U')} : R = ${p.u} · 10³ V : (${p.r} · 10⁶ Ω) = ${m(fmt(tastkopf(p.u, p.r), 1) + ' µA')}`)}`,
  ],
});

// ---------- g49: Ω · cm ----------
type G49 = { rho: number; L: number; b: number; h: number; o: number[][] };
/** 1 Ω · cm = 10 000 Ω · mm²/m */
export const ausOhmCm = (rho: number) => rho * 1e4;
const G49: Task = task({
  id: 'g49', karte: 'widerstand', stufe: 2, familie: 'rechnen', title: 'Kohlebürste: ρ in Ω · cm', src: `${AP}127/15–16, 127/23 (eigene Situation)`,
  gen: erst<G49>({ rho: 0.004, L: 20, b: 6, h: 10, o: ord(4) }, () => ({ rho: pick([0.001, 0.002, 0.003, 0.004, 0.005]), L: pick([12, 16, 20, 25, 30]), b: pick([5, 6, 8]), h: pick([10, 12, 15]), o: ord(4) })),
  text: (p) => `Im Datenblatt einer Kohlebürste für einen Motor steht ρ = ${fmt(p.rho, 3)} Ω · cm (Herstellerangabe). Dein Tabellenbuch rechnet in Ω · mm²/m. a) Wie viel ist 1 Ω · cm in Ω · mm²/m? b) Rechne ρ der Bürste um. c) Der Strom fliesst der Länge nach durch die Bürste: ${l('l = ' + p.L + ' mm')}, Querschnitt ${l(`${p.b} mm × ${p.h} mm`)}. Wie gross ist R in mΩ? Mach eine Skizze.`,
  asks: (p) => [
    W('a) 1 Ω · cm', p.o[0], "10'000 Ω · mm²/m", [['100 Ω · mm²/m', 'Du hast nur eine Umrechnung gemacht. 1 Ω · cm = 1 Ω · cm²/cm: cm² in mm² gibt mal 100, und 1 : cm in 1 : m gibt nochmals mal 100.'], ['10 Ω · mm²/m', 'cm in mm reicht nicht. Schreibe 1 Ω · cm = 1 Ω · cm²/cm und rechne oben und unten um.'], ['0,0001 Ω · mm²/m', 'Das ist die Gegenrichtung: 1 Ω · mm²/m = 0,0001 Ω · cm.']]),
    { k: 'b) ρ', unit: 'Ω · mm²/m', v: ausOhmCm(p.rho), d: 1 }, { k: 'c) R', unit: 'mΩ', v: (ausOhmCm(p.rho) * p.L) / (p.b * p.h), d: 2 },
  ],
  fehler: (p) => [
    { ask: 1, v: p.rho * 100, msg: 'Zweimal Faktor 100: einmal für cm² → mm², einmal für 1 : cm → 1 : m.' },
    { ask: 1, v: p.rho / 1e4, msg: 'Verkehrte Richtung: Von Ω · cm nach Ω · mm²/m mal 10 000.' },
    { ask: 2, v: (ausOhmCm(p.rho) * p.L) / (p.b * p.h) / 1000, msg: 'Das ist R in Ω. Gefragt sind mΩ.' },
    { ask: 2, v: 1000 * (ausOhmCm(p.rho) * p.L) / (p.b * p.h), msg: 'l gehört in m in die Formel, nicht in mm.' },
  ],
  tipps: () => ['Trick: 1 Ω · cm = 1 Ω · cm² : cm.', '1 cm² = 100 mm² und 1 cm = 0,01 m. Also 100 : 0,01.', 'R = ρ · l : A mit l in m und A in mm². Zum Schluss mal 1000 für mΩ.'],
  loesung: (p) => [
    `a) ${eq("1 Ω · cm = 1 Ω · cm² : cm = 1 Ω · 100 mm² : 0,01 m = 10'000 Ω · mm²/m")}`,
    `b) ${eq(`ρ = ${fmt(p.rho, 3)} · 10'000 Ω · mm²/m = ${fmt(ausOhmCm(p.rho), 1)} Ω · mm²/m`)}`,
    `c) ${eq('R = ρ · l : A')} = ${fmt(ausOhmCm(p.rho), 1)} Ω · mm²/m · ${fmt(p.L / 1000, 3)} m : ${p.b * p.h} mm² = ${fmt((ausOhmCm(p.rho) * p.L) / (p.b * p.h) / 1000, 5)} Ω = ${fmt((ausOhmCm(p.rho) * p.L) / (p.b * p.h), 2)} mΩ`,
    'Zum Vergleich: Kupfer hat ρ = ' + RHO_CU + ' Ω · mm²/m. Kohle leitet also viel schlechter.',
  ],
});

// ---------- g50: Vorzeichen des Stroms ----------
type G50 = { ein: number; aus: number; tl: number; te: number; o: number[][] };
const G50: Task = task({
  id: 'g50', karte: 'strom', stufe: 1, familie: 'bild', title: 'Was bedeutet ein negativer Strom?', src: `${AP}124/7–8`,
  gen: erst<G50>({ ein: 2, aus: 1, tl: 4, te: 5, o: ord(4) }, () => { const [ein, aus] = pick([[2, 1], [3, 2], [1, 2], [3, 1]]); /* aus höchstens 2: bei −3 A läge «entladen» auf den Zahlen der Zeitachse */ return { ein, aus, tl: pick([3, 4, 5]), te: pick([3, 4, 5]), o: ord(4) }; }),
  draw: (p) => ladeDiagramm(p.ein, p.aus, p.tl, p.te),
  text: (p) => `Ein Akku wird geladen und danach entladen. Der Bezugspfeil des Stroms zeigt beim Laden in den Akku hinein. a) Was bedeutet der Wert −${p.aus} A beim Entladen? b) Jemand dreht den Bezugspfeil um. Welchen Wert hat dann der Ladestrom (mit Vorzeichen)?`,
  asks: (p) => [
    W('a) Das Minus heisst', p.o[0], 'Der Strom fliesst gegen den Bezugspfeil', [
      ['Der Strom ist kleiner als null, es fliesst keiner', `Es fliessen ${p.aus} A. Das Vorzeichen sagt nur etwas über die Richtung.`],
      ['Der Strom nimmt im Lauf der Zeit immer mehr ab', 'Der Wert bleibt gleich (waagrechte Linie). Das Minus zeigt die Richtung.'],
      ['Der Akku ist falsch angeschlossen und defekt', 'Entladen ist normal: Der Strom fliesst jetzt aus dem Akku heraus.'],
    ]),
    { k: 'b) Ladestrom', unit: 'A', v: -p.ein, neg: true, d: 0 },
  ],
  fehler: (p) => [{ ask: 1, v: p.ein, msg: 'Der Strom fliesst jetzt gegen den neuen Bezugspfeil. Also bekommt er ein Minus.' }, ...(p.aus === p.ein ? [] : [{ ask: 1, v: -p.aus, msg: 'Das ist der Entladestrom. Gefragt ist der Ladestrom.' }])],
  tipps: () => ['Der Bezugspfeil legt fest, welche Richtung positiv zählt.', 'Fliesst der Strom gegen den Pfeil, bekommt er ein Minus. Der Betrag bleibt gleich.', 'Pfeil umdrehen: Alle Vorzeichen kehren sich um.'],
  loesung: (p) => [
    `a) Positiv zählt in den Akku hinein. −${p.aus} A heisst: ${p.aus} A fliessen heraus, gegen den Bezugspfeil.`,
    `b) Neuer Bezugspfeil umgekehrt: ${eq(`${m('I_neu')} = −${m('I_alt')} = −${p.ein} A`)}. Der Akku wird trotzdem gleich geladen.`,
  ],
});

export const AUFGABEN_ABWECHSLUNG: Task[] = sauber([G40, G41, G42, G43, G44, G45, G46, G47, G48, G49, G50]);
