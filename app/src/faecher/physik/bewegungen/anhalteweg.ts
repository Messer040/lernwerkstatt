// Ergänzung Karte «beschleunigt» (Niveau-Check N5, 21.12.2026): Bewegungen mit Anfangsgeschwindigkeit,
// Anhalteweg, Faustregel, mehrteilige Fahrt.
// Basis: Tabellenbuch Metall S. 30 (v = a · t, s = v · t : 2, s = v² : (2 · a), Weg = Fläche im v-t-Diagramm).
// Für v₀ ≠ 0 wird die Trapezfläche im v-t-Diagramm genommen: s = (v₀ + v₁) : 2 · t, v₁ = v₀ − a · t.
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Kap. 3.2.1 (S. 82 Beispiel 2, 84/11, 84/13–14, 84/17, 85/29). Eigene Werte.
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { vt } from '../beschleunigung/bilder';

const AP = 'nach Arbeitsbuch Physik ';
const ms = (kmh: number) => kmh / 3.6;

// ---------- va1: Bremsen von v₀ auf v₁ ----------
const VA1: Task = task({
  id: 'va1', karte: 'beschleunigt', stufe: 2, familie: 'bild', title: 'Abbremsen von v₀ auf v₁', src: `${AP}82 Beispiel 2, 84/13`,
  gen: erst({ v0: 90, v1: 54, a: 2 }, () => {
    const v0 = pick([72, 90, 108, 126]);
    return { v0, v1: pick([18, 36, 54].filter((x) => x < v0 - 15)), a: pick([1.5, 2, 2.5, 4]) };
  }),
  draw: (p) => {
    const a0 = ms(p.v0), a1 = ms(p.v1), t = (a0 - a1) / p.a;
    return vt([[0, a0], [t, a1], [t * 1.35, a1]], { tmax: Math.ceil(t * 1.4), dt: t > 12 ? 4 : 2, dv: 5, vmax: a0 * 1.15, titel: 'Abbremsen', marken: [{ t: t / 2, v: a1 / 2, text: 's = ?' }] });
  },
  text: (p) => `Ein Auto fährt mit ${w(`v₀ = ${p.v0} km/h`)} und bremst gleichmässig mit ${w(`a = ${fmt(p.a, 1)} m/s²`)} auf ${w(`v₁ = ${p.v1} km/h`)} ab. a) Wie lange dauert das Abbremsen? b) Welchen Weg legt es dabei zurück?`,
  asks: (p) => {
    const a0 = ms(p.v0), a1 = ms(p.v1), t = (a0 - a1) / p.a;
    return [{ k: 'a) t', unit: 's', v: t }, { k: 'b) s', unit: 'm', v: ((a0 + a1) / 2) * t }];
  },
  fehler: (p) => {
    const a0 = ms(p.v0), a1 = ms(p.v1), t = (a0 - a1) / p.a;
    return [
      { ask: 0, v: a0 / p.a, msg: 'Das wäre bis zum Stand. Es geht nur bis v₁: t = (v₀ − v₁) : a.' },
      { ask: 0, v: (p.v0 - p.v1) / p.a, msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
      { ask: 1, v: (a0 * t) / 2, msg: 'Die Fläche ist kein Dreieck, sondern ein Trapez: s = (v₀ + v₁) : 2 · t.' },
      { ask: 1, v: ((a0 - a1) / 2) * t, msg: 'Mittlere Geschwindigkeit = (v₀ + v₁) : 2, nicht die Differenz.' },
    ];
  },
  tipps: () => ['Im v-t-Diagramm ist der Weg die Fläche unter der Linie, hier ein Trapez.', 't = (v₀ − v₁) : a (v in m/s).', 's = (v₀ + v₁) : 2 · t (mittlere Geschwindigkeit mal Zeit).'],
  loesung: (p) => {
    const a0 = ms(p.v0), a1 = ms(p.v1), t = (a0 - a1) / p.a;
    return [
      `Formel ohne Zahlen: ${eq('t = (v₀ − v₁) : a')}, ${eq(l('s') + ' = (v₀ + v₁) : 2 · t')}`,
      `${w(`v₀ = ${p.v0} : 3,6 = ${fmt(a0, 2)} m/s`)}, ${w(`v₁ = ${p.v1} : 3,6 = ${fmt(a1, 2)} m/s`)}`,
      `a) ${eq(`t = (${fmt(a0, 2)} − ${fmt(a1, 2)}) m/s : ${fmt(p.a, 1)} m/s² = ${fmt(t)} s`)}`,
      `b) ${eq(`${l('s')} = (${fmt(a0, 2)} + ${fmt(a1, 2)}) m/s : 2 · ${fmt(t)} s = ${fmt(((a0 + a1) / 2) * t)} m`)}`,
      'Kontrolle: Trapez = Rechteck (v₁ · t) plus Dreieck ((v₀ − v₁) · t : 2).',
    ];
  },
});

// ---------- va2: umgekehrt, Verzögerung aus v₀, v₁ und Weg (ohne Bild) ----------
const VA2: Task = task({
  id: 'va2', karte: 'beschleunigt', stufe: 2, familie: 'umgekehrt', title: 'Wie stark hat der Zug gebremst?', src: `${AP}84/14 (umgekehrt)`,
  gen: () => {
    const v0 = pick([72, 90, 108, 144]);
    return { v0, v1: pick([36, 54].filter((x) => x < v0 - 20)), s: pick([200, 300, 400, 500]) };
  },
  text: (p) => `Ein Zug bremst vor einer Baustelle von ${p.v0} km/h auf ${p.v1} km/h ab. Dabei legt er ${p.s} m zurück. Zeichne zuerst das v-t-Diagramm als Skizze. a) Mittlere Geschwindigkeit in m/s? b) Bremszeit t? c) Verzögerung a?`,
  asks: (p) => {
    const a0 = ms(p.v0), a1 = ms(p.v1), vm = (a0 + a1) / 2, t = p.s / vm;
    return [
      { k: 'a) v_m', unit: 'm/s', v: vm },
      { k: 'b) t', unit: 's', v: t },
      { k: 'c) a', unit: 'm/s²', v: (a0 - a1) / t, d: 3 },
    ];
  },
  fehler: (p) => {
    const a0 = ms(p.v0), a1 = ms(p.v1);
    return [
      { ask: 0, v: (a0 - a1) / 2, msg: 'Mittlere Geschwindigkeit = (v₀ + v₁) : 2.' },
      { ask: 2, v: ((a0 - a1) * (a0 - a1)) / (2 * p.s), msg: 'Nicht (v₀ − v₁)², sondern v₀² − v₁². Oder Weg über die Zeit.' },
    ];
  },
  tipps: () => ['Weg = mittlere Geschwindigkeit mal Zeit.', 'v_m = (v₀ + v₁) : 2, dann t = s : v_m.', 'a = (v₀ − v₁) : t. Kontrolle: a = (v₀² − v₁²) : (2 · s).'],
  loesung: (p) => {
    const a0 = ms(p.v0), a1 = ms(p.v1), vm = (a0 + a1) / 2, t = p.s / vm;
    return [
      `Formel ohne Zahlen: ${eq('v_m = (v₀ + v₁) : 2')}, ${eq('t = s : v_m')}, ${eq('a = (v₀ − v₁) : t')}`,
      `a) ${eq(`v_m = (${fmt(a0, 2)} + ${fmt(a1, 2)}) m/s : 2 = ${fmt(vm, 2)} m/s`)}`,
      `b) ${eq(`t = ${p.s} m : ${fmt(vm, 2)} m/s = ${fmt(t)} s`)}`,
      `c) ${eq(`a = (${fmt(a0, 2)} − ${fmt(a1, 2)}) m/s : ${fmt(t)} s = ${fmt((a0 - a1) / t, 3)} m/s²`)}. Kontrolle: ${eq(`(v₀² − v₁²) : (2 · s) = ${fmt((a0 * a0 - a1 * a1) / (2 * p.s), 3)} m/s²`)}`,
    ];
  },
});

// ---------- va3: Anhalteweg = Reaktionsweg + Bremsweg (ohne Bild) ----------
const VA3: Task = task({
  id: 'va3', karte: 'beschleunigt', stufe: 2, familie: 'kette', title: 'Anhalteweg: Reaktion plus Bremsen', src: `${AP}85/29a`,
  gen: erst({ v: 50, tR: 0.2, a: 6 }, () => ({ v: pick([30, 50, 60, 80, 100]), tR: pick([0.8, 1, 1.2]), a: pick([5, 6, 7, 8]) })),
  text: (p) => `Ein Auto fährt mit ${p.v} km/h. Der Fahrer sieht ein Hindernis. Bis er bremst, vergehen ${fmt(p.tR, 1)} s (Reaktionszeit), dann bremst er mit a = ${p.a} m/s² bis zum Stand. a) Reaktionsweg? b) Bremsweg? c) Anhalteweg?`,
  asks: (p) => {
    const v = ms(p.v), sR = v * p.tR, sB = (v * v) / (2 * p.a);
    return [{ k: 'a) s_R', unit: 'm', v: sR }, { k: 'b) s_B', unit: 'm', v: sB }, { k: 'c) s_A', unit: 'm', v: sR + sB }];
  },
  fehler: (p) => {
    const v = ms(p.v);
    return [
      { ask: 0, v: p.v * p.tR, msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
      { ask: 0, v: (v * p.tR) / 2, msg: 'Während der Reaktionszeit fährt das Auto noch mit voller Geschwindigkeit: s_R = v · t_R.' },
      { ask: 1, v: (v * v) / p.a, msg: 's = v² : (2 · a). Die 2 fehlt.' },
    ];
  },
  tipps: () => ['Zwei Teile: zuerst gleichförmig (Reaktion), dann verzögert (Bremsen).', 's_R = v · t_R, s_B = v² : (2 · a).', 'Anhalteweg s_A = s_R + s_B.'],
  loesung: (p) => {
    const v = ms(p.v), sR = v * p.tR, sB = (v * v) / (2 * p.a);
    return [
      `Formel ohne Zahlen: ${eq('s_A = v · t_R + v² : (2 · a)')}`,
      `${w(`v = ${p.v} : 3,6 = ${fmt(v, 2)} m/s`)}`,
      `a) ${eq(`s_R = ${fmt(v, 2)} m/s · ${fmt(p.tR, 1)} s = ${fmt(sR)} m`)}`,
      `b) ${eq(`s_B = (${fmt(v, 2)} m/s)² : (2 · ${p.a} m/s²) = ${fmt(sB)} m`)}`,
      `c) ${eq(`s_A = ${fmt(sR)} m + ${fmt(sB)} m = ${fmt(sR + sB)} m`)}`,
    ];
  },
});

// ---------- va4: Hindernis mit längerer Reaktionszeit (rot) ----------
const VA4: Task = task({
  id: 'va4', karte: 'beschleunigt', stufe: 3, familie: 'waswaere', title: 'Zu spät reagiert: Wie schnell beim Hindernis?', src: `${AP}85/29b`,
  gen: erst({ v: 50, t1: 0.2, t2: 0.8, a: 6 }, () => {
    for (;;) {
      const q = { v: pick([40, 50, 60]), t1: pick([0.6, 0.8]), t2: pick([1.2, 1.5, 2]), a: pick([6, 7, 8]) };
      const v = ms(q.v), sB = (v * v) / (2 * q.a);
      if (v * (q.t2 - q.t1) < 0.85 * sB) return q;
    }
  }),
  text: (p) => `Ein Auto fährt mit ${p.v} km/h. Ein Kind läuft auf die Strasse. Ein aufmerksamer Fahrer reagiert nach ${fmt(p.t1, 1)} s und hält mit a = ${p.a} m/s² genau vor dem Kind an. Ein abgelenkter Fahrer reagiert erst nach ${fmt(p.t2, 1)} s. a) Wie weit ist das Kind entfernt (Anhalteweg des aufmerksamen Fahrers)? b) Welcher Bremsweg bleibt dem abgelenkten Fahrer? c) Mit welcher Geschwindigkeit in km/h erreicht er das Kind?`,
  asks: (p) => {
    const v = ms(p.v), d = v * p.t1 + (v * v) / (2 * p.a), rest = d - v * p.t2, vi = Math.sqrt(v * v - 2 * p.a * rest);
    return [{ k: 'a) Abstand', unit: 'm', v: d }, { k: 'b) Bremsweg', unit: 'm', v: rest }, { k: 'c) v', unit: 'km/h', v: vi * 3.6 }];
  },
  fehler: (p) => {
    const v = ms(p.v), d = v * p.t1 + (v * v) / (2 * p.a), rest = d - v * p.t2;
    return [
      { ask: 2, v: Math.sqrt(2 * p.a * rest) * 3.6, msg: 'Das wäre die Geschwindigkeit nach dem Bremsweg aus dem Stand. Er startet aber mit v: v_i² = v² − 2 · a · s.' },
      { ask: 2, v: Math.sqrt(v * v - 2 * p.a * rest), msg: 'Gefragt in km/h: mal 3,6.' },
    ];
  },
  tipps: () => ['Zuerst den Abstand: Anhalteweg des aufmerksamen Fahrers.', 'Der abgelenkte Fahrer fährt länger ungebremst. Es bleibt: Abstand − v · t_R2.', 'Bremsen von v auf v_i über diesen Weg: v_i² = v² − 2 · a · s.'],
  loesung: (p) => {
    const v = ms(p.v), d = v * p.t1 + (v * v) / (2 * p.a), rest = d - v * p.t2, vi = Math.sqrt(v * v - 2 * p.a * rest);
    return [
      `Formel ohne Zahlen: ${eq('v_i = √(v² − 2 · a · s)')}`,
      `a) ${eq(`d = ${fmt(v, 2)} · ${fmt(p.t1, 1)} + ${fmt(v, 2)}² : (2 · ${p.a}) = ${fmt(d)} m`)}`,
      `b) ${eq(`s = ${fmt(d)} m − ${fmt(v, 2)} m/s · ${fmt(p.t2, 1)} s = ${fmt(rest)} m`)}`,
      `c) ${eq(`v_i = √(${fmt(v, 2)}² − 2 · ${p.a} · ${fmt(rest)}) = ${fmt(vi, 2)} m/s = ${fmt(vi * 3.6)} km/h`)}`,
      `Nur ${fmt(p.t2 - p.t1, 1)} s länger abgelenkt, und das Auto ist beim Kind noch ${fmt(vi * 3.6, 0)} km/h schnell.`,
    ];
  },
});

// ---------- va5: Faustregel prüfen (Schätzen) ----------
const VA5: Task = task({
  id: 'va5', karte: 'beschleunigt', stufe: 1, familie: 'schaetzen', title: 'Faustregel Bremsweg = (Tacho : 10)²', src: `${AP}84/11`,
  gen: () => ({ v: pick([50, 60, 80, 100]), o: ord(3) }),
  text: (p) => `In der Fahrschule lernt man: Bremsweg in m ≈ (Tacho in km/h : 10)². a) Bremsweg nach Faustregel bei ${p.v} km/h? b) Welche Verzögerung a steckt in der Faustregel? (Setze s = v² : (2 · a) gleich.) c) Ein Auto schafft bei einer Vollbremsung etwa 8 m/s². Was sagt die Faustregel dann?`,
  asks: (p) => {
    const v = ms(p.v), s = (p.v / 10) ** 2;
    return [
      { k: 'a) s', unit: 'm', v: s },
      { k: 'b) a', unit: 'm/s²', v: (v * v) / (2 * s), d: 2 },
      W('c) Faustregel', p.o[0], 'Sie gibt einen längeren Weg, also eine Reserve', [
        ['Sie gibt einen kürzeren Weg, also gefährlich', 'Die Faustregel rechnet mit etwa 3,9 m/s², weniger als 8 m/s². Der Weg wird länger.'],
        ['Sie gibt genau den Weg der Vollbremsung', 'Bei 8 m/s² ist der Weg nur halb so lang wie nach Faustregel.'],
      ]),
    ];
  },
  fehler: (p) => [{ ask: 1, v: (p.v * p.v) / (2 * (p.v / 10) ** 2), msg: 'v in m/s einsetzen (: 3,6).' }],
  tipps: () => ['a) Einfach Tacho : 10, dann hoch 2.', 'b) a = v² : (2 · s), v in m/s.', 'Das Resultat von b) gilt für jede Geschwindigkeit: 100 : (2 · 3,6²) ≈ 3,9 m/s².'],
  loesung: (p) => {
    const v = ms(p.v), s = (p.v / 10) ** 2;
    return [
      `Formel ohne Zahlen: ${eq('a = v² : (2 · s)')}`,
      `a) ${eq(`s = (${p.v} : 10)² = ${fmt(s, 0)} m`)}`,
      `b) ${eq(`a = (${fmt(v, 2)} m/s)² : (2 · ${fmt(s, 0)} m) = ${fmt((v * v) / (2 * s), 2)} m/s²`)} — bei jeder Geschwindigkeit gleich.`,
      'c) Die Faustregel nimmt eine schwache Bremsung an. Sie ist eine <b>Reserve</b> (nasse Strasse, schlechte Reifen).',
    ];
  },
});

// ---------- va6: mehrteilige Fahrt aus dem v-t-Diagramm ----------
// Alle Knicke liegen auf Gitterlinien (t-Raster 10 s bzw. 20 s, v-Raster 5 bzw. 2 m/s), damit man genau ablesen kann.
const FAHRTEN = [
  { t1: 20, v: 10, t2: 60, t3: 20 }, { t1: 20, v: 12, t2: 40, t3: 20 }, { t1: 20, v: 15, t2: 100, t3: 40 }, { t1: 10, v: 8, t2: 40, t3: 20 },
  { t1: 30, v: 15, t2: 50, t3: 20 },
];
const VA6: Task = task({
  id: 'va6', karte: 'beschleunigt', stufe: 2, familie: 'bild', title: 'Fahrt zwischen zwei Haltestellen', src: `${AP}84/17–18`,
  gen: () => ({ ...pick(FAHRTEN) }),
  draw: (p) => {
    const T = p.t1 + p.t2 + p.t3;
    return vt([[0, 0], [p.t1, p.v], [p.t1 + p.t2, p.v], [T, 0]], { tmax: T + (T > 100 ? 20 : 10), dt: T > 100 ? 20 : 10, dv: p.v % 5 === 0 ? 5 : 2, vmax: p.v * 1.3, titel: 'Strassenbahn' });
  },
  text: () => 'Die Strassenbahn fährt von einer Haltestelle zur nächsten (v-t-Diagramm, Werte ablesen). a) Beschleunigung beim Anfahren? b) Verzögerung beim Bremsen? c) Weg zwischen den Haltestellen? d) Mittlere Geschwindigkeit in km/h?',
  asks: (p) => {
    const T = p.t1 + p.t2 + p.t3, s = (p.v * p.t1) / 2 + p.v * p.t2 + (p.v * p.t3) / 2;
    return [
      { k: 'a) a₁', unit: 'm/s²', v: p.v / p.t1, d: 2 },
      { k: 'b) a₃', unit: 'm/s²', v: p.v / p.t3, d: 2 },
      { k: 'c) s', unit: 'm', v: s },
      { k: 'd) v_m', unit: 'km/h', v: (s / T) * 3.6 },
    ];
  },
  fehler: (p) => {
    const T = p.t1 + p.t2 + p.t3, s = (p.v * p.t1) / 2 + p.v * p.t2 + (p.v * p.t3) / 2;
    return [
      { ask: 2, v: p.v * T, msg: 'Beim Anfahren und Bremsen ist die Fläche ein Dreieck, nicht ein Rechteck.' },
      { ask: 3, v: (p.v * 3.6) / 2, msg: 'Die mittlere Geschwindigkeit ist Gesamtweg : Gesamtzeit, nicht v : 2.' },
      { ask: 3, v: s / T, msg: 'In km/h umrechnen: m/s · 3,6.' },
    ];
  },
  tipps: () => ['Steigung der Linie = Beschleunigung: a = Δv : Δt.', 'Weg = Fläche: Dreieck + Rechteck + Dreieck (ein Trapez).', 'v_m = Gesamtweg : Gesamtzeit.'],
  loesung: (p) => {
    const T = p.t1 + p.t2 + p.t3, s1 = (p.v * p.t1) / 2, s2 = p.v * p.t2, s3 = (p.v * p.t3) / 2, s = s1 + s2 + s3;
    return [
      `Formel ohne Zahlen: ${eq('a = Δv : Δt')}, ${eq(l('s') + ' = Fläche unter der Linie')}, ${eq('v_m = s : t')}`,
      `a) ${eq(`a₁ = ${p.v} m/s : ${p.t1} s = ${fmt(p.v / p.t1, 2)} m/s²`)}, b) ${eq(`a₃ = ${p.v} m/s : ${p.t3} s = ${fmt(p.v / p.t3, 2)} m/s²`)}`,
      `c) ${eq(`s = ${p.v} · ${p.t1} : 2 + ${p.v} · ${p.t2} + ${p.v} · ${p.t3} : 2 = ${fmt(s1)} + ${fmt(s2)} + ${fmt(s3)} = ${fmt(s)} m`)}`,
      `d) ${eq(`v_m = ${fmt(s)} m : ${T} s = ${fmt(s / T, 2)} m/s = ${fmt((s / T) * 3.6)} km/h`)}`,
    ];
  },
});

export const AUFGABEN_ANHALTEWEG: Task[] = sauber([VA5, VA1, VA2, VA3, VA6, VA4]);
