// Wärme, Abgleich mit dem Arbeitsbuch Physik 2018 (22.12.2026): schwere Aufgaben zu Dehnung, Wärmestrom, Wärmewiderstand und Dämmung.
// Aufgabenlogik nach Arbeitsbuch Physik 5.1, 5.3 und 12.5. Eigene Texte und Bilder.
// Stoffwerte: Tabellenbuch Metall S. 124–125 (α_l, α_V), S. 52 (k), S. 199 (λ Polystyrol-Schaumstoff). Buchwerte des Arbeitsbuchs sind im Text gekennzeichnet.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { WERKSTOFF, type Werkstoff } from '../../maschinen/pressverband/daten';
import * as B from './bilder';
import * as D from './bilder-dehnung';

const AP = 'nach Arbeitsbuch Physik ', TB = 'Tabellenbuch Metall, S. ';
const u = (x: number, e: string, d?: number) => `${fmt(x, d).replace('-', '−')} ${e}`;
const C = (x: number, d?: number) => u(x, '°C', d);
const mm = (x: number) => u(x, 'mm', 3);
const a6 = (a: number) => fmt(a * 1e6, 1);
/** Unterschied t2 − t1 als Text, mit Klammer bei negativem t1 */
const diff = (t2: number, t1: number) => `${fmt(t2).replace('-', '−')} − ${t1 < 0 ? `(−${-t1})` : t1}`;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- Rechenwege (auch für den Test) ----------
/** Längenänderung in der Einheit von len */
export const dehnung = (a: number, len: number, dt: number) => a * len * dt;
/** Spiel Ring auf Zylinder nach Δt: innerer Ring-⌀ minus Zylinder-⌀ */
export const spiel = (d: number, s0: number, aR: number, aZ: number, dt: number) => (d + s0) * (1 + aR * dt) - d * (1 + aZ * dt);
/** Δt, bis das Spiel s erreicht ist */
export const dtSpiel = (d: number, s0: number, s: number, aR: number, aZ: number) => (s - s0) / (aR * (d + s0) - aZ * d);
/** Seillänge aus Spannweite b und Durchhang d (zwei gerade Hälften) */
export const seilLaenge = (b: number, d: number) => 2 * Math.hypot(b / 2, d);
export const durchhang = (len: number, b: number) => Math.sqrt((len / 2) ** 2 - (b / 2) ** 2);
/** Δt, bis die Flüssigkeit den Behälter füllt. aT = α_l des Behälters */
export const dtUeberlauf = (VT: number, VF: number, aV: number, aT: number) => (VT - VF) / (aV * VF - 3 * aT * VT);
/** Wärme in kWh aus Φ = k · A · Δt und Zeit in h */
export const waermeKWh = (k: number, A: number, dt: number, h: number) => (k * A * dt * h) / 1000;
/** Verlustleistung aus Temperaturunterschied und Wärmewiderständen in Reihe */
export const verlust = (dt: number, ...R: number[]) => dt / R.reduce((a, b) => a + b, 0);

/** Arbeitsbuch Physik S. 109 Nr. 17: α_l im Ventiltrieb in 1/K (Buchwerte, im Text so gekennzeichnet) */
export const VT = { nocken: 11.6e-6, stoessel: 16e-6, stange: 20e-6, ventil: 11.2e-6, block: 21e-6 } as const;
const VT_TAB = [['Motorblock (Al-Guss)', '21'], ['Nocken', '11,6'], ['Stössel', '16'], ['Stange', '20'], ['Ventil', '11,2']];
/** Tabellenbuch S. 125: Benzin, α_V in 1/K */
const AV_BENZIN = 0.0011;
/** Tabellenbuch S. 52: Wärmedurchgangskoeffizient k in W/(m² · K) */
const K = [{ n: 'lackiertem Stahlblech', k: 5.5 }, { n: 'rostfreiem Stahlblech', k: 4.5 }, { n: 'Aluminiumblech', k: 12 }, { n: 'Polyester', k: 3.5 }] as const;
/** Tabellenbuch S. 199: Schaumstoff aus Polystyrol, λ in W/(m · K) (gleich im Arbeitsbuch S. 210–211) */
const LA_PS = 0.035;
/** Arbeitsbuch Physik S. 211 Nr. 7: Stahlbeton, λ in W/(m · K) (Buchwert) */
const LA_BETON = 2;

