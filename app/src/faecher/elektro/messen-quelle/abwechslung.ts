// Abwechslung Runde 2 (22.12.2026): Messwert-Tabelle, Messbrücke mit eigener Skizze, Spannungsreihe aus dem Tabellenbuch, Einfluss des Messgeräts.
// Tabellenbuch Metall (Ausgabe 2022): Stoffwerte S. 124, elektrochemische Spannungsreihe S. 210. Nachgerechnet in tests/abwechslung2-a02-leistung-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm } from '../leistung/bilder-ap';
import { RHO_CU, RHO_TB } from '../grundgroessen/stoffwerte';
import { bruecke, zellenReihe } from './bilder';
import { teilerMitMesser } from './bilder-abwechslung';

const EIGEN = 'Eigene Aufgabe';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- wsq23: derselbe Akku warm und kalt (al20 vergleicht alte und neue Batterie) ----------
type P23 = { Ra: number; Rb: number; tausch: boolean; i: number; o: number[][] };
const IS = [0, 2, 4, 6, 8], UA = 12.8, UB = 12.6, UMIN = 10.5;
const w23 = (p: P23) => ({ a: IS.map((i) => UA - i * p.Ra), b: IS.map((i) => UB - i * p.Rb), Imax: (UB - UMIN) / p.Rb, Pi: p.i * p.i * p.Rb });
const WSQ23: Task = task<P23>({
  id: 'wsq23', karte: 'quelle', stufe: 2, familie: 'kette', title: 'Akku-Bohrmaschine im Winter', src: `${EIGEN}, eigene Messwerte`,
  gen: erst<P23>({ Ra: 0.05, Rb: 0.3, tausch: false, i: 6, o: ord(4) }, () => ({ Ra: pick([0.04, 0.05, 0.06]), Rb: pick([0.25, 0.3, 0.35]), tausch: pick([true, false]), i: pick([4, 6]), o: ord(4) })),
  text: (p) => { const w = w23(p), [x, y] = p.tausch ? [w.b, w.a] : [w.a, w.b]; return `Der volle Akku einer Akku-Bohrmaschine wird zweimal am Prüfgerät belastet: einmal in der Halle bei 20 °C, einmal draussen bei −15 °C. Bei Kälte läuft die chemische Reaktion im Akku langsamer, der Strom kommt schwerer heraus. Du misst die Klemmenspannung U:${tab(['I in A', 'U Reihe 1 in V', 'U Reihe 2 in V'], IS.map((i, k) => [String(i), fmt(x[k]), fmt(y[k])]))}a) Welche Messreihe ist von draussen? b) Wie gross ist der Innenwiderstand R_i des kalten Akkus in mΩ? c) Die Bohrmaschine schaltet unter ${l(fmt(UMIN) + ' V')} ab. Bei welchem Strom passiert das in der Kälte? d) Welche Leistung wird im kalten Akku bei ${f(p.i + ' A')} zu Wärme? e) Was ändert die Kälte am Akku?`; },
  asks: (p) => { const w = w23(p), r = p.tausch ? 0 : 1; return [
    { kind: 'choice', k: 'a) draussen', opts: ['Reihe 1', 'Reihe 2'], a: r, why: [0, 1].map((i) => (i === r ? undefined : 'Vergleiche, wie stark U von 0 A bis 8 A sinkt. In dieser Reihe verliert der Akku weniger Spannung, der Strom kommt leicht heraus.')) },
    { k: 'b) R_i', unit: 'mΩ', v: p.Rb * 1000 },
    { k: 'c) I', unit: 'A', v: w.Imax },
    { k: 'd) P_i', unit: 'W', v: w.Pi },
    W('e) In der Kälte', p.o[0], 'U_0 fast gleich, R_i deutlich grösser', [
      ['U_0 fast gleich, R_i deutlich kleiner', 'Bei kleinem R_i bricht die Spannung kaum ein. So ist es in der warmen Halle.'],
      ['U_0 deutlich kleiner, R_i fast gleich', 'Schau die Zeile 0 A an: Die Leerlaufspannungen sind fast gleich.'],
      ['U_0 deutlich grösser, R_i fast gleich', 'Schau die Zeile 0 A an: Die Leerlaufspannungen sind fast gleich.'],
    ]),
  ]; },
  fehler: (p) => { const w = w23(p); return [
    { ask: 1, v: p.Rb, msg: 'Das ist der Wert in Ω. Gefragt sind mΩ.' },
    { ask: 1, v: p.Ra * 1000, msg: 'Das ist der Wert in der warmen Halle.' },
    { ask: 1, v: (w.b[4] / 8) * 1000, msg: 'U : I gibt den Widerstand der Last. Für R_i brauchst du die Änderung: ΔU : ΔI.' },
    { ask: 2, v: UMIN / p.Rb, msg: 'Am Innenwiderstand liegt nur der Unterschied U_0 − U.' },
    { ask: 3, v: p.i * w.b[IS.indexOf(p.i)], msg: 'Das ist die Leistung an der Bohrmaschine. Im Akku gilt P_i = I² · R_i.' },
  ]; },
  tipps: () => ['Zeichne die Werte als U-I-Diagramm. Die steilere Gerade gehört zum grösseren R_i.', 'R_i = ΔU : ΔI, zum Beispiel aus der ersten und der letzten Zeile.', 'c) I = (U_0 − U) : R_i. d) P_i = I² · R_i.'],
  loesung: (p) => { const w = w23(p), n = p.tausch ? 1 : 2; return [
    `Formel ohne Zahlen: ${eq('R_i = ΔU : ΔI')}, ${eq(`${m('I')} = (${l('U_0')} − ${l('U')}) : R_i`)}, ${eq(`P_i = ${m('I')}² · R_i`)}`,
    `a) Von 0 A bis 8 A sinkt U in der warmen Halle nur um ${fmt(UA - w.a[4])} V, in <b>Reihe ${n}</b> um ${fmt(UB - w.b[4])} V. Dort kommt der Strom schwerer heraus, das ist die Kälte.`,
    `b) ${eq(`R_i = (12,6 − ${fmt(w.b[4])}) V : 8 A = ${fmt(p.Rb)} Ω = <b>${fmt(p.Rb * 1000)} mΩ</b>`)}`,
    `c) ${eq(`I = (12,6 − 10,5) V : ${fmt(p.Rb)} Ω = <b>${fmt(w.Imax)} A</b>`)}`,
    `d) ${eq(`P_i = (${p.i} A)² · ${fmt(p.Rb)} Ω = <b>${fmt(w.Pi)} W</b>`)}. In der Halle sind es nur ${fmt(p.i * p.i * p.Ra)} W.`,
    'e) Ohne Last sind beide Reihen fast gleich. Erst unter Last zeigt sich der <b>grosse Innenwiderstand</b>. Darum den Akku im Winter warm lagern und erst zum Bohren einsetzen.',
  ]; },
  loesungsbild: (p) => { const w = w23(p); return diagramm({
    titel: 'Kennlinien des Akkus warm und kalt', x: [0, 8, 1], y: [9, 13, 0.5, 2], xn: 'I in A', yn: 'U in V (Achse beginnt bei 9)',
    kurven: [
      { pts: IS.map((i, k) => [i, w.a[k]]), farbe: C_GUT, name: 'Halle, 20 °C', nx: 4.6, ny: w.a[4] - 0.42 },
      { pts: IS.map((i, k) => [i, w.b[k]]), farbe: C_ALT, name: 'draussen, −15 °C', nx: 0.4, ny: 10.4 },
    ],
    punkte: IS.slice(1).flatMap((i, k) => [{ x: i, y: w.a[k + 1] }, { x: i, y: w.b[k + 1] }]),
  }); },
});
const C_GUT = '#2e7d4f', C_ALT = '#c2185b';

