// Abwechslung Runde 2 (22.12.2026): Normzylinder bei anderem Druck, Messreihe mit Fehler, Weg-Zeit-Diagramm selbst zeichnen, Luftverbrauch.
// Basis: TB S. 436 (Kolbenkräfte bei 6 bar, η = 0,88; Diagramm Luftverbrauch). Messwerte und Zeiten sind Werte der Aufgabe.
// Schaltpläne zeichnen steht im Kapitel Pneumatik-Baukasten, darum hier nicht.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import { diagramm, saeulen, type Pkt } from '../../werkstoff/fe-c/bilder-abwechslung';
import { flaeche, kolbenkraft, kraftTheorie, TB_ZYL } from './pneu';

// ---------- pn46: Normzylinder, aber nur 4 oder 5 bar ----------
type P46 = { d: number; pe: number };
const w46 = (p: P46) => { const z = TB_ZYL.find((x) => x.d === p.d)!, F = Math.round((0.85 * z.druckDW * p.pe) / 6 / 10) * 10; return { z, F, F6: (F * 6) / p.pe, real: (z.druckDW * p.pe) / 6 }; };
const nimm = (F: number) => TB_ZYL.find((z) => z.druckDW >= F)!;
const PN46: Task = task<P46>({
  id: 'pn46', karte: 'kraft', stufe: 3, familie: 'umgekehrt', title: 'Zylinder wählen, aber nicht bei 6 bar', src: 'Werte nach TB S. 436',
  gen: erst<P46>({ d: 63, pe: 4 }, () => ({ d: pick([40, 50, 63, 80, 100]), pe: pick([4, 5]) })),
  text: (p) => { const w = w46(p); return `Ein doppeltwirkender Zylinder klemmt Werkstücke. Beim Ausfahren braucht er mindestens ${f(`F = ${w.F} N`)}. Am Ende der langen Leitung sind nur noch ${v(`p_e = ${p.pe} bar`)} Überdruck da. Die Kräfte im Tabellenbuch (Pneumatikzylinder, Tabelle «Abmessungen und Kolbenkräfte») gelten aber für 6 bar. Die Kraft ist proportional zum Druck. Mach zuerst eine Skizze mit Kolben, Stange und Kraft. a) Welche Kraft muss der Zylinder bei 6 bar haben, damit es bei ${p.pe} bar reicht? b) Welchen Kolbendurchmesser wählst du? c) Welche Kraft liefert er dann bei ${p.pe} bar wirklich?`; },
  asks: (p) => { const w = w46(p); return [
    { k: 'a) F bei 6 bar', unit: 'N', v: w.F6, d: 0 },
    { k: 'b) Kolben-⌀', unit: 'mm', v: w.z.d, exakt: true, d: 0 },
    { k: `c) F bei ${p.pe} bar`, unit: 'N', v: w.real, d: 0 },
  ]; },
  fehler: (p) => { const w = w46(p); return [
    { ask: 0, v: (w.F * p.pe) / 6, msg: 'Verkehrt herum: Bei 6 bar ist die Kraft grösser als bei kleinerem Druck.' },
    { ask: 1, v: nimm(w.F).d, msg: 'Du hast die verlangte Kraft direkt in der 6-bar-Tabelle gesucht. Rechne sie zuerst um.' },
    { ask: 2, v: w.z.druckDW, msg: 'Das ist der Tabellenwert für 6 bar.' },
  ]; },
  tipps: () => ['Halber Druck heisst halbe Kraft. Es gilt F : p_e = gleich bleibend.', 'Kraft bei 6 bar = verlangte Kraft · 6 : vorhandener Druck.', 'Zeile «Druckkraft, doppeltwirkend»: der erste Wert, der gross genug ist.'],
  loesung: (p) => { const w = w46(p); return [
    `Formel ohne Zahlen: ${eq('F_6 = F · 6 bar : p_e')}`,
    `a) ${eq(`F_6 = ${w.F} N · 6 : ${p.pe} = <b>${fmt(w.F6, 0)} N</b>`)}`,
    `b) Druckkraft bei 6 bar: ${w.z.druckDW} N ist der erste Wert darüber. ${l(`⌀ <b>${w.z.d} mm</b>`)}`,
    `c) ${eq(`F = ${w.z.druckDW} N · ${p.pe} : 6 = <b>${fmt(w.real, 0)} N</b>`)}. Das ist mehr als ${w.F} N, also in Ordnung.`,
  ]; },
  loesungsbild: (p) => { const w = w46(p); return saeulen(`Zylinder ⌀ ${w.z.d} mm: Kräfte in N`, [{ n: 'verlangt', w: w.F, t: fmt(w.F, 0), f: '#f3c6e2' }, { n: `bei ${p.pe} bar`, w: w.real, t: fmt(w.real, 0), f: '#e58cc4' }, { n: 'bei 6 bar', w: w.z.druckDW, t: String(w.z.druckDW), f: '#dfe4ea' }], w.z.druckDW * 1.05); },
});

