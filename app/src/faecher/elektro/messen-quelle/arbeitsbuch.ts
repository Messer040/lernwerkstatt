// Belastungskennlinie ablesen, Anlasser, Solarmodul, Zeigermessgerät mit Klasse (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026).
// Aufgabenlogik nach Arbeitsbuch Physik 143/3–4, 144/5–12, 145/1–12, 146/1–6, 148/p2. Eigene Texte, Werte und Bilder.
// Kl. und Fehlergrenze G wie in zeichnung/messen (Karte «Abweichung in Prozent»).
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm } from '../leistung/bilder-ap';
import { C } from '../../../core/draw/svg';
import { ersatzquelle } from './bilder';
import { solar, zeigergeraet, type Mpp } from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ';

// ---------- Formeln (auch für den Test mit den Buchwerten) ----------
/** Quelle aus zwei Belastungspunkten. */
export const quelle = (U1: number, I1: number, U2: number, I2: number) => { const Ri = (U1 - U2) / (I2 - I1), U0 = U1 + I1 * Ri; return { Ri, U0, Ik: U0 / Ri }; };
/** Fehlergrenze G in der Einheit des Messbereichs. */
export const grenze = (K: number, ME: number) => (K / 100) * ME;
/** Grösste Abweichung in % vom Messwert. */
export const prozent = (K: number, ME: number, Mg: number) => (K * ME) / Mg;

