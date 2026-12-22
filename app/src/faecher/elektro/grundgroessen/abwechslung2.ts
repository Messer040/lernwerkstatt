// Abwechslung Runde 2 (22.12.2026): Messwert-Tabelle auswerten, Engstelle selbst skizzieren, Kupfer gegen Aluminium.
// Stoffwerte nach Tabellenbuch Metall (Ausgabe 2022) S. 124. Nachgerechnet in tests/abwechslung2-a02-leistung-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm } from '../leistung/bilder-ap';
import { stromschiene } from './bilder-abwechslung2';
import { RHO_CU, RHO_TB } from './stoffwerte';

const EIGEN = 'Eigene Aufgabe';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- g51: Welcher Draht ist das? U-I-Tabelle, ρ mit dem Tabellenbuch vergleichen ----------
/** ρ_20 in Ω · mm²/m, Tabellenbuch S. 124. */
export const DRAHT: [string, number][] = [['Kupfer', RHO_TB.Cu], ['Aluminium', RHO_TB.Al], ['Nickel', 0.095], ['Eisen, rein', 0.13], ['Konstantan', 0.49]];
type P51 = { w: number; L: number; d: number; ab: number[]; o: number[][] };
const IS = [0.5, 1, 1.5, 2];
const w51 = (p: P51) => {
  const A = (Math.PI * p.d * p.d) / 4, R0 = (DRAHT[p.w][1] * p.L) / A, U = IS.map((i, k) => Math.round(R0 * i * p.ab[k] * 1000));
  const R = U.reduce((s, u, k) => s + u / 1000 / IS[k], 0) / U.length;
  return { A, U, R, rho: (R * A) / p.L };
};
const AB = [[1.01, 0.99, 1, 1.01], [0.99, 1.01, 1.01, 0.99], [1, 1.01, 0.99, 1]];
const G51: Task = task<P51>({
  id: 'g51', karte: 'widerstand', stufe: 3, familie: 'umgekehrt', title: 'Welcher Draht ist das?', src: `${EIGEN}, ρ nach Tabellenbuch Metall, S. 124`,
  gen: erst<P51>({ w: 2, L: 4, d: 0.5, ab: AB[0], o: ord(4) }, () => ({ w: pick([0, 1, 2, 3, 4]), L: pick([2, 4, 5]), d: pick([0.4, 0.5, 0.6]), ab: pick(AB), o: ord(4) })),
  text: (p) => { const w = w51(p); return `In einer Schublade liegt ein blanker Draht ohne Etikett. Du misst ihn: ${l('l = ' + p.L + ' m')} und ${l('d = ' + fmt(p.d) + ' mm')}. Dann schickst du vier verschiedene Ströme hindurch und misst jedes Mal die Spannung:${tab(['I in A', 'U in mV'], IS.map((i, k) => [fmt(i), String(w.U[k])]))}Der Draht bleibt etwa bei 20 °C. a) Wie gross ist der Widerstand R? Nimm den Mittelwert aus allen vier Zeilen. b) Welche Querschnittsfläche hat der Draht? c) Wie gross ist sein spezifischer Widerstand ρ? d) Aus welchem Werkstoff ist er? Vergleiche mit dem Tabellenbuch (Stoffwerte von festen Stoffen).`; },
  asks: (p) => { const w = w51(p), falsch = DRAHT.map((x, i) => ({ x, i })).filter((q) => q.i !== p.w).sort((a, b) => Math.abs(Math.log(a.x[1] / w.rho)) - Math.abs(Math.log(b.x[1] / w.rho))).slice(0, 3); return [
    { k: 'a) R', unit: 'Ω', v: w.R, d: 3, tol: 0.02 },
    { k: 'b) A', unit: 'mm²', v: w.A, d: 3 },
    { k: 'c) ρ', unit: 'Ω·mm²/m', v: w.rho, d: 4, tol: 0.03 },
    W('d) Werkstoff', p.o[0], DRAHT[p.w][0], falsch.map(({ x }) => [x[0], `${x[0]} hat ρ = ${fmt(x[1], 4)} Ω·mm²/m. Gemessen hast du etwa ${fmt(w.rho, 4)}.`] as [string, string])),
  ]; },
  fehler: (p) => { const w = w51(p); return [
    { ask: 0, v: w.R * 1000, msg: 'U steht in mV. Zuerst in V umrechnen: 1000 mV = 1 V.' },
    { ask: 0, v: 1 / w.R, msg: 'Umgekehrt: R = U : I.' },
    { ask: 1, v: w.A * 4, msg: 'Kreisfläche: A = π · d² : 4. Das «: 4» fehlt.' },
    { ask: 2, v: (w.R * p.L) / w.A, msg: 'ρ = R · A : l. Du hast l und A vertauscht.' },
  ]; },
  tipps: () => ['Jede Zeile gibt einen Widerstand: R = U : I. Sie sollten fast gleich sein.', 'mV in V umrechnen. A = π · d² : 4.', 'R = ρ · l : A nach ρ umstellen: ρ = R · A : l. Dann in der Tabelle den nächsten Wert suchen.'],
  loesung: (p) => { const w = w51(p); return [
    `Formel ohne Zahlen: ${eq(`R = ${l('U')} : ${m('I')}`)}, ${eq(`A = π · ${l('d')}² : 4`)}, ${eq(`ρ = R · A : ${l('l')}`)}`,
    `a) ${tab(['I in A', 'U in V', 'R in Ω'], IS.map((i, k) => [fmt(i), fmt(w.U[k] / 1000, 3), fmt(w.U[k] / 1000 / i, 4)]))}Mittelwert <b>R = ${fmt(w.R, 3)} Ω</b>`,
    `b) ${eq(`A = π · (${fmt(p.d)} mm)² : 4 = <b>${fmt(w.A, 3)} mm²</b>`)}`,
    `c) ${eq(`ρ = ${fmt(w.R, 4)} Ω · ${fmt(w.A, 4)} mm² : ${p.L} m = <b>${fmt(w.rho, 4)} Ω·mm²/m</b>`)}`,
    `d) Am nächsten liegt <b>${DRAHT[p.w][0]}</b> mit ${fmt(DRAHT[p.w][1], 4)} Ω·mm²/m.`,
    'So bestimmt man einen Werkstoff, ohne ihn zu beschädigen. Mehrere Messungen machen das Resultat sicherer.',
  ]; },
  loesungsbild: (p) => { const w = w51(p), st = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find((x) => x * 8 >= w.U[3])!; return diagramm({
    titel: 'Spannung über dem Strom', x: [0, 2, 0.5], y: [0, st * 8, st, 2], xn: 'I in A', yn: 'U in mV',
    kurven: [{ pts: [[0, 0], [2, w.R * 2000]], farbe: '#1d5a9e' }], punkte: IS.map((i, k) => ({ x: i, y: w.U[k] })),
  }); },
});

