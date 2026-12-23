// Kapitel «Zeichnungen lesen» (Paket P37, NA Kap. 8 S. 468–516): Fragen zu Einzelteil- und Gesamtzeichnungen.
// Eigene Bauteile nach der Art der Buchbeispiele. Normnummern stehen in Text und Erklärung, nie nur bei der richtigen Antwort.
import { task, type NumAsk, type Task } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mm, um } from '../passungen/aufgaben';
import * as B from './bilder';
import * as H from './bilder-hebel';
import * as D from './daten';

const reihen = (n = 6) => [...Array(n)].map(() => mische(5));
const ziehe = <T>(a: readonly T[], n: number): T[] => mische(a.length).slice(0, n).map((i) => a[i]);
/** Abmass in µm mit Vorzeichen. */
const su = (x: number) => (x === 0 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x));
/** Zahl in mm mit 3 Stellen, z. B. 30,015. */
const m3 = (x: number) => fmt(x, 3);
const zahl = (k: string, v: number, unit: string, d?: number): NumAsk => exaktNum({ k, unit, v, ...(d !== undefined ? { d } : {}) });

// ================================================================= Karte «welle»: Einzelteilzeichnung lesen

const MARKE_NAME: Record<B.WelleMarke, string> = {
  nut: 'Passfedernut', zentrier: 'Zentrierbohrung', freistich: 'Freistich', lager: 'Lagersitz',
  rundlauf: 'Toleranzindikator', bezug: 'Bezugsdreieck', fase: 'Fase', ra: 'Oberflächensymbol',
};
const MARKE_WARUM: Record<B.WelleMarke, string> = {
  nut: 'Die Vertiefung oben im Kupplungssitz nimmt die Passfeder auf.',
  zentrier: 'Die verdeckt gezeichnete Kegelbohrung in der Stirnfläche ist die Zentrierbohrung.',
  freistich: 'Die kleine Rille am Absatz (Einzelheit X) ist der Freistich.',
  lager: 'Der genaue ⌀30 k6 mit Ra 0,8 ist ein Lagersitz.',
  rundlauf: 'Der Rahmen mit Symbol, Wert und Bezug ist der Toleranzindikator.',
  bezug: 'Das schwarze Dreieck mit Buchstabe im Kästchen ist ein Bezug.',
  fase: 'Die schräge Kante am Wellenende ist die Fase 1×45°.',
  ra: 'Das Häkchen mit Ra-Wert ist das Oberflächensymbol.',
};

const zl1 = task({
  id: 'zl1', karte: 'welle', stufe: 1, familie: 'bild', src: 'nach NA S. 485 (Welle)',
  title: 'Elemente der Wellenzeichnung erkennen',
  gen: () => ({ m: ziehe(['nut', 'zentrier', 'freistich', 'lager', 'rundlauf', 'bezug', 'fase', 'ra'] as B.WelleMarke[], 4), o: reihen() }),
  draw: (p) => B.welleAnsicht({ marken: p.m, ohneLaengen: true }),
  text: () => 'Einzelteilzeichnung einer Antriebswelle (Ausschnitt). Was ist an den Stellen 1 bis 4 gezeichnet?',
  asks: (p) => (p.m as B.WelleMarke[]).map((m, i) => {
    const andere = ziehe((Object.keys(MARKE_NAME) as B.WelleMarke[]).filter((x) => x !== m), 3);
    return wahl(`Stelle ${i + 1}`, p.o[i], MARKE_NAME[m], andere.map((x) => [MARKE_NAME[x], MARKE_WARUM[m]] as [string, string]));
  }),
  tipps: () => ['Folge der blauen Linie bis zum Punkt am Bauteil.', 'Normelemente der Welle: Fase, Freistich, Passfedernut, Zentrierbohrung.', 'Angaben neben der Kontur: Oberflächensymbol (Häkchen), Toleranzindikator (Rahmen), Bezug (Dreieck).'],
  loesung: (p) => (p.m as B.WelleMarke[]).map((m, i) => `${i + 1}: ${MARKE_NAME[m]}. ${MARKE_WARUM[m]}`),
});

const zl2 = task({
  id: 'zl2', karte: 'welle', stufe: 1, familie: 'begruenden', src: 'NA S. 468–470',
  title: 'Was für eine Zeichnung ist das?',
  gen: () => ({ o: reihen() }),
  draw: () => B.welleAnsicht({ ohneLaengen: true }),
  text: () => 'Die Zeichnung zeigt nur die Antriebswelle, mit allen Massen, Toleranzen und Oberflächen für die Fertigung.',
  asks: (p) => [
    wahl('a) Zeichnungsart', p.o[0], 'Einzelteilzeichnung', [
      ['Gruppenzeichnung', 'Eine Gruppenzeichnung zeigt mehrere Teile zusammengebaut, mit Positionsnummern.'],
      ['Gesamtzeichnung', 'Eine Gesamtzeichnung zeigt eine ganze Maschine oder Anlage.'],
      ['Rohteilzeichnung', 'Eine Rohteilzeichnung zeigt das Teil vor der Bearbeitung, z. B. als Gussteil.'],
    ]),
    wahl('b) Warum reicht eine einzige Ansicht?', p.o[1], 'Das Zeichen ⌀ zeigt: Der Querschnitt ist rund.', [
      ['Das Zeichen ⌀ zeigt: Die Welle ist ein Normteil.', 'Normteil oder nicht: Entscheidend ist der runde Querschnitt.'],
      ['Das Zeichen ⌀ zeigt: Die Welle ist symmetrisch.', 'Symmetrie allein reicht nicht. Ein Quadrat ist auch symmetrisch.'],
      ['Das Zeichen ⌀ zeigt: Die Welle wird gedreht.', 'Das Zeichen sagt nichts über das Verfahren, nur über die Form.'],
    ]),
  ],
  tipps: () => ['Wie viele Teile siehst du?', 'Bei Drehteilen ersetzt das Durchmesserzeichen die Seitenansicht.'],
  loesung: () => ['a) Ein einzelnes Teil mit allen Fertigungsangaben: Einzelteilzeichnung (Fertigungszeichnung).', 'b) Das Zeichen ⌀ vor der Masszahl sagt: Der Querschnitt ist ein Kreis. Eine Seitenansicht zeigt nichts Neues.'],
});

const zl3 = task({
  id: 'zl3', karte: 'welle', stufe: 1, familie: 'bild',
  title: 'Die Angabe ⌀30 k6 lesen',
  gen: () => ({ o: reihen() }),
  draw: () => B.welleAnsicht({ marken: ['lager'], ohneLaengen: true }),
  text: () => 'Am Lagersitz (1) steht ⌀30 k6.',
  asks: (p) => [
    wahl('a) Was bedeutet der kleine Buchstabe k?', p.o[0], 'Grundabmass einer Welle (Aussenmass)', [
      ['Grundabmass einer Bohrung (Innenmass)', 'Bohrungen haben Grossbuchstaben, z. B. K6.'],
      ['Grundtoleranzgrad einer Welle (Aussenmass)', 'Der Grundtoleranzgrad ist die Zahl 6, nicht der Buchstabe.'],
      ['Werkstoffklasse einer Welle (Aussenmass)', 'Mit dem Werkstoff hat die Toleranzklasse nichts zu tun.'],
    ]),
    wahl('b) Wie heisst «k6» zusammen?', p.o[1], 'Toleranzklasse', [
      ['Grundtoleranz', 'Die Grundtoleranz ist der Zahlenwert IT6 in µm, ohne Buchstabe.'],
      ['Passung', 'Eine Passung braucht zwei Teile, z. B. H7/k6.'],
      ['Allgemeintoleranz', 'Allgemeintoleranzen gelten für Masse ohne eigene Angabe (ISO 2768).'],
    ]),
    wahl('c) Warum ist der Lagersitz so genau toleriert?', p.o[2], 'Der Innenring des Wälzlagers soll fest sitzen.', [
      ['Der Innenring des Wälzlagers soll leicht gleiten.', 'k6 gibt meist Übermass. Der umlaufende Innenring braucht einen festen Sitz.'],
      ['Der Aussenring des Wälzlagers soll fest sitzen.', 'Der Aussenring sitzt im Gehäuse, nicht auf der Welle.'],
      ['Die Dichtlippe des Wellendichtrings soll laufen.', 'Für die Dichtung zählt vor allem die Oberfläche, nicht k6.'],
    ]),
  ],
  tipps: () => ['Kleinbuchstabe = Welle, Grossbuchstabe = Bohrung.', 'Buchstabe = Lage des Toleranzfeldes, Zahl = Grösse (Grundtoleranzgrad).'],
  loesung: () => ['a) k = Grundabmass einer Welle. Es legt die Lage des Toleranzfeldes fest.', 'b) Buchstabe und Zahl zusammen: Toleranzklasse (ISO 286-1).', 'c) Der Innenring dreht mit der Welle. Er braucht einen festen Sitz (meist k6 oder m6).'],
});

