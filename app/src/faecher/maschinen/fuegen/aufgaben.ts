// Kapitel «Fügen: Schweissen, Löten, Kleben» (Buchpaket P45, 11.12.2026).
// Quellen: Fachkunde Metall S. 235–260, Tabellenbuch Metall S. 397–412, Rechenbuch Metall S. 257–259 und S. 289 Nr. 4,
// Normen-Auszug S. 192–197. Eigene Aufgaben, Buchbeispiele mit eigenen Zufallswerten; beim ersten Aufruf Buchwerte.
// Schweisssymbole und Zeichnungsangaben (auch Kleben, Falzen) stehen im Kapitel zeichnung/schweissen: hier nur Verfahren und Rechnen.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { exaktBei } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import * as R from './rechnen';

const o3 = () => [mische(5), mische(5), mische(5)];
const RB = 'Rechenbuch S. ';
const FK = 'Fachkunde S. ';
const TB = 'Tabellenbuch S. ';
const mm2 = (x: number) => `${fmt(x)} mm²`;
const mm3 = (x: number) => `${fmt(x)} mm³`;

/** Vier Aussagen, eine davon falsch: richtig = die falsche Aussage. */
const falscheAussage = (k: string, o: number[], falsch: [string, string], wahr: string[]) =>
  wahl(k, o, falsch[0], wahr.map((w) => [w, 'Diese Aussage stimmt. ' + falsch[1]] as [string, string]));

const ziehe = <T>(a: readonly T[], n: number): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r.slice(0, n);
};

// ============================================================================================
// Lernkarte «verfahren»: Fügeverfahren, Schlussarten, Reibung, Schnappverbindung
// ============================================================================================
const SCHLUSS: Record<B.Schluss, { name: string; why: string; bsp: string }> = {
  form: { name: 'formschlüssig', why: 'Formschluss: ineinander passende Formen, z. B. Passfeder, Stift, Keilwelle, Niet.', bsp: 'Passfeder zwischen Welle und Nabe' },
  kraft: { name: 'kraftschlüssig', why: 'Kraftschluss: Reibungskräfte durch Aufeinanderpressen, z. B. Schrauben-, Klemm- und Kegelverbindung.', bsp: 'Klemmverbindung mit Schraube' },
  vorgespannt: { name: 'vorgespannt formschlüssig', why: 'Vorgespannt formschlüssig: zuerst Reibung, beim Rutschen tragen die Seitenflächen, z. B. eingetriebener Keil.', bsp: 'eingetriebener Keil' },
  stoff: { name: 'stoffschlüssig', why: 'Stoffschluss: Kohäsion und Adhäsion halten die Teile, z. B. Schweissen, Löten, Kleben.', bsp: 'Schweissnaht' },
};
const SCHLUSS_ARTEN = Object.keys(SCHLUSS) as B.Schluss[];

const FUEGEN_WAHR = [
  'Schweiss-, Löt- und Klebeverbindungen sind stoffschlüssig.',
  'Eine Passfeder überträgt das Drehmoment formschlüssig.',
  'Lösbare Verbindungen kann man ohne Zerstörung zerlegen.',
  'Beim Kraftschluss übertragen Reibungskräfte die Kraft.',
  'Bei einer Schnappverbindung verformt sich ein Teil elastisch.',
  'Feste Verbindungen ändern die Lage der Teile zueinander nicht.',
];
const FUEGEN_FALSCH: [string, string][] = [
  ['Eine Schraubenverbindung ist stoffschlüssig.', 'Falsch ist: Schrauben halten kraftschlüssig (Reibung durch Vorspannkraft), nicht durch Stoffschluss.'],
  ['Unlösbare Verbindungen kann man ohne Zerstörung trennen.', 'Falsch ist: Unlösbare Verbindungen muss man zerstören, um sie zu trennen (z. B. Naht aufschleifen).'],
  ['Geschmierte Flächen übertragen mehr Reibungskraft als trockene.', 'Falsch ist: Schmierung macht die Reibungskraft kleiner, raue trockene Flächen übertragen mehr.'],
  ['Ein Keil überträgt das Drehmoment nur stoffschlüssig.', 'Falsch ist: Der Keil wirkt vorgespannt formschlüssig: zuerst Reibung, dann tragen die Seitenflächen.'],
];

const verfahren: Task[] = [
  task({
    id: 'fg1', karte: 'verfahren', stufe: 1, familie: 'bild', title: 'Welche Schlussart?', src: FK + '235–237',
    gen: () => ({ art: pick(SCHLUSS_ARTEN), o: o3() }),
    draw: (p) => B.schluss({ art: p.art, namen: true }),
    text: (p) => `Das Bild zeigt eine Verbindung: ${SCHLUSS[p.art].bsp}. Wie wird die Kraft bzw. das Drehmoment übertragen?`,
    asks: (p) => [wahl('Art der Verbindung', p.o[0], SCHLUSS[p.art].name, SCHLUSS_ARTEN.filter((a) => a !== p.art).map((a) => [SCHLUSS[a].name, SCHLUSS[a].why] as [string, string]))],
    tipps: () => ['Halten Formen, Reibung oder der Werkstoff selbst die Teile zusammen?', 'Formschluss = Formen greifen ineinander. Kraftschluss = Reibung. Stoffschluss = Kohäsion und Adhäsion.', 'Keil: zuerst Reibung, dann Form = vorgespannt formschlüssig.'],
    loesung: (p) => [`${SCHLUSS[p.art].bsp}: <b>${SCHLUSS[p.art].name}</b>.`, SCHLUSS[p.art].why],
  }),

  task({
    id: 'fg2', karte: 'verfahren', stufe: 1, familie: 'rechnen', title: 'Reibungskraft am Sägeblatt', src: FK + '236',
    gen: erst({ FN: 25, mu: 0.1, n: 2 }, () => ({ FN: pick([12, 15, 18, 20, 25, 30, 40]), mu: pick([0.08, 0.1, 0.12, 0.15]), n: 2 })),
    draw: (p) => B.spannscheiben({ FN: `F_N = ${p.FN} kN` }),
    text: (p) => `Die Mutter presst die Spannscheibe mit ${f('F_N = ' + p.FN + ' kN')} gegen das Sägeblatt. Das Blatt hat ${p.n} Reibflächen, Reibungszahl μ = ${fmt(p.mu, 2)}. Wie gross ist die Reibungskraft ${f('F_R')}, die das Blatt mitnimmt?`,
    asks: (p) => [{ k: 'F_R', unit: 'N', v: R.reibkraft(p.mu, p.FN * 1000, p.n) }],
    fehler: (p) => [{ ask: 0, v: R.reibkraft(p.mu, p.FN * 1000, 1), msg: 'Das ist nur eine Reibfläche. Das Blatt reibt links und rechts: mal 2.' }],
    tipps: () => ['Kraftschluss: Die Reibung nimmt das Blatt mit.', 'F_R = μ · F_N · n (n = Anzahl Reibflächen).', 'kN in N umrechnen: mal 1000.'],
    loesung: (p) => [
      eq(`${f('F_R')} = μ · ${f('F_N')} · n`),
      eq(`${f('F_R')} = ${fmt(p.mu, 2)} · ${fmt(p.FN * 1000)} N · ${p.n} = ${f(fmt(R.reibkraft(p.mu, p.FN * 1000, p.n)) + ' N')}`),
      'Raue, trockene Flächen geben mehr Reibung als glatte, geschmierte (FK S. 236).',
    ],
  }),

  task({
    id: 'fg3', karte: 'verfahren', stufe: 2, familie: 'umgekehrt', title: 'Wie fest muss die Mutter pressen?', src: FK + '236',
    gen: () => ({ FR: pick([2400, 3000, 3600, 4500, 6000]), mu: pick([0.1, 0.12, 0.15]), n: 2 }),
    draw: () => B.spannscheiben({ FN: 'F_N = ?' }),
    text: (p) => `Das Sägeblatt soll eine Reibungskraft von ${f('F_R = ' + fmt(p.FR) + ' N')} übertragen. Reibungszahl μ = ${fmt(p.mu, 2)}, ${p.n} Reibflächen. Welche Anpresskraft ${f('F_N')} braucht es mindestens?`,
    asks: (p) => [{ k: 'F_N', unit: 'N', v: p.FR / (p.mu * p.n) }],
    fehler: (p) => [{ ask: 0, v: p.FR / p.mu, msg: 'Die 2 Reibflächen fehlen. Mit 2 Flächen reicht die halbe Anpresskraft.' }, { ask: 0, v: p.FR * p.mu * p.n, msg: 'Falsch umgestellt: F_N = F_R : (μ · n).' }],
    tipps: () => ['Formel F_R = μ · F_N · n nach F_N umstellen.', 'F_N = F_R : (μ · n)', 'Kontrolle: F_N muss viel grösser sein als F_R, weil μ klein ist.'],
    loesung: (p) => [eq(`${f('F_N')} = ${f('F_R')} : (μ · n)`), eq(`${f('F_N')} = ${fmt(p.FR)} N : (${fmt(p.mu, 2)} · ${p.n}) = ${f(fmt(p.FR / (p.mu * p.n)) + ' N')}`)],
  }),

  task({
    id: 'fg4', karte: 'verfahren', stufe: 1, familie: 'bild', title: 'Schnappverbindung: lösbar oder unlösbar?', src: FK + '239',
    gen: () => ({ loesbar: Math.random() < 0.5, o: o3() }),
    draw: (p) => B.schnapp({ loesbar: p.loesbar }),
    text: () => 'Ein Haken aus Kunststoff schnappt durch die Bohrung eines Blechs. Schau die Form der Nase an. Mehr zu Schnappverbindungen auch im Kapitel «Pressverband und Nieten».',
    asks: (p) => [
      p.loesbar
        ? wahl('a) Die Verbindung ist …', p.o[0], 'lösbar: Nase mit zwei Schrägen', [['unlösbar: Nase mit Planfläche', 'Die Nase hat auch oben eine Schräge. Zieht man kräftig, federt der Haken wieder aus.'], ['stoffschlüssig verbunden', 'Schnappverbindungen sind formschlüssig, nicht stoffschlüssig.']])
        : wahl('a) Die Verbindung ist …', p.o[0], 'unlösbar: Nase mit Planfläche', [['lösbar: Nase mit zwei Schrägen', 'Oben hat die Nase eine Planfläche. Sie verhakt sich, man kann nicht mehr zurückziehen.'], ['stoffschlüssig verbunden', 'Schnappverbindungen sind formschlüssig, nicht stoffschlüssig.']]),
      wahl('b) Was braucht mindestens ein Teil?', p.o[1], 'elastischen Werkstoff', [['sehr harte Oberfläche', 'Der Haken muss sich um die Wulsthöhe verformen können.'], ['Klebstoff in der Bohrung', 'Die Verbindung hält durch die Form, nicht durch Klebstoff.']]),
    ],
    tipps: () => ['Was passiert, wenn man den Haken zurückzieht?', 'Schräge = der Haken wird beim Ziehen weggedrückt. Planfläche = er verhakt.', 'Werkstoff: meist Kunststoff oder Federstahl.'],
    loesung: (p) => [p.loesbar ? 'Die Nase hat in beiden Richtungen Schrägen: <b>lösbar</b>.' : 'Die Nase hat innen eine Planfläche: <b>unlösbar</b>.', 'Mindestens ein Teil muss elastisch sein (Kunststoff, Federstahl). Die Verbindung ist formschlüssig (FK S. 239).'],
  }),

  task({
    id: 'fg5', karte: 'verfahren', stufe: 2, familie: 'fehler', title: 'Fehler finden: Aussagen zum Fügen', src: FK + '235–239',
    gen: () => ({ falsch: pick(FUEGEN_FALSCH), wahr: ziehe(FUEGEN_WAHR, 3), o: o3() }),
    draw: () => B.schluss({ art: 'kraft', namen: true }),
    text: () => 'Vier Aussagen zum Fügen. Genau eine ist falsch. Welche?',
    asks: (p) => [falscheAussage('Falsche Aussage', p.o[0], p.falsch, p.wahr)],
    tipps: () => ['Geh die Schlussarten durch: Form, Kraft, vorgespannt Form, Stoff.', 'Schrauben und Klemmen: Reibung. Schweissen, Löten, Kleben: Stoff.', 'Lösbar = ohne Zerstörung zerlegbar.'],
    loesung: (p) => [`Falsch: «${p.falsch[0]}»`, p.falsch[1]],
  }),
];

// ============================================================================================
// Lernkarte «schweissen»: Verfahren, Kennzahlen, Schutzgas, Positionen, Elektroden
// ============================================================================================
const PROZ_NEBEN: Record<number, number[]> = {
  111: [131, 141, 12], 12: [111, 135, 15], 131: [135, 141, 111], 135: [131, 141, 111], 141: [131, 135, 15], 15: [141, 12, 52],
  21: [22, 23, 42], 22: [21, 23, 42], 23: [21, 22, 78], 311: [111, 312, 141], 42: [21, 41, 23], 51: [52, 15, 141], 52: [51, 15, 141], 78: [23, 21, 111],
};
const PROZ_NAME = (n: number) => R.PROZESS.find((p) => p[0] === n)?.[1] ?? (n === 312 ? 'Gasschweissen mit Sauerstoff-Propan-Flamme' : n === 41 ? 'Ultraschallschweissen' : '');

