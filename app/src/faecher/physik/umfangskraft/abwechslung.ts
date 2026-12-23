// Abwechslung Runde 2 (22.12.2026): Modul messen und normen, Scheibenbremse ohne Bild, Motorkennlinie, Tabelle Stufenscheiben.
// Basis: Tabellenbuch Metall S. 35 (Drehmoment), S. 266–267 (Stirnräder, Modulreihe).
// Test: tests/abwechslung2-a03-kraefte-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- u26: altes Ritzel ausmessen, genormten Modul holen, nur Text ----------
type P26 = { z1: number; z2: number; mo: number; ab: number; M: number };
const w26 = (p: P26) => { const da = Math.round((p.mo * (p.z1 + 2) - p.ab) * 10) / 10, d1 = p.mo * p.z1; return { da, mM: da / (p.z1 + 2), d1, Fu: (2000 * p.M) / d1, M2: (p.M * p.z2) / p.z1 }; };
const U26: Task = task<P26>({
  id: 'u26', karte: 'getriebe', stufe: 2, familie: 'kette', title: 'Altes Ritzel ausmessen: Modul, Umfangskraft, Drehmoment', src: 'Kreativ · Nur Text, Modulreihe nach Tabellenbuch S. 267',
  gen: erst<P26>({ z1: 24, z2: 60, mo: 2.5, ab: 0.3, M: 45 }, () => { const mo = pick([1.5, 2, 2.5, 3, 4]); return { z1: pick([18, 20, 22, 24, 25]), z2: pick([45, 50, 60, 72]), mo, ab: pick([0.2, 0.3, 0.4]), M: pick([10, 15, 20]) * mo }; }),
  text: (p) => `Von einem alten Getriebe gibt es keine Zeichnung. Du zählst am Ritzel ${p.z1} Zähne und am grossen Rad ${p.z2} Zähne. Mit dem Messschieber misst du aussen am Ritzel (Kopfkreis) ${l(`d_a = ${fmt(w26(p).da, 1)} mm`)}. Die Zahnköpfe sind etwas abgenutzt. Die Räder sind geradverzahnt. Mach eine Skizze mit Kopfkreis und Teilkreis. a) Welchen Modul rechnest du aus deiner Messung? (d_a = m · (z + 2)) b) Welcher genormte Modul war es wohl? Such die Modulreihe für Stirnräder im Tabellenbuch. c) Teilkreisdurchmesser des Ritzels? d) Umfangskraft, wenn das Ritzel mit ${m(`M_1 = ${fmt(p.M)} N·m`)} treibt? e) Drehmoment M_2 am grossen Rad (ohne Verluste)?`,
  asks: (p) => {
    const w = w26(p);
    return [
      { k: 'a) Modul aus Messung', unit: 'mm', v: w.mM, tol: 0.006, d: 2 },
      { k: 'b) genormter Modul', unit: 'mm', v: p.mo, exakt: true, d: 1 },
      { k: 'c) d_1', unit: 'mm', v: w.d1, tol: 0.002, d: 1 },
      { k: 'd) F_u', unit: 'N', v: w.Fu },
      { k: 'e) M_2', unit: 'N·m', v: w.M2 },
    ];
  },
  fehler: (p) => {
    const w = w26(p);
    return [
      { ask: 0, v: w.da / p.z1, msg: 'd_a ist der Kopfkreis, nicht der Teilkreis. Teile durch z + 2.' },
      { ask: 2, v: w.da, msg: 'Das ist der gemessene Kopfkreis. Die Umfangskraft wirkt am Teilkreis d = m · z.' },
      { ask: 2, v: p.mo * p.z2, msg: 'Das ist der Teilkreis vom grossen Rad. Gefragt ist das Ritzel.' },
      { ask: 3, v: w.Fu / 2, msg: 'Der Hebelarm ist der Radius d : 2, nicht der Durchmesser.' },
      { ask: 4, v: (p.M * p.z1) / p.z2, msg: 'Übersetzung verkehrt. Das grosse Rad dreht langsamer und hat das grössere Drehmoment.' },
      { ask: 4, v: p.M, msg: 'Die Umfangskraft ist an beiden Rädern gleich, das Drehmoment nicht. Der Hebelarm ist grösser.' },
    ];
  },
  tipps: () => [
    'd_a = m · (z + 2) nach m umstellen. Das Resultat ist wegen der Abnutzung etwas zu klein.',
    'Tabellenbuch, Antriebselemente, «Modulreihe für Stirnräder»: Nimm den nächsten genormten Wert.',
    'd_1 = m · z_1, F_u = 2 · M_1 : d_1 (d_1 in m), M_2 = M_1 · z_2 : z_1.',
  ],
  loesung: (p) => {
    const w = w26(p);
    return [
      `Formel ohne Zahlen: ${eq('m = ' + l('d_a') + ' : (z + 2)')}, ${eq(l('d_1') + ' = m · z_1')}, ${eq(f('F_u') + ' = 2 · ' + m('M_1') + ' : ' + l('d_1'))}`,
      `a) ${eq(`m = ${fmt(w.da, 1)} mm : (${p.z1} + 2) = <b>${fmt(w.mM, 2)} mm</b>`)}`,
      `b) Nächster Wert in der Modulreihe: <b>m = ${fmt(p.mo, 1)} mm</b>. Neu war der Kopfkreis ${fmt(p.mo * (p.z1 + 2), 1)} mm.`,
      `c) ${eq(l('d_1') + ` = ${fmt(p.mo)} mm · ${p.z1} = ` + l(`<b>${fmt(w.d1)} mm</b>`))}`,
      `d) ${eq(f('F_u') + ` = 2 · ${fmt(p.M)} N·m : ${fmt(w.d1 / 1000, 4)} m = ` + f(`<b>${fmt(w.Fu, 0)} N</b>`))}`,
      `e) ${eq(m('M_2') + ` = ${fmt(p.M)} N·m · ${p.z2} : ${p.z1} = ` + m(`<b>${fmt(w.M2)} N·m</b>`))}`,
      'Merke: Zähne zählen und Kopfkreis messen reicht, um ein Zahnrad zu bestimmen. Gerechnet wird dann mit dem Teilkreis.',
    ];
  },
  loesungsbild: (p) => A.ritzelRad(p, { da: 'd_a', d: 'd_1', Fu: 'F_u', M1: 'M_1', M2: 'M_2' }),
});

