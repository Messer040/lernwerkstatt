// Bild-Erklärung zum Abgleich mit Klausur, Tabellenbuch und Normen-Auszug: la58 bis la72 und la78 bis la82.
import type { SchrittMap } from '../../../core/erklaerung';
import { C as F, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { alphaText, WERKSTOFF } from '../pressverband/daten';
import { bohrungD, P_ZUL, werkstoffFuer } from './aufgaben-abgleich';
import { KOERPERSATZ, KRAFTSATZ, NICHTSATZ, RINGSATZ } from './erklaerung-grund';
import {
  amLager, axialLager, B, drucklinie, koerper, lastBild, markeAm, mitPfeilen, N, nameAm, ring, ringeFarbig, stuetze, tafel, vergleich, wort, zerlegt, marke,
} from './erklaerung-bilder';

const rund = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
const schnitt = (t: B.Typ, name = false): Bild => () => B.lagerSchnitt(t, { name });
export const PFEIL = ['kein Pfeil', 'kleiner Pfeil', 'mittlerer Pfeil', 'grosser Pfeil'];
const GR = ['', 'klein', 'mittel', 'gross'];
const axText = (t: B.Typ) => { const k = B.KRAFT[t]; return k.a ? `${GR[k.a]}, ${k.beide ? 'von beiden Seiten' : 'nur von einer Seite'}` : 'kein Pfeil (keine Axialkraft)'; };

/** Radialpfeil: Grösse begründet. */
export const RADIAL: Record<B.Typ, string> = {
  rille: 'Die Kugel trägt quer zur Achse, berührt den Ring aber nur fast in einem Punkt. Eine Rolle trägt mehr.',
  zylinder: 'Die Rolle liegt auf ihrer ganzen Länge auf. Quer zur Achse trägt das Lager darum sehr viel.',
  nadel: 'Die lange Nadel liegt auf ihrer ganzen Länge auf. Quer zur Achse trägt das Lager darum sehr viel.',
  kegel: 'Die Kegelrolle liegt auf ihrer ganzen Länge auf und steht nur wenig schräg. Quer zur Achse trägt sie sehr viel.',
  schraeg: 'Die Kugel trägt quer zur Achse, berührt den Ring aber nur fast in einem Punkt. Eine Rolle trägt mehr.',
  pendelrolle: 'Zwei Reihen Rollen tragen nebeneinander. Quer zur Achse trägt das Lager darum sehr viel.',
  axialrille: 'Die Scheiben stehen links und rechts der Kugel. Quer zur Achse liegt nichts dahinter, was stützt.',
  axialpendel: 'Die Rollen stehen stark schräg. Sie stützen vor allem längs und nur ein wenig quer zur Achse.',
};
/** Axialpfeil: Grösse und Seiten begründet. */
export const AXIAL: Record<B.Typ, string> = {
  rille: 'Schiebe die Welle in Gedanken längs. Die Kugel stösst links und rechts an eine Schulter. Die Schultern sind aber niedrig.',
  zylinder: 'Schiebe die Welle in Gedanken längs. Der glatte Innenring rutscht unter den Rollen weg. Nichts hält ihn.',
  nadel: 'Schiebe die Welle in Gedanken längs. Der glatte Innenring rutscht unter den Nadeln weg. Nichts hält ihn.',
  kegel: 'Schiebe den Innenring nach links: Er drückt die Rolle in die schräge Bahn und wird gehalten. Nach rechts löst er sich.',
  schraeg: 'Schiebe den Innenring nach links: Die Kugel klemmt zwischen den zwei hohen Schultern. Nach rechts fehlt die Schulter.',
  pendelrolle: 'Die zwei Rollenreihen stehen gegeneinander schräg. Eine stützt nach links, die andere nach rechts.',
  axialrille: 'Drücke die Wellenscheibe gegen die Kugel: Die Gehäusescheibe hält dagegen. Ziehst du sie weg, hält nichts.',
  axialpendel: 'Drücke die Wellenscheibe gegen die Rollen: Die Gehäusescheibe fängt den Schub auf. In die andere Richtung hält nichts.',
};
const DRUCKTEXT: Record<B.Typ, string> = {
  rille: 'Sie steht quer zur Achse. Darum ist der Radialpfeil länger als die Axialpfeile.',
  zylinder: 'Sie steht genau quer zur Achse. Quer heisst radial, längs bleibt nichts übrig.',
  nadel: 'Sie steht genau quer zur Achse. Quer heisst radial, längs bleibt nichts übrig.',
  kegel: 'Sie steht schräg. Das Lager braucht also beide Pfeile, und axial nur einen.',
  schraeg: 'Sie steht schräg. Das Lager braucht also beide Pfeile, und axial nur einen.',
  pendelrolle: 'Es gibt zwei Linien, gegeneinander geneigt. Darum axial zwei Pfeile. Sie stehen steil, darum ist radial mehr möglich.',
  axialrille: 'Sie liegt längs zur Achse. Längs heisst axial, quer bleibt nichts übrig.',
  axialpendel: 'Sie steht stark schräg. Darum ist der Axialpfeil lang und der Radialpfeil kurz.',
};
const RICHT = { r: 'nach rechts', l: 'nach links', b: 'von beiden Seiten' } as const;
const pfeilWort = (t: B.Typ) => { const r = B.RICHTUNG[t]; return r ? `${GR[B.KRAFT[t].a]}, ${RICHT[r]}` : 'kein Pfeil'; };

/** Zwei Lager mit Pfeilen; w = welche Lager und was. */
const zwei = (t: B.Typ[], w: ('' | 'r' | 'ra')[]): Bild => () => {
  const s = B.zweiLager(t[0], t[1], { name: true });
  t.forEach((x, i) => { if (w[i]) B.lagerPfeile(s, s, B.ZWEI_X[i], B.KRAFT[x].r, w[i] === 'ra' ? B.RICHTUNG[x] : null, B.KRAFT[x].a); });
  return s;
};

// ---------- eigene Bilder ----------
/** Lager liegt im warmen Öl, die Bohrung wird grösser. */
const oelbad: Bild = () => {
  const s = blatt(270, 'Lager im Ölbad erwärmen'), k = (r: number, f: string) => s.append(el('circle', { cx: 200, cy: 150, r, fill: f, stroke: F.INK, 'stroke-width': 1.7 }));
  s.append(el('rect', { x: 70, y: 62, width: 260, height: 180, fill: '#f6dc8a', stroke: 'none' }));
  s.append(el('path', { d: 'M70,36 L70,242 L330,242 L330,36', fill: 'none', stroke: F.INK, 'stroke-width': 4 }));
  k(76, '#d5d9df'); k(62, '#f6dc8a'); k(42, '#d5d9df'); k(28, '#f6dc8a');
  for (let i = 0; i < 9; i++) { const a = (i * 2 * Math.PI) / 9; s.append(el('circle', { cx: 200 + 52 * Math.cos(a), cy: 150 + 52 * Math.sin(a), r: 10, fill: '#f4f7fb', stroke: F.INK, 'stroke-width': 1.4 })); }
  for (const q of [0, 1, 2, 3]) { const a = (q * Math.PI) / 2 + Math.PI / 4, c = Math.cos(a), d = Math.sin(a); line(s, 200 + 8 * c, 150 + 8 * d, 200 + 25 * c, 150 + 25 * d, { stroke: F.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') }); }
  txt(s, 350, 90, '80 °C bis 100 °C', { 'font-size': 23, 'font-weight': 700, fill: '#c2410c' });
  txt(s, 350, 130, 'Lager wird warm', { 'font-size': 21 });
  txt(s, 350, 160, 'Bohrung wird grösser', { 'font-size': 21, fill: F.L });
  return s;
};
/** Stab mit Wärmedehnung (stark übertrieben). */
const stab = (l: string, dl: string): Bild => () => {
  const s = blatt(190, 'Welle zwischen den Lagern, kalt und warm');
  const r = (y: number, w: number, f: string) => s.append(el('rect', { x: 130, y, width: w, height: 38, fill: f, stroke: F.INK, 'stroke-width': 1.7 }));
  r(40, 380, F.STAHL); r(110, 430, '#f3b8a2');
  txt(s, 20, 66, 'kalt', { 'font-size': 21 }); txt(s, 20, 136, 'warm', { 'font-size': 21, fill: '#c2410c' });
  txt(s, 320, 67, l, { 'font-size': 21, 'text-anchor': 'middle', fill: F.L, 'font-weight': 600 });
  line(s, 510, 78, 510, 172, { stroke: F.L, 'stroke-dasharray': '6 4' }); line(s, 560, 148, 560, 172, { stroke: F.L });
  line(s, 510, 164, 560, 164, { stroke: F.L, 'stroke-width': 2, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, 500, 172, dl, { 'font-size': 21, 'text-anchor': 'end', fill: F.L, 'font-weight': 600 });
  return s;
};
/** Pressung über die Fläche verteilt: Sicht längs auf die Projektion d × l. */
const projektion = (d: string, l: string, A: string): Bild => () => {
  const s = blatt(260, 'Projizierte Fläche');
  s.append(el('circle', { cx: 120, cy: 130, r: 70, fill: F.STAHL, stroke: F.INK, 'stroke-width': 1.7 }));
  line(s, 120, 60, 330, 60, { stroke: F.L, 'stroke-dasharray': '6 4' }); line(s, 120, 200, 330, 200, { stroke: F.L, 'stroke-dasharray': '6 4' });
  line(s, 120, 52, 120, 208, { stroke: F.L, 'stroke-width': 4 });
  s.append(el('rect', { x: 330, y: 60, width: 180, height: 140, fill: '#cfe2f7', stroke: F.L, 'stroke-width': 2.4 }));
  txt(s, 420, 138, A, { 'font-size': 23, 'text-anchor': 'middle', 'font-weight': 700, fill: F.L });
  txt(s, 522, 138, d, { 'font-size': 21, fill: F.L }); txt(s, 420, 232, l, { 'font-size': 21, 'text-anchor': 'middle', fill: F.L });
  txt(s, 120, 238, 'Zapfen', { 'font-size': 21, 'text-anchor': 'middle' });
  return s;
};

// ---------- Kurzzeichen (wie KZ in aufgaben-abgleich.ts) ----------
const KZ: [string, string, number][] = [
  ['6208', 'rk1', 8], ['6305', 'rk1', 5], ['6002', 'rk1', 2], ['6203', 'rk1', 3], ['6010', 'rk1', 10], ['4206', 'rk2', 6], ['7206B', 'sk1', 6], ['7310B', 'sk1', 10], ['1208', 'pk', 8], ['22210', 'pr', 10],
  ['30210', 'kr', 10], ['30306', 'kr', 6], ['51208', 'ark', 8], ['51312', 'ark', 12], ['81210', 'azr', 10], ['NU2210', 'zr', 10], ['NUP2208', 'zr', 8], ['NA4908', 'na', 8], ['QJ208', 'qj', 8], ['6201', 'rk1', 1],
];
/** Lagerart: [Zeichen vorne, Name, Satz gegen die nächste Verwechslung] */
const ART: Record<string, [string, string, string]> = {
  rk1: ['6', 'Rillenkugellager, einreihig', 'Die Ziffer 4 stünde für das zweireihige Rillenkugellager, die 7 für das Schrägkugellager.'],
  rk2: ['4', 'Rillenkugellager, zweireihig', 'Das einreihige Rillenkugellager beginnt mit 6.'],
  sk1: ['7', 'Schrägkugellager, einreihig', 'Das Rillenkugellager beginnt mit 6.'],
  pk: ['1', 'Pendelkugellager', 'Das Rillenkugellager beginnt mit 6, das Tonnen- und Pendelrollenlager mit 2.'],
  pr: ['2', 'Tonnen- und Pendelrollenlager', 'Das Pendelkugellager beginnt mit 1, das Kegelrollenlager mit 3.'],
  kr: ['3', 'Kegelrollenlager', 'Das Zylinderrollenlager beginnt mit einem N, das Pendelrollenlager mit 2.'],
  ark: ['5', 'Axial-Rillenkugellager', 'Das gewöhnliche Rillenkugellager beginnt mit 6.'],
  azr: ['8', 'Axial-Zylinderrollenlager', 'Das radiale Zylinderrollenlager beginnt mit N, das Axial-Rillenkugellager mit 5.'],
  zr: ['N', 'Zylinderrollenlager', 'Weitere Buchstaben nach dem N sagen, wo die Borde sitzen. NA wäre das Nadellager.'],
  na: ['NA', 'Nadellager', 'NU, NJ oder NUP wären Zylinderrollenlager.'],
  qj: ['QJ', 'Vierpunktlager', 'Das Schrägkugellager beginnt mit 7.'],
};

// ---------- Nachsetzzeichen ----------
const NACH: Record<string, [string, string, string]> = {
  '2RS': ['Lager mit Dichtscheibe auf beiden Seiten', 'RS ist eine Dichtscheibe aus Gummi. Die 2 davor zählt die Seiten: links und rechts.', '2Z wären Deckscheiben aus Blech. Sie berühren den Innenring nicht.'],
  RS: ['Lager mit Dichtscheibe auf einer Seite', 'RS ist eine Dichtscheibe aus Gummi. Davor steht keine 2. Also sitzt sie nur auf einer Seite.', 'Für beide Seiten stünde 2RS.'],
  '2Z': ['Lager mit Deckscheibe auf zwei Seiten', 'Z ist eine Deckscheibe aus Blech. Die 2 davor zählt die Seiten: links und rechts.', '2RS wären Dichtscheiben aus Gummi.'],
  Z: ['Lager mit Deckscheibe auf einer Seite', 'Z ist eine Deckscheibe aus Blech. Davor steht keine 2. Also sitzt sie nur auf einer Seite.', 'Für beide Seiten stünde 2Z.'],
  K: ['Lager mit kegeliger Bohrung', 'K steht für kegelig. Gemeint ist die Bohrung im Innenring, nicht der Wälzkörper.', 'Es ist also kein Kegelrollenlager. Vorne steht ja die 6 für das Rillenkugellager.'],
  P2: ['Höchste Mass-, Form- und Laufgenauigkeit', 'P steht für die Genauigkeit (Präzision). Je kleiner die Zahl, desto genauer. P2 ist die genaueste Klasse.', 'Mit Dichtung oder Bohrung hat das P nichts zu tun.'],
  E: ['Verstärkte Ausführung', 'E steht für eine verstärkte Bauart. Das Lager trägt mehr, die Hauptmasse bleiben gleich.', 'Mit Dichtung oder Genauigkeit hat das E nichts zu tun.'],
};
const NACHTAB: [string, string][] = [['Z / 2Z', 'Deckscheibe: eine / zwei'], ['RS / 2RS', 'Dichtscheibe: eine / zwei'], ['K', 'kegelige Bohrung'], ['P2', 'höchste Genauigkeit'], ['E', 'verstärkte Ausführung']];
const nachZeile = (z: string) => (/Z/.test(z) ? 0 : /RS/.test(z) ? 1 : z === 'K' ? 2 : z === 'P2' ? 3 : 4);

// ---------- Schmierstoffe ----------
const OBEN = 'Obere', VERB = { E: 80, G: 100, N: 140, P: 160, R: 180 } as Record<string, number>;
const kurzBed = (bed: string): string[] =>
  bed.startsWith('Umlauf') ? ['Mineralöl'] : bed.startsWith('Polyglykol') ? ['Polyglykol'] : bed.includes('Korrosion') ? ['gegen Rost', 'und Altern'] : bed.includes('Verschleiss') ? ['gegen', 'Verschleiss']
    : bed.startsWith('ISO') ? ['Viskosität', 'in mm²/s'] : bed.startsWith('Schmierfett') ? ['Schmierfett'] : bed.startsWith('Silikon') ? ['Silikonöl'] : bed.startsWith('Konsistenz') ? ['wie steif'] : bed.startsWith(OBEN) ? ['heisseste', 'Temperatur'] : ['kälteste', 'Temperatur'];
const langBed = (bed: string): string =>
  bed.startsWith('Umlauf') ? 'Der erste Buchstabe nennt die Ölart. C ist ein Öl für den Umlauf, hergestellt aus Erdöl.'
    : bed.startsWith('Polyglykol') ? 'Die ersten Buchstaben nennen die Ölart. PG ist künstlich hergestellt, nicht aus Erdöl.'
      : bed.includes('Korrosion') ? 'Das L steht nach der Ölart. Es sind Zusätze: Das Öl schützt vor Rost und altert langsamer.'
        : bed.includes('Verschleiss') ? 'Das P steht am Schluss der Buchstaben. Es sind Zusätze für die Mischreibung, wenn sich Metall noch berührt.'
          : bed.startsWith('ISO') ? 'Die Zahl hinten sagt, wie dickflüssig das Öl ist. Kleine Zahl: dünn. Grosse Zahl: dick.'
            : bed.startsWith('Schmierfett') ? 'Das K am Anfang nennt die Verwendung. Es ist ein Fett für Lager.'
              : bed.startsWith('Silikon') ? 'Fett besteht aus Öl und Seife. SI nennt das Öl darin: Silikonöl. Es verträgt viel Wärme.'
                : bed.startsWith('Konsistenz') ? 'Die Ziffer ohne Einheit sagt, wie steif das Fett ist. Kleine Ziffer: weich. Grosse Ziffer: steif.'
                  : bed.startsWith(OBEN) ? 'Der Buchstabe nach der Ziffer steht für die heisseste Temperatur, bei der das Fett noch arbeiten darf.'
                    : 'Die Zahl mit Minus ganz hinten ist die kälteste Temperatur, bei der das Fett noch schmiert.';

// ---------- Gehäusepassung ----------
const SITZ: [string, string][] = [['Punktlast, Loslager', 'H7'], ['unbestimmt, grosse Last', 'K7'], ['Umfangslast, klein', 'M7'], ['Umfangslast, normal', 'N7'], ['Umfangslast, Stösse', 'P7']];
const GEHF: { dreht: 'innen' | 'aussen'; last: string; z: number; a: string[]; b: string }[] = [
  { dreht: 'innen', last: 'Punktlast', z: 0, a: ['Die Welle dreht, das Gehäuse steht. Der Aussenring steht also still.', 'Die Zahnkraft zeigt immer in die gleiche Richtung. Sie trifft den Aussenring immer an derselben Stelle.'], b: 'Bei Punktlast wandert der Ring nicht. Er darf lose sitzen. Das Loslager muss sich sogar verschieben können.' },
  { dreht: 'aussen', last: 'Umfangslast', z: 3, a: ['Die Achse steht, das Laufrad dreht. Der Aussenring sitzt im Rad und dreht mit.', 'Die Last zeigt immer nach unten. Der Ring dreht unter ihr durch. Jede Stelle wird einmal getroffen.'], b: 'Bei Umfangslast würde ein loser Ring wandern. Er braucht einen festen Sitz. Die Last ist normal, also die mittlere Stufe.' },
  { dreht: 'aussen', last: 'Umfangslast', z: 4, a: ['Eine Radnabe dreht um die stehende Achse. Der Aussenring sitzt in der Nabe und dreht mit.', 'Das Gewicht drückt immer von der gleichen Seite. Der Ring dreht unter der Last durch. Jede Stelle wird getroffen.'], b: 'Dazu kommen grosse Stösse, und die dünne Wand gibt nach. Der Ring braucht den festesten Sitz der Tabelle.' },
  { dreht: 'aussen', last: 'Umfangslast', z: 2, a: ['Die Achse steht, die Seilrolle dreht. Der Aussenring sitzt in der Rolle und dreht mit.', 'Das Seil zieht immer auf die gleiche Seite. Der Ring dreht unter der Last durch. Jede Stelle wird getroffen.'], b: 'Der Ring braucht einen festen Sitz. Die Belastung ist aber klein. Es genügt die leichteste der festen Stufen.' },
  { dreht: 'innen', last: 'Unbestimmte Lastrichtung', z: 1, a: ['Die Welle dreht, das Gehäuse steht. Dazu kommt eine Unwucht. Sie dreht mit der Welle um.', 'Ein Teil der Last steht still, ein Teil läuft um. Man kann nicht sagen, welcher Ring wo getroffen wird.'], b: 'Lose darf der Ring nicht sitzen, er könnte wandern. Ein sehr fester Sitz ist nicht nötig. Die Stufe dazwischen passt.' },
];

// ---------- angestellte Lagerung mit Pfeilen ----------
const ang = (art: 'O' | 'X', o: { linien?: boolean; r?: boolean; ax?: number[] }): Bild => () => {
  const s = B.anordnung(art, { nurLager: true, drucklinien: o.linien });
  B.ANORDNUNG_RI[art].forEach((q, i) => B.wellenPfeile(s, s, B.ANORDNUNG_X[i], o.r ? { y1: 40, y2: 104 } : null, o.ax?.includes(i) ? q : null, 190));
  return s;
};
const fl = (r: number[], a: number[]): Bild => () => {
  const s = B.festLosLagerung({ frage: true });
  [0, 1].forEach((i) => B.wellenPfeile(s, s, B.FESTLOS_X[i], r.includes(i) ? { y1: 40, y2: 96 } : null, a.includes(i) ? 'b' : null, 310));
  return s;
};

const MERK59: Record<string, [string, string, string]> = {
  kegel: ['Rolle leicht schräg, Ringe liegen um die Achse', 'Radial und axial, axial nur einseitig', 'Merke den Unterschied zum Axial-Pendelrollenlager: Dort stehen Scheiben quer zur Achse.'],
  axialpendel: ['Rolle stark schräg, Scheiben quer zur Achse', 'Vor allem axial, radial nur sehr wenig', 'Merke den Unterschied zum Kegelrollenlager: Dort liegen Ringe um die Achse und die Rolle ist kaum schräg.'],
  pendelrolle: ['Zwei Tonnen, Laufbahn im Aussenring kugelig', 'Vor allem radial, axial beidseitig', 'Merke den Unterschied zum Axial-Pendelrollenlager: Dort gibt es nur eine Reihe zwischen zwei Scheiben.'],
  schraeg: ['Kugel, Schulter nur auf einer Seite der Rille', 'Radial und axial, axial nur einseitig', 'Merke: Von den vier Lagern hat nur dieses Kugeln. Die anderen drei haben Rollen.'],
};
const ANTW = { g: 'Bronze-Gleitlager', r: 'Rillenkugellager', b: 'beide' } as const;
/** Zeile der Tabelle la60: [Bildworte Gleitlager, Wälzlager, Gedanke] */
const Z60: Record<string, [string, string, string]> = {
  'Reibungsfreies Anfahren': ['gleitet', 'rollt', 'Beim Start fehlt in der Buchse der Ölfilm. Metall reibt auf Metall. Kugeln rollen sofort los. Ganz ohne Reibung geht es nie, gemeint ist «sehr leicht».'],
  'Geringe Wärmeentwicklung': ['mehr Reibung', 'wenig Reibung', 'Reibung wird zu Wärme. Rollen reibt weniger als Gleiten.'],
  'Unempfindlich gegen Drehzahländerung': ['braucht Tempo', 'immer gleich', 'In der Buchse trägt der Ölfilm erst, wenn die Welle schnell genug dreht. Kugeln tragen bei jeder Drehzahl.'],
  'Hoher Anlaufwiderstand': ['reibt am Anfang', 'rollt sofort', 'Das ist das Gegenteil von leichtem Anfahren. In der Buchse liegt die Welle beim Start auf dem Metall.'],
  Wartungsfrei: ['Öl nachfüllen', 'Fett ist drin', 'Ein abgedichtetes Kugellager hat sein Fett fürs ganze Leben. Die Buchse aus Bronze muss man schmieren.'],
  'Dämpft Stösse und Schwingungen gut': ['Ölfilm dämpft', 'harte Kugeln', 'Der Ölfilm wirkt wie ein weiches Kissen. Harte Kugeln geben den Stoss weiter.'],
  'Kleiner Einbaudurchmesser': ['dünne Buchse', 'zwei Ringe', 'Eine Buchse ist nur eine dünne Wand. Beim Kugellager kommen zwei Ringe und die Kugeln übereinander.'],
  'Austauschbar durch genormte Grössen': ['oft eigens gemacht', 'Normteil', 'Ein Wälzlager kaufst du nach seinem Kurzzeichen. Es passt überall gleich.'],
  'Nimmt radiale Kräfte auf': ['trägt quer', 'trägt quer', 'Radial heisst quer zur Achse. Eine Welle quer tragen, das kann jedes der zwei Lager.'],
};

export const ABGLEICH: SchrittMap = {
  la58: (p) => {
    const t = p.t as B.Typ, k = B.KRAFT[t];
    return E([
      [`Gehe von innen nach aussen: Welle, Ring, Wälzkörper, Ring. ${KOERPERSATZ[t]}`, koerper(schnitt(t), t)],
      [`${RINGSATZ[t]}`, ringeFarbig(schnitt(t), t)],
      [`a) Also ist es das <b>${B.NAME[t]}</b>. ${NICHTSATZ[t]}`, schnitt(t, true)],
      [`b) ${RADIAL[t]} Radialpfeil: <b>${PFEIL[k.r]}</b>.`, k.r ? mitPfeilen(t, 'r') : drucklinie(schnitt(t), t)],
      [`c) ${AXIAL[t]}`, stuetze(schnitt(t), t)],
      [`c) Axialpfeil: <b>${axText(t)}</b>.`, mitPfeilen(t, 'ra')],
      [`Kontrolle mit der Drucklinie: ${DRUCKTEXT[t]}`, drucklinie(mitPfeilen(t, 'ra'), t)],
    ]);
  },
  la59: (p) => {
    const t = p.t as B.Typ, [m, last, merke] = MERK59[t], li = axialLager(t);
    return E([
      ['Zwei Fragen trennen die vier Lager. 1. Liegen Ringe um die Achse oder stehen Scheiben quer dazu? 2. Wie sieht der Wälzkörper aus?', schnitt(t)],
      [li ? 'Frage 1: Die Teile liegen schräg nebeneinander. Es sind Scheiben, eine auf der Welle, eine im Gehäuse. Also ein Axiallager.' : 'Frage 1: Ein Ring liegt innen, einer aussen, beide um die Achse. Also kein Axiallager. Es bleiben drei Lager.', ringeFarbig(schnitt(t), t)],
      [`Frage 2: ${KOERPERSATZ[t]}`, koerper(schnitt(t), t)],
      [`a) Damit ist es das <b>${B.NAME[t]}</b>. b) Das Merkmal heisst: <b>${m}</b>.`, stuetze(schnitt(t, true), t)],
      [`${KRAFTSATZ[t]}`, drucklinie(schnitt(t), t)],
      [`c) Hauptlast: <b>${last}</b>. ${merke}`, mitPfeilen(t, 'ra', true)],
    ]);
  },
  la60: (p) => E([
    ['Stelle dir bei jeder Zeile vor, was im Lager passiert: In der Buchse <b>gleitet</b> die Welle auf einem Ölfilm. Im Kugellager <b>rollen</b> Kugeln.', vergleich()],
    ...p.zeilen.map((z: [string, 'g' | 'r' | 'b', string], i: number): [string, Bild] => {
      const [g, w, satz] = Z60[z[0]];
      return [`${'abcdef'[i]}) «${z[0]}»: ${satz} Antwort: <b>${ANTW[z[1]]}</b>.`, vergleich({ g: [g], w: [w], mark: z[1] === 'b' ? 'gw' : z[1] === 'g' ? 'g' : 'w' })];
    }),
    ['Kontrolle: Suche Gegensätze. «Leicht anfahren» und «hoher Anlaufwiderstand» dürfen nie beim gleichen Lager stehen.', tafel('Gegensätze prüfen', [['Anfahren leicht', 'Rillenkugellager'], ['Anlauf schwer', 'Bronze-Gleitlager']], { haken: [true, true] })],
  ]),
  la61: (p) => {
    const i = p.fest === 'links' ? 0 : 1, l = 1 - i, X = 'AB', mu = p.innen === 'mutter', de = p.aussen === 'deckel';
    const b: Bild = () => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, marken: 'AB' });
    const sol: Bild = () => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, marken: 'namen', loesung: true });
    return E([
      ['Prüfe an jedem Lager vier Stellen: Innenring links und rechts, Aussenring links und rechts. Liegt überall etwas an, ist es das Festlager.', b],
      [`Lager ${X[l]}: Links und rechts vom Aussenring ist ein Spalt. Der Ring kann im Gehäuse gleiten. Das ist das Loslager.`, amLager(b, l, 'schulter', 'deckel')],
      [`a) Lager ${X[i]}: Am Aussenring liegt auf beiden Seiten etwas an. Das Festlager ist <b>${X[i]}</b>. «Beide» stimmt nicht, denn nur eines hält axial.`, amLager(b, i, 'schulter', 'deckel')],
      [mu ? `b) Innen liegt der Wellenbund an. Aussen sitzt ein dickes Teil auf einem Gewinde, dazwischen ein dünnes Blech: <b>Nutmutter mit Sicherungsblech</b>.` : 'b) Innen liegt der Wellenbund an. Aussen steckt ein schmales Teil in einer Nut, ohne Gewinde: <b>Sicherungsring in einer Wellennut</b>.', amLager(b, i, 'bund', 'mutter')],
      [de ? 'c) Der Rand des Deckels drückt auf den Aussenring. Gegenüber steht die Schulter: <b>Gehäuseschulter und Deckel, verspannt</b>.' : 'c) Der Deckel berührt den Aussenring nicht. Ein schmaler Ring in der Gehäusenut hält ihn: <b>Gehäuseschulter und Sicherungsring</b>.', amLager(b, i, 'schulter', 'deckel')],
      ['d) Zurück zum Loslager. Der Innenring ist gehalten, der Aussenring nicht: <b>Verschiebbar, mit Spiel zu beiden Seiten</b>. So kann die warme Welle länger werden.', amLager(sol, l, 'schulter', 'deckel')],
      ['Kontrolle: Schiebe die Welle in Gedanken nach links und nach rechts. Beide Male stützt sich das Festlager ab. Das Loslager wandert nur mit.', sol],
    ]);
  },
  la78: (p) => {
    const i = p.fest === 'links' ? 0 : 1, l = 1 - i, b: Bild = () => N.lagerungNU({ fest: p.fest }), sol: Bild = () => N.lagerungNU({ fest: p.fest, loesung: true });
    return E([
      ['Achtung: Hier ist kein Ring mit Spalt gezeichnet. Dann musst du in das Lager hineinschauen. Welcher Wälzkörper steckt drin?', b],
      [`Bei ${'AB'[i]} liegt eine Kugel in zwei Rillen. Sie hält die Ringe gegeneinander fest. Bei ${'AB'[l]} liegt ein Rechteck, also eine Rolle.`, amLager(amLager(b, 0, 'koerper'), 1, 'koerper')],
      [`b) Der Aussenring hat zwei Borde, der Innenring ist glatt: <b>Zylinderrollenlager, Innenring ohne Borde</b>. Nicht der Aussenring ist glatt.`, stuetze(schnitt('zylinder'), 'zylinder')],
      [`a) Der glatte Ring kann unter den Rollen wandern. Das Loslager ist <b>${'AB'[l]}</b>.`, nameAm(amLager(b, l, 'koerper'), l, '↔', F.L)],
      ['c) Wird die Welle länger, nimmt sie den Innenring mit. <b>Im Lager selbst: Der glatte Innenring verschiebt sich unter den Rollen.</b> Im Gehäuse bewegt sich nichts.', amLager(sol, l, 'innen')],
      ['d) Der Aussenring des Loslagers liegt an beiden Seiten an: <b>verspannt zwischen Gehäuseschulter und Dichtungsflansch (1)</b>. Er hat kein Spiel.', amLager(b, l, 'schulter', 'deckel')],
      ['e) Der Innenring sitzt <b>zwischen Wellenbund und Sicherungsring (2)</b>. Der Flansch gehört zum Gehäuse und darf ihn nicht berühren.', amLager(b, l, 'bund', 'mutter')],
      ['f) Beim Festlager sind beide Ringe geklemmt: <b>innen mit Bund und Nutmutter (3), aussen mit Schulter und Deckel (4)</b>. Bund und Mutter gehören immer zur Welle.', amLager(b, i, 'bund', 'mutter', 'schulter', 'deckel')],
    ]);
  },
  la62: (p) => {
    const i = p.fest === 'links' ? 0 : 1, l = 1 - i, f = p.f as N.Fehl, X = 'AB';
    const b: Bild = () => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, fehler: f, marken: 'AB' });
    const gut: Bild = () => N.lagerung({ fest: p.fest, innen: p.innen, aussen: p.aussen, marken: 'namen', loesung: true });
    const z2 = f === 'zweiFest', oM = f === 'ohneMutter', aF = f === 'aussenFrei';
    const T = { ok: 'Alles richtig: ein Festlager und ein Loslager', zweiFest: 'Beide Lager fest: Die Welle verspannt bei Wärme', ohneMutter: 'Innenring des Festlagers nur einseitig gestützt', aussenFrei: 'Aussenring des Festlagers nur einseitig gestützt' }[f];
    return E([
      ['Prüfe wie mit einer Checkliste. Festlager: vier Stellen liegen an. Loslager: Innenring gehalten, Aussenring mit Spalt links und rechts.', tafel('Was muss anliegen?', [['Festlager innen', 'beide Seiten'], ['Festlager aussen', 'beide Seiten'], ['Loslager innen', 'beide Seiten'], ['Loslager aussen', 'keine Seite']])],
      [z2 ? `Lager ${X[l]}: Der Aussenring liegt links und rechts an. Hier gibt es keinen Spalt.` : `Lager ${X[l]}: Neben dem Aussenring ist links und rechts ein Spalt. Er kann gleiten. Das ist das Loslager, und es stimmt.`, markeAm(amLager(b, l, 'schulter', 'deckel'), l, 'koerper', !z2)],
      [`Lager ${X[i]}, Aussenring: ${aF ? 'Innen liegt die Schulter an. Aussen ist ein Spalt, dort hält nichts.' : 'Er liegt auf beiden Seiten an.'}`, markeAm(amLager(b, i, 'schulter', 'deckel'), i, 'koerper', !aF)],
      [`Lager ${X[i]}, Innenring: ${oM ? 'Innen liegt der Wellenbund an. Aussen auf der Welle fehlt ein Teil.' : 'Innen liegt der Wellenbund an, aussen ein Teil auf der Welle.'}`, markeAm(amLager(b, i, 'bund', 'mutter'), i, 'koerper', !oM)],
      [`Befund: <b>${T}</b>. ${z2 ? 'Die warme Welle wird länger, aber keines der Lager gibt nach.' : oM ? 'Zieht eine Kraft die Welle zur Mitte hin, rutscht sie aus dem Innenring.' : aF ? 'Drückt eine Kraft nach aussen, wandert der Aussenring in den Spalt.' : 'Eine Stelle hält axial, die andere lässt die Wärmedehnung zu.'}`, z2 ? amLager(b, l, 'schulter', 'deckel') : oM ? amLager(b, i, 'mutter') : aF ? amLager(b, i, 'deckel') : gut],
      ['«Der Loslager-Innenring müsste Spiel haben» ist falsch. Er dreht mit der Welle und muss fest sitzen. Spiel braucht nur der Aussenring.', amLager(gut, l, 'bund', 'mutter')],
      ...(f === 'ok' ? [] : [[`So wäre es richtig: ${z2 ? `Der Aussenring von ${X[l]} bekommt links und rechts einen Spalt.` : oM ? `Bei ${X[i]} kommt ${p.innen === 'mutter' ? 'eine Nutmutter mit Sicherungsblech' : 'ein Sicherungsring'} aussen auf die Welle.` : `Bei ${X[i]} hält ${p.aussen === 'deckel' ? 'der Rand des Deckels' : 'ein Sicherungsring'} den Aussenring auch aussen.`}`, z2 ? amLager(gut, l, 'schulter', 'deckel') : oM ? amLager(gut, i, 'mutter') : amLager(gut, i, 'deckel')] as [string, Bild]]),
    ]);
  },
  la63: (p) => {
    const a = WERKSTOFF.stahl.a, v = rund(a * p.l * p.dT, 3), D = fmt(v, 3), je = 1.19;
    const b: Bild = () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'namen', loesung: true });
    return E([
      [gegGes(`<l>l_1 = ${fmt(p.l)} mm</l>, Δt = ${p.dT} °C, α_l = ${alphaText(a)} 1/°C`, 'Längenänderung <l>Δl</l> in mm, Folge bei zwei Festlagern'), b],
      ['Warum diese Formel? Jeder Millimeter Stahl wird pro Grad um α_l länger. Viele Millimeter und viele Grade geben viel Dehnung. Darum wird alles multipliziert.', stab('l_1', 'Δl')],
      ['Einheiten: Die Länge bleibt in mm. Das Grad kürzt sich weg, weil α_l «pro °C» gilt. Das Resultat kommt in mm heraus.', stab(`l_1 = ${fmt(p.l)} mm`, 'Δl')],
      [`a) Einsetzen: <l>Δl = ${alphaText(a)} 1/°C · ${fmt(p.l)} mm · ${p.dT} °C = ${D} mm</l>.`, mitZeilen(stab(`l_1 = ${fmt(p.l)} mm`, `Δl = ${D} mm`), ['Δl = α_l · l_1 · Δt', `Δl = ${alphaText(a)} · ${fmt(p.l)} mm · ${p.dT}`, `Δl = ${D} mm`], { resultat: true })],
      [`Kontrolle mit einer Merkzahl: 1 m Stahl wird bei 100 °C mehr um ${fmt(je)} mm länger. Hier: ${fmt(je)} mm · ${fmt(p.l / 1000)} · ${fmt(p.dT / 100)} = ${D} mm. Das stimmt überein.`, tafel('Merkzahl: 1 m Stahl, 100 °C', [['1 m, 100 °C', `${fmt(je)} mm`], [`${fmt(p.l / 1000)} m, ${p.dT} °C`, `${D} mm`]], { haken: [null, true] })],
      [`b) Diese ${D} mm müssen irgendwo Platz haben. Beim Loslager gleitet der Aussenring in den Spalt.`, amLager(b, 0, 'schulter', 'deckel')],
      ['b) Zwei Festlager lassen keinen Platz. <b>Die Welle verspannt die Lager, sie werden heiss</b>. Die Welle wird dabei nicht lose, sie drückt.', () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', fehler: 'zweiFest', marken: 'AB' })],
    ]);
  },
  la64: (p) => {
    const [kz, art, k] = KZ[p.i], [z, name, nicht] = ART[art], K = String(k).padStart(2, '0'), d = bohrungD(k);
    const hinten = /B$/.test(kz) ? 'B' : '', mitte = kz.slice(z.length, kz.length - 2 - hinten.length);
    const teile: [string, string[]][] = [[z, ['Lagerart']], [mitte, ['Bauform und', 'Massreihe']], [K, ['Bohrungs-', 'kennzahl']], ...(hinten ? [[hinten, ['Druckwinkel']] as [string, string[]]] : [])];
    const Z = (mark?: number, zeig: number[] = []) => zerlegt(teile, { mark, zeig }), klein = k <= 3;
    const tab = tafel('Feste Werte 00 bis 03', [['00', '10 mm'], ['01', '12 mm'], ['02', '15 mm'], ['03', '17 mm']], { mark: klein ? k : undefined });
    return E([
      [gegGes(`Kurzzeichen ${kz}`, 'Lagerart, Bohrung d in mm'), () => N.lagerKennung(kz)],
      [`Teile das Zeichen: Vorne steht die Lagerart. ${hinten ? 'Der Buchstabe ganz hinten gehört nicht zur Zahl. Die zwei Ziffern davor' : 'Die zwei letzten Ziffern'} gehören zur Bohrung.`, Z(undefined, teile.map((_, i) => i))],
      [`a) Vorne steht «${z}». Das ist: <b>${name}</b>. ${nicht}`, Z(0, [0])],
      [klein ? `b) Die Kennzahl ist ${K}. Bei 00 bis 03 gilt «mal 5» nicht. Diese vier Werte musst du auswendig wissen.` : `b) Die Kennzahl ist ${K}. Ab 04 gilt: Bohrung = Kennzahl mal 5.`, klein ? tab : Z(2, [2])],
      [klein ? `b) Zur Kennzahl ${K} gehört <l>d = ${d} mm</l>.` : `b) Einsetzen: <l>d = ${k} · 5 = ${d} mm</l>.`, mitZeilen(Z(2, [2]), [klein ? `${K} heisst d = ${d} mm` : `d = ${k} · 5 = ${d} mm`], { resultat: true })],
      [klein ? `Kontrolle: Mal 5 gäbe ${k} · 5 = ${k * 5} mm. Das stimmt nicht mit der Tabelle überein. Die Regel gilt erst ab 04: 4 · 5 = 20 mm.` : `Kontrolle rückwärts: ${d} mm : 5 = ${k}. Das ist wieder die Kennzahl ${K}. Die Zeichen davor («${mitte}») gehören nicht zur Bohrung.`, klein ? tafel('Zwei Wege vergleichen', [['mal 5', `${k * 5} mm`], ['fester Wert', `${d} mm`]], { haken: [false, true] }) : tafel('Bohrung prüfen', [[`${d} mm : 5`, `= ${k}`], ['Kennzahl', K]], { haken: [null, true] })],
    ]);
  },
  la65: (p) => {
    const [a, warum, nicht] = NACH[p.z], [z2, w2] = NACH[p.b], t = (z: string): [string, string[]][] => [[p.basis, ['Rillenkugellager']], [z, ['Nachsetzzeichen']]];
    return E([
      [`Vor dem Strich steht das Grundlager: ${p.basis}. Nach dem Strich steht, was an diesem Lager besonders ist.`, zerlegt(t(p.z), { mark: 1 })],
      [`a) ${warum}`, zerlegt(t(p.z), { mark: 1, zeig: [0, 1] })],
      [`a) «${p.z}» heisst: <b>${a}</b>. ${nicht}`, tafel('Nachsetzzeichen', NACHTAB, { mark: nachZeile(p.z), x2: 200 })],
      [`b) Jetzt umgekehrt. Gesucht ist: ${z2}. ${w2}`, tafel('Nachsetzzeichen', NACHTAB, { mark: nachZeile(p.b), x2: 200 })],
      [`b) Es ist <b>${p.basis}-${p.b}</b>. Das Grundlager bleibt gleich, nur das Zeichen nach dem Strich ändert.`, () => N.lagerKennung(`${p.basis}-${p.b}`)],
    ]);
  },
  la66: (p) => {
    const A = p.d * p.l, pr = rund((p.F * 1000) / A, 2), P = fmt(pr, 2), w = werkstoffFuer((p.F * 1000) / A)!, i = P_ZUL.findIndex(([n]) => n === w), fN = fmt(p.F * 1000);
    const b: Bild = () => N.zapfen({ d: `⌀${p.d}`, l: String(p.l), f: `F = ${fmt(p.F)} kN`, flaeche: true });
    const T = (o: Parameters<typeof tafel>[2]) => tafel('Zulässige Flächenpressung', P_ZUL.map(([n, z]) => [n, `${fmt(z)} N/mm²`]), { x2: 330, ...o });
    return E([
      [gegGes(`<l>d = ${p.d} mm</l>, <l>l = ${p.l} mm</l>, <f>F = ${fmt(p.F)} kN</f>`, 'Fläche A in mm², Pressung p in N/mm², Werkstoff'), b],
      ['Warum d · l? Der Zapfen ist rund, die Kraft drückt aber von oben. Von oben siehst du ein Rechteck, so breit wie d und so lang wie l. Diese Fläche trägt.', projektion('d', 'l', 'A = d · l')],
      [`a) Einsetzen: <l>A = ${p.d} mm · ${p.l} mm = ${fmt(A)} mm²</l>.`, mitZeilen(projektion(`${p.d} mm`, `${p.l} mm`, `${fmt(A)} mm²`), [`A = ${p.d} mm · ${p.l} mm`, `A = ${fmt(A)} mm²`], { resultat: true })],
      [`Einheit der Kraft anpassen: p steht in N/mm², also braucht es Newton. <f>F = ${fmt(p.F)} kN = ${fN} N</f>.`, hebe(b, /^F/)],
      [`b) Die Kraft verteilt sich auf die Fläche: p = ${fN} N : ${fmt(A)} mm² = <b>${P} N/mm²</b>.`, mitZeilen(b, ['p = F : A', `p = ${fN} N : ${fmt(A)} mm²`, `p = ${P} N/mm²`], { resultat: true })],
      [`Kontrolle rückwärts: ${P} N/mm² · ${fmt(A)} mm² = ${fmt(rund(pr * A, 0))} N. Das ist (gerundet) wieder die Kraft von ${fN} N.`, tafel('Probe', [['p · A', `${fmt(rund(pr * A, 0))} N`], ['F', `${fN} N`]], { haken: [null, true] })],
      [`c) Gehe die Tabelle von oben durch. Der Werkstoff muss mindestens ${P} N/mm² aushalten. ${i ? `${P_ZUL[i - 1][0]} hält nur ${fmt(P_ZUL[i - 1][1])} N/mm² aus: zu wenig.` : 'Schon der erste genügt.'}`, T({ haken: P_ZUL.map((_, j) => j >= i) })],
      [`c) «Gerade noch» heisst: der erste, der genügt. Das ist <b>${w}</b> mit ${fmt(P_ZUL[i][1])} N/mm². ${i < 4 ? 'Die Werkstoffe darunter gehen auch, sind aber stärker als nötig.' : 'Es ist zugleich der stärkste in der Tabelle.'}`, T({ mark: i })],
    ]);
  },
  la67: (p) => {
    const [n, z] = P_ZUL[p.w], fN = p.F * 1000, A = rund(fN / z, 2), l = rund(Math.sqrt(fN / z / 0.8), 1), d = rund(0.8 * l, 1), q = rund(A / 0.8, 2);
    const b: Bild = () => N.zapfen({ d: 'd', l: 'l', f: 'F' });
    return E([
      [gegGes(`<f>F = ${p.F} kN</f>, ${n} mit p_zul = ${fmt(z)} N/mm², d = 0,8 · l`, 'Fläche A in mm², <l>l</l> und <l>d</l> in mm'), b],
      ['Die Pressung ist Kraft durch Fläche. Hier kennst du die erlaubte Pressung und suchst die Fläche. Stelle um: A = F : p_zul.', hebe(b, 'F')],
      [`a) Zuerst Newton: <f>${p.F} kN = ${fmt(fN)} N</f>. Dann A = ${fmt(fN)} N : ${fmt(z)} N/mm² = <b>${fmt(A)} mm²</b>.`, mitZeilen(b, ['A = F : p_zul', `A = ${fmt(fN)} N : ${fmt(z)} N/mm²`, `A = ${fmt(A)} mm²`], { resultat: true })],
      ['b) Die Fläche ist ein Rechteck: A = d · l. Es gibt zwei Unbekannte. Mit d = 0,8 · l bleibt nur eine: A = 0,8 · l · l = 0,8 · l².', projektion('d = 0,8 · l', 'l', 'A = 0,8 · l²')],
      [`b) Umstellen: l² = A : 0,8 = ${fmt(q)} mm². Jetzt die Wurzel ziehen: <l>l = √(${fmt(q)} mm²) = ${fmt(l)} mm</l>.`, mitZeilen(projektion('d = 0,8 · l', `l = ${fmt(l)} mm`, `${fmt(A)} mm²`), ['l = √(A : 0,8)', `l = √(${fmt(A)} mm² : 0,8)`, `l = ${fmt(l)} mm`], { resultat: true })],
      [`c) Der Durchmesser ist 0,8-mal so gross: <l>d = 0,8 · ${fmt(l)} mm = ${fmt(d)} mm</l>.`, mitZeilen(projektion(`${fmt(d)} mm`, `${fmt(l)} mm`, `${fmt(A)} mm²`), [`d = 0,8 · ${fmt(l)} mm`, `d = ${fmt(d)} mm`], { resultat: true })],
      [`Kontrolle: Rechne die Pressung mit den Massen zurück. ${fmt(fN)} N : (${fmt(d)} mm · ${fmt(l)} mm) ≈ ${fmt(rund(fN / (d * l), 1), 1)} N/mm². Das ist genau erlaubt.`, tafel('Probe', [['p mit d und l', `${fmt(rund(fN / (d * l), 1), 1)} N/mm²`], ['p_zul', `${fmt(z)} N/mm²`]], { haken: [null, true] })],
      ['In der Werkstatt rundest du beide Masse auf. Grössere Fläche heisst kleinere Pressung. Abrunden wäre gefährlich.', b],
    ]);
  },
  la68: (p) => {
    const FR = rund(p.mu * p.F * 1000, 2), MR = rund((FR * p.d) / 2000, 4), WR = (FR * Math.PI * (p.d / 1000) * p.n * p.t * 60) / 1e6, min = p.t * 60, N2 = p.n * min;
    const b: Bild = () => N.zapfen({ d: `⌀${p.d}`, l: '', f: 'F_N', n: `n = ${p.n}/min` });
    const s = rund((Math.PI * p.d * N2) / 1000, 0), r = fmt(p.d / 2000, 4);
    return E([
      [gegGes(`<l>d = ${p.d} mm</l>, <f>F_N = ${fmt(p.F)} kN</f>, <v>n = ${p.n}/min</v>, µ = ${fmt(p.mu)}, t = ${p.t} h`, '<f>F_R</f> in N, <m>M_R</m> in N·m, <v>W_R</v> in MJ'), b],
      ['Drei Schritte hängen zusammen. Die Reibung bremst am Umfang. Kraft mal Radius gibt ein Moment. Kraft mal Weg gibt Energie, sie wird zu Wärme.', tafel('Der Weg der Rechnung', [['Kraft', 'F_R = µ · F_N'], ['Moment', 'M_R = F_R · d : 2'], ['Energie', 'W_R = F_R · Weg']])],
      [`Einheiten zuerst: <f>F_N = ${fmt(p.F * 1000)} N</f>. Radius <l>r = ${r} m</l>. Zeit t = ${p.t} · 60 min = ${min} min, weil n pro Minute gilt.`, hebe(b, 'F_N', /^⌀/, /^n/)],
      [`a) <f>F_R = ${fmt(p.mu)} · ${fmt(p.F * 1000)} N = ${fmt(FR)} N</f>. Nur ein kleiner Teil der Lagerkraft bremst.`, mitZeilen(b, ['F_R = µ · F_N', `F_R = ${fmt(p.mu)} · ${fmt(p.F * 1000)} N`, `F_R = ${fmt(FR)} N`], { resultat: true })],
      [`b) Der Hebelarm ist der Radius, nicht der Durchmesser: <m>M_R = ${fmt(FR)} N · ${r} m = ${fmt(MR, 2)} N·m</m>.`, mitZeilen(hebe(b, /^⌀/), ['M_R = F_R · d : 2', `M_R = ${fmt(FR)} N · ${r} m`, `M_R = ${fmt(MR, 2)} N·m`], { resultat: true })],
      [`c) Der Weg: Bei jeder Umdrehung gleitet der Umfang π · d vorbei. ${p.n}/min · ${min} min = ${fmt(N2)} Umdrehungen. Das gibt <l>${fmt(s)} m</l>.`, mitZeilen(hebe(b, /^n/), [`Umdrehungen: ${p.n} · ${min} = ${fmt(N2)}`, `s = π · ${fmt(p.d / 1000, 3)} m · ${fmt(N2)}`, `s = ${fmt(s)} m`], { resultat: true })],
      [`c) Kraft mal Weg: <v>W_R = ${fmt(FR)} N · ${fmt(s)} m = ${fmt(rund(WR, 3), 3)} MJ</v>. Eine Million Joule sind 1 MJ.`, mitZeilen(b, ['W_R = F_R · s', `W_R = ${fmt(FR)} N · ${fmt(s)} m`, `W_R = ${fmt(rund(WR, 3), 3)} MJ`], { resultat: true })],
      [`Kontrolle über das Moment: W = M · 2 · π · Umdrehungen = ${fmt(MR, 4)} N·m · 2 · π · ${fmt(N2)} ≈ ${fmt(rund((MR * 2 * Math.PI * N2) / 1e6, 3), 3)} MJ. Beide Wege geben gerundet dasselbe.`, tafel('Zwei Wege zur Energie', [['Kraft mal Weg', `${fmt(rund(WR, 3), 3)} MJ`], ['Moment mal Drehung', `${fmt(rund((MR * 2 * Math.PI * N2) / 1e6, 3), 3)} MJ`]], { haken: [null, true], x2: 330 })],
    ]);
  },
  la69: (p) => {
    const T = p.s.teile as { z: string; bed: string }[], oel = p.s.art === 'oel', teile = T.map((x): [string, string[]] => [x.z, kurzBed(x.bed)]), n = T.length;
    const b: Bild = () => N.etikett(p.s.art, p.s.zeichen), zi = oel ? n - 1 : T.findIndex((x) => x.bed.startsWith(OBEN)), alle = T.map((_, i) => i);
    return E([
      [gegGes(`Bezeichnung «${p.s.zeichen}»`, `Bedeutung von «${T[p.j].z}», ${oel ? 'Viskosität ν in mm²/s' : 'höchste Temperatur in °C'}`), b],
      [oel ? 'Zerlege die Bezeichnung. Vorne stehen Buchstaben für Ölart und Zusätze. Hinten steht eine Zahl.' : 'Zerlege die Bezeichnung. Reihenfolge: Verwendung, Grundöl (wenn es ein besonderes ist), Steifigkeit, obere Temperatur, untere Temperatur.', zerlegt(teile, { zeig: [] })],
      [`a) Suche die Stelle von «${T[p.j].z}». ${langBed(T[p.j].bed)}`, zerlegt(teile, { zeig: [p.j], mark: p.j })],
      [`a) Antwort: <b>${T[p.j].bed}</b>.`, mitZeilen(b, [`«${T[p.j].z}»`, T[p.j].bed], { resultat: true })],
      [oel ? `b) Die Viskosität steht direkt da. Die Zahl ${p.s.zahl} ist der Mittelwert bei 40 °C: <b>${p.s.zahl} mm²/s</b>.` : `b) Für die höchste Temperatur zählt der Buchstabe ${T[zi].z}, nicht die Zahl mit Minus. ${T[zi].z} heisst <b>${p.s.zahl} °C</b>.`,
        oel ? zerlegt(teile, { zeig: [zi], mark: zi }) : tafel('Obere Temperatur', Object.entries(VERB).map(([k, v]) => [k, `${v} °C`]), { mark: Object.keys(VERB).indexOf(T[zi].z), x2: 200 })],
      [oel ? `Kontrolle: Die Klasse erlaubt 10 % Abweichung. Das Öl liegt also zwischen ${fmt(p.s.zahl * 0.9)} und ${fmt(p.s.zahl * 1.1)} mm²/s. ${p.s.zahl} liegt genau in der Mitte.` : `Kontrolle: Die obere Temperatur muss höher sein als die untere. Von ${T[n - 1].z} °C bis ${p.s.zahl} °C: Das passt.`,
        oel ? tafel('Klasse mit 10 % Abweichung', [['kleinster Wert', `${fmt(p.s.zahl * 0.9)} mm²/s`], ['Mittelwert', `${p.s.zahl} mm²/s`], ['grösster Wert', `${fmt(p.s.zahl * 1.1)} mm²/s`]], { mark: 1 }) : zerlegt(teile, { zeig: alle, mark: zi })],
    ]);
  },
  la70: (p) => {
    const z = p.z as N.Zustand, b: Bild = () => N.reibung(z);
    const T = {
      fest: ['Zwischen den Flächen ist kein Öl. Die Spitzen stecken ineinander und reiben Metall auf Metall.', 'Ohne Schmierstoff: die Flächen können fressen', 'Mischreibung wäre es, wenn wenigstens etwas Öl in den Lücken läge.'],
      misch: ['Zwischen den Flächen ist Öl. Der Film ist aber dünn. Einige Spitzen berühren sich noch.', 'Beim Anlaufen oder mit zu wenig Schmierstoff', 'Flüssigkeitsreibung wäre es erst, wenn sich gar keine Spitze mehr berührt.'],
      fluessig: ['Zwischen den Flächen liegt ein dicker Ölfilm. Keine Spitze berührt die andere.', 'Bei genügend Drehzahl: die Welle schwimmt', 'Mischreibung wäre es, wenn sich noch einige Spitzen berührten.'],
    }[z];
    const reihe = tafel('Drei Zustände', [['Festkörperreibung', 'kein Öl'], ['Mischreibung', 'etwas Öl, Spitzen berühren'], ['Flüssigkeitsreibung', 'Öl trennt ganz']], { mark: ['fest', 'misch', 'fluessig'].indexOf(z), x2: 270 });
    return E([
      ['Stelle zwei Fragen: Ist Öl zwischen den Flächen? Berühren sich die Spitzen? Damit unterscheidest du alle drei Zustände.', b],
      [T[0], z === 'fest' ? ring(b, 300, 142, 60, 24) : ring(b, 300, z === 'misch' ? 138 : 126, 60, 26)],
      [`a) Das ist die <b>${N.ZUSTAND_NAME[z]}</b>. ${T[2]}`, reihe],
      [`b) Wann kommt das vor? <b>${T[1]}</b>. ${z === 'fluessig' ? 'Die schnelle Welle zieht das Öl selbst unter sich.' : z === 'misch' ? 'Steht die Welle fast still, zieht sie noch kein Öl unter sich.' : 'Dieser Zustand darf im Betrieb nie vorkommen.'}`, tafel('Wann im Gleitlager?', [['kein Öl', 'Fressen möglich'], ['Start', 'Mischreibung'], ['schnell genug', 'Welle schwimmt']], { mark: ['fest', 'misch', 'fluessig'].indexOf(z) })],
      ['c) Anderes Lager: Im Rillenkugellager rollt die Kugel in einer gebogenen Rille. In der Mitte und am Rand der Rille sind die Wege verschieden lang.', koerper(schnitt('rille'), 'rille')],
      ['c) Darum rollt sie und gleitet zugleich ein wenig. Das heisst <b>Wälzreibung</b>. «Rollreibung» wäre reines Rollen ohne Gleiten.', tafel('Reibungsarten', [['Gleitreibung', 'nur gleiten'], ['Rollreibung', 'nur rollen'], ['Wälzreibung', 'rollen und etwas gleiten']], { mark: 2 })],
    ]);
  },
  la71: (p) => {
    const r = p.links === 'innen' ? 0 : 1, f = 1 - r, b: Bild = () => N.montage(p.links), y = (i: number, a: number) => a + i * 272;
    return E([
      ['Frage zuerst: Welcher Ring klemmt? Das Lager wird auf die Welle gepresst. Also sitzt der <b>Innenring</b> streng. Der Aussenring ist noch frei.', b],
      [`Folge der Kraft in Bild ${r + 1}: Hülse, Innenring, Welle. Die Kraft geht direkt dorthin, wo es klemmt. Die Kugeln merken nichts.`, ring(b, 295, y(r, 158), 34, 26)],
      [`a) Richtig ist <b>Bild ${r + 1}</b>.`, marke(b, 560, y(r, 110), true, 22)],
      [`Folge der Kraft in Bild ${f + 1}: Hülse, Aussenring, <b>Kugel</b>, Innenring, Welle. Die ganze Presskraft muss durch die kleinen Kugeln.`, ring(b, 349, y(f, 117), 40)],
      ['b) Eine Kugel berührt die Rille fast nur in einem Punkt. Der Druck dort ist riesig: <b>Die Kugeln drücken Dellen in die Laufbahn ein</b>.', marke(ring(b, 349, y(f, 117), 40), 560, y(f, 110), false, 20)],
      ['b) «Gehärteter Stahl hält das aus» stimmt nicht. Auch harte Bahnen bekommen Dellen. Das Lager läuft danach laut und geht früh kaputt.', tafel('Weg der Presskraft', [['Hülse am Innenring', 'direkt zur Welle'], ['Hülse am Aussenring', 'durch die Kugeln']], { x2: 290, haken: [true, false] })],
      ['c) Sitzt ein grosses Lager sehr streng, hilft Wärme. Ein warmer Ring wird grösser, auch seine Bohrung. <b>Im Ölbad auf 80 °C bis 100 °C erwärmen</b>. Mit der Flamme auf 300 °C würde der Stahl weich.', oelbad],
    ]);
  },
  la72: (p) => {
    const g = GEHF[p.i], um = p.i === 4, T = (o: Parameters<typeof tafel>[2]) => tafel('Bohrung im Gehäuse', SITZ, { x2: 440, ...o }), tk = SITZ[g.z][1];
    return E([
      ['Gefragt ist der <b>Aussenring</b>. Kläre zuerst: Dreht er oder steht er? Und dreht sich die Last?', lastBild(g.dreht)],
      [`${g.a[0]}`, lastBild(g.dreht, { text: [g.dreht === 'innen' ? 'Aussenring steht' : 'Aussenring dreht'] })],
      [`${g.a[1]}`, um ? lastBild('innen', { treffer: 'beide', um: true, text: ['Unwucht läuft mit'] }) : lastBild(g.dreht, { treffer: 'aussen' })],
      [`a) Der Aussenring hat: <b>${g.last}</b>.${um ? ' Reine Punktlast wäre es nur ohne Unwucht.' : g.z ? ' Punktlast hat hier der Innenring auf der stehenden Achse.' : ' Umfangslast hat hier der Innenring auf der Welle.'}`, um ? tafel('Last am Aussenring', [['Riemen, Gewicht', 'steht still'], ['Unwucht', 'läuft um'], ['beides zusammen', 'unbestimmt']], { mark: 2 }) : lastBild(g.dreht, { treffer: 'aussen', text: [`Aussenring:`, g.last] })],
      ['b) Lies die Reihe H, K, M, N, P. Mit jedem Buchstaben wird die Bohrung enger. Der Ring sitzt von H bis P immer fester.', T({})],
      [`b) ${g.b} Das ist <b>${tk}</b>.`, T({ mark: g.z })],
      [g.z ? 'Warum nicht H7? Diese Bohrung ist nie kleiner als der Ring. Er würde mit der Zeit wandern und den Sitz ausschleifen.' : 'Warum nicht N7 oder P7? Dann klemmt der Aussenring. Das Loslager könnte sich bei Wärme nicht mehr verschieben.', T({ mark: g.z, haken: SITZ.map((_, j) => (j === g.z ? true : g.z ? (j === 0 ? false : null) : j > 2 ? false : null)) })],
    ]);
  },
  la79: (p) => {
    const t = p.t as B.Typ, k = B.KRAFT[t];
    return E([
      [`Der Name steht im Text. Schau jetzt, wie die Ringe liegen. ${RINGSATZ[t]}`, ringeFarbig(schnitt(t), t)],
      [`<b>Radialpfeil</b> (quer zur Achse): ${RADIAL[t]} Wähle: <b>${GR[k.r] || 'kein'}</b>.`, k.r ? mitPfeilen(t, 'r') : drucklinie(schnitt(t), t)],
      [`<b>Axialpfeil</b> (längs zur Achse): ${AXIAL[t]}`, stuetze(k.r ? mitPfeilen(t, 'r') : schnitt(t), t)],
      [k.a ? `Richtung des Axialpfeils: <b>${B.RICHTUNG[t] === 'b' ? 'beide Seiten' : RICHT[B.RICHTUNG[t] as 'r' | 'l']}</b>. Grösse: <b>${GR[k.a]}</b>. Der Pfeil zeigt die Kraft auf die Welle.` : 'Also gehört hier <b>kein</b> Axialpfeil hin. Das ist der wichtigste Punkt bei diesem Lager.', mitPfeilen(t, 'ra')],
      [`Kontrolle mit der Drucklinie: ${DRUCKTEXT[t]}`, drucklinie(mitPfeilen(t, 'ra'), t)],
    ]);
  },
  la80: (p) => {
    const t = p.t as B.Typ[], b: Bild = () => B.zweiLager(t[0], t[1]), n = (i: number): Bild => () => B.zweiLager(t[0], t[1], { name: i > 0 });
    const eins = (i: number): [string, Bild][] => [
      [`Lager ${'AB'[i]}: ${KOERPERSATZ[t[i]]}`, koerper(b, t[i], B.ZWEI_X[i])],
      [`${'ab'[i]}) ${RINGSATZ[t[i]]} Das ist das <b>${B.NAME[t[i]]}</b>.`, stuetze(b, t[i], B.ZWEI_X[i])],
    ];
    const pf = (i: number): [string, Bild][] => {
      const x = t[i], k = B.KRAFT[x];
      return [
        [`c) ${'AB'[i]}, radial: ${RADIAL[x]} Das gibt: <b>${PFEIL[k.r]}</b>.`, zwei(t, i ? ['ra', 'r'] : ['r', ''])],
        [`c) ${'AB'[i]}, axial: ${AXIAL[x]} Das gibt: <b>${pfeilWort(x)}</b>.`, zwei(t, i ? ['ra', 'ra'] : ['ra', ''])],
      ];
    };
    const [a, c] = t.map((x) => B.KRAFT[x]);
    return E([
      ['Gleiche Reihenfolge für beide Lager: Wälzkörper, Lage der Ringe, Name. Erst danach zeichnest du die Pfeile.', b],
      ...eins(0), ...eins(1), ...pf(0), ...pf(1),
      [`Kontrolle: Vergleiche die zwei Lager. Radial ${a.r === c.r ? 'tragen beide gleich viel' : `trägt ${a.r > c.r ? 'A' : 'B'} mehr`}, axial ${a.a === c.a ? 'sind beide gleich stark' : `trägt ${a.a > c.a ? 'A' : 'B'} mehr`}. Genau so müssen sich die Pfeillängen unterscheiden.`, tafel('Pfeile im Vergleich', [['Lager A radial', PFEIL[a.r]], ['Lager B radial', PFEIL[c.r]], ['Lager A axial', PFEIL[a.a]], ['Lager B axial', PFEIL[c.a]]])],
    ].map((x, i) => (i === 0 ? [x[0], n(0)] : x)) as [string, Bild][]);
  },
  la81: () => {
    const b = fl([], []);
    return E([
      ['Der Lagertyp ist bei A und B gleich. Entscheidend ist hier der <b>Einbau</b>: Was hält die Ringe links und rechts?', b],
      ['Radial ist es einfach: Beide Lager tragen die Welle quer zur Achse. A und B bekommen je einen <b>Radialpfeil</b>.', fl([0, 1], [])],
      ['Lager A: Neben dem Aussenring ist links und rechts Luft. Schiebst du die Welle, gleitet der Ring im Gehäuse mit.', ring(ring(fl([0, 1], []), 102, 110, 14, 20), 158, 110, 14, 20)],
      ['A hält also längs nichts auf: <b>kein Axialpfeil</b>. A ist das Loslager.', wort(ring(ring(fl([0, 1], []), 102, 110, 14, 20), 158, 110, 14, 20), 215, 30, 'Loslager', { fill: F.L })],
      ['Lager B: Links steht die Gehäuseschulter, rechts drückt der Deckel. Den Innenring halten Wellenabsatz und Nutmutter.', ring(ring(fl([0, 1], []), 315, 112, 18, 24), 385, 112, 20, 24)],
      ['B kann weder nach links noch nach rechts. Es hält beide Richtungen: <b>Axialpfeile von beiden Seiten</b>. B ist das Festlager.', fl([0, 1], [1])],
      ['Kontrolle: Eine Kraft längs der Welle darf nur einen Weg haben. Sie geht ganz über B. Hätte auch A einen Axialpfeil, würde die warme Welle klemmen.', tafel('Pfeile zählen', [['A radial', 'ja'], ['A axial', 'nein (Loslager)'], ['B radial', 'ja'], ['B axial', 'ja, beide Seiten']])],
    ]);
  },
  la82: (p) => {
    const a = p.art as 'O' | 'X', O = a === 'O', ri = B.ANORDNUNG_RI[a], R = (i: number) => (ri[i] === 'r' ? 'nach rechts' : 'nach links');
    return E([
      ['Zeichne zuerst in Gedanken die Drucklinie. Sie steht senkrecht auf der schrägen Laufbahn und geht mitten durch die Rolle.', ang(a, {})],
      [O ? 'Verlängere beide Linien bis zur Achse. Sie treffen die Achse ausserhalb der Lager. Die Linien laufen auseinander.' : 'Verlängere beide Linien bis zur Achse. Sie laufen zwischen den Lagern aufeinander zu.', ang(a, { linien: true })],
      [`a) Das ist die <b>${a}-Anordnung</b>. ${O ? 'Bei der X-Anordnung liefen die Linien nach innen.' : 'Bei der O-Anordnung liefen die Linien nach aussen.'}`, () => B.anordnung(a)],
      ['b) Radial: Die Rollen liegen fast parallel zur Achse. Jedes Lager trägt die Welle quer. Beide bekommen einen <b>Radialpfeil</b>.', ang(a, { r: true })],
      [`b) Axial, Lager links: Die Kraft muss die Rolle in die enge Seite der Bahn drücken. Der Pfeil zeigt zur dünnen Seite der Rolle, also <b>${R(0)}</b>.`, ang(a, { r: true, ax: [0] })],
      [`b) Axial, Lager rechts: Es ist gespiegelt eingebaut. Darum zeigt sein Pfeil <b>${R(1)}</b>.`, ang(a, { r: true, ax: [0, 1] })],
      ['Kontrolle: Die zwei Axialpfeile müssen entgegengesetzt sein. Nur so halten die Lager zusammen beide Richtungen. Gleiche Richtung wäre ein Einbaufehler.', ang(a, { linien: true, r: true, ax: [0, 1] })],
    ]);
  },
};
