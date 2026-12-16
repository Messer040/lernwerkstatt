// Bild-Erklärung Einfache Maschinen: eigene Schritte mit Prinzipbildern, danach der Lösungsweg der Aufgabe.
// Formelzeichen wie Tabellenbuch Metall S. 36 und Rechenbuch Metall S. 91, 94.
import type { ErklEigen, Schritt, Task } from '../../../core/types';
import { C, blatt, el, kraft, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { f, l, v as w } from '../../../core/text';
import { ebene, kwDiagramm, rolle } from './bilder';

const T = { 'font-size': 20, 'font-weight': 600 };

/** Flaschenzug: Die Last steigt um h. Jeder der n Stränge wird um h kürzer, rechts liegt das herausgezogene Seil. */
export function seilWeg(n: number, weg = 's_1') {
  const h = Math.min(56, 208 / n), s = blatt(320, 'Seilweg am Flaschenzug');
  const x0 = 190, b = 130, yo = 50, yu = 250;
  const block = (y: number, o = {}) => s.append(el('rect', { x: x0 - 14, y, width: b + 28, height: 24, rx: 7, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5, ...o }));
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? x0 + b / 2 : x0 + (i * b) / (n - 1);
    line(s, x, yo + 24, x, yu - h, { stroke: '#444', 'stroke-width': 2.5 });
    line(s, x, yu - h + 24, x, yu, { stroke: C.L, 'stroke-width': 6, opacity: 0.55 });
  }
  block(yo);
  block(yu, { fill: 'none', 'stroke-dasharray': '5 4' });
  block(yu - h);
  massV(s, yu - h, yu, x0 - 40, '', x0 - 18);
  txt(s, x0 - 54, yu - h / 2 + 7, 'h', { ...T, fill: C.L, 'text-anchor': 'end' });
  const xr = 420, y1 = yu + 24;
  for (let i = 0; i < n; i++) {
    const y = y1 - (i + 1) * h;
    line(s, xr, y + h - 2, xr, y + 2, { stroke: C.L, 'stroke-width': 8, opacity: i % 2 ? 0.4 : 0.8 });
  }
  massV(s, y1 - n * h, y1, xr + 34, '', xr + 10);
  txt(s, xr + 46, y1 - (n * h) / 2 + 7, n === 1 ? `${weg} = h` : `${weg} = ${n} · h`, { ...T, fill: C.L });
  txt(s, x0 + b / 2, yo - 14, `${n} ${n === 1 ? 'Strang' : 'Stränge'}`, { ...T, fill: C.L, 'text-anchor': 'middle' });
  txt(s, xr, y1 + 28, 'Zugseil', { ...T, fill: C.L, 'text-anchor': 'middle' });
  return s;
}

