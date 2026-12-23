// Paket «Zahnräder und Schneckentrieb» (ids mzr1 …). Vorlage: Normen-Auszug 2022, Kap. 8. Eigene Motive, nichts 1:1.
// Kegelrad K1105, Planetenrad K1106, Schneckenrad K1107, Schneckenwelle K1108. Formeln: TB S. 266–268, Nuten: TB S. 253, P9: NA Tab. 107/1.
import { task, type Begriff, type Formel, type Karte, type NumAsk, type Task, type TippStelle } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { eq, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mm } from '../passungen/aufgaben';
import { abmass, grenzmasse } from '../zeichnungen-lesen/daten';
import * as B from './raeder-bilder';

const reihen = (n = 5) => [...Array(n)].map(() => mische(5));
const ziehe = <T>(a: readonly T[], n: number): T[] => mischen(a).slice(0, n);
const ganz = (k: string, v: number, unit: string, d = 0): NumAsk => exaktNum({ k, unit, v, d });
/** Rechenwert mit enger Toleranz (etwa ±0,6 der letzten Stelle). */
const wert = (k: string, v: number, unit: string, d: number): NumAsk => ({ k, unit, v: +v.toFixed(d), d, tol: (0.6 * 10 ** -d) / Math.abs(v) });
const S = (n: number | string) => `nach NA 2022 S. ${n} (eigene Zeichnung)`;
const su = (x: number) => (x > 0 ? '+' : '−') + Math.abs(x);

// ================================================================= Kegelrad

export const KEGEL_MARKE: Record<B.KegelMarke, [string, string]> = {
  zahn: ['Zahn', 'Der Zahn ist nicht schraffiert. Darunter liegt die breite Fusslinie.'],
  teilkegel: ['Teilkegellinie', 'Schmale Strichpunktlinie durch die Zähne bis zur Achse.'],
  spitze: ['Kegelspitze', 'Hier treffen sich Teilkegellinien, Kopflinie und Fusslinie.'],
  nabe: ['Nabe', 'Der dicke Ring um die Bohrung. Er trägt den Zahnkranz.'],
  nut: ['Nabennut', 'Nur oben liegt zwischen Schraffur und Bohrung ein freier Streifen: die Nut.'],
  fase: ['Fase', 'Die kleine Schräge am Anfang der Bohrung hilft beim Fügen.'],
};
type K = { v: B.KegelV };
const info = (v: B.KegelV) => `m = ${fmt(v.m)} mm, z_1 = ${v.z1}, z_2 = ${v.z2}, Achsenwinkel Σ = 90°`;
const kegelTab = (v: B.KegelV, leer: string[] = []) => {
  const w = B.kegelMasse(v), f = (n: string, t: string) => (leer.includes(n) ? '?' : t);
  return [
    ['Modul (aussen)', 'm', fmt(v.m)], ['Zähnezahl', 'z_1', String(v.z1)], ['Bezugsprofil', '', 'ISO 677'],
    ['Teilkreisdurchmesser', 'd', f('d', fmt(w.d))], ['Teilkegelwinkel', 'δ', `${fmt(w.delta, 4)}°`],
    ['Teilkegellänge (aussen)', 'R', f('R', fmt(w.R, 2))], ['Fusskegelwinkel', 'δ_f', f('df', `${fmt(w.deltaF, 2)}°`)],
    ['Zähnezahl Gegenrad', 'z_2', String(v.z2)], ['Achswinkel', 'Σ', '90°'],
  ];
};

const r1 = task({
  id: 'mzr1', karte: 'raeder', stufe: 1, familie: 'bild', src: S(521),
  title: 'Kegelrad im Schnitt: Was ist was?',
  gen: () => ({ v: pick(B.KEGEL), m: ziehe(Object.keys(KEGEL_MARKE) as B.KegelMarke[], 4), o: reihen() }),
  draw: (p) => B.kegelrad(p.v, { marken: p.m, masse: false }),
  text: () => 'Einzelteilzeichnung eines geradverzahnten Kegelrads (Ausschnitt, ohne Masse). Benenne die Stellen 1 bis 4.',
  asks: (p) => p.m.map((n, i) => wahl(`Stelle ${i + 1}`, p.o[i], KEGEL_MARKE[n][0],
    (Object.keys(KEGEL_MARKE) as B.KegelMarke[]).filter((x) => x !== n).slice(i % 2, (i % 2) + 3).map((x) => [KEGEL_MARKE[x][0], `${KEGEL_MARKE[n][0]}: ${KEGEL_MARKE[n][1]}`] as [string, string]))),
  tipps: () => ['Folge der blauen Linie bis zum Punkt.', 'Achte auf Schraffur und Linienart: breit, schmal, Strichpunkt.', 'Vergleiche oben und unten: Nur oben liegt die Nut in der Schnittebene.'],
  loesung: (p) => p.m.map((n, i) => `${i + 1}: ${KEGEL_MARKE[n][0]}. ${KEGEL_MARKE[n][1]}`),
});

const r2 = task<K>({
  id: 'mzr2', karte: 'raeder', stufe: 2, familie: 'rechnen', src: `${S(521)}, Formeln TB S. 266, 268`,
  title: 'Verzahnungsdaten am Kegelrad nachrechnen',
  gen: () => ({ v: pick(B.KEGEL) }),
  draw: (p) => B.daten('Verzahnungsdaten', kegelTab(p.v, ['d', 'R', 'df'])),
  text: (p) => `Auf dem Blatt eines Kegelrads fehlen drei Rechengrössen. Die Zahnfusshöhe ist ${l(`h_f = 1,2 · m = ${fmt(1.2 * p.v.m)} mm`)}. Die Teilkegellänge R reicht von der Kegelspitze bis zum Teilkreis aussen. (6 P)`,
  asks: (p) => { const w = B.kegelMasse(p.v); return [ganz('a) d', w.d, 'mm'), wert('b) R', w.R, 'mm', 2), wert('c) Fusskegelwinkel', w.deltaF, '°', 2)]; },
  fehler: (p) => { const w = B.kegelMasse(p.v), G = Math.PI / 180; return [
    { ask: 1, v: w.d / Math.sin(w.delta * G), msg: 'Im Dreieck liegt nur der halbe Teilkreis: R = d : (2 · sin δ).' },
    ...(Math.abs(w.delta - 45) > 1 ? [{ ask: 1, v: w.d / (2 * Math.cos(w.delta * G)), msg: 'd : 2 liegt dem Winkel δ gegenüber. Also Sinus, nicht Kosinus.' }] : []),
    { ask: 2, v: 2 * w.delta - w.deltaF, msg: 'Der Zahnfuss liegt innen, näher an der Achse. Der Winkel wird kleiner als δ.' },
    { ask: 2, v: w.delta - w.deltaF, msg: 'Das ist erst der Winkel des Zahnfusses. Zieh ihn vom Teilkegelwinkel δ ab.' },
  ]; },
  tipps: () => ['d wie beim Stirnrad: Modul mal Zähnezahl.', 'Rechtwinkliges Dreieck: R ist die lange Seite, d : 2 liegt gegenüber von δ.', 'Der Zahnfuss: tan ϑ<sub>f</sub> = h_f : R. Dann δ<sub>f</sub> = δ − ϑ<sub>f</sub>.'],
  loesung: (p) => { const w = B.kegelMasse(p.v); return [
    `Formeln: ${eq('d = m · z_1')}, ${eq('R = d : (2 · sin δ)')}, ${eq('tan ϑ<sub>f</sub> = h_f : R')}, ${eq('δ<sub>f</sub> = δ − ϑ<sub>f</sub>')}`,
    `a) ${eq(`d = ${fmt(p.v.m)} mm · ${p.v.z1} = ${fmt(w.d)} mm`)}`,
    `b) ${eq(`R = ${fmt(w.d)} mm : (2 · sin ${fmt(w.delta, 4)}°) = ${fmt(w.R, 2)} mm`)}`,
    `c) ${eq(`tan ϑ<sub>f</sub> = ${fmt(w.hf)} mm : ${fmt(w.R, 2)} mm`)}, also ϑ<sub>f</sub> = ${fmt(w.delta - w.deltaF, 2)}°. ${eq(`δ<sub>f</sub> = ${fmt(w.delta, 2)}° − ${fmt(w.delta - w.deltaF, 2)}° = ${fmt(w.deltaF, 2)}°`)}`,
  ]; },
  loesungsbild: (p) => B.kegelrad(p.v, { zeig: ['R', 'delta', 'fuss'], masse: false }),
});

