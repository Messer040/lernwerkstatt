// Ausbau «Einheiten umrechnen» (Niveau-Check N14, 21.12.2026): eh11–eh22.
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Kap. 1.1 (S. 5–9): Vorsätze, zusammengesetzte Einheiten
// (Dichte, Schnittgeschwindigkeit), Einheit aus der Formel herleiten, gleichartige Grössen addieren,
// p-Auswahlfragen (Basiseinheit, Ah gegen kAs, Skalar/Vektor). Eigene Situationen und Werte.
// Basis: Tabellenbuch Metall (Dichten S. 124–125 über ne-metalle/daten.ts, v_c = π · d · n, 1 MPa = 1 N/mm² = 10 bar).
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch } from '../../maschinen/hilfe';
import { STOFF, type Metall } from '../../werkstoff/ne-metalle/daten';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';

const AP = 'nach Arbeitsbuch Physik ';

// Metalle mit Dichte aus dem TB (Messing fehlt: im TB nur ein Bereich 8,4 … 8,7)
const METALLE: Metall[] = ['Mg', 'Al', 'Ti', 'Zn', 'Sn', 'St', 'Ni', 'Cu', 'Ag', 'Pb'];
const rho = (m: Metall) => STOFF[m].rho;
const nameM = (m: Metall) => STOFF[m].name;
/** Die drei Metalle mit der nächsten Dichte (nahe Verwandte für die Auswahl). */
const nachbarn = (m: Metall) => METALLE.filter((x) => x !== m).sort((a, b) => Math.abs(rho(a) - rho(m)) - Math.abs(rho(b) - rho(m))).slice(0, 3);

// ---------- eh11: Vorsätze µ, m, k ----------
const EH11 = task({
  id: 'eh11', karte: 'regeln', stufe: 1, familie: 'rechnen', title: 'Vorsätze: µm, mm und kA', src: `${AP}6/3, 6/4, 7/7`,
  gen: buch<{ um: number; mm: number; A: number }>({ um: 15, mm: 0.025, A: 8050 }, () => ({ um: pick([8, 12, 15, 25, 40, 60]), mm: pick([0.006, 0.012, 0.025, 0.04, 0.1]), A: pick([640, 2500, 8050, 12500]) })),
  text: (p) => `a) Eine Messuhr zeigt einen Ausschlag von ${l(fmt(p.um) + ' µm')}. Wie viele mm sind das? b) Eine Toleranz beträgt ${l(fmt(p.mm, 3) + ' mm')}. Wie viele µm sind das? c) Bei einem Kurzschluss fliessen ${fmt(p.A)} A. Wie viele kA sind das?`,
  asks: (p) => [
    { k: 'a)', unit: 'mm', v: p.um / 1000, d: 3, exakt: true },
    { k: 'b)', unit: 'µm', v: Math.round(p.mm * 1e6) / 1000, exakt: true },
    { k: 'c)', unit: 'kA', v: p.A / 1000, d: 3, exakt: true },
  ],
  fehler: (p) => [
    { ask: 0, v: p.um / 100, msg: 'µ (Mikro) = 10⁻⁶, m (Milli) = 10⁻³. Von µm zu mm sind es 3 Stellen: durch 1000.' },
    { ask: 1, v: (p.mm * 1e6) / 100 / 1000, msg: '1 mm = 1000 µm. Also mal 1000, nicht mal 10.' },
    { ask: 2, v: p.A * 1000, msg: 'kA ist die grössere Einheit. Die Zahl wird kleiner: durch 1000.' },
  ],
  tipps: () => ['Vorsätze: µ = 10⁻⁶, m = 10⁻³, k = 10³, M = 10⁶.', '1 mm = 1000 µm, 1 kA = 1000 A.', 'Grössere Einheit → kleinere Zahl. Kleinere Einheit → grössere Zahl.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('1 mm = 1000 µm')}, ${eq('1 kA = 1000 A')}`,
    `a) ${eq(fmt(p.um) + ' µm = ' + fmt(p.um) + ' · 10⁻³ mm = ' + fmt(p.um / 1000, 3) + ' mm')}`,
    `b) ${eq(fmt(p.mm, 3) + ' mm = ' + fmt(p.mm, 3) + ' · 1000 µm = ' + fmt(p.mm * 1000) + ' µm')}`,
    `c) ${eq(fmt(p.A) + ' A : 1000 = ' + fmt(p.A / 1000, 3) + ' kA')}`,
  ],
});

