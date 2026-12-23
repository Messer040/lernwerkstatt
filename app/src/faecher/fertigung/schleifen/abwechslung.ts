// Abwechslung Runde 2 (22.12.2026): eigene Skizze aus dem Text, Messprotokoll, Richtwerte aus dem Tabellenbuch.
// Tabellenbuch Metall S. 351 (v_c, v_w, q), S. 110 (h6), am Seitenbild geprüft. Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { RICHTWERTE, h6, hubzahl, nScheibe, nWerk, vwAus, wegPlan, wegScheibe, zeitPlan } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- sf35: Leisten zusammen aufspannen, nur Text ----------
type P35 = { l: number; b: number; k: number; bs: number; f: number; la: number; vw: number; i: number };
const w35 = (p: P35) => {
  const bg = p.k * p.b, L = wegPlan(p.l, p.la), nH = hubzahl(p.vw, L), Bg = wegScheibe(bg, p.bs, false), B1 = wegScheibe(p.b, p.bs, false);
  return { bg, L, nH, Bg, B1, t: zeitPlan(p.i, nH, Bg, p.f), t1: p.k * zeitPlan(p.i, nH, B1, p.f) };
};
const S35: Task = task<P35>({
  id: 'sf35', karte: 'zeit', stufe: 3, familie: 'kette', title: 'Mehrere Leisten in einer Aufspannung schleifen',
  gen: erst<P35>({ l: 200, b: 40, k: 4, bs: 30, f: 18, la: 8, vw: 15, i: 10 }, () => {
    const lg = pick([150, 200, 250, 300]), [bs, f] = pick([[30, 15], [30, 18], [30, 20], [40, 20], [40, 24]]);
    return { l: lg, b: pick([40, 50, 60]), k: rng(3, 5, 1), bs, f, la: Math.round(0.04 * lg), vw: pick([12, 15, 18, 20]), i: rng(6, 12, 1) };
  }),
  text: (p) => `Auf dem Magnettisch einer Flachschleifmaschine liegen ${p.k} gleiche Stahlleisten, jede ${l(`${p.l} mm`)} lang und ${l(`${p.b} mm`)} breit. Sie liegen ohne Lücke nebeneinander, die langen Seiten berühren sich. Der Tisch fährt in Längsrichtung der Leisten hin und her. Alle Leisten werden zusammen ganz überschliffen, ohne Ansatz.<br>Scheibenbreite ${l(`b_s = ${p.bs} mm`)}, Quervorschub ${l(`f = ${p.f} mm`)} je Hub, An- und Überlauf je ${l(`l_a = ${p.la} mm`)}, ${v(`v_w = ${p.vw} m/min`)}, i = ${p.i} Schnitte (Ausfeuern schon dabei).<br><b>Mach zuerst eine Skizze</b> von oben mit allen Leisten und mit der Scheibe am Anfang und am Ende.<br>Gesucht: a) Vorschubweg L, b) Weg quer B, c) Hubzahl n_H, d) t_h für alle Leisten zusammen, e) t_h, wenn du die Leisten einzeln nacheinander schleifst (${p.k} Stück).`,
  asks: (p) => { const w = w35(p); return [
    { k: 'a) L', unit: 'mm', v: w.L, exakt: true },
    { k: 'b) B', unit: 'mm', v: w.Bg, d: 1 },
    { k: 'c) n_H', unit: '1/min', v: w.nH, d: 1 },
    { k: 'd) t_h zusammen', unit: 'min', v: w.t, d: 2, tol: 0.02 },
    { k: 'e) t_h einzeln', unit: 'min', v: w.t1, d: 2, tol: 0.02 },
  ]; },
  fehler: (p) => { const w = w35(p); return [
    { ask: 0, v: p.l + p.la, msg: 'Der Tisch läuft auf beiden Seiten über. l_a kommt zweimal dazu.' },
    { ask: 0, v: p.k * p.l + 2 * p.la, msg: 'Die Leisten liegen nebeneinander, nicht hintereinander. Die Länge bleibt gleich.' },
    { ask: 1, v: w.B1, msg: 'Das ist B für eine einzelne Leiste. Zusammen ist die Fläche breiter.' },
    { ask: 1, v: w.bg, msg: 'Die Scheibe darf am Rand um b_s : 3 überstehen. B = b − b_s : 3.' },
    { ask: 1, v: p.k * w.B1, msg: 'Zuerst die ganze Breite nehmen, dann einmal b_s : 3 abziehen.' },
    { ask: 4, v: w.t1 / p.k, msg: 'Das ist die Zeit für eine Leiste. Mal Anzahl Leisten.' },
  ]; },
  tipps: (p) => [
    `Alle Leisten zusammen sind eine Fläche von ${p.l} mm × ${p.k} · ${p.b} mm.`,
    'L = l + 2 · l_a. B = b − b_s : 3 (ohne Ansatz). n_H = v_w : L mit L in m.',
    't_h = i : n_H · (B : f + 1). Für e) mit b einer Leiste rechnen, dann mal Anzahl.',
  ],
  loesung: (p) => { const w = w35(p); return [
    `Formel ohne Zahlen: ${eq('L = l + 2 · l_a')}, ${eq('B = b − b_s : 3')}, ${eq('n_H = v_w : L')}, ${eq('t_h = i : n_H · (B : f + 1)')}`,
    `a) ${eq(`L = ${p.l} mm + 2 · ${p.la} mm = <b>${w.L} mm</b>`)}`,
    `b) ${eq(`b = ${p.k} · ${p.b} mm = ${w.bg} mm`)}, ${eq(`B = ${w.bg} mm − ${p.bs} mm : 3 = <b>${fmt(w.Bg, 1)} mm</b>`)}`,
    `c) ${eq(`n_H = ${p.vw} m/min : ${fmt(w.L / 1000, 3)} m = <b>${fmt(w.nH, 1)} 1/min</b>`)}`,
    `d) ${eq(`t_h = ${p.i} : ${fmt(w.nH, 1)} 1/min · (${fmt(w.Bg, 1)} mm : ${p.f} mm + 1) = <b>${fmt(w.t, 2)} min</b>`)}`,
    `e) Eine Leiste: ${eq(`B = ${p.b} mm − ${fmt(p.bs / 3, 1)} mm = ${fmt(w.B1, 1)} mm`)}. ${p.k} Leisten: ${eq(`<b>${fmt(w.t1, 2)} min</b>`)}`,
    'Zusammen geht es etwas schneller. Wichtiger: Du spannst nur einmal auf, und alle Leisten werden genau gleich hoch.',
  ]; },
  loesungsbild: (p) => { const w = w35(p); return A.leistenTisch({ ...p, L: `L = ${w.L}`, B: `B = ${fmt(w.Bg, 1)}` }); },
});

