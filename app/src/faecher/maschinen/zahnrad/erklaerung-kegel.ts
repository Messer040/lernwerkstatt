// Bild-Erklärung: Kegelrad und Schneckentrieb (z47–z52), Formeln nach Tabellenbuch Metall S. 268.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { AUFGABEN_TB, kegelrad, schneckentrieb } from './tb/aufgaben';
import * as B from './tb/bilder';
import { X, antwort, dreieck, kopfSchraeg, liste, mm2, mmr, mmx, rz, teilkreise, zl } from './erklaerung-bilder';

const PI = Math.PI;
const gr = (x: number) => `${fmt(x, 2)}°`;
const kinfo = (p: { m: number; z1: number; z2: number }) => `m = ${fmt(p.m)} mm,  z_1 = ${p.z1},  z_2 = ${p.z2}`;
const KH = 'Kegelspitze: Dort treffen sich die beiden Achsen.';
/** Die z_1 Zähne innerhalb einer Steigungshöhe nummerieren (Geometrie wie tb/bilder schnecke). */
const gaenge = (b: Bild, z1: number): Bild => dazu(b, (s) => {
  const p = PI * 20, x1 = 115 + p * 0.62;
  for (let i = 0; i < z1; i++) txt(s, x1 + i * p, 164, String(i + 1), { 'font-size': 21, 'font-weight': 700, fill: C.V, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
});

export const KEGEL_SCHRITTE: SchrittMap = {
  z47: (p) => {
    const q = kegelrad(p.m, p.z1, p.z2), b = (o: { d?: string; da?: string } = {}): Bild => () => B.kegelrad({ info: kinfo(p), ...o }), kc = p.m * Math.cos((+q.delta.toFixed(2) * PI) / 180);
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m = ' + mmx(p.m))}, Achsen unter 90°`, `${l('d_1')}, Teilkegelwinkel δ_1, ${l('d_a1')}`), b()],
      [`${KH} Alle Zähne laufen darauf zu und werden nach innen kleiner. Darum misst man d und d_a an der grossen Aussenkante.`, hebe(b(), 'Spitze', 'd_1', 'd_a1')],
      [`a) An der Aussenkante gilt der genormte Modul, wie beim Stirnrad: ${eq(l('d_1') + ` = m · z_1 = ${mmx(p.m)} · ${p.z1} = ${mmx(q.d)}`)}`, rz(hebe(b({ d: `d_1 = ${mm2(q.d)}` }), `d_1 = ${mm2(q.d)}`), `d_1 = ${mmx(p.m)} · ${p.z1} = ${mmx(q.d)}`)],
      ['Für δ_1 schau auf das Dreieck aus Spitze, Achse und Teilkegel. Quer zur Achse liegt der eigene Radius. Längs der Achse liegt der Radius des Gegenrads.', dreieck(q.delta, { w: 'δ_1', an: 'd_2 : 2', geg: 'd_1 : 2', hi: ['an', 'geg'] })],
      [`b) Modul und 2 kürzen sich weg, es bleiben die Zähne: ${eq(`tan δ_1 = z_1 : z_2 = ${p.z1} : ${p.z2} = ${fmt(p.z1 / p.z2, 4)}`)}, also ${eq(`δ_1 = ${gr(q.delta)}`)}`, rz(hebe(b({ d: `d_1 = ${mm2(q.d)}` }), 'δ_1'), `tan δ_1 = ${p.z1} : ${p.z2}`, `δ_1 = ${gr(q.delta)}`)],
      ['Der Zahnkopf steht senkrecht auf dem Teilkegel, also schräg zur Achse. Nur sein Anteil quer zur Achse macht das Rad grösser: m · cos δ_1.', kopfSchraeg(q.delta)],
      [`c) Der Anteil zählt zweimal: ${eq(l('d_a1') + ` = d_1 + 2 · m · cos δ_1 = ${mmx(q.d)} + 2 · ${mmx(p.m)} · cos ${gr(q.delta)} = ${mm2(q.da)}`)}`, rz(b({ d: mm2(q.d), da: `d_a1 = ${mm2(q.da)}` }), `d_a1 = ${mmx(q.d)} + 2 · ${fmt(kc, 3)} mm`, `d_a1 = ${mm2(q.da)}`)],
      [`Kontrolle: Ein Stirnrad hätte ${eq(`${mmx(q.d)} + ${mmx(2 * p.m)} = ${mmx(q.d + 2 * p.m)}`)}. Das Kegelrad muss knapp darunter liegen, weil der Kopf schräg steht. ${mm2(q.da)} passt.`, zl(kopfSchraeg(q.delta), `${mm2(q.da)}  <  ${mmx(q.d + 2 * p.m)}`)],
    ], { falle: 'd_a = d + 2 · m vom Stirnrad übernehmen. Beim Kegelrad fehlt dann der cos δ.' });
  },
  z48: (p) => {
    const q = kegelrad(p.m, p.z1, p.z2), D = gr(q.delta), b = () => B.kegelrad({ info: kinfo(p) });
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m = ' + mmx(p.m))}, Achsenwinkel Σ = 90°`, 'δ_1, γ_1 und δ_2'), b],
      ['Beim Drehen entsteht der Kegel über die Zahnköpfe. Sein Winkel ist γ_1. Der Teilkegel mit δ_1 liegt mitten in den Zähnen, ihn sieht man am Rohling nicht.', hebe(b, 'γ_1', 'δ_1')],
      [`a) Quer zur Achse liegt d_1 : 2, längs der Achse d_2 : 2. Gekürzt bleibt ${eq(`tan δ_1 = z_1 : z_2 = ${p.z1} : ${p.z2} = ${fmt(p.z1 / p.z2, 4)}`)}, also ${eq(`δ_1 = ${D}`)}`, rz(dreieck(q.delta, { w: 'δ_1', an: 'd_2 : 2', geg: 'd_1 : 2', hi: ['an', 'geg'] }), `tan δ_1 = ${p.z1} : ${p.z2}`, `δ_1 = ${D}`)],
      ['Vom Teilkegel gehst du um m zum Zahnkopf. Dabei steigst du um m · cos δ und rückst um m · sin δ zur Spitze zurück. Darum oben plus, unten minus.', kopfSchraeg(q.delta, { sin: 'm · sin δ' })],
      [`b) Oben (quer): ${eq(`z_1 + 2 · cos δ_1 = ${p.z1} + 2 · cos ${D} = ${fmt(q.zaehler, 3)}`)}. Unten (längs): ${eq(`z_2 − 2 · sin δ_1 = ${p.z2} − 2 · sin ${D} = ${fmt(q.nenner, 3)}`)}`, zl(kopfSchraeg(q.delta, { sin: '− 2 · sin δ', cos: '+ 2 · cos δ' }), `oben: ${fmt(q.zaehler, 3)}`, `unten: ${fmt(q.nenner, 3)}`)],
      [`${eq(`tan γ_1 = ${fmt(q.zaehler, 3)} : ${fmt(q.nenner, 3)} = ${fmt(q.zaehler / q.nenner, 5)}`)}, also ${eq(`γ_1 = ${gr(q.gamma)}`)}. Diesen Winkel stellst du am Oberschlitten ein.`, rz(hebe(b, 'γ_1'), `tan γ_1 = ${fmt(q.zaehler, 3)} : ${fmt(q.nenner, 3)}`, `γ_1 = ${gr(q.gamma)}`)],
      [`c) Beide Teilkegel füllen zusammen den Achsenwinkel: ${eq(`δ_2 = Σ − δ_1 = 90° − ${D} = ${gr(90 - +q.delta.toFixed(2))}`)}`, rz(hebe(b, 'Σ = 90°', 'δ_1'), `δ_2 = 90° − ${D} = ${gr(90 - +q.delta.toFixed(2))}`)],
      [`Kontrolle: γ_1 muss etwas grösser sein als δ_1, denn der Kopf steht über den Teilkegel hinaus. ${eq(`${gr(q.gamma)} − ${D} = ${gr(+q.gamma.toFixed(2) - +q.delta.toFixed(2))}`)}. Stimmt.`, zl(hebe(b, 'γ_1', 'δ_1'), `γ_1 = ${gr(q.gamma)}  >  δ_1 = ${D}`)],
    ]);
  },
  z49: (p) => {
    const q = schneckentrieb(p.m, p.z1, p.d1, p.z2), b = () => B.schnecke({ z1: p.z1, info: `m = ${fmt(p.m)} mm,  z_1 = ${p.z1}` }), Zn = p.z1 === 1 ? 'Zahn' : 'Zähne';
    return E([
      [gegGes(`Gangzahl z_1 = ${p.z1}, ${l('m = ' + mmx(p.m))}, ${l('d_1 = ' + mmx(p.d1))}, Rad z_2 = ${p.z2}`, `${l('p_x')}, ${l('p_z')}, ${l('d_a1')} und die Zähne pro Umdrehung`), b],
      ['Die Schnecke ist wie eine Schraube. z_1 ist die Anzahl Gänge, also Gewinde, die nebeneinander laufen. p_x geht von Zahn zu Zahn. p_z ist der Weg bei einer Umdrehung.', hebe(b, 'p_x', 'p_z')],
      [`a) Der Zahnabstand muss zum Rad passen. Darum gilt wie dort: ${eq(l('p_x') + ` = π · m = π · ${mmx(p.m)} = ${mm2(q.px)}`)}`, rz(hebe(b, 'p_x'), `p_x = π · ${mmx(p.m)} = ${mm2(q.px)}`)],
      [p.z1 === 1 ? `b) Mit einem Gang rückt die Schnecke pro Umdrehung um eine Teilung vor: ${eq(l('p_z') + ` = π · m · z_1 = π · ${mmx(p.m)} · 1 = ${mm2(q.pz)}`)}` : `b) Bei ${p.z1} Gängen liegen ${p.z1} Teilungen in einer Umdrehung: ${eq(l('p_z') + ` = π · m · z_1 = π · ${mmx(p.m)} · ${p.z1} = ${mm2(q.pz)}`)}`, rz(gaenge(hebe(b, 'p_z'), p.z1), `p_z = π · ${mmx(p.m)} · ${p.z1}`, `p_z = ${mm2(q.pz)}`)],
      [`c) ${l('d_1')} ist ein gegebenes Nennmass. m · z gilt hier nicht. Der Zahn steht auf beiden Seiten um m vor: ${eq(l('d_a1') + ` = d_1 + 2 · m = ${mmx(p.d1)} + ${mmx(2 * p.m)} = ${mmx(q.da1)}`)}`, rz(hebe(b, 'd_1', 'd_a1'), `d_a1 = ${mmx(p.d1)} + 2 · ${mmx(p.m)}`, `d_a1 = ${mmx(q.da1)}`)],
      [`d) In einer Umdrehung schiebt die Schnecke das Rad um p_z weiter. Darin liegen genau z_1 Teilungen. Das Rad dreht also um ${p.z1} ${Zn} weiter.`, zl(gaenge(b, p.z1), `1 Umdrehung = ${p.z1} ${Zn}`)],
      [`Kontrolle: Teile den Weg durch den Zahnabstand: ${eq('p_z : p_x = z_1')}, also ${eq(`${fmt(q.pz, 2)} : ${fmt(q.px, 2)} ≈ ${p.z1}`)}. Für eine ganze Radumdrehung braucht es ${eq(`${p.z2} : ${p.z1} = ${fmt(p.z2 / p.z1, 2)}`)} Umdrehungen der Schnecke.`, liste('Schneckentrieb', [['Gänge z_1', String(p.z1)], ['Zähne z_2', String(p.z2)], ['Übersetzung i = z_2 : z_1', fmt(p.z2 / p.z1, 2)]], 2, 300)],
    ], { falle: 'z_1 als Zähnezahl lesen und d = m · z rechnen. Bei der Schnecke ist z_1 die Gangzahl.' });
  },
  z50: (p) => {
    const q = schneckentrieb(p.m, p.z1, p.d1, p.z2), b = () => B.schneckenrad({ info: `m = ${fmt(p.m)} mm,  d_1 = ${p.d1} mm,  z_2 = ${p.z2}` });
    return E([
      [gegGes(`${l('m = ' + mmx(p.m))}, ${l('d_1 = ' + mmx(p.d1))}, z_1 = ${p.z1}, z_2 = ${p.z2}`, `${l('d_2')}, ${l('d_a2')}, ${l('d_A')}, ${l('r_k')}, ${l('a')}`), b],
      ['Oben das Rad im Schnitt, unten die Schnecke von vorne. Der Radkranz ist hohl ausgedreht und umfasst die Schnecke. Darum hat das Rad zwei Aussenmasse: in der Kehle und am Rand.', hebe(b, 'd_a2', 'd_A')],
      [`a) Das Rad rechnest du wie ein Stirnrad, mit seiner eigenen Zähnezahl: ${eq(l('d_2') + ` = m · z_2 = ${mmx(p.m)} · ${p.z2} = ${mmx(q.d2)}`)}`, rz(hebe(b, 'd_2'), `d_2 = ${mmx(p.m)} · ${p.z2} = ${mmx(q.d2)}`)],
      [`b) In der Mitte der Kehle stehen zwei Köpfe vor: ${eq(l('d_a2') + ` = d_2 + 2 · m = ${mmx(q.d2)} + ${mmx(2 * p.m)} = ${mmx(q.da2)}`)}`, rz(hebe(b, 'd_a2'), `d_a2 = ${mmx(q.d2)} + ${mmx(2 * p.m)} = ${mmx(q.da2)}`)],
      [`c) Am Rand ist das Rad höher als in der Kehle. Richtwert, nur einmal m dazu: ${eq(l('d_A') + ` ≈ d_a2 + m = ${mmx(q.da2)} + ${mmx(p.m)} = ${mmx(q.dA)}`)}`, rz(hebe(b, 'd_A'), `d_A ≈ ${mmx(q.da2)} + ${mmx(p.m)} = ${mmx(q.dA)}`)],
      [`d) Der Radkopf taucht um m unter den Teilkreis der Schnecke. Von der Schneckenachse aus bleibt: ${eq(l('r_k') + ` = d_1 : 2 − m = ${mmx(p.d1 / 2)} − ${mmx(p.m)} = ${mmx(q.rk)}`)}`, rz(hebe(b, 'r_k', 'd_1'), `r_k = ${mmx(p.d1)} : 2 − ${mmx(p.m)} = ${mmx(q.rk)}`)],
      [`e) Die Teilkreise berühren sich, also zählen zwei Radien: ${eq(l('a') + ` = (d_1 + d_2) : 2 = (${mmx(p.d1)} + ${mmx(q.d2)}) : 2 = ${mmr(q.a)}`)}`, rz(hebe(b, 'a'), `a = ${mmx(p.d1 + q.d2)} : 2 = ${mmx(q.a)}`)],
      [`Kontrolle auf der Mittellinie: Kopfradius des Rads plus Kehle muss a geben. ${eq(`${mmx(q.da2 / 2)} + ${mmx(q.rk)} = ${mmx(q.a)}`)}. Die Gangzahl z_1 war überflüssig.`, zl(hebe(b, 'd_a2', 'r_k', 'a'), `d_a2 : 2 + r_k = ${mmx(q.a)}`)],
    ]);
  },
  z51: (p) => {
    const q = schneckentrieb(p.m, 1, p.d1, p.z2), at = `a = ${fmt(p.a)}`, b = (o: Partial<Record<'d1' | 'a' | 'rk', string>> = {}): Bild => () => B.schneckenrad({ info: `m = ${fmt(p.m)} mm,  z_2 = ${p.z2}`, m: { a: at, d1: 'd_1 = ?', rk: 'r_k = ?', ...o } });
    return E([
      [gegGes(`${l('a = ' + mmx(p.a))}, z_2 = ${p.z2}, ${l('m = ' + mmx(p.m))}`, `${l('d_2')}, ${l('d_1')}, ${l('d_a1')}, ${l('r_k')}`), hebe(b(), at)],
      ['Vom Rad kennst du alles. Der Achsabstand besteht aus dem Radius vom Rad und dem Radius der Schnecke. Was das Rad nicht braucht, bleibt für die Schnecke.', teilkreise(1, 2, { r1: 'd_1 : 2 = ?', r2: 'd_2 : 2', a: 'a', hi: true })],
      [`a) Zuerst das Rad: ${eq(l('d_2') + ` = m · z_2 = ${mmx(p.m)} · ${p.z2} = ${mmx(q.d2)}`)}`, rz(hebe(b(), 'd_2'), `d_2 = ${mmx(p.m)} · ${p.z2} = ${mmx(q.d2)}`)],
      [`b) Umstellen: ${eq(l('a') + ' = (d_1 + d_2) : 2')}, mal 2, dann d_2 abziehen. ${eq(l('d_1') + ` = 2 · a − d_2 = ${mmx(2 * p.a)} − ${mmx(q.d2)} = ${mmx(p.d1)}`)}`, rz(b({ d1: `d_1 = ${p.d1}` }), 'd_1 = 2 · a − d_2', `d_1 = ${mmx(2 * p.a)} − ${mmx(q.d2)} = ${mmx(p.d1)}`)],
      [`c) Der Schneckenzahn steht auf beiden Seiten um m vor: ${eq(l('d_a1') + ` = d_1 + 2 · m = ${mmx(p.d1)} + ${mmx(2 * p.m)} = ${mmx(q.da1)}`)}`, rz(hebe(() => B.schnecke({ z1: 1, info: 'Schnecke von der Seite, Gangzahl frei gewählt' }), 'd_1', 'd_a1'), `d_a1 = ${mmx(p.d1)} + ${mmx(2 * p.m)} = ${mmx(q.da1)}`)],
      [`d) Der Radkopf taucht um m unter den Teilkreis der Schnecke: ${eq(l('r_k') + ` = d_1 : 2 − m = ${mmx(p.d1 / 2)} − ${mmx(p.m)} = ${mmx(q.rk)}`)}`, rz(b({ d1: `d_1 = ${p.d1}`, rk: `r_k = ${X(q.rk)}` }), `r_k = ${mmx(p.d1 / 2)} − ${mmx(p.m)} = ${mmx(q.rk)}`)],
      [`Kontrolle: ${eq(`(${mmx(p.d1)} + ${mmx(q.d2)}) : 2 = ${mmx(p.a)}`)}. Das ist der Abstand im Gehäuse. Die Schnecke passt.`, zl(teilkreise(1, 2, { r1: 'd_1 : 2', r2: 'd_2 : 2', a: `a = ${mmx(p.a)}` }), `${mmx(p.d1 / 2)} + ${mmx(q.d2 / 2)} = ${mmx(p.a)}`)],
    ], { falle: 'a − d_2 : 2 ist erst der Radius der Schnecke. Für d_1 noch verdoppeln.' });
  },
  z52: (p) => {
    const q = kegelrad(p.m, p.z1, p.z2), D = gr(q.delta), f = q.d + 2 * p.m, da = +q.da.toFixed(2), b = (o: { d?: string; da?: string } = {}): Bild => () => B.kegelrad({ info: kinfo(p), ...o });
    return E([
      ['Prüfe die Zeilen der Reihe nach. Frag dich jedes Mal: Gilt das am Kegelrad genauso wie am Stirnrad, oder spielt der Winkel mit?', b()],
      [`Zeile 1: An der Aussenkante gilt der normale Modul. ${eq(l('d_1') + ` = ${mmx(p.m)} · ${p.z1} = ${mmx(q.d)}`)}. Stimmt, hier gehört kein Winkel hin.`, zl(hebe(b({ d: mm2(q.d) }), mm2(q.d)), `d_1 = ${mmx(p.m)} · ${p.z1} = ${mmx(q.d)}  ✓`)],
      [`Zeile 2: Für Rad 1 steht das eigene z_1 oben. ${eq(`tan δ_1 = ${p.z1} : ${p.z2}`)}, ${eq(`δ_1 = ${D}`)}. Stimmt. Umgekehrt gäbe es δ_2 vom Gegenrad.`, zl(dreieck(q.delta, { w: 'δ_1', an: 'd_2 : 2', geg: 'd_1 : 2', hi: ['geg', 'an'] }), `δ_1 = ${D}  ✓`)],
      [`Zeile 3 rechnet, als stünde der Zahnkopf senkrecht zur Achse. Er steht aber schräg. Nur m · cos δ_1 zählt. a) ${antwort(AUFGABEN_TB, 'z52')(p, 0)}`, kopfSchraeg(q.delta)],
      [`b) Richtig: ${eq(l('d_a1') + ` = d_1 + 2 · m · cos δ_1 = ${mmx(q.d)} + 2 · ${mmx(p.m)} · cos ${D} = ${mm2(da)}`)}`, rz(b({ d: mm2(q.d), da: `d_a1 = ${mm2(da)}` }), `d_a1 = ${mmx(q.d)} + ${mmx(2 * p.m)} · cos ${D}`, `d_a1 = ${mm2(da)}`)],
      [`c) Zu gross wäre der Rohling um ${eq(`${mmx(f)} − ${mm2(da)} = ${mm2(f - da)}`)}. Das ist beim Drehen viel. Die Zähne wären zu hoch und würden am Gegenrad klemmen.`, rz(kopfSchraeg(q.delta), `${mmx(f)} − ${mm2(da)} = ${mm2(f - da)}`)],
    ]);
  },
};