/** Keil: Weg s_1 in Schubrichtung, Hub h quer dazu, Winkel β an der Spitze. */
export function keilWeg() {
  const s = blatt(250, 'Wege am Keil'), x = 130, y = 150, L = 330, H = 88;
  s.append(el('polygon', { points: `${x},${y} ${x + L},${y} ${x + L},${y - H}`, fill: '#f0c987', stroke: '#8a6a3a', 'stroke-width': 2 }));
  s.append(el('path', { d: `M${x + 120},${y} A120,120 0 0 0 ${x + 120 * Math.cos(Math.atan2(H, L))},${y - 120 * Math.sin(Math.atan2(H, L))}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  txt(s, x + 132, y - 8, 'β', T);
  massH(s, x, x + L, y + 46, 's_1 (Weg des Keils)', y + 4);
  massV(s, y - H, y, x + L + 40, 'h (Hub)', x + L + 4);
  return s;
}

/** Schraube: links die Spindel mit einem Gewindegang, rechts der abgewickelte Gang als schiefe Ebene. */
export function gewindeAbwicklung() {
  const s = blatt(290, 'Gewindegang abgewickelt'), x = 80, b = 90, P = 62, y = 60;
  s.append(el('rect', { x, y: 30, width: b, height: 190, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  for (let i = 0; i < 3; i++) {
    const yy = y + i * P, hell = i === 1;
    if (i < 2) line(s, x, yy + P, x + b, yy + P / 2, { stroke: hell ? C.F : C.STAHLRAND, 'stroke-width': hell ? 5 : 2.5 });
    if (i < 2) line(s, x + b, yy + P / 2, x, yy, { stroke: hell ? C.F : C.STAHLRAND, 'stroke-width': hell ? 3 : 1.5, 'stroke-dasharray': '6 4' });
  }
  massV(s, y + P, y + 2 * P, x - 26, 'P', x - 4);
  const X = 250, Y = y + 2 * P, B = 250;
  [Y, Y - P].forEach((q) => line(s, x + b + 6, q, q === Y ? X - 8 : X + B, q, { stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '4 4' }));
  s.append(el('polygon', { points: `${X},${Y} ${X + B},${Y} ${X + B},${Y - P}`, fill: ref(s, 'hat'), stroke: '#555' }));
  line(s, X, Y, X + B, Y - P, { stroke: C.F, 'stroke-width': 5 });
  massH(s, X, X + B, Y + 46, '1 Umfang', Y + 4);
  massV(s, Y - P, Y, X + B + 36, 'P', X + B + 4);
  txt(s, X + B / 2, Y - P - 44, '1 Gang, abgewickelt', { ...T, 'text-anchor': 'middle' });
  return s;
}

/** Hand läuft auf dem Kreis mit Radius l, die Spindel steigt dabei um P. Ansicht von oben. */
export function handKreis() {
  const s = blatt(300, 'Weg der Hand bei einer Umdrehung'), cx = 250, cy = 150, r = 112;
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.L, 'stroke-width': 3, 'stroke-dasharray': '10 6' }));
  line(s, cx, cy, cx + r, cy, { stroke: '#555', 'stroke-width': 11 });
  s.append(el('circle', { cx, cy, r: 18, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  txt(s, cx + 62, cy + 30, 'l', { ...T, fill: C.L, 'text-anchor': 'middle' });
  kraft(s, cx + r, cy - 2, cx + r, cy - 76, 'F_1', cx + r + 14, cy - 50);
  txt(s, cx + r + 26, cy + 60, 's_1 = 2 · π · l', { ...T, fill: C.L });
  txt(s, cx, cy + 62, 'Spindel', { ...T, 'text-anchor': 'middle' });
  return s;
}

type Z = { F: string; s: string };
const kw = (n: number, z: Z, F2 = 'F_G', s1 = z.s) => () => kwDiagramm({ F1: 1, s1: n, F2: n, s2: 1 }, { F1: z.F, s1, F2, s2: 'h', W1: `W_1 = ${z.F} · ${z.s}`, W2: `W_2 = ${F2} · h` });
const GOLD = (z: Z, F2 = 'F_G') => `Goldene Regel (ohne Reibung): Beide Rechtecke sind gleich gross. ${w(`${z.F} · ${z.s} = ${F2} · h`)}. Kleine Kraft heisst langer Weg.`;

const rollen = (typ: 'fest' | 'lose' | 'zug', n: number, z: Z): Schritt[] => (typ === 'fest'
  ? [
    { cap: `Die feste Rolle hängt an der Decke. Die Last hängt nur an ${l('einem Strang')} (blau).`, bild: () => rolle({ typ, F: z.F, FG: 'F_G', hl: true }) },
    { cap: `Ziehst du ${l('1 m')} Seil, steigt die Last um ${l('1 m')}. Darum ist ${f(`${z.F} = F_G`)}. Die Rolle ändert nur die Richtung.`, bild: () => seilWeg(1, z.s) },
  ]
  : [
    { cap: `Zähle die ${l('tragenden Stränge')} (blau). ${typ === 'lose' ? 'Das Zugseil zieht hier nach oben und trägt mit, es zählt also auch.' : 'Das Zugseil nach unten zählt nicht.'} Hier sind es n = ${n}.`, bild: () => rolle({ typ, n, F: z.F, FG: 'F_G', hl: true, anzahl: false }) },
    { cap: `Die Last verteilt sich auf ${n} Stränge. Jeder trägt gleich viel, also ist die Zugkraft ohne Reibung ${f(`1/${n}`)} der ganzen Last.`, bild: () => rolle({ typ, n, F: z.F, FG: 'F_G', hl: true, anzahl: false }) },
    { cap: `Steigt die Last um ${l('h')}, wird jeder Strang um ${l('h')} kürzer. Du ziehst also ${l(`${n} · h`)} Seil heraus.`, bild: () => seilWeg(n, z.s) },
    { cap: GOLD(z), bild: kw(n, z, 'F_G', `${n} · h`) },
  ]);
const rampe = (z: Z): Schritt[] => [
  { cap: `Auf der schiefen Ebene legst du den langen Weg ${l(z.s)} zurück. Die Last steigt dabei nur um ${l('h')}.`, bild: () => ebene({ al: 25 }, { F: z.F, h: 'h', l: z.s }) },
  { cap: GOLD(z), bild: kw(3, z) },
];
const ZERLEGT: Schritt[] = [
  { cap: `Prinzip: Das Gewicht ${f('F_G')} wirkt immer senkrecht nach unten, auch auf der Schräge.`, bild: () => ebene({ al: 25 }, { al: 'α' }) },
  { cap: `Zerlege ${f('F_G')}: ${f('F_H')} zieht die Ebene hinunter (sin α), ${f('F_N')} drückt rechtwinklig auf die Ebene (cos α).`, bild: () => ebene({ al: 25 }, { comp: [60, 70], al: 'α' }) },
];
const KEIL: Schritt[] = [
  { cap: `Der Keil ist eine bewegte schiefe Ebene. Er läuft um ${l('s_1')} vor und schiebt das andere Teil um ${l('h')} zur Seite.`, bild: keilWeg },
  { cap: `Im Dreieck liegt ${l('h')} gegenüber von β und ${l('s_1')} daneben. Darum gilt h = s_1 · tan β.`, bild: keilWeg },
  { cap: GOLD({ F: 'F_1', s: 's_1' }, 'F_2'), bild: kw(3, { F: 'F_1', s: 's_1' }, 'F_2') },
];
const SCHRAUBE: Schritt[] = [
  { cap: `Wickelst du einen Gewindegang ab, siehst du eine schiefe Ebene. Bei einer Umdrehung steigt sie um die Steigung ${l('P')}.`, bild: gewindeAbwicklung },
  { cap: `Die Hand läuft bei einer Umdrehung auf einem Kreis: ${l('s_1 = 2 · π · l')}. Beim Handrad ist das ${l('π · d')}.`, bild: handKreis },
  { cap: `Goldene Regel für eine Umdrehung (ohne Reibung): ${w('F_1 · 2 · π · l = F_2 · P')}. Langer Handweg, kleiner Spindelweg, darum grosse Kraft.`, bild: handKreis },
];

const N: Z = { F: 'F_1', s: 's_1' }, K: Z = { F: 'F', s: 's' };
/** Aufgabe → Prinzipschritte. Fehlt eine Aufgabe, bekommt sie die Standard-Erklärung. */
const PLAN: Record<string, (p: any) => Schritt[]> = {
  m1: () => rollen('fest', 1, N), m2: () => rollen('lose', 2, N),
  m33: (p) => rollen('zug', 2 * p.r, K), m34: (p) => rollen('zug', p.n, K), m35: () => rollen('lose', 2, K), m42: (p) => rollen('zug', p.n, K),
  m7: () => rollen('zug', 3, N).map((x, i) => (i ? x : { ...x, cap: `Beispiel mit 3 Strängen: Nur die ${l('tragenden Stränge')} (blau) zählen. Das Zugseil nach unten zählt nicht.` })),
  m37: () => [KEIL[0], { cap: GOLD(K), bild: kw(3, K) }].map((x, i) => (i ? x : { ...x, cap: `Der Stellkeil ist eine bewegte schiefe Ebene. Er läuft um s vor (im Bild ${l('s_1')}) und hebt die Last um ${l('h')}.` })),
  m17: () => [...rampe(N), ...ZERLEGT], m36: () => rampe(K),
};
for (const id of ['m3', 'm4', 'm5', 'm6', 'm8', 'm9']) PLAN[id] = (p) => rollen('zug', p.n, N);
for (const id of ['m10', 'm13', 'm14', 'm15', 'm16', 'm18', 'm19', 'm20']) PLAN[id] = () => rampe(N);
for (const id of ['m11', 'm12', 'm38', 'm39', 'm40', 'm41']) PLAN[id] = () => ZERLEGT;
for (const id of ['m21', 'm22', 'm23']) PLAN[id] = () => KEIL;
for (const id of ['m24', 'm25', 'm26', 'm27', 'm28', 'm29', 'm30', 'm31', 'm32']) PLAN[id] = () => SCHRAUBE;
// Abzieher: zwei Hände ziehen am Querhebel, jede mit F_1
for (const id of ['m26', 'm31']) PLAN[id] = () => [...SCHRAUBE, { cap: `Hier ziehen ${f('zwei Hände')}, jede mit F_1. Beide verrichten Arbeit: ${w('2 · F_1 · 2 · π · l = F_2 · P')}.`, bild: handKreis }];
export const MIT_PRINZIP = Object.keys(PLAN);

const UM: [RegExp, Omit<ErklEigen, 'schritte'>][] = [
  [/^m([1-9]|3[345]|42)$/, { alltag: 'Storen hochziehen: Mit mehr Rollen geht es leichter, aber du ziehst viel mehr Schnur durch die Hand.', falle: 'Falsch zählen. Es zählen nur Stränge, an denen die Last hängt. Ein Zugseil nach unten trägt nicht, ein Zugseil nach oben (lose Rolle) trägt mit.', test: 'n tragende Stränge: Kraft durch n, Seilweg mal n. Die Arbeit bleibt gleich.' }],
  [/^m(2[123]|37)$/, { alltag: 'Ein Türkeil: Du schiebst ihn leicht unter die Tür, er drückt sehr stark nach oben.', falle: 'tan β und sin β verwechseln. Beim Keil sind s_1 und h die Katheten, darum tan β.', test: 'Schlanker Keil (kleines β): kleiner Hub, grosse Kraft.' }],
  [/^m(2[4-9]|3[012])$/, { alltag: 'Ein Wagenheber: Du kurbelst lange, das Auto steigt nur wenig. Dafür reicht deine Handkraft.', falle: 'Durchmesser und Radius verwechseln. Mit Hebellänge l: 2 · π · l. Mit Handrad d: π · d.', test: 'Eine Umdrehung: Hand macht einen Kreis, Spindel steigt um P. F_1 · 2 · π · l = F_2 · P.' }],
];

/** Eigene Bild-Erklärung: Aufgabenbild, Prinzipschritte, dann jeder Lösungsschritt. */
export function mitPrinzip(ts: Task[]): Task[] {
  return ts.map((t) => {
    const plan = PLAN[t.id];
    if (!plan) return t;
    const um = UM.find(([r]) => r.test(t.id))?.[1] ?? {};
    return {
      ...t,
      erklaerung: (p: unknown): ErklEigen => {
        const bild = t.draw ? () => t.draw!(p) : undefined, loes = t.loesung(p);
        return {
          ...um,
          schritte: [
            { cap: 'Lies zuerst das Bild der Aufgabe. Was ist gegeben? Was ist gesucht?', bild },
            ...plan(p),
            ...loes.map((cap, i) => ({ cap, bild: i === loes.length - 1 && t.loesungsbild ? () => t.loesungsbild!(p) : bild })),
          ],
        };
      },
    };
  });
}
