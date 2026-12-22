// Lernkarte «Fahrwiderstand und Reibgrenze» (Niveau-Check N4, 21.12.2026).
// Basis: Tabellenbuch Metall S. 30–38 (F = m · a, F_G = m · g, g = 9,81 m/s², Reibungskraft F_R = μ · F_N).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Kap. 3.2.2 (S. 86–89): Antriebskraft minus Fahrwiderstand = m · a,
// Gegenwind, grösste Verzögerung durch Reibung, Bremsweg-Verhältnisse, zwei verbundene Massen, Antriebsachse.
// Die Fahrwiderstandszahl μ_F steht immer in der Aufgabe (sie steht nicht im Tabellenbuch). Eigene Aufgaben und Werte.
import { task, type Task } from '../../../core/types';
import { eq, f, v as w } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { buch, ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';

// ---------- bf1: Lieferwagen fährt an, dann Gegenwind ----------
type P1 = { m: number; FA: number; mu: number; FW: number };
const BF1: Task = task({
  id: 'bf1', karte: 'fahrwiderstand', stufe: 2, familie: 'kette', title: 'Fahrzeug fährt an: Fahrwiderstand abziehen', src: `${AP}88/20 (g = 9,81 m/s²)`,
  gen: buch<P1>({ m: 3500, FA: 7500, mu: 0.05, FW: 1000 }, () => {
    const m = pick([1800, 2500, 3500, 5000, 7500]), mu = pick([0.02, 0.03, 0.05]), a = pick([0.6, 0.8, 1, 1.2, 1.5]);
    return { m, mu, FA: Math.round((m * a + mu * m * g) / 100) * 100, FW: pick([300, 500, 800, 1000].filter((x) => x < 0.6 * m * a)) };
  }),
  draw: (p) => B.fahrt({ m: `m = ${fmt(p.m / 1000, 1)} t`, FA: `F_A = ${fmt(p.FA, 0)} N`, FR: 'F_R', FW: 'F_W', a: 'a = ?' }),
  text: (p) => {
    const q = p;
    return `Ein Lieferwagen (m = ${fmt(q.m / 1000, 1)} t) fährt mit der mittleren Antriebskraft F_A = ${fmt(q.FA, 0)} N an. Die Fahrwiderstandszahl ist μ_F = ${fmt(q.mu, 2)} (F_R = μ_F · F_G). a) Fahrwiderstand F_R? b) Resultierende Kraft? c) Beschleunigung a bei Windstille? d) Beschleunigung bei Gegenwind mit F_W = ${q.FW} N? (g = 9,81 m/s²)`;
  },
  asks: (p) => {
    const q = p, FR = q.mu * q.m * g, Fres = q.FA - FR;
    return [
      { k: 'a) F_R', unit: 'N', v: FR },
      { k: 'b) F_res', unit: 'N', v: Fres },
      { k: 'c) a', unit: 'm/s²', v: Fres / q.m, d: 2, tol: 0.03 },
      { k: 'd) a mit Wind', unit: 'm/s²', v: (Fres - q.FW) / q.m, d: 2, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const q = p, FR = q.mu * q.m * g;
    return [
      { ask: 0, v: q.mu * q.m, msg: 'μ_F · m ist noch keine Kraft. F_R = μ_F · F_G = μ_F · m · g.' },
      { ask: 2, v: q.FA / q.m, msg: 'Der Fahrwiderstand bremst. Nur F_A − F_R beschleunigt.' },
      { ask: 3, v: (q.FA - FR + q.FW) / q.m, msg: 'Gegenwind bremst zusätzlich: abziehen, nicht addieren.' },
    ];
  },
  tipps: () => ['Zuerst alle Kräfte in Fahrrichtung: F_A vorwärts, F_R und F_W rückwärts.', 'F_R = μ_F · m · g. F_res = F_A − F_R (− F_W).', 'a = F_res : m (m in kg).'],
  loesung: (p) => {
    const q = p, FG = q.m * g, FR = q.mu * FG, Fres = q.FA - FR;
    return [
      `Formel ohne Zahlen: ${eq(f('F_A') + ' − ' + f('F_R') + ' = m · a')}, ${eq(f('F_R') + ' = μ_F · m · g')}`,
      `a) ${eq(`${f('F_R')} = ${fmt(q.mu, 2)} · ${q.m} kg · 9,81 m/s² = ${fmt(FR, 0)} N`)}`,
      `b) ${eq(`${f('F_res')} = ${fmt(q.FA, 0)} N − ${fmt(FR, 0)} N = ${fmt(Fres, 0)} N`)}`,
      `c) ${eq(`a = ${fmt(Fres, 0)} N : ${q.m} kg = ${fmt(Fres / q.m, 2)} m/s²`)}`,
      `d) ${eq(`a = (${fmt(Fres, 0)} N − ${q.FW} N) : ${q.m} kg = ${fmt((Fres - q.FW) / q.m, 2)} m/s²`)}`,
    ];
  },
});
// ---------- bf2: umgekehrt, Antriebskraft gesucht (ohne Bild) ----------
const BF2: Task = task({
  id: 'bf2', karte: 'fahrwiderstand', stufe: 2, familie: 'umgekehrt', title: 'Welche Antriebskraft braucht der Zug?', src: `${AP}87/19, 89/37 (umgekehrt)`,
  gen: () => ({ m: pick([300, 450, 600, 800]), a: pick([0.15, 0.2, 0.25, 0.3]), mu: pick([0.002, 0.003, 0.004]) }),
  text: (p) => `Ein Güterzug mit der Masse m = ${p.m} t soll auf waagrechter Strecke mit a = ${fmt(p.a, 2)} m/s² anfahren. Die Fahrwiderstandszahl der Schienenfahrzeuge ist μ_F = ${fmt(p.mu, 3)}. Skizziere zuerst die Kräfte. a) Beschleunigungskraft m · a in kN? b) Fahrwiderstand F_R in kN? c) Nötige Antriebskraft F_A in kN?`,
  asks: (p) => {
    const m = p.m * 1000, Fa = (m * p.a) / 1000, FR = (p.mu * m * g) / 1000;
    return [
      { k: 'a) m · a', unit: 'kN', v: Fa, d: 1 },
      { k: 'b) F_R', unit: 'kN', v: FR, d: 2 },
      { k: 'c) F_A', unit: 'kN', v: Fa + FR, d: 1 },
    ];
  },
  fehler: (p) => {
    const m = p.m * 1000, Fa = (m * p.a) / 1000, FR = (p.mu * m * g) / 1000;
    return [
      { ask: 0, v: p.m * p.a, msg: 'Tonnen in kg umrechnen: 1 t = 1000 kg. Dann N in kN.' },
      { ask: 2, v: Fa - FR, msg: 'Die Lok muss den Fahrwiderstand zusätzlich überwinden: F_A = m · a + F_R.' },
    ];
  },
  tipps: () => ['F_A − F_R = m · a, also F_A = m · a + F_R.', 'm in kg: 1 t = 1000 kg.', 'F_R = μ_F · m · g, dann N : 1000 = kN.'],
  loesung: (p) => {
    const m = p.m * 1000, Fa = (m * p.a) / 1000, FR = (p.mu * m * g) / 1000;
    return [
      `Formel ohne Zahlen: ${eq(f('F_A') + ' = m · a + μ_F · m · g')}`,
      `a) ${eq(`m · a = ${fmt(m, 0)} kg · ${fmt(p.a, 2)} m/s² = ${fmt(Fa, 1)} kN`)}`,
      `b) ${eq(`${f('F_R')} = ${fmt(p.mu, 3)} · ${fmt(m, 0)} kg · 9,81 m/s² = ${fmt(FR, 2)} kN`)}`,
      `c) ${eq(`${f('F_A')} = ${fmt(Fa, 1)} kN + ${fmt(FR, 2)} kN = ${fmt(Fa + FR, 1)} kN`)}`,
    ];
  },
});

// ---------- bf3: Reibgrenze, Ladung rutscht nicht (Masse ist überflüssig) ----------
const BF3: Task = task({
  id: 'bf3', karte: 'fahrwiderstand', stufe: 2, familie: 'rechnen', title: 'Wie stark darf der Lkw bremsen?', src: `${AP}88/21–22 (g = 9,81 m/s²)`,
  gen: buch({ mu: 0.6, m: 250, v: 72, o: ord(3) }, () => ({ mu: pick([0.3, 0.4, 0.5, 0.6]), m: pick([80, 250, 600, 1200]), v: pick([36, 54, 72, 90]), o: ord(3) })),
  draw: (p) => B.ladung({ m: `m = ${p.m} kg`, mu: `μ_H = ${fmt(p.mu, 1)}`, v: `v = ${p.v} km/h`, a: 'a = ?' }),
  text: (p) => `Auf der Ladefläche steht eine Kiste (m = ${p.m} kg), nicht gesichert. Haftreibungszahl Kiste/Ladefläche μ_H = ${fmt(p.mu, 1)}. a) Wie gross darf die Bremsverzögerung höchstens sein, damit die Kiste nicht rutscht? b) Kürzester Bremsweg aus v = ${p.v} km/h ohne Rutschen? c) Spielt die Masse der Kiste eine Rolle?`,
  asks: (p) => {
    const a = p.mu * g, v = p.v / 3.6;
    return [
      { k: 'a) a_max', unit: 'm/s²', v: a, d: 2 },
      { k: 'b) s', unit: 'm', v: (v * v) / (2 * a), d: 1 },
      W('c) Masse', p.o[0], 'Nein, die Masse kürzt sich heraus', [
        ['Ja, schwere Kisten rutschen früher', 'Die schwere Kiste braucht mehr Kraft (m · a), hat aber auch mehr Reibkraft (μ · m · g). m kürzt sich.'],
        ['Ja, leichte Kisten rutschen früher', 'Beide Kräfte wachsen mit m. Die Grenze a = μ_H · g gilt für jede Masse.'],
      ]),
    ];
  },
  fehler: (p) => {
    const a = p.mu * g, v = p.v / 3.6;
    return [
      { ask: 0, v: p.mu * p.m * g, msg: 'Das ist die Reibkraft in N. Gefragt ist die Verzögerung: μ_H · m · g = m · a → a = μ_H · g.' },
      { ask: 1, v: (p.v * p.v) / (2 * a), msg: 'km/h zuerst in m/s umrechnen (: 3,6).' },
      { ask: 1, v: (v * v) / a, msg: 's = v² : (2 · a). Die 2 fehlt.' },
    ];
  },
  tipps: () => ['Die Kiste wird nur von der Reibkraft mitgebremst: F_R,max = μ_H · m · g.', 'μ_H · m · g = m · a_max → a_max = μ_H · g.', 's = v² : (2 · a), v in m/s.'],
  loesung: (p) => {
    const a = p.mu * g, v = p.v / 3.6;
    return [
      `Formel ohne Zahlen: ${eq('μ_H · m · g = m · a_max')} → ${eq('a_max = μ_H · g')}, ${eq('s = v² : (2 · a)')}`,
      `a) ${eq(`a_max = ${fmt(p.mu, 1)} · 9,81 m/s² = ${fmt(a, 2)} m/s²`)}`,
      `b) ${w(`v = ${p.v} km/h : 3,6 = ${fmt(v, 2)} m/s`)}, ${eq(`s = (${fmt(v, 2)} m/s)² : (2 · ${fmt(a, 2)} m/s²) = ${fmt((v * v) / (2 * a), 1)} m`)}`,
      'c) <b>Nein.</b> Die Masse kürzt sich. Die Angabe m ist überflüssig.',
    ];
  },
});

// ---------- bf4: Was wäre wenn: Bremsweg-Verhältnisse (ohne Rechner, ohne Bild) ----------
const BF4: Task = task({
  id: 'bf4', karte: 'fahrwiderstand', stufe: 1, familie: 'waswaere', title: 'Bremsweg: Was ändert sich?', src: `${AP}88/23–24`,
  gen: () => ({ o: ord(4, 4, 4), k: pick([2, 3, 4, 5]) }),
  text: (p) => `Ein Auto bremst mit blockierten Rädern. Die Verzögerung ist a = μ · g, der Bremsweg s = v² : (2 · a). Wie verändert sich der Bremsweg, wenn …`,
  asks: (p) => [
    W(`a) … die Reibungszahl auf Eis auf 1/${p.k} sinkt?`, p.o[0], `${p.k}-mal so lang`, [
      [`${p.k * p.k}-mal so lang`, `μ steht nicht im Quadrat. a wird ${p.k}-mal kleiner, s ${p.k}-mal grösser.`],
      [`1/${p.k} so lang`, 'Weniger Reibung bremst schwächer: Der Weg wird länger.'],
      ['gleich lang', 'a = μ · g hängt von μ ab. Mit kleinerem μ wird a kleiner.'],
    ]),
    W('b) … das Auto 10 % schwerer beladen ist?', p.o[1], 'gleich lang', [
      ['10 % länger', 'Mehr Masse braucht mehr Kraft, die Reibkraft wächst aber gleich mit. a = μ · g bleibt.'],
      ['10 % kürzer', 'Die Masse kürzt sich heraus. Der Bremsweg bleibt gleich.'],
      ['21 % länger', 'Nur die Geschwindigkeit steht im Quadrat. Die Masse kürzt sich heraus.'],
    ]),
    W('c) … das Auto doppelt so schnell fährt?', p.o[2], '4-mal so lang', [
      ['2-mal so lang', 'v steht im Quadrat: 2² = 4.'],
      ['gleich lang', 'Schneller heisst längerer Bremsweg, im Quadrat.'],
      ['8-mal so lang', 'Nicht hoch 3: s = v² : (2 · a), also 2² = 4.'],
    ]),
  ],
  tipps: () => ['Schau, wo die Grösse in s = v² : (2 · μ · g) steht.', 'Im Nenner: kleiner → s grösser. Im Quadrat: Faktor hoch 2.', 'Die Masse kommt in der Formel gar nicht vor.'],
  loesung: (p) => [
    `a) ${eq('s = v² : (2 · μ · g)')}: μ auf 1/${p.k} → s <b>${p.k}-mal</b> so lang.`,
    'b) Die Masse kürzt sich (μ · m · g = m · a): <b>gleich lang</b>.',
    'c) v im Quadrat: 2² = <b>4-mal</b> so lang.',
  ],
});

// ---------- bf5: mittlere Kraft aus dem Bremsweg (ohne Bild) ----------
const FAELLE5 = [
  { t: 'Ein Hammer (m = 0,5 kg) trifft mit v = 5 m/s auf einen Nagel und dringt ihn 5 mm ein.', m: 0.5, v: 5, s: 0.005, kmh: false },
  { t: 'Ein Fahrer (m = 75 kg) prallt mit v = 50 km/h auf ein Hindernis. Knautschzone und Gurt ergeben einen Bremsweg von 0,6 m.', m: 75, v: 50, s: 0.6, kmh: true },
  { t: 'Ein Pressenstössel (m = 120 kg) trifft mit v = 1,2 m/s auf das Werkstück und wird auf 4 mm abgebremst.', m: 120, v: 1.2, s: 0.004, kmh: false },
  { t: 'Ein Gabelstapler (m = 3200 kg) fährt mit v = 12 km/h gegen einen Puffer und kommt nach 0,25 m zum Stehen.', m: 3200, v: 12, s: 0.25, kmh: true },
];
const BF5: Task = task({
  id: 'bf5', karte: 'fahrwiderstand', stufe: 2, familie: 'kette', title: 'Mittlere Kraft aus dem Bremsweg', src: `${AP}87/15–16`,
  gen: () => ({ i: rng(0, FAELLE5.length - 1, 1) }),
  text: (p) => `${FAELLE5[p.i].t} a) Mittlere Verzögerung a? b) Mittlere Kraft F?`,
  asks: (p) => {
    const c = FAELLE5[p.i], v = c.kmh ? c.v / 3.6 : c.v, a = (v * v) / (2 * c.s);
    return [{ k: 'a) a', unit: 'm/s²', v: a }, { k: 'b) F', unit: 'N', v: c.m * a }];
  },
  fehler: (p) => {
    const c = FAELLE5[p.i], v = c.kmh ? c.v / 3.6 : c.v;
    return [
      { ask: 0, v: (v * v) / c.s, msg: 'a = v² : (2 · s). Die 2 fehlt.' },
      ...(c.kmh ? [{ ask: 0, v: (c.v * c.v) / (2 * c.s), msg: 'km/h zuerst in m/s umrechnen (: 3,6).' }] : []),
      ...(c.s < 0.1 ? [{ ask: 0, v: (v * v) / (2 * c.s * 1000), msg: 'mm in m umrechnen: 5 mm = 0,005 m.' }] : []),
    ];
  },
  tipps: () => ['Aus Weg und Geschwindigkeit: v² = 2 · a · s.', 'a = v² : (2 · s), v in m/s, s in m.', 'F = m · a.'],
  loesung: (p) => {
    const c = FAELLE5[p.i], v = c.kmh ? c.v / 3.6 : c.v, a = (v * v) / (2 * c.s);
    return [
      `Formel ohne Zahlen: ${eq('a = v² : (2 · s)')}, ${eq(f('F') + ' = m · a')}`,
      `a) ${c.kmh ? `${w(`v = ${c.v} km/h : 3,6 = ${fmt(v, 2)} m/s`)}, ` : ''}${eq(`a = (${fmt(v, 2)} m/s)² : (2 · ${fmt(c.s, 3)} m) = ${fmt(a)} m/s²`)}`,
      `b) ${eq(`${f('F')} = ${fmt(c.m)} kg · ${fmt(a)} m/s² = ${fmt(c.m * a)} N`)}`,
      'Je kürzer der Bremsweg, desto grösser die Kraft. Darum schützt eine lange Knautschzone.',
    ];
  },
});

// ---------- bf6: zwei verbundene Massen (Schlitten mit Gegengewicht) ----------
const BF6: Task = task({
  id: 'bf6', karte: 'fahrwiderstand', stufe: 3, familie: 'kette', title: 'Schlitten mit Gegengewicht', src: `${AP}88/27, 88/29 (eigene Werte)`,
  gen: () => {
    for (;;) {
      const q = { mW: pick([8, 12, 20, 30]), mH: pick([3, 4, 5, 6, 8]), mu: pick([0.05, 0.1, 0.15]) };
      if (q.mH > q.mu * q.mW * 2) return q;
    }
  },
  draw: (p) => B.gegengewicht({ mW: `m_W = ${p.mW} kg`, mH: `m_H = ${p.mH} kg`, mu: `μ = ${fmt(p.mu, 2)}`, a: 'a = ?' }),
  text: (p) => `Ein Schlitten (m_W = ${p.mW} kg) wird von einem Gegengewicht (m_H = ${p.mH} kg) über eine Rolle gezogen. Reibungszahl in der Führung μ = ${fmt(p.mu, 2)}, Rolle ohne Reibung. a) Antreibende Kraft (Gewicht des Gegengewichts)? b) Reibkraft am Schlitten? c) Beschleunigung a? d) Seilkraft F_S?`,
  asks: (p) => {
    const FH = p.mH * g, FR = p.mu * p.mW * g, a = (FH - FR) / (p.mW + p.mH);
    return [
      { k: 'a) F_G,H', unit: 'N', v: FH },
      { k: 'b) F_R', unit: 'N', v: FR },
      { k: 'c) a', unit: 'm/s²', v: a, d: 2 },
      { k: 'd) F_S', unit: 'N', v: p.mH * (g - a) },
    ];
  },
  fehler: (p) => {
    const FH = p.mH * g, FR = p.mu * p.mW * g;
    return [
      { ask: 2, v: (FH - FR) / p.mW, msg: 'Beschleunigt werden beide Massen: m_W + m_H.' },
      { ask: 2, v: FH / (p.mW + p.mH), msg: 'Die Reibkraft am Schlitten bremst. Ziehe sie ab.' },
      { ask: 3, v: FH, msg: 'Das Gegengewicht wird beschleunigt. Darum ist die Seilkraft kleiner als sein Gewicht: F_S = m_H · (g − a).' },
    ];
  },
  tipps: () => ['Beide Massen bewegen sich gemeinsam mit derselben Beschleunigung.', 'Antrieb: m_H · g. Bremse: μ · m_W · g. Masse: m_W + m_H.', 'Seilkraft vom Gegengewicht aus: m_H · g − F_S = m_H · a.'],
  loesung: (p) => {
    const FH = p.mH * g, FR = p.mu * p.mW * g, a = (FH - FR) / (p.mW + p.mH);
    return [
      `Formel ohne Zahlen: ${eq('a = (m_H · g − μ · m_W · g) : (m_W + m_H)')}, ${eq(f('F_S') + ' = m_H · (g − a)')}`,
      `a) ${eq(`${f('F_G,H')} = ${p.mH} kg · 9,81 m/s² = ${fmt(FH)} N`)}`,
      `b) ${eq(`${f('F_R')} = ${fmt(p.mu, 2)} · ${p.mW} kg · 9,81 m/s² = ${fmt(FR)} N`)}`,
      `c) ${eq(`a = (${fmt(FH)} N − ${fmt(FR)} N) : (${p.mW} kg + ${p.mH} kg) = ${fmt(a, 2)} m/s²`)}`,
      `d) ${eq(`${f('F_S')} = ${p.mH} kg · (9,81 − ${fmt(a, 2)}) m/s² = ${fmt(p.mH * (g - a))} N`)} — Probe am Schlitten: ${eq(`${fmt(p.mW * a + FR)} N = m_W · a + F_R`)} ✓`,
    ];
  },
});

// ---------- bf7: Antriebsachse begrenzt die Beschleunigung (rot) ----------
const BF7: Task = task({
  id: 'bf7', karte: 'fahrwiderstand', stufe: 3, familie: 'kette', title: 'Antriebsachse: Wann drehen die Räder durch?', src: `${AP}87/8, 89/40 (eigene Werte)`,
  gen: () => ({ m: pick([2500, 4000, 6000]), anteil: pick([40, 50, 60]), muH: pick([0.4, 0.5, 0.6]), muF: pick([0.02, 0.04, 0.05]) }),
  draw: (p) => B.fahrt({ m: `m = ${fmt(p.m / 1000, 1)} t`, FA: 'F_A,max = ?', FR: 'F_R', a: 'a_max = ?', titel: 'Fahrzeug mit Antriebsachse' }),
  text: (p) => `Ein Fahrzeug (m = ${fmt(p.m / 1000, 1)} t) hat nur eine angetriebene Achse. Sie trägt ${p.anteil} % der Gewichtskraft. Haftreibungszahl Reifen/Strasse μ_H = ${fmt(p.muH, 1)}, Fahrwiderstandszahl μ_F = ${fmt(p.muF, 2)}. a) Normalkraft auf die Antriebsachse? b) Grösste Antriebskraft, bevor die Räder durchdrehen? c) Fahrwiderstand? d) Grösste Beschleunigung?`,
  asks: (p) => {
    const FN = (p.anteil / 100) * p.m * g, FA = p.muH * FN, FR = p.muF * p.m * g;
    return [
      { k: 'a) F_N', unit: 'N', v: FN },
      { k: 'b) F_A,max', unit: 'N', v: FA },
      { k: 'c) F_R', unit: 'N', v: FR },
      { k: 'd) a_max', unit: 'm/s²', v: (FA - FR) / p.m, d: 2 },
    ];
  },
  fehler: (p) => {
    const FN = (p.anteil / 100) * p.m * g, FA = p.muH * FN, FR = p.muF * p.m * g;
    return [
      { ask: 1, v: p.muH * p.m * g, msg: `Nur die Antriebsachse überträgt Kraft. Sie trägt ${p.anteil} % von F_G.` },
      { ask: 3, v: FA / p.m, msg: 'Der Fahrwiderstand bremst: a = (F_A,max − F_R) : m.' },
      { ask: 3, v: (FA - FR) / ((p.anteil / 100) * p.m), msg: 'Beschleunigt wird das ganze Fahrzeug, nicht nur der Anteil auf der Achse.' },
    ];
  },
  tipps: () => ['Die Räder drehen durch, wenn die Antriebskraft grösser als die Haftreibung ist.', `F_N = Anteil · m · g, F_A,max = μ_H · F_N.`, 'a_max = (F_A,max − F_R) : m.'],
  loesung: (p) => {
    const FN = (p.anteil / 100) * p.m * g, FA = p.muH * FN, FR = p.muF * p.m * g;
    return [
      `Formel ohne Zahlen: ${eq(f('F_A,max') + ' = μ_H · F_N')}, ${eq('a_max = (F_A,max − F_R) : m')}`,
      `a) ${eq(`${f('F_N')} = ${fmt(p.anteil / 100, 1)} · ${p.m} kg · 9,81 m/s² = ${fmt(FN)} N`)}`,
      `b) ${eq(`${f('F_A,max')} = ${fmt(p.muH, 1)} · ${fmt(FN)} N = ${fmt(FA)} N`)}`,
      `c) ${eq(`${f('F_R')} = ${fmt(p.muF, 2)} · ${p.m} kg · 9,81 m/s² = ${fmt(FR)} N`)}`,
      `d) ${eq(`a_max = (${fmt(FA)} N − ${fmt(FR)} N) : ${p.m} kg = ${fmt((FA - FR) / p.m, 2)} m/s²`)}`,
      'Mehr Last auf die Antriebsachse (Ballast) erlaubt mehr Zugkraft. Darum haben Traktoren Frontgewichte.',
    ];
  },
});

export const AUFGABEN_FAHRWIDERSTAND: Task[] = sauber([BF4, BF1, BF2, BF3, BF5, BF6, BF7]);
