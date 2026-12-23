// Paket «Einfache Einzelteile: Bolzen, Rändelschraube, Lasche» (ids mze1 …). Vorlage: Normen-Auszug 2022, Kap. 8 (S. 540–543).
// Eigene Teile mit eigenen Massen, nichts 1:1. Rechnungen in den Funktionen unten, geprüft in tests/muster-einzelteile-buch.test.ts.
// Abmasse (µm): Normen-Auszug Tab. 105/1–107/1 (h11, h13, m6, E7, P9), Werkstoffe: Tabellenbuch Metall S. 141, 147.
import { task, type Begriff, type Formel, type Karte, type NumAsk, type Task } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { AUSLAUF_TB, REGEL_TB, freistichAussen } from '../gewinde/daten';
import * as B from './einzelteile-bilder';

const { zk } = B;
const o = (n = 5) => [...Array(n)].map(() => mische(5));
const r3 = (x: number) => +x.toFixed(3);
const mm = (k: string, v: number, d?: number): NumAsk => exaktNum({ k, unit: 'mm', v: r3(v), ...(d !== undefined ? { d } : {}) });
const um = (k: string, v: number): NumAsk => exaktNum({ k, unit: 'µm', v, d: 0 });
/** Erste Zeile im Lösungsweg: Formeln ohne Zahlen. */
const FZ = (...f: string[]) => `Formel ohne Zahlen: ${f.join('<br>')}`;
const vz = (x: number) => (x === 0 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x));

// ================================================================= Rechnen

/** Abmasse [unteres, oberes] in µm für die drei Stift-⌀ (Bereiche über 6 bis 10 und über 10 bis 18). */
export const STIFT: Record<number, { m6: [number, number]; E7: [number, number]; P9: [number, number] }> = {
  8: { m6: [6, 15], E7: [25, 40], P9: [-51, -15] },
  10: { m6: [6, 15], E7: [25, 40], P9: [-51, -15] },
  12: { m6: [7, 18], E7: [32, 50], P9: [-61, -18] },
};
/** Grundtoleranz h11 (Dicke der Lasche) und h13 (Freistich) in µm. */
export const IT11 = (n: number) => (n <= 6 ? 75 : 90);
export const IT13 = (n: number) => (n <= 6 ? 180 : 220);

/** Stift m6 in Lasche P9 (Übermass) und in Gabelbolzen E7 (Spiel), in µm. */
export function stiftPassung(d: number) {
  const { m6, E7, P9 } = STIFT[d];
  return { uMin: m6[0] - P9[1], uMax: m6[1] - P9[0], sMin: E7[0] - m6[1], sMax: E7[1] - m6[0] };
}
/** Lasche t h11 im Schlitz t +0,2/+0,1: Spiel in mm und wirksame Dicke mit der Ebenheitsabweichung 0,1. */
export function laschenSpiel(t: number) {
  return { min: 0.1, max: r3(0.2 + IT11(t) / 1000), wirksam: r3(t + 0.1), duenn: r3(t - IT11(t) / 1000) };
}
/** Schlitztiefe aus Gesamtlänge L ±0,5 und Schlitzgrund ab der rechten Fläche ±0,5. */
export const schlitzTief = (g: B.Gabel) => ({ nenn: g.L - g.sl, max: g.L - g.sl + 1, min: g.L - g.sl - 1 });
/** Gewindegrundloch: kleinster Platz für den Auslauf (Gewinde +1, Bohrung 0) und Restwand bis zum Schlitz (Spitze 0,3 · d_K). */
export function grundloch(g: B.Gabel) {
  const dK = REGEL_TB[g.M].bohrer, platz = g.tk - (g.tb + 1), e = AUSLAUF_TB[g.M];
  return { dK, platz, e, reicht: platz >= e, wand: r3(g.sl - g.tk - 0.3 * dK) };
}
/** Haltebolzen: Hilfsmass und Grenzmasse der Gesamtlänge. */
export const halterLaenge = (h: B.Halter) => { const L = h.l1 + h.l2 + h.l3; return { L, max: L + 2, min: L - 1 }; };

// ================================================================= Karte, Formeln, Begriffe

export const EINZELTEILE_KARTE: Karte = { id: 'einzelteile', title: 'Einfache Einzelteile: Bolzen, Rändelschraube, Lasche', ziel: 'Du liest Schlitz, Gewindegrundloch, Schlüsselfläche, Rändel und Gewindefreistich.' };
export const EINZELTEILE_FORMELN: Formel[] = [
  { name: 'Breite einer Fläche am Rundteil', f: 'w = √(D² − b²)', g: 'D = Durchmesser, b = Abstand der beiden Flächen (Schlitzbreite oder Schlüsselweite). Alles in mm.' },
  { name: 'Platz für den Gewindeauslauf', f: 't<sub>K</sub> − t<sub>G</sub> ≥ e<sub>1</sub>', g: 't<sub>K</sub> = Tiefe der Kernlochbohrung, t<sub>G</sub> = Gewindetiefe, e<sub>1</sub> = Gewindeauslauf aus dem Tabellenbuch. Im schlimmsten Fall: t<sub>K</sub> klein, t<sub>G</sub> gross.' },
];
export const EINZELTEILE_BEGRIFFE: Begriff[] = [
  { wort: 'Schlüsselfläche', erkl: 'Ebene Fläche an einem runden Teil, meist zwei gegenüber. Dort greift der Gabelschlüssel an.', frage: 'Wie heisst die ebene Stelle an einem runden Bolzen, an der man ihn beim Festziehen hält?', merk: 'Bemasst wird der Abstand der beiden Flächen im Querschnitt.', bild: () => B.haltebolzen(B.HALTER[0], { quer: true }) },
  { wort: 'Diagonalkreuz', erkl: 'Zwei schmale Volllinien über Eck. Sie sagen: Diese Fläche ist eben, obwohl das Teil rund ist.', frage: 'Mit welchem Zeichen aus zwei schmalen Linien kennzeichnet man eine ebene Fläche an einem runden Teil?', falle: 'Die Linien sind schmal, nicht breit. Breite Linien wären Kanten.', bild: () => B.haltebolzen(B.HALTER[0], { rahmen: 'kreuz' }) },
  { wort: 'Querbohrung', erkl: 'Bohrung rechtwinklig zur Achse eines runden Teils, z. B. für einen Stift.', frage: 'Wie heisst ein Loch, das rechtwinklig zur Achse durch einen Bolzen geht?', merk: 'In der Ansicht wird der Lochrand am runden Mantel zum Bogen.', bild: () => B.gabelblatt(B.GABELN[0], { rahmen: 'bogen' }) },
];

// ================================================================= Gabelbolzen (S. 540)

const S540 = 'nach NA 2022 S. 540 (eigene Zeichnung)', S541 = 'nach NA 2022 S. 541 (eigene Zeichnung)', S542 = 'nach NA 2022 S. 542 (eigene Zeichnung)', S543 = 'nach NA 2022 S. 543 (eigene Zeichnung)';

