// Probeklausur «Dichtungen» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Wissensfragen genau entlang MW 4.10 (S. 189–198), in der Reihenfolge des Buchs. Eigene Worte.
// Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { mischen, pick } from '../../../core/zahl';
import { DIN3760 } from '../../zeichnung/normteile/tabellen';
import { ord, RF, W } from '../hilfe';
import { DYN, DYNS, LOS, LOSE, STAT, STATISCH, type Dyn } from './aufgaben';
import * as B from './bilder';
import type { Los, Statisch } from './bilder';

const SRC = 'Probeklausur Dichtungen (Stil Klausur, nach Machine World 4.10)';
type X = [string, string];
type A3 = [string, boolean, string][];

/** n zufällige Aussagen, mindestens eine richtige und eine falsche. */
const ausw = (a: A3, n: number) => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, n);
    const w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < n) return idx;
  }
};
const rfListe = (a: A3, idx: number[], start = 0) => idx.map((i, n) => RF(`${'abcdef'[start + n]}) ${a[i][0]}`, a[i][1], a[i][2]));
const rfLoesung = (a: A3, idx: number[], start = 0) => idx.map((i, n) => `${'abcdef'[start + n]}) ${a[i][1] ? 'Richtig' : 'Falsch'}: ${a[i][0]} ${a[i][2]}`);

/** Einteilung (MW S. 190). */
const EIN: A3 = [
  ['Der Faltenbalg zählt zu den dynamischen Dichtungen für Längsbewegung.', true, 'Er sitzt über einer Stange, die hin und her fährt.'],
  ['Die Labyrinthdichtung ist eine Berührungsdichtung.', false, 'Sie ist berührungslos. Es bleibt immer ein enger Spalt.'],
  ['Die Stopfbuchse steht bei der Längs- und bei der Drehbewegung.', true, 'Sie dichtet gleitende Stangen und drehende Wellen.'],
  ['Der V-Ring ist eine statische Dichtung.', false, 'Der V-Ring dreht mit der Welle. Er gehört zu den dynamischen Dichtungen für Drehbewegung.'],
  ['Dichtungsmittel zählen zu den statischen Dichtungen.', true, 'Sie füllen Ritzen zwischen ruhenden Flächen.'],
  ['Der Kolbenring dichtet vor allem drehende Wellen ab.', false, 'Der Kolbenring gehört zur Längsbewegung: Der Kolben fährt hin und her.'],
  ['Statische und dynamische Dichtungen sind beides Berührungsdichtungen.', true, 'Beide liegen am Gegenstück an. Ohne Berührung dichten nur Labyrinth-, Spalt- und Rillendichtung.'],
];
const GRUPPE_ERKL: Record<string, string> = {
  'ruhend (statisch)': 'Ruhend: Die Teile bewegen sich nicht gegeneinander.',
  'bewegt, längs': 'Längs bewegt: an Kolben und Stangen, die hin und her fahren.',
  'bewegt, drehend': 'Drehend bewegt: an Wellen.',
  berührungslos: 'Berührungslos: Es bleibt ein enger Spalt, nichts schleift.',
};

/** Kurzzeichen der Kunststoffe (MW Aufgabe 4.10.1). */
const KURZ: Record<string, string> = {
  PUR: 'Polyurethan',
  NBR: 'Acrylnitril-Butadien-Kautschuk',
  EPDM: 'Ethylen-Propylen-Dien-Kautschuk',
  SBR: 'Styrol-Butadien-Kautschuk',
};

/** Statische Abdichtungen: Merkmal nach Buch (MW S. 191). */
const STAT_MERK: Record<Statisch, string> = {
  flach: 'weiches Teil, über die ganze Breite der Dichtfläche verspannt',
  profil: 'schmaler Ring in einer Nut, meist als O-Ring ausgeführt',
  mittel: 'füllt komplexe Konturen und auch kleinste Ritzen aus',
  balg: 'schützt bewegliche Bauteile vor äusseren Einflüssen',
  schneid: 'wird beim Anziehen in das Rohr gedrückt und schneidet ein',
};

