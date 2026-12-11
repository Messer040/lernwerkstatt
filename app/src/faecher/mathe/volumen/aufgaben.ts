// Aufgaben zum Kapitel Volumen und Masse (Paket P8, 10.12.2026).
// Quellen: Rechenbuch Metall S. 54–60, Tabellenbuch Metall S. 21 und 25–27, Aufgabentypen der Prüfung QN Flächen, Volumen, Masse, Gewichtskraft.
// Eigene Werte und Texte. Prüfungsstil geg / ges / lös.
import { task, type NumAsk, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { ord, RF, W } from '../../maschinen/hilfe';
import { alsHtml, rechenweg } from '../formelsatz';
import { gg, nurKlar, stellen } from '../qn';
import { zeileHtml } from '../weg';
import * as B from './bilder';
import type { Gabel, Koerper, Kopf, Plan, Pratze, Quader, Schiene, Stab, Stumpf, Trichter, Ventil, Zapfen } from './bilder';
import { RHO, aKugel, aMantelAbschnitt, aMantelKegel, g, kreis, mantelhoehe, sechseck, vHohl, vKegel, vKegelstumpf, vKugel, vKugelabschnitt, vPyrStumpf, vZyl, type Stoff } from './koerper';

const RB = (s: string) => `nach Rechenbuch Metall, S. ${s}`;
const TB = (s: string) => `nach Tabellenbuch Metall, S. ${s}`;
const QN = 'Prüfungsstil QN · Volumen, Masse, Gewichtskraft';
const PI = Math.PI;
type X = [string, string];

/** Formeln ohne Zahlen, erste Zeile im Lösungsweg. */
const FO = (...f: string[]) => `Formel ohne Zahlen: ${f.map((x) => eq(alsHtml(x))).join(' und ')}`;
/** Rechenzeile. */
const Z = (t: string, vor = '') => `${vor ? `${vor} ` : ''}${eq(alsHtml(t))}`;
/** Resultat, doppelt unterstrichen. */
const E = (l: string, r: string, vor = '') => `${vor ? `${vor} ` : ''}${zeileHtml({ l, r, ergebnis: true })}`;
/** Wert mit Einheit, vier gültige Ziffern. */
const q = (v: number, e: string, d = v >= 1000 ? 0 : stellen(v) + 1) => `${fmt(v, d)} ${e}`;
/** Gegebener Wert mit Einheit. */
const w = (v: number, e: string) => `${fmt(v, 3)} ${e}`;
const num = (k: string, unit: string, v: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v, d: stellen(v), ...o });
const rho = (v: number) => w(v, 'kg/dm³');
const G = w(g, 'm/s²');

// ================= Gleichdicke Körper =================
const vo1 = task<{ d: number; h: number }>({
  id: 'vo1', karte: 'gleichdick', stufe: 1, familie: 'rechnen', title: 'Bolzen aus Rundstahl', src: RB('55'),
  // Buch S. 55: d = 12 mm, h = 30 mm → 3393 mm³
  gen: erst({ d: 16, h: 45 }, () => ({ d: pick([10, 12, 14, 16, 18, 20, 25]), h: rng(30, 80, 5) })),
  draw: (p) => B.bolzen(p),
  text: () => `Wie gross sind Volumen und Mantelfläche des Bolzens?<br>${gg('Abmessungen im Bild (mm)', 'a) V in mm³, b) V in cm³, c) A_M in mm²')}`,
  asks: (p) => [num('a) V', 'mm³', vZyl(p.d, p.h)), num('b) V', 'cm³', vZyl(p.d, p.h) / 1000), num('c) A_M', 'mm²', PI * p.d * p.h)],
  fehler: (p) => [
    { ask: 0, v: PI * p.d ** 2 * p.h, msg: 'Du hast d statt r eingesetzt. Entweder π · r² oder π · d² : 4.' },
    { ask: 0, v: PI * p.d * p.h, msg: 'Das ist die Mantelfläche (mm²). Fürs Volumen brauchst du die Grundfläche mal die Höhe.' },
    { ask: 1, v: vZyl(p.d, p.h) / 100, msg: 'Umrechnungszahl 100 gilt für Flächen. Bei Volumen: 1 cm³ = 1000 mm³.' },
    { ask: 2, v: (PI * p.d * p.h) / 2, msg: 'Du hast mit r gerechnet. Der Umfang ist π · d.' },
    { ask: 2, v: vZyl(p.d, p.h), msg: 'Das ist das Volumen. Die Mantelfläche ist Umfang mal Höhe.' },
  ],
  tipps: () => ['Ein Bolzen ist ein gleichdicker Körper: Der Kreisquerschnitt ist überall gleich.', 'Grundfläche zuerst: A = π · d² : 4. Dann mal die Höhe h.', 'Für den Mantel rollst du die Fläche ab. Sie ist ein Rechteck aus Umfang π · d und Höhe h.'],
  loesung: (p) => [FO('V = A · h = [π · d²|4] · h', 'A_M = π · d · h'),
    Z(`V = [π · (${w(p.d, 'mm')})²|4] · ${w(p.h, 'mm')}`, 'a)'), E('V', q(vZyl(p.d, p.h), 'mm³')),
    E('V', `${fmt(vZyl(p.d, p.h), 0)} : 1000 = ${q(vZyl(p.d, p.h) / 1000, 'cm³')}`, 'b)'),
    E('A_M', `π · ${w(p.d, 'mm')} · ${w(p.h, 'mm')} = ${q(PI * p.d * p.h, 'mm²')}`, 'c)')],
});

const aO = (p: Quader) => 2 * (p.l * p.b + p.l * p.h + p.b * p.h);
const vo2 = task<Quader>({
  id: 'vo2', karte: 'gleichdick', stufe: 1, familie: 'rechnen', title: 'Stahlblock: Volumen und Oberfläche', src: TB('25'),
  // Buch S. 25: 6 · 3 · 2 cm → 36 cm³
  gen: erst({ l: 80, b: 50, h: 40 }, () => ({ l: rng(70, 140, 10), b: rng(40, 70, 5), h: rng(25, 60, 5) })),
  draw: (p) => B.quader(p),
  text: () => `Ein Block wird rundum brüniert. Wie gross sind Volumen und Oberfläche?<br>${gg('Abmessungen im Bild (mm)', 'a) V in cm³, b) A_O in cm²')}`,
  asks: (p) => [num('a) V', 'cm³', (p.l * p.b * p.h) / 1000), num('b) A_O', 'cm²', aO(p) / 100)],
  fehler: (p) => [
    { ask: 0, v: (p.l * p.b * p.h) / 100, msg: '1 cm³ = 1000 mm³, nicht 100.' },
    { ask: 1, v: aO(p) / 200, msg: 'Jede Fläche gibt es zweimal. Der Faktor 2 fehlt.' },
    { ask: 1, v: aO(p) / 1000, msg: '1 cm² = 100 mm². Der Faktor 1000 gilt nur für Volumen.' },
    { ask: 1, v: (2 * (p.l + p.b) * p.h) / 100, msg: 'Das ist nur der Mantel. Boden und Deckel fehlen.' },
  ],
  tipps: () => ['Rechne am besten alles zuerst in cm um.', 'Volumen: Länge mal Breite mal Höhe. Oberfläche: drei verschiedene Rechtecke, jedes zweimal.', 'A_O = 2 · (l · b + l · h + b · h)'],
  loesung: (p) => [FO('V = l · b · h', 'A_O = 2 · (l · b + l · h + b · h)'),
    E('V', `${w(p.l / 10, 'cm')} · ${w(p.b / 10, 'cm')} · ${w(p.h / 10, 'cm')} = ${q((p.l * p.b * p.h) / 1000, 'cm³')}`, 'a)'),
    Z(`A_O = 2 · (${w((p.l * p.b) / 100, 'cm²')} + ${w((p.l * p.h) / 100, 'cm²')} + ${w((p.b * p.h) / 100, 'cm²')})`, 'b)'), E('A_O', q(aO(p) / 100, 'cm²'))],
});

