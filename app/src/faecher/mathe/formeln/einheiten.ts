// Lernkarte «Grössen und Einheiten» (Rechenbuch Metall S. 25–28): Vorsätze, SI-Basiseinheiten, Stellen pro Stufe, Liter, inch.
// Nicht doppelt: Länge, Fläche, Kraft, Moment, Druck in bar, km/h und kWh übt Physik › Einheiten umrechnen (eh1–eh10).
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { E, exakt, gg, mische, stellen, wahl, zahl } from '../qn';
import { basisTabelle, einheitenTreppe, einheitQuadrat, lineal, tank, vorsatzLeiste } from './bilder';

const RB = (s: string) => `nach RB ${s}`;

// ---------- Vorsätze ----------
export const VORSAETZE: { v: string; e: number; name: string }[] = [
  { v: 'p', e: -12, name: 'Piko' }, { v: 'n', e: -9, name: 'Nano' }, { v: 'µ', e: -6, name: 'Mikro' }, { v: 'm', e: -3, name: 'Milli' },
  { v: 'c', e: -2, name: 'Zenti' }, { v: 'd', e: -1, name: 'Dezi' }, { v: '', e: 0, name: '' }, { v: 'da', e: 1, name: 'Deka' },
  { v: 'h', e: 2, name: 'Hekto' }, { v: 'k', e: 3, name: 'Kilo' }, { v: 'M', e: 6, name: 'Mega' }, { v: 'G', e: 9, name: 'Giga' }, { v: 'T', e: 12, name: 'Tera' },
];
const expo = (v: string) => VORSAETZE.find((x) => x.v === v)!.e;
const HOCH: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
/** 10 hoch e: 10³, 10⁻⁶ */
export const zehnHoch = (e: number) => `10${String(e).split('').map((c) => HOCH[c]).join('')}`;
/** Saubere Zahl ohne Rundungsrest: 12 · 10³ = 12000 (nicht 11999,999…) */
const sauber = (v: number) => Number(v.toPrecision(12));

/** Eine Familie: Einheit ohne Vorsatz, erlaubte Vorsätze, Name der Grösse. */
interface Familie { e: string; name: string; vs: string[] }
const FAM: Familie[] = [
  { e: 'N', name: 'Kraft', vs: ['k', 'M'] },
  { e: 'V', name: 'Spannung', vs: ['m', 'k'] },
  { e: 'Ω', name: 'Widerstand', vs: ['k', 'M'] },
  { e: 'A', name: 'Stromstärke', vs: ['m', 'µ'] },
  { e: 'W', name: 'Leistung', vs: ['k', 'M'] },
  { e: 'Hz', name: 'Frequenz', vs: ['k', 'M'] },
  { e: 'Pa', name: 'Druck', vs: ['k', 'M'] },
  { e: 'm', name: 'Länge', vs: ['µ', 'm', 'k'] },
];
/** Zahl mit höchstens 3 gültigen Ziffern, wie sie in Aufgaben vorkommt. */
const schoen = () => pick([() => rng(2, 99, 1), () => rng(1.2, 9.8, 0.1), () => rng(105, 950, 5), () => rng(10.5, 99.5, 0.5)])();

