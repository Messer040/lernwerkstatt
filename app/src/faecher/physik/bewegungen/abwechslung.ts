// «Abwechslung Runde 1» Bewegungen (22.12.2026): bewusst andere Aufgabenformen (Messtabellen, nur Text mit eigener Skizze,
// v_c und f selbst aus dem Tabellenbuch holen, Graphen zuordnen, begründen).
// Basis: Tabellenbuch Metall S. 30–31 (Formeln), S. 345 (Schnittdaten beim Bohren).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 2.3.1.1, 2.3.2 und 3.2.1. Eigene Texte und Bilder.
import { task, type Task } from '../../../core/types';
import { eq, l, m as gr, v as w } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { TB_BOHREN, TB_D } from '../../fertigung/bohren/rechnen';
import * as D from '../../mathe/diagramme/bilder';
import * as R from './bilder';
import * as A from './bilder-abwechslung';

const AP = 'nach Arbeitsbuch Physik ';
const minus = (x: number, d?: number) => fmt(x, d).replace('-', '−');
const vz = (x: number, d?: number) => (x > 0 ? '+' : '') + minus(x, d);
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- v58: Tacho prüfen (Tabelle) ----------
interface Fahrt { n: string; s: number; t: number; a: number }
interface P58 { z: Fahrt[]; o: number[][] }
/** tatsächliche Geschwindigkeit in km/h */
const vt58 = (f: Fahrt) => (f.s / f.t) * 3.6;
/** Anzeigefehler in %, tatsächliche Geschwindigkeit = 100 % */
export const anzeigefehler = (a: number, v: number) => ((a - v) / v) * 100;
const f58 = (f: Fahrt) => anzeigefehler(f.a, vt58(f));
const tief = (p: P58) => p.z.findIndex((f) => f58(f) < 0);
const hoch = (p: P58) => p.z.findIndex((f) => f58(f) > 0);
const V58 = task<P58>({
  id: 'v58', karte: 'gerade', stufe: 2, familie: 'rechnen', title: 'Teststrecke: Wie falsch zeigt der Tacho?', src: `${AP}32/5–6`,
  // Auto und Velo: Buchwerte 32/5 und 32/6, Roller eigener Wert
  gen: erst<P58>({ z: [{ n: 'Auto', s: 1000, t: 63, a: 60 }, { n: 'Velo', s: 200, t: 34, a: 20 }, { n: 'Roller', s: 500, t: 42, a: 45 }], o: ord(3) }, () => {
    for (;;) {
      const lo = pick([0, 1, 2]);
      const z = [{ n: 'Auto', s: 1000, a: pick([50, 80, 100]) }, { n: 'Velo', s: 200, a: pick([18, 24, 25]) }, { n: 'Roller', s: 500, a: pick([40, 45, 30]) }]
        .map((f, i) => ({ ...f, t: Math.round((f.s * 3.6) / (f.a / (1 + (i === lo ? -1 : 1) * pick([0.04, 0.05, 0.06, 0.08])))) }));
      const F = z.map(f58);
      if (F.every((x, i) => Math.abs(x) > 3 && Math.abs(x) < 10 && x < 0 === (i === lo))) return { z, o: ord(3) };
    }
  }),
  text: (p) => `Drei Fahrzeuge fahren gleichmässig über eine Teststrecke. Die Zeit wird gestoppt. Der Fahrer liest dabei den Tacho ab.${
    tab(['Fahrzeug', 's in m', 't in s', 'Tacho in km/h'], p.z.map((f) => [f.n, String(f.s), String(f.t), String(f.a)]))}Der Anzeigefehler sagt, um wie viel % der Tacho zu viel (+) oder zu wenig (−) zeigt. Die tatsächliche Geschwindigkeit ist 100 %. Rechne v auf 2 Stellen nach dem Komma.`,
  asks: (p) => {
    const h = p.z[hoch(p)], t = p.z[tief(p)], rest = p.z.filter((f) => f !== t);
    return [
      { k: `a) ${h.n}: v tatsächlich`, unit: 'km/h', v: vt58(h), d: 2 },
      { k: `b) ${h.n}: Anzeigefehler`, unit: '%', v: f58(h), d: 2, tol: 0.022 },
      W('c) Zu wenig zeigt der Tacho beim', p.o[0], t.n, rest.map((f) => [f.n, `${f.n}: tatsächlich ${fmt(vt58(f), 2)} km/h, der Tacho zeigt ${f.a} km/h. Das ist zu viel.`])),
      { k: 'd) Anzeigefehler dort (mit Vorzeichen)', unit: '%', v: f58(t), d: 2, tol: 0.022, neg: true },
    ];
  },
  fehler: (p) => {
    const h = p.z[hoch(p)], t = p.z[tief(p)];
    return [
      { ask: 0, v: h.s / h.t, msg: 'Das sind m/s. Mal 3,6 gibt km/h.' },
      { ask: 1, v: ((h.a - vt58(h)) / h.a) * 100, msg: 'Du hast durch die Anzeige geteilt. 100 % ist die tatsächliche Geschwindigkeit.' },
      { ask: 1, v: h.a - vt58(h), msg: 'Das ist der Unterschied in km/h. Teile noch durch v und nimm mal 100 %.' },
      { ask: 3, v: ((t.a - vt58(t)) / t.a) * 100, msg: 'Du hast durch die Anzeige geteilt. 100 % ist die tatsächliche Geschwindigkeit.' },
    ];
  },
  tipps: () => ['Die gestoppte Zeit gibt die wahre Geschwindigkeit: v = s : t. Der Tacho ist nur die Anzeige.', 'm/s mal 3,6 gibt km/h. Dann vergleichen: Welche Anzeige ist kleiner als v?', 'Anzeigefehler = (Anzeige − v) : v · 100 %.'],
  loesung: (p) => {
    const h = p.z[hoch(p)], t = p.z[tief(p)];
    const zeile = (f: Fahrt) => eq(`${w('v')} = ${l(`${f.s} m`)} : ${f.t} s · 3,6 = ${w(`<b>${fmt(vt58(f), 2)} km/h</b>`)}`);
    const fz = (f: Fahrt) => eq(`(${f.a} − ${fmt(vt58(f), 2)}) : ${fmt(vt58(f), 2)} · 100 % = <b>${vz(f58(f), 2)} %</b>`);
    return [
      eq(`${w('v')} = ${l('s')} : t`),
      `Dazu: ${eq(`Fehler = (${w('v_Anzeige')} − ${w('v')}) : ${w('v')} · 100 %`)}`,
      `a) ${h.n}: ${zeile(h)}`, `b) ${fz(h)}. Der Tacho zeigt zu viel.`,
      tab(['Fahrzeug', 'v in km/h', 'Tacho'], p.z.map((f) => [f.n, fmt(vt58(f), 2), String(f.a)])),
      `c) Beim <b>${t.n}</b> ist die Anzeige kleiner als v. Der Fahrer ist schneller, als er meint.`, `d) ${fz(t)}`,
    ];
  },
});

