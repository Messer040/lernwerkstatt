// Aufgaben «Führungen» (Maschinentechnik). Stil der Klausur 3 «Führungen» (3. Sem.): kurze Wissensfragen, Skizze Schwalbenschwanz.
// Dazu zwei Rechnungen (Stick-Slip mit Reibungszahlen, Vorschub am Kugelgewindetrieb) als Brücke zur Physik.
import { task, type Task } from '../../../core/types';
import { fmt, pick, rng } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { reihen, wahl, type P } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';

const SRC = 'im Stil der Klausur 3 «Führungen», 3. Sem.';
const FORMEN: B.Form[] = ['flach', 'prisma', 'schwalbe', 'rund'];
const FORM_WHY: Record<B.Form, string> = {
  flach: 'Flache, waagrechte Gleitflächen, seitlich Leisten, die den Schlitten halten.',
  prisma: 'Ein Dach (V) greift in eine Kerbe. Das Gewicht zentriert den Schlitten.',
  schwalbe: 'Schräge Flächen, oben breiter als unten. Der Schlitten kann nicht abheben.',
  rund: 'Runde Stangen, der Schlitten läuft mit Buchsen darauf.',
};

export const AUFGABEN: Task[] = [
  // ================= Karte grund =================
  task<P>({
    id: 'fu1', karte: 'grund', stufe: 1, familie: 'fehler', src: SRC,
    title: 'Was soll eine Führung können?',
    gen: reihen,
    text: () => 'Führungen sollen bestimmte Eigenschaften haben. Welche Eigenschaft ist <b>nicht</b> erwünscht?',
    asks: (p) => [
      wahl('nicht erwünscht', p.o[0], 'Grosses Spiel, damit es leicht läuft', [
        ['Hohe Führungsgenauigkeit', 'Die Führung soll genau auf der Bahn bleiben. Das ist erwünscht.'],
        ['Geringe Reibung', 'Wenig Reibung heisst wenig Kraft und wenig Wärme. Erwünscht.'],
        ['Geringer Verschleiss', 'Die Führung soll lange genau bleiben. Erwünscht.'],
        ['Spiel nachstellbar', 'Mit einer Leiste stellt man das Spiel nach. Erwünscht.'],
      ]),
    ],
    tipps: () => ['Eine Führung soll genau führen.', 'Was macht ein Schlitten mit viel Spiel?', 'Er wackelt und ist ungenau.'],
    loesung: () => ['Spiel ist nicht erwünscht. Die Führung soll praktisch spielfrei sein.', 'Erwünscht: hohe Führungsgenauigkeit, geringe Reibung, geringer Verschleiss, spielfrei oder nachstellbar, steif, gut schmierbar, Schutz vor Spänen.'],
  }),
  task<P>({
    id: 'fu2', karte: 'grund', stufe: 1, familie: 'bild', src: SRC,
    title: 'Stick-Slip-Effekt',
    gen: reihen,
    draw: () => B.stickSlip(),
    text: () => 'Ein Schlitten wird langsam über eine Gleitführung gezogen. Er bleibt hängen und springt dann ruckartig los. a) Was ist die Ursache? b) Was hilft dagegen?',
    asks: (p) => [
      wahl('a) Ursache', p.o[0], 'Die Haftreibung ist grösser als die Gleitreibung', [
        ['Die Gleitreibung ist grösser als die Haftreibung', 'Umgekehrt. Das Losreissen braucht mehr Kraft als das Weitergleiten.'],
        ['Der Schlitten ist zu leicht', 'Das Gewicht ändert beide Reibkräfte gleich. Der Sprung bleibt.'],
        ['Die Führung hat zu wenig Spiel', 'Spiel ist nicht die Ursache. Es geht um Haften und Gleiten.'],
      ]),
      wahl('b) Abhilfe', p.o[1], 'Wälzführung oder hydrostatische Schmierung', [
        ['Mehr Gewicht auf den Schlitten', 'Mehr Gewicht macht den Sprung grösser.'],
        ['Die Führung trocken laufen lassen', 'Ohne Schmierung wird die Haftreibung noch grösser.'],
        ['Noch langsamer ziehen', 'Gerade bei kleiner Geschwindigkeit tritt Stick-Slip auf.'],
      ]),
    ],
    tipps: () => ['Stick = haften, Slip = gleiten.', 'Zum Losreissen braucht es mehr Kraft als zum Weitergleiten.', 'Abhilfe: Unterschied Haften–Gleiten klein machen (Wälzkörper, Ölfilm unter Druck, Gleitbelag).'],
    loesung: () => [
      'a) Haftreibung > Gleitreibung. Die Kraft steigt, bis der Schlitten losreisst. Dann reicht weniger Kraft, er springt vor und bleibt wieder hängen.',
      'b) Wälzführung (Rollreibung, kaum Unterschied), hydrostatische Schmierung (kein Kontakt) oder ein Gleitbelag mit kleinem Unterschied (z. B. PTFE).',
    ],
  }),
  task({
    id: 'fu3', karte: 'grund', stufe: 2, familie: 'rechnen',
    title: 'Stick-Slip mit Reibungszahlen',
    gen: () => ({ m: pick([80, 120, 150, 200, 250, 400]), mh: pick([0.18, 0.2, 0.22, 0.25]), mg: pick([0.08, 0.1, 0.12]) }),
    draw: (p) => B.stickSlip({ werte: { FH: 'F_H', FG: 'F_G' } }),
    text: (p) => `Ein Schlitten hat die Masse m = ${p.m} kg und liegt waagrecht auf einer Gleitführung. Haftreibungszahl μ_H = ${fmt(p.mh, 2)}, Gleitreibungszahl μ_G = ${fmt(p.mg, 2)}, g = 9,81 N/kg. a) Welche Kraft braucht es zum Losreissen? b) Welche Kraft zum Weitergleiten? c) Um wie viel fällt die Kraft beim Losreissen ab?`,
    asks: (p) => {
      const FN = p.m * 9.81;
      return [
        { k: 'a) F_H', unit: 'N', v: p.mh * FN },
        { k: 'b) F_G', unit: 'N', v: p.mg * FN },
        { k: 'c) ΔF', unit: 'N', v: (p.mh - p.mg) * FN },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.mh * p.m, msg: 'Zuerst die Normalkraft: F_N = m · g. Die Masse ist keine Kraft.' },
      { ask: 2, v: (p.mh + p.mg) * p.m * 9.81, msg: 'Gesucht ist der Unterschied: F_H − F_G.' },
    ],
    tipps: () => ['F_N = m · g', 'F_H = μ_H · F_N und F_G = μ_G · F_N', 'ΔF = F_H − F_G'],
    loesung: (p) => {
      const FN = p.m * 9.81;
      return [
        eq(`F_N = m · g = ${p.m} kg · 9,81 N/kg = ${fmt(FN, 1)} N`),
        `a) ${eq(`F_H = μ_H · F_N = ${fmt(p.mh, 2)} · ${fmt(FN, 1)} N = ${fmt(p.mh * FN, 1)} N`)}`,
        `b) ${eq(`F_G = μ_G · F_N = ${fmt(p.mg, 2)} · ${fmt(FN, 1)} N = ${fmt(p.mg * FN, 1)} N`)}`,
        `c) ${eq(`ΔF = F_H − F_G = ${fmt((p.mh - p.mg) * FN, 1)} N`)}`,
        'Dieser Kraftsprung lässt den Schlitten ruckartig vorspringen: Stick-Slip.',
      ];
    },
  }),
  task({
    id: 'fu4', karte: 'grund', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Wälz- oder Gleitführung?',
    gen: () => {
      const L: [string, string, string][] = [
        ['Ein 3D-Drucker soll leicht, schnell und genau fahren.', 'Wälzführung', 'Wälzführungen haben wenig Reibung, laufen ohne Ruckgleiten und sind praktisch spielfrei.'],
        ['Das Bett einer grossen Drehmaschine trägt schwere Teile und muss Stösse dämpfen.', 'Gleitführung', 'Grosse Gleitflächen tragen viel und dämpfen Schwingungen gut.'],
        ['Eine Präzisions-Schleifmaschine soll ohne Verschleiss und ohne Ruckgleiten laufen, auch beim Anfahren.', 'Hydrostatische Gleitführung', 'Öl unter Druck trennt die Flächen schon im Stillstand: kein Kontakt, kein Stick-Slip.'],
        ['Eine Messmaschine soll mit sehr kleiner Kraft genau positionieren.', 'Wälzführung', 'Wälzführungen brauchen kaum Kraft und laufen gleichmässig.'],
      ];
      return { i: rng(0, L.length - 1, 1), L, ...reihen() };
    },
    text: (p) => `${p.L[p.i][0]} Welche Führung passt am besten?`,
    asks: (p) => {
      const [, a, why] = p.L[p.i];
      const alle = ['Wälzführung', 'Gleitführung', 'Hydrostatische Gleitführung'];
      return [wahl('Führung', p.o[0], a, alle.filter((x) => x !== a).map((x) => [x, why] as [string, string]))];
    },
    tipps: () => ['Wälz: wenig Reibung, spielfrei, kein Ruckgleiten.', 'Gleit: trägt viel, dämpft.', 'Hydrostatisch: kein Kontakt, aber Pumpe nötig.'],
    loesung: (p) => [`${p.L[p.i][1]}.`, p.L[p.i][2]],
  }),

  // ================= Karte gleit =================
  task({
    id: 'fu5', karte: 'gleit', stufe: 1, familie: 'bild',
    title: 'Führungsform erkennen',
    gen: () => ({ f: pick(FORMEN), ...reihen() }),
    draw: (p) => B.fuehrungQuer(p.f, { leiste: p.f !== 'prisma' }),
    text: () => 'Das Bild zeigt eine Führung im Querschnitt. Wie heisst diese Führungsform?',
    asks: (p) => [wahl('Form', p.o[0], B.FORM_NAME[p.f], FORMEN.filter((x) => x !== p.f).map((x) => [B.FORM_NAME[x], FORM_WHY[p.f]] as [string, string]))],
    tipps: () => ['Schau die Berührflächen zwischen Schlitten und Bett an.', 'Flach, V-förmig, schräg (oben breiter) oder rund?', 'Schräg und oben breiter = Schwalbenschwanz.'],
    loesung: (p) => [`${B.FORM_NAME[p.f]}.`, FORM_WHY[p.f]],
  }),
  task<P>({
    id: 'fu6', karte: 'gleit', stufe: 2, familie: 'bild', src: SRC,
    title: 'Schwalbenschwanzführung: Merkmale',
    gen: reihen,
    draw: () => B.fuehrungQuer('schwalbe', { kraefte: true, name: true }),
    text: () => 'Eine Schwalbenschwanzführung. Blau sind die Berührflächen. a) Wozu dient die gelbe Leiste mit der Schraube rechts? b) Was verhindern die schrägen Flächen?',
    asks: (p) => [
      wahl('a) Leiste', p.o[0], 'Spiel einstellen (nachstellen), wenn die Führung abgenützt ist', [
        ['Den Schlitten in der Endlage festschrauben', 'Zum Festklemmen gibt es eine Klemmschraube. Die Leiste stellt das Spiel ein.'],
        ['Öl zur Gleitfläche leiten', 'Öl kommt über Schmiernuten. Die Leiste ist ein Keil zum Nachstellen.'],
        ['Späne von der Führung abstreifen', 'Dafür gibt es Abstreifer an den Enden.'],
      ]),
      wahl('b) schräge Flächen', p.o[1], 'Dass der Schlitten abhebt oder seitlich ausweicht', [
        ['Dass der Schlitten in Längsrichtung fährt', 'Die Längsbewegung soll die Führung gerade zulassen.'],
        ['Dass Öl auf die Flächen kommt', 'Die Form hat mit der Schmierung nichts zu tun.'],
        ['Dass sich der Schlitten erwärmt', 'Wärme soll vermieden werden.'],
      ]),
    ],
    tipps: () => ['Die Leiste ist ein Keil.', 'Zieht man die Schraube an, schiebt sich der Keil in den Spalt.', 'Die schrägen Flächen greifen unter den Schlitten.'],
    loesung: () => [
      'a) Die Keilleiste (Nachstellleiste) stellt das Spiel ein. Mit der Schraube wird sie nachgeschoben, wenn die Führung abgenützt ist.',
      'b) Die schrägen Flächen (oben breiter als unten) halten den Schlitten fest: Er kann nicht abheben und nicht seitlich ausweichen.',
      'Die waagrechten Flächen tragen die Gewichtskraft F. Merkmale: kompakt, nimmt Kräfte von oben und von der Seite auf, nachstellbar.',
    ],
  }),
  task<P>({
    id: 'fu7', karte: 'gleit', stufe: 2, familie: 'begruenden',
    title: 'Prismenführung braucht keine Leiste',
    gen: reihen,
    draw: () => B.fuehrungQuer('prisma', { kraefte: true, name: true }),
    text: () => 'Warum braucht eine Prismenführung (V-Führung) mit Last von oben keine Nachstellleiste?',
    asks: (p) => [
      wahl('Grund', p.o[0], 'Das Gewicht drückt den Schlitten ins V, so stellt sie sich selbst nach', [
        ['Sie nützt sich nie ab, weil sie aus Stahl ist', 'Jede Gleitführung nützt sich ab. Die V-Form gleicht es aus.'],
        ['Sie hat immer grosses Spiel, das ist gewollt', 'Spiel ist nie gewollt.'],
        ['Der Schlitten wird mit Schrauben festgeklemmt', 'Dann könnte er nicht mehr fahren.'],
      ]),
    ],
    tipps: () => ['Was passiert, wenn die Flächen etwas abgenützt sind?', 'Der Schlitten sinkt ein wenig tiefer ins V.', 'Er liegt dann wieder auf beiden Flächen.'],
    loesung: () => ['Die Gewichtskraft drückt den Schlitten ins V. Er zentriert sich und stellt sich bei Verschleiss selbst nach.', 'Nachteil: Hebt eine Kraft den Schlitten an, hält ihn nichts. Darum nur bei Last von oben.'],
  }),
  task<P>({
    id: 'fu8', karte: 'gleit', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Gleitführungen schmieren',
    gen: reihen,
    text: () => 'Wie werden Gleitführungen geschmiert?',
    asks: (p) => [
      wahl('Schmierung', p.o[0], 'Mit Öl oder Fett über Schmiernuten und Schmiertaschen', [
        ['Gar nicht, sie laufen trocken am besten', 'Trocken gibt es viel Reibung, Stick-Slip und Verschleiss.'],
        ['Mit Wasser, damit es kühlt', 'Wasser schmiert nicht und lässt Stahl rosten.'],
        ['Nur beim Einbau einmal mit Graphitpulver', 'Gleitführungen brauchen laufend Schmierstoff.'],
      ]),
    ],
    tipps: () => ['Der Schmierstoff muss zwischen die Flächen kommen.', 'Dafür gibt es eingefräste Rillen und Vertiefungen.', 'Öl oder Fett.'],
    loesung: () => ['Mit Öl oder Fett. Schmiernuten und Schmiertaschen verteilen den Schmierstoff auf der Fläche.', 'Oft mit Zentralschmierung. Abstreifer halten Späne und Schmutz fern.'],
  }),
  task({
    id: 'fu9', karte: 'gleit', stufe: 2, familie: 'bild', src: SRC,
    title: 'Hydrodynamische Schmierung',
    gen: () => ({ ...reihen() }),
    draw: () => B.schmierkeil(),
    text: () => 'Erkläre die hydrodynamische Schmierung. Woher kommt der Druck, der den Gleitschuh trägt?',
    asks: (p) => [
      wahl('Druck', p.o[0], 'Die Bewegung zieht Öl in den enger werdenden Keilspalt', [
        ['Eine Pumpe drückt das Öl zwischen die Flächen', 'Das ist die hydrostatische Schmierung.'],
        ['Das Gewicht des Schlittens presst das Öl hinein', 'Das Gewicht drückt die Flächen zusammen, es trägt sie nicht.'],
        ['Das Öl wird warm und dehnt sich aus', 'Die Wärme erzeugt keinen tragenden Druck.'],
      ]),
    ],
    tipps: () => ['Dynamisch = durch Bewegung.', 'Der Spalt wird in Bewegungsrichtung enger.', 'Das mitgerissene Öl wird zusammengedrückt.'],
    loesung: () => ['Die bewegte Fläche reisst Öl in den Keilspalt. Weil der Spalt enger wird, steigt der Druck. Der Druck hebt den Gleitschuh an.', 'Ohne Bewegung kein Druck: Beim Anfahren gibt es Mischreibung.'],
    loesungsbild: () => B.schmierkeil({ druck: true }),
  }),
  task<P>({
    id: 'fu10', karte: 'gleit', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Nachteile der hydrostatischen Führung',
    gen: reihen,
    text: () => 'Eine Gleitführung mit hydrostatischer Schmierung hat viele Vorteile. Welche Aussage nennt ihre Nachteile?',
    asks: (p) => [
      wahl('Nachteile', p.o[0], 'Pumpe, Tank, Filter und Leitungen nötig: teuer und braucht Energie', [
        ['Starker Stick-Slip beim Anfahren', 'Im Gegenteil: Der Ölfilm trägt schon im Stillstand. Kein Stick-Slip.'],
        ['Grosser Verschleiss der Gleitflächen', 'Die Flächen berühren sich nicht. Es gibt kaum Verschleiss.'],
        ['Schlechte Dämpfung, weil kein Öl dazwischen ist', 'Das Öl unter Druck dämpft sehr gut.'],
      ]),
    ],
    tipps: () => ['Statisch = der Druck kommt nicht aus der Bewegung.', 'Woher dann? Von einer Pumpe.', 'Was braucht eine Pumpe alles dazu?'],
    loesung: () => ['Nachteile: Pumpe, Motor, Tank, Filter, Leitungen. Das ist teuer, braucht Platz und Energie. Fällt die Pumpe aus, berühren sich die Flächen.', 'Vorteile: kein Kontakt, kein Verschleiss, kein Stick-Slip, sehr genau, dämpft gut.'],
  }),

  // ================= Karte waelz =================
  task<P>({
    id: 'fu11', karte: 'waelz', stufe: 1, familie: 'bild', src: SRC,
    title: 'Kugelbüchse',
    gen: reihen,
    draw: () => B.kugelbuechse(),
    text: () => 'a) Wie heisst diese Führung? b) Was sind ihre drei Hauptvorteile gegenüber einer Gleitführung?',
    asks: (p) => [
      wahl('a) Name', p.o[0], 'Kugelbüchse (Linearkugellager)', [
        ['Rillenkugellager', 'Ein Rillenkugellager lässt drehen. Hier fährt die Büchse längs der Welle.'],
        ['Kugelgewindetrieb', 'Beim Kugelgewindetrieb läuft die Mutter auf einem Gewinde.'],
        ['Gleitbuchse aus Bronze', 'Eine Gleitbuchse hat keine Kugeln.'],
      ]),
      wahl('b) Vorteile', p.o[1], 'Geringe Reibung, praktisch spielfrei, wartungsarm', [
        ['Dämpft Stösse, sehr billig, braucht viel Öl', 'Das passt eher zur Gleitführung.'],
        ['Kann geteilt werden, trägt riesige Lasten, läuft heiss', 'Kugeln tragen weniger als grosse Gleitflächen. Heiss laufen ist kein Vorteil.'],
        ['Selbsthemmend, laut, nur für Drehbewegung', 'Die Kugelbüchse ist leise, nicht selbsthemmend und führt geradlinig.'],
      ]),
    ],
    tipps: () => ['Die Büchse fährt längs auf einer runden Welle.', 'Darin laufen Kugeln in Reihen um.', 'Rollen statt Gleiten: wenig Reibung.'],
    loesung: () => ['a) Kugelbüchse (Linearkugellager): Die Kugeln laufen in Reihen um und rollen auf der gehärteten Welle.', 'b) Geringe Reibung, praktisch spielfrei, wartungsarm. Dazu: kein Stick-Slip.'],
  }),
  task<P>({
    id: 'fu12', karte: 'waelz', stufe: 2, familie: 'bild', src: SRC,
    title: 'Kugelgewindetrieb: wozu?',
    gen: reihen,
    draw: () => B.kugelgewinde(),
    text: () => 'a) Was macht ein Kugelgewindetrieb? b) Wo wird er eingesetzt?',
    asks: (p) => [
      wahl('a) Aufgabe', p.o[0], 'Er wandelt eine Drehbewegung in eine genaue Längsbewegung um', [
        ['Er wandelt eine Längsbewegung in Wärme um', 'Er soll gerade wenig Wärme erzeugen.'],
        ['Er überträgt ein Drehmoment auf eine zweite Welle', 'Das macht ein Zahnrad- oder Riemengetriebe.'],
        ['Er lagert eine Welle radial', 'Das macht ein Lager.'],
      ]),
      wahl('b) Einsatz', p.o[1], 'CNC-Werkzeugmaschinen, 3D-Drucker, Positionierachsen', [
        ['Fahrradnaben, Türscharniere, Schubladen', 'Dort braucht es keine genaue, angetriebene Längsbewegung.'],
        ['Schraubstock, Wagenheber, Spindelpresse', 'Dort genügt ein selbsthemmendes Trapezgewinde.'],
        ['Kurbelwellen, Kolben, Pleuel', 'Das ist ein Kurbeltrieb, kein Gewindetrieb.'],
      ]),
    ],
    tipps: () => ['Die Spindel dreht, die Mutter fährt.', 'Kugeln zwischen Spindel und Mutter: Rollreibung.', 'Wo braucht es genaue Wege mit wenig Reibung?'],
    loesung: () => [
      'a) Drehbewegung der Spindel → genaue Längsbewegung der Mutter. Kugeln rollen statt zu gleiten: hoher Wirkungsgrad, vorgespannt spielfrei.',
      'b) CNC-Fräs- und Drehmaschinen, 3D-Drucker, Scanner, Laborgeräte, Roboter- und Positionierachsen.',
      'Nicht selbsthemmend: Eine senkrechte Achse braucht eine Bremse.',
    ],
  }),
  task({
    id: 'fu13', karte: 'waelz', stufe: 2, familie: 'rechnen',
    title: 'Vorschub am Kugelgewindetrieb',
    gen: () => ({ P: pick([4, 5, 10, 16, 20]), n: pick([300, 500, 600, 750, 1200, 1500]), s: pick([200, 300, 400, 500]) }),
    draw: (p) => B.kugelgewinde({ P: `P = ${p.P}` }),
    text: (p) => `Die Spindel eines Kugelgewindetriebs hat die Steigung P = ${p.P} mm und dreht mit n = ${p.n} 1/min. a) Wie schnell fährt die Mutter (v_f in mm/min)? b) Wie lange braucht sie für einen Weg von ${p.s} mm (in s)?`,
    asks: (p) => [
      { k: 'a) v_f', unit: 'mm/min', v: p.n * p.P },
      { k: 'b) t', unit: 's', v: (p.s / (p.n * p.P)) * 60 },
    ],
    fehler: (p) => [
      { ask: 1, v: p.s / (p.n * p.P), msg: 'Das sind Minuten. Mal 60 gibt Sekunden.' },
      { ask: 0, v: (p.n * p.P) / 60, msg: 'Gesucht ist mm/min. n ist schon in 1/min, nicht durch 60 teilen.' },
    ],
    tipps: () => ['Pro Umdrehung fährt die Mutter um eine Steigung P.', 'v_f = n · P', 't = s : v_f (in min), dann mal 60.'],
    loesung: (p) => {
      const v = p.n * p.P;
      return [
        `a) ${eq(`v_f = n · P = ${p.n} 1/min · ${p.P} mm = ${fmt(v, 0)} mm/min`)}`,
        `b) ${eq(`t = s : v_f = ${p.s} mm : ${fmt(v, 0)} mm/min = ${fmt(p.s / v, 3)} min = ${fmt((p.s / v) * 60, 2)} s`)}`,
      ];
    },
  }),
  task<P>({
    id: 'fu14', karte: 'waelz', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Wälzführungen: Einsatz und Schmierung',
    gen: reihen,
    text: () => 'Wo werden Wälzführungen eingesetzt, und wie werden sie geschmiert?',
    asks: (p) => [
      wahl('Antwort', p.o[0], 'Werkzeugmaschinen und 3D-Drucker, geschmiert mit Fett oder Öl', [
        ['Nur in Uhren, geschmiert mit Wasser', 'Wasser schmiert nicht, und Wälzführungen sind in vielen Maschinen.'],
        ['In Gleitlagern von Motoren, ohne jede Schmierung', 'Ohne Schmierung rosten und verschleissen die Laufbahnen.'],
        ['Nur in Pressen, geschmiert mit Graphitpulver', 'Pressen brauchen eher grosse Gleitflächen.'],
      ]),
    ],
    tipps: () => ['Wälzführung = Schiene mit Wagen und umlaufenden Kugeln.', 'Wo braucht es schnelle, genaue Achsen?', 'Schmierung über Schmiernippel oder Zentralschmierung.'],
    loesung: () => ['Einsatz: Werkzeugmaschinen (CNC), 3D-Drucker, Roboter, Handling- und Messmaschinen.', 'Schmierung: Fett (Schmiernippel) oder Öl (Zentralschmierung). Dichtungen halten Schmutz fern.'],
  }),
  task<P>({
    id: 'fu15', karte: 'waelz', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Vergleich der Führungen',
    gen: reihen,
    text: () => 'Ein Lernender vergleicht Führungen. Welche Aussage ist <b>falsch</b>?',
    asks: (p) => [
      wahl('falsch', p.o[0], 'Hydrostatische Führungen haben beim Anfahren starken Stick-Slip', [
        ['Wälzführungen haben weniger Reibung als Gleitführungen', 'Das stimmt: Rollreibung ist klein.'],
        ['Gleitführungen dämpfen Schwingungen besser als Wälzführungen', 'Das stimmt: Der Ölfilm und die grossen Flächen dämpfen.'],
        ['Hydrodynamisch geschmierte Führungen brauchen Bewegung für den Ölfilm', 'Das stimmt: Ohne Bewegung kein Druck im Keil.'],
        ['Kugelgewindetriebe sind nicht selbsthemmend', 'Das stimmt: Darum braucht eine senkrechte Achse eine Bremse.'],
      ]),
    ],
    tipps: () => ['Prüfe jede Aussage einzeln.', 'Hydrostatisch: Pumpe macht den Druck, schon im Stillstand.', 'Gibt es dann Kontakt beim Anfahren?'],
    loesung: () => ['Falsch: Die hydrostatische Führung hat keinen Stick-Slip. Das Öl trägt schon im Stillstand, die Flächen berühren sich nie.', 'Stick-Slip gibt es bei Gleitführungen mit Mischreibung (trocken oder hydrodynamisch beim Anfahren).'],
  }),
];