/** Kopfkreis mit vertauschten Ziffern. Nur Räder, bei denen der falsche Wert kleiner als der Teilkreis ist. */
export const VERTAUSCHT = B.KEGEL.slice(0, 4);
export const vertauscht = (v: B.KegelV) => { const t = fmt(B.kegelMasse(v).da, 2); return t[1] + t[0] + t.slice(2); };
const r3 = task<K & { o: number[][] }>({
  id: 'mzr3', karte: 'raeder', stufe: 3, familie: 'fehler', src: `${S(521)}, Formel TB S. 268`,
  title: 'Fehler finden: ein Durchmesser am Kegelrad',
  gen: () => ({ v: pick(VERTAUSCHT), o: reihen() }),
  draw: (p) => B.kegelrad(p.v, { da: `⌀${vertauscht(p.v)}` }),
  text: (p) => { const w = B.kegelMasse(p.v); return `Kegelrad: ${info(p.v)}. Teilkegelwinkel δ = ${fmt(w.delta, 2)}°. Bei einem Durchmesser im Bild hat jemand zwei Ziffern vertauscht. (4 P)`; },
  asks: (p) => { const w = B.kegelMasse(p.v), f = vertauscht(p.v); return [
    ganz('a) Teilkreis d', w.d, 'mm'),
    wahl('b) Falsches Mass', p.o[0], `⌀${f} (Kopfkreis aussen)`, [
      [`⌀${fmt(w.di, 2)} (Kopfkreis innen)`, `Er passt: Der Zahn wird zur Kegelspitze hin gleichmässig kleiner.`],
      [`⌀${p.v.dN} (Durchmesser der Nabe)`, 'Die Nabe ist frei wählbar und passt zum Bild.'],
    ]),
    wert('c) Richtiger Wert', w.da, 'mm', 2),
    wahl('d) Woran siehst du den Fehler sofort?', p.o[1], 'Der Kopfkreis wäre kleiner als der Teilkreis.', [
      ['Der Kopfkreis wäre grösser als der Teilkreis.', 'Grösser ist richtig. Der Zahnkopf steht über den Teilkreis vor.'],
      ['Der Kopfkreis wäre gleich gross wie die Nabe.', 'Die Nabe hat mit dem Kopfkreis nichts zu tun.'],
      ['Der Kopfkreis wäre kleiner als die Bohrung.', 'Die Bohrung ist viel kleiner. Vergleiche mit d = m · z.'],
    ]),
  ]; },
  fehler: (p) => { const w = B.kegelMasse(p.v); return [
    { ask: 2, v: w.d + 2 * p.v.m, msg: 'So rechnest du beim Stirnrad. Hier steht der Zahnkopf schräg: mal cos δ.' },
    { ask: 2, v: +(w.d + p.v.m * Math.cos((w.delta * Math.PI) / 180)).toFixed(2), msg: 'Der Zahnkopf steht auf beiden Seiten vor: 2 · m · cos δ.' },
  ]; },
  tipps: () => ['Rechne zuerst den Teilkreis d = m · z.', 'Der Kopfkreis muss grösser sein als der Teilkreis.', 'd_a = d + 2 · m · cos δ'],
  loesung: (p) => { const w = B.kegelMasse(p.v); return [
    `Formeln: ${eq('d = m · z_1')}, ${eq('d_a = d + 2 · m · cos δ')}`,
    `a) ${eq(`d = ${fmt(p.v.m)} mm · ${p.v.z1} = ${fmt(w.d)} mm`)}`,
    `b) ⌀${vertauscht(p.v)} ist kleiner als der Teilkreis ⌀${fmt(w.d)}. Das geht nicht.`,
    `c) ${eq(`d_a = ${fmt(w.d)} mm + 2 · ${fmt(p.v.m)} mm · cos ${fmt(w.delta, 2)}° = ${fmt(w.da, 2)} mm`)}`,
    'd) Der Zahnkopf steht über den Teilkreis vor. Darum ist d_a immer grösser als d. Im Normen-Auszug 2022 S. 521 steckt derselbe Fehler: ⌀79,66 statt ⌀97,66 (nachgerechnet).',
  ]; },
  loesungsbild: (p) => B.kegelrad(p.v),
});