// ---------- sf36: Messprotokoll beim Rundschleifen, Ausfeuern ----------
/** Abweichung vom Nennmass in µm nach jedem Schnitt. Erster Wert = vor dem Schleifen. Zwei gleiche Protokollarten, von Hand geplant. */
const PROT = [
  { ap: 0.025, m: [190, 155, 108, 59, 10, -3, -8] },
  { ap: 0.02, m: [152, 124, 87, 48, 9, -2, -6] },
  { ap: 0.03, m: [231, 190, 134, 74, 14, -2, -7] },
];
type P36 = { d: number; i: number; o: number[][] };
const mm = (p: P36, k: number) => p.d + PROT[p.i].m[k] / 1000;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const S36: Task = task<P36>({
  id: 'sf36', karte: 'zeit', stufe: 2, familie: 'bild', title: 'Messprotokoll: Was bringt das Ausfeuern?', src: 'h6: Tabellenbuch Metall S. 110',
  gen: erst<P36>({ d: 40, i: 0, o: ord(4) }, () => ({ d: pick([25, 28, 40, 45, 60, 70]), i: rng(0, 2, 1), o: ord(4) })),
  text: (p) => { const P = PROT[p.i]; return `Ein Lagersitz ${l(`⌀${p.d} h6`)} wird längs rundgeschliffen. Die Zustellung ist bei den Schnitten 1 bis 4 immer ${l(`a_p = ${fmt(P.ap, 3)} mm`)}. Danach kommen zwei Schnitte ohne Zustellung (Ausfeuern). Nach jedem Schnitt wurde der Durchmesser gemessen.${tab(['Schnitt', 'gemessener ⌀ in mm'], [['vorher', fmt3(mm(p, 0))], ...[1, 2, 3, 4].map((k) => [`${k}`, fmt3(mm(p, k))]), ['Ausfeuern 1', fmt3(mm(p, 5))], ['Ausfeuern 2', fmt3(mm(p, 6))]])}Gesucht: a) Um wie viel müsste der Durchmesser pro Schnitt mit Zustellung kleiner werden? b) Um wie viel wurde er in Schnitt 1 wirklich kleiner? c) Wie viel kam beim Ausfeuern zusammen noch weg? d) Mindestmass für ⌀${p.d} h6 (Toleranz im Tabellenbuch: ISO-Passungen, Einheitswelle), e) Ist der Lagersitz gut?`; },
  asks: (p) => { const P = PROT[p.i]; return [
    { k: 'a) am ⌀ pro Schnitt', unit: 'mm', v: r3(2 * P.ap), exakt: true, d: 3 },
    { k: 'b) Schnitt 1', unit: 'mm', v: r3((P.m[0] - P.m[1]) / 1000), exakt: true, d: 3 },
    { k: 'c) Ausfeuern', unit: 'mm', v: r3((P.m[4] - P.m[6]) / 1000), exakt: true, d: 3 },
    { k: 'd) Mindestmass', unit: 'mm', v: r3(p.d - h6(p.d)), exakt: true, d: 3 },
    W('e) Der Lagersitz ist …', p.o[0], 'gut, aber erst seit dem Ausfeuern', [
      ['gut, und zwar schon seit Schnitt 4', 'Nach Schnitt 4 war der Durchmesser noch grösser als das Nennmass. Bei h6 ist das Höchstmass gleich dem Nennmass.'],
      ['zu klein, er ist unter dem Mindestmass', 'Vergleiche den letzten Messwert mit d). Er liegt darüber.'],
      ['zu gross, er braucht noch einen Schnitt', 'Der letzte Messwert liegt unter dem Nennmass. Grösser darf er bei h6 nicht sein, und das ist er auch nicht.'],
    ]),
  ]; },
  fehler: (p) => { const P = PROT[p.i]; return [
    { ask: 0, v: P.ap, msg: 'a_p zählt im Radius. Am Durchmesser ist es doppelt so viel.' },
    { ask: 1, v: r3(2 * P.ap), msg: 'Das ist der geplante Wert. Rechne mit den Messwerten aus der Tabelle.' },
    { ask: 2, v: r3((P.m[4] - P.m[5]) / 1000), msg: 'Das ist nur der erste Schnitt ohne Zustellung. Beide zusammen zählen.' },
    { ask: 3, v: r3(p.d + h6(p.d)), msg: 'h liegt unter der Nulllinie. Das untere Abmass ist negativ.' },
  ]; },
  tipps: () => [
    'Die Zustellung geht in den Radius. Der Durchmesser wird auf beiden Seiten kleiner.',
    'Ziehe zwei Messwerte voneinander ab. Beim Ausfeuern: Wert nach Schnitt 4 minus letzter Wert.',
    'h6: oberes Abmass 0. Das untere Abmass steht in µm in der Tabelle. Mindestmass = Nennmass + unteres Abmass.',
  ],
  loesung: (p) => { const P = PROT[p.i]; return [
    `Formel ohne Zahlen: ${eq('Δd = 2 · a_p')} und ${eq('Mindestmass = Nennmass + unteres Abmass')}`,
    `a) ${eq(`Δd = 2 · ${fmt(P.ap, 3)} mm = <b>${fmt(2 * P.ap, 3)} mm</b>`)}`,
    `b) ${eq(`${fmt3(mm(p, 0))} mm − ${fmt3(mm(p, 1))} mm = <b>${fmt((P.m[0] - P.m[1]) / 1000, 3)} mm</b>`)}. Das ist weniger als geplant: Welle und Scheibe federn weg.`,
    `c) ${eq(`${fmt3(mm(p, 4))} mm − ${fmt3(mm(p, 6))} mm = <b>${fmt((P.m[4] - P.m[6]) / 1000, 3)} mm</b>`)}. Die Welle federt zurück, darum schleift die Scheibe ohne Zustellung weiter.`,
    `d) h6 bei ⌀${p.d}: 0 / −${fmt(h6(p.d) * 1000, 0)} µm. ${eq(`${p.d} mm − ${fmt(h6(p.d), 3)} mm = <b>${fmt3(p.d - h6(p.d))} mm</b>`)}`,
    `e) Erlaubt ist ${fmt3(p.d - h6(p.d))} … ${fmt3(p.d)} mm. Am Schluss sind es ${fmt3(mm(p, 6))} mm: <b>gut, aber erst seit dem Ausfeuern</b>.`,
  ]; },
});
function fmt3(x: number) { return x.toFixed(3).replace('.', ','); }