const WERKSTOFF_FALL = [
  { werk: 'Geländer aus unlegiertem Baustahl S235, Werkstatt, hohe Abschmelzleistung', verf: 'MAG-Schweissen (135)', gas: 'Mischgas M21 (Argon + CO₂)', whyV: 'Für unlegierte Stähle nimmt man aktive Schutzgase: MAG (TB S. 397, 399).', whyG: 'MAG braucht ein aktives Gas mit CO₂ oder O₂, z. B. M21 (TB S. 400).' },
  { werk: 'Rahmen aus Aluminiumlegierung AlMg3, 5 mm dick', verf: 'MIG-Schweissen (131)', gas: 'Argon (inert, I1)', whyV: 'Aluminium schweisst man MIG mit inertem Gas (TB S. 397, 400).', whyG: 'Aluminium braucht inertes Gas, das nicht reagiert: Argon oder Helium.' },
  { werk: 'Dünnes Blech 1 mm aus Cr-Ni-Stahl, hochwertige Sichtnaht', verf: 'WIG-Schweissen (141)', gas: 'Argon (inert, I1)', whyV: 'WIG ist für hochwertige Nähte an Dünnblech und Cr-Ni-Stahl (FK S. 255, TB S. 397).', whyG: 'WIG arbeitet immer mit inertem Gas (Argon, Helium).' },
];
const VERF_OPTS = ['MAG-Schweissen (135)', 'MIG-Schweissen (131)', 'WIG-Schweissen (141)', 'Gasschweissen (311)'];
const GAS_OPTS = ['Mischgas M21 (Argon + CO₂)', 'Argon (inert, I1)', 'Acetylen und Sauerstoff', 'Stickstoff (N₂)'];

const BRENNER_INFO: Record<B.Brenner, { verf: string; el: string }> = {
  MAG: { verf: 'Metall-Schutzgasschweissen (MIG/MAG)', el: 'abschmelzende Drahtelektrode' },
  WIG: { verf: 'Wolfram-Inertgasschweissen (WIG)', el: 'nicht abschmelzende Wolframelektrode' },
  E: { verf: 'Lichtbogenhandschweissen', el: 'umhüllte Stabelektrode' },
};
const BRENNER_ARTEN: B.Brenner[] = ['MAG', 'WIG', 'E'];

const UMH: [string, string][] = [['R', 'Rutil'], ['RB', 'Rutil-basisch'], ['B', 'basisch'], ['RR', 'Dick-rutil'], ['RC', 'Rutil-zellulose'], ['RA', 'Rutil-sauer']];
const TEMP: [string, number][] = [['0', 0], ['2', -20], ['3', -30], ['4', -40], ['5', -50]];

const schweissen: Task[] = [
  task({
    id: 'fg6', karte: 'schweissen', stufe: 1, familie: 'umgekehrt', title: 'Prozessnummer lesen', src: TB + '398, ' + FK + '248',
    gen: () => ({ nr: pick(R.PROZESS)[0], o: o3() }),
    text: (p) => `In der Gabel des Schweisssymbols steht die Prozessnummer <b>${p.nr}</b> (ISO 4063). Welches Verfahren ist vorgeschrieben?`,
    asks: (p) => [wahl('Verfahren', p.o[0], PROZ_NAME(p.nr), PROZ_NEBEN[p.nr].map((n) => [PROZ_NAME(n), `${PROZ_NAME(n)} hat die Nummer ${n}.`] as [string, string]))],
    tipps: () => ['Die erste Ziffer ist die Hauptgruppe: 1 Lichtbogen, 2 Widerstand, 3 Gas, 4 Press, 5 Strahl, 7 andere.', '13x = Metall-Schutzgas (131 MIG, 135 MAG), 14x = Wolfram-Schutzgas (141 WIG).', '111 = Lichtbogenhand, 311 = Sauerstoff-Acetylen.'],
    loesung: (p) => [`${p.nr} = <b>${PROZ_NAME(p.nr)}</b> (ISO 4063, TB S. 398).`, 'Hauptgruppen: 1 Lichtbogen, 2 Widerstand, 3 Gasschmelz, 4 Press, 5 Strahl, 7 andere, 8 Schneiden, 9 Löten.'],
  }),

  task({
    id: 'fg7', karte: 'schweissen', stufe: 2, familie: 'begruenden', title: 'Verfahren und Schutzgas wählen', src: TB + '397–400, ' + FK + '253–255',
    gen: () => ({ i: Math.floor(Math.random() * 3), o: o3() }),
    draw: (p) => B.flaschen({ gase: p.i === 0 ? ['arco2', 'argon', 'co2'] : ['argon', 'arco2', 'helium'] }),
    text: (p) => `Aufgabe für die Werkstatt: <b>${WERKSTOFF_FALL[p.i].werk}</b>. Welches Schweissverfahren und welches Schutzgas passen?`,
    asks: (p) => {
      const c = WERKSTOFF_FALL[p.i];
      const vw: Record<string, string> = { 'MAG-Schweissen (135)': 'MAG = aktives Gas, für Stähle. Aluminium und Cr-Ni-Dünnblech nicht.', 'MIG-Schweissen (131)': 'MIG = inertes Gas, vor allem für Aluminium und NE-Metalle.', 'WIG-Schweissen (141)': 'WIG ist langsam, aber sehr sauber: für Dünnblech und hochwertige Nähte.', 'Gasschweissen (311)': 'Gasschweissen braucht man heute fast nur noch für Reparaturen und Rohre.' };
      const gw: Record<string, string> = { 'Mischgas M21 (Argon + CO₂)': 'M21 ist aktiv (CO₂). Für Aluminium und WIG nicht geeignet.', 'Argon (inert, I1)': 'Argon ist inert. Für unlegierten Stahl beim MAG-Schweissen braucht es ein aktives Gas.', 'Acetylen und Sauerstoff': 'Das sind Gase für das Gasschmelzschweissen, kein Schutzgas.', 'Stickstoff (N₂)': 'Stickstoff ist kein Schweiss-Schutzgas für diese Aufgabe.' };
      return [
        wahl('a) Verfahren', p.o[0], c.verf, VERF_OPTS.filter((v) => v !== c.verf).map((v) => [v, vw[v]] as [string, string])),
        wahl('b) Schutzgas', p.o[1], c.gas, GAS_OPTS.filter((v) => v !== c.gas).slice(0, 3).map((v) => [v, gw[v]] as [string, string])),
      ];
    },
    tipps: () => ['Der Grundwerkstoff bestimmt das Verfahren (TB S. 399).', 'Stahl → MAG mit Aktivgas. Aluminium → MIG mit Inertgas. Dünn und hochwertig → WIG.', 'Inert = reaktionsträge (Ar, He). Aktiv = mit CO₂ oder O₂.'],
    loesung: (p) => [`a) <b>${WERKSTOFF_FALL[p.i].verf}</b>. ${WERKSTOFF_FALL[p.i].whyV}`, `b) <b>${WERKSTOFF_FALL[p.i].gas}</b>. ${WERKSTOFF_FALL[p.i].whyG}`],
  }),

  task({
    id: 'fg8', karte: 'schweissen', stufe: 1, familie: 'bild', title: 'Welcher Brenner ist das?', src: FK + '250–255',
    gen: () => ({ art: pick(BRENNER_ARTEN), o: o3() }),
    draw: (p) => B.brenner({ art: p.art }),
    text: () => 'Das Bild zeigt eine Schweissstelle. Schau dir die Elektrode an.',
    asks: (p) => [
      wahl('a) Elektrode', p.o[0], BRENNER_INFO[p.art].el, BRENNER_ARTEN.filter((a) => a !== p.art).map((a) => [BRENNER_INFO[a].el, a === 'MAG' ? 'Eine Drahtelektrode kommt aus der Mitte der Düse und schmilzt ab.' : a === 'WIG' ? 'Die Wolframelektrode berührt das Schmelzbad nicht, der Zusatzstab kommt von der Seite.' : 'Die Stabelektrode steckt in einer Zange und hat keine Gasdüse.'] as [string, string])),
      wahl('b) Verfahren', p.o[1], BRENNER_INFO[p.art].verf, BRENNER_ARTEN.filter((a) => a !== p.art).map((a) => [BRENNER_INFO[a].verf, 'Passt nicht zur Elektrode im Bild.'] as [string, string])),
    ],
    tipps: () => ['Hat das Bild eine Gasdüse? Gibt es einen Zusatzstab von der Seite?', 'Draht aus der Düse = MIG/MAG. Spitze Elektrode + Stab von der Seite = WIG. Ohne Düse, schräger Stab = Lichtbogenhand.', 'Beim Lichtbogenhandschweissen erzeugt die Umhüllung Schutzgas und Schlacke.'],
    loesung: (p) => [`${BRENNER_INFO[p.art].el}: <b>${BRENNER_INFO[p.art].verf}</b>.`, p.art === 'E' ? 'Die Umhüllung bildet einen Schutzgasmantel und Schlacke (FK S. 251).' : p.art === 'MAG' ? 'Der Draht ist Elektrode und Zusatzwerkstoff zugleich (FK S. 253).' : 'Die Wolframelektrode schmilzt nicht ab, Zusatzwerkstoff kommt von Hand (FK S. 254).'],
  }),

  task({
    id: 'fg9', karte: 'schweissen', stufe: 2, familie: 'bild', title: 'Schweissposition bestimmen', src: TB + '398, ' + FK + '249',
    gen: () => ({ i: Math.floor(Math.random() * R.POSITION.length), o: o3() }),
    draw: (p) => B.position({ pos: R.POSITION[p.i][0] }),
    text: () => 'Das Bild zeigt, wie der Brenner zur Naht steht (Schwerkraft nach unten). Welche Schweissposition nach ISO 6947 ist das?',
    asks: (p) => {
      const [k, n] = R.POSITION[p.i];
      const andere = R.POSITION.filter((_, j) => j !== p.i);
      const nah = ziehe(andere, 3);
      return [wahl('Position', p.o[0], `${k} ${n}`, nah.map(([k2, n2]) => [`${k2} ${n2}`, `${k2} ist die ${n2}.`] as [string, string]))];
    },
    tipps: () => ['Liegt die Naht waagrecht oben, unten oder steht sie senkrecht?', 'PA Wanne (von oben), PE Überkopf (von unten). PF steigend, PG fallend.', 'PB/PD: Kehlnaht von oben bzw. von unten, PC: waagrechte Naht an senkrechter Wand.'],
    loesung: (p) => [`<b>${R.POSITION[p.i][0]} ${R.POSITION[p.i][1]}</b> (ISO 6947, TB S. 398).`, 'Am einfachsten ist die Wannenposition PA. Zwangslagen (z. B. PE, PC) brauchen geübte Schweisser (FK S. 249).'],
  }),

  exaktBei(task({
    id: 'fg10', karte: 'schweissen', stufe: 2, familie: 'rechnen', title: 'Stabelektrode: Kurzzeichen lesen', src: TB + '401, ' + FK + '251',
    gen: erst({ k: 46, t: 1, u: 2, o: o3() }, () => ({ k: pick([35, 38, 42, 46, 50]), t: Math.floor(Math.random() * TEMP.length), u: Math.floor(Math.random() * UMH.length), o: o3() })),
    text: (p) => `Auf der Packung steht: <b>ISO 2560-A – E ${p.k} ${TEMP[p.t][0]} 1Ni ${UMH[p.u][0]}</b>. a) Wie gross ist die Mindeststreckgrenze R_e des Schweissguts? b) Welcher Umhüllungstyp ist es? c) Bis zu welcher Temperatur ist die Kerbschlagarbeit 47 J garantiert?`,
    asks: (p) => [
      { k: 'a) R_e', unit: 'N/mm²', v: R.reAusKennziffer(p.k) },
      wahl('b) Umhüllungstyp', p.o[0], UMH[p.u][1], ziehe(UMH.filter((_, j) => j !== p.u), 3).map(([c, n]) => [n, `${n} hat das Kurzzeichen ${c}.`] as [string, string])),
      wahl('c) Temperatur', p.o[1], `${fmt(TEMP[p.t][1])} °C`, ziehe(TEMP.filter((_, j) => j !== p.t), 3).map(([c, T]) => [`${fmt(T)} °C`, `${fmt(T)} °C hätte die Kennziffer ${c}.`] as [string, string])),
    ],
    fehler: (p) => [{ ask: 0, v: p.k, msg: 'Die Kennziffer ist nicht schon R_e: mal 10 rechnen (TB S. 401).' }],
    tipps: () => ['E = umhüllte Stabelektrode. Dann folgen Festigkeit, Temperatur, Legierung, Umhüllung.', 'R_e = 10 · Kennziffer in N/mm².', 'Temperatur-Kennziffer 3 = −30 °C, 4 = −40 °C; B = basisch.'],
    loesung: (p) => [
      eq(`R_e = 10 · Kennziffer = 10 · ${p.k} = ${R.reAusKennziffer(p.k)} N/mm²`),
      `${UMH[p.u][0]} = <b>${UMH[p.u][1]}</b>. Kennziffer ${TEMP[p.t][0]}: 47 J bis <b>${fmt(TEMP[p.t][1])} °C</b>. 1Ni = etwa 1 % Nickel.`,
      'A in «2560-A» heisst: garantierte Streckgrenze und Kerbschlagarbeit 47 J (TB S. 401).',
    ],
  }), [0]),

  task({
    id: 'fg11', karte: 'schweissen', stufe: 1, familie: 'begruenden', title: 'Gasschweissen: nach links oder nach rechts?', src: FK + '256–257',
    gen: () => ({ t: pick([1, 1.5, 2, 3, 4, 5, 6, 8]), o: o3() }),
    draw: () => B.flaschen({ gase: ['sauerstoff', 'acetylen'] }),
    text: (p) => `Du schweisst ein Stahlblech mit ${l('t = ' + fmt(p.t) + ' mm')} mit der Acetylen-Sauerstoff-Flamme. a) Schweisst du nach links oder nach rechts? b) Welcher Arbeitsdruck gehört an den Sauerstoff-Druckminderer?`,
    asks: (p) => [
      p.t <= 3
        ? wahl('a) Richtung', p.o[0], 'nach links', [['nach rechts', 'Nach rechts schweisst man erst über 3 mm Blechdicke.']])
        : wahl('a) Richtung', p.o[0], 'nach rechts', [['nach links', 'Nach links nur bis 3 mm. Dickere Bleche brauchen die Wärme auf dem Schmelzbad.']]),
      wahl('b) Arbeitsdruck Sauerstoff', p.o[1], '2,5 bar', [['0,25 … 0,5 bar', 'Das ist der Arbeitsdruck für Acetylen.'], ['200 bar', 'Das ist der Fülldruck der Flasche, nicht der Arbeitsdruck.'], ['19 bar', 'Das ist der Fülldruck der Acetylenflasche.']]),
    ],
    tipps: () => ['Grenze nach Fachkunde: 3 mm Blechdicke.', 'Nach links = Flamme zeigt in Schweissrichtung, kleines Schmelzbad, gut für Dünnblech.', 'Arbeitsdruck: Sauerstoff 2,5 bar, Acetylen 0,25 bis 0,5 bar.'],
    loesung: (p) => [p.t <= 3 ? `${fmt(p.t)} mm ≤ 3 mm: <b>nach links</b>. Die Flamme wärmt vor, das Schmelzbad bleibt klein.` : `${fmt(p.t)} mm > 3 mm: <b>nach rechts</b>. Die Flamme zeigt auf die fertige Naht, die Wärme bleibt im Schmelzbad.`, 'Arbeitsdruck Sauerstoff <b>2,5 bar</b>, Acetylen 0,25 bis 0,5 bar (FK S. 256).'],
  }),

  task({
    id: 'fg12', karte: 'schweissen', stufe: 1, familie: 'bild', title: 'Pressschweissen erkennen', src: FK + '259',
    gen: () => ({ i: Math.floor(Math.random() * 4), o: o3() }),
    text: (p) => [
      'Zwei Bleche liegen aufeinander. Zwei wassergekühlte Kupferelektroden drücken sie zusammen, ein kurzer hoher Strom erzeugt einen linsenförmigen Schweisspunkt.',
      'Ein Teil hat kleine Erhebungen. Zwei Kupferelektroden pressen die Teile zusammen, beim Stromdurchgang verschweissen die Erhebungen punktförmig.',
      'Zwei Bleche laufen zwischen zwei Kupferrollen durch. Schnelle Stromimpulse geben überlappende Punkte, die Naht wird dicht.',
      'Ein Teil dreht sich und wird gegen das ruhende Teil gedrückt. Sobald die Fläche plastisch ist, stoppt die Drehung, eine Stauchkraft presst nach. Es entsteht ein kleiner Wulst.',
    ][p.i] + ' Wie heisst das Verfahren?',
    asks: (p) => {
      const n = ['Punktschweissen (21)', 'Buckelschweissen (23)', 'Rollennahtschweissen (22)', 'Reibschweissen (42)'];
      const w = ['Punktschweissen: einzelne Punkte zwischen zwei Stiftelektroden.', 'Buckelschweissen: ein Teil hat Buckel, die verschweissen.', 'Rollennahtschweissen: zwei Rollen, die Punkte überlappen zur dichten Naht.', 'Reibschweissen: Wärme durch Reibung, für runde Teile.'];
      return [wahl('Verfahren', p.o[0], n[p.i], n.map((x, j) => [x, w[j]] as [string, string]).filter((_, j) => j !== p.i))];
    },
    tipps: () => ['Alle vier sind Pressschweissverfahren: erwärmen, dann zusammenpressen.', 'Kupferelektroden und Strom = Widerstandspressschweissen (Punkt, Buckel, Rollennaht).', 'Drehen und Stauchen = Reibschweissen.'],
    loesung: (p) => [['<b>Punktschweissen</b> (RP, 21): Karosseriebau, Bleche.', '<b>Buckelschweissen</b> (RB, 23).', '<b>Rollennahtschweissen</b> (RR, 22): dichte Nähte z. B. an Tanks.', '<b>Reibschweissen</b> (FR, 42): rotationssymmetrische Teile wie Gelenkwellen.'][p.i], 'Beim Pressschweissen wird nur bis zum teigigen Zustand erwärmt, beim Schmelzschweissen über den Schmelzpunkt (FK S. 248).'],
  }),

  exaktBei(task({
    id: 'fg13', karte: 'schweissen', stufe: 2, familie: 'schaetzen', title: 'Lichtbogenhand: Leerlaufspannung und Lichtbogenlänge', src: FK + '250, 252',
    gen: () => ({ eng: Math.random() < 0.5, ac: Math.random() < 0.5, d: pick([2.5, 3.2, 4, 5]) }),
    draw: () => B.brenner({ art: 'E', namen: true }),
    text: (p) => `Du schweisst mit Stabelektroden ⌀${fmt(p.d)} mm ${p.eng ? '<b>in einem engen Kessel</b>' : 'in der Werkstatt (Normalbetrieb)'} mit <b>${p.ac ? 'Wechselstrom' : 'Gleichstrom'}</b>. a) Wie hoch darf die Leerlaufspannung der Stromquelle höchstens sein? b) Wie lang soll der Lichtbogen etwa sein?`,
    asks: (p) => [
      { k: 'a) U_0 höchstens', unit: 'V', v: R.LEERLAUF[p.eng ? 'eng' : 'normal'][p.ac ? 'ac' : 'dc'] },
      { k: 'b) Lichtbogenlänge', unit: 'mm', v: p.d, tol: 0.05 },
    ],
    fehler: (p) => [{ ask: 0, v: 230, msg: '230 V ist die Netzspannung. Die Stromquelle formt sie auf 15 bis 30 V Schweissspannung um; die Leerlaufspannung ist begrenzt.' }],
    tipps: () => ['Tabelle Leerlaufspannungen (FK S. 250): Normalbetrieb und enge Räume, je Gleich- und Wechselstrom.', 'Normal: DC 113 V, AC 80 V. Eng: DC 100 V, AC 42 V.', 'Faustregel: Lichtbogenlänge ≈ Kerndrahtdurchmesser.'],
    loesung: (p) => [`a) ${p.eng ? 'Kessel und enge Räume' : 'Normalbetrieb'}, ${p.ac ? 'Wechselstrom' : 'Gleichstrom'}: unter <b>${R.LEERLAUF[p.eng ? 'eng' : 'normal'][p.ac ? 'ac' : 'dc']} V</b>.`, `b) Lichtbogenlänge ≈ Kerndrahtdurchmesser ≈ <b>${fmt(p.d)} mm</b> (FK S. 252).`, 'Warnung: In engen Räumen ist Wechselstrom gefährlicher, darum die tiefe Grenze 42 V.'],
  }), [0]),
];

