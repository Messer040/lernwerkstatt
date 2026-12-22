// Bild-Erklärung im Prüfungsstil, Teil 2: gemischte Schaltung, Rechenbuch, Arbeitsblatt ABE 1/14, Elektro-Rechenbuch (p24 bis p48).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ErklEigen } from '../../../core/types';
import { E, dazu, gegGes, hebe, nurBis, tausche, type Bild } from '../../../core/schritte';
import { el, txt } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { reihe } from '../reihenschaltung/bilder';
import { gemischt, knoten, parallel } from './bilder';
import { bezug, zweiQuellen, type Pfeile } from './bilder-abe';
import { ANWENDUNG, FEHLT, knBild, knFormel, knRechnung, type Kn } from './aufgaben-blatt';
import { einzelR, fehltR, parallelR as par, st, vorherR } from './rechnen';
import {
  A, FK, FR, V, Z, RZ, bilanz, bisZweig, ersatz, feld, gl, knotenAn, leitungen, mA, om, plus, rd, ring, seiten, summe, vergleich, weg, zweig, type Balken,
} from './erklaerung-bausteine';

const nackt = (t: string) => t.replace(/<[^>]+>/g, '');
const rBalken = (r: number[], R: number): Balken[] => [...r.map((x, k): Balken => [`R${k + 1}`, x, om(x)]), ['R', R, om(R)]];
const iBalken = (i: number[], t: (x: number) => string = A): Balken[] => i.map((x, k): Balken => [`I${k + 1}`, x, t(x)]);

