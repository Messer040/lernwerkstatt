// Abgleich mit dem Arbeitsbuch Physik 2018, Kap. 3.2.2 und 3.2.3 (22.12.2026): was nach N4 und «Abwechslung» noch fehlte.
// Kupplungskraft am Anhänger, F-t → v-t, Gegengewicht umgekehrt, Weg aus der erlaubten Kraft, Kurve, Drehtisch, Kippen.
// Basis: Tabellenbuch Metall S. 30, S. 34 (F = m · a, F_z = m · v² : r), S. 38 (Reibungszahlen), g = 9,81 m/s². Eigene Texte und Bilder.
// Test: tests/beschleunigung-lager-ap-buch.test.ts
import { erst } from '../../../core/erst';
import { task, type Task } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-ap';
import { ftDiagramm } from './bilder-abwechslung';
import { gegengewicht, kreisbahn, saeulen, vt } from './bilder';

const g = 9.81, G = 'g = 9,81 m/s²';
const AP = 'nach Arbeitsbuch Physik ', OHNE = 'Formel ohne Zahlen: ';

// ---------- b38: Kupplungskraft am Anhänger (nur Text) ----------
interface P38 { mP: number; mA: number; an: number; mu: number; o: number[][] }
const e38 = (p: P38) => { const ab = (p.mu * p.mP * g) / (p.mP + p.mA); return { Fz: p.mA * p.an, ab, Fs: p.mA * ab }; };
const B38: Task = task<P38>({
  id: 'b38', karte: 'fahrwiderstand', stufe: 3, familie: 'kette', title: 'Anhänger ohne Bremse: Kraft in der Kupplung (ohne Bild)', src: `${AP}86/1–2 und 89/39 (${G})`,
  gen: erst<P38>({ mP: 1200, mA: 200, an: 1.5, mu: 0.8, o: ord(5) }, () => ({ mP: pick([1100, 1300, 1500, 1800]), mA: pick([240, 350, 500, 650]), an: pick([0.8, 1.2, 1.6, 2]), mu: pick([0.5, 0.6, 0.7, 0.8]), o: ord(5) })),
  text: (p) => `Ein Pkw (${p.mP} kg) zieht einen Anhänger (${p.mA} kg) auf ebener Strasse. Der Anhänger hat keine eigene Bremse. Der Fahrwiderstand ist vernachlässigt. Skizziere zuerst den Anhänger allein mit der Kraft in der Kupplung. a) Das Gespann fährt mit ${w(`a = ${fmt(p.an)} m/s²`)} an. Wie gross ist die Kraft in der Kupplung? b) Dann muss der Pkw voll bremsen. Alle vier Räder des Pkw nützen die Haftreibungszahl μ_H = ${fmt(p.mu)} voll aus. Wie gross ist die Verzögerung des Gespanns? c) Wie gross ist jetzt die Kraft in der Kupplung? d) Was macht die Kupplung beim Bremsen? (${G})`,
  loesungsbild: (p) => B.gespann({ m: `${p.mA} kg`, F: `F_K = ${fmt(e38(p).Fs)} N`, a: `a = ${fmt(e38(p).ab, 2)} m/s²`, bremst: true }),
  asks: (p) => {
    const e = e38(p);
    return [
      { k: 'a) F_K Anfahren', unit: 'N', v: e.Fz },
      { k: 'b) Verzögerung', unit: 'm/s²', v: e.ab, d: 2 },
      { k: 'c) F_K Bremsen', unit: 'N', v: e.Fs },
      W('d) Beim Bremsen', p.o[0], 'Der Anhänger schiebt den Pkw nach vorne', [
        ['Der Anhänger zieht den Pkw nach hinten', 'So ist es beim Anfahren. Beim Bremsen will der Anhänger weiterfahren.'],
        ['Die Kupplung ist beim Bremsen kraftlos', 'Der Anhänger wird auch langsamer. Dafür braucht er eine Kraft, und die kommt nur über die Kupplung.'],
        ['Der Anhänger bremst den Pkw zusätzlich', 'Er hat keine Bremse. Er macht den Bremsweg länger, nicht kürzer.'],
        ['Der Pkw zieht den Anhänger nach vorne', 'Dann würde der Anhänger schneller. Er wird aber langsamer.'],
      ]),
    ];
  },
  fehler: (p) => {
    return [
      { ask: 0, v: (p.mP + p.mA) * p.an, msg: 'Das ist die Kraft für das ganze Gespann. Die Kupplung beschleunigt nur den Anhänger.' },
      { ask: 0, v: p.mP * p.an, msg: 'Das ist die Kraft für den Pkw. Hinter der Kupplung hängt nur der Anhänger.' },
      { ask: 1, v: p.mu * g, msg: 'So viel schafft der Pkw allein. Seine Bremsen müssen aber auch den Anhänger bremsen.' },
      { ask: 2, v: p.mA * p.mu * g, msg: 'Der Anhänger bremst nicht mit μ_H · g, sondern mit der Verzögerung aus b).' },
      { ask: 2, v: p.mu * p.mP * g, msg: 'Das ist die ganze Bremskraft an den Pkw-Rädern. In der Kupplung wirkt nur m_A · a.' },
    ];
  },
  tipps: () => ['Mach nur den Anhänger frei. Welche Kraft ändert seine Geschwindigkeit?', 'Bremsen kann nur der Pkw: F_R = μ_H · m_P · g. Verzögert wird alles: m_P + m_A.', 'Kupplung: F_K = m_A · a, einmal mit a vom Anfahren, einmal mit a vom Bremsen.'],
  loesung: (p) => {
    const e = e38(p);
    return [
      `${OHNE}${eq(`${f('F_K')} = m_A · a`)}, ${eq(`μ_H · m_P · g = (m_P + m_A) · ${w('a')}`)}`,
      `a) ${eq(`${f('F_K')} = ${p.mA} kg · ${fmt(p.an)} m/s² = ${f(`<b>${fmt(e.Fz)} N</b>`)}`)} (Zug)`,
      `b) ${eq(`${w('a')} = ${fmt(p.mu)} · ${p.mP} kg · 9,81 m/s² : (${p.mP} kg + ${p.mA} kg) = ${w(`<b>${fmt(e.ab, 2)} m/s²</b>`)}`)}`,
      `c) ${eq(`${f('F_K')} = ${p.mA} kg · ${fmt(e.ab, 2)} m/s² = ${f(`<b>${fmt(e.Fs)} N</b>`)}`)} (Druck)`,
      `d) <b>Der Anhänger schiebt.</b> Ohne Anhänger wären es ${fmt(p.mu * g, 2)} m/s². Mit Anhänger wird der Bremsweg länger.`,
    ];
  },
});