// ---------- wsq24: Messbrücke mit Schleifdraht, Drahtrolle ausmessen, ρ aus dem Tabellenbuch ----------
type P24 = { a: number; RN: number; A: number; U: number; o: number[][] };
const w24 = (p: P24) => { const Rx = (p.RN * p.a) / (1000 - p.a); return { Rx, L: (Rx * p.A) / RHO_TB.Cu }; };
const WSQ24: Task = task<P24>({
  id: 'wsq24', karte: 'bruecke', stufe: 3, familie: 'umgekehrt', title: 'Wie viel Draht ist noch auf der Rolle?', src: `${EIGEN}, ρ nach Tabellenbuch Metall, S. 124`,
  gen: erst<P24>({ a: 450, RN: 10, A: 0.5, U: 4, o: ord(3) }, () => ({ a: pick([360, 400, 450, 480, 520, 550, 600]), RN: pick([5, 10]), A: pick([0.2, 0.5, 0.75]), U: pick([2, 4, 6]), o: ord(3) })),
  text: (p) => { return `Auf einer Rolle ist noch Kupferdraht mit A = ${fmt(p.A)} mm². Du willst die Länge wissen, ohne abzuwickeln. Du baust eine Messbrücke an ${l('U = ' + p.U + ' V')}: Im linken Zweig liegen die Rolle R_x (oben) und ein bekannter Widerstand R_N = ${p.RN} Ω (unten) in Reihe. Den rechten Zweig bildet ein blanker Messdraht mit ${l('1000 mm')} Länge. Auf ihm schiebst du einen Schleifkontakt. Der Spannungsmesser liegt zwischen der Mitte des linken Zweigs und dem Schleifkontakt. Er zeigt 0 V, wenn das <b>obere</b> Drahtstück ${l('a = ' + p.a + ' mm')} lang ist. Skizziere zuerst die Schaltung. ρ von Kupfer holst du aus dem Tabellenbuch (Stoffwerte von festen Stoffen). a) Wie gross ist R_x? b) ρ von Kupfer? c) Wie lang ist der Draht auf der Rolle? d) Was ändert sich am Abgleich, wenn du einen dickeren Messdraht nimmst?`; },
  asks: (p) => { const w = w24(p); return [
    { k: 'a) R_x', unit: 'Ω', v: w.Rx },
    { k: 'b) ρ_Cu', unit: 'Ω·mm²/m', v: RHO_TB.Cu, exakt: true, d: 4 },
    { k: 'c) Länge', unit: 'm', v: w.L },
    W('d) Dickerer Messdraht', p.o[0], 'Nichts, das Verhältnis der Längen bleibt gleich', [
      ['a wird grösser, weil der Draht weniger Widerstand hat', 'Beide Drahtstücke werden im gleichen Verhältnis kleiner. Das Verhältnis bleibt.'],
      ['a wird kleiner, weil der Draht mehr Strom führt', 'Der Strom im Messdraht ist grösser, aber die Spannung teilt sich gleich auf.'],
    ]),
  ]; },
  fehler: (p) => { const w = w24(p); return [
    { ask: 0, v: (p.RN * (1000 - p.a)) / p.a, msg: 'Verhältnis verkehrt. R_x liegt oben, also gehört dazu das obere Drahtstück a.' },
    { ask: 0, v: (p.RN * p.a) / 1000, msg: 'Nicht durch die ganze Länge teilen. R_N gehört zum unteren Stück: 1000 mm − a.' },
    { ask: 1, v: 0.0178 /* Rechenbuch */, msg: '0,0178 steht im Rechenbuch. Gerechnet wird mit dem Tabellenbuch.' },
    { ask: 2, v: w.L / 2, msg: 'Hier gibt es keinen Hin- und Rückleiter. Der Draht liegt nur einmal im Kreis.' },
  ]; },
  tipps: () => ['0 V heisst: Beide Zweige teilen die Spannung im gleichen Verhältnis.', 'Beim Messdraht ist der Widerstand proportional zur Länge: R_x : R_N = a : (1000 mm − a).', 'Länge aus R = ρ · l : A umstellen: l = R · A : ρ. Die Spannung U brauchst du nicht.'],
  loesung: (p) => { const w = w24(p); return [
    `Formel ohne Zahlen: ${eq(`R_x : R_N = ${l('a')} : ${l('b')}`)} und ${eq(`${l('l')} = R_x · A : ρ`)}`,
    `Unteres Drahtstück: ${eq(`b = 1000 mm − ${p.a} mm = ${1000 - p.a} mm`)}`,
    `a) ${eq(`R_x = ${p.RN} Ω · ${p.a} mm : ${1000 - p.a} mm = <b>${fmt(w.Rx)} Ω</b>`)}`,
    `b) Tabellenbuch, Kupfer: <b>ρ = ${RHO_CU} Ω·mm²/m</b>`,
    `c) ${eq(`l = ${fmt(w.Rx, 3)} Ω · ${fmt(p.A)} mm² : ${RHO_CU} Ω·mm²/m = <b>${fmt(w.L, 0)} m</b>`)}`,
    'd) Dicke, Werkstoff und auch die Spannung kürzen sich weg. Es zählt nur <b>das Verhältnis der Längen</b>. Das macht die Messbrücke so genau.',
  ]; },
  loesungsbild: (p) => bruecke({ namen: ['R_x', 'R_N', 'a', 'b'], r: [`${fmt(w24(p).Rx)} Ω`, `${p.RN} Ω`, `${p.a} mm`, `${1000 - p.a} mm`], uab: '0 V', teil: false }),
});