const zl4 = task({
  id: 'zl4', karte: 'welle', stufe: 2, familie: 'rechnen', src: 'NA Tab. 106/1',
  title: 'Grenzmasse eines Wellensitzes',
  gen: () => pick([{ d: 30, kl: 'k6' }, { d: 25, kl: 'k6' }, { d: 30, kl: 'm6' }, { d: 40, kl: 'k6' }, { d: 25, kl: 'm6' }, { d: 40, kl: 'n6' }]),
  draw: () => B.welleAnsicht({ ohneLaengen: true }),
  text: (p) => {
    const [u, o] = D.abmass(p.d, p.kl);
    return `geg.: Sitz ⌀${p.d} ${p.kl}. Aus NA Tab. 106/1 (${D.BAND_TEXT[D.band(p.d)]} mm): es = ${su(o)} µm, ei = ${su(u)} µm.<br>ges.: Höchstmass G<sub>oW</sub>, Mindestmass G<sub>uW</sub> und Toleranz T<sub>W</sub>.`;
  },
  asks: (p) => { const g = D.grenzmasse(p.d, p.kl); return [mm('a) G_oW', g.go), mm('b) G_uW', g.gu), um('c) T_W', g.T)]; },
  fehler: (p) => { const [u, o] = D.abmass(p.d, p.kl); return [
    { ask: 0, v: +(p.d - o / 1000).toFixed(3), msg: 'Vorzeichen: Das obere Abmass ist positiv. Höchstmass = Nennmass + es.' },
    { ask: 1, v: +(p.d + o / 1000).toFixed(3), msg: 'Das ist das Höchstmass. Mindestmass = Nennmass + ei.' },
    { ask: 2, v: o + u, msg: 'Toleranz = es − ei, nicht es + ei.' },
  ]; },
  tipps: () => ['Grenzmass = Nennmass + Abmass. µm in mm: durch 1000.', 'Höchstmass mit dem oberen, Mindestmass mit dem unteren Abmass.', 'Toleranz = Höchstmass − Mindestmass = es − ei.'],
  loesung: (p) => { const [u, o] = D.abmass(p.d, p.kl), g = D.grenzmasse(p.d, p.kl); return [
    `G<sub>oW</sub> = ${p.d} mm + ${fmt(o / 1000, 3)} mm = ${m3(g.go)} mm`,
    `G<sub>uW</sub> = ${p.d} mm + ${fmt(u / 1000, 3)} mm = ${m3(g.gu)} mm`,
    `T<sub>W</sub> = es − ei = ${o} µm − ${u} µm = ${g.T} µm`,
  ]; },
});

const zl5 = task({
  id: 'zl5', karte: 'welle', stufe: 2, familie: 'umgekehrt',
  title: 'Fehlende Länge und ihre Allgemeintoleranz',
  gen: () => ({ k: pick(['m', 'f'] as const) }),
  draw: () => B.welleAnsicht(),
  text: (p) => `Das Wellenende rechts ist nicht bemasst. Über dem Schriftfeld steht «Allgemeintoleranzen ISO 2768-${p.k}K».<br>ges.: a) Länge des Wellenendes, b) Höchstmass und c) Mindestmass dieser Länge.`,
  asks: (p) => {
    const l = D.fehlendesMass(D.WELLE_GESAMT, D.WELLE_ABSCHNITTE.slice(0, 4).map((a) => a.l)), t = D.allgemein(l, p.k);
    return [zahl('a) Länge', l, 'mm', 0), mm('b) Höchstmass', l + t, 2), mm('c) Mindestmass', l - t, 2)];
  },
  fehler: (p) => { const t = D.allgemein(30, p.k); return [
    { ask: 0, v: 180 - 40 - 25 - 60, msg: 'Es fehlen noch die 25 mm des rechten Lagersitzes.' },
    { ask: 1, v: +(30 + D.allgemein(180, p.k)).toFixed(2), msg: 'Die Allgemeintoleranz hängt von der Länge 30 ab, nicht von der Gesamtlänge 180.' },
    { ask: 2, v: +(30 + t).toFixed(2), msg: 'Mindestmass = Nennmass − Grenzabmass.' },
  ]; },
  tipps: () => ['Gesamtlänge minus alle bemassten Abschnitte.', `Allgemeintoleranz: Spalte f (fein) oder m (mittel), Zeile «über 6 bis 30».`, 'Höchstmass = Länge + Grenzabmass, Mindestmass = Länge − Grenzabmass.'],
  loesung: (p) => { const t = D.allgemein(30, p.k); return [
    'a) 180 − 40 − 25 − 60 − 25 = 30 mm. Das offene Mass fehlt absichtlich (keine geschlossene Masskette).',
    `b) ISO 2768-${p.k}, über 6 bis 30: ±${fmt(t, 1)} mm → Höchstmass ${fmt(30 + t, 2)} mm`,
    `c) Mindestmass ${fmt(30 - t, 2)} mm. Der Buchstabe K gilt für Form und Lage, nicht für Längen.`,
  ]; },
});

const zl6 = task({
  id: 'zl6', karte: 'welle', stufe: 2, familie: 'bild',
  title: 'Toleranzindikator an der Welle lesen',
  gen: () => ({ o: reihen() }),
  draw: () => B.welleAnsicht({ marken: ['rundlauf'], ohneLaengen: true }),
  text: () => 'Lies den Toleranzindikator (1) am Kupplungssitz ⌀25 k6.',
  asks: (p) => [
    wahl('a) Eigenschaft', p.o[0], 'Einfacher Lauf', [['Rundheit', 'Rundheit hat keinen Bezug und das Symbol ○.'], ['Koaxialität', 'Koaxialität hat zwei Kreise ineinander.'], ['Gesamtlauf', 'Gesamtlauf hat einen Doppelpfeil.']]),
    wahl('b) Bezug A-B', p.o[1], 'gemeinsame Achse der beiden Lagersitze', [
      ['Achse des linken Lagersitzes, dann B', 'A-B mit Bindestrich in einem Feld: ein gemeinsamer Bezug, keine Reihenfolge.'],
      ['gemeinsame Achse von Bund und Wellenende', 'Die Dreiecke A und B sitzen an den Lagersitzen.'],
      ['Stirnfläche des linken Wellenendes', 'Die Bezugsdreiecke stehen in Verlängerung der Durchmessermasse: Achse.'],
    ]),
    { k: 'c) Toleranzwert', unit: 'mm', v: 0.02, d: 2, exakt: true },
  ],
  tipps: () => ['Der Pfeil ↗ steht für Lauf.', 'Ein Feld «A-B» = gemeinsamer Bezug aus zwei Elementen.', 'Der Wert steht im zweiten Feld.'],
  loesung: () => ['a) Einfacher Lauf (Pfeil ↗), auch Rundlauf genannt.', 'b) A-B: gemeinsame Achse der beiden Lagersitze. Die Welle dreht so wie später in den Lagern.', 'c) 0,02 mm.'],
});

const zl7 = task({
  id: 'zl7', karte: 'welle', stufe: 2, familie: 'bild', src: 'NA 2022 S. 68–69',
  title: 'Einzelheit X: Freistich',
  gen: () => ({ o: reihen(), pap: pick([5, 7.5, 10, 12.5]) }),
  draw: () => B.einzelheitX(),
  text: (p) => `Einzelheit X ist im Massstab 5 : 1 gezeichnet. Auf dem Papier misst du an einer Stelle ${fmt(p.pap, 1)} mm.`,
  asks: (p) => [
    wahl('a) Was bedeutet 1,2 in «ISO 18388-E 1,2 × 0,2»?', p.o[0], 'Einstichradius r', [['Einstichtiefe t₁', 'Die Tiefe steht an zweiter Stelle (0,2).'], ['Einstichbreite f', 'Die Breite steht nicht in der Bezeichnung.'], ['Senkung am Gegenstück', 'Die Senkung am Gegenstück steht in der Tabelle.']]),
    wahl('b) Was bedeutet 0,2?', p.o[1], 'Einstichtiefe t₁', [['Einstichradius r', 'Der Radius steht an erster Stelle (1,2).'], ['Einstichbreite f', 'Die Breite steht nicht in der Bezeichnung.'], ['Rautiefe im Einstich', 'Die Rauheit steht im Oberflächensymbol.']]),
    zahl('c) wirkliche Länge', D.wirklich(p.pap, 5), 'mm', 1),
  ],
  fehler: (p) => [{ ask: 2, v: p.pap * 5, msg: 'Bei 5 : 1 ist die Zeichnung grösser als das Teil. Teilen, nicht malnehmen.' }],
  tipps: () => ['Bezeichnung nach NA 2022 S. 68: Form, Radius × Tiefe.', '5 : 1 heisst: 5 mm auf dem Papier = 1 mm am Teil.', 'Die Masszahlen sind immer wirkliche Masse.'],
  loesung: (p) => ['a) 1,2 = Radius r (mm).', 'b) 0,2 = Einstichtiefe t₁ (mm).', `c) ${fmt(p.pap, 1)} mm : 5 = ${fmt(D.wirklich(p.pap, 5), 1)} mm.`],
});

const zl8 = task({
  id: 'zl8', karte: 'welle', stufe: 2, familie: 'begruenden', src: 'NA S. 470',
  title: 'Warum Rz1max 25 im Freistich?',
  gen: () => ({ o: reihen() }),
  draw: () => B.einzelheitX(),
  text: () => 'Im Freistich steht zusätzlich Rz1max 25, obwohl er kein Lager trägt.',
  asks: (p) => [
    wahl('Grund', p.o[0], 'Die Welle ist wechselnd belastet, Riefen wären Kerben.', [
      ['Die Welle ist wechselnd belastet, Riefen stören die Dichtung.', 'Im Freistich läuft keine Dichtung.'],
      ['Die Welle ist ruhend belastet, Riefen wären Kerben.', 'Gerade bei wechselnder Last wirken Kerben gefährlich.'],
      ['Die Welle ist wechselnd belastet, Riefen halten das Öl.', 'Der Freistich ist keine Schmierstelle.'],
    ]),
  ],
  tipps: () => ['Am Absatz ändert sich der Querschnitt. Dort sammeln sich die Spannungen.', 'Eine raue Oberfläche wirkt wie viele kleine Kerben.'],
  loesung: () => ['Bei hoher Wechselbelastung können von Riefen im Freistich Dauerbrüche ausgehen. Darum wird die Rautiefe begrenzt (NA S. 470). «max»: kein gemessener Wert darf darüber liegen.'],
});

