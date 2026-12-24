// Kapitel «Drehen» (Paket P42, 11.12.2026).
// Quellen: Rechenbuch Metall S. 204–211 und 285 (Teil C), Tabellenbuch Metall S. 310–331, Fachkunde Metall S. 136–142, 156–179.
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
import { task, type Ask, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { eq, f as fk, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { tolVon } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { meissel } from '../../mathe/allgemein/bilder';
import * as B from './bilder';
import {
  C1, C1_NAME, C2, KC, RADIEN, RB_AP, RB_F, RB_VC, STUFEN, antrieb, dMittel, drehzahl, hauptzeit, kcWerkstoff, leistung,
  hauptzeitVc, naechsteStufe, querschnitt, radiusMin, rautiefe, schnitte, schnittgeschw, schnittkraft, spanbreite, spandicke, stufeKlar,
  vorschubMax, weg, zeitspan, zustellung, type Schneidstoff,
} from './rechnen';

const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;

// ---------- Helfer ----------
export const num = (k: string, unit: string, val: number, d?: number, tol?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d } : {}), ...(tol ? { tol } : {}) });
export const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
/** Fehlwerte ohne solche, die zu nahe am richtigen Wert liegen oder doppelt sind. */
export function fehlerOhneGleiche(asks: Ask[], liste: Fehler[]): Fehler[] {
  const raus: Fehler[] = [];
  for (const fe of liste) {
    const a = asks[fe.ask] as NumAsk;
    if (!a || !Number.isFinite(fe.v) || fe.v <= 1e-6) continue;
    if (Math.abs(fe.v - a.v) <= Math.abs(a.v) * tolVon(a) * 1.5) continue;
    if (raus.some((x) => x.ask === fe.ask && Math.abs(x.v - fe.v) <= Math.abs(fe.v) * 0.03)) continue;
    raus.push(fe);
  }
  return raus;
}
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
const n0 = (x: number) => fmt(Math.round(x));
const sinK = (k: number) => fmt(Math.sin((k * Math.PI) / 180), 3);

/** Werkstoff aus der RB-Tabelle (Gruppe und Name). */
const rbWerkstoff = () => { const g = pick(RB_VC); return { g: RB_VC.indexOf(g), w: pick(g.werkstoffe) }; };
const KC_STAHL = ['S235JR', 'E295', 'C15', 'C45', '16MnCr5', '11SMnPb30', '42CrMo4', 'GJL-150', 'GJL-200'];

