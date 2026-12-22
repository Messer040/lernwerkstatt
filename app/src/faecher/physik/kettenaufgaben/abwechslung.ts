// Abwechslung Runde 2 (22.12.2026): zwei Ketten nur mit Text, Prüftabelle einer Winde, Federkennlinie am Pedal.
// Basis: Tabellenbuch Metall S. 32–39 (Kräfte, Moment, Druck), S. 253 (Passfedern).
// Test: tests/abwechslung2-a03-kraefte-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import { verbindung } from '../../maschinen/welle-nabe/bilder';
import * as A from './bilder-abwechslung';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- ke16: Druckluftzylinder schiebt Keil, nur Text ----------
type P16 = { d: number; p: number; al: number; a: number; b: number };
const w16 = (p: P16) => { const A1 = (Math.PI * p.d ** 2) / 4, F = (A1 * p.p) / 10, S = F / Math.tan(rad(p.al)), N = F / Math.sin(rad(p.al)); return { A1, F, S, N, q: S / (p.a * p.b) }; };
const KE16: Task = task<P16>({
  id: 'ke16', karte: 'last', stufe: 3, familie: 'kette', knobel: true, title: 'Keilspanner: Von der Druckluft zur Spannkraft', src: 'Kreativ · Nur Text (Druck, Krafteck am Keil, Flächenpressung)',
  gen: erst<P16>({ d: 50, p: 6, al: 10, a: 60, b: 40 }, () => ({ d: pick([32, 40, 50, 63]), p: pick([4, 5, 6]), al: pick([8, 10, 12, 15]), a: pick([50, 60, 80]), b: pick([30, 40]) })),
  text: (p) => `Ein Druckluftzylinder (Kolben ${l(`⌀${p.d} mm`)}, Überdruck p_e = ${p.p} bar) schiebt einen Keil waagrecht unter einen Spannbolzen. Der Keil liegt unten flach auf einer waagrechten Platte. Oben ist er um α = ${p.al}° geneigt. Dort sitzt der Bolzen auf. Er ist senkrecht geführt und spannt das Werkstück nach oben. Reibung überall vernachlässigen. Mach zuerst eine Skizze, dann das Krafteck am Keil: Kolbenkraft waagrecht, Plattenkraft senkrecht, F_N rechtwinklig zur Keilfläche. a) Kolbenkraft F? b) Senkrechte Spannkraft F_S? c) Normalkraft F_N auf der Keilfläche? d) Der Keil liegt unten auf einer Fläche von ${p.a} mm × ${p.b} mm auf. Wie gross ist dort die Flächenpressung?`,
  asks: (p) => {
    const w = w16(p);
    return [
      { k: 'a) F', unit: 'N', v: w.F, d: 0 },
      { k: 'b) F_S', unit: 'N', v: w.S, d: 0 },
      { k: 'c) F_N', unit: 'N', v: w.N, d: 0 },
      { k: 'd) p', unit: 'N/mm²', v: w.q, d: 2, tol: 0.02 },
    ];
  },
  fehler: (p) => {
    const w = w16(p);
    return [
      { ask: 0, v: w.A1 * p.p, msg: '1 bar sind 0,1 N/mm². Rechne den Druck zuerst um.' },
      { ask: 0, v: 4 * w.F, msg: 'Du hast den Durchmesser statt den Radius quadriert: A = π · d² : 4.' },
      { ask: 1, v: w.F * Math.tan(rad(p.al)), msg: 'Verkehrt: Ein flacher Keil verstärkt die Kraft. F_S = F : tan α.' },
      { ask: 1, v: w.N, msg: 'Das ist die Normalkraft auf der schrägen Fläche. Die Spannkraft ist nur ihr senkrechter Teil.' },
      { ask: 2, v: w.F / Math.cos(rad(p.al)), msg: 'Im Krafteck liegt F dem Winkel α gegenüber: sin α = F : F_N.' },
      { ask: 3, v: w.N / (p.a * p.b), msg: 'Auf die waagrechte Platte drückt nur die senkrechte Kraft F_S.' },
    ];
  },
  tipps: () => [
    'Reihenfolge: Druck → Kolbenkraft → Krafteck → Spannkraft → Flächenpressung.',
    'F_N ist um α zur Senkrechten geneigt. Im Krafteck liegt F dem Winkel α gegenüber, F_S liegt an.',
    'F = p_e · A mit p_e in N/mm². F_S = F : tan α. F_N = F : sin α. p = F_S : (Länge · Breite).',
  ],
  loesung: (p) => {
    const w = w16(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F') + ' = p_e · π · ' + l('d') + '² : 4')}, ${eq(f('F_S') + ' = ' + f('F') + ' : tan α')}, ${eq(f('F_N') + ' = ' + f('F') + ' : sin α')}`,
      `a) ${eq(`A = π · (${p.d} mm)² : 4 = ${fmt(w.A1, 0)} mm²`)}, ${eq(f('F') + ` = ${fmt(p.p / 10, 1)} N/mm² · ${fmt(w.A1, 0)} mm² = ` + f(`<b>${fmt(w.F, 0)} N</b>`))}`,
      `b) ${eq(f('F_S') + ` = ${fmt(w.F, 0)} N : tan ${p.al}° = ` + f(`<b>${fmt(w.S, 0)} N</b>`))}`,
      `c) ${eq(f('F_N') + ` = ${fmt(w.F, 0)} N : sin ${p.al}° = ` + f(`<b>${fmt(w.N, 0)} N</b>`))}`,
      `d) Die Platte trägt nur die senkrechte Kraft: ${eq(`p = ${fmt(w.S, 0)} N : (${p.a} mm · ${p.b} mm) = <b>${fmt(w.q, 2)} N/mm²</b>`)}`,
      `Der Keil macht aus der Kolbenkraft das ${fmt(1 / Math.tan(rad(p.al)), 1)}-fache. In der Praxis frisst die Reibung einen grossen Teil davon. Warnung: Nie in den Spannbereich greifen, solange Druck auf dem Zylinder ist.`,
    ];
  },
  loesungsbild: (p) => A.keilSpanner(p.al, { F: 'F', FS: 'F_S', FN: 'F_N' }),
});