interface P17 { x: number; ea: string; va: string; y: number; eb: string; vb: string }
const fu17 = task<P17>({
  id: 'fu17', karte: 'einheiten', stufe: 1, familie: 'rechnen', title: 'Vorsatz in Zehnerpotenz', src: RB('S. 25'),
  // Buch S. 25: 12 kN = 12 · 10³ N = 12 000 N; 2355 g = 2,355 kg
  gen: erst({ x: 12, ea: 'N', va: 'k', y: 2355, eb: 'g', vb: 'k' }, () => {
    const a = pick(FAM), b = pick(FAM.filter((f) => f !== a));
    const vb = pick(b.vs), f = pick([10, 100, 1000]);
    // b) Grosse Vorsätze bei grossen Zahlen (47 000 V → kV), kleine bei kleinen (0,047 A → mA)
    return { x: schoen(), ea: a.e, va: pick(a.vs), y: expo(vb) > 0 ? Math.round(schoen() * f) : sauber(schoen() / f), eb: b.e, vb };
  }),
  draw: (p) => vorsatzLeiste([{ von: p.va, nach: '', text: `a) · ${zehnHoch(expo(p.va))}` }, { von: '', nach: p.vb, text: `b) : ${zehnHoch(expo(p.vb))}`, unten: true }]),
  text: (p) => `Ein Vorsatz steht für eine Zehnerpotenz: ${eq('Z = x · K')} (Zahl mal Faktor). Rechne um:<br>a) ${fmt(p.x)} ${p.va}${p.ea} in ${p.ea} &nbsp; b) ${zahl(p.y, exakt(p.y))} ${p.eb} in ${p.vb}${p.eb}`,
  asks: (p) => {
    const a = sauber(p.x * 10 ** expo(p.va)), b = sauber(p.y / 10 ** expo(p.vb));
    return [{ k: `a) in ${p.ea}`, unit: p.ea, v: a, d: exakt(a) }, { k: `b) in ${p.vb}${p.eb}`, unit: `${p.vb}${p.eb}`, v: b, d: exakt(b) }];
  },
  fehler: (p) => {
    const a = p.x * 10 ** expo(p.va), b = p.y / 10 ** expo(p.vb);
    return [
      { ask: 0, v: a / 10, msg: `Eine Stelle zu wenig. ${p.va} heisst ${zehnHoch(expo(p.va))}: Komma um ${Math.abs(expo(p.va))} Stellen schieben.` },
      { ask: 0, v: a * 10, msg: `Eine Stelle zu viel. ${p.va} heisst ${zehnHoch(expo(p.va))}: Komma um ${Math.abs(expo(p.va))} Stellen schieben.` },
      { ask: 1, v: b / 10, msg: `Eine Stelle zu viel geschoben. ${p.vb} heisst ${zehnHoch(expo(p.vb))}.` },
      { ask: 1, v: b * 10, msg: `Eine Stelle zu wenig geschoben. ${p.vb} heisst ${zehnHoch(expo(p.vb))}.` },
    ];
  },
  tipps: (p) => [
    'Ersetze den Vorsatz durch seine Zehnerpotenz: k = 10³, M = 10⁶, m = 10⁻³, µ = 10⁻⁶.',
    `a) ${fmt(p.x)} ${p.va}${p.ea} = ${fmt(p.x)} · ${zehnHoch(expo(p.va))} ${p.ea}. b) ${p.vb}${p.eb} ist ${zehnHoch(expo(p.vb))} ${p.eb}: Teile durch ${zehnHoch(expo(p.vb))}.`,
    'Die Hochzahl sagt, um wie viele Stellen das Komma rutscht.',
  ],
  loesung: (p) => {
    const a = p.x * 10 ** expo(p.va), b = p.y / 10 ** expo(p.vb);
    return [
      'Z = x · K (Zahl = Zahlenwert mal Faktor des Vorsatzes)',
      `a) ${fmt(p.x)} ${p.va}${p.ea} = ${fmt(p.x)} · ${zehnHoch(expo(p.va))} ${p.ea} = <b>${zahl(a, exakt(a))} ${p.ea}</b>`,
      `b) ${zahl(p.y, exakt(p.y))} ${p.eb} = ${zahl(b, exakt(b))} · ${zehnHoch(expo(p.vb))} ${p.eb} = <b>${zahl(b, exakt(b))} ${p.vb}${p.eb}</b>`,
    ];
  },
});

// ---------- SI-Basiseinheiten ----------
interface Basis { groesse: string; z: string; e: string; falsch: [string, string][]; von: { u: string; f: number; plus?: number; werte: () => number; fehl: [number, string][] }[] }
const BASIS: Basis[] = [
  {
    groesse: 'Länge', z: 'l', e: 'm',
    falsch: [['mm', 'Der Millimeter ist ein Tausendstel Meter. Basiseinheit ist der Meter.'], ['cm', 'Der Zentimeter ist ein Hundertstel Meter. Basiseinheit ist der Meter.'], ['km', 'Der Kilometer ist das Tausendfache. Basiseinheit ist der Meter.']],
    von: [
      { u: 'mm', f: 1e-3, werte: () => rng(120, 9500, 5), fehl: [[1e-2, 'Von mm zu m sind es 3 Stellen (1 m = 1000 mm), nicht 2.']] },
      { u: 'cm', f: 1e-2, werte: () => rng(12, 950, 1), fehl: [[1e-1, 'Von cm zu m sind es 2 Stellen (1 m = 100 cm).'], [1e-3, 'Von cm zu m sind es 2 Stellen (1 m = 100 cm), nicht 3.']] },
    ],
  },
  {
    groesse: 'Masse', z: 'm', e: 'kg',
    falsch: [['g', 'Bei der Masse ist das Kilogramm die Basiseinheit, nicht das Gramm. Das ist die Ausnahme.'], ['t', 'Die Tonne (1000 kg) ist erlaubt, aber keine Basiseinheit.'], ['mg', 'Das Milligramm ist ein Millionstel Kilogramm.']],
    von: [
      { u: 'g', f: 1e-3, werte: () => rng(12, 950, 0.1), fehl: [[1e-2, 'Von g zu kg sind es 3 Stellen (1 kg = 1000 g).']] },
      { u: 't', f: 1e3, werte: () => rng(0.12, 9.5, 0.01), fehl: [[1e2, '1 t = 1000 kg: 3 Stellen.']] },
    ],
  },
  {
    groesse: 'Zeit', z: 't', e: 's',
    falsch: [['min', 'Die Minute (60 s) ist erlaubt, aber keine Basiseinheit.'], ['h', 'Die Stunde (3600 s) ist erlaubt, aber keine Basiseinheit.'], ['ms', 'Die Millisekunde ist ein Tausendstel Sekunde.']],
    von: [
      { u: 'min', f: 60, werte: () => rng(0.2, 45, 0.1), fehl: [[100, '1 min = 60 s, nicht 100 s. Die Zeit ist nicht dezimal.']] },
      { u: 'h', f: 3600, werte: () => rng(0.1, 8, 0.05), fehl: [[60, '1 h = 60 min = 3600 s. Du hast nur in Minuten umgerechnet.'], [100, '1 h = 3600 s. Die Zeit ist nicht dezimal.']] },
    ],
  },
  {
    groesse: 'Stromstärke', z: 'I', e: 'A',
    falsch: [['mA', 'Das Milliampere ist ein Tausendstel Ampere.'], ['kA', 'Das Kiloampere ist das Tausendfache.'], ['µA', 'Das Mikroampere ist ein Millionstel Ampere.']],
    von: [{ u: 'mA', f: 1e-3, werte: () => rng(12, 950, 1), fehl: [[1e-2, 'Von mA zu A sind es 3 Stellen (1 A = 1000 mA).']] }],
  },
  {
    groesse: 'Temperatur', z: 'T', e: 'K',
    falsch: [['°C', 'Grad Celsius ist im Alltag üblich. Die SI-Basiseinheit ist aber das Kelvin.'], ['mK', 'Das Millikelvin ist ein Tausendstel Kelvin.'], ['kK', 'Das Kilokelvin ist das Tausendfache.']],
    von: [{ u: '°C', f: 1, plus: 273.15, werte: () => rng(-40, 900, 5), fehl: [[1, 'Vorzeichen: Von °C zu K rechnest du plus 273,15.']] }],
  },
];

