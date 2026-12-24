// Bild-Erklärung zu Kap. 14 Zylinder (dg1–dg7): Schnitt, Hilfsebene, Durchdringung, Abwicklung Punkt für Punkt.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { marke, ABC } from '../ansichten/erklaerung-bilder';
import { strich } from '../bemassung/erklaerung-bilder';
import { breiteBei, dreiSchnitte, langeAchse, projLaenge, schablone, stutzenAufgabe, stutzenLoesung, zapfenWahl, type Drauf, type Lage } from './bilder14';
import { blech, einzug, mantel, stutzen, zapfen, type Kante } from './bilder14b';
import { RAD, abwickeln, bogenB, bolzenBau, dreieck, knickDreieck, knickLeer, kreisTeilung, mm, schraegVonLinks, stopfenBau, stopfenKlapp, umgeklappt, zapfenBau } from './erklaerung-bilder';
import { KOLLEGE } from './kap14b';

const LAGE: Record<Lage, [string, string]> = {
  recht: ['Die Schnittlinie steht rechtwinklig zur Achse. Du siehst den Querschnitt des Stabs. Überall ist der Rand gleich weit von der Achse weg.', 'einen <b>Kreis</b>'],
  parallel: ['Die Schnittlinie läuft parallel zur Achse. Zwei Ränder sind gerade Mantellinien. Die Enden sind gerade, weil der Stab gerade abgesägt ist.', 'ein <b>Rechteck</b>'],
  schraeg: ['Die Schnittlinie steht schräg zur Achse. Quer bleibt die Breite gleich dem ⌀. In der Länge ist die Fläche gestreckt.', 'eine <b>Ellipse</b>'],
};
const tan = (w: number) => Math.tan(w * RAD), sin = (w: number) => Math.sin(w * RAD);