export const MARKE: Record<B.GabelMarke, [name: string, warum: string]> = {
  schlitz: ['Schlitz', 'Die Lücke zwischen den beiden Zinken ist der Schlitz. Er ist links offen.'],
  querbohrung: ['Querbohrung', 'Die Bohrung steht rechtwinklig zur Bolzenachse und geht durch beide Zinken.'],
  teilschnitt: ['Teilschnitt', 'Schraffur und schmale Freihandlinie zeigen: Nur hier ist das Teil aufgebrochen.'],
  gewinde: ['Innengewinde', 'Breite Linie = Kernloch, schmale Linie aussen = Gewindegrund. Das ist ein Innengewinde.'],
  spitze: ['Bohrspitze', 'Der Kegel am Ende der Kernlochbohrung kommt von der Spitze des Bohrers.'],
  fase: ['Fase', 'Die schräge Kante am Ende des Bolzens ist die Fase.'],
};

const mze1 = task({
  id: 'mze1', karte: 'einzelteile', stufe: 1, familie: 'bild', src: S540, title: 'Gabelbolzen: Was ist wo?',
  gen: () => ({ g: 0, m: mische(6).slice(0, 4).map((i) => (Object.keys(MARKE) as B.GabelMarke[])[i]), f: [...Array(4)].map(() => mische(5)), o: o() }),
  draw: (p) => B.gabelblatt(B.GABELN[p.g], { marken: p.m }),
  text: () => 'Einzelteilzeichnung eines Gabelbolzens: oben die Ansicht, unten der Schnitt A-A. Wie heissen die Stellen 1 bis 4?',
  asks: (p) => p.m.map((m, i) => {
    const andere = (Object.keys(MARKE) as B.GabelMarke[]).filter((x) => x !== m);
    return wahl(`Stelle ${i + 1}`, p.o[i], MARKE[m][0], p.f[i].slice(0, 3).map((j) => [MARKE[andere[j]][0], MARKE[m][1]] as [string, string]));
  }),
  tipps: () => ['Folge der blauen Linie bis zum Punkt am Bauteil.', 'Schraffur mit Freihandlinie: Dort ist das Teil nur örtlich aufgebrochen.', 'Beim Innengewinde liegt die schmale Linie aussen.'],
  loesung: (p) => p.m.map((m, i) => `${i + 1}: ${MARKE[m][0]}. ${MARKE[m][1]}`),
});

const mze2 = task({
  id: 'mze2', karte: 'einzelteile', stufe: 2, familie: 'rechnen', src: S540, title: 'Hilfsmass, Kästchen und Schlitztiefe',
  gen: () => ({ g: pick([0, 1, 2]), o: o() }),
  draw: (p) => B.gabelblatt(B.GABELN[p.g], { masse: ['laengen'], hilf: '( ? )' }),
  text: () => 'Die Tiefe des Schlitzes steht nicht direkt auf der Zeichnung. Du musst sie ausrechnen.',
  asks: (p) => {
    const g = B.GABELN[p.g], s = schlitzTief(g);
    return [
      mm('a) Wert in der Klammer', g.L - g.a),
      wahl('b) Was sagt die runde Klammer?', p.o[0], 'Hilfsmass: nur zur Information', [
        ['Prüfmass: wird immer gemessen', 'Ein Prüfmass steht in einem Rahmen mit runden Enden.'],
        ['Rohmass: gilt vor dem Drehen', 'Rohmasse stehen in eckigen Klammern.'],
        ['Fertigmass: gilt mit ISO 2768', 'Ein Hilfsmass hat keine Toleranz. Auch die Allgemeintoleranz gilt nicht.'],
      ]),
      wahl(`c) Warum steht die ${g.a} in einem Kästchen?`, p.o[1], 'Theoretisch genaues Mass für die Position', [
        ['Theoretisch genaues Mass für die Länge', 'Die Länge ist mit ±0,5 toleriert. Das Kästchen legt den Ort der Bohrung fest.'],
        ['Besonders wichtiges Mass für die Prüfung', 'Das wäre ein Prüfmass in einem Rahmen mit runden Enden.'],
        ['Nicht massstäbliches Mass für die Bohrung', 'Ein nicht massstäbliches Mass ist unterstrichen.'],
      ]),
      mm('d) Grösste Schlitztiefe', s.max), mm('e) Kleinste Schlitztiefe', s.min),
    ];
  },
  fehler: (p) => { const g = B.GABELN[p.g], n = schlitzTief(g).nenn; return [
    { ask: 0, v: g.L - g.sl, msg: 'Das ist die Schlitztiefe. Gesucht ist der Abstand von der linken Fläche bis zur Bohrungsmitte.' },
    { ask: 3, v: n, msg: 'Das ist die Tiefe aus den Nennmassen. Rechne mit den Toleranzen ±0,5.' },
    { ask: 3, v: n + 0.5, msg: 'Es wirken zwei Toleranzen: Gesamtlänge und Schlitzgrund.' },
    { ask: 4, v: n - 0.5, msg: 'Es wirken zwei Toleranzen: Gesamtlänge und Schlitzgrund.' },
  ]; },
  tipps: () => ['Alle drei Masse der oberen Kette gehen von derselben rechten Fläche aus.', 'Schlitztiefe = Gesamtlänge − Mass bis zum Schlitzgrund.', 'Am tiefsten: Bolzen möglichst lang, Mass bis zum Schlitzgrund möglichst klein.'],
  loesung: (p) => { const g = B.GABELN[p.g], s = schlitzTief(g); return [
    FZ('Hilfsmass = Gesamtlänge − Mass im Kästchen', 'grösste Tiefe = grösste Länge − kleinstes Mass bis zum Schlitzgrund', 'kleinste Tiefe = kleinste Länge − grösstes Mass bis zum Schlitzgrund'), `a) ${g.L} − ${g.a} = ${g.L - g.a} mm`,
    'b) Runde Klammer = Hilfsmass. Es dient nur zur Information und hat keine Toleranz.',
    'c) Kästchen = theoretisch genaues Mass. Die erlaubte Abweichung steht im Toleranzrahmen der Position (hier weggelassen).',
    `d) grösste Tiefe: ${zk(g.L + 0.5)} − ${zk(g.sl - 0.5)} = ${s.max} mm`,
    `e) kleinste Tiefe: ${zk(g.L - 0.5)} − ${zk(g.sl + 0.5)} = ${s.min} mm`,
  ]; },
});