// ---------- ke17: Riemenscheibe mit Passfeder, Tabellenwerte holen, nur Text ----------
// TB S. 253, Passfedern DIN 6885-1: d_1 -> b, h, t_1
const PF: Record<number, [number, number, number]> = { 20: [6, 6, 3.5], 25: [8, 7, 4], 28: [8, 7, 4], 35: [10, 8, 5], 40: [12, 8, 5] };
type P17 = { F1: number; F2: number; D: number; d: number; l: number };
const w17 = (p: P17) => { const [b, h, t1] = PF[p.d], M = ((p.F1 - p.F2) * p.D) / 2000, F = (2000 * M) / p.d; return { b, h, t1, M, F, A: (h - t1) * (p.l - b), p: F / ((h - t1) * (p.l - b)) }; };
const KE17: Task = task<P17>({
  id: 'ke17', karte: 'welle', stufe: 3, familie: 'kette', title: 'Vom Riemenzug zur Passfeder', src: 'Kreativ · Nur Text, Passfeder nach Tabellenbuch S. 253',
  gen: erst<P17>({ F1: 900, F2: 300, D: 200, d: 28, l: 40 }, () => {
    for (;;) {
      const F2 = pick([200, 250, 300, 400]), p = { F1: F2 * pick([2.5, 3]), F2, D: pick([160, 180, 200, 250]), d: pick([20, 25, 28, 35, 40]), l: pick([32, 36, 40, 45, 50]) };
      const q = w17(p).p;
      if (q > 15 && q < 90) return p;
    }
  }),
  text: (p) => `Eine Riemenscheibe (${l(`d = ${p.D} mm`)}) sitzt auf einer Welle mit ${l(`d_1 = ${p.d} mm`)}. Der ziehende Riementrum hat ${f(`F_1 = ${fmt(p.F1)} N`)}, der lose Trum ${f(`F_2 = ${p.F2} N`)}. Eine Passfeder Form A mit der Länge ${l(`l = ${p.l} mm`)} überträgt das Drehmoment auf die Welle. Mach eine Skizze vom Querschnitt der Welle mit Passfeder und Nabe. a) Drehmoment? b) Umfangskraft an der Wellenoberfläche? c) Such im Tabellenbuch bei den Passfedern die Höhe h und die Wellennuttiefe t_1. d) Welche Flächenpressung wirkt zwischen Passfeder und Nabe? Rechne mit der tragenden Höhe h − t_1 und der tragenden Länge l − b.`,
  asks: (p) => {
    const w = w17(p);
    return [
      { k: 'a) M', unit: 'N·m', v: w.M },
      { k: 'b) F_u an der Welle', unit: 'N', v: w.F, d: 0 },
      { k: 'c) h', unit: 'mm', v: w.h, exakt: true, d: 0 },
      { k: 'c) t_1', unit: 'mm', v: w.t1, exakt: true, d: 1 },
      { k: 'd) p', unit: 'N/mm²', v: w.p, tol: 0.02, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w17(p);
    return [
      { ask: 0, v: ((p.F1 + p.F2) * p.D) / 2000, msg: 'Der lose Trum zieht rückwärts. Für das Drehmoment zählt F_1 − F_2.' },
      { ask: 0, v: (p.F1 * p.D) / 2000, msg: 'Der lose Trum fehlt. F_u = F_1 − F_2.' },
      { ask: 1, v: p.F1 - p.F2, msg: 'So gross ist die Umfangskraft an der Scheibe. An der Welle ist der Hebelarm kleiner, die Kraft also grösser.' },
      { ask: 1, v: w.F / 2, msg: 'Der Hebelarm ist der Wellenradius d_1 : 2.' },
      { ask: 4, v: w.F / (w.h * (p.l - w.b)), msg: 'In der Nabe trägt nicht die ganze Höhe. Ein Teil der Feder steckt in der Welle: h − t_1.' },
      { ask: 4, v: w.F / ((w.h - w.t1) * p.l), msg: 'Form A hat runde Enden. Sie tragen nicht: l − b.' },
    ];
  },
  tipps: (p) => [
    'Reihenfolge: Riemenkräfte → Drehmoment → Kraft an der Welle → Passfeder aus der Tabelle → Fläche → Pressung.',
    'F_u = F_1 − F_2 an der Scheibe. An der Welle: F = 2 · M : d_1.',
    `Tabellenbuch, Passfedern: Spalte suchen, in der ${p.d} mm zwischen «über» und «bis» liegt. Dort stehen b, h und t_1.`,
  ],
  loesung: (p) => {
    const w = w17(p);
    return [
      `Formel ohne Zahlen: ${eq(m('M') + ' = (' + f('F_1') + ' − ' + f('F_2') + ') · ' + l('d') + ' : 2')}, ${eq(f('F_u') + ' = 2 · ' + m('M') + ' : ' + l('d_1'))}, ${eq('p = ' + f('F_u') + ' : ((h − t_1) · (l − b))')}`,
      `a) ${eq(m('M') + ` = (${fmt(p.F1)} − ${p.F2}) N · ${fmt(p.D / 1000)} m : 2 = ` + m(`<b>${fmt(w.M)} N·m</b>`))}`,
      `b) ${eq(f('F_u') + ` = 2 · ${fmt(w.M)} N·m : ${fmt(p.d / 1000)} m = ` + f(`<b>${fmt(w.F, 0)} N</b>`))}`,
      `c) Tabellenbuch, Welle ${p.d} mm: b = ${w.b} mm, <b>h = ${w.h} mm</b>, <b>t_1 = ${fmt(w.t1)} mm</b>`,
      `d) ${eq(`A = (${w.h} − ${fmt(w.t1)}) mm · (${p.l} − ${w.b}) mm = ${fmt(w.A)} mm²`)}, ${eq(`p = ${fmt(w.F, 0)} N : ${fmt(w.A)} mm² = <b>${fmt(w.p, 1)} N/mm²</b>`)}`,
      `Aus ${fmt(p.F1 - p.F2)} N am Riemen werden ${fmt(w.F, 0)} N an der Passfeder. Der kleine Hebelarm macht die Kraft gross.`,
    ];
  },
  loesungsbild: (p) => { const w = w17(p); return verbindung({ form: 'A', l: `l = ${p.l}`, ltr: `l − b = ${p.l - w.b}`, h: `h = ${w.h}`, t1: `t_1 = ${fmt(w.t1)}`, Fu: 'F_u' }); },
});

// ---------- ke18: Prüfprotokoll einer Handwinde ----------
const MA = [50, 100, 150, 200];
type P18 = { lK: number; dT: number; i: number; et: number[]; z: number };
const w18 = (p: P18) => { const id = MA.map((x) => (x * g * p.dT) / 2 / p.i / p.lK), F = id.map((x, j) => Math.round((x / p.et[j]) * 10) / 10); return { id, F, eta: id.map((x, j) => x / F[j]) }; };
const KE18: Task = task<P18>({
  id: 'ke18', karte: 'pruefen', stufe: 3, familie: 'fehler', title: 'Prüfprotokoll der Handwinde: Eine Messung ist unmöglich', src: 'Kreativ · Tabelle auswerten (Tabellenbuch S. 35 und 37)',
  gen: erst<P18>({ lK: 350, dT: 160, i: 5, et: [0.62, 1.15, 0.78, 0.82], z: 1 }, () => {
    const z = pick([0, 1, 2]), et = [pick([0.58, 0.62]), pick([0.7, 0.73]), pick([0.77, 0.79]), pick([0.82, 0.84])];
    et[z] = pick([1.12, 1.2]);
    return { lK: pick([300, 350, 400]), dT: pick([140, 160, 180]), i: pick([4, 5, 6]), et, z };
  }),
  draw: (p) => A.handwinde({ lK: `l_K = ${p.lK}`, dT: `⌀${p.dT}`, i: `i = ${p.i}`, FH: 'F_H', FG: 'F_G' }),
  text: (p) => {
    const w = w18(p);
    return `Eine Handwinde hebt Lasten langsam und gleichmässig. Am Kurbelgriff misst man die Handkraft F_H.${tab(['Last m in kg', 'F_H in N'], MA.map((x, j) => [String(x), fmt(w.F[j], 1)]))}Kurbel ${l(`l_K = ${p.lK} mm`)}, Trommel ${l(`⌀${p.dT} mm`)}, Übersetzung i = ${p.i}. g = 9,81 m/s². a) Welches Drehmoment braucht die Trommel bei 200 kg? b) Welche Handkraft wäre bei 200 kg ohne Reibung nötig? c) Welchen Wirkungsgrad hat die Winde bei 200 kg? d) Rechne den Wirkungsgrad für alle Zeilen. Welche Messung kann nicht stimmen?`;
  },
  asks: (p) => {
    const w = w18(p);
    return [
      { k: 'a) M Trommel', unit: 'N·m', v: (200 * g * p.dT) / 2000 },
      { k: 'b) F_H ohne Reibung', unit: 'N', v: w.id[3], d: 1 },
      { k: 'c) η', unit: '%', v: w.eta[3] * 100, tol: 0.02, d: 0 },
      { kind: 'choice', k: 'd) falsch bei', opts: MA.map((x) => `${x} kg`), a: p.z, why: w.eta.map((x, j) => (j === p.z ? undefined : `Dort ist η = ${fmt(w.id[j], 1)} N : ${fmt(w.F[j], 1)} N = ${fmt(x * 100, 0)} %. Das ist möglich.`)) },
    ];
  },
  fehler: (p) => {
    const w = w18(p), M = (200 * g * p.dT) / 2000;
    return [
      { ask: 0, v: 2 * M, msg: 'Der Hebelarm ist der Radius der Trommel, nicht der Durchmesser.' },
      { ask: 0, v: M / g, msg: 'Zuerst die Masse in eine Gewichtskraft umrechnen: F_G = m · g.' },
      { ask: 1, v: w.id[3] * p.i, msg: 'Die Übersetzung fehlt. An der Kurbel ist das Drehmoment i-mal kleiner.' },
      { ask: 1, v: w.id[3] * p.i * p.i, msg: 'Übersetzung verkehrt: An der Kurbel ist das Drehmoment kleiner als an der Trommel.' },
      { ask: 2, v: 100 / w.eta[3], msg: 'Verkehrt: η = Kraft ohne Reibung : gemessene Kraft. η ist nie grösser als 100 %.' },
    ];
  },
  tipps: () => [
    'Von der Last zur Hand: F_G → Drehmoment an der Trommel → Drehmoment an der Kurbel → Handkraft.',
    'M Trommel = F_G · d : 2. M Kurbel = M Trommel : i. F_H = M Kurbel : l_K.',
    'η = F_H ohne Reibung : F_H gemessen. Eine Winde kann nie weniger Kraft brauchen als ohne Reibung.',
  ],
  loesung: (p) => {
    const w = w18(p), M = (200 * g * p.dT) / 2000;
    return [
      `Formel ohne Zahlen: ${eq(f('F_H') + ' = ' + f('F_G') + ' · ' + l('d') + ' : (2 · i · ' + l('l_K') + ')')} und ${eq('η = ' + f('F_H,ohne') + ' : ' + f('F_H,gemessen'))}`,
      `a) ${eq(f('F_G') + ` = 200 kg · 9,81 m/s² = ${fmt(200 * g, 0)} N`)}, ${eq(m('M') + ` = ${fmt(200 * g, 0)} N · ${fmt(p.dT / 2000, 3)} m = ` + m(`<b>${fmt(M, 1)} N·m</b>`))}`,
      `b) ${eq(m('M_Kurbel') + ` = ${fmt(M, 1)} N·m : ${p.i} = ${fmt(M / p.i, 2)} N·m`)}, ${eq(f('F_H') + ` = ${fmt(M / p.i, 2)} N·m : ${fmt(p.lK / 1000)} m = ` + f(`<b>${fmt(w.id[3], 1)} N</b>`))}`,
      `c) ${eq(`η = ${fmt(w.id[3], 1)} N : ${fmt(w.F[3], 1)} N = <b>${fmt(w.eta[3] * 100, 0)} %</b>`)}`,
      tab(['m in kg', 'F_H ohne Reibung', 'gemessen', 'η'], MA.map((x, j) => [String(x), `${fmt(w.id[j], 1)} N`, `${fmt(w.F[j], 1)} N`, j === p.z ? `<b>${fmt(w.eta[j] * 100, 0)} %</b>` : `${fmt(w.eta[j] * 100, 0)} %`])),
      `d) Bei <b>${MA[p.z]} kg</b> wäre η grösser als 100 %. Das gibt es nicht: Diese Ablesung ist falsch.`,
      'Bei den guten Messungen steigt η mit der Last. Die Reibung ohne Last ist fast fest und fällt bei grosser Last weniger ins Gewicht.',
    ];
  },
});

// ---------- ke19: Bremspedal mit Rückholfeder, Federkennlinie lesen ----------
type P19 = { F0: number; R: number; F: number; l1: number; l2: number; l3: number; sF: number };
const w19 = (p: P19) => { const s = (p.sF * p.l2) / p.l1, Ff = p.F0 + p.R * s; return { s, Ff, Z: (p.F * p.l1 - Ff * p.l2) / p.l3, Z0: (p.F * p.l1) / p.l3 }; };
const KE19: Task = task<P19>({
  id: 'ke19', karte: 'last', stufe: 3, familie: 'kette', title: 'Bremspedal: Wie viel schluckt die Rückholfeder?', src: 'Kreativ · Federkennlinie und Hebel, Skizze selbst machen',
  gen: erst<P19>({ F0: 50, R: 5, F: 250, l1: 300, l2: 100, l3: 60, sF: 60 }, () => ({ F0: pick([40, 50, 60]), R: pick([2, 3, 4, 5]), F: pick([200, 250, 300]), l1: pick([300, 360]), l2: pick([100, 120]), l3: pick([50, 60]), sF: pick([60, 72, 90]) })),
  draw: (p) => A.federlinie(p),
  loesungsbild: (p) => A.pedal(p),
  text: (p) => `Ein Bremspedal ist oben in D drehbar gelagert und hängt senkrecht nach unten. Der Fuss drückt ganz unten waagrecht mit ${f(`F = ${p.F} N`)}, ${l(`l_1 = ${p.l1} mm`)} unter D. Eine Rückholfeder zieht waagrecht dagegen, ${l(`l_2 = ${p.l2} mm`)} unter D. Die Zugstange der Bremse ist ${l(`l_3 = ${p.l3} mm`)} unter D befestigt und zieht ebenfalls waagrecht dagegen. Beim Bremsen bewegt sich der Fuss um ${p.sF} mm. Das Diagramm zeigt die Feder: s = 0 ist das Pedal in Ruhe, die Feder ist dort schon vorgespannt. Mach eine Skizze vom Hebel. Rechne mit waagrechten Kräften und unveränderten Hebelarmen. a) Welche Federrate R hat die Feder? b) Um wie viel wird die Feder beim Bremsen länger? c) Welche Federkraft wirkt dann? d) Mit welcher Kraft zieht die Zugstange an der Bremse?`,
  asks: (p) => {
    const w = w19(p);
    return [
      { k: 'a) R', unit: 'N/mm', v: p.R, tol: 0.06, d: 1 },
      { k: 'b) Federweg s', unit: 'mm', v: w.s, d: 1 },
      { k: 'c) F Feder', unit: 'N', v: w.Ff, tol: 0.04, d: 0 },
      { k: 'd) F Zugstange', unit: 'N', v: w.Z, tol: 0.03, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w19(p);
    return [
      { ask: 0, v: (p.F0 + 40 * p.R) / 40, msg: 'Die Kennlinie beginnt nicht bei null. Nimm die Zunahme der Kraft: R = ΔF : Δs.' },
      { ask: 1, v: p.sF, msg: 'Die Feder sitzt näher am Drehpunkt. Sie bewegt sich weniger als der Fuss.' },
      { ask: 2, v: p.R * w.s, msg: 'Die Vorspannung fehlt. Lies direkt aus der Kennlinie ab.' },
      { ask: 3, v: w.Z0, msg: 'Die Rückholfeder zieht auch dagegen. Ihr Drehmoment abziehen.' },
      { ask: 3, v: (p.F * p.l1 + w.Ff * p.l2) / p.l3, msg: 'Die Feder hilft dem Fuss nicht. Sie dreht das Pedal zurück: abziehen.' },
      { ask: 3, v: w.Z0 - w.Ff, msg: 'Kräfte an verschiedenen Hebelarmen darf man nicht direkt abziehen. Rechne mit Drehmomenten.' },
    ];
  },
  tipps: () => [
    'Zwei Punkte der Kennlinie ablesen: R = ΔF : Δs. Der Wert bei s = 0 ist die Vorspannung.',
    'Die Wege verhalten sich wie die Hebelarme: s = Fussweg · l_2 : l_1.',
    'Drehpunkt D: F · l_1 = F Feder · l_2 + F Zugstange · l_3.',
  ],
  loesung: (p) => {
    const w = w19(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F') + ' · ' + l('l_1') + ' = ' + f('F_Feder') + ' · ' + l('l_2') + ' + ' + f('F_Z') + ' · ' + l('l_3'))}`,
      `a) Bei s = 0: ${p.F0} N. Bei s = 40 mm: ${p.F0 + 40 * p.R} N. ${eq(`R = ${40 * p.R} N : 40 mm = <b>${p.R} N/mm</b>`)}`,
      `b) ${eq(l('s') + ` = ${p.sF} mm · ${p.l2} mm : ${p.l1} mm = ` + l(`<b>${fmt(w.s)} mm</b>`))}`,
      `c) Ablesen bei ${fmt(w.s)} mm oder rechnen: ${eq(f('F_Feder') + ` = ${p.F0} N + ${p.R} N/mm · ${fmt(w.s)} mm = ` + f(`<b>${fmt(w.Ff, 0)} N</b>`))}`,
      `d) ${eq(f('F_Z') + ` = (${p.F} N · ${p.l1} mm − ${fmt(w.Ff, 0)} N · ${p.l2} mm) : ${p.l3} mm = ` + f(`<b>${fmt(w.Z, 0)} N</b>`))}`,
      `Ohne Feder wären es ${fmt(w.Z0, 0)} N. Die Rückholfeder kostet ${fmt((1 - w.Z / w.Z0) * 100, 0)} % der Bremskraft, holt dafür das Pedal sicher zurück.`,
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([KE16, KE17, KE18, KE19]);