// ---------- wsq25: beste Metallpaarung aus der Spannungsreihe ----------
/** Normalpotenziale in V nach Tabellenbuch Metall S. 210. */
export const PHI: Record<string, [string, number]> = {
  Mg: ['Magnesium', -2.34], Al: ['Aluminium', -1.67], Zn: ['Zink', -0.76], Fe: ['Eisen', -0.44], Ni: ['Nickel', -0.25], Sn: ['Zinn', -0.14], Cu: ['Kupfer', 0.34], Ag: ['Silber', 0.8],
};
// Magnesium nur mit 5 V: Mit 3 V wären es 2 Zellen, das Lösungsbild zeigt aber mindestens 3.
type P25 = { m: string[]; U: number; o: number[][] };
const w25 = (p: P25) => {
  const s = [...p.m].sort((a, b) => PHI[a][1] - PHI[b][1]), un = s[0], ed = s[s.length - 1], U = PHI[ed][1] - PHI[un][1];
  return { un, ed, U, Uz: 0.6 * U, n: Math.ceil(p.U / (0.6 * U) - 1e-9), s };
};
/** Zwei Antworten, die richtige steht abwechselnd oben und unten. */
const paar = (oben: boolean, ok: string, falsch: string, why: string) => (oben ? { opts: [ok, falsch], a: 0, why: [undefined, why] } : { opts: [falsch, ok], a: 1, why: [why, undefined] });
const vz = (x: number) => (x > 0 ? '+' : '−') + fmt(Math.abs(x));
const WSQ25: Task = task<P25>({
  id: 'wsq25', karte: 'galvanisch', stufe: 2, familie: 'umgekehrt', title: 'Batterie bauen: Welche zwei Metalle?', src: `${EIGEN}, Potenziale nach Tabellenbuch Metall, S. 210`,
  gen: erst<P25>({ m: ['Fe', 'Cu', 'Zn', 'Sn'], U: 3, o: ord(4) }, () => { const m = pick([['Fe', 'Cu', 'Zn', 'Sn'], ['Ni', 'Cu', 'Fe', 'Sn'], ['Ag', 'Zn', 'Cu', 'Fe'], ['Sn', 'Mg', 'Cu', 'Ni'], ['Zn', 'Ni', 'Fe', 'Ag']]); return { m, U: m.includes('Mg') ? 5 : pick([3, 5]), o: ord(4) }; }),
  text: (p) => `In der Schublade liegen Blechstreifen aus ${p.m.slice(0, 3).map((x) => PHI[x][0]).join(', ')} und ${PHI[p.m[3]][0]}. Du baust damit Zellen: zwei verschiedene Streifen in einer leitenden Flüssigkeit. Hol die Normalpotenziale im Tabellenbuch (Korrosion, elektrochemische Spannungsreihe). a) Welche zwei Metalle geben die grösste Spannung? b) Wie gross ist sie nach den Tabellenwerten? c) Welches der zwei Metalle ist der Minuspol und löst sich auf? d) Im Betrieb liefert jede Zelle nur 60 % des Tabellenwerts (Annahme). Du brauchst mindestens ${l(p.U + ' V')}. Skizziere die Zellen in Reihe. Wie viele Zellen braucht es?`,
  asks: (p) => {
    const w = w25(p), n = (x: string) => PHI[x][0], falsch = [[w.s[1], w.ed], [w.un, w.s[2]], [w.s[1], w.s[2]]];
    return [
      W('a) Metalle', p.o[0], `${n(w.un)} und ${n(w.ed)}`, falsch.map(([a, b]) => [`${n(a)} und ${n(b)}`, `Das gibt nur ${fmt(PHI[b][1] - PHI[a][1])} V. Die grösste Spannung geben die zwei, die in der Reihe am weitesten auseinander liegen.`] as [string, string])),
      { k: 'b) U', unit: 'V', v: w.U, exakt: true, d: 2 },
      { kind: 'choice', k: 'c) Minuspol', ...paar(p.o[0][0] % 2 === 0, n(w.un), n(w.ed), `${n(w.ed)} ist edler (${vz(PHI[w.ed][1])} V). Der edlere Streifen ist der Pluspol.`) },
      { k: 'd) Anzahl Zellen', unit: '', v: w.n, exakt: true, d: 0 },
    ];
  },
  fehler: (p) => { const w = w25(p), falsch = Math.abs(PHI[w.ed][1] + PHI[w.un][1]); return [
    ...(falsch > 0 ? [{ ask: 1, v: falsch, msg: 'Vorzeichen beachten: Minus ein negativer Wert gibt plus. U = φ_edel − φ_unedel.' }] : []),
    { ask: 3, v: Math.ceil(p.U / w.U - 1e-9), msg: 'Unter Last hat eine Zelle nur 60 % der Tabellenspannung.' },
    { ask: 3, v: w.n - 1, msg: 'Damit bist du knapp unter der nötigen Spannung. Immer aufrunden.' },
  ].filter((e) => e.v > 0); },
  tipps: () => ['Suche in der Spannungsreihe das edelste und das unedelste der vier Metalle.', 'U = φ_edel − φ_unedel. Ein negativer Wert wird dabei addiert.', 'Zellenspannung im Betrieb = 0,6 · U. Anzahl = nötige Spannung : Zellenspannung, dann aufrunden.'],
  loesung: (p) => { const w = w25(p), n = (x: string) => PHI[x][0]; return [
    `Formel ohne Zahlen: ${eq(`${l('U')} = φ_edel − φ_unedel`)} und ${eq('n = U_nötig : (0,6 · U)')}`,
    `Tabellenbuch, geordnet: ${w.s.map((x) => `${n(x)} ${vz(PHI[x][1])} V`).join(', ')}`,
    `a) Am weitesten auseinander: <b>${n(w.un)} und ${n(w.ed)}</b>`,
    `b) ${eq(`U = ${vz(PHI[w.ed][1])} V − (${vz(PHI[w.un][1])} V) = <b>${fmt(w.U)} V</b>`)}`,
    `c) <b>${n(w.un)}</b> ist unedler. Es gibt Elektronen ab, ist der Minuspol und löst sich auf.`,
    `d) ${eq(`${p.U} V : (0,6 · ${fmt(w.U)} V) = ${fmt(p.U / w.Uz)}`)}, aufgerundet <b>${w.n} Zellen</b> in Reihe.`,
    'Gleiche Regel wie bei der Kontaktkorrosion: Das unedlere Metall wird zerstört.',
  ]; },
  loesungsbild: (p) => { const w = w25(p); return zellenReihe({ n: `${w.n} Zellen`, uz: `${fmt(w.Uz)} V`, U: `${fmt(w.n * w.Uz)} V` }); },
});

