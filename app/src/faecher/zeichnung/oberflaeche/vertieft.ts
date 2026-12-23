// Paket G1 (22.12.2026): Oberflächenangaben nach ISO 1302 vertieft (ob22–ob31), dazu «Alt und neu» (ob32–ob34).
// Quellen: Normen-Auszug 2018 S. 87–94 (2.8), NA 2022 S. 204, 209, 210 (ISO 1302 dort noch gültig), Tabellenbuch S. 99–102,
// ISO-GPS-Guide S. 126–132 (nur Karte «Alt und neu»). Eigene Motive und Werte.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  VERFAHREN, abgekuerzt, altNeu, anMassUndRahmen, dreiZeichnungen, messwerte, rillenAnsichten, rundumAltNeu, stufenbolzen,
  symbolLesen, symbolWahl, verfahrenRa, zapfenFehler, type Angaben, type Rillen, type SymOpt, type Umriss,
} from './bilder';
import { anzahlUeber, erlaubteUeber, gut16, letztesRz } from './rechnen';

const o5 = (n = 6) => [...Array(n)].map(() => mische(5));
const NB = '\u00a0';

/** Angaben für die umgekehrte Aufgabe «Symbol zusammensetzen». */
const FAELLE: { a: Angaben; satz: string }[] = [
  { a: { verf: 'geschliffen', ra: 'Ra 0,8', ra2: 'Rz 4', rille: '⊥', zugabe: '0,3' }, satz: 'Die Fläche wird geschliffen. Die Rillen liegen rechtwinklig zur Projektionsebene. Vorher bleiben 0,3 mm Zugabe stehen. Ra höchstens 0,8 µm, dazu Rz höchstens 4 µm.' },
  { a: { verf: 'gefräst', ra: 'Ra 3,2', ra2: 'Rz 16', rille: '=', zugabe: '1,5' }, satz: 'Zugabe 1,5 mm, dann fräsen. Ra höchstens 3,2 µm, dazu Rz höchstens 16 µm. Die Rillen liegen parallel zur Projektionsebene.' },
  { a: { verf: 'gehont', ra: 'Ra 0,4', ra2: 'Rz 2,5', rille: 'X', zugabe: '0,1' }, satz: 'Die Rillen kreuzen sich schräg, denn es wird gehont. Dafür bleiben 0,1 mm Zugabe. Ra höchstens 0,4 µm, dazu Rz höchstens 2,5 µm.' },
];

const RILLE: Record<Rillen, [string, string]> = { waagrecht: ['=', '⊥'], senkrecht: ['⊥', '='], kreuz: ['X', 'X'] };

/** Vier Funktionen mit passendem Symbol. */
const FUNKTION: { t: string; o: SymOpt; w: string }[] = [
  { t: 'Laufbahn im Hydraulikzylinder: Der Ölfilm soll in gekreuzten Spuren haften.', o: { art: 'spanend', verf: 'gehont', ra: 'Ra 0,4', rille: 'X' }, w: 'gekreuzte Rillen (X) vom Honen' },
  { t: 'Dichtfläche am Flansch: Keine Rille darf von innen nach aussen führen.', o: { art: 'spanend', verf: 'gedreht', ra: 'Ra 1,6', rille: 'C' }, w: 'Rillen zentrisch zur Mitte (C)' },
  { t: 'Aussenseite eines Gussgehäuses: Sie bleibt so, wie sie aus der Form kommt.', o: { art: 'spanlos' }, w: 'Kreis: kein Materialabtrag, Anlieferungszustand' },
  { t: 'Kante einer Abdeckung: Der Betrieb wählt das Verfahren, Ra höchstens 12,5 µm.', o: { ra: 'Ra 12,5' }, w: 'offenes Grundsymbol: jedes Verfahren erlaubt' },
];