const zl9 = task({
  id: 'zl9', karte: 'welle', stufe: 2, familie: 'rechnen', src: 'NA Tab. 107/1',
  title: 'Passfedernut: Tiefe und Breite',
  gen: () => ({}),
  draw: () => B.nutSchnitt({ frage: true }),
  text: () => `geg.: Kupplungssitz ⌀25, Wellennuttiefe t₁ = ${D.NUT.t1} mm, Nutbreite 8 P9. Aus NA Tab. 107/1 (über 6 bis 10 mm): P9 = −15 / −51 µm.<br>ges.: a) Restmass «?», b) grösste und c) kleinste Nutbreite.`,
  asks: () => { const g = D.grenzmasse(D.NUT.b, 'P9'); return [zahl('a) Restmass', D.restmass(25, D.NUT.t1), 'mm', 0), mm('b) grösste Breite', g.go), mm('c) kleinste Breite', g.gu)]; },
  fehler: () => [
    { ask: 0, v: D.NUT.t1, msg: 'Gesucht ist das Mass von der Nut bis zur Gegenseite: 25 − 4.' },
    { ask: 1, v: 8.015, msg: 'Die Abmasse von P9 sind negativ: 8 − 0,015.' },
    { ask: 2, v: 8.051, msg: 'Die Abmasse von P9 sind negativ: 8 − 0,051.' },
  ],
  tipps: () => ['Das Restmass misst man vom Nutgrund bis zur gegenüberliegenden Mantellinie.', 'Die Nut ist eine Innenform: Grossbuchstabe P, Tabelle der Bohrungen.', 'Beide Abmasse sind negativ: Die Nut ist immer etwas schmaler als 8 mm.'],
  loesung: () => ['a) 25 − 4 = 21 mm. Das Restmass lässt sich mit dem Messschieber gut prüfen.', 'b) 8 mm − 0,015 mm = 7,985 mm', 'c) 8 mm − 0,051 mm = 7,949 mm. Die Passfeder (h9) sitzt darum fest in der Wellennut.'],
});

const FEHLER_REIHE: B.WelleFehler[] = ['schraffur', 'kette', 'mitte', 'klasse'];
const zl10 = task({
  id: 'zl10', karte: 'welle', stufe: 3, familie: 'fehler',
  title: 'Fehler in der Wellenzeichnung finden',
  gen: () => ({ f: pick(FEHLER_REIHE), o: reihen() }),
  draw: (p) => B.welleAnsicht({ fehler: p.f }),
  text: () => 'In dieser Zeichnung steckt genau ein Fehler. Welcher?',
  asks: (p) => {
    const W: Record<B.WelleFehler, string> = {
      schraffur: 'Volle Teile wie Wellen werden längs nicht geschnitten, also auch nicht schraffiert.',
      kette: 'Alle Abschnitte und die Gesamtlänge sind bemasst: ein Mass zu viel (überbestimmt).',
      mitte: 'Jeder Drehkörper braucht eine Mittellinie (Strich-Punkt).',
      klasse: 'Ein Grossbuchstabe (K6) steht für eine Bohrung. Die Welle braucht k6.',
    };
    const ok = WELLE_FEHLER_TEXT(p.f);
    return [wahl('Fehler', p.o[0], ok, FEHLER_REIHE.filter((x) => x !== p.f).map((x) => [WELLE_FEHLER_TEXT(x), `Das stimmt hier. ${W[p.f]}`] as [string, string]))];
  },
  tipps: () => ['Prüfe nacheinander: Linien, Schraffur, Masse, Toleranzangaben.', 'Zähle die Längenmasse: Wie viele Abschnitte, wie viele Masse?', 'Kleinbuchstaben gehören an Wellen.'],
  loesung: (p) => [WELLE_FEHLER_TEXT(p.f)],
});
const WELLE_FEHLER_TEXT = (f: B.WelleFehler) => B.WELLE_FEHLER[f];

/** Zeichnungsangabe der Zentrierbohrung am fertigen Teil (NA S. 224, Tab. 224/2). */
const ZB_REST = {
  muss: ['Die Zentrierbohrung muss bleiben.', 'Das gilt beim offenen Winkel, dessen Spitze die Stirnfläche berührt.'],
  darf: ['Die Zentrierbohrung darf bleiben.', 'Das gilt, wenn nur eine Hinweislinie ohne Winkel zur Stirnfläche führt.'],
  darfNicht: ['Die Zentrierbohrung darf nicht bleiben.', 'Das gilt beim Winkel mit einem Querstrich davor.'],
} as const;

const zl11 = task({
  id: 'zl11', karte: 'welle', stufe: 2, familie: 'begruenden', src: 'NA S. 224',
  title: 'Zentrierbohrung lesen',
  gen: () => ({ o: reihen(), z: pick(['muss', 'darf', 'darfNicht'] as const) }),
  draw: (p) => B.wellenende(p.z),
  text: () => 'Am Wellenende steht die Angabe für eine Zentrierbohrung. Lies die Bezeichnung und das Zeichen davor.',
  asks: (p) => [
    wahl('a) Was bedeutet 2,5?', p.o[0], 'Führungsdurchmesser d₁', [['Senklochdurchmesser d₂', 'Der äussere Senklochdurchmesser steht hinter dem Schrägstrich.'], ['Bohrtiefe t₁', 'Die Tiefe steht nicht in der Bezeichnung.'], ['Wellendurchmesser', 'Die Welle ist viel grösser.']]),
    wahl('b) Was bedeutet A?', p.o[1], 'Form ohne Schutzsenkung', [['Form mit Schutzsenkung', 'Mit Schutzsenkung ist Form B.'], ['Form mit Radiusform', 'Mit Radius ist Form R.'], ['Form mit Gewindebohrung', 'Mit Gewinde ist Form D (DIN 332-2).']]),
    wahl('c) Wozu dient sie?', p.o[2], 'Aufnahme für die Spitze beim Drehen', [
      ['Aufnahme für das Lager beim Drehen', 'Das Lager sitzt aussen auf dem Lagersitz.'],
      ['Aufnahme für die Schraube beim Montieren', 'Für eine Schraube bräuchte es ein Gewinde (Form D).'],
      ['Aufnahme für die Passfeder beim Montieren', 'Die Passfeder liegt in der Nut.'],
    ]),
    wahl('d) Was gilt für das fertige Teil?', p.o[3], ZB_REST[p.z][0], (Object.keys(ZB_REST) as (keyof typeof ZB_REST)[]).filter((k) => k !== p.z).map((k) => [ZB_REST[k][0], ZB_REST[k][1]] as [string, string])),
  ],
  tipps: () => ['Bezeichnung nach NA S. 224: Form, d₁/d₂.', 'Form A = ohne Schutzsenkung, B = mit, R = Radiusform.', 'Winkel = muss bleiben, nur Hinweislinie = darf bleiben, Winkel mit Querstrich = darf nicht bleiben.'],
  loesung: (p) => ['a) d₁ = 2,5 mm (Führungsdurchmesser), d₂ = 5,3 mm (äusserer Senklochdurchmesser).', 'b) A = ohne Schutzsenkung.', 'c) Die Welle wird zwischen Spitzen gedreht und auch geschliffen. So laufen alle Durchmesser genau rund.', `d) ${ZB_REST[p.z][0]} ${ZB_REST[p.z][1]}`],
});

// ================================================================= Karte «angaben»: Schriftfeld und allgemeine Angaben

const FELD_NAME: Partial<Record<B.Feld, string>> = {
  werkstoff: 'Werkstoff', massstab: 'Massstab', nummer: 'Zeichnungsnummer', benennung: 'Benennung', projektion: 'Projektionsmethode', aenderung: 'Änderungen',
};

const za1 = task({
  id: 'za1', karte: 'angaben', stufe: 1, familie: 'bild', src: 'NA S. 485 (Schriftfeld)',
  title: 'Felder im Schriftfeld',
  gen: () => ({ f: pick(['werkstoff', 'massstab', 'nummer', 'benennung', 'projektion', 'aenderung'] as B.Feld[]), o: reihen() }),
  draw: (p) => B.schriftfeld({ hervor: p.f, leer: p.f === 'projektion' ? null : p.f }),
  text: () => 'Im Schriftfeld ist ein Feld orange markiert. Was steht dort?',
  asks: (p) => {
    const alle = Object.keys(FELD_NAME) as B.Feld[];
    const warum: Record<string, string> = {
      werkstoff: 'Hier steht C45E: ein Stahl, also der Werkstoff.', massstab: 'Hier steht ein Verhältnis wie 1:1: der Massstab.', nummer: 'Die Zahlenreihe ganz rechts unten identifiziert die Zeichnung.',
      benennung: 'Das gross geschriebene Wort nennt das Teil.', projektion: 'Kegelstumpf und zwei Kreise: das Sinnbild der Projektionsmethode 1.', aenderung: 'Buchstaben mit kurzem Inhalt: das Änderungsfeld.',
    };
    return [wahl('markiertes Feld', p.o[0], FELD_NAME[p.f as B.Feld]!, ziehe(alle.filter((x) => x !== p.f), 3).map((x) => [FELD_NAME[x]!, warum[p.f]] as [string, string]))];
  },
  tipps: () => ['Schau, was in den Nachbarfeldern steht.', 'Die Benennung und die Nummer sind am grössten geschrieben.'],
  loesung: (p) => [`${FELD_NAME[p.f as B.Feld]}. Inhalt im Beispiel: ${({ werkstoff: 'C45E', massstab: '1:1', nummer: '4 2026 0712-B', benennung: 'Antriebswelle', projektion: 'Sinnbild Projektionsmethode 1', aenderung: 'A und B' } as Record<string, string>)[p.f]}.`],
});

