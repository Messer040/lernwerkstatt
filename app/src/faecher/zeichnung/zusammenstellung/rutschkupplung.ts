// Antriebseinheit mit Rutschkupplung: eigene Konstruktion (Riemenscheibe treibt Welle, Stirnrad klemmt zwischen Reibbelägen).
// Aufgabenstil nach TopDesign Kap. 10.3 «Funktionale Aufteilung». Kein Buchbild.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';
import { pick } from '../../../core/zahl';
import { task, type Task } from '../../../core/types';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';

type S = SVGSVGElement;
export type RkPos = 'gehaeuse' | 'welle' | 'buechse' | 'riemenscheibe' | 'stirnrad' | 'deckel' | 'lager' | 'passfeder' | 'tellerfeder' | 'belag' | 'mutter' | 'stift' | 'schraube';
export const RK: RkPos[] = ['gehaeuse', 'welle', 'buechse', 'riemenscheibe', 'stirnrad', 'deckel', 'lager', 'passfeder', 'tellerfeder', 'belag', 'mutter', 'stift', 'schraube'];
export const RK_NAME: Record<RkPos, string> = {
  gehaeuse: 'Gehäuse', welle: 'Welle', buechse: 'Distanzbüchse', riemenscheibe: 'Riemenscheibe', stirnrad: 'Stirnrad', deckel: 'Deckel', lager: 'Rillenkugellager',
  passfeder: 'Passfeder', tellerfeder: 'Tellerfedern', belag: 'Reibbelag', mutter: 'Stellmutter', stift: 'Spannstift', schraube: 'Zylinderschraube',
};

