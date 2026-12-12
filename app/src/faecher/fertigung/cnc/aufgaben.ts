// Kapitel «CNC-Grundlagen» (Paket P54, 12.12.2026).
// Quellen: Fachkunde Metall S. 275–290, Rechenbuch Metall S. 231–236 (Koordinaten in NC-Programmen), Tabellenbuch Metall S. 357–361.
// Programmierung nach DIN 66025 wie in den Büchern. Welche Steuerung die Schule nutzt, ist offen (VERBESSERUNGEN, «Elias fragen»).
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import type { Elem } from './bilder';
import {
  absolut, aufloesung, drehsinnG, drehzahl, G_CODES, kegelLaenge, kreisPunkt, ketten, M_CODES, mittelpunktParameter,
  polarZuXY, radius, rund, verfolge, verlaengert, vorschubGeschw, wegIndirekt, xyZuPolar, zmw, type Pt, type Satz,
} from './rechnen';

const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;

// ---------- Helfer ----------
const num = (k: string, unit: string, val: number, d?: number, o: Partial<NumAsk> = {}): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d } : {}), ...o });
/** Koordinate in mm: darf negativ sein, 3 Stellen wie im Programm. */
const ko = (k: string, val: number, exakt = false): NumAsk => ({ k, unit: 'mm', v: rund(val), d: 3, neg: true, ...(exakt ? { exakt: true } : { tol: 0.004 }) });
const z = (x: number) => fmt(rund(x), 3);
const pt = (p: Pt) => `X${z(p[0])} Y${z(p[1])}`;
/** Pythagoras-Tripel für schöne Kreisbögen (I, J ganzzahlig). */
const TRIPEL: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [15, 20, 25]];

/** Mehrere Fragen als Varianten: q = Index der Frage, o = Reihenfolge. */
type Frage = { t: string; ok: string; falsch: [string, string][]; warum: string };
const fragen = (liste: Frage[]) => ({ gen: () => ({ q: rng(0, liste.length - 1, 1), o: mische(5) }), liste });

