// Formel herleiten: P = U² : R und P = I² · R aus P = U · I und R = U : I (Niveau-Check N13, 21.12.2026).
// Aufgabenlogik nach Arbeitsbuch Physik 133/27–28 (herleiten) und 133/p1, p3 (welche Formel, welche Einheit).
// Eigene Worte, eigene Werte. Formelzeichen nach Tabellenbuch Metall S. 53 und 56. Beide Aufgaben ohne Bild.
import { task, type Task } from '../../../core/types';
import { eq, l as sp, m as st, v as le } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';

const AP = 'nach Arbeitsbuch Physik ';

// ---------- el38: Schritt für Schritt herleiten ----------
type H = { z: 0 | 1; a: number; R: number; was: string; o: number[][] };
/** Probe-Werte: z = 0 → U und R (Heizgeräte an 230 V), z = 1 → I und R (Leitung, Widerstand). */
const PROBE_U: [number, number, string][] = [[230, 26.45, 'Ein Heizstab'], [230, 52.9, 'Eine Heizplatte'], [230, 35.3, 'Ein Wasserkocher'], [24, 12, 'Eine Heizfolie'], [12, 4.8, 'Eine Sitzheizung']];
const PROBE_I: [number, number, string][] = [[16, 0.2, 'Eine Zuleitung'], [10, 0.15, 'Ein Verlängerungskabel'], [0.5, 100, 'Ein Vorwiderstand'], [2, 47, 'Ein Lastwiderstand'], [25, 0.08, 'Ein Kabel']];
type Schritt = readonly [string, string, readonly (readonly [string, string])[]];
const SCHRITTE: { ziel: string; a: Schritt; b: Schritt; c: Schritt }[] = [
  {
    ziel: 'P = U² : R',
    a: ['a) R = U : I nach I umstellen', 'I = U : R', [['I = R : U', 'Mal I, dann durch R: I steht allein, U bleibt oben.'], ['I = U · R', 'R stand unter dem Bruchstrich bei I. Beim Umstellen teilt man durch R.'], ['I = R − U', 'Beim Umstellen von Mal und Geteilt kommt kein Minus vor.']]],
    b: ['b) I in P = U · I einsetzen', 'P = U · (U : R)', [['P = U · (R : U)', 'Für I setzt du U : R ein, nicht R : U.'], ['P = U · U · R', 'I = U : R heisst geteilt durch R, nicht mal R.'], ['P = (U : R) : U', 'In P = U · I wird nur I ersetzt. Das U davor bleibt ein Faktor.']]],
    c: ['c) zusammenfassen', 'P = U² : R', [['P = 2 · U : R', 'U · U ist U² (hoch 2), nicht 2 · U.'], ['P = U² · R', 'R steht unter dem Bruchstrich: geteilt durch R.'], ['P = U : R²', 'Quadriert wird U, weil U zweimal vorkommt. R kommt nur einmal vor.']]],
  },
  {
    ziel: 'P = I² · R',
    a: ['a) R = U : I nach U umstellen', 'U = I · R', [['U = I : R', 'Beide Seiten mal I: R · I = U. Es wird multipliziert, nicht geteilt.'], ['U = R : I', 'I stand unter dem Bruchstrich. Mal I rechnen, dann steht U allein.'], ['U = R − I', 'Beim Umstellen von Mal und Geteilt kommt kein Minus vor.']]],
    b: ['b) U in P = U · I einsetzen', 'P = I · R · I', [['P = (I : R) · I', 'Für U setzt du I · R ein, nicht I : R.'], ['P = (R : I) · I', 'Für U setzt du I · R ein, nicht R : I.'], ['P = I · R : I', 'In P = U · I wird mit I multipliziert, nicht geteilt.']]],
    c: ['c) zusammenfassen', 'P = I² · R', [['P = 2 · I · R', 'I · I ist I² (hoch 2), nicht 2 · I.'], ['P = I · R²', 'I kommt zweimal vor, R nur einmal. Quadriert wird I.'], ['P = I² : R', 'R steht im Zähler: mal R, nicht geteilt.']]],
  },
];
const probe = (p: H) => (p.z === 0 ? (p.a * p.a) / p.R : p.a * p.a * p.R);

