// Leitungsverlust, mechanisch → elektrisch, Fläche unter dem Diagramm, Akku (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026).
// Aufgabenlogik nach Arbeitsbuch Physik 132/19–20, 133/29–34, 150/8–10, 153/27–34, 154/37–40. Eigene Texte, Werte und Bilder.
// Formelzeichen nach Tabellenbuch Metall S. 53–56 (Spannungsabfall U_a, R_Ltg, ρ). ρ von Kupfer holt Elias aus dem Tabellenbuch.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { C } from '../../../core/draw/svg';
import { eq, l as sp, m as st, v as le } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { RHO_CU, RHO_TB } from '../grundgroessen/stoffwerte';
import * as B from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ';
const g = 9.81;
const TB_RHO = 'ρ von Kupfer steht im Tabellenbuch, Tabelle «Stoffwerte von festen Stoffen» (Ausgabe 2022: S. 124).';

// ---------- Formeln (auch für den Test mit den Buchwerten) ----------
/** Gerät mit Nennwerten an einer Leitung mit dem Gesamtwiderstand R. */
export const amKabel = (U: number, Pn: number, R: number) => {
  const RG = (U * U) / Pn, I = U / (RG + R);
  return { RG, I, Pv: I * I * R, Ua: I * R };
};
/** Widerstand von Hin- und Rückleiter zusammen. */
export const rZwei = (L: number, A: number, rho: number = RHO_TB.Cu) => (2 * L * rho) / A;
/** Energieverlust der Leitung in kW·h. */
export const wVerlust = (I: number, R: number, h: number) => (I * I * R * h) / 1000;
/** Elektrische Leistung einer Wasserkraftanlage in W, V in l/s. */
export const pWasser = (V: number, h: number, eta: number, gg = g) => eta * V * gg * h;
/** Ladung einer Treppe in As. */
export const ladung = (s: readonly (readonly [number, number])[]) => s.reduce((q, [e, I], i) => q + I * (e - (i ? s[i - 1][0] : 0)), 0);
/** Pulsbreite in s. */
export const pulsbreite = (Wsoll: number, U: number, I: number, f: number, t: number) => Wsoll / (U * I * f * t);
/** Laden und Entladen: Energien in W·h und Wirkungsgrad. */
export const akku = (Ul: number, Il: number, tl: number, Ue: number, Ie: number, te: number) => ({ zu: Ul * Il * tl, ab: Ue * Ie * te, eta: (Ue * Ie * te) / (Ul * Il * tl) });

// ---------- el40: Heizgerät an der Kabelrolle ----------
type P40 = { P: number; L: number; A: number; was: string };
const GER40: [string, string][] = [['Ein Heizofen', 'Heizofen'], ['Ein Heissluftgebläse', 'Gebläse'], ['Ein Wasserkocher', 'Kocher']];
const el40 = task({
  id: 'el40', karte: 'verlust', stufe: 2, familie: 'kette', title: 'Heizofen an der Kabelrolle', src: `${AP}132/19–20 (eigene Werte)`,
  gen: erst<P40>({ P: 2000, L: 25, A: 1.5, was: 'Ein Heizofen' }, () => ({ P: pick([1200, 1500, 1800, 2000, 2200]), L: pick([25, 30, 40, 50]), A: pick([1, 1.5, 2.5]), was: pick(GER40)[0] })),
  text: (p) => `${p.was} hat das Schild «230 V, ${p.P} W». Das Gerät hängt an einer ganz abgerollten Kabelrolle aus Kupfer: ${sp('l = ' + p.L + ' m')} (einfache Länge), A = ${fmt(p.A)} mm². Die Steckdose liefert genau ${sp('U = 230 V')}. Der Widerstand des Geräts bleibt gleich. Skizziere zuerst die Schaltung. ρ holst du aus dem Tabellenbuch. Berechne a) den Widerstand R des Geräts, b) den Widerstand R_L von Hin- und Rückleiter zusammen, c) den Strom I, d) die Verlustleistung P_v im Kabel und e) den Spannungsabfall U_a im Kabel.`,
  asks: (p) => {
    const R = rZwei(p.L, p.A), k = amKabel(230, p.P, R);
    return [{ k: 'a) R', unit: 'Ω', v: k.RG, d: 2 }, { k: 'b) R_L', unit: 'Ω', v: R, d: 3 }, { k: 'c) I', unit: 'A', v: k.I, d: 2 }, { k: 'd) P_v', unit: 'W', v: k.Pv, d: 1, tol: 0.02 }, { k: 'e) U_a', unit: 'V', v: k.Ua, d: 2, tol: 0.02 }];
  },
  fehler: (p) => {
    const R = rZwei(p.L, p.A), k = amKabel(230, p.P, R);
    return [
      { ask: 1, v: R / 2, msg: 'Der Strom fliesst hin und zurück. Die Drahtlänge ist 2 · l.' },
      { ask: 3, v: (230 * 230) / R, msg: 'Am Kabel liegen nicht 230 V, sondern nur U_a. Rechne P_v = I² · R_L.' },
      { ask: 3, v: k.I * 230, msg: 'Das ist die ganze Leistung aus der Steckdose. Gefragt ist nur der Verlust im Kabel.' },
      { ask: 4, v: 230 - k.Ua, msg: 'Das ist die Spannung, die am Gerät ankommt. Gefragt ist der Teil, der im Kabel verloren geht.' },
    ];
  },
  tipps: () => ['Hinleiter, Gerät und Rückleiter liegen in Reihe. Überall fliesst der gleiche Strom.', `R = U² : P mit den Werten vom Schild. R_L = ρ · 2 · l : A. ${TB_RHO}`, 'I = U : (R + R_L). Danach P_v = I² · R_L und U_a = I · R_L.'],
  loesung: (p) => {
    const R = rZwei(p.L, p.A), k = amKabel(230, p.P, R);
    return [
      `Formel ohne Zahlen: ${eq('R = U² : P')}, ${eq('R_L = ρ · 2 · l : A')}, ${eq('I = U : (R + R_L)')}, ${eq('P_v = I² · R_L')}`,
      `a) ${eq(`R = (230 V)² : ${p.P} W = ${fmt(k.RG, 2)} Ω`)}`,
      `b) ${eq(`R_L = ${RHO_CU} Ω · mm²/m · 2 · ${p.L} m : ${fmt(p.A)} mm² = ${fmt(R, 3)} Ω`)}`,
      `c) ${eq(`${st('I')} = 230 V : (${fmt(k.RG, 2)} Ω + ${fmt(R, 3)} Ω) = ${st(fmt(k.I, 2) + ' A')}`)}`,
      `d) ${eq(`${le('P_v')} = (${fmt(k.I, 2)} A)² · ${fmt(R, 3)} Ω = ${le(fmt(k.Pv, 1) + ' W')}`)}`,
      `e) ${eq(`${sp('U_a')} = ${fmt(k.I, 2)} A · ${fmt(R, 3)} Ω = ${sp(fmt(k.Ua, 2) + ' V')}`)}`,
      'Diese Wärme entsteht im Kabel. <b>Warnung:</b> Kabelrolle immer ganz abrollen. Aufgerollt kann die Wärme nicht weg, die Isolation kann schmelzen.',
    ];
  },
  loesungsbild: (p) => {
    const R = rZwei(p.L, p.A), k = amKabel(230, p.P, R);
    return B.zuleitung({ U: '230 V', I: `${fmt(k.I, 2)} A`, R: `${fmt(R, 3)} Ω`, RG: `${fmt(k.RG, 1)} Ω`, geraet: GER40.find((x) => x[0] === p.was)![1], Pv: `P_v = ${fmt(k.Pv, 1)} W` });
  },
});

