// Probeklausur «Oberflächenbeschaffenheit» (30 P). Stoff: TopDesign Kap. 7 (S. 111–120). Eigene Worte, eigene Teile und Werte.
// Geprüft wird ISO 1302 (Normen-Auszug S. 87–94). ISO 21920 kommt hier bewusst nicht vor.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  VERFAHREN_NA, dichtstelle, dreiAngaben, dreieckProfil, flaechen, flanschbuchse, lagerstelle, langlochPlatte, normal, profilstueck, verfahrenNA, welleUndRauheit,
  type Profil,
} from './klausur-bilder';

const SRC = 'Probeklausur, Stoff TopDesign Kap. 7';
const ord = (n: number) => [...Array(n)].map(() => mische(6));
/** «Ra 0,8» mit geschütztem Leerzeichen. */
const ra = (v: number) => `Ra\u00a0${fmt(v, 3)}`;

/** Vier Fehler an der Flanschbuchse, Reihenfolge wie im Bild. */
const FEHLER: { f: string; g: string; v: string }[] = [
  { f: 'Es steht auf der Mittellinie.', g: 'Die Spitze trifft die Strichpunktlinie, keine Fläche.', v: 'Das Symbol gehört an die Fläche oder auf ihre Masshilfslinie.' },
  { f: 'Das Loch ist nur gebohrt.', g: 'Der Pfeil zeigt in ein Durchgangsloch für Schrauben.', v: 'Nur gebohrte Löcher bekommen kein Symbol. Es fällt weg.' },
  { f: 'Es steht zweimal am Teil.', g: 'Oben an der Nabe steht schon Ra 1,6 für dieselbe Mantelfläche.', v: 'Jede Fläche bekommt nur ein Symbol. Das zweite fällt weg.' },
  { f: 'Es ist falsch herum lesbar.', g: 'Die Schrift steht auf dem Kopf.', v: 'Mit einer Hinweislinie ist es von unten lesbar.' },
];

/** Vier Flächen an der Lagerstelle (Nummern wie im Bild) mit der passenden Angabe. */
const ANGABE = ['Symbol mit Kreis, kein Wert', 'Symbol mit Querstrich, Ra 0,8', 'Symbol mit Querstrich, Ra 3,2', 'kein Symbol an dieser Fläche'];
const FLAECHE: { t: string; r: number; g: string }[] = [
  { t: 'Aussenseite vom Gussgehäuse, bleibt roh', r: 0, g: 'Sie bleibt im Anlieferungszustand. Dafür steht der Kreis.' },
  { t: 'Lagersitz auf der Welle', r: 1, g: 'Der Innenring sitzt fest auf der Welle. Diese Passfläche muss fein sein.' },
  { t: 'Dichtfläche am Gehäuse für den Deckel', r: 2, g: 'Sie wird plan bearbeitet. Mit einer Flachdichtung ist Ra 3,2 üblich.' },
  { t: 'Durchgangsloch für die Schraube', r: 3, g: 'Das Loch ist nur gebohrt. Die Schraube berührt die Wand nicht.' },
];

const PROFILE: Profil[] = ['L', 'T', 'U'];
/** Alte Rauheitsklassen (TopDesign S. 116, Normen-Auszug Tab. 94/1). */
export const RA_VON_N: Record<number, number> = { 3: 0.1, 4: 0.2, 5: 0.4, 6: 0.8, 7: 1.6, 8: 3.2 };

/** Erster Satz der Bild-Erklärung. Der automatische Aufbau nach Farben (Bauteil, Masse, Energie) passt zu diesen Bildern nicht. */
const START: Record<string, string> = {
  obk1: 'Suche die Stelle «?». Dort läuft die Dichtlippe auf der Welle.',
  obk2: 'Vergleiche die beiden Nummern: 1 zeigt auf die lange gestrichelte Welle, 2 auf die feinen Zacken.',
  obk3: 'Schau bei A, B und C zuerst auf das Dreieck. Lies danach, was über und unter dem Strich steht.',
  obk4: 'Die waagrechte Linie ist die Mittellinie. Orange Dreiecke sind Spitzen, blaue sind Täler.',
  obk5: 'Folge bei jeder Nummer der Spitze oder dem Pfeil. Lies danach die Schrift.',
  obk6: 'Die orangen Linien sind die Rillen auf der Vorderseite. In der Seitenansicht siehst du diese Fläche nur als Kante rechts.',
  obk7: 'Fahre der Kontur in der Vorderansicht nach. Der Pfeil zeigt auf die Unterseite.',
  obk8: 'Oben stehen die Ra-Werte, links grob und rechts fein. Dunkle Balken gelten für die normale Werkstattpraxis.',
  obk10: 'Suche die vier Nummern. Überlege bei jeder Fläche, ob sie ein anderes Teil berührt.',
};
const mitStart = (t: Task): Task => (START[t.id] ? {
  ...t,
  erklaerung: (p: unknown) => {
    const bild = () => t.draw!(p), L = t.loesung(p);
    return { schritte: [{ cap: START[t.id], bild }, ...L.map((cap, i) => ({ cap, bild: i === L.length - 1 && t.loesungsbild ? () => t.loesungsbild!(p) : bild }))] };
  },
} : t);