// ---------- pn47: Messreihe mit Ausreisser ----------
type P47 = { D: number; eta: number; x: number };
const mess = (p: P47): Pkt[] => [2, 3, 4, 5, 6].map((q) => { const F = kolbenkraft(q, flaeche(p.D), p.eta); return [q, Math.round((q === p.x ? F * 0.78 : F) / 10) * 10]; });
const w47 = (p: P47) => { const z = mess(p), F6 = z[4][1], Fth = kraftTheorie(6, flaeche(p.D)); return { z, F6, Fth, eta: F6 / Fth, soll: (F6 * p.x) / 6 }; };
const PN47: Task = task<P47>({
  id: 'pn47', karte: 'kraft', stufe: 3, familie: 'fehler', title: 'Prüfstand: Ein Messwert stimmt nicht',
  gen: erst<P47>({ D: 50, eta: 0.88, x: 4 }, () => ({ D: pick([40, 50, 63, 80]), eta: pick([0.82, 0.85, 0.88]), x: pick([3, 4, 5]) })),
  text: (p) => `Ein doppeltwirkender Zylinder mit ${l(`Kolben-⌀ ${p.D} mm`)} drückt beim Ausfahren auf eine Kraftmessdose. Die Messreihe:<table class="tabelle"><tr><th>p_e in bar</th><th>F in N</th></tr>${mess(p).map(([q, F]) => `<tr><td>${q}</td><td>${F}</td></tr>`).join('')}</table>Ein Wert ist falsch, weil das Druckluftnetz kurz einbrach. Zeichne die Punkte: Druck nach rechts, Kraft nach oben. a) Wie gross ist die theoretische Kraft bei 6 bar? b) Welcher Wirkungsgrad ergibt sich bei 6 bar? c) Bei welchem Druck liegt der falsche Wert? d) Welche Kraft wäre dort richtig? Rechne mit dem Messwert bei 6 bar.`,
  asks: (p) => { const w = w47(p); return [
    { k: 'a) F_th', unit: 'N', v: w.Fth, d: 0 }, { k: 'b) η', unit: '', v: w.eta, d: 2 },
    { k: 'c) falscher Wert bei', unit: 'bar', v: p.x, exakt: true, d: 0 }, { k: 'd) F richtig', unit: 'N', v: w.soll, d: 0 },
  ]; },
  fehler: (p) => { const w = w47(p); return [
    { ask: 0, v: w.Fth / 10, msg: '1 bar sind 10 N/cm², nicht 1 N/cm².' },
    { ask: 0, v: w.Fth * 4, msg: 'Das ist mit dem Durchmesser als Radius gerechnet. A = π · D² : 4.' },
    { ask: 1, v: w.Fth / w.F6, msg: 'Der Wirkungsgrad ist kleiner als 1: gemessene Kraft durch theoretische Kraft.' },
    { ask: 3, v: (w.Fth * p.x) / 6, msg: 'Das ist die theoretische Kraft. Die Reibung ist im Messwert bei 6 bar schon drin.' },
  ]; },
  tipps: () => ['Richtige Punkte liegen auf einer Geraden durch den Nullpunkt.', 'Teile jede Kraft durch den Druck. Ein Ergebnis passt nicht zu den anderen.', 'F_th = p_e · A mit p_e in N/cm² (1 bar = 10 N/cm²) und A in cm².'],
  loesung: (p) => { const w = w47(p), A = flaeche(p.D); return [
    `Formel ohne Zahlen: ${eq('F_th = p_e · A')} und ${eq('η = F : F_th')}`,
    `a) ${l(`A = π · (${fmt(p.D / 10)} cm)² : 4 = ${fmt(A, 1)} cm²`)}, ${eq(`F_th = 60 N/cm² · ${fmt(A, 1)} cm² = <b>${fmt(w.Fth, 0)} N</b>`)}`,
    `b) ${eq(`η = ${w.F6} N : ${fmt(w.Fth, 0)} N = <b>${fmt(w.eta, 2)}</b>`)}`,
    `c) F : p_e ergibt ${w.z.map(([q, F]) => fmt(F / q, 0)).join(', ')} N/bar. Der Wert bei <b>${p.x} bar</b> passt nicht.`,
    `d) ${eq(`F = ${w.F6} N · ${p.x} : 6 = <b>${fmt(w.soll, 0)} N</b>`)}`,
  ]; },
  loesungsbild: (p) => { const w = w47(p), max = w.F6 > 2000 ? 3000 : w.F6 > 900 ? 2000 : 1000; return diagramm({ titel: 'Kolbenkraft über dem Druck', x: { von: 0, bis: 7, schritt: 1, text: 'p_e in bar' }, y: { von: 0, bis: max, schritt: max / 5, text: 'F in N' }, serien: [{ pts: [[0, 0], [6.6, (w.F6 * 6.6) / 6]], f: '#6b7280', dash: true }, { pts: w.z, f: '#c0268b', punkte: true, ohneLinie: true }], marken: [{ x: p.x, y: w.z[p.x - 2][1], t: 'falsch', dx: 12, dy: 20 }] }); },
});

