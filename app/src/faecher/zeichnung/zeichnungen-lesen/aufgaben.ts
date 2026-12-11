// Kapitel «Zeichnungen lesen» (Paket P37, NA Kap. 8 S. 468–516): Fragen zu Einzelteil- und Gesamtzeichnungen.
// Eigene Bauteile nach der Art der Buchbeispiele. Normnummern stehen in Text und Erklärung, nie nur bei der richtigen Antwort.
import { task, type NumAsk, type Task } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mm, um } from '../passungen/aufgaben';
import * as B from './bilder';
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
    wahl('a) Eigenschaft', p.o[0], 'Rundlauf', [['Rundheit', 'Rundheit hat keinen Bezug und das Symbol ○.'], ['Koaxialität', 'Koaxialität hat zwei Kreise ineinander.'], ['Gesamtlauf', 'Gesamtlauf hat einen Doppelpfeil.']]),
    wahl('b) Bezug A-B', p.o[1], 'gemeinsame Achse der beiden Lagersitze', [
      ['Achse des linken Lagersitzes, dann B', 'A-B mit Bindestrich in einem Feld: ein gemeinsamer Bezug, keine Reihenfolge.'],
      ['gemeinsame Achse von Bund und Wellenende', 'Die Dreiecke A und B sitzen an den Lagersitzen.'],
      ['Stirnfläche des linken Wellenendes', 'Die Bezugsdreiecke stehen in Verlängerung der Durchmessermasse: Achse.'],
    ]),
    { k: 'c) Toleranzwert', unit: 'mm', v: 0.02, d: 2, exakt: true },
  ],
  tipps: () => ['Der Pfeil ↗ steht für Lauf.', 'Ein Feld «A-B» = gemeinsamer Bezug aus zwei Elementen.', 'Der Wert steht im zweiten Feld.'],
  loesung: () => ['a) Rundlauf (Pfeil).', 'b) A-B: gemeinsame Achse der beiden Lagersitze. Die Welle dreht so wie später in den Lagern.', 'c) 0,02 mm.'],
});

