// Abwechslung Runde 2 (22.12.2026): Etiketten prüfen, Ofenkurve lesen, selbst skizzieren, Stoffwerte aus dem Tabellenbuch holen.
// Basis: Tabellenbuch Metall S. 124–125 (Stoffwerte), Fachkunde S. 345–348 (Stahlherstellung). Eigene Aufgaben und Messwerte.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C } from '../../../core/draw/svg';
import { linien } from '../../mathe/diagramme/bilder';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { stahlweg } from './bilder';
import { platteAufRahmen } from './bilder-abwechslung';
import { SW, type StoffId } from './daten';

const FOZ = 'Formel ohne Zahlen: ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- wg55: vier Proben, ein Etikett stimmt nicht ----------
/** e = Etiketten, V in cm³, z = falsches Etikett, x = wirklicher Stoff */
export const REGAL: { e: StoffId[]; V: number[]; z: number; x: StoffId; o: StoffId[] }[] = [
  { e: ['Al', 'St', 'Ti', 'Cu'], V: [60, 25, 40, 30], z: 2, x: 'Zn', o: ['Al', 'Pb', 'Mg'] },
  { e: ['Pb', 'Al', 'St', 'Mg'], V: [20, 45, 32, 70], z: 0, x: 'Cu', o: ['Sn', 'Ti', 'Zn'] },
  { e: ['Cu', 'Zn', 'Mg', 'St'], V: [35, 28, 50, 40], z: 3, x: 'Ti', o: ['Al', 'Sn', 'Pb'] },
];
const m55 = (r: (typeof REGAL)[number]) => r.e.map((e, i) => Math.round(SW[i === r.z ? r.x : e].rho * r.V[i]));
const WG55: Task = task<{ v: number; o: number[][] }>({
  id: 'wg55', karte: 'physik', stufe: 2, familie: 'fehler', title: 'Vier Proben, ein falsches Etikett', src: 'eigene Messwerte, Dichten nach Tabellenbuch S. 124–125',
  gen: erst({ v: 0, o: ord(4) }, () => ({ v: pick([0, 1, 2]), o: ord(4) })),
  text: (p) => {
    const r = REGAL[p.v], mm = m55(r);
    return `Im Lager liegen vier Metallproben mit Etikett. Du wägst sie und tauchst sie in einen randvollen Becher. Das Wasser, das überläuft, fängst du auf.${tab(['Etikett', 'Masse<br>in g', 'Wasser<br>in ml'], r.e.map((e, i) => [SW[e].name, String(mm[i]), String(r.V[i])]))}Eine Probe trägt das falsche Etikett. Alle Dichten stehen im Tabellenbuch (Stoffwerte von festen Stoffen). a) Bei welcher Probe stimmt das Etikett nicht? b) Welche Dichte hat sie wirklich? c) Welche Dichte müsste sie nach dem Etikett haben (Tabellenbuch)? d) Welches Metall ist es wirklich?`;
  },
  asks: (p) => {
    const r = REGAL[p.v], mm = m55(r), rho = mm[r.z] / r.V[r.z];
    return [
      { kind: 'choice', k: 'a) falsches Etikett', opts: r.e.map((e) => SW[e].name), a: r.z, why: r.e.map((e, i) => (i === r.z ? undefined : `${mm[i]} g : ${r.V[i]} cm³ = ${fmt(mm[i] / r.V[i], 2)} g/cm³. Das Tabellenbuch sagt ${fmt(SW[e].rho, 2)}. Das passt.`)) },
      { k: 'b) ρ gemessen', unit: 'g/cm³', v: rho, d: 2 },
      { k: 'c) ρ nach Etikett', unit: 'kg/dm³', v: SW[r.e[r.z]].rho, exakt: true, d: 2 },
      W('d) wirklich ist es', p.o[0], SW[r.x].name, r.o.map((x) => [SW[x].name, `${SW[x].name} hat ρ = ${fmt(SW[x].rho, 2)} kg/dm³. Gemessen sind ${fmt(rho, 2)}.`] as [string, string])),
    ];
  },
  fehler: (p) => {
    const r = REGAL[p.v], mm = m55(r), rho = mm[r.z] / r.V[r.z];
    return [
      { ask: 1, v: 1 / rho, msg: 'Umgekehrt geteilt. Dichte ist Masse durch Volumen.' },
      { ask: 1, v: rho * 1000, msg: 'Das sind kg/m³. Gefragt sind g/cm³.' },
      { ask: 2, v: SW[r.x].rho, msg: 'Das ist die Dichte des wirklichen Metalls. Gefragt ist der Stoff auf dem Etikett.' },
    ];
  },
  tipps: () => ['1 ml Wasser läuft über, also hat die Probe 1 cm³ Volumen.', 'ρ = m : V für alle vier Proben. 1 g/cm³ = 1 kg/dm³.', 'Vergleiche mit der Spalte «Dichte». Die Abweichung ist deutlich.'],
  loesung: (p) => {
    const r = REGAL[p.v], mm = m55(r), z = r.z;
    return [
      `${FOZ}${eq('ρ = m : V')}`,
      tab(['Etikett', 'ρ<br>gemessen', 'ρ Tabel-<br>lenbuch'], r.e.map((e, i) => [SW[e].name, i === z ? `<b>${fmt(mm[i] / r.V[i], 2)}</b>` : fmt(mm[i] / r.V[i], 2), fmt(SW[e].rho, 2)])),
      `a) Nur bei <b>${SW[r.e[z]].name}</b> passen die Werte nicht.`,
      `b) ${eq(`ρ = ${mm[z]} g : ${r.V[z]} cm³ = <b>${fmt(mm[z] / r.V[z], 2)} g/cm³</b>`)}`,
      `c) Tabellenbuch, ${SW[r.e[z]].name}: <b>${fmt(SW[r.e[z]].rho, 2)} kg/dm³</b>`,
      `d) ${fmt(mm[z] / r.V[z], 2)} passt zu <b>${SW[r.x].name}</b> (${fmt(SW[r.x].rho, 2)} kg/dm³).`,
      'Kleine Abweichungen bei den anderen Proben kommen vom Runden beim Wägen.',
    ];
  },
});