// ---------- v59: ω, n und T eines Autorads, nur Text ----------
interface P59 { v: number; d: number; m: number }
const om59 = (p: P59) => p.v / 3.6 / (p.d / 2000);
const V59 = task<P59>({
  id: 'v59', karte: 'umfang', stufe: 2, familie: 'umgekehrt', title: 'Autorad: Wie schnell dreht es sich?', src: `${AP}38/2–3`,
  gen: erst<P59>({ v: 90, d: 640, m: 1400 }, () => ({ v: pick([50, 60, 80, 100, 120]), d: pick([600, 620, 650, 680]), m: pick([1200, 1300, 1500]) })),
  text: (p) => `Ein Auto mit ${p.m} kg fährt mit ${w(`${p.v} km/h`)}. Seine Räder haben einen Durchmesser von ${l(`${p.d} mm`)} und rollen, ohne zu rutschen. Dann ist die Umfangsgeschwindigkeit gleich der Fahrgeschwindigkeit. Mach zuerst eine Skizze vom Rad mit d, r und v. a) Winkelgeschwindigkeit ω der Räder? b) Drehzahl n in 1/min? c) Wie lange dauert eine Umdrehung (Umlaufzeit T)?`,
  asks: (p) => { const o = om59(p); return [{ k: 'a) ω', unit: '1/s', v: o, d: 1 }, { k: 'b) n', unit: '1/min', v: (o / (2 * Math.PI)) * 60 }, { k: 'c) T', unit: 'ms', v: ((2 * Math.PI) / o) * 1000, d: 1 }]; },
  fehler: (p) => {
    const o = om59(p), T = (2 * Math.PI) / o;
    return [
      { ask: 0, v: o / 2, msg: 'Du hast den Durchmesser eingesetzt. Bei v = ω · r zählt der Radius.' },
      { ask: 0, v: o * 3.6, msg: 'km/h zuerst in m/s umrechnen: durch 3,6.' },
      { ask: 1, v: o / (2 * Math.PI), msg: 'Das sind Umdrehungen pro Sekunde. Mal 60 gibt 1/min.' },
      { ask: 1, v: o * 60, msg: 'ω und n sind nicht gleich. Eine Umdrehung sind 2 · π: n = ω : (2 · π).' },
      { ask: 2, v: T, msg: 'Das sind Sekunden. Mal 1000 gibt ms.' },
      { ask: 2, v: (1000 / o), msg: 'T = 1 : n, nicht 1 : ω. In einer Umdrehung steckt der Winkel 2 · π.' },
    ];
  },
  tipps: () => ['Eine Angabe im Text brauchst du nicht. Rechne zuerst alles in m und s um.', 'v = ω · r umstellen: ω = v : r. Der Radius ist die Hälfte von d.', 'ω = 2 · π · n gibt n in 1/s. Mal 60 für 1/min. Umlaufzeit T = 1 : n, mit n in 1/s.'],
  loesung: (p) => {
    const v = p.v / 3.6, r = p.d / 2000, o = v / r, n = o / (2 * Math.PI);
    return [
      eq(`ω = ${w('v')} : ${l('r')}`),
      `Dazu: ${eq('n = ω : (2 · π)')} und ${eq('T = 1 : n')}`,
      `${eq(`${w('v')} = ${p.v} : 3,6 = ${w(`${fmt(v, 2)} m/s`)}`)}, ${eq(`${l('r')} = ${p.d} mm : 2 = ${l(`${fmt(r, 3)} m`)}`)}`,
      `a) ${eq(`ω = ${fmt(v, 2)} m/s : ${fmt(r, 3)} m = <b>${fmt(o, 1)} 1/s</b>`)}`,
      `b) ${eq(`n = ${fmt(o, 1)} : (2 · π) = ${fmt(n, 2)} 1/s · 60 = ${gr(`<b>${fmt(n * 60, 0)} 1/min</b>`)}`)}`,
      `c) ${eq(`T = 1 : ${fmt(n, 2)} 1/s = ${fmt(1 / n, 4)} s = <b>${fmt(1000 / n, 1)} ms</b>`)}`,
      'Die Masse des Autos braucht man nicht.',
    ];
  },
  loesungsbild: (p) => { const o = om59(p); return A.autorad({ d: `d = ${p.d}`, v: `v = ${fmt(p.v / 3.6, 1)} m/s`, w: `ω = ${fmt(o, 1)} 1/s`, n: `n = ${fmt((o / (2 * Math.PI)) * 60, 0)} 1/min` }); },
});