// ---------- el41: Lohnt sich das dickere Kabel? ----------
type P41 = { P2: number; eta: number; U: number; L: number; h: number; A1: number; A2: number; Kp: number; mot: string };
const r41 = (p: P41) => {
  const P1 = (p.P2 * 1000) / p.eta, I = P1 / p.U, h = p.h * 365;
  const R1 = rZwei(p.L, p.A1), R2 = rZwei(p.L, p.A2), W1 = wVerlust(I, R1, h), W2 = wVerlust(I, R2, h);
  return { P1, I, h, R1, R2, W1, W2, K: (W1 - W2) * p.Kp };
};
const el41 = task({
  id: 'el41', karte: 'verlust', stufe: 3, familie: 'kette', knobel: true, title: 'Lohnt sich das dickere Kabel?', src: `${AP}153/31–32 (eigene Werte)`,
  gen: erst<P41>({ P2: 4.8, eta: 0.85, U: 440, L: 40, h: 6, A1: 2.5, A2: 6, Kp: 0.3, mot: 'Umwälzpumpe' }, () => {
    const [A1, A2] = pick([[1.5, 2.5], [1.5, 4], [2.5, 4], [2.5, 6]]);
    return { P2: pick([3, 4, 5]), eta: pick([0.8, 0.84, 0.88]), U: pick([400, 440]), L: pick([20, 30, 40, 60]), h: pick([6, 8, 10, 16]), A1, A2, Kp: pick([0.25, 0.28, 0.32]), mot: pick(['Umwälzpumpe', 'Abluftanlage', 'Förderbandanlage']) };
  }),
  text: (p) => `Der Gleichstrommotor einer ${p.mot} gibt ${le('P_2 = ' + fmt(p.P2) + ' kW')} ab. Für die Kupferleitung stehen zwei Querschnitte zur Wahl. ρ holst du aus dem Tabellenbuch.<table class="tabelle"><tr><th>Angabe</th><th>Wert</th></tr><tr><td>Spannung am Motor</td><td>${p.U} V</td></tr><tr><td>Wirkungsgrad</td><td>${fmt(p.eta)}</td></tr><tr><td>Leitung (einfach)</td><td>${p.L} m</td></tr><tr><td>Betrieb</td><td>${p.h} h pro Tag, 365 Tage</td></tr><tr><td>Preis</td><td>${fmt(p.Kp)} Fr./(kW·h)</td></tr><tr><td>Querschnitt</td><td>${fmt(p.A1)} mm² oder ${fmt(p.A2)} mm²</td></tr></table>Berechne a) den Strom I, b) den Energieverlust W_v pro Jahr mit ${fmt(p.A1)} mm², c) den Energieverlust pro Jahr mit ${fmt(p.A2)} mm² und d) wie viele Franken das dickere Kabel pro Jahr spart.`,
  asks: (p) => { const r = r41(p); return [{ k: 'a) I', unit: 'A', v: r.I, d: 2 }, { k: `b) W_v bei ${fmt(p.A1)} mm²`, unit: 'kW·h', v: r.W1, d: 1, tol: 0.02 }, { k: `c) W_v bei ${fmt(p.A2)} mm²`, unit: 'kW·h', v: r.W2, d: 1, tol: 0.02 }, { k: 'd) Ersparnis', unit: 'Fr.', v: r.K, d: 2, tol: 0.03 }]; },
  fehler: (p) => {
    const r = r41(p);
    return [
      { ask: 0, v: (p.P2 * 1000) / p.U, msg: 'Der Motor nimmt mehr auf, als er abgibt. Zuerst P_1 = P_2 : η rechnen.' },
      { ask: 1, v: r.W1 / 2, msg: 'Hin- und Rückleiter: Drahtlänge 2 · l.' },
      { ask: 1, v: r.W1 * 1000, msg: 'Das sind W·h. Für kW·h durch 1000 teilen.' },
      { ask: 1, v: r.W1 / 365, msg: 'Das ist der Verlust pro Tag. Gefragt ist ein Jahr mit 365 Tagen.' },
      { ask: 3, v: r.W1 * p.Kp, msg: 'Das sind die Kosten des Verlusts mit dem dünnen Kabel. Gefragt ist der Unterschied.' },
    ];
  },
  tipps: () => ['Reihenfolge: P_1 → I → R_L → P_v → W_v.', `R_L = ρ · 2 · l : A und P_v = I² · R_L. ${TB_RHO}`, 'W_v = P_v · t, mit P_v in kW und t in h pro Jahr. Der Strom ist bei beiden Kabeln gleich.'],
  loesung: (p) => {
    const r = r41(p);
    return [
      `Formel ohne Zahlen: ${eq('I = P_2 : (η · U)')}, ${eq('W_v = I² · R_L · t')}, ${eq('R_L = ρ · 2 · l : A')}`,
      `a) ${eq(`${st('I')} = ${fmt(p.P2 * 1000)} W : (${fmt(p.eta)} · ${p.U} V) = ${st(fmt(r.I, 2) + ' A')}`)}`,
      `Zeit: ${eq(`t = ${p.h} h · 365 = ${fmt(r.h)} h`)}`,
      `b) ${eq(`R_L = ${RHO_CU} · 2 · ${p.L} : ${fmt(p.A1)} = ${fmt(r.R1, 3)} Ω`)}, ${eq(`${le('W_v')} = (${fmt(r.I, 2)} A)² · ${fmt(r.R1, 3)} Ω · ${fmt(r.h)} h = ${le(fmt(r.W1, 1) + ' kW·h')}`)}`,
      `c) ${eq(`R_L = ${RHO_CU} · 2 · ${p.L} : ${fmt(p.A2)} = ${fmt(r.R2, 3)} Ω`)}, ${eq(`${le('W_v')} = ${le(fmt(r.W2, 1) + ' kW·h')}`)}. Abkürzung: ${eq(`W_v · ${fmt(p.A1)} : ${fmt(p.A2)}`)}, weil der Verlust mit 1 : A sinkt.`,
      `d) ${eq(`(${fmt(r.W1, 1)} − ${fmt(r.W2, 1)}) kW·h · ${fmt(p.Kp)} Fr./(kW·h) = ${fmt(r.K, 2)} Fr.`)} pro Jahr. Das vergleicht man mit dem Mehrpreis des Kabels.`,
    ];
  },
});