const zl7 = task({
  id: 'zl7', karte: 'welle', stufe: 2, familie: 'bild', src: 'NA S. 226–227',
  title: 'Einzelheit X: Freistich',
  gen: () => ({ o: reihen(), pap: pick([5, 7.5, 10, 12.5]) }),
  draw: () => B.einzelheitX(),
  text: (p) => `Einzelheit X ist im Massstab 5 : 1 gezeichnet. Auf dem Papier misst du an einer Stelle ${fmt(p.pap, 1)} mm.`,
  asks: (p) => [
    wahl('a) Was bedeutet 1,2 in «DIN 509-E 1,2 × 0,2»?', p.o[0], 'Radius r', [['Einstichtiefe t₁', 'Die Tiefe steht an zweiter Stelle (0,2).'], ['Breite f', 'Die Breite steht nicht in der Bezeichnung.'], ['Fase am Gegenstück', 'Die Senkung am Gegenstück steht in der Tabelle.']]),
    wahl('b) Was bedeutet 0,2?', p.o[1], 'Einstichtiefe t₁', [['Radius r', 'Der Radius steht an erster Stelle (1,2).'], ['Breite f', 'Die Breite steht nicht in der Bezeichnung.'], ['Rautiefe', 'Die Rauheit steht im Oberflächensymbol.']]),
    zahl('c) wirkliche Länge', D.wirklich(p.pap, 5), 'mm', 1),
  ],
  fehler: (p) => [{ ask: 2, v: p.pap * 5, msg: 'Bei 5 : 1 ist die Zeichnung grösser als das Teil. Teilen, nicht malnehmen.' }],
  tipps: () => ['Bezeichnung nach NA S. 226: Form, Radius × Tiefe.', '5 : 1 heisst: 5 mm auf dem Papier = 1 mm am Teil.', 'Die Masszahlen sind immer wirkliche Masse.'],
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

const zl11 = task({
  id: 'zl11', karte: 'welle', stufe: 2, familie: 'begruenden', src: 'NA S. 224',
  title: 'Zentrierbohrung lesen',
  gen: () => ({ o: reihen() }),
  draw: () => B.welleAnsicht({ marken: ['zentrier'], ohneLaengen: true }),
  text: () => 'An der Zentrierbohrung (1) steht «Zentrierbohrung ISO 6411-A2,5/5,3».',
  asks: (p) => [
    wahl('a) Was bedeutet 2,5?', p.o[0], 'Führungsdurchmesser d₁', [['Senklochdurchmesser d₂', 'Der äussere Senklochdurchmesser steht hinter dem Schrägstrich.'], ['Bohrtiefe t₁', 'Die Tiefe steht nicht in der Bezeichnung.'], ['Wellendurchmesser', 'Die Welle ist viel grösser.']]),
    wahl('b) Was bedeutet A?', p.o[1], 'Form ohne Schutzsenkung', [['Form mit Schutzsenkung', 'Mit Schutzsenkung ist Form B.'], ['Form mit Radiusform', 'Mit Radius ist Form R.'], ['Form mit Gewinde', 'Mit Gewinde ist Form D (DIN 332-2).']]),
    wahl('c) Wozu dient sie?', p.o[2], 'Aufnahme für die Spitze beim Drehen und Schleifen', [
      ['Aufnahme für das Lager beim Drehen und Schleifen', 'Das Lager sitzt aussen auf dem Lagersitz.'],
      ['Aufnahme für die Schraube beim Montieren', 'Für eine Schraube bräuchte es ein Gewinde (Form D).'],
      ['Aufnahme für die Passfeder beim Montieren', 'Die Passfeder liegt in der Nut.'],
    ]),
  ],
  tipps: () => ['Bezeichnung nach NA S. 224: Form, d₁/d₂.', 'Form A = ohne Schutzsenkung, B = mit, R = Radiusform.'],
  loesung: () => ['a) d₁ = 2,5 mm (Führungsdurchmesser), d₂ = 5,3 mm (äusserer Senklochdurchmesser).', 'b) A = ohne Schutzsenkung.', 'c) Die Welle wird zwischen Spitzen gedreht und geschliffen. So laufen alle Durchmesser genau rund.'],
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
      benennung: 'Das gross geschriebene Wort nennt das Teil.', projektion: 'Kegelstumpf und zwei Kreise: das Sinnbild der Projektionsmethode 1.', aenderung: 'Buchstaben mit Datum: das Änderungsfeld.',
    };
    return [wahl('markiertes Feld', p.o[0], FELD_NAME[p.f as B.Feld]!, ziehe(alle.filter((x) => x !== p.f), 3).map((x) => [FELD_NAME[x]!, warum[p.f]] as [string, string]))];
  },
  tipps: () => ['Schau, was in den Nachbarfeldern steht.', 'Die Benennung und die Nummer sind am grössten geschrieben.'],
  loesung: (p) => [`${FELD_NAME[p.f as B.Feld]}. Inhalt im Beispiel: ${({ werkstoff: 'C45E', massstab: '1:1', nummer: '4 2026 0712-B', benennung: 'Antriebswelle', projektion: 'Sinnbild Projektionsmethode 1', aenderung: 'A und B mit Datum' } as Record<string, string>)[p.f]}.`],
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
      ['Radius genau 0,3 an allen Innenkanten', 'Das Kantenmass ist ein Grösstmass, kein genauer Radius.'],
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
    wahl('b) Wie wird ⌀30 k6 nach ISO 14405 geprüft?', p.o[1], 'als Zweipunktmass (LP)', [['als Hüllmass (E)', 'Die Hülle gilt nur mit dem Zeichen Ⓔ.'], ['als Pferchmass (GX)', 'GX müsste man extra angeben.'], ['als Umfangsmass (CC)', 'CC müsste man extra angeben.']]),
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