interface P3 { art: 'hundert' | 'dichte' | 'hoehe'; A: number; h: number; o: number[][] }
const r3 = (p: P3) => {
  const V = p.A * p.h;
  const v1 = p.art === 'hoehe' ? V / 10 : V, v2 = p.art === 'hundert' ? v1 / 100 : v1 / 1000, m = v2 * 7.85;
  const M = (x: number) => fmt(x, 1);
  return {
    V, falsch: p.art === 'hoehe' ? 0 : p.art === 'hundert' ? 1 : 2,
    zeilen: [
      { nr: '1', l: 'V', r: `${M(p.A)} mm² · ${p.art === 'hoehe' ? `${M(p.h / 10)} cm` : `${M(p.h)} mm`} = ${fmt(v1, 0)} mm³` },
      { nr: '2', l: 'V', r: `${fmt(v2, 2)} cm³` },
      { nr: '3', l: 'm', r: `${fmt(v2, 2)} cm³ · 7,85 ${p.art === 'dichte' ? 'kg/dm³' : 'g/cm³'} = ${M(m)} ${p.art === 'dichte' ? 'kg' : 'g'}` },
    ],
  };
};
const vo3 = task<P3>({
  id: 'vo3', karte: 'gleichdick', stufe: 2, familie: 'fehler', title: 'Wo steckt der Einheitenfehler?', src: 'Kreativ · Fehler finden',
  gen: erst({ art: 'hundert', A: 1200, h: 50, o: [[0, 1, 2]] }, () => ({ art: pick(['hundert', 'dichte', 'hoehe'] as const), A: rng(400, 1600, 100), h: rng(30, 90, 10), o: [[0, 1, 2]] })),
  draw: (p) => rechenweg(r3(p).zeilen, { titel: 'Rechnung eines Lernenden' }),
  text: (p) => `Ein Lernender rechnet die Masse eines Profilstücks aus Stahl. In genau einer Zeile hat er einen Fehler gemacht. Danach rechnet er mit dem falschen Wert weiter.<br>${gg(`A = ${w(p.A, 'mm²')}, h = ${w(p.h, 'mm')}, ρ = ${rho(7.85)}`, 'a) falsche Zeile, b) richtige Masse m in g')}`,
  asks: (p) => {
    const f = r3(p).falsch, grund = ['Zeile 1 stimmt: mm² mal mm ergibt mm³.', f === 0 ? 'Die Umrechnung durch 1000 stimmt. Der Fehler kommt von vorher.' : 'Zeile 2 stimmt: 1000 mm³ sind 1 cm³.', 'Zeile 3 passt: cm³ mal g/cm³ ergibt g. Der Fehler kommt von vorher.'];
    return [{ kind: 'choice', k: 'a) Falsch ist', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3'], a: f, why: grund.map((x, i) => (i === f ? undefined : x)) }, num('b) m', 'g', (p.A * p.h * 7.85) / 1000)];
  },
  fehler: (p) => [
    { ask: 1, v: (p.A * p.h * 7.85) / 100, msg: 'Du teilst durch 100. 1 cm³ = 1000 mm³.' },
    { ask: 1, v: (p.A * p.h * 7.85) / 10000, msg: 'Die Höhe in cm passt nicht zu mm². Rechne zuerst alles in mm.' },
  ],
  tipps: () => ['Prüfe in jeder Zeile nur die Einheiten.', 'mm² · mm = mm³. Pro Stufe bei Volumen: Faktor 1000.', 'cm³ gehört zu g/cm³, dm³ gehört zu kg/dm³. Nie mischen.'],
  loesung: (p) => [FO('V = A · h', 'm = V · ρ'),
    `a) Falsch ist Zeile ${r3(p).falsch + 1}. ${{ hundert: '1 cm³ = 10 mm · 10 mm · 10 mm = 1000 mm³. Geteilt wird durch 1000, nicht durch 100.', dichte: 'cm³ und kg/dm³ passen nicht zusammen. 7,85 kg/dm³ = 7,85 g/cm³. Das Resultat steht in g, nicht in kg.', hoehe: 'mm² mal cm ergibt nicht mm³. Die Höhe muss in mm stehen.' }[p.art]}`,
    Z(`V = ${w(p.A, 'mm²')} · ${w(p.h, 'mm')} = ${q(p.A * p.h, 'mm³')} = ${w((p.A * p.h) / 1000, 'cm³')}`, 'b)'),
    E('m', `${w((p.A * p.h) / 1000, 'cm³')} · ${w(7.85, 'g/cm³')} = ${q((p.A * p.h * 7.85) / 1000, 'g')}`)],
});

const vo4 = task<{ d: number; h: number; z: number; n: number }>({
  id: 'vo4', karte: 'gleichdick', stufe: 2, familie: 'rechnen', title: 'Blechgefäss: Inhalt und Blechbedarf', src: RB('56'),
  gen: erst({ d: 140, h: 200, z: 12, n: 8 }, () => ({ d: rng(100, 200, 10), h: rng(140, 260, 20), z: pick([8, 10, 12, 15]), n: rng(4, 16, 2) })),
  draw: (p) => B.gefaess(p),
  text: (p) => `${p.n} oben offene, zylindrische Gefässe werden aus dünnem Blech gefertigt. Für Falz und Rand braucht es ${p.z} % mehr Blech als die reine Fläche.<br>${gg(`Innenabmessungen im Bild (mm), n = ${p.n}, Zugabe ${p.z} %`, 'a) Inhalt V eines Gefässes in Litern, b) Blech A für alle Gefässe in m²')}`,
  asks: (p) => [num('a) V', 'l', vZyl(p.d, p.h) / 1e6), num('b) A', 'm²', (p.n * (PI * p.d * p.h + kreis(p.d)) * (1 + p.z / 100)) / 1e6)],
  fehler: (p) => {
    const A = (p.n * (PI * p.d * p.h + kreis(p.d))) / 1e6, k = 1 + p.z / 100;
    return [
      { ask: 0, v: (4 * vZyl(p.d, p.h)) / 1e6, msg: 'Du hast d statt r quadriert: A = π · d² : 4.' },
      { ask: 1, v: A, msg: 'Die Zugabe fehlt.' },
      { ask: 1, v: ((p.n * (PI * p.d * p.h + 2 * kreis(p.d))) / 1e6) * k, msg: 'Das Gefäss ist oben offen. Es hat nur einen Boden.' },
      { ask: 1, v: ((p.n * PI * p.d * p.h) / 1e6) * k, msg: 'Der Boden fehlt.' },
      { ask: 1, v: (A / p.n) * k, msg: `Das ist das Blech für ein Gefäss. Es sind ${p.n}.` },
    ];
  },
  tipps: () => ['1 l = 1 dm³. Rechne d und h zuerst in dm um.', 'Blech = Mantel + ein Boden: π · d · h + π · d² : 4.', 'Am Schluss mal Anzahl und mal (1 + Zugabe). 12 % Zugabe heisst mal 1,12.'],
  loesung: (p) => {
    const d = p.d / 100, h = p.h / 100, A = PI * d * h + kreis(d);
    return [FO('V = [π · d²|4] · h', 'A = π · d · h + [π · d²|4]'),
      E('V', `[π · (${w(d, 'dm')})²|4] · ${w(h, 'dm')} = ${q(vZyl(d, h), 'dm³')} = ${q(vZyl(d, h), 'l')}`, 'a)'),
      Z(`A = π · ${w(d, 'dm')} · ${w(h, 'dm')} + [π · (${w(d, 'dm')})²|4] = ${q(A, 'dm²')}`, 'b) ein Gefäss:'),
      E('A', `${p.n} · ${q(A, 'dm²')} · ${fmt(1 + p.z / 100)} = ${q(p.n * A * (1 + p.z / 100), 'dm²')} = ${q((p.n * A * (1 + p.z / 100)) / 100, 'm²')}`)];
  },
});

const vo5 = task<{ D: number; d: number; s: number; t: number }>({
  id: 'vo5', karte: 'gleichdick', stufe: 3, familie: 'kette', knobel: true, title: 'Hydraulikzylinder: Ölvolumen pro Hub', src: RB('56'),
  gen: erst({ D: 120, d: 80, s: 400, t: 10 }, () => { const [D, d] = pick([[80, 45], [80, 56], [100, 56], [100, 70], [125, 70], [125, 90], [160, 90], [160, 110]]); return { D, d, s: rng(300, 500, 50), t: rng(6, 12, 1) }; }),
  draw: (p) => B.hydraulik(p),
  text: (p) => `Beim Ausfahren strömt das Öl durch A auf die volle Kolbenfläche. Beim Einfahren strömt es durch B auf die Seite der Kolbenstange. Ein Doppelhub (aus und ein) dauert ${p.t} s.<br>${gg(`D, d und Hub im Bild (mm), t = ${w(p.t, 's')}`, 'a) Ölvolumen V_1 zum Ausfahren, b) Ölvolumen V_2 zum Einfahren, c) Volumenstrom Q')}`,
  asks: (p) => { const a = vZyl(p.D, p.s) / 1e6, b = vHohl(p.D, p.d, p.s) / 1e6; return [num('a) V_1', 'l', a), num('b) V_2', 'l', b), num('c) Q', 'l/min', ((a + b) / p.t) * 60)]; },
  fehler: (p) => {
    const a = vZyl(p.D, p.s) / 1e6, b = vHohl(p.D, p.d, p.s) / 1e6;
    return [
      { ask: 0, v: 4 * a, msg: 'd² statt r²: Teile π · D² durch 4.' },
      { ask: 1, v: a, msg: 'Auf dieser Seite sitzt die Kolbenstange. Ihr Volumen fehlt dem Öl.' },
      { ask: 1, v: vZyl(p.D - p.d, p.s) / 1e6, msg: 'Nicht (D − d)² rechnen, sondern D² − d².' },
      { ask: 1, v: vZyl(p.d, p.s) / 1e6, msg: 'Das ist das Volumen der Stange. Du brauchst den Ringraum.' },
      { ask: 2, v: (a + b) / p.t, msg: 'Das sind Liter pro Sekunde. Mal 60 ergibt l/min.' },
      { ask: 2, v: ((2 * a) / p.t) * 60, msg: 'Der Rückhub braucht weniger Öl als der Vorhub.' },
    ];
  },
  tipps: () => ['Beim Ausfahren füllt das Öl einen Zylinder, beim Einfahren einen Hohlzylinder.', 'Ringraum: V_2 = π · s : 4 · (D² − d²).', 'Pro Doppelhub braucht es V_1 + V_2. Teile durch die Zeit und rechne auf eine Minute um.'],
  loesung: (p) => {
    const D = p.D / 100, d = p.d / 100, s = p.s / 100, a = vZyl(D, s), b = vHohl(D, d, s);
    return [FO('V_1 = [π · D²|4] · s', 'V_2 = [π · s|4] · (D² − d²)', 'Q = [V_1 + V_2|t]'),
      E('V_1', `[π · (${w(D, 'dm')})²|4] · ${w(s, 'dm')} = ${q(a, 'dm³')} = ${q(a, 'l')}`, 'a)'),
      E('V_2', `[π · ${w(s, 'dm')}|4] · ((${w(D, 'dm')})² − (${w(d, 'dm')})²) = ${q(b, 'l')}`, 'b)'),
      E('Q', `[${q(a, 'l')} + ${q(b, 'l')}|${w(p.t, 's')}] · ${w(60, 's/min')} = ${q(((a + b) / p.t) * 60, 'l/min')}`, 'c)')];
  },
});

const vo6 = task<{ D: number; d: number; h: number; n: number }>({
  id: 'vo6', karte: 'gleichdick', stufe: 2, familie: 'rechnen', title: 'Gleitlagerbuchse als Hohlzylinder', src: 'nach Rechenbuch Metall, S. 59, und Tabellenbuch Metall, S. 25',
  // Tabellenbuch S. 25: D = 42, d = 20, h = 80 → 85 703 mm³
  gen: erst({ D: 50, d: 40, h: 45, n: 20 }, () => { const d = rng(20, 60, 5); return { D: d + pick([8, 10, 12, 16]), d, h: rng(25, 70, 5), n: pick([10, 20, 25, 50]) }; }),
  draw: (p) => B.hohl(p),
  text: (p) => `${p.n} Gleitlagerbuchsen aus CuSn10P sind bestellt. Fasen zählen nicht.<br>${gg(`Abmessungen im Bild (mm), ρ = ${rho(8.7)}`, `a) V einer Buchse in cm³, b) m von ${p.n} Buchsen in kg`)}`,
  asks: (p) => [num('a) V', 'cm³', vHohl(p.D, p.d, p.h) / 1000), num('b) m', 'kg', (p.n * vHohl(p.D, p.d, p.h) * 8.7) / 1e6)],
  fehler: (p) => {
    const V = vHohl(p.D, p.d, p.h) / 1000;
    return [
      { ask: 0, v: vZyl(p.D, p.h) / 1000, msg: 'Die Bohrung ist noch dabei. Zieh sie ab.' },
      { ask: 0, v: vZyl(p.D - p.d, p.h) / 1000, msg: '(D − d)² ist nicht dasselbe wie D² − d². Zuerst quadrieren, dann abziehen.' },
      { ask: 0, v: 4 * V, msg: 'Der Faktor 4 im Nenner fehlt: π · h : 4 · (D² − d²).' },
      { ask: 1, v: (V * 8.7) / 1000, msg: 'Das ist die Masse von einer Buchse.' },
      { ask: 1, v: p.n * V * 8.7, msg: 'cm³ mal g/cm³ ergibt Gramm. In kg: durch 1000.' },
    ];
  },
  tipps: () => ['Ein Hohlzylinder ist ein grosser Zylinder minus ein kleiner Zylinder.', 'V = π · h : 4 · (D² − d²)', 'ρ = 8,7 kg/dm³ = 8,7 g/cm³. Mit V in cm³ bekommst du Gramm.'],
  loesung: (p) => {
    const V = vHohl(p.D, p.d, p.h) / 1000;
    return [FO('V = [π · h|4] · (D² − d²)', 'm = n · V · ρ'),
      Z(`V = [π · ${w(p.h, 'mm')}|4] · ((${w(p.D, 'mm')})² − (${w(p.d, 'mm')})²) = ${q(V * 1000, 'mm³')}`, 'a)'), E('V', q(V, 'cm³')),
      E('m', `${p.n} · ${q(V, 'cm³')} · ${w(8.7, 'g/cm³')} = ${q(p.n * V * 8.7, 'g')} = ${q((p.n * V * 8.7) / 1000, 'kg')}`, 'b)')];
  },
});

const FAKT: [number, string][] = [[0.25, 'ein Viertel so gross'], [0.5, 'halb so gross'], [1, 'gleich gross'], [2, 'doppelt so gross'], [4, 'viermal so gross']];
const vo7 = task<{ fd: number; fh: number; o: number[][] }>({
  id: 'vo7', karte: 'gleichdick', stufe: 2, familie: 'waswaere', title: 'Durchmesser anders, Höhe anders', src: 'Kreativ · Was wäre wenn',
  gen: erst({ fd: 2, fh: 0.5, o: [[2, 0, 1, 3], [1, 3, 0, 2]] }, () => { const [fd, fh] = pick([[2, 0.5], [2, 0.25], [0.5, 2], [0.5, 4], [2, 1]]); return { fd, fh, o: ord(4, 4) }; }),
  draw: (p) => B.vergleich(p.fd, p.fh),
  text: () => 'Zylinder A hat den Durchmesser d und die Höhe h. Zylinder B hat andere Abmessungen (siehe Bild). Vergleiche B mit A, ohne Taschenrechner.',
  asks: (p) => {
    const v = p.fd ** 2 * p.fh, a = p.fd * p.fh;
    const bau = (x: number, warum: (y: number) => string): [string, X[]] => {
      const nah = FAKT.filter(([y]) => y !== x).sort((m, n) => Math.abs(Math.log2(m[0] / x)) - Math.abs(Math.log2(n[0] / x)));
      const muss = nah.filter(([y]) => y === a || y === v || y === p.fd ** 2), rest = nah.filter((z) => !muss.includes(z));
      return [FAKT.find(([y]) => y === x)![1], [...muss, ...rest].slice(0, 3).map(([y, t]): X => [t, warum(y)])];
    };
    const [r1, f1] = bau(v, (y) => (y === a ? 'Du hast den Durchmesser nur einfach gezählt. Er steht im Quadrat.' : y === p.fd ** 2 ? 'Das gilt nur für die Grundfläche. Die Höhe ändert sich auch.' : 'Rechne: Faktor von d im Quadrat mal Faktor von h.'));
    const [r2, f2] = bau(a, (y) => (y === v ? 'Das gilt für das Volumen. Beim Mantel zählt d nur einfach.' : 'A_M = π · d · h: Faktor von d mal Faktor von h.'));
    return [W('a) Das Volumen von B ist', p.o[0], r1, f1), W('b) Die Mantelfläche von B ist', p.o[1], r2, f2)];
  },
  tipps: () => ['Schau, wo d und h in den beiden Formeln stehen.', 'Im Volumen steht d². Doppelter Durchmesser heisst: vierfache Grundfläche.', 'Im Mantel steht d ohne Quadrat: A_M = π · d · h.'],
  loesung: (p) => [FO('V = [π · d²|4] · h', 'A_M = π · d · h'),
    `a) Faktor für V: ${eq(`(${fmt(p.fd)})² · ${fmt(p.fh)} = ${fmt(p.fd ** 2 * p.fh)}`)}. B ist ${FAKT.find(([y]) => y === p.fd ** 2 * p.fh)![1]}.`,
    `b) Faktor für A_M: ${eq(`${fmt(p.fd)} · ${fmt(p.fh)} = ${fmt(p.fd * p.fh)}`)}. Der Mantel ist ${FAKT.find(([y]) => y === p.fd * p.fh)![1]}.`],
});