// ---------- el47: Warum hohe Spannung? (5er-Auswahl) ----------
type P47 = { P: number; U: number; k: number; R: number; fall: 0 | 1; o: number[][] };
const F47 = [
  { frage: 'c) Warum hat ein Lastwagen 24 V statt 12 V?', r: 'Halber Strom bei gleicher Leistung, kleinerer Spannungsabfall in langen Kabeln', f: [
    ['Doppelter Strom bei gleicher Leistung, grösserer Spannungsabfall in langen Kabeln', 'Aus P = U · I folgt: doppelte Spannung, halber Strom.'],
    ['Halber Strom bei gleicher Leistung, grösserer Spannungsabfall in langen Kabeln', 'Der Strom stimmt. Aber U_a = I · R_L wird mit halbem Strom kleiner.'],
    ['Gleicher Strom bei gleicher Leistung, kleinerer Spannungsabfall in langen Kabeln', 'Bei gleicher Leistung und doppelter Spannung kann der Strom nicht gleich bleiben.'],
    ['Halber Strom bei halber Leistung, gleicher Spannungsabfall in langen Kabeln', 'Die Geräte brauchen die gleiche Leistung. Nur der Strom halbiert sich.'],
  ] },
  { frage: 'c) Ein Elektrostapler fährt mit 48 V statt 12 V. Was gilt bei gleicher Leistung?', r: 'Ein Viertel des Stroms, ein Sechzehntel des Verlusts im Kabel', f: [
    ['Ein Viertel des Stroms, ein Viertel des Verlusts im Kabel', 'Der Strom stimmt. Im Verlust steckt aber I²: (1 : 4)² = 1 : 16.'],
    ['Ein Viertel des Stroms, gleich viel Verlust im Kabel', 'P_v = I² · R_L. Weniger Strom gibt weniger Verlust.'],
    ['Der vierfache Strom, der sechzehnfache Verlust im Kabel', 'Umgekehrt: Aus P = U · I folgt bei 4-facher Spannung ein Viertel des Stroms.'],
    ['Die Hälfte des Stroms, ein Viertel des Verlusts im Kabel', '48 V ist 4-mal 12 V, nicht 2-mal.'],
  ] },
] as const;
const el47 = task({
  id: 'el47', karte: 'verlust', stufe: 2, familie: 'begruenden', title: 'Warum hohe Spannung zum Übertragen?', src: `${AP}133/29–34 und 133/p2, p4 (eigene Werte)`,
  gen: erst<P47>({ P: 200, U: 1, k: 10, R: 0.5, fall: 0, o: ord(5, 5) }, () => ({ ...pick([{ P: 200, U: 1 }, { P: 400, U: 2 }, { P: 500, U: 5 }]), k: pick([4, 5, 10]), R: pick([0.4, 0.5, 0.8]), fall: pick([0, 1] as const), o: ord(5, 5) })),
  text: (p) => `Ein Dorf braucht die Leistung ${le('P = ' + p.P + ' kW')}. Die Leitung hat ${'R_L = ' + fmt(p.R) + ' Ω'} (Hin- und Rückleiter zusammen, Gleichstrom als Vereinfachung). Zuerst überträgt man mit ${sp(p.U + ' kV')}, später mit ${sp(p.U * p.k + ' kV')}. a) Warum nimmt man die hohe Spannung? b) Berechne die Verlustleistung P_v bei ${p.U} kV und bei ${p.U * p.k} kV. ${F47[p.fall].frage}`,
  asks: (p) => {
    const v = (U: number) => ((p.P / U) ** 2 * p.R) / 1000, F = F47[p.fall];
    return [
      W('a) Grund', p.o[0], 'Bei gleicher Leistung fliesst weniger Strom', [
        ['Bei gleicher Leistung fliesst mehr Strom', 'P = U · I: Ist U grösser, wird I für die gleiche Leistung kleiner.'],
        ['Bei hoher Spannung sinkt der Leiterwiderstand', 'R_L hängt von Länge, Querschnitt und Werkstoff ab, nicht von der Spannung.'],
        ['Bei hoher Spannung steigt die Verbraucherleistung', 'Das Dorf braucht gleich viel Leistung wie vorher.'],
        ['Bei gleichem Strom sinkt der Spannungsabfall', 'Bei gleichem Strom wäre U_a = I · R_L gleich gross. Der Strom ändert sich.'],
      ]),
      { k: `b) P_v bei ${p.U} kV`, unit: 'kW', v: v(p.U), d: 2 },
      { k: `b) P_v bei ${p.U * p.k} kV`, unit: 'kW', v: v(p.U * p.k), d: 3 },
      W('c) Antwort', p.o[1], F.r, F.f.map((x): [string, string] => [x[0], x[1]])),
    ];
  },
  fehler: (p) => {
    const v = ((p.P / p.U) ** 2 * p.R) / 1000;
    return [
      { ask: 1, v: (p.U * p.U * 1000) / p.R, msg: 'Die ganze Spannung liegt nicht an der Leitung. Rechne zuerst I = P : U, dann P_v = I² · R_L.' },
      { ask: 2, v: v / p.k, msg: `Der Strom ist ${p.k}-mal kleiner. Im Verlust steckt aber I²: durch ${p.k}² teilen.` },
    ];
  },
  tipps: () => ['Die Leistung für das Dorf bleibt gleich. Was macht dann der Strom, wenn U steigt?', 'I = P : U (kW : kV = A). Verlust in der Leitung: P_v = I² · R_L.', 'Merke: k-fache Spannung → Strom durch k → Verlust durch k².'],
  loesung: (p) => {
    const I1 = p.P / p.U, I2 = I1 / p.k;
    return [
      `a) ${eq('I = P : U')}: Hohe Spannung heisst kleiner Strom. Darum wird ${eq('P_v = I² · R_L')} klein.`,
      `b) ${p.U} kV: ${eq(`${st('I')} = ${p.P} kW : ${p.U} kV = ${st(fmt(I1) + ' A')}`)}, ${eq(`${le('P_v')} = (${fmt(I1)} A)² · ${fmt(p.R)} Ω = ${le(fmt((I1 * I1 * p.R) / 1000, 2) + ' kW')}`)}`,
      `${p.U * p.k} kV: ${eq(`${st('I')} = ${st(fmt(I2) + ' A')}`)}, ${eq(`${le('P_v')} = (${fmt(I2)} A)² · ${fmt(p.R)} Ω = ${le(fmt((I2 * I2 * p.R) / 1000, 3) + ' kW')}`)}. Das ist ${p.k}² = ${p.k * p.k}-mal weniger.`,
      `c) ${F47[p.fall].r}.`,
    ];
  },
});