// ============================================================================================
// Lernkarte «naht»: Nahtquerschnitt, Volumen, Masse, Elektrodenbedarf (RB S. 257–259)
// ============================================================================================
const RHO = 7.85;
const vRow = (a: number) => R.VNAHT.find((z) => z.a === a)!;
const kRow = (a: number) => R.KEHL.find((z) => z.a === a)!;

const naht: Task[] = [
  task({
    id: 'fg14', karte: 'naht', stufe: 1, familie: 'rechnen', title: 'Kehlnaht: Querschnitt und Volumen', src: RB + '257',
    gen: erst({ a: 8, L: 625, n: 2 }, () => ({ a: pick([3, 4, 5, 6, 8, 10]), L: pick([400, 500, 625, 750, 800, 1200]), n: pick([1, 2]) })),
    draw: (p) => B.nahtQuer({ art: p.n === 2 ? 'kehl2' : 'kehl', a: p.a, lab: { a: `a = ${p.a}` } }),
    text: (p) => `Zwei Bleche werden ${p.n === 2 ? '<b>beidseitig</b>' : '<b>einseitig</b>'} mit einer Kehlnaht (90°) verbunden. Nahtdicke ${l('a = ' + p.a + ' mm')}, Nahtlänge ${l('L = ' + p.L + ' mm')}. a) Wie gross ist der Nahtquerschnitt A einer Naht? b) Wie gross ist das Volumen V_S der Schweissnaht${p.n === 2 ? ' (beide Seiten)' : ''}?`,
    asks: (p) => [{ k: 'a) A', unit: 'mm²', v: R.aKehl(p.a) }, { k: 'b) V_S', unit: 'mm³', v: R.vNaht(R.aKehl(p.a), p.L, p.n) }],
    fehler: (p) => [
      { ask: 0, v: (p.a * p.a) / 2, msg: 'a ist die Höhe des Dreiecks, nicht der Schenkel. Grundlinie 2 · a, Höhe a: A = a².' },
      ...(p.n === 2 ? [{ ask: 1, v: R.vNaht(R.aKehl(p.a), p.L, 1), msg: 'Beidseitig = 2 Nähte: Volumen mal 2.' }] : []),
    ],
    tipps: () => ['Bei 90° ist das Dreieck gleichschenklig. a ist die Höhe auf die lange Seite.', 'x = a · tan 45° = a. A = 2 · x · a : 2 = a².', 'V_S = A · L (beidseitig mal 2).'],
    loesung: (p) => [
      eq('A = a² · tan(α/2)'),
      eq(`A = (${p.a} mm)² · tan 45° = ${mm2(R.aKehl(p.a))}`),
      eq(`V_S = ${p.n === 2 ? '2 · ' : ''}A · L = ${p.n === 2 ? '2 · ' : ''}${mm2(R.aKehl(p.a))} · ${p.L} mm = ${mm3(R.vNaht(R.aKehl(p.a), p.L, p.n))}`),
    ],
  }),

  task({
    id: 'fg15', karte: 'naht', stufe: 2, familie: 'rechnen', title: 'V-Naht: Querschnitt und Volumen', src: RB + '257',
    gen: erst({ a: 10, al: 60, s: 2, L: 780 }, () => ({ a: pick([6, 8, 10, 12, 15]), al: pick([50, 60, 70]), s: pick([1, 1.5, 2, 3]), L: pick([500, 650, 780, 900, 1200]) })),
    draw: (p) => B.nahtQuer({ art: 'V', t: p.a, s: p.s, alpha: p.al, lab: { t: `${p.a}`, s: fmt(p.s), alpha: `${p.al}°` } }),
    text: (p) => `Eine V-Naht hat die Nahtdicke ${l('t = ' + p.a + ' mm')} (gleich Blechdicke), den Öffnungswinkel α = ${p.al}° und den Spalt ${l('b = ' + fmt(p.s) + ' mm')}. Nahtlänge ${l('L = ' + p.L + ' mm')}. a) Nahtquerschnitt A? b) Volumen V_S der Naht?`,
    asks: (p) => [{ k: 'a) A', unit: 'mm²', v: R.aV(p.a, p.al, p.s) }, { k: 'b) V_S', unit: 'mm³', v: R.vNaht(R.aV(p.a, p.al, p.s), p.L) }],
    fehler: (p) => [
      { ask: 0, v: p.a * p.a * Math.tan((p.al * Math.PI) / 180) + p.a * p.s, msg: 'Mit tan α statt tan(α/2) gerechnet. Jede Flanke hat nur den halben Öffnungswinkel.' },
      { ask: 0, v: p.a * p.a * Math.tan((p.al * Math.PI) / 360), msg: 'Der Spalt fehlt: + t · b (Rechteck in der Mitte).' },
    ],
    tipps: () => ['Teile die Fläche: zwei Dreiecke (Flanken) und ein Rechteck (Spalt).', 'x = t · tan(α/2). Dreiecke zusammen: x · t = t² · tan(α/2). Rechteck: t · b.', 'A = t² · tan(α/2) + t · b, dann V_S = A · L.'],
    loesung: (p) => {
      const A = R.aV(p.a, p.al, p.s);
      return [
        eq('A = t² · tan(α/2) + t · b'),
        'Zeichen nach Tabellenbuch S. 402: Dicke t, Spalt b. Das Rechenbuch S. 257 schreibt Nahtdicke a und Spalt s.',
        eq(`A = (${p.a} mm)² · tan ${fmt(p.al / 2)}° + ${p.a} mm · ${fmt(p.s)} mm = ${fmt(A, 4)} mm²`),
        eq(`V_S = A · L = ${fmt(A, 4)} mm² · ${p.L} mm = ${mm3(R.vNaht(A, p.L))}`),
        ...(p.a === 10 && p.al === 60 && p.s === 2 && p.L === 780 ? ['Das Rechenbuch rechnet mit A = 77,7 mm² und erhält 60 606 mm³; ohne Zwischenrundung sind es 60 633 mm³ (S. 257).'] : []),
      ];
    },
  }),

  exaktBei(task({
    id: 'fg16', karte: 'naht', stufe: 3, familie: 'kette', title: 'Elektrodenbedarf aus dem Volumen', src: RB + '257',
    gen: erst({ VS: 80000, d: 5, l: 450 }, () => ({ VS: pick([24000, 36000, 45000, 60000, 80000, 95000]), d: pick([3.2, 4, 5]), l: pick([350, 450]) })),
    draw: (p) => B.elektrode({ d: fmt(p.d), l: `${p.l}` }),
    text: (p) => `Für eine Naht braucht es V_S = ${mm3(p.VS)} Schweissgut. Die Stabelektroden messen ${fmt(p.d)} × ${p.l} mm. a) Nutzbare Länge ℓ_E einer Elektrode? b) Nutzbares Volumen V_E einer Elektrode? c) Wie viele Elektroden Z braucht es?`,
    asks: (p) => [
      { k: 'a) ℓ_E', unit: 'mm', v: R.lE(p.l) },
      { k: 'b) V_E', unit: 'mm³', v: R.vE(p.d, p.l) },
      { k: 'c) Z', unit: 'Stück', v: R.aufrunden(R.zRoh(p.VS, R.vE(p.d, p.l))) },
    ],
    fehler: (p) => [
      { ask: 1, v: ((Math.PI * p.d * p.d) / 4) * p.l, msg: 'Mit der ganzen Länge gerechnet. Der Stummel von 30 mm bleibt in der Zange: ℓ_E = ℓ − 30 mm.' },
      ...(Math.floor(R.zRoh(p.VS, R.vE(p.d, p.l))) > 0 && Math.floor(R.zRoh(p.VS, R.vE(p.d, p.l))) !== R.aufrunden(R.zRoh(p.VS, R.vE(p.d, p.l))) ? [{ ask: 2, v: Math.floor(R.zRoh(p.VS, R.vE(p.d, p.l))), msg: 'Abgerundet. Mit dieser Anzahl fehlt Schweissgut: Elektroden immer aufrunden.' }] : []),
    ],
    tipps: () => ['Beim Einspannen geht ein Stummel von 30 mm verloren.', 'V_E = π · d² : 4 · ℓ_E', 'Z = V_S : V_E, dann auf ganze Elektroden aufrunden.'],
    loesung: (p) => {
      const VE = R.vE(p.d, p.l), z = R.zRoh(p.VS, VE);
      return [
        eq(`ℓ_E = ℓ − 30 mm = ${p.l} mm − 30 mm = ${R.lE(p.l)} mm`),
        eq(`V_E = π · d² : 4 · ℓ_E = π · (${fmt(p.d)} mm)² : 4 · ${R.lE(p.l)} mm = ${fmt(VE, 1)} mm³`),
        eq(`Z = V_S : V_E = ${mm3(p.VS)} : ${fmt(VE, 1)} mm³ = ${fmt(z, 2)} → ${R.aufrunden(z)} Elektroden`),
      ];
    },
  }), [0, 2]),

  task({
    id: 'fg17', karte: 'naht', stufe: 2, familie: 'rechnen', title: 'Elektrodenbedarf aus der Tabelle (V-Naht)', src: RB + '258',
    gen: erst({ a: 10, L: 0.78 }, () => ({ a: pick([4, 5, 6, 8, 10]), L: pick([0.6, 0.78, 1.2, 1.5, 2.4, 3.5]) })),
    draw: (p) => B.nahtQuer({ art: 'V', t: p.a, s: vRow(p.a).s, alpha: 60, lab: { t: `${p.a}`, s: fmt(vRow(p.a).s!), alpha: '60°' } }),
    text: (p) => {
      const z = vRow(p.a);
      return `V-Naht 60°, Nahtdicke ${l('t = ' + p.a + ' mm')}, Nahtlänge ${l('L = ' + fmt(p.L, 2) + ' m')}. Nach Tabelle (RB S. 258) gilt: ${z.lagen.map((g) => `${g.n} ${R.LAGE_NAME[g.art]}${g.n > 1 ? 'n' : ''} mit ${g.d}: z_s = ${fmt(g.zs)} Stück/m`).join('; ')}. z_s gilt für alle Lagen einer Art zusammen. Wie viele Elektroden brauchst du pro Lagenart (aufrunden)?`;
    },
    asks: (p) => vRow(p.a).lagen.map((g) => ({ k: `Z ${R.LAGE_NAME[g.art]} (${g.d})`, unit: 'Stück', v: R.aufrunden(R.zTab(p.L, g.zs)), exakt: true, d: 0 })),
    fehler: (p) => vRow(p.a).lagen.flatMap((g, i) => {
      const roh = R.zTab(p.L, g.zs), fl = Math.floor(roh);
      return fl > 0 && fl !== R.aufrunden(roh) ? [{ ask: i, v: fl, msg: 'Abgerundet. Elektroden immer aufrunden, sonst reicht es nicht.' }] : [];
    }),
    tipps: () => ['In der Tabelle steht pro Lagenart der spezifische Elektrodenbedarf z_s in Stück pro Meter. Er gilt für alle Lagen dieser Art zusammen.', 'Z = L · z_s mit L in m.', 'Jede Lagenart einzeln rechnen und aufrunden.'],
    loesung: (p) => ['Formel ohne Zahlen: ' + eq('Z = L · z_s'), ...vRow(p.a).lagen.map((g) => eq(`${R.LAGE_NAME[g.art]}: Z = ${fmt(p.L, 2)} m · ${fmt(g.zs)} Stück/m = ${fmt(R.zTab(p.L, g.zs), 2)} → ${R.aufrunden(R.zTab(p.L, g.zs))} Elektroden ${g.d}`))],
  }),

  task({
    id: 'fg18', karte: 'naht', stufe: 1, familie: 'rechnen', title: 'I-Naht: Volumen und Masse', src: RB + '259 Nr. 1',
    gen: erst({ s: 2.5, t: 3, L: 970 }, () => ({ s: pick([1.5, 2, 2.5, 3]), t: pick([2, 3, 4]), L: pick([600, 750, 970, 1200, 1500]) })),
    draw: (p) => B.nahtQuer({ art: 'I', t: p.t, s: p.s, lab: { t: `${p.t}`, s: fmt(p.s) } }),
    text: (p) => `Eine I-Naht hat den Spalt ${l('b = ' + fmt(p.s) + ' mm')} und die Dicke ${l('t = ' + p.t + ' mm')} (Bild), Nahtlänge ${l('L = ' + p.L + ' mm')}. a) Volumen V_S der Naht? b) Masse des Schweissguts (Stahl, ρ = 7,85 g/cm³)?`,
    asks: (p) => [{ k: 'a) V_S', unit: 'mm³', v: R.vNaht(R.aI(p.s, p.t), p.L) }, { k: 'b) m', unit: 'g', v: R.masse(R.vNaht(R.aI(p.s, p.t), p.L), RHO) }],
    fehler: (p) => [{ ask: 1, v: R.vNaht(R.aI(p.s, p.t), p.L) * RHO, msg: 'mm³ nicht in cm³ umgerechnet: 1 cm³ = 1000 mm³.' }],
    tipps: () => ['Der Querschnitt ist ein Rechteck.', 'V_S = b · t · L', 'm = V · ρ mit V in cm³ (durch 1000).'],
    loesung: (p) => {
      const V = R.vNaht(R.aI(p.s, p.t), p.L);
      return [eq(`V_S = b · t · L = ${fmt(p.s)} mm · ${p.t} mm · ${p.L} mm = ${mm3(V)}`), eq(`m = V · ρ = ${fmt(V / 1000, 3)} cm³ · 7,85 g/cm³ = ${fmt(R.masse(V, RHO))} g`)];
    },
  }),

  task({
    id: 'fg19', karte: 'naht', stufe: 3, familie: 'kette', title: 'Kreisring auf Getriebegehäuse', src: RB + '259 Nr. 5',
    gen: erst({ D: 250, d: 150, a: 8 }, () => ({ D: pick([200, 220, 250, 280, 320]), d: pick([100, 120, 150]), a: pick([5, 6, 8, 10]) })),
    draw: (p) => B.kreisring({ D: `${p.D}`, d: `${p.d}`, a: `${p.a}` }),
    text: (p) => {
      const z = kRow(p.a);
      return `Ein Kreisring (${l('D = ' + p.D + ' mm')}, ${l('d = ' + p.d + ' mm')}) wird innen und aussen umlaufend mit Kehlnähten ${l('a = ' + p.a + ' mm')} angeschweisst. Tabelle RB S. 258 für a = ${p.a} mm: ${z.lagen.map((g) => `${g.n} ${R.LAGE_NAME[g.art]}${g.n > 1 ? 'n' : ''} ${g.d}, z_s = ${fmt(g.zs)} Stück/m`).join('; ')} (z_s für alle Lagen einer Art zusammen); Nahtmasse gesamt ${z.mGes} g/m. a) Nahtlänge L? b) Masse des Schweissguts? c) Elektrodenbedarf pro Elektrodensorte (aufrunden)?`;
    },
    asks: (p) => {
      const L = Math.PI * (p.D + p.d), z = kRow(p.a);
      return [
        { k: 'a) L', unit: 'mm', v: L },
        { k: 'b) m', unit: 'g', v: (L / 1000) * z.mGes },
        ...z.lagen.map((g) => ({ k: `c) Z ${g.d}`, unit: 'Stück', v: R.aufrunden(R.zTab(L / 1000, g.zs)), exakt: true, d: 0 })),
      ];
    },
    fehler: (p) => [{ ask: 0, v: Math.PI * p.D, msg: 'Nur aussen gerechnet. Der Ring wird innen und aussen verschweisst: L = π · (D + d).' }],
    tipps: () => ['Zwei Kreise: aussen π · D, innen π · d.', 'm = L · Nahtmasse aus der Tabelle (L in m).', 'Z = L · z_s pro Elektrodensorte, aufrunden.'],
    loesung: (p) => {
      const L = Math.PI * (p.D + p.d), z = kRow(p.a);
      return [
        eq(`L = π · (D + d) = π · (${p.D} mm + ${p.d} mm) = ${fmt(L)} mm`),
        eq(`m = L · m' = ${fmt(L / 1000, 4)} m · ${z.mGes} g/m = ${fmt((L / 1000) * z.mGes)} g`),
        ...z.lagen.map((g) => eq(`Z = L · z_s = ${fmt(L / 1000, 4)} m · ${fmt(g.zs)} Stück/m = ${fmt(R.zTab(L / 1000, g.zs), 2)} → ${R.aufrunden(R.zTab(L / 1000, g.zs))} Elektroden ${g.d}`)),
      ];
    },
  }),

  exaktBei(task({
    id: 'fg20', karte: 'naht', stufe: 3, familie: 'kette', title: 'Absperrgitter: Stäbe, Nahtlänge, Masse', src: RB + '259 Nr. 6',
    gen: erst({ n: 88 }, () => ({ n: pick([40, 52, 64, 75, 88, 100]) })),
    draw: () => B.gitter(),
    text: (p) => `Ein Absperrgitter ist ${l(fmt((300 + p.n * 40 + (p.n - 1) * 140) / 1000, 2) + ' m')} lang. Füllstäbe Hohlprofil 60 × 40 × 4 (40 mm in Längsrichtung) werden ringsum mit Kehlnähten a = 4 mm angeschweisst. Randabstand je 150 mm, lichter Stababstand 140 mm. a) Anzahl Stäbe? b) Gesamte Nahtlänge in m? c) Nahtmasse (Tabelle: a = 4 mm → 140 g/m) in kg?`,
    asks: (p) => [{ k: 'a) n', unit: 'Stäbe', v: p.n }, { k: 'b) L', unit: 'm', v: (p.n * 2 * (60 + 40)) / 1000 }, { k: 'c) m', unit: 'kg', v: ((p.n * 200) / 1000) * 0.14 }],
    fehler: (p) => [{ ask: 0, v: p.n - 1, msg: 'Zaunpfahl-Fehler: Bei n Stäben gibt es n − 1 Lücken. Rechne Länge − 2 · 150 + 140, dann durch (40 + 140).' }],
    tipps: () => ['Länge = 2 · Randabstand + n · Stabbreite + (n − 1) · Lücke.', 'n = (Länge − 300 mm + 140 mm) : (40 mm + 140 mm)', 'Naht pro Stab = Umfang 2 · (60 + 40) mm = 200 mm.'],
    loesung: (p) => {
      const Lg = 300 + p.n * 40 + (p.n - 1) * 140;
      return [
        eq(`n = (Länge − 2 · 150 mm + 140 mm) : (40 mm + 140 mm) = (${fmt(Lg)} mm − 300 mm + 140 mm) : 180 mm = ${p.n}`),
        eq(`L = n · 2 · (60 mm + 40 mm) = ${p.n} · 200 mm = ${fmt(p.n * 200)} mm = ${fmt(p.n * 0.2, 2)} m`),
        eq(`m = L · m' = ${fmt(p.n * 0.2, 2)} m · 140 g/m = ${fmt(p.n * 0.2 * 140)} g = ${fmt(p.n * 0.2 * 0.14, 2)} kg`),
      ];
    },
  }), [0]),

  task({
    id: 'fg21', karte: 'naht', stufe: 3, familie: 'waswaere', knobel: true, title: 'X-Naht statt V-Naht: wie viel Schweissgut gespart?', src: RB + '259 Nr. 8',
    gen: () => ({ t: pick([12, 16, 20, 24, 30]), al: pick([50, 60]), s: 2 }),
    draw: (p) => B.nahtQuer({ art: 'X', t: p.t, s: p.s, alpha: p.al, lab: { t: `${p.t}`, s: '2', alpha: `${p.al}°` } }),
    text: (p) => `Ein Blech ${l('t = ' + p.t + ' mm')} wird stumpf geschweisst, Spalt ${l('b = 2 mm')}, Öffnungswinkel ${p.al}°. Variante 1: V-Naht über die ganze Dicke. Variante 2: X-Naht (Doppel-V), jede Hälfte ${l(fmt(p.t / 2) + ' mm')} hoch. a) Querschnitt der V-Naht? b) Querschnitt der X-Naht? c) Wie viel Prozent Schweissgut spart die X-Naht?`,
    asks: (p) => {
      const AV = R.aV(p.t, p.al, p.s), AX = R.aX(p.t, p.al, p.s);
      return [{ k: 'a) A_V', unit: 'mm²', v: AV }, { k: 'b) A_X', unit: 'mm²', v: AX }, { k: 'c) Ersparnis', unit: '%', v: (100 * (AV - AX)) / AV }];
    },
    fehler: (p) => [{ ask: 1, v: R.aV(p.t / 2, p.al, p.s), msg: 'Nur eine Hälfte gerechnet. Die X-Naht hat oben und unten je ein V mit Höhe t/2.' }],
    tipps: () => ['V-Naht: A = t² · tan(α/2) + t · b.', 'X-Naht: zwei Dreieckspaare mit Höhe t/2, also 2 · (t/2)² · tan(α/2), dazu einmal t · b.', 'Ersparnis = (A_V − A_X) : A_V · 100 %.'],
    loesung: (p) => {
      const AV = R.aV(p.t, p.al, p.s), AX = R.aX(p.t, p.al, p.s), tg = fmt(Math.tan((p.al * Math.PI) / 360), 5);
      return [
        eq('A_X = 2 · (t/2)² · tan(α/2) + t · b'),
        eq(`A_V = t² · tan(α/2) + t · b = ${p.t}² · ${tg} + ${p.t} · 2 = ${fmt(AV, 2)} mm²`),
        eq(`A_X = 2 · ${fmt(p.t / 2)}² · ${tg} + ${p.t} · 2 = ${fmt(AX, 2)} mm²`),
        eq(`Ersparnis = (${fmt(AV, 2)} − ${fmt(AX, 2)}) : ${fmt(AV, 2)} · 100 % = ${fmt((100 * (AV - AX)) / AV)} %`),
        'Die Flankenfläche halbiert sich fast. Dafür muss man von beiden Seiten schweissen. Weniger Schweissgut heisst auch weniger Verzug.',
      ];
    },
  }),

  task({
    id: 'fg22', karte: 'naht', stufe: 2, familie: 'fehler', title: 'Fehler finden: V-Naht und Elektroden', src: RB + '257',
    gen: () => ({ a: pick([8, 10, 12]), al: 60, s: 2, L: pick([600, 800, 1000]), fz: pick([2, 3, 4]), o: o3() }),
    draw: (p) => B.nahtQuer({ art: 'V', t: p.a, s: p.s, alpha: p.al, lab: { t: `${p.a}`, s: '2', alpha: '60°' } }),
    text: (p) => {
      const A = R.aV(p.a, p.al, p.s), Af = p.fz === 2 ? p.a * p.a * Math.tan(Math.PI / 3) + p.a * p.s : A;
      const V = R.vNaht(Af, p.L), VE = R.vE(4, 450), z = V / VE;
      const zeilen = [
        `Zeile 1: A = t² · tan(α/2) + t · b`,
        p.fz === 2 ? `Zeile 2: A = ${p.a}² · tan 60° + ${p.a} · 2 = ${fmt(Af)} mm²` : `Zeile 2: A = ${p.a}² · tan 30° + ${p.a} · 2 = ${fmt(A)} mm²`,
        p.fz === 3 ? `Zeile 3: V_E = π · 4² : 4 · 450 = ${fmt(R.vE(4, 480))} mm³` : `Zeile 3: V_E = π · 4² : 4 · 420 = ${fmt(VE)} mm³`,
        p.fz === 4 ? `Zeile 4: Z = ${fmt(V)} : ${fmt(VE)} = ${fmt(z, 2)} → ${Math.floor(z)} Elektroden` : `Zeile 4: Z = ${fmt(V)} : ${p.fz === 3 ? fmt(R.vE(4, 480)) : fmt(VE)} = ${fmt(p.fz === 3 ? V / R.vE(4, 480) : z, 2)} → ${R.aufrunden(p.fz === 3 ? V / R.vE(4, 480) : z)} Elektroden`,
      ];
      return `Lena rechnet den Elektrodenbedarf für eine V-Naht t = ${p.a} mm, α = 60°, b = 2 mm, L = ${p.L} mm (V_S = A · L = ${fmt(V)} mm³), Elektroden 4 × 450 mm:<br>${zeilen.join('<br>')}<br>In welcher Zeile steckt der Fehler?`;
    },
    asks: (p) => {
      const opts = ['Zeile 1', 'Zeile 2', 'Zeile 3', 'Zeile 4'];
      return [wahl('Fehler in', p.o[0], opts[p.fz - 1], opts.filter((_, i) => i !== p.fz - 1).map((x) => [x, x === 'Zeile 1' ? 'Zeile 1 ist die Formel aus dem Rechenbuch.' : `${x} ist richtig gerechnet.`] as [string, string]))];
    },
    tipps: () => ['Prüfe Winkel, Elektrodenlänge und Rundung.', 'Flanke: halber Öffnungswinkel. Stummelverlust: 30 mm.', 'Z wird immer aufgerundet.'],
    loesung: (p) => [{ 2: 'Zeile 2: Es gehört tan(α/2) = tan 30° hinein, nicht tan 60°.', 3: 'Zeile 3: Die nutzbare Länge ist ℓ_E = 450 mm − 30 mm = 420 mm.', 4: 'Zeile 4: Abrunden ergibt zu wenig Elektroden. Immer aufrunden.' }[p.fz] ?? '', 'Formel ohne Zahlen: ' + eq('Z = V_S : V_E')],
  }),

  task({
    id: 'fg23', karte: 'naht', stufe: 2, familie: 'schaetzen', title: 'Kopfrechnen: 1 m Kehlnaht wiegt …', src: RB + '258',
    gen: () => ({ a: pick([4, 6, 10, 12]), o: o3() }),
    draw: (p) => B.nahtQuer({ art: 'kehl', a: p.a, lab: { a: `a${p.a}` } }),
    text: (p) => `Schätze im Kopf: 1 m Kehlnaht mit a = ${p.a} mm. Querschnitt A = a², Dichte Stahl rund 8 g/cm³. a) Wie viel Gramm Schweissgut sind das ungefähr? b) Die Tabelle (RB S. 258) nennt ${kRow(p.a).mGes} g/m. Warum ist der Tabellenwert grösser?`,
    asks: (p) => [
      { k: 'a) m ≈', unit: 'g', v: p.a * p.a * 8, tol: 0.06 },
      wahl('b) Grund', p.o[0], 'Naht wird gewölbt, nicht flach', [['Stahl ist schwerer als 8 g/cm³', 'Stahl hat 7,85 g/cm³, also eher weniger.'], ['Elektrodenstummel sind mitgezählt', 'Stummel zählen beim Elektrodenbedarf, nicht bei der Nahtmasse.']]),
    ],
    fehler: (p) => [{ ask: 0, v: (p.a * p.a * 8) / 2, msg: 'A = a², nicht a² : 2. a ist die Dreieckshöhe.' }],
    tipps: () => ['1 m = 1000 mm. A · 1000 mm in mm³, durch 1000 gibt cm³.', `So einfach: A in mm² ergibt gleich viele cm³ pro Meter.`, 'cm³ mal 8 g/cm³.'],
    loesung: (p) => [eq(`m = A · L · ρ ≈ ${p.a * p.a} mm² · 1000 mm · 8 g/cm³ = ${p.a * p.a} cm³ · 8 g/cm³ ≈ ${p.a * p.a * 8} g`), `Die Tabelle nennt ${kRow(p.a).mGes} g/m: Echte Nähte haben eine Überhöhung (Wölbung) und eine Wurzelüberhöhung.`],
  }),
];

