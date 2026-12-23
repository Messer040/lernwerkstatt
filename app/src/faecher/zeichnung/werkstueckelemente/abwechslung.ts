// Abwechslung Runde 2 (22.12.2026): Freistich, Rändelversuch, U-Stahl mit Neigung, Schlüsselflächen. Text, Tabelle und Nachschlagen.
// Tabellenwerte im Seitenbild geprüft: Tabellenbuch S. 93 (Freistiche, gleich wie NA Tab. 226/1), S. 157 (U-Stahl), S. 23 (Schlüsselweite).
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { SK } from '../normbezeichnungen/tabellen';
import { fsDetailBild, raendelBild } from './bilder';
import * as A from './bilder-abwechslung';
import { fsBereich, fsBez, fsZu, fz, raendelD } from './tabellen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th style="white-space:normal">${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td style="white-space:normal">${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- we45: Freistich am Lagersitz, alles aus dem Text ----------
type P45 = { d: number; L: number; o: number[][] };
const WE45: Task = task<P45>({
  id: 'we45', karte: 'freistich', stufe: 2, familie: 'kette', src: 'NA Tab. 226/1, TB S. 93', title: 'Lagerzapfen: Wie viel Sitz bleibt übrig?',
  gen: erst<P45>({ d: 35, L: 28, o: ord(4) }, () => ({ d: pick([15, 17, 25, 30, 40, 50, 60, 85, 90]), L: rng(24, 40, 2), o: ord(4) })),
  text: (p) => `Ein Wellenzapfen hat ⌀${p.d} mm und ist ${p.L} mm lang. Rechts folgt eine grössere Schulter. Nur die Zylinderfläche des Zapfens wird geschliffen, die Planfläche der Schulter nicht. Damit die Schleifscheibe auslaufen kann, kommt ein Freistich nach ISO 18388 in die Ecke (im Tabellenbuch noch: DIN 509). Übliche Beanspruchung, Radius aus der Reihe 1. Nicht gegeben: die Masse des Freistichs. Such im Normen-Auszug oder Tabellenbuch die Tabelle «Freistiche». Mach zuerst eine Skizze der Ecke, stark vergrössert.`,
  asks: (p) => {
    const x = fsZu(p.d, false)[0], y = fsZu(p.d > 18 && p.d <= 80 ? 10 : 40, false)[0];
    return [
      W('a) Richtige Bezeichnung', p.o[0], fsBez('E', x), [
        [fsBez('F', x), 'Form F braucht es, wenn auch die Planfläche bearbeitet wird. Hier ist es nur der Zylinder.'],
        [fsBez('E', y), `Dieser Freistich gehört zu ⌀ ${fsBereich(y.ueblich!)}.`],
        [`Freistich ISO 18388-E ${fz(x.t1)} × ${fz(x.r)}`, 'Reihenfolge vertauscht: zuerst der Radius r, dann die Einstichtiefe t₁.'],
      ]),
      { k: 'b) Breite f des Freistichs', unit: 'mm', v: x.f, exakt: true, d: 1 },
      { k: 'c) Länge der geschliffenen Fläche, die übrig bleibt', unit: 'mm', v: p.L - x.f, exakt: true, d: 1 },
      { k: 'd) Durchmesser im Grund des Freistichs', unit: 'mm', v: +(p.d - 2 * x.t1).toFixed(2), exakt: true, d: 1 },
    ];
  },
  fehler: (p) => {
    const x = fsZu(p.d, false)[0];
    return [
      { ask: 1, v: x.g, msg: 'Das ist g, die Höhe an der Planfläche. Sie gilt nur für die Form F.' },
      { ask: 1, v: x.r, msg: 'Das ist der Radius r. Die Breite steht in der Spalte f.' },
      { ask: 2, v: p.L - 2 * x.f, msg: 'Der Freistich ist nur auf einer Seite des Zapfens. Einmal f abziehen.' },
      { ask: 3, v: +(p.d - x.t1).toFixed(2), msg: 'Die Tiefe t₁ gilt pro Seite. Im Durchmesser zählt sie zweimal.' },
      { ask: 3, v: +(p.d - 2 * x.r).toFixed(2), msg: 'Du hast den Radius r genommen. Die Tiefe ist t₁, der zweite Wert.' },
    ];
  },
  tipps: () => [
    'Form E: nur die Zylinderfläche wird weiter bearbeitet. Form F: Zylinder- und Planfläche.',
    'Such in der Tabelle die Spalte «Zuordnung zum Durchmesser, übliche Beanspruchung». Nimm die Zeile mit dem Radius in Reihe 1.',
    'f verkürzt die geschliffene Länge. t₁ verkleinert den Radius, also zählt es im Durchmesser zweimal.',
  ],
  loesung: (p) => {
    const x = fsZu(p.d, false)[0];
    return [
      `Formel ohne Zahlen: ${eq('l Sitz = L − f')} und ${eq('d Grund = d₁ − 2 · t₁')}`,
      `a) ⌀${p.d} liegt im Bereich ${fsBereich(x.ueblich!)}, Reihe 1: r = ${fz(x.r)} mm, t₁ = ${fz(x.t1)} mm. Nur Zylinderfläche: <b>${fsBez('E', x)}</b>`,
      `b) Aus der gleichen Zeile: ${eq(l(`<b>f = ${fz(x.f)} mm</b>`))}`,
      `c) ${eq(`${p.L} mm − ${fz(x.f)} mm = ${l(`<b>${fz(p.L - x.f)} mm</b>`)}`)}`,
      `d) ${eq(`${p.d} mm − 2 · ${fz(x.t1)} mm = ${l(`<b>${fz(p.d - 2 * x.t1)} mm</b>`)}`)}`,
      `Kontrolle: Das Lager braucht genug Sitz. Prüfe immer, ob ${fz(p.L - x.f)} mm für die Lagerbreite reichen.`,
    ];
  },
  loesungsbild: (p) => fsDetailBild('E', fsZu(p.d, false)[0], { werte: true, zeigeForm: true }),
});

