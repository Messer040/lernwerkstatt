// Knobelaufgaben mit rotem Punkt (wie im Rechenbuch Metall): schwierig, verbinden das Kapitelthema
// mit Volumen, Dichte, Masse und Gewichtskraft. Eigene Aufgaben (Elias 02.12.2026), 2 pro Physik-Kapitel.
import { task, type ChoiceAsk, type ErklEigen, type NumAsk, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { eq, f, l, m as mo, r as r_, v as ve } from '../../../core/text';
import * as K from './bilder';
import { traeger } from '../lagerkraefte/bilder';
import { haengend } from '../kraefte-zerlegen/bilder';
import { konsole } from '../an-der-wand/bilder';
import { fall, feder } from '../arbeit-energie/bilder';
import { stapler } from '../knobelaufgaben/bilder';
import { winkel } from '../biegen/bilder';

const g = 9.81;
const RHO = { Stahl: 7.85, Grauguss: 7.25, Aluminium: 2.7, Messing: 8.5, Kupfer: 8.9, Beton: 2.4, Holz: 0.5, Wasser: 1 } as const;
type Mat = keyof typeof RHO;
const rho = (mat: Mat) => `${f('ρ')} = ${fmt(RHO[mat])} kg/dm³`;
const rad = (a: number) => (a * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;
/** Volumen in dm³ aus mm */
const vQ = (a: number, b: number, c: number) => (a * b * c) / 1e6;
const vZ = (d: number, L: number) => (Math.PI * d * d * L) / 4e6;
const vR = (D: number, d: number, L: number) => (Math.PI * (D * D - d * d) * L) / 4e6;
const vK = (d: number) => (Math.PI * d ** 3) / 6e6;
const kg = (V: number, mat: Mat) => V * RHO[mat];

const ja = (k: string, richtig: string, falsch: string, why: string, vorne: boolean): ChoiceAsk => ({
  kind: 'choice', k, opts: vorne ? [richtig, falsch] : [falsch, richtig], a: vorne ? 0 : 1, why: vorne ? [undefined, why] : [why, undefined],
});

/** Masse-Schritt für den Lösungsweg */
const masseSchritt = (Vtxt: string, V: number, mat: Mat) =>
  `Volumen: ${eq('V = ' + Vtxt + ' = ' + fmt(V, 3) + ' dm³')}. Masse: ${eq('m = V · ρ = ' + fmt(V, 3) + ' dm³ · ' + fmt(RHO[mat]) + ' kg/dm³ = ' + fmt(kg(V, mat)) + ' kg')}`;
const gSchritt = (mm: number) => `Gewichtskraft: ${eq(f('F_G') + ' = m · g = ' + fmt(mm) + ' kg · 9,81 m/s² = ' + f(fmt(mm * g) + ' N'))}`;

/** Bild-Erklärung: zuerst der Körper (Volumen → Masse), dann die Situation, dann der Lösungsweg. */
function ke(koerper: () => SVGSVGElement, szene: () => SVGSVGElement, was: string, loes: string[], test: string, falle?: string): ErklEigen {
  return {
    schritte: [
      { cap: 'Zuerst den Körper allein ansehen: Aus den Massen das Volumen, mit der Dichte die Masse.', bild: koerper },
      { cap: `Dann die Situation: ${was}`, bild: szene },
      ...loes.map((cap) => ({ cap, bild: szene })),
    ],
    alltag: 'Wie beim Kochen: Zuerst die Zutaten abwägen (Masse), dann geht es ans eigentliche Rezept (das Kapitelthema).',
    falle: falle ?? 'mm³ nicht in dm³ umrechnen. 1 dm = 100 mm, also 1 dm³ = 1 000 000 mm³. Oder g vergessen: Masse in kg ist noch keine Kraft.',
    test,
  };
}

const T = (t: Task): Task => ({
  ...t, knobel: true, stufe: 3,
  // Musterlösung mit 2 Stellen anzeigen (Massen wie 15,6 kg nicht auf 16 runden)
  asks: (p: unknown) => t.asks(p).map((a) => {
    if (a.kind && a.kind !== 'num') return a;
    const n = a as NumAsk;
    return { ...n, d: n.d ?? Math.max(0, 3 - Math.floor(Math.log10(Math.abs(n.v)))) };
  }),
});

// ======================= Kräfte addieren =======================
const addieren: Task[] = [
  T(task({
    id: 'kn-add1', karte: 'rechtwinklig', stufe: 3, familie: 'kette', title: 'Stahlplatte am Haken, seitlich gezogen',
    gen: () => { const [a, b, c] = pick([[1200, 800, 20], [1000, 600, 25], [1500, 1000, 15], [2000, 500, 20]]); return { a, b, c, Fh: pick([300, 500, 800]) }; },
    draw: (p) => K.hakenZug({ mat: 'Stahl', FG: 'F_G = ?', Fh: `F_h = ${p.Fh} N` }),
    text: (p) => `Eine Stahlplatte ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Stahl')}) hängt am Kranhaken. Ein Arbeiter zieht sie mit einem Seil waagrecht zur Seite: ${f('F_h = ' + p.Fh + ' N')}. Wie gross sind a) die Masse, b) die Gewichtskraft, c) die Resultierende am Haken und d) ihr Winkel zur Senkrechten?`,
    asks: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Stahl') * g; return [
      { k: 'a) m', unit: 'kg', v: kg(vQ(p.a, p.b, p.c), 'Stahl') }, { k: 'b) F_G', unit: 'N', v: FG },
      { k: 'c) F_r', unit: 'N', v: Math.hypot(FG, p.Fh) }, { k: 'd) Winkel zur Senkrechten', unit: '°', v: deg(Math.atan(p.Fh / FG)) }]; },
    fehler: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Stahl') * g; return [
      { ask: 2, v: FG + p.Fh, msg: 'Die Kräfte stehen rechtwinklig. Pythagoras statt addieren.' },
      { ask: 1, v: kg(vQ(p.a, p.b, p.c), 'Stahl'), msg: 'Das ist die Masse in kg. Die Kraft ist m · g.' }]; },
    tipps: () => ['V = Länge · Breite · Dicke, in dm rechnen (100 mm = 1 dm).', 'F_G = m · g. F_G zeigt nach unten, F_h waagrecht: rechter Winkel.', 'F_r = √(F_G² + F_h²), tan α = F_h : F_G.'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Stahl'), FG = m * g; return [
      masseSchritt(`${fmt(p.a / 100)} dm · ${fmt(p.b / 100)} dm · ${fmt(p.c / 100)} dm`, V, 'Stahl'), gSchritt(m),
      `${eq(r_('F_r') + ' = √(' + fmt(FG) + '² + ' + p.Fh + '²) = ' + r_(fmt(Math.hypot(FG, p.Fh)) + ' N'))}`,
      `${eq('tan α = ' + p.Fh + ' : ' + fmt(FG) + ', α = ' + fmt(deg(Math.atan(p.Fh / FG)), 1) + '°')} zur Senkrechten.`]; },
    erklaerung: (p) => ke(() => K.koerper('platte', 'Stahl', { a: `${p.a}`, b: `${p.b}`, c: `${p.c}` }, 'Stahlplatte'), () => K.hakenZug({ mat: 'Stahl', FG: 'F_G', Fh: `F_h = ${p.Fh} N`, Fr: 'F_r' }),
      'F_G zieht nach unten, F_h zur Seite. Beide greifen am Haken an.', T_loes(p), 'Zuerst m = V · ρ, dann F_G = m · g. Rechtwinklige Kräfte mit Pythagoras.'),
  })),
  T(task({
    id: 'kn-add2', karte: 'linie', stufe: 3, familie: 'umgekehrt', title: 'Wie viele Stahlwellen trägt die Gabel?',
    gen: () => ({ Fmax: pick([6000, 8000, 10000]), d: pick([60, 80, 100]), L: pick([1000, 1500, 2000]), mP: pick([20, 25, 30]) }),
    draw: () => K.wagenLast({ mat: 'Stahl', info: 'Palette mit Stahlwellen' }),
    text: (p) => `Eine Gabel darf höchstens ${f('F = ' + p.Fmax + ' N')} tragen. Darauf liegt eine Palette mit ${p.mP} kg. Wie viele Stahlwellen ${l('⌀' + p.d + ' × ' + p.L + ' mm')} (${rho('Stahl')}) darf man darauflegen? a) Masse einer Welle, b) Gewichtskraft einer Welle, c) höchste Anzahl Wellen.`,
    asks: (p) => { const mW = kg(vZ(p.d, p.L), 'Stahl'); return [
      { k: 'a) m einer Welle', unit: 'kg', v: mW }, { k: 'b) F_G einer Welle', unit: 'N', v: mW * g },
      { k: 'c) Anzahl', unit: 'Stück', v: Math.floor((p.Fmax / g - p.mP) / mW), tol: 0.001 }]; },
    fehler: (p) => { const mW = kg(vZ(p.d, p.L), 'Stahl'), n = (p.Fmax / g - p.mP) / mW; return [
      { ask: 2, v: Math.ceil(n), msg: 'Aufgerundet. Dann wäre die Gabel überlastet. Immer abrunden.' },
      { ask: 2, v: Math.floor(p.Fmax / g / mW), msg: 'Die Palette wiegt auch etwas. Zuerst ihre Masse abziehen.' }].filter((e) => e.v !== Math.floor(n)); },
    tipps: () => ['Volumen Zylinder: V = π · d² : 4 · L, in dm.', 'Gesamt: Masse Palette + n · Masse Welle ≤ F_max : g.', 'n = (F_max : g − m_Palette) : m_Welle, dann abrunden.'],
    loesung: (p) => { const V = vZ(p.d, p.L), mW = kg(V, 'Stahl'), mMax = p.Fmax / g; return [
      masseSchritt(`π · (${fmt(p.d / 100)} dm)² : 4 · ${fmt(p.L / 100)} dm`, V, 'Stahl'), gSchritt(mW),
      `Höchstmasse auf der Gabel: ${eq(p.Fmax + ' N : 9,81 m/s² = ' + fmt(mMax) + ' kg')}`,
      `${eq('n = (' + fmt(mMax) + ' − ' + p.mP + ') : ' + fmt(mW) + ' = ' + fmt((mMax - p.mP) / mW, 2))} → abrunden: ${Math.floor((mMax - p.mP) / mW)} Wellen.`]; },
    erklaerung: (p) => ke(() => K.koerper('zylinder', 'Stahl', { d: `⌀${p.d}`, L: `${p.L}` }, 'Stahlwelle'), () => K.wagenLast({ mat: 'Stahl', info: `Gabel: höchstens ${p.Fmax} N` }),
      'Alle Gewichtskräfte liegen auf einer Linie (senkrecht). Sie werden addiert.', T_loes(p), 'Kräfte auf einer Linie addieren. Bei «wie viele» immer abrunden.', 'Aufrunden: dann ist die Gabel überlastet.'),
  })),
];

// Hilfsfunktion: Lösungsweg einer Aufgabe in der Erklärung wiederverwenden (wird unten pro Aufgabe gesetzt)
function T_loes(_p: unknown): string[] { return []; }