// ---------- v60: rollendes Rad begründen ----------
const V60 = task<{ v: number; o: number[][] }>({
  id: 'v60', karte: 'zusammen', stufe: 2, familie: 'begruenden', title: 'Rollendes Rad: Welcher Punkt steht still?', src: `${AP}39/21–22`,
  gen: () => ({ v: pick([20, 25, 30, 40, 50]), o: ord(4, 3, 3) }),
  draw: (p) => A.rollrad({ v: `v = ${p.v} km/h` }),
  text: (p) => `Ein Töff fährt mit ${w(`${p.v} km/h`)} nach rechts. Das Bild zeigt sein Rad. Es rollt, ohne zu rutschen. P berührt gerade die Strasse, M ist die Radmitte, Q ist ganz oben. Jeder Punkt am Umfang macht zwei Bewegungen gleichzeitig: Er fährt mit dem Töff mit, und er dreht sich um M. Betrachte alles von der Strasse aus.`,
  asks: (p) => [
    W('a) In diesem Moment steht still', p.o[0], 'der Punkt P', [['der Punkt M', 'Die Radmitte fährt genau so schnell wie der Töff.'], ['der Punkt Q', 'Bei Q zeigen Fahren und Drehen in dieselbe Richtung. Q ist am schnellsten.'], ['keiner davon', 'Bei P zeigen Fahren und Drehen gegeneinander und sind gleich gross. Was gibt das zusammen?']]),
    W('b) Der Grund: Fahren und Drehen sind an diesem Punkt', p.o[1], 'gleich gross und entgegengesetzt', [['gleich gross und gleich gerichtet', 'Dann würden sie sich zusammenzählen. Das gilt ganz oben bei Q.'], ['verschieden gross und rechtwinklig', 'Rechtwinklig sind sie nur ganz vorne und ganz hinten am Rad. Gleich gross sind sie überall.']]),
    { k: 'c) Geschwindigkeit von Q', unit: 'km/h', v: 2 * p.v }, { k: 'd) Geschwindigkeit von M', unit: 'km/h', v: p.v },
    W('e) Der Töff bremst, und das Rad blockiert. Dann ist P', p.o[2], 'so schnell wie der Töff', [['weiterhin in Ruhe', 'Das Rad dreht nicht mehr. Es bleibt nur das Fahren, also rutscht P über die Strasse.'], ['doppelt so schnell wie er', 'Ohne Drehen kommt nichts dazu. Alle Punkte sind gleich schnell.']]),
  ],
  fehler: (p) => [{ ask: 2, v: p.v, msg: 'Q fährt mit und dreht sich zusätzlich nach vorn. Beide Geschwindigkeiten zählen zusammen.' }, { ask: 3, v: 2 * p.v, msg: 'M ist die Drehachse. Dort gibt es nur das Fahren.' }],
  tipps: () => ['Zeichne an P, M und Q je einen Pfeil nach rechts für das Fahren.', 'Zeichne jetzt die Pfeile für das Drehen dazu: Das Rad dreht rechts herum. Oben zeigt der Pfeil nach rechts, unten nach links.', 'Ohne Rutschen ist die Umfangsgeschwindigkeit gleich der Fahrgeschwindigkeit. Zähle die Pfeile zusammen.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(`${w('v_Q')} = ${w('v')} + ${w('v')}`)}, ${eq(`${w('v_P')} = ${w('v')} − ${w('v')}`)}`,
    'a) und b) Unten zeigt das Drehen nach hinten, das Fahren nach vorn. Beide sind gleich gross. <b>P steht still.</b>',
    `c) Oben zeigen beide nach vorn: ${eq(`${w('v_Q')} = ${p.v} + ${p.v} = ${w(`<b>${2 * p.v} km/h</b>`)}`)}`,
    `d) M liegt auf der Drehachse. Dort bleibt nur das Fahren: ${eq(`${w('v_M')} = ${w(`<b>${p.v} km/h</b>`)}`)}`,
    'e) Beim Blockieren fällt das Drehen weg. P rutscht mit der Geschwindigkeit des Töffs. Darum gilt beim Rollen Haftreibung und beim Rutschen Gleitreibung.',
  ],
  loesungsbild: (p) => A.rollrad({ v: '', loes: true, q: `${2 * p.v} km/h` }),
});