interface P18 { b: number; v: number; x: number; o: number[]; f: number[] }
/** Falsche Antworten: Verwandte mit Vorsatz oder Nachbar-Basiseinheiten. Gemischt, damit die Länge nichts verrät (sonst wäre z. B. m immer die kürzeste). */
const NACHBARN: [string, string][] = [['m', 'Länge'], ['kg', 'Masse'], ['s', 'Zeit'], ['A', 'Stromstärke'], ['K', 'Temperatur'], ['mol', 'Stoffmenge'], ['cd', 'Lichtstärke']];
const pool18 = (b: number): [string, string][] => [
  ...BASIS[b].falsch,
  ...NACHBARN.filter(([u]) => u !== BASIS[b].e).map(([u, g]) => [u, `${u} ist die SI-Basiseinheit der ${g}, nicht der ${BASIS[b].groesse}.`] as [string, string]),
];
/** 3 falsche Antworten, mindestens eine gleich lang wie die richtige (Länge verrät nichts). */
const falsch18 = (b: number) => {
  const pool = pool18(b), gleich = pool.map((x, i) => i).filter((i) => pool[i][0].length === BASIS[b].e.length);
  const erste = gleich.length ? pick(gleich) : -1;
  return [...(erste >= 0 ? [erste] : []), ...mische(pool.length).filter((i) => i !== erste)].slice(0, 3);
};
const basis18 = (p: P18) => BASIS[p.b], von18 = (p: P18) => basis18(p).von[p.v];
const wert18 = (p: P18) => sauber(p.x * von18(p).f + (von18(p).plus ?? 0));
const fu18 = task<P18>({
  id: 'fu18', karte: 'einheiten', stufe: 1, familie: 'rechnen', title: 'SI-Basiseinheit', src: RB('S. 25 und S. 28 Nr. 1'),
  gen: () => {
    const b = Math.floor(Math.random() * BASIS.length), v = Math.floor(Math.random() * BASIS[b].von.length);
    return { b, v, x: BASIS[b].von[v].werte(), o: mische(4), f: falsch18(b) };
  },
  draw: (p) => basisTabelle(p.b),
  text: (p) => `Das internationale Einheitensystem (SI) hat 7 Basiseinheiten. a) Welche ist die SI-Basiseinheit der ${basis18(p).groesse} (Bild: Zeile mit «?»)? b) Rechne ${zahl(p.x, exakt(p.x))} ${von18(p).u} in diese Basiseinheit um.`,
  asks: (p) => {
    const v = wert18(p);
    return [wahl(`a) Basiseinheit der ${basis18(p).groesse}`, p.o, basis18(p).e, p.f.map((i) => pool18(p.b)[i])), { k: `b) in ${basis18(p).e}`, unit: basis18(p).e, v, d: exakt(v) }];
  },
  fehler: (p) => von18(p).fehl.map(([f, msg]) => ({ ask: 1, v: von18(p).plus !== undefined ? p.x * f - (von18(p).plus ?? 0) : p.x * f, msg })).filter((fe) => Math.abs(fe.v - wert18(p)) > Math.abs(wert18(p)) * 0.015),
  tipps: (p) => [
    'Die 7 Basiseinheiten: Meter, Kilogramm, Sekunde, Ampere, Kelvin, Mol, Candela.',
    `Bei der Masse ist das Kilogramm die Basiseinheit, nicht das Gramm.`,
    von18(p).plus !== undefined ? 'Von °C zu K: plus 273,15.' : `1 ${von18(p).u} = ${zahl(von18(p).f, stellen(von18(p).f))} ${basis18(p).e}.`,
  ],
  loesung: (p) => {
    const v = wert18(p), u = von18(p);
    return [
      `a) SI-Basiseinheit der ${basis18(p).groesse}: <b>${basis18(p).e}</b>.`,
      u.plus !== undefined
        ? `b) T = ${zahl(p.x)} °C + 273,15 = <b>${zahl(v, exakt(v))} K</b>`
        : `b) 1 ${u.u} = ${zahl(u.f, stellen(u.f))} ${basis18(p).e}, also ${zahl(p.x)} ${u.u} = ${zahl(p.x)} · ${zahl(u.f, stellen(u.f))} ${basis18(p).e} = <b>${zahl(v, exakt(v))} ${basis18(p).e}</b>`,
    ];
  },
  loesungsbild: (p) => basisTabelle(p.b, true),
});