// ---------- eh12: Rechnen mit Vorsätzen (k mal m = 1) ----------
const EH12 = task({
  id: 'eh12', karte: 'regeln', stufe: 2, familie: 'rechnen', title: 'Rechnen mit Vorsätzen: kA · ms', src: `${AP}9/1 b, d`,
  gen: buch<{ I: number; t: number; i: number; s: number }>({ I: 18, t: 2, i: 2, s: 6 }, () => ({ I: pick([3, 6, 12, 18, 25]), t: pick([2, 4, 5, 8]), i: pick([2, 5, 20, 50]), s: pick([6, 10, 30, 60]) })),
  text: (p) => `Die Ladung ist Q = I · t. a) Bei einem Kurzschluss fliesst I = ${p.I} kA während t = ${p.t} ms. Wie gross ist Q in As? b) Ein Sensor braucht I = ${p.i} mA während t = ${p.s} s. Wie gross ist Q in As?`,
  asks: (p) => [
    { k: 'a) Q', unit: 'As', v: p.I * p.t, exakt: true },
    { k: 'b) Q', unit: 'As', v: (p.i * p.s) / 1000, d: 3, exakt: true },
  ],
  fehler: (p) => [
    { ask: 0, v: p.I * p.t * 1000, msg: 'k mal m = 10³ · 10⁻³ = 1. kA · ms ergibt As, ohne Vorsatz.' },
    { ask: 0, v: (p.I * p.t) / 1000, msg: 'k = 10³ und m = 10⁻³ heben sich auf. Nichts teilen.' },
    { ask: 1, v: p.i * p.s, msg: 'Das sind mAs. Für As durch 1000.' },
  ],
  tipps: () => ['Zahlen und Einheiten getrennt malnehmen, Vorsätze als Zehnerpotenzen.', 'k · m = 10³ · 10⁻³ = 1, also kA · ms = As.', 'mA · s = mAs; mAs : 1000 = As.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Q = I · t')}`,
    `a) ${eq(`Q = ${p.I} · 10³ A · ${p.t} · 10⁻³ s = ${p.I * p.t} As`)}`,
    `b) ${eq(`Q = ${p.i} mA · ${p.s} s = ${p.i * p.s} mAs = ${fmt((p.i * p.s) / 1000, 3)} As`)}`,
  ],
});

// ---------- eh13: Dichte aus dem TB, in andere Einheiten ----------
const EH13 = task({
  id: 'eh13', karte: 'zusammen', stufe: 2, familie: 'rechnen', title: 'Dichte aus dem TB: kg/dm³, g/cm³, kg/m³', src: `${AP}7/15, 7/16 (Dichte TB S. 124–125)`,
  gen: () => ({ m: pick<Metall>(['Al', 'Ti', 'Zn', 'St', 'Cu', 'Pb', 'Mg']) }),
  text: (p) => `Suche die Dichte von ${nameM(p.m)} im Tabellenbuch (dort in kg/dm³). a) Gib ρ in kg/m³ an. b) Gib ρ in g/cm³ an. c) Wie viele kg wiegt ein Würfel aus ${nameM(p.m)} mit ${l('10 cm')} Kantenlänge?`,
  asks: (p) => [
    { k: 'a) ρ', unit: 'kg/m³', v: rho(p.m) * 1000 },
    { k: 'b) ρ', unit: 'g/cm³', v: rho(p.m) },
    { k: 'c) m', unit: 'kg', v: rho(p.m) },
  ],
  fehler: (p) => [
    { ask: 0, v: rho(p.m) * 100, msg: '1 m³ = 1000 dm³ (10 · 10 · 10). Also mal 1000.' },
    { ask: 0, v: rho(p.m) / 1000, msg: 'In 1 m³ hat es mehr Masse als in 1 dm³: mal 1000, nicht durch 1000.' },
    { ask: 2, v: rho(p.m) * 1000, msg: '10 cm = 1 dm. Der Würfel hat V = 1 dm³, nicht 1000 dm³.' },
  ],
  tipps: (p) => ['1 kg/dm³ = 1 g/cm³ = 1000 kg/m³.', `TB: ${nameM(p.m)} ρ = ${fmt(rho(p.m), 2)} kg/dm³.`, 'Würfel 10 cm = 1 dm Kante: V = 1 dm³, also m = ρ · 1 dm³.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('m = ρ · V')}, ${eq('1 kg/dm³ = 1 g/cm³ = 1000 kg/m³')}`,
    `TB: ${nameM(p.m)} ${eq('ρ = ' + fmt(rho(p.m), 2) + ' kg/dm³')}`,
    `a) ${eq(fmt(rho(p.m), 2) + ' kg/dm³ = ' + fmt(rho(p.m), 2) + ' kg : 0,001 m³ = ' + fmt(rho(p.m) * 1000) + ' kg/m³')}`,
    `b) ${eq(fmt(rho(p.m), 2) + ' kg/dm³ = ' + fmt(rho(p.m) * 1000) + ' g : 1000 cm³ = ' + fmt(rho(p.m), 2) + ' g/cm³')}`,
    `c) ${eq('V = 1 dm · 1 dm · 1 dm = 1 dm³')}, ${eq('m = ' + fmt(rho(p.m), 2) + ' kg/dm³ · 1 dm³ = ' + fmt(rho(p.m), 2) + ' kg')}`,
  ],
});