const za2 = task({
  id: 'za2', karte: 'angaben', stufe: 1, familie: 'bild',
  title: 'Allgemeintoleranzen ISO 2768-mK',
  gen: () => ({ o: reihen() }),
  draw: () => B.schriftfeld({ hervor: 'allgemein' }),
  text: () => 'Über dem Schriftfeld steht «Allgemeintoleranzen ISO 2768-mK».',
  asks: (p) => [
    wahl('a) m', p.o[0], 'Toleranzklasse mittel für Längen und Winkel', [
      ['Toleranzklasse mittel für Form und Lage', 'Für Form und Lage steht der Grossbuchstabe (H, K, L).'],
      ['Toleranzklasse fein für Längen und Winkel', 'Fein heisst f.'],
      ['Toleranzklasse grob für Längen und Winkel', 'Grob heisst c.'],
    ]),
    wahl('b) K', p.o[1], 'Toleranzklasse für Form und Lage ohne Angabe', [
      ['Toleranzklasse für Längen und Winkel ohne Angabe', 'Längen und Winkel regelt der kleine Buchstabe m.'],
      ['Toleranzklasse für Kanten und Fasen ohne Angabe', 'Kanten regelt das Kantensymbol (ISO 13715).'],
      ['Toleranzklasse für Oberflächen ohne Angabe', 'Oberflächen regelt das Oberflächensymbol.'],
    ]),
    wahl('c) Für welches Mass gilt sie?', p.o[2], 'für Masse ohne eigene Toleranz, z. B. 60', [
      ['für Masse mit eigener Toleranz, z. B. ⌀30 k6', 'Eigene Angaben gehen immer vor.'],
      ['für alle Masse, auch z. B. ⌀30 k6', 'Masse mit Toleranzklasse haben ihre eigene Toleranz.'],
      ['nur für Durchmesser, z. B. ⌀40', 'Sie gilt für alle Längen- und Winkelmasse ohne Angabe.'],
    ]),
  ],
  tipps: () => ['Kleiner Buchstabe f, m, c, v: Längen und Winkel.', 'Grosser Buchstabe H, K, L: Form und Lage.'],
  loesung: () => ['a) m = mittel (Längen- und Winkelmasse, ISO 2768-1).', 'b) K = Toleranzklasse für Form und Lage ohne Einzelangabe (ISO 2768-2).', 'c) Nur für Masse ohne eigene Toleranzangabe.'],
});

const za3 = task({
  id: 'za3', karte: 'angaben', stufe: 2, familie: 'bild', src: 'NA S. 229–231',
  title: 'Allgemeine Oberfläche und Kanten',
  gen: () => ({ o: reihen() }),
  draw: () => B.schriftfeld({ hervor: 'kanten' }),
  text: () => 'Lies die allgemeinen Angaben über dem Schriftfeld.',
  asks: (p) => [
    wahl('a) Ra 3,2 mit (✓) dahinter', p.o[0], 'gilt für alle Flächen ohne eigenes Symbol', [
      ['gilt für alle Flächen, auch mit eigenem Symbol', 'Flächen mit eigenem Symbol (z. B. Ra 0,8) haben ihren eigenen Wert.'],
      ['gilt nur für die Flächen in der Klammer', 'Die Klammer sagt nur: Es gibt noch andere Angaben in der Zeichnung.'],
      ['gilt nur für die gedrehten Flächen der Welle', 'Die Sammelangabe gilt für alle übrigen Flächen.'],
    ]),
    wahl('b) Aussenkanten −0,1 / −0,3', p.o[1], 'Abtragung 0,1 bis 0,3 gefordert, kein Grat', [
      ['Grat 0,1 bis 0,3 zugelassen, keine Abtragung', 'Plus heisst Grat. Hier steht Minus.'],
      ['Abtragung bis 0,1 zugelassen, Grat bis 0,3', 'Beide Werte sind Grenzen derselben Abtragung.'],
      ['Fase 0,1 bis 0,3 × 45° an allen Kanten', 'Eine bestimmte Fase wird gezeichnet und bemasst, nicht mit dem Kantensymbol.'],
    ]),
    wahl('c) Innenkanten +0,3', p.o[2], 'Übergang bis 0,3 zugelassen, keine Abtragung', [
      ['Abtragung bis 0,3 gefordert, kein Übergang', 'Minus wäre Abtragung. Hier steht Plus.'],
      ['Grat bis 0,3 zugelassen, keine Abtragung', 'Grat gibt es an Aussenkanten. Innen heisst es Übergang.'],
      ['Rundung genau 0,3 gefordert, keine Abtragung', 'Das Kantenmass ist ein Grösstmass, keine genaue Rundung.'],
    ]),
  ],
  tipps: () => ['Plus: Grat (aussen) oder Übergang (innen) zugelassen. Minus: Abtragung gefordert.', 'Zwei Werte übereinander = obere und untere Grenze.'],
  loesung: () => ['a) Sammelangabe: Ra 3,2 gilt überall, wo kein eigenes Symbol steht. (✓) = Es gibt weitere Angaben.', 'b) Minus: Abtragung gefordert, Grat nicht zugelassen. Grösse zwischen 0,1 und 0,3 mm (NA Tab. 229/1).', 'c) Plus bei Innenkanten: Übergang bis 0,3 mm zugelassen, Abtragung nicht zugelassen.'],
});

const za4 = task({
  id: 'za4', karte: 'angaben', stufe: 2, familie: 'begruenden', src: 'NA S. 468, 470',
  title: 'Tolerierung ISO 8015 und Grössenmasse ISO 14405',
  gen: () => ({ o: reihen() }),
  draw: () => B.schriftfeld({ hervor: 'iso14405' }),
  text: () => 'Über dem Schriftfeld stehen «Tolerierung ISO 8015» und «Grössenmasse ISO 14405».',
  asks: (p) => [
    wahl('a) Was sagt der Eintrag «Tolerierung ISO 8015»?', p.o[0], 'Die Zeichnung gilt nach dem ISO-GPS-System.', [
      ['Die Zeichnung gilt nach dem alten Hüllprinzip.', 'Seit ISO 8015 gilt der Grundsatz der Unabhängigkeit, nicht das Hüllprinzip.'],
      ['Die Zeichnung gilt nur für Teile aus Stahl.', 'Der Werkstoff steht im Schriftfeld.'],
      ['Die Zeichnung gilt nur mit Allgemeintoleranz.', 'Allgemeintoleranzen sind ein eigener Eintrag (ISO 2768).'],
    ]),
    wahl('b) Wie wird ⌀30 k6 nach ISO 14405 geprüft?', p.o[1], 'als Zweipunktmass (LP)', [['als Hüllbedingung (E)', 'Die Hüllbedingung gilt nur mit dem Zeichen Ⓔ hinter dem Mass.'], ['als Pferchmass (GX)', 'GX müsste man hinter dem Mass angeben.'], ['als Umfangsmass (CC)', 'CC müsste man hinter dem Mass angeben.']]),
  ],
  tipps: () => ['Der Eintrag unterscheidet neue Zeichnungen von alten.', 'Ohne Zusatz gilt für lineare Grössenmasse das Zweipunktmass.'],
  loesung: () => ['a) Es gelten die Regeln von ISO 8015 und damit alle ISO-GPS-Normen. Der Eintrag zeigt: neue Zeichnung (NA S. 468).', 'b) Für lineare Grössenmasse gilt standardmässig das Zweipunktmass LP (ISO 14405-1, NA S. 470).'],
});

const za5 = task({
  id: 'za5', karte: 'angaben', stufe: 3, familie: 'rechnen',
  title: 'Massstab im Schriftfeld',
  gen: () => {
    const [ms, f] = pick([['1:2', 0.5], ['2:1', 2], ['1:5', 0.2], ['5:1', 5]] as const);
    const wahr = pick([12, 16, 24, 30, 40]);
    return { ms, f, wahr, pap: +(wahr * f).toFixed(2) };
  },
  draw: (p) => B.schriftfeld({ hervor: 'massstab', massstab: p.ms }),
  text: (p) => `Im Schriftfeld steht Massstab ${p.ms}. Auf dem Papier misst du eine unbemasste Kante: ${fmt(p.pap, 1)} mm.<br>ges.: a) wirkliche Länge, b) die Masszahl, die an diese Kante gehört.`,
  asks: (p) => [zahl('a) wirkliche Länge', p.wahr, 'mm', 0), zahl('b) Masszahl', p.wahr, 'mm', 0)],
  fehler: (p) => [{ ask: 0, v: +(p.pap * p.f).toFixed(2), msg: `Falsch herum: Bei ${p.ms} ist die Zeichnung ${p.f > 1 ? 'grösser' : 'kleiner'}. Teile durch ${fmt(p.f, 1)}.` }, { ask: 1, v: p.pap, msg: 'Die Masszahl ist immer das wirkliche Mass, nicht die Länge auf dem Papier.' }],
  tipps: () => ['Massstab = Zeichnung : Wirklichkeit.', 'Wirkliche Länge = Länge auf dem Papier : Massstabsfaktor.', 'Die Masszahl ist immer das wirkliche Mass.'],
  loesung: (p) => [`a) ${p.ms} → Faktor ${fmt(p.f, 1)}. ${fmt(p.pap, 1)} mm : ${fmt(p.f, 1)} = ${p.wahr} mm.`, `b) Masszahl ${p.wahr}, auch auf einer Zeichnung im Massstab ${p.ms}.`],
});

