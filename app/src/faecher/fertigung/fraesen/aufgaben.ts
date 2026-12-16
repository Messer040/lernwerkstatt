// Kapitel «Fräsen» (Paket P44, 11.12.2026).
// Quellen: Rechenbuch Metall S. 214–219 und 285–286 (Teil C), Tabellenbuch Metall S. 332–342, Fachkunde Metall S. 180–196.
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
import { task, type Ask, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { eq, f as fk, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { tolVon } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { stufen as stufenBild } from '../drehen/bilder';
import * as B from './bilder';
import {
  C1, C1_NAME, C2, FR_STUFEN, KC, KORR_45, LAGE, LOCHKREISE, PHI_TAB, RB_FR, RB_FZ, RB_KC, RB_KC_H, TB_HM, TB_PLAN, anschnitt, antrieb,
  dBereich, drehzahl, eingriffswinkel, hauptzeitFr, imEingriff, kcAus, kcTabelle, leistungFr, naechsteStufe, querschnittFr,
  schnittgeschw, schnittkraftFr, stufeKlar, teilDirekt, teilIndirekt, vorschubGeschw, vorschubU, vorschubweg, zeitspanFr, type Lage, type Schneidstoff,
} from './rechnen';

const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;

// ---------- Helfer ----------
const num = (k: string, unit: string, val: number, d?: number, tol?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d } : {}), ...(tol ? { tol } : {}) });
const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
/** Fehlwerte ohne solche, die zu nahe am richtigen Wert liegen oder doppelt sind. */
function ohneGleiche(asks: Ask[], liste: Fehler[]): Fehler[] {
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
const dm = (d: number) => fmt(d / 1000, 3);
const D_LISTE = [40, 50, 63, 80, 100, 125, 160, 200, 250, 315];
const SCHNEIDSTOFFE: Schneidstoff[] = ['HSS', 'HM', 'Keramik'];
/** Fräser und Fräsbreite mit d/a_e nahe einem Tabellenwert (Abstand höchstens 0,01). */
function paarPhi(): { d: number; ae: number } {
  for (;;) {
    const d = pick([63, 80, 100, 125, 160, 200, 250, 315]), ae = rng(Math.ceil(d / 1.6), Math.floor(d / 1.2), 1);
    const [q, phi] = PHI_TAB.reduce((a, b) => (Math.abs(b[0] - d / ae) < Math.abs(a[0] - d / ae) ? b : a));
    if (Math.abs(d / ae - q) <= 0.01 && phi > 0) return { d, ae };
  }
}
/** Tabellenwert φ zum nächsten d/a_e (wie im Rechenbuch: «nach Tabelle»). */
const phiNah = (d: number, ae: number) => PHI_TAB.reduce((a, b) => (Math.abs(b[0] - d / ae) < Math.abs(a[0] - d / ae) ? b : a));
const c1Text = (st: Schneidstoff) => `${C1_NAME[st]} (C_1 = ${fmt(C1[st])})`;
const c2Text = (stumpf: boolean) => (stumpf ? 'mit Abstumpfung (C_2 = 1,3)' : 'ohne Abstumpfung (C_2 = 1,0)');

// ---------- Fabrik: Schnittdaten aus RB-Tabelle 1 (S. 214) ----------
type Art = 'mittel' | 'schlicht' | 'min';
const ART_TEXT: Record<Art, string> = {
  mittel: 'als Mittelwerte der Tabelle (v_c: fett gedruckter Startwert, f_z: Mitte zwischen kleinstem und grösstem Wert)',
  schlicht: 'für das Fertigfräsen mit dem Höchstwert von v_c und dem Mindestwert von f_z',
  min: 'mit den Mindestwerten der Tabelle (v_c und f_z)',
};
const artWerte = (g: number, a: Art) => {
  const vc = RB_FR[g].vc;
  return a === 'mittel' ? { vc: vc[1], fz: (RB_FZ[0] + RB_FZ[1]) / 2 } : a === 'schlicht' ? { vc: vc[2], fz: RB_FZ[0] } : { vc: vc[0], fz: RB_FZ[0] };
};
interface TabP { g: number; w: string; d: number; z: number; art: Art }
function tabZufall(stufe: boolean): TabP {
  for (;;) {
    const g = rng(0, 2, 1), w = pick(RB_FR[g].werkstoffe), d = pick(D_LISTE), z = pick([4, 6, 8, 10, 12, 16]), art = pick(['mittel', 'schlicht', 'min'] as Art[]);
    const n = drehzahl(artWerte(g, art).vc, d);
    if (n < 90 || n > 2000) continue;
    if (stufe && !stufeKlar(n, FR_STUFEN)) continue;
    return { g, w, d, z, art };
  }
}
const tabText = (p: TabP, wer: string) =>
  `${wer} aus ${p.w}. Die Schnittdaten werden ${ART_TEXT[p.art]} geplant. Tabelle (Rechenbuch, Fräsen mit Hartmetall), Zeile ${RB_FR[p.g].name}: ${v(`v_c = ${RB_FR[p.g].vc.join(' – ')} m/min`)}, ${l(`f_z = ${fmt(RB_FZ[0])} … ${fmt(RB_FZ[1])} mm`)}. Fräser: ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)} Schneiden.`;

// ---------- Teilkopf ----------
/** Drei Lochkreise in der Nähe des richtigen, auf denen der Teilschritt nicht aufgeht. */
function falscheKreise(z: number, n: number): number[] {
  const q = teilIndirekt(z, n), nah = LOCHKREISE.filter((k) => !q.passt(k)).sort((a, b) => Math.abs(a - q.kreis!) - Math.abs(b - q.kreis!));
  return nah.slice(0, 3);
}
const kreisFrage = (k: string, z: number, n: number, ab: number[], o: number[]) => {
  const q = teilIndirekt(z, n);
  return wahl(k, o, `${q.kreis} Löcher`, ab.map((x) => [`${x} Löcher`, `${x} lässt sich nicht durch ${q.ne} teilen. Der Rest ${q.za}/${q.ne} trifft dort kein Loch.`] as [string, string]));
};
function teilLoesung(formel: string, ansatz: string, z: number, n: number): string[] {
  const q = teilIndirekt(z, n);
  return [eq(formel), `${eq(`n_k = ${ansatz} = ${q.voll ? `${q.voll} + ` : ''}${q.za}/${q.ne}`)} Umdrehungen`, `a) ganze Umdrehungen: <b>${q.voll}</b>`,
    `b) Rest ${q.za}/${q.ne} = ${q.loecher}/${q.kreis}: Lochkreis mit <b>${q.kreis}</b> Löchern`, `c) <b>${q.loecher}</b> Lochabstände. Das Loch, in dem der Stift steckt, zählt nicht mit.`];
}
/** Probleme beim Fräsen nach TB S. 340, eigene Worte. */
const FR_PROBLEME: { p: string; a: string; w: string; f: [string, string][] }[] = [
  { p: 'hoher Verschleiss an Frei- und Spanfläche', a: 'v_c kleiner, f_z grösser', w: 'Weniger Schnittgeschwindigkeit heisst weniger Hitze. Mit grösserem f_z greift jede Schneide für den gleichen Weg weniger oft ein.', f: [['v_c grösser, f_z grösser', 'Mehr v_c gibt mehr Hitze und noch mehr Verschleiss.'], ['v_c grösser, f_z kleiner', 'Beides verkehrt: mehr Hitze, und die Schneiden reiben öfter.'], ['v_c gleich, zähere HM-Sorte', 'Zähere Sorten nützen sich schneller ab. Sie helfen gegen Ausbrüche.']] },
  { p: 'Aufbauschneiden', a: 'v_c grösser, f_z grösser', w: 'Bei höherer Temperatur klebt der Werkstoff weniger an der Schneide. Auch trocken fräsen hilft.', f: [['v_c kleiner, f_z kleiner', 'Bei tiefer Temperatur klebt der Werkstoff erst recht an.'], ['v_c kleiner, f_z grösser', 'v_c muss hinauf: Aufbauschneiden entstehen bei kleinem v_c.'], ['v_c gleich, mehr Kühlung', 'Kühlen macht die Schneide kälter. Das Tabellenbuch rät zu trockenem Fräsen.']] },
  { p: 'verformte Schneidkante', a: 'v_c kleiner, verschleissfestere Sorte', w: 'Die Schneidkante wird zu heiss und gibt nach. Weniger v_c und eine härtere Sorte helfen.', f: [['v_c grösser, verschleissfestere Sorte', 'Mehr v_c macht die Kante noch heisser.'], ['v_c grösser, zähere HM-Sorte', 'Zähere Sorten sind weicher und geben noch mehr nach.'], ['v_c gleich, weitere Zahnteilung', 'Die Teilung hilft gegen Vibrationen, nicht gegen Hitze an der Kante.']] },
  { p: 'Risse senkrecht zur Schneidkante', a: 'v_c kleiner, zähere Sorte, trocken fräsen', w: 'Die Risse kommen vom ständigen Wechsel heiss und kalt. Ohne Kühlschmierstoff ist der Wechsel kleiner.', f: [['v_c grösser, zähere Sorte, stark kühlen', 'Kühlung im unterbrochenen Schnitt macht den Temperaturwechsel grösser.'], ['v_c grösser, härtere Sorte, trocken fräsen', 'Härtere Sorten sind spröder und reissen schneller.'], ['v_c kleiner, härtere Sorte, stark kühlen', 'v_c stimmt, aber Kühlung und spröde Sorte fördern Risse.']] },
  { p: 'Bruch der Wendeschneidplatte', a: 'f_z kleiner, zähere HM-Sorte', w: 'Kleinerer Vorschub pro Zahn heisst kleinere Kraft auf die Platte. Eine zähe Sorte erträgt Schläge besser.', f: [['f_z grösser, zähere HM-Sorte', 'Grösseres f_z gibt dickere Späne und mehr Kraft.'], ['f_z kleiner, härtere HM-Sorte', 'f_z stimmt, aber harte Sorten sind spröde und brechen eher.'], ['f_z grösser, härtere HM-Sorte', 'Mehr Kraft auf eine sprödere Platte: Sie bricht noch früher.']] },
  { p: 'schlechte Oberfläche', a: 'f_z kleiner, Fräserposition ändern', w: 'Kleineres f_z macht die Rillen feiner. Auch eine verschleissfestere Sorte hilft.', f: [['f_z grösser, Fräserposition ändern', 'Grösseres f_z gibt tiefere Rillen.'], ['f_z grösser, zähere HM-Sorte', 'Beides hilft nicht: tiefere Rillen und mehr Verschleiss.'], ['f_z gleich, zähere HM-Sorte', 'Für die Oberfläche braucht es eine verschleissfeste Sorte.']] },
  { p: 'Vibrationen', a: 'f_z grösser, Fräser mit weiter Teilung', w: 'Mit weiter Teilung sind weniger Zähne im Eingriff, die Kräfte sind kleiner. Auch eine andere Fräserposition hilft.', f: [['f_z grösser, Fräser mit enger Teilung', 'Enge Teilung: mehr Zähne im Eingriff, mehr Kraft, mehr Schwingung.'], ['f_z kleiner, Fräser mit enger Teilung', 'Zu dünne Späne und viele Zähne im Eingriff fördern Vibrationen.'], ['f_z kleiner, verschleissfestere Sorte', 'Die Sorte ändert an Schwingungen nichts. f_z muss grösser werden.']] },
];

export const AUFGABEN: Task[] = [
  // ================= Karte verfahren =================
  task({
    id: 'fr1', karte: 'verfahren', stufe: 1, familie: 'bild', src: `${FK('186')}, ${TB('332')}`,
    title: 'Fräsverfahren im Bild erkennen',
    gen: () => ({ art: pick(Object.keys(B.VERFAHREN) as B.Verfahren[]), o: mische(4) }),
    draw: (p) => B.verfahren(p.art),
    text: () => 'Welches Fräsverfahren zeigt das Bild? Achte auf die Lage der Fräserachse und auf die Form der gefrästen Fläche (hell orange = abgetragen).',
    asks: (p) => {
      const W: Record<B.Verfahren, string> = {
        umfang: 'Umfangs-Planfräsen: Die Achse liegt parallel zur Fläche, die Schneiden am Umfang arbeiten.',
        stirn: 'Stirn-Planfräsen: Die Achse steht senkrecht zur Fläche, der Fräskopf fräst eine ebene Fläche.',
        eck: 'Eckfräsen: Es entsteht ein Absatz mit 90°-Wand und Boden in einem Zug.',
        nut: 'Nutenfräsen: Ein Schaftfräser fräst eine Nut, die so breit ist wie der Fräser.',
        form: 'Formfräsen: Ein Kugelschaftfräser fräst gewölbte Flächen.',
      };
      const nah: Record<B.Verfahren, B.Verfahren[]> = { umfang: ['stirn', 'eck', 'nut'], stirn: ['umfang', 'eck', 'form'], eck: ['stirn', 'nut', 'umfang'], nut: ['eck', 'form', 'stirn'], form: ['nut', 'eck', 'stirn'] };
      return [wahl('Verfahren', p.o, B.VERFAHREN[p.art], nah[p.art].map((x) => [B.VERFAHREN[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Liegt die Fräserachse parallel oder senkrecht zur gefrästen Fläche?', 'Ganze Fläche: Planfräsen. Absatz: Eckfräsen. Schmaler Schlitz: Nutenfräsen. Gewölbt: Formfräsen.', 'Achse parallel zur Fläche = Umfangsfräsen, Achse senkrecht = Stirnfräsen.'],
    loesung: (p) => [`Richtig: ${B.VERFAHREN[p.art]}.`, 'Umfangsfräsen: Achse parallel zur Fläche. Stirnfräsen: Achse senkrecht zur Fläche. Nach der Form: Plan-, Eck-, Nuten-, Formfräsen.'],
  }),

  task({
    id: 'fr2', karte: 'verfahren', stufe: 1, familie: 'begruenden', src: `${FK('186')}, ${RB('214')}`,
    title: 'Umfangsfräsen oder Stirnfräsen?',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: (p) => B.verfahren(p.q === 0 ? 'umfang' : 'stirn'),
    text: (p) => [
      'Die Fräserachse liegt parallel zur gefrästen Fläche. Wie heisst das Verfahren?',
      'Die Fräserachse steht senkrecht zur gefrästen Fläche. Wie heisst das Verfahren?',
      'Beim Stirn-Planfräsen nehmen die Schneiden am Umfang den Span ab. Welche Schneiden glätten die gefräste Fläche?',
    ][p.q],
    asks: (p) => p.q === 2
      ? [wahl('Schneiden', p.o, 'Nebenschneiden an der Stirnseite', [
        ['Hauptschneiden am Umfang', 'Sie nehmen den Span ab. Geglättet wird von den Nebenschneiden an der Stirn.'],
        ['Schneiden an der Spanleitstufe', 'Die Spanleitstufe formt und bricht den Span, sie glättet nicht.'],
        ['Schneiden am Fräserschaft', 'Der Schaft schneidet nicht. Er hält den Fräser in der Aufnahme.'],
      ])]
      : [wahl('Verfahren', p.o, p.q === 0 ? 'Umfangsfräsen' : 'Stirnfräsen', [
        p.q === 0 ? ['Stirnfräsen', 'Beim Stirnfräsen steht die Achse senkrecht zur Fläche.'] : ['Umfangsfräsen', 'Beim Umfangsfräsen liegt die Achse parallel zur Fläche.'],
        ['Stirn-Umfangsfräsen', 'So heisst das Fräsen mit beiden Schneiden zugleich, zum Beispiel ein Absatz beim Eckfräsen.'],
        ['Formfräsen', 'Formfräsen meint gewölbte Flächen, nicht die Lage der Achse.'],
      ])],
    tipps: () => ['Stell dir die Achse des Fräsers vor.', 'Parallel zur Fläche: die Schneiden am Umfang machen die Fläche.', 'Senkrecht zur Fläche: die Stirnseite liegt auf der Fläche.'],
    loesung: () => ['Umfangsfräsen: Achse parallel zur Fläche (Walzenfräser).', 'Stirnfräsen: Achse senkrecht zur Fläche (Planfräser, Fräskopf). Die Hauptschneiden am Umfang zerspanen, die Nebenschneiden an der Stirn glätten.'],
  }),

  task({
    id: 'fr3', karte: 'verfahren', stufe: 2, familie: 'begruenden', src: `${TB('332, 334')}, ${FK('182, 186')}`,
    title: 'Welcher Fräser passt?',
    gen: () => ({ q: pick(['umfang', 'stirn', 'eck', 'nut', 'form', 'scheibe'] as const), o: mische(4) }),
    draw: (p) => B.verfahren(p.q, false),
    text: (p) => ({
      umfang: 'Eine schmale, lange Fläche soll auf einer Waagrecht-Fräsmaschine eben gefräst werden. Die Achse liegt waagrecht über dem Werkstück. Welcher Fräser passt?',
      stirn: 'Eine grosse Fläche eines Gussgehäuses soll mit hohem Zeitspanungsvolumen eben gefräst werden. Welcher Fräser passt?',
      eck: 'An einer Platte soll ein Absatz mit genau 90° zwischen Wand und Boden entstehen. Welcher Fräser passt?',
      nut: 'In eine Platte soll eine geschlossene Nut (Langloch) gefräst werden. Der Fräser muss zuerst senkrecht eintauchen. Welcher Fräser passt?',
      form: 'In einer Spritzgiessform soll eine gewölbte Mulde gefräst werden. Welcher Fräser passt?',
      scheibe: 'In eine Welle sollen von der Seite schmale, tiefe Nuten gefräst werden (zum Beispiel eine Keilwelle). Welcher Fräser passt?',
    })[p.q],
    asks: (p) => {
      const N = { umfang: 'Walzenfräser', stirn: 'Planfräser', eck: 'Eckfräser', nut: 'Langlochfräser', form: 'Kugelschaftfräser', scheibe: 'Scheibenfräser' } as const;
      const W = {
        umfang: 'Walzenfräser: lange Schneiden am Umfang, für ebene Flächen im Umfangsfräsen.',
        stirn: 'Planfräser (Fräskopf) mit Wendeschneidplatten: für grosse ebene Flächen.',
        eck: 'Eckfräser: Einstellwinkel 90°, macht Absatz und Boden in einem Zug.',
        nut: 'Langlochfräser: Schaftfräser mit Zentrumsschnitt, kann senkrecht eintauchen.',
        form: 'Kugelschaftfräser: runde Spitze, für gewölbte Flächen (Kopierfräsen).',
        scheibe: 'Scheibenfräser: schmale Scheibe mit Schneiden am Umfang, für Nuten von der Seite.',
      } as const;
      const nah = { umfang: ['stirn', 'scheibe', 'eck'], stirn: ['umfang', 'eck', 'form'], eck: ['stirn', 'nut', 'scheibe'], nut: ['eck', 'form', 'scheibe'], form: ['nut', 'eck', 'stirn'], scheibe: ['umfang', 'nut', 'eck'] } as const;
      return [wahl('Fräser', p.o, N[p.q], nah[p.q].map((x) => [N[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Welche Form soll entstehen: Fläche, Absatz, Nut oder Wölbung?', 'Eintauchen geht nur mit Schneiden bis zur Mitte (Zentrumsschnitt).', 'Tabellenbuch: Übersicht der Fräsverfahren und Fräser mit Wendeschneidplatten.'],
    loesung: (p) => [`Passend: ${({ umfang: 'Walzenfräser', stirn: 'Planfräser (Fräskopf) mit Wendeschneidplatten', eck: 'Eckfräser (90°)', nut: 'Langlochfräser (Schaftfräser mit Zentrumsschnitt)', form: 'Kugelschaftfräser (Kopierfräser)', scheibe: 'Scheibenfräser' })[p.q]}.`, 'Planfräser: grosse Flächen. Eckfräser: Absätze. Schaft- und Langlochfräser: Nuten, Taschen. Scheibenfräser: Nuten von der Seite. Kugelschaftfräser: Formen.'],
  }),

  task({
    id: 'fr4', karte: 'verfahren', stufe: 2, familie: 'begruenden', src: `${TB('333')}, ${FK('188–189')}`,
    title: 'Weite oder enge Teilung?',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: () => B.stirn({ d: 125, ae: 90, z: 6, n: 'n', vf: 'v_f' }),
    text: (p) => [
      'Ein Planfräser muss mit langer Auskragung auf einer kleinen, wenig stabilen Maschine arbeiten. Die Schnittkräfte sollen klein bleiben. Welche Teilung wählst du?',
      'Auf einer steifen Maschine mit viel Leistung wird Stahl geschruppt. Die Produktivität soll möglichst hoch sein. Welche Teilung wählst du?',
      'Gusseisen wird mit kleiner Schnittbreite a_e gefräst. Es sollen viele Schneiden gleichzeitig arbeiten. Welche Teilung wählst du?',
    ][p.q],
    asks: (p) => {
      const N = ['Weite Teilung', 'Enge Teilung', 'Extra enge Teilung', 'Mittlere Teilung'];
      const W = [
        'Weite Teilung: wenige Schneiden, kleine Kräfte, grosser Spanraum. Für instabile Bedingungen und grosse Auskragung.',
        'Enge Teilung: viele Schneiden, hohes Zeitspanungsvolumen. Braucht eine steife Maschine.',
        'Extra enge Teilung: für kleine Schnittbreite a_e und Gusseisen (ISO K).',
        'Mittlere Teilung: erste Wahl bei gemischter Bearbeitung, hier aber nicht die beste.',
      ];
      return [wahl('Teilung', p.o, N[p.q], [0, 1, 2, 3].filter((i) => i !== p.q).map((i) => [N[i], W[i]] as [string, string]))];
    },
    tipps: () => ['Teilung = Abstand der Schneiden am Umfang.', 'Weniger Schneiden = kleinere Kräfte. Mehr Schneiden = mehr Späne pro Minute.', 'Kleine Schnittbreite: wenige Schneiden im Eingriff, darum enger teilen.'],
    loesung: (p) => [`Richtig: ${['weite', 'enge', 'extra enge'][p.q]} Teilung.`, 'Weit: instabil, grosse Auskragung, langspanend. Eng: stabil, Schruppen, hohe Leistung. Extra eng: kleines a_e, Gusseisen. Mittel: erste Wahl bei gemischter Arbeit.'],
  }),

  task({
    id: 'fr5', karte: 'verfahren', stufe: 2, familie: 'rechnen', src: `${RB('215')}, ${FK('189–190')}`,
    title: 'Fräserdurchmesser wählen',
    gen: erst({ ae: 80, liste: [63, 80, 100, 125, 160] }, () => {
      for (;;) {
        const ae = rng(30, 200, 5), liste = [...D_LISTE].filter((d) => d >= ae * 0.8 && d <= ae * 2.2).slice(0, 5);
        const [a, b] = dBereich(ae);
        if (liste.length >= 3 && liste.some((d) => d >= a - 1e-9 && d <= b + 1e-9)) return { ae, liste };
      }
    }),
    draw: (p) => B.stirn({ d: 1.4 * p.ae, ae: p.ae, aeText: `a_e = ${p.ae}`, dText: 'd', n: 'n' }),
    text: (p) => `Eine ${l(`a_e = ${p.ae} mm`)} breite Fläche wird mittig plan gefräst. Für gute Schnittbedingungen soll der Fräserdurchmesser im Bereich ${l('d = (1,2 … 1,6) · a_e')} liegen. Berechne a) den kleinsten und b) den grössten günstigen Durchmesser. c) Welchen Fräser aus der Liste ${p.liste.join(', ')} mm wählst du (den kleinsten passenden)?`,
    asks: (p) => {
      const [a, b] = dBereich(p.ae), w = p.liste.find((d) => d >= a - 1e-9 && d <= b + 1e-9)!;
      return [num('a) d_min', 'mm', a, 1), num('b) d_max', 'mm', b, 1), ganz('c) d gewählt', w, 'mm')];
    },
    fehler: (p) => ohneGleiche(asksVon('fr5', p), [
      { ask: 0, v: p.ae / 1.2, msg: 'Mal 1,2 rechnen, nicht durch 1,2: Der Fräser ist grösser als die Breite.' },
      { ask: 2, v: p.liste.filter((d) => d < 1.2 * p.ae).pop() ?? 0, msg: 'Dieser Fräser ist kleiner als 1,2 · a_e. Die Schneiden treten zu nahe an der Kante ein und aus.' },
    ]),
    tipps: () => ['d_min = 1,2 · a_e', 'd_max = 1,6 · a_e', 'Aus der Liste den kleinsten Durchmesser nehmen, der zwischen d_min und d_max liegt.'],
    loesung: (p) => {
      const [a, b] = dBereich(p.ae), w = p.liste.find((d) => d >= a - 1e-9 && d <= b + 1e-9)!;
      return [eq('d = (1,2 … 1,6) · a_e'), `a) ${eq(`d_min = 1,2 · ${p.ae} mm = ${mm(a, 1)}`)}`, `b) ${eq(`d_max = 1,6 · ${p.ae} mm = ${mm(b, 1)}`)}`, `c) ${r(`d = ${w} mm`)}. In diesem Bereich bleibt h ≈ f_z, und die Schneiden treten nicht an der Kante ein und aus (Kantenausbruch, Plattenbruch).`];
    },
  }),

  task({
    id: 'fr6', karte: 'verfahren', stufe: 2, familie: 'waswaere', src: `${FK('184, 189')}`,
    title: 'Lage des Fräsers zum Werkstück',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: (p) => B.stirn({ d: 125, ae: p.q === 0 ? 60 : 90, versatz: p.q === 1 ? 0 : p.q === 0 ? 50 : 15, n: 'n', vf: 'v_f' }),
    text: (p) => [
      'Die Fräsermitte liegt ausserhalb des Werkstücks. Was droht beim Eintritt jeder Schneide?',
      'Ein Planfräser steht genau mittig über dem Werkstück. Maschine und Fräser sind nicht sehr steif. Was kann passieren?',
      'Warum stellt man einen Planfräser oft etwas aussermittig zum Werkstück?',
    ][p.q],
    asks: (p) => p.q === 2
      ? [wahl('Grund', p.o, 'Die Abdrängkraft zeigt immer zur gleichen Seite', [
        ['Die Schnittgeschwindigkeit wird dadurch grösser', 'v_c hängt von d und n ab, nicht von der Lage.'],
        ['Es sind dann mehr Schneiden im Eingriff', 'Mehr Schneiden im Eingriff gibt eine grössere Fräsbreite, nicht die Lage.'],
        ['Der Vorschubweg wird dadurch kürzer', 'Der Weg ist nicht der Grund. Es geht um ruhigen Lauf ohne Rattern.'],
      ])]
      : [wahl('Folge', p.o, p.q === 0 ? 'Kantenausbrüche beim Eintritt' : 'Rattern durch wechselnde Kraft', [
        p.q === 0 ? ['Rattern durch wechselnde Kraft', 'Rattern droht eher bei mittiger Lage mit wechselnder Kraftrichtung.'] : ['Kantenausbrüche beim Eintritt', 'Das droht, wenn die Fräsermitte ausserhalb des Werkstücks liegt.'],
        ['Aufbauschneide an der Platte', 'Die Aufbauschneide kommt von kleinem v_c und Verschweissen, nicht von der Lage.'],
        ['Kolkverschleiss auf der Spanfläche', 'Kolk entsteht durch Hitze auf der Spanfläche, nicht durch die Lage.'],
      ])],
    tipps: () => ['Wo trifft die Schneide auf das Werkstück: mit der empfindlichen Kante oder mit der Spanfläche?', 'Mittig wechselt die Kraftrichtung zwischen den Seiten.', 'Aussermittig drückt die Kraft immer zur gleichen Seite: ruhiger Lauf.'],
    loesung: () => ['Fräsermitte ausserhalb: Die Schneidkante schlägt beim Eintritt an, Ausbrüche drohen. Fräsermitte im Werkstück: Die stabilere Spanfläche nimmt den Schlag auf.', 'Mittig: wechselnde Kraftrichtung, Rattern bei wenig Steifigkeit. Aussermittig: Kraft immer zur gleichen Seite, ruhiger.'],
  }),

  // ================= Karte gleichlauf =================
  task({
    id: 'fr7', karte: 'gleichlauf', stufe: 1, familie: 'bild', src: `${FK('187')}`,
    title: 'Gleichlauf oder Gegenlauf im Bild',
    gen: () => ({ art: pick(['gleich', 'gegen'] as const), o: mische(3) }),
    draw: (p) => B.lauf(p.art, { n: 'n', vc: 'v_c', vf: 'v_f' }),
    text: () => `Umfangsfräsen: Der Tisch bewegt das Werkstück mit ${v('v_f')} nach links. Der Fräser dreht wie der orange Bogen. Vergleiche ${v('v_c')} an der Schneide im Eingriff mit ${v('v_f')}. Ist das Gleichlauf- oder Gegenlauffräsen?`,
    asks: (p) => [wahl('Fräsart', p.o, p.art === 'gleich' ? 'Gleichlauffräsen' : 'Gegenlauffräsen', [
      p.art === 'gleich' ? ['Gegenlauffräsen', 'Im Gegenlauf zeigen v_c im Eingriff und der Vorschub des Werkstücks gegeneinander.'] : ['Gleichlauffräsen', 'Im Gleichlauf zeigen v_c im Eingriff und der Vorschub des Werkstücks in die gleiche Richtung.'],
      ['Stirnfräsen, mittig', 'Das Bild zeigt Umfangsfräsen: Die Achse liegt parallel zur Fläche.'],
    ])],
    tipps: () => ['Schau nur auf den Bereich, wo die Schneide im Werkstück ist.', 'Zeigt v_c dort gleich wie v_f oder dagegen?', 'Gleich = Gleichlauf, entgegen = Gegenlauf.'],
    loesung: (p) => [p.art === 'gleich' ? `${r('Gleichlauf')}: Im Eingriff zeigt v_c in die gleiche Richtung wie der Vorschub des Werkstücks. Die Schneide tritt oben ein (dicker Span) und unten aus (dünn).` : `${r('Gegenlauf')}: Im Eingriff zeigt v_c gegen den Vorschub des Werkstücks. Die Schneide tritt unten ein (Span null, Gleiten) und oben aus (dick).`],
  }),

  task({
    id: 'fr8', karte: 'gleichlauf', stufe: 2, familie: 'begruenden', src: `${FK('187')}`,
    title: 'Eigenschaften von Gleich- und Gegenlauf',
    gen: () => ({ q: rng(0, 5, 1), o: mische(3) }),
    draw: (p) => B.lauf([1, 3, 5].includes(p.q) ? 'gleich' : 'gegen', { n: 'n', vf: 'v_f', eintritt: true }),
    text: (p) => [
      'Die Schneide gleitet zuerst über die Fläche, bevor sie einen Span abnimmt. Das gibt starken Freiflächenverschleiss. Zu welcher Fräsart gehört das?',
      'Die Schneide dringt schlagartig ins Werkstück ein. Der Span wird von dick zu dünn. Zu welcher Fräsart gehört das?',
      'Dünne, nachgiebige Werkstücke können durch die Zerspankraft vom Tisch abgehoben werden. Zu welcher Fräsart gehört das?',
      'Der Tischvorschub muss spielfrei sein, sonst zieht der Fräser den Tisch ruckartig mit. Zu welcher Fräsart gehört das?',
      'Gussteile mit harter Gusshaut werden bevorzugt so gefräst. Zu welcher Fräsart gehört das?',
      'Diese Fräsart gibt bei spielfreiem Antrieb die bessere Oberfläche. Welche ist es?',
    ][p.q],
    asks: (p) => {
      const gleich = [1, 3, 5].includes(p.q);
      return [wahl('Fräsart', p.o, gleich ? 'Gleichlauffräsen' : 'Gegenlauffräsen', [
        gleich ? ['Gegenlauffräsen', 'Im Gegenlauf beginnt der Span bei null: Gleiten, Abheben, gut bei Gusshaut und Spiel im Tisch.'] : ['Gleichlauffräsen', 'Im Gleichlauf beginnt der Span dick: schlagartiger Eintritt, bessere Oberfläche, braucht spielfreien Tisch.'],
        ['Bei beiden gleich', 'Gleich- und Gegenlauf unterscheiden sich genau in diesem Punkt.'],
      ])];
    },
    tipps: () => ['Wo beginnt der Span: bei null oder dick?', 'Gegenlauf: Span beginnt bei null, die Schneide gleitet zuerst. Gleichlauf: Schneide schlägt ein.', 'Gleichlauf braucht einen spielfreien Tisch, Gegenlauf ist gut bei harter Randzone.'],
    loesung: () => ['Gegenlauf: Anfangsgleiten, Freiflächenverschleiss, Werkstück kann abheben. Vorteilhaft bei Gusshaut und Spiel im Tischantrieb.', 'Gleichlauf: schlagartiger Eintritt, Span dick → dünn, bessere Oberfläche. Braucht spielfreien Tischvorschub.'],
  }),

  task({
    id: 'fr9', karte: 'gleichlauf', stufe: 3, familie: 'fehler', src: `${FK('187')}`,
    title: 'Fehler finden: falsche Fräsart',
    gen: () => ({ q: pick([0, 1]), o: mische(4) }),
    draw: (p) => B.lauf(p.q === 0 ? 'gleich' : 'gleich', { n: 'n', vf: 'v_f', eintritt: true }),
    text: (p) => [
      'Ben fräst auf einer alten Fräsmaschine. Die Tischspindel hat Spiel. Er fräst im Gleichlauf, weil das eine schönere Oberfläche gibt. Der Tisch springt ruckartig vor. Was hat Ben falsch überlegt?',
      'Lea fräst ein Gussteil mit harter Gusshaut im Gleichlauf. Die Platten haben nach kurzer Zeit Kerben und Ausbrüche. Was hat Lea falsch überlegt?',
    ][p.q],
    asks: (p) => p.q === 0
      ? [wahl('Fehler', p.o, 'Gleichlauf braucht einen spielfreien Tisch', [
        ['Gegenlauf braucht einen spielfreien Tisch', 'Umgekehrt: Im Gleichlauf zieht der Fräser den Tisch mit. Das Spiel macht den Ruck.'],
        ['Gleichlauf braucht eine kleinere Drehzahl', 'Die Drehzahl ist nicht das Problem, sondern das Spiel im Tisch.'],
        ['Gleichlauf braucht einen grösseren Fräser', 'Der Durchmesser ändert nichts am Spiel im Tischantrieb.'],
      ])]
      : [wahl('Fehler', p.o, 'Bei Gusshaut ist Gegenlauf besser', [
        ['Bei Gusshaut ist Gleichlauf besser', 'Im Gleichlauf schlägt die Schneide direkt in die harte Haut. Gegenlauf greift von unten an.'],
        ['Bei Gusshaut braucht es Kühlschmierung', 'Gusseisen wird oft trocken gefräst. Der Fehler ist die Fräsart.'],
        ['Bei Gusshaut braucht es grösseres f_z', 'Das ändert nichts daran, dass die Schneide in die Haut schlägt.'],
      ])],
    tipps: () => ['Was passiert im Gleichlauf mit dem Tisch?', 'Im Gleichlauf zieht der Fräser das Werkstück mit, im Gegenlauf drückt er dagegen.', 'Gegenlauf ist vorteilhaft bei harter Randzone und bei Spiel im Tischantrieb.'],
    loesung: () => ['Gegenlauf ist nur vorteilhaft bei harter Randzone (Gussteile) und wenn der Tischantrieb nicht spielfrei ist.', 'Gleichlauf: bessere Oberfläche, aber nur mit spielfreiem Tisch.'],
  }),

  task({
    id: 'fr10', karte: 'gleichlauf', stufe: 2, familie: 'waswaere', src: `${FK('187')}`,
    title: 'Was wäre, wenn …? Drehrichtung und Abdrängen',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(3) }),
    draw: (p) => B.lauf(p.q === 1 ? 'gleich' : p.q === 0 ? 'gegen' : 'gleich', { n: 'n', vf: 'v_f' }),
    text: (p) => [
      'Ein dünner Schaftfräser fräst eine 90°-Wand im Gegenlauf. Wohin wird der Fräser durch die Schnittkraft gedrückt?',
      'Ein dünner Schaftfräser fräst eine 90°-Wand im Gleichlauf. Wohin wird der Fräser durch die Schnittkraft gedrückt?',
      'Das Bild zeigt Gleichlauf. Du lässt den Vorschub gleich, aber kehrst die Drehrichtung des Fräsers um. Welche Fräsart hast du dann?',
    ][p.q],
    asks: (p) => p.q === 2
      ? [wahl('Fräsart', p.o, 'Gegenlauffräsen', [['Gleichlauffräsen', 'Mit der Drehrichtung kehrt v_c im Eingriff um. Jetzt zeigt v_c gegen den Vorschub.'], ['Stirnfräsen, mittig', 'Die Lage der Achse bleibt gleich. Es bleibt Umfangsfräsen.']])]
      : [wahl('Richtung', p.o, p.q === 0 ? 'Zum Werkstück hingezogen' : 'Vom Werkstück abgedrängt', [
        p.q === 0 ? ['Vom Werkstück abgedrängt', 'Abgedrängt wird der Fräser im Gleichlauf.'] : ['Zum Werkstück hingezogen', 'Hingezogen wird der Fräser im Gegenlauf.'],
        ['Gar nicht ausgelenkt', 'Ein dünner Schaftfräser biegt sich immer etwas. Die Richtung hängt von der Fräsart ab.'],
      ])],
    tipps: () => ['Fachkunde: Die Kraftrichtung unterscheidet Gleich- und Gegenlauf.', 'Gegenlauf zieht den Fräser zum Werkstück, Gleichlauf drängt ihn ab.', 'Drehrichtung umkehren = v_c im Eingriff umkehren.'],
    loesung: () => ['Gegenlauf: Fräser wird zum Werkstück hingezogen. Gleichlauf: Fräser wird abgedrängt. Das gibt Winkel- und Formabweichungen an dünnen Wänden.', 'Umgekehrte Drehrichtung bei gleichem Vorschub: aus Gleichlauf wird Gegenlauf und umgekehrt.'],
  }),

  // ================= Karte schnittdaten =================
  task({
    id: 'fr11', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('214')}, Beispiel`,
    title: 'Drehzahl, Stufe und Vorschubgeschwindigkeit',
    gen: erst({ w: '42CrMo4', vc: 80, fz: 0.1, z: 8, d: 125 }, () => {
      for (;;) {
        const d = pick(D_LISTE), vc = rng(60, 260, 10), n = drehzahl(vc, d);
        if (n >= 100 && n <= 1900 && stufeKlar(n, FR_STUFEN)) return { w: pick(['S235JR', 'C45', '16MnCr5', '42CrMo4']), vc, fz: pick([0.05, 0.08, 0.1, 0.12, 0.15, 0.2]), z: pick([4, 6, 8, 10, 12]), d };
      }
    }),
    draw: (p) => B.stirn({ d: p.d, ae: 0.7 * p.d, z: p.z, dText: `⌀${p.d}`, n: 'n', vf: 'v_f' }),
    text: (p) => `Leisten aus ${p.w} werden in einem Schnitt vorgefräst: ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}. Fräser: ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}. Berechne a) n bei stufenlosem Antrieb, b) die einzustellende Stufe (nächstliegende) aus ${FR_STUFEN.join(' – ')} 1/min, c) den Vorschub f und d) v_f bei stufenlosem Antrieb.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), f = vorschubU(p.fz, p.z);
      return [num('a) n', '1/min', n, 0), ganz('b) n Stufe', naechsteStufe(n, FR_STUFEN), '1/min'), num('c) f', 'mm', f, 2), num('d) v_f', 'mm/min', vorschubGeschw(n, p.fz, p.z), 1)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, p.d);
      return ohneGleiche(asksVon('fr11', p), [
        { ask: 0, v: p.vc / (Math.PI * p.d), msg: 'd in m einsetzen (oder v_c · 1000 rechnen). Sonst ist n 1000-mal zu klein.' },
        { ask: 3, v: n * p.fz, msg: 'v_f = n · f_z · z: Die Anzahl der Schneiden fehlt.' },
      ]);
    },
    tipps: () => ['n = v_c : (π · d), d in m.', 'Am Stufengetriebe die nächstliegende Drehzahl wählen.', 'f = f_z · z und v_f = n · f.'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), f = vorschubU(p.fz, p.z);
      return [eq('v_f = n · f_z · z'), `a) ${eq(`n = ${p.vc} m/min : (π · ${dm(p.d)} m) = ${fmt(n, 1)} 1/min`)}`, `b) nächstliegende Stufe: ${r(`${naechsteStufe(n, FR_STUFEN)} 1/min`)}`, `c) ${eq(`f = f_z · z = ${fmt(p.fz)} mm · ${p.z} = ${mm(f)}`)}`, `d) ${eq(`v_f = n · f = ${fmt(n, 1)} 1/min · ${mm(f)} = ${fmt(n * f, 1)} mm/min`)}`];
    },
    loesungsbild: (p) => stufenBild({ stufen: FR_STUFEN, n: drehzahl(p.vc, p.d), wahl: naechsteStufe(drehzahl(p.vc, p.d), FR_STUFEN) }),
  }),

  task({
    id: 'fr12', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('216')}, Nr. 1`,
    title: 'Schnittdaten aus der Tabelle (Mittelwerte)',
    gen: erst<TabP>({ g: 1, w: '16MnCr5', d: 150, z: 8, art: 'mittel' }, () => tabZufall(false)),
    draw: (p) => B.stirn({ d: p.d, ae: 0.7 * p.d, z: p.z, dText: `⌀${p.d}`, n: 'n', vf: 'v_f' }),
    text: (p) => `${tabText(p, 'Führungsbahnen')} Berechne a) v_c, b) f_z, c) n bei stufenlosem Antrieb, d) f und e) v_f.`,
    asks: (p) => {
      const { vc, fz } = artWerte(p.g, p.art), n = drehzahl(vc, p.d);
      return [num('a) v_c', 'm/min', vc, 0), num('b) f_z', 'mm', fz, 3), num('c) n', '1/min', n, 0), num('d) f', 'mm', vorschubU(fz, p.z), 2), num('e) v_f', 'mm/min', vorschubGeschw(n, fz, p.z), 1)];
    },
    fehler: (p) => {
      const { vc, fz } = artWerte(p.g, p.art), n = drehzahl(vc, p.d);
      return ohneGleiche(asksVon('fr12', p), [
        { ask: 1, v: RB_FZ[1], msg: 'Das ist der Höchstwert. Lies nochmals, welcher Wert verlangt ist.' },
        { ask: 4, v: n * fz, msg: 'Die Anzahl der Schneiden fehlt: v_f = n · f_z · z.' },
      ]);
    },
    tipps: () => ['Zuerst v_c und f_z aus der Tabelle bestimmen.', 'Mittelwert f_z = (kleinster + grösster Wert) : 2.', 'n = v_c : (π · d), f = f_z · z, v_f = n · f.'],
    loesung: (p) => {
      const { vc, fz } = artWerte(p.g, p.art), n = drehzahl(vc, p.d), f = vorschubU(fz, p.z);
      return [eq('v_f = n · f_z · z'), `a) ${eq(`v_c = ${vc} m/min`)}`, `b) ${eq(p.art === 'mittel' ? `f_z = (${fmt(RB_FZ[0])} + ${fmt(RB_FZ[1])}) mm : 2 = ${mm(fz, 3)}` : `f_z = ${mm(fz)}`)}`, `c) ${eq(`n = ${vc} m/min : (π · ${dm(p.d)} m) = ${fmt(n, 1)} 1/min`)}`, `d) ${eq(`f = ${fmt(fz, 3)} mm · ${p.z} = ${mm(f)}`)}`, `e) ${eq(`v_f = ${fmt(n, 1)} 1/min · ${mm(f)} = ${fmt(n * f, 1)} mm/min`)}`];
    },
  }),

  task({
    id: 'fr13', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('217')}, Nr. 2`,
    title: 'Fertigfräsen: Höchstwert v_c, Mindestwert f_z',
    gen: erst<TabP>({ g: 2, w: 'GJL-150', d: 315, z: 12, art: 'schlicht' }, () => ({ ...tabZufall(false), art: 'schlicht' as Art })),
    draw: () => B.span({ ap: 'a_p', fz: 'f_z', n: 'n', vf: 'v_f' }),
    text: (p) => `${tabText(p, 'Die Flanschfläche eines Gehäuses wird mit einem Fräskopf überfräst. Werkstoff')} Berechne a) v_c, b) f_z, c) n bei stufenlosem Antrieb, d) f und e) v_f.`,
    asks: (p) => asksVon('fr12', p),
    fehler: (p) => {
      const { vc, fz } = artWerte(p.g, p.art), n = drehzahl(vc, p.d);
      return ohneGleiche(asksVon('fr12', p), [
        { ask: 0, v: RB_FR[p.g].vc[1], msg: 'Das ist der Startwert. Zum Fertigfräsen ist der Höchstwert verlangt.' },
        { ask: 1, v: RB_FZ[1], msg: 'Fertigfräsen: der kleinste Vorschub je Schneide, nicht der grösste.' },
        { ask: 4, v: n * fz, msg: 'Die Anzahl der Schneiden fehlt: v_f = n · f_z · z.' },
      ]);
    },
    tipps: () => ['Fertigfräsen (Schlichten): grosse Schnittgeschwindigkeit, kleiner Vorschub.', 'v_c = rechter Wert der Zeile, f_z = kleinster Wert.', 'n = v_c : (π · d), f = f_z · z, v_f = n · f.'],
    loesung: (p) => AUFGABEN.find((t) => t.id === 'fr12')!.loesung(p),
  }),

  task({
    id: 'fr14', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${RB('217')}, Nr. 3`,
    title: 'Tasche fräsen an der Stufenmaschine',
    gen: erst<TabP>({ g: 1, w: '16MnCr5', d: 45, z: 4, art: 'min' }, () => {
      for (;;) {
        const t = { ...tabZufall(true), art: 'min' as Art, d: pick([16, 20, 25, 32, 40, 45, 50, 63]), z: pick([2, 3, 4, 5]) };
        const n = drehzahl(artWerte(t.g, 'min').vc, t.d);
        if (n >= 100 && n <= 1900 && stufeKlar(n, FR_STUFEN)) return t;
      }
    }),
    draw: () => B.verfahren('nut'),
    text: (p) => `${tabText(p, 'Eine Tasche wird mit einem Schaftfräser in eine Formplatte gefräst. Werkstoff')} Die Fräsmaschine hat ein Stufenrädergetriebe: ${FR_STUFEN.join(' – ')} 1/min. Berechne für das Vorfräsen a) v_c, b) die einzustellende Drehzahl (nächstliegende Stufe), c) f_z und d) v_f mit der eingestellten Drehzahl.`,
    asks: (p) => {
      const { vc, fz } = artWerte(p.g, p.art), s = naechsteStufe(drehzahl(vc, p.d), FR_STUFEN);
      return [num('a) v_c', 'm/min', vc, 0), ganz('b) n Stufe', s, '1/min'), num('c) f_z', 'mm', fz, 3), num('d) v_f', 'mm/min', vorschubGeschw(s, fz, p.z), 1)];
    },
    fehler: (p) => {
      const { vc, fz } = artWerte(p.g, p.art), n = drehzahl(vc, p.d);
      return ohneGleiche(asksVon('fr14', p), [
        { ask: 3, v: vorschubGeschw(n, fz, p.z), msg: 'Rechne v_f mit der eingestellten Stufe, nicht mit der berechneten Drehzahl.' },
        { ask: 3, v: naechsteStufe(n, FR_STUFEN) * fz, msg: 'Die Anzahl der Schneiden fehlt: v_f = n · f_z · z.' },
      ]);
    },
    tipps: () => ['Mindestwerte: linker Wert von v_c, kleinster Wert von f_z.', 'n = v_c : (π · d), dann die nächstliegende Stufe.', 'v_f = n(Stufe) · f_z · z.'],
    loesung: (p) => {
      const { vc, fz } = artWerte(p.g, p.art), n = drehzahl(vc, p.d), s = naechsteStufe(n, FR_STUFEN);
      return [eq('v_f = n · f_z · z'), `a) ${eq(`v_c = ${vc} m/min`)}`, `b) ${eq(`n = ${vc} m/min : (π · ${dm(p.d)} m) = ${fmt(n, 1)} 1/min`)} → Stufe ${r(`${s} 1/min`)}`, `c) ${eq(`f_z = ${mm(fz)}`)}`, `d) ${eq(`v_f = ${s} 1/min · ${fmt(fz)} mm · ${p.z} = ${fmt(vorschubGeschw(s, fz, p.z), 1)} mm/min`)}`];
    },
    loesungsbild: (p) => { const n = drehzahl(artWerte(p.g, p.art).vc, p.d); return stufenBild({ stufen: FR_STUFEN, n, wahl: naechsteStufe(n, FR_STUFEN) }); },
  }),

  task({
    id: 'fr15', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${TB('333, 335')}`,
    title: 'Startwerte Planfräsen aus dem Tabellenbuch',
    gen: erst({ i: 1, d: 80, z: 6, w45: false }, () => {
      const i = rng(0, TB_PLAN.length - 1, 1);
      return { i, d: pick([50, 63, 80, 100, 125, 160]), z: pick([4, 5, 6, 7, 8]), w45: i <= 3 && Math.random() < 0.4 };
    }),
    draw: (p) => B.stirn({ d: p.d, ae: 0.75 * p.d, z: p.z, dText: `⌀${p.d}`, n: 'n', vf: 'v_f' }),
    text: (p) => {
      const t = TB_PLAN[p.i];
      return `Ein Werkstück aus ${t.bsp} (${t.gruppe}) wird mit einem ${p.w45 ? '45°-Planfräser' : '90°-Planfräser (Eckfräser)'} mit HM-Wendeschneidplatten gefräst: ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, ${l('a_e = (0,5 … 1,0) · d')}. Normale Bedingungen. Tabelle: ${v(`v_c = ${t.vc.join(' – ')} m/min`)}, ${l(`f_z = ${t.fz.map((x) => fmt(x)).join(' – ')} mm`)}.${p.w45 ? ' Für 45°-Planfräsen gilt bei Stahl: v_c · 1,2 und f_z · 1,4.' : ''} Bestimme a) v_c, b) f_z, c) n und d) v_f.`;
    },
    asks: (p) => {
      const t = TB_PLAN[p.i], vc = t.vc[1] * (p.w45 ? KORR_45.vc : 1), fz = t.fz[1] * (p.w45 ? KORR_45.fz : 1), n = drehzahl(vc, p.d);
      return [num('a) v_c', 'm/min', vc, 0), num('b) f_z', 'mm', fz, 3), num('c) n', '1/min', n, 0), num('d) v_f', 'mm/min', vorschubGeschw(n, fz, p.z), 0)];
    },
    fehler: (p) => {
      const t = TB_PLAN[p.i];
      return ohneGleiche(asksVon('fr15', p), [
        { ask: 0, v: t.vc[2], msg: 'Normale Bedingungen: der fett gedruckte Startwert in der Mitte, nicht der grösste.' },
        { ask: 0, v: t.vc[1], msg: 'Für 45°-Planfräsen den Startwert noch mit 1,2 multiplizieren.' },
        { ask: 1, v: t.fz[1], msg: 'Für 45°-Planfräsen den Startwert f_z noch mit 1,4 multiplizieren.' },
      ]);
    },
    tipps: () => ['Normale Bedingungen = Startwert (Mitte, fett).', 'Ungünstig: kleiner bis zum unteren Wert. Günstig: grösser bis zum oberen Wert.', 'n = v_c : (π · d), v_f = n · f_z · z.'],
    loesung: (p) => {
      const t = TB_PLAN[p.i], k1 = p.w45 ? KORR_45.vc : 1, k2 = p.w45 ? KORR_45.fz : 1, vc = t.vc[1] * k1, fz = t.fz[1] * k2, n = drehzahl(vc, p.d);
      return [eq('v_f = n · f_z · z'), `a) ${eq(p.w45 ? `v_c = ${t.vc[1]} m/min · 1,2 = ${fmt(vc)} m/min` : `v_c = ${vc} m/min`)} (Startwert)`, `b) ${eq(p.w45 ? `f_z = ${fmt(t.fz[1])} mm · 1,4 = ${mm(fz, 3)}` : `f_z = ${mm(fz)}`)}`, `c) ${eq(`n = ${fmt(vc)} m/min : (π · ${dm(p.d)} m) = ${n0(n)} 1/min`)}`, `d) ${eq(`v_f = ${n0(n)} 1/min · ${fmt(fz, 3)} mm · ${p.z} = ${n0(n * fz * p.z)} mm/min`)}`, 'Die berechnete Drehzahl wird der Maschine angepasst.'];
    },
  }),

  task({
    id: 'fr16', karte: 'schnittdaten', stufe: 2, familie: 'umgekehrt', src: `${TB('335')}, ${RB('214')}`,
    title: 'Umgekehrt: Programm prüfen',
    gen: erst({ d: 63, z: 5, n: 1000, vf: 750 }, () => {
      const d = pick([20, 32, 40, 50, 63, 80, 100]), z = pick([3, 4, 5, 6, 8]), n = rng(400, 3000, 50), fz = pick([0.06, 0.08, 0.1, 0.12, 0.15, 0.2]);
      return { d, z, n, vf: Math.round(n * fz * z / 5) * 5 };
    }),
    draw: (p) => B.stirn({ d: p.d, ae: 0.7 * p.d, z: p.z, dText: `⌀${p.d}`, n: `n = ${p.n}`, vf: `v_f = ${p.vf}` }),
    text: (p) => `Im CNC-Programm stehen für einen Fräser mit ${l(`d = ${p.d} mm`)} und ${l(`z = ${p.z}`)} Schneiden die Werte ${v(`n = ${p.n} 1/min`)} und ${v(`v_f = ${p.vf} mm/min`)}. Welche a) Schnittgeschwindigkeit v_c und b) welcher Vorschub je Schneide f_z ergeben sich daraus?`,
    asks: (p) => [num('a) v_c', 'm/min', schnittgeschw(p.d, p.n), 1), num('b) f_z', 'mm', p.vf / (p.n * p.z), 3)],
    fehler: (p) => ohneGleiche(asksVon('fr16', p), [
      { ask: 1, v: p.vf / p.n, msg: 'Das ist der Vorschub f je Umdrehung. Für f_z noch durch z teilen.' },
      { ask: 0, v: Math.PI * p.d * p.n, msg: 'd in m einsetzen: v_c = π · d · n gibt sonst mm/min.' },
    ]),
    tipps: () => ['v_c = π · d · n, d in m.', 'v_f = n · f_z · z nach f_z umstellen.', 'f_z = v_f : (n · z)'],
    loesung: (p) => [eq('f_z = v_f : (n · z)'), `a) ${eq(`v_c = π · ${dm(p.d)} m · ${p.n} 1/min = ${fmt(schnittgeschw(p.d, p.n), 1)} m/min`)}`, `b) ${eq(`f_z = ${p.vf} mm/min : (${p.n} 1/min · ${p.z}) = ${mm(p.vf / (p.n * p.z), 3)}`)}`],
  }),

  task({
    id: 'fr17', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', src: `${FK('181')}, Beispiel und Nr. 4`,
    title: 'Zeitspanungsvolumen Q',
    gen: erst({ vc: 120, fz: 0.2, z: 6, d: 80, ae: 60, ap: 4 }, () => {
      const d = pick([63, 80, 100, 125, 160]);
      return { vc: rng(100, 300, 10), fz: pick([0.08, 0.1, 0.12, 0.15, 0.2]), z: pick([4, 5, 6, 8]), d, ae: rng(Math.ceil(d / 1.6), Math.floor(d / 1.2), 5), ap: pick([1, 2, 3, 4, 5, 6]) };
    }),
    draw: (p) => B.stirn({ d: p.d, ae: p.ae, z: p.z, dText: `⌀${p.d}`, aeText: `a_e = ${p.ae}`, n: 'n', vf: 'v_f' }),
    text: (p) => `Ein Werkstück wird mittig plan gefräst. Planfräser ${l(`d = ${p.d} mm`)} mit ${p.z} Hartmetall-Wendeschneidplatten. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, Fräsbreite ${l(`a_e = ${p.ae} mm`)}, Schnitttiefe ${l(`a_p = ${p.ap} mm`)}. Berechne a) n, b) v_f und c) das Zeitspanungsvolumen Q in cm³/min.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z);
      return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vf, 0), num('c) Q', 'cm³/min', zeitspanFr(p.ap, p.ae, vf), 1)];
    },
    fehler: (p) => {
      const vf = vorschubGeschw(drehzahl(p.vc, p.d), p.fz, p.z);
      return ohneGleiche(asksVon('fr17', p), [
        { ask: 2, v: p.ap * p.ae * vf, msg: 'Einheit: mm³/min durch 1000 ergibt cm³/min.' },
        { ask: 2, v: (p.ap * p.d * vf) / 1000, msg: 'Für Q zählt die Fräsbreite a_e, nicht der Fräserdurchmesser.' },
      ]);
    },
    tipps: () => ['n = v_c : (π · d), v_f = n · f_z · z.', 'Q = a_p · a_e · v_f (Fachkunde).', 'mm · mm · mm/min = mm³/min; 1 cm³ = 1000 mm³.'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z);
      return [eq('Q = a_p · a_e · v_f'), `a) ${eq(`n = ${p.vc} m/min : (π · ${dm(p.d)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`v_f = ${fmt(p.fz)} mm · ${p.z} · ${n0(n)} 1/min = ${n0(vf)} mm/min`)}`, `c) ${eq(`Q = ${p.ap} mm · ${p.ae} mm · ${n0(vf)} mm/min = ${n0(p.ap * p.ae * vf)} mm³/min = ${fmt(zeitspanFr(p.ap, p.ae, vf), 1)} cm³/min`)}`];
    },
  }),

  task({
    id: 'fr18', karte: 'schnittdaten', stufe: 3, familie: 'fehler', src: `${RB('214')}, ${TB('335')}`,
    title: 'Fehler finden: Schnittdaten',
    gen: () => ({ q: pick([0, 1, 2]), d: pick([63, 80, 100, 125]), z: pick([4, 6, 8]), vc: rng(100, 250, 10), fz: pick([0.1, 0.12, 0.15]), o: mische(4) }),
    draw: (p) => B.stirn({ d: p.d, ae: 0.7 * p.d, z: p.z, dText: `⌀${p.d}`, n: 'n', vf: 'v_f' }),
    text: (p) => {
      const n = drehzahl(p.vc, p.d);
      return [
        `Fräser ${p.d} mm, ${p.z} Schneiden, ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}. Nina rechnet ${eq(`n = ${p.vc} : (π · ${p.d}) = ${fmt(p.vc / (Math.PI * p.d), 2)} 1/min`)}. Was ist falsch?`,
        `Fräser ${p.d} mm, ${p.z} Schneiden, n = ${n0(n)} 1/min, ${l(`f_z = ${fmt(p.fz)} mm`)}. Nina rechnet ${eq(`v_f = ${n0(n)} · ${fmt(p.fz)} = ${n0(n * p.fz)} mm/min`)}. Was ist falsch?`,
        `Nina schlichtet und wählt aus der Tabelle den grössten Vorschub f_z und die kleinste Schnittgeschwindigkeit v_c. Was ist falsch?`,
      ][p.q];
    },
    asks: (p) => [[
      wahl('Fehler', p.o, 'd muss in m eingesetzt werden', [['π gehört in den Zähler', 'n = v_c : (π · d) ist richtig. Nur die Einheit von d stimmt nicht.'], ['Es braucht den Radius statt d', 'Die Formel gilt mit dem Durchmesser.'], ['Es fehlt die Anzahl Schneiden', 'z braucht man erst für v_f, nicht für n.']]),
      wahl('Fehler', p.o, 'Die Anzahl Schneiden z fehlt', [['Der Durchmesser d fehlt', 'd braucht man für n, nicht mehr für v_f.'], ['Es braucht v_c statt n', 'v_f rechnet man mit der Drehzahl.'], ['Es braucht f_z : z', 'Mal z, nicht durch z: Alle Schneiden nehmen pro Umdrehung einen Span ab.']]),
      wahl('Fehler', p.o, 'Schlichten braucht kleines f_z, grosses v_c', [['Schlichten braucht grosses f_z, kleines v_c', 'So schruppt man. Für die Oberfläche: kleiner Vorschub.'], ['Schlichten braucht immer den Startwert', 'Der Startwert gilt für normale Bedingungen. Beim Schlichten geht man an die Grenzen.'], ['Schlichten braucht kleines f_z, kleines v_c', 'Kleines v_c gibt eher eine Aufbauschneide und schlechtere Oberfläche.']]),
    ][p.q]],
    tipps: () => ['Prüfe die Einheiten: v_c in m/min, d in mm.', 'v_f = n · f_z · z', 'Schlichten = Oberfläche: kleiner Vorschub, hohe Schnittgeschwindigkeit.'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d);
      return [[`${eq(`n = ${p.vc} m/min : (π · ${dm(p.d)} m) = ${n0(n)} 1/min`)}`, `${eq(`v_f = ${n0(n)} · ${fmt(p.fz)} mm · ${p.z} = ${n0(n * p.fz * p.z)} mm/min`)}`, 'Schlichten: f_z klein (unterer Wert), v_c gross (oberer Wert). Schruppen umgekehrt.'][p.q]];
    },
  }),

  task({
    id: 'fr19', karte: 'schnittdaten', stufe: 2, familie: 'schaetzen', src: `${RB('214')}`,
    title: 'Kopfrechnen: Drehzahl schätzen',
    gen: () => { const d = pick([50, 100, 200]), n = pick([200, 250, 300, 400, 500, 600, 800, 1000]); return { d, vc: Math.round((3 * d * n) / 1000 / 10) * 10 }; },
    draw: (p) => B.stirn({ d: p.d, ae: 0.7 * p.d, dText: `⌀${p.d}`, n: 'n ≈ ?' }),
    text: (p) => `Ohne Rechner: Fräser ${l(`d = ${p.d} mm`)}, ${v(`v_c = ${p.vc} m/min`)}. Rechne mit π ≈ 3. Wie gross ist die Drehzahl ungefähr? (Toleranz 10 %)`,
    asks: (p) => [num('n ≈', '1/min', drehzahl(p.vc, p.d), 0, 0.1)],
    tipps: (p) => [`π · d ≈ 3 · ${dm(p.d)} m = ${fmt((3 * p.d) / 1000, 2)} m`, `n ≈ ${p.vc} : ${fmt((3 * p.d) / 1000, 2)}`, 'Mit π ≈ 3 wird n etwa 5 % zu gross. Das ist in Ordnung.'],
    loesung: (p) => [eq('n = v_c : (π · d)'), `${eq(`n ≈ ${p.vc} : (3 · ${dm(p.d)}) = ${n0(p.vc / (3 * p.d / 1000))} 1/min`)}`, `Genau: ${n0(drehzahl(p.vc, p.d))} 1/min.`],
  }),

  task({
    id: 'fr20', karte: 'schnittdaten', stufe: 2, familie: 'waswaere', src: `${RB('214')}`,
    title: 'Was wäre, wenn …? Fräser, Schneiden, Vorschub',
    gen: () => ({ q: pick([0, 1, 2]), k: pick([2, 1.5, 0.5]) }),
    draw: () => B.stirn({ d: 100, ae: 70, z: 8, n: 'n', vf: 'v_f' }),
    text: (p) => {
      const k = fmt(p.k);
      return [
        `Der Fräserdurchmesser d wird ${k}-mal so gross. v_c, f_z und z bleiben gleich. Mit welchem Faktor ändern sich a) n und b) v_f?`,
        `Ein Fräser mit ${k}-mal so vielen Schneiden z (engere Teilung) wird eingesetzt. d, v_c und f_z bleiben gleich. Mit welchem Faktor ändern sich a) n und b) v_f?`,
        `Der Vorschub je Schneide f_z wird ${k}-mal so gross. d, v_c und z bleiben gleich. Mit welchem Faktor ändern sich a) n und b) v_f?`,
      ][p.q];
    },
    asks: (p) => {
      const fn = p.q === 0 ? 1 / p.k : 1, fv = p.q === 0 ? 1 / p.k : p.k;
      return [num('a) Faktor n', '', fn, 2), num('b) Faktor v_f', '', fv, 2)];
    },
    fehler: (p) => ohneGleiche(asksVon('fr20', p), [
      { ask: 0, v: p.k, msg: 'Grösserer Durchmesser bei gleichem v_c: n wird kleiner (d steht im Nenner).' },
      { ask: 1, v: 1, msg: 'v_f = n · f_z · z hängt hier mit ab.' },
    ]),
    tipps: () => ['n = v_c : (π · d): d steht im Nenner.', 'v_f = n · f_z · z: alle drei Faktoren zählen.', 'Faktor 1 heisst: bleibt gleich.'],
    loesung: (p) => {
      const k = fmt(p.k), fn = p.q === 0 ? 1 / p.k : 1, fv = p.q === 0 ? 1 / p.k : p.k;
      return [eq('n = v_c : (π · d); v_f = n · f_z · z'), [`d · ${k} → n · ${fmt(fn, 2)}; v_f · ${fmt(fv, 2)} (n wird kleiner, f_z und z gleich)`, `z · ${k} → n bleibt (Faktor 1); v_f · ${k}`, `f_z · ${k} → n bleibt (Faktor 1); v_f · ${k}. Achtung: Schnittkraft und Verschleiss steigen.`][p.q]];
    },
  }),

  task({
    id: 'fr21', karte: 'schnittdaten', stufe: 3, familie: 'rechnen', src: `${TB('332')}, ${FK('180')}`,
    title: 'Kleine Schnittbreite: f_z erhöhen',
    gen: erst({ d: 100, ae: 10, z: 12, vc: 200 }, () => { const d = pick([63, 80, 100, 125, 160, 200]), q = pick(TB_HM)[0]; return { d, ae: q * d, z: pick([8, 10, 12, 14, 16]), vc: rng(100, 300, 10) }; }),
    draw: (p) => B.lauf('gleich', { ae: `a_e = ${fmt(p.ae)}`, n: 'n', vf: 'v_f' }),
    text: (p) => `Ein Scheibenfräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, fräst mit kleiner Schnitttiefe ${l(`a_e = ${fmt(p.ae)} mm`)}. Damit die mittlere Spanungsdicke ${l('h_m = 0,2 mm')} erreicht wird, gilt die Tabelle (Tabellenbuch): ${TB_HM.map(([q, fz]) => `a_e/d = ${fmt(q)} → f_z = ${fmt(fz)} mm`).join('; ')}. ${v(`v_c = ${p.vc} m/min`)}. Bestimme a) a_e/d, b) f_z, c) n und d) v_f.`,
    asks: (p) => {
      const q = p.ae / p.d, fz = TB_HM.find(([x]) => Math.abs(x - q) < 1e-6)![1], n = drehzahl(p.vc, p.d);
      return [num('a) a_e/d', '', q, 2), num('b) f_z', 'mm', fz, 2), num('c) n', '1/min', n, 0), num('d) v_f', 'mm/min', vorschubGeschw(n, fz, p.z), 0)];
    },
    tipps: () => ['a_e : d ausrechnen und in der Tabelle suchen.', 'Je kleiner a_e, desto dünner der Span: f_z muss grösser werden.', 'n = v_c : (π · d), v_f = n · f_z · z.'],
    loesung: (p) => {
      const q = p.ae / p.d, fz = TB_HM.find(([x]) => Math.abs(x - q) < 1e-6)![1], n = drehzahl(p.vc, p.d);
      return [eq('v_f = n · f_z · z'), `a) ${eq(`a_e/d = ${fmt(p.ae)} : ${p.d} = ${fmt(q, 2)}`)}`, `b) Tabelle: ${eq(`f_z = ${mm(fz)}`)}`, `c) ${eq(`n = ${p.vc} : (π · ${dm(p.d)}) = ${n0(n)} 1/min`)}`, `d) ${eq(`v_f = ${n0(n)} · ${fmt(fz)} mm · ${p.z} = ${n0(n * fz * p.z)} mm/min`)}`, 'Bei kleiner Schnitttiefe wird der Kommaspan dünn. Ein grösseres f_z hält h_m und damit die Schneidenbelastung gleich.'];
    },
  }),

  // ================= Karte kraft =================
  task({
    id: 'fr22', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('215')}, Beispiel`,
    title: 'Schnittkraft je Schneide',
    gen: erst({ w: '42CrMo4', ae: 50, d: 75, fz: 0.1, ap: 5, st: 'HSS' as Schneidstoff, stumpf: true }, () => {
      const { d, ae } = paarPhi();
      return { w: pick(Object.keys(RB_KC)), ae, d, fz: pick(RB_KC_H), ap: pick([2, 3, 4, 5, 6, 8]), st: pick(SCHNEIDSTOFFE), stumpf: Math.random() < 0.5 };
    }),
    draw: (p) => B.span({ ap: `a_p = ${fmt(p.ap)}`, fz: `f_z = ${fmt(p.fz)}`, fc: 'F_c', n: 'n', vf: 'v_f' }),
    text: (p) => `Leisten aus ${p.w}, Breite ${l(`a_e = ${p.ae} mm`)}, werden mit einem Fräser aus ${c1Text(p.st)} vorgefräst: ${l(`d = ${p.d} mm`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, ${l(`a_p = ${fmt(p.ap)} mm`)}, Schneide ${c2Text(p.stumpf)}. k_c aus der Tabelle (Rechenbuch): ${p.w}: ${RB_KC_H.map((h, i) => `${fmt(h)} → ${RB_KC[p.w][i]}`).join(', ')} N/mm². Berechne a) h, b) A, c) k_c und d) F_c.`,
    asks: (p) => {
      const A = querschnittFr(p.ap, p.fz), kc = kcTabelle(p.w, p.fz);
      return [num('a) h', 'mm', p.fz, 2), num('b) A', 'mm²', A, 3), num('c) k_c', 'N/mm²', kc, 0), num('d) F_c', 'N', schnittkraftFr(A, kc, C1[p.st], p.stumpf ? C2.stumpf : C2.scharf), 0)];
    },
    fehler: (p) => {
      const A = querschnittFr(p.ap, p.fz), kc = kcTabelle(p.w, p.fz);
      return ohneGleiche(asksVon('fr22', p), [
        { ask: 3, v: A * kc, msg: 'Die Korrekturfaktoren C_1 (Schneidstoff) und C_2 (Verschleiss) fehlen.' },
        { ask: 1, v: p.ae * p.fz, msg: 'Der Spanungsquerschnitt je Schneide ist a_p · f_z, nicht a_e · f_z.' },
      ]);
    },
    tipps: (p) => [`d : a_e = ${fmt(p.d / p.ae, 2)} liegt zwischen 1,2 und 1,6: dann gilt h ≈ f_z.`, 'A = a_p · f_z; k_c in der Spalte h ablesen.', 'F_c = A · k_c · C_1 · C_2'],
    loesung: (p) => {
      const A = querschnittFr(p.ap, p.fz), kc = kcTabelle(p.w, p.fz), c1 = C1[p.st], c2 = p.stumpf ? C2.stumpf : C2.scharf, Fc = schnittkraftFr(A, kc, c1, c2);
      return [eq('F_c = A · k_c · C_1 · C_2'), `a) ${eq(`d/a_e = ${fmt(p.d / p.ae, 2)} → h ≈ f_z = ${mm(p.fz)}`)}`, `b) ${eq(`A = a_p · f_z = ${fmt(p.ap)} mm · ${fmt(p.fz)} mm = ${fmt(A, 3)} mm²`)}`, `c) ${eq(`k_c = ${kc} N/mm²`)} (Tabelle, h = ${fmt(p.fz)} mm)`, `d) ${eq(`F_c = ${fmt(A, 3)} mm² · ${kc} N/mm² · ${fmt(c1)} · ${fmt(c2)} = ${n0(Fc)} N`)}`];
    },
  }),

  task({
    id: 'fr23', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('216')}, Beispiel`,
    title: 'Eingriffswinkel, Schnittleistung, Antriebsleistung',
    gen: erst({ ae: 80, d: 125, z: 10, vc: 80, Fc: 3253, eta: 0.75 }, () => ({ ...paarPhi(), z: pick([6, 8, 10, 12, 14]), vc: rng(60, 250, 10), Fc: rng(800, 5000, 10), eta: pick([0.7, 0.75, 0.8, 0.85]) })),
    draw: (p) => B.stirn({ d: p.d, ae: p.ae, z: p.z, dText: `⌀${p.d}`, aeText: `a_e = ${p.ae}`, phi: 'φ', n: 'n', vf: 'v_f', fc: 'F_c' }),
    text: (p) => `Leisten mit ${l(`a_e = ${p.ae} mm`)} werden mittig mit ${v(`v_c = ${p.vc} m/min`)} gefräst. Fräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}. Schnittkraft je Schneide ${fk(`F_c = ${p.Fc} N`)}, Wirkungsgrad η = ${fmt(p.eta)}. Tabelle Eingriffswinkel: ${PHI_TAB.map(([q, w]) => `${fmt(q)} → ${w}°`).join(', ')}. Berechne a) φ (Tabelle, nächster Wert), b) z_e, c) P_c und d) P_1.`,
    asks: (p) => {
      const phi = phiNah(p.d, p.ae)[1], ze = imEingriff(p.z, phi), Pc = leistungFr(ze, p.Fc, p.vc);
      return [num('a) φ', '°', phi, 0), num('b) z_e', '', ze, 2), num('c) P_c', 'kW', Pc, 2), num('d) P_1', 'kW', antrieb(Pc, p.eta), 2)];
    },
    fehler: (p) => {
      const phi = phiNah(p.d, p.ae)[1], ze = imEingriff(p.z, phi), Pc = leistungFr(ze, p.Fc, p.vc);
      return ohneGleiche(asksVon('fr23', p), [
        { ask: 2, v: leistungFr(p.z, p.Fc, p.vc), msg: 'Nur die Schneiden im Eingriff zählen: z_e statt z.' },
        { ask: 2, v: ze * p.Fc * p.vc / 1000, msg: 'v_c in m/s einsetzen: m/min durch 60.' },
        { ask: 3, v: Pc * p.eta, msg: 'Die Antriebsleistung ist grösser als P_c: durch η teilen.' },
      ]);
    },
    tipps: () => ['d : a_e rechnen und φ in der Tabelle suchen.', 'z_e = z · φ : 360°', 'P_c = z_e · F_c · v_c (v_c in m/s), P_1 = P_c : η.'],
    loesung: (p) => {
      const [q, phi] = phiNah(p.d, p.ae), ze = imEingriff(p.z, phi), Pc = leistungFr(ze, p.Fc, p.vc);
      return [eq('P_c = z_e · F_c · v_c'), `a) ${eq(`d/a_e = ${p.d} : ${p.ae} = ${fmt(p.d / p.ae, 2)}`)} → Tabelle ${fmt(q)}: ${r(`φ = ${phi}°`)}`, `b) ${eq(`z_e = ${p.z} · ${phi}° : 360° = ${fmt(ze, 2)}`)}`, `c) ${eq(`P_c = ${fmt(ze, 2)} · ${p.Fc} N · ${p.vc} m/60 s = ${n0(Pc * 1000)} W = ${fmt(Pc, 2)} kW`)}`, `d) ${eq(`P_1 = ${fmt(Pc, 2)} kW : ${fmt(p.eta)} = ${fmt(antrieb(Pc, p.eta), 2)} kW`)}`];
    },
  }),

  task({
    id: 'fr24', karte: 'kraft', stufe: 3, familie: 'kette', src: `${RB('217')}, Nr. 4`,
    title: 'Grundkörper: von f_z bis zur Antriebsleistung',
    gen: erst({ w: 'S235JR', ap: 6, vc: 90, fz: 0.1, d: 275, z: 10, ae: 220, eta: 0.78, st: 'HM' as Schneidstoff, stumpf: true }, () => ({ ...paarPhi(), w: pick(Object.keys(RB_KC)), ap: pick([2, 3, 4, 5, 6]), vc: rng(60, 200, 10), fz: pick([0.08, 0.1, 0.15, 0.2, 0.25]), z: pick([6, 8, 10, 12]), eta: pick([0.7, 0.75, 0.78, 0.8]), st: pick(SCHNEIDSTOFFE), stumpf: Math.random() < 0.6 })),
    draw: (p) => B.stirn({ d: p.d, ae: p.ae, z: p.z, dText: `⌀${p.d}`, aeText: `a_e = ${p.ae}`, phi: 'φ', n: 'n', vf: 'v_f', fc: 'F_c' }),
    text: (p) => `Die Bahnen eines Grundkörpers aus ${p.w} (${l(`a_e = ${p.ae} mm`)}) werden mittig mit ${l(`a_p = ${p.ap} mm`)} vorgefräst: ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, Fräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, Schneidstoff ${c1Text(p.st)}, ${c2Text(p.stumpf)}, η = ${fmt(p.eta)}. k_c-Tabelle ${p.w}: ${RB_KC_H.map((h, i) => `${fmt(h)} → ${RB_KC[p.w][i]}`).join(', ')} N/mm². φ-Tabelle: ${PHI_TAB.map(([q, w]) => `${fmt(q)} → ${w}°`).join(', ')}. Berechne a) A, b) k_c, c) F_c, d) φ, e) z_e, f) P_c und g) P_1.`,
    asks: (p) => {
      const A = querschnittFr(p.ap, p.fz), kc = kcTabelle(p.w, p.fz), Fc = schnittkraftFr(A, kc, C1[p.st], p.stumpf ? C2.stumpf : C2.scharf);
      const phi = phiNah(p.d, p.ae)[1], ze = imEingriff(p.z, phi), Pc = leistungFr(ze, Fc, p.vc);
      return [num('a) A', 'mm²', A, 3), num('b) k_c', 'N/mm²', kc, 0), num('c) F_c', 'N', Fc, 0), num('d) φ', '°', phi, 0), num('e) z_e', '', ze, 2), num('f) P_c', 'kW', Pc, 2), num('g) P_1', 'kW', antrieb(Pc, p.eta), 2)];
    },
    fehler: (p) => {
      const A = querschnittFr(p.ap, p.fz), kc = kcTabelle(p.w, p.fz), Fc = schnittkraftFr(A, kc, C1[p.st], p.stumpf ? C2.stumpf : C2.scharf);
      const ze = imEingriff(p.z, phiNah(p.d, p.ae)[1]);
      return ohneGleiche(asksVon('fr24', p), [
        { ask: 2, v: A * kc, msg: 'C_1 und C_2 nicht vergessen.' },
        { ask: 5, v: leistungFr(p.z, Fc, p.vc), msg: 'Nur z_e Schneiden sind im Eingriff, nicht alle z.' },
        { ask: 5, v: (ze * Fc * p.vc) / 1000, msg: 'v_c durch 60 teilen (m/s).' },
      ]);
    },
    tipps: () => ['h ≈ f_z (d/a_e zwischen 1,2 und 1,6), dann k_c ablesen.', 'A = a_p · f_z; F_c = A · k_c · C_1 · C_2.', 'φ aus d/a_e, z_e = z · φ : 360°, P_c = z_e · F_c · v_c, P_1 = P_c : η.'],
    loesung: (p) => {
      const A = querschnittFr(p.ap, p.fz), kc = kcTabelle(p.w, p.fz), c1 = C1[p.st], c2 = p.stumpf ? C2.stumpf : C2.scharf, Fc = schnittkraftFr(A, kc, c1, c2);
      const [q, phi] = phiNah(p.d, p.ae), ze = imEingriff(p.z, phi), Pc = leistungFr(ze, Fc, p.vc);
      return [eq('P_c = z_e · F_c · v_c'), `a) ${eq(`A = ${fmt(p.ap)} mm · ${fmt(p.fz)} mm = ${fmt(A, 3)} mm²`)}`, `b) h ≈ f_z = ${fmt(p.fz)} mm → ${eq(`k_c = ${kc} N/mm²`)}`, `c) ${eq(`F_c = ${fmt(A, 3)} · ${kc} · ${fmt(c1)} · ${fmt(c2)} = ${n0(Fc)} N`)}`, `d) ${eq(`d/a_e = ${fmt(p.d / p.ae, 2)}`)} → ${fmt(q)} → ${eq(`φ = ${phi}°`)}`, `e) ${eq(`z_e = ${p.z} · ${phi}° : 360° = ${fmt(ze, 2)}`)}`, `f) ${eq(`P_c = ${fmt(ze, 2)} · ${n0(Fc)} N · ${p.vc} m/60 s = ${fmt(Pc, 2)} kW`)}`, `g) ${eq(`P_1 = ${fmt(Pc, 2)} kW : ${fmt(p.eta)} = ${fmt(antrieb(Pc, p.eta), 2)} kW`)}`];
    },
  }),

  task({
    id: 'fr25', karte: 'kraft', stufe: 3, familie: 'kette', src: `${TB('341')}, Beispiel`,
    title: 'k_c mit Basiswert und Leistung (Tabellenbuch)',
    gen: erst({ w: '16MnCr5', d: 180, z: 8, ae: 120, ap: 6, fz: 0.12, vc: 165, eta: 0.8, stumpf: true, st: 'HM' as Schneidstoff }, () => ({ ...paarPhi(), w: pick(Object.keys(KC)), z: pick([6, 8, 10, 12]), ap: pick([2, 3, 4, 5, 6]), fz: pick([0.08, 0.1, 0.12, 0.14, 0.16, 0.2]), vc: rng(100, 250, 5), eta: pick([0.75, 0.8, 0.85]), stumpf: Math.random() < 0.5, st: pick(['HM', 'HM', 'Keramik'] as Schneidstoff[]) })),
    draw: (p) => B.stirn({ d: p.d, ae: p.ae, z: p.z, dText: `⌀${p.d}`, aeText: `a_e = ${p.ae}`, phi: 'φ', n: 'n', vf: 'v_f', fc: 'F_c' }),
    text: (p) => `Werkstoff ${p.w} (${eq(`k<sub>c1.1</sub> = ${KC[p.w].kc11} N/mm²`)}, ${eq(`m_c = ${fmt(KC[p.w].mc)}`)}), 90°-Planfräser mit ${c1Text(p.st)}, ${c2Text(p.stumpf)}. ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, ${l(`a_e = ${p.ae} mm`)} (mittig), ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, ${v(`v_c = ${p.vc} m/min`)}, η = ${fmt(p.eta)}. Berechne a) k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>, b) F_c, c) z_e (φ aus der Tabelle: ${PHI_TAB.map(([q, w]) => `${fmt(q)} → ${w}°`).join(', ')}), d) P_c und e) P_1.`,
    asks: (p) => {
      const kc = kcAus(KC[p.w].kc11, KC[p.w].mc, p.fz), Fc = schnittkraftFr(querschnittFr(p.ap, p.fz), kc, C1[p.st], p.stumpf ? C2.stumpf : C2.scharf);
      const ze = imEingriff(p.z, phiNah(p.d, p.ae)[1]), Pc = leistungFr(ze, Fc, p.vc);
      return [num('a) k_c', 'N/mm²', kc, 0), num('b) F_c', 'N', Fc, 0), num('c) z_e', '', ze, 2), num('d) P_c', 'kW', Pc, 2), num('e) P_1', 'kW', antrieb(Pc, p.eta), 2)];
    },
    fehler: (p) => ohneGleiche(asksVon('fr25', p), [
      { ask: 0, v: KC[p.w].kc11 * p.fz ** KC[p.w].mc, msg: 'Durch h^m_c teilen, nicht multiplizieren: Dünne Späne brauchen mehr k_c.' },
      { ask: 0, v: KC[p.w].kc11, msg: 'k<sub>c1.1</sub> gilt nur für h = 1 mm. Mit h = f_z umrechnen.' },
    ]),
    tipps: () => ['h ≈ f_z einsetzen: k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup> (Taschenrechner: Potenz-Taste).', 'A = a_p · f_z; F_c = k_c · A · C_1 · C_2.', 'z_e = z · φ : 360°; P_c = z_e · F_c · v_c; P_1 = P_c : η.'],
    loesung: (p) => {
      const kc = kcAus(KC[p.w].kc11, KC[p.w].mc, p.fz), A = querschnittFr(p.ap, p.fz), c1 = C1[p.st], c2 = p.stumpf ? C2.stumpf : C2.scharf, Fc = schnittkraftFr(A, kc, c1, c2);
      const [q, phi] = phiNah(p.d, p.ae), ze = imEingriff(p.z, phi), Pc = leistungFr(ze, Fc, p.vc);
      return [eq('k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>'), `a) ${eq(`k_c = ${KC[p.w].kc11} : ${fmt(p.fz)}<sup>${fmt(KC[p.w].mc)}</sup> = ${fmt(kc, 1)} N/mm²`)}`, `b) ${eq(`F_c = ${fmt(kc, 1)} N/mm² · ${fmt(A, 3)} mm² · ${fmt(c1)} · ${fmt(c2)} = ${fmt(Fc, 1)} N`)}`, `c) ${eq(`d/a_e = ${fmt(p.d / p.ae, 2)}`)} → ${fmt(q)} → φ = ${phi}°; ${eq(`z_e = ${p.z} · ${phi}° : 360° = ${fmt(ze, 2)}`)}`, `d) ${eq(`P_c = ${fmt(ze, 2)} · ${fmt(Fc, 1)} N · ${p.vc} m/60 s = ${fmt(Pc, 2)} kW`)}`, `e) ${eq(`P_1 = ${fmt(Pc, 2)} kW : ${fmt(p.eta)} = ${fmt(antrieb(Pc, p.eta), 2)} kW`)}`];
    },
  }),

  task({
    id: 'fr26', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${RB('217')}, Nr. 5`,
    title: 'Passleiste: k_c aus dem Versuch',
    gen: erst({ kc: 1890, d: 100, z: 8, vc: 150, ap: 4, fz: 0.1, ae: 70, eta: 0.75 }, () => { const d = pick([63, 80, 100, 125, 160]); return { kc: rng(1500, 3500, 10), d, z: pick([5, 6, 8, 10]), vc: rng(80, 250, 10), ap: pick([2, 3, 4, 5]), fz: pick([0.08, 0.1, 0.12, 0.15]), ae: rng(Math.ceil(d * 0.6), Math.floor(d * 0.83), 1), eta: pick([0.7, 0.75, 0.8]) }; }),
    draw: (p) => B.stirn({ d: p.d, ae: p.ae, z: p.z, dText: `⌀${p.d}`, aeText: `a_e = ${p.ae}`, phi: 'φ', n: 'n', vf: 'v_f' }),
    text: (p) => `Für Passleisten aus 11SMnPb30 wurde im Versuch ${eq(`k_c = ${p.kc} N/mm²`)} gemessen. Fräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, mittig, Leistenbreite ${l(`a_e = ${p.ae} mm`)}. ${v(`v_c = ${p.vc} m/min`)}, ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, Hartmetall (C_1 = 1,0), mit Abstumpfung, η = ${fmt(p.eta)}. Berechne a) A, b) F_c, c) z_e mit ${eq('sin(φ : 2) = a_e : d')}, d) P_c und e) P_1.`,
    asks: (p) => {
      const A = querschnittFr(p.ap, p.fz), Fc = schnittkraftFr(A, p.kc, 1, C2.stumpf), ze = imEingriff(p.z, eingriffswinkel(p.d, p.ae)), Pc = leistungFr(ze, Fc, p.vc);
      // Tabelle und Formel weichen bis etwa 2 % ab: Toleranz 3 % für z_e, P_c, P_1
      return [num('a) A', 'mm²', A, 3), num('b) F_c', 'N', Fc, 1), num('c) z_e', '', ze, 2, 0.03), num('d) P_c', 'kW', Pc, 2, 0.03), num('e) P_1', 'kW', antrieb(Pc, p.eta), 2, 0.03)];
    },
    fehler: (p) => ohneGleiche(asksVon('fr26', p), [{ ask: 1, v: querschnittFr(p.ap, p.fz) * p.kc, msg: 'Mit Abstumpfung: mal C_2 = 1,3.' }]),
    tipps: () => ['A = a_p · f_z; F_c = A · k_c · C_1 · C_2.', 'φ = 2 · arcsin(a_e : d). Oder Tabelle (zwischen zwei Werten).', 'z_e = z · φ : 360°; P_c = z_e · F_c · v_c; P_1 = P_c : η.'],
    loesung: (p) => {
      const A = querschnittFr(p.ap, p.fz), Fc = schnittkraftFr(A, p.kc, 1, C2.stumpf), phi = eingriffswinkel(p.d, p.ae), ze = imEingriff(p.z, phi), Pc = leistungFr(ze, Fc, p.vc);
      return [eq('P_c = z_e · F_c · v_c'), `a) ${eq(`A = ${fmt(p.ap)} mm · ${fmt(p.fz)} mm = ${fmt(A, 3)} mm²`)}`, `b) ${eq(`F_c = ${fmt(A, 3)} · ${p.kc} · 1,0 · 1,3 = ${fmt(Fc, 1)} N`)}`, `c) ${eq(`sin(φ : 2) = ${p.ae} : ${p.d} = ${fmt(p.ae / p.d, 3)} → φ = ${fmt(phi, 1)}°`)}; ${eq(`z_e = ${p.z} · ${fmt(phi, 1)}° : 360° = ${fmt(ze, 2)}`)}`, `d) ${eq(`P_c = ${fmt(ze, 2)} · ${fmt(Fc, 1)} N · ${p.vc} m/60 s = ${fmt(Pc, 2)} kW`)}`, `e) ${eq(`P_1 = ${fmt(Pc, 2)} kW : ${fmt(p.eta)} = ${fmt(antrieb(Pc, p.eta), 2)} kW`)}`];
    },
  }),

  task({
    id: 'fr27', karte: 'kraft', stufe: 3, familie: 'umgekehrt', src: `${RB('215–216')}`,
    title: 'Umgekehrt: Wie tief darf man fräsen?',
    gen: () => {
      const { d, ae } = paarPhi(), phi = phiNah(d, ae)[1], w = pick(Object.keys(RB_KC)), fz = pick([0.1, 0.15, 0.2]);
      return { d, ae, phi, w, fz, z: pick([6, 8, 10]), vc: rng(80, 200, 10), P1: pick([5.5, 7.5, 11, 15, 18.5]), eta: pick([0.75, 0.8]) };
    },
    draw: (p) => B.span({ ap: 'a_p = ?', fz: `f_z = ${fmt(p.fz)}`, fc: 'F_c', n: 'n', vf: 'v_f' }),
    text: (p) => `Eine Fräsmaschine hat einen Motor mit ${eq(`P_1 = ${fmt(p.P1)} kW`)}, η = ${fmt(p.eta)}. Werkstück ${p.w}, ${l(`a_e = ${p.ae} mm`)} mittig, Fräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)} (Hartmetall), mit Abstumpfung. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, ${eq(`k_c = ${kcTabelle(p.w, p.fz)} N/mm²`)}, ${eq(`φ = ${p.phi}°`)}. Berechne a) die grösste Schnittleistung P_c, b) die grösste Schnittkraft je Schneide F_c und c) die grösste Schnitttiefe a_p.`,
    asks: (p) => {
      const Pc = p.P1 * p.eta, ze = imEingriff(p.z, p.phi), Fc = (Pc * 1000 * 60) / (ze * p.vc), ap = Fc / (kcTabelle(p.w, p.fz) * C2.stumpf * p.fz);
      return [num('a) P_c', 'kW', Pc, 2), num('b) F_c', 'N', Fc, 0), num('c) a_p', 'mm', ap, 2)];
    },
    fehler: (p) => {
      const Pc = p.P1 * p.eta, ze = imEingriff(p.z, p.phi), Fc = (Pc * 1000 * 60) / (ze * p.vc);
      return ohneGleiche(asksVon('fr27', p), [
        { ask: 0, v: p.P1 / p.eta, msg: 'P_c ist kleiner als P_1: P_c = P_1 · η.' },
        { ask: 1, v: (Pc * 1000 * 60) / (p.z * p.vc), msg: 'Teile durch z_e (Schneiden im Eingriff), nicht durch z.' },
        { ask: 2, v: Fc / (kcTabelle(p.w, p.fz) * p.fz), msg: 'C_2 = 1,3 (Abstumpfung) mitrechnen.' },
      ]);
    },
    tipps: () => ['P_c = P_1 · η', 'z_e = z · φ : 360°; F_c = P_c : (z_e · v_c), v_c in m/s.', 'F_c = a_p · f_z · k_c · C_1 · C_2 nach a_p umstellen.'],
    loesung: (p) => {
      const Pc = p.P1 * p.eta, ze = imEingriff(p.z, p.phi), Fc = (Pc * 1000 * 60) / (ze * p.vc), kc = kcTabelle(p.w, p.fz), ap = Fc / (kc * C2.stumpf * p.fz);
      return [eq('a_p = F_c : (f_z · k_c · C_1 · C_2)'), `a) ${eq(`P_c = ${fmt(p.P1)} kW · ${fmt(p.eta)} = ${fmt(Pc, 2)} kW`)}`, `b) ${eq(`z_e = ${p.z} · ${p.phi}° : 360° = ${fmt(ze, 2)}`)}; ${eq(`F_c = ${n0(Pc * 1000)} W : (${fmt(ze, 2)} · ${fmt(p.vc / 60, 3)} m/s) = ${n0(Fc)} N`)}`, `c) ${eq(`a_p = ${n0(Fc)} N : (${fmt(p.fz)} mm · ${kc} N/mm² · 1,0 · 1,3) = ${mm(ap, 2)}`)}`, 'Mit kleinerem a_p bleibt Reserve für Stösse und Verschleiss.'];
    },
  }),

  task({
    id: 'fr28', karte: 'kraft', stufe: 2, familie: 'rechnen', src: `${FK('181')}, ${TB('341')}`,
    title: 'Eingriffswinkel berechnen',
    gen: erst({ d: 80, ae: 60, z: 6 }, () => { const d = pick([50, 63, 80, 100, 125, 160, 200]); return { d, ae: rng(Math.ceil(d * 0.4), Math.floor(d * 0.9), 1), z: pick([4, 5, 6, 8, 10, 12]) }; }),
    draw: (p) => B.stirn({ d: p.d, ae: p.ae, z: p.z, dText: `⌀${p.d}`, aeText: `a_e = ${p.ae}`, phi: 'φ', n: 'n', vf: 'v_f' }),
    text: (p) => `Symmetrisches Stirnfräsen (mittig): ${l(`d = ${p.d} mm`)}, ${l(`a_e = ${p.ae} mm`)}, ${l(`z = ${p.z}`)}. Berechne a) den Eingriffswinkel φ mit ${eq('sin(φ : 2) = a_e : d')} und b) die Anzahl Schneiden im Eingriff z_e.`,
    asks: (p) => { const phi = eingriffswinkel(p.d, p.ae); return [num('a) φ', '°', phi, 1), num('b) z_e', '', imEingriff(p.z, phi), 2)]; },
    fehler: (p) => ohneGleiche(asksVon('fr28', p), [
      { ask: 0, v: eingriffswinkel(p.d, p.ae) / 2, msg: 'Das ist erst φ : 2. Noch mal 2 rechnen.' },
      { ask: 0, v: (Math.atan(p.ae / p.d) * 360) / Math.PI, msg: 'Es braucht sin⁻¹ (arcsin), nicht tan⁻¹.' },
    ]),
    tipps: () => ['Fachkunde: sin(φ : 2) = a_e : d. Der Taschenrechner muss auf DEG stehen.', 'φ : 2 = sin⁻¹(a_e : d), dann mal 2.', 'z_e = z · φ : 360°'],
    loesung: (p) => {
      const phi = eingriffswinkel(p.d, p.ae);
      return [eq('sin(φ : 2) = a_e : d'), `a) ${eq(`sin(φ : 2) = ${p.ae} : ${p.d} = ${fmt(p.ae / p.d, 3)}`)} → ${eq(`φ : 2 = ${fmt(phi / 2, 1)}°`)} → ${r(`φ = ${fmt(phi, 1)}°`)}`, `b) ${eq(`z_e = ${p.z} · ${fmt(phi, 1)}° : 360° = ${fmt(imEingriff(p.z, phi), 2)}`)}`, 'Je mehr Schneiden im Eingriff, desto ruhiger läuft der Fräser.'];
    },
  }),

  task({
    id: 'fr29', karte: 'kraft', stufe: 3, familie: 'fehler', src: `${RB('216')}`,
    title: 'Fehler finden: Schnittleistung',
    gen: () => ({ q: pick([0, 1, 2]), Fc: rng(1500, 4000, 50), ze: pick([1.5, 2, 2.5, 3]), z: pick([8, 10, 12]), vc: rng(80, 200, 10), eta: pick([0.75, 0.8]), o: mische(4) }),
    draw: () => B.stirn({ d: 125, ae: 90, z: 10, phi: 'φ', fc: 'F_c', n: 'n', vf: 'v_f' }),
    text: (p) => {
      const Pc = (p.ze * p.Fc * p.vc) / 60;
      return [
        `${fk(`F_c = ${p.Fc} N`)}, z_e = ${fmt(p.ze)}, ${v(`v_c = ${p.vc} m/min`)}. Jonas rechnet ${eq(`P_c = ${fmt(p.ze)} · ${p.Fc} · ${p.vc} = ${n0(p.ze * p.Fc * p.vc)} W`)}. Was ist falsch?`,
        `${fk(`F_c = ${p.Fc} N`)}, z = ${p.z}, z_e = ${fmt(p.ze)}, ${v(`v_c = ${p.vc} m/min`)}. Jonas rechnet ${eq(`P_c = ${p.z} · ${p.Fc} N · ${fmt(p.vc / 60, 3)} m/s = ${n0((p.z * p.Fc * p.vc) / 60)} W`)}. Was ist falsch?`,
        `P_c = ${n0(Pc)} W, η = ${fmt(p.eta)}. Jonas rechnet ${eq(`P_1 = ${n0(Pc)} W · ${fmt(p.eta)} = ${n0(Pc * p.eta)} W`)}. Was ist falsch?`,
      ][p.q];
    },
    asks: (p) => [[
      wahl('Fehler', p.o, 'v_c muss in m/s eingesetzt werden', [['F_c muss in kN eingesetzt werden', 'Dann käme kW heraus, aber der Faktor 60 fehlt trotzdem.'], ['z_e muss durch z ersetzt werden', 'z_e ist richtig: nur Schneiden im Eingriff zählen.'], ['P_c braucht noch den Faktor η', 'η braucht man erst für P_1.']]),
      wahl('Fehler', p.o, 'Es zählen nur die z_e Schneiden', [['Es zählt nur eine einzige Schneide', 'Mehrere Schneiden sind gleichzeitig im Eingriff: z_e.'], ['v_c muss in m/min bleiben', 'Für Watt braucht es m/s. Das hat Jonas richtig gemacht.'], ['F_c muss durch z geteilt werden', 'F_c gilt schon je Schneide.']]),
      wahl('Fehler', p.o, 'P_1 = P_c : η, nicht mal η', [['P_1 = P_c · η ist richtig', 'Die Antriebsleistung muss grösser sein als die Schnittleistung.'], ['P_1 = P_c − η', 'η ist ein Faktor, keine Leistung.'], ['P_1 = η : P_c', 'Dann wäre die Einheit 1/W.']]),
    ][p.q]],
    tipps: () => ['P = F · v: F in N, v in m/s → W.', 'Nur die Schneiden im Eingriff (z_e) arbeiten.', 'Der Motor muss mehr liefern, als an der Schneide ankommt.'],
    loesung: (p) => {
      const Pc = (p.ze * p.Fc * p.vc) / 60;
      return [[`${eq(`P_c = ${fmt(p.ze)} · ${p.Fc} N · ${p.vc} m/60 s = ${n0(Pc)} W`)}`, `${eq(`P_c = ${fmt(p.ze)} · ${p.Fc} N · ${fmt(p.vc / 60, 3)} m/s = ${n0(Pc)} W`)}`, `${eq(`P_1 = ${n0(Pc)} W : ${fmt(p.eta)} = ${n0(Pc / p.eta)} W`)}`][p.q]];
    },
  }),

  task({
    id: 'fr30', karte: 'kraft', stufe: 2, familie: 'waswaere', src: `${RB('215–216')}`,
    title: 'Was wäre, wenn …? Schnittkraft und Leistung',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: (p) => (p.q === 1 ? B.stirn({ d: 125, ae: 100, z: 10, phi: 'φ', n: 'n', vf: 'v_f' }) : B.span({ ap: 'a_p', fz: 'f_z', fc: 'F_c', n: 'n', vf: 'v_f' })),
    text: (p) => [
      'Der Vorschub je Schneide f_z wird verdoppelt (h ≈ f_z). Was passiert mit der Schnittkraft F_c je Schneide?',
      'Bei gleichem Fräser wird die Fräsbreite a_e grösser. Was passiert mit der Schnittleistung P_c?',
      'Die Schnitttiefe a_p wird verdoppelt. Was passiert mit der Schnittkraft F_c je Schneide?',
    ][p.q],
    asks: (p) => p.q === 1
      ? [wahl('Folge', p.o, 'P_c steigt, mehr Schneiden im Eingriff', [['P_c bleibt, F_c je Schneide gleich', 'F_c bleibt zwar, aber mit grösserem φ arbeiten mehr Schneiden gleichzeitig.'], ['P_c sinkt, weil φ kleiner wird', 'Grössere Breite gibt einen grösseren Eingriffswinkel φ.'], ['P_c steigt, weil k_c grösser wird', 'k_c hängt von h ≈ f_z ab, nicht von a_e.']])]
      : [wahl('Folge', p.o, p.q === 0 ? 'Weniger als doppelt so gross' : 'Genau doppelt so gross', [
        p.q === 0 ? ['Genau doppelt so gross', 'A wird doppelt, aber k_c sinkt bei dickerem Span. Darum weniger als doppelt.'] : ['Weniger als doppelt so gross', 'a_p ändert die Spanungsdicke h nicht. k_c bleibt, A doppelt: F_c doppelt.'],
        ['Mehr als doppelt so gross', 'Das wäre nur so, wenn k_c steigen würde. Es sinkt oder bleibt.'],
        ['Bleibt genau gleich gross', 'A = a_p · f_z wird grösser, also auch F_c.'],
      ])],
    tipps: () => ['F_c = A · k_c · C_1 · C_2 mit A = a_p · f_z.', 'k_c hängt von der Spanungsdicke h ab: dicker Span → kleineres k_c.', 'P_c = z_e · F_c · v_c, z_e = z · φ : 360°.'],
    loesung: () => ['f_z doppelt: A doppelt, k_c kleiner (dickerer Span) → F_c weniger als doppelt.', 'a_p doppelt: A doppelt, h gleich, k_c gleich → F_c doppelt.', 'a_e grösser: φ grösser → z_e grösser → P_c grösser.'],
  }),

  // ================= Karte zeit =================
  task({
    id: 'fr31', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('219')}, Beispiel`,
    title: 'Hauptnutzungszeit: Stirnfräsen mittig',
    gen: erst({ d: 315, z: 18, vc: 110, fz: 0.08, l: 360, ae: 220, lalu: 1.6 }, () => { const { d, ae } = paarPhi(); return { d, ae, z: pick([6, 8, 10, 12, 14, 18]), vc: rng(80, 250, 10), fz: pick([0.05, 0.08, 0.1, 0.12, 0.15]), l: rng(150, 900, 10), lalu: pick([1.5, 2, 2.5, 3]) }; }),
    draw: (p) => B.weg('mittig', { d: p.d, ae: p.ae, l: `l = ${p.l}`, la: 'l_a', lu: 'l_u', ls: 'l_s', L: 'L', aeText: `a_e = ${p.ae}`, dText: `⌀${p.d}` }),
    text: (p) => `Eine Fläche (${l(`l = ${p.l} mm`)}, ${l(`a_e = ${p.ae} mm`)}) wird in einem Schnitt mittig stirngefräst. Fräskopf ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, ${l(`l_a + l_u = ${fmt(p.lalu)} mm`)}. Berechne a) n, b) v_f, c) l_s, d) L und e) t_h.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), L = vorschubweg('mittig', p.l, p.d, p.ae, p.lalu, 0);
      return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vf, 1), num('c) l_s', 'mm', anschnitt.mittig(p.d, p.ae), 1), num('d) L', 'mm', L, 1), num('e) t_h', 'min', hauptzeitFr(L, 1, vf), 3)];
    },
    fehler: (p) => {
      const ls = anschnitt.mittig(p.d, p.ae), vf = vorschubGeschw(drehzahl(p.vc, p.d), p.fz, p.z);
      return ohneGleiche(asksVon('fr31', p), [
        { ask: 2, v: Math.sqrt(p.d ** 2 - p.ae ** 2), msg: 'Noch mal 0,5: l_s = 0,5 · √(d² − a_e²).' },
        { ask: 3, v: p.l + 0.5 * p.d + p.lalu + ls, msg: 'Beim mittigen Fräsen wird l_s abgezogen, nicht dazugezählt.' },
        { ask: 3, v: p.l + p.lalu, msg: 'Der Fräser muss auch über den halben Durchmesser fahren: + 0,5 · d − l_s.' },
        { ask: 4, v: (p.l + p.lalu) / vf, msg: 'Mit dem ganzen Vorschubweg L rechnen, nicht nur mit l.' },
      ]);
    },
    tipps: () => ['n = v_c : (π · d), v_f = n · f_z · z.', 'Mittig: L = l + 0,5 · d + l_a + l_u − l_s mit l_s = 0,5 · √(d² − a_e²).', 't_h = L · i : v_f'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), ls = anschnitt.mittig(p.d, p.ae), L = vorschubweg('mittig', p.l, p.d, p.ae, p.lalu, 0);
      return [eq('t_h = L · i : v_f'), `a) ${eq(`n = ${p.vc} m/min : (π · ${dm(p.d)} m) = ${fmt(n, 1)} 1/min`)}`, `b) ${eq(`v_f = ${fmt(n, 1)} · ${fmt(p.fz)} mm · ${p.z} = ${fmt(vf, 1)} mm/min`)}`, `c) ${eq(`l_s = 0,5 · √(${p.d}² − ${p.ae}²) mm = ${mm(ls, 1)}`)}`, `d) ${eq(`L = ${p.l} + 0,5 · ${p.d} − ${fmt(ls, 1)} + ${fmt(p.lalu)} = ${mm(L, 1)}`)}`, `e) ${eq(`t_h = ${fmt(L, 1)} mm · 1 : ${fmt(vf, 1)} mm/min = ${fmt(hauptzeitFr(L, 1, vf), 2)} min`)}`];
    },
  }),

  task({
    id: 'fr32', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${TB('342')}, Beispiel`,
    title: 'Hauptnutzungszeit: Stirnfräsen aussermittig, a_e < 0,5 · d',
    gen: erst({ d: 80, z: 10, fz: 0.08, vc: 30, l: 260, ae: 30, la: 1.5, lu: 1.5 }, () => { const d = pick([40, 50, 63, 80, 100]); return { d, z: pick([4, 6, 8, 10]), fz: pick([0.05, 0.08, 0.1]), vc: rng(25, 200, 5), l: rng(100, 500, 10), ae: rng(Math.ceil(d * 0.15), Math.floor(d * 0.45), 1), la: pick([1, 1.5, 2]), lu: pick([1, 1.5, 2]) }; }),
    draw: (p) => B.weg('aussenKlein', { d: p.d, ae: p.ae, l: `l = ${p.l}`, la: 'l_a', lu: 'l_u', ls: 'l_s', L: 'L', aeText: `a_e = ${p.ae}`, dText: `⌀${p.d}` }),
    text: (p) => `Ein Absatz (${l(`l = ${p.l} mm`)}, Breite ${l(`a_e = ${p.ae} mm`)}) wird stirngefräst. Der Fräser steht aussermittig. ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, ${v(`v_c = ${p.vc} m/min`)}, ${l(`l_a = ${fmt(p.la)} mm`)}, ${l(`l_u = ${fmt(p.lu)} mm`)}, i = 1. Berechne a) n, b) v_f, c) l_s, d) L und e) t_h.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), L = vorschubweg('aussenKlein', p.l, p.d, p.ae, p.la, p.lu);
      return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vf, 1), num('c) l_s', 'mm', anschnitt.rand(p.d, p.ae), 1), num('d) L', 'mm', L, 1), num('e) t_h', 'min', hauptzeitFr(L, 1, vf), 3)];
    },
    fehler: (p) => ohneGleiche(asksVon('fr32', p), [
      { ask: 2, v: anschnitt.mittig(p.d, p.ae), msg: `a_e : d = ${fmt(p.ae / p.d, 3)} ist kleiner als 0,5: l_s = √(a_e · d − a_e²).` },
      { ask: 3, v: p.l + 0.5 * p.d + p.la + p.lu, msg: 'Diese Formel gilt für a_e > 0,5 · d. Hier ist a_e < 0,5 · d: L = l + l_a + l_u + l_s.' },
    ]),
    tipps: (p) => [`a_e : d = ${p.ae} : ${p.d} → grösser oder kleiner als 0,5?`, 'a_e < 0,5 · d: L = l + l_a + l_u + l_s, l_s = √(a_e · d − a_e²).', 't_h = L · i : v_f'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), ls = anschnitt.rand(p.d, p.ae), L = vorschubweg('aussenKlein', p.l, p.d, p.ae, p.la, p.lu);
      return [eq('t_h = L · i : v_f'), `a) ${eq(`n = ${p.vc} : (π · ${dm(p.d)}) = ${fmt(n, 1)} 1/min`)}`, `b) ${eq(`v_f = ${fmt(n, 1)} · ${fmt(p.fz)} mm · ${p.z} = ${fmt(vf, 1)} mm/min`)}`, `c) ${eq(`a_e : d = ${fmt(p.ae / p.d, 3)} < 0,5`)}; ${eq(`l_s = √(${p.ae} · ${p.d} − ${p.ae}²) mm = ${mm(ls, 1)}`)}`, `d) ${eq(`L = ${p.l} + ${fmt(p.la)} + ${fmt(p.lu)} + ${fmt(ls, 1)} = ${mm(L, 1)}`)}`, `e) ${eq(`t_h = ${fmt(L, 1)} mm : ${fmt(vf, 1)} mm/min = ${fmt(hauptzeitFr(L, 1, vf), 2)} min`)}`];
    },
  }),

  task({
    id: 'fr33', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('219')}, Nr. 1`,
    title: 'Führungsleisten: aussermittig, a_e > 0,5 · d',
    gen: erst({ d: 80, z: 8, vc: 25, fz: 0.08, l: 260, ae: 50, la: 1.2, lu: 1.2, stk: 15 }, () => { const d = pick([40, 50, 63, 80, 100]); return { d, z: pick([4, 6, 8]), vc: rng(20, 120, 5), fz: pick([0.05, 0.08, 0.1]), l: rng(120, 600, 10), ae: rng(Math.ceil(d * 0.55), Math.floor(d * 0.8), 1), la: pick([1, 1.2, 1.5, 2]), lu: pick([1, 1.2, 1.5, 2]), stk: pick([5, 10, 12, 15, 20, 25]) }; }),
    draw: (p) => B.weg('aussenGross', { d: p.d, ae: p.ae, l: `l = ${p.l}`, la: 'l_a', lu: 'l_u', L: 'L', aeText: `a_e = ${p.ae}`, dText: `⌀${p.d}` }),
    text: (p) => `Ein Absatz an Führungsleisten (${l(`l = ${p.l} mm`)}) wird in einem Schnitt gefräst. Fräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, Fräsbreite ${l(`a_e = ${p.ae} mm`)}, aussermittig. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, ${l(p.la === p.lu ? `l_a = l_u = ${fmt(p.la)} mm` : `l_a = ${fmt(p.la)} mm, l_u = ${fmt(p.lu)} mm`)}. Berechne a) n, b) v_f, c) L und d) t_h für ${p.stk} Leisten.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), L = vorschubweg('aussenGross', p.l, p.d, p.ae, p.la, p.lu);
      return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vf, 1), num('c) L', 'mm', L, 1), num('d) t_h gesamt', 'min', hauptzeitFr(L, 1, vf) * p.stk, 2)];
    },
    fehler: (p) => {
      const vf = vorschubGeschw(drehzahl(p.vc, p.d), p.fz, p.z), L = vorschubweg('aussenGross', p.l, p.d, p.ae, p.la, p.lu);
      return ohneGleiche(asksVon('fr33', p), [
        { ask: 2, v: p.l + p.la + p.lu + anschnitt.rand(p.d, p.ae), msg: `a_e = ${p.ae} mm ist grösser als 0,5 · d = ${fmt(p.d / 2)} mm: L = l + 0,5 · d + l_a + l_u.` },
        { ask: 3, v: hauptzeitFr(L, 1, vf), msg: `Das ist die Zeit für eine Leiste. Gefragt sind ${p.stk} Leisten.` },
      ]);
    },
    tipps: (p) => [`0,5 · d = ${fmt(p.d / 2)} mm. Ist a_e grösser?`, 'a_e > 0,5 · d: L = l + 0,5 · d + l_a + l_u.', 't_h = L : v_f, dann mal Stückzahl.'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), L = vorschubweg('aussenGross', p.l, p.d, p.ae, p.la, p.lu), t = hauptzeitFr(L, 1, vf);
      return [eq('t_h = L · i : v_f'), `a) ${eq(`n = ${p.vc} : (π · ${dm(p.d)}) = ${fmt(n, 1)} 1/min`)}`, `b) ${eq(`v_f = ${fmt(n, 1)} · ${fmt(p.fz)} · ${p.z} = ${fmt(vf, 1)} mm/min`)}`, `c) ${eq(`a_e = ${p.ae} mm > 0,5 · d = ${fmt(p.d / 2)} mm`)}; ${eq(`L = ${p.l} + ${fmt(p.d / 2)} + ${fmt(p.la)} + ${fmt(p.lu)} = ${mm(L, 1)}`)}`, `d) ${eq(`t_h = ${fmt(L, 1)} : ${fmt(vf, 1)} = ${fmt(t, 3)} min`)}; ${eq(`${fmt(t, 3)} min · ${p.stk} = ${fmt(t * p.stk, 1)} min`)}`];
    },
  }),

  task({
    id: 'fr34', karte: 'zeit', stufe: 3, familie: 'kette', src: `${RB('219')}, Nr. 2`,
    title: 'Maschinentisch: vor- und fertigfräsen',
    gen: erst({ d: 315, z: 20, l: 1050, ae: 215, lalu: 2.5, vc1: 80, fz1: 0.15, vc2: 130, fz2: 0.08 }, () => { const { d, ae } = paarPhi(); return { d, ae, z: pick([10, 12, 16, 20]), l: rng(400, 1500, 50), lalu: pick([2, 2.5, 3]), vc1: rng(60, 120, 10), fz1: pick([0.12, 0.15, 0.2]), vc2: rng(120, 220, 10), fz2: pick([0.05, 0.06, 0.08]) }; }),
    draw: (p) => B.weg('mittig', { d: p.d, ae: p.ae, l: `l = ${p.l}`, la: 'l_a', lu: 'l_u', ls: 'l_s', L: 'L', aeText: `a_e = ${p.ae}`, dText: `⌀${p.d}` }),
    text: (p) => `Die Aufspannfläche eines Maschinentisches aus EN-GJL-200 (${l(`l = ${p.l} mm`)}, ${l(`a_e = ${p.ae} mm`)}) wird mittig je in einem Schnitt vor- und fertiggefräst. Planfräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, ${l(`l_a + l_u = ${fmt(p.lalu)} mm`)}. Vorfräsen: ${v(`v_c = ${p.vc1} m/min`)}, ${l(`f_z = ${fmt(p.fz1)} mm`)}. Fertigfräsen: ${v(`v_c = ${p.vc2} m/min`)}, ${l(`f_z = ${fmt(p.fz2)} mm`)}. Berechne a) L, b) t_h Vorfräsen, c) t_h Fertigfräsen und d) t_h gesamt.`,
    asks: (p) => {
      const L = vorschubweg('mittig', p.l, p.d, p.ae, p.lalu, 0);
      const t1 = hauptzeitFr(L, 1, vorschubGeschw(drehzahl(p.vc1, p.d), p.fz1, p.z)), t2 = hauptzeitFr(L, 1, vorschubGeschw(drehzahl(p.vc2, p.d), p.fz2, p.z));
      return [num('a) L', 'mm', L, 1), num('b) t_h vor', 'min', t1, 3), num('c) t_h fertig', 'min', t2, 3), num('d) t_h gesamt', 'min', t1 + t2, 3)];
    },
    fehler: (p) => ohneGleiche(asksVon('fr34', p), [
      { ask: 0, v: p.l + 0.5 * p.d + p.lalu + anschnitt.mittig(p.d, p.ae), msg: 'Mittig: l_s abziehen, nicht dazuzählen.' },
    ]),
    tipps: () => ['L ist für beide Schnitte gleich: mittig, L = l + 0,5 · d + l_a + l_u − l_s.', 'Für jeden Schnitt: n = v_c : (π · d), v_f = n · f_z · z, t_h = L : v_f.', 'Gesamtzeit = Summe der beiden Zeiten.'],
    loesung: (p) => {
      const ls = anschnitt.mittig(p.d, p.ae), L = vorschubweg('mittig', p.l, p.d, p.ae, p.lalu, 0);
      const n1 = drehzahl(p.vc1, p.d), v1 = vorschubGeschw(n1, p.fz1, p.z), n2 = drehzahl(p.vc2, p.d), v2 = vorschubGeschw(n2, p.fz2, p.z);
      return [eq('t_h = L · i : v_f'), `a) ${eq(`l_s = 0,5 · √(${p.d}² − ${p.ae}²) = ${mm(ls, 1)}`)}; ${eq(`L = ${p.l} + ${fmt(p.d / 2)} − ${fmt(ls, 1)} + ${fmt(p.lalu)} = ${mm(L, 1)}`)}`, `b) ${eq(`n = ${fmt(n1, 1)} 1/min; v_f = ${fmt(v1, 1)} mm/min; t_h = ${fmt(L, 1)} : ${fmt(v1, 1)} = ${fmt(L / v1, 2)} min`)}`, `c) ${eq(`n = ${fmt(n2, 1)} 1/min; v_f = ${fmt(v2, 1)} mm/min; t_h = ${fmt(L, 1)} : ${fmt(v2, 1)} = ${fmt(L / v2, 2)} min`)}`, `d) ${eq(`t_h = ${fmt(L / v1, 2)} + ${fmt(L / v2, 2)} = ${fmt(L / v1 + L / v2, 2)} min`)}`];
    },
  }),

  task({
    id: 'fr35', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('286')}, Nr. 5`,
    title: 'Platte schruppen: Vorschub je Umdrehung gegeben',
    gen: erst({ l: 750, ae: 160, d: 250, z: 14, f: 2.8, vc: 160, la: 10, lu: 10 }, () => { const { d, ae } = paarPhi(); return { l: rng(300, 1200, 50), ae, d, z: pick([8, 10, 12, 14, 16]), f: pick([1.2, 1.6, 2, 2.4, 2.8]), vc: rng(100, 220, 10), la: pick([5, 10]), lu: pick([5, 10]) }; }),
    draw: (p) => B.weg('mittig', { d: p.d, ae: p.ae, l: `l = ${p.l}`, la: `l_a = ${p.la}`, lu: `l_u = ${p.lu}`, L: 'L', aeText: `a_e = ${p.ae}`, dText: `⌀${p.d}` }),
    text: (p) => `Die Oberfläche einer Platte ${p.l} mm × ${p.ae} mm aus E295 wird einmal mittig geschruppt. Wendeplattenfräser ${l(`d = ${p.d} mm`)} mit ${p.z} Zähnen, ${l(`f = ${fmt(p.f)} mm`)} je Fräserumdrehung, ${v(`v_c = ${p.vc} m/min`)} (stufenlos), ${l(`l_a = ${p.la} mm`)}, ${l(`l_u = ${p.lu} mm`)}. Berechne a) den Fräsweg L, b) n, c) v_f und d) t_h.`,
    asks: (p) => {
      const L = vorschubweg('mittig', p.l, p.d, p.ae, p.la, p.lu), n = drehzahl(p.vc, p.d), vf = n * p.f;
      return [num('a) L', 'mm', L, 1), num('b) n', '1/min', n, 0), num('c) v_f', 'mm/min', vf, 1), num('d) t_h', 'min', hauptzeitFr(L, 1, vf), 3)];
    },
    fehler: (p) => {
      const n = drehzahl(p.vc, p.d);
      return ohneGleiche(asksVon('fr35', p), [
        { ask: 2, v: n * p.f * p.z, msg: 'f ist schon der Vorschub je Umdrehung: v_f = n · f, ohne nochmals mal z.' },
        { ask: 0, v: p.l + p.d + p.la + p.lu, msg: 'Mittig reicht es, bis der Fräser die Ecken überfahren hat: L = l + 0,5 · d + l_a + l_u − l_s.' },
      ]);
    },
    tipps: () => ['Mittig: L = l + 0,5 · d + l_a + l_u − l_s, l_s = 0,5 · √(d² − a_e²).', 'n = v_c : (π · d); v_f = n · f (f je Umdrehung ist gegeben).', 't_h = L : v_f'],
    loesung: (p) => {
      const ls = anschnitt.mittig(p.d, p.ae), L = vorschubweg('mittig', p.l, p.d, p.ae, p.la, p.lu), n = drehzahl(p.vc, p.d), vf = n * p.f;
      return [eq('t_h = L · i : (n · f)'), `a) ${eq(`l_s = 0,5 · √(${p.d}² − ${p.ae}²) = ${mm(ls, 1)}`)}; ${eq(`L = ${p.l} + ${fmt(p.d / 2)} + ${p.la} + ${p.lu} − ${fmt(ls, 1)} = ${mm(L, 1)}`)}`, `b) ${eq(`n = ${p.vc} : (π · ${dm(p.d)}) = ${fmt(n, 1)} 1/min`)}`, `c) ${eq(`v_f = ${fmt(n, 1)} · ${fmt(p.f)} mm = ${fmt(vf, 1)} mm/min`)}`, `d) ${eq(`t_h = ${fmt(L, 1)} : ${fmt(vf, 1)} = ${fmt(L / vf, 2)} min`)}`];
    },
  }),

  task({
    id: 'fr36', karte: 'zeit', stufe: 3, familie: 'kette', knobel: true, src: `${RB('285')}, Nr. 4`,
    title: 'Flanschlager: Absatz schruppen in mehreren Schnitten',
    gen: erst({ d: 100, vc: 200, fz: 0.1, z: 8, apmax: 8, tiefe: 36, t: 1, l: 50, ae: 58, la: 1, lu: 1 }, () => {
      for (;;) {
        const d = pick([63, 80, 100, 125]), tiefe = rng(12, 45, 1), apmax = pick([5, 6, 8, 10]);
        if (((tiefe - 1) / apmax) % 1 > 0.1) return { d, vc: rng(120, 250, 10), fz: pick([0.08, 0.1, 0.12]), z: pick([4, 5, 6, 8]), apmax, tiefe, t: 1, l: rng(30, 120, 5), ae: rng(Math.ceil(d * 0.55), Math.floor(d * 0.8), 1), la: 1, lu: 1 };
      }
    }),
    draw: (p) => B.weg('aussenGross', { d: p.d, ae: p.ae, l: `l = ${p.l}`, la: 'l_a', lu: 'l_u', L: 'L', aeText: `a_e = ${p.ae}`, dText: `⌀${p.d}` }),
    text: (p) => `An einem Flanschlager wird ein Absatz mit einem Plan-Eckfräser aus Hartmetall geschruppt: ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}, höchste Schnitttiefe ${l(`a_p = ${p.apmax} mm`)}. Abzutragen sind ${l(`${p.tiefe} mm`)} Höhe, davon bleibt ein Schlichtaufmass ${l(`t = ${p.t} mm`)} stehen. Der Fräser fährt über die ${l(`l = ${p.l} mm`)} lange Seite, die Fräsbreite ist ${l(`a_e = ${p.ae} mm`)} (aussermittig), ${l('l_a = l_u = 1 mm')}. Berechne a) n, b) v_f, c) die Anzahl Schnitte i und d) t_h.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), i = Math.ceil((p.tiefe - p.t) / p.apmax - 1e-9), L = vorschubweg('aussenGross', p.l, p.d, p.ae, p.la, p.lu);
      return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vf, 1), ganz('c) i', i), num('d) t_h', 'min', hauptzeitFr(L, i, vf), 3)];
    },
    fehler: (p) => {
      const vf = vorschubGeschw(drehzahl(p.vc, p.d), p.fz, p.z), L = vorschubweg('aussenGross', p.l, p.d, p.ae, p.la, p.lu);
      return ohneGleiche(asksVon('fr36', p), [
        { ask: 2, v: Math.floor((p.tiefe - p.t) / p.apmax), msg: 'Schnitte immer aufrunden, sonst bleibt Werkstoff stehen.' },
        { ask: 2, v: Math.ceil(p.tiefe / p.apmax - 1e-9), msg: 'Das Schlichtaufmass bleibt stehen: (Höhe − t) : a_p.' },
        { ask: 3, v: hauptzeitFr(L, 1, vf), msg: 'Mal die Anzahl Schnitte i.' },
      ]);
    },
    tipps: () => ['Zu schruppende Höhe = Höhe − Schlichtaufmass; i = Höhe : a_p, aufrunden.', 'a_e > 0,5 · d: L = l + 0,5 · d + l_a + l_u.', 't_h = L · i : v_f'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z), x = (p.tiefe - p.t) / p.apmax, i = Math.ceil(x - 1e-9), L = vorschubweg('aussenGross', p.l, p.d, p.ae, p.la, p.lu);
      return [eq('t_h = L · i : v_f'), `a) ${eq(`n = ${p.vc} : (π · ${dm(p.d)}) = ${fmt(n, 1)} 1/min`)}`, `b) ${eq(`v_f = ${fmt(n, 1)} · ${fmt(p.fz)} · ${p.z} = ${fmt(vf, 1)} mm/min`)}`, `c) ${eq(`i = (${p.tiefe} − ${p.t}) mm : ${p.apmax} mm = ${fmt(x, 2)}`)} → aufrunden: ${r(`i = ${i}`)}`, `d) ${eq(`L = ${p.l} + ${fmt(p.d / 2)} + 1 + 1 = ${mm(L, 1)}`)}; ${eq(`t_h = ${fmt(L, 1)} · ${i} : ${fmt(vf, 1)} = ${fmt(hauptzeitFr(L, i, vf), 2)} min`)}`];
    },
  }),

  task({
    id: 'fr37', karte: 'zeit', stufe: 3, familie: 'rechnen', src: `${RB('219')}, Nr. 3`,
    title: 'Keilwelle: Umfangsfräsen mit Scheibenfräser',
    gen: erst({ d: 80, z: 14, vc: 14, fz: 0.08, l: 58, D: 34, d1: 28, la: 2, nuten: 6, stk: 25 }, () => {
      const prof = pick([[6, 23, 26], [6, 26, 30], [6, 28, 34], [8, 32, 36], [8, 36, 42], [8, 42, 48]]);
      return { d: pick([63, 80, 100]), z: pick([10, 12, 14, 16]), vc: rng(12, 40, 2), fz: pick([0.05, 0.08, 0.1]), l: rng(40, 120, 2), D: prof[2], d1: prof[1], la: 2, nuten: prof[0], stk: pick([10, 20, 25, 50]) };
    }),
    draw: (p) => B.weg('umfang', { d: p.d, ae: (p.D - p.d1) / 2, l: `l = ${p.l}`, la: 'l_a', ls: 'l_s', L: 'L', aeText: 'a_e', dText: `⌀${p.d}` }),
    text: (p) => `Das Profil einer Keilwelle ${p.nuten} × ${p.d1} × ${p.D} aus 42CrMo4 wird mit einem Scheibenfräser gefräst, jede der ${p.nuten} Nuten in einem Schnitt. Fräser ${l(`d = ${p.d} mm`)}, ${l(`z = ${p.z}`)}, ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}. Nutlänge ${l(`l = ${p.l} mm`)}, Nuttiefe ${l(`a_e = (${p.D} − ${p.d1}) : 2`)}. Die Nut läuft am Ende im Fräserradius aus (kein Überlauf, l_u = 0), ${l(`l_a = ${p.la} mm`)}. Berechne a) n, b) f, c) L und d) t_h für ${p.stk} Keilwellen.`,
    asks: (p) => {
      const ae = (p.D - p.d1) / 2, n = drehzahl(p.vc, p.d), f = vorschubU(p.fz, p.z), L = vorschubweg('umfang', p.l, p.d, ae, p.la, 0);
      return [num('a) n', '1/min', n, 1), num('b) f', 'mm', f, 2), num('c) L', 'mm', L, 1), num('d) t_h gesamt', 'min', hauptzeitFr(L, p.nuten, n * f) * p.stk, 2)];
    },
    fehler: (p) => {
      const ae = (p.D - p.d1) / 2, n = drehzahl(p.vc, p.d), f = vorschubU(p.fz, p.z), L = vorschubweg('umfang', p.l, p.d, ae, p.la, 0);
      return ohneGleiche(asksVon('fr37', p), [
        { ask: 2, v: p.l + p.la, msg: 'Der Fräser muss zuerst einschneiden: Anschnitt l_s = √(a_e · d − a_e²) dazuzählen.' },
        { ask: 3, v: hauptzeitFr(L, 1, n * f) * p.stk, msg: `Jede Welle hat ${p.nuten} Nuten: i = ${p.nuten}.` },
      ]);
    },
    tipps: () => ['Nuttiefe a_e = (D − d) : 2.', 'Umfangsfräsen: L = l + l_a + l_u + l_s, l_s = √(a_e · d − a_e²).', 't_h = L · i : (n · f), i = Anzahl Nuten, dann mal Stückzahl.'],
    loesung: (p) => {
      const ae = (p.D - p.d1) / 2, n = drehzahl(p.vc, p.d), f = vorschubU(p.fz, p.z), ls = anschnitt.rand(p.d, ae), L = vorschubweg('umfang', p.l, p.d, ae, p.la, 0), t = hauptzeitFr(L, p.nuten, n * f);
      return [eq('t_h = L · i : (n · f)'), `a) ${eq(`n = ${p.vc} : (π · ${dm(p.d)}) = ${fmt(n, 1)} 1/min`)}`, `b) ${eq(`f = ${fmt(p.fz)} mm · ${p.z} = ${mm(f)}`)}`, `c) ${eq(`a_e = ${fmt(ae)} mm; l_s = √(${fmt(ae)} · ${p.d} − ${fmt(ae)}²) = ${mm(ls, 1)}`)}; ${eq(`L = ${p.l} + ${p.la} + 0 + ${fmt(ls, 1)} = ${mm(L, 1)}`)}`, `d) ${eq(`t_h = ${fmt(L, 1)} · ${p.nuten} : (${fmt(n, 1)} · ${fmt(f)}) = ${fmt(t, 2)} min je Welle`)}; ${eq(`· ${p.stk} = ${fmt(t * p.stk, 1)} min`)}`];
    },
  }),

  task({
    id: 'fr38', karte: 'zeit', stufe: 1, familie: 'bild', src: `${RB('218')}, Tabelle 1; ${TB('342')}`,
    title: 'Welche Formel für den Vorschubweg?',
    gen: () => ({ lage: pick(['mittig', 'aussenGross', 'aussenKlein', 'umfang'] as Lage[]), o: mische(4) }),
    draw: (p) => B.weg(p.lage, { d: 100, ae: p.lage === 'mittig' ? 70 : p.lage === 'aussenGross' ? 70 : 25, l: 'l', la: 'l_a', lu: 'l_u', L: 'L', aeText: 'a_e' }),
    text: (p) => `Das Bild zeigt den Fräser am Start (rechts) und am Ende (links). ${p.lage === 'umfang' ? 'Es ist Umfangsfräsen (von der Seite).' : 'Es ist Stirnfräsen (von oben).'} Welche Formel gilt für den Vorschubweg L?`,
    asks: (p) => {
      const F = ['L = l + 0,5 · d + l_a + l_u − l_s', 'L = l + 0,5 · d + l_a + l_u', 'L = l + l_a + l_u + l_s', 'L = l + d + l_a + l_u'];
      const W = ['Mittig: Der Fräser hört auf, wenn er die Ecken überfahren hat: − l_s.', 'Aussermittig, a_e > 0,5 · d: bis die Fräsermitte über die Kante ist.', 'Aussermittig a_e < 0,5 · d und Umfangsfräsen: Anschnitt l_s am Anfang dazu.', 'Der ganze Durchmesser wird nur gebraucht, wenn der Fräser ganz herausfahren muss.'];
      const i = { mittig: 0, aussenGross: 1, aussenKlein: 2, umfang: 2 }[p.lage];
      return [wahl('Formel', p.o, F[i], [0, 1, 2, 3].filter((x) => x !== i).map((x) => [F[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Liegt der Fräser mittig oder aussermittig? Ist a_e grösser oder kleiner als d : 2?', 'Mittig: + 0,5 · d − l_s. Aussermittig gross: + 0,5 · d.', 'Aussermittig klein und Umfangsfräsen: + l_s.'],
    loesung: (p) => [`${LAGE[p.lage]}: ${r(['L = l + 0,5 · d + l_a + l_u − l_s', 'L = l + 0,5 · d + l_a + l_u', 'L = l + l_a + l_u + l_s', 'L = l + l_a + l_u + l_s'][{ mittig: 0, aussenGross: 1, aussenKlein: 2, umfang: 3 }[p.lage]])}`, 'Mittig: l_s = 0,5 · √(d² − a_e²). Aussermittig klein und Umfang: l_s = √(a_e · d − a_e²).'],
  }),

  task({
    id: 'fr39', karte: 'zeit', stufe: 3, familie: 'fehler', src: `${RB('218')}`,
    title: 'Fehler finden: Hauptnutzungszeit',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: (p) => B.weg(p.q === 1 ? 'umfang' : 'mittig', { d: 100, ae: p.q === 1 ? 20 : 70, l: 'l', la: 'l_a', lu: 'l_u', ls: 'l_s', L: 'L', aeText: 'a_e' }),
    text: (p) => [
      'Mittiges Stirnfräsen. Jan rechnet L = l + 0,5 · d + l_a + l_u + l_s. Was ist falsch?',
      'Umfangsfräsen mit kleiner Schnitttiefe a_e. Jan rechnet L = l + 0,5 · d + l_a + l_u. Was ist falsch?',
      'Jan kennt L und die Drehzahl n. Er rechnet t_h = L : n. Was ist falsch?',
    ][p.q],
    asks: (p) => [[
      wahl('Fehler', p.o, 'l_s muss man abziehen', [['0,5 · d muss man abziehen', 'Der halbe Durchmesser kommt dazu. Abgezogen wird l_s.'], ['l_a muss man abziehen', 'Der Anlauf gehört immer dazu.'], ['Es braucht d statt 0,5 · d', 'Mittig fährt die Fräsermitte nur bis l_s vor die Kante.']]),
      wahl('Fehler', p.o, 'Statt 0,5 · d kommt l_s dazu', [['Statt 0,5 · d kommt d dazu', 'Beim Umfangsfräsen zählt nur der Anschnitt l_s.'], ['Statt l_a kommt l_s dazu', 'Der Anlauf bleibt, l_s ersetzt 0,5 · d.'], ['l_u fällt immer weg', 'Der Überlauf gehört dazu, wenn Platz ist.']]),
      wahl('Fehler', p.o, 'Es braucht v_f statt n', [['Es braucht v_c statt n', 'v_c ist die Geschwindigkeit am Fräserumfang, nicht der Vorschub.'], ['Es braucht n : L statt L : n', 'Dann wäre die Einheit 1/(min · mm).'], ['Es braucht L · n statt L : n', 'Weg mal Drehzahl ist keine Zeit.']]),
    ][p.q]],
    tipps: () => ['Mittig: Der Fräser hört auf, sobald die Ecken überfahren sind.', 'Umfangsfräsen: Der Fräser schneidet zuerst auf der Länge l_s ein.', 'Zeit = Weg : Geschwindigkeit, und die Geschwindigkeit ist v_f.'],
    loesung: (p) => [['Mittig: ' + eq('L = l + 0,5 · d + l_a + l_u − l_s'), 'Umfangsfräsen: ' + eq('L = l + l_a + l_u + l_s'), eq('t_h = L · i : v_f = L · i : (n · f_z · z)')][p.q]],
  }),

  task({
    id: 'fr40', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('286')}, Nr. 6`,
    title: 'Nut fräsen: Fräser fährt ganz heraus',
    gen: erst({ b: 80, t: 16, z: 8, vc: 125, fz: 0.1, l: 190, a: 5 }, () => ({ b: pick([16, 20, 25, 32, 40, 50, 63, 80]), t: rng(4, 20, 1), z: pick([2, 3, 4, 6, 8]), vc: rng(60, 200, 5), fz: pick([0.03, 0.05, 0.08, 0.1]), l: rng(80, 400, 10), a: pick([2, 3, 5]) })),
    draw: () => B.verfahren('nut'),
    text: (p) => `In eine Führungsplatte aus E335 wird in einem Schnitt eine ${l(`${p.b} mm`)} breite und ${l(`${p.t} mm`)} tiefe Nut über die ganze Länge ${l(`l = ${p.l} mm`)} gefräst. Der Schaftfräser hat ${l(`d = ${p.b} mm`)} und ${p.z} Schneiden: ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}. Er startet ${l(`${p.a} mm`)} vor dem Werkstück und fährt am Ende ganz aus der Nut, bis er ${l(`${p.a} mm`)} Abstand hat. Berechne a) n, b) v_f, c) L und d) t_h.`,
    asks: (p) => {
      const n = drehzahl(p.vc, p.b), vf = vorschubGeschw(n, p.fz, p.z), L = p.l + p.b + 2 * p.a;
      return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', vf, 1), num('c) L', 'mm', L, 1), num('d) t_h', 'min', hauptzeitFr(L, 1, vf), 3)];
    },
    fehler: (p) => {
      return ohneGleiche(asksVon('fr40', p), [
        { ask: 2, v: p.l + 2 * p.a, msg: 'Der Fräser muss ganz hinein und ganz heraus: Es kommt der ganze Durchmesser dazu.' },
        { ask: 2, v: p.l + 0.5 * p.b + 2 * p.a, msg: 'Hier fährt der Fräser ganz heraus, nicht nur bis zur Mitte: + d.' },
        { ask: 3, v: (p.l + p.b + 2 * p.a) / (drehzahl(p.vc, p.b) * p.fz), msg: 'v_f = n · f_z · z: z nicht vergessen.' },
      ]);
    },
    tipps: () => ['Fräser von ganz draussen bis ganz draussen: l + d + Abstand vorne + Abstand hinten.', 'n = v_c : (π · d), v_f = n · f_z · z.', 't_h = L : v_f'],
    loesung: (p) => {
      const n = drehzahl(p.vc, p.b), vf = vorschubGeschw(n, p.fz, p.z), L = p.l + p.b + 2 * p.a;
      return [eq('t_h = L · i : v_f'), `a) ${eq(`n = ${p.vc} : (π · ${dm(p.b)}) = ${fmt(n, 1)} 1/min`)}`, `b) ${eq(`v_f = ${fmt(n, 1)} · ${fmt(p.fz)} · ${p.z} = ${fmt(vf, 1)} mm/min`)}`, `c) ${eq(`L = ${p.l} + ${p.b} + ${p.a} + ${p.a} = ${mm(L, 0)}`)}`, `d) ${eq(`t_h = ${L} : ${fmt(vf, 1)} = ${fmt(L / vf, 3)} min`)}`, 'Mit der Formel «mittig, a_e = d» (l_s = 0) würde der Fräser nur bis zur Mitte über die Kante fahren: L = l + 0,5 · d + l_a + l_u.'];
    },
  }),

  // ============ Teilkopf und Probleme (TB S. 340), 16.12.2026 ============
  task({
    id: 'fr41', karte: 'teilkopf', stufe: 1, familie: 'rechnen', src: `${TB('340')}, Beispiel direktes Teilen`,
    title: 'Direktes Teilen: wie viele Löcher weiter?',
    gen: erst({ nL: 24, T: 8 }, () => { const nL = pick([24, 36, 48]); return { nL, T: pick([3, 4, 6, 8, 12].filter((t) => nL % t === 0)) }; }),
    draw: (p) => B.teilscheibe(p.nL),
    text: (p) => `Ein Werkstück bekommt ${p.T} gleichmässig verteilte Flächen. Die Teilscheibe des Teilkopfs hat ${p.nL} Löcher, die Schnecke ist ausser Eingriff (direktes Teilen). a) Um wie viele Lochabstände n_l schaltest du nach jeder Fläche weiter? b) Um welchen Winkel α dreht sich das Werkstück dabei?`,
    asks: (p) => [ganz('a) n_l', teilDirekt(p.nL, p.T)), ganz('b) α', 360 / p.T, '°')],
    fehler: (p) => ohneGleiche(asksVon('fr41', p), [
      { ask: 0, v: teilDirekt(p.nL, p.T) + 1, msg: 'Zähle die Abstände, nicht die Löcher. Das Loch, in dem der Stift steckt, zählt nicht mit.' },
      { ask: 0, v: p.T, msg: 'Das ist die Teilzahl. Teile die Anzahl Löcher durch T.' },
      { ask: 1, v: 360 / p.nL, msg: 'Das ist der Winkel von einem Loch zum nächsten. Gefragt ist der Winkel von Fläche zu Fläche: 360° : T.' },
    ]),
    tipps: () => ['Eine ganze Umdrehung sind alle Löcher der Teilscheibe.', 'n_l = n_L : T', 'α = 360° : T'],
    loesung: (p) => [eq('n_l = n_L : T'), `a) ${eq(`n_l = ${p.nL} : ${p.T} = ${teilDirekt(p.nL, p.T)}`)} Lochabstände`, `b) ${eq(`α = 360° : ${p.T} = ${360 / p.T}°`)}`, 'Direkt teilen geht nur, wenn die Lochzahl durch T teilbar ist.'],
    loesungsbild: (p) => B.teilscheibe(p.nL, { schritt: teilDirekt(p.nL, p.T), text: `n_l = ${teilDirekt(p.nL, p.T)}` }),
  }),

  task({
    id: 'fr42', karte: 'teilkopf', stufe: 2, familie: 'rechnen', src: `${TB('340')}, Beispiel 1 indirektes Teilen`,
    title: 'Indirektes Teilen: Umdrehungen und Lochkreis',
    gen: erst({ T: 68, ab: [15, 18, 19], o: [2, 0, 3, 1] }, () => { const T = pick([9, 11, 12, 14, 17, 18, 22, 23, 27, 29, 34, 35, 36, 38, 44, 46, 54, 58, 68, 72, 76]); return { T, ab: falscheKreise(40, T), o: mische(4) }; }),
    draw: () => B.teilkopf(40),
    text: (p) => `Ein Zahnrad mit ${p.T} Zähnen wird gefräst. Der Teilkopf hat die Übersetzung i = 40. a) Wie viele Umdrehungen n_k macht die Teilkurbel pro Zahnlücke (als Kommazahl)? b) Ganze Umdrehungen gehen immer auf. Welcher Lochkreis passt für den Rest? c) Um wie viele Lochabstände geht es auf diesem Lochkreis noch weiter?`,
    asks: (p) => { const q = teilIndirekt(40, p.T); return [num('a) n_k', '', 40 / p.T, 3), kreisFrage('b) Lochkreis', 40, p.T, p.ab, p.o), ganz('c) Lochabstände', q.loecher)]; },
    tipps: () => ['n_k = i : T. Als Bruch schreiben und kürzen.', 'Ganze Umdrehungen abspalten. Übrig bleibt ein echter Bruch.', 'Bruch so erweitern, dass unten eine vorhandene Lochzahl steht. Oben stehen dann die Lochabstände.'],
    loesung: (p) => teilLoesung('n_k = i : T', `40 : ${p.T} = ${fmt(40 / p.T, 3)}`, 40, p.T),
  }),

  task({
    id: 'fr43', karte: 'teilkopf', stufe: 3, familie: 'rechnen', src: `${TB('340')}, Beispiel 2 indirektes Teilen`,
    title: 'Indirektes Teilen nach einem Winkel',
    gen: erst({ a10: 372, ab: [16, 18, 19], o: [1, 3, 0, 2] }, () => { const a10 = pick([105, 135, 195, 210, 225, 240, 252, 300, 330, 372, 405, 420, 510]); return { a10, ab: falscheKreise(a10, 90), o: mische(4) }; }),
    draw: () => B.teilkopf(40),
    text: (p) => `Zwei Nuten einer Welle liegen um ${l(`α = ${fmt(p.a10 / 10)}°`)} auseinander. Der Teilkopf hat i = 40. a) Wie viele ganze Umdrehungen macht die Teilkurbel? b) Welcher Lochkreis passt für den Rest? c) Um wie viele Lochabstände geht es dort noch weiter?`,
    asks: (p) => { const q = teilIndirekt(p.a10, 90); return [ganz('a) ganze Umdrehungen', q.voll), kreisFrage('b) Lochkreis', p.a10, 90, p.ab, p.o), ganz('c) Lochabstände', q.loecher)]; },
    tipps: () => ['n_k = i · α : 360°. Mit i = 40 ist das α : 9°.', 'Ganze Umdrehungen abspalten, den Rest als Bruch kürzen.', 'Den Bruch auf eine vorhandene Lochzahl erweitern.'],
    loesung: (p) => teilLoesung('n_k = i · α : 360°', `40 · ${fmt(p.a10 / 10)}° : 360° = ${fmt(p.a10 / 10)} : 9`, p.a10, 90),
  }),

  task({
    id: 'fr44', karte: 'schnittdaten', stufe: 2, familie: 'begruenden', src: `${TB('340')}, Probleme beim Fräsen`,
    title: 'Problem beim Fräsen: Was hilft?',
    gen: () => ({ q: rng(0, FR_PROBLEME.length - 1, 1), o: mische(4) }),
    draw: () => B.span({ ap: 'a_p', fz: 'f_z', vf: 'v_f', n: 'n' }),
    text: (p) => `Beim Planfräsen mit Wendeschneidplatten gibt es ein Problem: ${r(FR_PROBLEME[p.q].p)}. Welche Massnahme passt?`,
    asks: (p) => { const q = FR_PROBLEME[p.q]; return [wahl('Massnahme', p.o, q.a, q.f)]; },
    tipps: () => ['Zuerst fragen: Ist es ein Problem mit Hitze, mit Schlägen oder mit Schwingungen?', 'Hitze und Abrieb: v_c kleiner. Aufbauschneide: v_c grösser.', 'Bruch und Ausbrüche: zähere Sorte. Vibrationen: weniger Zähne im Eingriff.'],
    loesung: (p) => [`${FR_PROBLEME[p.q].p}: ${r(FR_PROBLEME[p.q].a)}.`, FR_PROBLEME[p.q].w],
  }),
];
