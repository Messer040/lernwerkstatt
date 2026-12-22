// Abwechslung Runde 1 (22.12.2026): Federlänge, Federschaltung, Messreihe, Rollbahn, Bremswärme, Rampe.
// Basis: Tabellenbuch Metall S. 34 (F = R · s), S. 36 (W_p, W_k), S. 51 (Q = c · m · Δt), S. 124 (c Gusseisen 0,50 kJ/(kg · K)).
// Aufgabenlogik nach Arbeitsbuch Physik 2018: 22/8–22, 93/11–13. Eigene Worte, eigene Bilder, g = 9,81 m/s² (Buch: 10).
import { erst } from '../../../core/erst';
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-abwechslung';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
/** Auswahl in fester Reihenfolge (z. B. Massen aufsteigend). */
const fest = (k: string, opts: string[], a: number, why: (i: number) => string): ChoiceAsk => ({
  kind: 'choice', k, opts, a, why: opts.map((_, i) => (i === a ? undefined : why(i))),
});

// ---------- as6: Federlänge statt Federweg (nur Text) ----------
type P6 = { R: number; L0: number; F: number; L2: number };
const AS6: Task = task({
  id: 'as6', karte: 'feder', stufe: 2, familie: 'rechnen', title: 'Abschleppseil: Wie lang wird die Feder? (ohne Bild)', src: `${AP}22/17–18`,
  gen: erst<P6>({ R: 9, L0: 180, F: 900, L2: 320 }, () => {
    const R = pick([5, 8, 10, 12, 15]), L0 = pick([150, 180, 200, 220]), s = pick([50, 60, 80, 90, 120]);
    return { R, L0, F: R * s, L2: L0 + s + pick([20, 30, 40, 50]) };
  }),
  text: (p) => `Im Abschleppseil sitzt eine Zugfeder. Sie dämpft den Ruck beim Anfahren. Ohne Belastung ist sie ${l(`L_0 = ${p.L0} mm`)} lang. Ihre Federrate ist R = ${p.R} kN/m. Mach zuerst eine Skizze: Feder ohne Kraft und Feder mit Kraft. a) Um wie viel wird die Feder länger, wenn im Seil ${f(`F = ${p.F} N`)} ziehen? b) Wie lang ist die Feder dann? c) Beim nächsten Ruck ist die Feder ${l(`${p.L2} mm`)} lang. Welche Kraft wirkt im Seil?`,
  loesungsbild: (p) => B.federLaenge({ L0: p.L0, s: p.F / p.R }, { L0: `L_0 = ${p.L0} mm`, s: `s = ${fmt(p.F / p.R)} mm`, L: `L = ${fmt(p.L0 + p.F / p.R)} mm`, F: `F = ${p.F} N` }),
  asks: (p) => [
    { k: 'a) s', unit: 'mm', v: p.F / p.R },
    { k: 'b) L', unit: 'mm', v: p.L0 + p.F / p.R },
    { k: 'c) F', unit: 'N', v: p.R * (p.L2 - p.L0) },
  ],
  fehler: (p) => [
    { ask: 0, v: p.F / p.R / 1000, msg: 'Das ist der Weg in m. 1 kN/m = 1 N/mm, also kommt mit N direkt mm heraus.' },
    { ask: 1, v: p.F / p.R, msg: 'Das ist nur der Federweg. Gefragt ist die ganze Länge: L = L_0 + s.' },
    { ask: 1, v: p.L0 - p.F / p.R, msg: 'Eine Zugfeder wird länger, nicht kürzer: L = L_0 + s.' },
    { ask: 2, v: p.R * p.L2, msg: 'In F = R · s gehört der Federweg, nicht die Länge. Zuerst s = L − L_0.' },
    { ask: 2, v: p.R * (p.L2 - p.L0 - p.F / p.R), msg: 'Das ist nur die zusätzliche Kraft. Der Federweg zählt ab der Länge ohne Belastung L_0.' },
  ],
  tipps: () => ['1 kN/m = 1000 N : 1000 mm = 1 N/mm.', 'Federweg: s = F : R. Länge: L = L_0 + s.', 'c) Umgekehrt: s = L − L_0, dann F = R · s.'],
  loesung: (p) => {
    const s = p.F / p.R, s2 = p.L2 - p.L0;
    return [
      `Formel ohne Zahlen: ${eq(`${l('s')} = ${f('F')} : R`)}, ${eq(`${l('L')} = ${l('L_0')} + ${l('s')}`)}`,
      `Einheit: ${eq(`R = ${p.R} kN/m = ${p.R} N/mm`)}`,
      `a) ${eq(`${l('s')} = ${p.F} N : ${p.R} N/mm = ${l(`${fmt(s)} mm`)}`)}`,
      `b) ${eq(`${l('L')} = ${p.L0} mm + ${fmt(s)} mm = ${l(`${fmt(p.L0 + s)} mm`)}`)}`,
      `c) ${eq(`${l('s')} = ${p.L2} mm − ${p.L0} mm = ${l(`${s2} mm`)}`)}, ${eq(`${f('F')} = R · ${l('s')} = ${p.R} N/mm · ${s2} mm = ${f(`${fmt(p.R * s2)} N`)}`)}`,
    ];
  },
});

