// a31–a35: Abgleich mit dem Arbeitsbuch Physik 2018, 2.1.1 (S. 14–18), 22.12.2026. Eigene Texte und Bilder.
// Test: tests/kraefte-ap-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq, f, r } from '../../../core/text';
import { kraefteplan } from '../../../core/draw/svg';
import { erst } from '../../../core/erst';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ', OHNE = 'Formel ohne Zahlen: ';
const rad = (a: number) => (a * Math.PI) / 180, grad = (x: number) => (x * 180) / Math.PI;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- a31: Spannrolle, aus der Riemenkraft zur Andruckkraft ----------
interface P31 { F: number; al: number; be: number; o: number[][] }
const A31 = task<P31>({
  id: 'a31', karte: 'winkel', stufe: 3, familie: 'umgekehrt', title: 'Spannrolle: Wie stark und wohin drücken?', src: `${AP}15/15`,
  gen: erst({ F: 240, al: 45, be: 75, o: ord(4) }, () => ({ F: rng(150, 400, 10), al: pick([30, 35, 40, 45]), be: pick([55, 60, 65, 70, 75]), o: ord(4) })),
  draw: (p) => B.spannrolle(p),
  loesungsbild: (p) => B.spannrolle(p, { kraefte: `F_r = ${fmt(2 * p.F * Math.cos(rad((p.al + p.be) / 2)))} N` }),
  text: (p) => `Eine Spannrolle drückt von aussen auf den Riemen. Im Riemen soll überall die Zugkraft ${f(`F_1 = F_2 = ${p.F} N`)} wirken. Der Riemen läuft über der Rolle ${p.al}° und unter der Rolle ${p.be}° geneigt zur Waagrechten nach links weg. a) Welchen Winkel γ bilden die zwei Riemenkräfte an der Rolle? b) Mit welcher Kraft F_r muss die Rolle drücken? c) In welche Richtung? d) Wie gross ist der Winkel δ dieser Kraft zur Waagrechten?`,
  asks: (p) => [
    { k: 'a) γ', unit: '°', v: p.al + p.be },
    { k: 'b) F_r', unit: 'N', v: 2 * p.F * Math.cos(rad((p.al + p.be) / 2)) },
    W('c) Richtung', p.o[0], 'nach rechts und leicht nach oben', [
      ['nach rechts und leicht nach unten', 'Das untere Trum ist steiler. Es zieht die Rolle stärker nach unten als das obere nach oben. Dagegen muss man nach oben drücken.'],
      ['nach links und leicht nach oben', 'Nach links ziehen schon die zwei Riemenkräfte. Die Rolle muss dagegen halten.'],
      ['nach links und leicht nach unten', 'So zieht der Riemen an der Rolle. Die Andruckkraft ist die Gegenkraft dazu.'],
    ]),
    { k: 'd) δ', unit: '°', v: (p.be - p.al) / 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: 180 - p.al - p.be, msg: 'Beide Trume laufen nach links weg, eines nach oben, eines nach unten. Dazwischen liegt die Waagrechte: Winkel zusammenzählen.' },
    { ask: 0, v: p.be - p.al, msg: 'Ein Trum geht nach oben, eines nach unten. Die Winkel zusammenzählen, nicht abziehen.' },
    { ask: 1, v: 2 * p.F, msg: '2 · F gilt nur, wenn beide Trume parallel laufen (γ = 0°).' },
    { ask: 1, v: 2 * p.F * Math.sin(rad((p.al + p.be) / 2)), msg: 'Die Teilkraft längs der Winkelhalbierenden rechnest du mit dem Cosinus von γ : 2.' },
    { ask: 3, v: p.be - p.al, msg: 'Die Resultierende liegt auf der Winkelhalbierenden. Den Unterschied noch halbieren.' },
    { ask: 3, v: (p.al + p.be) / 2, msg: 'Das ist γ : 2, der Winkel zwischen F_r und einem Trum. Gefragt ist der Winkel zur Waagrechten.' },
  ],
  tipps: () => ['An der Rolle ziehen zwei gleich grosse Kräfte, je eine in Richtung Trum. Die Rolle hält dagegen.', 'γ = Neigung oben + Neigung unten.', 'Gleich grosse Kräfte: F_r = 2 · F · cos(γ : 2). F_r liegt auf der Winkelhalbierenden.'],
  loesung: (p) => {
    const g = p.al + p.be, F = 2 * p.F * Math.cos(rad(g / 2));
    return [
      `${OHNE}${eq(`${r('F_r')} = 2 · ${f('F')} · cos(γ : 2)`)}`,
      `a) ${eq(`γ = ${p.al}° + ${p.be}° = <b>${g}°</b>`)}`,
      `b) ${eq(`${r('F_r')} = 2 · ${p.F} N · cos ${fmt(g / 2)}° = ${r(`<b>${fmt(F)} N</b>`)}`)}`,
      ...(g === 120 ? ['Bei γ = 120° ist das Kräftedreieck gleichseitig: F_r ist gleich gross wie die Riemenkraft.'] : []),
      'c) Der Riemen zieht die Rolle nach links und leicht nach unten. Die Rolle drückt genau dagegen: nach rechts und leicht nach oben.',
      `d) Die Winkelhalbierende liegt bei ${eq(`δ = (${p.be}° − ${p.al}°) : 2 = <b>${fmt((p.be - p.al) / 2)}°</b>`)} zur Waagrechten.`,
    ];
  },
});

