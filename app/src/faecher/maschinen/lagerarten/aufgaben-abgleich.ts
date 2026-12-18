// Abgleich P29 (11.12.2026): Lager mit Fachkunde Metall S. 446–457, Tabellenbuch S. 270–282 (Fotos S. 124 und 280)
// und Normen-Auszug S. 283–290. Schwerpunkt Klausur 2 «Lager» (Note 5,0): Lager im Schnitt mit Kräften,
// Tabelle Bronze-Gleitlager / Rillenkugellager, Fest- und Loslager mit axialer Sicherung beider Ringe.
// Eigene Formulierungen, Buchbeispiele als Startwerte (Test: tests/lager-buch.test.ts).
import { task, type Begriff, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import * as N from './bilder-abgleich';
import { WERKSTOFF, aenderung, alphaText } from '../pressverband/daten';

/** α_l Stahl, unlegiert (TB S. 125). */
const A_ST = WERKSTOFF.stahl.a;

const KL = 'im Stil der Klausur 2 «Lager», 3. Sem.';
const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
const TB = (s: string) => `nach Tabellenbuch S. ${s}`;
const NA = (s: string) => `nach Normen-Auszug S. ${s}`;
const K = 'Kreativ · ';

/** Reihenfolgen für bis zu 6 Teilfragen mit je bis zu 7 Antworten. */
const oo = () => ({ o: [mische(7), mische(7), mische(7), mische(7), mische(7), mische(7)] });

// ============================================================ Kräfte im Lager
const GROESSE = ['kein Pfeil', 'kleiner Pfeil', 'mittlerer Pfeil', 'grosser Pfeil'];
const AX_GR = ['', 'klein', 'mittel', 'gross'];
const axialText = (a: number, beide: boolean) => (a === 0 ? 'kein Pfeil (keine Axialkraft)' : `${AX_GR[a]}, ${beide ? 'von beiden Seiten' : 'nur von einer Seite'}`);
/** Alle Axial-Antworten, die nahen zuerst. */
function axialOpts(a: number, beide: boolean): string[] {
  const alle: [number, boolean][] = [[0, false], [1, false], [1, true], [2, false], [2, true], [3, false], [3, true]];
  const nah = alle
    .filter(([x, b]) => !(x === a && (b === beide || a === 0)))
    .sort((p, q) => Math.abs(p[0] - a) + (p[1] !== beide ? 0.5 : 0) - (Math.abs(q[0] - a) + (q[1] !== beide ? 0.5 : 0)));
  return nah.slice(0, 3).map(([x, b]) => axialText(x, b));
}
const NAH: Record<B.Typ, B.Typ[]> = {
  rille: ['schraeg', 'axialrille', 'zylinder'],
  zylinder: ['nadel', 'kegel', 'rille'],
  nadel: ['zylinder', 'kegel', 'rille'],
  kegel: ['axialpendel', 'schraeg', 'zylinder'],
  schraeg: ['rille', 'kegel', 'axialrille'],
  pendelrolle: ['kegel', 'axialpendel', 'zylinder'],
  axialrille: ['rille', 'axialpendel', 'schraeg'],
  axialpendel: ['kegel', 'pendelrolle', 'axialrille'],
};
const nahWhy = (x: B.Typ) => `Das wäre das ${B.NAME[x]}: ${B.MERKMAL[x]}.`;

// ============================================================ Tabelle der Klausur
type GR = 'g' | 'r' | 'b';
const ZEILEN: [string, GR, string][] = [
  ['Reibungsfreies Anfahren', 'r', 'Die Kugeln rollen sofort. Im Gleitlager herrscht beim Anfahren Mischreibung.'],
  ['Geringe Wärmeentwicklung', 'r', 'Rollen gibt weniger Reibung als Gleiten, also weniger Wärme.'],
  ['Unempfindlich gegen Drehzahländerung', 'r', 'Der tragende Ölfilm im Gleitlager hängt von der Drehzahl ab. Das Wälzlager läuft bei jeder Drehzahl gleich.'],
  ['Hoher Anlaufwiderstand', 'g', 'Beim Anlaufen reibt die Welle in der Bronzebuchse (Mischreibung).'],
  ['Wartungsfrei', 'r', 'Ein abgedichtetes Rillenkugellager hat eine Fettfüllung für die ganze Lebensdauer. Die Bronzebuchse muss geschmiert werden.'],
];
const ZEILEN_EXTRA: [string, GR, string][] = [
  ['Dämpft Stösse und Schwingungen gut', 'g', 'Der Schmierfilm im Gleitlager dämpft. Das Wälzlager ist steif und empfindlich gegen Stösse.'],
  ['Kleiner Einbaudurchmesser', 'g', 'Die Buchse ist dünn. Das Wälzlager braucht Platz für Ringe und Wälzkörper.'],
  ['Austauschbar durch genormte Grössen', 'r', 'Wälzlager sind Normteile mit Kurzzeichen und überall erhältlich.'],
  ['Nimmt radiale Kräfte auf', 'b', 'Beide Lager tragen die Welle quer zur Achse. Das ist ihre Grundaufgabe.'],
];
const GR_NAME: Record<GR, string> = { g: 'Bronze-Gleitlager', r: 'Rillenkugellager', b: 'beide' };

// ============================================================ Kurzzeichen
type Art = 'rk1' | 'rk2' | 'sk1' | 'pk' | 'pr' | 'kr' | 'ark' | 'azr' | 'zr' | 'na' | 'qj';
const ART_NAME: Record<Art, string> = {
  rk1: 'Rillenkugellager, einreihig',
  rk2: 'Rillenkugellager, zweireihig',
  sk1: 'Schrägkugellager, einreihig',
  pk: 'Pendelkugellager',
  pr: 'Tonnen- und Pendelrollenlager',
  kr: 'Kegelrollenlager',
  ark: 'Axial-Rillenkugellager',
  azr: 'Axial-Zylinderrollenlager',
  zr: 'Zylinderrollenlager',
  na: 'Nadellager',
  qj: 'Vierpunktlager',
};
/** Erstes Zeichen (Lagerart) nach Tabellenbuch S. 273. */
const ART_ZEICHEN: Record<Art, string> = { rk1: '6', rk2: '4', sk1: '7', pk: '1', pr: '2', kr: '3', ark: '5', azr: '8', zr: 'N…', na: 'NA', qj: 'QJ' };
const ART_NAH: Record<Art, Art[]> = {
  rk1: ['rk2', 'sk1', 'ark'],
  rk2: ['rk1', 'pk', 'sk1'],
  sk1: ['rk1', 'kr', 'qj'],
  pk: ['pr', 'rk2', 'rk1'],
  pr: ['pk', 'kr', 'zr'],
  kr: ['sk1', 'pr', 'zr'],
  ark: ['azr', 'rk1', 'kr'],
  azr: ['ark', 'zr', 'na'],
  zr: ['na', 'azr', 'kr'],
  na: ['zr', 'azr', 'rk1'],
  qj: ['sk1', 'rk2', 'ark'],
};
/** [Kurzzeichen, Lagerart, Bohrungskennzahl] aus Lagerreihen, die im Tabellenbuch S. 273–278 stehen. */
const KZ: [string, Art, number][] = [
  ['6208', 'rk1', 8], ['6305', 'rk1', 5], ['6002', 'rk1', 2], ['6203', 'rk1', 3], ['6010', 'rk1', 10],
  ['4206', 'rk2', 6], ['7206B', 'sk1', 6], ['7310B', 'sk1', 10], ['1208', 'pk', 8], ['22210', 'pr', 10],
  ['30210', 'kr', 10], ['30306', 'kr', 6], ['51208', 'ark', 8], ['51312', 'ark', 12], ['81210', 'azr', 10],
  ['NU2210', 'zr', 10], ['NUP2208', 'zr', 8], ['NA4908', 'na', 8], ['QJ208', 'qj', 8], ['6201', 'rk1', 1],
];
export const bohrungD = (k: number) => (k <= 3 ? [10, 12, 15, 17][k] : k * 5);

// ============================================================ Nachsetzzeichen
const NACH: Record<string, string> = {
  '2RS': 'Lager mit Dichtscheibe auf beiden Seiten',
  RS: 'Lager mit Dichtscheibe auf einer Seite',
  '2Z': 'Lager mit Deckscheibe auf zwei Seiten',
  Z: 'Lager mit Deckscheibe auf einer Seite',
  K: 'Lager mit kegeliger Bohrung',
  P2: 'Höchste Mass-, Form- und Laufgenauigkeit',
  E: 'Verstärkte Ausführung',
};
/** Teil b) von la65: gefragte Eigenschaft → Nachsetzzeichen. */
const B_ZIEL = ['2RS', 'RS', 'K', 'P2'];
const B_FRAGE: Record<string, string> = {
  '2RS': 'ist auf beiden Seiten abgedichtet und ab Werk für die ganze Lebensdauer mit Fett gefüllt',
  RS: 'ist nur auf einer Seite mit einer Dichtscheibe abgedichtet',
  K: 'hat eine kegelige Bohrung für eine Spannhülse',
  P2: 'hat die höchste Mass-, Form- und Laufgenauigkeit',
};
const NACH_NAH: Record<string, string[]> = {
  '2RS': ['RS', '2Z', 'Z'], RS: ['2RS', 'Z', '2Z'], '2Z': ['Z', '2RS', 'RS'], Z: ['2Z', 'RS', '2RS'],
  K: ['E', 'P2', 'Z'], P2: ['2RS', 'K', '2Z'],
};

// ============================================================ Gleitlagerwerkstoffe (FK S. 451, Tabelle 1)
export const P_ZUL: [string, number][] = [
  ['EN-GJL-250', 5], ['PA 66', 7], ['PbSb14Sn9CuAs', 12.5], ['SnSb12Cu6Pb', 15], ['G-CuSn12', 25],
];
/** Werkstoff mit der kleinsten zulässigen Pressung, die noch reicht. */
export const werkstoffFuer = (p: number) => P_ZUL.find(([, z]) => z >= p - 1e-9)?.[0];
const tabelleText = () => P_ZUL.map(([n, z]) => `${n}: ${fmt(z)} N/mm²`).join(' · ');

// ============================================================ Schmierstoffe (TB S. 281–282)
type Teil = { z: string; bed: string };
const BED = {
  C: 'Umlaufschmieröl auf Mineralölbasis',
  PG: 'Polyglykolöl auf Syntheseölbasis',
  L: 'Zusätze für Korrosionsschutz und Alterung',
  P: 'Zusätze gegen Reibung und Verschleiss',
  VG: 'ISO-Viskositätsklasse (mm²/s bei 40 °C)',
  K: 'Schmierfett für Wälz- und Gleitlager',
  SI: 'Silikonöl als Grundöl des Fettes',
  NLGI: 'Konsistenz des Fettes (NLGI-Klasse)',
  OBEN: 'Obere Gebrauchstemperatur (Buchstabe)',
  UNTEN: 'Untere Gebrauchstemperatur in °C',
};
/** Zusatzbuchstabe → obere Gebrauchstemperatur in °C (TB S. 282). */
export const OBEN: Record<string, number> = { C: 60, E: 80, G: 100, K: 120, N: 140, P: 160, R: 180 };
interface Schmier { art: 'oel' | 'fett'; zeichen: string; teile: Teil[]; zahl: number }
function oel(): Schmier {
  const kb = pick(['C', 'CL', 'CLP', 'PGLP']);
  const vg = pick([22, 32, 46, 68, 100, 150, 220, 320, 460]);
  const teile: Teil[] = [];
  if (kb.startsWith('PG')) teile.push({ z: 'PG', bed: BED.PG }); else teile.push({ z: 'C', bed: BED.C });
  if (kb.includes('L')) teile.push({ z: 'L', bed: BED.L });
  if (kb.endsWith('P')) teile.push({ z: 'P', bed: BED.P });
  teile.push({ z: String(vg), bed: BED.VG });
  return { art: 'oel', zeichen: `${kb} ${vg}`, teile, zahl: vg };
}
function fett(): Schmier {
  const si = Math.random() < 0.35;
  const nlgi = pick([1, 2, 3]);
  const ob = si ? pick(['P', 'R']) : pick(['E', 'G', 'N']); // nicht K: sonst zweimal «K» im Zeichen
  const un = pick([-10, -20, -30]);
  const teile: Teil[] = [{ z: 'K', bed: BED.K }];
  if (si) teile.push({ z: 'SI', bed: BED.SI });
  teile.push({ z: String(nlgi), bed: BED.NLGI }, { z: ob, bed: BED.OBEN }, { z: String(un).replace('-', '−'), bed: BED.UNTEN });
  return { art: 'fett', zeichen: `K${si ? 'SI' : ''}${nlgi}${ob} ${String(un).replace('-', '−')}`, teile, zahl: OBEN[ob] };
}

// ============================================================ Gehäusepassung (NA S. 288)
const GEH: [string, 'punkt' | 'umfang' | 'unbestimmt', string, string][] = [
  ['Eine Getriebewelle dreht, das Gehäuse steht, die Zahnkraft zeigt immer in dieselbe Richtung. Das Lager im Gehäuse ist das Loslager (allgemeiner Maschinenbau).', 'punkt', 'H7', 'Punktlast für den Aussenring: Er darf leicht verschiebbar sein. Das braucht das Loslager.'],
  ['Ein Laufrad mit Kugellagern dreht auf einer stillstehenden Achse. Die Last ist normal.', 'umfang', 'N7', 'Der Aussenring dreht mit dem Rad gegenüber der Last: Umfangslast. Er braucht einen festen Sitz (Radnaben mit Kugellager).'],
  ['Eine Radnabe mit Rollenlagern hat ein dünnwandiges Gehäuse und grosse Stossbelastungen.', 'umfang', 'P7', 'Umfangslast für den Aussenring, dazu grosse Stösse in dünner Wand: der festeste Sitz der Tabelle.'],
  ['Eine Seilrolle dreht auf einer festen Achse. Die Belastung ist klein und wechselt.', 'umfang', 'M7', 'Der Aussenring dreht mit der Rolle: Umfangslast, aber nur kleine Belastung. Darum ein leichterer fester Sitz.'],
  ['Eine Pumpe mit Elektromotor läuft mit Unwucht. Die Lastrichtung ist unbestimmt, die Belastung gross.', 'unbestimmt', 'K7', 'Unbestimmte Lastrichtung bei grosser und normaler Belastung (Elektromotoren, Pumpen). Der Aussenring ist in der Regel nicht verschiebbar. Bei normaler und kleiner Belastung wäre es JS7.'],
];
const LAST_NAME = { punkt: 'Punktlast', umfang: 'Umfangslast', unbestimmt: 'Unbestimmte Lastrichtung' };

export const AUFGABEN_ABGLEICH: Task[] = [
  // ------------------------------------------------------------ 1 Kräfte einzeichnen (Klausur Nr. 9)
  task({
    id: 'la58', karte: 'waelz', stufe: 2, familie: 'bild', src: KL,
    title: 'Lager im Schnitt: Kräfte einzeichnen',
    gen: () => ({ t: pick(B.TYPEN), ...oo() }),
    draw: (p) => B.lagerSchnitt(p.t),
    text: () => 'Wie in der Prüfung: Wie heisst das Lager? Welche Pfeile zeichnest du ein? Die Grösse der Pfeile soll zur Grösse der Kraft passen, die das Lager aufnehmen kann. Die Strichpunktlinie ist die Wellenachse.',
    asks: (p) => {
      const k = B.KRAFT[p.t];
      const ax = axialOpts(k.a, k.beide);
      return [
        wahl('a) Lager', p.o[0], B.NAME[p.t], NAH[p.t].map((x) => [B.NAME[x], nahWhy(x)] as [string, string])),
        wahl('b) Radialpfeil (quer zur Achse)', p.o[1], GROESSE[k.r], GROESSE.filter((_, i) => i !== k.r).map((g) => [g, `${B.NAME[p.t]}: ${B.MERKMAL[p.t]}. Darum ${GROESSE[k.r]} quer zur Achse.`] as [string, string])),
        wahl('c) Axialpfeil (längs zur Achse)', p.o[2], axialText(k.a, k.beide), ax.map((x) => [x, k.a === 0
          ? 'Ein Ring hat keine Borde oder Rillen. Er verschiebt sich axial. Axial kein Pfeil, sonst gibt es wie in der Prüfung Abzug.'
          : k.beide ? 'Rillen oder Borde an beiden Ringen stützen von beiden Seiten.' : 'Die Laufbahn stützt nur von einer Seite. Darum paarweise einbauen.'] as [string, string])),
      ];
    },
    tipps: (p) => ['Zuerst den Wälzkörper bestimmen, dann die Lage der Laufbahnen.', 'Glatter Ring ohne Bord = kein Axialpfeil. Scheiben quer zur Achse = Hauptlast axial.', `Merkmal hier: ${B.MERKMAL[p.t]}.`],
    loesung: (p) => {
      const k = B.KRAFT[p.t];
      return [
        `a) ${B.NAME[p.t]} (${B.MERKMAL[p.t]}).`,
        `b) Radial: ${GROESSE[k.r]}. c) Axial: ${axialText(k.a, k.beide)}.`,
        'Aus der Prüfung: beim Zylinderrollenlager keinen Axialpfeil; das Axial-Pendelrollenlager trägt vor allem axial (grosser Pfeil), radial nur wenig.',
      ];
    },
    loesungsbild: (p) => B.lagerSchnitt(p.t, { name: true, kraefte: true }),
  }),
  // ------------------------------------------------------------ 2 Kegelrollen- oder Axial-Pendelrollenlager (Fehler der Klausur)
  task({
    id: 'la59', karte: 'waelz', stufe: 2, familie: 'bild', src: KL,
    title: 'Kegelrollen- oder Axial-Pendelrollenlager?',
    gen: () => ({ t: pick(['kegel', 'axialpendel', 'pendelrolle', 'schraeg'] as B.Typ[]), ...oo() }),
    draw: (p) => B.lagerSchnitt(p.t),
    text: () => 'Diese vier Lager werden oft verwechselt: Kegelrollenlager, Axial-Pendelrollenlager, Pendelrollenlager, Schrägkugellager. a) Welches ist es? b) Woran erkennst du es? c) Welche Last trägt es hauptsächlich?',
    asks: (p) => {
      const vier: B.Typ[] = ['kegel', 'axialpendel', 'pendelrolle', 'schraeg'];
      const merk: Record<string, string> = {
        kegel: 'Rolle leicht schräg, Ringe liegen um die Achse',
        axialpendel: 'Rolle stark schräg, Scheiben quer zur Achse',
        pendelrolle: 'Zwei Tonnen, Laufbahn im Aussenring kugelig',
        schraeg: 'Kugel, Schulter nur auf einer Seite der Rille',
      };
      const last = ['Radial und axial, axial nur einseitig', 'Vor allem axial, radial nur sehr wenig', 'Vor allem radial, axial beidseitig', 'Nur radial, axial überhaupt nicht'];
      const li = p.t === 'axialpendel' ? 1 : p.t === 'pendelrolle' ? 2 : 0;
      return [
        wahl('a) Lager', p.o[0], B.NAME[p.t], vier.filter((x) => x !== p.t).map((x) => [B.NAME[x], nahWhy(x)] as [string, string])),
        wahl('b) Merkmal', p.o[1], merk[p.t], vier.filter((x) => x !== p.t).map((x) => [merk[x], `Das passt zum ${B.NAME[x]}.`] as [string, string])),
        wahl('c) Hauptlast', p.o[2], last[li], last.filter((_, i) => i !== li).map((x) => [x, `${B.NAME[p.t]}: ${last[li]}.`] as [string, string])),
      ];
    },
    tipps: () => ['Liegen die Ringe um die Achse (radial) oder als Scheiben quer zur Achse (axial)?', 'Wie schräg steht die Rolle? Leicht (etwa 15°) oder stark (etwa 45°)?', 'Kugelige Laufbahn = Pendellager, kann Winkelfehler ausgleichen.'],
    loesung: (p) => [
      `a) ${B.NAME[p.t]}: ${B.MERKMAL[p.t]}.`,
      'Kegelrollenlager: Rolle leicht schräg, Innen- und Aussenring liegen um die Achse. Axial-Pendelrollenlager: Rolle etwa 45°, eine Scheibe auf der Welle, die Gehäusescheibe ist kugelig. Hauptlast axial.',
      'In der Prüfung wurde das Axial-Pendelrollenlager als Kegelrollenlager benannt. Achte auf die Scheiben quer zur Achse.',
    ],
    loesungsbild: (p) => B.lagerSchnitt(p.t, { name: true, kraefte: true }),
  }),
  // ------------------------------------------------------------ 3 Tabelle Bronze-Gleitlager / Rillenkugellager (Klausur Nr. 11)
  task({
    id: 'la60', karte: 'einteilung', stufe: 2, familie: 'begruenden', src: KL,
    title: 'Tabelle: Bronze-Gleitlager oder Rillenkugellager',
    gen: () => {
      const z = [...ZEILEN];
      const extra = pick(ZEILEN_EXTRA);
      const ord = mische(6);
      const zeilen = ord.map((i) => (i < 5 ? z[i] : extra));
      return { zeilen, ...oo() };
    },
    text: (p) => `Verwendung von Lagern: Für welchen Lagertyp trifft die Aussage zu? Kreuze wie in der Prüfung an: Bronze-Gleitlager, Rillenkugellager oder beide.<br>${p.zeilen.map((z: [string, GR, string], i: number) => `${String.fromCharCode(97 + i)}) ${z[0]}`).join('<br>')}`,
    asks: (p) => p.zeilen.map((z: [string, GR, string], i: number) => {
      const r = GR_NAME[z[1]];
      const andere = (['g', 'r', 'b'] as GR[]).filter((x) => x !== z[1]).map((x) => [GR_NAME[x], z[2]] as [string, string]);
      return wahl(`${String.fromCharCode(97 + i)}) ${z[0]}`, p.o[i], r, andere);
    }),
    tipps: () => ['Gleitlager: Die Welle gleitet in der Buchse. Beim Anlaufen Mischreibung.', 'Wälzlager: Kugeln rollen. Wenig Reibung, Normteil, oft abgedichtet und lebensdauergeschmiert.', 'Das Bronze-Gleitlager hat von den fünf Prüfungszeilen nur «hoher Anlaufwiderstand».'],
    loesung: (p) => [
      ...p.zeilen.map((z: [string, GR, string], i: number) => `${String.fromCharCode(97 + i)}) ${z[0]}: ${GR_NAME[z[1]]}. ${z[2]}`),
      'Aus der Prüfung: «unempfindlich gegen Drehzahländerung» und «wartungsfrei» gehören zum Rillenkugellager, nicht zum Bronze-Gleitlager.',
    ],
  }),
  // ------------------------------------------------------------ 4 Fest-/Loslager, axiale Sicherung beider Ringe (Klausur Nr. 12)
  task({
    id: 'la61', karte: 'lagerung', stufe: 2, familie: 'bild', src: KL,
    title: 'Fest- und Loslager: beide Ringe sichern',
    gen: () => ({ fest: pick(['links', 'rechts'] as const), innen: pick(['mutter', 'ring'] as const), aussen: pick(['deckel', 'ring'] as const), ...oo() }),
    draw: (p) => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, marken: 'AB' }),
    text: () => 'Die Welle sitzt in zwei Rillenkugellagern A und B (Halbschnitt, unten gleich). a) Welches ist das Festlager? b) Wie ist sein Innenring nach aussen gesichert? c) Wie ist sein Aussenring gesichert? d) Was gilt für den Aussenring des Loslagers?',
    asks: (p) => {
      const fb = p.fest === 'links' ? 'A' : 'B', lb = fb === 'A' ? 'B' : 'A';
      const mutter = 'Nutmutter mit Sicherungsblech', ring = 'Sicherungsring in einer Wellennut';
      const deckel = 'Gehäuseschulter und Deckel, verspannt', gring = 'Gehäuseschulter und Sicherungsring';
      return [
        wahl('a) Festlager', p.o[0], fb, [[lb, `Bei ${lb} hat der Aussenring links und rechts Spiel. Er kann verschieben: Loslager.`], ['Beide', 'Zwei Festlager würden die Welle bei Wärme verspannen.']]),
        wahl('b) Innenring', p.o[1], p.innen === 'mutter' ? mutter : ring, [
          [p.innen === 'mutter' ? ring : mutter, p.innen === 'mutter' ? 'Hier sitzt ein dickes Teil auf einem Gewinde: eine Nutmutter. Das dünne Blech dazwischen ist das Sicherungsblech.' : 'Hier sitzt nur ein dünner Ring in einer Nut, kein Gewinde.'],
          ['Wellenbund allein, ohne Teil aussen', 'Der Wellenbund stützt nur von innen. Aussen braucht es ein zweites Teil.'],
          ['Deckel mit Zentrieransatz', 'Der Deckel sitzt im Gehäuse. Er berührt den Innenring nicht.'],
        ]),
        wahl('c) Aussenring', p.o[2], p.aussen === 'deckel' ? deckel : gring, [
          [p.aussen === 'deckel' ? gring : deckel, p.aussen === 'deckel' ? 'In der Bohrung ist kein Sicherungsring. Der Ansatz des Deckels drückt auf den Aussenring.' : 'Der Deckel hat hier Spiel. Ein Sicherungsring in der Gehäusebohrung hält den Aussenring.'],
          ['Nicht gesichert, er hat axial Spiel', 'Das gilt für das Loslager. Beim Festlager liegt der Aussenring auf beiden Seiten an.'],
          ['Nur über die Kugeln vom Innenring aus', 'Die Kugeln übertragen die Kraft, aber der Ring muss im Gehäuse selbst gehalten sein.'],
        ]),
        wahl('d) Loslager aussen', p.o[3], 'Verschiebbar, mit Spiel zu beiden Seiten', [
          ['Zwischen Schulter und Deckel verspannt', 'Dann wäre es ein zweites Festlager. Die Welle könnte sich bei Wärme nicht dehnen.'],
          ['Mit Sicherungsring in der Bohrung gehalten', 'Beim Loslager ist der Aussenring frei. Der Innenring ist mit dem Sicherungsring gehalten.'],
          ['Mit einer Nutmutter axial angestellt', 'Eine Nutmutter sitzt auf der Welle, nicht im Gehäuse.'],
        ]),
      ];
    },
    tipps: () => ['Immer beide Ringe anschauen: Innenring auf der Welle, Aussenring im Gehäuse.', 'Festlager: Innenring und Aussenring liegen links und rechts an.', 'Loslager: Innenring fest auf der Welle, Aussenring mit Spiel.'],
    loesung: (p) => {
      const fb = p.fest === 'links' ? 'A' : 'B';
      return [
        `a) ${fb} ist das Festlager. Es nimmt radiale und axiale Kräfte auf.`,
        `b) Innenring: innen am Wellenbund, aussen ${p.innen === 'mutter' ? 'mit der Nutmutter und dem Sicherungsblech' : 'mit dem Sicherungsring in der Wellennut'}.`,
        `c) Aussenring: innen an der Gehäuseschulter, aussen ${p.aussen === 'deckel' ? 'mit dem Deckel verspannt (Zentrieransatz)' : 'mit dem Sicherungsring in der Gehäusebohrung'}.`,
        'd) Loslager: Innenring am Wellenbund und mit Sicherungsring. Der Aussenring hat Spiel und kann bei Wärmedehnung verschieben. Es nimmt nur radiale Kräfte auf.',
        'Aus der Prüfung: Es fehlte, wie der Aussenring gehalten ist (Deckel bzw. Dichtungsflansch verspannt). Immer beide Ringe beschreiben.',
        'Achtung: Ein Zylinderrollenlager ohne Borde an einem Ring (z. B. NU) oder ein Nadellager gleicht die Verschiebung im Lager selbst aus (Fachkunde S. 453). Dann sind als Loslager beide Ringe axial gehalten, wie links in der Prüfung (Aussenring mit dem Dichtungsflansch verspannt).',
      ];
    },
    loesungsbild: (p) => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, marken: 'namen', loesung: true }),
  }),
  // ------------------------------------------------------------ K-F40 Loslager als Zylinderrollenlager (Klausur Nr. 12)
  task({
    id: 'la78', karte: 'lagerung', stufe: 3, familie: 'bild', src: `${KL}; ${FK('453')}`,
    title: 'Loslager mit Zylinderrollenlager',
    gen: () => ({ fest: pick(['rechts', 'links'] as const), ...oo() }),
    draw: (p) => N.lagerungNU({ fest: p.fest }),
    text: () => 'Eine Welle sitzt in zwei verschiedenen Wälzlagern A und B (Halbschnitt, unten gleich). a) Welches ist das Loslager? b) Was für ein Lager ist es? c) Wie gleicht es die Wärmedehnung der Welle aus? d) und e) Wie sind seine Ringe axial gehalten? f) Wie ist das Festlager axial gesichert?',
    asks: (p) => {
      const lb = p.fest === 'rechts' ? 'A' : 'B', fb = lb === 'A' ? 'B' : 'A';
      return [
        wahl('a) Loslager', p.o[0], lb, [[fb, `${fb} ist ein Rillenkugellager. Innen- und Aussenring sind gehalten, die Kugel sitzt in einer Rille: Festlager.`], ['keines von beiden', 'Schau auf die Wälzkörper: Eines der Lager lässt die Verschiebung im Innern zu.']]),
        wahl('b) Lagerart', p.o[1], 'Zylinderrollenlager, Innenring ohne Borde', [
          ['Zylinderrollenlager, Aussenring ohne Borde', 'Im Bild hat der Aussenring links und rechts eine Borde. Glatt ist der Innenring (Bauform NU).'],
          ['Rillenkugellager, beide Ringe mit Laufrille', 'Der Wälzkörper ist im Schnitt ein Rechteck, keine Kugel.'],
          ['Kegelrollenlager, beide Ringe mit schräger Bahn', 'Die Rolle liegt parallel zur Wellenachse. Beim Kegelrollenlager liegt sie schräg.'],
        ]),
        wahl('c) Ausgleich der Wärmedehnung', p.o[2], 'Im Lager selbst: Der glatte Innenring verschiebt sich unter den Rollen.', [
          ['Im Gehäuse: Der ganze Aussenring verschiebt sich in der Bohrung.', 'Das gilt für ein Rillenkugellager als Loslager. Hier klemmt der Flansch (1) den Aussenring fest.'],
          ['Auf der Welle: Der ganze Innenring verschiebt sich auf dem Sitz.', 'Der Innenring hat Umfangslast und sitzt fest. Bund und Ring (2) halten ihn auch axial.'],
        ]),
        wahl('d) Aussenring des Loslagers', p.o[3], 'verspannt zwischen Gehäuseschulter und Dichtungsflansch (1)', [
          ['frei verschiebbar, mit Spiel zwischen Schulter und Flansch (1)', 'Der Ansatz des Flansches liegt am Aussenring an. Es hat kein Spiel.'],
          ['gehalten zwischen Gehäuseschulter und Sicherungsring (2)', 'Der Sicherungsring (2) sitzt auf der Welle. Er berührt den Aussenring nicht.'],
        ]),
        wahl('e) Innenring des Loslagers', p.o[4], 'zwischen Wellenbund und Sicherungsring (2)', [
          ['zwischen Wellenbund und Nutmutter (3)', 'Die Nutmutter (3) sitzt auf der anderen Seite, beim Festlager.'],
          ['zwischen Wellenbund und Dichtungsflansch (1)', 'Der Flansch gehört zum Gehäuse. Er darf den drehenden Innenring nicht berühren.'],
        ]),
        wahl('f) Festlager', p.o[5], 'innen mit Bund und Nutmutter (3), aussen mit Schulter und Deckel (4)', [
          ['innen mit Bund und Nutmutter (3), aussen mit Spiel zum Deckel (4)', 'Beim Festlager müssen beide Ringe gehalten sein. Der Deckel liegt am Aussenring an.'],
          ['innen mit Schulter und Deckel (4), aussen mit Bund und Nutmutter (3)', 'Vertauscht: Bund und Nutmutter gehören zur Welle, Schulter und Deckel zum Gehäuse.'],
        ]),
      ];
    },
    tipps: () => ['Schau zuerst die Wälzkörper an: Kugel oder Rolle?', 'Welcher Ring hat keine Borde? Dort kann sich das Lager in sich verschieben.', 'Axiale Sicherung: Immer beide Ringe beschreiben, innen auf der Welle und aussen im Gehäuse.'],
    loesung: (p) => {
      const lb = p.fest === 'rechts' ? 'A' : 'B', fb = lb === 'A' ? 'B' : 'A';
      return [
        `a) ${lb} ist das Loslager, ${fb} ist das Festlager (Rillenkugellager).`,
        'b) Zylinderrollenlager, Bauform NU: Der Aussenring hat zwei Borde, der Innenring ist glatt.',
        'c) Die Rollen liegen auf dem glatten Innenring. Wird die Welle warm, wandert der Innenring unter den Rollen mit. Die Verschiebung passiert also im Lager selbst (Fachkunde S. 453).',
        'd) Der Aussenring ist mit dem Dichtungsflansch gegen die Gehäuseschulter verspannt.',
        'e) Der Innenring liegt am Wellenbund. Aussen hält ihn der Sicherungsring in der Wellennut.',
        'f) Festlager: Innenring zwischen Wellenbund und Nutmutter mit Sicherungsblech. Aussenring mit dem Deckel gegen die Gehäuseschulter verspannt.',
        'Merke: Ein Loslager kann also auch zwei fest gehaltene Ringe haben. Dann muss die Verschiebung im Lager möglich sein.',
      ];
    },
    loesungsbild: (p) => N.lagerungNU({ fest: p.fest, loesung: true }),
  }),
  // ------------------------------------------------------------ 5 Fehler in der Lagerung (kreativ)
  task({
    id: 'la62', karte: 'lagerung', stufe: 3, familie: 'fehler', src: `${K}nach Fachkunde Metall S. 453`,
    title: 'Fehler in der Lagerung finden',
    gen: () => ({ f: pick(['zweiFest', 'ohneMutter', 'aussenFrei', 'ok'] as N.Fehl[]), fest: pick(['links', 'rechts'] as const), innen: pick(['mutter', 'ring'] as const), aussen: pick(['deckel', 'ring'] as const), ...oo() }),
    draw: (p) => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, fehler: p.f, marken: 'AB' }),
    text: () => 'Ein Lernender hat diese Lagerung gezeichnet (zwei Rillenkugellager A und B, Halbschnitt). Die Welle wird im Betrieb warm. Was stimmt?',
    asks: (p) => {
      const T: Record<N.Fehl, string> = {
        ok: 'Alles richtig: ein Festlager und ein Loslager',
        zweiFest: 'Beide Lager fest: Die Welle verspannt bei Wärme',
        ohneMutter: 'Innenring des Festlagers nur einseitig gestützt',
        aussenFrei: 'Aussenring des Festlagers nur einseitig gestützt',
      };
      const W: Record<N.Fehl, string> = {
        ok: 'Hier stimmt alles: Am Festlager liegen beide Ringe auf beiden Seiten an, am Loslager hat der Aussenring Spiel.',
        zweiFest: 'Bei A und B liegt der Aussenring an Schulter und Deckel an. Keines kann verschieben.',
        ohneMutter: 'Am Festlager fehlt aussen auf der Welle die Mutter oder der Sicherungsring.',
        aussenFrei: 'Am Festlager hat der Aussenring aussen Spiel. Weder Deckel noch Sicherungsring liegen an.',
      };
      const alle = (['ok', 'zweiFest', 'ohneMutter', 'aussenFrei'] as N.Fehl[]).filter((x) => x !== p.f);
      return [wahl('Befund', p.o[0], T[p.f], [...alle.map((x) => [T[x], W[p.f]] as [string, string]), ['Der Loslager-Innenring müsste Spiel haben', 'Der Innenring des Loslagers sitzt fest auf der Welle. Verschieben darf der Aussenring.']])];
    },
    tipps: () => ['Prüfe beim Festlager vier Stellen: Innenring links und rechts, Aussenring links und rechts.', 'Beim Loslager muss ein Ring axial Spiel haben (hier der Aussenring).', 'Liegt ein Ring nur auf einer Seite an, hält er die Axialkraft nur in eine Richtung.'],
    loesung: (p) => {
      const fb = p.fest === 'links' ? 'A' : 'B';
      const L: Record<N.Fehl, string[]> = {
        ok: [`Richtig gebaut. ${fb} ist das Festlager (beide Ringe auf beiden Seiten gehalten), das andere Lager ist das Loslager (Aussenring mit Spiel).`],
        zweiFest: ['Fehler: Beide Aussenringe sind zwischen Schulter und Deckel verspannt. Die warme Welle wird länger und drückt die Lager axial zusammen. Die Kugeln werden überlastet, das Lager wird heiss.', 'Abhilfe: Bei einem Lager dem Aussenring Spiel geben (Loslager).'],
        ohneMutter: [`Fehler: Am Festlager ${fb} liegt der Innenring nur am Wellenbund an. Eine Axialkraft nach aussen zieht die Welle aus dem Innenring.`, 'Abhilfe: Nutmutter mit Sicherungsblech oder Sicherungsring aussen am Innenring.'],
        aussenFrei: [`Fehler: Am Festlager ${fb} liegt der Aussenring nur an der Gehäuseschulter an. Eine Axialkraft nach aussen schiebt Lager und Welle weg.`, 'Abhilfe: Deckel mit Zentrieransatz verspannen oder Sicherungsring in die Gehäusebohrung.'],
      };
      return L[p.f];
    },
    loesungsbild: (p) => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, fehler: p.f, marken: 'AB', loesung: true }),
  }),
  // ------------------------------------------------------------ 6 Was wäre wenn: Wärmedehnung und zwei Festlager
  task({
    id: 'la63', karte: 'lagerung', stufe: 3, familie: 'waswaere', src: `${K}Wärmedehnung nach Tabellenbuch S. 51 und S. 125 (α_l Stahl)`,
    title: 'Warum ein Loslager? Wärmedehnung rechnen',
    gen: erst({ l: 1000, dT: 100, ...oo() }, () => ({ l: rng(300, 900, 50), dT: rng(20, 70, 5), ...oo() })),
    draw: () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'namen', loesung: true }),
    text: (p) => `Die Lager einer Stahlwelle sitzen ${fmt(p.l)} mm auseinander. Im Betrieb wird die Welle um Δt = ${p.dT} °C wärmer als das Gehäuse. Stahl, unlegiert, nach Tabellenbuch: α_l = ${alphaText(A_ST)} 1/°C. a) Um wie viel wird die Welle zwischen den Lagern länger? b) Was passiert, wenn beide Lager Festlager wären?`,
    asks: (p) => [
      { k: 'a) Δl', unit: 'mm', v: aenderung(A_ST, p.l, p.dT), d: 3 },
      wahl('b) zwei Festlager', p.o[0], 'Die Welle verspannt die Lager, sie werden heiss', [
        ['Nichts, die Kugeln weichen in der Rille aus', 'Die Kugeln haben kaum Axialluft. Die Dehnung drückt sie fest in die Laufbahn.'],
        ['Die Welle biegt sich und läuft dann leichter', 'Eine verspannte Welle läuft schwerer, nicht leichter.'],
        ['Nichts, das Gehäuse dehnt sich gleich stark mit', 'Das Gehäuse bleibt kälter. Genau der Unterschied macht das Problem.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: aenderung(A_ST, p.l / 1000, p.dT), msg: 'Du hast l in m eingesetzt, das Resultat aber in mm angegeben. Mit l in mm kommt Δl direkt in mm.' }],
    tipps: () => ['Tabellenbuch, Längenänderung: Δl = α_l · l₁ · Δt.', 'l₁ in mm einsetzen, dann ist Δl in mm.', 'Faustregel Stahl: 1 m und 100 °C geben etwa 1,2 mm.'],
    loesung: (p) => [
      'Formel ohne Zahlen: Δl = α_l · l₁ · Δt',
      eq(`Δl = ${alphaText(A_ST)} 1/°C · ${fmt(p.l)} mm · ${p.dT} °C = ${fmt(aenderung(A_ST, p.l, p.dT), 3)} mm`),
      'b) Mit zwei Festlagern kann die Welle nicht wachsen. Sie drückt die Lager axial zusammen. Die Lager werden heiss und fallen früh aus. Darum: ein Festlager, ein Loslager (Fachkunde: «Verspannen der Wälzkörper verhindern»).',
    ],
  }),
  // ------------------------------------------------------------ 7 Kurzzeichen: Lagerart und Bohrung
  task({
    id: 'la64', karte: 'waelz', stufe: 2, familie: 'bild', src: `${TB('273')}, ${NA('283')}`,
    title: 'Kurzzeichen lesen: Lagerart und Bohrung',
    gen: () => ({ i: rng(0, KZ.length - 1, 1), ...oo() }),
    draw: (p) => N.lagerKennung(KZ[p.i][0]),
    text: (p) => `Auf einem Wälzlager steht «${KZ[p.i][0]}». a) Welche Lagerart ist es? b) Wie gross ist die Bohrung d?`,
    asks: (p) => {
      const [, art, k] = KZ[p.i];
      return [
        wahl('a) Lagerart', p.o[0], ART_NAME[art], ART_NAH[art].map((x) => [ART_NAME[x], `«${ART_ZEICHEN[x]}» vorne stünde für ${ART_NAME[x]}. Hier steht «${ART_ZEICHEN[art]}».`] as [string, string])),
        { k: 'b) d', unit: 'mm', v: bohrungD(k), exakt: true },
      ];
    },
    fehler: (p) => {
      const k = KZ[p.i][2];
      const f = [];
      if (k >= 4) f.push({ ask: 1, v: k, msg: 'Das ist die Bohrungskennzahl. Ab 04 gilt d = Kennzahl · 5.' });
      if (k <= 3 && k * 5 > 0) f.push({ ask: 1, v: k * 5, msg: 'Für 00 bis 03 gilt die Tabelle: 10, 12, 15, 17 mm.' });
      return f;
    },
    tipps: () => ['Vorne steht die Lagerart: 6 Rillenkugel-, 7 Schrägkugel-, 3 Kegelrollen-, 5 Axial-Rillenkugellager, N Zylinderrollen-, NA Nadellager.', 'Dann die Massreihe, am Schluss zwei Ziffern: Bohrungskennzahl.', 'd = Kennzahl · 5 ab 04. 00 = 10, 01 = 12, 02 = 15, 03 = 17 mm.'],
    loesung: (p) => {
      const [kz, art, k] = KZ[p.i];
      return [
        'Formel ohne Zahlen: d = Kennzahl · 5 (ab 04)',
        `a) «${ART_ZEICHEN[art]}» = ${ART_NAME[art]}.`,
        k <= 3 ? `b) Kennzahl 0${k}: Tabellenwert d = ${bohrungD(k)} mm.` : `b) ${eq(`d = ${k} · 5 = ${bohrungD(k)} mm`)}`,
        `Aufbau: ${kz} = Lagerart, Massreihe (Breiten- und Durchmesserreihe), Bohrungskennzahl ${String(k).padStart(2, '0')}.${kz.endsWith('B') ? ' Der Buchstabe B am Schluss ist ein Nachsetzzeichen.' : ''}`,
      ];
    },
  }),
  // ------------------------------------------------------------ 8 Nachsetzzeichen
  task({
    id: 'la65', karte: 'waelz', stufe: 1, familie: 'begruenden', src: `${TB('273')}, ${FK('455')}`,
    title: 'Nachsetzzeichen: 2RS, 2Z, K, P2',
    gen: () => {
      const z = pick(Object.keys(NACH_NAH));
      // b) fragt nach einem anderen Zeichen als a), sonst verrät die Frage b) die Antwort a)
      return { z, basis: pick(['6206', '6305', '6008']), b: pick(B_ZIEL.filter((x) => x !== z)), ...oo() };
    },
    draw: (p) => N.lagerKennung(`${p.basis}-${p.z}`),
    text: (p) => `Auf einem Rillenkugellager steht «${p.basis}-${p.z}». a) Was bedeutet das Nachsetzzeichen ${p.z}? b) Welches Lager ${B_FRAGE[p.b]}?`,
    asks: (p) => [
      wahl(`a) ${p.z}`, p.o[0], NACH[p.z], NACH_NAH[p.z].map((x) => [NACH[x], `Das wäre «${x}».`] as [string, string])),
      wahl('b) Lager', p.o[1], `${p.basis}-${p.b}`, B_ZIEL.filter((x) => x !== p.b).map((x) => [`${p.basis}-${x}`, `${x} heisst: ${NACH[x]}.`] as [string, string])),
    ],
    tipps: () => ['Z = Deckscheibe (Blech), RS = Dichtscheibe (Gummi). Die 2 davor heisst: auf beiden Seiten.', 'K = kegelige Bohrung, P2 = höchste Genauigkeit.', 'Lager mit Dichtscheiben bekommen vom Hersteller eine Fettfüllung für die ganze Lebensdauer.'],
    loesung: (p) => [`a) ${p.z}: ${NACH[p.z]}.`, `b) ${p.basis}-${p.b}: ${NACH[p.b]}.`, 'Lager mit Dichtscheiben auf beiden Seiten (2RS) füllt der Hersteller mit Fett für die ganze Lebensdauer (Fachkunde S. 455).', 'Übersicht: Z / 2Z Deckscheibe, RS / 2RS Dichtscheibe, K kegelige Bohrung, E verstärkte Ausführung, P2 höchste Genauigkeit.'],
  }),
  // ------------------------------------------------------------ 9 Gleitlager: Flächenpressung und Werkstoff (FK S. 451 Beispiel)
  task({
    id: 'la66', karte: 'gleit', stufe: 2, familie: 'rechnen', src: FK('451'),
    title: 'Gleitlager: Flächenpressung und Werkstoff',
    gen: erst({ d: 50, l: 40, F: 50, ...oo() }, () => {
      for (;;) {
        const d = rng(20, 80, 5), l = rng(Math.ceil(0.6 * d / 5) * 5, Math.floor(1.2 * d / 5) * 5, 5), F = rng(2, 60, 0.5);
        const p = (F * 1000) / (d * l);
        if (p > 2 && p < 24.5 && P_ZUL.every(([, z]) => Math.abs(p - z) > 0.4)) return { d, l, F, ...oo() };
      }
    }),
    draw: (p) => N.zapfen({ d: `⌀${p.d}`, l: String(p.l), f: `F = ${fmt(p.F)} kN`, flaeche: true }),
    text: (p) => `Ein Lagerzapfen mit d = ${p.d} mm und l = ${p.l} mm nimmt die Lagerkraft F = ${fmt(p.F)} kN auf. a) Wie gross ist die tragende (projizierte) Fläche A? b) Wie gross ist die Flächenpressung p? c) Welcher Werkstoff reicht gerade noch?<br>Zulässige Flächenpressung p_zul: ${tabelleText()}`,
    asks: (p) => {
      const A = p.d * p.l, pv = (p.F * 1000) / A, w = werkstoffFuer(pv)!;
      return [
        { k: 'a) A', unit: 'mm²', v: A, exakt: true },
        { k: 'b) p', unit: 'N/mm²', v: pv, d: 2 },
        wahl('c) Werkstoff', p.o[0], w, P_ZUL.filter(([n]) => n !== w).slice(0, 4).map(([n, z]) => [n, z < pv ? `p_zul = ${fmt(z)} N/mm² ist kleiner als p = ${fmt(pv, 2)} N/mm². Das Lager würde überlastet.` : `p_zul = ${fmt(z)} N/mm² reicht auch, ist aber mehr als nötig. Gesucht ist der Werkstoff, der gerade noch reicht.`] as [string, string])),
      ];
    },
    fehler: (p) => [
      { ask: 1, v: (p.F * 1000) / (Math.PI * p.d * p.l), msg: 'Du hast die Mantelfläche π · d · l genommen. Tragend ist die projizierte Fläche A = d · l.' },
      { ask: 1, v: p.F / (p.d * p.l), msg: 'F in N einsetzen: 1 kN = 1000 N.' },
    ],
    tipps: () => ['Die tragende Fläche ist die Projektion des Zapfens: ein Rechteck d · l.', 'p = F : A, F in N, A in mm².', 'p_zul muss mindestens so gross sein wie p.'],
    loesung: (p) => {
      const A = p.d * p.l, pv = (p.F * 1000) / A;
      return [
        'Formel ohne Zahlen: p = F : (d · l)',
        eq(`A = d · l = ${p.d} mm · ${p.l} mm = ${fmt(A)} mm²`),
        eq(`p = F : A = ${fmt(p.F * 1000)} N : ${fmt(A)} mm² = ${fmt(pv, 2)} N/mm²`),
        `c) ${werkstoffFuer(pv)} mit p_zul = ${fmt(P_ZUL.find(([n]) => n === werkstoffFuer(pv))![1])} N/mm² ≥ p.`,
      ];
    },
  }),
  // ------------------------------------------------------------ 10 Gleitlager auslegen (umgekehrt, FK S. 451 Beispiel 2)
  task({
    id: 'la67', karte: 'gleit', stufe: 3, familie: 'umgekehrt', src: FK('451'),
    title: 'Gleitlager auslegen: Länge und Durchmesser',
    gen: erst({ F: 15, w: 3, ...oo() }, () => ({ F: rng(4, 40, 1), w: rng(0, 4, 1), ...oo() })),
    draw: () => N.zapfen({ d: 'd', l: 'l', f: 'F' }),
    text: (p) => `Ein Gleitlager aus ${P_ZUL[p.w][0]} (p_zul = ${fmt(P_ZUL[p.w][1])} N/mm²) soll F = ${p.F} kN aufnehmen. Der Durchmesser soll d ≈ 0,8 · l sein. a) Welche Fläche A braucht es? b) Wie lang muss das Lager sein? c) Welcher Durchmesser ergibt sich?`,
    asks: (p) => {
      const A = (p.F * 1000) / P_ZUL[p.w][1], l = Math.sqrt(A / 0.8);
      return [{ k: 'a) A_erf', unit: 'mm²', v: A }, { k: 'b) l', unit: 'mm', v: l }, { k: 'c) d', unit: 'mm', v: 0.8 * l }];
    },
    fehler: (p) => {
      const A = (p.F * 1000) / P_ZUL[p.w][1];
      return [{ ask: 1, v: A / 0.8, msg: 'A = 0,8 · l · l = 0,8 · l². Du musst noch die Wurzel ziehen.' }, { ask: 1, v: Math.sqrt(A), msg: 'Mit d = 0,8 · l ist A = 0,8 · l². Teile zuerst durch 0,8.' }];
    },
    tipps: () => ['A_erf = F : p_zul.', 'A = d · l = 0,8 · l · l = 0,8 · l².', 'l = √(A : 0,8), dann d = 0,8 · l.'],
    loesung: (p) => {
      const A = (p.F * 1000) / P_ZUL[p.w][1], l = Math.sqrt(A / 0.8);
      return [
        'Formel ohne Zahlen: A = F : p_zul; l = √(A : 0,8)',
        eq(`A = ${fmt(p.F * 1000)} N : ${fmt(P_ZUL[p.w][1])} N/mm² = ${fmt(A, 1)} mm²`),
        eq(`l = √(${fmt(A, 1)} mm² : 0,8) = ${fmt(l, 1)} mm`),
        eq(`d = 0,8 · ${fmt(l, 1)} mm = ${fmt(0.8 * l, 1)} mm`),
        'In der Praxis rundet man auf ein Normmass auf (Buch: l = 35 mm, gewählt d = 30 mm).',
      ];
    },
  }),
  // ------------------------------------------------------------ 11 Reibung im Gleitlager (FK S. 446 Beispiel)
  task({
    id: 'la68', karte: 'gleit', stufe: 3, familie: 'kette', src: FK('446'),
    title: 'Reibungskraft, Reibungsmoment und Wärme im Lager',
    gen: erst({ d: 40, F: 2.5, n: 500, mu: 0.04, t: 5, ...oo() }, () => ({ d: rng(30, 80, 5), F: rng(1, 10, 0.5), n: rng(200, 1500, 100), mu: pick([0.03, 0.04, 0.05, 0.06, 0.08]), t: rng(1, 8, 1), ...oo() })),
    draw: (p) => N.zapfen({ d: `⌀${p.d}`, l: '', f: 'F_N', n: `n = ${p.n}/min` }),
    text: (p) => `Ein Lagerzapfen mit d = ${p.d} mm nimmt F_N = ${fmt(p.F)} kN auf. Drehzahl n = ${p.n}/min, Reibungszahl µ = ${fmt(p.mu)}, Laufzeit t = ${p.t} h. Berechne a) die Reibungskraft F_R, b) das Reibungsmoment M_R, c) die Reibungsenergie W_R.`,
    asks: (p) => {
      const FR = p.mu * p.F * 1000, MR = FR * p.d / 2000, WR = (FR * Math.PI * (p.d / 1000) * p.n * p.t * 60) / 1e6;
      return [{ k: 'a) F_R', unit: 'N', v: FR }, { k: 'b) M_R', unit: 'N·m', v: MR }, { k: 'c) W_R', unit: 'MJ', v: WR, d: 3 }];
    },
    fehler: (p) => {
      const FR = p.mu * p.F * 1000;
      return [
        { ask: 1, v: FR * p.d / 1000, msg: 'Der Hebelarm ist der Radius r = d : 2, nicht der Durchmesser.' },
        { ask: 2, v: (FR * Math.PI * (p.d / 1000) * p.n * p.t) / 1e6, msg: 'n ist pro Minute. Die Zeit muss darum in Minuten stehen: t = h · 60.' },
      ];
    },
    tipps: () => ['F_R = µ · F_N (F_N in N).', 'M_R = F_R · r, r in m.', 'W_R = F_R · v · t = F_R · π · d · n · t, mit d in m, n in 1/min und t in min.'],
    loesung: (p) => {
      const FR = p.mu * p.F * 1000, MR = FR * p.d / 2000, WR = (FR * Math.PI * (p.d / 1000) * p.n * p.t * 60) / 1e6;
      return [
        'Formel ohne Zahlen: F_R = µ · F_N; M_R = F_R · r; W_R = F_R · π · d · n · t',
        eq(`F_R = ${fmt(p.mu)} · ${fmt(p.F * 1000)} N = ${fmt(FR)} N`),
        eq(`M_R = ${fmt(FR)} N · ${fmt(p.d / 2000, 4)} m = ${fmt(MR, 2)} N·m`),
        eq(`W_R = ${fmt(FR)} N · π · ${fmt(p.d / 1000, 3)} m · ${p.n}/min · ${p.t * 60} min = ${fmt(WR, 3)} MJ`),
        'Diese Energie wird zu Wärme. Das Öl muss sie abführen.',
      ];
    },
  }),
  // ------------------------------------------------------------ 12 Schmierstoff-Bezeichnung
  task({
    id: 'la69', karte: 'lagerung', stufe: 2, familie: 'bild', src: TB('281–282'),
    title: 'Schmieröl und Schmierfett: Bezeichnung lesen',
    gen: () => {
      const s = Math.random() < 0.5 ? oel() : fett();
      return { s, j: rng(0, s.teile.length - 1, 1), ...oo() };
    },
    draw: (p) => N.etikett(p.s.art, p.s.zeichen),
    text: (p) => `Auf dem Gebinde steht «${p.s.zeichen}». a) Was bedeutet «${p.s.teile[p.j].z}»? b) ${p.s.art === 'oel' ? 'Welche kinematische Viskosität (Mittelwert bei 40 °C) hat das Öl?' : 'Bis zu welcher Temperatur darf das Fett höchstens eingesetzt werden?'}`,
    asks: (p) => {
      const richtig = p.s.teile[p.j].bed;
      const falsch = (p.s.art === 'oel'
        ? [BED.C, BED.PG, BED.L, BED.P, BED.VG, BED.NLGI, BED.K]
        : [BED.K, BED.SI, BED.NLGI, BED.OBEN, BED.UNTEN, BED.VG, BED.C]).filter((b) => b !== richtig).slice(0, 3);
      return [
        wahl(`a) «${p.s.teile[p.j].z}»`, p.o[0], richtig, falsch.map((b) => [b, `«${p.s.teile[p.j].z}» steht für: ${richtig}.`] as [string, string])),
        { k: p.s.art === 'oel' ? 'b) ν' : 'b) ϑ_max', unit: p.s.art === 'oel' ? 'mm²/s' : '°C', v: p.s.zahl, exakt: true },
      ];
    },
    tipps: (p) => p.s.art === 'oel'
      ? ['Aufbau: Kennbuchstabe (C, PG …), Zusatzbuchstaben (L, P), Zahl = ISO-Viskositätsklasse.', 'L = Korrosionsschutz und Alterung, P = gegen Verschleiss im Mischreibungsgebiet.', 'Die Zahl ist die mittlere Viskosität in mm²/s bei 40 °C, z. B. VG 100 → 90 bis 110.']
      : ['Aufbau: K (Wälz- und Gleitlager), Grundöl (SI = Silikon), NLGI-Klasse, Buchstabe für die obere Temperatur, Zahl für die untere.', 'Obere Temperatur: E +80, G +100, K +120, N +140, P +160, R +180 °C.', 'Die Zahl hinten (z. B. −20) ist die untere Gebrauchstemperatur.'],
    loesung: (p) => [
      `a) «${p.s.teile[p.j].z}»: ${p.s.teile[p.j].bed}.`,
      `Ganz gelesen: ${p.s.teile.map((t: Teil) => `${t.z} = ${t.bed}`).join('; ')}.`,
      p.s.art === 'oel' ? `b) ISO VG ${p.s.zahl}: Mittelwert ${p.s.zahl} mm²/s bei 40 °C.` : `b) Obere Gebrauchstemperatur +${p.s.zahl} °C.`,
    ],
  }),
  // ------------------------------------------------------------ 13 Reibungszustände und Reibungsarten (FK S. 447)
  task({
    id: 'la70', karte: 'gleit', stufe: 1, familie: 'bild', src: FK('447'),
    title: 'Reibungszustände und Reibungsarten',
    gen: () => ({ z: pick(['fest', 'misch', 'fluessig'] as N.Zustand[]), ...oo() }),
    draw: (p) => N.reibung(p.z),
    text: () => 'Das Bild zeigt zwei Gleitflächen stark vergrössert. a) Welcher Reibungszustand ist es? b) Wann tritt er im Gleitlager auf? c) Welche Reibungsart tritt in einem Rillenkugellager auf?',
    asks: (p) => {
      const wann: Record<N.Zustand, string> = {
        fest: 'Ohne Schmierstoff: die Flächen können fressen',
        misch: 'Beim Anlaufen oder mit zu wenig Schmierstoff',
        fluessig: 'Bei genügend Drehzahl: die Welle schwimmt',
      };
      const zs: N.Zustand[] = ['fest', 'misch', 'fluessig'];
      return [
        wahl('a) Zustand', p.o[0], N.ZUSTAND_NAME[p.z], [...zs.filter((x) => x !== p.z).map((x) => [N.ZUSTAND_NAME[x], `Schau, ob Öl dazwischen ist und ob sich die Spitzen berühren.`] as [string, string]), ['Wälzreibung', 'Wälzreibung gibt es bei abrollenden Teilen, nicht bei Gleitflächen.']]),
        wahl('b) wann', p.o[1], wann[p.z], [...zs.filter((x) => x !== p.z).map((x) => [wann[x], `Das gehört zur ${N.ZUSTAND_NAME[x]}.`] as [string, string]), ['Nur im Wälzlager beim Abrollen', 'Im Bild gleiten zwei Flächen. Das ist ein Gleitlager.']]),
        wahl('c) Rillenkugellager', p.o[2], 'Wälzreibung', [
          ['Rollreibung', 'Reine Rollreibung gibt es z. B. bei Zylinderrollen. Die Kugel berührt die Rille auf verschiedenen Durchmessern, darum gleitet sie auch.'],
          ['Gleitreibung', 'Die Kugel rollt hauptsächlich. Nur ein Teil ist Gleiten.'],
          ['Haftreibung', 'Haftreibung gibt es nur in Ruhe.'],
        ]),
      ];
    },
    tipps: () => ['Berühren sich die Spitzen? Ist Öl dazwischen?', 'Anfahren: Mischreibung. Lauf mit genug Drehzahl: Flüssigkeitsreibung.', 'Wälzreibung = Rollen und Gleiten zugleich. Darum müssen auch Wälzlager geschmiert werden.'],
    loesung: (p) => [
      `a) ${N.ZUSTAND_NAME[p.z]}.`,
      'Festkörperreibung: Flächen berühren sich, Gefahr des Fressens. Mischreibung: beim Anlaufen oder bei zu wenig Schmierstoff, Flächen berühren sich noch an einzelnen Stellen, nicht für Dauerbetrieb. Flüssigkeitsreibung: Flächen ganz getrennt, sehr kleine Reibung.',
      'c) Wälzreibung: Die Kugel berührt die Rille auf verschiedenen Durchmessern. Mit dem Abrollen ist ein Gleiten verbunden.',
    ],
  }),
  // ------------------------------------------------------------ 14 Montage (kreativ, Fehler finden)
  task({
    id: 'la71', karte: 'lagerung', stufe: 2, familie: 'fehler', src: `${K}nach Fachkunde Metall S. 454–455`,
    title: 'Lager einpressen: richtig oder falsch?',
    gen: () => ({ links: pick(['innen', 'aussen'] as const), ...oo() }), // links = oberes Bild 1
    draw: (p) => N.montage(p.links),
    text: () => 'Ein Rillenkugellager wird mit Übermass auf die Welle gepresst. a) Welches Bild zeigt die richtige Montage? b) Was geschieht im falschen Bild? c) Ein grosses Lager sitzt sehr streng. Wie montiert man es leichter?',
    asks: (p) => {
      const r = p.links === 'innen' ? '1' : '2', f = r === '1' ? '2' : '1';
      return [
        wahl('a) richtig', p.o[0], `Bild ${r}`, [[`Bild ${f}`, `In Bild ${f} drückt die Hülse auf den Aussenring. Die Kraft geht durch die Kugeln.`], ['Beide sind richtig', 'Die Kraft darf nie über die Wälzkörper gehen.']]),
        wahl('b) falsches Bild', p.o[1], 'Die Kugeln drücken Dellen in die Laufbahn ein', [
          ['Die Hülse ist zu kurz: das Lager sitzt schief', 'Die Länge der Hülse ist nicht das Problem.'],
          ['Der Aussenring dehnt sich und sitzt dann lose', 'Der Aussenring wird nicht gedehnt. Die Kugeln werden in die Laufbahn gedrückt.'],
          ['Nichts, das Lager ist ja aus gehärtetem Stahl', 'Gerade gehärtete Laufbahnen bekommen bei Schlag und Druck über die Kugeln Eindrücke.'],
        ]),
        wahl('c) grosses Lager', p.o[2], 'Im Ölbad auf 80 °C bis 100 °C erwärmen', [
          ['Mit der Flamme auf etwa 300 °C erwärmen', 'Zu heiss: Das Lager verliert Härte. Höchstens etwa 100 °C.'],
          ['Mit dem Hammer auf den Aussenring schlagen', 'Dann gehen die Schläge über die Kugeln. Das schädigt die Laufbahnen.'],
          ['Ohne Übermass auf die Welle schieben', 'Der Ring mit Umfangslast braucht Übermass, sonst wandert er.'],
        ]),
      ];
    },
    tipps: () => ['Der Innenring sitzt mit Übermass auf der Welle.', 'Die Hülse muss am Ring mit der festen Passung ansetzen.', 'Grosse Lager werden erwärmt, damit sie sich dehnen.'],
    loesung: (p) => [
      `a) Bild ${p.links === 'innen' ? '1' : '2'}: Die Hülse drückt auf den Innenring, also auf den Ring mit der festen Passung.`,
      'b) Im falschen Bild geht die Einpresskraft durch die Kugeln. Die Laufbahnen bekommen Eindrücke, das Lager wird laut und fällt früh aus.',
      'c) Grosse Lager im Ölbad oder mit einem elektrischen Heizgerät auf 80 °C bis 100 °C erwärmen. Beim Ausbau gilt dasselbe: Abziehkraft nicht über die Wälzkörper.',
    ],
  }),
  // ------------------------------------------------------------ 15 Toleranzklasse der Gehäusebohrung (NA S. 288)
  task({
    id: 'la72', karte: 'lagerung', stufe: 3, familie: 'waswaere', src: NA('287–288'),
    title: 'Gehäusebohrung: Lastfall und Toleranzklasse',
    gen: () => ({ i: rng(0, GEH.length - 1, 1), ...oo() }),
    text: (p) => `${GEH[p.i][0]} a) Welchen Lastfall hat der Aussenring? b) Welche Toleranzklasse wählst du für die Gehäusebohrung (Normen-Auszug, Tabelle Gehäuse)?`,
    asks: (p) => {
      const [, last, tk, why] = GEH[p.i];
      const lasten = (['punkt', 'umfang', 'unbestimmt'] as const).filter((x) => x !== last);
      return [
        wahl('a) Lastfall', p.o[0], LAST_NAME[last], lasten.map((x) => [LAST_NAME[x], why] as [string, string])),
        wahl('b) Toleranzklasse', p.o[1], tk, ['H7', 'K7', 'M7', 'N7', 'P7'].filter((x) => x !== tk).map((x) => [x, why] as [string, string])),
      ];
    },
    tipps: () => ['Welcher Ring dreht gegenüber der Last? Der hat Umfangslast und braucht einen festen Sitz.', 'Steht der Aussenring zur Last still: Punktlast, er darf verschiebbar sein (H7).', 'Umfangslast am Aussenring: je grösser die Last, desto fester (M7 → N7 → P7).'],
    loesung: (p) => [`a) ${LAST_NAME[GEH[p.i][1]]}. b) ${GEH[p.i][2]}.`, GEH[p.i][3], 'Merke: Die Lagerringe selbst sind ausserhalb des ISO-Systems toleriert. Man wählt nur das Toleranzfeld von Welle und Gehäuse.'],
  }),
  // ------------------------------------------------------------ 16 Kombinierte Lager (TB S. 124 unten)
  task({
    id: 'la73', karte: 'darstellung', stufe: 2, familie: 'bild', src: 'Tabellenbuch S. 124',
    title: 'Kombinierte Lager im Sinnbild',
    gen: () => ({ a: pick(['nadelSchraeg', 'axialNadel'] as N.Kombi[]), ...oo() }),
    draw: (p) => N.kombiSinnbild(p.a),
    text: () => 'Das Sinnbild zeigt ein kombiniertes Lager in der detaillierten vereinfachten Darstellung. a) Wie heisst es? b) Welcher Teil des Sinnbilds steht für das Lager, das axiale Kräfte aufnimmt?',
    asks: (p) => {
      const NAME: Record<N.Kombi, string> = { nadelSchraeg: 'Kombiniertes Radial-Nadellager mit Schrägkugellager', axialNadel: 'Kombiniertes Axial-Kugellager mit Radial-Nadellager' };
      const andere = p.a === 'nadelSchraeg' ? 'axialNadel' : 'nadelSchraeg';
      const teil = p.a === 'nadelSchraeg' ? 'Der Teil mit der schrägen langen Linie' : 'Der Teil mit der senkrechten langen Linie';
      return [
        wahl('a) Name', p.o[0], NAME[p.a], [
          [NAME[andere as N.Kombi], p.a === 'nadelSchraeg' ? 'Hier gibt es keine senkrechte Linie und keinen L-förmigen Umriss.' : 'Hier gibt es keine schräge Linie.'],
          ...(p.a === 'nadelSchraeg'
            ? [['Kombiniertes Radial-Nadellager mit Rillenkugellager', 'Ein Rillenkugellager hätte eine waagrechte Linie. Hier ist die zweite Linie schräg.'],
              ['Kombiniertes Radial-Nadellager mit Pendelkugellager', 'Ein Pendellager hätte eine gebogene Linie. Hier ist sie gerade.']]
            : [['Kombiniertes Axial-Kugellager mit Zylinderrollenlager', 'Der flache, breite Teil mit der Linie oben ist ein Nadellager.'],
              ['Kombiniertes Axial-Pendelrollenlager mit Radial-Nadellager', 'Ein Pendellager hätte eine gebogene Linie. Hier ist die senkrechte Linie gerade.']]) as [string, string][],
        ]),
        wahl('b) axial', p.o[1], teil, [
          [p.a === 'nadelSchraeg' ? 'Der Teil mit der senkrechten langen Linie' : 'Der Teil mit der schrägen langen Linie', 'Diese Linie gibt es in diesem Sinnbild nicht.'],
          ['Der Teil mit der waagrechten langen Linie', 'Waagrecht = Achse des Wälzelements parallel zur Welle: Radiallager (hier das Nadellager).'],
          ['Das Quadrat mit dem Kreuz', 'Ein Quadrat mit freistehendem Kreuz ist die vereinfachte Darstellung eines Wälzlagers allgemein.'],
        ]),
      ];
    },
    tipps: () => ['Lange Linie = Achse des Wälzelements. Kurzer Strich = eine Reihe.', 'Waagrecht = radial, schräg = radial und axial, senkrecht = axial.', 'Flacher, breiter Umriss = Nadellager.'],
    loesung: (p) => p.a === 'nadelSchraeg'
      ? ['a) Kombiniertes Radial-Nadellager mit Schrägkugellager: waagrechte Linie mit Strich (Nadeln), daneben schräge Linie mit Strich (Kugeln, schräg).', 'b) Den axialen Anteil trägt das Schrägkugellager (schräge Linie).']
      : ['a) Kombiniertes Axial-Kugellager mit Radial-Nadellager: L-förmiger Umriss. Links senkrechte Linie (Axial-Kugellager), rechts waagrechte Linie im flachen Teil (Nadellager).', 'b) Die axiale Kraft trägt das Axial-Kugellager (senkrechte Linie).'],
  }),
];

// ============================================================ Karteikarten (Abgleich P29)
const kk = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE_ABGLEICH: Begriff[] = [
  kk('Welches Lager einer Welle nimmt die ganze Axialkraft auf, weil Innen- und Aussenring auf beiden Seiten gehalten sind?', 'Festlager',
    'Innenring zwischen Wellenbund und Nutmutter (oder Sicherungsring), Aussenring zwischen Gehäuseschulter und Deckel.',
    { falle: 'Immer beide Ringe beschreiben, auch den Aussenring.', bild: () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'namen', loesung: true }) }),
  kk('Welches Lager lässt die Wärmedehnung der Welle zu, weil ein Ring axial verschiebbar ist?', 'Loslager',
    'Es nimmt nur radiale Kräfte auf. Meist hat der Aussenring Spiel im Gehäuse.',
    { merk: 'Ein Festlager, ein Loslager: so verspannt die warme Welle nichts.' }),
  kk('Welche Reibungsart tritt im Rillenkugellager auf, weil die Kugel rollt und dabei auch etwas gleitet?', 'Wälzreibung',
    'Die Kugel berührt die Rille auf verschiedenen Durchmessern. Darum gleitet sie beim Abrollen auch ein wenig.',
    { falle: 'Nicht «Rollreibung». Darum müssen auch Wälzlager geschmiert werden.' }),
  kk('Welches Lager hat Rollen unter etwa 45°, Scheiben quer zur Achse und eine kugelige Gehäusescheibe?', 'Axial-Pendelrollenlager',
    'Es trägt sehr grosse Axialkräfte und nur wenig radial. Es gleicht Fluchtungsfehler aus.',
    { falle: 'Nicht mit dem Kegelrollenlager verwechseln: dort ist die Rolle nur leicht schräg und die Ringe liegen um die Achse.', bild: () => B.lagerSchnitt('axialpendel', { name: true, kraefte: true }) }),
  kk('Wie heisst die Kraft pro projizierter Lagerfläche d · l im Gleitlager?', 'Flächenpressung p',
    'p = F : (d · l). Sie darf die zulässige Pressung des Lagerwerkstoffs nicht überschreiten.',
    { bsp: 'd = 50 mm, l = 40 mm, F = 50 kN → p = 25 N/mm² → G-CuSn12.' }),
  kk('Was bedeutet das Nachsetzzeichen 2RS an einem Wälzlager?', 'Dichtscheiben auf beiden Seiten',
    'Das Lager ist beidseitig abgedichtet und ab Werk mit Fett für die Lebensdauer gefüllt.',
    { falle: '2Z heisst Deckscheiben (Blech), RS heisst Dichtscheibe (Gummi).' }),
];