// ---------- v61: v_c und f aus dem Tabellenbuch, Drehzahl wählen, nur Text ----------
export const STUFEN_BM = [180, 250, 355, 500, 710, 1000, 1400, 2000, 2800, 4000];
interface P61 { i: number; hm: boolean; d: number; o: number[][] }
const vc61 = (p: P61) => (p.hm ? TB_BOHREN[p.i].hm : TB_BOHREN[p.i].hss)[1];
const n61 = (p: P61) => (vc61(p) * 1000) / (Math.PI * p.d);
const fz61 = (p: P61) => TB_BOHREN[p.i].f[TB_D.indexOf(p.d)];
/** Index der nächstliegenden Drehzahl und Abstand in Teilen der Stufe (0 = genau, 0,5 = in der Mitte). */
const stufe61 = (n: number) => {
  const i = STUFEN_BM.reduce((a, b, j) => (Math.abs(b - n) < Math.abs(STUFEN_BM[a] - n) ? j : a), 0), nb = STUFEN_BM[n > STUFEN_BM[i] ? i + 1 : i - 1];
  return { i, teil: nb === undefined ? 1 : Math.abs(n - STUFEN_BM[i]) / Math.abs(nb - STUFEN_BM[i]) };
};
const V61 = task<P61>({
  id: 'v61', karte: 'drehzahl', stufe: 3, familie: 'kette', title: 'Bohren: v_c und f selbst nachschlagen', src: `Kreativ (Aufgabenart: ${AP}39/12) · Werte: Tabellenbuch Metall, S. 345`,
  gen: erst<P61>({ i: 0, hm: false, d: 12, o: ord(4) }, () => {
    for (;;) {
      const p: P61 = { i: pick([0, 1, 2, 3, 4]), hm: pick([true, false]), d: pick([5, 8, 12, 16]), o: ord(4) }, s = stufe61(n61(p));
      if (s.teil < 0.4 && s.i >= 1 && s.i <= STUFEN_BM.length - 3) return p;
    }
  }),
  text: (p) => `Du bohrst Löcher mit ${l(`⌀ ${p.d} mm`)} in eine Platte aus ${TB_BOHREN[p.i].bsp} (${TB_BOHREN[p.i].name}). Der Spiralbohrer ist aus ${p.hm ? 'Hartmetall' : 'HSS'}, beschichtet. Die Bedingungen sind normal. Such im Tabellenbuch die Tabelle «Schnittdaten beim Bohren». Mach zuerst eine Skizze vom Bohrer mit d, n und v_c. a) Startwert für die Schnittgeschwindigkeit v_c? b) Welche Drehzahl n rechnest du aus? c) Die Bohrmaschine hat die Drehzahlen ${STUFEN_BM.join(', ')} 1/min. Welche liegt am nächsten? d) Welche Vorschubgeschwindigkeit v_f stellst du mit dieser Drehzahl ein? Den Vorschub f findest du in derselben Tabelle.`,
  asks: (p) => {
    const n = n61(p), { i } = stufe61(n), and = [i - 1, i + 1, i + 2];
    return [
      { k: 'a) v_c', unit: 'm/min', v: vc61(p), exakt: true, tol: 0.001 }, { k: 'b) n gerechnet', unit: '1/min', v: n, d: 0 },
      W('c) Eingestellt wird', p.o[0], `${STUFEN_BM[i]} 1/min`, and.map((j) => [`${STUFEN_BM[j]} 1/min`, `Der Abstand zu ${fmt(n, 0)} 1/min ist grösser als bei einer anderen Stufe.`])),
      { k: 'd) v_f', unit: 'mm/min', v: STUFEN_BM[i] * fz61(p) },
    ];
  },
  fehler: (p) => {
    const z = TB_BOHREN[p.i], a = p.hm ? z.hm : z.hss, b = p.hm ? z.hss : z.hm, n = n61(p), s = STUFEN_BM[stufe61(n).i];
    return [
      { ask: 0, v: b[1], msg: `Falsche Spalte: Das gilt für ${p.hm ? 'HSS' : 'Hartmetall'}.` },
      { ask: 0, v: a[0], msg: 'Das ist der untere Grenzwert für ungünstige Bedingungen. Startwert ist die fett gedruckte Zahl.' },
      { ask: 0, v: a[2], msg: 'Das ist der obere Grenzwert für günstige Bedingungen. Startwert ist die fett gedruckte Zahl.' },
      { ask: 1, v: n / 1000, msg: 'd steht in mm, v_c in m. Rechne d in m um oder nimm v_c mal 1000.' },
      { ask: 1, v: (vc61(p) * 1000) / p.d, msg: 'π fehlt: n = v_c : (π · d).' },
      { ask: 1, v: n / 60, msg: 'v_c steht in m/min. Dann kommt n direkt in 1/min heraus, ohne 60.' },
      { ask: 3, v: n * fz61(p), msg: 'Nimm die eingestellte Drehzahl aus c), nicht die gerechnete.' },
      { ask: 3, v: s / fz61(p), msg: 'v_f = n · f. Pro Umdrehung geht der Bohrer um f tiefer, also mal.' },
    ];
  },
  tipps: () => ['Tabelle: zuerst die Zeile mit dem Werkstoff, dann die Spalte mit dem Schneidstoff. Drei Zahlen: Der fette Wert in der Mitte ist der Startwert.', 'n = v_c : (π · d). Rechne d in m um.', 'v_f = n · f. f steht rechts in der gleichen Zeile, unter deinem Bohrerdurchmesser.'],
  loesung: (p) => {
    const vc = vc61(p), n = n61(p), s = STUFEN_BM[stufe61(n).i], f = fz61(p), a = p.hm ? TB_BOHREN[p.i].hm : TB_BOHREN[p.i].hss, vn = (Math.PI * p.d * s) / 1000;
    return [
      `Formel ohne Zahlen: ${eq(`n = ${w('v_c')} : (π · ${l('d')})`)}, ${eq(`${w('v_f')} = n · f`)}`,
      `a) Tabellenbuch: ${a[0]} – <b>${a[1]}</b> – ${a[2]} m/min, also ${eq(`${w('v_c')} = ${w(`<b>${vc} m/min</b>`)}`)}. Dazu ${eq(`f = ${fmt(f)} mm`)}.`,
      `b) ${eq(`n = ${vc} m/min : (π · ${l(`${fmt(p.d / 1000, 3)} m`)}) = ${gr(`<b>${fmt(n, 0)} 1/min</b>`)}`)}`,
      `c) Am nächsten liegt ${gr(`<b>${s} 1/min</b>`)}. Kontrolle: ${eq(`${w('v_c')} = π · ${fmt(p.d / 1000, 3)} m · ${s} 1/min = ${w(`${fmt(vn, 1)} m/min`)}`)}${vn >= a[0] && vn <= a[2] ? ', das liegt im erlaubten Bereich.' : ', das liegt knapp neben dem Bereich.'}`,
      `d) ${eq(`${w('v_f')} = ${s} 1/min · ${fmt(f)} mm = ${w(`<b>${fmt(s * f)} mm/min</b>`)}`)}`,
    ];
  },
  loesungsbild: (p) => R.rund({ name: 'Bohrer (Querschnitt)', fill: '#f3d98b', d: `d = ${p.d} mm`, n: `n = ${fmt(n61(p), 0)}/min`, v: `v_c = ${vc61(p)} m/min` }),
});

