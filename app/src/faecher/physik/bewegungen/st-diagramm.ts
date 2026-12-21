// Lernkarte «Weg-Zeit-Diagramm und Begegnung» (Niveau-Check N12, 21.12.2026).
// Basis: Tabellenbuch Metall S. 30 (v = s : t) und S. 58–59 (Diagramme: Pfeilspitzen, Formelzeichen mit Einheit).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 2.3.1.2 (34 Beispiel 2, 35/7, 35/8, 35/9–10, 35/p1–p4). Eigene Motive und Werte.
// Lösungsbuch geprüft (tests/st-diagramm-buch.test.ts): 35/7 Begegnung 8.24 h, 21,5 km; 35/8 16.44 h, 520 m;
// 35/9 18 km/h, 14 km/h; 35/10 36 km/h, 10,67 km/h.
// Referenz Bild: K0473 (Bewegungsdiagramm mit Begegnung), K0477 (s-t mit Pause). Diagramm-Baustein aus mathe/diagramme.
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { mische } from '../../maschinen/getriebearten/aufgaben';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import { C } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

const AP = 'nach Arbeitsbuch Physik ';
/** Uhrzeit «8.24 h» aus Startstunde und Minuten danach. */
export const uhr = (h0: number, min: number) => {
  const t = Math.round(min), h = h0 + Math.floor(t / 60), m = t % 60;
  return `${h}.${String(m).padStart(2, '0')} h`;
};
/** km pro min in km/h */
const kmh = (ds: number, dt: number) => (ds / dt) * 60;

/** Begegnung zweier gleichförmiger Bewegungen auf derselben Strecke d, Gegenrichtung.
 *  1 startet bei t = 0 am Ort 0 und braucht T1; 2 startet bei t0 am Ort d und braucht T2. */
export function begegnung(d: number, T1: number, t0: number, T2: number) {
  const t = (1 + t0 / T2) / (1 / T1 + 1 / T2);
  return { t, s: (d * t) / T1, v1: d / T1, v2: d / T2 };
}