// ---------- g52: Stromschiene mit Bohrung ----------
type P52 = { b: number; t: number; d: number; I: number; o: number[][] };
const w52 = (p: P52) => { const A = p.b * p.t, Ae = (p.b - p.d) * p.t; return { A, Ae, J: p.I / A, Je: p.I / Ae, dmax: p.b - p.I / (4 * p.t) }; };
const G52: Task = task<P52>({
  id: 'g52', karte: 'dichte', stufe: 3, familie: 'kette', title: 'Die Bohrung in der Stromschiene', src: EIGEN,
  gen: erst<P52>({ b: 30, t: 5, d: 11, I: 300, o: ord(3) }, () => ({ ...pick([{ b: 30, t: 5, d: 11, I: 300 }, { b: 40, t: 5, d: 13, I: 400 }, { b: 40, t: 10, d: 13, I: 800 }, { b: 25, t: 5, d: 9, I: 250 }, { b: 50, t: 10, d: 17, I: 1000 }]), o: ord(3) })),
  text: (p) => `Du konstruierst eine Stromschiene aus Flachkupfer ${l(`${p.b} mm × ${p.t} mm`)} für einen Schaltschrank. In der Mitte der Breite sitzt eine Durchgangsbohrung ${l('⌀' + p.d + ' mm')} für die Schraube. Es fliessen ${m('I = ' + fmt(p.I) + ' A')} der Länge nach durch die Schiene. Rechne vereinfacht: Durch die Schraube fliesst kein Strom. Mach zuerst eine Skizze: Ansicht von oben und einen Schnitt quer durch die Bohrung. a) Stromdichte J in der vollen Schiene? b) Welche Fläche bleibt an der Bohrung übrig? c) Stromdichte J an der Bohrung? d) Wo wird die Schiene am wärmsten? e) An der Bohrung sind höchstens 4 A/mm² erlaubt (Annahme). Wie gross darf der Durchmesser höchstens sein?`,
  asks: (p) => { const w = w52(p); return [
    { k: 'a) J voll', unit: 'A/mm²', v: w.J },
    { k: 'b) A an der Bohrung', unit: 'mm²', v: w.Ae, exakt: true, d: 0 },
    { k: 'c) J an der Bohrung', unit: 'A/mm²', v: w.Je },
    W('d) Am wärmsten wird sie …', p.o[0], 'an der Bohrung, dort ist J am grössten', [
      ['an der Bohrung, dort ist I am grössten', 'Der Strom ist überall gleich gross. Nur die Fläche ist an der Bohrung kleiner.'],
      ['in der vollen Schiene, dort ist A am grössten', 'Grosse Fläche heisst kleine Stromdichte, also weniger Wärme.'],
    ]),
    { k: 'e) d höchstens', unit: 'mm', v: w.dmax, d: 1 },
  ]; },
  fehler: (p) => { const w = w52(p); return [
    { ask: 1, v: w.A - (Math.PI * p.d * p.d) / 4, msg: 'Der Strom fliesst der Länge nach. Zähle die Fläche quer dazu: (b − d) · t. Die Kreisfläche siehst du nur von oben.' },
    { ask: 1, v: w.A, msg: 'Das ist die volle Schiene. Die Bohrung nimmt d · t weg.' },
    { ask: 2, v: w.J, msg: 'An der Bohrung ist die Fläche kleiner, also ist J grösser.' },
    { ask: 4, v: p.I / (4 * p.t), msg: 'Das ist die Breite, die stehen bleiben muss. d = b minus diese Breite.' },
  ]; },
  tipps: () => ['Der Strom fliesst durch den Querschnitt, also durch die Fläche quer zur Länge.', 'Voll: A = b · t. An der Bohrung: A = (b − d) · t.', 'Für e): nötige Fläche A = I : J, dann b − d = A : t.'],
  loesung: (p) => { const w = w52(p); return [
    `Formel ohne Zahlen: ${eq(`J = ${m('I')} : A`)} und ${eq(`A = (${l('b')} − ${l('d')}) · ${l('t')}`)}`,
    `a) ${eq(`A = ${p.b} mm · ${p.t} mm = ${w.A} mm²`)}, ${eq(`J = ${fmt(p.I)} A : ${w.A} mm² = <b>${fmt(w.J)} A/mm²</b>`)}`,
    `b) ${eq(`A = (${p.b} − ${p.d}) mm · ${p.t} mm = <b>${w.Ae} mm²</b>`)}`,
    `c) ${eq(`J = ${fmt(p.I)} A : ${w.Ae} mm² = <b>${fmt(w.Je)} A/mm²</b>`)}`,
    'd) Der Strom I ist überall gleich. <b>An der Bohrung ist J am grössten</b>, dort entsteht am meisten Wärme.',
    `e) ${eq(`A = ${fmt(p.I)} A : 4 A/mm² = ${fmt(p.I / 4)} mm²`)}, ${eq(`b − d = ${fmt(p.I / 4)} mm² : ${p.t} mm = ${fmt(p.I / 4 / p.t)} mm`)}, ${eq(`d = ${p.b} mm − ${fmt(p.I / 4 / p.t)} mm = <b>${fmt(w.dmax, 1)} mm</b>`)}`,
    'Gleich denkt man in der Festigkeit: Auch dort ist die Spannung am geschwächten Querschnitt am grössten.',
  ]; },
  loesungsbild: (p) => stromschiene({ b: p.b, t: p.t, d: p.d, I: `I = ${fmt(p.I)} A` }),
});

