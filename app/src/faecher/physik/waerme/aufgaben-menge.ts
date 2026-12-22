// Wärmemenge, Heizwert, Umwandlung: Lücken aus dem Abgleich mit dem Arbeitsbuch Physik 2018 (S. 111–112, 115–116), 22.12.2026.
// Aufgabenlogik nach Arbeitsbuch, eigene Texte und Bilder. Stoffwerte: Tabellenbuch Metall S. 52 und 124–125.
// Das Lösungsbuch rechnet teils mit anderen Stoffwerten (Test: waerme-menge-ap-buch).
import { task, type Task } from '../../../core/types';
import { eq, v } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { CW, QS, R_WASSER } from './aufgaben';
import * as B from './bilder';
import * as M from './bilder-menge';

const AP = 'nach Arbeitsbuch Physik ', TB = 'Tabellenbuch Metall, S. ';
const u = (x: number, e: string, d?: number) => `${fmt(x, d).replace('-', '−')} ${e}`;
const C = (x: number, d?: number) => u(x, '°C', d);
const cE = 'kJ/(kg · K)';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/** Tabellenbuch S. 124: Eis und Gusseisen, spezifische Wärmekapazität in kJ/(kg · K) */
const C_EIS = 2.09, C_GUSS = 0.5;
/** Tabellenbuch S. 125: Luft bei 0 °C und 1,013 bar, Dichte in kg/m³ und c_p in kJ/(kg · K) */
const LUFT = { rho: 1.293, c: 1.005 };
/** Tabellenbuch S. 125 (Dichte in kg/dm³) und S. 52 (Heizwert 40 … 43 MJ/kg, unterer Wert) */
const HEIZOEL = { rho: 0.83, H: 40 };
/** Härteöl: Buchwerte Arbeitsbuch Physik S. 111 (Dichte in kg/dm³, c in kJ/(kg · K)); stehen im Aufgabentext */
const OEL = { rho: 0.91, c: 1.8 };

// ---------- wa60: Diagramm ablesen ----------
interface P60 { m: number; o: number[][] }
const ecken = (m: number): [number, number, number, number] => {
  const a = C_EIS * 20, b = a + QS.eis, c = b + CW.wasser * 100;
  return [a, b, c, c + R_WASSER].map((q) => (q * m) / 1000) as [number, number, number, number];
};
const kurve60 = (p: P60, marken?: [string, string]) => M.messkurve({ m: `m = ${p.m} kg Wasser`, ecken: ecken(p.m), max: 3.4 * p.m, marken });
const WA60 = task<P60>({
  id: 'wa60', karte: 'umwandlung', stufe: 2, familie: 'bild', title: 'Schmelz- und Verdampfungswärme ablesen', src: `${AP}116/25 und 26; Werte: ${TB}124–125`,
  gen: erst<P60>({ m: 1, o: ord(4) }, () => ({ m: pick([2, 5, 10]), o: ord(4) })),
  draw: (p) => kurve60(p),
  text: (p) => `${p.m} kg Eis von −20 °C wird erwärmt, bis nur noch Dampf da ist. Das Diagramm ist massstäblich. Lies die Werte an den Knicken ab. Ein kleines Kästchen ist ${fmt(0.1 * p.m)} MJ breit. a) Welche Wärme braucht das Schmelzen? b) Welche Wärme braucht das Verdampfen? c) Wie viele kWh sind das beim Verdampfen?`,
  asks: (p) => [
    { k: 'a) Schmelzen', unit: 'MJ', v: (QS.eis * p.m) / 1000, tol: 0.1, d: 2 }, { k: 'b) Verdampfen', unit: 'MJ', v: (R_WASSER * p.m) / 1000, tol: 0.04, d: 2 },
    { k: 'c) Verdampfen', unit: 'kWh', v: (R_WASSER * p.m) / 3600, tol: 0.05 },
    W('d) Die Linie ist beim Eis steiler als beim Wasser, weil', p.o[0], 'Eis ein kleineres c hat als Wasser', [
      ['Eis ein grösseres c hat als Wasser', 'Mit grossem c braucht es viel Wärme pro Grad. Dann ist die Linie flach.'],
      ['Eis eine kleinere Dichte hat als Wasser', 'Die Dichte kommt in Q = c · m · Δt nicht vor. Die Masse ist überall gleich.'],
      ['Eis eine tiefere Temperatur hat als Wasser', 'Für die Steigung zählt nicht die Höhe, sondern die Wärme pro Grad.']]),
  ],
  fehler: (p) => {
    const [, b, , d] = ecken(p.m);
    return [
      { ask: 0, v: b, msg: 'Du hast ab 0 MJ gelesen. Das Schmelzen beginnt erst beim ersten Knick. Nimm den Unterschied.' },
      { ask: 1, v: d, msg: 'Das ist die ganze Wärme vom Eis bis zum Dampf. Gefragt ist nur das waagrechte Stück bei 100 °C.' },
      { ask: 2, v: (R_WASSER * p.m * 3.6) / 1000, msg: 'Falsch herum. 3,6 MJ = 1 kWh, also durch 3,6 teilen.' },
    ];
  },
  tipps: () => ['Beim Schmelzen und Verdampfen bleibt die Temperatur gleich. Such die waagrechten Stücke.', 'Lies den Anfang und das Ende des Stücks auf der Q-Achse ab. Rechne Ende − Anfang.', '1 kWh = 3,6 MJ.'],
  loesung: (p) => {
    const [a, b, c, d] = ecken(p.m), s = p.m, L = (x: number) => fmt(x, 2);
    return [
      `Formel: ${eq(`${v('Q')} = Q_2 − Q_1`)}`,
      `a) Waagrechtes Stück bei 0 °C: ${eq(`${v('Q')} = ${L(b)} MJ − ${L(a)} MJ = ${v(`<b>${L((QS.eis * s) / 1000)} MJ</b>`)}`)}`,
      `b) Waagrechtes Stück bei 100 °C: ${eq(`${v('Q')} = ${L(d)} MJ − ${L(c)} MJ = ${v(`<b>${L((R_WASSER * s) / 1000)} MJ</b>`)}`)}`,
      `c) ${eq(`${v('Q')} = ${L((R_WASSER * s) / 1000)} MJ : 3,6 MJ/kWh = ${v(`<b>${u((R_WASSER * s) / 3600, 'kWh')}</b>`)}`)}`,
      `d) Eis: ${eq(`c = 2,09 ${cE}`)}, Wasser: ${eq(`c = 4,18 ${cE}`)}. Eis braucht pro Grad nur halb so viel Wärme.`,
      'Kontrolle mit dem Tabellenbuch: q = 332 kJ/kg und r = 2256 kJ/kg. Beim Ablesen sind kleine Abweichungen erlaubt.',
    ];
  },
  loesungsbild: (p) => kurve60(p, [`Schmelzen ${fmt((QS.eis * p.m) / 1000, 2)} MJ`, `Verdampfen ${fmt((R_WASSER * p.m) / 1000, 2)} MJ`]),
});

