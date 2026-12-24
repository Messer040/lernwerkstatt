// Bild-Erklärung: stufenlose Getriebe (g36–g41, g58, g59) und Hauptspindel-Antrieb (g44–g46).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { antwort, bildVon, rahmen, ring, tafel, w } from './erklaerung-bilder';
import { planscheibe, reibArten, type Reib } from './mw/bilder';
import { breitkeil, kennlinieP, reibrad, spindelantrieb, type Kenn } from './stufenlos';

// breitkeil(): Schnitt bei x = 180, Ansicht bei x = 440; Antrieb y = 314, Abtrieb y = 114
const VORNE = (d1: number, d2: number, was: 1 | 2): [number, number, number] => [440, was === 1 ? 314 : 114, (was === 1 ? d1 : d2) * 0.4];

// kennlinieP(): Punkte auf der Leistungslinie
const kx = (k: Kenn, n: number) => 74 + (n / k.nX) * 490, kP = (k: Kenn, n: number) => 280 - 190 * Math.min(1, n / k.nE), kM = (k: Kenn, n: number) => 280 - 152 * (n <= k.nE ? 1 : k.nE / n);
const punkte = (b: Bild, k: Kenn, ns: number[], was: ('P' | 'M')[] = ['P']): Bild => dazu(b, (s) => ns.forEach((n) => was.forEach((x) =>
  s.append(el('circle', { cx: kx(k, n), cy: (x === 'P' ? kP : kM)(k, n), r: 8, fill: '#ffd84d', stroke: x === 'P' ? C.V : C.M, 'stroke-width': 3 })))));
const mom = (P: number, n: number) => (P * 1000) / (2 * Math.PI * (n / 60));
const drittel = (n: number) => fmt(n / 60, 3);

const RB: Record<Reib, [string, string]> = {
  scheibe: ['Das Rad lässt sich entlang seiner Welle schieben.', 'Es läuft dann weiter innen oder weiter aussen auf der Scheibe. Der wirksame Kreis auf der Scheibe wird kleiner oder grösser.'],
  kegel: ['Die Rolle lässt sich zwischen den zwei Kegeln schieben.', 'Sie berührt beide Kegel an einer anderen Stelle. Dort sind die Durchmesser anders.'],
  kugel: ['Die zwei Wellen lassen sich quer verschieben.', 'Die Kugel berührt die Scheiben dann weiter innen oder weiter aussen.'],
  kegelrad: ['Der Motor lässt sich mit seinem Kegel verschieben.', 'Das Gegenrad läuft dann an einer dickeren oder dünneren Stelle des Kegels.'],
  fest: ['', ''],
};
const feld = (i: number): [number, number, number, number] => [(i % 2) * 320 + 5, Math.floor(i / 2) * 280 + 5, 310, 270];

