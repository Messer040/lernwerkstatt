// Probeklausur «Kupplungen» im Stil der Klausuren Maschinentechnik (3. Sem.). Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Wissensfragen genau entlang MW 4.7 (S. 163–172), in der Reihenfolge des Buchs. MW rechnet in diesem
// Kapitel nicht. Eigene Worte. Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { mischen, pick } from '../../../core/zahl';
import { ord, RF, W } from '../hilfe';
import * as B from './bilder';
import type { Art, Schalt } from './bilder';
import { NAME } from './aufgaben';

const SRC = 'Probeklausur Kupplungen (Stil Klausur, nach Machine World 4.7)';
type A3 = [string, boolean, string][];
type X = [string, string];

/** Vier zufällige Aussagen, mindestens eine richtige und eine falsche. */
const vierAus = (a: A3) => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, 4);
    const w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < 4) return idx;
  }
};
const rfListe = (a: A3, idx: number[]) => idx.map((i, n) => RF(`${'abcd'[n]}) ${a[i][0]}`, a[i][1], a[i][2]));
const rfLoesung = (a: A3, idx: number[]) => idx.map((i) => `${a[i][1] ? 'Richtig' : 'Falsch'}: ${a[i][0]} ${a[i][2]}`);

/** Bauarten der nicht schaltbaren Kupplungen (MW S. 164, dazu Aufgaben 4.7.10 und 4.7.11). */
const NICHT: A3 = [
  ['Starre Kupplungen setzt man ein, um Wellen zu unterteilen oder zu verlängern.', true, 'Das vereinfacht die Montage. Die Wellenteile dürfen aus verschiedenen Werkstoffen sein.'],
  ['Starre Kupplungen gleichen kleine Verlagerungen der Wellen aus.', false, 'Starr heisst fest: Die Wellen müssen fluchten. Ausgleichen können drehstarre und elastische Kupplungen.'],
  ['Drehstarre Kupplungen nehmen Längenänderungen durch Temperaturschwankungen auf.', true, 'Sie sind dafür längsbeweglich gebaut.'],
  ['Drehstarre Kupplungen passen für nicht fluchtende Wellen, z. B. bei Durchbiegung.', true, 'Auch wenn sich der Abtrieb bewegt (ortsveränderlich) und zum Toleranzausgleich.'],
  ['Drehstarre Kupplungen dämpfen Stösse in Drehrichtung.', false, 'In Drehrichtung sind sie fest. Stösse dämpfen elastische Kupplungen.'],
  ['Drehstarre Kupplungen gibt es längsbeweglich, querbeweglich und winkelbeweglich.', true, 'Je nach Lagefehler der Wellen wählt man die passende Bauart.'],
  ['Elastische Kupplungen dämpfen Stösse und gleichen geringe Wellenverlagerungen aus.', true, 'Gummi, Kunststoff oder Federn geben in Drehrichtung etwas nach.'],
  ['Elastische Kupplungen gleichen grosse Lagefehler ohne Folgen aus.', false, 'Nur geringe Verlagerungen. Sonst wird das elastische Teil dauernd gewalkt, wird warm und verschleisst früh. Lager und Wellen werden zusätzlich belastet.'],
  ['Elastische Kupplungen setzt man z. B. zwischen Elektromotor und Pumpe ein.', true, 'Sie halten Stösse und Schwingungen vom Motor fern.'],
  ['Elastische Kupplungen eignen sich besonders für hohe Temperaturen.', false, 'Gummi wird bei Hitze hart und spröde. Für hohe Temperaturen nimmt man Kupplungen ganz aus Metall.'],
];