// ---------- el42: Kleinwasserkraft auf der Alp ----------
type P42 = { V: number; h: number; eta: number; mon: number; U: number; Pb: number };
const r42 = (p: P42) => { const P = pWasser(p.V, p.h, p.eta); return { P, W: (P / 1000) * 24 * 30 * p.mon, I: P / p.U, Vb: (p.Pb * 1000) / (p.eta * g * p.h) }; };
const el42 = task({
  id: 'el42', karte: 'arbeit', stufe: 3, familie: 'kette', title: 'Kleinwasserkraft auf der Alp', src: `${AP}153/29 (eigene Werte)`,
  gen: erst<P42>({ V: 40, h: 18, eta: 0.7, mon: 4, U: 230, Pb: 3 }, () => ({ V: pick([20, 25, 30, 45, 60]), h: pick([12, 15, 25, 30]), eta: pick([0.65, 0.7, 0.75]), mon: pick([3, 4, 5]), U: 230, Pb: pick([1, 1.5, 2]) })),
  draw: (p) => B.alpstrom({ h: `h = ${p.h} m`, V: `${p.V} l/s`, eta: `η = ${fmt(p.eta)}`, U: `${p.U} V` }),
  text: (p) => `Ein Bach soll eine Alp mit Strom versorgen. Turbine und Gleichstromgenerator haben zusammen den Wirkungsgrad η = ${fmt(p.eta)}. Pro Sekunde fliessen ${p.V} Liter durch die Druckleitung (1 l Wasser = 1 kg, g = 9,81 m/s²). Berechne a) die elektrische Leistung P, b) die elektrische Arbeit W in ${p.mon} Monaten zu 30 Tagen bei Dauerbetrieb und c) den Strom I im Generator bei ${sp(p.U + ' V')}. d) Im Herbst braucht die Alp nur noch ${le(fmt(p.Pb) + ' kW')}. Wie viele Liter pro Sekunde muss der Bach dafür mindestens liefern?`,
  asks: (p) => { const r = r42(p); return [{ k: 'a) P', unit: 'kW', v: r.P / 1000, d: 2 }, { k: 'b) W', unit: 'kW·h', v: r.W, d: 0 }, { k: 'c) I', unit: 'A', v: r.I, d: 1 }, { k: 'd) V pro Sekunde', unit: 'l/s', v: r.Vb, d: 1 }]; },
  fehler: (p) => {
    const r = r42(p);
    return [
      { ask: 0, v: r.P / p.eta / 1000, msg: 'Das ist die Leistung des Wassers. Mal η gibt die elektrische Leistung.' },
      { ask: 0, v: r.P / p.eta / p.eta / 1000, msg: 'Hier wird mit η multipliziert: Aus dem Generator kommt weniger, als das Wasser bringt.' },
      { ask: 0, v: r.P / g / 1000, msg: 'Es fehlt g. Die Gewichtskraft des Wassers ist m · g.' },
      { ask: 1, v: (r.P / 1000) * 30 * p.mon, msg: 'Ein Tag hat 24 h. Du hast nur die Tage gezählt.' },
      { ask: 3, v: (p.Pb * 1000 * p.eta) / (g * p.h), msg: 'Rückwärts durch η teilen: Das Wasser muss mehr liefern, als elektrisch herauskommt.' },
    ];
  },
  tipps: () => ['Jede Sekunde sinkt die Wassermasse m um die Höhe h. Das gibt die Leistung m · g · h pro Sekunde.', 'P = η · m · g · h : t. Dann W = P · t in kW und h, I = P : U in W und V.', 'd) Formel nach der Wassermenge umstellen: m : t = P : (η · g · h).'],
  loesung: (p) => {
    const r = r42(p), t = 24 * 30 * p.mon;
    return [
      `Formel ohne Zahlen: ${eq('P = η · (m : t) · g · h')}, ${eq('W = P · t')}, ${eq('I = P : U')}`,
      `a) ${eq(`${le('P')} = ${fmt(p.eta)} · ${p.V} kg/s · 9,81 m/s² · ${p.h} m = ${fmt(r.P)} W = ${le(fmt(r.P / 1000, 2) + ' kW')}`)}`,
      `b) ${eq(`t = ${p.mon} · 30 · 24 h = ${fmt(t)} h`)}, ${eq(`${le('W')} = ${fmt(r.P / 1000, 2)} kW · ${fmt(t)} h = ${le(fmt(r.W) + ' kW·h')}`)}`,
      `c) ${eq(`${st('I')} = ${fmt(r.P)} W : ${p.U} V = ${st(fmt(r.I, 1) + ' A')}`)}`,
      `d) ${eq(`m : t = ${fmt(p.Pb * 1000)} W : (${fmt(p.eta)} · 9,81 m/s² · ${p.h} m) = ${fmt(r.Vb, 1)} kg/s`)}, also ${fmt(r.Vb, 1)} l/s`,
    ];
  },
});

// ---------- el43: Kran, vom Strom zur Hubgeschwindigkeit (umgekehrt) ----------
type P43 = { U: number; I: number; eta: number; m: number; h: number; n: number };
export const r43 = (p: P43, gg = g) => { const Pab = p.U * p.I * p.eta, v = Pab / (p.m * gg); return { Pab, v, t: p.h / v, W: (p.n * p.m * gg * p.h) / p.eta / 3.6e6 }; };
const el43 = task({
  id: 'el43', karte: 'arbeit', stufe: 3, familie: 'umgekehrt', title: 'Hallenkran: Wie schnell hebt er?', src: `${AP}153/27 (umgekehrt gefragt, eigene Werte)`,
  gen: erst<P43>({ U: 440, I: 20, eta: 0.85, m: 500, h: 6, n: 80 }, () => ({ U: pick([220, 440]), I: pick([16, 20, 25]), eta: pick([0.75, 0.8, 0.85]), m: pick([400, 600, 800, 1000]), h: pick([4, 5, 6, 8]), n: pick([50, 80, 120]) })),
  text: (p) => `Der Gleichstrommotor eines Hallenkrans liegt an ${sp('U = ' + p.U + ' V')}. Er darf beim Heben höchstens ${st('I = ' + p.I + ' A')} aufnehmen. Der Antrieb hat den Wirkungsgrad η = ${fmt(p.eta)}. Am Haken hängt eine Last mit ${p.m} kg (g = 9,81 m/s², konstante Geschwindigkeit). a) Welche mechanische Leistung bleibt zum Heben? b) Wie schnell kann der Kran die Last höchstens heben? c) Wie lange dauert ein Hub über ${sp(p.h + ' m')}? d) Pro Tag gibt es ${p.n} solche Hübe. Wie viel elektrische Arbeit in kW·h braucht das Heben?`,
  asks: (p) => { const r = r43(p); return [{ k: 'a) P_2', unit: 'kW', v: r.Pab / 1000, d: 2 }, { k: 'b) v', unit: 'm/s', v: r.v, d: 3 }, { k: 'c) t', unit: 's', v: r.t, d: 2 }, { k: 'd) W', unit: 'kW·h', v: r.W, d: 3, tol: 0.02 }]; },
  fehler: (p) => {
    const r = r43(p);
    return [
      { ask: 0, v: r.Pab / p.eta / 1000, msg: 'Das ist die aufgenommene Leistung U · I. Am Haken kommt nur η davon an.' },
      { ask: 1, v: r.Pab / p.m, msg: 'In Newton rechnen: Gewichtskraft F_G = m · g.' },
      { ask: 3, v: r.W * p.eta, msg: 'Das ist die Hubarbeit an der Last. Aus dem Netz kommt mehr: durch η teilen.' },
      { ask: 3, v: r.W * p.eta * p.eta, msg: 'Durch η teilen, nicht malnehmen. Aus dem Netz kommt mehr, als an der Last ankommt.' },
      { ask: 3, v: r.W / p.n, msg: `Das ist ein einziger Hub. Gefragt sind ${p.n} Hübe.` },
    ];
  },
  tipps: () => ['Rechne in Richtung der Energie: Netz → Motor → Last.', 'P_2 = U · I · η und P_2 = F_G · v. Nach v umstellen.', 'd) W = P · t mit P = U · I und t = Anzahl · Hubzeit. Oder W = n · m · g · h : η. 1 kW·h = 3 600 000 J.'],
  loesung: (p) => {
    const r = r43(p), FG = p.m * g;
    return [
      `Formel ohne Zahlen: ${eq('P_2 = U · I · η')}, ${eq('v = P_2 : (m · g)')}, ${eq('t = h : v')}, ${eq('W = U · I · n · t')}`,
      `a) ${eq(`${le('P_2')} = ${p.U} V · ${p.I} A · ${fmt(p.eta)} = ${fmt(r.Pab)} W = ${le(fmt(r.Pab / 1000, 2) + ' kW')}`)}`,
      `b) ${eq(`F_G = ${p.m} kg · 9,81 m/s² = ${fmt(FG)} N`)}, ${eq(`${le('v')} = ${fmt(r.Pab)} N · m/s : ${fmt(FG)} N = ${le(fmt(r.v, 3) + ' m/s')}`)}`,
      `c) ${eq(`t = ${p.h} m : ${fmt(r.v, 3)} m/s = ${fmt(r.t, 2)} s`)}`,
      `d) ${eq(`${le('W')} = ${fmt((p.U * p.I) / 1000, 2)} kW · ${p.n} · ${fmt(r.t, 2)} s = ${fmt(r.W * 3600)} kJ = ${le(fmt(r.W, 3) + ' kW·h')}`)}`,
      'Kontrolle: Hubarbeit durch η gibt das gleiche Resultat. Mit einer schwereren Last wird der Kran langsamer, die Leistung bleibt gleich.',
    ];
  },
});