const za6 = task({
  id: 'za6', karte: 'angaben', stufe: 2, familie: 'begruenden',
  title: 'Änderungsfeld und Projektionsmethode',
  gen: () => ({ o: reihen() }),
  draw: () => B.schriftfeld({ hervor: 'aenderung' }),
  text: () => 'Im Änderungsfeld stehen die Einträge A und B. Rechts daneben steht ein Sinnbild.',
  asks: (p) => [
    wahl('a) Welcher Stand gilt?', p.o[0], 'Stand B, die letzte Änderung', [['Stand A, die erste Änderung', 'Jede Änderung bekommt den nächsten Buchstaben. B ist neuer als A.'], ['Stand 0, die erste Ausgabe', 'Nach einer Änderung gilt immer der neueste Stand.'], ['Stand A und B zusammen', 'Es gilt ein Stand: der neueste.']]),
    wahl('b) Sinnbild mit Kegelstumpf und zwei Kreisen', p.o[1], 'Projektionsmethode 1', [['Projektionsmethode 3', 'Bei Methode 3 stehen die Kreise links, der Kegelstumpf rechts.'], ['Projektionsmethode 2', 'Im Normen-Auszug gibt es Methode 1 und 3.'], ['Pfeilmethode', 'Die Pfeilmethode hat kein Sinnbild.']]),
  ],
  tipps: () => ['Änderungsindex: A, B, C …', 'Methode 1: Kegelstumpf links, Kreise rechts.'],
  loesung: () => ['a) B ist die neueste Änderung. Die Werkstatt arbeitet immer nach dem neuesten Stand.', 'b) Methode 1 (in Europa üblich): Kegelstumpf links, Seitenansicht (Kreise) rechts.'],
});

export const WELLE_TASKS: Task[] = [zl1, zl2, zl3, zl4, zl5, zl6, zl7, zl8, zl9, zl10, zl11];
export const ANGABEN_TASKS: Task[] = [za1, za2, za3, za4, za5, za6];

// ================================================================= Karte «vorrichtung»: Gruppenzeichnung Bohrvorrichtung

const V_VERWANDT: Record<B.VPos, string> = {
  grundplatte: 'Das grosse, schraffierte Teil unten mit der Anschlagleiste links ist die Grundplatte.',
  bohrplatte: 'Der Winkel, der über das Werkstück greift und die Buchse trägt, ist die Bohrplatte.',
  buchse: 'Die eng schraffierte Hülse im Arm führt den Bohrer: die Bohrbuchse.',
  schraube: 'Das Teil mit Kopf und Gewinde von unten ist die Zylinderschraube.',
  stift: 'Der glatte, kurze Bolzen ohne Kopf und Gewinde ist der Zylinderstift.',
  spann: 'Die Schraube mit geriffeltem Kopf oben drückt auf das Werkstück: die Rändelschraube.',
};
const MEHRZAHL: Record<B.VPos, string> = { grundplatte: 'Grundplatten', bohrplatte: 'Bohrplatten', buchse: 'Bohrbuchsen', schraube: 'Zylinderschrauben', stift: 'Zylinderstifte', spann: 'Rändelschrauben' };
const stueckRows = () => [...B.VPOS].reverse().map((p) => [String(B.VPOS.indexOf(p) + 1), ...B.V_ZEILEN[p]]);

const zv1 = task({
  id: 'zv1', karte: 'vorrichtung', stufe: 1, familie: 'bild', src: 'nach NA S. 486 (Bohrvorrichtung)',
  title: 'Teile der Bohrvorrichtung benennen',
  gen: () => ({ n: ziehe(B.VPOS, 4), o: reihen() }),
  draw: (p) => B.bohrvorrichtung({ nummern: p.n }),
  text: () => 'Gruppenzeichnung einer Bohrvorrichtung im Schnitt A-A. Benenne die Teile 1 bis 4.',
  asks: (p) => (p.n as B.VPos[]).map((v, i) => wahl(`Teil ${i + 1}`, p.o[i], B.VPOS_NAME[v], ziehe(B.VPOS.filter((x) => x !== v), 3).map((x) => [B.VPOS_NAME[x], V_VERWANDT[v]] as [string, string]))),
  tipps: () => ['Schraffiert = geschnitten. Schrauben, Stifte und volle Bolzen bleiben ungeschnitten.', 'Die Bohrbuchse sitzt genau über der Stelle, an der gebohrt wird.', 'Gewinde erkennst du an den feinen Querstrichen.'],
  loesung: (p) => (p.n as B.VPos[]).map((v, i) => `${i + 1}: ${B.VPOS_NAME[v]}. ${V_VERWANDT[v]}`),
  loesungsbild: () => B.bohrvorrichtung({ nummern: B.VPOS }),
});

const zv2 = task({
  id: 'zv2', karte: 'vorrichtung', stufe: 1, familie: 'begruenden', src: 'NA S. 471',
  title: 'Gruppenzeichnung mit Stückliste auf dem Blatt',
  gen: () => ({ o: reihen() }),
  draw: () => B.bohrvorrichtung({ nummern: B.VPOS }),
  text: () => 'Im Vorrichtungsbau stehen Gruppenzeichnung, Stückliste und Einzelteile oft auf demselben Blatt.',
  asks: (p) => [
    wahl('a) Warum ist das in der Werkstatt praktisch?', p.o[0], 'Eine Person baut die ganze Vorrichtung zusammen.', [
      ['Eine Maschine baut die ganze Vorrichtung zusammen.', 'Für automatische Fertigung (CAD-CAM) ist die Methode gerade nicht geeignet.'],
      ['Eine Person zeichnet die ganze Vorrichtung schneller.', 'Es geht um den Zusammenbau in der Werkstatt, nicht ums Zeichnen.'],
      ['Eine Firma kauft die ganze Vorrichtung als Normteil.', 'Eine Vorrichtung ist ein Einzelstück, kein Normteil.'],
    ]),
    wahl('b) Warum ist das Werkstück mit Strich-Zweipunkt-Linie gezeichnet?', p.o[1], 'Es gehört nicht zur Vorrichtung.', [
      ['Es ist hinter der Schnittebene.', 'Verdeckte Kanten zeichnet man mit Strichlinien.'],
      ['Es ist eine Symmetrieachse.', 'Achsen zeichnet man mit Strich-Punktlinie.'],
      ['Es wird erst später gebohrt.', 'Die Linie sagt «Nachbarteil», nicht «später».'],
    ]),
  ],
  tipps: () => ['NA S. 471: Werkstattpraxis im Vorrichtungsbau.', 'Strich-Zweipunkt-Linie: Nachbarteile, Grenzstellungen, Werkstück in der Vorrichtung.'],
  loesung: () => ['a) Der Zusammenbau erfolgt oft durch eine Person. Sie hat alles auf einem Blatt. Für CAD-CAM ist das weniger geeignet.', 'b) Strich-Zweipunkt-Linie schmal = Nachbarteil. Das Werkstück ist nur eingelegt, es gehört nicht zur Vorrichtung.'],
});

const zv3 = task({
  id: 'zv3', karte: 'vorrichtung', stufe: 2, familie: 'begruenden',
  title: 'Schnittregeln in der Gruppenzeichnung',
  gen: () => ({ o: reihen() }),
  draw: () => B.bohrvorrichtung({ nummern: B.VPOS }),
  text: () => 'Teil 3 (Bohrbuchse) ist geschnitten, die Teile 4, 5 und 6 nicht.',
  asks: (p) => [
    wahl('a) Warum ist die Bohrbuchse geschnitten?', p.o[0], 'Sie ist hohl, der Schnitt zeigt die Bohrung.', [
      ['Sie ist gehärtet, der Schnitt zeigt die Härte.', 'Die Härte steht in der Stückliste, nicht in der Schraffur.'],
      ['Sie ist ein Normteil, der Schnitt zeigt die Norm.', 'Normteile wie Schrauben bleiben gerade ungeschnitten.'],
      ['Sie ist eingepresst, der Schnitt zeigt die Passung.', 'Die Passung steht als Toleranzklasse in der Einzelteilzeichnung.'],
    ]),
    wahl('b) Warum hat sie eine engere Schraffur als die Bohrplatte?', p.o[1], 'Angrenzende Teile müssen sich unterscheiden.', [
      ['Angrenzende Teile müssen gleich aussehen.', 'Gleiche Schraffur würde die Teile verschmelzen lassen.'],
      ['Enge Schraffur steht für gehärtete Teile.', 'Die Härte steht in der Stückliste. Der Abstand trennt nur die Teile.'],
      ['Enge Schraffur steht für dünne Wandstärken.', 'Der Abstand hängt nicht von den Massen ab.'],
    ]),
  ],
  tipps: () => ['Volle Teile (Schrauben, Stifte, Bolzen) schneidet man längs nicht.', 'Nachbarteile: andere Richtung oder anderer Abstand der Schraffur.'],
  loesung: () => ['a) Die Buchse ist ein Hohlkörper. Erst der Schnitt zeigt die Führungsbohrung für den Bohrer.', 'b) Aneinanderstossende Teile bekommen verschiedene Schraffuren (Richtung oder Abstand). Jedes Teil hat überall dieselbe Schraffur.'],
});