// ---------- wa46 und wa47: Ventilspiel als Kettenmass ----------
interface PV { N: number; St: number; Sa: number; V: number; s: number; t1: number; tM: number; tV: number; o: number[][] }
/** Dehnungen: Block, Steuerung (Nocken + Stössel + Stange), Ventil */
export const ventilDehnung = (p: Omit<PV, 'o' | 's'>) => {
  const d = p.tM - p.t1, n = dehnung(VT.nocken, p.N, d), st = dehnung(VT.stoessel, p.St, d), sa = dehnung(VT.stange, p.Sa, d);
  return { n, st, sa, M: dehnung(VT.block, p.N + p.St + p.Sa, d), S: n + st + sa, V: dehnung(VT.ventil, p.V, p.tV - p.t1) };
};
const vWarm = (p: PV) => { const e = ventilDehnung(p); return p.s + e.M - e.S - e.V; };
const vKalt = (p: PV) => { const e = ventilDehnung(p); return e.V + e.S - e.M; };
const VT_FRAGE = 'Der Kipphebel ist auf beiden Seiten gleich lang.';
const WA46 = task<PV>({
  id: 'wa46', karte: 'dehnung', stufe: 3, familie: 'kette', knobel: true, title: 'Ventilspiel im warmen Motor', src: `${AP}109/17 (α_l: Buchwerte)`,
  gen: erst<PV>({ N: 15, St: 50, Sa: 185, V: 52, s: 0.25, t1: 20, tM: 80, tV: 400, o: ord(3) }, () => {
    for (;;) {
      const p: PV = { N: pick([14, 15, 16, 18]), St: pick([45, 50, 55, 60]), Sa: pick([170, 180, 190, 200, 210]), V: pick([50, 55, 60, 65, 70]), s: pick([0.25, 0.3, 0.35]), t1: 20, tM: pick([70, 80, 90]), tV: pick([350, 400, 450]), o: ord(3) };
      const w = vWarm(p);
      if (w > 0.05 && w < p.s - 0.05) return p;
    }
  }),
  draw: (p) => D.ventil({ s: `Spiel ${fmt(p.s)}`, V: String(p.V), Sa: String(p.Sa), St: String(p.St), N: String(p.N) }),
  text: (p) => `Bei ${C(p.t1)} ist zwischen Kipphebel und Ventil ein Spiel von ${l(mm(p.s))}. Im Betrieb haben Motorblock, Nocken, Stössel und Stange ${C(p.tM)}. Das Ventil hat ${C(p.tV)}. ${VT_FRAGE} Längen: im Bild.${
    tab(['Teil', 'α_l in 10⁻⁶ 1/K (Buchwert)'], VT_TAB)}Um wie viel dehnen sich a) der Motorblock vom Nocken bis zum Kipphebel, b) Nocken, Stössel und Stange zusammen, c) das Ventil? d) Wie gross ist das Spiel im Betrieb? Rechne mit drei Stellen nach dem Komma.`,
  asks: (p) => {
    const e = ventilDehnung(p), w = vWarm(p);
    return [
      { k: 'a) Δl Motorblock', unit: 'mm', v: e.M, d: 3 }, { k: 'b) Δl Steuerung', unit: 'mm', v: e.S, d: 3 }, { k: 'c) Δl Ventil', unit: 'mm', v: e.V, d: 3 },
      { k: 'd) Spiel warm', unit: 'mm', v: w, d: 3, tol: Math.max(0.015, 0.0025 / w) },
      W('e) Wird nur der Motorblock wärmer, wird das Spiel', p.o[0], 'grösser', [['kleiner', 'Der Block hebt den Drehpunkt des Kipphebels an. Der Hebel geht vom Ventil weg.'], ['nicht anders', 'Der Drehpunkt des Kipphebels sitzt am Block. Er wandert mit nach oben.']]),
    ];
  },
  fehler: (p) => {
    const e = ventilDehnung(p), d = p.tM - p.t1;
    return [
      { ask: 0, v: e.M * (p.tM / d), msg: `Δt ist der Unterschied: ${p.tM} − ${p.t1} = ${d} K.` },
      { ask: 0, v: dehnung(VT.block, p.Sa, d), msg: 'Der Block reicht vom Nocken bis zum Kipphebel. Zähle alle drei Längen rechts zusammen.' },
      { ask: 1, v: dehnung(VT.stange, p.N + p.St + p.Sa, d), msg: 'Jedes Teil hat sein eigenes α_l. Rechne jedes Teil einzeln.' },
      { ask: 2, v: dehnung(VT.ventil, p.V, d), msg: `Das Ventil ist viel heisser: Δt = ${p.tV} − ${p.t1} = ${p.tV - p.t1} K.` },
      { ask: 3, v: p.s + e.M - e.S, msg: 'Das Ventil dehnt sich auch. Es wächst dem Kipphebel entgegen.' },
      { ask: 3, v: p.s - e.V, msg: 'Das Ventil allein reicht nicht. Auch Block und Steuerung ändern das Spiel.' },
      { ask: 3, v: p.s + e.M + e.S - e.V, msg: 'Die Steuerung drückt den Kipphebel rechts hoch, links geht er hinunter. Das macht das Spiel kleiner.' },
    ].filter((x) => x.v > 0);
  },
  tipps: () => ['Frag bei jedem Teil: Macht seine Dehnung das Spiel grösser oder kleiner? Block: grösser. Steuerung und Ventil: kleiner.', 'Jedes Teil einzeln: Δl = α_l · l_1 · Δt. Das Ventil hat ein anderes Δt als der Rest.', 'Spiel warm = Spiel kalt + Δl Block − Δl Steuerung − Δl Ventil.'],
  loesung: (p) => {
    const e = ventilDehnung(p), L = p.N + p.St + p.Sa, d = p.tM - p.t1;
    return [
      `${eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`)} und ${eq('s_warm = s_kalt + Δl_Block − Δl_Steuerung − Δl_Ventil')}`,
      `Block und Steuerung: ${eq(`Δt = ${p.tM} − ${p.t1} = ${d} K`)}. Ventil: ${eq(`Δt = ${p.tV} − ${p.t1} = ${p.tV - p.t1} K`)}`,
      `a) ${eq(`l = ${p.N} + ${p.St} + ${p.Sa} = ${L} mm`)}, ${eq(`${l('Δl')} = 21 · 10⁻⁶ · ${L} · ${d} = <b>${mm(e.M)}</b>`)}`,
      `b) Nocken ${mm(e.n)}, Stössel ${mm(e.st)}, Stange ${mm(e.sa)}: zusammen <b>${mm(e.S)}</b>`,
      `c) ${eq(`${l('Δl')} = 11,2 · 10⁻⁶ · ${p.V} · ${p.tV - p.t1} = <b>${mm(e.V)}</b>`)}`,
      `d) ${eq(`s = ${fmt(p.s)} + ${fmt(e.M, 3)} − ${fmt(e.S, 3)} − ${fmt(e.V, 3)} = ${l(`<b>${mm(vWarm(p))}</b>`)}`)}`,
      'e) Der Block hebt den Drehpunkt des Kipphebels an: Das Spiel wird <b>grösser</b>. Das heisse Ventil macht es wieder kleiner. Runde erst am Schluss, sonst stimmt die letzte Stelle nicht.',
    ];
  },
});
const WA47 = task<PV>({
  id: 'wa47', karte: 'dehnung', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Welches Ventilspiel stellt der Mechaniker ein?', src: `${AP}109/18 (α_l: Buchwerte)`,
  gen: erst<PV>({ N: 15, St: 50, Sa: 185, V: 52, s: 0, t1: 18, tM: 70, tV: 450, o: ord(4) }, () => ({ N: pick([14, 16, 18]), St: pick([45, 50, 55, 60]), Sa: pick([170, 180, 190, 200]), V: pick([50, 55, 60, 65, 70]), s: 0, t1: pick([15, 18, 22]), tM: pick([70, 80, 90]), tV: pick([420, 450, 480]), o: ord(4) })),
  text: (p) => `Ein Ventiltrieb: Rechts stehen Nocken, Stössel und Stange übereinander und drücken auf den Kipphebel. Links steht das Ventil mit etwas Spiel unter dem Kipphebel. Der Drehpunkt des Kipphebels sitzt auf dem Motorblock. ${VT_FRAGE}${
    tab(['Teil', 'Länge in mm', 'α_l in 10⁻⁶ 1/K (Buchwert)'], [['Nocken', String(p.N), '11,6'], ['Stössel', String(p.St), '16'], ['Stange', String(p.Sa), '20'], ['Motorblock, Nocken bis Kipphebel', String(p.N + p.St + p.Sa), '21'], ['Ventil', String(p.V), '11,2']])}Im Betrieb haben Block und Steuerung ${C(p.tM)}, das Ventil ${C(p.tV)}. Dann soll das Spiel gerade null sein. Der Motor wird bei ${C(p.t1)} eingestellt. Mach zuerst eine Skizze. a) Um wie viel dehnt sich das Ventil? b) Um wie viel dehnt sich der Block mehr als die Steuerung? c) Welches Spiel muss man kalt einstellen?`,
  asks: (p) => {
    const e = ventilDehnung(p);
    return [
      { k: 'a) Δl Ventil', unit: 'mm', v: e.V, d: 3 }, { k: 'b) Block minus Steuerung', unit: 'mm', v: e.M - e.S, d: 3, tol: 0.0015 / (e.M - e.S) }, { k: 'c) Spiel kalt', unit: 'mm', v: vKalt(p), d: 3 },
      W('d) Das Spiel wird viel zu klein eingestellt. Im warmen Motor', p.o[0], 'schliesst das Ventil nicht ganz', [['öffnet das Ventil nicht mehr', 'Der Kipphebel drückt zu viel, nicht zu wenig. Das Ventil bleibt etwas offen.'], ['klappert der Kipphebel laut', 'Klappern kommt von zu viel Spiel.'], ['ändert sich am Ventil nichts', 'Das Ventil wächst gegen den Kipphebel und wird vom Sitz gedrückt.']]),
    ];
  },
  fehler: (p) => {
    const e = ventilDehnung(p), d = p.tM - p.t1;
    return [
      { ask: 0, v: dehnung(VT.ventil, p.V, d), msg: `Das Ventil hat ${C(p.tV)}, nicht ${C(p.tM)}.` },
      { ask: 0, v: dehnung(VT.ventil, p.V, p.tV), msg: `Δt ist der Unterschied: ${p.tV} − ${p.t1} = ${p.tV - p.t1} K.` },
      { ask: 1, v: e.M, msg: 'Das ist die Dehnung des Blocks. Zieh Nocken, Stössel und Stange ab.' },
      { ask: 1, v: e.S, msg: 'Das ist die Dehnung der Steuerung. Gesucht ist der Unterschied zum Block.' },
      { ask: 2, v: e.V, msg: 'Fast. Der Block dehnt sich mehr als die Steuerung und gibt zusätzlich Spiel. Das darf man abziehen.' },
      { ask: 2, v: e.V + e.M - e.S, msg: 'Falsches Vorzeichen: Der Block macht das Spiel im Betrieb grösser. Darum braucht es kalt weniger.' },
      { ask: 2, v: e.V + e.S, msg: 'Der Block fehlt. Er hebt den Drehpunkt des Kipphebels an.' },
    ];
  },
  tipps: () => ['Skizze: Kipphebel als Waage, Drehpunkt auf dem Block, rechts die Steuerung, links das Ventil mit Spiel.', 'Warm gilt: 0 = Spiel kalt + Δl Block − Δl Steuerung − Δl Ventil. Stelle nach «Spiel kalt» um.', 'Spiel kalt = Δl Ventil − (Δl Block − Δl Steuerung).'],
  loesung: (p) => {
    const e = ventilDehnung(p), L = p.N + p.St + p.Sa, d = p.tM - p.t1;
    return [
      `${eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`)} und ${eq('s_kalt = Δl_Ventil − (Δl_Block − Δl_Steuerung)')}`,
      `a) ${eq(`${l('Δl')} = 11,2 · 10⁻⁶ · ${p.V} · (${p.tV} − ${p.t1}) = <b>${mm(e.V)}</b>`)}`,
      `Block: ${eq(`21 · 10⁻⁶ · ${L} · ${d} = ${mm(e.M)}`)}. Steuerung: ${eq(`${fmt(e.n, 3)} + ${fmt(e.st, 3)} + ${fmt(e.sa, 3)} = ${mm(e.S)}`)}`,
      `b) ${eq(`${fmt(e.M, 3)} − ${fmt(e.S, 3)} = <b>${mm(e.M - e.S)}</b>`)}. So viel Spiel kommt im Betrieb dazu.`,
      `c) ${eq(`s = ${fmt(e.V, 3)} − ${fmt(e.M - e.S, 3)} = ${l(`<b>${mm(vKalt(p))}</b>`)}`)}`,
      'd) Zu wenig Spiel: Das heisse Ventil stösst am Kipphebel an und <b>schliesst nicht ganz</b>. Heisses Gas strömt durch den Spalt und verbrennt den Sitz.',
    ];
  },
  loesungsbild: (p) => D.ventil({ s: `Spiel ${fmt(vKalt(p), 3)}`, V: String(p.V), Sa: String(p.Sa), St: String(p.St), N: String(p.N) }),
});