// ---------- wsq20: Belastungskennlinie aus zwei Punkten ----------
type P20 = { i1: number; u1: number; i2: number; u2: number; i3: number; x: [number, number, number]; y: [number, number, number] };
const q20 = (p: P20) => quelle(p.u1, p.i1, p.u2, p.i2);
const d20 = (p: P20, voll: boolean) => {
  const q = q20(p), u3 = q.U0 - q.Ri * p.i3;
  return diagramm({
    titel: 'Belastungspunkte einer Spannungsquelle', x: p.x, y: p.y, xn: 'I in A', yn: 'U in V',
    kurven: voll ? [{ pts: [[0, q.U0], [q.Ik, 0]], farbe: C.L }] : [],
    punkte: [{ x: p.i1, y: p.u1, n: '1' }, { x: p.i2, y: p.u2, n: '2' }, ...(voll ? [{ x: p.i3, y: u3, n: '3', lot: true }] : [])],
  });
};
const WSQ20: Task = task({
  id: 'wsq20', karte: 'quelle', stufe: 3, familie: 'bild', title: 'Belastungskennlinie selbst zeichnen', src: `${AP}143/3–4 und 144/6 (eigene Werte)`,
  gen: () => pick<P20>([
    { i1: 1, u1: 10, i2: 3, u2: 6, i3: 4, x: [0, 8, 1], y: [0, 14, 2] },
    { i1: 2, u1: 6, i2: 4, u2: 3, i3: 1, x: [0, 8, 1], y: [0, 10, 1] },
    { i1: 2, u1: 5, i2: 6, u2: 3, i3: 8, x: [0, 14, 2], y: [0, 7, 1] },
    { i1: 2, u1: 18, i2: 4, u2: 12, i3: 6, x: [0, 10, 1], y: [0, 27, 3] },
    { i1: 1, u1: 8, i2: 4, u2: 5, i3: 6, x: [0, 10, 1], y: [0, 10, 1] },
  ]),
  draw: (p) => d20(p, false),
  text: (p) => `Ein Netzgerät wurde zweimal belastet. Das Bild zeigt die zwei Messpunkte massstäblich. Übertrage das Diagramm auf Häuschenpapier und zeichne die Kennlinie als Gerade durch beide Punkte bis zu den Achsen. a) Wie gross ist die Leerlaufspannung U_0? b) Wie gross ist der Kurzschlussstrom I_K? c) Wie gross ist der Innenwiderstand R_i? d) Welche Klemmenspannung stellt sich bei ${m('I = ' + p.i3 + ' A')} ein? e) Welche Leistung bekommt der Verbraucher dann?`,
  asks: (p) => { const q = q20(p), u = q.U0 - q.Ri * p.i3; return [{ k: 'a) U_0', unit: 'V', v: q.U0, tol: 0.03 }, { k: 'b) I_K', unit: 'A', v: q.Ik, tol: 0.03 }, { k: 'c) R_i', unit: 'Ω', v: q.Ri, tol: 0.03 }, { k: 'd) U', unit: 'V', v: u, tol: 0.04 }, { k: 'e) P', unit: 'W', v: u * p.i3, tol: 0.04 }]; },
  fehler: (p) => { const q = q20(p); return [
    { ask: 0, v: p.u1, msg: 'Bei Punkt 1 fliesst schon Strom. U_0 liest du bei I = 0 ab, also links auf der U-Achse.' },
    { ask: 1, v: p.i2, msg: 'Punkt 2 ist nicht der Kurzschluss. Verlängere die Gerade bis U = 0.' },
    { ask: 2, v: p.u1 / p.i1, msg: 'U : I ist der Lastwiderstand. Für R_i nimmst du die Unterschiede: ΔU : ΔI oder U_0 : I_K.' },
    { ask: 4, v: q.U0 * p.i3, msg: 'Am Verbraucher liegt nur die Klemmenspannung aus d), nicht U_0.' },
  ]; },
  tipps: () => ['Leerlauf: I = 0. Kurzschluss: U = 0. Das sind die Schnittpunkte mit den Achsen.', 'R_i = U_0 : I_K. Kontrolle: ΔU : ΔI zwischen den zwei Punkten.', 'd) Beim Strom senkrecht hinauf bis zur Geraden, dann waagrecht zur U-Achse. e) P = U · I.'],
  loesung: (p) => { const q = q20(p), u = q.U0 - q.Ri * p.i3; return [
    `Formel ohne Zahlen: ${eq('R_i = U_0 : I_K')}, ${eq('U = U_0 − I · R_i')}, ${eq('P = U · I')}`,
    `Punkte: 1) ${m(p.i1 + ' A')} / ${l(p.u1 + ' V')}, 2) ${m(p.i2 + ' A')} / ${l(p.u2 + ' V')}. Gerade bis zu den Achsen ziehen (Bild).`,
    `a) Schnittpunkt mit der U-Achse: ${eq(`${l('U_0')} = ${l(fmt(q.U0) + ' V')}`)}`,
    `b) Schnittpunkt mit der I-Achse: ${eq(`${m('I_K')} = ${m(fmt(q.Ik) + ' A')}`)}`,
    `c) ${eq(`R_i = ${fmt(q.U0)} V : ${fmt(q.Ik)} A = ${fmt(q.Ri)} Ω`)}. Kontrolle: ${eq(`(${p.u1} − ${p.u2}) V : (${p.i2} − ${p.i1}) A = ${fmt(q.Ri)} Ω`)}`,
    `d) Abgelesen: ${l(fmt(u) + ' V')}. Kontrolle: ${eq(`${l('U')} = ${fmt(q.U0)} V − ${p.i3} A · ${fmt(q.Ri)} Ω = ${l(fmt(u) + ' V')}`)}`,
    `e) ${eq(`P = ${fmt(u)} V · ${p.i3} A = ${fmt(u * p.i3)} W`)}`,
  ]; },
  loesungsbild: (p) => d20(p, true),
});