/** Spezielle Kupplungen (MW S. 168–169). */
const SPEZ: A3 = [
  ['Bei der Rutschkupplung stellt man das zulässige Drehmoment mit der Vorspannung der Anpressfeder ein.', true, 'Mehr Vorspannung gibt mehr Anpresskraft und damit ein grösseres Grenzmoment.'],
  ['Wird das zulässige Drehmoment überschritten, rutscht die Rutschkupplung auf dem Reibbelag durch.', true, 'Nichts bricht. Der Belag wird aber warm.'],
  ['Bei der Brechbolzenkupplung werden bei Überlast Abscherstifte oder Brechbolzen abgeschert.', true, 'Danach muss man neue Stifte einsetzen.'],
  ['Sicherheitskupplungen werden durch die Drehzahl betätigt.', false, 'Sie sind drehmomentbetätigt. Drehzahlbetätigt ist die Fliehkraftkupplung.'],
  ['Bei der Fliehkraftkupplung halten Zugfedern die Fliehgewichte über eine Nabe zusammen.', true, 'Erst bei höherer Drehzahl überwinden die Fliehgewichte die Federkraft.'],
  ['Steigt die Drehzahl, ziehen die Zugfedern die Fliehgewichte an die Innenwand der Glocke.', false, 'Die Fliehkraft (Zentrifugalkraft) presst sie nach aussen. Die Zugfedern ziehen sie zurück, wenn die Drehzahl sinkt.'],
  ['Freiläufe (Überholkupplungen) entkuppeln, wenn das getriebene Teil das treibende überholt.', true, 'Sie sind richtungsbetätigte Schaltkupplungen.'],
  ['Die Freilaufkupplung ist eine drehmomentbetätigte Kupplung.', false, 'Sie ist richtungsbetätigt. Drehmomentbetätigt sind die Sicherheitskupplungen.'],
  ['Bei der Strömungskupplung wirkt die treibende Schale wie eine Pumpe, die getriebene wie eine Turbine.', true, 'Das Öl strömt durch die Fliehkraft nach aussen. Die Turbine bremst es ab und wird dadurch mitgenommen.'],
  ['Strömungskupplungen nimmt man vor allem für kleine Massen und kleine Antriebsleistungen.', false, 'Umgekehrt: bei grossen zu bewegenden Massen und hohen Antriebsleistungen.'],
];

/** Aufgabe 4.7.1: Bauart, Kraftübertragung, besondere Eigenschaft (wie ku4). */
const ZU: { a: Art; bau: 0 | 1 | 2; form: boolean; warm: boolean; grund: string }[] = [
  { a: 'flansch', bau: 0, form: true, warm: true, grund: 'Die Scheiben sind fest verschraubt: starr. Passfedern greifen in die Nuten: formschlüssig. Ganz aus Stahl, also für höhere Temperaturen.' },
  { a: 'huelse', bau: 2, form: true, warm: false, grund: 'Die Bolzen greifen in Löcher: formschlüssig. Die Gummihülsen geben nach und dämpfen Vibrationen, ertragen aber wenig Hitze.' },
  { a: 'bogenzahn', bau: 1, form: true, warm: true, grund: 'Zähne übertragen formschlüssig. In Drehrichtung fest, die balligen Zähne lassen etwas Schräglage zu. Alles aus Stahl.' },
  { a: 'balg', bau: 1, form: false, warm: true, grund: 'Die Naben klemmen auf der Welle: kraftschlüssig. Der Balg ist in Drehrichtung steif, gleicht aber Verlagerungen aus. Alles aus Metall.' },
  { a: 'kreuzgelenk', bau: 1, form: true, warm: true, grund: 'Gabeln und Zapfenkreuz greifen ineinander: formschlüssig. Drehstarr, aber winkelbeweglich. Alles aus Stahl.' },
];
const BAU: X[] = [
  ['S = starr', 'Starr: Beide Hälften sind fest verbunden, die Wellen müssen fluchten.'],
  ['D = drehstarr', 'Drehstarr: in Drehrichtung fest, aber längs-, quer- oder winkelbeweglich.'],
  ['E = elastisch', 'Elastisch: Gummi oder Federn geben in Drehrichtung nach und dämpfen.'],
];
const ZNAME = (a: Art) => (a === 'kreuzgelenk' ? 'Kreuzgelenk an der Gelenkwelle' : NAME[a][0]);

/** Schaltmechanismen der Lamellenkupplung (Aufgabe 4.7.9). */
type SA = Exclude<Schalt, 'keine'>;
const SM: Record<SA, { fkt: string; merk: string; bsp: string }> = {
  mechanisch: { fkt: 'Eine Schaltmuffe drückt über Winkelhebel die Lamellen zusammen.', merk: 'feinfühlig, aber ungenau und nicht fernbedienbar', bsp: 'Werkzeugmaschinen, Bootsgetriebe, Verladegeräte' },
  hydraulisch: { fkt: 'Drucköl schiebt einen Ringkolben gegen die Lamellen.', merk: 'klein und robust, überträgt grosse Drehmomente', bsp: 'Bagger, Baumaschinen, Werkzeugmaschinen mit eigener Hydraulik' },
  elektrisch: { fkt: 'Eine Magnetspule zieht die Ankerscheibe an die Lamellen.', merk: 'sehr genau, gut für Fernbedienung und Programme', bsp: 'fernbediente Förderanlagen, programmgesteuerte Maschinen' },
};
const SAS: SA[] = ['mechanisch', 'hydraulisch', 'elektrisch'];