// ---------- we46: Rändelversuch auswerten ----------
type P46 = { typ: 'A' | 'B'; m: { p: number; d1: number }[]; x: number; dn: number; pn: number; o: number[][] };
const vor = (p: P46, i: number) => raendelD(p.typ, p.m[i].d1, p.m[i].p);
const ist = (p: P46, i: number) => +(p.m[i].d1 - (i === p.x ? 0.3 * p.m[i].p : 0)).toFixed(2);
/** Typ B braucht drei Stellen, sonst verfälscht das Runden den Faktor 0,67. */
const st = (p: P46) => (p.typ === 'B' ? 3 : 2);
const WE46: Task = task<P46>({
  id: 'we46', karte: 'raendel', stufe: 3, familie: 'fehler', src: 'NA S. 223', title: 'Rändelversuch: Welcher Typ, welches Muster?',
  gen: erst<P46>({ typ: 'A', m: [{ p: 1, d1: 20 }, { p: 0.8, d1: 16 }, { p: 1.6, d1: 40 }, { p: 1.2, d1: 32 }], x: 2, dn: 25, pn: 1, o: ord(2) }, () => {
    const ps = [[1, 0.8, 1.6, 1.2], [0.8, 1.2, 1, 1.6], [1.6, 1, 1.2, 0.8]][rng(0, 2, 1)];
    return { typ: pick(['A', 'B'] as const), m: ps.map((q) => ({ p: q, d1: pick([16, 18, 20, 25, 30, 32, 40]) })), x: rng(1, 3, 1), dn: pick([22, 28, 35, 45]), pn: pick([0.8, 1, 1.2]), o: ord(2) };
  }),
  text: (p) => `In der Lehrwerkstatt wurden vier Griffe gerändelt, alle mit dem gleichen Rändeltyp nach ISO 13444. Beim Rändeln verdrängt das Werkzeug Werkstoff, der Durchmesser wächst. Gemessen wurde:${tab(['Muster', 'Teilung p in mm', '⌀ d vorher in mm', '⌀ d₁ nachher in mm'], p.m.map((m, i) => [`${i + 1}`, fz(m.p), fmt(vor(p, i), st(p)), fmt(ist(p, i), st(p))]))}Bei einem Muster war der Druck zu klein. Dort ist der Durchmesser weniger gewachsen als bei den anderen. Rechne für jedes Muster den Faktor k = (d₁ − d) : p.`,
  asks: (p) => {
    const k = p.typ === 'A' ? 0.5 : 0.67;
    return [
      { k: 'a) Faktor k von Muster 1', unit: '', v: k, d: 2 },
      W('b) Welcher Rändeltyp ist es?', p.o[0], p.typ === 'A' ? 'Typ A, achsparallele Riefen' : 'Typ B, gekreuzte Riefen', [
        p.typ === 'A' ? ['Typ B, gekreuzte Riefen', 'Typ B hat den Faktor 0,67.'] : ['Typ A, achsparallele Riefen', 'Typ A hat den Faktor 0,5.'],
      ]),
      { k: 'c) Nummer des Musters mit zu wenig Druck', unit: '', v: p.x + 1, exakt: true },
      { k: `d) Neuer Griff, gleicher Typ: d₁ = ${p.dn} mm, p = ${fz(p.pn)} mm. Durchmesser d vor dem Rändeln`, unit: 'mm', v: raendelD(p.typ, p.dn, p.pn), d: 2, tol: 0.0004 },
    ];
  },
  fehler: (p) => {
    const k = p.typ === 'A' ? 0.5 : 0.67;
    return [
      { ask: 0, v: k * p.m[0].p, msg: 'Das ist der Zuwachs in mm. Für den Faktor noch durch die Teilung p teilen.' },
      { ask: 0, v: k / 2, msg: 'Nicht halbieren: In der Formel stehen Durchmesser, keine Radien.' },
      { ask: 3, v: p.dn + k * p.pn, msg: 'Vor dem Rändeln ist der Durchmesser kleiner, nicht grösser.' },
      { ask: 3, v: p.dn - (p.typ === 'A' ? 0.67 : 0.5) * p.pn, msg: 'Das ist der Faktor des anderen Typs.' },
    ];
  },
  tipps: () => [
    'Zuwachs = d₁ − d. Dann durch die Teilung p des gleichen Musters teilen.',
    'Drei Muster haben den gleichen Faktor. Normen-Auszug: Typ A 0,5, Typ B 0,67.',
    'Für d) die Formel umstellen: d = d₁ − k · p.',
  ],
  loesung: (p) => {
    const k = p.typ === 'A' ? 0.5 : 0.67;
    return [
      `Formel ohne Zahlen: ${eq('k = (d₁ − d) : p')} und ${eq('d = d₁ − k · p')}`,
      ...p.m.map((m, i) => `Muster ${i + 1}: ${eq(`(${fmt(ist(p, i), st(p))} − ${fmt(vor(p, i), st(p))}) mm : ${fz(m.p)} mm = ${fmt((ist(p, i) - vor(p, i)) / m.p, 2)}`)}`),
      `a) <b>k = ${fz(k)}</b> → b) <b>Typ ${p.typ}</b>`,
      `c) <b>Muster ${p.x + 1}</b> hat einen kleineren Faktor: Das Rändel ist zu flach.`,
      `d) ${eq(`d = ${p.dn} mm − ${fz(k)} · ${fz(p.pn)} mm = ${l(`<b>${fmt(raendelD(p.typ, p.dn, p.pn), 2)} mm</b>`)}`)}`,
    ];
  },
  loesungsbild: (p) => raendelBild(p.typ, { bez: `ISO 13444-${p.typ} p${fz(p.pn)}`, d1: `⌀${p.dn}` }),
});