// ---------- wa48: Ring auf Zylinder ----------
const PAAR: [Werkstoff, Werkstoff][] = [['cuzn', 'stahl'], ['alu', 'stahl'], ['alu', 'guss'], ['cuzn', 'guss']];
const NAME: Partial<Record<Werkstoff, string>> = { cuzn: 'CuZn-Leg.', stahl: 'Stahl', alu: 'Aluminium', guss: 'Gusseisen' };
const TNAME: Partial<Record<Werkstoff, string>> = { cuzn: 'einer CuZn-Legierung (Messing)', stahl: 'unlegiertem Stahl', alu: 'Aluminium', guss: 'Gusseisen' };
interface P48 { w: number; d: number; s0: number; s: number; t1: number; o: number[][] }
const al48 = (p: P48) => PAAR[p.w].map((w) => WERKSTOFF[w].a) as [number, number];
const dt48 = (p: P48) => dtSpiel(p.d, p.s0, p.s, ...al48(p));
const kl48 = (p: P48) => -dtSpiel(p.d, p.s0, 0, ...al48(p));
const WA48 = task<P48>({
  id: 'wa48', karte: 'dehnung', stufe: 3, familie: 'umgekehrt', title: 'Ring und Zylinder aus zwei Werkstoffen', src: `${AP}108/10; α_l: ${TB}124–125`,
  gen: erst<P48>({ w: 0, d: 300, s0: 0.09, s: 0.15, t1: 20, o: ord(3) }, () => {
    for (;;) {
      const p: P48 = { w: pick([0, 1, 2, 3]), d: pick([180, 200, 240, 250, 320, 400]), s0: pick([0.05, 0.06, 0.08, 0.1]), s: 0, t1: 20, o: ord(3) };
      p.s = Math.round((p.s0 + pick([0.05, 0.06, 0.08, 0.1, 0.12])) * 100) / 100;
      if (dt48(p) > 18 && dt48(p) < 120 && kl48(p) < 100) return p;
    }
  }),
  draw: (p) => D.ring({ D: `⌀${fmt(p.d + p.s0, 2)}`, d: `⌀${p.d}`, ring: NAME[PAAR[p.w][0]]!, zyl: NAME[PAAR[p.w][1]]! }),
  text: (p) => `Ein Ring aus ${TNAME[PAAR[p.w][0]]} sitzt bei ${C(p.t1)} lose auf einem Zylinder aus ${TNAME[PAAR[p.w][1]]}. Das Spiel (Unterschied der Durchmesser) ist ${l(u(p.s0, 'mm'))}. Beide Teile werden zusammen wärmer und haben immer die gleiche Temperatur. Hol die Werte α_l aus dem Tabellenbuch. a) Wie ändert sich das Spiel beim Erwärmen? b) Um wie viel K muss man erwärmen, bis das Spiel ${l(u(p.s, 'mm'))} ist? c) Umgekehrt: Um wie viel K darf man ab ${C(p.t1)} abkühlen, bis der Ring klemmt?`,
  asks: (p) => [
    W('a) Das Spiel wird beim Erwärmen', p.o[0], 'grösser', [['kleiner', 'Der Ring hat das grössere α_l. Sein Loch wächst mehr als der Zylinder.'], ['nicht anders', 'Das gilt nur, wenn beide Teile das gleiche α_l haben.']]),
    { k: 'b) Δt Erwärmung', unit: 'K', v: dt48(p), d: 1, tol: 0.02 }, { k: 'c) Δt Abkühlung', unit: 'K', v: kl48(p), d: 1, tol: 0.02 },
  ],
  fehler: (p) => {
    const [r, z] = al48(p), x = p.s - p.s0;
    return [
      { ask: 1, v: x / (r * p.d), msg: 'Der Zylinder wächst mit. Es zählt nur der Unterschied der beiden Dehnungen.' },
      { ask: 1, v: x / ((r + z) * p.d), msg: 'Nicht zusammenzählen: Beide Teile wachsen in die gleiche Richtung. Nimm α_Ring − α_Zylinder.' },
      { ask: 1, v: p.s / ((r - z) * p.d), msg: `${fmt(p.s0)} mm Spiel sind schon da. Es fehlen nur noch ${u(x, 'mm')}.` },
      { ask: 1, v: dt48(p) + p.t1, msg: 'Das ist die Endtemperatur in °C. Gefragt ist die Zunahme in K.' },
      { ask: 2, v: p.s0 / (r * p.d), msg: 'Auch der Zylinder wird kleiner. Nimm α_Ring − α_Zylinder.' },
      { ask: 2, v: p.s / ((r - z) * p.d), msg: `Start ist wieder ${C(p.t1)} mit ${u(p.s0, 'mm')} Spiel.` },
    ];
  },
  tipps: () => ['Welcher Werkstoff dehnt sich mehr? Das Loch im Ring wächst, als wäre es mit Ringwerkstoff gefüllt.', 'Änderung des Spiels = Dehnung Ring − Dehnung Zylinder. Beide haben fast den gleichen Durchmesser.', 'Δt = Änderung des Spiels : ((α_Ring − α_Zylinder) · d). Klemmen heisst: Spiel null.'],
  loesung: (p) => {
    const [r, z] = al48(p), x = p.s - p.s0;
    return [
      `${eq(`${l('Δs')} = (α_Ring − α_Zylinder) · ${l('d')} · Δt`)} umgestellt ${eq(`Δt = ${l('Δs')} : ((α_Ring − α_Zylinder) · ${l('d')})`)}`,
      `Tabellenbuch: Ring ${eq(`α_l = ${a6(r)} · 10⁻⁶ 1/K`)}, Zylinder ${eq(`α_l = ${a6(z)} · 10⁻⁶ 1/K`)}. Unterschied ${eq(`${a6(r - z)} · 10⁻⁶ 1/K`)}`,
      'a) Der Ring dehnt sich mehr: Das Spiel wird <b>grösser</b>.',
      `b) ${eq(`${l('Δs')} = ${fmt(p.s)} − ${fmt(p.s0)} = ${u(x, 'mm')}`)}, ${eq(`Δt = ${fmt(x)} : (${a6(r - z)} · 10⁻⁶ · ${p.d}) = <b>${u(dt48(p), 'K', 1)}</b>`)}`,
      `c) Klemmen: ${eq(`${l('Δs')} = ${u(p.s0, 'mm')}`)}, ${eq(`Δt = ${fmt(p.s0)} : (${a6(r - z)} · 10⁻⁶ · ${p.d}) = <b>${u(kl48(p), 'K', 1)}</b>`)}. Das wären ${C(p.t1 - kl48(p), 0)}.`,
      'Merke: Hat der Ring das grössere α_l, wird er warm loser und kalt fester.',
    ];
  },
});

// ---------- wa49: Seil mit Durchhang ----------
const AS = WERKSTOFF.stahl.a;
interface P49 { b: number; d: number; t1: number; t2: number; t3: number }
const l49 = (p: P49, t: number) => seilLaenge(p.b, p.d) * (1 + AS * (t - p.t1));
const WA49 = task<P49>({
  id: 'wa49', karte: 'dehnung', stufe: 3, familie: 'kette', knobel: true, title: 'Hoflampe am Stahlseil: Durchhang im Sommer', src: `${AP}108/11; α_l: ${TB}125`,
  gen: erst<P49>({ b: 20, d: 0.4, t1: -20, t2: 22, t3: 32 }, () => ({ b: pick([16, 18, 24, 25, 30]), d: pick([0.3, 0.35, 0.45, 0.5]), t1: pick([-10, -15, -20]), t2: pick([15, 18, 20]), t3: pick([30, 35, 40]) })),
  draw: (p) => D.seil({ b: `b = ${p.b} m`, d: 'd' }),
  text: (p) => `Zwischen zwei Hallen hängt eine Lampe in der Mitte an einem Seil aus unlegiertem Stahl. Im Winter, bei ${C(p.t1)}, soll der Durchhang ${l(`d = ${u(p.d, 'm')}`)} sein. Die beiden Seilhälften sind gerade. Die Dehnung durch das Gewicht zählt nicht. α_l steht im Tabellenbuch. a) Wie lang ist das Seil bei ${C(p.t1)}? b) Es wird bei ${C(p.t2)} montiert. Welche Länge muss man dann abmessen? c) Wie gross ist der Durchhang im Sommer bei ${C(p.t3)}? Rechne die Längen in m auf mindestens 4 Stellen nach dem Komma.`,
  asks: (p) => {
    const a = l49(p, p.t1), b = l49(p, p.t2);
    return [{ k: 'a) l im Winter', unit: 'm', v: a, d: 3, tol: 0.0006 / a }, { k: 'b) l bei der Montage', unit: 'm', v: b, d: 3, tol: 0.0006 / b }, { k: 'c) Durchhang im Sommer', unit: 'm', v: durchhang(l49(p, p.t3), p.b), d: 3 }];
  },
  fehler: (p) => {
    const L = l49(p, p.t1), l3 = l49(p, p.t3);
    return [
      { ask: 0, v: L / 2, msg: 'Das ist nur eine Hälfte. Das Seil hat zwei davon.' },
      { ask: 0, v: 2 * Math.hypot(p.b, p.d), msg: 'Im Dreieck liegt nur die halbe Breite: b : 2.' },
      { ask: 0, v: p.b, msg: 'Das ist der Abstand der Hallen. Das Seil hängt schräg und ist etwas länger.' },
      { ask: 1, v: L * (1 + AS * p.t2), msg: `Δt = ${diff(p.t2, p.t1)} = ${p.t2 - p.t1} K. Minus und Minus gibt Plus.` },
      { ask: 1, v: L * (1 - AS * (p.t2 - p.t1)), msg: 'Es wird wärmer. Das Seil wird länger, nicht kürzer.' },
      { ask: 2, v: p.d + l3 - L, msg: 'Der Durchhang wächst viel mehr als das Seil. Rechne nochmals mit Pythagoras.' },
      { ask: 2, v: Math.sqrt(l3 ** 2 - p.b ** 2), msg: 'Nimm die halbe Seillänge und die halbe Breite.' },
      { ask: 2, v: durchhang(l49(p, p.t2), p.b), msg: `Das ist der Durchhang bei ${C(p.t2)}.` },
    ];
  },
  tipps: () => ['Zeichne die rechte Hälfte: ein rechtwinkliges Dreieck. Das halbe Seil ist die längste Seite.', 'Halbes Seil: Wurzel aus ((b : 2)² + d²). Dann die Dehnung: l_2 = l_1 · (1 + α_l · Δt).', 'c) Pythagoras umgekehrt: d = Wurzel aus ((l : 2)² − (b : 2)²). Die Breite b bleibt gleich.'],
  loesung: (p) => {
    const L = l49(p, p.t1), l2 = l49(p, p.t2), l3 = l49(p, p.t3), f4 = (x: number) => fmt(x, 4);
    return [
      eq(`${l('l')} = 2 · √((${l('b')} : 2)² + ${l('d')}²)`),
      `Dehnung dazu: ${eq(`${l('l_2')} = ${l('l_1')} + α_l · ${l('l_1')} · Δt = ${l('l_1')} · (1 + α_l · Δt)`)}`,
      `a) ${eq(`${l('l')} : 2 = √(${fmt(p.b / 2)}² + ${fmt(p.d)}²) = ${u(L / 2, 'm', 4)}`)}, also ${eq(`${l('l')} = <b>${u(L, 'm', 3)}</b>`)}`,
      `b) ${eq(`Δt = ${diff(p.t2, p.t1)} = ${p.t2 - p.t1} K`)}, ${eq(`${l('l')} = ${f4(L)} · (1 + 11,9 · 10⁻⁶ · ${p.t2 - p.t1}) = <b>${u(l2, 'm', 3)}</b>`)}`,
      `c) ${eq(`Δt = ${diff(p.t3, p.t1)} = ${p.t3 - p.t1} K`)}, ${eq(`${l('l')} = ${u(l3, 'm', 4)}`)}`,
      eq(`${l('d')} = √((${f4(l3)} : 2)² − ${fmt(p.b / 2)}²) = ${l(`<b>${u(durchhang(l3, p.b), 'm', 3)}</b>`)}`),
      `Das Seil wird nur ${u((l3 - L) * 1000, 'mm', 0)} länger. Der Durchhang wächst aber um ${u((durchhang(l3, p.b) - p.d) * 1000, 'mm', 0)}.`,
    ];
  },
  loesungsbild: (p) => D.seil({ b: `b = ${p.b} m`, d: `d = ${u(p.d, 'm')}`, halb: { b2: 'b : 2', l2: 'l : 2' } }),
});