export const AUFGABEN: Task[] = [
  // ================= Karte schnittdaten =================
  task({
    id: 'dr1', karte: 'schnittdaten', stufe: 1, familie: 'bild', src: FK('156'),
    title: 'Drehverfahren im Bild erkennen',
    gen: () => ({ art: pick(Object.keys(B.VERFAHREN) as B.Verfahren[]), o: mische(4) }),
    draw: (p) => B.verfahren(p.art),
    text: () => 'Welches Drehverfahren zeigt das Bild? Achte auf die Form des Werkstücks und auf die Richtung des Vorschubs (orange).',
    asks: (p) => {
      const alle = Object.keys(B.VERFAHREN) as B.Verfahren[];
      const nah: Record<B.Verfahren, B.Verfahren[]> = {
        plan: ['laengs', 'abstechen', 'einstechen'], laengs: ['plan', 'kontur', 'gewinde'], kontur: ['laengs', 'plan', 'gewinde'],
        gewinde: ['laengs', 'kontur', 'einstechen'], einstechen: ['abstechen', 'plan', 'laengs'], abstechen: ['einstechen', 'plan', 'laengs'],
      };
      const WARUM: Record<B.Verfahren, string> = {
        plan: 'Beim Quer-Plandrehen fährt der Meissel quer zur Achse über die Stirnfläche. Es entsteht eine ebene Fläche.',
        laengs: 'Beim Längs-Runddrehen fährt der Meissel parallel zur Achse. Es entsteht ein Zylinder.',
        kontur: 'Beim Konturdrehen fährt der Schlichtmeissel der fertigen Form entlang: Absätze, Fasen, Radien.',
        gewinde: 'Beim Gewindedrehen ist der Vorschub so gross wie die Steigung. Es entsteht eine Schraubenlinie.',
        einstechen: 'Beim Einstechdrehen fährt ein schmaler Stechmeissel quer hinein und macht eine Nut.',
        abstechen: 'Beim Abstechdrehen fährt der Stechmeissel bis zur Mitte und trennt das Teil ab.',
      };
      void alle;
      return [wahl('Verfahren', p.o, B.VERFAHREN[p.art], nah[p.art].map((x) => [B.VERFAHREN[x], WARUM[x]] as [string, string]))];
    },
    tipps: () => ['Fährt der Meissel längs zur Achse oder quer dazu?', 'Längs: Zylinder oder Gewinde. Quer: Planfläche, Nut oder Abstechen.', 'Schau, ob eine Nut, eine Schraubenlinie oder eine Kontur mit Fase entsteht.'],
    loesung: (p) => [`Richtig: ${p.art === 'plan' ? 'Quer-Plandrehen' : B.VERFAHREN[p.art]}.`, 'Längs zur Achse: Längs-Runddrehen, Konturdrehen, Gewindedrehen. Quer zur Achse: Quer-Plandrehen, Einstechen, Abstechen.'],
  }),

  task({
    id: 'dr2', karte: 'schnittdaten', stufe: 1, familie: 'begruenden', src: `${FK('157')}, ${RB('204')}`,
    title: 'Schnittdaten: v_c, f und a_p',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: () => B.laengs({ vc: 'v_c', f: 'f', ap: 'a_p' }),
    text: (p) => `Was bedeutet ${['der Vorschub f', 'die Schnitttiefe a_p', 'die Schnittgeschwindigkeit v_c'][p.q]} beim Drehen?`,
    asks: (p) => {
      const A: [string, string][] = [
        ['Weg des Meissels bei einer Umdrehung', 'Das ist der Vorschub f in mm (pro Umdrehung).'],
        ['Zustellung des Meissels in den Werkstoff', 'Das ist die Schnitttiefe a_p in mm. Der Durchmesser wird um 2 · a_p kleiner.'],
        ['Geschwindigkeit am Umfang des Werkstücks', 'Das ist die Schnittgeschwindigkeit v_c in m/min.'],
        ['Drehungen des Werkstücks pro Minute', 'Das ist die Drehzahl n in 1/min. Sie wird aus v_c berechnet.'],
      ];
      const falsch = A.filter((_, i) => i !== p.q);
      return [wahl('Bedeutung', p.o, A[p.q][0], falsch)];
    },
    tipps: () => ['v_c, f und a_p heissen zusammen Schnittdaten.', 'Der Vorschub gilt pro Umdrehung, die Schnitttiefe ist die Zustellung.', 'v_c ist eine Geschwindigkeit am Umfang, n zählt Umdrehungen.'],
    loesung: () => [
      `${v('v_c')} Schnittgeschwindigkeit in m/min: Geschwindigkeit am Umfang.`,
      `${l('f')} Vorschub in mm: Weg des Meissels pro Umdrehung.`,
      `${l('a_p')} Schnitttiefe in mm: so tief schneidet der Meissel. Der Durchmesser wird um 2 · a_p kleiner.`,
      'Schruppen: grosses f und a_p, kleineres v_c. Schlichten: kleines f und a_p, grösseres v_c.',
    ],
  }),

  task({
    id: 'dr3', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('207')}, Nr. 1 und 2`,
    title: 'Schnittdaten aus der Tabelle',
    gen: erst({ g: 0, w: 'C15', art: 'schruppen' as 'schruppen' | 'schlichten', proz: 0 }, () => ({ ...rbWerkstoff(), art: pick(['schruppen', 'schlichten'] as const), proz: pick([0, 0, 20, 30]) })),
    draw: () => B.laengs({ vc: 'v_c', f: 'f', ap: 'a_p' }),
    text: (p) => {
      const G = RB_VC[p.g], vc = G[p.art], F = RB_F[p.art], AP = RB_AP[p.art];
      const was = p.art === 'schruppen' ? 'Vorbearbeitung (Schruppen)' : 'Fertigbearbeitung (Schlichten)';
      const ziel = p.proz ? `Alle drei Werte sollen ${p.proz} % unter den Höchstwerten liegen.` : 'Nimm für v_c und f den Mittelwert der Tabellenwerte (v_c: kleinster und grösster Wert), für a_p den Höchstwert.';
      return `Ein Bolzen aus ${p.w} wird auf einer CNC-Drehmaschine mit Hartmetall längs rundgedreht, ${was}. Richtwerte (Rechenbuch, Tabelle Längsrunddrehen): ${v(`v_c = ${vc[0]} – ${vc[1]} – ${vc[2]} m/min`)}, ${l(`f = ${fmt(F[1])} … ${fmt(F[0])} mm`)}, ${l(`a_p = ${fmt(AP[0])} … ${fmt(AP[1])} mm`)}. ${ziel} Bestimme v_c, f und a_p.`;
    },
    asks: (p) => {
      const G = RB_VC[p.g], vc = G[p.art], F = RB_F[p.art], AP = RB_AP[p.art], k = 1 - p.proz / 100;
      return p.proz
        ? [num('v_c', 'm/min', vc[2] * k), num('f', 'mm', F[1] * k, 3), num('a_p', 'mm', AP[1] * k, 2)]
        : [num('v_c', 'm/min', (vc[0] + vc[2]) / 2), num('f', 'mm', (F[0] + F[1]) / 2, 3), num('a_p', 'mm', AP[1], 2)];
    },
    fehler: (p) => {
      const G = RB_VC[p.g], vc = G[p.art], F = RB_F[p.art], k = 1 - p.proz / 100;
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr3')!.asks(p), [
        { ask: 0, v: p.proz ? vc[2] * (p.proz / 100) : vc[2], msg: p.proz ? `Das sind die ${p.proz} %. Gesucht ist der Wert ${p.proz} % unter dem Höchstwert: Höchstwert · ${fmt(k)}.` : 'Das ist der Höchstwert. Gesucht ist der Mittelwert aus kleinstem und grösstem Wert.' },
        { ask: 1, v: p.proz ? F[0] * k : F[1], msg: p.proz ? 'Das ist der kleinste Vorschub. Nimm den grössten Wert der Spalte.' : 'Das ist ein Grenzwert. Gesucht ist der Mittelwert: (grösster + kleinster) : 2.' },
      ]);
    },
    tipps: (p) => [
      'Lies in der Zeile des Werkstoffs und in der Spalte der Bearbeitung.',
      p.proz ? `${p.proz} % unter dem Höchstwert heisst: Höchstwert · ${fmt(1 - p.proz / 100)}.` : 'Mittelwert = (kleinster Wert + grösster Wert) : 2.',
      'Der fett gedruckte Wert in der Mitte ist der Startwert für normale Bedingungen.',
    ],
    loesung: (p) => {
      const G = RB_VC[p.g], vc = G[p.art], F = RB_F[p.art], AP = RB_AP[p.art], k = 1 - p.proz / 100;
      return p.proz
        ? [`Formel ohne Zahlen: ${eq('Wert = Höchstwert · (100 % − p) : 100 %')} (p = Abzug in Prozent)`, eq(`(100 % − ${p.proz} %) : 100 % = ${fmt(k)}`), eq(`v_c = ${vc[2]} m/min · ${fmt(k)} = ${fmt(vc[2] * k)} m/min`), eq(`f = ${fmt(F[1])} mm · ${fmt(k)} = ${fmt(F[1] * k, 3)} mm`), eq(`a_p = ${fmt(AP[1])} mm · ${fmt(k)} = ${fmt(AP[1] * k, 2)} mm`)]
        : [eq('Mittelwert = (kleinster + grösster Wert) : 2'), eq(`v_c = (${vc[0]} + ${vc[2]}) : 2 = ${fmt((vc[0] + vc[2]) / 2)} m/min`), eq(`f = (${fmt(F[0])} + ${fmt(F[1])}) : 2 = ${fmt((F[0] + F[1]) / 2, 3)} mm`), `${eq(`a_p = ${fmt(AP[1])} mm`)} (Höchstwert)`];
    },
  }),

  task({
    id: 'dr4', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('204')}, Beispiel`,
    title: 'Anzahl der Schnitte beim Schruppen',
    gen: erst({ d: 40, d1: 25, aps: 0.4, apmax: 4 }, () => {
      for (;;) {
        const d = rng(30, 90, 5), d1 = d - rng(8, 30, 1), aps = pick([0.3, 0.4, 0.5]), apmax = pick([3, 4, 5]);
        const dv = d1 + 2 * aps, x = (d - dv) / (2 * apmax);
        if (d1 >= 12 && x > 1.1 && Math.abs(x - Math.round(x)) > 0.1) return { d, d1, aps, apmax };
      }
    }),
    draw: (p) => B.laengs({ d: `⌀${p.d}`, d1: `⌀${p.d1}`, ap: 'a_p', f: 'f', vc: 'v_c' }),
    text: (p) => `Ein Wellenende wird von ${l(`d = ${p.d} mm`)} auf ${l(`d_1 = ${p.d1} mm`)} gedreht. Das Schlichten macht einen Schnitt mit ${l(`a_p = ${fmt(p.aps)} mm`)}. Beim Schruppen ist die Schnitttiefe höchstens ${l(`a_p = ${fmt(p.apmax)} mm`)}. Berechne a) den Durchmesser nach dem Schruppen, b) die Anzahl Schruppschnitte i und c) die Schnitttiefe a_p, wenn alle Schruppschnitte gleich tief sind.`,
    asks: (p) => {
      const dv = p.d1 + 2 * p.aps, i = schnitte(p.d, dv, p.apmax);
      return [num('a) d nach Schruppen', 'mm', dv, 2), ganz('b) i', i), num('c) a_p', 'mm', zustellung(p.d, dv, i), 3)];
    },
    fehler: (p) => {
      const dv = p.d1 + 2 * p.aps, i = schnitte(p.d, dv, p.apmax);
      return fehlerOhneGleiche([num('', 'mm', dv), ganz('', i), num('', 'mm', zustellung(p.d, dv, i))], [
        { ask: 0, v: p.d1 + p.aps, msg: 'Das Aufmass gilt am Radius. Der Durchmesser wächst um 2 · a_p.' },
        { ask: 1, v: Math.floor((p.d - dv) / (2 * p.apmax)), msg: 'Die Anzahl Schnitte wird immer aufgerundet. Sonst bleibt Werkstoff stehen.' },
        { ask: 1, v: Math.ceil((p.d - dv) / p.apmax), msg: 'a_p wirkt auf beiden Seiten: Der Durchmesser wird pro Schnitt um 2 · a_p kleiner.' },
        { ask: 2, v: p.apmax, msg: 'Mit dem Höchstwert bleibt am Schluss ein dünner Schnitt. Verteile gleichmässig: a_p = (d − d_1) : (2 · i).' },
      ]);
    },
    tipps: (p) => ['Zuerst das Schlichtaufmass dazurechnen: d nach Schruppen = d_1 + 2 · a_p(schlicht).', `i = (d − d_1) : (2 · a_p) und aufrunden. a_p = ${fmt(p.apmax)} mm.`, 'Gleiche Zustellung: a_p = (d − d nach Schruppen) : (2 · i).'],
    loesung: (p) => {
      const dv = p.d1 + 2 * p.aps, x = (p.d - dv) / (2 * p.apmax), i = schnitte(p.d, dv, p.apmax);
      return [
        eq('i = (d − d_1) : (2 · a_p)'),
        `a) ${eq(`d = ${p.d1} mm + 2 · ${fmt(p.aps)} mm = ${mm(dv)}`)}`,
        `b) ${eq(`i = (${p.d} mm − ${mm(dv)}) : (2 · ${fmt(p.apmax)} mm) = ${fmt(x, 2)}`)} → aufrunden: ${r(`i = ${i}`)}`,
        `c) ${eq(`a_p = (${p.d} mm − ${mm(dv)}) : (2 · ${i}) = ${mm(zustellung(p.d, dv, i), 3)}`)}`,
      ];
    },
  }),

  task({
    id: 'dr5', karte: 'schnittdaten', stufe: 3, familie: 'fehler', src: `${TB('321')}, ${RB('204')}`,
    title: 'Fehler finden: Anzahl der Schnitte',
    gen: () => {
      for (;;) {
        const d = rng(40, 80, 2), dv = d - rng(8, 24, 1), ap = pick([2.5, 3, 4]), x = (d - dv) / (2 * ap);
        if (x - Math.floor(x) > 0.15 && x - Math.floor(x) < 0.6 && x > 1) return { d, dv, ap, o: mische(4) };
      }
    },
    draw: (p) => B.laengs({ d: `⌀${p.d}`, d1: `⌀${p.dv}`, ap: `a_p = ${fmt(p.ap)}` }),
    text: (p) => {
      const x = (p.d - p.dv) / (2 * p.ap);
      return `Mia schruppt von ${l(`d = ${p.d} mm`)} auf ${l(`${p.dv} mm`)} mit höchstens ${l(`a_p = ${fmt(p.ap)} mm`)}. Ihre Rechnung: ${eq(`i = (${p.d} − ${p.dv}) : (2 · ${fmt(p.ap)}) = ${fmt(x, 2)} → ${Math.round(x)} Schnitte`)}. Was ist falsch?`;
    },
    asks: (p) => [wahl('Fehler', p.o, 'Sie hat abgerundet statt aufgerundet', [
      ['Sie hat den Radius statt den Durchmesser genommen', 'Die Formel mit 2 · a_p ist richtig. Der Fehler liegt beim Runden.'],
      ['Sie hätte i ohne Faktor 2 rechnen müssen', 'a_p wirkt am Radius, darum steht 2 · a_p im Nenner. Das stimmt.'],
      ['Sie hat den kleinsten Wert statt den grössten', 'a_p ist der Höchstwert, das ist richtig. Gerundet wurde falsch.'],
    ])],
    tipps: () => ['Was passiert mit dem Rest, wenn man abrundet?', 'Bei Schnitten bleibt sonst Werkstoff stehen.', 'TB: Die Anzahl der Schnitte wird immer ganzzahlig aufgerundet.'],
    loesung: (p) => {
      const x = (p.d - p.dv) / (2 * p.ap);
      return [eq('i = (d − d_1) : (2 · a_p), immer aufrunden'), `${fmt(x, 2)} → ${r(`i = ${Math.ceil(x)}`)}. Mit ${Math.floor(x)} Schnitten zu je ${fmt(p.ap)} mm bleiben ${mm(p.d - p.dv - 2 * p.ap * Math.floor(x), 1)} am Durchmesser stehen.`];
    },
  }),

  // ================= Karte drehzahl =================
  task({
    id: 'dr6', karte: 'drehzahl', stufe: 1, familie: 'rechnen', src: `${RB('205')}, 1. Beispiel`,
    title: 'Drehzahl beim Längs-Runddrehen',
    gen: erst({ d: 40, vc: 250, w: 'C15' }, () => ({ d: rng(16, 120, 2), vc: rng(100, 300, 10), w: pick(['C15', 'E295', 'C45', '16MnCr5', 'S235JR']) })),
    draw: (p) => B.laengs({ d: `⌀${p.d}`, vc: `v_c = ${p.vc} m/min`, f: 'f' }),
    text: (p) => `Eine Welle aus ${p.w} mit ${l(`d = ${p.d} mm`)} wird mit ${v(`v_c = ${p.vc} m/min`)} längs rundgedreht. Berechne die Drehzahl n bei stufenloser Einstellung.`,
    asks: (p) => [num('n', '1/min', drehzahl(p.vc, p.d), 0)],
    fehler: (p) => fehlerOhneGleiche([num('', '', drehzahl(p.vc, p.d))], [
      { ask: 0, v: p.vc / (Math.PI * p.d), msg: 'd in mm und v_c in m/min passen nicht. Rechne d in m um (durch 1000).' },
      { ask: 0, v: drehzahl(p.vc, p.d / 2), msg: 'Du hast den Radius genommen. In n = v_c : (π · d) steht der Durchmesser.' },
      { ask: 0, v: drehzahl(p.vc, p.d) / 60, msg: 'Das ist die Drehzahl pro Sekunde. Gefragt ist 1/min.' },
    ]),
    tipps: (p) => ['n = v_c : (π · d)', `d in m: ${p.d} mm = ${fmt(p.d / 1000, 3)} m.`, `n = ${p.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m)`],
    loesung: (p) => [eq('n = v_c : (π · d)'), eq(`n = ${p.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = ${n0(drehzahl(p.vc, p.d))} 1/min`), 'Beim Längs-Runddrehen zählt der Anfangsdurchmesser d.'],
  }),

  task({
    id: 'dr7', karte: 'drehzahl', stufe: 2, familie: 'rechnen', src: `${RB('205')}, 2. Beispiel`,
    title: 'Plandrehen: mittlerer Durchmesser',
    gen: erst({ d: 120, d1: 65, vc: 140 }, () => ({ d: rng(80, 260, 10), d1: rng(20, 70, 5), vc: rng(120, 300, 10) })),
    draw: (p) => B.plan({ d: `⌀${p.d}`, d1: `⌀${p.d1}`, dm: 'd_m', hohl: true, f: 'f', vc: 'v_c' }),
    text: (p) => `Die Planfläche eines Flansches mit ${l(`d = ${p.d} mm`)} und ${l(`d_1 = ${p.d1} mm`)} wird mit ${v(`v_c = ${p.vc} m/min`)} quer plangedreht. Berechne a) den mittleren Durchmesser d_m und b) die Drehzahl n bei stufenloser Einstellung.`,
    asks: (p) => [num('a) d_m', 'mm', dMittel(p.d, p.d1), 1), num('b) n', '1/min', drehzahl(p.vc, dMittel(p.d, p.d1)), 0)],
    fehler: (p) => fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr7')!.asks(p), [
      { ask: 0, v: (p.d - p.d1) / 2, msg: 'Das ist die Breite der Planfläche. d_m ist der Mittelwert: (d + d_1) : 2.' },
      { ask: 1, v: drehzahl(p.vc, p.d), msg: 'Mit dem Aussendurchmesser rechnet man beim Längsdrehen. Beim Plandrehen gilt d_m.' },
    ]),
    tipps: () => ['Beim Quer-Plandrehen rechnet man mit dem mittleren Durchmesser.', 'd_m = (d + d_1) : 2', 'n = v_c : (π · d_m)'],
    loesung: (p) => {
      const dm = dMittel(p.d, p.d1);
      return [eq('d_m = (d + d_1) : 2'), `a) ${eq(`d_m = (${p.d} mm + ${p.d1} mm) : 2 = ${mm(dm, 1)}`)}`, `b) ${eq(`n = v_c : (π · d_m) = ${p.vc} m/min : (π · ${fmt(dm / 1000, 4)} m) = ${n0(drehzahl(p.vc, dm))} 1/min`)}`, 'Mit d_m wird n grösser. Innen bleibt so v_c noch brauchbar.'];
    },
  }),

  task({
    id: 'dr8', karte: 'drehzahl', stufe: 2, familie: 'rechnen', src: `${RB('205')}, 1. Beispiel c) und d)`,
    title: 'Drehzahlstufe wählen',
    gen: erst({ d: 40, vc: 250 }, () => {
      for (;;) {
        const d = rng(16, 160, 2), vc = rng(80, 300, 10), n = drehzahl(vc, d);
        if (n > 110 && n < 2600 && stufeKlar(n)) return { d, vc };
      }
    }),
    draw: (p) => B.stufen({ n: drehzahl(p.vc, p.d) }),
    text: (p) => `Eine Drehmaschine mit Stufenrädergetriebe hat die Drehzahlen ${STUFEN.join(' – ')} 1/min. Gedreht wird ${l(`d = ${p.d} mm`)} mit ${v(`v_c = ${p.vc} m/min`)}. Berechne a) die Drehzahl n, b) die einzustellende Drehzahl (nächstliegende Stufe) und c) die tatsächliche Schnittgeschwindigkeit.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n);
      return [num('a) n', '1/min', n, 0), ganz('b) n gewählt', s, '1/min'), num('c) v_c', 'm/min', schnittgeschw(p.d, s), 1)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n), i = STUFEN.indexOf(s);
      const andere = n > s ? STUFEN[i + 1] : STUFEN[i - 1];
      return andere ? [{ ask: 1, v: andere, msg: `Diese Stufe liegt weiter weg von ${n0(n)} 1/min. Nimm die nächstliegende.` }] : [];
    },
    tipps: () => ['Zuerst n = v_c : (π · d) rechnen.', 'Dann die Stufe suchen, die am nächsten liegt.', 'Mit der gewählten Stufe: v_c = π · d · n.'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n);
      return [eq('n = v_c : (π · d)'), `a) ${eq(`n = ${p.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = ${n0(n)} 1/min`)}`, `b) Nächstliegende Stufe: ${r(`n = ${s} 1/min`)}`, `c) ${eq(`v_c = π · d · n = π · ${fmt(p.d / 1000, 3)} m · ${s} 1/min = ${fmt(schnittgeschw(p.d, s), 1)} m/min`)}`, 'Hinweis: Das Tabellenbuch nimmt im Diagramm «die nächstliegende oder kleinere» Drehzahl.'];
    },
    loesungsbild: (p) => B.stufen({ n: drehzahl(p.vc, p.d), wahl: naechsteStufe(drehzahl(p.vc, p.d)) }),
  }),

  task({
    id: 'dr9', karte: 'drehzahl', stufe: 3, familie: 'kette', src: `${RB('207')}, Nr. 3`,
    title: 'Plandrehen: v_c aussen und innen',
    gen: erst({ d: 180, d1: 105, vc: 300, w: 'GJL-100' }, () => ({ d: rng(120, 300, 10), d1: rng(40, 110, 5), vc: rng(150, 350, 10), w: pick(['GJL-200', 'S235JR', 'C45', 'GJL-100']) })),
    draw: (p) => B.plan({ d: `⌀${p.d}`, d1: `⌀${p.d1}`, dm: 'd_m', hohl: true, f: 'f', vc: 'v_c' }),
    text: (p) => `Ein Kupplungsflansch aus ${p.w} (${l(`d = ${p.d} mm`)}, ${l(`d_1 = ${p.d1} mm`)}) wird mit ${v(`v_c = ${p.vc} m/min`)} plangedreht. Die Drehzahl wird mit d_m stufenlos eingestellt. Berechne a) n, b) die Schnittgeschwindigkeit am Aussendurchmesser und c) am Innendurchmesser.`,
    asks: (p) => {
      const n = drehzahl(p.vc, dMittel(p.d, p.d1));
      return [num('a) n', '1/min', n, 0), num('b) v_c aussen', 'm/min', schnittgeschw(p.d, n), 1), num('c) v_c innen', 'm/min', schnittgeschw(p.d1, n), 1)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, dMittel(p.d, p.d1));
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr9')!.asks(p), [
        { ask: 0, v: drehzahl(p.vc, p.d), msg: 'Beim Plandrehen rechnet man n mit d_m = (d + d_1) : 2.' },
        { ask: 1, v: (Math.PI * p.d * n) / 1e6, msg: 'Einheiten prüfen: d in m einsetzen, dann kommt m/min heraus.' },
      ]);
    },
    tipps: () => ['d_m = (d + d_1) : 2, dann n = v_c : (π · d_m).', 'Bei gleichem n ist v_c aussen grösser als innen.', 'v_c = π · d · n mit d aussen bzw. innen.'],
    loesung: (p) => {
      const dm = dMittel(p.d, p.d1), n = drehzahl(p.vc, dm);
      return [eq('v_c = π · d · n'), `a) ${eq(`d_m = ${mm(dm, 1)}; n = ${p.vc} m/min : (π · ${fmt(dm / 1000, 4)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`v_c = π · ${fmt(p.d / 1000, 3)} m · ${n0(n)} 1/min = ${fmt(schnittgeschw(p.d, n), 1)} m/min`)}`, `c) ${eq(`v_c = π · ${fmt(p.d1 / 1000, 3)} m · ${n0(n)} 1/min = ${fmt(schnittgeschw(p.d1, n), 1)} m/min`)}`, 'Mit konstanter Drehzahl schwankt v_c über der Planfläche. Eine CNC-Maschine kann v_c konstant halten.'];
    },
  }),

  task({
    id: 'dr10', karte: 'drehzahl', stufe: 1, familie: 'schaetzen',
    title: 'Kopfrechnen: Welche Drehzahl passt?',
    gen: () => { const d = pick([20, 32, 50, 64, 100]), vc = pick([120, 150, 200, 250]); return { d, vc, o: mische(4) }; },
    draw: (p) => B.laengs({ d: `⌀${p.d}`, vc: `v_c = ${p.vc} m/min` }),
    text: (p) => `Ohne Taschenrechner: ${l(`d = ${p.d} mm`)}, ${v(`v_c = ${p.vc} m/min`)}. Welche Drehzahl ist richtig? Tipp: π · d in m ist etwa 3 · d.`,
    asks: (p) => {
      const n = Math.round(drehzahl(p.vc, p.d) / 10) * 10;
      return [wahl('n etwa', p.o, `${fmt(n)} 1/min`, [
        [`${fmt(n * 10)} 1/min`, 'Zehnmal zu gross. Prüfe die Umrechnung von mm in m.'],
        [`${fmt(Math.round(n / 10))} 1/min`, 'Zehnmal zu klein. Prüfe die Umrechnung von mm in m.'],
        [`${fmt(n * 2)} 1/min`, 'Doppelt so gross: Du hast mit dem Radius gerechnet.'],
      ])];
    },
    tipps: (p) => [`π · d = π · ${fmt(p.d / 1000, 3)} m ≈ ${fmt((3 * p.d) / 1000, 3)} m`, `n ≈ ${p.vc} : ${fmt((3 * p.d) / 1000, 3)}`, 'Grob rechnen, dann die nächste Antwort wählen.'],
    loesung: (p) => [eq('n = v_c : (π · d)'), eq(`n ≈ ${p.vc} : (3 · ${fmt(p.d / 1000, 3)}) ≈ ${n0(p.vc / (0.003 * p.d))} 1/min`), `Genau: ${n0(drehzahl(p.vc, p.d))} 1/min.`],
  }),

  task({
    id: 'dr11', karte: 'drehzahl', stufe: 2, familie: 'waswaere',
    title: 'Was wäre wenn: Durchmesser halb so gross',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: () => B.laengs({ d: 'd', vc: 'v_c' }),
    text: (p) => p.q === 0
      ? 'Die Schnittgeschwindigkeit v_c bleibt gleich. Der Durchmesser ist nur noch halb so gross. Was passiert mit der Drehzahl n?'
      : 'Die Drehzahl n bleibt gleich. Der Meissel dreht von aussen zur Mitte plan. Was passiert mit der Schnittgeschwindigkeit v_c?',
    asks: (p) => p.q === 0
      ? [wahl('n', p.o, 'n wird doppelt so gross', [['n wird halb so gross', 'n = v_c : (π · d). d steht im Nenner: kleineres d gibt grösseres n.'], ['n bleibt genau gleich gross', 'Bei gleichem n wäre v_c am kleineren Durchmesser kleiner.'], ['n wird viermal so gross', 'd steht nicht im Quadrat. Halbes d gibt doppeltes n.']])]
      : [wahl('v_c', p.o, 'v_c sinkt bis auf null', [['v_c bleibt überall gleich', 'v_c = π · d · n hängt vom Durchmesser ab.'], ['v_c steigt zur Mitte hin', 'Zur Mitte wird d kleiner, also auch v_c.'], ['v_c sinkt auf die Hälfte', 'In der Mitte ist d = 0, also v_c = 0.']])],
    tipps: () => ['n = v_c : (π · d) und v_c = π · d · n.', 'Welche Grösse steht im Nenner, welche im Zähler?', 'Proportional: doppelt so viel gibt doppelt so viel.'],
    loesung: (p) => p.q === 0 ? [eq('n = v_c : (π · d)'), 'd halb so gross → n doppelt so gross (indirekt proportional).'] : [eq('v_c = π · d · n'), 'n gleich, d wird kleiner → v_c wird kleiner, in der Mitte null. Darum rechnet man beim Plandrehen mit d_m oder hält v_c an der CNC konstant.'],
  }),

  task({
    id: 'dr12', karte: 'drehzahl', stufe: 3, familie: 'umgekehrt',
    title: 'Umgekehrt: grösster Durchmesser',
    gen: () => ({ nmax: pick([2000, 2500, 3000, 4000, 4500]), vc: rng(150, 400, 10), w: pick(['C45', 'AlMg3', 'S235JR']) }),
    draw: (p) => B.laengs({ d: 'd = ?', vc: `v_c = ${p.vc} m/min` }),
    text: (p) => `Eine Drehmaschine erreicht höchstens ${v(`n = ${p.nmax} 1/min`)}. Für ${p.w} willst du ${v(`v_c = ${p.vc} m/min`)} fahren. Bis zu welchem kleinsten Durchmesser d erreichst du diese Schnittgeschwindigkeit noch?`,
    asks: (p) => [num('d', 'mm', (p.vc * 1000) / (Math.PI * p.nmax), 1)],
    fehler: (p) => [{ ask: 0, v: p.vc / (Math.PI * p.nmax), msg: 'Das ist d in m. Gefragt ist mm: mal 1000.' }],
    tipps: () => ['v_c = π · d · n nach d umstellen.', 'd = v_c : (π · n)', 'Ergebnis in m, dann in mm umrechnen.'],
    loesung: (p) => [eq('d = v_c : (π · n)'), eq(`d = ${p.vc} m/min : (π · ${p.nmax} 1/min) = ${fmt(p.vc / (Math.PI * p.nmax), 4)} m = ${mm((p.vc * 1000) / (Math.PI * p.nmax), 1)}`), 'Kleinere Durchmesser brauchen mehr als n_max. Dort sinkt v_c.'],
  }),

  // ================= Karte kraft =================
  task({
    id: 'dr13', karte: 'kraft', stufe: 1, familie: 'rechnen', src: `${RB('206')}, ${TB('329')}`,
    title: 'Spanungsquerschnitt und Spanungsdicke',
    gen: erst({ ap: 5, f: 0.35, k: 60 }, () => ({ ap: pick([1, 1.5, 2, 2.5, 3, 4, 5, 6]), f: pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5]), k: pick([45, 60, 75, 95, 100]) })),
    draw: (p) => B.span({ kappa: p.k, ap: 'a_p', f: 'f', h: 'h', k: 'κ' }),
    text: (p) => `Gedreht wird mit ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`f = ${fmt(p.f)} mm`)} und dem Einstellwinkel κ = ${p.k}°. Berechne a) den Spanungsquerschnitt A, b) die Spanungsdicke h und c) die Spanungsbreite b.`,
    asks: (p) => [num('a) A', 'mm²', querschnitt(p.ap, p.f), 3), num('b) h', 'mm', spandicke(p.f, p.k), 3), num('c) b', 'mm', spanbreite(p.ap, p.k), 2)],
    fehler: (p) => fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr13')!.asks(p), [
      { ask: 1, v: p.f * Math.cos((p.k * Math.PI) / 180), msg: 'Mit cos κ gerechnet. Richtig: h = f · sin κ.' },
      { ask: 1, v: p.ap * Math.sin((p.k * Math.PI) / 180), msg: 'h kommt vom Vorschub: h = f · sin κ.' },
      { ask: 2, v: p.ap * Math.sin((p.k * Math.PI) / 180), msg: 'b = a_p : sin κ (geteilt, nicht mal).' },
    ]),
    tipps: () => ['A = a_p · f', 'h = f · sin κ', 'b = a_p : sin κ. Kontrolle: b · h = A.'],
    loesung: (p) => [eq('A = a_p · f'), `a) ${eq(`A = ${fmt(p.ap)} mm · ${fmt(p.f)} mm = ${fmt(querschnitt(p.ap, p.f), 3)} mm²`)}`, `b) ${eq(`h = f · sin κ = ${fmt(p.f)} mm · ${sinK(p.k)} = ${mm(spandicke(p.f, p.k), 3)}`)}`, `c) ${eq(`b = a_p : sin κ = ${fmt(p.ap)} mm : ${sinK(p.k)} = ${mm(spanbreite(p.ap, p.k))}`)}`, `Kontrolle: b · h = ${fmt(spanbreite(p.ap, p.k) * spandicke(p.f, p.k), 3)} mm² = A.`],
  }),

  task({
    id: 'dr14', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('206')}, Beispiel`,
    title: 'Schnittkraft F_c',
    gen: erst({ w: 'C45', ap: 5, f: 0.35, k: 60, ss: 'HM' as Schneidstoff, stumpf: true, kc: 2298 }, () => {
      const w = pick(KC_STAHL), f = pick([0.2, 0.25, 0.3, 0.35, 0.4]), k = pick([60, 75, 90, 95]);
      return { w, ap: pick([1.5, 2, 3, 4, 5]), f, k, ss: pick(['HSS', 'HM', 'HM', 'Keramik'] as Schneidstoff[]), stumpf: pick([true, false]), kc: Math.round(kcWerkstoff(w, spandicke(f, k))) };
    }),
    draw: (p) => B.span({ kappa: p.k, ap: `a_p = ${fmt(p.ap)}`, f: `f = ${fmt(p.f)}`, fc: 'F_c' }),
    text: (p) => `Eine Welle aus ${p.w} wird mit einem Werkzeug aus ${C1_NAME[p.ss]} ${p.stumpf ? 'mit Abstumpfung (verschlissen)' : 'ohne Abstumpfung (scharf)'} gedreht: ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`f = ${fmt(p.f)} mm`)}, κ = ${p.k}°. Aus der Tabelle: ${fk(`k_c = ${fmt(p.kc)} N/mm²`)}. Korrekturfaktoren: C_1 = 1,2 (HSS), 1,0 (HM), 0,9 (Keramik); C_2 = 1,3 (mit Abstumpfung), 1,0 (ohne). Berechne a) A und b) die Schnittkraft F_c.`,
    asks: (p) => [num('a) A', 'mm²', querschnitt(p.ap, p.f), 3), num('b) F_c', 'N', schnittkraft(querschnitt(p.ap, p.f), p.kc, C1[p.ss], p.stumpf ? C2.stumpf : C2.scharf), 0)],
    fehler: (p) => {
      const A = querschnitt(p.ap, p.f);
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr14')!.asks(p), [
        { ask: 1, v: A * p.kc, msg: 'Die Korrekturfaktoren C_1 und C_2 fehlen.' },
        { ask: 1, v: A * p.kc * C1[p.ss], msg: p.stumpf ? 'C_2 = 1,3 fehlt: Das Werkzeug ist abgestumpft.' : 'Prüfe C_2.' },
        { ask: 1, v: A * p.kc * (p.stumpf ? 1.3 : 1) / C1[p.ss], msg: 'C_1 wird multipliziert, nicht geteilt.' },
      ]);
    },
    tipps: (p) => ['F_c = A · k_c · C_1 · C_2', `C_1 = ${fmt(C1[p.ss])} (${C1_NAME[p.ss]}), C_2 = ${fmt(p.stumpf ? 1.3 : 1)}.`, 'A = a_p · f'],
    loesung: (p) => {
      const A = querschnitt(p.ap, p.f), c2 = p.stumpf ? 1.3 : 1;
      return [eq('F_c = A · k_c · C_1 · C_2'), `a) ${eq(`A = ${fmt(p.ap)} mm · ${fmt(p.f)} mm = ${fmt(A, 3)} mm²`)}`, `b) ${eq(`F_c = ${fmt(A, 3)} mm² · ${fmt(p.kc)} N/mm² · ${fmt(C1[p.ss])} · ${fmt(c2)} = ${n0(schnittkraft(A, p.kc, C1[p.ss], c2))} N`)}`];
    },
  }),

  task({
    id: 'dr15', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('207')}, Beispiel`,
    title: 'Schnittleistung und Antriebsleistung',
    gen: erst({ Fc: 6365, vc: 110, eta: 0.7 }, () => ({ Fc: rng(1500, 9000, 5), vc: rng(80, 300, 10), eta: pick([0.7, 0.75, 0.8, 0.85]) })),
    draw: (p) => B.laengs({ vc: `v_c = ${p.vc} m/min`, f: 'f' }),
    text: (p) => `Beim Vordrehen wirkt die Schnittkraft ${fk(`F_c = ${fmt(p.Fc)} N`)} bei ${v(`v_c = ${p.vc} m/min`)}. Die Maschine hat den Wirkungsgrad η = ${fmt(p.eta)}. Berechne a) die Schnittleistung P_c und b) die Antriebsleistung P_1, beide in kW.`,
    asks: (p) => [num('a) P_c', 'kW', leistung(p.Fc, p.vc), 2), num('b) P_1', 'kW', antrieb(leistung(p.Fc, p.vc), p.eta), 2)],
    fehler: (p) => fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr15')!.asks(p), [
      { ask: 0, v: (p.Fc * p.vc) / 1000, msg: 'v_c ist in m/min. Durch 60 teilen, dann kommt N · m/s = W heraus.' },
      { ask: 1, v: leistung(p.Fc, p.vc) * p.eta, msg: 'Die Maschine braucht mehr Leistung, als am Meissel ankommt: P_1 = P_c : η.' },
    ]),
    tipps: () => ['P_c = F_c · v_c, mit v_c in m/s.', 'm/min durch 60 gibt m/s. N · m/s = W.', 'P_1 = P_c : η'],
    loesung: (p) => {
      const Pc = leistung(p.Fc, p.vc);
      return [eq('P_c = F_c · v_c'), `a) ${eq(`P_c = ${fmt(p.Fc)} N · ${p.vc} m : 60 s = ${fmt(Pc * 1000, 0)} W = ${fmt(Pc, 2)} kW`)}`, `b) ${eq(`P_1 = P_c : η = ${fmt(Pc, 2)} kW : ${fmt(p.eta)} = ${fmt(Pc / p.eta, 2)} kW`)}`];
    },
  }),

  task({
    id: 'dr16', karte: 'kraft', stufe: 3, familie: 'kette', src: `${RB('285')}, Nr. 2; ${TB('311')}`,
    title: 'Schnittkraft mit Basiswert und Antriebsleistung',
    gen: erst({ w: '16MnCr5', d: 60, d1: 50, f: 0.35, vc: 150, k: 60, eta: 0.85 }, () => {
      const d = rng(40, 120, 5);
      return { w: pick(KC_STAHL), d, d1: d - pick([4, 6, 8, 10]), f: pick([0.2, 0.25, 0.3, 0.35, 0.4]), vc: rng(100, 250, 10), k: pick([60, 75, 90, 95]), eta: pick([0.75, 0.8, 0.85]) };
    }),
    draw: (p) => B.laengs({ d: `⌀${p.d}`, d1: `⌀${p.d1}`, ap: 'a_p', vc: `v_c = ${p.vc} m/min`, f: `f = ${fmt(p.f)}` }),
    text: (p) => `Eine Welle aus ${p.w} wird in einem Schnitt von ${l(`d = ${p.d} mm`)} auf ${l(`${p.d1} mm`)} gedreht. Hartmetall ohne Abstumpfung (C_1 = C_2 = 1), ${l(`f = ${fmt(p.f)} mm`)}, ${v(`v_c = ${p.vc} m/min`)}, κ = ${p.k}°, η = ${fmt(p.eta)}. Tabellenbuch: ${fk(`k<sub>c1.1</sub> = ${KC[p.w].kc11} N/mm²`)}, m_c = ${fmt(KC[p.w].mc)}. Berechne a) a_p, b) h, c) k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>, d) F_c, e) P_c und f) P_1.`,
    asks: (p) => {
      const ap = (p.d - p.d1) / 2, h = spandicke(p.f, p.k), kc = kcWerkstoff(p.w, h), Fc = schnittkraft(querschnitt(ap, p.f), kc), Pc = leistung(Fc, p.vc);
      return [num('a) a_p', 'mm', ap, 2), num('b) h', 'mm', h, 3), num('c) k_c', 'N/mm²', kc, 0), num('d) F_c', 'N', Fc, 0), num('e) P_c', 'kW', Pc, 2), num('f) P_1', 'kW', Pc / p.eta, 2)];
    },
    fehler: (p) => {
      const ap = (p.d - p.d1) / 2, h = spandicke(p.f, p.k), kc = kcWerkstoff(p.w, h), Fc = schnittkraft(querschnitt(ap, p.f), kc);
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr16')!.asks(p), [
        { ask: 0, v: p.d - p.d1, msg: 'Das ist die Änderung am Durchmesser. a_p ist die halbe Differenz.' },
        { ask: 2, v: KC[p.w].kc11 * h ** KC[p.w].mc, msg: 'Geteilt, nicht mal: k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>. Bei h < 1 mm wird k_c grösser als k<sub>c1.1</sub>.' },
        { ask: 4, v: (Fc * p.vc) / 1000, msg: 'v_c durch 60 teilen (m/min → m/s).' },
      ]);
    },
    tipps: () => ['a_p = (d − d_1) : 2, h = f · sin κ.', 'k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup> (Taste x^y).', 'F_c = a_p · f · k_c; P_c = F_c · v_c; P_1 = P_c : η.'],
    loesung: (p) => {
      const ap = (p.d - p.d1) / 2, h = spandicke(p.f, p.k), kc = kcWerkstoff(p.w, h), A = querschnitt(ap, p.f), Fc = schnittkraft(A, kc), Pc = leistung(Fc, p.vc);
      return [
        `Formel ohne Zahlen: ${eq('k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>')} und ${eq('F_c = A · k_c · C_1 · C_2')}`,
        `a) ${eq(`a_p = (${p.d} − ${p.d1}) mm : 2 = ${mm(ap)}`)}`,
        `b) ${eq(`h = ${fmt(p.f)} mm · sin ${p.k}° = ${mm(h, 3)}`)}`,
        `c) ${eq(`k_c = ${KC[p.w].kc11} N/mm² : ${fmt(h, 3)}^${fmt(KC[p.w].mc)} = ${n0(kc)} N/mm²`)}`,
        `d) ${eq(`F_c = ${fmt(A, 3)} mm² · ${n0(kc)} N/mm² · 1 · 1 = ${n0(Fc)} N`)}`,
        `e) ${eq(`P_c = ${n0(Fc)} N · ${p.vc} m : 60 s = ${fmt(Pc, 2)} kW`)}`,
        `f) ${eq(`P_1 = ${fmt(Pc, 2)} kW : ${fmt(p.eta)} = ${fmt(Pc / p.eta, 2)} kW`)}`,
        'Das Rechenbuch liest k_c in der Tabelle bei der nächsten Spanungsdicke ab. Das gibt fast denselben Wert.',
      ];
    },
  }),

  task({
    id: 'dr17', karte: 'kraft', stufe: 3, familie: 'umgekehrt', src: `${RB('208')}, Nr. 8`,
    title: 'Drehversuch: k_c aus der Leistung',
    gen: erst({ P1: 16.8, eta: 0.8, vc: 180, f: 0.35, ap: 6 }, () => ({ P1: rng(6, 20, 0.2), eta: pick([0.75, 0.8, 0.85]), vc: rng(120, 220, 10), f: pick([0.25, 0.3, 0.35, 0.4]), ap: pick([3, 4, 5, 6]) })),
    draw: (p) => B.span({ kappa: 60, ap: `a_p = ${fmt(p.ap)}`, f: `f = ${fmt(p.f)}`, fc: 'F_c' }),
    text: (p) => `Im Labor wird ein Rundstab mit abgestumpftem Hartmetall (C_1 = 1,0, C_2 = 1,3) gedreht: ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${l(`a_p = ${fmt(p.ap)} mm`)}. Gemessen wird die Antriebsleistung ${`P_1 = ${fmt(p.P1)} kW`} bei η = ${fmt(p.eta)}. Berechne a) P_c, b) F_c und c) die spezifische Schnittkraft k_c.`,
    asks: (p) => {
      const Pc = p.P1 * p.eta, Fc = (Pc * 1000 * 60) / p.vc, kc = Fc / (querschnitt(p.ap, p.f) * 1.3);
      return [num('a) P_c', 'kW', Pc, 2), num('b) F_c', 'N', Fc, 0), num('c) k_c', 'N/mm²', kc, 0)];
    },
    fehler: (p) => {
      const Pc = p.P1 * p.eta, Fc = (Pc * 1000 * 60) / p.vc;
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr17')!.asks(p), [
        { ask: 0, v: p.P1 / p.eta, msg: 'Am Meissel kommt weniger an als die Maschine aufnimmt: P_c = P_1 · η.' },
        { ask: 2, v: Fc / querschnitt(p.ap, p.f), msg: 'C_2 = 1,3 fehlt. Das Werkzeug war abgestumpft.' },
      ]);
    },
    tipps: () => ['P_c = P_1 · η', 'F_c = P_c : v_c (P in W, v_c in m/s).', 'k_c = F_c : (A · C_1 · C_2)'],
    loesung: (p) => {
      const Pc = p.P1 * p.eta, Fc = (Pc * 1000 * 60) / p.vc, A = querschnitt(p.ap, p.f);
      return [eq('k_c = F_c : (A · C_1 · C_2)'), `a) ${eq(`P_c = ${fmt(p.P1)} kW · ${fmt(p.eta)} = ${fmt(Pc, 2)} kW`)}`, `b) ${eq(`F_c = P_c : v_c = ${fmt(Pc * 1000, 0)} W : (${p.vc} : 60) m/s = ${n0(Fc)} N`)}`, `c) ${eq(`k_c = ${n0(Fc)} N : (${fmt(A, 3)} mm² · 1,0 · 1,3) = ${n0(Fc / (A * 1.3))} N/mm²`)}`];
    },
  }),

  task({
    id: 'dr18', karte: 'kraft', stufe: 2, familie: 'waswaere', src: `${RB('208')}, Nr. 6 f)`,
    title: 'Was wäre wenn: grösserer Einstellwinkel',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: () => B.span({ kappa: 60, ap: 'a_p', f: 'f', h: 'h', k: 'κ' }),
    text: (p) => `Du drehst mit gleichem a_p und f, änderst aber den Einstellwinkel von κ = 60° auf κ = 90°. ${p.q === 0 ? 'Was passiert mit der Spanungsdicke h und mit k_c?' : 'Was passiert mit der Schnittkraft F_c?'}`,
    asks: (p) => p.q === 0
      ? [wahl('h und k_c', p.o, 'h wird grösser, k_c wird kleiner', [['h wird kleiner, k_c wird grösser', 'h = f · sin κ, und sin 90° > sin 60°.'], ['h und k_c werden beide grösser', 'Dickere Späne brauchen pro mm² weniger Kraft: k_c sinkt.'], ['h und k_c bleiben gleich', 'h hängt von sin κ ab.']])]
      : [wahl('F_c', p.o, 'F_c wird etwas kleiner', [['F_c wird etwas grösser', 'A bleibt gleich, k_c sinkt. Also sinkt F_c.'], ['F_c bleibt genau gleich', 'A = a_p · f bleibt gleich, aber k_c ändert sich.'], ['F_c wird halb so gross', 'Die Änderung ist klein, nur über k_c.']])],
    tipps: () => ['h = f · sin κ', 'k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>: Grösseres h gibt kleineres k_c.', 'F_c = A · k_c. A bleibt gleich.'],
    loesung: () => [eq('h = f · sin κ'), 'sin 90° = 1 > sin 60° = 0,866: h wird grösser.', 'Dickere Späne: k_c wird kleiner. A bleibt gleich, also wird F_c und die Leistung etwas kleiner (Rechenbuch S. 208, Nr. 6).'],
  }),

  task({
    id: 'dr19', karte: 'kraft', stufe: 2, familie: 'fehler', src: TB('329'),
    title: 'Fehler finden: Rechnung mit F_c',
    gen: () => {
      const f = pick([0.35, 0.45, 0.55]), ap = pick([2, 3, 4]);
      return { f, ap, kc: rng(1300, 3000, 10), fz: Math.round((f - 0.05) * 100) / 100, o: mische(4) };
    },
    draw: (p) => B.span({ kappa: 95, ap: `a_p = ${fmt(p.ap)}`, f: `f = ${fmt(p.f)}`, fc: 'F_c' }),
    text: (p) => `Gegeben: ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${fk(`k_c = ${fmt(p.kc)} N/mm²`)}, Hartmetall abgestumpft (C_1 = 1,0, C_2 = 1,3). Lars rechnet:<br>Zeile 1: ${eq(`A = ${fmt(p.ap)} mm · ${fmt(p.fz)} mm = ${fmt(p.ap * p.fz, 3)} mm²`)}<br>Zeile 2: ${eq(`F_c = ${fmt(p.ap * p.fz, 3)} mm² · ${fmt(p.kc)} N/mm² · 1,0 · 1,3 = ${n0(p.ap * p.fz * p.kc * 1.3)} N`)}<br>a) Wo ist der Fehler? b) Wie gross ist F_c richtig?`,
    asks: (p) => [
      wahl('a) Fehler', p.o, 'Zeile 1: falscher Vorschub eingesetzt', [['Zeile 2: C_2 hätte 1,0 sein müssen', 'Das Werkzeug ist abgestumpft, C_2 = 1,3 stimmt.'], ['Zeile 1: A = a_p : f statt a_p · f', 'A = a_p · f ist richtig. Nur der Wert für f stimmt nicht.'], ['Zeile 2: C_1 hätte 1,2 sein müssen', 'C_1 = 1,2 gilt für Schnellarbeitsstahl, hier ist es Hartmetall.']]),
      num('b) F_c', 'N', p.ap * p.f * p.kc * 1.3, 0),
    ],
    fehler: (p) => [{ ask: 1, v: p.ap * p.fz * p.kc * 1.3, msg: 'Das ist Lars\' Resultat mit dem falschen Vorschub.' }],
    tipps: () => ['Vergleiche jede eingesetzte Zahl mit den gegebenen Werten.', 'Stimmt f in Zeile 1?', 'F_c = a_p · f · k_c · C_1 · C_2'],
    loesung: (p) => [eq('F_c = A · k_c · C_1 · C_2'), `Zeile 1 nimmt f = ${fmt(p.fz)} mm statt ${fmt(p.f)} mm.`, eq(`A = ${fmt(p.ap)} mm · ${fmt(p.f)} mm = ${fmt(p.ap * p.f, 3)} mm²`), eq(`F_c = ${fmt(p.ap * p.f, 3)} mm² · ${fmt(p.kc)} N/mm² · 1,0 · 1,3 = ${n0(p.ap * p.f * p.kc * 1.3)} N`), 'Tipp: Gegebene Werte beim Einsetzen abhaken.'],
  }),

  task({
    id: 'dr20', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${TB('310')}, Beispiel`,
    title: 'Zeitspanungsvolumen Q',
    gen: erst({ ap: 5, f: 0.8, vc: 125 }, () => ({ ap: pick([2, 3, 4, 5, 6]), f: pick([0.3, 0.4, 0.5, 0.6, 0.8]), vc: rng(80, 250, 5) })),
    draw: (p) => B.laengs({ ap: `a_p = ${fmt(p.ap)}`, f: `f = ${fmt(p.f)}`, vc: `v_c = ${p.vc} m/min` }),
    text: (p) => `Beim Schruppen gilt ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${v(`v_c = ${p.vc} m/min`)}. Wie viel Werkstoff wird pro Minute abgetragen? Berechne das Zeitspanungsvolumen Q in cm³/min.`,
    asks: (p) => [num('Q', 'cm³/min', zeitspan(p.ap, p.f, p.vc), 1)],
    fehler: (p) => fehlerOhneGleiche([num('', '', zeitspan(p.ap, p.f, p.vc))], [
      { ask: 0, v: (p.ap * p.f * p.vc) / 1000, msg: 'v_c in mm/min umrechnen (mal 1000), dann mm³ in cm³ (durch 1000). Die beiden Faktoren heben sich auf.' },
      { ask: 0, v: p.ap * p.f * p.vc * 1000, msg: 'Das ist mm³/min. 1 cm³ = 1000 mm³.' },
    ]),
    tipps: () => ['Q = A · v_c = a_p · f · v_c', 'Alles in cm: a_p und f durch 10, v_c in cm/min (mal 100).', 'Kontrolle: mm · mm · m/min gibt direkt cm³/min.'],
    loesung: (p) => [eq('Q = a_p · f · v_c'), eq(`Q = ${fmt(p.ap / 10, 2)} cm · ${fmt(p.f / 10, 3)} cm · ${fmt(p.vc * 100)} cm/min = ${fmt(zeitspan(p.ap, p.f, p.vc), 1)} cm³/min`)],
  }),

  // ================= Karte rautiefe =================
  task({
    id: 'dr21', karte: 'rautiefe', stufe: 1, familie: 'rechnen', src: `${RB('209')}, Beispiel und Nr. 1`,
    title: 'Theoretische Rautiefe',
    gen: erst({ f: 0.2, r: 0.4, rz: 6.3, o: [0, 1] }, () => ({ f: pick([0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3]), r: pick([0.4, 0.8, 1.2]), rz: pick([4, 6.3, 10, 16, 25]), o: mische(2) })),
    draw: (p) => B.rautiefe({ f: 'f', r: 'r_ε', rth: 'R_th', rz: `gefordert: Rz ${fmt(p.rz)}` }),
    text: (p) => `Ein Bolzen wird mit ${l(`r_ε = ${fmt(p.r)} mm`)} (Rechenbuch: r) und ${l(`f = ${fmt(p.f)} mm`)} geschlichtet. Gefordert ist Rz ${fmt(p.rz)}. Berechne a) die theoretische Rautiefe R_th in µm. b) Wird die geforderte Rautiefe erreicht?`,
    asks: (p) => {
      const rth = rautiefe(p.f, p.r);
      return [num('a) R_th', 'µm', rth, 2), wahl('b) erreicht?', [...p.o, 2, 3, 4], rth <= p.rz ? 'ja' : 'nein', [[rth <= p.rz ? 'nein' : 'ja', rth <= p.rz ? `R_th ≈ Rz = ${fmt(rth, 1)} µm ist kleiner als ${fmt(p.rz)} µm.` : `R_th ≈ Rz = ${fmt(rth, 1)} µm ist grösser als ${fmt(p.rz)} µm.`]])];
    },
    fehler: (p) => fehlerOhneGleiche([num('', 'µm', rautiefe(p.f, p.r))], [
      { ask: 0, v: rautiefe(p.f, p.r) / 1000, msg: 'Das ist R_th in mm. Gefragt ist µm: mal 1000.' },
      { ask: 0, v: (p.f / (8 * p.r)) * 1000, msg: 'f muss ins Quadrat: R_th = f² : (8 · r_ε).' },
      { ask: 0, v: ((p.f * p.f) / (2 * p.r)) * 1000, msg: 'Im Nenner steht 8 · r_ε.' },
    ]),
    tipps: () => ['R_th ≈ f² : (8 · r_ε)', 'Ergebnis in mm, dann mal 1000 für µm.', 'R_th ≈ Rz. Vergleiche mit dem geforderten Wert.'],
    loesung: (p) => {
      const rth = rautiefe(p.f, p.r);
      return [`Formel ohne Zahlen: ${eq('R_th ≈ f² : (8 · r_ε)')}`, `a) ${eq(`R_th = (${fmt(p.f)} mm)² : (8 · ${fmt(p.r)} mm) = ${fmt(rth / 1000, 5)} mm = ${fmt(rth, 1)} µm`)}`, `b) R_th ≈ Rz = ${fmt(rth, 1)} µm ${rth <= p.rz ? '≤' : '>'} ${fmt(p.rz)} µm → ${r(rth <= p.rz ? 'erreicht' : 'nicht erreicht')}${rth > p.rz ? '. Vorschub verkleinern oder grösseren Eckenradius nehmen.' : '.'}`];
    },
  }),

  task({
    id: 'dr22', karte: 'rautiefe', stufe: 2, familie: 'umgekehrt', src: `${RB('209')}, Nr. 3`,
    title: 'Grösster Vorschub für eine Rautiefe',
    gen: erst({ rz: 6.3, r: 0.4 }, () => ({ rz: pick([1.6, 4, 6.3, 10, 16, 25]), r: pick([0.2, 0.4, 0.8, 1.2]) })),
    draw: (p) => B.rautiefe({ f: 'f = ?', r: `r_ε = ${fmt(p.r)}`, rth: `R_th = ${fmt(p.rz)} µm` }),
    text: (p) => `Die Fläche darf höchstens Rz ${fmt(p.rz)} haben (R_th ≈ Rz). Die Schneidplatte hat ${l(`r_ε = ${fmt(p.r)} mm`)}. Wie gross darf der Vorschub f höchstens sein?`,
    asks: (p) => [num('f', 'mm', vorschubMax(p.rz, p.r), 3)],
    fehler: (p) => fehlerOhneGleiche([num('', '', vorschubMax(p.rz, p.r))], [
      { ask: 0, v: Math.sqrt(8 * p.r * p.rz), msg: 'R_th zuerst in mm umrechnen: µm durch 1000.' },
      { ask: 0, v: 8 * p.r * (p.rz / 1000), msg: 'Am Schluss die Wurzel ziehen: f = √(8 · r_ε · R_th).' },
    ]),
    tipps: () => ['R_th = f² : (8 · r_ε) nach f umstellen.', 'f = √(8 · r_ε · R_th)', 'R_th in mm einsetzen.'],
    loesung: (p) => [`Formel ohne Zahlen: ${eq('f = √(8 · r_ε · R_th)')}`, eq(`f = √(8 · ${fmt(p.r)} mm · ${fmt(p.rz / 1000, 4)} mm) = ${mm(vorschubMax(p.rz, p.r), 3)}`), 'Das Tabellenbuch (S. 323) hat dazu eine fertige Tabelle.'],
  }),

  task({
    id: 'dr23', karte: 'rautiefe', stufe: 3, familie: 'umgekehrt', src: `${RB('209')}, Nr. 2`,
    title: 'Kleinster Eckenradius wählen',
    gen: erst({ rz: 10, f: 0.24 }, () => {
      for (;;) {
        const rz = pick([4, 6.3, 10, 16]), f = pick([0.1, 0.12, 0.15, 0.18, 0.2, 0.24, 0.3]), rm = radiusMin(rz, f);
        if (rm < 1.5 && RADIEN.some((x) => x >= rm * 1.03)) return { rz, f };
      }
    }),
    draw: (p) => B.rautiefe({ f: `f = ${fmt(p.f)}`, r: 'r_ε = ?', rth: `Rz ${fmt(p.rz)}` }),
    text: (p) => `Eine Aufnahme soll Rz ${fmt(p.rz)} bekommen, gedreht mit ${l(`f = ${fmt(p.f)} mm`)}. a) Wie gross muss der Eckenradius r_ε mindestens sein? b) Welche Platte nimmst du? Erhältlich: r_ε = ${RADIEN.map((x) => fmt(x)).join(' / ')} mm.`,
    asks: (p) => {
      const rm = radiusMin(p.rz, p.f);
      return [num('a) Eckenradius min.', 'mm', rm, 3), { ...num('b) Eckenradius gewählt', 'mm', RADIEN.find((x) => x >= rm)!, 1), exakt: true }];
    },
    fehler: (p) => {
      const rm = radiusMin(p.rz, p.f), i = RADIEN.findIndex((x) => x >= rm);
      return i > 0 ? [{ ask: 1, v: RADIEN[i - 1], msg: 'Dieser Radius ist kleiner als nötig. Die Rautiefe würde zu gross. Nimm den nächstgrösseren.' }] : [];
    },
    tipps: () => ['r_ε = f² : (8 · R_th)', 'R_th in mm: µm durch 1000.', 'Der gewählte Radius muss gleich gross oder grösser sein.'],
    loesung: (p) => {
      const rm = radiusMin(p.rz, p.f);
      return [`Formel ohne Zahlen: ${eq('r_ε = f² : (8 · R_th)')}`, `a) ${eq(`r_ε = (${fmt(p.f)} mm)² : (8 · ${fmt(p.rz / 1000, 4)} mm) = ${mm(rm, 3)}`)}`, `b) Nächstgrösserer Radius: ${r(`r_ε = ${fmt(RADIEN.find((x) => x >= rm)!)} mm`)}`];
    },
  }),

  task({
    id: 'dr24', karte: 'rautiefe', stufe: 1, familie: 'waswaere', src: FK('157'),
    title: 'Was wäre wenn: Vorschub verdoppelt',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: () => B.rautiefe({ f: 'f', r: 'r_ε', rth: 'R_th' }),
    text: (p) => ['Der Vorschub f wird verdoppelt. Was passiert mit R_th?', 'Der Eckenradius r_ε wird verdoppelt. Was passiert mit R_th?', 'Der Vorschub wird halbiert. Was passiert mit der Hauptnutzungszeit t_h?'][p.q],
    asks: (p) => [[
      wahl('R_th', p.o, 'viermal so gross', [['doppelt so gross', 'f steht im Quadrat: 2² = 4.'], ['halb so gross', 'Grösseres f gibt tiefere Rillen.'], ['bleibt gleich', 'R_th hängt von f ab.']]),
      wahl('R_th', p.o, 'halb so gross', [['viermal so klein', 'r_ε steht nicht im Quadrat.'], ['doppelt so gross', 'r_ε steht im Nenner: grösserer Radius, flachere Rillen.'], ['bleibt gleich', 'R_th hängt von r_ε ab.']]),
      wahl('t_h', p.o, 'doppelt so lang', [['halb so lang', 'f steht im Nenner von t_h = L · i : (n · f).'], ['viermal so lang', 'f steht bei t_h nicht im Quadrat.'], ['bleibt gleich', 't_h hängt von f ab.']]),
    ][p.q]],
    tipps: () => ['R_th ≈ f² : (8 · r_ε)', 't_h = L · i : (n · f)', 'Steht die Grösse im Quadrat, im Zähler oder im Nenner?'],
    loesung: (p) => [[eq('R_th ≈ f² : (8 · r_ε)') + ' → doppeltes f gibt (2)² = 4-fache Rautiefe.', eq('R_th ≈ f² : (8 · r_ε)') + ' → doppelter Radius gibt halbe Rautiefe.', eq('t_h = L · i : (n · f)') + ' → halber Vorschub, doppelte Zeit. Feine Oberfläche kostet Zeit.'][p.q]],
  }),

  // ================= Karte zeit =================
  task({
    id: 'dr25', karte: 'zeit', stufe: 1, familie: 'rechnen', src: `${RB('211')}, Beispiel`,
    title: 'Hauptnutzungszeit beim Längsdrehen',
    gen: erst({ d: 60, l: 400, la: 0.8, vc: 120, f: 0.5, i: 2, w: '16MnCr5' }, () => ({ d: rng(30, 100, 5), l: rng(80, 600, 10), la: pick([0.8, 1, 1.5, 2]), vc: rng(100, 250, 10), f: pick([0.2, 0.3, 0.4, 0.5]), i: pick([1, 2, 3]), w: pick(['16MnCr5', 'C45', 'E295']) })),
    draw: (p) => B.laengs({ d: `⌀${p.d}`, l: `l = ${p.l}`, la: `l_a = ${fmt(p.la)}`, ansatz: true, f: 'f', vc: 'v_c' }),
    text: (p) => `Eine Welle aus ${p.w} (${l(`d = ${p.d} mm`)}) wird mit Ansatz auf ${l(`l = ${p.l} mm`)} Länge in ${p.i === 1 ? 'einem Schnitt' : `i = ${p.i} Schnitten`} vorgedreht: ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, Anlauf ${l(`l_a = ${fmt(p.la)} mm`)}. Berechne a) n (stufenlos), b) den Vorschubweg L und c) die Hauptnutzungszeit t_h.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), L = weg.laengsMit(p.l, p.la);
      return [num('a) n', '1/min', n, 0), num('b) L', 'mm', L, 1), num('c) t_h', 'min', hauptzeit(L, p.i, n, p.f), 3)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, p.d), L = weg.laengsMit(p.l, p.la);
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr25')!.asks(p), [
        { ask: 1, v: p.l + 2 * p.la, msg: 'Mit Ansatz gibt es keinen Überlauf: L = l + l_a.' },
        { ask: 2, v: hauptzeit(L, 1, n, p.f), msg: `Die Anzahl Schnitte fehlt: mal i = ${p.i}.` },
        { ask: 2, v: hauptzeit(L, p.i, n, p.f) * 60, msg: 'Das sind Sekunden. Gefragt ist min.' },
      ]);
    },
    tipps: () => ['n = v_c : (π · d)', 'Mit Ansatz: L = l + l_a.', 't_h = L · i : (n · f)'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), L = weg.laengsMit(p.l, p.la);
      return [eq('t_h = L · i : (n · f)'), `a) ${eq(`n = ${p.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`L = l + l_a = ${p.l} mm + ${fmt(p.la)} mm = ${mm(L, 1)}`)}`, `c) ${eq(`t_h = ${fmt(L, 1)} mm · ${p.i} : (${n0(n)} 1/min · ${fmt(p.f)} mm) = ${fmt(hauptzeit(L, p.i, n, p.f), 2)} min`)}`];
    },
  }),

  task({
    id: 'dr26', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('211')}, Nr. 2`,
    title: 'Hauptnutzungszeit beim Plandrehen',
    gen: erst({ d: 200, d1: 80, vc: 140, f: 0.3, la: 1, lu: 0.8, z: 15 }, () => ({ d: rng(100, 260, 10), d1: rng(30, 90, 5), vc: rng(100, 250, 10), f: pick([0.15, 0.2, 0.25, 0.3]), la: pick([1, 1.5, 2]), lu: pick([0.8, 1, 1.5]), z: pick([10, 12, 15, 20, 25]) })),
    draw: (p) => B.plan({ d: `⌀${p.d}`, d1: `⌀${p.d1}`, dm: 'd_m', hohl: true, f: 'f', vc: 'v_c' }),
    text: (p) => `Die beiden Planseiten eines Flansches (${l(`d = ${p.d} mm`)}, Bohrung ${l(`d_1 = ${p.d1} mm`)}) werden in je einem Schnitt vorgedreht: ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${l(`l_a = ${fmt(p.la)} mm`)}, ${l(`l_u = ${fmt(p.lu)} mm`)}. Berechne a) n mit d_m, b) L für eine Seite und c) t_h für ${p.z} Flansche (beide Seiten).`,
    asks: (p) => {
      const n = drehzahl(p.vc, dMittel(p.d, p.d1)), L = weg.planHohl(p.d, p.d1, p.la, p.lu);
      return [num('a) n', '1/min', n, 0), num('b) L', 'mm', L, 1), num('c) t_h', 'min', hauptzeit(L, 1, n, p.f) * 2 * p.z, 3)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, dMittel(p.d, p.d1)), L = weg.planHohl(p.d, p.d1, p.la, p.lu);
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr26')!.asks(p), [
        { ask: 1, v: p.d - p.d1 + p.la + p.lu, msg: 'Der Meissel fährt nur über die Breite des Rings: (d − d_1) : 2.' },
        { ask: 2, v: hauptzeit(L, 1, n, p.f) * p.z, msg: 'Jeder Flansch hat zwei Planseiten: mal 2.' },
      ]);
    },
    tipps: () => ['d_m = (d + d_1) : 2, n = v_c : (π · d_m).', 'Hohlzylinder: L = (d − d_1) : 2 + l_a + l_u.', 't_h = L · i : (n · f), dann mal 2 Seiten und mal Stückzahl.'],
    loesung: (p) => {
      const dm = dMittel(p.d, p.d1), n = drehzahl(p.vc, dm), L = weg.planHohl(p.d, p.d1, p.la, p.lu), t1 = hauptzeit(L, 1, n, p.f);
      return [eq('t_h = L · i : (n · f)'), `a) ${eq(`d_m = ${mm(dm, 1)}; n = ${p.vc} m/min : (π · ${fmt(dm / 1000, 4)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`L = (${p.d} − ${p.d1}) mm : 2 + ${fmt(p.la)} mm + ${fmt(p.lu)} mm = ${mm(L, 1)}`)}`, `c) ${eq(`t_h = ${fmt(L, 1)} mm : (${n0(n)} 1/min · ${fmt(p.f)} mm) = ${fmt(t1, 3)} min pro Seite`)}; ${eq(`${fmt(t1, 3)} min · 2 · ${p.z} = ${fmt(t1 * 2 * p.z, 2)} min`)}`];
    },
  }),

  task({
    id: 'dr27', karte: 'zeit', stufe: 3, familie: 'kette', src: `${RB('285')}, Nr. 1`,
    title: 'Welle überdrehen: Stufe, Zeit und Rautiefe',
    gen: erst({ d: 125, l: 750, vc: 200, f: 0.5, r: 0.8, i: 2, st: [180, 250, 355, 710, 1000, 1400] }, () => {
      const st = [180, 250, 355, 500, 710, 1000, 1400];
      for (;;) {
        const d = rng(40, 160, 5), vc = rng(120, 250, 10), n = drehzahl(vc, d);
        if (n > 200 && n < 1300 && stufeKlar(n, st)) return { d, l: rng(200, 900, 50), vc, f: pick([0.2, 0.3, 0.4, 0.5]), r: pick([0.4, 0.8, 1.2]), i: pick([1, 2, 3]), st };
      }
    }),
    draw: (p) => B.laengs({ d: `⌀${p.d}`, l: `l = ${p.l}`, la: 'l_a = 1', lu: 'l_u = 1', f: `f = ${fmt(p.f)}`, vc: `v_c = ${p.vc} m/min` }),
    text: (p) => `Eine Welle aus E295 (${l(`d = ${p.d} mm`)}, ${l(`l = ${p.l} mm`)}) wird ohne Ansatz in ${p.i === 1 ? 'einem Schnitt' : `${p.i} Schnitten`} überdreht: ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, Eckenradius ${l(`r_ε = ${fmt(p.r)} mm`)}, ${l('l_a = l_u = 1 mm')}. Die Maschine hat ${p.st.join(' – ')} 1/min. Berechne a) die theoretische Drehzahl, b) die einzustellende Drehzahl, c) t_h mit dieser Drehzahl und d) die theoretische Rautiefe.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n, p.st), L = weg.laengsOhne(p.l, 1, 1);
      return [num('a) n', '1/min', n, 0), ganz('b) n gewählt', s, '1/min'), num('c) t_h', 'min', hauptzeit(L, p.i, s, p.f), 3), num('d) R_th', 'µm', rautiefe(p.f, p.r), 1)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n, p.st), L = weg.laengsOhne(p.l, 1, 1);
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr27')!.asks(p), [
        { ask: 2, v: hauptzeit(L, p.i, n, p.f), msg: 'Rechne mit der eingestellten Drehzahl, nicht mit der theoretischen.' },
        { ask: 2, v: hauptzeit(p.l, p.i, s, p.f), msg: 'Anlauf und Überlauf fehlen: L = l + l_a + l_u.' },
      ]);
    },
    tipps: () => ['n = v_c : (π · d), dann die nächstliegende Stufe.', 'Ohne Ansatz: L = l + l_a + l_u. t_h = L · i : (n · f).', 'R_th = f² : (8 · r_ε)'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n, p.st), L = weg.laengsOhne(p.l, 1, 1);
      return [eq('t_h = L · i : (n · f)'), `a) ${eq(`n = ${p.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = ${n0(n)} 1/min`)}`, `b) nächstliegende Stufe: ${r(`${s} 1/min`)}`, `c) ${eq(`L = ${p.l} + 1 + 1 = ${L} mm; t_h = ${L} mm · ${p.i} : (${s} 1/min · ${fmt(p.f)} mm) = ${fmt(hauptzeit(L, p.i, s, p.f), 2)} min`)}`, `d) ${eq(`R_th = (${fmt(p.f)} mm)² : (8 · ${fmt(p.r)} mm) = ${fmt(rautiefe(p.f, p.r), 1)} µm`)}`];
    },
  }),

  task({
    id: 'dr28', karte: 'zeit', stufe: 2, familie: 'fehler', src: `${RB('210')}, Tabelle 1`,
    title: 'Fehler finden: Vorschubweg',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: (p) => (p.q === 2 ? B.plan({ d: 'd', dm: 'd_m', f: 'f' }) : B.laengs({ l: 'l', la: 'l_a', lu: 'l_u', ansatz: p.q === 1 })),
    text: (p) => [
      'Längs-Runddrehen ohne Ansatz (der Meissel fährt ganz über das Werkstück). Noah rechnet L = l + l_a. Was fehlt?',
      'Längs-Runddrehen mit Ansatz (der Meissel hält vor einem Bund an). Noah rechnet L = l + l_a + l_u. Was ist falsch?',
      'Quer-Plandrehen einer vollen Scheibe ohne Bohrung. Noah rechnet L = d + l_a. Was ist falsch?',
    ][p.q],
    asks: (p) => [[
      wahl('Fehler', p.o, 'Der Überlauf l_u fehlt', [['Der Anlauf l_a ist zu viel', 'Der Anlauf gehört immer dazu.'], ['Es braucht d statt l', 'Beim Längsdrehen zählt die Länge l.'], ['Es fehlt die halbe Länge', 'L = l + l_a + l_u, ohne halbe Länge.']]),
      wahl('Fehler', p.o, 'l_u fällt mit Ansatz weg', [['l_a fällt mit Ansatz weg', 'Der Anlauf bleibt. Nur der Überlauf fällt weg.'], ['Es braucht zweimal l', 'Der Meissel fährt die Länge l nur einmal pro Schnitt.'], ['l_u zählt mit Ansatz doppelt', 'Am Bund kann der Meissel nicht überlaufen.']]),
      wahl('Fehler', p.o, 'Es braucht d : 2 statt d', [['Es braucht d_m statt d', 'd_m braucht man für n, nicht für L. Bis zur Mitte ist es nur d : 2.'], ['Es fehlt der Überlauf l_u', 'Bei der vollen Scheibe endet der Meissel in der Mitte.'], ['Es braucht 2 · d statt d', 'Der Meissel fährt nur vom Rand zur Mitte.']]),
    ][p.q]],
    tipps: () => ['Wo beginnt, wo endet der Meissel?', 'Anlauf vor dem Werkstück, Überlauf danach (nur wenn Platz ist).', 'Plandrehen: vom Rand bis zur Mitte bzw. bis zur Bohrung.'],
    loesung: (p) => [['Ohne Ansatz: ' + eq('L = l + l_a + l_u'), 'Mit Ansatz: ' + eq('L = l + l_a'), 'Plan, Vollzylinder: ' + eq('L = d : 2 + l_a')][p.q], 'Rechenbuch S. 210, Tabelle 1.'],
  }),

  // ================= Karte werkzeug =================
  task({
    id: 'dr29', karte: 'werkzeug', stufe: 1, familie: 'begruenden', src: `${FK('136–139')}, ${TB('314')}`,
    title: 'Welcher Schneidstoff passt?',
    gen: () => ({ q: pick([0, 1, 2, 3, 4]), o: mische(4) }),
    draw: () => B.schneidstoffe(),
    text: (p) => [
      'Ein Formdrehmeissel braucht eine sehr scharfe Schneide. Die Schnittkraft wechselt stark, die Temperatur bleibt tief. Welcher Schneidstoff passt?',
      'Wendeschneidplatten für fast alle Werkstoffe: grosse Warmhärte bis etwa 1000 °C, hohe Verschleissfestigkeit. Welcher Schneidstoff passt?',
      'Gehärteter Stahl (über 48 HRC) soll fein geschlichtet werden, so gut, dass man nicht mehr schleifen muss. Welcher Schneidstoff passt?',
      'Aluminium mit viel Silizium soll mit hoher Standzeit zerspant werden. Stahl wird mit diesem Werkzeug nicht bearbeitet. Welcher Schneidstoff passt?',
      'Gusseisen wird mit hoher Schnittgeschwindigkeit trocken gedreht. Warmhärte bis etwa 1200 °C. Welcher Schneidstoff passt?',
    ][p.q],
    asks: (p) => {
      const N = ['Schnellarbeitsstahl', 'Hartmetall', 'Bornitrid', 'Diamant', 'Schneidkeramik'];
      const W = [
        'Am zähesten, aber nur bis etwa 600 °C warmfest.',
        'Der wichtigste Schneidstoff, warmfest bis etwa 1000 °C.',
        'Nach Diamant am härtesten, für harte Werkstoffe beim Schlichten.',
        'Am härtesten, reagiert aber mit Stahl. Gut für Al-Si und NE-Metalle.',
        'Sehr warmhart, empfindlich gegen Temperaturwechsel, für Gusseisen.',
      ];
      const nah = [[1, 4, 3], [0, 4, 2], [3, 4, 1], [2, 1, 4], [1, 2, 0]][p.q];
      return [wahl('Schneidstoff', p.o, N[p.q], nah.map((i) => [N[i], W[i]] as [string, string]))];
    },
    tipps: () => ['Zähigkeit oder Härte: Was ist hier wichtiger?', 'HSS: zäh. Hartmetall: Allrounder. Keramik: Guss. CBN: gehärteter Stahl. Diamant: NE-Metalle.', 'Diamant verträgt keinen Stahl (Kohlenstoff diffundiert).'],
    loesung: (p) => [`Richtig: ${['Schnellarbeitsstahl (HS)', 'Hartmetall (HW, HC beschichtet)', 'kubisches Bornitrid (CBN, BN)', 'polykristalliner Diamant (PKD, DP)', 'Schneidkeramik (CA, CM)'][p.q]}.`, 'Von zäh zu hart: Schnellarbeitsstahl → Hartmetall → Cermet → Schneidkeramik → Bornitrid → Diamant.'],
    loesungsbild: (p) => B.schneidstoffe(['Schnellarbeitsstahl', 'Hartmetall', 'Bornitrid (CBN)', 'Diamant (PKD)', 'Schneidkeramik'][p.q]),
  }),

  task({
    id: 'dr30', karte: 'werkzeug', stufe: 1, familie: 'bild', src: `${TB('315')}, ${FK('137')}`,
    title: 'Zerspanungs-Hauptgruppe und Kennfarbe',
    gen: () => ({ g: rng(0, 5, 1), o: mische(4) }),
    draw: () => B.hauptgruppen(true),
    text: (p) => {
      const W = ['eine Welle aus C45', 'eine Spüle aus nichtrostendem Stahl X5CrNi18-10', 'ein Gehäuse aus Gusseisen GJL-250', 'ein Halter aus der Aluminiumlegierung AlMg3', 'ein Implantat aus einer Titanlegierung', 'einen gehärteten Bolzen mit 60 HRC'];
      return `Du drehst ${W[p.g]}. Welche Hartmetallsorte (Kennbuchstabe und Kennfarbe) wählst du?`;
    },
    asks: (p) => {
      const G = B.HAUPTGRUPPEN, t = (i: number) => `${G[i].k} (${G[i].farbe})`;
      const nah = [[1, 2, 5], [0, 4, 3], [0, 5, 3], [2, 4, 1], [1, 3, 5], [2, 0, 4]][p.g];
      return [wahl('Sorte', p.o, t(p.g), nah.map((i) => [t(i), `${G[i].k} ist für ${G[i].werkstoff}.`] as [string, string]))];
    },
    tipps: () => ['P = Stahl, M = nichtrostend, K = Guss.', 'N = Nichteisen, S = Speziallegierung und Titan, H = hart.', 'Farben: blau, gelb, rot, grün, braun, grau.'],
    loesung: (p) => [`Richtig: ${B.HAUPTGRUPPEN[p.g].k}, Kennfarbe ${B.HAUPTGRUPPEN[p.g].farbe}.`, 'P blau, M gelb, K rot, N grün, S braun, H grau.'],
    loesungsbild: () => B.hauptgruppen(),
  }),

  task({
    id: 'dr31', karte: 'werkzeug', stufe: 2, familie: 'begruenden', src: `${FK('138')}`,
    title: 'P01 oder P40?',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: () => B.hauptgruppen(),
    text: (p) => p.q === 0
      ? 'Du willst Stahl mit hoher Schnittgeschwindigkeit fein schlichten. Nimmst du eine kleine Anhängezahl (z. B. P05) oder eine grosse (z. B. P40)? Warum?'
      : 'Du schruppst geschmiedeten Stahl mit Schmiedehaut und Schnittunterbrechungen. Nimmst du eine kleine Anhängezahl (z. B. P05) oder eine grosse (z. B. P40)? Warum?',
    asks: (p) => p.q === 0
      ? [wahl('Wahl', p.o, 'P05, weil sie verschleissfester ist', [['P40, weil sie verschleissfester ist', 'Grosse Anhängezahl heisst zäher, nicht verschleissfester.'], ['P05, weil sie zäher ist', 'Kleine Anhängezahl ist verschleissfest, aber weniger zäh.'], ['P40, weil sie zäher ist', 'Zäh braucht man zum Schruppen. Hier wird geschlichtet.']])]
      : [wahl('Wahl', p.o, 'P40, weil sie zäher ist', [['P05, weil sie zäher ist', 'Kleine Anhängezahl ist verschleissfest, aber weniger zäh.'], ['P40, weil sie verschleissfester ist', 'Grosse Anhängezahl heisst zäher, nicht verschleissfester.'], ['P05, weil sie verschleissfester ist', 'Beim Schruppen mit Schlägen bricht sie leichter aus.']])],
    tipps: () => ['Kleine Anhängezahl: verschleissfest, für Schlichten mit hohem v_c.', 'Grosse Anhängezahl: zäh, für Schruppen und Schläge.', 'Schmiedehaut und Unterbrechungen geben Schläge.'],
    loesung: () => ['Je kleiner die Anhängezahl (P01), desto verschleissfester: Schlichten mit hoher Schnittgeschwindigkeit.', 'Je grösser (P50), desto zäher: Schruppen, Schnittunterbrechungen.'],
  }),

  task({
    id: 'dr32', karte: 'werkzeug', stufe: 1, familie: 'begruenden', src: `${FK('140–142')}, ${TB('318')}`,
    title: 'Kühlschmierstoff wählen',
    gen: () => ({ q: pick([0, 1, 2, 3]), o: mische(4) }),
    draw: () => B.laengs({ vc: 'v_c', f: 'f' }),
    text: (p) => [
      'Stahl wird mit hoher Schnittgeschwindigkeit geschruppt. Es entsteht viel Wärme. Was ist die Hauptaufgabe des Kühlschmierstoffs hier, und welcher passt?',
      'Ein Gewinde wird geschnitten. Die Kräfte zwischen Span und Werkzeug sind sehr gross. Welcher Kühlschmierstoff passt?',
      'Gusseisen wird gedreht. Es entsteht Bröckelspan (Reissspan), Kühlschmierstoff würde mit dem Staub einen Schlamm bilden. Wie wird meistens gearbeitet?',
      'Werkstück, Maschine und Späne sollen trocken bleiben, trotzdem soll ein Schmierfilm an der Schneide sein (weniger als 50 ml pro Stunde). Wie heisst das Verfahren?',
    ][p.q],
    asks: (p) => {
      const A: [string, string][] = [
        ['Emulsion: vor allem kühlen', 'Wasser kühlt gut, das Öl in der Emulsion schmiert etwas.'],
        ['Schneidöl: vor allem schmieren', 'Schneidöl schmiert sehr gut und schützt vor Korrosion, kühlt aber weniger.'],
        ['Trocken, ohne Kühlschmierstoff', 'Bei Trockenbearbeitung braucht der Schneidstoff eine grosse Warmhärte.'],
        ['Minimalmengenschmierung (MMS)', 'Ein Öl-Luft-Gemisch wird genau an die Schneide gesprüht.'],
      ];
      return [wahl('Wahl', p.o, A[p.q][0], A.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Wasser kühlt, Öl schmiert.', 'Grosse Kräfte: Schneidöl mit Hochdruckzusätzen (EP).', 'Gusseisen wird oft trocken bearbeitet.'],
    loesung: (p) => [['Emulsion (Öl in Wasser): grosse Kühlwirkung.', 'Schneidöl mit EP-Zusätzen: beste Schmierwirkung, verhindert Verschweissen.', 'Trocken: Gusseisen bröckelt, oft ohne Kühlschmierstoff.', 'Minimalmengenschmierung (MMS, auch MMKS): wenige ml pro Stunde, Teile bleiben trocken.'][p.q], 'Kühlschmierstoffe sind Sonderabfall. Hautkontakt vermeiden, Hautschutz verwenden.'],
  }),

  task({
    id: 'dr33', karte: 'werkzeug', stufe: 2, familie: 'begruenden', src: `${FK('157–165')}`,
    title: 'Schneidengeometrie und Verschleiss',
    gen: () => ({ q: pick([0, 1, 2, 3]), o: mische(4) }),
    draw: (p) => (p.q === 3 ? meissel({ a: 8, b: 67, g: 15, la: 'α', lb: 'β', lg: 'γ' }) : B.kraefte()),
    text: (p) => [
      'Beim Drehen mit kleiner Schnittgeschwindigkeit schweissen kleine Werkstoffteilchen an der Schneide fest. Wie heisst das, und was hilft?',
      'Zum Schruppen wählt man eine Wendeschneidplatte mit grossem Eckenwinkel (z. B. ε = 80°). Warum?',
      'Eine lange, dünne Welle rattert beim Drehen. Welcher Einstellwinkel κ ist günstig?',
      'Am Drehmeissel ist der Freiwinkel α = 8° und der Spanwinkel γ = 15°. Wie gross ist der Keilwinkel β?',
    ][p.q],
    asks: (p) => [[
      wahl('Antwort', p.o, 'Aufbauschneide: v_c erhöhen', [['Aufbauschneide: v_c senken', 'Aufbauschneiden entstehen gerade bei kleinem v_c.'], ['Kolkverschleiss: v_c senken', 'Kolk ist eine Mulde auf der Spanfläche durch Diffusion und Abrieb.'], ['Freiflächenverschleiss: f erhöhen', 'Hier schweisst Werkstoff an. Das ist keine Abnutzung der Freifläche.']]),
      wahl('Antwort', p.o, 'Die Schneide ist stabiler', [['Die Rautiefe wird kleiner', 'Die Rautiefe hängt von f und r_ε ab, nicht von ε.'], ['Er kann Freistiche drehen', 'Für Freistiche braucht man einen kleinen Eckenwinkel.'], ['Die Schnittkraft wird null', 'Die Schnittkraft bleibt. Die Platte nimmt sie besser auf.']]),
      wahl('Antwort', p.o, 'κ nahe 90°: kleine Passivkraft', [['κ = 45°: kleine Passivkraft', 'Bei kleinem κ drückt die Passivkraft stark gegen das Werkstück.'], ['κ nahe 90°: grosse Passivkraft', 'Nahe 90° ist die Passivkraft am kleinsten.'], ['κ = 45°: grosse Schnittkraft', 'Das Problem ist die Passivkraft, die das Teil wegdrückt.']]),
      wahl('β', p.o, '67°', [['83°', 'Das ist 90° − α. γ fehlt noch.'], ['75°', 'Das ist 90° − γ. α fehlt noch.'], ['97°', 'α + β + γ = 90°, nicht 120°.']]),
    ][p.q]],
    tipps: () => ['Aufbauschneide: kleines v_c. Abhilfe: grösseres v_c, beschichtete Platten.', 'Grosser Eckenwinkel = stabile Ecke; kleiner = feine Konturen.', 'α + β + γ = 90°'],
    loesung: (p) => [[
      'Aufbauschneide. Abhilfe: grössere Schnittgeschwindigkeit, beschichtete Schneidstoffe, glatte Spanflächen.',
      'Grosser Eckenwinkel und Eckenradius machen die Schneide stabil. Gut für grosse Schnitttiefe und Vorschub.',
      'Einstellwinkel nahe 90° (oder etwas grösser): kleine Passivkraft F_p, weniger Durchbiegung und Rattern.',
      eq('β = 90° − α − γ = 90° − 8° − 15° = 67°') + '. Mehr dazu: Mathematik › Winkel am Drehmeissel.',
    ][p.q]],
  }),

  task({
    id: 'dr34', karte: 'werkzeug', stufe: 2, familie: 'begruenden', src: FK('162'),
    title: 'Spanarten',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(3) }),
    draw: () => B.kraefte(),
    text: (p) => [
      'Gusseisen wird gedreht. Der Werkstoff ist spröde. Welche Spanart entsteht?',
      'Ein gut verformbarer Stahl wird mit hoher Schnittgeschwindigkeit und grossem Spanwinkel gedreht. Welche Spanart entsteht?',
      'Stahl mittlerer Festigkeit wird mit kleiner Schnittgeschwindigkeit gedreht. Die Teilchen werden abgeschert und schweissen teilweise wieder zusammen. Welche Spanart entsteht?',
    ][p.q],
    asks: (p) => {
      const A: [string, string][] = [['Reissspan', 'Reissspäne entstehen bei spröden Werkstoffen wie Gusseisen.'], ['Fliessspan', 'Fliessspäne entstehen bei zähen Werkstoffen und hoher Schnittgeschwindigkeit.'], ['Scherspan', 'Scherspäne entstehen bei mittlerer Festigkeit und kleiner Schnittgeschwindigkeit.']];
      return [wahl('Spanart', p.o, A[p.q][0], A.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Spröde: Teile werden herausgerissen.', 'Zäh und schnell: der Span fliesst ab.', 'Dazwischen: Lamellen werden abgeschert.'],
    loesung: (p) => [`Richtig: ${['Reissspan', 'Fliessspan', 'Scherspan'][p.q]}.`, 'Lange Fliessspäne sind gefährlich und stören. Spanleitstufen und grösserer Vorschub brechen sie.'],
  }),

  // ============ Konstante Schnittgeschwindigkeit (CNC), TB S. 331, 16.12.2026 ============
  task({
    id: 'dr35', karte: 'zeit', stufe: 2, familie: 'rechnen', src: TB('331'),
    title: 'CNC-Plandrehen mit konstanter Schnittgeschwindigkeit',
    gen: () => ({ d: rng(80, 240, 10), d1: rng(20, 60, 5), vc: rng(120, 260, 20), f: pick([0.1, 0.15, 0.2, 0.25]), la: pick([1, 1.5, 2]) }),
    draw: (p) => B.plan({ d: `⌀${p.d}`, d1: `⌀${p.d1}`, dm: 'd_m', hohl: true, f: 'f', vc: 'v_c' }),
    text: (p) => `Eine CNC-Drehmaschine plant einen Ring in einem Schnitt: ${l(`d = ${p.d} mm`)}, ${l(`d_1 = ${p.d1} mm`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${l(`l_a = l_u = ${fmt(p.la)} mm`)}. Die Steuerung hält ${v(`v_c = ${p.vc} m/min`)} konstant: Je kleiner der Durchmesser, desto schneller dreht die Spindel. Berechne a) den mittleren Durchmesser d_m, b) den Vorschubweg L und c) t_h.`,
    asks: (p) => { const dm = dMittel(p.d, p.d1), L = weg.planHohl(p.d, p.d1, p.la, p.la); return [num('a) d_m', 'mm', dm, 1), num('b) L', 'mm', L, 1), num('c) t_h', 'min', hauptzeitVc(dm, L, p.vc, p.f), 3)]; },
    fehler: (p) => {
      const dm = dMittel(p.d, p.d1), L = weg.planHohl(p.d, p.d1, p.la, p.la);
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr35')!.asks(p), [
        { ask: 0, v: (p.d - p.d1) / 2, msg: 'Das ist die Ringbreite. Für den mittleren Durchmesser rechnest du plus: (d + d_1) : 2.' },
        { ask: 1, v: p.d - p.d1 + 2 * p.la, msg: 'Der Meissel fährt nur über eine Seite des Rings: (d − d_1) : 2.' },
        { ask: 2, v: hauptzeitVc(p.d, L, p.vc, p.f), msg: 'Nimm d_m, nicht den Aussendurchmesser. Innen dreht die Spindel schneller.' },
        { ask: 2, v: hauptzeitVc(dm, L, p.vc, p.f) * 1000, msg: 'v_c ist in m/min, d_m und L sind in mm. Rechne v_c in mm/min um: mal 1000.' },
      ]);
    },
    tipps: () => ['Hohlzylinder: d_m = (d + d_1) : 2.', 'L = (d − d_1) : 2 + l_a + l_u.', 't_h = π · d_m · L · i : (v_c · f), v_c in mm/min.'],
    loesung: (p) => {
      const dm = dMittel(p.d, p.d1), L = weg.planHohl(p.d, p.d1, p.la, p.la);
      return [eq('t_h = π · d_m · (L · i) : (v_c · f)'), `a) ${eq(`d_m = (${p.d} + ${p.d1}) mm : 2 = ${mm(dm, 1)}`)}`, `b) ${eq(`L = (${p.d} − ${p.d1}) mm : 2 + ${fmt(p.la)} mm + ${fmt(p.la)} mm = ${mm(L, 1)}`)}`, `c) ${eq(`t_h = π · ${fmt(dm, 1)} mm · ${fmt(L, 1)} mm : (${fmt(p.vc * 1000)} mm/min · ${fmt(p.f)} mm) = ${fmt(hauptzeitVc(dm, L, p.vc, p.f), 3)} min`)}`, 'Es ist die gleiche Formel wie t_h = L · i : (n · f), wenn man n = v_c : (π · d_m) einsetzt.'];
    },
  }),

  task({
    id: 'dr36', karte: 'zeit', stufe: 3, familie: 'kette', src: TB('331'),
    title: 'CNC: Welle mit zwei Ansätzen schruppen',
    gen: () => { const d2 = rng(30, 50, 5), d1 = d2 + pick([15, 20, 25]), d = d1 + pick([15, 20, 25]), l2 = rng(30, 70, 5); return { d, d1, d2, l2, l1: l2 + rng(30, 70, 5), ap: pick([2.5, 3, 4]), a: 0.5, la: 2, vc: rng(140, 240, 20), f: pick([0.3, 0.4, 0.5]) }; },
    draw: (p) => B.ansaetze({ d: `⌀${p.d}`, d1: `⌀${p.d1}`, d2: `⌀${p.d2}`, L1: 'L_1', L2: 'L_2' }),
    text: (p) => `Aus Rundmaterial ${l(`⌀${p.d}`)} werden auf der CNC-Drehmaschine zwei Ansätze geschruppt: ${l(`⌀${p.d1}, Länge l_1 = ${p.l1} mm`)} (ab Stirnseite) und ${l(`⌀${p.d2}, l_2 = ${p.l2} mm`)}. Zum Schlichten bleiben überall ${l(`a_p = ${fmt(p.a)} mm`)} stehen. Schruppen: ${l(`a_p ≤ ${fmt(p.ap)} mm`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${v(`v_c = ${p.vc} m/min`)} konstant, ${l(`l_a = ${p.la} mm`)}. Berechne a) i_1, b) i_2, c) den gesamten Weg L · i und d) t_h.`,
    asks: (p) => {
      const x1 = p.d1 + 2 * p.a, x2 = p.d2 + 2 * p.a, i1 = schnitte(p.d, x1, p.ap), i2 = schnitte(x1, x2, p.ap), Li = (p.l1 + p.la) * i1 + (p.l2 + p.la) * i2;
      return [ganz('a) i_1', i1), ganz('b) i_2', i2), num('c) L · i', 'mm', Li, 0), num('d) t_h', 'min', hauptzeitVc(dMittel(p.d, x2), Li, p.vc, p.f), 2)];
    },
    fehler: (p) => {
      const x1 = p.d1 + 2 * p.a, x2 = p.d2 + 2 * p.a, i1 = schnitte(p.d, x1, p.ap), i2 = schnitte(x1, x2, p.ap), Li = (p.l1 + p.la) * i1 + (p.l2 + p.la) * i2;
      return fehlerOhneGleiche(AUFGABEN.find((t) => t.id === 'dr36')!.asks(p), [
        { ask: 1, v: schnitte(p.d, x2, p.ap), msg: 'Der zweite Ansatz beginnt beim schon geschruppten Durchmesser d_1′, nicht beim Rohteil.' },
        { ask: 2, v: p.l1 * i1 + p.l2 * i2, msg: 'Zu jedem Schnitt gehört der Anlauf l_a.' },
        { ask: 2, v: (p.l1 + p.l2 + 2 * p.la) * (i1 + i2), msg: 'Jeder Ansatz hat seinen eigenen Weg und seine eigene Anzahl Schnitte: L_1 · i_1 + L_2 · i_2.' },
        { ask: 3, v: hauptzeitVc(p.d, Li, p.vc, p.f), msg: 'Nimm den mittleren Durchmesser über alle Ansätze: d_m = (d + d_e) : 2.' },
      ]);
    },
    tipps: () => ['Durchmesser mit Aufmass: d_1′ = d_1 + 2 · a_p (Schlichten), d_2′ = d_2 + 2 · a_p (Schlichten).', 'i_1 ≥ (d − d_1′) : (2 · a_p), i_2 ≥ (d_1′ − d_2′) : (2 · a_p). Immer aufrunden.', 'L · i = L_1 · i_1 + L_2 · i_2 mit L = l + l_a. Dann d_m = (d + d_2′) : 2 und t_h = π · d_m · (L · i) : (v_c · f).'],
    loesung: (p) => {
      const x1 = p.d1 + 2 * p.a, x2 = p.d2 + 2 * p.a, i1 = schnitte(p.d, x1, p.ap), i2 = schnitte(x1, x2, p.ap), L1 = p.l1 + p.la, L2 = p.l2 + p.la, Li = L1 * i1 + L2 * i2, dm = dMittel(p.d, x2);
      return [eq('t_h = π · d_m · (L · i) : (v_c · f)'),
        `a) ${eq(`d_1′ = ${p.d1} + 2 · ${fmt(p.a)} = ${mm(x1, 1)}; i_1 ≥ (${p.d} − ${fmt(x1, 1)}) : (2 · ${fmt(p.ap)}) = ${fmt((p.d - x1) / (2 * p.ap), 2)} → ${i1}`)}`,
        `b) ${eq(`d_2′ = ${p.d2} + 2 · ${fmt(p.a)} = ${mm(x2, 1)}; i_2 ≥ (${fmt(x1, 1)} − ${fmt(x2, 1)}) : (2 · ${fmt(p.ap)}) = ${fmt((x1 - x2) / (2 * p.ap), 2)} → ${i2}`)}`,
        `c) ${eq(`L · i = ${L1} mm · ${i1} + ${L2} mm · ${i2} = ${mm(Li, 0)}`)}`,
        `d) ${eq(`d_m = (${p.d} + ${fmt(x2, 1)}) mm : 2 = ${mm(dm, 1)}; t_h = π · ${fmt(dm, 1)} mm · ${Li} mm : (${fmt(p.vc * 1000)} mm/min · ${fmt(p.f)} mm) = ${fmt(hauptzeitVc(dm, Li, p.vc, p.f), 2)} min`)}`,
        'Das Tabellenbuch rechnet vereinfacht mit einem mittleren Durchmesser für alle Ansätze.'];
    },
  }),
];