// ================= Spitze und abgestumpfte Körper, Kugel =================
const F_KS = 'V = π · h : 12 · (D² + d² + D · d)', F_PS = 'V = h : 3 · (A_1 + A_2 + √(A_1 · A_2))';
const FORM: Record<Koerper, { name: string; nah: X[]; f: string; ff: X[]; merk: string }> = {
  prisma: { name: 'Prisma', nah: [['Pyramide', 'Eine Pyramide läuft in eine Spitze zu.'], ['Pyramidenstumpf', 'Beim Stumpf ist die Deckfläche kleiner als die Grundfläche.']], f: 'V = A · h', ff: [['V = A · h : 3', 'Das Drittel gilt nur für spitze Körper.'], ['V = A · h : 2', 'Durch 2 teilt man bei der Dreiecksfläche, nicht hier.']], merk: 'Der Querschnitt ist überall gleich: gleichdicker Körper.' },
  zylinder: { name: 'Zylinder', nah: [['Kegel', 'Ein Kegel läuft in eine Spitze zu.'], ['Kegelstumpf', 'Beim Stumpf sind die beiden Kreise verschieden gross.']], f: 'V = A · h', ff: [['V = A · h : 3', 'Das Drittel gilt nur für spitze Körper.'], ['V = π · d · h', 'Das ist die Mantelfläche des Zylinders.']], merk: 'Der Kreisquerschnitt ist überall gleich: gleichdicker Körper.' },
  pyramide: { name: 'Pyramide', nah: [['Kegel', 'Ein Kegel hat einen Kreis als Grundfläche.'], ['Prisma', 'Beim Prisma ist der Querschnitt überall gleich.']], f: 'V = A · h : 3', ff: [['V = A · h', 'So gross wäre ein Prisma mit gleicher Grundfläche und Höhe.'], ['V = A · h : 2', 'Durch 2 teilt man bei der Dreiecksfläche. Ein spitzer Körper hat ein Drittel.']], merk: 'Eckige Grundfläche und Spitze: ein Drittel des Prismas.' },
  kegel: { name: 'Kegel', nah: [['Pyramide', 'Eine Pyramide hat eine eckige Grundfläche.'], ['Kegelstumpf', 'Beim Stumpf ist die Spitze abgeschnitten.']], f: 'V = A · h : 3', ff: [['V = A · h', 'So gross wäre ein Zylinder mit gleicher Grundfläche und Höhe.'], ['V = A · h : 2', 'Durch 2 teilt man bei der Dreiecksfläche. Ein spitzer Körper hat ein Drittel.']], merk: 'Runde Grundfläche und Spitze: ein Drittel des Zylinders.' },
  kegelstumpf: { name: 'Kegelstumpf', nah: [['Pyramidenstumpf', 'Ein Pyramidenstumpf hat eckige Flächen oben und unten.'], ['Zylinder', 'Beim Zylinder sind beide Kreise gleich gross.']], f: F_KS, ff: [['V = π · h : 4 · (D² − d²)', 'Das ist die Formel für den Hohlzylinder.'], ['V = π · h : 12 · (D² − d²)', 'Beim Stumpf wird nichts abgezogen. D², d² und D · d werden addiert.']], merk: 'Zwei verschieden grosse Kreise: Kegelstumpf.' },
  pyramidenstumpf: { name: 'Pyramidenstumpf', nah: [['Kegelstumpf', 'Ein Kegelstumpf hat Kreise oben und unten.'], ['Prisma', 'Beim Prisma sind Grund- und Deckfläche gleich gross.']], f: F_PS, ff: [['V = h : 3 · (A_1 + A_2)', 'Hier fehlt der dritte Summand √(A_1 · A_2).'], ['V = h · (A_1 + A_2 + √(A_1 · A_2))', 'Hier fehlt der Faktor 1/3.']], merk: 'Zwei verschieden grosse Rechtecke: Pyramidenstumpf.' },
  kugel: { name: 'Kugel', nah: [['Kugelabschnitt', 'Ein Kugelabschnitt hat eine ebene Schnittfläche.'], ['Zylinder', 'Ein Zylinder hat zwei ebene Kreisflächen.']], f: 'V = π · d³ : 6', ff: [['V = 4 · π · d³ : 3', 'Mit 4/3 muss der Radius stehen: 4/3 · π · r³.'], ['V = π · d²', 'Das ist die Oberfläche der Kugel.']], merk: 'Rundum rund, keine ebene Fläche: Kugel.' },
  kugelabschnitt: { name: 'Kugelabschnitt', nah: [['Kugel', 'Eine ganze Kugel hat keine ebene Fläche.'], ['Kegelstumpf', 'Ein Kegelstumpf hat zwei ebene Kreise und einen geraden Mantel.']], f: 'V = π · h² · (d : 2 − h : 3)', ff: [['V = π · h · (2 · d − h)', 'Das ist die Oberfläche des Kugelabschnitts.'], ['V = π · h² · (d : 2 + h : 3)', 'In der Klammer steht ein Minus.']], merk: 'Eine Kugelkappe mit ebener Schnittfläche: Kugelabschnitt.' },
};
const KOERPER = Object.keys(FORM) as Koerper[];
const vo8 = task<{ art: Koerper; o: number[][] }>({
  id: 'vo8', karte: 'spitz', stufe: 1, familie: 'bild', title: 'Körper erkennen, Formel wählen', src: RB('54'),
  gen: erst({ art: 'kegelstumpf', o: [[1, 0, 2], [0, 2, 1]] }, () => ({ art: pick(KOERPER), o: ord(3, 3) })),
  draw: (p) => B.koerper(p.art),
  text: () => 'Wie heisst der Körper im Bild? Welche Formel gilt für sein Volumen?',
  asks: (p) => { const k = FORM[p.art]; return [W('a) Der Körper heisst', p.o[0], k.name, k.nah), W('b) Formel', p.o[1], k.f, k.ff)]; },
  tipps: () => ['Schau auf die Flächen oben und unten: rund oder eckig? Gleich gross, kleiner oder nur eine Spitze?', 'Gleichdick: A · h. Spitz: ein Drittel davon.', 'Beim Stumpf zählen Grundfläche, Deckfläche und ein dritter Summand.'],
  loesung: (p) => [`a) ${FORM[p.art].merk}`, `b) ${eq(FORM[p.art].f)}`],
});

const vo9 = task<{ d: number; h: number }>({
  id: 'vo9', karte: 'spitz', stufe: 2, familie: 'rechnen', title: 'Kegelspitze: Volumen und Mantel', src: TB('26'),
  // Buch S. 26: d = 52, h = 110 → 77 870 mm³
  gen: erst({ d: 48, h: 70 }, () => ({ d: rng(30, 70, 4), h: rng(50, 110, 5) })),
  draw: (p) => B.kegel(p),
  text: () => `Ein Kegel aus Stahl wird am Mantel gehärtet.<br>${gg('d und h im Bild (mm)', 'a) V in cm³, b) Mantelhöhe h_s in mm, c) Mantelfläche A_M in cm²')}`,
  asks: (p) => [num('a) V', 'cm³', vKegel(p.d, p.h) / 1000), num('b) h_s', 'mm', mantelhoehe(p.d, p.h)), num('c) A_M', 'cm²', aMantelKegel(p.d, p.h) / 100)],
  fehler: (p) => [
    { ask: 0, v: vZyl(p.d, p.h) / 1000, msg: 'Der Faktor 1/3 fehlt. Ein Kegel ist ein Drittel des Zylinders.' },
    { ask: 0, v: (4 * vKegel(p.d, p.h)) / 1000, msg: 'd statt r: Teile π · d² durch 4.' },
    { ask: 1, v: Math.hypot(p.d, p.h), msg: 'Im rechtwinkligen Dreieck liegt d : 2, nicht d.' },
    { ask: 2, v: (PI * p.d * p.h) / 200, msg: 'Für den Mantel zählt die schräge Höhe h_s, nicht h.' },
    { ask: 2, v: aMantelKegel(p.d, p.h) / 50, msg: 'Der Faktor 2 im Nenner fehlt: π · d · h_s : 2.' },
  ],
  tipps: () => ['Volumen: Grundfläche mal Höhe, davon ein Drittel.', 'h_s ist die Hypotenuse. Die Katheten sind h und d : 2 (Pythagoras).', 'A_M = π · d · h_s : 2'],
  loesung: (p) => [FO('V = [π · d²|4] · [h|3]', 'h_s = √[h² + ([d|2])²]', 'A_M = [π · d · h_s|2]'),
    E('V', `[π · (${w(p.d / 10, 'cm')})²|4] · [${w(p.h / 10, 'cm')}|3] = ${q(vKegel(p.d, p.h) / 1000, 'cm³')}`, 'a)'),
    E('h_s', `√[(${w(p.h, 'mm')})² + (${w(p.d / 2, 'mm')})²] = ${q(mantelhoehe(p.d, p.h), 'mm')}`, 'b)'),
    E('A_M', `[π · ${w(p.d / 10, 'cm')} · ${q(mantelhoehe(p.d, p.h) / 10, 'cm')}|2] = ${q(aMantelKegel(p.d, p.h) / 100, 'cm²')}`, 'c)')],
});

const vo10 = task<{ a: number; t: number; n: number; Q: number }>({
  id: 'vo10', karte: 'spitz', stufe: 2, familie: 'kette', title: 'Senkerodieren: Pyramiden abtragen', src: RB('58'),
  gen: erst({ a: 12, t: 6, n: 90, Q: 70 }, () => ({ a: rng(8, 14, 2), t: rng(4, 8, 1), n: rng(60, 150, 10), Q: rng(60, 100, 10) })),
  draw: (p) => B.formnest(p),
  text: (p) => `In eine Formplatte werden ${p.n} Vertiefungen erodiert. Jede ist eine Pyramide mit quadratischer Grundfläche, die Spitze zeigt nach unten.<br>${gg(`Abmessungen im Bild (mm), Abtragleistung ${w(p.Q, 'mm³/min')} (insgesamt)`, 'a) V einer Vertiefung in mm³, b) Zeit für alle in min')}`,
  asks: (p) => [num('a) V', 'mm³', (p.a ** 2 * p.t) / 3), num('b) Zeit', 'min', (p.n * p.a ** 2 * p.t) / 3 / p.Q)],
  fehler: (p) => [
    { ask: 0, v: p.a ** 2 * p.t, msg: 'Der Faktor 1/3 fehlt. Die Vertiefung ist eine Pyramide, kein Quader.' },
    { ask: 0, v: (p.a ** 2 * p.t) / 2, msg: 'Spitze Körper haben ein Drittel, nicht die Hälfte.' },
    { ask: 1, v: (p.a ** 2 * p.t) / 3 / p.Q, msg: `Das ist die Zeit für eine Vertiefung. Es sind ${p.n}.` },
    { ask: 1, v: (p.n * p.a ** 2 * p.t) / p.Q, msg: 'Der Faktor 1/3 fehlt im Volumen.' },
  ],
  tipps: () => ['Die Tiefe t ist die Höhe der Pyramide.', 'V = A · h : 3 mit A = Seite mal Seite.', 'Die Abtragleistung sagt, wie viele mm³ pro Minute weg sind. Zeit = ganzes Volumen geteilt durch Abtragleistung.'],
  loesung: (p) => { const V = (p.a ** 2 * p.t) / 3; return [FO('V = [A · h|3]', 't = [n · V|Q]'),
    E('V', `[${w(p.a, 'mm')} · ${w(p.a, 'mm')} · ${w(p.t, 'mm')}|3] = ${q(V, 'mm³')}`, 'a)'),
    E('t', `[${p.n} · ${q(V, 'mm³')}|${w(p.Q, 'mm³/min')}] = ${q((p.n * V) / p.Q, 'min')}`, 'b)')]; },
});

const vo11 = task<Trichter & { r: number }>({
  id: 'vo11', karte: 'spitz', stufe: 2, familie: 'rechnen', title: 'Einfülltrichter für Granulat', src: RB('58'),
  gen: erst({ D: 280, d: 70, h1: 200, h2: 60, r: 0.6 }, () => ({ D: rng(240, 360, 20), d: rng(50, 90, 10), h1: rng(180, 260, 10), h2: rng(60, 90, 10), r: pick([0.55, 0.6, 0.65, 0.9]) })),
  draw: (p) => B.trichter(p),
  text: (p) => `Der Trichter einer Spritzgiessmaschine ist bis zur Kante des kegeligen Teils mit Granulat gefüllt (gelb). Der Aufsatz oben bleibt leer.<br>${gg(`Innenabmessungen im Bild (mm), Dichte der Schüttung ρ = ${rho(p.r)}`, 'a) V in Litern, b) m in kg')}`,
  asks: (p) => { const V = (vKegelstumpf(p.D, p.d, p.h1) + vZyl(p.d, p.h2)) / 1e6; return [num('a) V', 'l', V), num('b) m', 'kg', V * p.r)]; },
  fehler: (p) => {
    const S = vKegelstumpf(p.D, p.d, p.h1) / 1e6, Y = vZyl(p.d, p.h2) / 1e6;
    return [
      { ask: 0, v: S, msg: 'Das Rohr unten fehlt. Es ist ein Zylinder.' },
      { ask: 0, v: vZyl((p.D + p.d) / 2, p.h1) / 1e6 + Y, msg: 'Mit dem mittleren Durchmesser ist der Kegelstumpf nur ungefähr. Nimm D² + d² + D · d.' },
      { ask: 0, v: ((PI * p.h1) / 12) * (p.D ** 2 + p.d ** 2) / 1e6 + Y, msg: 'In der Klammer fehlt D · d.' },
      { ask: 0, v: 4 * S + Y, msg: 'Mit Durchmessern steht im Nenner 12, nicht 3.' },
      { ask: 1, v: (S + Y) / p.r, msg: 'Masse = Volumen mal Dichte, nicht geteilt.' },
    ];
  },
  tipps: () => ['Zerlege: Kegelstumpf oben, Zylinder unten.', 'Rechne alle Längen in dm. Dann ist V direkt in Litern.', 'V_1 = π · h_1 : 12 · (D² + d² + D · d)'],
  loesung: (p) => {
    const D = p.D / 100, d = p.d / 100, a = p.h1 / 100, b = p.h2 / 100, S = vKegelstumpf(D, d, a), Y = vZyl(d, b);
    return [FO('V_1 = [π · h_1|12] · (D² + d² + D · d)', 'V_2 = [π · d²|4] · h_2', 'm = V · ρ'),
      Z(`V_1 = [π · ${w(a, 'dm')}|12] · (${fmt(D)}² + ${fmt(d)}² + ${fmt(D)} · ${fmt(d)}) dm² = ${q(S, 'dm³')}`, 'a)'),
      Z(`V_2 = [π · (${w(d, 'dm')})²|4] · ${w(b, 'dm')} = ${q(Y, 'dm³')}`),
      E('V', `V_1 + V_2 = ${q(S + Y, 'dm³')} = ${q(S + Y, 'l')}`),
      E('m', `${q(S + Y, 'dm³')} · ${rho(p.r)} = ${q((S + Y) * p.r, 'kg')}`, 'b)')];
  },
});