// ---------- el44: Starterbatterie, Fläche unter der Treppe ----------
type Tr = [number, number][];
type P44 = { s: Tr; C: number };
const d44 = (p: P44, voll: boolean) => B.diagramm({ titel: 'Entladestrom der Starterbatterie', x: [0, 60, 10], y: [0, 250, 50], xn: 't in s', yn: 'I in A', kurven: [{ pts: B.treppe(p.s) }], fuell: voll });
const el44 = task({
  id: 'el44', karte: 'akku', stufe: 2, familie: 'bild', title: 'Kaltstart: Wie viel Ladung ist weg?', src: `${AP}150/8 (Buchwerte beim ersten Aufruf)`,
  gen: erst<P44>({ s: [[10, 25], [25, 225], [35, 25], [50, 200], [55, 25]], C: 56 }, () => {
    const a = pick([25, 50]), i1 = pick([200, 225, 250]), i2 = pick([150, 175, 200]), t1 = pick([5, 10]), t2 = t1 + pick([10, 15]), t3 = t2 + pick([5, 10]), t4 = t3 + pick([10, 15]);
    return { s: [[t1, a], [t2, i1], [t3, a], [t4, i2], [t4 + 5, a]], C: pick([44, 56, 70]) };
  }),
  draw: (p) => d44(p, false),
  text: (p) => `Ein Auto startet im Winter erst beim zweiten Versuch. Die Heckscheibenheizung läuft dabei die ganze Zeit mit. Das Bild zeigt den Strom aus der Starterbatterie (${p.C} Ah). a) Wie gross ist die entnommene Ladung Q in As? b) Wie viele Ah sind das? c) Wie gross ist der mittlere Strom? d) Wie viel Prozent der Batterieladung sind verbraucht?`,
  asks: (p) => { const Q = ladung(p.s), t = p.s[p.s.length - 1][0]; return [{ k: 'a) Q', unit: 'As', v: Q }, { k: 'b) Q', unit: 'Ah', v: Q / 3600, d: 3 }, { k: 'c) I (Mittel)', unit: 'A', v: Q / t, d: 1 }, { k: 'd) Anteil', unit: '%', v: Q / 36 / p.C, d: 2 }]; },
  fehler: (p) => {
    const Q = ladung(p.s), t = p.s[p.s.length - 1][0], mi = p.s.reduce((a, x) => a + x[1], 0) / p.s.length;
    return [
      { ask: 0, v: Q - p.s[0][1] * (p.s[0][0] + p.s[2][0] - p.s[1][0] + 5), msg: 'Du hast nur die zwei hohen Stufen gezählt. Auch der kleine Strom der Heizung gehört zur Fläche.' },
      { ask: 0, v: Math.max(...p.s.map((x) => x[1])) * t, msg: 'Der grösste Strom fliesst nicht die ganze Zeit. Rechne jede Stufe einzeln.' },
      { ask: 1, v: Q / 60, msg: '1 Ah = 3600 As. Durch 3600 teilen, nicht durch 60.' },
      { ask: 2, v: mi, msg: 'Die Stufen dauern verschieden lang. Der Mittelwert ist Q : t.' },
    ];
  },
  tipps: () => ['Q = I · t ist die Fläche unter der Linie im I-t-Diagramm.', 'Teile die Fläche in fünf Rechtecke: Strom mal Dauer der Stufe. Dann addieren.', '1 Ah = 3600 As. Mittlerer Strom = ganze Ladung : ganze Zeit.'],
  loesung: (p) => {
    const Q = ladung(p.s), t = p.s[p.s.length - 1][0];
    return [
      `Formel ohne Zahlen: ${eq('Q = I_1 · t_1 + I_2 · t_2 + …')} = Fläche unter der Linie`,
      ...p.s.map(([e, I], i) => { const a = i ? p.s[i - 1][0] : 0; return `${a} s bis ${e} s: ${eq(`${I} A · ${e - a} s = ${fmt(I * (e - a))} As`)}`; }),
      `a) Summe: ${eq(`Q = ${fmt(Q)} As`)}`,
      `b) ${eq(`Q = ${fmt(Q)} As : 3600 s/h = ${fmt(Q / 3600, 3)} Ah`)}`,
      `c) ${eq(`${st('I')} = Q : t = ${fmt(Q)} As : ${t} s = ${st(fmt(Q / t, 1) + ' A')}`)}`,
      `d) ${eq(`${fmt(Q / 3600, 3)} Ah : ${p.C} Ah · 100 % = ${fmt(Q / 36 / p.C, 2)} %`)}. Der Strom ist gross, aber nur kurz.`,
    ];
  },
  loesungsbild: (p) => d44(p, true),
});

