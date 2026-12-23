// Bild-Erklärung Karten «Eintragen» (fz3, fz4, fz11, fz12) und «Zone» (fz7, fz8, fz14).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, mitZeilen, type Bild } from '../../../core/schritte';
import { band, bild, blattBild, C, eintrag, el, inZone, kante, lageRegel, linie, lm, messuhr, mittellinie, nurBlatt, nurZone, paar, punkt, ref, rf, rm, ROT, senkrecht, winkel90, wo } from './erklaerung-bilder';

const nut = (dreh = false): Bild => bild(335, 'Nut von vorn mit Zone', (s) => {
  s.append(el('path', { d: 'M254,122 V60 H386 V122 A110 110 0 1 1 254,122', fill: '#fff', stroke: C.INK, 'stroke-width': 2.6, transform: dreh ? 'translate(16 0)' : '' }));
  band(s, 308, 34, 24, 200); mittellinie(s, 320, 20, 320, 330);
  punkt(s, 320, 210, C.M, 7); wo(s, 338, 246, 'A', C.M); wo(s, 420, 80, dreh ? 'Mitte neben der Zone' : 'Zone 0,05', dreh ? ROT : C.V);
  const x = dreh ? 340 : 324; linie(s, x, 46, x, 150, 4, { stroke: C.R, 'stroke-dasharray': '24 4 3 4' });
});
const plan = (): Bild => bild(280, 'Planfläche zwischen zwei Ebenen', (s) => {
  s.append(el('path', { d: 'M120,110 H350 V170 H120 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 }));
  band(s, 398, 14, 24, 252); s.append(el('path', { d: 'M350,40 H404 C418,90 402,150 414,240 H350 Z', fill: '#eef2f7', 'fill-opacity': 0.55, stroke: C.INK, 'stroke-width': 2.6 }));
  linie(s, 90, 140, 480, 140, 5, { stroke: C.M, 'stroke-opacity': 0.75 }); wo(s, 494, 147, 'A', C.M); winkel90(s, 422, 140, 1, -1); wo(s, 440, 50, '0,08');
});
/** Dreieck aus Δx und Δy in der Zone, gross. */
const dreieck = (dx: number, dy: number, x: string, y: string, e: string, gut: boolean): Bild => bild(300, 'Abstand e aus Δx und Δy', (s) => {
  const cx = 220, cy = 150, k = 2200, px = cx + dx * k, py = cy - dy * k;
  s.append(el('circle', { cx, cy, r: 110, fill: '#fbd5bd', 'fill-opacity': 0.6, stroke: C.V, 'stroke-width': 2.4 })); mittellinie(s, 90, cy, 350, cy); mittellinie(s, cx, 20, cx, 280);
  linie(s, cx, cy, px, cy, 5, { stroke: C.L }); linie(s, px, cy, px, py, 5, { stroke: C.M }); linie(s, cx, cy, px, py, 4, { stroke: C.R }); punkt(s, px, py, gut ? C.M : ROT, 8);
  wo(s, 390, 80, `Δx = ${x}`, C.L); wo(s, 390, 114, `Δy = ${y}`, C.M); wo(s, 390, 148, `e = ${e}`, C.R); wo(s, 390, 182, 'Kreis: ⌀0,1');
});
const versatz = (gut: boolean, e: number): Bild => bild(210, 'Achsen versetzt', (s) => {
  kante(s, 'M80,50 H330 V170 H80 Z'); kante(s, `M330,${82 - e} H500 V${138 - e} H330 Z`); linie(s, 50, 110, 530, 110, 4, { stroke: C.M, 'stroke-opacity': 0.75 }); wo(s, 26, 117, 'A', C.M);
  if (gut) band(s, 330, 96, 190, 28); linie(s, 336, 110 - e, 516, 110 - e, 3.4, { stroke: C.R, 'stroke-dasharray': '24 4 3 4' }); wo(s, 540, 116, gut ? '⌀0,05' : '');
});

export const EINTRAGEN: SchrittMap = {
  fz3: () => {
    const b = blattBild(3), t = (n: number, ...g: number[]): Bild => { const q = eintrag(b, 92, 38.5, 'symmetrie', '0,05', 'A', [[142, 42]], n); return rf(q, 92, 38.5, '0,05', ...g); };
    return E([
      ['Such im Text drei Dinge: Was ist toleriert? Wozu muss es passen? Wie sieht die Zone aus? Das füllt den Rahmen von links nach rechts.', rm(b, 146, 42, 9, 5)],
      ['Toleriert ist die Nut, genauer ihre <b>Mitte</b>. Sie soll genau über der Bohrungsmitte liegen, nicht links und nicht rechts davon.', nut()],
      ['«Mittig zu etwas» bei einer Nut heisst <b>Symmetrie</b>. Koaxialität passt nicht. Sie gilt für zwei Achsen, eine Nut hat aber eine Mittelebene.', t(1, 0)],
      ['Der Wert ist <b>0,05</b>, ohne ⌀. Die Zone liegt zwischen zwei Ebenen, links und rechts der Mitte. Ein Zylinder passt nicht zu einer flachen Mitte.', t(2, 1)],
      ['Bezug ist die Bohrungsachse. Das Dreieck <b>A</b> steht am Mass ⌀25 H7, also ist die Achse gemeint und nicht die Wand.', rm(t(3, 2), 102, 101, 6, 9)],
      ['Kontrolle: Rutscht die Nut zu weit nach rechts, verlässt ihre Mitte die Zone. Genau das soll der Rahmen verbieten. Dann würde die Passfeder klemmen.', nut(true)],
    ]);
  },
  fz4: () => {
    const b = blattBild(4), t = (n: number, ...g: number[]): Bild => rf(eintrag(b, 84, 38.5, 'rechtwinkligkeit', '0,1', 'A', [[65, 42]], n), 84, 38.5, '0,1', ...g);
    return E([
      ['Stell dir das Teil auf dem Tisch vor. Welche Fläche liegt auf, welche soll zu ihr passen? Schreib für beide auf: Fläche oder Achse?', lm(lm(b, C.M, [50, 84, 120, 84]), C.V, [65, 25, 65, 69])],
      ['Die Anschlagfläche steht senkrecht, die Unterseite liegt waagrecht. Der Winkel ist 90°. Also <b>Rechtwinkligkeit</b>. Neigung nimmt man bei anderen Winkeln.', t(1, 0)],
      ['Die Fläche muss zwischen zwei Ebenen Platz haben, die senkrecht zu A stehen. Kippt sie zu viel, ragt sie aus der Zone.', senkrecht('flaeche', '0,1')],
      ['Der Wert ist <b>0,1</b>. Kein ⌀, denn toleriert ist eine Fläche. ⌀ gibt es nur bei einer Achse.', t(2, 1)],
      ['Rechtwinklig wozu? Zur Unterseite <b>A</b>. Im Rahmen steht darum A im letzten Feld.', rm(t(3, 2), 58, 90, 6, 9)],
      ['Jetzt zum Dreieck. Der Bezug ist eine Fläche, also gehört es: <b>Auf der Kontur der Unterseite oder auf ihrer Verlängerung.</b> Am Masspfeil wäre eine Mitte gemeint, nicht die Fläche.', lageRegel()],
      ['Kontrolle an der Zeichnung: Das Dreieck sitzt links unten direkt auf der Kante. Es steht nicht in der Verlängerung einer Masslinie. A ist also die Unterseite.', lm(rm(b, 58, 90, 6, 9), C.M, [50, 84, 120, 84])],
    ]);
  },
  fz11: () => {
    const b = blattBild(11), t = (n: number, ...g: number[]): Bild => rf(eintrag(b, 112, 26.5, 'rechtwinkligkeit', '⌀0,01', 'A', [[98, 30]], n), 112, 26.5, '⌀0,01', ...g);
    return E([
      ['Lies den Text und unterstreiche zwei Wörter: das tolerierte Element und die Form der Zone. Vergleiche dann, worauf der Pfeil zeigen muss.', lm(lm(b, C.M, [60, 82, 120, 82]), C.R, [90, 38, 90, 84])],
      ['Der Zapfen soll senkrecht auf der Platte stehen: <b>Rechtwinkligkeit</b>. Es geht um die Richtung. Wo der Zapfen steht, ist hier nicht die Frage.', t(1, 0)],
      ['Die Achse kann nach links, rechts, vorn und hinten kippen. Die Zone muss rundum gleich eng sein. Das ist ein Zylinder, senkrecht auf A.', senkrecht('achse', '⌀0,01')],
      ['Ein Zylinder bekommt das Zeichen ⌀ vor dem Wert: <b>⌀0,01</b>. Ohne ⌀ dürfte der Zapfen in einer Richtung beliebig kippen.', t(2, 1)],
      ['Bezug ist die Auflagefläche <b>A</b>. Das Dreieck sitzt direkt auf der Kante unten.', rm(t(3, 2), 70, 88, 6, 9)],
      ['Woran sieht man, dass die Achse gemeint ist? <b>Der Pfeil steht in der Verlängerung der Masslinie ⌀16 h6.</b> Neben dem Mass, direkt auf der Kante, wäre nur der Mantel gemeint.', lageRegel(true)],
      ['Sagt das A im Rahmen, dass eine Achse gemeint ist? Nein. A ist hier eine Fläche und nur der Bezug. Das tolerierte Element zeigt immer der Pfeil. Er trifft hier das Mass ⌀16 h6.', rm(t(3), 98, 30, 6, 5)],
    ]);
  },
  fz12: () => {
    const b = blattBild(12), t = (n: number, ...g: number[]): Bild => rf(eintrag(b, 144, 48.5, 'rechtwinkligkeit', '0,08', 'A', [[130, 52]], n), 144, 48.5, '0,08', ...g);
    return E([
      ['Das Lager liegt an der Fläche rechts am Bund an. Such den Bezug: Steht das Dreieck A am Mass oder daneben? Danach weisst du, wozu die Fläche passen muss.', lm(b, C.V, [130, 65, 130, 99])],
      ['A steht am Mass ⌀16 h6. Der Bezug ist also die Achse. Die Fläche soll quer dazu stehen, im rechten Winkel: <b>Rechtwinkligkeit</b>.', lm(t(1, 0), C.M, [66, 82, 136, 82])],
      ['Zwei Ebenen stehen senkrecht auf der Achse A. Die ganze Fläche muss dazwischen liegen, auch mit ihren Wellen.', plan()],
      ['Der Abstand der Ebenen ist der Wert: <b>0,08</b>. Kein ⌀. Der Bund ist zwar rund, aber toleriert ist seine flache Seite.', t(2, 1)],
      ['Der Bezug ist <b>A</b>. Ohne A wüsste niemand, wozu die Fläche rechtwinklig sein soll.', rm(t(3, 2), 58, 97, 6, 9)],
      ['Warum nicht Planlauf? Dort dreht man das Teil um A und liest eine Uhr ab. Der Text redet aber von zwei Ebenen senkrecht zu A. Das ist Rechtwinkligkeit.', messuhr({ plan: true })],
    ]);
  },
  fz7: () => {
    const v = blattBild(7), b = nurBlatt(v), z = nurZone(v), spalte = (i: number): Bild => inZone(z, (g) => { g.append(el('rect', { x: 58 + i * 49, y: 0.5, width: 48.5, height: 41, rx: 2, fill: 'none', stroke: '#e0b400', 'stroke-width': 1.4 })); });
    return E([
      ['Frag zuerst: Was ist toleriert, eine Linie, eine Fläche oder eine Achse? Steht ein ⌀ im Rahmen? Davon hängt die Form der Zone ab.', rf(b, 106, 30, '0,1', 0, 1)],
      ['Es ist die Oberkante, also eine Linie. Kein ⌀, kein Zylinder. Sie liegt zwischen zwei Strichen: <b>Zwei parallele Geraden im Abstand 0,1 in der Zeichnungsebene.</b>', bild(150, 'Zone der Geradheit', (s) => { band(s, 80, 50, 430, 40); s.append(el('path', { d: 'M80,84 Q295,30 510,84', fill: 'none', stroke: C.L, 'stroke-width': 4 })); wo(s, 526, 76, '0,1'); })],
      ['Zwei parallele Ebenen sind Ebenheit. Die prüft die ganze Fläche auf einmal. Hier zählt nur jede Linie für sich.', paar({ t: 'Geradheit: Linie', gut: true, z: (s) => { band(s, 30, 60, 240, 26); s.append(el('path', { d: 'M30,82 Q150,46 270,82', fill: 'none', stroke: C.L, 'stroke-width': 4 })); } }, { t: 'Ebenheit: Fläche', gut: false, z: (s) => { for (const y of [40, 70]) s.append(el('path', { d: `M30,${y + 50} L90,${y} H280 L220,${y + 50} Z`, fill: '#fbd5bd', 'fill-opacity': 0.6, stroke: C.V, 'stroke-width': 1.8 })); } }, 135)],
      ['Jetzt die Leisten. Die gemessene Kante darf den oberen Strich höchstens berühren. Leiste 1: 0,06 ist kleiner als 0,1. <b>ja</b>', spalte(0)],
      ['Leiste 2: 0,12 ist grösser als 0,1. Die Linie ragt oben heraus. <b>nein</b>', spalte(1)],
      ['Leiste 3: genau 0,10. Sie berührt den Strich, geht aber nicht darüber. Der Grenzwert ist noch erlaubt. <b>ja</b>', spalte(2)],
    ]);
  },
  fz8: () => {
    const v = blattBild(8), b = nurBlatt(v), z = nurZone(v);
    const pf = (g: SVGElement, x1: number, x2: number, y: number, f: string) => { g.append(el('line', { x1, y1: y, x2, y2: y, stroke: f, 'stroke-width': 1.6, 'stroke-opacity': 0.85 })); };
    return E([
      ['Lies im Rahmen das Zeichen vor der Zahl. Es entscheidet über die Form der Zone und auch über die Rechnung danach.', rf(b, 140, 36, '⌀0,05', 1)],
      ['Frage 1: ⌀ heisst Zylinder. Koaxial heisst, er sitzt genau auf der Achse A: <b>Ein Zylinder mit ⌀0,05. Seine Achse ist die Bezugsachse A.</b>', versatz(true, 8)],
      ['Es ist kein Kreis auf der Stirnfläche. Die Achse des ⌀12 läuft durch den ganzen Zapfen, also muss die Zone so lang sein wie der Zapfen.', lm(b, C.R, [130, 80, 170, 80])],
      ['Frage 2: Schau die Zone von vorn an. Ganz quer durch misst der Kreis 0,05. Das ist der Durchmesser.', mitZeilen(inZone(z, (g) => pf(g, 62, 106, 30, C.V)), ['⌀ der Zone = 0,05 mm'])],
      ['Der Versatz e beginnt aber in der Mitte. Bis zum Rand ist es nur der halbe Durchmesser: 0,05 : 2 = <b>0,025 mm</b>', mitZeilen(inZone(z, (g) => pf(g, 84, 106, 30, C.R)), ['e = 0,05 : 2 = 0,025 mm'], { resultat: true })],
      ['Kontrolle: Einmal 0,025 nach links und einmal 0,025 nach rechts gibt zusammen 0,05. Das ist wieder der Wert im Rahmen.', mitZeilen(inZone(z, (g) => { pf(g, 62, 83.4, 30, C.L); pf(g, 84.6, 106, 30, C.R); }), ['0,025 + 0,025 = 0,05 mm'])],
      ['Mit e = 0,05 läge die Achse weit ausserhalb, doppelt so weit weg wie der Rand. Der Wert mit ⌀ ist also nie der erlaubte Versatz.', inZone(z, (g) => {
        g.querySelectorAll('circle[fill="#b3261e"]').forEach((c) => c.remove());
        g.querySelectorAll('line').forEach((l) => { if (l.getAttribute('y1') === '40.5' || l.getAttribute('y1') === '33') l.remove(); });
        g.querySelectorAll('text').forEach((t) => { if (t.textContent === 'e') t.remove(); else if (t.getAttribute('x') === '118') t.setAttribute('x', '136'); });
        pf(g, 84, 128, 30, ROT); g.append(el('circle', { cx: 128, cy: 30, r: 1.8, fill: ROT }));
      })],
    ]);
  },
  fz14: () => {
    const v = blattBild(14), b = nurBlatt(v), z = nurZone(v);
    const sp = (i: number, r = 23): Bild => inZone(z, (g) => g.append(el('rect', { x: 51 + i * 50, y: 0.5, width: 2 * r, height: 58.5, rx: 2, fill: 'none', stroke: '#e0b400', 'stroke-width': 1.4 })));
    return E([
      ['Die Zone ist ein Kreis ⌀0,1 um den idealen Ort. Zeichne Δx nach rechts und Δy nach oben. Gesucht ist der gerade Weg von der Mitte zum Punkt.', rf(b, 108.5, 30, '⌀0,1', 0, 1)],
      ['Bohrung 1: Δx und Δy stehen rechtwinklig aufeinander. Mit e zusammen gibt das ein rechtwinkliges Dreieck. e ist die lange Seite.', dreieck(0.03, 0.04, '0,03', '0,04', '?', true)],
      ['Also hilft der Pythagoras: e = √(0,03² + 0,04²) = √(0,0009 + 0,0016) = √0,0025 = <b>0,05 mm</b>', mitZeilen(dreieck(0.03, 0.04, '0,03', '0,04', '0,05', true), ['e = √(0,03² + 0,04²)', 'e = √0,0025 = 0,05 mm'], { resultat: true })],
      ['Kontrolle: Rechne in Hundertsteln. 3, 4 und 5 passen zusammen, denn 9 + 16 = 25. Es sind also 5 Hundertstel.', mitZeilen(sp(0), ['3² + 4² = 9 + 16 = 25 = 5²'])],
      ['Wie viel darf e sein? Vom Mittelpunkt bis zum Rand ist es der Radius: 0,1 : 2 = 0,05 mm. Bohrung 1 liegt genau auf dem Rand. Das gilt noch: <b>ja</b>', mitZeilen(sp(0), ['0,05 ≤ 0,05 mm: gut'])],
      ['Bohrung 2: e = √(0,04² + 0,04²) = √0,0032 = 0,057 mm. Das ist mehr als 0,05: <b>nein</b>', mitZeilen(dreieck(0.04, -0.04, '0,04', '−0,04', '0,057', false), ['0,057 > 0,05 mm: Ausschuss'])],
      ['Bohrung 3: Sie weicht nur nach links ab. Da ist e direkt 0,05 mm, wieder genau auf dem Rand: <b>ja</b>', mitZeilen(sp(2), ['0,05 ≤ 0,05 mm: gut'])],
      ['Warum täuscht Bohrung 2? Einzeln passen Δx und Δy, aber schräg wird der Weg länger. <b>Die Zone ist ein Kreis. Es zählt der Abstand e, nicht Δx und Δy.</b>', bild(290, 'Kreis und Quadrat', (s) => { s.append(el('circle', { cx: 250, cy: 145, r: 110, fill: '#fbd5bd', stroke: C.V, 'stroke-width': 2.4 }), el('rect', { x: 140, y: 35, width: 220, height: 220, fill: 'none', stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '8 5' })); linie(s, 250, 145, 338, 233, 4, { stroke: C.R, 'marker-end': ref(s, 'R') }); punkt(s, 338, 233, ROT, 8); wo(s, 384, 100, 'Kreis: gilt'); wo(s, 384, 134, 'Quadrat: gilt nicht', C.GRAU); wo(s, 384, 240, 'Bohrung 2', ROT); })],
    ]);
  },
};