const vo12 = task<Stumpf>({
  id: 'vo12', karte: 'spitz', stufe: 3, familie: 'rechnen', title: 'Sockel als Pyramidenstumpf', src: TB('26'),
  // Buch S. 26: 40 × 28, 22 × 15, h = 50 → 34 299 mm³
  gen: erst({ l1: 120, b1: 80, l2: 72, b2: 48, h: 60 }, () => { const l1 = rng(100, 160, 20), b1 = rng(60, 90, 10), k = pick([0.5, 0.6, 0.7]); return { l1, b1, l2: Math.round(l1 * k), b2: Math.round(b1 * k), h: rng(50, 90, 10) }; }),
  draw: (p) => B.pyramidenstumpf(p),
  text: () => `Ein Sockel aus Gusseisen hat die Form eines Pyramidenstumpfes.<br>${gg(`Abmessungen im Bild (mm), ρ = ${rho(RHO.Gusseisen)}`, 'a) V in cm³, b) m in kg')}`,
  asks: (p) => { const V = vPyrStumpf(p.l1 * p.b1, p.l2 * p.b2, p.h) / 1000; return [num('a) V', 'cm³', V), num('b) m', 'kg', (V * 7.3) / 1000)]; },
  fehler: (p) => {
    const A1 = p.l1 * p.b1, A2 = p.l2 * p.b2, V = vPyrStumpf(A1, A2, p.h) / 1000;
    return [
      { ask: 0, v: 3 * V, msg: 'Der Faktor 1/3 fehlt.' },
      { ask: 0, v: ((p.h / 3) * (A1 + A2)) / 1000, msg: 'In der Klammer fehlt √(A_1 · A_2).' },
      { ask: 0, v: ((p.h * (A1 + A2)) / 2) / 1000, msg: 'Mittelwert der Flächen mal Höhe ist nur ungefähr. Nimm die Formel mit der Wurzel.' },
      { ask: 1, v: V * 7.3, msg: 'cm³ mal g/cm³ ergibt Gramm. In kg: durch 1000.' },
      { ask: 1, v: (V * 7.85) / 1000, msg: 'Das ist die Dichte von Stahl. Gusseisen hat 7,3 kg/dm³.' },
    ];
  },
  tipps: () => ['Zuerst die Grundfläche A_1 und die Deckfläche A_2 rechnen.', 'In der Klammer stehen drei Summanden: A_1, A_2 und die Wurzel aus A_1 · A_2.', 'Rechne in cm. Dann passt ρ in g/cm³ direkt.'],
  loesung: (p) => {
    const A1 = (p.l1 * p.b1) / 100, A2 = (p.l2 * p.b2) / 100, h = p.h / 10, V = vPyrStumpf(A1, A2, h);
    return [FO('A = l · b', 'V = [h|3] · (A_1 + A_2 + √[A_1 · A_2])', 'm = V · ρ'),
      Z(`A_1 = ${w(p.l1 / 10, 'cm')} · ${w(p.b1 / 10, 'cm')} = ${q(A1, 'cm²')}`, 'a)'), Z(`A_2 = ${w(p.l2 / 10, 'cm')} · ${w(p.b2 / 10, 'cm')} = ${q(A2, 'cm²')}`),
      E('V', `[${w(h, 'cm')}|3] · (${q(A1, 'cm²')} + ${q(A2, 'cm²')} + ${q(Math.sqrt(A1 * A2), 'cm²')}) = ${q(V, 'cm³')}`),
      E('m', `${q(V, 'cm³')} · ${w(7.3, 'g/cm³')} = ${q(V * 7.3, 'g')} = ${q((V * 7.3) / 1000, 'kg')}`, 'b)')];
  },
});

const vo13 = task<{ d: number; h: number }>({
  id: 'vo13', karte: 'spitz', stufe: 2, familie: 'rechnen', title: 'Kugelabschnitt einer Auflage', src: TB('26'),
  // Buch S. 26: d = 8, h = 6 → 226 mm³
  gen: erst({ d: 40, h: 12 }, () => { const d = rng(20, 60, 4); return { d, h: Math.round(d * pick([0.25, 0.3, 0.4, 0.65, 0.7])) }; }),
  draw: (p) => B.kugelabschnitt(p),
  text: () => `Eine Auflage hat die Form eines Kugelabschnitts. Die fertige Kugel wäre so gross wie die Strich-Zweipunktlinie.<br>${gg('Kugeldurchmesser d und Höhe h im Bild (mm)', 'a) V in mm³, b) gewölbte Mantelfläche A_M in mm²')}`,
  asks: (p) => [num('a) V', 'mm³', vKugelabschnitt(p.d, p.h)), num('b) A_M', 'mm²', aMantelAbschnitt(p.d, p.h))],
  fehler: (p) => [
    { ask: 0, v: vKugel(p.d), msg: 'Das ist die ganze Kugel.' },
    { ask: 0, v: PI * p.h ** 2 * (p.d - p.h / 3), msg: 'In der Klammer steht d : 2, also der Radius der Kugel.' },
    { ask: 0, v: PI * p.h * (p.d / 2 - p.h / 3), msg: 'h steht im Quadrat.' },
    { ask: 1, v: aKugel(p.d), msg: 'Das ist die Oberfläche der ganzen Kugel.' },
    { ask: 1, v: PI * p.h * (2 * p.d - p.h), msg: 'Das ist die ganze Oberfläche mit der ebenen Kreisfläche. Gefragt ist nur der gewölbte Teil.' },
  ],
  tipps: () => ['d ist der Durchmesser der ganzen Kugel, nicht der Schnittkreis.', 'V = π · h² · (d : 2 − h : 3)', 'Der gewölbte Mantel: A_M = π · d · h. Gleich wie beim Zylinder mit d und h.'],
  loesung: (p) => [FO('V = π · h² · ([d|2] − [h|3])', 'A_M = π · d · h'),
    E('V', `π · (${w(p.h, 'mm')})² · ([${w(p.d, 'mm')}|2] − [${w(p.h, 'mm')}|3]) = ${q(vKugelabschnitt(p.d, p.h), 'mm³')}`, 'a)'),
    E('A_M', `π · ${w(p.d, 'mm')} · ${w(p.h, 'mm')} = ${q(aMantelAbschnitt(p.d, p.h), 'mm²')}`, 'b)')],
});

const vo14 = task<{ V: number; s: number }>({
  id: 'vo14', karte: 'spitz', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Kugelförmiger Gasbehälter', src: RB('58'),
  gen: erst({ V: 8000, s: 16 }, () => ({ V: rng(3000, 15000, 1000), s: rng(12, 24, 2) })),
  draw: () => B.gasbehaelter('d = ?'),
  text: (p) => `Ein kugelförmiger Gasbehälter soll ${w(p.V, 'm³')} fassen. Die Wand aus Stahl ist dünn: Rechne das Blech mit der Innenkugel.<br>${gg(`V = ${w(p.V, 'm³')}, s = ${w(p.s, 'mm')}, ρ = ${rho(7.85)}`, 'a) d in m, b) Blechfläche A_O in m², c) Masse m der Wand in t, d) Blechfläche eines Würfels mit gleichem Inhalt in m²')}`,
  asks: (p) => { const d = Math.cbrt((6 * p.V) / PI), A = aKugel(d); return [num('a) d', 'm', d), num('b) A_O', 'm²', A), num('c) m', 't', (A * p.s * 7.85) / 1000, { tol: 0.02 }), num('d) A_O Würfel', 'm²', 6 * Math.cbrt(p.V) ** 2)]; },
  fehler: (p) => {
    const d = Math.cbrt((6 * p.V) / PI), A = aKugel(d);
    return [
      { ask: 0, v: d / 2, msg: 'Das ist der Radius.' },
      { ask: 0, v: Math.sqrt((6 * p.V) / PI), msg: 'd steht hoch 3. Du brauchst die dritte Wurzel.' },
      { ask: 1, v: A / 4, msg: 'Das ist nur die Kreisfläche. Die Kugel hat viermal so viel: π · d².' },
      { ask: 1, v: 4 * A, msg: '4 · π gehört zu r². Mit d heisst es π · d².' },
      { ask: 2, v: A * p.s * 7.85, msg: 'Das sind Kilogramm. Gefragt sind Tonnen.' },
      { ask: 3, v: p.V ** (2 / 3), msg: 'Das ist eine Seite. Ein Würfel hat 6 Seiten.' },
    ];
  },
  tipps: () => ['Stelle V = π · d³ : 6 nach d um. Am Schluss die dritte Wurzel ziehen.', 'Blech: Fläche mal Dicke ist das Volumen. 1 m² mit 1 mm Dicke sind genau 1 dm³.', 'Würfel: l = dritte Wurzel aus V, Oberfläche 6 · l².'],
  loesung: (p) => {
    const d = Math.cbrt((6 * p.V) / PI), A = aKugel(d), l = Math.cbrt(p.V);
    return [FO('V = [π · d³|6]', 'A_O = π · d²', 'm = A_O · s · ρ'),
      Z('d³ = [6 · V|π]', 'a)'), E('d', `³√[[6 · ${w(p.V, 'm³')}|π]] = ${q(d, 'm')}`),
      E('A_O', `π · (${q(d, 'm')})² = ${q(A, 'm²')}`, 'b)'),
      Z(`V_Blech = ${q(A, 'm²')} · ${w(p.s, 'mm')} = ${q(A * p.s, 'dm³')}`, 'c)'), E('m', `${q(A * p.s, 'dm³')} · ${rho(7.85)} = ${q(A * p.s * 7.85, 'kg')} = ${q((A * p.s * 7.85) / 1000, 't')}`),
      E('A_O', `6 · l² = 6 · (${q(l, 'm')})² = ${q(6 * l * l, 'm²')}`, 'd) Würfel:'), 'Die Kugel braucht weniger Blech als der Würfel. Kein anderer Körper hat bei gleichem Inhalt eine kleinere Oberfläche.'];
  },
});

// ================= Zusammengesetzte Körper =================
const aPr = (p: Pratze) => [p.l1 * p.b, (p.l2 * p.b) / 2, kreis(p.d)];
const vo15 = task<Pratze>({
  id: 'vo15', karte: 'zusammen', stufe: 1, familie: 'rechnen', title: 'Spannpratze mit Spitze', src: RB('55'),
  // Buch S. 55: 38 + 22, 25, ⌀15, 12 dick → 12 580 mm³
  gen: erst({ l1: 45, l2: 25, b: 30, d: 14, h: 15 }, () => ({ l1: rng(36, 60, 2), l2: rng(16, 30, 2), b: rng(24, 36, 2), d: pick([9, 11, 14]), h: pick([10, 12, 15, 20]) })),
  draw: (p) => B.pratze(p),
  text: () => `Die Spannpratze ist überall gleich dick. Die Dicke t im Bild ist die Höhe h in der Formel.<br>${gg('Abmessungen im Bild (mm), Stahl: ρ = 7,85 g/cm³', 'a) V in cm³, b) m in g')}`,
  asks: (p) => { const [a, b, c] = aPr(p), V = ((a + b - c) * p.h) / 1000; return [num('a) V', 'cm³', V), num('b) m', 'g', V * 7.85)]; },
  fehler: (p) => {
    const [a, b, c] = aPr(p), k = p.h / 1000;
    return [
      { ask: 0, v: (a + b) * k, msg: 'Die Bohrung fehlt. Sie wird abgezogen.' },
      { ask: 0, v: (a + 2 * b - c) * k, msg: 'Die Spitze ist ein Dreieck: l · b : 2.' },
      { ask: 0, v: (a + b - 4 * c) * k, msg: 'Bei der Bohrung hast du d statt r quadriert.' },
      { ask: 0, v: ((p.l1 + p.l2) * p.b + b - c) * k, msg: 'Das untere Mass ist die ganze Länge mit der Spitze. Das Rechteck ist kürzer.' },
      { ask: 0, v: (a + b - c) / 100, msg: 'Das ist die Fläche in cm². Es fehlt noch die Dicke t.' },
    ];
  },
  tipps: () => ['Zerlege die Draufsicht: Rechteck, Dreieck, Kreis.', 'Alle Teile sind gleich dick. Rechne darum zuerst die ganze Fläche, dann einmal mal die Dicke.', 'V = (A_1 + A_2 − A_3) · h'],
  loesung: (p) => { const [a, b, c] = aPr(p), A = a + b - c; return [FO('A_1 = l_1 · b', 'A_2 = [l_2 · b|2]', 'A_3 = [π · d²|4]', 'V = (A_1 + A_2 − A_3) · h', 'm = V · ρ'),
    Z(`A_1 = ${w(p.l1, 'mm')} · ${w(p.b, 'mm')} = ${q(a, 'mm²')}`, 'a)'), Z(`A_2 = [${w(p.l2, 'mm')} · ${w(p.b, 'mm')}|2] = ${q(b, 'mm²')}`), Z(`A_3 = [π · (${w(p.d, 'mm')})²|4] = ${q(c, 'mm²')}`),
    E('V', `${q(A, 'mm²')} · ${w(p.h, 'mm')} = ${q(A * p.h, 'mm³')} = ${q((A * p.h) / 1000, 'cm³')}`), E('m', `${q((A * p.h) / 1000, 'cm³')} · ${w(7.85, 'g/cm³')} = ${q((A * p.h * 7.85) / 1000, 'g')}`, 'b)')]; },
});