// ---------- el45: getakteter Strom ----------
type P45 = { was: string; I: number; ein: [number, number][] };
const s45 = (e: [number, number][], I: number): [number, number][] => e.flatMap(([a, b]): [number, number][] => [[a, 0], [a, I], [b, I], [b, 0]]);
const ein45 = (p: P45) => p.ein.reduce((x, [a, b]) => x + b - a, 0);
const d45 = (p: P45, voll: boolean) => { const lk = s45(p.ein, p.I); return B.diagramm({ titel: 'Getakteter Strom', x: [0, 120, 10, 2], y: [0, p.I * 1.25, p.I, 1], xn: 't in s', yn: 'I in A', kurven: [{ pts: [...lk, [120, 0]] }], fuell: voll, h: 310 }); };
const el45 = task({
  id: 'el45', karte: 'arbeit', stufe: 2, familie: 'bild', title: 'Der Regler schaltet ein und aus', src: `${AP}154/37–38 (Buchwerte beim ersten Aufruf)`,
  gen: erst<P45>({ was: 'Ein Bügeleisen', I: 4.55, ein: [[0, 30], [40, 60], [70, 80], [90, 120]] }, () => {
    const [was, I] = pick([['Ein Bügeleisen', 5], ['Ein Lötkolben', 0.2], ['Eine Klebepistole', 0.5], ['Eine Heizplatte', 6.5]] as [string, number][]);
    return { was, I, ein: pick([[[0, 40], [60, 80], [100, 120]], [[0, 30], [50, 60], [80, 90], [110, 120]], [[0, 50], [70, 80], [100, 110]], [[0, 20], [30, 60], [80, 110]]] as [number, number][][]) };
  }),
  draw: (p) => d45(p, false),
  text: (p) => `${p.was} mit Temperaturregler liegt an ${sp('U = 230 V')}. Das Bild zeigt den Strom in den ersten zwei Minuten. a) Wie viele Sekunden ist die Heizung im Ganzen eingeschaltet? b) Wie gross ist die elektrische Arbeit W in diesen zwei Minuten? c) Wie gross ist die mittlere Leistung über die ganzen 120 s?`,
  asks: (p) => { const t = ein45(p), P = 230 * p.I; return [{ k: 'a) t_ein', unit: 's', v: t, exakt: true }, { k: 'b) W', unit: 'kJ', v: (P * t) / 1000, d: 2 }, { k: 'c) P (Mittel)', unit: 'W', v: (P * t) / 120, d: 1 }]; },
  fehler: (p) => {
    const t = ein45(p), P = 230 * p.I;
    return [
      { ask: 0, v: 120 - t, msg: 'Das ist die Zeit ohne Strom. Zähle die Balken, nicht die Lücken.' },
      { ask: 1, v: (P * 120) / 1000, msg: 'In den Pausen fliesst kein Strom. Nur die eingeschaltete Zeit zählt.' },
      { ask: 1, v: P * t, msg: 'Das sind W·s (= J). Für kJ durch 1000 teilen.' },
      { ask: 2, v: P, msg: 'Das ist die Leistung, wenn die Heizung eingeschaltet ist. Verteile W auf 120 s.' },
    ];
  },
  tipps: () => ['Lies bei jedem Balken Anfang und Ende auf der Zeitachse ab.', 'W = U · I · t, aber nur mit der Zeit, in der Strom fliesst. 1 W·s = 1 J.', 'Mittlere Leistung = Arbeit : ganze Zeit.'],
  loesung: (p) => {
    const t = ein45(p), P = 230 * p.I;
    return [
      `Formel ohne Zahlen: ${eq('W = U · I · t_ein')}, ${eq('P_mittel = W : t')}`,
      `a) ${eq(`t_ein = ${p.ein.map(([a, b]) => b - a).join(' + ')} = ${t} s`)}`,
      `b) ${eq(`${le('W')} = 230 V · ${fmt(p.I)} A · ${t} s = ${fmt(P * t)} W·s = ${le(fmt((P * t) / 1000, 2) + ' kJ')}`)}`,
      `c) ${eq(`${le('P')} = ${fmt(P * t)} W·s : 120 s = ${le(fmt((P * t) / 120, 1) + ' W')}`)}. Das sind ${fmt((t / 120) * 100, 0)} % der vollen Leistung von ${fmt(P, 1)} W.`,
    ];
  },
  loesungsbild: (p) => d45(p, true),
});

// ---------- el46: Pulsbreite gesucht (ohne Bild) ----------
type P46 = { U: number; I: number; f: number; W: number };
const el46 = task({
  id: 'el46', karte: 'arbeit', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Gepulste Heizung: Wie lang ist ein Puls?', src: `${AP}154/39–40 (Buchwerte beim ersten Aufruf)`,
  gen: erst<P46>({ U: 35, I: 0.8, f: 5, W: 1200 }, () => { const [U, I] = pick([[24, 1.5], [24, 2], [12, 3], [48, 0.5]]), f = pick([2, 4, 5, 10]), an = pick([0.25, 0.4, 0.5, 0.6, 0.75]); return { U, I, f, W: Math.round(U * I * 60 * an) }; }),
  text: (p) => `Eine Heizwicklung in einem Analysegerät bekommt Gleichstrom in kurzen Pulsen: ${sp('U = ' + p.U + ' V')}, ${st('I = ' + fmt(p.I) + ' A')}, ${p.f} Pulse pro Sekunde. In einer Minute soll sie genau ${le(fmt(p.W) + ' J')} Wärme abgeben. Skizziere zuerst den Strom für 1 s (I nach oben, t nach rechts). a) Wie gross ist die Leistung während eines Pulses? b) Wie viel Energie muss ein einzelner Puls bringen? c) Wie lange muss ein Puls dauern (Pulsbreite)? d) Wie viel Prozent der Zeit ist die Heizung eingeschaltet?`,
  asks: (p) => { const P = p.U * p.I, b = pulsbreite(p.W, p.U, p.I, p.f, 60); return [{ k: 'a) P', unit: 'W', v: P }, { k: 'b) W pro Puls', unit: 'J', v: p.W / (p.f * 60), d: 3 }, { k: 'c) Pulsbreite', unit: 'ms', v: b * 1000, d: 1 }, { k: 'd) Anteil ein', unit: '%', v: b * p.f * 100, d: 1 }]; },
  fehler: (p) => {
    const P = p.U * p.I, b = pulsbreite(p.W, p.U, p.I, p.f, 60);
    return [
      { ask: 1, v: p.W / 60, msg: `Das ist die Energie pro Sekunde. In einer Sekunde sind es ${p.f} Pulse.` },
      { ask: 1, v: p.W / p.f, msg: `Eine Minute hat 60 s. Es sind ${p.f * 60} Pulse.` },
      { ask: 2, v: (p.W / P / 60) * 1000, msg: `Das ist die Einschaltzeit pro Sekunde. Sie verteilt sich auf ${p.f} Pulse.` },
      { ask: 2, v: 1000 / p.f, msg: 'Das ist der Abstand von Puls zu Puls (Periodendauer), nicht die Pulsbreite.' },
      { ask: 2, v: b, msg: '1 s = 1000 ms.' },
    ];
  },
  tipps: (p) => [`Anzahl Pulse in einer Minute: ${p.f} · 60.`, 'Energie pro Puls = ganze Energie : Anzahl Pulse.', 'Pulsbreite = Energie pro Puls : Leistung (J : W = s). Anteil = Pulsbreite : Periodendauer, mit T = 1 : f.'],
  loesung: (p) => {
    const P = p.U * p.I, n = p.f * 60, w = p.W / n, b = w / P;
    return [
      `Formel ohne Zahlen: ${eq('P = U · I')}, ${eq('W_1 = W : (f · t)')}, ${eq('t_ein = W_1 : P')}, ${eq('T = 1 : f')} (W_1 = Energie pro Puls, t = 1 min)`,
      `a) ${eq(`${le('P')} = ${p.U} V · ${fmt(p.I)} A = ${le(fmt(P) + ' W')}`)}`,
      `b) ${eq(`n = ${p.f} 1/s · 60 s = ${n}`)} Pulse, ${eq(`${le('W')} = ${fmt(p.W)} J : ${n} = ${le(fmt(w, 3) + ' J')}`)}`,
      `c) ${eq(`t = ${fmt(w, 3)} J : ${fmt(P)} W = ${fmt(b, 4)} s = ${fmt(b * 1000, 1)} ms`)}`,
      `d) ${eq(`T = 1 : ${p.f} 1/s = ${fmt(1000 / p.f, 0)} ms`)}, ${eq(`${fmt(b * 1000, 1)} ms : ${fmt(1000 / p.f, 0)} ms · 100 % = ${fmt(b * p.f * 100, 1)} %`)}`,
      'Kontrolle: Die Pulsbreite muss kleiner sein als T. Sonst reicht die Leistung nicht.',
    ];
  },
  loesungsbild: (p) => {
    const b = pulsbreite(p.W, p.U, p.I, p.f, 60), e = [...Array(p.f).keys()].map((i): [number, number] => [i / p.f, i / p.f + b]);
    return B.diagramm({ titel: 'Pulse in einer Sekunde', x: [0, 1, 0.1, 2], y: [0, p.I * 1.25, p.I, 1], xn: 't in s', yn: 'I in A', kurven: [{ pts: [...s45(e, p.I), [1, 0]] }], fuell: true, h: 310 });
  },
});

