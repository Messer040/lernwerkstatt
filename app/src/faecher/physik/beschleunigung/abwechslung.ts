// Abwechslung Runde 1 (22.12.2026): Reibgrenze mit μ aus dem TB, Messtabelle, zwei Massen über einer Rolle,
// Wagen auf der Rampe, Aufprall (Fehler finden), Ausrollversuch.
// Basis: Tabellenbuch Metall S. 30 (a = Δv : Δt), S. 34 (F = m · a, F_G = m · g), S. 38 (Reibungszahlen), g = 9,81 m/s².
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Kap. 3.2.2: 87/9–10, 87/18, 88/21, 89/29–30. Eigene Worte und Bilder.
// (87/15–16, 88/22–24 und 88/27 stehen schon in fahrwiderstand.ts: bf3 bis bf6.)
import { erst } from '../../../core/erst';
import { task, type Task } from '../../../core/types';
import { eq, f, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-abwechslung';
import { wagen } from './bilder';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';
const rad = (d: number) => (d * Math.PI) / 180;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- b32: Rutscht das Teil? μ aus dem Tabellenbuch (nur Text) ----------
/** Tabellenbuch Metall S. 38: Haftreibungszahl (h), Gleitreibungszahl (gl). */
const PAAR = [
  { t: 'Auf der Ladefläche aus Holz liegt eine Stahlplatte. Alles ist trocken.', n: 'Stahl/Holz, trocken', h: 0.55, gl: 0.35 },
  { t: 'Auf der Ladefläche aus Holz steht ein Gestell mit Holzfüssen. Alles ist trocken.', n: 'Holz/Holz, trocken', h: 0.5, gl: 0.3 },
  { t: 'Auf der Ladefläche aus Stahlblech liegt ein Stahlträger. Alles ist trocken.', n: 'Stahl/Stahl, trocken', h: 0.25, gl: 0.15 },
  { t: 'Auf der Ladefläche aus Stahlblech liegt ein eingeöltes Drehteil aus Stahl.', n: 'Stahl/Stahl, geschmiert', h: 0.1, gl: 0.1 },
];
type P32 = { i: number; v: number; t: number; o: number[][] };
const a32 = (p: P32) => p.v / 3.6 / p.t;
const B32: Task = task({
  id: 'b32', karte: 'fahrwiderstand', stufe: 2, familie: 'rechnen', title: 'Rutscht die Ladung? μ aus dem Tabellenbuch (ohne Bild)', src: `${AP}88/21; μ nach Tabellenbuch S. 38 (g = 9,81 m/s²)`,
  gen: () => {
    for (;;) {
      const p: P32 = { i: pick([0, 1, 2, 3]), v: pick([36, 45, 54, 72, 80]), t: pick([2, 2.5, 3, 4, 5, 8, 12, 20]), o: ord(3) };
      const q = a32(p) / (PAAR[p.i].h * g);
      if (q > 0.4 && q < 2.2 && Math.abs(q - 1) > 0.12 && a32(p) < 8) return p;
    }
  },
  text: (p) => `${PAAR[p.i].t} Die Ladung ist nicht gesichert. Der Lkw bremst gleichmässig von ${w(`${p.v} km/h`)} in ${fmt(p.t)} s bis zum Stillstand. Mach zuerst eine Skizze mit allen Kräften an der Ladung. a) Hol die passende Reibungszahl μ aus dem Tabellenbuch. Die Ladung liegt noch still auf der Ladefläche. b) Welche Verzögerung ist höchstens erlaubt? c) Wie stark verzögert der Lkw? d) Rutscht die Ladung? (g = 9,81 m/s²)`,
  loesungsbild: (p) => B.bremskraefte({ a: `a = ${fmt(a32(p), 2)} m/s²`, v: `v = ${p.v} km/h` }),
  asks: (p) => {
    const mu = PAAR[p.i].h, a = a32(p), ja = a > mu * g;
    const J = 'Ja, a ist grösser als a_max', N = 'Nein, a ist kleiner als a_max';
    return [
      { k: 'a) μ', unit: '', v: mu, exakt: true },
      { k: 'b) a_max', unit: 'm/s²', v: mu * g, d: 2 },
      { k: 'c) a', unit: 'm/s²', v: a, d: 2 },
      W('d) Rutscht sie?', p.o[0], ja ? J : N, [
        [ja ? N : J, `Vergleiche nochmals: a = ${fmt(a, 2)} m/s² und a_max = ${fmt(mu * g, 2)} m/s².`],
        ['Unklar, die Masse m ist nicht bekannt', 'μ · m · g = m · a_max: Die Masse kürzt sich. Du brauchst sie nicht.'],
      ]),
    ];
  },
  fehler: (p) => {
    const q = PAAR[p.i];
    return [
      { ask: 0, v: q.gl, msg: 'Das ist die Gleitreibungszahl. Die Ladung liegt noch still: Nimm die Spalte Haftreibungszahl.' },
      { ask: 1, v: q.gl * g, msg: 'Du hast mit der Gleitreibungszahl gerechnet. Vor dem Rutschen gilt die Haftreibungszahl.' },
      { ask: 2, v: p.v / p.t, msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
    ];
  },
  tipps: () => [
    'Tabellenbuch, Reibungszahlen: zuerst die Werkstoffpaarung suchen, dann Haftreibung, dann trocken oder geschmiert.',
    'Nur die Reibkraft bremst die Ladung: μ · m · g = m · a_max. Die Masse kürzt sich.',
    'Verzögerung des Lkw: a = Δv : Δt mit v in m/s. Dann a mit a_max vergleichen.',
  ],
  loesung: (p) => {
    const q = PAAR[p.i], a = a32(p), am = q.h * g;
    return [
      `Formel ohne Zahlen: ${eq('μ · m · g = m · a_max')} → ${eq(`${w('a_max')} = μ · g`)}, ${eq(`${w('a')} = Δv : Δt`)}`,
      `a) Tabellenbuch, Reibungszahlen: ${q.n}, Haftreibungszahl <b>μ = ${q.h.toFixed(2).replace('.', ',')}</b>`,
      `b) ${eq(`${w('a_max')} = ${fmt(q.h, 2)} · 9,81 m/s² = ${w(`${fmt(am, 2)} m/s²`)}`)}`,
      `c) ${eq(`${w('v')} = ${p.v} km/h : 3,6 = ${fmt(p.v / 3.6, 2)} m/s`)}, ${eq(`${w('a')} = ${fmt(p.v / 3.6, 2)} m/s : ${fmt(p.t)} s = ${w(`${fmt(a, 2)} m/s²`)}`)}`,
      a > am
        ? `d) <b>Ja, sie rutscht</b> nach vorne: ${eq(`${fmt(a, 2)} m/s² > ${fmt(am, 2)} m/s²`)}. Die Ladung muss mit Gurten gesichert werden.`
        : `d) <b>Nein:</b> ${eq(`${fmt(a, 2)} m/s² < ${fmt(am, 2)} m/s²`)}. Bei einer Vollbremsung kann sie trotzdem rutschen. Ladung immer sichern.`,
    ];
  },
});

// ---------- b33: Messtabelle v über t, daraus a und F ----------
type P33 = { m: number; t: number; v0: number; v1: number; kmh: boolean; o: number[][] };
const e33 = (p: P33) => ({ a1: (p.v1 - p.v0) / (2 * p.t), a2: -p.v1 / p.t });
const B33: Task = task({
  id: 'b33', karte: 'vt', stufe: 2, familie: 'bild', title: 'Messtabelle: Aus v und t zur Kraft', src: `${AP}87/18 (als Tabelle)`,
  gen: erst<P33>({ m: 2.5, t: 5, v0: 2, v1: 6, kmh: false, o: ord(3) }, () => {
    const v0 = pick([1, 2, 3]);
    return { m: pick([20, 80, 250, 1200]), t: pick([2, 4, 5]), v0, v1: v0 + pick([2, 3, 4]), kmh: pick([true, false]), o: ord(3) };
  }),
  text: (p) => {
    const z = (v: number) => fmt(p.kmh ? v * 3.6 : v, 1), vs = [p.v0, p.v0, (p.v0 + p.v1) / 2, p.v1, p.v1, 0];
    return `Ein Transportwagen (m = ${fmt(p.m)} kg) fährt geradeaus. Ein Messgerät schreibt die Geschwindigkeit auf. Zwischen den Messpunkten ändert sie sich gleichmässig.` +
      tab(['t in s', `v in ${p.kmh ? 'km/h' : 'm/s'}`], vs.map((v, i) => [String(i * p.t), z(v)])) +
      `a) Wie gross ist die Beschleunigung zwischen ${p.t} s und ${3 * p.t} s? b) Welche Kraft beschleunigt den Wagen dort? c) Wann wirkt keine beschleunigende Kraft? d) Wie gross ist die Bremskraft am Schluss (Betrag)? Zeichne zum Schluss das F-t-Diagramm.`;
  },
  loesungsbild: (p) => {
    const { a1, a2 } = e33(p), F1 = p.m * a1, F2 = p.m * a2, t = p.t;
    return B.ftDiagramm([[0, t, 0], [t, 3 * t, F1], [3 * t, 4 * t, 0], [4 * t, 5 * t, F2]], 5 * t, t)
      .fertig([{ t: 2 * t, v: F1, text: `${fmt(F1)} N`, dy: -10 }, { t: 4.5 * t, v: F2, text: `−${fmt(-F2)} N`, dy: 24 }], 'N');
  },
  asks: (p) => {
    const { a1, a2 } = e33(p), t = p.t;
    const Z = (a: number, b: number) => `${a * t}–${(a + 1) * t} s und ${b * t}–${(b + 1) * t} s`;
    return [
      { k: 'a) a', unit: 'm/s²', v: a1, d: 2, tol: 0.03 },
      { k: 'b) F', unit: 'N', v: p.m * a1, tol: 0.03 },
      W('c) Keine Kraft', p.o[0], Z(0, 3), [
        [Z(1, 2), 'Dort wird v grösser. Ändert sich v, gibt es eine Beschleunigung und eine Kraft.'],
        [Z(0, 4), 'Am Schluss sinkt v auf null. Das ist Bremsen, dort wirkt die grösste Kraft.'],
      ]),
      { k: 'd) Bremskraft', unit: 'N', v: -p.m * a2, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const { a1, a2 } = e33(p), t = p.t;
    return [
      { ask: 0, v: p.v1 / (3 * t), msg: 'Nimm die Änderung: Δv = v am Ende − v am Anfang, Δt = nur dieser Abschnitt.' },
      { ask: 0, v: (p.v1 - p.v0) / (3 * t), msg: `Δt ist nur dieser Abschnitt: ${3 * t} s − ${t} s = ${2 * t} s.` },
      ...(p.kmh ? [{ ask: 0, v: a1 * 3.6, msg: 'Die Tabelle ist in km/h. Zuerst : 3,6 in m/s.' }, { ask: 3, v: -p.m * a2 * 3.6, msg: 'Die Tabelle ist in km/h. Zuerst : 3,6 in m/s.' }] : []),
      { ask: 3, v: p.m * a1, msg: 'Das ist die Kraft beim Beschleunigen. Am Schluss sinkt v in einem einzigen Zeitschritt auf null.' },
    ];
  },
  tipps: (p) => [
    `Suche in der Tabelle die Abschnitte: v gleich, v steigt, v sinkt.${p.kmh ? ' Achtung: v steht in km/h.' : ''}`,
    'a = Δv : Δt. Δv = Ende minus Anfang des Abschnitts.',
    'F = m · a. Bleibt v gleich, ist a = 0 und damit F = 0.',
  ],
  loesung: (p) => {
    const { a1, a2 } = e33(p), dv = p.v1 - p.v0, t = p.t;
    return [
      `Formel ohne Zahlen: ${eq(`${w('a')} = Δv : Δt`)}, ${eq(`${f('F')} = m · a`)}`,
      ...(p.kmh ? [`Umrechnen: ${eq(`${fmt(p.v0 * 3.6, 1)} km/h : 3,6 = ${fmt(p.v0)} m/s`)}, ${eq(`${fmt(p.v1 * 3.6, 1)} km/h : 3,6 = ${fmt(p.v1)} m/s`)}`] : []),
      `a) ${eq(`${w('a')} = (${fmt(p.v1)} m/s − ${fmt(p.v0)} m/s) : (${3 * t} s − ${t} s) = ${fmt(dv)} m/s : ${2 * t} s = ${w(`${fmt(a1, 2)} m/s²`)}`)}`,
      `b) ${eq(`${f('F')} = ${fmt(p.m)} kg · ${fmt(a1, 3)} m/s² = ${f(`${fmt(p.m * a1)} N`)}`)}`,
      `c) v bleibt gleich bei <b>0–${t} s und ${3 * t}–${4 * t} s</b>: a = 0, also F = 0.`,
      `d) ${eq(`${w('a')} = (0 − ${fmt(p.v1)} m/s) : ${t} s = −${fmt(-a2, 2)} m/s²`)}, ${eq(`${f('F')} = ${fmt(p.m)} kg · ${fmt(-a2, 3)} m/s² = ${f(`${fmt(-p.m * a2)} N`)}`)}, gegen die Fahrtrichtung.`,
    ];
  },
});

// ---------- b34: zwei Massen am Seil über einer Rolle (nur Text) ----------
type P34 = { m1: number; m2: number; mz: number; h: number };
const e34 = (p: P34) => { const F = ((p.m1 - p.m2) / 1000) * g, mg = (p.m1 + p.m2 + p.mz) / 1000; return { F, mg, a: F / mg }; };
const B34: Task = task({
  id: 'b34', karte: 'fahrwiderstand', stufe: 3, familie: 'kette', title: 'Zwei Massen über einer Rolle (ohne Bild)', src: `${AP}89/29 (g = 9,81 m/s²)`,
  gen: erst<P34>({ m1: 510, m2: 500, mz: 25, h: 1 }, () => {
    const m2 = pick([200, 300, 400, 500]);
    return { m2, m1: m2 + pick([10, 20, 30, 50]), mz: pick([20, 25, 40, 60]), h: pick([0.8, 1, 1.2, 1.5]) };
  }),
  text: (p) => `Über eine Rolle läuft ein Faden. Links hängt ein Massestück mit ${p.m2} g, rechts eines mit ${p.m1} g. Faden und Rolle bewegen sich mit, sie wirken zusammen wie eine Masse von ${p.mz} g. Reibung gibt es keine. Mach zuerst eine Skizze mit den Kräften. a) Welche Kraft treibt die Bewegung an? b) Wie gross ist die bewegte Masse insgesamt? c) Wie gross ist die Beschleunigung? d) Das schwerere Stück startet aus der Ruhe. Wie lange braucht es für ${fmt(p.h)} m? (g = 9,81 m/s²)`,
  loesungsbild: (p) => B.fallmaschine({ m1: `m_1 = ${p.m1} g`, m2: `m_2 = ${p.m2} g`, a: `a = ${fmt(e34(p).a, 3)} m/s²` }),
  asks: (p) => {
    const e = e34(p);
    return [
      { k: 'a) F', unit: 'N', v: e.F, d: 3, tol: 0.02 },
      { k: 'b) m gesamt', unit: 'kg', v: e.mg, d: 3, tol: 0.005 },
      { k: 'c) a', unit: 'm/s²', v: e.a, d: 3, tol: 0.02 },
      { k: 'd) t', unit: 's', v: Math.sqrt((2 * p.h) / e.a), d: 2, tol: 0.02 },
    ];
  },
  fehler: (p) => {
    const e = e34(p);
    return [
      { ask: 0, v: (p.m1 / 1000) * g, msg: 'Das linke Massestück zieht dagegen. Antrieb ist nur der Unterschied: F_G1 − F_G2.' },
      { ask: 0, v: ((p.m1 + p.m2) / 1000) * g, msg: 'Die zwei Gewichtskräfte ziehen an verschiedenen Enden. Sie wirken gegeneinander: abziehen.' },
      { ask: 0, v: e.F * 1000, msg: 'Die Massen sind in g. Für N brauchst du kg.' },
      { ask: 1, v: (p.m1 - p.m2) / 1000, msg: 'Bewegt werden beide Massestücke, Faden und Rolle. Alles addieren.' },
      { ask: 2, v: g, msg: 'Das wäre der freie Fall. Hier bremst das zweite Massestück.' },
      { ask: 2, v: e.F / (p.m1 / 1000), msg: 'Nicht nur das schwere Stück bewegt sich. Teile durch die ganze bewegte Masse.' },
      { ask: 3, v: Math.sqrt(p.h / e.a), msg: 's = a · t² : 2, also t = √(2 · s : a). Die 2 fehlt.' },
    ];
  },
  tipps: () => [
    'Rechts zieht F_G1, links zieht F_G2 dagegen. Der Unterschied treibt an.',
    'Bewegt wird alles: beide Massestücke, Faden und Rolle. a = F : m_gesamt.',
    'Aus der Ruhe: s = a · t² : 2 → t = √(2 · s : a).',
  ],
  loesung: (p) => {
    const e = e34(p);
    return [
      `Formel ohne Zahlen: ${eq(`${f('F')} = (m_1 − m_2) · g`)}, ${eq(`${w('a')} = ${f('F')} : m_ges`)}, ${eq(`t = √(2 · s : ${w('a')})`)}`,
      `a) ${eq(`${f('F')} = (${fmt(p.m1 / 1000, 3)} kg − ${fmt(p.m2 / 1000, 3)} kg) · 9,81 m/s² = ${f(`${fmt(e.F, 4)} N`)}`)}`,
      `b) ${eq(`m_ges = ${p.m1} g + ${p.m2} g + ${p.mz} g = ${p.m1 + p.m2 + p.mz} g = ${fmt(e.mg, 3)} kg`)}`,
      `c) ${eq(`${w('a')} = ${fmt(e.F, 4)} N : ${fmt(e.mg, 3)} kg = ${w(`${fmt(e.a, 3)} m/s²`)}`)}`,
      `d) ${eq(`t = √(2 · ${fmt(p.h)} m : ${fmt(e.a, 3)} m/s²) = ${fmt(Math.sqrt((2 * p.h) / e.a), 2)} s`)}`,
      'Kleine Kraft, grosse Masse: Darum läuft es langsam. So kann man g mit einer Stoppuhr messen.',
    ];
  },
});

// ---------- b35: Wagen auf der Rampe mit Gegengewicht (Bild) ----------
type P35 = { mA: number; mB: number; mz: number; al: number; o: number[][] };
const e35 = (p: P35) => { const FH = p.mA * g * Math.sin(rad(p.al)), FB = p.mB * g, F = FB - FH; return { FH, FB, F, a: F / (p.mA + p.mB + p.mz) }; };
const B35: Task = task({
  id: 'b35', karte: 'fahrwiderstand', stufe: 3, familie: 'umgekehrt', title: 'Wagen auf der Rampe: halten oder fahren lassen?', src: `${AP}89/30 (g = 9,81 m/s²)`,
  gen: erst<P35>({ mA: 0.5, mB: 0.3, mz: 0.1, al: 30, o: ord(3) }, () => {
    for (;;) {
      const mA = pick([20, 30, 40, 50]), al = pick([20, 25, 30, 35]), mB = pick([10, 15, 20, 25, 30, 35]), q = mB / (mA * Math.sin(rad(al)));
      if (q > 1.15 && q < 1.9) return { mA, mB, mz: pick([2, 3, 4]), al, o: ord(3) };
    }
  }),
  draw: (p) => B.rampenwagen(p, { mA: `m_A = ${fmt(p.mA)} kg`, mB: `m_B = ${fmt(p.mB)} kg`, al: `${p.al}°` }),
  loesungsbild: (p) => B.rampenwagen(p, { mA: `m_A = ${fmt(p.mA)} kg`, mB: `m_B = ${fmt(p.mB)} kg`, al: `${p.al}°`, FH: 'F_H', FG: 'F_GB' }),
  text: (p) => `Ein Wagen A steht auf einer Rampe. Ein Seil verbindet ihn über eine Rolle mit dem Gegengewicht B (siehe Bild). Die Rolle dreht mit und wirkt wie eine zusätzliche Masse von ${fmt(p.mz)} kg. Reibung ist vernachlässigt. a) Wie gross ist die Hangabtriebskraft am Wagen? b) Mit welcher Kraft muss man bremsen, damit alles stehen bleibt oder gleichmässig läuft? c) Man lässt die Bremse los. Wie gross ist die Beschleunigung? d) Wie schwer müsste B sein, damit keine Bremse nötig ist? (g = 9,81 m/s²)`,
  asks: (p) => {
    const e = e35(p);
    return [
      { k: 'a) F_H', unit: 'N', v: e.FH },
      { k: 'b) Bremskraft', unit: 'N', v: e.F, tol: 0.03 },
      { k: 'c) a', unit: 'm/s²', v: e.a, d: 2, tol: 0.03 },
      { k: 'd) m_B', unit: 'kg', v: p.mA * Math.sin(rad(p.al)), d: 2 },
    ];
  },
  fehler: (p) => {
    const e = e35(p);
    return [
      { ask: 0, v: p.mA * g, msg: 'Das ist die ganze Gewichtskraft. Entlang der Rampe wirkt nur F_G · sin α.' },
      { ask: 0, v: p.mA * g * Math.cos(rad(p.al)), msg: 'cos α gibt die Normalkraft auf die Rampe. Entlang der Rampe zieht F_G · sin α.' },
      { ask: 1, v: e.FB, msg: 'Der Wagen zieht mit F_H dagegen. Die Bremse hält nur den Unterschied.' },
      { ask: 1, v: e.FB + e.FH, msg: 'Die zwei Kräfte ziehen an verschiedenen Enden des Seils. Abziehen.' },
      { ask: 2, v: e.F / p.mA, msg: 'Es bewegen sich Wagen, Gegengewicht und Rolle. Teile durch die Summe der Massen.' },
      { ask: 2, v: e.F / (p.mA + p.mB), msg: 'Die Rolle dreht mit. Ihre Masse gehört auch zur Summe.' },
      { ask: 3, v: p.mA, msg: 'Die Rampe trägt einen Teil. B muss nur F_H ausgleichen.' },
    ];
  },
  tipps: () => [
    'Am Seil ziehen zwei Kräfte gegeneinander: das Gewicht von B und die Hangabtriebskraft von A.',
    'F_H = m_A · g · sin α. Bremskraft = m_B · g − F_H.',
    'a = Bremskraft : (m_A + m_B + m_Rolle). Bei d) ist m_B · g = F_H.',
  ],
  loesung: (p) => {
    const e = e35(p), mg = p.mA + p.mB + p.mz;
    return [
      `Formel ohne Zahlen: ${eq(`${f('F_H')} = m_A · g · sin α`)}, ${eq(`${f('F')} = m_B · g − ${f('F_H')}`)}, ${eq(`${w('a')} = ${f('F')} : (m_A + m_B + m_Rolle)`)}`,
      `a) ${eq(`${f('F_H')} = ${fmt(p.mA)} kg · 9,81 m/s² · sin ${p.al}° = ${f(`${fmt(e.FH)} N`)}`)}`,
      `b) ${eq(`${f('F_GB')} = ${fmt(p.mB)} kg · 9,81 m/s² = ${fmt(e.FB)} N`)}, ${eq(`${f('F')} = ${fmt(e.FB)} N − ${fmt(e.FH)} N = ${f(`${fmt(e.F)} N`)}`)}`,
      `c) ${eq(`${w('a')} = ${fmt(e.F)} N : ${fmt(mg)} kg = ${w(`${fmt(e.a, 2)} m/s²`)}`)}. B sinkt, der Wagen fährt hinauf.`,
      `d) ${eq('m_B · g = m_A · g · sin α')} → ${eq(`m_B = ${fmt(p.mA)} kg · sin ${p.al}° = ${fmt(p.mA * Math.sin(rad(p.al)), 2)} kg`)}. g kürzt sich.`,
    ];
  },
});

// ---------- b36: Fehler finden, Ball prallt zurück (nur Text) ----------
type P36 = { m: number; v: number; t: number; o: number[][] };
const B36: Task = task({
  id: 'b36', karte: 'kraftgesetz', stufe: 2, familie: 'fehler', title: 'Fehler finden: Ball prallt zurück (ohne Bild)', src: `${AP}87/10`,
  gen: erst<P36>({ m: 200, v: 8, t: 80, o: ord(4) }, () => ({ m: pick([60, 150, 200, 280, 420]), v: pick([5, 8, 10, 12, 15]), t: pick([20, 40, 50, 80]), o: ord(4) })),
  text: (p) => {
    const a = p.v / (p.t / 1000);
    return `Ein Ball (m = ${p.m} g) trifft gerade auf eine Wand und prallt gleich schnell zurück. Vorher und nachher ist ${w(`v = ${p.v} m/s`)}. Der Kontakt mit der Wand dauert ${p.t} ms. Mach zuerst eine Skizze mit v vorher und nachher. Nina rechnet die mittlere Kraft:<br>Zeile 1: Δt = ${p.t} ms = ${fmt(p.t / 1000, 3)} s<br>Zeile 2: a = v : Δt = ${p.v} m/s : ${fmt(p.t / 1000, 3)} s = ${fmt(a)} m/s²<br>Zeile 3: F = m · a = ${fmt(p.m / 1000, 3)} kg · ${fmt(a)} m/s² = ${fmt((p.m / 1000) * a)} N<br>a) Was ist falsch? b) Wie gross ist a richtig? c) Wie gross ist die mittlere Kraft auf die Wand?`;
  },
  loesungsbild: (p) => B.aufprall({ v: `${p.v} m/s`, F: 'F' }),
  asks: (p) => {
    const a = (2 * p.v) / (p.t / 1000);
    return [
      W('a) Fehler', p.o[0], 'Zeile 2: Δv ist 2 · v, der Ball kehrt um', [
        ['Zeile 1: ms muss man durch 100 teilen', 'milli heisst Tausendstel: 1000 ms = 1 s. Zeile 1 stimmt.'],
        ['Zeile 2: Δv ist null, v bleibt gleich gross', 'Nur der Betrag bleibt gleich. Die Richtung kehrt um: von +v auf −v.'],
        ['Zeile 3: Die Masse muss in Gramm stehen', 'Für N braucht es kg: 1 N = 1 kg · m/s².'],
      ]),
      { k: 'b) a', unit: 'm/s²', v: a },
      { k: 'c) F', unit: 'N', v: (p.m / 1000) * a },
    ];
  },
  fehler: (p) => {
    const a = (2 * p.v) / (p.t / 1000);
    return [
      { ask: 1, v: a / 2, msg: 'Das ist Ninas Wert. Er gilt, wenn der Ball an der Wand liegen bleibt. Hier kehrt er um: Δv = 2 · v.' },
      { ask: 2, v: ((p.m / 1000) * a) / 2, msg: 'Das ist Ninas Wert. Mit Δv = 2 · v wird die Kraft doppelt so gross.' },
      { ask: 2, v: p.m * a, msg: 'Gramm zuerst in kg umrechnen (: 1000).' },
    ];
  },
  tipps: () => [
    'Schau die Richtung an: Vorher fliegt der Ball zur Wand, nachher weg von der Wand.',
    'Δv = v − (−v) = 2 · v.',
    'a = 2 · v : Δt, dann F = m · a mit m in kg.',
  ],
  loesung: (p) => {
    const t = p.t / 1000, a = (2 * p.v) / t;
    return [
      `Formel ohne Zahlen: ${eq(`${w('a')} = Δv : Δt = 2 · v : Δt`)}, ${eq(`${f('F')} = m · a`)}`,
      `a) <b>Zeile 2:</b> Der Ball bremst zuerst auf null und wird dann gleich stark zurück beschleunigt. ${eq(`Δv = ${p.v} m/s − (−${p.v} m/s) = ${2 * p.v} m/s`)}`,
      `b) ${eq(`${w('a')} = ${2 * p.v} m/s : ${fmt(t, 3)} s = ${w(`${fmt(a)} m/s²`)}`)}`,
      `c) ${eq(`${f('F')} = ${fmt(p.m / 1000, 3)} kg · ${fmt(a)} m/s² = ${f(`${fmt((p.m / 1000) * a)} N`)}`)}`,
      'Die Wand drückt den Ball zurück. Der Ball drückt gleich stark auf die Wand. Zurückprallen gibt doppelt so viel Kraft wie Liegenbleiben.',
    ];
  },
});

// ---------- b37: Ausrollversuch, Fahrwiderstandszahl gesucht (nur Text, Motorleistung überflüssig) ----------
type P37 = { m: number; v0: number; v1: number; t: number; P: number };
const B37: Task = task({
  id: 'b37', karte: 'fahrwiderstand', stufe: 2, familie: 'umgekehrt', title: 'Ausrollen: Wie gross ist der Fahrwiderstand? (ohne Bild)', src: `${AP}87/9 (g = 9,81 m/s²)`,
  gen: erst<P37>({ m: 1200, v0: 50, v1: 40, t: 8, P: 85 }, () => ({ m: pick([950, 1200, 1500, 1800]), v0: pick([60, 70, 80]), v1: pick([40, 45, 50]), t: pick([12, 15, 18, 20]), P: pick([74, 85, 110, 132]) })),
  text: (p) => `Auf einer ebenen Teststrecke kuppelt der Fahrer eines Pkw aus. Der Motor zieht nicht mehr. Das Auto wird in ${p.t} s von ${w(`${p.v0} km/h`)} auf ${w(`${p.v1} km/h`)} langsamer. Daten: m = ${fmt(p.m / 1000, 2)} t, Motorleistung ${p.P} kW. Mach zuerst eine Skizze. a) Wie gross ist die mittlere Verzögerung? b) Wie gross ist der Fahrwiderstand F_R? c) Wie gross ist die Fahrwiderstandszahl μ_F (F_R = μ_F · F_G)? (g = 9,81 m/s²)`,
  loesungsbild: (p) => { const a = (p.v0 - p.v1) / 3.6 / p.t; return wagen({ m: `m = ${p.m} kg`, v: `v_0 = ${p.v0} km/h`, F: `F_R = ${fmt(p.m * a)} N`, a: `a = ${fmt(a, 2)} m/s²`, bremst: true }); },
  asks: (p) => {
    const a = (p.v0 - p.v1) / 3.6 / p.t;
    return [
      { k: 'a) a', unit: 'm/s²', v: a, d: 3, tol: 0.02 },
      { k: 'b) F_R', unit: 'N', v: p.m * a, tol: 0.02 },
      { k: 'c) μ_F', unit: '', v: a / g, d: 3, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const a = (p.v0 - p.v1) / 3.6 / p.t;
    return [
      { ask: 0, v: a * 3.6, msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
      { ask: 0, v: p.v0 / 3.6 / p.t, msg: `Das Auto bleibt nicht stehen. Δv = ${p.v0} km/h − ${p.v1} km/h.` },
      { ask: 1, v: (p.m / 1000) * a, msg: 'Tonnen in kg umrechnen: 1 t = 1000 kg.' },
      { ask: 2, v: a, msg: 'μ_F = F_R : F_G. Durch die Gewichtskraft m · g teilen, nicht nur durch m.' },
    ];
  },
  tipps: () => [
    'Ohne Motor wirkt in Fahrtrichtung nur noch der Fahrwiderstand. Er bremst das Auto.',
    'a = Δv : Δt mit Δv in m/s. Dann F_R = m · a.',
    'μ_F = F_R : (m · g). Kontrolle: Es kommt auch a : g heraus.',
  ],
  loesung: (p) => {
    const dv = (p.v0 - p.v1) / 3.6, a = dv / p.t;
    return [
      `Formel ohne Zahlen: ${eq(`${w('a')} = Δv : Δt`)}, ${eq(`${f('F_R')} = m · a`)}, ${eq(`μ_F = ${f('F_R')} : (m · g)`)}`,
      `a) ${eq(`Δv = (${p.v0} − ${p.v1}) km/h : 3,6 = ${fmt(dv, 2)} m/s`)}, ${eq(`${w('a')} = ${fmt(dv, 2)} m/s : ${p.t} s = ${w(`${fmt(a, 3)} m/s²`)}`)}`,
      `b) ${eq(`${f('F_R')} = ${p.m} kg · ${fmt(a, 3)} m/s² = ${f(`${fmt(p.m * a)} N`)}`)}`,
      `c) ${eq(`μ_F = ${fmt(p.m * a)} N : (${p.m} kg · 9,81 m/s²) = ${fmt(a / g, 3)}`)}`,
      `Die Motorleistung ${p.P} kW brauchst du nicht: Der Motor ist ausgekuppelt.`,
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([B36, B33, B32, B37, B34, B35]);
