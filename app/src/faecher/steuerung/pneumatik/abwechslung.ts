// Abwechslung Runde 2 (22.12.2026): Normzylinder bei anderem Druck, Messreihe mit Fehler, Schaltplan selbst zeichnen, Luftverbrauch.
// Basis: TB S. 436 (Kolbenkräfte bei 6 bar, η = 0,88; Diagramm Luftverbrauch). Messwerte sind Werte der Aufgabe.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm, saeulen, type Pkt } from '../../werkstoff/fe-c/bilder-abwechslung';
import * as B from './bilder';
import { flaeche, kolbenkraft, kraftTheorie, TB_ZYL } from './pneu';

// ---------- pn46: Normzylinder, aber nur 4 oder 5 bar ----------
type P46 = { d: number; pe: number };
const w46 = (p: P46) => { const z = TB_ZYL.find((x) => x.d === p.d)!, F = Math.round((0.85 * z.druckDW * p.pe) / 6 / 10) * 10; return { z, F, F6: (F * 6) / p.pe, real: (z.druckDW * p.pe) / 6 }; };
const nimm = (F: number) => TB_ZYL.find((z) => z.druckDW >= F)!;
const PN46: Task = task<P46>({
  id: 'pn46', karte: 'kraft', stufe: 3, familie: 'umgekehrt', title: 'Zylinder wählen, aber nicht bei 6 bar', src: 'Werte nach TB S. 436',
  gen: erst<P46>({ d: 63, pe: 4 }, () => ({ d: pick([40, 50, 63, 80, 100]), pe: pick([4, 5]) })),
  text: (p) => { const w = w46(p); return `Ein doppeltwirkender Zylinder klemmt Werkstücke. Beim Ausfahren braucht er mindestens ${f(`F = ${w.F} N`)}. Am Ende der langen Leitung sind nur noch ${v(`p_e = ${p.pe} bar`)} Überdruck da. Die Kräfte im Tabellenbuch (Tabelle «Abmessungen von Pneumatikzylindern») gelten aber für 6 bar. Die Kraft ist proportional zum Druck. Zeichne Kolben, Stange und die beiden Kräfte. a) Welche Kraft muss der Zylinder bei 6 bar haben, damit es bei ${p.pe} bar reicht? b) Welchen Kolbendurchmesser wählst du? c) Welche Kraft liefert er dann bei ${p.pe} bar wirklich?`; },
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
  loesungsbild: (p) => { const w = w47(p), max = w.F6 > 2000 ? 3000 : w.F6 > 1000 ? 2000 : 1000; return diagramm({ titel: 'Kolbenkraft über dem Druck', x: { von: 0, bis: 7, schritt: 1, text: 'p_e in bar' }, y: { von: 0, bis: max, schritt: max / 5, text: 'F in N' }, serien: [{ pts: [[0, 0], [6.6, (w.F6 * 6.6) / 6]], f: '#6b7280', dash: true }, { pts: w.z, f: '#c0268b', punkte: true, ohneLinie: true }], marken: [{ x: p.x, y: w.z[p.x - 2][1], t: 'falsch', dx: 12, dy: 20 }] }); },
});