function grundAufgaben(): Task[] {
  return [
  // ================= Karte grundlagen: CNC-Maschine =================
  (() => {
    const L: Frage[] = [
      { t: 'Die Programme mehrerer CNC-Maschinen liegen auf einem Zentralrechner. Er verwaltet und verteilt sie. Wie heisst diese Steuerung?', ok: 'DNC', falsch: [['CNC', 'CNC ist die Steuerung mit eigenem Rechner an einer Maschine.'], ['NC', 'NC heisst nur «durch Zahlen gesteuert», ohne Rechner und Netz.']], warum: 'DNC = direct numerical control: Ein übergeordneter Rechner verwaltet die Programme für mehrere Maschinen.' },
      { t: 'Der Bediener ändert an der Maschine einen Vorschub. Die Steuerung speichert das verbesserte Programm. Wie heisst diese Steuerung?', ok: 'CNC', falsch: [['DNC', 'DNC heisst: Ein Zentralrechner verwaltet die Programme mehrerer Maschinen.'], ['NC', 'Bei der einfachen NC-Steuerung ohne Rechner ändert man nichts an der Maschine.']], warum: 'CNC = computerized numerical control: NC-Steuerung mit Computer. Programme lassen sich jederzeit ändern und speichern.' },
      { t: 'Welche Abkürzung heisst «durch Zahlen gesteuert», also Programmanweisungen aus Buchstaben und Zahlen?', ok: 'NC', falsch: [['CNC', 'CNC ist die NC-Steuerung mit Computer.'], ['DNC', 'DNC steuert mehrere Maschinen über einen übergeordneten Rechner.']], warum: 'NC = numerical control. Das C in CNC steht für den Computer, das D in DNC für «direct» über den Zentralrechner.' },
    ];
    const F = fragen(L);
    return task({
      id: 'cn1', karte: 'grundlagen', stufe: 1, familie: 'begruenden', src: FK('275'),
      title: 'NC, CNC oder DNC?',
      gen: F.gen,
      draw: () => B.programm(['%1000 (Welle)', 'N10 G90', 'N20 G00 X60 Z2', 'N30 G01 Z-50 F0.2', 'N40 M30'], { titel: 'Programm aus Buchstaben und Zahlen' }),
      text: (p) => L[p.q].t,
      asks: (p) => [wahl('Steuerung', p.o, L[p.q].ok, L[p.q].falsch)],
      tipps: () => ['NC = numerical control (durch Zahlen gesteuert).', 'C = Computer an der Maschine. D = direkt über einen Zentralrechner für mehrere Maschinen.'],
      loesung: (p) => [`Richtig: ${r(L[p.q].ok)}.`, L[p.q].warum],
    });
  })(),

  task({
    id: 'cn2', karte: 'grundlagen', stufe: 1, familie: 'bild', src: FK('276–277'),
    title: 'Direkte oder indirekte Wegmessung?',
    gen: () => ({ art: pick(['direkt', 'indirekt'] as const), o: mische(4) }),
    draw: (p) => B.wegmessung(p.art, { namen: false }),
    text: () => 'Das Bild zeigt einen Vorschubantrieb mit Kugelgewindespindel. Welche Wegmessung ist eingebaut?',
    asks: (p) => {
      const D = 'Direkte Wegmessung', I = 'Indirekte Wegmessung';
      const ok = p.art === 'direkt' ? D : I;
      return [wahl('Wegmessung', p.o, ok, [
        [p.art === 'direkt' ? I : D, p.art === 'direkt' ? 'Indirekt misst ein Drehgeber an der Spindel. Hier liegt ein Strichmassstab am Bett.' : 'Direkt läge ein Strichmassstab am Schlitten. Hier misst eine Strichscheibe an der Spindel.'],
        ['Drehzahlmessung am Motor', 'Die Drehzahl misst der Tachogenerator am Spindelmotor. Hier geht es um den Weg des Schlittens.'],
        ['Werkzeugvermessung', 'Die Werkzeugvermessung geschieht im Voreinstellgerät, nicht am Vorschubantrieb.'],
      ])];
    },
    tipps: () => ['Direkt: Die Messeinrichtung sitzt am Schlitten selbst (Strichmassstab).', 'Indirekt: Ein Drehgeber zählt die Umdrehungen der Vorschubspindel.'],
    loesung: (p) => [
      `Richtig: ${r(p.art === 'direkt' ? 'direkte Wegmessung' : 'indirekte Wegmessung')}.`,
      p.art === 'direkt' ? 'Der Messkopf am Schlitten liest den Strichmassstab am Bett. Das gibt die genauesten Werte. Der Massstab muss gut abgedeckt sein.' : 'Die Strichscheibe dreht mit der Spindel. Die Steuerung rechnet: Umdrehungen × Steigung = Weg. Steigungsfehler gleicht die Software aus. Gut gekapselt, unempfindlich gegen Schmutz.',
    ],
  }),

  task({
    id: 'cn3', karte: 'grundlagen', stufe: 2, familie: 'waswaere', src: `${FK('277')}, ${TB('357')}`,
    title: 'Was wäre wenn: Strom weg',
    gen: () => ({ art: pick(['inkremental', 'absolut'] as const), o: mische(4) }),
    draw: (p) => B.massstab(p.art),
    text: (p) => `Die Maschine hat ein ${p.art === 'inkremental' ? 'inkrementales' : 'absolutes'} Wegmesssystem (Bild). Nach einem Stromausfall schaltest du sie wieder ein. Was musst du tun, bevor die Steuerung die Schlittenposition kennt?`,
    asks: (p) => {
      const ink = 'Zuerst den Referenzpunkt anfahren';
      const abs = 'Nichts, die Position ist bekannt';
      return [wahl('Vorgehen', p.o, p.art === 'inkremental' ? ink : abs, [
        [p.art === 'inkremental' ? abs : ink, p.art === 'inkremental' ? 'Ein inkrementales System zählt nur Schritte. Nach dem Ausschalten fehlt der Zählerstand.' : 'Beim absoluten System hat jede Stelle des Massstabs einen eigenen Wert. Ein Referenzlauf ist nicht nötig.'],
        ['Den Werkstücknullpunkt neu antasten', 'W ist in der Steuerung gespeichert (Nullpunktverschiebung). Es fehlt nur die Schlittenposition.'],
        ['Alle Werkzeuge neu vermessen', 'Die Korrekturwerte bleiben im Speicher. Das Problem ist die Wegmessung.'],
      ])];
    },
    tipps: () => ['Inkrementell = Schritte zählen. Absolut = jeder Ort hat eine Nummer.', 'Wer nur zählt, braucht nach dem Einschalten einen bekannten Startpunkt.'],
    loesung: (p) => [`Richtig: ${r(p.art === 'inkremental' ? 'zuerst den Referenzpunkt anfahren' : 'nichts, die Position ist bekannt')}.`, 'Inkremental: Die Summe der Zählimpulse gibt den Weg. Nach dem Einschalten fährt man eine Referenzmarke an. Absolut: Codierte Spuren geben jeder Stelle einen Wert.'],
  }),

  task({
    id: 'cn4', karte: 'grundlagen', stufe: 2, familie: 'rechnen', src: FK('277'),
    title: 'Indirekte Wegmessung rechnen',
    gen: () => {
      const N = pick([1000, 2000, 2500, 5000]), P = pick([4, 5, 10, 20]);
      const ziel = rng(20, 400, 5);
      return { N, P, imp: Math.round((ziel / P) * N) };
    },
    draw: () => B.wegmessung('indirekt'),
    text: (p) => `Die Strichscheibe des Drehgebers gibt ${l(`${fmt(p.N)} Impulse`)} je Umdrehung. Die Kugelgewindespindel hat die Steigung ${l(`P = ${p.P} mm`)}. Die Steuerung zählt ${fmt(p.imp)} Impulse.<br>a) Wie gross ist ein Messschritt (Auflösung)?<br>b) Welchen Weg ist der Schlitten gefahren?`,
    asks: (p) => [num('a) Messschritt', 'mm', aufloesung(p.N, p.P), 4, { exakt: true }), num('b) Weg', 'mm', wegIndirekt(p.imp, p.N, p.P), 2)],
    fehler: (p) => [{ ask: 1, v: p.imp / p.N, msg: 'Das sind die Umdrehungen. Mal Steigung P gibt den Weg.' }, { ask: 1, v: (p.imp * p.N) / p.P / 1e6, msg: 'Umgekehrt gerechnet. Weg = Impulse : Impulse je Umdrehung · P.' }].filter((f) => Math.abs(f.v - wegIndirekt(p.imp, p.N, p.P)) > 0.05 * wegIndirekt(p.imp, p.N, p.P)),
    tipps: () => ['Eine Umdrehung der Spindel = ein Weg P.', 'Messschritt = P : Impulse je Umdrehung.', 'Weg = Impulse : Impulse je Umdrehung · P.'],
    loesung: (p) => [
      eq(`Messschritt = P : N = ${p.P} mm : ${fmt(p.N)} = ${r(`${fmt(aufloesung(p.N, p.P), 4)} mm`)}`),
      eq(`Umdrehungen = ${fmt(p.imp)} : ${fmt(p.N)} = ${fmt(p.imp / p.N, 3)}`),
      eq(`Weg = ${fmt(p.imp / p.N, 3)} · ${p.P} mm = ${r(`${fmt(wegIndirekt(p.imp, p.N, p.P), 2)} mm`)}`),
    ],
  }),

  (() => {
    const L: Frage[] = [
      { t: 'Warum braucht ein CNC-Vorschubantrieb zwei Regelkreise?', ok: 'Drehzahl und Lage des Schlittens werden geregelt', falsch: [['Motor und Spindel brauchen je eine Stromversorgung', 'Es geht um Regelkreise (Soll-Ist-Vergleich), nicht um die Stromversorgung.'], ['Ein Kreis misst die Temperatur der Spindel', 'Temperatur ist kein eigener Regelkreis des Vorschubantriebs.'], ['Vorschub und Kühlschmiermittel werden geregelt', 'Das Kühlschmiermittel schaltet man mit M08 und M09 ein und aus.']], warum: 'Der Drehzahlregelkreis hält die Geschwindigkeit. Der Lageregelkreis vergleicht die gemessene Position (Istwert) mit dem Sollwert, bis beide übereinstimmen.' },
      { t: 'Welche Aufgabe hat die Anpasssteuerung zwischen CNC-Steuerung und Maschine?', ok: 'Steuersignale verstärken und für Motoren wandeln', falsch: [['Programme vom Server in die Steuerung laden', 'Das macht die Dateneingabe über Netz, USB oder Tastatur.'], ['Werkzeugbahn und Zwischenpunkte berechnen', 'Das macht der Interpolator in der Steuerung.'], ['Den Werkstücknullpunkt automatisch festlegen', 'W legt der Programmierer fest.']], warum: 'Die Anpasssteuerung verstärkt und wandelt die Signale, damit Motoren, Ventile und andere Stellglieder angesteuert werden.' },
      { t: 'Welchen Vorteil hat die direkte Wegmessung?', ok: 'Sie misst die Lage am genauesten', falsch: [['Sie ist ganz unempfindlich gegen Schmutz', 'Gut gekapselt und unempfindlich ist die indirekte Messung. Der Massstab der direkten muss man schützen.'], ['Sie braucht keinen Referenzpunkt', 'Das hängt von inkremental oder absolut ab, nicht von direkt oder indirekt.'], ['Sie ist die billigste Lösung', 'Direkte Messsysteme sind eher teurer.']], warum: 'Der Massstab sitzt direkt am Schlitten. Spiel und Steigungsfehler der Spindel fliessen nicht in die Messung ein.' },
    ];
    const F = fragen(L);
    return task({
      id: 'cn5', karte: 'grundlagen', stufe: 2, familie: 'begruenden', src: FK('276–278'),
      title: 'Antrieb, Messung, Steuerung',
      gen: F.gen,
      draw: (p) => (p.q === 2 ? B.wegmessung('direkt') : B.wegmessung('indirekt')),
      text: (p) => L[p.q].t,
      asks: (p) => [wahl('Antwort', p.o, L[p.q].ok, L[p.q].falsch)],
      tipps: () => ['Regelkreis: Sollwert und Istwert vergleichen, nachregeln.', 'Denke an den Weg der Signale: Steuerung → Anpasssteuerung → Motor → Schlitten → Wegmessung → Steuerung.'],
      loesung: (p) => [`Richtig: ${r(L[p.q].ok)}.`, L[p.q].warum],
    });
  })(),

  // ================= Karte achsen =================
  task({
    id: 'cn6', karte: 'achsen', stufe: 1, familie: 'bild', src: `${TB('357')}, ${FK('279')}`,
    title: 'Welche Achse ist das?',
    gen: () => {
      const art = pick(['senkrecht', 'waagrecht', 'drehenHinten', 'drehenVorn'] as const);
      const frage = art.startsWith('drehen') ? pick(['X', 'Z'] as const) : pick(['X', 'Y', 'Z'] as const);
      return { art, frage, o: mische(4) };
    },
    draw: (p) => B.maschine(p.art, { frage: p.frage }),
    text: (p) => `Das Bild zeigt eine ${p.art === 'senkrecht' ? 'Senkrecht-Fräsmaschine' : p.art === 'waagrecht' ? 'Waagrecht-Fräsmaschine' : 'CNC-Drehmaschine'}. Wie heisst die Achse mit dem Fragezeichen?`,
    asks: (p) => {
      const alle = ['+X', '+Y', '+Z', '−Z'];
      const ok = `+${p.frage}`;
      const W: Record<string, string> = { '+X': 'X liegt quer zur Spindel (Drehen: zum Werkzeug hin).', '+Y': 'Y bildet mit X und Z ein Rechtssystem. Beim Drehen gibt es meist keine Y-Achse.', '+Z': 'Z liegt immer in der Richtung der Hauptspindel.', '−Z': '+Z zeigt vom Werkstück weg zur Spindel. Die Pfeile im Bild zeigen in positive Richtung.' };
      return [wahl('Achse', p.o, ok, alle.filter((a) => a !== ok).map((a) => [a, W[a]] as [string, string]))];
    },
    tipps: () => ['Z-Achse = Richtung der Hauptspindel. +Z: Das Werkzeug entfernt sich vom Werkstück.', 'Drehen: +X zeigt von der Drehmitte zum Werkzeug.', 'Fräsen: X, Y, Z wie Daumen, Zeigefinger, Mittelfinger der rechten Hand.'],
    loesung: (p) => [`Richtig: ${r(`+${p.frage}`)}.`, p.art === 'senkrecht' ? 'Senkrecht-Fräsmaschine: Spindel senkrecht, also Z nach oben. X nach rechts, Y nach hinten.' : p.art === 'waagrecht' ? 'Waagrecht-Fräsmaschine: Spindel waagrecht, also liegt Z waagrecht in Spindelrichtung. Y zeigt nach oben.' : `Drehmaschine: Z in der Drehachse, +Z vom Futter weg. +X zeigt zum Werkzeug, darum ${p.art === 'drehenHinten' ? 'nach oben (Meissel hinter der Drehmitte)' : 'nach unten (Meissel vor der Drehmitte)'}.`],
  }),

  task({
    id: 'cn7', karte: 'achsen', stufe: 1, familie: 'begruenden', src: TB('357'),
    title: 'Rechte-Hand-Regel',
    gen: () => ({ q: pick(['X', 'Y', 'Z'] as const), o: mische(3) }),
    draw: () => B.kartesisch(),
    text: (p) => `Mit der rechten Hand zeigst du die Achsen der CNC-Maschine. Welcher Finger zeigt in Richtung +${p.q}?`,
    asks: (p) => {
      const F: Record<string, string> = { X: 'Daumen', Y: 'Zeigefinger', Z: 'Mittelfinger' };
      return [wahl('Finger', p.o, F[p.q], (['X', 'Y', 'Z'] as const).filter((a) => a !== p.q).map((a) => [F[a], `Der ${F[a]} zeigt in +${a}.`] as [string, string]))];
    },
    tipps: () => ['Die Reihenfolge X, Y, Z gehört zu Daumen, Zeigefinger, Mittelfinger.', 'Die drei Finger stehen senkrecht aufeinander.'],
    loesung: (p) => [`Richtig: ${r({ X: 'Daumen', Y: 'Zeigefinger', Z: 'Mittelfinger' }[p.q])}.`, 'Daumen = X, Zeigefinger = Y, Mittelfinger = Z (rechte Hand). So ist das Koordinatensystem rechtsdrehend.'],
  }),

  task({
    id: 'cn8', karte: 'achsen', stufe: 2, familie: 'waswaere', src: FK('279, 283'),
    title: 'Der Tisch bewegt sich, nicht das Werkzeug',
    gen: () => ({ a: pick(['X', 'Z'] as const), plus: pick([true, false]), o: mische(4) }),
    draw: () => B.maschine('senkrecht'),
    text: (p) => p.a === 'X'
      ? `Senkrecht-Fräsmaschine (Bild): In X bewegt sich der Tisch. Das Werkzeug steht bei X0. Du programmierst ${v(p.plus ? 'X100' : 'X-100')}. In welche Richtung fährt der Tisch?`
      : `An dieser Maschine fährt auch der Tisch in Z (auf und ab). Das Werkzeug steht bei Z0. Du programmierst ${v(p.plus ? 'Z10' : 'Z-10')}. In welche Richtung fährt der Tisch?`,
    asks: (p) => {
      // Werkzeug soll in +a fahren → Tisch fährt entgegen
      const R = p.a === 'X' ? (p.plus ? 'nach links' : 'nach rechts') : p.plus ? 'nach unten' : 'nach oben';
      const alle = ['nach links', 'nach rechts', 'nach oben', 'nach unten'];
      const W: Record<string, string> = {
        'nach links': p.a === 'X' ? 'So fährt der Tisch nur, wenn das Werkzeug relativ nach +X soll.' : 'Links und rechts gehören zur X-Achse.',
        'nach rechts': p.a === 'X' ? 'Das wäre die Richtung des Werkzeugs. Der Tisch fährt aber entgegengesetzt.' : 'Links und rechts gehören zur X-Achse.',
        'nach oben': p.a === 'Z' ? 'So fährt der Tisch, wenn das Werkzeug relativ nach −Z (nach unten) soll.' : 'Oben und unten gehört zur Z-Achse.',
        'nach unten': p.a === 'Z' ? 'So fährt der Tisch, wenn das Werkzeug relativ nach +Z (nach oben) soll.' : 'Oben und unten gehört zur Z-Achse.',
      };
      return [wahl('Tisch', p.o, R, alle.filter((x) => x !== R).map((x) => [x, W[x]] as [string, string]))];
    },
    tipps: () => ['Beim Programmieren nimmt man immer an: Das Werkzeug bewegt sich.', 'Bewegt sich in Wirklichkeit der Tisch, fährt er in die Gegenrichtung.'],
    loesung: (p) => [
      `Richtig: ${r(p.a === 'X' ? (p.plus ? 'nach links' : 'nach rechts') : p.plus ? 'nach unten' : 'nach oben')}.`,
      `Programmiert ist die Bewegung des Werkzeugs: ${p.a === 'X' ? (p.plus ? 'nach rechts (+X)' : 'nach links (−X)') : p.plus ? 'nach oben (+Z)' : 'nach unten (−Z)'}. Damit das Werkzeug relativ zum Werkstück so fährt, bewegt sich der Tisch in die Gegenrichtung.`,
    ],
  }),

  task({
    id: 'cn9', karte: 'achsen', stufe: 1, familie: 'bild', src: `${FK('279, 283')}, ${TB('357')}`,
    title: 'Drehmaschine: Wohin fährt das Werkzeug?',
    gen: () => ({ w: pick(['Z-20', 'Z20', 'X+', 'X-'] as const), o: mische(4) }),
    draw: () => B.maschine('drehenHinten'),
    text: (p) => p.w.startsWith('Z') ? `Du programmierst inkremental ${v(p.w === 'Z-20' ? 'Z-20' : 'Z20')}. In welche Richtung fährt der Drehmeissel?` : `Du programmierst eine ${p.w === 'X+' ? 'positive' : 'negative'} Bewegung in X (inkremental). In welche Richtung fährt der Drehmeissel?`,
    asks: (p) => {
      const opts = ['zum Futter hin', 'vom Futter weg', 'von der Drehmitte weg', 'zur Drehmitte hin'];
      const ok = { 'Z-20': opts[0], Z20: opts[1], 'X+': opts[2], 'X-': opts[3] }[p.w];
      const W: Record<string, string> = {
        [opts[0]]: 'So fährt das Werkzeug bei −Z: auf das Werkstück und das Futter zu.',
        [opts[1]]: 'So fährt das Werkzeug bei +Z: weg vom Werkstück.',
        [opts[2]]: 'So fährt das Werkzeug bei +X: der Durchmesser wird grösser.',
        [opts[3]]: 'So fährt das Werkzeug bei −X: der Durchmesser wird kleiner.',
      };
      return [wahl('Richtung', p.o, ok, opts.filter((x) => x !== ok).map((x) => [x, W[x]] as [string, string]))];
    },
    tipps: () => ['Bei Drehmaschinen gilt: In positiver Richtung entfernt sich das Werkzeug vom Werkstück.', '+Z zeigt vom Futter weg, +X von der Drehmitte zum Werkzeug.'],
    loesung: (p) => [`Richtig: ${r({ 'Z-20': 'zum Futter hin', Z20: 'vom Futter weg', 'X+': 'von der Drehmitte weg', 'X-': 'zur Drehmitte hin' }[p.w])}.`, 'Merke: positiv = weg vom Werkstück. Die X-Koordinate gibt man als Durchmesser ein.'],
  }),

  (() => {
    const L: Frage[] = [
      { t: 'Wie heisst die gesteuerte Drehachse um die Z-Achse (z. B. Rundtisch oder Arbeitsspindel)?', ok: 'C', falsch: [['A', 'A dreht um die X-Achse.'], ['B', 'B dreht um die Y-Achse.'], ['R', 'R ist der Radius bei Polarkoordinaten.']], warum: 'A dreht um X, B um Y, C um Z.' },
      { t: 'Wie heisst die gesteuerte Drehachse um die X-Achse?', ok: 'A', falsch: [['B', 'B dreht um die Y-Achse.'], ['C', 'C dreht um die Z-Achse.'], ['W', 'W ist der Werkstücknullpunkt.']], warum: 'A dreht um X, B um Y, C um Z.' },
      { t: 'Die Arbeitsspindel einer Drehmaschine ist als Achse gesteuert. Programmiert ist ein Drehwinkel von 30°. Wie dreht sie?', ok: 'Im Uhrzeigersinn, Blick vom Nullpunkt in +Z', falsch: [['Gegen den Uhrzeigersinn, Blick vom Nullpunkt in +Z', 'Positive Drehung ist im Uhrzeigersinn, wenn man vom Nullpunkt in die positive Achsrichtung blickt.'], ['Im Uhrzeigersinn, Blick von +Z zum Nullpunkt', 'Die Blickrichtung ist umgekehrt: vom Nullpunkt aus in die positive Achsrichtung.'], ['Je nach Maschine verschieden', 'Der Drehsinn ist festgelegt (Rechtsschraube).']], warum: 'Positive Drehung = im Uhrzeigersinn, wenn man vom Nullpunkt aus in die positive Achsrichtung blickt (wie eine Rechtsschraube, die sich in +Z hineindreht).' },
    ];
    const F = fragen(L);
    return task({
      id: 'cn10', karte: 'achsen', stufe: 2, familie: 'bild', src: `${FK('279, 283')}, ${TB('357')}`,
      title: 'Drehachsen A, B und C',
      gen: F.gen,
      draw: (p) => B.kartesisch({ frage: p.q === 0 ? 'C' : p.q === 1 ? 'A' : undefined }),
      text: (p) => L[p.q].t,
      asks: (p) => [wahl('Antwort', p.o, L[p.q].ok, L[p.q].falsch)],
      tipps: () => ['A, B, C gehören der Reihe nach zu X, Y, Z.', 'Positiver Drehsinn wie eine Rechtsschraube.'],
      loesung: (p) => [`Richtig: ${r(L[p.q].ok)}.`, L[p.q].warum],
    });
  })(),

  // ================= Karte nullpunkte =================
  task({
    id: 'cn11', karte: 'nullpunkte', stufe: 1, familie: 'bild', src: `${FK('280')}, ${TB('357')}`,
    title: 'Null- und Bezugspunkte erkennen',
    gen: () => ({ nr: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.nullpunkteDrehen({ nummern: true }),
    text: (p) => `Wie heisst der Punkt mit der Nummer ${p.nr + 1}?`,
    asks: (p) => {
      const N = ['Maschinennullpunkt M', 'Werkstücknullpunkt W', 'Werkzeugträger-Bezugspunkt T', 'Referenzpunkt R'];
      const W = ['Er liegt auf der Spindelachse an der Anschlagfläche des Futters.', 'Er liegt hier auf der rechten Stirnfläche des Werkstücks in der Drehachse.', 'Er liegt an der Anschlagfläche der Werkzeugaufnahme am Revolver.', 'Er liegt an einer festen Stelle im Arbeitsraum. Man fährt ihn nach dem Einschalten an.'];
      return [wahl('Punkt', p.o, N[p.nr], N.map((n, i) => [n, W[i]] as [string, string]).filter((_, i) => i !== p.nr))];
    },
    tipps: () => ['Schau auf die Symbole: Kreis mit Ring = Nullpunkt (M oder W). Ohne Ring = Bezugspunkt.', 'M sitzt an der Maschine (Futter), W am Werkstück, T am Werkzeugträger.'],
    loesung: (p) => [`Richtig: ${r(['M', 'W', 'T', 'R'][p.nr])}.`, '1 M am Futter, 2 W auf der Werkstück-Stirnfläche, 3 T an der Werkzeugaufnahme, 4 R im Arbeitsraum (Referenzpunkt).'],
  }),

  (() => {
    const L: Frage[] = [
      { t: 'Welcher Punkt wird vom Maschinenhersteller festgelegt und kann nicht verändert werden?', ok: 'Maschinennullpunkt M', falsch: [['Werkstücknullpunkt W', 'W legt der Programmierer fest.'], ['Programmnullpunkt P0', 'P0 ist der Startpunkt des Werkzeugs vor dem Programm (nicht genormt).'], ['Werkzeugwechselpunkt WWP', 'Den Wechselpunkt wählt man so, dass nichts kollidiert (nicht genormt).']], warum: 'M ist der Ursprung des Maschinen-Koordinatensystems. Auf ihn beziehen sich die Wegmesssysteme.' },
      { t: 'Welchen Punkt legt der Programmierer so fest, dass er möglichst viele Masse aus der Zeichnung übernehmen kann?', ok: 'Werkstücknullpunkt W', falsch: [['Maschinennullpunkt M', 'M legt der Hersteller fest, er ist unveränderlich.'], ['Referenzpunkt R', 'R ist fest im Arbeitsraum zum Nullsetzen der Wegmessung.'], ['Werkzeugträger-Bezugspunkt T', 'T liegt an der Werkzeugaufnahme und ist durch die Maschine gegeben.']], warum: 'W ist der Ursprung des Werkstück-Koordinatensystems. Der Abstand M → W ist die Nullpunktverschiebung.' },
      { t: 'Welchen Punkt fährt man an, um ein inkrementales Wegmesssystem auf null zu setzen?', ok: 'Referenzpunkt R', falsch: [['Werkstücknullpunkt W', 'W ist der Bezug für das Programm, nicht für die Wegmessung.'], ['Werkzeugwechselpunkt WWP', 'Dort wechselt man Werkzeuge.'], ['Programmnullpunkt P0', 'P0 ist der Startpunkt des Programms.']], warum: 'Kann man M nicht direkt anfahren, fährt man den genau bekannten Referenzpunkt R an. Danach kennt die Steuerung die Lage aller Achsen.' },
      { t: 'Welcher Punkt liegt mitten an der Anschlagfläche der Werkzeugaufnahme (Fräsen: Stirnfläche der Spindel)?', ok: 'Werkzeugträger-Bezugspunkt T', falsch: [['Werkzeug-Schneidenpunkt P', 'P liegt an der Schneide des Werkzeugs.'], ['Referenzpunkt R', 'R ist ein fester Punkt im Arbeitsraum.'], ['Maschinennullpunkt M', 'M ist der Ursprung der Maschinenkoordinaten.']], warum: 'Ohne Werkzeugkorrektur (T0) fährt T auf die programmierten Koordinaten. Mit Korrektur fährt die Steuerung den Schneidenpunkt P dorthin.' },
    ];
    const F = fragen(L);
    return task({
      id: 'cn12', karte: 'nullpunkte', stufe: 1, familie: 'begruenden', src: `${TB('357')}, ${FK('280')}`,
      title: 'Wer legt welchen Punkt fest?',
      gen: F.gen,
      draw: () => B.nullpunkteDrehen(),
      text: (p) => L[p.q].t,
      asks: (p) => [wahl('Punkt', p.o, L[p.q].ok, L[p.q].falsch)],
      tipps: () => ['M = Maschine (Hersteller), W = Werkstück (Programmierer).', 'R = Referenz für die Wegmessung, T = Werkzeugträger.'],
      loesung: (p) => [`Richtig: ${r(L[p.q].ok)}.`, L[p.q].warum],
    });
  })(),

  task({
    id: 'cn13', karte: 'nullpunkte', stufe: 2, familie: 'rechnen', src: FK('283 Nr. 7'),
    title: 'Nullpunktverschiebung Z_MW',
    gen: erst({ a: 30, lr: 80, pz: 2 }, () => ({ a: rng(20, 60, 2), lr: rng(40, 160, 5), pz: pick([1, 1.5, 2, 3]) })),
    draw: (p) => B.nullpunkteDrehen({ masse: { a: fmt(p.a), l: fmt(p.lr), zmw: 'Z_MW = ?', plan: fmt(p.pz) } }),
    text: (p) => `Das Rohteil liegt an den Futterbacken an. Von M bis zum Anschlag sind es ${l(`${fmt(p.a)} mm`)}. Die Rohlänge ist ${l(`${fmt(p.lr)} mm`)}. Beim Plandrehen nimmst du ${l(`${fmt(p.pz)} mm`)} ab. W liegt auf der fertigen rechten Stirnfläche. Wie gross ist die Nullpunktverschiebung Z_MW?`,
    asks: (p) => [num('Z_MW', 'mm', zmw(p.a, p.lr, p.pz), 2, { exakt: true })],
    fehler: (p) => [
      { ask: 0, v: p.a + p.lr, msg: 'Die Planzugabe fehlt. W liegt auf der fertigen Fläche, also minus Planzugabe.' },
      { ask: 0, v: p.lr - p.pz, msg: 'Der Abstand von M bis zum Anschlag fehlt. Z_MW misst von M aus.' },
      { ask: 0, v: p.a + p.lr + p.pz, msg: 'Die Planzugabe wird abgezogen, nicht addiert.' },
    ],
    tipps: () => ['Z_MW ist der Abstand von M bis W in Z-Richtung.', 'Von M zum Anschlag, dann die Rohlänge, dann die Planzugabe zurück.'],
    loesung: (p) => [eq(`Z_MW = ${fmt(p.a)} mm + ${fmt(p.lr)} mm − ${fmt(p.pz)} mm = ${r(`${fmt(zmw(p.a, p.lr, p.pz))} mm`)}`), 'Diesen Wert speichert man als Nullpunktverschiebung. Danach beziehen sich alle Programmmasse auf W.'],
  }),

  task({
    id: 'cn14', karte: 'nullpunkte', stufe: 2, familie: 'rechnen', src: FK('280, 283 Nr. 5'),
    title: 'Was zeigt der Bildschirm am Referenzpunkt?',
    gen: () => ({ zr: rng(300, 600, 10), xr: rng(80, 200, 5) }),
    draw: (p) => B.nullpunkteDrehen({ ref: { z: fmt(p.zr), x: fmt(p.xr) } }),
    text: (p) => `Der Referenzpunkt R liegt ${l(`${fmt(p.zr)} mm`)} in Z und ${l(`${fmt(p.xr)} mm`)} über der Drehachse, gemessen von M. Du fährst ihn ohne Werkzeugkorrektur an. Welche Werte zeigt der Bildschirm? Die X-Koordinate erscheint als Durchmesser.`,
    asks: (p) => [num('X', 'mm', 2 * p.xr, 0, { exakt: true }), num('Z', 'mm', p.zr, 0, { exakt: true })],
    fehler: (p) => [{ ask: 0, v: p.xr, msg: 'Das ist der Radius. Die Drehmaschine zeigt X als Durchmesser.' }],
    tipps: () => ['Ohne Korrektur liegt der Werkzeugträger-Bezugspunkt T auf R.', 'Die Anzeige ist der Abstand von M bis R. X als Durchmesser: Abstand mal 2.'],
    loesung: (p) => [eq(`X = 2 · ${fmt(p.xr)} mm = ${r(`${fmt(2 * p.xr)} mm`)}`), eq(`Z = ${r(`${fmt(p.zr)} mm`)}`), 'Bei angefahrenem R deckt sich T mit R. Die Anzeige ist der Abstand M → R.'],
  }),

  task({
    id: 'cn15', karte: 'nullpunkte', stufe: 2, familie: 'umgekehrt', src: FK('280'),
    title: 'Maschinenkoordinate und Werkstückkoordinate',
    gen: () => ({ xmw: rng(120, 380, 5), ymw: rng(40, 160, 5), xw: rng(10, 150, 5), yw: rng(10, 90, 5), um: pick([false, true]) }),
    draw: (p) => B.nullpunkteFraesen({ xmw: fmt(p.xmw), ymw: fmt(p.ymw) }),
    text: (p) => p.um
      ? `Die Nullpunktverschiebung ist X_MW = ${l(fmt(p.xmw))} mm, Y_MW = ${l(fmt(p.ymw))} mm. Die Maschine zeigt in Maschinenkoordinaten X${fmt(p.xmw + p.xw)} Y${fmt(p.ymw + p.yw)}. Wo steht das Werkzeug im Werkstück-Koordinatensystem?`
      : `Die Nullpunktverschiebung ist X_MW = ${l(fmt(p.xmw))} mm, Y_MW = ${l(fmt(p.ymw))} mm. Im Programm steht ${v(`X${fmt(p.xw)} Y${fmt(p.yw)}`)}. Welche Maschinenkoordinaten (ab M) fährt der Schlitten an?`,
    asks: (p) => p.um ? [num('X (ab W)', 'mm', p.xw, 0, { exakt: true }), num('Y (ab W)', 'mm', p.yw, 0, { exakt: true })] : [num('X (ab M)', 'mm', p.xmw + p.xw, 0, { exakt: true }), num('Y (ab M)', 'mm', p.ymw + p.yw, 0, { exakt: true })],
    tipps: () => ['Maschinenkoordinate = Nullpunktverschiebung + Werkstückkoordinate.', 'Umgekehrt: Werkstückkoordinate = Maschinenkoordinate − Nullpunktverschiebung.'],
    loesung: (p) => p.um
      ? [eq(`X = ${fmt(p.xmw + p.xw)} − ${fmt(p.xmw)} = ${r(`${fmt(p.xw)} mm`)}`), eq(`Y = ${fmt(p.ymw + p.yw)} − ${fmt(p.ymw)} = ${r(`${fmt(p.yw)} mm`)}`)]
      : [eq(`X = ${fmt(p.xmw)} + ${fmt(p.xw)} = ${r(`${fmt(p.xmw + p.xw)} mm`)}`), eq(`Y = ${fmt(p.ymw)} + ${fmt(p.yw)} = ${r(`${fmt(p.ymw + p.yw)} mm`)}`), 'Die Steuerung rechnet das selbst. Du programmierst nur ab W.'],
  }),

  (() => {
    const L: Frage[] = [
      { t: 'Wo legst du den Werkstücknullpunkt W bei einem Drehteil meistens hin?', ok: 'In die Drehachse auf die rechte Stirnfläche', falsch: [['In die Drehachse an die Anschlagfläche des Futters', 'Dort liegt meist der Maschinennullpunkt M.'], ['Auf die Spitze des Drehmeissels', 'Das ist der Schneidenpunkt P des Werkzeugs.'], ['Auf den Aussendurchmesser am Futter', 'X wird ab der Drehachse gemessen (Durchmesser). W gehört in die Achse.']], warum: 'In der Drehachse gibt X direkt den Durchmesser aus der Zeichnung. Auf der Stirnfläche lässt sich W leicht antasten.' },
      { t: 'Eine Platte ist vom Punkt links unten aus bemasst. Wo legst du W beim Fräsen hin?', ok: 'In die Ecke links unten', falsch: [['In die Mitte der Platte', 'Die Masse beginnen in der Ecke. In der Mitte müsstest du alles umrechnen.'], ['Auf den Maschinennullpunkt M', 'M ist fest. Dann müsstest du jedes Mass um die Lage im Arbeitsraum verschieben.'], ['Auf den Referenzpunkt R', 'R dient der Wegmessung, nicht dem Programmieren.']], warum: 'W so wählen, dass möglichst viele Koordinaten direkt aus der Zeichnung kommen. Bei Bezugsbemassung liegt W im Bemassungsursprung.' },
    ];
    const F = fragen(L);
    return task({
      id: 'cn16', karte: 'nullpunkte', stufe: 1, familie: 'begruenden', src: FK('280'),
      title: 'Werkstücknullpunkt günstig wählen',
      gen: F.gen,
      draw: (p) => (p.q === 0 ? B.kontur([{ p: [0, 40], name: 'P1' }, { p: [-30, 40], name: 'P2' }, { p: [-30, 60], name: 'P3' }, { p: [-55, 60], name: 'P4' }], { drehen: true, masse: true }) : B.kontur([{ p: [0, 0] }, { p: [90, 0] }, { p: [90, 40] }, { p: [50, 60] }, { p: [0, 60] }], { masse: true })),
      text: (p) => L[p.q].t,
      asks: (p) => [wahl('Lage von W', p.o, L[p.q].ok, L[p.q].falsch)],
      tipps: () => ['Ziel: Masse aus der Zeichnung ohne Umrechnen übernehmen.', 'W muss sich in der Maschine auch leicht finden (antasten) lassen.'],
      loesung: (p) => [`Richtig: ${r(L[p.q].ok)}.`, L[p.q].warum],
    });
  })(),

  // ================= Karte koordinaten =================
  ];
}

// ---------------------------------------------------------------- Koordinaten
type Platte = { a: number; b: number; c: number; d: number; e: number; f: number };
/** Passplatte wie RB S. 234: P1 (0|0), P2 (a|0), P3 (b|c), P4 (b|d), P5 (f|e), P6 (0|e). */
const platte = (q: Platte): Pt[] => [[0, 0], [q.a, 0], [q.b, q.c], [q.b, q.d], [q.f, q.e], [0, q.e]];
const PLATTE_RB: Platte = { a: 35, b: 90, c: 15, d: 35, e: 50, f: 35 };
function neuePlatte(): Platte {
  for (;;) {
    const a = rng(20, 50, 5), b = rng(a + 30, 120, 5), c = rng(10, 25, 5), d = rng(c + 10, 50, 5), e = rng(d + 10, 70, 5), f = rng(15, b - 15, 5);
    if (f !== b && e !== d && c !== 0) return { a, b, c, d, e, f };
  }
}
const elemente = (pts: Pt[]): Elem[] => pts.map((p, i) => ({ p, name: `P${i + 1}` }));

function koordinatenAufgaben(): Task[] {
  return [
    task({
      id: 'cn17', karte: 'koordinaten', stufe: 1, familie: 'bild', src: FK('285'),
      title: 'Absolutkoordinaten ablesen',
      gen: erst({ q: PLATTE_RB, i: 4 }, () => ({ q: neuePlatte(), i: pick([2, 3, 4]) })),
      draw: (p) => B.kontur(elemente(platte(p.q)), { masse: true, frage: p.i }),
      text: (p) => `Die Platte ist ab W bemasst (Bild). Welche Absolutkoordinaten (G90) hat der Punkt ${r(`P${p.i + 1}`)}?`,
      asks: (p) => { const q = platte(p.q)[p.i]; return [ko('X', q[0], true), ko('Y', q[1], true)]; },
      tipps: () => ['Absolutmass: immer ab dem Werkstücknullpunkt W messen.', 'X oben ablesen (senkrechte Zahlen), Y links ablesen.'],
      loesung: (p) => [`${r(`P${p.i + 1}`)}: ${eq(pt(platte(p.q)[p.i]))}`, 'Bei G90 beziehen sich alle Masse auf W. Eine spätere Änderung eines Punkts verändert die anderen nicht.'],
    }),

    task({
      id: 'cn18', karte: 'koordinaten', stufe: 2, familie: 'rechnen', src: RB('234 Beispiel 1'),
      title: 'Absolutmass in Kettenmass umrechnen',
      gen: erst({ q: PLATTE_RB, i: 4 }, () => ({ q: neuePlatte(), i: pick([2, 4]) })),
      draw: (p) => B.kontur(elemente(platte(p.q)), { masse: true, frage: p.i }),
      text: (p) => `Das Werkzeug fährt der Reihe nach von P1 bis P6. Welche Kettenmasse (G91) programmierst du für die Bewegung von P${p.i} nach ${r(`P${p.i + 1}`)}?`,
      asks: (p) => { const k = ketten(platte(p.q))[p.i]; return [ko('X', k[0], true), ko('Y', k[1], true)]; },
      fehler: (p) => { const a = platte(p.q)[p.i]; const k = ketten(platte(p.q))[p.i]; return [{ ask: 0, v: a[0], msg: 'Das ist das Absolutmass. Kettenmass = Ziel minus Start.' }, { ask: 1, v: a[1], msg: 'Das ist das Absolutmass. Kettenmass = Ziel minus Start.' }].filter((f) => f.v !== k[f.ask] && f.v !== 0); },
      tipps: () => ['Kettenmass = Zuwachs vom vorherigen Punkt aus, mit Vorzeichen.', 'X_Kette = X_Ziel − X_Start, Y_Kette = Y_Ziel − Y_Start.', 'Nach links oder unten: negatives Vorzeichen.'],
      loesung: (p) => {
        const a = platte(p.q), s = a[p.i - 1], e2 = a[p.i], k = ketten(a)[p.i];
        return [
          `Start P${p.i}: ${pt(s)}, Ziel P${p.i + 1}: ${pt(e2)}`,
          eq(`X = ${z(e2[0])} − ${z(s[0])} = ${r(z(k[0]))}`), eq(`Y = ${z(e2[1])} − ${z(s[1])} = ${r(z(k[1]))}`),
          `Alle Kettenmasse P1 … P6: ${ketten(a).map((x, i) => `P${i + 1} (${pt(x)})`).join(', ')}.`,
        ];
      },
    }),

    task({
      id: 'cn19', karte: 'koordinaten', stufe: 2, familie: 'umgekehrt', src: `${RB('234')}, ${FK('285')}`,
      title: 'Kettenmass in Absolutmass umrechnen',
      gen: () => ({ q: neuePlatte(), i: pick([3, 4]) }),
      draw: (p) => B.kontur(elemente(platte(p.q)), { frage: p.i }),
      text: (p) => {
        const k = ketten(platte(p.q));
        return `Ein Programm fährt ab P1 = W mit Kettenmassen (G91): ${k.slice(1).map((x, i) => `P${i + 2}: ${pt(x)}`).join('; ')}. Welche Absolutkoordinaten hat ${r(`P${p.i + 1}`)}?`;
      },
      asks: (p) => { const a = absolut(ketten(platte(p.q)))[p.i]; return [ko('X', a[0], true), ko('Y', a[1], true)]; },
      tipps: () => ['Absolutmass = Summe aller Kettenmasse bis zu diesem Punkt.', 'Vorzeichen beachten: Minus heisst nach links oder unten.'],
      loesung: (p) => {
        const k = ketten(platte(p.q)), a = absolut(k)[p.i];
        const sx = k.slice(1, p.i + 1).map((x) => z(x[0])).join(' + '), sy = k.slice(1, p.i + 1).map((x) => z(x[1])).join(' + ');
        return [eq(`X = ${sx} = ${r(z(a[0]))}`), eq(`Y = ${sy} = ${r(z(a[1]))}`)].map((x) => x.replace(/\+ -/g, '− '));
      },
    }),

    task({
      id: 'cn20', karte: 'koordinaten', stufe: 2, familie: 'rechnen', src: `${FK('286')}, ${RB('233')}`,
      title: 'Polarkoordinaten in X und Y umrechnen',
      gen: erst({ R: 50, phi: 130 }, () => ({ R: rng(30, 90, 5), phi: pick([20, 35, 40, 50, 65, 110, 130, 145, 160, 200, 230, 250, -30, -50, -70]) })),
      draw: (p) => B.polar({ R: p.R, phi: p.phi, kreis: true, xy: true }),
      text: (p) => `Eine Bohrung auf dem Lochkreis hat die Polarkoordinaten ${l(`R = ${fmt(p.R)} mm`)} und φ = ${fmt(p.phi)}° (Pol = W, Winkel ab +X, Gegenuhrzeigersinn positiv). Wie lauten die rechtwinkligen Koordinaten X und Y?`,
      asks: (p) => { const q = polarZuXY(p.R, p.phi); return [ko('X', q[0]), ko('Y', q[1])]; },
      fehler: (p) => { const q = polarZuXY(p.R, p.phi); return [{ ask: 0, v: rund(p.R * Math.sin((p.phi * Math.PI) / 180)), msg: 'Sinus und Kosinus vertauscht. X = R · cos φ.' }, { ask: 1, v: rund(p.R * Math.cos((p.phi * Math.PI) / 180)), msg: 'Sinus und Kosinus vertauscht. Y = R · sin φ.' }].filter((f) => Math.abs(f.v - q[f.ask]) > 0.5 && f.v !== 0); },
      tipps: () => ['X = R · cos φ, Y = R · sin φ.', 'Der Taschenrechner muss auf Grad (DEG) stehen. Das Vorzeichen ergibt sich von selbst.'],
      loesung: (p) => { const q = polarZuXY(p.R, p.phi); return [eq(`X = ${fmt(p.R)} · cos ${fmt(p.phi)}° = ${r(z(q[0]))}`), eq(`Y = ${fmt(p.R)} · sin ${fmt(p.phi)}° = ${r(z(q[1]))}`), 'Rechenbuch: Winkel als C (um die Z-Achse), z. B. R50 C130. Fachkunde: Winkel φ.']; },
    }),

    task({
      id: 'cn21', karte: 'koordinaten', stufe: 3, familie: 'umgekehrt', src: `${FK('286, 288 Nr. 5')}, ${RB('233')}`,
      title: 'Aus X und Y die Polarkoordinaten',
      gen: () => {
        for (;;) {
          const x = rng(-80, 80, 5), y = rng(-60, 60, 5);
          if (x !== 0 && y !== 0 && Math.hypot(x, y) > 20) return { x, y };
        }
      },
      draw: (p) => { const q = xyZuPolar([p.x, p.y]); return B.polar({ R: q.R, phi: q.phi, Rt: 'R = ?', phit: 'φ = ?', xy: true }); },
      text: (p) => `Ein Punkt hat die Koordinaten ${v(`X${p.x} Y${p.y}`)} (ab W). Gib ihn in Polarkoordinaten an: Radius R und Winkel φ ab +X (Gegenuhrzeigersinn positiv, Bereich −180° … +180°).`,
      asks: (p) => { const q = xyZuPolar([p.x, p.y]); return [num('R', 'mm', q.R, 3), num('φ', '°', q.phi, 2, { neg: true, tol: 0.004 })]; },
      fehler: (p) => { const q = xyZuPolar([p.x, p.y]); const roh = (Math.atan(p.y / p.x) * 180) / Math.PI; return Math.abs(roh - q.phi) > 1 ? [{ ask: 1, v: roh, msg: 'tan⁻¹(Y : X) gibt nur den Winkel im 1. oder 4. Quadranten. Prüfe, in welchem Quadranten der Punkt liegt (X negativ: ±180°).' }] : []; },
      tipps: () => ['R = √(X² + Y²).', 'φ: Zuerst den Hilfswinkel tan⁻¹(|Y| : |X|). Dann je nach Quadrant anpassen.', 'Links von W (X negativ): φ = 180° − Hilfswinkel (oben) bzw. −(180° − Hilfswinkel) (unten).'],
      loesung: (p) => {
        const q = xyZuPolar([p.x, p.y]), h = (Math.atan(Math.abs(p.y / p.x)) * 180) / Math.PI;
        return [eq(`R = √(${p.x}² + ${p.y}²) = ${r(`${fmt(q.R, 3)} mm`)}`), eq(`Hilfswinkel = tan⁻¹(${Math.abs(p.y)} : ${Math.abs(p.x)}) = ${fmt(h, 2)}°`), `Der Punkt liegt ${p.x > 0 ? 'rechts' : 'links'} ${p.y > 0 ? 'oben' : 'unten'}: ${eq(`φ = ${r(`${fmt(q.phi, 2)}°`)}`)}`];
      },
    }),

    task({
      id: 'cn22', karte: 'koordinaten', stufe: 1, familie: 'fehler', src: `${FK('279, 287')}, ${TB('360')}`,
      title: 'Fehler finden: X beim Drehen',
      gen: () => { const d = rng(16, 80, 2); return { d, z1: -rng(10, 40, 5) }; },
      draw: (p) => B.kontur([{ p: [0, p.d - 4] }, { p: [-2, p.d] }, { p: [p.z1, p.d], name: 'P3' }], { drehen: true, masse: true, frage: 2, ohneX: [-2], ohneY: [p.d - 4] }),
      text: (p) => `Lea programmiert das Längsdrehen auf ⌀${p.d} bis P3 so: ${v(`N40 G01 X${fmt(p.d / 2)} Z${p.z1}`)}. Welcher X-Wert ist richtig?`,
      asks: (p) => [num('X', 'mm', p.d, 0, { exakt: true })],
      fehler: (p) => [{ ask: 0, v: p.d / 2, msg: 'Genau das ist Leas Fehler: Beim Drehen ist X der Durchmesser, nicht der Radius.' }],
      tipps: () => ['Bei Drehteilen gibt man X im Absolutmass als Durchmesser an.', 'So kann man die Masse direkt aus der Zeichnung übernehmen. Die Steuerung rechnet selbst in Radien um.'],
      loesung: (p) => [`Richtig: ${eq(`N40 G01 X${p.d} Z${p.z1}`)} → ${r(`X = ${p.d} mm`)}.`, `Mit X${fmt(p.d / 2)} würde ein Durchmesser von nur ${fmt(p.d / 2)} mm entstehen. Das Teil wäre Ausschuss.`],
    }),

    task({
      id: 'cn23', karte: 'koordinaten', stufe: 2, familie: 'rechnen', src: FK('287 Tabelle 2'),
      title: 'Konturpunkt am Kegel',
      gen: erst({ d1: 25, d2: 20, z1: -15, al: 30 }, () => { const d1 = rng(20, 60, 2); return { d1, d2: d1 - rng(2, 10, 1), z1: -rng(5, 30, 1), al: pick([15, 20, 30, 45, 60]) }; }),
      draw: (p) => {
        const z2 = p.z1 - kegelLaenge(p.d1, p.d2, p.al);
        return B.kontur([{ p: [0, p.d1 - 2] }, { p: [-1, p.d1] }, { p: [p.z1, p.d1], name: 'P2' }, { p: [rund(z2), p.d2], name: 'P3' }, { p: [rund(z2) - 10, p.d2], name: 'P4' }], { drehen: true, frage: 3, notiz: `Winkel zur Drehachse ${p.al}°` });
      },
      text: (p) => `Ab P2 (X${p.d1} Z${p.z1}) fällt die Kontur unter ${p.al}° zur Drehachse auf ⌀${p.d2} (P3). Welche Z-Koordinate hat P3?`,
      asks: (p) => [ko('Z von P3', p.z1 - kegelLaenge(p.d1, p.d2, p.al))],
      fehler: (p) => [
        { ask: 0, v: rund(p.z1 - (p.d1 - p.d2) / Math.tan((p.al * Math.PI) / 180)), msg: 'Mit dem Durchmesserunterschied gerechnet. Für das Dreieck brauchst du den Radiusunterschied (d1 − d2) : 2.' },
        { ask: 0, v: rund(-kegelLaenge(p.d1, p.d2, p.al)), msg: 'Das ist nur die Länge des Kegels. Z von P3 = Z von P2 − Kegellänge.' },
      ].filter((f) => Math.abs(f.v - (p.z1 - kegelLaenge(p.d1, p.d2, p.al))) > 0.05),
      tipps: () => ['Hilfsdreieck: Gegenkathete = Radiusunterschied, Ankathete = Länge in Z.', 'Δz = (d1 − d2) : 2 : tan α.', 'Z von P3 = Z von P2 − Δz (nach links wird Z negativer).'],
      loesung: (p) => {
        const dz = kegelLaenge(p.d1, p.d2, p.al);
        return [eq(`Δr = (${p.d1} − ${p.d2}) : 2 = ${fmt((p.d1 - p.d2) / 2, 3)} mm`), eq(`Δz = Δr : tan ${p.al}° = ${fmt(dz, 3)} mm`), eq(`Z = ${p.z1} − ${fmt(dz, 3)} = ${r(z(p.z1 - dz))}`), `Satz: ${eq(`G01 X${p.d2} Z${z(p.z1 - dz)}`)}`];
      },
    }),

    task({
      id: 'cn24', karte: 'koordinaten', stufe: 3, familie: 'kette', knobel: true, src: RB('232 Nr. 3'),
      title: 'Über die Kante hinausfahren',
      gen: () => { const d2 = rng(20, 60, 2), fase = pick([1, 1.5, 2, 2.5]), ueber = pick([0.5, 1, 1.5, 2]); return { d2, fase, ueber, al: pick([30, 45]) }; },
      draw: (p) => B.fase({ al: p.al, frage: true }),
      text: (p) => `An einem Bolzen ⌀${p.d2} dreht der Meissel eine Fase von P1 nach P2. Die Fase ist in Z ${l(`${fmt(p.fase)} mm`)} lang und liegt unter ${p.al}° zur Drehachse. Damit kein Grat entsteht, fährt der Meissel in der Verlängerung der Fase ${l(`${fmt(p.ueber)} mm`)} weiter in −Z bis P3. Welchen Durchmesser d3 hat P3?`,
      asks: (p) => {
        const d1 = p.d2 - 2 * p.fase * Math.tan((p.al * Math.PI) / 180);
        return [num('d3', 'mm', verlaengert(d1, 0, p.d2, -p.fase, -p.ueber), 3, { tol: 0.002 })];
      },
      fehler: (p) => [{ ask: 0, v: p.d2 + p.ueber * Math.tan((p.al * Math.PI) / 180), msg: 'Nur der Radius ist gewachsen. Als X-Koordinate brauchst du den Durchmesser (× 2).' }],
      tipps: () => ['Auf der Fase wächst der Radius je mm in Z um tan α.', 'Der Durchmesser wächst doppelt so stark: Δd = 2 · Δz · tan α.', 'd3 = d2 + 2 · (Überlauf) · tan α.'],
      loesung: (p) => {
        const t = Math.tan((p.al * Math.PI) / 180), d1 = p.d2 - 2 * p.fase * t, d3 = verlaengert(d1, 0, p.d2, -p.fase, -p.ueber);
        return [eq(`d1 = ${p.d2} − 2 · ${fmt(p.fase)} · tan ${p.al}° = ${fmt(d1, 3)} mm`), eq(`d3 = ${p.d2} + 2 · ${fmt(p.ueber)} · tan ${p.al}° = ${r(`${fmt(d3, 3)} mm`)}`), `P3: ${eq(`X${z(d3)} Z${z(-p.fase - p.ueber)}`)}. Das ist der Strahlensatz: Die Durchmesser wachsen im gleichen Verhältnis wie die Längen.`];
      },
    }),

    task({
      id: 'cn25', karte: 'koordinaten', stufe: 3, familie: 'rechnen', src: TB('361'),
      title: 'Konturpunkt am Kreisbogen (Pythagoras)',
      gen: erst({ x0: 6, xm: 32, ym: 10, R: 28 }, () => { const R = rng(15, 40, 1); const xm = rng(R + 2, R + 20, 1); return { x0: xm - rng(Math.ceil(R * 0.4), R - 2, 1), xm, ym: rng(5, 20, 1), R }; }),
      draw: (p) => {
        const y2 = kreisPunkt([p.xm, p.ym], p.R, p.x0, true);
        return B.kontur([{ p: [p.x0, 4] }, { p: [p.x0, rund(y2)], name: 'P2' }, { p: [p.xm, p.ym + p.R], name: 'P3', M: [p.xm, p.ym], cw: true }, { p: [p.xm + 8, p.ym + p.R] }], { offen: true, mitte: true, radien: true, frage: 1, masse: true, ohneY: [rund(y2)] });
      },
      text: (p) => `Eine Tasche wird an der Wand X${p.x0} hochgefräst (P1 → P2). Dann folgt ein Kreisbogen R${p.R} um M (X${p.xm} Y${p.ym}) bis P3. P2 liegt auf dem Kreis. Berechne Y von P2 und den Mittelpunktsparameter J.`,
      asks: (p) => { const y2 = kreisPunkt([p.xm, p.ym], p.R, p.x0, true); return [ko('Y von P2', y2), ko('J', p.ym - y2)]; },
      fehler: (p) => { const y2 = kreisPunkt([p.xm, p.ym], p.R, p.x0, true); return [{ ask: 1, v: rund(y2 - p.ym), msg: 'Vorzeichen: J zählt vom Kreisanfang P2 zum Mittelpunkt M. M liegt tiefer, also J negativ.' }, { ask: 0, v: rund(y2 - p.ym), msg: 'Das ist nur die Höhe über M. Y von P2 = Y_M + diese Höhe.' }]; },
      tipps: () => ['Hilfsdreieck M – P2: waagrecht X_M − X_P2, schräg R.', 'Höhe = √(R² − (X_M − X_P2)²).', 'Y_P2 = Y_M + Höhe. J = Y_M − Y_P2.'],
      loesung: (p) => {
        const dx = p.xm - p.x0, hgt = Math.sqrt(p.R * p.R - dx * dx), y2 = p.ym + hgt;
        return [eq(`a = ${p.xm} − ${p.x0} = ${dx} mm`), eq(`Höhe = √(${p.R}² − ${dx}²) = ${fmt(hgt, 3)} mm`), eq(`Y_P2 = ${p.ym} + ${fmt(hgt, 3)} = ${r(z(y2))}`), eq(`I = ${p.xm} − ${p.x0} = ${dx}; J = ${p.ym} − ${z(y2)} = ${r(z(p.ym - y2))}`), `Satz: ${eq(`G02 X${p.xm} Y${p.ym + p.R} I${dx} J${z(p.ym - y2)}`)}`];
      },
    }),
  ];
}

// ---------------------------------------------------------------- Kreisbögen
/** Viertelbogen aus einem Tripel: Start = M − (I, J), Ende = um 90° gedreht. */
function bogen() {
  const [a, b, c] = pick(TRIPEL);
  const sx = pick([1, -1]), sy = pick([1, -1]), tausch = pick([false, true]);
  const I = (tausch ? b : a) * sx, J = (tausch ? a : b) * sy;
  const M: Pt = [rng(40, 80, 5), rng(30, 60, 5)];
  const S: Pt = [M[0] - I, M[1] - J];
  const cw = pick([true, false]);
  // Vektor M→S = (−I, −J). Im Uhrzeigersinn um 90° drehen: (x, y) → (y, −x); Gegenuhrzeigersinn: (−y, x)
  const E: Pt = cw ? [M[0] - J, M[1] + I] : [M[0] + J, M[1] - I];
  return { I, J, R: c, M, S, E, cw };
}
const verschoben = (b: ReturnType<typeof bogen>) => {
  // ganze Figur so verschieben, dass alle Koordinaten positiv sind
  const minx = Math.min(b.S[0], b.E[0], b.M[0] - b.R), miny = Math.min(b.S[1], b.E[1], b.M[1] - b.R);
  const dx = minx < 5 ? 5 - minx : 0, dy = miny < 5 ? 5 - miny : 0;
  const m = (p: Pt): Pt => [p[0] + dx, p[1] + dy];
  return { ...b, M: m(b.M), S: m(b.S), E: m(b.E) };
};
const bogenBild = (b: ReturnType<typeof bogen>, o: { mitte?: boolean } = {}) =>
  B.kontur([{ p: b.S, name: 'Start' }, { p: b.E, name: 'Ziel', M: b.M, cw: b.cw }], { offen: true, mitte: o.mitte ?? true, radien: true, ausschnitt: true });

function kreisAufgaben(): Task[] {
  return [
    task({
      id: 'cn26', karte: 'kreis', stufe: 1, familie: 'bild', src: `${TB('359, 361')}, ${FK('286')}`,
      title: 'G02 oder G03?',
      gen: () => ({ b: verschoben(bogen()), o: mische(4) }),
      draw: (p) => bogenBild(p.b),
      text: () => 'Das Werkzeug fährt den Kreisbogen vom Start zum Ziel (Pfeil, Ansicht von oben auf die XY-Ebene). Welche Wegbedingung programmierst du?',
      asks: (p) => {
        const ok = p.b.cw ? 'G02' : 'G03';
        const W: Record<string, string> = { G02: 'G02 fährt im Uhrzeigersinn. Schau, wie der Pfeil um M dreht.', G03: 'G03 fährt gegen den Uhrzeigersinn. Schau, wie der Pfeil um M dreht.', G01: 'G01 fährt eine Gerade, keinen Bogen.', G00: 'G00 positioniert im Eilgang ohne Bearbeitung.' };
        return [wahl('Wegbedingung', p.o, ok, ['G02', 'G03', 'G01', 'G00'].filter((g) => g !== ok).map((g) => [g, W[g]] as [string, string]))];
      },
      tipps: () => ['G02 = im Uhrzeigersinn (rechtsdrehend), G03 = gegen den Uhrzeigersinn.', 'Blick von oben (von +Z) auf die XY-Ebene. Stell dir einen Uhrzeiger in M vor.'],
      loesung: (p) => [`Richtig: ${r(p.b.cw ? 'G02' : 'G03')}.`, `Der Bogen dreht ${p.b.cw ? 'im Uhrzeigersinn' : 'gegen den Uhrzeigersinn'} um M. Satz: ${eq(`${p.b.cw ? 'G02' : 'G03'} ${pt(p.b.E)} I${z(p.b.I)} J${z(p.b.J)}`)}`],
    }),

    task({
      id: 'cn27', karte: 'kreis', stufe: 2, familie: 'rechnen', src: `${FK('286–287')}, ${TB('361')}`,
      title: 'Mittelpunktsparameter I und J',
      gen: () => ({ b: verschoben(bogen()), o: mische(3) }),
      draw: (p) => bogenBild(p.b),
      text: (p) => `Ein Kreisbogen beginnt in ${pt(p.b.S)} und endet in ${pt(p.b.E)}. Der Mittelpunkt M liegt bei ${pt(p.b.M)}. Bestimme die Mittelpunktsparameter I und J und die Wegbedingung.`,
      asks: (p) => {
        const ij = mittelpunktParameter(p.b.S, p.b.M), ok = drehsinnG(p.b.S, p.b.E, p.b.M);
        return [ko('I', ij[0], true), ko('J', ij[1], true), wahl('Wegbedingung', p.o, ok, [[ok === 'G02' ? 'G03' : 'G02', 'Prüfe den Drehsinn um M im Bild.'], ['G01', 'G01 ist eine Gerade.']])];
      },
      fehler: (p) => { const ij = mittelpunktParameter(p.b.S, p.b.M); return [{ ask: 0, v: p.b.M[0], msg: 'Das ist die absolute X-Koordinate von M. I zählt inkremental vom Kreisanfang aus.' }, { ask: 1, v: p.b.M[1], msg: 'Das ist die absolute Y-Koordinate von M. J zählt inkremental vom Kreisanfang aus.' }, { ask: 0, v: rund(p.b.M[0] - p.b.E[0]), msg: 'Vom Endpunkt gerechnet. I und J zählen vom Kreisanfang zum Mittelpunkt.' }, { ask: 1, v: rund(p.b.M[1] - p.b.E[1]), msg: 'Vom Endpunkt gerechnet. I und J zählen vom Kreisanfang zum Mittelpunkt.' }].filter((f) => f.v !== ij[f.ask] && f.v !== 0); },
      tipps: () => ['I und J geben den Weg vom Kreisanfang zum Mittelpunkt an, mit Vorzeichen.', 'I = X_M − X_Start, J = Y_M − Y_Start. Das gilt auch bei G90.'],
      loesung: (p) => { const ij = mittelpunktParameter(p.b.S, p.b.M); return [eq(`I = ${z(p.b.M[0])} − ${z(p.b.S[0])} = ${r(z(ij[0]))}`), eq(`J = ${z(p.b.M[1])} − ${z(p.b.S[1])} = ${r(z(ij[1]))}`), `Satz: ${eq(`${drehsinnG(p.b.S, p.b.E, p.b.M)} ${pt(p.b.E)} I${z(ij[0])} J${z(ij[1])}`)}. Kontrolle: R = √(I² + J²) = ${fmt(radius(p.b.S, p.b.M), 3)} mm.`]; },
    }),

    task({
      id: 'cn28', karte: 'kreis', stufe: 2, familie: 'rechnen', src: `${TB('360')}, ${FK('287')}`,
      title: 'Drehen: I und K vom Kreisanfang',
      gen: () => {
        for (;;) {
          const [a, b, c] = pick(TRIPEL);
          const tausch = pick([false, true]);
          const ki = tausch ? [a, b] : [b, a];
          const cw = pick([true, false]);
          const rM = rng(c + 4, c + 30, 1), zM = -rng(c + 5, c + 40, 1);
          // Start: Radius rM − I, Z zM − K. I > 0 (M weiter aussen), K Vorzeichen frei
          const I = ki[0], K = ki[1] * pick([1, -1]);
          const S: Pt = [zM - K, rM - I]; // (Z, r)
          const E: Pt = cw ? [zM - I, rM + K] : [zM + I, rM - K]; // Vektor M→S = (−K, −I); 90° drehen
          if (S[1] > 2 && E[1] > 2 && S[0] < -1 && E[0] < -1) return { I, K, R: c, M: [zM, rM] as Pt, S, E, cw };
        }
      },
      draw: (p) => B.kontur([{ p: [p.S[0], 2 * p.S[1]], name: 'Start' }, { p: [p.E[0], 2 * p.E[1]], name: 'Ziel', M: p.M, cw: p.cw }], { drehen: true, offen: true, mitte: true, radien: true, ausschnitt: true }),
      text: (p) => `Drehteil, Meissel hinter der Drehmitte. Ein Bogen beginnt bei ${v(`X${z(2 * p.S[1])} Z${z(p.S[0])}`)} und endet bei ${v(`X${z(2 * p.E[1])} Z${z(p.E[0])}`)}. Der Mittelpunkt liegt auf ⌀${z(2 * p.M[1])} bei Z${z(p.M[0])}. Bestimme I und K.`,
      asks: (p) => [ko('I', p.I, true), ko('K', p.K, true)],
      fehler: (p) => [{ ask: 0, v: 2 * p.I, msg: 'I zählt im Radius, nicht im Durchmesser. Halbiere den Durchmesserunterschied.' }, { ask: 1, v: -p.K, msg: 'Vorzeichen von K: vom Kreisanfang zum Mittelpunkt in Z.' }].filter((f) => f.v !== 0),
      tipps: () => ['I gehört zu X, K zu Z. Beide zählen vom Kreisanfang zum Mittelpunkt.', 'Achtung: X steht als Durchmesser im Programm, I aber im Radius.', 'I = (⌀_M − ⌀_Start) : 2, K = Z_M − Z_Start.'],
      loesung: (p) => [eq(`I = (${z(2 * p.M[1])} − ${z(2 * p.S[1])}) : 2 = ${r(z(p.I))}`), eq(`K = ${z(p.M[0])} − (${z(p.S[0])}) = ${r(z(p.K))}`), `Satz: ${eq(`${p.cw ? 'G02' : 'G03'} X${z(2 * p.E[1])} Z${z(p.E[0])} I${z(p.I)} K${z(p.K)}`)} (Tabellenbuch: I im Radius, z. B. I20 für ⌀60 → ⌀100).`],
    }),

    task({
      id: 'cn29', karte: 'kreis', stufe: 2, familie: 'umgekehrt', src: FK('287 Tabelle 1'),
      title: 'Mittelpunkt aus dem Satz bestimmen',
      gen: erst({ S: [50, 70] as Pt, I: 12, J: 0, cw: false }, () => { const b = verschoben(bogen()); return { S: b.S, I: b.I, J: b.J, cw: b.cw }; }),
      draw: (p) => B.programm([`N60 G01 X${z(p.S[0])} Y${z(p.S[1])}`, `N65 ${p.cw ? 'G02' : 'G03'} X… Y… I${z(p.I)} J${z(p.J)}`], { mark: [1] }),
      text: (p) => `Das Werkzeug steht nach Satz N60 bei ${pt(p.S)}. Satz N65 enthält I${z(p.I)} J${z(p.J)}. Wo liegt der Kreismittelpunkt M (absolut), und wie gross ist der Radius?`,
      asks: (p) => [ko('X_M', p.S[0] + p.I, true), ko('Y_M', p.S[1] + p.J, true), num('R', 'mm', Math.hypot(p.I, p.J), 3)],
      fehler: (p) => [{ ask: 0, v: p.I, msg: 'I ist nur der Abstand ab dem Kreisanfang. Absolut: X_Start + I.' }, { ask: 1, v: p.J, msg: 'J ist nur der Abstand ab dem Kreisanfang. Absolut: Y_Start + J.' }].filter((f) => f.v !== 0 && f.v !== (f.ask ? p.S[1] + p.J : p.S[0] + p.I)),
      tipps: () => ['I und J sind inkremental ab dem Kreisanfang.', 'X_M = X_Start + I, Y_M = Y_Start + J.', 'R = √(I² + J²).'],
      loesung: (p) => [eq(`X_M = ${z(p.S[0])} + ${z(p.I)} = ${r(z(p.S[0] + p.I))}`), eq(`Y_M = ${z(p.S[1])} + ${z(p.J)} = ${r(z(p.S[1] + p.J))}`), eq(`R = √(${z(p.I)}² + ${z(p.J)}²) = ${r(`${fmt(Math.hypot(p.I, p.J), 3)} mm`)}`)].map((x) => x.replace(/\+ -/g, '− ')),
    }),

    task({
      id: 'cn30', karte: 'kreis', stufe: 3, familie: 'fehler', src: `${FK('286')}, ${TB('361')}`,
      title: 'Fehler im Kreissatz finden',
      gen: () => {
        for (;;) {
          const b = verschoben(bogen());
          if (b.I !== 0 && b.J !== 0 && Math.abs(b.I) !== Math.abs(b.J)) return { b, art: rng(0, 3, 1), o: mische(4) };
        }
      },
      draw: (p) => bogenBild(p.b),
      text: (p) => {
        const g = p.b.cw ? 'G02' : 'G03', gf = p.b.cw ? 'G03' : 'G02';
        const s = [
          `${gf} ${pt(p.b.E)} I${z(p.b.I)} J${z(p.b.J)}`,
          `${g} ${pt(p.b.E)} I${z(p.b.J)} J${z(p.b.I)}`,
          `${g} ${pt(p.b.E)} I${z(p.b.I)} J${z(-p.b.J)}`,
          `${g} ${pt(p.b.E)} I${z(p.b.M[0])} J${z(p.b.M[1])}`,
        ][p.art];
        return `Der Bogen im Bild soll vom Start zum Ziel gefräst werden. Ein Lernender schreibt: ${v(s)}. Welcher Fehler steckt im Satz?`;
      },
      asks: (p) => {
        const A = ['Falscher Drehsinn (G02 und G03 vertauscht)', 'I und J sind miteinander vertauscht', 'J hat das falsche Vorzeichen', 'I und J sind absolut statt ab dem Start'];
        const W = ['Der Drehsinn passt hier zum Bild.', 'I gehört zu X, J zu Y. Hier stimmt die Zuordnung.', 'Das Vorzeichen von J stimmt hier.', 'I und J zählen hier richtig ab dem Kreisanfang.'];
        return [wahl('Fehler', p.o, A[p.art], A.map((a, i) => [a, W[i]] as [string, string]).filter((_, i) => i !== p.art))];
      },
      tipps: () => ['Prüfe der Reihe nach: Drehsinn, I zu X und J zu Y, Vorzeichen, Bezug auf den Kreisanfang.', 'I = X_M − X_Start, J = Y_M − Y_Start.'],
      loesung: (p) => [`Richtig: ${r(['falscher Drehsinn', 'I und J vertauscht', 'falsches Vorzeichen bei J', 'I und J absolut statt inkremental'][p.art])}.`, `Richtig wäre: ${eq(`${p.b.cw ? 'G02' : 'G03'} ${pt(p.b.E)} I${z(p.b.I)} J${z(p.b.J)}`)}`, 'Vorteil von I und J gegenüber dem Radius R: Die Steuerung erkennt einen falsch programmierten Zielpunkt.'],
    }),
  ];
}

// ---------------------------------------------------------------- Steuerungsarten und Ebenen
function steuerungAufgaben(): Task[] {
  const ARTEN = ['Punktsteuerung', 'Streckensteuerung', 'Bahnsteuerung'] as const;
  const ARTW = ['Punktsteuerung: Positionieren im Eilgang ohne Werkzeugeingriff, dann bearbeiten (Bohren, Stanzen).', 'Streckensteuerung: nur achsparallele Bewegungen im Vorschub.', 'Bahnsteuerung: mehrere Achsen gleichzeitig im Vorschub, auch schräg und im Kreis.'];
  const BEDARF: { t: string; ok: number }[] = [
    { t: 'Auf einer CNC-Bohrmaschine werden Bohrungen an verschiedenen Stellen gebohrt.', ok: 0 },
    { t: 'An einer Welle wird ein Kegel gedreht.', ok: 2 },
    { t: 'Eine einfache Maschine dreht nur zylindrische Absätze und Planflächen.', ok: 1 },
    { t: 'Eine Kontur mit Schrägen und Radien wird gefräst.', ok: 2 },
    { t: 'Eine Punktschweissmaschine setzt Schweisspunkte an festen Stellen.', ok: 0 },
    { t: 'Ein Handhabungsgerät legt Werkstücke ab: zuerst nur in X, dann nur in Y verfahren.', ok: 1 },
  ];
  const EBENEN: { t: string; ok: string }[] = [
    { t: 'Senkrecht-Fräsmaschine: Ein Kreisbogen liegt in der Ebene von X und Y (Draufsicht).', ok: 'G17' },
    { t: 'Ein Kreisbogen liegt in der Ebene von Z und X (Vorderansicht, Fräser senkrecht).', ok: 'G18' },
    { t: 'Ein Kreisbogen liegt in der Ebene von Y und Z (Seitenansicht).', ok: 'G19' },
  ];
  return [
    task({
      id: 'cn31', karte: 'steuerung', stufe: 1, familie: 'bild', src: FK('281'),
      title: 'Welche Steuerungsart?',
      gen: () => ({ i: rng(0, 2, 1), o: mische(3) }),
      draw: (p) => B.steuerung((['punkt', 'strecke', 'bahn'] as const)[p.i], { namen: false }),
      text: () => 'Das Bild zeigt den Weg des Werkzeugs (orange). Gestrichelt = Eilgang ohne Bearbeitung. Welche Steuerungsart braucht die Maschine mindestens?',
      asks: (p) => [wahl('Steuerung', p.o, ARTEN[p.i], ARTEN.map((a, i) => [a, ARTW[i]] as [string, string]).filter((_, i) => i !== p.i))],
      tipps: () => ['Punkt: anfahren, dann bearbeiten. Strecke: nur parallel zu den Achsen. Bahn: schräg und rund.', 'Bei der Bahnsteuerung berechnet der Interpolator die Zwischenpunkte.'],
      loesung: (p) => [`Richtig: ${r(ARTEN[p.i])}.`, ARTW[p.i]],
    }),

    task({
      id: 'cn32', karte: 'steuerung', stufe: 2, familie: 'begruenden', src: FK('281, 283 Nr. 8'),
      title: 'Welche Steuerung reicht mindestens?',
      gen: () => ({ i: rng(0, BEDARF.length - 1, 1), o: mische(3) }),
      draw: (p) => B.steuerung((['punkt', 'strecke', 'bahn'] as const)[BEDARF[p.i].ok]),
      text: (p) => `${BEDARF[p.i].t} Welche Steuerungsart ist mindestens nötig?`,
      asks: (p) => [wahl('Steuerung', p.o, ARTEN[BEDARF[p.i].ok], ARTEN.map((a, i) => [a, ARTW[i]] as [string, string]).filter((_, i) => i !== BEDARF[p.i].ok))],
      tipps: () => ['Schräge Linie oder Kreis → zwei Achsen gleichzeitig → Bahnsteuerung.', 'Nur Positionen anfahren → Punktsteuerung reicht.'],
      loesung: (p) => [`Richtig: ${r(ARTEN[BEDARF[p.i].ok])}.`, ARTW[BEDARF[p.i].ok], BEDARF[p.i].ok === 2 ? 'Für einen Kegel genügt eine 2-D-Bahnsteuerung (X und Z gleichzeitig).' : ''].filter(Boolean),
    }),

    task({
      id: 'cn33', karte: 'steuerung', stufe: 2, familie: 'bild', src: `${FK('281')}, ${TB('357, 359')}`,
      title: 'Ebenenauswahl G17, G18, G19',
      gen: () => ({ i: rng(0, 2, 1), o: mische(4) }),
      draw: () => B.kartesisch({ ebenen: true }),
      text: (p) => `${EBENEN[p.i].t} Welche Ebene wählst du für die Kreisinterpolation?`,
      asks: (p) => {
        const W: Record<string, string> = { G17: 'G17 = XY-Ebene.', G18: 'G18 = ZX-Ebene.', G19: 'G19 = YZ-Ebene.', G90: 'G90 ist das Absolutmass, keine Ebene.' };
        return [wahl('Ebene', p.o, EBENEN[p.i].ok, Object.keys(W).filter((g) => g !== EBENEN[p.i].ok).map((g) => [g, W[g]] as [string, string]))];
      },
      tipps: () => ['G17 XY, G18 ZX, G19 YZ.', 'Bei der 2½-D-Steuerung schaltet man mit G17 … G19 zwischen den Ebenen um. G17 ist oft beim Einschalten aktiv.'],
      loesung: (p) => [`Richtig: ${r(EBENEN[p.i].ok)}.`, '2½-D-Bahnsteuerung: Interpolation in je zwei Achsen, die Ebene ist umschaltbar. 3-D: alle drei Achsen gleichzeitig (z. B. Kugel, Freiform).'],
    }),
  ];
}

// ---------------------------------------------------------------- Werkzeug- und Bahnkorrektur
function korrekturAufgaben(): Task[] {
  return [
    task({
      id: 'cn34', karte: 'korrektur', stufe: 1, familie: 'bild', src: TB('358'),
      title: 'Korrekturspeicher ausfüllen',
      gen: erst({ dreh: true, Q: 72, L: 53, Z: 126, D: 20 }, () => ({ dreh: pick([true, false]), Q: rng(12, 90, 1), L: rng(30, 130, 1), Z: rng(80, 180, 1), D: pick([6, 8, 10, 12, 16, 20, 25, 32]) })),
      draw: (p) => (p.dreh ? B.korrekturDrehen({ Q: fmt(p.Q), L: fmt(p.L) }) : B.korrekturFraesen({ Z: fmt(p.Z), R: `⌀${p.D}` })),
      text: (p) => p.dreh ? 'Das Drehwerkzeug wurde im Voreinstellgerät vermessen (Bild). Welche Werte trägst du für die Querablage Q und die Längenkorrektur L ein?' : 'Der Schaftfräser wurde vermessen (Bild). Welche Werte trägst du für die Werkzeuglänge Z und den Werkzeugradius R ein?',
      asks: (p) => p.dreh ? [num('Q', 'mm', p.Q, 0, { exakt: true }), num('L', 'mm', p.L, 0, { exakt: true })] : [num('Z', 'mm', p.Z, 0, { exakt: true }), num('R', 'mm', p.D / 2, 1, { exakt: true })],
      fehler: (p) => p.dreh ? [{ ask: 0, v: p.L, msg: 'Q gehört zur X-Achse (quer), L zur Z-Achse (längs).' }, { ask: 1, v: p.Q, msg: 'L gehört zur Z-Achse (längs), Q zur X-Achse (quer).' }].filter((f) => f.v !== (f.ask ? p.L : p.Q)) : [{ ask: 1, v: p.D, msg: 'Das ist der Durchmesser. Im Speicher steht der Radius R = d : 2.' }],
      tipps: () => ['Gemessen wird vom Bezugspunkt T = E bis zum Schneidenpunkt P.', 'Drehen: Q quer (X-Achse), L längs (Z-Achse). Fräsen: Z = Länge, R = Radius.'],
      loesung: (p) => p.dreh ? [`${r(`Q = ${fmt(p.Q)} mm`)} (X-Achse), ${r(`L = ${fmt(p.L)} mm`)} (Z-Achse).`, 'Dazu kommen der Schneidenradius r_ε und die Lage-Kennziffer. Tabellenbuch: Q 72, L 53, r_ε 0,8, Lage 3.'] : [`${r(`Z = ${fmt(p.Z)} mm`)}, ${r(`R = ${fmt(p.D / 2)} mm`)} (Durchmesser ${p.D} mm : 2).`, 'Mit R berechnet die Steuerung bei G41/G42 die Mittelpunktsbahn.'],
    }),

    task({
      id: 'cn35', karte: 'korrektur', stufe: 2, familie: 'bild', src: `${TB('358')}, ${FK('290')}`,
      title: 'Lage-Kennziffer des Schneidenpunkts',
      gen: () => ({ n: rng(1, 8, 1) }),
      draw: (p) => B.lagen({ zeige: p.n, nummern: false }),
      text: () => 'Das Bild zeigt den Schneidenradius r_ε mit Mittelpunkt M und dem Schneidenpunkt P (rot). Welche Lage-Kennziffer gibst du in den Korrekturspeicher ein? (Meissel hinter der Drehmitte, +X nach oben, +Z nach rechts.)',
      asks: (p) => [num('Lage-Kennziffer', '', p.n, 0, { exakt: true })],
      tipps: () => ['Tabellenbuch: Ecken 1 (rechts oben), 2 (links oben), 3 (links unten), 4 (rechts unten).', 'Mitten: 5 rechts, 6 oben, 7 links, 8 unten.'],
      loesung: (p) => [`Richtig: ${r(`Lage ${p.n}`)}.`, 'Ecken: 1 rechts oben, 2 links oben, 3 links unten, 4 rechts unten. Seiten: 5 rechts, 6 oben, 7 links, 8 unten.', 'Damit und mit r_ε gleicht die Steuerung die Masse bei Schrägen und Radien aus (Schneidenradiuskorrektur).'],
    }),

    task({
      id: 'cn36', karte: 'korrektur', stufe: 2, familie: 'bild', src: `${TB('358')}, ${FK('285')}`,
      title: 'G41 oder G42?',
      gen: () => {
        const richtung = pick(['rechts', 'links', 'oben', 'unten'] as const);
        // Werkzeug liegt oberhalb (waagrecht) bzw. rechts (senkrecht) der Kante
        const seite: 'links' | 'rechts' = { rechts: 'links', links: 'rechts', oben: 'rechts', unten: 'links' }[richtung] as 'links' | 'rechts';
        return { richtung, seite, o: mische(3) };
      },
      draw: (p) => B.bahnkorrektur({ seite: p.seite, richtung: p.richtung }),
      text: () => 'Du schaust von oben. Der Fräser fährt in Pfeilrichtung der Kontur entlang. Welche Bahnkorrektur programmierst du?',
      asks: (p) => {
        const ok = p.seite === 'links' ? 'G41' : 'G42';
        const W: Record<string, string> = { G41: 'G41: Werkzeug in Vorschubrichtung gesehen links der Kontur.', G42: 'G42: Werkzeug in Vorschubrichtung gesehen rechts der Kontur.', G40: 'G40 hebt die Bahnkorrektur auf. Dann fährt die Fräsermitte auf der Kontur.' };
        return [wahl('Bahnkorrektur', p.o, ok, ['G41', 'G42', 'G40'].filter((g) => g !== ok).map((g) => [g, W[g]] as [string, string]))];
      },
      tipps: () => ['Stell dich hinter das Werkzeug und schau in Vorschubrichtung.', 'Liegt das Werkzeug links der Kontur: G41. Rechts: G42.'],
      loesung: (p) => [`Richtig: ${r(p.seite === 'links' ? 'G41' : 'G42')}.`, `In Vorschubrichtung gesehen liegt der Fräser ${p.seite} der Kontur.`, 'Tabellenbuch: Bei rechtsdrehender Spindel gibt G41 Gleichlauffräsen, G42 Gegenlauffräsen. G40 hebt die Korrektur auf.'],
    }),

    task({
      id: 'cn37', karte: 'korrektur', stufe: 3, familie: 'waswaere', src: `${TB('358')}, ${FK('285')}`,
      title: 'Was wäre wenn: ohne Bahnkorrektur',
      gen: () => ({ a: rng(60, 140, 5), b: rng(40, 90, 5), D: pick([10, 12, 16, 20]) }),
      draw: (p) => B.kontur([{ p: [0, 0] }, { p: [p.a, 0] }, { p: [p.a, p.b], name: 'P' }, { p: [0, p.b] }], { masse: true, notiz: `Fräser ⌀${p.D}` }),
      text: (p) => `Eine Platte soll aussen auf ${l(`${p.a} × ${p.b} mm`)} gefräst werden (Fräser ⌀${p.D}). Der Programmierer schreibt die Konturpunkte, vergisst aber G41/G42. Die Fräsermitte fährt also genau auf der Kontur.<br>a) Wie breit wird die Platte in X?<br>b) Welche Y-Koordinate müsste die Fräsermitte an der oberen Kante haben, damit das Mass stimmt?`,
      asks: (p) => [num('a) Breite', 'mm', p.a - p.D, 0, { exakt: true }), num('b) Y Mitte', 'mm', p.b + p.D / 2, 1, { exakt: true })],
      fehler: (p) => [{ ask: 0, v: p.a - p.D / 2, msg: 'Der Fräser nimmt auf beiden Seiten einen Radius weg: a − 2 · R = a − d.' }, { ask: 1, v: p.b + p.D, msg: 'Die Mitte liegt nur einen Radius (d : 2) neben der Kante.' }, { ask: 1, v: p.b - p.D / 2, msg: 'Aussenkontur: Die Fräsermitte liegt ausserhalb, also über der oberen Kante.' }],
      tipps: () => ['Liegt die Fräsermitte auf der Kante, frisst der Fräser einen Radius zu viel weg.', 'Links und rechts je R = d : 2, also zusammen d.', 'Mit G41/G42 schiebt die Steuerung die Mittelpunktsbahn um R nach aussen.'],
      loesung: (p) => [eq(`Breite = ${p.a} − 2 · ${fmt(p.D / 2)} = ${r(`${p.a - p.D} mm`)}`), eq(`Y_Mitte = ${p.b} + ${fmt(p.D / 2)} = ${r(`${fmt(p.b + p.D / 2)} mm`)}`), 'Darum programmiert man die Konturpunkte mit G41 oder G42. Die Steuerung rechnet die Mittelpunktsbahn mit dem Radius R aus dem Korrekturspeicher.'],
    }),
  ];
}

// ---------------------------------------------------------------- Programmaufbau
const MONO = (t: string) => `<code>${t}</code>`;
function programmAufgaben(): Task[] {
  // Satz aus dem Tabellenbuch S. 359
  const WOERTER: { w: string; ok: string; falsch: [string, string][] }[] = [
    { w: 'N30', ok: 'Satznummer 30', falsch: [['Werkzeug 30', 'Das Werkzeug ruft man mit T auf.'], ['Drehzahl 30 1/min', 'Die Drehzahl steht unter S.']] },
    { w: 'G96', ok: 'Konstante Schnittgeschwindigkeit', falsch: [['Konstante Vorschubgeschwindigkeit', 'Vorschubgeschwindigkeit in mm/min ist G94.'], ['Konstante Drehzahl in 1/min', 'Konstante Drehzahl ist G97.']] },
    { w: 'G00', ok: 'Positionieren im Eilgang', falsch: [['Gerade im Vorschub', 'Gerade im Vorschub ist G01.'], ['Nullpunktverschiebung aufheben', 'Das ist G53.']] },
    { w: 'X14', ok: 'Zielpunkt X als Durchmesser 14 mm', falsch: [['Zielpunkt X als Radius 14 mm', 'Beim Drehen ist X der Durchmesser.'], ['Verfahrweg 14 mm in X-Richtung (G91)', 'Bei G90 ist X ein Zielpunkt ab W, kein Weg.']] },
    { w: 'F0.15', ok: 'Vorschub 0,15 mm je Umdrehung', falsch: [['Vorschub 0,15 mm je Minute (G94)', 'Beim Drehen gibt man den Vorschub in mm je Umdrehung an.'], ['Schnitttiefe a_p von 0,15 mm', 'Die Schnitttiefe ist kein eigenes Wort im Satz.']] },
    { w: 'S300', ok: 'Schnittgeschwindigkeit 300 m/min', falsch: [['Drehzahl 300 Umdrehungen je Minute', 'Mit G96 steht unter S die Schnittgeschwindigkeit. Drehzahl gilt nur mit G97.'], ['Vorschubgeschwindigkeit 300 mm/min', 'Der Vorschub steht unter F.']] },
    { w: 'T01', ok: 'Werkzeug Nummer 01', falsch: [['Verweilzeit 1 s', 'Die Verweilzeit ist G04.'], ['Korrekturnummer 1 allein', 'T01 ruft das Werkzeug auf; die Korrektur steht je nach Steuerung dabei.']] },
    { w: 'M04', ok: 'Spindel gegen den Uhrzeigersinn', falsch: [['Spindel im Uhrzeigersinn', 'Im Uhrzeigersinn ist M03.'], ['Spindel halt, Programm angehalten', 'Spindel halt ist M05, programmierter Halt M00.']] },
    { w: 'M08', ok: 'Kühlschmiermittel ein', falsch: [['Kühlschmiermittel aus', 'Aus ist M09.'], ['Werkzeugwechsel', 'Werkzeugwechsel ist M06.']] },
  ];
  const SATZ = ['N30', 'G96', 'G00', 'X14', 'Z2', 'F0.15', 'S300', 'T01', 'M04', 'M08'];
  const CODES = { ...G_CODES, ...M_CODES };
  const NAH: Record<string, string[]> = {
    G00: ['G01', 'G02', 'G03'], G01: ['G00', 'G02', 'G03'], G02: ['G03', 'G01', 'G00'], G03: ['G02', 'G01', 'G00'], G04: ['G00', 'G01', 'M00'],
    G17: ['G18', 'G19', 'G90'], G18: ['G17', 'G19', 'G91'], G19: ['G17', 'G18', 'G90'], G33: ['G01', 'G02', 'G96'],
    G40: ['G41', 'G42', 'G53'], G41: ['G42', 'G40', 'G54'], G42: ['G41', 'G40', 'G54'], G53: ['G54', 'G40', 'G74'], G54: ['G53', 'G74', 'G90'], G74: ['G53', 'G54', 'G00'], G81: ['G33', 'G01', 'G04'],
    G90: ['G91', 'G53', 'G17'], G91: ['G90', 'G54', 'G18'], G94: ['G95', 'G96', 'G97'], G95: ['G94', 'G96', 'G97'], G96: ['G97', 'G95', 'G94'], G97: ['G96', 'G94', 'G95'],
    M00: ['M02', 'M30', 'M05'], M02: ['M30', 'M00', 'M17'], M03: ['M04', 'M05', 'M08'], M04: ['M03', 'M05', 'M09'], M05: ['M03', 'M00', 'M09'], M06: ['M05', 'M08', 'M30'],
    M08: ['M09', 'M03', 'M06'], M09: ['M08', 'M05', 'M04'], M17: ['M30', 'M02', 'M00'], M30: ['M02', 'M17', 'M00'],
  };
  return [
    task({
      id: 'cn38', karte: 'programm', stufe: 1, familie: 'bild', src: TB('359'),
      title: 'Wörter im Satz deuten',
      gen: () => ({ i: rng(0, WOERTER.length - 1, 1), o: mische(3) }),
      draw: (p) => B.satz(SATZ, { frage: SATZ.indexOf(WOERTER[p.i].w) }),
      text: (p) => `Drehprogramm, Satz ${MONO(SATZ.join(' '))}. Was bedeutet das Wort ${v(WOERTER[p.i].w)}?`,
      asks: (p) => [wahl('Bedeutung', p.o, WOERTER[p.i].ok, WOERTER[p.i].falsch)],
      tipps: () => ['Jedes Wort = Adressbuchstabe + Zahl. N Satznummer, G Wegbedingung, X/Z Ziel, F Vorschub, S Spindel, T Werkzeug, M Zusatzfunktion.', 'Achtung: Was unter S steht, hängt von G96 oder G97 ab.'],
      loesung: (p) => [`${MONO(WOERTER[p.i].w)} = ${r(WOERTER[p.i].ok)}.`, 'Ganzer Satz: Satz 30, konstante Schnittgeschwindigkeit, Eilgang zu X14 Z2, Vorschub 0,15 mm, v_c = 300 m/min, Werkzeug 01, Spindel links, Kühlschmiermittel ein.'],
    }),

    task({
      id: 'cn39', karte: 'programm', stufe: 1, familie: 'begruenden', src: `${TB('359')}, ${FK('284')}`,
      title: 'G- und M-Funktionen',
      gen: () => ({ c: pick(Object.keys(NAH)), o: mische(4) }),
      draw: (p) => B.programm(['N10 G90 G54', 'N20 T01 M06', 'N30 G97 S1500 M03', `N40 ${p.c} …`, 'N50 …'], { mark: [3] }),
      text: (p) => `Was bewirkt ${v(p.c)} nach DIN 66025?`,
      asks: (p) => [wahl('Bedeutung', p.o, CODES[p.c], NAH[p.c].filter((x) => CODES[x] && x !== p.c).slice(0, 3).map((x) => [CODES[x], `Das ist ${x}.`] as [string, string]))],
      tipps: () => ['G = Wegbedingung (wie fährt das Werkzeug), M = Zusatzfunktion (Schaltbefehl).', 'Paare merken: G02/G03, G41/G42, G90/G91, G94/G95, G96/G97, M03/M04, M08/M09.'],
      loesung: (p) => [`${MONO(p.c)} = ${r(CODES[p.c])}.`, 'Die Tabelle steht im Tabellenbuch (Wegbedingungen und Zusatzfunktionen).'],
    }),

    task({
      id: 'cn40', karte: 'programm', stufe: 2, familie: 'rechnen', src: FK('288 Nr. 8'),
      title: 'Drehzahl und Vorschub programmieren (Fräsen)',
      gen: erst({ d: 63, z: 9, vc: 120, fz: 0.15 }, () => ({ d: pick([40, 50, 63, 80, 100, 125]), z: pick([4, 5, 6, 8, 9, 10]), vc: rng(80, 250, 10), fz: pick([0.08, 0.1, 0.12, 0.15, 0.2]) })),
      draw: (p) => B.programm(['N10 G90 G54', 'N20 T02 M06', 'N30 G97 S? M03', 'N40 G94 F?', 'N50 G00 X-40 Y0 Z2'], { mark: [2, 3], titel: `Fräskopf ⌀${p.d}, z = ${p.z}` }),
      text: (p) => `Eine Stahlplatte wird mit einem Fräskopf ${l(`⌀${p.d} mm`)} mit z = ${p.z} Schneiden überfräst. ${v(`v_c = ${p.vc} m/min`)}, ${l(`f_z = ${fmt(p.fz)} mm`)}. Welche Werte programmierst du unter S (G97, Drehzahl) und F (G94, mm/min)?`,
      asks: (p) => { const n = drehzahl(p.vc, p.d); return [num('S (n)', '1/min', n, 0), num('F (v_f)', 'mm/min', vorschubGeschw(n, p.fz, p.z), 0)]; },
      fehler: (p) => { const n = drehzahl(p.vc, p.d); return [{ ask: 1, v: n * p.fz, msg: 'Die Zähnezahl fehlt: v_f = n · f_z · z.' }, { ask: 0, v: p.vc, msg: 'Mit G97 steht unter S die Drehzahl. Rechne n = v_c · 1000 : (π · d).' }]; },
      tipps: () => ['n = v_c · 1000 : (π · d).', 'v_f = n · f_z · z.', 'G97: S = Drehzahl. G94: F = Vorschubgeschwindigkeit in mm/min.'],
      loesung: (p) => { const n = drehzahl(p.vc, p.d), vf = vorschubGeschw(n, p.fz, p.z); return [eq(`n = ${p.vc} · 1000 : (π · ${p.d}) = ${fmt(n, 1)} 1/min → ${r(`S${Math.round(n)}`)}`), eq(`v_f = ${fmt(n, 1)} · ${fmt(p.fz)} · ${p.z} = ${fmt(vf, 1)} mm/min → ${r(`F${Math.round(vf)}`)}`), `Programm: ${MONO(`G97 S${Math.round(n)} M03`)} und ${MONO(`G94 F${Math.round(vf)}`)}.`]; },
    }),

    task({
      id: 'cn41', karte: 'programm', stufe: 2, familie: 'waswaere', src: `${FK('285, 288 Nr. 3')}, ${TB('359')}`,
      title: 'Konstante Schnittgeschwindigkeit G96',
      gen: () => ({ vc: rng(120, 300, 10), d1: rng(40, 120, 5), d2: rng(10, 30, 2) }),
      draw: (p) => B.kontur([{ p: [0, p.d2] }, { p: [-20, p.d2] }, { p: [-20, p.d1] }, { p: [-50, p.d1] }], { drehen: true, masse: true }),
      text: (p) => `Du drehst mit ${MONO(`G96 S${p.vc}`)} eine Planfläche von ⌀${p.d1} nach innen bis ⌀${p.d2}. Welche Drehzahl stellt die Steuerung bei ⌀${p.d1} und bei ⌀${p.d2} ein?`,
      asks: (p) => [num(`n bei ⌀${p.d1}`, '1/min', drehzahl(p.vc, p.d1), 0), num(`n bei ⌀${p.d2}`, '1/min', drehzahl(p.vc, p.d2), 0)],
      fehler: (p) => [{ ask: 0, v: p.vc, msg: 'S300 bei G96 ist die Schnittgeschwindigkeit, nicht die Drehzahl. Rechne n = v_c · 1000 : (π · d).' }],
      tipps: () => ['G96: v_c bleibt gleich, die Drehzahl passt sich dem Durchmesser an.', 'n = v_c · 1000 : (π · d). Kleiner Durchmesser → grosse Drehzahl.'],
      loesung: (p) => [eq(`n₁ = ${p.vc} · 1000 : (π · ${p.d1}) = ${r(`${fmt(drehzahl(p.vc, p.d1), 0)} 1/min`)}`), eq(`n₂ = ${p.vc} · 1000 : (π · ${p.d2}) = ${r(`${fmt(drehzahl(p.vc, p.d2), 0)} 1/min`)}`), 'Gegen die Mitte (d → 0) würde n sehr gross. Darum begrenzt man die Höchstdrehzahl. Mit G97 bliebe n konstant, v_c sänke nach innen.'],
    }),

    (() => {
      type Prog = { saetze: Satz[]; frage: number };
      const neu = (): Prog => {
        for (;;) {
          const s: Satz[] = [
            { g: 'G90', x: rng(10, 40, 5), y: rng(10, 40, 5) },
            { g: 'G91', x: rng(15, 50, 5) },
            { y: rng(10, 40, 5) * pick([1, -1]) },
            { x: -rng(5, 40, 5), y: rng(5, 30, 5) },
            { g: 'G90', x: rng(10, 90, 5) },
          ];
          const pos = verfolge(s);
          const frage = rng(2, 4, 1);
          if (pos.every((q) => q[0] > 0 && q[1] > 0)) return { saetze: s, frage };
        }
      };
      const zeilen = (q: Prog) => q.saetze.map((s, i) => `N${(i + 1) * 10} ${s.g ? `${s.g} ` : ''}G01${s.x !== undefined ? ` X${s.x}` : ''}${s.y !== undefined ? ` Y${s.y}` : ''}`);
      return task({
        id: 'cn42', karte: 'programm', stufe: 3, familie: 'kette', src: `${FK('285')}, ${RB('234')}`,
        title: 'Programm verfolgen: G90 und G91 gemischt',
        gen: neu,
        draw: (p) => B.programm(zeilen(p), { mark: [p.frage] }),
        text: (p) => `Das Werkzeug steht am Anfang bei W (X0 Y0). Wo steht es nach Satz N${(p.frage + 1) * 10} (absolut, ab W)? Kopfrechnen genügt.`,
        asks: (p) => { const q = verfolge(p.saetze)[p.frage]; return [ko('X', q[0], true), ko('Y', q[1], true)]; },
        tipps: () => ['G90 und G91 wirken gespeichert, bis die andere kommt.', 'Fehlt eine Achse im Satz, bleibt ihr Wert gleich.', 'Bei G91 zählst du zum alten Wert dazu (mit Vorzeichen).'],
        loesung: (p) => {
          const pos = verfolge(p.saetze);
          return pos.slice(0, p.frage + 1).map((q, i) => `N${(i + 1) * 10}: ${pt(q)}`).concat([`Antwort: ${r(pt(pos[p.frage]))}`]);
        },
      });
    })(),

    (() => {
      type Zeile = { g?: string; t: string };
      const neu = () => {
        const bew = ['G00', 'G01', 'G02', 'G03'];
        const kreis = pick(['G02', 'G03']);
        const z1: Zeile[] = [
          { g: 'G00', t: 'G00 X-20 Y-10' }, { t: 'Z-5' }, { g: 'G41', t: 'G41' }, { g: 'G01', t: 'G01 X0 Y0' }, { t: 'X10 Y20' }, { t: 'Y24.5' },
          { g: kreis, t: `${kreis} X34.5 Y30 R10` }, { t: kreis === 'G02' ? 'X44.5 Y20 R10' : 'X44.5 Y40 R10' }, { t: 'G01 X60', g: 'G01' }, { t: 'Y10' }, { g: 'G40', t: 'G40' },
        ];
        // gefragt: ein Satz ohne eigenes G aus der Bewegungsgruppe
        const kand = z1.map((x, i) => i).filter((i) => !z1[i].g && i > 0);
        const i = pick(kand);
        let akt = 'G00';
        for (let k = 0; k <= i; k++) if (z1[k].g && bew.includes(z1[k].g!)) akt = z1[k].g!;
        return { z1, i, akt, o: mische(4) };
      };
      return task({
        id: 'cn43', karte: 'programm', stufe: 2, familie: 'kette', src: FK('285 Tabelle 1'),
        title: 'Gespeichert wirksame Wegbedingungen',
        gen: neu,
        draw: (p) => B.programm(p.z1.map((x, k) => `N${8 + k} ${x.t}`), { mark: [p.i] }),
        text: (p) => `Im Satz N${8 + p.i} steht keine Bewegungsart. Wie fährt das Werkzeug in diesem Satz?`,
        asks: (p) => {
          const T: Record<string, string> = { G00: 'Im Eilgang (G00)', G01: 'Gerade im Vorschub (G01)', G02: 'Kreisbogen im Uhrzeigersinn (G02)', G03: 'Kreisbogen gegen den Uhrzeigersinn (G03)' };
          return [wahl('Bewegung', p.o, T[p.akt], Object.keys(T).filter((g) => g !== p.akt).map((g) => [T[g], `${g} ist in diesem Satz nicht mehr aktiv. Suche die letzte Bewegungsart darüber.`] as [string, string]))];
        },
        tipps: () => ['G00, G01, G02, G03 wirken gespeichert (modal): Sie gelten, bis eine andere aus der gleichen Gruppe kommt.', 'Geh von oben nach unten und merke dir die letzte Bewegungsart.'],
        loesung: (p) => [`Richtig: ${r(p.akt)}, gesetzt in Satz N${8 + p.z1.slice(0, p.i + 1).map((x) => x.g).lastIndexOf(p.akt)}.`, 'Auch G41 und G90 wirken gespeichert. G41 gilt bis G40, G90 bis G91.'],
      });
    })(),

    (() => {
      const L: Frage[] = [
        { t: 'Warum gibt man die Koordinaten in Unterprogrammen meist als Kettenmass (G91) an?', ok: 'Es passt so an jeder Startstelle gleich', falsch: [['Kettenmasse sind genauer als Absolutmasse', 'Beide sind gleich genau. Es geht um die Wiederverwendung.'], ['Die Steuerung kennt dort kein G90', 'G90 gibt es auch im Unterprogramm.'], ['Es spart die Nullpunktverschiebung ein', 'W bleibt gleich. Kettenmasse hängen nur vom Startpunkt ab.']], warum: 'Ein Einstich-Unterprogramm in G91 kann man bei P1, P2 oder jeder anderen Stelle aufrufen. Am Ende steht das Werkzeug wieder am Startpunkt.' },
        { t: 'Was bewirkt M17 am Ende eines Unterprogramms?', ok: 'Rücksprung ins aufrufende Programm', falsch: [['Programmende und Rücksetzen auf den Anfang', 'Das ist M30 (Hauptprogramm).'], ['Programmierter Halt bis zur Starttaste', 'Das ist M00.'], ['Werkzeugwechsel am Wechselpunkt', 'Das ist M06.']], warum: 'Mit M17 springt die Steuerung in den Satz nach dem Unterprogrammaufruf zurück.' },
        { t: 'Was ist ein Bearbeitungszyklus (z. B. Bohrzyklus)?', ok: 'Gespeicherter Ablauf des Herstellers', falsch: [['Vom Bediener geschriebenes Unterprogramm', 'Unterprogramme schreibt der Programmierer selbst. Zyklen liefert der Steuerungshersteller.'], ['Eine Wiederholung des ganzen Programms', 'Ein Zyklus ist nur ein Ablauf wie Bohren oder Taschenfräsen.'], ['Ein Wechsel aller Werkzeuge im Magazin', 'Das hat nichts mit einem Zyklus zu tun.']], warum: 'In der Zyklusdefinition setzt der Programmierer die Parameter (z. B. Tiefe, Vorschub). Danach ruft er den Zyklus auf. Am Ende steht das Werkzeug wieder am Start.' },
        { t: 'Warum nummeriert man Sätze oft in Sprüngen (N5, N10, N15 …)?', ok: 'Man kann später Sätze dazwischenschieben', falsch: [['Die Steuerung liest nur jeden fünften Satz', 'Die Steuerung liest alle Sätze der Reihe nach.'], ['Die Nummer gibt die Zeit in Sekunden', 'Die Satznummer ist nur ein Name.'], ['Sonst ist kein Werkzeugwechsel möglich', 'Werkzeugwechsel hängt nicht von der Satznummer ab.']], warum: 'Mit Sprüngen lassen sich neue Sätze einfügen, ohne alle folgenden Nummern zu ändern.' },
      ];
      const F = fragen(L);
      return task({
        id: 'cn44', karte: 'programm', stufe: 2, familie: 'begruenden', src: FK('284, 288 Nr. 4, 289'),
        title: 'Programmaufbau, Zyklen und Unterprogramme',
        gen: F.gen,
        draw: (p) => (p.q < 2 ? B.programm(['L20 (Einstich)', 'N1 G91 G01 X-6', 'N2 G00 X6', 'N3 Z-4', 'N4 G01 X-6', 'N5 G00 X6 Z4', 'N6 G90 M17'], { mark: [6] }) : B.programm(['%1000 (Gewindebolzen)', 'N5 G90', 'N10 G00 G53 X280 Z380 T0', 'N15 G59 X0 Z180', 'N20 …', 'N285 M30'])),
        text: (p) => L[p.q].t,
        asks: (p) => [wahl('Antwort', p.o, L[p.q].ok, L[p.q].falsch)],
        tipps: () => ['Unterprogramm: selbst geschrieben, öfter gebraucht. Zyklus: vom Hersteller, mit Parametern.', 'M17 = Unterprogrammende, M30 = Programmende mit Rücksetzen.'],
        loesung: (p) => [`Richtig: ${r(L[p.q].ok)}.`, L[p.q].warum],
      });
    })(),
  ];
}

export const AUFGABEN: Task[] = [...grundAufgaben(), ...koordinatenAufgaben(), ...kreisAufgaben(), ...steuerungAufgaben(), ...korrekturAufgaben(), ...programmAufgaben()];