// ============================================================================================
// Lernkarte «gas»: Gasflaschen, Kennfarben, Vorrat
// ============================================================================================
const GAS_IDS = Object.keys(R.GASE) as R.GasId[];
const GAS_VERWANDT: Record<R.GasId, R.GasId[]> = {
  sauerstoff: ['stickstoff', 'co2', 'argon'], acetylen: ['helium', 'wasserstoff', 'sauerstoff'], wasserstoff: ['acetylen', 'helium', 'arco2'],
  argon: ['arco2', 'helium', 'stickstoff'], helium: ['acetylen', 'argon', 'co2'], arco2: ['argon', 'co2', 'helium'], co2: ['arco2', 'stickstoff', 'argon'], stickstoff: ['sauerstoff', 'argon', 'co2'],
};
const GAS_RICHTIG = [
  'Sauerstoff-Armaturen frei von Öl und Fett halten.',
  'Acetylenflaschen gegen Umfallen sichern.',
  'Transport nur mit Schutzkappe, Druckminderer abgeschraubt.',
  'Arbeitsdruck Sauerstoff beim Gasschweissen: 2,5 bar.',
  'Die Schulterfarbe dient zum Erkennen im Notfall.',
];
const GAS_FALSCH: [string, string][] = [
  ['Mit Sauerstoff aus der Flasche darf man Räume lüften.', 'Falsch: Sauerstoff aus der Flasche nie zum Lüften verwenden, Brandgefahr (FK S. 257).'],
  ['Sauerstoff-Gewinde vor dem Anschliessen leicht einfetten.', 'Falsch: Sauerstoff reagiert mit Öl und Fett explosionsartig (FK S. 256).'],
  ['Acetylen stellt man auf 2,5 bar Arbeitsdruck ein.', 'Falsch: Acetylen nur 0,25 bis 0,5 bar; 2,5 bar gilt für Sauerstoff.'],
  ['Verbindlich ist die Farbe des Flaschenmantels.', 'Falsch: Verbindlich ist der Gefahrgutaufkleber; die Schulterfarbe hilft im Notfall, der Mantel ist nicht genormt (TB S. 400, 406).'],
];