// ======================= Kräfte zerlegen =======================
const zerlegen: Task[] = [
  T(task({
    id: 'kn-zer1', karte: 'symmetrisch', stufe: 3, familie: 'kette', title: 'Stahlträger an zwei Seilen: reicht das Seil?',
    gen: () => { const [a, b, c] = pick([[3000, 200, 100], [2500, 160, 80], [4000, 150, 100]]); return { a, b, c, be: pick([30, 45, 60]), Fzul: pick([2500, 3500, 5000]), vorne: Math.random() < 0.5 }; },
    draw: (p) => haengend({ hw: 1000, hh: 1000 / Math.tan(rad(p.be)) }, { FG: 'F_G = ?', b: '', h: '', F: 'F_S = ?' }),
    text: (p) => `Ein Vierkant-Stahlträger ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Stahl')}) hängt an zwei gleich langen Seilen. Jedes Seil steht ${p.be}° zur Senkrechten. Jedes Seil darf ${f(p.Fzul + ' N')} tragen. a) Masse, b) Gewichtskraft, c) Seilkraft, d) Reicht das Seil?`,
    asks: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Stahl') * g, FS = FG / (2 * Math.cos(rad(p.be))); return [
      { k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F_G', unit: 'N', v: FG }, { k: 'c) F_S je Seil', unit: 'N', v: FS },
      FS <= p.Fzul ? ja('d) Reicht das Seil?', 'ja', 'nein', `F_S = ${fmt(FS)} N ist kleiner als ${p.Fzul} N.`, p.vorne) : ja('d) Reicht das Seil?', 'nein', 'ja', `F_S = ${fmt(FS)} N ist grösser als ${p.Fzul} N.`, p.vorne)]; },
    fehler: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Stahl') * g; return [{ ask: 2, v: FG / 2, msg: 'Die Seile hängen schräg. F_S = F_G : (2 · cos β), nicht nur F_G : 2.' }, { ask: 2, v: FG / (2 * Math.sin(rad(p.be))), msg: 'β liegt zur Senkrechten: cos β, nicht sin β.' }].filter((e) => p.be !== 45 || e.msg.startsWith('Die')); },
    tipps: () => ['m = V · ρ, F_G = m · g.', 'Jedes Seil trägt mit seinem senkrechten Anteil F_S · cos β die Hälfte von F_G.', 'F_S = F_G : (2 · cos β). Dann mit der zulässigen Kraft vergleichen.'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Stahl'), FS = (m * g) / (2 * Math.cos(rad(p.be))); return [
      masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Stahl'), gSchritt(m),
      `${eq(f('F_S') + ' = F_G : (2 · cos ' + p.be + '°) = ' + f(fmt(FS) + ' N'))}`, `d) ${FS <= p.Fzul ? 'Ja, ' + fmt(FS) + ' N < ' + p.Fzul + ' N.' : 'Nein, ' + fmt(FS) + ' N > ' + p.Fzul + ' N. Kleinerer Winkel oder stärkeres Seil.'}`]; },
    erklaerung: (p) => ke(() => K.koerper('quader', 'Stahl', { a: `${p.a}`, b: `${p.b}`, c: `${p.c}` }, 'Träger'), () => haengend({ hw: 1000, hh: 1000 / Math.tan(rad(p.be)) }, { FG: 'F_G', F: 'F_S' }),
      `Zwei Seile, je ${p.be}° zur Senkrechten.`, T_loes(p), 'Symmetrisch: F_S = F_G : (2 · cos β). Grösserer Winkel, grössere Seilkraft.'),
  })),
  T(task({
    id: 'kn-zer2', karte: 'rechtwinklig', stufe: 3, familie: 'kette', title: 'Betonblock auf der Rampe',
    gen: () => { const [a, b, c] = pick([[600, 400, 300], [800, 500, 400], [500, 500, 500]]); return { a, b, c, al: pick([15, 20, 25, 30]) }; },
    draw: (p) => K.rampe({ al: p.al, mat: 'Beton' }),
    text: (p) => `Ein Betonblock ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Beton')}) liegt auf einer Rampe mit ${p.al}°. Wie gross sind a) die Masse, b) die Hangabtriebskraft F_H und c) die Normalkraft F_N?`,
    asks: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Beton') * g; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F_H', unit: 'N', v: FG * Math.sin(rad(p.al)) }, { k: 'c) F_N', unit: 'N', v: FG * Math.cos(rad(p.al)) }]; },
    fehler: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Beton') * g; return [{ ask: 1, v: FG * Math.cos(rad(p.al)), msg: 'sin und cos vertauscht. Hangabtrieb = F_G · sin α.' }, { ask: 2, v: FG * Math.sin(rad(p.al)), msg: 'sin und cos vertauscht. Normalkraft = F_G · cos α.' }]; },
    tipps: () => ['m = V · ρ, F_G = m · g.', 'F_G in zwei Teile zerlegen: parallel zur Rampe (F_H) und senkrecht dazu (F_N).', 'F_H = F_G · sin α, F_N = F_G · cos α.'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Beton'), FG = m * g; return [
      masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Beton'), gSchritt(m),
      `${eq(f('F_H') + ' = ' + fmt(FG) + ' N · sin ' + p.al + '° = ' + f(fmt(FG * Math.sin(rad(p.al))) + ' N'))}`,
      `${eq(f('F_N') + ' = ' + fmt(FG) + ' N · cos ' + p.al + '° = ' + f(fmt(FG * Math.cos(rad(p.al))) + ' N'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('quader', 'Beton', { a: `${p.a}`, b: `${p.b}`, c: `${p.c}` }, 'Block'), () => K.rampe({ al: p.al, mat: 'Beton', FG: 'F_G' }), `Rampe mit ${p.al}°.`, T_loes(p), 'Schiefe Ebene: F_H = F_G · sin α (zieht hinunter), F_N = F_G · cos α (drückt auf die Rampe).'),
  })),
];

// ======================= Drehmoment =======================
const dreh: Task[] = [
  T(task({
    id: 'kn-dreh1', karte: 'gleichgewicht', stufe: 3, familie: 'umgekehrt', title: 'Wie lang muss das Gegengewicht sein?',
    gen: () => ({ F1: pick([400, 600, 800]), l1: pick([200, 300]), l2: pick([600, 800]), d: pick([80, 100, 120]) }),
    draw: (p) => K.hebelGewicht({ l1: `${p.l1}`, l2: `${p.l2}`, F1: `F_1 = ${p.F1} N`, mat: 'Grauguss', G: `Grauguss ⌀${p.d}, L = ?` }),
    text: (p) => `Ein Hebel trägt links ${f('F_1 = ' + p.F1 + ' N')} im Abstand ${l(p.l1 + ' mm')} vom Drehpunkt. Rechts, ${l(p.l2 + ' mm')} vom Drehpunkt, hängt ein Gegengewicht aus Grauguss, ein Zylinder ${l('⌀' + p.d + ' mm')} (${rho('Grauguss')}). Wie lang muss er sein? a) Moment der Last, b) Masse des Gegengewichts, c) Länge des Zylinders.`,
    asks: (p) => { const M = (p.F1 * p.l1) / 1000, m = M / (p.l2 / 1000) / g; return [{ k: 'a) M_1', unit: 'Nm', v: M }, { k: 'b) m', unit: 'kg', v: m }, { k: 'c) L', unit: 'mm', v: (m / RHO.Grauguss / vZ(p.d, 100)) * 100 }]; },
    fehler: (p) => { const M = (p.F1 * p.l1) / 1000; return [{ ask: 1, v: M / (p.l2 / 1000), msg: 'Das ist die Kraft in N. Für die Masse noch durch g teilen.' }]; },
    tipps: () => ['M_1 = F_1 · l_1 (in m).', 'Gleichgewicht: F_G · l_2 = M_1, also m = M_1 : (l_2 · g).', 'V = m : ρ, dann L = V : (π · d² : 4).'],
    loesung: (p) => { const M = (p.F1 * p.l1) / 1000, FG = M / (p.l2 / 1000), m = FG / g, V = m / RHO.Grauguss, A = (Math.PI * (p.d / 100) ** 2) / 4; return [
      `${eq(mo('M_1') + ' = ' + p.F1 + ' N · ' + fmt(p.l1 / 1000) + ' m = ' + mo(fmt(M) + ' Nm'))}`,
      `ΣM↻ = ΣM↺: ${eq(f('F_G') + ' = ' + fmt(M) + ' Nm : ' + fmt(p.l2 / 1000) + ' m = ' + fmt(FG) + ' N')}, ${eq('m = ' + fmt(FG) + ' : 9,81 = ' + fmt(m) + ' kg')}`,
      `${eq('V = m : ρ = ' + fmt(V, 3) + ' dm³')}, ${eq('A = π · ' + fmt(p.d / 100) + '² : 4 = ' + fmt(A, 4) + ' dm²')}, ${eq(l('L') + ' = V : A = ' + fmt(V / A, 3) + ' dm = ' + l(fmt((V / A) * 100) + ' mm'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('zylinder', 'Grauguss', { d: `⌀${p.d}`, L: 'L = ?' }, 'Gegengewicht'), () => K.hebelGewicht({ l1: `${p.l1}`, l2: `${p.l2}`, F1: `F_1 = ${p.F1} N`, mat: 'Grauguss' }),
      'Hebel im Gleichgewicht. Hier geht es rückwärts: vom Moment zur Masse und dann zur Länge.', T_loes(p), 'Rückwärts rechnen: M → F_G → m → V → L.'),
  })),
  T(task({
    id: 'kn-dreh2', karte: 'kombi', stufe: 3, familie: 'kette', title: 'Stahlkugel an der Kurbelwinde',
    gen: () => ({ d: pick([100, 150, 200]), D: pick([160, 200, 250]), L: pick([250, 300, 350]), al: pick([50, 60, 70, 80]) }),
    draw: (p) => K.trommelHub({ d: `⌀${p.D}`, mat: 'Stahl', kurbel: `L = ${p.L} mm, α = ${p.al}°` }),
    text: (p) => `Eine Stahlkugel ${l('⌀' + p.d + ' mm')} (${rho('Stahl')}) hängt am Seil einer Trommel ${l('⌀' + p.D + ' mm')}. Die Kurbel ist ${l(p.L + ' mm')} lang. Die Hand zieht schräg: α = ${p.al}° zwischen Kraft und Kurbel. a) Masse der Kugel, b) Lastmoment an der Trommel, c) Handkraft.`,
    asks: (p) => { const m = kg(vK(p.d), 'Stahl'), M = (m * g * p.D) / 2000; return [{ k: 'a) m', unit: 'kg', v: m }, { k: 'b) M', unit: 'Nm', v: M }, { k: 'c) F_Hand', unit: 'N', v: M / ((p.L / 1000) * Math.sin(rad(p.al))) }]; },
    fehler: (p) => { const m = kg(vK(p.d), 'Stahl'), M = (m * g * p.D) / 2000; return [{ ask: 1, v: m * g * (p.D / 1000), msg: 'Hebelarm an der Trommel ist der Radius D : 2.' }, { ask: 2, v: M / (p.L / 1000), msg: 'Die Kraft zieht schräg. Wirksamer Hebelarm r\' = L · sin α.' }]; },
    tipps: () => ['Kugel: V = π · d³ : 6.', 'Lastmoment M = F_G · D : 2.', 'Schräge Handkraft: M = F · L · sin α, also F = M : (L · sin α).'],
    loesung: (p) => { const V = vK(p.d), m = kg(V, 'Stahl'), M = (m * g * p.D) / 2000; return [
      masseSchritt(`π · (${fmt(p.d / 100)} dm)³ : 6`, V, 'Stahl'),
      `${eq(mo('M') + ' = F_G · D : 2 = ' + fmt(m * g) + ' N · ' + fmt(p.D / 2000, 3) + ' m = ' + mo(fmt(M) + ' Nm'))}`,
      `${eq(f('F') + ' = M : (L · sin α) = ' + fmt(M) + ' : (' + fmt(p.L / 1000) + ' · sin ' + p.al + '°) = ' + f(fmt(M / ((p.L / 1000) * Math.sin(rad(p.al)))) + ' N'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('kugel', 'Stahl', { d: `⌀${p.d}` }, 'Kugel'), () => K.trommelHub({ d: `⌀${p.D}`, mat: 'Stahl', kurbel: `L = ${p.L} mm` }), 'Die Last dreht die Trommel, die Hand an der Kurbel hält dagegen.', T_loes(p), 'Moment an der Trommel = Moment an der Kurbel. Schräge Kraft: nur F · sin α dreht.'),
  })),
];

// ======================= An der Wand =======================
const wand: Task[] = [
  T(task({
    id: 'kn-wand1', karte: 'strebe', stufe: 3, familie: 'kette', title: 'Messingblock auf der Wandkonsole',
    gen: () => { const [a, b, c] = pick([[200, 150, 100], [250, 200, 80], [300, 100, 100]]); return { a, b2: b, c, b: pick([300, 400, 500]), h: pick([200, 250, 300]) }; },
    draw: (p) => K.umbenennen(konsole({ F: 1, b: p.b, h: p.h }), /^F = /, 'F_G = ?'),
    text: (p) => `Auf einer Wandkonsole liegt ein Messingblock ${l(p.a + ' × ' + p.b2 + ' × ' + p.c + ' mm')} (${rho('Messing')}). Sein Schwerpunkt ist ${l(p.b + ' mm')} von der Wand entfernt. Die Schrauben oben und die Abstützung unten sind ${l(p.h + ' mm')} auseinander. a) Masse, b) Gewichtskraft, c) Zugkraft in den oberen Schrauben.`,
    asks: (p) => { const m = kg(vQ(p.a, p.b2, p.c), 'Messing'); return [{ k: 'a) m', unit: 'kg', v: m }, { k: 'b) F_G', unit: 'N', v: m * g }, { k: 'c) F_Z', unit: 'N', v: (m * g * p.b) / p.h }]; },
    fehler: (p) => { const FG = kg(vQ(p.a, p.b2, p.c), 'Messing') * g; return [{ ask: 2, v: (FG * p.h) / p.b, msg: 'Hebelarme vertauscht. Drehpunkt unten: F_Z · h = F_G · b.' }].filter(() => p.b !== p.h); },
    tipps: () => ['m = V · ρ, F_G = m · g.', 'Drehpunkt an der unteren Abstützung. Dann fällt die Druckkraft weg.', 'F_Z · h = F_G · b, also F_Z = F_G · b : h.'],
    loesung: (p) => { const V = vQ(p.a, p.b2, p.c), m = kg(V, 'Messing'), FG = m * g; return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b2 / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Messing'), gSchritt(m),
      `Drehpunkt unten: ${eq(f('F_Z') + ' · ' + l('h') + ' = ' + f('F_G') + ' · ' + l('b'))}, ${eq(f('F_Z') + ' = ' + fmt(FG) + ' · ' + p.b + ' : ' + p.h + ' = ' + f(fmt((FG * p.b) / p.h) + ' N'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('quader', 'Messing', { a: `${p.a}`, b: `${p.b2}`, c: `${p.c}` }, 'Messingblock'), () => K.umbenennen(konsole({ F: 1, b: p.b, h: p.h }), /^F = /, 'F_G'), 'Die Last will die Konsole von der Wand wegkippen. Oben zieht es, unten drückt es.', T_loes(p), 'Drehpunkt an die untere Auflage. F_Z = F_G · b : h.'),
  })),
  T(task({
    id: 'kn-wand2', karte: 'kippen', stufe: 3, familie: 'kette', title: 'Kippt der Betonsockel?',
    gen: () => ({ b: pick([400, 500, 600]), t: pick([400, 500]), h: pick([800, 1000, 1200]), F: pick([300, 500, 800]), vorne: Math.random() < 0.5 }),
    draw: (p) => K.blockBoden({ mat: 'Beton', F: `F = ${p.F} N`, Fhoch: true, b: `${p.b}`, h: `${p.h}` }),
    text: (p) => `Ein Betonsockel ${l(p.b + ' × ' + p.t + ' × ' + p.h + ' mm')} (Breite × Tiefe × Höhe, ${rho('Beton')}) steht frei. Oben an der Kante zieht ein Seil waagrecht mit ${f('F = ' + p.F + ' N')}. a) Masse, b) Kippkraft (ab dieser Kraft kippt er), c) Kippt er?`,
    asks: (p) => { const FG = kg(vQ(p.b, p.t, p.h), 'Beton') * g, Fk = (FG * p.b) / 2 / p.h; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F_kipp', unit: 'N', v: Fk },
      Fk > p.F ? ja('c) Kippt er?', 'nein', 'ja', `F = ${p.F} N ist kleiner als die Kippkraft ${fmt(Fk)} N.`, p.vorne) : ja('c) Kippt er?', 'ja', 'nein', `F = ${p.F} N ist grösser als die Kippkraft ${fmt(Fk)} N.`, p.vorne)]; },
    fehler: (p) => { const FG = kg(vQ(p.b, p.t, p.h), 'Beton') * g; return [{ ask: 1, v: (FG * p.b) / p.h, msg: 'Der Schwerpunkt liegt in der Mitte: Hebelarm b : 2.' }]; },
    tipps: () => ['m = V · ρ, F_G = m · g.', 'Drehpunkt an der Kippkante. Standmoment F_G · b : 2, Kippmoment F · h.', 'F_kipp = F_G · (b : 2) : h.'],
    loesung: (p) => { const V = vQ(p.b, p.t, p.h), m = kg(V, 'Beton'), FG = m * g, Fk = (FG * p.b) / 2 / p.h; return [masseSchritt(`${fmt(p.b / 100)} · ${fmt(p.t / 100)} · ${fmt(p.h / 100)} dm³`, V, 'Beton'), gSchritt(m),
      `Kippkante: ${eq(f('F_kipp') + ' · h = F_G · b : 2')}, ${eq(f('F_kipp') + ' = ' + fmt(FG) + ' · ' + p.b / 2 + ' : ' + p.h + ' = ' + f(fmt(Fk) + ' N'))}`, `c) ${Fk > p.F ? 'Nein, er bleibt stehen.' : 'Ja, er kippt.'}`]; },
    erklaerung: (p) => ke(() => K.koerper('quader', 'Beton', { a: `${p.b}`, b: `${p.t}`, c: `${p.h}` }, 'Sockel'), () => K.blockBoden({ mat: 'Beton', F: 'F', Fhoch: true, b: `${p.b}`, h: `${p.h}` }), 'Das Seil will den Sockel um die rechte untere Kante kippen.', T_loes(p), 'Kippen: Drehpunkt an der Kippkante. Kippmoment = Standmoment.'),
  })),
];