/** Antriebseinheit im Schnitt. zeige = nummerierte Positionen (Reihenfolge = Nummer). */
export function rutschkupplung(zeige: RkPos[] = RK): S {
  const s = blatt(430, 'Antriebseinheit mit Rutschkupplung im Schnitt');
  const mid = s.getAttribute('data-mid');
  const hat = (id: string, w: number, a: number) => {
    s.querySelector('defs')!.append(el('pattern', { id: `${mid}${id}`, patternUnits: 'userSpaceOnUse', width: a, height: a, patternTransform: `rotate(${w})` },
      el('rect', { width: a, height: a, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: a, stroke: C.INK, 'stroke-width': 0.9 })));
    return `url(#${mid}${id})`;
  };
  const hG = hat('rg', 45, 10), hD = hat('rd', -45, 10), hE = hat('re', 45, 6), hF = hat('rf', -45, 6), hL = hat('rl', -45, 4);
  const Y = 215, r = 24;
  /** Rechteck oben und unten spiegelbildlich: x, Breite, innerer und äusserer Abstand von der Achse */
  const paar = (x: number, w: number, ri: number, ra: number, fill: string, sw = 2) => {
    for (const y of [Y - ra, Y + ri]) s.append(el('rect', { x, y, width: w, height: ra - ri, fill, stroke: C.INK, 'stroke-width': sw }));
  };
  const poly = (pts: number[][], fill: string, sw = 2) => {
    for (const v of [-1, 1]) s.append(el('polygon', { points: pts.map(([x, a]) => `${x},${Y + v * a}`).join(' '), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
  };
  const linie = (x1: number, y1: number, x2: number, y2: number, w = 1, dash?: string) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
  // Welle (längs nicht geschnitten): Absatz am Flansch, Gewinde rechts
  s.append(el('path', { d: `M40,${Y - 20} L44,${Y - r} L556,${Y - r} L560,${Y - 20} L560,${Y + 20} L556,${Y + r} L44,${Y + r} L40,${Y + 20} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  linie(44, Y - r, 44, Y + r, 2); linie(556, Y - r, 556, Y + r, 2); linie(470, Y - r, 470, Y + r, 2);
  for (const v of [-1, 1]) linie(470, Y + v * 20, 560, Y + v * 20);
  // Riemenscheibe mit einer Keilrille
  poly([[54, r], [112, r], [112, 92], [97, 92], [90, 66], [76, 66], [69, 92], [54, 92]], hE);
  // Passfeder in der oberen Hälfte
  s.append(el('rect', { x: 60, y: Y - r - 8, width: 46, height: 18, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
  // Gehäuse: Nabe mit Bohrung und Fuss
  paar(150, 160, 62, 112, hG);
  s.append(el('rect', { x: 130, y: Y + 112, width: 200, height: 26, fill: hG, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 151, y: Y + 110, width: 158, height: 4, fill: hG }));
  // Deckel links und rechts (mit Spiel zur Welle)
  paar(138, 12, r + 4, 104, hD); paar(310, 12, r + 4, 104, hD);
  // Kugellager
  for (const x of [152, 276]) {
    paar(x, 32, r, r + 10, hL, 1.5); paar(x, 32, 52, 62, hL, 1.5);
    for (const v of [-1, 1]) s.append(el('circle', { cx: x + 16, cy: Y + v * (r + 19), r: 11, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  }
  // Distanzbüchse zwischen den Innenringen
  paar(184, 92, r, r + 9, hE);
  // Schrauben in den Deckeln
  for (const v of [-1, 1]) {
    for (const [x, d] of [[138, -1], [322, 1]]) {
      const kopf = d < 0 ? x - 12 : x, ende = d < 0 ? x : x - 40;
      s.append(el('rect', { x: ende, y: Y + v * 86 - 5, width: 40, height: 10, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
      linie(ende, Y + v * 86 - 3, ende + 40, Y + v * 86 - 3, 0.7); linie(ende, Y + v * 86 + 3, ende + 40, Y + v * 86 + 3, 0.7);
      s.append(el('rect', { x: kopf, y: Y + v * 86 - 9, width: 12, height: 18, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
    }
  }
  // Mitnehmerflansch mit Spannstift quer durch Nabe und Welle
  poly([[344, r], [396, r], [396, 88], [380, 88], [380, 42], [344, 42]], hF);
  s.append(el('rect', { x: 357, y: Y - 42, width: 10, height: 84, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
  linie(362, Y - 50, 362, Y + 50, 0.8, strichpunkt(100));
  // Reibbelag, Stirnrad, Reibbelag, Druckscheibe
  paar(396, 8, 46, 86, '#4a5663', 1.5);
  paar(404, 34, r, 95, hE); paar(404, 34, 95, 112, '#fff'); // Zähne werden nicht schraffiert
  for (const v of [-1, 1]) { linie(398, Y + v * 104.5, 444, Y + v * 104.5, 0.8, strichpunkt(46)); }
  paar(438, 8, 46, 86, '#4a5663', 1.5);
  paar(446, 12, r, 84, hD);
  // Tellerfedern (ein Paar, gegensinnig)
  poly([[459, 62], [463, 62], [472, r + 2], [468, r + 2]], '#222', 1); poly([[481, 62], [477, 62], [468, r + 2], [472, r + 2]], '#222', 1);
  // Stellmutter auf dem Gewinde
  paar(482, 34, 24, 58, hF);
  linie(24, Y, 580, Y, 0.9, strichpunkt(556));
  const ORT: Record<RkPos, [number, number, number, number]> = {
    gehaeuse: [230, 60, 230, Y - 90], welle: [230, 400, 230, Y + 12], buechse: [310, 400, 250, Y + r + 5], riemenscheibe: [30, 100, 61, Y - 60],
    stirnrad: [420, 60, 420, Y - 70], deckel: [370, 60, 317, Y - 50], lager: [110, 400, 168, Y + r + 19], passfeder: [110, 60, 92, Y - r - 1],
    tellerfeder: [530, 60, 465, Y - 50], belag: [480, 400, 442, Y + 70], mutter: [600, 130, 506, Y - 44], stift: [380, 400, 362, Y + 34], schraube: [160, 60, 132, Y - 86],
  };
  zeige.forEach((p, i) => {
    const [x, y, zx, zy] = ORT[p];
    s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.3 }), el('circle', { cx: zx, cy: zy, r: 3.2, fill: C.L }), el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
    txt(s, x, y + 6, String(i + 1), { 'font-size': 17.5, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
  });
  return s;
}

const reihen = (n = 5) => [...Array(n)].map(() => mische(5));
const ziehe = <T>(a: readonly T[], n: number): T[] => mische(a.length).slice(0, n).map((i) => a[i]);
/** Woran man das Teil erkennt */
const MERKMAL: Record<RkPos, string> = {
  gehaeuse: 'grosses Teil mit Fuss, trägt die Lager', welle: 'geht durch alle Teile, längs nicht schraffiert', buechse: 'Rohr zwischen den zwei Innenringen',
  riemenscheibe: 'Rad mit Keilrille aussen', stirnrad: 'Rad mit Zähnen, Teilkreis als Strichpunktlinie', deckel: 'dünne Scheibe, aussen am Gehäuse verschraubt',
  lager: 'zwei Ringe mit Kugeln dazwischen', passfeder: 'längs zwischen Welle und Nabe', tellerfeder: 'schräge, dünne Scheiben zwischen Druckscheibe und Mutter',
  belag: 'dunkle, dünne Scheibe neben dem Stirnrad', mutter: 'sitzt auf dem Gewinde am Wellenende', stift: 'geht quer durch Nabe und Welle', schraube: 'Kopf am Deckel, Gewinde im Gehäuse',
};
/** Hauptfunktionen nach TopDesign S. 177. */
const FKT = ['Energie übertragen', 'Stützen und tragen', 'Teile verbinden', 'Energie bereitstellen', 'Umweltschutz gewährleisten'] as const;
const ZU: Partial<Record<RkPos, [number, string]>> = {
  riemenscheibe: [0, 'Sie leitet Drehzahl und Drehmoment vom Riemen weiter.'], stirnrad: [0, 'Es gibt Drehzahl und Drehmoment an das nächste Rad weiter.'], welle: [0, 'Sie leitet das Drehmoment von der Scheibe zur Kupplung.'],
  gehaeuse: [1, 'Es ist das Basisteil. Alle anderen Teile stützen sich daran ab.'], lager: [1, 'Es lagert die drehende Welle im Gehäuse.'],
  schraube: [2, 'Sie verbindet den Deckel lösbar mit dem Gehäuse.'], stift: [2, 'Er verbindet den Flansch formschlüssig mit der Welle.'], passfeder: [2, 'Sie verbindet Welle und Nabe formschlüssig.'],
};

export const AUFGABEN_RK: Task[] = [
  task({
    id: 'zs17', karte: 'teile', stufe: 2, familie: 'bild', src: 'nach TopDesign S. 178 (eigene Zeichnung)',
    title: 'Rutschkupplung: Teile benennen',
    gen: () => {
      const pos = ziehe(RK, 4);
      return { pos, f: pos.map((x) => ziehe(RK.filter((y) => y !== x), 3)), o: reihen() };
    },
    draw: (p) => rutschkupplung(p.pos),
    loesungsbild: () => rutschkupplung(),
    text: () => 'Antriebseinheit mit Rutschkupplung: Ein Riemen treibt links die Welle an, rechts geht die Drehung über das Stirnrad weiter. Benenne die Positionen 1 bis 4.',
    asks: (p) => (p.pos as RkPos[]).map((x, i) => wahl(`Position ${i + 1}`, p.o[i], RK_NAME[x], (p.f[i] as RkPos[]).map((y) => [RK_NAME[y], `${RK_NAME[y]}: ${MERKMAL[y]}. Das passt hier nicht.`] as [string, string]))),
    tipps: () => ['Gleiche Schraffur = gleiches Teil. Wellen, Stifte, Schrauben, Passfedern und Kugeln sind längs nicht schraffiert.', 'Suche zuerst das Gehäuse, dann die Lager und die Welle.', 'Rechts folgen der Reihe nach: Flansch, Reibbelag, Stirnrad, Reibbelag, Druckscheibe, Tellerfedern, Mutter.'],
    loesung: (p) => [...(p.pos as RkPos[]).map((x, i) => `${i + 1}: ${RK_NAME[x]} (${MERKMAL[x]}).`), `Im Lösungsbild: ${RK.map((x, i) => `${i + 1} ${RK_NAME[x]}`).join(', ')}.`],
  }),
  task({
    id: 'zs18', karte: 'teile', stufe: 2, familie: 'begruenden', src: 'TopDesign S. 177–178',
    title: 'Rutschkupplung: Welche Hauptfunktion?',
    gen: () => {
      const je = (f: number) => (Object.keys(ZU) as RkPos[]).filter((k) => ZU[k]![0] === f);
      return { pos: ziehe([pick(je(0)), pick(je(1)), pick(je(2))], 3), o: reihen() };
    },
    draw: (p) => rutschkupplung(p.pos),
    text: () => 'Beim Zeichnungslesen teilt man die Teile nach ihrer Hauptfunktion ein. Ordne jedem Teil seine Hauptfunktion zu.',
    asks: (p) => (p.pos as RkPos[]).map((x, i) => {
      const [f, grund] = ZU[x]!;
      const uebrig = [0, 1, 2, 3, 4].filter((n) => n !== f && !((x === 'passfeder' || x === 'stift') && n === 0)).slice(0, 3);
      return wahl(`Teil ${i + 1}: ${RK_NAME[x]}`, p.o[i], FKT[f], uebrig.map((n) => [FKT[n], grund] as [string, string]));
    }),
    tipps: () => ['Frag dich: Leitet das Teil Drehung weiter, trägt es andere Teile oder hält es zwei Teile zusammen?', 'Stützen und tragen: Basisteile und Lager. Verbinden: Schrauben, Stifte, Welle-Nabe-Verbindungen.', 'Energie übertragen: Wellen, Räder, Scheiben.'],
    loesung: (p) => [...(p.pos as RkPos[]).map((x, i) => `${i + 1} ${RK_NAME[x]}: ${FKT[ZU[x]![0]]}. ${ZU[x]![1]}`), 'Die sechs Hauptfunktionen: Energie bereitstellen, Energie übertragen, stützen und tragen, Teile verbinden, Sicherheit gewährleisten, Umweltschutz gewährleisten.'],
  }),
  task({
    id: 'zs19', karte: 'teile', stufe: 3, familie: 'kette', src: 'nach TopDesign S. 178 (eigene Zeichnung)',
    title: 'Rutschkupplung: Funktion verstehen',
    gen: () => ({ o: reihen(4) }),
    draw: () => rutschkupplung(['riemenscheibe', 'passfeder', 'stift', 'belag', 'stirnrad', 'tellerfeder', 'mutter']),
    text: () => 'Das Stirnrad (5) sitzt lose drehbar auf der Welle. Die Tellerfedern (6) drücken es zwischen die Reibbeläge (4).',
    asks: (p) => [
      wahl('a) Wie kommt das Drehmoment auf das Stirnrad?', p.o[0], 'durch Reibung an den Belägen', [
        ['durch eine Passfeder im Stirnrad', 'Im Stirnrad ist keine Passfeder gezeichnet. Es sitzt lose auf der Welle.'],
        ['durch den Spannstift im Stirnrad', 'Der Spannstift (3) sitzt im Flansch, nicht im Stirnrad.'],
        ['durch das Gewinde der Stellmutter', 'Die Stellmutter spannt nur die Federn.'],
      ]),
      wahl('b) Das Stirnrad blockiert plötzlich. Was passiert?', p.o[1], 'Die Beläge rutschen, die Welle dreht weiter.', [
        ['Der Spannstift wird sofort abgeschert.', 'Vorher rutschen die Beläge. Genau davor schützt die Kupplung.'],
        ['Die Welle bleibt sofort stehen.', 'Die Kupplung rutscht durch. Die Welle kann weiterdrehen.'],
        ['Die Tellerfedern lösen das Stirnrad ganz.', 'Die Federn drücken weiter. Nur die Reibung reicht nicht mehr.'],
      ]),
      wahl('c) Die Kupplung soll ein grösseres Drehmoment übertragen. Was tun?', p.o[2], 'Stellmutter weiter anziehen', [
        ['Stellmutter etwas lösen', 'Dann drücken die Federn schwächer. Die Kupplung rutscht früher.'],
        ['Reibbeläge einfetten', 'Fett senkt die Reibungszahl. Die Kupplung rutscht früher.'],
        ['Längere Passfeder einbauen', 'Die Passfeder verbindet nur die Riemenscheibe mit der Welle.'],
      ]),
      wahl('d) Welche Reihenfolge hat der Kraftfluss?', p.o[3], '1 → 2 → Welle → 3 → Flansch → 4 → 5', [
        ['1 → 2 → Welle → 7 → 6 → 4 → 5', 'Mutter und Federn erzeugen die Anpresskraft. Das Drehmoment geht über Stift und Flansch zum Belag.'],
        ['1 → 3 → Welle → 2 → Flansch → 4 → 5', 'Passfeder (2) und Spannstift (3) sind vertauscht.'],
        ['5 → 4 → Flansch → 3 → Welle → 2 → 1', 'Das ist der Weg rückwärts. Der Antrieb ist die Riemenscheibe (1).'],
      ]),
    ],
    tipps: () => ['Folge der Drehung von links nach rechts: Welches Teil nimmt das nächste mit?', 'Anpresskraft mal Reibungszahl gibt die Reibungskraft.', 'Die Stellmutter drückt die Tellerfedern zusammen. Mehr Federweg = mehr Anpresskraft.'],
    loesung: () => [
      'a) Reibschluss: Die Tellerfedern pressen das Stirnrad zwischen die Reibbeläge.',
      'b) Überlastschutz: Wird das Drehmoment zu gross, rutschen die Beläge. Die übrigen Teile bleiben ganz.',
      'c) Stellmutter anziehen: Federkraft und Reibungskraft steigen, das Rutschmoment auch.',
      'd) Riemenscheibe (1) → Passfeder (2) → Welle → Spannstift (3) → Flansch → Reibbelag (4) → Stirnrad (5).',
      'Ein Teil des Drehmoments geht auch über Druckscheibe und zweiten Belag, wenn die Druckscheibe mit der Welle dreht.',
    ],
  }),
  task({
    id: 'zs20', karte: 'stueckliste', stufe: 3, familie: 'kette', src: 'nach TopDesign S. 178 (eigene Zeichnung); TB (Passfedern, Rillenkugellager)',
    title: 'Stückliste zur Rutschkupplung ausfüllen',
    gen: () => ({ z: pick([0, 1, 2, 3]), L: pick([25, 28, 32]), o: reihen(4) }),
    draw: () => rutschkupplung(['lager', 'passfeder', 'belag', 'buechse', 'stift', 'schraube']),
    text: (p) => `Du füllst die Stückliste aus. Die Welle hat überall ⌀${WELLE_RK[p.z].d} mm, die Passfeder (2) ist ${p.L} mm lang und rundstirnig. Die Kugellager (1) gehören zur Lagerreihe 62. Nimm das Tabellenbuch dazu.`,
    asks: (p) => {
      const w = WELLE_RK[p.z], n = WELLE_RK[p.z === 3 ? 2 : p.z + 1];
      const pf = (b: number, h: number) => `${b} × ${h} × ${p.L}`;
      return [
        { k: 'a) Menge der Rillenkugellager (1)', unit: 'Stück', v: 2, d: 0, tol: 0.001 },
        wahl('b) Kurzzeichen der Rillenkugellager (1)', p.o[0], `62${w.kz}`, [
          [`63${w.kz}`, '63 ist eine andere Lagerreihe (breiter, grösserer Aussendurchmesser).'],
          [`62${w.d}`, `Die letzten zwei Ziffern sind die Bohrungskennzahl, nicht der Durchmesser: ${w.d} : 5 = ${w.kz}.`],
          [`62${n.kz}`, `Die Bohrungskennzahl ${n.kz} gehört zu ⌀${n.d} mm. Kennzahl × 5 = Bohrung.`],
        ]),
        wahl('c) Masse b × h × l der Passfeder (2) in mm', p.o[1], pf(w.b, w.h), [
          [pf(w.fb, w.fh), `Das ist die Passfeder für einen anderen Wellendurchmesser. Zeile mit ⌀${w.d} mm nehmen.`],
          [`${w.b} × ${p.L} × ${w.h}`, 'Reihenfolge: Breite × Höhe × Länge.'],
          [pf(w.b + 4, w.h + 2), `Zu gross. In der Tabelle steht für ⌀${w.d} mm: ${w.b} × ${w.h}.`],
        ]),
        { k: 'd) Menge der Reibbeläge (3)', unit: 'Stück', v: 2, d: 0, tol: 0.001 },
        wahl('e) Welches Teil braucht eine eigene Einzelteilzeichnung?', p.o[2], 'Distanzbüchse (4)', [
          ['Spannstift (5)', 'Ein Normteil. In der Stückliste genügt die Normbezeichnung.'],
          ['Zylinderschraube (6)', 'Ein Normteil. In der Stückliste genügt die Normbezeichnung.'],
          ['Rillenkugellager (1)', 'Ein Kaufteil nach Norm. Das Kurzzeichen genügt.'],
        ]),
      ];
    },
    fehler: () => [
      { ask: 0, v: 4, msg: 'Oben und unten im Schnitt siehst du das gleiche Lager. Es ist ein Ring um die Welle.' },
      { ask: 3, v: 4, msg: 'Oben und unten ist es derselbe Ring. Zähle nur die Scheiben links und rechts vom Stirnrad.' },
    ],
    tipps: () => ['Runde Teile erscheinen im Schnitt zweimal: über und unter der Achse. Es ist trotzdem ein Teil.', 'Bohrungskennzahl ab 04: Kennzahl × 5 = Bohrungsdurchmesser.', 'Passfeder: im Tabellenbuch die Zeile mit dem Wellendurchmesser suchen, b × h ablesen.'],
    loesung: (p) => {
      const w = WELLE_RK[p.z];
      return [
        `a) 2 Stück, eines links und eines rechts im Gehäuse. b) ${w.d} : 5 = ${w.kz}, also 62${w.kz}.`,
        `c) ⌀${w.d} mm: b × h = ${w.b} × ${w.h}, also ${w.b} × ${w.h} × ${p.L} mm, Form A (rundstirnig).`,
        'd) 2 Stück, links und rechts vom Stirnrad.',
        'e) Die Distanzbüchse stellt man selbst her. Normteile und Kaufteile stehen nur mit Bezeichnung in der Stückliste.',
      ];
    },
  }),
];

/** Welle → Bohrungskennzahl, Passfeder b × h (DIN 6885-1), daneben eine falsche Nachbarzeile. */
const WELLE_RK = [
  { d: 20, kz: '04', b: 6, h: 6, fb: 8, fh: 7 }, { d: 25, kz: '05', b: 8, h: 7, fb: 6, fh: 6 },
  { d: 35, kz: '07', b: 10, h: 8, fb: 8, fh: 7 }, { d: 40, kz: '08', b: 12, h: 8, fb: 10, fh: 8 },
];
