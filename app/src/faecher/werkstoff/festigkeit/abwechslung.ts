// Abwechslung Runde 2 (22.12.2026): Prüfliste mit Dicken-Falle, Kennlinien lesen, Messreihe selbst zeichnen, T-Schlüssel nur als Text.
// Basis: Tabellenbuch Metall S. 42 (ν), S. 44 (Biegung, Torsion), S. 46 (W, W_p), S. 139 (R_e nach Erzeugnisdicke). Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C } from '../../../core/draw/svg';
import { linien, type Kurve } from '../../mathe/diagramme/bilder';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import { tSchluessel } from './bilder-abwechslung';

const FOZ = 'Formel ohne Zahlen: ';
const kreis = (d: number) => (Math.PI * d * d) / 4;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- f51: Prüfliste mit vier Zugstangen, R_e hängt von der Dicke ab (TB S. 139) ----------
/** [Stahl, R_e bis 16 mm, R_e über 16 bis 40 mm, Auslastung der schwachen Stange] */
const STAHL51: [string, number, number, number][] = [['S235JR', 235, 225, 1.02], ['S275JR', 275, 265, 1.02], ['S355JR', 355, 345, 1.015]];
const NU = 1.5;
type P51 = { w: number; d: number[]; q: number[]; z: number };
export const w51 = (p: P51) => {
  const [stahl, Re1, Re2, zuViel] = STAHL51[p.w];
  const st = p.d.map((d, i) => {
    const Re = d <= 16 ? Re1 : Re2, S = kreis(d), F = Math.round(((i === p.z ? zuViel : p.q[i]) * Re * S) / NU / 100) / 10;
    return { n: `Stange ${i + 1}`, d, Re, S, F, sg: (F * 1000) / S, zul: Re / NU };
  });
  return { stahl, Re1, Re2, st, x: st[p.z] };
};
const F51: Task = task<P51>({
  id: 'f51', karte: 'zug', stufe: 2, familie: 'fehler', title: 'Prüfliste: Welche Zugstange ist zu schwach?', src: 'eigene Aufgabe, R_e nach Tabellenbuch S. 139, ν S. 42',
  gen: erst<P51>({ w: 0, d: [12, 20, 16, 30], q: [0.93, 1, 0.9, 0.85], z: 1 }, () => {
    const d = mischen([pick([10, 12]), 16, pick([20, 25]), pick([30, 40])]), dick = [0, 1, 2, 3].filter((i) => d[i] > 16);
    return { w: pick([0, 1, 2]), d, q: d.map(() => pick([0.82, 0.86, 0.9, 0.94])), z: pick(dick) };
  }),
  text: (p) => {
    const w = w51(p);
    return `Vier runde Zugstangen aus ${w.stahl} hängen an einer Bühne. Die Last ist statisch. Du machst den Spannungsnachweis mit ν = 1,5.${tab(['', 'd in mm', 'F in kN'], w.st.map((x) => [x.n, String(x.d), fmt(x.F, 1)]))}Die Streckgrenze fehlt. Hol sie im Tabellenbuch (Unlegierte Baustähle, Spalten «Erzeugnisdicken»). a) R_e bis 16 mm? b) R_e über 16 bis 40 mm? c) Welche Stange ist zu schwach? d) Welche Zugspannung hat sie? e) Welche Kraft dürfte sie höchstens tragen?`;
  },
  asks: (p) => {
    const w = w51(p);
    return [
      { k: 'a) R_e bis 16 mm', unit: 'N/mm²', v: w.Re1, exakt: true, d: 0 },
      { k: 'b) R_e über 16 mm', unit: 'N/mm²', v: w.Re2, exakt: true, d: 0 },
      { kind: 'choice', k: 'c) zu schwach', opts: w.st.map((x) => x.n), a: p.z, why: w.st.map((x, i) => (i === p.z ? undefined : `Dort ist σ_z = ${fmt(x.sg, 1)} N/mm². Erlaubt sind ${x.Re} : 1,5 = ${fmt(x.zul, 1)} N/mm². Das reicht.`)) },
      { k: 'd) σ_z', unit: 'N/mm²', v: w.x.sg, d: 1 },
      { k: 'e) F_zul', unit: 'kN', v: (w.x.zul * w.x.S) / 1000, tol: 0.01, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w51(p);
    return [
      { ask: 0, v: w.Re2, msg: 'Das ist die Spalte für dickere Stangen. Je dünner die Stange, desto grösser R_e.' },
      { ask: 1, v: w.Re1, msg: 'Das ist die Spalte bis 16 mm. Dickere Stangen haben eine kleinere Streckgrenze.' },
      { ask: 3, v: w.x.F / w.x.S, msg: 'F zuerst in N umrechnen: 1 kN = 1000 N.' },
      { ask: 3, v: w.x.sg / 4, msg: 'Du hast S = π · d² genommen. Es fehlt : 4.' },
      { ask: 4, v: (w.Re1 * w.x.S) / NU / 1000, msg: `Du hast mit R_e = ${w.Re1} N/mm² gerechnet. Diese Stange ist dicker als 16 mm.` },
      { ask: 4, v: (w.x.Re * w.x.S) / 1000, msg: 'Das wäre ohne Sicherheit. Teile R_e zuerst durch ν = 1,5.' },
    ];
  },
  tipps: () => ['Rechne für jede Stange σ_z = F : S und vergleiche mit σ_z zul = R_e : ν.', 'R_e ist nicht für alle vier Stangen gleich. Schau zuerst auf den Durchmesser.', 'F_zul = σ_z zul · S. Das Resultat ist in N, gefragt ist kN.'],
  loesung: (p) => {
    const w = w51(p), x = w.x;
    return [
      `${FOZ}${eq('σ_z = ' + f('F') + ' : S')}, ${eq('σ_z zul = R_e : ν')}, ${eq(f('F_zul') + ' = σ_z zul · S')}`,
      `a), b) Tabellenbuch, ${w.stahl}: bis 16 mm <b>R_e = ${w.Re1} N/mm²</b>, über 16 bis 40 mm <b>R_e = ${w.Re2} N/mm²</b>.`,
      tab(['', 'σ_z', 'σ_z zul'], w.st.map((s, i) => [s.n, i === p.z ? `<b>${fmt(s.sg, 1)}</b>` : fmt(s.sg, 1), fmt(s.zul, 1)])),
      `c) Nur bei <b>${x.n}</b> ist σ_z grösser als σ_z zul.`,
      `d) ${eq(`S = π · (${x.d} mm)² : 4 = ${fmt(x.S, 1)} mm²`)}, ${eq(`σ_z = ${fmt(x.F * 1000)} N : ${fmt(x.S, 1)} mm² = <b>${fmt(x.sg, 1)} N/mm²</b>`)}`,
      `e) ${eq(f('F_zul') + ` = ${fmt(x.zul, 1)} N/mm² · ${fmt(x.S, 1)} mm² = ${fmt(x.zul * x.S, 0)} N = <b>${fmt((x.zul * x.S) / 1000, 1)} kN</b>`)}`,
      `Mit R_e = ${w.Re1} N/mm² hättest du ${fmt(w.Re1 / NU, 1)} N/mm² erlaubt, und der Fehler wäre dir entgangen. Beim Spannungsnachweis immer die Spalte der wirklichen Dicke nehmen.`,
    ];
  },
  loesungsbild: (p) => { const x = w51(p).x; return B.stab({ d: `d = ${x.d} mm`, F: `F = ${fmt(x.F, 1)} kN`, art: 'zug', werk: `${x.n}: R_e = ${x.Re} N/mm²`, titel: 'Zu schwache Zugstange', hervor: true, ergebnis: `σ_z = ${fmt(x.sg, 1)} > ${fmt(x.zul, 1)} N/mm²` }); },
});

// ---------- f52: Kennlinien τ_t über M_t, kleinste genügende Welle wählen ----------
export const D52 = [20, 25, 30, 35];
const wp = (d: number) => (Math.PI * d ** 3) / 16;
export const tau = (M: number, d: number) => (M * 1000) / wp(d);
type P52 = { d: number; M: number; tz: number };
const FARBE52 = [C.F, C.L, C.M, C.V];
const bild52 = (p: P52, loes: boolean) => {
  const dw = D52.find((d) => tau(p.M, d) <= p.tz)!;
  const k: Kurve[] = D52.map((d, i) => ({ pts: [[0, 0], tau(200, d) > 80 ? [80 * wp(d) / 1000, 80] : [200, tau(200, d)]], name: `d = ${d}`, farbe: FARBE52[i] }));
  return linien({
    titel: 'Torsionsspannung über dem Torsionsmoment für vier Wellen', h: 440,
    x: { max: 200, schritt: 50, zeichen: 'M_t', einheit: 'N·m', teil: 5 }, y: { max: 80, schritt: 20, zeichen: 'τ_t', einheit: 'N/mm²', teil: 4 },
    kurven: loes ? [...k, { pts: [[0, p.tz], [p.M, p.tz]], farbe: C.R, strich: true }] : k,
    punkte: loes ? [{ x: p.M, y: tau(p.M, dw), ablesen: 'x', farbe: C.R }, { x: p.M, y: tau(p.M, p.d), ablesen: 'y', farbe: C.INK }] : [],
  });
};
const F52: Task = task<P52>({
  id: 'f52', karte: 'torsion', stufe: 2, familie: 'bild', title: 'Kennlinien: Welche Welle reicht gerade?', src: 'eigene Aufgabe, W_p nach Tabellenbuch S. 46',
  gen: erst<P52>({ d: 25, M: 150, tz: 40 }, () => pick([{ d: 25, M: 100, tz: 50 }, { d: 20, M: 100, tz: 25 }, { d: 25, M: 150, tz: 60 }, { d: 30, M: 150, tz: 20 }, { d: 30, M: 150, tz: 55 }, { d: 30, M: 150, tz: 35 }])),
  draw: (p) => bild52(p, false),
  text: (p) => `Das Diagramm zeigt die Torsionsspannung für vier Vollwellen (Durchmesser d in mm). Deine Welle muss ${m(`M_t = ${p.M} N·m`)} übertragen. Erlaubt ist τ_t zul = ${p.tz} N/mm² (Wert der Aufgabe). a) Lies ab: Welche Spannung hätte die Welle mit ${l(`d = ${p.d} mm`)}? b) Welcher Durchmesser ist der kleinste, der reicht? c) Rechne genau: Welches Torsionsmoment darf diese Welle höchstens übertragen?`,
  asks: (p) => {
    const i = D52.findIndex((d) => tau(p.M, d) <= p.tz);
    return [
      { k: 'a) τ_t abgelesen', unit: 'N/mm²', v: tau(p.M, p.d), tol: 0.06, d: 0 },
      { kind: 'choice', k: 'b) kleinste Welle', opts: D52.map((d) => `d = ${d} mm`), a: i, why: D52.map((_, j) => (j === i ? undefined : j < i ? `Dort liegt die Kennlinie bei ${p.M} N·m über ${p.tz} N/mm². Die Spannung ist zu gross.` : 'Diese Welle hält, aber eine dünnere reicht auch schon.')) },
      { k: 'c) M_t zul', unit: 'N·m', v: (p.tz * wp(D52[i])) / 1000, d: 0 },
    ];
  },
  fehler: (p) => {
    const d = D52.find((x) => tau(p.M, x) <= p.tz)!, M = (p.tz * wp(d)) / 1000;
    return [
      { ask: 2, v: M / 2, msg: 'Du hast W = π · d³ : 32 genommen. Das gilt für Biegung. Bei Torsion ist es W_p = π · d³ : 16.' },
      { ask: 2, v: M * 1000, msg: 'Das sind N·mm. Für N·m noch durch 1000 teilen.' },
    ];
  },
  tipps: (p) => [`Geh bei ${p.M} N·m senkrecht nach oben. Dort triffst du die Kennlinien, zuerst die der dicken Wellen.`, `Zieh bei ${p.tz} N/mm² eine waagrechte Linie. Alle Wellen darunter halten.`, 'M_t zul = τ_t zul · W_p mit W_p = π · d³ : 16. Resultat in N·mm, dann : 1000.'],
  loesung: (p) => {
    const d = D52.find((x) => tau(p.M, x) <= p.tz)!;
    return [
      `${FOZ}${eq('τ_t = ' + m('M_t') + ' : W_p')}, ${eq('W_p = π · ' + l('d') + '³ : 16')}, ${eq(m('M_t zul') + ' = τ_t zul · W_p')}`,
      `a) Bei ${p.M} N·m auf der Linie d = ${p.d} mm: etwa <b>${fmt(tau(p.M, p.d), 0)} N/mm²</b>.`,
      `b) Bei ${p.M} N·m: ${D52.map((x) => `d = ${x} mm → ${fmt(tau(p.M, x), 0)}`).join(', ')} N/mm². Die erste Welle unter ${p.tz} N/mm² ist <b>d = ${d} mm</b>.`,
      `c) ${eq(`W_p = π · (${d} mm)³ : 16 = ${fmt(wp(d), 0)} mm³`)}, ${eq(m('M_t zul') + ` = ${p.tz} N/mm² · ${fmt(wp(d), 0)} mm³ = ${fmt(p.tz * wp(d), 0)} N·mm = <b>${fmt((p.tz * wp(d)) / 1000, 0)} N·m</b>`)}`,
      'Die Kennlinien sind Geraden durch null: doppeltes M_t, doppelte Spannung. Der Durchmesser wirkt viel stärker, weil er mit d³ rechnet.',
    ];
  },
  loesungsbild: (p) => bild52(p, true),
});

// ---------- f53: Messreihe Kragarm, Ausreisser finden, Dicke zurückrechnen ----------
const BAR53 = [{ b: 30, h: 8, l: 200, dF: 50 }, { b: 40, h: 10, l: 250, dF: 80 }, { b: 20, h: 10, l: 300, dF: 40 }, { b: 50, h: 6, l: 150, dF: 60 }];
type P53 = { i: number; z: number; k: number };
export const w53 = (p: P53) => {
  const s = BAR53[p.i], Wx = (s.b * s.h * s.h) / 6, F = [1, 2, 3, 4, 5].map((n) => n * s.dF);
  const sg = F.map((x, j) => Math.round(((x * s.l) / Wx) * (j === p.z ? p.k : 1)));
  const Wm = (F[4] * s.l) / sg[4];
  return { ...s, F, sg, Wm, soll: (F[p.z] * s.l) / Wm, hm: Math.sqrt((6 * Wm) / s.b) };
};
const F53: Task = task<P53>({
  id: 'f53', karte: 'biegung', stufe: 3, familie: 'umgekehrt', title: 'Messreihe am Kragarm: Wie dick ist der Flachstahl?', src: 'eigene Aufgabe, W nach Tabellenbuch S. 46',
  gen: erst<P53>({ i: 0, z: 2, k: 1.3 }, () => ({ i: pick([0, 1, 2, 3]), z: pick([1, 2, 3]), k: pick([0.7, 1.3]) })),
  text: (p) => {
    const w = w53(p);
    return `Ein Flachstahl ist links flach eingespannt. ${l(`l = ${w.l} mm`)} neben der Einspannung hängst du Gewichte an. Ein Messstreifen an der Einspannung zeigt die Biegespannung.${tab(['F in N', 'σ_b in N/mm²'], w.F.map((x, i) => [String(x), String(w.sg[i])]))}Der Stahl ist ${l(`b = ${w.b} mm`)} breit. Die Dicke h (in Kraftrichtung) hat niemand notiert. Zeichne zuerst die fünf Punkte in ein Diagramm (F nach rechts, σ_b nach oben). a) Welcher Messwert ist falsch? b) Welche Biegespannung wäre dort richtig? c) Widerstandsmoment W aus der letzten Zeile? d) Wie dick ist der Flachstahl?`;
  },
  asks: (p) => {
    const w = w53(p);
    return [
      { kind: 'choice', k: 'a) falsch bei', opts: w.F.map((x) => `F = ${x} N`), a: p.z, why: w.F.map((x, i) => (i === p.z ? undefined : `Dort ist σ_b : F = ${w.sg[i]} : ${x} = ${fmt(w.sg[i] / x, 3)}. Das passt zu den meisten anderen Zeilen.`)) },
      { k: 'b) σ_b richtig', unit: 'N/mm²', v: w.soll, tol: 0.03, d: 0 },
      { k: 'c) W', unit: 'mm³', v: w.Wm, d: 0 },
      { k: 'd) h', unit: 'mm', v: w.hm, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w53(p);
    return [
      { ask: 1, v: w.sg[p.z], msg: 'Das ist der falsche Messwert. Nimm σ_b : F aus einer guten Zeile und rechne damit.' },
      { ask: 2, v: w.Wm / 1000, msg: 'M_b in N·mm einsetzen, dann kommt W in mm³ heraus.' },
      { ask: 2, v: w.F[4] / w.sg[4], msg: 'Zuerst das Biegemoment rechnen: M_b = F · l.' },
      { ask: 3, v: (6 * w.Wm) / w.b, msg: 'Das ist h². Zieh noch die Wurzel.' },
      { ask: 3, v: Math.sqrt(w.Wm / w.b), msg: 'Bei W = b · h² : 6 fehlt die 6: h = √(6 · W : b).' },
      { ask: 3, v: (6 * w.Wm) / (w.b * w.b), msg: 'b und h sind vertauscht. h liegt in Kraftrichtung und steht im Quadrat.' },
    ];
  },
  tipps: () => ['Doppelte Kraft, doppelte Spannung: Die Punkte liegen auf einer Geraden durch null. Einer liegt daneben.', 'W = M_b : σ_b mit M_b = F · l (Kraft am Kragarm).', 'W = b · h² : 6 nach h umstellen.'],
  loesung: (p) => {
    const w = w53(p), M = w.F[4] * w.l;
    return [
      `${FOZ}${eq('W = ' + m('M_b') + ' : σ_b')}, ${eq(m('M_b') + ' = ' + f('F') + ' · ' + l('l'))}, ${eq(l('h') + ' = √(6 · W : ' + l('b') + ')')}`,
      `a) σ_b : F ist in vier Zeilen etwa ${fmt(w.sg[4] / w.F[4], 3)}. Bei F = ${w.F[p.z]} N sind es ${fmt(w.sg[p.z] / w.F[p.z], 3)}. Falsch ist <b>F = ${w.F[p.z]} N</b>.`,
      `b) ${eq(`σ_b = ${w.F[p.z]} N · ${fmt(w.sg[4] / w.F[4], 3)} 1/mm² = <b>${fmt(w.soll, 0)} N/mm²</b>`)}`,
      `c) ${eq(m('M_b') + ` = ${w.F[4]} N · ${w.l} mm = ${fmt(M)} N·mm`)}, ${eq(`W = ${fmt(M)} N·mm : ${w.sg[4]} N/mm² = <b>${fmt(w.Wm, 0)} mm³</b>`)}`,
      `d) ${eq(`h² = 6 · ${fmt(w.Wm, 0)} mm³ : ${w.b} mm = ${fmt((6 * w.Wm) / w.b, 1)} mm²`)}, ${eq(`h = <b>${fmt(w.hm, 1)} mm</b>`)}`,
      'Alle Zeilen geben das gleiche W. W hängt nur vom Querschnitt ab, nicht von der Kraft.',
    ];
  },
  loesungsbild: (p) => {
    const w = w53(p), ym = w.sg[4] <= 160 ? 200 : 240;
    return linien({
      titel: 'Biegespannung über der Kraft', h: 400,
      x: { max: w.F[4], schritt: w.dF, zeichen: 'F', einheit: 'N' }, y: { max: ym, schritt: 40, zeichen: 'σ_b', einheit: 'N/mm²' },
      kurven: [{ pts: [[0, 0], [w.F[4], w.sg[4]]] }],
      punkte: w.F.map((x, i) => ({ x, y: w.sg[i], ...(i === p.z ? { t: '*falsch', lage: (p.k > 1 ? 'ol' : 'ur') as 'ol' | 'ur', farbe: C.R } : {}) })),
    });
  },
});

// ---------- f54: T-Schlüssel, nur Text: Torsion im Schaft, Biegung im Quergriff ----------
/** [Stahl, R_e bis 16 mm, R_e über 16 bis 40 mm] TB S. 139; τ_tF = 0,7 · R_e, σ_bF = 1,2 · R_e nach TB S. 42 */
const STAHL54: [string, number, number, number[]][] = [['S355JR', 355, 345, [12, 14]], ['S275JR', 275, 265, [14, 16]], ['S235JR', 235, 225, [14, 16]]];
type P54 = { w: number; d: number; L: number; F: number; o: number[][] };
export const w54 = (p: P54) => {
  const [stahl, Re, Re2] = STAHL54[p.w], Wp = wp(p.d), Mt = p.F * p.L, Mb = (p.F * p.L) / 2, tz = (0.7 * Re) / NU, bz = (1.2 * Re) / NU;
  return { stahl, Re, Re2, Wp, Mt, Mb, t: Mt / Wp, tz, sb: Mb / (Wp / 2), bz, Fz: (tz * Wp) / p.L };
};
const F54: Task = task<P54>({
  id: 'f54', karte: 'torsion', stufe: 3, familie: 'kette', title: 'T-Schlüssel: Schaft oder Quergriff?', src: 'eigene Aufgabe, Werte nach Tabellenbuch S. 42 und 139',
  gen: erst<P54>({ w: 0, d: 12, L: 300, F: 120, o: ord(3) }, () => { const w = pick([0, 1, 2]); return { w, d: pick(STAHL54[w][3]), L: pick([300, 350, 400]), F: pick([80, 100, 120]), o: ord(3) }; }),
  text: (p) => `Mach zuerst eine Skizze von der Seite und von oben. Ein T-Schlüssel hat einen senkrechten Schaft. Oben ist in der Mitte ein waagrechter Quergriff angeschweisst. Schaft und Quergriff sind aus Rundstahl ${l(`d = ${p.d} mm`)}, Werkstoff ${STAHL54[p.w][0]}. Die Schraube unten sitzt fest. An jedem Ende des Quergriffs zieht eine Hand waagrecht und rechtwinklig zum Griff, jede mit ${f(`F = ${p.F} N`)}. Die Hände ziehen in entgegengesetzter Richtung. Von Hand zu Hand sind es ${l(`L = ${p.L} mm`)}. Die Last ist ruhend, die Schweissnaht wird nicht gerechnet, ν = 1,5. a) R_e (Tabellenbuch, Unlegierte Baustähle)? b) Welche Torsionsspannung hat der Schaft? c) Welche Torsionsspannung ist erlaubt? Wie du τ_tF aus R_e rechnest, steht im Tabellenbuch (Statische Festigkeitswerte). d) Welche Kraft darf jede Hand höchstens aufbringen, damit der Schaft hält? e) Rechne auch die Biegung in der Mitte des Quergriffs nach. Welches Teil fliesst zuerst, wenn du immer stärker ziehst?`,
  asks: (p) => {
    const w = w54(p);
    return [
      { k: 'a) R_e', unit: 'N/mm²', v: w.Re, exakt: true, d: 0 },
      { k: 'b) τ_t Schaft', unit: 'N/mm²', v: w.t, d: 1 },
      { k: 'c) τ_t zul', unit: 'N/mm²', v: w.tz, d: 1 },
      { k: 'd) F je Hand', unit: 'N', v: w.Fz, d: 0 },
      W('e) fliesst zuerst', p.o[0], 'der Schaft', [
        ['der Quergriff', `Beide haben ${fmt(w.t, 1)} N/mm². Bei Biegung beginnt das Fliessen aber erst bei 1,2 · R_e, bei Torsion schon bei 0,7 · R_e.`],
        ['beide zugleich', 'Die Spannungen sind zwar gleich gross. Bei Torsion beginnt das Fliessen aber viel früher als bei Biegung.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w54(p);
    return [
      { ask: 0, v: w.Re2, msg: 'Das ist die Spalte für dickere Teile. Der Rundstahl hat höchstens 16 mm.' },
      { ask: 1, v: 2 * w.t, msg: 'Du hast W = π · d³ : 32 genommen. Bei Torsion gilt W_p = π · d³ : 16.' },
      { ask: 1, v: w.t / 2, msg: 'Das ist nur eine Hand. Beide Hände drehen in die gleiche Richtung: M_t = 2 · F · L : 2 = F · L.' },
      { ask: 2, v: w.Re / NU, msg: 'Bei Torsion ist die Grenzspannung nicht R_e, sondern τ_tF = 0,7 · R_e.' },
      { ask: 2, v: 0.7 * w.Re, msg: 'Das ist die Torsionsfliessgrenze τ_tF. Noch durch ν teilen.' },
      { ask: 2, v: (0.6 * w.Re) / NU, msg: '0,6 · R_e gilt für Scherung. Such die Zeile Torsion.' },
      { ask: 3, v: 2 * w.Fz, msg: 'Zwei Hände drehen: M_t = F · L, nicht F · L : 2.' },
    ];
  },
  tipps: () => ['Von oben siehst du ein Kräftepaar. Jede Hand hat den Hebelarm L : 2.', 'M_t = F · L, τ_t = M_t : W_p mit W_p = π · d³ : 16.', 'Quergriff: Jede Hälfte ist ein Kragarm mit M_b = F · L : 2 und W = π · d³ : 32. Vergleiche mit σ_bF = 1,2 · R_e.'],
  loesung: (p) => {
    const w = w54(p);
    return [
      `${FOZ}${eq(m('M_t') + ' = ' + f('F') + ' · ' + l('L'))}, ${eq('τ_t = ' + m('M_t') + ' : W_p')}, ${eq('τ_t zul = 0,7 · R_e : ν')}`,
      `a) Tabellenbuch, ${w.stahl}, bis 16 mm: <b>R_e = ${w.Re} N/mm²</b>`,
      `b) ${eq(m('M_t') + ` = ${p.F} N · ${p.L} mm = ${fmt(w.Mt)} N·mm`)}, ${eq(`W_p = π · (${p.d} mm)³ : 16 = ${fmt(w.Wp, 1)} mm³`)}, ${eq(`τ_t = ${fmt(w.Mt)} N·mm : ${fmt(w.Wp, 1)} mm³ = <b>${fmt(w.t, 1)} N/mm²</b>`)}`,
      `c) ${eq(`τ_tF = 0,7 · ${w.Re} N/mm² = ${fmt(0.7 * w.Re, 1)} N/mm²`)}, ${eq(`τ_t zul = ${fmt(0.7 * w.Re, 1)} N/mm² : 1,5 = <b>${fmt(w.tz, 1)} N/mm²</b>`)}. Der Schaft hält.`,
      `d) ${eq(f('F') + ` = τ_t zul · W_p : L = ${fmt(w.tz, 1)} N/mm² · ${fmt(w.Wp, 1)} mm³ : ${p.L} mm = <b>${fmt(w.Fz, 0)} N</b>`)}`,
      `e) Quergriff: ${eq(m('M_b') + ` = ${p.F} N · ${p.L / 2} mm = ${fmt(w.Mb)} N·mm`)}, ${eq(`W = π · (${p.d} mm)³ : 32 = ${fmt(w.Wp / 2, 1)} mm³`)}, ${eq(`σ_b = ${fmt(w.sb, 1)} N/mm²`)}. Die Zahl ist gleich wie bei b), aber σ_bF = 1,2 · R_e ist viel grösser als τ_tF = 0,7 · R_e. Zuerst fliesst <b>der Schaft</b>.`,
      'Halbes Moment und halbes Widerstandsmoment geben die gleiche Spannung. Entscheidend ist dann, was der Werkstoff bei dieser Beanspruchung aushält.',
    ];
  },
  loesungsbild: (p) => { const w = w54(p); return tSchluessel({ F: `F = ${p.F} N`, L: `L = ${p.L} mm`, d: `⌀${p.d}`, tau: `Schaft: τ_t = ${fmt(w.t, 1)} N/mm², τ_tF = ${fmt(0.7 * w.Re, 1)} N/mm²`, sigma: `Quergriff: σ_b = ${fmt(w.sb, 1)} N/mm², σ_bF = ${fmt(1.2 * w.Re, 0)} N/mm²` }); },
});

export const ABWECHSLUNG: Task[] = sauber([F51, F52, F53, F54]);