// ---------- eh14: umgekehrt, Dichte in kg/m³ gegeben → Metall erkennen ----------
const EH14 = task({
  id: 'eh14', karte: 'zusammen', stufe: 2, familie: 'umgekehrt', title: 'Dichte in kg/m³: welches Metall?', src: `${AP}1.1, Beispiel 4 (umgekehrt, Dichte TB S. 124–125)`,
  gen: () => ({ m: pick(METALLE), o: mische(4) }),
  text: (p) => `Ein Lieferant gibt für einen Werkstoff die Dichte ρ = ${fmt(rho(p.m) * 1000)} kg/m³ an. a) Rechne ρ in kg/dm³ um. b) Welches Metall ist es? Vergleiche mit dem Tabellenbuch.`,
  asks: (p) => [
    { k: 'a) ρ', unit: 'kg/dm³', v: rho(p.m), d: 2 },
    wahl('b) Metall', p.o, nameM(p.m), nachbarn(p.m).map((x) => [nameM(x), `${nameM(x)} hat ρ = ${fmt(rho(x), 2)} kg/dm³.`] as [string, string])),
  ],
  fehler: (p) => [{ ask: 0, v: rho(p.m) * 10, msg: '1 m³ = 1000 dm³. Darum durch 1000, nicht durch 100.' }],
  tipps: () => ['1000 kg/m³ = 1 kg/dm³.', 'kg/m³ → kg/dm³: durch 1000.', 'Dann in der Dichtetabelle des TB den gleichen Wert suchen.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('kg/dm³ = (kg/m³) : 1000')}`,
    `a) ${eq(fmt(rho(p.m) * 1000) + ' kg/m³ = ' + fmt(rho(p.m) * 1000) + ' kg : 1000 dm³ = ' + fmt(rho(p.m), 2) + ' kg/dm³')}`,
    `b) TB: ${nameM(p.m)} hat ρ = ${fmt(rho(p.m), 2)} kg/dm³.`,
  ],
});

// ---------- eh15: Bild Drehteil, v_c = π · d · n ----------
const vc = (d: number, n: number) => Math.PI * (d / 1000) * n;
const EH15 = task({
  id: 'eh15', karte: 'zusammen', stufe: 2, familie: 'bild', title: 'Drehteil: v_c in m/min und m/s', src: `${AP}7/17–18 (v_c = π · d · n nach TB)`,
  gen: () => ({ d: pick([40, 50, 63, 80, 100, 125]), n: pick([250, 400, 500, 630, 800, 1000]) }),
  // Referenz: eigene Ansicht wie knobel-rot drehteil, mit Absatzkante (ZEICHENNORM)
  draw: (p) => B.drehteil({ d: `⌀ ${p.d}`, n: `n = ${p.n}/min`, v: 'v_c = ?' }),
  text: () => 'Der Drehmeissel bearbeitet den grossen Durchmesser. Die Werte stehen im Bild (Masse in mm). a) Wie gross ist die Schnittgeschwindigkeit v_c in m/min? b) Wie gross ist v_c in m/s?',
  asks: (p) => [
    { k: 'a) v_c', unit: 'm/min', v: vc(p.d, p.n) },
    { k: 'b) v_c', unit: 'm/s', v: vc(p.d, p.n) / 60, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: Math.PI * p.d * p.n, msg: 'Das ist mm/min. d zuerst in m umrechnen (mm : 1000).' },
    { ask: 1, v: vc(p.d, p.n) * 60, msg: 'Pro Sekunde ist der Weg kleiner als pro Minute: durch 60.' },
  ],
  tipps: () => ['v_c = π · d · n (Umfang mal Umdrehungen pro Minute).', 'd in m einsetzen: mm : 1000. n in 1/min ergibt m/min.', 'm/min : 60 = m/s.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('v_c = π · d · n')}`,
    `a) ${eq('v_c = π · ' + fmt(p.d / 1000, 3) + ' m · ' + p.n + ' /min = ' + w(fmt(vc(p.d, p.n)) + ' m/min'))}`,
    `b) ${eq(fmt(vc(p.d, p.n)) + ' m/min : 60 = ' + w(fmt(vc(p.d, p.n) / 60, 2) + ' m/s'))}`,
  ],
});