/** Dynamische Berührungsdichtungen (MW S. 192). */
const DYN_NAME: Record<Dyn, X> = {
  stopf: ['Stopfbuchse', 'Sie hat mehrere Packungsringe und eine Brille, die sie presst.'],
  manschette: ['Manschette', 'Sie hat eine biegsame Lippe mit Ringfeder.'],
  ptfe: ['Kolbendichtung', 'Hier liegen zwei Ringe übereinander: ein Dichtring und ein O-Ring als Vorspannung.'],
  oring: ['O-Ring', 'Das ist ein einzelner runder Ring in der Nut.'],
};
const DYN_AUS: A3 = [
  ['Dynamische Dichtungen sollen bei Dreh- oder Hubbewegung gut dichten und dabei wenig Reibung machen.', true, 'Das ist die Grundforderung an bewegte Dichtungen.'],
  ['Stopfbuchsen (Packungen) kann man auch bei erhöhten Temperaturen einsetzen, z. B. bei Dampf.', true, 'Die Packungen aus Grafit oder PTFE vertragen Hitze.'],
  ['Stopfbuchsen darf man bei heissem Dampf nicht einsetzen.', false, 'Gerade bei erhöhten Temperaturen, z. B. Dampf, setzt man Stopfbuchsen ein.'],
  ['Manschetten setzt man vor allem in der Hydraulik und Pneumatik ein.', true, 'Eine Ringfeder presst die Manschette zuverlässig an die Dichtfläche.'],
  ['Bei der Manschette presst eine Brille die Dichtung an die Dichtfläche.', false, 'Bei der Manschette ist es eine Ringfeder. Die Brille gehört zur Stopfbuchse.'],
  ['Bei der Kolbendichtung dient der O-Ring vor allem als Vorspannelement für den Dichtring.', true, 'Er drückt den Dichtring an die Wand und dichtet zusätzlich ab.'],
  ['Bei der Kolbendichtung ist der äussere Dichtring aus Gummi, damit er gut haftet.', false, 'Er ist aus Kunststoff, damit die Reibung möglichst klein ist.'],
  ['Der O-Ring eignet sich gut für schnelle Bewegungen.', false, 'Der O-Ring darf nur für langsame Bewegungen eingesetzt werden.'],
  ['Für die Montage eines O-Rings braucht die Welle eine Fase von 20°. Sonst nimmt man eine Montagehülse.', true, 'So steht es im Wissenswert-Kasten.'],
  ['Für die Montage eines O-Rings braucht die Welle eine Fase von 45°.', false, 'Das Buch verlangt eine Fase von 20°. Sonst braucht es eine Montagehülse.'],
];

/** Berührungsfreie Dichtungen: Einsatz nach Buch (MW S. 194–195). */
const LOS_EINS: Record<Los, string> = {
  spalt: 'Ventilatoren, kleine Elektromotoren',
  rille: 'Spindeln von Werkzeugmaschinen',
  lamellen: 'Seilrollen, Kranrollen, Laufräder',
  labyrinth: 'Turbinen, Zementanlagen, Güterzüge',
};

