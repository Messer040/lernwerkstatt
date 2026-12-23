// Bild-Erklärung GPS-Grundsätze I und II (g1–g19): Situation, Grundsatz, Anwendung, naheliegender Irrtum.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, txt } from '../../../core/draw/svg';
import { hinweislinie, indikator } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { E, dazu, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import { spez } from './bilder14405';
import * as G from './bilderGrund';
import * as H from './bilderHuelle';
import { BAENDE, R, bild, bildVon, feld, kreuz, mass, merk, pfeil, quer, regal, ring, strich, wort, zylinder } from './erklaerung-bilder';

/** Hülle (blau gestrichelt) über der krummen Welle aus welleAngabe. */
const huelleUm = (b: Bild): Bild => dazu(b, (s) => s.append(el('rect', { x: 118, y: 81, width: 404, height: 84, fill: 'none', stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '9 6' })));
/** Zahlenstrahl-Lupe um 50: Beschriftung links, Mitte, rechts. */
const lupe = (reihen: [string, string, string][]): Bild => bild(40 + reihen.length * 84, 'Zahlenstrahl um 50, immer feiner', (s) => {
  reihen.forEach(([a, m, b], i) => {
    const y = 50 + i * 84;
    if (i) { line(s, 300, y - 74, 60, y - 12, { stroke: '#b9c3cf' }); line(s, 340, y - 74, 580, y - 12, { stroke: '#b9c3cf' }); }
    line(s, 60, y, 580, y, { 'stroke-width': 2 });
    for (let k = 0; k <= 10; k++) line(s, 60 + k * 52, y - (k % 5 ? 5 : 11), 60 + k * 52, y + (k % 5 ? 5 : 11));
    s.append(el('circle', { cx: 320, cy: y, r: 7, fill: C.V }));
    wort(s, 60, y + 32, a, { fill: C.GRAU }); wort(s, 320, y + 32, m, { fill: C.V, 'font-weight': 700 }); wort(s, 580, y + 32, b, { fill: C.GRAU });
  });
});
/** Keilflanke gross: rauhe Kante mit angepasster Gerade. */
const flanke = (art: 'minimax' | 'beide' | 'gauss'): Bild => bild(220, 'Eine Flanke stark vergrössert', (s) => {
  const f = (x: number) => 12 * Math.sin(x / 31) + 9 * Math.sin(x / 13), P: number[][] = [];
  for (let x = 60; x <= 580; x += 4) P.push([x, 110 - f(x - 60)]);
  const y = P.map((q) => q[1]), o = Math.min(...y), u = Math.max(...y), m = art === 'gauss' ? y.reduce((a, b) => a + b, 0) / y.length : (o + u) / 2;
  s.append(el('polyline', { points: [...P, [580, 190], [60, 190]].map((q) => q.join(',')).join(' '), fill: '#eef2f7', stroke: 'none' }), el('polyline', { points: P.map((q) => q.join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
  line(s, 40, m, 600, m, { stroke: C.R, 'stroke-width': 2.6 });
  const xo = P[y.indexOf(o)][0], xu = P[y.indexOf(u)][0];
  if (art === 'minimax') {
    line(s, 40, o, 600, o, { stroke: C.V, 'stroke-dasharray': '6 5' }); line(s, 40, u, 600, u, { stroke: C.V, 'stroke-dasharray': '6 5' });
    line(s, xo, o, xo, m, { stroke: C.V, 'stroke-width': 4 }); line(s, xu, u, xu, m, { stroke: C.V, 'stroke-width': 4 });
    wort(s, 320, o - 14, 'grösste Abweichung oben = unten', { fill: C.V, 'font-weight': 600 });
  }
  if (art === 'gauss') { for (let i = 2; i < P.length; i += 4) line(s, P[i][0], y[i], P[i][0], m, { stroke: C.V, 'stroke-width': 2.4 }); wort(s, 320, 66, 'alle Abweichungen zählen, im Quadrat', { fill: C.V, 'font-weight': 600 }); }
  wort(s, 320, 178, 'Werkstoff'); wort(s, 320, 212, 'violett = angepasste Gerade', { fill: C.R });
});
/** Keil mit zwei Linien an den Flanken. */
const zweiLinien = (b: Bild): Bild => dazu(b, (s) => {
  const h = Math.tan((16 * Math.PI) / 180), sx = 230 + 110 / h;
  for (const v of [-1, 1]) line(s, 200, 175 + v * (sx - 200) * h, sx, 175, { stroke: C.R, 'stroke-width': 3 });
});
/** Stange warm und kalt. */
const stangen: Bild = bild(210, 'Stahlstange bei zwei Temperaturen', (s) => {
  for (const [y, t, dx, f] of [[44, '20 °C', 0, '#dbe8f6'], [124, '30 °C', 22, '#fde7d9']] as [number, string, number, string][]) {
    G.rect(s, 110, y, 380 + dx, 40, f); wort(s, 300, y + 27, dx ? '100,012 mm' : '100 mm'); wort(s, 58, y + 27, t, { 'font-weight': 700, fill: dx ? C.V : C.L });
  }
  line(s, 490, 88, 490, 186, { stroke: C.L, 'stroke-dasharray': '5 4' });
  pfeil(s, 452, 182, 488, 182, 'V', 2.4); pfeil(s, 552, 182, 514, 182, 'V', 2.4);
  wort(s, 300, 190, 'länger um 0,012 mm', { fill: C.V, 'font-weight': 600 });
});
const mitKopf = (o: Parameters<typeof G.zeichnungsblatt>[0], ...kopf: string[][]): Bild => () => G.zeichnungsblatt({ ...o, blase: undefined, kopf });

export const GRUND: SchrittMap = {
  g1: (p) => {
    const b = bildVon('g1', p);
    return E([
      ['Es geht um den Umfang: Wie viel vom Regelwerk rufst du mit einem einzigen Zeichen auf? Suche das Zeichen im Bild.', b],
      ['Das E im Kreis ist die Hüllbedingung. Dieses Zeichen ist in der Norm für lineare Grössenmasse erklärt.', hebe(b, 'E')],
      ['Stell dir das Regelwerk als Regal vor. Mit dem E ziehst du einen Band heraus: «Grössenmass».', regal([1], 'ISO GPS: viele Normen, ein System')],
      [`Grundsatz des Aufrufens: Ein Teilbereich genügt, und alle Bände gelten mit. Darum stimmt: ${R('g1', p)}.`, merk(regal(BAENDE.map((_, i) => i), 'Ein Band aufgerufen'), 'Das ganze Regelwerk gilt')],
      ['«Nur die Norm dieses einen Modifikators gilt» stimmt nicht. Allein wäre sie lückenhaft: Dass bei 20 °C gemessen wird, steht zum Beispiel bei den Grundsätzen.', regal([0, 1], 'Grössenmass braucht die Grundsätze')],
    ]);
  },
  g2: (p) => {
    const b = bildVon('g2', p);
    return E([
      ['Achte auf zwei Wörter: <b>vertragsrechtlich</b> und <b>zuerst</b>. Kunde und Lieferant müssen dasselbe unter der Zeichnung verstehen.', b],
      ['Das Einzige, was beide in der Hand haben, ist die Zeichnung. Dort muss die Abmachung stehen.', ring(b, 320, 75, 66, 46)],
      ['Der übliche Platz ist beim Schriftfeld. Ein Symbol an einem Mass wäre hier zu wenig. Es braucht einen Satz, den beide Seiten lesen.', feld(() => G.zeichnungsblatt({ teil: 'welle', spez: ['⌀20 h7'] }), [390, 226, 236, 38])],
      [`Du schreibst dort «Tolerierung ISO 8015». Richtig ist also: ${R('g2', p)}.`, hebe(mitKopf({ teil: 'welle', spez: ['⌀20 h7'] }, ['Tolerierung ISO 8015']), 'Tolerierung ISO 8015')],
      ['«Ich zeichne einen Modifikator ein» ist die halbe Wahrheit. Das Zeichen ruft das Regelwerk technisch auf. Im Streitfall ist aber nur der geschriebene Hinweis eindeutig.', mitKopf({ teil: 'welle', spez: ['⌀20 h7', '(E)'] }, ['Tolerierung ISO 8015'])],
    ]);
  },
  g3: () => {
    const b: Bild = () => B.hierarchie(), rang = (n: number): Bild => dazu(feld(b, [130, 20 + (n - 1) * 70, 380, 54]), (s) => {
      ['ISO 8015', 'ISO 1101', 'ISO 8062'].slice(0, n).forEach((t, i) => txt(s, 520, 53 + i * 70, t, { 'font-size': 19, 'font-weight': 700, fill: i === n - 1 ? C.V : C.INK }));
    });
    return E([
      ['Frage dich bei jeder Norm: Gilt sie für <b>alles</b>, für <b>das Eintragen</b> oder nur für <b>ein Verfahren</b>?', b],
      ['ISO 8015 enthält die Grundsätze, zum Beispiel die Unabhängigkeit. Darauf bauen alle anderen auf. Also: <b>Fundamentale GPS-Normen</b>, 1. Stufe.', rang(1)],
      ['ISO 1101 erklärt den Toleranzrahmen für Form, Richtung, Ort und Lauf. Das brauchst du bei jedem Teil. Also: <b>Allgemeine GPS-Normen</b>, 2. Stufe.', rang(2)],
      ['ISO 8062 gibt Toleranzen für Gussstücke. Das ist nur ein Verfahren. Also: <b>Komplementäre GPS-Normen</b>, 3. Stufe.', rang(3)],
      ['Verwechslungsgefahr: ISO 1101 kommt am häufigsten vor. Fundamental ist sie trotzdem nicht, denn sie enthält Eintragungsregeln und keine Grundsätze.', hebe(rang(2), 'ISO 1101')],
    ]);
  },
  g4: (p) => {
    const b = bildVon('g4', p);
    const weg = (n: number): Bild => dazu(b, (s) => { for (let i = 0; i < n; i++) { s.append(el('circle', { cx: 74, cy: 47 + i * 78, r: 15, fill: '#ffd84d', stroke: C.INK, 'stroke-width': 1.6 })); wort(s, 74, 53 + i * 78, 'R', { 'font-weight': 700 }); if (i < n - 1) pfeil(s, 74, 64 + i * 78, 74, 107 + i * 78, 'V'); } });
    return E([
      ['Die Regel R steht ganz oben. Unten steht dazu gar nichts. Zählt Schweigen als «Nein» oder als «gleich wie oben»?', hebe(b, 'R gilt?')],
      ['Die Pfeile zeigen von oben nach unten. In dieser Richtung wird eine Regel weitergegeben: zuerst an die allgemeinen Normen.', weg(2)],
      [`Sie fällt weiter bis zur untersten Stufe, wenn sie niemand aufhält. Also: ${R('g4', p)}.`, tausche(weg(3), ['R gilt?', 'R gilt!'])],
      ['Aufhalten kann sie nur eine <b>ausdrücklich andere</b> Regel weiter unten. Dann gilt dort diese andere Regel.', tausche(kreuz(weg(2), 240, 164, 16, 9), ['zu R: nichts', 'zu R: anders'], ['R gilt?', 'R gilt nicht'])],
      ['«Die komplementäre Norm hat immer Vorrang» stimmt darum nicht. Vorrang hat sie nur, wenn sie zu R wirklich etwas anderes sagt. Hier sagt sie nichts.', hebe(tausche(weg(3), ['R gilt?', 'R gilt!']), 'zu R: nichts')],
    ]);
  },
  g5: (p) => {
    const b = bildVon('g5', p), o = { teil: 'platte' as const, spez: ['⌀12 H7'], benennung: 'Benennung: Platte' };
    return E([
      ['Es gibt zwei Quellen: die Zeichnung und das Gespräch. Welche davon zählt, wenn es Streit gibt?', b],
      ['Lies nur das Blatt. An der Bohrung steht ⌀12 H7, also ein Mass. Ein Rahmen mit Rundheit fehlt.', hebe(b, '⌀12 H7')],
      ['Grundsatz der bestimmenden Zeichnung: Nur was in der Produktspezifikation steht, kann man verlangen. Die Sprechblase gehört nicht dazu.', kreuz(b, 475, 75, 112, 26)],
      [`Der Kunde kann die Rundheit also nicht einfordern: ${R('g5', p)}.`, merk(() => G.zeichnungsblatt(o), 'Rundheit steht nicht da = nicht verlangt')],
      ['So hätte es der Kunde richtig gemacht: Rundheit in den Toleranzrahmen, mit Pfeil auf die Bohrung (Wert als Beispiel).', dazu(() => G.zeichnungsblatt(o), (s) => {
        const g = el('g', { transform: 'translate(330 172) scale(1.12)' }), m = { ym: 189 }; s.append(g); indikator(g, 0, 0, [z('rundheit', '0,01')]); g.querySelectorAll('text').forEach((e) => e.setAttribute('font-size', '17.6')); hinweislinie(s, [[330, m.ym], [253, m.ym], [210.7, 165.4]]);
        s.append(el('rect', { x: 324, y: 166, width: 100, height: 47, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }));
      })],
      ['«Ja, die Funktion der Bohrung verlangt es immer» überzeugt nicht. Welche Funktion wichtig ist, muss die Konstruktion mit einer Angabe ausdrücken.', hebe(b, 'Die Bohrung muss', 'rund sein!')],
    ]);
  },
  g6: (p) => {
    const b = bildVon('g6', p), alles: Bild = dazu(b, (s) => { s.append(el('rect', { x: 46, y: 58, width: 572, height: 204, rx: 10, fill: 'none', stroke: C.R, 'stroke-width': 3, 'stroke-dasharray': '10 6' })); wort(s, 320, 82, 'Datensatz', { fill: C.R, 'font-weight': 700, 'font-size': 20 }); });
    return E([
      ['Original heisst: Dieses Dokument entscheidet, wenn sich zwei widersprechen. Schau, was alles zum Code 3 gehört.', b],
      ['Rechts liegt eine Zeichnung. Sie ist <b>vereinfacht</b>: Ein Teil der Masse fehlt darauf. Allein beschreibt sie das Teil nicht vollständig.', ring(b, 480, 140, 100, 78)],
      ['Die vollständige Geometrie steckt im Modell links. Erst Modell und Zeichnung zusammen sagen alles.', ring(b, 190, 135, 122, 88)],
      [`Beides zusammen ist ein Paket. Darum ist das Original: ${R('g6', p)}.`, alles],
      ['«Die vereinfachte Zeichnung» ist die Gewohnheitsantwort. Sie passt, wenn es nur eine vollständige Zeichnung gibt. Bei Code 3 fehlt ihr die Hälfte.', kreuz(alles, 480, 140, 74, 52)],
    ]);
  },
  g7: (p) => {
    const b = bildVon('g7', p);
    return E([
      ['Zwei Dinge sind gefragt: Auf <b>welche</b> Fläche zeigt der Rahmen? Und <b>wie viel</b> von dieser Fläche ist gemeint?', b],
      ['Folge der Hinweislinie. Die Pfeilspitze berührt den dicken Bund in der Mitte. Nur dieses Geometrieelement ist gemeint.', dazu(b, (s) => s.append(el('rect', { x: 240, y: 81, width: 160, height: 68, fill: '#ffe98a', style: 'mix-blend-mode:multiply', stroke: '#e0b400', 'stroke-width': 3 })))],
      ['Der Pfeil steht an einer Stelle, gilt aber von Kante zu Kante. Ohne Zusatz ist immer die ganze Länge gemeint.', dazu(strich(b, [240, 81, 400, 81], [240, 149, 400, 149]), (s) => mass(s, 240, 172, 400, 172, C.L))],
      ['Die dünnen Zapfen links und rechts sind eigene Geometrieelemente. Für sie sagt der Rahmen nichts.', kreuz(kreuz(b, 185, 115, 30, 18), 455, 115, 30, 18)],
      [`Also gilt die Toleranz: ${R('g7', p)}.`, merk(strich(b, [240, 81, 400, 81], [240, 149, 400, 149]), 'eine Angabe = ein Element, ganz')],
      ['«Für alle Elemente mit gleichem Durchmesser» wäre bequem, stimmt aber nicht. Mehrere Bunde brauchen eine Angabe wie «2×» oder je einen eigenen Rahmen.', hebe(b, '0,02')],
    ]);
  },
  g8: (p: { d: number; z: string }) => {
    const b = bildVon('g8', p), w: Bild = () => G.welleAngabe({ spez: [`⌀${p.d} ±0,05`], ind: [z('zylinderform', p.z)], lp: true });
    const zone = zylinder({ text: 'Zylindrizität: Mantel zwischen zwei Zylindern', farbe: C.V });
    const zone2 = dazu(zone, (s) => { for (const r of [46, 69]) for (const v of [-1, 1]) line(s, 76, 125 + v * r, 564, 125 + v * r, { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '8 5' }); });
    return E([
      [`Auf der Zeichnung stehen zwei Anforderungen an dieselbe Fläche: das Mass ⌀${p.d} ±0,05 und die Zylindrizität ${p.z}.`, b],
      [`Das Mass prüfst du mit zwei gegenüberliegenden Punkten (LP). Jeder Wert muss zwischen ${(p.d - 0.05).toFixed(2).replace('.', ',')} und ${(p.d + 0.05).toFixed(2).replace('.', ',')} mm liegen.`, hebe(w, 'LP')],
      [`Die Zylindrizität fragt etwas anderes. Der ganze Mantel muss zwischen zwei Zylindern mit gleicher Achse liegen, Abstand ${p.z} mm. Wie dick die Welle ist, spielt keine Rolle.`, zone2],
      [`Eine Verbindung bräuchte ein Zeichen, zum Beispiel das E im Kreis. Hier steht keines. Also: ${R('g8', p)}.`, merk(ring(b, 412, 40, 24, 20), 'kein E: Mass für sich, Form für sich')],
      ['«Die Zylindrizität muss in der Masstoleranz liegen» beschreibt die Hüllbedingung. Dann dürfte die Welle an keiner Stelle aus der Hülle mit dem Höchstmass ragen.', zylinder({ r: 16.5, text: 'Hülle mit Höchstmass, nur mit E', farbe: C.L })],
      ['Kontrolle mit einem Beispiel: Zu dünn, aber perfekt rund ist Ausschuss. Mass gut, aber zu unrund ist auch Ausschuss. Beide Prüfungen müssen einzeln bestehen.', mitZeilen(w, ['Prüfung 1: Mass · Prüfung 2: Zylindrizität', 'gut = beide bestanden'])],
    ]);
  },
  g9: (p) => {
    const b = bildVon('g9', p), mitE: Bild = () => G.welleAngabe({ spez: ['⌀20 ±0,05', '(E)'], krumm: true, lp: true });
    return E([
      ['Die Welle ist krumm gezeichnet. Frage: Welche Angabe sorgt dafür, dass das Mass auch die Krümmung begrenzt?', b],
      ['Miss mit zwei Punkten: Beide LP sind gleich gross und gut. Das Mass allein merkt von der Krümmung nichts.', hebe(b, 'LP')],
      ['Standard ist die Unabhängigkeit. Soll sie aufhören, braucht es ein Zeichen direkt am Mass. Es bringt eine Grenze für Mass und Form zugleich.', ring(b, 400, 40, 26, 22)],
      [`Das leistet das E im Kreis, ${R('g9', p)}. Jetzt muss die Welle in eine gerade Hülle mit ⌀20,05 mm passen. Zu krumm heisst: Sie stösst an.`, huelleUm(hebe(mitE, 'E'))],
      ['«Eine enge Formtoleranz am selben Element» begrenzt die Form ebenfalls. Sie bleibt aber eine zweite, getrennte Anforderung. Mass und Form hängen weiter nicht zusammen.', dazu(() => G.welleAngabe({ spez: ['⌀20 ±0,05'], krumm: true, ind: [z('zylinderform', '0,01')] }), (s) => wort(s, 130, 220, 'getrennt', { fill: C.V, 'font-weight': 700 }))],
    ]);
  },
  g10: (p) => E([
    ['Auf dem Blatt steht nur «50». Was ist mit den Stellen hinter dem Komma gemeint?', bildVon('g10', p)],
    ['Vergrössere den Zahlenstrahl. Liegt der gemeinte Punkt irgendwo zwischen 49 und 51 oder genau auf dem Strich?', lupe([['49', '50', '51']])],
    ['Grundsatz der Dezimaldarstellung: Stellen, die nicht dastehen, sind Nullen. Auch in der Vergrösserung liegt der Punkt genau auf dem Strich.', lupe([['49', '50', '51'], ['49,9', '50,0', '50,1'], ['49,99', '50,00', '50,01']])],
    [`Das geht endlos so weiter. Du liest das Mass so: ${R('g10', p)}.`, merk(lupe([['49,99', '50,00', '50,01']]), '50 = 50,000 000 …')],
    ['«Als gerundeter Wert mit freier Stelle» gilt vielleicht im Rechnen. Auf der Zeichnung nicht. Wie viel ein Teil abweichen darf, sagt allein die Toleranz.', kreuz(dazu(lupe([['49,5', '50', '50,5']]), (s) => s.append(el('rect', { x: 60, y: 30, width: 520, height: 40, fill: C.V, opacity: 0.18 }))), 320, 50, 60, 24)],
    ['Probe: ±0,2 ist auch genau ±0,2000. Bei 50 ±0,2 ist das Höchstmass 50,2 mm. Ein Teil mit 50,204 mm liegt darüber und ist Ausschuss.', dazu(lupe([['50,19', '50,20', '50,21']]), (s) => { s.append(el('rect', { x: 60, y: 36, width: 260, height: 28, fill: C.M, opacity: 0.22 })); pfeil(s, 424, 14, 424, 44, 'F', 3); wort(s, 476, 22, '50,204', { fill: C.F, 'font-weight': 700 }); })],
  ]),

  g11: (p) => {
    const b = bildVon('g11', p), lp: Bild = () => G.welleAngabe({ spez: ['⌀30 ±0,02'], lp: true });
    return E([
      ['Ein Spezifikationsoperator sagt, <b>was genau</b> am Durchmesser gemeint ist. Suche zuerst, ob an der Angabe etwas dabeisteht.', b],
      ['Hinter ±0,02 ist der Platz leer. Kein Buchstabe, kein Kreis. Dann gilt der Standard der ISO, auch wenn man ihn nicht sieht.', ring(b, 404, 40, 26, 22)],
      [`Der Standard misst immer von Punkt zu gegenüberliegendem Punkt. Das ist ${R('g11', p)}, Kurzzeichen LP.`, hebe(lp, 'LP')],
      ['Es gilt an jeder Stelle, in jeder Richtung. Jeder einzelne Wert muss zwischen 29,98 und 30,02 mm liegen.', merk(quer({ lp: true, text: ['jedes Punktepaar zählt', 'örtliches Grössenmass'] }), '29,98 mm ≤ LP ≤ 30,02 mm')],
      ['«Die Hüllbedingung» war früher bei Passungen üblich, darum denkt man daran. Heute muss dafür ein E im Kreis dastehen.', hebe(() => G.welleAngabe({ spez: ['⌀30 ±0,02', '(E)'] }), 'E')],
    ]);
  },
  g12: (p) => {
    const b = bildVon('g12', p);
    return E([
      ['Jetzt ist ein Winkel toleriert. Hinter ±1° steht nichts, also gilt der Standard. Überlege: Lässt sich ein Winkel mit zwei Punkten messen?', b],
      ['Nein. Ein Winkel liegt immer zwischen zwei <b>Linien</b>. In jedem Schnitt braucht es auf jeder Flanke eine Gerade.', zweiLinien(b)],
      ['Die echte Flanke ist nie ganz gerade. Man muss festlegen, wie die Gerade in diese Wellen gelegt wird.', flanke('beide')],
      ['Der Standard heisst Minimax: Die grösste Abweichung soll so klein wie möglich sein. Dann ist sie oben und unten gleich gross.', flanke('minimax')],
      [`Zwei Linien und Minimax zusammen ergeben: ${R('g12', p)}.`, merk(zweiLinien(b), 'Winkel: 2 Linien + Minimax')],
      ['«Zwei-Linien-Winkelmass mit kleinsten Quadraten» ist die nächste Verwandte. Dieses Verfahren (Gauss) gibt es auch, aber nur mit eigenem Zeichen an der Angabe.', flanke('gauss')],
    ]);
  },
  g13: (p) => {
    const b = bildVon('g13', p), lp = tausche(() => G.welleAngabe({ spez: ['⌀30 ±0,02'], lp: true, notiz: ['Standard'] }), ['Standard', 'Standard: LP für beide Grenzen']);
    return E([
      ['Die Frage ist: Kommt das E zum Standard <b>dazu</b> oder tritt es <b>an seine Stelle</b>?', hebe(b, 'E')],
      ['Ohne Zeichen gälte der Standard: Das Zweipunktgrössenmass entscheidet am Höchst- und am Mindestmass.', lp],
      ['Ein Standard ist nur für den Fall da, dass nichts angegeben ist. Sobald ein Modifikatorsymbol dasteht, ist er abgelöst.', kreuz(lp, 320, 175, 140, 14)],
      [`Die Antwort: ${R('g13', p)}. Jetzt zählt nur noch, was das E verlangt.`, merk(hebe(b, 'E'), 'Zeichen da: Standard gilt nicht mehr')],
      ['Und was verlangt E? Oben eine Hülle mit dem Höchstmass 30,02 mm. Unten jedes Zweipunktmass mindestens 29,98 mm.', () => H.huelleDeutung({ form: 'tonne', huelle: 'Hülle ⌀30,02', lp: 'jedes LP ≥ 29,98' })],
      ['«Ja, beide gelten gleichzeitig» klingt richtig, weil LP im E vorkommt. Dort ist es aber ein Teil der Hüllbedingung und nur für das Mindestmass zuständig.', hebe(() => H.huelleDeutung({ form: 'tonne', huelle: 'Hülle ⌀30,02', lp: 'jedes LP ≥ 29,98' }), 'jedes LP ≥ 29,98')],
    ]);
  },
  g14: (p) => {
    const b = bildVon('g14', p);
    return E([
      ['Auf dem Thermometer fehlt die Zahl. Überlege zuerst, warum die Temperatur für ein Mass überhaupt wichtig ist.', hebe(b, '? °C')],
      ['Warme Teile dehnen sich aus. Eine Stahlstange von 100 mm wird bei 10 °C mehr um 0,012 mm länger. Das ist bei engen Toleranzen viel.', stangen],
      ['Darum braucht es <b>eine</b> vereinbarte Temperatur für alle Zeichnungen. Ein Teil darf nicht im Winter gut und im Sommer Ausschuss sein.', b],
      [`Festgelegt ist die Referenztemperatur ${R('g14', p)}. Sie gilt, ohne dass sie auf der Zeichnung steht.`, hebe(tausche(b, ['? °C', '20 °C']), '20 °C')],
      ['23 °C gibt es auch, zum Beispiel für Kunststoffteile. Diese Temperatur muss aber eigens angegeben sein. Sie ist nie der Standard.', () => G.zeichnungsblatt({ teil: 'platte', spez: ['⌀8 ±0,1'], benennung: 'Benennung: Deckel', zeilen: ['Prüfen bei 23 °C'] })],
    ]);
  },
  g15: (p) => {
    const b = bildVon('g15', p), o = { teil: 'platte' as const, spez: ['⌀8 ±0,1'], benennung: 'Benennung: Deckel' };
    return E([
      ['Der Wunsch steht nur in der Sprechblase. Vergleiche ihn mit dem, was ohne Angabe gilt.', b],
      ['Ohne Angabe gilt die Referenztemperatur 20 °C. Gewünscht sind 23 °C und eine bestimmte Luftfeuchtigkeit. Das sind <b>zwei</b> Abweichungen vom Standard.', hebe(b, 'Prüfen bei 23 °C ±2 K', 'und 50 % ±10 %')],
      ['Kunststoff nimmt Feuchtigkeit auf und quillt. Dazu dehnt er sich bei Wärme stark aus. Beides ändert die Masse, also gehört beides dazu.', dazu(() => G.zeichnungsblatt(o), (s) => { s.append(el('rect', { x: 60, y: 80, width: 250, height: 140, fill: 'none', stroke: C.V, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' })); pfeil(s, 306, 150, 344, 150, 'V'); txt(s, 352, 144, 'feucht oder warm:', { 'font-size': 18, fill: C.V }); txt(s, 352, 168, 'Teil wird grösser', { 'font-size': 18, fill: C.V }); })],
      [`Grundsatz der Referenzbedingungen: Was vom Standard abweicht, muss auf der Zeichnung stehen. Also ${R('g15', p)}.`, feld(() => G.zeichnungsblatt({ ...o, zeilen: ['Prüfen bei 23 °C ±2 K', 'und 50 % ±10 % Feuchte'] }), [26, 258, 250, 60])],
      ['Kurz geht es mit einem Verweis beim Schriftfeld. In «23/50» stecken 23 °C und 50 % Feuchte, die Klasse 2 enthält ±2 K und ±10 %.', dazu(() => G.zeichnungsblatt(o), (s) => { spez(s, 472, 214, ['Tolerierung ISO 8015', '(AD)'], { fs: 19 }); spez(s, 456, 250, ['ISO 291:23/50-Class 2'], { fs: 19 }); })],
      ['«Nur die Temperatur festlegen, die Feuchtigkeit nicht» reicht nicht. Der Prüfer wüsste nicht, wie feucht das Teil gelagert werden muss.', hebe(() => G.zeichnungsblatt({ ...o, zeilen: ['Prüfen bei 23 °C ±2 K', 'Feuchte: ?'] }), 'Feuchte: ?')],
    ]);
  },
  g16: (p) => {
    const b = bildVon('g16', p);
    const frei: Bild = bild(230, 'Blech im freien Zustand', (s) => {
      G.rect(s, 90, 110, 460, 8); line(s, 60, 114, 580, 114, { stroke: C.M, 'stroke-dasharray': '10 6' });
      wort(s, 320, 80, 'gedacht: unendlich steif', { fill: C.M, 'font-weight': 600 }); wort(s, 320, 160, 'keine Kraft, keine Auflage, kein Eigengewicht', { fill: C.GRAU });
    });
    return E([
      ['Das Blech hängt durch. Gehört diese Durchbiegung zum Teil, oder kommt sie nur vom Auflegen?', b],
      ['Sie kommt vom Eigengewicht. Dreht man das Blech hochkant, ist die Biegung weg. Sie ist also kein Fertigungsfehler.', hebe(b, 'Eigengewicht')],
      ['Grundsatz des starren Werkstückes: Du denkst dir das Teil unendlich steif. Schwerkraft und Spannkräfte zählen nicht.', frei],
      [`Ohne Angabe gilt die Spezifikation also ${R('g16', p)}.`, merk(frei, 'Standard = freier Zustand')],
      ['«Für das Blech im üblichen Prüfaufbau» stimmt nicht. Was üblich ist, weiss niemand genau. Zwei Prüfer bekämen zwei Resultate.', kreuz(b, 320, 140, 60, 40)],
      ['Beim dünnen Blech ist der freie Zustand kaum prüfbar. Darum muss die Konstruktion die Einspannung angeben: Wo wird gespannt und wie stark?', () => G.blech(true)],
    ]);
  },
  g17: (p) => {
    const b = bildVon('g17', p);
    const zwei = (mitte?: string): Bild => bild(200, 'Spezifikation und Prüfung', (s) => {
      G.kasten(s, 16, 40, 230, 80, ['Spezifikation', 'was gilt'], { fett: true }); G.kasten(s, 394, 40, 230, 80, ['Verifikation', 'wie geprüft wird'], { fill: '#f2f4f7', fett: true });
      pfeil(s, 252, 80, 386, 80, 'L');
      wort(s, 320, 66, 'bildet nach', { fill: C.L, 'font-size': 17 });
      if (mitte) { line(s, 246, 140, 394, 140, { stroke: C.V, 'stroke-width': 3 }); line(s, 246, 130, 246, 150, { stroke: C.V, 'stroke-width': 3 }); line(s, 394, 130, 394, 150, { stroke: C.V, 'stroke-width': 3 }); wort(s, 320, 176, mitte, { fill: C.V, 'font-weight': 700 }); }
    });
    return E([
      ['Zwei Prüfmittel für dieselbe Welle. Beide sind erlaubt. Warum legt sich die Zeichnung nicht fest?', b],
      [`Die Zeichnung sagt nur, <b>was</b> gelten muss. Wie man das nachweist, ist eine andere Frage. Grund: ${R('g17', p, 0)}. Das ist der Grundsatz der Dualität.`, zwei()],
      ['«Jedes Messgerät liefert dasselbe Resultat» stimmt nicht. Der Messschieber berührt zwei Punkte, der Lehrring den ganzen Mantel. Sie sehen Verschiedenes.', hebe(b, 'berührt an 2 Punkten', 'über die ganze Länge')],
      ['Kein Verfahren bildet die Spezifikation perfekt nach. Es bleibt eine Lücke zwischen «was gilt» und «was geprüft wurde».', zwei('Lücke')],
      [`Diese Lücke entsteht durch die gewählte <b>Methode</b>. Darum heisst sie ${R('g17', p, 1)}. Sie ist ein Teil der Messunsicherheit.`, zwei('Methodenunsicherheit')],
      ['«Fertigungstoleranz» passt nicht: Sie gehört zum Teil und steht auf der Zeichnung. Die Lücke entsteht erst beim Prüfen.', hebe(zwei('Methodenunsicherheit'), 'Methodenunsicherheit')],
    ]);
  },
  g18: (p) => {
    const b = bildVon('g18', p);
    return E([
      ['Zwei Personen, zwei Arbeiten. Grundregel: Jeder steht für die Unsicherheit gerade, die er selber verursacht.', b],
      ['Eine Spezifikation ist mehrdeutig, wenn man sie auf zwei Arten lesen kann. Das entsteht beim <b>Zeichnen</b>, lange vor dem Fertigen.', ring(b, 320, 75, 66, 46)],
      [`Wer zeichnet und spezifiziert? Das steht links. Für die Mehrdeutigkeit ist verantwortlich: ${R('g18', p, 0)}.`, hebe(b, 'Konstruktion', 'Spezifikation')],
      ['«Die Fertigung» ist bequem, aber falsch. Sie setzt nur um, was dasteht. Unklare Angaben kann sie nicht verbessern.', merk(hebe(b, 'Konstruktion'), 'unklare Zeichnung: Konstruktion')],
      [`Die Messunsicherheit entsteht erst beim <b>Messen</b>. Verantwortlich ist ${R('g18', p, 1)}.`, ring(hebe(b, 'Prüfende Partei', 'Nachweis'), 450, 66, 38, 50)],
      ['«Immer der Lieferant» stimmt nicht. Prüft der Kunde beim Wareneingang und reklamiert, führt er den Nachweis. Dann ist es seine Messunsicherheit.', merk(tausche(b, ['Prüfende Partei', 'Kunde prüft']), 'Wer misst, steht für die Messung gerade')],
    ]);
  },
  g19: (p) => {
    const b = bildVon('g19', p);
    const band = (n: 0 | 1 | 2): Bild => bild(230, 'Zwei Toleranzen für das Mass 100', (s) => {
      const X = (v: number) => 320 + v * 120;
      line(s, 40, 170, 600, 170, { 'stroke-width': 2 });
      for (const [v, t] of [[-2, '98'], [0, '100'], [2, '102']] as [number, string][]) { line(s, X(v), 162, X(v), 178); wort(s, X(v), 204, t, { fill: C.L }); }
      const bal = (y: number, a: number, t: string, f: string, an: boolean) => { s.append(el('rect', { x: X(-a), y, width: a * 240, height: 30, fill: an ? '#ffe98a' : f, stroke: C.INK, 'stroke-width': 1.4 })); if (a > 1) wort(s, 320, y + 21, t); else txt(s, X(a) + 12, y + 21, t, { 'font-size': 18 }); };
      bal(34, 0.3, 'ISO 2768-m: ±0,3', '#dbe8f6', false); bal(96, 2, 'ISO 13920-B: ±2', '#dbe8f6', n > 0);
      if (n === 2) { s.append(el('circle', { cx: X(1.2), cy: 170, r: 8, fill: C.M })); wort(s, X(1.2), 150, '101,2', { fill: C.M, 'font-weight': 700 }); }
    });
    return E([
      ['Beide Zeilen wollen für dieselben Masse gelten. Nirgends steht, welche für welche Masse gedacht ist.', hebe(b, 'Allgemeintoleranzen ISO 2768-m', 'Allgemeintoleranzen ISO 13920-B')],
      ['Nimm ein Mass 100 mm ohne eigene Toleranz. ISO 2768-m erlaubt ±0,3 mm. ISO 13920-B (Schweissteile) erlaubt ±2 mm. Das ist ein Widerspruch.', band(0)],
      ['Die Zeichnung ist mehrdeutig, und das hat die Konstruktion verursacht. Der Nachteil darf nicht den Hersteller treffen.', hebe(b, 'Benennung: Konsole')],
      [`Darum reicht die weitere Grenze: ${R('g19', p)}. Hier ist das ±2 mm.`, band(1)],
      ['«Beide müssen gleichzeitig gelten» hiesse: Die engere gewinnt immer. Dann wäre die zweite Zeile sinnlos. Die Norm entscheidet anders.', kreuz(band(1), 320, 49, 54, 18)],
      ['Probe: Ein Teil misst 101,2 mm. Nach ±0,3 wäre es Ausschuss, nach ±2 ist es gut. Es muss angenommen werden.', band(2)],
    ]);
  },
};