// ---------- Passender Vorsatz ----------
interface Reihe { e: string; vs: string[] }
const REIHEN: Reihe[] = [
  { e: 'm', vs: ['µ', 'm', '', 'k'] },
  { e: 'g', vs: ['µ', 'm', '', 'k'] },
  { e: 'Ω', vs: ['m', '', 'k', 'M'] },
  { e: 'A', vs: ['µ', 'm', '', 'k'] },
  { e: 'V', vs: ['µ', 'm', '', 'k'] },
  { e: 'W', vs: ['m', '', 'k', 'M'] },
];
interface P19 { r: number; ziel: number; start: number; y: number; o: number[] }
const reihe19 = (p: P19) => REIHEN[p.r];
const einh = (p: P19, i: number) => `${reihe19(p).vs[i]}${reihe19(p).e}`;
const inEinheit = (p: P19, i: number) => sauber(p.y * 10 ** (expo(reihe19(p).vs[p.ziel]) - expo(reihe19(p).vs[i])));
const fu19 = task<P19>({
  id: 'fu19', karte: 'einheiten', stufe: 2, familie: 'rechnen', title: 'Passenden Vorsatz wählen', src: RB('S. 28 Nr. 2 und 3'),
  // Buch S. 28 Nr. 2b: 137 000 mg = 137 g
  gen: erst({ r: 1, ziel: 2, start: 1, y: 137, o: mische(4) }, () => {
    const r = Math.floor(Math.random() * REIHEN.length), ziel = pick([0, 1, 2, 3]);
    const start = pick([ziel - 1, ziel + 1, ziel - 2, ziel + 2].filter((i) => i >= 0 && i < 4));
    return { r, ziel, start, y: pick([rng(2, 9, 1), rng(12, 95, 1), rng(105, 950, 5), rng(1.5, 9.5, 0.5)]), o: mische(4) };
  }),
  draw: (p) => vorsatzLeiste([{ von: reihe19(p).vs[p.start], nach: '?', text: '' }], { einheit: reihe19(p).e }),
  text: (p) => `Ein Wert soll ohne lange Reihe von Nullen und ohne viele Dezimalstellen dastehen. Die Zahl soll zwischen 1 und 999 liegen.<br>Gegeben: <b>${zahl(inEinheit(p, p.start), exakt(inEinheit(p, p.start)))} ${einh(p, p.start)}</b>. a) Welche Einheit passt? b) Wie heisst die Zahl in dieser Einheit?`,
  asks: (p) => {
    const falsch: [string, string][] = [0, 1, 2, 3].filter((i) => i !== p.ziel).map((i) => {
      const z = inEinheit(p, i);
      return [einh(p, i), `Dann steht ${zahl(z, exakt(z))} ${einh(p, i)}. ${z >= 1000 ? 'Die Zahl ist zu gross (Nullen).' : 'Die Zahl ist kleiner als 1 (Dezimalstellen).'}`];
    });
    return [wahl('a) Einheit', p.o, einh(p, p.ziel), falsch), { k: `b) in ${einh(p, p.ziel)}`, unit: einh(p, p.ziel), v: p.y, d: exakt(p.y) }];
  },
  fehler: (p) => [
    { ask: 1, v: p.y * 10, msg: 'Eine Stelle zu viel. Von Vorsatz zu Vorsatz sind es hier 3 Stellen.' },
    { ask: 1, v: p.y / 10, msg: 'Eine Stelle zu wenig. Von Vorsatz zu Vorsatz sind es hier 3 Stellen.' },
  ],
  tipps: (p) => [
    'Jeder Schritt von Vorsatz zu Vorsatz (µ, m, –, k, M) ist der Faktor 1000: 3 Stellen.',
    `Zähle, wie viele Dreiergruppen Nullen oder Dezimalstellen du wegbringen musst. Je 3 Stellen: ein Vorsatz weiter.`,
  ],
  loesung: (p) => {
    const dE = expo(reihe19(p).vs[p.start]) - expo(reihe19(p).vs[p.ziel]);
    return [
      `${zahl(inEinheit(p, p.start), exakt(inEinheit(p, p.start)))} ${einh(p, p.start)} = ${zahl(inEinheit(p, p.start), exakt(inEinheit(p, p.start)))} · ${zehnHoch(dE)} ${einh(p, p.ziel)} = <b>${zahl(p.y, exakt(p.y))} ${einh(p, p.ziel)}</b>`,
      `Das Komma rutscht um ${Math.abs(dE)} Stellen nach ${dE > 0 ? 'rechts' : 'links'}.`,
    ];
  },
  loesungsbild: (p) => vorsatzLeiste([{ von: reihe19(p).vs[p.start], nach: reihe19(p).vs[p.ziel], text: `· ${zehnHoch(expo(reihe19(p).vs[p.start]) - expo(reihe19(p).vs[p.ziel]))}` }], { einheit: reihe19(p).e }),
});