const GRUENDE = ['Zahn ist schraffiert', 'Falsche Linienart', 'Kante fehlt', '⌀-Zeichen fehlt', 'Mass ist doppelt', 'Mittellinie fehlt'];
/** Tippstellen am Kegelrad. f = eingebaute Fehler. */
export function kegelStellen(v: B.KegelV, f: B.KegelFehler[]): TippStelle[] {
  const q = B.kegelLage(v), { X, ay, k, Ta, Fi } = q, x4 = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const zm = [(Ta[0] + Fi[0]) / 2, (Ta[1] + Fi[1]) / 2], hm = x4([q.xL, q.rB], [q.xH, q.rN]), y = (r: number) => ay - k * r;
  const F = (id: B.KegelFehler, grund: number) => (f.includes(id) ? { fehler: true, grund } : {});
  const T = (t: number): [number, number] => [X(q.Pi[0] * t), ay - k * q.Pi[1] * t];
  const [t1, t2] = [T(0.42), T(0.62)], u = (y0: number) => 2 * ay - y0;
  return [
    { id: 'zahn', name: 'Zahn im Schnitt', x: X(zm[0]), y: y(zm[1]), auch: [[X(zm[0]), u(y(zm[1]))]], ...F('zahn', 0), msg: f.includes('zahn') ? 'Zähne schneidet man längs nicht. Schraffiert wird nur bis zur Fusslinie.' : 'Der Zahn ist nicht schraffiert: richtig.' },
    { id: 'teilkegel', name: 'Linie zur Kegelspitze', x: t1[0], y: t1[1], x2: t2[0], y2: t2[1], auch: [[t1[0], u(t1[1]), t2[0], u(t2[1])]], ...F('teilkegel', 1), msg: f.includes('teilkegel') ? 'Die Teilkegellinie ist gedacht. Sie ist eine schmale Strichpunktlinie.' : 'Teilkegellinie als schmale Strichpunktlinie: richtig.' },
    { id: 'kante', name: 'Bohrung an der linken Stirnfläche', x: X(q.xL) + 2, y: ay - 26, x2: X(q.xL) + 2, y2: ay + 26, ...F('kante', 2), msg: f.includes('kante') ? 'Die Bohrung ist offen. Hinter dem Schnitt siehst du die Kanten von Stirnfläche und Fase.' : 'Die Kanten der offenen Bohrung sind gezeichnet: richtig.' },
    { id: 'dia', name: `Mass ${v.dN}`, x: X(q.xL) - 40, y: ay, ...F('dia', 3), msg: f.includes('dia') ? `Die Nabe ist rund und von der Seite gezeichnet. Das Mass heisst ⌀${v.dN}.` : 'Der Durchmesser der Nabe hat sein ⌀-Zeichen: richtig.' },
    { id: 'da', name: 'Mass am Kopfkreis', x: 534, y: ay, msg: 'Der Kopfkreis aussen ist richtig bemasst.' },
    { id: 'di', name: 'Mass am kleinen Kopfkreis', x: 480, y: ay, msg: 'Der Kopfkreis innen ist richtig bemasst.' },
    { id: 'nabe', name: 'Schraffur der Nabe', x: X(hm[0]), y: u(y(hm[1])) + 4, msg: 'Die Nabe ist geschnitten und unter 45° schraffiert: richtig.' },
    { id: 'achse', name: 'Achse', x: X((q.xL + q.xF) / 2) + 6, y: ay, msg: 'Die Achse ist eine schmale Strichpunktlinie: richtig.' },
  ];
}
const F_NAME: Record<B.KegelFehler, string> = {
  zahn: 'Der Zahn ist schraffiert. Zähne werden längs nicht geschnitten gezeichnet.',
  teilkegel: 'Die Teilkegellinie ist breit und voll. Richtig ist eine schmale Strichpunktlinie.',
  kante: 'An der linken Stirnfläche fehlen die Kanten der offenen Bohrung.',
  dia: 'Beim Mass der Nabe fehlt das ⌀-Zeichen.',
};
const r4 = task<K & { f: B.KegelFehler[] }>({
  id: 'mzr4', karte: 'raeder', stufe: 2, familie: 'fehler', src: S(521),
  title: 'Drei Zeichnungsfehler am Kegelrad antippen',
  gen: () => ({ v: pick(B.KEGEL), f: ziehe(['zahn', 'teilkegel', 'kante', 'dia'] as B.KegelFehler[], 3) }),
  text: () => 'Ein Kollege hat ein Kegelrad im Schnitt gezeichnet. In der Zeichnung stecken <b>3 Fehler</b>. Tippe sie an und wähle den Grund. Die Zahlenwerte stimmen.',
  asks: (p) => [{ kind: 'fehlerbild' as const, k: 'Fehler antippen', basis: () => B.kegelrad(p.v, { fehler: p.f }), korrigiert: () => B.kegelrad(p.v), gruende: GRUENDE, stellen: kegelStellen(p.v, p.f) }],
  tipps: () => ['Prüfe der Reihe nach: Schraffur, Linienarten, Kanten, Masse.', 'Welche Teile schneidet man längs nie?', 'Was siehst du durch eine offene Bohrung hinter der Schnittebene?'],
  loesung: (p) => p.f.map((x) => F_NAME[x]),
});

// ================================================================= Nabennut

const r5 = task<{ v: B.NutV; o: number[][] }>({
  id: 'mzr5', karte: 'raeder', stufe: 3, familie: 'rechnen', src: `${S('521, 524')}, TB S. 253`,
  title: 'Nabennut: theoretisches Mass und P9',
  gen: () => ({ v: pick(B.NUTEN), o: reihen() }),
  draw: (p) => B.nabe(p.v, { ted: '?' }),
  text: (p) => { const [u, o] = abmass(p.v.b, 'P9'); return `geg.: Bohrung ${l(`d = ${p.v.d} mm`)}, Nabennuttiefe ${l(`t_2 = ${fmt(p.v.t2)} +${fmt(p.v.tol)}/0 mm`)} (DIN 6885), Nutbreite ${p.v.b} P9 mit den Abmassen ${su(o)} µm und ${su(u)} µm.<br>Das Mass «?» geht von der Achse zum Nutgrund. Es soll genau in der Mitte zwischen grösster und kleinster Tiefe liegen. (5 P)`; },
  asks: (p) => { const g = grenzmasse(p.v.b, 'P9'); return [
    wert('a) Mass «?»', B.nutTed(p.v), 'mm', 1), mm('b) grösste Nutbreite', g.go), mm('c) kleinste Nutbreite', g.gu),
    wahl('d) Warum steht das Mass im Rechteck?', p.o[0], 'Es ist theoretisch genau. Der Profilrahmen begrenzt die Abweichung.', [
      ['Es ist ein Hilfsmass. Die Allgemeintoleranz begrenzt die Abweichung.', 'Hilfsmasse stehen in runden Klammern, nicht im Rechteck.'],
      ['Es ist ein Prüfmass. Der Besteller kontrolliert jede Abweichung.', 'Prüfmasse stehen in einem Rahmen mit runden Enden.'],
      ['Es ist ein Rohmass. Die Nachbearbeitung begrenzt die Abweichung.', 'Rohmasse stehen in eckigen Klammern, nicht im geschlossenen Rechteck.'],
    ]),
    wahl('e) Was bewirkt P9 an der Nut?', p.o[1], 'Die Passfeder sitzt seitlich fest in der Nabe.', [
      ['Die Passfeder gleitet seitlich leicht in der Nabe.', 'Dafür wären beide Abmasse positiv. Bei P9 ist die Nut schmaler als das Nennmass.'],
      ['Die Passfeder sitzt oben fest am Nutgrund auf.', 'P9 gilt für die Breite. Oben bleibt bei der Passfeder Spiel.'],
      ['Die Passfeder zentriert die Nabe auf der Welle.', 'Zentriert wird mit der Bohrung H7. Die Passfeder überträgt das Drehmoment.'],
    ]),
  ]; },
  fehler: (p) => { const v = p.v; return [
    { ask: 0, v: +(v.d / 2 + v.t2).toFixed(2), msg: 'Das ist die kleinste Tiefe. Dazu kommt die halbe Toleranz.' },
    { ask: 0, v: +(v.d + v.t2 + v.tol / 2).toFixed(2), msg: 'Das Mass beginnt an der Achse. Nimm die halbe Bohrung.' },
    { ask: 1, v: +(v.b - abmass(v.b, 'P9')[1] / 1000).toFixed(3), msg: 'Beide Abmasse von P9 sind negativ. Die Nut ist schmaler als das Nennmass.' },
  ]; },
  tipps: () => ['Das Mass besteht aus drei Stücken: halbe Bohrung, Nuttiefe, halbe Toleranz.', 'Grösste Breite = Nennmass + oberes Abmass. µm durch 1000 gibt mm.', 'Rechteck = theoretisch genau. Die Toleranz steht dann in einem Toleranzrahmen.'],
  loesung: (p) => { const v = p.v, g = grenzmasse(v.b, 'P9'), [u, o] = abmass(v.b, 'P9'); return [
    `Formel für das Mass x von der Achse zum Nutgrund (T = Toleranz der Tiefe): ${eq('x = d : 2 + t_2 + T : 2')}`,
    `a) ${eq(`x = ${v.d} mm : 2 + ${fmt(v.t2)} mm + ${fmt(v.tol)} mm : 2 = ${fmt(B.nutTed(v), 1)} mm`)}`,
    `b) ${eq(`${v.b} mm − ${fmt(-o / 1000, 3)} mm = ${fmt(g.go, 3)} mm`)}`,
    `c) ${eq(`${v.b} mm − ${fmt(-u / 1000, 3)} mm = ${fmt(g.gu, 3)} mm`)}`,
    `d) Rechteck = theoretisch genaues Mass. Der Rahmen ⌓ ${fmt(v.tol, 1)} erlaubt je ${fmt(v.tol / 2, 1)} mm nach oben und unten.`,
    'e) P9 liegt ganz unter dem Nennmass. Die Passfeder (h9) sitzt seitlich fest, oben bleibt Spiel.',
  ]; },
  loesungsbild: (p) => B.nabe(p.v, { zone: true }),
});