// ---------- b39: F-t-Diagramm → v-t-Diagramm ----------
interface P39 { m: number; dt: number; F1: number; n1: number; F2: number; n2: number; o: number[][] }
// Abschnitte: 1 Schritt ohne Kraft, n1 Schritte F1, 1 Schritt ohne Kraft, n2 Schritte −F2
const e39 = (p: P39) => { const a1 = p.F1 / p.m, a2 = p.F2 / p.m, v1 = a1 * p.n1 * p.dt; return { a1, a2, v1, v2: v1 - a2 * p.n2 * p.dt }; };
const B39: Task = task<P39>({
  id: 'b39', karte: 'vt', stufe: 3, familie: 'bild', title: 'Vom F-t-Diagramm zum v-t-Diagramm', src: `${AP}87/17`,
  gen: () => {
    for (;;) {
      const p: P39 = { m: pick([10, 20, 40, 50]), dt: pick([2, 5]), F1: pick([4, 8, 10, 20, 30]), n1: pick([2, 3]), F2: pick([3, 5, 10, 15, 20]), n2: pick([1, 2]), o: ord(4) }, e = e39(p);
      if (e.v1 >= 1 && e.v1 <= 12 && e.v2 > 0.15 * e.v1 && p.F1 !== p.F2 && p.F2 / p.F1 > 0.3 && p.F2 / p.F1 < 2.5) return p;
    }
  },
  draw: (p) => {
    const d = p.dt, a = d + p.n1 * d, b = a + d, c = b + p.n2 * d;
    return ftDiagramm([[0, d, 0], [d, a, p.F1], [a, b, 0], [b, c, -p.F2]], c, d).fertig([{ t: (d + a) / 2, v: p.F1, text: `${p.F1} N`, dy: -10 }, { t: (b + c) / 2, v: -p.F2, text: `−${p.F2} N`, dy: 24 }], 'N');
  },
  loesungsbild: (p) => {
    const e = e39(p), d = p.dt, a = d + p.n1 * d, b = a + d, c = b + p.n2 * d;
    return vt([[0, 0], [d, 0], [a, e.v1], [b, e.v1], [c, e.v2]], { tmax: c, dt: d, dv: e.v1 > 6 ? 2 : e.v1 > 2.5 ? 1 : 0.5, titel: 'Lösung: v-t-Diagramm' });
  },
  text: (p) => { const d = p.dt, a = d + p.n1 * d, b = a + d, c = b + p.n2 * d; return `Ein Wagen (m = ${p.m} kg) steht am Anfang still. Das Diagramm zeigt die beschleunigende Kraft über der Zeit. a) Wie gross ist die Beschleunigung zwischen ${d} s und ${a} s? b) Wie schnell ist der Wagen bei ${a} s? c) Was macht er zwischen ${a} s und ${b} s? d) Wie schnell ist er am Schluss bei ${c} s? Zeichne zum Schluss das v-t-Diagramm.`; },
  asks: (p) => {
    const e = e39(p);
    return [
      { k: 'a) a', unit: 'm/s²', v: e.a1, d: 2, tol: 0.02 },
      { k: 'b) v', unit: 'm/s', v: e.v1, tol: 0.02 },
      W('c) Bei F = 0', p.o[0], 'Er fährt gleich schnell weiter', [
        ['Er steht still, bis wieder Kraft wirkt', 'Ohne Kraft ändert sich v nicht. Der Wagen fährt schon, also fährt er weiter.'],
        ['Er wird ohne Kraft langsam langsamer', 'Zum Bremsen braucht es auch eine Kraft. Hier ist sie null.'],
        ['Er wird weiter gleichmässig schneller', 'Schneller wird er nur mit einer Kraft. Hier ist a = 0.'],
      ]),
      { k: 'd) v am Schluss', unit: 'm/s', v: e.v2, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const e = e39(p);
    return [
      { ask: 0, v: p.m / p.F1, msg: 'Aus F = m · a folgt a = F : m, nicht m : F.' },
      { ask: 1, v: e.a1 * (p.n1 + 1) * p.dt, msg: `Im ersten Abschnitt wirkt keine Kraft. Δt ist nur ${p.n1 * p.dt} s.` },
      { ask: 3, v: e.v1 + e.a2 * p.n2 * p.dt, msg: 'Die Kraft ist negativ. Sie bremst: v wird kleiner.' },
      { ask: 3, v: e.a2 * p.n2 * p.dt, msg: 'Das ist nur die Änderung Δv. Zieh sie von der Geschwindigkeit vorher ab.' },
    ];
  },
  tipps: () => ['Jeder Abschnitt einzeln: zuerst a = F : m, dann Δv = a · Δt.', 'F = 0 heisst a = 0. Dann ist die Linie im v-t-Diagramm waagrecht, nicht unbedingt null.', 'v am Schluss = v vorher − a · Δt beim Bremsen.'],
  loesung: (p) => {
    const e = e39(p), t1 = p.n1 * p.dt, t2 = p.n2 * p.dt;
    return [
      `${OHNE}${eq(`${w('a')} = ${f('F')} : m`)}, ${eq(`Δv = ${w('a')} · Δt`)}`,
      `a) ${eq(`${w('a')} = ${p.F1} N : ${p.m} kg = ${w(`<b>${fmt(e.a1, 2)} m/s²</b>`)}`)}`,
      `b) ${eq(`${w('v')} = ${fmt(e.a1, 2)} m/s² · ${t1} s = ${w(`<b>${fmt(e.v1, 2)} m/s</b>`)}`)}`,
      'c) F = 0, also a = 0: <b>Er fährt gleich schnell weiter.</b>',
      `d) Bremsen: ${eq(`${w('a')} = ${p.F2} N : ${p.m} kg = ${fmt(e.a2, 3)} m/s²`)}, ${eq(`${w('v')} = ${fmt(e.v1, 2)} m/s − ${fmt(e.a2, 3)} m/s² · ${t2} s = ${w(`<b>${fmt(e.v2, 2)} m/s</b>`)}`)}`,
      'Im v-t-Diagramm: waagrecht, steigend, waagrecht, fallend. Die Kraft bestimmt die Steigung.',
    ];
  },
});

// ---------- b40: Gegengewicht umgekehrt (nur Text) ----------
interface P40 { mW: number; FR: number; a: number }
const m40 = (p: P40) => (p.mW * p.a + p.FR) / (g - p.a);
const B40: Task = task<P40>({
  id: 'b40', karte: 'fahrwiderstand', stufe: 3, familie: 'umgekehrt', title: 'Wie schwer muss das Gegengewicht sein? (ohne Bild)', src: `${AP}88/27 (umgekehrt gefragt, ${G})`,
  gen: () => ({ mW: pick([12, 18, 25, 40]), FR: pick([6, 10, 15, 20]), a: pick([0.5, 0.8, 1, 1.5]) }),
  text: (p) => `Ein Linearschlitten (m_W = ${p.mW} kg) läuft auf einer waagrechten Führung. Ein Seil geht über eine leichte Rolle zu einem hängenden Gewicht m_H. Es soll den Schlitten mit ${w(`a = ${fmt(p.a)} m/s²`)} beschleunigen. Die Reibkraft in der Führung ist ${f(`F_R = ${p.FR} N`)}. Mach zuerst eine Skizze. a) Wie gross muss die Seilkraft F_S sein? Rechne nur mit dem Schlitten. b) Wie gross muss m_H sein? c) Wie gross müsste m_H sein, damit der Schlitten nur gleichmässig läuft? (${G})`,
  loesungsbild: (p) => gegengewicht({ mW: `m_W = ${p.mW} kg`, mH: `${fmt(m40(p), 2)} kg`, mu: `F_R = ${p.FR} N`, a: `a = ${fmt(p.a)} m/s²` }),
  asks: (p) => [
    { k: 'a) F_S', unit: 'N', v: p.mW * p.a + p.FR },
    { k: 'b) m_H', unit: 'kg', v: m40(p), d: 2 },
    { k: 'c) m_H bei a = 0', unit: 'kg', v: p.FR / g, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.mW * p.a, msg: 'Das Seil muss auch die Reibkraft überwinden: F_S = m_W · a + F_R.' },
    { ask: 0, v: p.mW * p.a - p.FR, msg: 'Die Reibung bremst. Das Seil muss mehr ziehen, nicht weniger.' },
    { ask: 1, v: (p.mW * p.a + p.FR) / g, msg: 'So ruht das Gewicht. Es fällt aber mit a. Darum gilt F_S = m_H · (g − a).' },
    { ask: 1, v: (p.mW * p.a + p.FR) / (g + p.a), msg: 'Das Gewicht fällt nach unten. Dann zieht das Seil weniger als m_H · g: also g − a.' },
    { ask: 2, v: (p.mW * p.a) / g, msg: 'Bei a = 0 bleibt nur die Reibkraft: m_H · g = F_R.' },
  ],
  tipps: () => ['Mach Schlitten und Gewicht einzeln frei. Beide haben gleiches a und gleiche Seilkraft.', 'Schlitten: F_S − F_R = m_W · a.', 'Gewicht: m_H · g − F_S = m_H · a. Umgestellt: m_H = F_S : (g − a).'],
  loesung: (p) => {
    const FS = p.mW * p.a + p.FR;
    return [
      `${OHNE}${eq(`${f('F_S')} = m_W · a + ${f('F_R')}`)}, ${eq(`m_H = ${f('F_S')} : (g − a)`)}`,
      `a) ${eq(`${f('F_S')} = ${p.mW} kg · ${fmt(p.a)} m/s² + ${p.FR} N = ${f(`<b>${fmt(FS)} N</b>`)}`)}`,
      `b) ${eq(`m_H = ${fmt(FS)} N : (9,81 − ${fmt(p.a)}) m/s² = <b>${fmt(m40(p), 2)} kg</b>`)}`,
      `c) ${eq(`m_H = ${f('F_R')} : g = ${p.FR} N : 9,81 m/s² = <b>${fmt(p.FR / g, 2)} kg</b>`)}`,
      `Kontrolle: ${eq(`(${fmt(m40(p), 2)} · 9,81 − ${p.FR}) N : (${p.mW} + ${fmt(m40(p), 2)}) kg = ${fmt(p.a)} m/s²`)} ✓`,
    ];
  },
});

// ---------- b41: Weg aus der erlaubten Kraft, dazu 5er-Auswahl (nur Text) ----------
interface P41 { m: number; v: number; F: number; o: number[][] }
const e41 = (p: P41) => { const v = p.v / 3.6, a = p.F / p.m; return { v, a, s: (v * v) / (2 * a) }; };
const B41: Task = task<P41>({
  id: 'b41', karte: 'fahrwiderstand', stufe: 2, familie: 'umgekehrt', title: 'Aufprall: Wie viel Weg braucht der Gurt? (ohne Bild)', src: `${AP}87/16 (umgekehrt gefragt)`,
  gen: () => ({ m: pick([60, 70, 80, 90]), v: pick([30, 36, 45, 54]), F: pick([5, 6, 8, 10]) * 1000, o: ord(5, 5) }),
  text: (p) => `Ein Auto prallt mit ${w(`v = ${p.v} km/h`)} auf eine Mauer. Der Gurt darf die Person (m = ${p.m} kg) mit höchstens ${f(`F = ${p.F / 1000} kN`)} halten. Knautschzone und Gurt geben zusammen den Bremsweg. Rechne mit gleichmässiger Verzögerung. a) Wie gross darf die Verzögerung höchstens sein? b) Wie lang muss der Bremsweg der Person mindestens sein? Ohne Rechner: c) Wie ändert sich die Kraft, wenn der Bremsweg nur halb so lang ist? d) Wie ändert sie sich bei doppelter Geschwindigkeit und gleichem Bremsweg?`,
  loesungsbild: (p) => saeulen('Mittlere Kraft auf die Person', [{ v: 0.25, t: `Bremsweg s: ${p.F / 1000} kN` }, { v: 0.5, t: `halber Weg: ${(2 * p.F) / 1000} kN` }, { v: 1, t: `doppeltes v: ${(4 * p.F) / 1000} kN` }]),
  asks: (p) => {
    const e = e41(p);
    const falsch = (r: string, x: Record<string, string>): [string, string][] => ['viermal so gross', 'doppelt so gross', 'gleich gross', 'halb so gross', 'ein Viertel so gross'].filter((q) => q !== r).map((q) => [q, x[q]]);
    return [
      { k: 'a) a_max', unit: 'm/s²', v: e.a },
      { k: 'b) s', unit: 'm', v: e.s, d: 2, tol: 0.02 },
      W('c) Halber Weg', p.o[0], 'doppelt so gross', falsch('doppelt so gross', {
        'viermal so gross': 's steht nicht im Quadrat: a = v² : (2 · s).', 'gleich gross': 's steht in der Formel a = v² : (2 · s). Die Kraft ändert sich.',
        'halb so gross': 's steht unter dem Bruchstrich. Kleiner unten heisst grösser im Resultat.', 'ein Viertel so gross': 'Weniger Weg heisst stärker bremsen, also mehr Kraft.' })),
      W('d) Doppeltes v', p.o[1], 'viermal so gross', falsch('viermal so gross', {
        'doppelt so gross': 'v steht im Quadrat: 2² = 4.', 'gleich gross': 'v steht in der Formel a = v² : (2 · s). Die Kraft ändert sich.',
        'halb so gross': 'Schneller heisst stärker bremsen auf dem gleichen Weg.', 'ein Viertel so gross': 'v² steht oben, nicht unten. Die Kraft wird grösser.' })),
    ];
  },
  fehler: (p) => {
    const e = e41(p);
    return [
      { ask: 0, v: e.a / 1000, msg: 'kN zuerst in N umrechnen: 1 kN = 1000 N.' },
      { ask: 0, v: p.F * p.m, msg: 'Aus F = m · a folgt a = F : m.' },
      { ask: 1, v: 2 * e.s, msg: 's = v² : (2 · a). Die 2 fehlt.' },
      { ask: 1, v: (p.v * p.v) / (2 * e.a), msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
    ];
  },
  tipps: () => ['Zuerst a aus der erlaubten Kraft: a = F : m, F in N.', 'Dann der Weg: s = v² : (2 · a), v in m/s.', 'c) und d): Schau in F = m · v² : (2 · s), wo s und v stehen.'],
  loesung: (p) => {
    const e = e41(p);
    return [
      `${OHNE}${eq(`${w('a')} = ${f('F')} : m`)}, ${eq(`${l('s')} = ${w('v')}² : (2 · ${w('a')})`)}`,
      `a) ${eq(`${w('a')} = ${fmt(p.F)} N : ${p.m} kg = ${w(`<b>${fmt(e.a)} m/s²</b>`)}`)}, das ist etwa ${fmt(e.a / g, 0)}-mal g.`,
      `b) ${eq(`${w('v')} = ${p.v} km/h : 3,6 = ${fmt(e.v, 2)} m/s`)}, ${eq(`${l('s')} = (${fmt(e.v, 2)} m/s)² : (2 · ${fmt(e.a)} m/s²) = ${l(`<b>${fmt(e.s, 2)} m</b>`)}`)}`,
      `c) ${eq(`${f('F')} = m · v² : (2 · s)`)}: halbes s → <b>doppelte Kraft</b>.`,
      'd) v im Quadrat: doppeltes v → 2² = <b>vierfache Kraft</b>.',
      'Warnung: Ohne Gurt ist der Bremsweg am Lenkrad nur wenige Zentimeter. Die Kraft wird dann lebensgefährlich gross.',
    ];
  },
});

// ---------- b42: Kurvenfahrt mit Haftreibung (Tabelle, ohne Bild) ----------
interface P42 { m: number; v: number; r: number; o: number[][] }
/** Haftreibungszahlen Reifen/Strasse: Angaben der Aufgabe (nicht im Tabellenbuch). */
const STR: [string, number][] = [['trocken', 0.8], ['nass', 0.5], ['vereist', 0.1]];
const e42 = (p: P42) => { const v = p.v / 3.6, a = (v * v) / p.r; return { v, a, F: p.m * a, mu: a / g, vn: Math.sqrt(0.5 * g * p.r) }; };
const B42: Task = task<P42>({
  id: 'b42', karte: 'zentripetal', stufe: 3, familie: 'kette', title: 'Kurve: Halten die Reifen? (ohne Bild)', src: `${AP}90/Beispiel 2 und 90/5 (${G})`,
  gen: erst<P42>({ m: 1000, v: 72, r: 130, o: ord(4) }, () => {
    for (;;) {
      const p: P42 = { m: pick([950, 1200, 1400, 1700]), v: pick([36, 45, 54, 63, 72]), r: pick([20, 25, 40, 50, 80]), o: ord(4) }, q = e42(p).mu;
      if (q > 0.13 && q < 0.75 && Math.abs(q - 0.5) > 0.06) return p;
    }
  }),
  text: (p) => `Ein Auto (m = ${p.m} kg) fährt mit ${w(`${p.v} km/h`)} durch eine ebene Kurve mit dem Radius ${l(`r = ${p.r} m`)}. Nur die Haftreibung der Reifen hält es auf der Kreisbahn. Haftreibungszahlen Reifen/Strasse:<table class="tabelle"><tr><th>Strasse</th>${STR.map((q) => `<th>${q[0]}</th>`).join('')}</tr><tr><td>μ_H</td>${STR.map((q) => `<td>${fmt(q[1], 1)}</td>`).join('')}</tr></table>Skizziere zuerst das Auto von oben mit v und der Kraft. a) Wie gross ist die Zentripetalbeschleunigung? b) Wie gross ist die Zentripetalkraft? c) Welche Haftreibungszahl braucht es mindestens? d) Auf welchen Strassen hält das Auto die Spur? e) Wie schnell darf man bei Nässe höchstens fahren? (${G})`,
  loesungsbild: (p) => B.kurve({ r: `r = ${p.r} m`, v: `v = ${p.v} km/h`, F: `F_z = ${fmt(e42(p).F)} N` }),
  asks: (p) => {
    const e = e42(p), nass = e.mu < 0.5;
    return [
      { k: 'a) a', unit: 'm/s²', v: e.a, d: 2 },
      { k: 'b) F_z', unit: 'N', v: e.F },
      { k: 'c) μ_H min', unit: '', v: e.mu, d: 2, tol: 0.03 },
      W('d) Spur hält auf', p.o[0], nass ? 'trocken und nass' : 'nur trocken', [
        nass ? ['nur trocken', `Nass gibt μ_H = 0,5. Nötig sind nur ${fmt(e.mu, 2)}.`] : ['trocken und nass', `Nötig sind ${fmt(e.mu, 2)}. Nass gibt nur 0,5.`],
        ['trocken, nass und vereist', `Vereist gibt nur 0,1. Nötig sind ${fmt(e.mu, 2)}.`],
        ['auf keiner Strasse', `Trocken gibt 0,8. Das ist mehr als ${fmt(e.mu, 2)}.`],
      ]),
      { k: 'e) v_max nass', unit: 'km/h', v: e.vn * 3.6 },
    ];
  },
  fehler: (p) => {
    const e = e42(p);
    return [
      { ask: 0, v: (p.v * p.v) / p.r, msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
      { ask: 0, v: e.v / p.r, msg: 'v steht im Quadrat: a = v² : r.' },
      { ask: 2, v: e.a, msg: 'Teile noch durch g: μ_H · m · g = m · a → μ_H = a : g.' },
      { ask: 4, v: e.vn, msg: 'Das ist v in m/s. Für km/h mal 3,6.' },
      { ask: 4, v: 0.5 * g * p.r * 3.6, msg: 'Das ist v². Zieh zuerst die Wurzel, dann mal 3,6.' },
    ];
  },
  tipps: () => ['Haftreibkraft = Zentripetalkraft: μ_H · m · g = m · v² : r. Die Masse kürzt sich.', 'a = v² : r mit v in m/s. Dann μ_H = a : g.', 'e) v = √(μ_H · g · r), dann mal 3,6.'],
  loesung: (p) => {
    const e = e42(p);
    return [
      `${OHNE}${eq(`${w('a')} = ${w('v')}² : ${l('r')}`)}, ${eq(`${f('F_z')} = m · a`)}, ${eq('μ_H · m · g = m · a')}`,
      `a) ${eq(`${w('v')} = ${p.v} km/h : 3,6 = ${fmt(e.v, 2)} m/s`)}, ${eq(`${w('a')} = (${fmt(e.v, 2)} m/s)² : ${p.r} m = ${w(`<b>${fmt(e.a, 2)} m/s²</b>`)}`)}`,
      `b) ${eq(`${f('F_z')} = ${p.m} kg · ${fmt(e.a, 2)} m/s² = ${f(`<b>${fmt(e.F)} N</b>`)}`)}`,
      `c) ${eq(`μ_H = ${fmt(e.a, 2)} m/s² : 9,81 m/s² = <b>${fmt(e.mu, 2)}</b>`)}`,
      `d) <b>${e.mu < 0.5 ? 'Trocken und nass' : 'Nur trocken'}</b>: Dort ist μ_H grösser als ${fmt(e.mu, 2)}.`,
      `e) ${eq(`${w('v')} = √(0,5 · 9,81 m/s² · ${p.r} m) = ${fmt(e.vn, 2)} m/s = ${w(`<b>${fmt(e.vn * 3.6)} km/h</b>`)}`)}`,
      'Die Masse kürzt sich: Ein schweres Auto rutscht bei der gleichen Geschwindigkeit wie ein leichtes.',
    ];
  },
});

// ---------- b43: Teil auf dem Drehtisch, μ aus dem Tabellenbuch, Drehzahl gesucht ----------
/** Tabellenbuch Metall S. 38: Haftreibungszahl und Gleitreibungszahl, trocken bzw. geschmiert. */
const PAAR = [
  { t: 'Das Werkstück und der Tisch sind aus Stahl, beide trocken.', n: 'Stahl/Stahl, trocken', h: 0.25, gl: 0.15 },
  { t: 'Das Werkstück und der Tisch sind aus Stahl, beide eingeölt.', n: 'Stahl/Stahl, geschmiert', h: 0.1, gl: 0.1 },
  { t: 'Der Tisch ist mit Holz belegt, das Werkstück ist aus Stahl. Alles ist trocken.', n: 'Stahl/Holz, trocken', h: 0.55, gl: 0.35 },
];
interface P43 { i: number; r: number; m: number; o: number[][] }
const n43 = (mu: number, r: number) => (Math.sqrt((mu * g) / (r / 1000)) / (2 * Math.PI)) * 60;
const B43: Task = task<P43>({
  id: 'b43', karte: 'zentripetal', stufe: 3, familie: 'umgekehrt', title: 'Drehtisch: Ab welcher Drehzahl rutscht das Teil?', src: `${AP}91/15; μ nach Tabellenbuch S. 38 (${G})`,
  gen: () => ({ i: pick([0, 1, 2]), r: pick([150, 200, 250, 300]), m: pick([2, 3, 5, 8]), o: ord(3) }),
  draw: (p) => kreisbahn({ m: `m = ${p.m} kg`, r: `r = ${p.r} mm`, n: 'n = ?', F: 'F_R', titel: 'Werkstück auf dem Drehtisch von oben' }),
  text: (p) => `Ein Werkstück (m = ${p.m} kg) liegt lose auf einem waagrechten Drehtisch, ${l(`${p.r} mm`)} neben der Drehachse. ${PAAR[p.i].t} Die Drehzahl steigt langsam. a) Hol die Haftreibungszahl aus dem Tabellenbuch. b) Bei welcher Winkelgeschwindigkeit beginnt das Teil zu rutschen? c) Welche Drehzahl ist das? d) Was gilt für ein doppelt so schweres Werkstück aus dem gleichen Stoff? (${G})`,
  asks: (p) => {
    const mu = PAAR[p.i].h, om = Math.sqrt((mu * g) / (p.r / 1000));
    return [
      { k: 'a) μ_H', unit: '', v: mu, exakt: true },
      { k: 'b) ω', unit: '1/s', v: om, d: 2 },
      { k: 'c) n', unit: '1/min', v: n43(mu, p.r) },
      W('d) Doppelte Masse', p.o[0], 'Es rutscht bei der gleichen Drehzahl', [
        ['Es rutscht schon bei tieferer Drehzahl', 'Es braucht doppelt so viel Zentripetalkraft, hat aber auch doppelt so viel Reibkraft. m kürzt sich.'],
        ['Es rutscht erst bei höherer Drehzahl', 'Es hat doppelt so viel Reibkraft, braucht aber auch doppelt so viel Zentripetalkraft. m kürzt sich.'],
      ]),
    ];
  },
  fehler: (p) => {
    const q = PAAR[p.i], om2 = (q.h * g) / (p.r / 1000);
    return [
      { ask: 0, v: q.gl, msg: 'Das ist die Gleitreibungszahl. Das Teil liegt noch still auf dem Tisch: Haftreibung.' },
      { ask: 1, v: om2, msg: 'Das ist ω². Zieh noch die Wurzel.' },
      { ask: 1, v: Math.sqrt((q.h * g) / p.r), msg: 'Der Radius muss in m stehen: mm : 1000.' },
      { ask: 2, v: Math.sqrt(om2) / (2 * Math.PI), msg: 'Das ist n in 1/s. Mal 60 gibt 1/min.' },
      { ask: 2, v: n43(q.gl, p.r), msg: 'Du hast mit der Gleitreibungszahl gerechnet. Vor dem Rutschen gilt die Haftreibungszahl.' },
    ];
  },
  tipps: () => ['Nur die Haftreibung hält das Teil auf dem Kreis: μ_H · m · g = m · r · ω².', 'm kürzt sich: ω = √(μ_H · g : r), r in m.', 'n = ω : (2 · π), mal 60 für 1/min.'],
  loesung: (p) => {
    const q = PAAR[p.i], om = Math.sqrt((q.h * g) / (p.r / 1000));
    return [
      `${OHNE}${eq(`μ_H · m · g = m · ${l('r')} · ω²`)} → ${eq(`ω = √(μ_H · g : ${l('r')})`)}, ${eq('n = ω : (2 · π)')}`,
      `a) Tabellenbuch, Reibungszahlen: ${q.n}, Haftreibungszahl <b>μ_H = ${q.h.toFixed(2).replace('.', ',')}</b>`,
      `b) ${eq(`ω = √(${fmt(q.h, 2)} · 9,81 m/s² : ${fmt(p.r / 1000, 2)} m) = <b>${fmt(om, 2)} 1/s</b>`)}`,
      `c) ${eq(`n = ${fmt(om, 2)} 1/s : (2 · π) · 60 = <b>${fmt(n43(q.h, p.r))}/min</b>`)}`,
      'd) <b>Gleiche Drehzahl.</b> Die Masse kürzt sich.',
      'Warnung: Werkstücke immer spannen. Ein loses Teil fliegt schon bei kleiner Drehzahl weg.',
    ];
  },
});

// ---------- b44: Stapler in der Kurve: kippen oder rutschen? ----------
interface P44 { b: number; h: number; r: number; mu: number; o: number[][] }
const e44 = (p: P44) => { const ak = (g * p.b) / (2 * p.h), ar = p.mu * g; return { ak, ar, vk: Math.sqrt(ak * p.r), vr: Math.sqrt(ar * p.r) }; };
const B44: Task = task<P44>({
  id: 'b44', karte: 'zentripetal', stufe: 3, familie: 'begruenden', title: 'Stapler in der Kurve: Kippt er oder rutscht er?', src: `${AP}91/8 (${G})`,
  gen: () => {
    for (;;) {
      const p: P44 = { b: pick([900, 1000, 1100]), h: pick([700, 900, 1000, 1200]), r: pick([3, 4, 5, 6]), mu: pick([0.4, 0.6, 0.7]), o: ord(4) }, e = e44(p);
      if (Math.abs(e.ak / e.ar - 1) > 0.12) return p;
    }
  },
  draw: (p) => B.staplerHinten({ b: String(p.b), h: String(p.h) }),
  loesungsbild: (p) => B.staplerHinten({ b: String(p.b), h: String(p.h), kraefte: true }),
  text: (p) => `Ein Gabelstapler fährt eine enge Linkskurve mit dem Radius ${l(`r = ${p.r} m`)}. Das Bild zeigt ihn vereinfacht von hinten: Spurbreite und Höhe des Schwerpunkts S in mm. Haftreibungszahl Reifen/Hallenboden μ_H = ${fmt(p.mu)}. Der Fahrer spürt die Zentrifugalkraft F_z im Schwerpunkt. a) Bei welcher Zentripetalbeschleunigung beginnt der Stapler um K zu kippen? b) Welche Geschwindigkeit ist das? c) Bei welcher Zentripetalbeschleunigung beginnen die Reifen zu rutschen? d) Was passiert zuerst, wenn er immer schneller fährt? (${G})`,
  asks: (p) => {
    const e = e44(p), k = e.ak < e.ar, K = 'Er kippt nach aussen um', R = 'Er rutscht nach aussen weg';
    return [
      { k: 'a) a zum Kippen', unit: 'm/s²', v: e.ak, d: 2 },
      { k: 'b) v zum Kippen', unit: 'km/h', v: e.vk * 3.6, tol: 0.02 },
      { k: 'c) a zum Rutschen', unit: 'm/s²', v: e.ar, d: 2 },
      W('d) Zuerst', p.o[0], k ? K : R, [
        [k ? R : K, `Vergleiche: Kippen ab ${fmt(e.ak, 2)} m/s², Rutschen ab ${fmt(e.ar, 2)} m/s². Der kleinere Wert kommt zuerst.`],
        ['Er kippt nach innen um', 'Die Zentrifugalkraft zeigt von der Kurvenmitte weg, also nach aussen.'],
        ['Er rutscht nach innen weg', 'Die Zentrifugalkraft zeigt von der Kurvenmitte weg, also nach aussen.'],
      ]),
    ];
  },
  fehler: (p) => {
    const e = e44(p);
    return [
      { ask: 0, v: 2 * e.ak, msg: 'S liegt in der Mitte. Der Hebelarm von F_G um K ist nur die halbe Spurbreite.' },
      { ask: 0, v: (g * p.h) / (p.b / 2), msg: 'Hebelarme vertauscht: F_z wirkt mit h, F_G mit der halben Spurbreite.' },
      { ask: 1, v: e.vk, msg: 'Das ist v in m/s. Für km/h mal 3,6.' },
      { ask: 1, v: e.ak * p.r * 3.6, msg: 'a · r ist v². Zieh zuerst die Wurzel.' },
    ];
  },
  tipps: () => ['Kippen: Drehpunkt K. F_z will umwerfen, F_G hält dagegen. ΣM↻ = ΣM↺.', 'm · a · h = m · g · b : 2. Die Masse kürzt sich. Dann v = √(a · r).', 'Rutschen: m · a = μ_H · m · g. Der kleinere der zwei Werte kommt zuerst.'],
  loesung: (p) => {
    const e = e44(p), k = e.ak < e.ar;
    return [
      `${OHNE}${eq(`${f('F_z')} · ${l('h')} = ${f('F_G')} · ${l('b')} : 2`)} → ${eq(`${w('a')} = g · ${l('b')} : (2 · ${l('h')})`)}, ${eq(`${w('v')} = √(${w('a')} · ${l('r')})`)}`,
      `a) ${eq(`${w('a')} = 9,81 m/s² · ${p.b} mm : (2 · ${p.h} mm) = ${w(`<b>${fmt(e.ak, 2)} m/s²</b>`)}`)}`,
      `b) ${eq(`${w('v')} = √(${fmt(e.ak, 2)} m/s² · ${p.r} m) = ${fmt(e.vk, 2)} m/s = ${w(`<b>${fmt(e.vk * 3.6)} km/h</b>`)}`)}`,
      `c) ${eq(`${w('a')} = μ_H · g = ${fmt(p.mu)} · 9,81 m/s² = ${w(`<b>${fmt(e.ar, 2)} m/s²</b>`)}`)}`,
      `d) ${eq(`${fmt(k ? e.ak : e.ar, 2)} m/s² < ${fmt(k ? e.ar : e.ak, 2)} m/s²`)}: <b>${k ? 'Er kippt zuerst.' : 'Er rutscht zuerst.'}</b>`,
      'Warnung: Eine Last auf hoher Gabel hebt den Schwerpunkt. Dann kippt der Stapler schon viel langsamer. Last beim Fahren immer unten halten.',
    ];
  },
});

export const AP_ABGLEICH: Task[] = sauber([B39, B41, B38, B40, B42, B43, B44]);
