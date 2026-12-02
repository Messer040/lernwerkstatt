// Bild-Erklärungen in Schritten für «Kräfte zerlegen» (aus dem alten Trainer: ERKL k6/k7, EK z1–z10, w).
// Aufbau: Bauteil → Kräftedreieck Pfeil für Pfeil → Bauteil mit den Resultaten.
import type { ErklEigen, Schritt } from '../../../core/types';
import { kraefteplan } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { f } from '../../../core/text';
import * as B from './bilder';

type P = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const rad = (a: number) => (a * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;

const LES_DREIECK = [
  `${f('Magenta Pfeile')}: die Kräfte. Im Kräftedreieck hängt man sie aneinander.`,
  'Geschlossenes Dreieck (Spitze trifft Anfang): Gleichgewicht.',
  'Die Pfeile im Dreieck haben dieselbe Richtung wie die Stäbe oder Seile im Bauteil.',
];
const LES_SCHRAEG = [
  `${f('Kräftiger Pfeil')}: die gegebene schräge Kraft. Sie ist die Hypotenuse.`,
  `${f('Helle Pfeile')}: die beiden Teilkräfte. Zusammen ersetzen sie die schräge Kraft.`,
  'Gepunktete Linie: die Bezugsrichtung, von der aus der Winkel gemessen wird.',
];

type K = { F: number; a: number; lab: string };
/** Bauteil, dann das Kräftedreieck Pfeil für Pfeil, dann das Bauteil mit Resultaten. */
function dreieck(start: () => SVGSVGElement, fs: K[], caps: string[], ende: () => SVGSVGElement, endCap: string): Schritt[] {
  return [
    { cap: caps[0], bild: start },
    ...fs.map((_, i) => ({ cap: caps[i + 1], bild: () => kraefteplan(fs, { R: false, n: i + 1, h: 300, titel: 'Kräftedreieck: Pfeile aneinanderhängen' }) })),
    { cap: endCap, bild: ende },
  ];
}

/** Symmetrisch: Last F_G und zwei gleiche Kräfte, je h Grad zur Senkrechten. */
function sym(FG: number, hDeg: number, lab: [string, string] = ['F_1', 'F_2']): K[] {
  const F = FG / (2 * Math.cos(rad(hDeg)));
  return [{ F: FG, a: -90, lab: 'F_G' }, { F, a: 90 - hDeg, lab: lab[0] }, { F, a: 90 + hDeg, lab: lab[1] }];
}
const symCaps = (was: string, hDeg: number) => [
  `${was} Die Last F_G ist bekannt. Gesucht sind die Kräfte in den beiden schrägen Teilen.`,
  'Zeichne zuerst die bekannte Kraft F_G nach unten.',
  `Hänge an die Spitze die Richtung des ersten schrägen Teils an (${fmt(hDeg, 1)}° zur Senkrechten).`,
  'Das zweite Teil schliesst das Dreieck. Beide schrägen Seiten sind gleich lang: symmetrisch.',
];

function symErkl(start: () => SVGSVGElement, ende: (F: string) => SVGSVGElement, FG: number, hDeg: number, unit: string, was: string): Schritt[] {
  const F = FG / (2 * Math.cos(rad(hDeg)));
  return dreieck(start, sym(FG, hDeg), symCaps(was, hDeg), () => ende(`${fmt(F)} ${unit}`),
    `Jedes Teil trägt die Hälfte von F_G mit seinem senkrechten Anteil: F = F_G : (2 · cos ${fmt(hDeg, 1)}°) = ${fmt(F)} ${unit}.`);
}

export const ERKL_ZERLEGEN: Record<string, (p: P) => ErklEigen> = {
  z1: (p) => {
    const al = deg(Math.acos(p.F1 / p.F)), F2 = Math.sqrt(p.F ** 2 - p.F1 ** 2);
    const b = (stage: number, o: Record<string, string> = {}) => () => B.schraeg({ F: p.F, al }, { stage, alTxt: 'α = ?', ...o });
    return {
      schritte: [
        { cap: 'Die schräge Seilkraft F ist gegeben. Der Winkel α liegt an der Waagrechten.', bild: b(0) },
        { cap: `Zeichne die waagrechte Teilkraft F₁ = ${p.F1} N. Sie berührt den Winkel: Ankathete.`, bild: b(1, { Fx: `F_1 = ${p.F1} N` }) },
        { cap: 'Schliesse das Dreieck mit der senkrechten Teilkraft F₂. Sie liegt dem Winkel gegenüber: Gegenkathete.', bild: b(2, { Fx: `F_1 = ${p.F1} N`, Fy: 'F_2' }) },
        { cap: `Pythagoras: F₂ = √(F² − F₁²) = ${fmt(F2)} N. Winkel: cos α = F₁ : F, α = ${fmt(al, 1)}°.`, bild: b(2, { Fx: `F_1 = ${p.F1} N`, Fy: `F_2 = ${fmt(F2)} N`, alTxt: `α = ${fmt(al, 1)}°` }) },
      ],
      lesen: LES_SCHRAEG,
      alltag: 'Du ziehst einen Schlitten an einer schrägen Schnur. Ein Teil der Kraft zieht ihn vorwärts, der andere hebt ihn etwas an.',
      falle: 'Die Teilkraft einfach abziehen: F − F₁. Rechtwinklige Kräfte rechnet man mit Pythagoras.',
      test: 'Ankathete = F · cos α, Gegenkathete = F · sin α. Kontrolle: F ist immer die grösste Kraft.',
    };
  },
  z11: (p) => {
    const FN = p.F * Math.tan(rad(p.al)), FP = p.F / Math.cos(rad(p.al));
    const fs: K[] = [{ F: FP, a: -90 + p.al, lab: 'F_P' }, { F: FN, a: 180, lab: 'F_N' }];
    return {
      schritte: [
        { cap: `Der Gasdruck drückt den Kolben mit F = ${p.F} kN nach unten. Die Pleuelstange steht ${p.al}° schräg.`, bild: () => B.diesel(p) },
        { cap: 'Die Kraft F wird zerlegt: in die Richtung der Pleuelstange (F_P) und quer zur Zylinderwand (F_N).', bild: () => kraefteplan(fs, { R: 'F', n: 1, h: 300 }) },
        { cap: 'F_N ist waagrecht. Sie schliesst das Dreieck zu F.', bild: () => kraefteplan(fs, { R: 'F', n: 2, h: 300 }) },
        { cap: `Der violette Pfeil ist F. F_P ist die Hypotenuse: F_P = F : cos ${p.al}° = ${fmt(FP, 2)} kN. F_N = F · tan ${p.al}° = ${fmt(FN, 2)} kN.`, bild: () => kraefteplan(fs, { R: 'F', h: 300 }) },
      ],
      lesen: [...LES_DREIECK, 'Violetter Pfeil: die gegebene Kraft F, die zerlegt wird.'],
      alltag: 'Fährst du mit dem Velo schräg gegen einen Randstein, drückt ein Teil der Kraft seitlich gegen das Rad.',
      falle: 'cos statt dividieren multiplizieren. F_P ist die Hypotenuse und muss grösser sein als F.',
      test: 'F liegt am Winkel an: F_P = F : cos α, F_N = F · tan α.',
    };
  },
  z2: (p) => ({
    schritte: symErkl(() => B.spreiz(p, { FG: `F_G = ${p.FG} N` }), (F) => B.spreiz(p, { FG: `F_G = ${p.FG} N`, F1: `F_1 = ${F}`, F2: `F_2 = ${F}` }), p.FG, p.al / 2, 'N', `Ein Stechzirkel mit ${p.al}° Öffnung wird belastet.`),
    lesen: LES_DREIECK,
    alltag: 'Ein Zelt mit zwei Stangen: Je flacher die Stangen stehen, desto stärker drücken sie.',
    falle: 'F_G einfach halbieren. Die Schenkel stehen schräg, die Kraft in ihnen ist grösser.',
    test: 'Symmetrisch: F = F_G : (2 · cos(α : 2)). α : 2 ist der Winkel jedes Schenkels zur Senkrechten.',
  }),
  z3: (p) => ({
    schritte: symErkl(() => B.spreiz(p, { typ: 'leiter', FG: `F_G = ${p.FG} N` }), (F) => B.spreiz(p, { typ: 'leiter', FG: `F_G = ${p.FG} N`, F1: `F_1 = ${F}`, F2: `F_2 = ${F}` }), p.FG, p.al / 2, 'N', `Eine Stehleiter mit ${p.al}° Öffnung trägt eine Person.`),
    lesen: LES_DREIECK,
    alltag: 'Öffnest du eine Stehleiter weiter, wird sie stabiler. Aber die Kräfte in den Holmen und im Spreizgurt steigen.',
    falle: 'Den ganzen Öffnungswinkel als Winkel zur Senkrechten nehmen. Jeder Holm steht nur α : 2 schräg.',
    test: 'Symmetrisch: F = F_G : (2 · cos(α : 2)).',
  }),
  z22: (p) => ({
    schritte: symErkl(() => B.spreiz(p, { typ: 'leiter', FG: `F_G = ${p.FG} N` }), (F) => B.spreiz(p, { typ: 'leiter', FG: `F_G = ${p.FG} N`, F1: `F_1 = ${F}`, F2: `F_2 = ${F}` }), p.FG, p.al / 2, 'N', `Stehleiter mit ${p.al}° Öffnung.`),
    lesen: LES_DREIECK,
    alltag: 'Zwei Freunde stützen dich links und rechts unter den Armen. Stehen sie weit weg, müssen beide stärker drücken.',
    falle: 'F_G : 2 rechnen. Das stimmt nur bei senkrechten Teilen.',
    test: 'Symmetrisch: F = F_G : (2 · cos(α : 2)). Je grösser der Winkel, desto grösser F.',
  }),
  z19: (p) => ({
    schritte: symErkl(() => B.spreiz({ al: 120 }, { FG: `F_G = ${p.FG} N`, F1: 'F = ?', F2: 'F = ?' }), (F) => B.spreiz({ al: 120 }, { FG: `F_G = ${p.FG} N`, F1: `F = ${F}`, F2: `F = ${F}` }), p.FG, 60, 'N', 'Zwei Seile, 120° auseinander.'),
    lesen: LES_DREIECK,
    alltag: 'Drei gleich lange Stäbe ergeben ein gleichseitiges Dreieck. Bei 120° sind alle drei Kräfte gleich gross.',
    test: 'Bei 120° zwischen den Seilen: F = F_G. Merkzahl: cos 60° = 0,5.',
  }),
  z4: (p) => {
    const be = deg(Math.asin(p.b / p.L));
    return {
      schritte: symErkl(() => B.haengend(p, { typ: 'bild', FG: `F_G = ${p.FG} N`, b: `b = ${fmt(p.b)} m`, L: `Draht gesamt L = ${fmt(p.L)} m` }), (F) => B.haengend(p, { typ: 'bild', FG: `F_G = ${p.FG} N`, b: `b = ${fmt(p.b)} m`, L: `L = ${fmt(p.L)} m`, F: `F = ${F}` }), p.FG, be, 'N', `Ein Bild hängt an einem Draht. Winkel zur Senkrechten: sin β = (b : 2) : (L : 2), β = ${fmt(be, 1)}°.`),
      lesen: LES_DREIECK,
      alltag: 'Spannst du den Draht kürzer, hängt das Bild flacher. Dann zieht der Draht viel stärker an den Ösen.',
      falle: 'β zur Waagrechten messen. Hier liegt β zur Senkrechten: sin β = b : L.',
      test: 'Symmetrisch: F = F_G : (2 · cos β), β zur Senkrechten.',
    };
  },
  z5: (p) => {
    const be = deg(Math.atan(p.b / 2 / p.h));
    return {
      schritte: symErkl(() => B.haengend(p, { FG: `F_G = ${p.FG} N`, b: `b = ${p.b}`, h: `h = ${p.h}` }), (F) => B.haengend(p, { FG: `F_G = ${p.FG} N`, b: `b = ${p.b}`, h: `h = ${p.h}`, F: `F = ${F}` }), p.FG, be, 'N', `Ein Rohr hängt an zwei Seilstücken. Winkel zur Senkrechten: tan β = (b : 2) : h, β = ${fmt(be, 1)}°.`),
      lesen: LES_DREIECK,
      alltag: 'Mit einem längeren Gehänge hängen die Seile steiler. Dann sinkt die Seilkraft.',
      falle: 'Die ganze Breite b nehmen. Ein Seilstück überbrückt nur b : 2.',
      test: 'Seilkraft F = F_G · Seillänge : (2 · h). Gleich wie F = F_G : (2 · cos β).',
    };
  },
  z16: (p) => {
    const h = 90 - p.al, F = p.FG / (2 * Math.sin(rad(p.al)));
    return {
      schritte: dreieck(() => B.leine(p), sym(p.FG, h, ['F_S', 'F_S']), [
        `Eine Last hängt in der Mitte einer straffen Leine. Die Leine hängt nur ${p.al}° durch.`,
        'Zeichne F_G nach unten.',
        `Die Leine ist fast waagrecht. Die Seilkraft F_S zeigt nur ${p.al}° nach oben.`,
        'Das Dreieck wird sehr flach. Die Seilkräfte sind viel grösser als die Last.',
      ], () => B.leine(p, { FS: `F_S = ${fmt(F)} N` }), `Nur der senkrechte Anteil F_S · sin α trägt: F_S = F_G : (2 · sin ${p.al}°) = ${fmt(F)} N.`),
      lesen: LES_DREIECK,
      alltag: 'Eine Wäscheleine kann man nie ganz gerade spannen. Je straffer, desto grösser wird die Kraft an den Haken.',
      falle: 'sin und cos vertauschen. α liegt hier zur Waagrechten: senkrechter Anteil = F_S · sin α.',
      test: 'Flache Leine: F_S = F_G : (2 · sin α). Kleiner Winkel, riesige Kraft.',
    };
  },
  z6: (p) => {
    const be = Math.atan(p.a / p.h), F1 = p.F / Math.sin(be), F2 = p.F / Math.tan(be);
    const fs: K[] = [{ F: p.F, a: 0, lab: 'F' }, { F: F1, a: 180 + deg(Math.atan2(p.h, p.a)), lab: 'F_1' }, { F: F2, a: 90, lab: 'F_2' }];
    return {
      schritte: dreieck(() => B.mastAnker(p, { F: `F = ${p.F} N` }), fs, [
        `Die Leitung zieht oben waagrecht mit F = ${p.F} N. Ein Ankerseil hält dagegen. Winkel am Mast: tan β = a : h, β = ${fmt(deg(be), 1)}°.`,
        'Zeichne die bekannte Kraft F waagrecht.',
        'Hänge die Seilkraft F₁ an. Sie zeigt in Richtung Anker, schräg nach unten.',
        'Der Mast schliesst das Dreieck mit F₂ nach oben. Er wird gedrückt.',
      ], () => B.mastAnker(p, { F: `F = ${p.F} N`, F1: `F_1 = ${fmt(F1)} N`, F2: `F_2 = ${fmt(F2)} N` }), `F₁ = F : sin β = ${fmt(F1)} N (Zug im Seil). F₂ = F : tan β = ${fmt(F2)} N (Druck im Mast).`),
      lesen: LES_DREIECK,
      alltag: 'Ein Zeltmast mit Abspannseil: Das Seil zieht schräg, der Mast drückt in den Boden.',
      falle: 'sin und cos vertauschen. β liegt am Mast, der waagrechte Anteil des Seils ist F₁ · sin β.',
      test: 'Kräftedreieck zeichnen, Winkel aus den Massen: tan β = a : h. Seil = Zug, Mast = Druck.',
    };
  },
  z7: (p) => {
    const L = Math.hypot(p.h, p.b), FI = (p.FG * L) / p.h, FII = (p.FG * p.b) / p.h, al = deg(Math.atan(p.h / p.b));
    const fs: K[] = [{ F: p.FG, a: -90, lab: 'F_G' }, { F: FI, a: 180 - al, lab: 'F_I' }, { F: FII, a: 0, lab: 'F_II' }];
    return {
      schritte: dreieck(() => B.kran(p, { FG: `F_G = ${p.FG} kN` }), fs, [
        `Ein Wandkran trägt F_G = ${p.FG} kN. Strebe I läuft schräg zur Wand, Strebe II waagrecht. tan α = h : b, α = ${fmt(al, 1)}°.`,
        'Zeichne F_G nach unten.',
        'Hänge die Kraft in Strebe I an. Sie zeigt schräg nach oben zur Wand.',
        'Strebe II schliesst das Dreieck waagrecht.',
      ], () => B.kran(p, { FG: `F_G = ${p.FG} kN`, F1: `F_I = ${fmt(FI, 2)} kN`, F2: `F_II = ${fmt(FII, 2)} kN` }), `F_I = F_G · L : h = ${fmt(FI, 2)} kN (Zug). F_II = F_G · b : h = ${fmt(FII, 2)} kN (Druck).`),
      lesen: LES_DREIECK,
      alltag: 'Ein Wandregal mit Schrägstütze: Die Stütze drückt, die obere Befestigung zieht.',
      falle: 'sin und cos vertauschen. Strebe I trägt die Last mit ihrem senkrechten Anteil: F_I · sin α = F_G.',
      test: 'Kräftedreieck: F_G senkrecht, dann die Streben in ihrer Richtung. Zug zeigt vom Knoten weg, Druck zum Knoten hin.',
    };
  },
};