// ======================= Lagerkräfte =======================
const lager: Task[] = [
  T(task({
    id: 'kn-lag1', karte: 'zwei', stufe: 3, familie: 'kette', title: 'Flachstahl mit Eigengewicht und Last',
    gen: () => ({ l: pick([2, 2.5, 3]), b: pick([100, 120, 160]), s: pick([15, 20, 25]), F1: pick([800, 1200, 1500]), a: pick([0.5, 0.8, 1]) }),
    draw: (p) => traeger({ l: p.l, loads: [{ x: p.a, F: p.F1, lab: `F_1 = ${p.F1} N`, box: true, anc: true }, { x: p.l / 2, F: p.F1 / 2, lab: 'F_G = ?' }] }, { segs: [`${fmt(p.a)} m`, ...(p.a < p.l / 2 ? [`${fmt(p.l / 2 - p.a)} m`] : []), `${fmt(p.l / 2)} m`] }),
    text: (p) => `Ein Flachstahl ${l(fmt(p.l * 1000) + ' × ' + p.b + ' × ' + p.s + ' mm')} (${rho('Stahl')}) liegt in A und B auf. Eine Last ${f('F_1 = ' + p.F1 + ' N')} wirkt ${l(fmt(p.a) + ' m')} rechts von A. Das Eigengewicht wirkt in der Mitte. a) Masse des Flachstahls, b) F_A, c) F_B.`,
    asks: (p) => { const FG = kg(vQ(p.l * 1000, p.b, p.s), 'Stahl') * g, FA = (p.F1 * (p.l - p.a) + (FG * p.l) / 2) / p.l; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F_A', unit: 'N', v: FA }, { k: 'c) F_B', unit: 'N', v: p.F1 + FG - FA }]; },
    fehler: (p) => { const FG = kg(vQ(p.l * 1000, p.b, p.s), 'Stahl') * g; return [{ ask: 1, v: (p.F1 * (p.l - p.a)) / p.l, msg: 'Das Eigengewicht fehlt. Es wirkt in der Mitte: F_G · l : 2.' }, { ask: 2, v: p.F1 + FG, msg: 'Das ist die Summe der Lasten. F_B = F_1 + F_G − F_A.' }]; },
    tipps: () => ['m = V · ρ, F_G = m · g, F_G greift in der Mitte an.', 'Drehpunkt in B: F_A · l = F_1 · (l − a) + F_G · l : 2.', '↑F = ↓F: F_B = F_1 + F_G − F_A.'],
    loesung: (p) => { const V = vQ(p.l * 1000, p.b, p.s), m = kg(V, 'Stahl'), FG = m * g, FA = (p.F1 * (p.l - p.a) + (FG * p.l) / 2) / p.l; return [masseSchritt(`${fmt(p.l * 10)} · ${fmt(p.b / 100)} · ${fmt(p.s / 100)} dm³`, V, 'Stahl'), gSchritt(m),
      `ΣM↻ = ΣM↺ um B: ${eq(f('F_A') + ' = (' + p.F1 + ' · ' + fmt(p.l - p.a) + ' + ' + fmt(FG) + ' · ' + fmt(p.l / 2) + ') : ' + fmt(p.l) + ' = ' + f(fmt(FA) + ' N'))}`,
      `↑F = ↓F: ${eq(f('F_B') + ' = ' + p.F1 + ' + ' + fmt(FG) + ' − ' + fmt(FA) + ' = ' + f(fmt(p.F1 + FG - FA) + ' N'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('platte', 'Stahl', { a: `${fmt(p.l * 1000)}`, b: `${p.b}`, c: `${p.s}` }, 'Flachstahl'), () => traeger({ l: p.l, loads: [{ x: p.a, F: p.F1, lab: 'F_1', box: true, anc: true }, { x: p.l / 2, F: p.F1 / 2, lab: 'F_G' }] }), 'Träger auf zwei Lagern mit Last und Eigengewicht.', T_loes(p), 'Eigengewicht = eigene Kraft in der Mitte. Dann wie immer: ΣM um ein Lager, dann ↑F = ↓F.'),
  })),
  T(task({
    id: 'kn-lag2', karte: 'kragarm', stufe: 3, familie: 'kette', title: 'Graugussscheibe auf dem Kragarm',
    gen: () => ({ D: pick([300, 400, 500]), b: pick([40, 60, 80]), l: pick([300, 400, 500]), c: pick([100, 150, 200]), vorne: Math.random() < 0.5 }),
    draw: (p) => K.kragwelle({ l: `${p.l}`, c: `${p.c}`, F: 'F_G = ?' }),
    text: (p) => `Eine Welle liegt in A und B. Rechts über B hinaus sitzt eine Schwungscheibe aus Grauguss ${l('⌀' + p.D + ' × ' + p.b + ' mm')} (${rho('Grauguss')}). Abstand A–B ${l(p.l + ' mm')}, B bis Scheibe ${l(p.c + ' mm')}. Eigengewicht der Welle vernachlässigen. a) Masse der Scheibe, b) F_B, c) Betrag von F_A, d) Richtung von F_A.`,
    asks: (p) => { const FG = kg(vZ(p.D, p.b), 'Grauguss') * g; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F_B', unit: 'N', v: (FG * (p.l + p.c)) / p.l }, { k: 'c) F_A (Betrag)', unit: 'N', v: (FG * p.c) / p.l },
      ja('d) F_A zeigt …', 'nach unten', 'nach oben', 'Die Scheibe hebelt die Welle um B. Links will sie abheben, das Lager A muss nach unten halten.', p.vorne)]; },
    fehler: (p) => { const FG = kg(vZ(p.D, p.b), 'Grauguss') * g; return [{ ask: 1, v: (FG * p.c) / p.l, msg: 'Drehpunkt A: Hebelarm der Scheibe ist l + c.' }]; },
    tipps: () => ['Scheibe: V = π · D² : 4 · b.', 'Drehpunkt A: F_B · l = F_G · (l + c).', 'Drehpunkt B: F_A · l = F_G · c. F_A zeigt nach unten.'],
    loesung: (p) => { const V = vZ(p.D, p.b), m = kg(V, 'Grauguss'), FG = m * g; return [masseSchritt(`π · ${fmt(p.D / 100)}² : 4 · ${fmt(p.b / 100)} dm³`, V, 'Grauguss'), gSchritt(m),
      `Drehpunkt A: ${eq(f('F_B') + ' = ' + fmt(FG) + ' · ' + (p.l + p.c) + ' : ' + p.l + ' = ' + f(fmt((FG * (p.l + p.c)) / p.l) + ' N'))} nach oben.`,
      `Drehpunkt B: ${eq(f('F_A') + ' = ' + fmt(FG) + ' · ' + p.c + ' : ' + p.l + ' = ' + f(fmt((FG * p.c) / p.l) + ' N'))} nach unten. Kontrolle: F_B − F_A = F_G.`]; },
    erklaerung: (p) => ke(() => K.koerper('zylinder', 'Grauguss', { d: `⌀${p.D}`, L: `${p.b}` }, 'Schwungscheibe'), () => K.kragwelle({ l: `${p.l}`, c: `${p.c}`, F: 'F_G', FA: 'F_A', FB: 'F_B' }), 'Die Last sitzt ausserhalb der Lager. Die Welle wippt über B.', T_loes(p), 'Kragarm: Das äussere Lager trägt mehr als die Last, das andere zieht nach unten.'),
  })),
];

// ======================= Ketten =======================
const kette: Task[] = [
  T(task({
    id: 'kn-ket1', karte: 'last', stufe: 3, familie: 'kette', title: 'Betonplatte mit dem Flaschenzug heben',
    gen: () => { const [a, b, c] = pick([[1000, 500, 80], [1200, 600, 60], [800, 800, 100]]); return { a, b, c, n: pick([2, 4, 6]), eta: pick([0.8, 0.85, 0.9]), h: pick([2, 3, 4]) }; },
    draw: (p) => K.flaschenzug({ n: p.n, mat: 'Beton', F: 'F = ?', h: `h = ${p.h} m` }),
    text: (p) => `Eine Betonplatte ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Beton')}) wird mit einem Flaschenzug (${p.n} tragende Seile, η = ${fmt(p.eta)}) um ${l(p.h + ' m')} gehoben. a) Masse, b) Zugkraft am Seil, c) aufgewendete Arbeit.`,
    asks: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Beton') * g; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F', unit: 'N', v: FG / (p.n * p.eta) }, { k: 'c) W_1', unit: 'J', v: (FG * p.h) / p.eta }]; },
    fehler: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Beton') * g; return [{ ask: 1, v: (FG * p.eta) / p.n, msg: 'Mit Verlusten braucht es mehr Kraft: durch η teilen, nicht mal η.' }, { ask: 2, v: FG * p.h, msg: 'Das ist die Nutzarbeit. Aufgewendet wird mehr: W_1 = W_2 : η.' }]; },
    tipps: () => ['m = V · ρ, F_G = m · g.', 'Flaschenzug mit Verlusten: F = F_G : (n · η).', 'Arbeit: W_2 = F_G · h, W_1 = W_2 : η.'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Beton'), FG = m * g; return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Beton'), gSchritt(m),
      `${eq(f('F') + ' = ' + fmt(FG) + ' : (' + p.n + ' · ' + fmt(p.eta) + ') = ' + f(fmt(FG / (p.n * p.eta)) + ' N'))}`, `${eq(ve('W_1') + ' = ' + fmt(FG) + ' · ' + p.h + ' : ' + fmt(p.eta) + ' = ' + ve(fmt((FG * p.h) / p.eta) + ' J'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('platte', 'Beton', { a: `${p.a}`, b: `${p.b}`, c: `${p.c}` }, 'Betonplatte'), () => K.flaschenzug({ n: p.n, mat: 'Beton', F: 'F', h: `h = ${p.h} m` }), `${p.n} Seile tragen die Platte.`, T_loes(p), 'Kette: Masse → F_G → Zugkraft → Arbeit. Verluste: immer durch η teilen.'),
  })),
  T(task({
    id: 'kn-ket2', karte: 'welle', stufe: 3, familie: 'kette', title: 'Kupfercoil mit der Seiltrommel heben',
    gen: () => ({ D: pick([400, 500, 600]), di: pick([200, 300]), L: pick([300, 400]), d: pick([250, 300, 400]), v: pick([6, 9, 12]) }),
    draw: (p) => K.trommelHub({ d: `⌀${p.d}`, mat: 'Kupfer', v: `v = ${p.v} m/min`, motor: 'Motor' }),
    text: (p) => `Ein Kupfercoil (Hohlzylinder ${l('⌀' + p.D + ' / ⌀' + p.di + ' × ' + p.L + ' mm')}, ${rho('Kupfer')}) wird mit ${ve('v = ' + p.v + ' m/min')} gehoben. Die Seiltrommel hat ${l('⌀' + p.d + ' mm')}. a) Masse, b) Drehmoment an der Trommel, c) Drehzahl der Trommel, d) Hubleistung.`,
    asks: (p) => { const FG = kg(vR(p.D, p.di, p.L), 'Kupfer') * g; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) M', unit: 'Nm', v: (FG * p.d) / 2000 }, { k: 'c) n', unit: '1/min', v: p.v / (Math.PI * p.d / 1000) }, { k: 'd) P', unit: 'W', v: (FG * p.v) / 60 }]; },
    fehler: (p) => { const FG = kg(vR(p.D, p.di, p.L), 'Kupfer') * g; return [{ ask: 3, v: FG * p.v, msg: 'v in m/s einsetzen: m/min durch 60.' }, { ask: 0, v: kg(vZ(p.D, p.L), 'Kupfer'), msg: 'Das Coil ist hohl. V = π · (D² − d_i²) : 4 · L.' }]; },
    tipps: () => ['Hohlzylinder: V = π · (D² − d_i²) : 4 · L.', 'M = F_G · d : 2. n = v : (π · d).', 'P = F_G · v, mit v in m/s.'],
    loesung: (p) => { const V = vR(p.D, p.di, p.L), m = kg(V, 'Kupfer'), FG = m * g; return [masseSchritt(`π · (${fmt(p.D / 100)}² − ${fmt(p.di / 100)}²) : 4 · ${fmt(p.L / 100)} dm³`, V, 'Kupfer'), gSchritt(m),
      `${eq(mo('M') + ' = ' + fmt(FG) + ' · ' + fmt(p.d / 2000, 3) + ' = ' + mo(fmt((FG * p.d) / 2000) + ' Nm'))}, ${eq('n = ' + p.v + ' : (π · ' + fmt(p.d / 1000) + ') = ' + fmt(p.v / (Math.PI * p.d / 1000)) + ' /min')}`,
      `${eq('P = ' + fmt(FG) + ' N · ' + fmt(p.v / 60, 3) + ' m/s = ' + ve(fmt((FG * p.v) / 60) + ' W'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('rohr', 'Kupfer', { d: `⌀${p.D}`, di: `⌀${p.di}`, L: `${p.L}` }, 'Kupfercoil'), () => K.trommelHub({ d: `⌀${p.d}`, mat: 'Kupfer', v: `v = ${p.v} m/min`, motor: 'Motor' }), 'Die Trommel wickelt das Seil auf.', T_loes(p), 'Hohlkörper: Aussen minus Innen. P = F · v mit v in m/s.'),
  })),
];