// ---------- v54: Diagramm mit Pause lesen (Buchwerte 35/9–10) ----------
type Pkt = [number, number];
interface P54 { p: Pkt[] }
const abschn = (p: Pkt[], i: number) => kmh(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]);
const bild54 = (q: P54, loes: boolean) => {
  const p = q.p, end = p[p.length - 1], ymax = Math.ceil(end[1] / 2) * 2;
  return D.linien({
    x: { max: 60, schritt: 10, zeichen: 't', einheit: 'min', teil: 2 }, y: { max: ymax, schritt: 2, zeichen: 's', einheit: 'km' },
    kurven: [{ pts: p, farbe: C.V }],
    punkte: loes ? [{ x: p[1][0], y: p[1][1], ablesen: true }, { x: p[4][0], y: p[4][1], ablesen: true }, { x: end[0], y: end[1], ablesen: 'y' }] : [],
    titel: 'Weg-Zeit-Diagramm eines Velokuriers',
  });
};
const V54: Task = task<P54>({
  id: 'v54', karte: 'diagramm', stufe: 2, familie: 'bild', title: 'Velokurier: Weg-Zeit-Diagramm mit Pause', src: `${AP}35/9–10`,
  gen: erst({ p: [[0, 0], [20, 6], [40, 8], [45, 8], [50, 11], [60, 14]] as Pkt[] }, () => {
    const t1 = pick([15, 20, 25]), t2 = t1 + pick([10, 15]), t3 = t2 + 5, t4 = t3 + pick([5, 10]);
    const s1 = pick([4, 5, 6]), s2 = s1 + pick([1, 2]), s4 = s2 + pick([2, 3]), s5 = s4 + pick([2, 3, 4]);
    return { p: [[0, 0], [t1, s1], [t2, s2], [t3, s2], [t4, s4], [60, s5]] as Pkt[] };
  }),
  draw: (q) => bild54(q, false),
  loesungsbild: (q) => bild54(q, true),
  text: (q) => `Ein Velokurier fährt Pakete aus. Das Diagramm zeigt seinen Weg s über der Zeit t. a) Wie schnell fährt er im ersten Abschnitt (0 bis ${q.p[1][0]} min)? b) Wie schnell fährt er zwischen der ${q.p[3][0]}. und der ${q.p[4][0]}. Minute? c) Wie gross ist die mittlere Geschwindigkeit über die ganze Fahrt? d) Was macht er zwischen der ${q.p[2][0]}. und der ${q.p[3][0]}. Minute? Geschwindigkeiten in km/h.`,
  asks: (q) => {
    const p = q.p, e = p[p.length - 1];
    return [
      { k: 'a) v₁', unit: 'km/h', v: abschn(p, 0) },
      { k: 'b) v₄', unit: 'km/h', v: abschn(p, 3) },
      { k: 'c) v_m', unit: 'km/h', v: kmh(e[1], e[0]) },
      { kind: 'choice', k: 'd) Zwischen diesen Minuten', opts: ['steht er still', 'fährt er gleichförmig', 'fährt er am schnellsten'], a: 0, why: [undefined, 'Gleichförmig heisst: gerade, geneigte Linie. Hier ist sie waagrecht, s ändert sich nicht.', 'Am schnellsten heisst: am steilsten. Waagrecht ist v = 0.'] },
    ];
  },
  fehler: (q) => {
    const p = q.p, e = p[p.length - 1];
    return [
      { ask: 0, v: p[1][1] / p[1][0], msg: 'Das sind km pro Minute. Mal 60 gibt km/h.' },
      { ask: 1, v: kmh(p[4][1], p[4][0]), msg: 'Nur den Abschnitt nehmen: Δs = Weg am Ende minus Weg am Anfang, Δt ebenso.' },
      { ask: 2, v: (abschn(p, 0) + abschn(p, 1) + abschn(p, 3) + abschn(p, 4)) / 4, msg: 'Die mittlere Geschwindigkeit ist nicht der Durchschnitt der Abschnitte. v_m = ganzer Weg : ganze Zeit (mit Pause).' },
      { ask: 2, v: kmh(e[1], e[0] - (p[3][0] - p[2][0])), msg: 'Die Pause gehört zur Fahrzeit. v_m = ganzer Weg : ganze Zeit.' },
    ];
  },
  tipps: () => [
    'Im Weg-Zeit-Diagramm ist die Steigung die Geschwindigkeit: steil = schnell, waagrecht = Stillstand.',
    'Pro Abschnitt: v = Δs : Δt. Δs und Δt sind Differenzen (Ende minus Anfang). km/min mal 60 = km/h.',
    'Mittlere Geschwindigkeit: v_m = ganzer Weg : ganze Zeit, die Pause zählt mit.',
  ],
  loesung: (q) => {
    const p = q.p, e = p[p.length - 1];
    return [
      `Formel ohne Zahlen: ${eq(w('v') + ' = Δ' + l('s') + ' : Δt')}, ${eq(w('v_m') + ' = ' + l('s') + ' : t')}`,
      `a) ${eq(`${w('v₁')} = ${l(`${p[1][1]} km`)} : ${p[1][0]} min = ${fmt(p[1][1] / p[1][0], 3)} km/min · 60 = ${w(`${fmt(abschn(p, 0))} km/h`)}`)}`,
      `b) ${eq(`${w('v₄')} = (${p[4][1]} − ${p[3][1]}) km : (${p[4][0]} − ${p[3][0]}) min = ${w(`${fmt(abschn(p, 3))} km/h`)}`)}`,
      `c) ${eq(`${w('v_m')} = ${l(`${e[1]} km`)} : ${e[0]} min · 60 = ${w(`${fmt(kmh(e[1], e[0]))} km/h`)}`)}`,
      `d) Die Linie ist waagrecht: Der Weg bleibt bei ${p[2][1]} km. Er <b>steht still</b> (v = 0).`,
    ];
  },
});