const zv4 = task({
  id: 'zv4', karte: 'vorrichtung', stufe: 2, familie: 'begruenden',
  title: 'Schraube oder Stift?',
  gen: () => ({ o: reihen() }),
  draw: () => B.bohrvorrichtung({ nummern: ['schraube', 'stift'] }),
  text: () => 'Die Bohrplatte ist mit Zylinderschrauben (1) und Zylinderstiften (2) auf der Grundplatte befestigt.',
  asks: (p) => [
    wahl('a) Aufgabe der Zylinderschraube', p.o[0], 'Sie presst die Teile zusammen.', [['Sie legt die Lage genau fest.', 'Eine Schraube hat Spiel im Durchgangsloch. Genau legt sie nichts fest.'], ['Sie führt den Bohrer genau.', 'Das macht die Bohrbuchse.'], ['Sie spannt das Werkstück fest.', 'Das macht die Rändelschraube.']]),
    wahl('b) Aufgabe des Zylinderstifts', p.o[1], 'Er legt die Lage genau fest.', [['Er presst die Teile zusammen.', 'Ein Stift hat keinen Kopf und kein Gewinde. Er hält nicht zusammen.'], ['Er führt den Bohrer genau.', 'Das macht die Bohrbuchse.'], ['Er spannt das Werkstück fest.', 'Das macht die Rändelschraube.']]),
  ],
  tipps: () => ['Was passiert, wenn man die Bohrplatte abnimmt und wieder montiert?', 'Stifte sitzen mit Passung (m6) in geriebenen Bohrungen.'],
  loesung: () => ['a) Schrauben halten die Teile zusammen (Kraftschluss).', 'b) Stifte sitzen ohne Spiel. Nach dem Wiederzusammenbau sitzt die Bohrbuchse genau am alten Ort.'],
});

const zv5 = task({
  id: 'zv5', karte: 'vorrichtung', stufe: 2, familie: 'rechnen', src: 'NA Tab. 107/1',
  title: 'Führungsbohrung der Bohrbuchse',
  gen: () => pick(D.BUCHSEN),
  draw: () => B.bohrvorrichtung({ nummern: ['buchse'] }),
  text: (p) => { const [u, o] = D.abmass(p.d, 'F7'); return `geg.: Bohrbuchse (1), Bohrung ⌀${p.d} F7. Aus NA Tab. 107/1 (${D.BAND_TEXT[D.band(p.d)]} mm): ES = ${su(o)} µm, EI = ${su(u)} µm.<br>ges.: Höchstmass G<sub>oB</sub>, Mindestmass G<sub>uB</sub>, Toleranz T<sub>B</sub>.`; },
  asks: (p) => { const g = D.grenzmasse(p.d, 'F7'); return [mm('a) G_oB', g.go), mm('b) G_uB', g.gu), um('c) T_B', g.T)]; },
  fehler: (p) => { const [u, o] = D.abmass(p.d, 'F7'); return [
    { ask: 1, v: p.d, msg: `Bei F liegt das ganze Feld über der Nulllinie: EI = ${su(u)} µm, nicht 0.` },
    { ask: 2, v: o, msg: 'Toleranz = ES − EI. Das untere Abmass ist nicht 0.' },
  ]; },
  tipps: () => ['Grossbuchstabe: Bohrung. Beide Abmasse von F sind positiv.', 'G_oB = N + ES, G_uB = N + EI.', 'Die Bohrung ist immer etwas grösser als der Bohrer: Er soll gleiten, aber nicht wackeln.'],
  loesung: (p) => { const [u, o] = D.abmass(p.d, 'F7'), g = D.grenzmasse(p.d, 'F7'); return [
    `a) G<sub>oB</sub> = ${p.d} + ${fmt(o / 1000, 3)} = ${m3(g.go)} mm`, `b) G<sub>uB</sub> = ${p.d} + ${fmt(u / 1000, 3)} = ${m3(g.gu)} mm`, `c) T<sub>B</sub> = ${o} − ${u} = ${g.T} µm`,
  ]; },
});

const zv6 = task({
  id: 'zv6', karte: 'vorrichtung', stufe: 3, familie: 'rechnen', src: 'NA Tab. 106/1, 107/1',
  title: 'Bohrbuchse in der Bohrplatte: Passung',
  gen: () => ({ ...pick(D.BUCHSEN), o: reihen() }),
  draw: () => B.bohrvorrichtung({ nummern: ['buchse', 'bohrplatte'] }),
  text: (p) => { const b = D.abmass(p.D, 'H7'), w = D.abmass(p.D, 'n6'); return `geg.: Bohrbuchse (1) aussen ⌀${p.D} n6 (es = ${su(w[1])} µm, ei = ${su(w[0])} µm) in der Bohrplatte (2) ⌀${p.D} H7 (ES = ${su(b[1])} µm, EI = 0).<br>ges.: a) Höchstspiel P<sub>SH</sub>, b) Höchstübermass P<sub>ÜH</sub> (mit Vorzeichen), c) Passungsart.`; },
  asks: (p) => { const r = D.passung(p.D, 'H7', 'n6'); return [
    { ...um('a) P_SH', r.psh) },
    { ...um('b) P_ÜH', r.psm) },
    wahl('c) Passungsart', p.o[0], r.art, (['Spielpassung', 'Übermasspassung', 'Presspassung'] as const).filter((x) => x !== r.art).map((x) => [x, 'Es gibt Spiel und Übermass: Höchstspiel positiv, Höchstübermass negativ.'] as [string, string])),
  ]; },
  fehler: (p) => { const b = D.abmass(p.D, 'H7'), w = D.abmass(p.D, 'n6'); return [
    { ask: 0, v: b[1] - w[1], msg: 'Höchstspiel = grösste Bohrung − kleinste Welle = ES − ei.' },
    { ask: 1, v: -(b[0] - w[1]), msg: 'Nach Buch hat das Übermass ein Minuszeichen: P_ÜH = EI − es.' },
  ]; },
  tipps: () => ['Höchstspiel: grösste Bohrung, kleinste Welle.', 'Höchstübermass: kleinste Bohrung, grösste Welle (EI − es, negativ).', 'Positives Höchstspiel und negatives Höchstübermass: beides ist möglich.'],
  loesung: (p) => { const b = D.abmass(p.D, 'H7'), w = D.abmass(p.D, 'n6'), r = D.passung(p.D, 'H7', 'n6'); return [
    `a) P<sub>SH</sub> = ES − ei = ${b[1]} − ${w[0]} = ${r.psh} µm`,
    `b) P<sub>ÜH</sub> = EI − es = 0 − ${w[1]} = ${r.psm} µm`,
    `c) ${r.art}: Die Buchse wird eingepresst, kann aber auch einmal mit wenig Spiel sitzen.`,
  ]; },
});

const zv7 = task({
  id: 'zv7', karte: 'vorrichtung', stufe: 2, familie: 'bild',
  title: 'Stückliste der Bohrvorrichtung lesen',
  gen: () => ({ z: pick([3, 4, 5]), o: reihen() }),
  draw: (p) => B.stueck(stueckRows(), 5 - p.z),
  text: (p) => `Lies in der Stückliste der Bohrvorrichtung die Position ${p.z + 1}.`,
  asks: (p) => {
    const pos = B.VPOS[p.z];
    return [
      zahl(`a) Wie viele ${MEHRZAHL[pos]} braucht es?`, Number(B.V_ZEILEN[pos][0]), 'Stück', 0),
      wahl('b) Was bedeutet «Katalogteil» bei der Bohrbuchse?', p.o[0], 'Man kauft sie fertig ein und zeichnet sie nicht.', [
        ['Man kauft sie roh ein und bearbeitet sie selbst.', 'Katalogteile werden fertig eingebaut, ohne eigene Fertigungszeichnung.'],
        ['Man fertigt sie selbst nach einer Norm-Zeichnung.', 'Dann bräuchte es eine Einzelteilzeichnung.'],
        ['Man zeichnet sie und lässt sie auswärts fertigen.', 'Bei Katalogteilen verzichtet man auf die Herstellbemassung.'],
      ]),
    ];
  },
  tipps: () => ['Die Spalte «Stk.» gibt die Menge je Baugruppe.', 'Bei Norm-, Einkaufs- und Katalogteilen verzichtet man auf die Herstellbemassung (NA S. 474).'],
  loesung: (p) => { const pos = B.VPOS[p.z]; return [`a) ${B.V_ZEILEN[pos][0]} Stück (Position ${p.z + 1}).`, 'b) Katalogteile kauft man fertig ein. Es gibt keine eigene Fertigungszeichnung.']; },
});

export const VORRICHTUNG_TASKS: Task[] = [zv1, zv2, zv3, zv4, zv5, zv6, zv7];

// ================================================================= Karte «schwenkhebel»: Explosionsdarstellung, Roh- und Fertigteil

const H_WARUM: Record<H.HPos, string> = {
  griff: 'Die Kugel oben auf dem Hebel ist der Ballengriff.',
  hebel: 'Der lange, senkrechte Arm mit Nabe ist der Hebel.',
  welle: 'Der abgesetzte Bolzen mit Nut rechts ist die Schwenkwelle.',
  gehaeuse: 'Der grosse Block mit verdeckter Bohrung und Fuss ist das Gehäuse.',
  buchse: 'Die kurze Hülse mit Bund ist die Gleitlagerbuchse.',
  feder: 'Die Zickzacklinie ist die Druckfeder.',
  scheibe: 'Die dünne, helle Scheibe vor dem Ring ist die Scheibe.',
  ring: 'Der schwarze Ring mit Auge ganz aussen ist der Sicherungsring.',
};