// ---------- a32: drei Kräfte im Gleichgewicht, nur Beträge ----------
interface P32 { F1: number; F2: number; F3: number }
/** Winkel zwischen zwei Kräften a und b, wenn c das Dreieck schliesst. */
export const winkelZwischen = (a: number, b: number, c: number) => 180 - grad(Math.acos((a * a + b * b - c * c) / (2 * a * b)));
const A32 = task<P32>({
  id: 'a32', karte: 'winkel', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Drei Seile im Gleichgewicht: nur die Kräfte sind bekannt', src: `${AP}15/17`,
  gen: erst({ F1: 100, F2: 120, F3: 140 }, () => { const k = pick([1, 2, 5]), [a, b, c] = pick([[100, 120, 150], [80, 100, 120], [90, 110, 130], [70, 90, 120], [60, 80, 90]]); return { F1: a * k, F2: b * k, F3: c * k }; }),
  text: (p) => `Drei Seile ziehen in einer Ebene an einem Ring. Der Ring bleibt in Ruhe. Drei Kraftmesser zeigen ${f(`F_1 = ${p.F1} N`)}, ${f(`F_2 = ${p.F2} N`)} und ${f(`F_3 = ${p.F3} N`)}. Die Winkel hat niemand gemessen. Mach zuerst eine Skizze vom Krafteck. Welche Winkel bilden am Ring a) F_1 und F_2, b) F_1 und F_3, c) F_2 und F_3?`,
  asks: (p) => [
    { k: 'a) Winkel F_1, F_2', unit: '°', v: winkelZwischen(p.F1, p.F2, p.F3) },
    { k: 'b) Winkel F_1, F_3', unit: '°', v: winkelZwischen(p.F1, p.F3, p.F2) },
    { k: 'c) Winkel F_2, F_3', unit: '°', v: winkelZwischen(p.F2, p.F3, p.F1) },
  ],
  fehler: (p) => {
    const w = [winkelZwischen(p.F1, p.F2, p.F3), winkelZwischen(p.F1, p.F3, p.F2), winkelZwischen(p.F2, p.F3, p.F1)];
    return w.map((x, i) => ({ ask: i, v: 180 - x, msg: 'Das ist der Winkel im Krafteck. Am Ring beginnen beide Kräfte im selben Punkt: 180° minus diesen Winkel.' }));
  },
  tipps: () => ['Gleichgewicht: Die drei Pfeile aneinandergereiht geben ein geschlossenes Dreieck.', 'Vom Dreieck kennst du alle drei Seiten. Cosinussatz nach dem Winkel umstellen.', 'Im Dreieck hängt F_2 an der Spitze von F_1. Der Winkel zwischen den Kräften am Ring ist darum 180° − Dreieckswinkel. Alle drei zusammen geben 360°.'],
  loesung: (p) => {
    const z = (n: string, a: number, b: number, c: number, A: string, B2: string, C2: string) => {
      const w = winkelZwischen(a, b, c);
      return `${n}) ${eq(`cos ε = (${A}² + ${B2}² − ${C2}²) : (2 · ${A} · ${B2}) = (${a}² + ${b}² − ${c}²) : (2 · ${a} · ${b})`)}, ${eq(`ε = ${fmt(180 - w)}°`)}. Am Ring: ${eq(`180° − ${fmt(180 - w)}° = <b>${fmt(w, 1)}°</b>`)}`;
    };
    return [
      `${OHNE}${eq('cos ε = (F_1² + F_2² − F_3²) : (2 · F_1 · F_2)')}, Winkel am Ring = 180° − ε`,
      z('a', p.F1, p.F2, p.F3, 'F_1', 'F_2', 'F_3'), z('b', p.F1, p.F3, p.F2, 'F_1', 'F_3', 'F_2'), z('c', p.F2, p.F3, p.F1, 'F_2', 'F_3', 'F_1'),
      'Kontrolle: Die drei Winkel am Ring geben zusammen 360°.',
    ];
  },
  loesungsbild: (p) => {
    const a2 = 180 - (180 - winkelZwischen(p.F1, p.F2, p.F3));
    return B.geschlossen(kraefteplan([{ F: p.F1, a: 0, lab: `F_1` }, { F: p.F2, a: a2, lab: `F_2` }, { F: p.F3, a: a2 + winkelZwischen(p.F2, p.F3, p.F1), lab: `F_3` }], { R: false, titel: 'Krafteck: geschlossen, Resultierende null' }));
  },
});