const SCHNITT_WARUM: Record<B.SchnittFalsch, string> = {
  zunge: 'Die Schnittebene liegt im leeren Schlitz. Der Zinken dahinter wird nicht geschnitten, also keine Schraffur.',
  linien: 'Beim Innengewinde ist die Kernlochlinie breit und der Gewindegrund schmal. Hier ist es vertauscht.',
  loch: 'Von oben siehst du in die Bohrung hinein. Sie erscheint als Kreis, nicht als zwei Linien.',
};
const mze3 = task({
  id: 'mze3', karte: 'einzelteile', stufe: 2, familie: 'bild', src: S540, title: 'Welcher Schnitt A-A passt?',
  gen: () => ({ g: pick([0, 1, 2]), r: mische(4).map((i) => (['richtig', 'zunge', 'linien', 'loch'] as B.SchnittArt[])[i]), o: o() }),
  draw: (p) => B.schnittWahl(B.GABELN[p.g], p.r),
  text: () => 'Oben ist die Ansicht des Gabelbolzens. Die Schnittebene A-A liegt auf der Achse. Welcher der vier Schnitte ist richtig gezeichnet?',
  asks: (p) => [
    { kind: 'choice' as const, k: 'a) Richtiger Schnitt', opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf('richtig'), why: p.r.map((x) => (x === 'richtig' ? undefined : SCHNITT_WARUM[x])) },
    wahl('b) Warum ist der Zinken links nicht schraffiert?', p.o[0], 'Die Schnittebene läuft dort durch die Luft', [
      ['Zinken schneidet man wie Rippen nie längs', 'Das gilt für Rippen. Hier trifft die Ebene gar kein Material.'],
      ['Der Zinken gehört zu einem anderen Teil', 'Der Bolzen ist ein einziges Teil.'],
      ['Die Schraffur ist bei Bolzen freiwillig', 'Geschnittene Flächen werden schraffiert. Hier ist nichts geschnitten.'],
    ]),
  ],
  tipps: () => ['Stell dir vor, du nimmst alles über der Achse weg und schaust von oben.', 'Wo ist auf der Achse Material, wo ist Luft?', 'Prüfe dann Bohrung (Kreis?) und Gewinde (welche Linie ist breit?).'],
  loesung: (p) => [`Richtig ist ${'ABCD'[p.r.indexOf('richtig')]}.`, ...p.r.map((x, i) => (x === 'richtig' ? '' : `${'ABCD'[i]}: ${SCHNITT_WARUM[x]}`)).filter(Boolean)],
  loesungsbild: (p) => B.schnittWahl(B.GABELN[p.g], p.r, { nur: 'richtig' }),
});

const mze4 = task({
  id: 'mze4', karte: 'einzelteile', stufe: 2, familie: 'bild', src: S540, title: 'Schnitt A-A: Kanten ergänzen',
  gen: () => ({ g: pick([0, 1, 2]) }),
  text: () => 'Im Schnitt A-A des Gabelbolzens <b>fehlen 4 sichtbare Kanten</b>. Tippe je zwei Punkte an, dann entsteht die Linie.',
  asks: (p) => {
    const q = B.schnittKanten(B.GABELN[p.g]), { xs, xk, xt, xl, y, rk, rm, w, x1 } = q, xm = Math.round((xs + xk) / 2), R = Math.round((B.GABELN[p.g].D / 2) * 430 / B.GABELN[p.g].L);
    const paar = (x: number, r: number): [number, number][] => [[x, y - r], [x, y + r]];
    const kante = (name: string, x: number, r: number, warum: string) => ({ name, von: [x, y - r] as [number, number], bis: [x, y + r] as [number, number], warum });
    return [{
      kind: 'kanten' as const, k: 'Fehlende Kanten zeichnen', basis: () => q.bild(false),
      punkte: [...paar(xs, w), ...paar(xk, rk), ...paar(xt, rm), ...paar(xl, rk), ...paar(x1, w), ...paar(xm, R)],
      soll: [
        kante('Schlitzgrund', xs, w, 'Am Schlitzgrund beginnt das volle Material. Diese Fläche siehst du als Linie.'),
        kante('Ende der Kernlochbohrung', xk, rk, 'Zwischen dem Zylinder und dem Kegel der Bohrspitze liegt eine Kante.'),
        kante('Ende des Gewindes', xt, rm, 'Die Grenze der nutzbaren Gewindelänge ist eine breite Volllinie bis zum Gewindegrund.'),
        kante('Lochrand rechts', xl, rk, 'Hinter der Schnittebene siehst du den Rand der offenen Bohrung.'),
      ],
      vorhanden: [[x1, y - w, xs, y - w], [x1, y + w, xs, y + w], [xk, y - rk, xl, y - rk], [xk, y + rk, xl, y + rk]] as [number, number, number, number][],
    }];
  },
  tipps: () => ['Gehe von links nach rechts. Wo ändert die Form?', 'Eine Kante liegt am Schlitz, drei liegen an der Gewindebohrung.', 'Bohrungen: Kante am Ende des Zylinders, am Ende des Gewindes und an der Öffnung.'],
  loesung: () => ['Schlitzgrund: Linie von Zinkenrand zu Zinkenrand.', 'Kernloch: Linie vor der Bohrspitze.', 'Gewinde: breite Linie am Ende der nutzbaren Länge, bis zum Gewindegrund.', 'Rechte Fläche: Lochrand über der offenen Bohrung.', 'Die Fase links gibt hier keine Linie: Du schaust auf die ebene Innenseite des Zinkens.'],
});

const mze5 = task({
  id: 'mze5', karte: 'einzelteile', stufe: 3, familie: 'begruenden', src: S540, title: 'Warum ein Bogen, warum schmaler?',
  gen: () => ({ g: pick([0, 1, 2]), o: o() }),
  draw: (p) => B.gabelblatt(B.GABELN[p.g], { masse: ['schlitz', 'bohrung', 'D', 'zinken'] }),
  text: () => 'In der Ansicht endet die Querbohrung aussen mit einem Bogen. Im Schnitt A-A ist der Zinken links schmaler als der Bolzen. Rechne mit den Nennmassen, runde auf 2 Stellen.',
  asks: (p) => { const g = B.GABELN[p.g]; return [
    wahl('a) Woher kommt der Bogen?', p.o[0], 'Bohrung und Mantel des Bolzens durchdringen sich', [
      ['Bohrung und Schlitz des Bolzens durchdringen sich', 'Die Schlitzfläche ist eben. Dort ist der Lochrand in der Ansicht gerade.'],
      ['Bohrung und Mantel des Bolzens sind angesenkt', 'Eine Senkung hätte schräge gerade Linien und eine eigene Angabe.'],
      ['Bohrung und Mantel des Bolzens sind gerundet', 'Eine Rundung hätte ein Radiusmass.'],
    ]),
    { k: 'b) Breite w des Zinkens', unit: 'mm', v: 2 * B.zinken(g), tol: 0.004, d: 2 },
    { k: 'c) Tiefe des Bogens', unit: 'mm', v: B.bogenTief(g), tol: 0.015, d: 2 },
  ]; },
  fehler: (p) => { const g = B.GABELN[p.g]; return [
    { ask: 1, v: r3(B.zinken(g)), msg: 'Das ist die halbe Breite. Verdopple sie.' },
    { ask: 1, v: g.D, msg: 'Die Innenseite des Zinkens liegt nicht auf der Achse. Dort ist die Sehne kürzer als der Durchmesser.' },
    { ask: 2, v: r3(g.D / 2 - B.bogenTief(g)), msg: 'Das ist der Abstand von der Achse. Ziehe ihn vom Radius ab.' },
  ]; },
  tipps: () => ['Zeichne den Bolzen von links: ein Kreis mit einem Schlitz in der Mitte.', 'Rechtwinkliges Dreieck: Hypotenuse = Radius D/2, eine Kathete = halbe Schlitzbreite.', 'Beim Bogen ist die Kathete der halbe Bohrungs-⌀. Bogentiefe = Radius − andere Kathete.'],
  loesung: (p) => { const g = B.GABELN[p.g], R = g.D / 2; return [
    FZ('w = 2 · √((D/2)² − (b/2)²)', 'Bogentiefe = D/2 − √((D/2)² − (d/2)²)'), 'a) Zwei Zylinder schneiden sich: der Mantel des Bolzens und die Bohrung. Von der Seite ist diese Durchdringung ein Bogen.',
    `b) w = 2 · √((D/2)² − (b/2)²) = 2 · √(${zk(R)}² − ${zk(g.b / 2)}²) = ${zk(2 * B.zinken(g))} mm`,
    `c) Tiefe = D/2 − √((D/2)² − (d/2)²) = ${zk(R)} − √(${zk(R)}² − ${zk(g.d / 2)}²) = ${zk(B.bogenTief(g))} mm`,
  ]; },
});