// ======================= Umfangskraft =======================
const umfang: Task[] = [
  T(task({
    id: 'kn-umf1', karte: 'getriebe', stufe: 3, familie: 'kette', title: 'Winde mit Getriebe hebt einen Graugussblock',
    gen: () => { const [a, b, c] = pick([[400, 300, 200], [500, 400, 200], [300, 300, 300]]); return { a, b, c, d: pick([200, 250, 300]), i: pick([10, 16, 20, 25]), eta: pick([0.8, 0.85, 0.9]) }; },
    draw: (p) => K.trommelHub({ d: `⌀${p.d}`, mat: 'Grauguss', motor: `Getriebe i = ${p.i}` }),
    text: (p) => `Eine Winde hebt einen Graugussblock ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Grauguss')}). Trommel ${l('⌀' + p.d + ' mm')}, Getriebe i = ${p.i}, η = ${fmt(p.eta)}. a) Masse, b) Drehmoment an der Trommel, c) nötiges Motordrehmoment.`,
    asks: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Grauguss') * g, M = (FG * p.d) / 2000; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) M_Tr', unit: 'Nm', v: M }, { k: 'c) M_Mot', unit: 'Nm', v: M / (p.i * p.eta) }]; },
    fehler: (p) => { const M = (kg(vQ(p.a, p.b, p.c), 'Grauguss') * g * p.d) / 2000; return [{ ask: 2, v: (M * p.eta) / p.i, msg: 'Mit Verlusten braucht der Motor mehr: durch η teilen.' }, { ask: 2, v: M * p.i, msg: 'Ins Langsame wird das Moment grösser. Der Motor braucht weniger: M_Tr : i.' }]; },
    tipps: () => ['m = V · ρ, F_G = m · g.', 'Trommel: M = F_G · d : 2.', 'Motor: M_Mot = M_Tr : (i · η).'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Grauguss'), FG = m * g, M = (FG * p.d) / 2000; return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Grauguss'), gSchritt(m),
      `${eq(mo('M_Tr') + ' = ' + fmt(FG) + ' · ' + fmt(p.d / 2000, 3) + ' = ' + mo(fmt(M) + ' Nm'))}`, `${eq(mo('M_Mot') + ' = ' + fmt(M) + ' : (' + p.i + ' · ' + fmt(p.eta) + ') = ' + mo(fmt(M / (p.i * p.eta)) + ' Nm'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('quader', 'Grauguss', { a: `${p.a}`, b: `${p.b}`, c: `${p.c}` }, 'Block'), () => K.trommelHub({ d: `⌀${p.d}`, mat: 'Grauguss', motor: `Getriebe i = ${p.i}` }), 'Motor → Getriebe → Trommel → Seil → Last.', T_loes(p), 'Von der Last zum Motor: F_G → M_Tr → M_Mot = M_Tr : (i · η).'),
  })),
  T(task({
    id: 'kn-umf2', karte: 'umfang', stufe: 3, familie: 'kette', title: 'Stirnrad: Masse und Umfangskraft',
    gen: () => ({ mod: pick([2, 3, 4]), z: pick([40, 50, 60]), b: pick([20, 30, 40]), M: pick([80, 120, 200]) }),
    draw: (p) => K.koerper('zylinder', 'Stahl', { d: 'd = m · z', L: `b = ${p.b}` }, `Stirnrad m = ${p.mod}, z = ${p.z}`),
    text: (p) => `Ein Stirnrad aus Stahl (${rho('Stahl')}) hat Modul m = ${p.mod} mm, z = ${p.z} Zähne und ${l('b = ' + p.b + ' mm')} Breite. Rechnen Sie es als Vollscheibe mit dem Teilkreisdurchmesser. Es überträgt ${mo('M = ' + p.M + ' Nm')}. a) Teilkreisdurchmesser, b) Masse, c) Umfangskraft.`,
    asks: (p) => { const d = p.mod * p.z; return [{ k: 'a) d', unit: 'mm', v: d }, { k: 'b) m', unit: 'kg', v: kg(vZ(d, p.b), 'Stahl') }, { k: 'c) F_u', unit: 'N', v: (2 * p.M) / (d / 1000) }]; },
    fehler: (p) => { const d = p.mod * p.z; return [{ ask: 2, v: p.M / (d / 1000), msg: 'Hebelarm ist der Radius d : 2: F_u = 2 · M : d.' }]; },
    tipps: () => ['d = m · z.', 'V = π · d² : 4 · b, m = V · ρ.', 'F_u = M : (d : 2) = 2 · M : d, d in m.'],
    loesung: (p) => { const d = p.mod * p.z, V = vZ(d, p.b); return [`${eq(l('d') + ' = ' + p.mod + ' · ' + p.z + ' = ' + l(d + ' mm'))}`, masseSchritt(`π · ${fmt(d / 100)}² : 4 · ${fmt(p.b / 100)} dm³`, V, 'Stahl'),
      `${eq(f('F_u') + ' = 2 · ' + p.M + ' Nm : ' + fmt(d / 1000) + ' m = ' + f(fmt((2 * p.M) / (d / 1000)) + ' N'))}`]; },
  })),
];

// ======================= Reibung =======================
const reibung: Task[] = [
  T(task({
    id: 'kn-rei1', karte: 'gleiten', stufe: 3, familie: 'kette', title: 'Stahlblock auf der Führung verschieben',
    gen: () => { const [a, b, c] = pick([[300, 200, 100], [400, 250, 150], [500, 300, 100]]); return { a, b, c, mu: pick([0.1, 0.15, 0.2]), s: pick([2, 3, 5]) }; },
    draw: (p) => K.blockBoden({ mat: 'Stahl', F: 'F = ?', mu: `μ = ${fmt(p.mu)}` }),
    text: (p) => `Ein Stahlblock ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Stahl')}) wird auf einer waagrechten Führung (μ = ${fmt(p.mu)}) gleichmässig um ${l(p.s + ' m')} verschoben. a) Masse, b) Reibungskraft, c) Reibungsarbeit.`,
    asks: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Stahl') * g; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F_R', unit: 'N', v: p.mu * FG }, { k: 'c) W', unit: 'J', v: p.mu * FG * p.s }]; },
    fehler: (p) => { const m = kg(vQ(p.a, p.b, p.c), 'Stahl'); return [{ ask: 1, v: p.mu * m, msg: 'F_N ist eine Kraft: m · g, nicht nur m.' }]; },
    tipps: () => ['m = V · ρ, F_N = F_G = m · g (waagrecht).', 'F_R = μ · F_N.', 'W = F_R · s.'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Stahl'), FG = m * g; return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Stahl'), gSchritt(m),
      `${eq(f('F_R') + ' = ' + fmt(p.mu) + ' · ' + fmt(FG) + ' = ' + f(fmt(p.mu * FG) + ' N'))}, ${eq(ve('W') + ' = ' + fmt(p.mu * FG) + ' · ' + p.s + ' = ' + ve(fmt(p.mu * FG * p.s) + ' J'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('quader', 'Stahl', { a: `${p.a}`, b: `${p.b}`, c: `${p.c}` }, 'Block'), () => K.blockBoden({ mat: 'Stahl', F: 'F', mu: `μ = ${fmt(p.mu)}` }), 'Waagrecht: F_N = F_G.', T_loes(p), 'F_R = μ · F_N. Gleichmässig schieben: F = F_R.'),
  })),
  T(task({
    id: 'kn-rei2', karte: 'schraege', stufe: 3, familie: 'kette', title: 'Messingblock auf der Rampe hochschieben',
    gen: () => { const [a, b, c] = pick([[200, 150, 100], [250, 200, 100], [300, 200, 80]]); return { a, b, c, al: pick([10, 15, 20, 25]), mu: pick([0.2, 0.3, 0.4]), vorne: Math.random() < 0.5 }; },
    draw: (p) => K.rampe({ al: p.al, mat: 'Messing', F: 'F = ?', info: `μ = ${fmt(p.mu)}` }),
    text: (p) => `Ein Messingblock ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Messing')}) liegt auf einer Rampe mit ${p.al}°. Reibungszahl μ = ${fmt(p.mu)} (für Haften und Gleiten gleich angenommen). a) Masse, b) Rutscht er von selbst hinunter? c) Kraft parallel zur Rampe, um ihn gleichmässig hochzuschieben.`,
    asks: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Messing') * g, rutscht = Math.tan(rad(p.al)) > p.mu; return [{ k: 'a) m', unit: 'kg', v: FG / g },
      rutscht ? ja('b) Rutscht er?', 'ja', 'nein', `tan ${p.al}° = ${fmt(Math.tan(rad(p.al)), 3)} ist grösser als μ = ${fmt(p.mu)}.`, p.vorne) : ja('b) Rutscht er?', 'nein', 'ja', `tan ${p.al}° = ${fmt(Math.tan(rad(p.al)), 3)} ist kleiner als μ = ${fmt(p.mu)}. Die Reibung hält ihn.`, p.vorne),
      { k: 'c) F', unit: 'N', v: FG * (Math.sin(rad(p.al)) + p.mu * Math.cos(rad(p.al))) }]; },
    fehler: (p) => { const FG = kg(vQ(p.a, p.b, p.c), 'Messing') * g; return [{ ask: 2, v: FG * Math.sin(rad(p.al)), msg: 'Die Reibung fehlt. Hoch: F = F_H + F_R.' }, { ask: 2, v: FG * (Math.sin(rad(p.al)) + p.mu), msg: 'F_R = μ · F_N mit F_N = F_G · cos α, nicht μ · F_G.' }].filter((e) => Math.abs(e.v / (FG * (Math.sin(rad(p.al)) + p.mu * Math.cos(rad(p.al)))) - 1) > 0.03); },
    tipps: () => ['F_H = F_G · sin α, F_N = F_G · cos α.', 'Er rutscht, wenn F_H > μ · F_N, also tan α > μ.', 'Hochschieben: F = F_G · (sin α + μ · cos α).'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Messing'), FG = m * g, FH = FG * Math.sin(rad(p.al)), FR = p.mu * FG * Math.cos(rad(p.al)); return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Messing'), gSchritt(m),
      `${eq('F_H = ' + fmt(FH) + ' N')}, ${eq('F_R = μ · F_G · cos α = ' + fmt(FR) + ' N')}. b) ${FH > FR ? 'F_H > F_R: Er rutscht.' : 'F_H < F_R: Er bleibt liegen.'}`, `c) ${eq(f('F') + ' = F_H + F_R = ' + f(fmt(FH + FR) + ' N'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('quader', 'Messing', { a: `${p.a}`, b: `${p.b}`, c: `${p.c}` }, 'Block'), () => K.rampe({ al: p.al, mat: 'Messing', F: 'F', info: `μ = ${fmt(p.mu)}` }), 'Rampe mit Reibung.', T_loes(p), 'Hoch: F = F_H + F_R. Rutschen von selbst: tan α > μ.'),
  })),
];

// ======================= Arbeit, Energie =======================
const arbeit: Task[] = [
  T(task({
    id: 'kn-arb1', karte: 'energie', stufe: 3, familie: 'kette', title: 'Fallhammer aus Stahl',
    gen: () => ({ d: pick([150, 200, 250]), L: pick([300, 400, 500]), h: pick([1, 1.5, 2]) }),
    draw: (p) => fall({ h: `h = ${fmt(p.h)} m`, m: 'm = ?', v: 'v = ?' }),
    text: (p) => `Der Bär eines Fallhammers ist ein Stahlzylinder ${l('⌀' + p.d + ' × ' + p.L + ' mm')} (${rho('Stahl')}). Er fällt aus ${l(fmt(p.h) + ' m')} Höhe. a) Masse, b) potenzielle Energie oben, c) Aufprallgeschwindigkeit (ohne Reibung).`,
    asks: (p) => { const m = kg(vZ(p.d, p.L), 'Stahl'); return [{ k: 'a) m', unit: 'kg', v: m }, { k: 'b) W_p', unit: 'J', v: m * g * p.h }, { k: 'c) v', unit: 'm/s', v: Math.sqrt(2 * g * p.h) }]; },
    fehler: (p) => [{ ask: 2, v: Math.sqrt(g * p.h), msg: 'W_p = W_k: m · g · h = m · v² : 2, also v = √(2 · g · h).' }],
    tipps: () => ['V = π · d² : 4 · L, m = V · ρ.', 'W_p = m · g · h.', 'Ohne Verluste: W_p = W_k, v = √(2 · g · h). Die Masse kürzt sich weg!'],
    loesung: (p) => { const V = vZ(p.d, p.L), m = kg(V, 'Stahl'); return [masseSchritt(`π · ${fmt(p.d / 100)}² : 4 · ${fmt(p.L / 100)} dm³`, V, 'Stahl'),
      `${eq(ve('W_p') + ' = ' + fmt(m) + ' · 9,81 · ' + fmt(p.h) + ' = ' + ve(fmt(m * g * p.h) + ' J'))}`, `${eq(ve('v') + ' = √(2 · 9,81 · ' + fmt(p.h) + ') = ' + ve(fmt(Math.sqrt(2 * g * p.h), 2) + ' m/s'))}. Die Masse spielt für v keine Rolle.`]; },
    erklaerung: (p) => ke(() => K.koerper('zylinder', 'Stahl', { d: `⌀${p.d}`, L: `${p.L}` }, 'Hammerbär'), () => fall({ h: `h = ${fmt(p.h)} m`, m: 'm', v: 'v' }), 'Oben hat er Lageenergie, unten Bewegungsenergie.', T_loes(p), 'Energieerhaltung: m · g · h = m · v² : 2. Die Fallgeschwindigkeit hängt nicht von der Masse ab.'),
  })),
  T(task({
    id: 'kn-arb2', karte: 'feder', stufe: 3, familie: 'kette', title: 'Stahlkugel gegen den Federpuffer',
    gen: () => ({ d: pick([100, 150, 200]), v: pick([1, 1.5, 2]), R: pick([20, 50, 100]) }),
    draw: (p) => feder({ s: 30 }, { R: `R = ${p.R} N/mm`, F: 'F', sLab: 's = ?', sw: 's = ?', Fw: 'F_max', W: 'W_p = W_k' }),
    text: (p) => `Eine Stahlkugel ${l('⌀' + p.d + ' mm')} (${rho('Stahl')}) rollt mit ${ve('v = ' + fmt(p.v) + ' m/s')} gegen einen Federpuffer mit ${l('R = ' + p.R + ' N/mm')}. Ohne Verluste. a) Masse, b) Bewegungsenergie, c) grösster Federweg.`,
    asks: (p) => { const m = kg(vK(p.d), 'Stahl'), W = (m * p.v ** 2) / 2; return [{ k: 'a) m', unit: 'kg', v: m }, { k: 'b) W_k', unit: 'J', v: W }, { k: 'c) s', unit: 'mm', v: Math.sqrt((2 * W) / (p.R * 1000)) * 1000 }]; },
    fehler: (p) => { const m = kg(vK(p.d), 'Stahl'), W = (m * p.v ** 2) / 2; return [{ ask: 1, v: m * p.v ** 2, msg: 'W_k = m · v² : 2. Das «: 2» fehlt.' }, { ask: 2, v: Math.sqrt((2 * W) / p.R), msg: 'R in N/m einsetzen (N/mm · 1000), sonst stimmen die Einheiten nicht.' }]; },
    tipps: () => ['Kugel: V = π · d³ : 6.', 'W_k = m · v² : 2.', 'W_k = Federarbeit = R · s² : 2, also s = √(2 · W : R), R in N/m.'],
    loesung: (p) => { const V = vK(p.d), m = kg(V, 'Stahl'), W = (m * p.v ** 2) / 2, s = Math.sqrt((2 * W) / (p.R * 1000)); return [masseSchritt(`π · ${fmt(p.d / 100)}³ : 6 dm³`, V, 'Stahl'),
      `${eq(ve('W_k') + ' = ' + fmt(m) + ' · ' + fmt(p.v) + '² : 2 = ' + ve(fmt(W) + ' J'))}`, `${eq(l('s') + ' = √(2 · ' + fmt(W) + ' J : ' + p.R * 1000 + ' N/m) = ' + fmt(s, 4) + ' m = ' + l(fmt(s * 1000) + ' mm'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('kugel', 'Stahl', { d: `⌀${p.d}` }, 'Kugel'), () => feder({ s: 30 }, { R: `R = ${p.R} N/mm`, F: 'F', sLab: 's = ?', sw: 's = ?', Fw: 'F_max', W: 'W_p = W_k' }), 'Die Bewegungsenergie wird ganz in Federarbeit umgewandelt.', T_loes(p), 'W_k = W_Feder: m · v² : 2 = R · s² : 2. Einheiten: R in N/m, s in m.'),
  })),
];