// ---------- eh16: v_c m/min → mm/s und cm/s ----------
const EH16 = task({
  id: 'eh16', karte: 'zusammen', stufe: 1, familie: 'rechnen', title: 'Schnittgeschwindigkeit: m/min in mm/s', src: `${AP}7/17, 7/18`,
  gen: buch<{ a: number; b: number }>({ a: 30, b: 65 }, () => ({ a: pick([18, 24, 30, 45, 90, 120]), b: pick([25, 40, 65, 80, 180, 240]) })),
  text: (p) => `a) Beim Drehen beträgt die Schnittgeschwindigkeit ${w(p.a + ' m/min')}. Rechne in mm/s um. b) Beim Schlichten beträgt sie ${w(p.b + ' m/min')}. Rechne in cm/s um.`,
  asks: (p) => [
    { k: 'a) v_c', unit: 'mm/s', v: (p.a * 1000) / 60 },
    { k: 'b) v_c', unit: 'cm/s', v: (p.b * 100) / 60 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.a * 1000, msg: 'Die Minute ist noch nicht umgerechnet: 1 min = 60 s, also noch durch 60.' },
    { ask: 0, v: p.a * 1000 * 60, msg: 'Pro Sekunde ist der Weg kleiner: durch 60, nicht mal 60.' },
    { ask: 1, v: p.b / 60, msg: 'Das sind m/s. Für cm/s noch mal 100.' },
  ],
  tipps: () => ['Zähler und Nenner einzeln umrechnen.', '1 m = 1000 mm = 100 cm, 1 min = 60 s.', 'Beispiel: 30 m/min = 30 000 mm : 60 s = 500 mm/s.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('mm/s = (m/min) · 1000 : 60')}`,
    `a) ${eq(p.a + ' m/min = ' + fmt(p.a * 1000) + ' mm : 60 s = ' + w(fmt((p.a * 1000) / 60) + ' mm/s'))}`,
    `b) ${eq(p.b + ' m/min = ' + fmt(p.b * 100) + ' cm : 60 s = ' + w(fmt((p.b * 100) / 60) + ' cm/s'))}`,
  ],
});

