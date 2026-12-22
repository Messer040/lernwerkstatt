// Karte «Fehler antippen: Bemassung» (bf1–bf8). Aus einem Vorrat von Fehlern werden pro Aufgabe 3 (bf8: 4) gewählt.
// Regeln: NA S. 55 (Ansicht, Einheiten), S. 56 (Hilfsmass), S. 57–58 (Mass- und Hilfslinien), S. 60 (Masszahl), S. 61 (⌀, R), S. 63 (Fase),
// S. 68 (Abmasse), S. 82–84 (Gewinde); TB S. 77 (Abstände), S. 78 (Massketten, Eintrag), S. 79 (⌀, R, Fase), S. 80 (Gewinde), S. 81 (Abmasse).
import { task, type Stufe, type Task } from '../../../core/types';
import { mischen, pick } from '../../../core/zahl';
import { buchse, flansch, gewindebolzen, grundplatte, leiste, lochplatte, welle, winkel, type Bild, type F } from './bilder-fehler-bemassung';

/** an = Stelle im Bild, gruppe = Fehler, die nicht zusammen vorkommen dürfen (Standard: gleiche Stelle) */
interface Eintrag<V> { an: string; gruppe?: string; grund: string; msg: (v: V) => string }
type P<V> = { v: V; f: string[] };
interface Def<V> {
  id: string; stufe: Stufe; knobel?: boolean; title: string; teil: string; n?: number;
  varianten: V[]; bild: (v: V, f: F) => Bild; vorrat: Record<string, Eintrag<V>>; tipps: string[];
}

function wahl<V>(vorrat: Record<string, Eintrag<V>>, n: number): string[] {
  const weg = new Set<string>(), r: string[] = [];
  for (const k of mischen(Object.keys(vorrat))) {
    const g = vorrat[k].gruppe ?? vorrat[k].an;
    if (r.length < n && !weg.has(g)) { weg.add(g); r.push(k); }
  }
  return r;
}

function fehlerTask<V>(d: Def<V>): Task<P<V>> {
  const n = d.n ?? 3, gruende = [...new Set(Object.values(d.vorrat).map((e) => e.grund))].sort((a, b) => a.localeCompare(b, 'de'));
  const orteVon = (p: P<V>) => d.bild(p.v, new Set(p.f)).orte;
  const eintrag = (p: P<V>, ort: string) => { const k = p.f.find((q) => d.vorrat[q].an === ort); return k ? d.vorrat[k] : undefined; };
  const fehlt = Object.values(d.vorrat).some((e) => e.grund.endsWith('fehlt') && e.grund.includes('mass'));
  return task<P<V>>({
    id: d.id, karte: 'fehler-mass', stufe: d.stufe, familie: 'fehler', title: d.title, ...(d.knobel ? { knobel: true } : {}),
    gen: () => ({ v: pick(d.varianten), f: wahl(d.vorrat, n) }),
    text: () => `${d.teil} In der Bemassung stecken <b>${n} Fehler</b>. Tippe sie an und wähle den Grund.${fehlt ? ' Fehlt ein Mass, tippe das Element an, zu dem es gehört.' : ''}`,
    asks: (p) => [{
      kind: 'fehlerbild' as const, k: 'Fehler antippen', gruende,
      basis: () => d.bild(p.v, new Set(p.f)).s, korrigiert: () => d.bild(p.v, new Set()).s,
      stellen: orteVon(p).map(({ ok, ...o }) => {
        const e = eintrag(p, o.id);
        return e ? { ...o, fehler: true, grund: gruende.indexOf(e.grund), msg: e.msg(p.v) } : { ...o, msg: ok };
      }),
    }],
    tipps: () => d.tipps,
    loesung: (p) => orteVon(p).flatMap((o) => { const e = eintrag(p, o.id); return e ? [`<b>${o.name}</b> (${e.grund}): ${e.msg(p.v)}`] : []; }),
  });
}