// ---------- a33: Masten, Zug, Druck oder Biegung ----------
type Art = 'zug' | 'druck' | 'biegung';
interface P33 { F: number; arten: Art[]; o: number[][] }
const ART: Record<Art, string> = { zug: 'Zug', druck: 'Druck', biegung: 'Biegung' };
const WARUM: Record<Art, string> = { zug: 'Die Kraft zieht längs des Masts nach oben. Er wird gestreckt: Zug.', druck: 'Die Kraft drückt längs des Masts nach unten. Er wird gestaucht: Druck.', biegung: 'Die Kraft wirkt quer zum Mast, oben, weit weg vom Boden. Er wird krumm: Biegung.' };
const A33 = task<P33>({
  id: 'a33', karte: 'linie', stufe: 1, familie: 'bild', title: 'Drei Masten, gleiche Kraft: Zug, Druck oder Biegung?', src: `${AP}14/1, 14/2`,
  gen: () => ({ F: pick([80, 100, 150, 250]), arten: mischen<Art>(['zug', 'druck', 'biegung']), o: ord(4, 4, 4, 4) }),
  draw: (p) => B.masten(p),
  loesungsbild: (p) => B.masten(p, true),
  text: (p) => `Drei gleiche Rohrmasten sind im Boden befestigt. An jedem wirkt oben eine Kraft von ${f(`F = ${p.F} N`)}. a) bis c) Wie wird jeder Mast hauptsächlich beansprucht? d) Der Betrag ist überall gleich. Warum ist die Wirkung trotzdem verschieden?`,
  asks: (p) => [
    ...p.arten.map((a, i) => W(`${'abc'[i]}) Mast ${i + 1}`, p.o[i], ART[a], (['Zug', 'Druck', 'Biegung', 'Torsion'].filter((x) => x !== ART[a])).map((x) => [x, x === 'Torsion' ? 'Torsion braucht ein Drehmoment um die Längsachse. Hier dreht nichts.' : WARUM[a]] as [string, string]))),
    W('d) Grund', p.o[3], 'Die Kräfte haben verschiedene Richtungen', [
      ['Die Kräfte haben verschiedene Einheiten', 'Alle drei Kräfte sind in N angegeben.'],
      ['Die Masten haben verschiedene Gewichte', 'Die Masten sind gleich.'],
      ['Die Kräfte haben verschiedene Beträge', `Der Betrag ist überall ${p.F} N.`],
    ]),
  ],
  tipps: () => ['Eine Kraft hat Betrag, Richtung und Angriffspunkt. Alle drei bestimmen die Wirkung.', 'Längs des Masts: Zug oder Druck. Quer zum Mast: Biegung.', 'Zeigt der Pfeil vom Mast weg oder auf den Mast zu?'],
  loesung: (p) => [...p.arten.map((a, i) => `${'abc'[i]}) Mast ${i + 1}: ${WARUM[a]}`), 'd) Eine Kraft ist ein Vektor. Neben dem Betrag zählen Richtung und Angriffspunkt.'],
});