// ---------- wa50: zu früh gerundet ----------
interface P50 { L: number; d: number; t1: number; t2: number; o: number[][] }
const r50 = (p: P50, st: number) => {
  const r = (x: number) => (st ? Math.round(x * st) / st : x);
  const b = r(2 * Math.sqrt((p.L / 2) ** 2 - p.d ** 2)), l2 = r(p.L * (1 + AS * (p.t2 - p.t1)));
  return { b, l2, d2: l2 > b ? durchhang(l2, b) : 0 };
};
const WA50 = task<P50>({
  id: 'wa50', karte: 'dehnung', stufe: 3, familie: 'fehler', title: 'Seil im Winter: Zu früh gerundet', src: `${AP}108/12; α_l: ${TB}125`,
  gen: erst<P50>({ L: 40, d: 0.7, t1: 21, t2: -20, o: ord(4) }, () => {
    for (;;) {
      const p: P50 = { L: pick([24, 28, 32, 36, 44, 50]), d: pick([0.6, 0.65, 0.75, 0.8, 0.9]), t1: pick([18, 20, 22]), t2: pick([-10, -15, -20]), o: ord(4) };
      const g = r50(p, 0).d2, f = r50(p, 100);
      if (f.l2 >= f.b && Number.isFinite(g) && g > 0.2 && Math.abs(f.d2 - g) / g > 0.15) return p;
    }
  }),
  text: (p) => {
    const f = r50(p, 100), dt = p.t1 - p.t2;
    return `Eine Lampe hängt in der Mitte an einem ${l(u(p.L, 'm'))} langen Seil aus unlegiertem Stahl (${eq('α_l = 11,9 · 10⁻⁶ 1/K')}). Bei ${C(p.t1)} ist der Durchhang ${l(u(p.d, 'm'))}. Jemand rechnet den Durchhang bei ${C(p.t2)} so:<br>1. ${eq(`b = 2 · √(${fmt(p.L / 2)}² − ${fmt(p.d)}²) = ${fmt(f.b, 2)} m`)}<br>2. ${eq(`l_2 = ${p.L} m · (1 − 11,9 · 10⁻⁶ · ${dt}) = ${fmt(f.l2, 2)} m`)}<br>3. ${eq(`d_2 = √((${fmt(f.l2, 2)} : 2)² − (${fmt(f.b, 2)} : 2)²) = ${fmt(f.d2, 2)} m`)}<br>Das Resultat ist falsch. Mach eine Skizze und finde den Fehler. Rechne dann richtig.`;
  },
  asks: (p) => {
    const g = r50(p, 0).d2;
    return [
      W('a) Was ist falsch?', p.o[0], 'Zeilen 1 und 2: zu früh gerundet', [['Zeile 1: Pythagoras falsch umgestellt', 'Die Formel stimmt: halbe Breite² = halbes Seil² − Durchhang².'], ['Zeile 2: Vorzeichen der Dehnung falsch', 'Es wird kälter, das Seil wird kürzer. Das Minus stimmt.'], ['Zeile 3: Länge und Breite vertauscht', 'Das Seil ist die längste Seite. Es steht richtig vorne.']]),
      { k: 'b) d_2 richtig', unit: 'm', v: g, d: 3 }, { k: 'c) Die Lampe hebt sich um', unit: 'm', v: p.d - g, d: 3 },
    ];
  },
  fehler: (p) => {
    const g = r50(p, 0).d2, f = r50(p, 100).d2, m = r50(p, 1000).d2;
    return [
      ...(f > 0 ? [{ ask: 1, v: f, msg: 'Das ist das falsche Resultat aus dem Text. Rechne ohne zu runden.' }] : []),
      { ask: 1, v: m, msg: 'Fast. Auch auf mm runden ist hier zu grob. Lass alle Stellen im Rechner stehen.' },
      { ask: 1, v: 2 * g, msg: 'Nimm die halbe Seillänge und die halbe Breite.' },
      { ask: 2, v: g, msg: `Das ist der neue Durchhang. Gefragt ist der Unterschied zu ${u(p.d, 'm')}.` },
      { ask: 2, v: p.L * AS * (p.t1 - p.t2), msg: 'So viel wird das Seil kürzer. Die Lampe hebt sich viel mehr.' },
    ];
  },
  tipps: () => ['Seil und Breite sind fast gleich lang. Der kleine Unterschied entscheidet über den Durchhang.', 'Schau die Formeln an: Sie stimmen alle. Was passiert mit den Zahlen?', 'Rechne mit allen Stellen im Rechner weiter (Speicher oder Klammern). Runde nur d_2 am Schluss.'],
  loesung: (p) => {
    const g = r50(p, 0), f = r50(p, 100);
    return [
      `${eq(`${l('d_2')} = √((${l('l_2')} : 2)² − (${l('b')} : 2)²)`)} und ${eq(`${l('l_2')} = ${l('l_1')} · (1 + α_l · Δt)`)}`,
      `a) Die Formeln stimmen. Aber b und l_2 wurden auf cm gerundet: ${fmt(f.b, 2)} m und ${fmt(f.l2, 2)} m. <b>Der Unterschied ist nur Millimeter gross</b> und geht beim Runden verloren.`,
      `Mit allen Stellen: ${eq(`${l('b')} = ${u(g.b, 'm', 5)}`)}, ${eq(`${l('l_2')} = ${u(g.l2, 'm', 5)}`)}`,
      `b) ${eq(`${l('d_2')} = √(${fmt(g.l2 / 2, 5)}² − ${fmt(g.b / 2, 5)}²) = ${l(`<b>${u(g.d2, 'm', 3)}</b>`)}`)}`,
      `c) ${eq(`${fmt(p.d)} − ${fmt(g.d2, 3)} = <b>${u(p.d - g.d2, 'm', 3)}</b>`)}`,
      'Merke: Zwischenresultate nie runden, wenn danach zwei fast gleiche Zahlen voneinander abgezogen werden.',
    ];
  },
  loesungsbild: (p) => D.seil({ b: 'b', d: 'd_2', halb: { b2: 'b : 2', l2: 'l_2 : 2' } }),
});

