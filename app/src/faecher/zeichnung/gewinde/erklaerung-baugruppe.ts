// Bild-Erklärung Karte «Baugruppe»: gw15, gw16, gw50, gw51, gw54, gw55, gw59. Regeln: Normen-Auszug S. 83–84, Tabellenbuch S. 121.
// Leitgedanke: Das Aussengewinde verdeckt das Innengewinde. Volle Teile bleiben ungeschnitten, hohle nicht.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { EINSATZ_L, ROHR_FEHLER } from './aufgaben-rest';
import { baugruppe } from './bilder';
import { einsatz, rohr, type RohrFehler } from './bilder-rest';
import { verbindung, vorrichtung, type VerbindungFehler } from './bilder-schule';
import { gelb, gelbFeld, gelbKreis, pruefgang, ring, rohrAufbau, tab, verbAufbau } from './erklaerung-bilder';

const R1 = { resultat: true }, KLASSEN = ['5.8', '8.8', '10.9', '12.9'];

export const BAUGRUPPE: SchrittMap = {
  gw15: () => {
    const b: Bild = () => baugruppe();
    return E([
      ['Drei Teile, ein Schnitt. Geh der Schraube entlang von unten nach oben. Frag bei jeder Höhe: Was liegt ganz vorne?', b],
      ['a) Die Schraube liegt genau im Schnitt und ist trotzdem weiss. Das ist eine Regel: <b>Schrauben, Muttern und Scheiben schneidet man längs nicht.</b> Volle Teile zeigen innen nichts Neues.', gelbFeld(b, [304, 92, 336, 246], [292, 246, 348, 286])],
      ['b) Wo die Schraube steckt, siehst du nur sie. Ihr Aussengewinde verdeckt das Innengewinde. Du zeichnest es <b>nur dort, wo die Schraube es nicht verdeckt</b>: über dem Schraubenende.', ring(b, [320, 76, 34, 24])],
      ['c) Neben der Schraube ist in Teil 4 ein kleiner Spalt. Dort siehst du die Unterseite von Teil 5. Ihr Rand ist die Trennfuge: <b>Sie wird als Kante bis zur Schraube gezeichnet.</b>', ring(b, [302, 170, 14], [338, 170, 14])],
      ['Durch die Schraube hindurch geht die Fuge nicht, denn die Schraube liegt davor. Eine Strichlinie braucht es auch nicht. Verdecktes lässt man hier weg.', gelbFeld(b, [304, 150, 336, 190])],
    ]);
  },
  gw16: (p) => {
    const b: Bild = () => baugruppe({ fehler: p.f });
    return E([...pruefgang({
      start: ['Prüfe in dieser Reihenfolge: 1. Schraffur der Schraube, 2. Gewinde im Bereich der Schraube, 3. Trennfuge, 4. Schraffur der zwei Teile.', b],
      punkte: [
        { id: 'geschnitten', zeig: (x) => gelbFeld(x, [304, 188, 336, 246], [292, 246, 348, 286]), ok: 'Schraube: Sie ist weiss, also ungeschnitten. Richtig.', falsch: 'Schraube: Sie hat Linien wie ein geschnittenes Teil. Der Fehler: <b>Die Schraube ist schraffiert, sie müsste ungeschnitten sein.</b>' },
        { id: 'innen', zeig: (x) => gelb(x, [308, 92, 308, 170], [332, 92, 332, 170]), ok: '', falsch: 'Gewinde: In der Schraube laufen breite Linien weiter. Das ist das Kernloch. Der Fehler: <b>Das Innengewinde ist durch die Schraube hindurch gezeichnet.</b>' },
      ],
      fehler: p.f, bild: b, richtig: () => baugruppe(),
      schluss: p.f === 'geschnitten' ? 'Richtig: Die Schraube bleibt weiss. Volle Teile schneidet man längs nicht.' : 'Richtig: Im Bereich der Schraube siehst du nur ihr Aussengewinde, aussen breit und Kern schmal.',
    }),
    ['Der Rest stimmt: Die Trennfuge geht bis zur Schraube. Teil 4 und 5 sind verschieden schraffiert, weil es zwei Teile sind.', ring(gelbFeld(() => baugruppe(), [180, 30, 300, 165], [75, 175, 280, 285]), [302, 170, 14], [338, 170, 14])]]);
  },
  gw50: () => E([
    ['Schneide in Gedanken senkrecht durch die Mitte der Schraube. Klapp die vordere Hälfte weg. Was siehst du? Fang mit den grossen Teilen an.', () => vorrichtung()],
    ['Zeichne zuerst die Mittellinie, dann Platte (1) und Leiste (2). Dazwischen liegt die Trennfuge.', verbAufbau(1)],
    ['a) In der Leiste ist kein Gewinde. Die Schraube soll frei durchgehen. Das Loch ist darum grösser, <b>mit Spalt links und rechts der Schraube</b>. Oben kommt die Senkung für den Kopf.', verbAufbau(2)],
    ['c) Jetzt die Schraube. Sie verdeckt alles hinter sich. Im Spalt siehst du aber noch die Oberseite der Platte. Die Trennfuge geht <b>bis zum Aussendurchmesser der Schraube</b>.', ring(verbAufbau(3), [284, 190, 15], [356, 190, 15])],
    ['b) Die Schraube endet kurz vor der Unterseite. Darunter ist das Gewindeloch frei. Das Innengewinde siehst du <b>nur unter dem Schraubenende</b>: Kern breit, aussen schmal. Eine Bohrspitze gibt es nicht, das Loch geht durch.', verbAufbau(4)],
    ['d) Zuletzt die Schraffur: <b>1 und 2, in verschiedener Richtung</b>. Die Schraube bleibt weiss.', verbAufbau(5)],
    ['Vergleiche mit deiner Skizze: Spalt da? Fuge bis zur Schraube? Gewinde nur unten? Schraube weiss? Dazu gehören noch die Positionsnummern.', () => verbindung()],
  ]),
  gw51: (p) => {
    const f = p.f as VerbindungFehler, b: Bild = () => verbindung({ fehler: f });
    return E(pruefgang({
      start: ['Prüfe von aussen nach innen: 1. Schraffur der Platten, 2. Schraube, 3. Spalt, 4. Trennfuge, 5. Gewinde. Hör auf, wenn etwas nicht stimmt.', b],
      punkte: [
        { id: 'schraffur', zeig: (x) => gelbFeld(x, [185, 112, 275, 184], [185, 196, 285, 350]), ok: 'Platte und Leiste sind in verschiedener Richtung schraffiert. Richtig.', falsch: 'Beide Schraffuren laufen gleich. Es sieht aus wie ein einziges Teil. Der Fehler: <b>Platte und Leiste sind gleich schraffiert.</b>' },
        { id: 'geschnitten', zeig: (x) => gelbFeld(x, [268, 43, 372, 106], [288, 106, 352, 320]), ok: 'Die Schraube ist weiss, also ungeschnitten. Richtig.', falsch: 'Die Schraube hat Schraffurlinien. Volle Teile schneidet man längs aber nicht. Der Fehler: <b>Die Schraube ist schraffiert.</b>' },
        { id: 'spalt', zeig: (x) => ring(x, [284, 148, 16, 44], [356, 148, 16, 44]), ok: 'In der Leiste ist links und rechts der Schraube etwas Luft. Richtig.', falsch: 'In der Leiste liegt die Schraube direkt am Loch an. So könntest du sie kaum durchstecken. Der Fehler: <b>Die Durchgangsbohrung hat keinen Spalt zur Schraube.</b>' },
        { id: 'fuge', zeig: (x) => ring(x, [284, 190, 18], [356, 190, 18]), ok: 'Die Trennfuge läuft durch den Spalt bis zur Schraube. Richtig.', falsch: 'Im Spalt fehlt die Linie. Dort siehst du aber die Oberseite der Platte. Der Fehler: <b>Die Trennfuge endet schon am Rand der Bohrung.</b>' },
        { id: 'innen', zeig: (x) => gelb(x, [294, 190, 294, 326], [346, 190, 346, 326]), ok: '', falsch: 'In der Schraube laufen breite Linien bis zur Trennfuge hinauf. Das ist das Kernloch der Platte. Der Fehler: <b>Das Innengewinde geht sichtbar durch die Schraube.</b>' },
      ],
      fehler: f, bild: b, richtig: () => verbindung(),
      schluss: ({
        schraffur: 'Richtig: Zwei Teile, zwei Richtungen. Jetzt siehst du die Grenze sofort.', geschnitten: 'Richtig: Die Schraube bleibt weiss. So hebt sie sich von den Platten ab.',
        spalt: 'Richtig: Die Durchgangsbohrung ist grösser als die Schraube. Nur in der Platte gibt es keinen Spalt, dort greift das Gewinde.',
        fuge: 'Richtig: Die Linie geht bis zum Aussendurchmesser der Schraube. Erst dort ist sie verdeckt.', innen: 'Richtig: Im Bereich der Schraube zählt nur ihr Aussengewinde. Ihr Kern ist eine schmale Linie.',
      } as Record<VerbindungFehler, string>)[f],
    }));
  },
  gw54: () => E([
    ['Beide Teile sind hohl. Darum schneidest du beide auf. Überlege vor dem Zeichnen: Welches Gewinde liegt vorne, wenn sie verschraubt sind?', () => rohr({ ohneRohr: true, nummern: true })],
    ['b) Zeichne das Rohr zuerst ganz fertig. Es hat das Aussengewinde, und das geht immer vor. Also <b>Aussen-⌀ breit, Kern-⌀ schmal</b>.', rohrAufbau(1)],
    ['Zeichne dann die Muffe darum. Ihr Innengewinde siehst du nur noch links vom Rohr. Dort ist der Kern breit und der Aussen-⌀ schmal.', rohrAufbau(2)],
    ['a) Schraffiert wird, wo Material geschnitten ist: <b>die Muffe und die Rohrwand</b>. In der Mitte ist das Rohr leer. Nimm zwei Richtungen.', rohrAufbau(3)],
    ['c) Das Rohr füllt das Gewinde der Muffe aus. Beide Schraffuren treffen sich an der breiten Linie. Die Muffe geht also <b>bis zum Aussen-⌀ des Rohrs</b>. Ein Spalt gehört nicht dazwischen.', gelb(rohrAufbau(4), [170, 86, 290, 86], [170, 214, 290, 214])],
    ['d) A–A schneidet dort, wo das Rohr steckt. Also wieder Aussengewinde: <b>Aussen-⌀ voll, Kern-⌀ als ¾-Kreis</b>. Umgekehrt wäre es nur bei der leeren Muffe.', gelbKreis(rohrAufbau(4), [520, 150, 56, true])],
    ['Vergleiche mit deiner Skizze: zwei Schraffuren? Muffengewinde nur links vom Rohr? In A–A ein offener Kreis?', () => rohr({ nummern: true })],
  ]),
  gw55: (p) => {
    const f = p.f as RohrFehler, b: Bild = () => rohr({ fehler: f }), wand = (x: Bild): Bild => gelbFeld(x, [160, 118, 360, 140], [160, 224, 360, 246]);
    return E(pruefgang({
      start: ['Prüfe zuerst die Flächen, dann die Linien, zuletzt A–A. 1. Ist die Rohrwand schraffiert? 2. Richtungen? 3. Wie weit? 4. Linienbreiten? 5. Kreise?', b],
      punkte: [
        { id: 'rohrleer', zeig: wand, ok: 'Die Rohrwand hat eine Schraffur. Richtig, das Rohr ist hohl und geschnitten.', falsch: `Die Rohrwand ist weiss. Weiss bleiben nur volle Teile wie Schrauben. Das Rohr ist hohl. Der Fehler: <b>${ROHR_FEHLER.rohrleer[0]}</b>` },
        { id: 'gleich', zeig: (x) => gelbFeld(x, [160, 82, 290, 117], [160, 118, 360, 140]), ok: 'Rohr und Muffe sind verschieden schraffiert. Richtig.', falsch: `Beide Schraffuren laufen gleich weiter. Du siehst nicht, wo das Rohr anfängt. Der Fehler: <b>${ROHR_FEHLER.gleich[0]}</b>` },
        { id: 'kern', zeig: (x) => gelbFeld(x, [160, 117, 360, 127], [160, 237, 360, 247]), ok: 'Die Schraffur vom Rohr geht über die schmale Linie bis zur breiten. Richtig.', falsch: `Zwischen den zwei Gewindelinien ist es weiss. Dort sind aber die Zähne vom Rohr. Der Fehler: <b>${ROHR_FEHLER.kern[0]}</b>` },
        { id: 'muffevor', zeig: (x) => gelb(x, [160, 126, 290, 126], [160, 238, 290, 238]), ok: 'Im verschraubten Teil ist der Aussen-⌀ breit und der Kern schmal. Richtig.', falsch: `Beide Gewindelinien sind breit. Der Kern ist aber der Gewindegrund, und der ist schmal. Der Fehler: <b>${ROHR_FEHLER.muffevor[0]}</b>` },
        { id: 'stirn', zeig: (x) => gelbKreis(x, [510, 182, 56, true]), ok: '', falsch: `In A–A geht der schmale Kreis ganz herum. Der Gewindegrund bleibt aber immer ein Stück offen. Der Fehler: <b>${ROHR_FEHLER.stirn[0]}</b>` },
      ],
      fehler: f, bild: b, richtig: () => rohr(),
      schluss: ({
        rohrleer: 'Richtig: Die Rohrwand ist schraffiert, nur das Loch in der Mitte bleibt weiss.', gleich: 'Richtig: Zwei Teile, zwei Schraffuren. Die Grenze liegt am Aussen-⌀ vom Rohr.',
        kern: 'Richtig: Die Schraffur füllt auch die Zähne, bis zur breiten Linie aussen.', muffevor: 'Richtig: Das Aussengewinde vom Rohr geht vor. Der Kern ist eine schmale Linie.', stirn: 'Richtig: Der schmale Kreis ist ein ¾-Kreis, oben rechts offen.',
      } as Record<RohrFehler, string>)[f],
    }));
  },
  gw59: (p) => {
    const z = EINSATZ_L[p.i], f = fmt(z.f[p.j]), b: Bild = () => einsatz({ m: 10, l: 15, nur: true }), v: Bild = () => einsatz({ m: 10, l: p.l });
    const T = (c?: number) => tab('Nennlänge des Einsatzes', [['Schraube', ...KLASSEN], ['L₁', ...z.f.map((x) => `${fmt(x)} · d`)]], [130, 105, 105, 105, 105], c === undefined ? undefined : [1, c]);
    return E([
      [gegGes(`M10, R_m = ${p.rm} N/mm², Schraube ${KLASSEN[p.j]}`, 'Nennlänge L₁, dazu Zweck und Darstellung'), b],
      ['Zwei Dinge bestimmen die Länge. Ein weiches Werkstück braucht mehr Gänge. Eine starke Schraube zieht mehr, also auch mehr Gänge.', T()],
      [`a) Der Wert ${p.rm} liegt im Bereich «${z.rm}», diese Zeile gilt. Geh zur Spalte ${KLASSEN[p.j]}. Dort steht der Faktor ${f}.`, T(p.j + 1)],
      [`Der Faktor gilt mal Durchmesser: ${eq(`L₁ = ${f} · 10 mm = ${l(`${p.l} mm`)}`)} Prüfe am Schluss: Kürzer als 1 · d = 10 mm darf er nie sein. Das Bild zeigt nur das Beispiel mit 15 mm.`, mitZeilen(gelb(b, [316, 162, 316, 292]), [`L₁ = ${f} · 10 = ${p.l} mm`], R1)],
      ['b) Aluminium ist weich. Ein Gewinde darin reisst leicht aus. Der Stahldraht verteilt die Kraft auf eine grössere Bohrung: <b>haltbares Gewinde in weichem Werkstoff</b>. Abdichten kann er nicht.', gelbFeld(b, [224, 162, 240, 292], [300, 162, 316, 292])],
      ['c) Jede Windung zu zeichnen, wäre viel Arbeit ohne Nutzen. Du zeichnest ihn <b>vereinfacht, als Hülse mit enger Schraffur</b>. Er ist ein eigenes Teil, also eine eigene Schraffur.', ring(b, [232, 227, 20, 70], [308, 227, 20, 70])],
      ['d) Oben darf nichts vorstehen, sonst liegt das andere Teil schief auf. Das Ende liegt <b>0,4 bis 1,1 mm unter der Oberfläche</b>.', gelbFeld(b, [224, 150, 316, 162])],
      ['e) Mit Schraube gilt die gleiche Regel wie immer: Aussen verdeckt innen. Du zeichnest <b>die Linien des Aussengewindes der Schraube</b>.', gelbFeld(v, [442, 122, 518, 274])],
    ]);
  },
};