// ---------- as7: gleiche Federn parallel, in Reihe und gemischt ----------
type P7 = { R: number; F: number; o: number[][] };
const AS7: Task = task({
  id: 'as7', karte: 'feder', stufe: 3, familie: 'kette', title: 'Federn parallel und in Reihe', src: `${AP}22/15–16, 22/21–22`,
  gen: erst<P7>({ R: 10, F: 5, o: ord(4) }, () => {
    const R = pick([10, 20, 40, 50]);
    return { R, F: (R * pick([40, 60, 80, 100, 120, 200])) / 1000, o: ord(4) };
  }),
  draw: (p) => B.anordnungen({ F: `F = ${fmt(p.F)} N`, R: `R = ${p.R} N/m` }),
  text: (p) => `Im Labor hängen gleiche Zugfedern an einem Träger. Jede hat die Federrate R = ${p.R} N/m. Unten zieht immer ${f(`F = ${fmt(p.F)} N`)}. Um wie viele mm geht der Angriffspunkt der Kraft nach unten a) bei Anordnung 1, b) bei Anordnung 2, c) bei Anordnung 3? d) Anordnung 2 soll durch eine einzige Feder ersetzt werden. Welche Federrate braucht sie?`,
  asks: (p) => {
    const s = (p.F / p.R) * 1000;
    return [
      { k: 'a) s_1', unit: 'mm', v: s / 2 },
      { k: 'b) s_2', unit: 'mm', v: 2 * s },
      { k: 'c) s_3', unit: 'mm', v: 1.5 * s },
      W('d) Ersatz-Federrate', p.o[0], 'R : 2', [
        ['R · 2', 'Das gilt für zwei Federn parallel (Anordnung 1). In Reihe wird der Weg doppelt, die Schaltung also weicher.'],
        ['R', 'Eine Feder allein gibt nur den einfachen Weg. In Reihe dehnen sich beide Federn, das gibt den doppelten Weg.'],
        ['R : 4', 'Der Weg wird doppelt, nicht vierfach. Kraft gleich, Weg doppelt: F : (2 · s) = R : 2.'],
      ]),
    ];
  },
  fehler: (p) => {
    const s = (p.F / p.R) * 1000;
    return [
      { ask: 0, v: s, msg: 'Zwei Federn tragen gemeinsam. Jede trägt nur F : 2 und dehnt sich nur halb so weit.' },
      { ask: 0, v: s / 2000, msg: 'Das sind m. Für mm mal 1000.' },
      { ask: 1, v: s, msg: 'In Reihe trägt jede Feder die ganze Kraft F. Beide Wege addieren sich.' },
      { ask: 1, v: s / 2, msg: 'In Reihe teilt sich die Kraft nicht. Jede Feder trägt die ganze Kraft F.' },
      { ask: 2, v: 3 * s, msg: 'Die oberen zwei Federn sind parallel. Sie dehnen sich nur um s : 2.' },
      { ask: 2, v: s / 3, msg: 'Nicht alle drei tragen gemeinsam. Die untere Feder trägt die ganze Kraft allein.' },
    ];
  },
  tipps: () => [
    'Frage bei jeder Feder: Welche Kraft trägt sie? Dann s = F : R.',
    'Nebeneinander (parallel): Die Kraft teilt sich, der Weg ist gleich. Hintereinander (Reihe): Die Kraft ist gleich, die Wege addieren sich.',
    'Anordnung 3 = Weg der zwei oberen Federn + Weg der unteren Feder.',
  ],
  loesung: (p) => {
    const s = (p.F / p.R) * 1000;
    return [
      `Formel ohne Zahlen: ${eq(`${l('s')} = ${f('F')} : R`)}, parallel ${eq('R_ges = R + R')}, in Reihe ${eq(`${l('s_ges')} = ${l('s')} + ${l('s')}`)}`,
      `Eine Feder allein: ${eq(`${l('s')} = ${fmt(p.F)} N : ${p.R} N/m = ${fmt(p.F / p.R, 3)} m = ${l(`${fmt(s)} mm`)}`)}`,
      `a) Jede Feder trägt ${eq(`${f('F')} : 2`)}: ${eq(`${l('s_1')} = ${fmt(s)} mm : 2 = ${l(`${fmt(s / 2)} mm`)}`)}`,
      `b) Jede Feder trägt ${f('F')}: ${eq(`${l('s_2')} = ${fmt(s)} mm + ${fmt(s)} mm = ${l(`${fmt(2 * s)} mm`)}`)}`,
      `c) Oben wie a), unten eine Feder: ${eq(`${l('s_3')} = ${fmt(s / 2)} mm + ${fmt(s)} mm = ${l(`${fmt(1.5 * s)} mm`)}`)}`,
      `d) Gleiche Kraft, doppelter Weg: ${eq(`R_ges = ${f('F')} : (2 · ${l('s')}) = R : 2 = ${fmt(p.R / 2)} N/m`)}. Parallel macht hart, Reihe macht weich.`,
    ];
  },
});