// ---------- wa51: Kanister und Benzin dehnen sich beide ----------
interface P51 { V: number; F: number; t1: number; o: number[][] }
const dt51 = (p: P51) => dtUeberlauf(p.V, p.F, AV_BENZIN, AS);
const WA51 = task<P51>({
  id: 'wa51', karte: 'dehnung', stufe: 3, familie: 'umgekehrt', title: 'Wann läuft der Kanister über?', src: `${AP}109/22; α_V, α_l: ${TB}125`,
  gen: erst<P51>({ V: 20, F: 19.5, t1: 12, o: ord(3) }, () => {
    const V = pick([5, 10, 20, 60]);
    return { V, F: Math.round(V * pick([0.96, 0.97, 0.98]) * 100) / 100, t1: pick([5, 8, 10, 14]), o: ord(3) };
  }),
  text: (p) => `Ein Kanister aus Stahlblech (unlegiert) fasst genau ${l(u(p.V, 'l'))}. Bei ${C(p.t1)} werden ${l(u(p.F, 'l'))} Benzin eingefüllt. Dann steht er offen in der Sonne. Benzin und Kanister werden gleich warm, und beide dehnen sich aus. Hol α_V von Benzin und α_l von Stahl aus dem Tabellenbuch. a) Wie gross ist α_V für den Stahlkanister? b) Um wie viel K darf es wärmer werden, bis das Benzin überläuft? c) Welche Temperatur ist das?`,
  asks: (p) => [
    { k: 'a) α_V Stahl', unit: '10⁻⁶ 1/K', v: 3 * AS * 1e6, d: 1 }, { k: 'b) Δt', unit: 'K', v: dt51(p), d: 1 }, { k: 'c) Temperatur', unit: '°C', v: p.t1 + dt51(p), d: 1 },
    W('d) Ein Kanister aus Aluminium läuft', p.o[0], 'etwas später über', [['etwas früher über', 'Aluminium dehnt sich mehr als Stahl. Der Kanister bekommt mehr Platz.'], ['gleich schnell über', 'Aluminium hat etwa das doppelte α_l von Stahl. Der Kanister wächst mehr.']]),
  ],
  fehler: (p) => [
    { ask: 0, v: AS * 1e6, msg: 'Das ist α_l. Für das Volumen gilt α_V = 3 · α_l.' },
    { ask: 1, v: (p.V - p.F) / (AV_BENZIN * p.F), msg: 'Der Kanister wächst auch. Zieh seine Volumenzunahme ab.' },
    { ask: 1, v: (p.V - p.F) / (AV_BENZIN * p.F + 3 * AS * p.V), msg: 'Der Kanister gibt mehr Platz. Seine Zunahme musst du abziehen, nicht dazuzählen.' },
    { ask: 1, v: p.t1 + dt51(p), msg: 'Das ist die Endtemperatur. Gefragt ist zuerst der Unterschied.' },
    { ask: 2, v: dt51(p), msg: `Das ist Δt. Dazu kommt die Starttemperatur ${C(p.t1)}.` },
  ],
  tipps: () => ['Überlaufen heisst: Volumen des Benzins = Volumen des Kanisters.', 'Freier Platz = Zunahme Benzin − Zunahme Kanister. Tabellenbuch: Benzin α_V = 0,0011 1/K, Stahl α_l = 0,000 0119 1/K.', 'Klammere Δt aus: Δt = (V_K − V_B) : (α_V,B · V_B − α_V,K · V_K).'],
  loesung: (p) => {
    const b = AV_BENZIN * p.F, k = 3 * AS * p.V;
    return [
      `${eq('V_K + α_K · V_K · Δt = V_B + α_B · V_B · Δt')} umgestellt ${eq('Δt = (V_K − V_B) : (α_B · V_B − α_K · V_K)')}`,
      `a) ${eq(`α_K = 3 · α_l = 3 · 11,9 · 10⁻⁶ = <b>35,7 · 10⁻⁶ 1/K</b>`)}`,
      `Pro K: Benzin ${eq(`0,0011 · ${fmt(p.F)} = ${u(b, 'l', 5)}`)}, Kanister ${eq(`35,7 · 10⁻⁶ · ${p.V} = ${u(k, 'l', 5)}`)}`,
      `b) ${eq(`Δt = (${p.V} − ${fmt(p.F)}) : (${fmt(b, 5)} − ${fmt(k, 5)}) = <b>${u(dt51(p), 'K', 1)}</b>`)}`,
      `c) ${eq(`t = ${p.t1} + ${fmt(dt51(p), 1)} = <b>${C(p.t1 + dt51(p), 1)}</b>`)}. In der Sonne ist das schnell erreicht. Darum füllt man Kanister nie ganz.`,
      'd) Aluminium hat das grössere α_l. Der Kanister wächst mehr, das Benzin läuft <b>etwas später</b> über.',
    ];
  },
  loesungsbild: (p) => B.tank({ v1: `${u(p.F, 'l')}, ${C(p.t1)}`, v2: `voll, ${C(p.t1 + dt51(p), 1)}` }),
});

