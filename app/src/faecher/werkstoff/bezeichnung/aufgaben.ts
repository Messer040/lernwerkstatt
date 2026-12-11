// Aufgaben zum Kapitel «Stahl und Gusseisen: Bezeichnungen»
// nach TB S. 128–147, 171–174, FK S. 349–361 (Wiederholungsfragen), NA S. 311–320, 344–345 und eigene Aufgaben.
import { task, type Fehler, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import * as B from './bilder';
import {
  ELEMENT, FAKTOR, KENN, GRENZE, GUSS, GRAFIT_NR, KLASSE, MATRIX_NR, PLUS, SORTE, SORTEN, STAEHLE, gehalt, grad, gussNummer, kerb, klasse, lies,
  liesGuss, nummer, pz, stahlgruppe, type Klasse, type Sorte,
} from './daten';

const TB = 'nach TB';
const FK = 'nach FK Wiederholung';
const andere = <T>(a: readonly T[], x: T, n: number) => mischen([...a].filter((y) => y !== x)).slice(0, n);
const weit = (richtig: number, fe: Fehler[]) => fe.filter((x) => x.v > 0 && Math.abs(x.v - richtig) > Math.abs(richtig) * 0.05);
const GF = 'Gehalt = Kennzahl : Faktor';

// Pools
const C_STAEHLE = ['C10E', 'C15E', 'C25', 'C35', 'C35E', 'C45', 'C45E', 'C55E', 'C60E', 'C45U', 'C70U', 'C80U', 'C105U'];
const NIEDRIG = STAEHLE.filter((s) => { const L = lies(s.k); return L.gruppe === 'niedrig' && L.anteile[0].gehalt !== undefined; }).map((s) => s.k);
const ZWEI = ['18CrNiMo7-6', '17CrNiMo6-4', '17CrNi6-6', '22CrMoS3-3', '34CrAlMo5-10', '41CrAlMo7-10', '34CrAlNi7-10', '32CrMoV12-28', '40CrMnNiMo8-6-4'];
const HOCH = STAEHLE.filter((s) => { const L = lies(s.k); return L.gruppe === 'hoch' && L.anteile[0].gehalt !== undefined; }).map((s) => s.k);
const HS = ['HS6-5-2-5', 'HS10-4-3-10', 'HS2-9-2', 'HS18-0-1'];
const S_KERB = STAEHLE.filter((s) => s.sorte === 'baustahl' && kerb(lies(s.k).zusatz)).map((s) => s.k);
const RE_POOL = STAEHLE.filter((s) => s.re).map((s) => s.k).concat(['P265GH', 'P235GH']);

export const AUFGABEN: Task[] = [
  // ============================================================ Einteilung
  task({
    id: 'bz1', karte: 'einteilung', stufe: 1, familie: 'begruenden', src: `${FK} S. 355, Nr. 1`,
    title: 'Nach welchen Merkmalen teilt man Stähle ein?',
    gen: () => ({ p: pos() }),
    draw: () => B.einteilung(),
    text: () => 'Die Norm teilt die Stähle nach zwei Merkmalen ein. Welche sind es?',
    asks: (p) => [wahl('Merkmale', [
      'chemische Zusammensetzung und Hauptgüteklassen',
      'chemische Zusammensetzung und Lieferform',
      'Zugfestigkeit und Hauptgüteklassen',
      'Herstellungsverfahren und Lieferform',
    ], [
      '', 'Die Lieferform (Blech, Stab, Rohr) gehört zur Bezeichnung des Erzeugnisses, nicht zur Einteilung des Stahls.',
      'Die Zugfestigkeit ist eine Eigenschaft. Eingeteilt wird nach der Zusammensetzung.', 'Herstellung und Lieferform bestimmen nicht die Stahlgruppe.',
    ], p.p)],
    tipps: () => ['Schau den Baum im Bild an: erste Ebene, zweite Ebene.', 'Erste Ebene: unlegiert, legiert, nichtrostend. Wonach ist das sortiert?', 'Zusammensetzung (unlegiert, legiert, nichtrostend) und Güte (Qualitäts-, Edelstahl).'],
    loesung: () => ['Nach der chemischen Zusammensetzung: unlegierte, nichtrostende und andere legierte Stähle.', 'Nach Hauptgüteklassen: Qualitätsstähle und Edelstähle (unlegiert und legiert).'],
  }),

  task({
    id: 'bz2', karte: 'einteilung', stufe: 1, familie: 'bild',
    title: 'Bild deuten: Einteilung der Stähle',
    gen: () => ({ box: pick(['unleg', 'leg', 'nr'] as const), p: pos() }),
    draw: (p) => B.einteilung({ frage: p.box }),
    text: () => 'Welche Stahlgruppe gehört in den Kasten mit dem Fragezeichen?',
    asks: (p) => {
      const n = { unleg: 'unlegierte Stähle', leg: 'andere legierte Stähle', nr: 'nichtrostende Stähle' };
      const w = { unleg: 'Unlegierte Stähle: kein Element erreicht den Grenzwert.', leg: 'Andere legierte Stähle: mindestens ein Element erreicht den Grenzwert.', nr: 'Nichtrostend: mindestens 10,5 % Cr und höchstens 1,2 % C.' };
      const rest = (['unleg', 'leg', 'nr'] as const).filter((x) => x !== p.box);
      return [wahl('Gruppe', [n[p.box], ...rest.map((x) => n[x]), 'Werkzeugstähle'], ['', ...rest.map((x) => `Falscher Platz. ${w[x]}`), 'Werkzeugstähle sind eine Stahlsorte nach Verwendung, keine Gruppe nach Zusammensetzung.'], p.p)];
    },
    tipps: () => ['Lies die Zeilen unter dem Namen im Kasten.', 'Unlegiert: unter den Grenzwerten. Legiert: darüber. Nichtrostend: viel Chrom.', 'Die drei Gruppen nach Zusammensetzung: unlegiert, andere legierte, nichtrostende.'],
    loesung: (p) => [`Im Kasten steht: ${{ unleg: 'unlegierte Stähle', leg: 'andere legierte Stähle', nr: 'nichtrostende Stähle' }[p.box]}.`, 'Unlegierte und legierte Stähle teilt man weiter in Qualitäts- und Edelstähle.'],
    loesungsbild: (p) => B.einteilung({ hervor: p.box }),
  }),

  task({
    id: 'bz3', karte: 'einteilung', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 128`,
    title: 'Unlegiert oder legiert? Grenzwert prüfen',
    gen: () => {
      const art = pick(['unter', 'ueber', 'ueber', 'nr'] as const);
      if (art === 'nr') return { art, el: 'Cr', w: pick([11, 12, 13, 16, 17, 18]), c: pick([0.02, 0.05, 0.2, 0.3]), p: pos() };
      const el = pick(['Mn', 'Cr', 'Ni', 'Si', 'Mo', 'W', 'V', 'Cu']);
      const w = Math.round(GRENZE[el] * (art === 'unter' ? pick([0.4, 0.5, 0.6, 0.8]) : pick([1.5, 2, 3])) * 1000) / 1000;
      return { art, el, w, c: pick([0.15, 0.35, 0.45]), p: pos() };
    },
    text: (p) => `Ein Stahl enthält ${pz(p.c)} % C und ${pz(p.w)} % ${ELEMENT[p.el]} (${p.el}). Alle anderen Elemente liegen tief. Zu welcher Gruppe gehört er? Grenzwert ${p.el}: ${pz(GRENZE[p.el])} %.`,
    asks: (p) => {
      const r = p.art === 'unter' ? 0 : p.art === 'ueber' ? 1 : 2;
      const o = ['unlegierter Stahl', 'anderer legierter Stahl', 'nichtrostender Stahl', 'Gusseisen'];
      const w = [
        `Der Gehalt ${pz(p.w)} % erreicht den Grenzwert ${pz(GRENZE[p.el])} %. Darum ist er legiert.`,
        `Der Gehalt ${pz(p.w)} % liegt unter dem Grenzwert ${pz(GRENZE[p.el])} %. Darum gilt er als unlegiert.`,
        p.art === 'nr' ? '' : 'Nichtrostend braucht mindestens 10,5 % Chrom.',
        `Gusseisen hat mehr als 2 % C. Hier sind es ${pz(p.c)} %.`,
      ];
      const why = o.map((_, i) => (i === r ? '' : i === 0 ? (p.art === 'nr' ? 'Mit über 10,5 % Cr ist der Stahl hoch legiert und nichtrostend.' : w[0]) : i === 1 ? (p.art === 'nr' ? 'Ab 10,5 % Cr und höchstens 1,2 % C ist es die eigene Gruppe «nichtrostend».' : w[1]) : w[i]));
      const opts = [o[r], ...o.filter((_, i) => i !== r)];
      const whys = [why[r], ...why.filter((_, i) => i !== r)];
      return [wahl('Gruppe', opts, whys, p.p)];
    },
    tipps: () => ['Vergleiche den Gehalt mit dem Grenzwert.', 'Erreicht ein Element den Grenzwert, ist der Stahl legiert. Ab 10,5 % Cr (C höchstens 1,2 %) ist er nichtrostend.', 'Unter dem Grenzwert: unlegiert.'],
    loesung: (p) => [
      p.art === 'nr' ? `${p.w} % Cr ≥ 10,5 % und ${pz(p.c)} % C ≤ 1,2 %: nichtrostender Stahl.`
        : `${pz(p.w)} % ${p.el} ${p.art === 'unter' ? '<' : '≥'} Grenzwert ${pz(GRENZE[p.el])} %: ${p.art === 'unter' ? 'unlegierter Stahl' : 'anderer legierter Stahl'}.`,
      'Grenzwerte (Auswahl): Mn 1,65 %, Si 0,6 %, Cr, Ni, W, Co, Al 0,3 %, Cu 0,4 %, V 0,1 %, Mo 0,08 %.',
    ],
  }),

  task({
    id: 'bz4', karte: 'einteilung', stufe: 1, familie: 'begruenden', src: `${FK} S. 355, Nr. 2`,
    title: 'Edelstahl oder Qualitätsstahl?',
    gen: () => ({ p: pos() }),
    text: () => 'Wodurch unterscheiden sich Edelstähle von Qualitätsstählen?',
    asks: (p) => [wahl('Unterschied', [
      'höhere Reinheit und genauere Zusammensetzung, sicheres Härten',
      'höherer Chromgehalt, darum rosten sie an der Luft nicht',
      'mehr Legierungselemente, darum sind sie immer legiert',
      'glänzende Oberfläche, darum werden sie nicht lackiert',
    ], [
      '', 'Falle: «Edelstahl» heisst nicht rostfrei. C45E ist ein Edelstahl und rostet.', 'Es gibt auch unlegierte Edelstähle, z. B. C45E oder C15E.', 'Die Oberfläche hat mit der Güteklasse nichts zu tun.',
    ], p.p)],
    tipps: () => ['Es geht um die Herstellung, nicht um Rost.', 'Edelstähle werden sorgfältiger hergestellt.', 'Weniger Begleitstoffe (P, S), genauere Gehalte, gleichmässiges Ansprechen auf Wärmebehandlung.'],
    loesung: () => ['Edelstähle: höherer Reinheitsgrad (wenig P, S, Einschlüsse), genauere Zusammensetzung, bessere Desoxidation.', 'Nur sie erhalten nach einer Wärmebehandlung gesicherte Härte- und Festigkeitswerte.', 'Achtung: «Edelstahl» ist nicht dasselbe wie «rostfrei».'],
  }),

  task({
    id: 'bz5', karte: 'einteilung', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Edelstahl rostet nicht?',
    gen: () => ({ k: pick(['C45E', 'C15E', 'C60E', '42CrMo4', '16MnCr5']), p: pos() }),
    draw: (p) => B.kurzname(p.k),
    text: (p) => `Ein Kollege sagt: «Der Stahl ${p.k} ist ein Edelstahl. Also kann ich das Teil draussen ohne Schutz einsetzen, er rostet nicht.» Was stimmt?`,
    asks: (p) => [wahl('Aussage', [
      'falsch: Edelstahl heisst nur rein, nicht rostfrei',
      'richtig: alle Edelstähle sind nichtrostend',
      'richtig: das E im Namen heisst «edel»',
      'falsch: nur Qualitätsstähle sind rostfrei',
    ], [
      '', `Nur Stähle mit mindestens 10,5 % Cr sind nichtrostend. ${p.k} hat viel weniger.`, 'E heisst bei C-Stählen «vorgeschriebener max. Schwefelgehalt».', 'Qualitätsstähle sind auch nicht rostfrei.',
    ], p.p)],
    tipps: () => ['Was heisst «Edelstahl» in der Norm?', 'Edel = besonders rein und genau. Nichtrostend = mindestens 10,5 % Cr.', `${p_k_hinweis}`],
    loesung: (p) => [`${p.k} ist ein Edelstahl (rein, genau, gut härtbar), aber nicht nichtrostend.`, 'Nichtrostend braucht mindestens 10,5 % Chrom, z. B. X5CrNi18-10.', 'Draussen braucht das Teil einen Korrosionsschutz.'],
  }),

  task({
    id: 'bz6', karte: 'einteilung', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 128`,
    title: 'Hauptgüteklasse eines Stahls',
    gen: () => {
      const L: [string, number][] = [
        ['S235JR', 0], ['C45', 0], ['10S20', 0], ['S275N', 0], ['P235GH', 0], ['E295', 0],
        ['C45E', 1], ['C15E', 1], ['C45U', 1], ['C60E', 1],
        ['H400M', 2], ['R900Mn', 2], ['HC260Y', 2],
        ['42CrMo4', 3], ['16MnCr5', 3], ['34CrAlNi7', 3], ['HS6-5-2-5', 3],
        ['X5CrNi18-10', 4], ['X2CrNi18-9', 4],
      ];
      const [k, i] = pick(L);
      return { k, i, p: pos() };
    },
    text: (p) => `Zu welcher Hauptgüteklasse gehört der Stahl ${p.k}? (Tabellenbuch, Einteilung der Stähle)`,
    asks: (p) => {
      const o = ['unlegierter Qualitätsstahl', 'unlegierter Edelstahl', 'legierter Qualitätsstahl', 'legierter Edelstahl', 'nichtrostender Stahl'];
      const w = [
        'Unlegierte Qualitätsstähle: z. B. S235JR, C45, 10S20, S275N.',
        'Unlegierte Edelstähle: C-Stähle mit E oder U, z. B. C45E, C15E, C45U.',
        'Legierte Qualitätsstähle: z. B. Schienenstähle, mikrolegierte Bleche (H400M).',
        'Legierte Edelstähle: z. B. 42CrMo4, 16MnCr5, Nitrier- und Schnellarbeitsstähle.',
        'Nichtrostend: X-Stähle mit mindestens 10,5 % Cr, z. B. X5CrNi18-10.',
      ];
      const idx = [p.i, ...[0, 1, 2, 3, 4].filter((x) => x !== p.i)];
      return [wahl('Klasse', idx.map((i) => o[i]), idx.map((i, j) => (j === 0 ? '' : w[i])), p.p)];
    },
    tipps: () => ['Unlegiert oder legiert? Dann: Qualität oder Edel?', 'C-Stähle mit E oder U sind Edelstähle. C45 ohne Zusatz ist ein Qualitätsstahl.', 'Legierte Stähle mit Zahl und Elementen (42CrMo4) sind legierte Edelstähle.'],
    loesung: (p) => [`${p.k}: ${['unlegierter Qualitätsstahl', 'unlegierter Edelstahl', 'legierter Qualitätsstahl', 'legierter Edelstahl', 'nichtrostender Stahl (eigene Gruppe)'][p.i]}.`],
  }),

  task({
    id: 'bz7', karte: 'einteilung', stufe: 3, familie: 'fehler', src: 'nach NA S. 311',
    title: 'Fehler finden: über 2 % C und doch Stahl?',
    gen: () => ({ p: pos() }),
    draw: () => B.kurzname('X210CrW12'),
    text: () => 'Lea sagt: «X210CrW12 hat 2,10 % Kohlenstoff. Über 2 % ist es Gusseisen, also ist der Name falsch.» Was stimmt?',
    asks: (p) => [wahl('Aussage', [
      'Der Name stimmt. Einige hochlegierte Cr-Stähle haben über 2 % C.',
      'Lea hat recht. Ab 2 % C muss der Name mit EN-GJ beginnen.',
      'Der Name stimmt. Die Zahl 210 ist die Streckgrenze in N/mm².',
      'Lea hat recht. Richtig wäre 210 : 1000 = 0,21 % C.',
    ], [
      '', 'Die 2-%-Grenze gilt «im Allgemeinen». Der Normen-Auszug nennt genau X210CrW12 als Ausnahme.', 'Nach X steht die Kennzahl für C, nicht eine Festigkeit.', 'Die Kennzahl für C wird immer durch 100 geteilt: 210 : 100 = 2,10 %.',
    ], p.p)],
    tipps: () => ['Wie rechnet man die Kennzahl für C?', '210 : 100 = 2,10 % C.', 'Der Normen-Auszug nennt Ausnahmen: hochlegierte Chromstähle wie X210CrW12.'],
    loesung: () => ['X210CrW12: 210 : 100 = 2,10 % C, 12 % Cr, wenig W. Ein Kaltarbeitsstahl.', 'Die Grenze Stahl/Gusseisen von 2 % C gilt im Allgemeinen. Einige hochlegierte Chromstähle liegen darüber (NA S. 311).'],
  }),

  // ============================================================ Kurznamen nach Verwendung
  task({
    id: 'bz8', karte: 'verwendung', stufe: 1, familie: 'rechnen', src: `${TB} S. 131`,
    title: 'Streckgrenze aus dem Kurznamen',
    gen: buch({ k: 'S235JR' }, () => ({ k: pick(RE_POOL) })),
    draw: (p) => B.kurzname(p.k, { frage: 1 }),
    text: (p) => `Welche Mindeststreckgrenze R<sub>e</sub> hat der Stahl ${p.k}?`,
    asks: (p) => [{ k: 'R_e', unit: 'N/mm²', v: lies(p.k).wert!, exakt: true, d: 0 }],
    fehler: (p) => (lies(p.k).wert === 235 ? [] : [{ ask: 0, v: 235, msg: '235 gilt nur für S235. Lies die Zahl im Namen.' }]),
    tipps: () => ['Der Buchstabe vorne sagt die Verwendung.', 'Bei S, E und P folgt die Mindeststreckgrenze in N/mm².', 'Die Zahl direkt nach dem Kennbuchstaben ablesen.'],
    loesung: (p) => [eq('R_e = Zahl im Namen'), `${p.k}: ${lies(p.k).kenn} = ${lies(p.k).kenn[0] === 'S' ? 'Stahlbau' : lies(p.k).kenn[0] === 'E' ? 'Maschinenbau' : 'Druckbehälterbau'}, R<sub>e</sub> = ${lies(p.k).wert} N/mm² (für die kleinste Erzeugnisdicke).`],
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  task({
    id: 'bz9', karte: 'verwendung', stufe: 1, familie: 'bild', src: `${TB} S. 131`,
    title: 'Bild deuten: Kerbschlagarbeit',
    gen: buch({ k: 'S355J2', p: 1 }, () => ({ k: pick(S_KERB), p: pos() })),
    draw: (p) => B.kurzname(p.k, { frage: 2 }),
    text: (p) => `Was bedeutet der markierte Teil im Kurznamen ${p.k}?`,
    asks: (p) => {
      const ke = kerb(lies(p.k).zusatz)!;
      const t = (j: number, c: number) => `Kerbschlagarbeit ${j} J bei ${grad(c)}`;
      const temps = [20, 0, -20].filter((x) => x !== ke.temp);
      const andereJ = ke.arbeit === 27 ? 40 : 27;
      return [wahl('Bedeutung', [t(ke.arbeit, ke.temp), t(ke.arbeit, temps[0]), t(ke.arbeit, temps[1]), t(andereJ, ke.temp)], [
        '', `Die Temperatur stimmt nicht. ${grad(temps[0])} wäre ${ke.arbeit === 27 ? 'J' : 'K'}${temps[0] === 20 ? 'R' : temps[0] === 0 ? '0' : '2'}.`,
        `Die Temperatur stimmt nicht. ${grad(temps[1])} wäre ${ke.arbeit === 27 ? 'J' : 'K'}${temps[1] === 20 ? 'R' : temps[1] === 0 ? '0' : '2'}.`,
        `${andereJ} J wäre der Buchstabe ${andereJ === 27 ? 'J' : 'K'}.`,
      ], p.p)];
    },
    tipps: () => ['Erster Buchstabe = Arbeit, zweites Zeichen = Prüftemperatur.', 'J = 27 J, K = 40 J. R = +20 °C, 0 = 0 °C, 2 = −20 °C.', 'Beispiel: J2 = 27 J bei −20 °C.'],
    loesung: (p) => { const ke = kerb(lies(p.k).zusatz)!; return [`${lies(p.k).zusatz.slice(0, 2)}: Kerbschlagarbeit mindestens ${ke.arbeit} J bei ${grad(ke.temp)}.`, 'Je tiefer die Prüftemperatur, desto zäher bleibt der Stahl in der Kälte.']; },
    loesungsbild: (p) => B.kerbTafel({ hervor: lies(p.k).zusatz.slice(0, 2) }),
  }),

  task({
    id: 'bz10', karte: 'verwendung', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 131`,
    title: 'Kurznamen bilden: Stahl für den Stahlbau',
    gen: () => ({ k: pick(S_KERB.filter((k) => k[0] === 'S')), p: pos() }),
    text: (p) => { const L = lies(p.k), ke = kerb(L.zusatz)!; return `Gesucht ist ein Stahl für den Stahlbau mit R<sub>e</sub> = ${L.wert} N/mm² und einer Kerbschlagarbeit von ${ke.arbeit} J bei ${grad(ke.temp)}. Wie heisst sein Kurzname?`; },
    asks: (p) => {
      const L = lies(p.k), z = L.zusatz;
      const alle = ['JR', 'J0', 'J2', 'K2'].filter((x) => x !== z);
      const a = alle[0], b = alle[1];
      const sym = (x: string) => { const k = kerb(x)!; return `${x} wäre ${k.arbeit} J bei ${grad(k.temp)}.`; };
      return [wahl('Kurzname', [p.k, `S${L.wert}${a}`, `E${L.wert}${z}`, `S${L.wert}${b}`], ['', sym(a), 'E steht für Maschinenbaustähle, nicht für den Stahlbau.', sym(b)], p.p)];
    },
    tipps: () => ['Kennbuchstabe für den Stahlbau, dann die Streckgrenze, dann die Kerbschlag-Gruppe.', 'J = 27 J, K = 40 J; R = +20 °C, 0 = 0 °C, 2 = −20 °C.', 'Zum Beispiel: S + 355 + J2.'],
    loesung: (p) => [`Kurzname: ${p.k}.`, `S = Stahlbau, ${lies(p.k).wert} = R<sub>e</sub> in N/mm², ${lies(p.k).zusatz} = Kerbschlagarbeit.`],
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  task({
    id: 'bz11', karte: 'verwendung', stufe: 1, familie: 'begruenden', src: `${FK} S. 351, Nr. 1`,
    title: 'Aufbau: Kurzname nach Verwendung',
    gen: () => ({ p: pos() }),
    draw: () => B.kurzname('S235JRC+C'),
    text: () => 'Wie ist ein Kurzname nach Verwendung und Eigenschaften aufgebaut (Beispiel im Bild)?',
    asks: (p) => [wahl('Aufbau', [
      'Kennbuchstabe, Zahl für eine Eigenschaft, Zusatzsymbole',
      'Kennzahl für C, Legierungselemente, Gehalte',
      'Kennbuchstabe, Kennzahl für C, Gehalte in %',
      'Hauptgruppe, Stahlgruppe, Zählnummer',
    ], [
      '', 'So sind Kurznamen nach der chemischen Zusammensetzung gebaut (z. B. 42CrMo4).', 'So sind hochlegierte Stähle gebaut (X5CrNi18-10).', 'So ist die Werkstoffnummer gebaut (1.0038).',
    ], p.p)],
    tipps: () => ['Schau, was nach dem S kommt.', 'S = Verwendung, 235 = Eigenschaft, JR und C = Zusätze.', 'Hauptsymbole (Buchstabe + Zahl) und Zusatzsymbole.'],
    loesung: () => ['Hauptsymbole: Kennbuchstabe für die Verwendung (S) und Zahl für die Eigenschaft (235 = R<sub>e</sub>).', 'Zusatzsymbole für den Stahl (JR, C) direkt angehängt, für das Erzeugnis mit + (z. B. +C kaltverfestigt).'],
  }),

  task({
    id: 'bz12', karte: 'verwendung', stufe: 2, familie: 'bild', src: `${TB} S. 131`,
    title: 'Bild deuten: Kennbuchstabe',
    gen: () => { const k = pick(['S275JR', 'E335', 'P265GH', 'B500', 'L360', 'R260', 'Y1770']); return { k, rest: andere(Object.keys(VERW), k[0], 3), p: pos() }; },
    draw: (p) => B.kurzname(p.k, { frage: 0 }),
    text: (p) => `Wofür wird der Stahl ${p.k} verwendet?`,
    asks: (p) => {
      const M = VERW, r = p.k[0];
      return [wahl('Verwendung', [M[r], ...p.rest.map((x) => M[x])], ['', ...p.rest.map((x) => `${M[x]} hätte den Kennbuchstaben ${x}.`)], p.p)];
    },
    tipps: () => ['Der erste Buchstabe sagt die Verwendung.', 'S Stahlbau, E Maschinenbau (Engineering), P Druck (Pressure).', 'B Beton, L Leitungsrohr (Line), R Schiene (Rail), Y Spannstahl.'],
    loesung: (p) => [`${p.k[0]}: ${({ S: 'Stähle für den Stahlbau', E: 'Stähle für den Maschinenbau', P: 'Stähle für den Druckbehälterbau', B: 'Betonstähle', L: 'Stähle für Leitungsrohre', R: 'Schienenstähle (Zahl = Härte HBW)', Y: 'Spannstähle (Zahl = R_m)' } as Record<string, string>)[p.k[0]]}.`],
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  task({
    id: 'bz13', karte: 'verwendung', stufe: 2, familie: 'begruenden', src: `${FK} S. 351`,
    title: 'Zusatz mit Pluszeichen',
    gen: buch<{ i: number; p: number; rest: string[] }>({ i: 0, p: 2, rest: ['N', 'QT', 'A'] }, () => { const i = pick([0, 1, 2, 3, 4, 5]); return { i, rest: andere(['N', 'A', 'QT', 'C', 'Z', 'AR'], Z_PLUS[i][1], 3), p: pos() }; }),
    draw: (p) => B.kurzname(Z_PLUS[p.i][0], { frage: B.kurznameSegs(Z_PLUS[p.i][0]).length - 1 }),
    text: (p) => `Was bedeutet der Zusatz am Ende von ${Z_PLUS[p.i][0]}?`,
    asks: (p) => {
      const [, z] = Z_PLUS[p.i];
      const rest = p.rest;
      return [wahl('Zusatz', [PLUS[z], ...rest.map((x) => PLUS[x])], ['', ...rest.map((x) => `${PLUS[x]} wäre +${x}.`)], p.p)];
    },
    tipps: () => ['Der Zusatz nach + beschreibt das Erzeugnis.', 'Zum Beispiel Überzug oder Behandlungszustand.', '+N normalgeglüht, +A weichgeglüht, +QT vergütet, +C kaltverfestigt, +Z feuerverzinkt, +AR wie gewalzt.'],
    loesung: (p) => [`+${Z_PLUS[p.i][1]} = ${PLUS[Z_PLUS[p.i][1]]}.`, 'Zusätze für das Erzeugnis stehen hinter einem Pluszeichen. Sie gehen auch an die Werkstoffnummer, z. B. 1.7225+QT.'],
  }),

  task({
    id: 'bz14', karte: 'verwendung', stufe: 3, familie: 'kette',
    title: 'Kette: vom Kurznamen zur zulässigen Kraft',
    gen: buch({ k: 'S235JR', d: 12, nu: 1.5 }, () => ({ k: pick(['S235JR', 'S275J0', 'S355J2', 'E295', 'E335', 'S355JR']), d: pick([10, 12, 14, 16]), nu: pick([1.5, 2, 2.5]) })),
    draw: (p) => B.kurzname(p.k, { frage: 1 }),
    text: (p) => `Eine Zugstange mit d = ${p.d} mm ist aus ${p.k}. Sicherheit gegen Fliessen: ν = ${fmt(p.nu, 1)}. Berechne a) die zulässige Spannung σ<sub>z zul</sub>, b) die zulässige Zugkraft F in kN.`,
    asks: (p) => {
      const re = lies(p.k).wert!, s = re / p.nu, S = (Math.PI * p.d ** 2) / 4;
      return [{ k: 'a) σ_z zul', unit: 'N/mm²', v: s }, { k: 'b) F', unit: 'kN', v: (s * S) / 1000 }];
    },
    fehler: (p) => {
      const re = lies(p.k).wert!, s = re / p.nu, S = (Math.PI * p.d ** 2) / 4;
      return weit((s * S) / 1000, [
        { ask: 1, v: (re * S) / 1000, msg: 'Die Sicherheit fehlt: zuerst σ_z zul = R_e : ν rechnen.' },
        { ask: 1, v: (s * p.d ** 2) / 1000, msg: 'Die Fläche ist S = π · d² : 4, nicht d².' },
      ]).concat(weit(s, [{ ask: 0, v: re * p.nu, msg: 'Durch die Sicherheit teilen, nicht malnehmen.' }]));
    },
    tipps: () => ['Die Streckgrenze steht im Namen.', 'σ_z zul = R_e : ν, S = π · d² : 4.', 'F = σ_z zul · S, dann N in kN umrechnen.'],
    loesung: (p) => {
      const re = lies(p.k).wert!, s = re / p.nu, S = (Math.PI * p.d ** 2) / 4;
      return [
        `geg: ${p.k} → R<sub>e</sub> = ${re} N/mm², d = ${p.d} mm, ν = ${fmt(p.nu, 1)}; ges: σ<sub>z zul</sub>, F`,
        eq('σ_z zul = R_e : ν'), `σ<sub>z zul</sub> = ${re} N/mm² : ${fmt(p.nu, 1)} = ${fmt(s, 1)} N/mm²`,
        eq('S = π · d² : 4'), `S = π · (${p.d} mm)² : 4 = ${fmt(S, 1)} mm²`,
        eq('F = σ_z zul · S'), `F = ${fmt(s, 1)} N/mm² · ${fmt(S, 1)} mm² = ${fmt(s * S, 0)} N = ${fmt((s * S) / 1000, 2)} kN`,
      ];
    },
  }),

  task({
    id: 'bz15', karte: 'verwendung', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Zahl im Namen',
    gen: () => ({ k: pick(['S235JR', 'S355J2', 'E295', 'S275J0']), p: pos() }),
    text: (p) => `Tim rechnet mit ${p.k} so: «Die Zugfestigkeit beträgt ${lies(p.k).wert} N/mm². Bei dieser Spannung reisst die Probe.» Was ist falsch?`,
    asks: (p) => [wahl('Fehler', [
      `${lies(p.k).wert} N/mm² ist die Mindeststreckgrenze R_e, nicht R_m`,
      `${lies(p.k).wert} N/mm² ist die Härte HB, nicht die Festigkeit`,
      `${lies(p.k).wert} ist die Kennzahl für C, also ${pz(lies(p.k).wert! / 100)} % C`,
      'nichts, die Zahl ist die Zugfestigkeit R_m',
    ], [
      '', 'Härte nach Brinell steht nur bei Schienenstählen (R) im Namen.', 'Bei S und E ist die Zahl keine Kohlenstoff-Kennzahl.', 'Bei S, E und P steht im Namen die Streckgrenze. R_m ist grösser.',
    ], p.p)],
    tipps: () => ['Was sagt die Zahl nach S oder E?', 'Es ist die Mindeststreckgrenze für die kleinste Erzeugnisdicke.', 'Die Zugfestigkeit R_m ist höher (bei S235: 360 … 510 N/mm²).'],
    loesung: (p) => [`${p.k}: ${lies(p.k).wert} N/mm² = Mindeststreckgrenze R<sub>e</sub>. Darüber verformt sich der Stahl bleibend.`, 'Die Zugfestigkeit R<sub>m</sub> ist grösser und steht im Tabellenbuch (S235JR: 360 … 510 N/mm²).'],
  }),

  // ============================================================ Kurznamen nach Zusammensetzung
  task({
    id: 'bz16', karte: 'chemie', stufe: 1, familie: 'rechnen', src: 'nach FK S. 350',
    title: 'Kohlenstoffgehalt eines unlegierten Stahls',
    gen: buch({ k: 'C35E' }, () => ({ k: pick(C_STAEHLE) })),
    draw: (p) => B.kurzname(p.k, { frage: 1 }),
    text: (p) => `Wie viel Kohlenstoff enthält der Stahl ${p.k} (in %)?`,
    asks: (p) => [{ k: 'C', unit: '%', v: lies(p.k).c!, exakt: true, d: 2 }],
    fehler: (p) => [{ ask: 0, v: lies(p.k).cZahl!, msg: 'Das ist die Kennzahl. Sie ist C-Gehalt · 100: also durch 100 teilen.' }, { ask: 0, v: lies(p.k).cZahl! / 10, msg: 'Der Faktor für C ist 100, nicht 10.' }],
    tipps: () => ['Nach dem C steht die Kennzahl für Kohlenstoff.', 'Kennzahl = C-Gehalt in % · 100.', 'C-Gehalt = Kennzahl : 100.'],
    loesung: (p) => [eq('C-Gehalt = Kennzahl : Faktor'), `C = ${lies(p.k).cZahl} : 100 = ${pz(lies(p.k).c!)} %`, `Zusatz ${lies(p.k).zusatz || '–'}: ${lies(p.k).zusatz ? lies(p.k).zusatz.split('').map((z) => ({ E: 'max. Schwefelgehalt vorgeschrieben', U: 'für Werkzeuge', R: 'Bereich des Schwefelgehalts' } as Record<string, string>)[z] ?? z).join(', ') : 'unlegierter Qualitätsstahl'}.`],
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  task({
    id: 'bz17', karte: 'chemie', stufe: 2, familie: 'rechnen', src: 'nach NA S. 315',
    title: 'Niedriglegierter Stahl: Gehalte rechnen',
    gen: buch({ k: '42CrMo4' }, () => ({ k: pick(NIEDRIG) })),
    draw: (p) => B.kurzname(p.k, { frage: [0, B.kurznameSegs(p.k).findIndex((s) => s.farbe === B.FB.gehalt)] }),
    text: (p) => { const a = lies(p.k).anteile[0]; return `Wie viel Kohlenstoff (a) und wie viel ${ELEMENT[a.sym]} (b) enthält der Stahl ${p.k}?`; },
    asks: (p) => { const L = lies(p.k); return [{ k: 'a) C', unit: '%', v: L.c!, exakt: true, d: 2 }, { k: `b) ${L.anteile[0].sym}`, unit: '%', v: L.anteile[0].gehalt!, exakt: true, d: 2 }]; },
    fehler: (p) => {
      const L = lies(p.k), a = L.anteile[0];
      const falschF = a.faktor === 4 ? 10 : 4;
      return weit(a.gehalt!, [
        { ask: 1, v: a.zahl!, msg: `Die Zahl ${a.zahl} ist nicht der Gehalt. Teile durch den Faktor ${a.faktor}.` },
        { ask: 1, v: a.zahl! / falschF, msg: `${a.sym} hat den Faktor ${a.faktor}, nicht ${falschF}.` },
      ]).concat([{ ask: 0, v: L.cZahl!, msg: 'Die Kennzahl für C durch 100 teilen.' }]);
    },
    tipps: (p) => ['Vorne steht die Kennzahl für C, hinten die Zahlen für die Elemente.', `Faktoren: Cr, Co, Mn, Ni, Si, W = 4; Al, Cu, Mo, Pb, Ti, V = 10; S, P, N = 100; B = 1000.`, `${lies(p.k).anteile[0].sym}: ${lies(p.k).anteile[0].zahl} : ${lies(p.k).anteile[0].faktor}.`],
    loesung: (p) => {
      const L = lies(p.k), a = L.anteile[0];
      return [eq(GF), `a) C = ${L.cZahl} : 100 = ${pz(L.c!)} %`, `b) ${a.sym} = ${a.zahl} : ${a.faktor} = ${pz(a.gehalt!)} %`,
        L.anteile.some((x) => x.gehalt === undefined) ? `Ohne Zahl: ${L.anteile.filter((x) => x.gehalt === undefined).map((x) => x.sym).join(', ')} nur in kleinen Mengen.` : 'Alle Elemente haben eine Zahl.'];
    },
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  task({
    id: 'bz18', karte: 'chemie', stufe: 2, familie: 'rechnen', src: `${TB} S. 133`,
    title: 'Zweites Legierungselement rechnen',
    gen: buch({ k: '18CrNiMo7-6' }, () => ({ k: pick(ZWEI) })),
    draw: (p) => B.kurzname(p.k, { frage: B.kurznameSegs(p.k).findIndex((s) => s.farbe === B.FB.gehalt) }),
    text: (p) => { const a = lies(p.k).anteile[1]; return `Wie viel % ${ELEMENT[a.sym]} (${a.sym}) enthält der Stahl ${p.k}?`; },
    asks: (p) => [{ k: lies(p.k).anteile[1].sym, unit: '%', v: lies(p.k).anteile[1].gehalt!, exakt: true, d: 2 }],
    fehler: (p) => {
      const a = lies(p.k).anteile[1], b = lies(p.k).anteile[0];
      return weit(a.gehalt!, [
        { ask: 0, v: a.zahl!, msg: `Die Zahl ${a.zahl} noch durch den Faktor ${a.faktor} teilen.` },
        { ask: 0, v: a.zahl! / (a.faktor === 4 ? 10 : 4), msg: `${a.sym} hat den Faktor ${a.faktor}.` },
        { ask: 0, v: b.gehalt!, msg: `Das ist ${b.sym}. Die zweite Zahl gehört zum zweiten Element.` },
      ]);
    },
    tipps: () => ['Die Zahlen hinten gehören der Reihe nach zu den Elementen.', 'Zweite Zahl → zweites Element.', 'Gehalt = Zahl : Faktor (4, 10, 100 oder 1000).'],
    loesung: (p) => { const L = lies(p.k), a = L.anteile[1]; return [eq(GF), `${a.sym} = ${a.zahl} : ${a.faktor} = ${pz(a.gehalt!)} %`, `Ganz: ${L.anteile.map((x) => (x.gehalt !== undefined ? `${x.sym} ${pz(x.gehalt)} %` : `${x.sym} wenig`)).join(', ')}; C ${pz(L.c!)} %.`]; },
  }),

  task({
    id: 'bz19', karte: 'chemie', stufe: 2, familie: 'rechnen', src: 'nach NA S. 316',
    title: 'Hochlegierter Stahl: Gehalte lesen',
    gen: buch({ k: 'X5CrNi18-10' }, () => ({ k: pick(HOCH) })),
    draw: (p) => B.kurzname(p.k, { frage: [1, 3] }),
    text: (p) => `Wie viel Kohlenstoff (a) und wie viel Chrom (b) enthält der Stahl ${p.k}?`,
    asks: (p) => { const L = lies(p.k); return [{ k: 'a) C', unit: '%', v: L.c!, exakt: true, d: 2 }, { k: 'b) Cr', unit: '%', v: L.anteile[0].gehalt!, exakt: true, d: 2 }]; },
    fehler: (p) => { const L = lies(p.k), z = L.anteile[0].zahl!; return [{ ask: 1, v: z / 4, msg: 'Nach X stehen die Gehalte direkt in %. Hier gibt es keinen Faktor.' }, { ask: 0, v: L.cZahl!, msg: 'Die Kennzahl für C wird auch bei X durch 100 geteilt.' }]; },
    tipps: () => ['X = hochlegiert: mindestens ein Element ab 5 %.', 'Kohlenstoff: Kennzahl : 100. Elemente: Zahl direkt in %.', 'X5CrNi18-10: 0,05 % C, 18 % Cr, 10 % Ni.'],
    loesung: (p) => { const L = lies(p.k); return [eq('C-Gehalt = Kennzahl : Faktor'), `a) C = ${L.cZahl} : 100 = ${pz(L.c!)} %`, `b) Cr = ${L.anteile[0].gehalt} % (bei X direkt, ohne Faktor)`]; },
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  task({
    id: 'bz20', karte: 'chemie', stufe: 1, familie: 'rechnen', src: 'nach FK S. 350',
    title: 'Schnellarbeitsstahl lesen',
    gen: buch({ k: 'HS6-5-2-5', i: 3 }, () => { const k = pick(HS); const L = lies(k); const i = pick(L.anteile.map((a, j) => (a.gehalt ? j : -1)).filter((j) => j >= 0)); return { k, i }; }),
    draw: (p) => B.kurzname(p.k, { frage: 1 }),
    text: (p) => `Wie viel % ${ELEMENT[lies(p.k).anteile[p.i].sym]} enthält der Schnellarbeitsstahl ${p.k}?`,
    asks: (p) => [{ k: lies(p.k).anteile[p.i].sym, unit: '%', v: lies(p.k).anteile[p.i].gehalt!, exakt: true, d: 0 }],
    fehler: (p) => { const L = lies(p.k); const r = L.anteile[p.i].gehalt!; return L.anteile.filter((a, j) => j !== p.i && a.gehalt && a.gehalt !== r).slice(0, 1).map((a) => ({ ask: 0, v: a.gehalt!, msg: 'Falsche Stelle. Reihenfolge immer W-Mo-V-Co.' })); },
    tipps: () => ['HS = Schnellarbeitsstahl (High Speed Steel).', 'Die Zahlen sind direkt % in der Reihenfolge W-Mo-V-Co.', 'Abzählen: 1. Zahl W, 2. Mo, 3. V, 4. Co.'],
    loesung: (p) => { const L = lies(p.k); return [eq('Gehalt = Zahl an der Stelle'), `${L.anteile[p.i].sym} = ${L.anteile[p.i].gehalt} %`, `${p.k}: ${L.anteile.map((a) => `${a.gehalt} % ${a.sym}`).join(', ')}.`]; },
  }),

  task({
    id: 'bz21', karte: 'chemie', stufe: 1, familie: 'bild', src: `${TB} S. 133`,
    title: 'Faktor eines Legierungselements',
    gen: () => ({ e: pick(['Cr', 'Mn', 'Ni', 'Si', 'Mo', 'V', 'Al', 'Cu', 'Pb', 'S', 'N', 'B']) }),
    draw: (p) => B.faktorTafel({ hervor: p.e, frage: true }),
    text: (p) => `Mit welchem Faktor wird der Gehalt von ${ELEMENT[p.e]} (${p.e}) im Kurznamen eines niedriglegierten Stahls multipliziert?`,
    asks: (p) => [{ k: `Faktor ${p.e}`, unit: '', v: FAKTOR[p.e], exakt: true, d: 0 }],
    fehler: (p) => [4, 10, 100, 1000].filter((x) => x !== FAKTOR[p.e]).slice(0, 2).map((x) => ({ ask: 0, v: x, msg: `Faktor ${x} gilt für ${({ 4: 'Cr, Co, Mn, Ni, Si, W', 10: 'Al, Cu, Mo, Pb, Ti, V', 100: 'C, N, P, S', 1000: 'B' } as Record<number, string>)[x]}.` })),
    tipps: () => ['Es gibt vier Faktoren: 4, 10, 100, 1000.', 'Merke: «Chrom-Kobalt-Mangan-Nickel-Silizium-Wolfram» = 4.', 'Mo, V, Al, Cu, Pb, Ti = 10; C, N, P, S = 100; B = 1000.'],
    loesung: (p) => [eq('Zahl im Namen = Gehalt · Faktor'), `${p.e}: Faktor ${FAKTOR[p.e]}.`],
    loesungsbild: (p) => B.faktorTafel({ hervor: p.e }),
  }),

  task({
    id: 'bz22', karte: 'chemie', stufe: 3, familie: 'umgekehrt',
    title: 'Kurznamen bilden aus der Zusammensetzung',
    gen: () => ({ i: pick(BILDEN.map((_, i) => i)), p: pos() }),
    text: (p) => `Welcher Kurzname passt zu diesem Stahl: ${BILDEN[p.i][1]}?`,
    asks: (p) => { const [k, , f] = BILDEN[p.i]; return [wahl('Kurzname', [k, ...f.map((x) => x[0])], ['', ...f.map((x) => x[1])], p.p)]; },
    tipps: () => ['Erst entscheiden: unlegiert (C), niedriglegiert (ohne Buchstabe), hochlegiert (X) oder HS?', 'Kennzahl C = Gehalt · 100. Elemente nach fallendem Gehalt.', 'Niedriglegiert: Gehalt · Faktor. X: Gehalt direkt.'],
    loesung: (p) => [`Richtig: ${BILDEN[p.i][0]}.`, `Kontrolle: ${inWortenKurz(BILDEN[p.i][0])}.`],
    loesungsbild: (p) => B.kurzname(BILDEN[p.i][0]),
  }),

  task({
    id: 'bz23', karte: 'chemie', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: falsch gelesen',
    gen: buch({ k: '42CrMo4', p: 0 }, () => ({ k: pick(NIEDRIG.filter((k) => lies(k).anteile[0].zahl! > 2)), p: pos() })),
    text: (p) => { const a = lies(p.k).anteile[0]; return `Mia liest ${p.k} so: «${a.zahl} % ${ELEMENT[a.sym]}». Was stimmt?`; },
    asks: (p) => {
      const a = lies(p.k).anteile[0], ff = a.faktor === 4 ? 10 : 4;
      return [wahl('Aussage', [
        `falsch: ${a.sym} = ${a.zahl} : ${a.faktor} = ${pz(a.gehalt!)} %`,
        `falsch: ${a.sym} = ${a.zahl} : ${ff} = ${pz(a.zahl! / ff)} %`,
        `richtig: ohne X stehen Gehalte direkt in %`,
        `falsch: ${a.zahl} ist die Kennzahl für C`,
      ], [
        '', `${a.sym} hat den Faktor ${a.faktor}, nicht ${ff}.`, 'Ohne X (niedriglegiert) muss man durch den Faktor teilen. Direkt in % gilt nur bei X und HS.', 'Die Kennzahl für C steht vorne, vor den Elementen.',
      ], p.p)];
    },
    tipps: () => ['Steht ein X vorne? Wenn nein: niedriglegiert.', 'Bei niedriglegierten Stählen: Gehalt = Zahl : Faktor.', 'Faktor 4 für Cr, Mn, Ni, Si, W, Co; 10 für Mo, V, Al, Cu, Pb, Ti.'],
    loesung: (p) => { const a = lies(p.k).anteile[0]; return [eq(GF), `${a.sym} = ${a.zahl} : ${a.faktor} = ${pz(a.gehalt!)} %. Mia hat den Faktor vergessen.`]; },
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  task({
    id: 'bz24', karte: 'chemie', stufe: 3, familie: 'schaetzen',
    title: 'Kopfrechnen: Welcher hat am meisten Chrom?',
    gen: () => {
      const pool = ['34Cr4', '17Cr3', '31CrMoV9', '31CrMo12', '34CrNiMo6', '18CrNiMo7-6', '34CrAlMo5-10', '17CrNi6-6', '42CrMo4', '55Cr3'];
      let w: string[] = [];
      do { w = mischen(pool).slice(0, 4); } while (new Set(w.map((k) => gehalt(k, 'Cr'))).size < 4);
      w.sort((a, b) => gehalt(b, 'Cr')! - gehalt(a, 'Cr')!);
      return { w, p: pos() };
    },
    text: () => 'Ohne Taschenrechner: Welcher dieser Stähle enthält am meisten Chrom?',
    asks: (p) => [wahl('Stahl', p.w, p.w.map((k, i) => (i === 0 ? '' : `${k}: Cr = ${lies(k).anteile[0].zahl} : 4 = ${pz(gehalt(k, 'Cr')!)} %. ${p.w[0]} hat ${pz(gehalt(p.w[0], 'Cr')!)} %.`)), p.p)],
    tipps: () => ['Cr steht überall als erstes Element. Seine Zahl ist die erste Zahl hinten.', 'Alle haben denselben Faktor 4. Also genügt es, die Zahlen zu vergleichen.', 'Grösste Zahl hinter Cr = meistes Chrom.'],
    loesung: (p) => [`Gleicher Faktor 4: grösste Zahl gewinnt. ${p.w.map((k) => `${k}: ${pz(gehalt(k, 'Cr')!)} %`).join(', ')}.`],
  }),

  // ============================================================ Werkstoffnummern
  task({
    id: 'bz25', karte: 'nummer', stufe: 1, familie: 'bild', src: 'nach FK S. 351',
    title: 'Werkstoffnummer: Hauptgüteklasse',
    gen: buch({ k: 'S275J0', p: 2 }, () => ({ k: pick(STAEHLE.filter((s) => s.sorte !== 'nichtrostend' && s.sorte !== 'feinkorn')).k, p: pos() })),
    draw: (p) => B.nummer(STAEHLE.find((s) => s.k === p.k)!.nr, { frage: 2 }),
    text: (p) => `Die Werkstoffnummer ${STAEHLE.find((s) => s.k === p.k)!.nr} gehört zu welcher Hauptgüteklasse?`,
    asks: (p) => {
      const g = nummer(STAEHLE.find((s) => s.k === p.k)!.nr).gruppe;
      const r = klasse(g);
      const all: Klasse[] = ['uq', 'ue', 'lq', 'le'];
      const rest = all.filter((x) => x !== r);
      const w: Record<Klasse, string> = { uq: 'Unlegierte Qualitätsstähle: Gruppen 00–07 und 90–97.', ue: 'Unlegierte Edelstähle: Gruppen 10–18.', lq: 'Legierte Qualitätsstähle: Gruppen 08, 09, 98, 99.', le: 'Legierte Edelstähle: Gruppen 20–89.' };
      return [wahl('Klasse', [KLASSE[r], ...rest.map((x) => KLASSE[x])], ['', ...rest.map((x) => w[x])], p.p)];
    },
    tipps: () => ['Wichtig sind die zwei Ziffern nach dem Punkt.', '00–07, 90–97 unlegiert Qualität; 10–18 unlegiert Edel.', '08, 09, 98, 99 legiert Qualität; 20–89 legiert Edel.'],
    loesung: (p) => { const nr = STAEHLE.find((s) => s.k === p.k)!.nr, g = nummer(nr).gruppe; return [`Stahlgruppe ${String(g).padStart(2, '0')}: ${stahlgruppe(g)}.`, `→ ${KLASSE[klasse(g)]}. (${nr} = ${p.k})`]; },
    loesungsbild: (p) => B.nummer(STAEHLE.find((s) => s.k === p.k)!.nr),
  }),

  task({
    id: 'bz26', karte: 'nummer', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 139–147`,
    title: 'Tabellenbuch: Nummer zum Kurznamen',
    gen: buch<{ k: string; p: number; f: string[] }>({ k: 'C45E', p: 1, f: ['C45U', 'C45', '42CrMo4'] }, () => {
      const s = pick(STAEHLE);
      const gleich = STAEHLE.filter((x) => x.sorte === s.sorte && x.k !== s.k);
      const pool = gleich.length >= 3 ? gleich : STAEHLE.filter((x) => x.k !== s.k);
      return { k: s.k, p: pos(), f: mischen(pool).slice(0, 3).map((x) => x.k) };
    }),
    text: (p) => `Welche Werkstoffnummer hat ${p.k}? Schlag im Tabellenbuch bei den Stahlsorten nach.`,
    asks: (p) => {
      const s = STAEHLE.find((x) => x.k === p.k)!;
      const f = p.f.map((k) => (k === 'C45' ? { k, nr: '1.0503' } : STAEHLE.find((x) => x.k === k)!));
      return [wahl('Nummer', [s.nr, ...f.map((x) => x.nr)], ['', ...f.map((x) => `${x.nr} ist ${x.k}.`)], p.p)];
    },
    tipps: () => ['In den Tabellen der Stahlsorten steht neben dem Kurznamen die Werkstoffnummer.', 'Achte auf Zusätze: C45 und C45E sind verschiedene Stähle.', 'Die Stahlgruppe passt zur Art: 1.0… Baustahl, 1.1… unlegiert Edel, 1.7… Cr-Mo-Stähle.'],
    loesung: (p) => { const s = STAEHLE.find((x) => x.k === p.k)!; return [`${s.k} = ${s.nr}.`, `Stahlgruppe ${s.nr.slice(2, 4)}: ${stahlgruppe(nummer(s.nr).gruppe)}.`]; },
    loesungsbild: (p) => B.nummer(STAEHLE.find((x) => x.k === p.k)!.nr),
  }),

  task({
    id: 'bz27', karte: 'nummer', stufe: 1, familie: 'begruenden', src: 'nach NA S. 319',
    title: 'Was sagt die Zählnummer?',
    gen: () => ({ p: pos() }),
    draw: () => B.nummer('1.7225+QT'),
    text: () => 'In 1.7225 ist «25» die Zählnummer. Was sagt sie aus?',
    asks: (p) => [wahl('Bedeutung', [
      'nichts weiter, sie unterscheidet nur die Sorten der Gruppe',
      'den Kohlenstoffgehalt in Hundertstel-Prozent',
      'die Mindeststreckgrenze in zehn N/mm²',
      'den Behandlungszustand des Erzeugnisses',
    ], [
      '', 'Den C-Gehalt sagt die Kennzahl im Kurznamen, nicht die Werkstoffnummer.', 'Die Streckgrenze steht nur im Kurznamen nach Verwendung (S235).', 'Den Zustand sagt der Zusatz nach dem Pluszeichen, z. B. +QT.',
    ], p.p)],
    tipps: () => ['1 = Stahl, 72 = Stahlgruppe, 25 = ?', 'Die Zählnummer wird einfach hochgezählt.', 'Sie enthält keine weitere Information.'],
    loesung: () => ['1 = Werkstoff-Hauptgruppe Stahl, 72 = Stahlgruppe, 25 = Zählnummer (keine weitere Bedeutung).', 'Werkstoffnummern sind für die Datenverarbeitung besser geeignet als Kurznamen.'],
  }),

  task({
    id: 'bz28', karte: 'nummer', stufe: 3, familie: 'begruenden', src: `${TB} S. 130, 144`,
    title: 'Zwei Bücher, zwei Angaben: Schnellarbeitsstahl mit Cobalt',
    gen: () => ({}),
    text: () => 'HS6-5-2-5 (mit 5 % Cobalt) hat die Nummer 1.3243. HS2-9-2 (ohne Cobalt) hat 1.3348. Welche Stahlgruppennummer steht also für «Schnellarbeitsstähle mit Cobalt»?',
    asks: () => [{ k: 'Stahlgruppe', unit: '', v: 32, exakt: true, d: 0 }],
    fehler: () => [{ ask: 0, v: 33, msg: '33 ist die Gruppe von HS2-9-2, also ohne Cobalt.' }],
    tipps: () => ['Lies die zwei Ziffern nach «1.» bei HS6-5-2-5.', '1.3243 → Gruppe 32.', 'Das Tabellenbuch nennt 32 mit Cobalt, 33 ohne. In der Fachkunde S. 351 steht es vertauscht.'],
    loesung: () => [eq('Stahlgruppe = zweite und dritte Ziffer'), '1.3243 → 32 = Schnellarbeitsstähle mit Cobalt. 1.3348 → 33 = ohne Cobalt.', 'Achtung: Die Fachkunde (S. 351) schreibt es umgekehrt. Die Nummern im Tabellenbuch bestätigen 32 = mit Cobalt.'],
  }),

  task({
    id: 'bz29', karte: 'nummer', stufe: 2, familie: 'bild', src: `${FK} S. 358, Nr. 2`,
    title: 'Gusseisen-Nummer entschlüsseln',
    gen: buch({ nr: '5.3100', p: 0 }, () => ({ nr: pick(GUSS).nr, p: pos() })),
    draw: (p) => B.nummer(p.nr, { frage: [1, 2] }),
    text: (p) => `Entschlüssle die Werkstoffnummer ${p.nr}: a) Grafitstruktur, b) Matrix (Grundgefüge).`,
    asks: (p) => {
      const g = gussNummer(p.nr);
      const gr = ['lamellar', 'vermicular', 'kugelig', 'Temperkohle'];
      const ma = ['Ferrit', 'Ferrit/Perlit', 'Perlit', 'Austenit'];
      const rg = gr.filter((x) => x !== g.grafit).slice(0, 3), rm = ma.filter((x) => x !== g.matrix).slice(0, 3);
      return [
        wahl('a) Grafit', [g.grafit, ...rg], ['', ...rg.map((x) => `${x} hätte die Ziffer ${GRAFIT_NR.indexOf(x)}.`)], p.p),
        wahl('b) Matrix', [g.matrix, ...rm], ['', ...rm.map((x) => `${x} hätte die Ziffer ${MATRIX_NR.indexOf(x)}.`)], p.p + 1),
      ];
    },
    tipps: () => ['5. = Gusseisen. Dann folgen Grafit, Matrix, Kennziffer.', 'Grafit: 1 lamellar, 2 vermicular, 3 kugelig, 4 Temperkohle, 5 grafitfrei.', 'Matrix: 1 Ferrit, 2 Ferrit/Perlit, 3 Perlit, 4 Ausferrit, 5 Austenit, 6 Ledeburit.'],
    loesung: (p) => { const g = gussNummer(p.nr); return [`${p.nr}: Gusseisen (5.), Grafit ${g.grafit} (${p.nr[2]}), Matrix ${g.matrix} (${p.nr[3]}), Kennziffer ${g.kenn}.`, 'Eine höhere Kennziffer weist auf eine höhere Festigkeit hin.']; },
    loesungsbild: (p) => B.nummer(p.nr),
  }),

  task({
    id: 'bz30', karte: 'nummer', stufe: 2, familie: 'bild', src: `${TB} S. 130`,
    title: 'Stahlgruppe aus der Werkstoffnummer',
    gen: () => {
      const k = pick(STAEHLE.filter((s) => { const g = nummer(s.nr).gruppe; return g < 50 || g > 84; })).k;
      return { k, rest: andere(GRUPPEN_POOL, stahlgruppe(nummer(STAEHLE.find((s) => s.k === k)!.nr).gruppe), 3), p: pos() };
    },
    draw: (p) => B.nummer(STAEHLE.find((s) => s.k === p.k)!.nr, { frage: 2 }),
    text: (p) => `Was sagt die Stahlgruppennummer in ${STAEHLE.find((s) => s.k === p.k)!.nr}?`,
    asks: (p) => {
      const r = stahlgruppe(nummer(STAEHLE.find((s) => s.k === p.k)!.nr).gruppe);
      const rest = p.rest;
      return [wahl('Stahlgruppe', [r, ...rest], ['', ...rest.map(() => 'Das ist eine andere Stahlgruppennummer. Schau in der Tabelle der Stahlgruppen nach.')], p.p)];
    },
    tipps: () => ['Die zwei Ziffern nach «1.» sind die Stahlgruppennummer.', 'Tabelle Stahlgruppen im Tabellenbuch (Werkstoffnummern).', 'Zum Beispiel 07 = Automatenstähle (mehr P oder S), 85 = Nitrierstähle.'],
    loesung: (p) => { const s = STAEHLE.find((x) => x.k === p.k)!; return [`${s.nr}: Gruppe ${s.nr.slice(2, 4)} = ${stahlgruppe(nummer(s.nr).gruppe)}.`, `Der Stahl ist ${s.k} (${SORTE[s.sorte].name}).`]; },
    loesungsbild: (p) => B.nummer(STAEHLE.find((s) => s.k === p.k)!.nr),
  }),

  // ============================================================ Gusseisen und Stahlguss
  task({
    id: 'bz31', karte: 'guss', stufe: 1, familie: 'rechnen', src: `${TB} S. 173`,
    title: 'Gusseisen: Werte aus dem Kurznamen',
    gen: buch({ k: 'EN-GJS-400-18' }, () => ({ k: pick(GUSS.filter((g) => g.a)).k })),
    draw: (p) => B.gussname(p.k, { frage: [3, 4] }),
    loesungsbild: (p) => B.gussname(p.k),
    text: (p) => `Welche Mindestzugfestigkeit R<sub>m</sub> (a) und welche Bruchdehnung A (b) hat ${p.k}?`,
    asks: (p) => { const g = liesGuss(p.k); return [{ k: 'a) R_m', unit: 'N/mm²', v: g.rm!, exakt: true, d: 0 }, { k: 'b) A', unit: '%', v: g.a!, exakt: true, d: 0 }]; },
    fehler: (p) => { const g = liesGuss(p.k); return g.a !== g.rm ? [{ ask: 1, v: g.rm!, msg: 'Die erste Zahl ist R_m, die zweite ist die Bruchdehnung.' }] : []; },
    tipps: () => ['Nach EN-GJ und dem Grafit-Buchstaben folgen die Zahlen.', 'Erste Zahl = Mindestzugfestigkeit R_m in N/mm².', 'Zweite Zahl = Bruchdehnung A in %.'],
    loesung: (p) => { const g = liesGuss(p.k); return [eq('R_m = erste Zahl, A = zweite Zahl'), `R<sub>m</sub> = ${g.rm} N/mm², A = ${g.a} %.`]; },
  }),

  task({
    id: 'bz32', karte: 'guss', stufe: 1, familie: 'bild', src: 'nach FK S. 359',
    title: 'Bild deuten: Grafitform',
    gen: () => {
      const reihe = mischen(['L', 'S', 'M', 'V'] as const).slice(0, pick([3, 4]));
      return { reihe, z: pick(reihe), p: pos() };
    },
    draw: (p) => B.grafitTafel(p.reihe),
    text: (p) => `Welches Schliffbild zeigt ${({ L: 'Gusseisen mit Lamellengrafit (EN-GJL)', S: 'Gusseisen mit Kugelgrafit (EN-GJS)', M: 'Temperguss (EN-GJM)', V: 'Gusseisen mit Vermiculargrafit' } as Record<string, string>)[p.z]}?`,
    asks: (p) => {
      const letters = p.reihe.map((_, i) => 'ABCD'[i]);
      const r = p.reihe.indexOf(p.z);
      const opts = [letters[r], ...letters.filter((_, i) => i !== r)];
      const why = ['', ...p.reihe.filter((_, i) => i !== r).map((a) => `Das zeigt ${B.GRAFIT_BILD[a]}.`)];
      return [wahl('Bild', opts, why, p.p)];
    },
    tipps: () => ['L = lamellar, S = sphärisch (kugelig), M = Temperkohle (Flocken).', 'Lamellen sehen aus wie gebogene Striche, Kugeln wie Punkte.', 'Flocken sind unregelmässige Klumpen, Vermicular sind kurze Würmchen.'],
    loesung: (p) => [`${'ABCD'[p.reihe.indexOf(p.z)]}: ${B.GRAFIT_BILD[p.z]}.`],
    loesungsbild: (p) => B.grafitTafel(p.reihe, { namen: true }),
  }),

  task({
    id: 'bz33', karte: 'guss', stufe: 2, familie: 'begruenden', src: `${FK} S. 361, Nr. 1–2`,
    title: 'Lamellen oder Kugeln?',
    gen: () => ({ f: pick([0, 1]), p: pos() }),
    draw: (p) => B.grafit(p.f ? 'S' : 'L', { name: true }),
    text: (p) => (p.f ? 'Welchen Vorteil hat Gusseisen mit Kugelgrafit gegenüber Grauguss (Lamellengrafit)?' : 'Welche Eigenschaften gibt der Lamellengrafit dem Grauguss?'),
    asks: (p) => [wahl('Eigenschaft', p.f ? [
      'kaum Kerbwirkung: höhere Festigkeit und Bruchdehnung',
      'bessere Schwingungsdämpfung und billiger zu giessen',
      'weniger Kohlenstoff, darum gut schweissbar wie Baustahl',
      'höhere Druckfestigkeit, aber kleinere Zugfestigkeit',
    ] : [
      'dämpft Schwingungen, gleitet gut, gut zerspanbar, spröde',
      'sehr zäh und dehnbar, darum gut für Schlagbelastung',
      'besonders gut schweissbar und warm umformbar',
      'rostet nicht, weil der Grafit die Oberfläche schützt',
    ], p.f ? [
      '', 'Dämpfung und günstiger Preis sind Vorteile des Graugusses.', 'Auch Kugelgrafitguss hat viel Kohlenstoff (über 2 %).', 'Kugelgrafitguss hat die höhere Zugfestigkeit (350 … 900 N/mm²).',
    ] : [
      '', 'Die Lamellen wirken wie innere Kerben: Grauguss ist spröde, A etwa 1 %.', 'Grauguss ist nicht warm umformbar und schlecht schweissbar.', 'Grauguss ist zwar recht korrosionsbeständig, aber nicht wegen eines Grafitschutzes.',
    ], p.p)],
    tipps: () => ['Was machen Lamellen bei Zug? Was machen Kugeln?', 'Lamellen = viele innere Kerben. Kugeln = kaum Kerbwirkung.', 'Grauguss: dämpft, gleitet, spanbar, spröde. Kugelgrafit: fest und zäh, fast wie Stahlguss.'],
    loesung: (p) => (p.f ? ['Kugelgrafit hat kaum Kerbwirkung.', 'Darum: höhere Zugfestigkeit und Bruchdehnung, kommt dem Stahlguss am nächsten. Verwendung: Kurbelwellen, Radträger, grosse Zahnräder.']
      : ['Grafitlamellen: gute Dämpfung, gute Gleit- und Notlaufeigenschaften, leicht zerspanbar.', 'Sie wirken aber wie innere Kerben: kleine Zugfestigkeit und Bruchdehnung, spröde.']),
  }),

  task({
    id: 'bz34', karte: 'guss', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 171`,
    title: 'Gusseisen-Kurznamen bilden',
    gen: () => ({ k: pick(GUSS.filter((g) => g.a && g.k.includes('GJS'))).k, p: pos() }),
    text: (p) => { const g = liesGuss(p.k); return `Gesucht: Gusseisen mit Kugelgrafit, Mindestzugfestigkeit ${g.rm} N/mm², Bruchdehnung ${g.a} %. Wie heisst der Kurzname?`; },
    asks: (p) => { const g = liesGuss(p.k); return [wahl('Kurzname', [p.k, `EN-GJL-${g.rm}-${g.a}`, `EN-GJS-${g.a}-${g.rm}`, `EN-GS-${g.rm}-${g.a}`], ['', 'L = Lamellengrafit. Kugelgrafit hat den Buchstaben S.', 'Zuerst kommt R_m, dann die Bruchdehnung.', 'Das J für Eisen fehlt. Richtig ist GJ = Guss, Eisen.'], p.p)]; },
    tipps: () => ['EN – GJ – Grafitform – Rm – A.', 'Kugelgrafit = S (sphärisch).', 'Erst die Zugfestigkeit, dann die Bruchdehnung.'],
    loesung: (p) => [`${p.k}`],
    loesungsbild: (p) => B.gussname(p.k),
  }),

  task({
    id: 'bz35', karte: 'guss', stufe: 2, familie: 'bild', src: `${FK} S. 361, Nr. 3–4`,
    title: 'Temperguss: weiss oder schwarz?',
    gen: buch({ k: 'EN-GJMW-400-5', p: 3 }, () => ({ k: pick(GUSS.filter((g) => g.k.includes('GJM'))).k, p: pos() })),
    draw: (p) => B.gussname(p.k, { frage: 2 }),
    text: (p) => `Was bedeutet der markierte Teil «${p.k.split('-')[1].slice(2)}» in ${p.k}?`,
    asks: (p) => {
      const w = p.k.includes('GJMW');
      return [wahl('Bedeutung', [
        w ? 'Temperguss, entkohlend geglüht (weiss)' : 'Temperguss, nicht entkohlend geglüht (schwarz)',
        w ? 'Temperguss, nicht entkohlend geglüht (schwarz)' : 'Temperguss, entkohlend geglüht (weiss)',
        'Gusseisen mit Kugelgrafit, weichgeglüht',
        'Gusseisen mit Lamellengrafit, wärmebehandelt',
      ], ['', w ? 'Schwarzer Temperguss hätte B (MB).' : 'Weisser Temperguss hätte W (MW).', 'Kugelgrafit hat S, nicht M.', 'Lamellengrafit hat L, nicht M.'], p.p)];
    },
    tipps: () => ['M = Temperkohle, also Temperguss.', 'W = entkohlend geglüht, B = nicht entkohlend geglüht.', 'Entkohlt: Rand hell (weiss). Nicht entkohlt: Bruch schwarz.'],
    loesung: (p) => [p.k.includes('GJMW') ? 'GJMW: weisser Temperguss. Beim Glühen wird dem Rand Kohlenstoff entzogen (bis etwa 5 mm tief).' : 'GJMB: schwarzer Temperguss. Glühen ohne Entkohlung, flockige Temperkohle im ganzen Querschnitt.', 'Temperguss ist viel zäher als Grauguss.'],
  }),

  task({
    id: 'bz36', karte: 'guss', stufe: 3, familie: 'schaetzen', src: 'nach TB S. 173 und FK S. 359',
    title: 'Schätzen: Druckfestigkeit von Grauguss',
    gen: buch({ rm: 250, p: 2 }, () => ({ rm: pick([150, 200, 250, 300]), p: pos() })),
    draw: (p) => B.gussname(`EN-GJL-${p.rm}`),
    text: (p) => `Ein Maschinenfuss aus EN-GJL-${p.rm} wird nur auf Druck belastet. Etwa wie gross ist seine Druckfestigkeit?`,
    asks: (p) => [wahl('Druckfestigkeit', [
      `etwa ${3 * p.rm} … ${4 * p.rm} N/mm²`,
      `etwa ${p.rm} … ${fmt(1.2 * p.rm, 0)} N/mm²`,
      `etwa ${fmt(p.rm / 4, 0)} … ${fmt(p.rm / 3, 0)} N/mm²`,
      `etwa ${10 * p.rm} … ${12 * p.rm} N/mm²`,
    ], ['', 'Druck hält Grauguss viel besser als Zug. Die Lamellen wirken unter Druck kaum als Kerben.', 'Umgekehrt: Die Druckfestigkeit ist ein Vielfaches der Zugfestigkeit.', 'Zehnfach ist zu viel.'], p.p)],
    tipps: () => ['Unter Druck schliessen sich die Lamellen-Kerben.', 'Tabellenbuch: etwa das Dreifache der Zugfestigkeit. Fachkunde: etwa das Vierfache.', `${p_rm_hinweis}`],
    loesung: (p) => [`R<sub>m</sub> = ${p.rm} N/mm². Druckfestigkeit etwa 3- bis 4-mal so gross: ${3 * p.rm} … ${4 * p.rm} N/mm².`, 'Das Tabellenbuch (S. 173) sagt etwa 3-fach, die Fachkunde (S. 359) etwa 4-fach. Darum Grauguss für Maschinenbetten und Ständer.'],
  }),

  task({
    id: 'bz37', karte: 'guss', stufe: 2, familie: 'begruenden', src: `${FK} S. 361, Nr. 3`,
    title: 'Stahlguss: Was heisst das G?',
    gen: buch({ k: 'GE240', p: 1 }, () => ({ k: pick(['GE240', 'GE200', 'G34CrMo4', 'G20Mn5', 'GX4CrNiMo16-5-1']), p: pos() })),
    draw: (p) => B.kurzname(p.k, { frage: 0 }),
    text: (p) => `Was bedeutet das G vorne in ${p.k}?`,
    asks: (p) => [wahl('Bedeutung', [
      'Stahlguss: Stahl, in Formen gegossen',
      'Gusseisen: über 2 % Kohlenstoff',
      'geglüht: im Zustand normalgeglüht',
      'gehärtet: vor der Lieferung gehärtet',
    ], ['', 'Gusseisen beginnt mit EN-GJ, nicht mit G allein.', 'Den Zustand zeigt ein Zusatz mit +, z. B. +N.', 'Den Zustand zeigt ein Zusatz mit +, z. B. +QT.'], p.p)],
    tipps: () => ['Bei Stahlguss bleibt der Stahl-Kurzname gleich.', 'Es kommt nur ein Buchstabe vorne dazu.', 'G = Guss. Die Werkstoffnummer bleibt im System 1.xxxx.'],
    loesung: (p) => [`G = Stahlguss. Danach folgt der normale Kurzname: ${p.k.slice(1)}.`, `${inWortenKurz(p.k)}.`],
    loesungsbild: (p) => B.kurzname(p.k),
  }),

  // ============================================================ Stahlsorten und Verwendung
  task({
    id: 'bz38', karte: 'wahl', stufe: 2, familie: 'bild',
    title: 'Werkstoff für das Bauteil wählen',
    gen: () => {
      const t = pick(Object.keys(WAHL) as B.Teil[]);
      const kandidaten = (Object.keys(WAHL) as B.Teil[]).filter((x) => x !== t && !WAHL[t].nicht.includes(WAHL[x].k));
      return { t, f: mischen(kandidaten).slice(0, 3), p: pos() };
    },
    draw: (p) => B.bauteil(p.t),
    text: (p) => `${B.TEIL[p.t]}: ${WAHL[p.t].wozu} Welcher Werkstoff passt am besten?`,
    asks: (p) => {
      const r = WAHL[p.t], f = p.f;
      return [wahl('Werkstoff', [r.k, ...f.map((x) => WAHL[x].k)], ['', ...f.map((x) => `${WAHL[x].k} ist ${WAHL[x].art}, typisch für: ${B.TEIL[x]}.`)], p.p)];
    },
    tipps: (p) => ['Welche Eigenschaft ist am wichtigsten?', 'Einsatzstahl: harter Rand. Vergütungsstahl: fest und zäh. Grauguss: dämpft. Automatenstahl: kurze Späne.', `Gesucht: ${WAHL[p.t].art}.`],
    loesung: (p) => [`${WAHL[p.t].k}: ${WAHL[p.t].art}.`, WAHL[p.t].warum],
    loesungsbild: (p) => B.bauteil(p.t, { werkstoff: WAHL[p.t].k }),
  }),

  task({
    id: 'bz39', karte: 'wahl', stufe: 3, familie: 'fehler',
    title: 'Fehler finden: Grauguss für Schläge',
    gen: buch({ rm: 300, p: 0 }, () => ({ rm: pick([250, 300, 350]), p: pos() })),
    draw: () => B.balkenRm(['EN-GJL-300', 'EN-GJS-400-18', 'EN-GJS-500-7']),
    text: (p) => `Ein Hebel bekommt starke Schläge. Ein Kollege wählt EN-GJL-${p.rm}: «Hohe Zahl, also hält er.» Was ist der Fehler?`,
    asks: (p) => [wahl('Fehler', [
      'Grauguss ist spröde (A ≈ 1 %). Besser GJS oder GJM.',
      `Die Zahl ${p.rm} ist die Härte, nicht die Festigkeit.`,
      'Grauguss ist für Schläge gut. Kein Fehler.',
      'Es fehlt die Bruchdehnung im Namen. Sonst ist es gut.',
    ], [
      '', `Ohne HB davor ist ${p.rm} die Zugfestigkeit R_m in N/mm².`, 'Die Lamellen wirken als Kerben. Bei Schlägen bricht Grauguss.', 'Grauguss hat keine nennenswerte Bruchdehnung. Darum steht sie nicht im Namen.',
    ], p.p)],
    tipps: () => ['Was ist bei Schlägen wichtiger: Festigkeit oder Zähigkeit?', 'Grauguss hat Lamellen = innere Kerben.', 'Für stossbeanspruchte Teile: Kugelgrafitguss oder Temperguss.'],
    loesung: () => ['Bei Schlägen zählt die Zähigkeit. Grauguss (Lamellengrafit) ist spröde, Bruchdehnung etwa 1 %.', 'Besser: Gusseisen mit Kugelgrafit (z. B. EN-GJS-400-18) oder Temperguss (Hebel, Kardangabeln).'],
  }),

  task({
    id: 'bz40', karte: 'wahl', stufe: 3, familie: 'kette',
    title: 'Baustahl wählen: Kälte und Festigkeit',
    gen: () => ({ re: pick([230, 260, 340]), t: pick([0, -20]), p: pos() }),
    text: (p) => `Für eine geschweisste Konsole im Freien braucht es R<sub>e</sub> ≥ ${p.re} N/mm². Im Winter wird es bis ${grad(p.t)} kalt. Der Stahl soll bei dieser Temperatur noch 27 J Kerbschlagarbeit haben. Welcher Stahl passt und ist am günstigsten?`,
    asks: (p) => {
      const r = p.re <= 235 ? 235 : p.re <= 275 ? 275 : 355;
      const z = p.t === 0 ? 'J0' : 'J2';
      const unten = r === 235 ? 'S185' : `S${r === 275 ? 235 : 275}${z}`;
      const warm = p.t === 0 ? 'JR' : 'J0';
      return [wahl('Stahl', [`S${r}${z}`, `S${r}${warm}`, `E${r === 235 ? 295 : r === 275 ? 295 : 335}`, unten], [
        '', `${warm} = 27 J nur bis ${grad(kerb(warm)!.temp)}. Es wird aber ${grad(p.t)} kalt.`, 'E-Stähle sind nicht schweissbar (Zusammensetzung nicht festgelegt).',
        unten === 'S185' ? 'S185: R_e = 185 N/mm² ist zu klein, und S185 ist nicht schweissbar.' : `${unten}: R_e = ${unten.slice(1, 4)} N/mm² ist zu klein.`,
      ], p.p)];
    },
    tipps: () => ['Zuerst die Streckgrenze: die kleinste S-Zahl, die reicht.', 'Dann die Kerbschlag-Gruppe: Prüftemperatur ≤ tiefste Einsatztemperatur.', 'J0 = 27 J bei 0 °C, J2 = 27 J bei −20 °C. Schweissen: S-Stahl, kein E-Stahl.'],
    loesung: (p) => { const r = p.re <= 235 ? 235 : p.re <= 275 ? 275 : 355; const z = p.t === 0 ? 'J0' : 'J2'; return [`R<sub>e</sub> ≥ ${p.re} N/mm² → S${r}. Einsatz bis ${grad(p.t)} → ${z}.`, `Gewählt: S${r}${z}. Ein kälteres Symbol (z. B. K2) ginge auch, ist aber teurer.`]; },
  }),

  task({
    id: 'bz41', karte: 'wahl', stufe: 2, familie: 'umgekehrt', src: 'nach FK S. 353–354',
    title: 'Eigenschaft → Stahlsorte',
    gen: () => { const s = pick(SORTEN.filter((x) => x !== 'feinkorn')); return { s, rest: andere(SORTEN.filter((x) => x !== 'feinkorn'), s, 3), p: pos() }; },
    text: (p) => `Welche Stahlsorte ist gemeint? «${SORTE[p.s].eig}. Typisch für: ${SORTE[p.s].bsp}.»`,
    asks: (p) => [wahl('Sorte', [SORTE[p.s].name, ...p.rest.map((x) => SORTE[x].name)], ['', ...p.rest.map((x) => `${SORTE[x].name}: ${SORTE[x].eig}.`)], p.p)],
    tipps: () => ['Achte auf das Schlüsselwort: Rand, Späne, Temperatur, Chrom …', 'Einsatz = Rand aufkohlen. Vergüten = fest und zäh. Nitrieren = sehr dünne harte Schicht.', 'Kalt- bis 200 °C, Warm- bis 400 °C, Schnellarbeitsstahl bis 600 °C.'],
    loesung: (p) => [`${SORTE[p.s].name}: ${SORTE[p.s].eig}.`, `Beispiele: ${STAEHLE.filter((x) => x.sorte === p.s).slice(0, 3).map((x) => x.k).join(', ')}.`],
  }),

  task({
    id: 'bz42', karte: 'wahl', stufe: 2, familie: 'begruenden', src: `${FK} S. 355, Nr. 6`,
    title: 'Beispiel für eine Stahlsorte nennen',
    gen: buch<ReturnType<typeof bsp>>(bsp('automaten', 2), () => bsp(pick(['einsatz', 'verguetung', 'automaten', 'warmarbeit', 'nitrier', 'nichtrostend', 'schnell'] as Sorte[]), pos())),
    text: (p) => `Welcher Stahl ist ein ${SORTE[p.s].name}?`,
    asks: (p) => [wahl('Stahl', [p.r, ...p.f.map((x) => x.k)], ['', ...p.f.map((x) => `${x.k} ist ein ${SORTE[x.sorte].name}.`)], p.p)],
    tipps: () => ['Schau auf C-Gehalt und Elemente.', 'Wenig C und Cr/Mn/Ni: Einsatzstahl. 0,3–0,5 % C mit Cr/Mo: Vergütungsstahl. S und Pb: Automatenstahl.', 'X…CrMoV5: Warmarbeitsstahl. HS: Schnellarbeitsstahl. Al im Namen: oft Nitrierstahl.'],
    loesung: (p) => [`${SORTE[p.s].name}: z. B. ${STAEHLE.filter((x) => x.sorte === p.s && x.k !== '51CrV4').map((x) => x.k).slice(0, 4).join(', ')}.`, `${SORTE[p.s].eig}.`],
  }),
];

// ---------------------------------------------------------------- Daten für einzelne Aufgaben
/** Zusatz nach + (bz13): [Kurzname, Symbol] nach FK S. 351, TB S. 132–134. */
const Z_PLUS: [string, string][] = [['S235J2+Z', 'Z'], ['42CrMo4+QT', 'QT'], ['16MnCr5+A', 'A'], ['X30Cr13+C', 'C'], ['S355J2+N', 'N'], ['E355+AR', 'AR']];

/** Kurznamen bilden (bz22): [richtig, Zusammensetzung, [falsch, warum][]]. */
const BILDEN: [string, string, [string, string][]][] = [
  ['42CrMo4', '0,42 % C, 1 % Cr, wenig Mo', [['42CrMo1', 'Cr unter 5 %: Gehalt mal 4. 1 % · 4 = 4.'], ['X42CrMo4', 'X steht nur, wenn ein Element mindestens 5 % hat.'], ['42MoCr4', 'Die Elemente stehen nach fallendem Gehalt: zuerst Cr.']]],
  ['16MnCr5', '0,16 % C, 1,25 % Mn, wenig Cr', [['16CrMn5', 'Mn hat mehr als Cr und steht darum zuerst.'], ['X16MnCr5', 'X steht nur, wenn ein Element mindestens 5 % hat.'], ['1,6MnCr5', 'Kennzahl C = 0,16 · 100 = 16, ohne Komma.']]],
  ['X5CrNi18-10', '0,05 % C, 18 % Cr, 10 % Ni', [['5CrNi18-10', 'Ab 5 % eines Elements braucht es das X vorne.'], ['X5CrNi72-40', 'Bei X stehen die Gehalte direkt in %, ohne Faktor.'], ['X5NiCr10-18', 'Zuerst das Element mit dem grössten Gehalt: Cr.']]],
  ['18CrNiMo7-6', '0,18 % C, 1,75 % Cr, 1,5 % Ni, wenig Mo', [['18CrNiMo2-2', 'Die Gehalte werden mit 4 multipliziert, nicht gerundet: 1,75 · 4 = 7.'], ['X18CrNiMo7-6', 'Alle Elemente liegen unter 5 %: kein X.'], ['18NiCrMo6-7', 'Cr hat mehr als Ni und steht darum zuerst.']]],
  ['20MoCr4', '0,20 % C, 0,4 % Mo, wenig Cr', [['20CrMo4', 'Mo hat hier den grösseren Gehalt und steht darum zuerst.'], ['20MoCr2', 'Mo hat den Faktor 10: 0,4 · 10 = 4.'], ['X20MoCr4', 'X steht nur, wenn ein Element mindestens 5 % hat.']]],
  ['10SPb20', '0,10 % C, 0,20 % S, etwas Blei (Automatenstahl)', [['10SPb2', 'S hat den Faktor 100: 0,20 · 100 = 20.'], ['1SPb20', 'Kennzahl C = 0,10 · 100 = 10.'], ['10PbS20', 'Die 20 gehört zu S. S steht darum vorne, Pb ohne Zahl dahinter.']]],
  ['X38CrMoV5-3', '0,38 % C, 5 % Cr, 3 % Mo, wenig V', [['38CrMoV5-3', 'Cr hat 5 %: ab 5 % braucht es X.'], ['X38CrMoV20-30', 'Bei X stehen die Gehalte direkt in %, ohne Faktor.'], ['X38MoCrV3-5', 'Cr hat mehr als Mo und steht darum zuerst.']]],
  ['HS6-5-2-5', '6 % W, 5 % Mo, 2 % V, 5 % Co (Schnellarbeitsstahl)', [['HS5-6-2-5', 'Die Reihenfolge ist immer W-Mo-V-Co.'], ['HS6-5-5-2', 'V (2 %) kommt vor Co (5 %): W-Mo-V-Co.'], ['X6WMoCo6-5-5', 'Schnellarbeitsstähle haben eine eigene Form mit HS.']]],
  ['C45E', 'unlegiert, Mn unter 1 %, 0,45 % C, max. Schwefelgehalt vorgeschrieben', [['C45R', 'R = vorgeschriebener Bereich des Schwefelgehalts.'], ['C45U', 'U = für Werkzeuge.'], ['C4,5E', 'Kennzahl C = 0,45 · 100 = 45.']]],
];

/** Werkstoff wählen (bz38): Bauteil → Werkstoff; nicht = Werkstoffe, die hier auch passen würden (keine Falschantwort). */
const WAHL: Record<B.Teil, { k: string; art: string; wozu: string; warum: string; nicht: string[] }> = {
  welle: { k: '42CrMo4', art: 'ein Vergütungsstahl', wozu: 'Sie wird dynamisch hoch beansprucht und muss fest und zäh sein.', warum: 'Vergüten gibt hohe Festigkeit bei guter Zähigkeit.', nicht: ['16MnCr5'] },
  zahnrad: { k: '16MnCr5', art: 'ein Einsatzstahl', wozu: 'Die Zahnflanken brauchen einen harten, verschleissfesten Rand, der Kern soll zäh bleiben.', warum: 'Einsatzhärten: Rand aufkohlen und härten, der Kern bleibt zäh.', nicht: ['42CrMo4', 'EN-GJL-250', 'GE240'] },
  traeger: { k: 'S235JR', art: 'ein unlegierter Baustahl', wozu: 'Er wird geschweisst und soll günstig sein.', warum: 'Preiswert, gut schweissbar, ohne Wärmebehandlung.', nicht: [] },
  gehaeuse: { k: 'EN-GJL-250', art: 'Gusseisen mit Lamellengrafit', wozu: 'Es hat eine komplizierte Form und soll Schwingungen dämpfen.', warum: 'Grauguss lässt sich sehr gut giessen, dämpft Schwingungen und ist günstig.', nicht: ['GE240'] },
  drehteil: { k: '11SMnPb30', art: 'ein Automatenstahl', wozu: 'Tausende kleine Teile auf dem Drehautomaten, wenig belastet.', warum: 'S und Pb geben kurze Späne: ideal für Drehautomaten.', nicht: [] },
  stempel: { k: 'X153CrMoV12', art: 'ein Kaltarbeitsstahl', wozu: 'Er schneidet Blech bei Raumtemperatur und muss sehr verschleissfest sein.', warum: 'Kaltarbeitsstähle für Werkzeuge bis etwa 200 °C.', nicht: ['HS6-5-2-5', 'X38CrMoV5-3'] },
  bohrer: { k: 'HS6-5-2-5', art: 'ein Schnellarbeitsstahl', wozu: 'Die Schneide wird beim Bohren sehr heiss.', warum: 'Schnellarbeitsstahl bleibt bis etwa 600 °C hart.', nicht: ['X153CrMoV12'] },
  behaelter: { k: 'X5CrNi18-10', art: 'ein nichtrostender Stahl', wozu: 'Er kommt mit Lebensmitteln und Reinigungsmitteln in Kontakt.', warum: 'Mindestens 10,5 % Cr: korrosionsbeständig, lebensmitteltauglich.', nicht: [] },
  feder: { k: '61SiCr7', art: 'ein Federstahl', wozu: 'Sie wird oft gespannt und soll immer in ihre Form zurück.', warum: 'Federstahl: grosses elastisches Formänderungsvermögen, hohe Dauerfestigkeit.', nicht: ['42CrMo4'] },
  haken: { k: 'GE240', art: 'Stahlguss', wozu: 'Er wird gegossen und sehr hoch belastet. Grauguss wäre zu spröde.', warum: 'Stahlguss verbindet die Formgebung durch Giessen mit den Eigenschaften von Stahl.', nicht: ['42CrMo4'] },
  gesenk: { k: 'X38CrMoV5-3', art: 'ein Warmarbeitsstahl', wozu: 'Die Form wird bei jedem Guss bis etwa 400 °C heiss.', warum: 'Warmarbeitsstähle für Werkzeuge bis etwa 400 °C.', nicht: ['HS6-5-2-5'] },
};

const p_k_hinweis = 'X5CrNi18-10 (18 % Cr) ist nichtrostend. C45E oder 42CrMo4 rosten.';
const p_rm_hinweis = 'Rechne R_m · 3 und R_m · 4.';

function inWortenKurz(k: string) {
  const L = lies(k);
  if (L.gruppe === 'hs') return `${L.anteile.map((a) => `${a.gehalt} % ${a.sym}`).join(', ')}`;
  if (L.gruppe === 'verwendung') return `${L.guss ? 'Stahlguss, ' : ''}${KENN[L.kenn[0]].name}, R_e = ${L.wert} N/mm²`;
  const el = L.anteile.map((a) => (a.gehalt !== undefined ? `${pz(a.gehalt)} % ${a.sym}` : `wenig ${a.sym}`));
  return `${L.guss ? 'Stahlguss, ' : ''}${pz(L.c!)} % C${el.length ? `, ${el.join(', ')}` : ''}${L.gruppe === 'unlegiert' && L.zusatz ? `, Zusatz ${L.zusatz}` : ''}`;
}

const VERW: Record<string, string> = { S: 'Stahlbau', E: 'Maschinenbau', P: 'Druckbehälterbau', B: 'Betonstahl', L: 'Leitungsrohre', R: 'Schienen', Y: 'Spannstahl' };
const GRUPPEN_POOL = ['allgemeine Baustähle, R_m < 500 N/mm²', 'Bau-, Maschinenbau- und Druckbehälterstähle mit C < 0,5 %', 'unlegierte Werkzeugstähle', 'legierte Werkzeugstähle', 'Schnellarbeitsstähle mit Cobalt', 'nichtrostende Stähle', 'Nitrierstähle', 'Stähle mit höherem Phosphor- oder Schwefelgehalt', 'Stähle mit 0,25 % ≤ C < 0,55 % oder 500 ≤ R_m < 700 N/mm²', 'hochfeste schweissgeeignete Stähle'];
/** Beispiel für eine Stahlsorte (bz42): richtiger Stahl und drei aus anderen Sorten. */
function bsp(s: Sorte, p: number) {
  const r = pick(STAEHLE.filter((x) => x.sorte === s && x.k !== '51CrV4')).k;
  const f = mischen(STAEHLE.filter((x) => x.sorte !== s && x.k !== '51CrV4' && x.sorte !== 'feinkorn')).slice(0, 3);
  return { s, r, f, p };
}
