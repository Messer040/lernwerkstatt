// Gewinde-Reste: Rohrverschraubung und Sechskant ausführlich (TB S. 121), Masseintragung (NA S. 84), Gewindeeinsatz aus Draht (NA S. 83, 84, 268, 269).
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { einsatz, kopfAusfuehrlich, rohr, rohrblock, spindel, type RohrFehler, type Spindel } from './bilder-rest';

const reihen = (n: number) => [...Array(n)].map(() => mische(6));

export const ROHR_FEHLER: Record<RohrFehler, [string, string]> = {
  rohrleer: ['Das Rohr ist nicht schraffiert.', 'Das Rohr ist hohl und geschnitten. Seine Wand wird schraffiert.'],
  muffevor: ['Die Kernlinie des Rohrs ist breit.', 'Im verschraubten Teil gilt das Aussengewinde: Aussen-⌀ breit, Kern-⌀ schmal.'],
  gleich: ['Rohr und Muffe sind gleich schraffiert.', 'Zwei verschiedene Teile erhalten verschiedene Schraffuren.'],
  kern: ['Die Schraffur endet am Kern-⌀ des Rohrs.', 'Beim Aussengewinde geht die Schraffur bis zur breiten Linie am Aussen-⌀.'],
  stirn: ['In A–A ist der Kernkreis geschlossen.', 'Der schmale Kreis des Gewindes ist nur ein Dreiviertelkreis.'],
};
const RF = Object.keys(ROHR_FEHLER) as RohrFehler[];

/** Trapezgewinde d und P: TB S. 215. Alle andern Masse sind eigene. */
export const SPINDELN: (Spindel & { D: number; Pz: number })[] = [
  { d: 36, P: 6, Ph: 12, z: 5, L: 160, m: 'M16×1,5', D: 16, Pz: 1.5, b: 18 },
  { d: 40, P: 7, Ph: 21, z: 6, L: 220, m: 'M20×1,5', D: 20, Pz: 1.5, b: 20 },
  { d: 48, P: 8, Ph: 16, z: 5, L: 250, m: 'M24×2', D: 24, Pz: 2, b: 24 },
  { d: 28, P: 5, Ph: 15, z: 4, L: 140, m: 'M12×1,5', D: 12, Pz: 1.5, b: 15 },
  { d: 20, P: 4, Ph: 8, z: 3, L: 120, m: 'M10×1', D: 10, Pz: 1, b: 12 },
];
const GANG = ['', 'eingängig', 'zweigängig', 'dreigängig', 'viergängig'];

/** Nennlänge als Vielfaches von d: NA S. 268, Tab. 268/1 (Spalten 5.8, 8.8, 10.9, 12.9). */
export const EINSATZ_L: { rm: string; bei: number[]; f: number[] }[] = [
  { rm: 'bis 150', bei: [120, 140], f: [2, 2.5, 2.5, 2.5] },
  { rm: 'über 150 bis 200', bei: [170, 190], f: [1.5, 2, 2, 2.5] },
  { rm: 'über 200 bis 250', bei: [220, 240], f: [1.5, 1.5, 2, 2.5] },
  { rm: 'über 250 bis 300', bei: [270, 290], f: [1, 1.5, 1.5, 2] },
  { rm: 'über 300 bis 400', bei: [320, 380], f: [1, 1, 1.5, 1.5] },
];
const KLASSEN = ['5.8', '8.8', '10.9', '12.9'];

