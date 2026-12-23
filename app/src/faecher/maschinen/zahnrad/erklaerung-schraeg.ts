// Bild-Erklärung: Schrägverzahnung, Innenverzahnung, Kopfspiel nach Buch, Werkzeug, Ventilator (z35–z46).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, tausche, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { schema } from '../uebersetzung/bilder';
import * as Z from './bilder';
import { hohlrad } from './mw/bilder';
import { kopfkreis, umfang, ventilator, PROBETEST } from './probetest';
import { AUFGABEN_RB, FRAESER, aSchraeg, innen, mt, schraeg } from './rb/aufgaben';
import { abwicklung } from './rb/bilder';
import { X, antwort, aussenInnen, dreieck, eingriffswinkel, liste, mm2, mm3, mmr, mmx, rz, schnitt, teilkreise, zl } from './erklaerung-bilder';

const PI = Math.PI, G = PI / 180;
const R = (id: string, p: unknown, i = 0) => antwort(AUFGABEN_RB, id)(p, i);
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Stirn- und Normalschnitt als Dreieck: m_t ist die lange Seite. */
const modulDreieck = (beta: number, mn: string, t: string, hi: ('an' | 'hyp')[] = []): Bild => dreieck(beta, { w: 'β', an: mn, geg: '', hyp: t, hi });
/** Wo gehört m_n hin, wo m_t? */
const WO: [string, string][] = [['m_t (Stirnschnitt)', 'd, p_t, a: alles rund ums Rad'], ['m_n (Normalschnitt)', 'h_a, h_f, h, c: alles am Zahn']];
const wo = (i: number | number[]) => liste('Welcher Modul wohin?', WO, i, 230);

