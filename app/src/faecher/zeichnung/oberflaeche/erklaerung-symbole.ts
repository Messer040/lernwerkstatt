// Bild-Erklärung Karte «Symbole lesen»: ob1, ob4, ob5, ob6, ob16, ob22, ob23, ob30.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, hebe, mitZeilen } from '../../../core/schritte';
import { feld, nr, paar, ring, strich } from '../bemassung/erklaerung-bilder';
import * as B from './bilder';
import { C, antworten, aufgabe, bild, dazu, el, fraesen, frei, gruppe, kante, linie, mittig, orange, rillen, sym, symbolRillen, symbolUnd, walzen, wort, zacken, type Bild, type S } from './erklaerung-bilder';

const LEER: B.Angaben = { ra: '', ra2: '', verf: '', rille: '', zugabe: '' };
const VIER = [[110, 140], [410, 140], [110, 320], [410, 320]];
const symFeld = (b: Bild, ...i: number[]) => feld(b, ...i.map((n): [number, number, number, number] => [VIER[n][0] - 36, VIER[n][1] - 100, 210, 160]));

/** Zeichen an Position d in Worten. */
const RILLE_WARUM: Record<string, string> = {
  '⊥': 'Rechtwinklig zur Projektionsebene heisst: Das Zeichen steht auch rechtwinklig.',
  '=': 'Parallel zur Projektionsebene heisst: zwei parallele Striche.',
  X: 'Gekreuzte Rillen heissen: Auch das Zeichen ist gekreuzt.',
};