/** Variante mit zu kurzer Kernlochbohrung. */
export const kurz = (g: B.Gabel, k: boolean): B.Gabel => (k ? { ...g, tk: g.tk - 3 } : g);
const mze6 = task({
  id: 'mze6', karte: 'einzelteile', stufe: 3, familie: 'kette', src: S540, title: 'Prüfungsstil: Gewindegrundloch prüfen',
  gen: () => ({ g: pick([0, 1, 2]), k: pick([true, false]), o: o() }),
  draw: (p) => B.gabelblatt(kurz(B.GABELN[p.g], p.k), { masse: ['tiefen'] }),
  text: (p) => { const g = B.GABELN[p.g]; return `geg.: Schnitt A-A. Tabellenbuch: Gewindeauslauf M${g.M} im Grundloch (Regelfall) e<sub>1</sub> = ${zk(AUSLAUF_TB[g.M])} mm. Bohrspitze ≈ 0,3 · Bohrer-⌀.<br>ges.: a) Kernlochbohrer (Regelgewinde), b) kleinster Platz zwischen Gewindeende und Ende der Bohrung, c) Entscheid, d) Wand zwischen Bohrspitze und Schlitz (Nennmasse).`; },
  asks: (p) => { const g = kurz(B.GABELN[p.g], p.k), q = grundloch(g); return [
    mm('a) Bohrer-⌀', q.dK, 1), mm('b) Kleinster Platz', q.platz),
    wahl('c) Reicht der Platz für den Auslauf?', p.o[0], q.reicht ? 'Ja, der Platz ist grösser als e₁' : 'Nein, der Platz ist kleiner als e₁', [
      [q.reicht ? 'Nein, der Platz ist kleiner als e₁' : 'Ja, der Platz ist grösser als e₁', `Vergleiche ${zk(q.platz)} mm mit e₁ = ${zk(q.e)} mm.`],
      ['Ja, die Bohrspitze zählt als Platz mit', 'Die Tiefe im Grundloch zählt ohne Bohrspitze.'],
      ['Egal, e₁ gilt nur bei Durchgangslöchern', 'Der Auslauf ist gerade beim Grundloch wichtig.'],
    ]),
    { k: 'd) Restwand', unit: 'mm', v: q.wand, tol: 0.006, d: 2 },
  ]; },
  fehler: (p) => { const g = kurz(B.GABELN[p.g], p.k), q = grundloch(g); return [
    { ask: 0, v: g.M, msg: 'Das ist der Nenn-⌀ des Gewindes. Das Kernloch ist kleiner.' },
    { ask: 1, v: g.tk - g.tb, msg: 'Das ist der Platz aus den Nennmassen. Das Gewinde darf 1 mm tiefer sein.' },
    { ask: 3, v: g.sl - g.tk, msg: 'Die Bohrspitze ragt noch weiter hinein. Ziehe 0,3 · Bohrer-⌀ ab.' },
  ].filter((f) => f.ask !== 3 || f.v !== q.wand); },
  tipps: () => ['Bohrer-⌀ für Regelgewinde: Nenn-⌀ minus Steigung, gerundet nach Tabelle.', 'Schlimmster Fall: Gewinde so tief wie möglich, Bohrung so wenig tief wie möglich.', 'Restwand = Mass bis zum Schlitzgrund − Bohrtiefe − Bohrspitze.'],
  loesung: (p) => { const g = kurz(B.GABELN[p.g], p.k), q = grundloch(g); return [
    FZ('Platz = t<sub>K,min</sub> − t<sub>G,max</sub>', 'Bedingung: Platz ≥ e<sub>1</sub>', 'Restwand = Mass bis zum Schlitzgrund − t<sub>K</sub> − 0,3 · d<sub>K</sub>'), `a) M${g.M}: Kernlochbohrer ⌀${zk(q.dK)} mm (Tabellenbuch)`,
    `b) kleinster Platz = ${g.tk} − ${g.tb + 1} = ${q.platz} mm`,
    `c) ${q.platz} mm ${q.reicht ? '>' : '<'} e<sub>1</sub> = ${zk(q.e)} mm: ${q.reicht ? 'Der Platz reicht.' : 'Der Platz reicht nicht. Tiefer bohren oder kürzeres Gewinde.'}`,
    `d) Restwand = ${g.sl} − ${g.tk} − 0,3 · ${zk(q.dK)} = ${zk(q.wand)} mm`,
  ]; },
});

const mze7 = task({
  id: 'mze7', karte: 'einzelteile', stufe: 3, familie: 'begruenden', src: S540, title: 'Toleranzrahmen am Schlitz deuten',
  gen: () => ({ g: pick([0, 1, 2]), t: pick([0.05, 0.06, 0.08]), o: o() }),
  draw: (p) => B.gabelGps(B.GABELN[p.g], zk(p.t)),
  text: () => 'Am Schlitz des Gabelbolzens stehen zwei Toleranzrahmen. Erkläre sie.',
  asks: (p) => [
    wahl('a) Was ist der Bezug A?', p.o[0], 'Die Achse des Bolzens', [
      ['Der Mantel des Bolzens', 'Das Dreieck steht genau in der Verlängerung der Masslinie. Dann ist die Achse gemeint.'],
      ['Die Stirnfläche des Bolzens', 'Die rechte Stirnfläche ist der Bezug C.'],
      ['Die Mittelebene des Schlitzes', 'Der Schlitz ist das tolerierte Element, nicht der Bezug.'],
    ]),
    wahl('b) Was verlangt der untere Rahmen?', p.o[1], 'Mittelebene des Schlitzes liegt symmetrisch zu A', [
      ['Mittelebene des Schlitzes liegt parallel zu A', 'Parallelität hat zwei schräge Striche. Drei waagrechte Striche bedeuten Symmetrie.'],
      ['Beide Schlitzwände sind je für sich eben genug', 'Ebenheit hat keinen Bezug und ein Parallelogramm als Symbol.'],
      ['Beide Schlitzwände sind gleich lang und gleich tief', 'Der Rahmen begrenzt die Lage, nicht die Länge.'],
    ]),
    mm('c) Grösster Versatz zur Achse', p.t / 2, 3),
    wahl('d) Was verlangt der obere Rahmen?', p.o[2], 'Der Schlitz steht rechtwinklig zur rechten Fläche', [
      ['Der Schlitz steht rechtwinklig zur Querbohrung', 'Bezug C sitzt an der rechten Stirnfläche, nicht an der Bohrung.'],
      ['Der Schlitz liegt mittig zur rechten Fläche', 'Mittig wäre Symmetrie. Das Symbol zeigt einen rechten Winkel.'],
      ['Der Schlitzgrund ist parallel zur rechten Fläche', 'Toleriert ist die Breite des Schlitzes, also seine Mittelebene, nicht der Grund.'],
    ]),
  ],
  fehler: (p) => [{ ask: 2, v: p.t, msg: 'Das ist die ganze Breite der Toleranzzone. Sie liegt je zur Hälfte auf beiden Seiten der Achse.' }],
  tipps: () => ['Bezugsdreieck an der Masslinie = Achse oder Mittelebene.', 'Die Toleranzzone liegt zwischen zwei parallelen Ebenen, mittig zum Bezug.', 'Auch der Pfeil des Rahmens steht an der Masslinie. Toleriert ist darum die Mittelebene.'],
  loesung: (p) => [FZ('Versatz = t : 2'), 'a) Das Dreieck steht in der Verlängerung der Masslinie von ⌀: Bezug A ist die Achse des Bolzens.', 'b) Symmetrie: Die Mittelebene des Schlitzes liegt zwischen zwei Ebenen, die symmetrisch zur Achse A liegen.', `c) Versatz höchstens ${zk(p.t)} : 2 = ${zk(p.t / 2, 3)} mm`, 'd) Rechtwinkligkeit: Die Mittelebene des Schlitzes steht rechtwinklig zur Planfläche C.'],
});

