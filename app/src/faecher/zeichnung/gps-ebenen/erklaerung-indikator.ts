// Bild-Erklärung Karte «Vier Indikatoren rechts am Rahmen»: eb4–eb8.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, ref } from '../../../core/draw/svg';
import { z } from '../../../core/gps';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { bild, kante, linie, nr, paar, ring } from '../bemassung/erklaerung-bilder';
import { band, mitRahmen, wo } from '../bezuege/erklaerung-bilder';
import { linien } from './aufgaben';
import * as B from './bilder';
import { antwort, draufsicht, h, indGelb, kasten, tab } from './erklaerung-bilder';

const spann = (w: number[]) => Math.max(...w) - Math.min(...w);
const zwei = (n: number) => (n / 100).toFixed(2).replace('.', ',');
const FORM: Record<B.IndArt, [string, string]> = {
  schnitt: ['ist links spitz und rechts gerade', 'Schnittebenen-Indikator'], orient: ['ist auf beiden Seiten spitz', 'Orientierungsebenen-Indikator'],
  richtung: ['hat links einen Pfeil', 'Richtungselement-Indikator'], kollektion: ['hat links einen Kreis', 'Kollektionsebenen-Indikator'],
};
const EIN: Record<B.IndArt, string> = {
  schnitt: 'Eine Ebene, die schneidet, hat eine Spitze wie ein Messer.', orient: 'Zwei Spitzen, zwei Ebenen: Zwischen ihnen liegt die Zone.',
  richtung: 'Der Pfeil zeigt, in welcher Richtung die Zone breit ist.', kollektion: 'Den Kreis kennst du vom Knick: ringsum. Er sammelt Flächen ein.',
};
/** Wofür es den Indikator braucht. Zwei Fälle wie in der Aufgabe (Reihenfolge wie dort). */
const ZWECK: Record<B.IndArt, [string, string]> = {
  schnitt: ['Es geht um einzelne Linien auf einer Fläche. Man muss sagen, wie sie laufen. Dazu schneidet man die Fläche in Gedanken.', 'Die Geradheit soll nur längs gelten. Man schneidet die Fläche in Gedanken längs und prüft jede Schnittlinie.'],
  orient: ['Eine Achse liegt zwischen zwei Ebenen. Die können auf verschiedene Arten stehen. Man muss sagen, wie.', 'Eine Achse darf in einer Richtung mehr abweichen. Es braucht also Ebenenpaare mit angegebener Lage.'],
  richtung: ['Am Kegel gibt es zwei Möglichkeiten zu messen: rechtwinklig zum Mantel oder zur Achse. Man muss die Richtung zeigen.', 'Normal steht die Zone rechtwinklig zur Fläche. Hier nicht. Also muss man ihre Richtung zeigen.'],
  kollektion: ['Am Knick steht der Kreis für ringsum. Man muss noch sagen, um welchen Umriss es geht.', 'Es geht darum, welche Flächen mitmachen. Das ist das Sammeln einer Kontur.'],
};
const ZBILD: Record<B.IndArt, Bild> = {
  schnitt: () => B.schieneOben({ richtung: 'laengs', vorn: 'A', stellen: false }),
  orient: bild(230, 'Achse zwischen zwei Ebenen', (s) => { for (const x of [250, 390]) s.append(el('polygon', { points: `${x},60 ${x + 60},30 ${x + 60},170 ${x},200`, fill: '#fbd5bd', 'fill-opacity': 0.6, stroke: C.V, 'stroke-width': 2 })); linie(s, 340, 30, 368, 206, 3.5, { stroke: C.R, 'stroke-dasharray': '24 4 3 4' }); wo(s, 382, 26, 'Achse', C.R); wo(s, 236, 130, 'Ebene', C.V, 'end'); wo(s, 462, 130, 'Ebene'); }),
  richtung: bild(230, 'Rundheit am Kegel', (s) => { kante(s, 'M170,90 L430,40 V190 L170,140 Z'); linie(s, 150, 115, 460, 115, 1.2, { 'stroke-dasharray': '24 4 3 4' }); linie(s, 281, 10, 292, 66, 3, { stroke: C.M, 'marker-end': ref(s, 'M') }); wo(s, 268, 26, 'rechtwinklig zum Mantel', C.M, 'end'); linie(s, 360, 222, 360, 180, 3, { stroke: C.GRAU, 'marker-end': ref(s, 'D') }); wo(s, 374, 218, 'rechtwinklig zur Achse', C.GRAU); }),
  kollektion: () => B.profilteil({ art: 'stufe', loch: false, wert: '0,2', mod: 'CZ', rund: 'ringsum', loesung: true }),
};

