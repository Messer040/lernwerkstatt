// Bild-Erklärung Geometrische Tolerierung, Karten «Stichprobe mit der Messuhr» (t3–t7, t14) und «Abweichungen rechnen» (t8–t11).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ErklEigen } from '../../../core/types';
import { C } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { hs } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';
import { band, bezugL, bild, dp, dreieck, haken, kasten, kr, lin, messBild, poly, ring, t, zonenBild, type Reihe } from './erklaerung-bilder';

const tt = (h: number) => fmt(h / 100);
const mx = (w: number[]) => Math.max(...w), mn = (w: number[]) => Math.min(...w), sp = (w: number[]) => mx(w) - mn(w);
/** «+0,03 − (−0,02)» */
/** Zahl nach dem Minus: mit Klammer, nur 0,00 ohne. */
export const minus = (n: number) => (n === 0 ? '0,00' : `(${hs(n)})`);
const diff = (w: number[]) => `${hs(mx(w))} − ${minus(mn(w))}`;
const vgl = (a: number, b: number) => `${tt(a)} ${a <= b ? '≤' : '>'} ${tt(b)} mm`;
const klein = (a: number, b: number) => (a <= b ? '<b>gut</b>' : '<b>Ausschuss</b>');
const urt = (a: number, b: number) => (a <= b ? '<b>Gut</b>' : '<b>Ausschuss</b>');

interface PPruef { tol: number; teile: number[][]; k: number }
interface Def { was: string; b: Bild; zone: [string, Bild]; uhr: [string, Bild]; st?: string[]; kontrolle: (p: PPruef, w: number[]) => [string, Bild] }
/** Stichprobe: Zone am Teil zeigen, dann die Messwerte als Punkte in dieselbe Zone legen. */
const pruef = (p: PPruef, d: Def): ErklEigen => {
  const w = p.teile[p.k], n = p.k + 1, f = sp(w), T = `Orange = Zone, Breite t = ${tt(p.tol)} mm`;
  return E([
    [gegGes(`Toleranz ${v(`t = ${tt(p.tol)} mm`)}, Anzeigen von ${p.teile.length} Teilen`, `${d.was} f von Teil ${n}, Urteil für jedes Teil`), d.b],
    d.zone, d.uhr,
    [`Teil ${n} als Diagramm: Suche den höchsten und den tiefsten Punkt. Das sind ${l(hs(mx(w)))} und ${l(hs(mn(w)))} mm. Nur ihr Abstand zählt.`, messBild([{ n: `Teil ${n}`, w, f: true, st: d.st }])],
    [`Einsetzen: ${eq(`f = ${diff(w)} = ${l(`${tt(f)} mm`)}`)}`, mitZeilen(messBild([{ n: `Teil ${n}`, w, f: true, st: d.st }]), [`f = ${diff(w)} = ${tt(f)} mm`], { resultat: true })],
    [`Lege die Zone vom tiefsten Punkt aus hinein. ${f <= p.tol ? 'Alle Punkte haben Platz.' : 'Der höchste Punkt ragt heraus.'} Teil ${n}: ${vgl(f, p.tol)}. ${urt(f, p.tol)}.`, messBild([{ n: `Teil ${n}`, w, f: true, tol: p.tol, st: d.st }], { tolText: T })],
    [`Genauso bei allen Teilen: ${p.teile.map((x, i) => `Teil ${i + 1}: ${vgl(sp(x), p.tol)}, ${klein(sp(x), p.tol)}`).join('. ')}.`,
      messBild(p.teile.map((x, i): Reihe => ({ n: `Teil ${i + 1}`, w: x, f: true, tol: p.tol, st: d.st, gut: sp(x) <= p.tol, fuss: `f = ${tt(sp(x))}` })), { tolText: T })],
    d.kontrolle(p, w),
  ]);
};

