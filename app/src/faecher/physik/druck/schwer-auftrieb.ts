// Paket S6 (22.12.2026): je eine schwierige Aufgabe (rot) zu Schweredruck und Auftrieb.
// Aufgabenlogik nach Arbeitsbuch Physik 2018, S. 62–63 (2.9.2) und S. 64–65 (2.9.3), eigene Situationen und Werte.
// Dichten nach Tabellenbuch Metall (Stoffwerte): Wasser 1,00 · Maschinenöl 0,91 · Heizöl EL 0,83 · Spiritus 0,81 ·
// Gusseisen 7,25 · Aluminium 2,7 kg/dm³. Gerechnet wird mit g = 9,81 m/s² (das Arbeitsbuch rundet oft auf 10).
// Bildreferenzen im Bildkatalog: K0580 (Behälterwand im Schnitt), K0532 (Körper am Kraftmesser in Luft und im Wasser).
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C, LB, blatt, el, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { sauber } from '../../maschinen/hilfe';

const AP = 'nach Arbeitsbuch Physik ', g = 9.81;
const RHO_W = 1000, RHO_OEL = 910;
const u = (x: number, e: string, d?: number) => `${fmt(x, d)} ${e}`;
const FS = 21;
const OEL = '#f0cf7c', WASSER = '#c4e0f5';
type S = SVGSVGElement;

// ---------- Rechnen (auch vom Buchtest benutzt, dort mit g = 10 N/kg) ----------
/** Überdruck in Pa unter mehreren Flüssigkeitsschichten: [ρ in kg/m³, Höhe in m] */
export const schichtdruck = (s: [number, number][], gg = g) => s.reduce((x, [rho, h]) => x + gg * rho * h, 0);
/** Volumen in m³ aus der Auftriebskraft in N und der Dichte der Flüssigkeit in kg/m³ */
export const volumenAusAuftrieb = (FA: number, rho: number, gg = g) => FA / (gg * rho);
/** Dichte der Flüssigkeit in kg/m³ aus der Auftriebskraft in N und dem Volumen in m³ */
export const dichteAusAuftrieb = (FA: number, V: number, gg = g) => FA / (gg * V);

// ---------- dr41 Schweredruck ----------
interface P41 { h1: number; h2: number; a: number; D: number; pamb: number; Fz: number }
const flaeche = (D: number) => (Math.PI * (D / 1000) ** 2) / 4; // m²
const r41 = (p: P41) => {
  const pB = schichtdruck([[RHO_OEL, p.h1], [RHO_W, p.h2]]), A = flaeche(p.D);
  const pM = pB - g * RHO_W * p.a, pz = (p.Fz * 1000) / A, pw = g * RHO_W * (p.h2 - p.a);
  return { pG: g * RHO_OEL * p.h1, pB, pabs: pB + p.pamb * 100, A, pM, F: pM * A, pz, pw, h1z: (pz - pw) / (g * RHO_OEL) };
};