// ---------- Volumen und Liter ----------
interface P20 { l: number; b: number; h: number }
const vol = (p: P20) => (p.l * p.b * p.h) / 1e6; // dm³ = l
const fu20 = task<P20>({
  id: 'fu20', karte: 'einheiten', stufe: 2, familie: 'rechnen', title: 'Volumen in Liter', src: RB('S. 25–27'),
  gen: () => ({ l: rng(300, 1200, 50), b: rng(200, 600, 50), h: rng(200, 700, 50) }),
  draw: (p) => tank({ l: p.l, b: p.b, h: p.h }),
  text: (p) => `Ein Ölbehälter (Quader, innen gemessen) ist ${p.l} mm lang, ${p.b} mm breit und ${p.h} mm hoch.<br>a) Wie viele Liter Öl fasst er? b) Wie viele m³ sind das?<br>${gg(`l = ${p.l} mm, b = ${p.b} mm, h = ${p.h} mm`, 'V in l und in m³')}`,
  asks: (p) => [{ k: 'a) V', unit: 'l', v: vol(p), d: stellen(vol(p)) }, { k: 'b) V', unit: 'm³', v: vol(p) / 1000, d: stellen(vol(p) / 1000) }],
  fehler: (p) => [
    { ask: 0, v: vol(p) * 100, msg: 'Beim Volumen ist der Faktor pro Stufe 1000 (3 Stellen), nicht 100. 1 dm³ = 1000 cm³ = 1 000 000 mm³.' },
    { ask: 0, v: vol(p) * 10, msg: 'Rechne die Masse zuerst in dm um (100 mm = 1 dm). Dann gibt V direkt dm³ = Liter.' },
    { ask: 1, v: vol(p) / 100, msg: 'Von dm³ zu m³ ist der Faktor 1000, nicht 100.' },
  ],
  tipps: (p) => [
    'Am einfachsten: alle Masse zuerst in dm umrechnen. Dann ist V in dm³, und 1 dm³ = 1 l.',
    `${p.l} mm = ${fmt(p.l / 100)} dm, ${p.b} mm = ${fmt(p.b / 100)} dm, ${p.h} mm = ${fmt(p.h / 100)} dm.`,
    'Volumen: 3 Stellen pro Stufe. 1 m³ = 1000 dm³.',
  ],
  loesung: (p) => [
    'V = l · b · h',
    gg(`l = ${p.l} mm = ${fmt(p.l / 100)} dm, b = ${fmt(p.b / 100)} dm, h = ${fmt(p.h / 100)} dm`, 'V in l und m³'),
    `a) V = ${fmt(p.l / 100)} dm · ${fmt(p.b / 100)} dm · ${fmt(p.h / 100)} dm = ${zahl(vol(p), stellen(vol(p)))} dm³ = <b>${zahl(vol(p), stellen(vol(p)))} l</b> (1 l = 1 dm³)`,
    `b) V = ${zahl(vol(p), stellen(vol(p)))} dm³ : 1000 = <b>${zahl(vol(p) / 1000, stellen(vol(p) / 1000))} m³</b>`,
  ],
});