/** Zwei Widerstände an U: R, I, I1, I2 (p29 und Probetest 9). */
export function rUndStroeme(p: { r1: number; r2: number; u: number }, punkte = false): ErklEigen {
  const R = par(p.r1, p.r2), i1 = p.u / p.r1, i2 = p.u / p.r2, I = i1 + i2, d = 3;
  const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: 'I1 = ?' }, { name: 'R2', wert: om(p.r2), i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I = ?' });
  const bI = tausche(b, ['I = ?', `I = ${A(I, d)}`]), b1 = tausche(bI, ['I1 = ?', `I1 = ${A(i1, d)}`]), b2 = tausche(b1, ['I2 = ?', `I2 = ${A(i2, d)}`]);
  const g = gl(rd(i1, d) + rd(i2, d), rd(I, d));
  return E([
    [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, ${l(`U = ${p.u} V`)}`, `a) R, b) ${m('I')}, c) ${f('I1')} und ${f('I2')}`), nurBis(b, 'mass')],
    [`Zuerst abschätzen: Zwei Wege sind leichter als einer. R muss kleiner werden als ${om(Math.min(p.r1, p.r2))}. Merk dir das für die Kontrolle.`, weg(nurBis(b, 'mass'), 0, 1)],
    [`a) Genau zwei Widerstände, also Produkt durch Summe: ${eq(`R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${p.r1 * p.r2} : ${p.r1 + p.r2} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: 'I = ?' }), `R = ${om(p.r1)} · ${om(p.r2)} : (${om(p.r1)} + ${om(p.r2)})`, `R = ${om(R)}`)],
    [`b) Diese Ersatzschaltung hat nur noch einen Widerstand. Der Gesamtstrom ist ${eq(`${m('I')} = ${l(`${p.u} V`)} : ${om(R)} = ${m(A(I, d))}`)}. Rechne mit dem ungerundeten R im Taschenrechner weiter.`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: `I = ${A(I, d)}` }), `I = U : R = ${p.u} V : ${om(R)}`, `I = ${A(I, d)}`)],
    [`c) Zurück zur echten Schaltung. An jedem Zweig liegen die vollen ${l(`${p.u} V`)}: ${eq(`${f('I1')} = ${p.u} V : ${om(p.r1)} = ${f(A(i1, d))}`)}`, RZ(zweig(seiten(b1), 0), `I1 = U : R1 = ${p.u} V : ${om(p.r1)}`, `I1 = ${A(i1, d)}`)],
    [`Der zweite Zweig gleich: ${eq(`${f('I2')} = ${p.u} V : ${om(p.r2)} = ${f(A(i2, d))}`)}`, RZ(zweig(b2, 1), `I2 = U : R2 = ${p.u} V : ${om(p.r2)}`, `I2 = ${A(i2, d)}`)],
    [`Kontrolle mit der Knotenregel: ${A(i1, d)} + ${A(i2, d)} ${g} ${A(I, d)}. Das ist I aus b).${g === '≈' ? ' Der kleine Rest kommt vom Runden.' : ''} Und ${om(R)} ist kleiner als ${om(Math.min(p.r1, p.r2))}.`, summe([['I1', i1, A(i1, d)], ['I2', i2, A(i2, d)]], ['I', I, A(I, d)])],
  ], punkte ? { test: 'Jede Teilfrage gibt einen Punkt. Schreibe immer: Formel, Zahlen mit Einheit, Resultat.' } : {});
}

/** Knoten mit fünf Strömen: Formel aufstellen und I5 rechnen (p39 und Probetest 7). a = Buchstabe der Formel, c = Buchstabe der Rechnung. */
export function knotenSchritte(p: Kn): { b: Bild; zu: string[]; ab: string[]; formel: [string, Bild]; bild: [string, Bild]; rechnen: [string, Bild]; kontrolle: [string, Bild] } {
  const b = () => knBild(p), n = (k: number) => (k === 4 ? 'I5 = ?' : `I${k + 1} = ${A(p.i[k])}`), alle = [0, 1, 2, 3, 4];
  const zu = alle.filter((k) => p.rein[k]), ab = alle.filter((k) => !p.rein[k]);
  const bal = (ks: number[], q: boolean): Balken[] => ks.map((k) => [`I${k + 1}`, p.i[k], q && k === 4 ? '?' : A(p.i[k])]);
  const [, , werte] = nackt(knRechnung(p)).split(' = '), form = nackt(knRechnung(p)).split(' = ')[1];
  const s = zu.reduce((a, k) => a + p.i[k], 0), t = (ks: number[]) => ks.map((k) => A(p.i[k])).join(' + ');
  return {
    b, zu: zu.map(n), ab: ab.map(n),
    formel: [`Links kommen alle zufliessenden Ströme, rechts alle abfliessenden: ${eq(knFormel(p))}`, Z(hebe(b, ...zu.map(n)), knFormel(p))],
    bild: [`Beide Reihen sind gleich lang. I5 steht auf der Seite «fliesst ${p.rein[4] ? 'zu' : 'ab'}». Nimm die ganze andere Seite und zieh ab, was neben I5 steht: ${eq(`I5 = ${form}`)}`, bilanz(bal(zu, true), bal(ab, true))],
    rechnen: [`Einsetzen: ${eq(`${f('I5')} = ${werte} = ${f(A(p.i[4]))}`)}`, RZ(tausche(b, ['I5 = ?', `I5 = ${A(p.i[4])}`]), `I5 = ${werte}`, `I5 = ${A(p.i[4])}`)],
    kontrolle: [`Kontrolle: Zu fliessen ${t(zu)} = ${A(s)}. Ab fliessen ${t(ab)} = ${A(ab.reduce((a, k) => a + p.i[k], 0))}. Beides ist gleich.`, bilanz(bal(zu, false), bal(ab, false))],
  };
}

/** Pfeile aus zweiQuellen: nur die ersten n fertig, die anderen gestrichelt. Reihenfolge: Quelle 1, Quelle 2, Motor, U. */
export const pfeileBis = (b: Bild, n: number): Bild => dazu(b, (s) => {
  Array.from(s.querySelectorAll('line')).filter((e) => e.getAttribute('stroke-width') === '3').slice(n).forEach((e) => { e.removeAttribute('marker-end'); e.setAttribute('stroke-dasharray', '7 5'); });
});
/** Anschluss der zweiten Quelle Schritt für Schritt (p36 und Probetest 8). */
export function quelleAnschliessen(oben: boolean, t: { i1: string; i2: string; im: string }) {
  const offen = () => zweiQuellen(oben, false, t), dran = (n: number, x: Partial<typeof t> = {}) => pfeileBis(() => zweiQuellen(oben, true, { ...t, ...x }), n);
  const farbe = (b: Bild) => leitungen(b, 110, 520, 60, 350);
  return { offen, dran, farbe, plus2: (b: Bild) => ring(b, 257, oben ? 184 : 226) };
}

/** Schaltzeichen statt Widerstands-Rechteck in reihe() mit zwei Teilen (i = 0 oder 1). */
const symbol = (b: Bild, i: number, art: 'sicherung' | 'schalter' | 'A' | 'M'): Bild => dazu(b, (s) => {
  const x = 298.75 + i * 187.5, y = 100, tinte = { stroke: '#18212b', 'stroke-width': 1.8 };
  if (art === 'sicherung') { s.append(el('line', { x1: x - 30, y1: y, x2: x + 30, y2: y, ...tinte })); return; }
  s.append(el('rect', { x: x - 32, y: y - 15, width: 64, height: 30, fill: '#fff' }));
  const weg = (x1: number, y1: number, x2: number, y2: number) => s.append(el('line', { x1, y1, x2, y2, ...tinte }));
  if (art === 'schalter') { weg(x - 32, y, x - 16, y); weg(x + 16, y, x + 32, y); weg(x - 16, y, x + 14, y - 13); return; }
  weg(x - 32, y, x - 17, y); weg(x + 17, y, x + 32, y);
  s.append(el('circle', { cx: x, cy: y, r: 17, fill: '#fff', ...tinte }));
  txt(s, x, y + 6, art, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 });
});

/** Kleiner Plan zu jeder Anwendung und die Begründung in eigenen Worten. */
const ANW_BILD: [Bild, string][] = [
  [() => parallel([{ name: 'Fernseher' }, { name: 'Kochherd' }], { U: '230 V', I: 'I' }), 'Der Fernseher soll laufen, auch wenn der Kochherd aus ist. Beide brauchen 230 V.'],
  [() => parallel([{ name: 'Drehmaschine' }, { name: 'Fräsmaschine' }], { U: 'U', I: 'I' }), 'Schaltest du die Drehmaschine aus, muss die Fräsmaschine weiterlaufen. Jede hat ihren eigenen Zweig.'],
  [() => parallel([{ name: 'links', typ: 'lampe' }, { name: 'rechts', typ: 'lampe' }], { U: '12 V', I: 'I' }), 'Fällt links aus, muss rechts weiter leuchten. Beide brauchen die volle Batteriespannung.'],
  [() => parallel([{ name: 'Lampe 1', typ: 'lampe' }, { name: 'Lampe 2', typ: 'lampe' }], { U: '230 V', I: 'I' }), 'Auf jeder Lampe steht 230 V. In Reihe bekäme jede nur einen Teil und wäre zu dunkel.'],
  [() => reihe([{ name: 'R_V', wert: 'Vorwiderstand' }, { name: 'LED', typ: 'led' }], { U: 'U', I: 'I' }), 'Die Leuchtdiode verträgt nur wenig Spannung. Der Vorwiderstand nimmt den Rest. Die Spannung wird also aufgeteilt.'],
  [symbol(() => reihe([{ name: '', wert: 'Sicherung' }, { name: 'Gerät' }], { U: 'U', I: 'I' }), 0, 'sicherung'), 'Die Sicherung muss den ganzen Strom vom Gerät spüren. Brennt sie durch, muss das Gerät aus sein.'],
  [symbol(() => reihe([{ name: '', wert: 'Schalter' }, { name: 'Lampe', typ: 'lampe' }], { U: 'U', I: 'I' }), 0, 'schalter'), 'Der Schalter soll den Weg zur Lampe öffnen. Das geht nur, wenn er im selben Weg liegt.'],
  [symbol(symbol(() => reihe([{ name: '', wert: 'Strommesser' }, { name: '', wert: 'Motor' }], { U: 'U', I: 'I' }), 0, 'A'), 1, 'M'), 'Der Strommesser zählt, was durch ihn fliesst. Darum muss der ganze Motorstrom durch ihn hindurch.'],
];
export const anwSchritte = (idx: number[]): [string, Bild][] => idx.map((i, n) => [
  `${'abcd'[n]}) ${ANWENDUNG[i][0]}: ${ANW_BILD[i][1]} Also <b>${ANWENDUNG[i][1] ? 'parallel' : 'in Reihe'}</b>.`, ANW_BILD[i][0],
]);
export const anwRegel: [string, Bild][] = [
  ['Zwei Fragen helfen dir. Frage 1: Braucht jedes Teil die <b>volle Spannung</b> und soll es allein laufen? Dann ist es parallel. So sieht das aus: zwei eigene Wege.', weg(() => parallel([{ name: 'Verbraucher 1' }, { name: 'Verbraucher 2' }], { U: 'U', I: 'I' }), 0, 1)],
  ['Frage 2: Muss durch beide Teile <b>derselbe Strom</b> fliessen? Dann liegen sie hintereinander, also in Reihe. Es gibt nur einen Weg.', () => reihe([{ name: 'Teil 1' }, { name: 'Teil 2' }], { U: 'U', I: 'I' })],
];

/** Pluspol der Quelle in bezug() und Einfärbung der Leitungen. */
export const polRing = (b: Bild, oben: boolean) => ring(b, 47, oben ? 164 : 206);
export const polFarben = (b: Bild, oben: boolean) => leitungen(b, 70, 540, oben ? 70 : 300, oben ? 300 : 70);

export const TEIL2: SchrittMap = {
  // ---------- Gemischte Schaltung ----------
  p24: () => {
    const b = () => gemischt({ oben: [['R1', '']], links: [['R2', '']], rechts: [['R3', ''], ['R4', '']] });
    const b2 = () => gemischt({ oben: [['R1', '']], links: [['R2', '']], rechts: [['R34', '']] });
    return E([
      ['Gesucht ist der Gesamtwiderstand. Alles auf einmal geht nicht. Du ersetzt immer nur <b>eine</b> kleine Gruppe durch einen Widerstand. Welche zuerst?', b],
      ['Suche die Knoten. Dort teilt sich der Strom. Oben und unten ist je einer. Zwischen R1 und R2 liegt also ein Knoten: Diese zwei sind <b>nicht</b> in Reihe.', ring(ring(b, 370, 80), 370, 296)],
      ['a) Zwischen R3 und R4 ist kein Knoten. Durch beide fliesst derselbe Strom. Sie liegen in Reihe. Zuerst also <b>R3 + R4</b>.', Z(feld(b, [494, 118, 100, 168]), 'R34 = R3 + R4')],
      ['Neu zeichnen: Statt R3 und R4 steht dort nur noch R34. Die Schaltung ist einfacher geworden.', feld(b2, [494, 155, 100, 90])],
      ['b) Jetzt haben R2 und R34 oben und unten dieselben Knoten. Sie liegen parallel. Als Nächstes also <b>R2 parallel zu R34</b>.', Z(feld(b2, [344, 100, 250, 180]), 'R234 = R2 · R34 : (R2 + R34)')],
      ['Zum Schluss bleiben R1 und R234 übrig, hintereinander. Die addierst du. Jetzt ist es ein einziger Widerstand.', Z(() => reihe([{ name: 'R1' }, { name: 'R234' }]), 'R = R1 + R234')],
      ['Warum nicht zuerst R2 und R3? Unten an R3 hängt noch R4. R2 und R3 haben nur oben denselben Knoten. Parallel heisst: beide Enden verbunden.', ring(feld(b, [494, 118, 100, 90]), 520, 203, 13)],
    ], { falle: 'Nebeneinander gezeichnet heisst nicht parallel. Es zählt, ob beide Enden am selben Knoten hängen.', test: 'Innen anfangen, weit weg von der Quelle. Nach jedem Schritt die kleinere Schaltung neu zeichnen.' });
  },

  p25: (p) => {
    const r = p.c + p.d, q = par(p.b, r), R = p.a + q, I = p.U / R, u1 = I * p.a, u2 = p.U - u1, i2 = u2 / p.b;
    const o = (I = 'I = ?', Il = 'I2 = ?') => ({ U: `${p.U} V`, I, Il });
    const b = (I?: string, Il?: string) => () => gemischt({ oben: [['R1', om(p.a)]], links: [['R2', om(p.b)]], rechts: [['R3', om(p.c)], ['R4', om(p.d)]], ...o(I, Il) });
    const b2 = () => gemischt({ oben: [['R1', om(p.a)]], links: [['R2', om(p.b)]], rechts: [['R34', om(r)]], ...o() });
    const s2 = (I: string) => () => reihe([{ name: 'R1', wert: om(p.a) }, { name: 'R234', wert: om(q) }], { U: `U = ${p.U} V`, I });
    return E([
      [gegGes(`R1 = ${om(p.a)}, R2 = ${om(p.b)}, R3 = ${om(p.c)}, R4 = ${om(p.d)}, ${l(`U = ${p.U} V`)}`, `R, ${m('I')}, ${l('U1')} an R1, ${f('I2')} durch R2`), nurBis(b(), 'mass')],
      [`Fang innen an: R3 und R4 liegen ohne Knoten hintereinander, also in Reihe. ${eq(`R34 = ${om(p.c)} + ${om(p.d)} = ${om(r)}`)}`, Z(feld(b(), [494, 118, 125, 168]), `R34 = R3 + R4 = ${om(p.c)} + ${om(p.d)} = ${om(r)}`)],
      [`Neu gezeichnet: R34 liegt parallel zu R2. ${eq(`R234 = ${p.b} · ${r} : (${p.b} + ${r}) = ${om(q)}`)}`, Z(feld(b2, [344, 98, 275, 182]), `R234 = ${p.b} · ${r} : (${p.b} + ${r}) = ${om(q)}`)],
      [`a) Übrig bleiben zwei Widerstände in Reihe: ${eq(`R = ${om(p.a)} + ${om(q)} = ${om(R)}`)}`, RZ(s2('I = ?'), `R = R1 + R234 = ${om(p.a)} + ${om(q)}`, `R = ${om(R)}`)],
      [`b) Der Gesamtstrom gehört zum Gesamtwiderstand: ${eq(`${m('I')} = ${l(`${p.U} V`)} : ${om(R)} = ${m(A(I, 3))}`)}`, RZ(s2(`I = ${A(I, 3)}`), `I = U : R = ${p.U} V : ${om(R)}`, `I = ${A(I, 3)}`)],
      [`c) Zurück zur ganzen Schaltung. R1 liegt vor dem Knoten. Durch ihn fliesst der <b>ganze</b> Strom: ${eq(`${l('U1')} = ${om(p.a)} · ${A(I, 3)} = ${l(V(u1))}`)}`, RZ(feld(b(`I = ${A(I, 3)}`), [185, 55, 100, 100]), `U1 = R1 · I = ${om(p.a)} · ${A(I, 3)}`, `U1 = ${V(u1)}`)],
      [`Von den ${p.U} V sind ${V(u1)} an R1 verbraucht. Für die Parallelgruppe bleiben ${eq(`${p.U} V − ${V(u1)} = ${l(V(u2))}`)}. Diese liegen an R2.`, Z(feld(b(`I = ${A(I, 3)}`), [344, 98, 275, 182]), `U2 = U − U1 = ${p.U} V − ${V(u1)} = ${V(u2)}`)],
      [`d) ${eq(`${f('I2')} = ${l(V(u2))} : ${om(p.b)} = ${f(A(i2, 4))}`)}`, RZ(feld(b(`I = ${A(I, 3)}`, `I2 = ${A(i2, 4)}`), [344, 150, 125, 100]), `I2 = U2 : R2 = ${V(u2)} : ${om(p.b)}`, `I2 = ${A(i2, 4)}`)],
      [`Kontrolle: Durch R3 und R4 fliessen ${V(u2)} : ${om(r)} = ${A(u2 / r, 4)}. Mit I2 zusammen: ${A(i2 + u2 / r, 4)}. Das ist wieder I.`, summe([['I2', i2, A(i2, 4)], ['I3', u2 / r, A(u2 / r, 4)]], ['I', I, A(I, 4)])],
    ], { falle: `I2 mit den ganzen ${p.U} V rechnen. An R2 liegt nur, was nach R1 übrig bleibt.` });
  },

  p26: (p) => {
    const u = p.c * p.i, i2 = u / p.b, I = i2 + p.i, u1 = p.a * I, U = u1 + u, i3 = `I3 = ${A(p.i)}`;
    const b = (o: { U?: string; I?: string; Il?: string } = {}) => () => gemischt({ oben: [['R1', om(p.a)]], links: [['R2', om(p.b)]], rechts: [['R3', om(p.c)]], U: o.U ?? 'U = ?', I: o.I ?? 'I = ?', Il: o.Il, Ir: i3 });
    const g: [number, number, number, number] = [344, 98, 275, 182], R = p.a + par(p.b, p.c);
    return E([
      [gegGes(`R1 = ${om(p.a)}, R2 = ${om(p.b)}, R3 = ${om(p.c)}, ${f(i3)}`, `a) ${f('I2')}, b) ${m('I')}, c) ${l('U')}`), b()],
      ['Hier gehst du <b>rückwärts</b>: von innen zur Quelle. Fang bei R3 an. Dort kennst du Widerstand und Strom.', hebe(feld(b(), [494, 150, 125, 100]), i3, om(p.c))],
      [`Spannung an R3: ${eq(`${l('U3')} = ${om(p.c)} · ${A(p.i)} = ${l(V(u))}`)}`, Z(feld(b(), [494, 150, 125, 100]), `U3 = R3 · I3 = ${om(p.c)} · ${A(p.i)} = ${V(u)}`)],
      [`R2 hängt an denselben zwei Knoten wie R3. Also liegen auch an R2 ${l(V(u))}.`, ring(ring(feld(b(), g), 370, 80), 370, 296)],
      [`a) ${eq(`${f('I2')} = ${l(V(u))} : ${om(p.b)} = ${f(A(i2, 3))}`)}`, RZ(feld(b({ Il: `I2 = ${fmt(i2, 3)} A` }), [344, 150, 125, 100]), `I2 = U3 : R2 = ${V(u)} : ${om(p.b)}`, `I2 = ${A(i2, 3)}`)],
      [`b) Vor dem Knoten fliessen beide zusammen: ${eq(`${m('I')} = ${A(i2, 3)} + ${A(p.i)} = ${m(A(I, 3))}`)}`, RZ(ring(b({ I: `I = ${A(I, 3)}` }), 370, 80), `I = I2 + I3 = ${A(i2, 3)} + ${A(p.i)}`, `I = ${A(I, 3)}`)],
      [`c) Dieser ganze Strom geht durch R1: ${eq(`${l('U1')} = ${om(p.a)} · ${A(I, 3)} = ${l(V(u1))}`)}`, Z(feld(b({ I: `I = ${A(I, 3)}` }), [185, 55, 100, 100]), `U1 = R1 · I = ${om(p.a)} · ${A(I, 3)} = ${V(u1)}`)],
      [`R1 und die Parallelgruppe liegen hintereinander. Ihre Spannungen addierst du: ${eq(`${l('U')} = ${V(u1)} + ${V(u)} = ${l(V(U))}`)}`, RZ(b({ I: `I = ${A(I, 3)}`, U: V(U) }), `U = U1 + U3 = ${V(u1)} + ${V(u)}`, `U = ${V(U)}`)],
      [`Kontrolle über den Gesamtwiderstand: R2 parallel R3 = ${om(par(p.b, p.c))}, plus R1 = ${om(R)}. Dann I = ${V(U)} : ${om(R)} ${gl(rd(U) / rd(R), rd(I, 3))} ${A(I, 3)}. Stimmt.`, () => reihe([{ name: 'R1', wert: om(p.a) }, { name: 'R23', wert: om(par(p.b, p.c)) }], { U: `U = ${V(U)}`, I: `I = ${A(I, 3)}` })],
    ], { falle: 'U1 mit I3 rechnen. Durch R1 fliesst der ganze Strom I, nicht nur I3.' });
  },

  // ---------- Rechenbuch Metall, Fachkunde Metall ----------
  p27: (p) => {
    const g3 = (x: number) => fmt(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)))));
    const I1 = p.U / p.R1, I2 = p.R2.map((x: number) => p.U / x), R4 = par(p.R1, p.R2[3]), a = (x: number) => `${g3(x)} A`;
    const rt = (x: number) => (x >= 1000 ? `${fmt(x / 1000)} kΩ` : `${g3(x)} Ω`);
    const spalte = [4, 3, 2, 1, 0];
    const tab = (fertig: number, z?: number): Bild => dazu(() => versuchsTabelle(['R2', 'R', 'I1', 'I2', 'I'], p.R2.map((r2: number, i: number) => {
      const w = [rt(r2), rt(par(p.R1, r2)), a(I1), a(I2[i]), a(I1 + I2[i])];
      return i < fertig ? w : w.map((t, j) => (j === spalte[i] ? '?' : t));
    }), 'Versuchsreihe Parallelschaltung'), (s) => { if (z !== undefined) s.append(el('rect', { x: 20, y: 56 + z * 42, width: 600, height: 42, fill: '#ffd84d', 'fill-opacity': 0.25, stroke: '#e08a00', 'stroke-width': 3 })); });
    const plan = (r2: string, i2: string, I: string) => () => parallel([{ name: 'R1', wert: om(p.R1), i: `I1 = ${a(I1)}` }, { name: 'R2', wert: r2, i: i2 }], { U: `U = ${p.U} V`, I });
    return E([
      [gegGes(`${l(`U = ${p.U} V`)} und R1 = ${om(p.R1)} in jeder Zeile gleich, R2 ändert sich`, 'in jeder Zeile der Wert beim Fragezeichen'), tab(0)],
      [`Jede Zeile ist dieselbe Schaltung mit einem anderen R2. An R1 ändert sich nie etwas: ${eq(`${f('I1')} = ${p.U} V : ${om(p.R1)} = ${f(a(I1))}`)}. Dieser Wert gilt für alle Zeilen.`, zweig(plan('wechselt', 'I2', 'I'), 0)],
      [`Zeile 1, gesucht I. Beide Teilströme stehen da, also addieren: ${eq(`${m('I')} = ${a(I1)} + ${a(I2[0])} = ${m(a(I1 + I2[0]))}`)}`, Z(tab(1, 0), `I = I1 + I2 = ${a(I1 + I2[0])}`)],
      [`Zeile 2, gesucht I2. R2 und U sind bekannt: ${eq(`${f('I2')} = ${p.U} V : ${om(p.R2[1])} = ${f(a(I2[1]))}`)}. Auch I − I1 führt zum Ziel.`, Z(tab(2, 1), `I2 = U : R2 = ${p.U} V : ${om(p.R2[1])} = ${a(I2[1])}`)],
      [`Zeile 3, gesucht I1. Das hast du schon: ${eq(`${f('I1')} = ${f(a(I1))}`)}. Auch wenn R2 jetzt sehr gross ist, merkt R1 nichts davon.`, Z(tab(3, 2), `I1 = U : R1 = ${a(I1)}`)],
      [`Zeile 4, gesucht R. Produkt durch Summe: ${eq(`R = ${p.R1} · ${p.R2[3]} : (${p.R1} + ${p.R2[3]}) = ${g3(R4)} Ω`)}`, Z(tab(4, 3), `R = ${p.R1} · ${p.R2[3]} : ${p.R1 + p.R2[3]} = ${g3(R4)} Ω`)],
      [`Zeile 5, gesucht R2. Nimm den Strom von <b>diesem</b> Zweig, also I2: ${eq(`R2 = ${p.U} V : ${a(I2[4])} = ${om(p.R2[4])}`)}`, Z(tab(5, 4), `R2 = U : I2 = ${p.U} V : ${a(I2[4])} = ${om(p.R2[4])}`)],
      [`Kontrolle mit Zeile 4: R muss kleiner sein als R1 = ${om(p.R1)}. ${g3(R4)} Ω passt. Je grösser R2, desto näher kommt R an R1.`, vergleich([['R1', p.R1, om(p.R1)], ['R2', p.R2[3], om(p.R2[3])], ['R', R4, `${g3(R4)} Ω`]])],
    ], { lesen: ['Jede Zeile ist eine Messung. Die Spalten sind die Grössen.', 'In jeder Zeile sind genug Werte bekannt, um den fehlenden zu rechnen.'], falle: 'In Zeile 5 den Gesamtstrom nehmen. U : I gibt R, nicht R2.' });
  },

  p28: () => {
    const b = () => parallel([{ name: 'Kühlschrank' }, { name: 'Lampe', typ: 'lampe' }, { name: 'Bohrmaschine' }], { U: 'U = 230 V', I: 'I', gross: true });
    const aus = () => parallel([{ name: 'Kühlschrank' }, { name: 'Lampe', typ: 'offen' }, { name: 'Bohrmaschine' }], { U: 'U = 230 V', I: 'I', gross: true });
    const re = () => reihe([{ name: 'V1' }, { name: 'V2' }, { name: 'V3' }], { U: 'U = 230 V', gross: true });
    // Unterbruch zwischen V1 und V2 (Leitung oben)
    const reAus = dazu(re, (s) => {
      const li = Array.from(s.querySelectorAll('line')).find((e) => e.getAttribute('y1') === e.getAttribute('y2') && Number(e.getAttribute('x1')) > 180)!;
      const x = (Number(li.getAttribute('x1')) + Number(li.getAttribute('x2'))) / 2, y = Number(li.getAttribute('y1'));
      s.append(el('rect', { x: x - 12, y: y - 8, width: 24, height: 16, fill: '#fff' }));
      for (const d of [-12, 12]) s.append(el('line', { x1: x + d - 5, y1: y + 9, x2: x + d + 5, y2: y - 9, stroke: '#c2410c', 'stroke-width': 3 }));
    });
    return E([
      ['Drei Fragen zum Unterbruch: Was passiert in Reihe, was parallel, und warum ist im Haus fast alles parallel? Zähle in jedem Bild die Stromwege.', b],
      ['In <b>Reihe</b> gibt es nur einen Weg. Der Strom muss nacheinander durch alle drei Verbraucher.', re],
      ['a) Jetzt ist die Leitung an einer Stelle offen. Der einzige Weg ist unterbrochen. <b>Kein Verbraucher</b> bekommt mehr Strom. Alle sind aus.', reAus],
      ['b) <b>Parallel</b> hat jeder Verbraucher seinen eigenen Weg. Ist der Zweig der Lampe offen, ist <b>nur diese Lampe</b> aus. Die Wege der anderen sind noch geschlossen.', weg(aus, 0, 2)],
      ['c) Jedes Gerät hängt direkt an beiden Leitungen. Es bekommt die <b>vollen 230 V</b> und läuft für sich allein.', seiten(b)],
      ['Warum nicht «weil der Gesamtstrom kleiner wird»? Parallel wird er sogar grösser, denn jedes Gerät zieht seinen Strom dazu. Darum braucht es eine Sicherung.', hebe(knotenAn(b), 'I')],
    ]);
  },

  // ---------- Arbeitsblatt ABE 1/14 ----------
  p29: (p) => rUndStroeme(p),

  p30: (p) => {
    const i5 = p.i1 + p.i2 + p.i4 - p.i3, zu = p.i1 + p.i2 + p.i4;
    const b = (r3?: boolean, r5?: boolean, t5 = 'I5 = ?') => () => knoten([{ name: `I1 = ${A(p.i1)}`, rein: true }, { name: `I2 = ${A(p.i2)}`, rein: true }, { name: `I3 = ${A(p.i3)}`, rein: r3 }, { name: `I4 = ${A(p.i4)}`, rein: true }, { name: t5, rein: r5 }], 'Stromverzweigungspunkt');
    const zuB: Balken[] = [['I1', p.i1, A(p.i1)], ['I2', p.i2, A(p.i2)], ['I4', p.i4, A(p.i4)]];
    return E([
      [gegGes(`${eq('I1 + I2 + I4 = I3 + I5')}, ${f(`I1 = ${A(p.i1)}`)}, ${f(`I2 = ${A(p.i2)}`)}, ${f(`I3 = ${A(p.i3)}`)}, ${f(`I4 = ${A(p.i4)}`)}`, 'Pfeilrichtung von I3 und I5, Wert von I5'), b()],
      ['Vergleiche Bild und Formel: I1, I2 und I4 zeigen <b>zum</b> Knoten. In der Formel stehen genau diese drei <b>links</b>. Links heisst hier also: fliesst zu.', Z(hebe(b(), `I1 = ${A(p.i1)}`, `I2 = ${A(p.i2)}`, `I4 = ${A(p.i4)}`), 'I1 + I2 + I4 = …')],
      ['a) I3 steht rechts vom Gleichheitszeichen. Rechts stehen die abfliessenden Ströme. Der Pfeil zeigt <b>vom Knoten weg</b>.', hebe(b(false), `I3 = ${A(p.i3)}`)],
      ['b) I5 steht auch rechts. Auch dieser Pfeil zeigt <b>vom Knoten weg</b>.', hebe(b(false, false), 'I5 = ?')],
      ['Umstellen: Auf beiden Seiten I3 abziehen. Dann ist I5 allein: I5 = I1 + I2 + I4 − I3.', bilanz(zuB, [['I3', p.i3, A(p.i3)], ['I5', i5, '?']])],
      [`c) Einsetzen: ${eq(`${f('I5')} = ${A(p.i1)} + ${A(p.i2)} + ${A(p.i4)} − ${A(p.i3)} = ${f(A(i5))}`)}`, RZ(b(false, false, `I5 = ${A(i5)}`), `I5 = ${A(zu)} − ${A(p.i3)}`, `I5 = ${A(i5)}`)],
      [`Kontrolle: Zu fliessen ${A(zu)}. Ab fliessen ${A(p.i3)} + ${A(i5)} = ${A(p.i3 + i5)}. Gleich viel.`, bilanz(zuB, [['I3', p.i3, A(p.i3)], ['I5', i5, A(i5)]])],
    ], { lesen: ['Pfeil zeigt zum Punkt: Der Strom fliesst zu.', 'Pfeil zeigt weg vom Punkt: Der Strom fliesst ab.'] });
  },

  p31: (p) => {
    const R = par(p.r1, p.r2), g1 = 1 / p.r1, g2 = 1 / p.r2;
    const b = (w = '? Ω') => () => parallel([{ name: 'R1', wert: w }, { name: 'R2', wert: om(p.r2) }], { U: 'U', I: 'I' });
    return E([
      [gegGes(`R = ${om(R)}, R2 = ${om(p.r2)}`, 'a) Formel für R1, b) R1'), b()],
      ['Fang bei der Formel an, die du sicher kennst: 1 : R = 1 : R1 + 1 : R2. Die Kehrwerte darf man addieren und auch abziehen.', summe([['1 : R1', g1, '?'], ['1 : R2', g2, fmt(g2, 4)]], ['1 : R', 1 / R, fmt(1 / R, 4)], { teil: FR, ganz: FK })],
      ['Auf beiden Seiten 1 : R2 abziehen. Dann steht 1 : R1 allein: <b>1 : R1 = 1 : R − 1 : R2</b>.', Z(zweig(b(), 0), '1 : R1 = 1 : R − 1 : R2')],
      ['Die rechte Seite auf einen Bruch bringen. Der gemeinsame Nenner ist R · R2. Oben bleibt R2 − R stehen.', Z(zweig(b(), 0), '1 : R1 = 1 : R − 1 : R2', '1 : R1 = (R2 − R) : (R · R2)')],
      ['a) Umdrehen, also Kehrwert: <b>R1 = R · R2 : (R2 − R)</b>. Das Minus im Nenner ist wichtig. Ein Plus ergäbe die Formel für zwei parallele Widerstände.', RZ(zweig(b(), 0), 'R1 = R · R2 : (R2 − R)')],
      [`b) Einsetzen: ${eq(`R1 = ${fmt(R)} · ${p.r2} : (${p.r2} − ${fmt(R)}) = ${fmt(R * p.r2)} : ${fmt(p.r2 - R)} = ${om(p.r1)}`)}`, RZ(zweig(b(om(p.r1)), 0), `R1 = ${fmt(R)} · ${p.r2} : (${p.r2} − ${fmt(R)}) = ${fmt(R * p.r2)} : ${fmt(p.r2 - R)}`, `R1 = ${om(p.r1)}`)],
      [`Kontrolle: ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${p.r1 * p.r2} : ${p.r1 + p.r2} = ${om(R)}. Und R ist kleiner als R1 und R2.`, vergleich(rBalken([p.r1, p.r2], R))],
    ], { test: 'Formel prüfen: Kommt das gesuchte R1 auch rechts vor? Dann ist sie noch nicht fertig umgestellt.' });
  },

  p32: (p) => {
    const ig = p.I / p.n, ns = Array.from({ length: p.n }, (_, k) => k + 1);
    const b = (t: string, mo = `Motor ${p.I} A`) => () => knoten([...ns.map((k) => ({ name: `G${k}: ${t}`, rein: true })), { name: mo, rein: false }], 'Knoten vor dem Motor');
    const zu = (t: string): Balken[] => ns.map((k) => [`G${k}`, ig, t]);
    return E([
      [gegGes(`${m(`I = ${p.I} A`)} für den Motor, ${p.n} gleiche Erzeuger parallel`, 'a) Strom pro Erzeuger, b) Spannung am Motor, c) Grund'), b('? A')],
      [`Schau auf die Pfeile: Die ${p.n} Erzeuger schicken ihren Strom <b>zum</b> Knoten. Der Motor holt ihn dort ab. Zusammen müssen es ${m(`${p.I} A`)} sein.`, hebe(b('? A'), `Motor ${p.I} A`)],
      ['Die Erzeuger sind gleich. Darum liefert jeder gleich viel. Du teilst den Motorstrom durch die Anzahl.', bilanz(zu('?'), [['Motor', p.I, `${p.I} A`]])],
      [`a) ${eq(`I_G = ${m(`${p.I} A`)} : ${p.n} = ${f(A(ig))}`)}`, RZ(b(A(ig)), `I_G = I : n = ${p.I} A : ${p.n}`, `I_G = ${A(ig)}`)],
      ['b) Parallel sind alle Pluspole verbunden und alle Minuspole auch. Der Motor hängt an denselben zwei Leitungen. Seine Spannung ist <b>gleich wie die von einem Erzeuger</b>.', leitungen(() => zweiQuellen(true, true, { i1: A(ig), i2: A(ig), im: p.n === 2 ? `${p.I} A` : 'I' }), 110, 520, 60, 350)],
      ['c) Die Spannung wird nicht höher, aber die Ströme addieren sich. <b>Zusammen liefern sie mehr Strom</b>, als einer allein könnte.', bilanz(zu(A(ig)), [['Motor', p.I, `${p.I} A`]])],
      [`Kontrolle: ${ns.map(() => A(ig)).join(' + ')} = ${A(ig * p.n)}. Das ist der Motorstrom.`, hebe(b(A(ig)), `Motor ${p.I} A`)],
    ], { falle: 'Spannungen addieren. Das passiert nur bei Quellen in Reihe, zum Beispiel bei Batterien hintereinander.' });
  },

  p33: () => {
    const b = () => parallel([{ name: 'R1' }, { name: 'R2' }, { name: 'R3' }], { U: 'U', I: 'I' });
    const z = () => parallel([{ name: 'R1', wert: '10 Ω', i: 'I1 = 2 A' }, { name: 'R2', wert: '20 Ω', i: 'I2 = 1 A' }, { name: 'R3', wert: '20 Ω', i: 'I3 = 1 A' }], { U: 'U = 20 V', I: 'I = 4 A' });
    return E([
      ['Drei Aussagen sind gesucht: zur Spannung, zum Ersatzwiderstand und zu den Teilströmen. Schau zuerst, woran jeder Widerstand angeschlossen ist.', b],
      ['a) Links hängen alle drei am Pluspol, rechts alle drei am Minuspol. Darum liegt an allen <b>dieselbe Spannung</b>: U = U1 = U2 = U3.', seiten(b)],
      ['Wenn du unsicher bist, nimm einfache Zahlen. Hier zum Beispiel 20 V und 10 Ω, 20 Ω, 20 Ω. Jeden Teilstrom rechnest du mit U : R.', z],
      ['b) Mit diesen Zahlen ist R = 20 V : 4 A = 5 Ω. Das ist <b>kleiner als der kleinste Teilwiderstand</b> (10 Ω). Jeder Zweig ist ein zusätzlicher Weg.', vergleich([['R1', 10, '10 Ω'], ['R2', 20, '20 Ω'], ['R3', 20, '20 Ω'], ['R', 5, '5 Ω']])],
      ['c) R1 ist am kleinsten und bekommt 2 A. R2 und R3 bekommen nur je 1 A. Also: <b>Kleinster Widerstand, grösster Strom.</b>', zweig(z, 0)],
      ['Die Teilströme sind zusammen nicht kleiner als I, sondern genau gleich gross: 2 A + 1 A + 1 A = 4 A.', summe([['I1', 2, '2 A'], ['I2', 1, '1 A'], ['I3', 1, '1 A']], ['I', 4, '4 A'])],
    ], { falle: 'Reihe und parallel verwechseln. Reihe: gleicher Strom. Parallel: gleiche Spannung.' });
  },

  p34: (p) => {
    const o = p.oben, [r, u] = o ? ['rechts', 'unten'] : ['links', 'oben'];
    const b = (pf: Pfeile) => () => bezug(o, pf);
    const s1: Pfeile = { ...FEHLT, I: 'ok' }, s2: Pfeile = { ...s1, I1: 'ok', I2: 'ok', I3: 'ok' }, s3: Pfeile = { ...s2, U: 'ok' };
    return E([
      ['Gesucht sind die Spitzen an allen Bezugspfeilen. Rate nicht, sondern fang bei der Quelle an.', b(FEHLT)],
      [`Der lange, dünne Strich ist der <b>Pluspol</b>. Er liegt hier ${o ? 'oben' : 'unten'}. Die ${o ? 'obere' : 'untere'} Leitung ist also die Plus-Leitung (orange).`, polRing(polFarben(b(FEHLT), o), o)],
      [`a) Ausserhalb der Quelle fliesst der Strom von plus nach minus. ${o ? 'Er verlässt die Quelle oben und fliesst' : 'Er verlässt die Quelle unten, geht durch die Widerstände und kommt oben zurück. In der oberen Leitung fliesst er'} nach <b>${r}</b>.`, hebe(polFarben(b(s1), o), 'I')],
      [`b) In jedem Zweig geht der Strom von der Plus-Leitung zur Minus-Leitung. I1, I2 und I3 zeigen nach <b>${u}</b>.`, hebe(polFarben(b(s2), o), 'I1', 'I2', 'I3')],
      [`c) Der Spannungspfeil U beginnt beim Plus und endet beim Minus. Er zeigt nach <b>${u}</b>.`, hebe(polFarben(b(s3), o), 'U')],
      [`d) Alle Widerstände liegen an denselben Leitungen wie die Quelle. U1, U2 und U3 zeigen darum gleich wie U, nach <b>${u}</b>.`, hebe(polFarben(b({}), o), 'U1', 'U2', 'U3')],
      [`e) Die Regel heisst: Spannungspfeile zeigen immer <b>von plus nach minus</b>. «Immer nach unten» wäre falsch. ${o ? 'Liegt der Pluspol unten, drehen sich alle Pfeile um.' : 'Hier siehst du es: Der Pluspol liegt unten, also zeigen sie nach oben.'}`, b({})],
    ], { lesen: ['Quelle: langer, dünner Strich = Pluspol, kurzer, dicker Strich = Minuspol.', 'Gestrichelt: Die Spitze fehlt noch.'], falle: 'In der Quelle selbst fliesst der Strom von minus nach plus. Die Pfeile I, I1, I2, I3 liegen aber alle ausserhalb.' });
  },

  p35: (p) => {
    const o = p.oben, u = o ? 'unten' : 'oben', I = p.n === 'I', strom = p.n.startsWith('I');
    const b = () => bezug(o, { [p.n]: 'falsch' }), r = o ? 'rechts' : 'links';
    return E([
      ['Ein Pfeil von acht ist falsch. Prüfe sie der Reihe nach. Zuerst musst du wissen, wo plus ist.', b],
      [`Der lange, dünne Strich liegt ${o ? 'oben' : 'unten'}. Dort ist der Pluspol. Die ${o ? 'obere' : 'untere'} Leitung ist plus (orange), die andere minus (blau).`, polRing(polFarben(b, o), o)],
      [`So muss es sein: Strom und Spannung zeigen von plus nach minus. Alle senkrechten Pfeile zeigen nach <b>${u}</b>. I in der oberen Leitung zeigt nach <b>${r}</b>.`, polFarben(b, o)],
      [`a) Vergleiche: ${I ? 'Alle senkrechten Pfeile stimmen. Aber I in der oberen Leitung zeigt verkehrt' : `Der Pfeil ${p.n} zeigt als einziger senkrechter Pfeil nach ${o ? 'oben' : 'unten'}`}. Der falsche Pfeil ist <b>${p.n}</b>.`, hebe(b, p.n)],
      [`b) ${I ? `Der Strom ${o ? 'verlässt die Quelle oben' : 'kommt oben zum Minuspol zurück'}. I muss nach <b>${r}</b> zeigen.` : `${strom ? 'Der Strom fliesst im Widerstand' : 'Der Spannungspfeil zeigt'} von plus nach minus. ${p.n} muss nach <b>${u}</b> zeigen.`} So ist das Bild richtig.`, hebe(polFarben(() => bezug(o), o), p.n)],
    ], { lesen: ['Quelle: langer, dünner Strich = Pluspol, kurzer, dicker Strich = Minuspol.'], falle: 'Am Widerstand zeigen Strompfeil und Spannungspfeil immer in dieselbe Richtung.' });
  },

  p36: (p) => {
    const i2 = p.im - p.i1, q = quelleAnschliessen(p.oben, { i1: `${p.i1} A`, i2: '?', im: `${p.im} A` });
    return E([
      [gegGes(`Motor ${m(`${p.im} A`)}, erste Quelle ${f(`${p.i1} A`)}, obere Leitung ist plus`, 'Anschluss, Pfeilrichtungen und Strom der zweiten Quelle'), q.offen],
      [`Suche bei der zweiten Quelle den langen Strich. Der Pluspol liegt ${p.oben ? 'oben, bei Klemme A' : 'unten, bei Klemme B'}. Die obere Leitung ist plus (orange).`, q.plus2(q.farbe(q.offen))],
      [`a) Parallel heisst: plus an plus, minus an minus. ${p.oben ? 'A ist plus, also kommt A an die <b>obere</b> Leitung.' : 'A ist minus, also kommt A an die <b>untere</b> Leitung. B geht nach oben, die Drähte kreuzen sich.'} Verkehrt wäre es ein Kurzschluss.`, q.farbe(q.dran(1))],
      [`b) In der Quelle fliesst der Strom von minus nach plus. Er kommt beim Plus heraus. Der Pfeil zeigt nach <b>${p.oben ? 'oben' : 'unten'}</b>.`, q.plus2(q.dran(2))],
      ['c) Im Motor ist es umgekehrt: von plus nach minus. Oben ist plus, also zeigt der Motorstrom nach <b>unten</b>. d) Auch der Spannungspfeil U zeigt von plus nach minus, nach <b>unten</b>.', hebe(q.farbe(q.dran(4)), 'U')],
      [`e) Oben kommen beide Quellenströme zusammen und fliessen zum Motor. Umgestellt: ${eq(`${f('I2')} = ${p.im} A − ${p.i1} A = ${f(`${i2} A`)}`)}`, RZ(q.dran(4, { i2: `${i2} A` }), `I2 = I − I1 = ${p.im} A − ${p.i1} A`, `I2 = ${i2} A`)],
      [`Kontrolle: ${p.i1} A + ${i2} A = ${p.im} A. So viel braucht der Motor.`, bilanz([['Quelle 1', p.i1, `${p.i1} A`], ['Quelle 2', i2, `${i2} A`]], [['Motor', p.im, `${p.im} A`]])],
    ], { lesen: ['Langer, dünner Strich = Pluspol. Kurzer, dicker Strich = Minuspol.', 'Kleine Kreise A und B: Klemmen der zweiten Quelle.'] });
  },

  p37: () => {
    const b = () => parallel([{ name: 'R1', i: 'I1' }, { name: 'R2', i: 'I2' }, { name: 'R3', i: 'I3' }], { U: 'U', I: 'I' });
    const z = () => parallel([{ name: 'R1', wert: '10 Ω', i: 'I1 = 2 A' }, { name: 'R2', wert: '20 Ω', i: 'I2 = 1 A' }], { U: 'U = 20 V', I: 'I = 3 A' });
    return E([
      ['Vier Formeln sind gesucht. Du musst sie nicht auswendig wissen. Du kannst jede am Bild oder mit einfachen Zahlen prüfen.', b],
      ['a) Am Knoten teilt sich I in drei Teile. Zusammen geben sie wieder I. Darum <b>I = I1 + I2 + I3</b>. «Überall gleich» wäre Reihe.', Z(hebe(knotenAn(b), 'I', 'I1', 'I2', 'I3'), 'I = I1 + I2 + I3')],
      ['b) Mehr Wege leiten besser. Darum addierst du die Kehrwerte. Links steht aber auch ein Kehrwert: <b>1 : R = 1 : R1 + 1 : R2 + 1 : R3</b>.', Z(weg(b, 0, 1, 2), '1 : R = 1 : R1 + 1 : R2 + 1 : R3')],
      ['c) Beispiel: 20 V an 10 Ω und 20 Ω geben 2 A und 1 A. I1 : I2 = 2 : 1, aber R1 : R2 = 1 : 2. Es ist umgekehrt: <b>I1 : I2 = R2 : R1</b>.', Z(z, 'I1 : I2 = 2 A : 1 A = 2', 'R2 : R1 = 20 Ω : 10 Ω = 2')],
      ['d) Leitwert und Widerstand sind Kehrwerte. Gut leiten heisst wenig Widerstand. Also <b>R = 1 : G</b>. Die Spannung kommt darin nicht vor.', Z(ersatz('R = 1 : G', { U: 'U', I: 'I' }), 'G = 0,5 S gibt R = 1 : 0,5 S = 2 Ω')],
      ['Warum ist «R = 1 : R1 + 1 : R2 + 1 : R3» falsch? Mit zweimal 10 Ω gäbe das 0,2. Richtig sind 5 Ω. Der letzte Kehrwert fehlt.', vergleich([['R1', 10, '10 Ω'], ['R2', 10, '10 Ω'], ['R', 5, '5 Ω']])],
    ]);
  },

  p38: (p) => {
    const r = [p.r1, p.r2, p.r3], i = r.map((x) => p.u / x), I = i[0] + i[1] + i[2], R = p.u / I;
    const b = (g: string) => () => parallel(r.map((x, k) => ({ name: k ? `R${k + 1} (neu)` : 'R1', wert: om(x), i: `I${k + 1} = ${A(i[k])}` })), { U: `U = ${p.u} V`, I: g });
    return E([
      [gegGes(`${l(`U = ${p.u} V`)}, R1 = ${om(p.r1)}, später dazu R2 = ${om(p.r2)} und R3 = ${om(p.r3)}`, 'Was ändert sich bei Strom, Spannung und Widerstand? Dazu I am Anfang, I und R am Schluss'), bisZweig(nurBis(b('I'), 'mass'), 1)],
      [`d) Am Anfang gibt es nur einen Zweig: ${eq(`${m('I')} = ${p.u} V : ${om(p.r1)} = ${m(A(i[0]))}`)}`, RZ(bisZweig(b(`I = ${A(i[0])}`), 1), `I = U : R1 = ${p.u} V : ${om(p.r1)}`, `I = ${A(i[0])}`)],
      [`R2 kommt dazu. Er liegt an denselben ${p.u} V und zieht ${eq(`${f('I2')} = ${p.u} V : ${om(p.r2)} = ${f(A(i[1]))}`)}. I1 bleibt, wie er war.`, Z(zweig(bisZweig(b(`I = ${A(i[0] + i[1])}`), 2), 1), `I = ${plus([i[0], i[1]], 'A').teile} = ${A(i[0] + i[1])}`)],
      [`e) Mit R3 kommen nochmals ${p.u} V : ${om(p.r3)} = ${f(A(i[2]))} dazu: ${eq(`${m('I')} = ${plus(i, 'A').teile} = ${m(A(I))}`)}`, RZ(zweig(b(`I = ${A(I)}`), 2), `I = ${plus(i, 'A').teile}`, `I = ${A(I)}`)],
      [`f) Jetzt der ganze Widerstand: ${eq(`R = U : I = ${p.u} V : ${A(I)} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: `I = ${A(I)}` }), `R = U : I = ${p.u} V : ${A(I)}`, `R = ${om(R)}`)],
      [`Lies ab: a) Der Strom in der Zuleitung <b>nimmt zu</b>, von ${A(i[0])} auf ${A(I)}. b) Die Spannung <b>bleibt gleich</b>, die Quelle hält ${p.u} V.`, summe(iBalken(i), ['I', I, A(I)])],
      [`c) Der Gesamtwiderstand <b>nimmt ab</b>, von ${om(p.r1)} auf ${om(R)}. Kontrolle: Er ist kleiner als der kleinste Teilwiderstand (${om(Math.min(...r))}).`, vergleich(rBalken(r, R))],
    ]);
  },

  p39: (p) => {
    const k = knotenSchritte(p);
    return E([
      [gegGes('das Bild mit vier Stromwerten', 'Knotenpunktregel in Worten und als Formel, Formel zum Bild, I5'), k.b],
      ['a) Der Knoten ist nur eine Verbindung von Drähten. Er kann keinen Strom speichern. Darum gilt: In jedem Knoten fliesst <b>gleich viel Strom zu wie ab</b>.', hebe(k.b, ...k.zu)],
      [`b) Σ heisst «Summe von allen». Also kurz: ${eq('ΣI_zu = ΣI_ab')}. Mit U wäre es die Maschenregel, die gehört nicht zum Knoten.`, Z(k.b, 'ΣI_zu = ΣI_ab')],
      [`c) Sortiere nach den Pfeilspitzen. ${k.formel[0]}`, k.formel[1]],
      k.bild,
      [`d) ${k.rechnen[0]}`, k.rechnen[1]],
      k.kontrolle,
    ], { lesen: ['Pfeil zeigt zum Punkt: Der Strom fliesst zu.', 'Pfeil zeigt weg vom Punkt: Der Strom fliesst ab.'] });
  },

  p40: (p) => E([...anwRegel, ...anwSchritte(p.idx)], { alltag: 'Steckdosen im Zimmer sind parallel: Ziehst du einen Stecker, laufen die anderen Geräte weiter.', falle: 'Nur schauen, was nebeneinander liegt. Frag lieber: gleiche Spannung oder gleicher Strom?' }),

  // ---------- Elektro-Rechenbuch 3.7.3 ----------
  p41: (p) => {
    const r = [p.r1, p.r2, p.r3], g = 1 / par(...r), v = 1 / g, R4 = fehltR(p.R, ...r), g4 = 1 / R4;
    const b = (w = '? Ω') => () => parallel([...r.map((x, k) => ({ name: `R${k + 1}`, wert: om(x) })), { name: 'R4', wert: w }], { U: 'U', I: 'I' });
    const S = (x: number) => fmt(x, 4);
    return E([
      [gegGes(`${r.map((x, k) => `R${k + 1} = ${om(x)}`).join(', ')}, mit R4 soll R = ${om(p.R)} werden`, 'a) R ohne R4, b) R4'), bisZweig(b(), 3)],
      ['a) Zuerst die drei bekannten Zweige. Kehrwerte addieren, das ist der Leitwert G.', Z(summe(r.map((x, k): Balken => [`1 : R${k + 1}`, 1 / x, S(1 / x)]), ['G', g, `${S(g)} S`], { teil: FR, ganz: FK }), 'G = 1 : R1 + 1 : R2 + 1 : R3')],
      [`${eq(`G = 1 : ${p.r1} + 1 : ${p.r2} + 1 : ${p.r3} = ${S(g)} S`)}. Kehrwert bilden: ${eq(`R = 1 : G = ${om(v)}`)}. Nimm am Taschenrechner die Taste x⁻¹.`, RZ(ersatz(om(v), { U: 'U', I: 'I' }), `R = 1 : ${S(g)} S`, `R = ${om(v)}`)],
      [`b) Ohne R4 sind es ${om(v)}, gewünscht sind ${om(p.R)}. Der neue Zweig R4 muss den fehlenden Leitwert bringen.`, zweig(b(), 3)],
      [`Gewünscht ist 1 : ${p.R} = ${S(1 / p.R)} S. Davon hast du schon ${S(g)} S. Es fehlt: ${eq(`1 : R4 = ${S(1 / p.R)} S − ${S(g)} S = ${S(g4)} S`)}`, summe([['ohne R4', g, S(g)], ['1 : R4', g4, S(g4)]], ['1 : R', 1 / p.R, `${S(1 / p.R)} S`], { teil: FR, ganz: FK })],
      [`Wieder den Kehrwert bilden: ${eq(`R4 = 1 : ${S(g4)} S ${gl(1 / rd(g4, 4), R4)} ${om(R4)}`)}`, RZ(zweig(b(om(R4)), 3), `R4 = 1 : ${S(g4)} S`, `R4 = ${om(R4)}`)],
      [`Kontrolle mit zwei Widerständen: ${om(v)} parallel ${om(R4)} gibt ${fmt(v * R4)} : ${fmt(v + R4)} = ${om(p.R)}. Und ${om(p.R)} ist kleiner als jeder Teilwiderstand.`, vergleich(rBalken([...r, R4], p.R))],
    ], { falle: `${om(v)} − ${om(p.R)} rechnen. Parallel darf man nur Kehrwerte abziehen, nie Widerstände.` });
  },

  p42: (p) => {
    const U = p.r[3] * p.i4, i: number[] = p.r.map((x: number) => U / x), I = i.reduce((a, x) => a + x, 0), z = (x: number) => fmt(x, st(x));
    const b = (o: { U?: string; n?: boolean; I?: string } = {}) => () => parallel(p.r.map((x: number, k: number) => ({ name: `R${k + 1}`, wert: `${fmt(x)} kΩ`, i: k === 3 ? `I4 = ${fmt(p.i4)} mA` : o.n ? `I${k + 1} = ${z(i[k])} mA` : `I${k + 1} = ?` })), { U: o.U ?? 'U = ?', I: o.I ?? 'I = ?' });
    const u = `U = ${z(U)} V`, R = (U / I) * 1000, g = gl(i.reduce((a, x) => a + rd(x, st(x)), 0), rd(I, st(I)));
    return E([
      [gegGes(`${p.r.map((x: number, k: number) => `R${k + 1} = ${fmt(x)} kΩ`).join(', ')}, ${f(`I4 = ${fmt(p.i4)} mA`)}`, `a) ${l('U')}, b) ${f('I1, I2, I3')}, c) ${m('I')}, d) R in Ω`), b()],
      ['Wo fängst du an? Nur bei R4 kennst du zwei Grössen: Widerstand und Strom. Daraus bekommst du die Spannung.', hebe(zweig(b(), 3), `I4 = ${fmt(p.i4)} mA`, ...[`${fmt(p.r[3])} kΩ`])],
      [`a) kΩ · mA gibt direkt V: ${eq(`${l('U')} = ${fmt(p.r[3])} kΩ · ${fmt(p.i4)} mA = ${l(`${z(U)} V`)}`)}`, RZ(zweig(b({ U: u }), 3), `U = R4 · I4 = ${fmt(p.r[3])} kΩ · ${fmt(p.i4)} mA`, u)],
      ['Diese Spannung liegt nicht nur an R4. Alle vier Widerstände hängen an denselben zwei Leitungen. Jetzt sind die anderen Zweige offen für dich.', hebe(seiten(b({ U: u })), u)],
      [`b) V : kΩ = mA. ${[0, 1, 2].map((k) => eq(`${f(`I${k + 1}`)} = ${z(U)} V : ${fmt(p.r[k])} kΩ = ${f(`${z(i[k])} mA`)}`)).join(', ')}`, Z(zweig(b({ U: u, n: true }), 0, 1, 2), ...[0, 1, 2].map((k) => `I${k + 1} = ${z(U)} V : ${fmt(p.r[k])} kΩ = ${z(i[k])} mA`))],
      [`c) Am Knoten alle vier addieren, auch I4: ${eq(`${m('I')} = ${i.map(z).join(' + ')} ${g} ${m(`${z(I)} mA`)}`)}`, RZ(knotenAn(b({ U: u, n: true, I: `I = ${z(I)} mA` })), `I = (${i.map(z).join(' + ')}) mA`, `I = ${z(I)} mA`)],
      [`d) ${eq(`R = ${z(U)} V : ${z(I)} mA = ${fmt(U / I, 3)} kΩ = ${om(R)}`)}`, RZ(ersatz(om(R), { U: u, I: `I = ${z(I)} mA` }), `R = U : I = ${z(U)} V : ${z(I)} mA = ${fmt(U / I, 3)} kΩ`, `R = ${om(R)}`)],
      [`Kontrolle: Der kleinste Widerstand hat ${fmt(Math.min(...p.r))} kΩ = ${fmt(Math.min(...p.r) * 1000)} Ω. R ist kleiner. Und durch ihn fliesst der grösste Teilstrom.`, summe(iBalken(i, (x) => `${z(x)} mA`), ['I', I, `${z(I)} mA`])],
    ]);
  },

  p43: (p) => {
    const U = p.r1 * p.i1, i2 = U / p.r2, I = p.i1 + i2 + p.i3, R = U / I;
    const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: `I1 = ${A(p.i1)}` }, { name: 'R2', wert: om(p.r2), i: 'I2 = ?' }, { name: 'R3', wert: '? Ω', i: `I3 = ${A(p.i3)}` }], { U: 'U = ?', I: 'I = ?' });
    const b1 = tausche(b, ['U = ?', `U = ${V(U)}`]), b2 = tausche(b1, ['I2 = ?', `I2 = ${A(i2)}`]), b3 = tausche(b2, ['I = ?', `I = ${A(I)}`]);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, ${f(`I1 = ${A(p.i1)}`)}, R2 = ${om(p.r2)}, ${f(`I3 = ${A(p.i3)}`)}`, `a) ${l('U')}, b) ${f('I2')}, c) ${m('I')}, d) R`), b],
      ['Geh die Zweige durch: Bei Zweig 2 fehlt der Strom, bei Zweig 3 der Widerstand. Nur bei <b>Zweig 1</b> kennst du beides. Dort fängst du an.', hebe(zweig(b, 0), om(p.r1), `I1 = ${A(p.i1)}`)],
      [`a) ${eq(`${l('U')} = ${om(p.r1)} · ${A(p.i1)} = ${l(V(U))}`)}. Diese Spannung liegt auch an R2 und R3.`, RZ(seiten(b1), `U = R1 · I1 = ${om(p.r1)} · ${A(p.i1)}`, `U = ${V(U)}`)],
      [`b) Jetzt kennst du bei Zweig 2 Spannung und Widerstand: ${eq(`${f('I2')} = ${V(U)} : ${om(p.r2)} = ${f(A(i2))}`)}`, RZ(zweig(b2, 1), `I2 = U : R2 = ${V(U)} : ${om(p.r2)}`, `I2 = ${A(i2)}`)],
      [`c) Alle drei Teilströme sind da. Addieren: ${eq(`${m('I')} = ${plus([p.i1, i2, p.i3], 'A').teile} = ${m(A(I))}`)}`, RZ(knotenAn(b3), `I = ${plus([p.i1, i2, p.i3], 'A').teile}`, `I = ${A(I)}`)],
      [`d) R3 musst du nicht kennen. Spannung und Gesamtstrom reichen: ${eq(`R = ${V(U)} : ${A(I)} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: `U = ${V(U)}`, I: `I = ${A(I)}` }), `R = U : I = ${V(U)} : ${A(I)}`, `R = ${om(R)}`)],
      [`Kontrolle: R3 wäre ${V(U)} : ${A(p.i3)} = ${om(U / p.i3)}. R ist kleiner als alle drei Teilwiderstände. Das passt.`, vergleich(rBalken([p.r1, p.r2, U / p.i3], R))],
    ]);
  },

  p44: (p) => {
    const i1 = p.u / p.r1, i2 = p.u / p.r2, i3 = p.u / p.r3, I = i1 + i2 + i3, n = p.u / p.neu, In = i1 + i2 + n;
    const b = () => parallel([{ name: 'R1', i: 'I1 = ?' }, { name: 'R2', wert: om(p.r2), i: 'I2' }, { name: 'R3', wert: om(p.r3), i: 'I3' }], { U: `U = ${p.u} V`, I: `I = ${A(I)}` });
    const b1 = tausche(b, ['I2', `I2 = ${A(i2)}`], ['I3', `I3 = ${A(i3)}`]), b2 = tausche(b1, ['I1 = ?', `I1 = ${A(i1)}`]);
    const neu = (t3: string, g: string) => () => parallel([{ name: 'R1', i: `I1 = ${A(i1)}` }, { name: 'R2', wert: om(p.r2), i: `I2 = ${A(i2)}` }, { name: 'R3 neu', wert: om(p.neu), i: t3 }], { U: `U = ${p.u} V`, I: g });
    return E([
      [gegGes(`${l(`U = ${p.u} V`)}, ${m(`I = ${A(I)}`)}, R2 = ${om(p.r2)}, R3 = ${om(p.r3)}, später R3 = ${om(p.neu)}`, `a) ${f('I1')}, b) Was machen I1 und I2? c) ${m('I')} neu`), b],
      ['R1 ist nicht bekannt. I1 kannst du darum nicht direkt rechnen. Aber I2 und I3 gehen, denn dort kennst du U und R.', zweig(b, 1, 2)],
      [`${eq(`${f('I2')} = ${p.u} V : ${om(p.r2)} = ${f(A(i2))}`)} und ${eq(`${f('I3')} = ${p.u} V : ${om(p.r3)} = ${f(A(i3))}`)}`, Z(zweig(b1, 1, 2), `I2 = ${p.u} V : ${om(p.r2)} = ${A(i2)}`, `I3 = ${p.u} V : ${om(p.r3)} = ${A(i3)}`)],
      [`a) Was vom Gesamtstrom übrig bleibt, fliesst durch R1: ${eq(`${f('I1')} = ${A(I)} − ${A(i2)} − ${A(i3)} = ${f(A(i1))}`)}`, RZ(knotenAn(b2), `I1 = ${A(I)} − ${A(i2)} − ${A(i3)}`, `I1 = ${A(i1)}`)],
      ['b) Jetzt wird nur R3 getauscht. An R1 und R2 liegt weiter dieselbe Spannung, und ihre Widerstände sind gleich. <b>Beide Ströme bleiben gleich.</b>', zweig(seiten(neu('I3 = ?', 'I = ?')), 2)],
      [`c) Neu ist nur I3: ${eq(`${f('I3')} = ${p.u} V : ${om(p.neu)} = ${f(A(n))}`)}`, Z(zweig(neu(`I3 = ${A(n)}`, 'I = ?'), 2), `I3 = U : R3 = ${p.u} V : ${om(p.neu)} = ${A(n)}`)],
      [`Wieder alle addieren: ${eq(`${m('I')} = ${plus([i1, i2, n], 'A').teile} = ${m(A(In))}`)}`, RZ(knotenAn(neu(`I3 = ${A(n)}`, `I = ${A(In)}`)), `I = ${plus([i1, i2, n], 'A').teile}`, `I = ${A(In)}`)],
      [`Kontrolle: Der neue R3 ist kleiner, also muss I steigen. I3 stieg um ${A(n - i3)}, I stieg um ${A(In - I)}. Gleich viel.`, vergleich([['I vorher', I, A(I)], ['I neu', In, A(In)]], '#2e7d4f')],
    ]);
  },

  p45: (p) => {
    const k = p.RL / p.n, R = k / p.s, I = 230 / R;
    const lampen = (o: { I?: string } = {}) => () => parallel([{ name: 'L1', typ: 'lampe', wert: om(p.RL) }, { name: 'L2', typ: 'lampe', wert: om(p.RL) }, { name: '…', typ: 'lampe' }, { name: `L${p.n}`, typ: 'lampe', wert: om(p.RL) }], { U: 'U = 230 V', I: o.I, titel: 'Eine Lichterkette' });
    const ketten = (w: string, I: string) => () => parallel(Array.from({ length: Math.min(p.s, 3) }, (_, j) => ({ name: j === 2 && p.s > 3 ? `Kette 3 bis ${p.s}` : `Kette ${j + 1}`, wert: w })), { U: 'U = 230 V', I });
    return E([
      [gegGes(`${p.s} Ketten parallel, je ${p.n} Lampen parallel, eine Lampe ${om(p.RL)}, ${l('U = 230 V')}`, `a) R einer Kette, b) R aller Ketten, c) ${m('I')}`), ketten(`je ${p.n} Lampen`, 'I = ?')],
      [`Arbeite von klein nach gross. Zuerst nur <b>eine</b> Kette. Darin sind ${p.n} gleiche Lampen parallel, also ${p.n} gleiche Wege.`, lampen()],
      [`a) ${p.n} gleiche Wege machen den Widerstand ${p.n}-mal kleiner: ${eq(`R = ${om(p.RL)} : ${p.n} = ${om(k)}`)}`, RZ(ersatz(om(k), { U: 'U = 230 V', name: 'Kette' }), `R = R1 : n = ${om(p.RL)} : ${p.n}`, `R = ${om(k)}`)],
      [`Jetzt ist jede Kette ein einziger Widerstand mit ${om(k)}. Davon hängen ${p.s} parallel. Es ist wieder dieselbe Aufgabe.`, seiten(ketten(om(k), 'I = ?'))],
      [`b) Nochmals teilen: ${eq(`R = ${om(k)} : ${p.s} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: 'U = 230 V', I: 'I = ?' }), `R = ${om(k)} : ${p.s}`, `R = ${om(R)}`)],
      [`c) ${eq(`${m('I')} = ${l('230 V')} : ${om(R)} = ${m(A(I))}`)}`, RZ(ersatz(om(R), { U: 'U = 230 V', I: `I = ${A(I)}` }), `I = U : R = 230 V : ${om(R)}`, `I = ${A(I)}`)],
      [`Kontrolle anders herum: Total sind es ${p.s} · ${p.n} = ${p.s * p.n} Lampen. Eine zieht 230 V : ${om(p.RL)} = ${A(230 / p.RL, 4)}. Mal ${p.s * p.n} gibt ${A(I)}.`, summe(Array.from({ length: p.s }, (_, j): Balken => [`Kette ${j + 1}`, I / p.s, A(I / p.s)]), ['I', I, A(I)])],
    ]);
  },

  p46: (p) => {
    const R1 = einzelR(p.dR, p.n, p.k), Rn = R1 / p.n, Rk = R1 / p.k;
    const z = (n: number, w: string) => () => parallel(Array.from({ length: Math.min(n, 4) }, (_, i) => ({ name: n > 4 && i > 1 ? (i === 2 ? '…' : `Nr. ${n}`) : `Nr. ${i + 1}`, typ: 'heiz' as const, wert: n > 4 && i === 2 ? undefined : w })), { U: 'U', I: 'I', titel: 'Heizgerät' });
    const bal = (a: string, b: string, d: string): Balken[] => [[`bei ${p.n}`, Rn, a], ['Zuwachs', p.dR, d]];
    return E([
      [gegGes(`vorher ${p.n}, nachher ${p.k} gleiche Widerstände parallel, R wird um ${om(p.dR)} grösser`, `a) R1, b) R bei ${p.n}, c) R bei ${p.k}`), z(p.n, 'R1 = ?')],
      [`Vorher: ${p.n} gleiche Wege, also <b>R = R1 : ${p.n}</b>. R1 kennst du noch nicht. Schreibe trotzdem einmal so auf.`, Z(z(p.n, 'R1'), `vorher: R = R1 : ${p.n}`)],
      [`Nachher sind nur noch ${p.k} Wege offen, also <b>R = R1 : ${p.k}</b>. Weniger Wege, darum ist R jetzt grösser.`, Z(z(p.k, 'R1'), `nachher: R = R1 : ${p.k}`)],
      [`Der Unterschied ist bekannt: ${eq(`R1 : ${p.k} − R1 : ${p.n} = ${om(p.dR)}`)}`, summe(bal(`R1 : ${p.n}`, '', om(p.dR)), [`bei ${p.k}`, Rk, `R1 : ${p.k}`], { teil: FR, ganz: FK })],
      [`R1 ausklammern: 1 : ${p.k} − 1 : ${p.n} = ${p.n - p.k} : ${p.n * p.k}. Also ${eq(`R1 · ${p.n - p.k} : ${p.n * p.k} = ${om(p.dR)}`)}. Jetzt mal ${p.n * p.k} und durch ${p.n - p.k}.`, Z(z(p.k, 'R1'), `R1 · (1 : ${p.k} − 1 : ${p.n}) = ${om(p.dR)}`, `R1 · ${p.n - p.k} : ${p.n * p.k} = ${om(p.dR)}`)],
      [`a) ${eq(`R1 = ${om(p.dR)} · ${p.n} · ${p.k} : (${p.n} − ${p.k}) = ${om(R1)}`)}`, RZ(z(p.n, om(R1)), `R1 = ${om(p.dR)} · ${p.n * p.k} : ${p.n - p.k}`, `R1 = ${om(R1)}`)],
      [`b) Bei ${p.n}: ${eq(`R = ${om(R1)} : ${p.n} = ${om(Rn)}`)}. c) Bei ${p.k}: ${eq(`R = ${om(R1)} : ${p.k} = ${om(Rk)}`)}`, Z(z(p.k, om(R1)), `bei ${p.n}: R = ${om(R1)} : ${p.n} = ${om(Rn)}`, `bei ${p.k}: R = ${om(R1)} : ${p.k} = ${om(Rk)}`)],
      [`Kontrolle: ${om(Rk)} − ${om(Rn)} = ${om(p.dR)}. Das ist genau der Zuwachs aus der Aufgabe.`, summe(bal(om(Rn), '', om(p.dR)), [`bei ${p.k}`, Rk, om(Rk)], { teil: FR, ganz: FK })],
    ]);
  },

  p47: (p) => {
    const I = p.i1 + p.i2 + p.i3 + p.i4, r3 = p.u / p.i3, R = (p.u / I) * 1000, Rn = R - p.dR, R5 = fehltR(Rn, R), r3t = `${fmt(r3)} kΩ`;
    const b = (i3 = 'I3 = ?', U = 'U = ?') => () => parallel([{ name: 'R1', i: `I1 = ${mA(p.i1)}` }, { name: 'R2', i: `I2 = ${mA(p.i2)}` }, { name: 'R3', wert: r3t, i: i3 }, { name: 'R4', i: `I4 = ${mA(p.i4)}` }], { U, I: `I = ${mA(I)}` });
    const zwei = (w: string) => () => parallel([{ name: 'R', wert: om(R) }, { name: 'R5', wert: w }], { U: `U = ${p.u} V`, I: 'I neu' });
    const c = `I3 = ${mA(p.i3)}`;
    return E([
      [gegGes(`${m(`I = ${mA(I)}`)}, ${f(`I1 = ${mA(p.i1)}`)}, ${f(`I2 = ${mA(p.i2)}`)}, ${f(`I4 = ${mA(p.i4)}`)}, R3 = ${r3t}, mit R5 wird R um ${p.dR} Ω kleiner`, `a) ${f('I3')}, b) ${l('U')}, c) R, d) R5`), b()],
      ['Bei I3 fehlt nur ein Teil der Summe. Der Gesamtstrom und drei Teilströme sind bekannt.', hebe(knotenAn(b()), `I = ${mA(I)}`, 'I3 = ?')],
      [`a) ${eq(`${f('I3')} = ${fmt(I)} − ${fmt(p.i1)} − ${fmt(p.i2)} − ${fmt(p.i4)} = ${f(mA(p.i3))}`)}`, RZ(zweig(b(c), 2), `I3 = (${fmt(I)} − ${fmt(p.i1)} − ${fmt(p.i2)} − ${fmt(p.i4)}) mA`, c)],
      [`b) Jetzt kennst du bei Zweig 3 Strom und Widerstand. kΩ · mA = V: ${eq(`${l('U')} = ${r3t} · ${mA(p.i3)} = ${l(`${p.u} V`)}`)}`, RZ(zweig(b(c, `U = ${p.u} V`), 2), `U = R3 · I3 = ${r3t} · ${mA(p.i3)}`, `U = ${p.u} V`)],
      [`c) Alle vier Zweige zusammen: ${eq(`R = ${p.u} V : ${mA(I)} = ${fmt(R / 1000)} kΩ = ${om(R)}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: `I = ${mA(I)}` }), `R = U : I = ${p.u} V : ${mA(I)} = ${fmt(R / 1000)} kΩ`, `R = ${om(R)}`)],
      [`Für d) hilft ein neues Bild: Die alte Schaltung ist nur noch <b>ein</b> Widerstand mit ${om(R)}. Dazu kommt R5 parallel. Zusammen sollen es ${om(R)} − ${p.dR} Ω = ${om(Rn)} sein.`, Z(zweig(zwei('? Ω'), 1), `R_neu = ${om(R)} − ${p.dR} Ω = ${om(Rn)}`)],
      [`d) Umgestellt wie beim fehlenden Widerstand: ${eq(`R5 = R · R_neu : (R − R_neu) = ${fmt(R)} · ${fmt(Rn)} : ${p.dR} = ${om(R5)}`)}`, RZ(zweig(zwei(om(R5)), 1), `R5 = ${fmt(R)} · ${fmt(Rn)} : (${fmt(R)} − ${fmt(Rn)})`, `R5 = ${om(R5)}`)],
      [`Kontrolle: ${fmt(R)} · ${fmt(R5)} : (${fmt(R)} + ${fmt(R5)}) ${gl((R * rd(R5)) / (R + rd(R5)), Rn)} ${om(Rn)}. Das ist ${p.dR} Ω weniger als vorher.`, vergleich([['R alt', R, om(R)], ['R5', R5, om(R5)], ['R neu', Rn, om(Rn)]])],
    ]);
  },

  p48: (p) => {
    const R = vorherR(p.u, p.dR, p.dI), R5 = p.u / p.dI, q = (p.u * p.dR) / p.dI, h = p.dR / 2, R1 = (R * 25) / 12, dI = `${fmt(p.dI * 1000, 1)} mA`;
    const b = (r1 = false) => () => parallel([1, 2, 3, 4].map((k) => ({ name: `R${k}`, wert: r1 ? om(k * R1) : k === 1 ? '1 Teil' : `${k} Teile` })), { U: `U = ${p.u} V`, I: 'I' });
    const zwei = (w: string, w5: string) => () => parallel([{ name: 'R', wert: w }, { name: 'R5', wert: w5, i: `ΔI = ${dI}` }], { U: `U = ${p.u} V`, I: 'I + ΔI' });
    return E([
      [gegGes(`${l(`U = ${p.u} V`)}, R1 bis R4 im Verhältnis 1 : 2 : 3 : 4, mit R5: ΔR = ${p.dR} Ω, ${m(`ΔI = ${dI}`)}`, 'a) R5, b) R ohne R5, c) R1'), b()],
      ['Fasse R1 bis R4 zu <b>einem</b> Widerstand R zusammen. Daneben liegt R5. Die alten Ströme bleiben gleich. Der ganze Mehrstrom ΔI fliesst also durch R5.', hebe(zweig(zwei('? Ω', '? Ω'), 1), `ΔI = ${dI}`)],
      [`a) ${eq(`R5 = ${p.u} V : ${fmt(p.dI, 4)} A = ${om(R5)}`)}`, RZ(zweig(zwei('? Ω', om(R5)), 1), `R5 = U : ΔI = ${p.u} V : ${fmt(p.dI, 4)} A`, `R5 = ${om(R5)}`)],
      ['b) Schreibe den Mehrstrom mit R auf: Strom nachher minus Strom vorher. Nachher ist der Widerstand um ΔR kleiner.', Z(zwei('R', om(R5)), 'nachher − vorher = ΔI', 'U : (R − ΔR) − U : R = ΔI')],
      [`Mit R · (R − ΔR) malnehmen und durch ΔI teilen. U : ΔI ist R5. Es bleibt ${eq('R² − ΔR · R − R5 · ΔR = 0')}. Mit Zahlen: R5 · ΔR = ${om(R5)} · ${p.dR} Ω = ${fmt(q)} Ω².`, Z(zwei('R', om(R5)), 'R² − ΔR · R − R5 · ΔR = 0', `R² − ${p.dR} · R − ${fmt(q)} = 0`)],
      [`Lösungsformel: die Hälfte von ΔR, plus Wurzel. ${eq(`R = ${fmt(h)} + √(${fmt(h)}² + ${fmt(q)}) = ${fmt(h)} + ${fmt(R - h)} = ${om(R)}`)}. Die Lösung mit Minus wäre negativ und fällt weg.`, RZ(zwei(om(R), om(R5)), `R = ${fmt(h)} + √(${fmt(h * h)} + ${fmt(q)})`, `R = ${om(R)}`)],
      [`c) R1 ist ein Teil. Kehrwerte: 1 + 1 : 2 + 1 : 3 + 1 : 4 = 25 : 12. Also 1 : R = 25 : (12 · R1). Umgestellt: ${eq(`R1 = 25 · ${om(R)} : 12 = ${om(R1)}`)}`, RZ(zweig(b(true), 0), `R1 = 25 · R : 12 = 25 · ${om(R)} : 12`, `R1 = ${om(R1)}`)],
      [`Kontrolle: Vorher ${p.u} V : ${om(R)} = ${A(p.u / R, 4)}, nachher ${p.u} V : ${om(p.n)} = ${A(p.u / p.n, 4)}. Unterschied ${A(p.dI, 4)}. Das ist ΔI.`, vergleich([['vorher', p.u / R, A(p.u / R, 4)], ['nachher', p.u / p.n, A(p.u / p.n, 4)]], '#2e7d4f')],
    ], { test: 'Knobelaufgabe. Schritt a) ist einfach und bringt schon Punkte. Nicht wegen b) die ganze Aufgabe auslassen.' });
  },
};
