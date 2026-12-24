// Bild-Erklärung zu Kap. 15.1–15.5 (dg8–dg11): Punkt im Raumeck, wahre Länge, wahre Fläche, Durchstosspunkte.
import { C } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ABC, marke } from '../ansichten/erklaerung-bilder';
import { ring, strich } from '../bemassung/erklaerung-bilder';
import { haube, haubeBild, punktBild, stossBild, stossX, strebe, strebeBild, type Haube, type Stoss, type Strebe, type Xyz } from './bilder15';
import { GOLD, dick, dreieck, flaeche, lochSchatten, lot, mm, pkt, rechteck, rund, strebeBau, type Pt } from './erklaerung-bilder';

export const RAUM: SchrittMap = {
  dg8: (p: { p: Xyz; o: number[] }) => {
    const [x, y, z] = p.p, m = 5.8, ox = 320, oy = 296, b: Bild = () => punktBild(p.p, p.o), V: Pt = [ox - x * m, oy - z * m], D: Pt = [ox - x * m, oy + y * m], S: Pt = [ox + y * m, oy - z * m], K: Pt = [ox + y * m, oy + y * m];
    const A = ABC[p.o.indexOf(0)], F = ABC[p.o.indexOf(1)];
    return E([
      [gegGes('P″ in der Vorderansicht, P′ in der Draufsicht', 'Koordinaten x, y, z und der Punkt P‴'), b],
      ['Jede Ansicht zeigt nur zwei Koordinaten. V zeigt x und z. D zeigt x und y. x läuft nach links, z nach oben, y in D nach unten.', strich(b, [ox - 255, oy, ox, oy], [ox, oy - 255, ox, oy + 255])],
      [`a) x liest du auf der Achse nach links ab: <b>${x} mm</b>. P″ und P′ liegen genau übereinander, denn beide haben das gleiche x.`, dazu(b, (s) => { lot(s, V, D, true); dick(s, [ox, oy], [ox - x * m, oy], GOLD, 7); })],
      [`b) y gibt es in V nicht. Lies es in der Draufsicht nach unten ab: <b>${y} mm</b>.`, dazu(b, (s) => { lot(s, D, [ox, D[1]], true); dick(s, [ox, oy], [ox, D[1]], GOLD, 7); })],
      [`c) z ist die Höhe. Lies sie in V nach oben ab: <b>${z} mm</b>. Also P (${x}/${y}/${z}).`, dazu(b, (s) => { lot(s, V, [ox, V[1]], true); dick(s, [ox, oy], [ox, V[1]], GOLD, 7); })],
      ['d) Die Seitenansicht hat die gleiche Höhe wie V. Ziehe von P″ eine waagrechte Linie nach rechts. P‴ liegt irgendwo darauf.', dazu(b, (s) => { lot(s, V, [ox + 262, V[1]], true); })],
      ['d) Hole y aus der Draufsicht: waagrecht bis zur 45°-Linie, dann senkrecht hinauf. Wo sich die Linien kreuzen, liegt P‴.', dazu(b, (s) => { lot(s, [ox, oy], [ox + 262, oy + 262]); lot(s, V, S); lot(s, D, K, true); lot(s, K, S, true); pkt(s, K); })],
      [`d) Das ist <b>Punkt ${A}</b>: ${y} mm nach rechts, ${z} mm nach oben. Punkt ${F} hat x = ${x} mm statt y nach rechts. Die Seitenansicht zeigt aber kein x.`, () => punktBild(p.p, p.o, true)],
    ]);
  },
  dg9: (p: Strebe) => {
    const q = strebe(p), b: Bild = () => strebeBild(p), l1 = +q.l.toFixed(2);
    return E([
      [gegGes(`${l(`Δx = ${p.dx} mm`)}, ${l(`Δy = ${p.dy} mm`)}, wahre Länge ${l(`w_L = ${p.w} mm`)}`, 'wo man w_L sieht, Länge A′B′, Höhe von B'), b],
      ['a) Wahr siehst du eine Länge nur, wenn die Strebe parallel zur Bildebene liegt. A′B′ läuft schräg: also nicht parallel zu V und nicht zu SL.', strebeBau(p, 0)],
      ['a) Und in D? Dafür müsste die Strebe flach liegen. B liegt aber höher als A. Also siehst du w_L <b>in keiner der drei Ansichten</b>.', strebeBau(p, 0)],
      [`b) A′B′ ist die schräge Seite über Δx und Δy. ${eq(`l_D = √(${p.dx}² + ${p.dy}²) = ${rund(q.l)}`)}`, mitZeilen(dreieck(p.dx, p.dy, [`Δx = ${p.dx}`, `Δy = ${p.dy}`, `l_D = ${fmt(q.l, 1)}`], { neu: 2 }), [`l_D = √(${p.dx}² + ${p.dy}²) = ${rund(q.l, false)}`], { resultat: true })],
      ['Skizze 1: <b>Paralleldrehen</b>. Zirkel in A′ einstechen. Drehe B′, bis die Strecke parallel zur x-Achse liegt. Das gibt B₀′. Die Höhe von B bleibt dabei gleich.', strebeBau(p, 1)],
      [`Skizze 2: Jetzt liegt die Strebe parallel zu V. Lote B₀′ nach oben. Stich in A″ ein und trage w_L = ${p.w} mm ab. Das gibt B₀″.`, strebeBau(p, 2)],
      ['Skizze 3: Drehe zurück. Die Höhe bleibt, also gehst du waagrecht bis zur Linie über B′. Dort liegt B″.', strebeBau(p, 3)],
      [`c) Im gedrehten Bild ist w_L die lange Seite. Die Höhe ist eine kurze. Also subtrahieren. ${eq(`Δz = √(${p.w}² − ${fmt(q.l, 2)}²) = <b>${mm(q.dz)}</b>`)}`, mitZeilen(dreieck(q.l, q.dz, [`l_D = ${fmt(q.l, 1)}`, `Δz = ${fmt(q.dz, 1)}`, `w_L = ${p.w}`], { neu: 1 }), [`Δz = √(${p.w}² − ${fmt(q.l, 2)}²) = ${mm(q.dz)}`], { resultat: true })],
      [`Kontrolle zurück: ${eq(`√(${fmt(l1, 2)}² + ${fmt(q.dz, 1)}²) = ${fmt(Math.hypot(l1, +q.dz.toFixed(1)), 1)} mm`)}. Das ist wieder w_L. Vergleiche deine Skizze mit diesem Bild.`, () => strebeBild(p, true)],
    ]);
  },
  dg10: (p: Haube) => {
    const q = haube(p), b: Bild = () => haubeBild(p), m = 2.15, yB = 46 + (25 + p.v) * m, x2 = 118 + p.u * m, yD = yB + 26 * m, w = fmt(q.s, 1);
    return E([
      [gegGes(`Draufsicht ${l(`${p.u} × ${p.b} mm`)}, Höhenunterschied ${l(`${p.v} mm`)}, Loch ${l(`⌀${p.d}`)}`, 'Fehler, wahre Länge, wahre Fläche, kleine Achse e'), b],
      ['Suche zuerst die Ansicht, in der du das Blech als Strich siehst. Das ist V. Nur dort ist seine Länge echt.', strich(b, [118, yB - 25 * m, x2, 46])],
      [`a) In D siehst du das Blech schräg von oben. Die ${p.u} mm sind nur der Schatten der Länge. <b>Er hat die Länge in der Draufsicht gemessen.</b> Die Breite ${p.b} mm stimmt.`, strich(b, [118, yD, x2, yD], [118, yB - 25 * m, x2, 46])],
      [`b) Das Blech ist die schräge Seite über ${p.u} mm und ${p.v} mm. ${eq(`w_L = √(${p.u}² + ${p.v}²) = ${rund(q.s)}`)}`, mitZeilen(dreieck(p.u, p.v, [`u = ${p.u}`, `v = ${p.v}`, `w_L = ${w}`], { neu: 2 }), [`w_L = √(${p.u}² + ${p.v}²) = ${rund(q.s, false)}`], { resultat: true })],
      [`c) Der richtige Zuschnitt ist w_L lang und b breit. ${eq(`A = ${mm(q.s, 2)} · ${p.b} mm = ${fmt(+q.s.toFixed(2) * p.b, 0)} mm²`)}`, rechteck(q.s, p.b, w, String(p.b), p.d)],
      [`c) 1 cm² hat 10 mm · 10 mm = 100 mm². ${eq(`A = ${fmt(+q.s.toFixed(2) * p.b, 0)} mm² : 100 = <b>${fmt(q.A, 1)} cm²</b>`)}`, mitZeilen(rechteck(q.s, p.b, w, String(p.b), p.d), [`A = ${fmt(+q.s.toFixed(2) * p.b, 0)} mm² : 100 = ${fmt(q.A, 1)} cm²`], { resultat: true })],
      ['d) Auch das Loch liegt auf der Schräge. Von oben siehst du seinen ⌀ nur als Schatten e. Er verkürzt sich gleich stark wie das Blech: e : d = u : w_L.', lochSchatten(p, [`d = ${p.d}`, 'e = ?'])],
      [`d) ${eq(`e = ${p.d} mm · ${p.u} mm : ${mm(q.s, 2)} = <b>${mm(q.e)}</b>`)}`, mitZeilen(lochSchatten(p, [`d = ${p.d}`, `e = ${fmt(q.e, 1)}`]), [`e = ${p.d} mm · ${p.u} mm : ${mm(q.s, 2)} = ${mm(q.e)}`], { resultat: true })],
      [`Kontrolle durch Umklappen: Drehe das Blech in V waagrecht und lote es nach unten. Blau erscheint die wahre Fläche, das Loch ist rund. w_L = ${mm(q.s)} ist länger als ${p.u} mm. Gut.`, () => haubeBild(p, true)],
    ]);
  },
  dg11: (p: Stoss & { l: number[]; r: number[] }) => {
    const b: Bild = () => stossBild(p, [p.l, p.r]), m = 2.7, cx = 306, yB = 34 + p.h * m, r = p.d / 2, cy = yB + (16 + r) * m, bh = r - p.e, bH = p.d - 2 * p.e, hH = (p.h * bH) / p.d, yg = cy + p.e * m;
    const X = (x: number) => cx + x * m, tri = (s: SVGSVGElement) => flaeche(s, [[X(-bh), yB], [X(bh), yB], [cx, yB - hH * m]], { fill: C.L, 'fill-opacity': 0.18, stroke: C.L, 'stroke-width': 2.6 });
    const [L, R] = [ABC[p.l.indexOf(0)], 'DEF'[p.r.indexOf(0)]], [gl, gr] = stossX(p, p.e), Z = (x: number) => yB - (p.zc + p.k * x) * m;
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, ${l(`h = ${p.h} mm`)}, Abstand ${l(`e = ${p.e} mm`)}`, 'Hilfsdreieck b_H und h_H, Eintritt und Austritt'), b],
      ['In V sieht es aus, als ob g den Umriss trifft. Der Umriss liegt aber in der Mitte. g läuft weiter vorn. Schau darum in die Draufsicht.', strich(b, [X(-r - 14), yg, X(r + 14), yg])],
      ['Lege durch g eine <b>Hilfsebene</b> senkrecht zur Draufsicht. Von oben liegt sie als Strich auf g′. Sie schneidet den Rand der Grundfläche in zwei Punkten. Das sind die Füsse des Hilfsdreiecks.', dazu(b, (s) => { dick(s, [X(-bh), yg], [X(bh), yg], GOLD, 7); pkt(s, [X(-bh), yg]); pkt(s, [X(bh), yg]); })],
      [`a) Der Rand läuft unter 45°. Gehst du ${p.e} mm nach vorn, verlierst du links und rechts je ${p.e} mm. ${eq(`b_H = ${p.d} mm − 2 · ${p.e} mm = <b>${bH} mm</b>`)}`, mitZeilen(dazu(b, (s) => { dick(s, [X(-r), cy], [X(-bh), cy], GOLD, 7); dick(s, [X(bh), cy], [X(r), cy], GOLD, 7); lot(s, [X(-bh), cy], [X(-bh), yg], true); lot(s, [X(bh), cy], [X(bh), yg], true); }), [`b_H = ${p.d} mm − 2 · ${p.e} mm = ${bH} mm`], { resultat: true })],
      ['Lote die zwei Füsse in V auf die Grundlinie. Zeichne dort das Dreieck parallel zum Umriss. Das ist die Schnittfläche der Hilfsebene.', dazu(b, (s) => { for (const x of [-bh, bh]) lot(s, [X(x), yg], [X(x), yB], true); tri(s); })],
      [`b) Beide Dreiecke haben die gleiche Form. Die Höhe schrumpft also wie die Breite. ${eq(`h_H = ${p.h} mm · ${bH} mm : ${p.d} mm = <b>${mm(hH)}</b>`)}`, mitZeilen(dazu(b, tri), [`h_H = ${p.h} mm · ${bH} mm : ${p.d} mm = ${mm(hH)}`], { resultat: true })],
      [`c) und d) Wo g″ die Seiten dieses Dreiecks schneidet, geht die Stange durch die Haut: links bei <b>${L}</b>, rechts bei <b>${R}</b>.`, ring(ring(dazu(b, tri), X(gl), Z(gl), 11), X(gr), Z(gr), 11)],
      [`Die Punkte aussen auf dem Umriss sind falsch: Dort ist die Pyramide nur in der Mitte. Kontrolle: ${eq(`h_H : b_H = ${fmt(hH / bH, 2)}`)} und ${eq(`h : d = ${fmt(p.h / p.d, 2)}`)}. Gleiche Form, passt.`, marke(marke(b, ABC[p.l.indexOf(1)], false, -24, 0), 'DEF'[p.r.indexOf(1)], false, 24, 0)],
      ['Zum Schluss lotest du G″ und H″ hinunter auf g′. Dazwischen steckt die Stange in der Pyramide. Dort zeichnest du sie nicht als sichtbare Linie.', () => stossBild(p, [p.l, p.r], true)],
    ]);
  },
};