// ================================================================= Rändelschraube (S. 541)

const mze8 = task({
  id: 'mze8', karte: 'einzelteile', stufe: 2, familie: 'bild', src: S541, title: 'Rändelschraube lesen',
  gen: () => ({ g: pick([0, 1, 2]), o: o() }),
  draw: (p) => B.raendelschraube(B.SCHRAUBEN[p.g]).s,
  text: (p) => { const f = freistichAussen(B.SCHRAUBEN[p.g].M); return `Eine Stellschraube für die Hand. h13 bei ⌀${zk(f.dg)}: Abmasse 0 / −${zk(IT13(f.dg) / 1000)} mm.`; },
  asks: (p) => { const g = B.SCHRAUBEN[p.g], f = freistichAussen(g.M); return [
    wahl(`a) Wofür steht B p${zk(g.p)}?`, p.o[0], 'Gekreuzte Riefen, Teilung ' + zk(g.p) + ' mm', [
      ['Gerade Riefen, Teilung ' + zk(g.p) + ' mm', 'Gerade, achsparallele Riefen sind Typ A.'],
      ['Gekreuzte Riefen, Tiefe ' + zk(g.p) + ' mm', 'p ist die Teilung, also der Abstand von Riefe zu Riefe.'],
      ['Gerade Riefen, Tiefe ' + zk(g.p) + ' mm', 'Typ B ist gekreuzt, und p ist die Teilung.'],
    ]),
    wahl(`b) Wann muss ⌀${g.D} stimmen?`, p.o[1], 'Nach dem Rändeln, über den Spitzen', [
      ['Vor dem Rändeln, am glatten Kopf', 'Rändeln drückt Werkstoff nach aussen. Das glatte Teil ist vorher kleiner.'],
      ['Nach dem Rändeln, im Riefengrund', 'Angegeben wird immer der Aussendurchmesser.'],
      ['Vor dem Rändeln, an der Fase', 'Die Fase hat ein eigenes Mass, zum Beispiel 2×45°.'],
    ]),
    mm('c) Breite des Rändels ohne Fasen', g.h - 3),
    mm('d) Mindestmass des Freistich-⌀', f.dg - IT13(f.dg) / 1000, 2),
    wahl('e) Wozu dient der Freistich?', p.o[2], 'Gewinde reicht nutzbar bis an den Kopf', [
      ['Gewinde wird dadurch fester am Kopf', 'Der Freistich schwächt den Querschnitt sogar etwas.'],
      ['Gewinde wird dadurch dicht am Kopf', 'Abdichten ist Aufgabe einer Dichtung.'],
      ['Gewinde endet sichtbar vor dem Kopf', 'Es geht nicht ums Aussehen. Das Werkzeug braucht Platz zum Auslaufen.'],
    ]),
  ]; },
  fehler: (p) => { const g = B.SCHRAUBEN[p.g], f = freistichAussen(g.M); return [
    { ask: 2, v: g.h, msg: 'Das ist die ganze Kopfhöhe. Ziehe beide Fasen ab.' },
    { ask: 2, v: g.h - 2, msg: 'Es gibt zwei Fasen: 2×45° und 1×45°.' },
    { ask: 3, v: r3(f.dg + IT13(f.dg) / 1000), msg: 'Kleines h: Das obere Abmass ist 0, das untere ist negativ.' },
  ]; },
  tipps: () => ['Schau das Muster auf dem Kopf an: gerade oder gekreuzt?', 'Kopfhöhe = Fase links + Rändel + Fase rechts.', 'Die Angabe am Freistich heisst: Durchmesser × Breite × Radius.'],
  loesung: (p) => { const g = B.SCHRAUBEN[p.g], f = freistichAussen(g.M); return [
    FZ('Rändelbreite = Kopfhöhe − beide Fasen', 'Mindestmass = Nennmass + unteres Abmass'), `a) Typ B = gekreuzte Riefen. p = Teilung ${zk(g.p)} mm.`, 'b) In der Zeichnung steht der Aussendurchmesser des fertigen Rändels.',
    `c) ${g.h} − 2 − 1 = ${g.h - 3} mm`, `d) ${zk(f.dg)} − ${zk(IT13(f.dg) / 1000)} = ${zk(f.dg - IT13(f.dg) / 1000)} mm`,
    'e) Das Werkzeug läuft im Freistich aus. So ist das Gewinde bis an den Kopf nutzbar.',
  ]; },
});