// ======================= Leistung =======================
const leistung: Task[] = [
  T(task({
    id: 'kn-lei1', karte: 'wirkungsgrad', stufe: 3, familie: 'kette', title: 'Pumpe füllt einen Hochtank',
    gen: () => ({ V: pick([2000, 3000, 5000]), h: pick([8, 12, 15]), t: pick([10, 15, 20]), eta: pick([0.6, 0.7, 0.75]) }),
    draw: (p) => K.pumpe({ h: `h = ${p.h} m`, V: `V = ${p.V} Liter`, t: `in ${p.t} min` }),
    text: (p) => `Eine Pumpe fördert ${p.V} Liter Wasser (${rho('Wasser')}) in ${p.t} min auf ${l(p.h + ' m')} Höhe. Ihr Wirkungsgrad ist η = ${fmt(p.eta)}. a) Masse des Wassers, b) abgegebene Leistung, c) zugeführte Leistung.`,
    asks: (p) => { const Pab = (p.V * g * p.h) / (p.t * 60); return [{ k: 'a) m', unit: 'kg', v: p.V }, { k: 'b) P_2', unit: 'W', v: Pab }, { k: 'c) P_1', unit: 'W', v: Pab / p.eta }]; },
    fehler: (p) => { const Pab = (p.V * g * p.h) / (p.t * 60); return [{ ask: 1, v: (p.V * g * p.h) / p.t, msg: 'Zeit in Sekunden: min · 60.' }, { ask: 2, v: Pab * p.eta, msg: 'Zugeführt ist mehr als abgegeben: P_1 = P_2 : η.' }]; },
    tipps: () => ['1 Liter = 1 dm³, Wasser hat 1 kg/dm³.', 'P_2 = W : t = m · g · h : t, t in s.', 'P_1 = P_2 : η.'],
    loesung: (p) => { const Pab = (p.V * g * p.h) / (p.t * 60); return [`${eq('m = ' + p.V + ' dm³ · 1 kg/dm³ = ' + p.V + ' kg')}`, `${eq(ve('W') + ' = ' + p.V + ' · 9,81 · ' + p.h + ' = ' + fmt(p.V * g * p.h) + ' J')}, ${eq(ve('P_2') + ' = W : ' + p.t * 60 + ' s = ' + ve(fmt(Pab) + ' W'))}`, `${eq(ve('P_1') + ' = ' + fmt(Pab) + ' : ' + fmt(p.eta) + ' = ' + ve(fmt(Pab / p.eta) + ' W'))}`]; },
  })),
  T(task({
    id: 'kn-lei2', karte: 'kosten', stufe: 3, familie: 'kette', title: 'Stromkosten fürs Heben von Stahlträgern',
    gen: () => ({ L: pick([4000, 6000]), b: pick([200, 300]), s: pick([20, 30]), n: pick([20, 40, 60]), h: pick([5, 8, 10]), eta: pick([0.6, 0.7]), preis: pick([0.2, 0.25, 0.3]) }),
    draw: (p) => K.trommelHub({ d: '', mat: 'Stahl', motor: `η = ${fmt(p.eta)}`, info: [`${p.n} Stück pro Tag`, `h = ${p.h} m`] }),
    text: (p) => `Ein Hallenkran hebt pro Tag ${p.n} Flachstähle ${l(p.L + ' × ' + p.b + ' × ' + p.s + ' mm')} (${rho('Stahl')}) je ${l(p.h + ' m')} hoch. η = ${fmt(p.eta)}. Strompreis ${fmt(p.preis)} Fr./kWh, 250 Arbeitstage. a) Masse eines Flachstahls, b) zugeführte Energie pro Tag in kWh, c) Kosten pro Jahr.`,
    asks: (p) => { const m = kg(vQ(p.L, p.b, p.s), 'Stahl'), Wtag = (p.n * m * g * p.h) / p.eta / 3.6e6; return [{ k: 'a) m', unit: 'kg', v: m }, { k: 'b) W pro Tag', unit: 'kWh', v: Wtag }, { k: 'c) Kosten pro Jahr', unit: 'Fr.', v: Wtag * 250 * p.preis }]; },
    fehler: (p) => { const m = kg(vQ(p.L, p.b, p.s), 'Stahl'), W = (p.n * m * g * p.h) / p.eta; return [{ ask: 1, v: W / 3600, msg: '1 kWh = 3 600 000 J (1000 W · 3600 s), nicht 3600 J.' }, { ask: 1, v: (W * p.eta * p.eta) / 3.6e6, msg: 'Zugeführt ist mehr als genutzt: durch η teilen.' }]; },
    tipps: () => ['m = V · ρ.', 'W_2 pro Tag = n · m · g · h. W_1 = W_2 : η.', '1 kWh = 3,6 MJ. Kosten = kWh · Preis · Tage.'],
    loesung: (p) => { const V = vQ(p.L, p.b, p.s), m = kg(V, 'Stahl'), Wn = p.n * m * g * p.h, Wz = Wn / p.eta / 3.6e6; return [masseSchritt(`${fmt(p.L / 100)} · ${fmt(p.b / 100)} · ${fmt(p.s / 100)} dm³`, V, 'Stahl'),
      `${eq('W_2 = ' + p.n + ' · ' + fmt(m) + ' · 9,81 · ' + p.h + ' = ' + fmt(Wn) + ' J')}, ${eq(ve('W_1') + ' = W_2 : ' + fmt(p.eta) + ' : 3 600 000 = ' + ve(fmt(Wz, 3) + ' kWh'))}`, `${eq('Kosten = ' + fmt(Wz, 3) + ' · 250 · ' + fmt(p.preis) + ' = ' + fmt(Wz * 250 * p.preis, 2) + ' Fr.')}`]; },
  })),
];