export const INDIKATOR: SchrittMap = {
  eb4: (p) => {
    const inds = p.inds as B.Ind[], fr = p.frage as number[], b: Bild = () => B.indikatorTafel(inds), art = (i: number) => inds[fr[i]].art, n = (i: number) => fr[i] + 1;
    const rand = (i: number, bb: Bild = b): Bild => kasten(nr(bb, i + 1), [214, 20 + 62 * i, B.indBreite(inds[i]) + 12, 42]);
    const name = (i: number, t: string): [string, Bild] => [`${t}) Nr. ${n(i)} ${FORM[art(i)][0]}. ${EIN[art(i)]} Das ist der <b>${FORM[art(i)][1]}</b>.`, rand(fr[i])];
    const zweck = (i: number, t: string): [string, Bild] => [`${t}) ${ZWECK[art(i)][p.fall[i - 2]]} Das macht der ${FORM[art(i)][1]}, also <b>Nr. ${n(i)}</b>.`, ZBILD[art(i)]];
    return E([
      ['Schau nicht auf das Zeichen und den Buchstaben. Vergleiche nur die <b>Ränder</b>: Wo ist es spitz, wo gerade, wo hängt etwas daran?', b],
      name(0, 'a'), name(1, 'b'),
      ['Für c) und d) hilft die Form auch: Messer schneidet Linien. Zwei Spitzen führen eine Achse. Pfeil zeigt eine Richtung. Kreis gehört zu ringsum.', b],
      zweck(2, 'c'), zweck(3, 'd'),
      ['Kontrolle: Jede Form kommt genau einmal vor. Keine zwei Nummern haben denselben Namen.', () => B.indikatorTafel(inds, inds.map((d) => FORM[d.art][1]))],
    ]);
  },
  eb5: (p) => {
    const f = p.f as B.AngabeFehler, b: Bild = () => B.keilschuh({ wert: h(p.t), fehler: f }), v: Bild = () => B.keilschuh({ wert: h(p.t) });
    const r = z('linienprofil', `${h(p.t)} CZ`), S: B.Ind = { art: 'schnitt', sym: 'rechtwinkligkeit', b: 'B' }, K: B.Ind = { art: f === 'form' ? 'orient' : 'kollektion', sym: 'parallelitaet', b: 'A' };
    const inds = f === 'folge' ? [K, S] : [S, K], ig = (...i: number[]): Bild => indGelb(b, 280, 50, r, inds, ...i), vg = (...i: number[]): Bild => indGelb(v, 280, 50, r, [S, { ...K, art: 'kollektion' }], ...i);
    const T: Record<B.AngabeFehler, { ok: string; okB: Bild; fehl: string; fB: Bild; gut: string; gB: Bild }> = {
      kreis: { ok: 'Rechts hängen zwei Kästchen: zuerst das spitze für den Schnitt, dann das mit dem Kreis. Seite, Reihenfolge und Form stimmen.', okB: ig(0, 1),
        fehl: 'Jetzt der Knick. Er ist leer. Die ganze Kontur soll gelten, dafür braucht es dort einen Kreis.', fB: ring(b, 235, 65, 14), gut: 'Ohne Kreis zählt nur, worauf der Pfeil zeigt.', gB: dazu(b, (s) => linie(s, 190, 160, 300, 160, 8, { stroke: '#e0b400', 'stroke-opacity': 0.75, 'stroke-linecap': 'round' })) },
      seite: { ok: 'Am Knick ist der Kreis da. Beide Kästchen haben die richtige Form: eines links spitz, eines mit Kreis.', okB: ring(b, 235, 65, 14),
        fehl: 'Jetzt die Seite. Der Toleranzrahmen steht ganz rechts, die Kästchen hängen links davon. Man liest aber zuerst die Toleranz, dann die Zusätze.', fB: kasten(b, [277, 45, B.indBreite(S) + B.indBreite(K) + 4, 40]), gut: 'Die Kästchen sind Zusätze. Sie kommen nach dem Rahmen.', gB: vg(0, 1) },
      folge: { ok: 'Am Knick ist der Kreis da. Beide Kästchen hängen rechts, und beide haben eine richtige Form.', okB: ring(b, 235, 65, 14),
        fehl: 'Jetzt die Reihenfolge. Zuerst kommt hier das Kästchen mit dem Kreis, dann das spitze. Es muss umgekehrt sein: Die Schnittebene kommt zuerst, die Kollektionsebene zuletzt.', fB: ig(0, 1), gut: 'Lies den Rahmen von links nach rechts.', gB: vg(0, 1) },
      form: { ok: 'Am Knick ist der Kreis da. Beide Kästchen hängen rechts. Das erste ist links spitz: Das ist die Schnittebene, sie steht richtig zuerst.', okB: indGelb(ring(b, 235, 65, 14), 280, 50, r, inds, 0),
        fehl: 'Jetzt das Kästchen mit dem A. Es ist auf beiden Seiten spitz. Das ist eine Orientierungsebene, die braucht man bei Achsen. Hier geht es um eine Kontur.', fB: ig(1), gut: 'Zum Kreis am Knick gehört ein Kästchen mit Kreis.', gB: vg(1) },
    };
    const q = T[f];
    return E([
      ['Prüfe die Angabe wie eine Checkliste: Kreis am Knick? Kästchen auf der richtigen Seite? Richtige Reihenfolge? Richtige Form?', b],
      [q.ok, q.okB],
      [q.fehl, q.fB],
      [`a) Falsch ist also: <b>${antwort('eb5', p, 0)}</b>. Die anderen drei Punkte der Checkliste sind in Ordnung.`, q.fB],
      [`b) ${q.gut} ${f === 'kreis' ? 'Solange er fehlt, gilt:' : 'Richtig ist:'} <b>${antwort('eb5', p, 1).replace(/\.$/, '')}</b>.`, q.gB],
      [`c) Auf einer Fläche kann man Linien in jede Richtung ziehen. Das Linienprofil muss sagen, welche es meint. Der Schnitt zeigt es: <b>${antwort('eb5', p, 2)}</b>`, dazu(vg(0), (s) => { for (const x of [446, 465, 484]) linie(s, x, 148, x, 302, 2.6, { stroke: C.R, 'stroke-dasharray': '9 5' }); })],
      ['Kontrolle: Lies die richtige Angabe laut. Linienprofil ringsum, geschnitten rechtwinklig zu B, Umriss parallel zu A. Nichts fehlt.', ring(vg(0, 1), 235, 65, 14)],
    ]);
  },
  eb6: (p) => {
    const w = p.w as number[][], r = p.r as 'laengs' | 'quer', lg = r === 'laengs', LI = linien(w, r), sp = LI.map(spann), gr = Math.max(...sp), k = sp.indexOf(gr), t = h(p.t), gut = gr <= p.t;
    const zellen = (i: number) => (lg ? [0, 1, 2, 3].map((c) => `${i + 1},${c + 1}`) : [0, 1, 2].map((c) => `${c + 1},${i + 1}`));
    const kopf = [['', 'a', 'b', 'c', 'd'], ...w.map((q, i) => [`Reihe ${i + 1}`, ...q.map(zwei)])], tb = (g: string[], weg: string[] = [], u = '') => tab(kopf, [110, 90, 90, 90, 90], g, weg, u);
    const zeig = (v: number, i: number) => { const c = LI[i].indexOf(v); return lg ? `${i + 1},${c + 1}` : `${c + 1},${i + 1}`; };
    const mx = Math.max(...LI[k]), mn = Math.min(...LI[k]), alle = w.flat(), am = Math.max(...alle), an = Math.min(...alle), ganz = am - an;
    const ex = (v: number) => { const i = w.findIndex((q) => q.includes(v)); return `${i + 1},${w[i].indexOf(v) + 1}`; };
    const name = (i: number) => (lg ? `Reihe ${i + 1}` : `Stelle ${'abcd'[i]}`), alleZ = LI.flatMap((_, i) => zellen(i));
    const oben = (o: { hervor?: number } = {}): Bild => () => B.schieneOben({ richtung: r, vorn: 'B', ...o });
    const ind: B.Ind = { art: 'schnitt', sym: lg ? 'parallelitaet' : 'rechtwinkligkeit', b: 'B' }, rz = z('parallelitaet', t, ['A']);
    return E([
      [gegGes(`Parallelität t = ${t} mm zu A, 12 Messwerte`, 'Abweichung der einzelnen Linien, Urteil, Abweichung der ganzen Fläche'), indGelb(() => B.schiene({ zeile: rz, ind, unten: 'A', vorn: 'B' }), 180, 60, rz, [ind], 0)],
      [`a) Das Messer liegt ${lg ? 'parallel' : 'rechtwinklig'} zur Vorderseite B. Es schneidet die Schiene ${lg ? 'der Länge nach' : 'quer durch'}. Auf der Fläche entstehen <b>${antwort('eb6', p, 0)}</b>.`, oben()],
      [`Die Abweichung einer Linie ist ihr grösster minus ihr kleinster Wert. Nimm nur Werte, die auf derselben Linie liegen. Beispiel ${name(k)}: ${zwei(mx)} − ${zwei(mn)} = ${zwei(gr)} mm.`, tb([zeig(mx, k), zeig(mn, k)], alleZ.filter((c) => !zellen(k).includes(c)))],
      [`b) So geht es bei jeder Linie: ${sp.map((x, i) => `${name(i)} ${zwei(x)}`).join(', ')}. Die schlechteste ist ${name(k)} mit <b>${zwei(gr)} mm</b>.`, mitZeilen(oben({ hervor: k }), [`${name(k)}: ${zwei(mx)} − ${zwei(mn)} = ${zwei(gr)} mm`], { resultat: true })],
      [`c) Vergleiche mit dem Wert im Rahmen: ${zwei(gr)} ${gut ? '≤' : '>'} ${zwei(p.t)}. Urteil: <b>${antwort('eb6', p, 2)}</b>. Wie hoch die Linien zueinander liegen, zählt nicht.`, mitZeilen(tb(zellen(k)), [`${zwei(gr)} mm ${gut ? '≤' : '>'} ${zwei(p.t)} mm: ${gut ? 'gut' : 'Ausschuss'}`], { resultat: true })],
      [`d) Ohne das Kästchen gilt die Zone für die ganze Fläche. Dann zählen alle 12 Werte zusammen: ${zwei(am)} − ${zwei(an)} = <b>${zwei(ganz)} mm</b>.`, mitZeilen(tb([ex(am), ex(an)]), [`${zwei(am)} − ${zwei(an)} = ${zwei(ganz)} mm`], { resultat: true })],
      [`Kontrolle: Die ganze Fläche kann nie besser sein als ihre schlechteste Linie. ${zwei(ganz)} ist ${ganz > gr ? 'grösser als' : 'gleich gross wie'} ${zwei(gr)}. Das passt.`, tb([ex(am), ex(an), ...zellen(k)], [], `Fläche ${zwei(ganz)} ≥ Linie ${zwei(gr)}`)],
    ]);
  },
  eb7: (p) => {
    const lg = p.r === 'laengs', t = h(p.t), r = z('geradheit', t), leer: Bild = () => B.schiene({ vorn: 'A' }), ind: B.Ind = { art: 'schnitt', sym: lg ? 'parallelitaet' : 'rechtwinkligkeit', b: 'A' };
    const oben: Bild = () => B.schieneOben({ richtung: p.r, vorn: 'A', stellen: false }), voll: Bild = () => B.schiene({ zeile: r, ind, vorn: 'A' });
    const mit = (n: number, g?: number[]): Bild => mitRahmen(dazu(leer, (s) => s.querySelector('rect[stroke-dasharray="5 3"]')?.remove()), 180, 60, r, n, g);
    const lin = (s: Parameters<Parameters<typeof paar>[0]['z']>[0], eine: boolean) => { [[46, 0], [82, 1], [118, 2]].forEach(([y, i]) => { const v = [6, -8, 10][i]; if (!eine) band(s, 30, y - 9, 240, 18); s.append(el('path', { d: `M34,${y + v / 3} Q150,${y - v} 266,${y + v / 3}`, fill: 'none', stroke: C.L, 'stroke-width': 3 })); }); if (eine) { band(s, 30, 73, 240, 18); } };
    return E([
      [lg ? 'Lies die Funktion genau. Jede Rolle läuft auf ihrer eigenen Bahn. Zeichne die Bahnen von oben gesehen ein. In welcher Richtung laufen sie?' : 'Lies die Funktion genau. Der Abstreifer liegt mit einer geraden Kante auf. Zeichne die Berührlinien von oben gesehen ein. In welcher Richtung laufen sie?', oben],
      ['a) Jede Linie muss für sich gerade sein. Das ist <b>Geradheit</b>. Das Symbol ist ein kurzer Strich.', mit(1)],
      [`Der Wert ist <b>${t}</b>. Kein ⌀, denn die Zone liegt zwischen zwei parallelen Linien. Kein Bezug, denn Geradheit ist eine Formtoleranz. Das A im Text gehört in das Kästchen rechts.`, mit(2, [1])],
      [`b) Welche Linien sind gemeint? Die Schnitte müssen ${lg ? 'längs' : 'quer'} laufen. Die Vorderseite A läuft längs. Das Messer liegt also ${lg ? 'parallel' : 'rechtwinklig'} zu A: <b>${antwort('eb7', p, 1)}</b>.`, indGelb(voll, 180, 60, r, [ind], 0)],
      ['Warum kein anderes Kästchen? Kollektionsebene gehört zum Kreis ringsum, der fehlt hier. Orientierungsebene braucht eine Achse, die gibt es hier nicht. Nur das Messer schneidet Linien.', () => B.indikatorTafel([ind, { ...ind, art: 'kollektion' }, { ...ind, art: 'orient' }], ['Linien', 'ringsum', 'Achse'])],
      [`c) Links hat jede Linie ihre eigene Zone. Rechts müssen alle in eine einzige Zone, so verlangt es die Ebenheit. Das ist hier nicht nötig: <b>${antwort('eb7', p, 2)}</b>`, paar({ t: 'Geradheit je Linie', gut: true, z: (s) => lin(s, false) }, { t: 'eine Zone für alle', gut: false, z: (s) => lin(s, true) }, 150)],
    ]);
  },
  eb8: (p) => {
    const par1 = p.s1 === 'parallelitaet', tx = par1 ? p.t2 : p.t1, ty = par1 ? p.t1 : p.t2, xs = p.dx > tx, ys = p.dy > ty, d = Math.min(tx, ty);
    const zone = (): SVGSVGElement => { const s = B.zapfenZone({ tx, ty, dx: p.dx, dy: p.dy, f: h }); s.querySelectorAll('text').forEach((x) => { if (/^(Zone|Fuss)/.test(x.textContent ?? '')) x.remove(); }); return s; }, b: Bild = () => B.zapfen({ d: p.d, z1: h(p.t1), s1: p.s1, z2: h(p.t2), s2: par1 ? 'rechtwinkligkeit' : 'parallelitaet' });
    const { x0, y0, k: kx } = B.zapfenEcke({ ty, dy: p.dy });
    return E([
      [gegGes(`obere Zeile ${h(p.t1)} mm, untere Zeile ${h(p.t2)} mm; Achse oben ${h(p.dx)} mm nach rechts und ${h(p.dy)} mm nach hinten`, 'Richtung der Zonen, grösste Schieflage nach rechts, Urteil, grösstes ⌀ der Zone'), b],
      [`Lies nur die obere Zeile. Die zwei Ebenen stehen ${par1 ? 'parallel' : 'rechtwinklig'} zu B. Stell sie dir von oben gesehen als zwei Glasplatten vor. Dazwischen steht die Achse.`, draufsicht(par1 ? 'par' : 'senk', h(p.t1))],
      [`a) An die Platten stösst die Achse nur ${par1 ? 'vorn und hinten' : 'links und rechts'} an. Den Platten entlang ist sie frei. Begrenzt wird also <b>${antwort('eb8', p, 0)}</b>.`, draufsicht(par1 ? 'par' : 'senk', h(p.t1))],
      [`b) Nach rechts begrenzen die Platten rechtwinklig zu B. Das ist die ${par1 ? 'untere' : 'obere'} Zeile: <b>${h(tx)} mm</b>. Nicht halbieren: Nur die Richtung ist fest, die Zone darf mit dem Zapfen mitwandern.`, mitZeilen(draufsicht('beide', h(ty), h(tx)), [`nach rechts höchstens ${h(tx)} mm`], { resultat: true })],
      [`c) Prüfe jede Richtung einzeln. Rechts: ${h(p.dx)} ${xs ? '>' : '≤'} ${h(tx)}. Hinten: ${h(p.dy)} ${ys ? '>' : '≤'} ${h(ty)}. Urteil: <b>${antwort('eb8', p, 2)}</b>.`, zone],
      [`d) Leg einen Kreis in das Rechteck. Er stösst zuerst in der schmalen Richtung an. Die kleinere Breite entscheidet: <b>⌀${h(d)} mm</b>.`, mitZeilen(dazu(zone, (s) => s.append(el('circle', { cx: x0 + (tx * kx) / 2, cy: y0 - (ty * kx) / 2, r: (d * kx) / 2, fill: C.M, 'fill-opacity': 0.25, stroke: C.M, 'stroke-width': 3 }))), [`grösstes ⌀ = ${h(d)} mm`], { resultat: true })],
      [`Kontrolle: Mit ⌀${h(Math.max(tx, ty))} würde der Kreis auf zwei Seiten aus dem Rechteck ragen. Dort wäre die Achse noch im Kreis, aber nach der Zeichnung schon Ausschuss.`, dazu(zone, (s) => { s.querySelectorAll(`text, [stroke="${C.L}"]`).forEach((x) => x.remove()); wo(s, x0 + (tx * kx) / 2 + (Math.max(tx, ty) * kx) / 2 + 14, y0 - (ty * kx) / 2 + 6, `⌀${h(Math.max(tx, ty))}`, '#d32f2f'); s.append(el('circle', { cx: x0 + (tx * kx) / 2, cy: y0 - (ty * kx) / 2, r: (Math.max(tx, ty) * kx) / 2, fill: 'none', stroke: '#d32f2f', 'stroke-width': 3, 'stroke-dasharray': '9 6' })); })],
    ]);
  },
};