export const STUFENLOS_SCHRITTE: SchrittMap = {
  g36: (p: { lang: boolean }) => {
    const [d1, d2] = p.lang ? [80, 190] : [190, 80], B: Bild = () => breitkeil(d1, d2), t = p.lang ? 'langsamer' : 'schneller';
    return E([
      ['Nicht die Scheibengrösse zählt, sondern wo der Riemen läuft. Such die blau gestrichelten Kreise unten und oben.', B],
      [`Unten am Antrieb läuft der Riemen ${p.lang ? 'innen, nahe an der Welle: d_1 ist klein' : 'weit aussen: d_1 ist gross'}. Oben ist es umgekehrt: d_2 ist ${p.lang ? 'gross' : 'klein'}.`, ring(B, VORNE(d1, d2, 1), VORNE(d1, d2, 2))],
      [`Der Riemen ist überall gleich schnell. Auf dem ${p.lang ? 'grossen Kreis oben braucht er länger' : 'kleinen Kreis oben braucht er weniger lang'} für eine Umdrehung. Der Abtrieb dreht ${t}. a) Also ${antwort('g36', p, 0)}.`, ring(B, VORNE(d1, d2, 2))],
      [`b) Schau links in den Schnitt. Unten stehen die Scheiben ${p.lang ? 'weit auseinander, der Riemen sinkt nach innen' : 'eng zusammen, sie drücken den Riemen nach aussen'}. Oben ist es umgekehrt. Verstellt wurde ${antwort('g36', p, 1)}.`, rahmen(B, [118, 218, 124, 192], [118, 18, 124, 192])],
      ['Zwischen den Grenzen gibt es alle Stellungen. In der Mitte laufen beide Kreise gleich weit aussen. Dann ist i = 1.', () => breitkeil(135, 135)],
      ['Die Riemenlänge kann nicht der Grund sein: Der Riemen ist immer derselbe. Eben darum muss ein Kreis kleiner werden, wenn der andere wächst.', () => breitkeil(d2, d1)],
    ], {
      lesen: ['Links: Schnitt durch die Kegelscheiben. Rechts: Ansicht von vorne.', 'Braun: Breitkeilriemen.', 'Blau gestrichelt: wirksamer Durchmesser.'],
      alltag: 'Wie die Gangschaltung am Velo, aber ohne feste Gänge: Die Kette könnte auf jedem Durchmesser laufen.',
      falle: 'Den Aussendurchmesser der Scheibe nehmen. Es zählt der wirksame Durchmesser, also dort, wo der Riemen läuft.',
      test: 'Scheiben eng: Riemen läuft aussen, d gross. Antrieb klein und Abtrieb gross: ins Langsame.',
    });
  },

  g37: (p: { b: [number, number]; n1: number }) => {
    const [k, g] = p.b, nmin = (p.n1 * k) / g, nmax = (p.n1 * g) / k, A: Bild = () => breitkeil(k, g, { masse: true }), Z: Bild = () => breitkeil(g, k, { masse: true });
    return E([
      [gegGes(`${l(`d = ${k} mm bis ${g} mm`)} an beiden Paaren, gegenläufig, ${v(`n_1 = ${p.n1} /min`)}`, 'a) kleinste Drehzahl n_2,min, b) grösste Drehzahl n_2,max'), A],
      ['Der Riemen läuft an beiden Scheiben gleich schnell vorbei. Ein kleiner Kreis muss sich dafür öfter drehen als ein grosser.', ring(A, VORNE(k, g, 1), VORNE(k, g, 2))],
      [`a) Am langsamsten ist der Abtrieb, wenn er den grossen Kreis hat und der Antrieb den kleinen: ${l(`d_1 = ${k} mm`)}, ${l(`d_2 = ${g} mm`)}.`, hebe(A, `d_1 = ${k}`, `d_2 = ${g}`)],
      [`${eq(`${v('n_2,min')} = ${p.n1} /min · ${k} : ${g} ${w(nmin)} /min`)}. Die mm kürzen sich weg.`, mitZeilen(A, [`n_2,min = ${p.n1} · ${k} : ${g} ${w(nmin)} /min`], { resultat: true })],
      [`b) Jetzt die andere Grenze: Antrieb gross, Abtrieb klein. ${l(`d_1 = ${g} mm`)}, ${l(`d_2 = ${k} mm`)}.`, hebe(Z, `d_1 = ${g}`, `d_2 = ${k}`)],
      [`${eq(`${v('n_2,max')} = ${p.n1} /min · ${g} : ${k} ${w(nmax)} /min`)}.`, mitZeilen(Z, [`n_2,max = ${p.n1} · ${g} : ${k} ${w(nmax)} /min`], { resultat: true })],
      [`Kontrolle: Bei gleichen Kreisen wäre n_2 = n_1 = ${p.n1} /min. ${fmt(nmin)} liegt darunter, ${fmt(nmax)} darüber. Beide sind um den Faktor ${eq(`${g} : ${k} ${w(g / k)}`)} entfernt.`, () => breitkeil((k + g) / 2, (k + g) / 2, { masse: true })],
    ]);
  },

  g38: (p: { a: number; b: number; d2: number; n1: number }) => {
    const nmin = (p.n1 * p.a) / p.d2, nmax = (p.n1 * p.b) / p.d2, ge: [number, number] = [p.a, p.b];
    const R = (d: number, masse = true): Bild => () => reibrad(d, p.d2, { masse, geist: ge });
    return E([
      [gegGes(`${l(`d_1 = ${p.a} bis ${p.b} mm`)} (verstellbar), ${l(`d_2 = ${p.d2} mm`)} (fest), ${v(`n_1 = ${p.n1} /min`)}`, 'a) n_2,min, b) n_2,max'), R(p.b, false)],
      ['Scheibe und Reibring berühren sich nur im magenta Punkt. Dort laufen beide gleich schnell. Also gilt: n_1 · d_1 = n_2 · d_2.', ring(R(p.b, false), [150, 250, 13], [530, 250, 13])],
      ['Nur d_1 lässt sich verstellen. Es steht oben im Bruch. Kleines d_1 gibt also die kleine Drehzahl, grosses d_1 die grosse.', R(p.d2)],
      [`a) Der Reibring läuft nahe an der Mitte der Scheibe: ${eq(`${v('n_2,min')} = ${p.n1} /min · ${p.a} : ${p.d2} ${w(nmin)} /min`)}.`, mitZeilen(hebe(R(p.a), `d_1 = ${p.a}`), [`n_2,min = ${p.n1} · ${p.a} : ${p.d2} ${w(nmin)} /min`], { resultat: true })],
      [`b) Motor verschoben, der Reibring läuft weit aussen: ${eq(`${v('n_2,max')} = ${p.n1} /min · ${p.b} : ${p.d2} ${w(nmax)} /min`)}.`, mitZeilen(hebe(R(p.b), `d_1 = ${p.b}`), [`n_2,max = ${p.n1} · ${p.b} : ${p.d2} ${w(nmax)} /min`], { resultat: true })],
      [`Kontrolle: Bei d_1 = d_2 = ${p.d2} mm wären beide gleich schnell. ${p.a} ist kleiner, also muss ${fmt(nmin)} unter ${p.n1} liegen. ${p.b} ist grösser, also ${fmt(nmax)} darüber. Das passt.`, tafel([['d_1 in mm', 'n_2 in 1/min'], [String(p.a), fmt(nmin)], [String(p.d2), String(p.n1)], [String(p.b), fmt(nmax)]], [200, 220], [2])],
    ], {
      lesen: ['Blau: wirksamer Durchmesser d_1 der Antriebsscheibe und Verstellweg.', 'Braun: Reibring am Abtrieb, d_2 bleibt gleich.', 'Magenta Punkt: Berührstelle.'],
      alltag: 'Wie ein Rädchen auf einem drehenden Plattenteller: Aussen dreht es schnell, nahe der Mitte langsam.',
      falle: 'd_1 und d_2 vertauschen. Grosses d_1 heisst schneller Abtrieb.',
      test: 'Reibrad-Getriebe: d_1 verstellbar, d_2 fest, n_2 = n_1 · d_1 : d_2. Kraftschluss, rutscht bei Überlast.',
    });
  },

  g39: (p: { d1: number; d2: number; n1: number }) => {
    const n2 = (p.n1 * p.d1) / p.d2, i = p.d2 / p.d1, B = bildVon('g39', p), Z: Bild = () => reibrad(p.d1, p.d2, { masse: true }), ls = p.d1 < p.d2;
    return E([
      [gegGes(`${v(`n_1 = ${p.n1} /min`)}, ${v(`n_2 = ${fmt(n2)} /min`)}, ${l(`d_2 = ${p.d2} mm`)}`, 'a) d_1, b) i'), B],
      [`Schätze zuerst: Der Abtrieb soll ${ls ? 'langsamer' : 'schneller'} drehen als der Motor. Dann muss d_1 ${ls ? 'kleiner' : 'grösser'} sein als ${p.d2} mm.`, hebe(B, 'd_1 verstellbar')],
      ['Im Berührpunkt laufen Scheibe und Reibring gleich schnell: n_1 · d_1 = n_2 · d_2. Teile beide Seiten durch n_1. Dann steht d_1 allein.', ring(B, [150, 250, 13], [530, 250, 13])],
      [`a) ${eq(`${l('d_1')} = ${fmt(n2)} · ${p.d2} mm : ${p.n1} = ${l(`${p.d1} mm`)}`)}. Die Einheiten 1/min kürzen sich, es bleiben mm.`, mitZeilen(Z, [`d_1 = ${fmt(n2)} · ${p.d2} : ${p.n1} = ${p.d1} mm`], { resultat: true })],
      [`b) Drehzahl des Antriebs durch Drehzahl des Abtriebs: ${eq(`i = ${p.n1} : ${fmt(n2)} ${w(i)}`)}. ${ls ? 'Grösser als 1: ins Langsame.' : 'Kleiner als 1: ins Schnelle.'}`, mitZeilen(Z, [`i = ${p.n1} : ${fmt(n2)} ${w(i)}`], { resultat: true })],
      [`Kontrolle mit den Durchmessern: ${eq(`i = d_2 : d_1 = ${p.d2} : ${p.d1} ${w(i)}`)}. Gleicher Wert. Auch die Schätzung stimmt: ${p.d1} mm ist ${ls ? 'kleiner' : 'grösser'} als ${p.d2} mm.`, hebe(Z, `d_1 = ${p.d1}`, `d_2 = ${p.d2}`)],
    ]);
  },

  g40: (p) => E([
    ['Vergleiche mit einem Zahnradgetriebe: Dort gibt es nur feste Stufen. Was ist hier zwischen zwei Stellungen möglich?', bildVon('g40', p)],
    ['Eine Grenzstellung: unten kleiner Kreis, oben grosser Kreis. Der Abtrieb dreht am langsamsten.', () => breitkeil(80, 190)],
    [`Schiebt man die Scheiben langsam zusammen, wandert der Riemen ohne Sprung bis zur anderen Grenze. a) Darum: ${antwort('g40', p, 0)}.`, () => breitkeil(190, 80)],
    ['«Bleibt auch bei Überlast genau» stimmt nicht. Der Riemen hält nur durch Reibung. Wird die Last zu gross, rutscht er.', rahmen(() => breitkeil(135, 135), [150, 40, 60, 40], [150, 348, 60, 40])],
    [`b) Schau auf den Spalt zwischen den Scheiben. Gehen sie weit auseinander, fiele ein schmaler Riemen nach innen durch. Der breite bleibt an den Flanken. ${antwort('g40', p, 1)}.`, rahmen(() => breitkeil(80, 190), [120, 270, 120, 90])],
    ['Zähne hat dieser Riemen nicht. «Formschlüssig» wäre der Zahnriemen. Der läuft auf festen Zahnscheiben und lässt sich nicht stufenlos verstellen.', tafel([['Riemen', 'Schluss', 'stufenlos'], ['Breitkeilriemen', 'Reibung', 'ja'], ['Zahnriemen', 'Zähne', 'nein']], [220, 170, 150], [1])],
  ]),

  g41: (p) => E([
    ['Such im Bild die Stelle, an der die Kraft übergeht. Was hält die zwei Teile dort zusammen?', bildVon('g41', p)],
    ['Am magenta Punkt drückt der Reibring auf die glatte Scheibe. Es gibt keine Zähne. Nur die Reibung nimmt den Ring mit: Kraftschluss.', ring(() => reibrad(120, 180), [150, 250, 14])],
    [`a) Reibung hat eine Grenze. Blockiert der Abtrieb, ist sie überschritten. Der Motor dreht weiter, der Ring steht: ${antwort('g41', p, 0)}.`, ring(() => reibrad(120, 180), [150, 250, 14], [530, 250, 14])],
    ['«Die Zähne brechen» passt zu einem Zahnradgetriebe. Hier schützt das Durchrutschen vor Bruch. Auf Dauer wird der Ring aber heiss und nützt sich ab.', tafel([['Übertragung', 'Abtrieb blockiert'], ['Zähne (Formschluss)', 'Teile können brechen'], ['Reibung (Kraftschluss)', 'Ring rutscht durch']], [270, 270], [2])],
    ['b) Jetzt ist d_1 grösser. Die Scheibe hat aussen mehr Umfang. Pro Umdrehung schiebt sie den Ring weiter.', () => reibrad(220, 180)],
    [`n_1 und d_2 bleiben gleich, d_1 steht oben im Bruch: n_2 = n_1 · d_1 : d_2. Also ${antwort('g41', p, 1)}.`, mitZeilen(() => reibrad(220, 180), ['d_1 grösser: n_2 grösser'], { resultat: true })],
  ]),

  g58: (p: { r: Reib[]; ziel: Reib }) => {
    const B = bildVon('g58', p), P: Bild = () => reibArten(p.r, { pfeil: true }), iF = p.r.indexOf('fest'), iZ = p.r.indexOf(p.ziel), N = 'ABCD';
    const andere = [0, 1, 2, 3].filter((i) => i !== iF);
    return E([
      ['Stell dir bei jedem Bild vor, du verschiebst ein Teil. Berühren sich die Räder dann auf einem anderen Durchmesser?', B],
      [`${andere.map((i) => N[i]).join(', ')}: Hier gibt es eine Scheibe oder einen Kegel. Eine Scheibe hat innen kleine und aussen grosse Kreise. Ein Kegel ist an jeder Stelle verschieden dick.`, rahmen(B, ...andere.map(feld))],
      [`${N[iF]}: Zwei Zylinder. Verschiebst du ein Rad, ist der Durchmesser immer noch derselbe. a) Die feste Übersetzung hat also ${antwort('g58', p, 0)}.`, rahmen(B, feld(iF))],
      [`b) Jetzt Bild ${N[iZ]}. ${RB[p.ziel][0]} Man verschiebt also ${antwort('g58', p, 1)}.`, rahmen(P, feld(iZ))],
      [`${RB[p.ziel][1]} So ändert sich die Drehzahl ohne Stufen.`, dazu(() => reibArten([p.ziel], { pfeil: true }), (s) => s.querySelectorAll('text').forEach((t) => { if (t.textContent === 'A') t.textContent = N[iZ]; }))],
      [`c) Zähne siehst du nirgends. Die Teile werden aneinandergepresst, die braunen Beläge reiben. Alle vier übertragen ${antwort('g58', p, 2)}. Bei Überlast rutschen sie.`, P],
    ]);
  },

  g59: (p: { d1: number; x: number; n1: number }) => {
    const d2 = 2 * p.x, n2 = (p.n1 * p.d1) / d2, B = bildVon('g59', p), S = (x: number, t: string): Bild => () => planscheibe(p.d1, 260, x, { x: t, n1: `n_1 = ${p.n1}/min` });
    const nah = p.x / 2;
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${l(`x = ${p.x} mm`)}, ${v(`n_1 = ${p.n1} /min`)}`, 'a) d_2, b) n_2, c) und d) Wirkung einer anderen Stellung'), B],
      ['Das Rad rollt auf der Scheibe immer auf demselben Kreis. Die Mitte dieses Kreises ist die Scheibenachse. x ist also sein <b>Radius</b>.', hebe(B, `x = ${p.x} mm`)],
      [`a) Der Durchmesser ist doppelt so gross: ${eq(`${l('d_2')} = 2 · ${p.x} mm = ${l(`${d2} mm`)}`)}. Die Aussengrösse der Scheibe spielt keine Rolle.`, mitZeilen(B, [`d_2 = 2 · ${p.x} = ${d2} mm`], { resultat: true })],
      [`Am Berührpunkt laufen Rad und Scheibe gleich schnell, denn nichts rutscht: n_1 · d_1 = n_2 · d_2. Teile beide Seiten durch d_2.`, ring(B, [350 - (p.x * 330) / 260, 210, 15])],
      [`b) ${eq(`${v('n_2')} = ${p.n1} /min · ${p.d1} mm : ${d2} mm ${w(n2)} /min`)}.`, mitZeilen(B, [`n_2 = ${p.n1} · ${p.d1} : ${d2} ${w(n2)} /min`], { resultat: true })],
      [`c) Halb so weit aussen, bei x = ${fmt(nah)} mm, ist der Kreis halb so gross. Die Scheibe dreht doppelt so schnell. Allgemein: ${antwort('g59', p, 2)}.`, S(nah, `x = ${fmt(nah)} mm`)],
      [`d) Rechts der Achse schiebt das Rad die Scheibe auf der anderen Seite an. Wie bei einer Drehtür, die du links oder rechts anstösst: ${antwort('g59', p, 3)}.`, S(-p.x, 'andere Seite')],
      [`Kontrolle: ${eq(`${p.n1} · ${p.d1} = ${fmt(p.n1 * p.d1)}`)} und ${eq(`${fmt(n2, 2)} · ${d2} ${w(n2, 2)[0]} ${fmt(p.n1 * p.d1)}`)}. Beide Seiten sind gleich.`, mitZeilen(B, [`${p.n1} · ${p.d1} = ${fmt(p.n1 * p.d1)}`, `${fmt(n2, 2)} · ${d2} ${w(n2, 2)[0]} ${fmt(p.n1 * p.d1)}`])],
    ]);
  },

  g44: (p: { k: Kenn }) => {
    const k = p.k, B: Bild = () => kennlinieP(k), M: Bild = () => kennlinieP(k, { moment: true, mitte: true }), h = k.nE / 2;
    return E([
      ['Teile das Diagramm an der Knickstelle. Links davon steigt die Linie, rechts davon ist sie waagrecht. Merke dir dazu: P = 2 · π · n · M.', B],
      [`Links der Knickstelle: Bei halber Drehzahl (${h} /min) ist auch die Leistung halb. Bei ${k.nE} /min ist sie ganz.`, punkte(B, k, [h, k.nE])],
      [`a) P und n wachsen im gleichen Verhältnis. Dann muss der dritte Teil der Formel gleich bleiben: ${antwort('g44', p, 0)}. Grün siehst du es als waagrechte Linie.`, punkte(M, k, [h, k.nE], ['M'])],
      [`b) Rechts der Knickstelle ist die orange Linie waagrecht. Sie zeigt P. Gleich bleibt also ${antwort('g44', p, 1)}.`, punkte(B, k, [k.nE, k.nX])],
      [`c) Hier bleibt das Produkt n · M gleich. Von ${k.nM} auf ${k.nX} /min verdoppelt sich n. Für das Drehmoment heisst das: ${antwort('g44', p, 2)}.`, punkte(M, k, [k.nM, k.nX], ['M'])],
      [`Das Drehmoment bleibt nur links gleich. Rechts sinkt es: Bei ${k.nM} /min ist es noch ein Viertel, bei ${k.nX} /min noch ein Achtel vom Anfang.`, tafel([['n in 1/min', 'P', 'M'], [String(h), 'halb', 'ganz'], [String(k.nE), 'ganz', 'ganz'], [String(k.nM), 'ganz', '1/4'], [String(k.nX), 'ganz', '1/8']], [180, 140, 140], [3, 4])],
    ]);
  },

  g45: (k: Kenn) => {
    const B: Bild = () => kennlinieP(k, { mitte: true }), M: Bild = () => kennlinieP(k, { mitte: true, moment: true }), ns = [k.nE, k.nM, k.nX], W = k.P * 1000;
    const re = (n: number) => `${fmt(W)} W : (2 · π · ${drittel(n)} 1/s)`;
    return E([
      [gegGes(`${v(`P = ${fmt(k.P)} kW`)} ab ${k.nE} /min, Kennlinie im Bild`, `Drehmoment M bei a) ${k.nE}, b) ${k.nM}, c) ${k.nX} /min`), B],
      ['Alle drei Drehzahlen liegen auf dem waagrechten Teil. Der Motor gibt also dreimal dieselbe Leistung ab.', punkte(B, k, ns)],
      ['Grundformel: P = 2 · π · n · M. Teile beide Seiten durch 2 · π · n. Dann steht M allein.', punkte(B, k, ns)],
      [`Einheiten anpassen: ${eq(`P = ${fmt(k.P)} kW = ${fmt(W)} W`)}. Drehzahlen durch 60: ${ns.map((n) => `${n} /min → ${drittel(n)} 1/s`).join(', ')}.`, mitZeilen(B, [`P = ${fmt(W)} W`, ns.map((n) => drittel(n)).join('   ') + ' in 1/s'])],
      [`a) ${eq(`${m('M')} = ${re(ns[0])} ≈ ${m(`${fmt(mom(k.P, ns[0]), 1)} N·m`)}`)}.`, mitZeilen(punkte(M, k, [ns[0]], ['M']), [`M ≈ ${fmt(mom(k.P, ns[0]), 1)} N·m`], { resultat: true })],
      [`b) ${eq(`${m('M')} = ${re(ns[1])} ≈ ${m(`${fmt(mom(k.P, ns[1]))} N·m`)}`)}.`, mitZeilen(punkte(M, k, [ns[1]], ['M']), [`M ≈ ${fmt(mom(k.P, ns[1]))} N·m`], { resultat: true })],
      [`c) ${eq(`${m('M')} = ${re(ns[2])} ≈ ${m(`${fmt(mom(k.P, ns[2]))} N·m`)}`)}.`, mitZeilen(punkte(M, k, [ns[2]], ['M']), [`M ≈ ${fmt(mom(k.P, ns[2]))} N·m`], { resultat: true })],
      [`Kontrolle: ${k.nM} ist viermal ${k.nE}, also ein Viertel von M: ${eq(`${fmt(mom(k.P, ns[0]), 1)} : 4 ≈ ${fmt(mom(k.P, ns[0]) / 4)}`)}. ${k.nX} ist achtmal so viel, also ein Achtel: ${eq(`${fmt(mom(k.P, ns[0]), 1)} : 8 ≈ ${fmt(mom(k.P, ns[0]) / 8)}`)}.`, punkte(M, k, ns, ['M'])],
    ]);
  },

  g46: (p: { k: Kenn; i: number }) => {
    const B: Bild = () => spindelantrieb(p.i), { nE, nX, P } = p.k, a = mom(P, nE), b = mom(P, nX);
    const mot = (n: number) => `${fmt(P * 1000)} W : (2 · π · ${fmt(n / 60, 4)} 1/s)`;
    const MO: [number, number, number, number] = [156, 238, 272, 104], SP: [number, number, number, number] = [172, 46, 324, 132];
    return E([
      [gegGes(`${v(`P = ${fmt(P)} kW`)} von ${nE} bis ${nX} /min, Zahnriemen i = ${fmt(p.i)}`, `n_S und M_S an der Spindel, wenn der Motor mit ${nE} /min und mit ${nX} /min dreht`), B],
      [`Die kleine Scheibe sitzt am Motor, die grosse an der Spindel. Der Riemen übersetzt ins Langsame. Drehzahl durch i, Drehmoment mal i.`, rahmen(B, [48, 4, 76, 324])],
      [`a) ${eq(`${v('n_S')} = ${nE} /min : ${fmt(p.i)} ${w(nE / p.i)} /min`)}.`, mitZeilen(rahmen(B, SP), [`n_S = ${nE} : ${fmt(p.i)} ${w(nE / p.i)} /min`], { resultat: true })],
      [`Für b) brauchst du zuerst das Drehmoment am Motor, mit P in W und n in 1/s: ${eq(`${m('M_M')} = ${mot(nE)} ≈ ${fmt(a, 2)} N·m`)}.`, mitZeilen(rahmen(B, MO), [`M_M = ${fmt(P * 1000)} : (2 · π · ${fmt(nE / 60, 4)})`, `M_M ≈ ${fmt(a, 2)} N·m`])],
      [`b) An der Spindel: ${eq(`${m('M_S')} = ${fmt(a, 2)} N·m · ${fmt(p.i)} ≈ ${m(`${fmt(a * p.i, 1)} N·m`)}`)}.`, mitZeilen(rahmen(B, SP), [`M_S = ${fmt(a, 2)} · ${fmt(p.i)} ≈ ${fmt(a * p.i, 1)} N·m`], { resultat: true })],
      [`c) Motor auf Höchstdrehzahl: ${eq(`${v('n_S')} = ${nX} /min : ${fmt(p.i)} ${w(nX / p.i)} /min`)}.`, mitZeilen(rahmen(B, SP), [`n_S = ${nX} : ${fmt(p.i)} ${w(nX / p.i)} /min`], { resultat: true })],
      [`d) Am Motor ${eq(`${m('M_M')} = ${mot(nX)} ≈ ${fmt(b, 2)} N·m`)}. An der Spindel ${eq(`${m('M_S')} = ${fmt(b, 2)} N·m · ${fmt(p.i)} ≈ ${m(`${fmt(b * p.i, 1)} N·m`)}`)}.`, mitZeilen(rahmen(B, SP), [`M_M ≈ ${fmt(b, 2)} N·m`, `M_S = ${fmt(b, 2)} · ${fmt(p.i)} ≈ ${fmt(b * p.i, 1)} N·m`], { resultat: true })],
      [`Kontrolle: ${nX} ist achtmal ${nE}. Bei gleicher Leistung muss M_S ein Achtel sein: ${eq(`${fmt(a * p.i, 1)} : 8 ≈ ${fmt((a * p.i) / 8, 1)} N·m`)}. Das passt zu d).`, tafel([['Motor', 'n_S in 1/min', 'M_S in N·m'], [`${nE} /min`, fmt(nE / p.i), fmt(a * p.i, 1)], [`${nX} /min`, fmt(nX / p.i), fmt(b * p.i, 1)]], [170, 190, 190])],
    ]);
  },
};