const vGa = (p: Gabel) => [p.a * p.a * p.lb, vZyl(p.d2, p.l2), vZyl(p.d3, p.l3), vZyl(p.db, p.a)];
const vo16 = task<Gabel>({
  id: 'vo16', karte: 'zusammen', stufe: 2, familie: 'rechnen', title: 'Drehteil mit Vierkantkopf', src: QN,
  gen: erst({ a: 70, lb: 60, d2: 48, l2: 70, d3: 36, l3: 60, db: 24 }, () => { const a = rng(60, 90, 5), d2 = a - pick([15, 20, 25]), d3 = d2 - pick([10, 12, 15]); return { a, lb: rng(55, 75, 5), d2, l2: rng(60, 90, 5), d3, l3: rng(50, 75, 5), db: pick([16, 20, 25]) }; }),
  draw: (p) => B.gabel(p),
  loesungsbild: (p) => B.gabel(p, true),
  text: () => `Berechne das Volumen des Stahlteils. Die Querbohrung geht durch den ganzen Vierkantkopf.<br>${gg('Abmessungen im Bild (mm)', 'V in mm³')}`,
  asks: (p) => { const [a, b, c, d] = vGa(p); return [num('V', 'mm³', a + b + c - d)]; },
  fehler: (p) => {
    const [a, b, c, d] = vGa(p), G2 = p.lb + p.l2 + p.l3;
    return [
      { ask: 0, v: a + b + c, msg: 'Die Querbohrung fehlt. Sie wird abgezogen.' },
      { ask: 0, v: a + 4 * b + 4 * c - 4 * d, msg: 'd statt r: Bei allen Kreisflächen durch 4 teilen.' },
      { ask: 0, v: a + vZyl(p.d2, p.l2 + p.l3) + c - d, msg: `Das Mass ${fmt(p.l2 + p.l3)} gilt für beide Absätze zusammen. Der dicke Absatz ist kürzer.` },
      { ask: 0, v: p.a * p.a * G2 - d, msg: 'Nur der Kopf ist vierkantig. Das Mass über alles gilt für das ganze Teil.' },
    ];
  },
  tipps: () => ['Vier Teilkörper: Vierkant, dicker Zylinder, dünner Zylinder, Bohrung.', 'Kettenmasse auflösen: Kopflänge = ganze Länge minus Schaftlänge. Dicker Absatz = Schaftlänge minus dünner Absatz.', 'Die Bohrung ist so lang wie der Vierkant dick ist (□-Mass). V = V_1 + V_2 + V_3 − V_4.'],
  loesung: (p) => { const [a, b, c, d] = vGa(p); return [FO('V_1 = a · a · l_1', 'V_2 = [π · d_2²|4] · l_2', 'V_3 = [π · d_3²|4] · l_3', 'V_4 = [π · d_4²|4] · a', 'V = V_1 + V_2 + V_3 − V_4'),
    Z(`l_1 = ${p.lb + p.l2 + p.l3} mm − ${p.l2 + p.l3} mm = ${w(p.lb, 'mm')}`), Z(`l_2 = ${p.l2 + p.l3} mm − ${p.l3} mm = ${w(p.l2, 'mm')}`),
    Z(`V_1 = ${w(p.a, 'mm')} · ${w(p.a, 'mm')} · ${w(p.lb, 'mm')} = ${q(a, 'mm³')}`), Z(`V_2 = [π · (${w(p.d2, 'mm')})²|4] · ${w(p.l2, 'mm')} = ${q(b, 'mm³')}`),
    Z(`V_3 = [π · (${w(p.d3, 'mm')})²|4] · ${w(p.l3, 'mm')} = ${q(c, 'mm³')}`), Z(`V_4 = [π · (${w(p.db, 'mm')})²|4] · ${w(p.a, 'mm')} = ${q(d, 'mm³')}`),
    E('V', `V_1 + V_2 + V_3 − V_4 = ${q(a + b + c - d, 'mm³')}`)]; },
});

const vSc = (p: Schiene) => [p.B * p.H1 * p.L, p.b2 * p.h2 * p.L, ((p.a + p.c) / 2) * (p.H - p.H1) * p.L];
const vo17 = task<Schiene>({
  id: 'vo17', karte: 'zusammen', stufe: 3, familie: 'kette', title: 'Führung: Volumen, Masse, Gewichtskraft', src: QN,
  gen: erst({ B: 160, H1: 64, H: 86, a: 100, c: 70, b2: 90, h2: 32, L: 300 }, () => { const B2 = rng(150, 170, 10), h2 = rng(30, 34, 2), H1 = h2 + rng(30, 36, 2), c = rng(60, 80, 5); return { B: B2, H1, H: H1 + rng(18, 26, 2), a: c + rng(24, 40, 4), c, b2: rng(80, 100, 5), h2, L: rng(250, 400, 50) }; }),
  draw: (p) => B.fuehrung(p),
  loesungsbild: (p) => B.fuehrung(p, true),
  text: () => `Die Führung aus Stahl hat über die ganze Länge denselben Querschnitt. Unten hat sie eine Nut, oben einen Schwalbenschwanz.<br>${gg(`Skizze (mm), ρ = ${rho(7.85)}, g = 9,81 m/s² = 9,81 N/kg`, 'a) V in mm³, b) m in kg, c) F_G in N')}`,
  asks: (p) => { const [a, b, c] = vSc(p), V = a - b + c; return [num('a) V', 'mm³', V), num('b) m', 'kg', (V / 1e6) * 7.85), num('c) F_G', 'N', (V / 1e6) * 7.85 * g)]; },
  fehler: (p) => {
    const [a, b, c] = vSc(p), V = a - b + c, m = (V / 1e6) * 7.85;
    return [
      { ask: 0, v: a + b + c, msg: 'Die Nut ist Luft. Ihr Volumen wird abgezogen.' },
      { ask: 0, v: a - b + p.a * (p.H - p.H1) * p.L, msg: 'Der Schwalbenschwanz ist ein Trapez. Nimm die mittlere Länge (a + c) : 2.' },
      { ask: 0, v: a - b + ((p.a + p.c) / 2) * p.H * p.L, msg: `Das Mass ${fmt(p.H)} geht bis ganz unten. Die Höhe des Trapezes ist ${fmt(p.H)} − ${fmt(p.H1)}.` },
      { ask: 0, v: a - b + 2 * c, msg: 'Beim Trapez fehlt das Teilen durch 2.' },
      { ask: 1, v: m * 10, msg: 'Zwischen mm³ und dm³ liegen 6 Stellen: 1 dm³ = 1 000 000 mm³.' },
      { ask: 2, v: m, msg: 'Das ist die Masse in kg. Die Gewichtskraft ist m · g.' },
      { ask: 2, v: m / g, msg: 'Mal g rechnen, nicht geteilt durch g.' },
    ];
  },
  tipps: () => ['Zerlege das Profil: grosses Rechteck, Nut, Trapez. Alle Teile sind gleich lang.', 'V = V_1 − V_2 + V_3. Das Trapez hat die Fläche (a + c) : 2 · h.', 'Volumen in dm³ umrechnen (durch 1 000 000), dann m = V · ρ und F_G = m · g.'],
  loesung: (p) => {
    const [a, b, c] = vSc(p), V = a - b + c, m = (V / 1e6) * 7.85, h = p.H - p.H1;
    return [FO('V_1 = a_1 · b_1 · l', 'V_2 = a_2 · b_2 · l', 'V_3 = [a + c|2] · h · l', 'V = V_1 − V_2 + V_3', 'm = V · ρ', 'F_G = m · g'),
      Z(`V_1 = ${w(p.B, 'mm')} · ${w(p.H1, 'mm')} · ${w(p.L, 'mm')} = ${q(a, 'mm³')}`, 'a)'), Z(`V_2 = ${w(p.b2, 'mm')} · ${w(p.h2, 'mm')} · ${w(p.L, 'mm')} = ${q(b, 'mm³')}`),
      Z(`V_3 = [${w(p.a, 'mm')} + ${w(p.c, 'mm')}|2] · ${w(h, 'mm')} · ${w(p.L, 'mm')} = ${q(c, 'mm³')}`), E('V', `${q(V, 'mm³')} = ${q(V / 1e6, 'dm³')}`),
      E('m', `${q(V / 1e6, 'dm³')} · ${rho(7.85)} = ${q(m, 'kg')}`, 'b)'), E('F_G', `${q(m, 'kg')} · ${w(g, 'N/kg')} = ${q(m * g, 'N')}`, 'c)')];
  },
});

const planText = (minus: number) => { const plus = [1, 2, 3].filter((n) => n !== minus); return minus ? `V = V_${plus[0]} + V_${plus[1]} − V_${minus}` : 'V = V_1 + V_2 + V_3'; };
const vo18 = task<Plan & { o: number[][] }>({
  id: 'vo18', karte: 'zusammen', stufe: 1, familie: 'bild', title: 'Rechenplan zum Bild', src: 'Kreativ · Bild deuten',
  gen: erst({ zapfen: 'kegelstumpf', nr: [2, 3, 1], o: [[2, 0, 1, 3], [1, 0, 2]] }, () => ({ zapfen: pick(['zylinder', 'kegelstumpf'] as const), nr: pick([[1, 2, 3], [2, 3, 1], [3, 1, 2], [1, 3, 2], [2, 1, 3]]) as [number, number, number], o: ord(4, 3) })),
  draw: (p) => B.plan(p),
  text: (p) => `Das Werkstück ist im Schnitt gezeichnet und in drei Teilkörper zerlegt. Die Teilkörper ${Math.min(p.nr[1], p.nr[2])} und ${Math.max(p.nr[1], p.nr[2])} sind rund, der andere ist eine Platte.`,
  asks: (p) => {
    const [pl, za, bo] = p.nr, k = FORM[p.zapfen];
    return [W('a) Für das Volumen gilt', p.o[0], planText(bo), [
      [planText(za), `Teilkörper ${za} ist schraffiert, also Werkstoff. Er zählt dazu.`], [planText(pl), `Teilkörper ${pl} ist schraffiert, also Werkstoff. Er zählt dazu.`], [planText(0), `Teilkörper ${bo} ist nicht schraffiert. Dort ist Luft.`]]),
    W(`b) Teilkörper ${za} berechnet man mit`, p.o[1], k.f, k.ff)];
  },
  tipps: () => ['Schraffur heisst: geschnittener Werkstoff. Weiss heisst: Luft.', 'Werkstoff zählt plus, Luft zählt minus.', 'Für den Teilkörper: Ist er überall gleich dick oder wird er schmaler?'],
  loesung: (p) => [`a) ${eq(planText(p.nr[2]))}. Die Bohrung (${p.nr[2]}) wird abgezogen.`, `b) ${FORM[p.zapfen].merk} ${eq(FORM[p.zapfen].f)}`],
});

// ================= Dichte, Masse, Gewichtskraft =================
const vo19 = task<{ a: number; h: number; st: Stoff }>({
  id: 'vo19', karte: 'masse', stufe: 1, familie: 'rechnen', title: 'Vierkantstange: Masse und Gewichtskraft', src: RB('55'),
  // Buch S. 55: 50 × 50 × 120, Stahl → 0,3 dm³, 2,355 kg, 23,1 N
  gen: erst({ a: 60, h: 150, st: 'Stahl' }, () => ({ a: rng(30, 80, 10), h: rng(120, 240, 20), st: pick(['Stahl', 'Aluminium', 'Kupfer', 'Titan'] as const) })),
  draw: (p) => B.quader({ l: p.h, b: p.a, h: p.a }),
  text: (p) => `Ein Abschnitt aus quadratischem ${p.st === 'Stahl' ? 'Vierkantstahl' : `Vollmaterial (${p.st})`} liegt auf der Werkbank.<br>${gg(`Abmessungen im Bild (mm), ρ = ${rho(RHO[p.st])}, g = ${G}`, 'a) V in dm³, b) m in kg, c) F_G in N')}`,
  asks: (p) => { const V = (p.a * p.a * p.h) / 1e6, m = V * RHO[p.st]; return [num('a) V', 'dm³', V), num('b) m', 'kg', m), num('c) F_G', 'N', m * g)]; },
  fehler: (p) => {
    const V = (p.a * p.a * p.h) / 1e6, m = V * RHO[p.st];
    return [
      { ask: 0, v: V * 10, msg: 'Pro Stufe gibt es bei Volumen 3 Stellen. Von mm³ zu dm³ sind es 6.' },
      { ask: 0, v: V * 100, msg: 'Pro Stufe gibt es bei Volumen 3 Stellen, nicht 2. Von mm³ zu dm³ sind es 6.' },
      { ask: 1, v: V / RHO[p.st], msg: 'Masse = Volumen mal Dichte, nicht geteilt.' },
      { ask: 2, v: m, msg: 'Das ist die Masse. Die Gewichtskraft ist m · g.' },
      { ask: 2, v: m / g, msg: 'Mal g rechnen, nicht geteilt durch g.' },
    ];
  },
  tipps: () => ['Rechne die Längen zuerst in dm um: 100 mm = 1 dm.', 'm = V · ρ. Mit V in dm³ und ρ in kg/dm³ kommt kg heraus.', 'F_G = m · g mit g = 9,81 m/s².'],
  loesung: (p) => { const V = (p.a * p.a * p.h) / 1e6, m = V * RHO[p.st]; return [FO('V = A · h', 'm = V · ρ', 'F_G = m · g'),
    E('V', `(${w(p.a / 100, 'dm')})² · ${w(p.h / 100, 'dm')} = ${q(V, 'dm³')}`, 'a)'), E('m', `${q(V, 'dm³')} · ${rho(RHO[p.st])} = ${q(m, 'kg')}`, 'b)'), E('F_G', `${q(m, 'kg')} · ${G} = ${q(m * g, 'N')}`, 'c)')]; },
});