// ---------- a34: räumliche Resultierende ----------
interface P34 { Fc: number; Ff: number; Fp: number } // F_c in kN, F_f und F_p in N
export const raum = (...x: number[]) => Math.hypot(...x);
const A34 = task<P34>({
  id: 'a34', karte: 'rechtwinklig', stufe: 2, familie: 'rechnen', title: 'Drehmeissel: drei Kräfte im Raum', src: `${AP}16/21`,
  gen: erst({ Fc: 6, Ff: 1500, Fp: 800 }, () => ({ Fc: rng(2, 7, 0.5), Ff: rng(900, 2200, 100), Fp: rng(500, 1200, 50) })),
  draw: (p) => B.drehmeissel({ Fc: `F_c = ${fmt(p.Fc)} kN`, Ff: `F_f = ${p.Ff} N`, Fp: `F_p = ${p.Fp} N` }),
  loesungsbild: (p) => B.drehmeissel({ Fc: 'F_c', Ff: 'F_f', Fp: 'F_p', Fr: `F_r = ${fmt(raum(p.Fc, p.Ff / 1000, p.Fp / 1000), 2)} kN` }),
  text: (p) => `Beim Längsdrehen messen drei Kraftmessdosen die Kräfte auf den Drehmeissel: Schnittkraft ${f(`F_c = ${fmt(p.Fc)} kN`)}, Vorschubkraft ${f(`F_f = ${p.Ff} N`)} und Passivkraft ${f(`F_p = ${p.Fp} N`)}. Jede steht rechtwinklig auf den zwei anderen. a) Wie gross ist die Resultierende aus F_f und F_p? b) Wie gross ist die gesamte Zerspankraft F_r?`,
  asks: (p) => [
    { k: 'a) F_fp', unit: 'N', v: raum(p.Ff, p.Fp) },
    { k: 'b) F_r', unit: 'kN', v: raum(p.Fc, p.Ff / 1000, p.Fp / 1000), d: 2, tol: 0.01 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.Ff + p.Fp, msg: 'Die Kräfte stehen rechtwinklig. Nicht zusammenzählen, sondern Pythagoras.' },
    { ask: 1, v: p.Fc + (p.Ff + p.Fp) / 1000, msg: 'Die Kräfte stehen rechtwinklig. Quadrieren, zusammenzählen, Wurzel ziehen.' },
    { ask: 1, v: raum(p.Fc, p.Ff, p.Fp), msg: 'F_c steht in kN, die anderen in N. Zuerst alles in die gleiche Einheit.' },
    { ask: 1, v: p.Fc + raum(p.Ff, p.Fp) / 1000, msg: 'Auch F_c steht rechtwinklig auf der Resultierenden aus a). Nochmals Pythagoras.' },
  ],
  tipps: () => ['Zwei Kräfte zuerst: F_f und F_p liegen in der waagrechten Ebene und stehen rechtwinklig.', 'Diese Resultierende steht rechtwinklig auf F_c. Also nochmals Pythagoras.', 'Kurz: F_r = √(F_c² + F_f² + F_p²). Alle Werte in kN.'],
  loesung: (p) => {
    const h = raum(p.Ff, p.Fp);
    return [
      `${OHNE}${eq(`${r('F_r')} = √(${f('F_c')}² + ${f('F_f')}² + ${f('F_p')}²)`)}`,
      `a) ${eq(`${r('F_fp')} = √(${p.Ff}² + ${p.Fp}²) N = ${r(`<b>${fmt(h)} N</b>`)}`)} = ${fmt(h / 1000, 2)} kN`,
      `b) ${eq(`${r('F_r')} = √(${fmt(p.Fc)}² + ${fmt(p.Ff / 1000)}² + ${fmt(p.Fp / 1000)}²) kN = ${r(`<b>${fmt(raum(p.Fc, h / 1000), 2)} kN</b>`)}`)}`,
      `F_r ist nur wenig grösser als F_c. Die kleinen Kräfte zählen im Quadrat fast nichts.`,
    ];
  },
});