export const AUFGABEN_REST: Task[] = [
  task({
    id: 'gw54', karte: 'baugruppe', stufe: 2, familie: 'bild', src: 'TB S. 121; NA S. 83', title: 'Rohr in Muffe: im Schnitt zeichnen',
    gen: () => ({ o: reihen(4) }),
    draw: () => rohr({ ohneRohr: true, nummern: true }),
    loesungsbild: () => rohr({ nummern: true }),
    text: () => 'Die Muffe (1) hat ein Innengewinde. Ein Rohr (2) mit passendem Aussengewinde wird von rechts eingeschraubt. Es endet kurz vor dem Gewindeende. <b>Zeichne beide Teile im Schnitt und dazu den Schnitt A–A zuerst auf Papier.</b> Beantworte dann die Fragen und vergleiche mit dem Lösungsbild.',
    asks: (p) => [
      wahl('a) Was wird schraffiert?', p.o[0], 'die Muffe und die Rohrwand', [
        ['nur die Muffe, das Rohr nicht', 'Nur volle Teile wie Schrauben und Bolzen schneidet man längs nicht. Das Rohr ist hohl.'],
        ['nur die Rohrwand, die Muffe nicht', 'Auch die Muffe ist geschnitten.'],
        ['die Muffe und das ganze Rohr', 'Das Rohr ist innen hohl. Dort gibt es kein Material.'],
      ]),
      wahl('b) Welche Linien gelten im verschraubten Teil?', p.o[1], 'Aussen-⌀ breit, Kern-⌀ schmal', [
        ['Aussen-⌀ schmal, Kern-⌀ breit', 'Das gilt für das Innengewinde allein. Verschraubt verdeckt das Aussengewinde das Innengewinde.'],
        ['Aussen-⌀ breit, Kern-⌀ breit', 'Der Gewindegrund ist immer eine schmale Linie.'],
        ['Aussen-⌀ schmal, Kern-⌀ schmal', 'Die Gewindespitzen des Rohrs sind eine breite Linie.'],
      ]),
      wahl('c) Bis wohin geht die Schraffur der Muffe neben dem Rohr?', p.o[2], 'bis zum Aussen-⌀ des Rohrs', [
        ['bis zum Kern-⌀ des Rohrs', 'Zwischen Kern- und Aussen-⌀ liegt hier das Rohr. Es hat seine eigene Schraffur.'],
        ['bis zum Innen-⌀ des Rohrs', 'Dann wäre die Rohrwand mit der Muffe verschmolzen.'],
        ['bis kurz vor das Rohr', 'Es gibt keinen Spalt. Beide Schraffuren enden an der breiten Linie.'],
      ]),
      wahl('d) Wie zeichnest du das Gewinde im Schnitt A–A?', p.o[3], 'Aussen-⌀ voll, Kern-⌀ als ¾-Kreis', [
        ['Kern-⌀ voll, Aussen-⌀ als ¾-Kreis', 'So sieht die Muffe ohne Rohr aus. A–A geht aber durch das Rohr.'],
        ['Aussen-⌀ und Kern-⌀ als voller Kreis', 'Der schmale Kreis bleibt immer etwa ein Viertel offen.'],
        ['Aussen-⌀ und Kern-⌀ als ¾-Kreis', 'Der Aussen-⌀ ist eine sichtbare Kante: voller, breiter Kreis.'],
      ]),
    ],
    tipps: () => ['Zeichne zuerst das Rohr ganz fertig, dann die Muffe darum.', 'Aussengewinde geht vor Innengewinde.', 'Beide Teile sind geschnitten. Die Schraffuren müssen verschieden sein.'],
    loesung: () => ['a) Muffe und Rohrwand sind geschnitten, also schraffiert. Die Richtungen sind verschieden.', 'b) Verschraubt zählt das Aussengewinde: Aussen-⌀ breit, Kern-⌀ schmal.', 'c) Beide Schraffuren treffen sich am Aussen-⌀ des Rohrs. Hinter dem Rohrende ist wieder das Innengewinde sichtbar: Kern-⌀ breit, Aussen-⌀ schmal.', 'd) Aussen-⌀ als voller breiter Kreis, Kern-⌀ als schmaler ¾-Kreis.'],
  }),
  task({
    id: 'gw55', karte: 'baugruppe', stufe: 2, familie: 'fehler', src: 'TB S. 121; NA S. 82–83', title: 'Rohr in Muffe: Fehler finden',
    gen: () => { const f = pick(RF); return { f, w: mischen(RF.filter((x) => x !== f)).slice(0, 3), o: reihen(1) }; },
    draw: (p) => rohr({ fehler: p.f }),
    loesungsbild: () => rohr(),
    text: () => 'Ein Rohr steckt verschraubt in einer Muffe. Die Zeichnung hat genau einen Fehler. Welchen?',
    asks: (p) => [wahl('Fehler', p.o[0], ROHR_FEHLER[p.f as RohrFehler][0], p.w.map((x: RohrFehler) => [ROHR_FEHLER[x][0], 'Diese Stelle ist hier richtig. Schau noch einmal genau hin.'] as [string, string]))],
    tipps: () => ['Vergleiche zuerst die Schraffuren: Wo sind sie, wie weit gehen sie?', 'Im verschraubten Teil gelten die Linien des Aussengewindes.', 'Prüfe zuletzt den Schnitt A–A: Welcher Kreis ist offen?'],
    loesung: (p) => [ROHR_FEHLER[p.f as RohrFehler][0], `Richtig: ${ROHR_FEHLER[p.f as RohrFehler][1]}`],
  }),
  task({
    id: 'gw56', karte: 'schrauben', stufe: 3, familie: 'rechnen', src: 'TB S. 121', title: 'Sechskant ausführlich zeichnen',
    gen: () => ({ d: pick([10, 12, 16, 20, 24, 30]), o: reihen(2) }),
    draw: () => kopfAusfuehrlich({ e: 'e', mitte: '?', r1: 'R₁', r2: 'R₂', sw: 's' }),
    loesungsbild: (p) => kopfAusfuehrlich({ e: `e = ${2 * p.d}`, mitte: `${p.d}`, r1: `R${fmt(1.5 * p.d)}`, r2: `R${p.d}`, sw: `s = ${fmt(1.74 * p.d, 1)}` }),
    text: (p) => `Du zeichnest den Kopf einer Sechskantschraube M${p.d} ausführlich, mit den Fasenbögen. Links siehst du ihn über die Ecken, rechts über die Flächen. Rechne mit den Zeichenwerten aus dem Tabellenbuch (e ≈ 2 · d).`,
    asks: (p) => [
      { k: 'a) Eckenmass e', unit: 'mm', v: 2 * p.d, d: 0, exakt: true },
      { k: 'b) Breite der mittleren Fläche (?)', unit: 'mm', v: p.d, d: 0, exakt: true },
      { k: 'c) Grosser Bogen R₁ in der Mitte', unit: 'mm', v: 1.5 * p.d, d: 1, exakt: true },
      { k: 'd) Bögen R₂ in der rechten Ansicht', unit: 'mm', v: p.d, d: 0, exakt: true },
      wahl('e) Woher kommen die Bögen am Kopf?', p.o[0], 'Eine kegelige Fase schneidet die sechs Flächen.', [
        ['Die sechs Flächen sind leicht gewölbt gefräst.', 'Die Flächen sind eben. Erst die Fase macht die Bögen.'],
        ['Eine Kugel bildet oben den Abschluss des Kopfs.', 'Oben ist der Kopf eben. Die Fase mit 30° ist ein Kegel.'],
        ['Die Ecken sind mit einem Radius gerundet.', 'Die Ecken sind scharf. Sie sind oben nur kegelig angefast.'],
      ]),
      wahl('f) Was lässt du in der vereinfachten Darstellung weg?', p.o[1], 'die Fase und die Bögen', [
        ['die Kanten des Sechskants', 'Die Kanten bleiben. Sonst sieht der Kopf wie ein Zylinder aus.'],
        ['die Mittellinie der Schraube', 'Die Mittellinie gehört immer dazu.'],
        ['die schmale Linie am Gewinde', 'Die Linie für den Kern-⌀ bleibt auch vereinfacht.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 2, v: 0.75 * p.d, msg: 'Das ist 3/4 · d. Im Tabellenbuch steht 3/4 · e.' },
      { ask: 2, v: p.d, msg: 'e/2 gilt für die Ansicht über die Flächen. Der grosse Bogen hat 3/4 · e.' },
      { ask: 3, v: 1.5 * p.d, msg: '3/4 · e gilt für die linke Ansicht. Rechts ist es e/2.' },
      { ask: 3, v: p.d / 2, msg: 'R₂ ist die Hälfte von e, nicht von d.' },
    ],
    tipps: () => ['Zuerst e = 2 · d rechnen. Alles andere hängt von e ab.', 'Über die Ecken gesehen ist die mittlere Fläche halb so breit wie e.', 'R₁ = 3/4 · e, R₂ = e/2.'],
    loesung: (p) => [
      `a) e ≈ 2 · d = 2 · ${p.d} = ${2 * p.d} mm`,
      `b) e : 2 = ${2 * p.d} : 2 = ${p.d} mm. Links und rechts bleibt je ein Viertel von e.`,
      `c) R₁ = 3/4 · e = 0,75 · ${2 * p.d} = ${fmt(1.5 * p.d)} mm`,
      `d) R₂ = e : 2 = ${p.d} mm`,
      'e) Die Fase (30°) ist ein Kegel. Wo er die ebenen Flächen schneidet, entstehen Bögen.',
      'f) Vereinfacht zeichnest du ohne Fase und Bögen. Das reicht in den meisten Zeichnungen.',
    ],
  }),
  task({
    id: 'gw57', karte: 'bemassen', stufe: 2, familie: 'bild', src: 'NA S. 84, 236; TB S. 215', title: 'Gewindespindel: Masse lesen',
    gen: () => ({ q: pick(SPINDELN), o: reihen(2) }),
    draw: (p) => spindel(p.q),
    text: () => 'Lies die Spindel. Links ist ein Bewegungsgewinde, rechts ein Zapfen für die Mutter. Das lange Teil ist verkürzt gezeichnet (Bruchlinien).',
    asks: (p) => {
      const n = p.q.Ph / p.q.P, f = [1, 2, 3, 4].filter((x) => x !== n);
      return [
        wahl('a) Das linke Gewinde ist', p.o[0], `${GANG[n]}, Teilung ${p.q.P} mm`, [
          [`${GANG[f[0]]}, Teilung ${p.q.P} mm`, `Gangzahl = Steigung : Teilung = ${p.q.Ph} : ${p.q.P} = ${n}.`],
          [`${GANG[f[1]]}, Teilung ${p.q.Ph} mm`, `${p.q.Ph} ist die Steigung. Die Teilung steht nach dem P in der Klammer.`],
          [`${GANG[f[2]]}, Teilung ${p.q.P} mm`, `Gangzahl = Steigung : Teilung = ${p.q.Ph} : ${p.q.P} = ${n}.`],
        ]),
        { k: 'b) Weg der Mutter bei einer Umdrehung', unit: 'mm', v: p.q.Ph, d: 0, exakt: true },
        { k: 'c) Länge des Teils mit Trapezgewinde', unit: 'mm', v: p.q.L - p.q.z, d: 0, exakt: true },
        wahl(`d) Was ist ${p.q.m}?`, p.o[1], `Feingewinde, Steigung ${fmt(p.q.Pz)} mm`, [
          [`Regelgewinde, Länge ${fmt(p.q.Pz)} mm`, 'Nach dem × steht hier die Steigung. Beim Regelgewinde steht keine Steigung.'],
          [`Feingewinde, Länge ${p.q.b} mm`, `Die Länge ${p.q.b} steht als eigenes Mass. Nach dem × steht die Steigung.`],
          [`Regelgewinde, Steigung ${fmt(p.q.Pz)} mm`, 'Die Steigung steht nur beim Feingewinde in der Bezeichnung.'],
        ]),
        { k: 'e) Nutzbare Gewindelänge am Zapfen', unit: 'mm', v: p.q.b, d: 0, exakt: true },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: p.q.P, msg: `${p.q.P} mm ist die Teilung, also der Abstand zweier Zähne. Pro Umdrehung zählt die Steigung.` },
      { ask: 2, v: p.q.L, msg: `Dieses Mass beginnt ganz links. Der Absatz von ${p.q.z} mm gehört nicht zum Gewinde.` },
      { ask: 2, v: p.q.L + p.q.z, msg: 'Der Absatz liegt im grossen Mass drin. Abziehen, nicht dazuzählen.' },
    ],
    tipps: () => ['Tr d × Steigung (P Teilung).', 'Gangzahl = Steigung : Teilung.', 'Die nutzbare Gewindelänge endet an der breiten Linie.'],
    loesung: (p) => [
      'Gangzahl = Ph : P',
      `a) ${p.q.Ph} : ${p.q.P} = ${p.q.Ph / p.q.P}, also ${GANG[p.q.Ph / p.q.P]}.`,
      `b) Eine Umdrehung = eine Steigung = ${p.q.Ph} mm.`,
      `c) ${p.q.L} − ${p.q.z} = ${p.q.L - p.q.z} mm.`,
      `d) ${p.q.m}: Feingewinde mit Nenn-⌀ ${p.q.D} mm und Steigung ${fmt(p.q.Pz)} mm.`,
      `e) ${p.q.b} mm, von der breiten Linie bis zum Ende mit der Fase.`,
    ],
  }),
  task({
    id: 'gw58', karte: 'bemassen', stufe: 2, familie: 'bild', src: 'NA S. 84; TB S. 216', title: 'Block mit Rohrgewinde lesen',
    gen: () => { const b = pick([18, 20, 22, 24]); return { q: { z: pick(['3/8', '1/2', '3/4', '1']), b, t: b + pick([10, 12, 14]) }, o: reihen(4) }; },
    draw: (p) => rohrblock(p.q),
    text: () => 'Der Block hat rechts ein Rohrgewinde und links eine kleinere Durchgangsbohrung. Links siehst du den Schnitt A–A, rechts die Ansicht.',
    asks: (p) => [
      wahl(`a) Was bedeutet Rp ${p.q.z}?`, p.o[0], 'Innengewinde, zylindrisch, im Gewinde dichtend', [
        ['Innengewinde, kegelig, im Gewinde dichtend', 'Kegelig ist das Aussengewinde R. Das Gegenstück Rp ist zylindrisch.'],
        ['Innengewinde, zylindrisch, mit Dichtring dicht', 'Das wäre G. Rp dichtet zusammen mit R im Gewinde.'],
        ['Aussengewinde, kegelig, im Gewinde dichtend', 'Das wäre R. Hier siehst du eine Bohrung mit Innengewinde.'],
      ]),
      { k: 'b) Nutzbare Gewindetiefe', unit: 'mm', v: p.q.b, d: 0, exakt: true },
      { k: 'c) So viel ist die Bohrung tiefer als das Gewinde', unit: 'mm', v: p.q.t - p.q.b, d: 0, exakt: true },
      wahl('d) Warum ist das Gewinde in der Ansicht gestrichelt?', p.o[1], 'Es liegt hinten und ist verdeckt.', [
        ['Es liegt vorne und ist geschnitten.', 'Die Ansicht ist kein Schnitt. Das Gewinde liegt auf der hinteren Seite.'],
        ['Es ist nur vereinfacht dargestellt.', 'Sichtbare Gewinde haben Volllinien. Gestrichelt heisst verdeckt.'],
        ['Es ist ein Rohrgewinde in Zoll.', 'Alle Gewindearten werden gleich dargestellt.'],
      ]),
      wahl('e) Welcher verdeckte Kreis ist nur ein ¾-Kreis?', p.o[2], 'der grössere, der Gewinde-Aussen-⌀', [
        ['der kleinere, das Kernloch', 'Das Kernloch ist ein ganzer Kreis. Offen ist der Gewinde-Aussen-⌀.'],
        ['keiner, beide sind ganz', 'Auch verdeckt bleibt der Gewinde-Aussen-⌀ ein ¾-Kreis.'],
        ['beide sind ¾-Kreise', 'Nur der Gewinde-Aussen-⌀ ist offen. Das Kernloch ist ganz.'],
      ]),
      wahl('f) Von wo blickt man auf die Schnittfläche A–A?', p.o[3], 'von rechts nach links, wie die Pfeile', [
        ['von links nach rechts, gegen die Pfeile', 'Die Pfeile zeigen immer die Blickrichtung. Sie zeigen nach links.'],
        ['von oben nach unten, entlang der Linie', 'Die Schnittlinie zeigt nur, wo geschnitten wird. Die Pfeile zeigen den Blick.'],
        ['von unten nach oben, entlang der Linie', 'Die Schnittlinie zeigt nur, wo geschnitten wird. Die Pfeile zeigen den Blick.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: p.q.t, msg: 'Das ist die Tiefe der Bohrung. Die Gewindetiefe endet an der breiten Linie davor.' }, { ask: 2, v: p.q.t, msg: 'Das ist die ganze Bohrtiefe. Gefragt ist nur der Unterschied zum Gewinde.' }],
    tipps: () => ['R und Rp gehören zusammen: R aussen, Rp innen.', 'Das kürzere Mass gehört zum Gewinde, das längere zur Bohrung.', 'Pfeile an der Schnittlinie = Blickrichtung.'],
    loesung: (p) => [
      'Unterschied = Bohrtiefe − Gewindetiefe',
      `a) Rp ${p.q.z}: zylindrisches Rohr-Innengewinde. Mit dem kegeligen Aussengewinde R dichtet es im Gewinde.`,
      `b) ${p.q.b} mm.`, `c) ${p.q.t} − ${p.q.b} = ${p.q.t - p.q.b} mm. Dort hat der Gewindebohrer Platz zum Auslaufen.`,
      'd) Man blickt auf die Seite mit der kleinen Bohrung. Das Gewinde liegt dahinter: schmale Strichlinie.',
      'e) Der Gewinde-Aussen-⌀ ist auch verdeckt ein ¾-Kreis.', 'f) Die Pfeile zeigen nach links: Blick von rechts nach links.',
    ],
  }),
  task({
    id: 'gw59', karte: 'baugruppe', stufe: 2, familie: 'bild', src: 'NA S. 83–84, 268; FK S. 432', title: 'Gewindeeinsatz aus Draht',
    gen: () => { const i = pick([0, 1, 2, 3, 4]), j = pick([0, 1, 2, 3]); return { i, j, rm: pick(EINSATZ_L[i].bei), l: EINSATZ_L[i].f[j] * 10, o: reihen(4) }; },
    draw: () => einsatz({ m: 10, l: 15, nur: true }),
    loesungsbild: (p) => einsatz({ m: 10, l: p.l }),
    text: (p) => `In einem Aluminiumteil sitzt ein Gewindeeinsatz aus Draht (Bild, Beispiel mit Nennlänge 15). <b>Rechne eine neue Nennlänge:</b> Gewinde M10, Werkstück R<sub>m</sub> = ${p.rm} N/mm², Schraube ${KLASSEN[p.j]}. Für R<sub>m</sub> ${EINSATZ_L[p.i].rm} N/mm² gilt L₁: ${KLASSEN.map((k, j) => `${k} → ${fmt(EINSATZ_L[p.i].f[j])} · d`).join(', ')}.`,
    asks: (p) => [
      { k: 'a) Nennlänge L₁', unit: 'mm', v: p.l, d: 0, exakt: true },
      wahl('b) Wozu dient der Einsatz?', p.o[0], 'haltbares Gewinde in weichem Werkstoff', [
        ['dichtes Gewinde in einer Rohrleitung', 'Dafür gibt es Rohrgewinde. Der Einsatz macht das Gewinde haltbar.'],
        ['billiges Gewinde in hartem Werkstoff', 'In festem Stahl braucht es meist keinen Einsatz. Er hilft in weichem Werkstoff.'],
        ['bewegliches Gewinde für eine Spindel', 'Der Einsatz bleibt fest im Teil. Für Spindeln gibt es Trapezgewinde.'],
      ]),
      wahl('c) Wie zeichnest du den Einsatz?', p.o[1], 'vereinfacht, als Hülse mit enger Schraffur', [
        ['detailliert, mit jeder Windung im Profil', 'Die detaillierte Darstellung soll man vermeiden.'],
        ['vereinfacht, mit der Schraffur des Werkstücks', 'Der Einsatz ist ein eigenes Teil. Er hat eine eigene Schraffur.'],
        ['gar nicht, nur als Text am Gewinde', 'Man zeichnet ihn vereinfacht und schreibt die Bezeichnung dazu.'],
      ]),
      wahl('d) Wo liegt das obere Ende des Einsatzes?', p.o[2], '0,4 bis 1,1 mm unter der Oberfläche', [
        ['0,4 bis 1,1 mm über der Oberfläche', 'Dann läge das obere Teil nicht sauber auf.'],
        ['genau bündig mit der Oberfläche', 'Er sitzt etwas tiefer, damit nichts vorsteht.'],
        ['10 bis 15 mm unter der Oberfläche', 'Das Mass ist viel kleiner. Schau im Bild.'],
      ]),
      wahl('e) Was zeichnest du bei eingedrehter Schraube im Einsatz?', p.o[3], 'die Linien des Aussengewindes der Schraube', [
        ['die Linien des Innengewindes im Einsatz', 'Auch hier verdeckt das Aussengewinde das Innengewinde.'],
        ['die Linien beider Gewinde nebeneinander', 'Nur das Aussengewinde bleibt sichtbar.'],
        ['die Schraube schraffiert wie der Einsatz', 'Schrauben werden längs nicht geschnitten.'],
      ]),
    ],
    fehler: (p) => KLASSEN.map((k, j) => ({ ask: 0, v: EINSATZ_L[p.i].f[j] * 10, msg: `Das gilt für eine Schraube ${k}. Hier ist es ${KLASSEN[p.j]}.` })).filter((x, i, a) => x.v !== p.l && a.findIndex((y) => y.v === x.v) === i),
    tipps: () => ['Suche zuerst die Festigkeitsklasse der Schraube.', 'Die Nennlänge ist ein Vielfaches von d = 10 mm.', 'Der Einsatz ist ein eigenes Teil: eigene Schraffur.'],
    loesung: (p) => [
      'L_1 = Faktor · d',
      `a) L₁ = ${fmt(p.l / 10)} · 10 = ${p.l} mm. Bezeichnung: Gewindeeinsatz DIN 8140-A M10×${p.l}-A2.`,
      'b) In weichen Werkstoffen reisst ein Gewinde leicht aus. Der Einsatz aus Stahldraht hält mehr aus. Er rettet auch beschädigte Gewinde.',
      'c) Vereinfacht, mit eigener enger Schraffur. Die detaillierte Darstellung vermeiden.',
      'd) Bei M10 liegt er 0,4 bis 1,1 mm tiefer als die Oberfläche.',
      'e) Das Aussengewinde verdeckt das Innengewinde. Darunter sieht man wieder den Einsatz.',
    ],
  }),
];