// ---------- we47: U-Stahl mit geneigtem Flansch ----------
/** U-Stahl DIN 1026-1 (TB S. 157), h ≤ 300: Neigung 8 %, t bei b/2 gemessen. */
export const U_STAHL: Record<number, { b: number; s: number; t: number }> = {
  80: { b: 45, s: 6, t: 8 }, 100: { b: 50, s: 6, t: 8.5 }, 120: { b: 55, s: 7, t: 9 }, 160: { b: 65, s: 7.5, t: 10.5 }, 200: { b: 75, s: 8.5, t: 11.5 },
};
export const uMasse = (h: number) => { const u = U_STAHL[h]; return { ...u, spitze: u.t - 0.08 * (u.b / 2), steg: u.t + 0.08 * (u.b / 2 - u.s) }; };
type P47 = { h: number; o: number[][] };
const WE47: Task = task<P47>({
  id: 'we47', karte: 'neigung', stufe: 3, familie: 'kette', src: 'TB S. 157 (U-Stahl), NA S. 221 (Neigung)', title: 'Schraube am schrägen Flansch',
  gen: erst<P47>({ h: 100, o: ord(4) }, () => ({ h: pick([80, 100, 120, 160, 200]), o: ord(4) })),
  text: (p) => `Du verschraubst einen Halter mit dem Flansch eines warmgewalzten U-Stahls DIN 1026-1, Kurzname U ${p.h}. Die Innenfläche des Flansches ist 8 % geneigt. Aussen ist der Flansch eben. Zum Steg hin wird der Flansch dicker. Nicht gegeben: Flanschbreite b, Stegdicke s und Flanschdicke t. Such im Tabellenbuch «U-Stahl, warmgewalzt». Achtung: t gilt in der Mitte, bei b/2. Rundungen weglassen. Mach zuerst eine Skizze vom Flansch im Schnitt und trage b/2 und t ein.`,
  asks: (p) => {
    const u = uMasse(p.h);
    return [
      { k: 'a) Flanschdicke t bei b/2', unit: 'mm', v: u.t, exakt: true, d: 1 },
      { k: 'b) Dicke an der Flanschspitze', unit: 'mm', v: u.spitze, d: 2, tol: 0.006 },
      { k: 'c) Dicke direkt am Steg', unit: 'mm', v: u.steg, d: 2, tol: 0.006 },
      W('d) Was legst du innen unter den Schraubenkopf?', p.o[0], 'eine keilförmige Scheibe mit 8 %', [
        ['eine flache Scheibe, normale Reihe', 'Der Kopf liegt damit immer noch schräg auf. Die Schraube wird auf Biegung belastet.'],
        ['zwei flache Scheiben übereinander', 'Auch zwei flache Scheiben sind parallel. Die Neigung bleibt.'],
        ['einen Federring mit einem Spalt', 'Der Federring gleicht die Neigung nicht aus. Der Kopf trägt nur auf einer Seite.'],
      ]),
    ];
  },
  fehler: (p) => {
    const u = uMasse(p.h);
    return [
      { ask: 0, v: u.s, msg: 'Das ist die Stegdicke s. Die Flanschdicke steht in der Spalte t.' },
      { ask: 1, v: u.t - 0.08 * u.b, msg: 'Von der Messstelle bis zur Spitze ist es nur b/2, nicht b.' },
      { ask: 1, v: u.t + 0.08 * (u.b / 2), msg: 'Zur Spitze hin wird der Flansch dünner: abziehen.' },
      { ask: 2, v: u.t + 0.08 * (u.b / 2), msg: 'Der Weg von b/2 bis zum Steg ist kürzer: b/2 minus Stegdicke s.' },
    ];
  },
  tipps: () => [
    'Neigung 8 % heisst: Auf 100 mm Länge ändert sich die Dicke um 8 mm.',
    'Dickenänderung = Neigung · Weg. Der Weg beginnt an der Messstelle b/2.',
    'Weg zur Spitze: b/2. Weg zum Steg: b/2 − s.',
  ],
  loesung: (p) => {
    const u = uMasse(p.h), w1 = u.b / 2, w2 = u.b / 2 - u.s;
    return [
      `Formel ohne Zahlen: ${eq('Δt = S · Weg')} mit S = 8 % = 0,08`,
      `a) Tabellenbuch, U ${p.h}: b = ${u.b} mm, s = ${fz(u.s)} mm, ${eq(l(`<b>t = ${fz(u.t)} mm</b>`))}`,
      `b) ${eq(`t Spitze = ${fz(u.t)} mm − 0,08 · ${fz(w1)} mm = ${l(`<b>${fmt(u.spitze, 2)} mm</b>`)}`)}`,
      `c) Weg = ${fz(w1)} mm − ${fz(u.s)} mm = ${fz(w2)} mm. ${eq(`t Steg = ${fz(u.t)} mm + 0,08 · ${fz(w2)} mm = ${l(`<b>${fmt(u.steg, 2)} mm</b>`)}`)}`,
      'd) Die <b>keilförmige Scheibe</b> hat die gleiche Neigung. So liegt der Kopf voll auf, und die Schraube wird nur auf Zug belastet.',
    ];
  },
  loesungsbild: (p) => { const u = uMasse(p.h); return A.uFlansch(u); },
});