// ---------- inch ----------
interface P21 { mm: number; inch: number }
const fu21 = task<P21>({
  id: 'fu21', karte: 'einheiten', stufe: 1, familie: 'rechnen', title: 'Millimeter und inch', src: RB('S. 27 und S. 28 Nr. 4–5'),
  // Buch: 1356 mm = 53,39 inch (Nr. 4); 1,557 inch = 39,55 mm (Nr. 5a)
  gen: erst({ mm: 1356, inch: 1.557 }, () => ({ mm: rng(20, 2500, 1), inch: pick([rng(0.25, 4, 0.125), rng(1.05, 9.95, 0.001)]) })),
  draw: (p) => lineal(p.inch),
  text: (p) => `1 inch = 25,4 mm (Zoll, Zeichen ″). a) Rechne ${fmt(p.mm)} mm in inch um. b) Ein Rohr hat ${fmt(p.inch, 3)} inch Aussendurchmesser. Wie viele mm sind das?`,
  asks: (p) => [{ k: 'a) in inch', unit: 'inch', v: p.mm / 25.4, d: 2 }, { k: 'b) in mm', unit: 'mm', v: p.inch * 25.4, d: 2 }],
  fehler: (p) => [
    { ask: 0, v: p.mm * 25.4, msg: 'Ein inch ist grösser als ein mm. In inch gibt es darum eine kleinere Zahl: durch 25,4 teilen.' },
    { ask: 1, v: p.inch / 25.4, msg: 'Ein mm ist kleiner als ein inch. In mm gibt es darum eine grössere Zahl: mal 25,4.' },
  ],
  tipps: () => ['1 inch = 25,4 mm.', 'mm → inch: durch 25,4. inch → mm: mal 25,4.', 'Kontrolle: Die Zahl in mm ist immer etwa 25-mal grösser als in inch.'],
  loesung: (p) => [
    '1 inch = 25,4 mm',
    `a) ${fmt(p.mm)} mm : 25,4 mm/inch = <b>${zahl(p.mm / 25.4, 2)} inch</b>`,
    `b) ${fmt(p.inch, 3)} inch · 25,4 mm/inch = <b>${zahl(p.inch * 25.4, 2)} mm</b>`,
  ],
});

// ---------- Zusammengesetzte Einheiten ----------
// Dichte in kg/dm³: nur Werte aus Rechenbuch Metall S. 55, Tabelle 1 «Dichte» (Aluminium 2,7; Gusseisen 7,3; Kupfer 8,9; Stahl 7,85; Titan 4,5).
// Messing und PVC (früher hier) stehen nicht in dieser Tabelle und wurden entfernt (Prüfung 05.12.).
const STOFFE: [string, number][] = [['Stahl', 7.85], ['Aluminium', 2.7], ['Kupfer', 8.9], ['Gusseisen', 7.3], ['Titan', 4.5]];
interface P22 { art: 'dichte' | 'druck'; s: number; p: number }
const fu22 = task<P22>({
  id: 'fu22', karte: 'einheiten', stufe: 2, familie: 'kette', title: 'Zusammengesetzte Einheiten', src: RB('S. 28 Nr. 5'),
  gen: () => ({ art: pick(['dichte', 'druck'] as const), s: Math.floor(Math.random() * STOFFE.length), p: rng(5, 95, 0.05) }),
  draw: (p) => einheitQuadrat(p.art === 'dichte' ? 'volumen' : 'flaeche'),
  text: (p) =>
    p.art === 'dichte'
      ? `${STOFFE[p.s][0]} hat die Dichte ρ = ${zahl(STOFFE[p.s][1])} kg/dm³. Rechne um: a) in g/cm³ b) in kg/m³.`
      : `Eine Flächenpressung beträgt p = ${zahl(p.p, 2)} N/cm². Rechne um: a) in N/mm² b) in N/m² (= Pa).`,
  asks: (p) =>
    p.art === 'dichte'
      ? [{ k: 'a) ρ', unit: 'g/cm³', v: STOFFE[p.s][1], d: 2 }, { k: 'b) ρ', unit: 'kg/m³', v: STOFFE[p.s][1] * 1000, d: 0 }]
      : [{ k: 'a) p', unit: 'N/mm²', v: p.p / 100, d: 4 }, { k: 'b) p', unit: 'N/m²', v: sauber(p.p * 1e4), d: 0 }],
  fehler: (p) =>
    p.art === 'dichte'
      ? [
        { ask: 0, v: STOFFE[p.s][1] / 1000, msg: 'Zähler und Nenner werden beide 1000-mal kleiner (kg → g, dm³ → cm³). Die Zahl bleibt gleich.' },
        { ask: 1, v: STOFFE[p.s][1] * 100, msg: '1 m³ = 1000 dm³ (Volumen: 3 Stellen pro Stufe), nicht 100.' },
      ]
      : [
        { ask: 0, v: p.p * 100, msg: '1 cm² = 100 mm². Auf 1 mm² kommt darum nur ein Hundertstel der Kraft: durch 100 teilen.' },
        { ask: 0, v: p.p / 10, msg: 'Fläche: 2 Stellen pro Stufe. 1 cm² = 100 mm², nicht 10 mm².' },
        { ask: 1, v: p.p * 100, msg: '1 m² = 10 000 cm² (2 Stufen, je 2 Stellen). Darum mal 10 000.' },
      ],
  tipps: (p) =>
    p.art === 'dichte'
      ? ['Zähler und Nenner einzeln umrechnen.', '1 kg = 1000 g, 1 dm³ = 1000 cm³. 1 m³ = 1000 dm³.']
      : ['Nur der Nenner hat eine andere Einheit. Die Kraft bleibt gleich.', '1 cm² = 100 mm². 1 m² = 10 000 cm².'],
  loesung: (p) =>
    p.art === 'dichte'
      ? [
        `a) ρ = ${zahl(STOFFE[p.s][1])} kg/dm³ = ${zahl(STOFFE[p.s][1] * 1000)} g / 1000 cm³ = <b>${zahl(STOFFE[p.s][1])} g/cm³</b>`,
        `b) ρ = ${zahl(STOFFE[p.s][1])} kg / (1 dm³) = ${zahl(STOFFE[p.s][1])} kg / (0,001 m³) = <b>${zahl(STOFFE[p.s][1] * 1000)} kg/m³</b>`,
      ]
      : [
        `a) p = ${zahl(p.p, 2)} N / (1 cm²) = ${zahl(p.p, 2)} N / (100 mm²) = <b>${zahl(p.p / 100, 4)} N/mm²</b>`,
        `b) p = ${zahl(p.p, 2)} N / (1 cm²) = ${zahl(p.p, 2)} N / (0,0001 m²) = <b>${zahl(p.p * 1e4, 0)} N/m²</b>`,
      ],
});