const zh1 = task({
  id: 'zh1', karte: 'schwenkhebel', stufe: 1, familie: 'bild', src: 'nach NA S. 502 (Schwenkhebel komplett)',
  title: 'Teile in der Explosionsdarstellung',
  gen: () => ({ n: ziehe(H.HPOS, 4), o: reihen() }),
  draw: (p) => H.schwenkhebel({ nummern: p.n }),
  text: () => 'Der Schwenkhebel ist in Explosionsdarstellung gezeichnet. Benenne die Teile 1 bis 4.',
  asks: (p) => (p.n as H.HPos[]).map((v, i) => wahl(`Teil ${i + 1}`, p.o[i], H.HPOS_NAME[v], ziehe(H.HPOS.filter((x) => x !== v), 3).map((x) => [H.HPOS_NAME[x], H_WARUM[v]] as [string, string]))),
  tipps: () => ['Alle Teile liegen auf derselben Montageachse (Strich-Punkt).', 'Von links nach rechts: so werden sie nacheinander zusammengesteckt.'],
  loesung: (p) => (p.n as H.HPos[]).map((v, i) => `${i + 1}: ${H.HPOS_NAME[v]}. ${H_WARUM[v]}`),
  loesungsbild: () => H.schwenkhebel({ nummern: H.HPOS }),
});

const zh2 = task({
  id: 'zh2', karte: 'schwenkhebel', stufe: 1, familie: 'begruenden', src: 'NA S. 474',
  title: 'Wozu eine Explosionsdarstellung?',
  gen: () => ({ o: reihen() }),
  draw: () => H.schwenkhebel(),
  text: () => 'Die Zeichnung zeigt alle Teile auseinandergezogen auf einer Achse.',
  asks: (p) => [
    wahl('a) Wie heisst diese Darstellung?', p.o[0], 'Explosionsdarstellung', [['Rohteilzeichnung', 'Eine Rohteilzeichnung zeigt ein Teil vor der Bearbeitung.'], ['Einzelteilzeichnung', 'Eine Einzelteilzeichnung zeigt nur ein Teil.'], ['Gruppenzeichnung im Schnitt', 'Eine Gruppenzeichnung zeigt die Teile zusammengebaut, nicht auseinandergezogen.']]),
    wahl('b) Wofür braucht man sie vor allem?', p.o[1], 'Montageanleitung und Ersatzteilkatalog', [
      ['Fertigung und Prüfung der Einzelteile', 'Dafür fehlen Masse und Toleranzen. Das leistet die Einzelteilzeichnung.'],
      ['Festigkeitsrechnung und Werkstoffwahl', 'Die Darstellung zeigt nur, wie die Teile zusammengehören.'],
      ['Bestellung von Rohmaterial und Halbzeug', 'Dafür braucht es die Stückliste mit Abmessungen.'],
    ]),
  ],
  tipps: () => ['Ohne Masse kann man nichts fertigen. Was kann man trotzdem damit machen?', 'NA S. 474: Montagezeichnungen, Ersatzteilkataloge, Präsentationen, Betriebs- und Wartungsanleitungen.'],
  loesung: () => ['a) Explosionsdarstellung (meist räumlich, hier vereinfacht in einer Ebene).', 'b) Für Montage, Ersatzteilkatalog, Präsentation sowie Betriebs- und Wartungsanleitung (NA S. 474).'],
});

const zh3 = task({
  id: 'zh3', karte: 'schwenkhebel', stufe: 2, familie: 'kette',
  title: 'Montagereihenfolge aus der Explosionsdarstellung',
  gen: () => ({ o: reihen() }),
  draw: () => H.schwenkhebel({ nummern: H.HPOS }),
  text: () => 'Die Welle (3) wird von links durch das Gehäuse (4) gesteckt. Rechts kommen die Teile 5 bis 8 dazu.',
  asks: (p) => [
    wahl('a) Welches Teil kommt zuletzt auf die Welle?', p.o[0], 'Sicherungsring', [['Scheibe', 'Die Scheibe liegt unter dem Ring. Sie kommt davor.'], ['Druckfeder', 'Die Feder kommt vor Scheibe und Ring.'], ['Gleitlagerbuchse', 'Die Buchse sitzt im Gehäuse, sie kommt früh.']]),
    wahl('b) Wozu dient die Scheibe (7)?', p.o[1], 'Die Feder stützt sich flach am Ring ab.', [['Die Feder stützt sich schräg an der Nut ab.', 'Die Scheibe gibt eine flache Auflage, keine schräge.'], ['Die Welle dreht sich leichter im Gehäuse.', 'Das macht die Gleitlagerbuchse.'], ['Der Hebel sitzt fester auf der Welle.', 'Der Hebel sitzt auf der anderen Seite.']]),
  ],
  tipps: () => ['Was hält alle Teile auf der Welle?', 'Ein Sicherungsring ist dünn. Eine Feder würde direkt auf ihm verrutschen.'],
  loesung: () => ['a) Der Sicherungsring in der Nut der Welle hält alles zusammen. Er kommt zuletzt.', 'b) Die Scheibe verteilt die Federkraft und gibt eine ebene Auflage am Sicherungsring.'],
});

const zh4 = task({
  id: 'zh4', karte: 'schwenkhebel', stufe: 2, familie: 'begruenden', src: 'NA S. 474',
  title: 'Gehäuse roh und bearbeitet',
  gen: () => ({ o: reihen() }),
  draw: () => H.gehaeuse('roh'),
  loesungsbild: () => H.gehaeuse('fertig'),
  text: () => 'Vom Gehäuse gibt es zwei Zeichnungen: «Gehäuse roh» (Gussteil) und «Gehäuse bearbeitet».',
  asks: (p) => [
    wahl('a) Warum zwei Zeichnungen für dasselbe Teil?', p.o[0], 'Jede zeigt einen anderen Fabrikationszustand.', [['Jede zeigt einen anderen Zeichnungsmassstab.', 'Der Massstab allein ist kein Grund für eine eigene Zeichnung.'], ['Jede zeigt einen anderen Werkstoff für das Teil.', 'Das Gussteil und das Fertigteil sind derselbe Werkstoff.'], ['Jede zeigt eine andere Projektionsmethode.', 'Die Methode ist in einer Firma immer dieselbe.']]),
    wahl('b) Was gehört typisch in die Rohteilzeichnung?', p.o[1], 'Formschrägen, Gussradien, Bearbeitungszugaben', [
      ['Passungen, Oberflächen Ra 0,8 und Gewinde', 'Das sind Angaben für die Bearbeitung, also fürs Fertigteil.'],
      ['Stückliste, Positionsnummern und Normteile', 'Das gehört in eine Gruppenzeichnung.'],
      ['Abwicklung, Biegeradien und Biegelinien', 'Das gehört zu Blechteilen.'],
    ]),
  ],
  tipps: () => ['Die Giesserei braucht andere Angaben als die mechanische Werkstatt.', 'Aus einem Rohteil können verschiedene Fertigteile entstehen.'],
  loesung: () => ['a) Verschiedene Fabrikationszustände bekommen eigene Zeichnungen (NA S. 474). Aus einem Rohteil kann man auch verschiedene Fertigteile machen.', 'b) Rohteil: Formschrägen (für das Entformen), Gussradien und Bearbeitungszugaben an den Flächen, die später bearbeitet werden.'],
});

const zh5 = task({
  id: 'zh5', karte: 'schwenkhebel', stufe: 3, familie: 'rechnen',
  title: 'Rohmass aus Fertigmass und Zugabe',
  gen: () => ({ z: pick([2, 3, 4]) }),
  draw: (p) => H.gehaeuse('roh', { zugabe: p.z, frage: true }),
  text: (p) => `Das fertige Gehäuse ist 60 mm hoch. Am Fuss steht im Oberflächensymbol eine Bearbeitungszugabe von ${p.z} mm. Die vorgegossene Bohrung hat ⌀14, fertig wird sie ⌀20 H7.<br>ges.: a) Höhe des Rohteils, b) Abtrag an der Bohrung je Seite.`,
  asks: (p) => [zahl('a) Höhe roh', 60 + p.z, 'mm', 0), zahl('b) Abtrag je Seite', 3, 'mm', 0)],
  fehler: (p) => [{ ask: 0, v: 60 + 2 * p.z, msg: 'Nur die Fussfläche hat das Symbol. Die Zugabe kommt einmal dazu.' }, { ask: 1, v: 6, msg: 'Das ist der Unterschied der Durchmesser. Je Seite ist es die Hälfte.' }],
  tipps: () => ['Die Zahl links im Symbol ist die Bearbeitungszugabe in mm.', 'Am Durchmesser wird auf beiden Seiten abgetragen.'],
  loesung: (p) => [`a) 60 mm + ${p.z} mm = ${60 + p.z} mm`, 'b) (20 − 14) : 2 = 3 mm je Seite'],
});

// ================================================================= Karte «blech»: Blechhebel, Abwicklung

const BLECH = [
  { a: 80, b: 40, s: 3, r: 4 },
  { a: 90, b: 50, s: 2, r: 4 },
  { a: 70, b: 45, s: 4, r: 6 },
  { a: 100, b: 35, s: 2, r: 2.5 },
] as const;

