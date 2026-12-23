// Probeklausur «CAD-Systemtechnik und Arbeitsplanung» (30 P). Stoff: TopDesign Kap. 11 und 12 (S. 189–211). Eigene Worte, Teile und Werte.
// Wechselbeziehungen S. 193: Das Buch gibt keine Lösung. Abgefragt sind nur Pfeile, die der Text auf S. 192, 201 und 206 eindeutig macht.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { FORMAT, MO_NAME, MO_WARUM, SYSTEME, fest, ganz } from './aufgaben';
import * as B from './bilder';

const SRC = 'Probeklausur, Stoff TopDesign';
const ABC = 'abc';
const ord = (n: number) => [...Array(n)].map(() => mische(6));

/** Richtig eingetragene Beispiele pro Zweig. */
const RICHTIG = [['Mainboard', 'Arbeitsspeicher', 'Netzteil'], ['Monitor', 'Maus', 'Scanner'], ['Windows', 'macOS', 'Linux'], ['CATIA', 'Inventor', 'Creo']];
/** Falsch eingetragen: Name, steht in Zweig, gehört zu Zweig, Grund. */
const IRRTUM: [string, number, number, string][] = [
  ['Laserdrucker', 0, 1, 'Der Drucker steckt nicht im Computer. Man schliesst ihn an.'],
  ['Grafikspeicher', 1, 0, 'Der Speicher steckt im Computer selbst.'],
  ['Office', 2, 3, 'Mit Office arbeitet man. Es verwaltet den Computer nicht.'],
  ['Android', 3, 2, 'Android verwaltet das Gerät. Man zeichnet nicht damit.'],
];
const DEUTSCH: Record<string, string> = {
  CAD: 'computerunterstütztes Konstruieren', CAP: 'computerunterstützte Arbeitsplanung', CAM: 'computerunterstützte Fertigung',
  CAQ: 'computerunterstützte Qualitätssicherung', PPS: 'Produktionsplanung und -steuerung',
};
/** Element der Zeichnung, Ebene (Index in B.EBENEN), Grund */
const GEHOERT: [string, number, string][] = [
  ['die Kante der Bohrung', 0, 'Sie ist eine Kante am Teil selbst.'], ['eine Masshilfslinie', 2, 'Sie gehört zum Mass, nicht zum Teil.'],
  ['das Schriftfeld', 4, 'Es gehört zum Blatt, wie der Rand.'], ['die Achse der Buchse', 1, 'Die Achse ist eine Strichpunktlinie, keine Kante.'],
];
/** Pfeil, Daten, Grund */
const DATEN: { p: B.Pfad; t: string; g: string }[] = [
  { p: 'cad-cap', t: 'Zeichnungs-Geometriedaten', g: 'Aus der Konstruktion kommt die Geometrie. Die Arbeitsvorbereitung plant damit.' },
  { p: 'cap-cam', t: 'NC-Daten und Arbeitsabläufe', g: 'Im Buch schreibt die Arbeitsvorbereitung die NC-Programme. Die Fertigung braucht sie.' },
  { p: 'cam-pps', t: 'Betriebsdaten und Fertigmeldung', g: 'Die Fertigung meldet der Steuerung, was fertig ist.' },
  { p: 'cam-caq', t: 'Prüfdaten der Teile', g: 'In der Fertigung wird gemessen. Die Werte gehen an die Qualitätssicherung.' },
  { p: 'pps-cam', t: 'Fertigungsaufträge', g: 'Die Steuerung gibt der Fertigung den Auftrag.' },
];
/** Variantentabelle: Fehlerart → falsche Zeile ändern. */
const VFEHLER: { k: string; g: string }[] = [
  { k: 'Der mittlere Absatz ist dicker als der linke.', g: 'D2 muss kleiner sein als D1. Sonst passt die Grundform nicht mehr.' },
  { k: 'Die Fase ist grösser als der halbe Zapfen.', g: 'F muss kleiner sein als D3 : 2. Sonst bleibt keine Stirnfläche.' },
  { k: 'Der rechte Absatz ist dicker als der mittlere.', g: 'D3 muss kleiner sein als D2. Sonst passt die Grundform nicht mehr.' },
];
interface Vt { z: B.Var[]; f: number; i: number; o: number[][] }
function varianten(): Vt {
  const f = rng(0, 2, 1), i = rng(0, 3, 1);
  const z = mischen([0, 1, 2, 3]).map((n): B.Var => { const D3 = 10 + 2 * n, D2 = D3 + pick([6, 8, 10]), D1 = D2 + pick([8, 10, 12]); return { D1, D2, D3, L1: 20 + 6 * n + pick([0, 2]), L2: pick([20, 24, 28]), L3: pick([15, 18, 20]), F: pick([1, 2]) }; });
  const x = z[i];
  if (f === 0) [x.D1, x.D2] = [x.D2, x.D1]; else if (f === 1) x.F = x.D3 / 2 + 2; else [x.D2, x.D3] = [x.D3, x.D2];
  return { z, f, i, o: ord(1) };
}
const laenge = (x: B.Var) => x.L1 + x.L2 + x.L3;
const vol = (p: B.Winkel) => { const a = p.L * p.T * p.t, b = p.L * p.w * p.H, c = (Math.PI * p.d ** 2 * p.h) / 4; return { a: a / 1000, b: b / 1000, c: c / 1000, V: (a + b + 2 * c) / 1000 }; };
/** Baustahl bis 500 N/mm², Hartmetall, Schlichten: Startwert v_c = 340 m/min (TB S. 326). */
export const VC_SCHLICHTEN = 340;
/** Vertauschte Schritte im Montageplan: Teil a kommt zu früh, Teil b zu spät (Index in B.TEILE). */
const MTAUSCH = [
  { a: 3, b: 2, k: 'Die Feder passt nicht mehr unter die Spannplatte.', g: 'Die Feder liegt zwischen Grundplatte und Spannplatte. Sie muss zuerst auf die Schraube.' },
  { a: 5, b: 4, k: 'Die Scheibe passt nicht mehr unter die Mutter.', g: 'Die Scheibe liegt zwischen Spannplatte und Mutter. Sie muss zuerst drauf.' },
  { a: 4, b: 3, k: 'Die Scheibe liegt am Schluss unter der Spannplatte.', g: 'Die Scheibe gehört auf die Spannplatte, unter die Mutter.' },
];
const SCHRITT = ['', 'Stiftschraube (2) in die Grundplatte (1) schrauben', 'Druckfeder (3) aufsetzen', 'Spannplatte (4) aufsetzen', 'Scheibe (5) auflegen', 'Mutter (6) aufschrauben'];
export const montage = (i: number) => { const s = [1, 2, 3, 4, 5], { a, b } = MTAUSCH[i], x = s.indexOf(a), y = s.indexOf(b); [s[x], s[y]] = [s[y], s[x]]; return s; };