// ======================= Einfache Maschinen =======================
const maschinen: Task[] = [
  T(task({
    id: 'kn-mas1', karte: 'rollen', stufe: 3, familie: 'umgekehrt', title: 'Wie schwer darf das Maschinenbett sein?',
    gen: () => ({ F: pick([300, 400, 500]), n: pick([4, 6]), eta: pick([0.75, 0.8, 0.85]), h: pick([0.5, 1, 1.5]) }),
    draw: (p) => K.flaschenzug({ n: p.n, mat: 'Grauguss', F: `F = ${p.F} N`, h: `h = ${fmt(p.h)} m` }),
    text: (p) => `Ein Monteur zieht am Flaschenzug (${p.n} tragende Seile, η = ${fmt(p.eta)}) mit höchstens ${f('F = ' + p.F + ' N')}. a) Welche Masse kann er höchstens heben? b) Wie gross darf das Volumen eines Graugussteils (${rho('Grauguss')}) sein? c) Wie viel Seil muss er ziehen, um es ${l(fmt(p.h) + ' m')} zu heben?`,
    asks: (p) => { const m = (p.F * p.n * p.eta) / g; return [{ k: 'a) m_max', unit: 'kg', v: m }, { k: 'b) V_max', unit: 'dm³', v: m / RHO.Grauguss }, { k: 'c) Seilweg', unit: 'm', v: p.n * p.h }]; },
    fehler: (p) => [{ ask: 0, v: p.F * p.n * p.eta, msg: 'Das ist die Kraft F_G in N. Masse = F_G : g.' }, { ask: 2, v: p.h / p.n, msg: 'Kraft gespart, Weg verloren: Seilweg = n · h.' }],
    tipps: () => ['F_G = F · n · η.', 'm = F_G : g, V = m : ρ.', 'Goldene Regel: Seilweg = n · h.'],
    loesung: (p) => { const FG = p.F * p.n * p.eta, m = FG / g; return [`${eq(f('F_G') + ' = ' + p.F + ' · ' + p.n + ' · ' + fmt(p.eta) + ' = ' + f(fmt(FG) + ' N'))}, ${eq('m = ' + fmt(FG) + ' : 9,81 = ' + fmt(m) + ' kg')}`, `${eq('V = ' + fmt(m) + ' : 7,25 = ' + fmt(m / RHO.Grauguss, 3) + ' dm³')}`, `${eq(l('s') + ' = ' + p.n + ' · ' + fmt(p.h) + ' = ' + l(fmt(p.n * p.h) + ' m'))}`]; },
  })),
  T(task({
    id: 'kn-mas2', karte: 'ebene', stufe: 3, familie: 'kette', title: 'Betonring über die Rampe rollen',
    gen: () => ({ D: pick([800, 1000]), di: pick([600, 800]), L: pick([500, 1000]), h: pick([0.5, 0.8, 1]), l: pick([3, 4, 5]) }),
    draw: (p) => K.rampe({ al: Math.round(deg(Math.asin(p.h / p.l))), mat: 'Beton', F: 'F = ?', info: `h = ${fmt(p.h)} m, l = ${p.l} m` }),
    text: (p) => `Ein Betonring ${l('⌀' + p.D + ' / ⌀' + Math.min(p.di, p.D - 100) + ' × ' + p.L + ' mm')} (${rho('Beton')}) wird über eine Rampe (Länge ${l(p.l + ' m')}, Höhe ${l(fmt(p.h) + ' m')}) hochgeschoben. Reibung vernachlässigen. a) Masse, b) Kraft parallel zur Rampe, c) Arbeit.`,
    asks: (p) => { const di = Math.min(p.di, p.D - 100), FG = kg(vR(p.D, di, p.L), 'Beton') * g; return [{ k: 'a) m', unit: 'kg', v: FG / g }, { k: 'b) F', unit: 'N', v: (FG * p.h) / p.l }, { k: 'c) W', unit: 'J', v: FG * p.h }]; },
    fehler: (p) => { const di = Math.min(p.di, p.D - 100), FG = kg(vR(p.D, di, p.L), 'Beton') * g; return [{ ask: 1, v: (FG * p.l) / p.h, msg: 'Umgekehrt: Die Rampe spart Kraft. F = F_G · h : l.' }, { ask: 2, v: ((FG * p.h) / p.l) * p.h, msg: 'Arbeit = Kraft · Weg entlang der Rampe (l), oder F_G · h.' }]; },
    tipps: () => ['Ring: V = π · (D² − d_i²) : 4 · L.', 'Schiefe Ebene ohne Reibung: F · l = F_G · h.', 'W = F · l = F_G · h (goldene Regel).'],
    loesung: (p) => { const di = Math.min(p.di, p.D - 100), V = vR(p.D, di, p.L), m = kg(V, 'Beton'), FG = m * g; return [masseSchritt(`π · (${fmt(p.D / 100)}² − ${fmt(di / 100)}²) : 4 · ${fmt(p.L / 100)} dm³`, V, 'Beton'), gSchritt(m),
      `${eq(f('F') + ' = ' + fmt(FG) + ' · ' + fmt(p.h) + ' : ' + p.l + ' = ' + f(fmt((FG * p.h) / p.l) + ' N'))}`, `${eq(ve('W') + ' = ' + fmt(FG) + ' · ' + fmt(p.h) + ' = ' + ve(fmt(FG * p.h) + ' J'))}`]; },
  })),
];