// ---------- as8: Messreihe als Tabelle, gemessen wird die Länge, eine Zeile ist überdehnt ----------
type P8 = { L0: number; c: number; z: number; mx: number };
const M8 = [100, 200, 300, 400, 500, 600];
const weg8 = (p: P8, i: number) => p.c * (i + 1) + (i >= p.z ? 0.5 * p.c * (i - p.z + 1) : 0);
const R8 = (p: P8) => (0.1 * g) / p.c;
const AS8: Task = task({
  id: 'as8', karte: 'feder', stufe: 2, familie: 'bild', title: 'Messreihe: Federrate aus der Tabelle', src: `${AP}22/11, 22/20 (eigene Messreihe, g = 9,81 m/s²)`,
  gen: (): P8 => ({ L0: pick([60, 80, 90, 120]), c: pick([8, 10, 12, 15, 20]), z: pick([3, 4, 5]), mx: pick([140, 160, 220, 240, 260]) }),
  text: (p) => `Du prüfst eine Zugfeder. Du hängst Massestücke an und misst jedes Mal die ganze Länge L der Feder.` +
    tab(['m in g', 'L in mm'], [['0', fmt(p.L0)], ...M8.map((m, i) => [String(m), fmt(p.L0 + weg8(p, i), 1)])]) +
    `a) Wie gross ist der Federweg s bei 300 g? b) Wie gross ist die Federrate R? c) Ab welcher Masse wird die Feder überdehnt? d) Ein Werkstück dehnt die Feder auf ${l(`L = ${fmt(p.L0 + (p.mx / 100) * p.c, 1)} mm`)}. Welche Masse hat es? (g = 9,81 m/s²)`,
  loesungsbild: (p) => B.messpunkte([[0, 0], ...M8.map((m, i) => [weg8(p, i), (m / 1000) * g] as [number, number])], p.z + 1),
  asks: (p) => [
    { k: 'a) s bei 300 g', unit: 'mm', v: 3 * p.c },
    { k: 'b) R', unit: 'N/mm', v: R8(p), d: 3, tol: 0.025 },
    fest('c) Überdehnt ab', ['300 g', '400 g', '500 g', '600 g'], p.z - 2, (i) => (i + 2 < p.z
      ? `Bis ${M8[i + 2]} g kommen pro 100 g immer gleich viele mm dazu (${p.c} mm). Dort ist die Feder noch in Ordnung.`
      : `Schon bei ${M8[p.z]} g kommen mehr als ${p.c} mm dazu. Vergleiche jede Zeile mit der Zeile darüber.`)),
    { k: 'd) m', unit: 'g', v: p.mx },
  ],
  fehler: (p) => {
    const L3 = p.L0 + 3 * p.c;
    return [
      { ask: 0, v: L3, msg: 'Das ist die ganze Länge. Federweg s = L − L_0.' },
      { ask: 1, v: (0.3 * g) / L3, msg: 'Du hast die ganze Länge L genommen. In R = F : s gehört der Federweg s = L − L_0.' },
      { ask: 1, v: 100 / p.c, msg: 'Gramm sind keine Kraft. F = m · g mit m in kg.' },
      { ask: 1, v: 1 / R8(p), msg: 'Du hast den Bruch verkehrt. R = F : s, also N durch mm.' },
      { ask: 3, v: (p.L0 / p.c) * 100 + p.mx, msg: 'Zuerst L_0 abziehen. Nur der Federweg gehört zur Masse.' },
    ];
  },
  tipps: () => [
    'Die Tabelle zeigt Längen. Der Federweg ist s = L − L_0 (L_0 = Länge bei 0 g).',
    'F = m · g mit m in kg, dann R = F : s.',
    'Im elastischen Bereich kommt pro 100 g immer gleich viel dazu. Wo mehr dazukommt, ist die Feder überdehnt.',
  ],
  loesung: (p) => {
    const F = 0.3 * g, s = 3 * p.c, sx = (p.mx / 100) * p.c;
    return [
      `Formel ohne Zahlen: ${eq(`${l('s')} = ${l('L')} − ${l('L_0')}`)}, ${eq(`${f('F')} = m · g`)}, ${eq(`R = ${f('F')} : ${l('s')}`)}`,
      tab(['m in g', 's in mm', 'Zuwachs'], M8.map((m, i) => [String(m), fmt(weg8(p, i), 1), `${fmt(weg8(p, i) - (i ? weg8(p, i - 1) : 0), 1)} mm`])),
      `a) ${eq(`${l('s')} = ${fmt(p.L0 + s)} mm − ${p.L0} mm = ${l(`${s} mm`)}`)}`,
      `b) ${eq(`${f('F')} = 0,3 kg · 9,81 m/s² = ${f(`${fmt(F, 3)} N`)}`)}, ${eq(`R = ${fmt(F, 3)} N : ${s} mm = ${fmt(R8(p), 3)} N/mm`)}`,
      `c) Ab <b>${M8[p.z]} g</b> ist der Zuwachs grösser als ${p.c} mm. Die Punkte liegen nicht mehr auf der Geraden. Die Feder bleibt nachher länger.`,
      `d) ${eq(`${l('s')} = ${fmt(p.L0 + sx, 1)} mm − ${p.L0} mm = ${l(`${fmt(sx, 1)} mm`)}`)}, ${eq(`m = ${fmt(sx, 1)} mm : ${p.c} mm · 100 g = ${p.mx} g`)}`,
    ];
  },
});

