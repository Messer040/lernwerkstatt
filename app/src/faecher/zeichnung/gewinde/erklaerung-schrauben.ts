// Bild-Erklärung Karte «Schrauben vereinfacht»: gw17–gw21, gw23, gw56. Begriffe und Formeln: Tabellenbuch S. 121.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { GR_FAKTOR, GR_NAME } from './aufgaben-s121';
import { innengewinde } from './bilder';
import { kopfAusfuehrlich } from './bilder-rest';
import { VERB_NAME, sechskantVereinfacht, vierVerbindungen, type Gr, type Verb } from './bilder-s121';
import { REGEL_TB } from './daten';
import { gelb, gelbFeld, massW, ring, tab, type S } from './erklaerung-bilder';

const R1 = { resultat: true }, r1 = (x: number) => Math.round(x * 10) / 10, z1 = (x: number) => fmt(r1(x), 1);
const ZEI: Record<Gr, string> = { h1: 'h₁', h2: 'h₂', h3: 'h₃', e: 'e', s: 's', d: 'd' };
/** Gelbes Feld am gemessenen Teil in sechskantVereinfacht. */
const FELD: Partial<Record<Gr, [number, number, number, number]>> = { h2: [121, 62, 229, 105.2], h3: [113, 105.2, 237, 116], h1: [121, 236, 229, 273.8], d: [148, 116, 202, 236] };
const teil = (g: Gr, o: Parameters<typeof sechskantVereinfacht>[0] = { hi: g }): Bild => {
  const b: Bild = () => sechskantVereinfacht(o);
  return FELD[g] ? gelbFeld(b, FELD[g]!) : g === 'e' ? gelb(b, [432, 200, 568, 200]) : gelb(b, [466, 141, 534, 141], [466, 259, 534, 259]);
};
const ALLE = { alle: true };
/** Wo misst du, was ist es, womit verwechselt man es. */
const MASS: Record<Gr, [string, string, Gr, string]> = {
  h1: ['Das Mass liegt unten, an dem Teil unter den Platten. Es gehört fest zur Schraube. Gemessen wird die Höhe.', 'Unten sitzt der Kopf der Schraube', 'h2', 'Die Mutter h₂ sitzt auf der anderen Seite, oben am Gewindeende. Sie ist etwas höher als der Kopf.'],
  h2: ['Das Mass liegt oben, an dem Teil auf dem Gewindeende. Man kann es abschrauben. Gemessen wird die Höhe.', 'Oben sitzt die Mutter', 'h1', 'Der Schraubenkopf h₁ sitzt unten. Er sieht ähnlich aus, ist aber etwas niedriger.'],
  h3: ['Das Mass ist sehr klein. Es gehört zum flachen Teil zwischen Mutter und Platte.', 'Dieses flache Teil ist die Scheibe', 'h2', 'Die Mutter h₂ liegt direkt darüber. Sie ist viermal so hoch.'],
  e: ['Schau die Draufsicht an. Das Mass geht von einer Spitze vom Sechseck zur Spitze gegenüber.', 'Eine solche Spitze heisst Ecke', 's', 'Die Schlüsselweite s geht von Fläche zu Fläche. Sie ist kleiner.'],
  s: ['Schau die Draufsicht an. Das Mass geht von einer geraden Seite zur Seite gegenüber. Dort fasst der Schlüssel an.', 'Von Fläche zu Fläche misst man für den Schlüssel', 'e', 'Das Eckenmass e geht über die Ecken. Es ist grösser.'],
  d: ['Das Mass liegt quer über der Schraube, aussen an den Gewindespitzen.', 'Das ist die Zahl nach dem M', 's', 'Die Schlüsselweite s misst man am Sechskant, nicht am Gewinde.'],
};
const VERBEN: Verb[] = ['zylinder', 'sechskant', 'senk', 'stift'];
const KOPF: Record<Verb, string> = {
  zylinder: 'Der Kopf ist ein Zylinder. Er steckt ganz in einer Senkung mit geraden Wänden',
  sechskant: 'Der Kopf hat Kanten und steht oben auf dem Teil. Mit der Schraube ist er aus einem Stück',
  senk: 'Der Kopf ist ein Kegel. Er liegt oben bündig mit der Fläche',
  stift: 'Es gibt keinen Kopf. Oben schaut Gewinde heraus, darauf sitzen Scheibe und Mutter',
};
/** Kopfbereich im Feld i der vier Verbindungen. */
const kopfRing = (b: Bild, i: number, v: Verb): Bild => ring(b, [(i % 2) * 320 + 180, Math.floor(i / 2) * 290 + (v === 'stift' ? 52 : v === 'sechskant' ? 72 : 92), 50, v === 'stift' ? 46 : 32]);