// ======================= Beschleunigung =======================
const beschleunigung: Task[] = [
  T(task({
    id: 'kn-bes1', karte: 'kraftgesetz', stufe: 3, familie: 'kette', title: 'Kran beschleunigt eine Stahlplatte nach oben',
    gen: () => { const [a, b, c] = pick([[2000, 1000, 20], [1500, 1000, 30], [2500, 1250, 15]]); return { a, b, c, acc: pick([0.5, 0.8, 1.2]) }; },
    draw: (p) => K.trommelHub({ d: '', mat: 'Stahl', F: 'F_S = ?', info: [`a = ${fmt(p.acc)} m/s² nach oben`] }),
    text: (p) => `Ein Kran hebt eine Stahlplatte ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Stahl')}) mit ${ve('a = ' + fmt(p.acc) + ' m/s²')} nach oben an. a) Masse, b) Gewichtskraft, c) Seilkraft beim Anfahren.`,
    asks: (p) => { const m = kg(vQ(p.a, p.b, p.c), 'Stahl'); return [{ k: 'a) m', unit: 'kg', v: m }, { k: 'b) F_G', unit: 'N', v: m * g }, { k: 'c) F_S', unit: 'N', v: m * (g + p.acc) }]; },
    fehler: (p) => { const m = kg(vQ(p.a, p.b, p.c), 'Stahl'); return [{ ask: 2, v: m * p.acc, msg: 'Das Seil muss auch die Gewichtskraft tragen: F_S = m · (g + a).' }, { ask: 2, v: m * (g - p.acc), msg: 'Nach oben beschleunigen braucht mehr Kraft: g + a.' }]; },
    tipps: () => ['m = V · ρ.', 'Das Seil trägt F_G und beschleunigt zusätzlich: F = m · a.', 'F_S = m · g + m · a = m · (g + a).'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Stahl'); return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Stahl'), gSchritt(m), `${eq(f('F_S') + ' = ' + fmt(m) + ' · (9,81 + ' + fmt(p.acc) + ') = ' + f(fmt(m * (g + p.acc)) + ' N'))}`]; },
  })),
  T(task({
    id: 'kn-bes2', karte: 'kombi', stufe: 3, familie: 'kette', title: 'Wagen mit Aluminiumbarren anfahren',
    gen: () => ({ n: pick([10, 20, 30]), a: pick([500, 600]), b: pick([100, 150]), c: pick([50, 80]), mW: pick([200, 300]), v: pick([1, 1.5, 2]), t: pick([2, 3, 4]) }),
    draw: (p) => K.wagenLast({ mat: 'Aluminium', F: 'F = ?', v: `v = ${fmt(p.v)} m/s`, info: `${p.n} Alu-Barren` }),
    text: (p) => `Ein Wagen (${p.mW} kg) ist mit ${p.n} Aluminiumbarren ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Aluminium')}) beladen. Er fährt in ${p.t} s gleichmässig beschleunigt von 0 auf ${ve(fmt(p.v) + ' m/s')}. Reibung vernachlässigen. a) Gesamtmasse, b) Beschleunigung, c) Antriebskraft.`,
    asks: (p) => { const mt = p.mW + p.n * kg(vQ(p.a, p.b, p.c), 'Aluminium'); return [{ k: 'a) m_ges', unit: 'kg', v: mt }, { k: 'b) a', unit: 'm/s²', v: p.v / p.t }, { k: 'c) F', unit: 'N', v: (mt * p.v) / p.t }]; },
    fehler: (p) => { const mL = p.n * kg(vQ(p.a, p.b, p.c), 'Aluminium'); return [{ ask: 0, v: mL, msg: 'Der Wagen selbst wird auch beschleunigt. Seine Masse dazuzählen.' }, { ask: 2, v: (p.mW + mL) * g, msg: 'Das ist die Gewichtskraft. Zum Beschleunigen gilt F = m · a.' }]; },
    tipps: () => ['Ein Barren: m = V · ρ. Dann mal Anzahl plus Wagen.', 'a = v : t.', 'F = m · a.'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m1 = kg(V, 'Aluminium'), mt = p.mW + p.n * m1; return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Aluminium'), `${eq('m_ges = ' + p.mW + ' + ' + p.n + ' · ' + fmt(m1) + ' = ' + fmt(mt) + ' kg')}`,
      `${eq('a = ' + fmt(p.v) + ' : ' + p.t + ' = ' + fmt(p.v / p.t, 3) + ' m/s²')}, ${eq(f('F') + ' = ' + fmt(mt) + ' · ' + fmt(p.v / p.t, 3) + ' = ' + f(fmt((mt * p.v) / p.t) + ' N'))}`]; },
  })),
];

// ======================= Bewegungen =======================
const bewegungen: Task[] = [
  T(task({
    id: 'kn-bew1', karte: 'umfang', stufe: 3, familie: 'kette', title: 'Längsdrehen: Drehzahl, Zeit und Spanmasse',
    gen: () => { const D = pick([60, 80, 100]); return { D, d: D - pick([10, 20]), L: pick([200, 300, 400]), vc: pick([120, 150, 180]), f: pick([0.2, 0.25, 0.3]) }; },
    draw: (p) => K.drehteil({ D: `⌀${p.D}`, d: `⌀${p.d}`, L: `${p.L}`, v: `v_c = ${p.vc} m/min` }),
    text: (p) => `Eine Stahlwelle (${rho('Stahl')}) wird in einem Schnitt von ${l('⌀' + p.D)} auf ${l('⌀' + p.d + ' mm')} abgedreht, Länge ${l(p.L + ' mm')}. Schnittgeschwindigkeit ${ve('v_c = ' + p.vc + ' m/min')}, Vorschub f = ${fmt(p.f)} mm. a) Drehzahl, b) Hauptnutzungszeit, c) Masse der Späne.`,
    asks: (p) => { const n = (p.vc * 1000) / (Math.PI * p.D); return [{ k: 'a) n', unit: '1/min', v: n }, { k: 'b) t', unit: 'min', v: p.L / (p.f * n) }, { k: 'c) m Späne', unit: 'kg', v: kg(vR(p.D, p.d, p.L), 'Stahl') }]; },
    fehler: (p) => [{ ask: 0, v: p.vc / (Math.PI * p.D), msg: 'v_c in m/min, d in mm: mal 1000.' }, { ask: 2, v: kg(vZ(p.D - p.d, p.L), 'Stahl'), msg: 'Span = Ring: π · (D² − d²) : 4 · L, nicht (D − d)².' }],
    tipps: () => ['n = v_c · 1000 : (π · D), mit dem Rohdurchmesser.', 't = L : (f · n).', 'Spanvolumen: Ring π · (D² − d²) : 4 · L.'],
    loesung: (p) => { const n = (p.vc * 1000) / (Math.PI * p.D), V = vR(p.D, p.d, p.L); return [`${eq('n = ' + p.vc + ' · 1000 : (π · ' + p.D + ') = ' + fmt(n) + ' /min')}`, `${eq('t = ' + p.L + ' : (' + fmt(p.f) + ' · ' + fmt(n) + ') = ' + fmt(p.L / (p.f * n), 2) + ' min')}`, masseSchritt(`π · (${fmt(p.D / 100)}² − ${fmt(p.d / 100)}²) : 4 · ${fmt(p.L / 100)} dm³`, V, 'Stahl')]; },
  })),
  T(task({
    id: 'kn-bew2', karte: 'gerade', stufe: 3, familie: 'kette', title: 'Wie viel Kupfer bringt das Förderband?',
    gen: () => ({ v: pick([6, 9, 12]), ab: pick([300, 400, 500]), a: pick([200, 250]), b: pick([100, 120]), c: pick([50, 60]) }),
    draw: (p) => K.band({ v: `v = ${p.v} m/min`, a: `${p.ab}`, mat: 'Kupfer' }),
    text: (p) => `Auf einem Förderband (${ve('v = ' + p.v + ' m/min')}) liegen Kupferbarren ${l(p.a + ' × ' + p.b + ' × ' + p.c + ' mm')} (${rho('Kupfer')}) im Abstand von ${l(p.ab + ' mm')} (Mitte zu Mitte). a) Masse eines Barrens, b) Barren pro Minute, c) Masse pro Stunde.`,
    asks: (p) => { const m = kg(vQ(p.a, p.b, p.c), 'Kupfer'), n = (p.v * 1000) / p.ab; return [{ k: 'a) m', unit: 'kg', v: m }, { k: 'b) Barren pro min', unit: '1/min', v: n }, { k: 'c) Masse pro h', unit: 'kg', v: n * 60 * m }]; },
    fehler: (p) => { const m = kg(vQ(p.a, p.b, p.c), 'Kupfer'), n = (p.v * 1000) / p.ab; return [{ ask: 2, v: n * m, msg: 'Das ist pro Minute. Eine Stunde hat 60 Minuten.' }]; },
    tipps: () => ['m = V · ρ.', 'Pro Minute läuft das Band v Meter. Barren = Weg : Abstand.', 'Masse pro Stunde = Barren pro Minute · 60 · m.'],
    loesung: (p) => { const V = vQ(p.a, p.b, p.c), m = kg(V, 'Kupfer'), n = (p.v * 1000) / p.ab; return [masseSchritt(`${fmt(p.a / 100)} · ${fmt(p.b / 100)} · ${fmt(p.c / 100)} dm³`, V, 'Kupfer'), `${eq('n = ' + p.v * 1000 + ' mm : ' + p.ab + ' mm = ' + fmt(n) + ' Barren pro min')}`, `${eq('m pro h = ' + fmt(n) + ' · 60 · ' + fmt(m) + ' = ' + fmt(n * 60 * m) + ' kg')}`]; },
  })),
];