// ---------- a35: Leitungsmast, drei Leitungen als Tabelle ----------
interface P35 { F1: number; F2: number; a2: number; F3: number; a3: number; o: number[][] }
export const r35 = (p: Omit<P35, 'o'>) => {
  const x = p.F1 - p.F2 * Math.cos(rad(p.a2)) - p.F3 * Math.cos(rad(p.a3)), y = p.F3 * Math.sin(rad(p.a3)) - p.F2 * Math.sin(rad(p.a2));
  return { x, y, F: Math.hypot(x, y) };
};
const vz = (x: number) => fmt(x, 1).replace('-', '−');
const A35 = task<P35>({
  id: 'a35', karte: 'komponenten', stufe: 3, familie: 'kette', title: 'Leitungsmast von oben: drei Leitungen aus der Tabelle', src: `${AP}16/18`,
  gen: erst({ F1: 640, F2: 350, a2: 45, F3: 400, a3: 30, o: ord(4) }, () => {
    for (;;) {
      const p = { F1: rng(400, 900, 20), F2: rng(250, 600, 10), a2: pick([25, 30, 40, 45, 50, 60]), F3: rng(250, 600, 10), a3: pick([20, 30, 35, 45, 55, 60]) };
      const q = r35(p);
      if (Math.abs(q.x) > 40 && Math.abs(q.y) > 40) return { ...p, o: ord(4) };
    }
  }),
  text: (p) => `Von einem Leitungsmast gehen drei Leitungen weg. Die Tabelle beschreibt die Zugkräfte in der Draufsicht. Mach selbst eine Skizze mit x-Achse (nach rechts +) und y-Achse (nach oben +). Winkel = spitzer Winkel zur x-Achse.${tab(['Kraft', 'Betrag', 'Richtung', 'Winkel'], [['F_1', `${p.F1} N`, 'nach rechts', '0°'], ['F_2', `${p.F2} N`, 'links unten', `${p.a2}°`], ['F_3', `${p.F3} N`, 'links oben', `${p.a3}°`]].map((z) => [z[0].replace(/_(\d)/, '<sub>$1</sub>'), ...z.slice(1)]))}a) ΣF_x? b) ΣF_y? (Vorzeichen angeben) c) Wie gross ist F_r? d) Wohin wird der Mast gebogen?`,
  asks: (p) => {
    const q = r35(p), R = ['rechts oben', 'rechts unten', 'links oben', 'links unten'];
    const i = (q.x > 0 ? 0 : 2) + (q.y > 0 ? 0 : 1);
    return [
      { k: 'a) ΣF_x', unit: 'N', v: q.x, neg: true, tol: 0.03, d: 1 },
      { k: 'b) ΣF_y', unit: 'N', v: q.y, neg: true, tol: 0.03, d: 1 },
      { k: 'c) F_r', unit: 'N', v: q.F, tol: 0.03, d: 1 },
      W('d) Richtung', p.o[0], `nach ${R[i]}`, R.filter((_, j) => j !== i).map((x) => [`nach ${x}`, 'Schau auf die Vorzeichen: ΣF_x + heisst rechts, ΣF_y + heisst oben.'])),
    ];
  },
  fehler: (p) => {
    const q = r35(p);
    return [
      { ask: 0, v: -q.x, msg: 'Vorzeichen: nach rechts +, nach links −.' },
      { ask: 0, v: p.F1 + p.F2 * Math.cos(rad(p.a2)) + p.F3 * Math.cos(rad(p.a3)), msg: 'F_2 und F_3 zeigen nach links. Ihre x-Komponenten sind negativ.' },
      { ask: 1, v: -q.y, msg: 'Vorzeichen: nach oben +, nach unten −.' },
      { ask: 1, v: p.F3 * Math.sin(rad(p.a3)) + p.F2 * Math.sin(rad(p.a2)), msg: 'F_2 zeigt nach unten. Die y-Komponente ist negativ.' },
      { ask: 2, v: Math.abs(q.x) + Math.abs(q.y), msg: 'ΣF_x und ΣF_y stehen rechtwinklig: Pythagoras.' },
    ];
  },
  tipps: () => ['Zuerst die Skizze: Mast als Punkt, drei Pfeile.', 'F_x = F · cos α, F_y = F · sin α. Vorzeichen aus der Skizze ablesen.', 'Beide Summen bilden, dann F_r = √((ΣF_x)² + (ΣF_y)²).'],
  loesung: (p) => {
    const q = r35(p), x2 = p.F2 * Math.cos(rad(p.a2)), x3 = p.F3 * Math.cos(rad(p.a3)), y2 = p.F2 * Math.sin(rad(p.a2)), y3 = p.F3 * Math.sin(rad(p.a3));
    return [
      `${OHNE}${eq(`${r('F_r')} = √((Σ${f('F_x')})² + (Σ${f('F_y')})²)`)}`,
      `a) ${eq(`ΣF_x = ${p.F1} N − ${p.F2} N · cos ${p.a2}° − ${p.F3} N · cos ${p.a3}° = ${p.F1} − ${fmt(x2, 1)} − ${fmt(x3, 1)} = ${f(`<b>${vz(q.x)} N</b>`)}`)}`,
      `b) ${eq(`ΣF_y = ${p.F3} N · sin ${p.a3}° − ${p.F2} N · sin ${p.a2}° = ${fmt(y3, 1)} − ${fmt(y2, 1)} = ${f(`<b>${vz(q.y)} N</b>`)}`)}`,
      `c) ${eq(`${r('F_r')} = √(${fmt(Math.abs(q.x), 1)}² + ${fmt(Math.abs(q.y), 1)}²) N = ${r(`<b>${fmt(q.F, 1)} N</b>`)}`)}`,
      `d) Der Mast wird in Richtung F_r gebogen: nach ${q.x > 0 ? 'rechts' : 'links'} ${q.y > 0 ? 'oben' : 'unten'} (Draufsicht).`,
    ];
  },
  loesungsbild: (p) => kraefteplan([{ F: p.F1, a: 0, lab: 'F_1' }, { F: p.F2, a: 180 + p.a2, lab: 'F_2' }, { F: p.F3, a: 180 - p.a3, lab: 'F_3' }], { R: 'F_r', titel: `Kräfteplan (Draufsicht): F_r = ${fmt(r35(p).F, 1)} N` }),
});

export const ABGLEICH_AP: Task[] = sauber([A31, A32, A33, A34, A35]);