export const ergaenzung: Task[] = [
  task({
    id: 'ob22', karte: 'symbole', stufe: 2, familie: 'umgekehrt', title: 'Symbol selbst zusammensetzen', src: 'NA S. 88, Fig. 88/2',
    gen: () => ({ f: pick([0, 1, 2]), o: o5() }),
    text: (p) => `${FAELLE[p.f].satz}<br>Skizziere zuerst das ganze Symbol auf Papier. Ordne dann zu: Was steht an welcher Position?`,
    asks: (p) => {
      const a = FAELLE[p.f].a;
      const E: [string, string][] = [['a', a.ra], ['b', a.ra2], ['c', a.verf], ['d', a.rille], ['e', a.zugabe]];
      const ORT: Record<string, string> = { a: 'direkt unter dem Strich', b: 'unter der ersten Kenngrösse', c: 'über dem Strich', d: 'unten, gleich rechts vom Dreieck', e: 'links vom Dreieck' };
      return E.map(([pos, r], i) => wahl(`${pos}) Position ${pos}: ${ORT[pos]}`, p.o[i], r,
        E.filter(([q]) => q !== pos).map(([q, t]) => [t, `«${t}» gehört an Position ${q}: ${ORT[q]}.`] as [string, string])));
    },
    tipps: () => ['Unter dem Strich stehen die Kenngrössen: a zuerst, b darunter.', 'Über dem Strich steht das Verfahren (c).', 'Neben dem Dreieck: links die Zugabe in mm (e), rechts die Rillenrichtung (d).'],
    loesung: (p) => {
      const a = FAELLE[p.f].a;
      return [`a = ${a.ra}, b = ${a.ra2}, c = ${a.verf}, d = ${a.rille}, e = ${a.zugabe}.`, 'Das Symbol hat eine Querlinie, weil das Verfahren Material abträgt.', 'Ra und Rz stehen in µm, die Zugabe in mm. Einheiten schreibt man nicht ins Symbol.'];
    },
    loesungsbild: (p) => symbolLesen(FAELLE[p.f].a),
  }),

  task({
    id: 'ob23', karte: 'symbole', stufe: 3, familie: 'bild', title: 'Rillenrichtung: Auf die Ansicht kommt es an', src: 'NA S. 90, Tab. 90/1',
    gen: () => ({ r: pick(['waagrecht', 'senkrecht', 'kreuz'] as Rillen[]), o: o5() }),
    draw: (p) => rillenAnsichten(p.r),
    text: () => 'Die Oberseite einer Platte wird bearbeitet. Die Draufsicht zeigt die Rillen. Das Symbol kann in der Vorderansicht (1) oder in der Seitenansicht (2) stehen. Welches Zeichen gehört an die Stelle «?»',
    asks: (p) => {
      const W: Record<string, string> = {
        '=': '= heisst: Rillen parallel zur Projektionsebene dieser Ansicht.',
        '⊥': '⊥ heisst: Rillen rechtwinklig zur Projektionsebene dieser Ansicht.',
        X: 'X heisst: Rillen gekreuzt in zwei schrägen Richtungen.', M: 'M heisst: mehrfache Richtungen, also mehr als zwei.',
      };
      const q = (k: string, r: string, i: number) => wahl(k, p.o[i], r, ['=', '⊥', 'X', 'M'].filter((z) => z !== r).map((z) => [z, W[z]] as [string, string]));
      const [v, s] = RILLE[p.r];
      return [
        q('a) Zeichen bei Symbol 1 (Vorderansicht)', v, 0),
        q('b) Zeichen bei Symbol 2 (Seitenansicht)', s, 1),
        p.r === 'kreuz'
          ? wahl('c) Welches Verfahren macht dieses Muster?', p.o[2], 'Honen', [['Längsdrehen', 'Beim Längsdrehen laufen die Rillen alle in eine Richtung.'], ['Plandrehen', 'Beim Plandrehen entstehen Kreise um die Mitte (C).']])
          : wahl('c) Wie fährt der Taster in der Draufsicht?', p.o[2], p.r === 'waagrecht' ? 'von oben nach unten' : 'von links nach rechts', [[p.r === 'waagrecht' ? 'von links nach rechts' : 'von oben nach unten', 'So fährt er in der Rille entlang. Er muss quer zu den Rillen fahren.'], ['schräg unter 45 Grad', 'Gemessen wird rechtwinklig zu den Rillen.']]),
      ];
    },
    tipps: () => ['Projektionsebene der Vorderansicht: Du schaust von vorn. Die Ebene läuft von links nach rechts.', 'Projektionsebene der Seitenansicht: Du schaust von links. Die Ebene läuft in der Draufsicht von oben nach unten.', 'Laufen die Rillen gleich wie die Ebene: =. Laufen sie auf dich zu: ⊥.'],
    loesung: (p) => [
      ...(p.r === 'kreuz' ? ['Gekreuzte Rillen sind in jeder Ansicht X.', 'c) Honen: Drehen und Hub zusammen geben gekreuzte Spuren.'] : [
        `a) Vorderansicht: ${p.r === 'waagrecht' ? 'Die Rillen laufen von links nach rechts, also parallel zur Projektionsebene' : 'Die Rillen laufen auf dich zu, also rechtwinklig zur Projektionsebene'} → <b>${RILLE[p.r][0]}</b>.`,
        `b) Seitenansicht: Du schaust von links. Jetzt ist es umgekehrt → <b>${RILLE[p.r][1]}</b>.`,
        'c) Der Taster fährt quer zu den Rillen. Nur so sieht er Spitzen und Täler.']),
      'Gleiche Fläche, gleiche Rillen, aber je nach Ansicht ein anderes Zeichen.',
      'Neu nach ISO 21920 (GPS-Guide): Das Zeichen gilt zur Ebene im Schnittebenen-Indikator, nicht mehr zur Ansicht.',
    ],
    loesungsbild: (p) => rillenAnsichten(p.r, RILLE[p.r]),
  }),

  task({
    id: 'ob24', karte: 'regeln', stufe: 2, familie: 'bild', title: 'Sammelangabe mit Klammer deuten', src: 'NA S. 92, 2.8.3.4.2',
    gen: () => ({ ra: pick([['Ra 0,8', 'Ra 3,2', 'Ra 6,3'], ['Ra 0,4', 'Ra 1,6', 'Ra 12,5'], ['Ra 0,8', 'Ra 1,6', 'Ra 6,3']] as [string, string, string][]), o: o5() }),
    draw: (p) => stufenbolzen(p.ra),
    text: () => 'Ein Bolzen hat drei Durchmesser. Er hat keine Fasen und keine Rundungen. Zwei Flächen haben ein eigenes Symbol. Beim Schriftfeld steht die Sammelangabe.',
    asks: (p) => [
      { k: 'a) Ra für die Mantelfläche A', unit: 'µm', v: Number(p.ra[2].slice(3).replace(',', '.')), exakt: true },
      { k: 'b) Für wie viele Flächen gilt die Sammelangabe?', unit: 'Flächen', v: 5, exakt: true },
      wahl('c) Das leere Symbol in der Klammer heisst …', p.o[0], 'Es gibt abweichende Angaben am Teil', [['Die übrigen Flächen bleiben roh', 'Roh wäre ein Symbol mit Kreis. Das Grundsymbol in der Klammer weist nur auf die Ausnahmen hin.'], ['Das Verfahren darf man frei wählen', 'Das gilt für das Grundsymbol an einer Fläche. In der Klammer weist es auf die Ausnahmen hin.']]),
      wahl('d) Was darf auch in der Klammer stehen?', p.o[1], `${p.ra[0]} und ${p.ra[1]}, je mit Symbol`, [[`${p.ra[0]} und ${p.ra[2]}, je mit Symbol`, `${p.ra[2]} steht schon vor der Klammer. In die Klammer gehören die Ausnahmen.`], [`nur ${p.ra[0]}, der feinste Wert`, 'In der Klammer stehen dann alle Ausnahmen, nicht nur eine.']]),
    ],
    fehler: () => [
      { ask: 1, v: 7, msg: 'Das sind alle Flächen des Bolzens. Zwei davon haben ein eigenes Symbol.' },
      { ask: 1, v: 2, msg: 'So viele Flächen haben ein eigenes Symbol. Gefragt sind die übrigen.' },
      { ask: 1, v: 3, msg: 'Zähle auch die ebenen Flächen: Stirnflächen und Schultern.' },
    ],
    tipps: () => ['Vor der Klammer: gilt für alle Flächen ohne eigenes Symbol.', 'In der Klammer: Hinweis auf die Ausnahmen.', 'Flächen zählen: 3 Mantelflächen, 2 Schultern, 2 Stirnflächen.'],
    loesung: (p) => [
      'Formel ohne Zahlen: Flächen mit Sammelangabe = alle Flächen − Flächen mit eigenem Symbol',
      `a) Fläche A hat kein eigenes Symbol. Es gilt die Sammelangabe: <b>${p.ra[2]}</b>.`,
      'b) 3 Mantelflächen + 2 Schultern + 2 Stirnflächen = 7. Davon haben 2 ein eigenes Symbol: 7 − 2 = <b>5</b>.',
      `c) Das leere Grundsymbol sagt: Es gibt Ausnahmen, schau in der Zeichnung. d) Gleichwertig: ${p.ra[2]} (${p.ra[0]} ${p.ra[1]}), jeder Wert mit seinem Symbol.`,
    ],
    loesungsbild: (p) => stufenbolzen(p.ra, true),
  }),

  task({
    id: 'ob25', karte: 'regeln', stufe: 2, familie: 'fehler', title: 'Abgekürzte Angabe: x, y und z', src: 'NA S. 92, 2.8.3.4.3',
    gen: () => ({ w: pick([['Ra 1,6', 'Ra 6,3', 'Ra 12,5'], ['Ra 0,8', 'Ra 3,2', 'Ra 6,3'], ['Rz 6,3', 'Rz 25', 'Rz 63']] as [string, string, string][]), o: o5() }),
    draw: (p) => abgekuerzt(...p.w),
    text: () => 'Führungsleiste, Ansicht von vorn. Der Zeichner hat lange Angaben mit Kleinbuchstaben abgekürzt. Ein Fehler ist drin.',
    asks: (p) => {
      const [x, y, r] = p.w;
      const q = (k: string, i: number, a: string, f: [string, string][]) => wahl(k, p.o[i], a, f);
      return [
        q('a) Der Nutgrund braucht höchstens …', 0, y, [[x, `${x} gehört zu x, also zu den beiden Führungsflächen oben.`], [r, `${r} gilt für Flächen ohne eigenes Symbol.`]]),
        q('b) Die linke Seitenfläche braucht höchstens …', 1, r, [[x, 'Dort steht kein x. Ohne eigenes Symbol gilt die Sammelangabe.'], [y, 'Dort steht kein y. Ohne eigenes Symbol gilt die Sammelangabe.']]),
        q('c) Wo steckt der Fehler?', 2, 'z ist nirgends erklärt', [['x kommt zweimal vor', 'Das ist erlaubt. Dafür ist die Abkürzung da.'], ['y steht in der Nut', 'Das ist erlaubt. Das Symbol zeigt von aussen auf den Nutgrund.']]),
        q('d) Wann ist die Abkürzung sinnvoll?', 3, 'lange Angabe oder wenig Platz', [['bei allen Flächen ohne Funktion', 'Dafür gibt es die Sammelangabe.'], ['bei Flächen, die roh bleiben', 'Roh bleibende Flächen bekommen das Symbol mit Kreis.']]),
      ];
    },
    tipps: () => ['Suche den Buchstaben in der Erklärung beim Schriftfeld.', 'Keine Angabe an der Fläche: Es gilt die Sammelangabe.', 'Jeder Buchstabe in der Zeichnung braucht eine Erklärung.'],
    loesung: (p) => [`a) Am Nutgrund steht y → <b>${p.w[1]}</b>.`, `b) Kein Symbol an der Seitenfläche → Sammelangabe <b>${p.w[2]}</b>.`, `c) z steht an der Unterseite. Es fehlt «z = …» beim Schriftfeld. x bedeutet ${p.w[0]} und darf mehrmals vorkommen.`, 'd) Die Abkürzung hilft bei langen Angaben oder wenig Platz. Die Bedeutung muss an anderer Stelle der Zeichnung stehen.'],
  }),

  task({
    id: 'ob26', karte: 'regeln', stufe: 3, familie: 'fehler', title: 'Zapfen: Fünf Angaben prüfen', src: 'NA S. 91–92, TopDesign Kap. 7',
    gen: () => ({ r: mische(4) }),
    draw: () => zapfenFehler(),
    text: () => 'Ein Zapfen wird rundum gedreht. Prüfe die Nummern der Reihe nach von 1 bis 5. Welche Angabe bleibt, welche ist falsch?',
    asks: (p) => {
      const R = ['richtig, bleibt so', 'Fläche schon angegeben', 'Ra-Wert ohne Symbol', 'Spitze zeigt von innen'];
      const opts = p.r.map((i) => R[i]);
      const q = (k: string, r: number, why: string) => ({ kind: 'choice' as const, k, opts, a: p.r.indexOf(r), why: p.r.map((i) => (i === r ? undefined : why)) });
      return [
        q('1 (Ra 0,8 oben am Zapfen)', 0, 'Nummer 1 ist richtig: von aussen, lesbar von unten, dort wo ⌀25 h6 bemasst ist.'),
        q('2 (Ra 0,8 unten am Zapfen)', 1, 'Oben und unten ist es dieselbe Mantelfläche. Sie ist mit Nummer 1 schon angegeben.'),
        q('3 (Ra 6,3 über dem Bund)', 2, 'Hier steht nur «Ra 6,3». Ein Wert gehört immer zu einem Symbol.'),
        q('4 (Ra 3,2 rechts an der Stirnfläche)', 3, 'Das Dreieck liegt im Material. Die Spitze muss von aussen auf die Fläche zeigen.'),
        q('5 (Ra 1,6 rechts unten)', 0, 'Nummer 5 ist richtig: Hinweislinie mit Pfeil von aussen auf die Fläche, lesbar von unten.'),
      ];
    },
    tipps: () => ['Eine Mantelfläche siehst du in der Ansicht oben und unten. Es ist trotzdem nur eine Fläche.', 'Drei Fragen pro Nummer: Ist ein Symbol da? Zeigt es von aussen auf die Fläche? Ist die Fläche neu?', 'Zwei Angaben sind richtig, drei sind falsch.'],
    loesung: () => ['1 richtig: Die Fläche ist dort auch bemasst.', '2 falsch: dieselbe Mantelfläche wie 1. Jede Fläche bekommt nur ein Symbol.', '3 falsch: Der Ra-Wert steht ohne Symbol. So ist unklar, ob Material abgetragen werden muss.', '4 falsch: Die Spitze zeigt von innen. Richtig ist von aussen oder mit einer Hinweislinie.', '5 richtig: Hinweislinie mit Pfeil auf die Mantelfläche des rechten Absatzes.'],
  }),

  task({
    id: 'ob27', karte: 'messen', stufe: 3, familie: 'rechnen', title: 'Messprotokoll: 16%-Regel gegen max-Regel', src: 'NA S. 89, NA 2022 S. 210, TB S. 100',
    gen: () => {
      const n = pick([20, 25]), k = pick([1, 2, 3, 4, 5]), g = pick([0.8, 1.6, 3.2]);
      // k Werte darüber, 2 Werte genau auf der Grenze (zählen nicht), Rest darunter
      const w = [...Array(n)].map((_, i) => Math.round(10 * (i < k ? g + pick([0.1, 0.2, 0.3]) : i < k + 2 ? g : g - pick([0.1, 0.2, 0.3, 0.4]))) / 10);
      return { g, k, w: mische(n).map((i) => w[i]), teil2: pick([0, 0.1]), o: o5() };
    },
    draw: (p) => messwerte(p.w, p.g, `Ra ${fmt(p.g)}`),
    text: (p) => `Geg.: Zeichnungsangabe Ra ${fmt(p.g)} und das Messprotokoll mit ${p.w.length} Werten.<br>Ges.: a) Anzahl Werte über dem Grenzwert, b) Anteil, c) Urteil, d) wie viele Werte höchstens darüber liegen dürfen, e) Urteil für ein zweites Teil mit der Angabe «Ramax${NB}${fmt(p.g)}». Sein höchster Messwert ist ${fmt(p.g + p.teil2, 1)} µm.`,
    asks: (p) => {
      const n = p.w.length, k = anzahlUeber(p.w, p.g), ok = gut16(k, n), ok2 = p.teil2 === 0;
      return [
        { k: 'a) Werte über dem Grenzwert', unit: 'Werte', v: k, exakt: true },
        { k: 'b) Anteil', unit: '%', v: (100 * k) / n, d: 0 },
        wahl('c) Urteil für das erste Teil', p.o[0], ok ? 'gut, höchstens 16 % darüber' : 'Ausschuss, mehr als 16 % darüber', [[ok ? 'Ausschuss, mehr als 16 % darüber' : 'gut, höchstens 16 % darüber', `${k} von ${n} sind ${fmt((100 * k) / n, 0)} %. Die Grenze ist 16 %, genau 16 % ist noch gut.`]]),
        { k: 'd) Höchstens erlaubte Anzahl darüber', unit: 'Werte', v: erlaubteUeber(n), exakt: true },
        wahl('e) Urteil für das zweite Teil', p.o[1], ok2 ? 'gut, kein Wert liegt darüber' : 'Ausschuss, ein Wert liegt darüber', [[ok2 ? 'Ausschuss, ein Wert liegt darüber' : 'gut, kein Wert liegt darüber', ok2 ? 'Der höchste Wert ist gleich dem Grenzwert. Er liegt nicht darüber.' : 'Bei max darf kein einziger Messwert über dem Grenzwert liegen.']]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.k + 2, msg: 'Werte genau auf dem Grenzwert zählen nicht. Sie liegen nicht darüber.' }],
    tipps: () => ['Nur Werte grösser als der Grenzwert zählen. Gleich gross ist noch gut.', 'Anteil = Anzahl darüber : Anzahl Messwerte × 100 %. Ohne Zusatz gilt die 16%-Regel.', 'd) Rechne 16 % der Anzahl Messwerte und runde ab.'],
    loesung: (p) => {
      const n = p.w.length, k = anzahlUeber(p.w, p.g);
      return [
        'Formel ohne Zahlen: Anteil = Anzahl darüber : Anzahl Messwerte × 100 %',
        `a) Über ${fmt(p.g)} µm liegen <b>${k}</b> Werte. Die 2 Werte mit genau ${fmt(p.g)} µm zählen nicht.`,
        `b) ${k} : ${n} × 100 % = <b>${fmt((100 * k) / n, 0)} %</b>`,
        `c) ${gut16(k, n) ? 'Nicht mehr als 16 % → <b>gut</b>' : 'Mehr als 16 % → <b>Ausschuss</b>'}.`,
        `d) 0,16 × ${n} = ${fmt(0.16 * n, 1)} → abrunden: <b>${erlaubteUeber(n)}</b> Werte.`,
        `e) max-Regel: ${p.teil2 === 0 ? 'Der höchste Wert liegt genau auf dem Grenzwert, keiner darüber → <b>gut</b>' : 'Ein Wert liegt darüber → <b>Ausschuss</b>'}.`,
        'Neu nach ISO 21920 (GPS-Guide): Ohne Zusatz gilt die Höchstwert-Regel, die 16%-Regel nur mit «T16%».',
      ];
    },
    loesungsbild: (p) => messwerte(p.w, p.g, `Ra ${fmt(p.g)}`, true),
  }),

  task({
    id: 'ob28', karte: 'kenngroessen', stufe: 3, familie: 'umgekehrt', title: 'Knobelaufgabe: Wie rau darf Strecke 5 sein?', src: 'NA S. 89, Fig. 89/1',
    gen: () => {
      const soll = pick([10, 16, 25]);
      const d = [...Array(4)].map(() => pick([-3, -2, -1, 1, 2]));
      if (d.reduce((a, b) => a + b, 0) === 0) d[0] = d[0] === -3 ? -2 : -3; // sonst wäre Rz5 gleich dem Grenzwert
      return { soll, r: d.map((x) => soll + x), plus: pick([2, 3, 4]) };
    },
    text: (p) => `Geg.: Zeichnungsangabe Rz${NB}${p.soll}. Vier von fünf Einzelmessstrecken sind schon ausgewertet: Rz1 = ${p.r[0]} µm, Rz2 = ${p.r[1]} µm, Rz3 = ${p.r[2]} µm, Rz4 = ${p.r[3]} µm.<br>Ges.: a) grösster Wert Rz5, damit der Mittelwert Rz gerade noch ${p.soll} µm ist, b) Rz, wenn Rz5 um ${p.plus} µm grösser wird als in a).<br>Tipp zum Start: Mach eine Skizze mit fünf Balken.`,
    asks: (p) => [
      { k: 'a) Rz5 höchstens', unit: 'µm', v: letztesRz(p.soll, p.r), d: 0 },
      { k: 'b) Rz mit dem grösseren Rz5', unit: 'µm', v: p.soll + p.plus / 5, d: 1, tol: 0.003 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.soll, msg: 'Der Grenzwert gilt für den Mittelwert, nicht für jede einzelne Strecke.' },
      { ask: 1, v: p.soll + p.plus, msg: `Rz5 zählt nur zu einem Fünftel. ${p.plus} µm mehr in einer Strecke geben ${p.plus} : 5 mehr im Mittelwert.` },
    ],
    tipps: () => ['Rz ist der Mittelwert aus fünf Strecken.', 'Mittelwert × 5 = Summe, die alle fünf zusammen haben dürfen.', 'Zieh die vier bekannten Werte ab. Der Rest gehört Strecke 5.'],
    loesung: (p) => {
      const s = p.r.reduce((a, b) => a + b, 0);
      return [
        'Formel ohne Zahlen: Rz5 = 5 · Rz − (Rz1 + Rz2 + Rz3 + Rz4)',
        `Erlaubte Summe: 5 · ${p.soll} = ${5 * p.soll} µm. Schon verbraucht: ${p.r.join(' + ')} = ${s} µm.`,
        `a) Rz5 = ${5 * p.soll} − ${s} = <b>${letztesRz(p.soll, p.r)} µm</b>`,
        `b) ${p.plus} µm mehr auf fünf Strecken verteilt: ${p.plus} : 5 = ${fmt(p.plus / 5, 1)} µm. Rz = ${p.soll} + ${fmt(p.plus / 5, 1)} = <b>${fmt(p.soll + p.plus / 5, 1)} µm</b>`,
        'Merke: Eine Strecke darf über dem Grenzwert liegen, wenn die anderen es ausgleichen.',
      ];
    },
  }),

  task({
    id: 'ob29', karte: 'regeln', stufe: 2, familie: 'bild', title: 'Symbol auf Masslinie und Toleranzrahmen', src: 'NA S. 91, Fig. 91/2 und 91/3',
    gen: () => ({ w: pick([['⌀20 H7', 'Ra 0,8', 'Ra 3,2', 'Ra 12,5'], ['⌀25 H8', 'Ra 1,6', 'Ra 0,8', 'Ra 6,3'], ['⌀16 H7', 'Ra 0,8', 'Ra 1,6', 'Ra 6,3']]), o: o5() }),
    draw: (p) => anMassUndRahmen(p.w[0], p.w[1], p.w[2]),
    text: (p) => `Platte mit Durchgangsbohrung im Schnitt. Ein Symbol steht auf der Masslinie, eines auf dem Toleranzrahmen. Beim Schriftfeld steht ${p.w[3]} als Sammelangabe.`,
    asks: (p) => {
      const [, b, o, s] = p.w;
      return [
        wahl('a) Die Wand der Bohrung braucht höchstens …', p.o[0], b, [[o, 'Das Symbol auf dem Toleranzrahmen gilt für die Fläche beim Pfeil: die Oberseite.'], [s, 'Die Bohrung hat ein eigenes Symbol auf der Masslinie. Die Sammelangabe gilt nicht.']]),
        wahl('b) Die Oberseite braucht höchstens …', p.o[1], o, [[b, 'Das Symbol auf der Masslinie gilt für die bemasste Bohrung.'], [s, 'Die Oberseite hat ein eigenes Symbol auf dem Toleranzrahmen.']]),
        wahl('c) Die Unterseite braucht höchstens …', p.o[2], s, [[b, 'Dieses Symbol gilt nur für die Bohrung.'], [o, 'Der Pfeil zeigt nur auf die Oberseite.']]),
        wahl('d) Wann darf das Symbol so stehen?', p.o[3], 'wenn man es nicht falsch verstehen kann', [['wenn die Fläche feiner als Ra 1,6 ist', 'Der Ra-Wert spielt dafür keine Rolle.'], ['wenn die Fläche keine Toleranz hat', 'Umgekehrt: Bohrung und Oberseite sind hier beide toleriert.']]),
      ];
    },
    tipps: () => ['Folge der Linie: Welche Fläche misst das Mass? Welche Fläche trifft der Pfeil?', 'Das Symbol gilt für das Element, zu dem Mass oder Rahmen gehört.', 'Keine Angabe: Sammelangabe.'],
    loesung: (p) => [`a) Masslinie der Bohrung → Bohrungswand <b>${p.w[1]}</b>.`, `b) Toleranzrahmen mit Pfeil auf die Oberseite → <b>${p.w[2]}</b>.`, `c) Unterseite ohne eigenes Symbol → Sammelangabe <b>${p.w[3]}</b>.`, 'd) Erlaubt, sofern keine Fehlinterpretation möglich ist. Sonst direkt an die Fläche oder mit Hinweislinie.'],
    loesungsbild: (p) => anMassUndRahmen(p.w[0], p.w[1], p.w[2], true),
  }),

  task({
    id: 'ob30', karte: 'symbole', stufe: 2, familie: 'umgekehrt', title: 'Von der Funktion zum Symbol', src: 'NA S. 87, 90, 93',
    gen: () => { const [a, b] = mische(4); return { a, b, o: mische(4) }; },
    draw: (p) => symbolWahl(p.o.map((i) => FUNKTION[i].o)),
    text: (p) => `Welches Symbol passt zur Aufgabe der Fläche?<br><b>Fläche 1:</b> ${FUNKTION[p.a].t}<br><b>Fläche 2:</b> ${FUNKTION[p.b].t}`,
    asks: (p) => [p.a, p.b].map((f, i) => ({
      kind: 'choice' as const, k: `Fläche ${i + 1}`, opts: ['A', 'B', 'C', 'D'], a: p.o.indexOf(f),
      why: p.o.map((x, j) => (x === f ? undefined : `${'ABCD'[j]}: ${FUNKTION[x].w}. Das passt nicht zu Fläche ${i + 1}.`)),
    })),
    tipps: () => ['Zuerst die Art: Querlinie (Material weg), Kreis (Material bleibt) oder offen (egal)?', 'Dann das Zeichen für die Rillen: X gekreuzt, C zentrisch zur Mitte.', 'Lies die Aufgabe der Fläche: Was passiert dort im Betrieb?'],
    loesung: (p) => [...[p.a, p.b].map((f, i) => `Fläche ${i + 1}: <b>${'ABCD'[p.o.indexOf(f)]}</b>, ${FUNKTION[f].w}.`), 'Ohne Querlinie und ohne Kreis ist das Verfahren frei.'],
  }),

  task({
    id: 'ob31', karte: 'kenngroessen', stufe: 2, familie: 'schaetzen', title: 'Welches Verfahren schafft den Ra-Wert?', src: 'TB S. 102',
    gen: () => ({ f: pick([[0.1, 5], [0.4, 4], [25, 0]] as [number, number][]), zeile: pick([1, 2, 3]), o: o5() }),
    draw: () => verfahrenRa(),
    text: (p) => `Das Diagramm zeigt, welche Rauheit bei üblicher Fertigung erreichbar ist (Werte aus dem Tabellenbuch, Auswahl).<br>Eine Fläche braucht Ra ${fmt(p.f[0], 2)}.`,
    asks: (p) => {
      const [ra, r] = p.f, z = VERFAHREN[p.zeile];
      const why = (i: number) => { const v = VERFAHREN[i]; return `${v.n}: üblich Ra ${fmt(v.von, 3)} bis ${fmt(v.bis, 2)}. Ra ${fmt(ra, 2)} liegt nicht in diesem Bereich.`; };
      const falsch = ({ 0: [1, 2, 3], 4: [3, 2, 5], 5: [4, 3, 2] } as Record<number, number[]>)[r];
      return [
        wahl(`a) Bei welchem Verfahren liegt Ra ${fmt(ra, 2)} im üblichen Bereich?`, p.o[0], VERFAHREN[r].n, falsch.map((i) => [VERFAHREN[i].n, why(i)] as [string, string])),
        { k: `b) Feinster üblicher Ra-Wert beim Verfahren «${z.n}»`, unit: 'µm', v: z.von, tol: 0.005, d: 1 },
        wahl('c) Ein Lagersitz braucht Ra 0,4. Er wird längsgedreht. Was folgt?', p.o[1], 'Nach dem Drehen schleifen', [['Drehen reicht, Schleifen ist unnötig', 'Längsdrehen erreicht üblich nur etwa Ra 0,8. Ra 0,4 ist feiner.'], ['Statt Drehen besser Fräsen', 'Fräsen erreicht üblich etwa Ra 1,6. Das ist noch gröber.']]),
        wahl('d) Verlangt ist Ra 6,3, spanend, ohne Verfahren. Darf man schleifen?', p.o[2], 'ja, aber es ist meist zu teuer', [['nein, die Fläche wird zu glatt', 'Ra 6,3 ist ein Höchstwert. Feiner ist erlaubt.'], ['nein, das Verfahren fehlt im Symbol', 'Steht kein Verfahren im Symbol, ist jedes spanende Verfahren erlaubt.']]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: VERFAHREN[p.zeile].bis, msg: 'Das ist der gröbste Wert. Fein heisst kleiner Ra-Wert: linkes Ende des Balkens.' }],
    tipps: () => ['Suche den Ra-Wert oben und geh senkrecht nach unten.', 'Links ist fein, rechts ist grob.', 'So fein wie nötig, nicht feiner.'],
    loesung: (p) => {
      const v = VERFAHREN[p.f[1]], z = VERFAHREN[p.zeile];
      return [`a) <b>${v.n}</b>: üblich Ra ${fmt(v.von, 3)} bis ${fmt(v.bis, 2)}.`, `b) ${z.n}: linkes Ende des Balkens bei <b>Ra ${fmt(z.von, 1)}</b>.`, 'c) Drehen endet üblich bei Ra 0,8. Für Ra 0,4 schleift man nachher (Zugabe stehen lassen).', 'd) Erlaubt, denn Ra 6,3 ist der Höchstwert. Drehen oder Fräsen genügt und ist billiger.', 'Mit genauer Fertigung geht jedes Verfahren feiner. Das Diagramm zeigt nur die übliche Fertigung.'];
    },
    loesungsbild: (p) => verfahrenRa(p.f[0]),
  }),

  // ---- Karte «Alt und neu»: Zusatz, nicht Pflichtstoff ----
  task({
    id: 'ob32', karte: 'altneu', stufe: 2, familie: 'waswaere', title: 'Zusatz: Rundum-Symbol neu gezeichnet', src: 'GPS-Guide S. 127 (Zusatz), NA S. 88',
    gen: () => ({ n: pick([4, 6, 8] as Umriss[]), w: pick([['Ra 3,2', 'Ra 6,3'], ['Ra 1,6', 'Ra 12,5'], ['Ra 0,8', 'Ra 3,2']]), o: o5() }),
    draw: (p) => rundumAltNeu(p.n, p.w[0], p.w[1]),
    text: () => 'Zusatz aus dem GPS-Guide, nicht Pflichtstoff. Die Zeichnung ist nach ISO 1302 gemacht. Du zeichnest sie nach ISO 21920 neu.',
    asks: (p) => [
      { k: `a) Wie viele einzelne Symbole ${p.w[0]} brauchst du neu?`, unit: 'Symbole', v: p.n, exakt: true },
      wahl('b) Die Vorderseite braucht alt und neu höchstens …', p.o[0], p.w[1], [[p.w[0], 'Rundum gilt nur für die Flächen der Kontur, nicht für Vorder- und Rückseite.'], ['gar nichts, sie ist frei', 'Für Flächen ohne eigenes Symbol gilt die Sammelangabe.']]),
      wahl('c) Warum gibt es das Rundum-Symbol neu nicht mehr?', p.o[1], 'Es war nicht eindeutig', [['Es war zu klein zum Lesen', 'Die Grösse war genormt. Der Grund ist die Mehrdeutigkeit.'], ['Es galt nur für Gussteile', 'Es galt für jede geschlossene Kontur. Der Grund ist die Mehrdeutigkeit.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.n + 2, msg: 'Vorder- und Rückseite gehören nicht zur Kontur. Für sie gilt die Sammelangabe.' },
      { ask: 0, v: 1, msg: 'Ein Symbol gilt neu nur noch für eine Fläche.' },
    ],
    tipps: () => ['Kreis an der Ecke des Symbols = alle Flächen rund um die Kontur.', 'Jede Linie der Kontur ist eine Fläche. Zähle sie.', 'Neu bekommt jede dieser Flächen ihr eigenes Symbol.'],
    loesung: (p) => ['Formel ohne Zahlen: Anzahl Symbole neu = Anzahl Linien der Kontur', `a) Die Kontur hat <b>${p.n}</b> Linien, also braucht es ${p.n} Symbole.`, `b) Vorder- und Rückseite: Sammelangabe <b>${p.w[1]}</b>, alt und neu gleich.`, 'c) ISO 21920-1 kennt das Symbol nicht mehr, damit nichts mehrdeutig ist.', 'Für Schule und Normen-Auszug gilt weiter ISO 1302: Dort ist das Rundum-Symbol richtig.'],
    loesungsbild: (p) => rundumAltNeu(p.n, p.w[0], p.w[1], true),
  }),

  task({
    id: 'ob33', karte: 'altneu', stufe: 2, familie: 'bild', title: 'Zusatz: Alte und neue Angabe erkennen', src: 'GPS-Guide S. 126–132 (Zusatz), NA S. 88, 90',
    gen: () => ({ neuLinks: pick([true, false]), ra: pick(['Ra 0,8', 'Ra 0,4', 'Rz 4']), o: o5() }),
    draw: (p) => altNeu(p.neuLinks, p.ra),
    text: () => 'Zusatz aus dem GPS-Guide, nicht Pflichtstoff. Beide Symbole verlangen eine geschliffene Fläche. Eines ist nach ISO 1302 gezeichnet, eines nach ISO 21920.',
    asks: (p) => {
      const neu = p.neuLinks ? 0 : 1;
      return [
        { kind: 'choice' as const, k: 'a) Welches Symbol ist neu (ISO 21920)?', opts: ['Symbol I', 'Symbol II'], a: neu, why: [0, 1].map((i) => (i === neu ? undefined : 'Hier steht ⊥ unten rechts vom Dreieck. Das ist die Position d nach ISO 1302.')) },
        wahl('b) Woran erkennst du es?', p.o[0], '⊥ steht über dem Strich', [['Ra oder Rz steht unter dem Strich', 'Das ist alt und neu gleich.'], ['Das Dreieck ist geschlossen', 'Das ist alt und neu gleich: Material wird abgetragen.']]),
        wahl('c) Worauf bezieht sich ⊥ beim alten Symbol?', p.o[1], 'auf die Projektionsebene der Ansicht', [['auf die Ebene im Schnittebenen-Indikator', 'Das gilt beim neuen Symbol. Das alte hat keinen Indikator.'], ['auf die Mittellinie des Werkstücks', 'Die Mittellinie spielt für ⊥ keine Rolle.']]),
        wahl('d) Worauf bezieht sich ⊥ beim neuen Symbol?', p.o[2], 'auf die Ebene im Schnittebenen-Indikator', [['auf die Projektionsebene der Ansicht', 'So war es nach ISO 1302.'], ['auf die längste Kante des Werkstücks', 'Die Kantenlänge spielt keine Rolle.']]),
      ];
    },
    tipps: () => ['Suche das Zeichen ⊥. Wo steht es?', 'Nach ISO 1302 gehört die Rillenrichtung an Position d, unten rechts vom Dreieck.', 'Der kleine Rahmen mit Spitze und // A ist der Schnittebenen-Indikator.'],
    loesung: (p) => [`a) Neu ist <b>Symbol ${p.neuLinks ? 'I' : 'II'}</b>.`, 'b) Neu steht die Rillenrichtung über dem waagrechten Strich. Der GPS-Guide zeichnet neu auch einen kurzen Strich über dem Dreieck.', 'c) Alt: Projektionsebene der Ansicht. d) Neu: Ebene im Schnittebenen-Indikator, hier parallel zu Bezug A.', 'Das Verfahren steht alt und neu über dem Strich, die Kenngrösse darunter.'],
  }),

  task({
    id: 'ob34', karte: 'altneu', stufe: 3, familie: 'rechnen', title: 'Zusatz: Gleiche Messwerte, anderes Urteil', src: 'GPS-Guide S. 132 (Zusatz), NA S. 89',
    gen: () => ({ n: 25, k: pick([1, 2, 3, 4, 5, 6]), ra: pick([0.8, 1.6, 3.2]), o: o5() }),
    draw: (p) => dreiZeichnungen(`Ra ${fmt(p.ra)}`),
    text: (p) => `Zusatz aus dem GPS-Guide, nicht Pflichtstoff. An einer Fläche werden ${p.n} Werte gemessen. ${p.k === 1 ? 'Einer liegt' : `${p.k} liegen`} über Ra ${fmt(p.ra)} µm. Wie lautet das Urteil, je nach Zeichnung?`,
    asks: (p) => {
      const ok = gut16(p.k, p.n), G = 'gut', A = 'Ausschuss';
      const q = (k: string, i: number, r: string, why: string) => wahl(k, p.o[i], r, [[r === G ? A : G, why]]);
      return [
        { k: 'a) Anteil über dem Grenzwert', unit: '%', v: (100 * p.k) / p.n, d: 0 },
        q('b) Zeichnung I', 0, ok ? G : A, 'ISO 1302 ohne Zusatz: 16%-Regel.'),
        q('c) Zeichnung II', 1, A, 'ISO 21920 ohne Zusatz: Höchstwert-Regel. Kein Messwert darf darüber liegen.'),
        q('d) Zeichnung III', 2, ok ? G : A, '«T16%» verlangt ausdrücklich die 16%-Regel.'),
      ];
    },
    tipps: () => ['Zuerst die Norm lesen, dann den Zusatz.', 'ISO 1302 ohne Zusatz: 16%-Regel. ISO 21920 ohne Zusatz: Höchstwert-Regel.', 'T16% heisst: Hier gilt trotzdem die 16%-Regel.'],
    loesung: (p) => {
      const ok = gut16(p.k, p.n), u = ok ? '<b>gut</b>' : '<b>Ausschuss</b>';
      return [
        'Formel ohne Zahlen: Anteil = Anzahl darüber : Anzahl Messwerte × 100 %',
        `a) ${p.k} : ${p.n} × 100 % = <b>${fmt((100 * p.k) / p.n, 0)} %</b>`,
        `b) I: 16%-Regel ist der Regelfall → ${u}.`,
        'c) II: Höchstwert-Regel, schon ein Wert darüber ist zu viel → <b>Ausschuss</b>.',
        `d) III: T16% schaltet die 16%-Regel ein → ${u}.`,
        'Für Schule und Normen-Auszug gilt ISO 1302, also der Fall I.',
      ];
    },
  }),
];