// ---------- el48: Akku laden und entladen ----------
type P48 = { Ul: number; Il: number; tl: number; Ue: number; Ie: number; te: number; I2: number };
const el48 = task({
  id: 'el48', karte: 'akku', stufe: 2, familie: 'kette', title: 'Akku: Wie viel kommt wieder heraus?', src: `${AP}153/33 und 154/34 (Buchwerte beim ersten Aufruf)`,
  gen: erst<P48>({ Ul: 14, Il: 6, tl: 7, Ue: 12, Ie: 4, te: 9, I2: 6 }, () => pick([
    { Ul: 28, Il: 10, tl: 8, Ue: 24, Ie: 8, te: 8.5, I2: 12 }, { Ul: 14, Il: 5, tl: 10, Ue: 12, Ie: 6, te: 7, I2: 3 }, { Ul: 54, Il: 15, tl: 6, Ue: 48, Ie: 20, te: 4, I2: 8 }, { Ul: 13.8, Il: 8, tl: 6, Ue: 12, Ie: 5, te: 8.5, I2: 10 },
  ])),
  text: (p) => `Ein Akku wird geladen und danach bis zum gleichen Zustand wieder entladen. Die Messwerte sind Mittelwerte:<table class="tabelle"><tr><th></th><th>U</th><th>I</th><th>t</th></tr><tr><td>Laden</td><td>${fmt(p.Ul)} V</td><td>${fmt(p.Il)} A</td><td>${fmt(p.tl)} h</td></tr><tr><td>Entladen</td><td>${fmt(p.Ue)} V</td><td>${fmt(p.Ie)} A</td><td>${fmt(p.te)} h</td></tr></table>a) Welche Arbeit nimmt der Akku beim Laden auf? b) Welche Arbeit gibt er ab? c) Wie gross ist der Wirkungsgrad η? d) Nach dem gleichen Laden zieht ein anderes Gerät ${st(p.I2 + ' A')} bei ${fmt(p.Ue)} V. Wie lange läuft es, wenn η gleich bleibt?`,
  asks: (p) => { const a = akku(p.Ul, p.Il, p.tl, p.Ue, p.Ie, p.te); return [{ k: 'a) W_1 (Laden)', unit: 'W·h', v: a.zu, d: 0 }, { k: 'b) W_2 (Entladen)', unit: 'W·h', v: a.ab, d: 0 }, { k: 'c) η', unit: '', v: a.eta, d: 3 }, { k: 'd) t', unit: 'h', v: a.ab / p.Ue / p.I2, d: 2 }]; },
  fehler: (p) => {
    const a = akku(p.Ul, p.Il, p.tl, p.Ue, p.Ie, p.te);
    return [
      { ask: 0, v: p.Il * p.tl, msg: 'Das ist die Ladung in Ah. Für die Arbeit noch mal die Spannung.' },
      { ask: 2, v: 1 / a.eta, msg: 'Umgekehrt: abgegeben durch aufgenommen. η ist immer kleiner als 1.' },
      { ask: 2, v: (p.Ie * p.te) / (p.Il * p.tl), msg: 'Du hast nur die Ladungen (Ah) verglichen. Die Spannung ist beim Laden höher, darum die Arbeiten (W·h) vergleichen.' },
      { ask: 3, v: a.zu / p.Ue / p.I2, msg: 'Du hast die Verluste vergessen. Nur η · W_1 steht zur Verfügung.' },
    ];
  },
  tipps: () => ['W = U · I · t. Mit h statt s gibt es W·h.', 'η = abgegebene Arbeit : aufgenommene Arbeit.', 'd) Verfügbar ist W_2 = η · W_1. Nach t umstellen: t = W_2 : (U · I).'],
  loesung: (p) => {
    const a = akku(p.Ul, p.Il, p.tl, p.Ue, p.Ie, p.te);
    return [
      `Formel ohne Zahlen: ${eq('W = U · I · t')}, ${eq('η = W_2 : W_1')}`,
      `a) ${eq(`${le('W_1')} = ${fmt(p.Ul)} V · ${fmt(p.Il)} A · ${fmt(p.tl)} h = ${le(fmt(a.zu, 0) + ' W·h')}`)}`,
      `b) ${eq(`${le('W_2')} = ${fmt(p.Ue)} V · ${fmt(p.Ie)} A · ${fmt(p.te)} h = ${le(fmt(a.ab, 0) + ' W·h')}`)}`,
      `c) ${eq(`η = ${fmt(a.ab, 0)} W·h : ${fmt(a.zu, 0)} W·h = ${fmt(a.eta, 3)}`)}. Der Rest wird Wärme im Akku.`,
      `d) ${eq(`t = ${fmt(a.ab, 0)} W·h : (${fmt(p.Ue)} V · ${p.I2} A) = ${fmt(a.ab / p.Ue / p.I2, 2)} h`)}`,
    ];
  },
});