const vo20 = task<{ st: Stoff; wahr: boolean; o: number[][] }>({
  id: 'vo20', karte: 'masse', stufe: 1, familie: 'begruenden', title: 'Dichte in drei Einheiten', src: 'Kreativ · Richtig oder falsch',
  gen: erst({ st: 'Stahl', wahr: true, o: [[1, 0, 2]] }, () => ({ st: pick(['Stahl', 'Aluminium', 'Kupfer', 'Gusseisen'] as const), wahr: pick([true, false]), o: ord(3) })),
  draw: (p) => { const r = RHO[p.st]; return B.wuerfel(`${fmt(r)} kg`, '? g'); },
  text: (p) => `Der grosse Würfel hat 1 dm Kantenlänge, der kleine 1 cm. Beide sind aus demselben Stoff: ${p.st}, ρ = ${rho(RHO[p.st])}.`,
  asks: (p) => {
    const r = RHO[p.st];
    return [W('a) 1 cm³ hat die Masse', p.o[0], `${fmt(r)} g`, [[`${fmt(r * 10)} g`, 'In 1 dm³ passen 1000 Würfel zu 1 cm³, nicht 100.'], [`${fmt(r / 10, 3)} g`, 'Zu wenig. Teile die kg durch 1000: Aus kg werden g mit derselben Zahl.']]),
      num('b) ρ', 'kg/m³', r * 1000),
      RF(`c) «1 m³ davon wiegt ${fmt(p.wahr ? r : r * 100)} t.»`, p.wahr, p.wahr ? `1 m³ = 1000 dm³. 1000 · ${fmt(r)} kg = ${fmt(r * 1000)} kg = ${fmt(r)} t.` : `1 m³ = 1000 dm³. Das sind ${fmt(r * 1000)} kg = ${fmt(r)} t.`)];
  },
  fehler: (p) => [{ ask: 1, v: RHO[p.st] / 1000, msg: '1 m³ ist grösser als 1 dm³. Die Zahl muss grösser werden.' }, { ask: 1, v: RHO[p.st] * 100, msg: '1 m³ = 1000 dm³, nicht 100.' }],
  tipps: () => ['Wie viele kleine Würfel passen in den grossen? 10 · 10 · 10.', 'Beides wird durch 1000 geteilt: das Volumen und die Masse. Darum bleibt die Zahl gleich.', '1 kg/dm³ = 1 g/cm³ = 1 t/m³ = 1000 kg/m³'],
  loesung: (p) => { const r = RHO[p.st]; return [FO('ρ = [m|V]'), `a) 1 dm³ = 1000 cm³ und 1 kg = 1000 g. Also ${eq(`${fmt(r)} kg/dm³ = ${fmt(r)} g/cm³`)}.`, `b) 1 m³ = 1000 dm³, also ${E('ρ', q(r * 1000, 'kg/m³'))}`, `c) ${fmt(r * 1000)} kg = ${fmt(r)} t. Die Aussage ist ${p.wahr ? 'richtig' : 'falsch'}.`]; },
});

const PROBE: Stoff[] = ['Aluminium', 'Titan', 'Gusseisen', 'Stahl', 'Kupfer', 'Blei'];
const vo21 = task<{ d: number; h: number; m: number; st: Stoff; o: number[][] }>({
  id: 'vo21', karte: 'masse', stufe: 2, familie: 'umgekehrt', title: 'Welcher Werkstoff liegt auf der Waage?', src: 'Kreativ · Umgekehrt gefragt',
  gen: (() => { const z = (d: number, h: number, st: Stoff, o: number[][]) => ({ d, h, st, o, m: Math.round((vZyl(d, h) / 1000) * RHO[st]) }); return erst(z(40, 50, 'Titan', [[2, 0, 1, 3]]), () => z(rng(30, 50, 5), rng(30, 60, 5), pick(PROBE), ord(4))); })(),
  draw: (p) => B.probe(p),
  text: (p) => `In der Restenkiste liegt ein Zylinder ohne Beschriftung. Bestimme den Werkstoff.<br>${gg(`Abmessungen im Bild (mm), m = ${w(p.m, 'g')}`, 'a) V in cm³, b) ρ in g/cm³, c) Werkstoff')}<br>Dichten in kg/dm³: ${PROBE.map((s) => `${s} ${fmt(RHO[s])}`).join(' · ')}`,
  asks: (p) => {
    const V = vZyl(p.d, p.h) / 1000, i = PROBE.indexOf(p.st), andere = PROBE.filter((s) => s !== p.st).sort((a, b) => Math.abs(PROBE.indexOf(a) - i) - Math.abs(PROBE.indexOf(b) - i)).slice(0, 3);
    return [num('a) V', 'cm³', V), num('b) ρ', 'g/cm³', p.m / V), W('c) Werkstoff', p.o[0], p.st, andere.map((s): X => [s, `${s} hat ρ = ${fmt(RHO[s])} kg/dm³. Das passt nicht zu deinem Wert.`]))];
  },
  fehler: (p) => { const V = vZyl(p.d, p.h) / 1000; return [
    { ask: 0, v: 4 * V, msg: 'd statt r: Teile π · d² durch 4.' }, { ask: 0, v: 10 * V, msg: '1 cm³ = 1000 mm³, nicht 100.' },
    { ask: 1, v: V / p.m, msg: 'Umgekehrt: Masse geteilt durch Volumen.' }, { ask: 1, v: p.m / V / 4, msg: 'Dein Volumen ist viermal zu gross. d statt r?' }]; },
  tipps: () => ['Stelle m = V · ρ nach ρ um.', 'Rechne d und h in cm. Dann ist V in cm³.', 'g/cm³ und kg/dm³ haben dieselbe Zahl. Vergleiche mit der Liste.'],
  loesung: (p) => { const V = vZyl(p.d, p.h) / 1000; return [FO('V = [π · d²|4] · h', 'ρ = [m|V]'),
    E('V', `[π · (${w(p.d / 10, 'cm')})²|4] · ${w(p.h / 10, 'cm')} = ${q(V, 'cm³')}`, 'a)'), E('ρ', `[${w(p.m, 'g')}|${q(V, 'cm³')}] = ${q(p.m / V, 'g/cm³')}`, 'b)'), `c) ${fmt(RHO[p.st])} kg/dm³ gehört zu <b>${p.st}</b>.`]; },
});

const mK = (d: number) => (vKugel(d) / 1000) * 7.85;
const vo22 = task<{ d: number; m: number }>({
  id: 'vo22', karte: 'masse', stufe: 2, familie: 'umgekehrt', title: 'Kugeln zählen mit der Waage', src: RB('58'),
  // Buch S. 58: d = 4 mm, m = 1263 g → rund 4800 Kugeln
  gen: erst({ d: 5, m: 925 }, () => { const d = pick([3, 4, 5, 6, 8]); return { d, m: Math.round(mK(d) * rng(400, 1500, 50)) }; }),
  draw: (p) => B.kugeln(p),
  text: (p) => `Wälzlagerkugeln aus Stahl zählt niemand von Hand. Man wiegt sie. Die Schale ist abgezogen (tariert).<br>${gg(`d = ${w(p.d, 'mm')}, m = ${w(p.m, 'g')}, ρ = ${w(7.85, 'g/cm³')}`, 'a) Masse m_1 einer Kugel in g, b) Anzahl n')}`,
  asks: (p) => [num('a) m_1', 'g', mK(p.d)), num('b) n', 'Stück', p.m / mK(p.d), { d: 0, tol: 0.02 })],
  fehler: (p) => [
    { ask: 0, v: 8 * mK(p.d), msg: '4/3 · π gehört zu r³. Mit d heisst es π · d³ : 6.' },
    { ask: 0, v: mK(p.d) * 10, msg: '1 cm³ = 1000 mm³, nicht 100.' },
    { ask: 0, v: vKugel(p.d) / 1000, msg: 'Das ist das Volumen in cm³. Noch mal die Dichte.' },
    { ask: 1, v: p.m / (8 * mK(p.d)), msg: 'Achtmal zu wenig: d statt r eingesetzt.' },
    { ask: 1, v: p.m / (vKugel(p.d) / 1000), msg: 'Die Dichte fehlt. Teile durch die Masse einer Kugel, nicht durch ihr Volumen.' },
  ],
  tipps: () => ['Zuerst das Volumen von einer Kugel: V = π · d³ : 6.', 'mm³ durch 1000 ergibt cm³. Mal 7,85 g/cm³ ergibt Gramm.', 'Anzahl = ganze Masse geteilt durch Masse einer Kugel.'],
  loesung: (p) => [FO('V = [π · d³|6]', 'm_1 = V · ρ', 'n = [m|m_1]'),
    Z(`V = [π · (${w(p.d, 'mm')})³|6] = ${q(vKugel(p.d), 'mm³')} = ${q(vKugel(p.d) / 1000, 'cm³')}`, 'a)'), E('m_1', `${q(vKugel(p.d) / 1000, 'cm³')} · ${w(7.85, 'g/cm³')} = ${q(mK(p.d), 'g')}`),
    E('n', `[${w(p.m, 'g')}|${q(mK(p.d), 'g')}] ≈ ${fmt(p.m / mK(p.d), 0)} Stück`, 'b)')],
});

// ================= Längen- und flächenbezogene Masse =================
const STAB: { art: Stab; name: string; ml: number; max: number }[] = [
  { art: 'rund', name: 'Rundstäbe ⌀22 aus Stahl', ml: 2.98, max: 8 }, { art: 'rohr', name: 'Stahlrohre ⌀60 × 3', ml: 4.22, max: 5 },
  { art: 'rohr', name: 'Kupferrohre ⌀25 × 1', ml: 0.67, max: 5 }, { art: 'winkel', name: 'Winkelprofile L 60 × 30 × 4 aus AlMgSi1', ml: 0.95, max: 5 },
];
const vo23 = task<{ i: number; n: number; l: number }>({
  id: 'vo23', karte: 'tabelle', stufe: 1, familie: 'rechnen', title: 'Stäbe im Regal', src: RB('57'),
  // Buch S. 57: ⌀22, 6,3 m · 2,98 kg/m = 18,8 kg
  gen: erst({ i: 0, n: 6, l: 3500 }, () => { const i = rng(0, 3, 1); return { i, n: rng(3, STAB[i].max, 1), l: rng(2000, 6000, 250) }; }),
  draw: (p) => B.regal({ art: STAB[p.i].art, n: p.n, l: w(p.l, 'mm') }),
  text: (p) => `Auf einer Regalebene liegen ${p.n} ${STAB[p.i].name}. Die längenbezogene Masse m′ steht in der Tabelle.<br>${gg(`l = ${w(p.l, 'mm')}, m′ = ${w(STAB[p.i].ml, 'kg/m')}, g = ${G}`, 'a) Masse m aller Stäbe in kg, b) Belastung F_G der Ebene in N')}`,
  asks: (p) => { const m = (STAB[p.i].ml * p.l * p.n) / 1000; return [num('a) m', 'kg', m), num('b) F_G', 'N', m * g)]; },
  fehler: (p) => { const m = (STAB[p.i].ml * p.l * p.n) / 1000; return [
    { ask: 0, v: m / p.n, msg: `Das ist ein Stab. Auf der Ebene liegen ${p.n}.` }, { ask: 0, v: (STAB[p.i].ml / p.l) * 1000 * p.n, msg: 'm′ mal Länge rechnen, nicht geteilt.' },
    { ask: 0, v: m * 10, msg: '1 m = 1000 mm, nicht 100.' }, { ask: 1, v: m, msg: 'Das ist die Masse. Eine Belastung ist eine Kraft: mal g.' }]; },
  tipps: () => ['m′ sagt, wie viel ein Meter wiegt.', 'Die Länge muss in m stehen, weil m′ in kg/m steht.', 'm = m′ · l · n, danach F_G = m · g.'],
  loesung: (p) => { const s = STAB[p.i], m = (s.ml * p.l * p.n) / 1000; return [FO('m = m′ · l · n', 'F_G = m · g'), E('m', `${w(s.ml, 'kg/m')} · ${w(p.l / 1000, 'm')} · ${p.n} = ${q(m, 'kg')}`, 'a)'), E('F_G', `${q(m, 'kg')} · ${G} = ${q(m * g, 'N')}`, 'b)')]; },
});