// ---------- u27: Velobremse, zwei Hebelarme an einer Achse, nur Text ----------
type P27 = { D: number; d: number; dn: number; FB: number };
const U27: Task = task<P27>({
  id: 'u27', karte: 'umfang', stufe: 2, familie: 'waswaere', title: 'Bremsscheibe am Velo: Lohnt sich die grössere?', src: 'Kreativ · Nur Text, Skizze selbst machen',
  gen: erst<P27>({ D: 700, d: 145, dn: 188, FB: 180 }, () => { const [d, dn] = pick([[125, 145], [145, 165], [145, 188], [165, 188]]); return { D: pick([650, 700, 720]), d, dn, FB: pick([120, 150, 180, 220]) }; }),
  text: (p) => `Beim Bremsen wirkt zwischen Strasse und Reifen eines Velos die Bremskraft ${f(`F_B = ${p.FB} N`)}. Das Rad hat aussen ${l(`${p.D} mm`)} Durchmesser. Auf der Nabe sitzt eine Bremsscheibe. Die Beläge greifen auf einem Kreis mit ${l(`${p.d} mm`)} Durchmesser an. Das Rad dreht sich gleichmässig weiter, die zwei Drehmomente sind also im Gleichgewicht. Mach eine Skizze von der Seite. a) Welches Drehmoment muss die Bremse aufbringen? b) Wie gross ist die Reibungskraft an der Scheibe? c) Du montierst eine grössere Scheibe, Reibkreis ${l(`${p.dn} mm`)}. Du bremst mit der gleichen Kraft am Hebel, die Reibungskraft an der Scheibe bleibt also gleich. Welche Bremskraft wirkt jetzt am Reifen? d) Wie viel Prozent mehr ist das?`,
  asks: (p) => [
    { k: 'a) M', unit: 'N·m', v: (p.FB * p.D) / 2000 },
    { k: 'b) F_R an der Scheibe', unit: 'N', v: (p.FB * p.D) / p.d },
    { k: 'c) F_B neu', unit: 'N', v: (p.FB * p.dn) / p.d },
    { k: 'd) mehr Bremskraft', unit: '%', v: (p.dn / p.d - 1) * 100, tol: 0.03, d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: (p.FB * p.D) / 1000, msg: 'Der Hebelarm ist der Radius, nicht der Durchmesser.' },
    { ask: 0, v: (p.FB * p.d) / 2000, msg: 'F_B wirkt aussen am Reifen. Nimm den Radius des Rades.' },
    { ask: 1, v: p.FB, msg: 'Gleich ist das Drehmoment, nicht die Kraft. Die Scheibe hat den viel kleineren Hebelarm.' },
    { ask: 1, v: (p.FB * p.d) / p.D, msg: 'Verkehrt: Kleiner Hebelarm braucht die grössere Kraft.' },
    { ask: 2, v: (p.FB * p.d) / p.dn, msg: 'Verkehrt: Die grössere Scheibe gibt mehr Drehmoment, also mehr Bremskraft.' },
    { ask: 3, v: (1 - p.d / p.dn) * 100, msg: 'Bezugswert ist die alte Bremskraft: Zunahme durch alten Wert teilen.' },
  ],
  tipps: () => [
    'Am gleichen Rad wirken zwei Kräfte auf zwei Kreisen: aussen die Strasse, innen die Bremse.',
    'Beide Drehmomente sind gleich gross: F_B · D : 2 = F_R · d : 2.',
    'c) F_R aus b) bleibt. Rechne mit dem neuen Reibkreis zurück zum Reifen.',
  ],
  loesung: (p) => {
    const FR = (p.FB * p.D) / p.d;
    return [
      `Formel ohne Zahlen: ${eq(m('M') + ' = ' + f('F_B') + ' · ' + l('D') + ' : 2 = ' + f('F_R') + ' · ' + l('d') + ' : 2')}`,
      `a) ${eq(m('M') + ` = ${p.FB} N · ${fmt(p.D / 1000)} m : 2 = ` + m(`<b>${fmt((p.FB * p.D) / 2000)} N·m</b>`))}`,
      `b) ${eq(f('F_R') + ` = 2 · ${fmt((p.FB * p.D) / 2000)} N·m : ${fmt(p.d / 1000, 3)} m = ` + f(`<b>${fmt(FR, 0)} N</b>`))}`,
      `c) ${eq(f('F_B') + ` = ${fmt(FR, 0)} N · ${p.dn} mm : ${p.D} mm = ` + f(`<b>${fmt((p.FB * p.dn) / p.d, 0)} N</b>`))}`,
      `d) ${eq(`(${p.dn} − ${p.d}) : ${p.d} · 100 % = <b>${fmt((p.dn / p.d - 1) * 100, 1)} %</b>`)}`,
      'Für d) brauchst du weder Kraft noch Raddurchmesser. Es zählt nur das Verhältnis der zwei Reibkreise.',
    ];
  },
  loesungsbild: (p) => A.radBremse({ D: p.D, d: p.d }, { FR: 'F_R', FB: 'F_B' }),
});