const EL38: Task = task({
  id: 'el38', karte: 'leist', stufe: 2, familie: 'umgekehrt', title: 'Formel herleiten: P mit dem Widerstand', src: `${AP}133/27–28`,
  gen: () => {
    const z = pick([0, 1] as const);
    const [a, R, was] = pick(z === 0 ? PROBE_U : PROBE_I);
    return { z, a, R, was, o: ord(4, 4, 4) };
  },
  text: (p) => `Du kennst nur ${eq(`${le('P')} = ${sp('U')} · ${st('I')}`)} und ${eq(`R = ${sp('U')} : ${st('I')}`)}. Leite daraus Schritt für Schritt eine Formel für die Leistung her, in der ${p.z === 0 ? 'nur U und R' : 'nur I und R'} vorkommen. Schreibe jeden Schritt zuerst auf ein Blatt, dann wähle aus. d) Probe: ${p.was} hat R = ${fmt(p.R)} Ω ${p.z === 0 ? `und liegt an ${sp('U = ' + p.a + ' V')}` : `und führt ${st('I = ' + fmt(p.a) + ' A')}`}. Wie gross ist die Leistung?`,
  asks: (p) => {
    const s = SCHRITTE[p.z];
    const w = (x: Schritt, o: number[]) => W(x[0], o, x[1], x[2].map((y) => [y[0], y[1]] as [string, string]));
    return [w(s.a, p.o[0]), w(s.b, p.o[1]), w(s.c, p.o[2]), { k: 'd) P', unit: 'W', v: probe(p), d: 1 }];
  },
  fehler: (p) => p.z === 0
    ? [{ ask: 3, v: p.a / p.R, msg: 'Das ist I = U : R. Für P noch mit U multiplizieren: P = U² : R.' }, { ask: 3, v: (2 * p.a) / p.R, msg: 'U² heisst U · U, nicht 2 · U.' }]
    : [{ ask: 3, v: p.a * p.R, msg: 'Das ist U = I · R. Für P noch mit I multiplizieren: P = I² · R.' }, { ask: 3, v: 2 * p.a * p.R, msg: 'I² heisst I · I, nicht 2 · I.' }],
  tipps: (p) => [
    `Ziel: ${p.z === 0 ? 'I' : 'U'} soll aus P = U · I verschwinden. Ersetze ${p.z === 0 ? 'I' : 'U'} mit dem Ohmschen Gesetz.`,
    p.z === 0 ? 'R = U : I nach I umstellen: beide Seiten mal I, dann durch R.' : 'R = U : I nach U umstellen: beide Seiten mal I.',
    p.z === 0 ? 'P = U · (U : R) = U · U : R = U² : R.' : 'P = (I · R) · I = I · I · R = I² · R.',
  ],
  loesung: (p) => {
    const s = SCHRITTE[p.z];
    return [
      `a) ${eq(s.a[1])}`,
      `b) ${eq(s.b[1])}`,
      `c) ${eq(s.c[1])}`,
      `Einheiten-Probe: ${p.z === 0 ? 'V² : Ω = V · (V : Ω) = V · A = W' : 'A² · Ω = A · (A · Ω) = A · V = W'}. Es kommt Watt heraus, die Formel passt.`,
      `d) ${eq(p.z === 0 ? `${le('P')} = ${sp('U')}² : R = (${p.a} V)² : ${fmt(p.R)} Ω = ${le(fmt(probe(p), 1) + ' W')}` : `${le('P')} = ${st('I')}² · R = (${fmt(p.a)} A)² · ${fmt(p.R)} Ω = ${le(fmt(probe(p), 1) + ' W')}`)}`,
    ];
  },
});