// ---------- Rundum: Profilstab räumlich ----------
const profilRaum: Bild = bild(300, 'Profilstab räumlich: Flächen der Kontur gelb', (s) => {
  const q = (p: number[][], f: string) => s.append(el('polygon', { points: p.map((a) => a.join(',')).join(' '), fill: f, stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  const t = (x: number, y: number) => [x + 90, y - 56];
  const flach = (x1: number, y1: number, x2: number, y2: number) => q([[x1, y1], [x2, y2], t(x2, y2), t(x1, y1)], '#ffe98a');
  flach(80, 80, 230, 80); flach(230, 80, 230, 180); flach(230, 180, 400, 180); flach(400, 180, 400, 250);
  q([[80, 250], [400, 250], [400, 180], [230, 180], [230, 80], [80, 80]], '#e3e6ea');
  wort(s, 96, 220, 'Vorderseite: nicht dabei');
  wort(s, 350, 40, 'gelb: Kontur'); wort(s, 350, 64, '(links und unten verdeckt)');
});

// ---------- Rillenrichtung je nach Ansicht ----------
type R3 = 'waagrecht' | 'senkrecht' | 'kreuz';
const blick = (r: R3, von: 'vorn' | 'links', z?: [string, string]): Bild => dazu(() => B.rillenAnsichten(r, z), (s) => {
  if (von === 'vorn') { orange(s, 190, 398, 190, 370); wort(s, 206, 390, 'Blick von vorn', { fill: C.V }); s.append(el('line', { x1: 50, y1: 366, x2: 310, y2: 366, stroke: '#e0b400', 'stroke-width': 7, opacity: 0.8 })); }
  else { orange(s, 12, 300, 42, 300); wort(s, 30, 290, 'Blick von links', { fill: C.V, transform: 'rotate(-90 30 290)' }); s.append(el('line', { x1: 50, y1: 206, x2: 50, y2: 366, stroke: '#e0b400', 'stroke-width': 7, opacity: 0.8 })); }
});
const kantenBild = (zick: boolean) => (s: S) => {
  s.append(el('path', { d: zick ? `${zacken(30, 274, 60, 9, 24.4)} V130 H30 Z` : 'M30,60 H274 V130 H30 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }));
  mittig(s, 152, 104, zick ? 'Zacken: ⊥' : 'glatte Kante: =', { fill: C.INK });
};

// ---------- Funktion (Reihenfolge wie FUNKTION in vertieft.ts) ----------
const FUNK: { wort: string; lies: string; art: string; b: Bild }[] = [
  { wort: 'gekreuzte Rillen (X), gehont', lies: 'Das Schlüsselwort ist «gekreuzte Spuren». Die Rillen halten das Öl fest, wenn der Kolben gleitet.', art: 'Gekreuzte Spuren entstehen beim Honen. Honen trägt Material ab, also Querstrich. Das Zeichen für gekreuzt ist X.', b: bild(180, 'Laufbahn mit gekreuzten Rillen', (s) => { rillen(s, 200, 95, 'X', 280, 120); wort(s, 370, 80, 'Öl bleibt in den'); wort(s, 370, 104, 'gekreuzten Spuren'); }) },
  { wort: 'Rillen zentrisch zur Mitte (C), gedreht', lies: 'Eine Rille von innen nach aussen wäre ein kleiner Kanal. Dort läuft das Öl aus. Die Rillen müssen also im Kreis laufen.', art: 'Kreise um die Mitte entstehen beim Plandrehen. Das trägt Material ab, also Querstrich. Das Zeichen für zentrisch ist C.', b: bild(180, 'Dichtfläche mit kreisförmigen Rillen', (s) => { rillen(s, 160, 92, 'C', 150, 150); wort(s, 280, 80, 'Jede Rille ist in sich'); wort(s, 280, 104, 'geschlossen: dicht'); }) },
  { wort: 'Kreis, kein Materialabtrag', lies: 'Die Fläche «bleibt, wie sie aus der Form kommt». Niemand bearbeitet sie nach. Es darf kein Material weg.', art: 'Kein Materialabtrag heisst: Kreis im Symbol. Eine Rauheit ist nicht verlangt, darum steht kein Ra-Wert.', b: bild(180, 'Gussgehäuse roh', (s) => { s.append(el('path', { d: 'M60,150 V70 Q62,50 82,50 H130 Q140,24 170,24 H230 Q256,24 262,50 H310 Q330,50 330,70 V150 Z', fill: '#e3e6ea', stroke: C.INK, 'stroke-width': 2.6 })); wort(s, 360, 90, 'Gusshaut bleibt'); }) },
  { wort: 'offenes Grundsymbol', lies: '«Der Betrieb wählt das Verfahren» ist das Schlüsselwort. Verlangt ist nur ein Höchstwert für Ra.', art: 'Verfahren frei heisst: kein Querstrich und kein Kreis. Der Ra-Wert 12,5 steht unter dem Strich.', b: bild(180, 'Verfahren frei', (s) => gruppe(s, 30, 10, frei)) },
];

export const SYMBOLE: SchrittMap = {
  ob1: (p) => {
    const a = antworten('ob1', p), b: Bild = () => B.grundsymbole();
    return E([
      ['Der Haken ist bei allen drei Symbolen gleich. Schau nur in den Winkel hinein. Der Zusatz dort sagt, was mit dem Material geschieht.', [130, 320, 510].reduce((q: Bild, x) => ring(q, x, 97, 32, 28), b)],
      [`a) Der Querstrich macht den Winkel zu einem Dreieck. Merke dir: Strich = Schneide. Material wird abgetragen, es entstehen Späne. Also: ${a[0]}.`, symbolUnd({ art: 'spanend' }, fraesen)],
      [`b) Der Kreis ist wie ein Schutzring um die Fläche. Hier darf nichts weg. Die Fläche bleibt, wie sie geliefert wird, oder sie wird spanlos geformt. Also: ${a[1]}.`, symbolUnd({ art: 'spanlos' }, walzen)],
      [`c) Symbol 3 hat keinen Zusatz. Ohne Zusatz gibt es keine Vorschrift. Die Werkstatt wählt selbst: ${a[2]}. Poliert wäre ein Verfahren, das müsste als Wort dabeistehen.`, symbolUnd({ art: 'frei' }, frei)],
      [`d) Frag bei jedem Verfahren: Gibt es Späne? Fräsen, Schleifen und Drehen machen Späne. Walzen drückt das Material nur. Zu Symbol 2 passt darum ${a[3]}.`, paar({ t: 'Fräsen: Späne', gut: false, z: fraesen }, { t: 'Walzen: keine', gut: true, z: walzen }, 170)],
      [`e) Das Blech bleibt, wie es geliefert wird. Also darf nichts weg: ${a[4]}. Das offene Grundsymbol passt nicht. Dort dürfte die Werkstatt die Fläche doch noch fräsen.`, feld(b, [270, 30, 104, 135])],
    ]);
  },
  ob4: (p) => {
    const a = antworten('ob4', p), b: Bild = () => B.symbolLesen();
    return E([
      ['Der waagrechte Strich und das Dreieck teilen das Symbol in Plätze. Jeder Platz hat eine feste Bedeutung. Du musst also nur schauen, <b>wo</b> etwas steht.', strich(b, [301, 132, 477, 132])],
      ['a) Direkt unter dem Strich steht die wichtigste Angabe: Kenngrösse und Zahl. Hier ist es Ra, der Zahlenwert ist <b>3,2 µm</b>. Ra steht immer in µm.', hebe(nr(b, 'a'), /^Ra/)],
      [`b) Eine Zeile tiefer steht Rz 16. Rz ist ein anderes Kurzzeichen als Ra. Also ist es ${a[1]}. Ein Mindestwert für Ra müsste auch mit «Ra» beginnen.`, hebe(nr(b, 'b'), /^Rz/)],
      [`c) Über dem Strich stehen Wörter. Sie sagen, wie die Fläche entsteht: ${a[2]}. Der Werkstoff steht dagegen im Schriftfeld.`, hebe(nr(b, 'c'), 'gefräst')],
      [`d) Rechts neben dem Dreieck steht ein Zeichen. Es zeigt ${a[3]}. Das gleiche Zeichen im Toleranzrahmen heisst Rechtwinkligkeit. Hier gibt es aber keinen Rahmen.`, hebe(nr(b, 'd'), '⊥')],
      [`e) Links vom Dreieck steht eine Zahl allein. Es ist ${a[4]}: So viel bleibt vor dem Bearbeiten stehen.`, hebe(nr(b, 'e'), '0,25')],
      ['Kontrolle der Einheit: 0,25 µm wären viel dünner als die Rauheit von 3,2 µm. So wenig kann man nicht wegfräsen. 0,25 mm sind sinnvoll.', bild(210, 'Zugabe 0,25 mm über der fertigen Fläche', (s) => {
        s.append(el('rect', { x: 60, y: 50, width: 330, height: 60, fill: '#f8d9c4', stroke: C.V, 'stroke-dasharray': '6 4' }));
        kante(s, 'M60,110 H390 V190 H60 Z');
        linie(s, 420, 50, 420, 110, 1.2, { 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` });
        wort(s, 434, 86, '0,25 mm = 250 µm', { fill: C.L }); mittig(s, 225, 87, 'Zugabe', { fill: C.V }); mittig(s, 225, 156, 'fertig: Ra 3,2 µm', { fill: C.INK });
      })],
    ]);
  },
  ob5: (p) => {
    const a = antworten('ob5', p), b: Bild = () => B.rillen(), f = (...i: number[]) => feld(b, ...i.map((n): [number, number, number, number] => [62 + (n % 3) * 210, 14 + Math.floor(n / 3) * 140, 130, 124]));
    return E([
      ['Alle sechs Symbole verlangen Materialabtrag. Verschieden ist nur das Zeichen rechts vom Dreieck. Stell dir die Fläche von oben vor: Wie laufen die Rillen?', b],
      [`a) Das Zeichen = besteht aus zwei parallelen Strichen. Es heisst ${a[0]}. «Projektionsebene» ist die Ebene der Ansicht, in der das Symbol steht. Rechtwinklig dazu wäre ⊥.`, symbolRillen('=', 'waag', 'Rillen parallel|zur Ansicht')],
      [`b) Bei X ist das Zeichen selbst ein Bild der Rillen: ${a[1]}. So sieht eine gehonte Laufbahn aus. Bei M sind es dagegen mehr als zwei Richtungen.`, symbolRillen('X', 'X', 'gekreuzt,|z. B. Honen')],
      [`c) C ist fast ein Kreis. Die Rillen laufen wie Jahrringe um die Mitte: ${a[2]}. Das entsteht beim Plandrehen.`, symbolRillen('C', 'C', 'Kreise, z. B.|Plandrehen')],
      ['Verwechsle C nicht mit R. Bei R laufen die Rillen wie Speichen eines Rads zur Mitte. R steht für radial.', symbolRillen('R', 'R', 'Speichen,|radial')],
      [`d) M steht für «mehrfach», nicht für Mitte oder Messen. Die Rillen haben ${a[3]}, also mehr als zwei.`, symbolRillen('M', 'M', 'viele|Richtungen')],
      ['Merke den Unterschied: = und ⊥ wechseln mit der Ansicht. Steht das Symbol in der Seitenansicht, kann aus = ein ⊥ werden. X bleibt X, denn die Rillen liegen auch dort schräg. M, C und R bleiben ebenfalls gleich.', f(0, 1)],
    ]);
  },
  ob6: (p) => {
    const n = p.fall as number, b: Bild = () => B.vierSymbole(), L = 'ABCD'[n];
    const art = ['Im Text steht «spanend». Das heisst Querstrich. Einen Querstrich haben die Symbole A und D. B (Kreis) und C (offen) fallen weg.', 'Im Text steht «spanlos». Material darf nicht weg. Das heisst Kreis. Einen Kreis hat nur ein Symbol.', 'Im Text steht «Verfahren beliebig». Dann darf im Winkel nichts stehen: kein Querstrich, kein Kreis.', 'Im Text steht «spanend». Das heisst Querstrich. Einen Querstrich haben die Symbole A und D. B (Kreis) und C (offen) fallen weg.'][n];
    const wert = ['«Höchstens» ist nur eine Grenze. Dafür reicht ein einziger Wert. D hat zwei Werte, also bleibt A.', '«Höchstens 3,2» ist eine Grenze. B hat genau einen Wert, Ra 3,2. Das passt.', '«Höchstens 3,2» ist eine Grenze. C hat genau einen Wert, Ra 3,2. Das passt.', '«Zwischen 0,8 und 3,2» sind zwei Grenzen. Das Symbol braucht zwei Werte: oben den Höchstwert, unten den Mindestwert. Das hat nur D.'][n];
    const gegen = ['Gegenprobe mit D: Dort wäre eine Fläche mit Ra 0,4 schon Ausschuss, weil sie zu glatt ist. Das verlangt der Text nicht.', 'Gegenprobe mit C: Offen heisst frei. Die Werkstatt dürfte dann auch fräsen. Der Text verbietet das.', 'Gegenprobe mit A: Der Querstrich verbietet zum Beispiel Walzen. Der Text lässt aber jedes Verfahren zu.', 'Gegenprobe mit A: Dort wäre auch Ra 0,4 gut. Der Text will aber mindestens Ra 0,8.'][n];
    return E([
      ['Zerlege die Beschreibung in zwei Fragen. Erstens: Darf oder muss Material weg? Zweitens: Wie viele Grenzen hat der Ra-Wert?', b],
      [`Frage 1: ${art}`, n === 0 || n === 3 ? symFeld(b, 0, 3) : symFeld(b, n)],
      [`Frage 2: ${wert} Gesucht ist also <b>Symbol ${L}</b>.`, symFeld(b, n)],
      [gegen, symFeld(b, [3, 2, 0, 0][n])],
    ]);
  },
  ob16: (p) => {
    const a = antworten('ob16', p), b: Bild = () => B.ringsum();
    const rund = (rundum: boolean) => (s: S) => { sym(s, 90, 130, 'Ra 3,2', { k: 8, fs: 27, w: 13, ...(rundum ? { rund: true } : { art: 'spanlos' }) }); };
    return E([
      ['Schau dir das Symbol genau an. Der kleine Kreis sitzt an der Ecke, nicht im Dreieck. Der Ort des Kreises entscheidet über die Bedeutung.', ring(b, 396, 28, 26, 25)],
      [`a) Ein Kreis im Dreieck verbietet den Materialabtrag. Ein Kreis an der Ecke heisst «einmal rundherum»: ${a[0]}.`, paar({ t: 'Kreis im Dreieck', gut: false, z: rund(false) }, { t: 'Kreis an der Ecke', gut: true, z: rund(true) }, 160)],
      ['b) Fahr die Kontur mit dem Finger nach. Der Pfeil zeigt nur auf Fläche 3, gemeint ist aber die ganze gelbe Linie.', dazu(b, (s) => s.append(el('polygon', { points: '80,250 400,250 400,180 230,180 230,80 80,80', fill: 'none', stroke: '#e0b400', 'stroke-width': 7, opacity: 0.75 })))],
      ['b) Jede gerade Linie der Kontur ist eine Fläche des Stabs. Du zählst 1 bis 6. Ra 3,2 gilt also für <b>6 Flächen</b>.', mitZeilen(nr(b, 1, 2, 3, 4, 5, 6), ['Anzahl Linien = Anzahl Flächen = 6'], { resultat: true })],
      [`c) Räumlich siehst du es besser. Die Vorderseite liegt in der Zeichenebene. Sie hat keine Linie auf der Kontur. Gleiches gilt für die Rückseite. Also: ${a[2]}.`, profilRaum],
      ['Kontrolle: Zähle die Ecken. Eine geschlossene Kontur hat gleich viele Ecken wie Linien. Es sind auch 6 Ecken.', dazu(b, (s) => [[80, 250], [400, 250], [400, 180], [230, 180], [230, 80], [80, 80]].forEach(([cx, cy]) => s.append(el('circle', { cx, cy, r: 8, fill: '#ffd84d', stroke: C.INK, 'stroke-width': 1.6 }))))],
    ]);
  },
  ob22: (p) => {
    const w = antworten('ob22', p).map((t) => t.replace(/<\/?b>/g, '')), [ra, ra2, verf, rille, zugabe] = w;
    const b = (o: Partial<B.Angaben>): Bild => () => B.symbolLesen({ ...LEER, ...o });
    return E([
      ['Im Text stehen fünf Angaben durcheinander. Such sie einzeln heraus und leg jede an ihren festen Platz. Die Plätze a bis e sind immer gleich.', b({})],
      [`Welches Grundsymbol? Es wird ${verf}. Dabei fällt Material weg. Darum bekommt das Symbol den Querstrich.`, strich(b({}), [227, 180, 273, 180])],
      [`a) Die Hauptangabe ist der Ra-Wert. Sie kommt direkt unter den Strich: <b>${ra}</b>. «Höchstens» schreibt man nicht, ein einzelner Wert ist immer der Höchstwert.`, hebe(nr(b({ ra }), 'a'), /^Ra/)],
      [`b) «Dazu …» ist die zweite Kenngrösse. Sie kommt eine Zeile tiefer: <b>${ra2}</b>.`, hebe(nr(b({ ra, ra2 }), 'b'), /^Rz/)],
      [`c) Das Verfahren ist ein Wort. Wörter stehen über dem Strich: <b>${verf}</b>.`, hebe(nr(b({ ra, ra2, verf }), 'c'), verf)],
      [`d) Rechts neben das Dreieck gehört die Rillenrichtung. ${RILLE_WARUM[rille]} Also <b>${rille}</b>.`, hebe(nr(b({ ra, ra2, verf, rille }), 'd'), rille)],
      [`e) Die Zugabe steht links vom Dreieck: <b>${zugabe}</b>. Sie ist in mm. Die Einheit schreibt man nicht dazu.`, hebe(nr(b({ ra, ra2, verf, rille, zugabe }), 'e'), zugabe)],
      [`Kontrolle: Lies das fertige Symbol laut und vergleiche mit dem Text. «${zugabe} mm stehen lassen, ${verf}, ${ra} µm und ${ra2} µm, Rillen ${rille}.» Alle fünf Angaben sind da.`, b({ ra, ra2, verf, rille, zugabe })],
    ]);
  },
  ob23: (p) => {
    const r = p.r as R3, a = antworten('ob23', p), z = a.map((t) => t.replace(/<\/?b>/g, '')), w = r === 'waagrecht';
    const start: [string, Bild] = ['Das Zeichen kann davon abhängen, von wo du auf die Platte schaust. Die Draufsicht zeigt die Rillen. Merk dir für beide Symbole zuerst die Blickrichtung.', () => B.rillenAnsichten(r)];
    if (r === 'kreuz') return E([
      start,
      [`a) Von vorn: Die Rillen laufen weder parallel zur gelben Kante noch rechtwinklig dazu. Sie liegen schräg und kreuzen sich. Das Zeichen ist ${a[0]}.`, blick(r, 'vorn', [z[0], '?'])],
      [`b) Von links ist es gleich. Schräg gekreuzt bleibt schräg gekreuzt. Auch hier steht ${a[1]}.`, blick(r, 'links', [z[0], z[1]])],
      ['M passt nicht. M heisst mehrfache Richtungen, also mehr als zwei. Hier siehst du aber genau zwei Richtungen.', paar({ t: 'X: 2 Richtungen', gut: true, z: (s) => rillen(s, 152, 80, 'X', 220, 120) }, { t: 'M: viele', gut: false, z: (s) => rillen(s, 152, 80, 'M', 220, 120) }, 160)],
      [`c) Das Werkzeug dreht sich und fährt gleichzeitig hin und her. So entstehen gekreuzte Spuren: ${a[2]}. Beim Drehen laufen alle Rillen in eine Richtung oder im Kreis.`, bild(180, 'Honen: drehen und Hub zugleich', (s) => { rillen(s, 180, 92, 'X', 240, 130); orange(s, 340, 140, 340, 44); orange(s, 340, 60, 340, 146); wort(s, 356, 80, 'Hub', { fill: C.V }); orange(s, 420, 120, 540, 120); wort(s, 420, 108, 'Drehung', { fill: C.V }); })],
    ]);
    const zPar = 'Die Rillen laufen in die gleiche Richtung wie die gelbe Kante. Sie sind parallel zur Projektionsebene', zSen = 'Die Rillen laufen auf dich zu. Sie stehen rechtwinklig zur Projektionsebene';
    return E([
      start,
      [`a) Schau von vorn. Die gelbe Kante siehst du dann von links nach rechts. ${w ? zPar : zSen}. Das Zeichen ist ${a[0]}.`, blick(r, 'vorn', [z[0], '?'])],
      [`b) Jetzt schau von links. Die gelbe Kante läuft in der Draufsicht von oben nach unten. ${w ? zSen : zPar}. Das Zeichen ist ${a[1]}.`, blick(r, 'links', [z[0], z[1]])],
      ['X und M passen nicht. Hier laufen alle Rillen in eine einzige Richtung. Nichts kreuzt sich.', () => B.rillenAnsichten(r, [z[0], z[1]])],
      [`c) Der Taster muss über Berg und Tal fahren. Das geht nur quer zu den Rillen: ${a[2]}. Längs in einer Rille misst er fast nichts.`, dazu(() => B.rillenAnsichten(r, [z[0], z[1]]), (s) => { if (w) orange(s, 180, 216, 180, 350, 4); else orange(s, 64, 286, 290, 286, 4); wort(s, 334, 320, w ? 'Taster: von oben' : 'Taster: von links', { fill: C.V }); wort(s, 334, 344, w ? 'nach unten' : 'nach rechts', { fill: C.V }); })],
      ['Kontrolle: Stell dir die Oberkante stark vergrössert vor. Dort, wo du Zacken siehst, laufen die Rillen auf dich zu. Dort gehört ⊥ hin.', paar({ t: w ? 'von vorn (1)' : 'von vorn (1)', z: kantenBild(!w) }, { t: 'von links (2)', z: kantenBild(w) }, 150)],
    ]);
  },
  ob30: (p) => {
    const b: Bild = () => aufgabe('ob30').draw!(p), pos = (f: number) => (p.o as number[]).indexOf(f), L = (f: number) => 'ABCD'[pos(f)];
    const f = (...i: number[]) => feld(b, ...i.map((n): [number, number, number, number] => [64 + (n % 2) * 310, 22 + Math.floor(n / 2) * 190, 236, 170]));
    const [x, y] = [p.a, p.b] as number[], rest = [0, 1, 2, 3].filter((i) => i !== x && i !== y);
    return E([
      ['Lies zuerst, was die Fläche im Betrieb tun muss. Daraus folgt: Muss Material weg? Und wie sollen die Rillen liegen? Erst dann suchst du das Symbol.', b],
      [`Fläche 1: ${FUNK[x].lies}`, FUNK[x].b],
      [`Fläche 1: ${FUNK[x].art} Das ist <b>Symbol ${L(x)}</b>.`, f(pos(x))],
      [`Fläche 2: ${FUNK[y].lies}`, FUNK[y].b],
      [`Fläche 2: ${FUNK[y].art} Das ist <b>Symbol ${L(y)}</b>.`, f(pos(y))],
      [`Kontrolle: Übrig bleiben ${L(rest[0])} (${FUNK[rest[0]].wort}) und ${L(rest[1])} (${FUNK[rest[1]].wort}). Beides verlangt keine der zwei Flächen.`, f(pos(rest[0]), pos(rest[1]))],
    ]);
  },
};