// ---------- wg56: Ofenkurve ----------
/** m in kg, P in W (nutzbare Wärmeleistung) */
export const OFEN: { x: StoffId; m: number; P: number; yMax: number; yS: number; o: StoffId[] }[] = [
  { x: 'Zn', m: 1.5, P: 250, yMax: 600, yS: 100, o: ['Sn', 'Pb', 'Al'] },
  { x: 'Sn', m: 4, P: 400, yMax: 400, yS: 50, o: ['Pb', 'Zn', 'Mg'] },
  { x: 'Pb', m: 6, P: 300, yMax: 500, yS: 100, o: ['Sn', 'Zn', 'Al'] },
];
export const w56 = (v: number) => {
  const k = OFEN[v], s = SW[k.x], T = s.schmelz!, t1 = (s.c * k.m * (T - 20)) / (k.P / 1000) / 60, dt = (s.q! * k.m) / (k.P / 1000) / 60;
  return { ...k, s, T, t1, dt, t2: t1 + dt, Q: s.q! * k.m, steig: (T - 20) / t1 };
};
const kurve56 = (v: number, loes: boolean) => {
  const w = w56(v), tE = Math.min(35, w.t2 + (w.yMax - w.T) / w.steig);
  return linien({
    titel: 'Temperatur im Schmelztiegel', h: 440,
    x: { max: 35, schritt: 5, zeichen: 't', einheit: 'min', teil: 5 }, y: { max: w.yMax, schritt: w.yS, zeichen: 'ϑ', einheit: '°C', teil: 5 },
    kurven: [{ pts: [[0, 20], [w.t1, w.T], [w.t2, w.T], [tE, w.T + w.steig * (tE - w.t2)]], farbe: C.V }],
    punkte: loes ? [{ x: w.t1, y: w.T, ablesen: true, farbe: C.R, t: '*Beginn', lage: 'ol' }, { x: w.t2, y: w.T, ablesen: 'x', farbe: C.R, t: '*alles flüssig', lage: 'ur' }] : [],
  });
};
const WG56: Task = task<{ v: number; o: number[][] }>({
  id: 'wg56', karte: 'physik', stufe: 3, familie: 'bild', title: 'Ofenkurve: Welches Metall schmilzt hier?', src: 'eigenes Diagramm, gerechnet mit Tabellenbuch S. 124–125',
  gen: erst({ v: 0, o: ord(4, 3) }, () => ({ v: pick([0, 1, 2]), o: ord(4, 3) })),
  draw: (p) => kurve56(p.v, false),
  text: (p) => { const k = OFEN[p.v]; return `In einem Tiegel liegen ${fmt(k.m, 1)} kg von einem reinen Metall. Der Ofen gibt ihm dauernd gleich viel Wärme: ${k.P} W. Ein Fühler misst die Temperatur. Wärmeverluste sind schon abgezogen. a) Bei welcher Temperatur schmilzt das Metall? b) Welches Metall ist es (Tabellenbuch, Schmelztemperatur)? c) Wie lange dauert das Schmelzen? d) Welche Wärme braucht das Schmelzen allein? e) Warum steigt die Temperatur beim Schmelzen nicht?`; },
  asks: (p) => {
    const w = w56(p.v);
    return [
      { k: 'a) Schmelztemperatur', unit: '°C', v: w.T, tol: 0.04, d: 0 },
      W('b) Metall', p.o[0], w.s.name, w.o.map((x) => [SW[x].name, `${SW[x].name} schmilzt bei ${fmt(SW[x].schmelz!, 1)} °C. Das passt nicht zum Diagramm.`] as [string, string])),
      { k: 'c) Dauer', unit: 'min', v: w.dt, tol: 0.1, d: 1 },
      { k: 'd) Wärme', unit: 'kJ', v: w.Q, tol: 0.1, d: 0 },
      W('e) Grund', p.o[1], 'Die Wärme löst den Verband der Atome', [['Die Wärme geht wieder aus dem Tiegel weg', 'Die Verluste sind schon abgezogen. Der Ofen heizt gleich weiter.'], ['Die Wärme verdampft das ganze Metall', 'Verdampfen kommt erst bei viel höherer Temperatur, beim Siedepunkt.']]),
    ];
  },
  fehler: (p) => {
    const w = w56(p.v);
    return [
      { ask: 2, v: w.t2, msg: 'Das ist die Zeit seit dem Einschalten. Gefragt ist nur die Dauer vom waagrechten Stück.' },
      { ask: 2, v: w.t1, msg: 'So lange dauert das Erwärmen bis zum Schmelzpunkt.' },
      { ask: 3, v: (w.Q * 1000) / 60 / 1000, msg: 'Zeit in Sekunden einsetzen: 1 min = 60 s. W ist J pro Sekunde.' },
      { ask: 3, v: w.Q * 1000, msg: 'Das sind J. Für kJ durch 1000 teilen.' },
    ];
  },
  tipps: () => ['Such das waagrechte Stück. Dort schmilzt das Metall.', 'Dauer = Ende minus Anfang vom waagrechten Stück.', 'Wärme = Leistung · Zeit: Q = P · t. Zeit in s, Resultat in J, dann : 1000.'],
  loesung: (p) => {
    const w = w56(p.v);
    return [
      `${FOZ}${eq('Q = P · t')}`,
      `a) Waagrechtes Stück bei etwa <b>${fmt(w.T, 0)} °C</b>.`,
      `b) Tabellenbuch: ${w.s.name} schmilzt bei ${fmt(w.T, 1)} °C. Es ist <b>${w.s.name}</b>.`,
      `c) Von etwa ${fmt(w.t1, 1)} min bis ${fmt(w.t2, 1)} min: ${eq(`t = <b>${fmt(w.dt, 1)} min</b>`)}`,
      `d) ${eq(`t = ${fmt(w.dt, 1)} min · 60 s/min = ${fmt(w.dt * 60, 0)} s`)}, ${eq(`Q = ${w.P} W · ${fmt(w.dt * 60, 0)} s = ${fmt(w.Q * 1000)} J = <b>${fmt(w.Q, 0)} kJ</b>`)}`,
      `Kontrolle mit der Schmelzwärme aus dem Tabellenbuch: ${eq(`Q = q · m = ${fmt(w.s.q!, 1)} kJ/kg · ${fmt(w.m, 1)} kg = ${fmt(w.Q, 0)} kJ`)}`,
      'e) <b>Die Wärme löst den Verband der Atome.</b> Erst wenn alles flüssig ist, steigt die Temperatur wieder.',
    ];
  },
  loesungsbild: (p) => kurve56(p.v, true),
});