/** Prüfung jeder Aussage in gw23: [Stichwort in der Aussage, stimmt?, Erklärung, Bild]. */
const auslaufBild: Bild = gelbFeld(() => innengewinde({ m: 'M10' }), [280, 98, 340, 162]);
const vier: Bild = () => vierVerbindungen(VERBEN);
const PRUEF: [RegExp, string, Bild][] = [
  [/Regelfall immer/, 'Der Auslauf ist das Stück, wo das Gewinde flach wird. Normal zeichnet man nur die breite Linie am Gewindeende. Der Auslauf fehlt also im Regelfall.', auslaufBild],
  [/h₃ ist etwa 0,8/, 'Rechne mit M10: 0,8 · 10 = 8 mm. So dick ist keine Scheibe. Richtig ist h₃ ≈ 0,2 · d, also 2 mm. Mit 0,8 rechnet man die Mutter.', teil('h3', ALLE)],
  [/e ist kleiner/, 'Von Ecke zu Ecke ist es weiter als von Fläche zu Fläche. Also ist e grösser: s ≈ 0,87 · e.', teil('e', ALLE)],
  [/Senkschraube/, 'Der Kegelkopf liegt in der kegeligen Senkung. Er ist oben bündig. Nichts steht vor. Dafür nimmt man diese Schraube ja.', kopfRing(vier, 2, 'senk')],
  [/e₁ richtet/, 'Der Auslauf e₁ steht in der Norm DIN 76-1. Das sagt auch das Tabellenbuch.', auslaufBild],
  [/h₂ ist etwa/, 'Bei M10 gibt das 8 mm für die Mutter. Das passt.', teil('h2', ALLE)],
  [/e ist etwa 2/, 'Bei M10 gibt das 20 mm über die Ecken. Das passt.', teil('e', ALLE)],
  [/Stiftschraube/, 'Sie hat keinen Kopf. Darum braucht sie oben Mutter und Scheibe.', kopfRing(vier, 3, 'stift')],
  [/h₁ ist etwa/, 'Bei M10 gibt das 7 mm für den Kopf. Er ist etwas niedriger als die Mutter. Das passt.', teil('h1', ALLE)],
];