// ---------- eh17: Einheit aus der Formel herleiten ----------
type Herl = { f: string; g: string; e: string; weg: string; falsch: [string, string][] };
const HERL: Herl[] = [
  { f: 'ρ = m : V', g: 'Dichte ρ', e: 'kg/m³', weg: '[ρ] = [m] : [V] = kg : m³', falsch: [['kg · m³', 'Bei ρ = m : V wird geteilt, nicht malgenommen.'], ['m³/kg', 'Masse oben, Volumen unten (Bruch nicht umdrehen).'], ['kg/m²', 'Das Volumen hat m³, nicht m².'], ['N/m³', 'Die Masse hat kg. N ist eine Kraft.']] },
  { f: 'v = s : t', g: 'Geschwindigkeit v', e: 'm/s', weg: '[v] = [s] : [t] = m : s', falsch: [['m · s', 'Weg durch Zeit, nicht mal Zeit.'], ['s/m', 'Weg oben, Zeit unten (Bruch nicht umdrehen).'], ['m/s²', 'm/s² ist die Einheit der Beschleunigung.'], ['m²/s', 'Der Weg hat m, nicht m².']] },
  { f: 'M = F · l', g: 'Drehmoment M', e: 'N · m', weg: '[M] = [F] · [l] = N · m', falsch: [['N/m', 'Bei M = F · l wird malgenommen, nicht geteilt.'], ['N/m²', 'N/m² ist die Einheit des Drucks.'], ['N · m²', 'Der Hebelarm hat m, nicht m².'], ['kg · m', 'Die Kraft hat N, nicht kg.']] },
  { f: 'p = F : A', g: 'Druck p', e: 'N/m²', weg: '[p] = [F] : [A] = N : m²', falsch: [['N · m²', 'Kraft durch Fläche, nicht mal Fläche.'], ['N/m', 'Die Fläche hat m², nicht m.'], ['N/m³', 'Die Fläche hat m², nicht m³.'], ['N · m', 'N · m ist die Einheit des Drehmoments.']] },
  { f: 'A = π · d² : 4', g: 'Kreisfläche A', e: 'm²', weg: '[A] = [π] · [d]² : [4] = 1 · m² : 1', falsch: [['m', 'd² ergibt m · m = m².'], ['m³', 'Nur d steht im Quadrat: m², nicht m³.'], ['π · m²', 'π und 4 sind Zahlen. Sie haben keine Einheit.'], ['m²/4', 'Die 4 ist eine Zahl ohne Einheit.']] },
  { f: 'V = l · b · h', g: 'Rauminhalt V', e: 'm³', weg: '[V] = [l] · [b] · [h] = m · m · m', falsch: [['m²', 'Drei Längen malnehmen: m · m · m = m³.'], ['m', 'Längen werden malgenommen, nicht addiert.'], ['3 m', 'Die Einheiten werden malgenommen: m · m · m.'], ['m³/s', 'Es kommt keine Zeit vor.']] },
  { f: 'U = d · π', g: 'Kreisumfang U', e: 'm', weg: '[U] = [d] · [π] = m · 1', falsch: [['π · m', 'π ist eine Zahl. Sie hat keine Einheit.'], ['m²', 'Nur eine Länge kommt vor: m, nicht m².'], ['m/π', 'π ist eine Zahl ohne Einheit.'], ['°', 'Der Umfang ist eine Länge, kein Winkel.']] },
  { f: 'W = F · s', g: 'Arbeit W', e: 'N · m', weg: '[W] = [F] · [s] = N · m (= J)', falsch: [['N/m', 'Kraft mal Weg, nicht geteilt.'], ['N · m²', 'Der Weg hat m, nicht m².'], ['N/s', 'Es kommt keine Zeit vor.'], ['kg · m', 'Die Kraft hat N, nicht kg.']] },
  { f: 'P = W : t', g: 'Leistung P', e: 'J/s', weg: '[P] = [W] : [t] = J : s (= W)', falsch: [['J · s', 'Arbeit durch Zeit, nicht mal Zeit.'], ['s/J', 'Arbeit oben, Zeit unten (Bruch nicht umdrehen).'], ['N/s', 'Die Arbeit hat J = N · m, nicht N.'], ['J/m', 'Geteilt wird durch die Zeit, nicht durch einen Weg.']] },
];
const drei = () => { const r = mische(HERL.length); return r.slice(0, 3); };
const EH17 = task({
  id: 'eh17', karte: 'regeln', stufe: 2, familie: 'begruenden', title: 'Einheit aus der Formel herleiten', src: `${AP}7/13, 7/14`,
  gen: () => ({ i: drei(), o: [mische(5), mische(5), mische(5)] }),
  text: (p) => `Setze in jede Formel die Einheiten der Grössen ein. Welche Einheit ergibt sich? ${p.i.map((i, n) => `${'abc'[n]}) ${eq(HERL[i].f)}`).join(', ')}`,
  asks: (p) => p.i.map((i, n) => wahl(`${'abc'[n]}) Einheit von ${HERL[i].g}`, p.o[n], HERL[i].e, HERL[i].falsch)),
  tipps: () => ['[x] heisst «Einheit von x». Für jede Grösse ihre Einheit einsetzen.', 'Zahlen wie π, 2 oder 4 haben keine Einheit.', 'Beispiel: [ρ] = [m] : [V] = kg : m³ = kg/m³.'],
  loesung: (p) => p.i.map((i, n) => `${'abc'[n]}) ${eq(HERL[i].weg + ' = ' + HERL[i].e)}`),
});