/** Nutversatz aller Teile neben der Mittelebene A, Zone mittig zu A. ns: [Name, e mit Vorzeichen (rechts +)]. */
const symLupe = (tol: number, ns: [string, number][], o: { zone?: boolean; halb?: boolean; ganzFalsch?: boolean } = {}): Bild => bild(100 + ns.length * 50, 'Lage der Nutmitte zu A', (s) => {
  const k = 170 / Math.max(tol / 2, tol * (o.ganzFalsch ? 1 : 0), ...ns.map((n) => Math.abs(n[1]))), u = 40 + ns.length * 50, x0 = 330;
  if (o.ganzFalsch) { poly(s, [[x0 - tol * k, 34], [x0 + tol * k, 34], [x0 + tol * k, u], [x0 - tol * k, u]], { fill: 'none', stroke: '#c4242a', 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }); }
  if (o.zone !== false) poly(s, [[x0 - (tol / 2) * k, 34], [x0 + (tol / 2) * k, 34], [x0 + (tol / 2) * k, u], [x0 - (tol / 2) * k, u]], { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.6 });
  bezugL(s, x0, 14, x0, u + 10); t(s, x0 + 8, 24, 'A', { fill: C.R });
  ns.forEach(([n, e], i) => {
    const y = 62 + i * 50;
    if (n) t(s, 20, y + 6, n);
    lin(s, x0, y, x0 + e * k, y, { stroke: C.L, 'stroke-width': 3 }); kr(s, x0 + e * k, y, 7, { fill: C.INK });
    t(s, x0 + (e * k) / 2, y - 10, `e = ${tt(Math.abs(e))}`, { fill: C.L, 'text-anchor': 'middle', 'font-size': 18, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
    if (o.zone !== false && n) haken(s, 598, y, Math.abs(e) <= tol / 2);
  });
  if (o.halb) { dp(s, x0, u + 24, x0 + (tol / 2) * k, u + 24); t(s, x0 + (tol / 4) * k, u + 48, tt(tol / 2), { fill: C.V, 'text-anchor': 'middle' }); dp(s, x0 - (tol / 2) * k, u + 24, x0, u + 24); t(s, x0 - (tol / 4) * k, u + 48, tt(tol / 2), { fill: C.V, 'text-anchor': 'middle' }); }
  else t(s, 20, u + 40, 'Punkt = Mitte der Nut', { fill: C.GRAU });
});
type Nut = { a: number; b: number };
const xmm = (h: number) => fmt(15 + h / 100, 2);
const eS = (n: Nut) => (n.a - n.b) / 2;

/** Bohrungsachse schief in der zylindrischen Zone über die Plattendicke. */
const achseSchief = (o: { h: string; gk: string; zone: string; passt: boolean }): Bild => bild(270, 'Schiefe Achse in der Zone', (s) => {
  poly(s, [[130, 50], [500, 50], [500, 200], [130, 200]]);
  band(s, 330, 40, 330, 210, 60); const g = o.passt ? 40 : 96;
  bezugL(s, 100, 203, 540, 203, true); t(s, 420, 230, 'Bezug A', { fill: C.R });
  lin(s, 305, 200, 305 + g, 50, { 'stroke-width': 3.4 }); lin(s, 305, 200, 305, 40, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  dp(s, 305, 32, 305 + g, 32, 'L'); lin(s, 305 + g, 28, 305 + g, 50); t(s, 312 + g, 32, o.gk, { fill: C.L });
  dp(s, 300, 222, 360, 222); t(s, 330, 250, `Zone ${o.zone}`, { fill: C.V, 'text-anchor': 'middle' });
  dp(s, 100, 50, 100, 200, 'L'); t(s, 88, 131, o.h, { fill: C.L, 'text-anchor': 'end' });
});

export const PRUEFEN: SchrittMap = {
  t3: (p: PPruef) => {
    const b: Bild = () => B.winkelPruefen(tt(p.tol), p.teile[0][1], 1, true);
    return pruef(p, {
      was: 'Rechtwinkligkeitsabweichung', b, st: ['unten', 'oben'],
      zone: [`Die Zone sind ${v('zwei Ebenen')}. Sie stehen unter 90° auf ${r('A')}. A ist der Messtisch. Die Fläche muss dazwischen liegen.`, dazu(b, (s) => { band(s, 192, 88, 192, 286, 18); lin(s, 90, 321, 560, 321, { stroke: C.R, 'stroke-width': 5 }); })],
      uhr: ['Die Säule steht senkrecht auf dem Tisch. Die Uhr fährt also genau rechtwinklig zu A. Ändert sich die Anzeige, ist die Fläche schief.', ring(ring(b, 192, 256, 26), 192, 136, 26)],
      kontrolle: (_, w) => [`Kontrolle: Stell die Uhr am tiefsten Punkt auf 0. Dann zeigt sie am höchsten Punkt genau ${l(hs(sp(w)))} mm. Der Nullpunkt der Uhr ändert f nicht.`, messBild([{ n: 'gleiches Teil, Uhr neu auf 0', w: w.map((x) => x - mn(w)), f: true, tol: p.tol, st: ['unten', 'oben'] }])],
    });
  },
  t4: (p: PPruef) => {
    const b: Bild = () => B.leistePruefen(tt(p.tol), p.teile[0][2], 1);
    return pruef(p, {
      was: 'Geradheitsabweichung', b,
      zone: ['Geradheit ist eine Formtoleranz. Die Zone liegt um die Oberkante selbst. Einen Bezug gibt es nicht. Der Tisch ist nur Unterlage.', dazu(b, (s) => band(s, 50, 232, 590, 232, 18))],
      uhr: ['Beide Auflagen sind gleich hoch. Eine gerade Leiste zeigt darum an allen drei Stellen denselben Wert. Unterschiede zeigen: Die Kante ist nicht gerade.', kasten(b, [90, 266, 44, 44], [506, 266, 44, 44])],
      kontrolle: (_, w) => {
        const g = Math.abs(w[1] - (w[0] + w[2]) / 2);
        return [`Kontrolle: Miss die Mitte von der Geraden durch Anfang und Ende aus. Das gibt ${tt(g)} mm. Es ist nie mehr als f = ${tt(sp(w))} mm. Die Vereinfachung liegt also auf der sicheren Seite.`, dazu(messBild([{ n: `Teil ${p.k + 1}: Gerade durch Anfang und Ende`, w }]), (s) => {
          const c = Array.from(s.querySelectorAll('circle')).slice(0, 3).map((e) => [Number(e.getAttribute('cx')), Number(e.getAttribute('cy'))]);
          lin(s, c[0][0], c[0][1], c[2][0], c[2][1], { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
          if (g > 0) lin(s, c[1][0], c[1][1], c[1][0], (c[0][1] + c[2][1]) / 2, { stroke: C.L, 'stroke-width': 4 });
        })];
      },
    });
  },
  t5: (p: PPruef) => {
    const b: Bild = () => B.zProfilPruefen(tt(p.tol), p.teile[0][2], 1);
    return pruef(p, {
      was: 'Parallelitätsabweichung', b,
      zone: [`Die Zone sind ${v('zwei Ebenen')} parallel zu ${r('A')}. A liegt auf dem Tisch. Wie hoch die Zone liegt, ist frei.`, dazu(b, (s) => { band(s, 220, 200, 464, 200, 18); lin(s, 70, 321, 580, 321, { stroke: C.R, 'stroke-width': 5 }); })],
      uhr: ['Die Uhr misst den Abstand der oberen Fläche zum Tisch. Bleibt der Abstand gleich, ist die Fläche parallel zu A.', dazu(b, (s) => { for (const x of [288, 360, 432]) dp(s, x, 206, x, 318, 'L'); })],
      kontrolle: (_, w) => [`Kontrolle von der Zone her: Der höchste erlaubte Wert ist ${hs(mn(w))} + ${tt(p.tol)} = ${l(hs(mn(w) + p.tol))} mm. Gemessen sind ${l(hs(mx(w)))} mm. ${sp(w) <= p.tol ? 'Das liegt darunter oder genau darauf' : 'Das liegt darüber'}, wie beim Urteil.`, messBild([{ n: `Teil ${p.k + 1}: obere Grenze ${hs(mn(w) + p.tol)}`, w, tol: p.tol }])],
    });
  },

  t14: (p: { tol: number; r: number[]; s: number }) => {
    const b: Bild = () => B.leisteAusrichten(tt(p.tol), p.r[2]), vo = p.r.map((x, k) => x + p.s * k), f = mx(p.r.map(Math.abs)), i = p.r.findIndex((x) => Math.abs(x) === f);
    const T = `Orange = Zone, Breite t = ${tt(p.tol)} mm`;
    return E([
      [gegGes(`Toleranz ${v(`t = ${tt(p.tol)} mm`)}, fünf Anzeigen vor und nach dem Ausrichten`, 'Senkung von Stelle 5, Spannweite vorher, f nachher, Urteil'), b],
      ['Die Geradheit hat keinen Bezug. Ob die Leiste schräg liegt, ist egal. Gefragt ist nur ihre Krümmung.', dazu(b, (s) => band(s, 50, 232, 590, 232, 18))],
      [`a) Vorher liegt Stelle 5 zu hoch. Sie soll 0,00 zeigen. Also senkst du sie um den ganzen Anzeigewert: ${l(`${tt(vo[4])} mm`)}.`, ring(messBild([{ n: 'vor dem Ausrichten', w: vo }]), 522, Number(messY(vo, 4)) - 12, 34)],
      [`b) Spannweite vorher: ${eq(`${diff(vo)} = ${l(`${tt(sp(vo))} mm`)}`)}`, mitZeilen(messBild([{ n: 'vor dem Ausrichten', w: vo, f: true }]), [`${diff(vo)} = ${tt(sp(vo))} mm`], { resultat: true })],
      ['Jetzt dreht die Stellschraube die Leiste gerade. Beide Enden zeigen 0. Die Gerade durch die Enden liegt parallel zum Tisch.', messBild([{ n: 'nach dem Ausrichten', w: p.r }])],
      [`c) Nun ist jede Anzeige direkt der Abstand zur Geraden. Am weitesten weg ist Stelle ${i + 1}: ${l(`f = ${tt(f)} mm`)}.`, messBild([{ n: 'nach dem Ausrichten', w: p.r, f: true }])],
      [`d) Lege die Zone an die Gerade durch die Enden: ${vgl(f, p.tol)}. ${f <= p.tol ? 'Alle Punkte haben Platz. Die Leiste ist <b>gut</b>.' : `Stelle ${i + 1} ragt heraus. Die Leiste ist <b>Ausschuss</b>.`}`, messBild([{ n: 'nach dem Ausrichten', w: p.r, tol: p.tol, ab: p.r[i] < 0 ? -p.tol : 0, f: true, gut: f <= p.tol, fuss: `f = ${tt(f)} mm` }], { tolText: T })],
      [`e) Vorher ${tt(sp(vo))} mm, nachher ${tt(f)} mm: Die Form ist gleich geblieben. <b>Die Schieflage der Leiste zählt mit</b>, solange sie nicht ausgerichtet ist.`, messBild([{ n: 'vorher', w: vo, f: true }, { n: 'nachher', w: p.r, f: true }])],
    ]);
  },

  t6: (p: { tol: number; s: number; r: number }) => {
    const b: Bild = () => B.platteWandern(tt(p.tol), p.s), g = p.s + p.tol, a = p.r - p.s;
    const st = ['S', 'Ende'];
    return E([
      [gegGes(`${v(`t = ${tt(p.tol)} mm`)}, Startwert ${l(`${hs(p.s)} mm`)} (kleinster Wert), Endwert ${l(`${hs(p.r)} mm`)}`, 'grösster erlaubter Zeigerwert, Abweichung, Urteil'), b],
      [`Die Zone sind ${v('zwei Ebenen')} parallel zu ${r('A')}. Ihre Höhe ist frei. Darum darfst du sie vom kleinsten Wert aus anlegen.`, dazu(b, (s) => { band(s, 104, 248, 496, 248, 18); lin(s, 80, 313, 560, 313, { stroke: C.R, 'stroke-width': 5 }); })],
      [`Der Startwert ist der tiefste Punkt. Die Zone beginnt also bei ${hs(p.s)} mm und nicht bei 0.`, messBild([{ w: [p.s], tol: p.tol, st: ['S'] }], { tolText: `Orange = Zone, Breite t = ${tt(p.tol)} mm` })],
      [`a) Obere Grenze der Zone: ${eq(`${hs(p.s)} + ${tt(p.tol)} = ${l(`${hs(g)} mm`)}`)}`, mitZeilen(messBild([{ w: [p.s, g], tol: p.tol, st: ['S', 'höchstens'] }]), [`${hs(p.s)} + ${tt(p.tol)} = ${hs(g)} mm`], { resultat: true })],
      [`b) Am Ende zeigt die Uhr ${hs(p.r)} mm. Abweichung: ${eq(`${hs(p.r)} − ${minus(p.s)} = ${l(`${tt(a)} mm`)}`)}`, mitZeilen(messBild([{ w: [p.s, p.r], f: true, st }]), [`f = ${hs(p.r)} − ${minus(p.s)} = ${tt(a)} mm`], { resultat: true })],
      [`c) ${vgl(a, p.tol)}. ${a <= p.tol ? 'Der Endpunkt liegt noch in der Zone. Die Platte ist <b>gut</b>.' : 'Der Endpunkt liegt über der Zone. Die Platte ist <b>Ausschuss</b>.'}`, messBild([{ w: [p.s, p.r], tol: p.tol, f: true, st, gut: a <= p.tol, fuss: `f = ${tt(a)} mm` }])],
      [`Kontrolle mit a): Erlaubt sind höchstens ${hs(g)} mm. Am Ende stehen ${hs(p.r)} mm. ${a <= p.tol ? 'Das ist nicht mehr' : 'Das ist mehr'}. Gleiches Urteil auf zwei Wegen.`, messBild([{ n: `Grenze ${hs(g)}`, w: [p.s, p.r], tol: p.tol, st }])],
    ]);
  },

  t7: (p: { tol: number; u: number; o: number }) => {
    const b: Bild = () => B.winkelPruefen(tt(p.tol), p.o, 0, true), f = p.o - p.u, w = [p.u, p.o], st = ['unten', 'oben'];
    return E([
      [gegGes(`${v(`t = ${tt(p.tol)} mm`)}, Anzeige unten ${l(`${hs(p.u)} mm`)}, oben ${l(`${hs(p.o)} mm`)}`, 'Fehler des Kollegen, wirkliche Abweichung, Urteil'), b],
      ['Prüfe zuerst: Wo stand die Uhr auf 0? Unten zeigt sie schon etwas an. Auf 0 gestellt wurde sie also woanders.', messBild([{ w, st }])],
      [`a) Der Kollege hat vom Nullpunkt aus gemessen: ${tt(p.o)} mm. Dieser Punkt ist zufällig. <b>Er nimmt den grössten Wert statt der Differenz.</b>`, dazu(messBild([{ w, st }]), (s) => { const y = messY(w, 1), y0 = messY(w, -1); dp(s, 522, y0, 522, y, 'F'); haken(s, 560, (y + y0) / 2, false); })],
      [`b) Es zählt der Abstand vom tiefsten zum höchsten Punkt: ${eq(`f = ${tt(p.o)} − ${tt(p.u)} = ${l(`${tt(f)} mm`)}`)}`, mitZeilen(messBild([{ w, st, f: true }]), [`f = ${tt(p.o)} − ${tt(p.u)} = ${tt(f)} mm`], { resultat: true })],
      [`c) Zone vom tiefsten Punkt aus anlegen: ${vgl(f, p.tol)}. Beide Punkte haben Platz. Der Winkel ist <b>gut</b>.`, messBild([{ w, st, f: true, tol: p.tol, gut: true, fuss: `f = ${tt(f)} mm` }], { tolText: `Orange = Zone, Breite t = ${tt(p.tol)} mm` })],
      [`Kontrolle: Stell die Uhr unten auf 0. Dann zeigt sie oben ${hs(f)} mm. Jetzt hätte auch der Kollege richtig geurteilt. Halbieren wäre hier falsch: t ist die ganze Zone.`, messBild([{ n: 'Uhr unten auf 0', w: [0, f], st, tol: p.tol }])],
    ]);
  },

  t8: (p: { tol: number; teile: Nut[]; k: number }) => {
    const b: Bild = () => B.nutSymmetrie(tt(p.tol)), n = p.teile[p.k], e = Math.abs(eS(n)), h = p.tol / 2;
    const bk: Bild = () => B.nutSymmetrie(tt(p.tol), `x = ${xmm(n.a)}`, `y = ${xmm(n.b)}`);
    return E([
      [gegGes(`Symmetrie ${v(`t = ${tt(p.tol)} mm`)} zu A, Wandstärken ${l('x')} und ${l('y')} von drei Teilen`, `Versatz e bei Teil ${p.k + 1}, Urteil für jedes Teil`), b],
      [`Toleriert ist die ${v('Mittelebene der Nut')}. Bezug ist die ${r('Mittelebene A')} des Blocks. Die Zone liegt mittig zu A.`, dazu(b, (s) => { band(s, 320, 130, 320, 330, 22); bezugL(s, 320, 120, 320, 340); })],
      [`Teil ${p.k + 1}: Sitzt die Nut um e ${eS(n) >= 0 ? 'rechts' : 'links'} von A, wird eine Wand um e dicker und die andere um e dünner. Der Unterschied ist also 2 · e.`, bk],
      [`Einsetzen: ${eq(`e = |${xmm(n.a)} − ${xmm(n.b)}| : 2 = ${l(`${tt(e)} mm`)}`)}`, mitZeilen(bk, [`e = |${xmm(n.a)} − ${xmm(n.b)}| : 2 = ${tt(e)} mm`], { resultat: true })],
      [`Vergleiche e mit der <b>halben</b> Zone. Die Zone liegt mittig zu A: je ${v(`${tt(h)} mm`)} auf jeder Seite.`, symLupe(p.tol, [['', eS(n)]], { halb: true })],
      [`Urteile, erlaubt ist e ≤ ${tt(h)} mm: ${p.teile.map((q, i) => `Teil ${i + 1}: e = ${tt(Math.abs(eS(q)))} mm, ${klein(Math.abs(eS(q)), h)}`).join('. ')}.`, symLupe(p.tol, p.teile.map((q, i) => [`Teil ${i + 1}`, eS(q)]))],
      [`Kontrolle: Schiebe die Nut von Teil ${p.k + 1} um ${tt(e)} mm zurück. Dann sind beide Wände ${xmm((n.a + n.b) / 2)} mm dick. Gleich dick heisst: genau mittig.`, () => B.nutSymmetrie(tt(p.tol), xmm((n.a + n.b) / 2), xmm((n.a + n.b) / 2))],
    ]);
  },

  t9: (p: { tol: number; n: Nut }) => {
    const e = Math.abs(eS(p.n)), h = p.tol / 2, b: Bild = () => B.nutSymmetrie(tt(p.tol), `x = ${xmm(p.n.a)}`, `y = ${xmm(p.n.b)}`);
    return E([
      [gegGes(`${v(`t = ${tt(p.tol)} mm`)} zu A, ${l(`x = ${xmm(p.n.a)} mm`)}, ${l(`y = ${xmm(p.n.b)} mm`)}`, 'Fehler des Kollegen, Versatz e, Urteil'), b],
      [`Rechne zuerst selbst nach: ${eq(`e = |${xmm(p.n.a)} − ${xmm(p.n.b)}| : 2 = ${l(`${tt(e)} mm`)}`)} Das stimmt mit dem Kollegen überein. Der Fehler steckt also im Vergleich.`, mitZeilen(b, [`e = |${xmm(p.n.a)} − ${xmm(p.n.b)}| : 2 = ${tt(e)} mm`], { resultat: true })],
      [`Baue die Zone auf: Sie ist ${v(`${tt(p.tol)} mm`)} breit und liegt mittig zu ${r('A')}. Auf jeder Seite bleiben ${v(`${tt(h)} mm`)}.`, symLupe(p.tol, [['', eS(p.n)]], { halb: true })],
      [`a) Der Kollege tut so, als dürfte die Nut auf jeder Seite ${tt(p.tol)} mm wandern (rot). <b>Er vergleicht e mit ${tt(p.tol)} statt mit ${tt(h)}.</b>`, symLupe(p.tol, [['', eS(p.n)]], { ganzFalsch: true })],
      [`b) und c) ${eq(`e = ${tt(e)} mm > ${tt(h)} mm`)} Die Mitte der Nut liegt ausserhalb der Zone: <b>Ausschuss</b>.`, symLupe(p.tol, [['Teil', eS(p.n)]])],
      [`Kontrolle ohne Halbieren: Der volle Unterschied ist |x − y| = ${tt(2 * e)} mm. Er darf höchstens t = ${tt(p.tol)} mm sein. ${tt(2 * e)} > ${tt(p.tol)}: auch so Ausschuss.`, mitZeilen(b, [`|x − y| = ${tt(2 * e)} mm > ${tt(p.tol)} mm`])],
    ]);
  },

  t10: (p: { t: number; a: number; tol: number }) => {
    const g = p.t * Math.tan((p.a * Math.PI) / 180), gut = g <= p.tol, G = fmt(g, 3), am = (Math.atan(p.tol / p.t) * 180) / Math.PI, b: Bild = () => B.bohrungSchief(fmt(p.tol), fmt(p.t), `${fmt(p.a)}°`);
    return E([
      [gegGes(`Plattendicke ${l(`h = ${fmt(p.t)} mm`)}, Schiefe α = ${fmt(p.a)}°, Zone ${v(`⌀${fmt(p.tol)} mm`)}`, 'seitlicher Versatz GK, Urteil, grösster erlaubter Winkel'), b],
      [`Die Zone ist ein ${v(`Zylinder ⌀${fmt(p.tol)}`)}. Er steht senkrecht auf ${r('A')}. Die ganze Achse muss darin liegen.`, zonenBild('senkAchse', { w: `⌀${fmt(p.tol)}`, st: 2 })],
      ['Die schiefe Achse bildet ein rechtwinkliges Dreieck: h ist die Ankathete, GK die Gegenkathete. Darum gilt der Tangens.', achseSchief({ h: `h = ${fmt(p.t)}`, gk: 'GK = ?', zone: `⌀${fmt(p.tol)}`, passt: gut })],
      [`a) Einsetzen (Rechner auf DEG): ${eq(`GK = ${fmt(p.t)} mm · tan ${fmt(p.a)}° = ${l(`${G} mm`)}`)}`, mitZeilen(dreieck({ L: `h = ${fmt(p.t)} mm`, a: `${fmt(p.a)}°`, f: 'GK' }), [`GK = ${fmt(p.t)} · tan ${fmt(p.a)}° = ${G} mm`], { resultat: true })],
      [`b) ${G} mm ${gut ? '≤' : '>'} ${fmt(p.tol)} mm. ${gut ? 'Die Achse hat im Zylinder Platz. Die Bohrung ist <b>gut</b>.' : 'Die Achse stösst oben aus dem Zylinder. Die Bohrung ist <b>Ausschuss</b>.'}`, achseSchief({ h: `h = ${fmt(p.t)}`, gk: G, zone: `⌀${fmt(p.tol)}`, passt: gut })],
      [`c) Umgekehrt: Der Versatz darf höchstens ${fmt(p.tol)} mm sein. ${eq(`tan α = ${fmt(p.tol)} : ${fmt(p.t)} = ${fmt(p.tol / p.t, 4)}`)}`, dreieck({ L: `h = ${fmt(p.t)} mm`, a: 'α = ?', f: fmt(p.tol) })],
      [`Mit arctan zurück zum Winkel: ${eq(`α = arctan(${fmt(p.tol)} : ${fmt(p.t)}) = ${fmt(am, 3)}°`)}`, mitZeilen(dreieck({ L: `h = ${fmt(p.t)} mm`, a: `${fmt(am, 3)}°`, f: fmt(p.tol) }), [`α = arctan(${fmt(p.tol)} : ${fmt(p.t)}) = ${fmt(am, 3)}°`], { resultat: true })],
      [`Kontrolle: Gebohrt sind ${fmt(p.a)}°, erlaubt ${fmt(am, 3)}°. ${gut ? 'Gebohrt ist weniger schief' : 'Gebohrt ist schiefer'}. Das passt zum Urteil in b).`, b],
    ]);
  },

  t11: (p: { L: number; a: number }) => {
    const D: Bild = () => B.anschlagSchief(fmt(p.L), `${fmt(p.a)}°`), s1 = (1.75 * p.L) / 100, S = fmt((p.L * p.a * 1.75) / 100, 2), g = fmt(p.L * Math.tan((p.a * Math.PI) / 180), 3);
    return E([
      [gegGes(`Höhe ${l(`h = ${fmt(p.L)} mm`)}, Schiefe α = ${fmt(p.a)}°, Faustregel 1° auf 100 mm ≈ 1,75 mm`, 'Überstand Δ oben, im Kopf'), D],
      [`Δ ist die Gegenkathete im schmalen Dreieck. Bei kleinen Winkeln wächst sie gleichmässig: doppelte Höhe oder doppelter Winkel gibt doppeltes Δ.`, dreieck({ L: 'h', a: 'α', f: 'Δ' })],
      ['Starte immer mit dem Merkbild: 100 mm lang, 1° schief. Das gibt etwa 1,75 mm.', dreieck({ L: '100 mm', a: '1°', f: '1,75' })],
      [`Zuerst die Höhe anpassen: ${fmt(p.L)} mm ${p.L === 100 ? 'sind genau 100 mm. Es bleibt bei 1,75 mm.' : `sind ${fmt(p.L / 100)} · 100 mm. ${eq(`1,75 · ${fmt(p.L / 100)} = ${fmt(s1, 3)} mm`)}`} Das gilt für 1°.`, dreieck({ L: `${fmt(p.L)} mm`, a: '1°', f: fmt(s1, 3) })],
      [`Dann den Winkel anpassen: ${eq(`${fmt(s1, 3)} · ${fmt(p.a)} ≈ ${l(`${S} mm`)}`)}`, mitZeilen(dreieck({ L: `${fmt(p.L)} mm`, a: `${fmt(p.a)}°`, f: S }), [`Δ ≈ ${fmt(s1, 3)} · ${fmt(p.a)} ≈ ${S} mm`], { resultat: true })],
      [`Kontrolle mit dem Rechner: ${fmt(p.L)} mm · tan ${fmt(p.a)}° = ${g} mm. Die Schätzung trifft fast genau.`, tausche(D, ['Δ = ?', `Δ = ${g}`])],
    ]);
  },
};
/** Höhe des Punktes k im Einzelbild von messBild (k = −1: Nulllinie). */
function messY(w: number[], k: number) {
  const lo = Math.min(0, ...w), hi = Math.max(0, ...w);
  return 225 - ((k < 0 ? 0 : w[k]) - lo) * (160 / Math.max(1, hi - lo));
}