// ---------- el49: zwei Batterien parallel oder in Reihe ----------
const el49 = task({
  id: 'el49', karte: 'akku', stufe: 2, familie: 'bild', title: 'Zwei Batterien: parallel oder in Reihe?', src: `${AP}150/10 (eigene Werte, gleiche Batterien)`,
  gen: () => ({ U: pick([12, 12.4, 12.6]), Q: pick([44, 60, 70, 100]), o: ord(4, 4) }),
  draw: (p) => B.batterien({ Q: `${p.Q} Ah`, U: `${fmt(p.U)} V` }),
  text: (p) => `Zwei gleiche Batterien mit je ${sp(fmt(p.U) + ' V')} und ${p.Q} Ah werden einmal nach A und einmal nach B verbunden. a) Welche Schaltung ist was? b) Spannung und c) Ladung bei Schaltung A? d) Spannung und e) Ladung bei Schaltung B? f) Welche Schaltung speichert mehr Energie?`,
  asks: (p) => [
    W('a) Schaltungen', p.o[0], 'A parallel, B in Reihe', [['A in Reihe, B parallel', 'Bei A liegt Plus an Plus und Minus an Minus. Das ist parallel.'], ['A und B parallel', 'Bei B geht der Strom zuerst durch die eine, dann durch die andere Batterie.'], ['A und B in Reihe', 'Bei A teilt sich der Strom auf beide Batterien auf.']]),
    { k: 'b) U bei A', unit: 'V', v: p.U, d: 1 },
    { k: 'c) Q bei A', unit: 'Ah', v: 2 * p.Q },
    { k: 'd) U bei B', unit: 'V', v: 2 * p.U, d: 1 },
    { k: 'e) Q bei B', unit: 'Ah', v: p.Q },
    W('f) Energie', p.o[1], 'Beide speichern gleich viel', [['Schaltung A speichert mehr', 'A hat mehr Ah, aber nur die halbe Spannung von B. U · Q ist gleich.'], ['Schaltung B speichert mehr', 'B hat mehr Spannung, aber nur die halbe Ladung von A. U · Q ist gleich.'], ['Es hängt vom Verbraucher ab', 'Die gespeicherte Energie U · Q steckt in den Batterien. Der Verbraucher ändert sie nicht.']]),
  ],
  fehler: (p) => [
    { ask: 1, v: 2 * p.U, msg: 'Parallel bleibt die Spannung gleich. Beide Pluspole liegen am gleichen Punkt.' },
    { ask: 2, v: p.Q, msg: 'Parallel liefern beide Batterien Strom. Die Ladungen addieren sich.' },
    { ask: 3, v: p.U, msg: 'In Reihe addieren sich die Spannungen.' },
    { ask: 4, v: 2 * p.Q, msg: 'In Reihe fliesst derselbe Strom durch beide. Beide werden gleichzeitig leer.' },
  ],
  tipps: () => ['Fahre mit dem Finger von Plus nach Minus. Gehst du durch eine oder durch zwei Batterien?', 'Parallel: U gleich, Q addieren. In Reihe: U addieren, Q gleich.', 'Energie W = U · Q.'],
  loesung: (p) => [
    'a) A: Plus an Plus, Minus an Minus = parallel. B: Minus der ersten an Plus der zweiten = Reihe.',
    `b) und c) Parallel: ${eq(`${sp('U')} = ${sp(fmt(p.U) + ' V')}`)}, ${eq(`Q = ${p.Q} Ah + ${p.Q} Ah = ${2 * p.Q} Ah`)}`,
    `d) und e) Reihe: ${eq(`${sp('U')} = ${fmt(p.U)} V + ${fmt(p.U)} V = ${sp(fmt(2 * p.U) + ' V')}`)}, ${eq(`Q = ${p.Q} Ah`)}`,
    `f) ${eq(`W = ${fmt(p.U)} V · ${2 * p.Q} Ah = ${fmt(2 * p.U)} V · ${p.Q} Ah = ${fmt(2 * p.U * p.Q, 0)} W·h`)}. Gleich viel.`,
    '<b>Warnung:</b> Nur gleiche Batterien mit gleichem Ladezustand verbinden. Sonst fliessen zwischen ihnen grosse Ausgleichsströme.',
  ],
});

// ---------- el50: Entladekennlinie ----------
type P50 = { Ua: number; Ub: number; t: number; R: number };
const d50 = (p: P50, mittel: boolean) => B.diagramm({ titel: 'Entladekennlinie eines 12-V-Akkus', x: [0, 6, 1], y: [10.8, 12.8, 0.2, 2], xn: 't in h', yn: 'U in V', kurven: [{ pts: [[0, p.Ua], [p.t, p.Ub]], farbe: C.L }], punkte: mittel ? [{ x: p.t / 2, y: (p.Ua + p.Ub) / 2, lot: true, n: 'Mittelwert' }] : [] });
const el50 = task({
  id: 'el50', karte: 'akku', stufe: 3, familie: 'bild', title: 'Entladekennlinie: Ladung aus der Spannung', src: `${AP}150/9 (Buchwerte beim ersten Aufruf)`,
  gen: erst<P50>({ Ua: 12.4, Ub: 11.2, t: 5, R: 0.5 }, () => ({ Ua: pick([12.4, 12.6]), Ub: pick([11, 11.2, 11.4]), t: pick([4, 5, 6]), R: pick([0.8, 1, 2]) })),
  draw: (p) => d50(p, false),
  text: (p) => `Ein Akku speist einen Heizwiderstand mit R = ${fmt(p.R)} Ω, bis die Spannung auf den letzten Wert im Bild gesunken ist. Achtung: Die Spannungsachse beginnt nicht bei null. a) Wie gross ist die mittlere Spannung? b) Wie gross ist der mittlere Strom? c) Welche Ladung hat der Akku abgegeben?`,
  asks: (p) => { const U = (p.Ua + p.Ub) / 2; return [{ k: 'a) U (Mittel)', unit: 'V', v: U, d: 2, tol: 0.008 }, { k: 'b) I (Mittel)', unit: 'A', v: U / p.R, d: 2 }, { k: 'c) Q', unit: 'Ah', v: (U / p.R) * p.t, d: 1 }]; },
  fehler: (p) => { const U = (p.Ua + p.Ub) / 2; return [
    { ask: 1, v: U * p.R, msg: 'Ohmsches Gesetz: I = U : R, nicht mal R.' },
    { ask: 2, v: ((p.Ua - p.Ub) / p.R) * p.t, msg: 'Am Widerstand liegt die ganze Spannung, nicht nur der Unterschied. Die Achse beginnt nicht bei null.' },
    { ask: 2, v: (U / p.R) * p.t * 3600, msg: 'Das sind As. Mit t in h bekommst du direkt Ah.' },
  ]; },
  tipps: () => ['Lies die Spannung am Anfang und am Ende ab. Die Linie ist gerade.', 'Mittelwert bei einer geraden Linie: (Anfang + Ende) : 2.', 'I = U : R, danach Q = I · t.'],
  loesung: (p) => { const U = (p.Ua + p.Ub) / 2, I = U / p.R; return [
    `Abgelesen: Anfang ${sp(fmt(p.Ua) + ' V')}, nach ${p.t} h ${sp(fmt(p.Ub) + ' V')}`,
    `a) ${eq(`${sp('U')} = (${fmt(p.Ua)} V + ${fmt(p.Ub)} V) : 2 = ${sp(fmt(U, 2) + ' V')}`)}`,
    `b) ${eq(`${st('I')} = ${fmt(U, 2)} V : ${fmt(p.R)} Ω = ${st(fmt(I, 2) + ' A')}`)}`,
    `c) ${eq(`Q = I · t = ${fmt(I, 2)} A · ${p.t} h = ${fmt(I * p.t, 1)} Ah`)}`,
  ]; },
  loesungsbild: (p) => d50(p, true),
});

export const AUFGABEN_AP: Task[] = sauber([el40, el47, el41, el45, el42, el43, el46, el49, el44, el48, el50]);