const DRAHT = [{ d: 2.5, st: 'Stahl', ml: 38.5 }, { d: 0.8, st: 'Kupfer', ml: 4.5 }, { d: 1.6, st: 'CuZn', ml: 17.1 }, { d: 6.3, st: 'Stahl', ml: 245 }];
const vo24 = task<{ i: number; m: number; s: number }>({
  id: 'vo24', karte: 'tabelle', stufe: 2, familie: 'umgekehrt', title: 'Wie viel Draht ist noch auf dem Bund?', src: RB('57'),
  gen: erst({ i: 0, m: 60, s: 250 }, () => { const i = rng(0, 3, 1); return { i, m: i === 3 ? rng(200, 600, 50) : rng(10, 80, 5), s: rng(150, 400, 50) }; }),
  draw: (p) => B.draht({ d: DRAHT[p.i].d, m: w(p.m, 'kg') }),
  text: (p) => { const d = DRAHT[p.i]; return `Niemand rollt einen Drahtbund ab, um ihn zu messen. Man wiegt ihn. Bei Drähten gilt m′ für 1000 m.<br>${gg(`Draht aus ${d.st}, ⌀${fmt(d.d)} mm, m = ${w(p.m, 'kg')}, m′ = ${w(d.ml, 'kg/1000 m')}`, `a) Länge l in m, b) Anzahl Stücke zu ${w(p.s, 'mm')} (ohne Verschnitt)`)}`; },
  asks: (p) => { const l = (p.m / DRAHT[p.i].ml) * 1000; return [num('a) l', 'm', l), num('b) n', 'Stück', Math.floor(l / (p.s / 1000)), { d: 0 })]; },
  fehler: (p) => { const M = DRAHT[p.i].ml, l = (p.m / M) * 1000; return [
    { ask: 0, v: p.m / M, msg: 'm′ gilt hier für 1000 m. Dein Resultat steht in 1000 m (km).' }, { ask: 0, v: (p.m * M) / 1000, msg: 'Nach l umstellen: Masse geteilt durch m′.' }, { ask: 0, v: (M / p.m) * 1000, msg: 'Umgekehrt: m geteilt durch m′.' },
    { ask: 1, v: l * (p.s / 1000), msg: 'Anzahl = ganze Länge geteilt durch Stücklänge.' }]; },
  tipps: () => ['Stelle m = m′ · l nach l um.', 'kg/1000 m heisst: 1000 m Draht haben diese Masse. Teile m durch m′ und nimm das Ergebnis mal 1000 m.', 'Für die Stücke: Länge in m geteilt durch Stücklänge in m. Nur ganze Stücke zählen.'],
  loesung: (p) => { const M = DRAHT[p.i].ml, l = (p.m / M) * 1000; return [FO('l = [m|m′]', 'n = [l|l_1]'), E('l', `[${w(p.m, 'kg')}|${w(M, 'kg')}] · 1000 m = ${q(l, 'm')}`, 'a)'), E('n', `[${q(l, 'm')}|${w(p.s / 1000, 'm')}] → ${fmt(Math.floor(l / (p.s / 1000)), 0)} ganze Stücke`, 'b)')]; },
});

const BLECH = [{ n: 'Stahlblech', r: 7.85 }, { n: 'Aluminiumblech', r: 2.7 }, { n: 'PMMA (Plexiglas)', r: 1.18 }, { n: 'Kupferblech', r: 8.9 }];
const vo25 = task<{ i: number; s: number; A: number }>({
  id: 'vo25', karte: 'tabelle', stufe: 2, familie: 'rechnen', title: 'Verkleidung ohne Tabelle', src: RB('57'),
  gen: erst({ i: 2, s: 5, A: 2.6 }, () => ({ i: rng(0, 3, 1), s: pick([1, 1.5, 2, 2.5, 3, 4, 5]), A: rng(1.2, 7.5, 0.1) })),
  draw: (p) => B.tafel(`s = ${fmt(p.s)} mm`),
  text: (p) => `Für die Verkleidung einer Maschine braucht es ${BLECH[p.i].n}. Die Tabelle mit den flächenbezogenen Massen fehlt. Rechne m″ selbst aus der Dichte. Das Bild zeigt 1 m² (Dicke übertrieben).<br>${gg(`s = ${w(p.s, 'mm')}, ρ = ${rho(BLECH[p.i].r)}, A = ${w(p.A, 'm²')}`, 'a) m″ in kg/m², b) m in kg')}`,
  asks: (p) => { const m2 = BLECH[p.i].r * p.s; return [num('a) m″', 'kg/m²', m2), num('b) m', 'kg', m2 * p.A)]; },
  fehler: (p) => { const r = BLECH[p.i].r, m2 = r * p.s; return [
    { ask: 0, v: m2 / 10, msg: 'Einheiten prüfen: 1 m² = 100 dm², 1 mm = 0,01 dm. Zusammen genau 1 dm³.' }, { ask: 0, v: m2 * 10, msg: 'Einheiten prüfen: 1 m² mit 1 mm Dicke sind genau 1 dm³.' }, { ask: 0, v: r / p.s, msg: 'Dickeres Blech ist schwerer. Also mal s.' },
    { ask: 1, v: m2 / p.A, msg: 'm = m″ · A, nicht geteilt.' }, { ask: 1, v: r * p.A, msg: 'Die Blechdicke s fehlt.' }]; },
  tipps: () => ['m″ ist die Masse von genau 1 m² Blech.', '1 m² = 100 dm². 1 mm = 0,01 dm. Also hat 1 m² mit 1 mm Dicke genau 1 dm³.', 'm″ = ρ · s, danach m = m″ · A.'],
  loesung: (p) => { const r = BLECH[p.i].r, m2 = r * p.s; return [FO('m″ = ρ · s', 'm = m″ · A'), Z(`V = 100 dm² · ${w(p.s / 100, 'dm')} = ${w(p.s, 'dm³')}`, 'a) für 1 m²:'), E('m″', `${w(p.s, 'dm³')} · ${rho(r)} = ${q(m2, 'kg')} pro m²`), E('m', `${q(m2, 'kg/m²')} · ${w(p.A, 'm²')} = ${q(m2 * p.A, 'kg')}`, 'b)')]; },
});

// ================= Volumen beim Umformen =================
const vo26 = task<{ Ve: number; gr: number; d: number }>({
  id: 'vo26', karte: 'umformen', stufe: 2, familie: 'kette', title: 'Nockenwelle: Zuschlag und Rohlänge', src: RB('60'),
  // Buch S. 60: V_e = 1000 cm³, Grat 60 cm³, d = 40 → q = 6 %, l_1 = 844 mm
  gen: erst({ Ve: 800, gr: 64, d: 45 }, () => { const Ve = rng(600, 1400, 100); return { Ve, gr: Math.round((Ve * pick([4, 5, 6, 8, 10])) / 100), d: pick([40, 45, 50, 55]) }; }),
  draw: (p) => B.nockenwelle({ d: p.d, l: ((p.Ve + p.gr) * 1000) / kreis(p.d) }),
  text: (p) => `Eine Nockenwelle wird im Gesenk aus Rundstahl geschmiedet. Der Grat wird danach abgetrennt.<br>${gg(`Endvolumen V_e = ${w(p.Ve, 'cm³')}, Grat ${w(p.gr, 'cm³')}, d = ${w(p.d, 'mm')}`, 'a) Zuschlagsfaktor q in %, b) Länge l_1 des Ausgangsstabs in mm')}`,
  asks: (p) => [num('a) q', '%', (p.gr / p.Ve) * 100), num('b) l_1', 'mm', ((p.Ve + p.gr) * 1000) / kreis(p.d))],
  fehler: (p) => { const l = ((p.Ve + p.gr) * 1000) / kreis(p.d); return [
    { ask: 0, v: (p.gr / (p.Ve + p.gr)) * 100, msg: 'q bezieht sich auf das Endvolumen V_e, nicht auf V_a.' }, { ask: 0, v: p.gr / p.Ve, msg: 'Das ist q als Dezimalzahl. Mal 100 ergibt Prozent.' },
    { ask: 1, v: (p.Ve * 1000) / kreis(p.d), msg: 'Der Grat fehlt. Der Stab muss mehr Volumen haben als das Fertigteil.' }, { ask: 1, v: ((p.Ve - p.gr) * 1000) / kreis(p.d), msg: 'Der Grat kommt dazu. Nicht abziehen.' }, { ask: 1, v: l / 4, msg: 'd statt r: A_1 = π · d² : 4.' }, { ask: 1, v: l / 10, msg: 'Das sind cm. Gefragt sind mm.' }]; },
  tipps: () => ['Beim Umformen geht kein Volumen verloren: Stab = Nockenwelle + Grat.', 'q = Volumen des Grats geteilt durch V_e.', 'V_a = V_e · (1 + q) und V_a = A_1 · l_1. Nach l_1 umstellen und in cm rechnen.'],
  loesung: (p) => { const d = p.d / 10, Va = p.Ve + p.gr; return [FO('q = [V_Grat|V_e]', 'l_1 = [V_e · (1 + q)|A_1]', 'A_1 = [π · d²|4]'),
    E('q', `[${w(p.gr, 'cm³')}|${w(p.Ve, 'cm³')}] = ${fmt(p.gr / p.Ve, 3)} = ${q((p.gr / p.Ve) * 100, '%')}`, 'a)'), Z(`V_a = ${w(p.Ve, 'cm³')} · (1 + ${fmt(p.gr / p.Ve, 3)}) = ${w(Va, 'cm³')}`, 'b)'),
    Z(`A_1 = [π · (${w(d, 'cm')})²|4] = ${q(kreis(d), 'cm²')}`), E('l_1', `[${w(Va, 'cm³')}|${q(kreis(d), 'cm²')}] = ${q(Va / kreis(d), 'cm')} = ${q((Va / kreis(d)) * 10, 'mm', 0)}`)]; },
});

type P27 = Omit<Zapfen, 'l1'> & { q: number };
const l27 = (p: P27) => (kreis(p.d) * p.l2 * (1 + p.q / 100)) / (p.b * p.h);
const vo27 = task<P27>({
  id: 'vo27', karte: 'umformen', stufe: 2, familie: 'rechnen', title: 'Zapfen an Flachstahl schmieden', src: 'nach Rechenbuch Metall, S. 60, und Tabellenbuch Metall, S. 21',
  // Tabellenbuch S. 21: 50 × 30, d = 24, l_2 = 60, 10 % → 20 mm
  gen: erst({ b: 60, h: 30, d: 28, l2: 90, q: 12 }, () => { const h = pick([30, 35, 40]); return { b: pick([50, 60, 70]), h, d: h - pick([2, 4, 6]), l2: rng(60, 110, 10), q: pick([8, 10, 12, 15]) }; }),
  draw: (p) => B.zapfen({ ...p, l1: l27(p) }),
  text: (p) => `An einen Flachstahl wird ein runder Zapfen angeschmiedet. Beim Erwärmen entsteht Zunder: ${p.q} % Abbrand.<br>${gg(`Flachstahl ${p.b} × ${p.h}, Zapfen im Bild (mm), q = ${p.q} %`, 'a) Volumen V_e des Zapfens in cm³, b) nötige Länge l_1 der Zugabe in mm')}`,
  asks: (p) => [num('a) V_e', 'cm³', vZyl(p.d, p.l2) / 1000), num('b) l_1', 'mm', l27(p))],
  fehler: (p) => { const l = l27(p), k = 1 + p.q / 100; return [
    { ask: 0, v: (4 * vZyl(p.d, p.l2)) / 1000, msg: 'd statt r: Teile π · d² durch 4.' }, { ask: 0, v: (vZyl(p.d, p.l2) * k) / 1000, msg: 'Das ist schon V_a mit Abbrand. Gefragt ist zuerst der fertige Zapfen.' },
    { ask: 1, v: l / k, msg: 'Der Abbrand fehlt.' }, { ask: 1, v: (l / k) * (1 - p.q / 100), msg: 'Abbrand geht verloren. Darum braucht es mehr Werkstoff, nicht weniger.' }, { ask: 1, v: 4 * l, msg: 'd statt r bei der Zapfenfläche.' },
    { ask: 1, v: p.l2, msg: 'Nicht die Länge bleibt gleich, sondern das Volumen.' }]; },
  tipps: () => ['Das Volumen bleibt gleich: Was der Flachstahl kürzer wird, steckt im Zapfen und im Abbrand.', 'A_1 · l_1 = A_2 · l_2 · (1 + q)', 'Teile durch die Rechteckfläche A_1 = b · h.'],
  loesung: (p) => [FO('V_e = [π · d²|4] · l_2', 'l_1 = [A_2 · l_2 · (1 + q)|A_1]'),
    E('V_e', `[π · (${w(p.d / 10, 'cm')})²|4] · ${w(p.l2 / 10, 'cm')} = ${q(vZyl(p.d, p.l2) / 1000, 'cm³')}`, 'a)'), Z('A_1 · l_1 = A_2 · l_2 · (1 + q)', 'b)'),
    E('l_1', `[${q(vZyl(p.d, p.l2), 'mm³')} · ${fmt(1 + p.q / 100)}|${w(p.b, 'mm')} · ${w(p.h, 'mm')}] = ${q(l27(p), 'mm')}`)],
});