/** cck8 c): drei Fragen zur Datenübergabe. */
const fw = (n: number) => FORMAT[n].was;
const CFRAGE: { q: string; k: string; r: string; f: [string, string][]; g: string }[] = [
  { q: 'Was kommt in System B normalerweise an?', k: 'Es kommt an', r: 'der Körper ohne seine Skizzen und Features', f: [['der Körper mit allen Skizzen und Features', 'Die Bauschritte bleiben in der Originaldatei von System A.'], ['die Zeichnung mit allen Massen und Rahmen', 'Übergeben wird das 3D-Modell, nicht das Zeichnungsblatt.'], ['das Netz aus vielen kleinen Dreiecken', 'So ist STL aufgebaut. STEP beschreibt den Körper exakt.']], g: 'Die Form kommt exakt an. Skizzen und Features fehlen normalerweise. Für grosse Änderungen braucht es die Originaldatei.' },
  { q: 'Der Lieferant soll ein flaches Blech mit dem Laser schneiden. Er will nur die 2D-Kontur. Welches Format passt?', k: 'Format', r: 'DXF', f: [['STL', fw(2)], ['PDF', fw(3)], ['3MF', fw(2)]], g: 'DXF. Die flache Kontur aus Linien und Bögen reicht für den Laser.' },
  { q: 'Warum ist die direkte Übernahme der CAD-Daten in die NC-Programmierung so wertvoll?', k: 'Nutzen', r: 'Niemand muss die Geometrie nochmals eintippen.', f: [['Niemand muss die Teile nach der Fertigung prüfen.', 'Prüfen muss man trotzdem.'], ['Niemand muss das Werkstück mehr einspannen.', 'Einspannen bleibt nötig.'], ['Niemand muss die Kontur noch exakt zeichnen.', 'Im Gegenteil: Die Daten müssen exakt und vollständig sein.']], g: 'Die Geometrie wird nur einmal erfasst. Das spart Zeit und verhindert Tippfehler. Das Buch nennt das CAD/NC-Koppelung.' },
];