// ======================= Biegen =======================
const biegen: Task[] = [
  T(task({
    id: 'kn-bie1', karte: 'formel', stufe: 3, familie: 'kette', title: 'Blechwinkel: Zuschnitt, Masse, Stückzahl',
    gen: () => ({ a: pick([40, 50, 60]), b: pick([30, 40, 50]), s: pick([2, 3]), B: pick([50, 80, 100]), Lst: pick([1000, 2000]) }),
    draw: (p) => winkel({ a: p.a, b: p.b, be: 90, s: p.s, r: p.s, ta: `${p.a}`, tb: `${p.b}` }),
    text: (p) => `Ein Winkel aus Stahlblech ${l('s = ' + p.s + ' mm')} (ρ = 7,85 g/cm³) hat die Aussenmasse ${l(p.a + ' mm')} und ${l(p.b + ' mm')}, β = 90°, r = s. Breite ${l(p.B + ' mm')}. Nehmen Sie die Faustregel v ≈ 2 · s. a) gestreckte Länge, b) Masse eines Winkels, c) Wie viele Zuschnitte gibt ein Streifen von ${l(p.Lst + ' mm')}?`,
    asks: (p) => { const L = p.a + p.b - 2 * p.s; return [{ k: 'a) L', unit: 'mm', v: L }, { k: 'b) m', unit: 'g', v: (L * p.B * p.s * 7.85) / 1000 }, { k: 'c) Anzahl', unit: 'Stück', v: Math.floor(p.Lst / L), tol: 0.001 }]; },
    fehler: (p) => { const L = p.a + p.b - 2 * p.s; return [{ ask: 0, v: p.a + p.b, msg: 'Ohne Ausgleichswert wird der Zuschnitt zu lang. L = a + b − v.' }, { ask: 2, v: Math.ceil(p.Lst / L), msg: 'Abrunden: Ein angefangener Zuschnitt ist kein ganzes Teil.' }].filter((e) => e.v !== Math.floor(p.Lst / L) || e.ask === 0); },
    tipps: () => ['L = a + b − v mit v ≈ 2 · s.', 'V = L · Breite · s in mm³, durch 1000 gibt cm³. m = V · ρ.', 'Anzahl = Streifenlänge : L, abrunden.'],
    loesung: (p) => { const L = p.a + p.b - 2 * p.s, V = (L * p.B * p.s) / 1000; return [`${eq(l('L') + ' = ' + p.a + ' + ' + p.b + ' − 2 · ' + p.s + ' = ' + l(L + ' mm'))}`, `${eq('V = ' + L + ' · ' + p.B + ' · ' + p.s + ' : 1000 = ' + fmt(V) + ' cm³')}, ${eq('m = ' + fmt(V) + ' · 7,85 = ' + fmt(V * 7.85) + ' g')}`, `${eq(p.Lst + ' : ' + L + ' = ' + fmt(p.Lst / L, 2))} → ${Math.floor(p.Lst / L)} Stück.`]; },
  })),
  T(task({
    id: 'kn-bie2', karte: 'grund', stufe: 3, familie: 'kette', title: 'U-Profil aus Aluminium: Zuschnitt und Gesamtmasse',
    gen: () => ({ a: pick([30, 40]), b: pick([60, 80, 100]), s: pick([2, 3]), B: pick([500, 1000]), N: pick([50, 100, 200]) }),
    draw: (p) => K.koerper('platte', 'Aluminium', { a: `L = ${p.a} + ${p.b} + ${p.a} − 2 · v`, b: `${p.B}`, c: `s = ${p.s}` }, 'Zuschnitt U-Profil'),
    text: (p) => `Ein U-Profil aus Aluminiumblech ${l('s = ' + p.s + ' mm')} (ρ = 2,7 g/cm³) hat die Aussenmasse ${l(p.a + ' / ' + p.b + ' / ' + p.a + ' mm')} und ist ${l(p.B + ' mm')} lang. Zwei Biegestellen mit v ≈ 2 · s. a) gestreckte Länge, b) Masse eines Profils, c) Masse von ${p.N} Profilen in kg.`,
    asks: (p) => { const L = 2 * p.a + p.b - 2 * 2 * p.s, m = (L * p.B * p.s * 2.7) / 1000; return [{ k: 'a) L', unit: 'mm', v: L }, { k: 'b) m', unit: 'g', v: m }, { k: 'c) m gesamt', unit: 'kg', v: (m * p.N) / 1000 }]; },
    fehler: (p) => [{ ask: 0, v: 2 * p.a + p.b - 2 * p.s, msg: 'Zwei Biegestellen: zweimal v abziehen.' }],
    tipps: () => ['L = Summe der Schenkel − n · v, hier n = 2.', 'V = L · Länge · s : 1000 in cm³, m = V · ρ.', 'Gesamt in kg: g · Anzahl : 1000.'],
    loesung: (p) => { const L = 2 * p.a + p.b - 4 * p.s, V = (L * p.B * p.s) / 1000; return [`${eq(l('L') + ' = ' + p.a + ' + ' + p.b + ' + ' + p.a + ' − 2 · ' + 2 * p.s + ' = ' + l(L + ' mm'))}`, `${eq('V = ' + L + ' · ' + p.B + ' · ' + p.s + ' : 1000 = ' + fmt(V) + ' cm³')}, ${eq('m = ' + fmt(V) + ' · 2,7 = ' + fmt(V * 2.7) + ' g')}`, `${eq(fmt(V * 2.7) + ' g · ' + p.N + ' = ' + fmt((V * 2.7 * p.N) / 1000) + ' kg')}`]; },
  })),
];

// ======================= Knobel =======================
const knobel: Task[] = [
  T(task({
    id: 'kn-kno1', karte: 'mobile', stufe: 3, familie: 'umgekehrt', title: 'Mobile mit Messing- und Aluminiumkugel',
    gen: () => ({ d1: pick([40, 50, 60]), d2: pick([60, 80, 100]), L: pick([400, 500, 600]) }),
    draw: (p) => K.mobile({ L: `${p.L}`, x: 'x = ?', m1: `Messing ⌀${p.d1}`, m2: `Alu ⌀${p.d2}` }),
    text: (p) => `Ein leichter Stab (Gewicht vernachlässigen) trägt links eine Messingkugel ${l('⌀' + p.d1 + ' mm')} (${rho('Messing')}) und rechts eine Aluminiumkugel ${l('⌀' + p.d2 + ' mm')} (${rho('Aluminium')}). Die Kugeln hängen ${l(p.L + ' mm')} auseinander. Wo muss die Schnur sein? a) Masse Messingkugel, b) Masse Alukugel, c) Abstand x von der Messingkugel.`,
    asks: (p) => { const m1 = kg(vK(p.d1), 'Messing'), m2 = kg(vK(p.d2), 'Aluminium'); return [{ k: 'a) m_1', unit: 'kg', v: m1 }, { k: 'b) m_2', unit: 'kg', v: m2 }, { k: 'c) x', unit: 'mm', v: (p.L * m2) / (m1 + m2) }]; },
    fehler: (p) => { const m1 = kg(vK(p.d1), 'Messing'), m2 = kg(vK(p.d2), 'Aluminium'); return [{ ask: 2, v: (p.L * m1) / (m1 + m2), msg: 'Die Schnur liegt näher an der schwereren Kugel. x = L · m_2 : (m_1 + m_2).' }]; },
    tipps: () => ['Kugel: V = π · d³ : 6.', 'Gleichgewicht um die Schnur: m_1 · x = m_2 · (L − x). (g kürzt sich.)', 'x = L · m_2 : (m_1 + m_2).'],
    loesung: (p) => { const m1 = kg(vK(p.d1), 'Messing'), m2 = kg(vK(p.d2), 'Aluminium'); return [masseSchritt(`π · ${fmt(p.d1 / 100)}³ : 6`, vK(p.d1), 'Messing'), masseSchritt(`π · ${fmt(p.d2 / 100)}³ : 6`, vK(p.d2), 'Aluminium'),
      `ΣM↻ = ΣM↺: ${eq('m_1 · x = m_2 · (L − x)')}, ${eq(l('x') + ' = ' + p.L + ' · ' + fmt(m2, 3) + ' : ' + fmt(m1 + m2, 3) + ' = ' + l(fmt((p.L * m2) / (m1 + m2)) + ' mm'))}`]; },
    erklaerung: (p) => ke(() => K.koerper('kugel', 'Messing', { d: `⌀${p.d1}` }, 'Kugel links'), () => K.mobile({ L: `${p.L}`, x: 'x', m1: 'Messing', m2: 'Alu' }), 'Die Schnur ist der Drehpunkt.', T_loes(p), 'Gleichgewicht: schwere Kugel nah, leichte Kugel weit weg.', 'Die grössere Kugel ist nicht automatisch die schwerere. Dichte beachten!'),
  })),
  T(task({
    id: 'kn-kno2', karte: 'kippen', stufe: 3, familie: 'kette', title: 'Wie viele Bleche verträgt der Stapler?',
    gen: () => ({ mS: pick([1800, 2200, 2600]), a: pick([500, 600]), b: pick([700, 800, 900]), L: pick([2000, 2500]), B: pick([1000, 1250]), s: pick([3, 5]) }),
    draw: (p) => stapler({ mS: p.mS, a: p.a, b: p.b }, { mL: 'Blechpaket' }),
    text: (p) => `Ein Gabelstapler (Masse ${p.mS} kg, Schwerpunkt ${l(p.b + ' mm')} hinter der Vorderachse) trägt ein Paket Stahlbleche ${l(p.L + ' × ' + p.B + ' × ' + p.s + ' mm')} (${rho('Stahl')}). Der Schwerpunkt der Last ist ${l(p.a + ' mm')} vor der Vorderachse. a) Grösste Last bis zur Kippgrenze, b) Masse eines Blechs, c) Wie viele Bleche höchstens?`,
    asks: (p) => { const mL = (p.mS * p.b) / p.a, m1 = kg(vQ(p.L, p.B, p.s), 'Stahl'); return [{ k: 'a) m_L,max', unit: 'kg', v: mL }, { k: 'b) m Blech', unit: 'kg', v: m1 }, { k: 'c) Anzahl', unit: 'Stück', v: Math.floor(mL / m1), tol: 0.001 }]; },
    fehler: (p) => [{ ask: 0, v: (p.mS * p.a) / p.b, msg: 'Hebelarme vertauscht. Drehpunkt Vorderachse: m_L · a = m_S · b.' }],
    tipps: () => ['Kippkante = Vorderachse.', 'm_L · a = m_S · b (g kürzt sich).', 'Blech: V = L · B · s. Anzahl abrunden.'],
    loesung: (p) => { const mL = (p.mS * p.b) / p.a, V = vQ(p.L, p.B, p.s), m1 = kg(V, 'Stahl'); return [`Drehpunkt Vorderachse: ${eq('m_L = ' + p.mS + ' · ' + p.b + ' : ' + p.a + ' = ' + fmt(mL) + ' kg')}`, masseSchritt(`${fmt(p.L / 100)} · ${fmt(p.B / 100)} · ${fmt(p.s / 100)} dm³`, V, 'Stahl'), `${eq(fmt(mL) + ' : ' + fmt(m1) + ' = ' + fmt(mL / m1, 2))} → ${Math.floor(mL / m1)} Bleche. In der Praxis mit Sicherheit weniger!`]; },
  })),
];

// Lösungsweg in die eigenen Bild-Erklärungen einsetzen (statt Platzhalter T_loes)
const ALLE: Record<string, Task[]> = { addieren, zerlegen, dreh, wand, lager, kette, umfang, reibung, arbeit, leistung, maschinen, beschleunigung, bewegungen, biegen, knobel };
for (const liste of Object.values(ALLE))
  for (const t of liste)
    if (t.erklaerung) {
      const eig = t.erklaerung;
      t.erklaerung = (p: unknown) => {
        const e = eig(p);
        const loes = t.loesung(p);
        return { ...e, schritte: [...e.schritte, ...loes.map((cap) => ({ cap, bild: e.schritte[1]?.bild }))] };
      };
    }

export const KNOBEL_ROT = ALLE;