// ================================================================= Härteangabe

type H = { v: B.KegelV; nhd: number; t: number; hv: number; f: number; o: number[][] };
export const haerteZeilen = (p: Pick<H, 'nhd' | 't' | 'hv'>) => ['nitriert', `≥ ${p.hv} HV10`, `NHD = ${fmt(p.nhd, 1)} ±${fmt(p.t, 1)}`];
/** Messwerte: f = 0 gut, 1 Härte zu klein, 2 Tiefe zu gross, 3 Tiefe zu klein. */
export const haerteProbe = (p: Pick<H, 'nhd' | 't' | 'hv' | 'f'>) => ({ hv: p.hv + (p.f === 1 ? -30 : 40), tiefe: +(p.nhd + (p.f === 2 ? p.t + 0.05 : p.f === 3 ? -p.t - 0.05 : p.t - 0.05)).toFixed(2) });
const URTEIL = ['gut, beide Werte sind erfüllt', 'Ausschuss, die Härte ist zu klein', 'Ausschuss, die Schicht ist zu dick', 'Ausschuss, die Schicht ist zu dünn'];
const r6 = task<H>({
  id: 'mzr6', karte: 'raeder', stufe: 2, familie: 'bild', src: `${S(521)}, NA S. 325, TB S. 100`,
  title: 'Härteangabe am Kegelrad lesen',
  gen: () => { const [nhd, t] = pick([[0.3, 0.1], [0.4, 0.1], [0.5, 0.1]] as const); return { v: pick(B.KEGEL), nhd, t, hv: pick([800, 850, 900]), f: pick([0, 1, 2, 3]), o: reihen() }; },
  draw: (p) => B.kegelrad(p.v, { masse: false, haerte: haerteZeilen(p) }),
  text: (p) => { const q = haerteProbe(p); return `Unten am Kegelrad verläuft ausserhalb der Kontur eine breite Strichpunktlinie. Die Prüfung am fertigen Rad ergibt ${q.hv} HV10 und eine Nitrier-Härtetiefe von ${fmt(q.tiefe, 2)} mm.`; },
  asks: (p) => [
    wahl('a) Was bedeutet die Linie?', p.o[0], 'Dieser Bereich muss nitriert sein.', [
      ['Dieser Bereich darf nitriert sein.', 'Für «darf» nimmt man eine breite Strichlinie.'],
      ['Dieser Bereich darf nicht nitriert sein.', 'Für «darf nicht» nimmt man eine breite Punktlinie.'],
    ]),
    wahl('b) Welche Flächen gehören nicht dazu?', p.o[1], 'Bohrung und linke Stirnfläche', [
      ['Bohrung und Zahnflanken', 'Die Linie läuft um die Zähne herum. Sie gehören dazu.'],
      ['Nabe aussen und linke Stirnfläche', 'Die Linie beginnt aussen an der Nabe. Diese gehört dazu.'],
      ['Nabe aussen und Zahnflanken', 'Beide liegen an der Strichpunktlinie. Sie gehören dazu.'],
    ]),
    wert('c) Grösste erlaubte Härtetiefe', p.nhd + p.t, 'mm', 1),
    wahl('d) Urteil', p.o[2], URTEIL[p.f], URTEIL.filter((_, i) => i !== p.f).map((u) => [u, `Vergleiche: verlangt sind mindestens ${p.hv} HV10 und ${fmt(p.nhd - p.t, 1)} bis ${fmt(p.nhd + p.t, 1)} mm.`] as [string, string])),
  ],
  fehler: (p) => [{ ask: 2, v: p.nhd, msg: 'Das ist das Nennmass. Rechne das obere Abmass dazu.' }, { ask: 2, v: +(p.nhd - p.t).toFixed(1), msg: 'Das ist die kleinste erlaubte Tiefe.' }],
  tipps: () => ['Linienarten: Strichpunkt = muss, Strich = darf, Punkt = darf nicht.', 'Folge der Linie: Wo beginnt sie, wo hört sie auf?', 'Prüfe zuerst die Härte (Mindestwert), dann die Tiefe (Bereich).'],
  loesung: (p) => { const q = haerteProbe(p); return [
    'a) Breite Strichpunktlinie ausserhalb der Kontur: Der Bereich muss wärmebehandelt sein.',
    'b) Die Linie läuft von der Nabe über den Rücken und die Zähne bis zur rechten Stirnseite. Bohrung und linke Stirnfläche bleiben frei.',
    `c) ${eq('NHD_max = NHD + T_o')} (T_o = oberes Abmass). ${eq(`NHD_max = ${fmt(p.nhd, 1)} mm + ${fmt(p.t, 1)} mm = ${fmt(p.nhd + p.t, 1)} mm`)}`,
    `d) ${q.hv} HV10 ${q.hv >= p.hv ? '≥' : '<'} ${p.hv} HV10. ${fmt(q.tiefe, 2)} mm liegt ${p.f >= 2 ? 'nicht ' : ''}zwischen ${fmt(p.nhd - p.t, 1)} und ${fmt(p.nhd + p.t, 1)} mm: ${URTEIL[p.f]}.`,
  ]; },
});

// ================================================================= Planetenrad

const gr = (x: number) => `${fmt(x, 3)}°`;
const r7 = task<{ v: B.PlanetV; o: number[][] }>({
  id: 'mzr7', karte: 'raeder', stufe: 2, familie: 'rechnen', src: S(522),
  title: 'Planetenrad: Winkel aus der Zähnezahl',
  gen: () => ({ v: pick(B.PLANET), o: reihen() }),
  draw: (p) => B.planetQuer(p.v, { a: 'α', c: 'β' }),
  text: (p) => `Ein Planetenrad hat z = ${p.v.z} Zähne. Drei Ölbohrungen liegen je in einer Zahnlücke. Von der oberen Bohrung bis zu den beiden anderen sind es je ${p.v.n} Teilungen. Berechne auf 3 Stellen: a) den Winkel einer Teilung, b) α, c) β.`,
  asks: (p) => { const w = B.planetWinkel(p.v); return [
    wert('a) Teilung', w.t, '°', 3), wert('b) α', w.a, '°', 3), { ...wert('c) β', w.c, '°', 3), tol: 0.0015 / w.c }, // auch mit gerundetem α richtig
    wahl('d) Warum nicht dreimal 120°?', p.o[0], `${p.v.z} Zähne lassen sich nicht durch 3 teilen.`, [
      [`${p.v.z} Zähne lassen sich nicht durch 2 teilen.`, 'Es sind drei Bohrungen. Es zählt die Teilung durch 3.'],
      ['Drei gleiche Winkel ergeben zusammen nicht 360°.', '3 · 120° = 360° stimmt. Aber die Bohrungen lägen nicht mehr in den Lücken.'],
      ['Drei gleiche Winkel schwächen den Zahnkranz.', 'Nicht die Festigkeit entscheidet, sondern die Lage in den Zahnlücken.'],
    ]),
  ]; },
  fehler: (p) => { const w = B.planetWinkel(p.v); return [
    { ask: 1, v: 120, msg: 'Bei 120° läge die Bohrung nicht genau in einer Zahnlücke.' },
    { ask: 1, v: +((p.v.n - 1) * w.t).toFixed(3), msg: 'Eine Teilung zu wenig. Zähle von Lücke zu Lücke, die erste Teilung zählt mit.' },
    { ask: 2, v: w.a, msg: 'β ist der Rest des ganzen Kreises: 360° − 2 · α.' },
  ]; },
  tipps: () => ['Der ganze Kreis hat 360°. Er ist in z gleiche Teilungen geteilt.', 'α = Anzahl Teilungen mal Teilungswinkel. Rechne mit dem ungerundeten Wert weiter.', 'Alle drei Winkel zusammen geben 360°.'],
  loesung: (p) => { const w = B.planetWinkel(p.v); return [
    `Formeln (n = Anzahl Teilungen): ${eq('τ = 360° : z')}, ${eq('α = n · τ')}, ${eq('β = 360° − 2 · α')}`,
    `a) ${eq(`τ = 360° : ${p.v.z} = ${gr(w.t)}`)}`,
    `b) ${eq(`α = ${p.v.n} · 360° : ${p.v.z} = ${gr(w.a)}`)}`,
    `c) ${eq(`β = 360° − 2 · ${p.v.n} · 360° : ${p.v.z} = ${gr(w.c)}`)}. Kontrolle: Es bleiben ${w.nc} Teilungen, ${eq(`${w.nc} · 360° : ${p.v.z} = ${gr(w.c)}`)}.`,
    `d) ${p.v.z} : 3 geht nicht auf. Bei 120° würden die Bohrungen in Zähne treffen oder schief in der Lücke liegen.`,
  ]; },
  loesungsbild: (p) => B.planetQuer(p.v),
});