export const AUFGABEN: Task[] = [
  fehlerTask({
    id: 'bf1', stufe: 1, title: 'Welle mit Bund kontrollieren', teil: 'Eine Welle mit Bund in der Ansicht.', bild: welle,
    varianten: [{ a: 18, b: 17, c: 38, d1: 20, D: 30, d2: 16 }, { a: 28, b: 16, c: 30, d1: 24, D: 32, d2: 18 }, { a: 20, b: 14, c: 40, d1: 18, D: 28, d2: 14 }],
    vorrat: {
      ohne: { an: 'D', grund: '⌀-Zeichen fehlt', msg: (v) => `Der Bund ist rund und hier von der Seite gezeichnet. Das Mass heisst ⌀${v.D}.` }, // NA S. 61
      nahe: { an: 'L', grund: 'Zu nahe an der Kante', msg: () => 'Die erste Masslinie braucht mindestens 10 mm Abstand von der Körperkante.' }, // TB S. 77
      unten: { an: 'c', grund: 'Zahl unter der Linie', msg: () => 'Die Masszahl steht immer über der Masslinie, möglichst in der Mitte.' }, // NA S. 60
      mm: { an: 'a', grund: 'Einheit ist zu viel', msg: (v) => `Längen sind immer in mm. Die Einheit schreibt man nicht hin: nur ${v.a}.` }, // NA S. 55
      zuviel: { an: 'a', grund: '⌀-Zeichen ist zu viel', msg: (v) => `Das ist eine Länge und kein Durchmesser. Das Mass heisst ${v.a}.` }, // NA S. 61
      hilfe: { an: 'd2', grund: 'Hilfslinien fehlen', msg: () => 'Die Masslinie hängt in der Luft. Masshilfslinien müssen das Mass mit dem Zapfen verbinden.' }, // NA S. 57–58
    },
    tipps: ['Gehe jedes Mass einzeln durch: Zahl, Zeichen, Masslinie, Hilfslinien.', 'Frage bei jedem Mass: Misst es eine Länge oder einen Durchmesser? Vergleiche dann die Anordnung der Masse miteinander.'],
  }),
  fehlerTask({
    id: 'bf2', stufe: 1, title: 'Lochplatte kontrollieren', teil: 'Eine Platte mit zwei Bohrungen. Bezug für die Längen ist die linke Kante.', bild: lochplatte,
    varianten: [{ L: 80, H: 44, x1: 20, x2: 58, y: 18, d1: 10, d2: 16, t: 8 }, { L: 78, H: 42, x1: 18, x2: 56, y: 17, d1: 12, d2: 18, t: 10 }, { L: 82, H: 46, x1: 22, x2: 60, y: 20, d1: 14, d2: 20, t: 12 }],
    vorrat: {
      kante: { an: 'x2', grund: 'Bis zur Lochkante gemessen', msg: (v) => `Die Lage einer Bohrung misst man bis zur Lochmitte. Dort setzt der Bohrer an. Richtig ist ${v.x2}.` }, // NA Fig. 57/2, TB S. 77
      mitte: { an: 'x2', grund: 'Mittellinie als Masslinie', msg: () => 'Eine Mittellinie darf Masshilfslinie sein, aber nie Masslinie. Das Mass gehört auf eine eigene schmale Volllinie.' }, // NA S. 58
      radius: { an: 'd1', grund: 'R statt ⌀ am Vollkreis', msg: (v) => `Eine Bohrung ist ein Vollkreis. Man gibt den Durchmesser an: ⌀${v.d1}.` }, // NA S. 61, TB S. 79
      fehlt: { an: 'b2', grund: 'Durchmessermass fehlt', msg: (v) => `Die Grösse der rechten Bohrung steht nirgends. Es fehlt ⌀${v.d2}.` }, // NA S. 55
      lesbar: { an: 'H', grund: 'Zahl falsch herum gedreht', msg: () => 'Masszahlen müssen von unten oder von rechts lesbar sein. Diese liest man von links.' }, // NA S. 60
      zuviel: { an: 'L', grund: '⌀-Zeichen ist zu viel', msg: (v) => `Die Platte ist eckig. Die Länge heisst nur ${v.L}, ohne ⌀.` }, // NA S. 61
    },
    tipps: ['Was braucht jede Bohrung? Zwei Lagemasse und eine Grösse.', 'Schau genau hin, wo die Pfeile und Hilfslinien ansetzen und wie die Zahlen gedreht sind.'],
  }),
  fehlerTask({
    id: 'bf3', stufe: 2, title: 'Buchse im Schnitt kontrollieren', teil: 'Eine Buchse mit Bund im Vollschnitt.', bild: buchse,
    varianten: [{ D: 54, da: 42, di: 28, L: 44, b: 10 }, { D: 56, da: 46, di: 30, L: 45, b: 10 }, { D: 55, da: 44, di: 28, L: 46, b: 11 }],
    vorrat: {
      ohne: { an: 'di', grund: '⌀-Zeichen fehlt', msg: (v) => `Die Bohrung ist rund, auch wenn man im Schnitt nur ein Rechteck sieht. Das Mass heisst ⌀${v.di}.` }, // NA S. 61
      abmass: { an: 'di', grund: 'Abmasse sind vertauscht', msg: () => 'Das obere Abmass steht immer oben, das untere unten. Richtig: +0,021 oben, 0 unten.' }, // NA S. 68, TB S. 81
      wand: { an: 'wand', grund: 'Mass ist überflüssig', msg: (v) => `Die Wanddicke ergibt sich aus den zwei Durchmessern: (${v.da} − ${v.di}) : 2 = ${(v.da - v.di) / 2}. Sie wäre doppelt bemasst.` }, // TB S. 78
      winkel: { an: 'fase', grund: 'Winkelangabe fehlt', msg: () => 'Nur mit der Breite ist die Fase nicht bestimmt. Richtig: 2 × 45°.' }, // NA S. 63, TB S. 79
      hilfsmass: { an: 'rest', grund: 'Hilfsmass hat Toleranz', msg: (v) => `Masse in runden Klammern sind Hilfsmasse. Sie dürfen nie toleriert sein. Richtig: (${v.L - v.b}).` }, // NA S. 56
      kreuz: { an: 'D', grund: 'Linie kreuzt die Zahl', msg: () => 'Die Mittellinie läuft durch die Masszahl. Keine Linie darf eine Masszahl kreuzen.' }, // NA S. 60
    },
    tipps: ['Was bedeuten runde Klammern um ein Mass?', 'Prüfe bei jedem Mass: Ist es vollständig? Ist es nötig? Ist die Zahl frei von Linien?'],
  }),
  fehlerTask({
    id: 'bf4', stufe: 2, title: 'Winkel in zwei Ansichten kontrollieren', teil: 'Ein Winkel mit Bohrung: links die Vorderansicht, rechts die Seitenansicht von links.', bild: winkel,
    varianten: [{ W: 55, H: 45, t: 12, w: 11, B: 32, d: 14, h: 30 }, { W: 52, H: 46, t: 11, w: 12, B: 32, d: 14, h: 31 }, { W: 54, H: 47, t: 12, w: 13, B: 33, d: 16, h: 31 }],
    vorrat: {
      verdeckt: { an: 'd', grund: 'An verdeckter Kante', msg: () => 'Das ⌀ gehört in die Seitenansicht. Dort sieht man die Bohrung als Kreis. An gestrichelten Kanten bemasst man möglichst nicht.' }, // NA S. 55, TB S. 78
      fehlt: { an: 'schenkel', grund: 'Dickenmass fehlt', msg: (v) => `Die Dicke des senkrechten Schenkels steht nirgends. Es fehlt das Mass ${v.w}.` }, // NA S. 55
      zuviel: { an: 'B', grund: '⌀-Zeichen ist zu viel', msg: (v) => `Der Winkel ist hier flach und nicht rund. Die Breite heisst nur ${v.B}.` }, // NA S. 61
      hilfe: { an: 'W', grund: 'Hilfslinien fehlen', msg: () => 'Ohne Masshilfslinien ist nicht klar, von wo bis wo das Mass geht.' }, // NA S. 57–58
      mm: { an: 'W', grund: 'Einheit ist zu viel', msg: (v) => `Längen sind immer in mm. Die Einheit schreibt man nicht hin: nur ${v.W}.` }, // NA S. 55
      lochkante: { an: 'h', grund: 'Bis zur Lochkante gemessen', msg: (v) => `Die Lage einer Bohrung misst man bis zur Lochmitte. Richtig ist ${v.h}.` }, // NA Fig. 57/2
    },
    tipps: ['Vergleiche beide Ansichten: Wo erkennt man die Bohrung am besten?', 'Zähle die Masse, die man zum Fräsen braucht: Länge, Höhe, Breite, zwei Dicken, Bohrung mit Höhe.'],
  }),
  fehlerTask({
    id: 'bf5', stufe: 2, title: 'Flansch mit Lochkreis kontrollieren', teil: 'Ein Flansch mit vier Bohrungen und einer Stiftbohrung auf dem gleichen Lochkreis.', bild: flansch,
    varianten: [{ D: 94, lk: 70, di: 42, n: 4, d: 9, stift: 6, t: 10 }, { D: 96, lk: 72, di: 44, n: 4, d: 11, stift: 8, t: 12 }, { D: 92, lk: 70, di: 43, n: 4, d: 9, stift: 5, t: 8 }],
    vorrat: {
      radius: { an: 'lk', grund: 'R statt ⌀ am Vollkreis', msg: (v) => `Der Lochkreis ist ein Vollkreis. Man gibt den Durchmesser an: ⌀${v.lk}.` }, // NA S. 61, TB S. 79
      fehlt: { an: 'lkl', gruppe: 'lk', grund: 'Durchmessermass fehlt', msg: (v) => `Ohne Lochkreis-Durchmesser weiss niemand, wo die Bohrungen liegen. Es fehlt ⌀${v.lk}.` }, // NA S. 55
      ohne: { an: 'D', grund: '⌀-Zeichen fehlt', msg: (v) => `Vor jeden Durchmesser gehört das Zeichen, auch wenn man den Kreis sieht: ⌀${v.D}.` }, // NA S. 61
      mitte: { an: 'D', grund: 'Mittellinie als Masslinie', msg: () => 'Eine Mittellinie darf nie Masslinie sein. Das Mass gehört auf eine eigene schmale Volllinie, hier unten ausserhalb.' }, // NA S. 58
      grad: { an: 'wi', grund: 'Grad-Zeichen fehlt', msg: () => 'Bei Winkeln muss die Einheit stehen: 45°. Nur bei Längen lässt man sie weg.' }, // NA S. 55
      kreuz: { an: 'di', grund: 'Linie kreuzt die Zahl', msg: () => 'Die Mittellinie läuft durch die Masszahl. Keine Linie darf eine Masszahl kreuzen.' }, // NA S. 60
    },
    tipps: ['Wie viele Kreise siehst du, und hat jeder sein Mass?', 'Verfolge die Mittellinien von Anfang bis Ende. Wo dürfen sie nicht durch?'],
  }),
  fehlerTask({
    id: 'bf6', stufe: 3, title: 'Gewindebolzen kontrollieren', teil: 'Ein Bolzen mit Aussengewinde rechts und Innengewinde links (Teilschnitt).', bild: gewindebolzen,
    // Kern-⌀ aussen (ka) und Kernloch innen (ki) nur für die Zeichnung
    varianten: [{ D: 40, l: 38, L: 70, M: 24, ka: 20.3, b: 26, Mi: 16, ki: 13.8, ti: 18 }, { D: 38, l: 37, L: 68, M: 22, ka: 18.9, b: 25, Mi: 16, ki: 13.8, ti: 17 }],
    vorrat: {
      kern: { an: 'M', grund: 'Am Kern-⌀ gemessen', msg: (v) => `M${v.M} ist der Aussendurchmesser des Gewindes. Die Hilfslinien gehören an die breiten Aussenlinien, nicht an die schmalen Kernlinien.` }, // NA Fig. 84/4–84/5
      zuviel: { an: 'M', grund: '⌀ und M sind doppelt', msg: (v) => `Beim Gewinde ersetzt das M das ⌀-Zeichen. Richtig: M${v.M}.` }, // NA S. 84, TB S. 80
      ohneM: { an: 'Mi', grund: 'Gewindezeichen M fehlt', msg: (v) => `⌀${v.Mi} wäre eine glatte Bohrung. Ein Gewinde bekommt die Kurzbezeichnung: M${v.Mi}.` }, // TB S. 80
      ohne: { an: 'D', grund: '⌀-Zeichen fehlt', msg: (v) => `Der Schaft ist rund. Das Mass heisst ⌀${v.D}.` }, // NA S. 61
      fehlt: { an: 'ig', gruppe: 'ti', grund: 'Tiefenmass fehlt', msg: (v) => `Die nutzbare Länge des Innengewindes steht nirgends. Es fehlt das Mass ${v.ti}.` }, // TB S. 80
      nahe: { an: 'ti', gruppe: 'ti', grund: 'Zu nahe an der Kante', msg: () => 'Die erste Masslinie braucht mindestens 10 mm Abstand von der Körperkante.' }, // TB S. 77
    },
    tipps: ['Welcher Durchmesser steckt in der Bezeichnung eines Gewindes?', 'Jedes Gewinde braucht zwei Angaben: Bezeichnung und nutzbare Länge.'],
  }),
  fehlerTask({
    id: 'bf7', stufe: 3, title: 'Tolerierte Masse an der Führungsleiste', teil: 'Eine Führungsleiste mit Nut. Die wichtigen Masse sind toleriert.', bild: leiste,
    varianten: [{ a: 18, n: 20, c: 24, H: 32, h: 14, t: 15 }, { a: 17, n: 22, c: 23, H: 34, h: 15, t: 12 }, { a: 19, n: 18, c: 25, H: 31, h: 13, t: 20 }],
    vorrat: {
      abmass: { an: 'n', grund: 'Abmasse sind vertauscht', msg: () => 'Das obere Abmass steht immer oben, das untere unten. Richtig: +0,05 oben, 0 unten.' }, // NA S. 68
      null: { an: 'B', grund: 'Abmass 0 hat Vorzeichen', msg: () => 'Das Abmass 0 schreibt man ohne Vorzeichen: nur 0.' }, // NA S. 68, TB S. 81
      hilfsmass: { an: 'c', grund: 'Hilfsmass hat Toleranz', msg: (v) => `Masse in runden Klammern sind Hilfsmasse. Sie dürfen nie toleriert sein. Richtig: (${v.c}).` }, // NA S. 56
      kette: { an: 'c', grund: 'Masskette ist geschlossen', msg: (v) => `${v.a}, ${v.n} und die Gesamtbreite sind toleriert. Das letzte Mass ergibt sich daraus. Es gehört in Klammern: (${v.c}).` }, // TB S. 78
      mm: { an: 'H', grund: 'Einheit ist zu viel', msg: (v) => `Mass und Abmass sind in mm. Die Einheit schreibt man nicht hin: ${v.H} ±0,1.` }, // NA S. 55
      fehlt: { an: 'nut', grund: 'Tiefenmass fehlt', msg: (v) => `Die Tiefe der Nut steht nirgends. Es fehlt das Mass ${v.h}.` }, // NA S. 55
    },
    tipps: ['Schau zuerst nur die Abmasse an: Reihenfolge und Vorzeichen.', 'Rechne die obere Reihe zusammen. Welches Mass ergibt sich aus den anderen?'],
  }),
  fehlerTask({
    id: 'bf8', stufe: 3, knobel: true, n: 4, title: 'Grundplatte: letzte Kontrolle vor der Abgabe', teil: 'Du kontrollierst die Grundplatte eines Kollegen, bevor sie in die Werkstatt geht.', bild: grundplatte,
    varianten: [{ L: 80, H: 48, a: 18, e: 20, w: 12, x: 61, y: 17, d: 14, R: 13, t: 10 }, { L: 78, H: 50, a: 19, e: 18, w: 13, x: 59, y: 20, d: 11, R: 14, t: 12 }],
    vorrat: {
      rund: { an: 'R', grund: '⌀ statt R am Viertelkreis', msg: (v) => `Die Ecke ist nur ein Viertelkreis. Man gibt den Radius an: R${v.R}.` }, // NA S. 61, TB S. 79
      reihe: { an: 'stapel', grund: 'Kleines Mass liegt aussen', msg: () => 'Das kleine Mass gehört nach innen, das grosse nach aussen. Sonst kreuzen die Hilfslinien die Masslinie.' }, // NA S. 57, Fig. 58/4
      fehlt: { an: 'll', grund: 'Breitenmass fehlt', msg: (v) => `Die Breite des Langlochs steht nirgends. Es fehlt das Mass ${v.w}.` }, // NA S. 55
      lesbar: { an: 'H', grund: 'Zahl falsch herum gedreht', msg: () => 'Masszahlen müssen von unten oder von rechts lesbar sein. Diese liest man von links.' }, // NA S. 60
      kreuz: { an: 'd', grund: 'Linie kreuzt die Zahl', msg: () => 'Die Körperkante läuft durch die Masszahl. Keine Linie darf eine Masszahl kreuzen.' }, // NA S. 60
      hilfe: { an: 'y', grund: 'Hilfslinien fehlen', msg: () => 'Die Masslinie hängt in der Luft. Es ist nicht klar, von wo bis wo das Mass geht.' }, // NA S. 57–58
    },
    tipps: ['Prüfe in dieser Reihenfolge: Alles bemasst? Richtige Zeichen? Gut lesbar? Gut angeordnet?', 'Ein Langloch braucht drei Masse: Lage, Mittenabstand und noch eines.'],
  }),
];