// ---------- wg57: Platte mit Langloch, nur Text ----------
type P57 = { a: StoffId; b: StoffId; L: number; dt: number; o: number[][] };
const PAARE: [StoffId, StoffId][] = [['Al', 'St'], ['Cu', 'St'], ['Al', 'GJ']];
const NAME57: Partial<Record<StoffId, string>> = { Al: 'Aluminium', Cu: 'Kupfer', St: 'unlegiertem Stahl', GJ: 'Gusseisen' };
export const w57 = (p: P57) => { const A = SW[p.a].alpha!, B = SW[p.b].alpha!, da = A * p.L * p.dt, db = B * p.L * p.dt; return { A: A * 1e6, B: B * 1e6, da, db, x: da - db }; };
const WG57: Task = task<P57>({
  id: 'wg57', karte: 'physik', stufe: 3, familie: 'kette', title: 'Platte auf Rahmen: Wie lang muss das Langloch sein?', src: 'eigene Aufgabe, α nach Tabellenbuch S. 124–125',
  gen: erst<P57>({ a: 'Al', b: 'St', L: 1200, dt: 60, o: ord(3) }, () => { const [a, b] = pick(PAARE); return { a, b, L: pick([800, 1000, 1200, 1500]), dt: pick([40, 50, 60, 70]), o: ord(3) }; }),
  text: (p) => `Mach zuerst eine Skizze von oben. Eine lange Platte aus ${NAME57[p.a]} liegt auf einem Rahmen aus ${NAME57[p.b]}. Links hält eine Schraube die Platte fest (Fixpunkt). Rechts sitzt eine zweite Schraube im Rahmen, im Abstand ${l(`L = ${p.L} mm`)}. Dort hat die Platte ein Langloch, damit sie sich dehnen kann. Man montiert bei 20 °C. Im Betrieb werden Platte und Rahmen beide ${20 + p.dt} °C warm. Die Längenausdehnungskoeffizienten fehlen. Hol sie im Tabellenbuch (Stoffwerte von festen Stoffen). a) α der Platte in 10⁻⁶ 1/K? b) α des Rahmens in 10⁻⁶ 1/K? c) Um wie viel wird die Platte auf der Länge L länger? d) Um wie viel verschiebt sich das Langloch gegenüber der Schraube? e) Das Langloch ist nur so lang wie nötig. Wo muss die rechte Schraube bei der Montage sitzen?`,
  asks: (p) => {
    const w = w57(p);
    return [
      { k: 'a) α Platte', unit: '10⁻⁶ 1/K', v: w.A, exakt: true, d: 1 },
      { k: 'b) α Rahmen', unit: '10⁻⁶ 1/K', v: w.B, exakt: true, d: 1 },
      { k: 'c) Δl Platte', unit: 'mm', v: w.da, d: 2 },
      { k: 'd) Verschiebung', unit: 'mm', v: w.x, tol: 0.05, d: 2 },
      W('e) Schraube im Langloch', p.o[0], 'am Ende weg vom Fixpunkt', [['am Ende beim Fixpunkt', 'Die Platte wächst vom Fixpunkt weg. Das Lochende beim Fixpunkt würde sofort gegen die Schraube drücken.'], ['genau in der Mitte', 'Dann ist die Hälfte vom Langloch nutzlos. Die Platte wächst hier nur in eine Richtung.']]),
    ];
  },
  fehler: (p) => {
    const w = w57(p);
    return [
      { ask: 0, v: w.B, msg: 'Das ist der Rahmen. Gefragt ist zuerst die Platte.' },
      { ask: 0, v: w.A / 10, msg: 'Komma prüfen: 0,000 01 1/K = 10 · 10⁻⁶ 1/K.' },
      { ask: 2, v: (w.da * (20 + p.dt)) / p.dt, msg: 'Nimm die Temperaturdifferenz, nicht die Endtemperatur.' },
      { ask: 3, v: w.da, msg: 'Auch der Rahmen wird länger. Er nimmt die Schraube mit.' },
      { ask: 3, v: w.da + w.db, msg: 'Beide wachsen in die gleiche Richtung. Nimm den Unterschied.' },
    ];
  },
  tipps: () => ['Im Tabellenbuch steht z. B. 0,000 01 1/K. Das sind 10 · 10⁻⁶ 1/K.', 'Δl = α · L · Δϑ. L in mm einsetzen, dann kommt mm heraus.', 'Rechne beide Teile vom Fixpunkt aus. Die Schraube sitzt im Rahmen und wandert mit ihm.'],
  loesung: (p) => {
    const w = w57(p);
    return [
      `${FOZ}${eq('Δl = α · ' + l('L') + ' · Δϑ')}`,
      `a) ${SW[p.a].name}: ${eq(`α = ${fmt(SW[p.a].alpha!, 7)} 1/K = <b>${fmt(w.A, 1)} · 10⁻⁶ 1/K</b>`)}`,
      `b) ${SW[p.b].name}: ${eq(`α = ${fmt(SW[p.b].alpha!, 7)} 1/K = <b>${fmt(w.B, 1)} · 10⁻⁶ 1/K</b>`)}`,
      `c) ${eq(`Δϑ = ${20 + p.dt} °C − 20 °C = ${p.dt} K`)}, ${eq(`Δl = ${fmt(w.A, 1)} · 10⁻⁶ 1/K · ${p.L} mm · ${p.dt} K = <b>${fmt(w.da, 2)} mm</b>`)}`,
      `d) Rahmen: ${eq(`Δl = ${fmt(w.B, 1)} · 10⁻⁶ 1/K · ${p.L} mm · ${p.dt} K = ${fmt(w.db, 2)} mm`)}. Unterschied: ${eq(`${fmt(w.da, 2)} mm − ${fmt(w.db, 2)} mm = <b>${fmt(w.x, 2)} mm</b>`)}`,
      'e) Die Platte wächst vom Fixpunkt weg und nimmt das Langloch mit. Die Schraube sitzt darum am Anfang <b>am Ende weg vom Fixpunkt</b>. Warm steht sie am anderen Ende.',
    ];
  },
  loesungsbild: (p) => platteAufRahmen({ platte: `Platte: ${SW[p.a].name}`, rahmen: `Rahmen: ${SW[p.b].name}`, l: `L = ${p.L} mm`, dl: `Verschiebung ${fmt(w57(p).x, 2)} mm (warm)` }),
});

