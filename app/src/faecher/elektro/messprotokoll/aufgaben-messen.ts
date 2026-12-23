// Aufgaben Teil 2: Widerstand messen, Bauelemente prüfen, Leistung messen (pk11–pk24).
// Nach Automatiker-Lehrgang S. 38–53, eigene Situationen und Texte. Buchwerte beim ersten Aufruf.
import { task, type Task } from '../../../core/types';
import type { SchaltplanAsk } from '../../../core/types';
import { erst } from '../../../core/erst';
import { schaltplanLoesung } from '../../../core/ui/schaltplan';
import { eq, l, m, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { ord, W } from '../../maschinen/hilfe';
import { ringe } from '../grundgroessen/bilder';
import { AL } from './aufgaben';
import * as B from './bilder';
import * as R from './rechnen';

export const ohm = (x: number) => (x >= 1e6 ? `${fmt(x / 1e6)} MΩ` : x >= 1000 ? `${fmt(x / 1000)} kΩ` : `${fmt(x)} Ω`);
const mitte = { 'text-anchor': 'middle', 'font-size': 20 };
const kl = (s: SVGSVGElement, x: number, y: number, t = '') => { s.append(el('circle', { cx: x, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); if (t) txt(s, x, y - 14, t, { ...mitte, 'font-weight': 600 }); };

// ---------- pk11: Messschaltung verbinden ----------
/** Bauteile: Quelle links, Strommesser oben, R_x und Spannungsmesser senkrecht. */
export const plan11: SchaltplanAsk = {
  kind: 'schaltplan', k: 'Messschaltung verbinden',
  basis: () => {
    const s = blatt(360, 'Bauteile für die indirekte Widerstandsmessung');
    s.append(el('rect', { x: 50, y: 130, width: 80, height: 120, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
    txt(s, 90, 184, '0–12 V', { ...mitte, 'font-size': 18 }); txt(s, 90, 208, '=', { ...mitte, 'font-weight': 700 });
    line(s, 90, 100, 90, 130, { 'stroke-width': 2 }); line(s, 90, 250, 90, 280, { 'stroke-width': 2 });
    kl(s, 90, 100); kl(s, 90, 280); txt(s, 66, 106, '+', { ...mitte, 'font-weight': 700 }); txt(s, 66, 286, '−', { ...mitte, 'font-weight': 700 });
    line(s, 190, 70, 270, 70, { 'stroke-width': 2 }); B.geraet(s, 230, 70, 'A'); kl(s, 190, 70); kl(s, 270, 70);
    txt(s, 184, 52, 'mA', { ...mitte, 'font-size': 18 }); txt(s, 280, 52, 'COM', { ...mitte, 'font-size': 18 }); txt(s, 230, 118, '–PG1', mitte);
    line(s, 380, 130, 380, 250, { 'stroke-width': 2 }); B.rV(s, 380, 155, 225); kl(s, 380, 130); kl(s, 380, 250); txt(s, 352, 197, 'R_x', { ...mitte, 'text-anchor': 'end', 'font-weight': 600 });
    line(s, 520, 130, 520, 250, { 'stroke-width': 2 }); B.geraet(s, 520, 190, 'V'); kl(s, 520, 130); kl(s, 520, 250); txt(s, 552, 197, '–PG2', { ...mitte, 'text-anchor': 'start' });
    txt(s, 502, 137, 'V', { ...mitte, 'text-anchor': 'end', 'font-size': 18 }); txt(s, 502, 256, 'COM', { ...mitte, 'text-anchor': 'end', 'font-size': 18 });
    return s;
  },
  klemmen: [
    { id: 'plus', name: 'Netzgerät +', x: 90, y: 100, ri: 'o' }, { id: 'minus', name: 'Netzgerät −', x: 90, y: 280, ri: 'u' },
    { id: 'a1', name: '–PG1 Buchse mA', x: 190, y: 70, ri: 'l' }, { id: 'a2', name: '–PG1 Buchse COM', x: 270, y: 70, ri: 'r' },
    { id: 'r1', name: 'R_x oben', x: 380, y: 130, ri: 'o' }, { id: 'r2', name: 'R_x unten', x: 380, y: 250, ri: 'u' },
    { id: 'v1', name: '–PG2 Buchse V', x: 520, y: 130, ri: 'o' }, { id: 'v2', name: '–PG2 Buchse COM', x: 520, y: 250, ri: 'u' },
  ],
  soll: [['plus', 'a1'], ['a2', 'r1'], ['r1', 'v1'], ['r2', 'v2'], ['r2', 'minus']],
  warum: ['Der Strom kommt vom Pluspol und muss zuerst durch den Strommesser.', 'Der Strommesser liegt in Reihe zu R_x. Darum geht es an COM weiter zu R_x.', 'Der Spannungsmesser liegt parallel, direkt am Widerstand.', 'Auch unten liegt der Spannungsmesser direkt am Widerstand.', 'Der Stromkreis muss sich zum Minuspol schliessen.'],
  sperr: [[48, 102, 84, 176], [204, 44, 52, 80], [364, 134, 32, 112], [494, 134, 52, 112]],
  weich: [[300, 175, 54, 30], [470, 118, 36, 26], [452, 236, 54, 26], [548, 176, 60, 30], [160, 34, 140, 22]],
};
const PK11: Task<{ R: number; o: number[] }> = task<{ R: number; o: number[] }>({
  id: 'pk11', karte: 'widerstand', stufe: 2, familie: 'bild', title: 'Messschaltung selbst verbinden', src: `${AL}42`,
  gen: () => ({ R: pick([22, 47, 68]), o: ord(3)[0] }),
  text: (p) => `Du willst einen kleinen Widerstand (etwa ${p.R} Ω) mit Strom und Spannung messen. a) Verbinde die Teile zu einer Stromfehlerschaltung: Der Spannungsmesser –PG2 liegt <b>direkt</b> an R_x. Der Pluspol kommt immer an die Buchse mA bzw. V. (Im Lehrgang heissen Messgeräte noch P1 und P2.) b) Was passiert, wenn du den Strommesser aus Versehen parallel zu R_x anschliesst?`,
  asks: (p) => [plan11, W('b) falsch angeschlossen', p.o, 'Es fliesst ein sehr grosser Strom durch das Messgerät', [['Es fliesst fast kein Strom, das Messgerät zeigt null', 'Das passiert, wenn der Spannungsmesser in Reihe liegt. Der Strommesser hat fast keinen Widerstand.'], ['Es fliesst der gleiche Strom wie bei richtigem Anschluss', 'Parallel liegt der Strommesser direkt an der Spannung. Er ist fast ein Kurzschluss.']])],
  tipps: () => ['Strommesser in Reihe, Spannungsmesser parallel.', 'Beginne am Pluspol: durch –PG1, durch R_x, zurück zum Minuspol.', 'Erst zum Schluss –PG2 oben und unten an R_x anschliessen.'],
  loesung: () => ['a) Stromkreis: Plus → mA von –PG1 → COM → R_x → Minus.', '–PG2 liegt parallel: V oben an R_x, COM unten an R_x. Die Spannung stimmt so genau. Der Strommesser misst aber den winzigen Strom durch –PG2 mit. Daher der Name Stromfehlerschaltung.', 'Bei kleinen Widerständen passt diese Schaltung. Für sehr grosse Widerstände nimmst du die Spannungsfehlerschaltung: Kapitel «Brücke, Messen, Spannungsquelle».', 'b) <b>Warnung:</b> Ein Strommesser parallel zur Quelle ist fast ein Kurzschluss. Die Sicherung im Gerät brennt durch, das Gerät kann kaputtgehen.'],
  loesungsbild: () => schaltplanLoesung(plan11),
});

// ---------- pk12: indirekt gegen Aufdruck ----------
export type P12 = { R: number; U: number; I: number; o: number[][] };
const PK12: Task<P12> = task<P12>({
  id: 'pk12', karte: 'widerstand', stufe: 2, familie: 'rechnen', title: 'Stimmt der Aufdruck?', src: `${AL}42–43`,
  gen: erst<P12>({ R: 100, U: 9.75, I: 100.7, o: [[0, 1], [2, 0, 1]] }, () => ({ ...pick([{ R: 47, U: 9.71, I: 190 }, { R: 1000, U: 9.79, I: 9.6 }, { R: 100, U: 8, I: 86.5 }, { R: 220, U: 11.4, I: 53.5 }, { R: 330, U: 11.8, I: 33.4 }, { R: 470, U: 12, I: 24.6 }]), o: ord(2, 3) })),
  draw: (p) => B.messung({ last: 'R', quelle: '12 V', U: `${fmt(p.U)} V`, I: `${fmt(p.I, 1)} mA` }),
  text: (p) => `Auf dem Widerstand steht ${ohm(p.R)} ± 5 %. Du misst ihn indirekt (Bild). a) Wie gross ist R_x? b) Um wie viel Prozent weicht er vom Aufdruck ab? c) Ist er in Ordnung? d) Bei 100 kΩ zeigt dein Strommesser nur noch 0,1 mA an. Warum ist die indirekte Messung dann schlecht?`,
  asks: (p) => { const r = (p.U / p.I) * 1000, a = Math.abs(R.abw(r, p.R)), gut = a <= 5; return [
    { k: 'a) R_x', unit: 'Ω', v: r, d: r >= 100 ? 0 : 1, tol: 0.01 }, { k: 'b) Abweichung', unit: '%', v: a, d: 1, tol: 0.09 },
    W('c) Beurteilung', p.o[0], gut ? 'innerhalb der Toleranz' : 'ausserhalb der Toleranz', [[gut ? 'ausserhalb der Toleranz' : 'innerhalb der Toleranz', `Erlaubt sind 5 %. Vergleiche mit ${fmt(a, 1)} %.`]]),
    W('d) Grund', p.o[1], 'Die Anzeige hat nur noch eine Ziffer und ist stark gerundet', [['Der Strom ist zu klein, um den Widerstand richtig zu erwärmen', 'Erwärmen will man ihn beim Messen gerade nicht.'], ['Die Spannung am Widerstand wird dabei viel zu gross', 'Die Spannung bleibt etwa gleich. Schau auf die Anzeige des Stroms.']]),
  ]; },
  fehler: (p) => { const r = (p.U / p.I) * 1000; return [
    { ask: 0, v: p.U / p.I, msg: 'V : mA gibt kΩ. Strom in A umrechnen.' },
    { ask: 1, v: Math.abs(r - p.R), msg: 'Das ist der Unterschied in Ω. Teile ihn durch den Aufdruck und nimm ihn mal 100.' },
  ].filter((e) => e.ask === 0 || Math.abs(e.v - Math.abs(R.abw(r, p.R))) > 1); },
  tipps: () => ['Indirekt heisst: U und I messen, dann R = U : I rechnen.', 'Abweichung = (R_x − Aufdruck) : Aufdruck · 100 %.', '0,1 mA kann alles zwischen 0,05 und 0,15 mA sein. Was heisst das für R?'],
  loesung: (p) => { const r = (p.U / p.I) * 1000, a = R.abw(r, p.R); return [
    `Formel ohne Zahlen: ${eq('R_x = U : I')}, ${eq('Abweichung = (R_x − R) : R · 100 %')}`,
    `a) ${eq(`R_x = ${fmt(p.U)} V : ${fmt(p.I / 1000, 4)} A = ${fmt(r)} Ω`)}`,
    `b) ${eq(`(${fmt(r)} Ω − ${fmt(p.R)} Ω) : ${fmt(p.R)} Ω · 100 % = ${a > 0 ? '+' : '−'}${fmt(Math.abs(a), 1)} %`)}`,
    `c) ${Math.abs(a) <= 5 ? 'Weniger als 5 %: Der Widerstand ist in Ordnung.' : 'Mehr als 5 %: Der Widerstand liegt ausserhalb der Toleranz. Er wird ersetzt.'}`,
    'd) Mit nur einer Ziffer ist die Anzeige sehr grob. Bei so grossen Widerständen misst du besser direkt mit dem Ohmmeter.',
  ]; },
});

// ---------- pk13: Ohmmeter von innen ----------
export type P13 = { U: number; I0: number; q: number; o: number[] };
export const r13 = (p: P13) => { const Rv = (p.U / p.I0) * 1000, I = p.I0 * p.q; return { Rv, I, Rx: (p.U / I) * 1000 - Rv }; };
export const b13 = (p: P13, o: Partial<Parameters<typeof B.ohmmeter>[0]> = {}) => B.ohmmeter({ U: `${fmt(p.U)} V`, I0: `${fmt(p.I0)} mA`, I: `I = ${fmt(p.I0 * p.q, 3)} mA`, skala: p.q, ...o });
const PK13: Task<P13> = task<P13>({
  id: 'pk13', karte: 'widerstand', stufe: 3, familie: 'umgekehrt', title: 'Wie misst ein Ohmmeter?', src: `${AL}44 (eigene Werte)`,
  gen: () => ({ U: pick([1.5, 3, 9]), I0: pick([0.5, 1, 2]), q: pick([0.5, 0.25, 0.75, 0.2]), o: ord(3)[0] }),
  draw: (p) => b13(p),
  text: (p) => `Das Bild zeigt ein einfaches Zeiger-Ohmmeter von innen. Die Batterie hat ${l(fmt(p.U) + ' V')}. Der Zeiger schlägt bei ${m(fmt(p.I0) + ' mA')} voll aus. Zuerst hältst du beide Messspitzen zusammen (R_x = 0) und stellst R_V so ein, dass der Zeiger ganz rechts steht. a) Wie gross ist dann R_V? b) Jetzt misst du R_x. Es fliessen noch ${m(fmt(p.I0 * p.q, 3) + ' mA')}. Wie gross ist R_x? c) Wo steht auf der Skala die Zahl 0 Ω?`,
  asks: (p) => { const r = r13(p); return [{ k: 'a) R_V', unit: 'Ω', v: r.Rv, d: 0 }, { k: 'b) R_x', unit: 'Ω', v: r.Rx, d: 0 }, W('c) 0 Ω', p.o, 'ganz rechts, beim Vollausschlag', [['ganz links, in der Ruhelage', 'Links fliesst kein Strom. Das ist bei offenen Messspitzen so: Der Widerstand ist unendlich gross.'], ['in der Mitte der Skala', 'In der Mitte fliesst der halbe Strom. Dort ist R_x gleich gross wie R_V.']])]; },
  fehler: (p) => { const r = r13(p); return [
    { ask: 0, v: p.U / p.I0, msg: 'V : mA gibt kΩ. In Ω: mal 1000.' }, { ask: 1, v: r.Rx + r.Rv, msg: 'Das ist der ganze Widerstand im Kreis. Zieh R_V ab.' },
  ]; },
  tipps: () => ['R_V und R_x liegen in Reihe an der Batterie.', 'a) R_V = U : I_0, denn R_x ist null. b) R_ges = U : I.', 'R_x = R_ges − R_V. Kleiner Widerstand heisst grosser Strom.'],
  loesung: (p) => { const r = r13(p); return [
    `Formel ohne Zahlen: ${eq('R_V = U : I_0')}, ${eq('R_ges = U : I')}, ${eq('R_x = R_ges − R_V')}`,
    `a) ${eq(`R_V = ${fmt(p.U)} V : ${fmt(p.I0 / 1000, 4)} A = ${fmt(r.Rv, 0)} Ω`)}`,
    `b) ${eq(`R_ges = ${fmt(p.U)} V : ${fmt(r.I / 1000, 6)} A = ${fmt(r.Rx + r.Rv, 0)} Ω`)}, ${eq(`R_x = ${fmt(r.Rx + r.Rv, 0)} Ω − ${fmt(r.Rv, 0)} Ω = ${fmt(r.Rx, 0)} Ω`)}`,
    'c) Bei 0 Ω ist der Strom am grössten: Vollausschlag rechts. Darum läuft die Ohm-Skala eines Zeigergeräts verkehrt herum.',
    'Folge: Das Ohmmeter braucht eine eigene Batterie. Eine fremde Spannung im Messobjekt verfälscht den Strom und kann das Gerät zerstören.',
  ]; },
  loesungsbild: (p) => b13(p, { Rv: `R_V = ${ohm(r13(p).Rv)}`, Rx: ohm(r13(p).Rx), zahlen: true }),
});

// ---------- pk14: Finger ----------
export type P14 = { Rx: number; RH: number; o: number[] };
export const b14 = (p: P14, o: Partial<Parameters<typeof B.finger>[0]> = {}) => B.finger({ Rx: `${p.Rx} kΩ`, RH: `${p.RH} kΩ`, anzeige: '? kΩ', ...o });
const PK14: Task<P14> = task<P14>({
  id: 'pk14', karte: 'widerstand', stufe: 2, familie: 'fehler', title: 'Finger an den Messspitzen', src: `${AL}45`,
  gen: erst<P14>({ Rx: 470, RH: 220, o: [2, 1, 0] }, () => ({ Rx: pick([100, 220, 330, 470, 680, 1000]), RH: pick([75, 150, 220]), o: ord(3)[0] })),
  draw: (p) => b14(p),
  text: (p) => `Du misst einen Widerstand von ${p.Rx} kΩ und drückst dabei mit beiden Händen auf das Metall der Messspitzen. Zwischen deinen Händen hat dein Körper ${p.RH} kΩ (${p.RH < 100 ? 'feuchte' : 'trockene'} Haut). a) Was zeigt das Ohmmeter an? b) Um wie viel Prozent ist die Anzeige zu klein? c) Wie stark stört es, wenn du so einen Widerstand von 100 Ω misst?`,
  asks: (p) => { const g = R.parallel(p.Rx, p.RH); return [{ k: 'a) Anzeige', unit: 'kΩ', v: g, d: 1 }, { k: 'b) zu klein um', unit: '%', v: -R.abw(g, p.Rx), d: 1, tol: 0.02 }, W('c) bei 100 Ω', p.o, 'fast gar nicht, weniger als 1 %', [['gleich stark wie in Aufgabe b)', 'Der Körper ist hier viel grösser als der Widerstand. Fast der ganze Strom fliesst durch die 100 Ω.'], ['noch stärker als in Aufgabe b)', 'Umgekehrt: Je kleiner R_x, desto weniger Strom nimmt den Weg über den Körper.']])]; },
  fehler: (p) => { const g = R.parallel(p.Rx, p.RH); return [
    { ask: 0, v: p.Rx + p.RH, msg: 'Der Körper liegt nicht in Reihe. Beide Wege verbinden die gleichen zwei Messspitzen: parallel.' },
    { ask: 1, v: (g / p.Rx) * 100, msg: 'So viel Prozent bleiben übrig. Gefragt ist, wie viel fehlt.' },
  ]; },
  tipps: () => ['Der Strom des Ohmmeters hat zwei Wege: durch R_x und durch deinen Körper.', 'Parallel: R = R_x · R_K : (R_x + R_K).', 'Abweichung = (R_x − Anzeige) : R_x · 100 %.'],
  loesung: (p) => { const g = R.parallel(p.Rx, p.RH); return [
    `Formel ohne Zahlen: ${eq('R = R_x · R_K : (R_x + R_K)')}, ${eq('Abweichung = (R_x − R) : R_x · 100 %')} (R_K = Körper)`,
    `a) ${eq(`R = ${p.Rx} kΩ · ${p.RH} kΩ : (${p.Rx} + ${p.RH}) kΩ = ${fmt(g, 1)} kΩ`)}`,
    `b) ${eq(`(${p.Rx} − ${fmt(g, 1)}) kΩ : ${p.Rx} kΩ · 100 % = ${fmt(-R.abw(g, p.Rx), 1)} %`)}`,
    'c) Bei 100 Ω ist der Körper über 700-mal so gross. Er stört kaum. Gewöhne dir trotzdem an: nur die isolierten Griffe anfassen.',
    '<b>Warnung:</b> Metall der Messspitzen nie berühren. Liegt aus Versehen Spannung an, fliesst Strom durch deinen Körper.',
  ]; },
  loesungsbild: (p) => b14(p, { anzeige: `${fmt(R.parallel(p.Rx, p.RH), 1)} kΩ`, schema: true }),
});

// ---------- pk15: Ohmmeter in der Schaltung ----------
export type P15 = { R1: number; R2: number; U: number; o: number[][] };
export const b15 = (p: P15, o: Partial<Parameters<typeof B.inSchaltung>[0]> = {}) => B.inSchaltung({ U: `${p.U} V`, R1: ohm(p.R1), R2: ohm(p.R2), anzeige: '? Ω', ...o });
const PK15: Task<P15> = task<P15>({
  id: 'pk15', karte: 'widerstand', stufe: 2, familie: 'fehler', title: 'Zwei Fehler auf einmal', src: `${AL}45 und 54`,
  gen: () => { const [R1, R2] = pick([[1000, 1000], [1200, 600], [470, 330], [2200, 1000], [680, 1500], [300, 600]]); return { R1, R2, U: pick([12, 24]), o: ord(3, 3) }; },
  draw: (p) => b15(p),
  text: (p) => `Tim will R_1 in einer fertigen Schaltung messen. Er hält das Ohmmeter an R_1, während die Schaltung an ${l(p.U + ' V')} läuft. a) Was ist sein erster Fehler? b) Er klemmt die Quelle ganz ab und misst nochmals. Welchen Wert zeigt das Ohmmeter jetzt? c) Was muss er noch tun, damit er wirklich R_1 misst?`,
  asks: (p) => [
    W('a) erster Fehler', p.o[0], 'Die Schaltung steht unter Spannung', [['Das Ohmmeter liegt parallel zu R_1', 'Das ist richtig so. Es muss an beiden Enden von R_1 anliegen.'], ['Der Widerstand R_1 ist für die Messung zu gross', 'Ein paar hundert Ohm misst jedes Multimeter.']]),
    { k: 'b) Anzeige', unit: 'Ω', v: R.parallel(p.R1, p.R2), d: 0 },
    W('c) Abhilfe', p.o[1], 'R_1 auf einer Seite von der Schaltung lösen', [['R_2 mit einem Stück Draht überbrücken', 'Dann sind auch die Enden von R_1 verbunden. Die Anzeige wäre 0 Ω.'], ['Die beiden Messspitzen miteinander vertauschen', 'Bei Widerständen ist die Richtung egal. R_2 liegt immer noch parallel.']]),
  ],
  fehler: (p) => [{ ask: 1, v: p.R1, msg: 'Der Messstrom fliesst auch durch R_2. Du misst beide zusammen.' }, { ask: 1, v: p.R1 + p.R2, msg: 'Vom Ohmmeter aus liegen R_1 und R_2 parallel, nicht in Reihe.' }],
  tipps: () => ['Welche Spannung braucht ein Ohmmeter? Es hat schon eine eigene Batterie.', 'Verfolge den Messstrom: Kommt er auch auf einem anderen Weg von einer Spitze zur anderen?', 'R = R_1 · R_2 : (R_1 + R_2). Der zweite Weg muss unterbrochen werden.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('R = R_1 · R_2 : (R_1 + R_2)')}`,
    'a) Die Schaltung läuft. <b>Warnung:</b> Fremde Spannung verfälscht die Anzeige und kann das Messgerät zerstören. Vor dem Widerstandmessen immer ausschalten und Spannungsfreiheit prüfen.',
    `b) ${eq(`R = ${p.R1} Ω · ${p.R2} Ω : (${p.R1} + ${p.R2}) Ω = ${fmt(R.parallel(p.R1, p.R2), 0)} Ω`)}. Das ist kleiner als R_1.`,
    'c) R_1 auf einer Seite ablöten oder ausziehen. Dann hat der Messstrom nur noch den Weg durch R_1.',
  ],
  loesungsbild: (p) => b15(p, { aus: true, geloest: true, anzeige: ohm(p.R1) }),
});

// ---------- pk16: Farbcode kontrollieren ----------
const ZIFFER = ['Schwarz', 'Braun', 'Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Violett', 'Grau', 'Weiss'];
export type P16 = { a: number; b: number; n: number; k: number; o: number[] };
export const r16 = (p: P16) => { const N = (10 * p.a + p.b) * 10 ** p.n, M = +(N * p.k).toPrecision(3); return { N, M, d: Math.abs(R.abw(M, N)), ring: [ZIFFER[p.a], ZIFFER[p.b], ZIFFER[p.n], 'Gold'] }; };
const PK16: Task<P16> = task<P16>({
  id: 'pk16', karte: 'pruefen', stufe: 2, familie: 'kette', title: 'Farbcode lesen und nachmessen', src: `${AL}46`,
  gen: erst<P16>({ a: 3, b: 3, n: 3, k: 31 / 33, o: [1, 0, 2] }, () => ({ ...pick([{ a: 1, b: 5 }, { a: 2, b: 2 }, { a: 4, b: 7 }, { a: 6, b: 8 }, { a: 3, b: 3 }, { a: 1, b: 2 }]), n: pick([1, 2, 3, 4]), k: pick([0.92, 0.94, 0.97, 0.975, 1.03, 1.035, 1.07, 1.08]), o: ord(3)[0] })),
  draw: (p) => ringe(r16(p).ring),
  text: (p) => `Du nimmst diesen Widerstand aus der Schublade. Das Ohmmeter zeigt ${ohm(r16(p).M)}. a) Welcher Wert steht in den Farbringen? b) Um wie viel Prozent weicht der Messwert ab? c) Was machst du mit dem Widerstand?`,
  asks: (p) => { const r = r16(p), gut = r.d <= 5; const o: [string, string][] = [
    ['verwenden, er liegt in der Toleranz', `Gold erlaubt ± 5 %. Gemessen sind ${fmt(r.d, 1)} % Abweichung.`], ['aussortieren, er liegt ausserhalb', `Gold erlaubt ± 5 %. Gemessen sind nur ${fmt(r.d, 1)} % Abweichung.`]];
    return [{ k: 'a) Aufdruck', unit: 'Ω', v: r.N, d: 0, exakt: true }, { k: 'b) Abweichung', unit: '%', v: r.d, d: 1, tol: 0.05 }, W('c) Entscheid', p.o, o[gut ? 0 : 1][0], [o[gut ? 1 : 0], ['nochmals messen, mit den Fingern am Metall', 'So liegt dein Körper parallel und die Anzeige wird erst recht falsch.']])]; },
  fehler: (p) => { const r = r16(p); return [
    { ask: 0, v: r.N * 10, msg: 'Eine Null zu viel. Der 3. Ring sagt, wie viele Nullen dazukommen.' }, { ask: 0, v: r.N / 10, msg: 'Eine Null zu wenig. Der 3. Ring sagt, wie viele Nullen dazukommen.' },
  ]; },
  tipps: () => ['Gold steht rechts. Ring 1 und 2 sind Ziffern, Ring 3 ist die Anzahl Nullen.', 'Abweichung = (Messwert − Aufdruck) : Aufdruck · 100 %.', 'Gold heisst ± 5 %. Vergleiche.'],
  loesung: (p) => { const r = r16(p); return [
    `Formel ohne Zahlen: ${eq('Abweichung = (R_mess − R) : R · 100 %')}`,
    `a) ${r.ring.slice(0, 2).join(' – ')} = ${10 * p.a + p.b}, ${r.ring[2]} = ${p.n} ${p.n === 1 ? 'Null' : 'Nullen'}: ${eq(`R = ${fmt(r.N, 0)} Ω`)}`,
    `b) ${eq(`(${fmt(r.M, 1)} − ${fmt(r.N, 0)}) Ω : ${fmt(r.N, 0)} Ω · 100 % = ${r.M < r.N ? '−' : '+'}${fmt(r.d, 1)} %`)}`,
    `c) ${r.d <= 5 ? 'Weniger als 5 %: Der Widerstand ist in Ordnung.' : 'Mehr als 5 %: aussortieren. Ist der Messwert etwa zehnmal zu gross oder zu klein, hast du wohl den 3. Ring falsch gelesen.'}`,
  ]; },
});

// ---------- pk17: RCD-Auslösestrom ----------
export type P17 = { U: number; R1: number; R2: number; I: number; o: number[] };
export const r17 = (p: P17) => ({ min: (p.U / (p.R1 + p.R2)) * 1000, max: (p.U / p.R1) * 1000, poti: (p.U / p.I) * 1000 - p.R1 });
export const b17 = (p: P17, o: Partial<Parameters<typeof B.rcd>[0]> = {}) => B.rcd({ U: `${p.U} V`, R1: ohm(p.R1), R2: `0–${ohm(p.R2)}`, ...o });
const urteil17 = (I: number) => (I < 15 ? 1 : I > 30 ? 2 : 0);
const PK17: Task<P17> = task<P17>({
  id: 'pk17', karte: 'pruefen', stufe: 3, familie: 'kette', title: 'RCD prüfen mit 24 V', src: `${AL}38`,
  gen: erst<P17>({ U: 24, R1: 680, R2: 2500, I: 16, o: [1, 0, 2] }, () => ({ U: 24, R1: pick([560, 620, 680]), R2: pick([2500, 5000]), I: pick([11, 12, 18, 20, 22, 25, 28, 33]), o: ord(3)[0] })),
  draw: (p) => b17(p),
  text: (p) => `Die Ausbildnerin prüft einen ausgebauten Fehlerstrom-Schutzschalter (RCD, 30 mA) mit ungefährlichen ${l(p.U + ' V')} vom Transformator –TA1. Nur der Hinweg läuft durch den RCD. a) Welcher Strom fliesst, wenn R_2 ganz eingestellt ist? b) Welcher Strom fliesst, wenn R_2 auf 0 Ω steht? c) Sie dreht R_2 langsam zurück. Bei ${m(p.I + ' mA')} löst der RCD aus. Wie gross ist R_2 jetzt? d) Ein guter RCD löst zwischen dem halben und dem ganzen Nennwert aus. Wie beurteilst du diesen?`,
  asks: (p) => { const r = r17(p), t: [string, string][] = [['in Ordnung', `Der gute Bereich ist 15 bis 30 mA. ${p.I} mA liegt ausserhalb.`], ['löst zu früh aus', `Zu früh wäre unter 15 mA. Hier sind es ${p.I} mA.`], ['löst zu spät aus', `Zu spät wäre über 30 mA. Hier sind es ${p.I} mA.`]], u = urteil17(p.I); return [
    { k: 'a) kleinster Strom', unit: 'mA', v: r.min, d: 2 }, { k: 'b) grösster Strom', unit: 'mA', v: r.max, d: 1 }, { k: 'c) R_2', unit: 'Ω', v: r.poti, d: 0, tol: 0.03 }, W('d) Urteil', p.o, t[u][0], t.filter((_, i) => i !== u)),
  ]; },
  fehler: (p) => { const r = r17(p); return [
    { ask: 0, v: (p.U / p.R2) * 1000, msg: 'R_1 liegt auch im Stromkreis. Addiere beide Widerstände.' }, { ask: 2, v: r.poti + p.R1, msg: 'Das ist der ganze Widerstand. Zieh R_1 ab.' },
  ]; },
  tipps: () => ['R_1 und R_2 liegen in Reihe an 24 V.', 'I = U : (R_1 + R_2). Bei b) bleibt nur R_1 übrig.', 'c) R_ges = U : I, dann R_1 abziehen. d) Halber Nennwert: 15 mA.'],
  loesung: (p) => { const r = r17(p); return [
    `Formel ohne Zahlen: ${eq('I = U : (R_1 + R_2)')}, ${eq('R_2 = U : I − R_1')}`,
    `a) ${eq(`${m('I')} = ${p.U} V : (${p.R1} + ${p.R2}) Ω = ${m(fmt(r.min) + ' mA')}`)}. Hier löst noch nichts aus.`,
    `b) ${eq(`${m('I')} = ${p.U} V : ${p.R1} Ω = ${m(fmt(r.max, 1) + ' mA')}`)}. R_1 begrenzt den Strom. Darum kann nichts kaputtgehen.`,
    `c) ${eq(`R_2 = ${p.U} V : ${fmt(p.I / 1000, 3)} A − ${p.R1} Ω = ${fmt(r.poti, 0)} Ω`)}`,
    `d) ${['Zwischen 15 und 30 mA: Der RCD ist in Ordnung.', 'Unter 15 mA: Der RCD löst zu früh aus. Er würde im Betrieb ohne echten Fehler abschalten.', 'Über 30 mA: Der RCD löst zu spät aus. Er schützt nicht richtig und muss weg.'][urteil17(p.I)]} Man misst dreimal und nimmt den Durchschnitt.`,
    '<b>Warnung:</b> Einen eingebauten RCD am 230-V-Netz prüft nur die Elektrofachperson. Strom durch den Körper kann tödlich sein.',
  ]; },
  loesungsbild: (p) => b17(p, { I: `${p.I} mA`, weg: true, Rpoti: `${fmt(r17(p).poti, 0)} Ω` }),
});

// ---------- pk18: RCD löst nicht aus ----------
export type P18 = { I: number; durch: boolean; o: number[][] };
export const b18 = (p: P18, o: Partial<Parameters<typeof B.rcd>[0]> = {}) => B.rcd({ U: '24 V', R1: '560 Ω', R2: '', Rpoti: ' ', I: `${p.I} mA`, durch: p.durch, ...o });
const PK18: Task<P18> = task<P18>({
  id: 'pk18', karte: 'pruefen', stufe: 3, familie: 'fehler', title: 'Löst dieser RCD aus?', src: `${AL}38 (weitergedacht)`,
  gen: () => ({ I: pick([35, 38, 40]), durch: Math.random() < 0.7, o: ord(3, 2, 3) }),
  draw: (p) => b18(p),
  text: (p) => `Tim hat die Prüfschaltung nachgebaut. Der Strommesser zeigt ${m(p.I + ' mA')}, der RCD ist für 30 mA gebaut und in Ordnung. Verfolge den ganzen Stromweg im Bild. a) Welchen Unterschied misst der Ringwandler im RCD? b) Löst der RCD aus? c) Wie muss der Rückweg für eine richtige Prüfung laufen?`,
  asks: (p) => [
    W('a) Unterschied', p.o[0], p.durch ? '0 mA' : `${p.I} mA`, [[p.durch ? `${p.I} mA` : '0 mA', p.durch ? 'Das ist der Strom in einem Leiter. Der gleiche Strom fliesst durch den RCD zurück. Beide heben sich auf.' : 'Null wäre es, wenn der Rückweg auch durch den RCD ginge.'], [`${2 * p.I} mA`, 'Hin und zurück fliessen in Gegenrichtung. Man zählt sie nicht zusammen, man zieht sie ab.']]),
    W('b) Auslösung', p.o[1], p.durch ? 'nein' : 'ja', [[p.durch ? 'ja' : 'nein', p.durch ? 'Ein RCD vergleicht Hin- und Rückstrom. Die Grösse allein zählt nicht.' : `${p.I} mA Unterschied sind mehr als 30 mA.`]]),
    W('c) Rückweg', p.o[2], 'am RCD vorbei, direkt zum Transformator', [['durch den RCD, über die Klemmen N und N', 'So laufen Hin- und Rückstrom durch den Ring. Der Unterschied ist null.'], ['durch den RCD, nochmals über 1 und 2', 'Diese Klemmen braucht schon der Hinweg. Das wäre ein Kurzschluss am Prüfwiderstand vorbei.']]),
  ],
  tipps: () => ['Ein RCD vergleicht den Strom hinein mit dem Strom zurück.', 'Fahre mit dem Finger vom Transformator durch den ganzen Kreis. Wie oft gehst du durch den Ring?', 'Hinweg und Rückweg im Ring: Unterschied null.'],
  loesung: (p) => [
    p.durch ? `a) Der Strom fliesst über 1–2 hin und über N–N zurück. Beide gehen durch den Ring: ${eq(`Differenz = ${p.I} mA − ${p.I} mA = 0 mA`)}` : `a) Nur der Hinweg geht durch den Ring: ${eq(`Differenz = ${p.I} mA − 0 mA = ${p.I} mA`)}`,
    p.durch ? 'b) Nein. Für den RCD sieht das aus wie ein gesunder Verbraucher.' : 'b) Ja. Der Unterschied ist grösser als 30 mA.',
    'c) Der Rückweg muss am RCD vorbei laufen. Das ahmt den Fehlerstrom nach, der im echten Netz über die Erde zurückfliesst.',
    '<b>Warnung:</b> Ein RCD schützt dich nicht, wenn du L und N gleichzeitig berührst. Er merkt keinen Unterschied. Der Strom kann tödlich sein.',
  ],
  loesungsbild: (p) => b18(p, { weg: true }),
});

// ---------- pk19: indirekte Leistungsmessung ----------
export type P19 = { UN: number; PN: number; U: number; I: number; o: number[] };
export const b19 = (p: P19, werte?: string) => B.messung({ last: 'lampe', name: p.UN > 50 ? '–EA1' : '–PF1', quelle: `${p.UN} V`, ac: p.UN > 50, U: `${fmt(p.U, 1)} V`, I: `${fmt(p.I)} mA`, vor: true, werte });
const PK19: Task<P19> = task<P19>({
  id: 'pk19', karte: 'leistung', stufe: 2, familie: 'rechnen', title: 'Leistung einer Lampe indirekt messen', src: `${AL}47–49`,
  gen: erst<P19>({ UN: 230, PN: 100, U: 228.6, I: 428, o: [1, 0, 2] }, () => ({ ...pick([{ UN: 24, PN: 5, U: 23.6, I: 192 }, { UN: 24, PN: 3, U: 24.2, I: 116 }, { UN: 12, PN: 10, U: 11.6, I: 795 }, { UN: 230, PN: 60, U: 227, I: 252 }, { UN: 230, PN: 40, U: 233, I: 181 }]), o: ord(3)[0] })),
  draw: (p) => b19(p),
  text: (p) => `${p.UN > 50 ? '<b>Warnung:</b> 230 V sind lebensgefährlich. Diese Messung macht nur die Fachperson, du wertest das Protokoll aus. ' : ''}Auf einer Glühlampe steht ${p.UN} V / ${v(p.PN + ' W')}. Gemessen wurden die Werte im Bild. a) Welche Leistung nimmt sie auf? b) Um wie viel Prozent weicht das von der Angabe auf der Lampe ab? c) Bei welchem Gerät an Wechselspannung gibt U · I <b>nicht</b> die Wirkleistung?`,
  asks: (p) => { const P = (p.U * p.I) / 1000; return [{ k: 'a) P', unit: 'W', v: P, d: P >= 10 ? 1 : 2 }, { k: 'b) Abweichung', unit: '%', v: Math.abs(R.abw(P, p.PN)), d: 1, tol: 0.08 }, W('c) Gerät', p.o, 'Elektromotor', [['Heizlüfter nur mit Heizdraht', 'Ein Heizdraht ist ein Widerstand. Strom und Spannung laufen gleichzeitig, U · I stimmt.'], ['Lötkolben', 'Ein Lötkolben heizt mit einem Widerstand. U · I stimmt.']])]; },
  fehler: (p) => [{ ask: 0, v: p.U * p.I, msg: 'Der Strom steht in mA. In A umrechnen.' }],
  tipps: () => ['P = U · I. Strom in A einsetzen.', 'Abweichung = (P − P_N) : P_N · 100 %.', 'In welchem Gerät stecken Spulen? Dort verschieben sich Strom und Spannung.'],
  loesung: (p) => { const P = (p.U * p.I) / 1000, a = R.abw(P, p.PN); return [
    `Formel ohne Zahlen: ${eq('P = U · I')}, ${eq('Abweichung = (P − P_N) : P_N · 100 %')}`,
    `a) ${eq(`${v('P')} = ${fmt(p.U, 1)} V · ${fmt(p.I / 1000, 4)} A = ${v(fmt(P) + ' W')}`)}`,
    `b) ${eq(`(${fmt(P)} − ${p.PN}) W : ${p.PN} W · 100 % = ${a < 0 ? '−' : '+'}${fmt(Math.abs(a), 1)} %`)}`,
    'c) Der Motor hat Spulen. Strom und Spannung sind verschoben, U · I ist nur die Scheinleistung. Dort braucht es ein Wattmeter.',
    '«Indirekt» heisst: Du misst U und I und rechnest daraus die Leistung.',
  ]; },
});

// ---------- pk20: Wattmeter verbinden ----------
export const plan20: SchaltplanAsk = {
  kind: 'schaltplan', k: 'Wattmeter anschliessen',
  basis: () => {
    const s = blatt(410, 'Wattmeter, Netz und Verbraucher zum Verbinden');
    B.wattGehaeuse(s, 190, 170);
    txt(s, 280, 36, '–PG1', { ...mitte, 'font-weight': 600 });
    kl(s, 70, 290); kl(s, 70, 370); txt(s, 48, 297, 'L1', { ...mitte, 'text-anchor': 'end' }); txt(s, 48, 377, 'N', { ...mitte, 'text-anchor': 'end' });
    line(s, 520, 230, 520, 330, { 'stroke-width': 2 }); B.rV(s, 520, 245, 315); kl(s, 520, 230); kl(s, 520, 330); txt(s, 546, 287, 'R', { ...mitte, 'font-weight': 600 });
    return s;
  },
  klemmen: [
    { id: 'L', name: 'Leiter L1', x: 70, y: 290, ri: 'r' }, { id: 'N', name: 'Neutralleiter N', x: 70, y: 370, ri: 'r' },
    { id: 'w1', name: 'Klemme 1', x: 190, y: 184, ri: 'u' }, { id: 'w2', name: 'Klemme 2', x: 250, y: 184, ri: 'u' }, { id: 'w3', name: 'Klemme 3', x: 310, y: 184, ri: 'u' }, { id: 'w5', name: 'Klemme 5', x: 370, y: 184, ri: 'u' },
    { id: 'r1', name: 'Verbraucher oben', x: 520, y: 230, ri: 'o' }, { id: 'r2', name: 'Verbraucher unten', x: 520, y: 330, ri: 'u' },
  ],
  soll: [['L', 'w1'], ['L', 'w2'], ['w3', 'r1'], ['w5', 'N'], ['r2', 'N']],
  warum: ['Der Strompfad liegt in Reihe: Der Strom geht bei Klemme 1 hinein.', 'Der Spannungspfad beginnt am gleichen Leiter L1, an Klemme 2.', 'Bei Klemme 3 kommt der Strom heraus und geht zum Verbraucher.', 'Der Spannungspfad endet am Neutralleiter. So liegt er parallel zum Verbraucher.', 'Vom Verbraucher geht es zurück zum Neutralleiter.'],
  sperr: [[154, 40, 254, 142], [504, 236, 32, 88]],
  weich: [[20, 276, 34, 28], [20, 356, 34, 28], [536, 270, 26, 30]],
};
const PK20: Task<{ o: number[] }> = task<{ o: number[] }>({
  id: 'pk20', karte: 'leistung', stufe: 3, familie: 'bild', title: 'Wattmeter anschliessen', src: `${AL}50`,
  gen: () => ({ o: ord(3)[0] }),
  text: () => 'Ein Wattmeter hat zwei Pfade. Dick gezeichnet ist der Strompfad (Klemmen 1 und 3), dünn der Spannungspfad (Klemmen 2 und 5). a) Verbinde das Wattmeter so, dass es die Leistung des Verbrauchers R richtig und positiv anzeigt. Eingang des Strompfads ist 1, Eingang des Spannungspfads ist 2. Beide Eingänge kommen direkt an L1. b) Womit kannst du die zwei Pfade vergleichen? <b>Warnung:</b> An 230 V kann ein Stromschlag tödlich sein. Du zeichnest nur, anschliessen darf die Elektrofachperson.',
  asks: (p) => [plan20, W('b) Vergleich', p.o, '1–3 wie ein Strommesser, 2–5 wie ein Spannungsmesser', [['1–3 wie ein Spannungsmesser, 2–5 wie ein Strommesser', 'Umgekehrt. Der dicke Pfad 1–3 führt den ganzen Strom.'], ['1–3 wie ein Strommesser, 2–5 auch wie ein Strommesser', 'Für die Leistung braucht das Gerät Strom und Spannung.']])],
  tipps: () => ['Der Strompfad liegt in Reihe wie ein Strommesser.', 'L1 → 1, 3 → Verbraucher, Verbraucher → N.', 'Der Spannungspfad liegt zwischen L1 und N: 2 an L1, 5 an N.'],
  loesung: () => ['Strompfad: L1 → 1 → 3 → Verbraucher → N. Der ganze Strom fliesst durch das dicke Stück.', 'Spannungspfad: 2 an L1 und 5 an N. Er misst die Spannung am Verbraucher.', 'Das Gerät multipliziert beides und berücksichtigt auch die Phasenverschiebung. Darum stimmt es auch beim Motor. Das heisst direkte Leistungsmessung.', 'Messbereiche für U und I nie kleiner als die echten Werte wählen, auch wenn der Zeiger kaum ausschlägt.'],
  loesungsbild: () => schaltplanLoesung(plan20),
});

// ---------- pk21: Vorzeichen ----------
export type P21 = { vI: boolean; vU: boolean; U: number; I: number; o: number[][] };
export const b21 = (p: P21, o: Partial<Parameters<typeof B.wattmeter>[0]> = {}) => B.wattmeter({ vI: p.vI, vU: p.vU, U: `${p.U} V`, I: `${fmt(p.I)} A`, ...o });
const PK21: Task<P21> = task<P21>({
  id: 'pk21', karte: 'leistung', stufe: 2, familie: 'fehler', title: 'Zeigt das Wattmeter richtig an?', src: `${AL}50 (Tabelle)`,
  gen: () => ({ ...pick([{ vI: true, vU: false }, { vI: false, vU: true }, { vI: true, vU: true }, { vI: false, vU: false }]), U: 230, I: pick([1.2, 2, 3.5, 4.4]), o: ord(2, 4) }),
  draw: (p) => b21(p),
  text: () => 'Eingang des Strompfads ist Klemme 1, Eingang des Spannungspfads ist Klemme 2. Verfolge im Bild, wo L1 ankommt. Der Verbraucher ist ein Heizwiderstand. a) Wie gross ist seine Leistung? b) Ist die Anzeige positiv oder negativ? c) Was ist vertauscht?',
  asks: (p) => { const neg = p.vI !== p.vU, i = p.vI ? (p.vU ? 3 : 1) : p.vU ? 2 : 0; const t: [string, string][] = [['nichts', 'Verfolge L1: Kommt er an Klemme 1 und an Klemme 2 an?'], ['nur der Strompfad', 'Prüfe beide Pfade: L1 gehört an 1 und an 2.'], ['nur der Spannungspfad', 'Prüfe beide Pfade: L1 gehört an 1 und an 2.'], ['beide Pfade', 'Mindestens ein Pfad ist hier richtig angeschlossen.']]; return [
    { k: 'a) P', unit: 'W', v: p.U * p.I, d: 0 },
    W('b) Anzeige', p.o[0], neg ? 'negativ' : 'positiv', [[neg ? 'positiv' : 'negativ', p.vI && p.vU ? 'Beide Pfade sind verdreht. Minus mal Minus gibt Plus.' : neg ? 'Genau ein Pfad ist verdreht. Das gibt ein Minus.' : 'Kein Pfad ist verdreht.']]),
    W('c) vertauscht', p.o[1], t[i][0], t.filter((_, k) => k !== i)),
  ]; },
  tipps: () => ['a) Heizwiderstand: P = U · I.', 'Strompfad richtig: L1 an 1. Spannungspfad richtig: L1 an 2.', 'Ein Pfad verdreht: negativ. Beide verdreht: wieder positiv, wie Minus mal Minus.'],
  loesung: (p) => [
    `a) ${eq(`${v('P')} = ${l('U')} · ${m('I')} = ${p.U} V · ${fmt(p.I)} A = ${v(fmt(p.U * p.I, 0) + ' W')}`)}`,
    `b) Strompfad ${p.vI ? 'verdreht (−)' : 'richtig (+)'}, Spannungspfad ${p.vU ? 'verdreht (−)' : 'richtig (+)'}. Die Anzeige ist ${p.vI !== p.vU ? 'negativ' : 'positiv'}.`,
    `c) ${p.vI && p.vU ? 'Beide Pfade sind vertauscht. Die Anzeige stimmt trotzdem.' : p.vI ? 'Klemmen 1 und 3 tauschen.' : p.vU ? 'Klemmen 2 und 5 tauschen.' : 'Alles ist richtig angeschlossen.'} Das gilt auch bei Wechselspannung.`,
    '<b>Warnung:</b> Vor dem Umklemmen ausschalten und Spannungsfreiheit prüfen. 230 V können tödlich sein. Das macht die Elektrofachperson.',
  ],
  loesungsbild: (p) => b21(p, { farbe: true, anzeige: `${p.vI !== p.vU ? '−' : '+'}${fmt(p.U * p.I, 0)} W` }),
});

// ---------- pk22: Motor einphasig ----------
export type P22 = { I: number; P: number; o: number[] };
export const b22 = (p: P22, werte?: string) => B.messung({ last: 'motor', name: '–MA1', quelle: '230 V', ac: true, U: '230 V', I: `${fmt(p.I)} A`, W: `${p.P} W`, werte });
const PK22: Task<P22> = task<P22>({
  id: 'pk22', karte: 'leistung', stufe: 3, familie: 'fehler', title: 'Welche Zahl gehört ins Protokoll?', src: `${AL}47 und 50 (eigene Werte)`,
  gen: () => ({ ...pick([{ I: 4.2, P: 770 }, { I: 2.8, P: 450 }, { I: 6.5, P: 1270 }, { I: 1.6, P: 240 }]), o: ord(3)[0] }),
  draw: (p) => b22(p),
  text: () => 'An einem Wechselstrommotor wurden Spannung, Strom und Leistung zugleich gemessen. Lena rechnet nur U · I und schreibt das als Leistung ins Protokoll. a) Welchen Wert schreibt sie auf? b) Wie gross ist der Leistungsfaktor cos φ? c) Um wie viel Prozent ist ihr Wert zu hoch? d) Was hat sie in Wirklichkeit berechnet?',
  asks: (p) => { const S = 230 * p.I; return [{ k: 'a) U · I', unit: 'VA', v: S, d: 0 }, { k: 'b) cos φ', unit: '', v: p.P / S, d: 2, tol: 0.02 }, { k: 'c) zu hoch um', unit: '%', v: R.abw(S, p.P), d: 0, tol: 0.04 }, W('d) Grösse', p.o, 'die Scheinleistung S', [['die Wirkleistung P', 'Die Wirkleistung zeigt das Wattmeter. Sie ist kleiner als U · I.'], ['die mechanische Leistung', 'Die Leistung an der Welle ist noch kleiner als die Wirkleistung.']])]; },
  fehler: (p) => { const S = 230 * p.I; return [{ ask: 1, v: S / p.P, msg: 'Verkehrt herum. cos φ ist nie grösser als 1: Wirkleistung durch Scheinleistung.' }, { ask: 2, v: (1 - p.P / S) * 100, msg: 'Bezugswert ist der richtige Wert, also die Wirkleistung vom Wattmeter.' }]; },
  tipps: () => ['S = U · I. Einheit VA, damit man sie nicht mit W verwechselt.', 'cos φ = P : S. Das Wattmeter zeigt P.', 'Zu hoch um: (S − P) : P · 100 %.'],
  loesung: (p) => { const S = 230 * p.I; return [
    `Formel ohne Zahlen: ${eq('S = U · I')}, ${eq('cos φ = P : S')}, ${eq('Abweichung = (S − P) : P · 100 %')}`,
    `a) ${eq(`S = 230 V · ${fmt(p.I)} A = ${fmt(S, 0)} VA`)}`, `b) ${eq(`cos φ = ${p.P} W : ${fmt(S, 0)} VA = ${fmt(p.P / S, 2)}`)}`,
    `c) ${eq(`(${fmt(S, 0)} − ${p.P}) : ${p.P} · 100 % = ${fmt(R.abw(S, p.P), 0)} %`)}`,
    `d) U · I ist beim Motor die Scheinleistung. Ins Protokoll gehört ${v('P = ' + p.P + ' W')}, direkt vom Wattmeter abgelesen.`,
  ]; },
});

// ---------- pk23: Einwattmeter ----------
export type P23 = { R: number };
const PK23: Task<P23> = task<P23>({
  id: 'pk23', karte: 'leistung', stufe: 3, familie: 'waswaere', title: 'Drei Heizstäbe, ein Wattmeter', src: `${AL}51 (weitergedacht)`,
  gen: () => ({ R: pick([23, 46, 50, 92, 115]) }),
  draw: (p) => B.einWatt({ R: `${p.R} Ω` }),
  text: (p) => `Ein Ofen hat drei gleiche Heizstäbe mit je ${p.R} Ω. Jeder liegt zwischen einem Aussenleiter und dem Neutralleiter, also an ${l('230 V')}. Das Wattmeter misst nur den Heizstab an L1. a) Welcher Strom fliesst in L1? b) Was zeigt das Wattmeter? c) Wie gross ist die ganze Leistung? d) Später brennt R_3 durch. Welche Leistung hat der Ofen dann wirklich?`,
  asks: (p) => { const P = 230 ** 2 / p.R; return [{ k: 'a) I', unit: 'A', v: 230 / p.R, d: 2 }, { k: 'b) P_1', unit: 'W', v: P, d: 0 }, { k: 'c) P_tot', unit: 'W', v: 3 * P, d: 0 }, { k: 'd) P ohne R_3', unit: 'W', v: 2 * P, d: 0 }]; },
  fehler: (p) => { const P = 230 ** 2 / p.R; return [
    { ask: 2, v: Math.sqrt(3) * P, msg: 'Das Wattmeter misst schon einen ganzen Heizstab. Drei Stäbe: mal 3, nicht mal √3.' },
    { ask: 3, v: 3 * P, msg: 'Das würde Lena rechnen: Das Wattmeter in L1 zeigt immer noch gleich viel. Ein Stab heizt aber nicht mehr.' },
  ]; },
  tipps: () => ['Jeder Heizstab ist ein eigener Stromkreis an 230 V.', 'I = U : R, P_1 = U · I, P_tot = 3 · P_1.', 'Ohne R_3 heizen noch zwei Stäbe. Das Wattmeter in L1 merkt davon nichts.'],
  loesung: (p) => { const I = 230 / p.R, P = 230 * I; return [
    `Formel ohne Zahlen: ${eq('I = U : R')}, ${eq('P_1 = U · I')}, ${eq('P_tot = 3 · P_1')}`,
    `a) ${eq(`${m('I')} = 230 V : ${p.R} Ω = ${m(fmt(I) + ' A')}`)}`, `b) ${eq(`${v('P_1')} = 230 V · ${fmt(I)} A = ${v(fmt(P, 0) + ' W')}`)}`,
    `c) ${eq(`${v('P_tot')} = 3 · ${fmt(P, 0)} W = ${v(fmt(3 * P, 0) + ' W')}`)}`,
    `d) ${eq(`${v('P')} = 2 · ${fmt(P, 0)} W = ${v(fmt(2 * P, 0) + ' W')}`)}. Das Wattmeter zeigt immer noch ${fmt(P, 0)} W, mal 3 wäre falsch.`,
    'Darum prüft man zuerst alle drei Ströme. Nur wenn sie gleich gross sind (symmetrische Belastung), genügt ein Wattmeter.',
  ]; },
  loesungsbild: (p) => B.einWatt({ R: `${p.R} Ω`, P1: `P_1 = ${fmt(230 ** 2 / p.R, 0)} W`, I: `I = ${fmt(230 / p.R)} A`, defekt: true }),
});

// ---------- pk24: Drehstrommotor ----------
export type P24 = { I: [number, number, number]; U: number; P: number; o: number[][] };
export const r24 = (p: P24) => { const I = (p.I[0] + p.I[1] + p.I[2]) / 3, S = R.s3(p.U, I); return { I, S, c: p.P / S }; };
export const b24 = (p: P24, o: Partial<Parameters<typeof B.motor3>[0]> = {}) => B.motor3({ I: p.I.map((x) => `${fmt(x)} A`), U: `${p.U} V`, P: `${fmt(p.P)} W`, ...o });
const PK24: Task<P24> = task<P24>({
  id: 'pk24', karte: 'leistung', stufe: 3, familie: 'kette', title: 'Drehstrommotor: Messung nachrechnen', src: `${AL}52–53`,
  gen: erst<P24>({ I: [1.82, 1.8, 1.84], U: 398, P: 200, o: [[0, 1, 2], [1, 0]] }, () => ({ ...pick([{ I: [5.2, 5.1, 5.3], U: 400, P: 2900 }, { I: [3.4, 3.5, 3.3], U: 398, P: 380 }, { I: [8.1, 8.2, 8], U: 402, P: 4680 }, { I: [2.1, 2.2, 2.15], U: 400, P: 240 }] as { I: [number, number, number]; U: number; P: number }[]), o: ord(3, 2) })),
  draw: (p) => b24(p),
  text: () => '<b>Warnung:</b> 400 V sind lebensgefährlich. Gemessen hat die Elektrofachperson, du wertest aus. Das Bild zeigt die Messwerte an einem Drehstrommotor. Der Leistungsmesser –PG4 zeigt schon die Leistung aller drei Leiter zusammen. a) Wie gross ist der Strom im Durchschnitt? b) Wie gross ist die Scheinleistung S? c) Wie gross ist cos φ? d) Sind die drei Leiter gleich belastet? e) Läuft der Motor leer oder belastet?',
  asks: (p) => { const r = r24(p), leer = r.c < 0.4; return [
    { k: 'a) I', unit: 'A', v: r.I, d: 2 }, { k: 'b) S', unit: 'VA', v: r.S, d: 0 }, { k: 'c) cos φ', unit: '', v: r.c, d: 2, tol: 0.035 },
    W('d) Belastung', p.o[0], 'praktisch gleich, also symmetrisch', [['deutlich verschieden, also unsymmetrisch', 'Die Ströme unterscheiden sich nur um wenige Prozent. Das gilt als symmetrisch.'], ['nur zwei gleich, also ist ein Leiter defekt', 'Bei einem Defekt wäre ein Strom fast null oder viel grösser.']]),
    W('e) Betrieb', p.o[1], leer ? 'leer' : 'belastet', [[leer ? 'belastet' : 'leer', leer ? 'Belastet liegt cos φ meist zwischen 0,7 und 0,9. Hier ist er viel kleiner.' : 'Im Leerlauf ist cos φ klein, etwa 0,1 bis 0,3. Hier ist er viel grösser.']]),
  ]; },
  fehler: (p) => { const r = r24(p); return [
    { ask: 1, v: p.U * r.I, msg: 'Beim Drehstrom kommt der Faktor √3 dazu.' }, { ask: 1, v: 3 * p.U * r.I, msg: 'Der Faktor ist √3 = 1,73, nicht 3. U ist die Spannung zwischen zwei Aussenleitern.' },
    { ask: 2, v: r.S / p.P, msg: 'Verkehrt herum: cos φ = P : S, nie grösser als 1.' },
  ]; },
  tipps: () => ['Durchschnitt: alle drei Ströme addieren, durch 3 teilen.', 'S = √3 · U · I. U ist die Spannung zwischen zwei Leitern.', 'cos φ = P : S. Im Leerlauf braucht der Motor fast nur Strom für sein Magnetfeld.'],
  loesung: (p) => { const r = r24(p); return [
    `Formel ohne Zahlen: ${eq('P = √3 · U · I · cos φ')}, ${eq('S = √3 · U · I')}, ${eq('cos φ = P : S')}`,
    `a) ${eq(`${m('I')} = (${p.I.map((x) => fmt(x)).join(' + ')}) A : 3 = ${m(fmt(r.I) + ' A')}`)}`,
    `b) ${eq(`S = √3 · ${p.U} V · ${fmt(r.I)} A = ${fmt(r.S, 0)} VA`)}`, `c) ${eq(`cos φ = ${p.P} W : ${fmt(r.S, 0)} VA = ${fmt(r.c, 2)}`)}`,
    'd) Die Ströme sind fast gleich: symmetrische Belastung. Darum genügt ein Leistungsmesser.',
    `e) cos φ ist ${r.c < 0.4 ? 'sehr klein: Der Motor läuft leer. Der Strom baut fast nur das Magnetfeld auf.' : 'hoch: Der Motor arbeitet unter Last.'}`,
  ]; },
});

export const TEIL2: Task[] = [PK11, PK12, PK13, PK14, PK15, PK16, PK17, PK18, PK19, PK20, PK21, PK22, PK23, PK24] as Task[];