// ---------- wsq21: Autobatterie und Anlasser, Leistungen ----------
type P21 = { U0: number; Ri: number; I: number };
const r21 = (p: P21, k = 1) => { const R = (p.Ri * k) / 1000, U = p.U0 - p.I * R; return { U, Pa: U * p.I, Pi: p.I * p.I * R }; };
const WSQ21: Task = task({
  id: 'wsq21', karte: 'quelle', stufe: 3, familie: 'kette', title: 'Anlasser: Wo bleibt die Leistung der Batterie?', src: `${AP}144/5 (Buchwerte beim ersten Aufruf)`,
  gen: erst<P21>({ U0: 12, Ri: 40, I: 90 }, () => ({ U0: pick([12, 12.4, 12.6]), Ri: pick([10, 15, 20, 25]), I: pick([100, 120, 150]) })),
  text: (p) => `Eine Autobatterie hat ${l('U_0 = ' + fmt(p.U0) + ' V')} und den Innenwiderstand R_i = ${p.Ri} mΩ. Der Anlasser zieht ${m('I = ' + p.I + ' A')}. Zeichne zuerst das Ersatzschaltbild und trage alle Werte ein. a) Klemmenspannung U? b) Leistung P_ab im Anlasser? c) Leistung P_i, die in der Batterie zu Wärme wird? d) Wie viel Prozent der erzeugten Leistung kommen im Anlasser an? e) Welcher Strom fliesst, wenn ein Schraubenschlüssel die beiden Pole direkt verbindet?`,
  asks: (p) => { const r = r21(p); return [{ k: 'a) U', unit: 'V', v: r.U, d: 2 }, { k: 'b) P_ab', unit: 'W', v: r.Pa, d: 0 }, { k: 'c) P_i', unit: 'W', v: r.Pi, d: 1 }, { k: 'd) Anteil', unit: '%', v: (r.U / p.U0) * 100, d: 1 }, { k: 'e) I_K', unit: 'A', v: p.U0 / (p.Ri / 1000), d: 0 }]; },
  fehler: (p) => { const r = r21(p); return [
    { ask: 0, v: (p.I * p.Ri) / 1000, msg: 'Das ist der Spannungsfall am Innenwiderstand. Von U_0 abziehen.' },
    { ask: 1, v: p.U0 * p.I, msg: 'Das ist die ganze erzeugte Leistung. Am Anlasser liegt nur die Klemmenspannung.' },
    { ask: 2, v: (p.U0 * p.U0) / (p.Ri / 1000), msg: 'Am Innenwiderstand liegt nicht U_0. Rechne P_i = I² · R_i.' },
    { ask: 3, v: (r.Pi / (p.U0 * p.I)) * 100, msg: 'Das ist der verlorene Teil. Gefragt ist der Teil im Anlasser.' },
  ]; },
  tipps: () => ['U_0, R_i und Anlasser liegen in Reihe. 1 mΩ = 0,001 Ω.', 'U = U_0 − I · R_i, P_ab = U · I, P_i = I² · R_i.', 'Kontrolle: P_ab + P_i = U_0 · I. Beim Kurzschluss begrenzt nur R_i den Strom.'],
  loesung: (p) => { const r = r21(p), R = p.Ri / 1000; return [
    `Formel ohne Zahlen: ${eq('U = U_0 − I · R_i')}, ${eq('P_ab = U · I')}, ${eq('P_i = I² · R_i')}, ${eq('I_K = U_0 : R_i')}`,
    `a) ${eq(`${l('U')} = ${fmt(p.U0)} V − ${p.I} A · ${fmt(R, 3)} Ω = ${l(fmt(r.U, 2) + ' V')}`)}`,
    `b) ${eq(`P_ab = ${fmt(r.U, 2)} V · ${p.I} A = ${fmt(r.Pa, 0)} W`)}`,
    `c) ${eq(`P_i = (${p.I} A)² · ${fmt(R, 3)} Ω = ${fmt(r.Pi, 1)} W`)}. Kontrolle: ${eq(`${fmt(r.Pa, 0)} W + ${fmt(r.Pi, 1)} W = ${fmt(p.U0)} V · ${p.I} A = ${fmt(p.U0 * p.I, 0)} W`)}`,
    `d) ${eq(`${fmt(r.Pa, 0)} W : ${fmt(p.U0 * p.I, 0)} W · 100 % = ${fmt((r.U / p.U0) * 100, 1)} %`)}`,
    `e) ${eq(`${m('I_K')} = ${fmt(p.U0)} V : ${fmt(R, 3)} Ω = ${m(fmt(p.U0 / R, 0) + ' A')}`)}. <b>Warnung:</b> Nie die Pole verbinden. Das Werkzeug glüht, die Batterie kann platzen.`,
  ]; },
  loesungsbild: (p) => { const r = r21(p); return ersatzquelle({ U0: `${fmt(p.U0)} V`, Ri: `R_i = ${p.Ri} mΩ`, U: `${fmt(r.U, 2)} V`, I: `${p.I} A`, Ui: `${fmt((p.I * p.Ri) / 1000, 2)} V`, RL: `${fmt(r.U / p.I, 3)} Ω` }); },
});

