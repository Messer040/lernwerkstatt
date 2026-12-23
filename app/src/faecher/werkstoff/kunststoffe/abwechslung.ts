// Abwechslung Runde 2 (22.12.2026): Auswahl nach Tabelle, Zugversuch selbst zeichnen, Schwebeprobe in drei Bädern, dicker statt fester.
// Basis: Tabellenbuch Metall S. 194 (Schwebeprobe), 196 (Beständigkeit, Gebrauchstemperatur, Dichte), 197 (Streckspannung, Streckdehnung), 139 (S235).
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { blatt, C, el, LB, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { linien } from '../../mathe/diagramme/bilder';
import { ord, sauber, W } from '../../maschinen/hilfe';

const FOZ = 'Formel ohne Zahlen: ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/** Bäder mit steigender Dichte, Proben oben oder unten. Eigenes Motiv. */
function baeder(o: { bad: number[]; proben: { n: string; rho: number }[] }) {
  const s = blatt(300, 'Schwebeprobe in drei Bädern');
  o.bad.forEach((b, i) => {
    const x = 30 + i * 200;
    s.append(el('path', { d: `M${x + 2},80 V214 Q${x + 2},226 ${x + 14},226 H${x + 166} Q${x + 178},226 ${x + 178},214 V80 Z`, fill: '#cfe5f7' }));
    s.append(el('path', { d: `M${x},50 V214 Q${x},228 ${x + 14},228 H${x + 166} Q${x + 180},228 ${x + 180},214 V50`, fill: 'none', stroke: C.INK, 'stroke-width': 3 }));
    line(s, x + 2, 80, x + 178, 80, { stroke: C.L, 'stroke-width': 1.6 });
    o.proben.forEach((p, k) => {
      const px = x + 8 + k * 42, oben = p.rho < b, y = oben ? 80 - (1 - p.rho / b) * 28 : 196; // Tauchtiefe = ρ_Teil : ρ_Bad
      s.append(el('rect', { x: px, y, width: 38, height: 28, rx: 3, fill: oben ? '#fff4c4' : '#f0b54a', stroke: C.INK, 'stroke-width': 1.5 }));
      txt(s, px + 19, y + 20, p.n, { 'font-size': 18, 'text-anchor': 'middle' });
    });
    txt(s, x + 90, 258, `Bad ${i + 1}`, { 'font-size': 20, 'text-anchor': 'middle' });
    txt(s, x + 90, 284, `ρ = ${b.toFixed(2).replace('.', ',')} g/cm³`, { 'font-size': 20, 'text-anchor': 'middle', fill: C.L });
  });
  return s;
}
/** Zwei Rechteckquerschnitte im gleichen Massstab. Eigenes Motiv. */
function zweiQuer(o: { b: number; h1: number; n1: string; h2: number; n2: string }) {
  const k = 170 / Math.max(o.b, o.h2), y0 = 230, s = blatt(290, 'Zwei Querschnitte im gleichen Massstab');
  [[90, o.h1, o.n1], [380, o.h2, o.n2]].forEach(([x, h, n], i) => {
    const X = x as number, H = (h as number) * k, B = o.b * k;
    s.append(el('rect', { x: X, y: y0 - H, width: B, height: H, fill: '#fff' }), el('rect', { x: X, y: y0 - H, width: B, height: H, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit }));
    massV(s, y0 - H, y0, X + B + 26, '', X + B);
    txt(s, X + B + 36, y0 - H / 2 + 7, fmt(h as number, 1), { 'font-size': 20, fill: i ? C.R : C.L });
    massH(s, X, X + B, 254, '', y0); txt(s, X + B / 2, 280, String(o.b), { 'font-size': 20, fill: C.L, 'text-anchor': 'middle' });
    txt(s, X, 36, n as string, { 'font-size': 20, 'font-weight': 600 });
  });
  return s;
}

// ---------- ks52: Auswahl nach Tabelle ----------
/** Auszug TB S. 196–197: Gebrauchstemperatur, Benzin, Laugen, klebbar, Streckspannung (kleinster Wert), ρ (kleinster Wert) */
export const AUSW: [string, string, string, string, string, number, string][] = [
  ['PC', '−100 … 115', 'ja', 'nein', 'gut', 65, '1,20'],
  ['POM', '−50 … 110', 'ja', 'ja', 'kaum', 65, '1,41'],
  ['PP', '0 … 110', 'nein', 'ja', 'kaum', 30, '0,90'],
  ['ABS', '−30 … 80', 'ja', '–', 'gut', 37, '1,02'],
];
export const FALL52 = [
  { t: 'Die Abdeckung über einem Motor wird bis 95 °C warm. Benzin und Öl spritzen darauf. Sie wird eingeklebt.', x: 0, why: ['', 'POM hält Temperatur und Benzin aus, lässt sich aber kaum kleben.', 'PP ist gegen Benzin nicht beständig und lässt sich kaum kleben.', 'ABS geht nur bis 80 °C.'] },
  { t: 'Der Mitnehmer in einer Teilewaschanlage läuft bei 60 °C in Waschlauge. Manchmal kommt Benzin dazu. Er wird eingeklippst.', x: 1, why: ['PC ist gegen Laugen nicht beständig.', '', 'PP hält die Waschlauge aus, aber kein Benzin.', 'Für ABS nennt die Tabelle keine Beständigkeit gegen Laugen. POM ist dort sicher beständig.'] },
  { t: 'Der Schwimmer in einem Waschlaugentank muss oben schwimmen (Lauge etwa wie Wasser). Er wird bis 90 °C warm. Benzin kommt nie dazu.', x: 2, why: ['PC ist gegen Laugen nicht beständig und geht unter (ρ über 1).', 'POM geht unter (ρ über 1). Der Schwimmer muss leichter sein als die Lauge.', '', 'ABS geht nur bis 80 °C und geht unter (ρ über 1).'] },
];
type P52 = { v: number; b: number; h: number; o: number[][] };
export const w52 = (p: P52) => { const a = AUSW[FALL52[p.v].x]; return { n: a[0], sS: a[5], S: p.b * p.h, F: (a[5] * p.b * p.h) / 3 }; };
const KS52: Task = task<P52>({
  id: 'ks52', karte: 'wahl', stufe: 2, familie: 'kette', title: 'Kunststoff mit der Tabelle auswählen', src: 'eigene Aufgabe, Auszug nach Tabellenbuch S. 196–197',
  gen: erst<P52>({ v: 0, b: 12, h: 3, o: ord(4) }, () => ({ v: pick([0, 1, 2]), b: pick([8, 10, 12, 15]), h: pick([2, 3, 4]), o: ord(4) })),
  text: (p) => `${FALL52[p.v].t}${tab(['', ...AUSW.map((a) => a[0])], [['ab °C', ...AUSW.map((a) => a[1].split(' … ')[0])], ['bis °C', ...AUSW.map((a) => a[1].split(' … ')[1])], ['Benzin', ...AUSW.map((a) => a[2])], ['Laugen', ...AUSW.map((a) => a[3])], ['kleben', ...AUSW.map((a) => a[4])], ['ρ', ...AUSW.map((a) => a[6])]])}«ja» heisst beständig, «nein» heisst nicht beständig, «–» heisst keine Angabe. ρ ist der kleinste Wert in g/cm³. a) Welcher Kunststoff passt? b) Welche Streckspannung hat er (Tabellenbuch, Tabelle Thermoplaste)? Steht dort ein Bereich, nimm den kleineren Wert. c) Eine Lasche am Teil ist ${l(`${p.b} mm`)} breit und ${l(`${p.h} mm`)} dick und wird auf Zug belastet. Welche Kraft ist bei 3-facher Sicherheit gegen die Streckspannung erlaubt? Rechne bei Raumtemperatur.`,
  asks: (p) => {
    const F = FALL52[p.v], w = w52(p);
    return [
      W('a) Kunststoff', p.o[0], w.n, AUSW.map((a, i) => [a[0], F.why[i]] as [string, string]).filter((_, i) => i !== F.x)),
      { k: 'b) Streckspannung', unit: 'N/mm²', v: w.sS, exakt: true, d: 0 },
      { k: 'c) F_zul', unit: 'N', v: w.F, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w52(p);
    return [
      { ask: 1, v: ({ PC: 80, POM: 35, PP: 8 } as Record<string, number>)[w.n], msg: 'Das ist die Streckdehnung in %. Gefragt ist die Streckspannung in N/mm².' },
      { ask: 2, v: w.F * 3, msg: 'Die 3-fache Sicherheit fehlt.' },
      { ask: 2, v: w.F * 9, msg: 'Durch die Sicherheit teilen, nicht mal nehmen.' },
    ];
  },
  tipps: () => ['Streiche Zeile für Zeile, was eine Bedingung nicht erfüllt.', 'Prüf zuerst die Temperatur, dann den Stoff, dann die Verarbeitung oder die Dichte.', 'F_zul = Streckspannung : 3 · Querschnitt.'],
  loesung: (p) => {
    const F = FALL52[p.v], w = w52(p);
    return [
      `${FOZ}${eq(f('F_zul') + ' = σ_S : ν · S')}`,
      `a) Ausschliessen: ${F.why.filter(Boolean).join(' ')} Es bleibt <b>${w.n}</b>.`,
      `b) Tabellenbuch, ${w.n}: <b>${w.sS} N/mm²</b>${w.n === 'POM' ? ' (Bereich 65 … 70)' : ''}`,
      `c) ${eq(`S = ${p.b} mm · ${p.h} mm = ${w.S} mm²`)}, ${eq(`F_zul = ${w.sS} N/mm² : 3 · ${w.S} mm² = <b>${fmt(w.F, 0)} N</b>`)}`,
      'Warm ist jeder Thermoplast weicher. Für ein Teil, das heiss wird, müsste man noch vorsichtiger rechnen.',
    ];
  },
});

// ---------- ks53: Zugversuch an einem Kunststoffstreifen ----------
/** [Name, Streckspannung, Streckdehnung] TB S. 197 */
export const ZUGK: [string, number, number][] = [['ABS', 37, 4], ['PP', 30, 8], ['PET', 90, 15], ['PS', 50, 3]];
const VERH: [number, number][] = [[0.2, 0.36], [0.4, 0.66], [0.7, 0.91], [1, 1], [1.3, 0.94], [1.7, 0.86]];
export const w53 = (v: number) => {
  const [n, s, e] = ZUGK[v], z = VERH.map(([x, y]) => ({ F: Math.round((s * y * 40) / 10) * 10, dL: Math.round(e * x * 0.5 * 100) / 100 }));
  const F = Math.max(...z.map((q) => q.F)), dL = z.find((q) => q.F === F)!.dL;
  return { n, z, F, dL, sS: F / 40, eS: (dL / 50) * 100 };
};
const KS53: Task = task<{ v: number; o: number[][] }>({
  id: 'ks53', karte: 'kennwerte', stufe: 2, familie: 'umgekehrt', title: 'Zugversuch: Welcher Kunststoff ist es?', src: 'eigene Messreihe, Vergleich mit Tabellenbuch S. 197',
  gen: erst({ v: 1, o: ord(4) }, () => ({ v: pick([0, 1, 2]), o: ord(4) })),
  text: (p) => {
    const w = w53(p.v);
    return `Ein Streifen aus unbekanntem Kunststoff ist ${l('10 mm')} breit und ${l('4 mm')} dick. Die Messlänge ist ${l('L_0 = 50 mm')}. Du ziehst langsam und schreibst mit:${tab(['F in N', 'ΔL in mm'], [['0', '0'], ...w.z.map((q) => [String(q.F), fmt(q.dL, 2)])])}Rechne σ und ε für jede Zeile und zeichne die Kurve (ε in % nach rechts, σ nach oben). a) Wie gross ist die Streckspannung? Das ist der höchste Punkt der Kurve. b) Wie gross ist die Streckdehnung an dieser Stelle? c) Vergleiche mit dem Tabellenbuch (Thermoplaste, Streckspannung und Streckdehnung). Welcher Kunststoff ist es?`;
  },
  asks: (p) => {
    const w = w53(p.v);
    return [
      { k: 'a) Streckspannung', unit: 'N/mm²', v: w.sS, d: 1 },
      { k: 'b) Streckdehnung', unit: '%', v: w.eS, d: 1 },
      W('c) Kunststoff', p.o[0], w.n, ZUGK.filter((z) => z[0] !== w.n).map((z) => [z[0], `${z[0]} hat Streckspannung ${z[1]} N/mm² bei ${z[2]} % Streckdehnung. Das passt nicht zur Kurve.`] as [string, string])),
    ];
  },
  fehler: (p) => {
    const w = w53(p.v);
    return [
      { ask: 0, v: w.z[5].F / 40, msg: 'Das ist die letzte Zeile. Die Streckspannung liegt beim höchsten Punkt.' },
      { ask: 0, v: w.F / 14, msg: 'Der Querschnitt ist Breite mal Dicke: 10 mm · 4 mm = 40 mm².' },
      { ask: 1, v: (w.z[5].dL / 50) * 100, msg: 'Das ist die letzte Zeile. Nimm die Zeile mit der grössten Kraft.' },
      { ask: 1, v: w.dL, msg: 'Das ist ΔL in mm. Teile noch durch L_0, mal 100 %.' },
    ];
  },
  tipps: () => ['σ = F : S_0 mit S_0 = 10 mm · 4 mm.', 'ε = ΔL : L_0 · 100 %.', 'Beide Werte müssen zur Tabelle passen, nicht nur die Spannung.'],
  loesung: (p) => {
    const w = w53(p.v);
    return [
      `${FOZ}${eq('σ = ' + f('F') + ' : S_0')}, ${eq('ε = ' + l('ΔL') + ' : ' + l('L_0') + ' · 100 %')}`,
      `${eq('S_0 = 10 mm · 4 mm = 40 mm²')}${tab(['ε in %', 'σ in N/mm²'], w.z.map((q) => [fmt((q.dL / 50) * 100, 1), fmt(q.F / 40, 1)]))}`,
      `a) ${eq(`σ_S = ${w.F} N : 40 mm² = <b>${fmt(w.sS, 1)} N/mm²</b>`)}`,
      `b) ${eq(`ε_S = ${fmt(w.dL, 2)} mm : 50 mm · 100 % = <b>${fmt(w.eS, 1)} %</b>`)}`,
      `c) Im Tabellenbuch passt <b>${w.n}</b>: ${ZUGK[p.v][1]} N/mm² bei ${ZUGK[p.v][2]} %.`,
      'Anders als bei Baustahl gibt es keinen waagrechten Fliessbereich. Die Kurve ist von Anfang an gebogen.',
    ];
  },
  loesungsbild: (p) => {
    const w = w53(p.v), xm = [8, 15, 30][p.v], ym = [50, 50, 100][p.v];
    return linien({
      titel: 'Spannungs-Dehnungs-Kurve des Kunststoffs', h: 420,
      x: { max: xm, schritt: [2, 3, 5][p.v], zeichen: 'ε', einheit: '%' }, y: { max: ym, schritt: ym / 5, zeichen: 'σ', einheit: 'N/mm²' },
      kurven: [{ pts: [[0, 0], ...w.z.map((q) => [(q.dL / 50) * 100, q.F / 40] as [number, number])], farbe: C.R }],
      punkte: w.z.map((q) => ({ x: (q.dL / 50) * 100, y: q.F / 40, farbe: C.R, ...(q.F === w.F ? { t: '*Streckpunkt', lage: 'o' as const } : {}) })),
    });
  },
});

// ---------- ks54: Schwebeprobe in drei Bädern ----------
/** ρ nach TB S. 194 */
export const SCHW: Record<string, number> = { PP: 0.91, ABS: 1.05, PS: 1.05, PMMA: 1.18, PC: 1.2, 'PVC-U': 1.38, POM: 1.42, PTFE: 2.2 };
export const REIHE54 = [
  { bad: [1.0, 1.12, 1.3], pr: ['PP', 'PC', 'POM', 'ABS'], z: 1, V: 24 },
  { bad: [1.0, 1.12, 1.3], pr: ['POM', 'PS', 'PP', 'PC'], z: 3, V: 35 },
  { bad: [1.0, 1.12, 1.3], pr: ['PC', 'PTFE', 'ABS', 'PP'], z: 0, V: 18 },
];
const KS54: Task = task<{ v: number; o: number[][] }>({
  id: 'ks54', karte: 'sorten', stufe: 2, familie: 'kette', title: 'Vier Schnipsel, drei Bäder', src: 'eigene Messreihe, Dichten nach Tabellenbuch S. 194',
  gen: erst({ v: 0, o: ord(4) }, () => ({ v: pick([0, 1, 2]), o: ord(4) })),
  text: (p) => {
    const r = REIHE54[p.v];
    return `Vier Kunststoffe sind durcheinander: ${[...r.pr].sort().join(', ')}. Du legst von jedem einen Schnipsel in drei Bäder mit verschiedener Dichte (Wasser und zwei Salzlösungen). Oben in der Tabelle steht die Dichte der Bäder in g/cm³.${tab(['', ...r.bad.map((b, i) => `Bad ${i + 1}<br>${b.toFixed(2).replace('.', ',')}`)], r.pr.map((x, i) => [`P${i + 1}`, ...r.bad.map((b) => (SCHW[x] < b ? 'schwimmt' : 'sinkt'))]))}a) Welche Dichte hat PC (Tabellenbuch, Unterscheidungsmerkmale der Kunststoffe)? b) Welcher Schnipsel ist PC? c) Der PC-Schnipsel hat ${r.V} cm³. Welche Masse hat er? d) PP schwimmt im Wasser (ρ = 1,00 g/cm³). Wie viele Prozent von seinem Volumen sind unter Wasser?`;
  },
  asks: (p) => {
    const r = REIHE54[p.v];
    return [
      { k: 'a) ρ von PC', unit: 'g/cm³', v: SCHW.PC, exakt: true, d: 2 },
      { kind: 'choice', k: 'b) PC ist', opts: r.pr.map((_, i) => `P${i + 1}`), a: r.z, why: r.pr.map((x, i) => (i === r.z ? undefined : SCHW[x] < 1 ? 'Dieser Schnipsel schwimmt schon im Wasser. Seine Dichte ist kleiner als 1.' : SCHW[x] < 1.12 ? 'Dieser Schnipsel schwimmt schon im zweiten Bad. Seine Dichte ist kleiner als 1,12.' : 'Dieser Schnipsel sinkt in allen Bädern. Seine Dichte ist grösser als 1,30.')) },
      { k: 'c) Masse', unit: 'g', v: SCHW.PC * r.V, d: 1 },
      { k: 'd) unter Wasser', unit: '%', v: 91, d: 0 },
    ];
  },
  fehler: (p) => {
    const r = REIHE54[p.v];
    return [
      { ask: 2, v: r.V / SCHW.PC, msg: 'm = ρ · V. Du hast geteilt.' },
      { ask: 3, v: 9, msg: 'So viel schaut oben heraus. Gefragt ist der Teil unter Wasser.' },
      { ask: 3, v: 100 / 0.91, msg: 'Mehr als 100 % geht nicht. Teile die Dichte von PP durch die Dichte von Wasser.' },
    ];
  },
  tipps: () => ['Schwimmt = Dichte kleiner als das Bad. Sinkt = Dichte grösser als das Bad.', 'PC liegt zwischen zwei Bädern. Such den Schnipsel, der im einen sinkt und im anderen schwimmt.', 'Beim Schwimmen ist das verdrängte Wasser gleich schwer wie das Teil: Anteil = ρ_PP : ρ_Wasser.'],
  loesung: (p) => {
    const r = REIHE54[p.v];
    return [
      `${FOZ}${eq('m = ρ · V')}, ${eq('Anteil unter Wasser = ρ_Teil : ρ_Wasser')}`,
      'a) Tabellenbuch, PC: <b>ρ = 1,20 g/cm³</b>',
      `b) PC sinkt bei 1,12 und schwimmt bei 1,30 g/cm³. Das macht nur <b>P${r.z + 1}</b>.`,
      tab(['Schnipsel', 'Kunststoff', 'ρ in g/cm³'], r.pr.map((x, i) => [`P${i + 1}`, x, SCHW[x].toFixed(2).replace('.', ',')])),
      `c) ${eq(`m = 1,20 g/cm³ · ${r.V} cm³ = <b>${fmt(SCHW.PC * r.V, 1)} g</b>`)}`,
      `d) ${eq('0,91 g/cm³ : 1,00 g/cm³ · 100 % = <b>91 %</b>')}`,
      'So trennt man beim Recycling gemahlene Kunststoffe: Was schwimmt, wird oben abgezogen.',
    ];
  },
  loesungsbild: (p) => { const r = REIHE54[p.v]; return baeder({ bad: r.bad, proben: r.pr.map((x, i) => ({ n: `P${i + 1}`, rho: SCHW[x] })) }); },
});

// ---------- ks55: Halter dicker statt fester, nur Text ----------
/** [Name, Streckspannung TB S. 197, Dichte TB S. 194; PA 66: Mitte von 1,12 … 1,14 nach TB S. 196] */
export const ERSATZ: [string, number, number][] = [['PA 66', 55, 1.13], ['PC', 65, 1.2], ['PP', 30, 0.91]];
type P55 = { i: number; b: number; h: number; L: number };
export const w55 = (p: P55) => { const [n, sS, rho] = ERSATZ[p.i], h2 = (p.h * 235) / sS, V1 = (p.b * p.h * p.L) / 1000, V2 = (p.b * h2 * p.L) / 1000; return { n, sS, rho, F: 235 * p.b * p.h, h2, m1: V1 * 7.85, m2: V2 * rho }; };
const KS55: Task = task<P55>({
  id: 'ks55', karte: 'kennwerte', stufe: 3, familie: 'umgekehrt', title: 'Zuglasche: Kunststoff statt Stahl, gleich stark', src: 'eigene Aufgabe, Werte nach Tabellenbuch S. 139, 194, 196, 197',
  gen: erst<P55>({ i: 0, b: 20, h: 3, L: 150 }, () => ({ i: pick([0, 1, 2]), b: pick([15, 20, 25, 30]), h: pick([2, 2.5, 3]), L: pick([100, 120, 150, 200]) })),
  text: (p) => `Mach zuerst eine Skizze: Zeichne die zwei Querschnitte nebeneinander im gleichen Massstab. Eine flache Zuglasche aus S235 (R_e = 235 N/mm², ρ = 7,85 kg/dm³) ist ${l(`${p.b} mm`)} breit, ${l(`${fmt(p.h, 1)} mm`)} dick und ${l(`${p.L} mm`)} lang. Du willst sie aus ${ERSATZ[p.i][0]} bauen. Breite und Länge bleiben gleich. Die neue Lasche soll bei der gleichen Kraft an ihre Streckspannung kommen wie die alte an R_e. Schlag im Tabellenbuch bei den Thermoplasten nach. a) Streckspannung von ${ERSATZ[p.i][0]}? b) Bei welcher Kraft beginnt die Stahllasche zu fliessen? c) Wie dick muss die Kunststofflasche sein? d) Welche Masse hat sie? Nimm ρ = ${fmt(ERSATZ[p.i][2], 2)} g/cm³. e) Wie viele Prozent der Stahlmasse sind das?`,
  asks: (p) => {
    const w = w55(p);
    return [
      { k: 'a) Streckspannung', unit: 'N/mm²', v: w.sS, exakt: true, d: 0 },
      { k: 'b) F', unit: 'kN', v: w.F / 1000, d: 2 },
      { k: 'c) Dicke', unit: 'mm', v: w.h2, d: 1 },
      { k: 'd) Masse', unit: 'g', v: w.m2, d: 1 },
      { k: 'e) Anteil', unit: '%', v: (w.m2 / w.m1) * 100, tol: 0.02, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w55(p);
    return [
      { ask: 1, v: w.F, msg: 'Das sind N. Gefragt sind kN.' },
      { ask: 2, v: (p.h * w.sS) / 235, msg: 'Der schwächere Werkstoff muss dicker werden, nicht dünner.' },
      { ask: 3, v: w.m2 / (w.h2 / p.h), msg: 'Du hast mit der alten Dicke gerechnet. Nimm die Dicke aus c).' },
      { ask: 4, v: 100 - (w.m2 / w.m1) * 100, msg: 'Das ist die Ersparnis. Gefragt ist, wie viel von der Stahlmasse bleibt.' },
    ];
  },
  tipps: () => ['F = R_e · b · h für den Stahl.', 'Die gleiche Kraft beim Kunststoff: h = F : (Streckspannung · b).', 'm = ρ · V. mm³ : 1000 = cm³.'],
  loesung: (p) => {
    const w = w55(p);
    return [
      `${FOZ}${eq(f('F') + ' = R_e · ' + l('b · h'))}, ${eq(l('h_neu') + ' = ' + f('F') + ' : (σ_S · ' + l('b') + ')')}, ${eq('m = ρ · V')}`,
      `a) Tabellenbuch, ${w.n}: <b>${w.sS} N/mm²</b>`,
      `b) ${eq(`F = 235 N/mm² · ${p.b} mm · ${fmt(p.h, 1)} mm = ${fmt(w.F)} N = <b>${fmt(w.F / 1000, 2)} kN</b>`)}`,
      `c) ${eq(`h = ${fmt(w.F)} N : (${w.sS} N/mm² · ${p.b} mm) = <b>${fmt(w.h2, 1)} mm</b>`)}`,
      `d) ${eq(`V = ${p.b} mm · ${fmt(w.h2, 2)} mm · ${p.L} mm = ${fmt((p.b * w.h2 * p.L) / 1000, 1)} cm³`)}, ${eq(`m = ${fmt(w.rho, 2)} g/cm³ · ${fmt((p.b * w.h2 * p.L) / 1000, 1)} cm³ = <b>${fmt(w.m2, 1)} g</b>`)}`,
      `e) Stahl: ${eq(`m = 7,85 g/cm³ · ${fmt((p.b * p.h * p.L) / 1000, 2)} cm³ = ${fmt(w.m1, 1)} g`)}, ${eq(`${fmt(w.m2, 1)} g : ${fmt(w.m1, 1)} g · 100 % = <b>${fmt((w.m2 / w.m1) * 100, 0)} %</b>`)}`,
      'Leichter, aber viel dicker. Und Kunststoff kriecht unter Dauerlast. In der Praxis braucht es darum noch mehr Sicherheit.',
    ];
  },
  loesungsbild: (p) => { const w = w55(p); return zweiQuer({ b: p.b, h1: p.h, n1: 'S235', h2: w.h2, n2: w.n }); },
});

// ---------- ks56: drei Kunststoffgruppen selbst zeichnen, nur Text ----------
const KS56: Task = task<{ o: number[][] }>({
  id: 'ks56', karte: 'gruppen', stufe: 1, familie: 'begruenden', title: 'Selber zeichnen: drei Kunststoffgruppen', src: 'eigene Aufgabe',
  gen: erst({ o: ord(3, 3, 3, 3) }, () => ({ o: ord(3, 3, 3, 3) })),
  text: () => 'Zeichne drei Kästchen nebeneinander. Links: lange Fäden, die nicht verbunden sind. Mitte: Fäden mit wenigen Verbindungen. Rechts: Fäden mit sehr vielen Verbindungen, ein enges Netz. Schreib unter jedes Kästchen die Kunststoffgruppe. Beantworte dann die Fragen. a) Wie heisst die Gruppe links? b) Aus welchem Kästchen machst du einen O-Ring? c) Aus welchem Kästchen kann man gemahlene Abfälle wieder einschmelzen? d) Was passiert mit dem Kästchen rechts, wenn man es stark erhitzt?',
  asks: (p) => [
    W('a) links', p.o[0], 'Thermoplaste', [['Duroplaste', 'Duroplaste haben das enge Netz mit sehr vielen Verbindungen.'], ['Elastomere', 'Elastomere haben wenige Verbindungen zwischen den Fäden.']]),
    W('b) O-Ring', p.o[1], 'aus dem mittleren', [['aus dem linken', 'Ohne Verbindungen gleiten die Fäden auseinander. Der Ring würde nicht sicher zurückfedern.'], ['aus dem rechten', 'Das enge Netz ist hart und steif. Ein O-Ring muss sich verformen und zurückfedern.']]),
    W('c) einschmelzen', p.o[2], 'aus dem linken', [['aus dem mittleren', 'Die Verbindungen halten die Fäden fest. Das Material schmilzt nicht.'], ['aus dem rechten', 'Das enge Netz hält die Fäden fest. Das Material schmilzt nicht.']]),
    W('d) stark erhitzen', p.o[3], 'es zersetzt sich', [['es schmilzt', 'Zum Schmelzen müssten die Fäden frei gleiten. Das enge Netz verhindert das.'], ['es wird elastisch', 'Das enge Netz lässt auch warm kaum Bewegung zu.']]),
  ],
  tipps: () => ['Verbindungen halten die Fäden zusammen, auch in der Wärme.', 'Keine Verbindung: schmelzbar. Wenige: gummielastisch. Viele: hart.', 'Ein O-Ring muss sich zusammendrücken lassen und zurückfedern.'],
  loesung: () => [
    'Links Thermoplaste, Mitte Elastomere, rechts Duroplaste.',
    'a) Fäden ohne Verbindung: <b>Thermoplaste</b>.',
    'b) Wenige Verbindungen machen gummielastisch: <b>aus dem mittleren</b> (Elastomere).',
    'c) Nur Fäden ohne Verbindung können in der Wärme gleiten: <b>aus dem linken</b> (Thermoplaste).',
    'd) Das enge Netz kann nicht schmelzen: <b>es zersetzt sich</b>.',
    'Merke: Je mehr Verbindungen, desto härter und desto weniger schmelzbar.',
  ],
  loesungsbild: () => gruppen(),
});
/** Drei Molekülbilder: Fäden, weites Netz, enges Netz. Eigenes Motiv. */
function gruppen() {
  const s = blatt(270, 'Aufbau der drei Kunststoffgruppen');
  const faden = (x: number, y: number) => s.append(el('path', { d: `M${x + 8},${y} c26,-16 42,16 66,0 s44,-14 66,0 s18,4 24,0`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 3 }));
  [['Thermoplaste', 0], ['Elastomere', 5], ['Duroplaste', 24]].forEach(([n, q], i) => {
    const x = 24 + i * 204;
    s.append(el('rect', { x, y: 24, width: 180, height: 170, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    for (let k = 0; k < 5; k++) faden(x, 48 + k * 30);
    const pkt = q === 5 ? [[34, 0], [120, 0], [76, 1], [142, 2], [44, 3]] : q === 24 ? [0, 1, 2, 3].flatMap((k) => [20, 48, 76, 104, 132, 160].map((dx) => [dx, k])) : [];
    for (const [dx, k] of pkt) { line(s, x + dx, 48 + k * 30, x + dx, 78 + k * 30, { stroke: C.R, 'stroke-width': 2.5 }); }
    txt(s, x + 90, 226, n as string, { 'font-size': 20, 'font-weight': 600, 'text-anchor': 'middle' });
    txt(s, x + 90, 252, ['keine Verbindung', 'wenige', 'sehr viele'][i], { 'font-size': 18, 'text-anchor': 'middle', fill: C.R });
  });
  return s;
}

export const ABWECHSLUNG: Task[] = sauber([KS52, KS53, KS54, KS55, KS56]);