export const ZYLINDER: SchrittMap = {
  dg1: (p: { ord: Lage[] }) => {
    const n = ABC[p.ord.indexOf('recht')], q = ABC[p.ord.indexOf('schraeg')], b: Bild = () => dreiSchnitte(p.ord);
    return E([
      ['Schau bei jedem Stab nur auf einen Winkel: zwischen der Schnittlinie und der Mittellinie. Er bestimmt die Form.', b],
      ...p.ord.map((x, i): [string, Bild] => [`${'abc'[i]}) Schnitt ${ABC[i]}-${ABC[i]}: ${LAGE[x][0]} Klappst du die gelbe Fläche zu dir, siehst du ${LAGE[x][1]}.`, umgeklappt(x)]),
      ['Kein Trapez: Dafür müssten die zwei langen Seiten schräg zueinander laufen. Mantellinien am Zylinder sind aber parallel.', () => dreiSchnitte(p.ord, true)],
      [`d) Wahre Grösse siehst du nur rechtwinklig von vorn. Schaust du von links, geht der Blick entlang der Achse. Er trifft <b>${n}-${n}</b> rechtwinklig.`, umgeklappt('recht')],
      [`Falle: Auch ${q}-${q} sieht von links aus wie ein Kreis. In Wahrheit ist es eine Ellipse. Sie erscheint nur verkürzt.`, schraegVonLinks],
    ]);
  },
  dg2: (p: { d: number; al: number; l: number; ord: Drauf[] }) => {
    const e = projLaenge(p.d, p.al), A = ABC[p.ord.findIndex((x) => x !== 'gerade' && Math.abs(x - e) < 1e-6)], b: Bild = () => zapfenWahl(p), G = ABC[p.ord.indexOf('gerade')];
    return E([
      [gegGes(`Zapfen ${l(`⌀${p.d}`)}, Schräge ${l(`${p.al}°`)} zur Achse`, 'passende Draufsicht, Länge der Schnittfläche in D'), b],
      ['Die Draufsicht steht genau unter V. Lote darum den Anfang und das Ende der Schräge nach unten. Dazwischen liegt die Schnittfläche.', zapfenBau(p, 1)],
      [`Die Breite ändert sich durch den Schnitt nicht. Sie bleibt ${p.d} mm. Jetzt kennst du den Rahmen der Schnittfläche.`, zapfenBau(p, 2)],
      ['Einen Punkt dazwischen gibt dir eine waagrechte <b>Hilfsebene</b>. In SL schneidet sie den Kreis. Über die 45°-Linie kommt die Breite in die Draufsicht.', zapfenBau(p, 3)],
      ['Mit genug Punkten entsteht eine runde Kurve. Schräg geschnitten gibt eine Ellipse, keine gerade Kante.', zapfenBau(p, 4)],
      [`b) In V steckt ein rechtwinkliges Dreieck. Der ⌀ liegt gegenüber von ${p.al}°. Die gesuchte Länge liegt am Winkel. Also passt der Tangens.`, dreieck(e, p.d, ['?', `d = ${p.d}`, ''], { winkel: `${p.al}°`, neu: 0 })],
      [`b) ${eq(`l_D = ${p.d} mm : tan ${p.al}° = ${p.d} mm : ${fmt(tan(p.al), 4)} = <b>${mm(e)}</b>`)}`, mitZeilen(dreieck(e, p.d, [mm(e), `d = ${p.d}`, ''], { winkel: `${p.al}°`, neu: 0 }), [`l_D = ${p.d} mm : tan ${p.al}° = ${mm(e)}`], { resultat: true })],
      [`a) ${p.al === 45 ? 'Länge und Breite sind gleich. Bei 45° sieht die Ellipse von oben aus wie ein Kreis.' : `Die Fläche ist mit ${mm(e)} ${e > p.d ? 'länger' : 'kürzer'} als breit (${p.d} mm).`} Das zeigt <b>Bild ${A}</b>. Bild ${G} hat eine gerade Kante. Die gäbe es nur an einem Absatz.`, marke(marke(b, A, true, 0, 32), G, false, 0, 32)],
    ]);
  },
  dg3: (p: { d: number; al: number; h: number; x: number }) => {
    const e = projLaenge(p.d, p.al), B = breiteBei(p.d, p.x), w = langeAchse(p.d, p.al), r = p.d / 2;
    return E([
      [gegGes(`Stopfen ${l(`⌀${p.d}`)}, Schräge ${l(`${p.al}°`)} zur Achse, Hilfsebene bei ${l(`x = ${p.x} mm`)}`, 'Höhe in SL, Breite b, wahre Länge'), () => stutzenAufgabe(p)],
      ['V und SL haben gleiche Höhen. Ziehe vom tiefsten und vom höchsten Punkt der Schräge waagrechte Linien nach SL. Dazwischen liegt die Ellipse.', stopfenBau(p, 1)],
      [`a) Die Höhe liegt am Winkel, der ⌀ gegenüber. ${eq(`${p.d} mm : tan ${p.al}° = ${p.d} mm : ${fmt(tan(p.al), 4)} = <b>${mm(e)}</b>`)}`, mitZeilen(stopfenBau(p, 1, { e: fmt(e, 1) }), [`${p.d} mm : tan ${p.al}° = ${mm(e)}`], { resultat: true })],
      ['b) Jetzt ein Zwischenpunkt. Lege eine waagrechte Hilfsebene durch die Schräge. Lote den Schnittpunkt in die Draufsicht. Die blaue Sehne im Kreis ist b.', stopfenBau(p, 2)],
      [`b) Vom Mittelpunkt aus: r ist die schräge Seite, x eine kurze. Pythagoras gibt die halbe Sehne. ${eq(`√(${r}² − ${p.x}²) = ${mm(B / 2, 2)}`)}`, dreieck(B / 2, p.x, ['b : 2', `x = ${p.x}`, `r = ${r}`], { neu: 0 })],
      [`b) Die Sehne reicht nach vorn und nach hinten: mal zwei. ${eq(`b = 2 · ${mm(B / 2, 2)} = <b>${mm(B)}</b>`)}`, mitZeilen(stopfenBau(p, 2), [`b = 2 · ${mm(B / 2, 2)} = ${mm(B)}`], { resultat: true })],
      ['d) Trage b in SL auf der gleichen Höhe ab. Halb nach links, halb nach rechts. Die Breite kommt also <b>aus dem Kreis in der Draufsicht</b>.', stopfenBau(p, 3)],
      ['Wiederhole das mit weiteren Hilfsebenen. Dann verbindest du die Punkte zu einer glatten Ellipse.', stopfenBau(p, 4)],
      [`c) Klappe die Fläche rechtwinklig zur Schräge heraus. Jetzt siehst du die wahre Länge. ${eq(`l = ${p.d} mm : sin ${p.al}° = ${p.d} mm : ${fmt(sin(p.al), 4)} = <b>${mm(w)}</b>`)}`, mitZeilen(stopfenKlapp(p, `l = ${fmt(w, 1)}`), [`l = ${p.d} mm : sin ${p.al}° = ${mm(w)}`], { resultat: true })],
      [`Kontrolle mit Pythagoras am Dreieck in V: ${eq(`√(${p.d}² + ${fmt(e, 1)}²) = ${fmt(Math.hypot(p.d, +e.toFixed(1)), 1)} mm`)}. Das ist die wahre Länge. Deine Zeichnung sollte so aussehen.`, () => stutzenLoesung(p)],
    ]);
  },
  dg4: (p: { d: number; al: number }) => {
    const e = projLaenge(p.d, p.al), w = langeAchse(p.d, p.al), f = +e.toFixed(1), g = Math.asin(tan(p.al)) / RAD, b: Bild = () => schablone({ ...p, f });
    return E([
      [gegGes(`Rohr ${l(`⌀${p.d}`)}, Schnitt ${l(`${p.al}°`)}, Schablone ${l(`${mm(e)} × ${p.d} mm`)}`, 'Fehler, richtige Länge, passender Winkel'), b],
      ['Die Breite stimmt, denn quer zur Schräge bleibt immer der ⌀. Prüfe also nur die Länge. Woher könnte Lea sie haben?', hebe(b, fmt(f, 1))],
      ['a) Von oben siehst du die Schräge nur als ihren Schatten. Er ist kürzer als die Schräge selbst.', zapfenBau(p, 4)],
      [`a) Der Schatten misst ${eq(`${p.d} mm : tan ${p.al}° = ${mm(e)}`)}. Genau das ist Leas Länge. <b>Sie hat die Länge aus der Draufsicht genommen.</b>`, dreieck(e, p.d, [mm(e), `d = ${p.d}`, '?'], { winkel: `${p.al}°`, neu: 0 })],
      ['b) Die Platte liegt auf der Schräge. Du brauchst also die schräge Seite, die Hypotenuse. Gegenüber vom Winkel liegt d: Sinus.', stopfenKlapp({ ...p, h: 0 }, 'l = ?')],
      [`b) ${eq(`l = ${p.d} mm : sin ${p.al}° = ${p.d} mm : ${fmt(sin(p.al), 4)} = <b>${mm(w)}</b>`)}`, mitZeilen(dreieck(e, p.d, [mm(e), `d = ${p.d}`, `l = ${mm(w)}`], { winkel: `${p.al}°`, neu: 2 }), [`l = ${p.d} mm : sin ${p.al}° = ${mm(w)}`], { resultat: true })],
      [`c) Umgekehrt: Leas Länge soll die schräge Seite sein. ${eq(`sin α = d : l = ${p.d} mm : ${mm(e)} = ${fmt(p.d / f, 3)}`)}, also <b>α = ${fmt(g, 1)}°</b>.`, mitZeilen(dreieck(p.d / tan(g), p.d, ['', `d = ${p.d}`, `l = ${mm(e)}`], { winkel: 'α', neu: 2 }), [`sin α = ${fmt(p.d / f, 3)}, also α = ${fmt(g, 1)}°`], { resultat: true })],
      [`Kontrolle: ${fmt(g, 1)}° ist grösser als ${p.al}°. Der Schnitt steht steiler zur Achse, also ist die Fläche kürzer. Das passt zur zu kurzen Schablone.`, () => schablone({ ...p, f }, true)],
    ]);
  },
  dg5: (p: { D: number; d: number; o: Kante[] }) => {
    const R = p.D / 2, r = p.d / 2, e = einzug(R, r), x = R - e, gl = p.D === p.d, A = ABC[p.o.indexOf(gl ? 'spitz' : 'kurve')], F = ABC[p.o.indexOf(gl ? 'kurve' : 'gerade')], b: Bild = () => zapfen(p.D, p.d, { auswahl: p.o });
    const m = (q: Bild, t: string, g: boolean) => marke(q, t, g, -24, 2);
    return E([
      [gegGes(`Bolzen ${l(`D = ${p.D} mm`)}, Querzapfen ${l(`d = ${p.d} mm`)}, Achsen rechtwinklig`, 'richtige Kante, Einzug e'), b],
      ['Suche einzelne Punkte der Kante. Punkt 1: Eine waagrechte <b>Hilfsebene</b> schneidet in SL den Kreis des Zapfens. Die Höhe ist damit bekannt.', bolzenBau(p.D, p.d, 1)],
      ['Punkt 2: Lote nach unten, über die 45°-Linie und hinüber in die Draufsicht. Dort triffst du den Kreis des Bolzens. Auf ihm muss der Punkt liegen.', bolzenBau(p.D, p.d, 2)],
      ['Punkt 3: Gehe senkrecht hinauf nach V. Wo die Linie die Höhe der Hilfsebene trifft, liegt ein Punkt der Kante.', bolzenBau(p.D, p.d, 3)],
      [`a) Mehr Hilfsebenen geben mehr Punkte. ${gl ? 'Bei gleichen Durchmessern liegen sie auf zwei Geraden bis zur Achse' : 'Sie bilden einen Bogen, der sich zur Achse des Bolzens wölbt'}.`, bolzenBau(p.D, p.d, 4)],
      [`a) Das zeigt <b>Bild ${A}</b>. ${gl ? `Bild ${F} hat einen Bogen. Der gehört zu einem dünneren Zapfen.` : `Bild ${F} ist gerade. Das gäbe es nur an einer ebenen Fläche, der Bolzen ist aber rund.`}`, m(m(b, A, true), F, false)],
      [gl ? 'b) Am weitesten geht die Kante auf der Höhe der Zapfenachse. Der Zapfen ist so breit wie der Bolzen. Darum reicht sie bis zur Achse.' : 'b) Am weitesten geht die Kante auf der Höhe der Zapfenachse. In D entsteht ein rechtwinkliges Dreieck: R schräg, r senkrecht.', bolzenBau(p.D, p.d, 5)],
      [`b) Waagrecht bleibt der Abstand zur Achse. ${eq(`√(R² − r²) = √(${R}² − ${r}²) = ${mm(x)}`)}${gl ? '. Die Kante trifft also die Achse.' : ''}`, gl ? mitZeilen(bolzenBau(p.D, p.d, 5), [`√(${R}² − ${r}²) = 0 mm`]) : dreieck(x, r, [mm(x), `r = ${r}`, `R = ${R}`], { neu: 0 })],
      [`b) Der Rest bis zur Mantellinie ist e. ${eq(`e = ${R} mm − ${mm(x)} = <b>${mm(e)}</b>`)}`, mitZeilen(bolzenBau(p.D, p.d, 5, `e = ${fmt(e, Number.isInteger(e) ? 0 : 1)}`), [`e = ${R} mm − ${mm(x)} = ${mm(e)}`], { resultat: true })],
      [gl ? `Kontrolle: Bei gleichen Durchmessern muss e gleich R sein. ${eq(`e = ${mm(e)} = R`)}` : `Kontrolle: Der Bogen darf nicht bis zur Achse reichen, denn der Zapfen ist dünner. ${eq(`e = ${mm(e)}`)} ist kleiner als ${eq(`R = ${R} mm`)}.`, () => zapfen(p.D, p.d, { loesung: true, e: `e = ${fmt(e, Number.isInteger(e) ? 0 : 1)}` })],
    ]);
  },
  dg6: (p: { L: number; h0: number; h6: number; n: number }) => {
    const d = p.L / Math.PI, t = d / (p.h6 - p.h0), al = Math.atan(t) / RAD, h = mantel(d, p.h0, al, p.n), dg = +d.toFixed(1), x = (dg / 2) * (1 - Math.cos(30 * p.n * RAD)), q = { d, h0: p.h0, alpha: al }, dh = p.h6 - p.h0; // dg = gezeigter d: damit gehen alle Zeilen auf
    const b: Bild = () => blech(q, { L: fmt(p.L, 1), min: fmt(p.h0), max: fmt(p.h6) }, p.n), mitte = (p.h0 + p.h6) / 2;
    return E([
      [gegGes(`Blech ${l(`L = ${mm(p.L)}`)}, kürzeste Linie ${l(`${p.h0} mm`)}, längste ${l(`${p.h6} mm`)}`, `d, α und h_${p.n}`), b],
      ['a) Rolle das Blech in Gedanken zusammen. Linie 0 und Linie 12 treffen sich an der Naht. Die Länge L wird zum Umfang des Rohrs.', hebe(b, fmt(p.L, 1))],
      [`a) Umfang durch π gibt den Durchmesser. ${eq(`d = ${mm(p.L)} : π = <b>${mm(d)}</b>`)}`, mitZeilen(() => stutzen(q, {}), [`d = ${mm(p.L)} : π = ${mm(d)}`], { resultat: true })],
      [`b) Schau in V nur das Stück über der kürzesten Linie an. Es ist ein rechtwinkliges Dreieck. Hoch ist es ${eq(`${p.h6} mm − ${p.h0} mm = ${dh} mm`)}, breit d.`, dreieck(d, dh, [`d = ${mm(d)}`, `${dh} mm`, ''], { neu: 1 })],
      [`b) α liegt zwischen Schnitt und Achse. Die Achse ist senkrecht, also liegt d gegenüber. ${eq(`tan α = ${mm(d)} : ${dh} mm = ${fmt(dg / dh, 4)}`)}, also <b>α = ${fmt(al, 1)}°</b>.`, mitZeilen(dreieck(dh, d, [`${dh} mm (Achse)`, `d = ${mm(d)}`, 'Schnitt'], { winkel: 'α' }), [`tan α = ${fmt(dg / dh, 4)}, also α = ${fmt(al, 1)}°`], { resultat: true })],
      [`c) Linie ${p.n} liegt ${eq(`${p.n} · 30° = ${p.n * 30}°`)} neben der Naht. In V zählt nur der waagrechte Weg x von der Naht bis zur Linie.`, kreisTeilung(p.n)],
      [`c) ${eq(`x = r · (1 − cos φ) = ${mm(dg / 2, 2)} · (1 − cos ${p.n * 30}°) = ${mm(x, 2)}`)}`, mitZeilen(kreisTeilung(p.n, { x: `x = ${fmt(x, 1)}` }), [`x = ${mm(dg / 2, 2)} · (1 − cos ${p.n * 30}°) = ${mm(x, 2)}`])],
      [`c) Auf diesem Weg steigt der Schnitt um x : tan α. ${eq(`h_${p.n} = ${p.h0} mm + ${mm(x, 2)} : ${fmt(dg / dh, 4)} = <b>${mm(h)}</b>`)}`, mitZeilen(() => stutzen(q, { n: p.n, h0: fmt(p.h0), hn: `h_${p.n}` }), [`h_${p.n} = ${p.h0} mm + ${mm(x, 2)} : ${fmt(dg / dh, 4)} = ${mm(h)}`], { resultat: true })],
      [`Kontrolle: Linie 3 liegt auf der Achse, genau in der Mitte: ${eq(`(${p.h0} mm + ${p.h6} mm) : 2 = ${mm(mitte)}`)}. Linie ${p.n} liegt ${p.n < 3 ? 'näher bei der Naht, also muss sie kürzer' : 'hinter der Achse, also muss sie länger'} sein. ${mm(h)} passt.`, b],
    ]);
  },
  dg7: (p: { d: number; h0: number; alpha: number; n: number; k: number }) => {
    const r = p.d / 2, n = Math.min(p.n, 12 - p.n), q = { d: p.d, h0: p.h0, alpha: p.alpha }, L = Math.PI * p.d, B = L / 12, x = r * (1 - Math.cos(30 * n * RAD)), h3 = mantel(p.d, p.h0, p.alpha, 3, 'knick'), h = mantel(p.d, p.h0, p.alpha, p.n, 'knick'), b = knickLeer(q);
    const alle = [...Array(13)].map((_, i) => i);
    const K: [string, Bild][] = [
      ['Am Rand liegen die Linien in V enger. Echt ist ihr Abstand nur auf dem Kreis.', bogenB(q, `b = ${mm(B)}`)],
      ['Das Rohr wird an der Naht aufgeschnitten. Dort ist die kürzeste Linie. Also beginnt und endet das Blech mit ihr.', abwickeln(q, [0, 12])],
      ['Zwischen 0 und 3 ist der Rand eine Kurve. Mit nur zwei Punkten wird sie falsch gerade.', abwickeln(q, [0, 1, 2, 3])],
    ];
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, ${l(`h_0 = ${p.h0} mm`)}, ${l(`α = ${p.alpha}°`)}`, `L, h_3, h_${p.n}, Fehler des Kollegen`), b],
      [`a) Das Blech ist so lang wie der Umfang des Rohrs. ${eq(`L = π · ${p.d} mm = <b>${mm(L)}</b>`)}`, mitZeilen(strich(b, [226, 34 + (h3 * 124) / p.d, 226 + Math.PI * 124, 34 + (h3 * 124) / p.d]), [`L = π · ${p.d} mm = ${mm(L)}`], { resultat: true })],
      [`Teile Kreis und Grundlinie in 12 gleiche Teile. Ein Bogen b auf dem Kreis ist ein Abstand im Blech. ${eq(`b = ${mm(L)} : 12 = ${mm(B)}`)}`, bogenB(q, `b = ${mm(B)}`)],
      ['b) Die Schräge geht nur bis zur Achse. Das gelbe Dreieck ist also r breit. α liegt oben an der Achse, r liegt gegenüber.', knickDreieck(q, 3)],
      [`b) ${eq(`h_3 = ${p.h0} mm + ${r} mm : tan ${p.alpha}° = <b>${mm(h3)}</b>`)}. Übertrage die Höhe waagrecht ins Blech.`, mitZeilen(abwickeln(q, [3]), [`h_3 = ${p.h0} mm + ${r} mm : tan ${p.alpha}° = ${mm(h3)}`], { resultat: true })],
      [`c) ${p.n > 6 ? `Linie ${p.n} liegt hinter Linie ${n}. Beide sind gleich lang. ` : ''}Weg ab der Naht: ${eq(`x = ${r} mm · (1 − cos ${n * 30}°) = ${mm(x, 2)}`)}`, mitZeilen(kreisTeilung(n, { x: `x = ${fmt(x, 1)}` }), [`x = ${r} mm · (1 − cos ${n * 30}°) = ${mm(x, 2)}`])],
      [`c) ${eq(`h_${p.n} = ${p.h0} mm + ${mm(x, 2)} : tan ${p.alpha}° = <b>${mm(h)}</b>`)}`, mitZeilen(abwickeln(q, [n, 12 - n], { neu: p.n }), [`h_${p.n} = ${p.h0} mm + ${mm(x, 2)} : tan ${p.alpha}° = ${mm(h)}`], { resultat: true })],
      ['Übertrage so alle Höhen. Verbinde sie: Kurve von 0 bis 3, gerade bis 9, Kurve bis 12.', abwickeln(q, alle, { kurve: true })],
      [`d) ${K[p.k][0]} <b>${KOLLEGE[p.k][1]}</b>`, K[p.k][1]],
      [`Kontrolle: h_${p.n} muss zwischen h_0 und h_3 liegen. ${eq(`${p.h0} mm < ${mm(h)} < ${mm(h3)}`)} stimmt. Links und rechts ist das Blech gleich.`, () => stutzen({ ...q, form: 'knick' }, { n, h0: fmt(p.h0), hn: `h_${n}`, b: `b = ${mm(B)}` })],
    ]);
  },
};