export const SCHRAUBEN: SchrittMap = {
  gw17: (p) => {
    const g = p.g as Gr, [wo, was, nah, warum] = MASS[g];
    return E([
      ['Suche zuerst, wo das orange Mass liegt: in der Vorderansicht links oder in der Draufsicht rechts? Zwischen welchen zwei Kanten?', () => sechskantVereinfacht({ hi: g })],
      [wo, teil(g)],
      [`${was}. Das Mass ${ZEI[g]} heisst <b>${GR_NAME[g]}</b>.`, hebe(teil(g), ZEI[g])],
      [`Nicht verwechseln mit ${ZEI[nah]}, «${GR_NAME[nah]}». ${warum}`, teil(nah, ALLE)],
    ]);
  },
  gw18: (p) => {
    const d = p.d as number, e = 2 * d, W: [Gr, string, string][] = [['h1', '0,7', z1(0.7 * d)], ['h2', '0,8', z1(0.8 * d)], ['h3', '0,2', z1(0.2 * d)]];
    const T = ['Kopf der Schraube', 'Mutter', 'Scheibe'], s = z1(0.87 * e);
    let b: Bild = () => sechskantVereinfacht(ALLE);
    const schritte: [string, Bild][] = W.map(([g, f, w], i) => {
      b = tausche(b, [ZEI[g], w]); const bb = gelbFeld(b, FELD[g]!);
      return [`${'abc'[i]}) ${T[i]}: ${eq(`${ZEI[g]} ≈ ${f} · ${d} mm = ${l(`${w} mm`)}`)}${['', ' Sie ist etwas höher als der Kopf.', ' Sie ist flach, darum der kleine Faktor.'][i]}`, mitZeilen(bb, [`${ZEI[g]} ≈ ${f} · ${d} = ${w} mm`], R1)];
    });
    const be = tausche(b, ['e', String(e)]), bs: Bild = () => { const q = tausche(be, ['s', s])(); q.setAttribute('viewBox', '0 0 680 470'); q.dataset.blatt = '680 470'; return q; }; // Platz für «34,8»
    return E([
      [gegGes(`Sechskantschraube M${d}, d = ${d} mm`, 'h₁, h₂, h₃, e und s'), () => sechskantVereinfacht(ALLE)],
      ['Alle Masse hängen vom Durchmesser d ab. So sieht jede Schraube gleich aus, nur grösser oder kleiner. Du brauchst keine Tabelle.', teil('d', ALLE)],
      ...schritte,
      [`d) Über die Ecken: ${eq(`e ≈ 2 · ${d} mm = ${l(`${e} mm`)}`)}`, mitZeilen(gelb(be, [432, 200, 568, 200]), [`e ≈ 2 · ${d} = ${e} mm`], R1)],
      [`e) Über die Flächen. Achtung, hier rechnest du mit e weiter, nicht mit d: ${eq(`s ≈ 0,87 · ${e} mm = ${l(`${s} mm`)}`)}`, mitZeilen(gelb(bs, [466, 141, 534, 141], [466, 259, 534, 259]), [`s ≈ 0,87 · ${e} = ${s} mm`], R1)],
      [`Kontrolle: Der Reihe nach muss gelten: Scheibe < Kopf < Mutter, und s < e. ${W[2][2]} < ${W[0][2]} < ${W[1][2]} und ${s} < ${e}. Stimmt.`, bs],
    ]);
  },
  gw19: (p) => {
    const g = p.g as 'h1' | 'h2' | 'e', f = fmt(GR_FAKTOR[g]), w = fmt(p.w), Z = ZEI[g], N = { h1: 'der Schraubenkopf', h2: 'die Mutter', e: 'das Eckenmass' }[g];
    const b = tausche(() => sechskantVereinfacht({ hi: g }), [Z, w]);
    return E([
      [gegGes(`${Z} = ${w} mm, aus der Zeichnung gemessen`, 'Gewinde-Nenn-⌀ d'), () => sechskantVereinfacht({ hi: g })],
      [`Schau zuerst, was gemessen ist: ${N}. ${g === 'e' ? 'Das geht über die Ecken vom Sechskant.' : 'Das ist eine Höhe.'}`, teil(g)],
      [`Beim Zeichnen rechnet man vorwärts: d mal ${f} gibt ${Z}. Du kennst aber ${Z} und suchst d.`, tausche(teil(g), [Z, `${f} · d`])],
      [`Also rückwärts. Aus mal wird geteilt: ${eq(`d = ${Z} : ${f}`)}`, mitZeilen(b, [`${Z} = ${f} · d`, `d = ${Z} : ${f}`])],
      [`Einsetzen: ${eq(`d = ${w} mm : ${f} = ${l(`${p.d} mm`)}`)} Gezeichnet ist also M${p.d}.`, mitZeilen(teil('d', { hi: 'd' }), [`d = ${w} : ${f} = ${p.d} mm`], R1)],
      [`Kontrolle: Rechne vorwärts. ${f} · ${p.d} = ${w} mm. Das ist das gemessene Mass. ${g === 'e' ? 'Und d ist kleiner als e, wie im Bild.' : `Und d ist grösser als ${Z}, wie im Bild.`}`, mitZeilen(b, [`${f} · ${p.d} = ${w} mm`])],
    ]);
  },
  gw20: () => E([
    ['Zwei Leute, zwei Zahlen. Frag dich: Wofür braucht jeder seine Zahl? Tim zeichnet. Der Mechaniker holt einen Schlüssel.', () => sechskantVereinfacht({ hi: 's' })],
    ['Prüfe Tims Rechnung. M20: e ≈ 2 · 20 = 40 mm. s ≈ 0,87 · 40 = 34,8, also rund 35 mm. Richtig gerechnet.', mitZeilen(tausche(teil('s'), ['s', '35']), ['e ≈ 2 · 20 = 40 mm', 's ≈ 0,87 · 40 ≈ 35 mm'])],
    ['Achte auf das Zeichen ≈. Es heisst «ungefähr». Die Formel gibt ein Bild, das gut aussieht. Kein Hersteller fräst danach.', teil('s')],
    ['Die echte Mutter ist genormt. In der Tabelle steht für M20 die Schlüsselweite 30 mm. Auch der Mechaniker hat recht.', tab('Schlüsselweite genormt', [['Gewinde', 'SW in mm'], ...[16, 20, 24].map((d) => [`M${d}`, String(REGEL_TB[d].sw)])], [160, 160], 2)],
    ['Also: <b>Beide: S. 121 gibt nur Zeichenwerte, das Normmass steht in der Tabelle der Mutter.</b> Die Formel ist nicht falsch gedruckt. Sie ist nur zum Zeichnen da.', tab('Zwei Werte für M20', [['', 's bei M20'], ['zum Zeichnen', '≈ 35'], ['genormt', '30']], [200, 160], 2)],
  ]),
  gw21: (p) => {
    const o = p.ord as Verb[], b: Bild = () => vierVerbindungen(o), z = o.indexOf(p.ziel);
    return E([
      ['Unten sind alle vier Bilder gleich. Der Unterschied liegt oben. Schau nur auf das obere Ende: Welche Form hat der Kopf?', b],
      ...o.map((v, i) => [v, i] as const).filter(([, i]) => i !== z).map(([v, i]): [string, Bild] => [`Bild ${'ABCD'[i]}: ${KOPF[v]}. Das ist die ${VERB_NAME[v]}.`, kopfRing(b, i, v)]),
      [`Bild ${'ABCD'[z]}: ${KOPF[p.ziel as Verb]}. Das ist die gesuchte «${VERB_NAME[p.ziel as Verb]}»: <b>Bild ${'ABCD'[z]}</b>.`, kopfRing(b, z, p.ziel)],
    ]);
  },
  gw23: (p) => {
    const zu = (t: string) => { const x = PRUEF.find(([m]) => m.test(t)); if (!x) throw new Error(`gw23: ${t}`); return x; };
    return E([
      ['Prüfe jede Aussage einzeln mit einem Beispiel. Nimm M10, dann ist das Rechnen einfach. Eine passt nicht.', () => sechskantVereinfacht(ALLE)],
      ...(p.r as string[]).map((t): [string, Bild] => [`«${t}» ${zu(t)[1]}`, zu(t)[2]]),
      [`Bleibt noch eine: <b>${p.f}</b> Das ist falsch. ${zu(p.f)[1]}`, zu(p.f)[2]],
    ]);
  },
  gw56: (p) => {
    const d = p.d as number, e = 2 * d, R = fmt(1.5 * d), v = { e: 'e', mitte: '?', r1: 'R₁', r2: 'R₂', sw: 's' }, b = (o: Partial<typeof v> = {}): Bild => () => kopfAusfuehrlich({ ...v, ...o });
    const M = { e: `e = ${e}` }, viertel = (q: Bild): Bild => dazu(q, (s) => { const x = 190; massW(s as S, x - 108, x - 54, 226, 'e/4', 196); });
    return E([
      [gegGes(`Sechskantkopf M${d}, e ≈ 2 · d`, 'e, mittlere Fläche, R₁, R₂'), b()],
      [`a) Alles hängt vom Eckenmass ab. Darum zuerst e: ${eq(`e ≈ 2 · ${d} mm = ${l(`${e} mm`)}`)}`, mitZeilen(gelb(b(M), [82, 52, 298, 52]), [`e ≈ 2 · ${d} = ${e} mm`], R1)],
      [`b) Links siehst du drei Flächen. Die mittlere steht gerade vor dir, die äusseren schräg. Sie erscheinen halb so breit. Die Mitte ist also e halbe: ${eq(`${e} : 2 = ${l(`${d} mm`)}`)}`, mitZeilen(gelbFeld(viertel(b({ ...M, mitte: String(d) })), [136, 130, 244, 198]), [`e : 2 = ${e} : 2 = ${d} mm`], R1)],
      [`c) Der grosse Bogen gehört zur breiten Fläche: ${eq(`R₁ = 3/4 · e = 0,75 · ${e} = ${l(`${R} mm`)}`)} Vorsicht: 3/4 von e, nicht von d.`, mitZeilen(gelb(b({ ...M, mitte: String(d), r1: `R${R}` }), [142, 128, 238, 128]), [`R₁ = 0,75 · ${e} = ${R} mm`], R1)],
      [`d) Rechts sind zwei schmalere Flächen. Ihre Bögen sind stärker gekrümmt, der Radius ist kleiner: ${eq(`R₂ = ${e} : 2 = ${l(`${d} mm`)}`)}`, mitZeilen(gelb(b({ ...M, mitte: String(d), r1: `R${R}`, r2: `R${d}` }), [412, 126, 588, 126]), [`R₂ = e : 2 = ${e} : 2 = ${d} mm`], R1)],
      ['e) Oben ist der Kopf kegelig abgedreht, mit 30°. Der Kegel trifft auf ebene Flächen: <b>Eine kegelige Fase schneidet die sechs Flächen.</b> Die Flächen selbst sind nicht gewölbt.', hebe(ring(b({ ...M, mitte: String(d), r1: `R${R}`, r2: `R${d}` }), [300, 128, 40, 30]), '30°')],
      ['f) Vereinfacht bleibt nur, was man zum Erkennen braucht: Kanten, Mittellinie, Gewinde. Weg fallen <b>die Fase und die Bögen</b>.', teil('h1', {})],
      [`Kontrolle: Links müssen die drei Flächen zusammen e geben: ${fmt(d / 2)} + ${d} + ${fmt(d / 2)} = ${e} mm. Und R₁ ist grösser als R₂: ${R} > ${d}. Stimmt.`, viertel(b({ ...M, mitte: String(d), r1: `R${R}`, r2: `R${d}` }))],
    ]);
  },
};