// ---------- g53: Kupferschiene durch Aluminium ersetzen, Masse vergleichen ----------
const D_CU = 8.96, D_AL = 2.7;
type P53 = { b: number; t: number; L: number; I: number; o: number[][] };
const w53 = (p: P53) => { const A = p.b * p.t, Aa = (A * RHO_TB.Al) / RHO_TB.Cu; return { A, Aa, mc: (A * p.L * D_CU) / 1000, ma: (Aa * p.L * D_AL) / 1000 }; };
const G53: Task = task<P53>({
  id: 'g53', karte: 'widerstand', stufe: 3, familie: 'waswaere', title: 'Kupfer oder Aluminium: Was ist leichter?', src: `${EIGEN}, Stoffwerte nach Tabellenbuch Metall, S. 124`,
  gen: erst<P53>({ b: 30, t: 5, L: 6, I: 250, o: ord(3) }, () => ({ ...pick([{ b: 30, t: 5 }, { b: 40, t: 5 }, { b: 40, t: 10 }, { b: 20, t: 5 }, { b: 50, t: 10 }]), L: pick([4, 6, 8, 12]), I: pick([150, 250, 400]), o: ord(3) })),
  text: (p) => `Eine Stromschiene aus Kupfer ${l(`${p.b} mm × ${p.t} mm`)} ist ${l(p.L + ' m')} lang und führt ${m(p.I + ' A')}. Sie soll leichter werden. Darum willst du reines Aluminium nehmen. Länge und Widerstand sollen gleich bleiben. ρ und die Dichte holst du für beide Metalle aus dem Tabellenbuch (Stoffwerte von festen Stoffen). Schätze zuerst: leichter oder schwerer? a) Welchen spezifischen Widerstand hat Aluminium? b) Welchen Querschnitt braucht die Aluminiumschiene? c) Welche Masse hat die Kupferschiene? d) Welche Masse hat die Aluminiumschiene? e) Was ist der Nachteil von Aluminium?`,
  asks: (p) => { const w = w53(p); return [
    { k: 'a) ρ_Al', unit: 'Ω·mm²/m', v: RHO_TB.Al, exakt: true, d: 3 },
    { k: 'b) A_Al', unit: 'mm²', v: w.Aa },
    { k: 'c) m_Cu', unit: 'kg', v: w.mc },
    { k: 'd) m_Al', unit: 'kg', v: w.ma },
    W('e) Nachteil', p.o[0], 'Die Schiene braucht mehr Platz im Schaltschrank', [
      ['Die Schiene hat mehr Widerstand im Schaltschrank', 'Du hast den Querschnitt so gewählt, dass der Widerstand gleich bleibt.'],
      ['Die Schiene hat mehr Masse im Schaltschrank', 'Vergleiche c) und d): Aluminium ist leichter, obwohl es dicker ist.'],
    ]),
  ]; },
  fehler: (p) => { const w = w53(p); return [
    { ask: 1, v: (w.A * RHO_TB.Cu) / RHO_TB.Al, msg: 'Verhältnis verkehrt. Aluminium leitet schlechter, also braucht es mehr Querschnitt.' },
    { ask: 1, v: w.A, msg: 'Bei gleichem Querschnitt hätte die Aluschiene mehr Widerstand.' },
    { ask: 2, v: w.mc / 1000, msg: 'Einheiten: 1 mm² · 1 m = 1 cm³. In dm³ umrechnen: durch 1000. Du hast einmal zu viel geteilt.' },
    { ask: 3, v: (w.A * p.L * D_AL) / 1000, msg: 'Das ist die Masse beim alten Querschnitt. Nimm A_Al aus b).' },
  ]; },
  tipps: () => ['R und l sind gleich. Dann muss ρ : A bei beiden Metallen gleich sein.', 'A_Al = A_Cu · ρ_Al : ρ_Cu.', 'm = Dichte · A · l. Einfach: A in dm² (mm² : 10 000) und l in dm. Den Strom brauchst du nicht.'],
  loesung: (p) => { const w = w53(p); return [
    `Formel ohne Zahlen: ${eq('A_Al = A_Cu · ρ_Al : ρ_Cu')} und ${eq(`m = ρ · A · ${l('l')}`)} (in der zweiten Formel ist ρ die Dichte)`,
    `a) Tabellenbuch, spezifischer Widerstand: Aluminium <b>0,028 Ω·mm²/m</b>, Kupfer ${RHO_CU} Ω·mm²/m`,
    `b) ${eq(`A_Al = ${w.A} mm² · 0,028 : ${RHO_CU} = <b>${fmt(w.Aa, 0)} mm²</b>`)}`,
    `c) Dichte Kupfer 8,96 kg/dm³: ${eq(`m = 8,96 kg/dm³ · ${fmt(w.A / 10000, 4)} dm² · ${p.L * 10} dm = <b>${fmt(w.mc)} kg</b>`)}`,
    `d) Dichte Aluminium 2,7 kg/dm³: ${eq(`m = 2,7 kg/dm³ · ${fmt(w.Aa / 10000, 5)} dm² · ${p.L * 10} dm = <b>${fmt(w.ma)} kg</b>`)}`,
    `e) Die Aluschiene ist nur etwa halb so schwer (${fmt((w.ma / w.mc) * 100, 0)} %), aber ${fmt(w.Aa / w.A, 2)}-mal so gross im Querschnitt. Sie <b>braucht mehr Platz</b>.`,
    `Die Angabe ${p.I} A war nicht nötig. Aus dem gleichen Grund sind Freileitungen aus Aluminium.`,
  ]; },
});

export const ABWECHSLUNG2: Task[] = sauber([G51, G52, G53]);