// ---------- v62: v-t- und s-t-Graphen zuordnen ----------
const BEW = ['Der Wagen fährt gleichförmig', 'Der Wagen wird schneller', 'Der Wagen wird langsamer'];
const VTF = ['waagrecht', 'steigend', 'fallend'], STF = ['eine gerade Linie', 'eine Kurve, die immer steiler wird', 'eine Kurve, die immer flacher wird'];
const V62 = task<{ vt: number[]; st: number[]; o: number[][] }>({
  id: 'v62', karte: 'diagramm', stufe: 2, familie: 'bild', title: 'Welche zwei Graphen gehören zusammen?', src: `${AP}85/p3–p4`,
  gen: () => ({ vt: mischen([0, 1, 2]), st: mischen([0, 1, 2]), o: ord(3, 3) }),
  draw: (p) => A.graphen(p),
  text: () => 'Drei Wagen fahren je eine Strecke. Oben stehen ihre v-t-Diagramme 1, 2 und 3. Unten stehen ihre s-t-Diagramme A, B und C, aber in anderer Reihenfolge. Zu jedem Wagen gehört ein Graph oben und ein Graph unten.',
  asks: (p) => {
    const paar = (i: number, k: string) => {
      const a = p.st.indexOf(p.vt[i]);
      return { kind: 'choice' as const, k, opts: ['A', 'B', 'C'], a, why: p.st.map((x, j) => (j === a ? undefined : `Graph ${'ABC'[j]} ist ${STF[x]}. ${BEW[x]}. In Graph ${i + 1} ist v aber ${VTF[p.vt[i]]}.`)) };
    };
    const x = p.vt[2];
    return [
      paar(0, 'a) Zu Graph 1 gehört'), paar(1, 'b) Zu Graph 2 gehört'),
      W('c) Graph 3 bedeutet:', p.o[0], BEW[x], [0, 1, 2].filter((i) => i !== x).map((i) => [BEW[i], `Dann wäre der v-t-Graph ${VTF[i]}.`])),
      W('d) Den Weg findest du im v-t-Diagramm als', p.o[1], 'Fläche unter der Linie', [['Steigung der Linie', 'Die Steigung im v-t-Diagramm ist die Beschleunigung a = Δv : Δt.'], ['Höhe am Ende der Linie', 'Die Höhe ist die Geschwindigkeit in diesem Moment.']]),
    ];
  },
  tipps: () => ['Schau zuerst, was oben auf der Achse steht: Bei v-t ist die Höhe die Geschwindigkeit.', 'Bei s-t ist die Steigung die Geschwindigkeit: steil heisst schnell, flach heisst langsam.', 'Frage für jeden Graphen: Wird der Wagen schneller, langsamer oder bleibt er gleich schnell?'],
  loesung: (p) => [
    ...[0, 1, 2].map((i) => `Graph ${i + 1}: v ist ${VTF[p.vt[i]]}. ${BEW[p.vt[i]]}. Im s-t-Diagramm ist das ${STF[p.vt[i]]}: <b>${'ABC'[p.st.indexOf(p.vt[i])]}</b>.`),
    `d) Rechteck oder Dreieck unter der Linie: ${eq(`${l('s')} = ${w('v')} · t`)} oder ${eq(`${l('s')} = ${w('v')} · t : 2`)}. Der Weg ist die <b>Fläche</b>.`,
    '<b>Achtung Falle:</b> Eine fallende Linie im v-t-Diagramm heisst nicht «fährt zurück», sondern «wird langsamer».',
  ],
  loesungsbild: (p) => A.graphen({ ...p, loes: true }),
});