// ---------- wsq22: Solarmodul ----------
const KS: Mpp[] = [{ S: 1000, U: 20, I: 8 }, { S: 750, U: 19, I: 6 }, { S: 500, U: 18, I: 4 }, { S: 250, U: 17, I: 2 }];
/** Leistung, Lastwiderstand und Wirkungsgrad im MPP. */
export const mpp = (k: Mpp, A: number) => ({ P: k.U * k.I, R: k.U / k.I, St: k.S * A, eta: (k.U * k.I) / (k.S * A) });
const WSQ22: Task = task({
  id: 'wsq22', karte: 'quelle', stufe: 3, familie: 'bild', title: 'Solarmodul: der beste Arbeitspunkt', src: `${AP}144/7–12 (eigene Kennlinien)`,
  gen: () => ({ i: pick([0, 1, 2, 3]), A: pick([0.8, 0.9, 1]) }),
  draw: () => solar(KS),
  text: (p) => `Das Bild zeigt die Kennlinien eines Solarmoduls bei vier Bestrahlungsstärken. Die Kreise zeigen den Punkt mit der grössten Leistung. Er heisst MPP (Maximum Power Point). Die Sonne scheint mit ${fmt(KS[p.i].S)} W/m², die wirksame Fläche ist A = ${fmt(p.A)} m². a) Lies U im MPP ab. b) Lies I im MPP ab. c) Welche Leistung gibt das Modul ab? d) Welchen Widerstand muss der Verbraucher haben? e) Wie gross ist der Wirkungsgrad in Prozent?`,
  asks: (p) => { const k = KS[p.i], r = mpp(k, p.A); return [{ k: 'a) U_MPP', unit: 'V', v: k.U, tol: 0.03 }, { k: 'b) I_MPP', unit: 'A', v: k.I, tol: 0.03 }, { k: 'c) P_MPP', unit: 'W', v: r.P, tol: 0.05 }, { k: 'd) R_L', unit: 'Ω', v: r.R, tol: 0.05 }, { k: 'e) η', unit: '%', v: r.eta * 100, d: 1, tol: 0.05 }]; },
  fehler: (p) => { const k = KS[p.i], r = mpp(k, p.A); return [
    { ask: 0, v: k.U * 13 ** (1 / 12), msg: 'Das ist die Leerlaufspannung (I = 0). Dort ist die Leistung null. Nimm den Kreis.' },
    { ask: 1, v: (k.I * 13) / 12, msg: 'Das ist der Kurzschlussstrom (U = 0). Dort ist die Leistung null. Nimm den Kreis.' },
    { ask: 3, v: k.I / k.U, msg: 'Umgekehrt: R = U : I.' },
    { ask: 4, v: r.P / 10, msg: `Zugeführt sind ${fmt(k.S)} W/m² · ${fmt(p.A)} m², nicht 1000 W.` },
    { ask: 4, v: r.eta, msg: 'In Prozent angeben: mal 100.' },
  ]; },
  tipps: () => ['Suche zuerst die richtige Kennlinie. Vom Kreis senkrecht hinunter: U. Waagrecht nach links: I.', 'P = U · I und R_L = U : I.', 'Zugeführt ist die Leistung der Sonne: Bestrahlungsstärke mal Fläche. η = abgegeben : zugeführt.'],
  loesung: (p) => { const k = KS[p.i], r = mpp(k, p.A); return [
    `Formel ohne Zahlen: ${eq('P_MPP = U_MPP · I_MPP')}, ${eq('R_L = U_MPP : I_MPP')}, ${eq('P_St = S · A')}, ${eq('η = P_MPP : P_St')} (S = Bestrahlungsstärke)`,
    `a) und b) Abgelesen bei ${fmt(k.S)} W/m²: ${l('U_MPP = ' + k.U + ' V')}, ${m('I_MPP = ' + k.I + ' A')}`,
    `c) ${eq(`P_MPP = ${k.U} V · ${k.I} A = ${fmt(r.P)} W`)}`,
    `d) ${eq(`R_L = ${k.U} V : ${k.I} A = ${fmt(r.R)} Ω`)}`,
    `e) Sonne: ${eq(`P_St = ${fmt(k.S)} W/m² · ${fmt(p.A)} m² = ${fmt(r.St)} W`)}, ${eq(`η = ${fmt(r.P)} W : ${fmt(r.St)} W · 100 % = ${fmt(r.eta * 100, 1)} %`)}`,
    'Bei weniger Sonne sinkt vor allem der Strom, die Spannung nur wenig. Der passende Widerstand ändert sich. Darum regelt ein Wechselrichter den Arbeitspunkt ständig nach.',
  ]; },
  loesungsbild: (p) => solar(KS, KS[p.i].S),
});