const gas: Task[] = [
  task({
    id: 'fg24', karte: 'gas', stufe: 1, familie: 'bild', title: 'Welches Gas ist in der Flasche?', src: TB + '400, 407',
    gen: () => ({ g: pick(GAS_IDS), o: o3() }),
    draw: (p) => B.flaschen({ gase: [p.g], frage: true }),
    loesungsbild: (p) => B.flaschen({ gase: [p.g] }),
    text: (p) => `Die Flasche hat eine <b>${R.GASE[p.g].schulter}e</b> Schulter${R.GASE[p.g].mantel !== R.GASE[p.g].schulter ? ' und einen grauen Mantel' : ''}. Welches Gas ist darin (Kennzeichnung nach DIN EN 1089-3)?`,
    asks: (p) => [
      wahl('a) Gas', p.o[0], R.GASE[p.g].name, GAS_VERWANDT[p.g].map((g) => [R.GASE[g].name, `${R.GASE[g].name}: Schulter ${R.GASE[g].schulter}.`] as [string, string])),
      R.GASE[p.g].brennbar
        ? wahl('b) Brennbar?', p.o[1], 'ja, brennbar', [['nein, nicht brennbar', `${R.GASE[p.g].name} ist ein brennbares Gas.`]])
        : wahl('b) Brennbar?', p.o[1], 'nein, nicht brennbar', [['ja, brennbar', `${R.GASE[p.g].name} brennt nicht.${p.g === 'sauerstoff' ? ' Aber Sauerstoff fördert jeden Brand stark (brandfördernd).' : ''}`]]),
    ],
    tipps: () => ['Tabellenbuch S. 400 und 407: Farbe der Flaschenschulter.', 'weiss Sauerstoff, kastanienbraun Acetylen, rot Wasserstoff, dunkelgrün Argon, braun Helium, schwarz Stickstoff, grau CO₂.', 'leuchtend grün: Argon-CO₂-Gemisch (inertes Schweissschutzgas).'],
    loesung: (p) => [`Schulter ${R.GASE[p.g].schulter}: <b>${R.GASE[p.g].name}</b>. Früher: ${R.GASE[p.g].bisher}.`, `Fülldruck z. B. ${R.GASE[p.g].p[1]} bar, Füllmenge ${R.GASE[p.g].menge[1]} bei ${R.GASE[p.g].V[1]} l (TB S. 400).`],
  }),

  task({
    id: 'fg25', karte: 'gas', stufe: 1, familie: 'umgekehrt', title: 'Welche Farbe hat die Schulter?', src: TB + '400, 407',
    gen: () => ({ g: pick(GAS_IDS), o: o3() }),
    draw: (p) => B.flaschen({ gase: [p.g], schulterFrage: true }),
    text: (p) => `Du holst eine Flasche <b>${R.GASE[p.g].name}</b> aus dem Gaslager. Welche Farbe hat die Flaschenschulter nach DIN EN 1089-3?`,
    asks: (p) => {
      const farben = [...new Set(GAS_IDS.map((g) => R.GASE[g].schulter))].filter((c) => c !== R.GASE[p.g].schulter);
      const nah = [...new Set([...GAS_VERWANDT[p.g].map((g) => R.GASE[g].schulter), ...farben])].filter((c) => c !== R.GASE[p.g].schulter).slice(0, 3);
      return [wahl('Schulterfarbe', p.o[0], R.GASE[p.g].schulter, nah.map((c) => [c, `${c}: ${GAS_IDS.filter((g) => R.GASE[g].schulter === c).map((g) => R.GASE[g].name).join(', ')}.`] as [string, string]))];
    },
    tipps: () => ['Nur die Schulter ist genormt, der Mantel nicht.', 'Brennbare Gase: Acetylen kastanienbraun, Wasserstoff rot.', 'Inerte Gase: Argon dunkelgrün, Helium braun, Gemisch Ar-CO₂ leuchtend grün.'],
    loesung: (p) => [`${R.GASE[p.g].name}: Schulter <b>${R.GASE[p.g].schulter}</b> (früher ${R.GASE[p.g].bisher}).`, `Mantel: ${R.GASE[p.g].mantel} (nicht genormt). Verbindlich ist der Gefahrgutaufkleber (TB S. 406).`],
    loesungsbild: (p) => B.flaschen({ gase: [p.g] }),
  }),

  task({
    id: 'fg26', karte: 'gas', stufe: 2, familie: 'rechnen', title: 'Schutzgasvorrat und Schweisszeit', src: TB + '400, 402',
    gen: erst({ g: 'arco2' as R.GasId, V: 50, p: 200, Q: 15 }, () => {
      const g = pick(['argon', 'arco2', 'helium'] as R.GasId[]);
      const i = pick([0, 1]);
      return { g, V: R.GASE[g].V[i], p: R.GASE[g].p[i], Q: pick([10, 12, 15, 18]) };
    }),
    draw: (p) => B.flaschen({ gase: [p.g], manometer: `${p.p} bar` }),
    text: (p) => `Eine volle ${R.GASE[p.g].name}-Flasche hat ${l('V = ' + p.V + ' l')} Inhalt und ${p.p} bar Fülldruck. Der Schweissbrenner braucht ${p.Q} l/min Schutzgas. a) Wie viele Liter Gas (bei Umgebungsdruck) sind in der Flasche? b) Wie lange reicht das in Stunden? Rechne vereinfacht V_Gas = V · p.`,
    asks: (p) => [{ k: 'a) V_Gas', unit: 'l', v: R.gasVorrat(p.V, p.p) }, { k: 'b) t', unit: 'h', v: R.brenndauer(R.gasVorrat(p.V, p.p), p.Q) / 60 }],
    fehler: (p) => [{ ask: 1, v: R.brenndauer(R.gasVorrat(p.V, p.p), p.Q), msg: 'Das sind Minuten. Durch 60 für Stunden.' }],
    tipps: () => ['Gesetz von Boyle-Mariotte: p_1 · V_1 = p_2 · V_2 (TB S. 40).', `V_Gas = V · p = Flaschenvolumen mal Druck in bar.`, 't = V_Gas : Q, dann min in h.'],
    loesung: (p) => [
      eq('V_Gas = V · p'),
      eq(`V_Gas = ${p.V} l · ${p.p} = ${fmt(R.gasVorrat(p.V, p.p))} l = ${fmt(R.gasVorrat(p.V, p.p) / 1000, 1)} m³`),
      eq(`t = V_Gas : Q = ${fmt(R.gasVorrat(p.V, p.p))} l : ${p.Q} l/min = ${fmt(R.brenndauer(R.gasVorrat(p.V, p.p), p.Q))} min = ${fmt(R.brenndauer(R.gasVorrat(p.V, p.p), p.Q) / 60)} h`),
      `Kontrolle mit TB S. 400: ${p.V} l bei ${p.p} bar gibt ${R.GASE[p.g].menge[R.GASE[p.g].V.indexOf(p.V)]}.`,
    ],
  }),

  task({
    id: 'fg27', karte: 'gas', stufe: 2, familie: 'umgekehrt', title: 'Was zeigt das Manometer nach der Schicht?', src: TB + '400, 402',
    gen: () => ({ V: pick([20, 50]), p0: 200, Q: pick([10, 12, 15]), t: pick([60, 90, 120, 180, 240]) }),
    draw: (p) => B.flaschen({ gase: ['arco2'], manometer: `${p.p0} bar → ?` }),
    text: (p) => `Eine Flasche Argon-CO₂-Gemisch (${l(p.V + ' l')}) zeigt am Morgen ${p.p0} bar. Du schweisst ${p.t} min mit ${p.Q} l/min Schutzgas. Welchen Druck zeigt das Inhaltsmanometer danach (vereinfacht, Temperatur gleich)?`,
    asks: (p) => [{ k: 'p', unit: 'bar', v: p.p0 - (p.Q * p.t) / p.V }],
    fehler: (p) => [{ ask: 0, v: (p.Q * p.t) / p.V, msg: 'Das ist der Druckabfall. Er wird vom Anfangsdruck abgezogen.' }],
    tipps: () => ['Verbrauchtes Gas: Q · t in Litern.', 'Druckabfall Δp = Q · t : V (V = Flascheninhalt).', 'p = p_0 − Δp'],
    loesung: (p) => [
      eq('Δp = Q · t : V'),
      eq(`Δp = ${p.Q} l/min · ${p.t} min : ${p.V} l = ${fmt((p.Q * p.t) / p.V)} bar`),
      eq(`p = p_0 − Δp = ${p.p0} bar − ${fmt((p.Q * p.t) / p.V)} bar = ${fmt(p.p0 - (p.Q * p.t) / p.V)} bar`),
      'Bei Acetylen geht das nicht: Es ist in der Flasche gelöst. Man wiegt die Flasche (Füllmenge in kg, TB S. 400).',
    ],
  }),

  task({
    id: 'fg28', karte: 'gas', stufe: 2, familie: 'fehler', title: 'Fehler finden: Regeln für Gasflaschen', src: FK + '256–257, ' + TB + '406',
    gen: () => ({ falsch: pick(GAS_FALSCH), wahr: ziehe(GAS_RICHTIG, 3), o: o3() }),
    draw: () => B.flaschen({ gase: ['sauerstoff', 'acetylen'] }),
    text: () => 'Vier Aussagen zum Umgang mit Gasflaschen. Genau eine ist falsch und gefährlich. Welche?',
    asks: (p) => [falscheAussage('Falsche Aussage', p.o[0], p.falsch, p.wahr)],
    tipps: () => ['Sauerstoff und Fett: Explosion.', 'Acetylen: 0,25 bis 0,5 bar, gegen Umfallen sichern.', 'Verbindlich ist der Gefahrgutaufkleber, die Schulterfarbe hilft im Notfall.'],
    loesung: (p) => [`Falsch: «${p.falsch[0]}»`, p.falsch[1]],
  }),

  task({
    id: 'fg29', karte: 'gas', stufe: 1, familie: 'bild', title: 'Kennzeichenregel: Farbe zeigt die Gefahr', src: TB + '406',
    gen: () => ({ i: Math.floor(Math.random() * 4), o: o3() }),
    draw: (p) => B.kennregel({ frage: p.i }),
    text: (p) => `Für Gase ohne eigene Farbe gilt die allgemeine Kennzeichenregel. Welche Eigenschaft zeigt eine <b>${R.REGEL[p.i].farbe}e</b> Schulter?`,
    asks: (p) => [wahl('Eigenschaft', p.o[0], R.REGEL[p.i].eig, R.REGEL.filter((_, j) => j !== p.i).map((r) => [r.eig, `${r.eig}: Schulter ${r.farbe} (z. B. ${r.bsp}).`] as [string, string]))],
    tipps: () => ['Die Farben gehen von grosser zu kleiner Gefahr.', 'gelb → rot → hellblau → leuchtend grün.', 'giftig, entzündbar, oxidierend, inert.'],
    loesung: (p) => [`${R.REGEL[p.i].farbe}: <b>${R.REGEL[p.i].eig}</b>, z. B. ${R.REGEL[p.i].bsp} (TB S. 406).`, 'Hat ein Gas mehrere Gefahren, zeigt die Schulter die Hauptgefahr.'],
  }),
];