// ---------- pn48: Schaltplan aus dem Text ----------
type P48 = { und: boolean; o: number[][] };
const PN48: Task = task<P48>({
  id: 'pn48', karte: 'plan', stufe: 3, familie: 'umgekehrt', title: 'Schaltplan aus dem Text zeichnen',
  gen: erst<P48>({ und: true, o: [[1, 0, 2, 3], [1, 0, 2, 3]] }, () => ({ und: pick([true, false]), o: ord(4, 4) })),
  text: (p) => `Zeichne den Pneumatikplan auf Papier, von unten nach oben: Eine Presse hat einen doppeltwirkenden Zylinder. Ein 5/2-Wegeventil steuert ihn. Es wird auf beiden Seiten mit Druckluft umgesteuert und hat keine Feder. Der Zylinder fährt aus, wenn ${p.und ? '–SJ1 <b>und</b> –SJ2 gedrückt sind' : '–SJ1 <b>oder</b> –SJ2 gedrückt ist'}. Mit –SJ3 fährt er wieder ein. Alle Taster sind 3/2-Wegeventile mit Federrückstellung. Vergleiche danach mit dem Bild in der Lösung. a) Wie viele 3/2-Wegeventile hat dein Plan? b) Welches Ventil verbindet –SJ1 und –SJ2? c) An welchen Steueranschluss des 5/2-Ventils führt es, damit der Zylinder ausfährt (Anschluss 4 geht zur Kolbenseite)? d) Wie viele Ventile im Plan brauchen einen eigenen Druckanschluss 1 vom Netz?`,
  asks: (p) => [
    { k: 'a) 3/2-Wegeventile', unit: '', v: 3, exakt: true, d: 0 },
    W('b) Ventil', p.o[0], p.und ? 'Zweidruckventil' : 'Wechselventil', [
      p.und ? ['Wechselventil', 'Das Wechselventil lässt schon ein einzelnes Signal durch. Das wäre ODER.'] : ['Zweidruckventil', 'Das Zweidruckventil braucht beide Signale. Das wäre UND.'],
      ['Rückschlagventil', 'Es sperrt nur eine Richtung und verknüpft keine zwei Signale.'],
      ['Drosselventil', 'Es macht die Bewegung langsamer und verknüpft keine Signale.'],
    ]),
    W('c) Steueranschluss', p.o[1], '14', [
      ['12', '12 verbindet 1 mit 2. Dann kommt die Luft auf die Stangenseite und der Zylinder fährt ein.'],
      ['4', '4 ist ein Arbeitsanschluss: Er geht zum Zylinder.'],
      ['5', '5 ist eine Entlüftung.'],
    ]),
    { k: 'd) mit Druckanschluss', unit: '', v: 4, exakt: true, d: 0 },
  ],
  fehler: () => [
    { ask: 0, v: 2, msg: 'Der Taster –SJ3 für das Einfahren ist auch ein 3/2-Wegeventil.' },
    { ask: 3, v: 3, msg: 'Das 5/2-Wegeventil braucht auch Druckluft: Es füllt den Zylinder.' },
    { ask: 3, v: 5, msg: 'Das Verknüpfungsventil hängt nicht am Netz. Es bekommt nur die Signale der Taster.' },
  ],
  tipps: (p) => ['Unten die Taster, darüber die Verknüpfung, darüber das 5/2-Wegeventil, zuoberst der Zylinder.', `${p.und ? 'Beide' : 'Einer von beiden'}: Welche Grundfunktion ist das?`, 'Die Zahl 14 liest man «verbindet 1 mit 4», die Zahl 12 «verbindet 1 mit 2».'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Druckanschlüsse = Taster + Stellventil')}`,
    'a) –SJ1, –SJ2 und –SJ3: <b>3</b>.',
    `b) ${p.und ? 'UND: <b>Zweidruckventil</b>. Erst wenn beide Seiten Druck haben, kommt Luft heraus.' : 'ODER: <b>Wechselventil</b>. Druck auf einer Seite genügt.'}`,
    'c) Steueranschluss <b>14</b>: verbindet 1 mit 4. –SJ3 geht auf 12.',
    'd) Drei Taster und das 5/2-Wegeventil: <b>4</b>.',
    ...(p.und ? ['Warnung: Zwei Taster mit UND sind noch keine sichere Zweihandschaltung. Klemmt einer, genügt der andere.'] : []),
  ],
  loesungsbild: (p) => B.planBild({ zyl: 'dw', stell: '52i', logik: p.und ? 'UND' : 'ODER', signale: [{ name: '–SJ1', bet: 'druckknopf' }, { name: '–SJ2', bet: 'druckknopf' }], ruck: { name: '–SJ3', bet: 'druckknopf' } }),
});

// ---------- pn49: Druck senken spart Luft ----------
/** Spezifischer Luftverbrauch in l je cm Hub für Kolben-⌀ 100 mm, TB S. 436 (rechter Rand des Diagramms). */
export const Q100: Record<number, number> = { 10: 0.864, 8: 0.707, 6: 0.55, 4: 0.39 };
type P49 = { p1: number; s: number; n: number };
const PN49: Task = task<P49>({
  id: 'pn49', karte: 'kraft', stufe: 2, familie: 'waswaere', title: 'Druck senken: Wie viel Luft sparst du?', src: 'Werte nach TB S. 436',
  gen: erst<P49>({ p1: 8, s: 200, n: 15 }, () => ({ p1: pick([10, 8, 6]), s: pick([100, 150, 200, 250]), n: pick([10, 12, 15, 20]) })),
  text: (p) => `Ein doppeltwirkender Zylinder hat ${l('Kolben-⌀ 100 mm')} und ${l(`Hub ${p.s} mm`)}. Er macht ${p.n} Doppelhübe pro Minute. Bisher sind ${v(`${p.p1} bar`)} eingestellt, ${v(`${p.p1 - 2} bar`)} würden für die Kraft auch genügen. Hol den spezifischen Luftverbrauch q im Tabellenbuch (Diagramm «Luftverbrauch von Pneumatikzylindern»). Bei ⌀ 100 mm stehen die Zahlen am rechten Rand. a) q bei ${p.p1} bar? b) q bei ${p.p1 - 2} bar? c) Wie viele Liter Luft (im Normalzustand) sparst du pro Minute? d) Wie viel Prozent sind das?`,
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