// ---------- wa61: Gussteil erstarrt ----------
interface P61 { m: number; t2: number; o: number[][] }
const q61 = (p: P61): [number, number] => [(QS.guss * p.m) / 1000, (C_GUSS * p.m * (1150 - p.t2)) / 1000];
const WA61 = task<P61>({
  id: 'wa61', karte: 'umwandlung', stufe: 2, familie: 'kette', title: 'Gussteil erstarrt in der Sandform', src: `${AP}115/10; c und q: ${TB}124`,
  gen: erst<P61>({ m: 40, t2: 50, o: ord(3) }, () => ({ m: pick([12, 25, 60, 85, 120]), t2: pick([40, 60, 80, 100]), o: ord(3) })),
  text: (p) => `Ein Lagergehäuse aus Gusseisen wiegt ${u(p.m, 'kg')}. Die Schmelze in der Sandform hat 1150 °C. Sie erstarrt zuerst bei dieser Temperatur. Dann kühlt das feste Gussteil auf ${C(p.t2)} ab. Hol q und c für Gusseisen aus dem Tabellenbuch. a) Welche Wärme wird beim Erstarren frei? b) Welche Wärme gibt das feste Teil beim Abkühlen ab? c) Wie viele kWh gehen total in die Form und an die Luft?`,
  asks: (p) => {
    const [a, b] = q61(p);
    return [
      { k: 'a) Erstarren', unit: 'MJ', v: a }, { k: 'b) Abkühlen', unit: 'MJ', v: b }, { k: 'c) Total', unit: 'kWh', v: (a + b) / 3.6 },
      W('d) Während die Schmelze erstarrt,', p.o[0], 'bleibt ihre Temperatur gleich', [['sinkt ihre Temperatur schnell', 'Die Erstarrungswärme wird frei. Sie hält die Temperatur, bis alles fest ist.'], ['steigt ihre Temperatur langsam', 'Die frei werdende Wärme fliesst in die Form. Sie macht die Schmelze nicht heisser.']]),
    ];
  },
  fehler: (p) => {
    const [a, b] = q61(p);
    return [
      { ask: 0, v: a * 1000, msg: 'Das sind kJ. Für MJ durch 1000.' }, { ask: 0, v: (QS.stahl * p.m) / 1000, msg: 'Das ist q von Stahl. Gusseisen hat q = 125 kJ/kg.' },
      { ask: 1, v: b * 1000, msg: 'Das sind kJ. Für MJ durch 1000.' }, { ask: 1, v: (C_GUSS * p.m * 1150) / 1000, msg: `Δt = 1150 − ${p.t2} = ${1150 - p.t2} K.` },
      { ask: 2, v: b / 3.6, msg: 'Die Erstarrungswärme aus a) fehlt.' }, { ask: 2, v: a + b, msg: 'Das sind MJ. 1 kWh = 3,6 MJ.' },
    ];
  },
  tipps: () => ['Zwei Schritte: zuerst ändert sich der Zustand, dann die Temperatur.', 'Erstarrungswärme = Schmelzwärme: Q = q · m. Abkühlen: Q = c · m · Δt.', 'Tabellenbuch, feste Stoffe: Gusseisen q = 125 kJ/kg, c = 0,50 kJ/(kg · K).'],
  loesung: (p) => {
    const [a, b] = q61(p);
    return [
      `${eq(`${v('Q_1')} = q · m`)} und ${eq(`${v('Q_2')} = c · m · Δt`)}`,
      `a) ${eq(`${v('Q_1')} = 125 kJ/kg · ${p.m} kg = ${u(a * 1000, 'kJ', 0)} = ${v(`<b>${u(a, 'MJ')}</b>`)}`)}`,
      `b) ${eq(`${v('Q_2')} = 0,50 ${cE} · ${p.m} kg · (1150 − ${p.t2}) K = ${u(b * 1000, 'kJ', 0)} = ${v(`<b>${u(b, 'MJ')}</b>`)}`)}`,
      `c) ${eq(`${v('Q')} = ${u(a, 'MJ')} + ${u(b, 'MJ')} = ${u(a + b, 'MJ')}`)}, geteilt durch 3,6 MJ/kWh: ${eq(v(`<b>${u((a + b) / 3.6, 'kWh')}</b>`))}`,
      'd) Die Temperatur <b>bleibt gleich</b>, bis alles fest ist. Dicke Stellen haben viel Masse und erstarren darum zuletzt.',
    ];
  },
});

// ---------- wa62: Verdampfen mit Leistung und Zeit ----------
interface P62 { P: number; t: number; m2: number; P2: number; o: number[][] }
const WA62 = task<P62>({
  id: 'wa62', karte: 'umwandlung', stufe: 2, familie: 'umgekehrt', title: 'Wie viel Wasser kocht weg?', src: `${AP}116/19 und 20; r: ${TB}125`,
  gen: erst<P62>({ P: 1, t: 5, m2: 2, P2: 1.25, o: ord(3) }, () => ({ P: pick([0.8, 1.2, 1.5, 2]), t: pick([4, 6, 8, 12]), m2: pick([0.5, 0.8, 1.5]), P2: pick([0.9, 1.4, 1.8]), o: ord(3) })),
  text: (p) => `In einem offenen Gefäss kocht Wasser bei 100 °C. Ein Tauchsieder gibt dem Wasser weiter ${v(u(p.P, 'kW'))} während ${p.t} Minuten. Hol die spezifische Verdampfungswärme aus dem Tabellenbuch. a) Welche Wärme gibt der Tauchsieder ab? b) Wie viele Gramm Wasser verdampfen? c) In einer Pfanne kochen ${u(p.m2, 'kg')} Wasser. Die Herdplatte gibt dem Wasser ${v(u(p.P2, 'kW'))}. Nach wie vielen Minuten ist alles verdampft?`,
  asks: (p) => [
    { k: 'a) Q', unit: 'kJ', v: p.P * p.t * 60 }, { k: 'b) Masse Dampf', unit: 'g', v: (p.P * p.t * 60 * 1000) / R_WASSER }, { k: 'c) Zeit', unit: 'min', v: (R_WASSER * p.m2) / p.P2 / 60 },
    W('d) Du stellst die Herdplatte höher. Das kochende Wasser', p.o[0], 'verdampft schneller', [['wird heisser als 100 °C', 'Beim Verdampfen bleibt die Temperatur gleich. Die Wärme geht in den Dampf.'], ['bleibt genau gleich', 'Die Temperatur bleibt gleich. Aber mehr kJ pro Sekunde geben mehr Dampf pro Sekunde.']]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.P * p.t, msg: 'Zeit in Sekunden einsetzen: 1 min = 60 s. 1 kW = 1 kJ/s.' },
    { ask: 1, v: (p.P * p.t * 60) / R_WASSER, msg: 'Das sind kg. Mal 1000 gibt Gramm.' },
    { ask: 1, v: (p.P * p.t * 60 * 1000) / (CW.wasser * 100), msg: 'Das Wasser kocht schon. Es wird nicht mehr wärmer, also Q = r · m.' },
    { ask: 1, v: (p.P * p.t * 60 * 1000) / QS.eis, msg: 'Das ist die Schmelzwärme von Eis. Für das Verdampfen gilt r = 2256 kJ/kg.' },
    { ask: 2, v: (R_WASSER * p.m2) / p.P2, msg: 'Das sind Sekunden. Für Minuten durch 60.' },
    { ask: 2, v: (R_WASSER * p.m2) / p.P2 / 3600, msg: 'Das sind Stunden. Mal 60 gibt Minuten.' },
  ],
  tipps: () => ['Das Wasser kocht schon. Es gibt kein Δt mehr.', 'Wärme = Leistung · Zeit. Zeit in Sekunden, 1 kW = 1 kJ/s.', 'b) m = Q : r. c) Rückwärts: zuerst Q = r · m, dann t = Q : P.'],
  loesung: (p) => {
    const Q = p.P * p.t * 60, Q2 = R_WASSER * p.m2;
    return [
      `${eq(`${v('Q')} = ${v('P')} · t`)} und ${eq(`${v('Q')} = r · m`)}, Tabellenbuch: Wasser ${eq('r = 2256 kJ/kg')}`,
      `a) ${eq(`${v('Q')} = ${fmt(p.P)} kJ/s · ${p.t * 60} s = ${v(`<b>${u(Q, 'kJ')}</b>`)}`)}`,
      `b) ${eq(`m = ${v('Q')} : r = ${u(Q, 'kJ')} : 2256 kJ/kg = ${u(Q / R_WASSER, 'kg', 3)} = <b>${u((Q * 1000) / R_WASSER, 'g', 0)}</b>`)}`,
      `c) ${eq(`${v('Q')} = 2256 kJ/kg · ${fmt(p.m2)} kg = ${u(Q2, 'kJ')}`)}, ${eq(`t = ${v('Q')} : ${v('P')} = ${u(Q2, 'kJ')} : ${fmt(p.P2)} kJ/s = ${u(Q2 / p.P2, 's', 0)} = <b>${u(Q2 / p.P2 / 60, 'min')}</b>`)}`,
      'd) Es <b>verdampft schneller</b>. Die Temperatur bleibt bei 100 °C.',
    ];
  },
});