const r8 = task<{ v: B.PlanetV; o: number[][] }>({
  id: 'mzr8', karte: 'raeder', stufe: 2, familie: 'begruenden', src: `${S(522)}, NA S. 130, TB S. 118`,
  title: 'Drei Bohrungen mit CZ und Bezug C',
  gen: () => ({ v: pick(B.PLANET), o: reihen() }),
  draw: (p) => B.planetQuer(p.v, { rahmen: true }),
  text: () => 'Schnitt A-A durch das Planetenrad. A ist die Achse der Bohrung, B eine Stirnfläche. Lies die Angabe an den drei kleinen Bohrungen.',
  asks: (p) => [
    wahl('a) Was bewirkt CZ im Rahmen?', p.o[0], 'Die drei Zonen bilden zusammen ein festes Muster.', [
      ['Die drei Zonen haben zusammen den Durchmesser 0,2.', 'Jede Zone hat ⌀0,2. Verbunden ist nur ihre Lage zueinander.'],
      ['Die drei Zonen gelten jede für sich allein.', 'Das wäre SZ (getrennte Zonen).'],
      ['Die drei Zonen wachsen mit der Grösse der Bohrung.', 'Das wäre Ⓜ, die Maximum-Material-Bedingung.'],
    ]),
    wahl('b) Was wäre ohne CZ nicht mehr begrenzt?', p.o[1], 'die Winkel der Bohrungen zueinander', [
      ['die Abstände der Bohrungen zur Fläche B', 'Der Bezug B bleibt im Rahmen. Dieser Abstand ist weiter begrenzt.'],
      ['die Lage der Bohrungen zur Achse A', 'Der Bezug A bleibt im Rahmen. Jede Achse muss weiter durch A zielen.'],
      ['die Durchmesser der Bohrungen selbst', 'Den Durchmesser begrenzt das Mass ⌀4 mit seiner Toleranz.'],
    ]),
    wahl('c) Was ist der Bezug C mit «3×»?', p.o[2], 'alle drei kleinen Bohrungen gemeinsam', [
      ['nur die Bohrung mit dem Bezugsdreieck', 'Das «3×» neben dem Kästchen zählt alle drei Bohrungen dazu.'],
      ['drei Punkte auf der grossen Bohrung', 'Bezugsstellen heissen C1, C2, C3 und stehen im geteilten Kreis.'],
      ['die dritte Stirnfläche des Rades', 'Das Dreieck sitzt am Mass ⌀4. Gemeint sind die Bohrungen.'],
    ]),
    wahl('d) Warum stehen die Winkel im Rechteck?', p.o[3], 'Sie sind genau. Die Abweichung steht im Rahmen.', [
      ['Sie sind ungefähr. Die Abweichung ist egal.', 'Im Rechteck steht das theoretisch genaue Mass. Die Toleranz ist ⌀0,2.'],
      ['Sie sind Hilfsmasse. Die Abweichung ist frei.', 'Hilfsmasse stehen in runden Klammern.'],
    ]),
  ],
  tipps: () => ['CZ = combined zone, kombinierte Toleranzzone.', 'Was sagen A und B über die Bohrungen? Was sagen sie nicht?', 'Eine Angabe «3×» gilt immer für drei gleiche Elemente.'],
  loesung: () => [
    'a) CZ: Die drei Zonen ⌀0,2 sind durch die genauen Winkel fest miteinander verbunden. Alle drei Achsen müssen gleichzeitig hineinpassen.',
    'b) A und B legen nur die Lage zur Achse und zur Stirnfläche fest. Ohne CZ dürfte jede Bohrung beliebig um A gedreht sein.',
    'c) «C 3×»: Alle drei Bohrungen zusammen sind der Bezug. Eine zweite Bohrungsreihe wird danach ausgerichtet.',
    'd) Rechteck = theoretisch genaues Mass. Wie weit die Achse abweichen darf, sagt nur ⌀0,2.',
  ],
});

const r9 = task<{ o: number[][] }>({
  id: 'mzr9', karte: 'raeder', stufe: 2, familie: 'begruenden', src: `${S(522)}, Erläuterung NA 2018 S. 469`,
  title: 'Zahn im Schnitt: Regel und Ausnahme',
  gen: () => ({ o: reihen() }),
  draw: () => B.planetLaengs({ nr: true }),
  text: () => 'Ein Planetenrad im Längsschnitt B-B und im Querschnitt A-A. Beim Längsschnitt sind die Zähne oben (1) und unten (2) verschieden gezeichnet.',
  asks: (p) => [
    wahl('a) Wo ist die Regel eingehalten?', p.o[0], 'bei 2, der Zahn ist nicht schraffiert', [
      ['bei 1, der Zahn ist mit schraffiert', 'Zähne werden längs nicht geschnitten gezeichnet, wie Rippen.'],
      ['bei 1 und bei 2, beides ist die Regel', 'Die Regel heisst: Zähne längs nicht schneiden. Oben ist eine Ausnahme.'],
    ]),
    wahl('b) Warum zeichnet man Zähne längs nicht geschnitten?', p.o[1], 'Sonst sähe der Kranz wie ein voller Ring aus.', [
      ['Sonst sähe die Nabe wie ein voller Ring aus.', 'Es geht um den Zahnkranz: Zwischen den Zähnen sind Lücken.'],
      ['Sonst sähe der Zahn wie ein anderes Teil aus.', 'Ein anderes Teil hätte eine andere Schraffur. Hier geht es um die Lücken.'],
    ]),
    wahl('c) Warum weicht ein Blatt trotzdem ab (1)?', p.o[2], 'weniger Aufwand im CAD, einfacher bemassen', [
      ['höhere Genauigkeit, engere Toleranzen', 'Die Darstellung ändert nichts an der Genauigkeit des Teils.'],
      ['grösserer Massstab, dickere Linien', 'Mit Massstab und Linienbreite hat das nichts zu tun.'],
    ]),
    wahl('d) Bei 3 sind die Zähne auch schraffiert. Richtig?', p.o[3], 'Ja, hier sind die Zähne quer geschnitten.', [
      ['Nein, Zähne sind in jedem Schnitt frei.', 'Die Regel gilt nur für den Längsschnitt. Quer zeigt die Schraffur die Zahnform.'],
      ['Ja, aber nur bei gehärteten Zähnen.', 'Die Härte hat keinen Einfluss auf die Schraffur.'],
    ]),
  ],
  tipps: () => ['Denk an Rippen: Auch sie werden längs nicht geschnitten gezeichnet.', 'Wo läuft die Schnittebene durch den Zahn: längs oder quer?', 'CAD schneidet einfach alles. Was müsste man von Hand ändern?'],
  loesung: () => [
    'a) Regel: Zähne wie Rippen längs nicht schneiden. Das ist unten (2) so gezeichnet: Zahn frei, Fusslinie breit.',
    'b) Durchgehend schraffiert sieht der Kranz wie ein voller Ring aus. Die Lücken wären nicht zu erkennen.',
    'c) Das Beispielblatt im Normen-Auszug weicht oben bewusst ab. Mögliche Gründe: wenig Aufwand im CAD oder einfachere Bemassung.',
    'd) Im Querschnitt gilt die Regel nicht. Dort zeigt die Schraffur die Zahnform.',
  ],
});