// ---------- µm im Kopf ----------
const LAGEN: [string, number, number][] = [
  ['Die Toleranz einer Bohrung ist', 0.009, 0.05],
  ['Ein Haar ist etwa', 0.04, 0.09],
  ['Eine Folie ist', 0.008, 0.06],
  ['Die Rundheitsabweichung einer Welle ist', 0.002, 0.02],
];
interface P23 { lage: number; mm: number; um: number }
const fu23 = task<P23>({
  id: 'fu23', karte: 'einheiten', stufe: 1, familie: 'schaetzen', title: 'Mikrometer im Kopf', src: 'Kreativ',
  gen: () => {
    const lage = Math.floor(Math.random() * LAGEN.length);
    return { lage, mm: rng(LAGEN[lage][1], LAGEN[lage][2], 0.001), um: pick([rng(0.4, 6.3, 0.1), rng(8, 95, 1), rng(120, 850, 10)]) };
  },
  draw: () => vorsatzLeiste([{ von: 'm', nach: 'µ', text: '· 1000' }], { einheit: 'm' }),
  text: (p) => `Ohne Taschenrechner: a) ${LAGEN[p.lage][0]} ${zahl(p.mm, 3)} mm. Wie viele µm sind das? b) Ein Messgerät zeigt ${zahl(p.um)} µm. Wie viele mm sind das?`,
  asks: (p) => [{ k: 'a) in µm', unit: 'µm', v: sauber(p.mm * 1000), d: 1 }, { k: 'b) in mm', unit: 'mm', v: sauber(p.um / 1000), d: exakt(sauber(p.um / 1000)) }],
  fehler: (p) => [
    { ask: 0, v: p.mm * 100, msg: '1 mm = 1000 µm: Komma 3 Stellen nach rechts, nicht 2.' },
    { ask: 1, v: p.um / 100, msg: '1000 µm = 1 mm: Komma 3 Stellen nach links, nicht 2.' },
  ],
  tipps: () => ['1 mm = 1000 µm (µ heisst Millionstel, m heisst Tausendstel).', 'mm → µm: Komma 3 Stellen nach rechts. µm → mm: 3 Stellen nach links.'],
  loesung: (p) => [
    '1 mm = 1000 µm',
    `a) ${zahl(p.mm, 3)} mm · 1000 = <b>${zahl(p.mm * 1000, 1)} µm</b>`,
    `b) ${zahl(p.um)} µm : 1000 = <b>${zahl(p.um / 1000, exakt(sauber(p.um / 1000)))} mm</b>`,
  ],
});