// ---------- wsq26: Das Messgerät verändert die Spannung ----------
type P26 = { U: number; R1: number; R2: number; Ri: number; o: number[][] };
const w26 = (p: P26) => { const ohne = (p.U * p.R2) / (p.R1 + p.R2), Rp = (p.R2 * p.Ri) / (p.R2 + p.Ri), mit = (p.U * Rp) / (p.R1 + Rp); return { ohne, Rp, mit, ab: ((ohne - mit) / ohne) * 100 }; };
const WSQ26: Task = task<P26>({
  id: 'wsq26', karte: 'messen', stufe: 3, familie: 'fehler', title: 'Warum zeigt das Messgerät zu wenig?', src: EIGEN,
  gen: erst<P26>({ U: 12, R1: 100, R2: 200, Ri: 200, o: ord(4) }, () => { const [R1, R2, Ri] = pick([[100, 200, 200], [100, 100, 100], [50, 100, 100], [200, 200, 100], [150, 300, 200]]); return { U: pick([12, 15, 24]), R1, R2, Ri, o: ord(4) }; }),
  text: (p) => `Zwei Widerstände liegen in Reihe an ${l('U = ' + p.U + ' V')}: R_1 = ${p.R1} kΩ (oben) und R_2 = ${p.R2} kΩ (unten). Du misst die Spannung an R_2 mit einem alten Zeigergerät. Sein Innenwiderstand ist R_iV = ${p.Ri} kΩ. Der angezeigte Wert ist viel kleiner als berechnet. Das Gerät ist aber nicht kaputt. Skizziere zuerst die Schaltung mit dem Messgerät als Widerstand. a) Wie gross ist die Spannung an R_2 ohne Messgerät? b) Wie gross ist der Ersatzwiderstand aus R_2 und R_iV? c) Welche Spannung zeigt das Gerät an? d) Um wie viel Prozent ist die Anzeige zu klein? e) Was hilft?`,
  asks: (p) => { const w = w26(p); return [
    { k: 'a) U_2 ohne Gerät', unit: 'V', v: w.ohne },
    { k: 'b) R_2 und R_iV', unit: 'kΩ', v: w.Rp },
    { k: 'c) Anzeige', unit: 'V', v: w.mit },
    { k: 'd) zu klein um', unit: '%', v: w.ab, tol: 0.02, d: 1 },
    W('e) Besser wird es mit …', p.o[0], 'einem Spannungsmesser mit grossem R_iV', [
      ['einem Spannungsmesser mit kleinem R_iV', 'Dann fliesst noch mehr Strom durch das Gerät. Der Fehler wird grösser.'],
      ['einem Spannungsmesser in Reihe zu R_2', 'Ein Spannungsmesser gehört immer parallel. In Reihe sperrt er fast den ganzen Strom.'],
      ['einer höheren Spannung U an der Schaltung', 'Der Fehler in Prozent bleibt gleich. Er hängt nur von den Widerständen ab.'],
    ]),
  ]; },
  fehler: (p) => { const w = w26(p); return [
    { ask: 0, v: (p.U * p.R1) / (p.R1 + p.R2), msg: 'Das ist die Spannung an R_1. Gefragt ist R_2.' },
    { ask: 1, v: p.R2 + p.Ri, msg: 'Das Gerät liegt parallel zu R_2, nicht in Reihe.' },
    { ask: 2, v: w.ohne, msg: 'So viel wäre es ohne Gerät. Rechne mit dem Ersatzwiderstand aus b).' },
    { ask: 3, v: ((w.ohne - w.mit) / w.mit) * 100, msg: 'Bezugswert ist die richtige Spannung aus a), nicht die Anzeige.' },
    { ask: 3, v: (w.mit / w.ohne) * 100, msg: 'So viel Prozent zeigt das Gerät noch an. Gefragt ist, was fehlt.' },
  ]; },
  tipps: () => ['Ein Spannungsmesser ist auch ein Widerstand. Er liegt parallel zu R_2.', 'Zuerst den Spannungsteiler ohne Gerät. Dann R_2 durch R_2 parallel R_iV ersetzen und nochmals rechnen.', 'U_2 = U · R : (R_1 + R), einmal mit R = R_2, einmal mit dem Ersatzwiderstand.'],
  loesung: (p) => { const w = w26(p); return [
    `Formel ohne Zahlen: ${eq(`${l('U_2')} = ${l('U')} · R_2 : (R_1 + R_2)`)} und ${eq('R_ers = R_2 · R_iV : (R_2 + R_iV)')}`,
    `a) ${eq(`U_2 = ${p.U} V · ${p.R2} kΩ : ${p.R1 + p.R2} kΩ = <b>${fmt(w.ohne)} V</b>`)}`,
    `b) ${eq(`R_ers = ${p.R2} · ${p.Ri} : (${p.R2} + ${p.Ri}) kΩ = <b>${fmt(w.Rp)} kΩ</b>`)}`,
    `c) ${eq(`U_2 = ${p.U} V · ${fmt(w.Rp)} kΩ : (${p.R1} + ${fmt(w.Rp)}) kΩ = <b>${fmt(w.mit)} V</b>`)}`,
    `d) ${eq(`(${fmt(w.ohne)} − ${fmt(w.mit)}) V : ${fmt(w.ohne)} V · 100 % = <b>${fmt(w.ab, 1)} %</b>`)}`,
    'e) Je <b>grösser R_iV</b>, desto weniger Strom geht durch das Gerät. Bei 10 MΩ wäre der Fehler hier nur etwa 1 % oder weniger.',
  ]; },
  loesungsbild: (p) => { const w = w26(p); return teilerMitMesser({ U: `${p.U} V`, R1: `${p.R1} kΩ`, R2: `${p.R2} kΩ`, RiV: `${p.Ri} kΩ`, U2: `${fmt(w.mit)} V` }); },
});

export const ABWECHSLUNG: Task[] = sauber([WSQ23, WSQ24, WSQ25, WSQ26]);