const mze9 = task({
  id: 'mze9', karte: 'einzelteile', stufe: 2, familie: 'fehler', src: S541, title: 'Rändelschraube: 3 Fehler antippen',
  gen: () => ({ g: pick([0, 1, 2]) }),
  text: () => 'In dieser Zeichnung stecken <b>3 Fehler</b>. Tippe sie an und wähle den Grund.',
  asks: (p) => {
    const g = B.SCHRAUBEN[p.g], q = B.raendelschraube(g).orte, f = freistichAussen(g.M), xg = (q.xg + q.xe) / 2;
    return [{
      kind: 'fehlerbild' as const, k: 'Fehler antippen',
      basis: () => B.raendelschraube(g, { falsch: true }).s, korrigiert: () => B.raendelschraube(g).s,
      gruende: ['⌀-Zeichen fehlt', 'Masskette geschlossen', 'Falsche Linienart', 'Kante nicht gezeichnet', 'Masszahl falsch gerechnet'],
      stellen: [
        { id: 'D', name: `Mass ${g.D}`, x: q.xd, y: q.y, fehler: true, grund: 0, msg: `Der Kopf ist rund. Das Mass heisst ⌀${g.D}.` },
        { id: 'k', name: `Masse ${g.h}, ${g.l} und ${g.h + g.l}`, x: (q.x0 + q.xb) / 2, y: q.yd[2] - 6, auch: [[(q.xb + q.xe) / 2, q.yd[2] - 6], [(q.x0 + q.xe) / 2, q.yd[3] - 6]] as [number, number][], fehler: true, grund: 1, msg: `Alle drei Masse zusammen sind eins zu viel. ${g.h} gehört als Hilfsmass in die Klammer: (${g.h}).` },
        { id: 'g', name: 'Innere Linien am Gewinde', x: xg - 50, y: q.y + q.rk, x2: xg + 50, y2: q.y + q.rk, auch: [[xg - 50, q.y - q.rk, xg + 50, q.y - q.rk]] as [number, number, number, number][], r: 18, fehler: true, grund: 2, msg: 'Beim Aussengewinde ist der Gewindegrund eine schmale Volllinie. Hier ist sie breit.' },
        { id: 'r', name: 'Angabe am Rändel', x: q.kx + 90, y: 34, msg: `Typ B gekreuzt, Teilung ${zk(g.p)} mm: richtig.` },
        { id: 'f', name: 'Angabe am Freistich', x: q.xb + 150, y: 78, msg: `⌀${zk(f.dg)}, Breite ${zk(f.g)}, Radius ${zk(f.r)}: passt zu M${g.M}.` },
        { id: 'M', name: `Mass M${g.M}`, x: q.xM, y: q.y, msg: 'Gewinde bemasst man am Aussendurchmesser: richtig.' },
        { id: 'f2', name: 'Fase 2×45°', x: q.x0 - 45, y: q.yd[0] - 4, msg: 'Fase 45° mit Breite × Winkel: richtig.' },
        { id: 'f1', name: 'Fase 1×45°', x: q.xb + 46, y: q.yd[1] - 4, msg: 'Fase 45° mit Breite × Winkel: richtig.' },
      ],
    }];
  },
  tipps: () => ['Ist jedes runde Teil als rund erkennbar?', 'Kannst du ein Längenmass aus den anderen ausrechnen?', 'Vergleiche die Linien am Gewinde: Welche ist aussen, welche innen, welche ist breit?'],
  loesung: (p) => { const g = B.SCHRAUBEN[p.g]; return [`Beim Kopf fehlt das ⌀-Zeichen: ⌀${g.D}.`, `${g.h} + ${g.l} = ${g.h + g.l}: Die Kette ist geschlossen. ${g.h} wird zum Hilfsmass (${g.h}).`, 'Die Linie am Gewindegrund ist schmal, nicht breit.']; },
});

// ================================================================= Haltebolzen (S. 542)

const Q_WARUM: Record<Exclude<B.QArt, 'richtig'>, string> = {
  waagrecht: 'Dann lägen die Flächen oben und unten. In der Ansicht wäre der Bolzen dort weniger hoch.',
  eine: 'Links im Querschnitt ist hinten. Die vordere Fläche, die du in der Ansicht siehst, fehlt hier. Der Schlüssel braucht beide.',
  vier: 'Vier Flächen würden auch oben und unten etwas wegnehmen. Der Umriss in der Ansicht läuft aber gerade durch.',
};
const mze10 = task({
  id: 'mze10', karte: 'einzelteile', stufe: 2, familie: 'bild', src: S542, title: 'Haltebolzen: Welcher Querschnitt?',
  gen: () => ({ h: pick([0, 1, 2]), r: mische(4).map((i) => (['richtig', 'waagrecht', 'eine', 'vier'] as B.QArt[])[i]), o: o() }),
  draw: (p) => B.haltebolzen(B.HALTER[p.h], { wahl: p.r }),
  text: () => 'Der Haltebolzen hat eine Stelle, an der ein Gabelschlüssel angreift. Welcher Querschnitt gehört zum Schnittverlauf in der Ansicht?',
  asks: (p) => [
    { kind: 'choice' as const, k: 'a) Querschnitt', opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf('richtig'), why: p.r.map((x) => (x === 'richtig' ? undefined : Q_WARUM[x])) },
    wahl('b) Was bedeuten die zwei gekreuzten Linien?', p.o[0], 'Diese Fläche ist eben', [
      ['Diese Fläche ist offen', 'Eine Öffnung hätte eine Kante und im Schnitt keine Schraffur.'],
      ['Diese Fläche ist rau', 'Die Rauheit steht am Oberflächensymbol.'],
      ['Diese Fläche ist hart', 'Härten zeigt man mit einer Strichpunktlinie neben der Kante und einer Angabe.'],
    ]),
    wahl('c) Mit welcher Linie zeichnest du dieses Kreuz?', p.o[1], 'Volllinie schmal', [
      ['Volllinie breit', 'Breit sind sichtbare Kanten. Das Kreuz ist keine Kante.'],
      ['Strichlinie schmal', 'Strichlinien zeigen verdeckte Kanten.'],
      ['Strichpunktlinie schmal', 'Strichpunktlinien sind Mittellinien.'],
    ]),
  ],
  tipps: () => ['Die ebene Fläche schaut dich in der Ansicht an.', 'Der Umriss oben und unten läuft gerade durch. Dort fehlt also kein Material.', 'Im Querschnitt liegen vorne und hinten auf der linken und rechten Seite.'],
  loesung: (p) => [`Richtig ist ${'ABCD'[p.r.indexOf('richtig')]}: zwei Flächen gegenüber, links und rechts im Querschnitt.`, 'Das Diagonalkreuz aus schmalen Volllinien heisst: Diese Fläche ist eben.', 'Im Normen-Auszug S. 542 fehlt das Kreuz. Dort zeigt nur der Querschnitt die ebene Fläche.'],
  loesungsbild: (p) => B.haltebolzen(B.HALTER[p.h], { wahl: p.r, nur: 'richtig' }),
});