// ---------- we48: Schlüsselflächen am Rundstahl ----------
type P48 = { M: 10 | 12 | 16 | 20; o: number[][] };
export const ROH: Record<P48['M'], number> = { 10: 20, 12: 22, 16: 30, 20: 36 };
const WE48: Task = task<P48>({
  id: 'we48', karte: 'kombi', stufe: 3, familie: 'waswaere', src: 'TB S. 23 (Schlüsselweite), NA Tab. 254/1', title: 'Schlüsselflächen an einen Bolzen fräsen',
  gen: erst<P48>({ M: 16, o: ord(3) }, () => ({ M: pick([10, 12, 16, 20] as const), o: ord(3) })),
  text: (p) => `Ein Bolzen aus Rundstahl ⌀${ROH[p.M]} mm bekommt am Ende einen Sechskant. Er soll zum gleichen Schlüssel passen wie eine Sechskantschraube M${p.M} nach ISO 4017. Nicht gegeben: die Schlüsselweite SW. Such sie in der Tabelle der Sechskantschrauben (im Normen-Auszug heisst die Spalte s). Die Formeln für Vielecke stehen im Tabellenbuch unter «Schlüsselweite SW, Wellendurchmesser D». Mach zuerst eine Skizze in Achsrichtung: Kreis und Sechskant.`,
  asks: (p) => {
    const sw = SK[p.M].s, R = ROH[p.M];
    return [
      { k: 'a) Schlüsselweite SW', unit: 'mm', v: sw, exakt: true },
      { k: 'b) Kleinster Durchmesser D für einen vollen Sechskant', unit: 'mm', v: sw / Math.cos(Math.PI / 6), tol: 0.008 },
      { k: 'c) Frästiefe t pro Fläche am vorhandenen Rundstahl', unit: 'mm', v: (R - sw) / 2, exakt: true, d: 1 },
      W('d) Was wäre mit einem Vierkant gleicher Schlüsselweite?', p.o[0], 'Die Ecken würden rund bleiben', [
        ['Die Ecken würden scharf werden', 'Der volle Vierkant braucht D = SW : cos 45°. So dick ist der Rundstahl nicht.'],
        ['Die Frästiefe würde kleiner sein', 't = (D − SW) : 2 gilt für jede Fläche. Bei gleicher SW ist t gleich gross.'],
      ]),
    ];
  },
  fehler: (p) => {
    const sw = SK[p.M].s, R = ROH[p.M];
    return [
      { ask: 0, v: p.M, msg: `${p.M} mm ist der Gewindedurchmesser. Der Schlüssel fasst am Kopf.` },
      { ask: 0, v: SK[p.M].k, msg: 'Das ist die Kopfhöhe k. Die Schlüsselweite ist die Spalte s.' },
      { ask: 1, v: sw / Math.cos(Math.PI / 4), msg: 'Mit cos 45° rechnest du einen Vierkant. Beim Sechskant ist es cos 30°.' },
      { ask: 1, v: sw * Math.cos(Math.PI / 6), msg: 'Das Eckenmass ist grösser als die Schlüsselweite: durch cos 30° teilen.' },
      { ask: 2, v: R - sw, msg: 'So viel fällt auf beiden Seiten zusammen weg. Pro Fläche ist es die Hälfte.' },
    ];
  },
  tipps: () => [
    'SW ist der Abstand von zwei parallelen Flächen. D geht von Ecke zu Ecke.',
    'Sechskant: D = SW : cos 30°. Vierkant: D = SW : cos 45°.',
    'Frästiefe: Vom Rundstahl fällt links und rechts gleich viel weg.',
  ],
  loesung: (p) => {
    const sw = SK[p.M].s, R = ROH[p.M], D6 = sw / Math.cos(Math.PI / 6), D4 = sw / Math.cos(Math.PI / 4);
    return [
      `Formel ohne Zahlen: ${eq('D = SW : cos 30°')} und ${eq('t = (D − SW) : 2')}`,
      `a) Tabelle, M${p.M}: ${eq(l(`<b>SW = ${sw} mm</b>`))}`,
      `b) ${eq(`D = ${sw} mm : 0,866 = ${l(`<b>${fmt(D6, 2)} mm</b>`)}`)} Der Rundstahl ⌀${R} reicht.`,
      `c) ${eq(`t = (${R} mm − ${sw} mm) : 2 = ${l(`<b>${fz((R - sw) / 2)} mm</b>`)}`)} Hier zählt der vorhandene Durchmesser, nicht D aus b).`,
      `d) Vierkant: ${eq(`D = ${sw} mm : cos 45° = ${fmt(D4, 2)} mm`)} Das ist mehr als ${R} mm. Die <b>Ecken bleiben rund</b>. Die Flächen sind aber da, der Schlüssel passt noch.`,
    ];
  },
  loesungsbild: (p) => A.schluesselflaechen({ sw: SK[p.M].s, roh: ROH[p.M] }),
});

export const ABWECHSLUNG: Task[] = sauber([WE45, WE46, WE47, WE48]);