// ---------- wa63: Schnee schmelzen, Fehler finden ----------
interface P63 { m: number; tE: number; t2: number; tb: number; f: 0 | 1 | 2 }
const q63 = (p: P63): [number, number, number] => [C_EIS * p.m * -p.tE, QS.eis * p.m, CW.wasser * p.m * p.t2];
const WA63 = task<P63>({
  id: 'wa63', karte: 'umwandlung', stufe: 3, familie: 'fehler', knobel: true, title: 'Tee aus Schnee: Eine Zeile ist falsch', src: `${AP}116/23; c, q: ${TB}124–125`,
  gen: erst<P63>({ m: 0.3, tE: -10, t2: 70, tb: 5, f: 1 }, () => ({ m: pick([0.4, 0.5, 0.6, 0.8]), tE: -pick([5, 8, 12, 15]), t2: pick([60, 75, 80, 90]), tb: pick([4, 6, 8]), f: pick([0, 1, 2] as const) })),
  text: (p) => {
    const q = q63(p), m = fmt(p.m), d = -p.tE;
    const z = [
      p.f === 0 ? [`4,18 · ${m} · ${d}`, u(CW.wasser * p.m * d, 'kJ', 1)] : [`2,09 · ${m} · ${d}`, u(q[0], 'kJ', 1)],
      p.f === 1 ? ['Temperatur bleibt gleich', '0 kJ'] : [`332 · ${m}`, u(q[1], 'kJ', 1)],
      p.f === 2 ? [`4,18 · ${m} · ${p.t2 + d}`, u(CW.wasser * p.m * (p.t2 + d), 'kJ', 1)] : [`4,18 · ${m} · ${p.t2}`, u(q[2], 'kJ', 1)],
    ];
    return `Auf einer Skitour schmilzt Lea ${u(p.m * 1000, 'g')} Schnee von ${C(p.tE)}. Sie braucht Teewasser von ${C(p.t2)}. Schnee ist Eis. Ihre Rechnung ohne Verluste:${tab(['Zeile', 'Schritt', 'Rechnung', 'Wärme'], z.map((x, i) => [String(i + 1), ['Schnee bis 0 °C', 'Schmelzen', 'Wasser erwärmen'][i], ...x]))}a) Welche Zeile ist falsch? b) Rechne diese Zeile richtig. c) Welche Wärme braucht es total? d) Lea findet Bachwasser von ${C(p.tb)}. Wie viel Teewasser von ${C(p.t2)} gibt es mit der gleichen Wärme?`;
  },
  asks: (p) => {
    const q = q63(p), s = q[0] + q[1] + q[2];
    const gut = ['Zeile 1 stimmt: c von Eis und der Unterschied bis 0 °C.', 'Zeile 2 stimmt: Q = q · m, ohne Δt.', 'Zeile 3 stimmt: Das Wasser startet bei 0 °C.'];
    return [
      { kind: 'choice', k: 'a) Falsch ist', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3'], a: p.f, why: gut.map((t, i) => (i === p.f ? undefined : t)) },
      { k: 'b) Richtige Wärme', unit: 'kJ', v: q[p.f] }, { k: 'c) Q total', unit: 'kJ', v: s }, { k: 'd) Masse Wasser', unit: 'kg', v: s / (CW.wasser * (p.t2 - p.tb)), d: 3 },
    ];
  },
  fehler: (p) => {
    const q = q63(p), s = q[0] + q[1] + q[2];
    return [
      { ask: 2, v: s - q[1], msg: 'Die Schmelzwärme fehlt. Sie zählt, auch wenn das Thermometer stillsteht.' },
      { ask: 3, v: s / (CW.wasser * p.t2), msg: `Das Bachwasser hat schon ${C(p.tb)}. Δt = ${p.t2} − ${p.tb} = ${p.t2 - p.tb} K.` },
    ];
  },
  tipps: () => ['Drei Stücke: Eis wärmer, Eis wird Wasser, Wasser wärmer. Prüfe in jeder Zeile den Stoffwert und Δt.', 'c von Eis ist 2,09, c von Wasser 4,18. Das Wasser startet bei 0 °C. Schmelzen: Q = q · m.', 'd) Umstellen: m = Q : (c · Δt), mit Δt ab der Temperatur des Bachs.'],
  loesung: (p) => {
    const q = q63(p), s = q[0] + q[1] + q[2];
    const grund = ['Schnee ist Eis. Er hat c = 2,09, nicht 4,18.', 'Die Temperatur bleibt gleich, aber das Schmelzen braucht trotzdem Wärme: Q = q · m.', `Das Wasser startet bei 0 °C. Δt = ${p.t2} K. Die Grade unter null gehören zu Zeile 1.`][p.f];
    return [
      `${eq(`${v('Q')} = c_E · m · Δt_1 + q · m + c_W · m · Δt_3`)} und ${eq(`m = ${v('Q')} : (c_W · Δt)`)}`,
      `a) <b>Zeile ${p.f + 1}</b> ist falsch. ${grund}`,
      `b) ${eq(`${v('Q')} = ${[`2,09 · ${fmt(p.m)} kg · ${-p.tE} K`, `332 kJ/kg · ${fmt(p.m)} kg`, `4,18 · ${fmt(p.m)} kg · ${p.t2} K`][p.f]} = ${v(`<b>${u(q[p.f], 'kJ', 1)}</b>`)}`)}`,
      `c) ${eq(`${v('Q')} = ${q.map((x) => fmt(x, 2)).join(' + ')} = ${v(`<b>${u(s, 'kJ', 1)}</b>`)}`)}`,
      `d) ${eq(`m = ${u(s, 'kJ', 1)} : (4,18 · ${p.t2 - p.tb} K) = <b>${u(s / (CW.wasser * (p.t2 - p.tb)), 'kg', 3)}</b>`)}. Mit Bachwasser gibt es viel mehr Tee, weil das Schmelzen wegfällt.`,
    ];
  },
});

// ---------- wa64: Schwimmbecken, grosse Mengen, c in J/(kg · K) ----------
interface P64 { V: number; t1: number; t2: number; P: number }
const q64 = (p: P64) => (4180 * p.V * 1000 * (p.t2 - p.t1)) / 1e9;
const WA64 = task<P64>({
  id: 'wa64', karte: 'menge', stufe: 2, familie: 'rechnen', title: 'Schwimmbecken füllen und heizen', src: `${AP}111/6; c: ${TB}125`,
  gen: erst<P64>({ V: 2000, t1: 16, t2: 24, P: 400 }, () => ({ V: pick([300, 450, 800, 1250]), t1: pick([10, 12, 14]), t2: pick([24, 26, 28]), P: pick([120, 150, 250, 300]) })),
  text: (p) => `Ein Schwimmbecken fasst ${u(p.V, 'm³')} Wasser. Nach dem Füllen hat es ${C(p.t1)}. Für die Gäste soll es ${C(p.t2)} haben. Im Datenblatt steht ${eq('c = 4180 J/(kg · K)')}. Die Heizung gibt dem Wasser ${v(u(p.P, 'kW'))}. Verluste zählen nicht. a) Welche Masse hat das Wasser? b) Welche Wärme braucht es in GJ? c) Und in MWh? d) Wie viele Stunden muss die Heizung laufen?`,
  asks: (p) => { const Q = q64(p); return [{ k: 'a) Masse m', unit: 't', v: p.V }, { k: 'b) Q', unit: 'GJ', v: Q }, { k: 'c) Q', unit: 'MWh', v: Q / 3.6 }, { k: 'd) Zeit', unit: 'h', v: (Q / 3.6) * 1000 / p.P }]; },
  fehler: (p) => {
    const Q = q64(p);
    return [
      { ask: 0, v: p.V * 1000, msg: 'Das sind kg. 1000 kg = 1 t.' }, { ask: 0, v: p.V / 1000, msg: '1 m³ Wasser wiegt 1000 kg, also 1 t.' },
      { ask: 1, v: Q / 1000, msg: 'Faktor 1000: Du hast m³ statt kg eingesetzt. 1 m³ Wasser = 1000 kg.' }, { ask: 1, v: Q * 1000, msg: 'Das sind MJ. 1 GJ = 1000 MJ = 1 000 000 000 J.' },
      { ask: 1, v: (4180 * p.V * 1000 * p.t2) / 1e9, msg: `Δt = ${p.t2} − ${p.t1} = ${p.t2 - p.t1} K.` },
      { ask: 2, v: Q * 3.6, msg: 'Falsch herum. 3,6 GJ = 1 MWh, also teilen.' }, { ask: 3, v: Q / 3.6 / p.P, msg: 'MWh und kW passen nicht zusammen. 1 MWh = 1000 kWh.' },
    ];
  },
  tipps: () => ['Achte auf die Einheiten: c steht in J, nicht in kJ. Das Volumen steht in m³.', '1 m³ Wasser = 1000 kg. Q = c · m · Δt gibt J. 1 GJ = 10⁹ J.', '1 MWh = 3,6 GJ. Zeit = Wärme : Leistung, mit kWh und kW.'],
  loesung: (p) => {
    const Q = q64(p);
    return [
      `${eq(`${v('Q')} = c · m · Δt`)} und ${eq(`t = ${v('Q')} : ${v('P')}`)}`,
      `a) ${eq(`m = ${p.V} m³ · 1000 kg/m³ = ${fmt(p.V * 1000)} kg = <b>${p.V} t</b>`)}`,
      `b) ${eq(`${v('Q')} = 4180 J/(kg · K) · ${fmt(p.V * 1000)} kg · ${p.t2 - p.t1} K = ${fmt(Q, 2)} · 10⁹ J = ${v(`<b>${u(Q, 'GJ')}</b>`)}`)}`,
      `c) ${eq(`${v('Q')} = ${u(Q, 'GJ')} : 3,6 GJ/MWh = ${v(`<b>${u(Q / 3.6, 'MWh')}</b>`)}`)}`,
      `d) ${eq(`t = ${fmt((Q / 3.6) * 1000, 0)} kWh : ${p.P} kW = <b>${u(((Q / 3.6) * 1000) / p.P, 'h')}</b>`)}`,
    ];
  },
});

// ---------- wa65: Schätzen, wie viele kWh ----------
const DINGE = [
  { n: 'eine Badewanne mit 150 l Wasser', kurz: 'Badewanne', V: 150, t1: 10, t2: 38, r: 5 },
  { n: 'eine Tasse Tee mit 0,25 l Wasser', kurz: 'Tasse Tee', V: 0.25, t1: 15, t2: 95, r: 0.02 },
  { n: 'eine kurze Dusche mit 60 l Wasser', kurz: 'Dusche', V: 60, t1: 10, t2: 38, r: 2 },
  { n: 'einen Boiler mit 300 l Wasser', kurz: 'Boiler', V: 300, t1: 10, t2: 60, r: 20 },
] as const;
interface P65 { i: number; lage: number }
const q65 = (p: P65) => { const d = DINGE[p.i]; return (CW.wasser * d.V * (d.t2 - d.t1)) / 3600; };
const WA65 = task<P65>({
  id: 'wa65', karte: 'menge', stufe: 1, familie: 'schaetzen', title: 'Wie viele kWh? Zuerst schätzen', src: `Kreativ · Schätzen (Rechnung wie Arbeitsbuch Physik 111/3; c: ${TB}125)`,
  gen: erst<P65>({ i: 0, lage: 2 }, () => ({ i: pick([0, 1, 2, 3]), lage: rng(0, 4, 1) })),
  text: (p) => { const d = DINGE[p.i]; return `Du heizt Wasser für ${d.n} von ${C(d.t1)} auf ${C(d.t2)}. Zum Vergleich: Ein Haarföhn mit 1 kW braucht in einer Stunde 1 kWh. a) Schätze zuerst, ohne Rechner. b) Rechne jetzt nach (${eq(`c = 4,18 ${cE}`)}, ohne Verluste). c) Mit der gleichen Energie könnte ein Kran ein Auto von 1200 kg heben. Wie hoch (${eq('g = 9,81 m/s²')})?`; },
  asks: (p) => {
    const d = DINGE[p.i], zehn = (n: number) => fmt(d.r * 10 ** n, 6);
    return [
      { kind: 'choice', k: 'a) Es braucht etwa', opts: [0, 1, 2, 3, 4].map((j) => `${zehn(j - p.lage)} kWh`), a: p.lage, why: [0, 1, 2, 3, 4].map((j) => (j === p.lage ? undefined : `${j < p.lage ? 'Zu wenig' : 'Zu viel'}. Faustregel: 1 kWh erwärmt rund 9 l Wasser um 100 °C oder 86 l um 10 °C.`)) },
      { k: 'b) Q', unit: 'kWh', v: q65(p), ...(q65(p) < 0.1 ? { d: 4 } : {}) }, { k: 'c) Höhe h', unit: 'm', v: (q65(p) * 3.6e6) / (1200 * 9.81), tol: 0.02 },
    ];
  },
  fehler: (p) => { const d = DINGE[p.i], Q = q65(p); return [
    { ask: 1, v: Q * 3600, msg: 'Das sind kJ. 1 kWh = 3600 kJ.' }, { ask: 1, v: (CW.wasser * d.V * d.t2) / 3600, msg: `Δt = ${d.t2} − ${d.t1} = ${d.t2 - d.t1} K.` },
    { ask: 2, v: (Q * 3.6e6) / 1200, msg: 'Aus der Masse zuerst die Gewichtskraft rechnen: F_G = m · g.' }, { ask: 2, v: (Q * 3600) / (1200 * 9.81), msg: 'Energie in J einsetzen, nicht in kJ. 1 kWh = 3 600 000 J.' },
  ]; },
  tipps: () => ['Denk an Leistung und Zeit: Wie lange müsste der Föhn mit 1 kW laufen?', 'Q = c · m · Δt gibt kJ. Durch 3600 gibt kWh.', 'c) Die Wärme wird zur Hubarbeit: Q = m · g · h. Rechne Q in J.'],
  loesung: (p) => {
    const d = DINGE[p.i], Q = q65(p), kJ = Q * 3600, z = Q < 0.1 ? 4 : undefined;
    return [
      `${eq(`${v('Q')} = c · m · Δt`)} und ${eq(`h = ${v('Q')} : (m · g)`)}`,
      `a) Etwa <b>${fmt(d.r)} kWh</b> (${d.kurz}).`,
      `b) ${eq(`${v('Q')} = 4,18 · ${fmt(d.V)} kg · ${d.t2 - d.t1} K = ${u(kJ, 'kJ')}`)}, geteilt durch 3600: ${eq(v(`<b>${u(Q, 'kWh', z)}</b>`))}`,
      `c) ${eq(`h = ${fmt(kJ * 1000, 0)} J : (1200 kg · 9,81 m/s²) = <b>${u((kJ * 1000) / (1200 * 9.81), 'm')}</b>`)}`,
      'Wasser erwärmen braucht erstaunlich viel Energie, viel mehr als Heben.',
    ];
  },
});

// ---------- wa66: Mischen, beide Mengen gesucht ----------
interface P66 { V: number; th: number; tk: number; tm: number; ver: number; }
export const heiss = (p: P66, e = 1) => (p.V * (p.tm - p.tk)) / (e * (p.th - p.tm) + (p.tm - p.tk));
const WA66 = task<P66>({
  id: 'wa66', karte: 'menge', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Waschbad mischen: Wie viel heiss, wie viel kalt?', src: `${AP}111/12 und 17`,
  gen: erst<P66>({ V: 70, th: 87, tk: 12, tm: 35, ver: 10 }, () => ({ V: pick([40, 60, 90, 120, 150]), th: pick([75, 80, 85, 90]), tk: pick([10, 12, 14]), tm: pick([38, 40, 45, 50]), ver: pick([8, 12, 15, 20]) })),
  draw: (p) => B.misch({ a: ['kalt: V_k = ?', C(p.tk)], b: ['heiss: V_h = ?', C(p.th)], m: `${p.V} l mit ${C(p.tm)}` }),
  text: (p) => `Zum Entfetten von Drehteilen brauchst du genau ${u(p.V, 'l')} Wasser mit ${C(p.tm)}. Aus dem Boiler kommt Wasser mit ${C(p.th)}, aus der Leitung mit ${C(p.tk)}. a) Wie viele Liter heisses Wasser brauchst du (ohne Verlust, wie im Bild)? b) Wie viele Liter kaltes? c) In Wirklichkeit kommen ${p.ver} % der Wärme aus dem heissen Wasser nicht im kalten Wasser an. Wie viele Liter heisses Wasser brauchst du jetzt für die gleichen ${u(p.V, 'l')}?`,
  asks: (p) => [{ k: 'a) V_h', unit: 'l', v: heiss(p), d: 2 }, { k: 'b) V_k', unit: 'l', v: p.V - heiss(p), d: 2 }, { k: 'c) V_h mit Verlust', unit: 'l', v: heiss(p, 1 - p.ver / 100), tol: 0.01, d: 2 }],
  fehler: (p) => [
    { ask: 0, v: p.V - heiss(p), msg: 'Vertauscht: Das ist die Menge kaltes Wasser.' },
    { ask: 0, v: (p.V * (p.tm - p.tk)) / (p.th - p.tm), msg: `Die ${p.V} l sind die ganze Mischung. Kalt sind nur ${p.V} − V_h.` },
    { ask: 0, v: (p.V * p.tm) / p.th, msg: `Das kalte Wasser hat schon ${C(p.tk)}. Rechne mit den Unterschieden.` },
    { ask: 0, v: p.V / 2, msg: 'Halb und halb gibt genau die Mitte der beiden Temperaturen. Hier ist es anders.' },
    { ask: 2, v: heiss(p), msg: 'Der Verlust fehlt. Es braucht mehr heisses Wasser.' },
    { ask: 2, v: heiss(p) * (1 - p.ver / 100), msg: 'Mit Verlust braucht es mehr heisses Wasser, nicht weniger.' },
  ],
  tipps: (p) => ['Heiss gibt ab, kalt nimmt auf. Beide Wärmen sind gleich gross. c kürzt sich weg.', `Zwei Unbekannte: Schreib für das kalte Wasser ${p.V} − V_h.`, `V_h · ${p.th - p.tm} = (${p.V} − V_h) · ${p.tm - p.tk}. Klammer auflösen und V_h auf eine Seite. Bei c) steht links noch der Faktor ${fmt(1 - p.ver / 100)}.`],
  loesung: (p) => {
    const a = p.th - p.tm, b = p.tm - p.tk, e = 1 - p.ver / 100, h = heiss(p);
    return [
      eq('m_h · (t_h − t_M) = m_k · (t_M − t_k)'),
      `1 l Wasser = 1 kg. ${eq(`V_k = ${p.V} − V_h`)} einsetzen: ${eq(`V_h · ${a} = (${p.V} − V_h) · ${b}`)}`,
      `a) ${eq(`V_h · (${a} + ${b}) = ${p.V} · ${b}`)}, also ${eq(`V_h = ${fmt(p.V * b)} : ${a + b} = <b>${u(h, 'l', 2)}</b>`)}`,
      `b) ${eq(`V_k = ${p.V} l − ${fmt(h, 2)} l = <b>${u(p.V - h, 'l', 2)}</b>`)}`,
      `c) Nur ${100 - p.ver} % kommen an: ${eq(`${fmt(e)} · V_h · ${a} = (${p.V} − V_h) · ${b}`)}, also ${eq(`V_h = ${fmt(p.V * b)} : (${fmt(e * a, 2)} + ${b}) = <b>${u(heiss(p, e), 'l', 2)}</b>`)}`,
      `Kontrolle a): ${eq(`t_M = (${fmt(h, 2)} · ${p.th} + ${fmt(p.V - h, 2)} · ${p.tk}) : ${p.V} = ${C(p.tm)}`)}`,
    ];
  },
});

// ---------- wa67: Wärmekapazität C eines Körpers ----------
interface P67 { C1: number; Q1: number; C2: number; dt2: number; m: number; o: number[][] }
const WA67 = task<P67>({
  id: 'wa67', karte: 'menge', stufe: 1, familie: 'rechnen', title: 'Kühlkörper: Wärmekapazität in J/K', src: `${AP}111/7 und 8, 112/p2; c: ${TB}124`,
  gen: erst<P67>({ C1: 27, Q1: 100, C2: 40, dt2: 4, m: 50, o: ord(5) }, () => ({ C1: pick([15, 22, 35, 48]), Q1: pick([120, 150, 200, 260]), C2: pick([60, 75, 90, 130]), dt2: pick([3, 6, 8, 12]), m: pick([80, 120, 150, 250]), o: ord(5) })),
  text: (p) => `Die Wärmekapazität C gehört zu einem ganzen Körper. Sie sagt, wie viel Joule er für 1 K Erwärmung braucht: ${eq('C = c · m')}. Drei Teile einer Elektronik bekommen einen kurzen Stromstoss. Fülle die Lücken.${tab(['Teil', 'C', 'Wärme Q', 'Δt'], [
    ['Gehäuse', `${p.C1} J/K`, `${p.Q1} J`, 'a) ?'], ['Kühlstern', `${p.C2} J/K`, 'b) ?', `${p.dt2} K`], [`Kühlplatte, Aluminium, ${p.m} g`, 'c) ?', '–', '–']])}Für c) brauchst du das Tabellenbuch.`,
  asks: (p) => [
    { k: 'a) Δt', unit: 'K', v: p.Q1 / p.C1 }, { k: 'b) Q', unit: 'J', v: p.C2 * p.dt2 }, { k: 'c) C', unit: 'J/K', v: CW.alu * p.m },
    W('d) Die Einheit der spezifischen Wärmekapazität c ist', p.o[0], 'J/(kg · K)', [['J/K', 'Das ist die Einheit von C, für den ganzen Körper.'], ['J/kg', 'Das ist die Einheit der Schmelzwärme q. Dort ändert sich keine Temperatur.'], ['J/s', 'Joule pro Sekunde ist Watt, eine Leistung.'], ['W/(m · K)', 'Das ist die Einheit der Wärmeleitfähigkeit λ.']]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.C1 / p.Q1, msg: 'Kehrwert: Δt = Q : C.' }, { ask: 0, v: p.C1 * p.Q1, msg: 'Umstellen: Q = C · Δt, also Δt = Q : C.' },
    { ask: 1, v: p.C2 / p.dt2, msg: 'Mehr Grad brauchen mehr Wärme: Q = C · Δt.' },
    { ask: 2, v: (CW.alu * p.m) / 1000, msg: 'Einheiten: Mit c in kJ/(kg · K) und m in kg kommt kJ/K heraus. Gefragt ist J/K.' }, { ask: 2, v: CW.alu * p.m * 1000, msg: `Masse in kg einsetzen: ${p.m} g = ${fmt(p.m / 1000, 3)} kg.` },
  ],
  tipps: () => ['Grosses C heisst: Der Körper wird mit der gleichen Wärme weniger warm.', 'Q = C · Δt. Für a) umstellen.', 'c) Aluminium: c = 0,94 kJ/(kg · K) = 940 J/(kg · K). Masse in kg.'],
  loesung: (p) => [
    `${eq(`${v('Q')} = C · Δt`)} und ${eq('C = c · m')}`,
    `a) ${eq(`Δt = ${v('Q')} : C = ${p.Q1} J : ${p.C1} J/K = <b>${u(p.Q1 / p.C1, 'K')}</b>`)}`,
    `b) ${eq(`${v('Q')} = ${p.C2} J/K · ${p.dt2} K = ${v(`<b>${u(p.C2 * p.dt2, 'J')}</b>`)}`)}`,
    `c) ${eq(`C = 940 J/(kg · K) · ${fmt(p.m / 1000, 3)} kg = <b>${u(CW.alu * p.m, 'J/K')}</b>`)}`,
    `d) ${eq('c = C : m')}, also J/K geteilt durch kg: <b>J/(kg · K)</b>.`,
  ],
});

// ---------- wa68: Abluft, Wärmeleistung aus Volumenstrom ----------
interface P68 { V: number; t1: number; t2: number }
const p68 = (p: P68) => LUFT.c * LUFT.rho * p.V * (p.t1 - p.t2);
const WA68 = task<P68>({
  id: 'wa68', karte: 'menge', stufe: 3, familie: 'kette', title: 'Abwärme nutzen: kW aus warmer Luft', src: `${AP}112/27 und 28; ρ, c: ${TB}125`,
  gen: erst<P68>({ V: 15, t1: 42, t2: 20 }, () => ({ V: pick([0.6, 0.8, 1.2, 2, 3]), t1: pick([38, 45, 50, 55]), t2: pick([15, 18, 22]) })),
  draw: (p) => M.tauscher({ luft: `${u(p.V, 'm³')} pro Sekunde`, t1: C(p.t1), t2: C(p.t2), phi: 'P = ?' }),
  text: () => `Ein Generator wird mit Luft gekühlt. Eine Wärmepumpe entzieht dieser warmen Abluft Wärme. Die Werte stehen im Bild. Hol Dichte und spezifische Wärmekapazität c_p von Luft aus dem Tabellenbuch (gasförmige Stoffe). Die Leistung des Antriebs zählt nicht. a) Wie viele kg Luft strömen pro Sekunde? b) Welche Wärmeleistung gibt die Luft ab? c) Damit wird Wasser von 12 °C auf 60 °C erwärmt (${eq(`c = 4,18 ${cE}`)}). Wie viele Liter pro Minute?`,
  asks: (p) => [{ k: 'a) Luft pro Sekunde', unit: 'kg/s', v: LUFT.rho * p.V }, { k: 'b) P', unit: 'kW', v: p68(p) }, { k: 'c) Wasser', unit: 'l/min', v: (p68(p) / (CW.wasser * 48)) * 60 }],
  fehler: (p) => {
    const P = p68(p);
    return [
      { ask: 0, v: p.V / LUFT.rho, msg: 'm = ρ · V. 1 m³ Luft wiegt 1,293 kg.' },
      { ask: 1, v: LUFT.c * LUFT.rho * p.V * p.t1, msg: `Die Luft kühlt nur bis ${C(p.t2)} ab. Δt = ${p.t1 - p.t2} K.` }, { ask: 1, v: CW.wasser * LUFT.rho * p.V * (p.t1 - p.t2), msg: 'Das ist c von Wasser. Luft hat c_p = 1,005 kJ/(kg · K).' },
      { ask: 1, v: LUFT.c * p.V * (p.t1 - p.t2), msg: 'Du hast m³ statt kg eingesetzt.' }, { ask: 1, v: P * 1000, msg: 'Das sind W. Mit c in kJ kommen direkt kW heraus.' },
      { ask: 2, v: P / (CW.wasser * 48), msg: 'Das sind Liter pro Sekunde. Mal 60.' }, { ask: 2, v: (P / (CW.wasser * 60)) * 60, msg: 'Δt des Wassers ist 60 − 12 = 48 K.' },
    ];
  },
  tipps: () => ['Leistung = Wärme pro Sekunde. Rechne alles für genau eine Sekunde.', 'Zuerst die Masse Luft pro Sekunde: m = ρ · V. Dann Q = c · m · Δt. kJ pro Sekunde sind kW.', 'c) Rückwärts: Masse Wasser pro Sekunde = P : (c · Δt). Dann mal 60.'],
  loesung: (p) => {
    const P = p68(p), w = P / (CW.wasser * 48);
    return [
      `${eq(`${v('Q')} = c · m · Δt`)} und ${eq(`${v('P')} = ${v('Q')} : t`)}. Alles für 1 Sekunde rechnen.`,
      `a) Tabellenbuch: ${eq('ρ = 1,293 kg/m³')}. ${eq(`m = 1,293 kg/m³ · ${fmt(p.V)} m³ = ${u(LUFT.rho * p.V, 'kg')}`)}, also <b>${u(LUFT.rho * p.V, 'kg/s')}</b>`,
      `b) ${eq(`${v('P')} = 1,005 ${cE} · ${fmt(LUFT.rho * p.V)} kg/s · ${p.t1 - p.t2} K = ${v(`<b>${u(P, 'kW')}</b>`)}`)}`,
      `c) ${eq(`m = ${u(P, 'kJ/s')} : (4,18 · 48 K) = ${u(w, 'kg/s')}`)}. Mal 60: <b>${u(w * 60, 'l/min')}</b>`,
      'Die Dichte im Tabellenbuch gilt bei 0 °C. Warme Luft ist etwas leichter, die Leistung ist in Wirklichkeit etwas kleiner.',
    ];
  },
});

// ---------- wa69: Kesselleistung aus Heizöl pro Stunde ----------
interface P69 { V: number; e: number; o: number[][] }
const q69 = (p: P69) => HEIZOEL.rho * p.V * HEIZOEL.H;
const WA69 = task<P69>({
  id: 'wa69', karte: 'heizwert', stufe: 2, familie: 'kette', title: 'Ölkessel: Wie viele kW kommen ins Wasser?', src: `${AP}112/32; ρ: ${TB}125, Heizwert: ${TB}52`,
  gen: erst<P69>({ V: 5, e: 81, o: ord(3) }, () => ({ V: pick([2.5, 3.2, 4, 6.5, 8]), e: pick([78, 84, 88, 92]), o: ord(3) })),
  text: (p) => `Ein Kessel heizt das Waschwasser einer Werkstatt. Er verbrennt pro Stunde ${u(p.V, 'l')} Heizöl EL. Der Wirkungsgrad ist ${p.e} %. Hol die Dichte und den spezifischen Heizwert aus dem Tabellenbuch. Nimm beim Heizwert den unteren Wert. a) Wie viele kg Öl verbrennen pro Stunde? b) Welche Wärme wird dabei frei? c) Welche Wärmeleistung kommt im Wasser an? d) Ein Prospekt verspricht ${Math.round((q69(p) / 3.6) * 1.2)} kW aus der gleichen Menge Öl.`,
  asks: (p) => [
    { k: 'a) m in 1 h', unit: 'kg', v: HEIZOEL.rho * p.V }, { k: 'b) Q in 1 h', unit: 'MJ', v: q69(p) }, { k: 'c) P im Wasser', unit: 'kW', v: ((q69(p) / 3.6) * p.e) / 100 },
    W('d) Das ist', p.o[0], 'nicht möglich, η wäre über 100 %', [['möglich, wenn der Kessel neu ist', `Auch ohne jeden Verlust gibt das Öl nur ${u(q69(p) / 3.6, 'kW')}.`], ['möglich, wenn das Wasser kalt ist', 'Kaltes Wasser ändert nichts an der Wärme, die im Öl steckt.']]),
  ],
  fehler: (p) => {
    const Q = q69(p);
    return [
      { ask: 0, v: p.V / HEIZOEL.rho, msg: 'm = ρ · V. 1 l Heizöl wiegt nur 0,83 kg.' }, { ask: 1, v: p.V * HEIZOEL.H, msg: 'Der Heizwert gilt pro kg, nicht pro Liter.' }, { ask: 1, v: (Q / 40) * 43, msg: 'Das ist der obere Heizwert. Gefragt ist mit dem unteren.' },
      { ask: 2, v: Q / 3.6, msg: 'Der Wirkungsgrad fehlt. Ein Teil geht durch den Kamin.' }, { ask: 2, v: Q / 3.6 / (p.e / 100), msg: 'Im Wasser kommt weniger an, nicht mehr. Mal η rechnen.' }, { ask: 2, v: (Q * p.e) / 100, msg: 'Das sind MJ in einer Stunde. Für kW: kJ durch 3600 s.' },
    ];
  },
  tipps: () => ['Der Heizwert von Öl gilt pro kg. Zuerst Liter in kg umrechnen.', 'Q = H_i · m. Tabellenbuch: Heizöl EL 0,83 kg/dm³, Heizwert 40 … 43 MJ/kg.', 'Leistung = Wärme : Zeit. MJ in kJ, Stunde in Sekunden. Dann mal η.'],
  loesung: (p) => {
    const Q = q69(p), P = Q / 3.6;
    return [
      `${eq(`${v('Q')} = H_i · m`)} und ${eq(`${v('P')} = η · ${v('Q')} : t`)}`,
      `a) ${eq(`m = ρ · V = 0,83 kg/dm³ · ${fmt(p.V)} dm³ = <b>${u(HEIZOEL.rho * p.V, 'kg')}</b>`)}`,
      `b) ${eq(`${v('Q')} = 40 MJ/kg · ${u(HEIZOEL.rho * p.V, 'kg')} = ${v(`<b>${u(Q, 'MJ')}</b>`)}`)}`,
      `c) ${eq(`${v('P')} = ${fmt(p.e / 100)} · ${fmt(Q * 1000, 0)} kJ : 3600 s = ${v(`<b>${u((P * p.e) / 100, 'kW')}</b>`)}`)}`,
      `d) Ohne jeden Verlust: ${eq(`${fmt(Q * 1000, 0)} kJ : 3600 s = ${u(P, 'kW')}`)}. Mehr steckt nicht im Öl. Das Versprechen ist <b>nicht möglich</b>.`,
    ];
  },
  loesungsbild: (p) => B.brenner({ stoff: `${u(p.V, 'l')} pro h`, Q1: `Öl: ${u(q69(p) / 3.6, 'kW')}`, Q2: u(((q69(p) / 3.6) * p.e) / 100, 'kW'), ver: `Verlust ${100 - p.e} %` }),
});

// ---------- wa70: Begründen ----------
const WARUM: { k: string; r: string; f: [string, string][]; g: string }[] = [
  { k: 'Im Kühlschrank wird es kalt, weil das Kältemittel im Verdampfer', r: 'beim Verdampfen Wärme aufnimmt', f: [['beim Verdampfen Wärme abgibt', 'Verdampfen braucht Wärme. Frei wird sie erst beim Kondensieren, hinten am Gerät.'], ['beim Erstarren Wärme aufnimmt', 'Das Kältemittel wird nicht fest. Und beim Erstarren wird Wärme frei.']], g: 'Die Verdampfungswärme kommt aus dem Innenraum.' },
  { k: 'Schwitzen kühlt die Haut, weil der Schweiss', r: 'beim Verdunsten Wärme mitnimmt', f: [['kälter als die Haut herauskommt', 'Er kommt mit Körperwärme heraus. Kühl wird es erst beim Verdunsten.'], ['die Haut vor warmer Luft schützt', 'Der Film ist dünn und isoliert kaum. Die Verdunstung kühlt.']], g: 'Pro kg Wasser sind das rund 2256 kJ.' },
  { k: 'Obstbauern besprühen Blüten in Frostnächten mit Wasser, weil es', r: 'beim Gefrieren Wärme abgibt', f: [['beim Gefrieren Wärme aufnimmt', 'Umgekehrt: Schmelzen braucht Wärme, Gefrieren gibt sie frei.'], ['auf der Blüte nie gefriert', 'Es gefriert. Genau dabei wird die Erstarrungswärme frei.']], g: 'Solange Wasser gefriert, bleibt die Blüte bei etwa 0 °C.' },
  { k: 'Eine Gasflasche mit Flüssiggas vereist bei starkem Verbrauch, weil', r: 'das Gas zum Verdampfen Wärme braucht', f: [['das Gas beim Verdampfen Wärme abgibt', 'Dann würde die Flasche warm. Verdampfen nimmt Wärme auf.'], ['die Flamme der Luft Wärme entzieht', 'Die Flamme gibt Wärme ab. Kalt wird die Flasche selbst.']], g: 'Die Wärme kommt aus der Flasche. Feuchte Luft gefriert daran.' },
  { k: 'Nach kurzem Lüften im Winter ist das Zimmer rasch wieder warm, weil', r: 'Wände und Möbel viel Wärme speichern', f: [['Luft viel mehr Wärme speichert als Wände', 'Die Luft im Zimmer wiegt wenig. Sie speichert nur wenig Wärme.'], ['kalte Luft von selbst warm wird', 'Die Wärme muss von irgendwo kommen: aus Wänden und Möbeln.']], g: 'Grosse Masse, also grosse Wärmekapazität C = c · m.' },
  { k: 'Am Meer sind die Sommer kühler und die Winter milder, weil Wasser', r: 'eine grosse Wärmekapazität hat', f: [['eine kleine Wärmekapazität hat', 'Dann würde es schnell warm und schnell kalt.'], ['eine kleine Schmelzwärme hat', 'Das Meer bleibt flüssig. Es zählt, wie viel Wärme es pro Grad speichert.']], g: 'Das Wasser nimmt im Sommer Wärme auf und gibt sie im Winter ab.' },
  { k: 'Ein gemauerter Ofen bleibt länger warm als ein gleich schwerer aus Stahl, weil', r: 'die Steine ein grösseres c haben', f: [['die Steine ein kleineres c haben', 'Mit kleinem c speichern sie weniger. Dann wären sie schneller kalt.'], ['die Steine eine grössere Masse haben', 'Beide Öfen sind gleich schwer. Der Unterschied liegt beim Stoffwert.']], g: 'Gleiche Masse, grösseres c: mehr gespeicherte Wärme.' },
];
interface P70 { w: number[]; o: number[][] }
const WA70 = task<P70>({
  id: 'wa70', karte: 'umwandlung', stufe: 2, familie: 'begruenden', title: 'Warum kühlt das? Warum bleibt das warm?', src: `${AP}112/23–26 und 115/1–6`,
  gen: () => ({ w: [...mischen([0, 1, 2, 3]).slice(0, 2), ...mischen([4, 5, 6]).slice(0, 2)], o: ord(3, 3, 3, 3) }),
  text: () => 'Vier Beobachtungen aus dem Alltag. Überlege zuerst: Ändert sich der Zustand (fest, flüssig, gasförmig), oder wird nur Wärme gespeichert? Wähle dann die richtige Begründung.',
  asks: (p) => p.w.map((i, n) => W(`${'abcd'[n]}) ${WARUM[i].k}`, p.o[n], WARUM[i].r, WARUM[i].f)),
  tipps: () => ['Schmelzen und Verdampfen brauchen Wärme. Sie kommt aus der Umgebung, dort wird es kälter.', 'Erstarren und Kondensieren geben die gleiche Wärme wieder frei.', 'Gespeicherte Wärme: Q = c · m · Δt. Viel Masse oder grosses c heisst viel Speicher.'],
  loesung: (p) => p.w.map((i, n) => `${'abcd'[n]}) ${WARUM[i].k} <b>${WARUM[i].r}</b>. ${WARUM[i].g}`),
});

// ---------- wa71: Wie viel Öl braucht das Härtebad? ----------
interface P71 { n: number[]; m: number[]; t: number; t1: number; tm: number; ver: number }
const TANKS = [300, 500, 800, 1000, 1500, 2000, 3000];
const mS = (p: P71) => p.n.reduce((s, n, i) => s + n * p.m[i], 0);
const mO = (p: P71, e = 1 - p.ver / 100) => (e * CW.stahl * mS(p) * (p.t - p.tm)) / (OEL.c * (p.tm - p.t1));
const lit = (p: P71) => mO(p) / OEL.rho;
const tank = (p: P71) => TANKS.find((x) => x >= lit(p))!;
const WA71 = task<P71>({
  id: 'wa71', karte: 'menge', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Wie gross muss das Härtebad sein?', src: `${AP}112/22; c Stahl: ${TB}125`,
  // Buch: 15 Werkstücke zu 2,3 kg = 34,5 kg. Hier ist die gleiche Masse auf drei Teile verteilt.
  gen: erst<P71>({ n: [6, 10, 5], m: [2.5, 1.2, 1.5], t: 795, t1: 18, tm: 28, ver: 8 }, () => {
    for (;;) {
      const p: P71 = { n: [pick([4, 6, 8]), pick([10, 12, 20]), pick([5, 15])], m: [pick([1.8, 2.4, 3.5]), pick([0.4, 0.6, 0.9]), pick([0.8, 1.1])], t: pick([800, 820, 840]), t1: pick([18, 20, 22]), tm: pick([30, 32, 35]), ver: pick([5, 6, 10]) };
      const r = lit(p) / tank(p);
      if (lit(p) > 200 && r < 0.96 && !TANKS.some((x) => Math.abs(lit(p) / x - 1) < 0.04)) return p; // Runden darf die Wahl nicht ändern
    }
  }),
  text: (p) => `Eine Ladung Teile aus unlegiertem Stahl wird mit ${C(p.t)} zusammen ins Ölbad getaucht:${tab(['Teil', 'Anzahl', 'Masse pro Stück'], ['Welle', 'Bolzen', 'Zahnrad'].map((x, i) => [x, String(p.n[i]), u(p.m[i], 'kg')]))}Das Öl hat ${C(p.t1)} und darf höchstens ${C(p.tm)} warm werden. ${p.ver} % der Wärme gehen verloren, der Rest geht ins Öl. Härteöl: Dichte 0,91 kg/dm³, ${eq(`c = 1,8 ${cE}`)}. Hol c für Stahl aus dem Tabellenbuch. a) Wie schwer ist die Ladung? b) Wie viele kg Öl braucht es mindestens? c) Wie viele Liter sind das? d) Es gibt Bäder mit einer Füllung von ${TANKS.slice(0, -1).join(', ')} und ${TANKS.at(-1)} l. Welches ist das kleinste, das reicht?`,
  asks: (p) => [{ k: 'a) Masse Stahl', unit: 'kg', v: mS(p) }, { k: 'b) Masse Öl', unit: 'kg', v: mO(p) }, { k: 'c) Volumen Öl', unit: 'l', v: lit(p) }, { k: 'd) Füllung', unit: 'l', v: tank(p), exakt: true, d: 0 }],
  fehler: (p) => {
    const e = 1 - p.ver / 100;
    return [
      { ask: 0, v: p.m.reduce((a, b) => a + b, 0), msg: 'Anzahl vergessen. Rechne in jeder Zeile Anzahl · Masse.' },
      { ask: 1, v: mO(p, 1), msg: `Der Verlust fehlt. Nur ${100 - p.ver} % der Wärme gehen ins Öl.` }, { ask: 1, v: mO(p, 1 / e), msg: 'Verlust falsch herum. Ins Öl geht weniger Wärme, also mal rechnen, nicht teilen.' },
      { ask: 1, v: (e * CW.stahl * mS(p) * (p.t - p.t1)) / (OEL.c * (p.tm - p.t1)), msg: `Der Stahl kühlt nur bis ${C(p.tm)} ab, nicht bis ${C(p.t1)}.` },
      { ask: 2, v: mO(p) * OEL.rho, msg: 'V = m : ρ. Öl ist leichter als Wasser, also gibt es mehr Liter als kg.' },
      { ask: 3, v: TANKS[TANKS.indexOf(tank(p)) - 1] ?? 0, msg: 'Zu klein. Das Öl würde zu warm. Hier immer aufrunden.' },
    ];
  },
  tipps: () => ['Vom Stahl weisst du alles. Fang dort an.', 'Wärme ins Öl = (1 − Verlust) · c · m · Δt vom Stahl. Der Stahl kühlt bis zur Endtemperatur des Bads ab.', 'Für das Öl umstellen: m = Q : (c · Δt). Dann V = m : ρ.'],
  loesung: (p) => {
    const e = 1 - p.ver / 100, Q = e * CW.stahl * mS(p) * (p.t - p.tm);
    return [
      `${eq(`${v('Q')} = η · c_S · m_S · Δt_S`)} und ${eq(`m_Ö = ${v('Q')} : (c_Ö · Δt_Ö)`)}`,
      `a) ${eq(`m_S = ${p.n.map((n, i) => `${n} · ${fmt(p.m[i])}`).join(' + ')} = <b>${u(mS(p), 'kg')}</b>`)}`,
      `b) Wärme ins Öl: ${eq(`${v('Q')} = ${fmt(e)} · 0,49 · ${fmt(mS(p))} kg · (${p.t} − ${p.tm}) K = ${v(u(Q, 'kJ', 0))}`)}. ${eq(`m_Ö = ${u(Q, 'kJ', 0)} : (1,8 · ${p.tm - p.t1} K) = <b>${u(mO(p), 'kg')}</b>`)}`,
      `c) ${eq(`V = m : ρ = ${u(mO(p), 'kg')} : 0,91 kg/dm³ = <b>${u(lit(p), 'l')}</b>`)}`,
      `d) Aufrunden auf die nächste Grösse: <b>${tank(p)} l</b>. In einem kleineren Bad würde das Öl wärmer als ${C(p.tm)}.`,
    ];
  },
});

// wa60 ohne sauber(): Dort liegt der wichtigste Fehlwert (ab 0 MJ gelesen) nahe an der Ablesetoleranz, die Werte sind aber fest.
export const MENGE: Task[] = [WA60, ...sauber([WA61, WA62, WA63, WA64, WA65, WA66, WA67, WA68, WA69, WA70, WA71])];