const mze11 = task({
  id: 'mze11', karte: 'einzelteile', stufe: 3, familie: 'kette', src: S542, title: 'Prüfungsstil: Haltebolzen nachrechnen',
  gen: () => ({ h: pick([0, 1, 2]), o: o() }),
  draw: (p) => B.haltebolzen(B.HALTER[p.h], { masse: true, quer: true, hilf: '( ? )', roh: true }),
  text: () => 'Beide Zapfen haben das gleiche Gewinde.<br>ges.: a) Hilfsmass, b) grösste und c) kleinste Gesamtlänge, d) Höhe der Schlüsselfläche in der Ansicht (Nennmasse, 2 Stellen), e) Bedeutung des Symbols auf dem Mantel.',
  asks: (p) => { const h = B.HALTER[p.h], q = halterLaenge(h); return [
    mm('a) Hilfsmass', q.L), mm('b) Grösste Länge', q.max), mm('c) Kleinste Länge', q.min),
    { k: 'd) Höhe der Fläche', unit: 'mm', v: B.flaechenHoehe(h), tol: 0.004, d: 2 },
    wahl('e) Symbol mit Kreis', p.o[0], 'Mantel bleibt so, wie der Stab geliefert wird', [
      ['Mantel wird rundherum fein geschliffen', 'Schleifen trägt Werkstoff ab. Der Kreis verbietet genau das.'],
      ['Mantel wird rundherum gleich beschichtet', 'Rundum hat einen kleinen Kreis am Knick des Symbols.'],
      ['Mantel darf beliebig hergestellt werden', 'Beliebig wäre das offene Grundsymbol ohne Kreis.'],
    ]),
  ]; },
  fehler: (p) => { const h = B.HALTER[p.h], q = halterLaenge(h); return [
    { ask: 1, v: q.L + 1, msg: 'Auch die beiden Zapfen dürfen länger sein, je +0,5.' },
    { ask: 2, v: q.L - 2, msg: 'Die Zapfen haben unten 0. Nur der Schaft darf 1 mm kürzer sein.' },
    { ask: 3, v: r3(B.flaechenHoehe(h) / 2), msg: 'Das ist die halbe Höhe. Verdopple sie.' },
    { ask: 3, v: h.sw, msg: 'Das ist die Schlüsselweite. Sie steht im Querschnitt quer zur gesuchten Höhe.' },
  ]; },
  tipps: () => ['Hilfsmass = Summe der drei Nennmasse.', 'Grösste Länge: alle oberen Abmasse dazuzählen. Kleinste Länge: alle unteren.', 'Im Querschnitt: Dreieck aus Radius D/2, halber Schlüsselweite und halber Höhe.'],
  loesung: (p) => { const h = B.HALTER[p.h], q = halterLaenge(h); return [
    FZ('L = l<sub>1</sub> + l<sub>2</sub> + l<sub>3</sub>', 'Höhe = √(D² − SW²)'), `a) ${h.l1} + ${h.l2} + ${h.l3} = ${q.L} mm`,
    `b) ${zk(h.l1 + 0.5)} + ${h.l2 + 1} + ${zk(h.l3 + 0.5)} = ${q.max} mm`,
    `c) ${h.l1} + ${h.l2 - 1} + ${h.l3} = ${q.min} mm`,
    `d) Höhe = √(D² − SW²) = √(${h.D}² − ${h.sw}²) = ${zk(B.flaechenHoehe(h))} mm`,
    'e) Symbol mit Kreis: kein Werkstoffabtrag. Der gezogene Rundstahl (h11) bleibt unbearbeitet.',
  ]; },
});

// ================================================================= Lasche (S. 543)

const mze12 = task({
  id: 'mze12', karte: 'einzelteile', stufe: 3, familie: 'rechnen', src: S543, title: 'Stift: fest in der Lasche, lose im Bolzen',
  gen: () => ({ g: pick([0, 1, 2]), o: o() }),
  draw: (p) => B.gelenk(B.LASCHEN[p.g]),
  text: (p) => { const d = B.LASCHEN[p.g].d, t = STIFT[d], f = (x: [number, number]) => `${vz(x[1])} / ${vz(x[0])}`; return `Ein Zylinderstift verbindet Lasche und Gabelbolzen. Abmasse in µm für ⌀${d}: m6 ${f(t.m6)}, P9 ${f(t.P9)}, E7 ${f(t.E7)}. Gib alle Werte ohne Vorzeichen an.`; },
  asks: (p) => { const q = stiftPassung(B.LASCHEN[p.g].d); return [
    um('a) Mindestübermass in der Lasche', q.uMin), um('b) Höchstübermass in der Lasche', q.uMax),
    um('c) Mindestspiel im Bolzen', q.sMin), um('d) Höchstspiel im Bolzen', q.sMax),
    wahl('e) Was dreht sich im Betrieb?', p.o[0], 'Lasche und Stift drehen im Gabelbolzen', [
      ['Nur die Lasche dreht, der Stift steht still', 'In der Lasche hat der Stift immer Übermass. Er dreht mit ihr mit.'],
      ['Nur der Stift dreht, die Lasche steht still', 'Der Stift sitzt fest in der Lasche. Beide bewegen sich zusammen.'],
      ['Lasche, Stift und Bolzen sitzen alle fest', 'Im Bolzen hat der Stift immer Spiel.'],
    ]),
  ]; },
  fehler: (p) => { const d = B.LASCHEN[p.g].d, { m6, P9, E7 } = STIFT[d]; return [
    { ask: 0, v: m6[1] - P9[1], msg: 'Für das Mindestübermass brauchst du den kleinsten Stift (unteres Abmass).' },
    { ask: 1, v: -P9[0] - m6[1], msg: 'Das Abmass von P9 ist negativ. Minus minus gibt plus.' },
    { ask: 2, v: E7[0] - m6[0], msg: 'Für das Mindestspiel brauchst du den grössten Stift (oberes Abmass).' },
    { ask: 3, v: E7[1] - m6[1], msg: 'Für das Höchstspiel brauchst du den kleinsten Stift (unteres Abmass).' },
  ]; },
  tipps: () => ['Übermass: Stift grösser als Bohrung. Spiel: Bohrung grösser als Stift.', 'Mindestübermass: kleinster Stift und grösste Bohrung.', 'Mindestspiel: kleinste Bohrung und grösster Stift.'],
  loesung: (p) => { const d = B.LASCHEN[p.g].d, { m6, P9, E7 } = STIFT[d], q = stiftPassung(d); return [
    FZ('Mindestübermass = ei − ES', 'Höchstübermass = es − EI', 'Mindestspiel = EI − es', 'Höchstspiel = ES − ei'), `a) Mindestübermass = ${m6[0]} − (${vz(P9[1])}) = ${q.uMin} µm`, `b) Höchstübermass = ${m6[1]} − (${vz(P9[0])}) = ${q.uMax} µm`,
    `c) Mindestspiel = ${E7[0]} − ${m6[1]} = ${q.sMin} µm`, `d) Höchstspiel = ${E7[1]} − ${m6[0]} = ${q.sMax} µm`,
    'e) In der Lasche fest, im Gabelbolzen lose: Lasche und Stift drehen zusammen im Bolzen.',
  ]; },
});