// ---------- wg58: Weg vom Erz zum Halbzeug selbst zeichnen, nur Text ----------
const WG58: Task = task<{ o: number[][] }>({
  id: 'wg58', karte: 'stahl', stufe: 2, familie: 'kette', title: 'Selber zeichnen: Vom Erz zum Halbzeug', src: 'eigene Aufgabe, Inhalt nach Fachkunde S. 345–348',
  gen: erst({ o: ord(4, 4, 4, 3) }, () => ({ o: ord(4, 4, 4, 3) })),
  text: () => 'Diese sieben Kästchen sind durcheinander: <b>Strangguss, Roheisen, Konverter oder Elektroofen, Walzen, Eisenerz und Koks, Nachbehandeln, Hochofen</b>. Zeichne sie in der richtigen Reihenfolge auf und verbinde sie mit Pfeilen. Schreib unter jedes Kästchen, was dort passiert oder entsteht. Beantworte dann die Fragen mit deiner Zeichnung. a) Was steht im 4. Kästchen? b) Was kommt direkt nach dem Nachbehandeln? c) In welchem Kästchen sinkt der Kohlenstoffgehalt am stärksten? d) Warum kommt das Roheisen nicht direkt ins Walzwerk?',
  asks: (p) => [
    W('a) 4. Kästchen', p.o[0], 'Konverter oder Elektroofen', [['Nachbehandeln', 'Das Nachbehandeln kommt einen Schritt später. Zuerst muss aus Roheisen Stahl werden.'], ['Roheisen', 'Das Roheisen steht im 3. Kästchen. Es kommt aus dem Hochofen.'], ['Strangguss', 'Gegossen wird erst, wenn der Stahl fertig behandelt ist.']]),
    W('b) nach dem Nachbehandeln', p.o[1], 'Strangguss', [['Walzen', 'Gewalzt werden erst die festen Stränge.'], ['Hochofen', 'Der Hochofen steht am Anfang. Dort entsteht das Roheisen.'], ['Konverter oder Elektroofen', 'Dort war der Stahl schon. Zurück geht es nicht.']]),
    W('c) Kohlenstoff sinkt', p.o[2], 'Konverter oder Elektroofen', [['Hochofen', 'Im Hochofen nimmt das Eisen Kohlenstoff aus dem Koks auf.'], ['Strangguss', 'Beim Giessen ändert sich die Form, nicht der Kohlenstoffgehalt.'], ['Walzen', 'Beim Walzen ändert sich die Form, nicht der Kohlenstoffgehalt.']]),
    W('d) Grund', p.o[3], 'Mit etwa 4 % Kohlenstoff ist es spröde', [['Mit etwa 4 % Kohlenstoff ist es zu weich', 'Umgekehrt: Viel Kohlenstoff macht das Eisen hart und spröde.'], ['Ohne jeden Kohlenstoff ist es zu weich', 'Roheisen hat viel Kohlenstoff, etwa 4 %. Der Koks bringt ihn hinein.']]),
  ],
  tipps: () => ['Beginne mit den Rohstoffen und höre mit dem Halbzeug auf.', 'Reduzieren gibt Roheisen. Frischen macht daraus Stahl.', 'Giessen kommt vor dem Walzen.'],
  loesung: () => [
    'Reihenfolge: Eisenerz und Koks → Hochofen → Roheisen → Konverter oder Elektroofen → Nachbehandeln → Strangguss → Walzen.',
    'a) Das 4. Kästchen ist <b>Konverter oder Elektroofen</b>. Dort wird gefrischt.',
    'b) Nach dem Nachbehandeln kommt der <b>Strangguss</b>.',
    'c) Beim Frischen verbrennt der Kohlenstoff mit Sauerstoff: <b>Konverter oder Elektroofen</b>.',
    'd) Roheisen hat etwa 4 % Kohlenstoff. <b>Es ist spröde</b> und würde beim Walzen reissen.',
    'Merke: Hochofen = Sauerstoff aus dem Erz weg. Konverter = Kohlenstoff aus dem Eisen weg.',
  ],
  loesungsbild: () => stahlweg(),
});

