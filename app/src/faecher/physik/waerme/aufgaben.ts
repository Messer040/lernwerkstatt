// Aufgaben zum Kapitel Wärme: Temperatur, Dehnung, Schwindung, Wärmemenge, Schmelzen und Verdampfen, Wärmestrom, Verbrennung.
// Formelzeichen wie Tabellenbuch Metall S. 51–52, Aufgabentypen nach Rechenbuch Metall S. 130–135. Eigene Zahlenwerte.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, RF, sauber, W } from '../../maschinen/hilfe';
import { WERKSTOFF, aenderung, alphaText, type Werkstoff } from '../../maschinen/pressverband/daten';
import * as B from './bilder';

const RB = 'nach Rechenbuch Metall, S. ', TB = 'nach Tabellenbuch Metall, S. ';
/** Zahl mit Einheit und geschütztem Leerzeichen, Minus als «−» */
const u = (x: number, e: string, d?: number) => `${fmt(x, d).replace('-', '−')} ${e}`;
const C = (x: number, d?: number) => u(x, '°C', d);

// ---------- Stoffwerte ----------
/** Rechenbuch S. 133, Tabelle 1: spezifische Wärmekapazität c in kJ/(kg · °C) */
export const CW = { stahl: 0.49, alu: 0.94, kupfer: 0.39, wasser: 4.18 } as const;
/** Rechenbuch S. 134, Tabelle 1: spezifische Schmelzwärme q in kJ/kg */
export const QS = { stahl: 205, guss: 125, alu: 356, cuzn: 167, kupfer: 213, eis: 332 } as const;
/** Rechenbuch S. 134, Tabelle 2: spezifische Verdampfungswärme r von Wasser in kJ/kg */
export const R_WASSER = 2256;
/** Rechenbuch S. 135 Nr. 3: Härteöl, Dichte in kg/dm³ und c in kJ/(kg · K) */
const OEL = { rho: 0.91, c: 1.8 };
/** Rechenbuch S. 135 Nr. 4: Polystyrol */
const C_PS = 1.3;
/** Rechenbuch S. 131, Beispiel: Benzin, α_V in 1/°C */
const A_BENZIN = 0.001;
/** Fachkunde Metall S. 98, Tabelle Schwindmasse in % */
const GUSS = [{ n: 'Gusseisen (EN-GJL)', S: 1 }, { n: 'Stahlguss', S: 2 }, { n: 'Al-Legierung', S: 1.2 }] as const;
/** Tabellenbuch S. 52: Wärmedurchgangskoeffizient k in W/(m² · °C) */
const K = [{ n: 'Stahlblech, lackiert', k: 5.5 }, { n: 'Stahlblech, rostfrei', k: 4.5 }, { n: 'Aluminiumblech', k: 12 }, { n: 'Aluminium, doppelwandig', k: 4.5 }, { n: 'Polyester', k: 3.5 }] as const;
/** Rechenbuch S. 134, Tabelle 3: spezifischer Heizwert H_i */
const HI = [{ n: 'Erdgas', H: 36, e: 'm³', g: 'V' }, { n: 'Holz', H: 16, e: 'kg', g: 'm' }, { n: 'Heizöl EL', H: 40, e: 'kg', g: 'm' }, { n: 'Diesel', H: 43, e: 'kg', g: 'm' }] as const;

const cE = 'kJ/(kg · °C)';
const AUS: Partial<Record<Werkstoff, string>> = { stahl: 'unlegiertem Stahl', guss: 'Gusseisen', alu: 'Aluminium', cuzn: 'einer CuZn-Legierung' };
const al = (w: Werkstoff) => `α_l = ${alphaText(WERKSTOFF[w].a)} 1/°C`;
/** relative Toleranz aus einer Abweichung in der Einheit der Antwort */
const tA = (abs: number, x: number) => abs / Math.abs(x);
/** Modelllänge (TB S. 51, RB S. 131) */
export const modelllaenge = (len: number, S: number) => (len * 100) / (100 - S);
/** Mischungstemperatur ohne Verlust aus Q_ab = Q_auf */
export const mischung = (c1: number, m1: number, t1: number, c2: number, m2: number, t2: number) => (c1 * m1 * t1 + c2 * m2 * t2) / (c1 * m1 + c2 * m2);

const ABSCHNITT = [
  { z: 'nur Eis', f: 0, t: 'Eis wird wärmer. Die Kurve steigt.' },
  { z: 'Eis und Wasser', f: 1, t: 'Eis schmilzt bei 0 °C. Die Wärme löst den festen Verband, die Temperatur bleibt gleich.' },
  { z: 'nur Wasser', f: 0, t: 'Wasser wird wärmer, von 0 °C bis 100 °C.' },
  { z: 'Wasser und Dampf', f: 2, t: 'Wasser verdampft bei 100 °C. Die Temperatur bleibt gleich.' },
  { z: 'nur Dampf', f: 0, t: 'Alles Wasser ist verdampft. Der Dampf wird wärmer.' },
];
const FORM = ['Q = c · m · Δt', 'Q = q · m', 'Q = r · m'];
const FWARUM = ['Diese Formel gilt, wenn sich die Temperatur ändert. Hier ist die Kurve waagrecht.', 'q ist die spezifische Schmelzwärme. Sie gilt nur für den Übergang fest – flüssig.', 'r ist die spezifische Verdampfungswärme. Sie gilt nur für den Übergang flüssig – gasförmig.'];