// ============================================================================================
// Lernkarte «loeten»
// ============================================================================================
const LOTE = [
  { k: 'S-Sn63Pb37', T: 183, wo: 'Elektronik' },
  { k: 'S-Pb60Sn40', T: 238, wo: 'Feinblechpackungen' },
  { k: 'S-Pb98Sn2', T: 325, wo: 'Kühlerbau' },
  { k: 'B-Ag44CuZn-675/735', T: 730, wo: 'Stahl, Kupfer' },
  { k: 'B-Cu60Zn(Si)-875/895', T: 900, wo: 'Stahl, Temperguss' },
  { k: 'B-Ni92SiB-980/1040', T: 1030, wo: 'Nickel, Stahl' },
];
const LOT_OPTS = ['Weichlöten', 'Hartlöten', 'Hochtemperaturlöten'];
const lotWhy = (o: string) => ({ Weichlöten: 'Weichlöten: Arbeitstemperatur unter 450 °C.', Hartlöten: 'Hartlöten: Arbeitstemperatur über 450 °C.', Hochtemperaturlöten: 'Hochtemperaturlöten: über 900 °C, unter Schutzgas oder Vakuum.' }[o] ?? '');

const loeten: Task[] = [
  task({
    id: 'fg30', karte: 'loeten', stufe: 1, familie: 'begruenden', title: 'Weich, hart oder Hochtemperatur?', src: FK + '244, ' + TB + '408–410',
    gen: () => ({ i: Math.floor(Math.random() * LOTE.length), o: o3() }),
    text: (p) => `Ein Lot hat die Arbeitstemperatur <b>${LOTE[p.i].T} °C</b> (Verwendung: ${LOTE[p.i].wo}). a) Welches Lötverfahren ist das? b) Mit welchem Buchstaben beginnt das Kurzzeichen des Lotes?`,
    asks: (p) => {
      const art = R.lotArt(LOTE[p.i].T);
      const buch = LOTE[p.i].k[0];
      return [
        wahl('a) Verfahren', p.o[0], art, LOT_OPTS.filter((x) => x !== art).map((x) => [x, lotWhy(x)] as [string, string])),
        wahl('b) Kennbuchstabe', p.o[1], buch === 'S' ? 'S (soldering, weich)' : 'B (brazing, hart)', [[buch === 'S' ? 'B (brazing, hart)' : 'S (soldering, weich)', 'Der Buchstabe passt nicht zur Arbeitstemperatur (NA S. 194).'], ['L (Lot allgemein)', 'L war die alte Schreibweise (z. B. L-Sn63Pb); heute S oder B.']]),
      ];
    },
    tipps: () => ['Grenzen: 450 °C und 900 °C.', 'S = Weichlot (soldering), B = Hartlot (brazing).', 'Hochtemperaturlote haben ebenfalls B.'],
    loesung: (p) => [`${LOTE[p.i].T} °C: <b>${R.lotArt(LOTE[p.i].T)}</b>. Beispiel: ${LOTE[p.i].k}.`, 'Weichlöten unter 450 °C, Hartlöten über 450 °C, Hochtemperaturlöten über 900 °C (FK S. 244, TB S. 410).'],
  }),

  task({
    id: 'fg31', karte: 'loeten', stufe: 2, familie: 'rechnen', title: 'Lötspalt prüfen', src: FK + '243, 247, ' + TB + '410',
    gen: erst({ d: 12, dd: 0.2, o: o3() }, () => ({ d: pick([10, 12, 15, 18, 22]), dd: pick([0.06, 0.1, 0.2, 0.3, 0.4, 0.6, 0.8]), o: o3() })),
    draw: () => B.kapillar({ namen: true }),
    text: (p) => `Ein Stahlrohr ⌀${p.d} mm wird in eine Buchse mit der Bohrung ⌀${fmt(p.d + p.dd, 2)} mm hartgelötet. a) Wie breit ist der Lötspalt? b) Ist das gut (Richtwert 0,05 … 0,2 mm)?`,
    asks: (p) => {
      const s = R.spalt(p.d + p.dd, p.d);
      const ok = s >= R.SPALT_MIN && s <= R.SPALT_MAX, eng = s < R.SPALT_MIN;
      const opts: [string, string][] = [['gut, im Richtwert', 'Liegt nicht zwischen 0,05 und 0,2 mm.'], ['zu eng', 'Zu eng heisst unter 0,05 mm: zu wenig Platz für Flussmittel.'], ['zu breit, Lötfuge', 'Zu breit heisst über 0,2 mm: Die Kapillarwirkung zieht das Lot nicht mehr hinein.']];
      const r = ok ? 0 : eng ? 1 : 2;
      return [{ k: 'a) Spalt', unit: 'mm', v: s, d: 3 }, wahl('b) Beurteilung', p.o[0], opts[r][0], opts.filter((_, j) => j !== r))];
    },
    fehler: (p) => [{ ask: 0, v: p.dd, msg: 'Das ist der Durchmesserunterschied. Der Spalt ist auf jeder Seite nur halb so breit.' }],
    tipps: () => ['Der Durchmesserunterschied verteilt sich auf zwei Seiten.', 's = (D − d) : 2', 'Richtwert 0,05 bis 0,2 mm. Über 0,25 mm: Lötfuge.'],
    loesung: (p) => {
      const s = R.spalt(p.d + p.dd, p.d);
      return [eq(`s = (D − d) : 2 = (${fmt(p.d + p.dd, 2)} mm − ${p.d} mm) : 2 = ${fmt(s, 3)} mm`), s < R.SPALT_MIN ? 'Unter 0,05 mm: zu eng, zu wenig Flussmittel, der Spalt füllt sich schlecht.' : s <= R.SPALT_MAX ? 'Zwischen 0,05 und 0,2 mm: gut. Die Kapillarwirkung zieht das Lot hinein.' : 'Über 0,2 mm: zu breit (Lötfuge). Die Kapillarwirkung reicht nicht.', 'Beispiel Fachkunde S. 247: 0,2 mm Unterschied → 0,1 mm Lötspalt.'];
    },
  }),

  task({
    id: 'fg32', karte: 'loeten', stufe: 2, familie: 'rechnen', title: 'Scherspannung in der Lötnaht', src: RB + '289 Nr. 4',
    gen: erst({ F: 5000, b: 10, l: 15, o: o3() }, () => ({ F: pick([2000, 3000, 4000, 5000, 6000, 8000]), b: pick([10, 12, 15, 20, 25]), l: pick([8, 10, 12, 15, 20]), o: o3() })),
    draw: (p) => B.ueberlapp({ art: 'loeten', F: `F = ${fmt(p.F)} N`, F2: 'F′', l: `${p.l}`, b: `${p.b}` }),
    text: (p) => `Zwei Bleche sind überlappt hartgelötet und werden mit ${f('F = ' + fmt(p.F) + ' N')} auf Zug belastet. Lötfläche ${l('b = ' + p.b + ' mm')} breit, Überlappung ${l('l_ü = ' + p.l + ' mm')}. a) Welche Scherspannung τ entsteht in der Lötnaht? b) Rechnet man mit F oder mit 2 · F?`,
    asks: (p) => [
      { k: 'a) τ', unit: 'N/mm²', v: R.tau(p.F, p.b, p.l) },
      wahl('b) Kraft', p.o[0], 'mit F, F′ ist die Gegenkraft', [['mit 2 · F, beide Kräfte zählen', 'F′ ist nur die Gegenkraft, die das Gleichgewicht hält. Die Naht trägt F.'], ['mit F : 2, zwei Bleche teilen', 'Die ganze Kraft geht durch die eine Lötfläche.']]),
    ],
    fehler: (p) => [{ ask: 0, v: R.tau(2 * p.F, p.b, p.l), msg: 'Mit 2 · F gerechnet. F′ ist nur die Gegenkraft, die Naht trägt F.' }],
    tipps: () => ['Die Lötfläche wird auf Abscherung beansprucht.', 'A = b · l_ü', 'τ = F : A'],
    loesung: (p) => [eq('τ = F : (b · l_ü)'), eq(`τ = ${fmt(p.F)} N : (${p.b} mm · ${p.l} mm) = ${fmt(R.tau(p.F, p.b, p.l))} N/mm²`), 'F und F′ sind Kraft und Gegenkraft (Gleichgewicht). Die Naht überträgt nur F.'],
  }),

  task({
    id: 'fg33', karte: 'loeten', stufe: 3, familie: 'umgekehrt', title: 'Wie lang muss die Lötüberlappung sein?', src: TB + '410',
    gen: () => ({ F: pick([1500, 2000, 2400, 3000, 4000]), b: pick([20, 25, 30, 40]), tz: pick([20, 25, 30, 40]), s: pick([1, 1.5, 2, 3]), o: o3() }),
    draw: (p) => B.ueberlapp({ art: 'loeten', F: `${fmt(p.F)} N`, l: 'l_ü = ?', b: `${p.b}`, s: `${fmt(p.s)}` }),
    text: (p) => `Zwei Bleche ${l('s = ' + fmt(p.s) + ' mm')} sollen überlappt hartgelötet werden. Kraft ${f('F = ' + fmt(p.F) + ' N')}, Breite ${l('b = ' + p.b + ' mm')}, zulässige Scherspannung der Lötnaht τ_zul = ${p.tz} N/mm². a) Welche Überlappung l_ü braucht es? b) Lässt sich das zuverlässig löten (Regel TB: l_ü max ≈ 5 · s)?`,
    asks: (p) => {
      const lu = p.F / (p.b * p.tz), ok = lu <= R.lUeMax(p.s);
      return [
        { k: 'a) l_ü', unit: 'mm', v: lu },
        ok ? wahl('b) Beurteilung', p.o[0], 'ja, l_ü ≤ 5 · s', [['nein, l_ü > 5 · s', `5 · s = ${fmt(R.lUeMax(p.s))} mm ist grösser als ${fmt(lu)} mm.`]])
          : wahl('b) Beurteilung', p.o[0], 'nein, l_ü > 5 · s', [['ja, l_ü ≤ 5 · s', `5 · s = ${fmt(R.lUeMax(p.s))} mm ist kleiner als ${fmt(lu)} mm. Der Spalt füllt sich nicht mehr sicher.`]]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: (p.F * p.tz) / p.b, msg: 'Falsch umgestellt: l_ü = F : (b · τ_zul).' }],
    tipps: () => ['τ = F : (b · l_ü) nach l_ü umstellen.', 'l_ü = F : (b · τ_zul)', 'Über 5 · s füllt sich der Lötspalt nicht mehr zuverlässig, längere Überlappung bringt nichts mehr.'],
    loesung: (p) => {
      const lu = p.F / (p.b * p.tz);
      return [eq('l_ü = F : (b · τ_zul)'), eq(`l_ü = ${fmt(p.F)} N : (${p.b} mm · ${p.tz} N/mm²) = ${fmt(lu)} mm`), eq(`l_ü max ≈ 5 · s = 5 · ${fmt(p.s)} mm = ${fmt(R.lUeMax(p.s))} mm`), lu <= R.lUeMax(p.s) ? 'Passt.' : 'Zu lang: Breite vergrössern oder die Naht durch einen Falz entlasten (TB S. 410).'];
    },
  }),

  exaktBei(task({
    id: 'fg34', karte: 'loeten', stufe: 2, familie: 'rechnen', title: 'Lotbezeichnung lesen', src: 'Normen-Auszug S. 194, ' + TB + '409',
    gen: () => pick([
      { k: 'S-Pb58Sn40Sb2', sn: 40, pb: 58, art: 'Weichlot' },
      { k: 'S-Sn63Pb37', sn: 63, pb: 37, art: 'Weichlot' },
      { k: 'S-Pb60Sn40', sn: 40, pb: 60, art: 'Weichlot' },
      { k: 'S-Pb98Sn2', sn: 2, pb: 98, art: 'Weichlot' },
      { k: 'S-Sn60Pb40', sn: 60, pb: 40, art: 'Weichlot' },
    ].map((x) => ({ ...x, o: o3() }))),
    text: (p) => `Auf einer Lotrolle steht <b>${p.k}</b>. a) Wie viel Prozent Zinn enthält das Lot? b) Wie viel Prozent Blei? c) Was für ein Lot ist es?`,
    asks: (p) => [
      { k: 'a) Zinn Sn', unit: '%', v: p.sn },
      { k: 'b) Blei Pb', unit: '%', v: p.pb },
      wahl('c) Art', p.o[0], 'Weichlot', [['Hartlot', 'Hartlote beginnen mit B (brazing) und haben am Schluss den Schmelzbereich in °C.'], ['Hochtemperaturlot', 'Hochtemperaturlote sind Hartlote (B), meist auf Nickelbasis.']]),
    ],
    tipps: () => ['S = Weichlot, B = Hartlot.', 'Die Zahl nach dem Element ist der Anteil in Gewichtsprozent.', 'Sn = Zinn, Pb = Blei, Sb = Antimon, Cu = Kupfer, Ag = Silber.'],
    loesung: (p) => [`${p.k}: S = <b>Weichlot</b>, Zinn <b>${p.sn} %</b>, Blei <b>${p.pb} %</b>${p.k.includes('Sb2') ? ', Antimon 2 %' : ''} (NA S. 194).`, 'Warnung: Blei in Elektronikloten ist heute meist verboten (NA S. 195), darum bleifreie Lote wie S-Sn96Ag4 oder S-Sn97Cu3.'],
  }), [0, 1]),

  task({
    id: 'fg35', karte: 'loeten', stufe: 2, familie: 'begruenden', title: 'Flussmittel und Arbeitstemperatur', src: FK + '244, 246',
    gen: () => ({ o: o3() }),
    draw: () => B.kapillar({ namen: true }),
    text: () => 'Beim Hartlöten eines Stahlrohrs mit Silberlot (Arbeitstemperatur 710 °C) streichst du Flussmittel FH10 auf. a) Wozu dient das Flussmittel? b) Wie muss der Wirktemperaturbereich des Flussmittels liegen? c) Was bedeutet «Arbeitstemperatur»?',
    asks: (p) => [
      wahl('a) Aufgabe', p.o[0], 'löst Oxide, schützt vor neuen', [['kühlt die Lötstelle schnell ab', 'Flussmittel kühlt nicht, es reinigt chemisch.'], ['füllt den Lötspalt mit Lot', 'Den Spalt füllt das Lot.'], ['ersetzt das Erwärmen ganz', 'Werkstück und Lot müssen trotzdem die Arbeitstemperatur erreichen.']]),
      wahl('b) Wirkbereich', p.o[1], 'grösser als der Löttemperaturbereich', [['kleiner als der Löttemperaturbereich', 'Das Flussmittel muss schon unter der Arbeitstemperatur wirken und darüber hinaus.'], ['genau gleich der Arbeitstemperatur', 'Ein einziger Punkt reicht nicht: Es muss vorher schon wirken.']]),
      wahl('c) Arbeitstemperatur', p.o[2], 'kleinste Werkstücktemperatur zum Benetzen', [['Schmelztemperatur des Grundwerkstoffs', 'Der Grundwerkstoff schmilzt beim Löten nicht.'], ['höchste erlaubte Löttemperatur', 'Das ist die maximale Löttemperatur; darüber verzundert das Werkstück.']]),
    ],
    tipps: () => ['Erwärmte Metalle oxidieren schnell, Oxid verhindert das Benetzen.', 'Arbeitstemperatur und maximale Löttemperatur begrenzen den Löttemperaturbereich.', 'Das Flussmittel muss früher anfangen und später aufhören zu wirken.'],
    loesung: () => ['a) Flussmittel <b>lösen die Oxidschicht und verhindern neue Oxidation</b>.', 'b) Der Wirktemperaturbereich muss <b>grösser</b> sein als der Löttemperaturbereich (FK S. 244).', 'c) Arbeitstemperatur = <b>niedrigste Oberflächentemperatur des Werkstücks</b>, bei der das Lot benetzt, fliesst und legiert. Darunter: kalte Lötstelle.', 'Flussmittelreste danach entfernen, sonst Korrosion.'],
  }),
];

// ============================================================================================
// Lernkarte «kleben»
// ============================================================================================
const KLEB_FALL = [
  { text: 'Schnellkleber für Metall, Kunststoff und Elastomere: härtet bei 20 °C in Sekunden.', richtig: 'Cyanacrylat', falsch: [['Epoxidharz', 'Epoxidharz braucht 1 h bis 12 h.'], ['Polyurethan', 'Polyurethan braucht über 24 h.'], ['Phenolharz', 'Phenolharz härtet zwar in 60 s, aber erst bei 120 bis 200 °C.']] },
  { text: 'Kontaktkleber für Metalle und Kunststoffe, elastisch, Betrieb bis 110 °C.', richtig: 'Polychloropren', falsch: [['Polyurethan', 'Polyurethan hält nur bis 40 °C.'], ['Schmelzklebstoff', 'Schmelzklebstoff hält nur bis 50 °C.'], ['Epoxidharz', 'Epoxidharz hat nur geringe Elastizität.']] },
  { text: 'Hohe Zugscherfestigkeit 60 N/mm² und Betrieb bis 170 °C, Metall und Keramik.', richtig: 'Polyesterharz', falsch: [['Epoxidharz', 'Epoxidharz: bis 35 N/mm² und 150 °C.'], ['Phenolharz', 'Phenolharz: 20 N/mm², bis 140 °C.'], ['Cyanacrylat', 'Cyanacrylat: bis 35 N/mm², bis 120 °C.']] },
  { text: 'Klebewirkung entsteht durch Erkalten, für Werkstoffe aller Art, nur bis 50 °C.', richtig: 'Schmelzklebstoff', falsch: [['Cyanacrylat', 'Cyanacrylat härtet chemisch, nicht durch Erkalten.'], ['Polychloropren', 'Polychloropren ist ein Kontaktkleber bis 110 °C.'], ['Methylmethacrylat', 'MMA härtet chemisch in etwa 1 h.']] },
  { text: 'Schraubensicherung und Befestigen von Buchsen: härtet unter Luftabschluss.', richtig: 'Anaerober Kleber', falsch: [['Cyanacrylat', 'Sekundenkleber härtet sehr schnell an der Luft, nicht unter Luftabschluss.'], ['Schmelzklebstoff', 'Schmelzklebstoff erstarrt durch Abkühlen.'], ['Epoxidharz', 'Epoxidharz ist ein Zweikomponentenkleber, nicht anaerob.']] },
];
const KLEB_WAHR = [
  'Die Fügeflächen müssen trocken, sauber, fettfrei und leicht aufgeraut sein.',
  'Die Klebstoffschicht soll 0,1 mm bis 0,3 mm dick sein.',
  'Während der Aushärtung die Teile gegen Verrutschen sichern.',
  'Die Überlappung beträgt etwa das 5- bis 20-fache der Blechdicke.',
  'Klebschichten am besten auf Abscherung beanspruchen.',
];
const KLEB_FALSCH: [string, string][] = [
  ['Je dicker die Klebstoffschicht, desto fester, z. B. 2 mm.', 'Falsch: Richtig sind 0,1 bis 0,3 mm. Dicke Schichten sind schwach (Kohäsion).'],
  ['Die Fügeflächen vor dem Kleben polieren, damit sie glatt sind.', 'Falsch: Leicht aufgeraute Flächen geben mehr Adhäsion.'],
  ['Schälbeanspruchung ist für Klebungen günstig.', 'Falsch: Schälen ist nicht zulässig, die Klebung reisst vom Rand her auf.'],
  ['Eine Überlappung von 1- bis 2-mal der Blechdicke reicht.', 'Falsch: Die Überlappung soll etwa 5- bis 20-mal die Blechdicke sein.'],
];

const kleben: Task[] = [
  task({
    id: 'fg36', karte: 'kleben', stufe: 1, familie: 'rechnen', title: 'Bruchkraft einer Klebung', src: TB + '411–412, ' + FK + '240',
    gen: () => ({ tB: pick([10, 15, 20, 25, 30]), b: pick([20, 25, 30, 40, 50]), l: pick([15, 20, 25, 30]), nu: pick([2, 2.5, 3]) }),
    draw: (p) => B.ueberlapp({ art: 'kleben', l: `${p.l}`, b: `${p.b}` }),
    text: (p) => `Zwei Bleche sind mit Epoxidharz überlappt geklebt: Breite ${l('b = ' + p.b + ' mm')}, Überlappung ${l('l_ü = ' + p.l + ' mm')}. Zugscherfestigkeit τ_B = ${p.tB} N/mm². a) Bei welcher Kraft ${f('F_B')} bricht die Klebung? b) Welche Kraft ${f('F_zul')} ist mit Sicherheit ν = ${fmt(p.nu)} zulässig?`,
    asks: (p) => [{ k: 'a) F_B', unit: 'N', v: R.bruchkraft(p.tB, p.b, p.l) }, { k: 'b) F_zul', unit: 'N', v: R.bruchkraft(p.tB, p.b, p.l) / p.nu }],
    fehler: (p) => [{ ask: 1, v: R.bruchkraft(p.tB, p.b, p.l) * p.nu, msg: 'Mit der Sicherheit multipliziert. Zulässig ist weniger als die Bruchkraft: durch ν teilen.' }],
    tipps: () => ['Klebefläche A = b · l_ü.', 'F_B = τ_B · A', 'F_zul = F_B : ν'],
    loesung: (p) => {
      const FB = R.bruchkraft(p.tB, p.b, p.l);
      return [eq(`${f('F_B')} = τ_B · b · l_ü = ${p.tB} N/mm² · ${p.b} mm · ${p.l} mm = ${f(fmt(FB) + ' N')}`), eq(`${f('F_zul')} = ${f('F_B')} : ν = ${fmt(FB)} N : ${fmt(p.nu)} = ${f(fmt(FB / p.nu) + ' N')}`)];
    },
  }),

  task({
    id: 'fg37', karte: 'kleben', stufe: 2, familie: 'umgekehrt', title: 'Wie lang muss die Klebung sein?', src: FK + '240, ' + TB + '411',
    gen: () => ({ F: pick([1200, 1500, 2000, 2500, 3000]), nu: 2, tB: pick([10, 15, 20]), b: pick([20, 25, 30, 40]), s: pick([1, 1.5, 2]), o: o3() }),
    draw: (p) => B.ueberlapp({ art: 'kleben', F: `${fmt(p.F)} N`, l: 'l_ü = ?', b: `${p.b}`, s: `${fmt(p.s)}` }),
    text: (p) => `Ein Halter aus Blech ${l('s = ' + fmt(p.s) + ' mm')} soll ${f('F = ' + fmt(p.F) + ' N')} tragen (Sicherheit ν = ${p.nu}). Klebstoff τ_B = ${p.tB} N/mm², Breite ${l('b = ' + p.b + ' mm')}. a) Welche Überlappung l_ü braucht es? b) Liegt sie im Bereich 5 · s bis 20 · s (Fachkunde)?`,
    asks: (p) => {
      const lu = R.lNoetig(p.F, p.nu, p.tB, p.b), lo = 5 * p.s, hi = 20 * p.s;
      const r = lu < lo ? 1 : lu > hi ? 2 : 0;
      const opts: [string, string][] = [[`ja, zwischen ${fmt(lo)} und ${fmt(hi)} mm`, 'Der Wert liegt nicht in diesem Bereich.'], [`nein, kürzer als ${fmt(lo)} mm`, `${fmt(lu)} mm ist nicht kürzer als 5 · s.`], [`nein, länger als ${fmt(hi)} mm`, `${fmt(lu)} mm ist nicht länger als 20 · s.`]];
      return [{ k: 'a) l_ü', unit: 'mm', v: lu }, wahl('b) Bereich', p.o[0], opts[r][0], opts.filter((_, j) => j !== r))];
    },
    fehler: (p) => [{ ask: 0, v: p.F / (p.tB * p.b), msg: 'Die Sicherheit fehlt: Die Klebung muss ν-mal mehr halten als F.' }],
    tipps: () => ['F · ν = τ_B · b · l_ü', 'l_ü = F · ν : (τ_B · b)', 'Danach mit 5 · s und 20 · s vergleichen.'],
    loesung: (p) => {
      const lu = R.lNoetig(p.F, p.nu, p.tB, p.b);
      return [eq('l_ü = F · ν : (τ_B · b)'), eq(`l_ü = ${fmt(p.F)} N · ${p.nu} : (${p.tB} N/mm² · ${p.b} mm) = ${fmt(lu)} mm`), `Bereich nach FK S. 240: 5 · s = ${fmt(5 * p.s)} mm bis 20 · s = ${fmt(20 * p.s)} mm.`, lu < 5 * p.s ? 'Kürzer reicht rechnerisch, aber mindestens 5 · s nehmen.' : lu > 20 * p.s ? 'Länger bringt wenig: Die Last sitzt an den Enden der Überlappung. Lieber breiter machen (TB S. 412).' : 'Passt.'];
    },
  }),

  task({
    id: 'fg38', karte: 'kleben', stufe: 1, familie: 'bild', title: 'Gut oder schlecht geklebt?', src: FK + '240, ' + TB + '412',
    gen: () => ({ schaelen: Math.random() < 0.5, o: o3() }),
    draw: (p) => B.ueberlapp({ art: 'kleben', schaelen: p.schaelen }),
    text: () => 'Wie wird die Klebschicht im Bild beansprucht, und ist das gut für die Klebung?',
    asks: (p) => [
      p.schaelen
        ? wahl('Beanspruchung', p.o[0], 'Schälen: schlecht', [['Abscherung: gut', 'Die Kraft zieht das Blech hoch und reisst die Schicht vom Rand her auf: Schälen.'], ['Druck: gut', 'Hier wird nichts zusammengedrückt.']])
        : wahl('Beanspruchung', p.o[0], 'Abscherung: gut', [['Schälen: schlecht', 'Die Kräfte ziehen in der Ebene der Klebung, nichts wird abgezogen.'], ['Druck: gut', 'Hier wird nichts zusammengedrückt. Die Kräfte ziehen längs: Abscherung.']]),
    ],
    tipps: () => ['Ziehen die Kräfte längs zur Klebefläche oder schräg weg davon?', 'Längs = Abscherung. Weg vom Rand = Schälen.', 'Klebungen auf Abscherung oder Druck auslegen, Schälen vermeiden (z. B. mit Falz oder Niet).'],
    loesung: (p) => [p.schaelen ? '<b>Schälen</b>: Die Schicht reisst vom Rand her auf. Nicht zulässig, mit Bördeln oder Nieten verhindern (FK S. 240).' : '<b>Abscherung</b>: Die Klebefläche wird gleichmässig auf Schub beansprucht. Gut (TB S. 412).'],
  }),

  task({
    id: 'fg39', karte: 'kleben', stufe: 2, familie: 'begruenden', title: 'Klebstoff wählen', src: TB + '411, ' + FK + '241',
    gen: () => ({ i: Math.floor(Math.random() * KLEB_FALL.length), o: o3() }),
    text: (p) => `Anforderung: ${KLEB_FALL[p.i].text} Welcher Klebstoff passt (Tabellenbuch S. 411)?`,
    asks: (p) => [wahl('Klebstoff', p.o[0], KLEB_FALL[p.i].richtig, KLEB_FALL[p.i].falsch as [string, string][])],
    tipps: () => ['Tabellenbuch S. 411: Aushärtung (Temperatur, Zeit), max. Betriebstemperatur, Zugscherfestigkeit, Elastizität.', 'Sekundenkleber = Cyanacrylat. Kontaktkleber = Polychloropren.', 'Anaerob = härtet ohne Luft (Fachkunde S. 241).'],
    loesung: (p) => [`<b>${KLEB_FALL[p.i].richtig}</b>.`, ...KLEB_FALL[p.i].falsch.map((x) => `${x[0]}: ${x[1]}`)],
  }),

  task({
    id: 'fg40', karte: 'kleben', stufe: 2, familie: 'fehler', title: 'Fehler finden: Regeln zum Kleben', src: FK + '240–241',
    gen: () => ({ falsch: pick(KLEB_FALSCH), wahr: ziehe(KLEB_WAHR, 3), o: o3() }),
    draw: () => B.ueberlapp({ art: 'kleben' }),
    text: () => 'Vier Arbeitsregeln zum Kleben. Genau eine ist falsch. Welche?',
    asks: (p) => [falscheAussage('Falsche Regel', p.o[0], p.falsch, p.wahr)],
    tipps: () => ['Adhäsion braucht saubere, leicht raue Flächen.', 'Dünne Schicht, grosse Fläche, Abscherung.', 'Schichtdicke 0,1 bis 0,3 mm; Überlappung 5 bis 20 · s.'],
    loesung: (p) => [`Falsch: «${p.falsch[0]}»`, p.falsch[1]],
  }),

  task({
    id: 'fg41', karte: 'kleben', stufe: 3, familie: 'waswaere', title: 'Breiter oder länger kleben?', src: TB + '412',
    gen: () => ({ o: o3() }),
    draw: () => B.ueberlapp({ art: 'kleben', l: 'l_ü', b: 'b' }),
    text: () => 'Eine Überlappklebung hält zu wenig. Du kannst die Klebefläche verdoppeln: entweder die Breite b oder die Überlappung l_ü. Was passiert mit der Bruchlast (Tabellenbuch S. 412, Diagramm «Einfluss der Klebefläche»)?',
    asks: (p) => [
      wahl('a) Bruchlast, wenn b doppelt', p.o[0], 'etwa doppelt', [['weniger als doppelt', 'Bei der Breite steigt die Bruchlast fast gerade an.'], ['bleibt gleich', 'Mehr Breite trägt mit, die Last steigt.']]),
      wahl('b) Bruchlast, wenn l_ü doppelt', p.o[1], 'weniger als doppelt', [['etwa doppelt', 'Die Spannung sitzt an den Enden der Überlappung. Die Mitte trägt wenig mit.'], ['wird kleiner', 'Kleiner wird sie nicht, sie steigt nur weniger.']]),
    ],
    tipps: () => ['Schau im Diagramm: Gerade für die Breite, Kurve für die Überlappung.', 'Bei langer Überlappung tragen vor allem die Enden.', 'Darum: lieber breiter als länger kleben.'],
    loesung: () => ['a) Breite verdoppeln: <b>Bruchlast etwa doppelt</b> (Gerade im Diagramm).', 'b) Überlappung verdoppeln: <b>weniger als doppelt</b> (Kurve flacht ab). Die Spannung ist an den Enden der Überlappung am grössten.', 'Die einfache Rechnung F = τ_B · b · l_ü gilt darum nur für übliche Überlappungen (5 bis 20 · s).'],
  }),
];

export const AUFGABEN: Task[] = [...verfahren, ...schweissen, ...naht, ...gas, ...loeten, ...kleben];