export const KLAUSUR: Task[] = [
  // 1) Grundlagen (2 P), MW 4.10.1
  task({
    id: 'dik1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Was sind Dichtungen? (2 P)',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.lagerstelle({ text: true }),
    text: () => 'a) Definieren Sie den Begriff Dichtung. b) Nennen Sie die Eigenschaften, die eine Dichtung haben muss.',
    asks: (p) => [
      W('a) Dichtungen sind', p.o[0], 'raumabgrenzende Maschinenelemente zum Abdichten fester, flüssiger und gasförmiger Stoffe', [
        ['raumabgrenzende Maschinenelemente zum Abdichten nur flüssiger und gasförmiger Stoffe', 'Auch feste Stoffe gehören dazu, z. B. Staub und Späne.'],
        ['kraftübertragende Maschinenelemente zum Verbinden ruhender und bewegter Bauteile', 'Kräfte übertragen Verbindungselemente wie Schrauben. Dichtungen grenzen Räume ab.'],
        ['führende Maschinenelemente zum Lagern drehender und gleitender Wellen und Stangen', 'Führen und Lagern ist die Aufgabe von Lagern und Führungen.'],
      ]),
      W('b) Eigenschaften', p.o[1], 'beständig gegen Chemikalien, Temperatur und Alterung, verformbar, verschleissfest', [
        ['beständig gegen Chemikalien, Temperatur und Alterung, starr, verschleissfest', 'Eine Dichtung muss plastisch oder elastisch verformbar sein. Nur so passt sie sich an.'],
        ['beständig gegen Chemikalien, Temperatur und Alterung, verformbar, saugfähig', 'Eine Dichtung soll nichts aufsaugen. Sonst quillt sie oder lässt das Medium durch.'],
        ['elektrisch leitend, hart und formstabil, gut wärmeleitend, verschleissfest', 'Hart und formstabil passt nicht. Die Dichtung muss sich den Unebenheiten anpassen.'],
      ]),
    ],
    tipps: () => ['Eine Dichtung trennt zwei Räume voneinander.', 'Was kann alles aus einer Maschine hinaus oder hinein? Flüssig, gasförmig und fest.', 'Die Dichtung muss sich an raue Flächen anschmiegen.'],
    loesung: () => [
      'a) Dichtungen sind raumabgrenzende Maschinenelemente zur Abdichtung fester, flüssiger und gasförmiger Stoffe.',
      'b) Eigenschaften: chemikalien-, temperatur- und alterungsbeständig, plastisch oder elastisch verformbar, verschleissfest. Bei dynamischen Dichtungen soll zudem die Reibung möglichst klein sein.',
      'Beispiele aus dem Buch: Faltenbalg am Gelenkbus, Flaschenverschluss, viele Dichtungsarten in einer Kamera.',
    ],
  }),

  // 2) Einteilung (2 P), MW S. 190
  task({
    id: 'dik2', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 2: Einteilung der Dichtungen (2 P)',
    gen: () => ({ x: pick(Object.keys(B.GRUPPEN)), r: pick([...EIN.keys()]), o: ord(4) }),
    draw: (p) => B.uebersicht(p.x),
    text: () => 'Die Übersicht zeigt die Einteilung der Dichtungen. a) Wie heisst die Gruppe mit dem Fragezeichen? b) Ist die Aussage richtig oder falsch?',
    asks: (p) => [
      W('a) Name der Gruppe', p.o[0], p.x, Object.keys(GRUPPE_ERKL).filter((y) => y !== p.x).map((y) => [y, GRUPPE_ERKL[y]] as X)),
      ...rfListe(EIN, [p.r], 1),
    ],
    tipps: () => ['Zuerst fragen: Berührt die Dichtung das Gegenstück?', 'Dann fragen: Bewegt sich etwas? Längs oder drehend?', 'Lies die Beispiele rechts neben dem Fragezeichen.'],
    loesung: (p) => [
      `a) Gesucht ist <b>${p.x}</b>: ${B.GRUPPEN[p.x].join(' ')}.`,
      ...rfLoesung(EIN, [p.r], 1),
      'Einteilung nach Buch: Berührungsdichtungen (statisch: Flachdichtung, Profildichtung, Dichtungsmittel; dynamisch längs: Kolbenring, Stopfbuchse, Faltenbalg; dynamisch drehend: Radial-Wellendichtring, Stopfbuchse, V-Ring) und berührungslose Dichtungen (Labyrinth-, Spalt-, Rillendichtung).',
    ],
    loesungsbild: () => B.uebersicht(),
  }),

  // 3) Verwendung und Werkstoffe (3 P), MW S. 190, Aufgabe 4.10.1
  task({
    id: 'dik3', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 3: Verwendung und Werkstoffe (3 P)',
    gen: () => ({ k: mischen(Object.keys(KURZ)).slice(0, 2), o: ord(4, 4, 4) }),
    draw: () => B.ringe(Object.keys(KURZ)),
    text: (p) => `a) Nennen Sie, wofür man Dichtungen verwendet. Für welchen Kunststoff steht die Abkürzung b) ${p.k[0]}, c) ${p.k[1]}?`,
    asks: (p) => [
      W('a) Verwendung', p.o[0], 'Räume mit verschiedenem Druck trennen, Fremdstoffe abhalten, Schmier- und Betriebsstoffe drin halten', [
        ['Räume mit verschiedenem Druck verbinden, Fremdstoffe abhalten, Schmier- und Betriebsstoffe drin halten', 'Dichtungen schliessen Räume mit verschiedenem Druck voneinander ab. Sie verbinden sie nicht.'],
        ['Räume mit verschiedenem Druck trennen, Wellen führen, Lagerkräfte und Stösse der Welle aufnehmen', 'Führen und Kräfte aufnehmen machen Lager. Dichtungen tragen keine Last.'],
        ['Räume mit verschiedenem Druck trennen, Fremdstoffe abhalten, Wärme ableiten und Lager kühlen', 'Kühlen ist keine Aufgabe der Dichtung. Sie soll Schmier- und Betriebsstoffe drin halten.'],
      ]),
      ...p.k.map((k: string, i: number) => W(`${'bc'[i]}) ${k}`, p.o[i + 1], KURZ[k], Object.keys(KURZ).filter((x) => x !== k).map((x) => [KURZ[x], `Das ist ${x}.`] as X))),
    ],
    tipps: () => ['Was darf nicht hinaus, was darf nicht hinein? Und was ist mit verschiedenen Drücken?', 'Das R am Schluss (NBR, SBR) steht für Rubber, also Kautschuk.', 'N = Nitril, S = Styrol, E und P = Ethylen und Propylen.'],
    loesung: () => [
      'a) Dichtungen schliessen Räume mit unterschiedlichem Druck voneinander ab. Sie verhindern das Eindringen von Fremdstoffen. Sie schützen vor dem Verlust von Schmierstoffen. Sie verhindern das Austreten von Betriebsstoffen.',
      ...Object.entries(KURZ).map(([k, n]) => `${k} = ${n}.`),
      'Werkstoffe nach Buch: Kunststoffe (PTFE, Silikon, Elastomere, PUR, z. B. NBR, EPDM, SBR), Metalle (weicher Stahl, Kupfer, Blei), Grafit, Dichtungspasten, Filz. Der Werkstoff muss sich den Unebenheiten der Dichtfläche anpassen.',
    ],
  }),

  // 4) Statische Abdichtungen (4 P), MW 4.10.2, Aufgabe 4.10.2
  task({
    id: 'dik4', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 4: Statische Abdichtungen (4 P)',
    gen: () => ({ a: pick(STATISCH), o: ord(4, 4, 3, 4) }),
    draw: (p) => B.statisch(p.a),
    text: () => 'Das Bild zeigt eine statische Abdichtung. a) Benennen Sie sie. b) Beschreiben Sie ihre Wirkung. c) Ergänzen Sie einen geeigneten Werkstoff. d) Warum dichtet eine Profildichtung besser als eine Flachdichtung?',
    asks: (p) => {
      const a: Statisch = p.a, R = STATISCH.filter((x) => x !== a), i = STATISCH.indexOf(a), drei = [0, 1, 2].map((k) => R[(i + k) % R.length]);
      return [
        W('a) Name', p.o[0], STAT[a].name, drei.map((x) => [STAT[x].name, `${STAT[x].name}: ${STAT_MERK[x]}.`] as X)),
        W('b) Wirkung', p.o[1], STAT_MERK[a], drei.map((x) => [STAT_MERK[x], `Das gilt für die ${STAT[x].name}.`] as X)),
        W('c) Werkstoff', p.o[2], STAT[a].werk, STAT[a].werkF),
        W('d) Profil statt flach', p.o[3], 'höhere Flächenpressung auf der schmalen Dichtfläche', [
          ['grössere Dichtfläche über die ganze Breite des Flansches', 'Umgekehrt. Die Fläche ist kleiner, darum steigt die Pressung.'],
          ['weicherer Werkstoff als bei der Flachdichtung des Flansches', 'Nicht der Werkstoff entscheidet, sondern die Pressung auf der Fläche.'],
          ['kleinere Schraubenkraft auf den Schrauben des Flansches', 'Weniger Kraft gäbe weniger Pressung und eine schlechtere Dichtung.'],
        ]),
      ];
    },
    tipps: () => ['Suche das Teil mit anderer Schraffur zwischen den zwei Hauptteilen.', 'Scheibe, runder Ring, Film, Balg oder Keilring?', 'Flächenpressung = Kraft : Fläche. Was passiert bei kleinerer Fläche?'],
    loesung: (p) => [
      `a) <b>${STAT[p.a as Statisch].name}</b>. b) ${STAT_MERK[p.a as Statisch]}. c) Werkstoff z. B.: ${STAT[p.a as Statisch].werk}.`,
      'Grundsatz: An ruhenden Flächen passt sich der Dichtungswerkstoff den Unebenheiten an.',
      'Flachdichtung: Ein weiches Dichtelement (Scheibe, Ring, Rahmen) wird zwischen den Dichtflächen verspannt. Profildichtung: meist O-Ring, auch andere Querschnitte, z. B. für Fensterrahmen. Dichtungsmittel: füllen Konturen und kleinste Ritzen. Faltenbalg: schützt bewegliche Teile vor äusseren Einflüssen. Schneidring: Die Überwurfmutter drückt ihn über den Kegel ins Rohr, er schneidet sich ein.',
      'd) Wissenswert: Die Profildichtung dichtet durch die höhere Flächenpressung besser als die Flachdichtung.',
    ],
  }),

  // 5) Dynamische Berührungsdichtungen (3 P), MW 4.10.3, Aufgabe 4.10.3
  task({
    id: 'dik5', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 5: Dynamische Berührungsdichtungen (3 P)',
    gen: () => ({ a: pick(DYNS), r: ausw(DYN_AUS, 2), o: ord(4) }),
    draw: (p) => DYN[p.a as Dyn].bild(),
    text: () => 'a) Benennen Sie die Dichtung im Bild. b) und c) Sind die Aussagen richtig oder falsch? Begründen Sie.',
    asks: (p) => [
      W('a) Name', p.o[0], DYN_NAME[p.a as Dyn][0], DYNS.filter((x) => x !== p.a).map((x) => DYN_NAME[x])),
      ...rfListe(DYN_AUS, p.r, 1),
    ],
    tipps: () => ['Zähle die Dichtteile: ein Ring, zwei Ringe, eine Lippe oder viele Ringe?', 'Ringfeder = Manschette, Brille = Stopfbuchse.', 'An der Gleitfläche braucht es wenig Reibung.'],
    loesung: (p) => [
      `a) <b>${DYN_NAME[p.a as Dyn][0]}</b>. Werkstoff z. B.: ${DYN[p.a as Dyn].werk}.`,
      ...rfLoesung(DYN_AUS, p.r, 1),
      'Merke: Stopfbuchse auch für Dampf. Manschette in Hydraulik und Pneumatik, Ringfeder presst an. Kolbendichtung: Dichtring aus Kunststoff, O-Ring als Vorspannelement. O-Ring nur langsam bewegt, Fase 20° oder Montagehülse.',
    ],
  }),

  // 6) Radial-Wellendichtring (4 P), MW S. 193
  task({
    id: 'dik6', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 6: Radial-Wellendichtring (4 P)',
    gen: () => ({ as: pick([true, false]), t: pick([0, 1, 2, 3]), m: pick(['montage', 'tausch']), o: ord(4, 4, 3, 4) }),
    draw: (p) => B.rwdr({ as: p.as, nummern: true }),
    text: (p) => `a) Wofür verwendet man Radial-Wellendichtringe? b) Benennen Sie Teil ${p.t + 1}. c) Welche Form zeigt das Bild? d) ${p.m === 'montage' ? 'Die Welle hat keine Anschrägung und keine Rundung. Was braucht es für die Montage?' : 'Worauf muss man beim Austausch achten?'}`,
    asks: (p) => {
      const T = B.RWDR_TEILE;
      const A: X = ['Form A: ohne Schutzlippe', 'Form A hat keine zweite Lippe aussen. Hier ist eine Schutzlippe zu sehen.'];
      const AS: X = ['Form AS: mit Schutzlippe gegen Schmutz', 'Form AS hätte aussen eine zweite, kleine Lippe. Hier fehlt sie.'];
      return [
        W('a) Verwendung', p.o[0], 'drehende Wellen bei kleinen Druckunterschieden', [
          ['drehende Wellen bei grossen Druckunterschieden', 'Nur bei kleinen Druckunterschieden. Hoher Druck würde die Lippe wegdrücken.'],
          ['gleitende Stangen bei kleinen Druckunterschieden', 'Für Hubbewegungen ist er nicht geeignet. Dort nimmt man Nutringe.'],
          ['ruhende Deckel bei kleinen Druckunterschieden', 'Ruhende Teile dichtet man mit Flach- oder Profildichtungen.'],
        ]),
        W(`b) Teil ${p.t + 1}`, p.o[1], T[p.t], [1, 2, 3].map((d) => (p.t + d) % 5).map((x) => [T[x], x === 4 && !p.as ? 'Die Schutzlippe gibt es nur bei Form AS.' : `Das ist Teil ${x + 1}.`] as X)),
        W('c) Form', p.o[2], p.as ? AS[0] : A[0], [p.as ? A : AS, ['Form AS: mit zweiter Zugfeder aussen', 'Die Schutzlippe hat keine Feder. Der Ring hat nur eine Zugfeder.']]),
        p.m === 'montage'
          ? W('d) Montage', p.o[3], 'eine Montagehülse über das Wellenende', [
            ['einen Distanzring hinter den Dichtring', 'Der Distanzring braucht man beim Austausch, wegen der alten Laufspur.'],
            ['eine stärkere Zugfeder in die Dichtlippe', 'Die Lippe würde an der scharfen Kante trotzdem verletzt.'],
            ['einen Hammer zum Auftreiben des Rings', 'So wird die Lippe an der Kante erst recht zerschnitten.'],
          ])
          : W('d) Austausch', p.o[3], 'Die Lippe darf nicht auf der alten Laufspur laufen.', [
            ['Die Lippe muss genau auf der alten Laufspur laufen.', 'Auf der alten Spur ist der neue Ring in kürzester Zeit wieder defekt.'],
            ['Die Zugfeder muss vor dem Einbau entfernt werden.', 'Ohne Feder liegt die Lippe nicht mehr satt an der Welle.'],
            ['Der neue Ring muss verkehrt herum eingebaut werden.', 'Lippe und Feder zeigen immer zum Öl.'],
          ]),
      ];
    },
    tipps: () => ['Radial heisst: Die Lippe drückt rundherum auf die Welle.', 'Der kleine Kreis ist die Feder im Schnitt.', 'Form AS: S wie Schutz vor Schmutz.'],
    loesung: (p) => [
      'a) Der Radial-Wellendichtring dichtet drehende Wellen bei kleinen Druckunterschieden ab. Die Dichtlippe verhindert, dass Schmiermittel austritt.',
      `b) ${B.RWDR_TEILE.slice(0, p.as ? 5 : 4).map((t, i) => `${i + 1} ${t}`).join(', ')}.`,
      `c) ${p.as ? 'Form AS: Die zusätzliche Schutzlippe verhindert, dass Schmutz von aussen eindringt.' : 'Form A: ohne Schutzlippe.'}`,
      'd) Montage: Hat die Welle keine Anschrägung oder Rundung, braucht es eine Montagehülse. Kante an der Welle 15° bis 30°, gerundet und poliert. Austausch: Die Dichtlippe darf nicht auf der alten Laufspur laufen, sonst ist die Dichtung schnell wieder defekt. Abhilfe: Distanzring.',
    ],
    loesungsbild: (p) => (p.m === 'montage' ? B.montage(true) : B.rwdr({ spur: 'distanz', text: false })),
  }),

  // 7) Gleitringdichtung, Nutring und Abstreifer (2 P), MW S. 194
  task({
    id: 'dik7', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 7: Gleitring, Nutring und Abstreifer (2 P)',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.gleitring(),
    text: () => 'a) Wann setzt man Gleitringdichtungen (Bild) ein? b) Wo setzt man Nutringe und Abstreifer ein, und was tun sie?',
    asks: (p) => [
      W('a) Gleitringdichtung', p.o[0], 'bei mittleren und hohen Drücken, Umfangsgeschwindigkeit kleiner als beim RWDR', [
        ['bei kleinen Druckunterschieden, Umfangsgeschwindigkeit grösser als beim RWDR', 'Umgekehrt. Kleine Druckunterschiede sind der Bereich des Radial-Wellendichtrings.'],
        ['bei mittleren und hohen Drücken, Umfangsgeschwindigkeit grösser als beim RWDR', 'Der Druck stimmt. Die Umfangsgeschwindigkeit darf aber nicht so gross sein wie beim RWDR.'],
        ['bei Hubbewegungen an Kolbenstangen, Umfangsgeschwindigkeit gleich wie beim RWDR', 'An Kolbenstangen dichten Nutringe. Die Gleitringdichtung sitzt an drehenden Wellen.'],
      ]),
      W('b) Nutring und Abstreifer', p.o[1], 'an Kolbenstangen von Zylindern: Druck abdichten, Schmutz abhalten', [
        ['an drehenden Wellen von Getrieben: Druck abdichten, Schmutz abhalten', 'Drehende Wellen dichtet man mit RWDR oder Gleitring. Nutringe sitzen an Kolbenstangen.'],
        ['an Kolbenstangen von Zylindern: Stange führen, Querkräfte aufnehmen', 'Führen ist Aufgabe einer Führungsbuchse. Nutring und Abstreifer dichten.'],
        ['an Rohrflanschen von Leitungen: Druck abdichten, Schmutz abhalten', 'Am ruhenden Flansch nimmt man Flach- oder Profildichtungen.'],
      ]),
    ],
    tipps: () => ['Die Feder presst den Gleitring stark an. Das hält Druck aus.', 'Nutring: Die Nut zeigt zum Druck. Abstreifer: ganz aussen.'],
    loesung: () => [
      'a) Gleitringdichtungen verwendet man bei mittleren und hohen Drücken. Sie halten Schmutz ab oder verhindern, dass Schmiermittel abfliesst. Die Umfangsgeschwindigkeit darf nicht so gross sein wie beim Radial-Wellendichtring.',
      `Teile: ${B.GLEIT_TEILE.join(', ')}. Der Gleitring dreht mit der Welle, der Gegenring steht still.`,
      'b) Nutringe und Abstreifer verwendet man an Kolbenstangen von Zylindern. Sie verhindern das Eindringen von Schmutz und dichten den Druck zuverlässig ab.',
    ],
    loesungsbild: () => B.nutring(true, true),
  }),

  // 8) Berührungsfreie Dichtungen (3 P), MW S. 194–195
  task({
    id: 'dik8', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 8: Berührungsfreie Dichtungen (3 P)',
    gen: () => ({ a: pick(LOSE), o: ord(4, 4, 4) }),
    draw: (p) => B.los(p.a),
    text: () => 'Gelb ist Fett. a) Benennen Sie die Dichtung. b) Warum ist bei berührungsfreien Dichtungen kein Druckunterschied zulässig? c) Nennen Sie ein Einsatzbeispiel aus dem Buch.',
    asks: (p) => [
      W('a) Name', p.o[0], LOS[p.a as Los].name, LOSE.filter((x) => x !== p.a).map((x) => [LOS[x].name, `Merkmal: ${LOS[x].merk}.`] as X)),
      W('b) Kein Druckunterschied, weil', p.o[1], 'der Spalt mit Fett gefüllt ist und der Druck es hinausschiebt', [
        ['der Spalt mit Öl gefüllt ist und der Druck es zum Verdampfen bringt', 'Der Spalt ist mit Fett gefüllt. Druck schiebt es hinaus, er lässt es nicht verdampfen.'],
        ['die Teile sich berühren und der Druck die Reibung stark erhöht', 'Bei diesen Dichtungen berührt sich nichts. Es bleibt ein Spalt.'],
        ['der Spalt mit Fett gefüllt ist und der Druck es hart werden lässt', 'Druck macht Fett nicht hart. Er drückt es aus dem Spalt.'],
      ]),
      W('c) Einsatz', p.o[2], LOS_EINS[p.a as Los], LOSE.filter((x) => x !== p.a).map((x) => [LOS_EINS[x], `Dort setzt man die ${LOS[x].name} ein.`] as X)),
    ],
    tipps: () => ['Glatter Spalt, Rillen, dünne Bleche oder ineinander greifende Stege?', 'Was ist im Spalt? Was macht Druck damit?', 'Je verwinkelter der Weg, desto mehr Schmutz hält die Dichtung ab.'],
    loesung: (p) => [
      `a) <b>${LOS[p.a as Los].name}</b>. c) Einsatz z. B.: ${LOS_EINS[p.a as Los]}.`,
      'b) Berührungsfreie Dichtungen werden mit Fett gefüllt. Ein Druckunterschied würde das Fett hinausdrücken. Darum ist er nicht zulässig.',
      'Einfache Spaltdichtung: Drehzahl nicht zu gross, sonst wird das Fett warm und dünn. Nur bei wenig Schmutz (Ventilatoren, kleine Elektromotoren). Rillendichtung: Rillen halten das Fett besser, Labyrinthwirkung (Spindeln, Elektromotoren). Dichtungslamellen: mehr Lamellen dichten besser, meist mit Wälzlagern kombiniert (Seil- und Kranrollen, Laufräder). Labyrinthdichtung: sehr gute Wirkung, für viel Schmutz und hohe Drehzahlen (Turbinen, Zementanlagen, Schleifspindeln, Güterzüge).',
    ],
  }),

  // 9) Labyrinth als Strömungsdichtung (3 P), MW S. 195, Aufgabe 4.10.5
  task({
    id: 'dik9', karte: 'klausur', stufe: 3, familie: 'kette', src: SRC,
    title: 'Klausur 9: Labyrinthdichtung als Strömungsdichtung (3 P)',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => B.stroemung({ nummern: true }),
    text: () => 'Erklären Sie die Wirkung der Labyrinthdichtung. a) Was geschieht in der Drosselstelle 3? b) Was geschieht in der Volumenkammer 4? c) Welche Grössen beeinflussen die Dichtwirkung?',
    asks: (p) => [
      W('a) Drosselstelle', p.o[0], 'Druckenergie wird in kinetische Energie umgewandelt', [
        ['kinetische Energie wird in Druckenergie umgewandelt', 'Umgekehrt. Im engen Spalt wird das Gas schneller, der Druck sinkt.'],
        ['Druckenergie wird in Wärme- und Wirbelenergie umgewandelt', 'Wärme und Wirbel entstehen erst in der Kammer.'],
        ['Wärmeenergie wird in kinetische Energie umgewandelt', 'Es wird keine Wärme in Bewegung umgewandelt. Der Druck treibt das Gas.'],
      ]),
      W('b) Volumenkammer', p.o[1], 'kinetische Energie wird in Wärme- und Wirbelenergie umgewandelt', [
        ['kinetische Energie wird wieder in Druckenergie umgewandelt', 'Dann käme der Druck unverändert an, und nichts wäre gedichtet.'],
        ['Wärme- und Wirbelenergie wird in Druckenergie umgewandelt', 'Wärme und Wirbel gehen verloren. Daraus wird kein Druck mehr.'],
        ['Druckenergie wird in kinetische Energie umgewandelt', 'Das geschieht in der Drosselstelle.'],
      ]),
      W('c) Einflussgrössen', p.o[2], 'Spaltbreite h, Labyrinthdichtungshöhe s, Anzahl Drosselstellen', [
        ['Wandstärke, Kolbengewicht, Werkstoff der Zylinderwand', 'Diese Grössen ändern den Weg des Gases durch den Spalt nicht.'],
        ['Spaltbreite h, Kolbengewicht, Aussendurchmesser des Zylinders', 'Das Kolbengewicht und der Aussendurchmesser ändern den Weg des Gases nicht.'],
        ['Kolbenhub, Anzahl Kolbenringe, Werkstoff der Kolbenstange', 'Ein Labyrinthkolben hat keine Kolbenringe. Er dichtet berührungslos.'],
      ]),
    ],
    tipps: () => ['Enger Querschnitt heisst: Das Gas muss schneller strömen.', 'In der Kammer hat es Platz. Dort wirbelt das Gas.', 'Was macht den Weg für das Gas schwieriger?'],
    loesung: () => [
      `${B.STROEMUNG_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ')}.`,
      'a) In jeder Drosselstelle (sehr schmale Öffnung) wird Druckenergie in kinetische Energie umgewandelt.',
      'b) Die Volumenkammer bremst das Gas. Sie wandelt die kinetische Energie in Wärme- und Wirbelenergie um. Viele Stufen hintereinander bauen den Druck entlang von Kolben und Kolbenstange ab. So dichtet das System.',
      'c) Die Dichtwirkung hängt ab von der Spaltbreite h, der Labyrinthdichtungshöhe s und der Anzahl Drosselstellen und Kammern (dazu Druckunterschied und Medium). Kleiner Spalt und viele Stufen: bessere Dichtung.',
      'Einsatz z. B.: Automotoren, Turboverdichter, Wasserturbinen, Pumpen.',
    ],
  }),

  // 10) Aufgaben 4.10.6, 4.10.8, 4.10.10, Normbezeichnung (4 P)
  task({
    id: 'dik10', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 10: Lager- und Wellendichtungen (4 P)',
    gen: () => {
      const r = pick(DIN3760.filter((x) => x.d1 >= 20 && x.d1 <= 60));
      return { d1: r.d1, d2: pick(r.d2), b: r.b, w: pick([0, 1, 2]), o: ord(4, 4, 4, 3) };
    },
    draw: () => B.lagerstelle({ vring: true, nummer: true, text: true }),
    text: (p) => `a) Welche Aufgaben haben Lager- und Wellendichtungen? b) Warum kann man Radial-Wellendichtringe nicht für axiale Bewegungen einsetzen? c) Welche Aufgabe hat der V-Ring (Position 4)? d) Der Dichtring heisst «RWDR DIN 3760-A ${p.d1}×${p.d2}×${p.b}-NBR». Was bedeutet die Zahl ${[p.d1, p.d2, p.b][p.w]}?`,
    asks: (p) => {
      const M: X[] = [['Wellendurchmesser', 'Die erste Zahl ist der Wellendurchmesser.'], ['Aussendurchmesser', 'Die zweite Zahl ist der Aussendurchmesser im Gehäuse.'], ['Breite des Rings', 'Die dritte Zahl ist die Breite.']];
      return [
        W('a) Aufgaben', p.o[0], 'Schmierstoff zurückhalten, Schmutz und Wasser fernhalten', [
          ['Schmierstoff verteilen, Reibung in den Lagern senken', 'Das macht der Schmierstoff selbst. Die Dichtung hält ihn nur zurück.'],
          ['Welle zentrieren, Lagerkräfte und Stösse aufnehmen', 'Das machen die Wälzlager. Dichtungen tragen keine Last.'],
          ['Lager kühlen, Wärmedehnung der Welle ausgleichen', 'Weder Kühlen noch Ausgleichen ist Aufgabe einer Dichtung.'],
        ]),
        W('b) Nicht für axiale Bewegung, weil', p.o[1], 'die Lippe mitgezogen wird und Öl nach aussen schleppt', [
          ['die Zugfeder bei der Hubbewegung zu stark spannt', 'Die Feder spannt rundherum immer gleich stark.'],
          ['die Stange die Dichtlippe zu stark abkühlt', 'Abkühlen schadet nicht. Beim Hub entsteht eher Wärme.'],
          ['der Ring bei der Hubbewegung aus dem Gehäuse fällt', 'Der Versteifungsring sitzt fest im Gehäuse. Das Problem ist die Lippe.'],
        ]),
        W('c) V-Ring, Position 4', p.o[2], 'hält Schmutz und Spritzwasser vom Dichtring fern', [
          ['hält das Öl im Lager unter leichtem Überdruck', 'Keine dieser Dichtungen erzeugt Öldruck.'],
          ['hält die Welle axial am Deckel des Gehäuses fest', 'Der weiche Ring kann keine Axialkraft aufnehmen.'],
          ['hält den Deckel dicht und fest am Gehäuse', 'Den Deckel halten die Schrauben, gedichtet wird mit dem O-Ring.'],
        ]),
        W(`d) Zahl ${[p.d1, p.d2, p.b][p.w]}`, p.o[3], M[p.w][0], M.filter((_, i) => i !== p.w)),
      ];
    },
    tipps: () => ['Was darf aus dem Lager hinaus, was darf hinein?', 'Die Dichtkante ist für eine drehende Welle gemacht. Was macht sie, wenn die Stange sie mitzieht?', 'Der V-Ring sitzt aussen vor dem Deckel.', 'Bezeichnung: Form, Welle × aussen × Breite, Werkstoff.'],
    loesung: (p) => [
      'a) Lager- und Wellendichtungen halten den Schmierstoff im Lager zurück und halten Schmutz, Staub und Wasser von aussen fern.',
      'b) Die Dichtlippe ist für Drehbewegung gebaut. Bei einer Hubbewegung zieht die Stange die Lippe mit. Sie kippt oder klappt um und schleppt den Ölfilm nach aussen. Für Hub nimmt man Nutring und Abstreifer.',
      'c) Der V-Ring dreht mit der Welle. Seine Lippe läuft an der Stirnfläche des Deckels. Er hält Schmutz und Spritzwasser fern und schützt so den Radial-Wellendichtring.',
      `d) RWDR DIN 3760-A ${p.d1}×${p.d2}×${p.b}-NBR: Form A, Wellendurchmesser ${p.d1} mm, Aussendurchmesser ${p.d2} mm, Breite ${p.b} mm, Werkstoff NBR.`,
    ],
  }),
];