// ---------- eh18: Auswahl wie die p-Aufgaben (5 Antworten) ----------
const BASIS = ['Kelvin', 'Ampere', 'Sekunde', 'Meter', 'Kilogramm'];
const ABGEL = ['Volt', 'Newton', 'Hertz', 'Pascal', 'Watt', 'Joule', 'Ohm'];
const VEKTOR = ['Kraft', 'Geschwindigkeit', 'Weg', 'Beschleunigung'];
const SKALAR = ['Masse', 'Zeit', 'Temperatur', 'Wärmemenge', 'Volumen'];
const EH18 = task({
  id: 'eh18', karte: 'regeln', stufe: 2, familie: 'begruenden', title: 'Auswahl: Basiseinheit, Ah oder kAs, Vektor', src: `${AP}5/7–8, 7/p3, 7/p5`,
  gen: () => ({ b: pick(BASIS), ab: mische(ABGEL.length).slice(0, 4), vek: Math.random() < 0.5, vi: Math.floor(Math.random() * 4), si: mische(5), o: [mische(5), mische(5), mische(5)] }),
  text: () => 'Wähle jeweils die richtige Antwort (wie die Auswahlaufgaben im Arbeitsbuch, 5 Antworten).',
  asks: (p) => [
    wahl('a) Welche Einheit ist eine Basiseinheit?', p.o[0], p.b, p.ab.map((i) => [ABGEL[i], `${ABGEL[i]} ist aus Basiseinheiten abgeleitet.`] as [string, string])),
    wahl('b) Welche Aussage ist richtig?', p.o[1], '1 Ah ist mehr als 1 kAs', [
      ['1 Ah ist weniger als 1 kAs', '1 Ah = 3600 As, 1 kAs = 1000 As. Also ist 1 Ah mehr.'],
      ['1 Ah ist gleich viel wie 1 kAs', '1 h = 3600 s, nicht 1000 s.'],
      ['1 As ist mehr als 1 mAh', '1 mAh = 3,6 As. Also ist 1 As weniger.'],
      ['1 Wh ist weniger als 1 Ws', '1 Wh = 3600 Ws. Also ist 1 Wh mehr.'],
    ]),
    p.vek
      ? wahl('c) Welche Grösse ist ein Vektor (mit Richtung)?', p.o[2], VEKTOR[p.vi], p.si.slice(0, 4).map((i) => [SKALAR[i], `${SKALAR[i]} hat keine Richtung. Sie ist ein Skalar.`] as [string, string]))
      : wahl('c) Welche Grösse ist ein Skalar (ohne Richtung)?', p.o[2], SKALAR[p.si[0]], mische(4).map((i) => [VEKTOR[i], `${VEKTOR[i]} hat eine Richtung. Sie ist ein Vektor.`] as [string, string])),
  ],
  tipps: () => ['Basisgrössen: Länge, Masse, Zeit, Stromstärke, Temperatur, Lichtstärke, Stoffmenge.', '1 h = 3600 s. Also 1 Ah = 3600 As = 3,6 kAs.', 'Vektor: Man braucht eine Richtung (Pfeil), z. B. eine Kraft.'],
  loesung: (p) => [
    `a) ${p.b} ist eine Basiseinheit. Basiseinheiten: m, kg, s, A, K, cd, mol.`,
    `b) ${eq('1 Ah = 1 A · 3600 s = 3600 As = 3,6 kAs')}. Also ist 1 Ah mehr als 1 kAs.`,
    p.vek ? `c) ${VEKTOR[p.vi]} hat eine Richtung: Vektor. Masse, Zeit, Temperatur, Wärmemenge, Volumen sind Skalare.` : `c) ${SKALAR[p.si[0]]} hat keine Richtung: Skalar. Kraft, Geschwindigkeit, Weg, Beschleunigung sind Vektoren.`,
  ],
});

// ---------- eh19: Tabelle, gleichartige Grössen addieren ----------
type P19 = { L: [number, number, number, number]; m: [number, number, number, number] };
const EH19 = task<P19>({
  id: 'eh19', karte: 'grund', stufe: 2, familie: 'bild', title: 'Stückliste: Längen und Massen zusammenzählen', src: `${AP}8/2–8/5`,
  gen: () => ({
    L: [pick([800, 1200, 1500, 2400]), pick([225, 340, 450, 680]), pick([280, 380, 520, 860]), pick([65, 85, 120])],
    m: [pick([2.4, 3.4, 4.8, 6.2]), pick([450, 850, 1250]), pick([0.38, 0.62, 0.95]), pick([80, 120, 240])],
  }),
  draw: (p) => B.tabelle('Stückliste Schweissrahmen', ['Pos.', 'Teil', 'Länge', 'Masse'], [
    ['1', 'Rohr', `${fmt(p.L[0] / 1000, 2)} m`, `${fmt(p.m[0], 1)} kg`],
    ['2', 'Flachstahl', `${p.L[1]} mm`, `${p.m[1]} g`],
    ['3', 'Winkel', `${fmt(p.L[2] / 10, 1)} cm`, `${fmt(p.m[2], 2)} kg`],
    ['4', 'Lasche', `${p.L[3]} mm`, `${p.m[3]} g`],
  ], { breiten: [80, 190, 155, 155] }),
  text: () => 'Die Stückliste nennt die Teile eines Schweissrahmens in verschiedenen Einheiten. a) Wie lang sind alle Teile zusammen in mm? b) Wie schwer sind alle Teile zusammen in kg?',
  asks: (p) => [
    { k: 'a) Länge', unit: 'mm', v: p.L.reduce((a, b) => a + b, 0), exakt: true },
    { k: 'b) Masse', unit: 'kg', v: p.m[0] + p.m[1] / 1000 + p.m[2] + p.m[3] / 1000, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.L[0] / 1000 + p.L[1] + p.L[2] / 10 + p.L[3], msg: 'Nur gleiche Einheiten addieren: zuerst alles in mm umrechnen.' },
    { ask: 1, v: p.m[0] + p.m[1] + p.m[2] + p.m[3], msg: 'g und kg nicht mischen: g zuerst durch 1000.' },
  ],
  tipps: () => ['Man kann nur gleichartige Grössen mit gleicher Einheit addieren.', '1 m = 1000 mm, 1 cm = 10 mm; 1 kg = 1000 g.', 'Zuerst jede Zeile umrechnen, dann zusammenzählen.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('L = L₁ + L₂ + L₃ + L₄')} (alle in mm)`,
    `a) ${eq(`L = ${p.L[0]} mm + ${p.L[1]} mm + ${p.L[2]} mm + ${p.L[3]} mm = ${l(fmt(p.L.reduce((a, b) => a + b, 0)) + ' mm')}`)}`,
    `b) ${eq(`m = ${fmt(p.m[0], 1)} kg + ${fmt(p.m[1] / 1000, 3)} kg + ${fmt(p.m[2], 2)} kg + ${fmt(p.m[3] / 1000, 3)} kg = ${fmt(p.m[0] + p.m[1] / 1000 + p.m[2] + p.m[3] / 1000, 2)} kg`)}`,
  ],
});

