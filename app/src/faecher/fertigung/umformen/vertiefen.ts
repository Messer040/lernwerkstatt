// Vertiefungsaufgaben um60 bis um74 zum Kapitel «Umformen und Schneiden» (22.12.2026).
// Quellen: Rechenbuch Metall S. 60, 244, 246, 249, 288 (Teil C), 313–314 (Teil D); Fachkunde Metall S. 111–120; Tabellenbuch Metall S. 386–391.
// Biegen: gestreckte Länge immer mit Ausgleichswert v (TB S. 387), bei r : s > 5 auch mit der Bogenlänge (TB S. 386, Fussnote). k_R immer nach TB S. 387.
// Nicht doppelt: einfache Zuschnitte in Physik › Biegen, Rohlänge mit Zuschlag in Mathematik › Volumen (vo26 bis vo30).
import { task, type Fehler, type Task } from '../../../core/types';
import { eq, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { auf, bogen, V90, v90 } from '../../physik/biegen/rechnen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { fehlerOhneGleiche, ganz, num, tab } from './aufgaben';
import * as B from './bilder';
import * as V from './vertiefen-bilder';
import { ausnutzung, DICKE_BIS, hoeheAus, kr, KR, KR_VERH, MIN_BIEGE_STAHL, minBiegeStahl, niederhalterD, niederhalterkraft, radiusWerkzeug, winkelWerkzeug, ZIEH, ziehWerkstoff, zuege, zuschnitt } from './rechnen';

const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const KREATIV = 'Kreativ';
const mm = (x: number, d = 1) => `${fmt(x, d)} mm`;
const FO = (...f: string[]) => `Formel ohne Zahlen: ${f.map(eq).join(', ')}`;
/** Fehlwerte, die zufällig richtig sind, fallen weg. */
const klar = (t: Task): Task => (t.fehler ? { ...t, fehler: (p) => fehlerOhneGleiche(t.asks(p), t.fehler!(p) as Fehler[]) } : t);

// ---------- Rechnungen (auch im Buchtest) ----------
/** Gestreckte Länge mit 90°-Biegungen: Summe der Aussenmasse minus alle Ausgleichswerte (TB S. 386). */
export const gestreckt = (masse: number[], v: number[]) => masse.reduce((a, b) => a + b, 0) - v.reduce((a, b) => a + b, 0);
/** Spalte r_2 : s der k_R-Tabelle, die am nächsten liegt. */
export const naechsteSpalte = (verh: number) => KR_VERH.reduce((a, b) => (Math.abs(b - verh) < Math.abs(a - verh) ? b : a));
/** Innere Höhe einer fliessgepressten Hülse aus der Platine D × h_0 (gleiches Volumen, Aussen-⌀ = D). */
export const huelseInnen = (D: number, h0: number, w: number, b: number) => (D * D * (h0 - b)) / (D * D - (D - 2 * w) ** 2);
const kreis = (d: number) => (Math.PI * d * d) / 4;
/** Zeile der v-Tabelle (TB S. 387) für eine Blechdicke. */
const vZeile = (s: number) => {
  const w = Object.keys(V90).map(Number).sort((a, b) => a - b).filter((q) => V90[q].some(([x]) => x === s));
  return `r = ${w.map((q) => fmt(q)).join(' / ')} mm → v = ${w.map((q) => fmt(v90(q, s), 1)).join(' / ')} mm`;
};
const kZeile = (w: string) => `r_2 : s = ${KR_VERH.map((x) => fmt(x)).join(' / ')} → k_R = ${KR[w].map((x) => (x === null ? '–' : fmt(x))).join(' / ')}`;

/** Paare (Blechdicke, Radius), die in der v-Tabelle und genau in der k_R-Tabelle stehen. */
const PAARE: { s: number; r: number }[] = Object.keys(V90).map(Number).flatMap((q) => V90[q].map(([s]) => ({ s, r: q })))
  .filter(({ s, r: q }) => s >= 1 && s <= 4 && KR_VERH.some((x) => Math.abs(x - q / s) < 1e-9));

interface P60 { w: string; s: number; rA: number; rB: number; a: number; b: number; c: number }
interface P61 { w: string; s: number; ro: number; ru: number; ao: number; oeff: number; l1: number; l2: number; l3: number }
interface P62 { w: string; s: number; waagrecht: boolean; o: number[] }
interface P66 { D: number; t: number; d: number; l: number; q: number; d0: number }
interface P67 { D: number; h0: number; w: number; b: number; o: number[] }
interface P70 { d: number; h: number; d1: number; d2: number; o: number[] }

/** Urteil zur Hülse: 0 = machbar, 1 = Wanddicke, 2 = länger als 6 · D, 3 = höher als 250 mm (FK S. 120). Null, wenn nicht eindeutig. */
export function huelseUrteil(p: Omit<P67, 'o'>): number | null {
  const H = huelseInnen(p.D, p.h0, p.w, p.b) + p.b, f = [p.w > 1.5, H > 6 * p.D, H > 250];
  if (f.filter(Boolean).length > 1 || Math.abs(H / (6 * p.D) - 1) < 0.05 || Math.abs(H / 250 - 1) < 0.05) return null;
  return f.indexOf(true) + 1;
}
const w66 = (p: P66) => {
  const Dr = p.D + 5, Lr = p.t + p.l + 4;
  const Ve = (kreis(p.D) * p.t + kreis(p.d) * p.l) / 1000, Va = Ve * (1 + p.q / 100), l0 = (Va * 1000) / kreis(p.d0), Vd = (kreis(Dr) * Lr) / 1000;
  return { Dr, Lr, Ve, Va, l0, Vd, ms: (Va * 7.85) / 1000, md: (Vd * 7.85) / 1000 };
};
/** Zulässige Ziehverhältnisse DC04 für drei Züge (RB S. 313). */
export const BETA3 = [2.0, 1.3, 1.2];
export const betas = (p: { d: number; h: number; d1: number; d2: number }) => {
  const D = zuschnitt(p.d, p.h), b = [D / p.d1, p.d1 / p.d2, p.d2 / p.d];
  return { D, b, ges: D / p.d, anteil: b.map((x, i) => x / BETA3[i]) };
};

// ---------- Verfahren wählen (um69) ----------
const TEILE: [string, string, string, [string, string][]][] = [
  ['Ein Kühlprofil aus Aluminium mit vielen Rippen, 6 m lang, überall gleicher Querschnitt.', 'Strangpressen', 'Der Block wird durch eine profilierte Matrize gedrückt. So entstehen lange Profile, die man nicht walzen kann.', [
    ['Fliesspressen', 'Fliesspressen gibt einzelne, kurze Teile bis etwa 250 mm Höhe.'], ['Gesenkformen', 'Ein Gesenk formt einzelne Stücke, keine langen Profile.'], ['Durchziehen', 'Durchziehen macht Draht, Flachprofile und Rohre formgenau. Aus einem Block entsteht so kein Rippenprofil.']]],
  ['Eine Tube aus Aluminium mit 0,2 mm Wand, der Gewindestutzen soll gleich mit entstehen.', 'Fliesspressen', 'Der Werkstoff fliesst durch den Spalt zwischen Stempel und Matrize. Der Stutzen wird im Boden der Matrize mitgepresst.', [
    ['Strangpressen', 'Das gibt lange Profile. Eine Tube hat einen Boden mit Stutzen.'], ['Tiefziehen', 'Die Blechdicke bleibt dabei fast gleich, ein Gewindestutzen entsteht nicht.'], ['Durchziehen', 'Das macht Rohre dünner und genauer. Ein Boden entsteht nicht.']]],
  ['Eine Kurbelwelle aus Stahl, stark wechselnd belastet, 50 000 Stück.', 'Gesenkformen', 'Hohe Stückzahl, schwierige Form und günstiger Faserverlauf: Das ist ein typisches Gesenkschmiedeteil.', [
    ['Freiformen', 'Freies Schmieden ist für Einzelstücke und Vorformen.'], ['Strangpressen', 'Das gibt Profile mit gleichem Querschnitt. Eine Kurbelwelle ist gekröpft.'], ['Fliesspressen', 'Fliesspressen braucht einen sehr dehnbaren Werkstoff und gibt meist Hülsen und Bolzen.']]],
  ['Eine einzelne grosse Stahlwelle braucht eine Vorform, die nachher gedreht wird.', 'Freiformen', 'Ein einzelnes Stück: Der Werkstoff fliesst frei zwischen den Werkzeugen, ein teures Gesenk ist nicht nötig.', [
    ['Gesenkformen', 'Ein Gesenk lohnt sich nicht für ein einzelnes Stück.'], ['Strangpressen', 'Das Werkzeug und die Presse lohnen sich nicht für ein einzelnes Stück.'], ['Fliesspressen', 'Das ist für grosse Serien aus gut dehnbaren Werkstoffen.']]],
  ['Ein Stahlrohr für eine Hydraulikleitung soll dünner, genauer und glatter werden.', 'Durchziehen', 'Das Rohr wird durch ein enger werdendes Werkzeug gezogen. So entstehen Präzisionsstahlrohre mit kleiner Rautiefe.', [
    ['Drücken', 'Beim Drücken formt eine Rolle eine Ronde über eine drehende Form.'], ['Tiefziehen', 'Das geht von einem ebenen Blech aus und gibt einen Napf mit Boden.'], ['Strangpressen', 'Das drückt einen Block durch die Matrize. Hier ist das Rohr schon da.']]],
  ['In einen Schraubenkopf kommt ein Innensechskant, ohne Späne.', 'Einsenken', 'Ein Einsenkstempel wird geradlinig in den Kopf gedrückt. Einsenken gehört zum Eindrücken.', [
    ['Rändeln', 'Rändeln ist auch Eindrücken, aber mit drehendem Werkzeug und aussen am Umfang.'], ['Gewindeformen', 'Das ist auch Eindrücken, gibt aber ein Gewinde im Loch.'], ['Freiformen', 'Dabei fliesst der Werkstoff frei. Ein genauer Sechskant entsteht so nicht.']]],
  ['Ein Abgaskrümmer: hohl, verzweigt, aus einem einzigen Rohrstück, in Serie.', 'Innenhochdruckumformen', 'Flüssigkeit mit hohem Druck weitet das Rohr auf, bis es an der Form anliegt. Schweissnähte zwischen Einzelteilen fallen weg.', [
    ['Hydromechanisches Tiefziehen', 'Das geht von einem Blechzuschnitt aus, nicht von einem Rohr.'], ['Rückwärts-Fliesspressen', 'Das gibt Hülsen aus einer Platine, keine verzweigten Rohre.'], ['Durchziehen von Rohren', 'Das verändert nur Durchmesser und Wand, es gibt keine Abzweige.']]],
  ['Ein runder Kesselboden aus 15 mm dickem Stahlblech. Die Form dreht sich, eine Rolle drückt das Blech an.', 'Drücken', 'Drehende Form und Drückrolle: Das ist Drücken. Es geht bis etwa 20 mm Blechdicke.', [
    ['Tiefziehen', 'Dort zieht ein Stempel das Blech unter dem Niederhalter durch den Ziehring, nichts dreht sich.'], ['Rollbiegen', 'Rollbiegen rollt einen Rand ein, z. B. für ein Scharnier.'], ['Walzbiegen', 'Walzbiegen gibt gerundete Mäntel, keine gewölbten Böden.']]],
];

const STAHL_C: { n: string; c: number }[] = [{ n: 'C15', c: 0.15 }, { n: 'C35', c: 0.35 }, { n: 'C45', c: 0.45 }, { n: 'C60', c: 0.6 }];

export const VERTIEFEN: Task[] = [
  // ================= Karte biegen =================
  task<P60>({
    id: 'um60', karte: 'biegen', stufe: 3, familie: 'kette', knobel: true, src: `nach ${RB('288')}, Nr. 4; ${TB('386–387')}`,
    title: 'Z-Halter mit zwei Radien: Zuschnitt und Werkzeug',
    gen: erst<P60>({ w: 'AlCuMg1', s: 2.5, rA: 10, rB: 2.5, a: 36, b: 25, c: 14 }, () => {
      for (;;) {
        const A = pick(PAARE), Bp = pick(PAARE), w = pick(['DC04', 'DC01', 'X12CrNi18-8', 'CuZn33-R290', 'AlCuMg1']);
        if (A.s !== Bp.s || A.r === Bp.r || Math.max(A.r, Bp.r) > 16) continue;
        if (!kr(w, A.r / A.s) || !kr(w, Bp.r / Bp.s)) continue;
        const g = A.r + Bp.r + 2 * A.s;
        return { w, s: A.s, rA: A.r, rB: Bp.r, a: Math.ceil(A.r + A.s) + rng(15, 45, 1), b: Math.ceil(g) + rng(6, 25, 1), c: Math.ceil(Bp.r + A.s) + rng(8, 25, 1) };
      }
    }),
    draw: (p) => V.zHalter(p),
    text: (p) => `Du planst einen Z-Halter aus ${p.w}, beide Biegungen 90° (Aussenmasse in mm im Bild).<br>Tabellenbuch S. 387, ${l(`s = ${fmt(p.s)} mm`)}: ${vZeile(p.s)}.<br>Zeile ${p.w}: ${kZeile(p.w)}.<br>Gesucht: a) v_A, b) v_B, c) gestreckte Länge L, auf ganze mm aufgerundet, d) Winkel α_1 am Werkzeug bei A, e) Radius r_1 am Werkzeug bei A.`,
    asks: (p) => { const k = kr(p.w, p.rA / p.s)!; return [
      tab('a) v_A', 'mm', v90(p.rA, p.s), 1), tab('b) v_B', 'mm', v90(p.rB, p.s), 1), ganz('c) L', auf(gestreckt([p.a, p.b, p.c], [v90(p.rA, p.s), v90(p.rB, p.s)])), 'mm'),
      num('d) α_1', '°', winkelWerkzeug(90, k), 1, 0.003), num('e) r_1', 'mm', radiusWerkzeug(p.rA, p.s, k), 2)]; },
    fehler: (p) => { const k = kr(p.w, p.rA / p.s)!, kB = kr(p.w, p.rB / p.s)!, S = p.a + p.b + p.c, vA = v90(p.rA, p.s), vB = v90(p.rB, p.s); return [
      { ask: 0, v: vB, msg: 'Das ist v für Biegung B. A hat den anderen Radius.' }, { ask: 1, v: vA, msg: 'Das ist v für Biegung A. B hat den anderen Radius.' },
      { ask: 2, v: S, msg: 'v fehlt. Für jede Biegestelle ein v abziehen.' }, { ask: 2, v: auf(S - 2 * vA), msg: 'Du hast zweimal v_A genommen. Bei B gilt v_B.' }, { ask: 2, v: auf(S - vA), msg: 'Es sind zwei Biegestellen. Auch v_B abziehen.' }, { ask: 2, v: Math.floor(S - vA - vB), msg: 'Das Tabellenbuch rundet auf ganze mm auf, nicht ab.' },
      { ask: 3, v: 90 * k, msg: 'Das Werkzeug muss überbiegen: α_1 = α_2 : k_R, also grösser als 90°.' }, { ask: 3, v: 90 / kB, msg: 'Das gilt für Biegung B. Für A zuerst r_A : s rechnen.' },
      { ask: 4, v: p.rA * k, msg: 'Die halbe Blechdicke fehlt: r_1 = k_R · (r_2 + 0,5 · s) − 0,5 · s.' }]; },
    tipps: () => ['Jede Biegung einzeln: eigener Radius, eigenes v, eigenes k_R.', 'L = a + b + c − v_A − v_B, dann aufrunden.', 'Für A: r_A : s rechnen, k_R ablesen, α_1 = 90° : k_R.'],
    loesung: (p) => { const k = kr(p.w, p.rA / p.s)!, kB = kr(p.w, p.rB / p.s)!, vA = v90(p.rA, p.s), vB = v90(p.rB, p.s), L = gestreckt([p.a, p.b, p.c], [vA, vB]); return [
      FO('L = a + b + c − v_A − v_B', 'α_1 = α_2 : k_R', 'r_1 = k_R · (r_2 + 0,5 · s) − 0,5 · s'),
      `a) r_A = ${fmt(p.rA)} mm, s = ${fmt(p.s)} mm: ${eq(`v_A = ${l(mm(vA))}`)}`, `b) r_B = ${fmt(p.rB)} mm, s = ${fmt(p.s)} mm: ${eq(`v_B = ${l(mm(vB))}`)}`,
      `c) ${eq(`L = ${p.a} + ${p.b} + ${p.c} − ${fmt(vA, 1)} − ${fmt(vB, 1)} = ${mm(L)}`)}, aufgerundet ${l(`${auf(L)} mm`)}`,
      `d) ${eq(`r_A : s = ${fmt(p.rA)} : ${fmt(p.s)} = ${fmt(p.rA / p.s)}`)}, Tabelle: k_R = ${fmt(k)}. ${eq(`α_1 = 90° : ${fmt(k)} = ${fmt(winkelWerkzeug(90, k), 1)}°`)}`,
      `e) ${eq(`r_1 = ${fmt(k)} · (${fmt(p.rA)} + 0,5 · ${fmt(p.s)}) mm − 0,5 · ${fmt(p.s)} mm = ${l(mm(radiusWerkzeug(p.rA, p.s, k), 2))}`)}`,
      `Biegung B zum Vergleich: r_B : s = ${fmt(p.rB / p.s)}, k_R = ${fmt(kB)}, α_1 = ${fmt(winkelWerkzeug(90, kB), 1)}°. Der grössere Radius federt stärker zurück.`]; },
  }),

  task<P61>({
    id: 'um61', karte: 'biegen', stufe: 3, familie: 'rechnen', src: `nach ${RB('246')}, Nr. 5; ${TB('386–387')}`,
    title: 'Garderobenhaken: Öffnungswinkel ist nicht Biegewinkel',
    gen: erst<P61>({ w: 'DC01', s: 1.6, ro: 20, ru: 10, ao: 35, oeff: 30, l1: 30, l2: 55, l3: 20 }, () => {
      const [s, ro, ru] = pick([[1.6, 20, 10], [2, 25, 20], [1, 16, 10], [2.5, 25, 16], [1.6, 25, 16], [2, 20, 12.5]]);
      return { w: pick(['DC01', 'DC04', 'X12CrNi18-8', 'CuZn33-R290']), s, ro, ru, ao: pick([30, 35, 40, 45]), oeff: pick([20, 25, 30, 35, 40]), l1: rng(25, 40, 5), l2: rng(50, 80, 5), l3: rng(15, 30, 5) };
    }),
    draw: (p) => V.garderobe(p),
    text: (p) => { const q = naechsteSpalte(p.ru / p.s); return `Ein Garderobenhaken entsteht aus einem Streifen ${p.w} (Masse in mm). l_1, l_2 und l_3 sind gerade Stücke. Beide Radien sind grösser als 5 · s, darum darfst du mit der Bogenlänge in der Blechmitte rechnen.<br>Tabellenbuch S. 387, ${p.w}: k_R = ${fmt(kr(p.w, q)!)} für r_2 : s ≈ ${fmt(q)}.<br>Gesucht: a) Biegewinkel α_2 unten, b) Bogenlänge unten, c) gestreckte Länge L, d) Winkel α_1 am Werkzeug für die untere Biegung.`; },
    asks: (p) => { const a = 180 - p.oeff, b = bogen(p.ru, p.s, a), k = kr(p.w, naechsteSpalte(p.ru / p.s))!; return [
      ganz('a) α_2', a, '°'), num('b) Bogen', 'mm', b, 1, 0.01), num('c) L', 'mm', p.l1 + bogen(p.ro, p.s, p.ao) + p.l2 + b + p.l3, 1, 0.006), num('d) α_1', '°', a / k, 1, 0.004)]; },
    fehler: (p) => { const a = 180 - p.oeff, b = bogen(p.ru, p.s, a), bo = bogen(p.ro, p.s, p.ao), k = kr(p.w, naechsteSpalte(p.ru / p.s))!; return [
      { ask: 0, v: p.oeff, msg: 'Das ist der Öffnungswinkel zwischen den Schenkeln. Das Blech wird aus der geraden Lage gebogen: 180° minus Öffnungswinkel.' },
      { ask: 1, v: bogen(p.ru, p.s, p.oeff), msg: 'Du hast mit dem Öffnungswinkel gerechnet. Der Bogen läuft über den Biegewinkel α_2.' }, { ask: 1, v: (Math.PI * 2 * p.ru * a) / 360, msg: 'Das ist die Innenseite. Die neutrale Faser liegt bei d_m = 2 · r + s.' }, { ask: 1, v: 2 * b, msg: 'Mit dem Durchmesser d_m teilst du durch 360°.' },
      { ask: 2, v: p.l1 + p.l2 + p.l3 + b, msg: 'Der obere Bogen fehlt noch.' }, { ask: 2, v: p.l1 + p.l2 + p.l3, msg: 'Beide Bögen fehlen noch.' }, { ask: 2, v: p.l1 + p.l2 + p.l3 + bo + bogen(p.ru, p.s, p.oeff), msg: 'Der untere Bogen gehört zum Biegewinkel, nicht zum Öffnungswinkel.' },
      { ask: 3, v: a * k, msg: 'Das Werkzeug muss überbiegen: teilen, nicht malnehmen.' }, { ask: 3, v: p.oeff / k, msg: 'Zurückfedern tut der ganze Biegewinkel α_2, nicht der Öffnungswinkel.' }]; },
    tipps: () => ['Stell dir den geraden Streifen vor. Um wie viel Grad drehst du das freie Ende bis zum fertigen Haken?', 'Biegewinkel = 180° − Öffnungswinkel. Bogen = π · d_m · α_2 : 360° mit d_m = 2 · r + s.', 'L = l_1 + Bogen oben + l_2 + Bogen unten + l_3.'],
    loesung: (p) => { const a = 180 - p.oeff, b = bogen(p.ru, p.s, a), bo = bogen(p.ro, p.s, p.ao), q = naechsteSpalte(p.ru / p.s), k = kr(p.w, q)!; return [
      FO('α_2 = 180° − β', 'l_B = π · (2 · r + s) · α_2 : 360°', 'α_1 = α_2 : k_R'),
      `a) β = ${p.oeff}° ist der Öffnungswinkel: ${eq(`α_2 = 180° − ${p.oeff}° = ${a}°`)}`,
      `b) ${eq(`l_B = π · (2 · ${fmt(p.ru)} + ${fmt(p.s)}) mm · ${a}° : 360° = ${l(mm(b))}`)}`,
      `c) Oben: ${eq(`l_B = π · (2 · ${p.ro} + ${fmt(p.s)}) mm · ${p.ao}° : 360° = ${mm(bo)}`)}`, `${eq(`L = ${p.l1} + ${fmt(bo, 1)} + ${p.l2} + ${fmt(b, 1)} + ${p.l3} = ${l(mm(p.l1 + p.l2 + p.l3 + b + bo))}`)}`,
      `d) ${eq(`r_2 : s = ${fmt(p.ru)} : ${fmt(p.s)} = ${fmt(p.ru / p.s)}`)}, Spalte ${fmt(q)}: k_R = ${fmt(k)}. ${eq(`α_1 = ${a}° : ${fmt(k)} = ${fmt(a / k, 1)}°`)}`]; },
  }),

  task<P62>({
    id: 'um62', karte: 'biegen', stufe: 2, familie: 'bild', src: `${TB('386')}, ${FK('113')}`,
    title: 'Zwei Biegelinien auf der Blechtafel',
    gen: erst<P62>({ w: 'S275JR', s: 5, waagrecht: true, o: [1, 0] }, () => ({ w: pick(Object.keys(MIN_BIEGE_STAHL)), s: pick([4, 5, 6, 7, 8, 10]), waagrecht: Math.random() < 0.5, o: mische(2) })),
    draw: (p) => V.walzTafel(p),
    text: (p) => { const M = MIN_BIEGE_STAHL[p.w], z = (a: number[]) => a.slice(3).join(' / '); return `Ein Blech aus ${p.w} mit ${l(`s = ${p.s} mm`)} wird an den Linien A und B um 90° gebogen. Der Zuschnitt liegt so auf der Tafel.<br>Tabellenbuch S. 386, kleinster Biegehalbmesser in mm für s bis ${DICKE_BIS.slice(3).join(' / ')} mm:<br>quer zur Walzrichtung: ${z(M.quer)}<br>längs zur Walzrichtung: ${z(M.laengs)}<br>Gesucht: a) Welche Biegelinie liegt quer zur Walzrichtung? b) r_min bei A, c) r_min bei B, d) kleinster Radius, wenn beide Biegungen das gleiche Werkzeug brauchen.`; },
    asks: (p) => { const q = minBiegeStahl(p.w, p.s, false), g = minBiegeStahl(p.w, p.s, true), A = p.waagrecht ? q : g, Bw = p.waagrecht ? g : q; return [
      wahl('a) quer liegt', p.o, p.waagrecht ? 'Biegelinie A' : 'Biegelinie B', [[p.waagrecht ? 'Biegelinie B' : 'Biegelinie A', 'Diese Linie läuft in Walzrichtung. Das heisst längs biegen.']]),
      tab('b) r_min A', 'mm', A, 0), tab('c) r_min B', 'mm', Bw, 0), tab('d) r gemeinsam', 'mm', Math.max(q, g), 0)]; },
    fehler: (p) => { const q = minBiegeStahl(p.w, p.s, false), g = minBiegeStahl(p.w, p.s, true); return [
      { ask: 1, v: p.waagrecht ? g : q, msg: 'Zeile verwechselt. Vergleiche die Richtung der Biegelinie A mit dem Pfeil der Walzrichtung.' }, { ask: 2, v: p.waagrecht ? q : g, msg: 'Zeile verwechselt. Vergleiche die Richtung der Biegelinie B mit dem Pfeil der Walzrichtung.' }, { ask: 3, v: Math.min(q, g), msg: 'Mit diesem Radius reisst die Biegung längs zur Walzrichtung. Der grössere Wert zählt.' }]; },
    tipps: () => ['Quer heisst: Die Biegelinie steht rechtwinklig zur Walzrichtung.', 'Spalte: die erste Dicke «bis», die mindestens s ist.', 'Ein gemeinsamer Radius muss für die heiklere Biegung reichen.'],
    loesung: (p) => { const q = minBiegeStahl(p.w, p.s, false), g = minBiegeStahl(p.w, p.s, true); return [
      `a) Quer = Biegelinie rechtwinklig zur Walzrichtung: ${r(p.waagrecht ? 'Biegelinie A' : 'Biegelinie B')}.`, `b) A liegt ${p.waagrecht ? 'quer' : 'längs'}: ${l(`r_min = ${p.waagrecht ? q : g} mm`)}`, `c) B liegt ${p.waagrecht ? 'längs' : 'quer'}: ${l(`r_min = ${p.waagrecht ? g : q} mm`)}`,
      `d) Der grössere Wert zählt: ${l(`r = ${Math.max(q, g)} mm`)}`, 'Hat ein Teil nur eine Biegerichtung, legst du den Zuschnitt so, dass alle Biegelinien quer liegen.']; },
  }),

  task({
    id: 'um63', karte: 'biegen', stufe: 3, familie: 'kette', src: `${KREATIV} · Biegeteil planen, ${TB('386–387')}`,
    title: 'C-Profil: In welcher Reihenfolge biegen?',
    gen: erst({ B: 60, H: 40, c: 15, s: 1.5, r: 2.5, o1: [1, 0, 2], o2: [2, 0, 1, 3] }, () => { const [s, q] = pick([[1, 1.6], [1, 2.5], [1.5, 2.5], [2, 2.5], [2, 4], [1.5, 4]]); return { B: rng(50, 80, 5), H: rng(35, 50, 5), c: rng(12, 20, 1), s, r: q, o1: mische(3), o2: mische(4) }; }),
    draw: (p) => V.cProfil(p),
    text: (p) => `Ein C-Profil wird auf der Abkantpresse gebogen, alle Winkel 90° (Aussenmasse in mm). Tabellenbuch S. 387, ${l(`s = ${fmt(p.s)} mm`)}: ${vZeile(p.s)}.<br>a) v je Biegestelle, b) gestreckte Länge L, c) sinnvolle Reihenfolge der Biegungen 1 bis 4, d) Warum?`,
    asks: (p) => { const w = v90(p.r, p.s); return [tab('a) v', 'mm', w, 1), num('b) L', 'mm', gestreckt([p.B, p.H, p.H, p.c, p.c], [w, w, w, w]), 1, 0.007),
      wahl('c) Reihenfolge', p.o1, 'Zuerst 1 und 4, danach 2 und 3', [['Zuerst 2 und 3, danach 1 und 4', 'Dann steht bei 1 und 4 schon die andere Seite über der Biegelinie. Der Stempel kommt nicht mehr hin.'], ['Zuerst 1 und 2, danach 3 und 4', 'Nach 1 und 2 geht 3 noch. Bei 4 steht aber die linke Seite schon über der Biegelinie.']]),
      wahl('d) Grund', p.o2, 'Sonst stösst der Stempel an der stehenden Seite an', [['Sonst wird der Ausgleichswert v in den Ecken kleiner', 'v hängt von Radius, Dicke und Winkel ab, nicht von der Reihenfolge.'], ['Sonst wird die gestreckte Länge des Profils grösser', 'L bleibt gleich, egal wie du biegst.'], ['Sonst federt das Blech an den Umschlägen nicht zurück', 'Rückfederung gibt es bei jeder Biegung.']])]; },
    fehler: (p) => { const w = v90(p.r, p.s), S = p.B + 2 * p.H + 2 * p.c; return [{ ask: 1, v: S, msg: 'Die Ausgleichswerte fehlen: 4 Biegestellen, also 4 · v abziehen.' }, { ask: 1, v: S - w, msg: 'Es sind 4 Biegestellen, nicht eine.' }, { ask: 1, v: S - 2 * w, msg: 'Zähle nach: Es sind 4 Biegestellen.' }, { ask: 1, v: p.B + p.H + p.c - 2 * w, msg: 'H und c kommen je zweimal vor.' }]; },
    tipps: () => ['L = B + 2 · H + 2 · c − n · v mit n = 4.', 'Spiel es mit einem Papierstreifen durch: Falte zuerst 2 und 3. Kommst du von oben noch an die Linien 1 und 4?', 'Von aussen nach innen biegen: zuerst die kurzen Umschläge.'],
    loesung: (p) => { const w = v90(p.r, p.s), S = p.B + 2 * p.H + 2 * p.c; return [FO('L = B + 2 · H + 2 · c − n · v'), `a) ${eq(`v = ${l(mm(w))}`)}`, `b) ${eq(`L = ${p.B} + 2 · ${p.H} + 2 · ${p.c} − 4 · ${fmt(w, 1)} = ${l(mm(S - 4 * w))}`)}, aufgerundet ${auf(S - 4 * w)} mm`,
      `c) ${r('Zuerst 1 und 4 (kurze Umschläge), danach 2 und 3')}.`, 'd) Sind die Seiten schon hochgebogen, steht beim Biegen eines Umschlags die andere Seite über der Biegelinie. Der Biegestempel stösst an.', 'Ganzer Ablauf: L ausrechnen, Zuschnitt quer zur Walzrichtung legen, zuschneiden, Biegelinien festlegen, von aussen nach innen biegen, Winkel prüfen.']; },
  }),

  task({
    id: 'um64', karte: 'biegen', stufe: 3, familie: 'umgekehrt', knobel: true, src: `${KREATIV} · Ohne Bild, eigene Skizze, ${TB('386–387')}`,
    title: 'Reststreifen: Reicht er für den U-Bügel?',
    gen: erst({ i: 40, s: 2, r: 4, L: 150, min: 50, o: [1, 0] }, () => { for (;;) { const s = pick([1.5, 2, 2.5, 3]), q = pick([4, 6]), i = pick([30, 40, 50, 60]), L = rng(110, 220, 5), h = (L + 2 * v90(q, s) - i - 2 * s) / 2, min = 5 * rng(6, 16, 1); if (h > 35 && Math.abs(h - s - min) > 1.5 && Math.abs(h - s - min) < 12 && Math.abs(h - min) > 0.2) return { i, s, r: q, L, min, o: mische(2) }; } }),
    text: (p) => `Du findest einen Reststreifen mit ${l(`L = ${p.L} mm`)} und ${l(`s = ${fmt(p.s)} mm`)}. Daraus biegst du einen U-Bügel (zweimal 90°, Innenradius ${p.r} mm). Er umfasst einen Vierkantholm mit ${l(`${p.i} mm`)} Breite ohne Spiel und muss innen mindestens ${l(`${p.min} mm`)} tief sein. Die Holmkanten sind genug gerundet.<br><b>Mach zuerst eine Skizze mit den Aussenmassen b und h.</b><br>Tabellenbuch S. 387, s = ${fmt(p.s)} mm: ${vZeile(p.s)}.<br>Gesucht: a) Aussenbreite b, b) äussere Schenkelhöhe h (beide gleich), c) innere Tiefe, d) Reicht der Streifen?`,
    asks: (p) => { const b = p.i + 2 * p.s, h = (p.L + 2 * v90(p.r, p.s) - b) / 2; return [num('a) b', 'mm', b, 1, 0.002), num('b) h', 'mm', h, 1, 0.004), num('c) Tiefe', 'mm', h - p.s, 1, 0.004),
      wahl('d) Ergebnis', p.o, h - p.s >= p.min ? 'Ja, der Streifen reicht' : 'Nein, der Streifen ist zu kurz', [[h - p.s >= p.min ? 'Nein, der Streifen ist zu kurz' : 'Ja, der Streifen reicht', 'Vergleiche die innere Tiefe mit der verlangten Tiefe.']])]; },
    fehler: (p) => { const w = v90(p.r, p.s), b = p.i + 2 * p.s, h = (p.L + 2 * w - b) / 2; return [{ ask: 0, v: p.i, msg: 'Das ist die Innenweite. Die Tabelle gilt für Aussenmasse: auf jeder Seite s dazu.' }, { ask: 0, v: p.i + p.s, msg: 'Die Blechdicke kommt auf beiden Seiten dazu.' },
      { ask: 1, v: (p.L - b) / 2, msg: 'Der Ausgleichswert fehlt: L = b + 2 · h − 2 · v.' }, { ask: 1, v: (p.L - 2 * w - b) / 2, msg: 'Vorzeichen: Beim Umstellen kommt 2 · v zu L dazu.' }, { ask: 1, v: p.L + 2 * w - b, msg: 'Das sind beide Schenkel zusammen. Durch 2 teilen.' }, { ask: 1, v: h - w / 2, msg: 'Es sind zwei Biegestellen: 2 · v.' }, { ask: 2, v: h, msg: 'Das ist die Aussenhöhe. Innen fehlt die Blechdicke des Bodens.' }]; },
    tipps: () => ['Skizze: Boden mit Aussenbreite b, zwei gleiche Schenkel h. Der Holm berührt die Innenseiten.', 'b = Innenweite + 2 · s. L = b + 2 · h − 2 · v.', 'Umstellen: h = (L + 2 · v − b) : 2. Innen: h − s.'],
    loesung: (p) => { const w = v90(p.r, p.s), b = p.i + 2 * p.s, h = (p.L + 2 * w - b) / 2; return [FO('b = i + 2 · s', 'h = (L + 2 · v − b) : 2', 't_i = h − s'), `a) ${eq(`b = ${p.i} + 2 · ${fmt(p.s)} = ${l(mm(b))}`)}`, `b) Tabelle: v = ${fmt(w, 1)} mm. ${eq(`h = (${p.L} + 2 · ${fmt(w, 1)} − ${fmt(b, 1)}) mm : 2 = ${l(mm(h))}`)}`, `c) ${eq(`t_i = ${fmt(h, 1)} − ${fmt(p.s)} = ${l(mm(h - p.s))}`)}`,
      `d) ${fmt(h - p.s, 1)} mm ${h - p.s >= p.min ? '≥' : '<'} ${p.min} mm: ${r(h - p.s >= p.min ? 'Der Streifen reicht.' : 'Der Streifen ist zu kurz.')}`]; },
    loesungsbild: (p) => V.buegel({ i: p.i, s: p.s, r: p.r, h: (p.L + 2 * v90(p.r, p.s) - p.i - 2 * p.s) / 2 }),
  }),

  // ================= Karte druck =================
  task<{ art: V.Faser[]; o: number[][] }>({
    id: 'um65', karte: 'druck', stufe: 1, familie: 'bild', src: FK('111, 119'),
    title: 'Winkelhebel: geschmiedet, gefräst oder gegossen?',
    gen: () => ({ art: mische(3).map((i) => (['gegossen', 'gefraest', 'geschmiedet'] as V.Faser[])[i]), o: [mische(3), mische(3), mische(4)] }),
    draw: (p) => V.fasern(p),
    text: () => 'Drei Winkelhebel haben die gleiche Form, sind aber verschieden hergestellt. Zwei sind aus gewalztem Stahl. Der dritte ist gegossen und zeigt nur Körner. a) Welcher ist im Gesenk geschmiedet? b) Welcher ist aus einem dicken Block gefräst? c) Welcher Vorteil gehört zum geschmiedeten Hebel?',
    asks: (p) => { const N = ['Hebel A', 'Hebel B', 'Hebel C'], W: Record<V.Faser, string> = { gegossen: 'Hier siehst du nur Körner, keine Fasern: Das ist der gegossene Hebel.', gefraest: 'Die Fasern laufen gerade und enden an der Kontur: Hier wurde Werkstoff weggeschnitten.', geschmiedet: 'Die Fasern folgen der Form um die Ecke: Hier wurde der Werkstoff umgeformt.' };
      const fr = (k: string, a: V.Faser, o: number[]) => { const i = p.art.indexOf(a); return wahl(k, o, N[i], [0, 1, 2].filter((j) => j !== i).map((j) => [N[j], W[p.art[j]]])); };
      return [fr('a) geschmiedet', 'geschmiedet', p.o[0]), fr('b) gefräst', 'gefraest', p.o[1]), wahl('c) Vorteil', p.o[2], 'Die Fasern gehen ohne Unterbruch um die Ecke', [
        ['Die Fasern stehen an der Ecke quer zur Kontur', 'Das ist der Nachteil beim gefrästen Hebel. Dort beginnt eher ein Riss.'], ['Die Fasern lösen sich an der Ecke in Körner auf', 'Beim Umformen bleiben die Fasern erhalten.'], ['Die Fasern verlaufen im ganzen Hebel genau gerade', 'Das gilt für den Block vor dem Fräsen, nicht für den geschmiedeten Hebel.']])]; },
    tipps: () => ['Fräsen schneidet Werkstoff weg. Was passiert dabei mit den Fasern?', 'Schmieden verschiebt den Werkstoff. Die Fasern wandern mit.', 'Folge den Linien an der Innenecke.'],
    loesung: (p) => { const N = ['A', 'B', 'C']; return [`a) Geschmiedet: ${r(`Hebel ${N[p.art.indexOf('geschmiedet')]}`)}. Die Fasern folgen der Form.`, `b) Gefräst: ${r(`Hebel ${N[p.art.indexOf('gefraest')]}`)}. Die Fasern laufen gerade und sind an der Kontur durchgeschnitten.`, 'c) Die Fasern gehen ohne Unterbruch um die Ecke. Das verbessert die Festigkeit, vor allem bei wechselnder Belastung.', 'Dasselbe gilt beim Gewinde: Beim Gewindewalzen bleiben die Fasern ganz, beim Gewindedrehen werden sie durchgeschnitten (Fachkunde S. 171).']; },
  }),

  task<P66>({
    id: 'um66', karte: 'druck', stufe: 3, familie: 'kette', src: `nach ${RB('60')} (Volumen beim Umformen), ${FK('119')}`,
    title: 'Flansch: schmieden oder aus dem Vollen drehen?',
    gen: erst<P66>({ D: 100, t: 20, d: 40, l: 80, q: 8, d0: 50 }, () => { for (;;) { const p = { D: rng(80, 140, 10), t: rng(15, 30, 5), d: rng(30, 50, 5), l: rng(50, 100, 10), q: pick([5, 6, 8, 10]), d0: pick([45, 50, 55, 60, 65]) }; const w = w66(p); if (p.d0 >= p.d && w.l0 > 60 && w.l0 < 2.8 * p.d0) return p; } }),
    draw: (p) => { const w = w66(p); return V.flansch({ ...p, Dr: w.Dr, Lr: w.Lr }); },
    text: (p) => { const w = w66(p); return `Ein Flansch mit Zapfen aus Stahl (${eq('ρ = 7,85 kg/dm³')}, Masse in mm im Bild).<br>Weg 1: im Gesenk schmieden aus Rundstahl ${l(`⌀${p.d0} mm`)}, für den Grat kommen ${p.q} % des Fertigvolumens dazu.<br>Weg 2: drehen aus einem Rohling ${l(`⌀${w.Dr} × ${w.Lr} mm`)}.<br>Zugaben zum Nachbearbeiten lassen wir beim Schmieden weg.<br>Gesucht: a) Fertigvolumen V_e, b) Rohlänge l_0 zum Schmieden, c) Masse des Rohlings zum Drehen, d) Werkstoff, den das Schmieden pro Stück spart.`; },
    asks: (p) => { const w = w66(p); return [num('a) V_e', 'cm³', w.Ve, 1), num('b) l_0', 'mm', w.l0, 1), num('c) m Drehen', 'kg', w.md, 2), num('d) Ersparnis', 'kg', w.md - w.ms, 2)]; },
    fehler: (p) => { const w = w66(p); return [{ ask: 0, v: 4 * w.Ve, msg: 'd statt r: Kreisfläche = π · d² : 4.' }, { ask: 0, v: (kreis(p.D) * (p.t + p.l)) / 1000, msg: 'Der Zapfen ist dünner. Rechne zwei Zylinder und zähle zusammen.' },
      { ask: 1, v: w.l0 / (1 + p.q / 100), msg: 'Der Grat fehlt: V_a = V_e · (1 + q).' }, { ask: 1, v: (w.l0 * (1 - p.q / 100)) / (1 + p.q / 100), msg: 'Der Grat braucht zusätzlichen Werkstoff. Also 1 + q.' }, { ask: 1, v: p.t + p.l, msg: 'Nicht die Länge bleibt gleich, sondern das Volumen.' }, { ask: 1, v: w.l0 / 10, msg: 'Das sind cm. Gefragt sind mm.' },
      { ask: 2, v: w.md * 1000, msg: 'Das sind g. 1 kg = 1000 g.' }, { ask: 3, v: w.md - (w.Ve * 7.85) / 1000, msg: 'Auch der Grat ist Verlust. Rechne beim Schmieden mit V_a.' }]; },
    tipps: () => ['Fertigteil = zwei Zylinder.', 'V_a = V_e · (1 + q), dann l_0 = V_a : A_0 mit A_0 = π · d_0² : 4.', '1 cm³ Stahl wiegt 7,85 g. Ersparnis = Masse Drehen − Masse Schmieden.'],
    loesung: (p) => { const w = w66(p); return [FO('V_e = π · D² : 4 · t + π · d² : 4 · l', 'V_a = V_e · (1 + q)', 'l_0 = V_a : A_0', 'm = ρ · V'), `a) ${eq(`V_e = ${fmt((kreis(p.D) * p.t) / 1000, 1)} + ${fmt((kreis(p.d) * p.l) / 1000, 1)} = ${fmt(w.Ve, 1)} cm³`)}`,
      `b) ${eq(`V_a = ${fmt(w.Ve, 1)} · ${fmt(1 + p.q / 100)} = ${fmt(w.Va, 1)} cm³`)}, ${eq(`A_0 = π · (${fmt(p.d0 / 10)} cm)² : 4 = ${fmt(kreis(p.d0 / 10), 2)} cm²`)}`, `${eq(`l_0 = ${fmt(w.Va, 1)} : ${fmt(kreis(p.d0 / 10), 2)} = ${fmt(w.l0 / 10, 2)} cm = ${l(mm(w.l0))}`)}`,
      `c) ${eq(`m = ${fmt(w.Vd, 1)} cm³ · 7,85 g/cm³ = ${fmt(w.md * 1000, 0)} g = ${fmt(w.md)} kg`)}`, `d) Schmieden: ${eq(`${fmt(w.Va, 1)} cm³ · 7,85 g/cm³ = ${fmt(w.ms)} kg`)}, Ersparnis ${r(`${fmt(w.md - w.ms)} kg`)} pro Stück (${fmt((1 - w.ms / w.md) * 100, 0)} %).`,
      'Dazu kommt der bessere Faserverlauf. Das Gesenk ist aber teuer: Es lohnt sich erst bei hohen Stückzahlen.']; },
  }),

  task<P67>({
    id: 'um67', karte: 'druck', stufe: 3, familie: 'kette', knobel: true, src: `nach ${FK('120')} (Fliesspressen)`,
    title: 'Fliesspressen: Wie hoch wird die Hülse?',
    gen: erst<P67>({ D: 40, h0: 8, w: 1, b: 1.5, o: [2, 0, 3, 1] }, () => { const ziel = pick([0, 0, 1, 2, 3]); for (;;) { const p = { D: rng(20, 60, 5), h0: rng(4, 16, 0.5), w: pick([0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.5]), b: pick([1, 1.5, 2, 2.5]) }; if (p.h0 > p.b + 1 && huelseUrteil(p) === ziel && huelseInnen(p.D, p.h0, p.w, p.b) < 400) return { ...p, o: mische(4) }; } }),
    draw: (p) => V.fliessHuelse({ D: `⌀${p.D}`, h0: `h_0 = ${fmt(p.h0)}`, w: `w = ${fmt(p.w)}`, b: `b = ${fmt(p.b)}` }),
    text: () => `Aus einer Platine aus Al99,5 wird eine Hülse fliessgepresst (Masse in mm, Bild nicht massstäblich). Der Aussendurchmesser bleibt gleich, Werkstoff geht nicht verloren.<br>Grenzen nach Fachkunde: Wand 0,1 … 1,5 mm, Höhe bis 250 mm und höchstens 6 × Durchmesser.<br>Gesucht: a) Innendurchmesser d, b) innere Höhe h_i (ohne Boden), c) ganze Höhe H, d) Ist die Hülse so herstellbar?`,
    asks: (p) => { const h = huelseInnen(p.D, p.h0, p.w, p.b), A = ['Ja, alle drei Grenzen sind eingehalten', 'Nein, die Wand liegt über der Grenze', 'Nein, sie ist länger als 6 × Durchmesser', 'Nein, sie ist höher als 250 mm'], u = huelseUrteil(p)!; return [num('a) d', 'mm', p.D - 2 * p.w, 1, 0.002), num('b) h_i', 'mm', h, 1), num('c) H', 'mm', h + p.b, 1),
      wahl('d) Urteil', p.o, A[u], A.map((t, i) => [t, i === 0 ? 'Prüfe alle drei: Wanddicke, H und 6 · D. Eine Grenze ist verletzt.' : `Nachrechnen: w = ${fmt(p.w)} mm, H = ${fmt(h + p.b, 0)} mm, 6 · D = ${6 * p.D} mm.`] as [string, string]).filter((_, i) => i !== u))]; },
    fehler: (p) => { const h = huelseInnen(p.D, p.h0, p.w, p.b), ring = p.D ** 2 - (p.D - 2 * p.w) ** 2, rE = p.D ** 2 - (p.D - p.w) ** 2; return [{ ask: 0, v: p.D - p.w, msg: 'Die Wand ist auf beiden Seiten: d = D − 2 · w.' }, { ask: 1, v: (p.D ** 2 * p.h0) / ring, msg: 'Der Boden bleibt stehen. Nur h_0 − b fliesst in die Wand.' }, { ask: 1, v: (p.D ** 2 * (p.h0 - p.b)) / rE, msg: 'Falscher Innendurchmesser: d = D − 2 · w.' }, { ask: 1, v: (p.D ** 2 * (p.h0 - p.b)) / (p.D - 2 * p.w) ** 2, msg: 'Geteilt wird durch die Ringfläche der Wand: D² − d².' }, { ask: 2, v: h, msg: 'Das ist nur die innere Höhe. Der Boden kommt dazu.' }]; },
    tipps: () => ['Das Volumen bleibt gleich: Platine = Boden + Wand.', 'Der Boden braucht eine Scheibe der Dicke b. Der Rest h_0 − b fliesst in den Ring.', 'h_i = D² · (h_0 − b) : (D² − d²). Das π : 4 kürzt sich weg.'],
    loesung: (p) => { const d = p.D - 2 * p.w, h = huelseInnen(p.D, p.h0, p.w, p.b), H = h + p.b, u = huelseUrteil(p)!; return [FO('d = D − 2 · w', 'π · D² : 4 · (h_0 − b) = π · (D² − d²) : 4 · h_i', 'H = h_i + b'), `a) ${eq(`d = ${p.D} − 2 · ${fmt(p.w)} = ${l(mm(d))}`)}`,
      `b) ${eq(`h_i = ${p.D}² mm² · (${fmt(p.h0)} − ${fmt(p.b)}) mm : (${p.D}² − ${fmt(d)}²) mm² = ${l(mm(h))}`)}`, `c) ${eq(`H = ${fmt(h, 1)} + ${fmt(p.b)} = ${l(mm(H))}`)}`,
      `d) Wand ${fmt(p.w)} mm (Grenze 1,5), H = ${fmt(H, 0)} mm (Grenze 250), 6 · D = ${6 * p.D} mm: ${r(['herstellbar', 'Wand zu dick', 'zu lang für diesen Durchmesser', 'zu hoch für einen Arbeitsgang'][u])}.`]; },
  }),

  task({
    id: 'um68', karte: 'druck', stufe: 2, familie: 'bild', src: `${FK('119')}, Bild 2`,
    title: 'Schmiedebereich im Diagramm: Darf ich noch schlagen?',
    gen: erst({ i: 2, u: 1, dT: 60, o: [1, 2, 0] }, () => ({ i: rng(0, STAHL_C.length - 1, 1), u: rng(0, 2, 1), dT: pick([50, 60, 70, 80]), o: mische(3) })),
    draw: () => V.schmiedeDiagramm(),
    loesungsbild: (p) => V.schmiedeDiagramm({ c: STAHL_C[p.i].c }),
    text: (p) => { const S = STAHL_C[p.i], T = um68T(p); return `Ein Rohling aus ${S.n} (Kohlenstoffgehalt ${fmt(S.c)} %) liegt auf dem Amboss. Das Pyrometer zeigt ${v(`${T} °C`)}.<br>Lies im Diagramm ab: a) Anfangsschmiedetemperatur, b) Endschmiedetemperatur. c) Was machst du?`; },
    asks: (p) => { const c = STAHL_C[p.i].c, W: [string, string][] = [['Schmieden: Die Temperatur passt', 'Vergleiche die Messung mit deinen zwei Ablesungen.'], ['Neu erwärmen: Es drohen Risse', 'Risse drohen erst unter der Endschmiedetemperatur.'], ['Abkühlen lassen: Der Stahl verbrennt', 'Verbrennen droht erst über der Anfangsschmiedetemperatur.']]; return [num('a) T Anfang', '°C', um68G(c, 1), 0, 0.03), num('b) T Ende', '°C', um68G(c, 2), 0, 0.035), wahl('c) Entscheid', p.o, W[p.u][0], W.filter((_, i) => i !== p.u))]; },
    fehler: (p) => { const c = STAHL_C[p.i].c; return [{ ask: 0, v: um68G(c, 2), msg: 'Das ist die untere Grenze. Angefangen wird bei der höheren Temperatur.' }, { ask: 1, v: um68G(c, 1), msg: 'Das ist die obere Grenze. Aufhören musst du bei der tieferen Temperatur.' }]; },
    tipps: () => ['Suche den Kohlenstoffgehalt auf der waagrechten Achse und geh senkrecht nach oben.', 'Der obere Schnittpunkt ist der Anfang, der untere das Ende.', 'Liegt die Messung zwischen den zwei Werten?'],
    loesung: (p) => { const S = STAHL_C[p.i], a = um68G(S.c, 1), b = um68G(S.c, 2), T = um68T(p); return ['Abgelesen, keine Formel: senkrecht beim Kohlenstoffgehalt nach oben.', `a) Bei ${fmt(S.c)} % C: Anfang etwa ${v(`${a} °C`)}`, `b) Ende etwa ${v(`${b} °C`)}`, `c) ${T} °C liegt ${['zwischen den Grenzen', 'unter der Endschmiedetemperatur', 'über der Anfangsschmiedetemperatur'][p.u]}: ${r(['weiterschmieden', 'neu erwärmen, sonst entstehen Risse', 'zu heiss, der Stahl verbrennt'][p.u])}.`, 'Mehr Kohlenstoff: Der Bereich wird schmaler und liegt tiefer.']; },
  }),

  task({
    id: 'um69', karte: 'grundlagen', stufe: 2, familie: 'begruenden', src: FK('117–120'),
    title: 'Welches Umformverfahren passt zum Teil?',
    gen: () => ({ i: rng(0, TEILE.length - 1, 1), o: mische(4) }),
    text: (p) => `${TEILE[p.i][0]} Welches Verfahren wählst du?`,
    asks: (p) => [wahl('Verfahren', p.o, TEILE[p.i][1], TEILE[p.i][3])],
    tipps: () => ['Was ist das Ausgangsteil: Blech, Rohr, Platine oder Block?', 'Wie viele Stück braucht es? Ist das Teil lang oder kurz, hohl oder voll?', 'Welches Werkzeug gibt die Form: Matrize, Gesenk, Rolle oder Flüssigkeit?'],
    loesung: (p) => [`Richtig: ${r(TEILE[p.i][1])}.`, TEILE[p.i][2]],
  }),

  // ================= Karte tiefziehen =================
  task<P70>({
    id: 'um70', karte: 'tiefziehen', stufe: 3, familie: 'kette', src: `${RB('313')}, Nr. 2 und 5 (Projekt Tiefziehwerkzeug)`,
    title: 'Gewählte Ziehstufen prüfen: Wo ist die Reserve am kleinsten?',
    gen: erst<P70>({ d: 24, h: 40, d1: 35, d2: 28, o: [1, 2, 0] }, () => { for (;;) { const d = rng(20, 60, 2), h = rng(30, 110, 5), D = zuschnitt(d, h), g = D / d; if (g < 2.7 || g > 3) continue; const d1 = Math.ceil(D / rng(1.8, 1.96, 0.02)), d2 = Math.ceil(d1 / rng(1.2, 1.29, 0.01)), b = betas({ d, h, d1, d2 }), s = [...b.anteil].sort((x, y) => y - x); if (b.anteil.every((x) => x <= 0.995) && b.b[2] > 1.06 && s[0] - s[1] > 0.012) return { d, h, d1, d2, o: mische(3) }; } }),
    draw: (p) => B.ziehstufen({ D: 'D', d: [`d_1 = ${p.d1}`, `d_2 = ${p.d2}`, `d_3 = ${p.d}`] }),
    text: (p) => `Ein Napf aus DC04 hat ${l(`d = ${p.d} mm`)} und ${l(`h = ${p.h} mm`)} (ohne Rand, kleine Radien vernachlässigt). Gewählt sind die Stempel ${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, ${l(`d_3 = ${p.d} mm`)}. Höchstens zulässig: β_1 = 2,0, β_2 = 1,3, β_3 = 1,2.<br>Gesucht: a) Zuschnittdurchmesser D, b) tatsächliches β_1, c) tatsächliches β_3, d) Gesamtziehverhältnis β_ges, e) Welcher Zug liegt am nächsten an seiner Grenze?`,
    asks: (p) => { const q = betas(p), i = q.anteil.indexOf(Math.max(...q.anteil)); return [num('a) D', 'mm', q.D, 1), num('b) β_1', '', q.b[0], 2, 0.01), num('c) β_3', '', q.b[2], 2, 0.01), num('d) β_ges', '', q.ges, 2, 0.01),
      wahl('e) knappster Zug', p.o, `der ${i + 1}. Zug`, [0, 1, 2].filter((j) => j !== i).map((j) => [`der ${j + 1}. Zug`, `Hier sind es ${fmt(q.anteil[j] * 100, 1)} % des Höchstwerts. Ein anderer Zug liegt höher.`]))]; },
    fehler: (p) => { const q = betas(p); return [{ ask: 0, v: q.D * q.D, msg: 'Die Wurzel fehlt noch.' }, { ask: 0, v: Math.sqrt(4 * p.d * p.h), msg: 'Der Boden d² fehlt unter der Wurzel.' }, { ask: 1, v: 1 / q.b[0], msg: 'Umgekehrt geteilt. β = Durchmesser vorher : Durchmesser nachher, immer grösser als 1.' }, { ask: 2, v: q.D / p.d, msg: 'Das ist β_ges. β_3 vergleicht nur den 2. mit dem 3. Stempel.' }, { ask: 2, v: p.d1 / p.d, msg: 'Der 3. Zug beginnt mit d_2, nicht mit d_1.' }, { ask: 3, v: q.b[0] + q.b[1] + q.b[2], msg: 'Ziehverhältnisse werden multipliziert, nicht addiert.' }]; },
    tipps: () => ['D = √(d² + 4 · d · h)', 'Jeder Zug: β = Durchmesser vorher : Durchmesser nachher. β_ges = D : d_3.', 'Teile jedes β durch seinen Höchstwert. Der grösste Anteil ist am knappsten.'],
    loesung: (p) => { const q = betas(p), i = q.anteil.indexOf(Math.max(...q.anteil)); return [FO('D = √(d² + 4 · d · h)', 'β_1 = D : d_1', 'β_2 = d_1 : d_2', 'β_3 = d_2 : d_3', 'β_ges = D : d_3'), `a) ${eq(`D = √(${p.d}² + 4 · ${p.d} · ${p.h}) mm = ${l(mm(q.D))}`)}`, `b) ${eq(`β_1 = ${fmt(q.D, 1)} : ${p.d1} = ${fmt(q.b[0], 2)}`)}`, `Zwischenschritt: ${eq(`β_2 = ${p.d1} : ${p.d2} = ${fmt(q.b[1], 2)}`)}`, `c) ${eq(`β_3 = ${p.d2} : ${p.d} = ${fmt(q.b[2], 2)}`)}`, `d) ${eq(`β_ges = ${fmt(q.D, 1)} : ${p.d} = ${fmt(q.ges, 2)}`)}. Probe: ${eq('β_ges = β_1 · β_2 · β_3')}`,
      `e) Anteil am Höchstwert: ${q.anteil.map((x, j) => `${j + 1}. Zug ${fmt(x * 100, 1)} %`).join(', ')}. Am knappsten ist ${r(`der ${i + 1}. Zug`)}.`, 'Alle Werte liegen unter der Grenze. So wird das Blech nicht bis zum Letzten beansprucht.']; },
  }),

  task({
    id: 'um71', karte: 'tiefziehen', stufe: 3, familie: 'kette', knobel: true, src: `nach ${RB('249')}, Nr. 10; ${TB('391')}`,
    title: 'Von der Dose zurück zum Blechstreifen',
    gen: erst({ w: 'CuZn37-R290', d: 74, B: 160, e: 2.5, n: 2 }, () => { const Z = pick(ZIEH.filter((z) => z.b1 >= 1.8)), d = rng(40, 90, 2), e = pick([1.5, 2, 2.5]); return { w: Z.name, d, e, B: Math.ceil((d * Z.b1 + 3) / 5) * 5, n: pick([2, 3]) }; }),
    draw: (p) => B.streifen({ form: 'rund', reihen: 1, B: `B = ${p.B}`, V: 'V', e: `e = ${fmt(p.e)}`, d: '⌀D' }),
    text: (p) => { const b1 = ziehWerkstoff(p.w).b1; return `Eine zylindrische Dose ohne Rand aus ${p.w} soll in einem einzigen Zug auf ${l(`d = ${p.d} mm`)} gezogen werden und so hoch wie möglich sein (Tabellenbuch: ${eq(`β_1 = ${fmt(b1)}`)}). Die Ronden kommen einreihig aus einem ${l(`${p.B} mm`)} breiten Band, Stegbreite ${l(`e = ${fmt(p.e)} mm`)}.<br>Gesucht: a) grösster Zuschnittdurchmesser D, b) grösste Höhe h, c) Ausnutzungsgrad η in %, d) Anzahl ganzer Ronden aus ${p.n} m Band (ein Steg am Anfang).`; },
    asks: (p) => { const D = p.d * ziehWerkstoff(p.w).b1; return [num('a) D', 'mm', D, 1, 0.003), num('b) h', 'mm', hoeheAus(D, p.d), 1), num('c) η', '%', ausnutzung(1, kreis(D), D + p.e, p.B) * 100, 1), ganz('d) Anzahl', Math.floor((p.n * 1000 - p.e) / (D + p.e)))]; },
    fehler: (p) => { const D = p.d * ziehWerkstoff(p.w).b1, h = hoeheAus(D, p.d); return [{ ask: 0, v: p.B, msg: 'Das ist die Bandbreite. Am Rand muss noch Blech stehen bleiben.' }, { ask: 0, v: p.d / ziehWerkstoff(p.w).b1, msg: 'Umgekehrt: Der Zuschnitt ist grösser als die Dose. D = β_1 · d.' }, { ask: 1, v: (D * D) / (4 * p.d), msg: 'Der Boden fehlt: (D² − d²) : (4 · d).' }, { ask: 1, v: (D - p.d) / 2, msg: 'Der Rand wird nicht nur hochgeklappt. Rechne mit gleichen Flächen: D² = d² + 4 · d · h.' }, { ask: 1, v: 4 * h, msg: 'Durch 4 · d teilen.' },
      { ask: 2, v: (kreis(D) / (D * p.B)) * 100, msg: 'Der Vorschub ist D + e. Der Steg fehlt.' }, { ask: 2, v: (kreis(p.d) / ((D + p.e) * p.B)) * 100, msg: 'Aus dem Band kommt die Ronde mit D, nicht die Dose mit d.' }, { ask: 3, v: Math.ceil((p.n * 1000 - p.e) / (D + p.e)), msg: 'Abrunden: Die letzte Ronde wäre nicht mehr ganz.' }]; },
    tipps: () => ['Rückwärts denken: β_1 = D : d gibt den grössten Zuschnitt.', 'D² = d² + 4 · d · h nach h umstellen: h = (D² − d²) : (4 · d).', 'V = D + e, η = Fläche der Ronde : (V · B). Bei der Anzahl abrunden.'],
    loesung: (p) => { const b1 = ziehWerkstoff(p.w).b1, D = p.d * b1, h = hoeheAus(D, p.d), W = D + p.e, n = Math.floor((p.n * 1000 - p.e) / W); return [FO('D = β_1 · d', 'h = (D² − d²) : (4 · d)', 'V = D + e', 'η = A : (V · B)'), `a) ${eq(`D = ${fmt(b1)} · ${p.d} mm = ${l(mm(D))}`)}`, `b) ${eq(`h = (${fmt(D, 1)}² − ${p.d}²) mm² : (4 · ${p.d} mm) = ${l(mm(h))}`)}`,
      `c) ${eq(`V = ${fmt(D, 1)} + ${fmt(p.e)} = ${mm(W)}`)}, ${eq(`A = π · D² : 4 = ${fmt(kreis(D), 0)} mm²`)}`, `${eq(`η = ${fmt(kreis(D), 0)} : (${fmt(W, 1)} · ${p.B}) = ${fmt((kreis(D) / (W * p.B)) * 100, 1)} %`)}`, `d) ${eq(`(${p.n * 1000} − ${fmt(p.e)}) : ${fmt(W, 1)} = ${fmt((p.n * 1000 - p.e) / W, 2)}`)}, abgerundet ${r(`${n} Ronden`)}`]; },
  }),

  task({
    id: 'um72', karte: 'tiefziehen', stufe: 2, familie: 'fehler', src: `${KREATIV} · Fehler finden, ${TB('390–391')}`,
    title: 'Falsch geplante Züge: Finde die Zeile',
    gen: erst({ w: 'DC04', d: 40, h: 55, f: 2, o: [1, 0, 3, 2] }, () => { for (;;) { const w = pick(['DC01', 'DC03', 'DC04', 'CuZn30-R280', 'AlMg1 H111']), Z = ziehWerkstoff(w), d = rng(20, 80, 5), h = rng(20, 120, 5), q = zuege(zuschnitt(d, h), d, Z.b1, Z.b2); if (q.length === 2 && Math.abs(q[1] / d - 1) > 0.03 && Math.abs(q[0] / d - 1) > 0.03) return { w, d, h, f: rng(0, 3, 1), o: mische(4) }; } }),
    text: (p) => { const z = um72Z(p), b = ziehWerkstoff(p.w); return `Eine Hülse aus ${p.w} soll ${l(`d = ${p.d} mm`)} und ${l(`h = ${p.h} mm`)} bekommen (${eq(`β_1 = ${fmt(b.b1)}`)}, ${eq(`β_2 = ${fmt(b.b2)}`)} für jeden Weiterzug). Ein Lernender rechnet:<br>${z.map((t, i) => `Zeile ${i + 1}: ${t}`).join('<br>')}<br>Genau eine Zeile ist falsch gerechnet. Danach geht es mit dem falschen Wert weiter. a) Welche Zeile ist es? b) Wie viele Züge braucht es wirklich?`; },
    asks: (p) => { const W = ['Der Boden zählt mit d², der Mantel mit 4 · d · h: Hier stimmt es.', 'Der Erstzug teilt durch β_1: Hier stimmt es.', 'Der Weiterzug geht von d_1 aus und teilt durch β_2: Hier stimmt es.', 'Fertig ist man, sobald der gerechnete Durchmesser höchstens d ist: Der Schluss passt zu den Zahlen davor.']; return [wahl('a) Fehler', p.o, `Zeile ${p.f + 1}`, W.map((t, i) => [`Zeile ${i + 1}`, t] as [string, string]).filter((_, i) => i !== p.f)), ganz('b) Züge', 2)]; },
    tipps: () => ['Schreibe die drei Formeln zuerst selber hin.', 'Erstzug: D : β_1. Weiterzug: d_1 : β_2.', 'Genug Züge heisst: Der letzte gerechnete Durchmesser ist kleiner oder gleich d.'],
    loesung: (p) => { const b = ziehWerkstoff(p.w), D = zuschnitt(p.d, p.h), q = zuege(D, p.d, b.b1, b.b2); return [FO('D = √(d² + 4 · d · h)', 'd_1 = D : β_1', 'd_2 = d_1 : β_2'), `a) Falsch ist ${r(`Zeile ${p.f + 1}`)}. ${['Unter der Wurzel steht 4 · d · h, nicht 2 · d · h.', 'Der Erstzug braucht β_1, nicht β_2.', 'Der Weiterzug beginnt beim Napf mit d_1, nicht wieder beim Zuschnitt D.', 'Ein Zug reicht nur, wenn d_1 höchstens d ist. Hier ist d_1 noch zu gross.'][p.f]}`, `b) ${eq(`D = ${mm(D)}`)}, ${eq(`d_1 = ${fmt(D, 1)} : ${fmt(b.b1)} = ${mm(q[0])}`)}, ${eq(`d_2 = ${fmt(q[0], 1)} : ${fmt(b.b2)} = ${mm(q[1])}`)}`, `d_2 ≤ ${p.d} mm: ${r('2 Züge')}.`]; },
  }),

  task({
    id: 'um73', karte: 'tiefziehen', stufe: 2, familie: 'schaetzen', src: `${KREATIV} · Kopfrechnen, ${TB('390–391')}`,
    title: 'Im Kopf: Wie viele Züge braucht der Napf?',
    gen: erst({ d: 40, k: 1, w: 'DC04' }, () => ({ d: rng(20, 80, 4), k: rng(0, 2, 1), w: pick(['DC04', 'DC01', 'CuZn37-R290', 'Al99,5 H111']) })),
    text: (p) => { const Z = ziehWerkstoff(p.w), h = p.d * [0.75, 2, 3.75][p.k]; return `Ohne Taschenrechner: Ein Napf ohne Rand hat ${l(`d = ${p.d} mm`)} und ${l(`h = ${fmt(h)} mm`)}, Werkstoff ${p.w} (${eq(`β_1 = ${fmt(Z.b1)}`)}, ${eq(`β_2 = ${fmt(Z.b2)}`)} für jeden Weiterzug). Rechne mit Vielfachen von d. a) Wie viel mal so gross wie d ist h? b) Wie gross ist D? c) Wie viele Züge braucht es mindestens?`; },
    asks: (p) => { const Z = ziehWerkstoff(p.w), k = [0.75, 2, 3.75][p.k], D = p.d * [2, 3, 4][p.k]; return [tab('a) h : d', '', k, 2), ganz('b) D', D, 'mm'), ganz('c) Züge', zuege(D, p.d, Z.b1, Z.b2).length)]; },
    fehler: (p) => { const k = [0.75, 2, 3.75][p.k]; return [{ ask: 0, v: 1 / k, msg: 'Umgekehrt geteilt: h durch d.' }, { ask: 1, v: p.d * (1 + 4 * k), msg: 'Die Wurzel fehlt noch.' }, { ask: 1, v: p.d * (1 + 2 * k), msg: 'Rand hochklappen reicht nicht. Die Flächen müssen gleich sein: D = √(d² + 4 · d · h).' }]; },
    tipps: () => ['Setze h als Vielfaches von d ein: h = k · d.', 'D = √(d² + 4 · d · k · d) = d · √(1 + 4 · k). Die Wurzel geht hier auf.', 'Mit jedem Zug: zuerst durch β_1, dann immer wieder durch β_2, bis der Wert höchstens 1 · d ist.'],
    loesung: (p) => { const Z = ziehWerkstoff(p.w), k = [0.75, 2, 3.75][p.k], x = [2, 3, 4][p.k], q = zuege(x, 1, Z.b1, Z.b2); return [FO('D = √(d² + 4 · d · h)', 'd_1 = D : β_1', 'd_2 = d_1 : β_2'), `a) ${eq(`h : d = ${fmt(k * p.d)} : ${p.d} = ${fmt(k)}`)}`, `b) ${eq(`D = d · √(1 + 4 · ${fmt(k)}) = d · √${1 + 4 * k} = ${x} · ${p.d} mm = ${l(`${x * p.d} mm`)}`)}`, `c) Als Vielfaches von d: ${q.map((y, i) => `${i ? 'dann' : 'zuerst'} ${fmt(y, 2)}`).join(', ')}. Höchstens 1 ist erreicht nach ${r(`${q.length} ${q.length === 1 ? 'Zug' : 'Zügen'}`)}.`]; },
  }),

  task({
    id: 'um74', karte: 'tiefziehen', stufe: 3, familie: 'rechnen', src: `nach ${RB('314')}, Nr. 8 und 10; ${TB('391')}`,
    title: 'Federn im Niederhalter auslegen',
    gen: erst({ D: 66.5, d1: 35, rr: 2, w: 0.8, n: 6, f: 30 }, () => { const d1 = rng(30, 80, 5); return { d1, D: Math.round(d1 * rng(1.6, 1.95, 0.05)), rr: pick([2, 2.5, 3, 4]), w: pick([0.8, 1.2, 1.3]), n: pick([4, 6, 8]), f: rng(20, 40, 5) }; }),
    draw: () => V.niederhalterFedern(),
    text: (p) => `Ein Tiefziehwerkzeug für Stahlblech drückt die Ronde mit Federn an den Ziehring. ${l(`D = ${fmt(p.D)} mm`)}, ${l(`d_1 = ${p.d1} mm`)}, Ziehringradius ${l(`r_r = ${fmt(p.rr)} mm`)}, Ziehspalt ${l(`w = ${fmt(p.w)} mm`)}, Niederhalterdruck nach Tabellenbuch p = 2,5 N/mm². ${p.n} gleiche Druckfedern sollen die Kraft zusammen beim Federweg ${l(`s = ${p.f} mm`)} liefern.<br>Gesucht: a) Auflagedurchmesser d_N, b) Niederhalterkraft F_N zu Beginn, c) Federrate R einer Feder.`,
    asks: (p) => { const dN = niederhalterD(p.d1, p.rr, p.w), F = niederhalterkraft(p.D, dN, 2.5); return [num('a) d_N', 'mm', dN, 1, 0.005), num('b) F_N', 'N', F, 0, 0.02), num('c) R', 'N/mm', F / (p.n * p.f), 1, 0.025)]; },
    fehler: (p) => { const dN = niederhalterD(p.d1, p.rr, p.w), F = niederhalterkraft(p.D, dN, 2.5), q = F / (p.n * p.f); return [{ ask: 0, v: p.d1 + p.rr + p.w, msg: 'Radius und Spalt kommen auf beiden Seiten dazu: 2 · (r_r + w).' }, { ask: 0, v: p.d1 + 2 * p.rr, msg: 'Der Ziehspalt w fehlt.' }, { ask: 1, v: kreis(p.D) * 2.5, msg: 'Der Niederhalter drückt nur auf den Ring. Die Fläche mit d_N abziehen.' }, { ask: 1, v: 4 * F, msg: 'π : 4 vergessen?' }, { ask: 1, v: (Math.PI / 4) * (p.D - dN) ** 2 * 2.5, msg: 'Zuerst jedes Mass quadrieren, dann abziehen: D² − d_N².' },
      { ask: 2, v: F / p.f, msg: `Das ist die Federrate aller Federn zusammen. Eine Feder trägt nur F_N : ${p.n}.` }, { ask: 2, v: F / p.n, msg: 'Das ist die Kraft einer Feder. Die Federrate ist Kraft pro mm Federweg.' }, { ask: 2, v: 1 / q, msg: 'Umgekehrt: R = F : s.' }]; },
    tipps: () => ['Der Niederhalter liegt nur auf dem Ring zwischen d_N und D.', 'd_N = d_1 + 2 · (r_r + w), F_N = π : 4 · (D² − d_N²) · p', 'Kraft durch die Anzahl Federn teilen, dann durch den Federweg.'],
    loesung: (p) => { const dN = niederhalterD(p.d1, p.rr, p.w), F = niederhalterkraft(p.D, dN, 2.5); return [FO('d_N = d_1 + 2 · (r_r + w)', 'F_N = π : 4 · (D² − d_N²) · p', 'R = F_N : (n · s)'), `a) ${eq(`d_N = ${p.d1} + 2 · (${fmt(p.rr)} + ${fmt(p.w)}) = ${l(mm(dN))}`)}`, `b) ${eq(`F_N = π : 4 · (${fmt(p.D)}² − ${fmt(dN, 1)}²) mm² · 2,5 N/mm² = ${fmt(F, 0)} N`)}`, `c) ${eq(`R = ${fmt(F, 0)} N : (${p.n} · ${p.f} mm) = ${fmt(F / (p.n * p.f), 1)} N/mm`)}`, 'Weniger Kraft: Es bilden sich Falten. Zu viel Kraft: Der Boden reisst.']; },
  }),
].map(klar);

// ---------- Helfer zu um68 und um72 ----------
function um68G(c: number, sp: 1 | 2) { return Math.round(V.schmiedeT(c, sp) / 10) * 10; }
function um68T(p: { i: number; u: number; dT: number }) {
  const c = STAHL_C[p.i].c, a = um68G(c, 1), b = um68G(c, 2);
  return p.u === 0 ? Math.round((a + b) / 20) * 10 + p.dT - 60 : p.u === 1 ? b - p.dT : a + p.dT;
}
/** Rechenzeilen mit genau einem Fehler f (0 bis 3), der weitergeschleppt wird. */
function um72Z(p: { w: string; d: number; h: number; f: number }): string[] {
  const b = ziehWerkstoff(p.w), fD = p.f === 0 ? 2 : 4, D = Math.sqrt(p.d ** 2 + fD * p.d * p.h);
  const t1 = p.f === 1 ? b.b2 : b.b1, d1 = D / t1, von = p.f === 2 ? D : d1, d2 = von / b.b2;
  const n = p.f === 3 ? 1 : d1 <= p.d ? 1 : d2 <= p.d ? 2 : 0;
  return [
    `D = √(${p.d}² + ${fD} · ${p.d} · ${p.h}) = ${mm(D)}`, `d_1 = ${fmt(D, 1)} : ${fmt(t1)} = ${mm(d1)}`, `d_2 = ${fmt(von, 1)} : ${fmt(b.b2)} = ${mm(d2)}`,
    n === 1 ? (p.f === 3 ? `d = ${p.d} mm ist kleiner als d_1, also reicht 1 Zug` : `d_1 ist höchstens ${p.d} mm, also reicht 1 Zug`) : n === 2 ? `d_2 ist höchstens ${p.d} mm, also reichen 2 Züge` : `d_2 ist grösser als ${p.d} mm, also braucht es mehr als 2 Züge`,
  ];
}
