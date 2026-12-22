// Kapitel «Bohren, Senken, Reiben» (Paket P43, 11.12.2026).
// Quellen: Rechenbuch Metall S. 220–224 und 284 (Teil C), Tabellenbuch Metall S. 343–350, Fachkunde Metall S. 144–155,
// QN «Mathematik Repetition» Nr. 3 (Anschnittlänge). Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
import { task, type Ask, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { eq, f as fk, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { tolVon } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { stufen as stufenBild } from '../drehen/bilder';
import * as B from './bilder';
import {
  ANSCHNITT_FORM, ANSCHNITT_TB, GEWINDE, VC_GEWINDE, C1, C2, KC, KC_BOHREN, KC_H, RB_BOHREN, RB_D, SENK_D, STUFEN, TB_BOHREN, TB_D, TB_REIBEN, TB_SENKEN,
  anschnitt, anschnittTb, antrieb, drehzahl, hauptzeit, kcAus, kcKlar, kcSpalte, kcTabelle, leistung, naechsteStufe, querschnitt,
  reibzugabe, schnittgeschw, schnittkraft, spanbreite, spandicke, stufeKlar, vorschubgeschw, weg, zeitspan, zwischen,
} from './rechnen';

const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;

// ---------- Helfer ----------
/** Zahlenantwort. Kleine Werte unter 1 zeigen mindestens 3 Stellen (z. B. t_h = 0,315 min). */
export const num = (k: string, unit: string, val: number, d?: number, tol?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d: Math.abs(val) < 1 && d < 3 ? 3 : d } : {}), ...(tol ? { tol } : {}) });
/** fmt mit mindestens 3 Stellen bei Werten unter 1 (passend zu num). */
export const fz = (x: number, d = 2) => fmt(x, Math.abs(x) < 1 && d < 3 ? 3 : d);
const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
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
const asksVon = (id: string, p: unknown) => AUFGABEN.find((t) => t.id === id)!.asks(p);
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
const n0 = (x: number) => fmt(Math.round(x));
const m = (dmm: number) => fmt(dmm / 1000, 4);
const sin2 = (s: number) => fmt(Math.sin(((s / 2) * Math.PI) / 180), 3);
const tan2 = (s: number) => fmt(Math.tan(((s / 2) * Math.PI) / 180), 3);
const reihe = (xs: number[], d = 2) => xs.map((x) => fmt(x, d)).join(' / ');

// Stufen einer Bohrmaschine: wie die Drehmaschine im Kapitel Drehen (geometrisch gestuft)
const BOHR_STUFEN = STUFEN;
const klar = (n: number) => n > 110 && n < 2600 && stufeKlar(n, BOHR_STUFEN);

const TEILE = ['Schaft', 'Spannut', 'Führungsfase', 'Hauptschneide', 'Querschneide'] as const;
const TEIL_WARUM: Record<(typeof TEILE)[number], string> = {
  Schaft: 'Der Schaft wird im Bohrfutter oder in der Spannzange gespannt. Er schneidet nicht.',
  Spannut: 'Die wendelförmige Spannut führt die Späne hinaus. Ihre Steigung gibt den Drallwinkel.',
  Führungsfase: 'Die schmale Führungsfase am Umfang führt den Bohrer in der Bohrung.',
  Hauptschneide: 'Die zwei Hauptschneiden an der Spitze tragen die Zerspanung. Zwischen ihnen liegt der Spitzenwinkel.',
  Querschneide: 'Die Querschneide verbindet in der Mitte die Hauptschneiden. Sie schneidet nicht, sie quetscht.',
};

type Typ = 'N' | 'H' | 'W';
const TYP_STOFF: [string, Typ][] = [
  ['S235JR (Baustahl)', 'N'], ['C45 (Vergütungsstahl)', 'N'], ['16MnCr5 (Einsatzstahl)', 'N'], ['EN-GJL-200 (Gusseisen)', 'N'],
  ['CuZn39Pb3 (Messing, kurzspanend)', 'H'], ['PMMA (Plexiglas)', 'H'],
  ['AlMg3 (Aluminium-Knetlegierung)', 'W'], ['PA (Polyamid)', 'W'], ['PVC (Kunststoff, weich)', 'W'],
];
const TYP_WARUM: Record<Typ, string> = {
  N: 'Typ N (normal, Drall 19° … 40°, σ = 118°) ist für Stahl bis R_m 1000 N/mm² und Gusseisen.',
  H: 'Typ H (kleiner Drall 10° … 19°, σ = 118°) ist für spröde, kurzspanende Werkstoffe wie Messing und Plexiglas.',
  W: 'Typ W (grosser Drall 27° … 47°, σ = 130°) ist für weiche, langspanende Werkstoffe wie Aluminium, PA und PVC.',
};

/** Probleme beim Bohren nach TB S. 350, eigene Worte. */
const BO_PROBLEME: { p: string; a: string; w: string; f: [string, string][] }[] = [
  { p: 'Die Hauptschneiden nützen sich schnell ab', a: 'v_c und f kleiner, Freiwinkel grösser', w: 'Weniger Hitze und weniger Reibung an der Freifläche. Den Bohrer öfter nachschleifen.', f: [['v_c und f grösser, Freiwinkel grösser', 'Mehr v_c und f heisst mehr Hitze und mehr Kraft an der Schneide.'], ['v_c und f kleiner, Freiwinkel kleiner', 'Mit kleinem Freiwinkel reibt die Freifläche am Bohrungsgrund.'], ['v_c grösser, f kleiner, Bohrer länger', 'Mehr v_c gibt mehr Hitze, ein langer Bohrer schwingt.']] },
  { p: 'Die Bohrung wird zu gross', a: 'Bohrer kürzer spannen, symmetrisch schleifen', w: 'Ungleiche Schneiden drücken den Bohrer zur Seite. Ein kurzer Bohrer biegt sich weniger.', f: [['Bohrer länger spannen, v_c stark erhöhen', 'Ein langer Bohrer biegt sich mehr und verläuft.'], ['Bohrer kürzer spannen, einseitig schleifen', 'Kurz ist gut. Einseitig geschliffen schneidet aber eine Schneide allein, das Loch wird grösser.'], ['Bohrer länger spannen, symmetrisch schleifen', 'Symmetrisch ist gut. Ein lang gespannter Bohrer biegt sich aber zur Seite.']] },
  { p: 'Späne stauen sich in den Spannuten', a: 'f und Kühlmittel grösser, v_c kleiner', w: 'Mit mehr Vorschub brechen die Späne kürzer, das Kühlmittel spült sie heraus. Breitere Nuten helfen auch.', f: [['f und Kühlmittel kleiner, v_c grösser', 'Kleiner Vorschub gibt lange Bandspäne, ohne Kühlmittel bleiben sie stecken.'], ['f kleiner, v_c grösser, Nut schmaler', 'In einer schmalen Nut haben die Späne noch weniger Platz.'], ['f gleich, v_c grösser, Bohrer länger', 'Schnellere Späne in einer langen Nut stauen sich noch mehr.']] },
  { p: 'Am Bohrungsausgang entsteht viel Grat', a: 'f kleiner, Bohrer symmetrisch schleifen', w: 'Mit kleinem Vorschub drückt der Bohrer den Restboden nicht heraus, er schneidet ihn.', f: [['f grösser, Bohrer symmetrisch schleifen', 'Mit viel Vorschub drückt der Bohrer den Werkstoff am Ausgang heraus.'], ['f grösser, Schneidkanten mehr verrunden', 'Runde Kanten drücken mehr und schneiden weniger. Das gibt mehr Grat.'], ['f gleich, Schneidkanten mehr verrunden', 'Die Kantenverrundung muss kleiner werden, nicht grösser.']] },
  { p: 'Der Bohrer vibriert und rattert', a: 'f kleiner, Bohrer kürzer spannen', w: 'Ein kurz gespannter Bohrer ist steifer. Danach die Schnittwerte prüfen.', f: [['f grösser, Bohrer länger spannen', 'Ein langer Bohrer ist weniger steif und schwingt mehr.'], ['f kleiner, Bohrer länger spannen', 'f stimmt, aber die grosse Auskraglänge macht den Bohrer weich.'], ['f grösser, Bohrer kürzer spannen', 'Die Länge stimmt, aber mehr Vorschub gibt mehr Kraft.']] },
  { p: 'Die Hauptschneiden brechen aus', a: 'f und Freiwinkel kleiner, kürzer spannen', w: 'Ein kleinerer Freiwinkel lässt mehr Werkstoff hinter der Schneide stehen. Sie wird stabiler.', f: [['f und Freiwinkel grösser, kürzer spannen', 'Grosser Freiwinkel macht die Schneide dünn, viel Vorschub belastet sie mehr.'], ['f kleiner, Freiwinkel grösser, länger spannen', 'Die Schneide wird dünner und der Bohrer schwingt mehr.'], ['f grösser, Freiwinkel kleiner, länger spannen', 'Der Freiwinkel stimmt, aber Vorschub und Länge belasten die Schneide.']] },
];

/** Verschleissformen am HM-Bohrer nach FK S. 147 Tabelle 1, eigene Worte. */
const BO_VERSCHLEISS: { ort: B.Verschleissort; p: string; a: string; w: string; f: [string, string][] }[] = [
  { ort: 'schneide', p: 'An den Schneiden klebt Werkstoff fest (Aufbauschneide)', a: 'v_c zu klein, Bohrer ohne Beschichtung', w: 'Auch zu wenig Öl im Kühlschmiermittel fördert Aufbauschneiden.', f: [['v_c zu gross, Bohrer mit Beschichtung', 'Bei hoher v_c klebt weniger. Die Beschichtung hilft gegen das Kleben.'], ['v_c zu gross, Werkstück viel zu hart', 'Das gibt Verschleiss an der Fase. Harte Werkstoffe kleben kaum.'], ['v_c richtig, zu viel Öl im Kühlmittel', 'Mehr Öl schmiert besser und verhindert das Kleben.']] },
  { ort: 'schneide', p: 'An der Schneide brechen kleine Stücke aus', a: 'Schneidstoff zu spröde, Schnitt unterbrochen', w: 'Schläge und Temperaturwechsel sind Gift für sprödes Hartmetall. Auch schlechte Kühlschmierung zählt dazu.', f: [['Schneidstoff zu zäh, Schnitt ohne Unterbruch', 'Ein zäher Schneidstoff bricht gerade nicht aus.'], ['Schneidstoff zu zäh, Schnitt unterbrochen', 'Der Unterbruch stimmt, aber zäher Schneidstoff erträgt ihn besser.'], ['Schneidstoff beschichtet, gut geschmiert', 'Beides schützt den Bohrer.']] },
  { ort: 'ecke', p: 'Die Schneidenecke und der Anfang der Fase sind abgenützt', a: 'v_c zu gross, Vorschub zu klein', w: 'Die Ecke ist aussen und hat die grösste Geschwindigkeit, also am meisten Hitze. Kleiner Vorschub heisst viele Umdrehungen pro Loch.', f: [['v_c zu klein, Vorschub zu gross', 'Das nützt eher die Querschneide ab, nicht die Ecke aussen.'], ['v_c zu klein, Vorschub zu klein', 'Der Vorschub stimmt. Bei kleiner v_c bleibt die Ecke aber kühl.'], ['v_c zu gross, Vorschub zu gross', 'v_c stimmt. Bei grossem Vorschub reibt die Ecke aber weniger lang.']] },
  { ort: 'fase', p: 'Die Führungsfase ist abgenützt', a: 'v_c zu gross, Werkstück zu hart', w: 'Die Fase reibt an der Bohrungswand. Schlechte Kühlschmierung macht es noch schlimmer.', f: [['v_c zu klein, Werkstück zu weich', 'Weiche Werkstoffe und kleine v_c schonen die Fase.'], ['v_c zu klein, Werkstück zu hart', 'Das harte Werkstück stimmt, aber kleine v_c gibt weniger Reibwärme.'], ['v_c zu gross, Werkstück zu weich', 'v_c stimmt, aber ein weicher Werkstoff nützt die Fase wenig ab.']] },
  { ort: 'quer', p: 'Die Querschneide in der Mitte ist abgenützt', a: 'v_c zu klein, Vorschub zu gross', w: 'Die Querschneide schneidet nicht, sie drückt. Grosser Vorschub drückt stärker. Auch eine zu schmale Querschneide ist eine Ursache.', f: [['v_c zu gross, Vorschub zu klein', 'Das nützt die Schneidenecke aussen ab. In der Mitte ist die Geschwindigkeit fast null.'], ['v_c zu gross, Vorschub zu gross', 'Der Vorschub stimmt. In der Mitte ist die Geschwindigkeit aber eher zu klein.'], ['v_c zu klein, Vorschub zu klein', 'v_c stimmt. Kleiner Vorschub entlastet aber die Querschneide.']] },
];

/** Wahl der Gewindebohrer-Form nach TB S. 344, eigene Worte. */
const GB_FAELLE: { fall: string; sack: boolean; a: string; w: string; f: [string, string][] }[] = [
  { fall: 'Durchgangsloch in langspanendem Baustahl', sack: false, a: 'Form B: Schälanschnitt, 4,5 · P', w: 'Der Schälanschnitt schiebt die langen Späne nach vorne aus dem Loch.', f: [['Form E: kurzer Anschnitt, 1,75 · P', 'Form E ist für Sacklöcher mit kurzem Auslauf.'], ['Form C: kurzer Anschnitt, 2,5 · P', 'Form C ist für kurzspanende Werkstoffe und Sacklöcher.'], ['Form D: Anschnitt 4,5 · P', 'Form D ist für Sacklöcher mit langem Gewindeauslauf. Der Schälanschnitt fehlt.']] },
  { fall: 'Sackloch, das Gewinde muss fast bis zum Grund gehen', sack: true, a: 'Form E: kurzer Anschnitt, 1,75 · P', w: 'Im Anschnitt ist das Gewinde nicht fertig. Je kürzer er ist, desto näher kommt das Gewinde an den Grund.', f: [['Form A: langer Anschnitt, 7 · P', 'Beim langen Anschnitt fehlt unten viel Gewinde. Form A ist nur für Durchgangslöcher.'], ['Form B: Schälanschnitt, 4,5 · P', 'Form B schiebt die Späne nach vorne. Im Sackloch bleiben sie stecken.'], ['Form D: Anschnitt 4,5 · P', 'Form D braucht einen langen Gewindeauslauf.']] },
  { fall: 'Sackloch in kurzspanendem Gusseisen', sack: true, a: 'Form C: kurzer Anschnitt, 2,5 · P', w: 'Form C passt für kurzspanende Werkstoffe, im Sackloch und im Durchgangsloch.', f: [['Form A: langer Anschnitt, 7 · P', 'Form A ist nur für Durchgangslöcher.'], ['Form B: Schälanschnitt, 4,5 · P', 'Form B ist für lange Späne in Durchgangslöchern.'], ['Form A oder B: beide gehen im Sackloch', 'A und B sind nur für Durchgangslöcher.']] },
  { fall: 'Sackloch mit viel Platz unter dem Gewinde (langer Auslauf)', sack: true, a: 'Form D: Anschnitt 4,5 · P', w: 'Mit langem Auslauf darf der Anschnitt lang sein. Dann verteilt sich die Arbeit auf mehr Zähne.', f: [['Form A: Anschnitt 7 · P', 'Form A ist nur für Durchgangslöcher.'], ['Form B: Schälanschnitt 4,5 · P', 'Der Schälanschnitt schiebt die Späne nach vorne ins Sackloch.'], ['Form E: Anschnitt 1,75 · P', 'Form E braucht es nur bei kurzem Auslauf. Hier ist genug Platz.']] },
];