// ================================================================= Schneckentrieb

export const RAD_MARKE: Record<B.RadMarke, [string, string]> = {
  mitten: ['Mittenkreis der Schnecke', 'Der Strichpunktkreis über dem Rad gehört zum Gegenrad, der Schnecke.'],
  zahn: ['Zahn im Schnitt', 'Nicht schraffiert. Unten begrenzt ihn die gebogene Fusslinie.'],
  kehle: ['Kopfkehle', 'Der Zahnkopf ist hohl gebogen und umfasst die Schnecke.'],
  flanken: ['Flankenrichtung', 'Drei schmale Volllinien zeigen, wie die Zähne steigen.'],
  nut: ['Nabennut', 'Der freie Streifen über der Bohrung ist die Nut für die Passfeder.'],
};
/** Schneckentriebe mit runden Achsabständen. */
export const TRIEBE: B.SchneckeV[] = [
  { m: 4, dm: 40, z1: 1, z2: 30 }, { m: 4, dm: 40, z1: 2, z2: 40 }, { m: 5, dm: 50, z1: 1, z2: 30 },
  { m: 5, dm: 50, z1: 2, z2: 38 }, { m: 4, dm: 50, z1: 1, z2: 35 }, { m: 2.5, dm: 40, z1: 2, z2: 48 },
];
const r10 = task<{ v: B.SchneckeV; m: B.RadMarke[]; o: number[][] }>({
  id: 'mzr10', karte: 'raeder', stufe: 1, familie: 'bild', src: S(524),
  title: 'Schneckenrad im Halbschnitt lesen',
  gen: () => ({ v: pick(TRIEBE), m: ziehe(Object.keys(RAD_MARKE) as B.RadMarke[], 3), o: reihen() }),
  draw: (p) => B.schneckenrad(p.v, { marken: p.m, ohneMasse: true }),
  text: () => 'Einzelteilzeichnung eines Schneckenrads (Ausschnitt, ohne Masse). Benenne die Stellen 1 bis 3 und lies die Darstellung.',
  asks: (p) => [
    ...p.m.map((n, i) => wahl(`Stelle ${i + 1}`, p.o[i], RAD_MARKE[n][0], (Object.keys(RAD_MARKE) as B.RadMarke[]).filter((x) => x !== n).slice(i % 2, (i % 2) + 3).map((x) => [RAD_MARKE[x][0], `${RAD_MARKE[n][0]}: ${RAD_MARKE[n][1]}`] as [string, string]))),
    wahl('Was zeigen die beiden Hälften?', p.o[3], 'oben den Schnitt, unten die Ansicht', [
      ['oben die Ansicht, unten den Schnitt', 'Die Schraffur ist oben. Dort ist das Rad geschnitten.'],
      ['oben das Rohteil, unten das Fertigteil', 'Beide Hälften zeigen dasselbe fertige Rad.'],
      ['oben die Schnecke, unten das Rad', 'Von der Schnecke ist nur der Mittenkreis angedeutet.'],
    ]),
  ],
  tipps: () => ['Halbschnitt: Die Mittellinie trennt Schnitt und Ansicht.', 'Der grosse Strichpunktkreis liegt ausserhalb des Rades. Wozu gehört er?', 'Drei schmale parallele Linien kennst du von der Schrägverzahnung.'],
  loesung: (p) => [...p.m.map((n, i) => `${i + 1}: ${RAD_MARKE[n][0]}. ${RAD_MARKE[n][1]}`), 'Halbschnitt: oben mit Schraffur der Schnitt, unten die Ansicht. Die Mittellinie trennt beide.'],
});

const r11 = task<{ v: B.SchneckeV }>({
  id: 'mzr11', karte: 'raeder', stufe: 3, familie: 'kette', src: `${S('524, 525')}, Formeln TB S. 268`,
  title: 'Schneckentrieb: vom Modul zum Achsabstand',
  gen: () => ({ v: pick(TRIEBE) }),
  draw: (p) => B.daten('Verzahnungsdaten', [
    ['Stirnmodul', 'm_t', fmt(p.v.m)], ['Normalmodul', 'm_n', '?'], ['Zähnezahl', 'z_2', String(p.v.z2)], ['Schrägungswinkel', 'β', '?'], ['Teilkreisdurchmesser', 'd', '?'],
    ['Schnecke: Anzahl Gänge', 'z_1', String(p.v.z1)], ['Schnecke: Mittenkreis', 'd_m', fmt(p.v.dm)], ['Achsabstand', 'a', '?'],
  ]),
  text: () => 'Auf dem Blatt des Schneckenrads sind vier Rechengrössen verwischt. Die Achsen stehen im Winkel von 90°. Darum ist der Schrägungswinkel β des Rades gleich gross wie der Mittensteigungswinkel γ_m der Schnecke. (8 P)',
  asks: (p) => { const t = B.trieb(p.v); return [wert('a) d', t.d, 'mm', 0), wert('b) β = γ_m', t.gamma, '°', 3), wert('c) m_n', t.mn, 'mm', 3), wert('d) a', t.a, 'mm', 1)]; },
  fehler: (p) => { const t = B.trieb(p.v), v = p.v, D = 180 / Math.PI; return [
    { ask: 1, v: +(Math.asin((v.z1 * v.m) / v.dm) * D).toFixed(3), msg: 'Steigung und Umfang stehen rechtwinklig zueinander. Also Tangens, nicht Sinus.' },
    ...(v.z1 > 1 ? [{ ask: 1, v: +(Math.atan(v.m / v.dm) * D).toFixed(3), msg: `Die Schnecke hat ${v.z1} Gänge. Pro Umdrehung steigt sie um ${v.z1} Teilungen.` }] : []),
    { ask: 2, v: +(v.m / Math.cos(t.gamma / D)).toFixed(3), msg: 'Der Normalmodul ist kleiner als der Stirnmodul: mal cos, nicht geteilt.' },
    { ask: 3, v: v.dm + t.d, msg: 'Der Achsabstand geht von Mitte zu Mitte: die halbe Summe.' },
  ]; },
  tipps: () => ['Beginne beim Teilkreis: d = m_t · z_2.', 'Abgewickelt ist ein Gang ein Dreieck: Steigung π · m · z_1, Umfang π · d_m. π kürzt sich.', 'm_n = m_t · cos β und a = (d_m + d) : 2'],
  loesung: (p) => { const t = B.trieb(p.v), v = p.v; return [
    `Formeln: ${eq('d = m_t · z_2')}, ${eq('tan γ_m = m_t · z_1 : d_m')}, ${eq('m_n = m_t · cos β')}, ${eq('a = (d_m + d) : 2')}`,
    `a) ${eq(`d = ${fmt(v.m)} mm · ${v.z2} = ${fmt(t.d)} mm`)}`,
    `b) ${eq(`tan γ_m = ${fmt(v.m)} mm · ${v.z1} : ${v.dm} mm = ${fmt((v.m * v.z1) / v.dm, 4)}`)}, also ${eq(`β = γ_m = ${fmt(t.gamma, 3)}°`)} (${B.gms(t.gamma)})`,
    `c) ${eq(`m_n = ${fmt(v.m)} mm · cos ${fmt(t.gamma, 3)}° = ${fmt(t.mn, 3)} mm`)}`,
    `d) ${eq(`a = (${v.dm} mm + ${fmt(t.d)} mm) : 2 = ${fmt(t.a, 1)} mm`)}`,
    'Schreibweise: Der Normen-Auszug nennt den Durchmesser der Schnecke d_m, das Tabellenbuch d_1.',
  ]; },
  loesungsbild: (p) => { const t = B.trieb(p.v); return B.schneckenrad(p.v, { ohneMasse: true, a: `a = ${fmt(t.a)}`, dm: `d_m = ${p.v.dm}`, d: `d = ${fmt(t.d)}` }); },
});