// ---------- pn48: Weg-Zeit-Diagramm aus dem Text ----------
type P48 = { s: number; ta: number; th: number; te: number };
const w48 = (p: P48) => { const T = p.ta + p.th + p.te; return { T, vAus: p.s / p.ta, t1: p.ta + p.th + p.te / 4, x1: 0.75 * p.s, n: 60 / T, weniger: (1 - T / (T + p.ta)) * 100 }; };
const PN48: Task = task<P48>({
  id: 'pn48', karte: 'sperr', stufe: 3, familie: 'waswaere', title: 'Klebepresse: Weg über der Zeit zeichnen',
  gen: erst<P48>({ s: 200, ta: 0.5, th: 2, te: 0.4 }, () => ({ s: pick([100, 160, 200, 250]), ta: pick([0.5, 0.8, 1]), th: pick([1, 2, 3]), te: pick([0.4, 0.6, 0.8, 1]) })),
  text: (p) => { const w = w48(p); return `Ein doppeltwirkender Zylinder drückt in einer Presse zwei Teile zusammen, bis der Klebstoff hält. Er hat ${l(`s = ${p.s} mm`)} Hub. Er fährt in ${fmt(p.ta, 1)} s aus, bleibt ${fmt(p.th)} s aussen und fährt in ${fmt(p.te, 1)} s ein. Dann beginnt gleich der nächste Zyklus. Annahmen: Er fährt gleichmässig schnell, das Umschalten braucht keine Zeit. Zeichne das Weg-Zeit-Diagramm für einen Zyklus: Zeit nach rechts, Weg nach oben. a) Wie schnell fährt der Kolben aus? b) Wie weit ist er ${fmt(w.t1, 2)} s nach dem Start noch ausgefahren? c) Wie viele Zyklen schafft er pro Minute? d) Er schlägt zu hart auf. Du drosselst das Ausfahren auf die <b>halbe</b> Geschwindigkeit. Um wie viel Prozent sinkt die Anzahl Zyklen?`; },
  asks: (p) => { const w = w48(p); return [
    { k: 'a) v Ausfahren', unit: 'mm/s', v: w.vAus, d: 0 }, { k: 'b) Weg', unit: 'mm', v: w.x1, d: 0 },
    { k: 'c) Zyklen', unit: '1/min', v: w.n, d: 1 }, { k: 'd) weniger Zyklen', unit: '%', v: w.weniger, tol: 0.03, d: 1 },
  ]; },
  fehler: (p) => { const w = w48(p); return [
    { ask: 0, v: p.s * p.ta, msg: 'Geschwindigkeit ist Weg durch Zeit, nicht mal Zeit.' },
    { ask: 1, v: p.s / 4, msg: 'Diesen Weg ist er schon zurückgefahren. Gefragt ist, wie weit er noch aussen ist.' },
    { ask: 2, v: 60 / (p.ta + p.te), msg: 'Die Presszeit gehört auch zum Zyklus.' },
    { ask: 3, v: 50, msg: 'Nur das Ausfahren wird langsamer. Pressen und Einfahren dauern gleich lang wie vorher.' },
    { ask: 3, v: (p.ta / w.T) * 100, msg: 'So viel Prozent länger wird der Zyklus. Vergleiche die Anzahl Zyklen: neu geteilt durch alt.' },
  ]; },
  tipps: () => ['Das Diagramm ist ein Trapez: steigen, waagrecht, fallen.', 'Bei b) zuerst fragen: In welchem Abschnitt liegt diese Zeit? Wie viel vom Einfahren ist vorbei?', 'Halbe Geschwindigkeit heisst doppelte Zeit zum Ausfahren. Rechne die neue Zykluszeit aus.'],
  loesung: (p) => { const w = w48(p), T2 = w.T + p.ta; return [
    `Formel ohne Zahlen: ${eq('v = s : t')} und ${eq('n = 60 s : t_Zyklus')}`,
    `a) ${v(`v = ${p.s} mm : ${fmt(p.ta, 1)} s = <b>${fmt(w.vAus, 0)} mm/s</b>`)}`,
    `b) Das Einfahren beginnt bei ${fmt(p.ta + p.th, 1)} s. Davon sind ${fmt(p.te / 4, 2)} s vorbei, das ist ein Viertel. Er ist noch ${l(`¾ · ${p.s} mm = <b>${fmt(w.x1, 0)} mm</b>`)} ausgefahren.`,
    `c) ${eq(`t_Zyklus = ${fmt(p.ta, 1)} + ${fmt(p.th)} + ${fmt(p.te, 1)} = ${fmt(w.T, 1)} s`)}, ${eq(`n = 60 : ${fmt(w.T, 1)} = <b>${fmt(w.n, 1)} pro Minute</b>`)}`,
    `d) Neu: ${eq(`t_Zyklus = ${fmt(T2, 1)} s`)}, also ${eq(`n = ${fmt(60 / T2, 1)} pro Minute`)}. ${eq(`(${fmt(w.n, 1)} − ${fmt(60 / T2, 1)}) : ${fmt(w.n, 1)} · 100 % = <b>${fmt(w.weniger, 1)} %</b>`)}`,
    'Gedrosselt wird die Abluft auf der Stangenseite, mit einem Drosselrückschlagventil. So bleibt das Einfahren schnell.',
  ]; },
  loesungsbild: (p) => { const w = w48(p), T2 = w.T + p.ta, max = p.s > 200 ? 300 : p.s > 100 ? 250 : 150; return diagramm({ titel: 'Weg-Zeit-Diagramm', x: { von: 0, bis: Math.ceil(T2), schritt: 1, text: 't in s' }, y: { von: 0, bis: max, schritt: 50, text: 's in mm' }, serien: [{ pts: [[0, 0], [2 * p.ta, p.s], [2 * p.ta + p.th, p.s], [T2, 0]], f: '#6b7280', dash: true }, { pts: [[0, 0], [p.ta, p.s], [p.ta + p.th, p.s], [w.T, 0]] }], marken: [{ x: w.t1, y: w.x1, t: `${fmt(w.x1, 0)} mm`, dx: -12, dy: 6, anker: 'end' }, { x: 0, y: p.s, t: 'gestrichelt: gedrosselt', dx: 96, dy: -12, punkt: false, f: '#6b7280' }] }); },
});