const LISTE: Task[] = [
  // ---------- Temperatur ----------
  task({
    id: 'wa1', karte: 'temperatur', stufe: 1, familie: 'rechnen', title: 'Celsius und Kelvin umrechnen', src: RB + '130 und 132',
    gen: buch({ a: 35, b: 508 }, () => ({ a: pick([250, -20, 15, -8, 80, -35]), b: pick([318, 173, 35, 18, 293, 600]) })),
    draw: () => B.skalen(),
    text: (p) => `Rechne um: a) ${C(p.a)} in Kelvin, b) ${u(p.b, 'K')} in Grad Celsius. Achte auf das Vorzeichen.`,
    asks: (p) => [{ k: 'a) T', unit: 'K', v: p.a + 273, tol: tA(0.2, p.a + 273) }, { k: 'b) t', unit: '°C', v: p.b - 273, neg: true, tol: tA(0.2, p.b - 273) }],
    fehler: (p) => [
      { ask: 0, v: 273 - p.a, msg: 'Das Vorzeichen ist vertauscht. Es gilt T = t + 273, auch bei Minusgraden.' },
      { ask: 1, v: p.b + 273, msg: 'Falsche Richtung. Von Kelvin nach Celsius ziehst du 273 ab.' },
    ],
    tipps: () => ['Die Kelvin-Skala beginnt beim absoluten Nullpunkt. Darum ist die Zahl in Kelvin immer grösser.', 'Von Celsius nach Kelvin: 273 dazuzählen. Zurück: 273 abziehen.', 'Im Bild: 0 °C liegt auf der Höhe von 273 K.'],
    loesung: (p) => [
      `Formel: ${eq('T = t + 273')} und umgestellt ${eq('t = T − 273')}`,
      `a) ${eq(`T = ${fmt(p.a).replace('-', '−')} + 273 = <b>${u(p.a + 273, 'K')}</b>`)}`,
      `b) ${eq(`t = ${p.b} − 273 = <b>${C(p.b - 273)}</b>`)}`,
      'Genau sind es 273,15. Das Rechenbuch rechnet mit 273, das Tabellenbuch mit 273,15. Beides gilt hier als richtig.',
    ],
  }),
  task({
    id: 'wa2', karte: 'temperatur', stufe: 1, familie: 'bild', title: 'Zwei Skalen vergleichen', src: 'Kreativ · Bild deuten',
    gen: () => ({ t: pick([60, -40, -135, 65, -235]), d: pick([20, 30, 50]), o: ord(3, 3) }),
    draw: (p) => B.skalen({ t: p.t, K: 'T = ?', C: C(p.t) }),
    text: (p) => `Die rote Linie zeigt dieselbe Temperatur auf beiden Skalen. Danach wird der Körper um ${C(p.d)} wärmer.`,
    asks: (p) => [
      { k: 'a) T an der roten Linie', unit: 'K', v: p.t + 273, tol: tA(0.2, p.t + 273) },
      W('b) Der Anstieg in Kelvin ist', p.o[0], u(p.d, 'K'), [[u(p.d + 273, 'K'), 'Die 273 gelten nur für eine Temperatur, nicht für einen Unterschied.'], [u(273 - p.d, 'K'), 'Bei einem Unterschied rechnet man gar nicht mit 273. Die Schritte auf beiden Skalen sind gleich gross.']]),
      W('c) Kälter als 0 K ist', p.o[1], 'nicht möglich', [['nur im Labor möglich', 'Auch im Labor nicht. 0 K ist die tiefste Temperatur, die es theoretisch gibt.'], ['bei Gasen möglich', 'Der absolute Nullpunkt gilt für alle Stoffe. Dort ruhen die Teilchen.']]),
    ],
    fehler: (p) => [{ ask: 0, v: 273 - p.t, msg: 'Prüfe das Vorzeichen: T = t + 273.' }],
    tipps: () => ['0 °C und 273 K liegen auf gleicher Höhe.', 'Schau die Abstände an: Von 0 °C bis 100 °C sind es auf der linken Skala auch 100 Schritte.', 'T = t + 273 gilt für die Temperatur. Für den Unterschied gilt: 1 °C = 1 K.'],
    loesung: (p) => [
      `Formel: ${eq('T = t + 273')}`, `a) ${eq(`T = ${fmt(p.t).replace('-', '−')} + 273 = <b>${u(p.t + 273, 'K')}</b>`)}`,
      `b) Ein Unterschied von ${C(p.d)} ist genau ${u(p.d, 'K')}. Die Teilung ist auf beiden Skalen gleich.`, 'c) 0 K = −273 °C ist der absolute Nullpunkt. Tiefer geht es nicht.',
    ],
    loesungsbild: (p) => B.skalen({ t: p.t, K: u(p.t + 273, 'K'), C: C(p.t) }),
  }),
  task({
    id: 'wa3', karte: 'temperatur', stufe: 2, familie: 'fehler', title: 'Temperaturdifferenz: Finde den Fehler', src: 'Kreativ · Fehler finden',
    gen: () => ({ t1: pick([10, 15, 20, 25]), t2: pick([85, 120, 180, 215]), w: pick([0, 1, 2]), o: ord(3) }),
    draw: (p) => B.stab({ t1: C(p.t1), t2: C(p.t2) }),
    text: (p) => `Ein Rohr wird von ${C(p.t1)} auf ${C(p.t2)} erwärmt. Jemand bestimmt die Temperaturänderung so:<br>${[
      eq(`Δt = ${p.t2} °C − ${p.t1} °C = ${p.t2 - p.t1} °C = ${p.t2 - p.t1 + 273} K`), eq(`Δt = t_2 = ${p.t2} °C = ${p.t2} K`), eq(`Δt = ${p.t2} °C + ${p.t1} °C = ${p.t2 + p.t1} °C = ${p.t2 + p.t1} K`),
    ][p.w]}`,
    asks: (p) => {
      const o = ['273 zum Unterschied gezählt', 'Endtemperatur statt Unterschied', 'addiert statt abgezogen'];
      const why = ['Es wurde keine 273 dazugezählt.', 'Es wurde nicht nur t_2 eingesetzt.', 'Es wurde nicht t_1 dazugezählt.'];
      const r = [p.w, ...[0, 1, 2].filter((i) => i !== p.w)];
      return [W('a) Was ist falsch?', p.o[0], o[r[0]], [[o[r[1]], why[r[1]]], [o[r[2]], why[r[2]]]]), { k: 'b) Richtiges Δt', unit: 'K', v: p.t2 - p.t1, tol: tA(0.2, p.t2 - p.t1) }];
    },
    fehler: (p) => [{ ask: 1, v: p.t2 - p.t1 + 273, msg: 'Ein Unterschied bekommt keine 273. 1 °C Unterschied ist 1 K Unterschied.' }, { ask: 1, v: p.t2, msg: 'Das ist die Endtemperatur. Gefragt ist der Unterschied zur Anfangstemperatur.' }],
    tipps: () => ['Δt heisst: Endtemperatur minus Anfangstemperatur.', 'Rechne zum Prüfen beide Temperaturen in Kelvin um und ziehe dann ab. Was fällt auf?', 'Die 273 fällt beim Abziehen weg.'],
    loesung: (p) => [
      `Formel: ${eq('Δt = t_2 − t_1')}`,
      ['a) Die 273 gehört nur zu einer Temperatur, nicht zu einem Unterschied.', 'a) t_2 ist die Endtemperatur. Das Rohr war aber vorher schon warm.', 'a) Man muss abziehen: Gefragt ist, um wie viel das Rohr wärmer wird.'][p.w],
      `b) ${eq(`Δt = ${C(p.t2)} − ${C(p.t1)} = ${C(p.t2 - p.t1)} = <b>${u(p.t2 - p.t1, 'K')}</b>`)}`,
      `Kontrolle in Kelvin: ${eq(`${p.t2 + 273} K − ${p.t1 + 273} K = ${p.t2 - p.t1} K`)}`,
    ],
  }),

  // ---------- Längen- und Volumenänderung ----------
  task({
    id: 'wa4', karte: 'dehnung', stufe: 1, familie: 'rechnen', title: 'Führungsschiene wird warm', src: TB + '51, und Rechenbuch S. 130–131',
    gen: () => ({ w: pick<Werkstoff>(['alu', 'guss', 'cuzn']), l: pick([1.8, 2.4, 3.2, 4]), t1: pick([15, 18, 20]), t2: pick([48, 55, 62, 70]) }),
    draw: (p) => B.stab({ l1: `l_1 = ${u(p.l, 'm')}`, t1: C(p.t1), t2: C(p.t2), dl: 'Δl = ?' }),
    text: (p) => `Eine Schiene aus ${AUS[p.w]} (${al(p.w)}) ist bei ${C(p.t1)} genau ${l(u(p.l, 'm'))} lang. In der Halle neben dem Ofen wird sie ${C(p.t2)} warm. Um wie viel wird sie länger und wie lang ist sie dann?`,
    asks: (p) => { const d = aenderung(WERKSTOFF[p.w].a, p.l * 1000, p.t2 - p.t1); return [{ k: 'a) Δl', unit: 'mm', v: d }, { k: 'b) l_2', unit: 'mm', v: p.l * 1000 + d, d: 1, tol: tA(0.12, p.l * 1000) }]; },
    fehler: (p) => {
      const a = WERKSTOFF[p.w].a, L = p.l * 1000;
      return [
        { ask: 0, v: aenderung(a, L, p.t2), msg: `Du hast die Endtemperatur eingesetzt. Δt ist nur der Unterschied: ${p.t2} − ${p.t1} = ${p.t2 - p.t1} °C.` },
        { ask: 0, v: aenderung(a, p.l, p.t2 - p.t1), msg: 'Das ist der Wert in Metern. Für mm setzt du die Länge in mm ein.' },
        { ask: 0, v: aenderung(a, L, p.t2 - p.t1 + 273), msg: 'Zu einem Temperaturunterschied kommt keine 273 dazu.' },
        { ask: 1, v: L - aenderung(a, L, p.t2 - p.t1), msg: 'Beim Erwärmen wird die Schiene länger, nicht kürzer.' },
      ];
    },
    tipps: () => ['Je länger, je wärmer und je grösser α_l, desto grösser die Dehnung.', 'Zuerst Δt = t_2 − t_1. Die Länge in mm einsetzen.', 'Δl = α_l · l_1 · Δt, dann l_2 = l_1 + Δl.'],
    loesung: (p) => {
      const L = p.l * 1000, dt = p.t2 - p.t1, d = aenderung(WERKSTOFF[p.w].a, L, dt);
      return [eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`), eq(`Δt = t_2 − t_1 = ${p.t2} °C − ${p.t1} °C = ${C(dt)}`), `a) ${eq(`${l('Δl')} = ${alphaText(WERKSTOFF[p.w].a)} 1/°C · ${L} mm · ${C(dt)} = ${l(`<b>${u(d, 'mm')}</b>`)}`)}`, `b) ${eq(`${l('l_2')} = ${l('l_1')} + ${l('Δl')} = ${L} mm + ${u(d, 'mm')} = ${l(`<b>${u(L + d, 'mm', 1)}</b>`)}`)}`];
    },
  }),
  task({
    id: 'wa5', karte: 'dehnung', stufe: 2, familie: 'waswaere', title: 'Was macht das Loch in der warmen Platte?', src: 'Kreativ · Was wäre wenn (Formel: Tabellenbuch S. 51)',
    gen: () => ({ w: pick<Werkstoff>(['stahl', 'alu', 'cuzn']), d: pick([40, 50, 80, 100]), t2: pick([80, 100, 120, 150]), o: ord(3) }),
    draw: (p) => B.loch({ d1: `d_1 = ${p.d} mm`, t1: '20 °C', t2: C(p.t2) }),
    text: (p) => `Eine Platte aus ${AUS[p.w]} (${al(p.w)}) hat bei 20 °C eine Bohrung mit ${l(`d_1 = ${u(p.d, 'mm')}`)}. Die ganze Platte wird gleichmässig auf ${C(p.t2)} erwärmt.`,
    asks: (p) => [
      W('a) Die Bohrung wird', p.o[0], 'grösser', [['kleiner', 'Denk dir das Loch als Scheibe aus demselben Metall. Diese Scheibe würde auch grösser.'], ['nicht verändert', 'Alle Längen der Platte wachsen, auch der Umfang der Bohrung.']]),
      { k: 'b) Δd', unit: 'µm', v: aenderung(WERKSTOFF[p.w].a, p.d, p.t2 - 20) * 1000 },
    ],
    fehler: (p) => [
      { ask: 1, v: aenderung(WERKSTOFF[p.w].a, p.d, p.t2) * 1000, msg: `Δt ist der Unterschied: ${p.t2} − 20 = ${p.t2 - 20} °C.` },
      { ask: 1, v: aenderung(WERKSTOFF[p.w].a, p.d, p.t2 - 20), msg: 'Das sind mm. 1 mm sind 1000 µm.' },
    ],
    tipps: () => ['Stell dir einen dünnen Ring vor. Was passiert mit ihm beim Erwärmen?', 'Für Durchmesser gilt dieselbe Formel wie für Längen.', 'Δd = α_l · d_1 · Δt in mm, dann mal 1000 für µm.'],
    loesung: (p) => {
      const d = aenderung(WERKSTOFF[p.w].a, p.d, p.t2 - 20);
      return [eq(`${l('Δd')} = α_l · ${l('d_1')} · Δt`), 'a) Die Bohrung wird <b>grösser</b>. Sie dehnt sich so, als wäre sie mit demselben Werkstoff gefüllt.', `b) ${eq(`${l('Δd')} = ${alphaText(WERKSTOFF[p.w].a)} 1/°C · ${p.d} mm · ${p.t2 - 20} °C = ${fmt(d, 4)} mm = ${l(`<b>${u(d * 1000, 'µm')}</b>`)}`)}`, 'So kann man ein Rad warm auf eine Welle schieben. Wie warm es sein muss, rechnest du im Kapitel «Pressverband und Nieten».'];
    },
    loesungsbild: (p) => B.loch({ d1: '', t1: '20 °C', t2: C(p.t2), warm: true }),
  }),
  task({
    id: 'wa6', karte: 'dehnung', stufe: 2, familie: 'rechnen', title: 'Dehnfuge zwischen zwei Schienen', src: RB + '132, Schiene mit Dehnfuge',
    gen: () => ({ L: pick([6, 8, 10, 12]), tE: pick([10, 15, 20]), tm: pick([45, 50, 55]), tk: pick([-10, -15, -20]) }),
    draw: (p) => B.fuge({ a: 'a = ?', l: `l_1 = ${u(p.L, 'm')}`, t: `eingebaut bei ${C(p.tE)}` }),
    text: (p) => `Schienen aus unlegiertem Stahl (${al('stahl')}) sind je ${l(u(p.L, 'm'))} lang und in der Mitte befestigt. Man verlegt sie bei ${C(p.tE)}. Im Sommer werden sie bis ${C(p.tm)} warm, im Winter ${C(p.tk)} kalt. a) Wie breit muss die Fuge beim Einbau mindestens sein, damit sie sich im Sommer nicht ganz schliesst? b) Wie breit ist diese Fuge im Winter?`,
    asks: (p) => { const a = WERKSTOFF.stahl.a, L = p.L * 1000; return [{ k: 'a) a beim Einbau', unit: 'mm', v: aenderung(a, L, p.tm - p.tE) }, { k: 'b) a im Winter', unit: 'mm', v: aenderung(a, L, p.tm - p.tk) }]; },
    fehler: (p) => {
      const a = WERKSTOFF.stahl.a, L = p.L * 1000;
      return [
        { ask: 0, v: aenderung(a, L, p.tm - p.tE) / 2, msg: 'Das ist nur die halbe Schiene links. Auch die rechte Schiene schiebt mit ihrer Hälfte in die Fuge.' },
        { ask: 0, v: 2 * aenderung(a, L, p.tm - p.tE), msg: 'Zu viel: Jede Schiene ist in der Mitte fest. In diese Fuge schiebt sich von jeder nur die Hälfte.' },
        { ask: 0, v: aenderung(a, L, p.tm), msg: `Δt ist der Unterschied: ${p.tm} − ${p.tE} = ${p.tm - p.tE} °C.` },
        { ask: 1, v: aenderung(a, L, p.tE - p.tk), msg: 'Das ist nur die Zunahme ab dem Einbau. Die Fuge war schon beim Einbau offen.' },
      ];
    },
    tipps: () => ['Jede Schiene dehnt sich von der Mitte aus nach beiden Seiten. In eine Fuge kommt von links und rechts je die Hälfte.', 'Zwei halbe Schienen dehnen sich zusammen wie eine ganze: Δl = α_l · l_1 · Δt.', 'Im Winter zählt der ganze Weg vom heissesten zum kältesten Tag.'],
    loesung: (p) => {
      const a = WERKSTOFF.stahl.a, L = p.L * 1000, d1 = p.tm - p.tE, d2 = p.tE - p.tk, x = aenderung(a, L, d1), y = aenderung(a, L, d2);
      return [eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`), 'In die Fuge schieben sich zwei halbe Schienen. Das ist so viel wie eine ganze Schiene.', `a) ${eq(`Δt = ${p.tm} °C − ${p.tE} °C = ${C(d1)}`)} ${eq(`${l('a')} = ${alphaText(a)} 1/°C · ${fmt(L)} mm · ${C(d1)} = ${l(`<b>${u(x, 'mm')}</b>`)}`)}`, `b) Abkühlung ab Einbau: ${eq(`Δt = ${p.tE} °C − (${fmt(p.tk).replace('-', '−')} °C) = ${C(d2)}`)} ${eq(`${l('Δl')} = ${u(y, 'mm')}`)}`, eq(`${l('a')} = ${u(x, 'mm')} + ${u(y, 'mm')} = ${l(`<b>${u(x + y, 'mm')}</b>`)}`), 'In der Praxis plant man etwas mehr ein.'];
    },
  }),
  task({
    id: 'wa7', karte: 'dehnung', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Tor: Bei welcher Temperatur schliesst es?', src: RB + '132, Toranlage',
    gen: buch({ L: 2000, x: 2 }, () => ({ L: pick([1500, 1800, 2000, 2500]), x: pick([1.5, 2, 2.5]) })),
    draw: (p) => B.tor({ a: 'a = 5', l: String(p.L) }),
    text: (p) => `Ein Tor aus unlegiertem Stahl (${al('stahl')}) hat zwei Flügel von je ${l(u(p.L, 'mm'))}. Sie sind aussen gelagert. Bei 20 °C ist der Spalt in der Mitte ${l('a = 5 mm')}. Das Schloss funktioniert nur, wenn der Spalt zwischen ${u(5 - p.x, 'mm')} und ${u(5 + p.x, 'mm')} liegt. In welchem Temperaturbereich lässt sich das Tor schliessen?`,
    asks: (p) => { const dt = p.x / (WERKSTOFF.stahl.a * 2 * p.L); return [{ k: 'a) erlaubtes Δt', unit: '°C', v: dt }, { k: 'b) höchste Temperatur', unit: '°C', v: 20 + dt }, { k: 'c) tiefste Temperatur', unit: '°C', v: 20 - dt, neg: true, d: 1, tol: tA(0.8, 20 - dt) }]; },
    fehler: (p) => {
      const dt = p.x / (WERKSTOFF.stahl.a * 2 * p.L);
      return [{ ask: 0, v: 2 * dt, msg: 'Du hast nur einen Flügel gerechnet. Beide Flügel dehnen sich in den Spalt.' }, { ask: 1, v: dt, msg: 'Das ist erst die Änderung. Sie zählt ab 20 °C.' }, { ask: 2, v: dt, msg: 'Das ist die Änderung Δt. Gesucht ist die Temperatur: 20 °C minus Δt.' }];
    },
    tipps: (p) => [`Der Spalt darf sich um ${u(p.x, 'mm')} ändern, nach beiden Seiten.`, `Beide Flügel zusammen dehnen sich. Rechne mit ${u(2 * p.L, 'mm')}.`, 'Formel umstellen: Δt = Δl : (α_l · l_1). Dann 20 °C plus und minus Δt.'],
    loesung: (p) => {
      const a = WERKSTOFF.stahl.a, dt = p.x / (a * 2 * p.L);
      return [eq(`Δt = ${l('Δl')} : (α_l · ${l('l_1')})`), `Erlaubte Änderung des Spalts: ${eq(`${l('Δl')} = ${u(p.x, 'mm')}`)}. Länge beider Flügel: ${eq(`${l('l_1')} = 2 · ${p.L} mm = ${u(2 * p.L, 'mm')}`)}`, `a) ${eq(`Δt = ${u(p.x, 'mm')} : (${alphaText(a)} 1/°C · ${2 * p.L} mm) = <b>${C(dt)}</b>`)}`, `b) Warm wird der Spalt kleiner: ${eq(`20 °C + ${C(dt)} = <b>${C(20 + dt)}</b>`)}`, `c) Kalt wird der Spalt grösser: ${eq(`20 °C − ${C(dt)} = <b>${C(20 - dt, 1)}</b>`)}`];
    },
  }),
  task({
    id: 'wa8', karte: 'dehnung', stufe: 2, familie: 'umgekehrt', title: 'Warme Welle messen: Was muss ich ablesen?', src: 'Kreativ · Werkstatt (Aufgabentyp: Rechenbuch S. 132)',
    gen: () => ({ w: pick<Werkstoff>(['alu', 'stahl', 'cuzn']), d: pick([50, 60, 80, 100]), t: pick([38, 42, 45, 50]), o: ord(3) }),
    draw: (p) => B.messen({ welle: `Welle ${C(p.t)}`, mess: '20 °C', d: 'Anzeige d_2 = ?' }),
    text: (p) => `Eine Welle aus ${AUS[p.w]} (${al(p.w)}) soll bei der Bezugstemperatur 20 °C genau ${l(u(p.d, 'mm'))} haben. Direkt nach dem Drehen ist sie ${C(p.t)} warm. Die Messschraube hat 20 °C. Welchen Durchmesser muss sie jetzt anzeigen? Drei Stellen nach dem Komma.`,
    asks: (p) => {
      const d2 = p.d + aenderung(WERKSTOFF[p.w].a, p.d, p.t - 20);
      return [{ k: 'a) d_2 bei ' + C(p.t), unit: 'mm', v: d2, d: 3, tol: tA(0.0011, d2) }, W(`b) Du drehst warm genau auf ${fmt(p.d)},000 mm. Nach dem Abkühlen ist die Welle`, p.o[0], 'zu klein', [['zu gross', 'Beim Abkühlen schrumpft die Welle. Sie wird kleiner als die Anzeige.'], ['genau richtig', 'Das gilt nur, wenn die Welle beim Messen 20 °C hat.']])];
    },
    fehler: (p) => {
      const a = WERKSTOFF[p.w].a;
      return [
        { ask: 0, v: p.d + aenderung(a, p.d, p.t), msg: `Δt zählt ab 20 °C: ${p.t} − 20 = ${p.t - 20} °C.` },
        { ask: 0, v: p.d - aenderung(a, p.d, p.t - 20), msg: 'Vorzeichen: Die warme Welle ist grösser als bei 20 °C.' },
        { ask: 0, v: p.d, msg: 'So viel hat sie erst bei 20 °C. Jetzt ist sie wärmer.' },
      ];
    },
    tipps: () => ['Masse auf Zeichnungen gelten bei 20 °C.', 'd_1 ist das Mass bei 20 °C. Rechne Δd = α_l · d_1 · Δt.', 'd_2 = d_1 + Δd.'],
    loesung: (p) => {
      const a = WERKSTOFF[p.w].a, dd = aenderung(a, p.d, p.t - 20);
      return [eq(`${l('d_2')} = ${l('d_1')} + α_l · ${l('d_1')} · Δt`), eq(`${l('Δd')} = ${alphaText(a)} 1/°C · ${p.d} mm · ${p.t - 20} °C = ${u(dd, 'mm', 4)}`), `a) ${eq(`${l('d_2')} = ${p.d} mm + ${u(dd, 'mm', 3)} = ${l(`<b>${u(p.d + dd, 'mm', 3)}</b>`)}`)}`, `b) Die Welle schrumpft um rund ${u(dd * 1000, 'µm', 0)} und ist dann <b>zu klein</b>. Bei engen Toleranzen: zuerst abkühlen lassen, dann messen.`];
    },
  }),
  task({
    id: 'wa9', karte: 'dehnung', stufe: 2, familie: 'rechnen', title: 'Benzin im Tank dehnt sich aus', src: RB + '131',
    gen: buch({ V: 100, t1: -10, t2: 40, T: 120 }, () => ({ V: pick([40, 50, 60, 80]), t1: pick([5, 10, 15]), t2: pick([35, 40, 45]), T: pick([90, 110, 150]) })),
    draw: (p) => B.tank({ v1: `V_1 = ${u(p.V, 'l')}, ${C(p.t1)}`, v2: `V_2 = ?, ${C(p.t2)}`, dv: 'ΔV = ?' }),
    text: (p) => `In einem Tank sind ${l(u(p.V, 'l'))} Benzin mit ${C(p.t1)}. In der Sonne wird es ${C(p.t2)} warm. α_V = 0,001 1/°C. Die Dehnung des Tanks zählt hier nicht. a) Um wie viel nimmt das Volumen zu? b) Wie gross ist es dann? c) Ein anderer Tank fasst ${u(p.T, 'l')}. Wie viel Benzin mit ${C(p.t1)} darf höchstens hinein, damit er bei ${C(p.t2)} nicht überläuft?`,
    asks: (p) => { const q = A_BENZIN * (p.t2 - p.t1); return [{ k: 'a) ΔV', unit: 'l', v: p.V * q }, { k: 'b) V_2', unit: 'l', v: p.V * (1 + q), tol: 0.003 }, { k: 'c) V_1 im anderen Tank', unit: 'l', v: p.T / (1 + q), tol: 0.004 }]; },
    fehler: (p) => {
      const q = A_BENZIN * (p.t2 - p.t1);
      return [{ ask: 0, v: A_BENZIN * p.V * p.t2, msg: `Du hast die Endtemperatur eingesetzt. Δt = ${C(p.t2 - p.t1)}.` }, { ask: 0, v: 3 * p.V * q, msg: 'α_V ist schon der Wert für das Volumen. Mal 3 braucht es nur, wenn du α_l von einem festen Stoff kennst.' }, { ask: 2, v: p.T * (1 + q), msg: 'Umgekehrt: Der Tank ist die Grenze für V_2. Einfüllen darfst du weniger.' }];
    },
    tipps: () => ['Die Formel sieht aus wie bei der Länge: Volumen statt Länge, α_V statt α_l.', 'ΔV = α_V · V_1 · Δt und V_2 = V_1 + ΔV.', 'Bei c) ist V_2 bekannt: V_1 = V_2 : (1 + α_V · Δt).'],
    loesung: (p) => {
      const dt = p.t2 - p.t1, q = A_BENZIN * dt;
      return [eq('ΔV = α_V · V_1 · Δt'), eq(`Δt = ${fmt(p.t2)} °C − (${fmt(p.t1).replace('-', '−')} °C) = ${C(dt)}`), `a) ${eq(`ΔV = 0,001 1/°C · ${p.V} l · ${C(dt)} = <b>${u(p.V * q, 'l')}</b>`)}`, `b) ${eq(`V_2 = V_1 + ΔV = ${p.V} l + ${u(p.V * q, 'l')} = <b>${u(p.V * (1 + q), 'l', 2)}</b>`)}`, `c) ${eq('V_1 = V_2 : (1 + α_V · Δt)')} ${eq(`V_1 = ${p.T} l : ${fmt(1 + q, 3)} = <b>${u(p.T / (1 + q), 'l', 1)}</b>`)}`, 'Darum füllt man Tanks und Kanister nie ganz voll.'];
    },
  }),
  task({
    id: 'wa10', karte: 'dehnung', stufe: 2, familie: 'rechnen', title: 'Würfel dehnt sich in drei Richtungen', src: TB + '51',
    gen: () => ({ w: pick<Werkstoff>(['alu', 'guss', 'cuzn', 'stahl']), a: pick([100, 150, 200]), t2: pick([80, 100, 120, 170]), o: ord(3) }),
    draw: (p) => B.wuerfel({ a: `${p.a} mm`, t1: '20 °C', t2: C(p.t2) }),
    text: (p) => `Ein Würfel aus ${AUS[p.w]} mit der Kante ${l(u(p.a, 'mm'))} wird von 20 °C auf ${C(p.t2)} erwärmt. ${al(p.w)}. Um wie viel cm³ wächst das Volumen?`,
    asks: (p) => [{ k: 'a) ΔV', unit: 'cm³', v: 3 * aenderung(WERKSTOFF[p.w].a, p.a ** 3 / 1000, p.t2 - 20) }, W('b) Masse und Dichte', p.o[0], 'Masse gleich, Dichte kleiner', [['Masse grösser, Dichte gleich', 'Es kommt kein Werkstoff dazu. Die Masse bleibt gleich.'], ['Masse gleich, Dichte grösser', 'Dichte ist Masse durch Volumen. Das Volumen wächst, also sinkt die Dichte.']])],
    fehler: (p) => { const V = p.a ** 3 / 1000, a = WERKSTOFF[p.w].a; return [{ ask: 0, v: aenderung(a, V, p.t2 - 20), msg: 'Du hast α_l eingesetzt. Für das Volumen fester Stoffe gilt α_V = 3 · α_l.' }, { ask: 0, v: 3 * aenderung(a, V, p.t2), msg: `Δt ist der Unterschied: ${p.t2} − 20 = ${p.t2 - 20} °C.` }]; },
    tipps: () => ['Der Würfel wächst in drei Richtungen: Länge, Breite, Höhe.', 'Bei festen Stoffen gilt α_V = 3 · α_l.', 'Rechne V_1 in cm³: Kante in cm hoch 3. Dann ΔV = α_V · V_1 · Δt.'],
    loesung: (p) => {
      const V = p.a ** 3 / 1000, a = WERKSTOFF[p.w].a, dt = p.t2 - 20;
      return [eq('ΔV = α_V · V_1 · Δt'), `${eq('α_V = 3 · α_l')} ${eq(`= 3 · ${alphaText(a)} 1/°C = ${fmt(3 * a, 7)} 1/°C`)}`, eq(`V_1 = (${p.a / 10} cm)³ = ${u(V, 'cm³')}`), `a) ${eq(`ΔV = ${fmt(3 * a, 7)} 1/°C · ${fmt(V)} cm³ · ${C(dt)} = <b>${u(3 * a * V * dt, 'cm³')}</b>`)}`, 'b) Die Masse bleibt gleich, das Volumen wächst. Darum wird die Dichte etwas kleiner.'];
    },
  }),

  // ---------- Schwindung ----------
  task({
    id: 'wa11', karte: 'schwindung', stufe: 1, familie: 'rechnen', title: 'Wie lang muss das Modell sein?', src: RB + '131, und Tabellenbuch S. 51',
    gen: buch({ L: 680, g: 2 }, () => ({ L: pick([640, 760, 850, 900, 1250]), g: pick([0, 1, 2]) })),
    draw: (p) => B.modell({ l1: 'l_1 = ?', l: `l = ${p.L} mm`, guss: 'Gussstück' }),
    text: (p) => `Ein Gussstück aus ${GUSS[p.g].n} soll nach dem Abkühlen ${l(`l = ${u(p.L, 'mm')}`)} lang sein. Das Schwindmass ist ${eq(`S = ${fmt(GUSS[p.g].S)} %`)}. Wie lang muss das Modell sein? Zwei Stellen nach dem Komma.`,
    asks: (p) => { const x = modelllaenge(p.L, GUSS[p.g].S); return [{ k: 'l_1', unit: 'mm', v: x, d: 2, tol: tA(0.03, x) }]; },
    fehler: (p) => [
      { ask: 0, v: p.L * (1 + GUSS[p.g].S / 100), msg: 'Knapp daneben: Du hast das Schwindmass vom Werkstück genommen. Das Modell ist 100 %. Teile durch (100 % − S).' },
      { ask: 0, v: p.L * (1 - GUSS[p.g].S / 100), msg: 'Das Modell muss grösser sein als das Gussstück, nicht kleiner.' },
    ],
    tipps: () => ['Das Gussstück schrumpft beim Abkühlen. Das Modell muss also grösser sein.', 'Das Modell ist immer 100 %. Das Werkstück hat dann 100 % minus S.', 'l_1 = l · 100 % : (100 % − S).'],
    loesung: (p) => {
      const S = GUSS[p.g].S, x = modelllaenge(p.L, S);
      return [`Formel ohne Zahlen: ${eq(`${l('l_1')} = ${l('l')} · 100 % : (100 % − S)`)}`, eq(`${l('l_1')} = ${p.L} mm · 100 % : (100 % − ${fmt(S)} %)`), eq(`${l('l_1')} = ${p.L} mm : ${fmt(1 - S / 100, 3)} = ${l(`<b>${u(x, 'mm', 2)}</b>`)}`), `Probe: ${fmt(S)} % von ${u(x, 'mm', 2)} sind ${u(x - p.L, 'mm', 2)}. Es bleiben ${u(p.L, 'mm')}.`];
    },
    loesungsbild: (p) => B.modell({ l1: `l_1 = ${u(modelllaenge(p.L, GUSS[p.g].S), 'mm', 2)}`, l: `l = ${p.L} mm` }),
  }),
  task({
    id: 'wa12', karte: 'schwindung', stufe: 2, familie: 'umgekehrt', title: 'Schwindmass aus einer Probe bestimmen', src: RB + '252, und Fachkunde Metall, S. 98',
    gen: () => ({ L: pick([250, 500, 750, 1000]), g: pick([0, 1, 2]), o: ord(3) }),
    draw: (p) => B.modell({ l1: `l_1 = ${p.L} mm`, l: `l = ${fmt(p.L * (1 - GUSS[p.g].S / 100), 1)} mm` }),
    text: (p) => `Ein Modell ist ${l(`l_1 = ${u(p.L, 'mm')}`)} lang. Das kalte Gussstück misst ${l(`l = ${u(p.L * (1 - GUSS[p.g].S / 100), 'mm', 1)}`)}. Wie gross ist das Schwindmass, und welcher Gusswerkstoff passt dazu?`,
    asks: (p) => {
      const W2 = [0, 1, 2].filter((i) => i !== p.g);
      return [{ k: 'a) S', unit: '%', v: GUSS[p.g].S, d: 1, tol: 0.004 }, W('b) Werkstoff', p.o[0], GUSS[p.g].n, W2.map((i) => [GUSS[i].n, `Für ${GUSS[i].n} ist das Schwindmass ${fmt(GUSS[i].S)} %.`] as [string, string]))];
    },
    fehler: (p) => { const S = GUSS[p.g].S / 100; return [{ ask: 0, v: (100 * S) / (1 - S), msg: 'Du hast durch die Werkstücklänge geteilt. Bezug ist immer die Modelllänge l_1.' }, { ask: 0, v: 100 * (1 - S), msg: 'So viel Prozent bleiben übrig. Gefragt ist, was fehlt.' }, { ask: 0, v: p.L * S, msg: 'Das sind mm. Teile noch durch l_1 und nimm mal 100 %.' }]; },
    tipps: () => ['Wie viele mm ist das Gussstück kürzer als das Modell?', 'Diese mm vergleichst du mit der Modelllänge. Sie ist 100 %.', 'S = (l_1 − l) : l_1 · 100 %. Tabelle: Gusseisen 1 %, Al-Legierung 1,2 %, Stahlguss 2 %.'],
    loesung: (p) => {
      const S = GUSS[p.g].S, x = p.L * (1 - S / 100);
      return [`Formel ohne Zahlen: ${eq(`S = (${l('l_1')} − ${l('l')}) : ${l('l_1')} · 100 %`)}`, `a) ${eq(`S = (${p.L} mm − ${u(x, 'mm', 1)}) : ${p.L} mm · 100 % = <b>${u(S, '%')}</b>`)}`, `b) ${u(S, '%')} passt zu <b>${GUSS[p.g].n}</b>.`];
    },
  }),
  task({
    id: 'wa13', karte: 'schwindung', stufe: 2, familie: 'rechnen', title: 'Modellmasse für eine Flanschbuchse', src: RB + '132, Schwungscheibe',
    gen: () => ({ D: pick([240, 280, 320, 360]), L: pick([120, 150, 180]), d: pick([50, 60, 70, 80]) }),
    draw: (p) => B.flansch({ D: `Ø${p.D}`, L: String(p.L), d: `Ø${p.d}`, titel: 'Gussstück, Masse in mm' }),
    text: (p) => `Das Bild zeigt das fertige Gussstück aus Gusseisen (${eq('S = 1 %')}). Rechne drei Masse in Modellmasse um: Flansch ${l(`Ø${p.D}`)}, Länge ${l(String(p.L))} und Bohrung ${l(`Ø${p.d}`)}. Ohne Bearbeitungszugabe, zwei Stellen nach dem Komma.`,
    asks: (p) => [['a) Flansch', p.D], ['b) Länge', p.L], ['c) Bohrung', p.d]].map(([k, x]) => ({ k: k as string, unit: 'mm', v: modelllaenge(x as number, 1), d: 2, tol: tA(0.021, x as number) })),
    fehler: (p) => [
      { ask: 0, v: p.D * 1.01, msg: 'Fast: Teile durch 0,99 statt mal 1,01. Das Modell ist 100 %.' },
      { ask: 0, v: p.D * 0.99, msg: 'Das Modell muss grösser sein als das Gussstück.' },
      { ask: 1, v: p.L * 0.99, msg: 'Das Modell muss grösser sein als das Gussstück.' },
      { ask: 2, v: p.d * 0.99, msg: 'Auch die Bohrung schwindet mit. Im Modell muss sie darum grösser sein.' },
    ],
    tipps: () => ['Beim Abkühlen wird das ganze Teil kleiner, auch die Bohrung.', 'Alle Längenmasse rechnest du gleich um.', 'l_1 = l · 100 % : (100 % − 1 %), also jedes Mass durch 0,99.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq(`${l('l_1')} = ${l('l')} · 100 % : (100 % − S)`)}`,
      `a) ${eq(`${p.D} mm : 0,99 = ${l(`<b>${u(modelllaenge(p.D, 1), 'mm', 2)}</b>`)}`)}`, `b) ${eq(`${p.L} mm : 0,99 = ${l(`<b>${u(modelllaenge(p.L, 1), 'mm', 2)}</b>`)}`)}`, `c) ${eq(`${p.d} mm : 0,99 = ${l(`<b>${u(modelllaenge(p.d, 1), 'mm', 2)}</b>`)}`)}`,
      'Die Bohrung verhält sich wie beim Abkühlen einer Platte mit Loch: Sie wird mit dem Teil kleiner. Flächen, die man später bearbeitet, bekommen zusätzlich eine Bearbeitungszugabe.',
    ],
  }),
  task({
    id: 'wa14', karte: 'schwindung', stufe: 3, familie: 'fehler', title: 'Modellbauer rechnet plus 2 %', src: 'Kreativ · Fehler finden',
    gen: () => ({ L: pick([1500, 2000, 2500, 3000]), o: ord(3) }),
    draw: (p) => B.modell({ l1: `${fmt(p.L * 1.02)} mm gebaut`, l: 'l = ?', guss: 'Stahlguss' }),
    text: (p) => `Ein Träger aus Stahlguss (${eq('S = 2 %')}) soll ${l(u(p.L, 'mm'))} lang werden. Der Modellbauer zählt einfach 2 % dazu: ${eq(`${p.L} mm · 1,02 = ${u(p.L * 1.02, 'mm')}`)}. Das Gussstück wird trotzdem zu kurz.`,
    asks: (p) => [
      W('a) Der Denkfehler', p.o[0], '2 % gehören zum Modellmass', [['2 % sind für Stahlguss zu wenig', '2 % ist das übliche Schwindmass für Stahlguss.'], ['2 % muss man hier abziehen', 'Das Modell muss grösser sein. Abziehen wäre noch falscher.']]),
      { k: 'b) Richtiges l_1', unit: 'mm', v: modelllaenge(p.L, 2), d: 1, tol: tA(0.12, p.L) },
      { k: 'c) Gussstück zu kurz um', unit: 'mm', v: p.L * 0.0004, tol: 0.03 },
    ],
    fehler: (p) => [{ ask: 1, v: p.L * 1.02, msg: 'Genau das hat der Modellbauer gerechnet. Das Modell ist 100 %, das Werkstück 98 %.' }, { ask: 2, v: p.L * 0.02, msg: 'Das ist die ganze Schwindung. Gefragt ist nur, was am Ende fehlt.' }],
    tipps: (p) => ['Frage dich: 2 % von was? Was ist hier 100 %?', 'Für b) gilt: Werkstück = 98 % vom Modell.', `Für c) lässt du das falsche Modell schwinden: ${fmt(p.L * 1.02)} mm · 0,98.`],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq(`${l('l_1')} = ${l('l')} · 100 % : (100 % − S)`)}`, 'a) Das Schwindmass bezieht sich auf die <b>Modelllänge</b>. Sie ist 100 %. Das Werkstück hat noch 98 %.',
      `b) ${eq(`${l('l_1')} = ${p.L} mm : 0,98 = ${l(`<b>${u(modelllaenge(p.L, 2), 'mm', 1)}</b>`)}`)}`,
      `c) Das falsche Modell schwindet auf ${eq(`${fmt(p.L * 1.02)} mm · 0,98 = ${u(p.L * 1.02 * 0.98, 'mm', 1)}`)}. Es fehlen ${eq(`${p.L} mm − ${u(p.L * 1.02 * 0.98, 'mm', 1)} = ${l(`<b>${u(p.L * 0.0004, 'mm', 2)}</b>`)}`)}.`,
      'Bei kleinen Teilen merkt man den Fehler kaum, bei langen schon.',
    ],
  }),

  // ---------- Wärmemenge ----------
  task({
    id: 'wa15', karte: 'menge', stufe: 1, familie: 'rechnen', title: 'Werkstücke erwärmen', src: RB + '133',
    gen: buch<{ w: 'stahl' | 'alu' | 'kupfer'; m: number; t1: number; t2: number }>({ w: 'stahl', m: 15, t1: 20, t2: 250 }, () => ({ w: pick(['stahl', 'alu', 'kupfer'] as const), m: pick([4, 6, 8, 12, 25]), t1: pick([15, 18, 20]), t2: pick([150, 180, 220, 300]) })),
    draw: (p) => B.ofen({ teil: `${u(p.m, 'kg')} ${{ stahl: 'Stahl', alu: 'Aluminium', kupfer: 'Kupfer' }[p.w]}`, t1: C(p.t1), t2: C(p.t2) }),
    text: (p) => `${u(p.m, 'kg')} ${{ stahl: 'unlegierter Stahl', alu: 'Aluminium', kupfer: 'Kupfer' }[p.w]} werden im Ofen von ${C(p.t1)} auf ${C(p.t2)} erwärmt. ${eq(`c = ${fmt(CW[p.w])} ${cE}`)}. Welche Wärmemenge braucht es ohne Verluste?`,
    asks: (p) => [{ k: 'Q', unit: 'kJ', v: CW[p.w] * p.m * (p.t2 - p.t1), d: 1 }],
    fehler: (p) => [
      { ask: 0, v: CW[p.w] * p.m * p.t2, msg: `Du hast die Endtemperatur eingesetzt. Δt = ${p.t2} − ${p.t1} = ${p.t2 - p.t1} °C.` },
      { ask: 0, v: 1000 * CW[p.w] * p.m * (p.t2 - p.t1), msg: 'Das sind J. Mit c in kJ/(kg · °C) kommen direkt kJ heraus.' },
      { ask: 0, v: CW[p.w] * (p.t2 - p.t1), msg: 'Das gilt für 1 kg. Die Masse fehlt noch.' },
    ],
    tipps: () => ['Mehr Masse, mehr Temperaturunterschied, grösseres c: mehr Wärme.', 'Zuerst Δt = t_2 − t_1 rechnen.', 'Q = c · m · Δt. Mit c in kJ/(kg · °C) und m in kg kommt kJ heraus.'],
    loesung: (p) => [eq(`${v('Q')} = c · m · Δt`), eq(`Δt = ${p.t2} °C − ${p.t1} °C = ${C(p.t2 - p.t1)}`), eq(`${v('Q')} = ${fmt(CW[p.w])} ${cE} · ${p.m} kg · ${C(p.t2 - p.t1)} = ${v(`<b>${u(CW[p.w] * p.m * (p.t2 - p.t1), 'kJ', 1)}</b>`)}`), 'Beim Abkühlen gibt das Werkstück genau diese Wärme wieder ab.'],
  }),
  task({
    id: 'wa16', karte: 'menge', stufe: 2, familie: 'rechnen', title: 'Boiler: Energie und Zeit', src: RB + '135, Wasser',
    gen: buch({ V: 60, t1: 12, t2: 95, P: 3 }, () => ({ V: pick([50, 80, 120, 200]), t1: pick([10, 12, 15]), t2: pick([55, 60, 65]), P: pick([2, 3, 4, 6]) })),
    draw: (p) => B.kessel({ wasser: `${u(p.V, 'l')} Wasser`, t1: C(p.t1), t2: C(p.t2), heiz: `Heizstab P = ${p.P} kW`, art: 'strom' }),
    text: (p) => `${u(p.V, 'l')} Wasser (1 l = 1 kg, ${eq(`c = 4,18 ${cE}`)}) sollen von ${C(p.t1)} auf ${C(p.t2)} erwärmt werden. Der Heizstab hat ${v(`P = ${u(p.P, 'kW')}`)}. Verluste zählen nicht. Wie gross ist die Wärmemenge in kJ und in kWh? Wie lange dauert es?`,
    asks: (p) => { const Q = 4.18 * p.V * (p.t2 - p.t1); return [{ k: 'a) Q', unit: 'kJ', v: Q }, { k: 'b) Q', unit: 'kWh', v: Q / 3600 }, { k: 'c) Zeit', unit: 'min', v: Q / p.P / 60 }]; },
    fehler: (p) => {
      const Q = 4.18 * p.V * (p.t2 - p.t1);
      return [{ ask: 0, v: 4.18 * p.V * p.t2, msg: `Δt ist der Unterschied: ${p.t2} − ${p.t1} = ${p.t2 - p.t1} °C.` }, { ask: 1, v: Q / 1000, msg: 'Das sind MJ. 1 kWh sind 3600 kJ.' }, { ask: 1, v: Q * 3600, msg: 'Falsche Richtung: Teile durch 3600.' }, { ask: 2, v: Q / p.P, msg: 'Das sind Sekunden. Teile noch durch 60.' }, { ask: 2, v: Q / p.P / 3600, msg: 'Das sind Stunden. Nimm mal 60 für Minuten.' }];
    },
    tipps: () => ['1 Liter Wasser wiegt 1 kg.', '1 kWh = 3600 kJ. 1 kW = 1 kJ pro Sekunde.', 'Zeit = Wärmemenge : Leistung. Mit kJ und kW kommen Sekunden heraus.'],
    loesung: (p) => { const dt = p.t2 - p.t1, Q = 4.18 * p.V * dt; return [eq(`${v('Q')} = c · m · Δt`), `a) ${eq(`${v('Q')} = 4,18 ${cE} · ${p.V} kg · ${C(dt)} = ${v(`<b>${u(Q, 'kJ', 0)}</b>`)}`)}`, `b) 1 kWh = 3600 kJ: ${eq(`${v('Q')} = ${fmt(Q, 0)} : 3600 = ${v(`<b>${u(Q / 3600, 'kWh')}</b>`)}`)}`, `c) Zeit = ${eq(`${v('Q')} : ${v('P')} = ${u(Q, 'kJ', 0)} : ${p.P} kJ/s = ${u(Q / p.P, 's', 0)} = <b>${u(Q / p.P / 60, 'min')}</b>`)}`]; },
  }),
  task({
    id: 'wa17', karte: 'menge', stufe: 1, familie: 'waswaere', title: 'Gleiche Wärme, welcher Stoff wird wärmer?', src: 'Kreativ · Was wäre wenn (Werte: Rechenbuch S. 133)',
    gen: () => ({ Q: pick([10, 20, 30, 50]), viel: pick([true, false]), o: ord(4), w: pick(['stahl', 'alu', 'kupfer', 'wasser'] as const) }),
    draw: (p) => B.bloecke({ namen: ['Stahl', 'Wasser', 'Kupfer', 'Aluminium'], Q: `Q = ${p.Q} kJ` }),
    text: (p) => `Je 1 kg Stahl (c = 0,49), Wasser (c = 4,18), Kupfer (c = 0,39) und Aluminium (c = 0,94) bekommen die gleiche Wärmemenge ${v(`Q = ${u(p.Q, 'kJ')}`)}. c in ${cE}. Alle beginnen bei 20 °C.`,
    asks: (p) => {
      const N = { stahl: 'Stahl', alu: 'Aluminium', kupfer: 'Kupfer', wasser: 'Wasser' } as const;
      const r = p.viel ? 'kupfer' : 'wasser', f = (['stahl', 'alu', 'kupfer', 'wasser'] as const).filter((x) => x !== r);
      return [W(`a) Am ${p.viel ? 'meisten' : 'wenigsten'} steigt die Temperatur bei`, p.o[0], N[r], f.map((x) => [N[x], `${N[x]}: Δt = ${p.Q} : ${fmt(CW[x])} = ${C(p.Q / CW[x])}. Ein anderer Stoff liegt ${p.viel ? 'höher' : 'tiefer'}.`] as [string, string])), { k: `b) Δt bei ${N[p.w]}`, unit: '°C', v: p.Q / CW[p.w] }];
    },
    fehler: (p) => [{ ask: 1, v: p.Q * CW[p.w], msg: 'Umgekehrt: Δt = Q : (c · m). Grosses c heisst kleiner Anstieg.' }, { ask: 1, v: p.Q / CW[p.w] + 20, msg: 'Das ist die Endtemperatur. Gefragt ist nur der Anstieg Δt.' }],
    tipps: () => ['c sagt, wie viel Wärme 1 kg für 1 °C braucht.', 'Wer viel Wärme pro Grad braucht, wird langsam warm.', 'Umgestellt: Δt = Q : (c · m).'],
    loesung: (p) => [eq(`Δt = ${v('Q')} : (c · m)`), `a) ${p.viel ? 'Kupfer hat das kleinste c. Darum steigt seine Temperatur am meisten.' : 'Wasser hat das grösste c. Darum steigt seine Temperatur am wenigsten.'}`, `Stahl ${C(p.Q / 0.49)}, Wasser ${C(p.Q / 4.18)}, Kupfer ${C(p.Q / 0.39)}, Aluminium ${C(p.Q / 0.94)}`, `b) ${eq(`Δt = ${p.Q} kJ : (${fmt(CW[p.w])} ${cE} · 1 kg) = <b>${C(p.Q / CW[p.w])}</b>`)}`, 'Darum kühlt man mit Wasser: Es nimmt viel Wärme auf und wird dabei wenig wärmer.'],
  }),
  task({
    id: 'wa18', karte: 'menge', stufe: 2, familie: 'rechnen', title: 'Kaltes und heisses Wasser mischen', src: 'Kreativ · Mischungstemperatur (Formel: Rechenbuch S. 133)',
    gen: () => ({ m1: pick([30, 40, 50]), m2: pick([10, 15, 20]), t1: pick([12, 15, 18]), t2: pick([60, 70, 80]) }),
    draw: (p) => B.misch({ a: [`m_1 = ${p.m1} kg`, `t_1 = ${p.t1} °C`], b: [`m_2 = ${p.m2} kg`, `t_2 = ${p.t2} °C`], m: 't_M = ?' }),
    text: (p) => `Für ein Reinigungsbad mischst du ${u(p.m1, 'kg')} Wasser von ${C(p.t1)} mit ${u(p.m2, 'kg')} Wasser von ${C(p.t2)}. Es geht keine Wärme verloren. ${eq(`c = 4,18 ${cE}`)}. a) Welche Temperatur hat die Mischung? b) Welche Wärmemenge gibt das heisse Wasser ab?`,
    asks: (p) => { const t = mischung(1, p.m1, p.t1, 1, p.m2, p.t2); return [{ k: 'a) t_M', unit: '°C', v: t, d: 1 }, { k: 'b) Q', unit: 'kJ', v: 4.18 * p.m2 * (p.t2 - t) }]; },
    fehler: (p) => {
      const t = mischung(1, p.m1, p.t1, 1, p.m2, p.t2);
      return [{ ask: 0, v: (p.t1 + p.t2) / 2, msg: 'Das ist der einfache Durchschnitt. Er gilt nur bei gleichen Massen. Es ist mehr kaltes Wasser da.' }, { ask: 0, v: mischung(1, p.m2, p.t1, 1, p.m1, p.t2), msg: 'Die Massen sind vertauscht.' }, { ask: 1, v: 4.18 * p.m2 * p.t2, msg: 'Das Wasser kühlt nicht auf 0 °C ab, nur bis zur Mischungstemperatur.' }, { ask: 1, v: 4.18 * p.m2 * t, msg: 'Setze den Unterschied t_2 − t_M ein, nicht t_M.' }];
    },
    tipps: () => ['Was das heisse Wasser abgibt, nimmt das kalte auf: Q_ab = Q_auf.', 'c ist auf beiden Seiten gleich. Es fällt weg.', 't_M = (m_1 · t_1 + m_2 · t_2) : (m_1 + m_2).'],
    loesung: (p) => {
      const t = mischung(1, p.m1, p.t1, 1, p.m2, p.t2), Q = 4.18 * p.m2 * (p.t2 - t);
      return [`Abgegebene Wärme = aufgenommene Wärme: ${eq('c · m_2 · (t_2 − t_M) = c · m_1 · (t_M − t_1)')}`, eq('t_M = (m_1 · t_1 + m_2 · t_2) : (m_1 + m_2)'), `a) ${eq(`t_M = (${p.m1} · ${p.t1} + ${p.m2} · ${p.t2}) : (${p.m1} + ${p.m2}) = <b>${C(t, 1)}</b>`)}`, `b) ${eq(`${v('Q')} = c · m_2 · (t_2 − t_M) = 4,18 · ${p.m2} · (${p.t2} − ${fmt(t, 2)}) = ${v(`<b>${u(Q, 'kJ', 0)}</b>`)}`)}`, `Probe: Das kalte Wasser nimmt ${eq(`4,18 · ${p.m1} · (${fmt(t, 2)} − ${p.t1}) = ${u(4.18 * p.m1 * (t - p.t1), 'kJ', 0)}`)} auf. Das passt.`];
    },
  }),
  task({
    id: 'wa19', karte: 'menge', stufe: 3, familie: 'rechnen', knobel: true, title: 'Bolzen abschrecken im Ölbad', src: RB + '135, Härten',
    gen: buch({ V: 800, m: 18, t1: 20, t2: 780, o: ord(3) }, () => ({ V: pick([80, 120, 150, 200]), m: pick([6, 10, 12, 15]), t1: pick([20, 25, 30]), t2: pick([780, 800, 820]), o: ord(3) })),
    draw: (p) => B.oelbad({ oel: `${p.V} l Öl`, t1: `t_1 = ${p.t1} °C`, teil: `${p.m} kg Stahl`, t2: `t_2 = ${p.t2} °C` }),
    text: (p) => `In einem Behälter sind ${u(p.V, 'l')} Öl mit ${C(p.t1)}. Darin werden Stahlbolzen mit ${u(p.m, 'kg')} und ${C(p.t2)} abgeschreckt. Öl: Dichte 0,91 kg/dm³, ${eq(`c = 1,8 ${cE}`)}. Stahl: ${eq(`c = 0,49 ${cE}`)}. Es geht keine Wärme nach aussen. Wie warm wird das Öl höchstens?`,
    asks: (p) => {
      const mo = p.V * OEL.rho;
      return [{ k: 'a) Masse des Öls', unit: 'kg', v: mo }, { k: 'b) Temperatur t_M', unit: '°C', v: mischung(OEL.c, mo, p.t1, CW.stahl, p.m, p.t2), d: 1 }, W('c) Mit nur halb so viel Öl steigt die Öltemperatur', p.o[0], 'fast doppelt so viel', [['nur halb so viel', 'Weniger Öl muss dieselbe Wärme aufnehmen. Es wird also wärmer.'], ['gleich viel', 'Die Wärme bleibt gleich, aber sie verteilt sich auf weniger Öl.']])];
    },
    fehler: (p) => {
      const mo = p.V * OEL.rho, t = mischung(OEL.c, mo, p.t1, CW.stahl, p.m, p.t2);
      return [{ ask: 0, v: p.V / OEL.rho, msg: 'Masse = Dichte mal Volumen. 1 l ist 1 dm³.' }, { ask: 1, v: mischung(1, mo, p.t1, 1, p.m, p.t2), msg: 'Du hast nur die Massen genommen. Stahl und Öl haben ein anderes c.' }, { ask: 1, v: t - p.t1, msg: `Das ist nur der Anstieg. Das Öl hatte schon ${C(p.t1)}.` }, { ask: 1, v: (p.t1 + p.t2) / 2, msg: 'Der einfache Durchschnitt gilt nur bei gleichen Massen und gleichem c.' }];
    },
    tipps: () => ['Am Schluss haben Öl und Bolzen dieselbe Temperatur t_M.', 'Wärme vom Stahl = Wärme ins Öl. Index 1 ist das Öl, Index 2 der Stahl.', 't_M = (c_1 · m_1 · t_1 + c_2 · m_2 · t_2) : (c_1 · m_1 + c_2 · m_2).'],
    loesung: (p) => {
      const mo = p.V * OEL.rho, k1 = OEL.c * mo, k2 = CW.stahl * p.m, t = mischung(OEL.c, mo, p.t1, CW.stahl, p.m, p.t2);
      return [eq('t_M = (c_1 · m_1 · t_1 + c_2 · m_2 · t_2) : (c_1 · m_1 + c_2 · m_2)'), `a) 1 l = 1 dm³: ${eq(`m_1 = 0,91 kg/dm³ · ${p.V} dm³ = <b>${u(mo, 'kg', 1)}</b>`)}`, `Öl: ${eq(`c_1 · m_1 = 1,8 · ${fmt(mo, 1)} = ${u(k1, 'kJ/°C', 1)}`)}. Stahl: ${eq(`c_2 · m_2 = 0,49 · ${p.m} = ${u(k2, 'kJ/°C', 2)}`)}`, `b) ${eq(`t_M = (${fmt(k1, 1)} · ${p.t1} + ${fmt(k2, 2)} · ${p.t2}) : (${fmt(k1, 1)} + ${fmt(k2, 2)}) = <b>${C(t, 1)}</b>`)}`, `c) Das Öl steigt jetzt um ${C(t - p.t1, 1)}. Mit halb so viel Öl wäre es fast das Doppelte. Darum braucht ein Härtebad viel Öl.`];
    },
    loesungsbild: (p) => B.oelbad({ oel: `${p.V} l Öl`, t1: `t_1 = ${p.t1} °C`, teil: `${p.m} kg Stahl`, t2: `t_2 = ${p.t2} °C`, m: `t_M = ${C(mischung(OEL.c, p.V * OEL.rho, p.t1, CW.stahl, p.m, p.t2), 1)}` }),
  }),
  task({
    id: 'wa20', karte: 'menge', stufe: 3, familie: 'kette', knobel: true, title: 'Spritzgiesswerkzeug kühlen', src: RB + '135, Spritzgiesswerkzeug',
    gen: buch({ n: 200, g: 60, t1: 210, t2: 70, e: 20, a: 25 }, () => ({ n: pick([120, 150, 240, 300]), g: pick([40, 50, 80, 120]), t1: pick([200, 210, 220]), t2: pick([50, 60, 70]), e: pick([15, 18, 20]), a: pick([24, 26, 28]) })),
    draw: (p) => B.spritz({ ein: `ein ${C(p.e)}`, aus: `aus ${C(p.a)}`, teil: `Haube aus Polystyrol, ${p.g} g` }),
    text: (p) => `Ein Werkzeug stellt pro Stunde ${p.n} Hauben aus Polystyrol her. Eine Haube wiegt ${u(p.g, 'g')}. Die Schmelze hat ${C(p.t1)} und kühlt in der Form auf ${C(p.t2)} ab (${eq(`c = 1,3 ${cE}`)}). Das Kühlwasser (c = 4,18, 1 l = 1 kg) fliesst mit ${C(p.e)} hinein und mit ${C(p.a)} heraus. Es nimmt die ganze Wärme auf.`,
    asks: (p) => { const Q = ((p.n * p.g) / 1000) * C_PS * (p.t1 - p.t2); return [{ k: 'a) Wärmemenge pro Stunde', unit: 'kJ/h', v: Q }, { k: 'b) Wasser', unit: 'l/min', v: Q / (4.18 * (p.a - p.e)) / 60 }]; },
    fehler: (p) => {
      const Q = ((p.n * p.g) / 1000) * C_PS * (p.t1 - p.t2);
      return [{ ask: 0, v: Q * 1000, msg: 'Die Masse muss in kg stehen: 1000 g = 1 kg.' }, { ask: 0, v: Q / p.n, msg: 'Das ist die Wärme von nur einer Haube.' }, { ask: 1, v: Q / (4.18 * (p.a - p.e)), msg: 'Das sind Liter pro Stunde. Teile noch durch 60.' }, { ask: 1, v: Q / (4.18 * p.a) / 60, msg: `Das Wasser wird nur um ${C(p.a - p.e)} wärmer. Setze den Unterschied ein.` }];
    },
    tipps: () => ['Zuerst die Masse Kunststoff pro Stunde in kg.', 'Wärme vom Kunststoff = Wärme ins Wasser. Für beide gilt Q = c · m · Δt.', 'Wassermasse pro Stunde: m = Q : (c · Δt). Dann durch 60 für eine Minute.'],
    loesung: (p) => {
      const m = (p.n * p.g) / 1000, Q = m * C_PS * (p.t1 - p.t2), w = Q / (4.18 * (p.a - p.e));
      return [eq(`${v('Q')} = c · m · Δt`), eq(`m = ${p.n} · ${fmt(p.g / 1000, 3)} kg = ${u(m, 'kg')}`) + ' Kunststoff pro Stunde', `a) ${eq(`${v('Q')} = 1,3 ${cE} · ${u(m, 'kg')} · ${C(p.t1 - p.t2)} = ${v(`<b>${u(Q, 'kJ', 0)}</b>`)}`)} pro Stunde`, `b) ${eq(`m = ${v('Q')} : (c · Δt) = ${fmt(Q, 0)} : (4,18 · ${p.a - p.e}) = ${u(w, 'kg', 1)}`)} Wasser pro Stunde, also ${u(w, 'l/h', 1)}`, eq(`${fmt(w, 1)} l : 60 min = <b>${u(w / 60, 'l/min')}</b>`)];
    },
  }),

  // ---------- Schmelzen und Verdampfen ----------
  task({
    id: 'wa21', karte: 'umwandlung', stufe: 1, familie: 'bild', title: 'Diagramm: Vom Eis zum Dampf', src: RB + '133–134',
    gen: () => ({ n: pick([0, 1, 2, 3, 4]), o: ord(3, 3), r: pick([true, false]) }),
    draw: (p) => B.kurve({ nr: true, marke: p.n + 1 }),
    text: (p) => `Eis wird immer weiter erwärmt, bis nur noch Dampf da ist. Das Diagramm zeigt die Temperatur über der zugeführten Wärmemenge. Es geht um den markierten Abschnitt ${p.n + 1}.`,
    asks: (p) => {
      const a = ABSCHNITT[p.n], nah = [[1, 2], [0, 2], [1, 3], [2, 4], [3, 2]][p.n], ff = [0, 1, 2].filter((i) => i !== a.f);
      return [
        W('a) In diesem Abschnitt gibt es', p.o[0], a.z, nah.map((i) => [ABSCHNITT[i].z, `Das ist Abschnitt ${i + 1}.`] as [string, string])),
        W('b) Formel für die Wärmemenge', p.o[1], FORM[a.f], ff.map((i) => [FORM[i], FWARUM[i]] as [string, string])),
        p.r ? RF('c) «Solange Eis schmilzt, bleibt die Temperatur gleich.»', true, 'Doch: Die Wärme geht ganz ins Schmelzen. Abschnitt 2 ist waagrecht.') : RF('c) «Beim Sieden steigt die Temperatur des Wassers über 100 °C.»', false, 'Bei normalem Luftdruck bleibt sie bei 100 °C, bis alles verdampft ist. Abschnitt 4 ist waagrecht.'),
      ];
    },
    tipps: () => ['Steigt die Kurve, wird der Stoff wärmer. Ist sie waagrecht, ändert sich der Zustand.', '0 °C ist die Schmelztemperatur, 100 °C die Siedetemperatur.', 'Δt kommt nur dort vor, wo sich die Temperatur ändert.'],
    loesung: (p) => [`a) Abschnitt ${p.n + 1}: <b>${ABSCHNITT[p.n].z}</b>. ${ABSCHNITT[p.n].t}`, `b) ${eq(FORM[ABSCHNITT[p.n].f])}`, p.r ? 'c) Richtig.' : 'c) Falsch. Beim Sieden bleibt die Temperatur gleich.', 'Beim Abkühlen läuft alles rückwärts. Beim Erstarren und Kondensieren wird die gleiche Wärme wieder frei.'],
    loesungsbild: () => B.kurve(),
  }),
  task({
    id: 'wa22', karte: 'umwandlung', stufe: 2, familie: 'kette', title: 'Schrott einschmelzen', src: RB + '134',
    gen: buch<{ w: 'stahl' | 'alu'; m: number }>({ w: 'stahl', m: 3500 }, () => ({ w: pick(['stahl', 'alu'] as const), m: pick([200, 400, 500, 800, 1200]) })),
    draw: (p) => B.ofen({ teil: `${u(p.m, 'kg')} ${p.w === 'stahl' ? 'Stahlschrott' : 'Aluschrott'}`, t1: '20 °C', t2: C(p.w === 'stahl' ? 1500 : 658) }),
    text: (p) => `${u(p.m, 'kg')} ${p.w === 'stahl' ? 'unlegierter Stahlschrott' : 'Aluminiumschrott'} von 20 °C wird eingeschmolzen. Schmelztemperatur ${C(p.w === 'stahl' ? 1500 : 658)}, ${eq(`c = ${fmt(CW[p.w])} ${cE}`)}, ${eq(`q = ${QS[p.w]} kJ/kg`)}. Verluste zählen nicht. Gib alle Werte in MJ an.`,
    asks: (p) => { const t = p.w === 'stahl' ? 1500 : 658, a = (CW[p.w] * p.m * (t - 20)) / 1000, b = (QS[p.w] * p.m) / 1000; return [{ k: 'a) Q_1 zum Erwärmen', unit: 'MJ', v: a }, { k: 'b) Q_2 zum Schmelzen', unit: 'MJ', v: b }, { k: 'c) Q zusammen', unit: 'MJ', v: a + b }]; },
    fehler: (p) => {
      const t = p.w === 'stahl' ? 1500 : 658, a = (CW[p.w] * p.m * (t - 20)) / 1000, b = (QS[p.w] * p.m) / 1000;
      return [{ ask: 0, v: a * 1000, msg: 'Das sind kJ. 1000 kJ = 1 MJ.' }, { ask: 1, v: b * 1000, msg: 'Das sind kJ. 1000 kJ = 1 MJ.' }, { ask: 1, v: b * t, msg: 'Beim Schmelzen ändert sich die Temperatur nicht. Es gilt nur Q = q · m.' }, { ask: 2, v: a, msg: 'Das reicht nur bis zur Schmelztemperatur. Das Schmelzen kommt dazu.' }];
    },
    tipps: () => ['Es sind zwei Schritte: zuerst bis zur Schmelztemperatur erwärmen, dann schmelzen.', 'Erwärmen: Q_1 = c · m · Δt. Schmelzen: Q_2 = q · m.', 'Am Schluss zusammenzählen und durch 1000 für MJ.'],
    loesung: (p) => {
      const t = p.w === 'stahl' ? 1500 : 658, a = CW[p.w] * p.m * (t - 20), b = QS[p.w] * p.m;
      return [eq(`${v('Q')} = c · m · Δt + q · m`), `a) ${eq(`${v('Q_1')} = ${fmt(CW[p.w])} · ${fmt(p.m)} · (${t} − 20) = ${u(a, 'kJ', 0)} = ${v(`<b>${u(a / 1000, 'MJ', 1)}</b>`)}`)}`, `b) ${eq(`${v('Q_2')} = ${QS[p.w]} kJ/kg · ${fmt(p.m)} kg = ${u(b, 'kJ', 0)} = ${v(`<b>${u(b / 1000, 'MJ', 1)}</b>`)}`)}`, `c) ${eq(`${v('Q')} = ${v('Q_1')} + ${v('Q_2')} = ${v(`<b>${u((a + b) / 1000, 'MJ', 1)}</b>`)}`)}`];
    },
  }),
  task({
    id: 'wa23', karte: 'umwandlung', stufe: 3, familie: 'umgekehrt', title: 'Wie viel Wasser verdampft?', src: RB + '135, Warmwasserbereiter',
    gen: buch({ m: 1.7, t1: 20, Q: 1000, o: ord(3) }, () => ({ m: pick([1.2, 1.5, 2, 2.5]), t1: pick([15, 18, 20, 25]), Q: pick([1200, 1500, 1800]), o: ord(3) })),
    draw: (p) => B.kessel({ wasser: `${u(p.m, 'kg')} Wasser`, t1: C(p.t1), t2: C(100), heiz: `Q = ${p.Q} kJ`, art: 'strom', dampf: true }),
    text: (p) => `${u(p.m, 'l')} Wasser (${u(p.m, 'kg')}) mit ${C(p.t1)} bekommen ${v(u(p.Q, 'kJ'))} Wärme. Siedetemperatur 100 °C, ${eq(`c = 4,18 ${cE}`)}, ${eq('r = 2256 kJ/kg')}. a) Wie viel Wärme braucht es bis 100 °C? b) Wie viel Wasser verdampft mit dem Rest?`,
    asks: (p) => {
      const a = 4.18 * p.m * (100 - p.t1);
      return [{ k: 'a) Q_1 bis 100 °C', unit: 'kJ', v: a }, { k: 'b) verdampfte Masse', unit: 'kg', v: (p.Q - a) / R_WASSER, d: 3 }, W('c) 1 kg Wasser ganz verdampfen braucht im Vergleich zum Erwärmen von 20 °C auf 100 °C', p.o[0], 'etwa 7-mal so viel', [['etwa gleich viel', 'Rechne nach: 4,18 · 80 = 334 kJ zum Erwärmen, 2256 kJ zum Verdampfen.'], ['etwa 2-mal so viel', '2 · 334 kJ wären nur 668 kJ. Zum Verdampfen braucht es 2256 kJ.']])];
    },
    fehler: (p) => { const a = 4.18 * p.m * (100 - p.t1); return [{ ask: 0, v: 4.18 * p.m * 100, msg: `Δt = 100 − ${p.t1} = ${100 - p.t1} °C.` }, { ask: 1, v: p.Q / R_WASSER, msg: 'Zuerst muss das Wasser 100 °C erreichen. Diese Wärme fehlt dann zum Verdampfen.' }, { ask: 1, v: p.m - (p.Q - a) / R_WASSER, msg: 'Das ist die Masse, die flüssig bleibt.' }]; },
    tipps: () => ['Schau im Diagramm: zuerst die steigende Linie, dann die waagrechte.', 'Q_1 = c · m · Δt. Der Rest ist Q_2 = Q − Q_1.', 'Verdampfte Masse = Q_2 : r.'],
    loesung: (p) => {
      const a = 4.18 * p.m * (100 - p.t1), b = p.Q - a;
      return [`${eq(`${v('Q_1')} = c · m · Δt`)} und umgestellt ${eq(`m_D = ${v('Q_2')} : r`)} (m_D = Masse Dampf)`, `a) ${eq(`${v('Q_1')} = 4,18 · ${fmt(p.m)} · (100 − ${p.t1}) = ${v(`<b>${u(a, 'kJ', 1)}</b>`)}`)}`, `Rest: ${eq(`${v('Q_2')} = ${p.Q} kJ − ${u(a, 'kJ', 1)} = ${u(b, 'kJ', 1)}`)}`, `b) ${eq(`m_D = ${u(b, 'kJ', 1)} : 2256 kJ/kg = <b>${u(b / R_WASSER, 'kg', 3)}</b>`)}`, `c) ${eq('2256 : 334 ≈ 7')}. Verdampfen braucht sehr viel Wärme. Darum kühlt Wasser so gut, wenn es an einer heissen Stelle verdampft.`];
    },
  }),

  // ---------- Wärmestrom ----------
  task({
    id: 'wa24', karte: 'strom', stufe: 1, familie: 'rechnen', title: 'Schaltschrank gibt Wärme ab', src: TB + '52',
    gen: buch({ i: 0, A: 5.8, ti: 40, ta: 25, P: 600 }, () => ({ i: pick([0, 1, 2, 3, 4]), A: pick([3.2, 4.5, 5, 6.4]), ti: pick([38, 42, 45]), ta: pick([18, 20, 22]), P: pick([300, 400, 500]) })),
    draw: (p) => B.schrank({ ti: C(p.ti), ta: C(p.ta), A: `A = ${u(p.A, 'm²')}` }),
    text: (p) => `Ein Schaltschrank (${K[p.i].n}, ${eq(`k = ${fmt(K[p.i].k)} W/(m² · °C)`)}) hat eine Fläche von ${u(p.A, 'm²')}. Innen sind ${C(p.ti)}, aussen ${C(p.ta)}. a) Welchen Wärmestrom gibt er ab? b) Wie warm wird es innen, wenn die Geräte dauernd ${v(u(p.P, 'W'))} Wärme erzeugen?`,
    asks: (p) => [{ k: 'a) Φ', unit: 'W', v: K[p.i].k * p.A * (p.ti - p.ta), d: 1 }, { k: 'b) Temperatur innen', unit: '°C', v: p.ta + p.P / (K[p.i].k * p.A), d: 1 }],
    fehler: (p) => [{ ask: 0, v: K[p.i].k * p.A * p.ti, msg: `Nur der Unterschied treibt die Wärme: ${p.ti} − ${p.ta} = ${p.ti - p.ta} °C.` }, { ask: 1, v: p.P / (K[p.i].k * p.A), msg: 'Das ist Δt. Innen ist es um so viel wärmer als aussen.' }],
    tipps: () => ['k sagt, wie viel Watt durch 1 m² gehen, wenn der Unterschied 1 °C ist.', 'Φ = k · A · Δt.', 'b) Dauerhaft muss so viel Wärme hinaus, wie innen entsteht: Φ = P. Stelle nach Δt um.'],
    loesung: (p) => { const k = K[p.i].k, d = p.P / (k * p.A); return [eq(`${v('Φ')} = k · A · Δt`), `a) ${eq(`${v('Φ')} = ${fmt(k)} W/(m² · °C) · ${u(p.A, 'm²')} · ${C(p.ti - p.ta)} = ${v(`<b>${u(k * p.A * (p.ti - p.ta), 'W', 1)}</b>`)}`)}`, `b) ${eq(`Δt = ${v('Φ')} : (k · A) = ${p.P} W : (${fmt(k)} · ${fmt(p.A)}) = ${C(d, 1)}`)}`, `Innen: ${eq(`${C(p.ta)} + ${C(d, 1)} = <b>${C(p.ta + d, 1)}</b>`)}`, 'Wird es zu warm, braucht der Schrank einen Lüfter oder eine grössere Fläche.']; },
  }),
  task({
    id: 'wa25', karte: 'strom', stufe: 2, familie: 'bild', title: 'Temperaturverlauf in der Wand lesen', src: 'Kreativ · Bild deuten (Formel: Tabellenbuch S. 52)',
    gen: () => ({ warm: pick(['links', 'rechts'] as const), st: pick([0, 1] as const), h: pick([60, 80, 120]), n: pick([10, 15, 20]), o: ord(2, 3, 3) }),
    draw: (p) => B.wand({ th: C(p.h), tn: C(p.n), warm: p.warm, schichten: 2, steil: p.st }),
    text: () => 'Eine Ofenwand besteht aus zwei gleich dicken Schichten. Die rote Linie zeigt die Temperatur im Innern der Wand. Die Temperaturen ändern sich nicht mehr.',
    asks: (p) => {
      const g = p.st === 0 ? 'A' : 'B', s = g === 'A' ? 'B' : 'A';
      return [
        W('a) Die Wärme fliesst', p.o[0], p.warm === 'links' ? 'von links nach rechts' : 'von rechts nach links', [[p.warm === 'links' ? 'von rechts nach links' : 'von links nach rechts', 'Wärme fliesst immer von der höheren zur tieferen Temperatur.']]),
        W('b) Besser dämmt', p.o[1], `Schicht ${g}`, [[`Schicht ${s}`, `In Schicht ${s} fällt die Temperatur nur wenig. Sie leitet die Wärme gut.`], ['keine von beiden', 'Gleiche Dicke, aber verschieden steile Linien: Die Schichten leiten verschieden gut.']]),
        W('c) Der Wärmestrom ist', p.o[2], 'in A und B gleich', [[`in ${g} grösser`, 'Was durch die erste Schicht fliesst, muss auch durch die zweite. Es staut sich nichts.'], [`in ${s} grösser`, `Schicht ${s} leitet zwar besser. Aber es fliesst nur so viel, wie auch durch ${g} geht.`]]),
      ];
    },
    tipps: () => ['Wärme fliesst von warm nach kalt.', 'Eine Dämmung hält die warme und die kalte Seite auseinander. Wo ist der grösste Sprung?', 'Φ = λ · A · Δt : s. Bei gleichem Φ und gleicher Dicke gehört grosses Δt zu kleinem λ.'],
    loesung: (p) => { const g = p.st === 0 ? 'A' : 'B'; return [`a) Von ${C(p.h)} nach ${C(p.n)}, also ${p.warm === 'links' ? 'von links nach rechts' : 'von rechts nach links'}.`, eq(`${v('Φ')} = λ · A · Δt : ${l('s')}`), `b) In <b>Schicht ${g}</b> fällt die Temperatur steil. Ihr λ ist klein, sie dämmt besser.`, 'c) Der Wärmestrom ist überall gleich gross. In der Wand bleibt keine Wärme liegen.']; },
    loesungsbild: (p) => B.wand({ th: C(p.h), tn: C(p.n), warm: p.warm, schichten: 2, steil: p.st, phi: 'Φ' }),
  }),
  task({
    id: 'wa26', karte: 'strom', stufe: 3, familie: 'umgekehrt', title: 'Wie dick muss die Dämmung sein?', src: TB + '52, Wärmeleitung',
    gen: () => ({ la: pick([0.04, 0.05, 0.06]), A: pick([2, 3, 4, 6]), t1: pick([120, 150, 180]), t2: pick([30, 40]), s: pick([40, 50, 60]), n: pick([2, 3, 4]) }),
    draw: (p) => B.wand({ th: C(p.t1), tn: C(p.t2), s: `s = ${p.s} mm`, phi: 'Φ = ?' }),
    text: (p) => `Die Dämmung eines Ofens ist ${l(`s = ${u(p.s, 'mm')}`)} dick und hat ${u(p.A, 'm²')} Fläche. Innen an der Dämmung sind ${C(p.t1)}, aussen ${C(p.t2)}. Annahme: Der Dämmstoff hat ${eq(`λ = ${fmt(p.la)} W/(m · °C)`)} (so wenig wie Kork oder Schaumgummi, Tabellenbuch S. 124: 0,04 bis 0,06). a) Wie gross ist der Wärmestrom? b) Er soll nur noch ${['', '', 'halb', 'ein Drittel', 'ein Viertel'][p.n]} so gross sein, bei gleichen Temperaturen. Wie dick muss die Dämmung dann sein?`,
    asks: (p) => [{ k: 'a) Φ', unit: 'W', v: (p.la * p.A * (p.t1 - p.t2)) / (p.s / 1000) }, { k: 'b) neue Dicke s', unit: 'mm', v: p.s * p.n }],
    fehler: (p) => [
      { ask: 0, v: (p.la * p.A * (p.t1 - p.t2)) / p.s, msg: 'Die Dicke muss in m stehen, weil λ in W/(m · °C) angegeben ist.' },
      { ask: 0, v: (p.la * p.A * p.t1) / (p.s / 1000), msg: `Nur der Unterschied zählt: ${p.t1} − ${p.t2} = ${p.t1 - p.t2} °C.` },
      { ask: 0, v: p.la * p.A * (p.t1 - p.t2) * (p.s / 1000), msg: 'Die Dicke steht unter dem Bruchstrich. Dicker heisst weniger Wärmestrom.' },
      { ask: 1, v: p.s / p.n, msg: 'Dünner wäre schlechter. Für weniger Wärmestrom muss die Dämmung dicker sein.' },
    ],
    tipps: () => ['Grosse Fläche und grosser Temperaturunterschied: mehr Wärmestrom. Dicke Wand: weniger.', 'Φ = λ · A · Δt : s, mit s in m.', 'b) Φ und s sind umgekehrt proportional. Halber Wärmestrom heisst doppelte Dicke.'],
    loesung: (p) => { const dt = p.t1 - p.t2, f = (p.la * p.A * dt) / (p.s / 1000); return [eq(`${v('Φ')} = λ · A · Δt : ${l('s')}`), `a) ${eq(`${v('Φ')} = ${fmt(p.la)} · ${p.A} · ${dt} : ${fmt(p.s / 1000, 3)} = ${v(`<b>${u(f, 'W')}</b>`)}`)}`, `b) Umgestellt: ${eq(`${l('s')} = λ · A · Δt : ${v('Φ')}`)}`, eq(`${l('s')} = ${fmt(p.la)} · ${p.A} · ${dt} : ${u(f / p.n, 'W')} = ${fmt((p.s * p.n) / 1000, 3)} m = ${l(`<b>${u(p.s * p.n, 'mm')}</b>`)}`), `Kurz: ${p.n}-mal weniger Wärmestrom braucht ${p.n}-mal mehr Dicke.`]; },
  }),

  // ---------- Verbrennungswärme ----------
  task({
    id: 'wa27', karte: 'heizwert', stufe: 1, familie: 'rechnen', title: 'Brennstoff verbrennen', src: RB + '134',
    gen: buch({ i: 0, x: 0.8, ver: 25 }, () => { const i = pick([0, 1, 2, 3]); return { i, x: i ? pick([2, 3, 5, 8]) : pick([0.5, 1.2, 1.5, 2.5]), ver: pick([10, 15, 20, 30]) }; }),
    draw: (p) => B.brenner({ stoff: `${u(p.x, HI[p.i].e)} ${HI[p.i].n}`, Q1: 'Q_1 = ?', Q2: 'Q_2 = ?', ver: `Verlust ${p.ver} %` }),
    text: (p) => `${u(p.x, HI[p.i].e)} ${HI[p.i].n} (${eq(`H_i = ${HI[p.i].H} MJ/${HI[p.i].e}`)}) verbrennen vollständig. ${p.ver} % der Wärme gehen verloren. a) Welche Verbrennungswärme entsteht? b) Wie viel davon ist nutzbar?`,
    asks: (p) => { const Q = HI[p.i].H * p.x; return [{ k: 'a) Q_1', unit: 'MJ', v: Q }, { k: 'b) Q_2 nutzbar', unit: 'MJ', v: Q * (1 - p.ver / 100) }]; },
    fehler: (p) => { const Q = HI[p.i].H * p.x; return [{ ask: 0, v: HI[p.i].H / p.x, msg: 'Doppelt so viel Brennstoff gibt doppelt so viel Wärme. Also mal, nicht durch.' }, { ask: 1, v: (Q * p.ver) / 100, msg: 'Das ist der Verlust. Nutzbar ist der Rest.' }, { ask: 1, v: Q * (1 + p.ver / 100), msg: 'Verluste machen die nutzbare Wärme kleiner, nicht grösser.' }]; },
    tipps: () => ['H_i sagt, wie viel MJ in 1 kg oder in 1 m³ stecken.', 'Feste und flüssige Stoffe: Q = H_i · m. Gase: Q = H_i · V.', 'Nutzbar sind 100 % minus Verlust.'],
    loesung: (p) => { const h = HI[p.i], Q = h.H * p.x, e = 1 - p.ver / 100; return [eq(`${v('Q')} = H_i · ${h.g}`), `a) ${eq(`${v('Q_1')} = ${h.H} MJ/${h.e} · ${u(p.x, h.e)} = ${v(`<b>${u(Q, 'MJ')}</b>`)}`)}`, `b) Nutzbar sind ${100 - p.ver} %: ${eq(`${v('Q_2')} = ${u(Q, 'MJ')} · ${fmt(e)} = ${v(`<b>${u(Q * e, 'MJ')}</b>`)}`)}`]; },
  }),
  task({
    id: 'wa28', karte: 'heizwert', stufe: 3, familie: 'kette', title: 'Wie viel Erdgas braucht der Kessel?', src: RB + '135, Brennwertkessel',
    gen: buch({ V: 500, t1: 15, t2: 55, ver: 20 }, () => ({ V: pick([120, 200, 300, 400]), t1: pick([10, 12, 15]), t2: pick([50, 60, 65]), ver: pick([10, 15, 25]) })),
    draw: (p) => B.kessel({ wasser: `${u(p.V, 'l')} Wasser`, t1: C(p.t1), t2: C(p.t2), heiz: `Erdgas V = ?, Verlust ${p.ver} %`, art: 'gas' }),
    text: (p) => `Ein Kessel erwärmt ${u(p.V, 'l')} Wasser (1 l = 1 kg, ${eq(`c = 4,18 ${cE}`)}) von ${C(p.t1)} auf ${C(p.t2)}. ${p.ver} % der Verbrennungswärme gehen verloren. Erdgas: ${eq('H_i = 36 MJ/m³')}. a) Welche Wärme braucht das Wasser? b) Wie viel Erdgas verbrennt der Kessel?`,
    asks: (p) => { const Q = (4.18 * p.V * (p.t2 - p.t1)) / 1000; return [{ k: 'a) Q für das Wasser', unit: 'MJ', v: Q }, { k: 'b) V Erdgas', unit: 'm³', v: Q / (1 - p.ver / 100) / 36 }]; },
    fehler: (p) => {
      const Q = (4.18 * p.V * (p.t2 - p.t1)) / 1000, e = 1 - p.ver / 100;
      return [{ ask: 0, v: Q * 1000, msg: 'Das sind kJ. Der Heizwert steht in MJ, also durch 1000.' }, { ask: 0, v: (4.18 * p.V * p.t2) / 1000, msg: `Δt = ${p.t2} − ${p.t1} = ${p.t2 - p.t1} °C.` }, { ask: 1, v: Q / 36, msg: 'Der Verlust fehlt. Der Kessel muss mehr Gas verbrennen.' }, { ask: 1, v: (Q * e) / 36, msg: `Mit Verlust braucht es mehr Gas, nicht weniger. Teile durch ${fmt(e)}.` }, { ask: 1, v: (Q * (1 + p.ver / 100)) / 36, msg: `Die ${p.ver} % gehören zur Verbrennungswärme. Sie ist 100 %. Teile durch ${fmt(e)}.` }];
    },
    tipps: () => ['Rechne rückwärts: zuerst die Wärme im Wasser.', 'Im Wasser kommt nur ein Teil an. Verbrennungswärme = Nutzwärme : (1 − Verlust).', 'Dann V = Q : H_i. Achte auf MJ.'],
    loesung: (p) => { const dt = p.t2 - p.t1, Q = (4.18 * p.V * dt) / 1000, e = 1 - p.ver / 100; return [`${eq(`${v('Q')} = c · m · Δt`)} und ${eq(`V = ${v('Q_1')} : H_i`)}`, `a) ${eq(`${v('Q')} = 4,18 · ${p.V} · ${dt} = ${u(Q * 1000, 'kJ', 0)} = ${v(`<b>${u(Q, 'MJ')}</b>`)}`)}`, `Das sind ${100 - p.ver} % der Verbrennungswärme: ${eq(`${v('Q_1')} = ${u(Q, 'MJ')} : ${fmt(e)} = ${u(Q / e, 'MJ', 1)}`)}`, `b) ${eq(`V = ${u(Q / e, 'MJ', 1)} : 36 MJ/m³ = <b>${u(Q / e / 36, 'm³')}</b>`)}`]; },
  }),
];

export const AUFGABEN: Task[] = sauber(LISTE);