// ---------- v55: Begegnung im Diagramm ablesen und nachrechnen (Buchwerte 35/7) ----------
interface P55 { d: number; T1: number; t0: number; T2: number }
const bild55 = (p: P55, loes: boolean) => {
  const b = begegnung(p.d, p.T1, p.t0, p.T2);
  return D.linien({
    x: { max: 60, schritt: 10, zeichen: 't', einheit: '', marken: ['8.00', '8.10', '8.20', '8.30', '8.40', '8.50', '9.00'], teil: 2 },
    y: { max: p.d, schritt: 10, zeichen: 's', einheit: 'km', teil: 2 },
    kurven: [{ pts: [[0, 0], [p.T1, p.d]], farbe: D.FARBEN[0], name: 'Lieferwagen' }, { pts: [[p.t0, p.d], [p.t0 + p.T2, 0]], farbe: C.V }],
    punkte: [
      { x: p.t0 + p.T2, y: 0, t: 'Bus', lage: 'or', farbe: C.V },
      ...(loes ? [{ x: b.t, y: b.s, ablesen: true as const, tx: `*${uhr(8, b.t).replace(' h', '')}`, ty: `*${fmt(b.s, 1)}`, t: '*Begegnung', lage: 'ul' as const }] : []),
    ],
    titel: 'Fahrplan: Lieferwagen und Werkbus',
  });
};
const V55: Task = task<P55>({
  id: 'v55', karte: 'diagramm', stufe: 2, familie: 'bild', title: 'Lieferwagen und Werkbus: Wann kreuzen sie sich?', src: `${AP}35/7`,
  gen: erst({ d: 40, T1: 45, t0: 15, T2: 20 }, () => {
    for (;;) {
      const p = { d: pick([30, 40, 50]), T1: pick([40, 45, 50, 60]), t0: pick([10, 15, 20]), T2: pick([20, 25, 30]) };
      const b = begegnung(p.d, p.T1, p.t0, p.T2);
      if (p.t0 + p.T2 <= 55 && b.t > p.t0 + 3 && b.t < Math.min(p.T1, p.t0 + p.T2) - 3) return p;
    }
  }),
  draw: (p) => bild55(p, false),
  loesungsbild: (p) => bild55(p, true),
  text: (p) => `Ein Lieferwagen fährt um 8.00 h im Werk A ab und kommt um ${uhr(8, p.T1)} im ${p.d} km entfernten Werk B an. Ein Werkbus fährt um ${uhr(8, p.t0)} in B ab und ist um ${uhr(8, p.t0 + p.T2)} in A. Beide fahren gleichförmig auf derselben Strasse. Das Diagramm zeigt den Abstand s von A. a) Geschwindigkeit des Lieferwagens? b) Geschwindigkeit des Busses? c) Wie viele Minuten nach 8.00 h kreuzen sie sich? d) Wie weit von A entfernt? Lies zuerst ab, dann rechne nach.`,
  asks: (p) => {
    const b = begegnung(p.d, p.T1, p.t0, p.T2);
    return [
      { k: 'a) v_L', unit: 'km/h', v: b.v1 * 60 },
      { k: 'b) v_B', unit: 'km/h', v: b.v2 * 60 },
      { k: 'c) t', unit: 'min', v: b.t, tol: 0.03 },
      { k: 'd) s', unit: 'km', v: b.s, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const b = begegnung(p.d, p.T1, p.t0, p.T2);
    return [
      { ask: 0, v: p.d / p.T1, msg: 'Das sind km pro Minute. Mal 60 gibt km/h.' },
      { ask: 1, v: (p.d / (p.t0 + p.T2)) * 60, msg: 'Der Bus fährt erst um ' + uhr(8, p.t0) + ' ab. Seine Fahrzeit ist ' + p.T2 + ' min.' },
      { ask: 2, v: (p.d / (b.v1 + b.v2)), msg: 'Der Bus fährt später ab. Bis dahin ist der Lieferwagen schon unterwegs. Setze s_L = s_B mit dem Startzeitpunkt des Busses.' },
      { ask: 3, v: p.d / 2, msg: 'Die Mitte wäre nur richtig bei gleicher Geschwindigkeit und gleichzeitigem Start.' },
    ];
  },
  tipps: () => [
    'Die Begegnung ist der Schnittpunkt der beiden Geraden: gleiche Zeit, gleicher Ort.',
    'v = Δs : Δt aus den Endpunkten der Geraden. Für den Bus die Zeit ab seiner Abfahrt nehmen.',
    'Rechnen: Lieferwagen s_L = v_L · t. Bus s_B = d − v_B · (t − t_Abfahrt). Gleichsetzen und nach t auflösen.',
  ],
  loesung: (p) => {
    const b = begegnung(p.d, p.T1, p.t0, p.T2);
    return [
      `Formel ohne Zahlen: ${eq(l('s_L') + ' = ' + w('v_L') + ' · t')}, ${eq(l('s_B') + ' = d − ' + w('v_B') + ' · (t − t₀)')}, Begegnung ${eq(l('s_L') + ' = ' + l('s_B'))}`,
      `a) ${eq(`${w('v_L')} = ${l(`${p.d} km`)} : ${p.T1} min = ${fmt(b.v1, 3)} km/min = ${w(`${fmt(b.v1 * 60)} km/h`)}`)}`,
      `b) ${eq(`${w('v_B')} = ${l(`${p.d} km`)} : ${p.T2} min = ${fmt(b.v2, 3)} km/min = ${w(`${fmt(b.v2 * 60)} km/h`)}`)}`,
      `c) Gleichsetzen (t in min nach 8.00 h): ${eq(`${fmt(b.v1, 3)} · t = ${p.d} − ${fmt(b.v2, 3)} · (t − ${p.t0})`)} → ${eq(`t = (${p.d} + ${fmt(b.v2, 3)} · ${p.t0}) : (${fmt(b.v1, 3)} + ${fmt(b.v2, 3)}) = ${fmt(b.t, 1)} min`)}, also um <b>${uhr(8, b.t)}</b>`,
      `d) ${eq(`${l('s')} = ${fmt(b.v1, 3)} km/min · ${fmt(b.t, 1)} min = ${l(`${fmt(b.s, 1)} km`)}`)} von A`,
      'Kontrolle im Diagramm: Schnittpunkt der beiden Geraden ablesen.',
    ];
  },
});

// ---------- v56: Begegnung am Berg ohne Bild (rot, Buchwerte 35/8) ----------
interface P56 { H: number; h0: number; T1: number; t0: number; T2: number }
const V56: Task = task<P56>({
  id: 'v56', karte: 'diagramm', stufe: 3, familie: 'kette', knobel: true, title: 'Baustelle am Berg: Wo treffen sich die Monteure?', src: `${AP}35/8`,
  gen: erst({ H: 900, h0: 15, T1: 180, t0: 60, T2: 105 }, () => {
    for (;;) {
      const p = { H: pick([600, 800, 900, 1000, 1200]), h0: pick([7, 8, 13, 14]), T1: pick([150, 180, 210, 240]), t0: pick([30, 45, 60, 75]), T2: pick([75, 90, 105, 120]) };
      const b = begegnung(p.H, p.T1, p.t0, p.T2);
      if (b.t > p.t0 + 10 && b.t < Math.min(p.T1, p.t0 + p.T2) - 10) return p;
    }
  }),
  text: (p) => `Für eine neue Bergbahn wird gebaut. Monteur Aron steigt um ${uhr(p.h0, 0)} vom Parkplatz zur Bergstation auf, die ${p.H} m höher liegt. Er steigt gleichmässig und ist um ${uhr(p.h0, p.T1)} oben. Um ${uhr(p.h0, p.t0)} verlässt Monteurin Lea die Bergstation und ist um ${uhr(p.h0, p.t0 + p.T2)} beim Parkplatz. Sie steigt ebenfalls gleichmässig ab.<br>Zeichne zuerst ein Weg-Zeit-Diagramm (Höhe h über der Zeit t) als Skizze. a) Steiggeschwindigkeit von Aron in m/min? b) Geschwindigkeit von Lea in m/min? c) Wie viele Minuten nach ${uhr(p.h0, 0)} begegnen sie sich? d) In welcher Höhe über dem Parkplatz?`,
  asks: (p) => {
    const b = begegnung(p.H, p.T1, p.t0, p.T2);
    return [
      { k: 'a) v_A', unit: 'm/min', v: b.v1 },
      { k: 'b) v_L', unit: 'm/min', v: b.v2 },
      { k: 'c) t', unit: 'min', v: b.t, tol: 0.02 },
      { k: 'd) h', unit: 'm', v: b.s, tol: 0.02 },
    ];
  },
  fehler: (p) => {
    const b = begegnung(p.H, p.T1, p.t0, p.T2);
    return [
      { ask: 1, v: p.H / (p.t0 + p.T2), msg: `Lea startet erst nach ${p.t0} min. Ihre Zeit ist nur ${p.T2} min.` },
      { ask: 2, v: p.H / (b.v1 + b.v2), msg: 'So wäre es nur bei gleichzeitigem Start. Lea startet später: Bis dann ist Aron schon gestiegen.' },
      { ask: 2, v: p.H / (b.v1 + b.v2) + p.t0, msg: `Nicht einfach ${p.t0} min dazuzählen. Aron steigt auch in dieser Zeit. Rechne mit dem Rest-Höhenunterschied.` },
      { ask: 3, v: p.H / 2, msg: 'Die halbe Höhe gilt nur bei gleicher Geschwindigkeit und gleichzeitigem Start.' },
    ];
  },
  tipps: () => [
    'Skizze: t nach rechts, h nach oben. Aron: Gerade von (0 | 0) nach oben. Lea: Gerade von oben (Startzeit) nach unten. Der Schnittpunkt ist die Begegnung.',
    'v = Höhe : Zeit. Für Lea zählt nur ihre eigene Gehzeit.',
    'Bis Lea startet, ist Aron schon v_A · t₀ gestiegen. Der Rest Δh wird von beiden zusammen geschlossen: t_Rest = Δh : (v_A + v_L).',
  ],
  loesung: (p) => {
    const b = begegnung(p.H, p.T1, p.t0, p.T2), h1 = b.v1 * p.t0, rest = p.H - h1, tr = rest / (b.v1 + b.v2);
    return [
      `Formel ohne Zahlen: ${eq(w('v') + ' = ' + l('h') + ' : t')}, ${eq('t_Rest = Δ' + l('h') + ' : (' + w('v_A') + ' + ' + w('v_L') + ')')}`,
      `a) ${eq(`${w('v_A')} = ${l(`${p.H} m`)} : ${p.T1} min = ${w(`${fmt(b.v1, 2)} m/min`)}`)}`,
      `b) ${eq(`${w('v_L')} = ${l(`${p.H} m`)} : ${p.T2} min = ${w(`${fmt(b.v2, 2)} m/min`)}`)}`,
      `c) Bis Lea startet, ist Aron ${eq(`${fmt(b.v1, 2)} m/min · ${p.t0} min = ${fmt(h1)} m`)} hoch. Rest: ${eq(`Δh = ${p.H} m − ${fmt(h1)} m = ${fmt(rest)} m`)}. Beide schliessen ihn zusammen: ${eq(`t_Rest = ${fmt(rest)} m : (${fmt(b.v1, 2)} + ${fmt(b.v2, 2)}) m/min = ${fmt(tr, 1)} min`)}. Begegnung ${eq(`t = ${p.t0} + ${fmt(tr, 1)} = ${fmt(b.t, 1)} min`)}, also um <b>${uhr(p.h0, b.t)}</b>.`,
      `d) ${eq(`${l('h')} = ${fmt(b.v1, 2)} m/min · ${fmt(b.t, 1)} min = ${l(`${fmt(b.s)} m`)}`)}`,
      'Kontrolle mit Lea: Höhe = ' + p.H + ' m − ' + fmt(b.v2, 2) + ' m/min · ' + fmt(b.t - p.t0, 1) + ' min = ' + fmt(p.H - b.v2 * (b.t - p.t0)) + ' m.',
    ];
  },
});

// ---------- v57: Graphen deuten (Auswahl, nach 35/p1–p4) ----------
interface P57 { o: number[]; k: number }
const bild57 = (p: P57) => {
  const namen = ['A', 'B', 'C'];
  // Form 0: geneigte Gerade, Form 1: waagrecht, Form 2: gekrümmt (schneller werdend)
  const f = [(t: number) => p.k * t, () => 6, (t: number) => (p.k * 0.7 * t * t) / 10];
  const farben = [D.FARBEN[0], C.V, D.FARBEN[2]];
  return D.linien({
    x: { max: 10, schritt: 2, zeichen: 't', einheit: 's' }, y: { max: 20, schritt: 4, zeichen: 's', einheit: 'm' },
    kurven: p.o.map((form, i) => ({ f: f[form], bis: 10, farbe: farben[i], name: namen[i] })),
    titel: 'Drei Bewegungen im Weg-Zeit-Diagramm',
  });
};
const V57: Task = task<P57>({
  id: 'v57', karte: 'diagramm', stufe: 1, familie: 'bild', title: 'Graphen im Weg-Zeit-Diagramm deuten', src: `${AP}35/p1–p4`,
  gen: () => ({ o: mische(3), k: pick([1.6, 1.8, 2]) }),
  draw: bild57,
  text: () => 'Das Diagramm zeigt drei Wagen A, B und C auf einer Montagelinie. a) Welcher Wagen steht still? b) Welcher Wagen fährt ungleichförmig? c) Was liest du an der Steigung einer Geraden im Weg-Zeit-Diagramm ab?',
  asks: (p) => {
    const wer = (form: number) => p.o.indexOf(form), N = ['Wagen A', 'Wagen B', 'Wagen C'];
    const why = (richtig: number, sonst: (i: number) => string) => N.map((_, i) => (i === richtig ? undefined : sonst(i)));
    const art = (i: number) => (p.o[i] === 0 ? 'eine geneigte Gerade: gleichförmige Bewegung' : p.o[i] === 1 ? 'waagrecht: Der Weg ändert sich nicht, Stillstand' : 'gekrümmt: Die Geschwindigkeit ändert sich');
    const st = mische(4);
    const SO = ['die Geschwindigkeit', 'den zurückgelegten Weg', 'die benötigte Zeit', 'den Startzeitpunkt'];
    const SW = [undefined, 'Den Weg liest du an der senkrechten Achse ab, nicht an der Steigung.', 'Die Zeit liest du an der waagrechten Achse ab.', 'Den Start siehst du dort, wo der Graph beginnt.'];
    return [
      { kind: 'choice', k: 'a) Still steht', opts: N, a: wer(1), why: why(wer(1), (i) => `Graph ${'ABC'[i]} ist ${art(i)}.`) },
      { kind: 'choice', k: 'b) Ungleichförmig fährt', opts: N, a: wer(2), why: why(wer(2), (i) => `Graph ${'ABC'[i]} ist ${art(i)}.`) },
      { kind: 'choice', k: 'c) Die Steigung zeigt', opts: st.map((i) => SO[i]), a: st.indexOf(0), why: st.map((i) => SW[i]) },
    ];
  },
  tipps: () => [
    'Steigung = Δs : Δt = Geschwindigkeit.',
    'Waagrecht: s ändert sich nicht, also v = 0.',
    'Gerade: v bleibt gleich (gleichförmig). Gekrümmt: v ändert sich (ungleichförmig).',
  ],
  loesung: (p) => {
    const g = (form: number) => `Wagen ${'ABC'[p.o.indexOf(form)]}`;
    return [
      `a) <b>${g(1)}</b>: Graph waagrecht, der Weg bleibt gleich. v = 0.`,
      `b) <b>${g(2)}</b>: Graph gekrümmt. Er wird immer steiler, der Wagen wird schneller.`,
      `c) Die Steigung ist ${eq(w('v') + ' = Δ' + l('s') + ' : Δt')}, also <b>die Geschwindigkeit</b>. ${g(0)} fährt gleichförmig (geneigte Gerade).`,
    ];
  },
});

export const ST_DIAGRAMM: Task[] = sauber([V54, V55, V56, V57]);