// ---------- eh20: Fehler finden, mm³ falsch in dm³ ----------
const EH20 = task({
  id: 'eh20', karte: 'zusammen', stufe: 3, familie: 'fehler', title: 'Fehler finden: Rohteil 1000-mal zu schwer', src: `${AP}1.1 (Fehler finden, Dichte TB S. 124–125)`,
  gen: () => ({ m: pick<Metall>(['Al', 'St', 'Cu']), a: pick([80, 100, 120, 150]), b: pick([40, 50, 60]), h: pick([20, 25, 30]), o: mische(4) }),
  draw: (p) => B.quader({ l: String(p.a), b: String(p.b), h: String(p.h), mat: nameM(p.m) }),
  text: (p) => {
    const V = p.a * p.b * p.h;
    return `Mia rechnet die Masse des Rohteils im Bild (ρ aus dem TB): «V = ${p.a} · ${p.b} · ${p.h} = ${fmt(V)} mm³ = ${fmt(V / 1000)} dm³. m = ρ · V = ${fmt(rho(p.m), 2)} kg/dm³ · ${fmt(V / 1000)} dm³ = ${fmt((rho(p.m) * V) / 1000)} kg.» So schwer kann das kleine Teil nicht sein. a) Was ist falsch? b) Wie gross ist die richtige Masse in kg?`;
  },
  asks: (p) => [
    wahl('a) Fehler', p.o, 'mm³ in dm³: durch 1 000 000', [
      ['ρ in kg/m³ statt kg/dm³', 'Mia setzt den TB-Wert in kg/dm³ ein. Das passt.'],
      ['V mit 2 statt 3 Massen', 'Sie rechnet l · b · h, alle drei Masse sind drin.'],
      ['Masse mit Kraft verwechselt', 'Sie rechnet m = ρ · V. Das ist die Masse.'],
    ]),
    { k: 'b) m', unit: 'kg', v: (rho(p.m) * p.a * p.b * p.h) / 1e6, d: 3 },
  ],
  fehler: (p) => [
    { ask: 1, v: (rho(p.m) * p.a * p.b * p.h) / 1000, msg: 'Das ist Mias Resultat. 1 dm³ = 100 · 100 · 100 mm³ = 1 000 000 mm³.' },
  ],
  tipps: () => ['Volumen: Der Faktor zählt hoch 3.', '1 dm = 100 mm, also 1 dm³ = 100³ mm³ = 1 000 000 mm³.', 'Plausibel? Ein Block in Handgrösse wiegt etwa 0,1 bis 3 kg.'],
  loesung: (p) => {
    const V = p.a * p.b * p.h;
    return [
      `Formel ohne Zahlen: ${eq('V = l · b · h')}, ${eq('m = ρ · V')}`,
      `a) Mia teilt mm³ nur durch 1000. Das ergibt cm³, nicht dm³.`,
      `b) ${eq(`V = ${fmt(V)} mm³ = ${fmt(V / 1e6, 3)} dm³`)}, ${eq(`m = ${fmt(rho(p.m), 2)} kg/dm³ · ${fmt(V / 1e6, 3)} dm³ = ${fmt((rho(p.m) * V) / 1e6, 3)} kg`)}`,
    ];
  },
});