// ---------- as9: Rollbahn A – B – C mit Anfangsgeschwindigkeit und Energie-Balken ----------
type P9 = { h1: number; h2: number; v: number; m: number; o: number[] };
const teile = (p: P9, skala = 130) => {
  const W0 = g * p.h1 + p.v ** 2 / 2, k = skala / W0;
  return { a: { p: g * p.h1 * k, k: (p.v ** 2 / 2) * k }, b: { p: 0, k: skala }, c: { p: g * p.h2 * k, k: skala - g * p.h2 * k } };
};
const AS9: Task = task({
  id: 'as9', karte: 'erhaltung', stufe: 3, familie: 'bild', title: 'Rollbahn: Tempo in B und C', src: `${AP}93/11 (g = 9,81 m/s²)`,
  gen: erst<P9>({ h1: 0.8, h2: 0.4, v: 0.5, m: 250, o: mischen([0, 1, 2]) }, () => {
    const h1 = pick([0.6, 0.8, 1, 1.2, 1.5]);
    return { h1, h2: Math.round(h1 * pick([0.4, 0.5, 0.6]) * 20) / 20, v: pick([0.5, 1, 1.2, 1.5]), m: pick([120, 250, 400]), o: mischen([0, 1, 2]) };
  }),
  draw: (p) => {
    const t = teile(p), art = [t.c, t.b, { p: t.c.p, k: t.a.k }];
    return B.rollbahn(p, { h1: `h_1 = ${fmt(p.h1)} m`, h2: `h_2 = ${fmt(p.h2)} m`, v1: `v_1 = ${fmt(p.v)} m/s` }, p.o.map((i, n) => ({ ...art[i], name: `Balken ${n + 1}` })), 'Welcher Balken gehört zu Punkt C?');
  },
  loesungsbild: (p) => {
    const t = teile(p), v2 = Math.sqrt(p.v ** 2 + 2 * g * p.h1), v3 = Math.sqrt(p.v ** 2 + 2 * g * (p.h1 - p.h2));
    return B.rollbahn(p, { h1: `h_1 = ${fmt(p.h1)} m`, h2: `h_2 = ${fmt(p.h2)} m`, v1: `v_1 = ${fmt(p.v)} m/s` }, [
      { ...t.a, name: 'A', unter: `v = ${fmt(p.v)} m/s` }, { ...t.b, name: 'B', unter: `v = ${fmt(v2, 2)} m/s` }, { ...t.c, name: 'C', unter: `v = ${fmt(v3, 2)} m/s` },
    ], 'Alle Balken sind gleich hoch');
  },
  text: (p) => `Ein Wagen (m = ${p.m} g) rollt auf einer Bahn. Im Punkt A hat er schon die Geschwindigkeit ${w(`v_1 = ${fmt(p.v)} m/s`)}. Reibung und die Drehung der Räder darfst du weglassen. a) Wie schnell ist er im Punkt B? b) Wie schnell ist er im Punkt C? c) Die Balken zeigen W_p und W_k (Höhe null = Punkt B). Welcher Balken passt zu Punkt C? (g = 9,81 m/s²)`,
  asks: (p) => [
    { k: 'a) v in B', unit: 'm/s', v: Math.sqrt(p.v ** 2 + 2 * g * p.h1), d: 2 },
    { k: 'b) v in C', unit: 'm/s', v: Math.sqrt(p.v ** 2 + 2 * g * (p.h1 - p.h2)), d: 2 },
    fest('c) Punkt C', ['Balken 1', 'Balken 2', 'Balken 3'], p.o.indexOf(0), (i) => (p.o[i] === 1
      ? 'Dieser Balken hat keine Lageenergie. Das ist Punkt B, ganz unten.'
      : 'Dieser Balken ist zu kurz. Ohne Reibung geht keine Energie verloren: Der Balken muss gleich hoch bleiben.')),
  ],
  fehler: (p) => {
    const v2 = Math.sqrt(2 * g * p.h1), v3 = Math.sqrt(2 * g * (p.h1 - p.h2));
    return [
      { ask: 0, v: v2 + p.v, msg: 'Geschwindigkeiten darfst du nicht addieren. Addiere die Energien: v² = v_1² + 2 · g · h_1.' },
      { ask: 0, v: v2, msg: 'Die Anfangsgeschwindigkeit v_1 fehlt. Der Wagen bringt in A schon Bewegungsenergie mit.' },
      { ask: 1, v: v3 + p.v, msg: 'Geschwindigkeiten darfst du nicht addieren. Addiere die Energien.' },
      { ask: 1, v: Math.sqrt(p.v ** 2 + 2 * g * p.h2), msg: 'In C zählt der Höhenunterschied zu A: h_1 − h_2.' },
    ];
  },
  tipps: () => [
    'Ohne Reibung ist die Summe W_p + W_k in A, B und C gleich gross.',
    'Die Masse kürzt sich: g · h_1 + v_1² : 2 = g · h + v² : 2.',
    'B: h = 0. C: h = h_2, also zählt nur h_1 − h_2.',
  ],
  loesung: (p) => {
    const v2 = Math.sqrt(p.v ** 2 + 2 * g * p.h1), v3 = Math.sqrt(p.v ** 2 + 2 * g * (p.h1 - p.h2));
    return [
      `Formel ohne Zahlen: ${eq('m · g · h_1 + m · v_1² : 2 = m · g · h + m · v² : 2')} → ${eq(`${w('v')} = √(v_1² + 2 · g · (h_1 − h))`)}`,
      `a) B liegt auf h = 0: ${eq(`${w('v')} = √((${fmt(p.v)} m/s)² + 2 · 9,81 m/s² · ${fmt(p.h1)} m) = ${w(`${fmt(v2, 2)} m/s`)}`)}`,
      `b) C liegt auf h_2: ${eq(`${w('v')} = √((${fmt(p.v)} m/s)² + 2 · 9,81 m/s² · (${fmt(p.h1)} − ${fmt(p.h2)}) m) = ${w(`${fmt(v3, 2)} m/s`)}`)}`,
      `c) <b>Balken ${p.o.indexOf(0) + 1}</b>: Er hat Lageenergie (C liegt höher als B) und Bewegungsenergie, und er ist gleich hoch wie der volle Balken.`,
      'Die Masse kürzt sich. Die Angabe m brauchst du nicht.',
    ];
  },
});