const mze13 = task({
  id: 'mze13', karte: 'einzelteile', stufe: 3, familie: 'waswaere', src: S543, title: 'Passt die Lasche in den Schlitz?',
  gen: () => ({ g: pick([0, 1, 2]), o: o() }),
  draw: (p) => B.laschenblatt(B.LASCHEN[p.g]),
  text: (p) => { const t = B.LASCHEN[p.g].t; return `Die Lasche kommt in den Schlitz ${t} +0,2/+0,1 des Gabelbolzens. h11 bei ${t} mm: Abmasse 0 / −${zk(IT11(t) / 1000, 3)} mm. Es gilt «Tolerierung ISO 8015». Annahme: Die Wände des Schlitzes sind gerade.`; },
  asks: (p) => { const t = B.LASCHEN[p.g].t, q = laschenSpiel(t); return [
    mm('a) Kleinstes Spiel', q.min, 1), mm('b) Grösstes Spiel', q.max, 3),
    wahl('c) Was verlangt der Rahmen mit dem Parallelogramm?', p.o[0], 'Die Fläche liegt zwischen zwei Ebenen mit Abstand 0,1', [
      ['Die Fläche liegt parallel zur Gegenfläche auf 0,1', 'Parallelität hat zwei schräge Striche und braucht einen Bezug.'],
      ['Die Fläche liegt rechtwinklig zum Bezug A auf 0,1', 'Der Rahmen hat kein Bezugsfeld. Es ist eine Formtoleranz.'],
      ['Die Fläche hat eine gemittelte Rauheit von 0,1', 'Rauheit steht am Oberflächensymbol, nicht im Toleranzrahmen.'],
    ]),
    mm('d) Schlimmster Fall: Platzbedarf der dicksten, krummen Lasche', q.wirksam, 1),
    wahl('e) Passt sie auch dann in den engsten Schlitz?', p.o[1], 'Knapp ja, ihr Platzbedarf ist gleich gross', [
      ['Klar ja, es bleiben noch 0,1 mm Spiel', 'Diese 0,1 mm braucht die Ebenheitsabweichung auf.'],
      ['Klar nein, es fehlen noch 0,1 mm Platz', 'Der engste Schlitz ist 0,1 mm breiter als das Nennmass.'],
      ['Nicht bestimmbar, der Bezug fehlt noch', 'Ebenheit braucht keinen Bezug. Alle Werte sind da.'],
    ]),
  ]; },
  fehler: (p) => { const t = B.LASCHEN[p.g].t, q = laschenSpiel(t); return [
    { ask: 1, v: 0.2, msg: 'Die Lasche darf auch dünner sein. Rechne mit ihrem Mindestmass.' },
    { ask: 1, v: r3(0.1 + IT11(t) / 1000), msg: 'Für das grösste Spiel brauchst du den breitesten Schlitz (+0,2).' },
    { ask: 3, v: q.duenn, msg: 'Das ist die dünnste Lasche. Gesucht ist die dickste mit voller Ebenheitsabweichung.' },
  ]; },
  tipps: () => ['Kleinstes Spiel = engster Schlitz − dickste Lasche.', 'Grösstes Spiel = breitester Schlitz − dünnste Lasche.', 'ISO 8015: Mass und Form gelten unabhängig. Die dickste Lasche darf also zusätzlich krumm sein.'],
  loesung: (p) => { const t = B.LASCHEN[p.g].t, q = laschenSpiel(t); return [
    FZ('Kleinstes Spiel = Schlitz<sub>min</sub> − Lasche<sub>max</sub>', 'Grösstes Spiel = Schlitz<sub>max</sub> − Lasche<sub>min</sub>', 'Platzbedarf = Lasche<sub>max</sub> + Ebenheit'), `a) ${zk(t + 0.1)} − ${t} = 0,1 mm`, `b) ${zk(t + 0.2)} − ${zk(q.duenn, 3)} = ${zk(q.max, 3)} mm`,
    'c) Ebenheit ist eine Formtoleranz ohne Bezug. Alle Punkte liegen zwischen zwei parallelen Ebenen mit Abstand 0,1 mm.',
    `d) ${t} + 0,1 = ${zk(q.wirksam)} mm. Die Lasche ist überall ${t} mm dick und zusätzlich 0,1 mm krumm. Nach ISO 8015 ist beides zusammen erlaubt.`,
    `e) Engster Schlitz ${zk(t + 0.1)} mm = Platzbedarf ${zk(q.wirksam)} mm. Es geht gerade noch.`,
  ]; },
});

/** Werkstoffnummern nach Tabellenbuch Metall. */
export const NUMMER: Record<string, string> = { S235JRC: '1.0122', E295GC: '1.0533', S235JR: '1.0038', S355J2C: '1.0579' };
const mze14 = task({
  id: 'mze14', karte: 'einzelteile', stufe: 2, familie: 'fehler', src: S543, title: 'Schriftfeld prüfen: Werkstoff und Nummer',
  gen: () => ({ v: pick([0, 1]), o: o() }),
  draw: (p) => B.kopf(FALL[p.v]),
  text: () => `Kontrolliere das Schriftfeld. Auszug aus dem Tabellenbuch: ${Object.entries(NUMMER).map(([k, n]) => `${k} = ${n}`).join(', ')}.`,
  asks: (p) => { const f = FALL[p.v], [n1, n2] = [NUMMER[f.name1], NUMMER[f.name2]]; return [
    wahl('a) Welche Aussage stimmt?', p.o[0], 'Kurzname und Nummer gehören nicht zusammen', [
      ['Kurzname und Nummer gehören richtig zusammen', 'Vergleiche beide Angaben mit dem Auszug.'],
      ['Kurzname ist nach der Norm falsch geschrieben', `Der Kurzname ${f.werkstoff} ist richtig geschrieben.`],
      ['Nummer ist nach der Norm falsch aufgebaut', 'Der Aufbau 1.xxxx stimmt. Die Nummer gehört aber zu einem anderen Stahl.'],
    ]),
    wahl(`b) Verlangt ist ${f.name1}. Welche Nummer gehört hin?`, p.o[1], n1, Object.entries(NUMMER).filter(([, n]) => n !== n1).map(([k, n]) => [n, n === n2 ? `Diese Nummer steht schon im Schriftfeld. Sie gehört zu ${k}.` : `Diese Nummer gehört zu ${k}.`] as [string, string])),
    wahl('c) Was bedeutet +C am Kurznamen?', p.o[2], 'kaltgezogen geliefert', [
      ['warmgewalzt geliefert', 'Kaltgezogen heisst +C.'],
      ['weichgeglüht geliefert', 'Geglüht wäre +A.'],
      ['vergütet geliefert', 'Vergütet wäre +QT.'],
    ]),
    wahl('d) Was verlangt die Angabe DIN 50938?', p.o[3], 'Teil brünieren', [
      ['Teil verzinken', 'Verzinken hat andere Normen und gibt eine metallische Schicht.'],
      ['Teil phosphatieren', 'Phosphatieren ist ähnlich, hat aber eine andere Norm.'],
      ['Teil vernickeln', 'Nickel ist eine metallische Schicht mit eigener Norm.'],
    ]),
  ]; },
  tipps: () => ['Suche zuerst den Kurznamen im Auszug, dann die Nummer aus dem Schriftfeld.', '+C beschreibt den Lieferzustand, nicht die Zusammensetzung.', 'Die Oberfläche wird braun bis schwarz und braucht Öl.'],
  loesung: (p) => { const f = FALL[p.v]; return [
    `a) ${f.nr} gehört zu ${f.name2}, nicht zu ${f.name1}.`, `b) Richtig: ${f.werkstoff} / ${NUMMER[f.name1]}.`,
    'c) +C heisst kaltgezogen. Das C vorher im Namen heisst: gut kalt umformbar.', 'd) DIN 50938 steht für Brünieren. Die dünne schwarze Schicht schützt nur zusammen mit Öl leicht vor Rost.',
    ...(p.v === 0 ? ['Genau diese Verwechslung steht im Normen-Auszug S. 542 und 543.'] : []),
  ]; },
  loesungsbild: (p) => B.kopf({ ...FALL[p.v], gut: NUMMER[FALL[p.v].name1], rahmen: 'nr' }),
});
export const FALL = [
  { name: 'Lasche', werkstoff: 'S235JRC+C', name1: 'S235JRC', name2: 'E295GC', nr: NUMMER.E295GC },
  { name: 'Gabelbolzen', werkstoff: 'E295GC+C', name1: 'E295GC', name2: 'S235JRC', nr: NUMMER.S235JRC, spanend: true },
];

export const EINZELTEILE_TASKS: Task[] = [mze1, mze2, mze3, mze4, mze5, mze6, mze7, mze8, mze9, mze10, mze11, mze12, mze13, mze14];