type Ab = 'modul' | 'winkel' | 'richtung' | 'a';
type P12 = { v: B.SchneckeV; f: Ab; o: number[][] };
const AB_ZEILE: Record<Ab, number> = { modul: 0, winkel: 3, richtung: 4, a: 6 };
export const AB_NAME: Record<Ab, string> = { modul: 'die Zeile Modul', winkel: 'die Zeile Winkel', richtung: 'die Zeile Richtung', a: 'die Zeile Achsabstand' };
export const AB_WARUM: Record<Ab, string> = {
  modul: 'Schnecke und Rad brauchen den gleichen Modul (m_x = m_t).',
  winkel: 'Bei 90° zwischen den Achsen ist β gleich γ_m.',
  richtung: 'Bei gekreuzten Achsen steigen Schnecke und Schneckenrad gleich: beide links oder beide rechts.',
  a: 'Der Achsabstand ist ein gemeinsames Mass. Er steht auf beiden Blättern gleich.',
};
export const blaetter = (p: Omit<P12, 'o'>, richtig = false): string[][] => {
  const t = B.trieb(p.v), v = p.v, w = (f: Ab, gut: string, falsch: string) => (p.f === f && !richtig ? falsch : gut), g = (x: number) => `${fmt(x, 3)}°`;
  const m2 = v.m === 5 ? 6 : v.m === 4 ? 5 : 3;
  return [
    ['Modul', 'm_x / m_t', fmt(v.m), w('modul', fmt(v.m), fmt(m2))],
    ['Gänge / Zähne', 'z_1 / z_2', String(v.z1), String(v.z2)],
    ['Durchmesser', 'd_m / d', fmt(v.dm), fmt(t.d)],
    ['Winkel', 'γ_m / β', g(t.gamma), w('winkel', g(t.gamma), g(90 - t.gamma))],
    ['Richtung', '', 'links', w('richtung', 'links', 'rechts')],
    ['Zahnhöhe', 'h', fmt(2.25 * v.m, 3), fmt(2.25 * v.m, 3)],
    ['Achsabstand', 'a', fmt(t.a, 2), w('a', fmt(t.a, 2), fmt(t.a + v.m, 2))],
  ];
};
const KOPF = ['Grösse', 'Zeichen', 'Schneckenwelle', 'Schneckenrad'];
const r12 = task<P12>({
  id: 'mzr12', karte: 'raeder', stufe: 3, familie: 'fehler', src: S('524, 525'),
  title: 'Passen die zwei Blätter zusammen?',
  gen: () => ({ v: pick(TRIEBE), f: pick(['modul', 'winkel', 'richtung', 'a'] as Ab[]), o: reihen() }),
  draw: (p) => B.daten('Daten von zwei Blättern', blaetter(p), { kopf: KOPF }),
  text: () => 'Schneckenwelle und Schneckenrad haben je ein eigenes Blatt. Vor der Freigabe vergleichst du die Verzahnungsdaten. Auf dem Blatt des Rades ist <b>eine Zeile falsch</b>. Die Schneckenwelle stimmt. (4 P)',
  asks: (p) => [
    wahl('a) Falsch ist', p.o[0], AB_NAME[p.f], (Object.keys(AB_NAME) as Ab[]).filter((x) => x !== p.f).map((x) => [AB_NAME[x], `Diese Zeile passt. ${AB_WARUM[x]}`] as [string, string])),
    wert('b) Achsabstand aus d_m und d', B.trieb(p.v).a, 'mm', 1),
    wahl('c) Welcher Vergleich gilt bei 90°?', p.o[1], 'β = γ_m und gleiche Richtung', [
      ['β = γ_m und verschiedene Richtung', 'Verschiedene Richtungen gelten bei zwei Schrägstirnrädern mit parallelen Achsen.'],
      ['β = 90° − γ_m und gleiche Richtung', '90° − γ_m wäre der Schrägungswinkel der Schnecke, nicht des Rades.'],
    ]),
  ],
  fehler: (p) => { const t = B.trieb(p.v); return [{ ask: 1, v: t.a + p.v.m, msg: 'Rechne nur mit den Teilkreisen: (d_m + d) : 2.' }, { ask: 1, v: 2 * t.a, msg: 'Nimm die halbe Summe der beiden Durchmesser.' }]; },
  tipps: () => ['Geh Zeile für Zeile: Was muss gleich sein, was darf verschieden sein?', 'Kontrolliere den Achsabstand: a = (d_m + d) : 2.', 'Kontrolliere den Teilkreis des Rades: d = m_t · z_2.'],
  loesung: (p) => { const t = B.trieb(p.v), w = blaetter(p, true)[AB_ZEILE[p.f]][3], x = blaetter(p)[AB_ZEILE[p.f]][3]; return [
    `a) Falsch ist ${AB_NAME[p.f]}: ${x} statt ${w}. ${AB_WARUM[p.f]}`,
    `b) Formel: ${eq('a = (d_m + d) : 2')}`,
    `${eq(`a = (${p.v.dm} mm + ${fmt(t.d)} mm) : 2 = ${fmt(t.a, 1)} mm`)}`,
    'c) Bei 90° zwischen den Achsen: β = γ_m, und beide Teile steigen in die gleiche Richtung.',
  ]; },
  loesungsbild: (p) => B.daten('Daten von zwei Blättern', blaetter(p, true), { kopf: KOPF, hell: [AB_ZEILE[p.f]] }),
});