// ---------- wa52: Schätzen ----------
const OBJ = [
  { n: 'Eine Kranbahn aus Stahl ist 60 m lang. Zwischen Winter und Sommer liegen 50 K.', L: 60000, dt: 50, w: '60 · 1,2 mm · 0,5', r: '36 mm' },
  { n: 'Eine Stahlwelle ist 500 mm lang. Im Betrieb wird sie um 40 K wärmer.', L: 500, dt: 40, w: '0,5 · 1,2 mm · 0,4', r: '0,24 mm' },
  { n: 'Eine Dampfleitung aus Stahl ist 20 m lang. Sie wird um 150 K wärmer.', L: 20000, dt: 150, w: '20 · 1,2 mm · 1,5', r: '36 mm' },
  { n: 'Ein Stahllineal ist 300 mm lang. Es wird in der Hand um 10 K wärmer.', L: 300, dt: 10, w: '0,3 · 1,2 mm · 0,1', r: '0,036 mm' },
  { n: 'Eine Stahlbrücke ist 100 m lang. Zwischen Winter und Sommer liegen 60 K.', L: 100000, dt: 60, w: '100 · 1,2 mm · 0,6', r: '72 mm' },
] as const;
const WA52 = task<{ i: number; o: number[][] }>({
  id: 'wa52', karte: 'dehnung', stufe: 1, familie: 'schaetzen', title: 'Dehnung im Kopf schätzen', src: `Kreativ · Schätzen (α_l: ${TB}124–125)`,
  gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: ord(5, 5, 3) }),
  text: (p) => `Mit einer Merkzahl kannst du jede Dehnung im Kopf prüfen. Rechne ohne Taschenrechner. a) Um wie viel wird 1 m Stahl (unlegiert) länger, wenn er 100 K wärmer wird? b) ${OBJ[p.i].n} Schätze die Längenänderung. c) Das gleiche Teil wäre aus Aluminium.`,
  asks: (p) => {
    const x = parseFloat(OBJ[p.i].r.replace(',', '.')), f = (y: number) => u(y, 'mm', 5), zu = (n: number) => (n > 1 ? `Zu gross, Faktor ${n}.` : `Zu klein, Faktor ${1 / n}.`);
    const r = (m: number) => Math.round(m * 1e6) / 1e6;
    return [
      W('a) 1 m Stahl, 100 K', p.o[0], '1,2 mm', [[f(0.012), zu(0.01)], [f(0.12), zu(0.1)], [f(12), zu(10)], [f(120), zu(100)]]),
      W('b) Schätzung', p.o[1], f(x), [0.01, 0.1, 10, 100].map((m) => [f(r(x * m)), `${zu(m)} Rechne: ${OBJ[p.i].w}.`] as [string, string])),
      W('c) Aluminium dehnt sich', p.o[2], 'etwa doppelt so viel', [['etwa halb so viel', 'Umgekehrt: α_l von Aluminium ist 23,8, von Stahl 11,9 (in 10⁻⁶ 1/K).'], ['etwa gleich viel', 'α_l von Aluminium ist 23,8, von Stahl 11,9 (in 10⁻⁶ 1/K).']]),
    ];
  },
  tipps: () => ['α_l von Stahl ist rund 0,000 012 1/K. Mal 1000 mm und mal 100 K.', 'Merkzahl: 1 m, 100 K, 1,2 mm. Dann mal Länge in m und mal (Δt : 100).', 'Aluminium hat α_l = 0,000 0238 1/K. Vergleiche mit Stahl.'],
  loesung: (p) => [
    eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`),
    `a) ${eq('0,000 012 · 1000 mm · 100 = <b>1,2 mm</b>')}. Das ist die Merkzahl für Stahl.`,
    `b) ${eq(`${OBJ[p.i].w} = <b>${OBJ[p.i].r}</b>`)}`,
    'c) 23,8 ist doppelt so viel wie 11,9: <b>etwa doppelt so viel</b>.',
    'So merkst du sofort, wenn beim Rechnen das Komma falsch sitzt.',
  ],
});

// ---------- wa53: Schaltschrank, Φ und kWh pro Tag ----------
interface P53 { i: number; b: number; h: number; t: number; ti: number; ta: number }
const A53 = (p: P53) => (2 * p.b * p.h + 2 * p.t * p.h + p.b * p.t) / 1e6;
const f53 = (p: P53) => K[p.i].k * A53(p) * (p.ti - p.ta);
const WA53 = task<P53>({
  id: 'wa53', karte: 'strom', stufe: 2, familie: 'kette', title: 'Schaltschrank: Watt und Kilowattstunden', src: `${AP}210, Beispiel 2, und 211/8; k: ${TB}52`,
  gen: () => ({ i: pick([0, 1, 2, 3]), b: pick([600, 800, 1000, 1200]), h: pick([1800, 2000]), t: pick([400, 500, 600]), ti: pick([35, 38, 40, 45]), ta: pick([18, 20, 22, 25]) }),
  text: (p) => `Ein Schaltschrank aus ${K[p.i].n} ist ${l(`${p.b} mm`)} breit, ${l(`${p.h} mm`)} hoch und ${l(`${p.t} mm`)} tief. Er steht frei auf dem Boden. Durch den Boden geht keine Wärme. Innen sind dauernd ${C(p.ti)}, aussen ${C(p.ta)}. Der Wärmedurchgangskoeffizient k steht im Tabellenbuch. Mach eine Skizze. a) Wie gross ist die Fläche, die Wärme abgibt? b) Wie gross ist der Wärmestrom? c) Wie viele kWh sind das an einem Tag (24 h)? d) Nach wie vielen Stunden ist 1 kWh hinausgeflossen?`,
  asks: (p) => [{ k: 'a) A', unit: 'm²', v: A53(p), d: 2 }, { k: 'b) Φ', unit: 'W', v: f53(p) }, { k: 'c) Q in 24 h', unit: 'kWh', v: waermeKWh(K[p.i].k, A53(p), p.ti - p.ta, 24) }, { k: 'd) Zeit für 1 kWh', unit: 'h', v: 1000 / f53(p), d: 2 }],
  fehler: (p) => {
    const F = f53(p), A = A53(p), bo = (p.b * p.t) / 1e6;
    return [
      { ask: 0, v: A + bo, msg: 'Der Boden zählt nicht. Es sind nur 5 Flächen.' },
      { ask: 0, v: A - bo, msg: 'Das Dach fehlt.' },
      { ask: 0, v: (p.b * p.h + p.t * p.h + p.b * p.t) / 1e6, msg: 'Vorne und hinten, links und rechts: Diese Flächen gibt es je zweimal.' },
      { ask: 1, v: K[p.i].k * A * p.ti, msg: `Nur der Unterschied zählt: ${p.ti} − ${p.ta} = ${p.ti - p.ta} K.` },
      { ask: 2, v: F * 24, msg: 'Das sind Wh. Für kWh durch 1000.' },
      { ask: 2, v: F / 1000, msg: 'Das ist die Wärme in einer Stunde. Ein Tag hat 24 h.' },
      { ask: 2, v: (F * 86400) / 1e6, msg: 'Das sind MJ. 1 kWh = 3,6 MJ.' },
      { ask: 3, v: F / 1000, msg: 'Kehrwert: Zeit = Wärme : Wärmestrom.' },
    ];
  },
  tipps: () => ['Skizze: Kasten mit 5 Flächen (vorne, hinten, links, rechts, Dach). Rechne in m.', 'Φ = k · A · Δt. Tabellenbuch: Kühlung von Schaltschränken bzw. Wärmedurchgang, Werte k.', 'Watt mal Stunden gibt Wh. 1000 Wh = 1 kWh. Zeit = 1000 Wh : Φ.'],
  loesung: (p) => {
    const A = A53(p), F = f53(p), m = (x: number) => fmt(x / 1000);
    return [
      `${eq(`${v('Φ')} = k · A · Δt`)} und ${eq(`${v('Q')} = ${v('Φ')} · t`)}`,
      `a) ${eq(`A = 2 · ${m(p.b)} · ${m(p.h)} + 2 · ${m(p.t)} · ${m(p.h)} + ${m(p.b)} · ${m(p.t)} = <b>${u(A, 'm²', 2)}</b>`)}`,
      `b) Tabellenbuch: ${eq(`k = ${fmt(K[p.i].k)} W/(m² · K)`)}. ${eq(`${v('Φ')} = ${fmt(K[p.i].k)} · ${fmt(A, 2)} · (${p.ti} − ${p.ta}) = ${v(`<b>${u(F, 'W', 0)}</b>`)}`)}`,
      `c) ${eq(`${v('Q')} = ${u(F, 'W', 0)} · 24 h = ${u(F * 24, 'Wh', 0)} = ${v(`<b>${u((F * 24) / 1000, 'kWh')}</b>`)}`)}`,
      `d) ${eq(`t = ${v('Q')} : ${v('Φ')} = 1000 Wh : ${u(F, 'W', 0)} = <b>${u(1000 / F, 'h', 2)}</b>`)}`,
      'Diese Wärme kommt vom Strom der Geräte im Schrank. Watt ist die Wärme pro Zeit, Kilowattstunde ist die Menge.',
    ];
  },
  loesungsbild: (p) => B.schrank({ ti: C(p.ti), ta: C(p.ta), A: u(A53(p), 'm²', 2), phi: `Φ = ${u(f53(p), 'W', 0)}` }),
});

// ---------- wa54: Wärmewiderstände in Reihe ----------
interface P54 { tj: number; tu: number; G: number; P: number; K: number; o: number[][] }
const R54 = (p: P54) => p.G + p.P + p.K;
const P54v = (p: P54) => verlust(p.tj - p.tu, p.G, p.P, p.K);
const KW = 'K/W';
const WA54 = task<P54>({
  id: 'wa54', karte: 'uebertragen', stufe: 3, familie: 'kette', title: 'Wärmewiderstände in Reihe: Transistor kühlen', src: `${AP}114/11 und 114/12`,
  gen: erst<P54>({ tj: 200, tu: 25, G: 1.5, P: 0, K: 0.75, o: ord(3) }, () => ({ tj: pick([125, 150, 175]), tu: pick([25, 30, 35, 40]), G: pick([1, 1.2, 1.5, 2]), P: pick([0.2, 0.3, 0.5]), K: pick([1.8, 2.5, 3, 4]), o: ord(3) })),
  draw: (p) => D.kuehlkette({ tj: `Chip: ${C(p.tj)}`, tu: `Luft: ${C(p.tu)}`, tg: 'Gehäuse: t_G = ?', G: `R_thG = ${fmt(p.G)}`, P: p.P ? `R_thP = ${fmt(p.P)}` : undefined, K: `R_thK = ${fmt(p.K)}`, Pv: 'P = ?' }),
  text: (p) => `Im Chip eines Transistors entsteht Wärme. Sie fliesst durch das Gehäuse${p.P ? ', die Wärmeleitpaste' : ''} und den Kühlkörper in die Luft. Der <b>Wärmewiderstand</b> R_th sagt, wie viel K Unterschied es pro Watt braucht. Einheit K/W: ${eq(`R_thG = ${fmt(p.G)}`)} (Chip–Gehäuse), ${p.P ? `${eq(`R_thP = ${fmt(p.P)}`)} (Paste), ` : ''}${eq(`R_thK = ${fmt(p.K)}`)} (Kühlkörper–Luft). Der Chip darf höchstens ${C(p.tj)} heiss werden, die Luft hat ${C(p.tu)}. a) Wie gross ist der ganze Wärmewiderstand? b) Welche Verlustleistung P ist höchstens erlaubt? c) Wie warm ist dann das Gehäuse?`,
  asks: (p) => [
    { k: 'a) R_th', unit: KW, v: R54(p), d: 2 }, { k: 'b) P', unit: 'W', v: P54v(p), d: 1 }, { k: 'c) t_G', unit: '°C', v: p.tj - p.G * P54v(p), d: 1 },
    W('d) Vergleich mit dem Stromkreis (U = R · I): Δt entspricht', p.o[0], 'der Spannung U', [['dem Strom I', 'Fliessen tut die Wärme. Dem Strom I entspricht die Verlustleistung P.'], ['dem Widerstand R', 'Dem Widerstand R entspricht der Wärmewiderstand R_th.']]),
  ],
  fehler: (p) => {
    const P = P54v(p), dt = p.tj - p.tu;
    return [
      { ask: 0, v: 1 / (1 / p.G + 1 / p.K), msg: 'Das wäre parallel. Die Wärme fliesst nacheinander durch alle Teile: zusammenzählen.' },
      { ask: 1, v: dt / p.K, msg: 'Die Wärme muss auch durch das Gehäuse. Nimm den ganzen Wärmewiderstand.' },
      { ask: 1, v: dt / p.G, msg: 'Nimm den ganzen Wärmewiderstand, nicht nur das Gehäuse.' },
      { ask: 1, v: p.tj / R54(p), msg: `Nur der Unterschied zählt: ${p.tj} − ${p.tu} = ${dt} K.` },
      { ask: 1, v: dt * R54(p), msg: 'Falsch umgestellt: P = Δt : R_th.' },
      { ask: 2, v: p.G * P, msg: 'Das ist der Unterschied vom Chip zum Gehäuse. Zieh ihn von der Chiptemperatur ab.' },
      { ask: 2, v: p.tu + p.G * P, msg: 'R_thG liegt zwischen Chip und Gehäuse. Geh vom Chip aus und zieh ab.' },
    ];
  },
  tipps: () => ['Es ist wie bei Widerständen in Reihe: Durch alle fliesst gleich viel.', 'R_th = Summe aller Teile. Δt = P · R_th wie U = I · R.', 'c) Zwischen Chip und Gehäuse liegt nur R_thG: Δt = P · R_thG. Vom Chip abziehen.'],
  loesung: (p) => {
    const R = R54(p), P = P54v(p), dt = p.tj - p.tu;
    return [
      `${eq(`Δt = ${v('P')} · R_th`)} und ${eq(`R_th = R_thG ${p.P ? '+ R_thP ' : ''}+ R_thK`)}`,
      `a) ${eq(`R_th = ${fmt(p.G)} ${p.P ? `+ ${fmt(p.P)} ` : ''}+ ${fmt(p.K)} = <b>${u(R, KW, 2)}</b>`)}`,
      `b) ${eq(`Δt = ${p.tj} − ${p.tu} = ${dt} K`)}, ${eq(`${v('P')} = Δt : R_th = ${dt} : ${fmt(R, 2)} = ${v(`<b>${u(P, 'W', 1)}</b>`)}`)}`,
      `c) ${eq(`Δt_G = ${fmt(P, 1)} W · ${fmt(p.G)} K/W = ${u(P * p.G, 'K', 1)}`)}, ${eq(`t_G = ${p.tj} − ${fmt(P * p.G, 1)} = <b>${C(p.tj - P * p.G, 1)}</b>`)}`,
      'd) Δt treibt die Wärme wie die <b>Spannung</b> den Strom. P entspricht I, R_th entspricht R.',
    ];
  },
});

// ---------- wa55: Diagramm Kühlblech ----------
type P2 = [number, number];
/** Vereinfachte Kennlinien (eigenes Diagramm): senkrecht stehendes, quadratisches Alublech. Stützwerte so gewählt, dass die Ablesewerte des Arbeitsbuchs S. 113/114 stimmen (1 mm, 14 cm: 5 K/W; 2 mm, 20 cm: 3 K/W). */
export const BLECH: { n: string; p: P2[] }[] = [
  { n: '1 mm dick', p: [[6, 15.5], [8, 10], [10, 7.5], [12, 6], [14, 5], [16, 4.4], [18, 4], [20, 3.7]] },
  { n: '2 mm dick', p: [[6, 14], [8, 9], [10, 6.5], [12, 5], [14, 4.2], [16, 3.7], [18, 3.3], [20, 3]] },
];
interface P55 { k: number; i: number; tj: number; tu: number; G: number; P: number; o: number[][] }
const RK55 = (p: P55) => (p.tj - p.tu) / p.P - p.G;
const WA55 = task<P55>({
  id: 'wa55', karte: 'uebertragen', stufe: 3, familie: 'bild', knobel: true, title: 'Diagramm: Wie gross muss das Kühlblech sein?', src: `${AP}114/14, umgekehrt gefragt`,
  gen: erst<P55>({ k: 0, i: 4, tj: 150, tu: 30, G: 5, P: 12, o: ord(3) }, () => {
    for (;;) {
      const p: P55 = { k: pick([0, 1]), i: pick([1, 2, 3, 4]), tj: pick([125, 150, 175]), tu: pick([25, 30, 35, 40]), G: pick([1.5, 2, 3, 4, 5]), P: 0, o: ord(3) };
      const q = BLECH[p.k].p, R = q[p.i][1], z = q[p.i - 1][1];
      p.P = Math.floor(((p.tj - p.tu) / (p.G + R)) * 2) / 2; // auf 0,5 W abrunden: R_thK liegt knapp über dem Punkt der Kurve
      const x = RK55(p);
      if (p.P >= 5 && x - R > 0.05 && x - R < 0.45 * (z - R)) return p;
    }
  }),
  draw: () => D.blechDiagramm({ kurven: BLECH }),
  text: (p) => `Eine Diode gibt ${v(u(p.P, 'W'))} Wärme ab. Sie wird auf ein quadratisches Aluminiumblech geschraubt, das senkrecht steht. Das Blech ist ${l(BLECH[p.k].n.replace(' dick', ''))} dick. Der Chip darf höchstens ${C(p.tj)} haben, die Luft ${C(p.tu)}. Vom Chip zum Gehäuse ist der Wärmewiderstand ${eq(`R_thG = ${u(p.G, KW)}`)}. Das Diagramm zeigt R_thK des Blechs. a) Wie gross darf der ganze Wärmewiderstand höchstens sein? b) Wie viel bleibt davon für das Blech? c) Bleche gibt es mit 6, 8, 10, … 20 cm Kantenlänge. Welches ist das kleinste, das reicht?`,
  asks: (p) => [
    { k: 'a) R_th höchstens', unit: KW, v: (p.tj - p.tu) / p.P, d: 2 }, { k: 'b) R_thK höchstens', unit: KW, v: RK55(p), d: 2, tol: 0.02 }, { k: 'c) Kantenlänge', unit: 'cm', v: BLECH[p.k].p[p.i][0], exakt: true, d: 0 },
    W('d) Ein grösseres Blech hat', p.o[0], 'einen kleineren Wärmewiderstand', [['einen grösseren Wärmewiderstand', 'Lies das Diagramm: Nach rechts fällt die Kurve.'], ['den gleichen Wärmewiderstand', 'Grössere Fläche gibt mehr Wärme an die Luft ab. Die Kurve fällt.']]),
  ],
  fehler: (p) => {
    const L = BLECH[p.k].p[p.i][0];
    return [
      { ask: 0, v: p.tj / p.P, msg: `Nur der Unterschied zählt: ${p.tj} − ${p.tu} = ${p.tj - p.tu} K.` },
      { ask: 0, v: p.P / (p.tj - p.tu), msg: 'Kehrwert: R_th = Δt : P. Die Einheit K/W verrät es.' },
      { ask: 1, v: (p.tj - p.tu) / p.P, msg: 'Das ist der ganze Wärmewiderstand. Zieh R_thG ab.' },
      { ask: 1, v: (p.tj - p.tu) / p.P + p.G, msg: 'Der ganze Wärmewiderstand ist die Summe. Für einen Teil musst du abziehen.' },
      { ask: 2, v: L - 2, msg: 'Dieses Blech hat einen zu grossen Wärmewiderstand. Der Chip wird zu heiss.' },
      { ask: 2, v: L + 2, msg: 'Reicht, aber es gibt ein kleineres, das auch reicht. Hast du die richtige Kurve genommen?' },
    ];
  },
  tipps: () => ['Zuerst rechnen, dann ablesen. Die Wärme fliesst nacheinander durch Gehäuse und Blech.', 'R_th = Δt : P. Dann R_thK = R_th − R_thG.', 'Geh beim erlaubten Wert waagrecht bis zur richtigen Kurve und hinunter. Der Widerstand darf kleiner sein, aber nicht grösser: auf das nächste grössere Blech gehen.'],
  loesung: (p) => {
    const dt = p.tj - p.tu, [L, R] = BLECH[p.k].p[p.i];
    return [
      `${eq(`R_th = Δt : ${v('P')}`)} und ${eq('R_thK = R_th − R_thG')}`,
      `a) ${eq(`R_th = (${p.tj} − ${p.tu}) K : ${u(p.P, 'W')} = <b>${u(dt / p.P, KW, 2)}</b>`)}`,
      `b) ${eq(`R_thK = ${fmt(dt / p.P, 2)} − ${fmt(p.G)} = <b>${u(RK55(p), KW, 2)}</b>`)}`,
      `c) Kurve «${BLECH[p.k].n}»: Bei ${L} cm liest man etwa ${u(R, KW, 1)} ab. Das ist nicht mehr als erlaubt. Bei ${L - 2} cm sind es schon ${u(BLECH[p.k].p[p.i - 1][1], KW, 1)}. Also <b>${L} cm</b>.`,
      'd) Mehr Fläche gibt mehr Wärme an die Luft ab: <b>kleinerer Wärmewiderstand</b>.',
    ];
  },
  loesungsbild: (p) => D.blechDiagramm({ kurven: BLECH, zeige: { L: BLECH[p.k].p[p.i][0], R: BLECH[p.k].p[p.i][1] } }),
});

// ---------- wa56: Decke dämmen, Schichten in Reihe ----------
interface P56 { d: number; R: number }
const RE = 'm² · K/W';
const rb56 = (p: P56) => p.d / 1000 / LA_BETON;
const dd56 = (p: P56) => (p.R - rb56(p)) * LA_PS * 1000;
const WA56 = task<P56>({
  id: 'wa56', karte: 'strom', stufe: 3, familie: 'umgekehrt', title: 'Kellerdecke dämmen: Zwei Schichten', src: `${AP}211/7; λ Polystyrol-Schaumstoff: ${TB}199`,
  gen: erst<P56>({ d: 200, R: 0.9 }, () => {
    for (;;) {
      const p = { d: pick([160, 180, 220, 240]), R: pick([1, 1.2, 1.5, 1.8, 2, 2.5]) }, r = (dd56(p) / 10) % 1;
      if (r > 0.1 && r < 0.9) return p;
    }
  }),
  text: (p) => `Eine Kellerdecke aus Stahlbeton ist ${l(u(p.d, 'mm'))} dick (${eq('λ = 2 W/(m · K)')}, Buchwert). Unten kommt eine Dämmplatte aus Polystyrol-Schaumstoff dazu. Ihr λ steht im Tabellenbuch bei den Schaumstoffen. Der Wärmewiderstand von 1 m² einer Schicht ist ${eq(`R = ${l('s')} : λ`)}. Bei zwei Schichten zählt man R zusammen. Die Decke soll danach ${eq(`R = ${u(p.R, RE)}`)} haben. Die Luftschichten an der Decke zählen hier nicht. Mach eine Skizze. a) Wie gross ist R vom Beton allein? b) Wie dick muss die Dämmplatte mindestens sein? c) Platten gibt es in Stufen von 10 mm. Welche nimmst du? d) Wie viel Wärmestrom geht mit R = ${fmt(p.R)} durch 1 m², wenn der Unterschied 10 K ist?`,
  asks: (p) => [
    { k: 'a) R Beton', unit: RE, v: rb56(p), d: 3 }, { k: 'b) s Dämmplatte', unit: 'mm', v: dd56(p), d: 1 }, { k: 'c) gewählte Platte', unit: 'mm', v: Math.ceil(dd56(p) / 10) * 10, exakt: true, d: 0 }, { k: 'd) Φ für 1 m²', unit: 'W', v: 10 / p.R, d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: LA_BETON / (p.d / 1000), msg: 'Kehrwert: R = s : λ. Dicker heisst mehr Widerstand.' },
    { ask: 0, v: p.d / LA_BETON, msg: 'Die Dicke muss in m stehen.' },
    { ask: 1, v: p.R * LA_PS * 1000, msg: 'Der Beton hilft auch schon etwas. Zieh sein R zuerst ab.' },
    { ask: 1, v: dd56(p) / 1000, msg: 'Das sind m. Mal 1000 gibt mm.' },
    { ask: 1, v: (p.R - rb56(p)) * LA_BETON * 1000, msg: 'Du hast λ vom Beton genommen. Die Dämmplatte hat ein viel kleineres λ.' },
    { ask: 2, v: Math.floor(dd56(p) / 10) * 10, msg: 'Zu dünn: So wird R nicht erreicht. Bei «mindestens» aufrunden.' },
    { ask: 3, v: 10 * p.R, msg: 'Grosses R heisst wenig Wärmestrom. Teile durch R.' },
  ],
  tipps: () => ['Skizze: oben Beton, unten Dämmplatte, die Wärme geht durch beide nacheinander.', 'R Beton = s : λ, mit s in m. Der Rest bis zum Ziel muss von der Dämmplatte kommen.', 'Umstellen: s = R_Dämmung · λ. Tabellenbuch: Polystyrol-Schaumstoff λ = 0,035 W/(m · K). Und Φ = A · Δt : R.'],
  loesung: (p) => {
    const b = rb56(p), s = dd56(p), g = Math.ceil(s / 10) * 10;
    return [
      `${eq(`R = ${l('s')} : λ`)}, ${eq('R = R_Beton + R_Dämmung')} und ${eq(`${v('Φ')} = A · Δt : R`)}`,
      `a) ${eq(`R_Beton = ${fmt(p.d / 1000)} m : 2 W/(m · K) = <b>${u(b, RE, 3)}</b>`)}`,
      `b) ${eq(`R_Dämmung = ${fmt(p.R)} − ${fmt(b, 3)} = ${u(p.R - b, RE, 3)}`)}, ${eq(`${l('s')} = ${fmt(p.R - b, 3)} · 0,035 = ${fmt(s / 1000, 4)} m = ${l(`<b>${u(s, 'mm', 1)}</b>`)}`)}`,
      `c) Mindestens ${u(s, 'mm', 1)}, also aufrunden: <b>${g} mm</b>`,
      `d) ${eq(`${v('Φ')} = 1 m² · 10 K : ${fmt(p.R)} = ${v(`<b>${u(10 / p.R, 'W', 1)}</b>`)}`)}. Ohne Dämmung wären es ${u(10 / b, 'W', 0)}.`,
      `${g} mm Schaumstoff dämmen viel besser als ${p.d} mm Beton. Der Kehrwert 1 : R heisst in anderen Büchern Wärmedurchgangskoeffizient U, im Tabellenbuch k.`,
    ];
  },
  loesungsbild: (p) => D.decke({ beton: `${p.d} mm`, daemm: `mind. ${u(dd56(p), 'mm', 1)}`, R1: `R = ${fmt(rb56(p), 3)}`, R2: `R = ${fmt(p.R - rb56(p), 3)}` }),
});

// ---------- wa57: Wertetabelle Dämmdicke ----------
interface P57 { R: number; dt: number; g: number; o: number[][] }
const f57 = (p: P57, s: number) => p.dt / (p.R + s / 1000 / LA_PS);
const spar = (p: P57, s: number) => f57(p, s - 20) - f57(p, s);
const best = (p: P57) => { let s = 0; while (s < 120 && spar(p, s + 20) >= p.g) s += 20; return s; };
const WA57 = task<P57>({
  id: 'wa57', karte: 'strom', stufe: 3, familie: 'kette', knobel: true, title: 'Wertetabelle: Wann lohnt sich mehr Dämmung?', src: `Kreativ · Wertetabelle (Formeln: Arbeitsbuch Physik 210; λ: ${TB}199)`,
  gen: () => {
    for (;;) {
      const p: P57 = { R: pick([0.4, 0.5, 0.6, 0.8]), dt: pick([20, 25, 30, 40]), g: pick([1, 1.5, 2, 3, 4]), o: ord(3) }, b = best(p);
      if (b >= 40 && b <= 80 && [b, b + 20].every((s) => Math.abs(spar(p, s) - p.g) / p.g > 0.12)) return p;
    }
  },
  text: (p) => `Die Wand einer Kühlzelle hat ohne Dämmung ${eq(`R = ${u(p.R, RE)}`)}. Aussen ist es ${u(p.dt, 'K')} wärmer als innen. Auf die Wand kommen Platten aus Polystyrol-Schaumstoff (${eq('λ = 0,035 W/(m · K)')}, Tabellenbuch). Jede Platte ist 20 mm dick. Für 1 m² gilt ${eq('Φ = Δt : R')}, und die Platten geben zusätzlich ${eq('R = s : λ')}. Übertrage die Tabelle auf Papier und fülle sie aus:${
    tab(['Dämmung s', 'R gesamt', 'Φ in W', 'gespart in W'], [0, 20, 40, 60, 80, 100].map((s) => [`${s} mm`, s ? '' : fmt(p.R), s ? '' : fmt(f57(p, 0), 1), s ? '' : '–']))}«Gespart» heisst: im Vergleich zur Zeile darüber. a) bis c) Wie gross ist Φ bei 20, 40 und 80 mm? d) Eine weitere Platte lohnt sich nur, wenn sie mindestens ${u(p.g, 'W')} pro m² spart. Wie dick wird die Dämmung? Zeichne auch die Kurve.`,
  asks: (p) => [
    ...[20, 40, 80].map((s, i) => ({ k: `${'abc'[i]}) Φ bei ${s} mm`, unit: 'W', v: f57(p, s), d: 1 })),
    { k: 'd) Dämmdicke', unit: 'mm', v: best(p), exakt: true, d: 0 },
    W('e) Doppelt so viel Dämmung spart', p.o[0], 'weniger als doppelt so viel', [['genau doppelt so viel', 'Schau in die Spalte «gespart»: Jede weitere Platte bringt weniger.'], ['mehr als doppelt so viel', 'Die Kurve wird immer flacher. Der Nutzen nimmt ab.']]),
  ],
  fehler: (p) => [
    ...[20, 40, 80].flatMap((s, i) => [
      { ask: i, v: p.dt / (s / 1000 / LA_PS), msg: 'Die Wand hat auch einen Wärmewiderstand. Zähle ihn dazu.' },
      { ask: i, v: p.dt * (p.R + s / 1000 / LA_PS), msg: 'Φ = Δt : R. Du hast mal gerechnet.' },
    ]),
    { ask: 3, v: best(p) + 20, msg: `Die letzte Platte spart weniger als ${u(p.g, 'W')}. Sie lohnt sich nicht mehr.` },
    { ask: 3, v: best(p) - 20, msg: `Die nächste Platte spart noch mehr als ${u(p.g, 'W')}. Sie lohnt sich.` },
  ],
  tipps: () => ['Eine Platte hat R = 0,020 m : 0,035 W/(m · K). Zwei Platten haben doppelt so viel.', 'Zeile für Zeile: R gesamt = R Wand + R Platten, dann Φ = Δt : R gesamt.', 'Für d) nur die Spalte «gespart» anschauen: Wo fällt sie unter die Grenze? Die Zeile davor ist die Lösung.'],
  loesung: (p) => [
    `${eq(`R = R_Wand + ${l('s')} : λ`)} und ${eq(`${v('Φ')} = A · Δt : R`)}`,
    `Eine Platte: ${eq(`R = 0,020 : 0,035 = ${u(0.02 / LA_PS, RE, 3)}`)}`,
    `Beispiel 40 mm: ${eq(`R = ${fmt(p.R)} + 2 · ${fmt(0.02 / LA_PS, 3)} = ${fmt(p.R + 0.04 / LA_PS, 3)}`)}, ${eq(`${v('Φ')} = ${p.dt} : ${fmt(p.R + 0.04 / LA_PS, 3)} = ${v(`<b>${u(f57(p, 40), 'W', 1)}</b>`)}`)}`,
    tab(['s', 'R', 'Φ in W', 'gespart in W'], [0, 20, 40, 60, 80, 100].map((s) => [`${s} mm`, fmt(p.R + s / 1000 / LA_PS, 2), fmt(f57(p, s), 1), s ? fmt(spar(p, s), 1) : '–'])),
    `d) Bis ${best(p)} mm spart jede Platte mindestens ${u(p.g, 'W')}. Die nächste spart nur noch ${u(spar(p, best(p) + 20), 'W', 1)}. Also <b>${best(p)} mm</b>.`,
    'e) Die erste Platte bringt am meisten, jede weitere <b>weniger</b>. Darum gibt es eine sinnvolle Dicke und nicht «je mehr, desto besser».',
  ],
  loesungsbild: (p) => D.daemmkurve({ f: (s) => f57(p, s), best: best(p) }),
});

export const DEHNUNG: Task[] = sauber([WA52, WA48, WA46, WA47, WA49, WA50, WA51, WA53, WA54, WA55, WA56, WA57]);