type P28 = Omit<Kopf, 'l1'> & { q: number };
const a28 = (p: P28) => (p.art === 'zyl' ? kreis(p.D) : p.art === 'vier' ? p.D ** 2 : sechseck(p.D));
const l28 = (p: P28) => (a28(p) * p.k * (1 + p.q / 100)) / kreis(p.d);
const KOPF = { zyl: ['zylindrischer Kopf', 'A_2 = [π · D²|4]'], vier: ['Vierkantkopf', 'A_2 = SW²'], sechs: ['Sechskantkopf', 'A_2 = 0,866 · SW²'] } as const;
const vo28 = task<P28>({
  id: 'vo28', karte: 'umformen', stufe: 3, familie: 'kette', title: 'Kopf anstauchen: Längenzuschlag', src: RB('60'),
  gen: erst({ art: 'sechs', d: 40, D: 70, k: 30, q: 5 }, () => { const d = pick([36, 40, 45, 50]); return { art: pick(['zyl', 'vier', 'sechs'] as const), d, D: d + pick([25, 30, 35, 40]), k: rng(24, 44, 4), q: pick([4, 5, 6, 8]) }; }),
  draw: (p) => B.kopf({ ...p, l1: l28(p) }),
  text: (p) => `An Rundstahl wird ein ${KOPF[p.art][0]} angestaucht. Der Verlust beträgt ${p.q} % des Endvolumens.<br>${gg(`Abmessungen im Bild (mm), q = ${p.q} %`, 'a) Kopffläche A_2 in mm², b) Längenzuschlag l_1 in mm')}`,
  asks: (p) => [num('a) A_2', 'mm²', a28(p)), num('b) l_1', 'mm', l28(p))],
  fehler: (p) => { const l = l28(p), k = 1 + p.q / 100; return [
    ...(p.art === 'zyl' ? [{ ask: 0, v: PI * p.D ** 2, msg: 'd statt r: Teile durch 4.' }] : p.art === 'sechs' ? [{ ask: 0, v: p.D ** 2, msg: 'Das ist ein Quadrat. Beim Sechskant kommt der Faktor 0,866 dazu.' }, { ask: 0, v: kreis(p.D), msg: 'Das ist der Kreis im Sechskant. Nimm 0,866 · SW².' }] : [{ ask: 0, v: kreis(p.D), msg: 'Das ist ein Kreis. Der Kopf ist quadratisch.' }]),
    { ask: 1, v: l / k, msg: 'Der Verlust fehlt: mal (1 + q).' }, { ask: 1, v: l / 4, msg: 'd statt r: A_1 = π · d² : 4.' }, { ask: 1, v: (l / k) * (1 - p.q / 100), msg: 'Der Verlust kommt dazu. Nicht abziehen.' }, { ask: 1, v: l - p.k, msg: 'Gefragt ist die ganze Stablänge, die im Kopf verschwindet. Nichts abziehen.' }]; },
  tipps: () => ['Das Kopfvolumen kommt aus einem Stück Rundstahl mit der Länge l_1.', 'A_2 ist die Fläche des Kopfs: Kreis π · D² : 4, Vierkant SW², Sechskant 0,866 · SW².', 'l_1 = A_2 · l_2 · (1 + q) : A_1, mit l_2 = Kopfhöhe.'],
  loesung: (p) => [FO(KOPF[p.art][1], 'A_1 = [π · d²|4]', 'l_1 = [A_2 · l_2 · (1 + q)|A_1]'),
    E('A_2', `${p.art === 'zyl' ? `[π · (${w(p.D, 'mm')})²|4]` : p.art === 'vier' ? `(${w(p.D, 'mm')})²` : `0,866 · (${w(p.D, 'mm')})²`} = ${q(a28(p), 'mm²')}`, 'a)'),
    Z(`A_1 = [π · (${w(p.d, 'mm')})²|4] = ${q(kreis(p.d), 'mm²')}`, 'b)'), E('l_1', `[${q(a28(p), 'mm²')} · ${w(p.k, 'mm')} · ${fmt(1 + p.q / 100)}|${q(kreis(p.d), 'mm²')}] = ${q(l28(p), 'mm')}`)],
});

type P29 = Omit<Ventil, 'l0'>;
const v29 = (p: P29) => [vZyl(p.D, p.h1), vKegelstumpf(p.D, p.d, p.h2), vZyl(p.d, p.h3)];
const s29 = (p: P29) => v29(p).reduce((a, b) => a + b, 0);
const vo29 = task<P29>({
  id: 'vo29', karte: 'umformen', stufe: 3, familie: 'kette', knobel: true, title: 'Ventil fliesspressen', src: RB('59'),
  gen: erst({ D: 42, h1: 10, h2: 14, d: 16, h3: 76, d0: 44 }, () => { const D = rng(36, 48, 2); return { D, h1: rng(8, 12, 1), h2: rng(10, 16, 2), d: rng(12, 18, 2), h3: rng(60, 90, 5), d0: D + 2 }; }),
  draw: (p) => B.ventil({ ...p, l0: s29(p) / kreis(p.d0) }),
  text: () => `Ein Ventil wird aus einem runden Abschnitt fliessgepresst. Dabei geht kein Werkstoff verloren.<br>${gg('Abmessungen im Bild (mm)', 'a) V des Ventils in cm³, b) Länge l_1 des Abschnitts in mm')}`,
  asks: (p) => [num('a) V', 'cm³', s29(p) / 1000), num('b) l_1', 'mm', s29(p) / kreis(p.d0))],
  fehler: (p) => { const [a, b, c] = v29(p); return [
    { ask: 0, v: (a + c) / 1000, msg: 'Der kegelige Übergang fehlt.' }, { ask: 0, v: (a + vKegelstumpf(p.D, p.d, p.h1 + p.h2) + c) / 1000, msg: `Das Mass ${p.h1 + p.h2} gilt für Teller und Kegel zusammen. Der Kegel ist kürzer.` },
    { ask: 0, v: (a + b + vZyl(p.d, p.h1 + p.h2 + p.h3)) / 1000, msg: 'Der Schaft beginnt erst nach dem Kegel. Ziehe Teller und Kegel von der ganzen Länge ab.' }, { ask: 0, v: (4 * (a + b + c)) / 1000, msg: 'd statt r bei den Kreisflächen.' },
    { ask: 1, v: s29(p) / kreis(p.d0) / 4, msg: 'd statt r: A_1 = π · d² : 4.' }, { ask: 1, v: p.h1 + p.h2 + p.h3, msg: 'Nicht die Länge bleibt gleich, sondern das Volumen.' }]; },
  tipps: () => ['Drei Teilkörper: Teller (Zylinder), Übergang (Kegelstumpf), Schaft (Zylinder).', 'Die Längen unten gehen alle von links aus. Ziehe ab, um die einzelnen Längen zu bekommen.', 'Ohne Verlust gilt V_a = V_e. Also l_1 = V : A_1.'],
  loesung: (p) => { const [a, b, c] = v29(p), V = a + b + c; return [FO('V_1 = [π · D²|4] · h_1', 'V_2 = [π · h_2|12] · (D² + d² + D · d)', 'V_3 = [π · d²|4] · h_3', 'l_1 = [V_1 + V_2 + V_3|A_1]'),
    Z(`V_1 = [π · (${w(p.D, 'mm')})²|4] · ${w(p.h1, 'mm')} = ${q(a, 'mm³')}`, 'a)'), Z(`V_2 = [π · ${w(p.h2, 'mm')}|12] · (${p.D}² + ${p.d}² + ${p.D} · ${p.d}) mm² = ${q(b, 'mm³')}`), Z(`V_3 = [π · (${w(p.d, 'mm')})²|4] · ${w(p.h3, 'mm')} = ${q(c, 'mm³')}`),
    E('V', `${q(V, 'mm³')} = ${q(V / 1000, 'cm³')}`), E('l_1', `[${q(V, 'mm³')}|${q(kreis(p.d0), 'mm²')}] = ${q(V / kreis(p.d0), 'mm')}`, 'b)')]; },
});

interface P30 { art: 'minus' | 'prozent' | 'flaeche' | 'einheit'; Ve: number; qz: number; d: number }
const r30 = (p: P30) => {
  const k = p.qz / 100, A = kreis(p.d / 10), Va = p.Ve * (1 + k);
  const A1 = p.art === 'flaeche' ? 4 * A : A, V1 = p.Ve * (p.art === 'minus' ? 1 - k : p.art === 'prozent' ? 1 + k * 10 : 1 + k);
  return { l: (Va / A) * 10, falsch: p.art === 'flaeche' ? 0 : p.art === 'einheit' ? 2 : 1, zeilen: [
    { nr: '1', l: 'A_1', r: `π · (${fmt(p.d / 10)} cm)² ${p.art === 'flaeche' ? '' : ': 4 '}= ${fmt(A1, 2)} cm²` },
    { nr: '2', l: 'V_a', r: `${p.Ve} cm³ · ${p.art === 'minus' ? `(1 − ${fmt(k, 3)})` : `(1 + ${fmt(p.art === 'prozent' ? k * 10 : k, 3)})`} = ${fmt(V1, 1)} cm³` },
    { nr: '3', l: 'l_1', r: p.art === 'einheit' ? `V_a : A_1 = ${fmt(V1 / A1, 1)} mm` : `V_a : A_1 = ${fmt((V1 / A1) * 10, 0)} mm` }] };
};
const vo30 = task<P30>({
  id: 'vo30', karte: 'umformen', stufe: 2, familie: 'fehler', title: 'Das Rohteil passt nicht', src: 'Kreativ · Fehler finden',
  gen: erst({ art: 'minus', Ve: 400, qz: 8, d: 50 }, () => ({ art: pick(['minus', 'prozent', 'flaeche', 'einheit'] as const), Ve: rng(200, 900, 50), qz: pick([4, 5, 6, 8]), d: pick([30, 40, 50, 60]) })),
  draw: (p) => rechenweg(r30(p).zeilen, { titel: 'Rechnung für das Rohteil' }),
  text: (p) => `Ein Schmiedeteil wird aus Rundstahl gefertigt. Mit der gerechneten Länge passt das Rohteil nicht. In genau einer Zeile steckt der Fehler, danach geht die Rechnung mit dem falschen Wert weiter.<br>${gg(`V_e = ${w(p.Ve, 'cm³')}, q = ${p.qz} % für Grat und Abbrand, d = ${w(p.d, 'mm')}`, 'a) falsche Zeile, b) richtige Länge l_1 in mm')}`,
  asks: (p) => { const f = r30(p).falsch, grund = ['Zeile 1 stimmt: A = π · d² : 4 mit d in cm.', `Zeile 2 stimmt: V_a = V_e · (1 + q) mit q = ${fmt(p.qz / 100, 3)}.`, 'Zeile 3 stimmt für sich: V_a : A_1, richtig in mm umgerechnet. Der Fehler kommt von vorher.']; return [{ kind: 'choice', k: 'a) Falsch ist', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3'], a: f, why: grund.map((x, i) => (i === f ? undefined : x)) }, num('b) l_1', 'mm', r30(p).l)]; },
  fehler: (p) => { const l = r30(p).l, k = 1 + p.qz / 100; return [{ ask: 1, v: l / k, msg: 'Der Zuschlag q fehlt.' }, { ask: 1, v: (l / k) * (2 - k), msg: 'Grat und Abbrand brauchen zusätzlichen Werkstoff. Also 1 + q.' }, { ask: 1, v: l / 4, msg: 'd statt r: A_1 = π · d² : 4.' }, { ask: 1, v: l / 10, msg: 'cm³ : cm² gibt cm. Für mm noch mal 10 rechnen.' }]; },
  tipps: () => ['Ist die Kreisfläche richtig? Ist V_a grösser als V_e? Um wie viel? Stimmt die Einheit am Schluss?', 'Prozent in Dezimalzahl: 8 % = 0,08.', 'V_a = V_e · (1 + q) und l_1 = V_a : A_1.'],
  loesung: (p) => { const k = p.qz / 100, A = kreis(p.d / 10), Va = p.Ve * (1 + k); return [FO('V_a = V_e · (1 + q)', 'l_1 = [V_a|A_1]', 'A_1 = [π · d²|4]'),
    `a) Falsch ist Zeile ${r30(p).falsch + 1}. ${{ minus: 'Grat und Abbrand gehen verloren. Darum muss das Rohteil grösser sein als das Fertigteil: 1 + q, nicht 1 − q.', prozent: `${p.qz} % sind ${fmt(k, 3)}, nicht ${fmt(k * 10, 2)}.`, flaeche: 'π · d² ist viermal zu gross. Die Kreisfläche ist π · d² : 4.', einheit: 'cm³ : cm² gibt cm, nicht mm. Die Zahl muss noch mal 10.' }[p.art]}`,
    Z(`A_1 = [π · (${w(p.d / 10, 'cm')})²|4] = ${q(A, 'cm²')}`, 'b)'), Z(`V_a = ${w(p.Ve, 'cm³')} · (1 + ${fmt(k, 3)}) = ${w(Va, 'cm³')}`), E('l_1', `[${w(Va, 'cm³')}|${q(A, 'cm²')}] = ${q(Va / A, 'cm')} = ${q((Va / A) * 10, 'mm')}`)]; },
});

/** Fehlwerte, die nahe am richtigen Wert oder nahe beieinander liegen, fallen weg. */
const klar = (ts: Task[]): Task[] => ts.map((t) => (t.fehler ? { ...t, fehler: (p) => nurKlar(t.fehler!(p), t.asks(p).map((a) => ('v' in a ? a.v : NaN)), 0.025) } : t));

export const AUFGABEN: Task[] = klar([vo1, vo2, vo3, vo4, vo5, vo6, vo7, vo8, vo9, vo10, vo11, vo12, vo13, vo14, vo15, vo16, vo17, vo18, vo19, vo20, vo21, vo22, vo23, vo24, vo25, vo26, vo27, vo28, vo29, vo30]);