// ---------- v63: Messtabelle eines Schlittens auswerten ----------
interface P63 { a: number; t1: number; n: number }
/** Weg in m nach t Sekunden: bis t1 beschleunigt aus dem Stand, danach gleichförmig. */
export const weg63 = (p: P63, t: number) => (t <= p.t1 ? (p.a * t * t) / 2 : (p.a * p.t1 ** 2) / 2 + p.a * p.t1 * (t - p.t1));
const V63 = task<P63>({
  id: 'v63', karte: 'beschleunigt', stufe: 3, familie: 'kette', knobel: true, title: 'Messtabelle: Was macht der Schlitten?', src: `${AP}85/23–24 (als Messtabelle)`,
  gen: erst<P63>({ a: 0.4, t1: 3, n: 6 }, () => ({ a: pick([0.2, 0.3, 0.4, 0.5, 0.6]), t1: pick([2, 3, 4]), n: pick([6, 7]) })),
  text: (p) => `Ein Maschinenschlitten fährt aus dem Stand los. Zuerst beschleunigt er gleichmässig, dann fährt er gleichförmig. Ein Messgerät schreibt jede Sekunde den Weg auf:${
    tab(['t in s', 's in mm'], Array.from({ length: p.n + 1 }, (_, t) => [String(t), fmt(weg63(p, t) * 1000, 0)]))}a) Ab welcher Zeit fährt er gleichförmig? b) Wie schnell ist er dann, in m/s? c) Wie gross war die Beschleunigung? d) Mittlere Geschwindigkeit über die ganze Messung?`,
  asks: (p) => {
    const ds = (t: number) => fmt((weg63(p, t) - weg63(p, t - 1)) * 1000, 0), Z = [1, 2, 3, 4, 5];
    return [
      { kind: 'choice', k: 'a) Gleichförmig ab', opts: Z.map((t) => `t = ${t} s`), a: Z.indexOf(p.t1), why: Z.map((t) => (t === p.t1 ? undefined : t < p.t1
        ? `Nach ${t} s wächst der Weg pro Sekunde noch: von ${ds(t)} mm auf ${ds(t + 1)} mm.` : `Schon vorher ist der Weg pro Sekunde gleich gross: ${ds(t)} mm.`)) },
      { k: 'b) v', unit: 'm/s', v: p.a * p.t1 }, { k: 'c) a', unit: 'm/s²', v: p.a }, { k: 'd) v_m', unit: 'm/s', v: weg63(p, p.n) / p.n },
    ];
  },
  fehler: (p) => {
    const v = p.a * p.t1, s1 = weg63(p, p.t1);
    return [
      { ask: 1, v: weg63(p, p.n) / p.n, msg: 'Das ist die mittlere Geschwindigkeit über alles. Nimm nur den Weg einer Sekunde aus dem gleichförmigen Teil.' },
      { ask: 1, v: v * 1000, msg: 'Das sind mm/s. Gefragt ist m/s.' },
      { ask: 1, v: s1 / p.t1, msg: 'Das ist die mittlere Geschwindigkeit beim Beschleunigen. Am Ende ist er doppelt so schnell.' },
      { ask: 2, v: s1 / p.t1 ** 2, msg: 'Die 2 fehlt: s = a · t² : 2, also a = 2 · s : t².' },
      { ask: 2, v: v / p.n, msg: `Beschleunigt wird nur ${p.t1} s lang, nicht ${p.n} s.` },
      { ask: 3, v: v / 2, msg: 'v : 2 gilt nur, solange er beschleunigt. v_m = ganzer Weg : ganze Zeit.' },
    ];
  },
  tipps: () => ['Schreib eine dritte Spalte: Wie viele mm kommen in jeder Sekunde dazu?', 'Solange diese Zahl wächst, beschleunigt er. Bleibt sie gleich, fährt er gleichförmig: v = Δs : Δt.', 'Aus dem Stand gilt v = a · t, also a = v : t. Zeit = Dauer der Beschleunigung.'],
  loesung: (p) => {
    const v = p.a * p.t1, sE = weg63(p, p.n), dsE = v * 1000;
    return [
      `Formel ohne Zahlen: ${eq(`${w('v')} = Δ${l('s')} : Δt`)}, ${eq(`${w('a')} = ${w('v')} : t`)}, ${eq(`${w('v_m')} = ${l('s')} : t`)}`,
      tab(['Sekunde', 'Δs in mm'], Array.from({ length: p.n }, (_, i) => [`${i} bis ${i + 1}`, fmt((weg63(p, i + 1) - weg63(p, i)) * 1000, 0)])),
      `a) Ab <b>t = ${p.t1} s</b> kommen immer gleich viele mm dazu: ${fmt(dsE, 0)} mm pro Sekunde.`,
      `b) ${eq(`${w('v')} = ${l(`${fmt(dsE, 0)} mm`)} : 1 s = ${w(`<b>${fmt(v)} m/s</b>`)}`)}`,
      `c) ${eq(`${w('a')} = ${fmt(v)} m/s : ${p.t1} s = ${w(`<b>${fmt(p.a)} m/s²</b>`)}`)}. Kontrolle: ${eq(`${l('s')} = ${w('a')} · t² : 2 = ${fmt(p.a)} · ${p.t1}² : 2 = ${l(`${fmt(weg63(p, p.t1))} m`)}`)}`,
      `d) ${eq(`${w('v_m')} = ${l(`${fmt(sE)} m`)} : ${p.n} s = ${w(`<b>${fmt(sE / p.n)} m/s</b>`)}`)}`,
    ];
  },
  loesungsbild: (p) => {
    const max = weg63(p, p.n), schritt = max > 8 ? 2 : max > 3 ? 1 : 0.5, pts = Array.from({ length: p.n + 1 }, (_, t) => [t, weg63(p, t)] as [number, number]);
    return D.linien({
      x: { max: p.n, schritt: 1, zeichen: 't', einheit: 's' }, y: { max: Math.ceil(max / schritt) * schritt, schritt, zeichen: 's', einheit: 'm', d: schritt < 1 ? 1 : 0 },
      kurven: [{ f: (t) => weg63(p, t) }], punkte: [...pts.map(([x, y]) => ({ x, y })), { x: p.t1, y: weg63(p, p.t1), ablesen: 'x' as const, t: '*ab hier gerade', lage: 'ol' as const }],
      titel: 'Weg-Zeit-Diagramm des Schlittens',
    });
  },
});

export const ABWECHSLUNG: Task[] = sauber([V58, V59, V60, V61, V62, V63]);