const zb1 = task({
  id: 'zb1', karte: 'blech', stufe: 1, familie: 'begruenden', src: 'NA S. 474, 508–509',
  title: 'Warum ist die Abwicklung nicht bemasst?',
  gen: () => ({ ...pick(BLECH), o: reihen() }),
  draw: (p) => H.blechHebel(p),
  text: () => 'Der Hebel ist als gebogenes Teil bemasst. Die Abwicklung darunter hat keine Gesamtlänge.',
  asks: (p) => [
    wahl('a) Warum fehlt die Länge der Abwicklung?', p.o[0], 'Sie hängt vom Biegeverfahren ab.', [['Sie hängt vom Laserschneiden ab.', 'Das Schneiden ändert die Länge nicht.'], ['Sie hängt vom Werkstoff nicht ab.', 'Gerade Werkstoff und Verfahren beeinflussen die Länge.'], ['Sie ist im Schriftfeld eingetragen.', 'Im Schriftfeld steht keine Länge.']]),
    wahl('b) Was zählt für die Montage?', p.o[1], 'die Masse am fertig gebogenen Teil', [['die Masse an der flachen Abwicklung', 'Eingebaut wird das gebogene Teil.'], ['die Masse am rohen Blechstreifen', 'Der Streifen wird noch geschnitten und gebogen.'], ['die Masse am Laserprogramm', 'Das Programm ist ein Fertigungsmittel, keine Zeichnung.']]),
  ],
  tipps: () => ['Beim Biegen wird die Aussenseite gestreckt, die Innenseite gestaucht.', 'Je nach Maschine und Werkzeug wird die Länge etwas anders.'],
  loesung: () => ['a) Die Gesamtlänge der Abwicklung ist je nach Biegeverfahren verschieden. Darum wird sie nicht bemasst (NA S. 474).', 'b) Für die Montage zählen die Masse und die Funktion des fertig gebogenen Teils.'],
});

const zb2 = task({
  id: 'zb2', karte: 'blech', stufe: 2, familie: 'bild', src: 'NA S. 474',
  title: 'Thermischer Schnitt ISO 9013-231',
  gen: () => ({ i: pick([0, 1, 2]), o: reihen() }),
  draw: () => H.blechHebel(BLECH[0]),
  text: (p) => `Über dem Schriftfeld steht «Geometrie und Qualität ISO 9013-231». Was gibt die ${['erste', 'zweite', 'dritte'][p.i]} Ziffer nach dem Bindestrich an?`,
  asks: (p) => [wahl('Ziffer', p.o[0], D.SCHNITT_ZIFFERN[p.i], [...D.SCHNITT_ZIFFERN.filter((_, j) => j !== p.i).map((t) => [t, 'Reihenfolge nach NA: Rechtwinkligkeit (2), Rautiefe (3), Toleranzklasse (1).'] as [string, string]), ['Blechdicke in Millimetern (Bereich)', 'Die Blechdicke steht in der Zeichnung, nicht in der Schnittangabe.']])],
  tipps: () => ['Die Angabe hat drei Ziffern: 2, 3, 1.', 'Reihenfolge: zuerst die Schnittfläche (Winkel, Rauheit), dann die Masse.'],
  loesung: () => ['ISO 9013-231: 2 = Bereich der Rechtwinkligkeits- oder Neigungstoleranz, 3 = Bereich der gemittelten Rautiefe, 1 = Toleranzklasse für die Grenzabmasse (NA S. 474).'],
});

const zb3 = task({
  id: 'zb3', karte: 'blech', stufe: 2, familie: 'begruenden', src: 'NA S. 474',
  title: 'Biegeradius mit eigener Toleranz',
  gen: () => ({ o: reihen() }),
  draw: () => H.blechHebel(BLECH[1]),
  text: () => 'Am Hebel sind Biegeradius und Abbugmasse mit eigener Toleranz eingetragen, obwohl «ISO 2768-mK» über dem Schriftfeld steht.',
  asks: (p) => [wahl('Grund', p.o[0], 'Für sie gelten weder ISO 2768-1 noch ISO 9013.', [
    ['Für sie gelten ISO 2768-1 und ISO 9013 doppelt.', 'Gerade umgekehrt: Keine der beiden Normen deckt sie ab.'],
    ['Für sie gilt nur ISO 9013, nicht ISO 2768-1.', 'Die Schnittnorm gilt für Schnittkanten, nicht für Biegungen.'],
    ['Für sie gilt nur ISO 2768-1, nicht ISO 9013.', 'Biegeradien und Abbugmasse fallen nicht unter ISO 2768-1.'],
  ])],
  tipps: () => ['Welche Norm gilt für Schnittkanten, welche für gewöhnliche Masse?', 'Was keine Allgemeintoleranz hat, braucht eine eigene Angabe.'],
  loesung: () => ['Biegeradien und Abbugmasse unterliegen weder ISO 2768-1 noch ISO 9013. Darum stehen sie toleriert in der Zeichnung (NA S. 474).'],
});

const zb4 = task({
  id: 'zb4', karte: 'blech', stufe: 3, familie: 'rechnen', src: 'TB S. 387',
  title: 'Länge der Abwicklung rechnen',
  gen: () => pick(BLECH),
  draw: (p) => H.blechHebel({ ...p, frage: true }),
  text: (p) => `geg.: Blechhebel 90°, Aussenmasse a = ${p.a} mm und b = ${p.b} mm, Blechdicke s = ${p.s} mm, Biegeradius r = ${fmt(p.r)} mm. Auszug aus der Tabelle der Ausgleichswerte v (Biegewinkel 90°), Zeile r = ${fmt(p.r)} mm: ${D.V90[p.r].map(([s, v]) => `s = ${fmt(s)} → ${fmt(v, 1)}`).join(' · ')} (alles in mm).<br>ges.: a) Ausgleichswert v, b) gestreckte Länge L, c) gestreckte Länge bei zwei gleichen Biegestellen, wenn ein dritter Schenkel c = ${p.b} mm dazukommt.`,
  asks: (p) => { const v = D.ausgleich(p.r, p.s); return [{ k: 'a) v', unit: 'mm', v, d: 1, tol: 0.005 }, { k: 'b) L', unit: 'mm', v: +(p.a + p.b - v).toFixed(1), d: 1, tol: 0.002 }, { k: 'c) L mit zwei Biegestellen', unit: 'mm', v: +(p.a + 2 * p.b - 2 * v).toFixed(1), d: 1, tol: 0.002 }]; },
  fehler: (p) => { const v = D.ausgleich(p.r, p.s); return [
    { ask: 1, v: p.a + p.b, msg: 'Aussenmasse einfach addieren gibt zu viel. Je Biegestelle den Ausgleichswert v abziehen.' },
    { ask: 1, v: p.a + p.b + v, msg: 'v wird abgezogen, nicht dazugezählt: Die Aussenmasse zählen die Ecke doppelt.' },
    { ask: 2, v: p.a + 2 * p.b - v, msg: 'Zwei Biegestellen: v zweimal abziehen.' },
  ]; },
  tipps: () => ['In der Zeile den Wert bei der richtigen Blechdicke s nehmen.', 'L = a + b − v. a und b sind Aussenmasse.', 'Jede Biegestelle braucht einen eigenen Abzug v.'],
  loesung: (p) => { const v = D.ausgleich(p.r, p.s), g = D.gestreckt(p.a, p.b, p.s, p.r, 0.33); return [
    `a) r = ${fmt(p.r)} mm, s = ${p.s} mm: v = ${fmt(v, 1)} mm (Tabellenbuch S. 387)`,
    `b) L = ${p.a} + ${p.b} − ${fmt(v, 1)} = ${fmt(p.a + p.b - v, 1)} mm`,
    `c) L = ${p.a} + ${p.b} + ${p.b} − 2 · ${fmt(v, 1)} = ${fmt(p.a + 2 * p.b - 2 * v, 1)} mm`,
    `Andere Verfahren geben leicht andere Werte: Mit der neutralen Faser bei 0,33 · s (wie im Beispiel im Normen-Auszug) gibt b) ${fmt(g.L, 1)} mm. Bei grossem Biegeradius (r : s über 5) liegt die neutrale Faser in der Mitte der Blechdicke.`,
  ]; },
});

const zb5 = task({
  id: 'zb5', karte: 'blech', stufe: 1, familie: 'bild',
  title: 'Angaben am Blechhebel lesen',
  gen: () => ({ ...pick(BLECH), o: reihen() }),
  draw: (p) => H.blechHebel(p),
  text: () => 'Lies die Angaben am Blechhebel.',
  asks: (p) => [
    wahl('a) «laserstrahlgeschnitten» im Symbol', p.o[0], 'Fertigungsverfahren der Oberfläche', [['Beschichtungsart der Oberfläche', 'Eine Beschichtung wäre z. B. «verzinkt».'], ['Rauheitskennwert der Oberfläche', 'Der Rauheitswert steht als Ra oder Rz mit Zahl.'], ['Rillenrichtung der Oberfläche', 'Die Rillenrichtung ist ein Zeichen wie = oder ⊥.']]),
    wahl('b) Linie in der Abwicklung', p.o[1], 'Biegelinie', [['Schnittlinie', 'Schnittlinien haben Pfeile und Buchstaben.'], ['Mittellinie', 'Mittellinien sind Strich-Punkt-Linien.'], ['Bruchlinie', 'Bruchlinien sind freihand gezeichnet.']]),
  ],
  tipps: () => ['Über dem langen Schenkel des Oberflächensymbols steht das Verfahren.', 'Die Abwicklung ist das Teil vor dem Biegen.'],
  loesung: () => ['a) Das Verfahren steht über dem langen Schenkel: Die Fläche entsteht durch Laserstrahlschneiden.', 'b) Die schmale Volllinie in der Abwicklung zeigt, wo gebogen wird (Biegelinie, TB S. 68).'],
});

export const HEBEL_TASKS: Task[] = [zh1, zh2, zh3, zh4, zh5];
export const BLECH_TASKS: Task[] = [zb1, zb2, zb3, zb4, zb5];
