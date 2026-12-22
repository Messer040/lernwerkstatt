// Ergänzung Karte «biegung» (Niveau-Check N6, 21.12.2026): Biegemoment bei zwei Lasten, an beliebiger Stelle x,
// Fehler finden mit F · l : 4.
// Basis: Tabellenbuch Metall S. 43–46 (σ_b = M_b : W, W = π · d³ : 32, Biegemoment unter der Last = Lagerkraft mal Hebel),
// Lagerkräfte mit Momentensatz (Tabellenbuch S. 32). Beträge wie im Tabellenbuch, ohne Vorzeichenregel.
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 3.1.3.4–3.1.3.5 (80/2 Eisenbahnachse, 80/4 und 81/7 Reckstange). Eigene Werte.
import { task, type Fehler, type Task } from '../../../core/types';
import { eq, f, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { achse2 } from './bilder';

const AP = 'nach Arbeitsbuch Physik ';
const weg = (v: number[], fe: Fehler[]) => fe.filter((x) => Math.abs(x.v - v[x.ask]) > Math.abs(v[x.ask]) * 0.03);
const kN = (x: number) => `${fmt(x / 1000, 1)} kN`;
const Nm = (x: number) => `${fmt(x / 1000)} N·m`;

/** Lagerkräfte und Biegemomente unter den Kräften (Beträge, N und N·mm). */
function rechne(p: { F1: number; F2: number; a: number; b: number; c: number }) {
  const L = p.a + p.b + p.c;
  const FA = (p.F1 * (p.b + p.c) + p.F2 * p.c) / L, FB = p.F1 + p.F2 - FA;
  return { L, FA, FB, M1: FA * p.a, M2: FB * p.c };
}

// ---------- bm1: Welle mit zwei Zahnrädern (rot) ----------
const BM1: Task = task({
  id: 'bm1', karte: 'biegung', stufe: 3, familie: 'kette', title: 'Welle mit zwei Zahnrädern: grösstes M_b und d', src: `${AP}80/2, 81/6 (eigene Werte)`,
  gen: erst({ F1: 4000, F2: 2500, a: 120, b: 200, c: 80, sz: 80 }, () => ({
    F1: pick([2000, 3000, 4000, 5000]), F2: pick([1500, 2500, 3500, 6000]), a: pick([80, 100, 120, 150]), b: pick([150, 200, 250]), c: pick([60, 80, 100, 140]), sz: pick([60, 80, 100]),
  })),
  draw: (p) => {
    const L = p.a + p.b + p.c;
    return achse2({ F1: `F₁ = ${kN(p.F1)}`, F2: `F₂ = ${kN(p.F2)}`, pos1: p.a / L, pos2: (p.a + p.b) / L, a: `${p.a}`, b: `${p.b}`, c: `${p.c}`, l: `l = ${L} mm`, titel: 'Getriebewelle mit zwei Zahnrädern' });
  },
  text: (p) => `Zwei Zahnräder drücken mit F₁ = ${kN(p.F1)} und F₂ = ${kN(p.F2)} auf eine Welle (Masse im Bild in mm). a) Lagerkraft F_A? b) Lagerkraft F_B? c) Biegemoment unter F₁? d) Biegemoment unter F₂? e) Nötiger Durchmesser d bei σ_b zul = ${p.sz} N/mm² (mit dem grösseren M_b)?`,
  asks: (p) => {
    const r = rechne(p), Mmax = Math.max(r.M1, r.M2);
    return [
      { k: 'a) F_A', unit: 'N', v: r.FA },
      { k: 'b) F_B', unit: 'N', v: r.FB },
      { k: 'c) M_b1', unit: 'N·m', v: r.M1 / 1000, d: 1 },
      { k: 'd) M_b2', unit: 'N·m', v: r.M2 / 1000, d: 1 },
      { k: 'e) d', unit: 'mm', v: Math.cbrt((32 * Mmax) / (Math.PI * p.sz)), d: 1 },
    ];
  },
  fehler: (p) => {
    const r = rechne(p), Mmax = Math.max(r.M1, r.M2);
    return weg([r.FA, r.FB, r.M1 / 1000, r.M2 / 1000, Math.cbrt((32 * Mmax) / (Math.PI * p.sz))], [
      { ask: 0, v: (p.F1 * p.a + p.F2 * (p.a + p.b)) / r.L, msg: 'Hebel vertauscht: Für F_A die Momente um B nehmen. Hebel von F₁ ist b + c, von F₂ ist c.' },
      { ask: 2, v: (p.F1 * p.a) / 1000, msg: 'F₁ · a wäre ein Kragträger. Unter F₁ wirkt nur F_A von links: M_b1 = F_A · a.' },
      { ask: 2, v: ((p.F1 + p.F2) * r.L) / 4000, msg: 'F · l : 4 gilt nur für eine Kraft in der Mitte.' },
      { ask: 4, v: Math.cbrt((16 * Mmax) / (Math.PI * p.sz)), msg: 'Für Biegung W = π · d³ : 32 (nicht 16, das ist Torsion).' },
      { ask: 4, v: Math.cbrt((32 * Math.min(r.M1, r.M2)) / (Math.PI * p.sz)), msg: 'Mit dem grösseren Biegemoment rechnen, sonst bricht die Welle an der anderen Stelle.' },
    ]);
  },
  tipps: () => ['Momente um B: F_A · l = F₁ · (b + c) + F₂ · c. Dann F_B = F₁ + F₂ − F_A.', 'Unter F₁: von links schneiden, nur F_A wirkt: M_b1 = F_A · a. Unter F₂ von rechts: M_b2 = F_B · c.', 'W = M_b : σ_b zul, d = ∛(32 · W : π).'],
  loesung: (p) => {
    const r = rechne(p), Mmax = Math.max(r.M1, r.M2), Wn = Mmax / p.sz, d = Math.cbrt((32 * Wn) / Math.PI);
    return [
      `Formel ohne Zahlen: ${eq(f('F_A') + ' = (F₁ · (b + c) + F₂ · c) : l')}, ${eq(m('M_b1') + ' = ' + f('F_A') + ' · a')}, ${eq(m('M_b2') + ' = ' + f('F_B') + ' · c')}, ${eq('d = ∛(32 · M_b : (π · σ_b zul))')}`,
      `a) ${eq(`${f('F_A')} = (${p.F1} N · ${p.b + p.c} mm + ${p.F2} N · ${p.c} mm) : ${r.L} mm = ${fmt(r.FA)} N`)}`,
      `b) ${eq(`${f('F_B')} = ${p.F1} N + ${p.F2} N − ${fmt(r.FA)} N = ${fmt(r.FB)} N`)}`,
      `c) ${eq(`${m('M_b1')} = ${fmt(r.FA)} N · ${p.a} mm = ${fmt(r.M1)} N·mm = ${Nm(r.M1)}`)}`,
      `d) ${eq(`${m('M_b2')} = ${fmt(r.FB)} N · ${p.c} mm = ${fmt(r.M2)} N·mm = ${Nm(r.M2)}`)} → das grössere ist ${r.M1 >= r.M2 ? 'M_b1' : 'M_b2'}.`,
      `e) ${eq(`W = ${fmt(Mmax)} N·mm : ${p.sz} N/mm² = ${fmt(Wn)} mm³`)}, ${eq(`d = ∛(32 · ${fmt(Wn)} : π) = ${fmt(d, 1)} mm`)} → gewählt z. B. ${Math.ceil(d / 5) * 5} mm.`,
    ];
  },
});

// ---------- bm2: Fehler finden: Reckstange (F · l : 4 falsch) ----------
const BM2: Task = task({
  id: 'bm2', karte: 'biegung', stufe: 2, familie: 'fehler', title: 'Fehler finden: Reckstange mit zwei Händen', src: `${AP}80/4, 81/7`,
  gen: erst({ L: 2.4, FG: 800, e: 0.5, o: ord(3, 3) }, () => ({ L: pick([2, 2.4, 2.8]), FG: pick([600, 700, 800, 900]), e: pick([0.4, 0.5, 0.6]), o: ord(3, 3) })),
  draw: (p) => {
    const x = (p.L - p.e) / 2;
    return achse2({ F1: `${p.FG / 2} N`, F2: `${p.FG / 2} N`, pos1: x / p.L, pos2: (x + p.e) / p.L, a: `${fmt(x, 2)} m`, b: `${fmt(p.e, 1)} m`, c: `${fmt(x, 2)} m`, l: `l = ${fmt(p.L, 1)} m`, titel: 'Reckstange: zwei Hände' });
  },
  text: (p) => `Ein Turner (F_G = ${p.FG} N) hängt in der Mitte einer ${fmt(p.L, 1)} m langen Reckstange. Seine Hände sind ${fmt(p.e, 1)} m auseinander und tragen je die Hälfte. Jan rechnet:<br>Zeile 1: F_A = F_B = ${p.FG} N : 2 = ${p.FG / 2} N<br>Zeile 2: M_b = F_G · l : 4 = ${p.FG} N · ${fmt(p.L, 1)} m : 4 = ${fmt((p.FG * p.L) / 4)} N·m<br>a) Wo liegt der Fehler? b) Wie gross ist M_b richtig? c) Wo ist M_b am grössten?`,
  asks: (p) => {
    const x = (p.L - p.e) / 2;
    return [
      W('a) Fehler', p.o[0], 'Zeile 2: F · l : 4 gilt nur für eine einzige Kraft in der Mitte', [
        ['Zeile 1: Die Lager tragen nicht je die Hälfte', 'Die Last ist symmetrisch. Jedes Lager trägt F_G : 2.'],
        ['Zeile 2: Es muss l : 2 statt l : 4 heissen', 'Auch das gilt nicht. Mit zwei Kräften rechnest du M_b = F_A · x.'],
      ]),
      { k: 'b) M_b', unit: 'N·m', v: (p.FG / 2) * x, d: 1 },
      W('c) M_b am grössten', p.o[1], 'überall zwischen den Händen gleich gross', [
        ['nur genau in der Mitte der Stange', 'Zwischen den Händen ändert sich das Moment nicht (reine Biegung).'],
        ['direkt bei den Lagern A und B', 'An den Lagern ist M_b null. Es steigt bis zur ersten Hand.'],
      ]),
    ];
  },
  fehler: (p) => weg([0, ((p.FG / 2) * (p.L - p.e)) / 2], [{ ask: 1, v: (p.FG * p.L) / 4, msg: 'Das ist Jans Fehler: F · l : 4 nur bei einer Kraft in der Mitte.' }]),
  tipps: () => ['Bei zwei Kräften: Schneide unter der ersten Hand und nimm die linke Seite.', 'M_b = F_A · x, x = Abstand Lager bis Hand = (l − Handabstand) : 2.', 'Zwischen den Händen kommt links die Kraft der ersten Hand dazu. Sie ist gleich gross wie F_A und wirkt entgegengesetzt. Darum bleibt M_b dort gleich.'],
  loesung: (p) => {
    const x = (p.L - p.e) / 2;
    return [
      `Formel ohne Zahlen: ${eq(m('M_b') + ' = ' + f('F_A') + ' · x')}, ${eq('x = (l − e) : 2')}`,
      'a) <b>Zeile 2</b>: F · l : 4 gilt nur für eine Kraft in der Mitte. Hier verteilt sich die Last auf zwei Hände.',
      `b) ${eq(`x = (${fmt(p.L, 1)} m − ${fmt(p.e, 1)} m) : 2 = ${fmt(x, 2)} m`)}, ${eq(`${m('M_b')} = ${p.FG / 2} N · ${fmt(x, 2)} m = ${fmt((p.FG / 2) * x, 1)} N·m`)} (Jan: ${fmt((p.FG * p.L) / 4)} N·m, zu gross)`,
      'c) Zwischen den Händen bleibt M_b <b>gleich gross</b> (reine Biegung). Von den Lagern bis zur Hand steigt es linear.',
    ];
  },
});

// ---------- bm3: Biegemoment an einer beliebigen Stelle x (ohne Bild) ----------
const BM3: Task = task({
  id: 'bm3', karte: 'biegung', stufe: 2, familie: 'rechnen', title: 'Biegemoment an der Stelle x', src: `${AP}80/2 c (Biegemoment in Abhängigkeit von x)`,
  gen: () => {
    const a = pick([0.5, 0.8, 1]), b = pick([1, 1.5, 2]), c = pick([0.5, 0.8, 1]);
    return { F1: pick([10, 20, 30]), F2: pick([15, 25, 40]), a, b, c, x: +(a + b / 2).toFixed(2) };
  },
  text: (p) => `Ein Kranträger liegt auf zwei Stützen A und B (l = ${fmt(p.a + p.b + p.c, 1)} m). Die beiden Räder einer Laufkatze drücken mit F₁ = ${p.F1} kN (${fmt(p.a, 1)} m von A) und F₂ = ${p.F2} kN (${fmt(p.a + p.b, 1)} m von A) auf den Träger. Zeichne zuerst eine Belastungsskizze. a) Lagerkraft F_A? b) Biegemoment unter F₁? c) Biegemoment an der Stelle x = ${fmt(p.x, 2)} m (zwischen den Rädern)?`,
  asks: (p) => {
    const r = rechne(p), Mx = r.FA * p.x - p.F1 * (p.x - p.a);
    return [
      { k: 'a) F_A', unit: 'kN', v: r.FA, d: 2 },
      { k: 'b) M_b1', unit: 'kN·m', v: r.M1, d: 2 },
      { k: 'c) M_b(x)', unit: 'kN·m', v: Mx, d: 2 },
    ];
  },
  fehler: (p) => {
    const r = rechne(p), Mx = r.FA * p.x - p.F1 * (p.x - p.a);
    return weg([r.FA, r.M1, Mx], [
      { ask: 2, v: r.FA * p.x, msg: 'Links von x wirkt auch F₁. Ziehe ihr Moment ab: F₁ · (x − a).' },
      { ask: 2, v: r.FA * p.x - p.F1 * p.x, msg: 'Der Hebel von F₁ zur Stelle x ist nur x − a.' },
    ]);
  },
  tipps: () => ['Schneide bei x und nimm alle Kräfte links davon.', 'Links: F_A (Hebel x) und F₁ (Hebel x − a), entgegengesetzt.', 'M_b(x) = F_A · x − F₁ · (x − a).'],
  loesung: (p) => {
    const r = rechne(p), Mx = r.FA * p.x - p.F1 * (p.x - p.a);
    return [
      `Formel ohne Zahlen: ${eq(m('M_b(x)') + ' = ' + f('F_A') + ' · x − F₁ · (x − a)')}`,
      `a) ${eq(`${f('F_A')} = (${p.F1} · ${fmt(p.b + p.c, 1)} + ${p.F2} · ${fmt(p.c, 1)}) : ${fmt(r.L, 1)} = ${fmt(r.FA, 2)} kN`)}`,
      `b) ${eq(`${m('M_b1')} = ${fmt(r.FA, 2)} kN · ${fmt(p.a, 1)} m = ${fmt(r.M1, 2)} kN·m`)}`,
      `c) ${eq(`${m('M_b(x)')} = ${fmt(r.FA, 2)} · ${fmt(p.x, 2)} − ${p.F1} · ${fmt(p.x - p.a, 2)} = ${fmt(Mx, 2)} kN·m`)}`,
      'Zwischen zwei Kräften ändert sich M_b linear (Gerade). Das Maximum liegt immer unter einer Kraft.',
    ];
  },
});

// ---------- bm4: Begründen: Verlauf des Biegemoments ----------
const BM4: Task = task({
  id: 'bm4', karte: 'biegung', stufe: 1, familie: 'begruenden', title: 'Wo ist das Biegemoment am grössten?', src: `${AP}80/2–80/4 (Momentenverlauf)`,
  gen: () => ({ o: ord(4, 4, 4) }),
  draw: () => achse2({ F1: 'F₁', F2: 'F₂', pos1: 0.25, pos2: 0.7, a: 'a', b: 'b', c: 'c', l: 'l' }),
  text: () => 'Eine Achse auf zwei Lagern trägt zwei Kräfte. Beantworte ohne zu rechnen.',
  asks: (p) => [
    W('a) Das grösste Biegemoment liegt …', p.o[0], 'immer unter einer der beiden Kräfte', [
      ['immer genau in der Mitte der Achse', 'Nur bei einer Kraft in der Mitte. Bei zwei Kräften liegt es unter einer Kraft.'],
      ['immer bei einem der beiden Lager', 'An den Lagern ist das Biegemoment null.'],
      ['immer zwischen den beiden Kräften', 'Zwischen den Kräften ist es eine Gerade. Die grössten Werte liegen an den Enden, also unter den Kräften.'],
    ]),
    W('b) Vom Lager A bis zur ersten Kraft …', p.o[1], 'steigt M_b gleichmässig (Gerade) an', [
      ['bleibt M_b gleich gross', 'Gleich bleibt es nur zwischen zwei gleichen, symmetrischen Kräften.'],
      ['steigt M_b immer schneller (Kurve) an', 'Ohne Streckenlast ist es eine Gerade: M_b = F_A · x.'],
      ['ist M_b überall null', 'Nur am Lager selbst ist M_b null.'],
    ]),
    W('c) Mit F · l : 4 rechnen darf man …', p.o[2], 'nur bei einer einzigen Kraft genau in der Mitte', [
      ['bei jeder Achse mit zwei Lagern', 'Die Formel gilt nur für eine Kraft in der Mitte.'],
      ['bei zwei gleichen Kräften', 'Bei zwei Kräften: Lagerkräfte rechnen, dann M_b = F_A · a.'],
      ['wenn die Kraft näher bei A liegt', 'Ausser Mitte: M_b = F · a · b : l.'],
    ]),
  ],
  tipps: () => ['Biegemoment an einer Stelle = Lagerkraft mal Abstand, minus die Kräfte dazwischen mal ihr Abstand.', 'An den Lagern: Hebel 0 → M_b = 0.'],
  loesung: () => [
    'a) Immer unter einer der Kräfte: bei F₁ oder bei F₂, je nach Werten. Rechnen: beide M_b bestimmen und vergleichen.',
    'b) Vom Lager bis zur ersten Kraft: Gerade, M_b = F_A · x.',
    'c) F · l : 4 nur für eine Kraft in der Mitte. Sonst Lagerkräfte rechnen.',
  ],
});

export const AUFGABEN_ZWEILASTEN: Task[] = sauber([BM4, BM2, BM3, BM1]);