// ---------- sf37: v_w aus q, Richtwerte aus dem Tabellenbuch ----------
type P37 = { i: number; ds: number; d1: number };
const w37 = (p: P37) => { const R = RICHTWERTE[p.i], T = R.aussen, vw = vwAus(T.vc, T.q); return { R, T, vw, n: nWerk(vw, p.d1), ns: nScheibe(T.vc, p.ds) }; };
const S37: Task = task<P37>({
  id: 'sf37', karte: 'schnitt', stufe: 2, familie: 'umgekehrt', title: 'Schleifmaschine einstellen mit q aus dem Tabellenbuch', src: 'Werte: Tabellenbuch Metall S. 351',
  gen: erst<P37>({ i: 0, ds: 400, d1: 60 }, () => ({ i: rng(0, RICHTWERTE.length - 1, 1), ds: pick([350, 400, 450, 500]), d1: pick([30, 40, 50, 60, 80, 100]) })),
  text: (p) => `Ein Bolzen ${l(`⌀${p.d1} mm`)} wird aussen längs rundgeschliffen. Werkstoffgruppe: <b>${RICHTWERTE[p.i].stoff}</b>. Die Schleifscheibe hat ${l(`d_s = ${p.ds} mm`)}. Es ist keine Geschwindigkeit bekannt.<br>Hol im Tabellenbuch unter «Schleifen» die Richtwerte v_c und q. Achte auf das Verfahren: Aussen- oder Innenrundschleifen, Plan- oder Rundschleifen.<br>Gesucht: a) v_c, b) q, c) Werkstückgeschwindigkeit v_w aus v_c und q, d) Drehzahl n des Bolzens, e) Drehzahl n_s der Scheibe. Kontrolliere am Schluss, ob v_w im Bereich der Tabelle liegt.`,
  asks: (p) => { const w = w37(p); return [
    { k: 'a) v_c', unit: 'm/s', v: w.T.vc, exakt: true, d: 0 },
    { k: 'b) q', unit: '', v: w.T.q, exakt: true, d: 0 },
    { k: 'c) v_w', unit: 'm/min', v: w.vw, d: 1 },
    { k: 'd) n', unit: '1/min', v: w.n, d: 0 },
    { k: 'e) n_s', unit: '1/min', v: w.ns, d: 0 },
  ]; },
  fehler: (p) => { const w = w37(p), R = w.R; return [
    { ask: 0, v: R.innen.vc, msg: 'Das ist Innenrundschleifen. Der Bolzen wird aussen geschliffen.' },
    { ask: 0, v: R.plan.vc, msg: 'Das ist Planschleifen. Der Bolzen ist rund.' },
    { ask: 1, v: R.innen.q, msg: 'Das ist q für Innenrundschleifen.' },
    { ask: 1, v: R.plan.q, msg: 'Das ist q für Planschleifen.' },
    { ask: 2, v: w.T.vc / w.T.q, msg: 'Das ist v_w in m/s. In m/min: mal 60.' },
    { ask: 4, v: w.ns / 60, msg: 'Das sind Umdrehungen pro Sekunde. v_c zuerst in m/min umrechnen.' },
    { ask: 4, v: nWerk(w.vw, p.ds), msg: 'Zur Scheibe gehört v_c, nicht v_w.' },
  ]; },
  tipps: () => [
    'Tabelle Richtwerte: rechte Hälfte Längsrundschleifen, dort Aussenrundschleifen. v_c steht in m/s, v_w in m/min.',
    'q = v_c : v_w umstellen: v_w = v_c : q. Vorher v_c mal 60 in m/min umrechnen.',
    'n = v_w : (π · d_1) für den Bolzen, n_s = v_c : (π · d_s) für die Scheibe.',
  ],
  loesung: (p) => { const w = w37(p), [a, b] = w.T.vw; return [
    `Formel ohne Zahlen: ${eq('q = v_c : v_w')}, umgestellt ${eq('v_w = v_c : q')}, dazu ${eq('n = v_w : (π · d_1)')}`,
    `a) und b) Tabellenbuch, ${w.R.stoff}, Aussenrundschleifen: ${v(`<b>v_c = ${w.T.vc} m/s</b>`)}, <b>q = ${w.T.q}</b>`,
    `c) ${eq(`v_c = ${w.T.vc} m/s · 60 = ${w.T.vc * 60} m/min`)}, ${eq(`v_w = ${w.T.vc * 60} m/min : ${w.T.q} = ${v(`<b>${fmt(w.vw, 1)} m/min</b>`)}`)}`,
    `d) ${eq(`n = ${fmt(w.vw, 1)} m/min : (π · ${fmt(p.d1 / 1000, 3)} m) = <b>${fmt(w.n, 0)} 1/min</b>`)}`,
    `e) ${eq(`n_s = ${w.T.vc * 60} m/min : (π · ${fmt(p.ds / 1000, 3)} m) = <b>${fmt(w.ns, 0)} 1/min</b>`)}`,
    `Kontrolle: Die Tabelle erlaubt v_w = ${a} … ${b} m/min. ${fmt(w.vw, 1)} m/min passt.`,
  ]; },
  loesungsbild: (p) => { const w = w37(p); return B.paar({ vc: `v_c = ${w.T.vc} m/s`, vw: `v_w = ${fmt(w.vw, 1)} m/min`, ds: `d_s = ${p.ds}`, d1: `d_1 = ${p.d1}`, ns: 'n_s', n: 'n' }); },
});

export const ABWECHSLUNG: Task[] = [...sauber([S35, S37]), S36];