// ---------- mb8: Zeigermessgerät ablesen, Klasse ----------
type P8 = { ME: number; gr: string; a: number; K: number; o: number[] };
const se = (ME: number) => (String(ME).startsWith('3') ? 30 : 100);
const MB8: Task = task({
  id: 'mb8', karte: 'messbereich', stufe: 2, familie: 'bild', title: 'Zeigermessgerät: ablesen und Klasse beachten', src: `${AP}145/1–7, 146/1–2 (eigene Werte)`,
  gen: () => { const ME = pick([3, 10, 30, 100, 300]), S = se(ME); return { ME, gr: pick(['V', 'V', 'mA']), a: S === 30 ? pick([8, 12, 17, 21, 24, 28]) : pick([26, 38, 54, 66, 72, 86]), K: pick([1, 1.5, 2.5]), o: ord(3)[0] } as P8; },
  draw: (p) => zeigergeraet({ t: p.a / se(p.ME), bereich: `${p.ME} ${p.gr}`, klasse: fmt(p.K) }),
  text: (p) => `Das Messgerät ist auf den Bereich ${p.ME} ${p.gr} eingestellt. «Kl. ${fmt(p.K)}» heisst: Die Anzeige darf überall auf der Skala um höchstens ${fmt(p.K)} % vom Endwert des Messbereichs abweichen. a) Welche Skala passt zu diesem Bereich? b) Welchen Wert zeigt das Gerät an? c) Wie gross ist die Fehlergrenze G in ${p.gr}? d) In welchem Bereich liegt der wahre Wert? Gib den kleinsten Wert an.`,
  asks: (p) => { const S = se(p.ME), M = (p.ME / S) * p.a, G = grenze(p.K, p.ME); return [
    W('a) Skala', p.o, S === 30 ? 'innen, 0 bis 30' : 'aussen, 0 bis 100', [
      [S === 30 ? 'aussen, 0 bis 100' : 'innen, 0 bis 30', `Bereich ${p.ME}: Auf der Skala 0 bis ${S} musst du nur mit einer Zehnerzahl umrechnen.`],
      ['egal, beide Zahlen direkt', 'Die Zahl auf der Skala ist nur beim Bereich 30 oder 100 schon der Messwert.'],
    ]),
    { k: 'b) Anzeige', unit: p.gr, v: M, d: 2, tol: 0.012 }, { k: 'c) G (±)', unit: p.gr, v: G, d: 3 }, { k: 'd) kleinster Wert', unit: p.gr, v: M - G, d: 3, tol: 0.012 },
  ]; },
  fehler: (p) => { const S = se(p.ME), M = (p.ME / S) * p.a, G = grenze(p.K, p.ME); return [
    { ask: 1, v: p.a, msg: `Das ist die Zahl auf der Skala. Der Endwert ${S} bedeutet ${p.ME} ${p.gr}.` },
    { ask: 1, v: (p.a / S) * (S === 30 ? 100 : 30), msg: 'Du hast auf der falschen Skala abgelesen.' },
    { ask: 2, v: (p.K / 100) * M, msg: 'Die Klasse gilt vom Endwert des Messbereichs, nicht vom Messwert.' },
    { ask: 3, v: M + G, msg: 'Das ist der grösste mögliche Wert. Gefragt ist der kleinste.' },
  ]; },
  tipps: (p) => ['Nimm die Skala, deren Endwert zum Bereich passt (gleiche erste Ziffer).', `Skalen-Endwert ${se(p.ME)} entspricht ${p.ME} ${p.gr}. Wie viel ist ein Teil wert?`, 'G = Klasse : 100 · Endwert des Bereichs. Kleinster Wert = Anzeige − G.'],
  loesung: (p) => { const S = se(p.ME), c = p.ME / S, M = c * p.a, G = grenze(p.K, p.ME); return [
    `Formel ohne Zahlen: ${eq('c = M_E : S_E')}, ${eq('M_g = c · a')}, ${eq('G = Klasse : 100 · M_E')} (M_E = Bereich, S_E = Endwert der Skala, a = Anzeige)`,
    `a) Skala 0 bis ${S}, denn ${S} Teile sind ${p.ME} ${p.gr}: ${eq(`c = ${p.ME} ${p.gr} : ${S} = ${fmt(c, 3)} ${p.gr}`)} pro Teil`,
    `b) Zeiger auf ${p.a}: ${eq(`${p.a} · ${fmt(c, 3)} ${p.gr} = ${fmt(M, 2)} ${p.gr}`)}`,
    `c) ${eq(`G = ${fmt(p.K)} : 100 · ${p.ME} ${p.gr} = ${fmt(G, 3)} ${p.gr}`)}`,
    `d) ${eq(`${fmt(M, 2)} − ${fmt(G, 3)} = ${fmt(M - G, 3)} ${p.gr}`)} bis ${eq(`${fmt(M, 2)} + ${fmt(G, 3)} = ${fmt(M + G, 3)} ${p.gr}`)}`,
  ]; },
});