// ---------- u28: Drehmoment-Kennlinie eines Motors mit Riemen ----------
type P28 = { k: number; d: number; g: number; o: number[][] };
const ZU = ['nur in der Nähe vom Kippmoment', 'beim Anlaufen und beim Kippmoment', 'bei keiner Drehzahl der Kennlinie'];
const U28: Task = task<P28>({
  id: 'u28', karte: 'umfang', stufe: 3, familie: 'bild', title: 'Motorkennlinie: Wann rutscht der Riemen?', src: 'Kreativ · Kennlinie mit eigenen Werten',
  gen: erst<P28>({ k: 1, d: 100, g: 36, o: ord(3) }, () => ({ k: pick([1, 2]), d: pick([80, 100, 120]), g: pick([24, 36, 48]), o: ord(3) })),
  draw: (p) => A.motorKennlinie(p.k),
  loesungsbild: (p) => A.motorKennlinie(p.k, p.g * p.k),
  text: (p) => `Das Diagramm zeigt das Drehmoment eines Motors über der Drehzahl, vom Einschalten bis zum Leerlauf. Der höchste Punkt heisst Kippmoment. Auf der Motorwelle sitzt eine Riemenscheibe mit ${l(`d = ${p.d} mm`)}. Der Riemen kann höchstens ${f(`F_u = ${fmt((2 * p.g * p.k) / p.d, 2)} kN`)} übertragen. a) Drehmoment beim Einschalten (n = 0)? b) Kippmoment? c) Umfangskraft beim Kippmoment? d) Ab welchem Drehmoment rutscht der Riemen? e) Wo rutscht der Riemen, wenn der Motor sein ganzes Drehmoment abgeben muss?`,
  asks: (p) => {
    const z = p.g === 24 ? 1 : p.g === 36 ? 0 : 2;
    return [
      { k: 'a) M bei n = 0', unit: 'N·m', v: 30 * p.k, tol: 0.03 },
      { k: 'b) Kippmoment', unit: 'N·m', v: 45 * p.k, tol: 0.03 },
      { k: 'c) F_u beim Kippmoment', unit: 'N', v: (90000 * p.k) / p.d, tol: 0.03, d: 0 },
      { k: 'd) M an der Grenze', unit: 'N·m', v: p.g * p.k },
      W('e) er rutscht', p.o[0], ZU[z], ZU.filter((_, i) => i !== z).map((x) => [x, `Die Grenze liegt bei ${p.g * p.k} N·m. Vergleiche mit ${30 * p.k} N·m beim Einschalten und ${45 * p.k} N·m beim Kippmoment.`] as [string, string])),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: 26 * p.k, msg: 'Das ist der tiefste Punkt nach dem Einschalten. Lies ganz links bei n = 0 ab.' },
    { ask: 1, v: 30 * p.k, msg: 'Das ist das Drehmoment beim Einschalten. Das Kippmoment ist der höchste Punkt.' },
    { ask: 2, v: (45000 * p.k) / p.d, msg: 'Der Hebelarm ist der Radius d : 2.' },
    { ask: 2, v: (90 * p.k) / p.d, msg: 'd zuerst in m umrechnen, dann passt N·m : m = N.' },
    { ask: 3, v: 2 * p.g * p.k, msg: 'Der Hebelarm ist der Radius: M = F_u · d : 2.' },
  ],
  tipps: () => [
    'Links an der Achse steht das Drehmoment beim Einschalten. Achte auf die Teilung der Achse.',
    'F_u = 2 · M : d mit d in m. Umgekehrt M = F_u · d : 2.',
    'e) Zeichne bei der Grenze aus d) eine waagrechte Linie ins Diagramm. Wo liegt die Kennlinie darüber?',
  ],
  loesung: (p) => {
    const z = p.g === 24 ? 1 : p.g === 36 ? 0 : 2;
    return [
      `Formel ohne Zahlen: ${eq(f('F_u') + ' = 2 · ' + m('M') + ' : ' + l('d'))} und ${eq(m('M') + ' = ' + f('F_u') + ' · ' + l('d') + ' : 2')}`,
      `a) Abgelesen: <b>${30 * p.k} N·m</b>`,
      `b) Höchster Punkt: <b>${45 * p.k} N·m</b>`,
      `c) ${eq(f('F_u') + ` = 2 · ${45 * p.k} N·m : ${fmt(p.d / 1000)} m = ` + f(`<b>${fmt((90000 * p.k) / p.d, 0)} N</b>`))}`,
      `d) ${eq(m('M') + ` = ${fmt((2000 * p.g * p.k) / p.d, 0)} N · ${fmt(p.d / 1000)} m : 2 = ` + m(`<b>${p.g * p.k} N·m</b>`))}`,
      `e) Waagrechte Linie bei ${p.g * p.k} N·m: ${z === 0 ? `Beim Einschalten (${30 * p.k} N·m) hält der Riemen. Beim Kippmoment (${45 * p.k} N·m) nicht.` : z === 1 ? 'Einschalten und Kippmoment liegen darüber.' : 'Die ganze Kennlinie liegt darunter.'} Er rutscht <b>${ZU[z]}</b>.`,
      'Im normalen Betrieb rechts auf der steilen Flanke ist das Drehmoment kleiner. Ein rutschender Riemen schützt den Motor kurz, wird aber heiss und verschleisst.',
    ];
  },
});