// ---------- as10: Vollbremsung erwärmt die Bremsscheiben, c aus dem Tabellenbuch (nur Text) ----------
type P10 = { m: number; v: number; mS: number; o: number[][] };
const CG = 0.5; // Tabellenbuch Metall S. 124: Gusseisen, mittlere spezifische Wärmekapazität in kJ/(kg · K)
const CE = 'kJ/(kg · K)';
const AS10: Task = task({
  id: 'as10', karte: 'erhaltung', stufe: 3, familie: 'kette', title: 'Vollbremsung: Wie warm werden die Bremsscheiben? (ohne Bild)', src: `${AP}93/13; c nach Tabellenbuch S. 124`,
  gen: erst<P10>({ m: 1200, v: 54, mS: 8, o: ord(4) }, () => ({ m: pick([1100, 1400, 1600, 1900, 2200]), v: pick([72, 90, 108, 126]), mS: pick([6, 7.5, 9, 10]), o: ord(4) })),
  text: (p) => `Ein Pkw (m = ${fmt(p.m / 1000, 1)} t) macht eine Vollbremsung von ${w(`${p.v} km/h`)} bis zum Stillstand. Die ganze Bewegungsenergie wird in den vier Bremsscheiben zu Wärme. Jede Scheibe ist aus Gusseisen und wiegt ${fmt(p.mS)} kg. Mach zuerst eine Skizze: Woher kommt die Energie, wohin geht sie? a) Hol die spezifische Wärmekapazität c von Gusseisen aus dem Tabellenbuch. b) Wie gross ist die Bewegungsenergie vor dem Bremsen? c) Um wie viel wird jede Scheibe wärmer? d) Wie ändert sich die Erwärmung bei doppelter Geschwindigkeit?`,
  loesungsbild: (p) => {
    const Wk = (p.m * (p.v / 3.6) ** 2) / 2000;
    return B.bremswaerme({ v: `v = ${p.v} km/h`, Wk: `W_k = ${fmt(Wk)} kJ`, Q: `Q = W_k, Δt = ${fmt(Wk / (CG * 4 * p.mS))} K`, m: `4 × ${fmt(p.mS)} kg Gusseisen` });
  },
  asks: (p) => {
    const Wk = (p.m * (p.v / 3.6) ** 2) / 2000;
    return [
      { k: 'a) c', unit: CE, v: CG, exakt: true },
      { k: 'b) W_k', unit: 'kJ', v: Wk },
      { k: 'c) Δt', unit: 'K', v: Wk / (CG * 4 * p.mS), tol: 0.02 },
      W('d) Doppelte Geschwindigkeit', p.o[0], '4-mal so viel', [
        ['2-mal so viel', 'v steht im Quadrat: W_k = m · v² : 2. Doppeltes v gibt 2² = 4-mal so viel Energie.'],
        ['8-mal so viel', 'v steht im Quadrat, nicht hoch 3: 2² = 4.'],
        ['gleich viel', 'Mehr Tempo heisst mehr Bewegungsenergie. Alles davon wird Wärme in den Scheiben.'],
      ]),
    ];
  },
  fehler: (p) => {
    const Wk = (p.m * (p.v / 3.6) ** 2) / 2000;
    return [
      { ask: 0, v: 0.49, msg: '0,49 ist der Wert von unlegiertem Stahl. Such die Zeile Gusseisen.' },
      { ask: 1, v: (p.m * p.v ** 2) / 2000, msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
      { ask: 1, v: 2 * Wk, msg: 'W_k = m · v² : 2. Das «: 2» fehlt.' },
      { ask: 1, v: Wk * 1000, msg: 'Das sind J. Für kJ durch 1000 teilen.' },
      { ask: 2, v: Wk / (CG * p.mS), msg: 'Die Energie verteilt sich auf vier Scheiben. Die ganze erwärmte Masse ist 4 · m_Scheibe.' },
      { ask: 2, v: Wk / (CG * p.m), msg: 'Warm werden die Bremsscheiben, nicht das ganze Auto. Nimm die Masse der Scheiben.' },
    ];
  },
  tipps: () => [
    'Tabellenbuch, Stoffwerte fester Stoffe: Zeile Gusseisen, Spalte «mittlere spezifische Wärmekapazität c».',
    'W_k = m · v² : 2, v in m/s. J : 1000 = kJ.',
    'Q = c · m · Δt, also Δt = W_k : (c · m) mit der Masse aller vier Scheiben.',
  ],
  loesung: (p) => {
    const v = p.v / 3.6, Wk = (p.m * v * v) / 2000, mg = 4 * p.mS;
    return [
      `Formel ohne Zahlen: ${eq(`${w('W_k')} = m · v² : 2`)}, ${eq(`${w('W_k')} = ${w('Q')} = c · m · Δt`)} → ${eq(`Δt = ${w('W_k')} : (c · m)`)}`,
      `a) Tabellenbuch, Stoffwerte fester Stoffe: Gusseisen ${eq(`c = <b>0,50 ${CE}</b>`)}`,
      `b) ${eq(`${w('v')} = ${p.v} km/h : 3,6 = ${w(`${fmt(v, 2)} m/s`)}`)}, ${eq(`${w('W_k')} = ${p.m} kg · (${fmt(v, 2)} m/s)² : 2 = ${fmt(Wk * 1000, 0)} J = ${w(`${fmt(Wk)} kJ`)}`)}`,
      `c) ${eq(`m = 4 · ${fmt(p.mS)} kg = ${fmt(mg)} kg`)}, ${eq(`Δt = ${fmt(Wk)} kJ : (0,50 ${CE} · ${fmt(mg)} kg) = ${w(`${fmt(Wk / (CG * mg))} K`)}`)}`,
      'd) v steht im Quadrat: <b>4-mal so viel</b>. Darum werden Bremsen bei hohem Tempo so heiss.',
    ];
  },
});

// ---------- as11: Fehler finden, Geschwindigkeiten statt Energien abgezogen (nur Text, l überflüssig) ----------
type P11 = { v: number; h: number; l: number; o: number[][] };
const AS11: Task = task({
  id: 'as11', karte: 'erhaltung', stufe: 2, familie: 'fehler', title: 'Fehler finden: Auto rollt die Rampe hinauf (ohne Bild)', src: `${AP}93/12 (g = 9,81 m/s²)`,
  gen: erst<P11>({ v: 54, h: 5, l: 100, o: ord(4) }, () => ({ v: pick([54, 63, 72, 90]), h: pick([4, 5, 6, 8]), l: pick([80, 100, 120, 150]), o: ord(4) })),
  text: (p) => {
    const v1 = p.v / 3.6, vh = Math.sqrt(2 * g * p.h);
    return `Ein Auto rollt im Leerlauf mit ${w(`${p.v} km/h`)} auf eine Rampe. Die Rampe ist ${l(`${p.l} m`)} lang und ${l(`${p.h} m`)} hoch. Reibung und Luftwiderstand sind vernachlässigt. Mach zuerst eine Skizze. Tim rechnet die Geschwindigkeit oben:<br>Zeile 1: v_1 = ${p.v} km/h : 3,6 = ${fmt(v1, 2)} m/s<br>Zeile 2: v_h = √(2 · g · h) = √(2 · 9,81 · ${p.h}) = ${fmt(vh, 2)} m/s<br>Zeile 3: v_2 = v_1 − v_h = ${fmt(v1 - vh, 2)} m/s<br>a) Was ist falsch? b) Wie schnell ist das Auto oben wirklich? c) Wie hoch dürfte die Rampe höchstens sein, damit das Auto oben gerade noch ankommt? (g = 9,81 m/s²)`;
  },
  loesungsbild: (p) => B.rampe({ v1: `v_1 = ${p.v} km/h`, v2: `v_2 = ${fmt(Math.sqrt((p.v / 3.6) ** 2 - 2 * g * p.h), 2)} m/s`, h: `h = ${p.h} m`, l: `l = ${p.l} m` }),
  asks: (p) => {
    const v1 = p.v / 3.6;
    return [
      W('a) Fehler', p.o[0], 'Zeile 3: Man zieht Energien ab, nicht Tempo', [
        ['Zeile 1: km/h muss man mal 3,6 rechnen', 'km/h : 3,6 = m/s stimmt. 36 km/h sind 10 m/s.'],
        ['Zeile 2: Statt der Höhe gehört hier die Länge', 'Für die Lageenergie zählt nur die Höhe h. Die Länge der Rampe ist ohne Reibung egal.'],
        ['Zeile 3: Man muss v_1 und v_h addieren', 'Bergauf wird das Auto langsamer. Addieren gibt sicher zu viel.'],
      ]),
      { k: 'b) v oben', unit: 'm/s', v: Math.sqrt(v1 ** 2 - 2 * g * p.h), d: 2 },
      { k: 'c) h_max', unit: 'm', v: v1 ** 2 / (2 * g), d: 2 },
    ];
  },
  fehler: (p) => {
    const v1 = p.v / 3.6;
    return [
      { ask: 1, v: v1 - Math.sqrt(2 * g * p.h), msg: 'Das ist Tims Wert. Ziehe die Energien ab: v_2² = v_1² − 2 · g · h.' },
      { ask: 1, v: Math.sqrt(v1 ** 2 + 2 * g * p.h), msg: 'Bergauf wird Bewegungsenergie zu Lageenergie. Also minus, nicht plus.' },
      { ask: 2, v: v1 ** 2 / g, msg: 'h = v² : (2 · g). Die 2 fehlt.' },
      { ask: 2, v: p.v ** 2 / (2 * g), msg: 'v muss in m/s stehen (km/h : 3,6).' },
    ];
  },
  tipps: () => [
    'Unten hat das Auto nur Bewegungsenergie, oben Bewegungs- und Lageenergie.',
    'm · v_1² : 2 = m · v_2² : 2 + m · g · h. Die Masse kürzt sich.',
    'v_2 = √(v_1² − 2 · g · h). Bei c) ist v_2 = 0.',
  ],
  loesung: (p) => {
    const v1 = p.v / 3.6, v2 = Math.sqrt(v1 ** 2 - 2 * g * p.h);
    return [
      `Formel ohne Zahlen: ${eq('m · v_1² : 2 = m · v_2² : 2 + m · g · h')} → ${eq(`${w('v_2')} = √(v_1² − 2 · g · h)`)}`,
      'a) <b>Zeile 3</b> ist falsch. Die Energien ergeben eine Summe, die Geschwindigkeiten nicht. v steht im Quadrat.',
      `b) ${eq(`${w('v_2')} = √((${fmt(v1, 2)} m/s)² − 2 · 9,81 m/s² · ${p.h} m) = ${w(`${fmt(v2, 2)} m/s`)}`)} (= ${fmt(v2 * 3.6, 1)} km/h)`,
      `c) Oben gerade noch: v_2 = 0. ${eq(`${l('h_max')} = v_1² : (2 · g) = (${fmt(v1, 2)} m/s)² : (2 · 9,81 m/s²) = ${l(`${fmt(v1 ** 2 / (2 * g), 2)} m`)}`)}`,
      `Die Länge ${p.l} m brauchst du nicht. Ohne Reibung zählt nur die Höhe.`,
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([AS6, AS7, AS8, AS9, AS10, AS11]);