// ---------- el39: Fehler in einer Herleitung finden, Einheiten-Probe ----------
type V = { ziel: 0 | 1; zeilen: [string, string, string]; fz: 0 | 1 | 2; tim: (a: number, R: number) => number; eh: string; warum: string };
const VARIANTEN: V[] = [
  { ziel: 0, zeilen: ['I = R : U', 'P = U · I = U · R : U', 'P = R'], fz: 0, tim: (_a, R) => R, eh: 'Ω', warum: 'Aus R = U : I folgt I = U : R. Tim hat den Bruch umgedreht.' },
  { ziel: 0, zeilen: ['I = U : R', 'P = U · I = U · R : U', 'P = R'], fz: 1, tim: (_a, R) => R, eh: 'Ω', warum: 'Zeile 1 stimmt. Beim Einsetzen hat Tim R : U geschrieben statt U : R.' },
  { ziel: 0, zeilen: ['I = U : R', 'P = U · I = U · U : R', 'P = 2 · U : R'], fz: 2, tim: (a, R) => (2 * a) / R, eh: 'A', warum: 'U · U ist U², nicht 2 · U.' },
  { ziel: 1, zeilen: ['U = I : R', 'P = U · I = I : R · I', 'P = I² : R'], fz: 0, tim: (a, R) => (a * a) / R, eh: 'A² : Ω', warum: 'Aus R = U : I folgt U = I · R (mal I), nicht I : R.' },
  { ziel: 1, zeilen: ['U = I · R', 'P = U · I = I · R : I', 'P = R'], fz: 1, tim: (_a, R) => R, eh: 'Ω', warum: 'Zeile 1 stimmt. In P = U · I wird mit I multipliziert, Tim hat durch I geteilt.' },
  { ziel: 1, zeilen: ['U = I · R', 'P = U · I = I · R · I', 'P = I · R²'], fz: 2, tim: (a, R) => a * R * R, eh: 'A · Ω²', warum: 'I kommt zweimal vor, R nur einmal: I · R · I = I² · R.' },
];
const EINHEITEN = ['W', 'Ω', 'A', 'V', 'A² : Ω', 'A · Ω²'];
const EL39: Task = task({
  id: 'el39', karte: 'leist', stufe: 2, familie: 'fehler', title: 'Wo ist Tims Herleitung falsch?', src: `${AP}133/27–28 und 133/p3 (Fehler finden)`,
  gen: () => {
    for (;;) {
      const v = pick([0, 1, 2, 3, 4, 5]), V0 = VARIANTEN[v];
      const [a, R] = V0.ziel === 0 ? pick([[24, 8], [12, 6], [230, 46], [48, 16], [230, 115]]) : pick([[2, 10], [3, 20], [0.5, 40], [4, 2.5], [5, 6]]);
      const rest = EINHEITEN.filter((e) => e !== V0.eh && e !== 'W');
      const eh = [V0.eh, 'W', ...mischen(rest).slice(0, 2)];
      const P = V0.ziel === 0 ? (a * a) / R : a * a * R;
      if (Math.abs(V0.tim(a, R) - P) > 0.05 * P) return { v, a, R, o: ord(3, 4), eh };
    }
  },
  text: (p) => {
    const V0 = VARIANTEN[p.v];
    return `Tim soll aus ${eq('P = U · I')} und ${eq('R = U : I')} die Formel für die Leistung mit ${V0.ziel === 0 ? 'U und R' : 'I und R'} herleiten. Er schreibt:<br>`
      + V0.zeilen.map((z, i) => `Zeile ${i + 1}: ${eq(z)}`).join('<br>')
      + `<br>a) In welcher Zeile steckt der erste Fehler? b) Mach die Einheiten-Probe: Welche Einheit gibt Tims Endformel? c) Rechne die Leistung richtig für ${V0.ziel === 0 ? `${sp('U = ' + p.a + ' V')}` : `${st('I = ' + fmt(p.a) + ' A')}`} und R = ${fmt(p.R)} Ω.`;
  },
  asks: (p) => {
    const V0 = VARIANTEN[p.v];
    const zeile = (i: number) => `Zeile ${i + 1}`;
    return [
      W('a) Erster Fehler in', p.o[0], zeile(V0.fz), [0, 1, 2].filter((i) => i !== V0.fz).map((i): [string, string] => [zeile(i), i < V0.fz ? `Zeile ${i + 1} stimmt noch.` : `Zeile ${i + 1} rechnet nur mit dem Fehler von vorher weiter. Gesucht ist der erste Fehler.`])),
      W('b) Einheit von Tims Endformel', p.o[1], p.eh[0], p.eh.slice(1).map((e): [string, string] => [e, e === 'W'
        ? 'Watt käme bei einer richtigen Leistungsformel heraus. Setze die Einheiten in Tims Formel ein.'
        : `Setze die Einheiten ein: ${V0.zeilen[2]} gibt ${p.eh[0]}, nicht ${e}.`])),
      { k: 'c) P', unit: 'W', v: V0.ziel === 0 ? (p.a * p.a) / p.R : p.a * p.a * p.R, d: 1 },
    ];
  },
  fehler: (p) => {
    const V0 = VARIANTEN[p.v];
    return [{ ask: 2, v: V0.tim(p.a, p.R), msg: 'Das ist der Wert mit Tims falscher Formel. Nimm die richtige Formel.' }];
  },
  tipps: () => [
    'Prüfe jede Zeile für sich: Ist sie aus der Zeile davor richtig entstanden?',
    'Richtig: aus R = U : I folgt I = U : R und U = I · R. Einsetzen, dann zusammenfassen.',
    'Einheiten-Probe: V statt U, A statt I, Ω statt R einsetzen. Für eine Leistung muss W herauskommen (V · A = W, V : Ω = A).',
  ],
  loesung: (p) => {
    const V0 = VARIANTEN[p.v], P = V0.ziel === 0 ? (p.a * p.a) / p.R : p.a * p.a * p.R;
    const richtig = V0.ziel === 0 ? ['I = U : R', 'P = U · I = U · U : R', 'P = U² : R'] : ['U = I · R', 'P = U · I = I · R · I', 'P = I² · R'];
    return [
      `a) Fehler in <b>Zeile ${V0.fz + 1}</b>. ${V0.warum}`,
      `Richtig: ${richtig.map((z) => eq(z)).join(' → ')}`,
      `b) Tims Endformel ${eq(V0.zeilen[2])} gibt die Einheit <b>${V0.eh}</b>. Eine Leistung braucht W. So merkt man den Fehler auch ohne Herleitung.`,
      `c) ${eq(V0.ziel === 0 ? `${le('P')} = U² : R = (${p.a} V)² : ${fmt(p.R)} Ω = ${le(fmt(P, 1) + ' W')}` : `${le('P')} = I² · R = (${fmt(p.a)} A)² · ${fmt(p.R)} Ω = ${le(fmt(P, 1) + ' W')}`)}`,
    ];
  },
});

export const AUFGABEN_HERLEITEN: Task[] = sauber([EL38, EL39]);