// ---------- eh21: Kette km pro Tag → km/h → m/s → m/min ----------
type P21 = { s: number; t: number; erde: boolean };
const EH21 = task<P21>({
  id: 'eh21', karte: 'energie', stufe: 3, familie: 'kette', title: 'Weg pro Tag oder Schicht: km/h, m/s, m/min', src: `${AP}7/19`,
  gen: buch<P21>({ s: 40000, t: 24, erde: true }, () => ({ s: pick([9.6, 12, 14.4, 18, 21.6]), t: pick([6, 8]), erde: false })),
  text: (p) => p.erde
    ? `Ein Punkt am Äquator legt wegen der Erddrehung ${l(fmt(p.s) + ' km')} pro Tag (24 h) zurück. Wie gross ist seine Geschwindigkeit a) in km/h, b) in m/s, c) in m/min?`
    : `Ein fahrerloses Transportfahrzeug legt in einer Schicht von ${p.t} h total ${l(fmt(p.s) + ' km')} zurück. Wie gross ist seine mittlere Geschwindigkeit a) in km/h, b) in m/s, c) in m/min?`,
  asks: (p) => {
    const kmh = p.s / p.t;
    return [
      { k: 'a) v', unit: 'km/h', v: kmh },
      { k: 'b) v', unit: 'm/s', v: kmh / 3.6, d: 2 },
      { k: 'c) v', unit: 'm/min', v: (kmh * 1000) / 60 },
    ];
  },
  fehler: (p) => {
    const kmh = p.s / p.t;
    return [
      { ask: 0, v: p.s / (p.t * 60), msg: 'Die Zeit ist schon in h. Nicht noch in min umrechnen.' },
      { ask: 1, v: kmh * 3.6, msg: 'km/h → m/s: durch 3,6. In m/s ist die Zahl kleiner.' },
      { ask: 2, v: kmh * 60, msg: 'km/h · 60 ist falsch. km → m: mal 1000, h → min: durch 60.' },
    ];
  },
  tipps: () => ['v = s : t, zuerst in km/h.', 'km/h : 3,6 = m/s.', 'm/min: km · 1000 und h · 60, oder m/s · 60.'],
  loesung: (p) => {
    const kmh = p.s / p.t;
    return [
      `Formel ohne Zahlen: ${eq('v = s : t')}`,
      `a) ${eq(`v = ${fmt(p.s)} km : ${p.t} h = ${w(fmt(kmh) + ' km/h')}`)}`,
      `b) ${eq(`${fmt(kmh)} km/h : 3,6 = ${w(fmt(kmh / 3.6, 2) + ' m/s')}`)}`,
      `c) ${eq(`${fmt(kmh * 1000)} m : 60 min = ${w(fmt((kmh * 1000) / 60) + ' m/min')}`)}`,
    ];
  },
});

// ---------- eh22: Kopfrechnen N/mm², MPa, bar ----------
const EH22 = task({
  id: 'eh22', karte: 'mech', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: N/mm², MPa und bar', src: 'Einheiten nach TB (1 MPa = 1 N/mm² = 10 bar)',
  gen: () => ({ Rm: pick([235, 360, 470, 590, 690]), bar: pick([63, 100, 160, 250, 400]), mpa: pick([0.4, 0.6, 0.8, 1.2]) }),
  text: (p) => `Rechne im Kopf. a) Ein Stahl hat die Zugfestigkeit R_m = ${p.Rm} N/mm². Wie viele MPa sind das? b) Eine Hydraulik arbeitet mit ${p.bar} bar. Wie viele MPa sind das? c) Ein Datenblatt nennt für Druckluft ${fmt(p.mpa, 1)} MPa. Wie viele bar sind das?`,
  asks: (p) => [
    { k: 'a) R_m', unit: 'MPa', v: p.Rm, exakt: true },
    { k: 'b) p', unit: 'MPa', v: p.bar / 10, exakt: true },
    { k: 'c) p', unit: 'bar', v: Math.round(p.mpa * 100) / 10, exakt: true },
  ],
  fehler: (p) => [
    { ask: 1, v: p.bar, msg: 'bar und MPa sind nicht gleich: 1 MPa = 10 bar. Also durch 10.' },
    { ask: 1, v: p.bar * 10, msg: 'MPa ist die grössere Einheit. Die Zahl wird kleiner: durch 10.' },
    { ask: 2, v: p.mpa / 10, msg: 'bar ist die kleinere Einheit. Die Zahl wird grösser: mal 10.' },
  ],
  tipps: () => ['1 MPa = 1 N/mm² (gleiche Zahl).', '1 MPa = 10 bar, 1 bar = 0,1 MPa.', 'bar → MPa: durch 10. MPa → bar: mal 10.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('1 MPa = 1 N/mm² = 10 bar')}`,
    `a) ${eq(p.Rm + ' N/mm² = ' + p.Rm + ' MPa')}`,
    `b) ${eq(p.bar + ' bar : 10 = ' + fmt(p.bar / 10) + ' MPa')}`,
    `c) ${eq(fmt(p.mpa, 1) + ' MPa · 10 = ' + fmt(p.mpa * 10) + ' bar')}`,
  ],
});

export const AUSBAU: Task[] = [EH11, EH12, EH13, EH14, EH15, EH16, EH17, EH18, EH19, EH20, EH21, EH22];