// ---------- mb9: Bereich richtig wählen (ohne Bild) ----------
type P9 = { M: number; K: number; b: number[]; i: number; gr: string; o: number[][] };
const MB9: Task = task({
  id: 'mb9', karte: 'messbereich', stufe: 2, familie: 'begruenden', title: 'Welchen Messbereich stellst du ein?', src: `${AP}146/3–6 und 148/p2 (eigene Werte)`,
  gen: () => { const x = pick([{ M: 2.4, i: 1 }, { M: 2.5, i: 1 }, { M: 8, i: 2 }, { M: 7.5, i: 2 }, { M: 24, i: 3 }, { M: 25, i: 3 }]); return { ...x, K: pick([1, 1.5, 2.5]), b: [1, 3, 10, 30, 100], gr: pick(['V', 'mA']), o: ord(5, 5) } as P9; },
  text: (p) => `Du misst mit einem Zeigergerät der Klasse ${fmt(p.K)} einen Wert von etwa ${fmt(p.M)} ${p.gr}. Das Gerät hat die Bereiche ${p.b.join(' – ')} ${p.gr}. a) Welcher Bereich gibt das genaueste Resultat? b) Wie gross ist die Abweichung dort höchstens, in Prozent vom Messwert? c) Wie gross ist sie im nächstgrösseren Bereich? d) Wie gehst du vor, wenn du den Wert vorher nicht kennst?`,
  asks: (p) => [
    W('a) Bereich', p.o[0], `${p.b[p.i]} ${p.gr}`, p.b.filter((_, j) => j !== p.i).map((b): [string, string] => [`${b} ${p.gr}`, b < p.M
      ? `Der Wert ${fmt(p.M)} ${p.gr} ist grösser als der Endwert. Der Zeiger schlägt an, das Gerät kann kaputtgehen.`
      : `Geht, aber der Zeiger schlägt nur wenig aus. Die Abweichung in Prozent wird grösser als nötig.`])),
    { k: `b) bei ${p.b[p.i]} ${p.gr}`, unit: '%', v: prozent(p.K, p.b[p.i], p.M), d: 2 },
    { k: `c) bei ${p.b[p.i + 1]} ${p.gr}`, unit: '%', v: prozent(p.K, p.b[p.i + 1], p.M), d: 2 },
    W('d) Vorgehen', p.o[1], 'Mit dem grössten Bereich beginnen, dann kleiner schalten', [
      ['Mit dem kleinsten Bereich beginnen, dann grösser schalten', 'Ist der Wert zu gross, schlägt der Zeiger hart an. Das Messwerk kann kaputtgehen.'],
      ['Mit einem mittleren Bereich beginnen, dann grösser schalten', 'Auch der mittlere Bereich kann schon zu klein sein.'],
      ['Mit dem grössten Bereich beginnen und dort auch ablesen', 'Der Anfang stimmt. Aber bei kleinem Ausschlag ist das Resultat ungenau.'],
      ['Mit dem kleinsten Bereich beginnen und die Klasse beachten', 'Die Klasse schützt nicht vor Überlastung. Beginne mit dem grössten Bereich.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.K, msg: 'Die Klasse gilt vom Endwert des Bereichs. Vom kleineren Messwert ist es mehr.' },
    { ask: 1, v: (p.K * p.M) / p.b[p.i], msg: 'Umgekehrt: Endwert durch Messwert, mal die Klasse.' },
    { ask: 2, v: p.K, msg: 'In Prozent vom Messwert ist die Abweichung im grossen Bereich deutlich grösser als die Klasse.' },
  ],
  tipps: () => ['Der Zeiger soll weit ausschlagen (letztes Drittel der Skala), aber nicht anschlagen.', 'Fehlergrenze: G = Klasse : 100 · Endwert. Danach G : Messwert · 100 %.'],
  loesung: (p) => { const z = (b: number) => eq(`G = ${fmt(p.K)} : 100 · ${b} ${p.gr} = ${fmt(grenze(p.K, b), 3)} ${p.gr}`) + ', ' + eq(`${fmt(grenze(p.K, b), 3)} : ${fmt(p.M)} · 100 % = ${fmt(prozent(p.K, b, p.M), 2)} %`); return [
    `Formel ohne Zahlen: ${eq('G = Klasse : 100 · M_E')}, ${eq('Abweichung = G : M_g · 100 %')} (M_E = Bereich, M_g = Messwert)`,
    `a) <b>${p.b[p.i]} ${p.gr}</b>: der kleinste Bereich, der grösser ist als der Messwert.`,
    `b) ${z(p.b[p.i])}`,
    `c) ${z(p.b[p.i + 1])}. G gilt auf der ganzen Skala. Bei kleinem Ausschlag macht sie im Verhältnis mehr aus.`,
    'd) Zuerst der grösste Bereich, dann schrittweise kleiner, bis der Zeiger weit ausschlägt.',
  ]; },
});

export const AUFGABEN_AP: Task[] = sauber([WSQ20, WSQ21, WSQ22]);
export const AUFGABEN_AP_MESSEN: Task[] = sauber([MB8, MB9]);