/** Anwendungsbeispiele der speziellen Kupplungen (Aufgaben 4.7.4 bis 4.7.8). */
const BSP = {
  sicher: ['Schneefräse, die auf einen Stein treffen kann', 'Das passt zur Sicherheitskupplung: Sie trennt bei zu grossem Drehmoment.'],
  flieh: ['Motorsäge, deren Kette im Leerlauf stehen soll', 'Das passt zur Fliehkraftkupplung: Sie kuppelt erst bei höherer Drehzahl ein.'],
  stroem: ['Förderband, das voll beladen anlaufen muss', 'Das passt zur Strömungskupplung: grosse Massen, weiches Anfahren.'],
  frei: ['Velo, das ohne Treten weiterrollen soll', 'Das passt zur Freilaufkupplung: Sie trennt, wenn das Hinterrad überholt.'],
  lam: ['Motorrad, bei dem man die Gänge wechselt', 'Das passt zur Lamellenkupplung: Sie lässt sich im Betrieb schalten.'],
} as const;
type BK = keyof typeof BSP;
const bspFrage = (k: string, o: number[], r: BK, aus: BK[]) => W(k, o, BSP[r][0], aus.map((x) => [BSP[x][0], BSP[x][1]] as X));

/** Kupplungen aus Aufgabe 4.7.14. */
const BENENNEN: Art[] = ['einscheiben', 'kette', 'wulst', 'flansch', 'schalen', 'kegel', 'oldham', 'stahlband', 'doppel'];