export const SCHRAEG: SchrittMap = {
  z35: (p) => {
    const q = schraeg(p.mn, p.beta, p.z, p.cf), c = p.cf * p.mn, d = r3(q.d), da = r3(d + 2 * p.mn), df = r3(d - 2 * (p.mn + c)), bt = `${p.beta}°`;
    const b = () => abwicklung({ beta: p.beta, pt: 'p_t = ?', pn: 'p_n' });
    return E([
      [gegGes(`z = ${p.z}, ${l('m_n = ' + mmx(p.mn))}, β = ${bt}, c = ${fmt(p.cf, 3)} · m_n`, `${l('m_t')}, ${l('p_t')}, ${l('d')}, ${l('d_a')}, ${l('d_f')}`), b],
      ['Es gibt zwei Schnitte. Senkrecht zum Zahn misst du p_n und m_n. Danach richtet sich der Fräser. In Umfangsrichtung schneidest du den Zahn schräg an, dort misst du mehr: p_t und m_t.', hebe(b, 'p_n', 'p_t = ?')],
      [`a) Im Dreieck ist ${l('m_t')} die lange Seite, ${l('m_n')} liegt am Winkel β an. Darum teilen: ${eq(l('m_t') + ` = m_n : cos β = ${mmx(p.mn)} : cos ${bt} = ${mm3(q.mt)}`)}`, rz(modulDreieck(p.beta, 'm_n', 'm_t', ['hyp']), `m_t = ${mmx(p.mn)} : cos ${bt} = ${mm3(q.mt)}`)],
      [`b) Teilung im gleichen Schnitt: ${eq(l('p_t') + ` = π · m_t = π · ${mm3(q.mt)} = ${mm2(PI * r3(q.mt))}`)}`, rz(hebe(tausche(b, ['p_t = ?', 'p_t']), 'p_t'), `p_t = π · ${mm3(q.mt)} = ${mm2(PI * r3(q.mt))}`)],
      [`c) Der Teilkreis läuft um das Rad, also gilt ${l('m_t')}. Rechne mit dem ungerundeten Wert: ${eq(l('d') + ` = m_t · z = ${mmx(p.mn)} : cos ${bt} · ${p.z} = ${mm3(d)}`)}`, rz(wo(0), `d = ${mmx(p.mn)} : cos ${bt} · ${p.z}`, `d = ${mm3(d)}`)],
      [`d) Die Zahnhöhe macht der Fräser, also gilt ${l('m_n')}: ${eq(l('d_a') + ` = d + 2 · m_n = ${mm3(d)} + ${mmx(2 * p.mn)} = ${mm3(da)}`)}`, rz(schnitt({ da: mm3(da), d: mm3(d), ha: 'h_a = m_n', hi: 'a' }), `d_a = ${mm3(d)} + ${mmx(2 * p.mn)} = ${mm3(da)}`)],
      [`e) Kopfspiel ${eq(l('c') + ` = ${fmt(p.cf, 3)} · ${mmx(p.mn)} = ${mmx(c)}`)}. ${eq(l('d_f') + ` = d − 2 · (m_n + c) = ${mm3(d)} − 2 · ${mmx(p.mn + c)} = ${mm3(df)}`)}`, rz(schnitt({ df: mm3(df), d: mm3(d), hf: 'h_f = m_n + c', hi: 'f' }), `d_f = ${mm3(d)} − ${mmx(2 * (p.mn + c))} = ${mm3(df)}`)],
      [`Kontrolle: Gerade Zähne gäben ${eq(l('d') + ` = ${mmx(p.mn)} · ${p.z} = ${mmx(p.mn * p.z)}`)}. Schräg muss es etwas mehr sein, denn cos β ist kleiner als 1. ${mm3(d)} passt.`, zl(wo([0, 1]), `gerade ${mmx(p.mn * p.z)}  <  schräg ${mm3(d)}`)],
    ], { falle: 'm_t bei der Zahnhöhe einsetzen. Der Zahn wird vom Fräser gemacht, und der hat den Modul m_n.' });
  },
  z36: (p) => {
    const q = schraeg(p.mn, p.beta, p.z, p.cf), c = p.cf * p.mn, d = r3(q.d), da = r3(d + 2 * p.mn), bt = `${fmt(p.beta)}°`, b = () => abwicklung({ beta: p.beta });
    return E([
      [gegGes(`z = ${p.z}, ${l('m_n = ' + mmx(p.mn))}, β = ${bt}, c = ${fmt(p.cf, 3)} · m_n`, `${l('m_t')}, ${l('d')}, Rohling ${l('d_a')}, Frästiefe ${l('h')}`), b],
      ['Zwei Arbeitsgänge, zwei Masse. Drehen: Der Rohling braucht den Kopfkreis. Fräsen: Der Fräser taucht um die ganze Zahnhöhe ein.', schnitt({ da: 'd_a: drehen', d: 'd', ha: 'h_a', hf: 'h_f', hi: 'af' })],
      [`a) Zuerst der Modul im Stirnschnitt. Er ist die lange Seite im Dreieck: ${eq(l('m_t') + ` = m_n : cos β = ${mmx(p.mn)} : cos ${bt} = ${mm3(q.mt)}`)}`, rz(modulDreieck(p.beta, 'm_n', 'm_t', ['hyp']), `m_t = ${mmx(p.mn)} : cos ${bt} = ${mm3(q.mt)}`)],
      [`b) Teilkreis, ungerundet weitergerechnet: ${eq(l('d') + ` = m_t · z = ${mmx(p.mn)} : cos ${bt} · ${p.z} = ${mm3(d)}`)}`, rz(wo(0), `d = ${mmx(p.mn)} : cos ${bt} · ${p.z}`, `d = ${mm3(d)}`)],
      [`c) Der Kopf ist so hoch wie das Werkzeugprofil, also m_n: ${eq(l('d_a') + ` = d + 2 · m_n = ${mm3(d)} + ${mmx(2 * p.mn)} = ${mm3(da)}`)}. Auf dieses Mass drehst du.`, rz(schnitt({ da: mm3(da), d: mm3(d), ha: 'h_a = m_n', hi: 'a' }), `d_a = ${mm3(d)} + ${mmx(2 * p.mn)} = ${mm3(da)}`)],
      [`d) Frästiefe: ${eq(l('h') + ` = 2 · m_n + c = ${mmx(2 * p.mn)} + ${fmt(p.cf, 3)} · ${mmx(p.mn)} = ${mmr(2 * p.mn + c)}`)}`, rz(schnitt({ d: 'd', ha: 'h_a = m_n', hf: 'h_f = m_n + c', hi: 'af' }), 'h = h_a + h_f = 2 · m_n + c', `h = ${mmr(2 * p.mn + c)}`)],
      [`Kontrolle: Zwei Frästiefen vom Rohling weg müssen den Fusskreis geben, und der liegt unter d. ${eq(`${mm3(da)} − 2 · ${mmx(2 * p.mn + c)} = ${mm3(r3(da - 2 * (2 * p.mn + c)))}`)}. Das ist kleiner als ${mm3(d)}.`, schnitt({ da: mm3(da), d: mm3(d), df: mm3(r3(da - 2 * (2 * p.mn + c))), hi: 'af' })],
    ]);
  },
  z37: (p) => {
    const t1 = mt(p.mn1, p.beta), t2 = mt(p.mn2, p.beta), a1 = aSchraeg(p.mn1, p.beta, p.z1, p.z2), a2 = aSchraeg(p.mn2, p.beta, p.z3, p.z4), bt = `${p.beta}°`;
    const b = () => schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], fluss: false });
    return E([
      [gegGes(`β = ${bt}. Stufe 1: z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m_n1 = ' + mmx(p.mn1))}. Stufe 2: z_3 = ${p.z3}, z_4 = ${p.z4}, ${l('m_n2 = ' + mmx(p.mn2))}`, `${l('a_1')} und ${l('a_2')}`), b],
      ['Jede Stufe ist ein eigenes Radpaar mit eigenem Modul. Rechne sie getrennt. Der Achsabstand ist jeweils die halbe Summe der zwei Teilkreise.', teilkreise(p.z1, p.z2, { r1: 'd_1 : 2', r2: 'd_2 : 2', a: 'a_1', hi: true })],
      [`Teilkreise liegen im Stirnschnitt, also gilt ${l('m_t')}. ${eq(l('m_t1') + ` = m_n1 : cos β = ${mmx(p.mn1)} : cos ${bt} = ${mm3(t1)}`)}`, zl(modulDreieck(p.beta, 'm_n1', 'm_t1', ['hyp']), `m_t1 = ${mmx(p.mn1)} : cos ${bt} = ${mm3(t1)}`)],
      [`a) ${eq(l('a_1') + ` = m_t1 · (z_1 + z_2) : 2 = ${mm3(t1)} · ${p.z1 + p.z2} : 2 ≈ ${mm2(a1)}`)}. Lass m_t1 im Rechner stehen und runde erst hier.`, rz(hebe(b, `z_1 = ${p.z1}`, `z_2 = ${p.z2}`), `${mmx(p.mn1)} : cos ${bt} · ${p.z1 + p.z2} : 2`, `a_1 = ${mm2(a1)}`)],
      [`Stufe 2 hat einen anderen Modul: ${eq(l('m_t2') + ` = ${mmx(p.mn2)} : cos ${bt} = ${mm3(t2)}`)}`, zl(modulDreieck(p.beta, 'm_n2', 'm_t2', ['hyp']), `m_t2 = ${mmx(p.mn2)} : cos ${bt} = ${mm3(t2)}`)],
      [`b) ${eq(l('a_2') + ` = m_t2 · (z_3 + z_4) : 2 = ${mm3(t2)} · ${p.z3 + p.z4} : 2 ≈ ${mm2(a2)}`)}`, rz(hebe(b, `z_3 = ${p.z3}`, `z_4 = ${p.z4}`), `${mmx(p.mn2)} : cos ${bt} · ${p.z3 + p.z4} : 2`, `a_2 = ${mm2(a2)}`)],
      [`Kontrolle: Mit geraden Zähnen wären es ${mmx((p.mn1 * (p.z1 + p.z2)) / 2)} und ${mmx((p.mn2 * (p.z3 + p.z4)) / 2)}. Schräge Zähne brauchen bei ${bt} nur ${fmt((1 / Math.cos(p.beta * G) - 1) * 100, 1)} % mehr. Beide Werte passen.`, liste('Achsabstand in mm', [['Stufe 1', `gerade ${X((p.mn1 * (p.z1 + p.z2)) / 2)}, schräg ${fmt(a1, 2)}`], ['Stufe 2', `gerade ${X((p.mn2 * (p.z3 + p.z4)) / 2)}, schräg ${fmt(a2, 2)}`]], -1, 150)],
    ]);
  },
  z38: (p) => {
    const q = schraeg(p.mn, p.beta, p.z1, p.cf), q2 = schraeg(p.mn, p.beta, p.z2, p.cf), c = p.cf * p.mn, d1 = r3(q.d), d2 = r3(q2.d), bt = `${p.beta}°`, b = () => Z.paar(p, { m: `m_n = ${fmt(p.mn)} mm, β = ${bt}`, a: 'a' });
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m_n = ' + mmx(p.mn))}, β = ${bt}, c = ${fmt(p.cf, 3)} · m_n`, `${l('d_a1')}, ${l('d_a2')}, ${l('p_t')}, ${l('h')}`), hebe(b, `m_n = ${fmt(p.mn)} mm, β = ${bt}`)],
      ['Frag bei jedem Mass: Liegt es rund ums Rad oder am einzelnen Zahn? Rund ums Rad gilt m_t, am Zahn gilt m_n. Der Kopfkreis braucht beides.', wo([0, 1])],
      [`Stirnmodul: ${eq(l('m_t') + ` = m_n : cos β = ${mmx(p.mn)} : cos ${bt} = ${mm3(q.mt)}`)}`, zl(modulDreieck(p.beta, 'm_n', 'm_t', ['hyp']), `m_t = ${mmx(p.mn)} : cos ${bt} = ${mm3(q.mt)}`)],
      [`a) Ritzel: ${eq(l('d_1') + ` = m_t · z_1 = ${mmx(p.mn)} : cos ${bt} · ${p.z1} = ${mm3(d1)}`)}. Zwei Köpfe dazu: ${eq(l('d_a1') + ` = ${mm3(d1)} + ${mmx(2 * p.mn)} = ${mm3(d1 + 2 * p.mn)}`)}`, rz(schnitt({ da: 'd_a1', d: `d_1 = ${mm3(d1)}`, ha: 'h_a = m_n', hi: 'a' }), `d_a1 = ${mm3(d1)} + ${mmx(2 * p.mn)}`, `d_a1 = ${mm3(d1 + 2 * p.mn)}`)],
      [`b) Rad: ${eq(l('d_2') + ` = ${mmx(p.mn)} : cos ${bt} · ${p.z2} = ${mm3(d2)}`)}, ${eq(l('d_a2') + ` = ${mm3(d2)} + ${mmx(2 * p.mn)} = ${mm3(d2 + 2 * p.mn)}`)}`, rz(schnitt({ da: 'd_a2', d: `d_2 = ${mm3(d2)}`, ha: 'h_a = m_n', hi: 'a' }), `d_a2 = ${mm3(d2)} + ${mmx(2 * p.mn)}`, `d_a2 = ${mm3(d2 + 2 * p.mn)}`)],
      [`c) Die Stirnteilung misst man rund ums Rad: ${eq(l('p_t') + ` = π · m_t = π · ${mm3(q.mt)} = ${mm2(PI * r3(q.mt))}`)}`, rz(hebe(() => abwicklung({ beta: p.beta }), 'p_t'), `p_t = π · ${mm3(q.mt)} = ${mm2(PI * r3(q.mt))}`)],
      [`d) Die Zahnhöhe gehört zum Zahn: ${eq(l('h') + ` = 2 · m_n + c = ${mmx(2 * p.mn)} + ${mmx(c)} = ${mmr(2 * p.mn + c)}`)}. Sie ist bei beiden Rädern gleich.`, rz(schnitt({ d: 'd', ha: 'h_a = m_n', hf: 'h_f = m_n + c', hi: 'af' }), `h = ${mmx(2 * p.mn)} + ${mmx(c)} = ${mmx(2 * p.mn + c)}`)],
      [`Kontrolle: Die Teilkreise müssen sich wie die Zähnezahlen verhalten. ${eq(`${fmt(d2, 3)} : ${fmt(d1, 3)} = ${fmt(d2 / d1, 3)}`)} und ${eq(`${p.z2} : ${p.z1} = ${fmt(p.z2 / p.z1, 3)}`)}. Stimmt.`, zl(teilkreise(p.z1, p.z2, { r1: 'd_1 : 2', r2: 'd_2 : 2' }), `d_2 : d_1 = z_2 : z_1 = ${fmt(p.z2 / p.z1, 3)}`)],
    ]);
  },
  z39: (p) => {
    const t = mt(p.mn, p.beta), d1 = t * p.z1, S = p.z1 + p.z2, a = aSchraeg(p.mn, p.beta, p.z1, p.z2), bt = `${p.beta}°`, F = p.f as number;
    const u = (i: number) => (i === F ? 'Diese Zeile ist <b>falsch</b>.' : 'Diese Zeile stimmt.'), z = (i: number) => (i === F ? 'falsch' : 'stimmt');
    const T = (n: number): Bild => liste('Prüfen: m_n oder m_t?', (['m_t = m_n : cos β', 'd_1 = m_t · z_1', 'd_a1 = d_1 + 2 · m_n', 'a = m_t · (z_1 + z_2) : 2'].map((x, i) => [`Zeile ${i + 1}`, i < n ? `${x}   ${z(i)}` : '?']) as [string, string][]), n < 5 ? n - 1 : F, 120);
    const wert = [`${eq(l('m_t') + ` = ${mmx(p.mn)} : cos ${bt} = ${mm3(t)}`)}. Er muss grösser sein als m_n.`, `${eq(l('d_1') + ` = ${mmx(p.mn)} : cos ${bt} · ${p.z1} = ${mm2(d1)}`)}`, `${eq(l('d_a1') + ` = ${mm2(d1)} + ${mmx(2 * p.mn)} = ${mm2(d1 + 2 * p.mn)}`)}`, `${eq(l('a') + ` = ${mmx(p.mn)} : cos ${bt} · ${S} : 2 = ${mm2(a)}`)}`];
    const res = [mm3(t), mm2(d1), mm2(d1 + 2 * p.mn), mm2(a)][F];
    return E([
      ['Der Rechenweg ist überall gleich aufgebaut. Der einzige heikle Punkt: Steht in der Zeile der richtige Modul? Prüfe das Zeile für Zeile.', () => Z.paar(p, { m: `m_n = ${fmt(p.mn)} mm, β = ${bt}` })],
      [`Zeile 1: m_t ist die lange Seite im Dreieck, darum teilen. ${u(0)} Nachgerechnet: ${wert[0]}`, zl(modulDreieck(p.beta, 'm_n', 'm_t', ['hyp']), `Zeile 1 ${z(0)}: m_t = ${mm3(t)}`)],
      [`Zeile 2: Der Teilkreis läuft rund ums Rad. Er braucht m_t. ${u(1)} Nachgerechnet: ${wert[1]}`, T(2)],
      [`Zeile 3: Der Zahnkopf ist so hoch wie das Werkzeugprofil. Er braucht m_n. ${u(2)} Nachgerechnet: ${wert[2]}`, zl(schnitt({ da: 'd_a1', d: 'd_1', ha: 'h_a = m_n', hi: 'a' }), `Zeile 3 ${z(2)}: d_a1 = ${mm2(d1 + 2 * p.mn)}`)],
      [`Zeile 4: Der Achsabstand kommt aus den Teilkreisen. Er braucht m_t. ${u(3)} Nachgerechnet: ${wert[3]}`, zl(teilkreise(p.z1, p.z2, { r1: 'd_1 : 2', r2: 'd_2 : 2', a: 'a', hi: true }), `Zeile 4 ${z(3)}: a = ${mm2(a)}`)],
      [`a) Falsch ist also ${R('z39', p, 0)}. b) Der richtige Wert ist ${l(res)}.`, rz(T(5), `richtig: ${res}`)],
    ], { test: 'Rund ums Rad (d, p_t, a): m_t. Am Zahn (h_a, h_f, h, c): m_n.' });
  },
  z40: (p) => {
    const S = p.z1 + p.z2, t = (2 * p.a) / S, be = Math.acos(p.mn / t) / G, g = (p.mn * S) / 2, b = () => Z.paar(p, { m: `m_n = ${fmt(p.mn)} mm, β = ?`, a: `a = ${p.a} mm` });
    return E([
      [gegGes(`${l('a = ' + p.a + ' mm')}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m_n = ' + mmx(p.mn))}`, `Stirnmodul ${l('m_t')} und Schrägungswinkel β`), hebe(b, `a = ${p.a} mm`)],
      [`Mit geraden Zähnen wäre ${eq(l('a') + ` = ${mmx(p.mn)} · ${S} : 2 = ${mmx(g)}`)}. Das ist zu wenig für das Gehäuse. Schräge Zähne machen die Räder etwas grösser.`, zl(b, `gerade: a = ${mmx(g)}`, `verlangt: a = ${p.a} mm`)],
      [`Im Achsabstand steckt m_t. Umstellen: mal 2, dann durch die Summe der Zähne. ${eq(l('m_t') + ' = 2 · ' + l('a') + ' : (z_1 + z_2)')}`, zl(teilkreise(p.z1, p.z2, { r1: 'd_1 : 2', r2: 'd_2 : 2', a: `a = ${p.a} mm`, hi: true }), 'm_t = 2 · a : (z_1 + z_2)')],
      [`a) ${eq(l('m_t') + ` = 2 · ${p.a} mm : ${S} = ${mm3(t)}`)}. Er ist grösser als m_n, so muss es sein.`, rz(b, `m_t = ${2 * p.a} mm : ${S}`, `m_t = ${mm3(t)}`)],
      [`Jetzt sind zwei Seiten im Dreieck bekannt: ${l('m_n')} liegt am Winkel an, ${l('m_t')} ist die lange Seite. Also ${eq('cos β = ' + l('m_n') + ' : ' + l('m_t'))}`, zl(modulDreieck(be, `m_n = ${mmx(p.mn)}`, 'm_t', ['an', 'hyp']), 'cos β = m_n : m_t')],
      [`b) Setz m_t als Bruch ein, dann geht beim Runden nichts verloren: ${eq(`cos β = ${fmt(p.mn)} · ${S} : ${2 * p.a}`)}. Mit cos⁻¹: ${eq(`β = ${fmt(be, 2)}°`)}`, rz(modulDreieck(be, 'm_n', 'm_t'), `β = cos⁻¹(${fmt(p.mn * S, 2)} : ${2 * p.a})`, `β = ${fmt(be, 2)}°`)],
      [`Kontrolle rückwärts: ${eq(l('a') + ` = ${mmx(p.mn)} : cos ${fmt(be, 2)}° · ${S} : 2 = ${fmt((p.mn / Math.cos(+be.toFixed(2) * G)) * S / 2, 1)} mm`)}. Das Mass passt. Üblich sind 8° bis 25°, auch das stimmt.`, zl(tausche(b, [/β = \?/, `m_n = ${fmt(p.mn)} mm, β = ${fmt(be, 2)}°`]), `${mmx(g)} : cos ${fmt(be, 2)}° ≈ ${p.a} mm`)],
    ], { falle: 'Mit gerundetem m_t weiterrechnen. Der Cosinus reagiert bei kleinen Winkeln stark, β wird ungenau.' });
  },
  z41: (p) => {
    const k = p.gr ? 'grösser' : 'kleiner', g = p.gr ? 'kleiner' : 'grösser', b2 = p.gr ? p.beta + 10 : Math.max(8, p.beta - 7), z = (b: number, t: string): Bild => () => abwicklung({ beta: b, info: [t] });
    return E([
      ['Teile die Grössen in zwei Gruppen. Was hängt am Fräser, was am Umfang des Rads? Nur eine Gruppe spürt den Winkel β.', z(p.beta, `β = ${p.beta}°`)],
      ['Gruppe Fräser: m_n, p_n, h_a, h_f, h und c. Der Fräser bleibt derselbe. Also ändert sich hier nichts.', hebe(z(p.beta, 'senkrecht zum Zahn: bleibt gleich'), 'p_n')],
      [`Gruppe Umfang: ${eq(l('m_t') + ' = m_n : cos β')}. Wird β ${k}, wird cos β ${g}. Durch eine ${p.gr ? 'kleinere' : 'grössere'} Zahl geteilt gibt es ${p.gr ? 'mehr' : 'weniger'}: m_t wird ${k}.`, hebe(z(b2, `Beispiel: β = ${b2}°`), 'p_t', 'β')],
      [`${eq(l('d') + ' = m_t · z')}: z bleibt gleich, m_t wird ${k}. Darum stimmt: ${R('z41', p)}`, liste(`β wird ${k}`, [['m_t, p_t, d, d_a, a', `werden ${k}`], ['m_n, p_n, h, c', 'bleiben gleich']], 0)],
      [`Die Zahnhöhe täuscht. Das ganze Rad wird zwar ${k}, der Zahn aber nicht: ${eq(l('h') + ' = 2 · m_n + c')} enthält kein β.`, schnitt({ d: `d wird ${k}`, ha: 'h_a = m_n', hf: 'h_f = m_n + c', hi: 'af' })],
    ]);
  },
  z42: (p) => {
    const q = innen(p.m, p.z, p.cf), c = p.cf * p.m, b = () => hohlrad({ z1: Math.round(p.z / 3), z2: p.z }, { z2: `z = ${p.z}`, z1: 'Ritzel', a: 'a' });
    return E([
      [gegGes(`Hohlrad z = ${p.z}, ${l('m = ' + mmx(p.m))}, c = ${fmt(p.cf, 3)} · m`, `${l('d')}, ${l('d_a')}, ${l('d_f')}`), hebe(b, `z = ${p.z}`)],
      ['Beim Hohlrad zeigen die Zähne nach innen, zur Radmitte. Der Zahnkopf liegt darum näher bei der Mitte als der Zahnfuss.', aussenInnen()],
      [`a) Der Teilkreis bleibt gleich wie beim Aussenrad: ${eq(l('d') + ` = m · z = ${mmx(p.m)} · ${p.z} = ${mmx(q.d)}`)}`, rz(aussenInnen({ nur: 'innen', hi: 'teil' }), `d = ${mmx(p.m)} · ${p.z} = ${mmx(q.d)}`)],
      [`b) Zum Kopf geht es zur Mitte hin, also <b>minus</b>: ${eq(l('d_a') + ` = d − 2 · m = ${mmx(q.d)} − ${mmx(2 * p.m)} = ${mmx(q.da)}`)}`, rz(aussenInnen({ nur: 'innen', hi: 'kopf' }), `d_a = ${mmx(q.d)} − 2 · ${mmx(p.m)} = ${mmx(q.da)}`)],
      [`c) Zum Fuss geht es von der Mitte weg, also <b>plus</b>: ${eq(l('d_f') + ` = d + 2 · (m + c) = ${mmx(q.d)} + 2 · (${mmx(p.m)} + ${mmx(c)}) = ${mmr(q.df)}`)}`, rz(aussenInnen({ nur: 'innen', hi: 'fuss' }), `d_f = ${mmx(q.d)} + 2 · ${mmx(p.m + c)}`, `d_f = ${mmr(q.df)}`)],
      [`Kontrolle: Von Kopf zu Fuss sind es zwei Zahnhöhen (2 · m + c). ${eq(`${X(q.df)} − ${X(q.da)} = ${X(q.df - q.da)}`)} und ${eq(`2 · ${X(q.h)} = ${X(2 * q.h)}`)}. Die Reihenfolge ist d_a < d < d_f.`, zl(b, `d_a = ${mm2(q.da)}`, `d = ${mm2(q.d)}`, `d_f = ${mm2(q.df)}`)],
    ], { falle: 'Mit den Formeln vom Aussenrad rechnen. Beim Hohlrad kehren sich Plus und Minus um.' });
  },
  z43: (p) => {
    const m = p.m, c = p.cf * m, d = m * p.z, hf = m + c, da = d + 2 * m, df = d - 2 * hf, k = `m = ${fmt(m)} mm,  c = ${fmt(p.cf, 3)} · m`;
    const b = (o: object = {}): Bild => () => Z.zahn({ m: k, c: 'c', h: 'h = ?', hf: 'h_f = ?', ...o });
    return E([
      [gegGes(`z = ${p.z}, ${l('m = ' + mmx(m))}, c = ${fmt(p.cf, 3)} · m`, `${l('h_f')}, ${l('h')}, ${l('d_a')}, ${l('d_f')}`), hebe(b(), k)],
      [`Das Kopfspiel ist hier nicht 0,25 · m. Die Kurzformeln 1,25 · m, 2,25 · m und z − 2,5 gelten also nicht. Rechne c zuerst: ${eq(l('c') + ` = ${fmt(p.cf, 3)} · ${mmx(m)} = ${mmx(c)}`)}`, zl(hebe(b(), 'c'), `c = ${fmt(p.cf, 3)} · ${mmx(m)} = ${mmx(c)}`)],
      [`a) Der Fuss nimmt den fremden Kopf (m) und die Luft (c) auf: ${eq(l('h_f') + ` = m + c = ${mmx(m)} + ${mmx(c)} = ${mmx(hf)}`)}`, rz(hebe(b({ hf: X(hf) }), X(hf)), `h_f = ${mmx(m)} + ${mmx(c)} = ${mmx(hf)}`)],
      [`b) Dazu die Kopfhöhe m: ${eq(l('h') + ` = m + h_f = ${mmx(m)} + ${mmx(hf)} = ${mmx(m + hf)}`)}`, rz(hebe(b({ hf: X(hf), h: X(m + hf) }), X(m + hf)), `h = ${mmx(m)} + ${mmx(hf)} = ${mmx(m + hf)}`)],
      [`c) Teilkreis ${eq(l('d') + ` = ${mmx(m)} · ${p.z} = ${mmx(d)}`)}. Aussen zwei Köpfe dazu, das Kopfspiel spielt keine Rolle: ${eq(l('d_a') + ` = ${mmx(d)} + ${mmx(2 * m)} = ${mmx(da)}`)}`, rz(schnitt({ da: mmx(da), d: mmx(d), ha: 'h_a = m', hi: 'a' }), `d_a = ${mmx(d)} + ${mmx(2 * m)} = ${mmx(da)}`)],
      [`d) Innen zwei Fusshöhen weg: ${eq(l('d_f') + ` = d − 2 · h_f = ${mmx(d)} − 2 · ${mmx(hf)} = ${mmr(df)}`)}`, rz(schnitt({ df: mm2(df), d: mmx(d), hf: 'h_f = m + c', hi: 'f' }), `d_f = ${mmx(d)} − ${mmx(2 * hf)}`, `d_f = ${mmr(df)}`)],
      [`Kontrolle: ${eq(`(d_a − d_f) : 2 = (${X(da)} − ${X(df)}) : 2 = ${X((da - df) / 2)}`)} mm. Das ist genau die Zahnhöhe h aus b).`, zl(schnitt({ df: mm2(df), da: mmx(da), ha: 'h_a', hf: 'h_f', hi: 'af' }), `h = ${mmx(m + hf)}`)],
    ]);
  },
  z44: (p) => {
    const Q = FRAESER.map(([n, a, b]): [string, string] => [`Nr. ${n}`, b === Infinity ? `ab ${a} bis Zahnstange` : `${a} bis ${b} Zähne`]), w = PI * p.m, [, lo, hi] = FRAESER[p.nr - 1];
    return E([
      [gegGes(`z = ${p.z}, ${l('m = ' + mmx(p.m))}, Satz mit 8 Fräsern`, `Fräser-Nr. und Teilung ${l('p')}`), hebe(() => Z.rad({ z: p.z }, { z: `z = ${p.z}`, m: `m = ${fmt(p.m)} mm` }), `z = ${p.z}`)],
      ['Der Scheibenfräser hat genau die Form der Zahnlücke. Bei wenig Zähnen ist die Flanke stark gekrümmt, bei vielen fast gerade. Darum gibt es pro Modul mehrere Nummern.', liste('Fräser und Zähnezahl', Q, -1, 130)],
      [`a) Suche die Zeile, in der ${p.z} liegt: ${lo} bis ${hi} Zähne. Das ist ${R('z44', p, 0)}. Die Nummer hat nichts mit dem Modul zu tun, den wählst du mit dem Satz.`, liste('Fräser und Zähnezahl', Q, p.nr - 1, 130)],
      [`b) Die Teilung hängt nur vom Modul ab: ${eq(l('p') + ` = π · m = π · ${mmx(p.m)} = ${mm3(w)}`)}`, rz(() => Z.zahn({ p: `p = ${mm3(w)}`, m: `m = ${fmt(p.m)} mm` }), `p = π · ${mmx(p.m)}`, `p = ${mm3(w)}`)],
      [`Kontrolle: Zahn und Lücke sind auf dem Teilkreis gleich breit, also je ${eq(`${mm3(w)} : 2 = ${mm3(w / 2)}`)}. Das ist gut das Anderthalbfache von m = ${mmx(p.m)}. Das passt zum Bild.`, zl(() => Z.zahn({ p: `p = ${mm3(w)}`, m: `m = ${fmt(p.m)} mm` }), `Zahn + Lücke = 2 · ${mm3(w / 2)}`)],
    ], { falle: 'Die Zeile knapp daneben nehmen. Beide Grenzen gehören zum Bereich.' });
  },
  z45: (p) => {
    const VERF: [string, string][] = [['Wälzfräsen', '1 Werkzeug pro Modul, alle Zähnezahlen'], ['Profilfräsen', 'Werkzeug = Form der Zahnlücke']];
    const w = liste('Verfahren', VERF, 0, 170), pr = liste('Verfahren', VERF, 1, 170), u = (i: number) => liste('Nullrad: Zahnfuss', [['unter 17 Zähne', 'wird unterschnitten, Zahn schwächer'], ['ab 17 Zähnen', 'kein Unterschnitt']], i, 190);
    const T: [string, Bild][] = [
      ['Beim Wälzfräsen rollen Werkzeug und Rad aufeinander ab. Die Flanke entsteht aus der Bewegung. Darum passt ein Werkzeug für jede Zähnezahl.', w],
      ['Bei sehr kleinen Rädern gräbt sich das Werkzeug in den Zahnfuss. Er wird dünn. Die Grenze liegt bei 17 Zähnen, darunter gibt es Unterschnitt.', u(0)],
      ['Der Eingriffswinkel ist die Neigung einer Flanke: 20°. Beide Flanken zusammen geben den Flankenwinkel 40° der Zahnstange.', eingriffswinkel()],
      ['Beim Profilfräsen hat das Werkzeug die Form der Lücke. Diese Form ändert sich mit der Zähnezahl. Genau genommen braucht jede ihr eigenes Werkzeug.', pr],
    ];
    const an = [0, 1, 2, 3].filter((i) => i !== p.k), opts = (AUFGABEN_RB.find((t) => t.id === 'z45')!.asks(p)[0] as ChoiceAsk).opts;
    const F: [string, string, Bild][] = [
      ['Profilfräsen: ein', 'Das Werkzeug hat genau die Form der Zahnlücke. Bei wenig Zähnen ist die Lücke anders geformt als bei vielen. Eines für alle geht nicht.', pr],
      ['Nullräder mit mehr', 'Unterschnitt trifft die <b>kleinen</b> Räder. Dort gräbt sich das Werkzeug in den Zahnfuss. Die Grenze ist 17, aber nach unten.', u(1)],
      ['Der Eingriffswinkel', '40° ist der Winkel zwischen linker und rechter Flanke der Zahnstange. Der Eingriffswinkel zählt nur eine Flanke, also die Hälfte.', eingriffswinkel()],
      ['Wälzfräsen: ein', 'Werkzeug und Rad rollen aufeinander ab. Die Flanke entsteht aus dieser Bewegung und passt sich der Zähnezahl von selbst an.', w],
    ];
    return E([
      ['Drei Themen sind gemischt: Verfahren (Wälzen oder Profil), Zahnfuss kleiner Räder und Winkel der Flanke. Geh jede Aussage einzeln durch.', () => Z.rad({ z: p.z }, { z: `z = ${p.z}` })],
      ...an.map((i): [string, Bild] => [`«${opts.find((o) => o.startsWith(F[i][0]))}» <b>Falsch.</b> ${F[i][1]}`, F[i][2]]),
      [`${T[p.k][0]} Richtig ist: ${R('z45', p)}`, T[p.k][1]],
    ]);
  },
  z46: (p) => {
    const zg = p.i * p.z1, z2 = Math.round(zg), n2 = +((p.n1 * p.z1) / z2).toFixed(1), da = kopfkreis(p.m, z2), va = umfang(p.D, n2), b = () => ventilator(p), z = tausche(b, ['Rad z_2 = ?', `Rad z_2 = ${z2}`]);
    return E([
      [gegGes(`${v(`n_1 = ${fmt(p.n1)} min⁻¹`)}, z_1 = ${p.z1}, i ≈ ${fmt(p.i)}, ${l('m = ' + mmx(p.m))}, Flügel ${l('⌀' + p.D + ' mm')}`, `z_2, ${l('d_a2')}, ${v('n_2')}, ${v('v')} und der Grund für die Werkstoffe`), b],
      ['Folge dem Weg der Bewegung: Motor, Ritzel, grosses Rad, Flügelwelle, Flügelspitze. Jede Teilfrage ist eine Station.', liste('Stationen', [['a) grosses Rad', 'z_2 aus der Übersetzung'], ['b) grosses Rad', 'Kopfkreis d_a2'], ['c) Flügelwelle', 'Drehzahl n_2'], ['d) Flügelspitze', 'Geschwindigkeit v']], -1, 210)],
      [`a) ${eq(`z_2 = i · z_1 = ${fmt(p.i)} · ${p.z1} = ${fmt(zg, 1)}`)}. Es gibt nur ganze Zähne, also ${eq(`z_2 = ${z2}`)}. Wirklich wird ${eq(`i = ${z2} : ${p.z1} = ${fmt(z2 / p.z1, 3)}`)}`, rz(z, `z_2 = ${fmt(p.i)} · ${p.z1} = ${fmt(zg, 1)}`, `z_2 = ${z2}`)],
      [`b) Aussen stehen zwei Zahnköpfe vor: ${eq(l('d_a2') + ` = m · (z_2 + 2) = ${mmx(p.m)} · ${z2 + 2} = ${mmx(da)}`)}`, rz(schnitt({ da: `d_a2 = ${mmx(da)}`, d: 'd_2 = m · z_2', ha: 'h_a = m', hi: 'a' }), `d_a2 = ${mmx(p.m)} · ${z2 + 2} = ${mmx(da)}`)],
      [`c) Das grosse Rad dreht langsamer. Nimm die gerundete Zähnezahl: ${eq(v('n_2') + ` = n_1 · z_1 : z_2 = ${fmt(p.n1)} min⁻¹ · ${p.z1} : ${z2} = ${fmt(n2, 1)} min⁻¹`)}`, rz(z, `n_2 = ${fmt(p.n1)} · ${p.z1} : ${z2}`, `n_2 = ${fmt(n2, 1)} min⁻¹`)],
      [`d) Die Spitze legt pro Umdrehung einen Umfang zurück, der Durchmesser ist ${X(p.D / 1000)} m. ${eq(v('v') + ` = π · d · n_2 = π · ${X(p.D / 1000)} m · ${fmt(n2, 1)} : 60 s = ${fmt(va, 1)} m/s`)}`, rz(hebe(z, `Flügel ⌀${p.D} mm`), 'v = π · d · n_2', `v = ${fmt(va, 1)} m/s`)],
      [`Kontrolle: In km/h sind das ${eq(`${fmt(va, 1)} · 3,6 = ${fmt(+va.toFixed(1) * 3.6, 0)} km/h`)}. Mit der Motordrehzahl wäre v rund ${fmt(z2 / p.z1, 1)}-mal so gross. Darum immer n_2 an der Flügelwelle nehmen.`, zl(z, `${fmt(va, 1)} m/s · 3,6 = ${fmt(+va.toFixed(1) * 3.6, 0)} km/h`)],
      [`e) ${antwort(PROBETEST, 'z46')(p, 4)} Pro Umdrehung des Rads dreht das Ritzel rund ${fmt(z2 / p.z1, 1)}-mal. Darum braucht es den harten Werkstoff.`, liste('Werkstoffe', [['Ritzel: Stahl', 'hart, viele Eingriffe pro Zahn'], ['Rad: POM', 'leise, leicht, wenig Schmierung']], [0, 1], 190)],
    ]);
  },
};