// ---------- u29: Stufenscheiben der Bohrmaschine, Tabelle ----------
const ST = { d1: [60, 80, 100, 120], d2: [150, 130, 110, 90] };
type P29 = { M: number; n: number; soll: number; o: number[][] };
const w29 = (p: P29) => { const M2 = ST.d1.map((d, i) => (p.M * ST.d2[i]) / d), n2 = ST.d1.map((d, i) => (p.n * d) / ST.d2[i]); let st = 0; M2.forEach((x, i) => { if (x >= p.soll) st = i; }); return { M2, n2, st }; };
const U29: Task = task<P29>({
  id: 'u29', karte: 'getriebe', stufe: 2, familie: 'kette', title: 'Stufenscheiben: Welche Stufe passt zum Bohrer?', src: 'Kreativ · Tabelle auswerten',
  gen: erst<P29>({ M: 5, n: 1400, soll: 7, o: ord(4) }, () => {
    for (;;) {
      const p = { M: pick([4, 5, 7.5, 10]), n: pick([900, 1400]), soll: pick([4, 5, 6, 7, 9, 10, 12, 15, 20]), o: ord(4) }, w = w29(p);
      if (w.M2[0] > p.soll * 1.05 && w.M2.every((x) => Math.abs(x / p.soll - 1) > 0.05)) return p;
    }
  }),
  draw: () => A.stufen(ST.d1, ST.d2),
  loesungsbild: (p) => A.stufen(ST.d1, ST.d2, w29(p).st),
  text: (p) => `Eine Tischbohrmaschine hat zwei Stufenscheiben. Den Riemen legst du von Hand auf eine der vier Stufen.${tab(['Stufe', 'd_1 Motor', 'd_2 Spindel'], ST.d1.map((d, i) => [String(i + 1), `${d} mm`, `${ST.d2[i]} mm`]))}Der Motor gibt immer ${m(`M_1 = ${fmt(p.M)} N·m`)} bei n_1 = ${p.n}/min ab. Verluste vernachlässigen. a) Umfangskraft im Riemen auf Stufe 1? b) Drehmoment an der Spindel auf Stufe 1? c) Ein grosser Bohrer braucht mindestens ${m(`${p.soll} N·m`)}. Die Spindel soll dabei so schnell wie möglich drehen. Welche Stufe wählst du? d) Wie schnell dreht die Spindel dann?`,
  asks: (p) => {
    const w = w29(p);
    return [
      { k: 'a) F_u Stufe 1', unit: 'N', v: (2000 * p.M) / ST.d1[0] },
      { k: 'b) M_2 Stufe 1', unit: 'N·m', v: w.M2[0] },
      { kind: 'choice', k: 'c) Stufe', opts: ['Stufe 1', 'Stufe 2', 'Stufe 3', 'Stufe 4'], a: w.st, why: w.M2.map((x, i) => (i === w.st ? undefined : x < p.soll ? `Dort hat die Spindel nur ${fmt(x, 1)} N·m. Das ist zu wenig.` : `Das Drehmoment reicht (${fmt(x, 1)} N·m), aber eine andere Stufe reicht auch und dreht schneller.`)) },
      { k: 'd) n_2', unit: '1/min', v: w.n2[w.st], d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w29(p);
    return [
      { ask: 0, v: (1000 * p.M) / ST.d1[0], msg: 'Der Hebelarm ist der Radius d_1 : 2.' },
      { ask: 0, v: (2000 * p.M) / ST.d2[0], msg: 'M_1 wirkt an der Motorscheibe. Nimm d_1.' },
      { ask: 1, v: (p.M * ST.d1[0]) / ST.d2[0], msg: 'Verkehrt: Die grössere Scheibe hat das grössere Drehmoment.' },
      { ask: 3, v: (p.n * ST.d2[w.st]) / ST.d1[w.st], msg: 'Verkehrt: Mehr Drehmoment heisst weniger Drehzahl. n_2 = n_1 · d_1 : d_2.' },
    ];
  },
  tipps: () => [
    'F_u ist an beiden Scheiben gleich: F_u = 2 · M_1 : d_1.',
    'M_2 = F_u · d_2 : 2 oder kurz M_2 = M_1 · d_2 : d_1. Rechne das für alle vier Stufen.',
    'c) Alle Stufen streichen, die zu wenig Drehmoment haben. Von den übrigen die schnellste nehmen. n_2 = n_1 · d_1 : d_2.',
  ],
  loesung: (p) => {
    const w = w29(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F_u') + ' = 2 · ' + m('M_1') + ' : ' + l('d_1'))}, ${eq(m('M_2') + ' = ' + m('M_1') + ' · ' + l('d_2') + ' : ' + l('d_1'))}, ${eq('n_2 = n_1 · ' + l('d_1') + ' : ' + l('d_2'))}`,
      `a) ${eq(f('F_u') + ` = 2 · ${fmt(p.M)} N·m : 0,06 m = ` + f(`<b>${fmt((2000 * p.M) / 60, 0)} N</b>`))}`,
      `b) ${eq(m('M_2') + ` = ${fmt(p.M)} N·m · 150 : 60 = ` + m(`<b>${fmt(w.M2[0], 1)} N·m</b>`))}`,
      tab(['Stufe', 'M_2 in N·m', 'n_2 in 1/min'], w.M2.map((x, i) => [i === w.st ? `<b>${i + 1}</b>` : String(i + 1), fmt(x, 1), fmt(w.n2[i], 0)])),
      `c) Mindestens ${p.soll} N·m und möglichst schnell: <b>Stufe ${w.st + 1}</b>`,
      `d) ${eq(`n_2 = ${p.n}/min · ${ST.d1[w.st]} : ${ST.d2[w.st]} = <b>${fmt(w.n2[w.st], 0)}/min</b>`)}`,
      'Warnung: Den Riemen nur umlegen, wenn die Maschine ausgeschaltet und gegen Einschalten gesichert ist.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([U26, U27, U28, U29]);