const AUFGABEN: Task[] = [
  task({
    id: 'obk1', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 112–113)`,
    title: 'Klausur 1: Undichte Welle (3 P)',
    gen: () => ({ h: pick([30, 40, 60, 80]), o: ord(3) }),
    draw: () => dichtstelle(),
    loesungsbild: () => dichtstelle(true),
    text: (p) => `Eine Pumpe verliert schon nach ${p.h} Betriebsstunden Öl. Die Dichtlippe ist ausgefranst. Auf der Zeichnung der Welle fehlt die Oberflächenangabe an der Lauffläche. Die Welle wurde nur grob gedreht.`,
    asks: (p) => [
      wahl('a) Warum ging die Dichtlippe kaputt?', p.o[0], 'Die rauen Rillen haben die Lippe zerrieben', [['Die glatte Welle hat zu wenig Reibung', 'Grob gedreht heisst rau, nicht glatt. Eine glatte Lauffläche schont die Lippe.'], ['Der grobe Ra-Wert macht die Welle zu dick', 'Ra beschreibt die Rauheit der Fläche. Der Durchmesser hat eine eigene Toleranz.']]),
      wahl('b) Welche Angabe gehört an die Stelle «?»', p.o[1], 'drallfrei geschliffen, Ra 0,4', [['drallfrei geschliffen, Ra 6,3', 'Das Verfahren passt. Ra 6,3 ist aber viel zu rau für eine Dichtlippe.'], ['längs gedreht, Ra 0,4', 'Der Ra-Wert passt. Beim Längsdrehen bleibt aber eine Rille wie bei einem Gewinde.'], ['sandgestrahlt, Ra 3,2', 'Strahlen macht die Fläche matt und rau. Die Lippe braucht eine feine Lauffläche.']]),
      wahl('c) Was heisst «drallfrei»?', p.o[2], 'Die Rillen laufen nicht schraubenförmig', [['Die Welle dreht sich nicht im Betrieb', 'Die Welle dreht sich. Gemeint sind die Spuren der Bearbeitung.'], ['Die Rillen laufen genau längs zur Achse', 'Längsrillen wären Kanäle für das Öl. Die Spuren dürfen nur rundherum laufen.']]),
    ],
    tipps: () => ['Wie fühlt sich eine grob gedrehte Welle an? Was macht das mit Gummi?', 'Prüfe zwei Dinge: das Verfahren und den Ra-Wert.', 'Drall kennst du vom Spiralbohrer und vom Gewinde.'],
    loesung: () => ['a) Die Lippe reibt dauernd auf der Welle. Raue Rillen wirken wie eine Feile.', 'b) <b>drallfrei geschliffen, Ra 0,4</b>. Beides braucht es: das richtige Verfahren und den feinen Wert.', 'c) Drall sind schraubenförmige Spuren. Sie fördern Öl wie ein Gewinde unter der Lippe durch.', 'Merke: Ohne Angabe weiss die Werkstatt nicht, dass diese Fläche wichtig ist.'],
  }),

  task({
    id: 'obk2', karte: 'klausur', stufe: 1, familie: 'bild', src: `${SRC} (S. 112–113)`,
    title: 'Klausur 2: Zwei Arten von Abweichungen (2 P)',
    gen: () => ({ w: pick([1, 2]), o: ord(2) }),
    draw: () => welleUndRauheit(),
    text: () => 'Das Bild zeigt eine gefräste Fläche, stark vergrössert. Die Nummern zeigen zwei verschiedene Abweichungen von der idealen Form.',
    asks: (p) => {
      const andere = 3 - p.w;
      const ANG = ['mit einer Form- und Lagetoleranz', 'mit einer Angabe zur Oberflächenbeschaffenheit'], URS = ['Die Maschine schwingt beim Fräsen', 'Der Vorschub lässt Rillen stehen'];
      return [
        wahl(`a) Womit begrenzt man Abweichung ${p.w} auf der Zeichnung?`, p.o[0], ANG[p.w - 1], [
          [ANG[andere - 1], p.w === 1 ? 'Abweichung 1 ist die Welligkeit. Der Ra-Wert erfasst nur die feinen Zacken.' : 'Abweichung 2 ist die Rauheit. Eine Formtoleranz begrenzt die grossen Wellen.'],
          ['mit einer Masstoleranz an der Höhe', 'Die Höhe kann stimmen, und die Fläche ist trotzdem wellig oder rau.'],
        ]),
        wahl(`b) Wie entsteht Abweichung ${andere}?`, p.o[1], URS[andere - 1], [
          [URS[p.w - 1], andere === 1 ? 'Vorschubrillen sind fein. Sie gehören zu Abweichung 2.' : 'Schwingungen machen lange Wellen. Sie gehören zu Abweichung 1.'],
          ['Das Werkstück ist zu gross bemasst', 'Ein falsches Mass verschiebt die ganze Fläche. Es macht keine Wellen und keine Zacken.'],
        ]),
      ];
    },
    tipps: () => ['Die eine Abweichung ist lang und flach, die andere kurz und spitz.', 'Lange Wellen kommen von der Maschine. Feine Spuren kommen von der Schneide.', 'Ra misst nur die feinen Spuren.'],
    loesung: () => ['Abweichung 1 = <b>Welligkeit</b>. Sie kommt von der Werkzeugmaschine, zum Beispiel von Schwingungen. Man begrenzt sie mit Form- und Lagetoleranzen.', 'Abweichung 2 = <b>Rauheit</b>. Das sind Rillen, Riefen und Schuppen. Man begrenzt sie mit der Angabe zur Oberflächenbeschaffenheit.'],
  }),

  task({
    id: 'obk3', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: `${SRC} (S. 114, 117)`,
    title: 'Klausur 3: Vom Messwert zum Urteil (3 P)',
    gen: () => {
      const [oben, unten] = pick([[3.2, 0.8], [1.6, 0.4], [3.2, 0.4]] as [number, number][]), lage = pick([0, 1, 2]);
      return { oben, unten, lage, x: [unten / 2, (oben + unten) / 2, oben + 0.8][lage], verf: pick(['gefräst', 'gehobelt']), y: pick([4.5, 5, 5.6]), frei: 12.5, z: pick([8, 9, 10]), o: ord(3) };
    },
    draw: (p) => dreiAngaben(`Ra ${fmt(p.oben)}`, `Ra ${fmt(p.unten)}`, p.verf, `Ra ${fmt(p.frei)}`),
    text: (p) => `Drei Flächen A, B und C haben diese Angaben. Sonst steht nichts zur Oberfläche auf der Zeichnung.<br>Gemessen: Fläche A überall etwa ${ra(p.x)}. Fläche B ist ${p.verf} und hat ${ra(p.y)}.`,
    asks: (p) => {
      const U = ['Ausschuss, die Fläche ist zu glatt', 'gut, der Wert liegt im Bereich', 'Ausschuss, die Fläche ist zu rau'];
      const W = [`Zu glatt wäre ein Wert unter ${ra(p.unten)}.`, `Der Bereich geht von ${ra(p.unten)} bis ${ra(p.oben)}. ${ra(p.x)} liegt nicht darin.`, `Zu rau wäre ein Wert über ${ra(p.oben)}.`];
      return [
        wahl('a) Urteil für Fläche A', p.o[0], U[p.lage], [0, 1, 2].filter((i) => i !== p.lage).map((i): [string, string] => [U[i], W[i]])),
        wahl('b) Urteil für Fläche B', p.o[1], 'gut, das Verfahren stimmt', [['Ausschuss, die Fläche ist zu rau', 'Bei B steht kein Ra-Wert. Also gibt es auch keine Grenze.'], ['unklar, ohne Ra gilt das Symbol nicht', 'Man trägt nur ein, was nötig ist. Das Verfahren allein ist erlaubt.']]),
        wahl(`c) Ein Gussteil hat überall ${ra(p.z)} und wird nicht mehr bearbeitet. Welche Angabe erfüllt es?`, p.o[2], 'nur die Angabe C', [['nur die Angabe B', `Bei B muss die Fläche ${p.verf} werden. Der Querstrich verlangt Materialabtrag.`], ['die Angaben B und C', 'C passt. Bei B verlangt der Querstrich aber Materialabtrag.'], ['die Angaben A und C', `C passt. A verlangt Materialabtrag und höchstens ${ra(p.oben)}.`]]),
      ];
    },
    tipps: () => ['Zwei Ra-Werte übereinander: oben der Höchstwert, unten der Mindestwert.', 'Was nicht am Symbol steht, wird auch nicht verlangt.', 'Schau auf das Dreieck: offen oder geschlossen?'],
    loesung: (p) => [`a) Erlaubt sind ${ra(p.unten)} bis ${ra(p.oben)}. ${ra(p.x)} ist <b>${['kleiner: zu glatt', 'im Bereich: gut', 'grösser: zu rau'][p.lage]}</b>.`, `b) Verlangt ist nur das Verfahren. Die Rauheit ergibt sich von selbst: <b>gut</b>.`, `c) C ist das offene Grundsymbol: Verfahren frei, höchstens ${ra(p.frei)}. ${ra(p.z)} ist kleiner: <b>nur C</b>.`],
  }),

  task({
    id: 'obk4', karte: 'klausur', stufe: 3, familie: 'rechnen', src: `${SRC} (S. 116)`,
    title: 'Klausur 4: Ra und Rz aus dem Profil (4 P)',
    gen: () => {
      const s = pick([10, 11, 12, 13, 14]);
      const paar = (): [number, number] => { const a = pick([3, 4, 5].filter((x) => x * 2 < s)); return pick([true, false]) ? [a, s - a] : [s - a, a]; };
      return { h: paar(), v: paar(), o: ord(1) };
    },
    draw: (p) => dreieckProfil(p.h, p.v, '2,5'),
    loesungsbild: (p) => dreieckProfil(p.h, p.v, '2,5', true),
    text: (p) => `Vereinfachtes Profil einer Einzelmessstrecke Lr = 2,5 mm = 2500 µm. Es besteht aus vier Dreiecken. Jedes hat die Grundlinie 625 µm. Spitzen: ${p.h.join(' µm und ')} µm. Täler: ${p.v.join(' µm und ')} µm.`,
    asks: (p) => {
      const w = rechne(p.h, p.v), gut = w.ra <= 3.2;
      return [
        { k: 'a) Rz dieser Strecke', unit: 'µm', v: w.rz, d: 0, exakt: true },
        { k: 'b) Fläche von allen vier Dreiecken zusammen', unit: 'µm²', v: w.A, d: 0 },
        { k: 'c) Ra dieser Strecke', unit: 'µm', v: w.ra, d: 2 },
        wahl('d) Verlangt ist Ra 3,2. Das ganze Profil sieht so aus. Urteil?', p.o[0], gut ? 'gut, Ra ist kleiner als 3,2' : 'Ausschuss, Ra ist grösser als 3,2', [
          [gut ? 'Ausschuss, Ra ist grösser als 3,2' : 'gut, Ra ist kleiner als 3,2', `Ra ist hier ${fmt(w.ra, 2)} µm. Vergleiche mit 3,2 µm.`],
          [gut ? 'Ausschuss, Rz ist grösser als 3,2' : 'gut, weil Rz nicht verlangt ist', 'Vergleichen darf man nur Ra mit Ra. Rz ist eine andere Kenngrösse.'],
        ]),
      ];
    },
    fehler: (p) => {
      const w = rechne(p.h, p.v);
      return [
        { ask: 0, v: Math.max(...p.h), msg: 'Das ist nur die höchste Spitze Zp. Dazu kommt das tiefste Tal Zv.' },
        { ask: 0, v: p.h[0] + p.h[1], msg: 'Das sind beide Spitzen. Rz = höchste Spitze + tiefstes Tal.' },
        { ask: 1, v: 2 * w.A, msg: 'Das wären Rechtecke. Dreieck = Grundlinie × Höhe : 2.' },
        { ask: 1, v: w.A / 2, msg: 'Das ist nur eine Seite der Mittellinie. Spitzen und Täler zählen beide.' },
        { ask: 2, v: w.ra / 2, msg: 'Spitzen und Täler zählen beide. Nimm die ganze Fläche.' },
      ];
    },
    tipps: () => ['Rz: die höchste Spitze und das tiefste Tal suchen.', 'Fläche Dreieck = Grundlinie × Höhe : 2. Täler zählen auch positiv.', 'Ra ist die Höhe von einem Rechteck über Lr mit gleich viel Fläche.'],
    loesung: (p) => {
      const w = rechne(p.h, p.v), Zp = Math.max(...p.h), Zv = Math.max(...p.v), hs = [...p.h, ...p.v];
      return ['Rz = Zp + Zv und Ra = A : Lr', `a) Rz = ${Zp} + ${Zv} = <b>${w.rz} µm</b>`, `b) A = 625 · (${hs.join(' + ')}) : 2 = <b>${fmt(w.A, 0)} µm²</b>`, `c) Ra = ${fmt(w.A, 0)} : 2500 = <b>${fmt(w.ra, 2)} µm</b>`, `d) ${fmt(w.ra, 2)} µm ist ${w.ra <= 3.2 ? 'kleiner als 3,2 µm: <b>gut</b>' : 'grösser als 3,2 µm: <b>Ausschuss</b>'}. Rz ist hier rund ${fmt(w.rz / w.ra, 0)}-mal so gross wie Ra.`];
    },
  }),

  task({
    id: 'obk5', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} (S. 114–115); Normen-Auszug S. 91–92`,
    title: 'Klausur 5: Vier falsche Symbole (4 P)',
    gen: () => ({ nr: mischen([1, 2, 3, 4]), o: ord(4) }),
    draw: (p) => flanschbuchse(p.nr),
    loesungsbild: () => flanschbuchse(null),
    text: () => 'Flanschbuchse im Schnitt. Die Löcher im Flansch sind nur gebohrt. Die vier nummerierten Symbole sind falsch. Was ist der Fehler? (Die Symbole ohne Nummer sind richtig.)',
    asks: (p) => [1, 2, 3, 4].map((q) => { const y = p.nr.indexOf(q); return wahl(`Symbol ${q}`, p.o[q - 1], FEHLER[y].f, FEHLER.filter((_, i) => i !== y).map((x): [string, string] => [x.f, `Das trifft auf ein anderes Symbol zu. Hier gilt: ${FEHLER[y].g}`])); }),
    tipps: () => ['Folge bei jedem Symbol der Spitze oder dem Pfeil: Was trifft er?', 'Eine Mantelfläche siehst du im Schnitt oben und unten. Es ist nur eine Fläche.', 'Lies die Schrift: von unten oder von rechts muss es gehen.'],
    loesung: (p) => [1, 2, 3, 4].map((q) => { const x = FEHLER[p.nr.indexOf(q)]; return `Symbol ${q}: ${x.f} ${x.v}`; }),
  }),

  task({
    id: 'obk6', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: `${SRC} (S. 118–119)`,
    title: 'Klausur 6: Angaben in Worten eintragen (3 P)',
    gen: () => ({ w: pick([true, false]), r: pick([[0.8, 0.4], [1.6, 0.8], [0.4, 0.2]] as [number, number][]), s: pick([25, 50]), o: ord(3) }),
    draw: (p) => langlochPlatte(p.w, { ra: '?', rille: '?' }, null),
    loesungsbild: (p) => langlochPlatte(p.w, { ra: `Ra ${fmt(p.r[0])}`, ra2: `Ra ${fmt(p.r[1])}`, rille: p.w ? '⊥' : '=' }, { art: 'frei', ra: `Ra ${p.s}` }),
    text: (p) => `Trage diese Wortangaben ein:<br>• Vorderseite: spanend, ${ra(p.r[1])} bis ${ra(p.r[0])}, Rillen parallel zum Langloch.<br>• Stirnfläche links: höchstens ${ra(p.s)}, Bearbeitungsart freigestellt.<br>Das Symbol für die Vorderseite steht in der <b>Seitenansicht</b>.`,
    asks: (p) => {
      const Z: Record<string, string> = { '=': 'parallel zur Ansicht', '⊥': 'rechtwinklig zur Ansicht', X: 'schräg gekreuzt', M: 'mehrfache Richtungen' }, r = p.w ? '⊥' : '=';
      const a = ra(p.r[0]), b = ra(p.r[1]);
      return [
        wahl('a) Zeichen für die Rillen in der Seitenansicht', p.o[0], r, Object.keys(Z).filter((z) => z !== r).map((z): [string, string] => [z, `${z} heisst ${Z[z]}. ${z === 'X' || z === 'M' ? 'Hier laufen alle Rillen in eine Richtung.' : p.w ? 'In der Seitenansicht laufen die Rillen auf dich zu.' : 'In der Seitenansicht laufen die Rillen von oben nach unten.'}`])),
        wahl('b) Was steht unter dem Strich?', p.o[1], `oben ${a}, darunter ${b}`, [[`oben ${b}, darunter ${a}`, 'Verkehrt herum. Oben steht der Höchstwert, darunter der Mindestwert.'], [`nur ${a}, ohne zweiten Wert`, `Dann fehlt die untere Grenze. Auch eine Fläche glatter als ${b} wäre erlaubt.`]]),
        wahl('c) Symbol für die Stirnfläche', p.o[2], `offenes Symbol mit ${ra(p.s)}`, [[`Symbol mit Querstrich und ${ra(p.s)}`, 'Der Querstrich verlangt Materialabtrag. Die Art ist aber freigestellt.'], [`Symbol mit Kreis und ${ra(p.s)}`, 'Der Kreis verbietet Materialabtrag. Die Art ist aber freigestellt.']]),
      ];
    },
    tipps: () => ['Stell dich links neben die Platte. Laufen die Rillen von oben nach unten oder auf dich zu?', 'Bei zwei Werten steht der grössere oben.', 'Freigestellt heisst: Das Dreieck bleibt offen und leer.'],
    loesung: (p) => [`a) Das Langloch liegt ${p.w ? 'waagrecht. Von links gesehen laufen die Rillen auf dich zu, also rechtwinklig zur Ansicht: <b>⊥</b>' : 'senkrecht. Auch von links gesehen laufen die Rillen von oben nach unten, also parallel zur Ansicht: <b>=</b>'}.`, `b) Oben der Höchstwert <b>${ra(p.r[0])}</b>, darunter der Mindestwert <b>${ra(p.r[1])}</b>.`, `c) Freigestellt: <b>offenes Grundsymbol</b> mit ${ra(p.s)}.`],
  }),

  task({
    id: 'obk7', karte: 'klausur', stufe: 2, familie: 'waswaere', src: `${SRC} (S. 114, 117, 119)`,
    title: 'Klausur 7: Eine Angabe für das ganze Teil (3 P)',
    gen: () => ({ f: pick(PROFILE), r: pick([[1.6, 0.4], [3.2, 0.8], [6.3, 1.6]] as [number, number][]), o: ord(2) }),
    draw: (p) => profilstueck(p.f, `Ra ${fmt(p.r[0])}`, `Ra ${fmt(p.r[1])}`),
    loesungsbild: (p) => profilstueck(p.f, `Ra ${fmt(p.r[0])}`, `Ra ${fmt(p.r[1])}`, true),
    text: (p) => `Das ${p.f}-Stück wird überall spanend bearbeitet, höchstens ${ra(p.r[0])}. Später ändert der Kunde: Die Unterseite braucht jetzt ${ra(p.r[1])}.`,
    asks: (p) => {
      const A = ra(p.r[0]), F = ra(p.r[1]);
      return [
        wahl('a) Einfachste Angabe vor der Änderung', p.o[0], `ein Symbol mit ${A} beim Schriftfeld`, [[`ein Symbol mit ${A} an der grössten Fläche`, 'Ein Symbol an einer Fläche gilt nur für diese Fläche.'], [`der Text «${A}» in der Stückliste`, 'Ein Ra-Wert steht immer zusammen mit einem Symbol auf der Zeichnung.']]),
        wahl(`b) Was braucht es nach der Änderung?`, p.o[1], `${F} an die Unterseite und beim Schriftfeld (√)`, [[`${F} an die Unterseite, beim Schriftfeld nichts`, 'Die allgemeine Angabe muss auf die Abweichung hinweisen: mit einem Grundsymbol in Klammern.'], [`${F} beim Schriftfeld, an der Unterseite nichts`, 'So weiss niemand, welche Fläche feiner sein muss. Das Symbol gehört an die Fläche.']]),
        { k: `c) Für wie viele Flächen gilt jetzt noch ${A}?`, unit: 'Flächen', v: flaechen(p.f) - 1, d: 0, exakt: true },
      ];
    },
    fehler: (p) => [{ ask: 2, v: flaechen(p.f), msg: 'Das sind alle Flächen. Die Unterseite hat jetzt eine eigene Angabe.' }, { ask: 2, v: flaechen(p.f) - 3, msg: 'Zähle auch die Vorderseite und die Rückseite.' }],
    tipps: () => ['Wo steht eine Angabe, die für das ganze Teil gilt?', 'Das leere Symbol in Klammern sagt: Achtung, es gibt Abweichungen.', 'Fahre mit dem Finger der Kontur nach. Dazu kommen vorne und hinten.'],
    loesung: (p) => ['Formel ohne Zahlen: Anzahl = Seiten der Kontur + Vorder- und Rückseite − Unterseite', `a) Eine allgemeine Angabe beim Schriftfeld (oder neben der Positionsnummer): <b>${ra(p.r[0])}</b>.`, `b) ${ra(p.r[1])} mit Symbol an die Unterseite. Die allgemeine Angabe bekommt ein Grundsymbol in Klammern.`, `c) ${flaechen(p.f) - 2} + 2 − 1 = <b>${flaechen(p.f) - 1} Flächen</b>. Im Bild sind sie blau. Vorne und hinten zählen auch.`],
  }),

  task({
    id: 'obk8', karte: 'klausur', stufe: 2, familie: 'schaetzen', src: `${SRC} (S. 116); Normen-Auszug S. 94, Tab. 94/1`,
    title: 'Klausur 8: Verfahren und Rauheit (3 P)',
    gen: () => ({ r: pick([3.2, 1.6, 0.8]), o: ord(2) }),
    draw: () => verfahrenNA(),
    loesungsbild: (p) => verfahrenNA(p.r),
    text: () => 'Das Diagramm zeigt eine Auswahl aus dem Normen-Auszug. Ein Kästchen gehört immer zum Ra-Wert, der oben darüber steht.',
    asks: (p) => [
      { k: `a) Wie viele spanlose Verfahren im Bild erreichen ${ra(p.r)} bei normaler Werkstattpraxis?`, unit: 'Verfahren', v: spanlos(p.r).length, d: 0, exakt: true },
      wahl(`b) Eine Gleitfläche braucht ${ra(0.1)}. Welches Verfahren passt bei normaler Werkstattpraxis?`, p.o[0], 'Läppen', [['Honen', 'Honen erreicht normal Ra 0,8 bis 0,2. Ra 0,1 geht nur mit besonderer Sorgfalt.'], ['Umfangfräsen', 'Umfangfräsen erreicht normal Ra 6,3 bis 1,6. Das ist viel zu rau.'], ['Rund-Längsschleifen', 'Schleifen erreicht normal Ra 1,6 bis 0,4. Ra 0,1 geht nur mit besonderer Sorgfalt.']]),
      wahl(`c) Jemand will ${ra(0.1)} für alle Flächen, «damit es sicher gut ist». Was sagst du?`, p.o[1], 'So fein wie nötig, sonst wird es zu teuer', [['So fein wie möglich, das ist immer besser', 'Feine Flächen brauchen mehr Arbeitsgänge und mehr Zeit. Ohne Funktion ist das Geld verloren.'], ['So grob wie möglich, das ist immer billiger', 'Zu grob kostet auch: Das Teil funktioniert nicht oder verschleisst schnell.']]),
    ],
    fehler: (p) => [{ ask: 0, v: VERFAHREN_NA.filter((v) => normal(v, p.r)).length, msg: 'Du hast auch spanende Verfahren gezählt. Gefragt ist nur die obere Gruppe.' }],
    tipps: () => ['Suche zuerst die Spalte mit dem Ra-Wert. Zähle nur dunkle Balken.', 'Spanlos sind die Verfahren über der dicken Linie.', 'Je weiter rechts, desto feiner und teurer.'],
    loesung: (p) => ['Formel ohne Zahlen: Anzahl = dunkle Balken über der dicken Linie in der Spalte vom Ra-Wert', `a) ${spanlos(p.r).map((v) => v.n).join(', ')}: <b>${spanlos(p.r).length}</b>.`, 'b) Nur beim <b>Läppen</b> liegt der dunkle Balken bei Ra 0,1.', 'c) Oberflächenangaben machen die Fertigung wirtschaftlich: so fein wie nötig.', 'Die Werte sind Richtwerte. Im Tabellenbuch sind die Bereiche zum Teil etwas anders.'],
  }),

  task({
    id: 'obk9', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC} (S. 116)`,
    title: 'Klausur 9: Alte Zeichnung mit N-Klassen (2 P)',
    gen: () => ({ n: pick([[8, 6], [8, 5], [7, 5], [7, 4], [6, 4], [6, 3]] as [number, number][]) }),
    text: (p) => `Auf einer Zeichnung von 1975 steht N${p.n[0]} an einer Führungsbahn. Auf der neuen Zeichnung soll ${ra(RA_VON_N[p.n[1]])} stehen. Merkhilfe: N${p.n[0] === 6 ? 7 : 6} ist ${ra(p.n[0] === 6 ? 1.6 : 0.8)}.`,
    asks: (p) => [
      { k: `a) Welcher Ra-Wert gehört zu N${p.n[0]}?`, unit: 'µm', v: RA_VON_N[p.n[0]], d: 1, exakt: true },
      { k: 'b) Um welchen Faktor ist der neue Ra-Wert kleiner?', unit: '', v: RA_VON_N[p.n[0]] / RA_VON_N[p.n[1]], d: 0, exakt: true },
    ],
    fehler: (p) => [{ ask: 1, v: p.n[0] - p.n[1], msg: 'Das ist die Zahl der Klassen. Jede Klasse halbiert den Ra-Wert.' }],
    tipps: () => ['Eine Klasse höher heisst: Ra verdoppelt sich.', 'Eine Klasse tiefer heisst: Ra halbiert sich.', 'Teile den alten Ra-Wert durch den neuen.'],
    loesung: (p) => { const [a, b] = p.n, f = RA_VON_N[a] / RA_VON_N[b]; return ['Faktor = Ra alt : Ra neu', `a) N${a} = <b>${fmt(RA_VON_N[a])} µm</b>`, `b) ${fmt(RA_VON_N[a])} : ${fmt(RA_VON_N[b])} = <b>${fmt(f, 0)}</b>. Das sind ${a - b} Klassen (N${a} bis N${b}): ${Array(a - b).fill('2').join(' · ')} = ${fmt(f, 0)}.`, 'N-Klassen stehen nur noch auf alten Zeichnungen. Neu schreibt man den Ra-Wert.']; },
  }),

  task({
    id: 'obk10', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} (S. 120); Normen-Auszug S. 91, 93, 294; Tabellenbuch S. 102`,
    title: 'Klausur 10: Flächen an der Lagerstelle (3 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3]).slice(0, 3).sort((a, b) => a - b), o: ord(3) }),
    draw: () => lagerstelle(),
    text: () => 'Lagerstelle in einem Getriebe, halb und vereinfacht gezeichnet. Die Schraube ist weggelassen. Zwischen Gehäuse und Deckel liegt eine Flachdichtung (schwarz). Welche Angabe passt zu welcher Fläche? Jede Angabe passt nur einmal.',
    asks: (p) => p.i.map((x, n) => { const f = FLAECHE[x]; return wahl(`${'abc'[n]}) Fläche ${x + 1}: ${f.t}`, p.o[n].filter((q) => q < 4), ANGABE[f.r], ANGABE.filter((_, j) => j !== f.r).map((t): [string, string] => [t, `Das passt nicht. ${f.g}`])); }),
    tipps: () => ['Frage bei jeder Fläche: Berührt sie ein anderes Teil? Wie genau muss das sein?', 'Roh bleiben, plan bearbeiten, fein bearbeiten: Ordne von grob nach fein.', 'Nur gebohrte Löcher haben eine Sonderregel.'],
    loesung: (p) => p.i.map((x, n) => `${'abc'[n]}) Fläche ${x + 1}: <b>${ANGABE[FLAECHE[x].r]}</b>. ${FLAECHE[x].g}`),
  }),
];

export const KLAUSUR: Task[] = AUFGABEN.map(mitStart);

/** Rz, Gesamtfläche und Ra vom Dreieckprofil. Grundlinie 625 µm, Lr = 2500 µm. */
export function rechne(h: number[], v: number[]) {
  const A = (625 * [...h, ...v].reduce((a, b) => a + b, 0)) / 2;
  return { rz: Math.max(...h) + Math.max(...v), A, ra: A / 2500 };
}
/** Spanlose Verfahren, die den Ra-Wert bei normaler Werkstattpraxis erreichen. */
export function spanlos(r: number) { return VERFAHREN_NA.filter((v) => v.spanlos && normal(v, r)); }