export const KLAUSUR: Task[] = [
  task({
    id: 'cck1', karte: 'klausur', stufe: 1, familie: 'fehler', src: `${SRC} S. 190–191`,
    title: 'Klausur 1: Fehler im Aufbau des CAD-Systems (3 P)',
    gen: () => { const i = rng(0, IRRTUM.length - 1, 1), z = IRRTUM[i][1]; return { i, l: RICHTIG.map((r, j) => (j === z ? mischen([IRRTUM[i][0], ...mischen(r).slice(0, 1)]) : mischen(r).slice(0, 2))), o: ord(2) }; },
    draw: (p) => B.systembaum(p.l),
    text: () => 'Ein Lernender hat Beispiele in die vier Spalten eingetragen. <b>Ein Beispiel steht in der falschen Spalte.</b><br>c) Er sagt: «Mit CAD brauche ich keine Zeichenregeln mehr zu lernen.»',
    asks: (p) => { const [n, z, r, g] = IRRTUM[p.i], and = p.l.map((x, j) => (j === z ? x.filter((y) => y !== n)[0] : x[0])); return [
      wahl('a) Was steht falsch?', p.o[0], n, [0, 1, 2, 3].map((j): [string, string] => [and[j], `${and[j]} steht richtig unter «${B.ZWEIGE[j]}».`])),
      fest('b) Wohin gehört es?', B.ZWEIGE, r, (j) => (j === z ? `Dort steht es jetzt. ${g}` : g)),
      wahl('c) Was antwortest du?', p.o[1], 'Falsch: CAD hilft beim Zeichnen, das Fachwissen brauchst du.', [['Richtig: CAD kennt alle Regeln und wendet sie richtig an.', 'CAD zeichnet, was du eingibst. Auch Fehler.'], ['Richtig: Regeln gelten nur für Zeichnungen von Hand.', 'Die Normen gelten für jede technische Zeichnung.'], ['Falsch: CAD kann nur Linien, bemassen musst du von Hand.', 'CAD kann auch bemassen und schraffieren.']]),
    ]; },
    tipps: () => ['Hardware kann man anfassen, Software nicht.', 'Rechner: Teile im Computer. Peripherie: Geräte zum Anschliessen.', 'Wer entscheidet, welche Ansicht und welches Mass nötig ist?'],
    loesung: (p) => { const [n, z, r, g] = IRRTUM[p.i]; return [`a) ${n} steht falsch unter «${B.ZWEIGE[z]}».`, `b) Richtig ist «${B.ZWEIGE[r]}». ${g}`, 'c) CAD ist ein Hilfsmittel zum Zeichnen. Das technische Grundwissen ersetzt es nicht.']; },
    loesungsbild: (p) => { const [n, z, r] = IRRTUM[p.i]; return B.systembaum(p.l.map((x, j) => (j === z ? x.filter((y) => y !== n) : j === r ? [...x, n] : x))); },
  }),
  task({
    id: 'cck2', karte: 'klausur', stufe: 1, familie: 'begruenden', src: `${SRC} S. 192, 206; heutige Begriffe: Tabellenbuch Metall S. 297`,
    title: 'Klausur 2: Teilsysteme auf Deutsch (3 P)',
    gen: () => ({ q: mischen([...SYSTEME]).slice(0, 2), o: ord(3) }),
    draw: () => B.verbund(),
    text: () => 'In einer Firma sind diese Teilsysteme verbunden. Benenne sie auf Deutsch.<br>c) Welchen Begriff braucht das <b>Buch</b>, wenn alle Tätigkeiten von der Konstruktion über die Fertigung bis zur Qualitätskontrolle rechnerunterstützt verbunden sind?',
    asks: (p) => [
      ...p.q.map((x, n) => wahl(`${ABC[n]}) ${x}`, p.o[n], DEUTSCH[x], SYSTEME.filter((y) => y !== x).slice(0, 4).map((y): [string, string] => [DEUTSCH[y], `Das ist ${y}.`]))),
      wahl('c) Buchbegriff', p.o[2], 'CIM', [['CNC', 'CNC ist die Steuerung einer einzelnen Maschine.'], ['CAM', 'CAM ist nur der Teil Fertigung.'], ['PPS', 'PPS plant und steuert die Aufträge, konstruiert aber nicht.']]),
    ],
    tipps: () => ['CA heisst «Computer Aided», also computerunterstützt.', 'D = Design, P = Planning, M = Manufacturing, Q = Quality.', 'c) Das I steht für «Integrated», also verbunden.'],
    loesung: (p) => [...p.q.map((x, n) => `${ABC[n]}) ${x} = ${DEUTSCH[x]}`), 'c) CIM = Computer Integrated Manufacturing. Der Begriff ist älter. Heute spricht man eher von Industrie 4.0 und Smart Factory (Tabellenbuch S. 297).'],
  }),
  task({
    id: 'cck3', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} S. 192–193, 206`,
    title: 'Klausur 3: Welche Daten fliessen wohin? (3 P)',
    gen: () => ({ q: mischen(DATEN.map((_, i) => i)).slice(0, 3), o: ord(3) }),
    draw: (p) => B.verbund({ marken: Object.fromEntries(p.q.map((x, n) => [DATEN[x].p, ABC[n]])) }),
    text: () => 'Zwischen den Teilsystemen fliessen Daten. Das Bild folgt der Einteilung im Buch. Was gehört zu den Pfeilen a, b und c? Achte auf die Richtung.',
    asks: (p) => p.q.map((x, n) => wahl(`Pfeil ${ABC[n]}`, p.o[n], DATEN[x].t, DATEN.filter((_, i) => i !== x).map((d): [string, string] => { const [v, z] = d.p.toUpperCase().split('-'); return [d.t, `Diese Daten gehen von ${v} zu ${z}. Lies ab, wo Pfeil ${ABC[n]} beginnt.`]; }))),
    tipps: () => ['Schau zuerst: Wer schickt die Daten, wer bekommt sie?', 'CAD kennt die Form, CAP den Ablauf, CAM die fertigen Teile.', 'PPS gibt Aufträge und will wissen, was fertig ist.'],
    loesung: (p) => p.q.map((x, n) => `${ABC[n]}) ${DATEN[x].t}. ${DATEN[x].g}`),
  }),
  task({
    id: 'cck4', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} S. 196, 202; Teilfrage c) Fachwissen`,
    title: 'Klausur 4: Welche Ebenen fehlen? (3 P)',
    gen: () => ({ aus: mischen([1, 2, 3, 4]).slice(0, 2).sort(), teil: pick([0, 1]) as 0 | 1, x: rng(0, 3, 1), o: ord(2) }),
    draw: (p) => B.ebenen([0, 1, 2, 3, 4].filter((e) => !p.aus.includes(e)), p.teil),
    text: () => 'Eine Buchse im Halbschnitt, gezeichnet auf fünf Ebenen. <b>Zwei Ebenen sind ausgeschaltet.</b><br>c) Die Masse sollen auf dem Bildschirm rot werden. Alles andere bleibt schwarz. Wie geht das am schnellsten?',
    asks: (p) => { const paar = (a: number, b: number) => `${B.EBENEN[a]} und ${B.EBENEN[b]}`, alle: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]], [a, b] = p.aus; return [
      wahl('a) Ausgeschaltet sind', p.o[0], paar(a, b), alle.filter(([x, y]) => !(x === a && y === b)).slice(0, 4).map(([x, y]): [string, string] => [paar(x, y), `${B.EBENEN[p.aus.includes(x) ? y : x]}: Diese Ebene siehst du im Bild noch.`])),
      fest(`b) Auf welche Ebene gehört ${GEHOERT[p.x][0]}?`, B.EBENEN, GEHOERT[p.x][1], GEHOERT[p.x][2]),
      wahl('c) Am schnellsten', p.o[1], 'die Ebene «Bemassung» rot einfärben', [['jede Masslinie einzeln rot einfärben', 'Das geht, dauert aber viel länger.'], ['die Ebene «Körperkanten» rot einfärben', 'Dann wird das Teil rot, nicht die Masse.'], ['die Bemassung löschen und neu zeichnen', 'Löschen ist unnötig. Die Ebene lässt sich als Ganzes ändern.']]),
    ]; },
    tipps: () => ['Gehe die fünf Ebenen der Reihe nach durch: Kanten, Mittellinie, Masse, Schraffur, Rahmen.', 'Was siehst du noch? Der Rest ist ausgeschaltet.', 'Was auf einer Ebene liegt, kann man zusammen ändern.'],
    loesung: (p) => [`a) Es fehlen ${B.EBENEN[p.aus[0]]} und ${B.EBENEN[p.aus[1]]}.`, `b) ${B.EBENEN[GEHOERT[p.x][1]]}. ${GEHOERT[p.x][2]}`, 'c) Man ändert die Ebene «Bemassung». Alle Masse wechseln zusammen die Farbe.'],
    loesungsbild: (p) => B.ebenen([0, 1, 2, 3, 4], p.teil),
  }),
  task({
    id: 'cck5', karte: 'klausur', stufe: 3, familie: 'fehler', src: `${SRC} S. 197`,
    title: 'Klausur 5: Variantentabelle prüfen (3 P)',
    gen: varianten,
    draw: () => B.bolzen(),
    text: (p) => `Der Bolzen ist ein parametrisches Modell (im Buch: Grundform mit Varianten). Vier Varianten stehen in der Tabelle (Masse in mm, Fase F × 45°). <b>Eine Variante lässt sich mit dieser Grundform nicht bauen.</b><br><table class="tabelle"><tr>${['Nr.', 'D1', 'D2', 'D3', 'L1', 'L2', 'L3', 'F'].map((t) => `<th>${t}</th>`).join('')}</tr>${p.z.map((x, i) => `<tr><td>${i + 1}</td>${[x.D1, x.D2, x.D3, x.L1, x.L2, x.L3, x.F].map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>c) Wie lang ist die längste Variante?`,
    asks: (p) => [ganz('a) falsche Variante: Nr.', p.i + 1, ''), wahl('b) Grund', p.o[0], VFEHLER[p.f].k, [...VFEHLER.filter((_, i) => i !== p.f).map((x): [string, string] => [x.k, `Das kommt in der Tabelle nicht vor. Prüfe: ${x.g}`]), ['Die drei Längen L1, L2 und L3 sind verschieden.', 'Das ist erlaubt. Jede Länge darf man frei wählen.']]), ganz('c) grösste Länge', Math.max(...p.z.map(laenge)))],
    tipps: () => ['Schau die Grundform an: Der Bolzen wird von links nach rechts immer dünner.', 'Prüfe in jeder Zeile: D1 grösser als D2, D2 grösser als D3.', 'Die Fase ist oben und unten. Vergleiche 2 · F mit D3.'],
    loesung: (p) => ['Prüfen: D1 grösser als D2, D2 grösser als D3, 2 · F kleiner als D3.', `a) Nr. <b>${p.i + 1}</b>`, `b) ${VFEHLER[p.f].k} ${VFEHLER[p.f].g}`, 'L = L1 + L2 + L3', `c) ${p.z.map((x) => `${x.L1} + ${x.L2} + ${x.L3} = ${laenge(x)}`).join('; ')}. Am längsten: <b>${Math.max(...p.z.map(laenge))} mm</b>`],
  }),
  task({
    id: 'cck6', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} S. 199–200; Teilfrage c) auch Fachkunde Metall S. 644`,
    title: 'Klausur 6: Drei Modelle vergleichen (3 P)',
    gen: () => ({ m: mischen<B.Modell>(['draht', 'flaeche', 'volumen']), o: ord(1), v: rng(0, 1, 1) }),
    draw: (p) => B.modelle3(p.m),
    text: (p) => `Derselbe Körper als Modell A, B und C. Flächen- und Volumenmodell sind links aufgeschnitten.<br>a) Welches Modell enthält die vollständige Information über das Bauteil? b) Welches zeigt die verdeckten Kanten immer? c) ${p.v ? 'Was rechnet das CAD aus dem Volumenmodell, wenn du die Dichte eingibst?' : 'Was ist der Vorteil aller 3D-Modelle gegenüber dem 2D-Kantenmodell?'}`,
    asks: (p) => { const f = (k: string, m: B.Modell) => fest(k, ['A', 'B', 'C'], p.m.indexOf(m), (i) => `${'ABC'[i]} ist das ${B.MODELLE[p.m[i]]}. ${MO_WARUM[MO_NAME.indexOf(B.MODELLE[p.m[i]])]}`); return [f('a) Vollständig', 'volumen'), f('b) Verdeckte Kanten', 'draht'),
      p.v ? wahl('c) Das CAD rechnet', p.o[0], 'Masse und Schwerpunkt', [['Härte und Zugfestigkeit', 'Das sind Werte vom Werkstoff. Sie folgen nicht aus Form und Dichte.'], ['Passung und Toleranz', 'Die legt die Fachperson fest. Sie folgen nicht aus der Form.'], ['Rüstzeit und Lieferzeit', 'Zeiten plant die Arbeitsvorbereitung, nicht das Modell.']])
        : wahl('c) Vorteil', p.o[0], 'Alle Ansichten entstehen aus dem gleichen Modell.', [['Alle Ansichten lassen sich einzeln verändern.', 'Das wäre 2D. Im 3D-Modell ändert man den Körper, nicht die Ansicht.'], ['Alle Masse und Toleranzen entstehen von selbst.', 'Toleranzen legt die Fachperson fest.'], ['Alle Dateien brauchen weniger Speicherplatz.', 'Ein 3D-Modell enthält mehr Daten, nicht weniger.']])]; },
    tipps: () => ['Suche zuerst das Modell, durch das man hindurchsieht.', 'Vergleiche die zwei Schnittflächen: leer oder gefüllt?', 'Gefüllt heisst: Das System weiss, wo Material ist.'],
    loesung: (p) => [`a) ${'ABC'[p.m.indexOf('volumen')]}: ${MO_WARUM[3]}`, `b) ${'ABC'[p.m.indexOf('draht')]}: ${MO_WARUM[1]}`, p.v ? 'c) Das Modell kennt das Volumen. Mit der Dichte folgt die Masse: m = ρ · V. Auch den Schwerpunkt rechnet das CAD.' : 'c) Das 3D-Modell zeigt die wahre Gestalt. Alle Ansichten kommen aus dem gleichen Modell. So passen sie immer zusammen.'],
  }),
  task({
    id: 'cck7', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} S. 200–201; Dichte Stahl: Tabellenbuch Metall S. 125`,
    title: 'Klausur 7: Anschlagwinkel aus Grundkörpern (3 P)',
    gen: () => ({ L: pick([80, 90]), T: pick([50, 60]), t: pick([10, 15]), w: pick([10, 12]), H: pick([30, 40]), d: pick([12, 16]), h: pick([15, 20]) }),
    draw: (p) => B.winkel(p),
    text: (p) => `Der Anschlagwinkel aus Stahl entsteht nur mit der Additionsmethode. Die Wand (grün) steht auf der Platte. Die zwei gleichen Stifte (orange) haben ⌀${p.d} und stehen ${p.h} mm vor.<br>geg.: ρ = 7,85 kg/dm³, Masse im Bild in mm<br>ges.: a) Anzahl Grundkörper, b) Volumen, c) Masse`,
    asks: (p) => [ganz('a) Anzahl', 4, 'Körper'), { k: 'b) V', unit: 'cm³', v: vol(p).V, d: 1 }, { k: 'c) m', unit: 'kg', v: (vol(p).V * 7.85) / 1000, d: 3 }],
    fehler: (p) => [{ ask: 0, v: 3, msg: 'Es sind zwei Stifte. Jeder zählt einzeln.' }, { ask: 1, v: +(vol(p).a + vol(p).b).toFixed(3), msg: 'Die zwei Stifte fehlen noch.' }].filter((f) => f.ask === 0 || (vol(p).V - f.v) / vol(p).V > 0.02),
    tipps: () => ['Zerlege den Körper: Platte, Wand und Stifte.', 'Rechne in cm: So bekommst du direkt cm³.', '7,85 kg/dm³ sind 7,85 g/cm³.'],
    loesung: (p) => { const x = vol(p); return ['a) Platte + Wand + 2 Stifte = <b>4 Körper</b>', 'V = V_P + V_W + 2 · V_S', `V_P = ${p.L / 10} · ${p.T / 10} · ${fmt(p.t / 10)} = ${fmt(x.a)} cm³; V_W = ${p.L / 10} · ${fmt(p.w / 10)} · ${p.H / 10} = ${fmt(x.b)} cm³`, `V_S = π · ${fmt(p.d / 10)}² : 4 · ${fmt(p.h / 10)} = ${fmt(x.c, 2)} cm³`, `b) V = ${fmt(x.a)} + ${fmt(x.b)} + 2 · ${fmt(x.c, 2)} = <b>${fmt(x.V, 1)} cm³</b>`, 'm = ρ · V', `c) m = 7,85 g/cm³ · ${fmt(x.V, 1)} cm³ = ${fmt(x.V * 7.85, 0)} g = <b>${fmt((x.V * 7.85) / 1000, 3)} kg</b>`]; },
  }),
  task({
    id: 'cck8', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} S. 201–203; STEP: heutiger Stand, ergänzt zu S. 203`,
    title: 'Klausur 8: 3D-Modell in ein anderes CAD bringen (3 P)',
    gen: () => ({ q: pick([[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]]), v: rng(0, 2, 1), o: ord(3) }),
    draw: (p) => B.konvert(p.q),
    text: (p) => `Deine Firma konstruiert mit System A, der Lieferant mit System B. Das 3D-Modell geht als STEP-Datei zum Lieferanten. Zwei Felder sind leer.<br>c) ${CFRAGE[p.v].q}`,
    asks: (p) => [
      ...p.q.map((x, n) => wahl(`${ABC[n]}) Feld ${x + 1}`, p.o[n], B.KONVERT[x], B.KONVERT.filter((_, i) => i !== x).map((t): [string, string] => [t, 'Falsche Stelle. Verfolge den Weg der Datei von links nach rechts.']))),
      wahl(`c) ${CFRAGE[p.v].k}`, p.o[2], CFRAGE[p.v].r, CFRAGE[p.v].f),
    ],
    tipps: () => ['Links steht das alte System, rechts das neue.', 'In der Mitte steht ein Format, das beide Systeme verstehen.', 'Überlege bei c): Was steckt in der Datei, und was braucht der Empfänger?'],
    loesung: (p) => ['Datei aus System A → Umwandlung in eine STEP-Datei (Export) → Einlesen der STEP-Datei (Import) → Modell in System B', ...p.q.map((x, n) => `${ABC[n]}) Feld ${x + 1}: ${B.KONVERT[x]}`), `c) ${CFRAGE[p.v].g}`, 'Im Buch steht der gleiche Weg mit DXF: Zeichnungsdatei → Umwandlung → Einlesen → Zeichnung auf neuem System. DXF passt für 2D.'],
    loesungsbild: () => B.konvert([]),
  }),
  task({
    id: 'cck9', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} S. 207, 211; Tabellenbuch Metall S. 326`,
    title: 'Klausur 9: Arbeitsplan für einen Zapfen (3 P)',
    gen: () => ({ D: pick([50, 60]), d: pick([25, 30, 40]), b: pick([15, 20]), l: pick([40, 50]), o: ord(2) }),
    draw: (p) => B.zapfen(p, [['1', 'Rohmasse prüfen', 'Messschieber', '–'], ['2', 'Bund plandrehen', 'Schruppmeissel', '…'], ['3', `Zapfen ⌀${p.d + 1} schruppen`, 'Schruppmeissel', '…'], ['4', '?', 'Schlichtmeissel', '?'], ['5', 'Zapfen prüfen', '?', '–']], ['3,1', '3,3', '4,2']),
    text: (p) => `Der Zapfen aus Baustahl wird auf der CNC-Drehmaschine gefertigt. Drei Angaben fehlen im Arbeitsplan.<br>geg.: Hartmetall, Schlichten mit v_c = ${VC_SCHLICHTEN} m/min<br>ges.: a) Arbeitsschritt 4, b) Drehzahl für ⌀${p.d} in Schritt 4, c) Prüfmittel für Schritt 5`,
    asks: (p) => [
      wahl('a) Schritt 4', p.o[0], `Zapfen ⌀${p.d} g6 schlichten`, [[`Zapfen ⌀${p.d} g6 schruppen`, 'Geschruppt ist schon. Jetzt fehlt die feine Bearbeitung.'], [`Bund ⌀${p.D} plandrehen`, 'Das war schon Schritt 2.'], [`Zapfen ⌀${p.d} g6 reiben`, 'Reiben kann man nur Bohrungen.']]),
      { k: 'b) n', unit: '1/min', v: (VC_SCHLICHTEN * 1000) / (Math.PI * p.d), d: 0 },
      wahl('c) Prüfmittel', p.o[1], 'Grenzrachenlehre', [['Grenzlehrdorn', 'Damit prüft man Bohrungen. Der Zapfen ist eine Welle.'], ['Messschieber', 'Für g6 mit wenigen Hundertsteln ist er zu ungenau.'], ['Gewindelehrring', 'Damit prüft man Aussengewinde. Der Zapfen ist glatt.']]),
    ],
    fehler: (p) => [{ ask: 1, v: +((VC_SCHLICHTEN * 1000) / (Math.PI * p.D)).toFixed(1), msg: 'Geschlichtet wird der Zapfen, nicht der Bund. Nimm den kleinen Durchmesser.' }, { ask: 1, v: +(VC_SCHLICHTEN / (Math.PI * p.d)).toFixed(3), msg: 'v_c ist in Metern, d in Millimetern. Rechne in die gleiche Einheit um.' }],
    tipps: () => ['Schau, welches Werkzeug in Schritt 4 steht.', 'n = v_c : (π · d). Setze d in Metern ein.', 'g6 ist eine Passung an einer Welle. Wie prüft man «gut» oder «Ausschuss» schnell?'],
    loesung: (p) => [`a) Nach dem Schruppen kommt das Schlichten auf ⌀${p.d} g6.`, 'n = v_c : (π · d)', `b) n = ${VC_SCHLICHTEN} m/min : (π · ${fmt(p.d / 1000, 3)} m) = <b>${fmt((VC_SCHLICHTEN * 1000) / (Math.PI * p.d), 0)} 1/min</b>`, 'c) Eine Welle mit Passmass prüft man mit der Grenzrachenlehre. Auch eine Bügelmessschraube wäre möglich.'],
  }),
  task({
    id: 'cck10', karte: 'klausur', stufe: 3, familie: 'fehler', src: `${SRC} S. 209–210`,
    title: 'Klausur 10: Montageplan und Dokumentation (3 P)',
    gen: () => ({ i: rng(0, MTAUSCH.length - 1, 1), o: ord(2) }),
    draw: () => B.spannstelle(),
    text: (p) => `Montageplan der Spannstelle. <b>Zwei Schritte sind vertauscht.</b>${montage(p.i).map((x, n) => `<br>${n + 1}. ${SCHRITT[x]}`).join('')}<br>ges.: a) Nummer vom Schritt, der zu früh kommt, b) Was geht schief? c) Ein Jahr später behauptet der Kunde, die Teile seien zu klein gewesen. Womit beweist du das Gegenteil?`,
    asks: (p) => { const t = MTAUSCH[p.i]; return [
      fest('a) zu früh', [1, 2, 3, 4, 5].map((x) => `Schritt ${x}`), montage(p.i).indexOf(t.a), (j) => (montage(p.i)[j] === t.b ? 'Fast: Dieser Schritt kommt zu spät. Gefragt ist der andere.' : 'Dieser Schritt steht am richtigen Platz.')),
      wahl('b) Folge', p.o[0], t.k, [...MTAUSCH.filter((x) => x !== t).map((x): [string, string] => [x.k, `Lies den Plan nochmals. Diese beiden Teile sind hier nicht vertauscht. ${x.g}`]), ['Die Stiftschraube lässt sich nicht mehr einschrauben.', 'Die Stiftschraube ist schon in Schritt 1 drin.']]),
      wahl('c) Beweis', p.o[1], 'mit dem Prüfprotokoll', [['mit dem Montageplan', 'Er zeigt die Reihenfolge, aber keine gemessenen Werte.'], ['mit dem Arbeitsplan', 'Er zeigt, was geplant war, aber nicht, was gemessen wurde.'], ['mit der Stückliste', 'Sie nennt die Teile, aber keine Messwerte.']]),
    ]; },
    tipps: () => ['Lies das Bild von unten nach oben. So wird auch montiert.', 'Alle Teile kommen von oben auf die Stiftschraube.', 'Für den Beweis brauchst du gemessene Werte.'],
    loesung: (p) => { const t = MTAUSCH[p.i], n = montage(p.i).indexOf(t.a) + 1; return [`a) Schritt <b>${n}</b>: ${SCHRITT[t.a]}`, `b) ${t.k} ${t.g}`, 'Richtig: Stiftschraube (2) → Druckfeder (3) → Spannplatte (4) → Scheibe (5) → Mutter (6).', 'c) Im Prüfprotokoll stehen die gemessenen Werte mit Datum. Damit weist man die Qualität auch später nach.']; },
  }),
];