export const AUFGABEN: Task[] = [
  // ================= Karte bohrer =================
  task({
    id: 'bo1', karte: 'bohrer', stufe: 1, familie: 'bild', src: FK('145'),
    title: 'Teile am Spiralbohrer',
    gen: () => ({ nr: rng(0, 4, 1), o: mische(4) }),
    draw: () => B.bohrer({ nummern: true, n: 'n' }),
    text: (p) => `Wie heisst der Teil mit der Nummer ${p.nr + 1}?`,
    asks: (p) => {
      const t = TEILE[p.nr];
      const andere = TEILE.filter((x) => x !== t);
      const drei = [andere[p.nr % 4], andere[(p.nr + 1) % 4], andere[(p.nr + 2) % 4]];
      return [wahl('Teil', p.o, t, drei.map((x) => [x, TEIL_WARUM[x]] as [string, string]))];
    },
    tipps: () => ['Oben wird gespannt, unten wird geschnitten.', 'Die Spannuten winden sich um den Bohrer. Am Rand bleibt eine schmale Fase stehen.', 'An der Spitze: zwei Hauptschneiden, in der Mitte die Querschneide.'],
    loesung: (p) => [`Richtig: ${r(TEILE[p.nr])}.`, '1 Schaft, 2 Spannut, 3 Führungsfase, 4 Hauptschneide, 5 Querschneide (an der Spitze).', TEIL_WARUM[TEILE[p.nr]]],
  }),

  task({
    id: 'bo2', karte: 'bohrer', stufe: 1, familie: 'begruenden', src: `${TB('345')}, ${FK('145')}`,
    title: 'Bohrertyp N, H oder W?',
    gen: () => ({ i: rng(0, TYP_STOFF.length - 1, 1), o: mische(3) }),
    draw: () => B.typen(),
    text: (p) => `Du bohrst in ${TYP_STOFF[p.i][0]}. Welchen Bohrertyp nimmst du?`,
    asks: (p) => {
      const t = TYP_STOFF[p.i][1];
      const alle: Typ[] = ['N', 'H', 'W'];
      return [wahl('Typ', p.o, `Typ ${t}`, alle.filter((x) => x !== t).map((x) => [`Typ ${x}`, TYP_WARUM[x]] as [string, string]))];
    },
    tipps: () => ['N = normal, H = hart/spröde, W = weich.', 'Kurze Späne (Messing, Plexiglas): kleiner Drallwinkel.', 'Lange, weiche Späne (Aluminium, Kunststoff): grosser Drallwinkel, Spitzenwinkel 130°.'],
    loesung: (p) => [`Richtig: ${r(`Typ ${TYP_STOFF[p.i][1]}`)}.`, TYP_WARUM[TYP_STOFF[p.i][1]], 'Fachkunde ordnet Typ H auch harten, hochfesten Werkstoffen zu. Das Tabellenbuch nennt für H vor allem kurzspanende Werkstoffe.'],
  }),

  task({
    id: 'bo3', karte: 'bohrer', stufe: 2, familie: 'bild', src: TB('345'),
    title: 'Typ am Drallwinkel erkennen',
    gen: () => ({ t: pick(['N', 'H', 'W'] as Typ[]), o: mische(3) }),
    draw: (p) => B.typen({ nur: p.t, namen: false }),
    text: () => 'Das Bild zeigt einen Spiralbohrer mit seinem Drallwinkel und Spitzenwinkel. Welcher Bohrertyp ist es?',
    asks: (p) => [wahl('Typ', p.o, `Typ ${p.t}`, (['N', 'H', 'W'] as Typ[]).filter((x) => x !== p.t).map((x) => [`Typ ${x}`, TYP_WARUM[x]] as [string, string]))],
    tipps: () => ['Tabellenbuch: Drallwinkel N 19° … 40°, H 10° … 19°, W 27° … 47°.', 'Spitzenwinkel: N und H 118°, W 130°.', 'Steile Spannuten (kleiner Drall): H. Flache Spannuten und 130°: W.'],
    loesung: (p) => [`Richtig: ${r(`Typ ${p.t}`)}.`, TYP_WARUM[p.t]],
  }),

  task({
    id: 'bo4', karte: 'bohrer', stufe: 1, familie: 'begruenden', src: `${FK('146')}, ${TB('345')}`,
    title: 'Spitzenwinkel wählen',
    gen: () => ({ q: rng(0, 2, 1), o: mische(4) }),
    draw: () => B.bohrer({ sigmaText: 'σ = ?', f: 'f', n: 'n' }),
    text: (p) => `Welcher Spitzenwinkel σ passt ${['zum normalen Spiralbohrer für Stahl (die meisten Bohrer)', 'zum Bohren von harten, stark verschleissenden Kunststoffen (Fachkunde)', 'zum Typ W in der Regelausführung (Tabellenbuch)'][p.q]}?`,
    asks: (p) => {
      const W: [string, string][] = [
        ['118°', 'Die meisten Spiralbohrer haben 118°: Typ N und H.'],
        ['90°', 'Kleiner Winkel: gute Zentrierung, für harte, verschleissende Kunststoffe.'],
        ['130°', 'Typ W hat in der Regelausführung 130° für weiche, zähe Werkstoffe.'],
        ['140°', 'Fachkunde: 140° für langspanende Leichtmetalle. Nicht die Regelausführung.'],
      ];
      const ri = [0, 1, 2][p.q];
      return [wahl('σ', p.o, W[ri][0], W.filter((_, i) => i !== ri))];
    },
    tipps: () => ['Der Normalfall ist 118°.', 'Kleiner Spitzenwinkel zentriert gut, grosser gibt bessere Spanabfuhr bei weichen Werkstoffen.', 'Tabellenbuch: N und H 118°, W 130°.'],
    loesung: (p) => [`Richtig: ${r(['118°', '90°', '130°'][p.q])}.`, 'Merke: 90° harte Kunststoffe, 118° Normalfall (Stahl), 130° Typ W, 140° langspanende Leichtmetalle.'],
  }),

  task({
    id: 'bo5', karte: 'bohrer', stufe: 2, familie: 'waswaere', src: FK('146'),
    title: 'Was wäre wenn: anderer Spitzenwinkel',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: (p) => B.bohrer({ sigmaText: p.q === 0 ? 'σ = 140°' : 'σ = 90°', sigma: p.q === 0 ? 140 : 90 }),
    text: (p) => p.q === 0
      ? 'Statt 118° schleifst du einen Spitzenwinkel von 140° an. Was passiert?'
      : 'Statt 118° schleifst du einen Spitzenwinkel von 90° an. Was passiert?',
    asks: (p) => p.q === 0
      ? [wahl('Folge', p.o, 'Anschnitt kürzer, Bohrer verläuft eher', [
        ['Anschnitt länger, Bohrer verläuft eher', 'Grösserer Spitzenwinkel: flachere Spitze, der Anschnitt wird kürzer.'],
        ['Anschnitt kürzer, Bohrer zentriert besser', 'Ein flacher Bohrer zentriert schlechter. Er verläuft eher, die Bohrung wird grösser.'],
        ['Anschnitt länger, Bohrer zentriert besser', 'Das gilt für einen kleineren Spitzenwinkel.'],
      ])]
      : [wahl('Folge', p.o, 'Anschnitt länger, Schneiden verschleissen mehr', [
        ['Anschnitt kürzer, Schneiden verschleissen mehr', 'Spitzere Spitze: Der Anschnitt wird länger (l_s = 0,6 · d bei 80°).'],
        ['Anschnitt länger, Bohrer verläuft leichter', 'Kleiner Spitzenwinkel zentriert gut. Verlaufen ist das Problem bei grossem Winkel.'],
        ['Anschnitt kürzer, Bohrer zentriert schlechter', 'Beides falsch: länger und besser zentriert.'],
      ])],
    tipps: () => ['l_s = d : (2 · tan (σ : 2)). Grösseres σ: tan grösser, l_s kleiner.', 'Fachkunde: Grosser Spitzenwinkel führt eher zum Verlaufen.', 'Kleiner Spitzenwinkel: gute Zentrierung und Wärmeabfuhr, aber mehr Schneidenverschleiss.'],
    loesung: (p) => p.q === 0
      ? [eq('l_s = d : (2 · tan (σ : 2))'), `140°: l_s ≈ 0,18 · d statt 0,3 · d. Die Spitze wird flach, der Bohrer verläuft eher. ${r('Anschnitt kürzer, Bohrer verläuft eher.')}`]
      : [eq('l_s = d : (2 · tan (σ : 2))'), `90°: l_s = 0,5 · d statt 0,3 · d. Gute Zentrierung, aber die Schneiden werden länger belastet. ${r('Anschnitt länger, mehr Verschleiss.')}`],
  }),

  task({
    id: 'bo6', karte: 'bohrer', stufe: 2, familie: 'fehler', src: FK('146'),
    title: 'Fehler finden: falsch geschliffener Bohrer',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.bohrer({ sigmaText: 'σ', f: 'f' }),
    text: (p) => `Ein Bohrer wurde falsch nachgeschliffen: ${['Die beiden Hauptschneiden sind ungleich lang, die Spitze liegt nicht in der Mitte', 'Die beiden Hauptschneiden haben ungleiche Winkel zur Achse, gleich lang', 'Der Freiwinkel ist viel zu klein', 'Der Freiwinkel ist viel zu gross'][p.q]}. Welche Folge erwartest du?`,
    asks: (p) => {
      const F: [string, string][] = [
        ['Die Bohrung wird im ⌀ zu gross', 'Bei ungleich langen Schneiden dreht die Spitze aussermittig. Die Bohrung wird zu gross.'],
        ['Nur eine Schneide schneidet', 'Bei ungleichen Winkeln trägt eine Schneide fast alles und wird schnell stumpf.'],
        ['Die Vorschubkraft wird zu gross', 'Zu kleiner Freiwinkel: Der Bohrer reibt statt zu schneiden, er kann brechen.'],
        ['Die Schneide bricht schnell aus', 'Zu grosser Freiwinkel schwächt die Schneide. Sie bricht aus, der Bohrer hakt ein.'],
      ];
      return [wahl('Folge', p.o, F[p.q][0], F.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Denke an die Spitze: Liegt sie in der Mitte? Arbeiten beide Schneiden gleich?', 'Der Freiwinkel muss frei schneiden lassen, darf die Schneide aber nicht schwächen.', 'Nach dem Schleifen mit der Schleiflehre prüfen.'],
    loesung: (p) => [`Richtig: ${r(['Die Bohrung wird im ⌀ zu gross', 'Nur eine Schneide schneidet', 'Die Vorschubkraft wird zu gross', 'Die Schneide bricht schnell aus'][p.q])}.`, 'Richtiger Hinterschliff bei 118°: Die Querschneide steht unter etwa 55° zu den Hauptschneiden.'],
  }),

  task({
    id: 'bo7', karte: 'bohrer', stufe: 2, familie: 'begruenden', src: `${TB('343')}, ${FK('147–148')}`,
    title: 'Welcher Bohrer für welche Bohrung?',
    gen: () => ({ q: rng(0, 2, 1), o: mische(3) }),
    draw: (p) => B.bohrung({ d: ['⌀40', '⌀8 IT8', '⌀6,5'][p.q], l: ['2 · d', 'l', 'l'][p.q], titel: 'Bohrung' }),
    text: (p) => `Welcher Bohrer passt? ${['Bohrung ⌀40 mm, 2 · d tief, Toleranz ±0,1 mm, viele Teile auf dem Bearbeitungszentrum.', 'Bohrung ⌀8 mm direkt ins Volle in IT8, Werkstück aus gehärtetem Stahl.', 'Bohrung ⌀6,5 mm in IT10, ein Einzelteil aus Baustahl, möglichst günstig.'][p.q]}`,
    asks: (p) => {
      const Bo: [string, string][] = [
        ['Wendeschneidplatten-Vollbohrer', 'Für grosse Durchmesser (12 … 60 mm) und kurze Tiefen (2 … 4 · d). Platten wechseln statt nachschleifen.'],
        ['Vollhartmetall-Spiralbohrer', 'Steif und verschleissfest: bis IT8 ins Volle, auch für gehärteten Stahl.'],
        ['HSS-Spiralbohrer', 'Standardbohrer, günstig, für IT10. Bis etwa 20 mm.'],
      ];
      return [wahl('Bohrer', p.o, Bo[p.q][0], Bo.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Tabellenbuch: HSS ca. 0,2 … 20 mm, IT10. VHM ca. 1 … 20 mm, IT8. Wendeschneidplatten 12 … 60 mm, ±0,1 mm.', 'Gehärteter Stahl braucht einen harten Schneidstoff.', 'Grosser Durchmesser: Wendeschneidplatten.'],
    loesung: (p) => [`Richtig: ${r(['Wendeschneidplatten-Vollbohrer', 'Vollhartmetall-Spiralbohrer', 'HSS-Spiralbohrer'][p.q])}.`, 'HSS: günstig, zäh, IT10. VHM: steif, höhere Schnittwerte, IT8, auch gehärtet. Wendeschneidplatten: grosse ⌀, Geometrie bleibt gleich.'],
  }),

  // ================= Karte schnittdaten =================
  task({
    id: 'bo8', karte: 'schnittdaten', stufe: 1, familie: 'rechnen', src: `${FK('145')}, Beispiel`,
    title: 'Drehzahl und Vorschubgeschwindigkeit',
    gen: erst({ d: 10, vc: 20, f: 0.1 }, () => ({ d: rng(4, 25, 1), vc: rng(15, 45, 1), f: pick([0.08, 0.1, 0.12, 0.15, 0.2, 0.25]) })),
    draw: (p) => B.bohrer({ d: `⌀${p.d}`, f: `f = ${fmt(p.f)}`, n: 'n', vc: 'v_c' }),
    text: (p) => `Gebohrt wird mit ${l(`d = ${p.d} mm`)}, ${v(`v_c = ${p.vc} m/min`)} und ${l(`f = ${fmt(p.f)} mm`)}. Berechne a) die Drehzahl n und b) die Vorschubgeschwindigkeit v_f.`,
    asks: (p) => { const n = drehzahl(p.vc, p.d); return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vorschubgeschw(n, p.f), 1)]; },
    fehler: (p) => fehlerOhneGleiche(asksVon('bo8', p), [
      { ask: 0, v: p.vc / (Math.PI * p.d), msg: 'd in mm und v_c in m/min passen nicht. d in m einsetzen (durch 1000).' },
      { ask: 1, v: drehzahl(p.vc, p.d) / p.f, msg: 'v_f = n · f (mal, nicht geteilt).' },
    ]),
    tipps: (p) => ['n = v_c : (π · d), d in m.', `${p.d} mm = ${m(p.d)} m`, 'v_f = n · f'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d);
      return [eq('n = v_c : (π · d)'), `a) ${eq(`n = ${p.vc} m/min : (π · ${m(p.d)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`v_f = n · f = ${n0(n)} 1/min · ${fmt(p.f)} mm = ${fmt(n * p.f, 1)} mm/min`)}`];
    },
  }),

  task({
    id: 'bo9', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('220')}, Beispiel`,
    title: 'Schnittdaten aus der Tabelle (Rechenbuch)',
    gen: erst({ g: 1, w: 'C45', d: 14 }, () => { const g = rng(0, 2, 1); return { g, w: pick(RB_BOHREN[g].werkstoffe), d: pick([6, 7, 9, 10, 11, 13, 14, 15]) }; }),
    draw: (p) => B.bohrer({ d: `⌀${p.d}`, f: 'f', n: 'n', vc: 'v_c' }),
    text: (p) => {
      const G = RB_BOHREN[p.g];
      return `Durchgangsbohrungen ${l(`d = ${p.d} mm`)} in ${p.w}, HSS-Bohrer beschichtet. Rechenbuch-Tabelle: ${v(`v_c = ${G.vc.join(' – ')} m/min`)} (Startwert in der Mitte), ${l(`f = ${reihe(G.f)} mm`)} für d = ${RB_D.join(' / ')} mm. Bestimme a) v_c (Startwert), b) n stufenlos, c) f (zwischen den Spalten linear einschalten) und d) v_f.`;
    },
    asks: (p) => {
      const G = RB_BOHREN[p.g], n = drehzahl(G.vc[1], p.d), f = zwischen(RB_D, G.f, p.d);
      return [num('a) v_c', 'm/min', G.vc[1], 0), num('b) n', '1/min', n, 0), num('c) f', 'mm', f, 3, 0.03), num('d) v_f', 'mm/min', n * f, 1, 0.03)];
    },
    fehler: (p) => {
      const G = RB_BOHREN[p.g];
      return fehlerOhneGleiche(asksVon('bo9', p), [
        { ask: 0, v: G.vc[2], msg: 'Das ist der grösste Wert. Startwert ist der mittlere (fett gedruckte) Wert.' },
        { ask: 1, v: drehzahl(G.vc[2], p.d), msg: 'Mit dem grössten v_c gerechnet. Nimm den Startwert.' },
      ]);
    },
    tipps: (p) => ['Startwert = mittlerer Wert der Spalte v_c.', `d = ${p.d} mm liegt zwischen zwei Spalten: Wert anteilig dazwischen nehmen.`, 'n = v_c : (π · d), v_f = n · f'],
    loesung: (p) => {
      const G = RB_BOHREN[p.g], n = drehzahl(G.vc[1], p.d), f = zwischen(RB_D, G.f, p.d);
      const i = RB_D.findIndex((x) => x >= p.d);
      return [
        `a) Startwert: ${eq(`v_c = ${G.vc[1]} m/min`)}`,
        `b) ${eq(`n = ${G.vc[1]} m/min : (π · ${m(p.d)} m) = ${n0(n)} 1/min`)}`,
        `c) Zwischen d = ${RB_D[i - 1]} mm (${fmt(G.f[i - 1])}) und ${RB_D[i]} mm (${fmt(G.f[i])}): ${eq(`f ≈ ${fmt(f, 3)} mm`)}`,
        `d) ${eq(`v_f = n · f = ${n0(n)} 1/min · ${fmt(f, 3)} mm = ${fmt(n * f, 1)} mm/min`)}`,
        'Rechenbuch-Beispiel: f = 0,14 mm bei d = 14 mm (zwischen 0,13 und 0,15).',
      ];
    },
  }),

  task({
    id: 'bo10', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('284')}, Nr. 1 b)`,
    title: 'Drehzahlstufe an der Bohrmaschine',
    gen: erst({ d: 22, vc: 25 }, () => { for (;;) { const d = rng(4, 30, 1), vc = rng(12, 40, 1); if (klar(drehzahl(vc, d))) return { d, vc }; } }),
    draw: (p) => stufenBild({ n: drehzahl(p.vc, p.d) }),
    text: (p) => `Eine Säulenbohrmaschine mit Stufenrädergetriebe hat die Drehzahlen ${BOHR_STUFEN.join(' – ')} 1/min. Gebohrt wird ${l(`d = ${p.d} mm`)} mit ${v(`v_c = ${p.vc} m/min`)}. Berechne a) n, b) die einzustellende Drehzahl (nächstliegende Stufe) und c) die tatsächliche Schnittgeschwindigkeit.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n, BOHR_STUFEN);
      return [num('a) n', '1/min', n, 0), ganz('b) n gewählt', s, '1/min'), num('c) v_c', 'm/min', schnittgeschw(p.d, s), 1)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n, BOHR_STUFEN), i = BOHR_STUFEN.indexOf(s);
      const andere = n > s ? BOHR_STUFEN[i + 1] : BOHR_STUFEN[i - 1];
      return andere ? [{ ask: 1, v: andere, msg: `Diese Stufe liegt weiter weg von ${n0(n)} 1/min. Nimm die nächstliegende.` }] : [];
    },
    tipps: () => ['n = v_c : (π · d)', 'Die Stufe suchen, die am nächsten liegt.', 'Tatsächlich: v_c = π · d · n mit der gewählten Stufe.'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), s = naechsteStufe(n, BOHR_STUFEN);
      return [eq('n = v_c : (π · d)'), `a) ${eq(`n = ${p.vc} m/min : (π · ${m(p.d)} m) = ${n0(n)} 1/min`)}`, `b) Nächstliegende Stufe: ${r(`n = ${s} 1/min`)}`, `c) ${eq(`v_c = π · ${m(p.d)} m · ${s} 1/min = ${fmt(schnittgeschw(p.d, s), 1)} m/min`)}`];
    },
    loesungsbild: (p) => stufenBild({ n: drehzahl(p.vc, p.d), wahl: naechsteStufe(drehzahl(p.vc, p.d), BOHR_STUFEN) }),
  }),

  task({
    id: 'bo11', karte: 'schnittdaten', stufe: 1, familie: 'schaetzen',
    title: 'Kopfrechnen: Drehzahl beim Bohren',
    gen: () => ({ d: pick([5, 10, 20, 25]), vc: pick([15, 20, 30, 45, 60]), o: mische(4) }),
    draw: (p) => B.bohrer({ d: `⌀${p.d}`, vc: `v_c = ${p.vc} m/min`, n: 'n' }),
    text: (p) => `Ohne Taschenrechner: ${l(`d = ${p.d} mm`)}, ${v(`v_c = ${p.vc} m/min`)}. Welche Drehzahl passt? Tipp: π ≈ 3.`,
    asks: (p) => {
      const n = Math.round(drehzahl(p.vc, p.d) / 10) * 10;
      return [wahl('n etwa', p.o, `${fmt(n)} 1/min`, [
        [`${fmt(n * 10)} 1/min`, 'Zehnmal zu gross: mm und m prüfen.'],
        [`${fmt(Math.round(n / 10))} 1/min`, 'Zehnmal zu klein: mm und m prüfen.'],
        [`${fmt(n * 2)} 1/min`, 'Doppelt so gross: Du hast mit dem Radius gerechnet.'],
      ])];
    },
    tipps: (p) => [`π · d ≈ 3 · ${m(p.d)} m = ${fmt((3 * p.d) / 1000, 3)} m`, `n ≈ ${p.vc} : ${fmt((3 * p.d) / 1000, 3)}`, 'Grob rechnen, dann die nächste Antwort wählen.'],
    loesung: (p) => [eq('n = v_c : (π · d)'), eq(`n ≈ ${p.vc} : ${fmt((3 * p.d) / 1000, 3)} ≈ ${n0(p.vc / (0.003 * p.d))} 1/min`), `Genau: ${n0(drehzahl(p.vc, p.d))} 1/min. Kleine Bohrer brauchen hohe Drehzahlen.`],
  }),

  task({
    id: 'bo12', karte: 'schnittdaten', stufe: 2, familie: 'umgekehrt',
    title: 'Umgekehrt: Vorschub aus der CNC-Anzeige',
    gen: () => ({ d: rng(6, 20, 1), n: rng(400, 2400, 10), f: pick([0.08, 0.1, 0.12, 0.15, 0.18, 0.2, 0.25]) }),
    draw: (p) => B.bohrer({ d: `⌀${p.d}`, f: 'f = ?', n: `n = ${p.n}` }),
    text: (p) => `An der CNC-Maschine stehen ${v(`S = n = ${p.n} 1/min`)} und ${v(`F = v_f = ${fmt(p.n * p.f)} mm/min`)}. Der Bohrer hat ${l(`d = ${p.d} mm`)}. Berechne a) den Vorschub f je Umdrehung und b) die Schnittgeschwindigkeit v_c.`,
    asks: (p) => [num('a) f', 'mm', p.f, 3), num('b) v_c', 'm/min', schnittgeschw(p.d, p.n), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('bo12', p), [
      { ask: 0, v: p.n / (p.n * p.f), msg: 'Umgekehrt geteilt. f = v_f : n.' },
      { ask: 1, v: Math.PI * p.d * p.n, msg: 'Einheit: d in m einsetzen, dann kommt m/min heraus.' },
    ]),
    tipps: () => ['v_f = n · f nach f umstellen.', 'f = v_f : n', 'v_c = π · d · n, d in m.'],
    loesung: (p) => [eq('f = v_f : n'), `a) ${eq(`f = ${fmt(p.n * p.f)} mm/min : ${p.n} 1/min = ${fmt(p.f, 3)} mm`)}`, `b) ${eq(`v_c = π · ${m(p.d)} m · ${p.n} 1/min = ${fmt(schnittgeschw(p.d, p.n), 1)} m/min`)}`],
  }),

  task({
    id: 'bo13', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${TB('349')}, Anwendungsbeispiel`,
    title: 'Schnittdaten aus dem Tabellenbuch',
    gen: erst({ z: 2, hm: true, d: 12 }, () => ({ z: rng(0, TB_BOHREN.length - 1, 1), hm: pick([true, false]), d: pick([5, 8, 12, 16]) })),
    draw: (p) => B.bohrer({ d: `⌀${p.d}`, f: 'f', n: 'n', vc: 'v_c' }),
    text: (p) => {
      const Z = TB_BOHREN[p.z], vc = p.hm ? Z.hm : Z.hss;
      return `Bohrer aus ${p.hm ? 'Hartmetall' : 'HSS'}, beschichtet, ${l(`d = ${p.d} mm`)}. Werkstoff ${Z.bsp}: ${Z.name}. Tabellenbuch: ${v(`v_c = ${vc.join(' – ')} m/min`)} (Mitte = Startwert), ${l(`f = ${reihe(Z.f)} mm`)} für d = ${TB_D.join(' / ')} mm. Bestimme a) v_c, b) f, c) n und d) v_f.`;
    },
    asks: (p) => {
      const Z = TB_BOHREN[p.z], vc = (p.hm ? Z.hm : Z.hss)[1], f = Z.f[TB_D.indexOf(p.d)], n = drehzahl(vc, p.d);
      return [num('a) v_c', 'm/min', vc, 0), num('b) f', 'mm', f, 2), num('c) n', '1/min', n, 0), num('d) v_f', 'mm/min', n * f, 1)];
    },
    fehler: (p) => {
      const Z = TB_BOHREN[p.z];
      return fehlerOhneGleiche(asksVon('bo13', p), [
        { ask: 0, v: (p.hm ? Z.hss : Z.hm)[1], msg: `Falsche Spalte: Der Bohrer ist aus ${p.hm ? 'Hartmetall' : 'HSS'}.` },
      ]);
    },
    tipps: () => ['Zuerst die richtige Spalte (HSS oder Hartmetall), dann den Startwert.', 'f in der Spalte des Bohrerdurchmessers ablesen.', 'n = v_c : (π · d), v_f = n · f'],
    loesung: (p) => {
      const Z = TB_BOHREN[p.z], vc = (p.hm ? Z.hm : Z.hss)[1], f = Z.f[TB_D.indexOf(p.d)], n = drehzahl(vc, p.d);
      return [eq('n = v_c : (π · d)'), `a) ${eq(`v_c = ${vc} m/min`)} (Startwert)`, `b) ${eq(`f = ${fmt(f)} mm`)}`, `c) ${eq(`n = ${vc} m/min : (π · ${m(p.d)} m) = ${n0(n)} 1/min`)}`, `d) ${eq(`v_f = ${n0(n)} 1/min · ${fmt(f)} mm = ${fmt(n * f, 1)} mm/min`)}`, 'Hartmetall erlaubt 3- bis 5-mal grössere Schnittgeschwindigkeiten als HSS.'];
    },
  }),

  // ================= Karte kraft =================
  task({
    id: 'bo14', karte: 'kraft', stufe: 1, familie: 'rechnen', src: `${RB('221')}, ${TB('349')}`,
    title: 'Spanungsdicke und Spanungsquerschnitt',
    gen: erst({ d: 14, f: 0.18, s: 118 }, () => ({ d: rng(6, 30, 1), f: pick([0.08, 0.1, 0.12, 0.15, 0.18, 0.2, 0.25, 0.3]), s: pick([118, 118, 130, 140]) })),
    draw: () => B.schneide({ h: 'h', b: 'b', fz: 'f_z', sigma: 'σ/2' }),
    text: (p) => `Ein Spiralbohrer (2 Schneiden) mit ${l(`d = ${p.d} mm`)} und σ = ${p.s}° bohrt mit ${l(`f = ${fmt(p.f)} mm`)}. Berechne je Schneide a) den Vorschub f_z, b) die Spanungsdicke h, c) die Spanungsbreite b und d) den Spanungsquerschnitt A.`,
    asks: (p) => [num('a) f_z', 'mm', p.f / 2, 3), num('b) h', 'mm', spandicke(p.f, p.s), 3), num('c) b', 'mm', spanbreite(p.d, p.s), 2), num('d) A', 'mm²', querschnitt(p.d, p.f), 3)],
    fehler: (p) => fehlerOhneGleiche(asksVon('bo14', p), [
      { ask: 1, v: p.f * Math.sin((p.s / 2) * Math.PI / 180), msg: 'Jede Schneide nimmt nur f : 2 ab: h = f : 2 · sin (σ : 2).' },
      { ask: 1, v: (p.f / 2) * Math.sin(p.s * Math.PI / 180), msg: 'Mit dem halben Spitzenwinkel rechnen: sin (σ : 2).' },
      { ask: 3, v: (p.d * p.f) / 2, msg: 'A gilt je Schneide: A = d · f : 4.' },
    ]),
    tipps: () => ['f_z = f : 2 (zwei Schneiden).', 'h = f_z · sin (σ : 2), b = d : (2 · sin (σ : 2)).', 'A = b · h = d · f : 4'],
    loesung: (p) => [
      `a) ${eq(`f_z = f : 2 = ${fmt(p.f)} mm : 2 = ${mm(p.f / 2, 3)}`)}`,
      `b) ${eq(`h = f_z · sin (σ : 2) = ${fmt(p.f / 2, 3)} mm · sin ${p.s / 2}° = ${mm(spandicke(p.f, p.s), 3)}`)}`,
      `c) ${eq(`b = d : (2 · sin (σ : 2)) = ${p.d} mm : (2 · ${sin2(p.s)}) = ${mm(spanbreite(p.d, p.s))}`)}`,
      `d) ${eq(`A = d · f : 4 = ${p.d} mm · ${fmt(p.f)} mm : 4 = ${fmt(querschnitt(p.d, p.f), 3)} mm²`)}`,
      `Kontrolle: b · h = ${fmt(spanbreite(p.d, p.s) * spandicke(p.f, p.s), 3)} mm². Der Spitzenwinkel fällt bei A heraus.`,
    ],
  }),

  task({
    id: 'bo15', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('221')}, Beispiel`,
    title: 'Schnittkraft je Schneide (Tabelle k_c)',
    gen: erst({ w: 'S235JR', d: 14, f: 0.18, hss: true, stumpf: true }, () => {
      for (;;) {
        const w = pick(Object.keys(KC_BOHREN)), f = pick([0.1, 0.12, 0.15, 0.18, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8]);
        if (kcKlar(spandicke(f, 118))) return { w, d: rng(6, 30, 1), f, hss: pick([true, false]), stumpf: pick([true, false]) };
      }
    }),
    draw: (p) => B.schneide({ h: 'h', fz: 'f_z', sigma: 'σ/2', fc: 'F_c', d: `⌀${p.d}` }),
    text: (p) => `In eine Leiste aus ${p.w} wird mit einem ${p.hss ? 'HSS-Bohrer' : 'Hartmetall-Bohrer'} ${p.stumpf ? 'mit Abstumpfung' : 'ohne Abstumpfung'} gebohrt: ${l(`d = ${p.d} mm`)}, ${l(`f = ${fmt(p.f)} mm`)}, σ = 118°. Tabelle k_c in N/mm² für h = ${reihe(KC_H)} mm: ${fk(KC_BOHREN[p.w].join(' / '))}. C_1: HSS 1,2, HM 1,0. C_2: mit Abstumpfung 1,3, ohne 1,0. Berechne a) h, b) k_c (Spalte mit dem nächsten h), c) A und d) F_c je Schneide.`,
    asks: (p) => {
      const h = spandicke(p.f, 118), kc = kcTabelle(p.w, h), A = querschnitt(p.d, p.f);
      return [num('a) h', 'mm', h, 3), ganz('b) k_c', kc, 'N/mm²'), num('c) A', 'mm²', A, 3), num('d) F_c', 'N', schnittkraft(A, kc, p.hss ? C1.HSS : C1.HM, p.stumpf ? C2.stumpf : C2.scharf), 0)];
    },
    fehler: (p) => {
      const h = spandicke(p.f, 118), kc = kcTabelle(p.w, h), A = querschnitt(p.d, p.f), c1 = p.hss ? 1.2 : 1, c2 = p.stumpf ? 1.3 : 1;
      return fehlerOhneGleiche(asksVon('bo15', p), [
        { ask: 3, v: A * kc, msg: 'C_1 und C_2 fehlen.' },
        { ask: 3, v: 2 * A * kc * c1 * c2, msg: 'F_c gilt je Schneide. A = d · f : 4, nicht d · f : 2.' },
        { ask: 1, v: kcTabelle(p.w, p.f), msg: 'Spalte nach der Spanungsdicke h wählen, nicht nach dem Vorschub f.' },
      ]);
    },
    tipps: () => ['h = f : 2 · sin 59°', 'In der Tabelle die Spalte mit dem nächsten h nehmen.', 'A = d · f : 4; F_c = A · k_c · C_1 · C_2'],
    loesung: (p) => {
      const h = spandicke(p.f, 118), kc = kcTabelle(p.w, h), A = querschnitt(p.d, p.f), c1 = p.hss ? 1.2 : 1, c2 = p.stumpf ? 1.3 : 1;
      return [
        eq('F_c = A · k_c · C_1 · C_2'),
        `a) ${eq(`h = ${fmt(p.f)} mm : 2 · sin 59° = ${mm(h, 3)}`)}`,
        `b) Spalte h = ${fmt(KC_H[kcSpalte(h)])} mm: ${eq(`k_c = ${kc} N/mm²`)}`,
        `c) ${eq(`A = ${p.d} mm · ${fmt(p.f)} mm : 4 = ${fmt(A, 3)} mm²`)}`,
        `d) ${eq(`F_c = ${fmt(A, 3)} mm² · ${kc} N/mm² · ${fmt(c1)} · ${fmt(c2)} = ${n0(schnittkraft(A, kc, c1, c2))} N`)}`,
      ];
    },
  }),

  task({
    id: 'bo16', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('222')}, Beispiel`,
    title: 'Schnittleistung und Antriebsleistung',
    gen: erst({ Fc: 3473, vc: 30, eta: 0.8, d: 14 }, () => ({ Fc: rng(800, 6000, 10), vc: rng(12, 90, 1), eta: pick([0.7, 0.75, 0.8, 0.85]), d: rng(8, 30, 1) })),
    draw: () => B.schneide({ fc: 'F_c', vc: 'v_c' }),
    text: (p) => `Beim Bohren ${l(`d = ${p.d} mm`)} wirkt an jeder der zwei Schneiden ${fk(`F_c = ${fmt(p.Fc)} N`)}. Schnittgeschwindigkeit ${v(`v_c = ${p.vc} m/min`)}, Wirkungsgrad η = ${fmt(p.eta)}. Berechne a) die Schnittleistung P_c und b) die Antriebsleistung P_1 in kW.`,
    asks: (p) => { const Pc = leistung(p.Fc, p.vc); return [num('a) P_c', 'kW', Pc, 2), num('b) P_1', 'kW', antrieb(Pc, p.eta), 2)]; },
    fehler: (p) => fehlerOhneGleiche(asksVon('bo16', p), [
      { ask: 0, v: leistung(p.Fc, p.vc) * 2, msg: 'F_c wirkt in der Mitte der Schneide, dort ist die Geschwindigkeit nur v_c : 2.' },
      { ask: 0, v: leistung(p.Fc, p.vc) / 2, msg: 'Es gibt zwei Schneiden: z = 2.' },
      { ask: 0, v: leistung(p.Fc, p.vc) * 60, msg: 'v_c in m/s einsetzen: durch 60.' },
      { ask: 1, v: leistung(p.Fc, p.vc) * p.eta, msg: 'Die Maschine braucht mehr: P_1 = P_c : η.' },
    ]),
    tipps: () => ['P_c = z · F_c · v_c : 2', 'z = 2 Schneiden. F_c greift in der Mitte der Schneide an (halber Radius).', 'v_c in m/s: m/min : 60. Dann P_1 = P_c : η.'],
    loesung: (p) => {
      const Pc = leistung(p.Fc, p.vc);
      return [eq('P_c = z · F_c · v_c : 2'), `a) ${eq(`P_c = 2 · ${fmt(p.Fc)} N · ${p.vc} m : 60 s : 2 = ${n0(Pc * 1000)} W = ${fz(Pc, 2)} kW`)}`, `b) ${eq(`P_1 = P_c : η = ${fz(Pc, 2)} kW : ${fmt(p.eta)} = ${fz(Pc / p.eta, 2)} kW`)}`, 'Die Schneide ist innen langsamer als aussen. Im Mittel zählt die halbe Schnittgeschwindigkeit.'];
    },
  }),

  task({
    id: 'bo17', karte: 'kraft', stufe: 3, familie: 'kette', src: `${TB('349')}, Beispiel`,
    title: 'Kette: k_c aus dem Basiswert bis zur Leistung',
    gen: erst({ w: '42CrMo4', d: 16, vc: 17, f: 0.14, hss: true, stumpf: true, eta: 0.8 }, () => ({
      w: pick(['S235JR', 'E295', 'C45', '16MnCr5', '42CrMo4', 'GJL-200']), d: rng(8, 25, 1), vc: rng(12, 40, 1), f: pick([0.1, 0.12, 0.14, 0.16, 0.2, 0.25]), hss: true, stumpf: pick([true, false]), eta: pick([0.75, 0.8, 0.85]),
    })),
    draw: (p) => B.schneide({ h: 'h', fz: 'f_z', sigma: 'σ/2', fc: 'F_c', vc: 'v_c', d: `⌀${p.d}` }),
    text: (p) => `${p.w}, HSS-Spiralbohrer σ = 118° ${p.stumpf ? 'mit Abstumpfung (C_2 = 1,3)' : 'ohne Abstumpfung (C_2 = 1,0)'}, C_1 = 1,2. ${l(`d = ${p.d} mm`)}, ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, η = ${fmt(p.eta)}. Tabellenbuch: ${fk(`k<sub>c1.1</sub> = ${KC[p.w].kc11} N/mm²`)}, m_c = ${fmt(KC[p.w].mc)}. Berechne a) h, b) k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>, c) A, d) F_c, e) P_c und f) P_1.`,
    asks: (p) => {
      const h = spandicke(p.f, 118), kc = kcAus(KC[p.w].kc11, KC[p.w].mc, h), A = querschnitt(p.d, p.f), Fc = schnittkraft(A, kc, 1.2, p.stumpf ? 1.3 : 1), Pc = leistung(Fc, p.vc);
      return [num('a) h', 'mm', h, 3), num('b) k_c', 'N/mm²', kc, 0), num('c) A', 'mm²', A, 3), num('d) F_c', 'N', Fc, 0), num('e) P_c', 'kW', Pc, 2), num('f) P_1', 'kW', Pc / p.eta, 2)];
    },
    fehler: (p) => {
      const h = spandicke(p.f, 118);
      return fehlerOhneGleiche(asksVon('bo17', p), [
        { ask: 1, v: KC[p.w].kc11 * h ** KC[p.w].mc, msg: 'Geteilt, nicht mal: k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>. Dünne Späne brauchen mehr Kraft pro mm².' },
        { ask: 0, v: p.f * Math.sin(59 * Math.PI / 180), msg: 'h = f : 2 · sin (σ : 2). Jede Schneide nimmt die Hälfte des Vorschubs.' },
      ]);
    },
    tipps: () => ['h = f : 2 · sin 59°, dann k_c mit der Taste x^y.', 'A = d · f : 4; F_c = k_c · A · C_1 · C_2.', 'P_c = z · F_c · v_c : 2 (v_c in m/s), P_1 = P_c : η.'],
    loesung: (p) => {
      const h = spandicke(p.f, 118), kc = kcAus(KC[p.w].kc11, KC[p.w].mc, h), A = querschnitt(p.d, p.f), c2 = p.stumpf ? 1.3 : 1, Fc = schnittkraft(A, kc, 1.2, c2), Pc = leistung(Fc, p.vc);
      return [eq('F_c = A · k_c · C_1 · C_2'), 
        `a) ${eq(`h = ${fmt(p.f)} mm : 2 · sin 59° = ${mm(h, 4)}`)}`,
        `b) ${eq(`k_c = ${KC[p.w].kc11} N/mm² : ${fmt(h, 4)}^${fmt(KC[p.w].mc)} = ${n0(kc)} N/mm²`)}`,
        `c) ${eq(`A = ${p.d} mm · ${fmt(p.f)} mm : 4 = ${fmt(A, 3)} mm²`)}`,
        `d) ${eq(`F_c = ${n0(kc)} N/mm² · ${fmt(A, 3)} mm² · 1,2 · ${fmt(c2)} = ${n0(Fc)} N`)}`,
        `e) ${eq(`P_c = 2 · ${n0(Fc)} N · ${p.vc} m : (60 s · 2) = ${n0(Pc * 1000)} W = ${fz(Pc, 2)} kW`)}`,
        `f) ${eq(`P_1 = ${fz(Pc, 2)} kW : ${fmt(p.eta)} = ${fz(Pc / p.eta, 2)} kW`)}`,
      ];
    },
  }),

  task({
    id: 'bo18', karte: 'kraft', stufe: 3, familie: 'kette', knobel: true, src: `${RB('284')}, Nr. 3`,
    title: 'Reicht die Antriebsleistung?',
    gen: erst({ w: 'S235JR', d: 25, vc: 80, f: 0.32, s: 140, stumpf: true, Pm: 15, eta: 0.9, o: mische(3) }, () => {
      for (;;) {
        const w = pick(Object.keys(KC_BOHREN)), f = pick([0.15, 0.2, 0.25, 0.3, 0.32, 0.4]), s = pick([118, 140]);
        if (!kcKlar(spandicke(f, s))) continue;
        const d = rng(14, 32, 1), vc = rng(50, 100, 5), stumpf = pick([true, false]), eta = pick([0.8, 0.85, 0.9]);
        const P1 = leistung(schnittkraft(querschnitt(d, f), kcTabelle(w, spandicke(f, s)), 1, stumpf ? 1.3 : 1), vc) / eta;
        const Pm = Math.round(P1 * pick([0.6, 0.75, 1.3, 1.6]) * 2) / 2;
        if (Pm >= 1 && Math.abs(Pm - P1) > 0.15 * P1) return { w, d, vc, f, s, stumpf, Pm, eta, o: mische(3) };
      }
    }),
    draw: (p) => B.schneide({ h: 'h', sigma: 'σ/2', fc: 'F_c', vc: 'v_c', d: `⌀${p.d}` }),
    text: (p) => `Eine Maschine hat die Antriebsleistung ${fmt(p.Pm)} kW (η = ${fmt(p.eta)}). Ein beschichteter Hartmetall-Bohrer (C_1 = 1,0, σ = ${p.s}°, ${p.stumpf ? 'mit Abstumpfung' : 'ohne Abstumpfung'}) bohrt ${l(`d = ${p.d} mm`)} in ${p.w} mit ${v(`v_c = ${p.vc} m/min`)} und ${l(`f = ${fmt(p.f)} mm`)}. Tabelle k_c in N/mm² für h = ${reihe(KC_H)} mm: ${fk(KC_BOHREN[p.w].join(' / '))}. Berechne a) h, b) k_c, c) F_c, d) P_c, e) die nötige Antriebsleistung P_1 und f) entscheide.`,
    asks: (p) => {
      const h = spandicke(p.f, p.s), kc = kcTabelle(p.w, h), Fc = schnittkraft(querschnitt(p.d, p.f), kc, 1, p.stumpf ? 1.3 : 1), Pc = leistung(Fc, p.vc), P1 = Pc / p.eta;
      const ok = P1 <= p.Pm;
      return [num('a) h', 'mm', h, 3), ganz('b) k_c', kc, 'N/mm²'), num('c) F_c', 'N', Fc, 0), num('d) P_c', 'kW', Pc, 2), num('e) P_1', 'kW', P1, 2),
        wahl('f) Leistung', p.o, ok ? 'Ja, die Leistung reicht' : 'Nein, sie reicht nicht', [
          [ok ? 'Nein, sie reicht nicht' : 'Ja, die Leistung reicht', `Vergleiche: nötig ${fz(P1, 2)} kW, vorhanden ${fmt(p.Pm)} kW.`],
          ['Nur ohne Abstumpfung', 'Gefragt ist der angegebene Zustand der Schneide. Vergleiche P_1 mit der Maschinenleistung.'],
        ])];
    },
    tipps: () => ['h = f : 2 · sin (σ : 2), dann die Spalte mit dem nächsten h.', 'F_c = d · f : 4 · k_c · C_1 · C_2; P_c = z · F_c · v_c : 2.', 'P_1 = P_c : η mit der Maschinenleistung vergleichen.'],
    loesung: (p) => {
      const h = spandicke(p.f, p.s), kc = kcTabelle(p.w, h), A = querschnitt(p.d, p.f), c2 = p.stumpf ? 1.3 : 1, Fc = schnittkraft(A, kc, 1, c2), Pc = leistung(Fc, p.vc), P1 = Pc / p.eta;
      return [eq('P_1 = P_c : η'), 
        `a) ${eq(`h = ${fmt(p.f)} mm : 2 · sin ${p.s / 2}° = ${mm(h, 3)}`)} → ${eq(`k_c = ${kc} N/mm²`)} (b)`,
        `c) ${eq(`F_c = ${fmt(A, 3)} mm² · ${kc} N/mm² · 1,0 · ${fmt(c2)} = ${n0(Fc)} N`)}`,
        `d) ${eq(`P_c = 2 · ${n0(Fc)} N · ${p.vc} m : (60 s · 2) = ${fz(Pc, 2)} kW`)}`,
        `e) ${eq(`P_1 = ${fz(Pc, 2)} kW : ${fmt(p.eta)} = ${fz(P1, 2)} kW`)}`,
        `f) ${fz(P1, 2)} kW ${P1 <= p.Pm ? '≤' : '>'} ${fmt(p.Pm)} kW: ${r(P1 <= p.Pm ? 'Die Leistung reicht.' : 'Die Leistung reicht nicht.')}`,
      ];
    },
  }),

  task({
    id: 'bo19', karte: 'kraft', stufe: 3, familie: 'kette', src: `${RB('284')}, Nr. 2`,
    title: 'Getriebedeckel: Zeitspanungsvolumen und Leistung',
    gen: erst({ w: 'S235JR', d: 11, vc: 35, f: 0.25, eta: 0.8 }, () => {
      for (;;) { const f = pick([0.12, 0.15, 0.2, 0.25, 0.3]); if (kcKlar(spandicke(f, 118))) return { w: pick(Object.keys(KC_BOHREN)), d: rng(6, 20, 1), vc: rng(15, 40, 1), f, eta: pick([0.75, 0.8, 0.85]) }; }
    }),
    draw: (p) => B.bohrer({ d: `⌀${p.d}`, f: `f = ${fmt(p.f)}`, n: 'n', vc: `v_c = ${p.vc} m/min` }),
    text: (p) => `In einen Deckel aus ${p.w} wird mit einem beschichteten HSS-Bohrer ohne Abstumpfung (C_1 = 1,2, C_2 = 1,0) gebohrt: ${l(`d = ${p.d} mm`)}, ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, σ = 118°, η = ${fmt(p.eta)}. Tabelle k_c in N/mm² für h = ${reihe(KC_H)} mm: ${fk(KC_BOHREN[p.w].join(' / '))}. Berechne a) A je Schneide, b) k_c, c) das Zeitspanungsvolumen Q = (π · d² : 4) · v_f in cm³/min und d) P_1.`,
    asks: (p) => {
      const A = querschnitt(p.d, p.f), kc = kcTabelle(p.w, spandicke(p.f, 118)), n = drehzahl(p.vc, p.d), Q = zeitspan(p.d, vorschubgeschw(n, p.f));
      const P1 = leistung(schnittkraft(A, kc, 1.2, 1), p.vc) / p.eta;
      return [num('a) A', 'mm²', A, 3), ganz('b) k_c', kc, 'N/mm²'), num('c) Q', 'cm³/min', Q, 2), num('d) P_1', 'kW', P1, 2)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, p.d), vf = n * p.f;
      return fehlerOhneGleiche(asksVon('bo19', p), [
        { ask: 2, v: (Math.PI * p.d * p.d / 4) * vf, msg: 'Das sind mm³/min. Durch 1000 gibt cm³/min.' },
        { ask: 2, v: Math.PI * p.d * vf / 1000, msg: 'Fläche der Bohrung: π · d² : 4, nicht π · d.' },
      ]);
    },
    tipps: () => ['A = d · f : 4; h = f : 2 · sin 59° für die Spalte.', 'n = v_c : (π · d), v_f = n · f, Q = Bohrungsfläche · v_f.', 'F_c = A · k_c · C_1 · C_2, P_c = 2 · F_c · v_c : 2, P_1 = P_c : η.'],
    loesung: (p) => {
      const A = querschnitt(p.d, p.f), h = spandicke(p.f, 118), kc = kcTabelle(p.w, h), n = drehzahl(p.vc, p.d), vf = n * p.f, Q = zeitspan(p.d, vf), Fc = schnittkraft(A, kc, 1.2, 1), Pc = leistung(Fc, p.vc);
      return [eq('Q = π · d² : 4 · v_f'), 
        `a) ${eq(`A = ${p.d} mm · ${fmt(p.f)} mm : 4 = ${fmt(A, 3)} mm²`)}`,
        `b) ${eq(`h = ${fmt(h, 3)} mm`)} → ${eq(`k_c = ${kc} N/mm²`)}`,
        `c) ${eq(`n = ${n0(n)} 1/min; v_f = ${fmt(vf, 1)} mm/min; Q = π · (${p.d} mm)² : 4 · ${fmt(vf, 1)} mm/min = ${fz(Q, 2)} cm³/min`)}`,
        `d) ${eq(`F_c = ${n0(Fc)} N; P_c = ${fmt(Pc, 3)} kW; P_1 = P_c : ${fmt(p.eta)} = ${fz(Pc / p.eta, 2)} kW`)}`,
      ];
    },
  }),

  task({
    id: 'bo20', karte: 'kraft', stufe: 2, familie: 'fehler', src: `${RB('221–222')}, ${TB('349')}`,
    title: 'Fehler finden: Schnittkraft beim Bohren',
    gen: () => ({ e: rng(0, 3, 1), d: rng(10, 24, 2), f: pick([0.15, 0.2, 0.25]), o: mische(4) }),
    draw: () => B.schneide({ h: 'h', fz: 'f_z', sigma: 'σ/2', fc: 'F_c', vc: 'v_c' }),
    text: (p) => {
      const Z = [
        `h = ${fmt(p.f)} mm : 2 · sin 59°; A = ${p.d} mm · ${fmt(p.f)} mm : 4; P_c = 2 · F_c · v_c`,
        `h = ${fmt(p.f)} mm : 2 · sin 59°; A = ${p.d} mm · ${fmt(p.f)} mm : 2; P_c = 2 · F_c · v_c : 2`,
        `h = ${fmt(p.f)} mm · sin 59°; A = ${p.d} mm · ${fmt(p.f)} mm : 4; P_c = 2 · F_c · v_c : 2`,
        `h = ${fmt(p.f)} mm : 2 · sin 118°; A = ${p.d} mm · ${fmt(p.f)} mm : 4; P_c = 2 · F_c · v_c : 2`,
      ];
      return `Luca rechnet für einen Spiralbohrer mit σ = 118°: ${eq(Z[p.e])}. Ein Teil ist falsch. Welcher?`;
    },
    asks: (p) => {
      const F: [string, string][] = [
        ['P_c: das «: 2» fehlt', 'F_c wirkt in der Mitte der Schneide, dort ist die Geschwindigkeit v_c : 2.'],
        ['A: es muss «: 4» heissen', 'A gilt je Schneide: A = d · f : 4.'],
        ['h: es fehlt «f : 2»', 'Jede Schneide nimmt den halben Vorschub: h = f : 2 · sin (σ : 2).'],
        ['h: σ : 2 im Sinus fehlt', 'Im Sinus steht der halbe Spitzenwinkel σ : 2 = 59°.'],
      ];
      return [wahl('Fehler', p.o, F[p.e][0], F.filter((_, i) => i !== p.e))];
    },
    tipps: () => ['Vergleiche Zeile für Zeile mit der Formelkarte.', 'h = f : 2 · sin (σ : 2); A = d · f : 4', 'P_c = z · F_c · v_c : 2'],
    loesung: (p) => [`Richtig: ${r(['P_c: das «: 2» fehlt', 'A: es muss «: 4» heissen', 'h: es fehlt «f : 2»', 'h: σ : 2 im Sinus fehlt'][p.e])}.`, eq('h = f : 2 · sin (σ : 2); A = d · f : 4; F_c = A · k_c · C_1 · C_2; P_c = z · F_c · v_c : 2')],
  }),

  task({
    id: 'bo21', karte: 'kraft', stufe: 2, familie: 'waswaere', src: RB('221'),
    title: 'Was wäre wenn: doppelter Vorschub oder Durchmesser',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: () => B.schneide({ h: 'h', fz: 'f_z', fc: 'F_c' }),
    text: (p) => p.q === 0
      ? 'Gleicher Bohrer, gleiches d. Der Vorschub f wird verdoppelt. Was passiert mit der Schnittkraft F_c?'
      : 'Gleicher Vorschub f, gleicher Werkstoff. Der Bohrerdurchmesser d wird verdoppelt. Was passiert mit F_c?',
    asks: (p) => {
      const O: [string, string][] = [
        ['F_c wächst, aber nicht doppelt', 'Bei doppeltem f wird h doppelt so gross. Dickere Späne haben ein kleineres k_c.'],
        ['F_c wird genau doppelt so gross', 'Bei doppeltem d wird A doppelt so gross, h bleibt gleich, also auch k_c.'],
        ['F_c wird genau viermal so gross', 'A = d · f : 4 wächst nur linear mit d und mit f.'],
        ['F_c bleibt ungefähr gleich gross', 'A wird grösser, also auch F_c.'],
      ];
      return [wahl('F_c', p.o, O[p.q][0], O.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['F_c = A · k_c mit A = d · f : 4.', 'h = f : 2 · sin (σ : 2) hängt nur von f ab, nicht von d.', 'k_c sinkt, wenn h grösser wird (Tabelle).'],
    loesung: (p) => p.q === 0
      ? [eq('F_c = d · f : 4 · k_c(h)'), `Beispiel S235JR: h 0,08 → 0,15 mm, k_c 2735 → 2457 N/mm². F_c steigt nur um den Faktor ${fz((2 * 2457) / 2735, 2)}. ${r('Weniger als doppelt.')}`]
      : [eq('F_c = d · f : 4 · k_c(h)'), `h bleibt gleich, k_c bleibt gleich, A doppelt: ${r('F_c genau doppelt so gross.')} Die Drehzahl muss bei gleichem v_c halbiert werden.`],
  }),

  // ================= Karte zeit =================
  task({
    id: 'bo22', karte: 'zeit', stufe: 1, familie: 'rechnen', src: 'QN Mathematik Repetition Nr. 3; Rechenbuch Metall S. 223',
    title: 'Anschnittlänge am Spiralbohrer',
    gen: erst({ d: 30, s: 118 }, () => ({ d: rng(5, 40, 1), s: pick([80, 118, 118, 130, 140]) })),
    draw: (p) => B.bohrung({ sigma: p.s, ls: 'l_s = ?', d: `⌀${p.d}` }),
    text: (p) => `Wie gross ist die Anschnittlänge l_s eines Spiralbohrers mit ${l(`d = ${p.d} mm`)} und dem Spitzenwinkel σ = ${p.s}°? Hinweis: In der Schule heisst diese Länge auch l_a. Im Rechenbuch ist l_a der Anlauf, der Anschnitt heisst l_s.`,
    asks: (p) => [num('l_s', 'mm', anschnitt(p.d, p.s), 2)],
    fehler: (p) => fehlerOhneGleiche(asksVon('bo22', p), [
      { ask: 0, v: p.d / Math.tan((p.s / 2) * Math.PI / 180), msg: 'Im Hilfsdreieck steht d : 2 gegenüber dem Winkel σ : 2: l_s = d : (2 · tan (σ : 2)).' },
      { ask: 0, v: p.d / (2 * Math.tan(p.s * Math.PI / 180)), msg: 'Mit dem halben Spitzenwinkel rechnen: tan (σ : 2).' },
      { ask: 0, v: (p.d / 2) * Math.tan((p.s / 2) * Math.PI / 180), msg: 'tan = Gegenkathete : Ankathete = (d : 2) : l_s. Also durch tan teilen.' },
    ]),
    tipps: () => ['Hilfsdreieck: halber Durchmesser d : 2, Anschnitt l_s, Winkel σ : 2 an der Spitze.', 'tan (σ : 2) = (d : 2) : l_s', 'l_s = d : (2 · tan (σ : 2)). Tabellenbuch: bei 118° etwa 0,3 · d.'],
    loesung: (p) => [
      'geg: ' + `d = ${p.d} mm, σ = ${p.s}°; ges: l_s`,
      eq('l_s = d : (2 · tan (σ : 2))'),
      eq(`l_s = ${p.d} mm : (2 · tan ${p.s / 2}°) = ${p.d} mm : (2 · ${tan2(p.s)}) = ${mm(anschnitt(p.d, p.s))}`),
      `Tabellenbuch: l_s ≈ ${fmt(ANSCHNITT_TB[p.s])} · d = ${mm(anschnittTb(p.d, p.s))}.`,
    ],
  }),

  task({
    id: 'bo23', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('224')}, Beispiel`,
    title: 'Hauptnutzungszeit: Durchgangsbohrungen',
    gen: erst({ l: 45, d: 20, i: 18, vc: 25, f: 0.25, la: 1, lu: 0.8 }, () => ({ l: rng(8, 60, 1), d: rng(6, 30, 1), i: rng(2, 24, 1), vc: rng(15, 35, 1), f: pick([0.1, 0.12, 0.15, 0.2, 0.25, 0.3]), la: pick([0.5, 1, 1.5, 2]), lu: pick([0.8, 1, 1.5, 2]) })),
    draw: () => B.bohrung({ ls: 'l_s', la: 'l_a', l: 'l', lu: 'l_u', L: 'L', f: 'f', n: 'n' }),
    text: (p) => `Ein ${p.l} mm dickes Werkstück erhält ${p.i} Durchgangsbohrungen ${l(`d = ${p.d} mm`)}. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, σ = 118°, Anlauf ${l(`l_a = ${fmt(p.la)} mm`)}, Überlauf ${l(`l_u = ${fmt(p.lu)} mm`)}. Berechne a) l_s, b) den Vorschubweg L, c) n stufenlos und d) die Hauptnutzungszeit t_h für alle Bohrungen.`,
    asks: (p) => {
      const ls = anschnitt(p.d, 118), L = weg.durchgang(p.l, ls, p.la, p.lu), n = drehzahl(p.vc, p.d);
      return [num('a) l_s', 'mm', ls, 2), num('b) L', 'mm', L, 1), num('c) n', '1/min', n, 0), num('d) t_h', 'min', hauptzeit(L, p.i, n, p.f), 2)];
    },
    fehler: (p) => {
      const ls = anschnitt(p.d, 118), L = weg.durchgang(p.l, ls, p.la, p.lu), n = drehzahl(p.vc, p.d);
      return fehlerOhneGleiche(asksVon('bo23', p), [
        { ask: 1, v: p.l + p.la + p.lu, msg: 'Der Anschnitt l_s fehlt: Die Bohrerecken müssen ganz durch.' },
        { ask: 3, v: hauptzeit(L, 1, n, p.f), msg: `Das ist die Zeit für eine Bohrung. Es sind ${p.i} Bohrungen.` },
      ]);
    },
    tipps: () => ['l_s = d : (2 · tan 59°) ≈ 0,3 · d', 'Durchgangsbohrung: L = l + l_s + l_a + l_u', 't_h = L · i : (n · f)'],
    loesung: (p) => {
      const ls = anschnitt(p.d, 118), L = weg.durchgang(p.l, ls, p.la, p.lu), n = drehzahl(p.vc, p.d);
      return [
        `a) ${eq(`l_s = ${p.d} mm : (2 · tan 59°) = ${mm(ls)}`)}`,
        `b) ${eq(`L = ${p.l} + ${fz(ls, 2)} + ${fmt(p.la)} + ${fmt(p.lu)} = ${mm(L, 1)}`)}`,
        `c) ${eq(`n = ${p.vc} m/min : (π · ${m(p.d)} m) = ${n0(n)} 1/min`)}`,
        `d) ${eq(`t_h = L · i : (n · f) = ${fmt(L, 1)} mm · ${p.i} : (${n0(n)} 1/min · ${fmt(p.f)} mm) = ${fz(hauptzeit(L, p.i, n, p.f), 2)} min`)}`,
      ];
    },
  }),

  task({
    id: 'bo24', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${TB('350')}, Beispiel`,
    title: 'Hauptnutzungszeit: Grundlochbohrungen',
    gen: erst({ d: 30, l: 90, f: 0.15, n: 450, i: 15, la: 1, s: 130 }, () => ({ d: rng(8, 32, 1), l: rng(15, 90, 5), f: pick([0.1, 0.15, 0.2, 0.25]), n: pick([250, 355, 450, 500, 710, 1000]), i: rng(2, 20, 1), la: pick([1, 1.5, 2]), s: pick([118, 130, 140]) })),
    draw: (p) => B.bohrung({ art: 'grundloch', sigma: p.s, ls: 'l_s', la: 'l_a', l: 'l', L: 'L', f: 'f', n: 'n' }),
    text: (p) => `${p.i} Grundlochbohrungen ${l(`d = ${p.d} mm`)}, Bohrungstiefe ${l(`l = ${p.l} mm`)}, σ = ${p.s}°, ${v(`n = ${p.n} 1/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${l(`l_a = ${fmt(p.la)} mm`)}. Rechne den Anschnitt mit dem Faktor aus dem Tabellenbuch (80°: 0,6 · d; 118°: 0,3 · d; 130°: 0,23 · d; 140°: 0,18 · d). Berechne a) l_s, b) L und c) t_h.`,
    asks: (p) => {
      const ls = anschnittTb(p.d, p.s), L = weg.grundloch(p.l, ls, p.la);
      return [num('a) l_s', 'mm', ls, 2), num('b) L', 'mm', L, 1), num('c) t_h', 'min', hauptzeit(L, p.i, p.n, p.f), 2)];
    },
    fehler: (p) => {
      const ls = anschnittTb(p.d, p.s);
      return fehlerOhneGleiche(asksVon('bo24', p), [
        { ask: 1, v: p.l + ls + p.la + 1, msg: 'Beim Grundloch gibt es keinen Überlauf: L = l + l_s + l_a.' },
        { ask: 1, v: p.l + p.la, msg: 'Der Anschnitt l_s fehlt. Die Bohrungstiefe l gilt bis zu den Bohrerecken.' },
      ]);
    },
    tipps: (p) => [`l_s = ${fmt(ANSCHNITT_TB[p.s])} · d`, 'Grundloch: L = l + l_s + l_a (kein Überlauf).', 't_h = L · i : (n · f)'],
    loesung: (p) => {
      const ls = anschnittTb(p.d, p.s), L = weg.grundloch(p.l, ls, p.la);
      return [
        `a) ${eq(`l_s = ${fmt(ANSCHNITT_TB[p.s])} · ${p.d} mm = ${mm(ls)}`)}`,
        `b) ${eq(`L = l + l_s + l_a = ${p.l} + ${fz(ls, 2)} + ${fmt(p.la)} = ${mm(L, 1)}`)}`,
        `c) ${eq(`t_h = ${fmt(L, 1)} mm · ${p.i} : (${p.n} 1/min · ${fmt(p.f)} mm) = ${fz(hauptzeit(L, p.i, p.n, p.f), 2)} min`)}`,
      ];
    },
  }),

  task({
    id: 'bo25', karte: 'zeit', stufe: 3, familie: 'kette', src: `${RB('224')}, Nr. 1`,
    title: 'Flanschringe einzeln oder im Paket bohren',
    gen: erst({ k: 60, z: 8, t: 32, d: 25, vc: 28, f: 0.15, lalu: 1.5 }, () => {
      for (;;) {
        const d = rng(10, 26, 1), vc = rng(18, 32, 1);
        if (klar(drehzahl(vc, d))) return { k: pick([30, 45, 60, 90]), z: pick([4, 6, 8]), t: rng(12, 36, 2), d, vc, f: pick([0.12, 0.15, 0.2, 0.25]), lalu: pick([1.5, 2]) };
      }
    }),
    draw: () => B.bohrung({ ls: 'l_s', l: 'l', L: 'L', f: 'f', n: 'n' }),
    text: (p) => `In ${p.k} Flanschringe (Dicke ${l(`${p.t} mm`)}) werden je ${p.z} Bohrungen ${l(`d = ${p.d} mm`)} gebohrt. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, σ = 118°, ${l(`l_a + l_u = ${fmt(p.lalu)} mm`)}. Stufen der Bohrmaschine: ${BOHR_STUFEN.join(' – ')} 1/min. Berechne a) die Drehzahl (nächstliegende Stufe), b) t_h, wenn jeder Ring einzeln gebohrt wird, und c) t_h, wenn je drei Ringe zusammen gebohrt werden.`,
    asks: (p) => {
      const n = naechsteStufe(drehzahl(p.vc, p.d), BOHR_STUFEN), ls = anschnitt(p.d, 118);
      const t1 = hauptzeit(p.t + ls + p.lalu, p.z * p.k, n, p.f), t3 = hauptzeit(3 * p.t + ls + p.lalu, (p.z * p.k) / 3, n, p.f);
      return [ganz('a) n', n, '1/min'), num('b) t_h einzeln', 'min', t1, 1), num('c) t_h zu dritt', 'min', t3, 1)];
    },
    fehler: (p) => {
      const n = naechsteStufe(drehzahl(p.vc, p.d), BOHR_STUFEN), ls = anschnitt(p.d, 118);
      return fehlerOhneGleiche(asksVon('bo25', p), [
        { ask: 2, v: hauptzeit(3 * (p.t + ls + p.lalu), (p.z * p.k) / 3, n, p.f), msg: 'Im Paket fallen Anschnitt, Anlauf und Überlauf nur einmal an: L = 3 · l + l_s + l_a + l_u.' },
        { ask: 1, v: hauptzeit(p.t + ls + p.lalu, p.z, n, p.f), msg: `Das ist ein Ring. Es sind ${p.k} Ringe.` },
      ]);
    },
    tipps: () => ['n = v_c : (π · d), dann nächstliegende Stufe.', 'Einzeln: L = l + l_s + l_a + l_u, i = Bohrungen pro Ring · Anzahl Ringe.', 'Zu dritt: L = 3 · l + l_s + l_a + l_u, i ist dreimal kleiner.'],
    loesung: (p) => {
      const nr = drehzahl(p.vc, p.d), n = naechsteStufe(nr, BOHR_STUFEN), ls = anschnitt(p.d, 118), L1 = p.t + ls + p.lalu, L3 = 3 * p.t + ls + p.lalu;
      const t1 = hauptzeit(L1, p.z * p.k, n, p.f), t3 = hauptzeit(L3, (p.z * p.k) / 3, n, p.f);
      return [eq('t_h = L · i : (n · f)'), 
        `a) ${eq(`n = ${p.vc} : (π · ${m(p.d)}) = ${n0(nr)} 1/min`)} → Stufe ${r(`${n} 1/min`)}`,
        `b) ${eq(`l_s = ${mm(ls)}; L = ${p.t} + ${fz(ls, 2)} + ${fmt(p.lalu)} = ${mm(L1, 2)}; t_h = ${fz(L1, 2)} · ${p.z * p.k} : (${n} · ${fmt(p.f)}) = ${fmt(t1, 1)} min`)}`,
        `c) ${eq(`L = ${3 * p.t} + ${fz(ls, 2)} + ${fmt(p.lalu)} = ${mm(L3, 2)}; t_h = ${fz(L3, 2)} · ${(p.z * p.k) / 3} : (${n} · ${fmt(p.f)}) = ${fmt(t3, 1)} min`)}`,
        `Ersparnis: ${fmt(t1 - t3, 1)} min (Anschnitt und An-/Überlauf nur noch bei jedem dritten Ring).`,
      ];
    },
  }),

  task({
    id: 'bo26', karte: 'zeit', stufe: 3, familie: 'kette', src: `${RB('284')}, Nr. 1`,
    title: 'Wie viele Werkstücke in der Standzeit?',
    gen: erst({ t: 28, d: 22, i: 15, vc: 25, f: 0.2, lalu: 5, T: 20 }, () => {
      for (;;) {
        const d = rng(10, 30, 1), vc = rng(18, 32, 1), t = rng(15, 40, 1), i = rng(4, 16, 1), f = pick([0.15, 0.2, 0.25]), lalu = pick([3, 4, 5]), T = pick([15, 20, 30, 45, 60]);
        const n = drehzahl(vc, d);
        if (!klar(n)) continue;
        const th = hauptzeit(t + anschnitt(d, 118) + lalu, i, naechsteStufe(n, BOHR_STUFEN), f);
        if (T / th >= 1.2 && T / th - Math.floor(T / th) > 0.1) return { t, d, i, vc, f, lalu, T };
      }
    }),
    draw: () => B.bohrung({ ls: 'l_s', la: 'l_a', l: 'l', lu: 'l_u', L: 'L' }),
    text: (p) => `In einen ${p.t} mm dicken Flansch aus GJL-200 werden ${p.i} Bohrungen ${l(`d = ${p.d} mm`)} mit einem HSS-Bohrer (σ = 118°) gebohrt. ${l(`l_a + l_u = ${fmt(p.lalu)} mm`)}, ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}. Bohrmaschine mit Stufen ${BOHR_STUFEN.join(' – ')} 1/min. Berechne a) den Vorschubweg L, b) die einzustellende Drehzahl, c) t_h je Flansch und d) wie viele Flansche ein Bohrer in der Standzeit T = ${p.T} min schafft.`,
    asks: (p) => {
      const L = p.t + anschnitt(p.d, 118) + p.lalu, n = naechsteStufe(drehzahl(p.vc, p.d), BOHR_STUFEN), th = hauptzeit(L, p.i, n, p.f);
      return [num('a) L', 'mm', L, 2), ganz('b) n', n, '1/min'), num('c) t_h', 'min', th, 2), ganz('d) Anzahl', Math.floor(p.T / th))];
    },
    fehler: (p) => {
      const L = p.t + anschnitt(p.d, 118) + p.lalu, n = naechsteStufe(drehzahl(p.vc, p.d), BOHR_STUFEN), th = hauptzeit(L, p.i, n, p.f);
      return fehlerOhneGleiche(asksVon('bo26', p), [
        { ask: 3, v: Math.ceil(p.T / th), msg: 'Abrunden: Der letzte Flansch würde nicht mehr fertig.' },
        { ask: 0, v: p.t + p.lalu, msg: 'Der Anschnitt l_s ≈ 0,3 · d fehlt.' },
      ]);
    },
    tipps: () => ['L = l + l_s + l_a + l_u mit l_s = d : (2 · tan 59°).', 'n rechnen, nächstliegende Stufe, dann t_h = L · i : (n · f).', 'Anzahl = T : t_h, abrunden.'],
    loesung: (p) => {
      const ls = anschnitt(p.d, 118), L = p.t + ls + p.lalu, nr = drehzahl(p.vc, p.d), n = naechsteStufe(nr, BOHR_STUFEN), th = hauptzeit(L, p.i, n, p.f);
      return [eq('t_h = L · i : (n · f)'), 
        `a) ${eq(`L = ${p.t} + ${fz(ls, 2)} + ${fmt(p.lalu)} = ${mm(L, 2)}`)}`,
        `b) ${eq(`n = ${n0(nr)} 1/min`)} → Stufe ${r(`${n} 1/min`)}`,
        `c) ${eq(`t_h = ${fz(L, 2)} mm · ${p.i} : (${n} 1/min · ${fmt(p.f)} mm) = ${fz(th, 2)} min`)}`,
        `d) ${eq(`${p.T} min : ${fz(th, 2)} min = ${fz(p.T / th, 2)}`)} → abrunden: ${r(`${Math.floor(p.T / th)} Flansche`)}`,
      ];
    },
  }),

  task({
    id: 'bo27', karte: 'zeit', stufe: 2, familie: 'fehler', src: `${RB('223')}, Tabelle 1`,
    title: 'Fehler finden: Vorschubweg',
    gen: () => ({ e: rng(0, 2, 1), o: mische(4) }),
    draw: (p) => (p.e === 2 ? B.senken('planeinsenken', { l: 'l', la: 'l_a' }) : B.bohrung({ art: p.e === 0 ? 'grundloch' : 'durchgang', ls: 'l_s', la: 'l_a', l: 'l', lu: 'l_u', L: 'L' })),
    text: (p) => `Noah schreibt für ${['eine Grundlochbohrung', 'eine Durchgangsbohrung', 'eine Senkung für eine Zylinderschraube'][p.e]}: ${eq(['L = l + l_s + l_a + l_u', 'L = l + l_a + l_u', 'L = l + l_s + l_a'][p.e])}. Was ist falsch?`,
    asks: (p) => {
      const F: [string, string][] = [
        ['Beim Grundloch gibt es kein l_u', 'Das Grundloch hat keinen Ausgang. L = l + l_s + l_a.'],
        ['Der Anschnitt l_s fehlt', 'Bei der Durchgangsbohrung müssen auch die Bohrerecken durch: L = l + l_s + l_a + l_u.'],
        ['Beim Senken gibt es kein l_s', 'Der Flachsenker hat eine ebene Stirn. L = l + l_a.'],
        ['Der Anlauf l_a gehört nicht dazu', 'Der Anlauf zählt immer: Das Werkzeug startet mit Abstand.'],
      ];
      return [wahl('Fehler', p.o, F[p.e][0], F.filter((_, i) => i !== p.e))];
    },
    tipps: () => ['Durchgang: L = l + l_s + l_a + l_u.', 'Grundloch: L = l + l_s + l_a.', 'Senken: L = l + l_a.'],
    loesung: (p) => [`Richtig: ${r(['L = l + l_s + l_a', 'L = l + l_s + l_a + l_u', 'L = l + l_a'][p.e])}.`, 'Merke: Überlauf nur, wenn das Werkzeug hinten herausfährt. Anschnitt nur bei Werkzeugen mit Spitze oder Anschnitt (Bohrer, Reibahle).'],
  }),

  task({
    id: 'bo28', karte: 'zeit', stufe: 3, familie: 'umgekehrt',
    title: 'Umgekehrt: Wie dick ist die Platte?',
    gen: () => ({ d: rng(6, 24, 1), l: rng(10, 60, 1), n: pick([355, 500, 710, 1000]), f: pick([0.1, 0.12, 0.15, 0.2]), la: 1, lu: 1 }),
    draw: () => B.bohrung({ ls: 'l_s', la: 'l_a', l: 'l = ?', lu: 'l_u', L: 'L' }),
    text: (p) => { const th = hauptzeit(weg.durchgang(p.l, anschnitt(p.d, 118), p.la, p.lu), 1, p.n, p.f); return `Eine Durchgangsbohrung ${l(`d = ${p.d} mm`)} (σ = 118°) dauert ${fmt(th * 60, 1)} s bei ${v(`n = ${p.n} 1/min`)} und ${l(`f = ${fmt(p.f)} mm`)}. ${l('l_a = l_u = 1 mm')}. Berechne a) den Vorschubweg L und b) die Plattendicke l.`; },
    asks: (p) => { const L = weg.durchgang(p.l, anschnitt(p.d, 118), p.la, p.lu); return [num('a) L', 'mm', L, 1), num('b) l', 'mm', p.l, 1)]; },
    fehler: (p) => {
      const ls = anschnitt(p.d, 118), L = weg.durchgang(p.l, ls, p.la, p.lu);
      return fehlerOhneGleiche(asksVon('bo28', p), [
        { ask: 0, v: L * 60, msg: 't_h zuerst in Minuten umrechnen (s : 60).' },
        { ask: 1, v: L - 2, msg: 'Auch den Anschnitt l_s abziehen.' },
      ]);
    },
    tipps: () => ['t_h in min: s : 60.', 'L = t_h · n · f', 'l = L − l_s − l_a − l_u, l_s = d : (2 · tan 59°).'],
    loesung: (p) => {
      const ls = anschnitt(p.d, 118), L = weg.durchgang(p.l, ls, p.la, p.lu), th = L / (p.n * p.f);
      return [eq('t_h = L : (n · f) → L = t_h · n · f'), `a) ${eq(`L = ${fmt(th, 4)} min · ${p.n} 1/min · ${fmt(p.f)} mm = ${mm(L, 1)}`)}`, `b) ${eq(`l = L − l_s − l_a − l_u = ${fmt(L, 1)} − ${fz(ls, 2)} − 1 − 1 = ${mm(p.l, 1)}`)}`];
    },
  }),

  // ================= Karte senken =================
  task({
    id: 'bo29', karte: 'senken', stufe: 1, familie: 'bild', src: FK('153'),
    title: 'Senkverfahren erkennen',
    gen: () => ({ a: pick(['planansenken', 'planeinsenken', 'profilsenken'] as B.Senkart[]), o: mische(4) }),
    draw: (p) => B.senken(p.a, { ohneWerkzeug: false }),
    text: () => 'Welches Senkverfahren zeigt das Bild?',
    asks: (p) => {
      const W: Record<B.Senkart, string> = {
        planansenken: 'Planansenken macht eine ebene Auflagefläche auf rauer Oberfläche, z. B. für eine Sechskantschraube.',
        planeinsenken: 'Planeinsenken macht eine zylindrische Vertiefung, z. B. für den Kopf einer Zylinderschraube.',
        profilsenken: 'Profilsenken macht eine kegelige Senkung, z. B. für eine Senkschraube.',
      };
      const falsch = (Object.keys(W) as B.Senkart[]).filter((x) => x !== p.a).map((x) => [B.SENKARTEN[x], W[x]] as [string, string]);
      return [wahl('Verfahren', p.o, B.SENKARTEN[p.a], [...falsch, ['Aufbohren', 'Aufbohren vergrössert die ganze Bohrung, nicht nur den Rand.']])];
    },
    tipps: () => ['Kegelig oder eben?', 'Eben: nur eine dünne Schicht (Auflagefläche) oder eine tiefe zylindrische Vertiefung?', 'Planansenken, Planeinsenken, Profilsenken.'],
    loesung: (p) => [`Richtig: ${r(B.SENKARTEN[p.a])}.`, 'Planansenken: Auflagefläche (Sechskantschraube). Planeinsenken: zylindrisch (Zylinderschraube). Profilsenken: kegelig (Senkschraube).'],
  }),

  task({
    id: 'bo30', karte: 'senken', stufe: 1, familie: 'begruenden', src: FK('153'),
    title: 'Senkwinkel am Kegelsenker',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.kegelsenker('Senkwinkel ?', 90),
    text: (p) => `Welchen Senkwinkel hat der Kegelsenker zum ${['Entgraten von Bohrungen', 'Senken für Nietköpfe', 'Senken für Senkschrauben', 'Senken für Blechniete'][p.q]}?`,
    asks: (p) => {
      const W: [string, string][] = [['60°', '60° zum Entgraten.'], ['75°', '75° für Nietköpfe.'], ['90°', '90° für Senkschrauben (und zum Ansenken von Kernlöchern).'], ['120°', '120° für Blechniete.']];
      return [wahl('Winkel', p.o, W[p.q][0], W.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Die Senkwinkel sind genormt.', 'Die Senkschraube hat 90° unter dem Kopf.', '60° entgraten, 75° Niet, 90° Senkschraube, 120° Blechniet.'],
    loesung: (p) => [`Richtig: ${r(['60°', '75°', '90°', '120°'][p.q])}.`, 'Merkreihe: 60 – 75 – 90 – 120: Entgraten, Nietkopf, Senkschraube, Blechniet.'],
    loesungsbild: (p) => B.kegelsenker(`${[60, 75, 90, 120][p.q]}°`, [60, 75, 90, 120][p.q]),
  }),

  task({
    id: 'bo31', karte: 'senken', stufe: 2, familie: 'rechnen', src: `${RB('284')}, Nr. 5`,
    title: 'Hauptnutzungszeit beim Senken',
    gen: erst({ D: 18, t: 6.4, vc: 15, f: 0.1, la: 1, i: 8 }, () => {
      const S: [number, number][] = [[11, 4.4], [15, 5.4], [18, 6.4], [20, 8.6], [26, 10.6]];
      const [D, t] = pick(S);
      return { D, t, vc: rng(10, 30, 1), f: pick([0.08, 0.1, 0.12, 0.15]), la: pick([0.5, 1]), i: pick([2, 4, 6, 8]) };
    }),
    draw: (p) => B.senken('planeinsenken', { l: `l = ${fmt(p.t)}`, la: 'l_a', d: `⌀${p.D}` }),
    text: (p) => `An ${p.i} Bohrungen werden Senkungen für Zylinderschrauben angebracht: Senker ${l(`d = ${p.D} mm`)}, Senktiefe ${l(`l = ${fmt(p.t)} mm`)}, ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${l(`l_a = ${fmt(p.la)} mm`)}. Berechne a) n stufenlos, b) L und c) t_h für alle Senkungen.`,
    asks: (p) => { const n = drehzahl(p.vc, p.D), L = weg.senken(p.t, p.la); return [num('a) n', '1/min', n, 0), num('b) L', 'mm', L, 1), num('c) t_h', 'min', hauptzeit(L, p.i, n, p.f), 2)]; },
    fehler: (p) => fehlerOhneGleiche(asksVon('bo31', p), [
      { ask: 1, v: p.t + p.la + 0.3 * p.D, msg: 'Der Flachsenker hat keinen Anschnitt: L = l + l_a.' },
    ]),
    tipps: () => ['n = v_c : (π · d) mit dem Senkerdurchmesser.', 'Senken: L = l + l_a.', 't_h = L · i : (n · f)'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.D), L = weg.senken(p.t, p.la);
      return [`a) ${eq(`n = ${p.vc} m/min : (π · ${m(p.D)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`L = l + l_a = ${fmt(p.t)} + ${fmt(p.la)} = ${mm(L, 1)}`)}`, `c) ${eq(`t_h = ${fmt(L, 1)} mm · ${p.i} : (${n0(n)} 1/min · ${fmt(p.f)} mm) = ${fz(hauptzeit(L, p.i, n, p.f), 2)} min`)}`];
    },
  }),

  task({
    id: 'bo32', karte: 'senken', stufe: 2, familie: 'begruenden', src: FK('153'),
    title: 'Senken: Regeln und Probleme',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.senken('planeinsenken', { la: 'l_a', l: 'l' }),
    text: (p) => ['Die Mitte der Senkung stimmt nicht mit der Bohrung überein. Was ist die Ursache?', 'Wie wählst du v_c und f beim Senken im Vergleich zum Bohren?', 'Warum rattern Senker weniger als Bohrer?', 'Wozu sind Führungszapfen auswechselbar?'][p.q],
    asks: (p) => {
      const Q: [string, string][][] = [
        [['Zapfen zu klein oder Vorbohrung zu gross', ''], ['Drehzahl zu hoch und Vorschub zu klein', 'Das gibt eher Verschleiss, nicht Versatz.'], ['Freiwinkel des Senkers viel zu klein', 'Der Freiwinkel ist beim Senker bewusst klein.'], ['Spindel zu langsam und Senker zu kurz', 'Unrunde Senkungen kommen von Spindelspiel, Versatz vom Zapfen.']],
        [['v_c gleich oder kleiner, f bis 50 % kleiner', ''], ['v_c grösser, f etwa gleich gross wie beim Bohren', 'Senken ist kein Schlichten mit hoher v_c.'], ['v_c gleich gross, f etwa doppelt so gross', 'Der Vorschub wird kleiner, nicht grösser.'], ['v_c halb so gross, f genau gleich gross', 'Halbe v_c ist die Regel fürs Reiben.']],
        [['Kleiner Freiwinkel, grosse Freifläche stützt', ''], ['Grosser Freiwinkel, scharfe Schneide schneidet', 'Ein grosser Freiwinkel macht eher Rattermarken.'], ['Mehr Schneiden, darum ruhigere hohe Drehzahl', 'Die Zahl der Schneiden allein verhindert das Rattern nicht.'], ['Kein Zapfen, darum freie und ruhige Führung', 'Der Zapfen führt den Senker, das hilft.']],
        [['Nachschleifen leichter, für mehrere Bohrungs-⌀', ''], ['Damit der Senker schneller und ruhiger schneidet', 'Der Zapfen schneidet nicht.'], ['Damit man auch ohne Vorbohrung senken kann', 'Der Zapfen braucht immer eine Vorbohrung.'], ['Damit die Senkung kegelig statt eben wird', 'Die Form gibt der Senker, nicht der Zapfen.']],
      ];
      const o = Q[p.q];
      return [wahl('Antwort', p.o, o[0][0], o.slice(1))];
    },
    tipps: () => ['Der Führungszapfen sitzt in der Vorbohrung.', 'Senker: kleiner Freiwinkel, grössere Freifläche.', 'Beim Senken v_c nicht grösser als beim Bohren, Vorschub kleiner.'],
    loesung: (p) => [`Richtig: ${r(['Zapfen zu klein oder Vorbohrung zu gross', 'v_c gleich oder kleiner, f bis 50 % kleiner', 'Kleiner Freiwinkel, grosse Freifläche stützt', 'Nachschleifen leichter, für mehrere Bohrungs-⌀'][p.q])}.`, 'Fachkunde: Der Senker «stützt» sich mit der grossen Freifläche ab, das verhindert Rattermarken. Zapfen führt in der Bohrung.'],
  }),

  task({
    id: 'bo33', karte: 'senken', stufe: 2, familie: 'rechnen', src: TB('347'),
    title: 'Schnittdaten beim Senken (Tabellenbuch)',
    gen: () => ({ z: rng(0, TB_SENKEN.length - 1, 1), di: rng(0, 4, 1) }),
    draw: (p) => B.senken('planeinsenken', { d: `⌀${SENK_D[p.di]}`, la: 'l_a', l: 'l' }),
    text: (p) => {
      const Z = TB_SENKEN[p.z];
      return `Senken mit HSS-Senker (unbeschichtet), ${l(`d = ${SENK_D[p.di]} mm`)}. Werkstoff: ${Z.name}. Tabellenbuch: ${v(`v_c = ${Z.vc.join(' – ')} m/min`)} (Mitte = Startwert), ${l(`f = ${reihe(Z.f, 3)} mm`)} für d = ${SENK_D.join(' / ')} mm. Bestimme a) v_c, b) f, c) n und d) v_f.`;
    },
    asks: (p) => { const Z = TB_SENKEN[p.z], d = SENK_D[p.di], n = drehzahl(Z.vc[1], d), f = Z.f[p.di]; return [num('a) v_c', 'm/min', Z.vc[1], 0), num('b) f', 'mm', f, 3), num('c) n', '1/min', n, 0), num('d) v_f', 'mm/min', n * f, 1)]; },
    tipps: () => ['Startwert = mittlerer Wert.', 'f in der Spalte des Senkerdurchmessers.', 'n = v_c : (π · d), v_f = n · f'],
    loesung: (p) => { const Z = TB_SENKEN[p.z], d = SENK_D[p.di], n = drehzahl(Z.vc[1], d), f = Z.f[p.di]; return [eq('n = v_c : (π · d)'), `a) ${eq(`v_c = ${Z.vc[1]} m/min`)}`, `b) ${eq(`f = ${fmt(f, 3)} mm`)}`, `c) ${eq(`n = ${Z.vc[1]} m/min : (π · ${m(d)} m) = ${n0(n)} 1/min`)}`, `d) ${eq(`v_f = ${n0(n)} · ${fmt(f, 3)} = ${fmt(n * f, 1)} mm/min`)}`]; },
  }),

  // ================= Karte reiben =================
  task({
    id: 'bo34', karte: 'reiben', stufe: 1, familie: 'begruenden', src: FK('154–155'),
    title: 'Die Reibahle',
    gen: () => ({ q: rng(0, 4, 1), o: mische(4) }),
    draw: (p) => B.reibahle({ hand: p.q === 4, drall: p.q === 3 ? 'links' : 'gerade', namen: p.q !== 0 }),
    text: (p) => ['Welcher Teil der Reibahle macht die eigentliche Zerspanung?', 'Warum haben Reibahlen meist eine gerade Zähnezahl?', 'Warum sind die Zähne einer Reibahle ungleich geteilt?', 'Warum haben Reibahlen für Durchgangsbohrungen einen Linksdrall, obwohl sie rechts schneiden?', 'Woran erkennst du eine Handreibahle?'][p.q],
    asks: (p) => {
      const Q: [string, string][][] = [
        [['Der Anschnitt', ''], ['Die Führung', 'Die Führung sorgt für Mass, Form und Oberfläche.'], ['Der Hals', 'Der Hals verbindet Führung und Schaft, er schneidet nicht.'], ['Der Schaft', 'Der Schaft wird gespannt.']],
        [['Damit man den Durchmesser messen kann', ''], ['Damit sie schneller schneidet', 'Die Zahl der Zähne macht sie nicht schneller.'], ['Damit sie weniger Späne macht', 'Die Spanmenge hängt von der Reibzugabe ab.'], ['Damit sie leichter nachzuschleifen ist', 'Das ist nicht der Grund für eine gerade Zahl.']],
        [['Damit keine Rattermarken entstehen', ''], ['Damit sie schneller in die Bohrung zieht', 'Gegen Hineinziehen hilft der Linksdrall.'], ['Damit der Durchmesser messbar bleibt', 'Messbar macht ihn die gerade Zähnezahl.'], ['Damit die Späne kürzer und dünner werden', 'Die Teilung soll Schwingungen vermeiden.']],
        [['Damit sie nicht hineingezogen wird', ''], ['Damit sie die Späne nach oben fördert', 'Der Linksdrall schiebt die Späne nach vorne aus der Durchgangsbohrung.'], ['Damit sie auch links schneiden kann', 'Sie bleibt ein rechtsschneidendes Werkzeug.'], ['Damit sie bis zum Grund reiben kann', 'Für Grundlöcher nimmt man gerade Nuten.']],
        [['Langer Anschnitt und lange Führung', ''], ['Kurzer Anschnitt und kurze Führung', 'Das ist die Maschinenreibahle: Die Spindel führt.'], ['Morsekegel am Schaft und Halter', 'Das ist eine Aufsteck- oder Maschinenreibahle.'], ['Nur eine Schneide und Führungsleisten', 'Das ist eine einschneidige Reibahle mit Wendeplatte.']],
      ];
      const o = Q[p.q];
      return [wahl('Antwort', p.o, o[0][0], o.slice(1))];
    },
    tipps: () => ['Teile: Anschnitt, Führung, Hals, Schaft.', 'Gerade Zahl: zwei Schneiden liegen sich gegenüber.', 'Handreibahle: Vierkant am Schaft, langer Anschnitt (etwa ¼ der Schneidenlänge).'],
    loesung: (p) => [`Richtig: ${r(['Der Anschnitt', 'Damit man den Durchmesser messen kann', 'Damit keine Rattermarken entstehen', 'Damit sie nicht hineingezogen wird', 'Langer Anschnitt und lange Führung'][p.q])}.`, 'Der Anschnitt spant, die Führung macht Mass und Oberfläche. Gerade Zähnezahl zum Messen, ungleiche Teilung gegen Rattern, Linksdrall gegen Hineinziehen.'],
  }),

  task({
    id: 'bo35', karte: 'reiben', stufe: 2, familie: 'rechnen', src: TB('347'),
    title: 'Reibzugabe, Vorbohren und Drehzahl',
    gen: () => ({ z: rng(0, TB_REIBEN.length - 1, 1), d: pick([8, 10, 12, 16, 20, 25, 30, 40]) }),
    draw: (p) => B.reibahle({ drall: 'gerade' }),
    text: (p) => {
      const Z = TB_REIBEN[p.z];
      return `Eine Bohrung ${l(`⌀${p.d} H7`)} in ${Z.name} wird mit einer HSS-Reibahle gerieben. Tabellenbuch: ${v(`v_c = ${Z.vc.join(' – ')} m/min`)}. Reibzugabe am Durchmesser: Stahl und Gusseisen 0,2 mm (bis d = 20 mm) bzw. 0,3 mm (über 20 mm); NE-Metalle 0,3 mm bzw. 0,4 mm. Bestimme a) die Reibzugabe, b) den Vorbohrdurchmesser, c) v_c (Startwert) und d) n.`;
    },
    asks: (p) => { const Z = TB_REIBEN[p.z], z = reibzugabe(p.d, Z.ne); return [num('a) Reibzugabe', 'mm', z, 1, 0.001), num('b) Vorbohren ⌀', 'mm', p.d - z, 1, 0.001), num('c) v_c', 'm/min', Z.vc[1], 0), num('d) n', '1/min', drehzahl(Z.vc[1], p.d), 0)]; },
    fehler: (p) => { const Z = TB_REIBEN[p.z], z = reibzugabe(p.d, Z.ne); return fehlerOhneGleiche(asksVon('bo35', p), [{ ask: 1, v: p.d - z / 2, msg: 'Die Reibzugabe gilt am Durchmesser: Vorbohren = d − Reibzugabe.' }, { ask: 1, v: p.d + z, msg: 'Vorbohren kleiner, nicht grösser: Die Reibahle nimmt die Zugabe weg.' }]); },
    tipps: () => ['Stahl oder NE-Metall? Bis oder über 20 mm?', 'Vorbohrdurchmesser = Nenndurchmesser − Reibzugabe.', 'n = v_c : (π · d)'],
    loesung: (p) => { const Z = TB_REIBEN[p.z], z = reibzugabe(p.d, Z.ne), n = drehzahl(Z.vc[1], p.d); return [eq('d_Vorbohren = d − Reibzugabe'), `a) ${Z.ne ? 'NE-Metall' : 'Stahl/Gusseisen'}, d ${p.d <= 20 ? '≤' : '>'} 20 mm: ${eq(`Reibzugabe = ${fmt(z, 1)} mm`)}`, `b) ${eq(`Vorbohren = ${p.d} − ${fmt(z, 1)} = ${mm(p.d - z, 1)}`)}`, `c) ${eq(`v_c = ${Z.vc[1]} m/min`)}`, `d) ${eq(`n = ${Z.vc[1]} m/min : (π · ${m(p.d)} m) = ${n0(n)} 1/min`)}`, 'Reiben ist langsam: v_c etwa halb so gross wie beim Bohren.']; },
  }),

  task({
    id: 'bo36', karte: 'reiben', stufe: 2, familie: 'rechnen', src: `${RB('284')}, Nr. 4; ${RB('224')}, Nr. 3`,
    title: 'Hauptnutzungszeit beim Reiben',
    gen: erst({ d: 20, l: 25, ls: 4, la: 3, lu: 3.5, vc: 10, f: 0.2, i: 1 }, () => ({ d: rng(8, 40, 1), l: rng(10, 50, 1), ls: pick([2, 3, 4]), la: pick([1, 2, 3]), lu: pick([2, 3, 4.5]), vc: rng(6, 15, 1), f: pick([0.15, 0.2, 0.25, 0.3, 0.35]), i: pick([1, 1, 4, 8]) })),
    draw: () => B.reibahle({ drall: 'links' }),
    text: (p) => `${p.i === 1 ? 'Eine Durchgangsbohrung' : `${p.i} Durchgangsbohrungen`} ${l(`⌀${p.d} H7`)}, Länge ${l(`l = ${p.l} mm`)}, ${p.i === 1 ? 'wird' : 'werden'} gerieben. Die Reibahle hat den Anschnitt ${l(`l_s = ${fmt(p.ls)} mm`)}. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f = ${fmt(p.f)} mm`)}, ${l(`l_a = ${fmt(p.la)} mm`)}, ${l(`l_u = ${fmt(p.lu)} mm`)}. Berechne a) n stufenlos, b) L und c) t_h.`,
    asks: (p) => { const n = drehzahl(p.vc, p.d), L = weg.durchgang(p.l, p.ls, p.la, p.lu); return [num('a) n', '1/min', n, 0), num('b) L', 'mm', L, 1), num('c) t_h', 'min', hauptzeit(L, p.i, n, p.f), 2)]; },
    fehler: (p) => fehlerOhneGleiche(asksVon('bo36', p), [
      { ask: 1, v: p.l + p.la + p.lu, msg: 'Auch die Reibahle hat einen Anschnitt: L = l + l_s + l_a + l_u.' },
      { ask: 1, v: p.l + 0.3 * p.d + p.la + p.lu, msg: 'Der Anschnitt der Reibahle ist gegeben. 0,3 · d gilt nur für Bohrer mit 118°.' },
    ]),
    tipps: () => ['n = v_c : (π · d)', 'Reiben wie Bohren: L = l + l_s + l_a + l_u.', 't_h = L · i : (n · f)'],
    loesung: (p) => { const n = drehzahl(p.vc, p.d), L = weg.durchgang(p.l, p.ls, p.la, p.lu); return [eq('t_h = L · i : (n · f)'), `a) ${eq(`n = ${p.vc} m/min : (π · ${m(p.d)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`L = ${p.l} + ${fmt(p.ls)} + ${fmt(p.la)} + ${fmt(p.lu)} = ${mm(L, 1)}`)}`, `c) ${eq(`t_h = ${fmt(L, 1)} mm · ${p.i} : (${n0(n)} 1/min · ${fmt(p.f)} mm) = ${fz(hauptzeit(L, p.i, n, p.f), 2)} min`)}`]; },
  }),

  task({
    id: 'bo37', karte: 'reiben', stufe: 3, familie: 'kette', src: `${RB('224')}, Nr. 4`,
    title: 'Bundbüchse: Bohren und Senken',
    gen: erst({ d: 6.6, D: 13, l: 10, t: 4.8, i: 4 }, () => pick([{ d: 5.5, D: 11, l: 8, t: 4, i: 4 }, { d: 6.6, D: 13, l: 10, t: 4.8, i: 4 }, { d: 9, D: 15, l: 12, t: 5.4, i: 6 }, { d: 11, D: 18, l: 14, t: 6.4, i: 6 }, { d: 13.5, D: 20, l: 16, t: 8.6, i: 8 }])),
    draw: (p) => B.senken('planeinsenken', { l: `l = ${fmt(p.t)}`, la: 'l_a', d: `⌀${p.D}` }),
    text: (p) => `Ein Bund (${l(`${p.l} mm`)} dick) erhält ${p.i} Durchgangsbohrungen ${l(`⌀${fmt(p.d)}`)} mit Senkungen ${l(`⌀${p.D}`)}, ${l(`${fmt(p.t)} mm`)} tief. Bohren: ${v('v_c = 14 m/min')}, ${l('f = 0,12 mm')}, ${l('l_a = 0,8 mm')}, ${l('l_u = 1,0 mm')}, σ = 118°. Senken: ${v('v_c = 9 m/min')}, ${l('f = 0,08 mm')}, ${l('l_a = 0,5 mm')}. Stufenlose Drehzahl. Berechne a) t_h für das Bohren, b) t_h für das Senken und c) die gesamte Hauptnutzungszeit.`,
    asks: (p) => {
      const tb = hauptzeit(weg.durchgang(p.l, anschnitt(p.d, 118), 0.8, 1), p.i, drehzahl(14, p.d), 0.12);
      const ts = hauptzeit(weg.senken(p.t, 0.5), p.i, drehzahl(9, p.D), 0.08);
      return [num('a) t_h Bohren', 'min', tb, 2), num('b) t_h Senken', 'min', ts, 2), num('c) t_h gesamt', 'min', tb + ts, 2)];
    },
    fehler: (p) => {
      const ts = hauptzeit(weg.senken(p.t, 0.5), p.i, drehzahl(9, p.D), 0.08);
      return fehlerOhneGleiche(asksVon('bo37', p), [{ ask: 1, v: hauptzeit(weg.senken(p.t, 0.5), p.i, drehzahl(9, p.d), 0.08), msg: 'Die Drehzahl beim Senken kommt vom Senkerdurchmesser.' }, { ask: 1, v: ts / p.i, msg: `Alle ${p.i} Senkungen zählen.` }]);
    },
    tipps: () => ['Bohren: L = l + l_s + l_a + l_u mit l_s = d : (2 · tan 59°).', 'Senken: L = l + l_a, n mit dem Senkerdurchmesser.', 't_h = L · i : (n · f), am Schluss addieren.'],
    loesung: (p) => {
      const ls = anschnitt(p.d, 118), Lb = weg.durchgang(p.l, ls, 0.8, 1), nb = drehzahl(14, p.d), tb = hauptzeit(Lb, p.i, nb, 0.12);
      const Ls = weg.senken(p.t, 0.5), ns = drehzahl(9, p.D), ts = hauptzeit(Ls, p.i, ns, 0.08);
      return [eq('t_h = L · i : (n · f)'), 
        `a) ${eq(`l_s = ${mm(ls)}; L = ${p.l} + ${fz(ls, 2)} + 0,8 + 1 = ${mm(Lb, 2)}; n = ${n0(nb)} 1/min; t_h = ${fz(Lb, 2)} · ${p.i} : (${n0(nb)} · 0,12) = ${fz(tb, 2)} min`)}`,
        `b) ${eq(`L = ${fmt(p.t)} + 0,5 = ${mm(Ls, 1)}; n = ${n0(ns)} 1/min; t_h = ${fmt(Ls, 1)} · ${p.i} : (${n0(ns)} · 0,08) = ${fz(ts, 2)} min`)}`,
        `c) ${eq(`t_h = ${fz(tb, 2)} + ${fz(ts, 2)} = ${fz(tb + ts, 2)} min`)}`,
        'Senken dauert trotz kurzem Weg lange: kleine Drehzahl und kleiner Vorschub.',
      ];
    },
  }),

  task({
    id: 'bo38', karte: 'reiben', stufe: 1, familie: 'waswaere', src: FK('154'),
    title: 'Reiben gegen Bohren',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: () => B.reibahle({ drall: 'gerade' }),
    text: (p) => p.q === 0 ? 'Wie gross ist die Schnittgeschwindigkeit beim Reiben im Vergleich zum Bohren?' : 'Welche Genauigkeit erreicht man mit Reiben?',
    asks: (p) => p.q === 0
      ? [wahl('v_c', p.o, 'Etwa halb so gross', [['Etwa doppelt so gross', 'Reiben braucht eine ruhige, langsame Schneide.'], ['Genau gleich gross', 'Fachkunde: etwa halb so gross wie beim Bohren.'], ['Etwa zehnmal kleiner', 'So klein ist v_c nicht, z. B. Baustahl 11 statt 25 … 50 m/min.']])]
      : [wahl('Toleranz', p.o, 'Bis etwa IT5 bis IT7', [['Etwa IT10 bis IT12', 'Das erreicht ein HSS-Bohrer ins Volle.'], ['Nur etwa ±0,1 mm', 'Das gilt für Wendeschneidplatten-Bohrer.'], ['Etwa IT8 bis IT10', 'Das ist Vollhartmetall-Bohren ins Volle.']])],
    tipps: () => ['Reiben = Aufbohren mit sehr dünnem Span.', 'Ziel: passgenaue Bohrung mit guter Oberfläche (z. B. H7).', 'Langsam, wenig Zugabe, Kühlschmierung.'],
    loesung: (p) => p.q === 0 ? [`Richtig: ${r('etwa halb so gross')}.`, 'Beispiel Tabellenbuch, Baustahl: Bohren HSS 38 … 63 m/min, Reiben HSS 10 … 12 m/min.'] : [`Richtig: ${r('bis etwa IT5 bis IT7')}.`, 'Fachkunde: Reiben bis IT5, Tabellenbuch: bis IT6 erreichbar. Typische Passbohrung: H7.'],
  }),

  task({
    id: 'bo39', karte: 'reiben', stufe: 3, familie: 'kette', knobel: true, src: `${FK('144')}, ${TB('343, 347')}`,
    title: 'Arbeitsfolge für eine Passbohrung',
    gen: () => ({ d: pick([8, 10, 12, 16, 20, 25]), o: mische(4) }),
    draw: () => B.reibahle({ drall: 'gerade' }),
    text: (p) => `Eine Platte aus Baustahl braucht eine Passbohrung ${l(`⌀${p.d} H7`)} mit kleiner 90°-Fase. a) Welcher Vorbohrdurchmesser? (Reibzugabe Stahl: 0,2 mm bis d = 20 mm, 0,3 mm darüber) b) In welcher Reihenfolge arbeitest du?`,
    asks: (p) => {
      const z = reibzugabe(p.d, false), vb = fmt(p.d - z, 1);
      return [num('a) Vorbohren ⌀', 'mm', p.d - z, 1, 0.001),
        wahl('b) Reihenfolge', p.o, `Anbohren, Bohren ⌀${vb}, Fase senken, Reiben`, [
          [`Anbohren, Reiben, Bohren ⌀${vb}, Fase senken`, 'Zuerst muss das Loch da sein, dann wird gerieben.'],
          [`Anbohren, Bohren ⌀${vb}, Reiben, Fase senken`, 'Fase nach dem Reiben gibt Grat an der fertigen Passfläche. Fase vor dem Reiben.'],
          [`Bohren ⌀${p.d}, Fase senken, Reiben, Anbohren`, `Mit ⌀${p.d} bleibt nichts zum Reiben. Anbohren kommt zuerst.`],
        ])];
    },
    tipps: () => ['Vorbohren = d − Reibzugabe.', 'Zuerst zentrieren (anbohren), damit der Bohrer nicht verläuft.', 'Die Passfläche zuletzt: Reiben ist der letzte Schritt.'],
    loesung: (p) => { const z = reibzugabe(p.d, false); return [eq('d_Vorbohren = d − Reibzugabe'), `a) ${eq(`Vorbohren = ${p.d} − ${fmt(z, 1)} = ${mm(p.d - z, 1)}`)}`, `b) ${r(`Anbohren (NC-Anbohrer 90°), Bohren ⌀${fmt(p.d - z, 1)}, Fase senken, Reiben ⌀${p.d} H7`)}.`, 'Der NC-Anbohrer kann die Fase gleich mitmachen. Gerieben wird zuletzt, damit die Passfläche nicht mehr beschädigt wird.']; },
  }),

  task({
    id: 'bo40', karte: 'schnittdaten', stufe: 2, familie: 'begruenden', src: `${TB('350')}, Probleme beim Bohren`,
    title: 'Problem beim Bohren: Was hilft?',
    gen: () => ({ q: rng(0, BO_PROBLEME.length - 1, 1), o: mische(4) }),
    draw: () => B.bohrer({ f: 'f', vc: 'v_c', d: 'd' }),
    text: (p) => `${r(BO_PROBLEME[p.q].p)}. Welche Massnahme passt?`,
    asks: (p) => { const q = BO_PROBLEME[p.q]; return [wahl('Massnahme', p.o, q.a, q.f)]; },
    tipps: () => ['Ist es ein Problem mit Hitze, mit Kraft oder mit einem zu weichen (langen) Bohrer?', 'Verschleiss: weniger v_c. Brüche, Grat, Rattern: weniger f.', 'Späne müssen kurz sein und aus der Nut kommen.'],
    loesung: (p) => [`Richtig: ${r(BO_PROBLEME[p.q].a)}.`, BO_PROBLEME[p.q].w],
  }),

  task({
    id: 'bo41', karte: 'schnittdaten', stufe: 3, familie: 'bild', src: `${FK('147')}, Tabelle 1`,
    title: 'Verschleiss am Hartmetallbohrer: Was war falsch?',
    gen: () => ({ q: rng(0, BO_VERSCHLEISS.length - 1, 1), o: mische(4) }),
    draw: (p) => B.verschleiss(BO_VERSCHLEISS[p.q].ort),
    text: (p) => `Ein Bohrer aus Hartmetall kommt aus der Maschine. ${r(BO_VERSCHLEISS[p.q].p)}. Welche Ursache passt?`,
    asks: (p) => { const q = BO_VERSCHLEISS[p.q]; return [wahl('Ursache', p.o, q.a, q.f)]; },
    tipps: () => ['Wo ist die Geschwindigkeit am Bohrer am grössten, wo fast null?', 'Aussen (Ecke, Fase) schadet zu viel v_c. In der Mitte schadet zu viel Vorschub.', 'Kleben: zu kalt. Ausbrechen: zu spröde.'],
    loesung: (p) => [`Richtig: ${r(BO_VERSCHLEISS[p.q].a)}.`, BO_VERSCHLEISS[p.q].w],
  }),

  // ============ Gewinde bohren und formen (TB S. 214, 344, 348), 16.12.2026 ============
  task({
    id: 'bo42', karte: 'gewinde', stufe: 2, familie: 'rechnen', src: TB('214, 344'),
    title: 'Vorbohren: Gewinde bohren oder formen?',
    gen: () => ({ i: rng(0, GEWINDE.length - 1, 1), o: mische(3), q: mische(3) }),
    draw: (p) => B.gewindebohrer({ D: `M${GEWINDE[p.i].d}`, kern: 'Kernloch' }),
    text: (p) => { const g = GEWINDE[p.i]; return `In eine Platte kommt ein Gewinde ${l(`M${g.d}`)} mit der Steigung ${l(`P = ${fmt(g.P)} mm`)}. a) Welcher Kernlochbohrer-⌀ gilt beim Gewindebohren? b) Das gleiche Gewinde wird ohne Späne geformt. Welcher Vorbohr-⌀ passt? c) Warum ist das so?`; },
    asks: (p) => { const g = GEWINDE[p.i]; return [num('a) Kernloch ⌀', 'mm', g.kern, 1),
      wahl('b) Vorbohr-⌀ zum Formen', p.o, `${fmt(g.form, 2)} mm`, [[`${fmt(g.kern, 2)} mm`, 'Das ist das Kernloch zum Gewindebohren. Beim Formen wäre kein Platz für den verdrängten Werkstoff.'], [`${fmt(g.d, 2)} mm`, 'Das ist schon der Aussendurchmesser. Es bliebe kein Werkstoff für das Gewinde.']]),
      wahl('c) Grund', p.q, 'Der Werkstoff fliesst nach innen', [['Der Former ist kleiner als der Bohrer', 'Das fertige Gewinde ist gleich gross, also auch das Werkzeug aussen.'], ['Die Späne brauchen sonst mehr Platz', 'Beim Formen gibt es keine Späne.']])]; },
    fehler: (p) => { const g = GEWINDE[p.i]; return fehlerOhneGleiche(asksVon('bo42', p), [{ ask: 0, v: g.d - 2 * g.P, msg: 'Nur einmal P abziehen: Kernloch = d − P.' }, { ask: 0, v: g.d, msg: 'Das ist der Nenndurchmesser. Dann bliebe nichts für das Gewinde.' }]); },
    tipps: () => ['Kernlochbohrer-⌀ = d − P.', 'Beim Formen wird Werkstoff verdrängt, nicht weggeschnitten.', 'Verdrängter Werkstoff fliesst in die Lücken des Werkzeugs. Das Loch wird dabei kleiner.'],
    loesung: (p) => { const g = GEWINDE[p.i]; return [eq('d_Kernloch = d − P'), `a) ${eq(`d_Kernloch = ${g.d} mm − ${fmt(g.P)} mm = ${mm(g.d - g.P)}`)}, Bohrer im Tabellenbuch: <b>${fmt(g.kern, 1)} mm</b>`, `b) Zum Formen: <b>${fmt(g.form, 2)} mm</b> (Tabelle), also grösser als zum Bohren.`, 'c) Der Werkstoff fliesst nach innen und bildet die Gewindespitzen. Geformte Gewinde sind fester, brauchen aber die 1,5- bis 2-fache Antriebsleistung.']; },
  }),

  task({
    id: 'bo43', karte: 'gewinde', stufe: 2, familie: 'begruenden', src: TB('344'),
    title: 'Welcher Gewindebohrer passt?',
    gen: () => ({ q: rng(0, GB_FAELLE.length - 1, 1), o: mische(4) }),
    draw: (p) => B.gewindebohrer({ sack: GB_FAELLE[p.q].sack, la: 'Anschnitt' }),
    text: (p) => `${GB_FAELLE[p.q].fall}. Welche Form des Maschinengewindebohrers passt am besten?`,
    asks: (p) => { const q = GB_FAELLE[p.q]; return [wahl('Form', p.o, q.a, q.f)]; },
    tipps: () => ['Zuerst fragen: Durchgangsloch oder Sackloch?', 'Im Anschnitt ist das Gewinde noch nicht fertig.', 'Durchgangsloch: Späne nach vorne. Sackloch: Späne müssen nach oben heraus.'],
    loesung: (p) => [`Richtig: ${r(GB_FAELLE[p.q].a)}.`, GB_FAELLE[p.q].w],
  }),

  task({
    id: 'bo44', karte: 'gewinde', stufe: 2, familie: 'rechnen', src: TB('344, 348'),
    title: 'Gewindebohren: Drehzahl, Vorschub, Anschnitt',
    gen: () => ({ i: rng(0, GEWINDE.length - 1, 1), w: rng(0, VC_GEWINDE.length - 1, 1), F: pick(['C', 'D', 'E'] as const) }),
    draw: (p) => B.gewindebohrer({ sack: true, D: `M${GEWINDE[p.i].d}`, la: 'Anschnitt' }),
    text: (p) => { const g = GEWINDE[p.i], W = VC_GEWINDE[p.w]; return `Auf der CNC-Maschine wird ${l(`M${g.d}`)} (${l(`P = ${fmt(g.P)} mm`)}) gebohrt. Werkstoff: ${W.name}, Startwert ${v(`v_c = ${W.vc} m/min`)}. Der Gewindebohrer hat Form ${p.F} mit einem Anschnitt von ${fmt(ANSCHNITT_FORM[p.F])} · P. Berechne a) die Drehzahl n, b) die Vorschubgeschwindigkeit v_f und c) die Länge des Anschnitts.`; },
    asks: (p) => { const g = GEWINDE[p.i], n = drehzahl(VC_GEWINDE[p.w].vc, g.d); return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vorschubgeschw(n, g.P), 0), num('c) Anschnitt', 'mm', ANSCHNITT_FORM[p.F] * g.P, 2)]; },
    fehler: (p) => { const g = GEWINDE[p.i], n = drehzahl(VC_GEWINDE[p.w].vc, g.d); return fehlerOhneGleiche(asksVon('bo44', p), [
      { ask: 0, v: drehzahl(VC_GEWINDE[p.w].vc, g.kern), msg: 'Rechne mit dem Gewinde-⌀ d, nicht mit dem Kernloch. Aussen ist die Geschwindigkeit am grössten.' },
      { ask: 1, v: n / g.P, msg: 'Pro Umdrehung geht das Werkzeug eine Steigung vor: mal P, nicht durch P.' },
      { ask: 2, v: ANSCHNITT_FORM[p.F], msg: 'Das ist die Anzahl Gänge. Noch mal P rechnen.' },
    ]); },
    tipps: () => ['n = v_c : (π · d), d in m.', 'Beim Gewindebohren ist der Vorschub je Umdrehung genau die Steigung: f = P.', 'v_f = n · P'],
    loesung: (p) => { const g = GEWINDE[p.i], vc = VC_GEWINDE[p.w].vc, n = drehzahl(vc, g.d); return [`${eq('n = v_c : (π · d)')} und ${eq('v_f = n · P')}`, `a) ${eq(`n = ${vc} m/min : (π · ${m(g.d)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`v_f = ${n0(n)} 1/min · ${fmt(g.P)} mm = ${n0(vorschubgeschw(n, g.P))} mm/min`)}`, `c) ${eq(`Anschnitt = ${fmt(ANSCHNITT_FORM[p.F])} · ${fmt(g.P)} mm = ${mm(ANSCHNITT_FORM[p.F] * g.P)}`)}`, 'Stimmen n und v_f nicht genau zusammen, reisst das Gewinde aus oder der Bohrer bricht.']; },
  }),
];