// ---------- wg59: elastisch oder plastisch, Messreihe ----------
const S59 = (Math.PI * 16) / 4;
type P59 = { L: number; n: number; r: number; o: number[][] };
export const w59 = (p: P59) => {
  const F = [1, 2, 3, 4, 5].slice(0, p.n + 1), el = F.map((x) => Math.round(((x * 1000 * p.L) / (210000 * S59)) * 100) / 100);
  return { F, el, voll: el.map((x, i) => (i === p.n ? x + p.r : x)) };
};
const WG59: Task = task<P59>({
  id: 'wg59', karte: 'mechanik', stufe: 1, familie: 'rechnen', title: 'Draht ziehen und loslassen', src: 'eigene Messreihe',
  gen: erst<P59>({ L: 2000, n: 4, r: 1.4, o: ord(3) }, () => ({ L: pick([1000, 1500, 2000]), n: pick([3, 4]), r: pick([1.4, 1.5, 1.6]), o: ord(3) })),
  text: (p) => {
    const w = w59(p), k = w.F.length - 1;
    return `Du ziehst an einem ${fmt(p.L / 1000, 1)} m langen Stahldraht mit d = 4 mm. Du misst die Verlängerung ΔL unter Last. Dann lässt du los und misst nochmals.${tab(['Last<br>in kN', 'ΔL in mm<br>unter Last', 'ΔL in mm<br>losgelassen'], w.F.map((x, i) => [String(x), fmt(w.voll[i], 2), i === k ? fmt(p.r, 2) : '0']))}a) Welche Last ist die grösste, bei der sich der Draht nur elastisch verformt? b) Wie heisst die Verformung, die am Schluss bleibt? c) Wie gross ist bei ${w.F[k]} kN der elastische Anteil? d) Wie viel länger wird der Draht bei 1,5 kN?`;
  },
  asks: (p) => {
    const w = w59(p), k = w.F.length - 1;
    return [
      { kind: 'choice', k: 'a) noch elastisch', opts: w.F.map((x) => `${x} kN`), a: k - 1, why: w.F.map((x, i) => (i === k - 1 ? undefined : i === k ? `Nach dem Loslassen bleiben ${fmt(p.r, 2)} mm. Das ist nicht mehr nur elastisch.` : 'Hier ist die Verformung elastisch, aber eine grössere Last geht auch noch.')) },
      W('b) bleibende Verformung', p.o[0], 'plastisch', [['elastisch', 'Elastisch heisst: Der Draht geht ganz zurück.'], ['spröde', 'Spröde ist ein Werkstoff, der ohne Verformung bricht. Dieser Draht wird länger.']]),
      { k: 'c) elastischer Anteil', unit: 'mm', v: w.el[k], d: 2 },
      { k: 'd) Verlängerung bei 1,5 kN', unit: 'mm', v: 1.5 * w.el[0], tol: 0.03, d: 2 },
    ];
  },
  fehler: (p) => {
    const w = w59(p), k = w.F.length - 1;
    return [
      { ask: 2, v: p.r, msg: 'Das ist der Teil, der bleibt. Elastisch ist der Teil, der zurückgeht.' },
      { ask: 2, v: w.voll[k], msg: 'Das ist die ganze Verlängerung. Zieh den bleibenden Teil ab.' },
      { ask: 3, v: (1.5 * w.voll[k]) / w.F[k], msg: 'Rechne mit einer Zeile, in der alles elastisch ist. Die letzte Zeile passt nicht.' },
    ];
  },
  tipps: () => ['Schau in die rechte Spalte: Wo steht zum ersten Mal nicht 0?', 'Ganze Verlängerung = elastischer Teil + bleibender Teil.', 'Im elastischen Bereich gilt: 1,5-mal so viel Last, 1,5-mal so viel Verlängerung.'],
  loesung: (p) => {
    const w = w59(p), k = w.F.length - 1;
    return [
      `${FOZ}${eq('elastischer Anteil = ganze Verlängerung − bleibende Verlängerung')}`,
      `a) Bis <b>${w.F[k - 1]} kN</b> geht der Draht ganz zurück (rechte Spalte 0).`,
      'b) Was bleibt, heisst <b>plastische</b> Verformung.',
      `c) ${eq(`${fmt(w.voll[k], 2)} mm − ${fmt(p.r, 2)} mm = <b>${fmt(w.el[k], 2)} mm</b>`)}`,
      `d) Pro 1 kN sind es ${fmt(w.el[0], 2)} mm: ${eq(`1,5 · ${fmt(w.el[0], 2)} mm = <b>${fmt(1.5 * w.el[0], 2)} mm</b>`)}`,
      'Auch ein plastisch verformter Draht federt noch ein Stück zurück. Das merkst du auch beim Blechbiegen.',
    ];
  },
  loesungsbild: (p) => {
    const w = w59(p), k = w.F.length - 1, y = w.voll[k];
    return linien({
      titel: 'Last und Verlängerung', h: 400,
      x: { max: y <= 4 ? 4 : 6, schritt: 1, zeichen: 'ΔL', einheit: 'mm' }, y: { max: 6, schritt: 1, zeichen: 'F', einheit: 'kN' },
      kurven: [{ pts: [[0, 0], ...w.F.map((x, i) => [w.voll[i], x] as [number, number])], farbe: C.L }, { pts: [[y, w.F[k]], [p.r, 0]], farbe: C.R, strich: true }],
      punkte: [...w.F.map((x, i) => ({ x: w.voll[i], y: x })), { x: p.r, y: 0, t: '*bleibt', lage: 'ol' as const, farbe: C.R }],
    });
  },
});

export const ABWECHSLUNG: Task[] = sauber([WG55, WG56, WG57, WG58, WG59]);