// ---------- Bild-Erklärungen ----------
fu17.erklaerung = (p) => {
  const a = sauber(p.x * 10 ** expo(p.va)), b = sauber(p.y / 10 ** expo(p.vb));
  return E(
    ['Jeder Vorsatz steht für eine Zehnerpotenz. Die Hochzahl sagt, um wie viele Stellen das Komma rutscht.', () => vorsatzLeiste([])],
    [`a) ${p.va} heisst ${zehnHoch(expo(p.va))}: ${fmt(p.x)} ${p.va}${p.ea} = ${fmt(p.x)} · ${zehnHoch(expo(p.va))} ${p.ea} = <b>${zahl(a, exakt(a))} ${p.ea}</b>.`, () => vorsatzLeiste([{ von: p.va, nach: '', text: `· ${zehnHoch(expo(p.va))}` }])],
    [`b) ${p.vb}${p.eb} ist ${zehnHoch(expo(p.vb))} ${p.eb}. Darum durch ${zehnHoch(expo(p.vb))} teilen: <b>${zahl(b, exakt(b))} ${p.vb}${p.eb}</b>.`, () => vorsatzLeiste([{ von: '', nach: p.vb, text: `: ${zehnHoch(expo(p.vb))}`, unten: true }])],
  );
};
fu18.erklaerung = (p) => E(
  ['Das SI hat 7 Basisgrössen mit je einer Basiseinheit. Alle anderen Einheiten setzt man daraus zusammen.', () => basisTabelle(p.b)],
  [`a) Die Basiseinheit der ${basis18(p).groesse} ist <b>${basis18(p).e}</b>. Achtung: Bei der Masse ist es das Kilogramm, nicht das Gramm.`, () => basisTabelle(p.b, true)],
  [`b) ${zahl(p.x, exakt(p.x))} ${von18(p).u} = <b>${zahl(wert18(p), exakt(wert18(p)))} ${basis18(p).e}</b>.`, undefined],
);
fu19.erklaerung = (p) => E(
  ['Von Vorsatz zu Vorsatz (µ, m, –, k, M) ist der Faktor 1000. Je 3 Stellen wechselt man den Vorsatz.', () => vorsatzLeiste([{ von: reihe19(p).vs[p.start], nach: '?', text: '' }], { einheit: reihe19(p).e })],
  [`Die Zahl soll zwischen 1 und 999 liegen. Das passt mit <b>${einh(p, p.ziel)}</b>: ${zahl(p.y, exakt(p.y))} ${einh(p, p.ziel)}.`, () => vorsatzLeiste([{ von: reihe19(p).vs[p.start], nach: reihe19(p).vs[p.ziel], text: `· ${zehnHoch(expo(reihe19(p).vs[p.start]) - expo(reihe19(p).vs[p.ziel]))}` }], { einheit: reihe19(p).e })],
);
fu20.erklaerung = (p) => E(
  ['Der Behälter ist ein Quader: V = l · b · h. Gesucht ist das Volumen in Liter.', () => tank(p)],
  ['Volumen hat 3 Stellen pro Stufe. Rechne die Masse zuerst in dm um. Dann kommt V in dm³, und 1 dm³ = 1 l.', () => einheitenTreppe()],
  [`V = ${fmt(p.l / 100)} dm · ${fmt(p.b / 100)} dm · ${fmt(p.h / 100)} dm = <b>${zahl(vol(p), stellen(vol(p)))} l</b> = ${zahl(vol(p) / 1000, stellen(vol(p) / 1000))} m³.`, () => einheitQuadrat('volumen')],
);
fu21.erklaerung = (p) => E(
  ['Oben Millimeter, unten inch. Ein inch ist 25,4 mm lang.', () => lineal(p.inch)],
  [`a) Ein inch ist grösser als ein mm, also wird die Zahl kleiner: ${fmt(p.mm)} : 25,4 = <b>${zahl(p.mm / 25.4, 2)} inch</b>.`, undefined],
  [`b) Umgekehrt wird die Zahl grösser: ${fmt(p.inch, 3)} · 25,4 = <b>${zahl(p.inch * 25.4, 2)} mm</b>.`, undefined],
);
fu22.erklaerung = (p) =>
  p.art === 'dichte'
    ? E(
      ['Bei einer zusammengesetzten Einheit rechnest du Zähler und Nenner einzeln um. 1 dm³ = 1000 cm³.', () => einheitQuadrat('volumen')],
      [`a) kg → g: mal 1000. dm³ → cm³: auch mal 1000. Die Zahl bleibt: <b>${zahl(STOFFE[p.s][1])} g/cm³</b>.`, undefined],
      [`b) 1 m³ = 1000 dm³. In 1 m³ steckt 1000-mal so viel Masse: <b>${zahl(STOFFE[p.s][1] * 1000)} kg/m³</b>.`, undefined],
    )
    : E(
      ['Bei einer zusammengesetzten Einheit rechnest du Zähler und Nenner einzeln um. 1 cm² = 100 mm².', () => einheitQuadrat('flaeche')],
      [`a) Die Kraft auf 1 cm² verteilt sich auf 100 mm². Auf 1 mm² kommt ein Hundertstel: <b>${zahl(p.p / 100, 4)} N/mm²</b>.`, undefined],
      [`b) 1 m² = 10 000 cm². Auf 1 m² kommt 10 000-mal so viel: <b>${zahl(p.p * 1e4, 0)} N/m²</b>.`, undefined],
    );
fu23.erklaerung = (p) => E(
  ['Zwischen m (Milli) und µ (Mikro) liegt der Faktor 1000. Also 1 mm = 1000 µm.', () => vorsatzLeiste([{ von: 'm', nach: 'µ', text: '· 1000' }], { einheit: 'm' })],
  [`a) Komma 3 Stellen nach rechts: ${zahl(p.mm, 3)} mm = <b>${zahl(p.mm * 1000, 1)} µm</b>. b) Komma 3 Stellen nach links: ${zahl(p.um)} µm = <b>${zahl(p.um / 1000, exakt(sauber(p.um / 1000)))} mm</b>.`, undefined],
);

export const EINHEITEN: Task[] = [fu17, fu18, fu19, fu20, fu21, fu22, fu23];
