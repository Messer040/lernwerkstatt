// Abwechslung Runde 2 (22.12.2026): Leichtbau vergleichen, Auslagern als Messreihe, Kennwerte aus dem Tabellenbuch holen.
// Basis: Tabellenbuch Metall S. 42 (E, ν), 124–125 (Dichte), 139 (Baustahl), 180 (Al aushärtbar), 185 (Titan), 188 (Kupferlegierungen).
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { blatt, C, el, kraft, LB, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { linien, saeulen } from '../../mathe/diagramme/bilder';
import { ord, sauber, W } from '../../maschinen/hilfe';

const FOZ = 'Formel ohne Zahlen: ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/** Drei runde Querschnitte im gleichen Massstab, mit Masse. Eigenes Motiv. */
function querschnitte(o: { n: string; d: number; m: string }[]) {
  const s = blatt(300, 'Querschnitte im gleichen Massstab'), k = 130 / Math.max(...o.map((x) => x.d));
  o.forEach((x, i) => {
    const cx = 120 + i * 200, cy = 120, r = (x.d * k) / 2;
    s.append(el('circle', { cx, cy, r, fill: '#fff' }), el('circle', { cx, cy, r, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, cx - r - 14, cy, cx + r + 14, cy); mittellinie(s, cx, cy - r - 14, cx, cy + r + 14);
    txt(s, cx, 228, x.n, { 'font-size': 20, 'text-anchor': 'middle' });
    txt(s, cx, 254, `⌀${fmt(x.d, 1)} mm`, { 'font-size': 20, fill: C.L, 'text-anchor': 'middle' });
    txt(s, cx, 282, x.m, { 'font-size': 20, 'font-weight': 600, fill: C.R, 'text-anchor': 'middle' });
  });
  return s;
}

/** Runder Zuganker an der Decke mit Last, daneben der Querschnitt. Eigenes Motiv. */
function anker(o: { d: string; F: string; z: string }) {
  const s = blatt(320, 'Zuganker an der Decke');
  s.append(el('rect', { x: 60, y: 24, width: 200, height: 28, fill: ref(s, 'hat') }));
  line(s, 60, 52, 260, 52, { 'stroke-width': LB.breit });
  s.append(el('rect', { x: 146, y: 52, width: 28, height: 168, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mittellinie(s, 160, 40, 160, 234);
  kraft(s, 160, 224, 160, 292, o.F, 176, 284, { 'font-size': 20 });
  txt(s, 190, 140, o.z, { 'font-size': 20, 'font-weight': 600 });
  s.append(el('circle', { cx: 450, cy: 120, r: 56, fill: '#fff' }), el('circle', { cx: 450, cy: 120, r: 56, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, 380, 120, 520, 120); mittellinie(s, 450, 50, 450, 190);
  massH(s, 394, 506, 226, '', 124, 124);
  txt(s, 450, 254, o.d, { 'font-size': 20, fill: C.L, 'text-anchor': 'middle' });
  return s;
}

// ---------- nm46: Zugstange aus drei Werkstoffen, nur Text ----------
/** [Name, R_e oder R_p0,2, ρ]. TB S. 139 (bis 16 mm), S. 180 (T6), S. 185 (Stangen 6 … 100 mm), Dichte S. 124–125 */
export const ZUG46: [string, number, number][] = [['S355', 355, 7.85], ['EN AW-6082 T6', 255, 2.7], ['TiAl6V4', 830, 4.5]];
type P46 = { F: number; L: number; o: number[][] };
export const w46 = (p: P46) => ZUG46.map(([n, R, rho]) => { const S = (p.F * 1000 * 1.5) / R; return { n, R, rho, S, d: Math.sqrt((4 * S) / Math.PI), m: (S * p.L * rho) / 1000 }; });
const NM46: Task = task<P46>({
  id: 'nm46', karte: 'wahl', stufe: 3, familie: 'kette', title: 'Leichtbau: eine Zugstange, drei Werkstoffe', src: 'eigene Aufgabe, Werte nach Tabellenbuch S. 124–125, 139, 180, 185',
  gen: erst<P46>({ F: 40, L: 800, o: ord(3) }, () => ({ F: pick([30, 35, 40, 45]), L: pick([500, 600, 800, 1000]), o: ord(3) })),
  text: (p) => `Mach zuerst eine Skizze der Zugstange und zeichne Kraft, Länge und Durchmesser ein. Eine runde Zugstange ist ${l(`${p.L} mm`)} lang und trägt ruhend ${f(`${p.F} kN`)}. Die Sicherheit gegen Fliessen ist ν = 1,5. Zur Wahl stehen: S355 (R_e = 355 N/mm², bis ⌀16 mm), Aluminium EN AW-6082 (Al Si1MgMn) im Zustand T6 (gezogene Rundstange) und die Titanlegierung TiAl6V4 (Rundstange über ⌀6 mm). a) R_p0,2 vom Aluminium (Tabellenbuch, aushärtbare Aluminium-Knetlegierungen)? b) R_p0,2 vom Titan (Tabellenbuch, Titanlegierungen)? c) Nötiger Durchmesser der Aluminiumstange? d) Masse der Aluminiumstange (Dichte wie Aluminium im Tabellenbuch)? e) Welche der drei Stangen ist am leichtesten?`,
  asks: (p) => {
    const w = w46(p), g = (i: number) => `${w[i].n}: m = ${fmt(w[i].m, 0)} g. Titan kommt auf ${fmt(w[2].m, 0)} g.`;
    return [
      { k: 'a) R_p0,2 Al', unit: 'N/mm²', v: w[1].R, exakt: true, d: 0 },
      { k: 'b) R_p0,2 Ti', unit: 'N/mm²', v: w[2].R, exakt: true, d: 0 },
      { k: 'c) d Al', unit: 'mm', v: w[1].d, d: 1 },
      { k: 'd) m Al', unit: 'g', v: w[1].m, d: 0 },
      W('e) am leichtesten', p.o[0], 'die Titanstange', [['die Aluminiumstange', g(1)], ['die Stahlstange', g(0)]]),
    ];
  },
  fehler: (p) => {
    const w = w46(p);
    return [
      { ask: 0, v: 310, msg: 'Das ist R_m. Gegen Fliessen zählt die Dehngrenze R_p0,2.' },
      { ask: 0, v: 110, msg: 'Das ist der Zustand T4 (kaltausgelagert). Verlangt ist T6.' },
      { ask: 1, v: 900, msg: 'Das ist R_m. Gegen Fliessen zählt die Dehngrenze R_p0,2.' },
      { ask: 1, v: 870, msg: 'Das ist der Wert für Stangen unter 6 mm. Diese hier ist dicker.' },
      { ask: 2, v: w[1].d / Math.sqrt(1.5), msg: 'Die Sicherheit ν = 1,5 fehlt.' },
      { ask: 2, v: Math.sqrt(w[1].S), msg: 'Die Stange ist rund: d = √(4 · S : π).' },
      { ask: 3, v: (w[1].S * p.L * 7.85) / 1000, msg: 'Das ist die Dichte von Stahl. Aluminium hat 2,7 kg/dm³.' },
    ];
  },
  tipps: () => ['Zulässige Spannung = R_p0,2 : ν. Nötiger Querschnitt = F : zulässige Spannung.', 'm = S · L · ρ. Mit ρ in g/cm³ zuerst mm³ in cm³ umrechnen (: 1000).', 'Rechne die Masse auch für Stahl und Titan. Rate nicht nach der Dichte allein.'],
  loesung: (p) => {
    const w = w46(p), a = w[1];
    return [
      `${FOZ}${eq('S = ' + f('F') + ' · ν : R_p0,2')}, ${eq(l('d') + ' = √(4 · S : π)')}, ${eq('m = S · ' + l('L') + ' · ρ')}`,
      `a) EN AW-6082, T6: <b>R_p0,2 = ${a.R} N/mm²</b>. b) TiAl6V4, über 6 mm: <b>R_p0,2 = ${w[2].R} N/mm²</b>`,
      `c) ${eq(`S = ${fmt(p.F * 1000)} N · 1,5 : ${a.R} N/mm² = ${fmt(a.S, 1)} mm²`)}, ${eq(`d = √(4 · ${fmt(a.S, 1)} mm² : π) = <b>${fmt(a.d, 1)} mm</b>`)}`,
      `d) ${eq(`m = ${fmt(a.S, 1)} mm² · ${p.L} mm : 1000 · 2,7 g/cm³ = <b>${fmt(a.m, 0)} g</b>`)}`,
      `e) Alle drei gerechnet:${tab(['Stange', 'S<br>in mm²', 'd<br>in mm', 'm<br>in g'], w.map((x, i) => [x.n.replace('EN ', ''), fmt(x.S, 1), fmt(x.d, 1), i === 2 ? `<b>${fmt(x.m, 0)}</b>` : fmt(x.m, 0)]))}`,
      '<b>Die Titanstange</b> ist am leichtesten, obwohl Titan dichter ist als Aluminium. Es zählt die Festigkeit im Verhältnis zur Dichte. Dafür ist Titan viel teurer.',
    ];
  },
  loesungsbild: (p) => querschnitte(w46(p).map((x) => ({ n: x.n, d: x.d, m: `${fmt(x.m, 0)} g` }))),
});

// ---------- nm47: Steifigkeit je Dichte ----------
/** [Name, E in kN/mm² (TB S. 42), ρ (TB S. 124–125)] */
export const STEIF: [string, number, number][] = [['Stahl', 210, 7.85], ['Aluminium-Legierung', 70, 2.7], ['Titan-Legierung', 120, 4.5]];
type P47 = { F: number; S: number; L: number; o: number[][] };
export const w47 = (p: P47) => { const [, E, rho] = STEIF[1], dSt = (p.F * 1000 * p.L) / (210000 * p.S); return { dSt, dAl: (p.F * 1000 * p.L) / (E * 1000 * p.S), SAl: 3 * p.S, mSt: (p.S * p.L * 7.85) / 1e6, mAl: (3 * p.S * p.L * rho) / 1e6 }; };
const NM47: Task = task<P47>({
  id: 'nm47', karte: 'wahl', stufe: 3, familie: 'waswaere', title: 'Was wäre, wenn die Stange gleich steif sein muss?', src: 'eigene Aufgabe, E nach Tabellenbuch S. 42, ρ nach S. 124–125',
  gen: erst<P47>({ F: 20, S: 200, L: 1500, o: ord(3) }, () => ({ F: pick([15, 20, 24, 30]), S: pick([150, 200, 250, 300]), L: pick([1000, 1200, 1500, 2000]), o: ord(3) })),
  text: (p) => `Eine Zugstange aus Stahl hat ${l(`S = ${p.S} mm²`)} und ${l(`L = ${p.L} mm`)}. Sie trägt ${f(`F = ${p.F} kN`)}, alles bleibt elastisch. Jemand will sie aus einer Aluminium-Legierung bauen, um Masse zu sparen.${tab(['Werkstoff', 'E in<br>kN/mm²', 'ρ in<br>kg/dm³'], STEIF.map(([n, E, r]) => [n, String(E), fmt(r, 2)]))}a) Um wie viel wird die Stahlstange länger? b) Um wie viel wird eine gleich dicke Aluminiumstange länger? c) Welchen Querschnitt braucht die Aluminiumstange, damit sie sich gleich wenig dehnt wie die Stahlstange? d) Welche Masse hat sie dann? e) Lohnt sich der Wechsel, wenn nur die Steifigkeit zählt?`,
  asks: (p) => {
    const w = w47(p);
    return [
      { k: 'a) ΔL Stahl', unit: 'mm', v: w.dSt, d: 3 },
      { k: 'b) ΔL Al, gleich dick', unit: 'mm', v: w.dAl, d: 3 },
      { k: 'c) S Al', unit: 'mm²', v: w.SAl, d: 0 },
      { k: 'd) m Al', unit: 'kg', v: w.mAl, d: 2 },
      W('e) lohnt es sich?', p.o[0], 'Kaum, sie sind fast gleich schwer', [['Ja, Alu ist nur ein Drittel so schwer', `Das gilt bei gleicher Dicke. Hier muss die Alustange dreimal so dick sein: ${fmt(w.mAl, 2)} kg gegen ${fmt(w.mSt, 2)} kg.`], ['Nein, Alu ist dreimal so schwer', 'Der Querschnitt ist dreimal so gross, aber die Dichte ist nur etwa ein Drittel.']]),
    ];
  },
  fehler: (p) => {
    const w = w47(p);
    return [
      { ask: 0, v: w.dSt * 1000, msg: 'E in N/mm² einsetzen: 210 kN/mm² = 210 000 N/mm².' },
      { ask: 1, v: w.dSt / 3, msg: 'Umgekehrt: Aluminium hat den kleineren E-Modul und dehnt sich mehr.' },
      { ask: 2, v: p.S / 3, msg: 'Der weichere Werkstoff braucht mehr Querschnitt, nicht weniger.' },
      { ask: 3, v: w.mAl / 3, msg: 'Das ist die Masse bei gleicher Dicke. Nimm den Querschnitt aus c).' },
    ];
  },
  tipps: () => ['ΔL = F · L : (E · S). Setz E in N/mm² ein.', 'Gleiche Dehnung heisst: E · S muss gleich gross sein.', 'E_Stahl : E_Alu = 210 : 70 = 3. Vergleiche das mit dem Verhältnis der Dichten.'],
  loesung: (p) => {
    const w = w47(p);
    return [
      `${FOZ}${eq('ΔL = ' + f('F') + ' · ' + l('L') + ' : (E · S)')}, ${eq('m = S · ' + l('L') + ' · ρ')}`,
      `a) ${eq(`ΔL = ${fmt(p.F * 1000)} N · ${p.L} mm : (210 000 N/mm² · ${p.S} mm²) = <b>${fmt(w.dSt, 3)} mm</b>`)}`,
      `b) ${eq(`ΔL = ${fmt(p.F * 1000)} N · ${p.L} mm : (70 000 N/mm² · ${p.S} mm²) = <b>${fmt(w.dAl, 3)} mm</b>`)}`,
      `c) ${eq(`S_Al = 210 : 70 · ${p.S} mm² = <b>${w.SAl} mm²</b>`)}`,
      `d) ${eq(`m = ${w.SAl} mm² · ${p.L} mm = ${fmt((w.SAl * p.L) / 1e6, 3)} dm³`)}, ${eq(`· 2,7 kg/dm³ = <b>${fmt(w.mAl, 2)} kg</b>`)}`,
      `e) Die Stahlstange wiegt ${fmt(w.mSt, 2)} kg. <b>Kaum, sie sind fast gleich schwer.</b>`,
      `E : ρ ist bei allen drei fast gleich: ${STEIF.map(([n, E, r]) => `${n} ${fmt(E / r, 1)}`).join(', ')}. Anders ist es bei Biegung: Dort hilft es, dass das leichtere Teil höher gebaut werden kann.`,
    ];
  },
  loesungsbild: () => saeulen({ titel: 'E : ρ für drei Werkstoffe', y: { max: 30, schritt: 10, zeichen: 'E : ρ', einheit: 'kN/mm² je kg/dm³' }, s: STEIF.map(([n, E, r]) => ({ t: n.replace('-Legierung', ''), v: E / r, w: fmt(E / r, 1) })) }),
});

// ---------- nm48: Zustand bei Kupferlegierungen hängt vom Durchmesser ab, nur Text ----------
/** CuZn31Si1, Rundstangen (TB S. 188): R460 ⌀5 … 40, R_p0,2 240; R530 ⌀5 … 14, R_p0,2 350 */
type P48 = { d: number; o: number[][] };
export const w48 = (p: P48) => { const ok = p.d <= 14, R = ok ? 350 : 240, S = (Math.PI * p.d ** 2) / 4; return { ok, R, S, F: (R * S) / 1.5 / 1000 }; };
const NM48: Task = task<P48>({
  id: 'nm48', karte: 'kupfer', stufe: 2, familie: 'kette', title: 'CuZn31Si1: Gibt es das auch so dick?', src: 'eigene Aufgabe, Werte nach Tabellenbuch S. 188',
  gen: erst<P48>({ d: 20, o: ord(3) }, () => ({ d: pick([8, 10, 12, 16, 20, 25, 30]), o: ord(3) })),
  text: (p) => `Mach zuerst eine Skizze: Ein runder Zuganker mit ${l(`d = ${p.d} mm`)} hängt an einer Decke und trägt eine ruhende Last. Er ist aus CuZn31Si1. Den Werkstoff gibt es als Rundstange im Zustand R460 und im Zustand R530. Du willst den festeren nehmen, wenn es ihn in diesem Durchmesser gibt. Schau im Tabellenbuch nach (Kupferlegierungen, Spalte Stangendurchmesser). a) R_p0,2 im Zustand R460? b) R_p0,2 im Zustand R530? c) Welchen Zustand bestellst du? d) Welche Last darf der Anker mit ν = 1,5 gegen Fliessen tragen?`,
  asks: (p) => {
    const w = w48(p);
    return [
      { k: 'a) R_p0,2 bei R460', unit: 'N/mm²', v: 240, exakt: true, d: 0 },
      { k: 'b) R_p0,2 bei R530', unit: 'N/mm²', v: 350, exakt: true, d: 0 },
      W('c) bestellen', p.o[0], w.ok ? 'R530' : 'R460', [
        [w.ok ? 'R460' : 'R530', w.ok ? 'R460 gibt es auch, aber R530 ist fester und bis ⌀14 mm lieferbar.' : `R530 gibt es nur bis ⌀14 mm. ${p.d} mm ist zu dick.`],
        ['keinen von beiden', 'R460 gibt es von ⌀5 bis ⌀40 mm. Das reicht hier.'],
      ]),
      { k: 'd) F_zul', unit: 'kN', v: w.F, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w48(p);
    return [
      { ask: 0, v: 460, msg: 'Die Zahl hinter R ist die Mindest-Zugfestigkeit R_m. Gefragt ist R_p0,2.' },
      { ask: 1, v: 530, msg: 'Die Zahl hinter R ist die Mindest-Zugfestigkeit R_m. Gefragt ist R_p0,2.' },
      { ask: 3, v: ((w.ok ? 240 : 350) * w.S) / 1500, msg: 'Du hast mit dem anderen Zustand gerechnet. Prüf zuerst den Durchmesser.' },
      { ask: 3, v: w.F * 1.5, msg: 'Die Sicherheit ν = 1,5 fehlt.' },
      { ask: 3, v: w.F * 4, msg: 'S = π · d² : 4. Die 4 fehlt.' },
    ];
  },
  tipps: () => ['Eine Zeile gehört immer zu einem Durchmesserbereich.', 'Hohe Festigkeit kommt vom Kaltumformen. Dicke Stangen lassen sich nicht so stark umformen.', 'F_zul = R_p0,2 : ν · S.'],
  loesung: (p) => {
    const w = w48(p);
    return [
      `${FOZ}${eq(f('F_zul') + ' = R_p0,2 : ν · S')}, ${eq('S = π · ' + l('d') + '² : 4')}`,
      tab(['Zustand', 'Durchmesser<br>in mm', 'R_p0,2<br>in N/mm²'], [['R460', '5 … 40', '<b>240</b>'], ['R530', '5 … 14', '<b>350</b>']]),
      `c) ⌀${p.d} mm ist ${w.ok ? 'höchstens 14 mm: Du bestellst <b>R530</b>.' : 'mehr als 14 mm: Es bleibt nur <b>R460</b>.'}`,
      `d) ${eq(`S = π · (${p.d} mm)² : 4 = ${fmt(w.S, 1)} mm²`)}, ${eq(`F_zul = ${w.R} N/mm² : 1,5 · ${fmt(w.S, 1)} mm² = ${fmt(w.F * 1000, 0)} N = <b>${fmt(w.F, 1)} kN</b>`)}`,
      'Merke: Zum Werkstoff gehört immer auch der Zustand, und der hängt vom Durchmesser ab.',
    ];
  },
  loesungsbild: (p) => { const w = w48(p); return anker({ d: `⌀${p.d} mm`, F: `F_zul = ${fmt(w.F, 1)} kN`, z: `CuZn31Si1 ${w.ok ? 'R530' : 'R460'}` }); },
});

// ---------- nm49: Warmauslagern, Messreihe ----------
export const AUSL: { t: number[]; R: number[] }[] = [
  { t: [0, 2, 4, 8, 16, 24], R: [215, 270, 305, 325, 315, 298] },
  { t: [0, 1, 3, 6, 12, 24], R: [210, 245, 290, 318, 330, 302] },
  { t: [0, 2, 5, 10, 15, 20], R: [220, 262, 314, 332, 320, 305] },
];
const RM_T6 = 310;
export const w49 = (v: number) => { const a = AUSL[v], i = a.R.indexOf(Math.max(...a.R)), gut = a.R.filter((x) => x >= RM_T6).length; return { ...a, i, gut, plus: ((a.R[i] - a.R[0]) / a.R[0]) * 100 }; };
const NM49: Task = task<{ v: number; o: number[][] }>({
  id: 'nm49', karte: 'aluminium', stufe: 2, familie: 'rechnen', title: 'Warmauslagern: Wie lange im Ofen?', src: 'eigene Messreihe, Mindestwert nach Tabellenbuch S. 180',
  gen: erst({ v: 0, o: ord(3) }, () => ({ v: pick([0, 1, 2]), o: ord(3) })),
  text: (p) => {
    const a = AUSL[p.v];
    return `Sechs gleiche Proben aus EN AW-6082 (Al Si1MgMn) sind lösungsgeglüht und abgeschreckt. Sie liegen verschieden lang im warmen Ofen (Warmauslagern). Danach misst du die Zugfestigkeit.${tab(['Zeit in h', 'R_m in N/mm²'], a.t.map((t, i) => [String(t), String(a.R[i])]))}Zeichne die Werte in ein Diagramm (Zeit nach rechts, R_m nach oben) und verbinde sie. a) Nach welcher Zeit ist die Zugfestigkeit am grössten? b) Um wie viele Prozent ist sie dann höher als ohne Auslagern? c) Welches R_m verlangt das Tabellenbuch mindestens für den Zustand T6 (gezogene Rundstange)? d) Wie viele der sechs Proben erreichen diesen Wert? e) Was passiert, wenn die Probe zu lange im Ofen liegt?`;
  },
  asks: (p) => {
    const w = w49(p.v);
    return [
      { k: 'a) Zeit', unit: 'h', v: w.t[w.i], exakt: true, d: 0 },
      { k: 'b) Zunahme', unit: '%', v: w.plus, d: 1 },
      { k: 'c) R_m für T6', unit: 'N/mm²', v: RM_T6, exakt: true, d: 0 },
      { k: 'd) Anzahl Proben', unit: '', v: w.gut, exakt: true, d: 0 },
      W('e) zu lange', p.o[0], 'Die Festigkeit sinkt wieder', [['Die Festigkeit steigt immer weiter', 'Schau die letzten Werte an: Nach dem höchsten Punkt werden sie kleiner.'], ['Die Festigkeit bleibt genau gleich', 'Schau die letzten Werte an: Nach dem höchsten Punkt ändern sie sich noch.']]),
    ];
  },
  fehler: (p) => {
    const w = w49(p.v);
    return [
      { ask: 0, v: w.t[5], msg: 'Das ist die längste Zeit, nicht die mit dem höchsten R_m.' },
      { ask: 1, v: w.R[w.i] - w.R[0], msg: 'Das ist die Zunahme in N/mm². Teile noch durch den Anfangswert, mal 100 %.' },
      { ask: 1, v: ((w.R[w.i] - w.R[0]) / w.R[w.i]) * 100, msg: 'Der Grundwert ist der Anfangswert ohne Auslagern.' },
      { ask: 2, v: 255, msg: 'Das ist die Dehngrenze R_p0,2. Gefragt ist die Zugfestigkeit R_m.' },
      { ask: 2, v: 205, msg: 'Das ist der Zustand T4 (kaltausgelagert). Gefragt ist T6.' },
    ];
  },
  tipps: () => ['Such den höchsten Punkt im Diagramm.', 'Zunahme in % = (höchster Wert − Anfangswert) : Anfangswert · 100 %.', 'Im Tabellenbuch: aushärtbare Aluminium-Knetlegierungen, Zeile EN AW-6082, Zustand T6.'],
  loesung: (p) => {
    const w = w49(p.v), R0 = w.R[0], Rx = w.R[w.i];
    return [
      `${FOZ}${eq('Zunahme = (R_m max − R_m Anfang) : R_m Anfang · 100 %')}`,
      `a) Höchster Wert ${Rx} N/mm² nach <b>${w.t[w.i]} h</b>.`,
      `b) ${eq(`(${Rx} − ${R0}) N/mm² : ${R0} N/mm² · 100 % = <b>${fmt(w.plus, 1)} %</b>`)}`,
      `c) Tabellenbuch, EN AW-6082, T6: mindestens <b>R_m = ${RM_T6} N/mm²</b>`,
      `d) Mindestens ${RM_T6} N/mm² haben die Proben nach ${w.t.filter((_, i) => w.R[i] >= RM_T6).join(' h, ')} h: <b>${w.gut} Proben</b>.`,
      'e) <b>Die Festigkeit sinkt wieder.</b> Das heisst Überalterung: Die kleinen Ausscheidungen im Gefüge werden zu gross. Darum hält man die Ofenzeit genau ein.',
    ];
  },
  loesungsbild: (p) => {
    const w = w49(p.v);
    return linien({
      titel: 'Zugfestigkeit über der Auslagerungszeit', h: 420,
      x: { max: 24, schritt: 4, zeichen: 't', einheit: 'h' }, y: { max: 400, schritt: 100, zeichen: 'R_m', einheit: 'N/mm²' },
      kurven: [{ pts: w.t.map((t, i) => [t, w.R[i]] as [number, number]), farbe: C.L }, { pts: [[0, RM_T6], [24, RM_T6]], farbe: C.R, strich: true }],
      punkte: w.t.map((t, i) => ({ x: t, y: w.R[i], ...(i === w.i ? { t: '*am höchsten', lage: 'o' as const, farbe: C.R } : {}) })),
    });
  },
});

export const ABWECHSLUNG: Task[] = sauber([NM46, NM47, NM48, NM49]);