// ---------- pn49: Druck senken spart Luft ----------
/** Spezifischer Luftverbrauch in l je cm Hub für Kolben-⌀ 100 mm, TB S. 436 (rechter Rand des Diagramms). */
export const Q100: Record<number, number> = { 10: 0.864, 8: 0.707, 6: 0.55, 4: 0.39 };
type P49 = { p1: number; s: number; n: number };
const PN49: Task = task<P49>({
  id: 'pn49', karte: 'kraft', stufe: 2, familie: 'waswaere', title: 'Druck senken: Wie viel Luft sparst du?', src: 'Werte nach TB S. 436',
  gen: erst<P49>({ p1: 8, s: 200, n: 15 }, () => ({ p1: pick([10, 8, 6]), s: pick([100, 160, 200, 250]), n: pick([10, 12, 15, 20]) })),
  text: (p) => `Ein doppeltwirkender Zylinder hat ${l('Kolben-⌀ 100 mm')} und ${l(`Hub ${p.s} mm`)}. Er macht ${p.n} Doppelhübe pro Minute. Bisher sind ${v(`${p.p1} bar`)} eingestellt, ${v(`${p.p1 - 2} bar`)} würden für die Kraft auch genügen. Hol den spezifischen Luftverbrauch q im Tabellenbuch (Pneumatikzylinder, Diagramm zum Luftverbrauch). Bei ⌀ 100 mm stehen die Zahlen am rechten Rand. a) q bei ${p.p1} bar? b) q bei ${p.p1 - 2} bar? c) Wie viele Liter Luft (im Normalzustand) sparst du pro Minute? d) Wie viel Prozent sind das?`,
  asks: (p) => { const a = Q100[p.p1], b = Q100[p.p1 - 2]; return [
    { k: `a) q bei ${p.p1} bar`, unit: 'l/cm', v: a, tol: 0.012, d: 3 },
    { k: `b) q bei ${p.p1 - 2} bar`, unit: 'l/cm', v: b, tol: 0.012, d: 3 },
    { k: 'c) Ersparnis', unit: 'l/min', v: 2 * (a - b) * (p.s / 10) * p.n, tol: 0.03, d: 1 },
    { k: 'd) Ersparnis', unit: '%', v: (1 - b / a) * 100, tol: 0.03, d: 1 },
  ]; },
  fehler: (p) => { const a = Q100[p.p1], b = Q100[p.p1 - 2], Q = 2 * (a - b) * (p.s / 10) * p.n; return [
    { ask: 0, v: b, msg: 'Das ist die Linie für den kleineren Druck.' },
    { ask: 2, v: Q / 2, msg: 'Doppeltwirkend: Hin und zurück braucht es Luft, also mal 2.' },
    { ask: 2, v: Q * 10, msg: 'q gilt pro Zentimeter Hub. Rechne den Hub in cm um.' },
    { ask: 3, v: (b / a) * 100, msg: 'So viel Prozent braucht es noch. Gefragt ist die Ersparnis.' },
  ]; },
  tipps: () => ['Jede schräge Linie im Diagramm gehört zu einem Druck. Geh bei ⌀ 100 mm nach oben bis zur Linie.', 'Luftverbrauch doppeltwirkend: Q = 2 · q · s · n, mit dem Hub s in cm.', 'Ersparnis: Rechne gleich mit dem Unterschied der beiden q.'],
  loesung: (p) => { const a = Q100[p.p1], b = Q100[p.p1 - 2]; return [
    `Formel ohne Zahlen: ${eq('ΔQ = 2 · (q_1 − q_2) · s · n')}`,
    `a) <b>${fmt(a, 3)} l/cm</b>. b) <b>${fmt(b, 3)} l/cm</b>.`,
    `c) ${eq(`ΔQ = 2 · (${fmt(a, 3)} − ${fmt(b, 3)}) l/cm · ${p.s / 10} cm · ${p.n}/min = <b>${fmt(2 * (a - b) * (p.s / 10) * p.n, 1)} l/min</b>`)}`,
    `d) ${eq(`(${fmt(a, 3)} − ${fmt(b, 3)}) : ${fmt(a, 3)} · 100 % = <b>${fmt((1 - b / a) * 100, 1)} %</b>`)}`,
    `Achtung: Die Kolbenkraft sinkt auch, auf ${p.p1 - 2} : ${p.p1} = ${fmt(((p.p1 - 2) / p.p1) * 100, 0)} %. Zuerst prüfen, ob sie noch reicht.`,
  ]; },
  loesungsbild: (p) => saeulen('Luftverbrauch q in l/cm, Kolben-⌀ 100 mm', [10, 8, 6, 4].map((q) => ({ n: `${q} bar`, w: Q100[q], t: fmt(Q100[q], 3), f: q === p.p1 ? '#f0a36b' : q === p.p1 - 2 ? '#fbd9be' : '#e6eaef' })), 0.92),
});

export const ABWECHSLUNG: Task[] = sauber([PN46, PN47, PN48, PN49]);