/** Tank im Schnitt: Öl auf Wasser, runder Deckel in der Seitenwand. loes = rechts der Druckverlauf statt der Werte. */
function oeltank(p: P41, loes = false): S {
  const s = blatt(390, loes ? 'Tank mit Öl auf Wasser und Druckverlauf' : 'Tank mit Öl auf Wasser und Deckel in der Seitenwand');
  const T = (x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
  const x1 = 100, x2 = 350, w = 14, yo = 56, yB = 350, k = (yB - yo) / (p.h1 + p.h2);
  const yG = yB - k * p.h2, yM = yB - k * p.a, r = (k * p.D) / 2000;
  s.append(el('rect', { x: x1, y: yo, width: x2 - x1, height: yG - yo, fill: OEL }));
  s.append(el('rect', { x: x1, y: yG, width: x2 - x1 + w, height: yB - yG, fill: WASSER }));
  const teil = (d: string, fill: string) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
  // Wand links mit Boden, Wand rechts mit Öffnung für den Deckel
  teil(`M${x1 - w},30 L${x1},30 L${x1},${yB} L${x2},${yB} L${x2},${yM + r} L${x2 + w},${yM + r} L${x2 + w},${yB + w} L${x1 - w},${yB + w} Z`, ref(s, 'hat'));
  teil(`M${x2},30 L${x2 + w},30 L${x2 + w},${yM - r} L${x2},${yM - r} Z`, ref(s, 'hat'));
  s.append(el('rect', { x: x2 + w, y: yM - r - 9, width: 10, height: 2 * r + 18, fill: C.STAHL, stroke: C.INK, 'stroke-width': LB.breit }));
  // Flüssigkeitsspiegel und Trennfläche
  line(s, x1, yo, x2, yo, { stroke: C.INK, 'stroke-width': LB.breit });
  line(s, x1, yG, x2, yG, { stroke: C.INK, 'stroke-width': LB.breit });
  s.append(el('path', { d: `M300,${yo - 1} l-9,-15 l18,0 Z`, fill: '#fff', stroke: C.INK, 'stroke-width': LB.schmal }));
  T(126, yo + 34, 'Maschinenöl'); T(110, yB - 12, 'Wasser');
  mittellinie(s, x2 - 14, yM, x2 + w + 34, yM);
  kraft(s, x2 - 96, yM, x2 + w - 1, yM); T(x2 - 106, yM + 7, 'F', { fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  // Masse links
  const xm = 56, D2 = { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
  for (const y of [yo, yG, yB]) line(s, x1 - w - 2, y, xm - 6, y);
  const mass = (x: number, a: number, b: number, t: string) => {
    line(s, x, a, x, b, D2);
    const my = (a + b) / 2;
    T(x - 8, my, t, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600, transform: `rotate(-90 ${x - 8} ${my})` });
  };
  mass(xm, yo, yG, 'h_1'); mass(xm, yG, yB, 'h_2');
  if (!loes) {
    line(s, x2 + w + 34, yM, 446, yM); line(s, x2 + w + 2, yB, 446, yB);
    mass(440, yM, yB, 'a');
    line(s, x2 + w + 10, yM - r, 398, yG - 34); line(s, 398, yG - 34, 410, yG - 34);
    T(414, yG - 27, 'Deckel ⌀D');
    const W: [string, string][] = [[`h_1 = ${u(p.h1, 'm')}`, C.L], [`h_2 = ${u(p.h2, 'm')}`, C.L], [`a = ${u(p.a, 'm')}`, C.L], [`D = ${u(p.D, 'mm')}`, C.L], [`p_amb = ${p.pamb} hPa`, C.V]];
    W.forEach(([t, c], i) => T(432, 52 + i * 29, t, { fill: c, 'font-weight': 600 }));
  } else {
    // Druckverlauf: waagrecht p_e, senkrecht die Tiefe
    const q = r41(p), x0 = 420, kx = 100 / q.pB, x = (pa: number) => x0 + kx * pa;
    s.append(el('path', { d: `M${x0},${yo} L${x(q.pG)},${yG} L${x(q.pB)},${yB} L${x0},${yB} Z`, fill: '#fde7d3', stroke: C.V, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    for (const [y, pa] of [[yG, q.pG], [yM, q.pM]] as const) line(s, x0, y, x(pa), y, { stroke: C.V });
    line(s, x0, yo - 14, x0, yB + 6);
    T(x0 + 4, 34, 'Überdruck p_e', { fill: C.V, 'font-weight': 600 });
    T(x(q.pG) + 8, yG - 4, u(q.pG / 1e5, 'bar', 3), { fill: C.V });
    T(x(q.pM) + 8, yM + 9, u(q.pM / 1e5, 'bar', 3), { fill: C.V, 'font-weight': 600 });
    T(x(q.pB) + 8, yB + 8, u(q.pB / 1e5, 'bar', 3), { fill: C.V });
  }
  return s;
}

const DR41 = task({
  id: 'dr41', karte: 'schwere', stufe: 3, familie: 'kette', knobel: true, title: 'Öltank mit Wasser am Boden', src: AP + '62/10 und 63/11 (Art)',
  gen: erst<P41>({ h1: 2.4, h2: 0.8, a: 0.5, D: 400, pamb: 980, Fz: 4 }, () => {
    const q = { h1: pick([1.8, 2, 2.2, 2.6, 2.8]), h2: pick([0.8, 0.9, 1]), a: pick([0.4, 0.5]), D: pick([300, 400, 500]), pamb: pick([950, 960, 970, 980]), Fz: 0 };
    // zulässige Kraft: rund 20 bis 40 % über der vorhandenen, auf 0,1 kN
    q.Fz = Math.round((r41(q).F / 1000) * pick([1.2, 1.3, 1.4]) * 10) / 10;
    return q;
  }),
  draw: (p) => oeltank(p),
  text: (p) => `In einem oben offenen Öltank hat sich unten Wasser abgesetzt. Darüber liegt Maschinenöl. In der Seitenwand sitzt ein runder Deckel. Seine Mitte liegt um ${l('a')} über dem Boden, der ganze Deckel liegt im Wasser. Die Masse und der Luftdruck stehen im Bild (Maschinenöl ρ = 0,91 kg/dm³, Wasser ρ = 1,00 kg/dm³, g = 9,81 m/s²). Berechne:<br>`
    + `a) den Überdruck p_e am Boden,<br>b) den absoluten Druck p_abs am Boden,<br>c) die Kraft F, mit der es den Deckel nach aussen drückt,<br>`
    + `d) Der Deckel hält höchstens ${f(u(p.Fz, 'kN'))} aus. Das Wasser bleibt gleich hoch. Wie hoch darf dann die Ölschicht h_1 höchstens sein?<br>`
    + 'Hinweis zu c): Bei einer runden Fläche in einer senkrechten Wand zählt der Druck in der Mitte.',
  asks: (p) => { const q = r41(p); return [
    { k: 'a) p_e', unit: 'bar', v: q.pB / 1e5, d: 3 },
    { k: 'b) p_abs', unit: 'bar', v: q.pabs / 1e5, d: 3, tol: 0.006 },
    { k: 'c) F', unit: 'kN', v: q.F / 1000 },
    { k: 'd) h_1', unit: 'm', v: q.h1z, tol: 0.02 },
  ]; },
  fehler: (p) => { const q = r41(p), H = p.h1 + p.h2, pz = q.pz; return [
    { ask: 0, v: q.pB, msg: 'Das sind Pa (N/m²). 1 bar = 100 000 Pa.' },
    { ask: 0, v: (g * RHO_W * H) / 1e5, msg: 'Du hast alles als Wasser gerechnet. Die obere Schicht ist Öl mit 910 kg/m³.' },
    { ask: 0, v: (g * RHO_OEL * H) / 1e5, msg: 'Du hast alles als Öl gerechnet. Unten liegt Wasser mit 1000 kg/m³.' },
    { ask: 0, v: q.pG / 1e5, msg: 'Das ist erst der Druck unter dem Öl. Der Druck der Wasserschicht kommt dazu.' },
    { ask: 0, v: (g * RHO_W * p.h2) / 1e5, msg: 'Das ist nur die Wasserschicht. Das Öl drückt von oben mit.' },
    { ask: 0, v: q.pabs / 1e5, msg: 'Das ist schon der absolute Druck. Für den Überdruck zählt der Luftdruck nicht.' },
    { ask: 1, v: q.pB / 1e5, msg: 'Das ist der Überdruck. Absolut heisst: Luftdruck dazu. p_abs = p_e + p_amb.' },
    { ask: 1, v: (p.pamb * 100 - q.pB) / 1e5, msg: 'Der Luftdruck drückt auch auf die Oberfläche. Er kommt dazu: p_abs = p_e + p_amb.' },
    { ask: 1, v: q.pB / 1e5 + p.pamb / 100, msg: 'hPa falsch umgerechnet: 1000 hPa = 1 bar.' },
    { ask: 1, v: q.pB / 1e5 + p.pamb, msg: 'Du hast bar und hPa zusammengezählt. 1000 hPa = 1 bar.' },
    { ask: 2, v: ((q.pM + p.pamb * 100) * q.A) / 1000, msg: 'Du hast mit dem absoluten Druck gerechnet. Der Luftdruck drückt auch von aussen auf den Deckel. Darum zählt nur der Überdruck.' },
    { ask: 2, v: (q.pB * q.A) / 1000, msg: 'Das ist der Druck am Boden. Der Deckel sitzt höher: Ziehe die Wasserhöhe a ab.' },
    { ask: 2, v: (q.pG * q.A) / 1000, msg: 'Über der Deckelmitte steht nicht nur Öl. Dazu kommt Wasser mit der Höhe h_2 − a.' },
    { ask: 2, v: q.F, msg: 'Das sind N. 1 kN = 1000 N.' },
    { ask: 2, v: (4 * q.F) / 1000, msg: 'Du hast D statt D : 2 als Radius genommen. A = π · D² : 4.' },
    { ask: 3, v: pz / (g * RHO_OEL), msg: 'Das Wasser über der Deckelmitte fehlt. Ziehe zuerst g · ρ · (h_2 − a) vom Druck ab.' },
    { ask: 3, v: (pz - g * RHO_W * p.h2) / (g * RHO_OEL), msg: 'Über der Deckelmitte steht nicht das ganze Wasser, nur h_2 − a.' },
    { ask: 3, v: (pz - q.pw) / (g * RHO_W), msg: 'Die gesuchte Schicht ist Öl. Teile durch g · 910 kg/m³.' },
    { ask: 3, v: q.h1z + p.h2, msg: 'Das ist die Höhe bis zum Boden. Gefragt ist nur die Ölschicht h_1.' },
    { ask: 3, v: (p.h1 * p.Fz * 1000) / q.F, msg: 'Kraft und Ölhöhe wachsen nicht im gleichen Verhältnis. Ein Teil des Drucks kommt vom Wasser und bleibt gleich.' },
  ]; },
  tipps: () => [
    'Jede Schicht gibt ihren eigenen Druck: p_e = g · ρ · h. Die Drücke der Schichten zusammenzählen. Rechne mit kg/m³ und m.',
    'Absolut: p_abs = p_e + p_amb. Am Deckel drückt der Luftdruck innen und aussen, er hebt sich auf. Es zählt nur p_e.',
    'In der Deckelmitte: p_M = p_e(Boden) − g · ρ_W · a, dann F = p_M · A. Für d) rückwärts: p_M = F : A, Wasseranteil g · ρ_W · (h_2 − a) abziehen, durch g · ρ_Öl teilen.',
  ],
  loesung: (p) => { const q = r41(p); return [
    `Formeln: ${eq(`${v('p_e')} = g · ρ_Öl · ${l('h_1')} + g · ρ_W · ${l('h_2')}`)} &nbsp; ${eq(`${v('p_abs')} = ${v('p_e')} + ${v('p_amb')}`)} &nbsp; ${eq(`${f('F')} = ${v('p_M')} · A`)}`,
    `Öl: ${eq(`9,81 m/s² · 910 kg/m³ · ${u(p.h1, 'm')} = ${u(q.pG, 'Pa', 0)}`)} &nbsp; Wasser: ${eq(`9,81 m/s² · 1000 kg/m³ · ${u(p.h2, 'm')} = ${u(q.pB - q.pG, 'Pa', 0)}`)}`,
    `a) ${eq(`${v('p_e')} = ${fmt(q.pG, 0)} Pa + ${fmt(q.pB - q.pG, 0)} Pa = ${u(q.pB, 'Pa', 0)} = ${v(u(q.pB / 1e5, 'bar', 3))}`)}`,
    `b) ${eq(`${v('p_amb')} = ${p.pamb} hPa = ${u(p.pamb / 1000, 'bar')}`)} &nbsp; ${eq(`${v('p_abs')} = ${fmt(q.pB / 1e5, 3)} bar + ${u(p.pamb / 1000, 'bar')} = ${v(u(q.pabs / 1e5, 'bar', 3))}`)}`,
    `Druck in der Deckelmitte, um a höher als der Boden: ${eq(`${v('p_M')} = ${u(q.pB, 'Pa', 0)} − 9,81 m/s² · 1000 kg/m³ · ${u(p.a, 'm')} = ${v(u(q.pM, 'Pa', 0))}`)}`,
    `c) ${eq(`A = π · (${u(p.D / 1000, 'm')})² : 4 = ${u(q.A, 'm²', 4)}`)} &nbsp; ${eq(`${f('F')} = ${u(q.pM, 'N/m²', 0)} · ${u(q.A, 'm²', 4)} = ${u(q.F, 'N', 0)} = ${f(u(q.F / 1000, 'kN'))}`)}`,
    `Der Luftdruck wirkt innen und aussen am Deckel. Darum rechnet man hier mit dem Überdruck.`,
    `d) Rückwärts: ${eq(`${v('p_M')} = ${f('F')} : A = ${fmt(p.Fz * 1000)} N : ${u(q.A, 'm²', 4)} = ${u(q.pz, 'Pa', 0)}`)}`,
    `Anteil Wasser über der Mitte: ${eq(`g · ρ_W · (${l('h_2')} − ${l('a')}) = 9,81 m/s² · 1000 kg/m³ · ${u(p.h2 - p.a, 'm')} = ${u(q.pw, 'Pa', 0)}`)}`,
    eq(`${l('h_1')} = (${fmt(q.pz, 0)} Pa − ${fmt(q.pw, 0)} Pa) : (9,81 m/s² · 910 kg/m³) = ${l(u(q.h1z, 'm'))}`),
    `Kontrolle: Der Deckel darf mehr aushalten als bei c), also darf das Öl höher stehen als ${u(p.h1, 'm')}.`,
  ]; },
  loesungsbild: (p) => oeltank(p, true),
});

// ---------- dr42 Auftrieb ----------
interface P42 { m: 0 | 1; F1: number; F2: number; F3: number; fl: number }
const WERK = [{ n: 'Gusseisen', aus: 'Lagerbock aus Gusseisen', rho: 7250, t: '7,25' }, { n: 'Aluminium', aus: 'Lagerbock aus Aluminium', rho: 2700, t: '2,7' }] as const;
const FL = [{ n: 'Maschinenöl', t: '0,91', rho: 910 }, { n: 'Heizöl EL', t: '0,83', rho: 830 }, { n: 'Spiritus', t: '0,81', rho: 810 }] as const;
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Anzeigen der Waage aus Werkstoffvolumen VM und Hohlraum VH in cm³, gerundet auf 0,01 N wie an der Waage. */
const anzeigen = (m: 0 | 1, VM: number, VH: number, fl: number): P42 => {
  const FG = g * WERK[m].rho * VM * 1e-6, V = (VM + VH) * 1e-6;
  return { m, F1: r2(FG), F2: r2(FG - g * RHO_W * V), F3: r2(FG - g * FL[fl].rho * V), fl };
};
const r42 = (p: P42) => {
  const FA = p.F1 - p.F2, V = volumenAusAuftrieb(FA, RHO_W), VM = p.F1 / (g * WERK[p.m].rho), FA3 = p.F1 - p.F3;
  return { FA, V, VM, VH: V - VM, FA3, rho: dichteAusAuftrieb(FA3, V), m: p.F1 / g };
};
const cm3 = (x: number) => x * 1e6;

/** Lösungsbild: Teil mit Hohlraum an der Waage, links in Luft, rechts im Wasser, dazu die Kräfte im Verhältnis. */
function waage(p: P42): S {
  const q = r42(p), s = blatt(390, 'Gussteil an der Waage in Luft und im Wasser, daneben die Kräfte');
  const T = (x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
  const M = { 'text-anchor': 'middle' }, FT = { fill: C.F, 'font-weight': 600 };
  s.append(el('rect', { x: 14, y: 12, width: 396, height: 14, fill: ref(s, 'hat'), stroke: 'none' }));
  line(s, 14, 26, 410, 26, { 'stroke-width': LB.breit });
  // Becken rechts
  const bx1 = 220, bx2 = 400, yw = 196, yB = 330;
  s.append(el('rect', { x: bx1, y: yw, width: bx2 - bx1, height: yB - yw, fill: WASSER }));
  s.append(el('path', { d: `M${bx1 - 10},176 L${bx1},176 L${bx1},${yB} L${bx2},${yB} L${bx2},176 L${bx2 + 10},176 L${bx2 + 10},${yB + 10} L${bx1 - 10},${yB + 10} Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit }));
  line(s, bx1, yw, bx2, yw, { stroke: C.INK, 'stroke-width': LB.breit });
  const teil = (cx: number, F: number, t: string) => {
    line(s, cx, 26, cx, 60, { 'stroke-width': LB.breit });
    s.append(el('rect', { x: cx - 62, y: 58, width: 124, height: 40, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    T(cx, 86, u(F, 'N', 2), { ...M, ...FT });
    line(s, cx, 98, cx, 214, { 'stroke-width': LB.breit });
    // Lagerbock im Schnitt mit geschlossenem Hohlraum
    s.append(el('path', { d: `M${cx - 28},214 L${cx + 28},214 L${cx + 28},266 L${cx + 58},266 L${cx + 58},296 L${cx - 58},296 L${cx - 58},266 L${cx - 28},266 Z`, fill: '#e3e8ee', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
    s.append(el('path', { d: `M${cx - 28},214 L${cx + 28},214 L${cx + 28},266 L${cx + 58},266 L${cx + 58},296 L${cx - 58},296 L${cx - 58},266 L${cx - 28},266 Z`, fill: ref(s, 'hat'), stroke: 'none' }));
    s.append(el('path', { d: `M${cx - 14},262 q-4,-20 12,-24 q18,-2 18,14 q2,20 -12,22 q-14,2 -18,-12 Z`, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    T(cx, 370, t, M);
  };
  teil(128, p.F1, 'in Luft'); teil(310, p.F2, 'im Wasser');
  // Hinweislinie zum Hohlraum
  line(s, 130, 250, 66, 196); s.append(el('circle', { cx: 130, cy: 250, r: 3, fill: C.INK }));
  T(14, 188, 'Hohlraum');
  // Kräftebild
  const y0 = 56, L = 280, y1 = y0 + L, LA = (L * q.FA) / p.F1;
  T(530, 34, 'Kräfte im Wasser', { ...M, fill: C.GRAU });
  kraft(s, 508, y0, 508, y1); T(496, y0 + L / 2, 'F_G', { ...FT, 'text-anchor': 'end' });
  kraft(s, 538, y1, 538, y1 - LA); T(552, y1 - LA / 2 + 8, 'F_A', FT);
  kraft(s, 538, y1 - LA, 538, y0); T(552, y0 + (L - LA) / 2, 'F_2', FT);
  return s;
}

const DR42 = task({
  id: 'dr42', karte: 'schwere', stufe: 3, familie: 'kette', knobel: true, title: 'Hohlraum im Gussteil finden (ohne Bild)', src: AP + '65/9 und 65/10 (Art)',
  gen: erst<P42>(anzeigen(0, 1050, 150, 0), () => {
    const VM = pick([800, 900, 1000, 1200, 1400]);
    return anzeigen(pick([0, 1] as const), VM, Math.round(VM * pick([0.12, 0.15, 0.18, 0.2])), pick([0, 1, 2]));
  }),
  text: (p) => `Ohne Bild: Skizziere zuerst das Teil an der Waage mit allen Kräften. Ein ${WERK[p.m].aus} (ρ = ${WERK[p.m].t} kg/dm³) hat vielleicht innen einen geschlossenen Hohlraum. Man prüft ihn mit einer hängenden Waage. In Luft zeigt sie ${f('F_1 = ' + u(p.F1, 'N', 2))}, ganz in Wasser getaucht ${f('F_2 = ' + u(p.F2, 'N', 2))} (Wasser ρ = 1,00 kg/dm³, g = 9,81 m/s², Auftrieb in der Luft weglassen). Berechne:<br>`
    + 'a) die Auftriebskraft F_A im Wasser,<br>b) das äussere Volumen V des Teils,<br>c) das Volumen V_H des Hohlraums,<br>'
    + `d) Danach hängt das gleiche Teil ganz in einer unbekannten Flüssigkeit. Die Waage zeigt ${f('F_3 = ' + u(p.F3, 'N', 2))}. Welche Dichte ρ hat die Flüssigkeit?`,
  asks: (p) => { const q = r42(p); return [
    { k: 'a) F_A', unit: 'N', v: q.FA },
    { k: 'b) V', unit: 'cm³', v: cm3(q.V) },
    { k: 'c) V_H', unit: 'cm³', v: cm3(q.VH), tol: 0.04 },
    { k: 'd) ρ', unit: 'kg/dm³', v: q.rho / 1000, tol: 0.02 },
  ]; },
  fehler: (p) => { const q = r42(p), rk = WERK[p.m].rho; return [
    { ask: 0, v: p.F2, msg: 'Das zeigt die Waage im Wasser. Der Auftrieb ist der Unterschied zu F_1.' },
    { ask: 0, v: p.F1 + p.F2, msg: 'Der Auftrieb entlastet die Waage. F_A = F_1 − F_2.' },
    { ask: 1, v: cm3(q.FA / (g * rk)), msg: `Du hast die Dichte von ${WERK[p.m].n} genommen. Für den Auftrieb zählt die Dichte der Flüssigkeit, hier Wasser.` },
    { ask: 1, v: cm3(q.V) / 1000, msg: 'Das sind dm³. 1 dm³ = 1000 cm³.' },
    { ask: 1, v: cm3(q.V) * g, msg: 'Du hast g vergessen: V = F_A : (g · ρ).' },
    { ask: 1, v: cm3(q.VM), msg: `Das ist nur das Volumen von ${WERK[p.m].n}. Der Hohlraum verdrängt auch Wasser. Nimm F_A.` },
    { ask: 2, v: cm3(q.VM), msg: `Das ist das Volumen von ${WERK[p.m].n}. Der Hohlraum ist der Rest: V_H = V − V_M.` },
    { ask: 2, v: cm3(q.V + q.VM), msg: 'Abziehen, nicht zusammenzählen: V_H = V − V_M.' },
    { ask: 2, v: cm3(q.V - p.F2 / (g * rk)), msg: 'Für die Masse zählt die Anzeige in Luft: m = F_1 : g. Im Wasser hilft der Auftrieb mit.' },
    { ask: 2, v: cm3(q.VH) / 1000, msg: 'Das sind dm³. 1 dm³ = 1000 cm³.' },
    { ask: 3, v: q.rho, msg: 'Das sind kg/m³. 1000 kg/m³ = 1 kg/dm³.' },
    { ask: 3, v: p.F3 / (g * q.V) / 1000, msg: 'F_3 ist die Anzeige der Waage. Zuerst den neuen Auftrieb: F_1 − F_3.' },
    { ask: 3, v: q.FA3 / (g * q.VM) / 1000, msg: 'Es zählt das äussere Volumen V mit dem Hohlraum. Auch der Hohlraum verdrängt Flüssigkeit.' },
    { ask: 3, v: q.FA / q.FA3, msg: 'Umgekehrt: Weniger Auftrieb als im Wasser heisst kleinere Dichte als Wasser.' },
    { ask: 3, v: (q.rho * g) / 1000, msg: 'Du hast g vergessen: ρ = F_A : (g · V).' },
  ]; },
  tipps: () => [
    'Im Wasser gilt am Teil: F_G = F_2 + F_A. In Luft zeigt die Waage F_G. Der Unterschied der Anzeigen ist der Auftrieb.',
    'Aus F_A = g · ρ · V bekommst du das äussere Volumen (Dichte von Wasser). Aus m = F_1 : g bekommst du das Volumen des Werkstoffs: V_M = m : ρ_M.',
    'V_H = V − V_M. Für d) rückwärts: F_A3 = F_1 − F_3, dann ρ = F_A3 : (g · V). V ist gleich wie bei b).',
  ],
  loesung: (p) => { const q = r42(p), w = WERK[p.m], fl = FL[p.fl], V = q.V * 1000, VM = q.VM * 1000; return [
    `Formel: ${eq(`${f('F_A')} = g · ρ · V`)} &nbsp; Am Teil im Wasser: ${eq(`${f('F_G')} = ${f('F_2')} + ${f('F_A')}`)}. In Luft: ${eq(`${f('F_G')} = ${f('F_1')}`)}.`,
    `a) ${eq(`${f('F_A')} = ${f('F_1')} − ${f('F_2')} = ${u(p.F1, 'N', 2)} − ${u(p.F2, 'N', 2)} = ${f(u(q.FA, 'N', 2))}`)}`,
    `b) ${eq(`V = ${f('F_A')} : (g · ρ_W) = ${u(q.FA, 'N', 2)} : (9,81 m/s² · 1,00 kg/dm³) = ${u(V, 'dm³', 3)} = ${u(cm3(q.V), 'cm³', 0)}`)}`,
    `Masse aus der Anzeige in Luft: ${eq(`m = ${f('F_1')} : g = ${u(p.F1, 'N', 2)} : 9,81 m/s² = ${u(q.m, 'kg', 3)}`)}`,
    `Volumen von ${w.n} allein: ${eq(`V_M = m : ρ_M = ${u(q.m, 'kg', 3)} : ${w.t} kg/dm³ = ${u(VM, 'dm³', 3)}`)}`,
    `c) ${eq(`V_H = V − V_M = ${u(V, 'dm³', 3)} − ${u(VM, 'dm³', 3)} = ${u(V - VM, 'dm³', 3)} = ${u(cm3(q.VH), 'cm³', 0)}`)}. Ohne Hohlraum wären V und V_M gleich gross.`,
    `d) Rückwärts: ${eq(`${f('F_A3')} = ${u(p.F1, 'N', 2)} − ${u(p.F3, 'N', 2)} = ${f(u(q.FA3, 'N', 2))}`)} &nbsp; ${eq(`ρ = ${f('F_A3')} : (g · V) = ${u(q.FA3, 'N', 2)} : (9,81 m/s² · ${u(V, 'dm³', 3)}) = ${u(q.rho / 1000, 'kg/dm³')}`)}`,
    `Vergleich mit dem Tabellenbuch: ${fl.n} hat ${fl.t} kg/dm³. Das passt.`,
    'Merke: Für die Masse zählt der Werkstoff, für den Auftrieb das äussere Volumen.',
  ]; },
  loesungsbild: (p) => waage(p),
});

export const AUFGABEN_S6_SCHWER: Task[] = sauber([DR41, DR42]);