const r13 = task<{ v: B.WelleV }>({
  id: 'mzr13', karte: 'raeder', stufe: 2, familie: 'rechnen', src: S(525),
  title: 'Schneckenwelle: Hilfsmasse und Kopfkreis',
  gen: () => ({ v: pick(B.WELLEN) }),
  draw: (p) => B.schneckenwelle(p.v, { f: ['(u)', '(v)', '(w)'], da: '⌀?' }),
  text: (p) => `Schneckenwelle mit Axialmodul ${l(`m_x = ${p.v.m} mm`)} und Mittenkreisdurchmesser ${l(`d_m = ${p.v.dm} mm`)}. Rechne die drei Hilfsmasse in Klammern und den Kopfkreisdurchmesser «?» nach. (4 P)`,
  asks: (p) => [ganz('a) u', p.v.l[0], 'mm'), ganz('b) v', p.v.l[2], 'mm'), ganz('c) w', p.v.l[4], 'mm'), ganz('d) Kopfkreis', p.v.dm + 2 * p.v.m, 'mm')],
  fehler: (p) => { const W = B.wellenSummen(p.v), q = p.v; return [
    { ask: 2, v: W.total - W.links, msg: 'Da ist noch der mittlere Abschnitt dabei. Zieh beide Gruppen ab.' },
    { ask: 3, v: q.dm + q.m, msg: 'Der Zahnkopf steht auf beiden Seiten vor: plus 2 · m.' },
  ]; },
  tipps: () => ['Such zu jedem Klammermass die Gruppe, zu der es gehört.', 'u und v: Gruppenmass minus Nachbarmass. w: Gesamtlänge minus beide Gruppen.', 'Kopfkreis der Schnecke = Mittenkreis + 2 · Modul.'],
  loesung: (p) => { const W = B.wellenSummen(p.v), [a, b, c, d, e] = p.v.l; return [
    `Formel Kopfkreis: ${eq('d_a = d_m + 2 · m_x')}`,
    `a) ${eq(`u = ${W.links} mm − ${b} mm = ${a} mm`)}`,
    `b) ${eq(`v = ${W.mitte} mm − ${d} mm = ${c} mm`)}`,
    `c) ${eq(`w = ${W.total} mm − ${W.links} mm − ${W.mitte} mm = ${e} mm`)}`,
    `d) ${eq(`d_a = ${p.v.dm} mm + 2 · ${p.v.m} mm = ${p.v.dm + 2 * p.v.m} mm`)}`,
    'Klammermasse sind Hilfsmasse. Sie sind nicht toleriert. Ohne Klammern wäre die Masskette geschlossen.',
  ]; },
  loesungsbild: (p) => B.schneckenwelle(p.v),
});

const r14 = task<{ v: B.SchneckeV }>({
  id: 'mzr14', karte: 'raeder', stufe: 3, familie: 'umgekehrt', src: `${S(525)}, Formeln TB S. 268`,
  title: 'Ölfleck auf dem Blatt der Schneckenwelle',
  gen: () => ({ v: pick(TRIEBE) }),
  draw: (p) => { const t = B.trieb(p.v); return B.daten('Verzahnungsdaten', [
    ['Axialmodul', 'm_x', fmt(p.v.m)], ['Anzahl Gänge', 'z_1', '?'], ['Mittenkreisdurchmesser', 'd_m', '?'], ['Mittensteigungswinkel', 'γ_m', `${fmt(t.gamma, 4)}°`],
    ['Steigungshöhe', 'p_z', fmt(t.pz, 3)], ['Zähnezahl Gegenrad', 'z_2', String(p.v.z2)], ['Übersetzung', 'i', '?'],
  ]); },
  text: () => 'Ein Ölfleck hat drei Werte unleserlich gemacht. Die Steigungshöhe p_z ist der Weg in Achsrichtung bei einer Umdrehung. Stelle die Werte wieder her. (6 P)',
  asks: (p) => [ganz('a) z_1', p.v.z1, ''), wert('b) d_m', p.v.dm, 'mm', 1), wert('c) i', p.v.z2 / p.v.z1, '', 1)],
  fehler: (p) => [
    { ask: 1, v: B.trieb(p.v).pz / Math.tan((B.trieb(p.v).gamma * Math.PI) / 180), msg: 'Das ist der abgewickelte Umfang. Teile noch durch π.' },
    { ask: 1, v: p.v.m * p.v.z1, msg: 'd = m · z gilt bei der Schnecke nicht. Nimm den Steigungswinkel.' },
  ],
  tipps: () => ['Eine Teilung ist π · m_x lang. Wie oft passt sie in p_z?', 'Abgewickelt: tan γ_m = p_z : (π · d_m). Stelle nach d_m um.', 'i = z_2 : z_1. Bei der Schnecke zählen die Gänge.'],
  loesung: (p) => { const t = B.trieb(p.v), v = p.v; return [
    `Formeln: ${eq('z_1 = p_z : (π · m_x)')}, ${eq('d_m = p_z : (π · tan γ_m)')}, ${eq('i = z_2 : z_1')}`,
    `a) ${eq(`z_1 = ${fmt(t.pz, 3)} mm : (π · ${fmt(v.m)} mm) = ${v.z1}`)}`,
    `b) ${eq(`d_m = ${fmt(t.pz, 3)} mm : (π · tan ${fmt(t.gamma, 4)}°) = ${fmt(v.dm, 1)} mm`)}`,
    `c) ${eq(`i = ${v.z2} : ${v.z1} = ${fmt(v.z2 / v.z1, 1)}`)}`,
  ]; },
});

export const RAEDER_KARTE: Karte = { id: 'raeder', title: 'Zahnräder und Schneckentrieb', ziel: 'Du liest Verzahnungsdaten, rechnest Durchmesser und Achsabstand und verstehst Naben, Nuten und Härteangaben.' };
export const RAEDER_FORMELN: Formel[] = [
  { name: 'Kegelrad: Teilkegellänge', f: eq('R = d : (2 · sin δ)'), g: 'von der Kegelspitze bis zum Teilkreis aussen; Fusskegelwinkel δ<sub>f</sub> = δ − ϑ<sub>f</sub> mit tan ϑ<sub>f</sub> = h_f : R' },
  { name: 'Schneckentrieb: Steigungswinkel', f: `${eq('tan γ_m = m · z_1 : d_m')} · ${eq('m_n = m · cos γ_m')}`, g: 'Achsen 90°: β am Rad = γ_m, gleiche Richtung. d_m im Normen-Auszug = d_1 im Tabellenbuch' },
  { name: 'Nabennut: Mass von der Achse', f: eq('x = d : 2 + t_2 + T : 2'), g: 'T = Toleranz von t_2. Mass im Rechteck, Profiltoleranz = T' },
];
export const RAEDER_BEGRIFFE: Begriff[] = [
  { wort: 'Teilkegellänge', erkl: 'Länge R auf dem Teilkegel, von der Kegelspitze bis zum äusseren Teilkreis.', frage: 'Wie heisst beim Kegelrad die Strecke R von der Spitze bis zum Teilkreis aussen?', falle: 'R ist kein Radius. Im Dreieck ist R die lange Seite.' },
  { wort: 'Mittenkreisdurchmesser', erkl: 'Durchmesser d_m der Schnecke, auf dem der Steigungswinkel gilt. Im Tabellenbuch heisst er d_1.', frage: 'Wie heisst der Durchmesser d_m der Schnecke?', falle: 'Er ist frei gewählt. d = m · z gilt bei der Schnecke nicht.' },
  { wort: 'Kopfkehle', erkl: 'Hohl gebogener Zahnkopf am Schneckenrad. Sie umfasst die Schnecke.', frage: 'Wie heisst die hohle Rundung am Zahnkopf des Schneckenrads?' },
];
export const RAEDER_TASKS: Task[] = [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13, r14] as Task[];