export const KLAUSUR: Task[] = [
  // 1) Grundlagen (2 P), MW S. 163
  task({
    id: 'kk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Wozu dienen Kupplungen? (2 P)',
    gen: () => ({ a: pick(['flansch', 'huelse', 'kette'] as Art[]), o: ord(4, 4) }),
    draw: (p) => B.kupplungsbild(p.a),
    text: () => 'a) Wozu dienen Kupplungen? b) Nennen Sie die Funktionen, die Kupplungen neben dem Verbinden und Übertragen übernehmen können.',
    asks: (p) => [
      W('a) Kupplungen dienen', p.o[0], 'zum Übertragen von Drehmomenten von einer Welle auf eine andere', [
        ['zum Ändern von Drehzahl und Drehmoment zwischen zwei Wellen', 'Das macht ein Getriebe. Eine Kupplung übersetzt nicht (i = 1).'],
        ['zum Lagern einer Welle und zum Aufnehmen der Radialkräfte', 'Das macht ein Lager.'],
        ['zum Abdichten einer drehenden Welle gegen das Gehäuse', 'Das macht eine Dichtung, z. B. ein Radial-Wellendichtring.'],
      ]),
      W('b) Weitere Funktionen', p.o[1], 'Ausgleichen, Dämpfen, Schalten, Unterbrechen', [
        ['Ausgleichen, Dämpfen, Übersetzen, Lagern', 'Übersetzen macht das Getriebe, Lagern das Lager.'],
        ['Schalten, Dichten, Schmieren, Kühlen', 'Dichten, Schmieren und Kühlen sind keine Funktionen einer Kupplung.'],
        ['Übersetzen, Umlenken, Bremsen, Führen', 'Das sind Aufgaben von Getrieben, Bremsen und Führungen.'],
      ]),
    ],
    tipps: () => ['Eine Kupplung sitzt zwischen zwei Wellenenden.', 'Sie besteht aus zwei Hälften.', 'Die vier Zusatzfunktionen: Lagefehler, Stösse, Ein/Aus, Überlast.'],
    loesung: () => [
      'a) Kupplungen sind Funktionseinheiten. Sie übertragen Drehmomente von einer Welle auf eine andere.',
      'Eine Kupplung besteht aus zwei Hälften. Sie sind auf unterschiedliche Weise verbunden.',
      'b) Neben Verbinden und Übertragen: Ausgleichen, Dämpfen, Schalten und Unterbrechen.',
      'Anwendungsbeispiele im Buch: Elektromotor mit Pumpe, Gelenkwelle zwischen Traktor und Scheibenmähwerk, Motor mit Mehrscheibenkupplung.',
    ],
  }),

  // 2) Einteilung (3 P), MW S. 164
  task({
    id: 'kk2', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 2: Einteilung der Kupplungen (3 P)',
    gen: () => ({ leer: pick(['starr', 'drehstarr', 'elastisch']), o: ord(3, 4, 4) }),
    draw: (p) => B.baum(p.leer),
    text: () => 'Das Bild zeigt die Einteilung der Kupplungen. a) Was gehört an die Stelle «?»? b) Was bedeutet «nicht schaltbar»? c) Wie nennt man drehstarre und elastische Kupplungen zusammen?',
    asks: (p) => [
      W('a) Stelle «?»', p.o[0], p.leer, BAU.map((x) => [x[0].slice(4), x[1]] as X).filter((x) => x[0] !== p.leer)),
      W('b) Nicht schaltbar heisst', p.o[1], 'Antriebs- und Abtriebswelle sind fest miteinander verbunden.', [
        ['Antriebs- und Abtriebswelle lassen sich im Betrieb trennen.', 'Das können schaltbare Kupplungen.'],
        ['Die Kupplung trennt bei Überlast von selbst die Wellen.', 'Das ist eine Sicherheitskupplung (drehmomentbetätigt, schaltbar).'],
        ['Die Kupplung trennt bei kleiner Drehzahl von selbst.', 'Das ist eine Fliehkraftkupplung (drehzahlbetätigt, schaltbar).'],
      ]),
      W('c) Drehstarr und elastisch', p.o[2], 'nachgiebige Kupplungen (Ausgleichskupplungen)', [
        ['feste Kupplungen (starre Kupplungen)', 'Fest bzw. starr ist die dritte Gruppe. Sie gleicht nichts aus.'],
        ['fremdbetätigte Kupplungen (Schaltkupplungen)', 'Das ist eine Gruppe der schaltbaren Kupplungen.'],
        ['drehmomentbetätigte Kupplungen (Sicherheitskupplungen)', 'Das ist eine Gruppe der schaltbaren Kupplungen.'],
      ]),
    ],
    tipps: () => ['Lies die Beispiele unter dem Fragezeichen.', 'Nicht schaltbar: immer verbunden. Schaltbar: kann trennen.', 'Was können drehstarre und elastische Kupplungen, was die starren nicht können?'],
    loesung: () => [
      'Nicht schaltbare Kupplungen: starr (feste Kupplung) und nachgiebig (Ausgleichskupplung: drehstarr und elastisch).',
      'Schaltbare Kupplungen: fremdbetätigt (Schaltkupplung), drehmomentbetätigt (Sicherheitskupplung), drehzahlbetätigt (Fliehkraftkupplung), richtungsbetätigt (Freilaufkupplung).',
      'b) Bei nicht schaltbaren Kupplungen sind Antriebswelle und Abtriebswelle fest miteinander verbunden.',
    ],
  }),

  // 3) Bauarten der nicht schaltbaren Kupplungen (4 P), MW S. 164, 4.7.10, 4.7.11
  task({
    id: 'kk3', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 3: Starr, drehstarr, elastisch (4 P)',
    gen: () => ({ i: vierAus(NICHT), v: pick(['axial', 'radial', 'winklig'] as const) }),
    draw: (p) => B.versatz(p.v),
    text: () => 'Beurteilen Sie die Aussagen zu den nicht schaltbaren Kupplungen mit «richtig» oder «falsch». Das Bild zeigt einen möglichen Lagefehler der Wellen.',
    asks: (p) => rfListe(NICHT, p.i),
    tipps: () => ['Starr: unterteilen und verlängern, Wellen müssen fluchten.', 'Drehstarr: Wärmedehnung, nicht fluchtende Wellen, Toleranzausgleich.', 'Elastisch: Stösse dämpfen, geringe Verlagerungen ausgleichen.'],
    loesung: (p) => [
      ...rfLoesung(NICHT, p.i),
      'Buchantwort: starr = Unterteilen und Verlängern von Wellen. Drehstarr = Längenausdehnung, nicht fluchtende Wellen, Toleranzausgleich (längs-, quer-, winkelbeweglich). Elastisch = Stösse dämpfen, geringe Verlagerungen ausgleichen.',
    ],
  }),

  // 4) Aufgabe 4.7.1 im Klausurstil (3 P)
  task({
    id: 'kk4', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 4: Eigenschaften zuordnen (3 P)',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: ord(3, 2, 2) }),
    draw: (p) => B.kupplungsbild(ZU[p.i].a),
    text: (p) => `Ordnen Sie der abgebildeten ${ZNAME(ZU[p.i].a)} zu: a) Bauart (S, D, E), b) Kraftübertragung (F, K), c) besondere Eigenschaft (V, T).`,
    asks: (p) => {
      const z = ZU[p.i];
      const F: X = ['F = formschlüssig', 'Formschlüssig: Teile greifen ineinander (Passfeder, Zähne, Bolzen).'];
      const K: X = ['K = kraftschlüssig', 'Kraftschlüssig: Teile werden aufeinander gepresst oder geklemmt.'];
      const V: X = ['V = vibrationsdämpfend', 'Dämpfen kann nur ein nachgiebiges Teil wie Gummi.'];
      const T: X = ['T = für höhere Temperaturen', 'Für Hitze braucht es eine Kupplung ganz aus Metall, ohne Gummi.'];
      return [
        W('a) Bauart', p.o[0], BAU[z.bau][0], BAU.filter((_, j) => j !== z.bau)),
        W('b) Kraftübertragung', p.o[1], (z.form ? F : K)[0], [z.form ? K : F]),
        W('c) Besondere Eigenschaft', p.o[2], (z.warm ? T : V)[0], [z.warm ? V : T]),
      ];
    },
    tipps: () => ['Suche Gummi im Bild (dunkelgrau). Gummi dämpft, verträgt aber wenig Hitze.', 'Formschlüssig: Teile greifen ineinander. Kraftschlüssig: Teile klemmen.', 'Beispiel im Buch: Scheibenkupplung = S, F, T.'],
    loesung: (p) => { const z = ZU[p.i]; return [`${ZNAME(z.a)}: ${'SDE'[z.bau]}, ${z.form ? 'F' : 'K'}, ${z.warm ? 'T' : 'V'}.`, z.grund]; },
  }),

  // 5) Formschlüssig und kraftschlüssig schalten (2 P), MW S. 166, Wissenswert
  task({
    id: 'kk5', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 5: Formschlüssig oder kraftschlüssig schalten (2 P)',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.klauen(false),
    text: () => 'a) Wann dürfen formschlüssige Schaltkupplungen geschaltet werden? b) Wie wird das Drehmoment bei kraftschlüssigen Schaltkupplungen übertragen?',
    asks: (p) => [
      W('a) Formschlüssig schalten', p.o[0], 'nur im Stillstand oder bei Synchronlauf (Gleichlauf)', [
        ['jederzeit im Betrieb, auch unter Last', 'Das gilt für kraftschlüssige Schaltkupplungen. Klauen würden aufeinander schlagen.'],
        ['nur bei Überlast, dann schalten sie von selbst', 'Das macht eine Sicherheitskupplung.'],
        ['nur wenn das getriebene Teil das treibende überholt', 'Das beschreibt die Freilaufkupplung.'],
      ]),
      W('b) Kraftschlüssig übertragen', p.o[1], 'durch Reibung: Die Reibflächen werden aufeinandergepresst.', [
        ['durch Klauen: Die Klauen greifen ineinander.', 'Das ist Formschluss, wie im Bild.'],
        ['durch Öl: Es strömt vom Pumpenrad zum Turbinenrad.', 'Das ist die Strömungskupplung.'],
        ['durch Bolzen: Sie stecken in Gummihülsen.', 'Das ist eine elastische, nicht schaltbare Kupplung.'],
      ]),
    ],
    tipps: () => ['Damit Klauen die Lücken treffen, müssen beide Hälften gleich schnell drehen.', 'Kraftschluss = Reibung.', 'Bauarten kraftschlüssig: Kegel-, Backen-, Scheibenkupplung.'],
    loesung: () => [
      'a) Formschlüssige Schaltkupplungen nur im Stillstand oder bei Synchronlauf (Gleichlauf) schalten.',
      'Eine Kupplungshälfte ist auf der Welle axial verschiebbar. So greifen Klauen, Zähne oder Bolzen beim Schalten ineinander. Beispiele: Gänge im Zahnradgetriebe schalten, Antriebe im Stillstand zuschalten.',
      'b) Wissenswert: Kraftschlüssige Kupplungen übertragen das Drehmoment durch Reibung. Die Reibflächen müssen aufeinandergepresst werden.',
      'Kraftschlüssige Schaltkupplungen lassen sich auch im Betrieb schalten: mechanisch, elektrisch oder hydraulisch. Bauarten: Kegel-, Backen- und Scheibenkupplung.',
    ],
  }),

  // 6) Einscheiben- und Lamellenkupplung (3 P), MW S. 167, Aufgaben 4.7.3 und 4.7.4
  task({
    id: 'kk6', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 6: Einscheiben- und Lamellenkupplung (3 P)',
    gen: () => ({ t: pick([1, 2, 3, 4, 5, 7]), o: ord(4, 4, 4) }),
    draw: () => B.einscheiben({ nummern: true }),
    text: (p) => `Das Bild zeigt eine Einscheibenkupplung. a) Benennen Sie das Element ${p.t + 1}. b) Wie wird die Einscheibenkupplung entkuppelt? c) Wovon hängt das übertragbare Drehmoment einer Lamellenkupplung ab?`,
    asks: (p) => [
      W(`a) Element ${p.t + 1}`, p.o[0], B.EINSCHEIBEN_TEILE[p.t], [1, 2, 3].map((d) => (p.t + d) % 8).map((x) => [B.EINSCHEIBEN_TEILE[x], `Das ist Element ${x + 1}.`] as X)),
      W('b) Entkuppeln', p.o[1], 'Ausrückhebel ziehen die Druckplatte gegen die Federkraft zurück.', [
        ['Die Feder presst die Druckplatte stärker gegen die Scheibe.', 'So wird eingekuppelt, nicht entkuppelt.'],
        ['Zugfedern ziehen bei sinkender Drehzahl die Gewichte zurück.', 'Das ist die Fliehkraftkupplung.'],
        ['Der Brechbolzen schert ab und trennt die beiden Wellen.', 'Das ist die Brechbolzenkupplung.'],
      ]),
      W('c) Moment der Lamellenkupplung', p.o[2], 'von der Anzahl Lamellen und der Anpresskraft', [
        ['von der Drehzahl und dem Durchmesser der Welle', 'Die Drehzahl ändert das übertragbare Moment nicht.'],
        ['von der Ölmenge und der Temperatur des Öls', 'Das gilt eher für die Strömungskupplung.'],
        ['von der Dicke und dem Gewicht der Lamellen', 'Dicke und Gewicht ändern die Reibung nicht.'],
      ]),
    ],
    tipps: () => ['Links ist der Motor, rechts das Getriebe.', 'Braun = Reibbelag auf der Kupplungsscheibe.', 'Mehr Reibflächen und mehr Druck geben mehr Reibung.'],
    loesung: () => [
      `Elemente: ${B.EINSCHEIBEN_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ')}.`,
      'Einscheibenkupplung: Die Federkraft presst die Druckplatte gegen die axial verschiebbare Scheibe auf der getriebenen Welle. Die Scheibe drückt gegen das Gehäuse auf der Antriebswelle.',
      'b) Zum Entkuppeln ziehen die Ausrückhebel die Druckplatte gegen die Federkraft zurück.',
      'c) Lamellenkupplung: Mit der Anzahl Lamellen und der Anpresskraft steigt das übertragbare Drehmoment. Aussen- und Innenlamellen liegen abwechselnd. Das Gehäuse nimmt die Aussenlamellen mit, die getriebene Welle die Innenlamellen.',
      'Anwendung Lamellenkupplung: Motorrad, Automatikgetriebe, Werkzeugmaschinen, Bootsgetriebe.',
    ],
  }),

  // 7) Spezielle Kupplungen (4 P), MW S. 168–169
  task({
    id: 'kk7', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 7: Spezielle Kupplungen, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(SPEZ), b: pick([0, 1, 2, 3]) }),
    draw: (p) => [() => B.rutsch(true), () => B.flieh(true, true), () => B.freilauf(true, true), () => B.stroemung({ nummern: true })][p.b](),
    text: () => 'Beurteilen Sie die Aussagen zu Sicherheits-, Fliehkraft-, Freilauf- und Strömungskupplung mit «richtig» oder «falsch».',
    asks: (p) => rfListe(SPEZ, p.i),
    tipps: () => ['Sicherheit: Drehmoment. Fliehkraft: Drehzahl. Freilauf: Richtung.', 'Die Fliehkraft drückt nach aussen, die Federn ziehen nach innen.', 'Strömung: Pumpe treibt, Turbine wird getrieben.'],
    loesung: (p) => [
      ...rfLoesung(SPEZ, p.i),
      'Rutschkupplung: Grenzmoment über die Vorspannung der Anpressfeder. Brechbolzenkupplung: Stifte scheren ab. Fliehkraftkupplung: drehzahlbetätigt. Freilauf: richtungsbetätigt. Strömungskupplung: Pumpe und Turbine im Öl.',
    ],
  }),

  // 8) Anwendungsbeispiele (4 P), Aufgaben 4.7.5 bis 4.7.8
  task({
    id: 'kk8', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 8: Anwendungsbeispiele und Freilauf am Velo (4 P)',
    gen: () => ({ o: ord(4, 4, 4, 4), zu: Math.random() < 0.5 }),
    draw: (p) => B.freilauf(p.zu, true),
    text: () => 'Nennen Sie je ein Anwendungsbeispiel für a) die Sicherheitskupplung, b) die Fliehkraftkupplung, c) die Strömungskupplung. d) Beschreiben Sie die Funktion der Freilaufkupplung eines Fahrrads.',
    asks: (p) => [
      bspFrage('a) Sicherheitskupplung', p.o[0], 'sicher', ['flieh', 'stroem', 'frei']),
      bspFrage('b) Fliehkraftkupplung', p.o[1], 'flieh', ['sicher', 'lam', 'frei']),
      bspFrage('c) Strömungskupplung', p.o[2], 'stroem', ['flieh', 'lam', 'sicher']),
      W('d) Freilauf am Fahrrad', p.o[3], 'Beim Treten klemmt er, beim Rollen überholt das Hinterrad und er trennt.', [
        ['Beim Treten trennt er, beim Rollen klemmt er und treibt die Pedale an.', 'Umgekehrt. Beim Rollen sollen die Pedale stillstehen.'],
        ['Bei hoher Drehzahl kuppelt er ein, bei kleiner Drehzahl trennt er.', 'Das ist die Fliehkraftkupplung.'],
        ['Bei zu grossem Drehmoment rutscht er durch und schützt die Kette.', 'Das ist die Rutschkupplung.'],
      ]),
    ],
    tipps: () => ['Sicherheitskupplung: Schutz vor Überlast.', 'Fliehkraftkupplung: Motor soll im Leerlauf frei drehen.', 'Strömungskupplung: grosse Massen, hohe Leistung. Freilauf = Überholkupplung.'],
    loesung: () => [
      'a) Sicherheitskupplung: Schneefräse, Mähwerk, Förderband, Landmaschinen, Walzwerk.',
      'b) Fliehkraftkupplung: Motorsäge, Mofa, Rasentrimmer.',
      'c) Strömungskupplung: Förderanlagen, grosse Ventilatoren, Bagger, Lokomotiven, Automatikgetriebe.',
      'd) Tritt man in die Pedale, klemmen die Klemmkörper (bzw. Sperrklinken), und das Ritzel nimmt das Hinterrad mit. Rollt man ohne Treten, dreht das Hinterrad schneller als das Ritzel: Es überholt, der Freilauf entkuppelt, die Pedale stehen still.',
    ],
    loesungsbild: (p) => B.freilauf(!p.zu, true),
  }),

  // 9) Schaltmechanismen und Reibkupplung verstärken (3 P), Aufgaben 4.7.9 und 4.7.13
  task({
    id: 'kk9', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 9: Schaltmechanismen der Lamellenkupplung (3 P)',
    gen: () => ({ a: pick(SAS), o: ord(4, 3, 4) }),
    draw: (p) => B.lamellen({ schalt: p.a }),
    text: () => 'Das Bild zeigt eine geschaltete Lamellenkupplung. a) Beschreiben Sie die Funktionsweise. b) Nennen Sie ein besonderes Merkmal dieser Schaltung. c) Wie können Sie die Übertragungskraft einer Reibkupplung vergrössern?',
    asks: (p) => [
      W('a) Funktionsweise', p.o[0], SM[p.a].fkt, [
        ...SAS.filter((x) => x !== p.a).map((x) => [SM[x].fkt, `Das wäre ${x} geschaltet.`] as X),
        ['Fliehgewichte drücken bei hoher Drehzahl die Lamellen zusammen.', 'Das wäre eine Fliehkraftkupplung. Sie schaltet von selbst.'],
      ]),
      W('b) Merkmal', p.o[1], SM[p.a].merk, SAS.filter((x) => x !== p.a).map((x) => [SM[x].merk, `Das ist das Merkmal der ${x}en Schaltung.`] as X)),
      W('c) Übertragungskraft vergrössern', p.o[2], 'Anpresskraft, Reibungszahl, Reibradius oder Anzahl Reibflächen erhöhen', [
        ['Drehzahl, Wellendurchmesser, Ölmenge oder Belagdicke erhöhen', 'Keine dieser Grössen steht in der Formel für das Reibmoment.'],
        ['Reibfläche verbreitern, aber Anpresskraft und Lamellenzahl gleich lassen', 'Die Reibkraft hängt nicht von der Grösse der Fläche ab.'],
        ['Anpresskraft erhöhen, aber die Beläge gut ölen und schmieren', 'Öl senkt die Reibungszahl. Die Kupplung rutscht eher.'],
      ]),
    ],
    tipps: () => ['Schau, was die Lamellen zusammenpresst: Hebel, Kolben oder Magnet.', 'Mechanisch: feinfühlig. Hydraulisch: grosse Momente. Elektrisch: genau und fernbedienbar.', `Reibmoment: ${eq(m('M') + ' = µ · ' + f('F_N') + ' · ' + l('r_m') + ' · z')}`],
    loesung: (p) => [
      `a) ${p.a[0].toUpperCase() + p.a.slice(1)} geschaltet: ${SM[p.a].fkt}`,
      `b) Merkmal: ${SM[p.a].merk}. Einbaubeispiele: ${SM[p.a].bsp}.`,
      ...SAS.filter((x) => x !== p.a).map((x) => `Zum Vergleich ${x}: ${SM[x].fkt} Merkmal: ${SM[x].merk}. Beispiele: ${SM[x].bsp}.`),
      `c) ${eq(m('M') + ' = µ · ' + f('F_N') + ' · ' + l('r_m') + ' · z')}: Anpresskraft F_N erhöhen, Reibungszahl µ erhöhen (anderer Belag, trocken), mittleren Reibradius r_m vergrössern, mehr Reibflächen z (mehr Lamellen).`,
    ],
  }),

  // 10) Benennen und Kupplung vorschlagen (2 P), Aufgaben 4.7.14 und 4.7.15
  task({
    id: 'kk10', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 10: Kupplung benennen und vorschlagen (2 P)',
    gen: () => {
      const a = pick(BENENNEN);
      return { a, f: mischen(BENENNEN.filter((x) => x !== a)).slice(0, 3), o: ord(4, 4) };
    },
    draw: (p) => B.kupplungsbild(p.a),
    text: () => 'a) Wie heisst die abgebildete Kupplung? b) Zwei Wellen stehen sich genau gegenüber, haben aber eine geringe Winkelabweichung. Schlagen Sie eine Kupplung vor, die nicht schaltbar sein muss.',
    asks: (p) => [
      W('a) Bezeichnung', p.o[0], NAME[p.a][0], p.f.map((x) => [NAME[x][0], `${NAME[x][0]}: ${NAME[x][1]}.`] as X)),
      W('b) Vorschlag', p.o[1], 'Bogenzahnkupplung', [
        ['Schalenkupplung', 'Sie ist starr. Die Wellen müssen genau fluchten.'],
        ['Flanschkupplung', 'Sie ist starr. Der Winkel würde Wellen und Lager belasten.'],
        ['Lamellenkupplung', 'Sie ist schaltbar und braucht fluchtende Wellen.'],
      ]),
    ],
    tipps: () => ['Was liegt zwischen den Hälften: Schrauben, Gummi, Kette, Reibbelag, Zwischenscheibe?', 'Blau = treibende Hälfte, grün = getriebene Hälfte.', 'b) Gesucht ist eine nicht schaltbare, winkelbewegliche Kupplung.'],
    loesung: (p) => [
      `a) ${NAME[p.a][0]}: ${NAME[p.a][1]}.`,
      'b) Bogenzahnkupplung (drehstarr, winkelbeweglich): Die balligen Zähne kippen leicht in der Hülse. Auch möglich: eine elastische Kupplung, z. B. Gummiwulstkupplung. Bei grossen Winkeln: Gelenkwelle mit Kreuzgelenken.',
    ],
    loesungsbild: () => B.kupplungsbild('bogenzahn'),
  }),
];
